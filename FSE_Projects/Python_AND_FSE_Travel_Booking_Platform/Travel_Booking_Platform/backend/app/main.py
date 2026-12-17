from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.api.v1.api import api_router
from app.core.config import settings
from app.core.logging_config import configure_logging, get_logger
from app.database.session import SessionLocal
from app.middleware.error_handler import register_error_handlers
from app.middleware.request_logging import RequestLoggingMiddleware
from app.services.auth_service import ensure_roles_seeded

log = get_logger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    for sub in ("public/profile", "public/hotels", "public/airlines", "tickets"):
        (settings.storage_path / sub).mkdir(parents=True, exist_ok=True)
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
            ensure_roles_seeded(db)
    except Exception as exc:  # noqa: BLE001 - keep the API up so /health can report the problem
        log.error("startup_database_check_failed", extra={"error": type(exc).__name__})
    scheduler = None
    if settings.scheduler_enabled:
        from app.tasks.scheduler import start_scheduler

        scheduler = start_scheduler()
    log.info("started", extra={"env": settings.app_env, "payment_mode": settings.payment_mode})
    yield
    if scheduler:
        scheduler.shutdown(wait=False)


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description=(
            "Shared backend for the React, Angular and Next.js travel booking frontends. "
            "Train, bus, flight and hotel availability is **simulated local demonstration inventory**, "
            "and PAYMENT_MODE=mock is a **simulation** (no real money moves)."
        ),
        lifespan=lifespan,
    )
    app.add_middleware(RequestLoggingMiddleware)
    app.add_middleware(
        CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], allow_headers=["Authorization", "Content-Type", "Idempotency-Key", "X-Request-ID"],
        expose_headers=["Content-Disposition", "X-Request-ID"],
    )
    register_error_handlers(app)
    app.include_router(api_router)
    public_dir = settings.storage_path / "public"
    public_dir.mkdir(parents=True, exist_ok=True)
    app.mount("/media", StaticFiles(directory=public_dir), name="media")

    @app.get("/health", tags=["Health"])
    def health():
        db_ok = True
        try:
            with SessionLocal() as db:
                db.execute(text("SELECT 1"))
        except Exception:  # noqa: BLE001
            db_ok = False
        return {"status": "ok" if db_ok else "degraded", "database": "up" if db_ok else "down", "payment_mode": settings.payment_mode,
                "payments_are_simulated": settings.payment_mode == "mock", "inventory": "SIMULATED_LOCAL_INVENTORY"}

    return app


app = create_app()
