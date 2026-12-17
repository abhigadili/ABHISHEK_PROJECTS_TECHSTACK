# Project 2 – AI Document Summarizer

Upload **PDF** and **Word (.docx)** documents, review the extracted text, and generate AI summaries (short, detailed, executive, bullets, technical, section-wise, key takeaways, important findings) with configurable length and style. Large documents are summarised with chunked map-reduce. History, search, and TXT/PDF/DOCX downloads are included.

## Features
- Upload: drag & drop or browse, multiple files, progress bar, remove before upload, client **and** server validation (extension, MIME, real file signature, size).
- PDF extraction (pypdf): per-page text with page numbers, empty-page detection, encrypted/corrupt PDF handling, **honest scanned-PDF detection (no OCR in this version)**.
- DOCX extraction (python-docx): paragraphs + tables in document order, headings/lists preserved as Markdown, invalid/empty file handling. Legacy `.doc` is **not** supported (clear message).
- Preview with pagination, copy text, clear document.
- Summaries: 8 types × 4 lengths (brief ≈100, medium ≈300, detailed ≈700 words, custom ≤ configured limit) × 4 language styles, plus optional keywords / main topics / action items / dates & figures. Key takeaways are always produced.
- Chunk-based summarisation for large documents (token-aware chunking, overlap, hierarchical merge, parallel with rate-limit protection, cached chunk notes, cost guards).
- Background jobs with progress and polling; regenerate (keeps history); delete.
- Downloads: TXT, PDF (ReportLab), DOCX (python-docx).
- History: document + summary lists, search, type/date filters, pagination, processing status, cascade delete.
- Accounts: registration, login (JWT), per-user data isolation.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | Angular 22 (standalone components, signals, lazy routes, Reactive Forms, HttpClient, RxJS), Angular Material, `marked` |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic v2, python-multipart, pypdf, python-docx, ReportLab, OpenAI SDK, SQLAlchemy 2, PyMySQL, Alembic, PyJWT, bcrypt |
| Database | MySQL 8 (local) – metadata and summaries only; files on disk |
| AI | OpenAI Responses API with Structured Outputs |

## Prerequisites
Ubuntu, Python ≥ 3.10 + `python3-venv`, Node.js ≥ 22.22 / 24.15 / ≥ 26 (required by Angular 22), npm, MySQL 8 running, an OpenAI API key (for live summaries). Details: [INSTALLATION_AND_TROUBLESHOOTING.md](INSTALLATION_AND_TROUBLESHOOTING.md).

## Architecture (short)
`Angular (4200) ⇄ FastAPI (8000) ⇄ MySQL`, `FastAPI ⇄ OpenAI`, and files in `backend/storage/`. The browser never sees the OpenAI key. See [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md).

## Folder structure
```
AI_Document_Summarizer/
├── backend/
│   ├── app/
│   │   ├── main.py                       app, CORS, routers, startup tasks
│   │   ├── api/routes/                   auth documents extraction summarization downloads history health
│   │   ├── core/                         config security dependencies exceptions
│   │   ├── models/                       user document summary (SQLAlchemy)
│   │   ├── schemas/                      auth user document extraction summarization summary (Pydantic)
│   │   ├── services/                     pdf_extraction docx_extraction document chunking prompts openai summarization export auth
│   │   ├── repositories/                 user document summary
│   │   ├── database/                     base.py connection.py
│   │   ├── middleware/error_handler.py   errors + request log
│   │   └── utils/                        file_validation file_storage token_utils logger
│   ├── storage/{uploads,extracted,generated}/   (git-ignored contents)
│   ├── migrations/  sql/  alembic.ini  requirements.txt  .env.example
├── frontend/
│   ├── src/app/{core,shared,features,layouts}  app.routes.ts app.config.ts
│   ├── src/environments/  angular.json  package.json
└── docs/
```

## Installation
```bash
# 1. MySQL (once) – edit the password inside the file first
cd backend && sudo mysql < sql/01_create_database.sql

# 2. Backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env && nano .env      # DATABASE_URL, JWT_SECRET_KEY, OPENAI_API_KEY
alembic upgrade head

# 3. Frontend
cd ../frontend && export PATH=$HOME/.local/node/bin:$PATH   # only if Node lives there
npm install
```

## Environment configuration (backend/.env)
| Variable | Default | Meaning |
|---|---|---|
| `APP_ENV`, `APP_NAME` | development / AI Document Summarizer | environment name, API title |
| `OPENAI_API_KEY` | – | server-side key; without it summaries return 503 |
| `OPENAI_MODEL` | gpt-4.1-mini | default model |
| `OPENAI_MODELS` | gpt-4.1-mini,gpt-4.1,gpt-4o-mini | allow-list shown in the UI |
| `OPENAI_TIMEOUT_SECONDS` | 120 | per-request timeout |
| `MAX_CONCURRENT_REQUESTS` | 3 | parallel OpenAI requests during chunk processing |
| `DATABASE_URL` | – (**required**) | `mysql+pymysql://USER:PASS@localhost:3306/ai_document_summarizer_db?charset=utf8mb4` |
| `JWT_SECRET_KEY` | – (**required**, ≥ 32 chars) | `python3 -c "import secrets; print(secrets.token_urlsafe(64))"` |
| `JWT_ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES` | HS256, 480 | token settings |
| `MAX_UPLOAD_SIZE_MB` | 20 | upload size limit |
| `UPLOAD_DIRECTORY`, `EXTRACTED_DIRECTORY`, `GENERATED_DIRECTORY` | storage/uploads, storage/extracted, storage/generated | uploaded files / extracted text JSON / chunk-note cache (relative = to `backend/`) |
| `MAX_PDF_PAGES` | 1000 | reject bigger PDFs |
| `CHUNK_SIZE`, `CHUNK_OVERLAP` | 6000, 300 | chunk size/overlap in **estimated tokens** |
| `SINGLE_PASS_TOKEN_LIMIT` | 12000 | documents up to this size are summarised in one request |
| `MAX_CHUNKS` | 80 | cost guard (≈ 480k tokens of document) |
| `CHUNK_SUMMARY_WORDS` | 250 | size of each chunk note |
| `MAX_CUSTOM_SUMMARY_WORDS` | 2000 | cap for custom length |
| `CORS_ORIGINS` | http://localhost:4200 | allowed browser origins |

Frontend: `frontend/src/environments/environment.development.ts` (dev) and `environment.ts` (production build) hold `apiBaseUrl` (default `http://localhost:8000/api`). It is public by nature – never put secrets there.

## Run
```bash
# backend
cd /home/agadili/Documents/PROJECTS_TECKSTACK/Python_Projects/AI_Document_Summarizer/backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# frontend (new terminal)
cd /home/agadili/Documents/PROJECTS_TECKSTACK/Python_Projects/AI_Document_Summarizer/frontend
export PATH=$HOME/.local/node/bin:$PATH   # only if needed
npm start
```
| Service | URL |
|---|---|
| Angular app | http://localhost:4200 |
| FastAPI | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| Health | http://localhost:8000/api/health |

Production build: `npm run build` → `frontend/dist/frontend/browser`.

## Not verified in the build environment
Real **MySQL** and a real **OpenAI** completion were not available (no credentials). Everything else was executed – see the validation section of [CHANGELOG_DETAILED.md](CHANGELOG_DETAILED.md). Your first real upload + summary is the final acceptance test.

## Troubleshooting
See [INSTALLATION_AND_TROUBLESHOOTING.md](INSTALLATION_AND_TROUBLESHOOTING.md). Quick list: backend exits with “Invalid or missing configuration” → fix `.env`; `/api/health` says database down → check `DATABASE_URL` and run `alembic upgrade head`; “OpenAI is not configured” → set `OPENAI_API_KEY` and restart; CORS error → add the exact origin to `CORS_ORIGINS`.
