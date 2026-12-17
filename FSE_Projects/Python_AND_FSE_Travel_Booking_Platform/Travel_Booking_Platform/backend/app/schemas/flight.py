from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from app.schemas.booking import ContactIn, LineOut, PassengerIn
from app.schemas.common import Money, ORMModel

Cabin = Literal["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"]
FareType = Literal["SAVER", "FLEXI"]


class AirportOut(ORMModel):
    id: int
    iata: str
    name: str
    city: str
    country: str


class AirlineOut(BaseModel):
    id: int
    code: str
    name: str
    logo_url: str | None
    brand_color: str
    avg_rating: float
    rating_count: int


class FareOption(BaseModel):
    fare_id: int
    fare_type: str
    refundable: bool
    cabin_baggage_kg: int
    checkin_baggage_kg: int
    meal_included: bool
    change_fee: Money
    adult_fare: Money  # one adult, taxes and fees included
    fare_breakdown: LineOut
    party_total: Money  # everyone in the search (infants priced at 10%)


class CabinAvailability(BaseModel):
    cabin_class: str
    total_seats: int
    available_seats: int
    status: Literal["AVAILABLE", "FEW_SEATS", "SOLD_OUT"]
    fares: list[FareOption]


class FlightSearchResult(BaseModel):
    flight_id: int
    flight_number: str
    airline: AirlineOut
    origin: AirportOut
    destination: AirportOut
    via: AirportOut | None
    stops: int
    departure_at: datetime  # airport local time
    arrival_at: datetime
    duration_minutes: int
    aircraft: str
    flight_date: date
    cabins: list[CabinAvailability]
    cheapest_fare: Money | None


class FlightSearchResponse(BaseModel):
    trip_type: Literal["ONE_WAY", "ROUND_TRIP"]
    count: int
    results: list[FlightSearchResult]
    return_count: int = 0
    return_results: list[FlightSearchResult] = []
    inventory_source: str
    disclaimer: str


class FlightDetail(BaseModel):
    id: int
    flight_number: str
    airline: AirlineOut
    origin: AirportOut
    destination: AirportOut
    via: AirportOut | None
    stops: int
    departure_time: str
    duration_minutes: int
    aircraft: str
    running_days: list[str]
    cabins: list[str]
    inventory_source: str


class FlightFaresResponse(BaseModel):
    flight: FlightSearchResult
    inventory_source: str
    disclaimer: str


class SeatOut(BaseModel):
    id: int
    seat_number: str
    row_no: int
    letter: str
    seat_type: str
    extra_legroom: bool
    addon_price: Money
    status: Literal["AVAILABLE", "BOOKED", "HELD"]


class SeatRow(BaseModel):
    row_no: int
    seats: list[SeatOut]


class FlightSeatMap(BaseModel):
    flight_id: int
    flight_date: date
    cabin_class: str
    letters: list[str]
    aisle_after: list[str]
    rows: list[SeatRow]
    inventory_source: str


class FlightReserveRequest(BaseModel):
    flight_id: int
    flight_date: date
    cabin_class: Cabin = "ECONOMY"
    fare_type: FareType = "SAVER"
    adults: int = Field(1, ge=1, le=9)
    children: int = Field(0, ge=0, le=8)
    infants: int = Field(0, ge=0, le=4)
    seat_ids: list[int] | None = Field(None, min_length=1, max_length=9)
    trip_leg: Literal["ONWARD", "RETURN"] = "ONWARD"
    idempotency_key: str | None = Field(None, max_length=80)

    @model_validator(mode="after")
    def _party(self):
        if self.adults + self.children + self.infants > 9:
            raise ValueError("A booking can carry at most 9 travellers (infants included)")
        if self.infants > self.adults:
            raise ValueError("Each infant must travel with an adult: infants cannot outnumber adults")
        if self.seat_ids:
            if len(set(self.seat_ids)) != len(self.seat_ids):
                raise ValueError("seat_ids must be unique")
            if len(self.seat_ids) != self.adults + self.children:
                raise ValueError("Select one seat for every adult and child (infants travel on a lap)")
        return self


class FlightBookRequest(BaseModel):
    reservation_id: int
    contact: ContactIn
    passengers: list[PassengerIn] = Field(min_length=1, max_length=9)
    idempotency_key: str | None = Field(None, max_length=80)
