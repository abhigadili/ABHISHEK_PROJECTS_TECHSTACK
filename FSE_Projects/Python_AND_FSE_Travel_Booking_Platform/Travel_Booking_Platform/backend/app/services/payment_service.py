from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import AppError, BadRequestError, ConflictError, NotFoundError, ProviderError, ReservationExpiredError
from app.core.logging_config import get_logger
from app.integrations.payments import get_payment_provider
from app.integrations.payments.base import WebhookEvent
from app.models.booking import Booking, Reservation
from app.models.enums import BookingStatus as S, OrderPaymentStatus, OrderStatus, PaymentStatus, ReservationStatus
from app.models.order import Order, OrderItem
from app.models.payment import Payment, PaymentTransaction, PaymentWebhookEvent
from app.models.user import User
from app.schemas.payment import PaymentInitiateResponse, PaymentOut, PaymentResult
from app.services import audit_service, notification_service as notes
from app.services.booking_service import BookingService
from app.services.idempotency_service import IdempotencyService
from app.services.offer_service import OfferService
from app.services.pricing_service import ZERO, q2
from app.utils.booking_reference import payment_ref
from app.utils.datetime_utils import utcnow

log = get_logger("payments")
PAYMENT_WINDOW_MINUTES = 15  # holds are extended to this once the customer starts paying
SIMULATION_NOTICE = "SIMULATED PAYMENT - this is a demo gateway; no real money is charged or refunded."


class PaymentService:
    def __init__(self, db: Session):
        self.db = db
        self.bookings = BookingService(db)
        self.provider = get_payment_provider()

    # ------------------------------------------------------------------ helpers
    def _log(self, payment: Payment, kind: str, status: str, reference: str | None = None, detail: dict | None = None, amount: Decimal | None = None) -> None:
        self.db.add(PaymentTransaction(payment_id=payment.id, kind=kind, status=status, provider_reference=reference, amount=amount, detail=detail or {}, created_at=utcnow()))

    def _order_bookings(self, order: Order) -> list[Booking]:
        return [self.db.get(Booking, i.booking_id) for i in order.items]

    # ------------------------------------------------------------------ initiate
    def initiate(self, user: User, order_id: int, idem_key: str | None, method: str | None = None) -> PaymentInitiateResponse:
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "payment.initiate", idem_key, {"order_id": order_id, "method": method})
        if existing:
            payment = self.db.get(Payment, existing)
            return self._initiate_response(payment, self._client_params(payment))
        order = self.db.scalar(select(Order).where(Order.id == order_id, Order.user_id == user.id).with_for_update())
        if order is None:
            raise NotFoundError("Order not found", code="order_not_found")
        if order.payment_status in (OrderPaymentStatus.PAID, OrderPaymentStatus.PARTIALLY_REFUNDED, OrderPaymentStatus.REFUNDED):
            raise ConflictError("This order has already been paid.", code="already_paid")
        if order.status in (OrderStatus.EXPIRED, OrderStatus.FAILED, OrderStatus.CANCELLED):
            raise ConflictError(f"This order is {order.status.lower()} and cannot be paid.", code="order_not_payable")
        active = self.db.scalar(select(Payment).where(Payment.order_id == order.id, Payment.status == PaymentStatus.CREATED).order_by(Payment.id.desc()))
        if active is not None:  # duplicate-payment prevention: one open payment per order; the client resumes it
            return self._initiate_response(active, self._client_params(active))
        bookings = self._order_bookings(order)
        now = utcnow()
        for b in bookings:
            res = self.db.scalar(select(Reservation).where(Reservation.id == b.reservation_id).with_for_update())
            if b.status not in (S.PENDING_PAYMENT, S.PAYMENT_PROCESSING) or res.status != ReservationStatus.HELD or res.expires_at <= now:
                raise ReservationExpiredError("A reservation in this order has expired. Please select again.")
            res.expires_at = max(res.expires_at, now + timedelta(minutes=PAYMENT_WINDOW_MINUTES))  # give the gateway time to finish
            b.expires_at = res.expires_at
        order.expires_at = min(b.expires_at for b in bookings)
        payment = Payment(payment_ref=payment_ref(), order_id=order.id, user_id=user.id, provider=self.provider.name, is_simulated=self.provider.is_simulated,
                          amount=order.total_amount, currency=order.currency, status=PaymentStatus.CREATED, method=method)
        self.db.add(payment)
        self.db.flush()
        try:
            provider_order = self.provider.create_order(payment.payment_ref, payment.amount, payment.currency, idem_key or payment.payment_ref)
        except ProviderError:
            self.db.rollback()
            raise
        payment.provider_order_id = provider_order.provider_order_id
        self._log(payment, "INITIATE", "CREATED", provider_order.provider_order_id, {"client": {k: v for k, v in provider_order.client_params.items() if k != "client_secret"}}, payment.amount)
        for b in bookings:
            self.bookings.transition(b, S.PAYMENT_PROCESSING, user.id, "Payment initiated")
        order.payment_status = OrderPaymentStatus.PROCESSING
        audit_service.record(self.db, user.id, "payment.initiate", "payment", payment.id, {"order_id": order.id, "provider": payment.provider})
        idem.finish(record, payment.id)
        self.db.commit()
        return self._initiate_response(payment, provider_order.client_params)

    def _client_params(self, payment: Payment) -> dict:
        if payment.provider == "mock":
            return {"mode": "mock", "simulated": True, "notice": SIMULATION_NOTICE, "amount": float(payment.amount), "currency": payment.currency}
        if payment.provider == "razorpay":
            return {"mode": "razorpay", "key_id": settings.razorpay_key_id, "order_id": payment.provider_order_id, "amount": int(payment.amount * 100), "currency": payment.currency}
        return {"mode": payment.provider, "payment_intent_id": payment.provider_order_id}

    def _initiate_response(self, payment: Payment, client_params: dict) -> PaymentInitiateResponse:
        return PaymentInitiateResponse(payment=PaymentOut.model_validate(payment), client_params=client_params, simulated=payment.is_simulated, notice=SIMULATION_NOTICE if payment.is_simulated else None)

    # ------------------------------------------------------------------ verify (success path)
    def verify(self, user: User, payment_id: int, provider_payment_id: str, signature: str) -> PaymentResult:
        payment = self.db.scalar(select(Payment).where(Payment.id == payment_id, Payment.user_id == user.id).with_for_update())
        if payment is None:
            raise NotFoundError("Payment not found", code="payment_not_found")
        if payment.status == PaymentStatus.SUCCESS:  # idempotent: a repeated callback returns the same outcome without confirming twice
            if payment.provider_payment_id != provider_payment_id:
                raise ConflictError("This payment was already completed with a different transaction.", code="payment_conflict")
            return self._result(payment, "Payment already confirmed.")
        if payment.status != PaymentStatus.CREATED:
            raise ConflictError(f"This payment is {payment.status.lower()} and cannot be verified.", code="payment_not_verifiable")
        if not self.provider_for(payment).verify_payment(payment.provider_order_id or "", provider_payment_id, signature, payment.amount):
            self._log(payment, "VERIFY", "REJECTED", provider_payment_id, {"reason": "signature mismatch"})
            audit_service.record(self.db, user.id, "payment.signature_invalid", "payment", payment.id)
            self.db.commit()
            raise BadRequestError("Payment signature verification failed. The payment was not accepted.", code="invalid_signature")
        self._complete_success(payment, provider_payment_id, "VERIFY", user.id)
        self.db.commit()
        return self._result(payment, "Payment successful. Your booking is confirmed." if payment.status == PaymentStatus.SUCCESS else "Payment received.")

    def provider_for(self, payment: Payment):
        provider = self.provider
        if provider.name != payment.provider:  # PAYMENT_MODE changed after the payment was created
            raise ProviderError("The payment provider for this payment is not configured.", code="provider_mismatch")
        return provider

    def _complete_success(self, payment: Payment, provider_payment_id: str, source: str, actor_id: int | None) -> None:
        """Marks the payment paid and confirms every booking. Bookings whose inventory vanished are failed and refunded."""
        payment.status, payment.provider_payment_id, payment.paid_at = PaymentStatus.SUCCESS, provider_payment_id, utcnow()
        self._log(payment, source, "SUCCESS", provider_payment_id, amount=payment.amount)
        order = self.db.get(Order, payment.order_id)
        order.payment_status, order.paid_at = OrderPaymentStatus.PAID, utcnow()
        OfferService(self.db).redeem(order.id)
        unfulfilled: list[Booking] = []
        for b in self._order_bookings(order):
            if b.status == S.PAYMENT_PROCESSING or b.status == S.PENDING_PAYMENT:
                if b.status == S.PENDING_PAYMENT:
                    self.bookings.transition(b, S.PAYMENT_PROCESSING, actor_id, "Payment received")
                if not self.bookings.confirm(b, actor_id):
                    unfulfilled.append(b)
            elif b.status in (S.EXPIRED, S.FAILED):
                unfulfilled.append(b)
        notes.NotificationService(self.db).create(payment.user_id, notes.PAYMENT_SUCCESS, "Payment received",
                                                  f"We received INR {payment.amount} for order {order.order_number}." + (" (Simulated payment - no real money moved.)" if payment.is_simulated else ""),
                                                  {"order_id": order.id, "payment_id": payment.id}, email=True)
        if unfulfilled:
            self._refund_unfulfilled(payment, order, unfulfilled)
        self.bookings.refresh_order_status(order)
        audit_service.record(self.db, actor_id, "payment.success", "payment", payment.id, {"order_id": order.id, "source": source})

    def _refund_unfulfilled(self, payment: Payment, order: Order, bookings: list[Booking]) -> None:
        """Payment was captured but the seats/rooms are gone (hold expired and was taken): fail the booking, refund it in full."""
        from app.services.refund_service import RefundService

        for b in bookings:
            if b.status not in (S.FAILED, S.EXPIRED):
                self.bookings.fail(b, "Inventory could not be confirmed after payment")
            item = self.db.scalar(select(OrderItem).where(OrderItem.booking_id == b.id))
            RefundService(self.db).auto_refund_unfulfilled(payment, b, item.total_amount)
            notes.NotificationService(self.db).create(b.user_id, notes.BOOKING_CANCELLED, "Booking could not be confirmed",
                                                      f"We could not confirm {b.booking_ref} because the reservation expired before payment completed. A full refund of INR {item.total_amount} has been initiated.",
                                                      {"booking_id": b.id})

    # ------------------------------------------------------------------ failure path
    def fail(self, user: User, payment_id: int, reason: str | None, from_provider: bool = False) -> PaymentResult:
        payment = self.db.scalar(select(Payment).where(Payment.id == payment_id).with_for_update())
        if payment is None or (payment.user_id != user.id and not from_provider):
            raise NotFoundError("Payment not found", code="payment_not_found")
        if payment.status == PaymentStatus.FAILED:
            return self._result(payment, "Payment already marked as failed.")
        if payment.status == PaymentStatus.SUCCESS:
            raise ConflictError("This payment has already succeeded.", code="payment_already_succeeded")
        self._mark_failed(payment, reason or "Payment failed", user.id)
        self.db.commit()
        return self._result(payment, "Payment failed. Your reservation was released.")

    def _mark_failed(self, payment: Payment, reason: str, actor_id: int | None) -> None:
        payment.status, payment.failure_reason = PaymentStatus.FAILED, reason[:255]
        self._log(payment, "FAILURE", "FAILED", payment.provider_payment_id, {"reason": reason})
        order = self.db.get(Order, payment.order_id)
        order.payment_status = OrderPaymentStatus.FAILED
        for b in self._order_bookings(order):
            if b.status in (S.PAYMENT_PROCESSING, S.PENDING_PAYMENT):
                self.bookings.fail(b, f"Payment failed: {reason}"[:255], actor_id)
        OfferService(self.db).release(order.id)
        self.bookings.refresh_order_status(order)
        notes.NotificationService(self.db).create(payment.user_id, notes.PAYMENT_FAILED, "Payment failed", f"Your payment for order {order.order_number} failed ({reason}). Reserved seats/rooms were released.",
                                                  {"order_id": order.id, "payment_id": payment.id})
        audit_service.record(self.db, actor_id, "payment.failed", "payment", payment.id, {"reason": reason})

    # ------------------------------------------------------------------ simulated gateway (mock mode only)
    def mock_gateway(self, user: User, payment_id: int, outcome: str) -> dict:
        from app.integrations.payments.mock_provider import MockPaymentProvider

        payment = self.db.scalar(select(Payment).where(Payment.id == payment_id, Payment.user_id == user.id))
        if payment is None:
            raise NotFoundError("Payment not found", code="payment_not_found")
        if payment.provider != "mock" or not payment.is_simulated:
            raise BadRequestError("The simulated gateway is only available in PAYMENT_MODE=mock.", code="not_simulated")
        if payment.status != PaymentStatus.CREATED:
            raise ConflictError("This payment is no longer waiting for a gateway response.", code="payment_not_open")
        if outcome == "failure":
            result = self.fail(user, payment_id, "Simulated gateway declined the payment")
            return {"outcome": "failure", "message": result.message}
        pid = f"mock_pay_{payment.payment_ref[-10:].lower()}"
        return {"outcome": "success", "provider_payment_id": pid, "signature": MockPaymentProvider.sign(payment.provider_order_id or "", pid), "simulated": True}

    # ------------------------------------------------------------------ webhooks
    def handle_webhook(self, provider_name: str, body: bytes, signature: str | None) -> dict:
        provider = self.provider
        if provider.name != provider_name:
            raise BadRequestError("Webhook provider is not enabled.", code="webhook_provider_disabled")
        if not provider.verify_webhook(body, signature):
            log.warning("webhook_invalid_signature", extra={"provider": provider_name})
            raise BadRequestError("Invalid webhook signature.", code="invalid_webhook_signature")
        try:
            event: WebhookEvent = provider.parse_webhook(body)
        except (KeyError, ValueError):
            raise BadRequestError("Malformed webhook payload.", code="invalid_webhook_payload") from None
        stored = PaymentWebhookEvent(provider=provider_name, event_id=event.event_id, event_type=event.event_type, payload=event.payload, status="RECEIVED", received_at=utcnow())
        try:
            with self.db.begin_nested():
                self.db.add(stored)
                self.db.flush()
        except Exception:  # unique(provider, event_id): the provider retried an event we already handled
            self.db.rollback()
            return {"status": "duplicate"}
        try:
            outcome = self._apply_webhook(event)
            stored.status, stored.processed_at = ("PROCESSED" if outcome else "IGNORED"), utcnow()
        except AppError as exc:
            stored.status, stored.error = "FAILED", exc.message
            log.error("webhook_failed", extra={"event": event.event_type, "error": exc.message})
        self.db.commit()
        return {"status": stored.status.lower()}

    def _apply_webhook(self, event: WebhookEvent) -> bool:
        from app.services.refund_service import RefundService

        if event.event_type in ("payment.captured", "payment.authorized", "order.paid"):
            payment = self._find_payment(event)
            if payment is None:
                return False
            locked = self.db.scalar(select(Payment).where(Payment.id == payment.id).with_for_update())
            if locked.status == PaymentStatus.CREATED and event.provider_payment_id:
                self._complete_success(locked, event.provider_payment_id, "WEBHOOK", None)
            return True
        if event.event_type == "payment.failed":
            payment = self._find_payment(event)
            if payment is None:
                return False
            locked = self.db.scalar(select(Payment).where(Payment.id == payment.id).with_for_update())
            if locked.status == PaymentStatus.CREATED:
                self._mark_failed(locked, event.failure_reason or "Payment failed at the gateway", None)
            return True
        if event.event_type in ("refund.processed", "refund.failed"):
            return RefundService(self.db).apply_provider_event(event.provider_refund_id, event.event_type == "refund.processed", event.failure_reason)
        return False

    def _find_payment(self, event: WebhookEvent) -> Payment | None:
        if event.provider_order_id:
            return self.db.scalar(select(Payment).where(Payment.provider_order_id == event.provider_order_id))
        if event.provider_payment_id:
            return self.db.scalar(select(Payment).where(Payment.provider_payment_id == event.provider_payment_id))
        return None

    # ------------------------------------------------------------------ queries + reconciliation
    def get_for_user(self, user: User, payment_id: int, staff: bool = False) -> Payment:
        payment = self.db.get(Payment, payment_id)
        if payment is None or (payment.user_id != user.id and not staff):
            raise NotFoundError("Payment not found", code="payment_not_found")
        return payment

    def history_stmt(self, user_id: int):
        return select(Payment).where(Payment.user_id == user_id).order_by(Payment.id.desc())

    def transactions(self, payment_id: int) -> list[PaymentTransaction]:
        return list(self.db.scalars(select(PaymentTransaction).where(PaymentTransaction.payment_id == payment_id).order_by(PaymentTransaction.id)))

    def reconcile(self, payment_id: int, actor: User) -> dict:
        """Asks the provider for the truth and repairs a missed callback (e.g. webhook lost)."""
        payment = self.db.scalar(select(Payment).where(Payment.id == payment_id).with_for_update())
        if payment is None:
            raise NotFoundError("Payment not found", code="payment_not_found")
        remote = self.provider_for(payment).fetch_payment(payment.provider_payment_id) if payment.provider_payment_id else None
        action = "none"
        provider_status = remote.status if remote else "unknown"
        if payment.status == PaymentStatus.CREATED and remote and remote.status == "captured" and payment.provider_payment_id:
            self._complete_success(payment, payment.provider_payment_id, "RECONCILE", actor.id)
            action = "completed_missed_success"
        elif payment.status == PaymentStatus.SUCCESS and remote and remote.status == "failed":
            action = "mismatch_needs_review"
        self._log(payment, "RECONCILE", payment.status, payment.provider_payment_id, {"provider_status": provider_status, "action": action})
        audit_service.record(self.db, actor.id, "payment.reconcile", "payment", payment.id, {"action": action})
        self.db.commit()
        return {"payment_id": payment.id, "local_status": payment.status, "provider_status": provider_status, "action": action}

    def _result(self, payment: Payment, message: str) -> PaymentResult:
        order = self.db.get(Order, payment.order_id)
        return PaymentResult(payment=PaymentOut.model_validate(payment), order_status=order.status, order_payment_status=order.payment_status,
                             booking_statuses={b.id: b.status for b in self._order_bookings(order)}, message=message)
