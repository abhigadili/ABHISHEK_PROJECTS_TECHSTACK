"""Chat use-cases: persist messages, build context, stream/complete AI replies."""
from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator
from dataclasses import dataclass

from app.core.exceptions import AppError, BadRequestError
from app.database.connection import SessionLocal
from app.models.conversation import Conversation
from app.models.message import Message
from app.repositories.chat_repository import ChatRepository
from app.repositories.conversation_repository import ConversationRepository
from app.schemas.chat import ChatSettings, MessageOut
from app.schemas.conversation import DEFAULT_TITLE, ConversationOut
from app.services.conversation_service import ConversationService
from app.services.openai_service import OpenAIService, ResolvedParams
from app.utils.logger import get_logger

logger = get_logger(__name__)
TITLE_MAX = 60


def make_title(text: str) -> str:
    """Auto-title: first line of the first user message, shortened (no extra API call/cost)."""
    first = " ".join(text.strip().split())
    return first if len(first) <= TITLE_MAX else first[: TITLE_MAX - 1].rstrip() + "…"


def sse(payload: dict) -> str:
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"


@dataclass
class Turn:
    """Everything needed to generate one assistant reply."""

    conversation_id: int
    history: list[dict[str, str]]
    params: ResolvedParams
    user_message: Message | None = None


class ChatService:
    def __init__(self, conv_service: ConversationService, chat_repo: ChatRepository, ai: OpenAIService):
        self.convs = conv_service
        self.chat = chat_repo
        self.ai = ai

    def _history(self, conversation_id: int) -> list[dict[str, str]]:
        return [{"role": m.role, "content": m.content} for m in self.chat.list_messages(conversation_id)]

    def _touch_model(self, conv: Conversation, params: ResolvedParams) -> None:
        if conv.model_name != params.model:
            ConversationRepository(self.chat.db).update(conv, model_name=params.model)

    # --------------------------------------------------------------- queries
    def list_messages(self, conversation_id: int, user_id: int, skip: int, limit: int):
        self.convs.get_owned(conversation_id, user_id)
        return self.chat.list_messages(conversation_id, skip, limit), self.chat.count(conversation_id)

    def clear(self, conversation_id: int, user_id: int) -> None:
        conv = self.convs.get_owned(conversation_id, user_id)
        self.chat.clear(conv.id)

    # ----------------------------------------------------------- turn set-up
    def start_turn(self, conversation_id: int, user_id: int, content: str, settings: ChatSettings) -> Turn:
        conv = self.convs.get_owned(conversation_id, user_id)
        params = self.ai.resolve_params(settings, conv.model_name)  # validate *before* writing anything
        is_first = self.chat.count(conv.id) == 0
        user_msg = self.chat.add_message(conv.id, "user", content)
        fields = {}
        if is_first and conv.title == DEFAULT_TITLE:
            fields["title"] = make_title(content)
        if conv.model_name != params.model:
            fields["model_name"] = params.model
        ConversationRepository(self.chat.db).update(conv, **fields)
        return Turn(conv.id, self._history(conv.id), params, user_msg)

    def start_regeneration(self, conversation_id: int, user_id: int, settings: ChatSettings) -> Turn:
        conv = self.convs.get_owned(conversation_id, user_id)
        params = self.ai.resolve_params(settings, conv.model_name)
        last = self.chat.last_message(conv.id)
        if last is None:
            raise BadRequestError("There is nothing to regenerate in this conversation", code="nothing_to_regenerate")
        if last.role == "assistant":
            self.chat.delete_message(last)
        history = self._history(conv.id)
        if not history or history[-1]["role"] != "user":
            raise BadRequestError("There is nothing to regenerate in this conversation", code="nothing_to_regenerate")
        self._touch_model(conv, params)
        return Turn(conv.id, history, params)

    # ------------------------------------------------------------ generation
    async def reply(self, turn: Turn, user_id: int) -> tuple[Message, Conversation]:
        """Non-streaming generation (POST /messages)."""
        text, tokens, _ = await self.ai.complete(turn.history, turn.params)
        if not text.strip():
            raise AppError("The AI returned an empty response. Please try again.", code="empty_response", status_code=502)
        msg = self.chat.add_message(turn.conversation_id, "assistant", text, tokens)
        conv = ConversationRepository(self.chat.db).update(self.convs.get_owned(turn.conversation_id, user_id))
        return msg, conv

    async def stream_events(self, turn: Turn, user_id: int) -> AsyncIterator[str]:
        """Yield Server-Sent-Event frames. Uses its *own* DB session because the request-scoped
        session may already be closed by the time the (long-lived) stream finishes."""
        yield sse(
            {
                "type": "start",
                "user_message": MessageOut.model_validate(turn.user_message).model_dump(mode="json")
                if turn.user_message
                else None,
            }
        )
        parts: list[str] = []
        tokens: int | None = None
        truncated = False
        error: AppError | None = None
        cancelled = False
        try:
            async for chunk in self.ai.stream(turn.history, turn.params):
                if chunk.delta:
                    parts.append(chunk.delta)
                    yield sse({"type": "delta", "content": chunk.delta})
                if chunk.total_tokens is not None:
                    tokens = chunk.total_tokens
                truncated = truncated or chunk.truncated
        except AppError as exc:
            error = exc
        except asyncio.CancelledError:  # client closed the connection / pressed "stop"
            cancelled = True
        except Exception:  # noqa: BLE001 - never leave the SSE stream hanging
            logger.exception("stream_failed")
            error = AppError("Unexpected error while generating the response", code="internal_error")

        text = "".join(parts)
        saved = None
        if text.strip():  # persist complete *and* partial answers so history matches what the user saw
            with SessionLocal() as db:
                saved = ChatRepository(db).add_message(turn.conversation_id, "assistant", text, tokens)
                conv = ConversationRepository(db).get_for_user(turn.conversation_id, user_id)
                if conv:
                    ConversationRepository(db).update(conv)
                saved_out = MessageOut.model_validate(saved).model_dump(mode="json")
                conv_out = ConversationOut.model_validate(conv).model_dump(mode="json") if conv else None
        if cancelled:
            raise asyncio.CancelledError
        if error:
            yield sse({"type": "error", "detail": error.message, "code": error.code, "partial_saved": saved is not None})
            return
        if saved is None:
            yield sse({"type": "error", "detail": "The AI returned an empty response. Please try again.", "code": "empty_response"})
            return
        yield sse({"type": "done", "message": saved_out, "conversation": conv_out, "truncated": truncated})
