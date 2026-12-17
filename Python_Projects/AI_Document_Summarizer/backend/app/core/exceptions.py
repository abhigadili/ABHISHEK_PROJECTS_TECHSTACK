"""Domain exceptions. Services raise these; the error-handler middleware turns them into HTTP responses."""


class AppError(Exception):
    status_code = 500
    code = "internal_error"

    def __init__(self, message: str, *, code: str | None = None, status_code: int | None = None):
        super().__init__(message)
        self.message = message
        if code:
            self.code = code
        if status_code:
            self.status_code = status_code


class BadRequestError(AppError):
    status_code = 400
    code = "bad_request"


class AuthenticationError(AppError):
    status_code = 401
    code = "unauthorized"


class ForbiddenError(AppError):
    status_code = 403
    code = "forbidden"


class NotFoundError(AppError):
    status_code = 404
    code = "not_found"


class ConflictError(AppError):
    status_code = 409
    code = "conflict"


class UpstreamError(AppError):
    """Failure while talking to OpenAI (status/code are chosen per failure type)."""

    status_code = 502
    code = "upstream_error"


class PayloadTooLargeError(AppError):
    status_code = 413
    code = "file_too_large"


class UnsupportedMediaError(AppError):
    status_code = 415
    code = "unsupported_file_type"


class UnprocessableError(AppError):
    """The request is well-formed but the content cannot be processed (corrupt/encrypted/empty file ...)."""

    status_code = 422
    code = "unprocessable"
