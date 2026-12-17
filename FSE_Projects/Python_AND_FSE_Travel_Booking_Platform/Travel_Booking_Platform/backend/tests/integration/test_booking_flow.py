from datetime import timedelta

from sqlalchemy import text

from app.models.booking import Booking
from app.services.reservation_service import ReservationService
from app.utils.datetime_utils import utcnow


def test_expired_hold_releases_seats_and_expires_booking(client, customer, train_booking, db):
    b = train_booking(customer["headers"], passengers=2)
    db.execute(text("UPDATE reservations SET expires_at=:t WHERE id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"t": utcnow() - timedelta(minutes=1), "b": b["id"]})
    db.commit()
    assert ReservationService(db).release_expired() >= 1
    assert client.get(f"/api/v1/bookings/{b['id']}", headers=customer["headers"]).json()["status"] == "EXPIRED"
    held = db.execute(text("SELECT COUNT(*) FROM train_seat_inventory WHERE reservation_id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"b": b["id"]}).scalar()
    assert held == 0


def test_expired_booking_cannot_be_ordered(client, customer, train_booking, db):
    b = train_booking(customer["headers"], passengers=1)
    db.execute(text("UPDATE reservations SET expires_at=:t WHERE id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"t": utcnow() - timedelta(minutes=1), "b": b["id"]})
    db.commit()
    r = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [b["id"]]})
    assert r.status_code == 410


def test_sibling_expiry_expires_whole_order(client, customer, train_booking, db):
    a = train_booking(customer["headers"], passengers=1, days=11)
    b = train_booking(customer["headers"], passengers=1, days=12)
    o = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [a["id"], b["id"]]}).json()
    db.execute(text("UPDATE reservations SET expires_at=:t WHERE id=(SELECT reservation_id FROM bookings WHERE id=:b)"), {"t": utcnow() - timedelta(minutes=1), "b": a["id"]})
    db.commit()
    ReservationService(db).release_expired()
    statuses = {client.get(f"/api/v1/bookings/{x['id']}", headers=customer["headers"]).json()["status"] for x in (a, b)}
    assert statuses == {"EXPIRED"}
    assert client.get(f"/api/v1/orders/{o['id']}", headers=customer["headers"]).json()["status"] == "EXPIRED"


def test_multi_booking_order_pays_once(client, customer, train_booking, pay):
    a = train_booking(customer["headers"], passengers=1, days=13)
    b = train_booking(customer["headers"], passengers=1, days=14)
    o = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [a["id"], b["id"]]}).json()
    assert abs(o["total_amount"] - (a["total_amount"] + b["total_amount"])) < 0.011
    pid, res = pay(customer["headers"], o["id"])
    assert res.json()["order_status"] == "CONFIRMED" and set(res.json()["booking_statuses"].values()) == {"CONFIRMED"}
