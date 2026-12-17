"""Engine creation. MySQL (PyMySQL) is the supported database."""
from __future__ import annotations

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine

from app.core.config import settings


def make_engine(url: str, **kwargs) -> Engine:
    return create_engine(
        url,
        pool_pre_ping=True,
        pool_recycle=1800,
        pool_size=kwargs.pop("pool_size", 10),
        max_overflow=kwargs.pop("max_overflow", 20),
        isolation_level="READ COMMITTED",  # avoids gap-lock deadlocks; row locks still serialise inventory updates
        **kwargs,
    )


engine = make_engine(settings.database_url)
