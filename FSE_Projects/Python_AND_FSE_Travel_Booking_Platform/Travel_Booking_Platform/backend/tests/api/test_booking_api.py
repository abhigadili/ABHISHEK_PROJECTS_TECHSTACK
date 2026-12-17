def test_list_and_filter_bookings(client, customer, train_booking):
    train_booking(customer["headers"], passengers=1)
    r = client.get("/api/v1/bookings", headers=customer["headers"], params={"category": "TRAIN"})
    assert r.status_code == 200 and r.json()["total"] == 1
    assert client.get("/api/v1/bookings", headers=customer["headers"], params={"category": "HOTEL"}).json()["total"] == 0


def test_booking_isolation_between_users(client, customer, make_user, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    other = make_user()
    assert client.get(f"/api/v1/bookings/{b['id']}", headers=other["headers"]).status_code == 404
    assert client.get("/api/v1/bookings", headers=other["headers"]).json()["total"] == 0


def test_support_agent_can_view_any_booking(client, customer, train_booking, support_headers):
    b = train_booking(customer["headers"], passengers=1)
    assert client.get(f"/api/v1/bookings/{b['id']}", headers=support_headers).status_code == 200


def test_ticket_only_after_confirmation(client, customer, train_booking, paid_train_booking):
    unpaid = train_booking(customer["headers"], passengers=1)
    assert client.get(f"/api/v1/bookings/{unpaid['id']}/ticket", headers=customer["headers"]).status_code == 409
    paid = paid_train_booking
    r = client.get(f"/api/v1/bookings/{paid['booking_id']}/ticket", headers=paid["headers"])
    assert r.status_code == 200 and r.headers["content-type"] == "application/pdf" and r.content.startswith(b"%PDF")


def test_reservation_release_frees_inventory(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    res_id = client.get(f"/api/v1/bookings/{b['id']}", headers=customer["headers"]).json()
    reservations = client.get("/api/v1/reservations", headers=customer["headers"]).json()
    assert reservations
    rid = reservations[0]["id"]
    assert client.delete(f"/api/v1/reservations/{rid}", headers=customer["headers"]).status_code == 200
    assert client.get(f"/api/v1/reservations/{rid}", headers=customer["headers"]).json()["status"] == "RELEASED"


def test_status_history_is_recorded(client, paid_train_booking):
    h = client.get(f"/api/v1/bookings/{paid_train_booking['booking_id']}/history", headers=paid_train_booking["headers"]).json()
    assert [x["to_status"] for x in h][-1] == "CONFIRMED" and "PAYMENT_PROCESSING" in [x["to_status"] for x in h]
