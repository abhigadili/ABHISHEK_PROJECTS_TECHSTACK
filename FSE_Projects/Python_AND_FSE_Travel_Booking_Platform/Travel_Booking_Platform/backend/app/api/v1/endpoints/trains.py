from __future__ import annotations

from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import BookingOut, ReservationOut
from app.schemas.train import (
    StationOut, TrainAvailabilityResponse, TrainBookRequest, TrainDetail, TrainReserveRequest, TrainSearchResponse, TrainStopOut,
)
from app.services.booking_service import BookingService
from app.services.train_service import TrainService
from app.services.engagement_service import record_search

router = APIRouter(prefix="/trains", tags=["Trains"])


@router.get("/stations", response_model=list[StationOut])
def stations(q: str | None = Query(None, max_length=50), limit: int = Query(20, ge=1, le=50), db: Session = Depends(get_db)):
    return TrainService(db).stations(q, limit)


@router.get("/search", response_model=TrainSearchResponse)
def search(
    from_station: str = Query(..., alias="from", min_length=2, max_length=60), to_station: str = Query(..., alias="to", min_length=2, max_length=60), date: date = Query(...),
    class_code: str | None = Query(None, max_length=3), passengers: int = Query(1, ge=1, le=6), quota: Literal["GENERAL", "TATKAL", "LADIES", "SENIOR_CITIZEN"] = "GENERAL",
    sort: Literal["departure", "arrival", "duration", "price"] = "departure", train_type: str | None = None, departure_after: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"),
    departure_before: str | None = Query(None, pattern=r"^\d{2}:\d{2}$"), available_only: bool = False, user: User | None = Depends(get_optional_user), db: Session = Depends(get_db),
):
    result = TrainService(db).search(from_station, to_station, date, class_code, passengers, quota, sort, train_type, departure_after, departure_before, available_only)
    if user:
        record_search(db, user.id, "TRAIN", {"from": from_station, "to": to_station, "date": date.isoformat()}, result.count)
    return result


@router.get("/{train_id}", response_model=TrainDetail)
def details(train_id: int, db: Session = Depends(get_db)):
    return TrainService(db).details(train_id)


@router.get("/{train_id}/schedule", response_model=list[TrainStopOut])
def schedule(train_id: int, db: Session = Depends(get_db)):
    svc = TrainService(db)
    return svc.stops(svc._train(train_id))


@router.get("/{train_id}/availability", response_model=TrainAvailabilityResponse)
def availability(train_id: int, date: date = Query(...), from_station: str = Query(..., alias="from"), to_station: str = Query(..., alias="to"), class_code: str | None = None,
                 quota: Literal["GENERAL", "TATKAL", "LADIES", "SENIOR_CITIZEN"] = "GENERAL", db: Session = Depends(get_db)):
    return TrainService(db).availability(train_id, date, from_station, to_station, class_code, quota)


@router.post("/reservations", response_model=ReservationOut, status_code=201)
def reserve(req: TrainReserveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return TrainService(db).reserve(user, req)


@router.post("/bookings", response_model=BookingOut, status_code=201)
def book(req: TrainBookRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    booking = TrainService(db).book(user, req)
    return BookingService(db).to_out(booking)


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BookingService(db).to_out(BookingService(db).get_for_user(user, booking_id))
