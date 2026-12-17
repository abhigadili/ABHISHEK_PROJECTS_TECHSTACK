# OpenAI Integration

## What the OpenAI API is
A hosted HTTPS API that runs large language models. You send *instructions* + *input messages* and receive generated text (optionally as a stream of small deltas). Usage is billed per input/output token.

## Authentication & API key configuration
Requests carry `Authorization: Bearer <API key>`; the official SDK does this for you. Put the key **only** in `backend/.env`:
```
OPENAI_API_KEY=sk-...
```
Restart uvicorn afterwards. The key is read by `core/config.py`, used in `services/openai_service.py`, never logged, never stored in the DB and never sent to the browser. (`GET /api/health` and `GET /api/chat/models` only expose a boolean `openai_configured`.)

## How the backend talks to OpenAI
`OpenAIService._get_client()` lazily builds one `AsyncOpenAI(api_key, timeout=OPENAI_TIMEOUT_SECONDS, max_retries=2)`; the SDK retries transient 5xx/connection/429 errors with backoff. We use the **Responses API**:
```python
events = await client.responses.create(
    model=..., instructions=SYSTEM_PROMPT, input=[{"role":"user","content":"…"}, …],
    max_output_tokens=..., temperature=... (only when supported), stream=True, store=False)
async for event in events:  # response.output_text.delta -> text, response.completed -> usage
```
`store=False` means OpenAI does not keep the conversation; our MySQL is the source of truth.

## Prompt construction
- `instructions` = `SYSTEM_PROMPT` env var (default: helpful, concise assistant, answer in Markdown with fenced code blocks).
- `input` = the conversation’s messages in order (`role` + `content`), including the new user message.

## Conversation context
For every request `ChatService` loads all messages of the conversation from MySQL and `OpenAIService.build_input` keeps the **newest** messages that fit in `MAX_CONTEXT_TOKENS` (default 24000; estimate ≈ 3 characters/token, intentionally pessimistic). Older messages are dropped first; the context never starts with an orphaned assistant message; the latest message is always kept. If the model’s real limit is still exceeded, OpenAI answers `context_length_exceeded`, mapped to HTTP 413 with advice to start a new chat. Tune `MAX_CONTEXT_TOKENS` to your model’s window.

## Streaming
`stream()` is an async generator yielding `StreamChunk(delta | total_tokens | truncated)`. `ChatService.stream_events` wraps each delta in an SSE frame (`{"type":"delta","content":…}`) and finally stores the full text with the `total_tokens` from `response.completed`. If the stream ends with `response.incomplete` (max output tokens reached) the final event has `truncated: true` and the UI informs the user.

## Model selection & parameters
- `OPENAI_MODELS` is an allow-list; `OPENAI_MODEL` is the default. Any other model → 400 `unsupported_model`.
- `temperature` (0–2) is accepted only for models that support it. Reasoning families (`o1*`, `o3*`, `o4*`, `gpt-5*`) do not, so the backend rejects it (400 `unsupported_parameter`) and the UI disables the slider. This rule is `model_supports_temperature()` in `openai_service.py` – adjust the prefixes if OpenAI’s model lineup changes.
- `max_output_tokens`: 16 … `MAX_OUTPUT_TOKENS_LIMIT` (default 8192), default request value 2048.
- The chosen model is stored on the conversation (`model_name`).
- Model names/availability change over time; verify the names in `.env` against your OpenAI account’s model list.

## Error handling
| Condition | Result |
|---|---|
| No `OPENAI_API_KEY` | 503 `openai_not_configured` |
| Invalid/forbidden key | 502 `openai_invalid_key` |
| Rate limit | 429 `openai_rate_limited` (SDK already retried twice) |
| Quota exhausted | 429 `openai_quota_exceeded` |
| Timeout | 504 `openai_timeout` |
| Network failure | 503 `openai_unreachable` |
| Context too long | 413 `context_length_exceeded` |
| Other 400 | 400 `openai_bad_request` |
| Unknown model for key | 502 `openai_model_not_found` |
During streaming, failures are delivered as an SSE `error` event (HTTP status is already 200); any text produced before the failure is saved (`partial_saved: true`). Raw OpenAI error text is logged (truncated), not echoed to users except for 400s.

## Tokens & cost
Cost = input tokens (the **entire re-sent history** each turn) + output tokens. Long chats therefore get progressively more expensive; `MAX_CONTEXT_TOKENS` bounds this, and a smaller default model (`gpt-4.1-mini`) keeps cost low. `messages.token_usage` records per-answer totals so you can estimate usage with SQL (see DATABASE_DOCUMENTATION). Check current prices on OpenAI’s pricing page. Titles are generated locally (no extra API call).

## What needs a live key
The code path to OpenAI was verified with a fake stream (everything around it) and with real SDK calls using an invalid key / unreachable host (error translation). A successful real completion has **not** been exercised because no API key was available – the first real request is your final acceptance test.
