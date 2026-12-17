"""FastAPI entry point:  uvicorn app.main:app"""
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.routes import auth, documents, downloads, extraction, health, history, summarization
from app.core.config import settings
from app.database.connection import SessionLocal, engine
from app.middleware.error_handler import register_error_handlers, register_request_logging
from app.repositories.summary_repository import SummaryRepository
from app.utils.file_storage import file_storage
from app.utils.logger import get_logger, setup_logging

setup_logging("DEBUG" if settings.app_env == "development" else "INFO")
logger = get_logger("app")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("startup", extra={"env": settings.app_env, "models": settings.model_list, "upload_dir": str(settings.upload_path)})
    removed = file_storage.cleanup_stale_partials()
    if removed:
        logger.info("stale_partial_files_removed", extra={"count": removed})
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
            stale = SummaryRepository(db).fail_unfinished("The server was restarted while this summary was being generated. Please regenerate it.")
            if stale:
                logger.warning("unfinished_summaries_marked_failed", extra={"count": stale})
        logger.info("database_connected")
    except Exception as exc:  # noqa: BLE001 - keep serving /api/health so the problem is visible
        logger.error("database_unavailable", extra={"error": str(exc)[:300]})
    if not settings.openai_configured:
        logger.warning("OPENAI_API_KEY is not set: summary generation will return 503 until it is configured")
    yield
    engine.dispose()


app = FastAPI(
    title=settings.app_name + " API",
    version="1.0.0",
    description="Upload PDF/DOCX documents, extract their text and generate AI summaries (OpenAI), with history and TXT/PDF/DOCX export.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)
register_request_logging(app)
register_error_handlers(app)

api = APIRouter(prefix="/api")
for module in (health, auth, documents, extraction, summarization, downloads, history):
    api.include_router(module.router)
app.include_router(api)
