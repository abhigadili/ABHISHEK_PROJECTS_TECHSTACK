from __future__ import annotations

from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import JSON, Boolean, Date, ForeignKey, Index, Integer, Numeric, String, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, SoftDeleteMixin, TimestampMixin, UTCDateTime


class BusOperator(Base, TimestampMixin):
    __tablename__ = "bus_operators"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    owner_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    contact_phone: Mapped[str | None] = mapped_column(String(20))
    cancellation_policy_id: Mapped[int | None] = mapped_column(ForeignKey("cancellation_policies.id"))
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0)
    rating_count: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class BusStation(Base):
    """A boarding/dropping point inside a city."""

    __tablename__ = "bus_stations"
    __table_args__ = (UniqueConstraint("city", "name"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    city: Mapped[str] = mapped_column(String(80), index=True)
    name: Mapped[str] = mapped_column(String(120))
    landmark: Mapped[str | None] = mapped_column(String(160))


class Bus(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "buses"
    id: Mapped[int] = mapped_column(primary_key=True)
    operator_id: Mapped[int] = mapped_column(ForeignKey("bus_operators.id"), index=True)
    name: Mapped[str] = mapped_column(String(100))
    registration_number: Mapped[str] = mapped_column(String(20), unique=True)
    layout: Mapped[str] = mapped_column(String(15))  # SEATER | SEMI_SLEEPER | SLEEPER | AC_SLEEPER
    is_ac: Mapped[bool] = mapped_column(Boolean, default=False)
    amenities: Mapped[list] = mapped_column(JSON, default=list)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class BusRoute(Base):
    __tablename__ = "bus_routes"
    __table_args__ = (UniqueConstraint("source_city", "destination_city"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    source_city: Mapped[str] = mapped_column(String(80), index=True)
    destination_city: Mapped[str] = mapped_column(String(80), index=True)
    distance_km: Mapped[int] = mapped_column(Integer)


class BusSchedule(Base, TimestampMixin):
    __tablename__ = "bus_schedules"
    __table_args__ = (Index("ix_bus_sched_route", "route_id", "is_active"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    bus_id: Mapped[int] = mapped_column(ForeignKey("buses.id"))
    route_id: Mapped[int] = mapped_column(ForeignKey("bus_routes.id"))
    departure_time: Mapped[time] = mapped_column(Time)
    duration_minutes: Mapped[int] = mapped_column(Integer)
    base_fare: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    running_days: Mapped[str] = mapped_column(String(7), default="1111111")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class BusSchedulePoint(Base):
    __tablename__ = "bus_schedule_points"
    __table_args__ = (UniqueConstraint("schedule_id", "station_id", "point_type"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("bus_schedules.id", ondelete="CASCADE"), index=True)
    station_id: Mapped[int] = mapped_column(ForeignKey("bus_stations.id"))
    point_type: Mapped[str] = mapped_column(String(10))  # BOARDING | DROPPING
    offset_minutes: Mapped[int] = mapped_column(Integer)  # from departure at the first point


class BusTrip(Base):
    __tablename__ = "bus_trips"
    __table_args__ = (UniqueConstraint("schedule_id", "trip_date"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("bus_schedules.id", ondelete="CASCADE"))
    trip_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(15), default="SCHEDULED")
    seats_materialized: Mapped[bool] = mapped_column(Boolean, default=False)


class BusSeat(Base):
    __tablename__ = "bus_seats"
    __table_args__ = (UniqueConstraint("trip_id", "seat_label"), Index("ix_bus_seat_status", "trip_id", "status"))
    id: Mapped[int] = mapped_column(primary_key=True)
    trip_id: Mapped[int] = mapped_column(ForeignKey("bus_trips.id", ondelete="CASCADE"))
    seat_label: Mapped[str] = mapped_column(String(6))
    deck: Mapped[str] = mapped_column(String(5), default="LOWER")
    row_no: Mapped[int] = mapped_column(Integer)
    col_no: Mapped[int] = mapped_column(Integer)
    seat_type: Mapped[str] = mapped_column(String(10))  # SEATER | SLEEPER
    ladies_only: Mapped[bool] = mapped_column(Boolean, default=False)
    price_factor: Mapped[Decimal] = mapped_column(Numeric(4, 2), default=1)
    status: Mapped[str] = mapped_column(String(10), default="AVAILABLE")
    booked_gender: Mapped[str | None] = mapped_column(String(1))
    reservation_id: Mapped[int | None] = mapped_column(ForeignKey("reservations.id", ondelete="SET NULL"), index=True)
    held_until: Mapped[datetime | None] = mapped_column(UTCDateTime)
