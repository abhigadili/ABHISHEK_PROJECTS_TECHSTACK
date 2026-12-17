"""Realistic (but SIMULATED) Indian railway data: stations, trains, stops, classes and fares."""
from __future__ import annotations

from datetime import time
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.train import Train, TrainClass, TrainStation, TrainStop
from scripts.seed.common_seed import seed_train_policy

STATIONS = [
    ("NDLS", "New Delhi", "Delhi", "Delhi"), ("BCT", "Mumbai Central", "Mumbai", "Maharashtra"), ("MAS", "Chennai Central", "Chennai", "Tamil Nadu"), ("HWH", "Howrah Junction", "Kolkata", "West Bengal"),
    ("SBC", "KSR Bengaluru City", "Bengaluru", "Karnataka"), ("SC", "Secunderabad Junction", "Hyderabad", "Telangana"), ("ADI", "Ahmedabad Junction", "Ahmedabad", "Gujarat"),
    ("JP", "Jaipur Junction", "Jaipur", "Rajasthan"), ("PUNE", "Pune Junction", "Pune", "Maharashtra"), ("LKO", "Lucknow Charbagh", "Lucknow", "Uttar Pradesh"), ("CNB", "Kanpur Central", "Kanpur", "Uttar Pradesh"),
    ("BPL", "Bhopal Junction", "Bhopal", "Madhya Pradesh"), ("NGP", "Nagpur Junction", "Nagpur", "Maharashtra"), ("PNBE", "Patna Junction", "Patna", "Bihar"), ("GHY", "Guwahati", "Guwahati", "Assam"),
    ("ERS", "Ernakulam Junction", "Kochi", "Kerala"), ("TVC", "Thiruvananthapuram Central", "Thiruvananthapuram", "Kerala"), ("CBE", "Coimbatore Junction", "Coimbatore", "Tamil Nadu"),
    ("VSKP", "Visakhapatnam Junction", "Visakhapatnam", "Andhra Pradesh"), ("BBS", "Bhubaneswar", "Bhubaneswar", "Odisha"), ("ASR", "Amritsar Junction", "Amritsar", "Punjab"), ("CDG", "Chandigarh", "Chandigarh", "Chandigarh"),
    ("GWL", "Gwalior Junction", "Gwalior", "Madhya Pradesh"), ("AGC", "Agra Cantt", "Agra", "Uttar Pradesh"), ("MTJ", "Mathura Junction", "Mathura", "Uttar Pradesh"), ("KOTA", "Kota Junction", "Kota", "Rajasthan"),
    ("RTM", "Ratlam Junction", "Ratlam", "Madhya Pradesh"), ("BRC", "Vadodara Junction", "Vadodara", "Gujarat"), ("ST", "Surat", "Surat", "Gujarat"), ("KYN", "Kalyan Junction", "Kalyan", "Maharashtra"),
    ("WL", "Warangal", "Warangal", "Telangana"), ("VJA", "Vijayawada Junction", "Vijayawada", "Andhra Pradesh"), ("RJY", "Rajahmundry", "Rajahmundry", "Andhra Pradesh"), ("KGP", "Kharagpur Junction", "Kharagpur", "West Bengal"),
    ("DHN", "Dhanbad Junction", "Dhanbad", "Jharkhand"), ("MGS", "Pt. Deen Dayal Upadhyaya Jn", "Mughalsarai", "Uttar Pradesh"), ("ALD", "Prayagraj Junction", "Prayagraj", "Uttar Pradesh"), ("JBP", "Jabalpur Junction", "Jabalpur", "Madhya Pradesh"),
    ("ET", "Itarsi Junction", "Itarsi", "Madhya Pradesh"), ("SA", "Salem Junction", "Salem", "Tamil Nadu"), ("TPJ", "Tiruchirappalli Junction", "Tiruchirappalli", "Tamil Nadu"), ("MDU", "Madurai Junction", "Madurai", "Tamil Nadu"),
]
# (number, name, type, depart "HH:MM", running days Mon..Sun, pantry, avg km/h, [(station, cumulative km, halt min)], classes)
RAJ = ["1A", "2A", "3A"]
TRAINS = [
    ("12951", "Mumbai Rajdhani Express", "RAJDHANI", "16:35", "1111111", True, 85, [("BCT", 0, 0), ("ST", 263, 5), ("BRC", 392, 5), ("RTM", 635, 5), ("KOTA", 919, 5), ("NDLS", 1384, 0)], RAJ),
    ("12952", "New Delhi Mumbai Rajdhani", "RAJDHANI", "16:55", "1111111", True, 85, [("NDLS", 0, 0), ("KOTA", 465, 5), ("RTM", 749, 5), ("BRC", 992, 5), ("ST", 1121, 5), ("BCT", 1384, 0)], RAJ),
    ("12301", "Howrah Rajdhani", "RAJDHANI", "16:50", "1111111", True, 82, [("HWH", 0, 0), ("DHN", 259, 3), ("MGS", 532, 5), ("ALD", 647, 5), ("CNB", 840, 5), ("NDLS", 1451, 0)], RAJ),
    ("12302", "New Delhi Howrah Rajdhani", "RAJDHANI", "16:55", "1111111", True, 82, [("NDLS", 0, 0), ("CNB", 440, 5), ("ALD", 634, 5), ("MGS", 749, 5), ("DHN", 1022, 3), ("HWH", 1451, 0)], RAJ),
    ("12001", "Bhopal Shatabdi", "SHATABDI", "06:00", "1111110", True, 80, [("NDLS", 0, 0), ("AGC", 195, 2), ("GWL", 313, 2), ("BPL", 701, 0)], ["CC", "1A"]),
    ("12002", "New Delhi Shatabdi", "SHATABDI", "06:15", "1111111", True, 80, [("NDLS", 0, 0), ("CDG", 244, 3), ("ASR", 449, 0)], ["CC", "1A"]),
    ("12009", "Shatabdi Express", "SHATABDI", "06:25", "1111101", True, 78, [("BCT", 0, 0), ("ST", 263, 5), ("BRC", 392, 5), ("ADI", 491, 0)], ["CC", "1A"]),
    ("12621", "Tamil Nadu Express", "SUPERFAST", "22:00", "1111111", True, 62, [("NDLS", 0, 0), ("AGC", 195, 3), ("GWL", 313, 3), ("BPL", 701, 5), ("NGP", 1090, 5), ("WL", 1570, 3), ("VJA", 1970, 5), ("MAS", 2182, 0)], ["SL", "3A", "2A", "1A"]),
    ("12622", "Tamil Nadu Express Down", "SUPERFAST", "22:30", "1111111", True, 62, [("MAS", 0, 0), ("VJA", 432, 5), ("WL", 612, 3), ("NGP", 1092, 5), ("BPL", 1481, 5), ("NDLS", 2182, 0)], ["SL", "3A", "2A", "1A"]),
    ("12627", "Karnataka Express", "SUPERFAST", "19:20", "1111111", True, 60, [("SBC", 0, 0), ("SC", 575, 10), ("NGP", 1130, 5), ("BPL", 1529, 5), ("NDLS", 2358, 0)], ["SL", "3A", "2A", "1A"]),
    ("12723", "Telangana Express", "SUPERFAST", "06:50", "1111111", True, 62, [("SC", 0, 0), ("WL", 150, 3), ("NGP", 575, 5), ("BPL", 971, 5), ("NDLS", 1661, 0)], ["SL", "3A", "2A"]),
    ("12259", "Duronto Express", "DURONTO", "23:00", "0101010", True, 78, [("HWH", 0, 0), ("BBS", 440, 3), ("VSKP", 870, 5), ("VJA", 1158, 3), ("MAS", 1660, 0)], ["SL", "3A", "2A", "1A"]),
    ("12009A", "Ahmedabad Jaipur Intercity", "EXPRESS", "07:30", "1111100", False, 58, [("ADI", 0, 0), ("JP", 656, 0)], ["SL", "3A", "CC"]),
    ("22691", "Rajdhani Bengaluru", "RAJDHANI", "20:00", "1010101", True, 80, [("SBC", 0, 0), ("SC", 575, 8), ("NGP", 1130, 5), ("NDLS", 2358, 0)], RAJ),
    ("12723A", "Kerala Express", "SUPERFAST", "11:15", "1111111", True, 60, [("NDLS", 0, 0), ("BPL", 701, 5), ("NGP", 1090, 5), ("VJA", 1500, 5), ("MAS", 2182, 5), ("CBE", 2570, 5), ("ERS", 2800, 5), ("TVC", 3040, 0)], ["SL", "3A", "2A", "1A"]),
    ("12625", "Kerala Superfast", "SUPERFAST", "11:00", "1111111", True, 58, [("TVC", 0, 0), ("ERS", 220, 5), ("CBE", 400, 5), ("MAS", 850, 5), ("NDLS", 3040, 0)], ["SL", "3A", "2A"]),
    ("12423", "Dibrugarh Rajdhani", "RAJDHANI", "17:30", "1111111", True, 70, [("NDLS", 0, 0), ("LKO", 510, 5), ("PNBE", 1000, 5), ("GHY", 1900, 0)], RAJ),
    ("12019", "Lucknow Shatabdi", "SHATABDI", "06:10", "1111101", True, 78, [("NDLS", 0, 0), ("CNB", 440, 3), ("LKO", 512, 0)], ["CC", "1A"]),
    ("12839", "Howrah Mail", "MAIL", "20:15", "1111111", True, 55, [("HWH", 0, 0), ("KGP", 116, 3), ("BBS", 440, 3), ("VSKP", 870, 5), ("VJA", 1158, 5), ("MAS", 1660, 0)], ["SL", "3A", "2A"]),
    ("12163", "Pune Mumbai Deccan Queen", "EXPRESS", "07:15", "1111111", False, 50, [("PUNE", 0, 0), ("KYN", 150, 2), ("BCT", 192, 0)], ["CC", "2S"]),
    ("12033", "Kanpur Shatabdi", "SHATABDI", "06:00", "1111111", True, 75, [("LKO", 0, 0), ("CNB", 72, 2), ("NDLS", 512, 0)], ["CC", "1A"]),
    ("12801", "Purushottam Express", "SUPERFAST", "21:40", "1111111", True, 58, [("NDLS", 0, 0), ("ALD", 634, 5), ("MGS", 749, 5), ("PNBE", 998, 5), ("HWH", 1451, 0)], ["SL", "3A", "2A", "1A"]),
    ("16021", "Kaveri Express", "EXPRESS", "21:00", "1111111", False, 52, [("MAS", 0, 0), ("SA", 340, 5), ("TPJ", 440, 5), ("MDU", 560, 0)], ["SL", "3A", "2S"]),
    ("12674", "Cheran Express", "SUPERFAST", "22:00", "1111111", True, 55, [("MAS", 0, 0), ("SA", 340, 5), ("CBE", 495, 0)], ["SL", "3A", "CC", "2S"]),
]
# class -> (base fare, rate/km, reservation charge, superfast charge, coaches, seats/coach, AC)
CLASS_SPEC = {"SL": (40, 0.55, 20, 30, 10, 72, False), "3A": (110, 1.45, 40, 45, 6, 64, True), "2A": (190, 2.10, 50, 45, 3, 46, True), "1A": (330, 3.50, 60, 75, 1, 24, True), "CC": (70, 1.30, 40, 45, 3, 78, True), "2S": (25, 0.40, 15, 15, 5, 108, False)}
TYPE_MULT = {"RAJDHANI": Decimal("1.25"), "SHATABDI": Decimal("1.2"), "DURONTO": Decimal("1.15"), "SUPERFAST": Decimal("1.0"), "MAIL": Decimal("0.95"), "EXPRESS": Decimal("0.9")}


def seed_trains(db: Session) -> dict:
    policy = seed_train_policy(db)
    stations = {}
    for code, name, city, state in STATIONS:
        s = db.scalar(select(TrainStation).where(TrainStation.code == code))
        if s is None:
            s = TrainStation(code=code, name=name, city=city, state=state)
            db.add(s)
            db.flush()
        stations[code] = s
    created = 0
    for number, name, typ, dep, days, pantry, speed, stops, classes in TRAINS:
        if db.scalar(select(Train.id).where(Train.number == number)):
            continue
        h, m = map(int, dep.split(":"))
        train = Train(number=number, name=name, train_type=typ, source_station_id=stations[stops[0][0]].id, destination_station_id=stations[stops[-1][0]].id, departure_time=time(h, m),
                      running_days=days, pantry_available=pantry, is_active=True, avg_rating=Decimal("4.1") if typ in ("RAJDHANI", "SHATABDI") else Decimal("3.7"), rating_count=120)
        db.add(train)
        db.flush()
        for seq, (code, km, halt) in enumerate(stops, 1):
            arrive = int(km / speed * 60) + seq * 2
            depart = arrive + halt
            db.add(TrainStop(train_id=train.id, station_id=stations[code].id, sequence=seq, arrival_offset_min=None if seq == 1 else arrive, departure_offset_min=None if seq == len(stops) else (0 if seq == 1 else depart), distance_km=km))
        mult = TYPE_MULT[typ]
        for cc in classes:
            base, rate, resv, sf, coaches, per_coach, ac = CLASS_SPEC[cc]
            db.add(TrainClass(train_id=train.id, class_code=cc, coaches=coaches, seats_per_coach=per_coach, base_fare=Decimal(base), rate_per_km=(Decimal(str(rate)) * mult).quantize(Decimal("0.0001")), reservation_charge=Decimal(resv),
                              superfast_charge=Decimal(sf if typ != "EXPRESS" and typ != "MAIL" else 0), is_ac=ac, cancellation_policy_id=policy.id))
        created += 1
    db.flush()
    return {"stations": len(STATIONS), "trains_created": created}
