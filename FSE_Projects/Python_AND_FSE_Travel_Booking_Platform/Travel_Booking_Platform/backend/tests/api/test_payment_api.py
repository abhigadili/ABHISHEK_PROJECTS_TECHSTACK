import json

from app.core.security import hmac_sha256_hex, mock_gateway_secret
from app.integrations.payments import set_payment_provider
from app.integrations.payments.mock_provider import MockPaymentProvider


def _order(client, headers, booking):
    return client.post("/api/v1/orders", headers=headers, json={"booking_ids": [booking["id"]]}).json()


def test_successful_payment_confirms_booking(client, paid_train_booking):
    b = client.get(f"/api/v1/bookings/{paid_train_booking['booking_id']}", headers=paid_train_booking["headers"]).json()
    assert b["status"] == "CONFIRMED" and b["simulated_payment"] is True
    assert all(p["status"] == "ACTIVE" for p in b["passengers"])


def test_initiate_reports_simulation(client, customer, train_booking):
    o = _order(client, customer["headers"], train_booking(customer["headers"], passengers=1))
    r = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()
    assert r["simulated"] is True and "SIMULATED" in r["notice"]


def test_duplicate_initiate_returns_same_open_payment(client, customer, train_booking):
    o = _order(client, customer["headers"], train_booking(customer["headers"], passengers=1))
    a = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()
    b = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()
    assert a["payment"]["id"] == b["payment"]["id"]


def test_tampered_signature_rejected_and_booking_stays_unconfirmed(client, customer, train_booking):
    booking = train_booking(customer["headers"], passengers=1)
    o = _order(client, customer["headers"], booking)
    pid = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()["payment"]["id"]
    r = client.post("/api/v1/payments/verify", headers=customer["headers"], json={"payment_id": pid, "provider_payment_id": "mock_pay_fake", "signature": "0" * 64})
    assert r.status_code == 400 and r.json()["code"] == "invalid_signature"
    assert client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()["status"] == "PAYMENT_PROCESSING"


def test_replayed_verify_is_idempotent(client, customer, train_booking, pay):
    o = _order(client, customer["headers"], train_booking(customer["headers"], passengers=1))
    pid, first = pay(customer["headers"], o["id"])
    gw = client.post(f"/api/v1/payments/{pid}/mock-gateway", headers=customer["headers"], json={"outcome": "success"})
    assert first.status_code == 200 and gw.status_code == 409  # gateway no longer open
    pay_row = client.get(f"/api/v1/payments/{pid}", headers=customer["headers"]).json()
    again = client.post("/api/v1/payments/verify", headers=customer["headers"], json={"payment_id": pid, "provider_payment_id": pay_row["provider_payment_id"],
                                                                                           "signature": MockPaymentProvider.sign(pay_row["provider_order_id"], pay_row["provider_payment_id"])})
    assert again.status_code == 200
    assert len([t for t in client.get(f"/api/v1/payments/{pid}/transactions", headers=customer["headers"]).json() if t["kind"] == "VERIFY" and t["status"] == "SUCCESS"]) == 1


def test_failed_payment_releases_inventory(client, customer, train_booking, pay):
    booking = train_booking(customer["headers"], passengers=1)
    o = _order(client, customer["headers"], booking)
    pay(customer["headers"], o["id"], "failure")
    assert client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()["status"] == "FAILED"
    assert client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).status_code == 409


def test_cannot_pay_twice(client, paid_train_booking):
    r = client.post("/api/v1/payments/initiate", headers=paid_train_booking["headers"], json={"order_id": paid_train_booking["order_id"]})
    assert r.status_code == 409


def test_other_user_cannot_touch_payment(client, make_user, paid_train_booking):
    other = make_user()
    assert client.get(f"/api/v1/payments/{paid_train_booking['payment_id']}", headers=other["headers"]).status_code == 404
    assert client.post("/api/v1/payments/failure", headers=other["headers"], json={"payment_id": paid_train_booking["payment_id"]}).status_code == 404


def test_history_lists_own_payments_only(client, paid_train_booking, make_user):
    assert client.get("/api/v1/payments", headers=paid_train_booking["headers"]).json()["total"] == 1
    assert client.get("/api/v1/payments", headers=make_user()["headers"]).json()["total"] == 0


def test_webhook_signature_and_dedupe(client, customer, train_booking):
    booking = train_booking(customer["headers"], passengers=1)
    o = _order(client, customer["headers"], booking)
    init = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()["payment"]
    body = json.dumps({"id": "evt-1", "event": "payment.captured", "order_id": init["provider_order_id"], "payment_id": "mock_pay_webhook"}).encode()
    assert client.post("/api/v1/payments/webhooks/mock", content=body, headers={"X-Mock-Signature": "bad"}).status_code == 400
    sig = hmac_sha256_hex(mock_gateway_secret(), body)
    ok = client.post("/api/v1/payments/webhooks/mock", content=body, headers={"X-Mock-Signature": sig})
    assert ok.status_code == 200 and ok.json()["status"] == "processed"
    assert client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()["status"] == "CONFIRMED"
    assert client.post("/api/v1/payments/webhooks/mock", content=body, headers={"X-Mock-Signature": sig}).json()["status"] == "duplicate"


def test_webhook_for_other_provider_rejected(client):
    assert client.post("/api/v1/payments/webhooks/razorpay", content=b"{}", headers={"X-Razorpay-Signature": "x"}).status_code == 400


def test_late_success_after_hold_lost_triggers_full_refund(client, customer, train_booking, pay, db):
    """Payment captured after the reservation expired and the seats were taken: booking fails, customer is refunded in full."""
    from sqlalchemy import text

    booking = train_booking(customer["headers"], passengers=1)
    o = _order(client, customer["headers"], booking)
    init = client.post("/api/v1/payments/initiate", headers=customer["headers"], json={"order_id": o["id"]}).json()["payment"]
    # simulate the hold being lost (expired and re-sold): seats go back to AVAILABLE
    db.execute(text("UPDATE train_seat_inventory SET status='AVAILABLE', reservation_id=NULL, held_until=NULL WHERE reservation_id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"b": booking["id"]})
    db.commit()
    gw = client.post(f"/api/v1/payments/{init['id']}/mock-gateway", headers=customer["headers"], json={"outcome": "success"}).json()
    r = client.post("/api/v1/payments/verify", headers=customer["headers"], json={"payment_id": init["id"], "provider_payment_id": gw["provider_payment_id"], "signature": gw["signature"]})
    assert r.status_code == 200
    assert client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()["status"] in ("FAILED", "REFUND_PENDING", "REFUNDED")
    refunds = client.get("/api/v1/refunds", headers=customer["headers"]).json()["items"]
    assert refunds and abs(refunds[0]["amount"] - o["total_amount"]) < 0.011
