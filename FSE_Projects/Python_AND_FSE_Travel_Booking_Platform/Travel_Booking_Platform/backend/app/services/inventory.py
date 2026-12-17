"""Atomic inventory primitives shared by trains, buses, flights and hotels.

Seats use a conditional UPDATE: it succeeds only for rows that are AVAILABLE (or whose hold already expired) and the
caller compares `rowcount` with the number of seats requested, so two customers can never hold the same seat.
Hotels lock the per-night inventory rows (SELECT ... FOR UPDATE, ordered by date) and count active holds inside the lock.
"""
from __future__ import annotations

import time
from collections.abc import Callable
from datetime import date, datetime, timedelta
from typing import TypeVar

from sqlalchemy import and_, or_, select, update
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.exceptions import InventoryUnavailableError
from app.models.booking import Reservation
from app.models.hotel import HotelRoom, HotelRoomInventory, HotelRoomReservation
from app.utils.datetime_utils import utcnow

T = TypeVar("T")
DEADLOCK_CODES = {1205, 1213}


def with_deadlock_retry(db: Session, fn: Callable[[], T], attempts: int = 4) -> T:
    """Re-runs a transaction body when MySQL aborts it as a deadlock victim / lock wait timeout."""
    for attempt in range(attempts):
        try:
            return fn()
        except OperationalError as exc:
            db.rollback()
            code = getattr(getattr(exc, "orig", None), "args", [None])[0]
            if code not in DEADLOCK_CODES or attempt == attempts - 1:
                raise
            time.sleep(0.05 * (attempt + 1))
    raise RuntimeError("unreachable")


# ------------------------------------------------------------------ seats
def hold_seats(db: Session, model, seat_ids: list[int], reservation_id: int, held_until: datetime, **conditions) -> bool:
    """Atomically hold the seats. Returns True only if EVERY requested seat was obtained."""
    if not seat_ids:
        return False
    now = utcnow()
    clauses = [model.id.in_(seat_ids), or_(model.status == "AVAILABLE", and_(model.status == "HELD", model.held_until < now))]
    clauses += [getattr(model, k) == v for k, v in conditions.items()]
    result = db.execute(update(model).where(*clauses).values(status="HELD", reservation_id=reservation_id, held_until=held_until))
    return result.rowcount == len(set(seat_ids))


def confirm_seats(db: Session, model, reservation_id: int, expected: int, **extra_values) -> bool:
    """HELD -> BOOKED for a reservation. All-or-nothing: the seats are locked and counted first, so a lost hold
    (expired and taken by someone else) never leaves a half-confirmed booking."""
    ids = list(db.scalars(select(model.id).where(model.reservation_id == reservation_id, model.status == "HELD").order_by(model.id).with_for_update()))
    if len(ids) != expected:
        return False
    db.execute(update(model).where(model.id.in_(ids)).values(status="BOOKED", held_until=None, **extra_values))
    return True


def release_held_seats(db: Session, model, reservation_id: int) -> int:
    """Frees the seats still HELD by a reservation (payment failed / hold expired / customer released it)."""
    return db.execute(
        update(model).where(model.reservation_id == reservation_id, model.status == "HELD")
        .values(status="AVAILABLE", reservation_id=None, held_until=None)
    ).rowcount


def free_booked_seats(db: Session, model, seat_ids: list[int]) -> int:
    """Returns BOOKED seats to the pool after a (partial) cancellation."""
    if not seat_ids:
        return 0
    values: dict = {"status": "AVAILABLE", "reservation_id": None, "held_until": None}
    if hasattr(model, "booked_gender"):
        values["booked_gender"] = None
    return db.execute(update(model).where(model.id.in_(seat_ids), model.status == "BOOKED").values(**values)).rowcount


# ------------------------------------------------------------------ hotels
def ensure_inventory_rows(db: Session, room: HotelRoom, start: date, end: date) -> None:
    """Creates missing per-night rows (race safe: INSERT ... ON DUPLICATE KEY UPDATE is a no-op for existing rows)."""
    rows = []
    d = start
    while d < end:
        rows.append({"room_id": room.id, "stay_date": d, "total_rooms": room.total_rooms, "booked_rooms": 0, "stop_sell": False})
        d += timedelta(days=1)
    stmt = mysql_insert(HotelRoomInventory).values(rows)
    db.execute(stmt.on_duplicate_key_update(room_id=stmt.inserted.room_id))


def lock_inventory(db: Session, room_id: int, start: date, end: date) -> list[HotelRoomInventory]:
    return list(db.scalars(
        select(HotelRoomInventory).where(HotelRoomInventory.room_id == room_id, HotelRoomInventory.stay_date >= start, HotelRoomInventory.stay_date < end)
        .order_by(HotelRoomInventory.stay_date).with_for_update()
    ))


def active_holds(db: Session, room_id: int, start: date, end: date, exclude_reservation_id: int | None = None) -> list[HotelRoomReservation]:
    now = utcnow()
    stmt = (
        select(HotelRoomReservation).join(Reservation, Reservation.id == HotelRoomReservation.reservation_id)
        .where(HotelRoomReservation.room_id == room_id, HotelRoomReservation.status == "HELD", Reservation.status == "HELD", Reservation.expires_at > now,
               HotelRoomReservation.check_in < end, HotelRoomReservation.check_out > start)
    )
    if exclude_reservation_id:
        stmt = stmt.where(HotelRoomReservation.reservation_id != exclude_reservation_id)
    return list(db.scalars(stmt))


def free_rooms_per_night(inventory: list[HotelRoomInventory], holds: list[HotelRoomReservation]) -> dict[date, int]:
    free: dict[date, int] = {}
    for row in inventory:
        held = sum(h.rooms_active for h in holds if h.check_in <= row.stay_date < h.check_out)
        free[row.stay_date] = 0 if row.stop_sell else max(0, row.total_rooms - row.booked_rooms - held)
    return free


def reserve_rooms(db: Session, room: HotelRoom, start: date, end: date, rooms: int, reservation: Reservation) -> HotelRoomReservation:
    """Locks the nights, checks every night has `rooms` free and records the hold - all in the caller's transaction."""
    ensure_inventory_rows(db, room, start, end)
    inventory = lock_inventory(db, room.id, start, end)
    nights = (end - start).days
    if len(inventory) != nights:
        raise InventoryUnavailableError("Room inventory is not available for these dates.", code="inventory_unavailable")
    free = free_rooms_per_night(inventory, active_holds(db, room.id, start, end))
    shortest = min(free.values())
    if shortest < rooms:
        raise InventoryUnavailableError(
            f"Only {shortest} room(s) of this type are available for every night of your stay." if shortest else "This room type is sold out for the selected dates.",
            code="rooms_unavailable", extra={"available": shortest},
        )
    hold = HotelRoomReservation(reservation_id=reservation.id, room_id=room.id, check_in=start, check_out=end, rooms_count=rooms, rooms_active=rooms, status="HELD")
    db.add(hold)
    db.flush()
    return hold


def commit_rooms(db: Session, hold: HotelRoomReservation) -> bool:
    """HELD -> CONFIRMED: increments booked_rooms for each night under lock. False if capacity vanished."""
    inventory = lock_inventory(db, hold.room_id, hold.check_in, hold.check_out)
    holds = active_holds(db, hold.room_id, hold.check_in, hold.check_out, exclude_reservation_id=hold.reservation_id)
    free = free_rooms_per_night(inventory, holds)
    if len(inventory) != (hold.check_out - hold.check_in).days or min(free.values()) < hold.rooms_active:
        return False
    for row in inventory:
        row.booked_rooms += hold.rooms_active
    hold.status = "CONFIRMED"
    db.flush()
    return True


def release_confirmed_rooms(db: Session, hold: HotelRoomReservation, rooms: int) -> None:
    """Returns `rooms` rooms to inventory after a (partial) cancellation."""
    for row in lock_inventory(db, hold.room_id, hold.check_in, hold.check_out):
        row.booked_rooms = max(0, row.booked_rooms - rooms)
    hold.rooms_active -= rooms
    if hold.rooms_active <= 0:
        hold.status = "RELEASED"
    db.flush()
