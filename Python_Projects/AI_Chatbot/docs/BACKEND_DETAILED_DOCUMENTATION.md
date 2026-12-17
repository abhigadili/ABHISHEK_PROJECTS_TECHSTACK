# Backend – Detailed Documentation

## Concepts used in this app
- **FastAPI**: async web framework. Routes are plain functions with typed parameters; FastAPI validates input, serialises output (`response_model`) and generates OpenAPI/Swagger (`/docs`). Routes that only touch the DB are `def` (run in a thread pool); routes that await OpenAI are `async def`.
- **Pydantic (v2)**: `schemas/*` define and validate every request/response. `from_attributes=True` lets a schema be built from an ORM object. `pydantic-settings` loads configuration from env/.env.
- **SQLAlchemy 2**: ORM (`models/*`) + `Session`. Sessions are synchronous (PyMySQL); queries are short, so they are called directly from async routes. Trade-off: simpler code vs. blocking the event loop for a few ms per query; at this scale it is fine, and the long operation (OpenAI) is fully async.
- **Dependency injection** (`Depends`): `get_db` yields a session per request; `get_current_user`, `get_chat_service` etc. build on it. Tests/other code can override any dependency.
- **JWT**: signed token `{sub: user_id, iat, exp}` (HS256). No DB lookup to verify the signature, but we still load the user to ensure it exists/is active.
- **Repository pattern**: classes that hold all queries so services contain no SQL and can be reasoned about independently.
- **Service layer**: business rules and orchestration.
- **Middleware / handlers**: request logging middleware and central exception handlers give one consistent error format.

---
## `app/main.py`
- **Why**: application entry point (`uvicorn app.main:app`).
- **Does**: configures logging, creates `FastAPI` with title/description (Swagger metadata), a `lifespan` that logs startup, test-connects to MySQL (logs an error but keeps running so `/api/health` can report it), warns if `OPENAI_API_KEY` is missing and disposes the engine on shutdown; adds `CORSMiddleware` (origins from `CORS_ORIGINS`), request logging, error handlers; mounts all routers under `/api`.
- **Why this way**: failing soft on DB at startup keeps the process inspectable; configuration errors, by contrast, fail hard (see config).

## `app/core/config.py`
- **Class `Settings`** (pydantic-settings) – all env variables, typed. Required: `DATABASE_URL`, `JWT_SECRET_KEY` (validator: ≥32 chars, not a placeholder). Properties: `cors_origin_list`, `model_list` (allow-list, always includes `OPENAI_MODEL`), `openai_configured`.
- **`get_settings()`** – on validation failure prints a readable list (“JWT_SECRET_KEY: …”) to stderr and exits with code 1. `settings = get_settings()` is the module-level singleton imported everywhere.
- **Why**: fail fast at startup, never hard-code secrets. `OPENAI_API_KEY` is deliberately optional so the rest of the app (auth, history, health) works without it.

## `app/core/exceptions.py`
`AppError(message, code, status_code)` and subclasses `BadRequestError (400)`, `AuthenticationError (401)`, `ForbiddenError (403)`, `NotFoundError (404)`, `ConflictError (409)`, `UpstreamError (502 default)`. Services raise these without knowing about HTTP objects; `error_handler.py` renders them.

## `app/core/security.py`
- `hash_password` / `verify_password` – `bcrypt` directly (passlib is unmaintained and breaks with bcrypt ≥ 4.1). bcrypt only uses the first 72 bytes, so the schema rejects longer passwords.
- `create_access_token(user_id)` → `(token, expires_in)`; `decode_access_token(token)` → user id, raising `AuthenticationError` with codes `token_expired` / `invalid_token`; requires `exp` and `sub` claims.

## `app/core/dependencies.py`
Wiring: `get_auth_service`, `get_conversation_service`, `get_chat_service`, and `get_current_user` (HTTPBearer with `auto_error=False` so missing credentials produce *our* 401 JSON, not FastAPI’s default 403). The module-level `openai_service` is injected into `ChatService`.

## `app/database/base.py`
- `Base` – declarative base. `utcnow()` – tz-aware UTC.
- `UTCDateTime` – `TypeDecorator`: MySQL `DATETIME` has no timezone, so we store naive UTC and re-attach `UTC` on read; the API therefore always serialises ISO strings ending in `Z`.
- `LongText` – `TEXT` generically, `MEDIUMTEXT` on MySQL (TEXT’s 64 KB limit is too small for long answers).

## `app/database/connection.py`
Creates the `engine` (`pool_pre_ping=True` revives connections MySQL closed; `pool_recycle=1800`), `SessionLocal` (`expire_on_commit=False` so returned objects stay readable after commit) and `get_db`. Contains a tiny SQLite branch used only for offline validation (FK pragma to mimic InnoDB cascades) – MySQL is the supported database.

## `app/models/*`
- `User` – unique `username`, `email`; `is_active`; relationship to conversations (`cascade="all, delete-orphan", passive_deletes=True` → DB-level `ON DELETE CASCADE` does the work).
- `Conversation` – `user_id` FK (cascade), `title`, `model_name`, timestamps, index `(user_id, updated_at)` for the sidebar query; messages ordered by id.
- `Message` – `conversation_id` FK (cascade), `role` with CHECK (`user`/`assistant`), `content` (long text), nullable `token_usage`, index `(conversation_id, id)`.

## `app/schemas/*`
- `auth.py`: `RegisterRequest` (username regex/length, `EmailStr`, password 8–72 bytes, e-mail lower-cased), `LoginRequest`, `TokenResponse`.
- `user.py`: `UserOut` (never includes the hash).
- `conversation.py`: `ConversationCreate/Update/Out/List` (`DEFAULT_TITLE = "New chat"`; rename rejects blank titles).
- `chat.py`: `ChatSettings` (temperature 0–2, max tokens ≥16), `SendMessageRequest` (1–32000 chars, not blank), `RegenerateRequest`, `MessageOut/List`, `SendMessageResponse`, `ModelInfo/ModelCatalog`.

## `app/repositories/*`
- `UserRepository`: `get`, `get_by_email`, `get_by_username`, `create`.
- `ConversationRepository`: `create`, `get_for_user(id, user_id)` (**ownership enforced in SQL**), `list_for_user(user_id, skip, limit)` → `(items, total)`, `update(**fields)` (also bumps `updated_at`), `delete`.
- `ChatRepository`: `add_message`, `list_messages(skip, limit)`, `count`, `last_message`, `delete_message`, `clear`.
Each repository commits its own writes – simple and adequate because every use-case here is a single write.

## `app/services/auth_service.py`
`AuthService.register` (duplicate e-mail/username → 409), `login` (constant-ish time via a dummy hash, generic error, inactive check), `_token_response`.

## `app/services/conversation_service.py`
`get_owned` (404 for missing *or* foreign), `create` (falls back to the default model if an unknown model is requested), `list`, `rename`, `delete`.

## `app/services/openai_service.py`
The only module importing `openai`. Key members: `model_supports_temperature`, `OpenAIService.catalog()`, `resolve_params()` (model must be in allow-list; temperature rejected for reasoning models; max tokens ≤ `MAX_OUTPUT_TOKENS_LIMIT`), `build_input()` (history trimming), `stream()` (async generator of `StreamChunk`), `complete()`, `_translate()` (SDK exception → `AppError`). Detailed in [OPENAI_INTEGRATION.md](OPENAI_INTEGRATION.md).

## `app/services/chat_service.py`
- `start_turn` – ownership → validate params (before any write) → save user message → auto-title/model update → build `Turn(history, params)`.
- `start_regeneration` – deletes the trailing assistant message, requires the last message to be a user message.
- `reply` – non-streaming path.
- `stream_events` – the SSE generator (events described in PROJECT_ARCHITECTURE). Opens **its own** `SessionLocal()` to save the assistant message because the request-scoped session may be closed once the response body is being streamed. Handles `AppError`, unexpected errors, and `CancelledError` (client disconnect) by saving any partial text first.
- `make_title`, `sse` helpers.

## `app/api/routes/*`
`auth.py` (register 201, login, logout 204, me), `conversations.py` (CRUD + pagination, delete 204), `chat.py` (models, send, list, clear, stream, regenerate; SSE headers disable proxy buffering), `health.py` (DB ping, 503 when DB is down). Routes contain no business logic.

## `app/middleware/error_handler.py`
Handlers for `AppError`, `HTTPException`, `RequestValidationError` (flattens to `field: message`), `SQLAlchemyError` (503, details only in logs), and a catch-all 500 (no stack traces to clients). `register_request_logging` adds `X-Request-ID` and logs method/path/status/duration.

## `app/utils/logger.py`
`JsonFormatter` – one JSON object per line (`ts, level, logger, msg` + any `extra={}` fields + `exc`). Uvicorn’s access log is disabled in favour of the request logger.

## `migrations/`
`env.py` takes the URL from `settings` (no credentials in `alembic.ini`); `versions/0001_initial_schema.py` creates the 3 tables with explicit constraint names. `sql/*.sql` are the plain-SQL equivalents.
