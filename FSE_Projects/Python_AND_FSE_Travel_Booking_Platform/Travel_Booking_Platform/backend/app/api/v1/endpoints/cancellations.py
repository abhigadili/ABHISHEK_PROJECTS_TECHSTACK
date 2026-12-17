from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_permission
from app.core.permissions import user_has
from app.database.session import get_db
from app.models.user import User
from app.schemas.cancellation import CancellationOut, CancellationQuote, CancellationRequest, RefundAction, RefundOut
from app.schemas.common import Page
from app.services.cancellation_service import CancellationService
from app.services.refund_service import RefundService
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(tags=["Cancellations & Refunds"])


@router.get("/cancellations/quote", response_model=CancellationQuote)
def quote(booking_id: int, passenger_ids: list[int] | None = Query(None), rooms_to_cancel: int | None = Query(None, ge=1, le=9), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return CancellationService(db).quote(user, booking_id, passenger_ids, rooms_to_cancel)


@router.post("/cancellations", response_model=CancellationOut, status_code=201)
def cancel(data: CancellationRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = CancellationService(db)
    return svc.out(svc.cancel(user, data))


@router.get("/cancellations", response_model=Page[CancellationOut])
def list_cancellations(params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = CancellationService(db)
    rows, total = paginate(db, svc.list_stmt(user.id), params)
    return page_of([svc.out(c) for c in rows], total, params)


@router.get("/cancellations/{cancellation_id}", response_model=CancellationOut)
def get_cancellation(cancellation_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = CancellationService(db)
    return svc.out(svc.get_for_user(user, cancellation_id))


@router.get("/refunds", response_model=Page[RefundOut])
def list_refunds(status: str | None = Query(None, max_length=20), params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = RefundService(db)
    rows, total = paginate(db, svc.list_stmt(user.id, status), params)
    return page_of([svc.out(r) for r in rows], total, params)


@router.get("/refunds/{refund_id}", response_model=RefundOut)
def get_refund(refund_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = RefundService(db)
    return svc.out(svc.get_for_user(user, refund_id, staff=user_has(db, user, "refund:read_all")))


@router.post("/refunds/{refund_id}/refresh", response_model=RefundOut)
def refresh_refund(refund_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Asks the payment provider for the refund's current status (a refund is only 'successful' once the provider confirms it)."""
    svc = RefundService(db)
    refund = svc.get_for_user(user, refund_id, staff=user_has(db, user, "refund:read_all"))
    return svc.out(svc.process(refund.id))


@router.post("/refunds/{refund_id}/retry", response_model=RefundOut)
def retry_refund(refund_id: int, user: User = Depends(require_permission("refund:manage")), db: Session = Depends(get_db)):
    svc = RefundService(db)
    return svc.out(svc.retry(user, refund_id))


@router.post("/refunds/{refund_id}/reverse", response_model=RefundOut)
def reverse_refund(refund_id: int, data: RefundAction, user: User = Depends(require_permission("refund:manage")), db: Session = Depends(get_db)):
    svc = RefundService(db)
    return svc.out(svc.reverse(user, refund_id, data.reason))
