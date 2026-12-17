import re

import pytest

from tests.conftest import future_date

B = "/api/v1"
CONTACT = {"name": "Test Customer", "email": "c@test.dev", "phone": "9876543210"}


def find_flight(client, cabin="ECONOMY", origin="DEL", dest="BOM", **party):
    """First seeded flight with a departure in the next 2 weeks that operates and has seats."""
    for days in range(9, 24):
        d = future_date(days)
        r = client.get(f"{B}/flights/search", params={"from": origin, "to": dest, "date": d, "cabin": cabin, **party})
        assert r.status_code == 200, r.text
        if r.json()["results"]:
            return r.json()["results"][0], d
    pytest.fail("no seeded flight found")


def reserve(client, headers, flight, d, **kw):
    body = {"flight_id": flight["flight_id"], "flight_date": d, "cabin_class": "ECONOMY", "fare_type": "SAVER", "adults": 1, **kw}
    return client.post(f"{B}/flights/reservations", headers=headers, json=body)


def pax_list(adults=1, children=0, infants=0):
    out = [{"full_name": f"Adult {chr(65 + i)}", "age": 30 + i, "gender": "M" if i % 2 else "F"} for i in range(adults)]
    out += [{"full_name": f"Child {chr(65 + i)}", "age": 7, "gender": "F"} for i in range(children)]
    out += [{"full_name": f"Infant {chr(65 + i)}", "age": 1, "gender": "M"} for i in range(infants)]
    return out


def book(client, headers, reservation_id, passengers):
    return client.post(f"{B}/flights/bookings", headers=headers, json={"reservation_id": reservation_id, "contact": CONTACT, "passengers": passengers})


def seat_statuses(client, flight_id, d, cabin="ECONOMY"):
    sm = client.get(f"{B}/flights/{flight_id}/seats", params={"date": d, "cabin": cabin}).json()
    return {s["id"]: s["status"] for row in sm["rows"] for s in row["seats"]}


def test_airport_lookup(client):
    r = client.get(f"{B}/flights/airports", params={"q": "del"})
    assert r.status_code == 200 and r.json()[0]["iata"] == "DEL"
    assert len(client.get(f"{B}/flights/airports", params={"limit": 50}).json()) == 15
    assert client.get(f"{B}/flights/airports", params={"q": "zzzz"}).json() == []


def test_one_way_search_structure_and_sorting(client):
    flight, d = find_flight(client)
    r = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "sort": "price"}).json()
    assert r["trip_type"] == "ONE_WAY" and r["count"] == len(r["results"]) >= 1 and "SIMULATED" in r["disclaimer"]
    prices = [x["cheapest_fare"] for x in r["results"]]
    assert prices == sorted(prices)
    first = r["results"][0]
    assert first["origin"]["iata"] == "DEL" and first["destination"]["iata"] == "BOM"
    assert first["cabins"][0]["fares"][0]["fare_breakdown"]["total"] == first["cabins"][0]["fares"][0]["adult_fare"]
    durations = [x["duration_minutes"] for x in client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "sort": "duration"}).json()["results"]]
    assert durations == sorted(durations)


def test_round_trip_search(client):
    _, d = find_flight(client)
    back = future_date(30)
    r = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "return_date": back}).json()
    assert r["trip_type"] == "ROUND_TRIP" and r["count"] >= 1
    assert all(x["origin"]["iata"] == "BOM" and x["destination"]["iata"] == "DEL" for x in r["return_results"])


def test_search_filters(client):
    flight, d = find_flight(client)
    code = flight["airline"]["code"]
    only = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "airline": code}).json()["results"]
    assert only and all(x["airline"]["code"] == code for x in only)
    nonstop = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "stops": 0}).json()["results"]
    assert all(x["stops"] == 0 for x in nonstop)
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "max_price": 100}).json()["count"] == 0
    late = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "departure_after": "23:59"}).json()["results"]
    assert all(x["departure_at"][11:16] >= "23:59" for x in late)
    refundable = client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "refundable_only": True}).json()["results"]
    assert all(o["refundable"] for x in refundable for c in x["cabins"] for o in c["fares"])


def test_search_validation_errors(client):
    d = future_date(10)
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "DEL", "date": d}).status_code == 400
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "XXX", "date": d}).status_code == 404
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": future_date(-2)}).json()["code"] == "invalid_date"
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": future_date(900)}).json()["code"] == "invalid_date"
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "adults": 1, "infants": 2}).json()["code"] == "invalid_party"
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "adults": 9, "children": 1}).status_code == 400
    assert client.get(f"{B}/flights/search", params={"from": "DEL", "to": "BOM", "date": d, "return_date": future_date(2)}).json()["code"] == "invalid_date"


def test_detail_fares_and_seat_map(client):
    flight, d = find_flight(client)
    fid = flight["flight_id"]
    detail = client.get(f"{B}/flights/{fid}").json()
    assert detail["id"] == fid and "ECONOMY" in detail["cabins"]
    fares = client.get(f"{B}/flights/{fid}/fares", params={"date": d, "adults": 2, "infants": 1}).json()
    cabin = fares["flight"]["cabins"][0]
    assert {o["fare_type"] for o in cabin["fares"]} == {"SAVER", "FLEXI"}
    assert all(o["party_total"] > o["adult_fare"] * 2 for o in cabin["fares"])  # infant adds to the party total
    sm = client.get(f"{B}/flights/{fid}/seats", params={"date": d, "cabin": "ECONOMY"}).json()
    assert sm["rows"] and sm["aisle_after"] and set(sm["letters"]) >= {"A", "B"}
    assert client.get(f"{B}/flights/{fid}/seats", params={"date": d, "cabin": "ECONOMY"}).status_code == 200
    assert client.get(f"{B}/flights/999999").status_code == 404


def test_full_flow_reserve_book_order_pay_confirm(client, customer, pay):
    h = customer["headers"]
    flight, d = find_flight(client, adults=2, children=1, infants=1)
    res = reserve(client, h, flight, d, fare_type="FLEXI", adults=2, children=1, infants=1)
    assert res.status_code == 201, res.text
    rv = res.json()
    assert rv["status"] == "HELD" and rv["seconds_left"] > 0
    pax = pax_list(2, 1, 1)
    pax[0].update({"extra_baggage_kg": 5, "meal_preference": "VEG"})
    bk = book(client, h, rv["id"], pax)
    assert bk.status_code == 201, bk.text
    booking = bk.json()
    assert booking["status"] == "INITIATED" and booking["booking_ref"].startswith("FL")
    assert re.fullmatch(r"[A-Z0-9]{6}", booking["details"]["pnr"])
    tickets = [p["ticket_number"] for p in booking["passengers"]]
    assert len(set(tickets)) == 4 and all(re.fullmatch(r"[A-Z]{2}-\d{10}", t) for t in tickets)
    infant = next(p for p in booking["passengers"] if p["passenger_type"] == "INFANT")
    assert infant["seat_label"] == "Lap infant"
    assert sum(1 for p in booking["passengers"] if p["seat_label"] != "Lap infant") == 3
    assert booking["total_amount"] > rv["quote"]["total"]  # baggage + meal added at booking
    order = client.post(f"{B}/orders", headers=h, json={"booking_ids": [booking["id"]]})
    assert order.status_code == 201
    _, verified = pay(h, order.json()["id"])
    assert verified.status_code == 200 and verified.json()["order_status"] == "CONFIRMED"
    confirmed = client.get(f"{B}/flights/bookings/{booking['id']}", headers=h).json()
    assert confirmed["status"] == "CONFIRMED" and confirmed["ticket_available"]
    held_ids = {s["id"] for s in rv["quote"]["selection"]["seats"]} if "selection" in rv["quote"] else set()
    statuses = seat_statuses(client, flight["flight_id"], d)
    assert sum(1 for s in statuses.values() if s == "BOOKED") >= 3
    assert client.get(f"{B}/bookings/{booking['id']}/ticket", headers=h).headers["content-type"] == "application/pdf"
    assert held_ids == set() or all(statuses[i] == "BOOKED" for i in held_ids)


def test_duplicate_seat_reservation_conflicts(client, make_user):
    a, b = make_user(), make_user()
    flight, d = find_flight(client)
    sm = client.get(f"{B}/flights/{flight['flight_id']}/seats", params={"date": d, "cabin": "ECONOMY"}).json()
    seat = next(s for row in sm["rows"] for s in row["seats"] if s["status"] == "AVAILABLE")
    first = reserve(client, a["headers"], flight, d, seat_ids=[seat["id"]])
    assert first.status_code == 201, first.text
    second = reserve(client, b["headers"], flight, d, seat_ids=[seat["id"]])
    assert second.status_code == 409 and second.json()["code"] == "seat_unavailable"
    assert seat_statuses(client, flight["flight_id"], d)[seat["id"]] == "HELD"


def test_reservation_and_booking_validation(client, customer):
    h = customer["headers"]
    flight, d = find_flight(client)
    assert reserve(client, h, flight, d, adults=1, infants=2).status_code == 422
    assert reserve(client, h, flight, d, adults=9, children=1).status_code == 422
    assert reserve(client, h, flight, d, seat_ids=[1, 2]).status_code == 422
    assert reserve(client, h, flight, d, cabin_class="FIRST").status_code == 422
    assert reserve(client, h, flight, future_date(-1)).status_code == 400
    assert client.post(f"{B}/flights/reservations", json={}).status_code == 401
    rv = reserve(client, h, flight, d, adults=1, children=1).json()
    wrong = book(client, h, rv["id"], pax_list(2))  # reservation is 1 adult + 1 child
    assert wrong.status_code == 400 and wrong.json()["code"] == "passenger_count_mismatch"
    assert book(client, h, rv["id"], [{"full_name": "X", "age": 30, "gender": "M"}]).status_code == 422
    infant_extra = pax_list(1, 1)
    assert book(client, h, rv["id"], infant_extra).status_code == 201
    assert book(client, h, rv["id"], infant_extra).status_code == 409  # one booking per reservation
    other = customer
    assert client.get(f"{B}/flights/bookings/999999", headers=other["headers"]).status_code == 404


def test_other_user_cannot_read_booking(client, customer, make_user):
    flight, d = find_flight(client)
    rv = reserve(client, customer["headers"], flight, d).json()
    bk = book(client, customer["headers"], rv["id"], pax_list(1)).json()
    stranger = make_user()
    assert client.get(f"{B}/flights/bookings/{bk['id']}", headers=stranger["headers"]).status_code == 404
    assert book(client, stranger["headers"], rv["id"], pax_list(1)).status_code == 404


def test_partial_cancel_returns_seats_and_refunds(client, customer, pay):
    h = customer["headers"]
    flight, d = find_flight(client, adults=2)
    rv = reserve(client, h, flight, d, fare_type="FLEXI", adults=2, infants=1).json()
    booking = book(client, h, rv["id"], pax_list(2, 0, 1)).json()
    order = client.post(f"{B}/orders", headers=h, json={"booking_ids": [booking["id"]]}).json()
    _, res = pay(h, order["id"])
    assert res.status_code == 200
    before = seat_statuses(client, flight["flight_id"], d)
    adults = [p for p in booking["passengers"] if p["passenger_type"] == "ADULT"]
    quote = client.get(f"{B}/cancellations/quote", headers=h, params={"booking_id": booking["id"], "passenger_ids": [adults[0]["id"]]}).json()
    assert quote["eligible"] and quote["is_partial"] and quote["refund_amount"] > 0 and quote["charge_amount"] >= 750
    cancel = client.post(f"{B}/cancellations", headers=h, json={"booking_id": booking["id"], "passenger_ids": [adults[0]["id"]]})
    assert cancel.status_code == 201, cancel.text
    after = seat_statuses(client, flight["flight_id"], d)
    freed = [i for i in before if before[i] == "BOOKED" and after[i] == "AVAILABLE"]
    assert len(freed) == 1
    now = client.get(f"{B}/flights/bookings/{booking['id']}", headers=h).json()
    assert now["status"] in ("PARTIALLY_CANCELLED", "REFUND_PENDING", "PARTIALLY_REFUNDED")
    assert [p["status"] for p in now["passengers"]].count("CANCELLED") == 1


def test_saver_cancellation_refunds_taxes_only(client, customer, pay):
    h = customer["headers"]
    flight, d = find_flight(client)
    rv = reserve(client, h, flight, d, fare_type="SAVER").json()
    booking = book(client, h, rv["id"], pax_list(1)).json()
    order = client.post(f"{B}/orders", headers=h, json={"booking_ids": [booking["id"]]}).json()
    assert pay(h, order["id"])[1].status_code == 200
    q = client.get(f"{B}/cancellations/quote", headers=h, params={"booking_id": booking["id"]}).json()
    assert q["policy_name"].startswith("Flight - Saver")
    assert 0 < q["refund_amount"] < q["gross_amount"] * 0.3
    assert q["charge_amount"] + q["refund_amount"] + booking["fee_amount"] == pytest.approx(q["gross_amount"], abs=0.05)  # the convenience fee is never refunded
