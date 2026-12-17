from __future__ import annotations

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import AuthenticationError, ForbiddenError
from app.core.permissions import permissions_for_roles, user_has
from app.core.security import decode_access_token
from app.database.session import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository

bearer = HTTPBearer(auto_error=False, description="JWT access token from /auth/login")


def client_ip(request: Request) -> str | None:
    return request.client.host if request.client else None


def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User:
    if creds is None or creds.scheme.lower() != "bearer":
        raise AuthenticationError("Authentication required.", code="not_authenticated")
    payload = decode_access_token(creds.credentials)
    try:
        user_id = int(payload["sub"])
    except (KeyError, ValueError):
        raise AuthenticationError("Invalid authentication token.", code="invalid_token") from None
    user = UserRepository(db).get_active(user_id)
    if user is None:
        raise AuthenticationError("Account not found.", code="not_authenticated")
    if not user.is_active:
        raise ForbiddenError("This account has been disabled.", code="account_disabled")
    return user


def get_optional_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User | None:
    if creds is None:
        return None
    return get_current_user(creds, db)


def has_permission(db: Session, user: User, *codes: str) -> bool:
    return user_has(db, user, *codes)


def require_permission(*codes: str):
    """Allows the request when the user holds ANY of the given permissions."""

    def dependency(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> User:
        if not has_permission(db, user, *codes):
            raise ForbiddenError("You do not have permission to perform this action.", code="forbidden")
        return user

    return dependency


def require_roles(*roles: str):
    def dependency(user: User = Depends(get_current_user)) -> User:
        if not set(roles) & set(user.role_names):
            raise ForbiddenError("You do not have permission to perform this action.", code="forbidden")
        return user

    return dependency
