from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.base import utcnow
from app.models.conversation import Conversation


class ConversationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, title: str, model_name: str) -> Conversation:
        conv = Conversation(user_id=user_id, title=title, model_name=model_name)
        self.db.add(conv)
        self.db.commit()
        return conv

    def get_for_user(self, conversation_id: int, user_id: int) -> Conversation | None:
        """Ownership is part of the query: another user's id simply yields None."""
        return self.db.scalar(
            select(Conversation).where(Conversation.id == conversation_id, Conversation.user_id == user_id)
        )

    def list_for_user(self, user_id: int, skip: int, limit: int) -> tuple[list[Conversation], int]:
        total = self.db.scalar(select(func.count()).select_from(Conversation).where(Conversation.user_id == user_id))
        items = self.db.scalars(
            select(Conversation)
            .where(Conversation.user_id == user_id)
            .order_by(Conversation.updated_at.desc(), Conversation.id.desc())
            .offset(skip)
            .limit(limit)
        ).all()
        return list(items), total or 0

    def update(self, conv: Conversation, **fields) -> Conversation:
        for key, value in fields.items():
            setattr(conv, key, value)
        conv.updated_at = utcnow()
        self.db.commit()
        return conv

    def delete(self, conv: Conversation) -> None:
        self.db.delete(conv)
        self.db.commit()
