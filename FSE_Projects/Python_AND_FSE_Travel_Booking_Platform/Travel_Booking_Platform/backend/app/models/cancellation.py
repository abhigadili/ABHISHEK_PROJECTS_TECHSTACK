from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import JSON, ForeignKey, Index, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, UTCDateTime


class CancellationPolicy(Base):
    __tablename__ = "cancellation_policies"
    id: Mapped[int] = mapped_column(primary_key=True)
    category: Mapped[str] = mapped_column(String(10), index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    description: Mapped[str | None] = mapped_column(String(400))
    is_default: Mapped[bool] = mapped_column(default=False)


class CancellationPolicyRule(Base):
    """Charge applicable when the cancellation happens between min_hours and max_hours before travel start.

    charge_type: PERCENT (of the amount being cancelled), FLAT (per passenger / per airline sector),
    NIGHTS (first-N-nights of the stay), TAXES_ONLY_REFUND (everything except taxes is charged).
    """

    __tablename__ = "cancellation_policy_rules"
    __table_args__ = (Index("ix_cpr_policy", "policy_id", "min_hours"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    policy_id: Mapped[int] = mapped_column(ForeignKey("cancellation_policies.id", ondelete="CASCADE"))
    min_hours: Mapped[int] = mapped_column(Integer)  # inclusive; may be negative for "after departure"
    max_hours: Mapped[int | None] = mapped_column(Integer)  # exclusive; None = no upper limit
    charge_type: Mapped[str] = mapped_column(String(20))
    charge_value: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    min_charge: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    label: Mapped[str | None] = mapped_column(String(120))


class Cancellation(Base):
    __tablename__ = "cancellations"
    __table_args__ = (Index("ix_cancel_user", "user_id", "created_at"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    cancellation_ref: Mapped[str] = mapped_column(String(20), unique=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))  # booking owner
    requested_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    policy_id: Mapped[int | None] = mapped_column(ForeignKey("cancellation_policies.id"))
    status: Mapped[str] = mapped_column(String(12), default="COMPLETED")
    is_partial: Mapped[bool] = mapped_column(default=False)
    reason: Mapped[str | None] = mapped_column(String(255))
    hours_before_travel: Mapped[int] = mapped_column(Integer)
    gross_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))  # paid amount of the cancelled part
    charge_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    refund_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    breakdown: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime)


class CancellationItem(Base):
    __tablename__ = "cancellation_items"
    id: Mapped[int] = mapped_column(primary_key=True)
    cancellation_id: Mapped[int] = mapped_column(ForeignKey("cancellations.id", ondelete="CASCADE"), index=True)
    passenger_id: Mapped[int | None] = mapped_column(ForeignKey("booking_passengers.id"))
    rooms_cancelled: Mapped[int | None] = mapped_column(Integer)
    gross_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    charge_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    refund_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    note: Mapped[str | None] = mapped_column(Text)
