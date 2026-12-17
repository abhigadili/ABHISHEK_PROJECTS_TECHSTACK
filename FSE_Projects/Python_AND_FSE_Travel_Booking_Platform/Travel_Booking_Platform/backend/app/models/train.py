from __future__ import annotations

from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import Boolean, Date, ForeignKey, Index, Integer, Numeric, String, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, SoftDeleteMixin, TimestampMixin, UTCDateTime


class TrainStation(Base):
    __tablename__ = "train_stations"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(8), unique=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    city: Mapped[str] = mapped_column(String(80), index=True)
    state: Mapped[str] = mapped_column(String(60))


class Train(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "trains"
    id: Mapped[int] = mapped_column(primary_key=True)
    number: Mapped[str] = mapped_column(String(10), unique=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    train_type: Mapped[str] = mapped_column(String(20))
    source_station_id: Mapped[int] = mapped_column(ForeignKey("train_stations.id"))
    destination_station_id: Mapped[int] = mapped_column(ForeignKey("train_stations.id"))
    departure_time: Mapped[time] = mapped_column(Time)  # local departure time at the source station
    running_days: Mapped[str] = mapped_column(String(7), default="1111111")  # Mon..Sun flags at source departure
    pantry_available: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0)
    rating_count: Mapped[int] = mapped_column(Integer, default=0)


class TrainStop(Base):
    """train_routes: ordered stops with minute offsets from the source departure."""

    __tablename__ = "train_routes"
    __table_args__ = (UniqueConstraint("train_id", "sequence"), UniqueConstraint("train_id", "station_id"))
    id: Mapped[int] = mapped_column(primary_key=True)
    train_id: Mapped[int] = mapped_column(ForeignKey("trains.id", ondelete="CASCADE"), index=True)
    station_id: Mapped[int] = mapped_column(ForeignKey("train_stations.id"), index=True)
    sequence: Mapped[int] = mapped_column(Integer)
    arrival_offset_min: Mapped[int | None] = mapped_column(Integer)
    departure_offset_min: Mapped[int | None] = mapped_column(Integer)
    distance_km: Mapped[int] = mapped_column(Integer, default=0)


class TrainClass(Base):
    __tablename__ = "train_classes"
    __table_args__ = (UniqueConstraint("train_id", "class_code"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    train_id: Mapped[int] = mapped_column(ForeignKey("trains.id", ondelete="CASCADE"), index=True)
    class_code: Mapped[str] = mapped_column(String(3))
    coaches: Mapped[int] = mapped_column(Integer)
    seats_per_coach: Mapped[int] = mapped_column(Integer)
    base_fare: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    rate_per_km: Mapped[Decimal] = mapped_column(Numeric(8, 4))
    reservation_charge: Mapped[Decimal] = mapped_column(Numeric(8, 2), default=0)
    superfast_charge: Mapped[Decimal] = mapped_column(Numeric(8, 2), default=0)
    is_ac: Mapped[bool] = mapped_column(Boolean, default=False)
    cancellation_policy_id: Mapped[int | None] = mapped_column(ForeignKey("cancellation_policies.id"))


class TrainRun(Base):
    """train_schedules: one dated run of a train. Seat inventory is created lazily per run."""

    __tablename__ = "train_schedules"
    __table_args__ = (UniqueConstraint("train_id", "run_date"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    train_id: Mapped[int] = mapped_column(ForeignKey("trains.id", ondelete="CASCADE"))
    run_date: Mapped[date] = mapped_column(Date)  # date of departure from the SOURCE station
    status: Mapped[str] = mapped_column(String(15), default="SCHEDULED")
    seats_materialized: Mapped[bool] = mapped_column(Boolean, default=False)


class TrainSeat(Base):
    __tablename__ = "train_seat_inventory"
    __table_args__ = (
        UniqueConstraint("run_id", "class_code", "coach", "seat_number"),
        Index("ix_train_seat_avail", "run_id", "class_code", "status"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("train_schedules.id", ondelete="CASCADE"))
    class_code: Mapped[str] = mapped_column(String(3))
    coach: Mapped[str] = mapped_column(String(5))
    seat_number: Mapped[int] = mapped_column(Integer)
    berth_type: Mapped[str] = mapped_column(String(3))  # LB MB UB SL SU WS MS AS
    status: Mapped[str] = mapped_column(String(10), default="AVAILABLE")
    reservation_id: Mapped[int | None] = mapped_column(ForeignKey("reservations.id", ondelete="SET NULL"), index=True)
    held_until: Mapped[datetime | None] = mapped_column(UTCDateTime)
