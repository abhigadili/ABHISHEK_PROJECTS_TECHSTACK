from __future__ import annotations

from typing import Any

from fastapi import Query
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session


class PageParams:
    def __init__(self, page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100)):
        self.page = page
        self.page_size = page_size

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size


def paginate(db: Session, stmt: Select, params: PageParams, scalars: bool = True) -> tuple[list[Any], int]:
    total = db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
    result = db.execute(stmt.limit(params.page_size).offset(params.offset))
    return (list(result.scalars().unique()) if scalars else list(result.all())), total


def page_of(items: list[Any], total: int, params: PageParams) -> dict:
    pages = (total + params.page_size - 1) // params.page_size
    return {"items": items, "total": total, "page": params.page, "page_size": params.page_size, "pages": pages}
