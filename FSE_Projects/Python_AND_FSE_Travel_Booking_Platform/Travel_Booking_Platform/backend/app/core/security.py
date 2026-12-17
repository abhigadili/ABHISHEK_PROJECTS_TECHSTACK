"""Password hashing (bcrypt), JWT access tokens, opaque one-time tokens and HMAC helpers."""
from __future__ import annotations

import hashlib
import hmac
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings
from app.core.exceptions import AuthenticationError, BadRequestError

PASSWORD_MAX_BYTES = 72  # bcrypt limit


def validate_password_strength(password: str) -> None:
    if len(password) < 8:
        raise BadRequestError("Password must be at least 8 characters long", code="weak_password")
    if len(password.encode()) > PASSWORD_MAX_BYTES:
        raise BadRequestError("Password must be at most 72 bytes long", code="weak_password")
    if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        raise BadRequestError("Password must contain at least one letter and one digit", code="weak_password")


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()


_DUMMY_HASH = bcrypt.hashpw(b"timing-equaliser", bcrypt.gensalt(rounds=12)).decode()


def verify_password(password: str, password_hash: str | None) -> bool:
    """Constant-ish time: verifies against a dummy hash when the user does not exist."""
    try:
        return bcrypt.checkpw(password.encode()[:PASSWORD_MAX_BYTES], (password_hash or _DUMMY_HASH).encode()) and password_hash is not None
    except ValueError:
        return False


def create_access_token(user_id: int, roles: list[str], expires_minutes: int | None = None) -> tuple[str, int]:
    minutes = expires_minutes if expires_minutes is not None else settings.access_token_expire_minutes
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user_id), "roles": roles, "type": "access", "jti": uuid.uuid4().hex, "iat": now, "exp": now + timedelta(minutes=minutes)}
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm), minutes * 60


def decode_access_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm], options={"require": ["exp", "sub"]})
    except jwt.ExpiredSignatureError:
        raise AuthenticationError("Your session has expired. Please sign in again.", code="token_expired") from None
    except jwt.PyJWTError:
        raise AuthenticationError("Invalid authentication token.", code="invalid_token") from None
    if payload.get("type") != "access":
        raise AuthenticationError("Invalid authentication token.", code="invalid_token")
    return payload


def new_opaque_token() -> tuple[str, str]:
    """Returns (raw_token_for_the_client, sha256_hash_for_storage)."""
    raw = secrets.token_urlsafe(48)
    return raw, hash_token(raw)


def hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def hmac_sha256_hex(secret: str, message: str | bytes) -> str:
    msg = message.encode() if isinstance(message, str) else message
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


def constant_time_equals(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


def mock_gateway_secret() -> str:
    """Secret used to sign simulated-gateway callbacks; derived so no extra variable has to be configured."""
    return hmac_sha256_hex(settings.jwt_secret_key, "mock-payment-gateway")
