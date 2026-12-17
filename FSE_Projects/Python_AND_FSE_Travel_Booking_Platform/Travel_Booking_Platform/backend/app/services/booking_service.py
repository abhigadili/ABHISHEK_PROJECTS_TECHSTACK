"""The common booking engine: lifecycle state machine, creation from a category draft, confirmation, failure, expiry."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.permissions import user_has as has_permission
from app.core.exceptions import ConflictError, InvalidTransitionError, NotFoundError
from app.models.booking import Booking, BookingPassenger, BookingStatusHistory, Reservation
from app.models.enums import INVENTORY_SOURCE_SIMULATED, BookingStatus as S, OrderPaymentStatus, OrderStatus, ReservationStatus
from app.models.order import Order, OrderItem
from app.models.review import Review
from app.models.user import User
from app.schemas.booking import BookingListItem, BookingOut, PassengerOut
from app.services import notification_service as notes
from app.services.category import BookingDraft, get_adapter
from app.services.pricing_service import ZERO, Line, q2
from app.utils.booking_reference import booking_reference, train_pnr
from app.utils.datetime_utils import utcnow

TRANSITIONS: dict[str, set[str]] = {
    S.INITIATED: {S.PENDING_PAYMENT, S.FAILED, S.EXPIRED},
    S.PENDING_PAYMENT: {S.PAYMENT_PROCESSING, S.FAILED, S.EXPIRED},
    S.PAYMENT_PROCESSING: {S.CONFIRMED, S.FAILED, S.PENDING_PAYMENT, S.EXPIRED},
    S.CONFIRMED: {S.CANCEL_REQUESTED},
    S.CANCEL_REQUESTED: {S.CANCELLED, S.PARTIALLY_CANCELLED, S.CONFIRMED},
    S.CANCELLED: {S.REFUND_PENDING},
    S.PARTIALLY_CANCELLED: {S.REFUND_PENDING, S.CANCEL_REQUESTED},
    S.REFUND_PENDING: {S.REFUNDED, S.PARTIALLY_REFUNDED, S.CANCEL_REQUESTED},  # CANCEL_REQUESTED: remaining passengers cancelled while an earlier refund is pending
    S.PARTIALLY_REFUNDED: {S.CANCEL_REQUESTED, S.REFUND_PENDING},
    S.REFUNDED: set(),
    S.FAILED: set(),
    S.EXPIRED: set(),
}
CANCELLABLE = {S.CONFIRMED, S.PARTIALLY_CANCELLED, S.PARTIALLY_REFUNDED, S.REFUND_PENDING}  # can_cancel() also requires an ACTIVE passenger
TICKET_STATUSES = {S.CONFIRMED, S.CANCEL_REQUESTED, S.PARTIALLY_CANCELLED, S.PARTIALLY_REFUNDED}
UNPAID = {S.INITIATED, S.PENDING_PAYMENT, S.PAYMENT_PROCESSING}


class BookingService:
    def __init__(self, db: Session):
        self.db = db

    # ------------------------------------------------------------------ state machine
    def transition(self, booking: Booking, to: str, actor_id: int | None = None, reason: str | None = None) -> None:
        current = booking.status
        if current == to:
            return
        if to not in TRANSITIONS.get(current, set()):
            raise InvalidTransitionError(f"A booking cannot move from {current} to {to}.", extra={"from": current, "to": to})
        booking.status = to
        now = utcnow()
        if to == S.CONFIRMED and booking.confirmed_at is None:
            booking.confirmed_at = now
        if to in (S.CANCELLED, S.PARTIALLY_CANCELLED):
            booking.cancelled_at = now
        self.db.add(BookingStatusHistory(booking_id=booking.id, from_status=current, to_status=to, actor_user_id=actor_id, reason=(reason or "")[:255] or None, created_at=now))
        self._sync_order(booking)
        self.db.flush()

    def _sync_order(self, booking: Booking) -> None:
        item = self.db.scalar(select(OrderItem).where(OrderItem.booking_id == booking.id))
        if item is None:
            return
        item.status = booking.status
        order = self.db.get(Order, item.order_id)
        if order:
            self.refresh_order_status(order)

    def refresh_order_status(self, order: Order) -> None:
        bookings = [self.db.get(Booking, i.booking_id) for i in order.items]
        statuses = {b.status for b in bookings}
        if S.PAYMENT_PROCESSING in statuses:
            new = OrderStatus.PAYMENT_PROCESSING
        elif statuses <= {S.INITIATED, S.PENDING_PAYMENT}:
            new = OrderStatus.PENDING_PAYMENT
        elif statuses == {S.FAILED}:
            new = OrderStatus.FAILED
        elif statuses == {S.EXPIRED}:
            new = OrderStatus.EXPIRED
        elif statuses <= {S.FAILED, S.EXPIRED}:
            new = OrderStatus.FAILED
        else:
            live = [b for b in bookings if b.status not in (S.FAILED, S.EXPIRED)]
            fully = [b for b in live if all(p.status == "CANCELLED" for p in b.passengers)]
            if len(fully) == len(live):
                new = OrderStatus.CANCELLED
            elif any(p.status == "CANCELLED" for b in live for p in b.passengers):
                new = OrderStatus.PARTIALLY_CANCELLED
            else:
                new = OrderStatus.CONFIRMED
        order.status = new

    # ------------------------------------------------------------------ creation
    def create_from_draft(self, user: User, reservation: Reservation, draft: BookingDraft) -> Booking:
        if self.db.scalar(select(Booking.id).where(Booking.reservation_id == reservation.id)):
            raise ConflictError("A booking already exists for this reservation.", code="duplicate_booking")
        lines: list[Line] = list(draft.shared_lines) + [l for p in draft.passengers for l in p.lines]
        base, tax, fee = (q2(sum((getattr(l, k) for l in lines), ZERO)) for k in ("base", "tax", "fee"))
        ref = None
        for _ in range(5):
            candidate = train_pnr() if draft.category == "TRAIN" else booking_reference(draft.category)
            if not self.db.scalar(select(Booking.id).where(Booking.booking_ref == candidate)):
                ref = candidate
                break
        booking = Booking(
            booking_ref=ref or booking_reference(draft.category), user_id=user.id, category=draft.category, status=S.INITIATED,
            reservation_id=reservation.id, base_amount=base, tax_amount=tax, fee_amount=fee, total_amount=q2(base + tax + fee),
            contact_name=draft.contact_name, contact_email=draft.contact_email.lower(), contact_phone=draft.contact_phone,
            inventory_source=INVENTORY_SOURCE_SIMULATED, travel_start=draft.travel_start, travel_end=draft.travel_end,
            summary=draft.summary[:255], expires_at=reservation.expires_at,
        )
        self.db.add(booking)
        try:
            self.db.flush()
        except IntegrityError:
            raise ConflictError("A booking already exists for this reservation.", code="duplicate_booking") from None
        for p in draft.passengers:
            pb, pt, pf = (q2(sum((getattr(l, k) for l in p.lines), ZERO)) for k in ("base", "tax", "fee"))
            self.db.add(BookingPassenger(
                booking_id=booking.id, full_name=p.full_name, age=p.age, gender=p.gender, passenger_type=p.passenger_type, seat_kind=p.seat_kind,
                seat_id=p.seat_id, seat_label=p.seat_label, preference=p.preference, meal_preference=p.meal_preference,
                extra_baggage_kg=p.extra_baggage_kg, room_index=p.room_index, is_primary=p.is_primary, base_amount=pb, tax_amount=pt, fee_amount=pf,
                paid_amount=q2(pb + pt + pf), ticket_number=p.ticket_number,
            ))
        self.db.flush()
        for factory in draft.detail_factories:
            self.db.add(factory(booking.id))
        self.db.add(BookingStatusHistory(booking_id=booking.id, from_status=None, to_status=S.INITIATED, actor_user_id=user.id, reason="Booking created", created_at=utcnow()))
        self.db.flush()
        self.db.refresh(booking)
        return booking

    # ------------------------------------------------------------------ payment outcomes
    def confirm(self, booking: Booking, actor_id: int | None = None) -> bool:
        """Payment succeeded: commit inventory, confirm. False when the held inventory could not be committed."""
        reservation = self.db.scalar(select(Reservation).where(Reservation.id == booking.reservation_id).with_for_update())
        if reservation is None or reservation.status not in (ReservationStatus.HELD, ReservationStatus.CONFIRMED):
            return False
        if reservation.status == ReservationStatus.HELD and not get_adapter(booking.category).commit_inventory(self.db, booking, reservation):
            return False
        reservation.status, reservation.confirmed_at = ReservationStatus.CONFIRMED, utcnow()
        self.transition(booking, S.CONFIRMED, actor_id, "Payment confirmed")
        booking.expires_at = None
        notes.NotificationService(self.db).create(
            booking.user_id, notes.BOOKING_CONFIRMED, f"Booking confirmed: {booking.summary}",
            f"Your {booking.category.lower()} booking {booking.booking_ref} is confirmed. Total paid: INR {booking.total_amount}. "
            "Availability for this demo platform is simulated.", {"booking_id": booking.id, "booking_ref": booking.booking_ref},
        )
        return True

    def fail(self, booking: Booking, reason: str, actor_id: int | None = None) -> None:
        if booking.status in (S.FAILED, S.EXPIRED):
            return
        res = self.db.get(Reservation, booking.reservation_id) if booking.reservation_id else None
        if res is not None:
            from app.services.reservation_service import ReservationService

            ReservationService(self.db).release(res)
        self.transition(booking, S.FAILED, actor_id, reason)

    def expire(self, booking: Booking) -> None:
        """Unpaid booking whose hold ran out. Siblings of an unpaid order are expired too (the order cannot be paid any more)."""
        if booking.status not in UNPAID:
            return
        from app.services.reservation_service import ReservationService

        self.transition(booking, S.EXPIRED, None, "Reservation expired")
        notes.NotificationService(self.db).create(
            booking.user_id, notes.BOOKING_EXPIRED, "Reservation expired",
            f"Your held {booking.category.lower()} selection ({booking.summary}) expired before payment and was released.", {"booking_id": booking.id},
        )
        item = self.db.scalar(select(OrderItem).where(OrderItem.booking_id == booking.id))
        if item:
            for sibling_item in self.db.scalars(select(OrderItem).where(OrderItem.order_id == item.order_id, OrderItem.booking_id != booking.id)):
                sibling = self.db.get(Booking, sibling_item.booking_id)
                if sibling.status in UNPAID:
                    res = self.db.get(Reservation, sibling.reservation_id)
                    if res:
                        ReservationService(self.db).release(res)
                    self.transition(sibling, S.EXPIRED, None, "Order expired")

    # ------------------------------------------------------------------ access + queries
    def get_for_user(self, user: User, booking_id: int) -> Booking:
        booking = self.db.get(Booking, booking_id)
        if booking is None:
            raise NotFoundError("Booking not found", code="booking_not_found")
        if booking.user_id == user.id or has_permission(self.db, user, "booking:read_all"):
            return booking
        if has_permission(self.db, user, "booking:read_scoped") and user.id in get_adapter(booking.category).owner_user_ids(self.db, booking):
            return booking
        raise NotFoundError("Booking not found", code="booking_not_found")  # never reveal that someone else's booking exists

    def get_owned(self, user: User, booking_id: int, for_update: bool = False) -> Booking:
        stmt = select(Booking).where(Booking.id == booking_id, Booking.user_id == user.id)
        booking = self.db.scalar(stmt.with_for_update() if for_update else stmt)
        if booking is None:
            raise NotFoundError("Booking not found", code="booking_not_found")
        return booking

    def list_stmt(self, user_id: int, category: str | None = None, status: str | None = None, scope: str | None = None, q: str | None = None,
                  date_from: datetime | None = None, date_to: datetime | None = None):
        stmt = select(Booking).where(Booking.user_id == user_id).order_by(Booking.id.desc())
        now = utcnow()
        if category:
            stmt = stmt.where(Booking.category == category)
        if status:
            stmt = stmt.where(Booking.status == status)
        if scope == "upcoming":
            stmt = stmt.where(Booking.status.in_(list(CANCELLABLE)), Booking.travel_start > now)
        elif scope == "history":  # completed journeys / stays
            stmt = stmt.where(Booking.status.in_(list(TICKET_STATUSES | {S.REFUNDED})), func.coalesce(Booking.travel_end, Booking.travel_start) < now)
        elif scope == "cancelled":
            stmt = stmt.where(Booking.status.in_([S.CANCELLED, S.PARTIALLY_CANCELLED, S.REFUND_PENDING, S.PARTIALLY_REFUNDED, S.REFUNDED]))
        if q:
            like = f"%{q.strip()}%"
            stmt = stmt.where(or_(Booking.booking_ref.like(like), Booking.summary.like(like)))
        if date_from:
            stmt = stmt.where(Booking.travel_start >= date_from)
        if date_to:
            stmt = stmt.where(Booking.travel_start <= date_to)
        return stmt

    def can_cancel(self, booking: Booking) -> bool:
        if booking.status not in CANCELLABLE or not any(p.status == "ACTIVE" for p in booking.passengers):
            return False
        if booking.category == "HOTEL":
            hb = get_adapter("HOTEL").details(self.db, booking)
            if hb.get("check_in_status") != "NOT_CHECKED_IN":
                return False
        return booking.travel_start is not None and booking.travel_start > utcnow()

    def order_of(self, booking_id: int) -> tuple[int | None, str | None]:
        row = self.db.execute(select(Order.id, Order.order_number).join(OrderItem, OrderItem.order_id == Order.id).where(OrderItem.booking_id == booking_id)).first()
        return (row[0], row[1]) if row else (None, None)

    def to_list_item(self, b: Booking) -> BookingListItem:
        _, number = self.order_of(b.id)
        return BookingListItem(
            id=b.id, booking_ref=b.booking_ref, category=b.category, status=b.status, summary=b.summary, total_amount=b.total_amount,
            travel_start=b.travel_start, created_at=b.created_at, passenger_count=len(b.passengers), order_number=number, can_cancel=self.can_cancel(b),
        )

    def to_out(self, b: Booking) -> BookingOut:
        order_id, number = self.order_of(b.id)
        reviewed = self.db.scalar(select(Review.id).where(Review.booking_id == b.id, Review.user_id == b.user_id, Review.deleted_at.is_(None)))
        past = (b.travel_end or b.travel_start) is not None and (b.travel_end or b.travel_start) < utcnow()
        from app.models.payment import Payment

        simulated = bool(order_id and self.db.scalar(select(Payment.id).where(Payment.order_id == order_id, Payment.is_simulated.is_(True)).limit(1)))
        return BookingOut(
            id=b.id, booking_ref=b.booking_ref, category=b.category, status=b.status, summary=b.summary, base_amount=b.base_amount, tax_amount=b.tax_amount,
            fee_amount=b.fee_amount, total_amount=b.total_amount, refunded_amount=b.refunded_amount, currency=b.currency, contact_name=b.contact_name,
            contact_email=b.contact_email, contact_phone=b.contact_phone, travel_start=b.travel_start, travel_end=b.travel_end, expires_at=b.expires_at,
            confirmed_at=b.confirmed_at, cancelled_at=b.cancelled_at, created_at=b.created_at, inventory_source=b.inventory_source, order_id=order_id,
            order_number=number, passengers=[PassengerOut.model_validate(p) for p in b.passengers], details=get_adapter(b.category).details(self.db, b),
            can_cancel=self.can_cancel(b), can_review=bool(past and b.status in TICKET_STATUSES and not reviewed), ticket_available=b.status in TICKET_STATUSES,
            simulated_payment=simulated,
        )

    def history(self, booking_id: int) -> list[BookingStatusHistory]:
        return list(self.db.scalars(select(BookingStatusHistory).where(BookingStatusHistory.booking_id == booking_id).order_by(BookingStatusHistory.id)))

    def active_amount(self, b: Booking) -> Decimal:
        return q2(sum((p.paid_amount for p in b.passengers if p.status == "ACTIVE"), ZERO))
