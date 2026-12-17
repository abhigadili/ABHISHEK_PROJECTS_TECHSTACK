"""SIMULATED payment gateway for development and tests. No money moves and nothing is sent to any real provider."""
from __future__ import annotations

import json
import uuid
from decimal import Decimal

from app.core.security import constant_time_equals, hmac_sha256_hex, mock_gateway_secret
from app.integrations.payments.base import ProviderOrder, ProviderPayment, ProviderRefund, WebhookEvent


class MockPaymentProvider:
    name = "mock"
    is_simulated = True

    def __init__(self) -> None:
        self._refunds: dict[str, ProviderRefund] = {}

    def create_order(self, payment_ref: str, amount: Decimal, currency: str, idempotency_key: str) -> ProviderOrder:
        return ProviderOrder(
            provider_order_id=f"mock_order_{uuid.uuid4().hex[:16]}",
            client_params={"mode": "mock", "simulated": True, "notice": "SIMULATED PAYMENT - no real money is charged. This is a demo gateway.", "amount": float(amount), "currency": currency},
        )

    # the simulated "gateway" signs a payment exactly like a real one would, so the same verification code path is exercised
    @staticmethod
    def sign(provider_order_id: str, provider_payment_id: str) -> str:
        return hmac_sha256_hex(mock_gateway_secret(), f"{provider_order_id}|{provider_payment_id}")

    def verify_payment(self, provider_order_id: str, provider_payment_id: str, signature: str, expected_amount: Decimal) -> bool:
        return constant_time_equals(self.sign(provider_order_id, provider_payment_id), signature or "")

    def fetch_payment(self, provider_payment_id: str) -> ProviderPayment:
        return ProviderPayment(status="captured", method="simulated")

    def refund(self, provider_payment_id: str, amount: Decimal, refund_ref: str) -> ProviderRefund:
        rid = f"mock_rfnd_{uuid.uuid4().hex[:14]}"
        result = ProviderRefund(rid, "pending", "Simulated refund accepted")
        self._refunds[rid] = result
        return result

    def fetch_refund(self, provider_refund_id: str) -> ProviderRefund:
        # the simulated provider confirms accepted refunds on the first status check
        known = self._refunds.get(provider_refund_id)
        return ProviderRefund(provider_refund_id, "processed", "Simulated refund processed") if known or provider_refund_id.startswith("mock_rfnd_") else ProviderRefund(provider_refund_id, "failed", "Unknown simulated refund")

    def verify_webhook(self, body: bytes, signature_header: str | None) -> bool:
        return constant_time_equals(hmac_sha256_hex(mock_gateway_secret(), body), signature_header or "")

    def parse_webhook(self, body: bytes) -> WebhookEvent:
        data = json.loads(body)
        return WebhookEvent(event_id=data["id"], event_type=data["event"], provider_order_id=data.get("order_id"), provider_payment_id=data.get("payment_id"),
                            provider_refund_id=data.get("refund_id"), failure_reason=data.get("reason"), payload=data)
