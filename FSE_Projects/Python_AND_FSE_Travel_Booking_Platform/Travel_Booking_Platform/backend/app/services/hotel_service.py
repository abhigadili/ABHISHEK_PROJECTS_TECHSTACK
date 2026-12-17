from __future__ import annotations

import math
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.core.config import settings
from app.core.exceptions import BadRequestError, ConflictError, InventoryUnavailableError, NotFoundError
from app.core.permissions import user_has
from app.models.booking import Booking, HotelBooking, Reservation
from app.models.cancellation import CancellationPolicy, CancellationPolicyRule
from app.models.enums import INVENTORY_SOURCE_SIMULATED, Category
from app.models.hotel import Amenity, Hotel, HotelAmenity, HotelImage, HotelRoom, HotelRoomInventory, HotelRoomReservation
from app.models.review import Review
from app.models.user import User
from app.schemas.booking import LineOut
from app.schemas.hotel import (
    AmenityOut, DestinationOut, HotelBookRequest, HotelDetail, HotelImageOut, HotelReserveRequest, HotelReviewSummary, HotelSearchResponse, HotelStayStatus,
    HotelSummary, RoomAvailabilityResponse, RoomOut,
)
from app.services import audit_service, inventory
from app.services.category import BookingDraft, CancellationContext, PassengerDraft
from app.services.idempotency_service import IdempotencyService
from app.services.pricing_service import ZERO, PricingService, Quote, q2
from app.services.reservation_service import ReservationService
from app.utils.datetime_utils import combine_local, local_today, utcnow

DISCLAIMER = "Hotel availability, room rates and photos are SIMULATED demonstration data. This platform has no connection to real hotel inventory."
MAX_NIGHTS = 30
NON_REFUNDABLE_POLICY = "Hotel Non-Refundable"
WEEKEND_UPLIFT = Decimal("1.15")


def image_url(filename: str) -> str:
    return f"{settings.public_api_url.rstrip('/')}/media/hotels/{filename}"


def nightly_rate(room: HotelRoom, day: date, override: Decimal | None) -> Decimal:
    if override is not None:
        return q2(override)
    return q2(room.base_price * WEEKEND_UPLIFT) if day.weekday() in (4, 5) else q2(room.base_price)  # Fri / Sat nights cost 15% more


def _distance_km(lat1, lon1, lat2, lon2) -> float:
    p1, p2 = math.radians(float(lat1)), math.radians(float(lat2))
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(float(lon2) - float(lon1)) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(a))


class HotelService:
    def __init__(self, db: Session):
        self.db = db
        self.pricing = PricingService(db)

    # ------------------------------------------------------------------ validation
    @staticmethod
    def check_dates(check_in: date, check_out: date) -> int:
        today = local_today()
        if check_in < today:
            raise BadRequestError("Check-in date cannot be in the past.", code="invalid_date")
        if check_out <= check_in:
            raise BadRequestError("Check-out must be after check-in.", code="invalid_date")
        if check_in > today + timedelta(days=settings.booking_window_days):
            raise BadRequestError(f"Bookings open only {settings.booking_window_days} days in advance.", code="invalid_date")
        nights = (check_out - check_in).days
        if nights > MAX_NIGHTS:
            raise BadRequestError(f"Stays are limited to {MAX_NIGHTS} nights.", code="invalid_date")
        return nights

    @staticmethod
    def fits(room: HotelRoom, rooms: int, adults: int, children: int) -> bool:
        return adults <= rooms * room.max_adults and adults + children <= rooms * (room.max_adults + room.max_children)

    # ------------------------------------------------------------------ reference data
    def destinations(self, q: str | None, limit: int = 20) -> list[DestinationOut]:
        stmt = (select(Hotel.city, func.count(Hotel.id)).where(Hotel.is_active.is_(True), Hotel.deleted_at.is_(None)).group_by(Hotel.city).order_by(func.count(Hotel.id).desc(), Hotel.city).limit(limit))
        if q:
            stmt = stmt.where(Hotel.city.like(f"%{q.strip()}%"))
        cities = self.db.execute(stmt).all()
        prices = dict(self.db.execute(select(Hotel.city, func.min(HotelRoom.base_price)).join(HotelRoom, HotelRoom.hotel_id == Hotel.id).where(HotelRoom.is_active.is_(True), HotelRoom.deleted_at.is_(None)).group_by(Hotel.city)).all())
        return [DestinationOut(city=c, hotel_count=n, from_price=prices.get(c)) for c, n in cities]

    def amenities(self) -> list[Amenity]:
        return list(self.db.scalars(select(Amenity).order_by(Amenity.name)))

    # ------------------------------------------------------------------ availability (read only, no locks)
    def _availability(self, rooms: list[HotelRoom], start: date, end: date) -> dict[int, tuple[int, list[Decimal]]]:
        """room_id -> (rooms free on every night, nightly rates). Missing inventory rows mean 'untouched': full stock at list price."""
        if not rooms:
            return {}
        ids = [r.id for r in rooms]
        rows = defaultdict(dict)
        for inv in self.db.scalars(select(HotelRoomInventory).where(HotelRoomInventory.room_id.in_(ids), HotelRoomInventory.stay_date >= start, HotelRoomInventory.stay_date < end)):
            rows[inv.room_id][inv.stay_date] = inv
        now = utcnow()
        holds = defaultdict(list)
        for h in self.db.scalars(
            select(HotelRoomReservation).join(Reservation, Reservation.id == HotelRoomReservation.reservation_id)
            .where(HotelRoomReservation.room_id.in_(ids), HotelRoomReservation.status == "HELD", Reservation.status == "HELD", Reservation.expires_at > now,
                   HotelRoomReservation.check_in < end, HotelRoomReservation.check_out > start)
        ):
            holds[h.room_id].append(h)
        out = {}
        nights = [start + timedelta(days=i) for i in range((end - start).days)]
        for room in rooms:
            free_min, rates = room.total_rooms, []
            for d in nights:
                inv = rows[room.id].get(d)
                total, booked, stop = (inv.total_rooms, inv.booked_rooms, inv.stop_sell) if inv else (room.total_rooms, 0, False)
                held = sum(h.rooms_active for h in holds[room.id] if h.check_in <= d < h.check_out)
                free = 0 if stop else max(0, total - booked - held)
                free_min = min(free_min, free)
                rates.append(nightly_rate(room, d, inv.price_override if inv else None))
            out[room.id] = (free_min, rates)
        return out

    def _room_out(self, room: HotelRoom, hotel: Hotel, avail: tuple[int, list[Decimal]] | None, rooms: int, adults: int, children: int, policy_text: str | None) -> RoomOut:
        o = RoomOut(id=room.id, name=room.name, description=room.description, bed_type=room.bed_type, size_sqm=room.size_sqm, max_adults=room.max_adults, max_children=room.max_children,
                    breakfast_included=room.breakfast_included, refundable=room.refundable, features=list(room.features or []), base_price=room.base_price,
                    fits_party=self.fits(room, rooms, adults, children), cancellation_summary=policy_text)
        if avail is not None:
            free, rates = avail
            o.available_rooms, o.sold_out = free, free < rooms
            o.nightly_rates = rates
            o.avg_nightly_rate = q2(sum(rates, ZERO) / len(rates))
            lines = self.pricing.hotel_stay(room, hotel.star_rating, rates, rooms, adults)
            o.price_lines = [LineOut(**l.as_dict()) for l in lines]
            o.total_price = q2(sum((l.total for l in lines), ZERO))
        return o

    def _policy_text(self, hotel: Hotel, room: HotelRoom) -> tuple[CancellationPolicy | None, str | None, list[str]]:
        policy = self._policy(hotel, room)
        if policy is None:
            return None, None, []
        rules = list(self.db.scalars(select(CancellationPolicyRule).where(CancellationPolicyRule.policy_id == policy.id).order_by(CancellationPolicyRule.min_hours.desc())))
        return policy, policy.description or policy.name, [r.label for r in rules if r.label]

    def _policy(self, hotel: Hotel, room: HotelRoom) -> CancellationPolicy | None:
        if not room.refundable:
            return self.db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == NON_REFUNDABLE_POLICY))
        if hotel.cancellation_policy_id:
            return self.db.get(CancellationPolicy, hotel.cancellation_policy_id)
        return self.db.scalar(select(CancellationPolicy).where(CancellationPolicy.category == "HOTEL", CancellationPolicy.is_default.is_(True)))

    # ------------------------------------------------------------------ search
    def search(self, city: str, check_in: date | None, check_out: date | None, rooms: int, adults: int, children: int, min_price: Decimal | None, max_price: Decimal | None,
               stars: list[int] | None, min_rating: float | None, amenities: list[str] | None, property_type: str | None, free_cancellation: bool, available_only: bool,
               sort: str, page: int, page_size: int) -> HotelSearchResponse:
        if bool(check_in) != bool(check_out):
            raise BadRequestError("Provide both check-in and check-out dates.", code="invalid_date")
        nights = self.check_dates(check_in, check_out) if check_in else None
        if adults < rooms:
            raise BadRequestError("At least one adult is needed per room.", code="invalid_guests")
        stmt = select(Hotel).where(Hotel.is_active.is_(True), Hotel.deleted_at.is_(None), Hotel.city == city.strip())
        if stars:
            stmt = stmt.where(Hotel.star_rating.in_(stars))
        if min_rating:
            stmt = stmt.where(Hotel.avg_rating >= min_rating)
        if property_type:
            stmt = stmt.where(Hotel.property_type == property_type)
        for code in amenities or []:
            stmt = stmt.where(Hotel.id.in_(select(HotelAmenity.hotel_id).join(Amenity, Amenity.id == HotelAmenity.amenity_id).where(Amenity.code == code.upper())))
        hotels = list(self.db.scalars(stmt))
        if not hotels:
            return self._empty(city, check_in, check_out, nights, rooms, adults, children, page, page_size)
        hotel_ids = [h.id for h in hotels]
        room_rows = defaultdict(list)
        for r in self.db.scalars(select(HotelRoom).where(HotelRoom.hotel_id.in_(hotel_ids), HotelRoom.is_active.is_(True), HotelRoom.deleted_at.is_(None))):
            room_rows[r.hotel_id].append(r)
        avail = self._availability([r for rs in room_rows.values() for r in rs], check_in, check_out) if check_in else {}
        centre = (sum(float(h.latitude) for h in hotels if h.latitude) / max(1, sum(1 for h in hotels if h.latitude)), sum(float(h.longitude) for h in hotels if h.longitude) / max(1, sum(1 for h in hotels if h.longitude)))
        amenity_names = defaultdict(list)
        for hid, name in self.db.execute(select(HotelAmenity.hotel_id, Amenity.name).join(Amenity, Amenity.id == HotelAmenity.amenity_id).where(HotelAmenity.hotel_id.in_(hotel_ids)).order_by(Amenity.name)):
            amenity_names[hid].append(name)
        primary = {}
        for img in self.db.scalars(select(HotelImage).where(HotelImage.hotel_id.in_(hotel_ids)).order_by(HotelImage.is_primary.desc(), HotelImage.sort_order)):
            primary.setdefault(img.hotel_id, img.filename)
        policy_free = {p.id: self._free_cancel_policy(p.id) for p in self.db.scalars(select(CancellationPolicy).where(CancellationPolicy.category == "HOTEL"))}
        default_policy = self.db.scalar(select(CancellationPolicy.id).where(CancellationPolicy.category == "HOTEL", CancellationPolicy.is_default.is_(True)))
        summaries: list[HotelSummary] = []
        for h in hotels:
            rs = room_rows[h.id]
            if not rs:
                continue
            free_cancel = (policy_free.get(h.cancellation_policy_id or default_policy, False)) and any(r.refundable for r in rs)
            if free_cancellation and not free_cancel:
                continue
            s = HotelSummary(
                id=h.id, name=h.name, city=h.city, area=h.area, star_rating=h.star_rating, property_type=h.property_type, avg_rating=float(h.avg_rating), rating_count=h.rating_count,
                primary_image=image_url(primary[h.id]) if h.id in primary else None, amenities=amenity_names[h.id], free_cancellation=bool(free_cancel),
                distance_from_center_km=round(_distance_km(h.latitude, h.longitude, *centre), 1) if h.latitude and h.longitude else None,
            )
            if check_in:
                best = None
                for r in rs:
                    free, rates = avail[r.id]
                    if free < rooms or not self.fits(r, rooms, adults, children):
                        continue
                    lines = self.pricing.hotel_stay(r, h.star_rating, rates, rooms, adults)
                    total = q2(sum((l.total for l in lines), ZERO))
                    if best is None or total < best[0]:
                        best = (total, q2(sum(rates, ZERO) / len(rates)), free)
                if best is None:
                    s.sold_out = True
                else:
                    s.total_price, s.from_price, s.rooms_left = best
            else:
                s.from_price = min(r.base_price for r in rs)
            if available_only and s.sold_out:
                continue
            ref = s.from_price
            if ref is not None and ((min_price is not None and ref < min_price) or (max_price is not None and ref > max_price)):
                continue
            summaries.append(s)
        keys = {
            "price_low": lambda s: (s.sold_out, s.from_price or Decimal(10**9)), "price_high": lambda s: (s.sold_out, -(s.from_price or ZERO)), "rating": lambda s: (-s.avg_rating, -s.rating_count),
            "stars": lambda s: (-s.star_rating, -s.avg_rating), "distance": lambda s: (s.distance_from_center_km if s.distance_from_center_km is not None else 1e9),
            "recommended": lambda s: (s.sold_out, -(s.avg_rating * math.log(s.rating_count + 2) + s.star_rating * 0.3)),
        }
        summaries.sort(key=keys.get(sort, keys["recommended"]))
        total = len(summaries)
        start = (page - 1) * page_size
        return HotelSearchResponse(city=city, check_in=check_in, check_out=check_out, nights=nights, rooms=rooms, adults=adults, children=children, total=total, page=page, page_size=page_size,
                                   pages=(total + page_size - 1) // page_size, results=summaries[start:start + page_size], inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def _empty(self, city, check_in, check_out, nights, rooms, adults, children, page, page_size) -> HotelSearchResponse:
        return HotelSearchResponse(city=city, check_in=check_in, check_out=check_out, nights=nights, rooms=rooms, adults=adults, children=children, total=0, page=page, page_size=page_size, pages=0,
                                   results=[], inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def _free_cancel_policy(self, policy_id: int) -> bool:
        return bool(self.db.scalar(select(CancellationPolicyRule.id).where(CancellationPolicyRule.policy_id == policy_id, CancellationPolicyRule.charge_type == "PERCENT", CancellationPolicyRule.charge_value == 0).limit(1)))

    # ------------------------------------------------------------------ detail
    def _hotel(self, hotel_id: int) -> Hotel:
        hotel = self.db.scalar(select(Hotel).where(Hotel.id == hotel_id, Hotel.deleted_at.is_(None), Hotel.is_active.is_(True)))
        if hotel is None:
            raise NotFoundError("Hotel not found", code="hotel_not_found")
        return hotel

    def _rooms(self, hotel_id: int) -> list[HotelRoom]:
        return list(self.db.scalars(select(HotelRoom).where(HotelRoom.hotel_id == hotel_id, HotelRoom.is_active.is_(True), HotelRoom.deleted_at.is_(None)).order_by(HotelRoom.base_price)))

    def room_options(self, hotel: Hotel, check_in: date | None, check_out: date | None, rooms: int, adults: int, children: int) -> list[RoomOut]:
        room_list = self._rooms(hotel.id)
        avail = self._availability(room_list, check_in, check_out) if check_in else {}
        out = []
        for r in room_list:
            _, text, _ = self._policy_text(hotel, r)
            out.append(self._room_out(r, hotel, avail.get(r.id), rooms, adults, children, text))
        return out

    def details(self, hotel_id: int, check_in: date | None = None, check_out: date | None = None, rooms: int = 1, adults: int = 2, children: int = 0) -> HotelDetail:
        hotel = self._hotel(hotel_id)
        nights = self.check_dates(check_in, check_out) if check_in and check_out else None
        if bool(check_in) != bool(check_out):
            raise BadRequestError("Provide both check-in and check-out dates.", code="invalid_date")
        room_list = self._rooms(hotel.id)
        default_room = next((r for r in room_list if r.refundable), None) or next(iter(room_list), None)  # hotel-level policy text describes the standard (refundable) rate
        policy, text, rules = self._policy_text(hotel, default_room) if default_room else (None, None, [])
        images = [HotelImageOut(url=image_url(i.filename), caption=i.caption, is_primary=i.is_primary) for i in self.db.scalars(select(HotelImage).where(HotelImage.hotel_id == hotel.id).order_by(HotelImage.is_primary.desc(), HotelImage.sort_order))]
        amen = self.db.scalars(select(Amenity).join(HotelAmenity, HotelAmenity.amenity_id == Amenity.id).where(HotelAmenity.hotel_id == hotel.id).order_by(Amenity.name))
        return HotelDetail(
            id=hotel.id, name=hotel.name, city=hotel.city, area=hotel.area, address=hotel.address, latitude=float(hotel.latitude) if hotel.latitude else None,
            longitude=float(hotel.longitude) if hotel.longitude else None, star_rating=hotel.star_rating, property_type=hotel.property_type, description=hotel.description,
            checkin_time=hotel.checkin_time.strftime("%H:%M"), checkout_time=hotel.checkout_time.strftime("%H:%M"), policies=hotel.policies, nearby_attractions=list(hotel.nearby_attractions or []),
            images=images, amenities=[AmenityOut.model_validate(a) for a in amen], rooms=self.room_options(hotel, check_in, check_out, rooms, adults, children), reviews=self.review_summary(hotel),
            cancellation_policy=text, cancellation_rules=rules, check_in=check_in, check_out=check_out, nights=nights, inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER,
        )

    def availability(self, hotel_id: int, check_in: date, check_out: date, rooms: int, adults: int, children: int) -> RoomAvailabilityResponse:
        hotel = self._hotel(hotel_id)
        nights = self.check_dates(check_in, check_out)
        return RoomAvailabilityResponse(hotel_id=hotel.id, check_in=check_in, check_out=check_out, nights=nights, rooms=rooms, adults=adults, children=children,
                                        options=self.room_options(hotel, check_in, check_out, rooms, adults, children), inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def review_summary(self, hotel: Hotel) -> HotelReviewSummary:
        base = (Review.target_type == "HOTEL", Review.target_id == hotel.id, Review.deleted_at.is_(None))
        dist = {i: 0 for i in range(1, 6)}
        for rating, n in self.db.execute(select(Review.rating, func.count()).where(*base).group_by(Review.rating)):
            dist[rating] = n
        recent = [{"rating": r.rating, "title": r.title, "comment": r.comment, "created_at": r.created_at.isoformat()} for r in self.db.scalars(select(Review).where(*base).order_by(Review.id.desc()).limit(5))]
        return HotelReviewSummary(avg_rating=float(hotel.avg_rating), rating_count=hotel.rating_count, distribution=dist, recent=recent)

    # ------------------------------------------------------------------ reserve (atomic multi-night hold)
    def reserve(self, user: User, req: HotelReserveRequest):
        return inventory.with_deadlock_retry(self.db, lambda: self._reserve(user, req))

    def _reserve(self, user: User, req: HotelReserveRequest):
        nights = self.check_dates(req.check_in, req.check_out)
        hotel = self._hotel(req.hotel_id)
        room = self.db.scalar(select(HotelRoom).where(HotelRoom.id == req.room_id, HotelRoom.hotel_id == hotel.id, HotelRoom.is_active.is_(True), HotelRoom.deleted_at.is_(None)))
        if room is None:
            raise NotFoundError("This room type is not offered by the hotel.", code="room_not_found")
        if not self.fits(room, req.rooms, req.adults, req.children):
            raise BadRequestError(f"{req.rooms} x {room.name} cannot accommodate {req.adults} adult(s) and {req.children} child(ren).", code="guests_exceed_capacity")
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "hotel.reserve", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return ReservationService(self.db).out(ReservationService(self.db).get_owned(user.id, existing))
        # rates are read under the inventory lock inside reserve_rooms' transaction; we price after the hold succeeds
        quote = Quote("HOTEL", [], meta={"hotel": hotel.name})
        res = ReservationService(self.db).create(user.id, "HOTEL", quote, {})
        try:
            hold = inventory.reserve_rooms(self.db, room, req.check_in, req.check_out, req.rooms, res)
        except InventoryUnavailableError:
            self.db.rollback()
            raise
        inv = {i.stay_date: i for i in inventory.lock_inventory(self.db, room.id, req.check_in, req.check_out)}
        rates = [nightly_rate(room, req.check_in + timedelta(days=n), inv[req.check_in + timedelta(days=n)].price_override) for n in range(nights)]
        lines = self.pricing.hotel_stay(room, hotel.star_rating, rates, req.rooms, req.adults)
        quote = Quote("HOTEL", lines, meta={"hotel": hotel.name, "room": room.name, "nights": nights, "rooms": req.rooms})
        policy, text, _ = self._policy_text(hotel, room)
        res.quote = {"quote": quote.as_dict(), "selection": {
            "hotel_id": hotel.id, "hotel_name": hotel.name, "city": hotel.city, "room_id": room.id, "room_name": room.name, "room_reservation_id": hold.id, "check_in": req.check_in.isoformat(),
            "check_out": req.check_out.isoformat(), "nights": nights, "rooms": req.rooms, "adults": req.adults, "children": req.children, "breakfast_included": room.breakfast_included,
            "refundable": room.refundable, "cancellation_policy": text, "checkin_time": hotel.checkin_time.strftime("%H:%M"), "checkout_time": hotel.checkout_time.strftime("%H:%M"),
        }}
        flag_modified(res, "quote")
        idem.finish(record, res.id)
        self.db.commit()
        return ReservationService(self.db).out(res)

    # ------------------------------------------------------------------ book
    def book(self, user: User, req: HotelBookRequest) -> Booking:
        from app.services.booking_service import BookingService

        rs = ReservationService(self.db)
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "hotel.book", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return self.db.get(Booking, existing)
        res = rs.get_owned(user.id, req.reservation_id, for_update=True)
        if res.category != "HOTEL":
            raise BadRequestError("This reservation is not a hotel reservation.", code="wrong_category")
        rs.ensure_active(res)
        sel = res.quote["selection"]
        rooms, adults, children = sel["rooms"], sel["adults"], sel["children"]
        if len(req.guests) != adults + children:
            raise BadRequestError(f"This reservation is for {adults} adult(s) and {children} child(ren); enter details for all {adults + children} guest(s).", code="guest_count_mismatch")
        guests = sorted(req.guests, key=lambda g: g.age < 18)  # adults first so each room gets an adult
        if sum(1 for g in guests if g.age >= 18) != adults:
            raise BadRequestError(f"Exactly {adults} guest(s) must be aged 18 or above.", code="guest_age_mismatch")
        indexes = self._assign_rooms(guests, rooms)
        unit = Decimal(0)
        drafts = []
        for i, (g, idx) in enumerate(zip(guests, indexes)):
            drafts.append(PassengerDraft(full_name=g.full_name, age=g.age, gender=g.gender, passenger_type="ADULT" if g.age >= 18 else "CHILD", room_index=idx, is_primary=i == 0, preference=None, lines=[]))
        from app.services.pricing_service import Line

        shared = [Line(label=l["label"], base=Decimal(str(l["base"])), tax=Decimal(str(l["tax"])), fee=Decimal(str(l["fee"])), kind=l.get("kind", "NIGHT")) for l in res.quote["quote"]["lines"]]
        hotel = self.db.get(Hotel, sel["hotel_id"])
        check_in, check_out = date.fromisoformat(sel["check_in"]), date.fromisoformat(sel["check_out"])
        start = combine_local(check_in, hotel.checkin_time)
        end = combine_local(check_out, hotel.checkout_time)
        draft = BookingDraft(
            category="HOTEL", summary=f"{hotel.name}, {hotel.city}: {sel['room_name']} x{rooms}, {check_in.strftime('%d %b')} - {check_out.strftime('%d %b %Y')} ({sel['nights']}N)", travel_start=start, travel_end=end,
            contact_name=req.contact.name, contact_email=req.contact.email, contact_phone=req.contact.phone, passengers=drafts, shared_lines=shared,
            detail_factories=[lambda bid: HotelBooking(booking_id=bid, hotel_id=hotel.id, room_id=sel["room_id"], room_reservation_id=sel["room_reservation_id"], check_in=check_in, check_out=check_out,
                                                       nights=sel["nights"], rooms_count=rooms, adults=adults, children=children, special_requests=req.special_requests, check_in_status="NOT_CHECKED_IN")],
        )
        booking = BookingService(self.db).create_from_draft(user, res, draft)
        idem.finish(record, booking.id)
        self.db.commit()
        return booking

    @staticmethod
    def _assign_rooms(guests, rooms: int) -> list[int]:
        """Honours explicit room_index values when they are valid (every room needs an adult), otherwise spreads adults then children across the rooms."""
        explicit = [g.room_index for g in guests]
        if all(explicit) and all(1 <= i <= rooms for i in explicit) and all(any(g.room_index == r and g.age >= 18 for g in guests) for r in range(1, rooms + 1)):
            return explicit
        if any(explicit):
            raise BadRequestError("Room assignments are invalid: use room numbers 1.." + str(rooms) + " and keep at least one adult in every room.", code="invalid_room_assignment")
        return [(i % rooms) + 1 for i in range(len(guests))]

    def booking_details(self, booking_id: int) -> dict:
        hb = self.db.get(HotelBooking, booking_id)
        hotel, room = self.db.get(Hotel, hb.hotel_id), self.db.get(HotelRoom, hb.room_id)
        hold = self.db.get(HotelRoomReservation, hb.room_reservation_id)
        img = self.db.scalar(select(HotelImage).where(HotelImage.hotel_id == hotel.id).order_by(HotelImage.is_primary.desc(), HotelImage.sort_order))
        return {
            "hotel_id": hotel.id, "hotel_name": hotel.name, "city": hotel.city, "area": hotel.area, "address": hotel.address, "star_rating": hotel.star_rating, "image": image_url(img.filename) if img else None,
            "room_id": room.id, "room_name": room.name, "bed_type": room.bed_type, "breakfast_included": room.breakfast_included, "refundable": room.refundable,
            "check_in": hb.check_in.isoformat(), "check_out": hb.check_out.isoformat(), "nights": hb.nights, "rooms_booked": hb.rooms_count, "rooms_active": hold.rooms_active,
            "adults": hb.adults, "children": hb.children, "checkin_time": hotel.checkin_time.strftime("%H:%M"), "checkout_time": hotel.checkout_time.strftime("%H:%M"),
            "special_requests": hb.special_requests, "check_in_status": hb.check_in_status, "checked_in_at": hb.checked_in_at.isoformat() if hb.checked_in_at else None,
            "checked_out_at": hb.checked_out_at.isoformat() if hb.checked_out_at else None, "policies": hotel.policies,
        }

    # ------------------------------------------------------------------ front desk
    def _stay_for_staff(self, actor: User, booking_id: int) -> tuple[Booking, HotelBooking]:
        from app.services.booking_service import BookingService

        booking = self.db.scalar(select(Booking).where(Booking.id == booking_id, Booking.category == Category.HOTEL).with_for_update())
        if booking is None:
            raise NotFoundError("Booking not found", code="booking_not_found")
        BookingService(self.db).get_for_user(actor, booking_id)  # same visibility rules as reading the booking (own, all, or own hotel)
        return booking, self.db.scalar(select(HotelBooking).where(HotelBooking.booking_id == booking_id).with_for_update())

    def check_in(self, actor: User, booking_id: int) -> HotelStayStatus:
        booking, hb = self._stay_for_staff(actor, booking_id)
        if booking.status not in ("CONFIRMED", "PARTIALLY_CANCELLED", "PARTIALLY_REFUNDED"):
            raise ConflictError("Only confirmed bookings can be checked in.", code="not_checkin_ready")
        if hb.check_in_status != "NOT_CHECKED_IN":
            raise ConflictError(f"Guest is already {hb.check_in_status.replace('_', ' ').lower()}.", code="invalid_stay_state")
        if local_today() < hb.check_in:
            raise ConflictError(f"Check-in opens on {hb.check_in.isoformat()}.", code="too_early")
        if local_today() >= hb.check_out:
            raise ConflictError("This stay has already ended.", code="stay_over")
        hb.check_in_status, hb.checked_in_at = "CHECKED_IN", utcnow()
        audit_service.record(self.db, actor.id, "hotel.check_in", "booking", booking.id)
        self.db.commit()
        return self._status(booking, hb)

    def check_out(self, actor: User, booking_id: int) -> HotelStayStatus:
        booking, hb = self._stay_for_staff(actor, booking_id)
        if hb.check_in_status != "CHECKED_IN":
            raise ConflictError("The guest must be checked in before checking out.", code="invalid_stay_state")
        hb.check_in_status, hb.checked_out_at = "CHECKED_OUT", utcnow()
        audit_service.record(self.db, actor.id, "hotel.check_out", "booking", booking.id)
        self.db.commit()
        return self._status(booking, hb)

    @staticmethod
    def _status(booking: Booking, hb: HotelBooking) -> HotelStayStatus:
        return HotelStayStatus(booking_id=booking.id, booking_ref=booking.booking_ref, check_in_status=hb.check_in_status, checked_in_at=hb.checked_in_at, checked_out_at=hb.checked_out_at)


class HotelAdapter:
    category = Category.HOTEL

    def commit_inventory(self, db, booking, reservation) -> bool:
        hb = db.get(HotelBooking, booking.id)
        hold = db.scalar(select(HotelRoomReservation).where(HotelRoomReservation.id == hb.room_reservation_id).with_for_update())
        if hold.status == "CONFIRMED":
            return True
        return hold.status == "HELD" and inventory.commit_rooms(db, hold)

    def release_hold(self, db, reservation) -> None:
        for hold in db.scalars(select(HotelRoomReservation).where(HotelRoomReservation.reservation_id == reservation.id, HotelRoomReservation.status == "HELD").with_for_update()):
            hold.status = "RELEASED"  # held rooms are not counted in booked_rooms, so releasing is just dropping the claim

    def free_cancelled(self, db, booking, passenger_ids, rooms) -> None:
        hb = db.get(HotelBooking, booking.id)
        hold = db.scalar(select(HotelRoomReservation).where(HotelRoomReservation.id == hb.room_reservation_id).with_for_update())
        if hold.status == "CONFIRMED" and rooms:
            inventory.release_confirmed_rooms(db, hold, rooms)

    def details(self, db, booking) -> dict:
        return HotelService(db).booking_details(booking.id)

    def cancellation_context(self, db, booking, passenger_ids, rooms) -> CancellationContext:
        hb = db.get(HotelBooking, booking.id)
        hotel, room = db.get(Hotel, hb.hotel_id), db.get(HotelRoom, hb.room_id)
        policy = HotelService(db)._policy(hotel, room)
        return CancellationContext(policy=policy, hours_before=(booking.travel_start - utcnow()).total_seconds() / 3600, unit_count=rooms or hb.rooms_count, nights=hb.nights, meta={"room": room.name})

    def review_target(self, db, booking) -> tuple[str, int]:
        return "HOTEL", db.get(HotelBooking, booking.id).hotel_id

    def owner_user_ids(self, db, booking) -> set[int]:
        hotel = db.get(Hotel, db.get(HotelBooking, booking.id).hotel_id)
        return {hotel.owner_id} if hotel and hotel.owner_id else set()

    def ticket_info(self, db, booking) -> dict:
        d = self.details(db, booking)
        return {"title": "HOTEL VOUCHER (SIMULATED DEMO)", "rows": [
            ("Confirmation", booking.booking_ref), ("Hotel", f"{d['hotel_name']} ({d['star_rating']} star)"), ("Address", f"{d['address']}, {d['city']}"), ("Room", f"{d['rooms_booked']} x {d['room_name']} ({d['bed_type']})"),
            ("Check-in", f"{d['check_in']} from {d['checkin_time']}"), ("Check-out", f"{d['check_out']} by {d['checkout_time']}"), ("Nights", str(d["nights"])),
            ("Guests", f"{d['adults']} adult(s), {d['children']} child(ren)"), ("Breakfast", "Included" if d["breakfast_included"] else "Not included")]}
