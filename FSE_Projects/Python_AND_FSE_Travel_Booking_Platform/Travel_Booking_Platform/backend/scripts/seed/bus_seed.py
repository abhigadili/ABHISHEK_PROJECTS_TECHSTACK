"""Idempotent seed for the SIMULATED bus network: operators, buses, routes, schedules, boarding/dropping points and cancellation policies."""
from __future__ import annotations

import math
from datetime import time
from decimal import Decimal
from itertools import combinations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.bus import Bus, BusOperator, BusRoute, BusSchedule, BusSchedulePoint, BusStation
from app.models.cancellation import CancellationPolicy, CancellationPolicyRule

CITIES = {  # city: (lat, lon, state code for registrations)
    "Bengaluru": (12.97, 77.59, "KA"), "Chennai": (13.08, 80.27, "TN"), "Hyderabad": (17.39, 78.49, "TS"), "Mumbai": (19.08, 72.88, "MH"), "Pune": (18.52, 73.86, "MH"),
    "Delhi": (28.61, 77.21, "DL"), "Jaipur": (26.91, 75.79, "RJ"), "Ahmedabad": (23.02, 72.57, "GJ"), "Kolkata": (22.57, 88.36, "WB"), "Panaji": (15.49, 73.83, "GA"),
    "Kochi": (9.93, 76.27, "KL"), "Coimbatore": (11.02, 76.96, "TN"), "Mysuru": (12.30, 76.64, "KA"), "Lucknow": (26.85, 80.95, "UP"), "Nagpur": (21.15, 79.09, "MH"),
}
POINT_TEMPLATES = [("Central Bus Stand", "Main bus terminal"), ("Railway Station Road", "Opposite the railway station"), ("Outer Ring Road Junction", "Highway pick-up point")]
OPERATORS = [  # name, policy key
    ("Sapphire Travels", "FLEX", 4.5), ("Orbit Express", "STANDARD", 4.2), ("Konkan Voyager", "STANDARD", 3.9), ("RedLine Coaches", "STRICT", 3.6), ("Evergreen Tours", "FLEX", 4.4),
    ("Nimbus Lines", "STANDARD", 4.0), ("Skyway Buses", "STANDARD", 3.8), ("Highland Express", "STRICT", 3.7), ("Metro Shuttle", "STANDARD", 4.1), ("Sunrise Travels", "FLEX", 4.3),
]
LAYOUTS = ["SEATER", "SEMI_SLEEPER", "SLEEPER", "AC_SLEEPER"]
RATE = {"SEATER": 1.1, "SEMI_SLEEPER": 1.4, "SLEEPER": 1.7, "AC_SLEEPER": 2.1}
AMENITIES = ["WIFI", "CHARGING_POINT", "WATER_BOTTLE", "BLANKET", "TV", "READING_LIGHT", "LIVE_TRACKING", "SNACKS", "TOILET"]
DEPARTURES = [time(6, 30), time(9, 0), time(13, 30), time(18, 0), time(20, 30), time(22, 0), time(23, 15)]
POLICIES = {
    "STANDARD": ("Bus Standard Policy", True, [(48, None, 10), (24, 48, 25), (12, 24, 50), (6, 12, 75), (-1000, 6, 100)]),
    "FLEX": ("Bus Flexible Policy", False, [(24, None, 5), (12, 24, 20), (4, 12, 50), (-1000, 4, 100)]),
    "STRICT": ("Bus Strict Policy", False, [(72, None, 20), (24, 72, 50), (-1000, 24, 100)]),
}


def _km(a: str, b: str) -> int:
    (la1, lo1, _), (la2, lo2, _) = CITIES[a], CITIES[b]
    p1, p2 = math.radians(la1), math.radians(la2)
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lo2 - lo1) / 2) ** 2
    return int(round(2 * 6371 * math.asin(math.sqrt(h)) * 1.28 / 5) * 5)  # road distance ~ 1.28 x straight line


def _policies(db: Session) -> dict[str, int]:
    ids = {}
    for key, (name, default, rules) in POLICIES.items():
        policy = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == name))
        if policy is None:
            policy = CancellationPolicy(category="BUS", name=name, description=f"{name}: charge depends on how long before departure you cancel. The convenience fee is non-refundable.", is_default=default)
            db.add(policy)
            db.flush()
            for lo, hi, pct in rules:
                label = f"{pct}% charge" + (f" ({lo}h+ before departure)" if hi is None else f" ({max(lo, 0)}-{hi}h before departure)" if lo >= 0 else f" (under {hi}h before departure)")
                db.add(CancellationPolicyRule(policy_id=policy.id, min_hours=lo, max_hours=hi, charge_type="PERCENT", charge_value=Decimal(pct), min_charge=Decimal(0), label=label))
        ids[key] = policy.id
    return ids


def seed_buses(db: Session) -> dict:
    policies = _policies(db)
    stations: dict[str, list[BusStation]] = {}
    for city in CITIES:
        stations[city] = []
        for name, landmark in POINT_TEMPLATES:
            st = db.scalar(select(BusStation).where(BusStation.city == city, BusStation.name == name))
            if st is None:
                st = BusStation(city=city, name=name, landmark=f"{landmark}, {city}")
                db.add(st)
                db.flush()
            stations[city].append(st)
    operators = []
    for name, policy, rating in OPERATORS:
        op = db.scalar(select(BusOperator).where(BusOperator.name == name))
        if op is None:
            op = BusOperator(name=name, contact_phone="+91 80000 0%04d" % (len(operators) + 1), cancellation_policy_id=policies[policy], avg_rating=Decimal(str(rating)), rating_count=0, is_active=True)
            db.add(op)
            db.flush()
        operators.append(op)
    buses: list[Bus] = []
    states = [c[2] for c in CITIES.values()]
    n = 0
    for oi, op in enumerate(operators):
        for k in range(4):  # one bus of each layout per operator
            n += 1
            layout = LAYOUTS[(oi + k) % 4]
            reg = f"{states[n % len(states)]}{10 + n % 80:02d}BX{1000 + n}"
            bus = db.scalar(select(Bus).where(Bus.registration_number == reg))
            if bus is None:
                amenities = [a for i, a in enumerate(AMENITIES) if (i + n) % 3 != 0 or a in ("CHARGING_POINT", "WATER_BOTTLE")]
                if layout in ("SLEEPER", "AC_SLEEPER") and "BLANKET" not in amenities:
                    amenities.append("BLANKET")
                bus = Bus(operator_id=op.id, name=f"{op.name.split()[0]} {layout.replace('_', ' ').title()}", registration_number=reg, layout=layout, is_ac=layout == "AC_SLEEPER" or (layout == "SEMI_SLEEPER" and n % 2 == 0),
                          amenities=sorted(set(amenities)), is_active=True)
                db.add(bus)
                db.flush()
            buses.append(bus)
    pairs = sorted(((a, b, _km(a, b)) for a, b in combinations(CITIES, 2) if 200 <= _km(a, b) <= 950), key=lambda t: (t[2], t[0]))
    chosen = [pairs[i * len(pairs) // 30] for i in range(30)]
    new_routes = new_schedules = 0
    for ri, (a, b, km) in enumerate(chosen):
        for src, dst in ((a, b), (b, a)):
            route = db.scalar(select(BusRoute).where(BusRoute.source_city == src, BusRoute.destination_city == dst))
            if route is None:
                route = BusRoute(source_city=src, destination_city=dst, distance_km=km)
                db.add(route)
                db.flush()
                new_routes += 1
            duration = max(120, int(km / 48 * 60 / 5) * 5)
            for si in range(3):
                bus = buses[(ri * 7 + si * 13 + (1 if src == b else 0) * 5) % len(buses)]
                dep = DEPARTURES[(ri + si * 2 + (3 if src == b else 0)) % len(DEPARTURES)]
                if db.scalar(select(BusSchedule.id).where(BusSchedule.bus_id == bus.id, BusSchedule.route_id == route.id, BusSchedule.departure_time == dep)):
                    continue
                fare = Decimal(max(180, round(km * RATE[bus.layout] / 10) * 10))
                sched = BusSchedule(bus_id=bus.id, route_id=route.id, departure_time=dep, duration_minutes=duration, base_fare=fare, running_days="1111111", is_active=True)
                db.add(sched)
                db.flush()
                for idx, st in enumerate(stations[src][:3]):
                    db.add(BusSchedulePoint(schedule_id=sched.id, station_id=st.id, point_type="BOARDING", offset_minutes=idx * 20))
                for idx, st in enumerate(stations[dst][:3]):
                    db.add(BusSchedulePoint(schedule_id=sched.id, station_id=st.id, point_type="DROPPING", offset_minutes=duration - (2 - idx) * 20))
                new_schedules += 1
    db.commit()
    return {"operators": len(operators), "buses": len(buses), "stations": sum(len(v) for v in stations.values()), "routes_created": new_routes, "schedules_created": new_schedules,
            "routes_total": db.query(BusRoute).count(), "schedules_total": db.query(BusSchedule).count()}
