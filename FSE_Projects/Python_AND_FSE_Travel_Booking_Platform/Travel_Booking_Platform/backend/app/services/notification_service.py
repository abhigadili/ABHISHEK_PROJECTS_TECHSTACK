"""In-app notifications plus optional email (SMTP). Emails are marked PENDING and flushed by a scheduler job."""
from __future__ import annotations

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.core.logging_config import get_logger
from app.integrations.email.smtp_provider import get_email_provider
from app.models.notification import Notification
from app.models.user import User
from app.utils.datetime_utils import utcnow

log = get_logger("notifications")

# Notification types
BOOKING_CONFIRMED = "BOOKING_CONFIRMED"
PAYMENT_SUCCESS = "PAYMENT_SUCCESS"
PAYMENT_FAILED = "PAYMENT_FAILED"
BOOKING_CANCELLED = "BOOKING_CANCELLED"
REFUND_UPDATE = "REFUND_UPDATE"
TRAVEL_REMINDER = "TRAVEL_REMINDER"
HOTEL_CHECKIN_REMINDER = "HOTEL_CHECKIN_REMINDER"
BOOKING_EXPIRED = "BOOKING_EXPIRED"
ACCOUNT = "ACCOUNT"


class NotificationService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, type_: str, title: str, message: str, data: dict | None = None, email: bool = True) -> Notification:
        status = "PENDING" if (email and get_email_provider() is not None) else ("SKIPPED" if email else "NOT_REQUESTED")
        note = Notification(user_id=user_id, type=type_, title=title[:160], message=message, data=data or {}, email_status=status, created_at=utcnow())
        self.db.add(note)
        self.db.flush()
        return note

    def list_for_user(self, user_id: int, unread_only: bool = False):
        stmt = select(Notification).where(Notification.user_id == user_id).order_by(Notification.id.desc())
        if unread_only:
            stmt = stmt.where(Notification.is_read.is_(False))
        return stmt

    def unread_count(self, user_id: int) -> int:
        return self.db.scalar(select(func.count()).select_from(Notification).where(Notification.user_id == user_id, Notification.is_read.is_(False))) or 0

    def mark_read(self, user_id: int, notification_id: int) -> Notification:
        note = self.db.scalar(select(Notification).where(Notification.id == notification_id, Notification.user_id == user_id))
        if not note:
            raise NotFoundError("Notification not found", code="notification_not_found")
        if not note.is_read:
            note.is_read, note.read_at = True, utcnow()
        self.db.commit()
        return note

    def mark_all_read(self, user_id: int) -> int:
        result = self.db.execute(
            update(Notification).where(Notification.user_id == user_id, Notification.is_read.is_(False)).values(is_read=True, read_at=utcnow())
        )
        self.db.commit()
        return result.rowcount or 0

    def delete(self, user_id: int, notification_id: int) -> None:
        note = self.db.scalar(select(Notification).where(Notification.id == notification_id, Notification.user_id == user_id))
        if not note:
            raise NotFoundError("Notification not found", code="notification_not_found")
        self.db.delete(note)
        self.db.commit()

    # ------------------------------------------------------------------ email
    def flush_emails(self, limit: int = 50) -> int:
        """Send PENDING notification emails. Failures are recorded, never raised."""
        provider = get_email_provider()
        notes = list(self.db.scalars(select(Notification).where(Notification.email_status == "PENDING").order_by(Notification.id).limit(limit)))
        sent = 0
        for note in notes:
            user = self.db.get(User, note.user_id)
            if provider is None or user is None:
                note.email_status = "SKIPPED"
                continue
            try:
                provider.send(user.email, note.title, note.message)
                note.email_status = "SENT"
                sent += 1
            except Exception as exc:  # noqa: BLE001 - a broken mail server must not break bookings
                note.email_status = "FAILED"
                log.warning("email_failed", extra={"notification_id": note.id, "error": type(exc).__name__})
        self.db.commit()
        return sent


def send_email_now(to: str, subject: str, body: str) -> bool:
    """Direct email used by account flows (password reset, verification). Returns False if not configured/failed."""
    provider = get_email_provider()
    if provider is None:
        return False
    try:
        provider.send(to, subject, body)
        return True
    except Exception as exc:  # noqa: BLE001
        log.warning("email_failed", extra={"error": type(exc).__name__})
        return False
