"""Uniform error bodies: {"detail": str, "code": str, "errors"?: [...]}. Stack traces never reach clients."""
from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DBAPIError, IntegrityError, OperationalError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import AppError
from app.core.logging_config import get_logger

log = get_logger("errors")


def _body(detail: str, code: str, request: Request, errors: list | None = None) -> dict:
    body = {"detail": detail, "code": code, "request_id": getattr(request.state, "request_id", None)}
    if errors:
        body["errors"] = errors
    return body


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def app_error(request: Request, exc: AppError):
        headers = {"Retry-After": str(exc.extra["retry_after"])} if "retry_after" in exc.extra else None
        return JSONResponse(_body(exc.message, exc.code, request), status_code=exc.status_code, headers=headers)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        errors = [{"field": ".".join(str(p) for p in e["loc"] if p not in ("body", "query", "path")), "message": e["msg"].removeprefix("Value error, ")} for e in exc.errors()]
        first = errors[0]["message"] if errors else "Invalid request"
        return JSONResponse(_body(first, "validation_error", request, errors), status_code=422)

    @app.exception_handler(StarletteHTTPException)
    async def http_error(request: Request, exc: StarletteHTTPException):
        code = {404: "not_found", 405: "method_not_allowed", 401: "not_authenticated", 403: "forbidden"}.get(exc.status_code, "http_error")
        return JSONResponse(_body(str(exc.detail), code, request), status_code=exc.status_code)

    @app.exception_handler(IntegrityError)
    async def integrity_error(request: Request, exc: IntegrityError):
        log.warning("integrity_error", extra={"path": request.url.path, "error": str(exc.orig)[:200]})
        return JSONResponse(_body("The request conflicts with existing data.", "conflict", request), status_code=409)

    @app.exception_handler(OperationalError)
    async def db_unavailable(request: Request, exc: OperationalError):
        log.error("database_unavailable", extra={"path": request.url.path, "error": str(exc.orig)[:200]})
        return JSONResponse(_body("The service is temporarily unavailable. Please try again.", "service_unavailable", request), status_code=503)

    @app.exception_handler(DBAPIError)
    async def db_error(request: Request, exc: DBAPIError):
        log.error("database_error", extra={"path": request.url.path, "error": str(exc.orig)[:200]})
        return JSONResponse(_body("A database error occurred.", "database_error", request), status_code=500)

    @app.exception_handler(Exception)
    async def unhandled(request: Request, exc: Exception):
        log.exception("unhandled_error", extra={"path": request.url.path})
        return JSONResponse(_body("An unexpected error occurred.", "internal_error", request), status_code=500)
