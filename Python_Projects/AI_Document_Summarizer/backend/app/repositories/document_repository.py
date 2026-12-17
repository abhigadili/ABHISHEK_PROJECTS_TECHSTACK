from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.summary import Summary


class DocumentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, **fields) -> Document:
        doc = Document(**fields)
        self.db.add(doc)
        self.db.commit()
        return doc

    def get_for_user(self, document_id: int, user_id: int) -> Document | None:
        return self.db.scalar(select(Document).where(Document.id == document_id, Document.user_id == user_id))

    def summary_counts(self, document_ids: list[int]) -> dict[int, int]:
        if not document_ids:
            return {}
        rows = self.db.execute(
            select(Summary.document_id, func.count()).where(Summary.document_id.in_(document_ids)).group_by(Summary.document_id)
        ).all()
        return {doc_id: count for doc_id, count in rows}

    def list_for_user(
        self,
        user_id: int,
        *,
        q: str | None,
        file_type: str | None,
        created_from: datetime | None,
        created_to: datetime | None,
        skip: int,
        limit: int,
    ) -> tuple[list[Document], int]:
        conditions = [Document.user_id == user_id]
        if q:
            escaped = q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")  # user text must not act as LIKE wildcards
            conditions.append(Document.original_filename.like(f"%{escaped}%", escape="\\"))
        if file_type:
            conditions.append(Document.file_type == file_type)
        if created_from:
            conditions.append(Document.created_at >= created_from)
        if created_to:
            conditions.append(Document.created_at <= created_to)
        total = self.db.scalar(select(func.count()).select_from(Document).where(*conditions)) or 0
        items = self.db.scalars(
            select(Document).where(*conditions).order_by(Document.created_at.desc(), Document.id.desc()).offset(skip).limit(limit)
        ).all()
        return list(items), total

    def count_for_user(self, user_id: int) -> int:
        return self.db.scalar(select(func.count()).select_from(Document).where(Document.user_id == user_id)) or 0

    def update(self, doc: Document, **fields) -> Document:
        for key, value in fields.items():
            setattr(doc, key, value)
        self.db.commit()
        return doc

    def delete(self, doc: Document) -> None:
        self.db.delete(doc)
        self.db.commit()
