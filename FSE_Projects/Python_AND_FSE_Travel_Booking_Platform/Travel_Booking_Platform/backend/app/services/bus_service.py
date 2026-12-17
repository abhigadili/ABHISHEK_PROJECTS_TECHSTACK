from __future__ import annotations

from dataclasses import replace
from datetime import date, datetime, timedelta
from decimal import Decimal
from functools import lru_cache

from sqlalchemy import and_, func, or_, select, update
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.core.config import settings
from app.core.exceptions import BadRequestError, InventoryUnavailableError, NotFoundError, UnprocessableError
from app.models.booking import Booking, BusBooking, Reservation
from app.models.bus import Bus, BusOperator, BusRoute, BusSchedule, BusSchedulePoint, BusSeat, BusStation, BusTrip
from app.models.cancellation import CancellationPolicy
from app.models.enums import INVENTORY_SOURCE_SIMULATED, Category
from app.models.user import User
from app.schemas.bus import (
    BusBookRequest, BusPointOut, BusReserveRequest, BusScheduleDetail, BusSearchResponse, BusSearchResult, BusSeatMap, BusSeatOut, CityOut, OperatorOut,
)
from app.services import inventory
from app.services.category import BookingDraft, CancellationContext, PassengerDraft
from app.services.idempotency_service import IdempotencyService
from app.services.pricing_service import Line, PricingService, Quote
from app.services.reservation_service import ReservationService
from app.utils.datetime_utils import combine_local, local_today, running_days_labels, runs_on, utcnow

DISCLAIMER = "Seat availability, operators and fares are SIMULATED demonstration data. This platform has no connection to real bus operators."
LAYOUT_NAMES = {"SEATER": "Seater", "SEMI_SLEEPER": "Semi Sleeper", "SLEEPER": "Sleeper", "AC_SLEEPER": "AC Sleeper"}
MIN_AGE, BOOKING_CLOSES_MIN = 5, 15
# columns, aisle after column n, rows per deck, decks
GEOMETRY = {"SEATER": (4, 2, 10, ["LOWER"]), "SEMI_SLEEPER": (4, 2, 9, ["LOWER"]), "SLEEPER": (3, 1, 6, ["LOWER", "UPPER"]), "AC_SLEEPER": (3, 1, 6, ["LOWER", "UPPER"])}
SORTS = ("departure", "arrival", "duration", "price", "rating")


def local(dt: datetime) -> datetime:
    return dt.astimezone(settings.tz)


@lru_cache(maxsize=8)
def layout_template(layout: str) -> tuple[dict, ...]:
    """Seat plan for a layout (no trip id): labels, grid position, ladies seats and price factors."""
    cols, _aisle, rows, decks = GEOMETRY[layout]
    sleeper = layout in ("SLEEPER", "AC_SLEEPER")
    seats = []
    for deck in decks:
        for row in range(1, rows + 1):
            for col in range(1, cols + 1):
                if sleeper:
                    label = f"{'L' if deck == 'LOWER' else 'U'}{row}{'ABC'[col - 1]}"
                    factor = Decimal("1.10") if deck == "LOWER" else Decimal("1.00")
                    if col == 1:
                        factor += Decimal("0.05")  # single-berth side
                    ladies = deck == "LOWER" and row == 1 and col in (2, 3)
                else:
                    label = f"{row}{'ABCD'[col - 1]}"
                    factor = Decimal("1.05") if row <= 2 else Decimal("1.00")
                    ladies = row == 1 and col in (1, 2)
                seats.append({"seat_label": label, "deck": deck, "row_no": row, "col_no": col, "seat_type": "SLEEPER" if sleeper else "SEATER", "ladies_only": ladies,
                              "price_factor": factor})
    return tuple(seats)


def layout_capacity(layout: str) -> int:
    return len(layout_template(layout))


def layout_min_factor(layout: str) -> Decimal:
    return min(s["price_factor"] for s in layout_template(layout))


class BusService:
    def __init__(self, db: Session):
        self.db = db
        self.pricing = PricingService(db)

    # ------------------------------------------------------------------ reference data
    def cities(self, q: str | None, limit: int = 20) -> list[CityOut]:
        stmt = select(BusStation.city, func.count()).group_by(BusStation.city).order_by(BusStation.city).limit(limit)
        if q:
            stmt = stmt.where(BusStation.city.like(f"%{q.strip()}%"))
        return [CityOut(city=c, points=n) for c, n in self.db.execute(stmt)]

    def points(self, city: str) -> list[BusPointOut]:
        return [BusPointOut(id=s.id, city=s.city, name=s.name, landmark=s.landmark) for s in
                self.db.scalars(select(BusStation).where(func.lower(BusStation.city) == city.strip().lower()).order_by(BusStation.name))]

    def operators(self) -> list[BusOperator]:
        return list(self.db.scalars(select(BusOperator).where(BusOperator.is_active.is_(True)).order_by(BusOperator.name)))

    def _check_date(self, journey_date: date) -> None:
        today = local_today()
        if journey_date < today:
            raise BadRequestError("Journey date cannot be in the past.", code="invalid_date")
        if journey_date > today + timedelta(days=settings.booking_window_days):
            raise BadRequestError(f"Bookings open only {settings.booking_window_days} days in advance.", code="invalid_date")

    def _route(self, from_city: str, to_city: str) -> BusRoute:
        route = self.db.scalar(select(BusRoute).where(func.lower(BusRoute.source_city) == from_city.strip().lower(), func.lower(BusRoute.destination_city) == to_city.strip().lower()))
        if route is None:
            raise NotFoundError("No buses run on this route.", code="route_not_found")
        return route

    @staticmethod
    def _dep(day: date, sched: BusSchedule) -> datetime:
        return combine_local(day, sched.departure_time)

    # ------------------------------------------------------------------ search
    def search(self, from_city: str, to_city: str, journey_date: date, passengers: int = 1, layout: str | None = None, is_ac: bool | None = None,
               departure_after: str | None = None, departure_before: str | None = None, min_price: float | None = None, max_price: float | None = None,
               operator_id: int | None = None, amenities: list[str] | None = None, min_rating: float | None = None, available_only: bool = False,
               sort: str = "departure") -> BusSearchResponse:
        if from_city.strip().lower() == to_city.strip().lower():
            raise BadRequestError("From and To cities must be different.", code="invalid_route")
        self._check_date(journey_date)
        try:
            route = self._route(from_city, to_city)
        except NotFoundError:
            return BusSearchResponse(journey_date=journey_date, count=0, results=[], inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)
        stmt = (select(BusSchedule, Bus, BusOperator).join(Bus, Bus.id == BusSchedule.bus_id).join(BusOperator, BusOperator.id == Bus.operator_id)
                .where(BusSchedule.route_id == route.id, BusSchedule.is_active.is_(True), Bus.is_active.is_(True), Bus.deleted_at.is_(None), BusOperator.is_active.is_(True)))
        if layout:
            stmt = stmt.where(Bus.layout == layout)
        if is_ac is not None:
            stmt = stmt.where(Bus.is_ac.is_(is_ac))
        if operator_id:
            stmt = stmt.where(BusOperator.id == operator_id)
        if min_rating:
            stmt = stmt.where(BusOperator.avg_rating >= min_rating)
        rows = [r for r in self.db.execute(stmt) if runs_on(r[0].running_days, journey_date)]
        ids = [s.id for s, _, _ in rows]
        trips = {t.schedule_id: t for t in self.db.scalars(select(BusTrip).where(BusTrip.schedule_id.in_(ids), BusTrip.trip_date == journey_date))} if ids else {}
        counts = self._availability_counts([t.id for t in trips.values() if t.seats_materialized])
        points = self._points_for(ids)
        now = utcnow()
        results = []
        for sched, bus, op in rows:
            dep = self._dep(journey_date, sched)
            if dep <= now:
                continue
            dep_local = local(dep).strftime("%H:%M")
            if (departure_after and dep_local < departure_after) or (departure_before and dep_local > departure_before):
                continue
            if amenities and not set(a.upper() for a in amenities) <= set(a.upper() for a in (bus.amenities or [])):
                continue
            fare_from = self.pricing.bus_fare(sched.base_fare, layout_min_factor(bus.layout), "").total
            if (min_price is not None and float(fare_from) < min_price) or (max_price is not None and float(fare_from) > max_price):
                continue
            total = layout_capacity(bus.layout)
            trip = trips.get(sched.id)
            available = counts.get(trip.id, 0) if trip and trip.seats_materialized else total
            if available_only and available < passengers:
                continue
            boarding, dropping = self._timed_points(points.get(sched.id, []), dep)
            results.append(BusSearchResult(
                schedule_id=sched.id, bus_id=bus.id, bus_name=bus.name, operator=self._operator_out(op), layout=bus.layout,
                layout_name=LAYOUT_NAMES[bus.layout], is_ac=bus.is_ac, amenities=bus.amenities or [], from_city=route.source_city, to_city=route.destination_city,
                departure_at=local(dep), arrival_at=local(dep + timedelta(minutes=sched.duration_minutes)), duration_minutes=sched.duration_minutes, distance_km=route.distance_km,
                fare_from=fare_from, total_seats=total, available_seats=available, boarding_points=boarding, dropping_points=dropping, run_date=journey_date,
            ))
        keys = {"departure": lambda r: r.departure_at, "arrival": lambda r: r.arrival_at, "duration": lambda r: r.duration_minutes, "price": lambda r: float(r.fare_from),
                "rating": lambda r: -r.operator.avg_rating}
        results.sort(key=keys.get(sort, keys["departure"]))
        return BusSearchResponse(journey_date=journey_date, count=len(results), results=results, inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    @staticmethod
    def _operator_out(op: BusOperator) -> OperatorOut:
        return OperatorOut(id=op.id, name=op.name, avg_rating=float(op.avg_rating), rating_count=op.rating_count)

    def _availability_counts(self, trip_ids: list[int]) -> dict[int, int]:
        if not trip_ids:
            return {}
        now = utcnow()
        rows = self.db.execute(select(BusSeat.trip_id, func.count()).where(BusSeat.trip_id.in_(trip_ids), or_(BusSeat.status == "AVAILABLE", and_(BusSeat.status == "HELD", BusSeat.held_until < now))).group_by(BusSeat.trip_id)).all()
        return {t: n for t, n in rows}

    def _points_for(self, schedule_ids: list[int]) -> dict[int, list[tuple[BusSchedulePoint, BusStation]]]:
        out: dict[int, list] = {}
        if not schedule_ids:
            return out
        rows = self.db.execute(select(BusSchedulePoint, BusStation).join(BusStation, BusStation.id == BusSchedulePoint.station_id).where(BusSchedulePoint.schedule_id.in_(schedule_ids)).order_by(BusSchedulePoint.offset_minutes)).all()
        for p, s in rows:
            out.setdefault(p.schedule_id, []).append((p, s))
        return out

    @staticmethod
    def _timed_points(pairs, dep: datetime) -> tuple[list[BusPointOut], list[BusPointOut]]:
        boarding, dropping = [], []
        for p, s in pairs:
            item = BusPointOut(id=s.id, city=s.city, name=s.name, landmark=s.landmark, time=local(dep + timedelta(minutes=p.offset_minutes)), point_type=p.point_type)
            (boarding if p.point_type == "BOARDING" else dropping).append(item)
        return boarding, dropping

    # ------------------------------------------------------------------ details
    def _schedule(self, schedule_id: int) -> tuple[BusSchedule, Bus, BusOperator, BusRoute]:
        row = self.db.execute(select(BusSchedule, Bus, BusOperator, BusRoute).join(Bus, Bus.id == BusSchedule.bus_id).join(BusOperator, BusOperator.id == Bus.operator_id)
                              .join(BusRoute, BusRoute.id == BusSchedule.route_id).where(BusSchedule.id == schedule_id, BusSchedule.is_active.is_(True), Bus.deleted_at.is_(None))).first()
        if row is None:
            raise NotFoundError("Bus service not found", code="bus_not_found")
        return row

    def details(self, schedule_id: int) -> BusScheduleDetail:
        sched, bus, op, route = self._schedule(schedule_id)
        boarding, dropping = self._timed_points(self._points_for([sched.id]).get(sched.id, []), datetime.combine(local_today(), sched.departure_time, tzinfo=settings.tz))
        for p in boarding + dropping:  # reference time of day only
            p.time = None
        return BusScheduleDetail(
            schedule_id=sched.id, bus_id=bus.id, bus_name=bus.name, registration_number=bus.registration_number, operator=self._operator_out(op), layout=bus.layout,
            layout_name=LAYOUT_NAMES[bus.layout], is_ac=bus.is_ac, amenities=bus.amenities or [], from_city=route.source_city, to_city=route.destination_city,
            departure_time=sched.departure_time.strftime("%H:%M"), duration_minutes=sched.duration_minutes, distance_km=route.distance_km, base_fare=sched.base_fare,
            running_days=running_days_labels(sched.running_days), boarding_points=boarding, dropping_points=dropping, inventory_source=INVENTORY_SOURCE_SIMULATED,
        )

    # ------------------------------------------------------------------ trips + seat map
    def ensure_trip(self, sched: BusSchedule, bus: Bus, trip_date: date) -> BusTrip:
        """Gets or creates the dated trip and its seat inventory (race safe: row lock + INSERT IGNORE)."""
        self.db.execute(mysql_insert(BusTrip).values(schedule_id=sched.id, trip_date=trip_date, status="SCHEDULED", seats_materialized=False).prefix_with("IGNORE"))
        trip = self.db.scalar(select(BusTrip).where(BusTrip.schedule_id == sched.id, BusTrip.trip_date == trip_date).with_for_update())
        if not trip.seats_materialized:
            rows = [{"trip_id": trip.id, "status": "AVAILABLE", **s} for s in layout_template(bus.layout)]
            self.db.execute(mysql_insert(BusSeat).prefix_with("IGNORE"), rows)
            trip.seats_materialized = True
        self.db.commit()
        return trip

    def _check_runs(self, sched: BusSchedule, journey_date: date) -> datetime:
        self._check_date(journey_date)
        if not runs_on(sched.running_days, journey_date):
            raise BadRequestError("This bus does not run on the selected date.", code="bus_not_running")
        return self._dep(journey_date, sched)

    def seat_map(self, schedule_id: int, journey_date: date) -> BusSeatMap:
        sched, bus, op, route = self._schedule(schedule_id)
        dep = self._check_runs(sched, journey_date)
        trip = self.ensure_trip(sched, bus, journey_date)
        cols, aisle, _rows, decks = GEOMETRY[bus.layout]
        now = utcnow()
        seats, available = [], 0
        for s in self.db.scalars(select(BusSeat).where(BusSeat.trip_id == trip.id).order_by(BusSeat.deck.desc(), BusSeat.row_no, BusSeat.col_no)):
            free = s.status == "AVAILABLE" or (s.status == "HELD" and s.held_until and s.held_until < now)
            status = "AVAILABLE" if free else ("BOOKED" if s.status == "BOOKED" else "HELD")
            available += free
            seats.append(BusSeatOut(id=s.id, label=s.seat_label, deck=s.deck, row=s.row_no, col=s.col_no, seat_type=s.seat_type, ladies_only=s.ladies_only, status=status,
                                    fare=self.pricing.bus_fare(sched.base_fare, s.price_factor, s.seat_label).total, booked_gender=s.booked_gender if status == "BOOKED" else None))
        boarding, dropping = self._timed_points(self._points_for([sched.id]).get(sched.id, []), dep)
        return BusSeatMap(schedule_id=sched.id, journey_date=journey_date, layout=bus.layout, is_ac=bus.is_ac, columns=cols, aisle_after=aisle, decks=decks, seats=seats,
                          available_seats=available, total_seats=len(seats), boarding_points=boarding, dropping_points=dropping, departure_at=local(dep),
                          arrival_at=local(dep + timedelta(minutes=sched.duration_minutes)), inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    # ------------------------------------------------------------------ reserve
    def reserve(self, user: User, req: BusReserveRequest):
        # concurrent customers racing for the same seats can be picked as a deadlock victim by MySQL: retry the whole attempt
        return inventory.with_deadlock_retry(self.db, lambda: self._reserve_once(user, req))

    def _reserve_once(self, user: User, req: BusReserveRequest):
        sched, bus, op, route = self._schedule(req.schedule_id)
        dep = self._check_runs(sched, req.journey_date)
        if dep <= utcnow() + timedelta(minutes=BOOKING_CLOSES_MIN):
            raise BadRequestError("Booking for this bus has closed.", code="booking_closed")
        points = {(p.station_id, p.point_type): p for p in self.db.scalars(select(BusSchedulePoint).where(BusSchedulePoint.schedule_id == sched.id))}
        if (req.boarding_point_id, "BOARDING") not in points or (req.dropping_point_id, "DROPPING") not in points:
            raise BadRequestError("Select a valid boarding and dropping point for this bus.", code="invalid_point")
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "bus.reserve", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return ReservationService(self.db).out(ReservationService(self.db).get_owned(user.id, existing))
        trip = self.ensure_trip(sched, bus, req.journey_date)
        seats = self._pick_seats(trip, req)
        lines = [self.pricing.bus_fare(sched.base_fare, s.price_factor, s.seat_label) for s in seats]
        quote = Quote("BUS", [replace(l) for l in lines], meta={"bus": bus.name, "operator": op.name, "layout": bus.layout})
        res = ReservationService(self.db).create(user.id, "BUS", quote, {})
        if not inventory.hold_seats(self.db, BusSeat, [s.id for s in seats], res.id, res.expires_at):
            self.db.rollback()
            raise InventoryUnavailableError("One or more selected seats were just taken by another customer. Please choose again.", code="seat_unavailable")
        res.quote["selection"] = {
            "schedule_id": sched.id, "trip_id": trip.id, "journey_date": req.journey_date.isoformat(), "boarding_point_id": req.boarding_point_id, "dropping_point_id": req.dropping_point_id,
            "departure_at": local(dep).isoformat(), "arrival_at": local(dep + timedelta(minutes=sched.duration_minutes)).isoformat(),
            "seats": [{"id": s.id, "label": s.seat_label, "deck": s.deck, "ladies_only": s.ladies_only, "seat_type": s.seat_type} for s in seats],
        }
        flag_modified(res, "quote")
        idem.finish(record, res.id)
        self.db.commit()
        return ReservationService(self.db).out(res)

    def _pick_seats(self, trip: BusTrip, req: BusReserveRequest) -> list[BusSeat]:
        if req.seat_ids:
            seats = list(self.db.scalars(select(BusSeat).where(BusSeat.id.in_(req.seat_ids), BusSeat.trip_id == trip.id)))
            if len(seats) != len(req.seat_ids):
                self.db.rollback()
                raise BadRequestError("One or more seats do not belong to this bus and date.", code="invalid_seat")
            by_id = {s.id: s for s in seats}
            return [by_id[i] for i in req.seat_ids]
        now = utcnow()
        free = or_(BusSeat.status == "AVAILABLE", and_(BusSeat.status == "HELD", BusSeat.held_until < now))
        avail = list(self.db.scalars(select(BusSeat).where(BusSeat.trip_id == trip.id, free, BusSeat.ladies_only.is_(False)).order_by(BusSeat.deck.desc(), BusSeat.row_no, BusSeat.col_no).limit(200)))
        if len(avail) < req.passenger_count:
            self.db.rollback()
            raise InventoryUnavailableError(f"Only {len(avail)} seat(s) are available on this bus.", code="seat_unavailable", extra={"available": len(avail)})
        return avail[: req.passenger_count]

    # ------------------------------------------------------------------ book
    def book(self, user: User, req: BusBookRequest) -> Booking:
        from app.services.booking_service import BookingService

        rs = ReservationService(self.db)
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "bus.book", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return self.db.get(Booking, existing)
        res = rs.get_owned(user.id, req.reservation_id, for_update=True)
        if res.category != "BUS":
            raise BadRequestError("This reservation is not a bus reservation.", code="wrong_category")
        rs.ensure_active(res)
        sel = res.quote["selection"]
        seats = {s["id"]: s for s in sel["seats"]}
        order = [s["id"] for s in sel["seats"]]
        unit_lines = {s["id"]: line for s, line in zip(sel["seats"], res.quote["quote"]["lines"])}
        if len(req.passengers) != len(seats):
            raise BadRequestError(f"This reservation holds {len(seats)} seat(s); enter details for exactly {len(seats)} passenger(s).", code="passenger_count_mismatch")
        for p in req.passengers:
            if p.age < MIN_AGE:
                raise BadRequestError(f"{p.full_name}: children under {MIN_AGE} travel free without a seat and cannot be booked.", code="invalid_passenger")
        chosen = [p.seat_id for p in req.passengers if p.seat_id]
        if chosen and (len(chosen) != len(req.passengers) or set(chosen) != set(order)):
            raise BadRequestError("Assign each passenger to exactly one of the reserved seats.", code="invalid_seat_assignment")
        sched, bus, op, route = self._schedule(sel["schedule_id"])
        passengers, genders = [], {}
        for i, p in enumerate(req.passengers):
            seat_id = p.seat_id or order[i]
            s = seats[seat_id]
            if s["ladies_only"] and p.gender != "F" and p.age >= 12:
                raise UnprocessableError(f"Seat {s['label']} is reserved for women. Choose another seat or passenger.", code="ladies_seat")
            u = unit_lines[seat_id]
            genders[seat_id] = p.gender
            passengers.append(PassengerDraft(
                full_name=p.full_name, age=p.age, gender=p.gender, passenger_type="CHILD" if p.age < 12 else "ADULT", seat_kind="BUS", seat_id=seat_id, seat_label=s["label"],
                preference=p.preference or s["deck"].title(), is_primary=i == 0,
                lines=[Line(label=u["label"], base=Decimal(str(u["base"])), tax=Decimal(str(u["tax"])), fee=Decimal(str(u["fee"])), passenger_type="ADULT")],
            ))
        trip = self.db.get(BusTrip, sel["trip_id"])
        dep, arr = datetime.fromisoformat(sel["departure_at"]), datetime.fromisoformat(sel["arrival_at"])
        board, drop = self.db.get(BusStation, sel["boarding_point_id"]), self.db.get(BusStation, sel["dropping_point_id"])
        draft = BookingDraft(
            category="BUS", summary=f"{op.name} {bus.name}: {route.source_city} to {route.destination_city}, {LAYOUT_NAMES[bus.layout]} on {sel['journey_date']}", travel_start=dep, travel_end=arr,
            contact_name=req.contact.name, contact_email=req.contact.email, contact_phone=req.contact.phone, passengers=passengers,
            detail_factories=[lambda bid: BusBooking(booking_id=bid, bus_id=bus.id, operator_id=op.id, schedule_id=sched.id, trip_id=trip.id, journey_date=date.fromisoformat(sel["journey_date"]),
                                                     boarding_point_id=board.id, dropping_point_id=drop.id, departure_at=dep, arrival_at=arr)],
        )
        booking = BookingService(self.db).create_from_draft(user, res, draft)
        for seat_id, gender in genders.items():  # recorded so the seat map can show who sits where (ladies-seat safety)
            self.db.execute(update(BusSeat).where(BusSeat.id == seat_id).values(booked_gender=gender))
        idem.finish(record, booking.id)
        self.db.commit()
        return booking

    def booking_details(self, booking_id: int) -> dict:
        bb = self.db.get(BusBooking, booking_id)
        bus, op = self.db.get(Bus, bb.bus_id), self.db.get(BusOperator, bb.operator_id)
        sched = self.db.get(BusSchedule, bb.schedule_id)
        route = self.db.get(BusRoute, sched.route_id)
        board, drop = self.db.get(BusStation, bb.boarding_point_id), self.db.get(BusStation, bb.dropping_point_id)
        pts = {(p.station_id, p.point_type): p for p in self.db.scalars(select(BusSchedulePoint).where(BusSchedulePoint.schedule_id == sched.id))}
        bt = bb.departure_at + timedelta(minutes=pts[(board.id, "BOARDING")].offset_minutes) if (board.id, "BOARDING") in pts else bb.departure_at
        dt = bb.departure_at + timedelta(minutes=pts[(drop.id, "DROPPING")].offset_minutes) if (drop.id, "DROPPING") in pts else bb.arrival_at
        return {
            "bus_id": bus.id, "schedule_id": sched.id, "bus_name": bus.name, "registration_number": bus.registration_number, "operator": op.name, "operator_id": op.id,
            "layout": bus.layout, "layout_name": LAYOUT_NAMES[bus.layout], "is_ac": bus.is_ac, "amenities": bus.amenities or [], "from_city": route.source_city, "to_city": route.destination_city,
            "journey_date": bb.journey_date.isoformat(), "departure_at": local(bb.departure_at).isoformat(), "arrival_at": local(bb.arrival_at).isoformat(),
            "boarding_point": {"id": board.id, "name": board.name, "landmark": board.landmark, "city": board.city, "time": local(bt).isoformat()},
            "dropping_point": {"id": drop.id, "name": drop.name, "landmark": drop.landmark, "city": drop.city, "time": local(dt).isoformat()},
            "distance_km": route.distance_km,
        }


class BusAdapter:
    category = Category.BUS

    def commit_inventory(self, db, booking, reservation) -> bool:
        return inventory.confirm_seats(db, BusSeat, reservation.id, expected=len([p for p in booking.passengers if p.status == "ACTIVE"]))

    def release_hold(self, db, reservation) -> None:
        inventory.release_held_seats(db, BusSeat, reservation.id)
        db.execute(update(BusSeat).where(BusSeat.reservation_id.is_(None), BusSeat.status == "AVAILABLE", BusSeat.booked_gender.is_not(None)).values(booked_gender=None))

    def free_cancelled(self, db, booking, passenger_ids, rooms) -> None:
        ids = [p.seat_id for p in booking.passengers if p.id in passenger_ids and p.seat_id]
        inventory.free_booked_seats(db, BusSeat, ids)  # also clears booked_gender

    def details(self, db, booking) -> dict:
        return BusService(db).booking_details(booking.id)

    def cancellation_context(self, db, booking, passenger_ids, rooms) -> CancellationContext:
        bb = db.get(BusBooking, booking.id)
        op = db.get(BusOperator, bb.operator_id)
        policy = db.get(CancellationPolicy, op.cancellation_policy_id) if op.cancellation_policy_id else db.scalar(select(CancellationPolicy).where(CancellationPolicy.category == "BUS", CancellationPolicy.is_default.is_(True)))
        return CancellationContext(policy=policy, hours_before=(booking.travel_start - utcnow()).total_seconds() / 3600, unit_count=len(passenger_ids), meta={"operator_id": op.id})

    def review_target(self, db, booking) -> tuple[str, int]:
        return "BUS_OPERATOR", db.get(BusBooking, booking.id).operator_id

    def owner_user_ids(self, db, booking) -> set[int]:
        owner = db.scalar(select(BusOperator.owner_user_id).join(BusBooking, BusBooking.operator_id == BusOperator.id).where(BusBooking.booking_id == booking.id))
        return {owner} if owner else set()

    def ticket_info(self, db, booking) -> dict:
        d = self.details(db, booking)
        return {"title": "E-TICKET - BUS (SIMULATED DEMO)", "rows": [
            ("Ticket no.", booking.booking_ref), ("Operator", d["operator"]), ("Bus", f"{d['bus_name']} ({d['layout_name']}{', AC' if d['is_ac'] else ''}) {d['registration_number']}"),
            ("Route", f"{d['from_city']} to {d['to_city']}"), ("Boarding", f"{d['boarding_point']['name']}, {d['boarding_point']['city']} at {d['boarding_point']['time'][11:16]}"),
            ("Dropping", f"{d['dropping_point']['name']}, {d['dropping_point']['city']} at {d['dropping_point']['time'][11:16]}"), ("Departure", d["departure_at"]), ("Arrival", d["arrival_at"])]}
