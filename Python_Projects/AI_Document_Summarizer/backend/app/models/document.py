from __future__ import annotations

from datetime import datetime

from sqlalchemy import BigInteger, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, UTCDateTime, utcnow


class Document(Base):
    """Metadata of an uploaded file. The binary lives on disk (storage/uploads), the extracted text in storage/extracted."""

    __tablename__ = "documents"
    __table_args__ = (
        Index("ix_documents_user_created", "user_id", "created_at"),
        Index("ix_documents_user_type", "user_id", "file_type"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    stored_filename: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)  # server-generated uuid.ext
    file_type: Mapped[str] = mapped_column(String(10), nullable=False)  # "pdf" | "docx"
    file_size: Mapped[int] = mapped_column(BigInteger, nullable=False)
    total_pages: Mapped[int | None] = mapped_column(Integer, nullable=True)  # PDFs only
    total_words: Mapped[int | None] = mapped_column(Integer, nullable=True)
    total_characters: Mapped[int | None] = mapped_column(Integer, nullable=True)
    extraction_status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    extraction_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False)  # informational; paths are re-derived from stored_filename
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, nullable=False, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(UTCDateTime, nullable=False, default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="documents")
    summaries = relationship(
        "Summary", back_populates="document", cascade="all, delete-orphan", passive_deletes=True, order_by="Summary.id.desc()"
    )
