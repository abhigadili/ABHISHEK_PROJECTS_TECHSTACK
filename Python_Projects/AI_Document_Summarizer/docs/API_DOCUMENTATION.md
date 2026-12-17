# API Documentation
Base URL `http://localhost:8000/api` · Swagger UI `/docs` · ReDoc `/redoc` · OpenAPI `/openapi.json`.
**Auth:** all endpoints except `/health`, `/auth/register`, `/auth/login` need `Authorization: Bearer <access_token>`. Request bodies are JSON except the upload (`multipart/form-data`).
**Error body (all errors):** `{"detail": "message", "code": "machine_code"}`; 422 validation errors also contain `"errors":[{"field","message"}]`.
Common: `401 not_authenticated | invalid_token | token_expired`, `404 *_not_found` (also for other users' data), `422 validation_error`, `503 database_error`.

## Health
**GET /health** – no auth. 200 `{"status":"ok","database":"up","openai_configured":true,"environment":"development"}`; 503 when the DB is down.

## Authentication
| Endpoint | Body | Success | Errors |
|---|---|---|---|
| POST /auth/register | `{"username","email","password"}` (username 3-50 `[A-Za-z0-9_.-]`, password 8-72 bytes) | 201 `{"access_token","token_type","expires_in","user":{id,username,email,is_active,created_at}}` | 409 `email_taken`/`username_taken`, 422 |
| POST /auth/login | `{"email","password"}` | 200 same as register | 401 `invalid_credentials`, `inactive_user` |
| GET /auth/me | – | 200 user | 401 |
| POST /auth/logout | – | 204 (client deletes token) | 401 |

## Documents
### POST /documents/upload
Purpose: validate, store, extract and register a document. Header `Content-Type: multipart/form-data`. Form field `file` (.pdf/.docx, ≤ `MAX_UPLOAD_SIZE_MB`).
201 → `Document`: `{"id":1,"original_filename":"report.pdf","file_type":"pdf","file_size":9217,"total_pages":10,"total_words":4500,"total_characters":23338,"extraction_status":"extracted","extraction_error":null,"created_at":"…Z","summary_count":0}`
Errors: 413 `file_too_large` · 415 `unsupported_extension`, `legacy_doc_unsupported`, `mime_mismatch`, `invalid_pdf_signature`, `invalid_docx_signature` · 422 `empty_file`, `pdf_corrupt`, `pdf_password_protected`, `pdf_no_text` (scanned), `too_many_pages`, `docx_invalid`, `docx_empty`, `unsafe_archive`.
```bash
curl -X POST localhost:8000/api/documents/upload -H "Authorization: Bearer $T" -F "file=@report.pdf;type=application/pdf"
```
### GET /documents
Query: `q` (file-name search), `file_type` (`pdf`|`docx`), `created_from`, `created_to` (ISO 8601, UTC), `skip` (0), `limit` (1-100, default 20). 200 `{"items":[Document],"total","skip","limit"}` newest first.
### GET /documents/{id} → 200 `Document` · 404 `document_not_found`.
### DELETE /documents/{id} → 204. Deletes the row, its summaries (cascade), the upload, the extracted JSON and cached chunk notes.
### POST /documents/{id}/extract
Re-runs extraction on the stored file. 200:
`{"document_id":1,"filename":"report.pdf","document_type":"pdf","total_pages":10,"extracted_pages":10,"empty_pages":[],"total_words":4500,"total_characters":23338,"warnings":[],"content":"…full text…"}`. Errors: the 422 codes above, 404 `file_missing`.
### GET /documents/{id}/preview
Query `page` (1), `page_size` (1-50, default 5; PDF pages / DOCX parts). 200 `{"document_id","filename","document_type","total_pages","total_words","total_characters","warnings":[],"section_count":10,"page":1,"page_size":5,"sections":[{"number":1,"label":"Page 1","text":"…","characters":2334,"words":450}]}`.

## Summaries
### GET /summaries/options
Catalog for the UI: `{"summary_types":[{value,label}],"summary_lengths":[{value,label,words}],"styles":[…],"include_options":[…],"models":[…],"default_model","max_custom_summary_words","max_upload_size_mb","allowed_extensions","openai_configured"}`.
### POST /summaries/generate → **202**
Body: `{"document_id":1,"summary_type":"executive","summary_length":"custom","custom_word_count":150,"style":"simple_english","include":["keywords","dates_figures"],"model":"gpt-4.1-mini"}`
- `summary_type`: short · detailed · executive · bullets · technical · section_wise · key_takeaways · findings
- `summary_length`: brief · medium · detailed · custom (needs `custom_word_count` 50…`MAX_CUSTOM_SUMMARY_WORDS`)
- `style`: simple_english · professional · technical · beginner
- `include`: keywords · main_topics · action_items · dates_figures; `model` optional.
Response: `Summary` with `processing_status:"pending"`; poll `GET /summaries/{id}`.
Errors: 404 `document_not_found` · 400 `unsupported_model`, `invalid_parameter` · 413 `document_too_large` · 422 `document_not_extracted`, `validation_error` · 503 `openai_not_configured`.
### GET /summaries/{id}
200 `Summary`: `{"id","document_id","document_filename","document_type","document_pages","document_words","document_characters","summary_type","summary_length","custom_word_count","style","include_options","model_name","title","summary_content":"## Overview …","keywords":[],"key_takeaways":[],"main_topics":[],"action_items":[],"important_dates_and_figures":[],"summary_words","token_usage","chunk_count","progress_done","progress_total","processing_status":"pending|processing|completed|failed","error_message","created_at","completed_at"}` · 404 `summary_not_found`.
### GET /summaries
Query `document_id`, `status` (pending|processing|completed|failed), `skip`, `limit`. 200 `{"items":[Summary],"total","skip","limit"}`.
### POST /summaries/{id}/regenerate → 202
Optional body with any of `summary_type, summary_length, custom_word_count, style, include, model`; omitted values are inherited. Creates a **new** summary (the old one stays). Cached chunk notes are reused.
### DELETE /summaries/{id} → 204.

## Downloads
**GET /summaries/{id}/download/{fmt}** with `fmt` = `txt` | `pdf` | `docx` (i.e. `/download/txt`, `/download/pdf`, `/download/docx`).
200 file with `Content-Disposition: attachment; filename="<doc>_summary_<id>.<fmt>"; filename*=UTF-8''…` and `Content-Type` `text/plain; charset=utf-8` / `application/pdf` / `application/vnd.openxmlformats-officedocument.wordprocessingml.document`. Errors: 404, 422 `summary_not_ready` (only completed summaries), 422 for an unknown `fmt`.
```bash
curl -OJ -H "Authorization: Bearer $T" localhost:8000/api/summaries/1/download/pdf
```

## History
**GET /history/dashboard** → `{"total_documents","total_summaries","completed_summaries","recent_documents":[Document×5],"recent_summaries":[Summary×5]}`.

## Swagger
Configured in `app/main.py` (title, description, version, tags per router, typed request/response models). Open `/docs`, click **Authorize**, paste the token from `/auth/login`.
