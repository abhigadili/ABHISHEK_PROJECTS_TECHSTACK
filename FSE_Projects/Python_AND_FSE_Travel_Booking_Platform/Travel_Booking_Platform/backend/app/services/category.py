"""Interface every travel category implements so the common booking engine never needs `if category == ...` logic."""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Callable, Protocol

from sqlalchemy.orm import Session

from app.models.booking import Booking, Reservation
from app.models.cancellation import CancellationPolicy
from app.models.enums import Category
from app.services.pricing_service import Line


@dataclass
class PassengerDraft:
    full_name: str
    age: int
    gender: str
    passenger_type: str = "ADULT"
    seat_kind: str | None = None
    seat_id: int | None = None
    seat_label: str | None = None
    preference: str | None = None
    meal_preference: str | None = None
    extra_baggage_kg: int = 0
    room_index: int | None = None
    is_primary: bool = False
    ticket_number: str | None = None
    lines: list[Line] = field(default_factory=list)


@dataclass
class BookingDraft:
    category: str
    summary: str
    travel_start: datetime
    travel_end: datetime | None
    contact_name: str
    contact_email: str
    contact_phone: str
    passengers: list[PassengerDraft]
    shared_lines: list[Line] = field(default_factory=list)
    detail_factories: list[Callable[[int], object]] = field(default_factory=list)  # build detail rows once the booking id exists


@dataclass
class CancellationContext:
    """What the policy engine needs to price a cancellation."""

    policy: CancellationPolicy | None
    hours_before: float
    unit_count: int  # passengers (train/bus/flight) or rooms (hotel)
    nights: int = 0
    meta: dict = field(default_factory=dict)


class CategoryAdapter(Protocol):
    category: Category

    def commit_inventory(self, db: Session, booking: Booking, reservation: Reservation) -> bool: ...

    def release_hold(self, db: Session, reservation: Reservation) -> None: ...

    def free_cancelled(self, db: Session, booking: Booking, passenger_ids: list[int], rooms: int | None) -> None: ...

    def details(self, db: Session, booking: Booking) -> dict: ...

    def cancellation_context(self, db: Session, booking: Booking, passenger_ids: list[int], rooms: int | None) -> CancellationContext: ...

    def review_target(self, db: Session, booking: Booking) -> tuple[str, int]: ...

    def owner_user_ids(self, db: Session, booking: Booking) -> set[int]: ...

    def ticket_info(self, db: Session, booking: Booking) -> dict: ...


def get_adapter(category: str) -> CategoryAdapter:
    # imported lazily to avoid circular imports between the engine and the category services
    if category == Category.TRAIN:
        from app.services.train_service import TrainAdapter as A
    elif category == Category.BUS:
        from app.services.bus_service import BusAdapter as A
    elif category == Category.FLIGHT:
        from app.services.flight_service import FlightAdapter as A
    else:
        from app.services.hotel_service import HotelAdapter as A
    return A()
