from __future__ import annotations

from datetime import date, timedelta
from decimal import Decimal

import pytest
from sqlalchemy import select

from app.models.cancellation import CancellationPolicy
from app.models.hotel import Hotel, HotelRoom, HotelRoomInventory
from app.services.cancellation_service import CancellationService
from app.services.hotel_service import HotelService, nightly_rate
from app.services.pricing_service import PricingService, q2

D = Decimal


def _room(db, refundable=True, star=None) -> tuple[Hotel, HotelRoom]:
    stmt = select(HotelRoom).join(Hotel, Hotel.id == HotelRoom.hotel_id).where(HotelRoom.refundable.is_(refundable))
    if star:
        stmt = stmt.where(Hotel.star_rating == star)
    room = db.scalars(stmt.order_by(HotelRoom.id)).first()
    return db.get(Hotel, room.hotel_id), room


def _policy(db, name):
    return db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == name))


# ---------------------------------------------------------------- pricing
@pytest.mark.parametrize("rate,slab", [(D("999"), 0), (D("1000"), 0), (D("1001"), 12), (D("7500"), 12), (D("7501"), 18)])
def test_tax_slabs(rate, slab):
    assert PricingService.hotel_tax_rate(rate) == slab


def test_weekend_nights_cost_fifteen_percent_more(db):
    _, room = _room(db)
    monday = date(2030, 1, 7)
    assert monday.weekday() == 0
    assert nightly_rate(room, monday, None) == q2(room.base_price)
    assert nightly_rate(room, monday + timedelta(days=4), None) == q2(room.base_price * D("1.15"))  # Friday
    assert nightly_rate(room, monday + timedelta(days=5), None) == q2(room.base_price * D("1.15"))  # Saturday
    assert nightly_rate(room, monday + timedelta(days=6), None) == q2(room.base_price)
    assert nightly_rate(room, monday + timedelta(days=4), D("4321")) == D("4321.00")  # an override wins


def test_stay_lines_are_per_night_with_tax_service_charge_and_fee(db):
    hotel, room = _room(db)
    pricing = PricingService(db)
    lines = pricing.hotel_stay(room, 3, [D("2000"), D("2000"), D("2000")], rooms=2, adults=4)
    assert len(lines) == 3 and [l.label for l in lines] == ["Night 1", "Night 2", "Night 3"]
    assert lines[0].base == D("4000.00") and lines[0].tax == D("480.00")  # 12% slab, no service charge below 4 stars
    five = pricing.hotel_stay(room, 5, [D("10000")], rooms=1, adults=2)[0]
    assert five.tax == q2(D("10000") * D("0.18") + D("10000") * D("0.05"))  # 18% slab + 5% service charge
    assert all(l.fee > 0 and l.total == l.base + l.tax + l.fee for l in lines)


def test_extra_adults_are_charged_beyond_two_per_room(db):
    _, room = _room(db)
    room.extra_adult_charge = D("500")
    pricing = PricingService(db)
    base = pricing.hotel_stay(room, 3, [D("2000")], rooms=1, adults=2)[0].base
    extra = pricing.hotel_stay(room, 3, [D("2000")], rooms=1, adults=3)[0].base
    assert extra - base == D("500.00")


def test_party_must_fit_room(db):
    _, room = _room(db)
    room.max_adults, room.max_children = 2, 1
    assert HotelService.fits(room, 1, 2, 1)
    assert not HotelService.fits(room, 1, 3, 0)
    assert not HotelService.fits(room, 1, 2, 2)
    assert HotelService.fits(room, 2, 4, 2)


def test_date_validation():
    today = date.today()
    with pytest.raises(Exception):
        HotelService.check_dates(today - timedelta(days=1), today + timedelta(days=1))
    with pytest.raises(Exception):
        HotelService.check_dates(today + timedelta(days=3), today + timedelta(days=3))
    with pytest.raises(Exception):
        HotelService.check_dates(today + timedelta(days=3), today + timedelta(days=40))  # longer than 30 nights
    assert HotelService.check_dates(today + timedelta(days=3), today + timedelta(days=5)) == 2


# ---------------------------------------------------------------- availability math
def test_availability_reflects_booked_stop_sell_and_untouched_rows(db):
    hotel, room = _room(db)
    start = date.today() + timedelta(days=200)
    end = start + timedelta(days=3)
    svc = HotelService(db)
    free, rates = svc._availability([room], start, end)[room.id]
    assert free == room.total_rooms and len(rates) == 3
    rows = {r.stay_date: r for r in db.scalars(select(HotelRoomInventory).where(HotelRoomInventory.room_id == room.id, HotelRoomInventory.stay_date >= start, HotelRoomInventory.stay_date < end))}
    assert len(rows) in (0, 3)
    if not rows:
        return
    middle = rows[start + timedelta(days=1)]
    middle.booked_rooms = room.total_rooms - 1
    db.flush()
    assert svc._availability([room], start, end)[room.id][0] == 1  # the tightest night decides
    middle.stop_sell = True
    db.flush()
    assert svc._availability([room], start, end)[room.id][0] == 0
    middle.stop_sell, middle.price_override = False, D("1234")
    db.flush()
    assert svc._availability([room], start, end)[room.id][1][1] == D("1234.00")


# ---------------------------------------------------------------- cancellation rules
def test_flexible_policy_windows(db):
    svc = CancellationService(db)
    policy = _policy(db, "Hotel Flexible")
    free = svc._rule(policy.id, 100)
    first_night = svc._rule(policy.id, 30)
    late = svc._rule(policy.id, 5)
    assert (free.charge_type, free.charge_value) == ("PERCENT", 0)
    assert (first_night.charge_type, first_night.charge_value) == ("NIGHTS", 1)
    assert (late.charge_type, late.charge_value) == ("PERCENT", 100)
    assert svc._rule(policy.id, 48).charge_type == "PERCENT" and svc._rule(policy.id, 48).charge_value == 0  # boundary belongs to the free window
    assert svc._rule(policy.id, 47.9).charge_type == "NIGHTS"
    assert svc._rule(policy.id, -3).charge_value == 100  # after check-in time: nothing refundable


def test_free_window_refunds_everything_but_the_convenience_fee(db):
    svc = CancellationService(db)
    rule = svc._rule(_policy(db, "Hotel Flexible").id, 120)
    charge, refund = svc._price_unit(rule, D("10000.00"), D("150.00"), D("0"), nights=2)
    assert (charge, refund) == (D("0.00"), D("9850.00"))


def test_first_night_charge_is_one_nights_share_of_the_refundable_pool(db):
    svc = CancellationService(db)
    rule = svc._rule(_policy(db, "Hotel Flexible").id, 30)
    charge, refund = svc._price_unit(rule, D("10150.00"), D("150.00"), D("0"), nights=2)
    assert charge == D("5000.00") and refund == D("5000.00")
    one_night = svc._price_unit(rule, D("5150.00"), D("150.00"), D("0"), nights=1)
    assert one_night == (D("5000.00"), D("0.00"))  # a one night stay loses everything


def test_moderate_policy_percent_window(db):
    svc = CancellationService(db)
    rule = svc._rule(_policy(db, "Hotel Moderate").id, 100)
    assert (rule.charge_type, rule.charge_value) == ("PERCENT", 50)
    charge, refund = svc._price_unit(rule, D("8150.00"), D("150.00"), D("0"), nights=2)
    assert (charge, refund) == (D("4000.00"), D("4000.00"))


def test_non_refundable_rate_never_refunds_and_uses_its_own_policy(db):
    hotel, room = _room(db, refundable=False)
    policy = HotelService(db)._policy(hotel, room)
    assert policy.name == "Hotel Non-Refundable"
    svc = CancellationService(db)
    rule = svc._rule(policy.id, 1000)
    charge, refund = svc._price_unit(rule, D("7000.00"), D("100.00"), D("0"), nights=2)
    assert refund == D("0.00") and charge == D("6900.00")


def test_refundable_room_uses_hotel_policy(db):
    hotel, room = _room(db, refundable=True)
    assert HotelService(db)._policy(hotel, room).id == hotel.cancellation_policy_id


def test_missing_policy_is_fail_safe():
    charge, refund = CancellationService._price_unit(None, D("1000.00"), D("20.00"), D("0"))
    assert refund == D("0.00") and charge == D("980.00")
