"""SIMULATED Indian domestic flight data: fictional airlines, real airport codes, schedules, fares and cancellation policies.

Airlines are fictional on purpose: the platform has no connection to any real carrier and never claims live inventory.
"""
from __future__ import annotations

import math
import random
from datetime import time
from decimal import Decimal

from PIL import Image, ImageDraw, ImageFont
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.flight import Airline, Airport, Flight, FlightFare
from scripts.seed.common_seed import ensure_policy

# iata, name, city, lat, lon
AIRPORTS = [
    ("DEL", "Indira Gandhi International", "Delhi", 28.5562, 77.1000), ("BOM", "Chhatrapati Shivaji Maharaj International", "Mumbai", 19.0896, 72.8656),
    ("BLR", "Kempegowda International", "Bengaluru", 13.1986, 77.7066), ("MAA", "Chennai International", "Chennai", 12.9941, 80.1709),
    ("HYD", "Rajiv Gandhi International", "Hyderabad", 17.2403, 78.4294), ("CCU", "Netaji Subhas Chandra Bose International", "Kolkata", 22.6547, 88.4467),
    ("GOI", "Dabolim Airport", "Goa", 15.3808, 73.8314), ("AMD", "Sardar Vallabhbhai Patel International", "Ahmedabad", 23.0772, 72.6347),
    ("PNQ", "Pune Airport", "Pune", 18.5821, 73.9197), ("COK", "Cochin International", "Kochi", 10.1520, 76.4019), ("JAI", "Jaipur International", "Jaipur", 26.8242, 75.8122),
    ("LKO", "Chaudhary Charan Singh International", "Lucknow", 26.7606, 80.8893), ("TRV", "Trivandrum International", "Thiruvananthapuram", 8.4821, 76.9201),
    ("IXC", "Chandigarh International", "Chandigarh", 30.6735, 76.7885), ("GAU", "Lokpriya Gopinath Bordoloi International", "Guwahati", 26.1061, 91.5859),
]
COORDS = {a[0]: (a[3], a[4]) for a in AIRPORTS}

# code, name, colour, full_service, fare factor
AIRLINES = [
    ("SK", "Skyline Air", "#1d4ed8", True, 1.10), ("MD", "Meridian Airways", "#b91c1c", True, 1.15), ("HJ", "Himalaya Jet", "#0f766e", True, 1.05),
    ("CW", "Coastal Wings", "#0891b2", False, 0.90), ("PK", "Peacock Air", "#7c3aed", False, 0.88), ("DX", "Deccan Express", "#ea580c", False, 0.85),
    ("MN", "Monsoon Air", "#15803d", False, 0.92), ("LT", "Lotus Airlines", "#db2777", True, 1.00),
]

PAIRS = [
    ("DEL", "BOM"), ("DEL", "BLR"), ("DEL", "MAA"), ("DEL", "HYD"), ("DEL", "CCU"), ("DEL", "GOI"), ("DEL", "AMD"), ("DEL", "PNQ"), ("DEL", "COK"), ("DEL", "JAI"), ("DEL", "LKO"),
    ("DEL", "GAU"), ("BOM", "BLR"), ("BOM", "MAA"), ("BOM", "HYD"), ("BOM", "CCU"), ("BOM", "GOI"), ("BOM", "AMD"), ("BOM", "COK"), ("BOM", "JAI"), ("BLR", "MAA"), ("BLR", "HYD"),
    ("BLR", "CCU"), ("BLR", "GOI"), ("BLR", "COK"), ("HYD", "MAA"), ("HYD", "CCU"), ("CCU", "GAU"), ("COK", "TRV"), ("PNQ", "BLR"), ("AMD", "BLR"), ("DEL", "IXC"), ("MAA", "COK"),
    ("CCU", "MAA"), ("LKO", "BOM"), ("TRV", "BLR"),
]
HUBS = ["DEL", "BOM", "BLR"]
LAYOUTS = {
    "A320-FS": {"BUSINESS": {"rows": 3, "letters": "ABCD", "start_row": 1}, "ECONOMY": {"rows": 24, "letters": "ABCDEF", "start_row": 7}},
    "A321-FS": {"BUSINESS": {"rows": 4, "letters": "ABCD", "start_row": 1}, "PREMIUM_ECONOMY": {"rows": 5, "letters": "ABCDEF", "start_row": 5}, "ECONOMY": {"rows": 22, "letters": "ABCDEF", "start_row": 10}},
    "A320-LCC": {"ECONOMY": {"rows": 28, "letters": "ABCDEF", "start_row": 1}},
    "ATR72": {"ECONOMY": {"rows": 18, "letters": "ABCD", "start_row": 1}},
}
AIRCRAFT = {"A320-FS": "Airbus A320neo", "A321-FS": "Airbus A321neo", "A320-LCC": "Airbus A320", "ATR72": "ATR 72-600"}
CABIN_FACTOR = {"ECONOMY": 1.0, "PREMIUM_ECONOMY": 1.7, "BUSINESS": 3.6}


def haversine(a: str, b: str) -> float:
    (la1, lo1), (la2, lo2) = COORDS[a], COORDS[b]
    p1, p2 = math.radians(la1), math.radians(la2)
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def make_logo(code: str, color: str) -> str:
    folder = settings.storage_path / "public" / "airlines"
    folder.mkdir(parents=True, exist_ok=True)
    name = f"{code.lower()}.webp"
    img = Image.new("RGB", (256, 256), color)
    draw = ImageDraw.Draw(img)
    draw.ellipse((28, 28, 228, 228), outline="white", width=8)
    draw.polygon([(70, 150), (190, 100), (160, 120), (200, 130), (160, 140), (140, 190), (125, 150)], fill="white")
    try:
        font = ImageFont.load_default(size=34)
    except TypeError:  # very old Pillow
        font = ImageFont.load_default()
    draw.text((128, 214), code, fill="white", font=font, anchor="ms")
    img.save(folder / name, "WEBP", quality=88)
    return name


def policies(db: Session):
    saver = ensure_policy(db, "FLIGHT", "Flight - Saver (non-refundable fare)", "Saver fares are non-refundable: only government taxes are returned. The convenience fee is never refunded.", [
        (4, None, "TAXES_ONLY_REFUND", 0, 0, "More than 4 hours before departure: only taxes are refunded"),
        (-100000, 4, "PERCENT", 100, 0, "Less than 4 hours before departure: no refund"),
    ], default=True)
    flexi = ensure_policy(db, "FLIGHT", "Flight - Flexi (refundable fare)", "Refundable fare with a tiered airline cancellation fee per passenger.", [
        (72, None, "FLAT", 750, 0, "72+ hours before departure: INR 750 per passenger"),
        (24, 72, "PERCENT", 25, 750, "24-72 hours: 25% of fare (minimum INR 750)"),
        (4, 24, "PERCENT", 50, 1500, "4-24 hours: 50% of fare (minimum INR 1,500)"),
        (-100000, 4, "PERCENT", 100, 0, "Less than 4 hours: no refund"),
    ])
    return saver, flexi


def seed_flights(db: Session) -> dict:
    rnd = random.Random(20261217)  # airline ratings only
    saver_policy, flexi_policy = policies(db)
    counts = {"airports": 0, "airlines": 0, "flights": 0, "fares": 0}

    airports = {a.iata: a for a in db.scalars(select(Airport))}
    for iata, name, city, _, _ in AIRPORTS:
        if iata not in airports:
            airports[iata] = Airport(iata=iata, name=name, city=city, country="India", timezone="Asia/Kolkata")
            db.add(airports[iata])
            counts["airports"] += 1
    airlines = {a.code: a for a in db.scalars(select(Airline))}
    for code, name, color, _, _ in AIRLINES:
        if code not in airlines:
            airlines[code] = Airline(code=code, name=name, brand_color=color, logo_filename=make_logo(code, color), avg_rating=Decimal(str(round(rnd.uniform(3.6, 4.7), 2))), rating_count=rnd.randint(80, 900))
            db.add(airlines[code])
            counts["airlines"] += 1
        elif not airlines[code].logo_filename:
            airlines[code].logo_filename = make_logo(code, color)
    db.flush()

    existing = {(f.airline_id, f.flight_number) for f in db.scalars(select(Flight))}
    spec = {a[0]: a for a in AIRLINES}
    for pair in PAIRS:
        km = haversine(*pair)
        for origin, dest in (pair, pair[::-1]):
            rnd = random.Random(f"carriers-{origin}-{dest}")  # per-route seeding keeps re-runs identical, so the seed is idempotent
            carriers = rnd.sample([a[0] for a in AIRLINES], 3 if km > 700 else 2)
            for slot, code in enumerate(carriers):
                rnd = random.Random(f"flight-{origin}-{dest}-{slot}")
                _, _, _, full, factor = spec[code]
                number = str((list(spec).index(code) + 1) * 100 + PAIRS.index(pair) * 2 + (0 if (origin, dest) == pair else 1) + 1)  # unique per airline and route direction
                via = None
                stops = 0
                if km > 1700 and origin not in HUBS and dest not in HUBS and slot == len(carriers) - 1:
                    via, stops = rnd.choice(HUBS), 1
                if km < 450:
                    layout_key = "ATR72"
                else:
                    layout_key = rnd.choice(["A320-FS", "A321-FS"]) if full else "A320-LCC"
                minutes = int(km / 780 * 60 + 38 + (95 if stops else 0))
                hour = rnd.choice([5, 6, 7, 8, 9, 10, 12, 13, 15, 17, 18, 19, 20, 21, 22])
                dep = time(hour, rnd.choice([0, 10, 15, 25, 30, 40, 45, 55]))
                airline = airlines[code]
                if (airline.id, number) in existing:
                    continue
                flight = Flight(airline_id=airline.id, flight_number=number, origin_id=airports[origin].id, destination_id=airports[dest].id, via_airport_id=airports[via].id if via else None,
                                stops=stops, departure_time=dep, duration_minutes=minutes, aircraft=AIRCRAFT[layout_key], running_days=rnd.choice(["1111111"] * 5 + ["1111101", "1110111"]),
                                cabin_layout=LAYOUTS[layout_key], is_active=True)
                db.add(flight)
                db.flush()
                counts["flights"] += 1
                base_economy = (1900 + 4.1 * km) * factor * (0.9 if stops else 1.0) * rnd.uniform(0.94, 1.08)
                for cabin in LAYOUTS[layout_key]:
                    saver_base = round(base_economy * CABIN_FACTOR[cabin] / 10) * 10
                    for fare_type, mult, policy in (("SAVER", 1.0, saver_policy), ("FLEXI", 1.22, flexi_policy)):
                        premium = cabin != "ECONOMY"
                        db.add(FlightFare(
                            flight_id=flight.id, cabin_class=cabin, fare_type=fare_type, base_fare=Decimal(str(round(saver_base * mult / 10) * 10)), refundable=fare_type == "FLEXI",
                            cabin_baggage_kg=12 if cabin == "BUSINESS" else 7, checkin_baggage_kg=(35 if cabin == "BUSINESS" else 25 if premium else 15 if fare_type == "SAVER" else 20) + (5 if full and cabin == "ECONOMY" else 0),
                            meal_included=bool(full or premium or fare_type == "FLEXI"), change_fee=Decimal("0") if fare_type == "FLEXI" else Decimal("2500" if premium else "1500"), cancellation_policy_id=policy.id,
                        ))
                        counts["fares"] += 1
    db.commit()
    counts["total_flights"] = db.query(Flight).count()
    return counts
