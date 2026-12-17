from __future__ import annotations

import uuid
from datetime import timedelta

from sqlalchemy.orm import Session

from app.core import permissions as perms
from app.core.config import settings
from app.core.exceptions import AuthenticationError, BadRequestError, ConflictError, ForbiddenError
from app.core.logging_config import get_logger
from app.core.security import (
    create_access_token, hash_password, hash_token, new_opaque_token, validate_password_strength, verify_password,
)
from app.models.enums import RoleName
from app.models.user import RefreshToken, User, UserProfile, UserToken
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest, TokenResponse
from app.services import audit_service
from app.services.notification_service import send_email_now
from app.services.user_service import user_out
from app.utils.datetime_utils import utcnow

log = get_logger("auth")
MAX_FAILED_LOGINS = 5
LOCK_MINUTES = 15
GENERIC_LOGIN_ERROR = "Incorrect email or password."


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)

    # ------------------------------------------------------------ register / login
    def register(self, data: RegisterRequest, ip: str | None = None, user_agent: str | None = None) -> TokenResponse:
        validate_password_strength(data.password)
        if self.users.by_email(data.email, include_deleted=True):
            raise ConflictError("An account with this email already exists.", code="email_taken")
        roles = self.users.roles_by_name([RoleName.CUSTOMER.value])
        user = User(email=data.email.lower(), full_name=data.full_name, phone=data.phone, password_hash=hash_password(data.password), roles=roles)
        self.users.add(user)
        self.users.ensure_profile(user)
        audit_service.record(self.db, user.id, "user.register", "user", user.id, ip=ip)
        raw = self._create_user_token(user, "EMAIL_VERIFY", timedelta(days=2))
        tokens = self._issue_tokens(user, ip=ip, user_agent=user_agent)
        self.db.commit()
        self._email_verification(user, raw)
        return tokens

    def login(self, email: str, password: str, ip: str | None = None, user_agent: str | None = None) -> TokenResponse:
        user = self.users.by_email(email)
        now = utcnow()
        if user and user.locked_until and user.locked_until > now:
            raise AuthenticationError("Too many failed attempts. Try again later.", code="account_locked")
        if not verify_password(password, user.password_hash if user else None):
            if user:
                user.failed_login_count += 1
                if user.failed_login_count >= MAX_FAILED_LOGINS:
                    user.locked_until, user.failed_login_count = now + timedelta(minutes=LOCK_MINUTES), 0
                    audit_service.record(self.db, user.id, "user.locked", "user", user.id, ip=ip)
                self.db.commit()
            raise AuthenticationError(GENERIC_LOGIN_ERROR, code="invalid_credentials")
        assert user is not None
        if not user.is_active:
            raise ForbiddenError("This account has been disabled. Contact support.", code="account_disabled")
        user.failed_login_count, user.locked_until, user.last_login_at = 0, None, now
        tokens = self._issue_tokens(user, ip=ip, user_agent=user_agent)
        self.db.commit()
        return tokens

    # ------------------------------------------------------------ tokens
    def _issue_tokens(self, user: User, family_id: str | None = None, ip: str | None = None, user_agent: str | None = None) -> TokenResponse:
        access, expires_in = create_access_token(user.id, user.role_names)
        raw, token_hash = new_opaque_token()
        self.db.add(RefreshToken(
            user_id=user.id, family_id=family_id or uuid.uuid4().hex, token_hash=token_hash,
            expires_at=utcnow() + timedelta(days=settings.refresh_token_expire_days), created_at=utcnow(),
            ip_address=ip, user_agent=(user_agent or "")[:255] or None,
        ))
        self.db.flush()
        return TokenResponse(access_token=access, refresh_token=raw, expires_in=expires_in, user=user_out(self.db, user))

    def refresh(self, raw_token: str, ip: str | None = None, user_agent: str | None = None) -> TokenResponse:
        """Rotation: every refresh token works once. Re-using an old one revokes the whole family (theft detection)."""
        record = self.users.refresh_by_hash(hash_token(raw_token), for_update=True)
        if record is None:
            raise AuthenticationError("Invalid refresh token.", code="invalid_refresh_token")
        if record.revoked_at is not None:
            self.users.revoke_family(record.family_id)
            self.db.commit()
            log.warning("refresh_token_reuse", extra={"user_id": record.user_id})
            raise AuthenticationError("This session is no longer valid. Please sign in again.", code="refresh_token_reused")
        if record.expires_at <= utcnow():
            raise AuthenticationError("Your session has expired. Please sign in again.", code="refresh_token_expired")
        user = self.users.get_active(record.user_id)
        if user is None or not user.is_active:
            raise AuthenticationError("Account unavailable.", code="account_disabled")
        tokens = self._issue_tokens(user, family_id=record.family_id, ip=ip, user_agent=user_agent)
        record.revoked_at, record.replaced_by_hash = utcnow(), hash_token(tokens.refresh_token)
        self.db.commit()
        return tokens

    def logout(self, raw_token: str | None) -> None:
        if raw_token:
            record = self.users.refresh_by_hash(hash_token(raw_token))
            if record:
                self.users.revoke_family(record.family_id)
                self.db.commit()

    # ------------------------------------------------------------ passwords
    def change_password(self, user: User, current: str, new: str) -> None:
        if not verify_password(current, user.password_hash):
            raise BadRequestError("Current password is incorrect.", code="invalid_current_password")
        validate_password_strength(new)
        if verify_password(new, user.password_hash):
            raise BadRequestError("The new password must differ from the current one.", code="password_unchanged")
        user.password_hash = hash_password(new)
        self.users.revoke_all_for_user(user.id)
        audit_service.record(self.db, user.id, "user.password_changed", "user", user.id)
        self.db.commit()

    def forgot_password(self, email: str, frontend: str) -> None:
        """Always succeeds from the caller's point of view (no account enumeration)."""
        user = self.users.by_email(email)
        if not user or not user.is_active:
            return
        self.users.invalidate_user_tokens(user.id, "PASSWORD_RESET")
        raw = self._create_user_token(user, "PASSWORD_RESET", timedelta(hours=1))
        self.db.commit()
        base = {"react": settings.frontend_react_url, "angular": settings.frontend_angular_url, "nextjs": settings.frontend_nextjs_url}[frontend]
        link = f"{base.rstrip('/')}/reset-password?token={raw}"
        sent = send_email_now(user.email, "Reset your password", f"Hello {user.full_name},\n\nUse this link within 1 hour to reset your password:\n{link}\n\nIf you did not ask for this, ignore this email.")
        if not sent and not settings.is_production:
            log.info("password_reset_link_dev_only", extra={"user_id": user.id, "link": link})  # dev convenience when SMTP is not configured

    def reset_password(self, raw_token: str, new_password: str) -> None:
        token = self.users.user_token(hash_token(raw_token), "PASSWORD_RESET")
        if token is None or token.used_at is not None or token.expires_at <= utcnow():
            raise BadRequestError("This reset link is invalid or has expired.", code="invalid_reset_token")
        validate_password_strength(new_password)
        user = self.users.get_active(token.user_id)
        if user is None:
            raise BadRequestError("This reset link is invalid or has expired.", code="invalid_reset_token")
        user.password_hash = hash_password(new_password)
        user.failed_login_count, user.locked_until = 0, None
        token.used_at = utcnow()
        self.users.revoke_all_for_user(user.id)
        audit_service.record(self.db, user.id, "user.password_reset", "user", user.id)
        self.db.commit()

    # ------------------------------------------------------------ email verification
    def verify_email(self, raw_token: str) -> None:
        token = self.users.user_token(hash_token(raw_token), "EMAIL_VERIFY")
        if token is None or token.used_at is not None or token.expires_at <= utcnow():
            raise BadRequestError("This verification link is invalid or has expired.", code="invalid_verification_token")
        user = self.users.get_active(token.user_id)
        if user is None:
            raise BadRequestError("This verification link is invalid or has expired.", code="invalid_verification_token")
        user.is_email_verified = True
        token.used_at = utcnow()
        self.db.commit()

    def resend_verification(self, user: User) -> None:
        if user.is_email_verified:
            return
        self.users.invalidate_user_tokens(user.id, "EMAIL_VERIFY")
        raw = self._create_user_token(user, "EMAIL_VERIFY", timedelta(days=2))
        self.db.commit()
        self._email_verification(user, raw)

    def _create_user_token(self, user: User, purpose: str, ttl: timedelta) -> str:
        raw, token_hash = new_opaque_token()
        self.db.add(UserToken(user_id=user.id, purpose=purpose, token_hash=token_hash, expires_at=utcnow() + ttl, created_at=utcnow()))
        self.db.flush()
        return raw

    def _email_verification(self, user: User, raw: str) -> None:
        link = f"{settings.frontend_react_url.rstrip('/')}/verify-email?token={raw}"
        sent = send_email_now(user.email, "Verify your email", f"Hello {user.full_name},\n\nConfirm your email address:\n{link}")
        if not sent and not settings.is_production:
            log.info("email_verification_link_dev_only", extra={"user_id": user.id, "link": link})


def ensure_roles_seeded(db: Session) -> None:
    perms.sync_roles_and_permissions(db)
    db.commit()
