from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    original_filename: str
    file_type: str
    file_size: int
    total_pages: int | None
    total_words: int | None
    total_characters: int | None
    extraction_status: str
    extraction_error: str | None
    created_at: datetime
    summary_count: int = 0


class DocumentList(BaseModel):
    items: list[DocumentOut]
    total: int
    skip: int
    limit: int


class DashboardOut(BaseModel):
    total_documents: int
    total_summaries: int
    completed_summaries: int
    recent_documents: list[DocumentOut]
    recent_summaries: list  # list[SummaryOut]; typed loosely to avoid a circular import


class DocumentWithSummaries(DocumentOut):
    summaries: list = []
