from sqlalchemy import inspect, text

from app.database.connection import engine
from app.database.base import Base
import app.models  # noqa: F401


def test_schema_matches_models():
    tables = set(inspect(engine).get_table_names())
    assert set(Base.metadata.tables) <= tables and len(Base.metadata.tables) >= 60


def test_isolation_level_and_charset(db):
    assert db.execute(text("SELECT @@transaction_isolation")).scalar() == "READ-COMMITTED"
    assert db.execute(text("SELECT @@character_set_database")).scalar() == "utf8mb4"


def test_unique_constraints_protect_integrity(db):
    from sqlalchemy.exc import IntegrityError
    from app.models.train import TrainStation

    db.add(TrainStation(code="NDLS", name="dup", city="x", state="y"))
    try:
        db.flush()
        raised = False
    except IntegrityError:
        raised = True
    db.rollback()
    assert raised


def test_roles_and_permissions_seeded(db):
    from app.models.role import Role

    assert {r.name for r in db.query(Role)} >= {"SUPER_ADMIN", "ADMIN", "CUSTOMER", "SUPPORT_AGENT", "TRAVEL_OPERATOR", "HOTEL_MANAGER"}
