def _order(client, headers, ids, coupon=None):
    return client.post("/api/v1/orders", headers=headers, json={"booking_ids": ids, **({"coupon_code": coupon} if coupon else {})})


def test_order_totals_and_coupon(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=2)
    preview = client.post("/api/v1/coupons/validate", headers=customer["headers"], json={"code": "WELCOME10", "booking_ids": [b["id"]]}).json()
    assert preview["valid"] and preview["discount_total"] > 0
    r = _order(client, customer["headers"], [b["id"]], "welcome10")
    assert r.status_code == 201
    o = r.json()
    assert o["status"] == "PENDING_PAYMENT" and abs(o["total_amount"] - (b["total_amount"] - o["discount_total"])) < 0.011


def test_invalid_coupon_does_not_create_order(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    assert _order(client, customer["headers"], [b["id"]], "NOPE").status_code == 404
    assert client.get("/api/v1/orders", headers=customer["headers"]).json()["total"] == 0


def test_coupon_per_user_limit(client, customer, train_booking):
    b1 = train_booking(customer["headers"], passengers=1)
    assert _order(client, customer["headers"], [b1["id"]], "WELCOME10").status_code == 201
    b2 = train_booking(customer["headers"], passengers=1, days=10)
    assert _order(client, customer["headers"], [b2["id"]], "WELCOME10").status_code == 409


def test_wrong_category_coupon(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    assert _order(client, customer["headers"], [b["id"]], "FLYHIGH").status_code == 400


def test_booking_cannot_join_two_orders(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    assert _order(client, customer["headers"], [b["id"]]).status_code == 201
    assert _order(client, customer["headers"], [b["id"]]).status_code == 409


def test_cannot_order_someone_elses_booking(client, customer, make_user, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    assert _order(client, make_user()["headers"], [b["id"]]).status_code == 404


def test_order_idempotency_key(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    body = {"booking_ids": [b["id"]], "idempotency_key": "ord-1"}
    a = client.post("/api/v1/orders", headers=customer["headers"], json=body)
    c = client.post("/api/v1/orders", headers=customer["headers"], json=body)
    assert a.status_code == 201 and c.json()["id"] == a.json()["id"]


def test_discard_releases_coupon_and_booking(client, customer, train_booking):
    b = train_booking(customer["headers"], passengers=1)
    o = _order(client, customer["headers"], [b["id"]], "TRAIN100").json()
    assert client.post(f"/api/v1/orders/{o['id']}/discard", headers=customer["headers"]).status_code == 200
    assert client.get(f"/api/v1/bookings/{b['id']}", headers=customer["headers"]).json()["status"] == "EXPIRED"


def test_invoice_pdf(client, paid_train_booking):
    r = client.get(f"/api/v1/orders/{paid_train_booking['order_id']}/invoice", headers=paid_train_booking["headers"])
    assert r.status_code == 200 and r.content.startswith(b"%PDF")


def test_offers_are_public(client):
    assert len(client.get("/api/v1/offers").json()) >= 3
