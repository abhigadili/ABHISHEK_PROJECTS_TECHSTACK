from sqlalchemy import func, select, update
from sqlalchemy.orm import Session, joinedload

from app.database.base import utcnow
from app.models.document import Document
from app.models.summary import Summary


class SummaryRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, **fields) -> Summary:
        summary = Summary(**fields)
        self.db.add(summary)
        self.db.commit()
        return summary

    def get_for_user(self, summary_id: int, user_id: int) -> Summary | None:
        """Ownership via the parent document."""
        return self.db.scalar(
            select(Summary)
            .join(Document, Summary.document_id == Document.id)
            .where(Summary.id == summary_id, Document.user_id == user_id)
            .options(joinedload(Summary.document))
        )

    def get(self, summary_id: int) -> Summary | None:
        return self.db.scalar(select(Summary).where(Summary.id == summary_id).options(joinedload(Summary.document)))

    def list_for_user(
        self, user_id: int, *, document_id: int | None, status: str | None, skip: int, limit: int
    ) -> tuple[list[Summary], int]:
        conditions = [Document.user_id == user_id]
        if document_id:
            conditions.append(Summary.document_id == document_id)
        if status:
            conditions.append(Summary.processing_status == status)
        base = select(Summary).join(Document, Summary.document_id == Document.id).where(*conditions)
        total = self.db.scalar(select(func.count()).select_from(base.subquery())) or 0
        items = self.db.scalars(
            base.options(joinedload(Summary.document)).order_by(Summary.created_at.desc(), Summary.id.desc()).offset(skip).limit(limit)
        ).all()
        return list(items), total

    def count_for_user(self, user_id: int, status: str | None = None) -> int:
        stmt = select(func.count()).select_from(Summary).join(Document, Summary.document_id == Document.id).where(Document.user_id == user_id)
        if status:
            stmt = stmt.where(Summary.processing_status == status)
        return self.db.scalar(stmt) or 0

    def update(self, summary: Summary, **fields) -> Summary:
        for key, value in fields.items():
            setattr(summary, key, value)
        self.db.commit()
        return summary

    def delete(self, summary: Summary) -> None:
        self.db.delete(summary)
        self.db.commit()

    def fail_unfinished(self, reason: str) -> int:
        """At startup: summaries left 'pending/processing' by a crashed/restarted server can never finish."""
        result = self.db.execute(
            update(Summary)
            .where(Summary.processing_status.in_(("pending", "processing")))
            .values(processing_status="failed", error_message=reason, completed_at=utcnow())
        )
        self.db.commit()
        return result.rowcount or 0
