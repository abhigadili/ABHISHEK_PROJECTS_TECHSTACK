from app.tasks import jobs


def test_full_cancel_then_scheduler_confirms_refund(client, paid_train_booking, db):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid})
    assert client.get(f"/api/v1/bookings/{bid}", headers=h).json()["status"] == "REFUND_PENDING"
    jobs.process_refunds()
    assert client.get(f"/api/v1/bookings/{bid}", headers=h).json()["status"] == "REFUNDED"
    refund = client.get("/api/v1/refunds", headers=h).json()["items"][0]
    assert refund["status"] == "SUCCESS" and refund["is_simulated"]
    payment = client.get(f"/api/v1/payments/{paid_train_booking['payment_id']}", headers=h).json()
    assert payment["refunded_amount"] == refund["amount"]


def test_cancelled_seats_return_to_inventory(client, paid_train_booking, db):
    from sqlalchemy import text

    bid = paid_train_booking["booking_id"]
    before = db.execute(text("SELECT COUNT(*) FROM train_seat_inventory WHERE status='BOOKED' AND reservation_id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"b": bid}).scalar()
    assert before > 0
    client.post("/api/v1/cancellations", headers=paid_train_booking["headers"], json={"booking_id": bid})
    db.rollback()
    after = db.execute(text("SELECT COUNT(*) FROM train_seat_inventory WHERE status='BOOKED' AND reservation_id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"b": bid}).scalar()
    assert after == 0


def test_refund_never_exceeds_payment(client, paid_train_booking):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid})
    refund = client.get("/api/v1/refunds", headers=h).json()["items"][0]
    payment = client.get(f"/api/v1/payments/{paid_train_booking['payment_id']}", headers=h).json()
    assert refund["amount"] <= payment["amount"]
