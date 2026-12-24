import logging, time
from django.core.cache import cache


logger = logging.getLogger(__name__)

_KEY = "jwt_denied_access:{}"


def deny_access_token(payload):
    """Revoke an access token (payload: a token object or claims dict with jti + exp)."""
    jti, exp = payload.get("jti"), payload.get("exp")
    if not jti or not exp:
        return
    ttl = int(exp - time.time())
    if ttl > 0:  # already-expired tokens are rejected anyway
        cache.set(_KEY.format(jti), 1, timeout=ttl)


def is_access_token_denied(jti):
    """True if this access token was revoked at logout.

    Fails open if Redis is unreachable: revoked tokens live at most ACCESS_TOKEN_LIFETIME,
    and failing closed would log every user out during a Redis outage.
    """
    if not jti:
        return False
    try:
        return cache.get(_KEY.format(jti)) is not None
    except Exception as e:
        logger.warning(f"Access-token denylist unavailable: {e}")
        return False

