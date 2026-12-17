from __future__ import annotations

import threading
from datetime import date

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.models.hotel import Hotel, HotelRoom, HotelRoomInventory, HotelRoomReservation
from app.services import inventory
from tests.conftest import future_date


def test_hotel_last_room_concurrency(app, db, make_user):
    """Many customers race for the LAST room of a type: exactly one hold may be created, everyone else gets 409."""
    hotel = db.scalars(select(Hotel).where(Hotel.city == "Pune").order_by(Hotel.id)).first()
    room = db.scalars(select(HotelRoom).where(HotelRoom.hotel_id == hotel.id, HotelRoom.refundable.is_(True)).order_by(HotelRoom.id)).first()
    ci, co = future_date(40), future_date(42)
    start, end = date.fromisoformat(ci), date.fromisoformat(co)
    inventory.ensure_inventory_rows(db, room, start, end)
    for row in inventory.lock_inventory(db, room.id, start, end):
        row.total_rooms, row.booked_rooms = 1, 0  # exactly one room left for these nights
    db.commit()
    users = [make_user() for _ in range(4)]
    statuses: list[int] = []
    barrier = threading.Barrier(8)

    def go(headers):
        with TestClient(app) as c:
            barrier.wait()
            r = c.post("/api/v1/hotels/reservations", headers=headers, json={"hotel_id": hotel.id, "room_id": room.id, "check_in": ci, "check_out": co, "rooms": 1, "adults": 2, "children": 0})
            statuses.append(r.status_code)

    try:
        threads = [threading.Thread(target=go, args=(users[i % 4]["headers"],)) for i in range(8)]
        [t.start() for t in threads]
        [t.join() for t in threads]
        assert sorted(statuses) == [201] + [409] * 7, statuses
        db.expire_all()
        holds = db.scalars(select(HotelRoomReservation).where(HotelRoomReservation.room_id == room.id, HotelRoomReservation.status == "HELD", HotelRoomReservation.check_in == start)).all()
        assert len(holds) == 1
        with TestClient(app) as c:  # an overlapping stay sharing one night must also be refused while the hold is active
            r = c.post("/api/v1/hotels/reservations", headers=users[0]["headers"], json={"hotel_id": hotel.id, "room_id": room.id, "check_in": future_date(41), "check_out": future_date(43), "rooms": 1, "adults": 2, "children": 0})
            assert r.status_code == 409
    finally:
        for row in db.scalars(select(HotelRoomInventory).where(HotelRoomInventory.room_id == room.id)):
            row.total_rooms = room.total_rooms
        db.commit()


def test_bus_last_seat_concurrency(app, make_user):
    """Many customers race for the last free seat of a bus trip: exactly one reservation may win, nobody is double booked."""
    import threading
    from datetime import date, timedelta

    from fastapi.testclient import TestClient
    from sqlalchemy import func, select, update

    from app.database.session import SessionLocal
    from app.models.bus import BusRoute, BusSchedule, BusSeat, BusTrip

    with SessionLocal() as s:
        row = s.execute(select(BusRoute.source_city, BusRoute.destination_city).join(BusSchedule, BusSchedule.route_id == BusRoute.id).group_by(BusRoute.id).limit(1)).first()
    day = (date.today() + timedelta(days=21)).isoformat()
    with TestClient(app) as c:
        res = c.get("/api/v1/buses/search", params={"from": row[0], "to": row[1], "date": day}).json()["results"][0]
        sched = res["schedule_id"]
        seats = c.get(f"/api/v1/buses/schedules/{sched}/seats", params={"date": day}).json()["seats"]
    free = next(s for s in seats if not s["ladies_only"])  # leave exactly one seat free by blocking the rest in the test database
    with SessionLocal() as s:
        trip = s.scalar(select(BusTrip).where(BusTrip.schedule_id == sched, BusTrip.trip_date == date.fromisoformat(day)))
        s.execute(update(BusSeat).where(BusSeat.trip_id == trip.id, BusSeat.id != free["id"]).values(status="BLOCKED"))
        s.commit()
        trip_id = trip.id
    users = [make_user("race") for _ in range(8)]
    outcomes, barrier = [], threading.Barrier(len(users))
    body = {"schedule_id": sched, "journey_date": day, "boarding_point_id": res["boarding_points"][0]["id"], "dropping_point_id": res["dropping_points"][0]["id"], "seat_ids": [free["id"]]}

    def go(headers):
        with TestClient(app) as cl:
            barrier.wait()
            outcomes.append(cl.post("/api/v1/buses/reservations", headers=headers, json=body).status_code)

    threads = [threading.Thread(target=go, args=(u["headers"],)) for u in users]
    [t.start() for t in threads]
    [t.join() for t in threads]
    assert sorted(outcomes) == [201] + [409] * (len(users) - 1), outcomes
    with SessionLocal() as s:
        assert s.scalar(select(func.count()).select_from(BusSeat).where(BusSeat.trip_id == trip_id, BusSeat.status == "HELD")) == 1


def test_train_last_seat_concurrency(client, make_user):
    """Eight customers race for the same seat: exactly one hold may succeed."""
    from concurrent.futures import ThreadPoolExecutor

    from tests.conftest import future_date

    d = future_date(15)
    res = client.get("/api/v1/trains/search", params={"from": "NDLS", "to": "BCT", "date": d}).json()["results"][0]
    cls = res["classes"][0]["class_code"]
    av = client.get(f"/api/v1/trains/{res['train_id']}/availability", params={"date": d, "from": "NDLS", "to": "BCT", "class_code": cls}).json()
    seat = av["coaches"][0]["seats"][0]["id"]
    body = {"train_id": res["train_id"], "journey_date": d, "from_station_id": res["from_station"]["id"], "to_station_id": res["to_station"]["id"], "class_code": cls, "seat_ids": [seat]}
    users = [make_user() for _ in range(8)]
    with ThreadPoolExecutor(8) as pool:
        codes = list(pool.map(lambda u: client.post("/api/v1/trains/reservations", headers=u["headers"], json=body).status_code, users))
    assert codes.count(201) == 1 and codes.count(409) == 7, codes
