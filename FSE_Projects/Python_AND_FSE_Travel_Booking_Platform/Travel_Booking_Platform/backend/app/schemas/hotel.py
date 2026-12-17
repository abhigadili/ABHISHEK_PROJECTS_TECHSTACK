from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from app.schemas.booking import ContactIn, LineOut, PassengerIn
from app.schemas.common import Money, ORMModel

PropertyType = Literal["HOTEL", "RESORT", "APARTMENT", "HOMESTAY", "VILLA"]
HotelSort = Literal["recommended", "price_low", "price_high", "rating", "stars", "distance"]


class DestinationOut(BaseModel):
    city: str
    hotel_count: int
    from_price: Money | None = None


class AmenityOut(ORMModel):
    code: str
    name: str


class HotelImageOut(BaseModel):
    url: str
    caption: str | None = None
    is_primary: bool = False


class HotelSummary(BaseModel):
    id: int
    name: str
    city: str
    area: str | None
    star_rating: int
    property_type: str
    avg_rating: float
    rating_count: int
    primary_image: str | None
    amenities: list[str]
    free_cancellation: bool
    distance_from_center_km: float | None
    # populated when dates were searched
    from_price: Money | None = None  # cheapest available average nightly rate per room, before tax
    total_price: Money | None = None  # cheapest available stay total (all rooms, taxes and fees)
    rooms_left: int | None = None
    sold_out: bool = False


class HotelSearchResponse(BaseModel):
    city: str
    check_in: date | None
    check_out: date | None
    nights: int | None
    rooms: int
    adults: int
    children: int
    total: int
    page: int
    page_size: int
    pages: int
    results: list[HotelSummary]
    inventory_source: str
    disclaimer: str


class RoomOut(BaseModel):
    id: int
    name: str
    description: str | None
    bed_type: str
    size_sqm: int | None
    max_adults: int
    max_children: int
    breakfast_included: bool
    refundable: bool
    features: list[str]
    base_price: Money
    # availability for the requested dates (None when no dates were given)
    available_rooms: int | None = None
    sold_out: bool = False
    nightly_rates: list[Money] = []
    avg_nightly_rate: Money | None = None
    total_price: Money | None = None
    price_lines: list[LineOut] = []
    fits_party: bool = True
    cancellation_summary: str | None = None


class HotelReviewSummary(BaseModel):
    avg_rating: float
    rating_count: int
    distribution: dict[int, int]
    recent: list[dict]


class HotelDetail(BaseModel):
    id: int
    name: str
    city: str
    area: str | None
    address: str
    latitude: float | None
    longitude: float | None
    star_rating: int
    property_type: str
    description: str
    checkin_time: str
    checkout_time: str
    policies: str | None
    nearby_attractions: list[str]
    images: list[HotelImageOut]
    amenities: list[AmenityOut]
    rooms: list[RoomOut]
    reviews: HotelReviewSummary
    cancellation_policy: str | None
    cancellation_rules: list[str]
    check_in: date | None = None
    check_out: date | None = None
    nights: int | None = None
    inventory_source: str
    disclaimer: str


class RoomAvailabilityResponse(BaseModel):
    hotel_id: int
    check_in: date
    check_out: date
    nights: int
    rooms: int
    adults: int
    children: int
    options: list[RoomOut]
    inventory_source: str
    disclaimer: str


class HotelReserveRequest(BaseModel):
    hotel_id: int
    room_id: int
    check_in: date
    check_out: date
    rooms: int = Field(1, ge=1, le=9)
    adults: int = Field(2, ge=1, le=36)
    children: int = Field(0, ge=0, le=18)
    idempotency_key: str | None = Field(None, max_length=80)

    @model_validator(mode="after")
    def _dates(self):
        if self.check_out <= self.check_in:
            raise ValueError("check_out must be after check_in")
        if self.adults < self.rooms:
            raise ValueError("At least one adult is needed per room")
        return self


class GuestIn(PassengerIn):
    """Hotel guest. `room_index` (1..rooms) says which room the guest stays in."""


class HotelBookRequest(BaseModel):
    reservation_id: int
    contact: ContactIn
    guests: list[GuestIn] = Field(min_length=1, max_length=36)
    special_requests: str | None = Field(None, max_length=500)
    idempotency_key: str | None = Field(None, max_length=80)


class HotelStayAction(BaseModel):
    note: str | None = Field(None, max_length=200)


class HotelStayStatus(BaseModel):
    booking_id: int
    booking_ref: str
    check_in_status: str
    checked_in_at: datetime | None
    checked_out_at: datetime | None
