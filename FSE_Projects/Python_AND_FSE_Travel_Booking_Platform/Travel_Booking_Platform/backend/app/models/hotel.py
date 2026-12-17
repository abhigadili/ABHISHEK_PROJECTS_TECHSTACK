from __future__ import annotations

from datetime import date, time
from decimal import Decimal

from sqlalchemy import JSON, Boolean, Date, ForeignKey, Index, Integer, Numeric, String, Text, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, SoftDeleteMixin, TimestampMixin


class Hotel(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "hotels"
    __table_args__ = (Index("ix_hotel_search", "city", "is_active", "star_rating"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), index=True)  # hotel owner / manager
    name: Mapped[str] = mapped_column(String(150), index=True)
    city: Mapped[str] = mapped_column(String(80))
    area: Mapped[str | None] = mapped_column(String(100))
    address: Mapped[str] = mapped_column(String(255))
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    star_rating: Mapped[int] = mapped_column(Integer, default=3)
    property_type: Mapped[str] = mapped_column(String(15), default="HOTEL")  # HOTEL RESORT APARTMENT HOMESTAY VILLA
    description: Mapped[str] = mapped_column(Text)
    checkin_time: Mapped[time] = mapped_column(Time)
    checkout_time: Mapped[time] = mapped_column(Time)
    policies: Mapped[str | None] = mapped_column(Text)
    nearby_attractions: Mapped[list] = mapped_column(JSON, default=list)
    cancellation_policy_id: Mapped[int | None] = mapped_column(ForeignKey("cancellation_policies.id"))
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0)
    rating_count: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class HotelImage(Base):
    __tablename__ = "hotel_images"
    id: Mapped[int] = mapped_column(primary_key=True)
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id", ondelete="CASCADE"), index=True)
    filename: Mapped[str] = mapped_column(String(100))
    caption: Mapped[str | None] = mapped_column(String(160))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)


class Amenity(Base):
    __tablename__ = "amenities"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(30), unique=True)
    name: Mapped[str] = mapped_column(String(60))


class HotelAmenity(Base):
    __tablename__ = "hotel_amenities"
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id", ondelete="CASCADE"), primary_key=True)
    amenity_id: Mapped[int] = mapped_column(ForeignKey("amenities.id", ondelete="CASCADE"), primary_key=True)


class HotelRoom(Base, TimestampMixin, SoftDeleteMixin):
    """A room type (rate plan) of a hotel."""

    __tablename__ = "hotel_rooms"
    id: Mapped[int] = mapped_column(primary_key=True)
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(String(400))
    bed_type: Mapped[str] = mapped_column(String(30), default="Queen")
    size_sqm: Mapped[int | None] = mapped_column(Integer)
    max_adults: Mapped[int] = mapped_column(Integer, default=2)
    max_children: Mapped[int] = mapped_column(Integer, default=1)
    base_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    extra_adult_charge: Mapped[Decimal] = mapped_column(Numeric(8, 2), default=0)
    breakfast_included: Mapped[bool] = mapped_column(Boolean, default=False)
    refundable: Mapped[bool] = mapped_column(Boolean, default=True)
    total_rooms: Mapped[int] = mapped_column(Integer, default=5)
    features: Mapped[list] = mapped_column(JSON, default=list)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class HotelRoomInventory(Base):
    """Per room type and night. `booked_rooms` is the committed count; holds are tracked in hotel_room_reservations."""

    __tablename__ = "hotel_room_inventory"
    __table_args__ = (UniqueConstraint("room_id", "stay_date"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    room_id: Mapped[int] = mapped_column(ForeignKey("hotel_rooms.id", ondelete="CASCADE"))
    stay_date: Mapped[date] = mapped_column(Date)
    total_rooms: Mapped[int] = mapped_column(Integer)
    booked_rooms: Mapped[int] = mapped_column(Integer, default=0)
    price_override: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    stop_sell: Mapped[bool] = mapped_column(Boolean, default=False)


class HotelRoomReservation(Base):
    """A temporary or confirmed claim on `rooms_count` rooms of a type for [check_in, check_out)."""

    __tablename__ = "hotel_room_reservations"
    __table_args__ = (Index("ix_hrr_room_dates", "room_id", "status", "check_in", "check_out"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    reservation_id: Mapped[int] = mapped_column(ForeignKey("reservations.id", ondelete="CASCADE"), index=True)
    room_id: Mapped[int] = mapped_column(ForeignKey("hotel_rooms.id"))
    check_in: Mapped[date] = mapped_column(Date)
    check_out: Mapped[date] = mapped_column(Date)
    rooms_count: Mapped[int] = mapped_column(Integer)
    rooms_active: Mapped[int] = mapped_column(Integer)  # decreases on partial cancellation
    status: Mapped[str] = mapped_column(String(10), default="HELD")  # HELD | CONFIRMED | RELEASED
