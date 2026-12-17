"""FastAPI application factory / entry point:  uvicorn app.main:app"""
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.routes import auth, chat, conversations, health
from app.core.config import settings
from app.database.connection import engine
from app.middleware.error_handler import register_error_handlers, register_request_logging
from app.utils.logger import get_logger, setup_logging

setup_logging("DEBUG" if settings.app_env == "development" else "INFO")
logger = get_logger("app")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("startup", extra={"env": settings.app_env, "models": settings.model_list})
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("database_connected")
    except Exception as exc:  # noqa: BLE001 - keep serving /api/health so the problem is visible
        logger.error("database_unavailable", extra={"error": str(exc)[:300]})
    if not settings.openai_configured:
        logger.warning("OPENAI_API_KEY is not set: chat endpoints will return 503 until it is configured")
    yield
    engine.dispose()


app = FastAPI(
    title="AI Chatbot API",
    version="1.0.0",
    description="FastAPI backend for the AI Chatbot: JWT auth, conversations, OpenAI streaming chat.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_request_logging(app)
register_error_handlers(app)

api = APIRouter(prefix="/api")
for module in (health, auth, conversations, chat):
    api.include_router(module.router)
app.include_router(api)
