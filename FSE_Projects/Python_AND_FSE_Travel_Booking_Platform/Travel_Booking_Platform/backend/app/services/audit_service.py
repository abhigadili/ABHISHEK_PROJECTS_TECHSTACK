from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog
from app.utils.datetime_utils import utcnow


def record(db: Session, actor_user_id: int | None, action: str, entity_type: str, entity_id: int | None = None, details: dict | None = None, ip: str | None = None) -> None:
    """Append an audit entry in the caller's transaction (it commits or rolls back with the business change)."""
    db.add(AuditLog(actor_user_id=actor_user_id, action=action, entity_type=entity_type, entity_id=entity_id, details=details or {}, ip_address=ip, created_at=utcnow()))
