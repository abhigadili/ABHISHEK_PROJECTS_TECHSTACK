from __future__ import annotations

from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import NotFoundError, ReservationExpiredError
from app.models.booking import Booking, Reservation
from app.models.enums import INVENTORY_SOURCE_SIMULATED, ReservationStatus
from app.schemas.booking import QuoteOut, ReservationOut
from app.services.category import get_adapter
from app.services.pricing_service import Quote
from app.utils.datetime_utils import utcnow


class ReservationService:
    """Temporary inventory holds. Inventory itself is changed by the category adapters / inventory helpers."""

    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, category: str, quote: Quote, selection: dict, minutes: int | None = None) -> Reservation:
        res = Reservation(
            user_id=user_id, category=category, status=ReservationStatus.HELD,
            expires_at=utcnow() + timedelta(minutes=minutes or settings.booking_reservation_expiry_minutes),
            quote={"quote": quote.as_dict(), "selection": selection},
        )
        self.db.add(res)
        self.db.flush()
        return res

    def get_owned(self, user_id: int, reservation_id: int, for_update: bool = False) -> Reservation:
        stmt = select(Reservation).where(Reservation.id == reservation_id, Reservation.user_id == user_id)
        res = self.db.scalar(stmt.with_for_update() if for_update else stmt)
        if res is None:
            raise NotFoundError("Reservation not found", code="reservation_not_found")
        return res

    @staticmethod
    def ensure_active(res: Reservation) -> None:
        if res.status != ReservationStatus.HELD or res.expires_at <= utcnow():
            raise ReservationExpiredError("This reservation has expired or was released. Please select your seats or rooms again.")

    def release(self, res: Reservation, final_status: str = ReservationStatus.RELEASED) -> None:
        """Frees held inventory. Safe to call twice."""
        if res.status != ReservationStatus.HELD:
            return
        get_adapter(res.category).release_hold(self.db, res)
        res.status, res.released_at = final_status, utcnow()
        self.db.flush()

    def release_expired(self, limit: int = 200) -> int:
        """Expires overdue holds, marks their unpaid bookings EXPIRED and tells the customer. Used by the scheduler."""
        from app.services.booking_service import BookingService

        stale = list(self.db.scalars(
            select(Reservation).where(Reservation.status == ReservationStatus.HELD, Reservation.expires_at <= utcnow())
            .order_by(Reservation.id).limit(limit).with_for_update(skip_locked=True)
        ))
        service = BookingService(self.db)
        for res in stale:
            self.release(res, ReservationStatus.EXPIRED)
            booking = self.db.scalar(select(Booking).where(Booking.reservation_id == res.id))
            if booking is not None:
                service.expire(booking)
        self.db.commit()
        return len(stale)

    def out(self, res: Reservation) -> ReservationOut:
        data = res.quote or {}
        left = max(0, int((res.expires_at - utcnow()).total_seconds())) if res.status == ReservationStatus.HELD else 0
        return ReservationOut(
            id=res.id, category=res.category, status=res.status, expires_at=res.expires_at, seconds_left=left,
            quote=QuoteOut(**data["quote"]), selection=data.get("selection", {}), inventory_source=INVENTORY_SOURCE_SIMULATED,
        )

    def list_for_user(self, user_id: int, active_only: bool = False):
        stmt = select(Reservation).where(Reservation.user_id == user_id).order_by(Reservation.id.desc())
        if active_only:
            stmt = stmt.where(Reservation.status == ReservationStatus.HELD, Reservation.expires_at > utcnow())
        return stmt
