from datetime import timedelta
from decimal import Decimal
from types import SimpleNamespace

import pytest
from sqlalchemy import select

from app.core.exceptions import AppError, BadRequestError
from app.models.bus import BusRoute, BusSchedule, BusSchedulePoint
from app.schemas.bus import BusReserveRequest
from app.services.bus_service import GEOMETRY, BusService, layout_capacity, layout_min_factor, layout_template
from app.services.pricing_service import PricingService, q2
from app.utils.datetime_utils import local_today


@pytest.mark.parametrize("layout,seats,decks", [("SEATER", 40, 1), ("SEMI_SLEEPER", 36, 1), ("SLEEPER", 36, 2), ("AC_SLEEPER", 36, 2)])
def test_layout_capacity_and_decks(layout, seats, decks):
    tpl = layout_template(layout)
    assert layout_capacity(layout) == seats == len(tpl)
    assert len({s["deck"] for s in tpl}) == decks
    assert len({s["seat_label"] for s in tpl}) == seats  # labels are unique within a bus


def test_seat_types_follow_layout():
    assert {s["seat_type"] for s in layout_template("SEATER")} == {"SEATER"}
    assert {s["seat_type"] for s in layout_template("SLEEPER")} == {"SLEEPER"}
    assert max(s["col_no"] for s in layout_template("SEATER")) == GEOMETRY["SEATER"][0] == 4
    assert max(s["col_no"] for s in layout_template("AC_SLEEPER")) == 3


@pytest.mark.parametrize("layout", ["SEATER", "SEMI_SLEEPER", "SLEEPER", "AC_SLEEPER"])
def test_ladies_seats_exist_but_are_a_minority(layout):
    tpl = layout_template(layout)
    ladies = [s for s in tpl if s["ladies_only"]]
    assert 0 < len(ladies) <= len(tpl) // 5
    assert all(len(s["seat_label"]) <= 6 for s in tpl)


def test_price_factor_sleeper_lower_deck_costs_more():
    tpl = layout_template("SLEEPER")
    lower = min(s["price_factor"] for s in tpl if s["deck"] == "LOWER")
    upper_double = max(s["price_factor"] for s in tpl if s["deck"] == "UPPER" and s["col_no"] > 1)
    assert lower > upper_double
    assert layout_min_factor("SLEEPER") == Decimal("1.00")


def test_bus_fare_components(db):
    pricing = PricingService(db)
    line = pricing.bus_fare(Decimal("1000"), Decimal("1.10"), "L1A")
    assert line.base == Decimal("1100.00")
    assert line.tax == q2(Decimal("1100") * Decimal("0.05"))
    assert line.fee == pricing.convenience_fee(Decimal("1100.00"))
    assert line.total == q2(line.base + line.tax + line.fee)


def _schedule_with_points(db):
    sched = db.scalars(select(BusSchedule).where(BusSchedule.is_active.is_(True)).limit(1)).first()
    pts = list(db.scalars(select(BusSchedulePoint).where(BusSchedulePoint.schedule_id == sched.id)))
    return sched, [p.station_id for p in pts if p.point_type == "BOARDING"], [p.station_id for p in pts if p.point_type == "DROPPING"]


def test_reserve_rejects_points_not_on_schedule(db):
    sched, boarding, dropping = _schedule_with_points(db)
    user = SimpleNamespace(id=0)
    day = local_today() + timedelta(days=6)
    svc = BusService(db)
    with pytest.raises(BadRequestError) as e:  # a dropping point used for boarding
        svc.reserve(user, BusReserveRequest(schedule_id=sched.id, journey_date=day, boarding_point_id=dropping[0], dropping_point_id=boarding[0], passenger_count=1))
    assert e.value.code == "invalid_point"
    with pytest.raises(BadRequestError):
        svc.reserve(user, BusReserveRequest(schedule_id=sched.id, journey_date=day, boarding_point_id=999999, dropping_point_id=dropping[0], passenger_count=1))


def test_reserve_rejects_bad_dates(db):
    sched, boarding, dropping = _schedule_with_points(db)
    svc = BusService(db)
    for d in (local_today() - timedelta(days=1), local_today() + timedelta(days=500)):
        with pytest.raises(AppError):
            svc.reserve(SimpleNamespace(id=0), BusReserveRequest(schedule_id=sched.id, journey_date=d, boarding_point_id=boarding[0], dropping_point_id=dropping[0], passenger_count=1))


def test_request_requires_seat_ids_or_count_and_unique_ids():
    with pytest.raises(ValueError):
        BusReserveRequest(schedule_id=1, journey_date=local_today(), boarding_point_id=1, dropping_point_id=2)
    with pytest.raises(ValueError):
        BusReserveRequest(schedule_id=1, journey_date=local_today(), boarding_point_id=1, dropping_point_id=2, seat_ids=[5, 5])


def test_search_same_city_and_unknown_route(db):
    svc = BusService(db)
    day = local_today() + timedelta(days=5)
    with pytest.raises(BadRequestError):
        svc.search("Mumbai", "Mumbai", day)
    assert svc.search("Atlantis", "Mumbai", day).count == 0


def test_seeded_network_is_consistent(db):
    route = db.scalars(select(BusRoute).limit(1)).first()
    reverse = db.scalar(select(BusRoute).where(BusRoute.source_city == route.destination_city, BusRoute.destination_city == route.source_city))
    assert reverse is not None and reverse.distance_km == route.distance_km
    assert len(BusService(db).operators()) >= 10
