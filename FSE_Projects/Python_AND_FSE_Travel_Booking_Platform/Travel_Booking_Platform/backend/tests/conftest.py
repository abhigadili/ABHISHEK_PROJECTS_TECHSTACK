"""Test harness. Runs against the isolated MySQL database travel_booking_platform_test_db (never the application database)."""
from __future__ import annotations

import datetime as dt
import itertools
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from dotenv import dotenv_values  # noqa: E402

_env = {**dotenv_values(ROOT / ".env"), **os.environ}
TEST_URL = _env.get("TEST_DATABASE_URL")
if not TEST_URL or not TEST_URL.split("?")[0].endswith("_test_db"):
    raise RuntimeError("TEST_DATABASE_URL must point to a database whose name ends with _test_db")
os.environ.update({"DATABASE_URL": TEST_URL, "SCHEDULER_ENABLED": "false", "RATE_LIMIT_ENABLED": "false", "PAYMENT_MODE": "mock", "APP_ENV": "test",
                   "SMTP_HOST": ""})

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.database.connection import engine  # noqa: E402
from app.database.session import SessionLocal  # noqa: E402
from app.integrations.email.smtp_provider import set_email_provider  # noqa: E402
from app.integrations.payments import set_payment_provider  # noqa: E402
from app.main import create_app  # noqa: E402

PASSWORD = "Test@12345"
_counter = itertools.count(1)


class FakeEmail:
    def __init__(self):
        self.sent: list[tuple[str, str, str]] = []

    def send(self, to: str, subject: str, body: str) -> bool:
        self.sent.append((to, subject, body))
        return True


def truncate_all() -> None:
    with engine.begin() as conn:
        conn.execute(text("SET FOREIGN_KEY_CHECKS=0"))
        for (table,) in conn.execute(text("SHOW TABLES")).all():
            if table != "alembic_version":
                conn.execute(text(f"TRUNCATE TABLE `{table}`"))
        conn.execute(text("SET FOREIGN_KEY_CHECKS=1"))


@pytest.fixture(scope="session", autouse=True)
def _database():
    import fcntl
    from scripts.seed_data import run
    from scripts.create_admin import upsert_user

    # Several pytest processes (e.g. parallel work sessions) must never share the test DB at once: serialise whole sessions.
    lock = open("/tmp/travel_booking_platform_pytest.lock", "w")
    fcntl.flock(lock, fcntl.LOCK_EX)
    truncate_all()
    with SessionLocal() as db:
        run(db, {"common", "trains", "buses", "flights", "hotels"})
        for email, roles in (("admin@test.dev", ["SUPER_ADMIN"]), ("plainadmin@test.dev", ["ADMIN"]), ("support@test.dev", ["SUPPORT_AGENT"])):
            upsert_user(db, email, email.split("@")[0].title(), PASSWORD, roles)
        db.commit()
    yield
    engine.dispose()
    fcntl.flock(lock, fcntl.LOCK_UN)
    lock.close()


@pytest.fixture(scope="session")
def app():
    return create_app()


@pytest.fixture()
def client(app):
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.rollback()
        session.close()


@pytest.fixture(autouse=True)
def fake_email():
    provider = FakeEmail()
    set_email_provider(provider)
    yield provider
    set_email_provider(None)


@pytest.fixture(autouse=True)
def _reset_payment_provider():
    set_payment_provider(None)
    yield
    set_payment_provider(None)


def login(client, email: str, password: str = PASSWORD) -> dict:
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def make_user(client):
    def _make(prefix: str = "cust") -> dict:
        email = f"{prefix}{next(_counter)}x{os.getpid()}{dt.datetime.now().microsecond}@test.dev"
        r = client.post("/api/v1/auth/register", json={"email": email, "password": PASSWORD, "full_name": "Test Customer", "phone": "9876543210"})
        assert r.status_code == 201, r.text
        return {"email": email, "headers": login(client, email), "id": r.json()["id"] if "id" in r.json() else None}

    return _make


@pytest.fixture()
def customer(make_user):
    return make_user()


@pytest.fixture(scope="session")
def admin_headers(app):
    with TestClient(app) as c:
        return login(c, "admin@test.dev")


@pytest.fixture()
def support_headers(client):
    return login(client, "support@test.dev")


@pytest.fixture()
def plain_admin_headers(client):
    return login(client, "plainadmin@test.dev")


def future_date(days: int = 7) -> str:
    return (dt.date.today() + dt.timedelta(days=days)).isoformat()


@pytest.fixture()
def pay(client):
    """Completes an order through the simulated gateway exactly as a browser would: initiate -> gateway -> verify."""

    def _pay(headers: dict, order_id: int, outcome: str = "success"):
        init = client.post("/api/v1/payments/initiate", headers=headers, json={"order_id": order_id})
        assert init.status_code == 201, init.text
        pid = init.json()["payment"]["id"]
        gw = client.post(f"/api/v1/payments/{pid}/mock-gateway", headers=headers, json={"outcome": outcome})
        assert gw.status_code == 200, gw.text
        if outcome == "failure":
            return pid, gw
        body = gw.json()
        res = client.post("/api/v1/payments/verify", headers=headers, json={"payment_id": pid, "provider_payment_id": body["provider_payment_id"], "signature": body["signature"]})
        return pid, res

    return _pay


@pytest.fixture()
def train_booking(client):
    """Creates an INITIATED train booking (reserve + book) and returns (booking_json, passengers)."""

    def _make(headers: dict, passengers: int = 2, days: int = 7, klass: str | None = None, frm: str = "NDLS", to: str = "BCT"):
        d = future_date(days)
        search = client.get("/api/v1/trains/search", params={"from": frm, "to": to, "date": d, "passengers": passengers}).json()
        result = search["results"][0]
        cls = klass or next(c for c in result["classes"] if c["available_seats"] >= passengers)["class_code"]
        res = client.post("/api/v1/trains/reservations", headers=headers, json={"train_id": result["train_id"], "journey_date": d, "from_station_id": result["from_station"]["id"],
                                                                                  "to_station_id": result["to_station"]["id"], "class_code": cls, "passenger_count": passengers})
        assert res.status_code == 201, res.text
        pax = [{"full_name": f"Passenger {chr(65 + i)}", "age": 30 + i, "gender": "M" if i % 2 else "F", "passenger_type": "ADULT"} for i in range(passengers)]
        book = client.post("/api/v1/trains/bookings", headers=headers, json={"reservation_id": res.json()["id"], "contact": {"name": "Test Customer", "email": "c@test.dev", "phone": "9876543210"}, "passengers": pax})
        assert book.status_code == 201, book.text
        return book.json()

    return _make


@pytest.fixture()
def paid_train_booking(client, customer, train_booking, pay):
    booking = train_booking(customer["headers"])
    order = client.post("/api/v1/orders", headers=customer["headers"], json={"booking_ids": [booking["id"]]}).json()
    pid, res = pay(customer["headers"], order["id"])
    assert res.status_code == 200 and res.json()["order_status"] == "CONFIRMED", res.text
    return {"booking_id": booking["id"], "order_id": order["id"], "payment_id": pid, "headers": customer["headers"], "customer": customer}
