from decimal import Decimal

from app.integrations.payments.mock_provider import MockPaymentProvider
from app.integrations.payments.razorpay_provider import RazorpayProvider
from app.core.config import settings
from app.core.security import hmac_sha256_hex


def test_mock_signature_roundtrip():
    p = MockPaymentProvider()
    sig = MockPaymentProvider.sign("order_1", "pay_1")
    assert p.verify_payment("order_1", "pay_1", sig, Decimal(1))
    assert not p.verify_payment("order_1", "pay_2", sig, Decimal(1))
    assert not p.verify_payment("order_1", "pay_1", "", Decimal(1))


def test_razorpay_signature_and_webhook(monkeypatch):
    monkeypatch.setattr(settings, "razorpay_key_secret", "secret_k")
    monkeypatch.setattr(settings, "razorpay_webhook_secret", "hook_k")
    p = RazorpayProvider()
    assert p.verify_payment("order_X", "pay_Y", hmac_sha256_hex("secret_k", "order_X|pay_Y"), Decimal(1))
    assert not p.verify_payment("order_X", "pay_Y", "bad", Decimal(1))
    body = b'{"event":"payment.captured","payload":{"payment":{"entity":{"id":"pay_Y","order_id":"order_X"}}}}'
    assert p.verify_webhook(body, hmac_sha256_hex("hook_k", body)) and not p.verify_webhook(body, "x")
    ev = p.parse_webhook(body)
    assert ev.event_type == "payment.captured" and ev.provider_order_id == "order_X"


def test_webhook_rejected_without_secret(monkeypatch):
    monkeypatch.setattr(settings, "razorpay_webhook_secret", "")
    assert not RazorpayProvider().verify_webhook(b"{}", "anything")
