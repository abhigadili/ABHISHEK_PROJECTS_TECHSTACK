"""Human friendly, non-guessable booking references."""
from __future__ import annotations

import secrets
import string

from app.utils.datetime_utils import utcnow

_ALNUM = string.ascii_uppercase.replace("O", "").replace("I", "") + "23456789"
PREFIX = {"TRAIN": "TR", "BUS": "BS", "FLIGHT": "FL", "HOTEL": "HT"}


def _rand(n: int, alphabet: str = _ALNUM) -> str:
    return "".join(secrets.choice(alphabet) for _ in range(n))


def booking_reference(category: str) -> str:
    return f"{PREFIX[category]}{_rand(8)}"


def train_pnr() -> str:
    return "".join(secrets.choice(string.digits) for _ in range(10))


def flight_pnr() -> str:
    return _rand(6)


def order_number() -> str:
    return f"ORD-{utcnow():%y%m%d}-{_rand(6)}"


def payment_ref() -> str:
    return f"PAY-{_rand(12)}"


def refund_ref() -> str:
    return f"RFD-{_rand(12)}"


def cancellation_ref() -> str:
    return f"CAN-{_rand(10)}"


def ticket_number(airline_code: str) -> str:
    return f"{airline_code}-{''.join(secrets.choice(string.digits) for _ in range(10))}"
