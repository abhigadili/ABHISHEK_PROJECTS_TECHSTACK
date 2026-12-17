from __future__ import annotations

import pytest
from sqlalchemy import select

from app.models.hotel import Hotel
from scripts.create_admin import upsert_user
from tests.conftest import PASSWORD, future_date, login

API = "/api/v1/hotels"


def _contact(email="c@test.dev"):
    return {"name": "Test Customer", "email": email, "phone": "9876543210"}


def _guests(n=2):
    return [{"full_name": f"Guest Person{'abcdefgh'[i]}", "age": 30 - i, "gender": "M" if i % 2 else "F"} for i in range(n)]


def _pick(client, city="Goa", days=7, nights=2, rooms=1, adults=2, refundable=True, hotel_id=None):
    ci, co = future_date(days), future_date(days + nights)
    if hotel_id is None:
        res = client.get(f"{API}/search", params={"city": city, "check_in": ci, "check_out": co, "rooms": rooms, "adults": adults}).json()
        hotel_id = next(h["id"] for h in res["results"] if not h["sold_out"])
    detail = client.get(f"{API}/{hotel_id}", params={"check_in": ci, "check_out": co, "rooms": rooms, "adults": adults}).json()
    room = next(r for r in detail["rooms"] if r["refundable"] == refundable and not r["sold_out"] and r["fits_party"])
    return hotel_id, room, ci, co


def _reserve(client, headers, hotel_id, room_id, ci, co, rooms=1, adults=2, children=0, **extra):
    return client.post(f"{API}/reservations", headers=headers, json={"hotel_id": hotel_id, "room_id": room_id, "check_in": ci, "check_out": co, "rooms": rooms, "adults": adults, "children": children, **extra})


def _book(client, headers, reservation_id, guests=None, **extra):
    return client.post(f"{API}/bookings", headers=headers, json={"reservation_id": reservation_id, "contact": _contact(), "guests": guests or _guests(), **extra})


def _full_booking(client, customer, pay, days=7, nights=2, rooms=1, adults=2, hotel_id=None, city="Goa"):
    hid, room, ci, co = _pick(client, city=city, days=days, nights=nights, rooms=rooms, adults=adults, hotel_id=hotel_id)
    res = _reserve(client, customer["headers"], hid, room["id"], ci, co, rooms=rooms, adults=adults)
    assert res.status_code == 201, res.text
    book = _book(client, customer["headers"], res.json()["id"], _guests(adults))
    assert book.status_code == 201, book.text
    booking = book.json()
    order = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [booking["id"]]})
    assert order.status_code == 201, order.text
    _, verified = pay(customer["headers"], order.json()["id"])
    assert verified.status_code == 200, verified.text
    return client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()


# ---------------------------------------------------------------- catalogue
def test_destinations(client):
    data = client.get(f"{API}/destinations").json()
    assert len(data) >= 10 and {"city", "hotel_count", "from_price"} <= set(data[0])
    assert [d["city"] for d in client.get(f"{API}/destinations", params={"q": "Goa"}).json()] == ["Goa"]


def test_search_requires_both_dates_and_valid_range(client):
    assert client.get(f"{API}/search", params={"city": "Goa", "check_in": future_date(5)}).status_code == 400
    assert client.get(f"{API}/search", params={"city": "Goa", "check_in": future_date(5), "check_out": future_date(4)}).status_code == 400
    assert client.get(f"{API}/search", params={"city": "Goa", "check_in": "2020-01-01", "check_out": "2020-01-03"}).status_code == 400


def test_search_without_dates_returns_list_prices(client):
    data = client.get(f"{API}/search", params={"city": "Jaipur"}).json()
    assert data["total"] >= 1 and all(h["city"] == "Jaipur" and h["from_price"] for h in data["results"])
    assert "SIMULATED" in data["disclaimer"] and data["inventory_source"]


def test_search_filters(client):
    base = {"city": "Goa", "check_in": future_date(9), "check_out": future_date(11)}
    everything = client.get(f"{API}/search", params=base).json()
    assert everything["total"] >= 2
    stars = client.get(f"{API}/search", params={**base, "stars": [5]}).json()
    assert all(h["star_rating"] == 5 for h in stars["results"])
    rating = client.get(f"{API}/search", params={**base, "min_rating": 4.5}).json()
    assert all(h["avg_rating"] >= 4.5 for h in rating["results"])
    pool = client.get(f"{API}/search", params={**base, "amenities": ["POOL"]}).json()
    assert all("Swimming pool" in h["amenities"] for h in pool["results"])
    both = client.get(f"{API}/search", params={**base, "amenities": ["POOL", "SPA"]}).json()
    assert all({"Swimming pool", "Spa"} <= set(h["amenities"]) for h in both["results"])
    resorts = client.get(f"{API}/search", params={**base, "property_type": "RESORT"}).json()
    assert all(h["property_type"] == "RESORT" for h in resorts["results"])
    free = client.get(f"{API}/search", params={**base, "free_cancellation": True}).json()
    assert all(h["free_cancellation"] for h in free["results"])
    cap = sorted(h["from_price"] for h in everything["results"])[0]
    cheap = client.get(f"{API}/search", params={**base, "max_price": cap}).json()
    assert cheap["total"] >= 1 and all(h["from_price"] <= cap for h in cheap["results"])
    assert client.get(f"{API}/search", params={"city": "Atlantis"}).json()["total"] == 0


def test_search_sorts(client):
    base = {"city": "Goa", "check_in": future_date(9), "check_out": future_date(11)}
    low = [h["from_price"] for h in client.get(f"{API}/search", params={**base, "sort": "price_low"}).json()["results"] if not h["sold_out"]]
    high = [h["from_price"] for h in client.get(f"{API}/search", params={**base, "sort": "price_high"}).json()["results"] if not h["sold_out"]]
    assert low == sorted(low) and high == sorted(high, reverse=True)
    rating = [h["avg_rating"] for h in client.get(f"{API}/search", params={**base, "sort": "rating"}).json()["results"]]
    assert rating == sorted(rating, reverse=True)
    stars = [h["star_rating"] for h in client.get(f"{API}/search", params={**base, "sort": "stars"}).json()["results"]]
    assert stars == sorted(stars, reverse=True)
    dist = [h["distance_from_center_km"] for h in client.get(f"{API}/search", params={**base, "sort": "distance"}).json()["results"]]
    assert dist == sorted(dist)


def test_search_pagination(client):
    p1 = client.get(f"{API}/search", params={"city": "Goa", "page_size": 2}).json()
    assert len(p1["results"]) == 2 and p1["pages"] == (p1["total"] + 1) // 2
    p2 = client.get(f"{API}/search", params={"city": "Goa", "page_size": 2, "page": 2}).json()
    assert {h["id"] for h in p1["results"]}.isdisjoint({h["id"] for h in p2["results"]})


def test_detail_and_availability(client):
    hid, room, ci, co = _pick(client)
    d = client.get(f"{API}/{hid}", params={"check_in": ci, "check_out": co}).json()
    assert d["images"] and d["amenities"] and d["rooms"] and d["cancellation_rules"] and d["reviews"]["distribution"]
    assert d["images"][0]["url"].startswith("http") and "/media/hotels/" in d["images"][0]["url"]
    priced = next(r for r in d["rooms"] if r["id"] == room["id"])
    assert len(priced["price_lines"]) == 2 and len(priced["nightly_rates"]) == 2
    assert abs(sum(l["total"] for l in priced["price_lines"]) - priced["total_price"]) < 0.02
    av = client.get(f"{API}/{hid}/availability", params={"check_in": ci, "check_out": co, "rooms": 1, "adults": 2}).json()
    assert av["nights"] == 2 and {o["id"] for o in av["options"]} >= {room["id"]}
    saver = next(r for r in d["rooms"] if not r["refundable"])
    assert saver["cancellation_summary"] and "non-refundable" in saver["cancellation_summary"].lower()
    assert client.get(f"{API}/99999999").status_code == 404
    assert client.get(f"{API}/{hid}/availability", params={"check_in": co, "check_out": ci}).status_code == 400


def test_party_larger_than_room_is_rejected(client, customer):
    hid, room, ci, co = _pick(client)
    r = _reserve(client, customer["headers"], hid, room["id"], ci, co, adults=room["max_adults"] + 1)
    assert r.status_code == 400 and r.json()["code"] == "guests_exceed_capacity"


# ---------------------------------------------------------------- reservation -> booking -> payment
def test_reserve_requires_login(client):
    hid, room, ci, co = _pick(client)
    assert _reserve(client, {}, hid, room["id"], ci, co).status_code == 401


def test_full_flow_reserve_book_order_pay_confirm(client, customer, pay):
    hid, room, ci, co = _pick(client, days=12, nights=3)
    key = f"idem-{customer['email']}"
    res = _reserve(client, customer["headers"], hid, room["id"], ci, co, idempotency_key=key)
    assert res.status_code == 201
    r = res.json()
    assert r["category"] == "HOTEL" and r["seconds_left"] > 0 and len(r["quote"]["lines"]) == 3 and r["selection"]["nights"] == 3
    assert _reserve(client, customer["headers"], hid, room["id"], ci, co, idempotency_key=key).json()["id"] == r["id"]
    assert _reserve(client, customer["headers"], hid, room["id"], future_date(13), future_date(15), idempotency_key=key).status_code == 409
    book = _book(client, customer["headers"], r["id"], special_requests="High floor please")
    assert book.status_code == 201, book.text
    b = book.json()
    assert b["status"] == "INITIATED" and b["booking_ref"].startswith("HT") and abs(b["total_amount"] - r["quote"]["total"]) < 0.01
    assert b["details"]["check_in_status"] == "NOT_CHECKED_IN" and b["details"]["special_requests"] == "High floor please"
    assert _book(client, customer["headers"], r["id"]).status_code == 409
    order = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [b["id"]]}).json()
    pid, verified = pay(customer["headers"], order["id"])
    assert verified.status_code == 200 and verified.json()["booking_statuses"][str(b["id"])] == "CONFIRMED"
    final = client.get(f"{API}/bookings/{b['id']}", headers=customer["headers"]).json()
    assert final["status"] == "CONFIRMED" and final["ticket_available"] and final["can_cancel"]
    pdf = client.get(f"/api/v1/bookings/{b['id']}/ticket", headers=customer["headers"])
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF")


def test_booking_validation(client, customer):
    hid, room, ci, co = _pick(client, days=14)
    r = _reserve(client, customer["headers"], hid, room["id"], ci, co).json()
    assert _book(client, customer["headers"], r["id"], _guests(1)).status_code == 400
    kids = [{"full_name": "Little Onea", "age": 5, "gender": "M"}, {"full_name": "Little Twob", "age": 7, "gender": "F"}]
    assert _book(client, customer["headers"], r["id"], kids).status_code == 400
    email = f"o{customer['email']}"
    assert client.post("/api/v1/auth/register", json={"email": email, "password": PASSWORD, "full_name": "Other User", "phone": "9876543210"}).status_code == 201
    assert _book(client, login(client, email), r["id"]).status_code == 404


def test_released_reservation_cannot_be_booked(client, customer):
    hid, room, ci, co = _pick(client, days=16)
    r = _reserve(client, customer["headers"], hid, room["id"], ci, co).json()
    assert client.delete(f"/api/v1/reservations/{r['id']}", headers=customer["headers"]).status_code == 200
    assert _book(client, customer["headers"], r["id"]).status_code in (409, 410)


def test_failed_payment_releases_rooms(client, customer, pay):
    hid, room, ci, co = _pick(client, days=18)
    r = _reserve(client, customer["headers"], hid, room["id"], ci, co).json()
    b = _book(client, customer["headers"], r["id"]).json()
    order = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [b["id"]]}).json()
    pay(customer["headers"], order["id"], "failure")
    assert client.get(f"{API}/bookings/{b['id']}", headers=customer["headers"]).json()["status"] == "FAILED"


# ---------------------------------------------------------------- staff
def test_check_in_out_permissions_and_state_machine(client, make_user, pay, support_headers, admin_headers):
    cust = make_user()
    booking = _full_booking(client, cust, pay, days=0, nights=1)
    url = f"{API}/bookings/{booking['id']}"
    assert client.post(f"{url}/check-in", headers=cust["headers"]).status_code == 403
    assert client.post(f"{url}/check-in").status_code == 401
    assert client.post(f"{url}/check-out", headers=support_headers).status_code == 409
    ok = client.post(f"{url}/check-in", headers=support_headers)
    assert ok.status_code == 200 and ok.json()["check_in_status"] == "CHECKED_IN" and ok.json()["checked_in_at"]
    assert client.post(f"{url}/check-in", headers=admin_headers).status_code == 409
    assert client.get(f"/api/v1/bookings/{booking['id']}", headers=cust["headers"]).json()["details"]["check_in_status"] == "CHECKED_IN"
    out = client.post(f"{url}/check-out", headers=admin_headers)
    assert out.status_code == 200 and out.json()["check_in_status"] == "CHECKED_OUT"
    quote = client.get("/api/v1/cancellations/quote", params={"booking_id": booking["id"]}, headers=cust["headers"]).json()
    assert quote["eligible"] is False


def test_check_in_before_arrival_date_is_refused(client, make_user, pay, support_headers):
    booking = _full_booking(client, make_user(), pay, days=9, nights=1)
    r = client.post(f"{API}/bookings/{booking['id']}/check-in", headers=support_headers)
    assert r.status_code == 409 and r.json()["code"] == "too_early"


def test_unpaid_booking_cannot_be_checked_in(client, customer, support_headers):
    hid, room, ci, co = _pick(client, days=0, nights=1)
    r = _reserve(client, customer["headers"], hid, room["id"], ci, co).json()
    b = _book(client, customer["headers"], r["id"]).json()
    assert client.post(f"{API}/bookings/{b['id']}/check-in", headers=support_headers).status_code == 409


@pytest.fixture()
def manager(client, db):
    """A hotel manager who owns exactly one hotel."""
    user, _ = upsert_user(db, "hotelmanager@test.dev", "Hotel Manager", PASSWORD, ["HOTEL_MANAGER"])
    owned = db.scalars(select(Hotel).where(Hotel.city == "Goa").order_by(Hotel.id)).all()
    for h in db.scalars(select(Hotel).where(Hotel.owner_id == user.id)):
        h.owner_id = None
    owned[0].owner_id = user.id
    db.commit()
    return {"headers": login(client, "hotelmanager@test.dev"), "own": owned[0].id, "other": owned[1].id}


def test_hotel_manager_scoping(client, make_user, pay, manager):
    mine = _full_booking(client, make_user(), pay, days=9, nights=1, hotel_id=manager["own"])
    theirs = _full_booking(client, make_user(), pay, days=9, nights=1, hotel_id=manager["other"])
    assert client.get(f"/api/v1/bookings/{mine['id']}", headers=manager["headers"]).status_code == 200
    assert client.get(f"/api/v1/bookings/{theirs['id']}", headers=manager["headers"]).status_code == 404
    assert client.get(f"{API}/bookings/{theirs['id']}", headers=manager["headers"]).status_code == 404
    assert client.post(f"{API}/bookings/{theirs['id']}/check-in", headers=manager["headers"]).status_code == 404
    assert client.post(f"{API}/bookings/{mine['id']}/check-in", headers=manager["headers"]).status_code == 409  # own hotel: reaches the state check


def test_hotel_manager_can_check_in_own_guest(client, make_user, pay, manager):
    booking = _full_booking(client, make_user(), pay, days=0, nights=1, hotel_id=manager["own"])
    assert client.post(f"{API}/bookings/{booking['id']}/check-in", headers=manager["headers"]).status_code == 200


# ---------------------------------------------------------------- cancellation
def test_cancel_quote_and_full_cancel_in_free_window(client, customer, pay):
    booking = _full_booking(client, customer, pay, days=10, nights=2)
    q = client.get("/api/v1/cancellations/quote", params={"booking_id": booking["id"]}, headers=customer["headers"]).json()
    assert q["eligible"] and q["charge_amount"] == 0 and q["refund_amount"] > 0 and q["category"] == "HOTEL"
    assert q["refund_amount"] == pytest.approx(q["gross_amount"] - booking["fee_amount"], abs=0.01)
    done = client.post("/api/v1/cancellations", headers=customer["headers"], json={"booking_id": booking["id"], "reason": "plans changed"})
    assert done.status_code == 201, done.text
    after = client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()
    assert after["status"] in ("REFUND_PENDING", "REFUNDED", "CANCELLED") and after["details"]["rooms_active"] == 0
    assert client.post("/api/v1/cancellations", headers=customer["headers"], json={"booking_id": booking["id"]}).status_code == 409


def test_partial_room_cancellation(client, customer, pay):
    booking = _full_booking(client, customer, pay, days=11, nights=2, rooms=2, adults=4)
    assert booking["details"]["rooms_booked"] == 2
    q = client.get("/api/v1/cancellations/quote", params={"booking_id": booking["id"], "rooms_to_cancel": 1}, headers=customer["headers"]).json()
    assert q["is_partial"] and q["eligible"] and q["gross_amount"] == pytest.approx(booking["total_amount"] / 2, abs=0.02)
    assert client.get("/api/v1/cancellations/quote", params={"booking_id": booking["id"], "rooms_to_cancel": 3}, headers=customer["headers"]).status_code == 400
    done = client.post("/api/v1/cancellations", headers=customer["headers"], json={"booking_id": booking["id"], "rooms_to_cancel": 1})
    assert done.status_code == 201 and done.json()["is_partial"]
    after = client.get(f"/api/v1/bookings/{booking['id']}", headers=customer["headers"]).json()
    assert after["details"]["rooms_active"] == 1 and after["status"] in ("REFUND_PENDING", "PARTIALLY_REFUNDED", "PARTIALLY_CANCELLED")
    assert sum(1 for p in after["passengers"] if p["status"] == "CANCELLED") == 2
    rest = client.post("/api/v1/cancellations", headers=customer["headers"], json={"booking_id": booking["id"]})
    assert rest.status_code == 201 and not rest.json()["is_partial"]


def test_non_refundable_rate_gets_no_refund(client, customer, pay):
    hid, room, ci, co = _pick(client, days=20, nights=2, refundable=False)
    res = _reserve(client, customer["headers"], hid, room["id"], ci, co).json()
    b = _book(client, customer["headers"], res["id"]).json()
    order = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [b["id"]]}).json()
    pay(customer["headers"], order["id"])
    q = client.get("/api/v1/cancellations/quote", params={"booking_id": b["id"]}, headers=customer["headers"]).json()
    assert q["refund_amount"] == 0 and q["policy_name"] == "Hotel Non-Refundable"
    done = client.post("/api/v1/cancellations", headers=customer["headers"], json={"booking_id": b["id"]})
    assert done.status_code == 201 and done.json()["refund_id"] is None


def test_stranger_cannot_cancel(client, customer, make_user, pay):
    booking = _full_booking(client, customer, pay, days=10, nights=1)
    assert client.post("/api/v1/cancellations", headers=make_user()["headers"], json={"booking_id": booking["id"]}).status_code == 404
