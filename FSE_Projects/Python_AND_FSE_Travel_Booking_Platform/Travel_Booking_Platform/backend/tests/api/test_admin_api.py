import datetime as dt

from tests.conftest import PASSWORD, login


def test_dashboard_for_admin(client, admin_headers, paid_train_booking):
    r = client.get("/api/v1/admin/dashboard", headers=admin_headers)
    assert r.status_code == 200
    d = r.json()
    assert d["total_bookings"] >= 1 and d["gross_revenue"] > 0 and len(d["revenue_trend"]) == 14 and d["inventory_source"] == "SIMULATED_LOCAL_INVENTORY"


def test_support_cannot_see_dashboard(client, support_headers):
    assert client.get("/api/v1/admin/dashboard", headers=support_headers).status_code == 403


def test_admin_user_management_and_role_guard(client, admin_headers, plain_admin_headers, make_user):
    new = client.post("/api/v1/admin/users", headers=admin_headers, json={"email": "staff1@test.dev", "password": PASSWORD, "full_name": "Staff One", "roles": ["SUPPORT_AGENT"]})
    assert new.status_code in (201, 409)
    target = make_user()
    uid = client.get("/api/v1/admin/users", headers=admin_headers, params={"q": target["email"]}).json()["items"][0]["id"]
    # plain ADMIN cannot grant ADMIN or SUPER_ADMIN
    assert client.put(f"/api/v1/admin/users/{uid}/roles", headers=plain_admin_headers, json={"roles": ["ADMIN"]}).status_code == 403
    assert client.put(f"/api/v1/admin/users/{uid}/roles", headers=admin_headers, json={"roles": ["CUSTOMER", "ADMIN"]}).status_code == 200
    assert client.patch(f"/api/v1/admin/users/{uid}", headers=admin_headers, json={"is_active": False}).json()["is_active"] is False
    assert client.post("/api/v1/auth/login", json={"email": target["email"], "password": PASSWORD}).status_code in (401, 403)


def test_cannot_deactivate_self(client, admin_headers):
    me = client.get("/api/v1/auth/me", headers=admin_headers).json()
    assert client.patch(f"/api/v1/admin/users/{me['id']}", headers=admin_headers, json={"is_active": False}).status_code == 400


def test_coupon_crud(client, admin_headers):
    now = dt.datetime.now(dt.timezone.utc)
    body = {"code": "apitest5", "description": "t", "discount_type": "FIXED", "discount_value": 50, "valid_from": now.isoformat(), "valid_to": (now + dt.timedelta(days=5)).isoformat()}
    r = client.post("/api/v1/admin/coupons", headers=admin_headers, json=body)
    assert r.status_code in (201, 409)
    bad = client.post("/api/v1/admin/coupons", headers=admin_headers, json={**body, "code": "BADONE", "valid_to": (now - dt.timedelta(days=1)).isoformat()})
    assert bad.status_code == 422


def test_settings_update_validates(client, admin_headers):
    assert client.put("/api/v1/admin/settings/convenience_fee_percent", headers=admin_headers, json={"value": "-3"}).status_code == 400
    assert client.put("/api/v1/admin/settings/not_a_setting", headers=admin_headers, json={"value": "1"}).status_code == 404


def test_audit_log_records_admin_actions(client, admin_headers):
    client.put("/api/v1/admin/settings/convenience_fee_percent", headers=admin_headers, json={"value": "1.5"})
    logs = client.get("/api/v1/admin/audit-logs", headers=admin_headers, params={"action": "setting"}).json()
    assert logs["total"] >= 1


def test_reports_exports(client, admin_headers, paid_train_booking):
    j = client.get("/api/v1/reports/bookings", headers=admin_headers).json()
    assert j["total_rows"] >= 1 and "Reference" in j["headers"]
    csv_r = client.get("/api/v1/reports/bookings", headers=admin_headers, params={"format": "csv"})
    assert csv_r.status_code == 200 and "text/csv" in csv_r.headers["content-type"]
    assert client.get("/api/v1/reports/revenue", headers=admin_headers, params={"format": "xlsx"}).content[:2] == b"PK"
    assert client.get("/api/v1/reports/payments", headers=admin_headers, params={"format": "pdf"}).content.startswith(b"%PDF")
    assert client.get("/api/v1/reports/unknown", headers=admin_headers).status_code == 400
    assert client.get("/api/v1/reports/bookings", headers=admin_headers, params={"start": "2026-12-31", "end": "2026-01-01"}).status_code == 400


def test_reports_forbidden_for_customer(client, customer):
    assert client.get("/api/v1/reports/bookings", headers=customer["headers"]).status_code == 403


def test_all_bookings_listing(client, admin_headers, paid_train_booking):
    r = client.get("/api/v1/admin/bookings", headers=admin_headers, params={"category": "TRAIN"})
    assert r.status_code == 200 and r.json()["total"] >= 1


def test_catalog_controls_scoped(client, admin_headers, customer, db):
    from sqlalchemy import select

    from app.models.hotel import Hotel, HotelRoom

    hotel = db.scalar(select(Hotel))
    room = db.scalar(select(HotelRoom).where(HotelRoom.hotel_id == hotel.id))
    assert client.put(f"/api/v1/catalog/hotel-rooms/{room.id}/price", headers=customer["headers"], json={"base_price": 100}).status_code == 403
    assert client.put(f"/api/v1/catalog/hotel-rooms/{room.id}/price", headers=admin_headers, json={"base_price": float(room.base_price)}).status_code == 200
    assert client.patch("/api/v1/catalog/trains/1/active", headers=customer["headers"], json={"is_active": False}).status_code == 403
