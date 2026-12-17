"""Summarisation orchestration: validation, background execution, single-pass and map-reduce strategies."""
from __future__ import annotations

import asyncio
import hashlib
import json

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import AppError, BadRequestError, NotFoundError, UnprocessableError, UpstreamError
from app.database.base import utcnow
from app.database.connection import SessionLocal
from app.models.document import Document
from app.models.summary import Summary
from app.repositories.document_repository import DocumentRepository
from app.repositories.summary_repository import SummaryRepository
from app.schemas.summarization import (
    GenerateSummaryRequest,
    IncludeOption,
    RegenerateSummaryRequest,
    SummaryLength,
    SummaryOptions,
    SummaryPayload,
    SummaryStyle,
    SummaryType,
)
from app.services import prompts
from app.services.chunking_service import Chunk, ChunkingService
from app.services.document_service import load_source_text
from app.services.openai_service import OpenAIService, openai_service
from app.utils.file_storage import FileStorage, file_storage
from app.utils.logger import get_logger
from app.utils.token_utils import estimate_tokens

logger = get_logger(__name__)
_background: set[asyncio.Task] = set()  # strong references: asyncio keeps only weak refs to tasks
MAP_PROMPT_VERSION = "v1"  # bump when map prompts change so stale caches are not reused


def schedule(summary_id: int) -> None:
    """Fire-and-forget background run of a summary (the HTTP request returns immediately with 202)."""
    task = asyncio.create_task(SummaryJob(summary_id).run())
    _background.add(task)
    task.add_done_callback(_background.discard)


# =========================================================================== request-side service
class SummarizationService:
    def __init__(self, db: Session, ai: OpenAIService = openai_service):
        self.summaries = SummaryRepository(db)
        self.docs = DocumentRepository(db)
        self.ai = ai

    def _owned_document(self, document_id: int, user_id: int) -> Document:
        doc = self.docs.get_for_user(document_id, user_id)
        if doc is None:
            raise NotFoundError("Document not found", code="document_not_found")
        return doc

    def get_owned(self, summary_id: int, user_id: int) -> Summary:
        summary = self.summaries.get_for_user(summary_id, user_id)
        if summary is None:
            raise NotFoundError("Summary not found", code="summary_not_found")
        return summary

    def create(self, user_id: int, request: GenerateSummaryRequest) -> Summary:
        doc = self._owned_document(request.document_id, user_id)
        options = SummaryOptions(**request.model_dump(exclude={"document_id"}))
        return self._create_for(doc, options)

    def regenerate(self, summary_id: int, user_id: int, overrides: RegenerateSummaryRequest) -> Summary:
        """A regeneration is a NEW summary row (history is kept) that starts from the old one's options."""
        old = self.get_owned(summary_id, user_id)
        merged = {
            "summary_type": old.summary_type,
            "summary_length": old.summary_length,
            "custom_word_count": old.custom_word_count,
            "style": old.style,
            "include": old.include_options or [],
            "model": old.model_name,
        }
        merged.update({k: v for k, v in overrides.model_dump(exclude_unset=True).items() if v is not None})
        return self._create_for(old.document, SummaryOptions(**merged))

    def _create_for(self, doc: Document, options: SummaryOptions) -> Summary:
        # All cheap checks happen before any row is written or any token is spent.
        self.ai.ensure_configured()
        model = self.ai.resolve_model(options.model)
        if doc.extraction_status != "extracted":
            raise UnprocessableError("This document has no extracted text. Re-run extraction first.", code="document_not_extracted")
        if options.summary_length == SummaryLength.custom and (options.custom_word_count or 0) > settings.max_custom_summary_words:
            raise BadRequestError(f"Custom length is limited to {settings.max_custom_summary_words} words.", code="invalid_parameter")
        approx_tokens = max((doc.total_characters or 0) // 3.5, (doc.total_words or 0) * 1.35)
        if approx_tokens > settings.max_chunks * settings.chunk_size:
            raise UnprocessableError(
                f"This document is too large to summarise economically (about {int(approx_tokens):,} tokens; limit "
                f"{settings.max_chunks * settings.chunk_size:,}). Split it or raise MAX_CHUNKS.",
                code="document_too_large",
                status_code=413,
            )
        summary = self.summaries.create(
            document_id=doc.id,
            summary_type=options.summary_type.value,
            summary_length=options.summary_length.value,
            custom_word_count=options.custom_word_count,
            style=options.style.value,
            include_options=[o.value for o in options.include],
            model_name=model,
            processing_status="pending",
        )
        schedule(summary.id)
        return summary

    def list(self, user_id: int, *, document_id: int | None, status: str | None, skip: int, limit: int):
        return self.summaries.list_for_user(user_id, document_id=document_id, status=status, skip=skip, limit=limit)

    def delete(self, summary_id: int, user_id: int) -> None:
        self.summaries.delete(self.get_owned(summary_id, user_id))


# ============================================================================ background job
class SummaryJob:
    """Runs one summary to completion using its own DB session (the request's session is long gone)."""

    def __init__(self, summary_id: int, ai: OpenAIService = openai_service, storage: FileStorage = file_storage):
        self.summary_id = summary_id
        self.ai = ai
        self.storage = storage
        self.tokens = 0

    async def run(self) -> None:
        with SessionLocal() as db:
            repo = SummaryRepository(db)
            summary = repo.get(self.summary_id)
            if summary is None:  # deleted before it started
                return
            try:
                repo.update(summary, processing_status="processing", error_message=None)
                await self._execute(repo, summary)
            except AppError as exc:
                logger.warning("summary_failed", extra={"summary_id": self.summary_id, "code": exc.code})
                self._fail(repo, summary, exc.message)
            except Exception:  # noqa: BLE001
                logger.exception("summary_crashed", extra={"summary_id": self.summary_id})
                self._fail(repo, summary, "Unexpected error while generating the summary.")

    @staticmethod
    def _fail(repo: SummaryRepository, summary: Summary, message: str) -> None:
        try:
            repo.db.rollback()
            if repo.get(summary.id):  # may have been deleted meanwhile
                repo.update(summary, processing_status="failed", error_message=message, completed_at=utcnow())
        except Exception:  # noqa: BLE001
            logger.exception("summary_status_update_failed")

    # ------------------------------------------------------------------ strategy
    async def _execute(self, repo: SummaryRepository, summary: Summary) -> None:
        doc = summary.document
        options = SummaryOptions(
            summary_type=SummaryType(summary.summary_type),
            summary_length=SummaryLength(summary.summary_length),
            custom_word_count=summary.custom_word_count,
            style=SummaryStyle(summary.style),
            include=[IncludeOption(o) for o in (summary.include_options or [])],
            model=summary.model_name,
        )
        text = load_source_text(self.storage, doc.stored_filename)
        if not text.strip():
            raise UnprocessableError("The document has no text to summarise.", code="document_empty")
        tokens = estimate_tokens(text)

        if tokens <= settings.single_pass_token_limit:
            # ---- small document: ONE request with the full text
            repo.update(summary, progress_total=1, progress_done=0, chunk_count=1)
            payload = await self._final(text, options, doc.original_filename, summary.model_name, from_notes=False, parts=None)
            chunks = 1
            repo.update(summary, progress_done=1)
        else:
            # ---- large document: map (summarise every chunk) -> reduce (merge notes) -> final summary
            chunker = ChunkingService(settings.chunk_size, settings.chunk_overlap)
            chunk_list = chunker.split(text)
            if len(chunk_list) > settings.max_chunks:
                raise UnprocessableError(
                    f"The document needs {len(chunk_list)} chunks; the limit is {settings.max_chunks}.", code="document_too_large", status_code=413
                )
            chunks = len(chunk_list)
            repo.update(summary, chunk_count=chunks, progress_total=chunks + 1, progress_done=0)
            notes = await self._map(repo, summary, doc, chunk_list)
            notes = await self._reduce(repo, summary, doc.original_filename, summary.model_name, notes, chunks)
            joined = "\n\n".join(f"### Parts {first}-{last}\n{note}" if first != last else f"### Part {first}\n{note}" for first, last, note in notes)
            payload = await self._final(joined, options, doc.original_filename, summary.model_name, from_notes=True, parts=chunks)
            repo.update(summary, progress_done=summary.progress_total)

        repo.update(
            summary,
            title=(payload.title or doc.original_filename)[:255],
            summary_content=payload.summary.strip(),
            keywords=self._clean(payload.keywords, 20),
            key_takeaways=self._clean(payload.key_takeaways, 15),
            extras={
                "main_topics": self._clean(payload.main_topics, 15),
                "action_items": self._clean(payload.action_items, 30),
                "important_dates_and_figures": self._clean(payload.important_dates_and_figures, 30),
            },
            token_usage=self.tokens,
            chunk_count=chunks,
            processing_status="completed",
            completed_at=utcnow(),
        )
        logger.info("summary_completed", extra={"summary_id": summary.id, "chunks": chunks, "tokens": self.tokens})

    @staticmethod
    def _clean(items: list[str], limit: int) -> list[str]:
        return [i.strip() for i in items if i and i.strip()][:limit]

    # --------------------------------------------------------------------- map
    async def _map(self, repo: SummaryRepository, summary: Summary, doc: Document, chunks: list[Chunk]) -> list[tuple[int, int, str]]:
        """Summarise each chunk independently (type-neutral notes, so the result can be cached and reused)."""
        key = hashlib.sha256(
            f"{MAP_PROMPT_VERSION}|{summary.model_name}|{settings.chunk_size}|{settings.chunk_overlap}|{settings.chunk_summary_words}".encode()
        ).hexdigest()
        cache = self.storage.cache_file(doc.stored_filename, key)
        if cache.exists():
            try:
                cached = json.loads(cache.read_text(encoding="utf-8"))
                if len(cached["notes"]) == len(chunks):
                    logger.info("map_cache_hit", extra={"summary_id": summary.id, "chunks": len(chunks)})
                    repo.update(summary, progress_done=len(chunks))
                    return [(i, i, n) for i, n in enumerate(cached["notes"], start=1)]
            except (ValueError, KeyError, OSError):
                cache.unlink(missing_ok=True)

        notes: dict[int, str] = {}

        async def one(chunk: Chunk) -> None:
            result = await self.ai.generate(
                instructions=prompts.map_instructions(doc.original_filename, chunk.index, chunk.total, settings.chunk_summary_words),
                user_input=prompts.wrap_document(chunk.text),
                model=summary.model_name,
                max_output_tokens=int(settings.chunk_summary_words * 2.2) + 200,
            )
            if not result.text.strip():
                raise UpstreamError(f"The AI returned an empty result for part {chunk.index}.", code="empty_response")
            notes[chunk.index] = result.text.strip()
            self.tokens += result.total_tokens
            repo.update(summary, progress_done=summary.progress_done + 1)

        await self._run_all([one(c) for c in chunks])
        ordered = [notes[i] for i in range(1, len(chunks) + 1)]
        self.storage.write_json(cache, {"notes": ordered})
        return [(i, i, n) for i, n in enumerate(ordered, start=1)]

    # ------------------------------------------------------------------ reduce
    async def _reduce(self, repo, summary, filename: str, model: str, notes: list[tuple[int, int, str]], total_parts: int):
        """Hierarchical merge: while the notes are still too big for one request, merge consecutive notes in groups."""
        level = 0
        while sum(estimate_tokens(n) for _, _, n in notes) > settings.single_pass_token_limit:
            level += 1
            groups: list[list[tuple[int, int, str]]] = [[]]
            used = 0
            for item in notes:
                cost = estimate_tokens(item[2])
                if groups[-1] and used + cost > settings.chunk_size:
                    groups.append([])
                    used = 0
                groups[-1].append(item)
                used += cost
            if len(groups) >= len(notes):
                raise UnprocessableError("The notes could not be condensed further.", code="reduce_failed")
            repo.update(summary, progress_total=summary.progress_total + len(groups))
            merged: dict[int, tuple[int, int, str]] = {}

            async def merge(idx: int, group: list[tuple[int, int, str]]) -> None:
                first, last = group[0][0], group[-1][1]
                body = "\n\n".join(f"### Parts {a}-{b}\n{n}" if a != b else f"### Part {a}\n{n}" for a, b, n in group)
                result = await self.ai.generate(
                    instructions=prompts.merge_instructions(filename, first, last, total_parts, settings.chunk_summary_words),
                    user_input=prompts.wrap_document(body),
                    model=model,
                    max_output_tokens=int(settings.chunk_summary_words * 2.2) + 200,
                )
                if not result.text.strip():
                    raise UpstreamError("The AI returned an empty result while merging notes.", code="empty_response")
                self.tokens += result.total_tokens
                merged[idx] = (first, last, result.text.strip())
                repo.update(summary, progress_done=summary.progress_done + 1)

            await self._run_all([merge(i, g) for i, g in enumerate(groups)])
            notes = [merged[i] for i in range(len(groups))]
            logger.info("reduce_level", extra={"summary_id": summary.id, "level": level, "notes": len(notes)})
        return notes

    # ------------------------------------------------------------------- final
    async def _final(self, text: str, options: SummaryOptions, filename: str, model: str, *, from_notes: bool, parts: int | None) -> SummaryPayload:
        from app.services.openai_service import SUMMARY_JSON_SCHEMA

        words = prompts.target_words(options)
        budget = min(16000, max(1200, int(words * 1.8) + 700))
        instructions = prompts.final_instructions(options, from_notes=from_notes, filename=filename, parts=parts)
        for attempt in (1, 2):
            result = await self.ai.generate(
                instructions=instructions,
                user_input=prompts.wrap_document(text),
                model=model,
                max_output_tokens=budget,
                json_schema=SUMMARY_JSON_SCHEMA,
            )
            self.tokens += result.total_tokens
            try:
                if not result.truncated:
                    return SummaryPayload.model_validate_json(result.text)
            except ValueError:
                logger.warning("summary_json_invalid", extra={"attempt": attempt})
            budget = min(32000, int(budget * 1.7))  # output was cut off or malformed: retry once with a bigger budget
        raise UpstreamError(
            "The AI response was cut off before it was complete. Choose a shorter summary length and try again.", code="summary_truncated"
        )

    @staticmethod
    async def _run_all(coroutines) -> None:
        """Run coroutines concurrently (OpenAIService limits real parallelism); if one fails, cancel the rest
        immediately so we stop paying for work whose result will be discarded."""
        try:
            async with asyncio.TaskGroup() as group:
                for coro in coroutines:
                    group.create_task(coro)
        except ExceptionGroup as eg:
            raise eg.exceptions[0] from None
