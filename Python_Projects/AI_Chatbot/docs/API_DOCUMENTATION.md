# API Documentation
Base URL `http://localhost:8000/api`. Interactive docs: `/docs` (Swagger) and `/redoc`. All bodies are JSON. Protected endpoints need `Authorization: Bearer <access_token>`.

**Error body (all errors):** `{"detail": "message", "code": "machine_code"}`; validation errors (422) also include `"errors": [{"field","message"}]`.
Common errors: `401` (`not_authenticated`, `invalid_token`, `token_expired`), `404 conversation_not_found` (also for other users’ conversations), `422 validation_error`, `503 database_error`.

## Health
### GET /health  — no auth
200 `{"status":"ok","database":"up","openai_configured":true,"environment":"development"}`; 503 with `"status":"degraded","database":"down"`.

## Authentication
### POST /auth/register — no auth
Body: `{"username":"alice","email":"alice@example.com","password":"password123"}` (username 3–50 `[A-Za-z0-9_.-]`, password 8–72 bytes).
201 → `{"access_token":"…","token_type":"bearer","expires_in":3600,"user":{"id":1,"username":"alice","email":"alice@example.com","is_active":true,"created_at":"2026-12-17T09:45:17Z"}}`
Errors: 409 `email_taken` / `username_taken`, 422.
```bash
curl -X POST localhost:8000/api/auth/register -H 'content-type: application/json' -d '{"username":"alice","email":"alice@example.com","password":"password123"}'
```
### POST /auth/login — no auth
Body `{"email","password"}` → 200 same as register. Errors: 401 `invalid_credentials`, 401 `inactive_user`.
### GET /auth/me — auth → 200 `UserOut`.
### POST /auth/logout — auth → 204 (client deletes its token).

## Conversations (auth)
| Method & path | Body / query | Success | Errors |
|---|---|---|---|
| POST `/conversations` | `{"title"?: str, "model_name"?: str}` | 201 `Conversation` | 422 |
| GET `/conversations` | `skip≥0` (0), `limit` 1–100 (50) | 200 `{"items":[Conversation],"total","skip","limit"}` newest activity first | – |
| GET `/conversations/{id}` | – | 200 `Conversation` | 404 |
| PUT `/conversations/{id}` | `{"title": "New name"}` (1–255, not blank) | 200 `Conversation` | 404, 422 |
| DELETE `/conversations/{id}` | – | 204 (messages cascade) | 404 |

`Conversation`: `{"id":1,"title":"Explain closures…","model_name":"gpt-4.1-mini","created_at":"…Z","updated_at":"…Z"}`

## Chat (auth)
`settings` object (all optional): `{"model":"gpt-4.1-mini","temperature":0.7,"max_output_tokens":2048}`.
Chat-specific errors: 400 `unsupported_model`, `unsupported_parameter`, `invalid_parameter`, `nothing_to_regenerate`; 413 `context_length_exceeded`; 429 `openai_rate_limited` / `openai_quota_exceeded`; 502 `openai_invalid_key`, `openai_error`; 503 `openai_not_configured`, `openai_unreachable`; 504 `openai_timeout`.

### GET /chat/models
200 `{"models":[{"id":"gpt-4.1-mini","supports_temperature":true,"is_default":true}],"default_model":"gpt-4.1-mini","max_output_tokens_limit":8192,"openai_configured":true}`
### GET /chat/{conversation_id}/messages
Query `skip` (0), `limit` 1–1000 (500). 200 `{"items":[Message],"total":4,"skip":0,"limit":500}`; `Message`: `{"id","conversation_id","role":"user|assistant","content","token_usage":42|null,"created_at"}`. 404.
### DELETE /chat/{conversation_id}/messages → 204 (clear conversation). 404.
### POST /chat/{conversation_id}/messages (non-streaming)
Body `{"content":"Hello","settings":{…}}` (1–32000 chars). 201 `{"user_message":Message,"assistant_message":Message,"conversation":Conversation}`.
### POST /chat/{conversation_id}/stream (streaming)
Same body. Response `text/event-stream`; each frame is `data: <json>\n\n`:
```
data: {"type":"start","user_message":{…Message…}}
data: {"type":"delta","content":"Hello "}
data: {"type":"delta","content":"world"}
data: {"type":"done","message":{…Message…},"conversation":{…Conversation…},"truncated":false}
```
or, on a failure mid-stream: `data: {"type":"error","detail":"…","code":"openai_rate_limited","partial_saved":true}`.
```bash
curl -N -X POST localhost:8000/api/chat/1/stream -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"content":"hello"}'
```
Failures before streaming begins (auth, ownership, invalid settings) are ordinary JSON errors with the matching status code.
### POST /chat/{conversation_id}/regenerate
Body `{"settings":{…}}` (may be `{}`). Deletes the last assistant message and streams a new one (same SSE protocol). 400 `nothing_to_regenerate` for empty conversations.

## Swagger
Configured in `app/main.py` (title, description, version); every route has tags and typed models so `/docs` is complete. Use the **Authorize** button with the token from `/auth/login`.
