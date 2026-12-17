"""SIMULATED hotel catalogue: fictional properties in real Indian cities, generated photos, policies and inventory. Idempotent."""
from __future__ import annotations

import hashlib
import random
import re
from datetime import time, timedelta
from decimal import Decimal

from PIL import Image, ImageDraw, ImageFont
from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert as mysql_insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.cancellation import CancellationPolicy, CancellationPolicyRule
from app.models.hotel import Amenity, Hotel, HotelAmenity, HotelImage, HotelRoom, HotelRoomInventory
from app.utils.datetime_utils import local_today

AMENITIES = [("WIFI", "Free WiFi"), ("POOL", "Swimming pool"), ("SPA", "Spa"), ("GYM", "Fitness centre"), ("PARKING", "Free parking"), ("RESTAURANT", "Restaurant"), ("BAR", "Bar"),
             ("AC", "Air conditioning"), ("BREAKFAST", "Breakfast available"), ("AIRPORT", "Airport shuttle"), ("PETS", "Pet friendly"), ("BUSINESS", "Business centre"),
             ("LAUNDRY", "Laundry service"), ("ROOMSERVICE", "24h room service"), ("BEACH", "Beach access"), ("KIDS", "Kids club")]
CITIES = {  # city: (lat, lon, areas, attractions)
    "Mumbai": (19.0760, 72.8777, ["Colaba", "Bandra", "Juhu", "Andheri East"], ["Gateway of India", "Marine Drive", "Elephanta Caves"]),
    "Delhi": (28.6139, 77.2090, ["Connaught Place", "Aerocity", "Karol Bagh", "Saket"], ["India Gate", "Red Fort", "Humayun's Tomb"]),
    "Bengaluru": (12.9716, 77.5946, ["MG Road", "Indiranagar", "Whitefield", "Koramangala"], ["Lalbagh", "Cubbon Park", "Bangalore Palace"]),
    "Chennai": (13.0827, 80.2707, ["T Nagar", "Nungambakkam", "Mylapore"], ["Marina Beach", "Kapaleeshwarar Temple", "Fort St George"]),
    "Kolkata": (22.5726, 88.3639, ["Park Street", "Salt Lake", "New Town"], ["Victoria Memorial", "Howrah Bridge", "Indian Museum"]),
    "Hyderabad": (17.3850, 78.4867, ["Banjara Hills", "HITEC City", "Begumpet"], ["Charminar", "Golconda Fort", "Hussain Sagar"]),
    "Jaipur": (26.9124, 75.7873, ["C-Scheme", "Civil Lines", "Amer Road"], ["Amber Fort", "Hawa Mahal", "City Palace"]),
    "Goa": (15.2993, 74.1240, ["Calangute", "Baga", "Candolim", "Palolem"], ["Basilica of Bom Jesus", "Fort Aguada", "Dudhsagar Falls"]),
    "Udaipur": (24.5854, 73.7125, ["Lake Pichola", "Fateh Sagar", "Old City"], ["City Palace", "Lake Pichola", "Saheliyon Ki Bari"]),
    "Kochi": (9.9312, 76.2673, ["Fort Kochi", "Marine Drive", "Edappally"], ["Chinese Fishing Nets", "Mattancherry Palace", "Kerala Backwaters"]),
    "Pune": (18.5204, 73.8567, ["Koregaon Park", "Hinjewadi", "Shivajinagar"], ["Shaniwar Wada", "Aga Khan Palace", "Sinhagad Fort"]),
    "Shimla": (31.1048, 77.1734, ["The Mall", "Chotta Shimla", "Mashobra"], ["The Ridge", "Jakhu Temple", "Kufri"]),
}
BRANDS = ["Grand", "Royal", "Heritage", "Skyline", "Lakeview", "Palm", "Regency", "Orchid", "Sapphire", "Emerald", "Maple", "Horizon", "Lotus", "Sunrise", "Serene"]
KINDS = {"HOTEL": ["Hotel", "Suites", "Inn"], "RESORT": ["Resort", "Retreat"], "VILLA": ["Villa", "Residency"], "APARTMENT": ["Apartments", "Stay"], "HOMESTAY": ["Homestay", "Guest House"]}
# (star, property_type, base price band, weight)
TIERS = [(5, "HOTEL", (9500, 15000)), (5, "RESORT", (11000, 18000)), (4, "HOTEL", (4800, 7500)), (4, "RESORT", (6000, 9500)), (3, "HOTEL", (2200, 3600)), (3, "APARTMENT", (2600, 4200)),
         (2, "HOMESTAY", (1100, 1900)), (3, "VILLA", (3800, 6500))]
POLICIES = {
    "Hotel Flexible": ("Free cancellation up to 48 hours before check-in; first night charged within 48 hours; no refund inside 24 hours.", True, [
        (48, None, "PERCENT", 0, "Free cancellation (48+ hours before check-in)"), (24, 48, "NIGHTS", 1, "First night charged (24-48 hours before check-in)"), (-100000, 24, "PERCENT", 100, "Non-refundable (within 24 hours of check-in)")]),
    "Hotel Moderate": ("Free cancellation up to 7 days before check-in; 50% charged 3-7 days before; no refund after that.", False, [
        (168, None, "PERCENT", 0, "Free cancellation (7+ days before check-in)"), (72, 168, "PERCENT", 50, "50% charged (3-7 days before check-in)"), (-100000, 72, "PERCENT", 100, "Non-refundable (within 3 days of check-in)")]),
    "Hotel Non-Refundable": ("This rate is non-refundable once booked.", False, [(-100000, None, "PERCENT", 100, "Non-refundable rate")]),
}
ROOM_TYPES = [("Standard Room", "Comfortable room with city or garden views.", "Queen", 24, 1.0, 2, 1, ["Work desk", "Tea/coffee maker", "Rain shower"], False),
              ("Deluxe Room", "Spacious room with premium bedding and a seating area.", "King", 32, 1.35, 3, 1, ["Seating area", "Minibar", "Bathtub", "Premium toiletries"], True),
              ("Executive Suite", "Separate living area, lounge access and panoramic views.", "King", 56, 2.1, 3, 2, ["Living room", "Lounge access", "Butler on request", "Dining area"], True)]


def _font(size: int):
    for path in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def _make_image(path, title: str, subtitle: str, seed: str) -> None:
    """A locally generated gradient 'photo' placeholder (no external assets). Clearly a generated illustration, not a real hotel photo."""
    rnd = random.Random(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))
    w, h = 960, 600
    base = [rnd.randint(30, 150) for _ in range(3)]
    img = Image.new("RGB", (w, h))
    px = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        px.line([(0, y), (w, y)], fill=tuple(min(255, int(c + t * 90)) for c in base))
    for _ in range(7):  # abstract skyline / building blocks
        x, bw, bh = rnd.randint(0, w - 120), rnd.randint(70, 200), rnd.randint(120, 380)
        shade = rnd.randint(15, 70)
        px.rectangle([x, h - bh, x + bw, h], fill=(shade, shade + 8, shade + 20))
        for wy in range(h - bh + 18, h - 14, 34):
            for wx in range(x + 12, x + bw - 14, 28):
                if rnd.random() > 0.35:
                    px.rectangle([wx, wy, wx + 12, wy + 16], fill=(255, 224, 140))
    px.rectangle([0, 0, w, 96], fill=(0, 0, 0))
    px.text((28, 18), title, font=_font(34), fill=(255, 255, 255))
    px.text((28, 62), subtitle + "  |  illustration", font=_font(18), fill=(210, 210, 210))
    img.save(path, "JPEG", quality=82)


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def _policies(db: Session) -> dict[str, int]:
    ids = {}
    for name, (desc, default, rules) in POLICIES.items():
        policy = db.scalar(select(CancellationPolicy).where(CancellationPolicy.name == name))
        if policy is None:
            policy = CancellationPolicy(category="HOTEL", name=name, description=desc, is_default=default)
            db.add(policy)
            db.flush()
            for lo, hi, kind, value, label in rules:
                db.add(CancellationPolicyRule(policy_id=policy.id, min_hours=lo, max_hours=hi, charge_type=kind, charge_value=Decimal(value), min_charge=Decimal(0), label=label))
        ids[name] = policy.id
    return ids


def seed_hotels(db: Session, hotels_target: int = 40, window_days: int | None = None) -> dict:
    window = window_days or settings.booking_window_days
    media = settings.storage_path / "public" / "hotels"
    media.mkdir(parents=True, exist_ok=True)
    policy_ids = _policies(db)
    amenities = {}
    for code, name in AMENITIES:
        a = db.scalar(select(Amenity).where(Amenity.code == code))
        if a is None:
            a = Amenity(code=code, name=name)
            db.add(a)
            db.flush()
        amenities[code] = a.id
    cities = list(CITIES)
    created = 0
    today = local_today()
    for n in range(hotels_target):
        rnd = random.Random(20261217 + n)  # per-hotel stream: the same hotel always gets the same name, so re-runs create nothing
        city = cities[n % len(cities)]
        lat, lon, areas, attractions = CITIES[city]
        star, ptype, (lo, hi) = TIERS[(n * 5 + n // len(cities)) % len(TIERS)]
        if city == "Goa" and ptype == "HOTEL":
            ptype = "RESORT"
        if city == "Shimla" and star == 5:
            star = 4
        name = f"{BRANDS[(n * 7) % len(BRANDS)]} {rnd.choice(KINDS[ptype])} {city}" if n % 3 else f"The {BRANDS[(n * 3 + 1) % len(BRANDS)]} {rnd.choice(KINDS[ptype])}"
        if db.scalar(select(Hotel.id).where(Hotel.name == name, Hotel.city == city)):
            continue
        area = areas[n % len(areas)]
        policy = "Hotel Moderate" if star >= 5 and n % 2 else "Hotel Flexible"
        hotel = Hotel(
            name=name, city=city, area=area, address=f"{rnd.randint(2, 180)}, {area} Main Road, {city}", latitude=Decimal(str(round(lat + rnd.uniform(-0.05, 0.05), 6))),
            longitude=Decimal(str(round(lon + rnd.uniform(-0.05, 0.05), 6))), star_rating=star, property_type=ptype,
            description=f"{name} is a fictional {star}-star {ptype.lower()} in {area}, {city}, created for this demonstration platform. Guests enjoy comfortable rooms, attentive service and easy access to {attractions[0]}.",
            checkin_time=time(14, 0), checkout_time=time(11, 0), policies="Government photo ID required at check-in. Unmarried couples welcome. Outside food not allowed. Early check-in subject to availability.",
            nearby_attractions=attractions, cancellation_policy_id=policy_ids[policy], avg_rating=Decimal(str(round(rnd.uniform(3.4 + star * 0.15, 4.4 + star * 0.07), 2))).quantize(Decimal("0.01")),
            rating_count=rnd.randint(40, 900), is_active=True,
        )
        hotel.avg_rating = min(Decimal("4.90"), hotel.avg_rating)
        db.add(hotel)
        db.flush()
        pool = ["WIFI", "AC", "LAUNDRY", "PARKING", "BREAKFAST"] + (["RESTAURANT", "BAR", "GYM", "BUSINESS", "ROOMSERVICE"] if star >= 4 else ["RESTAURANT"] if star == 3 else [])
        pool += (["POOL", "SPA", "AIRPORT", "KIDS"] if star >= 4 else []) + (["BEACH"] if city == "Goa" else []) + (["PETS"] if ptype in ("VILLA", "HOMESTAY", "RESORT") else [])
        for code in dict.fromkeys(pool):
            db.add(HotelAmenity(hotel_id=hotel.id, amenity_id=amenities[code]))
        for i, caption in enumerate(["Exterior", "Lobby", "Room"]):
            filename = f"{_slug(name)}-{_slug(city)}-{i + 1}.jpg"
            if not (media / filename).exists():
                _make_image(media / filename, name, f"{caption} - {area}, {city}", f"{name}{i}")
            db.add(HotelImage(hotel_id=hotel.id, filename=filename, caption=caption, sort_order=i, is_primary=i == 0))
        base = rnd.randint(lo, hi)
        for r, (rname, desc, bed, size, mult, max_adults, max_children, feats, ref) in enumerate(ROOM_TYPES):
            if star <= 2 and r == 2:
                continue
            price = Decimal(round(base * mult / 50) * 50)
            room = HotelRoom(hotel_id=hotel.id, name=rname, description=desc, bed_type=bed, size_sqm=size + star * 2, max_adults=max_adults, max_children=max_children, base_price=price,
                             extra_adult_charge=Decimal(round(base * 0.2 / 50) * 50), breakfast_included=star >= 4 or r == 2, refundable=True, total_rooms=rnd.randint(4, 12 if star <= 3 else 8), features=feats)
            db.add(room)
            db.flush()
            variants = [room]
            if r == 0:  # a cheaper, non-refundable rate plan of the cheapest room
                nr = HotelRoom(hotel_id=hotel.id, name=f"{rname} - Saver (non-refundable)", description=desc, bed_type=bed, size_sqm=size + star * 2, max_adults=max_adults,
                               max_children=max_children, base_price=Decimal(round(float(price) * 0.88 / 50) * 50), extra_adult_charge=room.extra_adult_charge, breakfast_included=False,
                               refundable=False, total_rooms=max(2, room.total_rooms // 2), features=feats)
                db.add(nr)
                db.flush()
                variants.append(nr)
            for v in variants:
                rows = [{"room_id": v.id, "stay_date": today + timedelta(days=d), "total_rooms": v.total_rooms, "booked_rooms": 0, "stop_sell": False} for d in range(window + 31)]
                stmt = mysql_insert(HotelRoomInventory).values(rows)
                db.execute(stmt.on_duplicate_key_update(room_id=stmt.inserted.room_id))
        created += 1
    db.flush()
    total = db.scalar(select(__import__("sqlalchemy").func.count()).select_from(Hotel))
    return {"hotels_created": created, "hotels_total": total, "cities": len(CITIES), "amenities": len(AMENITIES), "policies": list(policy_ids), "source": "SIMULATED"}
