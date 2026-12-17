"""Typed application errors. Services raise these; handlers turn them into {detail, code} JSON."""
from __future__ import annotations


class AppError(Exception):
    status_code = 400
    code = "bad_request"

    def __init__(self, message: str, code: str | None = None, status_code: int | None = None, extra: dict | None = None):
        super().__init__(message)
        self.message = message
        if code:
            self.code = code
        if status_code:
            self.status_code = status_code
        self.extra = extra or {}


class BadRequestError(AppError):
    status_code, code = 400, "bad_request"


class AuthenticationError(AppError):
    status_code, code = 401, "not_authenticated"


class ForbiddenError(AppError):
    status_code, code = 403, "forbidden"


class NotFoundError(AppError):
    status_code, code = 404, "not_found"


class ConflictError(AppError):
    status_code, code = 409, "conflict"


class UnprocessableError(AppError):
    status_code, code = 422, "unprocessable"


class RateLimitError(AppError):
    status_code, code = 429, "rate_limited"


class ProviderError(AppError):
    """An external provider (payment gateway, SMTP) failed."""

    status_code, code = 502, "provider_error"


class InventoryUnavailableError(ConflictError):
    code = "inventory_unavailable"


class ReservationExpiredError(AppError):
    status_code, code = 410, "reservation_expired"


class InvalidTransitionError(ConflictError):
    code = "invalid_status_transition"
