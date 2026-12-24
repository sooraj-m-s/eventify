from rest_framework_simplejwt.tokens import AccessToken, TokenError
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
import logging
from .models import Users
from .token_denylist import is_access_token_denied


logger = logging.getLogger(__name__)

class JWTAuthenticationFromCookies(BaseAuthentication):
    def authenticate(self, request):
        if request.path in ['/users/login/', '/users/register/', '/users/refresh-token/']:
            return None
        
        access_token = request.COOKIES.get("access_token")
        if not access_token:
            return None

        try:
            token = AccessToken(access_token)

            if is_access_token_denied(token.get("jti")):
                raise AuthenticationFailed("Token has been blacklisted.")
            user = Users.objects.get(user_id=token["user_id"])

            if user.is_blocked:
                raise AuthenticationFailed("User is blocked.")

        except Users.DoesNotExist:
            logger.error("User not found for the provided token.")
            return None
        except AuthenticationFailed:
            raise  # "blacklisted" / "blocked" must reach the client, not become anonymous
        except TokenError as e:
            logger.error(f"TokenError: {str(e)}")
            raise AuthenticationFailed("Token is expired, please refresh")
        except Exception as e:
            logger.error(f"Unexpected error: {str(e)}")
            return None

        return (user, token)

