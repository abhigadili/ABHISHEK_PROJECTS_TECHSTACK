# Database Documentation

## MySQL installation and configuration (Ubuntu)
MySQL 8 is already installed and running on this machine (`systemctl is-active mysql`). On a fresh machine: `sudo apt install mysql-server && sudo systemctl enable --now mysql`. The application never assumes credentials – they come from `DATABASE_URL`.

## Database creation
```bash
cd backend
# 1. edit the password in the file (do not commit it)
nano sql/01_create_database.sql
# 2. run as MySQL admin (socket authentication on Ubuntu)
sudo mysql < sql/01_create_database.sql
```
Creates database `ai_document_summarizer_db` (utf8mb4 / `utf8mb4_unicode_ci`) and user `summarizer_user@localhost` with rights on that database only. Put the same values into `.env`:
`DATABASE_URL=mysql+pymysql://summarizer_user:YOUR_PASSWORD@localhost:3306/ai_document_summarizer_db?charset=utf8mb4`
(percent-encode special characters: `@`→`%40`, `/`→`%2F`, `:`→`%3A`). Test: `mysql -u summarizer_user -p ai_document_summarizer_db -e "select 1"`.

## Table creation
`alembic upgrade head` (recommended) **or** `mysql -u summarizer_user -p ai_document_summarizer_db < sql/02_create_tables.sql` followed by `alembic stamp head`.

## Schema
### users
`id` INT PK AI · `username` VARCHAR(50) UNIQUE · `email` VARCHAR(255) UNIQUE (lower-case) · `password_hash` VARCHAR(255) (bcrypt) · `is_active` TINYINT(1) · `created_at`, `updated_at` DATETIME (UTC).

### documents
| Column | Type | Notes |
|---|---|---|
| id | INT PK AI | |
| user_id | INT NOT NULL | FK → users.id **ON DELETE CASCADE** |
| original_filename | VARCHAR(255) | sanitised display name only |
| stored_filename | VARCHAR(100) UNIQUE | server-generated `<uuid32>.pdf|docx` |
| file_type | VARCHAR(10) | `pdf` / `docx` |
| file_size | BIGINT | bytes |
| total_pages | INT NULL | PDFs only |
| total_words / total_characters | INT NULL | from extraction |
| extraction_status | VARCHAR(20) | pending / extracted / failed |
| extraction_error | TEXT NULL | message when a re-extraction failed |
| storage_path | VARCHAR(500) | informational; real paths are rebuilt from `stored_filename` + config (a tampered DB value cannot cause path traversal) |
| created_at / updated_at | DATETIME | UTC |
`user_id` is NOT NULL because authentication is implemented (every document has an owner). Indexes: `ix_documents_user_created (user_id, created_at)` (history list), `ix_documents_user_type (user_id, file_type)` (type filter), unique `uq_documents_stored_filename`.

### summaries
| Column | Type | Notes |
|---|---|---|
| id | INT PK AI | |
| document_id | INT NOT NULL | FK → documents.id **ON DELETE CASCADE** |
| summary_type, summary_length, style | VARCHAR | enum values (validated by Pydantic) |
| custom_word_count | INT NULL | when length = custom |
| include_options | JSON | requested extras |
| model_name | VARCHAR(100) | model actually used |
| title | VARCHAR(255) NULL | AI-generated |
| summary_content | MEDIUMTEXT NULL | Markdown |
| keywords, key_takeaways | JSON | arrays of strings |
| extras | JSON | `main_topics`, `action_items`, `important_dates_and_figures` |
| token_usage | INT NULL | all calls of the job |
| chunk_count | INT NULL | 1 for single pass |
| progress_done / progress_total | INT | polling progress |
| processing_status | VARCHAR(20) | CHECK in ('pending','processing','completed','failed') |
| error_message | TEXT NULL | |
| created_at / completed_at | DATETIME | UTC |
Indexes: `ix_summaries_document (document_id, created_at)`, `ix_summaries_status`.

### What is *not* in MySQL
Uploaded binaries (`backend/storage/uploads/<uuid>.<ext>`), extracted text (`storage/extracted/<uuid>.json`) and the chunk-note cache (`storage/generated/*.map.json`). Reason: avoids multi-megabyte rows and backups full of text, keeps queries fast; the DB keeps metadata and generated summaries.

## Relationships, keys, constraints
`users 1—* documents 1—* summaries`. Deleting a user deletes their documents; deleting a document deletes its summaries (InnoDB cascade; mirrored in ORM with `passive_deletes=True`); the document service additionally deletes the files. Ownership is enforced in SQL: `documents.user_id = :me`, and summaries are reached through `JOIN documents … WHERE documents.user_id = :me`.

## SQLAlchemy models
`app/models/{user,document,summary}.py` – 2.0-style `Mapped[...]`. `UTCDateTime` stores naive UTC and returns aware UTC. JSON columns map to MySQL `JSON` (works on SQLite too). `Base.metadata` is used by Alembic.

## Migrations
`alembic.ini` + `migrations/env.py` (URL from settings) + `versions/0001_initial_schema.py`. Commands: `alembic upgrade head`, `alembic downgrade base`, `alembic current`, `alembic upgrade head --sql` (print DDL without a database), `alembic revision --autogenerate -m "msg"` for future changes (review the file).

## CRUD operations
| Operation | Code |
|---|---|
| Create document | `DocumentRepository.create` (called by `DocumentService.upload`) |
| Read/list/search/filter | `get_for_user`, `list_for_user(q, file_type, created_from, created_to, skip, limit)`, `summary_counts` |
| Update | `DocumentRepository.update` (re-extraction) |
| Delete | `DocumentRepository.delete` (+ file cleanup) |
| Summary create/read/list/update/delete | `SummaryRepository.create/get_for_user/list_for_user/update/delete` |
| Startup repair | `SummaryRepository.fail_unfinished` |
Search escapes `%`, `_` and `\` so user text cannot act as LIKE wildcards.

## Example SQL
```sql
-- history: newest documents of user 1 with their number of summaries
SELECT d.id, d.original_filename, d.file_type, d.total_words, d.created_at, COUNT(s.id) AS summaries
FROM documents d LEFT JOIN summaries s ON s.document_id = d.id
WHERE d.user_id = 1 GROUP BY d.id ORDER BY d.created_at DESC LIMIT 20;

-- search by file name and type
SELECT id, original_filename FROM documents WHERE user_id = 1 AND file_type = 'pdf' AND original_filename LIKE '%report%';

-- token consumption per user and model
SELECT u.username, s.model_name, SUM(s.token_usage) AS tokens, COUNT(*) AS summaries
FROM summaries s JOIN documents d ON d.id = s.document_id JOIN users u ON u.id = d.user_id
WHERE s.processing_status = 'completed' GROUP BY u.username, s.model_name;

-- failed summaries with their reason
SELECT id, document_id, error_message, created_at FROM summaries WHERE processing_status = 'failed' ORDER BY id DESC;

-- cascade demo
DELETE FROM documents WHERE id = 1;   -- its summaries disappear too (files are removed by the application)
```
