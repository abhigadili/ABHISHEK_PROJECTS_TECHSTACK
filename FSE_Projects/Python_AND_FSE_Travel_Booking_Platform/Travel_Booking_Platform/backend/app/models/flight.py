from __future__ import annotations

from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import JSON, Boolean, Date, ForeignKey, Index, Integer, Numeric, String, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, SoftDeleteMixin, TimestampMixin, UTCDateTime


class Airline(Base):
    __tablename__ = "airlines"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(3), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    logo_filename: Mapped[str | None] = mapped_column(String(100))
    brand_color: Mapped[str] = mapped_column(String(7), default="#1f3a8a")
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0)
    rating_count: Mapped[int] = mapped_column(Integer, default=0)
    owner_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Airport(Base):
    __tablename__ = "airports"
    id: Mapped[int] = mapped_column(primary_key=True)
    iata: Mapped[str] = mapped_column(String(3), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    city: Mapped[str] = mapped_column(String(80), index=True)
    country: Mapped[str] = mapped_column(String(60), default="India")
    timezone: Mapped[str] = mapped_column(String(40), default="Asia/Kolkata")


class Flight(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "flights"
    __table_args__ = (UniqueConstraint("airline_id", "flight_number"), Index("ix_flight_route", "origin_id", "destination_id"))
    id: Mapped[int] = mapped_column(primary_key=True)
    airline_id: Mapped[int] = mapped_column(ForeignKey("airlines.id"))
    flight_number: Mapped[str] = mapped_column(String(10))
    origin_id: Mapped[int] = mapped_column(ForeignKey("airports.id"))
    destination_id: Mapped[int] = mapped_column(ForeignKey("airports.id"))
    via_airport_id: Mapped[int | None] = mapped_column(ForeignKey("airports.id"))
    stops: Mapped[int] = mapped_column(Integer, default=0)
    departure_time: Mapped[time] = mapped_column(Time)  # local time at origin
    duration_minutes: Mapped[int] = mapped_column(Integer)
    aircraft: Mapped[str] = mapped_column(String(40), default="Airbus A320")
    running_days: Mapped[str] = mapped_column(String(7), default="1111111")
    cabin_layout: Mapped[dict] = mapped_column(JSON)  # {"ECONOMY": {"rows": 24, "letters": "ABCDEF", "start_row": 7}, ...}
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class FlightFare(Base):
    __tablename__ = "flight_fares"
    __table_args__ = (UniqueConstraint("flight_id", "cabin_class", "fare_type"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    flight_id: Mapped[int] = mapped_column(ForeignKey("flights.id", ondelete="CASCADE"), index=True)
    cabin_class: Mapped[str] = mapped_column(String(16))
    fare_type: Mapped[str] = mapped_column(String(10), default="SAVER")  # SAVER (non-refundable base) | FLEXI
    base_fare: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    refundable: Mapped[bool] = mapped_column(Boolean, default=False)
    cabin_baggage_kg: Mapped[int] = mapped_column(Integer, default=7)
    checkin_baggage_kg: Mapped[int] = mapped_column(Integer, default=15)
    meal_included: Mapped[bool] = mapped_column(Boolean, default=False)
    change_fee: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    cancellation_policy_id: Mapped[int | None] = mapped_column(ForeignKey("cancellation_policies.id"))


class FlightSchedule(Base):
    __tablename__ = "flight_schedules"
    __table_args__ = (UniqueConstraint("flight_id", "flight_date"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    flight_id: Mapped[int] = mapped_column(ForeignKey("flights.id", ondelete="CASCADE"))
    flight_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(15), default="SCHEDULED")  # SCHEDULED | DELAYED | CANCELLED
    seats_materialized: Mapped[bool] = mapped_column(Boolean, default=False)


class FlightSeat(Base):
    __tablename__ = "flight_seats"
    __table_args__ = (UniqueConstraint("schedule_id", "seat_number"), Index("ix_flight_seat_avail", "schedule_id", "cabin_class", "status"))
    id: Mapped[int] = mapped_column(primary_key=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("flight_schedules.id", ondelete="CASCADE"))
    seat_number: Mapped[str] = mapped_column(String(4))
    row_no: Mapped[int] = mapped_column(Integer)
    cabin_class: Mapped[str] = mapped_column(String(16))
    seat_type: Mapped[str] = mapped_column(String(6))  # WINDOW | MIDDLE | AISLE
    extra_legroom: Mapped[bool] = mapped_column(Boolean, default=False)
    addon_price: Mapped[Decimal] = mapped_column(Numeric(8, 2), default=0)
    status: Mapped[str] = mapped_column(String(10), default="AVAILABLE")
    reservation_id: Mapped[int | None] = mapped_column(ForeignKey("reservations.id", ondelete="SET NULL"), index=True)
    held_until: Mapped[datetime | None] = mapped_column(UTCDateTime)
