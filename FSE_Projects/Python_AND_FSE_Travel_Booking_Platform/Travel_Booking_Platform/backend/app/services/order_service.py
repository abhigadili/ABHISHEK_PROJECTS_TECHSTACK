from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestError, ConflictError, NotFoundError, ReservationExpiredError
from app.models.booking import Booking, Reservation
from app.models.enums import BookingStatus as S, OrderPaymentStatus, OrderStatus, ReservationStatus
from app.models.order import Order, OrderItem
from app.models.payment import Payment
from app.models.user import User
from app.schemas.order import CouponPreview, OrderItemOut, OrderOut
from app.services import audit_service
from app.services.booking_service import BookingService
from app.services.idempotency_service import IdempotencyService
from app.services.offer_service import OfferService, PricedItem
from app.services.pricing_service import ZERO, q2
from app.utils.booking_reference import order_number
from app.utils.datetime_utils import utcnow


class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.bookings = BookingService(db)
        self.offers = OfferService(db)

    # ------------------------------------------------------------------ helpers
    def _payable_bookings(self, user: User, booking_ids: list[int]) -> list[Booking]:
        if len(set(booking_ids)) != len(booking_ids):
            raise BadRequestError("The same booking was listed twice.", code="duplicate_booking")
        out = []
        for bid in booking_ids:
            b = self.db.scalar(select(Booking).where(Booking.id == bid, Booking.user_id == user.id).with_for_update())
            if b is None:
                raise NotFoundError(f"Booking {bid} not found", code="booking_not_found")
            if b.status != S.INITIATED:
                raise ConflictError(f"Booking {b.booking_ref} is already {b.status.replace('_', ' ').lower()} and cannot be added to a new order.", code="booking_not_payable")
            if self.db.scalar(select(OrderItem.id).where(OrderItem.booking_id == b.id)):
                raise ConflictError(f"Booking {b.booking_ref} already belongs to an order.", code="booking_in_order")
            res = self.db.get(Reservation, b.reservation_id)
            if res.status != ReservationStatus.HELD or res.expires_at <= utcnow():
                raise ReservationExpiredError(f"The reservation for {b.booking_ref} has expired. Please select again.")
            out.append(b)
        return out

    def preview_coupon(self, user: User, code: str, booking_ids: list[int]) -> CouponPreview:
        bookings = self._payable_bookings(user, booking_ids)
        items = [PricedItem(i, b.category, b.base_amount, b.total_amount) for i, b in enumerate(bookings)]
        subtotal = q2(sum((b.total_amount for b in bookings), ZERO))
        try:
            result = self.offers.calculate(user.id, code, items)
        except (BadRequestError, ConflictError, NotFoundError) as exc:
            return CouponPreview(code=code.upper(), valid=False, message=exc.message, subtotal=subtotal, payable=subtotal)
        return CouponPreview(code=result.coupon.code, valid=True, message=f"Coupon applied: you save INR {result.total}", discount_total=result.total,
                             description=result.coupon.description, subtotal=subtotal, payable=q2(subtotal - result.total))

    # ------------------------------------------------------------------ create
    def create(self, user: User, booking_ids: list[int], coupon_code: str | None, idem_key: str | None) -> Order:
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "order.create", idem_key, {"booking_ids": sorted(booking_ids), "coupon": (coupon_code or "").upper()})
        if existing:
            return self.db.get(Order, existing)
        bookings = self._payable_bookings(user, sorted(booking_ids))
        priced = [PricedItem(i, b.category, b.base_amount, b.total_amount) for i, b in enumerate(bookings)]
        discount = None
        if coupon_code:
            discount = self.offers.calculate(user.id, coupon_code, priced, lock=True)  # row lock serialises usage-limit checks
        subtotal = q2(sum((b.base_amount for b in bookings), ZERO))
        tax = q2(sum((b.tax_amount for b in bookings), ZERO))
        fees = q2(sum((b.fee_amount for b in bookings), ZERO))
        discount_total = discount.total if discount else ZERO
        expires = min(b.expires_at for b in bookings)
        order = Order(
            order_number=order_number(), user_id=user.id, status=OrderStatus.PENDING_PAYMENT, payment_status=OrderPaymentStatus.UNPAID, subtotal=subtotal, tax_total=tax,
            fees_total=fees, discount_total=discount_total, total_amount=q2(subtotal + tax + fees - discount_total), coupon_id=discount.coupon.id if discount else None,
            coupon_code=discount.coupon.code if discount else None, expires_at=expires,
        )
        self.db.add(order)
        self.db.flush()
        for i, b in enumerate(bookings):
            disc = discount.allocations.get(i, ZERO) if discount else ZERO
            item_total = q2(b.total_amount - disc)
            self.db.add(OrderItem(order_id=order.id, booking_id=b.id, category=b.category, description=b.summary, base_amount=b.base_amount, tax_amount=b.tax_amount,
                                  fee_amount=b.fee_amount, discount_amount=disc, total_amount=item_total, status=S.PENDING_PAYMENT))
            self._allocate_paid(b, item_total)
            self.bookings.transition(b, S.PENDING_PAYMENT, user.id, f"Added to order {order.order_number}")
        if discount:
            self.offers.apply(user.id, order.id, discount)
        audit_service.record(self.db, user.id, "order.create", "order", order.id, {"total": float(order.total_amount), "items": len(bookings)})
        idem.finish(record, order.id)
        self.db.commit()
        self.db.refresh(order)
        return order

    @staticmethod
    def _allocate_paid(booking: Booking, paid_total: Decimal) -> None:
        """Splits what the customer actually pays (after discount) across the passengers pro rata to their fare."""
        gross = [q2(p.base_amount + p.tax_amount + p.fee_amount) for p in booking.passengers]
        total_gross = sum(gross, ZERO)
        if total_gross <= 0:  # hotels: guests do not carry a fare, the booking total does
            return
        remaining = paid_total
        for n, (p, g) in enumerate(zip(booking.passengers, gross)):
            share = remaining if n == len(gross) - 1 else q2(paid_total * g / total_gross)
            p.paid_amount = share
            remaining = q2(remaining - share)

    # ------------------------------------------------------------------ queries
    def get_for_user(self, user: User, order_id: int, allow_staff: bool = False) -> Order:
        order = self.db.get(Order, order_id)
        if order is None or (order.user_id != user.id and not allow_staff):
            raise NotFoundError("Order not found", code="order_not_found")
        return order

    def list_stmt(self, user_id: int, status: str | None = None):
        stmt = select(Order).where(Order.user_id == user_id).order_by(Order.id.desc())
        return stmt.where(Order.status == status) if status else stmt

    def out(self, order: Order) -> OrderOut:
        refs = {b.id: b.booking_ref for b in self.db.scalars(select(Booking).where(Booking.id.in_([i.booking_id for i in order.items])))}
        items = []
        for i in order.items:
            o = OrderItemOut.model_validate(i)
            o.booking_ref = refs.get(i.booking_id)
            items.append(o)
        simulated = bool(self.db.scalar(select(Payment.id).where(Payment.order_id == order.id, Payment.is_simulated.is_(True)).limit(1)))
        return OrderOut(
            id=order.id, order_number=order.order_number, status=order.status, payment_status=order.payment_status, subtotal=order.subtotal, tax_total=order.tax_total,
            fees_total=order.fees_total, discount_total=order.discount_total, total_amount=order.total_amount, currency=order.currency, coupon_code=order.coupon_code,
            expires_at=order.expires_at, paid_at=order.paid_at, created_at=order.created_at, items=items, payment_simulated=simulated,
        )

    # ------------------------------------------------------------------ cancel an unpaid order
    def cancel_unpaid(self, user: User, order_id: int) -> Order:
        order = self.get_for_user(user, order_id)
        if order.payment_status not in (OrderPaymentStatus.UNPAID, OrderPaymentStatus.FAILED):
            raise ConflictError("Only unpaid orders can be discarded. Cancel the bookings of a paid order instead.", code="order_not_unpaid")
        from app.services.reservation_service import ReservationService

        for item in order.items:
            b = self.db.get(Booking, item.booking_id)
            if b.status in (S.PENDING_PAYMENT, S.INITIATED):
                res = self.db.get(Reservation, b.reservation_id)
                ReservationService(self.db).release(res)
                self.bookings.transition(b, S.EXPIRED, user.id, "Order discarded by customer")
        self.offers.release(order.id)
        audit_service.record(self.db, user.id, "order.discard", "order", order.id)
        self.db.commit()
        return order
