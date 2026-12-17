"""Application configuration (environment variables / .env). Validated once at import time."""
from __future__ import annotations

import sys
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote

from pydantic import Field, ValidationError, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
PLACEHOLDER_SECRETS = {"", "change-me", "changeme", "your-secret-key"}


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
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    app_name: str = "AI Document Summarizer"

    # OpenAI
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    openai_models: str = ""
    openai_timeout_seconds: float = Field(120, gt=0)
    max_concurrent_requests: int = Field(3, ge=1, le=16)

    # Database + auth (required)
    database_url: str
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(480, gt=0)

    # Files
    max_upload_size_mb: int = Field(20, ge=1, le=500)
    upload_directory: str = "storage/uploads"
    extracted_directory: str = "storage/extracted"
    generated_directory: str = "storage/generated"
    max_pdf_pages: int = Field(1000, ge=1)

    # Chunking (estimated tokens)
    chunk_size: int = Field(6000, ge=500)
    chunk_overlap: int = Field(300, ge=0)
    single_pass_token_limit: int = Field(12000, ge=1000)
    max_chunks: int = Field(80, ge=1)
    chunk_summary_words: int = Field(250, ge=50, le=1000)
    max_custom_summary_words: int = Field(2000, ge=100)

    cors_origins: str = "http://localhost:4200"

    @field_validator("jwt_secret_key")
    @classmethod
    def _secret(cls, v: str) -> str:
        if v.strip().lower() in PLACEHOLDER_SECRETS or len(v) < 32:
            raise ValueError(
                "must be a random value of at least 32 characters "
                '(python3 -c "import secrets; print(secrets.token_urlsafe(64))")'
            )
        return v

    @field_validator("database_url")
    @classmethod
    def _db(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("must not be empty")
        return normalize_database_url(v)

    @model_validator(mode="after")
    def _chunk_relations(self):
        if self.chunk_overlap >= self.chunk_size // 2:
            raise ValueError("CHUNK_OVERLAP must be smaller than half of CHUNK_SIZE")
        if self.single_pass_token_limit < self.chunk_size:
            raise ValueError("SINGLE_PASS_TOKEN_LIMIT must be >= CHUNK_SIZE")
        return self

    # ---- derived values -------------------------------------------------
    @staticmethod
    def _resolve(path: str) -> Path:
        p = Path(path).expanduser()
        return (p if p.is_absolute() else BACKEND_DIR / p).resolve()

    @property
    def upload_path(self) -> Path:
        return self._resolve(self.upload_directory)

    @property
    def extracted_path(self) -> Path:
        return self._resolve(self.extracted_directory)

    @property
    def generated_path(self) -> Path:
        return self._resolve(self.generated_directory)

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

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
