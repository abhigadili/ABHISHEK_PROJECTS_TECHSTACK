from __future__ import annotations

from datetime import datetime

from sqlalchemy import JSON, ForeignKey, Index, Integer, String, Text
from sqlalchemy.dialects import mysql
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, UTCDateTime, utcnow

LongText = Text().with_variant(mysql.MEDIUMTEXT(), "mysql")


class Summary(Base):
    __tablename__ = "summaries"
    __table_args__ = (
        Index("ix_summaries_document", "document_id", "created_at"),
        Index("ix_summaries_status", "processing_status"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    summary_type: Mapped[str] = mapped_column(String(30), nullable=False)
    summary_length: Mapped[str] = mapped_column(String(20), nullable=False)
    custom_word_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    style: Mapped[str] = mapped_column(String(30), nullable=False, default="professional")
    include_options: Mapped[list | None] = mapped_column(JSON, nullable=True)  # requested extras, e.g. ["keywords","action_items"]
    model_name: Mapped[str] = mapped_column(String(100), nullable=False)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    summary_content: Mapped[str | None] = mapped_column(LongText, nullable=True)  # Markdown
    keywords: Mapped[list | None] = mapped_column(JSON, nullable=True)
    key_takeaways: Mapped[list | None] = mapped_column(JSON, nullable=True)
    extras: Mapped[dict | None] = mapped_column(JSON, nullable=True)  # main_topics, action_items, dates_and_figures
    token_usage: Mapped[int | None] = mapped_column(Integer, nullable=True)
    chunk_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    progress_done: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    progress_total: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    processing_status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, nullable=False, default=utcnow)
    completed_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)

    document = relationship("Document", back_populates="summaries")
