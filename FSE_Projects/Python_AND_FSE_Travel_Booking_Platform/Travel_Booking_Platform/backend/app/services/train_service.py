from __future__ import annotations

from collections import defaultdict
from dataclasses import replace
from decimal import Decimal
from datetime import date, datetime, timedelta

from sqlalchemy import and_, func, or_, select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import BadRequestError, InventoryUnavailableError, NotFoundError, UnprocessableError
from app.models.booking import Booking, Reservation, TrainBooking
from app.models.cancellation import CancellationPolicy
from app.models.enums import INVENTORY_SOURCE_SIMULATED, Category
from app.models.train import Train, TrainClass, TrainRun, TrainSeat, TrainStation, TrainStop
from app.models.user import User
from app.schemas.booking import LineOut
from app.schemas.train import (
    CoachOut, SeatOut, StationOut, TrainAvailabilityResponse, TrainBookRequest, TrainClassAvailability, TrainClassOut, TrainDetail,
    TrainReserveRequest, TrainSearchResponse, TrainSearchResult, TrainStopOut,
)
from app.services import inventory
from app.services.category import BookingDraft, CancellationContext, PassengerDraft
from app.services.idempotency_service import IdempotencyService
from app.services.pricing_service import PricingService, Quote
from app.services.reservation_service import ReservationService
from app.utils.datetime_utils import combine_local, local_today, running_days_labels, runs_on, utcnow

DISCLAIMER = "Seat availability and fares are SIMULATED demonstration data. This platform has no connection to live railway inventory."
CLASS_NAMES = {"SL": "Sleeper", "3A": "AC 3 Tier", "3E": "AC 3 Economy", "2A": "AC 2 Tier", "1A": "First AC", "CC": "AC Chair Car", "2S": "Second Sitting"}
COACH_PREFIX = {"SL": "S", "3A": "B", "3E": "M", "2A": "A", "1A": "H", "CC": "C", "2S": "D"}
BERTH_PATTERN = {
    "SL": ["LB", "MB", "UB", "LB", "MB", "UB", "SL", "SU"], "3A": ["LB", "MB", "UB", "LB", "MB", "UB", "SL", "SU"], "3E": ["LB", "MB", "UB", "LB", "MB", "UB", "SL", "SU"],
    "2A": ["LB", "UB", "LB", "UB", "SL", "SU"], "1A": ["LB", "UB"], "CC": ["WS", "MS", "AS", "AS", "WS"], "2S": ["WS", "MS", "AS", "AS", "MS", "WS"],
}
PREFERENCE_TO_BERTH = {"LOWER": ["LB"], "MIDDLE": ["MB"], "UPPER": ["UB"], "SIDE_LOWER": ["SL"], "SIDE_UPPER": ["SU"], "WINDOW": ["WS"], "AISLE": ["AS"]}
BERTH_NAMES = {"LB": "Lower", "MB": "Middle", "UB": "Upper", "SL": "Side Lower", "SU": "Side Upper", "WS": "Window", "MS": "Middle", "AS": "Aisle"}
MIN_AGE, MAX_PAX = 5, 6


def local(dt: datetime) -> datetime:
    return dt.astimezone(settings.tz)


def station_out(s: TrainStation) -> StationOut:
    return StationOut.model_validate(s)


def seat_label(seat: TrainSeat) -> str:
    return f"{seat.coach}-{seat.seat_number} {seat.berth_type}"


def generate_seats(cls: TrainClass, run_id: int) -> list[dict]:
    pattern = BERTH_PATTERN[cls.class_code]
    rows = []
    for coach_no in range(1, cls.coaches + 1):
        coach = f"{COACH_PREFIX[cls.class_code]}{coach_no}"
        for n in range(1, cls.seats_per_coach + 1):
            rows.append({"run_id": run_id, "class_code": cls.class_code, "coach": coach, "seat_number": n, "berth_type": pattern[(n - 1) % len(pattern)], "status": "AVAILABLE"})
    return rows


class TrainService:
    def __init__(self, db: Session):
        self.db = db
        self.pricing = PricingService(db)

    # ------------------------------------------------------------------ reference data
    def stations(self, q: str | None, limit: int = 20) -> list[TrainStation]:
        stmt = select(TrainStation).order_by(TrainStation.city, TrainStation.name).limit(limit)
        if q:
            like = f"%{q.strip()}%"
            stmt = stmt.where(or_(TrainStation.name.like(like), TrainStation.city.like(like), TrainStation.code.like(like)))
        return list(self.db.scalars(stmt))

    def _station(self, ref: str | int) -> TrainStation:
        stmt = select(TrainStation).where(TrainStation.id == ref) if isinstance(ref, int) else select(TrainStation).where(func.upper(TrainStation.code) == str(ref).upper())
        station = self.db.scalar(stmt)
        if station is None:
            raise NotFoundError(f"Station '{ref}' was not found.", code="station_not_found")
        return station

    # ------------------------------------------------------------------ search
    def search(self, from_ref: str, to_ref: str, journey_date: date, class_code: str | None = None, passengers: int = 1, quota: str = "GENERAL",
               sort: str = "departure", train_type: str | None = None, departure_after: str | None = None, departure_before: str | None = None,
               available_only: bool = False) -> TrainSearchResponse:
        origin, dest = self._station(from_ref), self._station(to_ref)
        if origin.id == dest.id:
            raise BadRequestError("From and To stations must be different.", code="invalid_route")
        self._check_date(journey_date)
        s1, s2 = TrainStop.__table__.alias("s1"), TrainStop.__table__.alias("s2")
        rows = self.db.execute(
            select(Train, s1.c.sequence, s2.c.sequence).join(s1, s1.c.train_id == Train.id).join(s2, s2.c.train_id == Train.id)
            .where(s1.c.station_id == origin.id, s2.c.station_id == dest.id, s1.c.sequence < s2.c.sequence, Train.is_active.is_(True), Train.deleted_at.is_(None))
        ).all()
        candidates = []
        for train, seq1, seq2 in rows:
            stops = {st.sequence: st for st in self.db.scalars(select(TrainStop).where(TrainStop.train_id == train.id, TrainStop.sequence.in_([seq1, seq2])))}
            run_date = self._run_date(train, stops[seq1], journey_date)
            if runs_on(train.running_days, run_date):
                candidates.append((train, stops[seq1], stops[seq2], run_date))
        runs = self._runs_for(candidates)
        counts = self._availability_counts([r.id for r in runs.values() if r.seats_materialized])
        results = []
        for train, st1, st2, run_date in candidates:
            dep = combine_local(run_date, train.departure_time, plus_minutes=st1.departure_offset_min or 0)
            arr = combine_local(run_date, train.departure_time, plus_minutes=st2.arrival_offset_min or 0)
            if dep <= utcnow():
                continue
            if train_type and train.train_type != train_type:
                continue
            dep_local = local(dep).strftime("%H:%M")
            if (departure_after and dep_local < departure_after) or (departure_before and dep_local > departure_before):
                continue
            classes = self._classes_availability(train, run_date, st2.distance_km - st1.distance_km, quota, runs.get((train.id, run_date)), counts)
            if class_code:
                classes = [c for c in classes if c.class_code == class_code.upper()]
                if not classes:
                    continue
            if available_only and not any(c.available_seats >= passengers for c in classes):
                continue
            results.append(TrainSearchResult(
                train_id=train.id, number=train.number, name=train.name, train_type=train.train_type, from_station=station_out(origin), to_station=station_out(dest),
                departure_at=local(dep), arrival_at=local(arr), duration_minutes=int((arr - dep).total_seconds() // 60), distance_km=st2.distance_km - st1.distance_km,
                running_days=running_days_labels(train.running_days), pantry_available=train.pantry_available, avg_rating=float(train.avg_rating), rating_count=train.rating_count,
                classes=classes, run_date=run_date,
            ))
        keys = {"departure": lambda r: r.departure_at, "arrival": lambda r: r.arrival_at, "duration": lambda r: r.duration_minutes,
                "price": lambda r: min((float(c.fare) for c in r.classes), default=0)}
        results.sort(key=keys.get(sort, keys["departure"]))
        return TrainSearchResponse(journey_date=journey_date, count=len(results), results=results, inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def _check_date(self, journey_date: date) -> None:
        today = local_today()
        if journey_date < today:
            raise BadRequestError("Journey date cannot be in the past.", code="invalid_date")
        if journey_date > today + timedelta(days=settings.booking_window_days):
            raise BadRequestError(f"Bookings open only {settings.booking_window_days} days in advance.", code="invalid_date")

    @staticmethod
    def _run_date(train: Train, from_stop: TrainStop, journey_date: date) -> date:
        minutes = train.departure_time.hour * 60 + train.departure_time.minute + (from_stop.departure_offset_min or 0)
        return journey_date - timedelta(days=minutes // 1440)

    def _runs_for(self, candidates) -> dict[tuple[int, date], TrainRun]:
        if not candidates:
            return {}
        cond = or_(*[and_(TrainRun.train_id == t.id, TrainRun.run_date == d) for t, _, _, d in candidates])
        return {(r.train_id, r.run_date): r for r in self.db.scalars(select(TrainRun).where(cond))}

    def _availability_counts(self, run_ids: list[int]) -> dict[tuple[int, str], int]:
        if not run_ids:
            return {}
        now = utcnow()
        rows = self.db.execute(
            select(TrainSeat.run_id, TrainSeat.class_code, func.count()).where(
                TrainSeat.run_id.in_(run_ids), or_(TrainSeat.status == "AVAILABLE", and_(TrainSeat.status == "HELD", TrainSeat.held_until < now))
            ).group_by(TrainSeat.run_id, TrainSeat.class_code)
        ).all()
        return {(r, c): n for r, c, n in rows}

    def _classes_availability(self, train: Train, run_date: date, distance: int, quota: str, run: TrainRun | None, counts: dict) -> list[TrainClassAvailability]:
        out = []
        for cls in self.db.scalars(select(TrainClass).where(TrainClass.train_id == train.id).order_by(TrainClass.base_fare)):
            total = cls.coaches * cls.seats_per_coach
            available = counts.get((run.id, cls.class_code), 0) if run and run.seats_materialized else total
            line = self.pricing.train_fare(cls, distance, quota)
            out.append(TrainClassAvailability(
                class_code=cls.class_code, class_name=CLASS_NAMES.get(cls.class_code, cls.class_code), is_ac=cls.is_ac, total_seats=total, available_seats=available,
                status="SOLD_OUT" if available == 0 else "FEW_SEATS" if available <= max(10, total // 10) else "AVAILABLE", fare=line.total,
                fare_breakdown=LineOut(**line.as_dict()),
            ))
        return out

    # ------------------------------------------------------------------ details + schedule
    def _train(self, train_id: int) -> Train:
        train = self.db.scalar(select(Train).where(Train.id == train_id, Train.deleted_at.is_(None)))
        if train is None:
            raise NotFoundError("Train not found", code="train_not_found")
        return train

    def stops(self, train: Train) -> list[TrainStopOut]:
        out, prev_dep = [], 0
        stations = {s.id: s for s in self.db.scalars(select(TrainStation))}
        for st in self.db.scalars(select(TrainStop).where(TrainStop.train_id == train.id).order_by(TrainStop.sequence)):
            base = train.departure_time.hour * 60 + train.departure_time.minute
            arr = None if st.arrival_offset_min is None else base + st.arrival_offset_min
            dep = None if st.departure_offset_min is None else base + st.departure_offset_min
            ref = dep if dep is not None else arr
            fmt = lambda m: None if m is None else f"{(m % 1440) // 60:02d}:{m % 1440 % 60:02d}"  # noqa: E731
            halt = (st.departure_offset_min - st.arrival_offset_min) if st.arrival_offset_min is not None and st.departure_offset_min is not None else 0
            out.append(TrainStopOut(sequence=st.sequence, station=station_out(stations[st.station_id]), arrival_time=fmt(arr), departure_time=fmt(dep), day=(ref or 0) // 1440 + 1,
                                    halt_minutes=halt, distance_km=st.distance_km))
        return out

    def details(self, train_id: int) -> TrainDetail:
        train = self._train(train_id)
        stops = self.stops(train)
        classes = [TrainClassOut(class_code=c.class_code, class_name=CLASS_NAMES.get(c.class_code, c.class_code), is_ac=c.is_ac, coaches=c.coaches, seats_per_coach=c.seats_per_coach,
                                 base_fare=c.base_fare, rate_per_km=float(c.rate_per_km)) for c in self.db.scalars(select(TrainClass).where(TrainClass.train_id == train.id))]
        return TrainDetail(
            id=train.id, number=train.number, name=train.name, train_type=train.train_type, source=stops[0].station, destination=stops[-1].station,
            departure_time=train.departure_time.strftime("%H:%M"), running_days=running_days_labels(train.running_days), pantry_available=train.pantry_available,
            avg_rating=float(train.avg_rating), rating_count=train.rating_count, classes=classes, stops=stops, inventory_source=INVENTORY_SOURCE_SIMULATED,
        )

    # ------------------------------------------------------------------ availability + seat map
    def ensure_run(self, train: Train, run_date: date) -> TrainRun:
        """Gets or creates the dated run and its seat inventory (race safe: row lock + INSERT IGNORE)."""
        self.db.execute(mysql_insert(TrainRun).values(train_id=train.id, run_date=run_date, status="SCHEDULED", seats_materialized=False).prefix_with("IGNORE"))
        run = self.db.scalar(select(TrainRun).where(TrainRun.train_id == train.id, TrainRun.run_date == run_date).with_for_update())
        if not run.seats_materialized:
            for cls in self.db.scalars(select(TrainClass).where(TrainClass.train_id == train.id)):
                self.db.execute(mysql_insert(TrainSeat).prefix_with("IGNORE"), generate_seats(cls, run.id))
            run.seats_materialized = True
        self.db.commit()  # releases the run lock quickly
        return run

    def availability(self, train_id: int, journey_date: date, from_ref: str, to_ref: str, class_code: str | None, quota: str = "GENERAL") -> TrainAvailabilityResponse:
        train = self._train(train_id)
        origin, dest, st1, st2 = self._segment(train, from_ref, to_ref)
        self._check_date(journey_date)
        run_date = self._run_date(train, st1, journey_date)
        if not runs_on(train.running_days, run_date):
            raise BadRequestError(f"Train {train.number} does not run on this date.", code="train_not_running")
        run = self.ensure_run(train, run_date)
        counts = self._availability_counts([run.id])
        classes = self._classes_availability(train, run_date, st2.distance_km - st1.distance_km, quota, run, counts)
        coaches: list[CoachOut] = []
        if class_code:
            if class_code.upper() not in {c.class_code for c in classes}:
                raise NotFoundError("This class is not available on the train.", code="class_not_found")
            now = utcnow()
            by_coach: dict[str, list[SeatOut]] = defaultdict(list)
            for s in self.db.scalars(select(TrainSeat).where(TrainSeat.run_id == run.id, TrainSeat.class_code == class_code.upper()).order_by(TrainSeat.coach, TrainSeat.seat_number)):
                status = "AVAILABLE" if s.status == "AVAILABLE" or (s.status == "HELD" and s.held_until and s.held_until < now) else ("BOOKED" if s.status == "BOOKED" else "HELD")
                by_coach[s.coach].append(SeatOut(id=s.id, coach=s.coach, seat_number=s.seat_number, berth_type=s.berth_type, status=status))
            coaches = [CoachOut(coach=c, seats=seats) for c, seats in by_coach.items()]
        return TrainAvailabilityResponse(train_id=train.id, journey_date=journey_date, run_date=run_date, from_station=station_out(origin), to_station=station_out(dest), classes=classes,
                                         class_code=class_code.upper() if class_code else None, coaches=coaches, inventory_source=INVENTORY_SOURCE_SIMULATED, disclaimer=DISCLAIMER)

    def _segment(self, train: Train, from_ref, to_ref):
        origin, dest = self._station(from_ref), self._station(to_ref)
        stops = {s.station_id: s for s in self.db.scalars(select(TrainStop).where(TrainStop.train_id == train.id))}
        if origin.id not in stops or dest.id not in stops or stops[origin.id].sequence >= stops[dest.id].sequence:
            raise BadRequestError("This train does not run between the selected stations in that direction.", code="invalid_route")
        return origin, dest, stops[origin.id], stops[dest.id]

    # ------------------------------------------------------------------ reserve
    def reserve(self, user: User, req: TrainReserveRequest):
        return inventory.with_deadlock_retry(self.db, lambda: self._reserve_once(user, req))

    def _reserve_once(self, user: User, req: TrainReserveRequest):
        train = self._train(req.train_id)
        origin, dest, st1, st2 = self._segment(train, req.from_station_id, req.to_station_id)
        self._check_date(req.journey_date)
        run_date = self._run_date(train, st1, req.journey_date)
        if not runs_on(train.running_days, run_date):
            raise BadRequestError(f"Train {train.number} does not run on this date.", code="train_not_running")
        departure = combine_local(run_date, train.departure_time, plus_minutes=st1.departure_offset_min or 0)
        if departure <= utcnow() + timedelta(minutes=30):
            raise BadRequestError("Booking for this train has closed (charting starts 30 minutes before departure).", code="booking_closed")
        cls = self.db.scalar(select(TrainClass).where(TrainClass.train_id == train.id, TrainClass.class_code == req.class_code.upper()))
        if cls is None:
            raise NotFoundError("This class is not available on the train.", code="class_not_found")
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "train.reserve", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return ReservationService(self.db).out(ReservationService(self.db).get_owned(user.id, existing))
        run = self.ensure_run(train, run_date)
        distance = st2.distance_km - st1.distance_km
        line = self.pricing.train_fare(cls, distance, req.quota)
        count = len(req.seat_ids) if req.seat_ids else req.passenger_count
        quote = Quote("TRAIN", [replace(line) for _ in range(count)], meta={"train": f"{train.number} {train.name}", "class": cls.class_code, "quota": req.quota})
        res = ReservationService(self.db).create(user.id, "TRAIN", quote, {})
        seats = self._pick_seats(run, cls.class_code, req, res)
        ok = inventory.hold_seats(self.db, TrainSeat, [s.id for s in seats], res.id, res.expires_at)
        if not ok:
            self.db.rollback()
            raise InventoryUnavailableError("One or more selected seats were just taken by another customer. Please choose again.", code="seat_unavailable")
        res.quote["selection"] = {
            "train_id": train.id, "run_id": run.id, "run_date": run_date.isoformat(), "journey_date": req.journey_date.isoformat(), "from_station_id": origin.id, "to_station_id": dest.id,
            "class_code": cls.class_code, "quota": req.quota, "distance_km": distance, "departure_at": local(departure).isoformat(),
            "seats": [{"id": s.id, "label": seat_label(s), "coach": s.coach, "seat_number": s.seat_number, "berth_type": s.berth_type} for s in seats],
            "preference_met": self._preference_met(req.berth_preference, seats),
        }
        from sqlalchemy.orm.attributes import flag_modified

        flag_modified(res, "quote")
        idem.finish(record, res.id)
        self.db.commit()
        return ReservationService(self.db).out(res)

    def _pick_seats(self, run: TrainRun, class_code: str, req: TrainReserveRequest, res: Reservation) -> list[TrainSeat]:
        now = utcnow()
        free = or_(TrainSeat.status == "AVAILABLE", and_(TrainSeat.status == "HELD", TrainSeat.held_until < now))
        if req.seat_ids:
            seats = list(self.db.scalars(select(TrainSeat).where(TrainSeat.id.in_(req.seat_ids), TrainSeat.run_id == run.id, TrainSeat.class_code == class_code)))
            if len(seats) != len(req.seat_ids):
                self.db.rollback()
                raise BadRequestError("One or more seats do not belong to this train, date and class.", code="invalid_seat")
            return seats
        need = req.passenger_count or 1
        available = list(self.db.scalars(select(TrainSeat).where(TrainSeat.run_id == run.id, TrainSeat.class_code == class_code, free).order_by(TrainSeat.coach, TrainSeat.seat_number).limit(800)))
        if len(available) < need:
            self.db.rollback()
            raise InventoryUnavailableError(f"Only {len(available)} seat(s) are available in this class.", code="seat_unavailable", extra={"available": len(available)})
        preferred = set(PREFERENCE_TO_BERTH.get(req.berth_preference or "", []))
        by_coach: dict[str, list[TrainSeat]] = defaultdict(list)
        for s in available:
            by_coach[s.coach].append(s)
        # same-coach groups first (families sit together), preferred berths first inside the coach
        for coach_seats in sorted(by_coach.values(), key=lambda c: -len(c)):
            if len(coach_seats) >= need:
                return sorted(coach_seats, key=lambda s: (s.berth_type not in preferred, s.seat_number))[:need]
        return sorted(available, key=lambda s: (s.berth_type not in preferred, s.coach, s.seat_number))[:need]

    @staticmethod
    def _preference_met(pref: str | None, seats: list[TrainSeat]) -> bool | None:
        if not pref or pref == "NO_PREFERENCE":
            return None
        wanted = set(PREFERENCE_TO_BERTH.get(pref, []))
        return all(s.berth_type in wanted for s in seats)

    # ------------------------------------------------------------------ book
    def book(self, user: User, req: TrainBookRequest) -> Booking:
        from app.services.booking_service import BookingService

        rs = ReservationService(self.db)
        idem = IdempotencyService(self.db)
        record, existing = idem.begin(user.id, "train.book", req.idempotency_key, req.model_dump(mode="json", exclude={"idempotency_key"}))
        if existing:
            return self.db.get(Booking, existing)
        res = rs.get_owned(user.id, req.reservation_id, for_update=True)
        if res.category != "TRAIN":
            raise BadRequestError("This reservation is not a train reservation.", code="wrong_category")
        rs.ensure_active(res)
        sel = res.quote["selection"]
        seats = {s["id"]: s for s in sel["seats"]}
        if len(req.passengers) != len(seats):
            raise BadRequestError(f"This reservation holds {len(seats)} seat(s); enter details for exactly {len(seats)} passenger(s).", code="passenger_count_mismatch")
        self._validate_passengers(req, sel["quota"])
        order = [s["id"] for s in sel["seats"]]
        chosen = [p.seat_id for p in req.passengers if p.seat_id]
        if chosen and (len(chosen) != len(req.passengers) or set(chosen) != set(order)):
            raise BadRequestError("Assign each passenger to exactly one of the reserved seats.", code="invalid_seat_assignment")
        train = self._train(sel["train_id"])
        cls = self.db.scalar(select(TrainClass).where(TrainClass.train_id == train.id, TrainClass.class_code == sel["class_code"]))
        from app.services.pricing_service import Line

        unit = res.quote["quote"]["lines"][0]
        passengers = []
        for i, p in enumerate(req.passengers):
            seat_id = p.seat_id or order[i]
            s = seats[seat_id]
            passengers.append(PassengerDraft(
                full_name=p.full_name, age=p.age, gender=p.gender, passenger_type="CHILD" if p.age < 12 else "ADULT", seat_kind="TRAIN", seat_id=seat_id, seat_label=s["label"],
                preference=p.preference or BERTH_NAMES.get(s["berth_type"]), is_primary=i == 0,
                lines=[Line(label=unit["label"], base=Decimal(str(unit["base"])), tax=Decimal(str(unit["tax"])), fee=Decimal(str(unit["fee"])), passenger_type="ADULT")],
            ))
        run = self.db.get(TrainRun, sel["run_id"])
        dep = datetime.fromisoformat(sel["departure_at"])
        stops = {s.station_id: s for s in self.db.scalars(select(TrainStop).where(TrainStop.train_id == train.id, TrainStop.station_id.in_([sel["from_station_id"], sel["to_station_id"]])))}
        arr = combine_local(run.run_date, train.departure_time, plus_minutes=stops[sel["to_station_id"]].arrival_offset_min or 0)
        origin, dest = self.db.get(TrainStation, sel["from_station_id"]), self.db.get(TrainStation, sel["to_station_id"])
        draft = BookingDraft(
            category="TRAIN", summary=f"{train.number} {train.name}: {origin.code} to {dest.code}, {sel['class_code']} on {sel['journey_date']}", travel_start=dep,
            travel_end=arr, contact_name=req.contact.name, contact_email=req.contact.email, contact_phone=req.contact.phone, passengers=passengers,
            detail_factories=[lambda bid: TrainBooking(booking_id=bid, train_id=train.id, run_id=run.id, journey_date=date.fromisoformat(sel["journey_date"]), from_station_id=origin.id,
                                                       to_station_id=dest.id, class_code=cls.class_code, quota=sel["quota"], distance_km=sel["distance_km"], departure_at=dep, arrival_at=arr)],
        )
        booking = BookingService(self.db).create_from_draft(user, res, draft)
        idem.finish(record, booking.id)
        self.db.commit()
        return booking

    @staticmethod
    def _validate_passengers(req: TrainBookRequest, quota: str) -> None:
        for p in req.passengers:
            if p.age < MIN_AGE:
                raise BadRequestError(f"{p.full_name}: children under {MIN_AGE} travel free without a berth and cannot be booked.", code="invalid_passenger")
        if quota == "LADIES" and any(p.gender != "F" and p.age >= 12 for p in req.passengers):
            raise UnprocessableError("The Ladies quota is only for women (and children under 12) travelling together.", code="quota_not_eligible")
        if quota == "SENIOR_CITIZEN" and not any((p.gender == "M" and p.age >= 60) or (p.gender == "F" and p.age >= 58) for p in req.passengers):
            raise UnprocessableError("The Senior Citizen quota needs at least one man aged 60+ or woman aged 58+.", code="quota_not_eligible")

    def booking_details(self, booking_id: int) -> dict:
        tb = self.db.get(TrainBooking, booking_id)
        train = self.db.get(Train, tb.train_id)
        a, b = self.db.get(TrainStation, tb.from_station_id), self.db.get(TrainStation, tb.to_station_id)
        return {
            "train_id": train.id, "train_number": train.number, "train_name": train.name, "class_code": tb.class_code, "class_name": CLASS_NAMES.get(tb.class_code), "quota": tb.quota,
            "journey_date": tb.journey_date.isoformat(), "from_station": station_out(a).model_dump(), "to_station": station_out(b).model_dump(),
            "departure_at": local(tb.departure_at).isoformat(), "arrival_at": local(tb.arrival_at).isoformat(), "distance_km": tb.distance_km, "pnr": None,
        }


class TrainAdapter:
    category = Category.TRAIN

    def commit_inventory(self, db, booking, reservation) -> bool:
        return inventory.confirm_seats(db, TrainSeat, reservation.id, expected=len([p for p in booking.passengers if p.status == "ACTIVE"]))

    def release_hold(self, db, reservation) -> None:
        inventory.release_held_seats(db, TrainSeat, reservation.id)

    def free_cancelled(self, db, booking, passenger_ids, rooms) -> None:
        ids = [p.seat_id for p in booking.passengers if p.id in passenger_ids and p.seat_id]
        inventory.free_booked_seats(db, TrainSeat, ids)

    def details(self, db, booking) -> dict:
        d = TrainService(db).booking_details(booking.id)
        d["pnr"] = booking.booking_ref
        return d

    def cancellation_context(self, db, booking, passenger_ids, rooms) -> CancellationContext:
        tb = db.get(TrainBooking, booking.id)
        cls = db.scalar(select(TrainClass).where(TrainClass.train_id == tb.train_id, TrainClass.class_code == tb.class_code))
        policy = db.get(CancellationPolicy, cls.cancellation_policy_id) if cls and cls.cancellation_policy_id else db.scalar(select(CancellationPolicy).where(CancellationPolicy.category == "TRAIN", CancellationPolicy.is_default.is_(True)))
        return CancellationContext(policy=policy, hours_before=(booking.travel_start - utcnow()).total_seconds() / 3600, unit_count=len(passenger_ids), meta={"class_code": tb.class_code})

    def review_target(self, db, booking) -> tuple[str, int]:
        return "TRAIN", db.get(TrainBooking, booking.id).train_id

    def owner_user_ids(self, db, booking) -> set[int]:
        return set()

    def ticket_info(self, db, booking) -> dict:
        d = self.details(db, booking)
        return {"title": "E-TICKET - RAILWAY (SIMULATED DEMO)", "rows": [("PNR", booking.booking_ref), ("Train", f"{d['train_number']} {d['train_name']}"), ("Class / Quota", f"{d['class_code']} / {d['quota']}"),
                ("From", f"{d['from_station']['name']} ({d['from_station']['code']})"), ("To", f"{d['to_station']['name']} ({d['to_station']['code']})"),
                ("Departure", d["departure_at"]), ("Arrival", d["arrival_at"]), ("Distance", f"{d['distance_km']} km")]}
