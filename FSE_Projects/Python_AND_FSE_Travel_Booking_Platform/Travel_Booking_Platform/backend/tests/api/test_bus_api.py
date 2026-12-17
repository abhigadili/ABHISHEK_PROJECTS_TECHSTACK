import pytest
from sqlalchemy import func, select

from app.models.bus import BusRoute, BusSchedule
from tests.conftest import future_date

BASE = "/api/v1/buses"
CONTACT = {"name": "Test Customer", "email": "c@test.dev", "phone": "9876543210"}


@pytest.fixture(scope="module")
def route(app):
    from app.database.session import SessionLocal

    with SessionLocal() as db:
        r = db.execute(select(BusRoute.source_city, BusRoute.destination_city, func.count(BusSchedule.id)).join(BusSchedule, BusSchedule.route_id == BusRoute.id)
                       .group_by(BusRoute.id).having(func.count(BusSchedule.id) >= 3).limit(1)).first()
        return {"from": r[0], "to": r[1]}


def search(client, route, day, **extra):
    r = client.get(f"{BASE}/search", params={"from": route["from"], "to": route["to"], "date": day, **extra})
    assert r.status_code == 200, r.text
    return r.json()


def prepare(client, route, days):
    day = future_date(days)
    res = search(client, route, day)["results"][0]
    seatmap = client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()
    return day, res, seatmap


def reserve(client, headers, day, res, seat_ids):
    return client.post(f"{BASE}/reservations", headers=headers, json={"schedule_id": res["schedule_id"], "journey_date": day, "boarding_point_id": res["boarding_points"][0]["id"],
                                                                   "dropping_point_id": res["dropping_points"][0]["id"], "seat_ids": seat_ids})


def free_seats(seatmap, n, ladies=False):
    return [s for s in seatmap["seats"] if s["status"] == "AVAILABLE" and s["ladies_only"] == ladies][:n]


def book(client, headers, reservation_id, genders=("F", "M")):
    pax = [{"full_name": f"Rider {chr(65 + i)}", "age": 30 + i, "gender": g} for i, g in enumerate(genders)]
    return client.post(f"{BASE}/bookings", headers=headers, json={"reservation_id": reservation_id, "contact": CONTACT, "passengers": pax})


def test_cities_points_operators(client, route):
    cities = client.get(f"{BASE}/cities", params={"q": route["from"][:3]}).json()
    assert any(c["city"] == route["from"] and c["points"] >= 2 for c in cities)
    pts = client.get(f"{BASE}/points", params={"city": route["from"].lower()}).json()
    assert len(pts) >= 2 and all(p["city"] == route["from"] for p in pts)
    ops = client.get(f"{BASE}/operators").json()
    assert len(ops) >= 10 and all("avg_rating" in o for o in ops)


def test_search_results_shape_and_disclaimer(client, route):
    data = search(client, route, future_date(5))
    assert data["count"] >= 3 and data["inventory_source"] == "SIMULATED_LOCAL_INVENTORY" and "SIMULATED" in data["disclaimer"]
    r = data["results"][0]
    assert r["boarding_points"] and r["dropping_points"] and r["available_seats"] <= r["total_seats"] and r["fare_from"] > 0


def test_search_sorts_and_filters(client, route):
    day = future_date(5)
    by_price = [r["fare_from"] for r in search(client, route, day, sort="price")["results"]]
    assert by_price == sorted(by_price)
    by_dur = [r["duration_minutes"] for r in search(client, route, day, sort="duration")["results"]]
    assert by_dur == sorted(by_dur)
    by_dep = [r["departure_at"] for r in search(client, route, day)["results"]]
    assert by_dep == sorted(by_dep)
    ratings = [r["operator"]["avg_rating"] for r in search(client, route, day, sort="rating")["results"]]
    assert ratings == sorted(ratings, reverse=True)
    allr = search(client, route, day)["results"]
    layout = allr[0]["layout"]
    assert all(r["layout"] == layout for r in search(client, route, day, bus_type=layout)["results"])
    cap = sorted(r["fare_from"] for r in allr)[0]
    capped = search(client, route, day, max_price=cap)["results"]
    assert capped and all(r["fare_from"] <= cap for r in capped)
    assert all(r["is_ac"] for r in search(client, route, day, ac="true")["results"])
    op = allr[0]["operator"]["id"]
    assert all(r["operator"]["id"] == op for r in search(client, route, day, operator_id=op)["results"])
    assert search(client, route, day, amenities=["NO_SUCH_AMENITY"])["count"] == 0
    late = search(client, route, day, departure_after="23:59")["results"]
    assert all(r["departure_at"][11:16] >= "23:59" for r in late)


def test_search_validation_errors(client, route):
    assert client.get(f"{BASE}/search", params={"from": route["from"], "to": route["from"], "date": future_date(3)}).status_code == 400
    assert client.get(f"{BASE}/search", params={"from": route["from"], "to": route["to"], "date": "2001-01-01"}).status_code == 400
    assert client.get(f"{BASE}/search", params={"from": route["from"], "to": route["to"]}).status_code == 422


def test_seat_map_and_details(client, route):
    day, res, sm = prepare(client, route, 6)
    assert sm["total_seats"] == res["total_seats"] and sm["available_seats"] <= sm["total_seats"]
    assert any(s["ladies_only"] for s in sm["seats"]) and all(s["fare"] > 0 for s in sm["seats"])
    assert sm["boarding_points"] and sm["dropping_points"]
    d = client.get(f"{BASE}/schedules/{res['schedule_id']}").json()
    assert d["registration_number"] and d["boarding_points"]
    assert client.get(f"{BASE}/schedules/99999999").status_code == 404


def test_full_flow_reserve_book_order_pay_confirm_ticket(client, customer, route, pay):
    h = customer["headers"]
    day, res, sm = prepare(client, route, 8)
    seats = free_seats(sm, 2)
    r = reserve(client, h, day, res, [s["id"] for s in seats])
    assert r.status_code == 201, r.text
    rv = r.json()
    assert rv["category"] == "BUS" and rv["seconds_left"] > 0 and abs(rv["quote"]["total"] - sum(s["fare"] for s in seats)) < 0.05
    held = client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]
    assert {s["status"] for s in held if s["id"] in {x["id"] for x in seats}} == {"HELD"}
    b = book(client, h, rv["id"])
    assert b.status_code == 201, b.text
    booking = b.json()
    assert booking["status"] == "INITIATED" and booking["details"]["boarding_point"]["name"] and len(booking["passengers"]) == 2
    assert client.get(f"{BASE}/bookings/{booking['id']}", headers=h).json()["id"] == booking["id"]
    assert client.get(f"/api/v1/bookings/{booking['id']}/ticket", headers=h).status_code == 409  # not paid yet
    order = client.post("/api/v1/orders", headers=h, json={"booking_ids": [booking["id"]]}).json()
    pid, v = pay(h, order["id"])
    assert v.status_code == 200 and v.json()["booking_statuses"][str(booking["id"])] == "CONFIRMED"
    final = client.get(f"/api/v1/bookings/{booking['id']}", headers=h).json()
    assert final["status"] == "CONFIRMED" and final["ticket_available"]
    sm2 = client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]
    assert {s["status"] for s in sm2 if s["id"] in {x["id"] for x in seats}} == {"BOOKED"}
    t = client.get(f"/api/v1/bookings/{booking['id']}/ticket", headers=h)
    assert t.status_code == 200 and t.headers["content-type"] == "application/pdf" and t.content.startswith(b"%PDF")


def test_conflicting_reserve_returns_409_and_other_user_cannot_read_booking(client, make_user, route):
    a, b = make_user(), make_user()
    day, res, sm = prepare(client, route, 9)
    seats = free_seats(sm, 2)
    assert reserve(client, a["headers"], day, res, [seats[0]["id"]]).status_code == 201
    r = reserve(client, b["headers"], day, res, [seats[0]["id"]])
    assert r.status_code == 409 and r.json()["code"] == "seat_unavailable"
    rv = reserve(client, a["headers"], day, res, [seats[1]["id"]]).json()
    bk = book(client, a["headers"], rv["id"], genders=("M",)).json()
    assert client.get(f"{BASE}/bookings/{bk['id']}", headers=b["headers"]).status_code == 404


def test_reservation_requires_auth_and_valid_points(client, customer, route):
    day, res, sm = prepare(client, route, 9)
    seat = free_seats(sm, 1)[0]["id"]
    assert client.post(f"{BASE}/reservations", json={"schedule_id": res["schedule_id"], "journey_date": day, "boarding_point_id": 1, "dropping_point_id": 2, "seat_ids": [seat]}).status_code == 401
    bad = client.post(f"{BASE}/reservations", headers=customer["headers"], json={"schedule_id": res["schedule_id"], "journey_date": day,
                                                                                  "boarding_point_id": res["dropping_points"][0]["id"], "dropping_point_id": res["boarding_points"][0]["id"], "seat_ids": [seat]})
    assert bad.status_code == 400 and bad.json()["code"] == "invalid_point"


def test_ladies_seat_rejects_male_passenger_and_allows_female(client, customer, route):
    h = customer["headers"]
    day, res, sm = prepare(client, route, 10)
    seat = free_seats(sm, 1, ladies=True)[0]
    rv = reserve(client, h, day, res, [seat["id"]]).json()
    bad = book(client, h, rv["id"], genders=("M",))
    assert bad.status_code == 422 and bad.json()["code"] == "ladies_seat"
    ok = book(client, h, rv["id"], genders=("F",))
    assert ok.status_code == 201, ok.text
    seats_now = client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]
    assert next(s for s in seats_now if s["id"] == seat["id"])["status"] == "HELD"


def test_booking_validation(client, customer, route):
    h = customer["headers"]
    day, res, sm = prepare(client, route, 11)
    rv = reserve(client, h, day, res, [s["id"] for s in free_seats(sm, 2)]).json()
    assert book(client, h, rv["id"], genders=("F",)).status_code == 400  # needs 2 passengers
    child = client.post(f"{BASE}/bookings", headers=h, json={"reservation_id": rv["id"], "contact": CONTACT,
                                                           "passengers": [{"full_name": "Kid One", "age": 3, "gender": "M"}, {"full_name": "Adult Two", "age": 30, "gender": "F"}]})
    assert child.status_code == 400 and child.json()["code"] == "invalid_passenger"
    assert client.post(f"{BASE}/bookings", headers=h, json={"reservation_id": 99999999, "contact": CONTACT, "passengers": [{"full_name": "Adult Two", "age": 30, "gender": "F"}]}).status_code == 404


def test_released_reservation_frees_seats(client, customer, route):
    h = customer["headers"]
    day, res, sm = prepare(client, route, 12)
    seat = free_seats(sm, 1)[0]
    rv = reserve(client, h, day, res, [seat["id"]]).json()
    assert client.delete(f"/api/v1/reservations/{rv['id']}", headers=h).status_code == 200
    again = client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]
    assert next(s for s in again if s["id"] == seat["id"])["status"] == "AVAILABLE"


def test_partial_cancel_frees_only_cancelled_seat(client, customer, route, pay):
    h = customer["headers"]
    day, res, sm = prepare(client, route, 14)
    seats = free_seats(sm, 2)
    rv = reserve(client, h, day, res, [s["id"] for s in seats]).json()
    booking = book(client, h, rv["id"]).json()
    order = client.post("/api/v1/orders", headers=h, json={"booking_ids": [booking["id"]]}).json()
    assert pay(h, order["id"])[1].status_code == 200
    first = booking["passengers"][0]
    q = client.get("/api/v1/cancellations/quote", headers=h, params={"booking_id": booking["id"], "passenger_ids": [first["id"]]}).json()
    assert q["eligible"] and q["is_partial"] and 0 < q["refund_amount"] < q["gross_amount"] and q["policy_name"]
    c = client.post("/api/v1/cancellations", headers=h, json={"booking_id": booking["id"], "passenger_ids": [first["id"]], "reason": "Change of plans"})
    assert c.status_code == 201, c.text
    assert c.json()["is_partial"] and c.json()["booking_status"] in ("PARTIALLY_CANCELLED", "REFUND_PENDING", "PARTIALLY_REFUNDED")
    after = {s["id"]: s["status"] for s in client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]}
    seat_by_label = {s["label"]: s["id"] for s in client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]}
    kept = next(p for p in booking["passengers"] if p["id"] != first["id"])["seat_label"]
    assert after[seat_by_label[first["seat_label"]]] == "AVAILABLE" and after[seat_by_label[kept]] == "BOOKED"
    again = client.post("/api/v1/cancellations", headers=h, json={"booking_id": booking["id"], "passenger_ids": [first["id"]]})
    assert again.status_code == 400
    last = client.post("/api/v1/cancellations", headers=h, json={"booking_id": booking["id"]})
    assert last.status_code == 201 and not last.json()["is_partial"]
    final = {s["id"]: s["status"] for s in client.get(f"{BASE}/schedules/{res['schedule_id']}/seats", params={"date": day}).json()["seats"]}
    assert all(final[s["id"]] == "AVAILABLE" for s in seats)
