from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.common import ORMModel
from app.utils.validators import validate_person_name, validate_phone


class UserOut(ORMModel):
    id: int
    email: str
    full_name: str
    phone: str | None = None
    roles: list[str]
    permissions: list[str] = []
    is_active: bool
    is_email_verified: bool
    profile_picture_url: str | None = None
    created_at: datetime


class ProfileOut(BaseModel):
    user: UserOut
    date_of_birth: date | None = None
    gender: str | None = None
    nationality: str | None = None
    address_line: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    postal_code: str | None = None
    emergency_contact_name: str | None = None
    emergency_contact_phone: str | None = None
    travel_preferences: dict = {}
    payment_preferences: dict = {}


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=2, max_length=120)
    phone: str | None = None
    date_of_birth: date | None = None
    gender: Literal["M", "F", "O"] | None = None
    nationality: str | None = Field(None, max_length=60)
    address_line: str | None = Field(None, max_length=255)
    city: str | None = Field(None, max_length=80)
    state: str | None = Field(None, max_length=80)
    country: str | None = Field(None, max_length=60)
    postal_code: str | None = Field(None, max_length=15)
    emergency_contact_name: str | None = Field(None, max_length=120)
    emergency_contact_phone: str | None = None

    @field_validator("full_name")
    @classmethod
    def _name(cls, v):
        return validate_person_name(v) if v else v

    @field_validator("phone", "emergency_contact_phone")
    @classmethod
    def _phone(cls, v):
        return validate_phone(v) if v else v

    @field_validator("date_of_birth")
    @classmethod
    def _dob(cls, v):
        if v and (v > date.today() or v.year < 1900):
            raise ValueError("Date of birth is not valid")
        return v


class TravelPreferences(BaseModel):
    preferred_class_train: str | None = Field(None, max_length=3)
    berth_preference: Literal["LOWER", "MIDDLE", "UPPER", "SIDE_LOWER", "SIDE_UPPER", "WINDOW", "AISLE", "NO_PREFERENCE"] | None = None
    meal_preference: Literal["VEG", "NON_VEG", "JAIN", "VEGAN", "NONE"] | None = None
    preferred_cabin: Literal["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"] | None = None
    seat_preference: Literal["WINDOW", "AISLE", "NO_PREFERENCE"] | None = None
    home_city: str | None = Field(None, max_length=80)
    preferred_star_rating: int | None = Field(None, ge=1, le=5)


class PaymentPreferences(BaseModel):
    """Only non-sensitive preferences. Card numbers / CVV are never accepted or stored."""

    preferred_method: Literal["UPI", "CARD", "NETBANKING", "WALLET"] | None = None
    upi_handle_label: str | None = Field(None, max_length=60)


class SavedPassengerIn(BaseModel):
    kind: Literal["PASSENGER", "TRAVELLER"] = "PASSENGER"
    full_name: str = Field(min_length=2, max_length=120)
    date_of_birth: date | None = None
    gender: Literal["M", "F", "O"]
    relation: str | None = Field(None, max_length=30)
    nationality: str | None = Field(None, max_length=60)
    meal_preference: Literal["VEG", "NON_VEG", "JAIN", "VEGAN", "NONE"] | None = None
    berth_preference: str | None = Field(None, max_length=20)

    @field_validator("full_name")
    @classmethod
    def _name(cls, v):
        return validate_person_name(v)


class SavedPassengerOut(SavedPassengerIn, ORMModel):
    id: int


class AdminUserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)
    full_name: str = Field(min_length=2, max_length=120)
    phone: str | None = None
    roles: list[str] = Field(min_length=1)


class AdminUserUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=2, max_length=120)
    phone: str | None = None
    is_active: bool | None = None


class RoleAssignment(BaseModel):
    roles: list[str] = Field(min_length=1)
