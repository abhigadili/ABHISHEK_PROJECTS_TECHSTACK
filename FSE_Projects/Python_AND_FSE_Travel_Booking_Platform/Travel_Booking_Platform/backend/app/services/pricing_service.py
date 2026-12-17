"""All price calculations. Pure functions on Decimals so every rule is unit-testable; amounts are INR, 2 decimals."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import date
from decimal import ROUND_CEILING, ROUND_HALF_UP, Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.audit_log import AppSetting
from app.models.flight import FlightFare
from app.models.hotel import HotelRoom
from app.models.train import TrainClass

D = Decimal
ZERO = D("0.00")

DEFAULT_SETTINGS = {
    "convenience_fee_percent": (str(settings.convenience_fee_percent), "Convenience fee charged on the base fare (percent)"),
    "tatkal_multiplier": ("1.30", "Train TATKAL quota fare multiplier"),
    "flight_dynamic_pricing": ("true", "Raise flight fares as departure approaches and the cabin fills"),
    "hotel_service_charge_percent": ("5", "Service charge on 4 and 5 star hotels (percent)"),
}


def q2(value: Decimal | float | int | str) -> Decimal:
    return D(str(value)).quantize(D("0.01"), rounding=ROUND_HALF_UP)


def pct(amount: Decimal, percent: Decimal | float | str) -> Decimal:
    return q2(amount * D(str(percent)) / D(100))


@dataclass
class Line:
    label: str
    base: Decimal
    tax: Decimal = ZERO
    fee: Decimal = ZERO
    kind: str = "FARE"
    passenger_type: str | None = None

    @property
    def total(self) -> Decimal:
        return q2(self.base + self.tax + self.fee)

    def as_dict(self) -> dict:
        d = asdict(self)
        d.update({k: float(v) for k, v in d.items() if isinstance(v, Decimal)})
        d["total"] = float(self.total)
        return d


@dataclass
class Quote:
    category: str
    lines: list[Line]
    currency: str = "INR"
    meta: dict | None = None

    @property
    def base_total(self) -> Decimal:
        return q2(sum((l.base for l in self.lines), ZERO))

    @property
    def tax_total(self) -> Decimal:
        return q2(sum((l.tax for l in self.lines), ZERO))

    @property
    def fee_total(self) -> Decimal:
        return q2(sum((l.fee for l in self.lines), ZERO))

    @property
    def total(self) -> Decimal:
        return q2(self.base_total + self.tax_total + self.fee_total)

    def as_dict(self) -> dict:
        return {
            "category": self.category, "currency": self.currency, "lines": [l.as_dict() for l in self.lines], "meta": self.meta or {},
            "base_total": float(self.base_total), "tax_total": float(self.tax_total), "fee_total": float(self.fee_total), "total": float(self.total),
        }


class PricingService:
    def __init__(self, db: Session | None = None, overrides: dict[str, str] | None = None):
        self._values = {k: v[0] for k, v in DEFAULT_SETTINGS.items()}
        if db is not None:
            for row in db.scalars(select(AppSetting)):
                self._values[row.key] = row.value
        if overrides:
            self._values.update(overrides)

    # ---------------------------------------------------------------- settings
    def setting(self, key: str) -> str:
        return self._values[key]

    @property
    def convenience_percent(self) -> Decimal:
        return D(self._values["convenience_fee_percent"])

    def convenience_fee(self, base: Decimal) -> Decimal:
        return pct(base, self.convenience_percent)

    # ---------------------------------------------------------------- trains
    def train_fare(self, cls: TrainClass, distance_km: int, quota: str = "GENERAL") -> Line:
        distance_part = (cls.rate_per_km * D(distance_km)).quantize(D("0.01"), rounding=ROUND_CEILING)
        base = q2(cls.base_fare + distance_part)
        if quota == "TATKAL":
            base = q2(base * D(self._values["tatkal_multiplier"]))
        charges = q2(cls.reservation_charge + cls.superfast_charge)
        taxable = q2(base + charges)
        tax = pct(taxable, 5) if cls.is_ac else ZERO  # GST 5% on AC classes
        return Line(label=f"{cls.class_code} fare ({distance_km} km, {quota.title().replace('_', ' ')})", base=taxable, tax=tax, fee=self.convenience_fee(taxable), passenger_type="ADULT")

    # ---------------------------------------------------------------- buses
    def bus_fare(self, base_fare: Decimal, price_factor: Decimal, seat_label: str) -> Line:
        base = q2(base_fare * price_factor)
        return Line(label=f"Seat {seat_label}", base=base, tax=pct(base, 5), fee=self.convenience_fee(base), passenger_type="ADULT")

    # ---------------------------------------------------------------- flights
    @staticmethod
    def dynamic_multiplier(days_to_departure: int, occupancy: float) -> Decimal:
        """1.00 .. 1.90: fares rise inside 30 days of departure and as the cabin fills."""
        urgency = max(0, 30 - max(days_to_departure, 0)) / 30  # 0..1
        return q2(D(1) + D(str(round(urgency * 0.55, 4))) + D(str(round(max(0.0, min(occupancy, 1.0)) * 0.35, 4))))

    def flight_fare(self, fare: FlightFare, passenger_type: str, days_to_departure: int, occupancy: float, seat_addon: Decimal = ZERO) -> Line:
        multiplier = self.dynamic_multiplier(days_to_departure, occupancy) if self._values["flight_dynamic_pricing"] == "true" else D(1)
        adult_base = q2(fare.base_fare * multiplier)
        base = q2(adult_base * D("0.10")) if passenger_type == "INFANT" else adult_base
        base = q2(base + seat_addon)
        fuel = pct(base, 6)
        airport_fee = ZERO if passenger_type == "INFANT" else D("450.00")
        gst_rate = 12 if fare.cabin_class == "BUSINESS" else 5
        gst = pct(base + fuel, gst_rate)
        return Line(label=f"{passenger_type.title()} fare", base=base, tax=q2(fuel + airport_fee + gst), fee=self.convenience_fee(base), passenger_type=passenger_type)

    @staticmethod
    def extra_baggage_price(kg: int) -> Decimal:
        return q2(D(kg) * D("450"))

    @staticmethod
    def paid_meal_price(meal: str | None) -> Decimal:
        return ZERO if meal in (None, "", "NONE") else D("250.00")

    # ---------------------------------------------------------------- hotels
    @staticmethod
    def hotel_tax_rate(price_per_room_night: Decimal) -> int:
        return 0 if price_per_room_night <= 1000 else 12 if price_per_room_night <= 7500 else 18

    def hotel_stay(self, room: HotelRoom, star_rating: int, nightly_rates: list[Decimal], rooms: int, adults: int) -> list[Line]:
        """One line per night (so the breakdown is visible) covering all booked rooms."""
        lines: list[Line] = []
        extra_adults = max(0, adults - rooms * 2)
        for i, rate in enumerate(nightly_rates, start=1):
            room_rate = q2(rate * rooms)
            extra = q2(room.extra_adult_charge * extra_adults)
            base = q2(room_rate + extra)
            tax = pct(base, self.hotel_tax_rate(rate))
            service = pct(base, self._values["hotel_service_charge_percent"]) if star_rating >= 4 else ZERO
            lines.append(Line(label=f"Night {i}", base=base, tax=q2(tax + service), fee=self.convenience_fee(base), kind="NIGHT"))
        return lines

    # ---------------------------------------------------------------- helpers
    @staticmethod
    def days_to(target: date, today: date) -> int:
        return (target - today).days
