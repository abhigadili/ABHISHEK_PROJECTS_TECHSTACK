from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
from typing import Annotated, Generic, TypeVar

from pydantic import BaseModel, ConfigDict, PlainSerializer

T = TypeVar("T")

# Money is serialised as a JSON number with two decimals (frontends only display it; all maths is server side)
Money = Annotated[Decimal, PlainSerializer(lambda v: float(round(v, 2)), return_type=float, when_used="json")]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int
    pages: int


class Message(BaseModel):
    message: str


class ErrorResponse(BaseModel):
    detail: str
    code: str
    errors: list[dict] | None = None


def aware(dt: datetime | None) -> datetime | None:
    return dt.astimezone(timezone.utc) if dt else None
