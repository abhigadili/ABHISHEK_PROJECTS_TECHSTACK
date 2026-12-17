# Project Architecture

## 1. Overall architecture
```
┌──────────────┐  HTTPS/JSON + SSE   ┌──────────────────────────────┐   SQL (PyMySQL)   ┌──────────┐
│ React SPA    │ ──────────────────► │ FastAPI  (routes → services  │ ────────────────► │  MySQL   │
│ (Vite, :5173)│ ◄────────────────── │  → repositories)  (:8000)    │ ◄──────────────── │  (local) │
└──────────────┘   Bearer JWT        └──────────────┬───────────────┘                   └──────────┘
                                                    │ HTTPS (OpenAI SDK, API key from .env)
                                                    ▼
                                             OpenAI Responses API
```
Rules that shape everything:
1. Only the backend holds secrets (OpenAI key, JWT secret, DB password).
2. The backend is the single source of truth for history. OpenAI is called with `store=False`; we re-send the (trimmed) history on each request.
3. Layering on the backend: **route → service → repository → ORM**. Routes know HTTP, services know business rules, repositories know SQL.

## 2. Frontend architecture
- **Routing** (`routes/AppRoutes.tsx`): `/login`, `/register` (wrapped in `PublicOnlyRoute`), `/chat` and `/chat/:conversationId` (wrapped in `ProtectedRoute`). The URL is the source of truth for “which conversation is open”.
- **State** via Context API (small app, no Redux needed): `AuthContext` (user + token), `ThemeContext`, `ToastContext`, `ChatContext` (conversation list, open messages, settings, streaming state machine). `ChatProvider` is mounted inside the chat page and receives `activeId` from the URL.
- **Services** (`services/*`) are the only code that does HTTP. `api.ts` is a configured axios instance (base URL, bearer interceptor, 401 → logout event). Streaming uses `fetch` in `chatService.ts` because axios can’t stream in browsers and `EventSource` can’t POST or send headers.
- **Components** are presentation-only and read state via `useChat()` / `useAuth()`. `MessageBubble` and `MarkdownRenderer` are `memo`-ised so that during streaming only the last bubble re-renders.
- The chat page chunk (markdown + highlight.js) is lazy-loaded.

## 3. Backend architecture
| Layer | Files | Responsibility |
|---|---|---|
| HTTP | `api/routes/*.py` | parse/validate input (Pydantic), call a service, shape output & status codes |
| Dependencies | `core/dependencies.py` | build repos/services per request, authenticate (`get_current_user`) |
| Services | `services/*.py` | rules: ownership, validation of model params, titles, context building, streaming, persistence |
| Repositories | `repositories/*.py` | all SQLAlchemy queries |
| Persistence | `models/*.py`, `database/*.py` | ORM tables, engine/session |
| Cross-cutting | `middleware/error_handler.py`, `utils/logger.py`, `core/config.py`, `core/exceptions.py`, `core/security.py` | error format, logging, settings, JWT/bcrypt |

All errors have one JSON shape: `{"detail": "<message>", "code": "<machine_code>"}` (validation errors add `errors: [...]`).

## 4. Database architecture
`users 1──* conversations 1──* messages`, FK `ON DELETE CASCADE` both levels. See [DATABASE_DOCUMENTATION.md](DATABASE_DOCUMENTATION.md).

## 5. OpenAI integration architecture
All OpenAI code is in `services/openai_service.py` (`OpenAIService`): model catalog, parameter validation, history trimming, streaming via `AsyncOpenAI.responses.create(stream=True)`, and translation of SDK exceptions into `AppError`s. `ChatService` depends on it; routes never import `openai`. See [OPENAI_INTEGRATION.md](OPENAI_INTEGRATION.md).

## 6. Request–response flow (non-streaming example: `POST /api/chat/{id}/messages`)
1. React calls `chatService`… (the UI itself uses streaming; this endpoint exists for scripts/API clients).
2. `get_current_user` reads `Authorization: Bearer`, verifies the JWT, loads the user.
3. `ChatService.start_turn`: checks the conversation belongs to the user (404 otherwise), validates model/temperature/max tokens, stores the user message, sets the auto title on the first message, loads full history.
4. `ChatService.reply` → `OpenAIService.complete` → OpenAI; stores the assistant message with token usage.
5. Response `{user_message, assistant_message, conversation}` (201).
Any `AppError` along the way is converted to `{detail, code}` by `error_handler.py`.

## 7. Streaming response flow (`POST /api/chat/{id}/stream`)
```
React ChatInput ─► ChatContext.sendMessage ─► chatService.stream (fetch POST)
                                   │
FastAPI: start_turn (validate, save user msg)  ─►  StreamingResponse(stream_events)
   stream_events:  yield  data:{"type":"start","user_message":{…}}
                   for each OpenAI delta: yield data:{"type":"delta","content":"…"}
                   save assistant message (own DB session)
                   yield  data:{"type":"done","message":{…},"conversation":{…},"truncated":false}
                   (on failure: data:{"type":"error","detail","code","partial_saved"})
React: reads response.body with a TextDecoderStream, splits frames on "\n\n",
       appends deltas to the placeholder assistant bubble, swaps it for the saved message on "done".
```
- Errors *before* streaming starts (401, 404, 400 bad model) are normal JSON responses with a non-2xx status; errors *during* streaming arrive as an `error` event because the 200 status is already sent.
- “Stop” aborts the fetch; the server sees the cancellation, persists the partial answer, and the client re-syncs from the DB.
- Regenerate (`POST /regenerate`) deletes the last assistant message and uses the same event protocol.

## 8. Authentication flow
1. `POST /auth/register` or `/auth/login` → `{access_token, expires_in, user}`. Passwords: bcrypt (`core/security.py`); login timing is equalised for unknown e-mails; error is generic (“Incorrect email or password”).
2. The SPA stores the token in `localStorage` (`chatbot.token`) and sets `user` in `AuthContext`.
3. axios interceptor adds `Authorization: Bearer <token>`; `fetch` streaming adds it manually.
4. Backend `get_current_user` verifies signature, `exp` (default 60 min) and that the user still exists and is active.
5. On 401 the client fires `chatbot:auth-expired`; `AuthContext` clears the session and `ProtectedRoute` redirects to `/login`.
6. Logout: `POST /auth/logout` (204) then the token is deleted client-side (JWTs are stateless; there is no server-side revocation list).
7. On page reload `AuthContext` validates a stored token with `GET /auth/me`.

*Security note:* `localStorage` tokens are readable by any script on the page (XSS). This is a common trade-off for SPAs; the app renders Markdown without raw HTML (react-markdown escapes HTML by default) to limit that risk. Cookie-based sessions would be the alternative.

## 9. Conversation management flow
- **Create**: the UI lazily creates a conversation on the first message (`POST /conversations`, then navigates to `/chat/{id}`; `skipLoadFor` ref prevents re-fetching the empty list and wiping the optimistic message). `POST /conversations` is also available directly.
- **Title**: first message → first 60 characters (no extra OpenAI cost).
- **List/load**: `GET /conversations?skip&limit` (newest activity first, paginated); `GET /chat/{id}/messages` when opening one.
- **Rename**: `PUT /conversations/{id}`; **Delete**: `DELETE …` (cascade removes messages); **Clear**: `DELETE /chat/{id}/messages`.
- **Ownership**: every repository lookup includes `user_id`; foreign ids return 404 (not 403) so ids cannot be probed.
