"""Shared seed helpers: cancellation policies, app settings, coupons and promotional offers."""
from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.audit_log import AppSetting
from app.models.cancellation import CancellationPolicy, CancellationPolicyRule
from app.models.offer import Coupon, Offer
from app.services.pricing_service import DEFAULT_SETTINGS
from app.utils.datetime_utils import utcnow


def ensure_policy(db: Session, category: str, name: str, description: str, rules: list[tuple], default: bool = False) -> CancellationPolicy:
    """rules: (min_hours, max_hours|None, charge_type, charge_value, min_charge, label)"""
    policy = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == name))
    if policy is None:
        policy = CancellationPolicy(category=category, name=name, description=description, is_default=default)
        db.add(policy)
        db.flush()
        for min_h, max_h, kind, value, min_charge, label in rules:
            db.add(CancellationPolicyRule(policy_id=policy.id, min_hours=min_h, max_hours=max_h, charge_type=kind, charge_value=Decimal(str(value)), min_charge=Decimal(str(min_charge)), label=label))
        db.flush()
    return policy


def seed_settings(db: Session) -> None:
    for key, (value, description) in DEFAULT_SETTINGS.items():
        if db.get(AppSetting, key) is None:
            db.add(AppSetting(key=key, value=str(value), description=description))
    db.flush()


def seed_train_policy(db: Session) -> CancellationPolicy:
    return ensure_policy(db, "TRAIN", "Railway standard", "Flat clerkage per passenger when far from departure; percentage of the fare close to departure.", [
        (48, None, "FLAT", 60, 0, "48+ hours before departure: flat INR 60 per passenger"),
        (12, 48, "PERCENT", 25, 60, "12-48 hours: 25% of fare (minimum INR 60)"),
        (4, 12, "PERCENT", 50, 60, "4-12 hours: 50% of fare"),
        (-100000, 4, "PERCENT", 100, 0, "Less than 4 hours: no refund"),
    ], default=True)


def seed_coupons_and_offers(db: Session) -> dict:
    now = utcnow()
    far = now + timedelta(days=365)
    coupons = [
        ("WELCOME10", "10% off your booking (up to INR 300)", "PERCENT", 10, 300, 500, None, 1000, 1),
        ("TRAIN100", "Flat INR 100 off on train tickets above INR 800", "FIXED", 100, None, 800, "TRAIN", None, 5),
        ("BUSFEST", "12% off bus tickets (up to INR 250)", "PERCENT", 12, 250, 400, "BUS", None, 3),
        ("FLYHIGH", "INR 500 off flights above INR 5000", "FIXED", 500, None, 5000, "FLIGHT", 500, 2),
        ("STAYMORE", "15% off hotel stays (up to INR 2000)", "PERCENT", 15, 2000, 3000, "HOTEL", None, 2),
    ]
    created = 0
    by_code = {}
    for code, desc, typ, val, cap, minimum, cat, limit, per_user in coupons:
        c = db.scalar(select(Coupon).where(Coupon.code == code))
        if c is None:
            c = Coupon(code=code, description=desc, discount_type=typ, discount_value=Decimal(val), max_discount=Decimal(cap) if cap else None, min_booking_amount=Decimal(minimum), category=cat,
                       valid_from=now - timedelta(days=1), valid_to=far, usage_limit=limit, per_user_limit=per_user, is_active=True)
            db.add(c)
            db.flush()
            created += 1
        by_code[code] = c
    offers = [
        ("Welcome aboard", "Save 10% on your first booking", "WELCOME10", None, "#0ea5e9", 1), ("Rail rush", "Flat INR 100 off train tickets", "TRAIN100", "TRAIN", "#16a34a", 2),
        ("Bus festival", "12% off on all bus routes", "BUSFEST", "BUS", "#f97316", 3), ("Fly high", "INR 500 off domestic flights", "FLYHIGH", "FLIGHT", "#6366f1", 4),
        ("Stay more, save more", "15% off hotel stays", "STAYMORE", "HOTEL", "#db2777", 5),
    ]
    for title, sub, code, cat, color, order in offers:
        if db.scalar(select(Offer.id).where(Offer.title == title)) is None:
            db.add(Offer(title=title, subtitle=sub, description=f"Use code {code} at checkout.", category=cat, coupon_id=by_code[code].id, banner_color=color, valid_from=now - timedelta(days=1), valid_to=far, sort_order=order))
    db.flush()
    return {"coupons_created": created}
