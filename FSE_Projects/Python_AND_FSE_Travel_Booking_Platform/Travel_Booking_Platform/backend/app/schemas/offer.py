from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from app.schemas.common import Money, ORMModel


class CouponIn(BaseModel):
    code: str = Field(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_-]+$")
    description: str = Field("", max_length=255)
    discount_type: Literal["PERCENT", "FIXED"]
    discount_value: Decimal = Field(gt=0)
    max_discount: Decimal | None = Field(None, gt=0)
    min_booking_amount: Decimal = Field(Decimal(0), ge=0)
    category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None
    user_id: int | None = None
    valid_from: datetime
    valid_to: datetime
    usage_limit: int | None = Field(None, ge=1)
    per_user_limit: int = Field(1, ge=1, le=100)
    is_active: bool = True

    @field_validator("code")
    @classmethod
    def _upper(cls, v: str) -> str:
        return v.upper()

    @model_validator(mode="after")
    def _check(self):
        if self.valid_to <= self.valid_from:
            raise ValueError("valid_to must be after valid_from")
        if self.discount_type == "PERCENT" and self.discount_value > 100:
            raise ValueError("A percentage discount cannot exceed 100")
        return self


class CouponUpdate(BaseModel):
    description: str | None = Field(None, max_length=255)
    discount_value: Decimal | None = Field(None, gt=0)
    max_discount: Decimal | None = Field(None, gt=0)
    min_booking_amount: Decimal | None = Field(None, ge=0)
    valid_to: datetime | None = None
    usage_limit: int | None = Field(None, ge=1)
    per_user_limit: int | None = Field(None, ge=1, le=100)
    is_active: bool | None = None


class CouponOut(ORMModel):
    id: int
    code: str
    description: str
    discount_type: str
    discount_value: Money
    max_discount: Money | None
    min_booking_amount: Money
    category: str | None
    user_id: int | None
    valid_from: datetime
    valid_to: datetime
    usage_limit: int | None
    per_user_limit: int
    used_count: int
    is_active: bool


class RedemptionOut(ORMModel):
    id: int
    coupon_id: int
    order_id: int
    discount_amount: Money
    status: str
    created_at: datetime
    code: str | None = None


class OfferIn(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    subtitle: str | None = Field(None, max_length=200)
    description: str | None = None
    category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None
    coupon_id: int | None = None
    banner_color: str = Field("#0ea5e9", pattern=r"^#[0-9a-fA-F]{6}$")
    valid_from: datetime
    valid_to: datetime
    sort_order: int = 0
    is_active: bool = True


class OfferOut(ORMModel):
    id: int
    title: str
    subtitle: str | None
    description: str | None
    category: str | None
    coupon_id: int | None
    coupon_code: str | None = None
    banner_color: str
    valid_from: datetime
    valid_to: datetime
    sort_order: int
    is_active: bool
