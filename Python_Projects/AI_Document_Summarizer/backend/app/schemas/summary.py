from datetime import datetime
from typing import Any

from pydantic import BaseModel

from app.models.summary import Summary


class SummaryOut(BaseModel):
    id: int
    document_id: int
    document_filename: str | None = None
    document_type: str | None = None
    document_pages: int | None = None
    document_words: int | None = None
    document_characters: int | None = None
    summary_type: str
    summary_length: str
    custom_word_count: int | None
    style: str
    include_options: list[str] = []
    model_name: str
    title: str | None
    summary_content: str | None
    keywords: list[str] = []
    key_takeaways: list[str] = []
    main_topics: list[str] = []
    action_items: list[str] = []
    important_dates_and_figures: list[str] = []
    summary_words: int | None = None
    token_usage: int | None
    chunk_count: int | None
    progress_done: int
    progress_total: int
    processing_status: str
    error_message: str | None
    created_at: datetime
    completed_at: datetime | None

    @classmethod
    def from_model(cls, s: Summary) -> "SummaryOut":
        extras: dict[str, Any] = s.extras or {}
        doc = s.document
        return cls(
            id=s.id,
            document_id=s.document_id,
            document_filename=doc.original_filename if doc else None,
            document_type=doc.file_type if doc else None,
            document_pages=doc.total_pages if doc else None,
            document_words=doc.total_words if doc else None,
            document_characters=doc.total_characters if doc else None,
            summary_type=s.summary_type,
            summary_length=s.summary_length,
            custom_word_count=s.custom_word_count,
            style=s.style,
            include_options=s.include_options or [],
            model_name=s.model_name,
            title=s.title,
            summary_content=s.summary_content,
            keywords=s.keywords or [],
            key_takeaways=s.key_takeaways or [],
            main_topics=extras.get("main_topics", []),
            action_items=extras.get("action_items", []),
            important_dates_and_figures=extras.get("important_dates_and_figures", []),
            summary_words=len(s.summary_content.split()) if s.summary_content else None,
            token_usage=s.token_usage,
            chunk_count=s.chunk_count,
            progress_done=s.progress_done,
            progress_total=s.progress_total,
            processing_status=s.processing_status,
            error_message=s.error_message,
            created_at=s.created_at,
            completed_at=s.completed_at,
        )


class SummaryList(BaseModel):
    items: list[SummaryOut]
    total: int
    skip: int
    limit: int
