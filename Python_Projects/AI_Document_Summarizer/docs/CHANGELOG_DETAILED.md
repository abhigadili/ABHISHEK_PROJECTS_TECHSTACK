# Detailed Changelog – AI Document Summarizer

Maintained during development: each entry was appended right after the change was made and verified. Date of all entries: 2026-12-17 (single-day build).

---
## Change 1 – Phase 1: environment inspection (no files changed)
- **Date:** 2026-12-17 · **Files:** none.
- **Previous behaviour / new implementation:** n/a – read-only inspection.
- **Findings:** Ubuntu 24.04.5 LTS; Python 3.12.3; Node v26.15.0 / npm 11.21.3 (installed earlier in `~/.local/node`, user-space); Angular CLI not installed globally (used through `npx`, CLI 22.3.2 whose engines allow Node ≥ 26); MySQL 8.0.46 installed and **active**; `mysql` as the OS user → *Access denied* (credentials unknown, none guessed); 358 GB free; target directory did not exist (created).
- **Reason:** brief requires inspection before implementation. **Dependencies:** none. **Impact:** decides that the DB must be configured by the user through `.env`. **Verification:** commands executed (`lsb_release`, `python3 --version`, `node -v`, `systemctl is-active mysql`, `df -h`, `mysql -e "select 1"`).

---
## Change 2 – Phase 2: backend scaffold, dependencies and reuse of Project 1 building blocks
- **Files:** `backend/` folder tree, `requirements.txt`, `venv/`, `storage/{uploads,extracted,generated}/.gitkeep`; copied from Project 1 (same author, proven code): `core/security.py`, `core/exceptions.py`, `utils/logger.py`, `database/connection.py`, `middleware/error_handler.py`, `repositories/user_repository.py`, `schemas/user.py`, `services/auth_service.py`, `api/routes/auth.py`, `api/routes/health.py` (these are adapted in later changes where needed).
- **Reason:** identical concerns (JWT/bcrypt, JSON logs, centralised errors, DB session) – no point reinventing; keeps both projects consistent.
- **Dependencies introduced (installed versions):** fastapi 0.168.1, uvicorn 0.58.0, python-multipart 0.0.35 (parsing `multipart/form-data` uploads), pypdf 7.4.0 (PDF text), python-docx 1.2.0 (DOCX text; pulls lxml 6.2.1), reportlab 5.1.3 (PDF export; pulls pillow 13.0.0), openai 3.72.0, SQLAlchemy 2.1.10, PyMySQL 1.2.4, alembic 1.20.1, pydantic 2.14.4 + pydantic-settings, email-validator, PyJWT, bcrypt, cryptography (needed by PyMySQL for MySQL 8 `caching_sha2_password`; also by pypdf for AES-encrypted PDFs), python-dotenv.
- **Verification:** `pip install -r requirements.txt` succeeded; `pip freeze` shows the versions above.

---
## Change 3 – Phase 3: configuration, ORM models, migration, SQL scripts
- **Date:** 2026-12-17 · **Files:** `app/core/config.py`, `.env.example`, `.gitignore`, `app/database/base.py`, `app/models/{user,document,summary}.py`, `alembic.ini`, `migrations/{env.py,script.py.mako,versions/0001_initial_schema.py}`, `sql/01_create_database.sql`, `sql/02_create_tables.sql`.
- **Previous behaviour:** none (new project).
- **New implementation:** `Settings` (pydantic-settings) with required `DATABASE_URL` / `JWT_SECRET_KEY`, cross-field validation (`CHUNK_OVERLAP < CHUNK_SIZE/2`, `SINGLE_PASS_TOKEN_LIMIT ≥ CHUNK_SIZE`) and derived absolute storage paths. Tables **users**, **documents** (metadata only; binary on disk; extracted text in `storage/extracted`), **summaries** (Markdown content + JSON columns for keywords/takeaways/extras, status machine `pending→processing→completed|failed` enforced by a CHECK, progress counters used by the UI polling). Beyond the brief's field list I added `documents.extraction_error`, and on summaries: `custom_word_count`, `style`, `include_options`, `title`, `extras`, `chunk_count`, `progress_done/total`, `error_message`, `completed_at` – each needed by a feature (custom length, style option, extras toggles, section title, chunk progress, failure message).
- **Reason:** brief §6 schema; extracted text is deliberately *not* in MySQL (brief: “avoid storing unnecessary extracted document text in the database”).
- **Code explanation:** `UTCDateTime` stores naive UTC and returns aware UTC. FKs use `ON DELETE CASCADE` (user → documents → summaries) mirrored by `passive_deletes=True`. `stored_filename` is UNIQUE and server-generated.
- **Dependencies:** none new. **Impact:** all repositories/services depend on these models.
- **Verification:** `alembic upgrade head` → `downgrade base` → `upgrade head` on a scratch SQLite DB (OK); `alembic upgrade head --sql` with a MySQL URL prints correct MySQL DDL (InnoDB, utf8mb4, JSON, MEDIUMTEXT, FKs, CHECK, indexes). **Not yet run on real MySQL** (no credentials).

---
## Change 4 – Phase 4a: secure file handling and PDF/DOCX extraction services
- **Date:** 2026-12-17 · **Files:** `app/core/exceptions.py` (+`PayloadTooLargeError 413`, `UnsupportedMediaError 415`, `UnprocessableError 422`), `app/utils/token_utils.py`, `app/utils/file_validation.py`, `app/utils/file_storage.py`, `app/schemas/extraction.py`, `app/services/pdf_extraction_service.py`, `app/services/docx_extraction_service.py`.
- **Previous behaviour:** none.
- **New implementation:**
  - `file_validation`: extension whitelist (`.pdf`, `.docx`; `.doc` gets a specific message), declared-MIME check (generic types tolerated because browsers vary), then **content-signature verification** (`%PDF-` header; DOCX must be a ZIP containing `[Content_Types].xml` + `word/document.xml`, with zip-bomb limits: 300 MB uncompressed, ratio ≤ 200). `safe_display_name` strips directories/control characters (used for display only).
  - `file_storage`: server-generated `uuid4hex.ext` names validated by regex before any path is built (no traversal), streamed 1 MiB-at-a-time to a `.part` file with the size limit enforced while reading, atomic rename after validation, `.part` removal on failure, startup sweep of stale partials, deletion of upload + extracted JSON + map cache.
  - `pdf_extraction_service`: pypdf `PdfReader(strict=False)`, empty-password decrypt attempt (owner-only restricted PDFs work; user-password PDFs → `pdf_password_protected`), page-by-page `extract_text()` keeping 1-based page numbers, per-page failure isolation, empty-page list, **scanned-PDF detection** (<50 non-space characters or <10 % pages with text → `pdf_no_text` explaining OCR is not supported).
  - `docx_extraction_service`: walks `document.element.body` so paragraphs and tables stay in document order; headings → Markdown `##`, list styles → `- `, table rows → `a | b | c` (merged cells de-duplicated, nested tables to depth 2); groups text into virtual "Parts" (~3000 chars) because DOCX has no fixed pages.
  - `token_utils`: conservative token estimator (max of chars/3.5 and words×1.35) – no tiktoken because it downloads its vocabulary at runtime.
- **Reason:** brief §3.1–3.3 (secure upload, no trust in client data, memory-bounded, honest scanned-PDF handling).
- **Dependencies:** none new (pypdf, python-docx already installed).
- **Impact:** `document_service` (next change) composes these; `chunking_service` uses `token_utils`.
- **Verification (executed, throw-away script + generated fixtures outside the project):** 10-page text PDF → 10/10 pages, 4500 words; PDF with blank pages 2,3,5 → warning `2-3, 5`; owner-password-only PDF extracts; user-password PDF → 422 `pdf_password_protected`; image-only PDF → 422 `pdf_no_text`; random-bytes PDF → 422 `pdf_corrupt`; DOCX with title/headings/list/table → order preserved and Markdown headings produced; empty DOCX → `docx_empty`; ZIP-but-not-Word and random-bytes `.docx` → `docx_invalid`; 1200-paragraph DOCX → 200 parts, 556 891 chars.

---
## Change 5 – Phase 4b/5: chunking service
- **Date:** 2026-12-17 · **Files:** `backend/app/services/chunking_service.py`.
- **New implementation:** `ChunkingService(chunk_size, overlap).split(text) -> list[Chunk(index,total,text,tokens)]`. Units = paragraphs → (oversized paragraph) sentences → (oversized sentence) word groups → (oversized word) character slices. Greedy packing up to `CHUNK_SIZE` *estimated tokens*; the next chunk is seeded with the last whole units that fit in `CHUNK_OVERLAP` tokens (dropped if they would leave no room for new content, which also guarantees progress).
- **Reason:** brief §3.6 – never equate characters with tokens, avoid splitting words/sentences, keep order, number chunks, configurable size/overlap.
- **Verification (executed):** 400 paragraphs → 44 chunks, max 1980 tokens for a 2000 limit; order monotonic and every paragraph present; 43/43 consecutive chunk pairs share the overlap; no word is ever cut; a 5000-sentence single paragraph → 90 chunks all ≤ 1000 and starting/ending on sentence boundaries; a 20 000-character unbroken string → hard-split chunks ≤ limit.

## Change 6 – Phase 5: OpenAI service, prompts, summarisation orchestration
- **Date:** 2026-12-17 · **Files:** `schemas/summarization.py`, `schemas/summary.py`, `schemas/document.py`, `services/prompts.py`, `services/openai_service.py`, `services/summarization_service.py`, `repositories/{document,summary}_repository.py`.
- **New implementation:**
  - `OpenAIService.generate()` – Responses API (`responses.create`), non-streaming, `store=False`, optional **strict JSON-schema structured output**, SDK `max_retries=4` (exponential backoff, honours `Retry-After`), a global `asyncio.Semaphore(MAX_CONCURRENT_REQUESTS)`, reasoning-model handling (no `temperature`, `reasoning.effort=low`, extra output budget), exception translation to `AppError` (invalid key 502, rate limit/quota 429, timeout 504, network 503, context length 413, …).
  - `prompts.py` – all prompts in one file (8 summary types × 4 styles × 4 lengths × 4 optional extras; map/merge/final prompts; every document is wrapped in `<document>` tags and the system text says it is untrusted data → prompt-injection mitigation).
  - `SummarizationService.create/regenerate` – validates ownership, API key, model, custom length, extraction status and a **cost guard** (document larger than `MAX_CHUNKS × CHUNK_SIZE` tokens → 413) *before* writing a row or spending tokens; creates a `pending` row and schedules a background `SummaryJob`; the HTTP call returns **202** immediately.
  - `SummaryJob` – own DB session; **single pass** if the document is ≤ `SINGLE_PASS_TOKEN_LIMIT`, otherwise **map** (type-neutral per-chunk notes, parallel, cached on disk keyed by model/chunk settings/prompt version) → **hierarchical reduce** (merge consecutive notes in groups that fit a chunk until the notes fit one request) → **final** structured summary. Progress counters are updated after every call. On failure the remaining sibling calls are cancelled (`asyncio.TaskGroup`) so no tokens are wasted. Truncated/invalid JSON is retried once with a 1.7× output budget.
  - Regenerate = new row (history kept) that re-uses the cached chunk notes → only the final request is paid.
  - At startup, summaries left `pending/processing` by a restart are marked `failed` (they can never finish).
- **Reason:** brief §3.5, §3.6, Phase 5 (retry/timeout/token tracking); background job + polling because large documents can take minutes.
- **Dependencies:** none new. **Impact:** routes (below) call these services.
- **Bug found and fixed during verification:** `generate/regenerate` routes were `def` (thread-pool) so `asyncio.create_task` had no running loop → changed to `async def`.
- **Verification (executed with OpenAI replaced by a stub – no paid calls):** single-pass: exactly 1 request (`final`); 79 200-word DOCX → 28 chunks → 28 map + 1 final, progress 29/29, token total aggregated; regenerate with another type → only 1 request (cache hit); stub rate-limit error on a chunk → summary `failed` with the translated message; a 209-chunk run with oversized notes → hierarchical reduce to 6 contiguous ordered notes (41 merge calls, final notes ≤ limit); with concurrency 3 a failure at call 4 cancelled the run after 7 of 209 calls.

## Change 7 – Phase 4c/6: export service, routes, history, application wiring
- **Date:** 2026-12-17 · **Files:** `services/export_service.py`, `services/document_service.py`, `core/dependencies.py`, `api/routes/{documents,extraction,summarization,downloads,history}.py`, `schemas/auth.py` (from Project 1), `main.py`.
- **New implementation:** `DocumentService.upload` = declared type check → streamed save → signature check → **extract from the temp file** → atomic commit → persist (invalid files never become permanent; every failure path deletes temp/extracted files). Extracted text is stored as JSON in `storage/extracted` (sections with page numbers), not in MySQL. Exports are rendered in memory: TXT, PDF (ReportLab, DejaVu Unicode font when installed, metadata table, bullets, page footer, PDF metadata) and DOCX (python-docx: title, metadata table, headings, real bullet/number styles, core properties). History: filename search (LIKE wildcards escaped), type filter, date range, pagination, summary counts, dashboard counters. Download route is `GET /summaries/{id}/download/{txt|pdf|docx}`.
- **Verification (executed, FastAPI TestClient against a scratch SQLite DB, stubbed OpenAI):** rejected with correct status/code and no files left behind: `.txt` (415), fake PDF header (415), `.doc` (415), MIME mismatch (415), corrupt PDF/password PDF/scanned PDF (422 each), zip-but-not-docx (415), empty DOCX (422), zero-byte (422), oversize (413), `../../etc/passwd.pdf` (rejected by content; a valid file named `../../My Report.pdf` is stored as `<32 hex>.pdf` and displayed as `My Report.pdf`); preview pagination (PDF pages 5-8 of 10; DOCX 200 parts); other users get 404 on documents/summaries/downloads, anonymous gets 401; downloads: TXT/PDF/DOCX were generated and **read back** (pypdf text + metadata, python-docx styles/table); search for `%` returns 0 (wildcard escaped); doc/summary delete removes upload, extracted JSON and cache files; no API key → 503 `openai_not_configured` before any row is created.

---
## Change 8 – Phase 2/7: Angular project, Material, environments
- **Date:** 2026-12-17 · **Files:** `frontend/` (created with `npx @angular/cli@22.3.2 new frontend --routing --style=css --skip-git --ssr=false`), `angular.json`, `src/environments/environment{,.development}.ts`, `src/styles.css`, `src/index.html`.
- **Previous behaviour:** CLI default skeleton. **New:** theme `azure-blue` + icon font + Roboto added to the `styles` array of `angular.json` (all bundled locally: no CDN, works offline); `fileReplacements` swap `environment.ts` → `environment.development.ts` for `ng serve`; initial-bundle budget raised to warn 1 MB / error 2 MB (Material is large); CSS variables `--mat-sys-*-font` set so Material components use Roboto.
- **Dependencies introduced:** `@angular/material` + `@angular/cdk` 22.3 (UI components, drag/overflow/layout utilities, clipboard), `marked` 18 (Markdown → HTML for summaries), `material-icons` (icon font files), `@fontsource/roboto` (font files). Angular 22.3, RxJS 7.8, TypeScript 6.0 come from the CLI.
- **Reason:** brief §2/§7 (Angular Material, standalone, signals, lazy routes). Local fonts/icons because the brief forbids unnecessary external services and many setups are offline.
- **Verification:** `ng build` (production) and `ng build --configuration development` succeed.

## Change 9 – Phase 7: core layer (services, interceptors, guards, models)
- **Files:** `shared/models/models.ts`, `shared/pipes/{file-size,markdown,labels}.pipe.ts`, `core/services/{api,auth,document,summarization,notification,loading,settings}.service.ts`, `core/interceptors/{auth,loading,error}.interceptor.ts`, `core/guards/auth.guard.ts`, `app.config.ts`.
- **New implementation:** one `ApiService` knows the base URL; feature services never build URLs by hand. `AuthService` keeps the user in a signal and restores the session via `provideAppInitializer` (first navigation waits for `/auth/me`). Functional interceptors: `auth` (adds the Bearer token only to our API URLs), `loading` (global progress bar, ignores polling calls marked `X-Silent`), `error` (maps `{detail}` to snack-bar messages, 401 → logout + redirect; login/register errors are shown inline instead of toasts). `DocumentService.upload` turns `HttpEventType.UploadProgress/Response` into `{progress|done}` events. `SummarizationService.watch` polls with `timer → switchMap → takeWhile(inclusive)` so polling stops by itself and on unsubscribe. `download` converts the blob into a browser download and reads the name from `Content-Disposition` (backend exposes that header through CORS).
- **Impact:** every feature page depends on these.

## Change 10 – Phase 7: layout, shared components, feature pages, routes
- **Files:** `layouts/main-layout`, `shared/components/{loading,confirmation-dialog,file-upload}`, `features/{authentication,dashboard,document-upload,document-preview,summarization,summary-result,document-history,settings}`, `app.routes.ts`, `app.ts`.
- **New implementation:** all components are standalone, `OnPush`, use `@if/@for`, signals, `input()/output()` and `takeUntilDestroyed`; every page is lazy-loaded with `loadComponent`; route parameters are bound to `input()` through `withComponentInputBinding()`. Pages: dashboard, upload (drag & drop + browse + client validation + per-file progress + sequential uploads + remove before upload), preview (paginated sections, copy text, clear document), summarization (reactive form with custom length validation, type hints, checkboxes), result (progress bar while the background job runs, Markdown rendering, takeaways/keywords/topics/actions/figures/statistics, copy, regenerate, download menu), history (tabs for documents and summaries, debounced search, type + date filters, pagination, delete with confirmation, per-document summary list), settings (default options stored in `localStorage`, safe server info).
- **Verification:** `ng build` (strict templates) passes with initial bundle 527 kB raw / 125 kB transferred and 28 lazy chunks.

## Change 11 – Phase 8/9: real-browser integration test
- **What was executed:** real FastAPI process (SQLite scratch DB, **only the OpenAI call stubbed**, launcher kept outside the project) + `ng serve` on :4200 + headless Google Chrome driven by `puppeteer-core` (installed in a scratch folder, not in the project). Steps that passed: anonymous visit redirected to `/login?returnUrl=…`; wrong password shows the server message; registration lands on the dashboard; client-side rejection of `.txt`; upload of PDF + DOCX with progress; scanned PDF rejected with the OCR message; preview (4,500 words, Page 1 text); summary generation through the background job and polling; Markdown rendered (heading, bullets, numbered list, bold); key takeaways/keywords/topics/actions/figures/statistics displayed; TXT, PDF and DOCX downloaded to disk; regenerate created a new summary; history search; delete via confirmation dialog; settings page; mobile layout with drawer menu; logout. Browser console showed only the two expected 4xx responses.
- **Issues found and fixed:** (1) Material components rendered in a serif fallback font (Roboto not installed) → bundled Roboto and set the `--mat-sys-*-font` tokens; (2) the first e2e re-run failed only because the test user already existed (test data, not an app bug).
- **Limits of this verification:** the AI answers were stubbed; OpenAI itself and a real MySQL server were not available (see README “Not verified”).

---
## Final validation summary (2026-12-17)
| Area | Executed | Result |
|---|---|---|
| Config validation | missing/invalid `.env` | readable error, exit 1 |
| PDF/DOCX extraction | 10 fixtures (multi-page, blank pages, owner/user password, scanned, corrupt, DOCX headings/tables/empty/corrupt, 1200 paragraphs) | pass |
| Chunking | 44-chunk run, giant paragraph, unbroken string | pass (limit, order, overlap) |
| Upload security | wrong ext/MIME/signature, traversal name, oversize, zero bytes | correct 413/415/422, no leftover files |
| API (TestClient, SQLite) | auth, ownership, extract/preview, generate (single + 28-chunk map-reduce), regenerate with cache, failure path, downloads read back, search/filters, cascade delete | pass |
| Reduce / cancellation | 209 notes → 6; failure at call 4 | pass |
| Alembic | upgrade → downgrade → upgrade (SQLite); MySQL DDL via `--sql` | pass (offline for MySQL) |
| Angular build | production + development | pass (527 kB initial) |
| Browser e2e | headless Chrome, real backend + `ng serve`, OpenAI stubbed | 14/14 steps pass |
| OpenAI error paths | no key / invalid key / unreachable host | 503 / 502 / 503 as designed (project 1 SDK check; same service pattern) |
| **Not verified** | live MySQL connection and migration; a real OpenAI completion and strict JSON-schema acceptance by the chosen model | needs your credentials |

Cleanup: temporary `backend/.env` deleted, servers started for testing stopped (ports 8000/4200 free), scratch SQLite DB and test storage were outside the project.

---
## Fix – DATABASE_URL with special characters in the password (2026-12-17)
- **Problem found while fixing the AI Chatbot setup:** an unencoded `@` in the password made the host be parsed as `123@localhost`. **Fix:** `normalize_database_url()` added to `app/core/config.py` (same as in AI Chatbot); `.env.example` user/password placeholders now match `sql/01_create_database.sql` (`summarizer_user`). Parsing verified on five URL forms; **not yet run against a real MySQL server for this project.**
