"""All communication with the OpenAI API lives here (and only here).

Uses the Responses API (`client.responses.create`), OpenAI's current recommended
interface, with `store=False` so conversation history stays in *our* MySQL database
and is re-sent on every request.
"""
from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass

import openai
from openai import AsyncOpenAI

from app.core.config import settings
from app.core.exceptions import BadRequestError, UpstreamError
from app.schemas.chat import ChatSettings, ModelCatalog, ModelInfo
from app.utils.logger import get_logger

logger = get_logger(__name__)

# Reasoning model families reject the `temperature` parameter.
_NO_TEMPERATURE_PREFIXES = ("o1", "o3", "o4", "gpt-5")
DEFAULT_MAX_OUTPUT_TOKENS = 2048


def model_supports_temperature(model: str) -> bool:
    return not model.lower().startswith(_NO_TEMPERATURE_PREFIXES)


@dataclass(frozen=True)
class ResolvedParams:
    model: str
    temperature: float | None
    max_output_tokens: int


@dataclass
class StreamChunk:
    delta: str = ""
    total_tokens: int | None = None
    truncated: bool = False


def estimate_tokens(text: str) -> int:
    """Cheap, slightly pessimistic token estimate (~3 chars/token) used only for history trimming."""
    return len(text) // 3 + 4


class OpenAIService:
    def __init__(self) -> None:
        self._client: AsyncOpenAI | None = None

    # ------------------------------------------------------------------ config
    def catalog(self) -> ModelCatalog:
        return ModelCatalog(
            models=[
                ModelInfo(id=m, supports_temperature=model_supports_temperature(m), is_default=m == settings.openai_model)
                for m in settings.model_list
            ],
            default_model=settings.openai_model,
            max_output_tokens_limit=settings.max_output_tokens_limit,
            openai_configured=settings.openai_configured,
        )

    def resolve_params(self, requested: ChatSettings, conversation_model: str | None = None) -> ResolvedParams:
        model = requested.model or conversation_model or settings.openai_model
        if model not in settings.model_list:
            raise BadRequestError(
                f"Model '{model}' is not enabled. Available: {', '.join(settings.model_list)}", code="unsupported_model"
            )
        if requested.temperature is not None and not model_supports_temperature(model):
            raise BadRequestError(f"Model '{model}' does not support the temperature setting", code="unsupported_parameter")
        max_tokens = requested.max_output_tokens or min(DEFAULT_MAX_OUTPUT_TOKENS, settings.max_output_tokens_limit)
        if max_tokens > settings.max_output_tokens_limit:
            raise BadRequestError(
                f"max_output_tokens must be between 16 and {settings.max_output_tokens_limit}", code="invalid_parameter"
            )
        return ResolvedParams(model=model, temperature=requested.temperature, max_output_tokens=max_tokens)

    # ----------------------------------------------------------------- context
    @staticmethod
    def build_input(history: list[dict[str, str]]) -> list[dict[str, str]]:
        """Keep the newest messages that fit in MAX_CONTEXT_TOKENS (older ones are dropped first)."""
        budget = settings.max_context_tokens
        kept: list[dict[str, str]] = []
        used = 0
        for message in reversed(history):
            cost = estimate_tokens(message["content"])
            if kept and used + cost > budget:
                break
            kept.append(message)
            used += cost
        kept.reverse()
        while len(kept) > 1 and kept[0]["role"] != "user":  # never start the context with an orphaned answer
            kept.pop(0)
        return kept

    # --------------------------------------------------------------- streaming
    def _get_client(self) -> AsyncOpenAI:
        if not settings.openai_configured:
            raise UpstreamError(
                "OpenAI is not configured: set OPENAI_API_KEY in backend/.env and restart the server",
                code="openai_not_configured",
                status_code=503,
            )
        if self._client is None:
            self._client = AsyncOpenAI(
                api_key=settings.openai_api_key, timeout=settings.openai_timeout_seconds, max_retries=2
            )
        return self._client

    async def stream(self, history: list[dict[str, str]], params: ResolvedParams) -> AsyncIterator[StreamChunk]:
        client = self._get_client()
        kwargs: dict = {
            "model": params.model,
            "instructions": settings.system_prompt,
            "input": self.build_input(history),
            "max_output_tokens": params.max_output_tokens,
            "stream": True,
            "store": False,
        }
        if params.temperature is not None:
            kwargs["temperature"] = params.temperature
        try:
            events = await client.responses.create(**kwargs)
            async for event in events:
                kind = event.type
                if kind == "response.output_text.delta":
                    yield StreamChunk(delta=event.delta)
                elif kind in ("response.completed", "response.incomplete"):
                    usage = event.response.usage
                    yield StreamChunk(
                        total_tokens=usage.total_tokens if usage else None, truncated=kind == "response.incomplete"
                    )
                elif kind == "response.failed":
                    err = event.response.error
                    raise UpstreamError(f"OpenAI failed to generate a response: {getattr(err, 'message', 'unknown error')}")
                elif kind == "error":
                    raise UpstreamError(f"OpenAI stream error: {getattr(event, 'message', 'unknown error')}")
        except openai.OpenAIError as exc:
            raise self._translate(exc) from exc

    async def complete(self, history: list[dict[str, str]], params: ResolvedParams) -> tuple[str, int | None, bool]:
        parts: list[str] = []
        tokens: int | None = None
        truncated = False
        async for chunk in self.stream(history, params):
            parts.append(chunk.delta)
            tokens = chunk.total_tokens if chunk.total_tokens is not None else tokens
            truncated = truncated or chunk.truncated
        return "".join(parts), tokens, truncated

    # ------------------------------------------------------------------ errors
    @staticmethod
    def _translate(exc: openai.OpenAIError) -> UpstreamError | BadRequestError:
        logger.warning("openai_error", extra={"error_type": type(exc).__name__, "detail": str(exc)[:300]})
        if isinstance(exc, openai.AuthenticationError | openai.PermissionDeniedError):
            return UpstreamError(
                "OpenAI rejected the API key. Check OPENAI_API_KEY on the server.", code="openai_invalid_key", status_code=502
            )
        if isinstance(exc, openai.RateLimitError):
            if getattr(exc, "code", None) == "insufficient_quota":
                return UpstreamError(
                    "OpenAI quota exceeded. Check plan and billing.", code="openai_quota_exceeded", status_code=429
                )
            return UpstreamError("OpenAI rate limit reached. Please retry shortly.", code="openai_rate_limited", status_code=429)
        if isinstance(exc, openai.APITimeoutError):
            return UpstreamError("The AI service timed out. Please try again.", code="openai_timeout", status_code=504)
        if isinstance(exc, openai.APIConnectionError):
            return UpstreamError("Could not reach the AI service (network error).", code="openai_unreachable", status_code=503)
        if isinstance(exc, openai.BadRequestError):
            if getattr(exc, "code", None) == "context_length_exceeded":
                return BadRequestError(
                    "This conversation is too long for the selected model. Start a new chat or clear this one.",
                    code="context_length_exceeded",
                    status_code=413,
                )
            return BadRequestError(f"OpenAI rejected the request: {getattr(exc, 'message', str(exc))}", code="openai_bad_request")
        if isinstance(exc, openai.NotFoundError):
            return UpstreamError("The selected model is not available for this API key.", code="openai_model_not_found", status_code=502)
        return UpstreamError("The AI service returned an unexpected error.", code="openai_error", status_code=502)


openai_service = OpenAIService()
