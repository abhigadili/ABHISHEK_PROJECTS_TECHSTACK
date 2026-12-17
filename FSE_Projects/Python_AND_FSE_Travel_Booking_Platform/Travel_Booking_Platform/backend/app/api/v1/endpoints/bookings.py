from __future__ import annotations

from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import BookingListItem, BookingOut, ReservationOut, StatusHistoryOut
from app.schemas.common import Message, Page
from app.services.booking_service import BookingService
from app.services.reservation_service import ReservationService
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(tags=["Bookings"])


@router.get("/bookings", response_model=Page[BookingListItem])
def list_bookings(
    category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None, status: str | None = Query(None, max_length=24), scope: Literal["upcoming", "history", "cancelled"] | None = None,
    q: str | None = Query(None, max_length=60), date_from: datetime | None = None, date_to: datetime | None = None, params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db),
):
    svc = BookingService(db)
    rows, total = paginate(db, svc.list_stmt(user.id, category, status, scope, q, date_from, date_to), params)
    return page_of([svc.to_list_item(b) for b in rows], total, params)


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = BookingService(db)
    return svc.to_out(svc.get_for_user(user, booking_id))


@router.get("/bookings/{booking_id}/history", response_model=list[StatusHistoryOut])
def booking_history(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = BookingService(db)
    booking = svc.get_for_user(user, booking_id)
    return svc.history(booking.id)


@router.get("/bookings/{booking_id}/ticket")
def ticket(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    from app.services.ticket_service import TicketService

    booking = BookingService(db).get_for_user(user, booking_id)
    pdf, name = TicketService(db).ticket_pdf(booking)
    return Response(pdf, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{name}"'})


@router.get("/reservations", response_model=list[ReservationOut])
def list_reservations(active_only: bool = True, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = ReservationService(db)
    return [svc.out(r) for r in db.scalars(svc.list_for_user(user.id, active_only))]


@router.get("/reservations/{reservation_id}", response_model=ReservationOut)
def get_reservation(reservation_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = ReservationService(db)
    return svc.out(svc.get_owned(user.id, reservation_id))


@router.delete("/reservations/{reservation_id}", response_model=Message)
def release_reservation(reservation_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = ReservationService(db)
    res = svc.get_owned(user.id, reservation_id, for_update=True)
    svc.release(res)
    db.commit()
    return Message(message="Reservation released.")
