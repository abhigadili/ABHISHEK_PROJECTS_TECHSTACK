"""The only module that talks to OpenAI. Uses the Responses API (`client.responses.create`), non-streaming,
with optional Structured Outputs (strict JSON schema) and `store=False` (nothing is retained by OpenAI)."""
from __future__ import annotations

import asyncio
from dataclasses import dataclass

import openai
from openai import AsyncOpenAI

from app.core.config import settings
from app.core.exceptions import BadRequestError, UpstreamError
from app.utils.logger import get_logger

logger = get_logger(__name__)
_REASONING_PREFIXES = ("o1", "o3", "o4", "gpt-5")  # these families reject `temperature`

SUMMARY_JSON_SCHEMA: dict = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "summary": {"type": "string"},
        "key_takeaways": {"type": "array", "items": {"type": "string"}},
        "keywords": {"type": "array", "items": {"type": "string"}},
        "main_topics": {"type": "array", "items": {"type": "string"}},
        "action_items": {"type": "array", "items": {"type": "string"}},
        "important_dates_and_figures": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["title", "summary", "key_takeaways", "keywords", "main_topics", "action_items", "important_dates_and_figures"],
    "additionalProperties": False,
}


def is_reasoning_model(model: str) -> bool:
    return model.lower().startswith(_REASONING_PREFIXES)


@dataclass
class LLMResult:
    text: str
    total_tokens: int
    truncated: bool


class OpenAIService:
    def __init__(self) -> None:
        self._client: AsyncOpenAI | None = None
        self._semaphore: asyncio.Semaphore | None = None

    def resolve_model(self, requested: str | None) -> str:
        model = requested or settings.openai_model
        if model not in settings.model_list:
            raise BadRequestError(f"Model '{model}' is not enabled. Available: {', '.join(settings.model_list)}", code="unsupported_model")
        return model

    def ensure_configured(self) -> None:
        if not settings.openai_configured:
            raise UpstreamError(
                "OpenAI is not configured: set OPENAI_API_KEY in backend/.env and restart the server.",
                code="openai_not_configured",
                status_code=503,
            )

    def _get_client(self) -> AsyncOpenAI:
        self.ensure_configured()
        if self._client is None:
            # max_retries: the SDK retries 408/409/429/5xx and connection errors with exponential backoff and honours
            # the Retry-After header, so transient rate limits are absorbed here before we ever see an exception.
            self._client = AsyncOpenAI(api_key=settings.openai_api_key, timeout=settings.openai_timeout_seconds, max_retries=4)
        return self._client

    async def generate(
        self,
        *,
        instructions: str,
        user_input: str,
        model: str,
        max_output_tokens: int,
        json_schema: dict | None = None,
        temperature: float | None = 0.2,
    ) -> LLMResult:
        client = self._get_client()
        if self._semaphore is None:
            self._semaphore = asyncio.Semaphore(settings.max_concurrent_requests)
        kwargs: dict = {
            "model": model,
            "instructions": instructions,
            "input": user_input,
            "max_output_tokens": max_output_tokens,
            "store": False,
        }
        if is_reasoning_model(model):
            kwargs["reasoning"] = {"effort": "low"}  # summarisation does not need deep reasoning; saves cost/latency
            kwargs["max_output_tokens"] = max_output_tokens + 4000  # reasoning tokens count against the output budget
        elif temperature is not None:
            kwargs["temperature"] = temperature
        if json_schema is not None:
            kwargs["text"] = {"format": {"type": "json_schema", "name": "document_summary", "schema": json_schema, "strict": True}}
        try:
            async with self._semaphore:  # global cap on parallel requests (rate-limit friendly)
                response = await client.responses.create(**kwargs)
        except openai.OpenAIError as exc:
            raise self._translate(exc) from exc
        usage = response.usage
        return LLMResult(
            text=response.output_text or "",
            total_tokens=usage.total_tokens if usage else 0,
            truncated=response.status == "incomplete",
        )

    @staticmethod
    def _translate(exc: openai.OpenAIError) -> UpstreamError | BadRequestError:
        logger.warning("openai_error", extra={"error_type": type(exc).__name__, "detail": str(exc)[:300]})
        if isinstance(exc, openai.AuthenticationError | openai.PermissionDeniedError):
            return UpstreamError("OpenAI rejected the API key. Check OPENAI_API_KEY on the server.", code="openai_invalid_key", status_code=502)
        if isinstance(exc, openai.RateLimitError):
            if getattr(exc, "code", None) == "insufficient_quota":
                return UpstreamError("OpenAI quota exceeded. Check plan and billing.", code="openai_quota_exceeded", status_code=429)
            return UpstreamError("OpenAI rate limit reached even after automatic retries. Try again in a minute.", code="openai_rate_limited", status_code=429)
        if isinstance(exc, openai.APITimeoutError):
            return UpstreamError("The AI service timed out. Try again.", code="openai_timeout", status_code=504)
        if isinstance(exc, openai.APIConnectionError):
            return UpstreamError("Could not reach the AI service (network error).", code="openai_unreachable", status_code=503)
        if isinstance(exc, openai.BadRequestError):
            if getattr(exc, "code", None) == "context_length_exceeded":
                return BadRequestError("The text is too long for the selected model's context window.", code="context_length_exceeded", status_code=413)
            return BadRequestError(f"OpenAI rejected the request: {getattr(exc, 'message', str(exc))}", code="openai_bad_request")
        if isinstance(exc, openai.NotFoundError):
            return UpstreamError("The selected model is not available for this API key.", code="openai_model_not_found", status_code=502)
        return UpstreamError("The AI service returned an unexpected error.", code="openai_error", status_code=502)


openai_service = OpenAIService()
