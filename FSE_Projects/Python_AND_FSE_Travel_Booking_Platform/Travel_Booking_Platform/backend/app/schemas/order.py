from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import Money, ORMModel


class OrderCreate(BaseModel):
    booking_ids: list[int] = Field(min_length=1, max_length=6)
    coupon_code: str | None = Field(None, max_length=30)
    idempotency_key: str | None = Field(None, max_length=80)


class OrderItemOut(ORMModel):
    id: int
    booking_id: int
    category: str
    description: str
    base_amount: Money
    tax_amount: Money
    fee_amount: Money
    discount_amount: Money
    total_amount: Money
    status: str
    booking_ref: str | None = None


class OrderOut(BaseModel):
    id: int
    order_number: str
    status: str
    payment_status: str
    subtotal: Money
    tax_total: Money
    fees_total: Money
    discount_total: Money
    total_amount: Money
    currency: str
    coupon_code: str | None
    expires_at: datetime
    paid_at: datetime | None
    created_at: datetime
    items: list[OrderItemOut]
    payment_simulated: bool = False


class CouponPreviewRequest(BaseModel):
    code: str = Field(min_length=2, max_length=30)
    booking_ids: list[int] = Field(min_length=1, max_length=6)


class CouponPreview(BaseModel):
    code: str
    valid: bool
    message: str
    discount_total: Money = 0
    description: str | None = None
    subtotal: Money = 0
    payable: Money = 0
