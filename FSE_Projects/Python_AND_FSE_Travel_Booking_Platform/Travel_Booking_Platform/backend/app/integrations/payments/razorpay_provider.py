"""Razorpay (India) REST integration using httpx. Use TEST keys (rzp_test_...) for sandbox payments.

Not exercised against the live Razorpay sandbox in automated tests (no credentials): request formation and signature
verification are unit tested; run one sandbox payment with your own test keys to validate the end-to-end flow.
"""
from __future__ import annotations

import json
from decimal import Decimal

import httpx

from app.core.config import settings
from app.core.exceptions import ProviderError
from app.core.security import constant_time_equals, hmac_sha256_hex
from app.integrations.payments.base import ProviderOrder, ProviderPayment, ProviderRefund, WebhookEvent, paise

API = "https://api.razorpay.com/v1"


class RazorpayProvider:
    name = "razorpay"
    is_simulated = False

    def __init__(self, client: httpx.Client | None = None) -> None:
        self._client = client or httpx.Client(timeout=20)

    def _request(self, method: str, path: str, **kwargs) -> dict:
        try:
            r = self._client.request(method, f"{API}{path}", auth=(settings.razorpay_key_id, settings.razorpay_key_secret), **kwargs)
        except httpx.HTTPError as exc:
            raise ProviderError("The payment gateway is unreachable. Please try again.", code="gateway_unreachable") from exc
        if r.status_code >= 400:
            try:
                msg = r.json().get("error", {}).get("description", "Payment gateway error")
            except ValueError:
                msg = "Payment gateway error"
            raise ProviderError(msg, code="gateway_error", extra={"gateway_status": r.status_code})
        return r.json()

    def create_order(self, payment_ref: str, amount: Decimal, currency: str, idempotency_key: str) -> ProviderOrder:
        data = self._request("POST", "/orders", json={"amount": paise(amount), "currency": currency, "receipt": payment_ref, "notes": {"payment_ref": payment_ref}})
        return ProviderOrder(provider_order_id=data["id"], client_params={"mode": "razorpay", "key_id": settings.razorpay_key_id, "amount": data["amount"], "currency": data["currency"], "order_id": data["id"]})

    def verify_payment(self, provider_order_id: str, provider_payment_id: str, signature: str, expected_amount: Decimal) -> bool:
        expected = hmac_sha256_hex(settings.razorpay_key_secret, f"{provider_order_id}|{provider_payment_id}")
        return constant_time_equals(expected, signature or "")

    def fetch_payment(self, provider_payment_id: str) -> ProviderPayment:
        d = self._request("GET", f"/payments/{provider_payment_id}")
        return ProviderPayment(status=d.get("status", "created"), amount=Decimal(d.get("amount", 0)) / 100, method=d.get("method"), raw={"id": d.get("id"), "status": d.get("status")})

    def refund(self, provider_payment_id: str, amount: Decimal, refund_ref: str) -> ProviderRefund:
        d = self._request("POST", f"/payments/{provider_payment_id}/refund", json={"amount": paise(amount), "receipt": refund_ref, "speed": "normal"})
        return ProviderRefund(d["id"], d.get("status", "pending"), raw={"id": d["id"], "status": d.get("status")})

    def fetch_refund(self, provider_refund_id: str) -> ProviderRefund:
        d = self._request("GET", f"/refunds/{provider_refund_id}")
        return ProviderRefund(d["id"], d.get("status", "pending"), raw={"id": d["id"], "status": d.get("status")})

    def verify_webhook(self, body: bytes, signature_header: str | None) -> bool:
        if not settings.razorpay_webhook_secret:
            return False
        return constant_time_equals(hmac_sha256_hex(settings.razorpay_webhook_secret, body), signature_header or "")

    def parse_webhook(self, body: bytes) -> WebhookEvent:
        data = json.loads(body)
        event = data.get("event", "")
        payload = data.get("payload", {})
        pay = payload.get("payment", {}).get("entity", {})
        ref = payload.get("refund", {}).get("entity", {})
        event_id = data.get("id") or f"{event}:{pay.get('id') or ref.get('id')}"
        return WebhookEvent(event_id=event_id, event_type=event, provider_order_id=pay.get("order_id"), provider_payment_id=pay.get("id") or ref.get("payment_id"),
                            provider_refund_id=ref.get("id"), failure_reason=pay.get("error_description"), payload={"event": event, "entity_id": pay.get("id") or ref.get("id")})
