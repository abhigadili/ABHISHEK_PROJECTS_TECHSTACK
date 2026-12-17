from __future__ import annotations

from app.core.config import settings
from app.integrations.payments.base import PaymentProvider

_override: PaymentProvider | None = None
_mock = None


def get_payment_provider() -> PaymentProvider:
    """Provider selected by PAYMENT_MODE (mock | razorpay | stripe). Tests inject their own with set_payment_provider()."""
    global _mock
    if _override is not None:
        return _override
    if settings.payment_mode == "razorpay":
        from app.integrations.payments.razorpay_provider import RazorpayProvider

        return RazorpayProvider()
    if settings.payment_mode == "stripe":
        from app.integrations.payments.stripe_provider import StripeProvider

        return StripeProvider()
    if _mock is None:
        from app.integrations.payments.mock_provider import MockPaymentProvider

        _mock = MockPaymentProvider()
    return _mock


def set_payment_provider(provider: PaymentProvider | None) -> None:
    global _override
    _override = provider
