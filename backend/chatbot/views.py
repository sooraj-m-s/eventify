import logging
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework.views import APIView

from .agent import EvaUnavailable, chat


logger = logging.getLogger(__name__)

MAX_MESSAGE_CHARS = 1000
MAX_HISTORY_ITEMS = 12
MAX_HISTORY_CHARS = 5000


class EvaUserThrottle(UserRateThrottle):
    scope = 'eva_user'
    rate = '40/hour'


class EvaAnonThrottle(AnonRateThrottle):
    scope = 'eva_anon'
    rate = '10/hour'


def _clean_history(raw):
    """Keep only well-formed text turns; drop anything else the browser sent."""
    if not isinstance(raw, list):
        return []
    history = []
    for item in raw[-MAX_HISTORY_ITEMS:]:
        if not isinstance(item, dict):
            continue
        role, content = item.get('role'), item.get('content')
        if role in ('user', 'assistant') and isinstance(content, str) and content.strip():
            history.append({'role': role, 'content': content.strip()[:MAX_HISTORY_CHARS]})
    # The conversation must start with a user turn.
    while history and history[0]['role'] != 'user':
        history.pop(0)
    return history


class EvaMessageView(APIView):
    """
    POST /chatbot/message/
    body: {"message": "...", "history": [{"role": "user"|"assistant", "content": "..."}]}

    Open to guests (event search works for everyone). Personal tools inside the
    agent check request.user themselves, so guests can never read anyone's data.
    """
    permission_classes = [AllowAny]
    throttle_classes = [EvaUserThrottle, EvaAnonThrottle]

    def post(self, request):
        message = request.data.get('message')
        if not isinstance(message, str) or not message.strip():
            return Response({'success': False, 'message': 'Please type a message.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(message) > MAX_MESSAGE_CHARS:
            return Response(
                {'success': False, 'message': f'Message is too long (max {MAX_MESSAGE_CHARS} characters).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        history = _clean_history(request.data.get('history'))

        try:
            result = chat(request.user, message.strip(), history)
        except EvaUnavailable as e:
            return Response({'success': False, 'message': str(e)}, status=e.status)
        except Exception:
            logger.exception('Eva: unexpected error')
            return Response(
                {'success': False, 'message': 'Eva ran into a problem. Please try again.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({'success': True, **result}, status=status.HTTP_200_OK)

