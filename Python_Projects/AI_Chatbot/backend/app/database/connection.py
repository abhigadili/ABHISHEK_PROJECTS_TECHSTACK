"""Engine / session factory and the FastAPI session dependency."""
from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings

_url = settings.database_url
_kwargs: dict = {"pool_pre_ping": True, "pool_recycle": 1800}
if _url.startswith("sqlite"):  # only used for offline validation, not a supported deployment target
    _kwargs = {"connect_args": {"check_same_thread": False}}

engine = create_engine(_url, **_kwargs)

if _url.startswith("sqlite"):

    @event.listens_for(engine, "connect")
    def _fk_pragma(dbapi_conn, _):  # enforce FK cascades like MySQL/InnoDB does
        dbapi_conn.execute("PRAGMA foreign_keys=ON")


SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
