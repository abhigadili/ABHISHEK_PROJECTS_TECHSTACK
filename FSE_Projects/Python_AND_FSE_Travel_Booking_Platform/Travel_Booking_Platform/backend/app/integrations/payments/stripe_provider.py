"""Optional Stripe provider (PaymentIntents) using httpx. Enable with PAYMENT_MODE=stripe and STRIPE_SECRET_KEY.

This integration is an abstraction-level implementation: it has NOT been run against Stripe (no credentials were available).
"""
from __future__ import annotations

import json
import time
from decimal import Decimal

import httpx

from app.core.config import settings
from app.core.exceptions import ProviderError
from app.core.security import constant_time_equals, hmac_sha256_hex
from app.integrations.payments.base import ProviderOrder, ProviderPayment, ProviderRefund, WebhookEvent, paise

API = "https://api.stripe.com/v1"


class StripeProvider:
    name = "stripe"
    is_simulated = False

    def __init__(self, client: httpx.Client | None = None) -> None:
        self._client = client or httpx.Client(timeout=20)

    def _request(self, method: str, path: str, data: dict | None = None, idem: str | None = None) -> dict:
        headers = {"Idempotency-Key": idem} if idem else {}
        try:
            r = self._client.request(method, f"{API}{path}", data=data, headers=headers, auth=(settings.stripe_secret_key, ""))
        except httpx.HTTPError as exc:
            raise ProviderError("The payment gateway is unreachable. Please try again.", code="gateway_unreachable") from exc
        if r.status_code >= 400:
            raise ProviderError(r.json().get("error", {}).get("message", "Payment gateway error"), code="gateway_error")
        return r.json()

    def create_order(self, payment_ref: str, amount: Decimal, currency: str, idempotency_key: str) -> ProviderOrder:
        d = self._request("POST", "/payment_intents", {"amount": paise(amount), "currency": currency.lower(), "metadata[payment_ref]": payment_ref, "automatic_payment_methods[enabled]": "true"}, idempotency_key)
        return ProviderOrder(provider_order_id=d["id"], client_params={"mode": "stripe", "client_secret": d["client_secret"], "payment_intent_id": d["id"]})

    def verify_payment(self, provider_order_id: str, provider_payment_id: str, signature: str, expected_amount: Decimal) -> bool:
        d = self._request("GET", f"/payment_intents/{provider_order_id}")  # Stripe has no client signature: the server asks Stripe itself
        return d.get("status") == "succeeded" and d.get("amount_received") == paise(expected_amount)

    def fetch_payment(self, provider_payment_id: str) -> ProviderPayment:
        d = self._request("GET", f"/payment_intents/{provider_payment_id}")
        return ProviderPayment(status="captured" if d.get("status") == "succeeded" else d.get("status", "created"), amount=Decimal(d.get("amount_received", 0)) / 100, raw={"id": d.get("id")})

    def refund(self, provider_payment_id: str, amount: Decimal, refund_ref: str) -> ProviderRefund:
        d = self._request("POST", "/refunds", {"payment_intent": provider_payment_id, "amount": paise(amount), "metadata[refund_ref]": refund_ref}, refund_ref)
        return ProviderRefund(d["id"], {"succeeded": "processed", "pending": "pending", "failed": "failed"}.get(d.get("status"), "pending"))

    def fetch_refund(self, provider_refund_id: str) -> ProviderRefund:
        d = self._request("GET", f"/refunds/{provider_refund_id}")
        return ProviderRefund(d["id"], {"succeeded": "processed", "pending": "pending", "failed": "failed"}.get(d.get("status"), "pending"))

    def verify_webhook(self, body: bytes, signature_header: str | None) -> bool:
        if not settings.stripe_webhook_secret or not signature_header:
            return False
        parts = dict(p.split("=", 1) for p in signature_header.split(",") if "=" in p)
        if abs(time.time() - int(parts.get("t", "0") or 0)) > 300:
            return False
        expected = hmac_sha256_hex(settings.stripe_webhook_secret, parts.get("t", "").encode() + b"." + body)
        return constant_time_equals(expected, parts.get("v1", ""))

    def parse_webhook(self, body: bytes) -> WebhookEvent:
        data = json.loads(body)
        obj = data.get("data", {}).get("object", {})
        mapping = {"payment_intent.succeeded": "payment.captured", "payment_intent.payment_failed": "payment.failed", "charge.refunded": "refund.processed"}
        return WebhookEvent(event_id=data["id"], event_type=mapping.get(data.get("type", ""), data.get("type", "")), provider_order_id=obj.get("id") if obj.get("object") == "payment_intent" else obj.get("payment_intent"),
                            provider_payment_id=obj.get("id"), payload={"type": data.get("type")})
