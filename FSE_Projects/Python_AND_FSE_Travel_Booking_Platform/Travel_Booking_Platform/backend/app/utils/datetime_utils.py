from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from app.core.config import settings

DAY_CODES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def local_today(tz: ZoneInfo | None = None) -> date:
    return datetime.now(tz or settings.tz).date()


def to_utc(value: datetime) -> datetime:
    return value.astimezone(timezone.utc)


def combine_local(day: date, at: time, tz: ZoneInfo | None = None, plus_minutes: int = 0) -> datetime:
    """Local date + wall-clock time (+ offset) in the given zone, returned as aware UTC."""
    local = datetime.combine(day, at, tzinfo=tz or settings.tz) + timedelta(minutes=plus_minutes)
    return local.astimezone(timezone.utc)


def runs_on(running_days: str, day: date) -> bool:
    """running_days is a 7-char Mon..Sun flag string such as '1111100'."""
    return len(running_days) == 7 and running_days[day.weekday()] == "1"


def running_days_labels(running_days: str) -> list[str]:
    return [DAY_CODES[i] for i, flag in enumerate(running_days) if flag == "1"]


def hours_until(moment: datetime, now: datetime | None = None) -> float:
    return (moment - (now or utcnow())).total_seconds() / 3600


def format_duration(minutes: int) -> str:
    return f"{minutes // 60}h {minutes % 60:02d}m"


def age_on(birth: date, on: date) -> int:
    return on.year - birth.year - ((on.month, on.day) < (birth.month, birth.day))
