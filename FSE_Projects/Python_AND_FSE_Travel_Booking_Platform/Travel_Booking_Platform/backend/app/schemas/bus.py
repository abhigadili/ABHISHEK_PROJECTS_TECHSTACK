from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from app.schemas.booking import ContactIn, LineOut, PassengerIn
from app.schemas.common import Money, ORMModel

BusLayout = Literal["SEATER", "SEMI_SLEEPER", "SLEEPER", "AC_SLEEPER"]


class CityOut(BaseModel):
    city: str
    points: int


class BusPointOut(BaseModel):
    id: int
    city: str
    name: str
    landmark: str | None = None
    time: datetime | None = None  # populated when the point is shown for a dated trip
    point_type: str | None = None


class OperatorOut(ORMModel):
    id: int
    name: str
    avg_rating: float
    rating_count: int


class BusSearchResult(BaseModel):
    schedule_id: int
    bus_id: int
    bus_name: str
    operator: OperatorOut
    layout: str
    layout_name: str
    is_ac: bool
    amenities: list[str]
    from_city: str
    to_city: str
    departure_at: datetime
    arrival_at: datetime
    duration_minutes: int
    distance_km: int
    fare_from: Money
    total_seats: int
    available_seats: int
    boarding_points: list[BusPointOut]
    dropping_points: list[BusPointOut]
    run_date: date


class BusSearchResponse(BaseModel):
    journey_date: date
    count: int
    results: list[BusSearchResult]
    inventory_source: str
    disclaimer: str


class BusScheduleDetail(BaseModel):
    schedule_id: int
    bus_id: int
    bus_name: str
    registration_number: str
    operator: OperatorOut
    layout: str
    layout_name: str
    is_ac: bool
    amenities: list[str]
    from_city: str
    to_city: str
    departure_time: str
    duration_minutes: int
    distance_km: int
    base_fare: Money
    running_days: list[str]
    boarding_points: list[BusPointOut]
    dropping_points: list[BusPointOut]
    inventory_source: str


class BusSeatOut(BaseModel):
    id: int
    label: str
    deck: str
    row: int
    col: int
    seat_type: str
    ladies_only: bool
    status: Literal["AVAILABLE", "BOOKED", "HELD"]
    fare: Money  # total payable for this seat (taxes and fees included)
    booked_gender: str | None = None


class BusSeatMap(BaseModel):
    schedule_id: int
    journey_date: date
    layout: str
    is_ac: bool
    columns: int
    aisle_after: int
    decks: list[str]
    seats: list[BusSeatOut]
    available_seats: int
    total_seats: int
    boarding_points: list[BusPointOut]
    dropping_points: list[BusPointOut]
    departure_at: datetime
    arrival_at: datetime
    inventory_source: str
    disclaimer: str


class BusReserveRequest(BaseModel):
    schedule_id: int
    journey_date: date
    boarding_point_id: int
    dropping_point_id: int
    seat_ids: list[int] | None = Field(None, min_length=1, max_length=6)
    passenger_count: int | None = Field(None, ge=1, le=6)
    idempotency_key: str | None = Field(None, max_length=80)

    @model_validator(mode="after")
    def _either(self):
        if not self.seat_ids and not self.passenger_count:
            raise ValueError("Provide seat_ids or passenger_count")
        if self.seat_ids and len(set(self.seat_ids)) != len(self.seat_ids):
            raise ValueError("seat_ids must be unique")
        return self


class BusBookRequest(BaseModel):
    reservation_id: int
    contact: ContactIn
    passengers: list[PassengerIn] = Field(min_length=1, max_length=6)
    idempotency_key: str | None = Field(None, max_length=80)
