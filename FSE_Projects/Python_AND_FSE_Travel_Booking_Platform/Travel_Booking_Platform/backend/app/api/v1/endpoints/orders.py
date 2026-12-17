from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.common import Page
from app.schemas.offer import CouponOut, OfferOut, RedemptionOut
from app.schemas.order import CouponPreview, CouponPreviewRequest, OrderCreate, OrderOut
from app.services.offer_service import OfferService
from app.services.order_service import OrderService
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(tags=["Orders & Coupons"])


@router.post("/orders", response_model=OrderOut, status_code=201)
def create_order(data: OrderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = OrderService(db)
    return svc.out(svc.create(user, data.booking_ids, data.coupon_code, data.idempotency_key))


@router.get("/orders", response_model=Page[OrderOut])
def list_orders(status: str | None = Query(None, max_length=24), params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = OrderService(db)
    rows, total = paginate(db, svc.list_stmt(user.id, status), params)
    return page_of([svc.out(o) for o in rows], total, params)


@router.get("/orders/{order_id}", response_model=OrderOut)
def get_order(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = OrderService(db)
    return svc.out(svc.get_for_user(user, order_id))


@router.post("/orders/{order_id}/discard", response_model=OrderOut)
def discard_order(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = OrderService(db)
    return svc.out(svc.cancel_unpaid(user, order_id))


@router.get("/orders/{order_id}/invoice")
def invoice(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    from app.services.ticket_service import TicketService

    order = OrderService(db).get_for_user(user, order_id)
    pdf, name = TicketService(db).invoice_pdf(order)
    return Response(pdf, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{name}"'})


@router.post("/coupons/validate", response_model=CouponPreview)
def validate_coupon(data: CouponPreviewRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return OrderService(db).preview_coupon(user, data.code, data.booking_ids)


@router.get("/coupons", response_model=list[CouponOut])
def available_coupons(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return OfferService(db).available_coupons(user.id)


@router.get("/coupons/history", response_model=Page[RedemptionOut])
def coupon_history(params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = OfferService(db)
    rows, total = paginate(db, svc.history(user.id), params)
    from app.models.offer import Coupon

    out = []
    for r in rows:
        item = RedemptionOut.model_validate(r)
        coupon = db.get(Coupon, r.coupon_id)
        item.code = coupon.code if coupon else None
        out.append(item)
    return page_of(out, total, params)


@router.get("/offers", response_model=list[OfferOut])
def offers(category: str | None = Query(None, pattern="^(TRAIN|BUS|FLIGHT|HOTEL)$"), db: Session = Depends(get_db)):
    from app.models.offer import Coupon

    out = []
    for o in OfferService(db).active_offers(category):
        item = OfferOut.model_validate(o)
        coupon = db.get(Coupon, o.coupon_id) if o.coupon_id else None
        item.coupon_code = coupon.code if coupon else None
        out.append(item)
    return out
