# Project 1 – AI Chatbot

A full-stack AI chat application: **React + TypeScript + Tailwind** frontend, **FastAPI** backend, **OpenAI Responses API** for answers (streamed token-by-token), and **local MySQL** for users, conversations and messages.

## Features
- Register / login / logout with bcrypt-hashed passwords and JWT access tokens; every chat resource is owned by a user.
- ChatGPT-style UI: streaming answers, Markdown + syntax-highlighted code, copy (message and code block), regenerate, stop generating, auto-scroll, Enter to send / Shift+Enter for newline.
- Conversations: create, auto-title (from the first message), rename, delete (with confirmation), list in sidebar grouped by date, persisted in MySQL.
- Settings: model picker (from a server-side allow-list), temperature (only for models that support it), max output tokens, clear conversation; saved in the browser.
- Light / dark theme, responsive layout (sidebar becomes a drawer on mobile), toast error notifications.
- Robust error handling for invalid API key, rate limits/quota, timeouts, network failures and over-long context.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router 7, Axios, lucide-react, react-markdown + remark-gfm + rehype-highlight |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic v2 / pydantic-settings, SQLAlchemy 2, PyMySQL, Alembic, PyJWT, bcrypt, OpenAI Python SDK |
| Database | MySQL 8 (local, utf8mb4, InnoDB) |
| AI | OpenAI Responses API (`responses.create(stream=True)`) |

## Architecture (short)
`Browser (React)  ⇄  FastAPI (/api/*)  ⇄  MySQL`  and  `FastAPI  ⇄  OpenAI API`.
The browser never talks to OpenAI and never sees the API key. Details: [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md).

## Folder structure
```
AI_Chatbot/
├── backend/
│   ├── app/
│   │   ├── main.py                  # app factory, CORS, routers, lifespan
│   │   ├── api/routes/              # auth.py conversations.py chat.py health.py   (HTTP layer)
│   │   ├── core/                    # config.py security.py dependencies.py exceptions.py
│   │   ├── models/                  # SQLAlchemy ORM: user.py conversation.py message.py
│   │   ├── schemas/                 # Pydantic request/response models
│   │   ├── services/                # business logic: auth, conversation, chat, openai
│   │   ├── repositories/            # all SQL lives here
│   │   ├── database/                # base.py (Base, UTCDateTime) connection.py (engine/session)
│   │   ├── middleware/error_handler.py   # exception handlers + request logging
│   │   └── utils/logger.py          # JSON structured logging
│   ├── migrations/                  # Alembic (versions/0001_initial_schema.py)
│   ├── sql/                         # 01_create_database.sql  02_create_tables.sql
│   ├── alembic.ini  requirements.txt  .env.example  .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/{common,layout,chat,conversations,auth}/
│   │   ├── pages/{Login,Register,Chat}/
│   │   ├── context/   (Auth, Chat, Theme, Toast)     hooks/ (useAuth, useChat)
│   │   ├── services/  (api, authService, chatService, conversationService)
│   │   ├── types/  utils/  routes/AppRoutes.tsx  styles/index.css  App.tsx  main.tsx
│   ├── package.json  vite.config.ts  tsconfig.json  .env.example
└── docs/   (this documentation)
```
(`users.py` route from the suggested layout was intentionally omitted: `/api/auth/me` covers the only user endpoint needed. User preferences live in browser storage.)

## Prerequisites
- Ubuntu with Python ≥ 3.10 (`python3 --version`; developed on 3.12) and `python3-venv`.
- Node.js ≥ 20 + npm. If missing: `sudo apt install nodejs npm` (may be old) or install an LTS tarball from nodejs.org into your home directory (this is how it was done during development: `~/.local/node`, then `export PATH=$HOME/.local/node/bin:$PATH`).
- MySQL 8 server running locally (`systemctl is-active mysql`).
- An OpenAI API key (for live answers).

## Installation & configuration
### 1. Database (details in [DATABASE_DOCUMENTATION.md](DATABASE_DOCUMENTATION.md))
```bash
cd backend
# edit the password in sql/01_create_database.sql first, then:
sudo mysql < sql/01_create_database.sql
```
(or create your own DB/user – any credentials work, the app only reads `DATABASE_URL`).

### 2. Backend
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit .env
```
Fill in `.env`:
| Variable | Meaning |
|---|---|
| `OPENAI_API_KEY` | your key (server only). Optional at startup; chat returns 503 until set |
| `OPENAI_MODEL` | default model (default `gpt-4.1-mini`) |
| `OPENAI_MODELS` | comma-separated allow-list shown in the UI |
| `DATABASE_URL` | `mysql+pymysql://USER:PASSWORD@localhost:3306/ai_chatbot?charset=utf8mb4` (URL-encode special characters in the password) |
| `JWT_SECRET_KEY` | **required**, ≥32 chars: `python3 -c "import secrets; print(secrets.token_urlsafe(64))"` |
| `JWT_ALGORITHM` / `ACCESS_TOKEN_EXPIRE_MINUTES` | default `HS256` / `60` |
| `APP_ENV` | `development` or `production` |
| `CORS_ORIGINS` | comma-separated browser origins allowed to call the API |
| `OPENAI_TIMEOUT_SECONDS`, `MAX_CONTEXT_TOKENS`, `MAX_OUTPUT_TOKENS_LIMIT` | optional tuning |

Create the tables:
```bash
alembic upgrade head
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # optional; only needed to change VITE_API_BASE_URL
```

## Running
```bash
# terminal 1
cd backend && source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# terminal 2
cd frontend && npm run dev
```
| What | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| Health | http://localhost:8000/api/health |

Production build of the frontend: `npm run build` (output in `frontend/dist`).

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| Backend exits with `Invalid or missing configuration …` | `.env` missing, or `DATABASE_URL` / `JWT_SECRET_KEY` not set (or secret < 32 chars). |
| `/api/health` shows `"database":"down"` | wrong credentials/DB name in `DATABASE_URL`, MySQL not running, or tables not created. `Access denied` → create the user (step 1). |
| `Unknown database 'ai_chatbot'` | run `sql/01_create_database.sql`. |
| `Table … doesn't exist` | run `alembic upgrade head`. |
| Chat shows “OpenAI is not configured” (503) | set `OPENAI_API_KEY` in `backend/.env`, restart uvicorn. |
| “OpenAI rejected the API key” (502) | key is wrong/revoked. |
| “rate limit” / “quota exceeded” (429) | slow down or check billing on the OpenAI account. |
| Browser: CORS error | add the exact frontend origin (scheme+host+port) to `CORS_ORIGINS`, restart backend. |
| Frontend “Cannot reach the server” | backend not running, or `VITE_API_BASE_URL` wrong (restart `npm run dev` after editing `.env`). |
| Model rejects a setting | reasoning models (`o*`, `gpt-5*`) don’t accept temperature – the UI disables it. Models are matched by name prefix in `openai_service.py`. |
| Special characters in DB password break the URL | percent-encode them (`@`→`%40`, `/`→`%2F`, `:`→`%3A`). |

## Validation status
See the end of [CHANGELOG_DETAILED.md](CHANGELOG_DETAILED.md) for exactly what was verified and what needs a live OpenAI key / live MySQL credentials.
