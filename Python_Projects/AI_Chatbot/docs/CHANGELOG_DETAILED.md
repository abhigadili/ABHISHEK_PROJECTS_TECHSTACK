# Detailed Changelog

> Honest note on process: the entries are grouped by implementation step in the order the work was done. The document itself was written after the code was complete (not appended after each file), but it was written from the actual files, not from a plan.

Format per entry: **Files** · **What** · **Why** · **How** · **Dependencies** · **Impact** · **Code refs**.

## Phase 1 – Environment inspection (no files changed)
Findings: Python 3.12.3 ✔, `python3 -m venv` ✔, MySQL 8.0.46 installed and running on 127.0.0.1:3306 ✔, Node/npm **missing**, `/home/Documents` does not exist and `/home` is not writable by the user, no `sudo` without password, MySQL root/user credentials unknown (`mysql` as the OS user → access denied), 359 GB free disk.
Decisions: (a) the project path `/home/Documents/PROJECTS_TECKSTACK/...` was interpreted as the user’s home → `/home/agadili/Documents/PROJECTS_TECKSTACK/Python_Projects/AI_Chatbot`; (b) Node LTS (v26.15.0) was unpacked into `~/.local/node` (user-space, no system change); (c) MySQL credentials were not guessed → database setup is scripted/documented and live-MySQL verification is left to the user.

## Change 1 – Backend scaffolding & dependencies
**Files:** `backend/venv`, `backend/requirements.txt`, package `__init__.py` files, `.gitignore`, `.env.example`. **What:** folder structure, virtualenv, dependencies. **Why:** isolate Python deps; document config. **Dependencies introduced (installed versions):** fastapi 0.168.1, uvicorn 0.58.0, openai 3.72.0, pydantic 2.14.4 + pydantic-settings, email-validator, SQLAlchemy 2.1.10, PyMySQL 1.2.4, cryptography, python-dotenv, alembic 1.20.1, PyJWT 2.15.1, bcrypt 5.1.0 (+ httpx for validation only, not in requirements). **Impact:** everything. **Decision:** `bcrypt` used directly rather than passlib (passlib is unmaintained and incompatible with bcrypt ≥ 4.1); `PyJWT` rather than python-jose (unmaintained).

## Change 2 – Configuration (`app/core/config.py`)
`Settings` with typed env vars, fail-fast validation (required `DATABASE_URL`, `JWT_SECRET_KEY` ≥ 32 chars). Why: requirement “validate required env vars at startup with meaningful errors”. Verified: running without `.env` prints a list of missing variables and exits 1. `OPENAI_API_KEY` is optional at startup by design. Extra env vars added beyond the required list: `OPENAI_MODELS`, `OPENAI_TIMEOUT_SECONDS`, `MAX_CONTEXT_TOKENS`, `MAX_OUTPUT_TOKENS_LIMIT`, `SYSTEM_PROMPT`.

## Change 3 – Exceptions, security, logging
`core/exceptions.py` (AppError hierarchy), `core/security.py` (bcrypt + JWT), `utils/logger.py` (JSON logs). Why: domain errors independent of HTTP; secure auth primitives; structured logs. Impact: used by every service/route.

## Change 4 – Database layer & models
`database/base.py`, `database/connection.py`, `models/{user,conversation,message}.py`. Tables/columns exactly as specified; FKs with `ON DELETE CASCADE`; indexes; CHECK on role; `UTCDateTime` for UTC timestamps; `MEDIUMTEXT` for content on MySQL. Why: relational integrity, UTC. Code refs: `UTCDateTime`, `LongText`, `Message.__table_args__`.

## Change 5 – Migrations & SQL scripts
`alembic.ini`, `migrations/env.py`, `migrations/script.py.mako`, `migrations/versions/0001_initial_schema.py`, `sql/01_create_database.sql`, `sql/02_create_tables.sql`. Why: reproducible schema. Verified: `alembic upgrade head --sql` with a MySQL URL emits correct MySQL DDL (InnoDB, utf8mb4, MEDIUMTEXT, FKs, indexes); upgrade → downgrade → upgrade executed on a scratch SQLite file. **Not yet executed on real MySQL** (no credentials). The SQL scripts contain a password placeholder that the user must replace.

## Change 6 – Schemas
`schemas/{auth,user,conversation,chat}.py`. Input validation (lengths, regex, e-mail, temperature range, bcrypt 72-byte limit). Passwords/hashes are never in output schemas.

## Change 7 – Repositories
`repositories/{user,conversation,chat}_repository.py`. All SQL in one layer; conversation lookups always filter by `user_id` (authorisation by construction).

## Change 8 – Services
`services/auth_service.py` (duplicate checks, timing-equalised login), `conversation_service.py` (404-on-foreign), `chat_service.py` (turn preparation, regeneration, SSE generator with own DB session and partial-save on error/cancel, auto-title), `openai_service.py` (see Change 9).

## Change 9 – OpenAI service
`services/openai_service.py`. Uses the Responses API with `stream=True, store=False` (checked against the installed SDK’s signature: `client.responses.create(...)` accepts `instructions`, `input`, `max_output_tokens`, `temperature`, `stream`, `store`). Parameter validation, context trimming, exception translation (invalid key, rate limit, quota, timeout, network, context length, model not found). Why: requirement to isolate OpenAI in a service layer and handle every failure mode. Verified with real SDK calls: no key → 503; invalid key → 502 `openai_invalid_key` (the invalid-key call is rejected by OpenAI and is not billable); unreachable host → 503 `openai_unreachable`.

## Change 10 – API routes, dependencies, middleware, main
`api/routes/{auth,conversations,chat,health}.py`, `core/dependencies.py`, `middleware/error_handler.py`, `main.py`. Endpoints as specified plus `POST /auth/logout`, `GET /chat/models`, `DELETE /chat/{id}/messages` (clear conversation). Adjustments to the suggested design: no `users.py` router (covered by `/auth/me`); `/chat/{id}/regenerate` streams (same SSE protocol) instead of returning JSON, because the UI shows regenerated text live. Central error format `{detail, code}`; CORS from env; request-ID header + request log.

## Change 11 – Frontend scaffolding
`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.env.example`, `.gitignore`, `public/favicon.svg`, `src/styles/index.css`. Dependencies: react 19.3, react-dom, react-router-dom 7.18, axios 1.22, lucide-react 1.94, react-markdown 10.1, remark-gfm 4, rehype-highlight 7, highlight.js 11.13; dev: typescript 7.0.2, vite 8.4.4, @vitejs/plugin-react 6.3, tailwindcss + @tailwindcss/vite 4.3, @tailwindcss/typography, @types/react(-dom). Chosen: Context API (not Redux) – small app; TypeScript.

## Change 12 – Types, utils, services
`types/*`, `utils/{constants,helpers}.ts`, `services/{api,authService,conversationService,chatService}.ts`. `chatService` implements SSE over `fetch` (axios cannot stream; EventSource cannot POST/authorize).

## Change 13 – Contexts & hooks
`context/{ToastContext,ThemeContext,AuthContext,ChatContext}.tsx`, `hooks/{useAuth,useChat}.ts`. Streaming state machine, optimistic messages, abort/stop, re-sync after errors, persisted settings and theme.

## Change 14 – Components & pages
`components/common/*`, `components/auth/*`, `components/layout/*`, `components/conversations/*`, `components/chat/*`, `pages/*`, `routes/AppRoutes.tsx`, `App.tsx`, `main.tsx`. All features of section 3 of the brief (copy, regenerate, markdown, highlighting, confirmation dialogs, empty state, themes, responsive layout, error toasts).

## Change 15 – Bundle splitting
`routes/AppRoutes.tsx`: `ChatPage` lazy-loaded. Why: the first build warned about a 686 kB chunk; now main chunk 332 kB / chat chunk 356 kB, no warning.

## Change 16 – Documentation
`docs/*.md`, root `README.md`, root `.gitignore`.

## Change 17 – Cleanup
Removed the temporary `backend/.env` and scratch SQLite DB used for validation (the repo ships only `.env.example`). Throw-away validation scripts were kept **outside** the project (the brief asked not to generate test suites).

---
# Validation performed (actual results)
| Check | Command | Result |
|---|---|---|
| Python deps install | `pip install -r requirements.txt` | OK |
| Imports / route registration | `from app.main import app` → OpenAPI paths | 11 route groups registered (health, auth×4, conversations×5, chat×6 ops) |
| Config validation | import without `.env` | exit with clear list of missing vars |
| Migration SQL (MySQL dialect) | `alembic upgrade head --sql` | correct DDL |
| Migration execution | `alembic upgrade head / downgrade base / upgrade head` (SQLite scratch DB) | OK |
| API behaviour (FastAPI TestClient, OpenAI replaced by a fake stream) | register/login/me, duplicate e-mail 409, bad password 401, missing/garbage token 401, conversation create/list/pagination/rename/blank-title 422, streaming `start/delta*/done`, auto-title, context sent to model (history grows), regenerate, non-stream send, invalid model 400, temperature on reasoning model 400, token limit 400, **cross-user access → 404 on get/put/delete/messages/stream**, mid-stream error → `error` event with partial saved, clear, delete cascade (0 orphan messages) | all assertions passed |
| Live HTTP server (uvicorn on :8000, curl) | health, CORS preflight (allowed origin → 200 + headers; disallowed → 400), register, create conversation, `/stream` without key → `start` + `error openai_not_configured` frames, history persisted, `/docs` and `/openapi.json` → 200 | OK; server stopped afterwards |
| OpenAI error translation (real SDK) | no key / invalid key / unreachable host | 503 / 502 `openai_invalid_key` / 503 `openai_unreachable` |
| Frontend type check | `npm run typecheck` (tsc, confirmed it catches a deliberate error) | 0 errors |
| Frontend production build | `npm run build` | success; main 332 kB, chat chunk 356 kB (gzip 108 + 107 kB) |

## Not verified (needs you)
1. **Live MySQL**: no credentials were available, so tables/queries were not run against MySQL itself (only SQLAlchemy/Alembic against MySQL-dialect SQL generation, and functional tests on SQLite). Follow DATABASE_DOCUMENTATION.md, then open `/api/health` and run the flow once.
2. **Live OpenAI completion**: needs a valid `OPENAI_API_KEY` and billing. Also confirm the model names in `OPENAI_MODELS` exist for your account.
3. **Browser rendering/UX**: the frontend was type-checked and built, and its network protocol was exercised via curl/TestClient, but it was not opened in a real browser in this session (no browser automation used). Do a visual pass: login, chat, streaming, theme toggle, mobile width.
4. Lint: no ESLint configured (not requested); TypeScript strict checks are the static gate.

---
## Fix – first-time setup errors with `alembic upgrade head` (2026-12-17)
- **Symptom:** `Can't connect to MySQL server on '123@localhost' (Name or service not known)`, then after the first fix `Access denied for user 'CHATBOT_DB_USER'@'localhost'`.
- **Cause 1:** the MySQL password contained `@`. In a URL the first `@` ends the user info, so the rest of the password plus `localhost` was read as the host. **Fix:** `normalize_database_url()` in `app/core/config.py` splits at the *last* `@` and percent-encodes the password (already-encoded passwords are unchanged, the function is idempotent). Passwords with `@ / : #` now work as typed. Also applied to the AI Document Summarizer backend, which shares the loader pattern.
- **Cause 2:** `.env` still held the placeholder user `CHATBOT_DB_USER` copied from `.env.example`, while `sql/01_create_database.sql` creates `chatbot_user`. **Fix:** `.env` user corrected; `.env.example` placeholders now match the scripts (`chatbot_user` / `summarizer_user`) and carry a comment.
- **Verification (executed):** URL parsing tested on five forms (special characters, plain, already encoded, query string, sqlite); `alembic upgrade head` run against the real local MySQL: `0001 (head)` reached; first live MySQL check for this project. Password was never printed.
