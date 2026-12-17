from decimal import Decimal

from app.services.pricing_service import PricingService, pct, q2


def test_rounding_helpers():
    assert q2("10.005") == Decimal("10.01")
    assert pct(Decimal("200"), 12.5) == Decimal("25.00")


def test_convenience_fee_percent(db):
    svc = PricingService(db)
    assert svc.convenience_fee(Decimal("1000")) == q2(Decimal("1000") * svc.convenience_percent / 100)


def test_dynamic_multiplier_rises_close_to_departure_and_with_occupancy():
    far = PricingService.dynamic_multiplier(60, 0.1)
    near = PricingService.dynamic_multiplier(1, 0.1)
    full = PricingService.dynamic_multiplier(60, 0.95)
    assert near > far and full > far


def test_hotel_tax_slabs():
    assert PricingService.hotel_tax_rate(Decimal("900")) == 0
    assert PricingService.hotel_tax_rate(Decimal("5000")) == 12
    assert PricingService.hotel_tax_rate(Decimal("9000")) == 18


def test_extra_baggage_price():
    assert PricingService.extra_baggage_price(2) == Decimal("900.00") or PricingService.extra_baggage_price(2) == 900
