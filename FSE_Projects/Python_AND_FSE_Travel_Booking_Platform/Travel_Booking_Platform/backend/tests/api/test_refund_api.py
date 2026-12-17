def _pids(client, paid):
    return [p["id"] for p in client.get(f"/api/v1/bookings/{paid['booking_id']}", headers=paid["headers"]).json()["passengers"]]


def test_quote_matches_cancellation_and_refund_only_after_provider_confirms(client, paid_train_booking):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    q = client.get("/api/v1/cancellations/quote", headers=h, params={"booking_id": bid}).json()
    assert q["eligible"] and q["refund_amount"] > 0 and q["refund_simulated"]
    c = client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid}).json()
    assert abs(c["refund_amount"] - q["refund_amount"]) < 0.011
    assert c["refund_status"] == "PROCESSING"  # not SUCCESS until the provider confirms
    refund = client.get("/api/v1/refunds", headers=h).json()["items"][0]
    done = client.post(f"/api/v1/refunds/{refund['id']}/refresh", headers=h).json()
    assert done["status"] == "SUCCESS"
    assert client.get(f"/api/v1/bookings/{bid}", headers=h).json()["status"] == "REFUNDED"


def test_partial_then_remaining_cancellation(client, paid_train_booking):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    first = _pids(client, paid_train_booking)[0]
    c1 = client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid, "passenger_ids": [first]}).json()
    assert c1["is_partial"]
    c2 = client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid})
    assert c2.status_code == 201 and not c2.json()["is_partial"]
    assert client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid}).status_code == 409  # nothing left to cancel


def test_cancel_idempotency_key(client, paid_train_booking):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    body = {"booking_id": bid, "idempotency_key": "cancel-1"}
    a = client.post("/api/v1/cancellations", headers=h, json=body)
    b = client.post("/api/v1/cancellations", headers=h, json=body)
    assert a.status_code == 201 and b.json()["id"] == a.json()["id"]
    assert client.get("/api/v1/refunds", headers=h).json()["total"] == 1


def test_cannot_cancel_foreign_booking(client, paid_train_booking, make_user):
    r = client.post("/api/v1/cancellations", headers=make_user()["headers"], json={"booking_id": paid_train_booking["booking_id"]})
    assert r.status_code == 404


def test_support_can_cancel_on_behalf(client, paid_train_booking, support_headers):
    r = client.post("/api/v1/cancellations", headers=support_headers, json={"booking_id": paid_train_booking["booking_id"], "reason": "Customer request via phone"})
    assert r.status_code == 201


def test_invalid_passenger_ids_rejected(client, paid_train_booking):
    r = client.post("/api/v1/cancellations", headers=paid_train_booking["headers"], json={"booking_id": paid_train_booking["booking_id"], "passenger_ids": [99999999]})
    assert r.status_code == 400


def test_refund_admin_actions_need_permission(client, paid_train_booking, admin_headers):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid})
    rid = client.get("/api/v1/refunds", headers=h).json()["items"][0]["id"]
    assert client.post(f"/api/v1/refunds/{rid}/retry", headers=h).status_code == 403
    client.post(f"/api/v1/refunds/{rid}/refresh", headers=h)
    assert client.post(f"/api/v1/refunds/{rid}/reverse", headers=admin_headers, json={"reason": "test"}).json()["status"] == "REVERSED"


def test_refund_is_private(client, paid_train_booking, make_user):
    h, bid = paid_train_booking["headers"], paid_train_booking["booking_id"]
    client.post("/api/v1/cancellations", headers=h, json={"booking_id": bid})
    rid = client.get("/api/v1/refunds", headers=h).json()["items"][0]["id"]
    assert client.get(f"/api/v1/refunds/{rid}", headers=make_user()["headers"]).status_code == 404
