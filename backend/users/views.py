from rest_framework.views import APIView
from rest_framework.decorators import permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import ValidationError
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils.html import strip_tags
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken, UntypedToken
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.exceptions import TokenError as SimpleJWTTokenError, ExpiredTokenError
from django.core.cache import cache
from django.core import signing
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests
import random, json, re, logging
from datetime import datetime
from django.conf import settings
from organizers.models import OrganizerProfile
from organizers.serializers import OrganizerProfileSerializer
from .email_templates import registration_email_template, resend_otp_email_template, password_reset_email_template
from .serializers import (
    UserRegistrationSerializer, LoginSerializer, CompleteRegistrationSerializer, UserProfileSerializer,
    ChangePasswordSerializer
)
from .models import Users
from .token_denylist import deny_access_token


logger = logging.getLogger(__name__)

GOOGLE_SIGNUP_SALT = 'users.google-signup'
GOOGLE_SIGNUP_MAX_AGE = 15 * 60  # seconds

@permission_classes([AllowAny])
class RegisterView(APIView):
    authentication_classes = []

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        try:
            if serializer.is_valid():
                full_name = serializer.validated_data['full_name']
                password = serializer.validated_data['password']
                confirm_password = serializer.validated_data['confirm_password']
                email = serializer.validated_data['email'].lower()
                mobile = serializer.validated_data['mobile']

                # Validation checks
                if not re.match(r'^[a-zA-Z\s]+$', full_name.strip()):
                    return Response({'error': 'Full name must contain only letters and spaces'}, status=status.HTTP_400_BAD_REQUEST)
                if not full_name or len(full_name.strip()) < 4:
                    return Response({'error': 'Full name must be at least 4 characters long'}, status=status.HTTP_400_BAD_REQUEST)
                if len(password) <8:
                    return Response({'error': 'Password must be at least 8 characters long'}, status=status.HTTP_400_BAD_REQUEST)
                if not re.search(r'[A-Z]', password):
                    return Response({'error': 'Password must contain at least one uppercase letter'}, status=status.HTTP_400_BAD_REQUEST)
                if not re.search(r'[a-z]', password):
                    return Response({'error': 'Password must contain at least one lowercase letter'}, status=status.HTTP_400_BAD_REQUEST)
                if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:"\\|,.<>\/?]', password):
                    return Response({'error': 'Password must contain at least one special character'}, status=status.HTTP_400_BAD_REQUEST)
                if password != confirm_password:
                    return Response({'error': 'Passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)
                if not re.match(r'^(\+91|91)?[6-9]\d{9}$', str(mobile)) or len(str(mobile)) != 10:
                    return Response({'error': 'Invalid mobile number format'}, status=status.HTTP_400_BAD_REQUEST)
                
                if Users.objects.filter(email=email).exists():
                    return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)
                if Users.objects.filter(mobile=mobile).exists():
                    return Response({'error': 'Mobile number already exists'}, status=status.HTTP_400_BAD_REQUEST)

                otp = random.randint(100000, 999999)
                temp_user_id = str(random.randint(1000000000, 9999999999))
                redis_key = f"temp_user:{temp_user_id}"
                
                # Store user data in Redis
                user_data = {
                    'temp_user_id': temp_user_id,
                    'full_name': full_name.strip(),
                    'email': email,
                    'mobile': mobile,
                    'password': password,
                    'otp': otp,
                    'otp_created_at': timezone.now().isoformat()
                }
                
                cache.set(redis_key, json.dumps(user_data), timeout=600)

                first_name = user_data['full_name'].split()[0]
                html_message = registration_email_template(first_name, otp)
                plain_message = strip_tags(html_message)
                send_mail(
                    'Eventify: Verify Your Email Address',
                    plain_message,
                    settings.EMAIL_HOST_USER,
                    [email],
                    fail_silently=False,
                    html_message=html_message,
                )

                logger.info(f"Registration initiated for email: {email}, temp_user_id: {temp_user_id}")
                return Response({'temp_user_id': str(temp_user_id), 'message': 'OTP sent to your email'}, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logging.error(f"Error during registration: {str(e)}")
            return Response({'error': f'Unexpected error occurred: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([AllowAny])
class ResendOTPView(APIView):
    authentication_classes = []

    def post(self, request):
        temp_user_id = request.data.get('temp_user_id')
        redis_key = f"temp_user:{temp_user_id}"
        user_data_json = cache.get(redis_key)
        
        if not user_data_json:
            return Response({'error': 'Registration expired. Please register again.'}, status=status.HTTP_400_BAD_REQUEST)
        
        user_data = json.loads(user_data_json)
        new_otp = random.randint(100000, 999999)
        print(f"Generated new OTP: {new_otp}")
        
        user_data['otp'] = new_otp
        user_data['otp_created_at'] = timezone.now().isoformat()
        cache.set(redis_key, json.dumps(user_data), timeout=300)
        
        first_name = user_data['full_name'].split()[0]
        html_message = resend_otp_email_template(first_name, new_otp)
        plain_message = strip_tags(html_message)
        send_mail(
            'Eventify: Your New Verification Code',
            plain_message,
            settings.EMAIL_HOST_USER,
            [user_data['email']],
            fail_silently=False,
            html_message=html_message,
        )
        
        return Response({'message': 'New OTP sent to your email'}, status=status.HTTP_200_OK)


@permission_classes([AllowAny])
class VerifyOTPView(APIView):
    authentication_classes = []

    def post(self, request):
        temp_user_id = request.data.get('temp_user_id')
        otp = int(request.data.get('otp'))
        redis_key = f"temp_user:{temp_user_id}"
        user_data_json = cache.get(redis_key)

        if not otp:
            return Response({'error': 'OTP is required'}, status=status.HTTP_400_BAD_REQUEST)
        if not user_data_json:
            return Response({'error': 'Registration expired. Please register again.'}, status=status.HTTP_400_BAD_REQUEST)

        user_data = json.loads(user_data_json)
        if str(user_data['otp']) != str(otp):
            return Response({'error': 'Invalid OTP'}, status=status.HTTP_400_BAD_REQUEST)
        
        otp_created_at = datetime.fromisoformat(user_data['otp_created_at'])
        otp_age_seconds = (timezone.now() - otp_created_at).total_seconds()
        
        if otp_age_seconds > 120:
            return Response({'error': 'OTP has expired. Please request a new one.', 'expired': True}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = Users.objects.create_user(
                email=user_data['email'],
                password=user_data['password'],
                full_name=user_data['full_name'],
                mobile=user_data['mobile'],
            )
        except Exception as e:
            logger.error(f"Error creating user: {str(e)}")
            return Response({'error': 'Unexpected error occurred while creating user'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        cache.delete(redis_key)
    
        refresh = RefreshToken.for_user(user)
        response = Response(
            {
                'detail': 'Successful',
                'user_id': user.user_id,
                'full_name': user.full_name,
                'email': user.email,
                'profile_image': user.profile_image,
                'role': user.role
            },
            status=status.HTTP_200_OK
        )
        response.set_cookie(key='access_token', value=str(refresh.access_token), httponly=True, secure=True, samesite='None')
        response.set_cookie(key='refresh_token', value=str(refresh), httponly=True, secure=True, samesite='None')

        return response


@permission_classes([AllowAny])
class ForgotPasswordEmailCheckView(APIView):
    authentication_classes = []

    def post(self, request):
        email = request.data.get('email')
        
        try:
            user = Users.objects.get(email=email)
        except Users.DoesNotExist:
            return Response({"message": "If your email is registered, you will receive an OTP shortly"}, status=status.HTTP_200_OK)
        
        otp = random.randint(100000, 999999)
        temp_user_id = str(random.randint(1000000000, 9999999999))
        redis_key = f"temp_user:{temp_user_id}"
        
        # Store data in Redis
        reset_data = {
            'temp_user_id': temp_user_id,
            'full_name': user.full_name,
            'email': user.email,
            'otp': otp,
            'otp_created_at': timezone.now().isoformat(),
        }
        cache.set(redis_key, json.dumps(reset_data), timeout=600)
        
        html_message = password_reset_email_template(user.full_name, otp)
        plain_message = strip_tags(html_message)
        send_mail(
            'Eventify: Password Reset OTP',
            plain_message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
            html_message=html_message,
        )
        return Response({'temp_user_id': str(temp_user_id), 'message': 'OTP sent to your email'}, status=status.HTTP_200_OK)


@permission_classes([AllowAny])
class ForgotPasswordSetView(APIView):
    authentication_classes = []

    def post(self, request):
        temp_user_id = request.data.get('temp_user_id')
        otp = request.data.get('otp')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirmPassword')
        redis_key = f"temp_user:{temp_user_id}"
        reset_data_json = cache.get(redis_key)

        # Validation checks
        if not reset_data_json:
            return Response({'error': 'Password reset session expired. Please try again.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(new_password) <8:
            return Response({'error': 'Password must be at least 8 characters long'}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[A-Z]', new_password):
            return Response({'error': 'Password must contain at least one uppercase letter'}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[a-z]', new_password):
            return Response({'error': 'Password must contain at least one lowercase letter'}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:"\\|,.<>\/?]', new_password):
            return Response({'error': 'Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)'}, status=status.HTTP_400_BAD_REQUEST)
        if new_password != confirm_password:
            return Response({'error': 'Passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)
        
        reset_data = json.loads(reset_data_json)
        if str(reset_data['otp']) != str(otp):
            return Response({'error': 'Invalid OTP'}, status=status.HTTP_400_BAD_REQUEST)
        
        otp_created_at = datetime.fromisoformat(reset_data['otp_created_at'])
        otp_age_seconds = (timezone.now() - otp_created_at).total_seconds()
        
        if otp_age_seconds > 120:
            return Response({'error': 'OTP expired'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = Users.objects.get(email=reset_data['email'])
            user.password = make_password(new_password)
            user.save()
            cache.delete(redis_key)
            
            return Response({"message": "Password reset successfully"}, status=status.HTTP_200_OK)
        except Users.DoesNotExist:
            logger.error(f"User with email {reset_data['email']} not found for password reset.")
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error resetting password: {str(e)}")
            return Response({"error": "Failed to reset password"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([AllowAny])
class LoginView(APIView):
    authentication_classes = []

    def post(self, request):
        try:
            serializer = LoginSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            user = serializer.validated_data['user']

            refresh = RefreshToken.for_user(user)
            response = Response(
                {
                    'detail': 'Login successful',
                    'user_id': user.user_id,
                    'full_name': user.full_name,
                    'email': user.email,
                    'profile_image': user.profile_image,
                    'role': user.role
                },
                status=status.HTTP_200_OK
            )
            response.set_cookie(key='access_token', value=str(refresh.access_token), httponly=True, secure=True, samesite='None')
            response.set_cookie(key='refresh_token', value=str(refresh), httponly=True, secure=True, samesite='None')

            return response
        except ValidationError as e:
            logger.error(f"Login validation error: {str(e)}")
            return Response({"detail": e.detail}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Error logging in user: {str(e)}")
            return Response({"error": "An unexpected error occurred during login"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([IsAuthenticated])
class UserProfileView(APIView):
    def get(self, request):
        try:
            user = request.user
            serializer = UserProfileSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Error retrieving user profile: {str(e)}")
            return Response({"error": f"Failed to retrieve profile: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def patch(self, request):
        try:
            user = request.user
            full_name = request.data.get('full_name', '').strip()
            mobile = request.data.get('mobile', '')

            if full_name:
                if not re.match(r'^[a-zA-Z\s]+$', full_name.strip()):
                    return Response({'error': 'Full name must contain only letters and spaces'}, status=status.HTTP_400_BAD_REQUEST)
                if not full_name or len(full_name.strip()) < 4:
                    return Response({'error': 'Full name must be at least 4 characters long'}, status=status.HTTP_400_BAD_REQUEST)
            if mobile:
                if not re.match(r'^(\+91|91)?[6-9]\d{9}$', str(mobile)) or len(str(mobile)) != 10:
                    return Response({'error': 'Invalid mobile number format'}, status=status.HTTP_400_BAD_REQUEST)
            
            serializer = UserProfileSerializer(user, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()

                return Response(serializer.data, status=status.HTTP_200_OK)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Error updating user profile: {str(e)}")
            return Response({"error": f"Failed to update profile: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([IsAuthenticated])
class ChangePasswordView(APIView):
    def post(self, request):
        try:
            serializer = ChangePasswordSerializer(data=request.data, context={'user': request.user})
            
            if serializer.is_valid():
                user = request.user
                user.password = make_password(serializer.validated_data['new_password'])
                user.save()
                
                return Response({"detail": "Password changed successfully"}, status=status.HTTP_200_OK)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Error changing password: {str(e)}")
            return Response({"error": f"Failed to change password: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([IsAuthenticated])
class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.COOKIES.get("refresh_token")

            if refresh_token:
                try:
                    token = RefreshToken(refresh_token)
                    token.blacklist()
                except ExpiredTokenError:
                    logger.warning("Attempted to blacklist an expired refresh token during logout.")
                except SimpleJWTTokenError as e:
                    logger.error(f"JWT token error during logout: {str(e)}")

            if request.auth is not None:
                try:
                    deny_access_token(request.auth)
                except Exception as e:
                    logger.error(f"Could not revoke access token on logout: {str(e)}")

            response = Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
            response.set_cookie(key='access_token', value='', httponly=True, secure=True, samesite='None')
            response.set_cookie(key='refresh_token', value='', httponly=True, secure=True, samesite='None')

            return response
        except Exception as e:
            logger.error(f"Error logging out user: {str(e)}")
            return Response({"error": f"Failed to log out: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@permission_classes([AllowAny])
class RefreshTokenView(APIView):
    authentication_classes = []
    REUSE_GRACE_SECONDS = 45

    def post(self, request):
        refresh_token = request.COOKIES.get('refresh_token')

        if not refresh_token:
            return Response({'detail': 'Refresh token not found'}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            payload = UntypedToken(refresh_token).payload
            if payload.get('token_type') != 'refresh' or not payload.get('jti'):
                raise SimpleJWTTokenError('Not a refresh token')
            cache_key = f"jwt_rotated:{payload['jti']}"

            with cache.lock(f"{cache_key}:lock", timeout=10, blocking_timeout=5):
                tokens = cache.get(cache_key)
                if not tokens:
                    serializer = TokenRefreshSerializer(data={'refresh': refresh_token})
                    serializer.is_valid(raise_exception=True)  # rejects blacklisted/expired tokens
                    tokens = {
                        'access': serializer.validated_data['access'],
                        'refresh': serializer.validated_data.get('refresh', refresh_token),
                    }
                    cache.set(cache_key, tokens, timeout=self.REUSE_GRACE_SECONDS)

            response = Response({'detail': 'Token refreshed successfully'}, status=status.HTTP_200_OK)
            response.set_cookie(key='access_token', value=tokens['access'], httponly=True, secure=True, samesite='None')
            response.set_cookie(key='refresh_token', value=tokens['refresh'], httponly=True, secure=True, samesite='None')

            return response
        except Exception as e:
            logger.error(f"Error refreshing token: {str(e)}")
            return Response({'detail': 'Invalid refresh token'}, status=status.HTTP_401_UNAUTHORIZED)


@permission_classes([AllowAny])
class GoogleAuthView(APIView):
    authentication_classes = []

    def post(self, request):
        token = request.data.get('id_token')
        if not token:
            return Response({'detail': 'ID token is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            token_data = google_id_token.verify_oauth2_token(
                token, google_requests.Request(), settings.GOOGLE_CLIENT_ID
            )
        except ValueError as e:
            logger.warning(f"Rejected Google ID token: {e}")
            return Response({'detail': 'Invalid Google token'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Error verifying Google ID token: {e}")
            return Response({'detail': 'Failed to verify Google token'}, status=status.HTTP_400_BAD_REQUEST)

        email = (token_data.get('email') or '').strip().lower()
        if not email or not token_data.get('email_verified'):
            return Response({'detail': 'Your Google email address is not verified'}, status=status.HTTP_400_BAD_REQUEST)
        
        name = token_data.get('name', '')
        picture = token_data.get('picture', '')

        user = Users.objects.filter(email__iexact=email).first()
        if user:
            if user.is_blocked:
                logger.warning(f"Blocked user attempted Google login: {user.email}")
                return Response({'detail': 'Your account is blocked, please contact support'}, status=status.HTTP_400_BAD_REQUEST)

            refresh = RefreshToken.for_user(user)
            response = Response(
                {
                    'status': 'exists',
                    'user_id': user.user_id,
                    'full_name': user.full_name,
                    'email': user.email,
                    'profile_image': user.profile_image,
                    'role': user.role
                },
                status=status.HTTP_200_OK
            )
            response.set_cookie(key='access_token', value=str(refresh.access_token), httponly=True, secure=True, samesite='None')
            response.set_cookie(key='refresh_token', value=str(refresh), httponly=True, secure=True, samesite='None')
            return response

        signup_token = signing.dumps(
            {'email': email, 'name': name, 'picture': picture}, salt=GOOGLE_SIGNUP_SALT
        )
        user_data = {
            'status': 'new',
            'email': email,
            'name': name,
            'picture': picture,
            'signup_token': signup_token,
        }
        return Response(
            {'status': 'new', 'redirect': 'complete_registration', 'user_data': user_data},
            status=status.HTTP_200_OK
        )


@permission_classes([AllowAny])
class CompleteRegistrationView(APIView):
    authentication_classes = []

    def post(self, request):
        signup_token = request.data.get('signup_token')
        if not signup_token:
            return Response(
                {'detail': 'Google sign-up session is missing. Please sign in with Google again.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            google_identity = signing.loads(signup_token, salt=GOOGLE_SIGNUP_SALT, max_age=GOOGLE_SIGNUP_MAX_AGE)
        except signing.SignatureExpired:
            return Response(
                {'detail': 'Your Google sign-up session has expired. Please sign in with Google again.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        except signing.BadSignature:
            return Response(
                {'detail': 'Invalid Google sign-up session. Please sign in with Google again.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        data = {
            'email': google_identity['email'],
            'name': google_identity.get('name') or google_identity['email'].split('@')[0],
            'picture': google_identity.get('picture') or '',
            'mobile': request.data.get('mobile'),
            'password': request.data.get('password'),
            'confirm_password': request.data.get('confirm_password'),
        }
        serializer = CompleteRegistrationSerializer(data=data)

        if serializer.is_valid():
            user = serializer.create(serializer.validated_data)
            
            refresh = RefreshToken.for_user(user)
            response = Response({
                    'detail': 'Successful',
                    'user_id': user.user_id,
                    'full_name': user.full_name,
                    'email': user.email,
                    'profile_image': user.profile_image,
                    'role': user.role
                }, status=status.HTTP_200_OK)
            response.set_cookie(key='access_token', value=str(refresh.access_token), httponly=True, secure=True, samesite='None')
            response.set_cookie(key='refresh_token', value=str(refresh), httponly=True, secure=True, samesite='None')
            return response
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@permission_classes([AllowAny])
class OrganizerListView(APIView):
    def get(self, request):
        try:
            organizers = OrganizerProfile.objects.select_related('user').filter(is_approved=True, is_rejected=False)
            serializer = OrganizerProfileSerializer(organizers, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Error fetching organizers: {str(e)}")
            return Response({'detail': 'Failed to fetch organizers'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

