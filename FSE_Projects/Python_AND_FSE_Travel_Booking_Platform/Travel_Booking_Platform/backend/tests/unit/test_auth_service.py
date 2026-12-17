import pytest

from app.core.exceptions import AppError
from app.core.security import create_access_token, decode_access_token, hash_password, validate_password_strength, verify_password


def test_hash_and_verify():
    h = hash_password("Abcdef@123")
    assert h != "Abcdef@123" and verify_password("Abcdef@123", h) and not verify_password("nope", h)


@pytest.mark.parametrize("pw", ["short1", "allletters", "12345678", "x" * 80 + "1a"])
def test_weak_passwords_rejected(pw):
    with pytest.raises(AppError):
        validate_password_strength(pw)


def test_jwt_roundtrip_and_tamper():
    token, _ = create_access_token(42, ["CUSTOMER"])
    assert decode_access_token(token)["sub"] == "42"
    with pytest.raises(AppError):
        decode_access_token(token[:-3] + "abc")
