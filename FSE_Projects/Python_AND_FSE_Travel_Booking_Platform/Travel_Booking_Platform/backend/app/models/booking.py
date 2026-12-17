from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import JSON, Boolean, Date, ForeignKey, Index, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin, UTCDateTime


class Reservation(Base, TimestampMixin):
    """A temporary hold on inventory (seats or rooms) with an expiry time."""

    __tablename__ = "reservations"
    __table_args__ = (Index("ix_reservation_expiry", "status", "expires_at"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    category: Mapped[str] = mapped_column(String(10))
    status: Mapped[str] = mapped_column(String(10), default="HELD")
    expires_at: Mapped[datetime] = mapped_column(UTCDateTime)
    confirmed_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    released_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    quote: Mapped[dict] = mapped_column(JSON)  # price quote + selection snapshot; the booking uses exactly this


class Booking(Base, TimestampMixin):
    """Common booking for every travel category; category details live in *_bookings tables."""

    __tablename__ = "bookings"
    __table_args__ = (Index("ix_booking_user", "user_id", "created_at"), Index("ix_booking_status", "status", "category"))
    id: Mapped[int] = mapped_column(primary_key=True)
    booking_ref: Mapped[str] = mapped_column(String(16), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    category: Mapped[str] = mapped_column(String(10))
    status: Mapped[str] = mapped_column(String(20), default="INITIATED")
    reservation_id: Mapped[int | None] = mapped_column(ForeignKey("reservations.id"), unique=True)
    base_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    tax_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    fee_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    refunded_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    currency: Mapped[str] = mapped_column(String(3), default="INR")
    contact_name: Mapped[str] = mapped_column(String(120))
    contact_email: Mapped[str] = mapped_column(String(255))
    contact_phone: Mapped[str] = mapped_column(String(20))
    inventory_source: Mapped[str] = mapped_column(String(40))
    travel_start: Mapped[datetime | None] = mapped_column(UTCDateTime, index=True)  # departure / check-in, used for policies and reminders
    travel_end: Mapped[datetime | None] = mapped_column(UTCDateTime)
    summary: Mapped[str] = mapped_column(String(255), default="")
    expires_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    confirmed_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    cancelled_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    reminder_sent: Mapped[bool] = mapped_column(Boolean, default=False)
    passengers: Mapped[list[BookingPassenger]] = relationship(back_populates="booking", lazy="selectin", order_by="BookingPassenger.id")


class BookingPassenger(Base):
    """Passengers (train/bus/flight) and guests (hotel). Each has its own status for partial cancellation."""

    __tablename__ = "booking_passengers"
    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    full_name: Mapped[str] = mapped_column(String(120))
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(1))
    passenger_type: Mapped[str] = mapped_column(String(10), default="ADULT")
    seat_kind: Mapped[str | None] = mapped_column(String(10))  # TRAIN | BUS | FLIGHT
    seat_id: Mapped[int | None] = mapped_column(Integer)
    seat_label: Mapped[str | None] = mapped_column(String(20))  # e.g. "S4-23 LB", "L12", "14A"
    preference: Mapped[str | None] = mapped_column(String(20))  # berth / seat preference
    meal_preference: Mapped[str | None] = mapped_column(String(20))
    extra_baggage_kg: Mapped[int] = mapped_column(Integer, default=0)
    room_index: Mapped[int | None] = mapped_column(Integer)  # hotel: which room (1-based) the guest stays in
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)
    base_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    tax_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    fee_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    paid_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)  # share of what the customer paid (after discount)
    status: Mapped[str] = mapped_column(String(10), default="ACTIVE")
    ticket_number: Mapped[str | None] = mapped_column(String(20))
    cancelled_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    booking: Mapped[Booking] = relationship(back_populates="passengers")


class TrainBooking(Base):
    __tablename__ = "train_bookings"
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True)
    train_id: Mapped[int] = mapped_column(ForeignKey("trains.id"), index=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("train_schedules.id"))
    journey_date: Mapped[date] = mapped_column(Date)
    from_station_id: Mapped[int] = mapped_column(ForeignKey("train_stations.id"))
    to_station_id: Mapped[int] = mapped_column(ForeignKey("train_stations.id"))
    class_code: Mapped[str] = mapped_column(String(3))
    quota: Mapped[str] = mapped_column(String(15), default="GENERAL")
    distance_km: Mapped[int] = mapped_column(Integer)
    departure_at: Mapped[datetime] = mapped_column(UTCDateTime)
    arrival_at: Mapped[datetime] = mapped_column(UTCDateTime)


class BusBooking(Base):
    __tablename__ = "bus_bookings"
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True)
    bus_id: Mapped[int] = mapped_column(ForeignKey("buses.id"))
    operator_id: Mapped[int] = mapped_column(ForeignKey("bus_operators.id"), index=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("bus_schedules.id"))
    trip_id: Mapped[int] = mapped_column(ForeignKey("bus_trips.id"))
    journey_date: Mapped[date] = mapped_column(Date)
    boarding_point_id: Mapped[int] = mapped_column(ForeignKey("bus_stations.id"))
    dropping_point_id: Mapped[int] = mapped_column(ForeignKey("bus_stations.id"))
    departure_at: Mapped[datetime] = mapped_column(UTCDateTime)
    arrival_at: Mapped[datetime] = mapped_column(UTCDateTime)


class FlightBooking(Base):
    __tablename__ = "flight_bookings"
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True)
    flight_id: Mapped[int] = mapped_column(ForeignKey("flights.id"))
    airline_id: Mapped[int] = mapped_column(ForeignKey("airlines.id"), index=True)
    schedule_id: Mapped[int] = mapped_column(ForeignKey("flight_schedules.id"))
    fare_id: Mapped[int] = mapped_column(ForeignKey("flight_fares.id"))
    flight_date: Mapped[date] = mapped_column(Date)
    cabin_class: Mapped[str] = mapped_column(String(16))
    trip_leg: Mapped[str] = mapped_column(String(10), default="ONWARD")  # ONWARD | RETURN
    pnr: Mapped[str] = mapped_column(String(8))
    adults: Mapped[int] = mapped_column(Integer, default=1)
    children: Mapped[int] = mapped_column(Integer, default=0)
    infants: Mapped[int] = mapped_column(Integer, default=0)
    departure_at: Mapped[datetime] = mapped_column(UTCDateTime)
    arrival_at: Mapped[datetime] = mapped_column(UTCDateTime)


class HotelBooking(Base):
    __tablename__ = "hotel_bookings"
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True)
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id"), index=True)
    room_id: Mapped[int] = mapped_column(ForeignKey("hotel_rooms.id"))
    room_reservation_id: Mapped[int] = mapped_column(ForeignKey("hotel_room_reservations.id"))
    check_in: Mapped[date] = mapped_column(Date)
    check_out: Mapped[date] = mapped_column(Date)
    nights: Mapped[int] = mapped_column(Integer)
    rooms_count: Mapped[int] = mapped_column(Integer)
    adults: Mapped[int] = mapped_column(Integer)
    children: Mapped[int] = mapped_column(Integer, default=0)
    special_requests: Mapped[str | None] = mapped_column(Text)
    check_in_status: Mapped[str] = mapped_column(String(15), default="NOT_CHECKED_IN")
    checked_in_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    checked_out_at: Mapped[datetime | None] = mapped_column(UTCDateTime)


class BookingStatusHistory(Base):
    __tablename__ = "booking_status_history"
    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    from_status: Mapped[str | None] = mapped_column(String(20))
    to_status: Mapped[str] = mapped_column(String(20))
    actor_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    reason: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime)
