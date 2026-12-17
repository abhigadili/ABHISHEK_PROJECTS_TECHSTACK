"""Payment provider abstraction. Services depend only on this interface."""
from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal
from typing import Protocol


@dataclass
class ProviderOrder:
    provider_order_id: str
    client_params: dict = field(default_factory=dict)  # everything the browser needs to open the checkout (never secrets)


@dataclass
class ProviderRefund:
    provider_refund_id: str
    status: str  # processed | pending | failed
    message: str | None = None
    raw: dict = field(default_factory=dict)


@dataclass
class ProviderPayment:
    status: str  # captured | authorized | failed | created
    amount: Decimal | None = None
    method: str | None = None
    raw: dict = field(default_factory=dict)


@dataclass
class WebhookEvent:
    event_id: str
    event_type: str  # payment.captured payment.failed refund.processed refund.failed
    provider_order_id: str | None = None
    provider_payment_id: str | None = None
    provider_refund_id: str | None = None
    failure_reason: str | None = None
    payload: dict = field(default_factory=dict)


class PaymentProvider(Protocol):
    name: str
    is_simulated: bool

    def create_order(self, payment_ref: str, amount: Decimal, currency: str, idempotency_key: str) -> ProviderOrder: ...

    def verify_payment(self, provider_order_id: str, provider_payment_id: str, signature: str, expected_amount: Decimal) -> bool: ...

    def fetch_payment(self, provider_payment_id: str) -> ProviderPayment: ...

    def refund(self, provider_payment_id: str, amount: Decimal, refund_ref: str) -> ProviderRefund: ...

    def fetch_refund(self, provider_refund_id: str) -> ProviderRefund: ...

    def verify_webhook(self, body: bytes, signature_header: str | None) -> bool: ...

    def parse_webhook(self, body: bytes) -> WebhookEvent: ...


def paise(amount: Decimal) -> int:
    """Rupees -> the smallest currency unit used by Razorpay and Stripe."""
    return int((amount * 100).quantize(Decimal("1")))
