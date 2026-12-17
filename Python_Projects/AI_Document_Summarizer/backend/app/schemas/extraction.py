from pydantic import BaseModel, Field


class ExtractedSection(BaseModel):
    number: int
    label: str  # "Page 3" for PDFs, "Part 2" for DOCX
    text: str
    characters: int
    words: int


class ExtractionResponse(BaseModel):
    """Result of POST /documents/{id}/extract (matches the example in the brief + a few extra fields)."""

    document_id: int
    filename: str
    document_type: str
    total_pages: int | None = Field(None, description="Real page count (PDF). null for DOCX, which has no fixed pages")
    extracted_pages: int | None = Field(None, description="Pages (PDF) that yielded text")
    empty_pages: list[int] = []
    total_words: int
    total_characters: int
    warnings: list[str] = []
    content: str


class PreviewResponse(BaseModel):
    document_id: int
    filename: str
    document_type: str
    total_pages: int | None
    total_words: int
    total_characters: int
    warnings: list[str] = []
    section_count: int
    page: int
    page_size: int
    sections: list[ExtractedSection]
