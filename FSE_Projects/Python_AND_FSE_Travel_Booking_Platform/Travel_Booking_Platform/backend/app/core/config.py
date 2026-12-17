"""Application settings. All configuration comes from environment variables / backend/.env."""
from __future__ import annotations

import sys
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote
from zoneinfo import ZoneInfo

from pydantic import Field, ValidationError, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
PLACEHOLDER_SECRETS = {"", "change-me", "changeme", "your-secret-key"}


def normalize_database_url(value: str) -> str:
    """Percent-encode the password of a database URL so characters such as '@', '/', ':' or '#' work as typed.

    The host never contains '@', so everything before the LAST '@' (ahead of any '?query') is user:password.
    Already-encoded passwords are left unchanged (the function is idempotent).
    """
    value = value.strip()
    if "://" not in value:
        return value
    scheme, rest = value.split("://", 1)
    base, sep, query = rest.partition("?")
    if "@" not in base:
        return value
    userinfo, hostpart = base.rsplit("@", 1)
    if ":" not in userinfo:
        return value
    user, password = userinfo.split(":", 1)
    return f"{scheme}://{user}:{quote(unquote(password), safe='')}@{hostpart}{sep}{query}"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    app_name: str = "Travel Booking Platform"
    app_timezone: str = "Asia/Kolkata"

    database_url: str
    test_database_url: str = ""

    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(30, gt=0)
    refresh_token_expire_days: int = Field(7, gt=0)

    frontend_react_url: str = "http://localhost:5173"
    frontend_angular_url: str = "http://localhost:4200"
    frontend_nextjs_url: str = "http://localhost:3000"
    extra_cors_origins: str = ""

    payment_mode: str = "mock"  # mock | razorpay | stripe
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""

    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_from: str = "no-reply@travel-platform.local"
    smtp_use_tls: bool = True

    booking_reservation_expiry_minutes: int = Field(10, ge=1, le=120)
    booking_window_days: int = Field(120, ge=1, le=365)
    convenience_fee_percent: float = Field(1.5, ge=0, le=20)
    scheduler_enabled: bool = True
    rate_limit_enabled: bool = True

    storage_directory: str = "storage"
    max_profile_picture_mb: int = Field(3, ge=1, le=20)
    public_api_url: str = "http://localhost:8000"

    @field_validator("jwt_secret_key")
    @classmethod
    def _secret(cls, v: str) -> str:
        if v.strip().lower() in PLACEHOLDER_SECRETS or len(v) < 32:
            raise ValueError('must be a random value of at least 32 characters (python3 -c "import secrets; print(secrets.token_urlsafe(64))")')
        return v

    @field_validator("database_url", "test_database_url")
    @classmethod
    def _db(cls, v: str) -> str:
        return normalize_database_url(v) if v else v

    @field_validator("payment_mode")
    @classmethod
    def _mode(cls, v: str) -> str:
        v = v.strip().lower()
        if v not in {"mock", "razorpay", "stripe"}:
            raise ValueError("must be one of: mock, razorpay, stripe")
        return v

    @field_validator("app_timezone")
    @classmethod
    def _tz(cls, v: str) -> str:
        ZoneInfo(v)  # raises if unknown
        return v

    @model_validator(mode="after")
    def _provider_credentials(self):
        if self.payment_mode == "razorpay" and not (self.razorpay_key_id and self.razorpay_key_secret):
            raise ValueError("PAYMENT_MODE=razorpay requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET")
        if self.payment_mode == "stripe" and not self.stripe_secret_key:
            raise ValueError("PAYMENT_MODE=stripe requires STRIPE_SECRET_KEY")
        return self

    # ---- derived values
    @property
    def tz(self) -> ZoneInfo:
        return ZoneInfo(self.app_timezone)

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def cors_origins(self) -> list[str]:
        items = [self.frontend_react_url, self.frontend_angular_url, self.frontend_nextjs_url]
        items += [o.strip() for o in self.extra_cors_origins.split(",") if o.strip()]
        out: list[str] = []
        for item in items:
            for variant in (item, item.replace("localhost", "127.0.0.1")):
                if variant and variant not in out:
                    out.append(variant.rstrip("/"))
        return out

    @property
    def storage_path(self) -> Path:
        p = Path(self.storage_directory)
        return p if p.is_absolute() else BACKEND_DIR / p

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host)


@lru_cache
def get_settings() -> Settings:
    try:
        return Settings()  # type: ignore[call-arg]
    except ValidationError as exc:
        lines = [f"  - {'.'.join(str(p) for p in e['loc']).upper()}: {e['msg']}" for e in exc.errors()]
        print("Invalid or missing configuration (check backend/.env, see .env.example):\n" + "\n".join(lines), file=sys.stderr)
        raise SystemExit(1) from None


settings = get_settings()
