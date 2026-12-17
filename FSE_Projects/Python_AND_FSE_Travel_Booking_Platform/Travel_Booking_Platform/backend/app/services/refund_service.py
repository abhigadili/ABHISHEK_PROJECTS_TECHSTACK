from __future__ import annotations

from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError, BadRequestError, ConflictError, NotFoundError, ProviderError
from app.core.logging_config import get_logger
from app.integrations.payments import get_payment_provider
from app.models.booking import Booking
from app.models.cancellation import Cancellation
from app.models.enums import BookingStatus as S, OrderPaymentStatus, PaymentStatus, RefundStatus as R
from app.models.order import Order
from app.models.payment import Payment
from app.models.refund import Refund, RefundTransaction
from app.models.user import User
from app.schemas.cancellation import RefundOut
from app.services import audit_service, notification_service as notes
from app.services.booking_service import BookingService
from app.services.pricing_service import ZERO, q2
from app.utils.booking_reference import cancellation_ref, refund_ref
from app.utils.datetime_utils import utcnow

log = get_logger("refunds")
OPEN = (R.INITIATED, R.PROCESSING, R.FAILED)


class RefundService:
    def __init__(self, db: Session):
        self.db = db
        self.provider = get_payment_provider()

    def _log(self, refund: Refund, status: str, reference: str | None, detail: dict | None = None) -> None:
        self.db.add(RefundTransaction(refund_id=refund.id, status=status, provider_reference=reference, detail=detail or {}, created_at=utcnow()))

    # ------------------------------------------------------------------ creation
    def create_for_cancellation(self, cancellation: Cancellation, payment: Payment, amount: Decimal) -> Refund:
        """One refund per cancellation (unique constraint) and never more than the payment still holds."""
        if self.db.scalar(select(Refund.id).where(Refund.cancellation_id == cancellation.id)):
            raise ConflictError("A refund already exists for this cancellation.", code="duplicate_refund")
        locked = self.db.scalar(select(Payment).where(Payment.id == payment.id).with_for_update())
        committed = self.db.scalar(select(func.coalesce(func.sum(Refund.amount), 0)).where(Refund.payment_id == payment.id, Refund.status.in_([R.INITIATED, R.PROCESSING, R.SUCCESS])))
        if q2(Decimal(committed) + amount) > locked.amount:
            raise ConflictError("The refund would exceed the amount paid.", code="refund_exceeds_payment")
        refund = Refund(refund_ref=refund_ref(), cancellation_id=cancellation.id, booking_id=cancellation.booking_id, payment_id=payment.id, user_id=cancellation.user_id,
                        amount=amount, currency=payment.currency, status=R.INITIATED, provider=payment.provider, is_simulated=payment.is_simulated, created_at=utcnow())
        self.db.add(refund)
        self.db.flush()
        self._log(refund, "INITIATED", None, {"amount": float(amount)})
        return refund

    def auto_refund_unfulfilled(self, payment: Payment, booking: Booking, amount: Decimal) -> Refund:
        """Full refund for a paid booking that could not be fulfilled; recorded as a system cancellation for the audit trail."""
        cancel = Cancellation(cancellation_ref=cancellation_ref(), booking_id=booking.id, user_id=booking.user_id, requested_by=booking.user_id, status="COMPLETED", is_partial=False,
                              reason="Inventory could not be confirmed after payment (system)", hours_before_travel=0, gross_amount=amount, charge_amount=ZERO, refund_amount=amount,
                              breakdown={"system": True}, created_at=utcnow())
        self.db.add(cancel)
        self.db.flush()
        return self.create_for_cancellation(cancel, payment, amount)

    # ------------------------------------------------------------------ processing (provider confirmation required)
    def process(self, refund_id: int) -> Refund:
        refund = self.db.scalar(select(Refund).where(Refund.id == refund_id).with_for_update())
        if refund is None:
            raise NotFoundError("Refund not found", code="refund_not_found")
        if refund.status in (R.SUCCESS, R.REVERSED):
            return refund
        payment = self.db.get(Payment, refund.payment_id)
        try:
            if refund.provider_refund_id:  # already accepted by the provider: just ask for its status
                result = self.provider.fetch_refund(refund.provider_refund_id)
            else:
                refund.status, refund.attempts = R.PROCESSING, refund.attempts + 1
                result = self.provider.refund(payment.provider_payment_id or "", refund.amount, refund.refund_ref)
                refund.provider_refund_id = result.provider_refund_id
        except ProviderError as exc:
            refund.status, refund.failure_reason = R.FAILED, exc.message[:255]
            self._log(refund, "FAILED", refund.provider_refund_id, {"error": exc.message})
            self.db.commit()
            return refund
        self._log(refund, result.status.upper(), result.provider_refund_id, {"message": result.message})
        if result.status == "processed":
            self._mark_success(refund, payment)
        elif result.status == "failed":
            self._mark_failed(refund, result.message or "Refund rejected by the payment provider")
        else:
            refund.status = R.PROCESSING
        self.db.commit()
        return refund

    def _mark_success(self, refund: Refund, payment: Payment) -> None:
        if refund.status == R.SUCCESS:
            return
        refund.status, refund.processed_at, refund.failure_reason = R.SUCCESS, utcnow(), None
        payment.refunded_amount = q2(payment.refunded_amount + refund.amount)
        booking = self.db.get(Booking, refund.booking_id)
        booking.refunded_amount = q2(booking.refunded_amount + refund.amount)
        order = self.db.get(Order, payment.order_id)
        order.payment_status = OrderPaymentStatus.REFUNDED if payment.refunded_amount >= payment.amount else OrderPaymentStatus.PARTIALLY_REFUNDED
        if booking.status == S.REFUND_PENDING:
            other_open = self.db.scalar(select(Refund.id).where(Refund.booking_id == booking.id, Refund.id != refund.id, Refund.status.in_(list(OPEN))))
            if not other_open:
                everything_cancelled = all(p.status == "CANCELLED" for p in booking.passengers)
                BookingService(self.db).transition(booking, S.REFUNDED if everything_cancelled else S.PARTIALLY_REFUNDED, None, f"Refund {refund.refund_ref} completed")
        notes.NotificationService(self.db).create(refund.user_id, notes.REFUND_UPDATE, "Refund completed",
                                                  f"Your refund of INR {refund.amount} ({refund.refund_ref}) was confirmed by the payment provider." + (" This was a simulated refund." if refund.is_simulated else ""),
                                                  {"refund_id": refund.id, "booking_id": booking.id})
        audit_service.record(self.db, None, "refund.success", "refund", refund.id, {"amount": float(refund.amount)})

    def _mark_failed(self, refund: Refund, reason: str) -> None:
        refund.status, refund.failure_reason = R.FAILED, reason[:255]
        notes.NotificationService(self.db).create(refund.user_id, notes.REFUND_UPDATE, "Refund delayed",
                                                  f"Refund {refund.refund_ref} of INR {refund.amount} could not be completed yet ({reason}). Our team will retry it.",
                                                  {"refund_id": refund.id, "booking_id": refund.booking_id})
        audit_service.record(self.db, None, "refund.failed", "refund", refund.id, {"reason": reason})

    def apply_provider_event(self, provider_refund_id: str | None, success: bool, reason: str | None) -> bool:
        """Webhook path (refund.processed / refund.failed)."""
        if not provider_refund_id:
            return False
        refund = self.db.scalar(select(Refund).where(Refund.provider_refund_id == provider_refund_id).with_for_update())
        if refund is None:
            return False
        payment = self.db.get(Payment, refund.payment_id)
        self._log(refund, "PROCESSED" if success else "FAILED", provider_refund_id, {"source": "webhook", "reason": reason})
        if success:
            self._mark_success(refund, payment)
        elif refund.status != R.SUCCESS:
            self._mark_failed(refund, reason or "Refund failed at the provider")
        return True

    # ------------------------------------------------------------------ batch + admin
    def process_pending(self, limit: int = 50) -> int:
        """Scheduler job: pushes INITIATED refunds to the provider and polls PROCESSING ones for confirmation."""
        ids = list(self.db.scalars(select(Refund.id).where(Refund.status.in_([R.INITIATED, R.PROCESSING]), Refund.attempts < 6).order_by(Refund.id).limit(limit)))
        done = 0
        for rid in ids:
            try:
                self.process(rid)
                done += 1
            except AppError as exc:
                log.warning("refund_job_failed", extra={"refund_id": rid, "error": exc.message})
                self.db.rollback()
        return done

    def retry(self, actor: User, refund_id: int) -> Refund:
        refund = self.db.get(Refund, refund_id)
        if refund is None:
            raise NotFoundError("Refund not found", code="refund_not_found")
        if refund.status != R.FAILED:
            raise ConflictError("Only failed refunds can be retried.", code="refund_not_failed")
        refund.provider_refund_id = None  # a failed refund is re-submitted to the provider as a new attempt
        audit_service.record(self.db, actor.id, "refund.retry", "refund", refund.id)
        self.db.commit()
        return self.process(refund_id)

    def reverse(self, actor: User, refund_id: int, reason: str | None) -> Refund:
        refund = self.db.scalar(select(Refund).where(Refund.id == refund_id).with_for_update())
        if refund is None:
            raise NotFoundError("Refund not found", code="refund_not_found")
        if refund.status != R.SUCCESS:
            raise ConflictError("Only successful refunds can be marked as reversed.", code="refund_not_success")
        payment = self.db.get(Payment, refund.payment_id)
        booking = self.db.get(Booking, refund.booking_id)
        refund.status, refund.failure_reason = R.REVERSED, (reason or "Reversed by an administrator")[:255]
        payment.refunded_amount = q2(max(ZERO, payment.refunded_amount - refund.amount))
        booking.refunded_amount = q2(max(ZERO, booking.refunded_amount - refund.amount))
        self._log(refund, "REVERSED", refund.provider_refund_id, {"reason": reason})
        audit_service.record(self.db, actor.id, "refund.reverse", "refund", refund.id, {"reason": reason})
        self.db.commit()
        return refund

    # ------------------------------------------------------------------ queries
    def get_for_user(self, user: User, refund_id: int, staff: bool = False) -> Refund:
        refund = self.db.get(Refund, refund_id)
        if refund is None or (refund.user_id != user.id and not staff):
            raise NotFoundError("Refund not found", code="refund_not_found")
        return refund

    def list_stmt(self, user_id: int | None = None, status: str | None = None):
        stmt = select(Refund).order_by(Refund.id.desc())
        if user_id is not None:
            stmt = stmt.where(Refund.user_id == user_id)
        if status:
            stmt = stmt.where(Refund.status == status)
        return stmt

    def out(self, refund: Refund) -> RefundOut:
        o = RefundOut.model_validate(refund)
        booking = self.db.get(Booking, refund.booking_id)
        o.booking_ref = booking.booking_ref if booking else None
        return o

    def transactions(self, refund_id: int) -> list[RefundTransaction]:
        return list(self.db.scalars(select(RefundTransaction).where(RefundTransaction.refund_id == refund_id).order_by(RefundTransaction.id)))
