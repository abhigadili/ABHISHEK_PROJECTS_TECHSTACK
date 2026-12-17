"""Cancellation pricing (category specific, rule driven from the database) and execution."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.core.permissions import user_has
from app.models.booking import Booking, HotelBooking
from app.models.cancellation import Cancellation, CancellationItem, CancellationPolicyRule
from app.models.enums import BookingStatus as S
from app.models.hotel import HotelRoomReservation
from app.models.order import OrderItem
from app.models.payment import Payment
from app.models.refund import Refund
from app.models.user import User
from app.schemas.cancellation import CancellationOut, CancellationQuote, CancellationRequest, CancellationUnit
from app.services import audit_service, notification_service as notes
from app.services.booking_service import CANCELLABLE, BookingService
from app.services.category import get_adapter
from app.services.idempotency_service import IdempotencyService
from app.services.pricing_service import ZERO, pct, q2
from app.services.refund_service import RefundService
from app.utils.booking_reference import cancellation_ref
from app.utils.datetime_utils import utcnow

NON_REFUNDABLE_FEE_LABEL = "Convenience fee is non-refundable"


class CancellationService:
    def __init__(self, db: Session):
        self.db = db
        self.bookings = BookingService(db)

    # ------------------------------------------------------------------ rule evaluation
    def _rule(self, policy_id: int | None, hours_before: float) -> CancellationPolicyRule | None:
        if policy_id is None:
            return None
        rules = list(self.db.scalars(select(CancellationPolicyRule).where(CancellationPolicyRule.policy_id == policy_id).order_by(CancellationPolicyRule.min_hours.desc())))
        for rule in rules:
            if hours_before >= rule.min_hours and (rule.max_hours is None or hours_before < rule.max_hours):
                return rule
        return rules[-1] if rules else None  # past the last window: the harshest rule applies

    @staticmethod
    def _price_unit(rule: CancellationPolicyRule | None, paid, fee, taxes, nights: int = 0) -> tuple:
        """Returns (charge, refund). The convenience fee is never refunded; the rest is priced by the rule."""
        pool = q2(max(ZERO, paid - fee))
        if rule is None:
            return pool, ZERO  # no policy configured: nothing is refundable (fail safe)
        kind, value = rule.charge_type, rule.charge_value
        if kind == "PERCENT":
            charge = max(rule.min_charge, pct(pool, value))
        elif kind == "FLAT":
            charge = value
        elif kind == "NIGHTS":
            per_night = q2(pool / nights) if nights else pool
            charge = q2(per_night * value)
        elif kind == "TAXES_ONLY_REFUND":
            charge = q2(pool - min(pool, taxes))
        else:
            charge = pool
        charge = q2(min(pool, charge))
        return charge, q2(pool - charge)

    # ------------------------------------------------------------------ quote
    def _booking_for(self, user: User, booking_id: int) -> Booking:
        booking = self.db.get(Booking, booking_id)
        if booking is None:
            raise NotFoundError("Booking not found", code="booking_not_found")
        if booking.user_id != user.id and not user_has(self.db, user, "booking:cancel_any"):
            raise NotFoundError("Booking not found", code="booking_not_found")
        return booking

    def quote(self, user: User, booking_id: int, passenger_ids: list[int] | None, rooms: int | None) -> CancellationQuote:
        booking = self._booking_for(user, booking_id)
        return self._quote(booking, passenger_ids, rooms)[0]

    def _quote(self, booking: Booking, passenger_ids: list[int] | None, rooms: int | None):
        """Returns (quote, resolved passenger ids, resolved rooms, context)."""
        base = dict(booking_id=booking.id, category=booking.category, is_partial=False, hours_before_travel=0.0, policy_name=None, gross_amount=ZERO, charge_amount=ZERO, refund_amount=ZERO, units=[])
        if booking.status not in CANCELLABLE:
            return CancellationQuote(eligible=False, reason_not_eligible=f"A booking that is {booking.status.replace('_', ' ').lower()} cannot be cancelled.", **base), [], None, None
        if not any(p.status == "ACTIVE" for p in booking.passengers):
            return CancellationQuote(eligible=False, reason_not_eligible="Every passenger on this booking is already cancelled.", **base), [], None, None
        if not self.bookings.can_cancel(booking):
            return CancellationQuote(eligible=False, reason_not_eligible="Travel has already started or the guest has checked in.", **base), [], None, None
        adapter = get_adapter(booking.category)
        active = [p for p in booking.passengers if p.status == "ACTIVE"]
        hotel = booking.category == "HOTEL"
        if hotel:
            hb = self.db.get(HotelBooking, booking.id)
            hold = self.db.get(HotelRoomReservation, hb.room_reservation_id)
            active_rooms = hold.rooms_active
            rooms = rooms or active_rooms
            if rooms > active_rooms:
                raise BadRequestError(f"Only {active_rooms} room(s) remain active on this booking.", code="invalid_cancellation")
            ids: list[int] = []
        else:
            if rooms:
                raise BadRequestError("rooms_to_cancel applies to hotel bookings only.", code="invalid_cancellation")
            ids = list(dict.fromkeys(passenger_ids)) if passenger_ids else [p.id for p in active]
            valid = {p.id for p in active}
            if not ids or any(i not in valid for i in ids):
                raise BadRequestError("Select passengers that are still active on this booking.", code="invalid_cancellation")
            if booking.category == "FLIGHT":  # an infant cannot travel without an adult
                remaining_adults = [p for p in active if p.id not in ids and p.passenger_type != "INFANT"]
                if not remaining_adults:
                    ids = [p.id for p in active]
                elif any(p.passenger_type == "INFANT" for p in active) and len(remaining_adults) < sum(1 for p in active if p.id not in ids and p.passenger_type == "INFANT"):
                    raise BadRequestError("There must be at least one adult for every infant remaining on the booking.", code="invalid_cancellation")
        ctx = adapter.cancellation_context(self.db, booking, ids, rooms)
        rule = self._rule(ctx.policy.id if ctx.policy else None, ctx.hours_before)
        units: list[CancellationUnit] = []
        if hotel:
            item = self.db.scalar(select(OrderItem).where(OrderItem.booking_id == booking.id))
            previous = self.db.scalar(select(Cancellation).where(Cancellation.booking_id == booking.id).order_by(Cancellation.id.desc()))
            already = q2(sum((c.gross_amount for c in self.db.scalars(select(Cancellation).where(Cancellation.booking_id == booking.id)) if not c.breakdown.get("system")), ZERO))
            remaining_paid = q2(item.total_amount - already)
            paid = q2(remaining_paid * rooms / active_rooms)
            fee = min(paid, q2(booking.fee_amount * rooms / hb.rooms_count))
            charge, refund = self._price_unit(rule, paid, fee, ZERO, nights=hb.nights)
            units.append(CancellationUnit(label=f"{rooms} room(s) x {hb.nights} night(s)", paid=paid, non_refundable_fee=fee, charge=charge, refund=refund, rule=rule.label if rule else "No policy"))
            partial = rooms < active_rooms
        else:
            by_id = {p.id: p for p in active}
            for pid in ids:
                p = by_id[pid]
                charge, refund = self._price_unit(rule, p.paid_amount, p.fee_amount, p.tax_amount)
                units.append(CancellationUnit(passenger_id=p.id, label=p.full_name, paid=p.paid_amount, non_refundable_fee=min(p.fee_amount, p.paid_amount), charge=charge, refund=refund, rule=rule.label if rule else "No policy"))
            partial = len(ids) < len(active)
        gross, charge_total, refund_total = (q2(sum((getattr(u, k) for u in units), ZERO)) for k in ("paid", "charge", "refund"))
        simulated = bool(self.db.scalar(select(Payment.id).join(OrderItem, OrderItem.order_id == Payment.order_id).where(OrderItem.booking_id == booking.id, Payment.is_simulated.is_(True)).limit(1)))
        quote = CancellationQuote(
            booking_id=booking.id, category=booking.category, eligible=True, is_partial=partial, hours_before_travel=round(ctx.hours_before, 1), policy_name=ctx.policy.name if ctx.policy else None,
            gross_amount=gross, charge_amount=charge_total, refund_amount=refund_total, units=units, refund_simulated=simulated,
            note=("The refund goes back to the original payment method. " + ("This booking was paid through the SIMULATED gateway, so the refund is simulated too." if simulated else "")).strip(),
        )
        return quote, ids, rooms, ctx

    # ------------------------------------------------------------------ execute
    def cancel(self, user: User, req: CancellationRequest) -> Cancellation:
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "cancellation.create", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return self.db.get(Cancellation, existing)
        booking = self._booking_for(user, req.booking_id)
        booking = self.db.scalar(select(Booking).where(Booking.id == booking.id).with_for_update())  # serialises concurrent cancellations
        self.db.refresh(booking)
        quote, ids, rooms, ctx = self._quote(booking, req.passenger_ids, req.rooms_to_cancel)
        if not quote.eligible:
            raise ConflictError(quote.reason_not_eligible or "This booking cannot be cancelled.", code="not_cancellable")
        adapter = get_adapter(booking.category)
        self.bookings.transition(booking, S.CANCEL_REQUESTED, user.id, req.reason or "Cancellation requested")
        cancellation = Cancellation(
            cancellation_ref=cancellation_ref(), booking_id=booking.id, user_id=booking.user_id, requested_by=user.id, policy_id=ctx.policy.id if ctx.policy else None, status="COMPLETED",
            is_partial=quote.is_partial, reason=req.reason, hours_before_travel=int(quote.hours_before_travel), gross_amount=quote.gross_amount, charge_amount=quote.charge_amount,
            refund_amount=quote.refund_amount, breakdown={"policy": quote.policy_name, "units": [u.model_dump(mode="json") for u in quote.units]}, created_at=utcnow(),
        )
        self.db.add(cancellation)
        self.db.flush()
        for u in quote.units:
            self.db.add(CancellationItem(cancellation_id=cancellation.id, passenger_id=u.passenger_id, rooms_cancelled=rooms if booking.category == "HOTEL" else None,
                                         gross_amount=u.paid, charge_amount=u.charge, refund_amount=u.refund, note=u.rule))
        now = utcnow()
        if booking.category == "HOTEL":
            self._cancel_rooms(booking, rooms, now)
        else:
            for p in booking.passengers:
                if p.id in ids:
                    p.status, p.cancelled_at = "CANCELLED", now
        adapter.free_cancelled(self.db, booking, ids, rooms)
        all_cancelled = all(p.status == "CANCELLED" for p in booking.passengers)
        self.bookings.transition(booking, S.CANCELLED if all_cancelled else S.PARTIALLY_CANCELLED, user.id, f"Cancellation {cancellation.cancellation_ref}")
        refund = None
        if quote.refund_amount > 0:
            payment = self._payment_for(booking)
            refund = RefundService(self.db).create_for_cancellation(cancellation, payment, quote.refund_amount)
            self.bookings.transition(booking, S.REFUND_PENDING, user.id, f"Refund {refund.refund_ref} initiated")
        audit_service.record(self.db, user.id, "booking.cancel", "booking", booking.id, {"cancellation": cancellation.cancellation_ref, "refund": float(quote.refund_amount), "on_behalf": user.id != booking.user_id})
        notes.NotificationService(self.db).create(
            booking.user_id, notes.BOOKING_CANCELLED, f"Cancellation confirmed: {booking.booking_ref}",
            f"{'Part of your booking' if quote.is_partial else 'Your booking'} {booking.booking_ref} was cancelled. Cancellation charges: INR {quote.charge_amount}. "
            f"Refund: INR {quote.refund_amount}" + (" (simulated)." if quote.refund_simulated else "."), {"booking_id": booking.id, "cancellation_id": cancellation.id})
        idem.finish(record, cancellation.id)
        self.db.commit()
        if refund is not None:  # provider call happens after the cancellation is safely committed
            RefundService(self.db).process(refund.id)
        self.db.refresh(cancellation)
        return cancellation

    def _cancel_rooms(self, booking: Booking, rooms: int, now) -> None:
        active_indexes = sorted({p.room_index for p in booking.passengers if p.status == "ACTIVE" and p.room_index})
        drop = set(active_indexes[len(active_indexes) - rooms:]) if active_indexes else set()
        for p in booking.passengers:
            if p.status == "ACTIVE" and (p.room_index in drop or not active_indexes):
                p.status, p.cancelled_at = "CANCELLED", now

    def _payment_for(self, booking: Booking) -> Payment:
        payment = self.db.scalar(select(Payment).join(OrderItem, OrderItem.order_id == Payment.order_id).where(OrderItem.booking_id == booking.id, Payment.status == "SUCCESS"))
        if payment is None:
            raise ConflictError("No successful payment was found for this booking.", code="no_payment")
        return payment

    # ------------------------------------------------------------------ queries
    def list_stmt(self, user_id: int | None):
        stmt = select(Cancellation).order_by(Cancellation.id.desc())
        return stmt.where(Cancellation.user_id == user_id) if user_id is not None else stmt

    def get_for_user(self, user: User, cancellation_id: int) -> Cancellation:
        c = self.db.get(Cancellation, cancellation_id)
        if c is None or (c.user_id != user.id and not user_has(self.db, user, "booking:read_all")):
            raise NotFoundError("Cancellation not found", code="cancellation_not_found")
        return c

    def out(self, c: Cancellation) -> CancellationOut:
        o = CancellationOut.model_validate(c)
        booking = self.db.get(Booking, c.booking_id)
        refund = self.db.scalar(select(Refund).where(Refund.cancellation_id == c.id))
        o.booking_ref, o.booking_status = booking.booking_ref, booking.status
        if refund:
            o.refund_id, o.refund_status = refund.id, refund.status
        return o
