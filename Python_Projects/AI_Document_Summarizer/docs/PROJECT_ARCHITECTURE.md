# Project Architecture

## 1. Overall architecture
```
┌────────────────────┐  JSON / multipart / blobs  ┌────────────────────────────────────┐  SQL   ┌────────┐
│ Angular 22 SPA     │ ─────────────────────────► │ FastAPI  routes→services→repos     │ ─────► │ MySQL  │
│ (:4200)            │ ◄───────────────────────── │ (:8000)                            │ ◄───── │        │
└────────────────────┘      Bearer JWT            │   │            │                   │        └────────┘
                                                  │   ▼            ▼                   │
                                                  │ storage/   OpenAI Responses API    │
                                                  │ uploads · extracted · generated    │
                                                  └────────────────────────────────────┘
```
Design rules: (1) secrets only in `backend/.env`; (2) MySQL holds **metadata + generated summaries**, never binaries or the full extracted text; (3) layering route → service → repository → ORM; (4) long operations (summaries) run in background jobs and are polled; (5) every failure is a typed `AppError` rendered as `{detail, code}`.

## 2. Angular architecture
- `core/` – singletons: `ApiService` (base URL), `AuthService` (signal state), `DocumentService`, `SummarizationService`, `SettingsService`, `NotificationService`, `LoadingService`; functional **interceptors** (auth, loading, error) and **guards** (`authGuard`, `guestGuard`).
- `shared/` – reusable `file-upload`, `confirmation-dialog`, `loading` components; pipes (`fileSize`, `markdown`, `humanize`); `models/models.ts` (TypeScript mirror of backend schemas).
- `features/` – one folder per page (lazy-loaded standalone components). `layouts/main-layout` – toolbar + responsive sidenav hosting the child routes.
- State management: services + signals (no NgRx needed). Server state is fetched per page; the only cross-page client state is auth and user settings.

## 3. FastAPI architecture
| Layer | Files | Responsibility |
|---|---|---|
| HTTP | `api/routes/*` | validate input, call a service, shape the response/status code |
| DI | `core/dependencies.py` | per-request wiring (`get_db`, services, `get_current_user`) |
| Services | `document_service`, `pdf_/docx_extraction_service`, `chunking_service`, `prompts`, `openai_service`, `summarization_service`, `export_service`, `auth_service` | business rules |
| Repositories | `repositories/*` | all SQL |
| Infrastructure | `utils/file_validation`, `utils/file_storage`, `utils/token_utils`, `utils/logger`, `database/*`, `middleware/error_handler` | files, tokens, logging, DB, errors |

## 4. Database architecture
`users 1—* documents 1—* summaries`, `ON DELETE CASCADE` at both levels. See [DATABASE_DOCUMENTATION.md](DATABASE_DOCUMENTATION.md).

## 5. Document processing architecture (upload)
```
POST /documents/upload (multipart)
 1 detect_declared_type   extension whitelist + declared MIME  (415 on mismatch)
 2 FileStorage.save_temp  stream 1 MiB pieces → uploads/.<uuid>.part, size limit enforced while reading (413)
 3 verify_signature       %PDF- header / valid DOCX zip structure + zip-bomb limits (415/422)
 4 run_in_threadpool(extract)  pypdf or python-docx on the TEMP file; corrupt / encrypted / scanned / empty → 422
 5 FileStorage.commit     atomic rename → uploads/<uuid32>.<ext>
 6 write extracted JSON   extracted/<uuid32>.json  {sections:[{number,label,text}], warnings, empty_pages}
 7 INSERT documents row   metadata, counts, status "extracted"
 any failure → temp + extracted files deleted, nothing persisted
```

## 6. AI summarisation architecture
`POST /summaries/generate` → validate (owner, key, model, custom length, extraction status, size guard) → INSERT `summaries(status=pending)` → `asyncio.create_task(SummaryJob)` → **202**. The job (own DB session) loads the text from `extracted/*.json`, estimates tokens and picks a strategy; the UI polls `GET /summaries/{id}` (progress_done/progress_total). Details in [AI_SUMMARIZATION.md](AI_SUMMARIZATION.md).

## 7. PDF extraction flow
open (`PdfReader(strict=False)`) → encrypted? try empty password, else `pdf_password_protected` → page count / limit → for every page `extract_text()` (failure isolated per page) → clean text → classify empty pages → scanned heuristic (<50 non-space chars or <10 % pages with text ⇒ `pdf_no_text`) → sections with 1-based page numbers + warnings.

## 8. DOCX extraction flow
open (`Document(path)`; invalid → `docx_invalid`) → iterate `document.element.body` children in order: `w:p` → paragraph (Title/Heading → `#`, List → `- `), `w:tbl` → rows `a | b | c` (merged cells de-duplicated, nested tables) → empty? `docx_empty` → group blocks into virtual “Parts” (~3000 chars) → warnings (images ignored).

## 9. Chunking architecture
Text → units (paragraph → sentence → word group → character slice, only as far as needed) → greedy packing to `CHUNK_SIZE` estimated tokens → overlap seeded from whole units ≤ `CHUNK_OVERLAP` → numbered `Chunk(index,total,text,tokens)`.

## 10. Summary generation flow
```
small (≤ SINGLE_PASS_TOKEN_LIMIT):   text ──► FINAL (structured JSON) ──► save
large:  chunks ──► MAP ×N (parallel ≤3, cached) ──► notes
        notes too big? ──► REDUCE: merge consecutive groups (hierarchical, repeat) ──► notes
        notes ──► FINAL (structured JSON, user-chosen type/length/style) ──► save
```
Progress counters are written after each OpenAI call; on any failure the remaining calls are cancelled and the summary is marked `failed` with a readable message.

## 11. Download generation flow
`GET /summaries/{id}/download/{txt|pdf|docx}` → ownership check → `SummaryOut` → `ExportService.to_txt/to_pdf/to_docx` (Markdown subset parsed into headings/paragraphs/lists; in-memory `BytesIO`) → `Response` with `Content-Disposition` (ASCII + RFC 5987 UTF-8 name) → Angular converts the blob into a browser download.
