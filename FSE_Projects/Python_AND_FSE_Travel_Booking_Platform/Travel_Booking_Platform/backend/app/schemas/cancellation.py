from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import Money, ORMModel


class CancellationRequest(BaseModel):
    booking_id: int
    passenger_ids: list[int] | None = Field(None, description="Train/bus/flight: cancel only these passengers (omit to cancel the whole booking)")
    rooms_to_cancel: int | None = Field(None, ge=1, le=9, description="Hotel: number of rooms to cancel (omit to cancel all)")
    reason: str | None = Field(None, max_length=255)
    idempotency_key: str | None = Field(None, max_length=80)


class CancellationUnit(BaseModel):
    passenger_id: int | None = None
    label: str
    paid: Money
    non_refundable_fee: Money
    charge: Money
    refund: Money
    rule: str


class CancellationQuote(BaseModel):
    booking_id: int
    category: str
    eligible: bool
    reason_not_eligible: str | None = None
    is_partial: bool
    hours_before_travel: float
    policy_name: str | None
    gross_amount: Money
    charge_amount: Money
    refund_amount: Money
    units: list[CancellationUnit]
    refund_simulated: bool = False
    note: str | None = None


class CancellationOut(ORMModel):
    id: int
    cancellation_ref: str
    booking_id: int
    status: str
    is_partial: bool
    reason: str | None
    hours_before_travel: int
    gross_amount: Money
    charge_amount: Money
    refund_amount: Money
    breakdown: dict
    created_at: datetime
    booking_ref: str | None = None
    booking_status: str | None = None
    refund_id: int | None = None
    refund_status: str | None = None


class RefundOut(ORMModel):
    id: int
    refund_ref: str
    cancellation_id: int
    booking_id: int
    payment_id: int
    amount: Money
    currency: str
    status: str
    provider: str
    is_simulated: bool
    provider_refund_id: str | None
    failure_reason: str | None
    attempts: int
    created_at: datetime
    processed_at: datetime | None
    booking_ref: str | None = None


class RefundAction(BaseModel):
    reason: str | None = Field(None, max_length=200)
