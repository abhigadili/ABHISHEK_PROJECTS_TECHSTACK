from __future__ import annotations

import re

from app.core.exceptions import BadRequestError

_PHONE = re.compile(r"^\+?[0-9][0-9 \-]{7,17}$")
_NAME = re.compile(r"^[A-Za-z][A-Za-z .'\-]{0,118}$")


def validate_phone(value: str) -> str:
    value = value.strip()
    if not _PHONE.match(value):
        raise ValueError("Enter a valid phone number (8-15 digits, optional leading +)")
    return value


def validate_person_name(value: str) -> str:
    value = " ".join(value.split())
    if not _NAME.match(value):
        raise ValueError("Name may contain only letters, spaces, apostrophes, dots and hyphens")
    return value


def require(condition: bool, message: str, code: str = "validation_error") -> None:
    if not condition:
        raise BadRequestError(message, code=code)
