from __future__ import annotations

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.role import Role
from app.models.user import RefreshToken, SavedPassenger, User, UserProfile, UserToken
from app.repositories.base import BaseRepository
from app.utils.datetime_utils import utcnow


class UserRepository(BaseRepository[User]):
    model = User

    def by_email(self, email: str, include_deleted: bool = False) -> User | None:
        stmt = select(User).where(func.lower(User.email) == email.lower())
        if not include_deleted:
            stmt = stmt.where(User.deleted_at.is_(None))
        return self.db.scalar(stmt)

    def get_active(self, user_id: int) -> User | None:
        return self.db.scalar(select(User).where(User.id == user_id, User.deleted_at.is_(None)))

    def roles_by_name(self, names: list[str]) -> list[Role]:
        return list(self.db.scalars(select(Role).where(Role.name.in_(names))))

    def list_users(self, q: str | None, role: str | None, active: bool | None):
        stmt = select(User).where(User.deleted_at.is_(None)).order_by(User.id.desc())
        if q:
            like = f"%{q.strip()}%"
            stmt = stmt.where(or_(User.email.like(like), User.full_name.like(like), User.phone.like(like)))
        if active is not None:
            stmt = stmt.where(User.is_active == active)
        if role:
            stmt = stmt.where(User.roles.any(Role.name == role))
        return stmt

    # profile
    def ensure_profile(self, user: User) -> UserProfile:
        if user.profile is None:
            user.profile = UserProfile(user_id=user.id, travel_preferences={}, payment_preferences={})
            self.db.add(user.profile)
            self.db.flush()
        return user.profile

    # saved passengers
    def passengers(self, user_id: int, kind: str | None = None) -> list[SavedPassenger]:
        stmt = select(SavedPassenger).where(SavedPassenger.user_id == user_id, SavedPassenger.deleted_at.is_(None)).order_by(SavedPassenger.id)
        if kind:
            stmt = stmt.where(SavedPassenger.kind == kind)
        return list(self.db.scalars(stmt))

    def passenger(self, user_id: int, passenger_id: int) -> SavedPassenger | None:
        return self.db.scalar(
            select(SavedPassenger).where(SavedPassenger.id == passenger_id, SavedPassenger.user_id == user_id, SavedPassenger.deleted_at.is_(None))
        )

    # tokens
    def refresh_by_hash(self, token_hash: str, for_update: bool = False) -> RefreshToken | None:
        stmt = select(RefreshToken).where(RefreshToken.token_hash == token_hash)
        return self.db.scalar(stmt.with_for_update() if for_update else stmt)

    def revoke_family(self, family_id: str) -> None:
        now = utcnow()
        for token in self.db.scalars(select(RefreshToken).where(RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None))):
            token.revoked_at = now

    def revoke_all_for_user(self, user_id: int) -> None:
        now = utcnow()
        for token in self.db.scalars(select(RefreshToken).where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))):
            token.revoked_at = now

    def user_token(self, token_hash: str, purpose: str) -> UserToken | None:
        return self.db.scalar(select(UserToken).where(UserToken.token_hash == token_hash, UserToken.purpose == purpose))

    def invalidate_user_tokens(self, user_id: int, purpose: str) -> None:
        now = utcnow()
        for token in self.db.scalars(select(UserToken).where(UserToken.user_id == user_id, UserToken.purpose == purpose, UserToken.used_at.is_(None))):
            token.used_at = now
