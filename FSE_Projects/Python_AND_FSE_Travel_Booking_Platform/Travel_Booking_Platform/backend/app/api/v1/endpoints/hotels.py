from __future__ import annotations

from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_optional_user, require_permission
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import BookingOut, ReservationOut
from app.schemas.hotel import (
    AmenityOut, DestinationOut, HotelBookRequest, HotelDetail, HotelReserveRequest, HotelSearchResponse, HotelSort, HotelStayStatus, PropertyType, RoomAvailabilityResponse,
)
from app.services.booking_service import BookingService
from app.services.engagement_service import record_search
from app.services.hotel_service import HotelService

router = APIRouter(prefix="/hotels", tags=["Hotels"])


@router.get("/destinations", response_model=list[DestinationOut])
def destinations(q: str | None = Query(None, max_length=50), limit: int = Query(20, ge=1, le=50), db: Session = Depends(get_db)):
    return HotelService(db).destinations(q, limit)


@router.get("/amenities", response_model=list[AmenityOut])
def amenities(db: Session = Depends(get_db)):
    return HotelService(db).amenities()


@router.get("/search", response_model=HotelSearchResponse)
def search(
    city: str = Query(..., min_length=2, max_length=80), check_in: date | None = None, check_out: date | None = None, rooms: int = Query(1, ge=1, le=9), adults: int = Query(2, ge=1, le=36),
    children: int = Query(0, ge=0, le=18), min_price: Decimal | None = Query(None, ge=0), max_price: Decimal | None = Query(None, ge=0), stars: list[int] | None = Query(None),
    min_rating: float | None = Query(None, ge=0, le=5), amenities: list[str] | None = Query(None), property_type: PropertyType | None = None, free_cancellation: bool = False,
    available_only: bool = False, sort: HotelSort = "recommended", page: int = Query(1, ge=1), page_size: int = Query(12, ge=1, le=50), user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    result = HotelService(db).search(city, check_in, check_out, rooms, adults, children, min_price, max_price, stars, min_rating, amenities, property_type, free_cancellation, available_only, sort, page, page_size)
    if user and page == 1:
        record_search(db, user.id, "HOTEL", {"city": city, "check_in": check_in.isoformat() if check_in else None, "check_out": check_out.isoformat() if check_out else None, "rooms": rooms, "adults": adults}, result.total)
    return result


@router.post("/reservations", response_model=ReservationOut, status_code=201)
def reserve(req: HotelReserveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return HotelService(db).reserve(user, req)


@router.post("/bookings", response_model=BookingOut, status_code=201)
def book(req: HotelBookRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BookingService(db).to_out(HotelService(db).book(user, req))


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = BookingService(db)
    return svc.to_out(svc.get_for_user(user, booking_id))


@router.post("/bookings/{booking_id}/check-in", response_model=HotelStayStatus)
def check_in(booking_id: int, user: User = Depends(require_permission("hotel:checkin")), db: Session = Depends(get_db)):
    return HotelService(db).check_in(user, booking_id)


@router.post("/bookings/{booking_id}/check-out", response_model=HotelStayStatus)
def check_out(booking_id: int, user: User = Depends(require_permission("hotel:checkin")), db: Session = Depends(get_db)):
    return HotelService(db).check_out(user, booking_id)


@router.get("/{hotel_id}/availability", response_model=RoomAvailabilityResponse)
def availability(hotel_id: int, check_in: date = Query(...), check_out: date = Query(...), rooms: int = Query(1, ge=1, le=9), adults: int = Query(2, ge=1, le=36), children: int = Query(0, ge=0, le=18),
                 db: Session = Depends(get_db)):
    return HotelService(db).availability(hotel_id, check_in, check_out, rooms, adults, children)


@router.get("/{hotel_id}", response_model=HotelDetail)
def details(hotel_id: int, check_in: date | None = None, check_out: date | None = None, rooms: int = Query(1, ge=1, le=9), adults: int = Query(2, ge=1, le=36), children: int = Query(0, ge=0, le=18),
            db: Session = Depends(get_db)):
    return HotelService(db).details(hotel_id, check_in, check_out, rooms, adults, children)
