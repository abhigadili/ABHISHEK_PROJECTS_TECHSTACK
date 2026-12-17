from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class NotificationOut(ORMModel):
    id: int
    type: str
    title: str
    message: str
    data: dict
    is_read: bool
    created_at: datetime


class UnreadCount(BaseModel):
    unread: int


class ReviewIn(BaseModel):
    booking_id: int
    rating: int = Field(ge=1, le=5)
    title: str | None = Field(None, max_length=120)
    comment: str | None = Field(None, max_length=2000)


class ReviewUpdate(BaseModel):
    rating: int = Field(ge=1, le=5)
    title: str | None = Field(None, max_length=120)
    comment: str | None = Field(None, max_length=2000)


class ReviewOut(ORMModel):
    id: int
    booking_id: int
    target_type: str
    target_id: int
    rating: int
    title: str | None
    comment: str | None
    created_at: datetime
    author: str | None = None
    mine: bool = False


class RatingSummary(BaseModel):
    average: float
    count: int
    distribution: dict[int, int]


class SearchHistoryOut(ORMModel):
    id: int
    category: str
    label: str
    params: dict
    created_at: datetime


class WishlistIn(BaseModel):
    item_type: Literal["HOTEL", "BUS_OPERATOR", "AIRLINE", "ROUTE", "DESTINATION"]
    ref_key: str = Field(min_length=1, max_length=100)
    label: str = Field(min_length=1, max_length=160)
    meta: dict = Field(default_factory=dict)


class WishlistOut(ORMModel):
    id: int
    item_type: str
    ref_key: str
    label: str
    meta: dict
    created_at: datetime
