from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.common import Money, ORMModel
from app.utils.validators import validate_person_name, validate_phone

Gender = Literal["M", "F", "O"]
MealPreference = Literal["VEG", "NON_VEG", "JAIN", "VEGAN", "NONE"]


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        return validate_person_name(v)

    @field_validator("phone")
    @classmethod
    def _phone(cls, v):
        return validate_phone(v)


class PassengerIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    age: int = Field(ge=0, le=120)
    gender: Gender
    seat_id: int | None = None  # train / bus / flight: which held seat this passenger takes (optional, defaults to order)
    preference: str | None = Field(None, max_length=20)
    meal_preference: MealPreference | None = None
    extra_baggage_kg: int = Field(0, ge=0, le=40)
    room_index: int | None = Field(None, ge=1, le=9)  # hotels

    @field_validator("full_name")
    @classmethod
    def _name(cls, v):
        return validate_person_name(v)


class LineOut(BaseModel):
    label: str
    base: Money
    tax: Money
    fee: Money
    total: Money
    kind: str = "FARE"
    passenger_type: str | None = None


class QuoteOut(BaseModel):
    category: str
    currency: str
    lines: list[LineOut]
    base_total: Money
    tax_total: Money
    fee_total: Money
    total: Money
    meta: dict = {}


class ReservationOut(BaseModel):
    id: int
    category: str
    status: str
    expires_at: datetime
    seconds_left: int
    quote: QuoteOut
    selection: dict
    inventory_source: str


class PassengerOut(ORMModel):
    id: int
    full_name: str
    age: int
    gender: str
    passenger_type: str
    seat_label: str | None = None
    preference: str | None = None
    meal_preference: str | None = None
    extra_baggage_kg: int = 0
    room_index: int | None = None
    is_primary: bool = False
    paid_amount: Money
    status: str
    ticket_number: str | None = None


class StatusHistoryOut(ORMModel):
    from_status: str | None
    to_status: str
    reason: str | None
    created_at: datetime


class BookingOut(BaseModel):
    id: int
    booking_ref: str
    category: str
    status: str
    summary: str
    base_amount: Money
    tax_amount: Money
    fee_amount: Money
    total_amount: Money
    refunded_amount: Money
    currency: str
    contact_name: str
    contact_email: str
    contact_phone: str
    travel_start: datetime | None
    travel_end: datetime | None
    expires_at: datetime | None
    confirmed_at: datetime | None
    cancelled_at: datetime | None
    created_at: datetime
    inventory_source: str
    order_id: int | None = None
    order_number: str | None = None
    passengers: list[PassengerOut]
    details: dict
    can_cancel: bool
    can_review: bool = False
    ticket_available: bool
    simulated_payment: bool = False


class BookingListItem(BaseModel):
    id: int
    booking_ref: str
    category: str
    status: str
    summary: str
    total_amount: Money
    travel_start: datetime | None
    created_at: datetime
    passenger_count: int
    order_number: str | None = None
    can_cancel: bool
