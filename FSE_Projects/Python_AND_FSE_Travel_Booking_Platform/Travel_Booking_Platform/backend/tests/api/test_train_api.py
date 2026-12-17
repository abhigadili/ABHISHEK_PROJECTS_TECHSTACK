from tests.conftest import future_date


def test_stations_lookup(client):
    r = client.get("/api/v1/trains/stations", params={"q": "mumbai"})
    assert r.status_code == 200 and any(s["code"] == "BCT" for s in r.json())


def test_search_sort_and_filters(client):
    d = future_date(6)
    r = client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d, "sort": "price"})
    assert r.status_code == 200 and r.json()["count"] >= 1
    assert client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d, "class_code": "XX"}).json()["count"] == 0


def test_search_validation(client):
    assert client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "NDLS", "date": future_date(3)}).status_code == 400
    assert client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT"}).status_code == 422


def test_train_details_schedule_and_availability(client):
    d = future_date(6)
    res = client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d}).json()["results"][0]
    tid = res["train_id"]
    assert client.get(f"/api/v1/trains/{tid}").json()["stops"]
    assert len(client.get(f"/api/v1/trains/{tid}/schedule").json()) >= 2
    av = client.get(f"/api/v1/trains/{tid}/availability", params={"date": d, "from": "NDLS", "to": "BCT", "class_code": res["classes"][0]["class_code"]}).json()
    assert av["coaches"] and av["coaches"][0]["seats"]
    assert client.get("/api/v1/trains/99999").status_code == 404


def test_reserve_requires_login(client):
    assert client.post("/api/v1/trains/reservations", json={}).status_code == 401


def test_reserve_book_flow_and_seat_conflict(client, make_user):
    a, b = make_user(), make_user()
    d = future_date(8)
    res = client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d}).json()["results"][0]
    cls = res["classes"][0]["class_code"]
    av = client.get(f"/api/v1/trains/{res['train_id']}/availability", params={"date": d, "from": "NDLS", "to": "BCT", "class_code": cls}).json()
    seat = av["coaches"][0]["seats"][0]["id"]
    body = {"train_id": res["train_id"], "journey_date": d, "from_station_id": res["from_station"]["id"], "to_station_id": res["to_station"]["id"], "class_code": cls, "seat_ids": [seat]}
    first = client.post("/api/v1/trains/reservations", headers=a["headers"], json=body)
    assert first.status_code == 201 and first.json()["status"] == "HELD" and first.json()["seconds_left"] > 0
    second = client.post("/api/v1/trains/reservations", headers=b["headers"], json=body)
    assert second.status_code == 409  # seat is held by someone else


def test_idempotent_reserve(client, customer):
    d = future_date(9)
    res = client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d}).json()["results"][0]
    body = {"train_id": res["train_id"], "journey_date": d, "from_station_id": res["from_station"]["id"], "to_station_id": res["to_station"]["id"], "class_code": res["classes"][0]["class_code"],
            "passenger_count": 1, "idempotency_key": "idem-train-1"}
    a = client.post("/api/v1/trains/reservations", headers=customer["headers"], json=body)
    b = client.post("/api/v1/trains/reservations", headers=customer["headers"], json=body)
    assert a.status_code == 201 and b.json()["id"] == a.json()["id"]


def test_booking_validation_and_ownership(client, customer, make_user, train_booking):
    booking = train_booking(customer["headers"], passengers=1)
    assert booking["status"] == "INITIATED" and len(booking["booking_ref"]) == 10
    other = make_user()
    assert client.get(f"/api/v1/trains/bookings/{booking['id']}", headers=other["headers"]).status_code == 404
    assert client.get(f"/api/v1/trains/bookings/{booking['id']}", headers=customer["headers"]).status_code == 200
