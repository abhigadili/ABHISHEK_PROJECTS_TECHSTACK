"""Search history and wishlist."""
from __future__ import annotations

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestError, NotFoundError
from app.models.notification import SearchHistory, Wishlist
from app.utils.datetime_utils import utcnow

HISTORY_LIMIT = 30


def record_search(db: Session, user_id: int, category: str, params: dict, result_count: int | None = None) -> None:
    """Best effort: never fails a search. Keeps the most recent searches per user and de-duplicates identical ones."""
    try:
        label = " → ".join(str(v) for k, v in params.items() if k in ("from", "to", "city", "origin", "destination") and v) or category.title()
        if params.get("date") or params.get("check_in"):
            label += f" · {params.get('date') or params.get('check_in')}"
        db.execute(delete(SearchHistory).where(SearchHistory.user_id == user_id, SearchHistory.category == category, SearchHistory.label == label))
        db.add(SearchHistory(user_id=user_id, category=category, label=label[:200], params={**params, "results": result_count}, created_at=utcnow()))
        ids = list(db.scalars(select(SearchHistory.id).where(SearchHistory.user_id == user_id).order_by(SearchHistory.id.desc()).offset(HISTORY_LIMIT)))
        if ids:
            db.execute(delete(SearchHistory).where(SearchHistory.id.in_(ids)))
        db.commit()
    except Exception:
        db.rollback()


def list_history(db: Session, user_id: int, category: str | None = None, limit: int = 15) -> list[SearchHistory]:
    stmt = select(SearchHistory).where(SearchHistory.user_id == user_id).order_by(SearchHistory.id.desc()).limit(limit)
    return list(db.scalars(stmt.where(SearchHistory.category == category) if category else stmt))


def clear_history(db: Session, user_id: int) -> None:
    db.execute(delete(SearchHistory).where(SearchHistory.user_id == user_id))
    db.commit()


ITEM_TYPES = {"HOTEL", "BUS_OPERATOR", "AIRLINE", "ROUTE", "DESTINATION"}


def list_wishlist(db: Session, user_id: int, item_type: str | None = None) -> list[Wishlist]:
    stmt = select(Wishlist).where(Wishlist.user_id == user_id).order_by(Wishlist.id.desc())
    return list(db.scalars(stmt.where(Wishlist.item_type == item_type) if item_type else stmt))


def add_wishlist(db: Session, user_id: int, item_type: str, ref_key: str, label: str, meta: dict) -> Wishlist:
    if item_type not in ITEM_TYPES:
        raise BadRequestError("Unsupported wishlist item type.", code="invalid_item_type")
    if db.scalar(select(func.count()).select_from(Wishlist).where(Wishlist.user_id == user_id)) >= 200:
        raise BadRequestError("Your wishlist is full (200 items).", code="wishlist_full")
    existing = db.scalar(select(Wishlist).where(Wishlist.user_id == user_id, Wishlist.item_type == item_type, Wishlist.ref_key == ref_key))
    if existing:
        return existing  # idempotent
    item = Wishlist(user_id=user_id, item_type=item_type, ref_key=ref_key, label=label, meta=meta, created_at=utcnow())
    db.add(item)
    db.commit()
    return item


def remove_wishlist(db: Session, user_id: int, item_id: int) -> None:
    item = db.scalar(select(Wishlist).where(Wishlist.id == item_id, Wishlist.user_id == user_id))
    if item is None:
        raise NotFoundError("Wishlist item not found", code="wishlist_not_found")
    db.delete(item)
    db.commit()
