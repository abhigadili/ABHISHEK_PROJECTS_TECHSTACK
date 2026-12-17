from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.models.message import Message


class ChatRepository:
    def __init__(self, db: Session):
        self.db = db

    def add_message(self, conversation_id: int, role: str, content: str, token_usage: int | None = None) -> Message:
        msg = Message(conversation_id=conversation_id, role=role, content=content, token_usage=token_usage)
        self.db.add(msg)
        self.db.commit()
        return msg

    def list_messages(self, conversation_id: int, skip: int = 0, limit: int | None = None) -> list[Message]:
        stmt = select(Message).where(Message.conversation_id == conversation_id).order_by(Message.id).offset(skip)
        if limit is not None:
            stmt = stmt.limit(limit)
        return list(self.db.scalars(stmt).all())

    def count(self, conversation_id: int) -> int:
        return self.db.scalar(select(func.count()).select_from(Message).where(Message.conversation_id == conversation_id)) or 0

    def last_message(self, conversation_id: int) -> Message | None:
        return self.db.scalar(
            select(Message).where(Message.conversation_id == conversation_id).order_by(Message.id.desc()).limit(1)
        )

    def delete_message(self, message: Message) -> None:
        self.db.delete(message)
        self.db.commit()

    def clear(self, conversation_id: int) -> None:
        self.db.execute(delete(Message).where(Message.conversation_id == conversation_id))
        self.db.commit()
