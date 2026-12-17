"""Back-office catalogue controls: activate/deactivate inventory items, train class fares, hotel room prices and stop-sell.
Operators / hotel managers may act only on their own buses, airlines and hotels; admins on everything."""
from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import ForbiddenError, NotFoundError
from app.core.permissions import user_has
from app.database.session import get_db
from app.models.bus import Bus, BusOperator
from app.models.flight import Airline, Flight
from app.models.hotel import Hotel, HotelRoom, HotelRoomInventory
from app.models.train import Train, TrainClass
from app.models.user import User
from app.schemas.common import Message
from app.services import audit_service

router = APIRouter(prefix="/catalog", tags=["Catalogue management"])


class ActiveIn(BaseModel):
    is_active: bool


class FareIn(BaseModel):
    base_fare: Decimal = Field(gt=0, le=100000)
    rate_per_km: Decimal = Field(gt=0, le=100)


class RoomPriceIn(BaseModel):
    base_price: Decimal = Field(gt=0, le=1000000)


class StopSellIn(BaseModel):
    start: date
    end: date
    stop_sell: bool = True
    price_override: Decimal | None = Field(None, gt=0, le=1000000)


def _need(db: Session, user: User, *codes: str) -> None:
    if not user_has(db, user, *codes):
        raise ForbiddenError("You do not have permission to perform this action.", code="forbidden")


def _own_or_admin(db: Session, user: User, owner_id: int | None, admin_code: str) -> None:
    if user_has(db, user, admin_code):
        return
    if owner_id is None or owner_id != user.id:
        raise NotFoundError("Item not found", code="not_found")


@router.patch("/{kind}/{item_id}/active", response_model=Message)
def set_active(kind: Literal["trains", "buses", "flights", "hotels"], item_id: int, data: ActiveIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if kind == "trains":
        _need(db, user, "catalog:trains")
        item, owner = db.get(Train, item_id), None
    elif kind == "buses":
        _need(db, user, "catalog:transport")
        item = db.get(Bus, item_id)
        owner = db.get(BusOperator, item.operator_id).owner_user_id if item else None
    elif kind == "flights":
        _need(db, user, "catalog:transport")
        item = db.get(Flight, item_id)
        owner = db.get(Airline, item.airline_id).owner_user_id if item else None
    else:
        _need(db, user, "catalog:hotels_all", "catalog:hotels_own")
        item = db.get(Hotel, item_id)
        owner = item.owner_id if item else None
    if item is None:
        raise NotFoundError("Item not found", code="not_found")
    if kind in ("buses", "flights"):
        _own_or_admin(db, user, owner, "admin:dashboard")
    if kind == "hotels":
        _own_or_admin(db, user, owner, "catalog:hotels_all")
    item.is_active = data.is_active
    audit_service.record(db, user.id, "catalog.active", kind, item_id, {"is_active": data.is_active})
    db.commit()
    return Message(message=f"{kind[:-1].title()} {'activated' if data.is_active else 'deactivated'}. Existing bookings are not affected.")


@router.put("/train-classes/{class_id}/fare", response_model=Message)
def set_train_fare(class_id: int, data: FareIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _need(db, user, "pricing:manage", "catalog:trains")
    cls = db.get(TrainClass, class_id)
    if cls is None:
        raise NotFoundError("Train class not found", code="not_found")
    cls.base_fare, cls.rate_per_km = data.base_fare, data.rate_per_km
    audit_service.record(db, user.id, "catalog.train_fare", "train_class", class_id, {"base": float(data.base_fare), "per_km": float(data.rate_per_km)})
    db.commit()
    return Message(message="Fare updated.")


@router.put("/hotel-rooms/{room_id}/price", response_model=Message)
def set_room_price(room_id: int, data: RoomPriceIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _need(db, user, "pricing:manage")
    room = db.get(HotelRoom, room_id)
    if room is None:
        raise NotFoundError("Room not found", code="not_found")
    _own_or_admin(db, user, db.get(Hotel, room.hotel_id).owner_id, "catalog:hotels_all")
    room.base_price = data.base_price
    audit_service.record(db, user.id, "catalog.room_price", "hotel_room", room_id, {"base_price": float(data.base_price)})
    db.commit()
    return Message(message="Room price updated.")


@router.put("/hotel-rooms/{room_id}/availability", response_model=Message)
def set_room_availability(room_id: int, data: StopSellIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _need(db, user, "inventory:manage")
    room = db.get(HotelRoom, room_id)
    if room is None:
        raise NotFoundError("Room not found", code="not_found")
    _own_or_admin(db, user, db.get(Hotel, room.hotel_id).owner_id, "catalog:hotels_all")
    if data.end < data.start or (data.end - data.start).days > 366:
        raise NotFoundError("Invalid date range", code="invalid_range")
    rows = db.scalars(select(HotelRoomInventory).where(HotelRoomInventory.room_id == room_id, HotelRoomInventory.stay_date.between(data.start, data.end)).with_for_update())
    n = 0
    for row in rows:
        row.stop_sell, row.price_override = data.stop_sell, data.price_override
        n += 1
    audit_service.record(db, user.id, "catalog.room_availability", "hotel_room", room_id, {"from": data.start.isoformat(), "to": data.end.isoformat(), "stop_sell": data.stop_sell})
    db.commit()
    return Message(message=f"{n} night(s) updated. Rooms already booked are not affected.")
