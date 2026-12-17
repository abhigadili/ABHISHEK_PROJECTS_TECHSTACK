from __future__ import annotations

from datetime import datetime

from sqlalchemy import JSON, Boolean, ForeignKey, Index, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, UTCDateTime


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (Index("ix_notif_user", "user_id", "is_read", "created_at"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    type: Mapped[str] = mapped_column(String(30))
    title: Mapped[str] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    data: Mapped[dict] = mapped_column(JSON, default=dict)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    read_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    email_status: Mapped[str] = mapped_column(String(14), default="NOT_REQUESTED")  # SENT FAILED SKIPPED
    created_at: Mapped[datetime] = mapped_column(UTCDateTime)


class SearchHistory(Base):
    __tablename__ = "search_history"
    __table_args__ = (Index("ix_search_user", "user_id", "created_at"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    category: Mapped[str] = mapped_column(String(10))
    label: Mapped[str] = mapped_column(String(200))
    params: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime)


class Wishlist(Base):
    """Favorites: hotels, bus operators, airlines, saved routes and destinations."""

    __tablename__ = "wishlists"
    __table_args__ = (UniqueConstraint("user_id", "item_type", "ref_key"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_type: Mapped[str] = mapped_column(String(20))  # HOTEL BUS_OPERATOR AIRLINE ROUTE DESTINATION
    ref_key: Mapped[str] = mapped_column(String(100))  # id for entities, "TRAIN:NDLS:BCT" style key for routes
    label: Mapped[str] = mapped_column(String(160))
    meta: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime)
