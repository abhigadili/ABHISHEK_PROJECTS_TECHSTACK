from __future__ import annotations

import uuid
from io import BytesIO

from fastapi import UploadFile
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import BadRequestError, ConflictError, ForbiddenError, NotFoundError
from app.core.permissions import STAFF_ASSIGNABLE, permissions_for_roles
from app.models.enums import RoleName
from app.models.user import SavedPassenger, User
from app.repositories.user_repository import UserRepository
from app.schemas.user import (
    AdminUserCreate, AdminUserUpdate, PaymentPreferences, ProfileOut, ProfileUpdate, SavedPassengerIn, TravelPreferences, UserOut,
)
from app.services import audit_service

PICTURE_DIR = "public/profile"


def picture_url(user: User) -> str | None:
    if user.profile and user.profile.profile_picture:
        return f"{settings.public_api_url.rstrip('/')}/media/profile/{user.profile.profile_picture}"
    return None


def user_out(db: Session, user: User) -> UserOut:
    return UserOut(
        id=user.id, email=user.email, full_name=user.full_name, phone=user.phone, roles=user.role_names,
        permissions=sorted(permissions_for_roles(db, user.role_names)), is_active=user.is_active,
        is_email_verified=user.is_email_verified, profile_picture_url=picture_url(user), created_at=user.created_at,
    )


class UserService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)

    # ------------------------------------------------------------ profile
    def profile(self, user: User) -> ProfileOut:
        p = self.users.ensure_profile(user)
        return ProfileOut(
            user=user_out(self.db, user), date_of_birth=p.date_of_birth, gender=p.gender, nationality=p.nationality, address_line=p.address_line,
            city=p.city, state=p.state, country=p.country, postal_code=p.postal_code, emergency_contact_name=p.emergency_contact_name,
            emergency_contact_phone=p.emergency_contact_phone, travel_preferences=p.travel_preferences or {}, payment_preferences=p.payment_preferences or {},
        )

    def update_profile(self, user: User, data: ProfileUpdate) -> ProfileOut:
        profile = self.users.ensure_profile(user)
        values = data.model_dump(exclude_unset=True)
        for field in ("full_name", "phone"):
            if field in values and values[field] is not None:
                setattr(user, field, values.pop(field))
            else:
                values.pop(field, None)
        for key, value in values.items():
            setattr(profile, key, value)
        self.db.commit()
        return self.profile(user)

    def update_travel_preferences(self, user: User, prefs: TravelPreferences) -> ProfileOut:
        self.users.ensure_profile(user).travel_preferences = prefs.model_dump(exclude_none=True)
        self.db.commit()
        return self.profile(user)

    def update_payment_preferences(self, user: User, prefs: PaymentPreferences) -> ProfileOut:
        self.users.ensure_profile(user).payment_preferences = prefs.model_dump(exclude_none=True)
        self.db.commit()
        return self.profile(user)

    def set_picture(self, user: User, upload: UploadFile) -> ProfileOut:
        limit = settings.max_profile_picture_mb * 1024 * 1024
        data = upload.file.read(limit + 1)
        if len(data) > limit:
            raise BadRequestError(f"Picture must be at most {settings.max_profile_picture_mb} MB.", code="file_too_large")
        try:  # never trust the client's filename / content type: decode the pixels and re-encode
            with Image.open(BytesIO(data)) as img:
                if img.format not in {"JPEG", "PNG", "WEBP"}:
                    raise BadRequestError("Only JPEG, PNG or WebP images are allowed.", code="unsupported_image")
                img = img.convert("RGB")
                img.thumbnail((512, 512))
                out = BytesIO()
                img.save(out, format="WEBP", quality=85)
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
            raise BadRequestError("The uploaded file is not a valid image.", code="invalid_image") from None
        directory = settings.storage_path / PICTURE_DIR
        directory.mkdir(parents=True, exist_ok=True)
        name = f"{uuid.uuid4().hex}.webp"
        (directory / name).write_bytes(out.getvalue())
        profile = self.users.ensure_profile(user)
        self._delete_picture_file(profile.profile_picture)
        profile.profile_picture = name
        self.db.commit()
        return self.profile(user)

    def remove_picture(self, user: User) -> ProfileOut:
        profile = self.users.ensure_profile(user)
        self._delete_picture_file(profile.profile_picture)
        profile.profile_picture = None
        self.db.commit()
        return self.profile(user)

    @staticmethod
    def _delete_picture_file(name: str | None) -> None:
        if name and "/" not in name and "\\" not in name:
            (settings.storage_path / PICTURE_DIR / name).unlink(missing_ok=True)

    # ------------------------------------------------------------ saved passengers
    def list_passengers(self, user: User, kind: str | None = None) -> list[SavedPassenger]:
        return self.users.passengers(user.id, kind)

    def add_passenger(self, user: User, data: SavedPassengerIn) -> SavedPassenger:
        if len(self.users.passengers(user.id)) >= 30:
            raise ConflictError("You can save up to 30 passengers.", code="passenger_limit")
        p = SavedPassenger(user_id=user.id, **data.model_dump())
        self.users.add(p)
        self.db.commit()
        return p

    def update_passenger(self, user: User, passenger_id: int, data: SavedPassengerIn) -> SavedPassenger:
        p = self._own_passenger(user, passenger_id)
        for k, v in data.model_dump().items():
            setattr(p, k, v)
        self.db.commit()
        return p

    def delete_passenger(self, user: User, passenger_id: int) -> None:
        from app.utils.datetime_utils import utcnow

        self._own_passenger(user, passenger_id).deleted_at = utcnow()
        self.db.commit()

    def _own_passenger(self, user: User, passenger_id: int) -> SavedPassenger:
        p = self.users.passenger(user.id, passenger_id)
        if p is None:
            raise NotFoundError("Saved passenger not found", code="passenger_not_found")
        return p

    # ------------------------------------------------------------ administration of users
    def admin_create(self, actor: User, data: AdminUserCreate, ip: str | None = None) -> User:
        from app.core.security import hash_password, validate_password_strength

        validate_password_strength(data.password)
        if self.users.by_email(data.email, include_deleted=True):
            raise ConflictError("An account with this email already exists.", code="email_taken")
        roles = self._roles_for_assignment(actor, data.roles)
        user = User(email=data.email.lower(), full_name=data.full_name, phone=data.phone, password_hash=hash_password(data.password), roles=roles, is_email_verified=True)
        self.users.add(user)
        self.users.ensure_profile(user)
        audit_service.record(self.db, actor.id, "admin.user_create", "user", user.id, {"roles": data.roles}, ip)
        self.db.commit()
        return user

    def admin_update(self, actor: User, user_id: int, data: AdminUserUpdate, ip: str | None = None) -> User:
        user = self._target(user_id)
        if user.id == actor.id and data.is_active is False:
            raise BadRequestError("You cannot deactivate your own account.", code="self_deactivate")
        self._guard_target(actor, user)
        for k, v in data.model_dump(exclude_unset=True).items():
            setattr(user, k, v)
        if data.is_active is False:
            self.users.revoke_all_for_user(user.id)
        audit_service.record(self.db, actor.id, "admin.user_update", "user", user.id, data.model_dump(exclude_unset=True), ip)
        self.db.commit()
        return user

    def assign_roles(self, actor: User, user_id: int, role_names: list[str], ip: str | None = None) -> User:
        user = self._target(user_id)
        self._guard_target(actor, user)
        user.roles = self._roles_for_assignment(actor, role_names)
        if user.id == actor.id and RoleName.SUPER_ADMIN.value in actor.role_names and RoleName.SUPER_ADMIN.value not in role_names:
            raise BadRequestError("You cannot remove your own SUPER_ADMIN role.", code="self_demote")
        audit_service.record(self.db, actor.id, "admin.roles_assigned", "user", user.id, {"roles": role_names}, ip)
        self.db.commit()
        return user

    def _target(self, user_id: int) -> User:
        user = self.users.get_active(user_id)
        if user is None:
            raise NotFoundError("User not found", code="user_not_found")
        return user

    def _guard_target(self, actor: User, target: User) -> None:
        """Only SUPER_ADMIN may modify ADMIN / SUPER_ADMIN accounts."""
        privileged = {RoleName.ADMIN.value, RoleName.SUPER_ADMIN.value}
        if privileged & set(target.role_names) and RoleName.SUPER_ADMIN.value not in actor.role_names and target.id != actor.id:
            raise ForbiddenError("Only a SUPER_ADMIN can modify administrator accounts.", code="forbidden")

    def _roles_for_assignment(self, actor: User, names: list[str]):
        valid = {r.value for r in RoleName}
        bad = [n for n in names if n not in valid]
        if bad:
            raise BadRequestError(f"Unknown role(s): {', '.join(bad)}", code="unknown_role")
        is_super = RoleName.SUPER_ADMIN.value in actor.role_names
        if not is_super and any(RoleName(n) not in STAFF_ASSIGNABLE for n in names):
            raise ForbiddenError("Only a SUPER_ADMIN can assign ADMIN or SUPER_ADMIN roles.", code="forbidden")
        return self.users.roles_by_name(list(dict.fromkeys(names)))
