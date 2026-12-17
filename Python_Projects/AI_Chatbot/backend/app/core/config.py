"""Application configuration loaded from environment variables / .env file.

Required variables are validated once, at import time of this module, so that a
misconfigured deployment fails immediately with a readable message instead of
failing later in the middle of a request.
"""
from __future__ import annotations

import sys
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote

from pydantic import Field, ValidationError, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
PLACEHOLDER_SECRETS = {"", "change-me", "changeme", "your-secret-key"}

DEFAULT_SYSTEM_PROMPT = (
    "You are a helpful, accurate and concise AI assistant. "
    "Format answers in Markdown and use fenced code blocks (with a language tag) for code."
)


def normalize_database_url(value: str) -> str:
    """Make a DATABASE_URL safe even if the password contains special characters.

    A raw "@", "/", ":" or "#" in the password breaks URL parsing (e.g. "pass@123@localhost" makes
    the host "123@localhost"). The host part never contains "@", so everything before the LAST "@"
    (ahead of any "?query") is user:password, and the password is percent-encoded here. Passwords
    that are already encoded are left unchanged.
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
    encoded = quote(unquote(password), safe="")
    return f"{scheme}://{user}:{encoded}@{hostpart}{sep}{query}"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env", env_file_encoding="utf-8", extra="ignore", case_sensitive=False
    )

    # OpenAI
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    openai_models: str = ""
    openai_timeout_seconds: float = Field(60, gt=0)
    max_context_tokens: int = Field(24000, ge=1000)
    max_output_tokens_limit: int = Field(8192, ge=16)
    system_prompt: str = DEFAULT_SYSTEM_PROMPT

    # Database (required)
    database_url: str

    # Auth (required)
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(60, gt=0)

    # App
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"

    @field_validator("jwt_secret_key")
    @classmethod
    def _check_secret(cls, value: str) -> str:
        if value.strip().lower() in PLACEHOLDER_SECRETS or len(value) < 32:
            raise ValueError(
                "JWT_SECRET_KEY must be set to a random value of at least 32 characters "
                "(python3 -c \"import secrets; print(secrets.token_urlsafe(64))\")"
            )
        return value

    @field_validator("database_url")
    @classmethod
    def _check_db_url(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("DATABASE_URL must not be empty")
        return normalize_database_url(value)

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def model_list(self) -> list[str]:
        models = [m.strip() for m in self.openai_models.split(",") if m.strip()]
        if self.openai_model not in models:
            models.insert(0, self.openai_model)
        return models

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def openai_configured(self) -> bool:
        return bool(self.openai_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    try:
        return Settings()  # type: ignore[call-arg]
    except ValidationError as exc:
        lines = ["Invalid or missing configuration (check backend/.env, see .env.example):"]
        for err in exc.errors():
            name = ".".join(str(p) for p in err["loc"]).upper() or "SETTINGS"
            lines.append(f"  - {name}: {err['msg']}")
        sys.stderr.write("\n".join(lines) + "\n")
        raise SystemExit(1) from None


settings = get_settings()
