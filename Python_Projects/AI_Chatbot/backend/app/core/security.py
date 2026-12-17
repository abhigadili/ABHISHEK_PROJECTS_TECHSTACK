"""Password hashing (bcrypt) and JWT creation/validation (PyJWT)."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings
from app.core.exceptions import AuthenticationError

BCRYPT_MAX_BYTES = 72  # bcrypt ignores/rejects anything beyond 72 bytes


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8")[:BCRYPT_MAX_BYTES], password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user_id: int) -> tuple[str, int]:
    """Return (token, expires_in_seconds)."""
    expires = timedelta(minutes=settings.access_token_expire_minutes)
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user_id), "iat": now, "exp": now + expires}
    token = jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)
    return token, int(expires.total_seconds())


def decode_access_token(token: str) -> int:
    """Validate signature + expiry and return the user id; raise AuthenticationError otherwise."""
    try:
        payload = jwt.decode(
            token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm], options={"require": ["exp", "sub"]}
        )
        return int(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise AuthenticationError("Session expired, please log in again", code="token_expired") from None
    except (jwt.InvalidTokenError, ValueError):
        raise AuthenticationError("Invalid authentication token", code="invalid_token") from None
