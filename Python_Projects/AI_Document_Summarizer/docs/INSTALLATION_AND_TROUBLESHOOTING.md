# Installation and Troubleshooting

## Python
`python3 --version` (≥ 3.10; tested 3.12). `sudo apt install python3 python3-venv python3-pip` if missing.
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
```
Installed (tested versions): fastapi 0.168, uvicorn 0.58, python-multipart 0.0.35, pypdf 7.4, python-docx 1.2, reportlab 5.1, openai 3.72, SQLAlchemy 2.1, PyMySQL 1.2, alembic 1.20, pydantic 2.14, PyJWT, bcrypt, cryptography, email-validator.

## Node.js and Angular CLI
Angular 22 needs Node `^22.22.3 || ^24.15.0 || ≥26`. Check `node -v && npm -v`. Without sudo you can unpack an LTS tarball from nodejs.org into `~/.local/node` and `export PATH=$HOME/.local/node/bin:$PATH` (add to `~/.bashrc`). The Angular CLI is a project dependency – use `npm start` / `npx ng …`; a global install (`npm i -g @angular/cli`) is optional.
```bash
cd frontend && npm install && npm start      # http://localhost:4200
npm run build                                 # production build
```

## MySQL
See [DATABASE_DOCUMENTATION.md](DATABASE_DOCUMENTATION.md). Summary: `sudo mysql < backend/sql/01_create_database.sql`, put the credentials in `backend/.env`, run `alembic upgrade head`.

## OpenAI configuration
Add `OPENAI_API_KEY=sk-…` to `backend/.env`, restart uvicorn, open Settings in the app – “AI available: Yes”. The key never leaves the server. Verify the model names in `OPENAI_MODELS` exist for your account.

## Troubleshooting
| Problem | Cause → fix |
|---|---|
| **FastAPI start-up:** `Invalid or missing configuration …` | `.env` missing or `DATABASE_URL` / `JWT_SECRET_KEY` unset (secret ≥ 32 chars); `CHUNK_OVERLAP` must be < `CHUNK_SIZE/2`; `SINGLE_PASS_TOKEN_LIMIT` ≥ `CHUNK_SIZE`. |
| `ModuleNotFoundError: No module named 'app'` | run uvicorn from `backend/` (`uvicorn app.main:app`), venv active. |
| `Can't connect to MySQL server on '123@localhost'` | The password contains `@` and the URL was split in the wrong place. Fixed in code (the password is encoded automatically); update to the latest version, or write `@` as `%40` in `DATABASE_URL`. |
| `Access denied for user '…'@'localhost'` | User/password in `.env` differ from those in `sql/01_create_database.sql` (user names are case-sensitive; do not leave the `.env.example` placeholders). |
| `/api/health` → `"database":"down"`; `Access denied for user` | wrong credentials in `DATABASE_URL`, user not created, MySQL stopped (`sudo systemctl start mysql`). `Unknown database` → run `01_create_database.sql`. `Table … doesn't exist` → `alembic upgrade head`. |
| `cryptography`/`caching_sha2_password` error | `pip install cryptography` (in requirements). |
| **Upload:** 413 “File exceeds…” | raise `MAX_UPLOAD_SIZE_MB` (and any reverse-proxy limit). |
| 415 `mime_mismatch` / `invalid_*_signature` | the file's real content is not a PDF/DOCX (renamed file). Open and re-save it. |
| 415 `legacy_doc_unsupported` | save as `.docx` in Word/LibreOffice. |
| Upload works in Swagger but not in the app | CORS: add the exact origin to `CORS_ORIGINS`. |
| **PDF:** 422 `pdf_no_text` | scanned/image-only PDF; OCR is not supported. Use a text PDF or run OCR elsewhere (e.g. `ocrmypdf`) first. |
| 422 `pdf_password_protected` | remove the password (user password) and re-upload. |
| 422 `pdf_corrupt` | file damaged; re-export it. |
| garbled characters / wrong order | font encoding or multi-column layout; try exporting a fresh PDF, or use the DOCX. |
| **DOCX:** 422 `docx_invalid` / `docx_empty` | corrupt or empty file; text boxes/headers are not extracted. |
| **AI:** 503 “OpenAI is not configured” | set `OPENAI_API_KEY`, restart. |
| 502 invalid key · 429 quota/rate limit | check key/billing; lower `MAX_CONCURRENT_REQUESTS`; retry later. |
| summary `failed`: “server was restarted…” | uvicorn `--reload` restarted during generation; click *Try again*. |
| 413 `document_too_large` | raise `MAX_CHUNKS` (costs more) or split the document. |
| `summary_truncated` | choose a shorter length. |
| **Angular build:** `The Angular CLI requires a minimum Node.js version…` | upgrade Node (see above). |
| `Could not resolve "@angular/material/..."` / missing modules | `rm -rf node_modules package-lock.json && npm install`. |
| Budget warnings/errors | adjust `budgets` in `angular.json`. |
| Blank icons (text like “upload_file”) | `material-icons` stylesheet missing from `angular.json` `styles`. |
| **CORS:** “blocked by CORS policy” | `CORS_ORIGINS` must contain the exact scheme+host+port of the page (e.g. `http://localhost:4200`); restart backend. |
| “Cannot reach the server” toast | backend not running or `apiBaseUrl` wrong in `src/environments/*.ts` (restart `ng serve` after editing). |
| 401 loops back to login | token expired (`ACCESS_TOKEN_EXPIRE_MINUTES`) – log in again. |
| Port in use | `ss -ltnp | grep -E ':8000|:4200'`, stop the old process or choose another port (`--port`). |
| PDF export shows squares for non-Latin text | install a Unicode font: `sudo apt install fonts-dejavu-core` (DejaVu is used automatically when found). |
