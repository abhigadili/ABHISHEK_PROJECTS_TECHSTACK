from fastapi import APIRouter, Response, status
from sqlalchemy import text

from app.core.config import settings
from app.database.connection import engine

router = APIRouter(tags=["Health"])


@router.get("/health")
def health(response: Response):
    db_ok = True
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001
        db_ok = False
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return {
        "status": "ok" if db_ok else "degraded",
        "database": "up" if db_ok else "down",
        "openai_configured": settings.openai_configured,
        "environment": settings.app_env,
    }
