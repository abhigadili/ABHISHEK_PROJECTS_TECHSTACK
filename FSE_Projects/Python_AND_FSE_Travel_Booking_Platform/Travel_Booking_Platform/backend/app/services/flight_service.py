from __future__ import annotations

from datetime import date, datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import and_, func, or_, select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.core.config import settings
from app.core.exceptions import BadRequestError, InventoryUnavailableError, NotFoundError
from app.models.booking import Booking, FlightBooking, Reservation
from app.models.cancellation import CancellationPolicy
from app.models.enums import INVENTORY_SOURCE_SIMULATED, Category
from app.models.flight import Airline, Airport, Flight, FlightFare, FlightSchedule, FlightSeat
from app.models.user import User
from app.schemas.booking import LineOut
from app.schemas.flight import (
    AirlineOut, AirportOut, CabinAvailability, FareOption, FlightBookRequest, FlightDetail, FlightFaresResponse, FlightReserveRequest, FlightSearchResponse,
    FlightSearchResult, FlightSeatMap, SeatOut, SeatRow,
)
from app.services import inventory
from app.services.category import BookingDraft, CancellationContext, PassengerDraft
from app.services.idempotency_service import IdempotencyService
from app.services.pricing_service import Line, PricingService, Quote, ZERO, pct, q2
from app.services.reservation_service import ReservationService
from app.utils.booking_reference import flight_pnr, ticket_number
from app.utils.datetime_utils import local_today, running_days_labels, runs_on, utcnow

DISCLAIMER = "Flights, seats and fares are SIMULATED demonstration data. This platform has no connection to any airline or live reservation system."
CABIN_ORDER = {"ECONOMY": 0, "PREMIUM_ECONOMY": 1, "BUSINESS": 2}
AISLE_AFTER = {2: ["A"], 4: ["B"], 6: ["C"], 8: ["B", "F"], 9: ["C", "F"]}  # letters-per-row -> letters followed by an aisle (informational)
MAX_TRAVELLERS = 9


def airport_tz(a: Airport) -> ZoneInfo:
    return ZoneInfo(a.timezone)


def classify(age: int) -> str:
    return "INFANT" if age < 2 else "CHILD" if age < 12 else "ADULT"


def seat_geometry(letters: str) -> tuple[dict[str, str], list[str]]:
    """Seat type per letter (WINDOW/AISLE/MIDDLE) and the letters after which the aisle runs."""
    n = len(letters)
    types: dict[str, str] = {}
    gaps = {2: [0], 4: [1], 6: [2], 8: [1, 5], 9: [2, 5], 10: [2, 6]}.get(n, [n // 2 - 1])
    aisle_idx = set()
    for g in gaps:
        aisle_idx.update({g, g + 1})
    for i, ch in enumerate(letters):
        types[ch] = "WINDOW" if i in (0, n - 1) else "AISLE" if i in aisle_idx else "MIDDLE"
    return types, [letters[g] for g in gaps]


def generate_seats(flight: Flight, schedule_id: int) -> list[dict]:
    rows = []
    for cabin, layout in flight.cabin_layout.items():
        letters = layout["letters"]
        types, _ = seat_geometry(letters)
        start, count = layout.get("start_row", 1), layout["rows"]
        legroom_rows = {start, start + count // 2} if cabin != "BUSINESS" else set()
        for r in range(start, start + count):
            for ch in letters:
                extra = r in legroom_rows
                addon = Decimal("0") if cabin == "BUSINESS" else Decimal("600") if extra else Decimal("250") if types[ch] in ("WINDOW", "AISLE") and r < start + 6 else Decimal("0")
                rows.append({"schedule_id": schedule_id, "seat_number": f"{r}{ch}", "row_no": r, "cabin_class": cabin, "seat_type": types[ch], "extra_legroom": extra, "addon_price": addon, "status": "AVAILABLE"})
    return rows


def cabin_capacity(flight: Flight, cabin: str) -> int:
    layout = flight.cabin_layout.get(cabin)
    return layout["rows"] * len(layout["letters"]) if layout else 0


class FlightService:
    def __init__(self, db: Session):
        self.db = db
        self.pricing = PricingService(db)

    # ------------------------------------------------------------------ reference data
    def airports(self, q: str | None, limit: int = 20) -> list[Airport]:
        stmt = select(Airport).order_by(Airport.city, Airport.name).limit(limit)
        if q:
            like = f"%{q.strip()}%"
            stmt = stmt.where(or_(Airport.name.like(like), Airport.city.like(like), Airport.iata.like(like)))
        return list(self.db.scalars(stmt))

    def _airport(self, ref: str | int) -> Airport:
        stmt = select(Airport).where(Airport.id == ref) if isinstance(ref, int) else select(Airport).where(func.upper(Airport.iata) == str(ref).strip().upper())
        airport = self.db.scalar(stmt)
        if airport is None:
            raise NotFoundError(f"Airport '{ref}' was not found.", code="airport_not_found")
        return airport

    def _flight(self, flight_id: int) -> Flight:
        flight = self.db.scalar(select(Flight).where(Flight.id == flight_id, Flight.deleted_at.is_(None)))
        if flight is None:
            raise NotFoundError("Flight not found", code="flight_not_found")
        return flight

    @staticmethod
    def logo_url(airline: Airline) -> str | None:
        return f"{settings.public_api_url.rstrip('/')}/media/airlines/{airline.logo_filename}" if airline.logo_filename else None

    def airline_out(self, a: Airline) -> AirlineOut:
        return AirlineOut(id=a.id, code=a.code, name=a.name, logo_url=self.logo_url(a), brand_color=a.brand_color, avg_rating=float(a.avg_rating), rating_count=a.rating_count)

    @staticmethod
    def _check_date(flight_date: date) -> None:
        today = local_today()
        if flight_date < today:
            raise BadRequestError("Travel date cannot be in the past.", code="invalid_date")
        if flight_date > today + timedelta(days=settings.booking_window_days):
            raise BadRequestError(f"Bookings open only {settings.booking_window_days} days in advance.", code="invalid_date")

    @staticmethod
    def _times(flight: Flight, origin: Airport, dest: Airport, flight_date: date) -> tuple[datetime, datetime]:
        """(departure, arrival) as aware datetimes in each airport's local time."""
        dep = datetime.combine(flight_date, flight.departure_time, tzinfo=airport_tz(origin))
        arr = (dep + timedelta(minutes=flight.duration_minutes)).astimezone(airport_tz(dest))
        return dep, arr

    # ------------------------------------------------------------------ party validation
    @staticmethod
    def validate_party(adults: int, children: int, infants: int) -> None:
        if adults < 1:
            raise BadRequestError("At least one adult must travel.", code="invalid_party")
        if infants > adults:
            raise BadRequestError("Each infant must travel with an adult: infants cannot outnumber adults.", code="invalid_party")
        if adults + children + infants > MAX_TRAVELLERS:
            raise BadRequestError(f"A booking can carry at most {MAX_TRAVELLERS} travellers.", code="invalid_party")

    # ------------------------------------------------------------------ pricing helpers
    def _fares(self, flight_ids: list[int]) -> dict[int, list[FlightFare]]:
        out: dict[int, list[FlightFare]] = {}
        for f in self.db.scalars(select(FlightFare).where(FlightFare.flight_id.in_(flight_ids)).order_by(FlightFare.base_fare)):
            out.setdefault(f.flight_id, []).append(f)
        return out

    def _available_counts(self, schedule_ids: list[int]) -> dict[tuple[int, str], int]:
        if not schedule_ids:
            return {}
        now = utcnow()
        rows = self.db.execute(
            select(FlightSeat.schedule_id, FlightSeat.cabin_class, func.count()).where(
                FlightSeat.schedule_id.in_(schedule_ids), or_(FlightSeat.status == "AVAILABLE", and_(FlightSeat.status == "HELD", FlightSeat.held_until < now))
            ).group_by(FlightSeat.schedule_id, FlightSeat.cabin_class)
        ).all()
        return {(s, c): n for s, c, n in rows}

    def _cabins(self, flight: Flight, fares: list[FlightFare], flight_date: date, schedule: FlightSchedule | None, counts: dict, adults: int, children: int, infants: int,
                cabin: str | None = None) -> list[CabinAvailability]:
        days = (flight_date - local_today()).days
        out = []
        for cabin_class in sorted(flight.cabin_layout, key=lambda c: CABIN_ORDER.get(c, 9)):
            if cabin and cabin_class != cabin:
                continue
            total = cabin_capacity(flight, cabin_class)
            available = counts.get((schedule.id, cabin_class), 0) if schedule and schedule.seats_materialized else total
            occupancy = 1 - available / total if total else 1
            options = []
            for fare in [f for f in fares if f.cabin_class == cabin_class]:
                line = self.pricing.flight_fare(fare, "ADULT", days, occupancy)
                party = q2(line.total * adults + self.pricing.flight_fare(fare, "CHILD", days, occupancy).total * children + self.pricing.flight_fare(fare, "INFANT", days, occupancy).total * infants)
                options.append(FareOption(
                    fare_id=fare.id, fare_type=fare.fare_type, refundable=fare.refundable, cabin_baggage_kg=fare.cabin_baggage_kg, checkin_baggage_kg=fare.checkin_baggage_kg,
                    meal_included=fare.meal_included, change_fee=fare.change_fee, adult_fare=line.total, fare_breakdown=LineOut(**line.as_dict()), party_total=party,
                ))
            options.sort(key=lambda o: o.adult_fare)
            out.append(CabinAvailability(cabin_class=cabin_class, total_seats=total, available_seats=available,
                                         status="SOLD_OUT" if available == 0 else "FEW_SEATS" if available <= max(6, total // 10) else "AVAILABLE", fares=options))
        return out

    def _result(self, flight: Flight, airline: Airline, origin: Airport, dest: Airport, via: Airport | None, flight_date: date, cabins: list[CabinAvailability]) -> FlightSearchResult:
        dep, arr = self._times(flight, origin, dest, flight_date)
        prices = [o.adult_fare for c in cabins if c.available_seats > 0 for o in c.fares]
        return FlightSearchResult(
            flight_id=flight.id, flight_number=f"{airline.code} {flight.flight_number}", airline=self.airline_out(airline), origin=AirportOut.model_validate(origin),
            destination=AirportOut.model_validate(dest), via=AirportOut.model_validate(via) if via else None, stops=flight.stops, departure_at=dep, arrival_at=arr,
            duration_minutes=flight.duration_minutes, aircraft=flight.aircraft, flight_date=flight_date, cabins=cabins, cheapest_fare=min(prices) if prices else None,
        )

    # ------------------------------------------------------------------ search
    def search_leg(self, origin: Airport, dest: Airport, flight_date: date, cabin: str | None, adults: int, children: int, infants: int, stops: int | None = None,
                   airline: str | None = None, departure_after: str | None = None, departure_before: str | None = None, max_price: Decimal | None = None,
                   sort: str = "price", refundable_only: bool = False) -> list[FlightSearchResult]:
        rows = self.db.execute(
            select(Flight, Airline).join(Airline, Airline.id == Flight.airline_id)
            .where(Flight.origin_id == origin.id, Flight.destination_id == dest.id, Flight.is_active.is_(True), Flight.deleted_at.is_(None), Airline.is_active.is_(True))
        ).all()
        rows = [(f, a) for f, a in rows if runs_on(f.running_days, flight_date)]
        if airline:
            wanted = {x.strip().upper() for x in airline.split(",")}
            rows = [(f, a) for f, a in rows if a.code in wanted]
        if stops is not None:
            rows = [(f, a) for f, a in rows if (f.stops == 0 if stops == 0 else f.stops >= stops if stops >= 2 else f.stops <= 1)]
        if cabin:
            rows = [(f, a) for f, a in rows if cabin in f.cabin_layout]
        if not rows:
            return []
        flight_ids = [f.id for f, _ in rows]
        fares = self._fares(flight_ids)
        schedules = {s.flight_id: s for s in self.db.scalars(select(FlightSchedule).where(FlightSchedule.flight_id.in_(flight_ids), FlightSchedule.flight_date == flight_date))}
        counts = self._available_counts([s.id for s in schedules.values() if s.seats_materialized])
        airports = {a.id: a for a in self.db.scalars(select(Airport).where(Airport.id.in_({x for f, _ in rows for x in (f.via_airport_id,) if x})))}
        results = []
        for flight, al in rows:
            sched = schedules.get(flight.id)
            if sched and sched.status == "CANCELLED":
                continue
            dep, _ = self._times(flight, origin, dest, flight_date)
            if dep <= utcnow() + timedelta(hours=2):
                continue  # check-in closes 2 hours before departure
            local_dep = dep.strftime("%H:%M")
            if (departure_after and local_dep < departure_after) or (departure_before and local_dep > departure_before):
                continue
            cabins = self._cabins(flight, fares.get(flight.id, []), flight_date, sched, counts, adults, children, infants, cabin)
            if refundable_only:
                for c in cabins:
                    c.fares = [o for o in c.fares if o.refundable]
            cabins = [c for c in cabins if c.fares]
            if not cabins or all(c.available_seats < adults + children for c in cabins):
                continue
            result = self._result(flight, al, origin, dest, airports.get(flight.via_airport_id), flight_date, cabins)
            if max_price is not None and (result.cheapest_fare is None or result.cheapest_fare > max_price):
                continue
            results.append(result)
        keys = {"price": lambda r: r.cheapest_fare or Decimal("99999999"), "departure": lambda r: r.departure_at.astimezone(), "arrival": lambda r: r.arrival_at.astimezone(), "duration": lambda r: r.duration_minutes}
        results.sort(key=keys.get(sort, keys["price"]))
        return results

    def search(self, from_ref: str, to_ref: str, flight_date: date, return_date: date | None, cabin: str | None, adults: int, children: int, infants: int, **filters) -> FlightSearchResponse:
        origin, dest = self._airport(from_ref), self._airport(to_ref)
        if origin.id == dest.id:
            raise BadRequestError("Origin and destination must be different.", code="invalid_route")
        self.validate_party(adults, children, infants)
        self._check_date(flight_date)
        if return_date:
            self._check_date(return_date)
            if return_date < flight_date:
                raise BadRequestError("Return date cannot be before the departure date.", code="invalid_date")
        onward = self.search_leg(origin, dest, flight_date, cabin, adults, children, infants, **filters)
        back = self.search_leg(dest, origin, return_date, cabin, adults, children, infants, **filters) if return_date else []
        return FlightSearchResponse(trip_type="ROUND_TRIP" if return_date else "ONE_WAY", count=len(onward), results=onward, return_count=len(back), return_results=back,
                                    inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    # ------------------------------------------------------------------ details, fares, schedule
    def details(self, flight_id: int) -> FlightDetail:
        f = self._flight(flight_id)
        airline, origin, dest = self.db.get(Airline, f.airline_id), self.db.get(Airport, f.origin_id), self.db.get(Airport, f.destination_id)
        via = self.db.get(Airport, f.via_airport_id) if f.via_airport_id else None
        return FlightDetail(
            id=f.id, flight_number=f"{airline.code} {f.flight_number}", airline=self.airline_out(airline), origin=AirportOut.model_validate(origin), destination=AirportOut.model_validate(dest),
            via=AirportOut.model_validate(via) if via else None, stops=f.stops, departure_time=f.departure_time.strftime("%H:%M"), duration_minutes=f.duration_minutes, aircraft=f.aircraft,
            running_days=running_days_labels(f.running_days), cabins=sorted(f.cabin_layout, key=lambda c: CABIN_ORDER.get(c, 9)), inventory_source=INVENTORY_SOURCE_SIMULATED,
        )

    def ensure_schedule(self, flight: Flight, flight_date: date) -> FlightSchedule:
        """Gets or creates the dated schedule and its seat inventory (race safe: row lock + INSERT IGNORE)."""
        self.db.execute(mysql_insert(FlightSchedule).values(flight_id=flight.id, flight_date=flight_date, status="SCHEDULED", seats_materialized=False).prefix_with("IGNORE"))
        sched = self.db.scalar(select(FlightSchedule).where(FlightSchedule.flight_id == flight.id, FlightSchedule.flight_date == flight_date).with_for_update())
        if not sched.seats_materialized:
            self.db.execute(mysql_insert(FlightSeat).prefix_with("IGNORE"), generate_seats(flight, sched.id))
            sched.seats_materialized = True
        self.db.commit()
        return sched

    def _checked_schedule(self, flight: Flight, flight_date: date) -> FlightSchedule:
        self._check_date(flight_date)
        if not runs_on(flight.running_days, flight_date):
            raise BadRequestError("This flight does not operate on the selected date.", code="flight_not_operating")
        sched = self.ensure_schedule(flight, flight_date)
        if sched.status == "CANCELLED":
            raise BadRequestError("This flight has been cancelled by the airline.", code="flight_cancelled")
        return sched

    def fares(self, flight_id: int, flight_date: date, cabin: str | None, adults: int, children: int, infants: int) -> FlightFaresResponse:
        flight = self._flight(flight_id)
        self.validate_party(adults, children, infants)
        sched = self._checked_schedule(flight, flight_date)
        origin, dest = self.db.get(Airport, flight.origin_id), self.db.get(Airport, flight.destination_id)
        via = self.db.get(Airport, flight.via_airport_id) if flight.via_airport_id else None
        cabins = self._cabins(flight, self._fares([flight.id]).get(flight.id, []), flight_date, sched, self._available_counts([sched.id]), adults, children, infants, cabin)
        return FlightFaresResponse(flight=self._result(flight, self.db.get(Airline, flight.airline_id), origin, dest, via, flight_date, cabins), inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def seat_map(self, flight_id: int, flight_date: date, cabin: str) -> FlightSeatMap:
        flight = self._flight(flight_id)
        if cabin not in flight.cabin_layout:
            raise NotFoundError("This cabin is not available on the flight.", code="cabin_not_found")
        sched = self._checked_schedule(flight, flight_date)
        letters = flight.cabin_layout[cabin]["letters"]
        now = utcnow()
        by_row: dict[int, list[SeatOut]] = {}
        for s in self.db.scalars(select(FlightSeat).where(FlightSeat.schedule_id == sched.id, FlightSeat.cabin_class == cabin).order_by(FlightSeat.row_no, FlightSeat.seat_number)):
            status = "AVAILABLE" if s.status == "AVAILABLE" or (s.status == "HELD" and s.held_until and s.held_until < now) else ("BOOKED" if s.status == "BOOKED" else "HELD")
            by_row.setdefault(s.row_no, []).append(SeatOut(id=s.id, seat_number=s.seat_number, row_no=s.row_no, letter=s.seat_number[len(str(s.row_no)):], seat_type=s.seat_type,
                                                         extra_legroom=s.extra_legroom, addon_price=s.addon_price, status=status))
        for seats in by_row.values():
            seats.sort(key=lambda x: letters.index(x.letter))
        return FlightSeatMap(flight_id=flight.id, flight_date=flight_date, cabin_class=cabin, letters=list(letters), aisle_after=seat_geometry(letters)[1],
                             rows=[SeatRow(row_no=r, seats=s) for r, s in sorted(by_row.items())], inventory_source=INVENTORY_SOURCE_SIMULATED)

    # ------------------------------------------------------------------ reserve
    def reserve(self, user: User, req: FlightReserveRequest):
        return inventory.with_deadlock_retry(self.db, lambda: self._reserve_once(user, req))

    def _reserve_once(self, user: User, req: FlightReserveRequest):
        self.validate_party(req.adults, req.children, req.infants)
        flight = self._flight(req.flight_id)
        if req.cabin_class not in flight.cabin_layout:
            raise NotFoundError("This cabin is not available on the flight.", code="cabin_not_found")
        fare = self.db.scalar(select(FlightFare).where(FlightFare.flight_id == flight.id, FlightFare.cabin_class == req.cabin_class, FlightFare.fare_type == req.fare_type))
        if fare is None:
            raise NotFoundError("This fare is not offered on the flight.", code="fare_not_found")
        origin, dest = self.db.get(Airport, flight.origin_id), self.db.get(Airport, flight.destination_id)
        dep, arr = self._times(flight, origin, dest, req.flight_date)
        if dep <= utcnow() + timedelta(hours=2):
            raise BadRequestError("Booking for this flight has closed (check-in closes 2 hours before departure).", code="booking_closed")
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "flight.reserve", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return ReservationService(self.db).out(ReservationService(self.db).get_owned(user.id, existing))
        sched = self._checked_schedule(flight, req.flight_date)
        seats_needed = req.adults + req.children
        total = cabin_capacity(flight, req.cabin_class)
        available = self._available_counts([sched.id]).get((sched.id, req.cabin_class), 0)
        days = (req.flight_date - local_today()).days
        occupancy = 1 - available / total if total else 1  # the price is frozen at reservation time
        lines = [self.pricing.flight_fare(fare, "ADULT", days, occupancy) for _ in range(req.adults)] + \
                [self.pricing.flight_fare(fare, "CHILD", days, occupancy) for _ in range(req.children)] + \
                [self.pricing.flight_fare(fare, "INFANT", days, occupancy) for _ in range(req.infants)]
        # seat selection: explicit seats, or the cheapest free seats (adjacent when possible)
        picked = self._pick_seats(sched, req, seats_needed)
        addon_lines = [Line(label=f"Seat {s.seat_number} selection", base=s.addon_price, tax=pct(s.addon_price, 5), kind="SEAT") for s in picked if s.addon_price > 0]
        quote = Quote("FLIGHT", lines + addon_lines, meta={"flight": f"{self.db.get(Airline, flight.airline_id).code} {flight.flight_number}", "cabin": req.cabin_class, "fare_type": req.fare_type})
        res = ReservationService(self.db).create(user.id, "FLIGHT", quote, {})
        if not inventory.hold_seats(self.db, FlightSeat, [s.id for s in picked], res.id, res.expires_at):
            self.db.rollback()
            raise InventoryUnavailableError("One or more selected seats were just taken by another customer. Please choose again.", code="seat_unavailable")
        res.quote["selection"] = {
            "flight_id": flight.id, "schedule_id": sched.id, "fare_id": fare.id, "flight_date": req.flight_date.isoformat(), "cabin_class": req.cabin_class, "fare_type": req.fare_type,
            "adults": req.adults, "children": req.children, "infants": req.infants, "trip_leg": req.trip_leg, "departure_at": dep.isoformat(), "arrival_at": arr.isoformat(),
            "seats": [{"id": s.id, "label": s.seat_number, "seat_type": s.seat_type, "addon_price": float(s.addon_price)} for s in picked],
            "fare_lines": {t: l.as_dict() for t, l in (("ADULT", lines[0]), ("CHILD", self.pricing.flight_fare(fare, "CHILD", days, occupancy)), ("INFANT", self.pricing.flight_fare(fare, "INFANT", days, occupancy)))},
        }
        flag_modified(res, "quote")
        idem.finish(record, res.id)
        self.db.commit()
        return ReservationService(self.db).out(res)

    def _pick_seats(self, sched: FlightSchedule, req: FlightReserveRequest, need: int) -> list[FlightSeat]:
        now = utcnow()
        free = or_(FlightSeat.status == "AVAILABLE", and_(FlightSeat.status == "HELD", FlightSeat.held_until < now))
        if req.seat_ids:
            seats = list(self.db.scalars(select(FlightSeat).where(FlightSeat.id.in_(req.seat_ids), FlightSeat.schedule_id == sched.id, FlightSeat.cabin_class == req.cabin_class, free)))
            if len(seats) != len(set(req.seat_ids)):
                raise InventoryUnavailableError("One or more selected seats are unavailable. Please choose again.", code="seat_unavailable")
            order = {sid: i for i, sid in enumerate(req.seat_ids)}
            return sorted(seats, key=lambda s: order[s.id])
        available = list(self.db.scalars(select(FlightSeat).where(FlightSeat.schedule_id == sched.id, FlightSeat.cabin_class == req.cabin_class, free, FlightSeat.addon_price == 0)
                                         .order_by(FlightSeat.row_no, FlightSeat.seat_number).limit(400)))
        if len(available) < need:  # free seats ran out: fall back to paid seats rather than failing
            available = list(self.db.scalars(select(FlightSeat).where(FlightSeat.schedule_id == sched.id, FlightSeat.cabin_class == req.cabin_class, free)
                                             .order_by(FlightSeat.addon_price, FlightSeat.row_no, FlightSeat.seat_number).limit(400)))
        if len(available) < need:
            self.db.rollback()
            raise InventoryUnavailableError(f"Only {len(available)} seat(s) are available in this cabin.", code="seat_unavailable", extra={"available": len(available)})
        by_row: dict[int, list[FlightSeat]] = {}
        for s in available:
            by_row.setdefault(s.row_no, []).append(s)
        for row in sorted(by_row):  # keep the party together in one row when possible
            if len(by_row[row]) >= need:
                return by_row[row][:need]
        return available[:need]

    # ------------------------------------------------------------------ book
    def book(self, user: User, req: FlightBookRequest) -> Booking:
        from app.services.booking_service import BookingService

        rs = ReservationService(self.db)
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "flight.book", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return self.db.get(Booking, existing)
        res = rs.get_owned(user.id, req.reservation_id, for_update=True)
        if res.category != "FLIGHT":
            raise BadRequestError("This reservation is not a flight reservation.", code="wrong_category")
        rs.ensure_active(res)
        sel = res.quote["selection"]
        pax = sorted(((classify(p.age), i, p) for i, p in enumerate(req.passengers)), key=lambda t: ({"ADULT": 0, "CHILD": 1, "INFANT": 2}[t[0]], t[1]))
        counts = {t: sum(1 for x in pax if x[0] == t) for t in ("ADULT", "CHILD", "INFANT")}
        if (counts["ADULT"], counts["CHILD"], counts["INFANT"]) != (sel["adults"], sel["children"], sel["infants"]):
            raise BadRequestError(f"This reservation is for {sel['adults']} adult(s), {sel['children']} child(ren) and {sel['infants']} infant(s) (by age: infant under 2, child 2-11, adult 12+).", code="passenger_count_mismatch")
        self.validate_party(counts["ADULT"], counts["CHILD"], counts["INFANT"])
        flight = self._flight(sel["flight_id"])
        airline = self.db.get(Airline, flight.airline_id)
        fare = self.db.get(FlightFare, sel["fare_id"])
        seats = {s["id"]: s for s in sel["seats"]}
        seated = [t for t in pax if t[0] != "INFANT"]
        chosen = [t[2].seat_id for t in seated if t[2].seat_id]
        if chosen and (len(chosen) != len(seated) or set(chosen) != set(seats)):
            raise BadRequestError("Assign each adult and child to exactly one of the reserved seats.", code="invalid_seat_assignment")
        free_seat_ids = [s["id"] for s in sel["seats"]]
        mult_lines = sel["fare_lines"]
        drafts: list[PassengerDraft] = []
        for ptype, original_index, p in pax:
            seat = None
            if ptype != "INFANT":
                if p.seat_id:
                    seat_id = p.seat_id
                    free_seat_ids.remove(seat_id)
                else:
                    seat_id = free_seat_ids.pop(0)
                seat = seats[seat_id]
            fl = mult_lines[ptype]
            lines = [Line(label=fl["label"], base=Decimal(str(fl["base"])), tax=Decimal(str(fl["tax"])), fee=Decimal(str(fl["fee"])), passenger_type=ptype)]
            if seat and seat["addon_price"] > 0:
                addon = Decimal(str(seat["addon_price"]))
                lines.append(Line(label=f"Seat {seat['label']} selection", base=addon, tax=pct(addon, 5), kind="SEAT", passenger_type=ptype))
            if p.extra_baggage_kg:
                if ptype == "INFANT":
                    raise BadRequestError("Infants cannot carry extra baggage.", code="invalid_extras")
                price = self.pricing.extra_baggage_price(p.extra_baggage_kg)
                lines.append(Line(label=f"Extra baggage {p.extra_baggage_kg} kg", base=price, tax=pct(price, 5), kind="BAGGAGE", passenger_type=ptype))
            meal = p.meal_preference
            if meal and meal != "NONE" and not fare.meal_included and ptype != "INFANT":
                price = self.pricing.paid_meal_price(meal)
                lines.append(Line(label=f"In-flight meal ({meal.replace('_', ' ').title()})", base=price, tax=pct(price, 5), kind="MEAL", passenger_type=ptype))
            drafts.append((original_index, PassengerDraft(
                full_name=p.full_name, age=p.age, gender=p.gender, passenger_type=ptype, seat_kind="FLIGHT" if seat else None, seat_id=seat_id if seat else None,
                seat_label=seat["label"] if seat else "Lap infant", preference=p.preference, meal_preference=meal or ("INCLUDED" if fare.meal_included else None),
                extra_baggage_kg=p.extra_baggage_kg, is_primary=False, ticket_number=ticket_number(airline.code), lines=lines,
            )))
        drafts.sort(key=lambda t: t[0])
        passengers = [d for _, d in drafts]
        passengers[0].is_primary = True
        origin, dest = self.db.get(Airport, flight.origin_id), self.db.get(Airport, flight.destination_id)
        dep, arr = datetime.fromisoformat(sel["departure_at"]), datetime.fromisoformat(sel["arrival_at"])
        pnr = flight_pnr()
        draft = BookingDraft(
            category="FLIGHT", summary=f"{airline.code} {flight.flight_number}: {origin.iata} to {dest.iata}, {sel['cabin_class'].replace('_', ' ').title()} on {sel['flight_date']}",
            travel_start=dep, travel_end=arr, contact_name=req.contact.name, contact_email=req.contact.email, contact_phone=req.contact.phone, passengers=passengers,
            detail_factories=[lambda bid: FlightBooking(booking_id=bid, flight_id=flight.id, airline_id=airline.id, schedule_id=sel["schedule_id"], fare_id=fare.id,
                                                        flight_date=date.fromisoformat(sel["flight_date"]), cabin_class=sel["cabin_class"], trip_leg=sel["trip_leg"], pnr=pnr,
                                                        adults=counts["ADULT"], children=counts["CHILD"], infants=counts["INFANT"], departure_at=dep, arrival_at=arr)],
        )
        booking = BookingService(self.db).create_from_draft(user, res, draft)
        idem.finish(record, booking.id)
        self.db.commit()
        return booking

    def booking_details(self, booking_id: int) -> dict:
        fb = self.db.get(FlightBooking, booking_id)
        flight = self.db.get(Flight, fb.flight_id)
        airline, fare = self.db.get(Airline, fb.airline_id), self.db.get(FlightFare, fb.fare_id)
        origin, dest = self.db.get(Airport, flight.origin_id), self.db.get(Airport, flight.destination_id)
        return {
            "flight_id": flight.id, "flight_number": f"{airline.code} {flight.flight_number}", "airline": self.airline_out(airline).model_dump(), "origin": AirportOut.model_validate(origin).model_dump(),
            "destination": AirportOut.model_validate(dest).model_dump(), "stops": flight.stops, "aircraft": flight.aircraft, "flight_date": fb.flight_date.isoformat(), "cabin_class": fb.cabin_class,
            "fare_type": fare.fare_type, "refundable": fare.refundable, "cabin_baggage_kg": fare.cabin_baggage_kg, "checkin_baggage_kg": fare.checkin_baggage_kg, "meal_included": fare.meal_included,
            "trip_leg": fb.trip_leg, "pnr": fb.pnr, "adults": fb.adults, "children": fb.children, "infants": fb.infants,
            "departure_at": fb.departure_at.astimezone(airport_tz(origin)).isoformat(), "arrival_at": fb.arrival_at.astimezone(airport_tz(dest)).isoformat(), "duration_minutes": flight.duration_minutes,
        }


class FlightAdapter:
    category = Category.FLIGHT

    def commit_inventory(self, db, booking, reservation) -> bool:
        seated = len([p for p in booking.passengers if p.status == "ACTIVE" and p.seat_id])
        return inventory.confirm_seats(db, FlightSeat, reservation.id, expected=seated)

    def release_hold(self, db, reservation) -> None:
        inventory.release_held_seats(db, FlightSeat, reservation.id)

    def free_cancelled(self, db, booking, passenger_ids, rooms) -> None:
        inventory.free_booked_seats(db, FlightSeat, [p.seat_id for p in booking.passengers if p.id in passenger_ids and p.seat_id])

    def details(self, db, booking) -> dict:
        return FlightService(db).booking_details(booking.id)

    def cancellation_context(self, db, booking, passenger_ids, rooms) -> CancellationContext:
        fb = db.get(FlightBooking, booking.id)
        fare = db.get(FlightFare, fb.fare_id)
        policy = db.get(CancellationPolicy, fare.cancellation_policy_id) if fare.cancellation_policy_id else db.scalar(
            select(CancellationPolicy).where(CancellationPolicy.category == "FLIGHT", CancellationPolicy.is_default.is_(True)))
        return CancellationContext(policy=policy, hours_before=(booking.travel_start - utcnow()).total_seconds() / 3600, unit_count=len(passenger_ids),
                                   meta={"fare_type": fare.fare_type, "refundable": fare.refundable})

    def review_target(self, db, booking) -> tuple[str, int]:
        return "AIRLINE", db.get(FlightBooking, booking.id).airline_id

    def owner_user_ids(self, db, booking) -> set[int]:
        owner = db.get(Airline, db.get(FlightBooking, booking.id).airline_id).owner_user_id
        return {owner} if owner else set()

    def ticket_info(self, db, booking) -> dict:
        d = self.details(db, booking)
        o, t = d["origin"], d["destination"]
        return {"title": "E-TICKET - FLIGHT (SIMULATED DEMO)", "rows": [
            ("PNR", d["pnr"]), ("Booking reference", booking.booking_ref), ("Flight", f"{d['flight_number']} ({d['aircraft']})"), ("Cabin / Fare", f"{d['cabin_class'].replace('_', ' ').title()} / {d['fare_type'].title()}"),
            ("From", f"{o['city']} - {o['name']} ({o['iata']})"), ("To", f"{t['city']} - {t['name']} ({t['iata']})"), ("Departure", d["departure_at"]), ("Arrival", d["arrival_at"]),
            ("Baggage", f"Cabin {d['cabin_baggage_kg']} kg, check-in {d['checkin_baggage_kg']} kg"), ("Meal", "Included" if d["meal_included"] else "Buy on board / pre-book")]}
