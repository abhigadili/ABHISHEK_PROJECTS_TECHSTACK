from tests.conftest import PASSWORD, login


def test_register_login_me(client, make_user):
    u = make_user()
    me = client.get("/api/v1/auth/me", headers=u["headers"])
    assert me.status_code == 200 and me.json()["roles"] == ["CUSTOMER"]


def test_duplicate_email_rejected(client, customer):
    r = client.post("/api/v1/auth/register", json={"email": customer["email"], "password": PASSWORD, "full_name": "Dup User"})
    assert r.status_code == 409


def test_weak_password_rejected(client):
    r = client.post("/api/v1/auth/register", json={"email": "weak1@test.dev", "password": "short", "full_name": "Weak User"})
    assert r.status_code in (400, 422)


def test_wrong_password_and_lockout(client, make_user):
    u = make_user()
    for _ in range(5):
        assert client.post("/api/v1/auth/login", json={"email": u["email"], "password": "Wrong@1234"}).status_code == 401
    r = client.post("/api/v1/auth/login", json={"email": u["email"], "password": PASSWORD})
    assert r.status_code in (401, 423, 429)  # locked even with the right password


def test_refresh_rotation_and_reuse_detection(client, customer):
    login_r = client.post("/api/v1/auth/login", json={"email": customer["email"], "password": PASSWORD}).json()
    first = login_r["refresh_token"]
    second = client.post("/api/v1/auth/refresh", json={"refresh_token": first})
    assert second.status_code == 200
    reuse = client.post("/api/v1/auth/refresh", json={"refresh_token": first})
    assert reuse.status_code == 401
    # reuse revokes the whole family
    assert client.post("/api/v1/auth/refresh", json={"refresh_token": second.json()["refresh_token"]}).status_code == 401


def test_protected_routes_need_token(client):
    assert client.get("/api/v1/bookings").status_code == 401
    assert client.get("/api/v1/auth/me", headers={"Authorization": "Bearer nonsense"}).status_code == 401


def test_change_password(client, make_user):
    u = make_user()
    r = client.post("/api/v1/auth/change-password", headers=u["headers"], json={"current_password": PASSWORD, "new_password": "NewPass@999"})
    assert r.status_code == 200
    assert client.post("/api/v1/auth/login", json={"email": u["email"], "password": PASSWORD}).status_code == 401
    assert client.post("/api/v1/auth/login", json={"email": u["email"], "password": "NewPass@999"}).status_code == 200


def test_rbac_customer_cannot_use_admin(client, customer):
    assert client.get("/api/v1/admin/dashboard", headers=customer["headers"]).status_code == 403
    assert client.get("/api/v1/admin/users", headers=customer["headers"]).status_code == 403


def test_error_shape_has_no_stack_trace(client):
    r = client.get("/api/v1/bookings/999999999", headers=login(client, "support@test.dev"))
    body = r.json()
    assert r.status_code == 404 and {"detail", "code", "request_id"} <= set(body) and "Traceback" not in r.text
