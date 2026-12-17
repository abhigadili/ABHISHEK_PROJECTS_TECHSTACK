"""Document use-cases: upload (validate -> store -> extract -> persist), re-extract, preview, list, delete."""
from __future__ import annotations

from datetime import datetime
from pathlib import Path

from fastapi import UploadFile
from fastapi.concurrency import run_in_threadpool

from app.core.exceptions import NotFoundError
from app.models.document import Document
from app.repositories.document_repository import DocumentRepository
from app.schemas.document import DocumentOut
from app.schemas.extraction import ExtractedSection, ExtractionResponse, PreviewResponse
from app.services.docx_extraction_service import DocxExtractionService
from app.services.pdf_extraction_service import ExtractionResult, PdfExtractionService
from app.utils.file_storage import FileStorage, file_storage
from app.utils.file_validation import detect_declared_type, safe_display_name, verify_signature
from app.utils.logger import get_logger
from app.utils.token_utils import count_words

logger = get_logger(__name__)
_pdf = PdfExtractionService()
_docx = DocxExtractionService()


def run_extraction(path: Path, file_type: str) -> ExtractionResult:
    """CPU-bound parsing: always called through run_in_threadpool so the event loop stays responsive."""
    return (_pdf if file_type == "pdf" else _docx).extract(path)


def _to_json(result: ExtractionResult) -> dict:
    return {
        "document_type": result.document_type,
        "warnings": result.warnings,
        "empty_pages": result.empty_pages,
        "sections": [{"number": s.number, "label": s.label, "text": s.text} for s in result.sections],
    }


def load_source_text(storage: FileStorage, stored_filename: str) -> str:
    """Full extracted text for summarisation. PDF pages get '[Page N]' markers so summaries can reference pages."""
    data = storage.read_json(storage.extracted_file(stored_filename))
    if data["document_type"] == "pdf":
        return "\n\n".join(f"[Page {s['number']}]\n{s['text']}" for s in data["sections"] if s["text"].strip())
    return "\n\n".join(s["text"] for s in data["sections"] if s["text"].strip())


class DocumentService:
    def __init__(self, docs: DocumentRepository, storage: FileStorage = file_storage):
        self.docs = docs
        self.storage = storage

    # ---------------------------------------------------------------- queries
    def get_owned(self, document_id: int, user_id: int) -> Document:
        doc = self.docs.get_for_user(document_id, user_id)
        if doc is None:
            raise NotFoundError("Document not found", code="document_not_found")
        return doc

    def to_out(self, doc: Document, summary_count: int | None = None) -> DocumentOut:
        out = DocumentOut.model_validate(doc)
        out.summary_count = summary_count if summary_count is not None else self.docs.summary_counts([doc.id]).get(doc.id, 0)
        return out

    def list(self, user_id: int, *, q: str | None, file_type: str | None, created_from: datetime | None,
             created_to: datetime | None, skip: int, limit: int) -> tuple[list[DocumentOut], int]:
        items, total = self.docs.list_for_user(
            user_id, q=q, file_type=file_type, created_from=created_from, created_to=created_to, skip=skip, limit=limit
        )
        counts = self.docs.summary_counts([d.id for d in items])
        return [self.to_out(d, counts.get(d.id, 0)) for d in items], total

    # ----------------------------------------------------------------- upload
    async def upload(self, user_id: int, upload: UploadFile) -> Document:
        display_name = safe_display_name(upload.filename)
        file_type = detect_declared_type(upload.filename, upload.content_type)  # extension + declared MIME
        temp = await self.storage.save_temp(upload)  # streamed, size-limited
        stored_name = None
        try:
            verify_signature(temp.path, file_type)  # real content check
            result = await run_in_threadpool(run_extraction, temp.path, file_type)  # invalid/encrypted/scanned files stop here
            stored_name = self.storage.new_stored_name(file_type)
            final_path = self.storage.commit(temp, stored_name)
            self.storage.write_json(self.storage.extracted_file(stored_name), _to_json(result))
            doc = self.docs.create(
                user_id=user_id,
                original_filename=display_name,
                stored_filename=stored_name,
                file_type=file_type,
                file_size=temp.size,
                total_pages=result.total_pages,
                total_words=result.total_words,
                total_characters=result.total_characters,
                extraction_status="extracted",
                storage_path=str(final_path),
            )
        except BaseException:
            self.storage.discard(temp.path)  # nothing may be left behind on any failure
            if stored_name:
                self.storage.delete_document_files(stored_name)
            raise
        logger.info("document_uploaded", extra={"document_id": doc.id, "type": file_type, "bytes": temp.size})
        return doc

    # ------------------------------------------------------------ (re)extract
    async def extract(self, document_id: int, user_id: int) -> ExtractionResponse:
        doc = self.get_owned(document_id, user_id)
        try:
            path = self.storage.upload_file(doc.stored_filename)
            if not path.exists():
                raise NotFoundError("The stored file is missing on the server. Please upload the document again.", code="file_missing")
            result = await run_in_threadpool(run_extraction, path, doc.file_type)
        except Exception as exc:
            self.docs.update(doc, extraction_status="failed", extraction_error=str(getattr(exc, "message", exc))[:1000])
            raise
        self.storage.write_json(self.storage.extracted_file(doc.stored_filename), _to_json(result))
        self.docs.update(
            doc,
            total_pages=result.total_pages,
            total_words=result.total_words,
            total_characters=result.total_characters,
            extraction_status="extracted",
            extraction_error=None,
        )
        return ExtractionResponse(
            document_id=doc.id,
            filename=doc.original_filename,
            document_type=doc.file_type,
            total_pages=result.total_pages,
            extracted_pages=result.extracted_pages,
            empty_pages=result.empty_pages,
            total_words=result.total_words,
            total_characters=result.total_characters,
            warnings=result.warnings,
            content=result.content,
        )

    # ---------------------------------------------------------------- preview
    def preview(self, document_id: int, user_id: int, page: int, page_size: int) -> PreviewResponse:
        doc = self.get_owned(document_id, user_id)
        data = self.storage.read_json(self.storage.extracted_file(doc.stored_filename))
        sections = data["sections"]
        window = sections[(page - 1) * page_size : page * page_size]
        return PreviewResponse(
            document_id=doc.id,
            filename=doc.original_filename,
            document_type=doc.file_type,
            total_pages=doc.total_pages,
            total_words=doc.total_words or 0,
            total_characters=doc.total_characters or 0,
            warnings=data.get("warnings", []),
            section_count=len(sections),
            page=page,
            page_size=page_size,
            sections=[
                ExtractedSection(number=s["number"], label=s["label"], text=s["text"], characters=len(s["text"]), words=count_words(s["text"]))
                for s in window
            ],
        )

    # ----------------------------------------------------------------- delete
    def delete(self, document_id: int, user_id: int) -> None:
        doc = self.get_owned(document_id, user_id)
        stored = doc.stored_filename
        self.docs.delete(doc)  # cascades to summaries
        self.storage.delete_document_files(stored)
