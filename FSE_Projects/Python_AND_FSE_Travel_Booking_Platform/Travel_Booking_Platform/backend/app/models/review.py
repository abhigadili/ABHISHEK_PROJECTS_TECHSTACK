from __future__ import annotations

from sqlalchemy import ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, SoftDeleteMixin, TimestampMixin


class Review(Base, TimestampMixin, SoftDeleteMixin):
    """A rating (1-5) with optional text, tied to a completed booking of the reviewer."""

    __tablename__ = "reviews"
    __table_args__ = (UniqueConstraint("user_id", "booking_id", "target_type"), Index("ix_review_target", "target_type", "target_id"))
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id"))
    target_type: Mapped[str] = mapped_column(String(14))  # TRAIN BUS_OPERATOR AIRLINE HOTEL
    target_id: Mapped[int] = mapped_column(Integer)
    rating: Mapped[int] = mapped_column(Integer)
    title: Mapped[str | None] = mapped_column(String(120))
    comment: Mapped[str | None] = mapped_column(Text)
