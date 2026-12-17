import re
from decimal import Decimal

import pytest
from sqlalchemy import select

from app.core.exceptions import BadRequestError
from app.models.cancellation import CancellationPolicy, CancellationPolicyRule
from app.models.flight import FlightFare
from app.services.cancellation_service import CancellationService
from app.services.flight_service import FlightService, cabin_capacity, classify, generate_seats, seat_geometry
from app.services.pricing_service import PricingService
from app.utils.booking_reference import flight_pnr, ticket_number


def test_classify_by_age():
    assert [classify(a) for a in (0, 1, 2, 11, 12, 70)] == ["INFANT", "INFANT", "CHILD", "CHILD", "ADULT", "ADULT"]


@pytest.mark.parametrize("adults,children,infants", [(0, 1, 0), (1, 0, 2), (5, 4, 1), (9, 1, 0)])
def test_party_rules_reject_invalid(adults, children, infants):
    with pytest.raises(BadRequestError) as exc:
        FlightService.validate_party(adults, children, infants)
    assert exc.value.code == "invalid_party"


@pytest.mark.parametrize("adults,children,infants", [(1, 0, 0), (2, 0, 2), (4, 4, 1), (9, 0, 0)])
def test_party_rules_accept_valid(adults, children, infants):
    FlightService.validate_party(adults, children, infants)


def test_seat_geometry_six_abreast():
    types, aisle_after = seat_geometry("ABCDEF")
    assert aisle_after == ["C"]
    assert types["A"] == types["F"] == "WINDOW"
    assert types["C"] == types["D"] == "AISLE"
    assert types["B"] == types["E"] == "MIDDLE"


def test_generated_seats_match_layout(db):
    svc = FlightService(db)
    flight = svc._flight(db.scalar(select(FlightFare.flight_id).limit(1)))
    seats = generate_seats(flight, 1)
    assert len(seats) == sum(cabin_capacity(flight, c) for c in flight.cabin_layout)
    assert len({s["seat_number"] for s in seats}) == len(seats)
    assert all(s["addon_price"] == 0 for s in seats if s["cabin_class"] == "BUSINESS")


def test_infant_fare_is_ten_percent_of_adult_base(db):
    fare = db.scalars(select(FlightFare).where(FlightFare.fare_type == "SAVER")).first()
    pricing = PricingService(db, overrides={"flight_dynamic_pricing": "false"})
    adult = pricing.flight_fare(fare, "ADULT", 20, 0.0)
    infant = pricing.flight_fare(fare, "INFANT", 20, 0.0)
    assert infant.base == (adult.base * Decimal("0.10")).quantize(Decimal("0.01"))
    assert infant.total < adult.total


def test_dynamic_pricing_rises_close_to_departure_and_when_full(db):
    fare = db.scalars(select(FlightFare)).first()
    pricing = PricingService(db, overrides={"flight_dynamic_pricing": "true"})
    far_empty = pricing.flight_fare(fare, "ADULT", 60, 0.0).total
    near_empty = pricing.flight_fare(fare, "ADULT", 2, 0.0).total
    near_full = pricing.flight_fare(fare, "ADULT", 2, 0.95).total
    assert far_empty < near_empty < near_full
    assert PricingService.dynamic_multiplier(60, 0.0) == Decimal("1.00")


def test_business_cabin_taxed_at_higher_gst(db):
    eco = db.scalars(select(FlightFare).where(FlightFare.cabin_class == "ECONOMY")).first()
    bus = db.scalars(select(FlightFare).where(FlightFare.cabin_class == "BUSINESS")).first()
    pricing = PricingService(db, overrides={"flight_dynamic_pricing": "false"})
    eco_line, bus_line = pricing.flight_fare(eco, "ADULT", 30, 0), pricing.flight_fare(bus, "ADULT", 30, 0)
    assert bus_line.tax / bus_line.base > eco_line.tax / eco_line.base


def test_baggage_and_meal_prices():
    assert PricingService.extra_baggage_price(5) == Decimal("2250.00")
    assert PricingService.paid_meal_price("VEG") == Decimal("250.00")
    assert PricingService.paid_meal_price("NONE") == Decimal("0")


def test_pnr_and_ticket_number_formats():
    assert re.fullmatch(r"[A-Z0-9]{6}", flight_pnr())
    assert re.fullmatch(r"SK-\d{10}", ticket_number("SK"))
    assert ticket_number("SK") != ticket_number("SK")


def _rule(kind, value, min_charge=0):
    return CancellationPolicyRule(charge_type=kind, charge_value=Decimal(str(value)), min_charge=Decimal(str(min_charge)), min_hours=0, label="t")


def test_saver_cancellation_refunds_only_taxes_and_never_the_fee():
    charge, refund = CancellationService._price_unit(_rule("TAXES_ONLY_REFUND", 0), paid=Decimal("1000"), fee=Decimal("20"), taxes=Decimal("150"))
    assert refund == Decimal("150.00") and charge == Decimal("830.00")  # pool 980, taxes returned, fee kept


def test_flexi_cancellation_flat_and_percent():
    assert CancellationService._price_unit(_rule("FLAT", 750), Decimal("5000"), Decimal("50"), Decimal("0")) == (Decimal("750.00"), Decimal("4200.00"))
    charge, refund = CancellationService._price_unit(_rule("PERCENT", 25, 750), Decimal("2000"), Decimal("0"), Decimal("0"))
    assert charge == Decimal("750.00") and refund == Decimal("1250.00")  # minimum charge applies


def test_no_refund_inside_four_hours_policy(db):
    svc = CancellationService(db)
    for name, expected in (("Flight - Saver (non-refundable fare)", "PERCENT"), ("Flight - Flexi (refundable fare)", "PERCENT")):
        policy = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == name))
        rule = svc._rule(policy.id, 2.0)
        assert rule.charge_type == expected and rule.charge_value == 100
    saver = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name.like("Flight - Saver%")))
    assert svc._rule(saver.id, 48).charge_type == "TAXES_ONLY_REFUND"
    flexi = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name.like("Flight - Flexi%")))
    assert svc._rule(flexi.id, 100).charge_type == "FLAT" and svc._rule(flexi.id, 30).charge_value == 25
