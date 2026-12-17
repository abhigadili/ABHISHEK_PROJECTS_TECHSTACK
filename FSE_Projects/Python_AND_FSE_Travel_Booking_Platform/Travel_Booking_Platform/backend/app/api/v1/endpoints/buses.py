from __future__ import annotations

from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import BookingOut, ReservationOut
from app.schemas.bus import BusBookRequest, BusPointOut, BusReserveRequest, BusScheduleDetail, BusSearchResponse, BusSeatMap, CityOut, OperatorOut
from app.services.booking_service import BookingService
from app.services.bus_service import BusService
from app.services.engagement_service import record_search

router = APIRouter(prefix="/buses", tags=["Buses"])


@router.get("/cities", response_model=list[CityOut])
def cities(q: str | None = Query(None, max_length=50), limit: int = Query(20, ge=1, le=50), db: Session = Depends(get_db)):
    return BusService(db).cities(q, limit)


@router.get("/points", response_model=list[BusPointOut])
def points(city: str = Query(..., min_length=2, max_length=80), db: Session = Depends(get_db)):
    return BusService(db).points(city)


@router.get("/operators", response_model=list[OperatorOut])
def operators(db: Session = Depends(get_db)):
    return [BusService._operator_out(o) for o in BusService(db).operators()]


@router.get("/search", response_model=BusSearchResponse)
def search(
    from_city: str = Query(..., alias="from", min_length=2, max_length=80), to_city: str = Query(..., alias="to", min_length=2, max_length=80), date: date = Query(...),
    passengers: int = Query(1, ge=1, le=6), bus_type: Literal["SEATER", "SEMI_SLEEPER", "SLEEPER", "AC_SLEEPER"] | None = None, ac: bool | None = None,
    departure_after: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"), departure_before: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"),
    min_price: float | None = Query(None, ge=0), max_price: float | None = Query(None, ge=0), operator_id: int | None = None,
    amenities: list[str] | None = Query(None), min_rating: float | None = Query(None, ge=0, le=5), available_only: bool = False,
    sort: Literal["departure", "arrival", "duration", "price", "rating"] = "departure", user: User | None = Depends(get_optional_user), db: Session = Depends(get_db),
):
    result = BusService(db).search(from_city, to_city, date, passengers, bus_type, ac, departure_after, departure_before, min_price, max_price, operator_id, amenities, min_rating, available_only, sort)
    if user:
        record_search(db, user.id, "BUS", {"from": from_city, "to": to_city, "date": date.isoformat()}, result.count)
    return result


@router.get("/schedules/{schedule_id}", response_model=BusScheduleDetail)
def details(schedule_id: int, db: Session = Depends(get_db)):
    return BusService(db).details(schedule_id)


@router.get("/schedules/{schedule_id}/seats", response_model=BusSeatMap)
def seats(schedule_id: int, date: date = Query(...), db: Session = Depends(get_db)):
    return BusService(db).seat_map(schedule_id, date)


@router.post("/reservations", response_model=ReservationOut, status_code=201)
def reserve(req: BusReserveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BusService(db).reserve(user, req)


@router.post("/bookings", response_model=BookingOut, status_code=201)
def book(req: BusBookRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BookingService(db).to_out(BusService(db).book(user, req))


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = BookingService(db)
    return svc.to_out(svc.get_for_user(user, booking_id))
