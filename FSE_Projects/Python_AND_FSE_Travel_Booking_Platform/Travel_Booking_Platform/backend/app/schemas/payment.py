from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import Money, ORMModel


class PaymentInitiate(BaseModel):
    order_id: int
    idempotency_key: str | None = Field(None, max_length=80)
    method: Literal["UPI", "CARD", "NETBANKING", "WALLET"] | None = None


class PaymentVerify(BaseModel):
    payment_id: int
    provider_payment_id: str = Field(min_length=3, max_length=80)
    signature: str = Field(min_length=1, max_length=200)


class PaymentFail(BaseModel):
    payment_id: int
    reason: str | None = Field(None, max_length=200)


class MockGatewayRequest(BaseModel):
    outcome: Literal["success", "failure"]


class PaymentOut(ORMModel):
    id: int
    payment_ref: str
    order_id: int
    provider: str
    is_simulated: bool
    provider_order_id: str | None
    provider_payment_id: str | None
    amount: Money
    refunded_amount: Money
    currency: str
    status: str
    method: str | None
    failure_reason: str | None
    created_at: datetime
    paid_at: datetime | None


class PaymentInitiateResponse(BaseModel):
    payment: PaymentOut
    client_params: dict
    simulated: bool
    notice: str | None = None


class PaymentResult(BaseModel):
    payment: PaymentOut
    order_status: str
    order_payment_status: str
    booking_statuses: dict[int, str]
    message: str


class TransactionOut(ORMModel):
    id: int
    kind: str
    status: str
    provider_reference: str | None
    amount: Money | None
    created_at: datetime


class ReconcileResult(BaseModel):
    payment_id: int
    local_status: str
    provider_status: str
    action: str
