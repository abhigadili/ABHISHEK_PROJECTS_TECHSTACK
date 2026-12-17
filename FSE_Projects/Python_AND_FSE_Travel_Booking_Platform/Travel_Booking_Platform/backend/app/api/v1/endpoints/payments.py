from __future__ import annotations

from fastapi import APIRouter, Depends, Header, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user, require_permission
from app.core.exceptions import NotFoundError
from app.core.rate_limit import rate_limit
from app.database.session import get_db
from app.models.user import User
from app.schemas.common import Page
from app.schemas.payment import (
    MockGatewayRequest, PaymentFail, PaymentInitiate, PaymentInitiateResponse, PaymentOut, PaymentResult, PaymentVerify, ReconcileResult, TransactionOut,
)
from app.services.payment_service import PaymentService
from app.core.permissions import user_has
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(tags=["Payments"])


@router.post("/payments/initiate", response_model=PaymentInitiateResponse, status_code=201, dependencies=[Depends(rate_limit("payment", 20, 60))])
def initiate(data: PaymentInitiate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return PaymentService(db).initiate(user, data.order_id, data.idempotency_key, data.method)


@router.post("/payments/verify", response_model=PaymentResult, dependencies=[Depends(rate_limit("payment", 20, 60))])
def verify(data: PaymentVerify, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return PaymentService(db).verify(user, data.payment_id, data.provider_payment_id, data.signature)


@router.post("/payments/failure", response_model=PaymentResult)
def report_failure(data: PaymentFail, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return PaymentService(db).fail(user, data.payment_id, data.reason)


@router.post("/payments/{payment_id}/mock-gateway", tags=["Simulated gateway"])
def mock_gateway(payment_id: int, data: MockGatewayRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """SIMULATED gateway. Returns a server-signed callback the client then submits to /payments/verify like a real gateway result. Disabled unless PAYMENT_MODE=mock."""
    if settings.payment_mode != "mock":
        raise NotFoundError("Not found", code="not_found")
    return PaymentService(db).mock_gateway(user, payment_id, data.outcome)


@router.get("/payments", response_model=Page[PaymentOut])
def history(params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows, total = paginate(db, PaymentService(db).history_stmt(user.id), params)
    return page_of([PaymentOut.model_validate(p) for p in rows], total, params)


@router.get("/payments/{payment_id}", response_model=PaymentOut)
def get_payment(payment_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return PaymentService(db).get_for_user(user, payment_id, staff=user_has(db, user, "payment:read_all"))


@router.get("/payments/{payment_id}/transactions", response_model=list[TransactionOut])
def transactions(payment_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    svc = PaymentService(db)
    payment = svc.get_for_user(user, payment_id, staff=user_has(db, user, "payment:read_all"))
    return svc.transactions(payment.id)


@router.post("/payments/{payment_id}/reconcile", response_model=ReconcileResult)
def reconcile(payment_id: int, user: User = Depends(require_permission("refund:manage")), db: Session = Depends(get_db)):
    return PaymentService(db).reconcile(payment_id, user)


@router.post("/payments/webhooks/{provider}", include_in_schema=True, tags=["Webhooks"])
async def webhook(provider: str, request: Request, x_razorpay_signature: str | None = Header(None), stripe_signature: str | None = Header(None), x_mock_signature: str | None = Header(None),
                  db: Session = Depends(get_db)):
    """Server-to-server provider callbacks. The signature is verified over the raw body; events are de-duplicated by event id."""
    body = await request.body()
    return PaymentService(db).handle_webhook(provider, body, x_razorpay_signature or stripe_signature or x_mock_signature)
