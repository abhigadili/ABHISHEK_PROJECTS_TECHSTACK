"""Scheduled maintenance jobs. Each opens its own session, logs failures and never raises into the scheduler."""
from __future__ import annotations

from datetime import timedelta

from sqlalchemy import select

from app.core.logging_config import get_logger
from app.database.session import session_scope
from app.models.booking import Booking
from app.models.notification import Notification
from app.services import notification_service as notes
from app.services.booking_service import TICKET_STATUSES
from app.services.notification_service import NotificationService
from app.services.refund_service import RefundService
from app.services.reservation_service import ReservationService
from app.utils.datetime_utils import utcnow

log = get_logger("jobs")


def _safe(name: str, fn) -> int:
    try:
        with session_scope() as db:
            count = fn(db)
        if count:
            log.info("job_done", extra={"job": name, "count": count})
        return count or 0
    except Exception:  # noqa: BLE001 - a failing job must not stop the scheduler
        log.exception("job_failed", extra={"job": name})
        return 0


def expire_reservations() -> int:
    return _safe("expire_reservations", lambda db: ReservationService(db).release_expired())


def process_refunds() -> int:
    return _safe("process_refunds", lambda db: RefundService(db).process_pending())


def flush_emails() -> int:
    return _safe("flush_emails", lambda db: NotificationService(db).flush_emails())


def send_reminders() -> int:
    """One reminder per confirmed booking, 24h before travel (hotels: check-in reminder)."""

    def run(db) -> int:
        now = utcnow()
        sent = 0
        due = db.scalars(select(Booking).where(Booking.status.in_(list(TICKET_STATUSES)), Booking.travel_start > now, Booking.travel_start <= now + timedelta(hours=24)).limit(500))
        for b in due:
            marker = f"reminder:{b.id}"
            if db.scalar(select(Notification.id).where(Notification.user_id == b.user_id, Notification.type.in_([notes.TRAVEL_REMINDER, notes.HOTEL_CHECKIN_REMINDER]), Notification.data["key"].as_string() == marker)):
                continue
            hotel = b.category == "HOTEL"
            NotificationService(db).create(b.user_id, notes.HOTEL_CHECKIN_REMINDER if hotel else notes.TRAVEL_REMINDER, "Check-in tomorrow" if hotel else "Your trip is tomorrow",
                                           f"{b.summary} starts within 24 hours. Booking reference {b.booking_ref}.", {"booking_id": b.id, "key": marker})
            sent += 1
        return sent

    return _safe("send_reminders", run)
