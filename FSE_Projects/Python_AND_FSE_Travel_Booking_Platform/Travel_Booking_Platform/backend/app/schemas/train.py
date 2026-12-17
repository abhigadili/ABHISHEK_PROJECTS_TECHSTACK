from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from app.schemas.booking import ContactIn, LineOut, PassengerIn
from app.schemas.common import Money, ORMModel

Quota = Literal["GENERAL", "TATKAL", "LADIES", "SENIOR_CITIZEN"]
BerthPreference = Literal["LOWER", "MIDDLE", "UPPER", "SIDE_LOWER", "SIDE_UPPER", "WINDOW", "AISLE", "NO_PREFERENCE"]


class StationOut(ORMModel):
    id: int
    code: str
    name: str
    city: str
    state: str


class TrainClassAvailability(BaseModel):
    class_code: str
    class_name: str
    is_ac: bool
    total_seats: int
    available_seats: int
    status: Literal["AVAILABLE", "FEW_SEATS", "SOLD_OUT"]
    fare: Money  # per passenger, all taxes and fees included
    fare_breakdown: LineOut


class TrainSearchResult(BaseModel):
    train_id: int
    number: str
    name: str
    train_type: str
    from_station: StationOut
    to_station: StationOut
    departure_at: datetime
    arrival_at: datetime
    duration_minutes: int
    distance_km: int
    running_days: list[str]
    pantry_available: bool
    avg_rating: float
    rating_count: int
    classes: list[TrainClassAvailability]
    run_date: date


class TrainSearchResponse(BaseModel):
    journey_date: date
    count: int
    results: list[TrainSearchResult]
    inventory_source: str
    disclaimer: str


class TrainStopOut(BaseModel):
    sequence: int
    station: StationOut
    arrival_time: str | None
    departure_time: str | None
    day: int
    halt_minutes: int
    distance_km: int


class TrainClassOut(BaseModel):
    class_code: str
    class_name: str
    is_ac: bool
    coaches: int
    seats_per_coach: int
    base_fare: Money
    rate_per_km: float


class TrainDetail(BaseModel):
    id: int
    number: str
    name: str
    train_type: str
    source: StationOut
    destination: StationOut
    departure_time: str
    running_days: list[str]
    pantry_available: bool
    avg_rating: float
    rating_count: int
    classes: list[TrainClassOut]
    stops: list[TrainStopOut]
    inventory_source: str


class SeatOut(BaseModel):
    id: int
    coach: str
    seat_number: int
    berth_type: str
    status: Literal["AVAILABLE", "BOOKED", "HELD"]


class CoachOut(BaseModel):
    coach: str
    seats: list[SeatOut]


class TrainAvailabilityResponse(BaseModel):
    train_id: int
    journey_date: date
    run_date: date
    from_station: StationOut
    to_station: StationOut
    classes: list[TrainClassAvailability]
    class_code: str | None = None
    coaches: list[CoachOut] = []
    inventory_source: str
    disclaimer: str


class TrainReserveRequest(BaseModel):
    train_id: int
    journey_date: date
    from_station_id: int
    to_station_id: int
    class_code: str = Field(min_length=2, max_length=3)
    quota: Quota = "GENERAL"
    seat_ids: list[int] | None = Field(None, min_length=1, max_length=6)
    passenger_count: int | None = Field(None, ge=1, le=6)
    berth_preference: BerthPreference | None = None
    idempotency_key: str | None = Field(None, max_length=80)

    @model_validator(mode="after")
    def _either(self):
        if not self.seat_ids and not self.passenger_count:
            raise ValueError("Provide seat_ids or passenger_count")
        if self.seat_ids and len(set(self.seat_ids)) != len(self.seat_ids):
            raise ValueError("seat_ids must be unique")
        return self


class TrainBookRequest(BaseModel):
    reservation_id: int
    contact: ContactIn
    passengers: list[PassengerIn] = Field(min_length=1, max_length=6)
    idempotency_key: str | None = Field(None, max_length=80)
