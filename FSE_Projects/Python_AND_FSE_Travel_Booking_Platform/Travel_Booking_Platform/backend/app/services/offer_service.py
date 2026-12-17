from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.models.offer import Coupon, CouponRedemption, Offer
from app.schemas.offer import CouponIn, CouponUpdate, OfferIn
from app.services import audit_service
from app.services.pricing_service import ZERO, pct, q2
from app.utils.datetime_utils import utcnow


@dataclass
class PricedItem:
    index: int
    category: str
    base: Decimal
    total: Decimal


@dataclass
class DiscountResult:
    coupon: Coupon
    total: Decimal
    allocations: dict[int, Decimal]


class OfferService:
    def __init__(self, db: Session):
        self.db = db

    # ------------------------------------------------------------------ validation
    def find(self, code: str, lock: bool = False) -> Coupon:
        stmt = select(Coupon).where(func.upper(Coupon.code) == code.strip().upper())
        coupon = self.db.scalar(stmt.with_for_update() if lock else stmt)
        if coupon is None:
            raise NotFoundError("This coupon code is not valid.", code="coupon_not_found")
        return coupon

    def user_usage(self, coupon_id: int, user_id: int) -> int:
        return self.db.scalar(select(func.count()).select_from(CouponRedemption).where(
            CouponRedemption.coupon_id == coupon_id, CouponRedemption.user_id == user_id, CouponRedemption.status.in_(["APPLIED", "REDEEMED"]))) or 0

    def calculate(self, user_id: int, code: str, items: list[PricedItem], lock: bool = False) -> DiscountResult:
        coupon = self.find(code, lock)
        now = utcnow()
        if not coupon.is_active:
            raise BadRequestError("This coupon is no longer active.", code="coupon_inactive")
        if now < coupon.valid_from:
            raise BadRequestError("This coupon is not valid yet.", code="coupon_not_started")
        if now > coupon.valid_to:
            raise BadRequestError("This coupon has expired.", code="coupon_expired")
        if coupon.user_id is not None and coupon.user_id != user_id:
            raise NotFoundError("This coupon code is not valid.", code="coupon_not_found")  # do not reveal other users' coupons
        eligible = [i for i in items if coupon.category in (None, i.category)]
        if not eligible:
            raise BadRequestError(f"This coupon is valid only for {coupon.category.lower()} bookings.", code="coupon_category_mismatch")
        eligible_total = q2(sum((i.total for i in eligible), ZERO))
        if eligible_total < coupon.min_booking_amount:
            raise BadRequestError(f"Minimum booking amount for this coupon is INR {coupon.min_booking_amount}.", code="coupon_min_amount")
        if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
            raise ConflictError("This coupon has reached its usage limit.", code="coupon_limit_reached")
        if self.user_usage(coupon.id, user_id) >= coupon.per_user_limit:
            raise ConflictError("You have already used this coupon the maximum number of times.", code="coupon_user_limit")
        eligible_base = q2(sum((i.base for i in eligible), ZERO))
        raw = pct(eligible_base, coupon.discount_value) if coupon.discount_type == "PERCENT" else min(coupon.discount_value, eligible_base)
        if coupon.max_discount is not None:
            raw = min(raw, coupon.max_discount)
        discount = q2(min(raw, eligible_base))
        allocations: dict[int, Decimal] = {}
        remaining = discount
        for n, item in enumerate(eligible):
            share = remaining if n == len(eligible) - 1 else q2(discount * item.base / eligible_base)
            share = min(share, remaining)
            allocations[item.index] = share
            remaining = q2(remaining - share)
        return DiscountResult(coupon, discount, allocations)

    # ------------------------------------------------------------------ redemption lifecycle
    def apply(self, user_id: int, order_id: int, result: DiscountResult) -> None:
        self.db.add(CouponRedemption(coupon_id=result.coupon.id, user_id=user_id, order_id=order_id, discount_amount=result.total, status="APPLIED", created_at=utcnow()))
        result.coupon.used_count += 1

    def release(self, order_id: int) -> None:
        red = self.db.scalar(select(CouponRedemption).where(CouponRedemption.order_id == order_id, CouponRedemption.status == "APPLIED"))
        if red:
            red.status = "RELEASED"
            coupon = self.db.get(Coupon, red.coupon_id)
            coupon.used_count = max(0, coupon.used_count - 1)

    def redeem(self, order_id: int) -> None:
        red = self.db.scalar(select(CouponRedemption).where(CouponRedemption.order_id == order_id, CouponRedemption.status == "APPLIED"))
        if red:
            red.status = "REDEEMED"

    # ------------------------------------------------------------------ customer queries
    def available_coupons(self, user_id: int) -> list[Coupon]:
        now = utcnow()
        stmt = select(Coupon).where(Coupon.is_active.is_(True), Coupon.valid_from <= now, Coupon.valid_to >= now, or_(Coupon.user_id.is_(None), Coupon.user_id == user_id)).order_by(Coupon.valid_to)
        return [c for c in self.db.scalars(stmt) if c.usage_limit is None or c.used_count < c.usage_limit]

    def active_offers(self, category: str | None = None) -> list[Offer]:
        now = utcnow()
        stmt = select(Offer).where(Offer.is_active.is_(True), Offer.valid_from <= now, Offer.valid_to >= now).order_by(Offer.sort_order, Offer.id)
        if category:
            stmt = stmt.where(or_(Offer.category.is_(None), Offer.category == category))
        return list(self.db.scalars(stmt))

    def history(self, user_id: int):
        return select(CouponRedemption).where(CouponRedemption.user_id == user_id).order_by(CouponRedemption.id.desc())

    # ------------------------------------------------------------------ administration
    def create_coupon(self, actor_id: int, data: CouponIn) -> Coupon:
        if self.db.scalar(select(Coupon.id).where(func.upper(Coupon.code) == data.code.upper())):
            raise ConflictError("A coupon with this code already exists.", code="coupon_exists")
        coupon = Coupon(**data.model_dump())
        self.db.add(coupon)
        self.db.flush()
        audit_service.record(self.db, actor_id, "coupon.create", "coupon", coupon.id, {"code": coupon.code})
        self.db.commit()
        return coupon

    def update_coupon(self, actor_id: int, coupon_id: int, data: CouponUpdate) -> Coupon:
        coupon = self.db.get(Coupon, coupon_id)
        if coupon is None:
            raise NotFoundError("Coupon not found", code="coupon_not_found")
        for k, v in data.model_dump(exclude_unset=True).items():
            setattr(coupon, k, v)
        audit_service.record(self.db, actor_id, "coupon.update", "coupon", coupon.id, data.model_dump(exclude_unset=True, mode="json"))
        self.db.commit()
        return coupon

    def create_offer(self, actor_id: int, data: OfferIn) -> Offer:
        if data.coupon_id and self.db.get(Coupon, data.coupon_id) is None:
            raise BadRequestError("The linked coupon does not exist.", code="coupon_not_found")
        offer = Offer(**data.model_dump())
        self.db.add(offer)
        self.db.flush()
        audit_service.record(self.db, actor_id, "offer.create", "offer", offer.id)
        self.db.commit()
        return offer

    def update_offer(self, actor_id: int, offer_id: int, data: OfferIn) -> Offer:
        offer = self.db.get(Offer, offer_id)
        if offer is None:
            raise NotFoundError("Offer not found", code="offer_not_found")
        for k, v in data.model_dump().items():
            setattr(offer, k, v)
        audit_service.record(self.db, actor_id, "offer.update", "offer", offer.id)
        self.db.commit()
        return offer

    def delete_offer(self, actor_id: int, offer_id: int) -> None:
        offer = self.db.get(Offer, offer_id)
        if offer is None:
            raise NotFoundError("Offer not found", code="offer_not_found")
        self.db.delete(offer)
        audit_service.record(self.db, actor_id, "offer.delete", "offer", offer_id)
        self.db.commit()
