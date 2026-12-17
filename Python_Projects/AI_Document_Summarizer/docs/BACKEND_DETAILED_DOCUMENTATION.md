# Backend – Detailed Documentation

## Concepts as used in this application
- **FastAPI** – routes are typed functions; FastAPI validates input, serialises `response_model`, generates Swagger. `def` routes run in a thread pool (blocking DB calls are fine); `async def` routes run on the event loop (used where we `await` or attach background tasks).
- **Pydantic v2** – every request/response/option is a model (`schemas/*`); enums restrict values; `model_validator` implements “custom length needs a word count”; `pydantic-settings` loads `.env`.
- **SQLAlchemy 2** – ORM models + synchronous sessions (PyMySQL). Repositories own the queries. Background jobs open their own `SessionLocal()`.
- **Dependency injection** – `Depends(...)` builds repositories/services per request and resolves `get_current_user` from the Bearer token.
- **JWT** – `{sub: user_id, iat, exp}` signed HS256 (PyJWT); bcrypt hashes passwords (`core/security.py`).
- **Middleware / handlers** – request logging adds `X-Request-ID` and logs duration; central handlers convert `AppError`, `HTTPException`, validation and DB errors into `{detail, code}`.
- **File handling** – streamed uploads, server-generated names, signature checks, atomic commit (see `utils/file_*`).
- **pypdf / python-docx / OpenAI SDK / chunking** – see DOCUMENT_EXTRACTION.md and AI_SUMMARIZATION.md.

## Files
### `app/main.py`
Creates the app (title from `APP_NAME`), CORS (origins from env, exposes `Content-Disposition`), logging middleware, error handlers, mounts all routers under `/api`. `lifespan`: creates storage folders (via `file_storage`), sweeps stale `.part/.tmp` files, tests the DB, marks `pending/processing` summaries `failed` (crash recovery), warns if no OpenAI key. DB failure at startup is logged, not fatal, so `/api/health` can report it.

### `core/config.py`
`Settings` – every variable in README, typed and validated. Required: `DATABASE_URL`, `JWT_SECRET_KEY`. Cross-field validation for chunk settings. Properties: `upload_path/extracted_path/generated_path` (relative → absolute against `backend/`), `max_upload_bytes`, `cors_origin_list`, `model_list`, `openai_configured`. Failure prints a readable list and exits.

### `core/exceptions.py`
`AppError(message, code, status_code)` + `BadRequestError 400`, `AuthenticationError 401`, `ForbiddenError 403`, `NotFoundError 404`, `ConflictError 409`, `PayloadTooLargeError 413`, `UnsupportedMediaError 415`, `UnprocessableError 422`, `UpstreamError 502`. Services raise them without knowing HTTP details.

### `core/security.py`, `core/dependencies.py`
Hash/verify password (bcrypt), create/decode JWT. Dependencies: `get_db`, `get_current_user` (own 401 JSON, checks user still active), service factories.

### `database/base.py`, `database/connection.py`
`Base`, `UTCDateTime`; engine (`pool_pre_ping`, `pool_recycle`), `SessionLocal(expire_on_commit=False)`, `get_db`. (A SQLite branch exists only for offline validation.)

### `models/*`
`User`, `Document`, `Summary` (see DATABASE_DOCUMENTATION.md).

### `schemas/*`
`auth.py`, `user.py`; `document.py` (`DocumentOut/List`, `DashboardOut`); `extraction.py` (`ExtractionResponse`, `PreviewResponse`, `ExtractedSection`); `summarization.py` (enums `SummaryType/Length/Style/IncludeOption`, `SummaryOptions`, `GenerateSummaryRequest`, `RegenerateSummaryRequest`, `SummaryPayload` = the JSON the model must return, `OptionCatalog`); `summary.py` (`SummaryOut.from_model` flattens `extras` and adds document stats, `SummaryList`).

### `utils/file_validation.py`
`safe_display_name` (strips directories with `PureWindowsPath`, control chars, caps length), `detect_declared_type` (extension whitelist, `.doc` message, MIME check tolerant of generic types), `verify_signature` (`%PDF-`; DOCX zip must contain `[Content_Types].xml` and `word/document.xml`; zip-bomb limits). *Why*: filename and MIME are attacker-controlled; the content is the only trustworthy signal.

### `utils/file_storage.py`
`FileStorage`: `save_temp` (streams 1 MiB chunks to `.part`, mode 0640, size limit while reading), `commit` (atomic `os.replace`), `upload_file/extracted_file/cache_file` (names validated by regex `^[0-9a-f]{32}\.(pdf|docx)$` → no traversal), `write_json` (temp + replace), `read_json`, `delete_document_files`, `cleanup_stale_partials`. Memory use is constant regardless of file size.

### `utils/token_utils.py`
`count_words`, `estimate_tokens` (see AI_SUMMARIZATION.md).

### `utils/logger.py`, `middleware/error_handler.py`
JSON-lines logging; handlers described above.

### `services/pdf_extraction_service.py`, `services/docx_extraction_service.py`
See DOCUMENT_EXTRACTION.md. Shared dataclasses `Section`, `ExtractionResult` (properties `content`, `total_words`, `total_characters`) and `clean_text` live in the PDF module and are reused by DOCX. Kept as two services (brief requirement) with the same return type so `DocumentService` treats them uniformly.

### `services/document_service.py`
`DocumentService.upload/extract/preview/list/get_owned/delete/to_out`; module functions `run_extraction` (CPU work, called via `run_in_threadpool`) and `load_source_text` (adds `[Page N]` markers for PDFs). Upload order is deliberate: extraction happens on the temp file *before* the commit, so invalid documents never become records or files.

### `services/chunking_service.py`
`ChunkingService.split` → `list[Chunk]`; private `_units`, `_fit`, `_overlap_tail`, `_join`.

### `services/prompts.py`
All prompts and option tables (`TYPE_INSTRUCTIONS`, `STYLE_INSTRUCTIONS`, `LENGTH_WORDS`, `INCLUDE_INSTRUCTIONS`, `final_instructions`, `map_instructions`, `merge_instructions`, `wrap_document`, `target_words`). One place to tune quality.

### `services/openai_service.py`
`OpenAIService` – `generate()`, `resolve_model()`, `ensure_configured()`, `_translate()`; `SUMMARY_JSON_SCHEMA`; `LLMResult(text, total_tokens, truncated)`; `is_reasoning_model()`. Only module importing `openai`.

### `services/summarization_service.py`
`SummarizationService` (request side: `create`, `regenerate`, `get_owned`, `list`, `delete`, cost/validation guards) and `SummaryJob` (background: `run`, `_execute`, `_map`, `_reduce`, `_final`, `_run_all`). `schedule()` keeps strong references to tasks (asyncio holds only weak ones). Why a background task instead of a queue (Celery/Redis)? Redis is excluded by the brief and unnecessary at this scale; the DB row is the durable state, and startup recovery handles restarts.

### `services/export_service.py`
`ExportService.to_txt/to_pdf/to_docx`; `parse_markdown` (headings, bullets, numbered lists, paragraphs), inline `**bold**` handling per format, ReportLab Platypus layout (metadata table, headings, lists, footer with page numbers, PDF metadata), python-docx (core properties, “Light Grid Accent 1” metadata table, real list styles), DejaVu font for Unicode when available.

### `services/auth_service.py`, `repositories/*`
Register/login (duplicate checks, generic errors, timing equalisation); repositories as described in DATABASE_DOCUMENTATION.md.

### `api/routes/*`
`auth.py`, `documents.py` (upload, list, get, delete), `extraction.py` (extract, preview), `summarization.py` (options, generate, list, get, regenerate, delete), `downloads.py`, `history.py` (dashboard), `health.py`. Routes contain no business logic; `generate/regenerate` are `async def` so `asyncio.create_task` has a running loop.

### `migrations/`, `sql/`
Alembic environment + initial migration; plain-SQL equivalents.
