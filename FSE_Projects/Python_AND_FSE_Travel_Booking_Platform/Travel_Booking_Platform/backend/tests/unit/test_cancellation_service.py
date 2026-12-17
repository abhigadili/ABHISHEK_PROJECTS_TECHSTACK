from decimal import Decimal

from app.models.cancellation import CancellationPolicyRule
from app.services.cancellation_service import CancellationService


def rule(kind, value, min_charge=0):
    return CancellationPolicyRule(policy_id=1, min_hours=0, max_hours=None, charge_type=kind, charge_value=Decimal(str(value)), min_charge=Decimal(str(min_charge)), label="t")


def test_percent_rule_keeps_convenience_fee_non_refundable():
    charge, refund = CancellationService._price_unit(rule("PERCENT", 25), Decimal("1000"), Decimal("20"), Decimal("0"))
    assert charge == Decimal("245.00") and refund == Decimal("735.00")  # 25% of 980; fee 20 never refunded


def test_flat_charge_capped_at_amount():
    charge, refund = CancellationService._price_unit(rule("FLAT", 5000), Decimal("300"), Decimal("10"), Decimal("0"))
    assert charge == Decimal("290.00") and refund == Decimal("0.00")


def test_taxes_only_refund():
    charge, refund = CancellationService._price_unit(rule("TAXES_ONLY_REFUND", 0), Decimal("1000"), Decimal("0"), Decimal("120"))
    assert refund == Decimal("120.00")


def test_nights_rule():
    charge, refund = CancellationService._price_unit(rule("NIGHTS", 1), Decimal("3000"), Decimal("0"), Decimal("0"), nights=3)
    assert charge == Decimal("1000.00") and refund == Decimal("2000.00")


def test_no_policy_refunds_nothing():
    charge, refund = CancellationService._price_unit(None, Decimal("500"), Decimal("10"), Decimal("0"))
    assert refund == 0
