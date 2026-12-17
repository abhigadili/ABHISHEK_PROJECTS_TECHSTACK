from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import BookingOut, ReservationOut
from app.schemas.flight import (
    AirportOut, Cabin, FlightBookRequest, FlightDetail, FlightFaresResponse, FlightReserveRequest, FlightSearchResponse, FlightSeatMap,
)
from app.services.booking_service import BookingService
from app.services.engagement_service import record_search
from app.services.flight_service import FlightService

router = APIRouter(prefix="/flights", tags=["Flights"])


@router.get("/airports", response_model=list[AirportOut])
def airports(q: str | None = Query(None, max_length=50), limit: int = Query(20, ge=1, le=50), db: Session = Depends(get_db)):
    return FlightService(db).airports(q, limit)


@router.get("/search", response_model=FlightSearchResponse)
def search(
    from_airport: str = Query(..., alias="from", min_length=2, max_length=60), to_airport: str = Query(..., alias="to", min_length=2, max_length=60), date: date = Query(...),
    return_date: date | None = None, cabin: Cabin | None = None, adults: int = Query(1, ge=1, le=9), children: int = Query(0, ge=0, le=8), infants: int = Query(0, ge=0, le=4),
    stops: int | None = Query(None, ge=0, le=2, description="0 = non-stop only, 1 = up to one stop, 2 = any with 2+ stops"), airline: str | None = Query(None, max_length=40, description="comma separated airline codes"),
    departure_after: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"), departure_before: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"), max_price: Decimal | None = Query(None, gt=0),
    refundable_only: bool = False, sort: Literal["price", "departure", "arrival", "duration"] = "price", user: User | None = Depends(get_optional_user), db: Session = Depends(get_db),
):
    result = FlightService(db).search(from_airport, to_airport, date, return_date, cabin, adults, children, infants, stops=stops, airline=airline, departure_after=departure_after,
                                      departure_before=departure_before, max_price=max_price, sort=sort, refundable_only=refundable_only)
    if user:
        record_search(db, user.id, "FLIGHT", {"from": from_airport.upper(), "to": to_airport.upper(), "date": date.isoformat(), "return_date": return_date.isoformat() if return_date else None}, result.count)
    return result


@router.post("/reservations", response_model=ReservationOut, status_code=201)
def reserve(req: FlightReserveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return FlightService(db).reserve(user, req)


@router.post("/bookings", response_model=BookingOut, status_code=201)
def book(req: FlightBookRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BookingService(db).to_out(FlightService(db).book(user, req))


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = BookingService(db)
    return svc.to_out(svc.get_for_user(user, booking_id))


@router.get("/{flight_id}", response_model=FlightDetail)
def details(flight_id: int, db: Session = Depends(get_db)):
    return FlightService(db).details(flight_id)


@router.get("/{flight_id}/fares", response_model=FlightFaresResponse)
def fares(flight_id: int, date: date = Query(...), cabin: Cabin | None = None, adults: int = Query(1, ge=1, le=9), children: int = Query(0, ge=0, le=8), infants: int = Query(0, ge=0, le=4),
          db: Session = Depends(get_db)):
    return FlightService(db).fares(flight_id, date, cabin, adults, children, infants)


@router.get("/{flight_id}/seats", response_model=FlightSeatMap)
def seat_map(flight_id: int, date: date = Query(...), cabin: Cabin = "ECONOMY", db: Session = Depends(get_db)):
    return FlightService(db).seat_map(flight_id, date, cabin)
