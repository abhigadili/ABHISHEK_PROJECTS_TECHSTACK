from app.integrations.payments.mock_provider import MockPaymentProvider


def test_mock_refund_is_pending_until_provider_confirms():
    p = MockPaymentProvider()
    r = p.refund("pay_1", 10, "RFD-1")
    assert r.status == "pending"  # never reported successful on request
    assert p.fetch_refund(r.provider_refund_id).status == "processed"


def test_unknown_refund_fails():
    assert MockPaymentProvider().fetch_refund("bogus").status == "failed"
