def test_notifications_created_after_payment(client, paid_train_booking, fake_email):
    items = client.get("/api/v1/notifications", headers=paid_train_booking["headers"]).json()["items"]
    types = {n["type"] for n in items}
    assert {"PAYMENT_SUCCESS", "BOOKING_CONFIRMED"} <= types
    assert client.get("/api/v1/notifications/unread-count", headers=paid_train_booking["headers"]).json()["unread"] >= 2
    assert client.post("/api/v1/notifications/read-all", headers=paid_train_booking["headers"]).status_code == 200
    assert client.get("/api/v1/notifications/unread-count", headers=paid_train_booking["headers"]).json()["unread"] == 0


def test_payment_transactions_audit_trail(client, paid_train_booking):
    kinds = [t["kind"] for t in client.get(f"/api/v1/payments/{paid_train_booking['payment_id']}/transactions", headers=paid_train_booking["headers"]).json()]
    assert kinds[0] == "INITIATE" and "VERIFY" in kinds


def test_scheduler_jobs_run_cleanly():
    from app.tasks import jobs

    assert jobs.expire_reservations() >= 0 and jobs.process_refunds() >= 0 and jobs.send_reminders() >= 0
