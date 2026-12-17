from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.conversation import ConversationOut


class ChatSettings(BaseModel):
    """Per-request model parameters. Validated against the model catalog in OpenAIService."""

    model: str | None = Field(default=None, max_length=100)
    temperature: float | None = Field(default=None, ge=0, le=2)
    max_output_tokens: int | None = Field(default=None, ge=16)


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=32000)
    settings: ChatSettings = Field(default_factory=ChatSettings)

    @field_validator("content")
    @classmethod
    def _not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("message must not be blank")
        return v


class RegenerateRequest(BaseModel):
    settings: ChatSettings = Field(default_factory=ChatSettings)


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    role: Literal["user", "assistant"]
    content: str
    token_usage: int | None
    created_at: datetime


class MessageList(BaseModel):
    items: list[MessageOut]
    total: int
    skip: int
    limit: int


class SendMessageResponse(BaseModel):
    user_message: MessageOut
    assistant_message: MessageOut
    conversation: ConversationOut


class ModelInfo(BaseModel):
    id: str
    supports_temperature: bool
    is_default: bool


class ModelCatalog(BaseModel):
    models: list[ModelInfo]
    default_model: str
    max_output_tokens_limit: int
    openai_configured: bool
