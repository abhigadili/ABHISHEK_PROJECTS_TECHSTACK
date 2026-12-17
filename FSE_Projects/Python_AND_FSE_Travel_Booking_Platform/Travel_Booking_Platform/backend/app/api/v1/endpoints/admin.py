from __future__ import annotations

from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import Response
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.dependencies import client_ip, get_current_user, require_permission
from app.core.exceptions import BadRequestError, NotFoundError
from app.core.permissions import ROLE_DESCRIPTIONS, ROLE_PERMISSIONS, sync_roles_and_permissions
from app.database.session import get_db
from app.models.audit_log import AppSetting, AuditLog
from app.models.booking import Booking
from app.models.offer import Coupon, Offer
from app.models.payment import Payment
from app.models.refund import Refund
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.admin import AdminBookingRow, AdminUserOut, AuditLogOut, DashboardOut, RoleOut, SettingIn, SettingOut
from app.schemas.cancellation import RefundOut
from app.schemas.common import Message, Page
from app.schemas.offer import CouponIn, CouponOut, CouponUpdate, OfferIn, OfferOut
from app.schemas.payment import PaymentOut
from app.schemas.user import AdminUserCreate, AdminUserUpdate, RoleAssignment
from app.services import audit_service
from app.services.offer_service import OfferService
from app.services.pricing_service import DEFAULT_SETTINGS
from app.services.refund_service import RefundService
from app.services.report_service import KINDS, ReportService, to_csv, to_pdf, to_xlsx
from app.services.user_service import UserService
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(prefix="/admin", tags=["Admin"])
reports = APIRouter(prefix="/reports", tags=["Reports"])


def _user_out(u: User) -> AdminUserOut:
    return AdminUserOut(id=u.id, email=u.email, full_name=u.full_name, phone=u.phone, is_active=u.is_active, is_email_verified=u.is_email_verified, roles=u.role_names, last_login_at=u.last_login_at, created_at=u.created_at)


# ------------------------------------------------------------------ dashboard
@router.get("/dashboard", response_model=DashboardOut)
def dashboard(days: int = Query(14, ge=7, le=60), _: User = Depends(require_permission("admin:dashboard")), db: Session = Depends(get_db)):
    return ReportService(db).dashboard(days)


# ------------------------------------------------------------------ users and roles
@router.get("/users", response_model=Page[AdminUserOut])
def users(q: str | None = Query(None, max_length=60), role: str | None = None, active: bool | None = None, params: PageParams = Depends(), _: User = Depends(require_permission("user:read")), db: Session = Depends(get_db)):
    rows, total = paginate(db, UserRepository(db).list_users(q, role, active), params)
    return page_of([_user_out(u) for u in rows], total, params)


@router.post("/users", response_model=AdminUserOut, status_code=201)
def create_user(data: AdminUserCreate, request: Request, actor: User = Depends(require_permission("user:manage")), db: Session = Depends(get_db)):
    return _user_out(UserService(db).admin_create(actor, data, client_ip(request)))


@router.get("/users/{user_id}", response_model=AdminUserOut)
def get_user(user_id: int, _: User = Depends(require_permission("user:read")), db: Session = Depends(get_db)):
    user = UserRepository(db).get_active(user_id)
    if user is None:
        raise NotFoundError("User not found", code="user_not_found")
    return _user_out(user)


@router.patch("/users/{user_id}", response_model=AdminUserOut)
def update_user(user_id: int, data: AdminUserUpdate, request: Request, actor: User = Depends(require_permission("user:manage")), db: Session = Depends(get_db)):
    return _user_out(UserService(db).admin_update(actor, user_id, data, client_ip(request)))


@router.put("/users/{user_id}/roles", response_model=AdminUserOut)
def assign_roles(user_id: int, data: RoleAssignment, request: Request, actor: User = Depends(require_permission("role:assign_staff", "role:manage")), db: Session = Depends(get_db)):
    return _user_out(UserService(db).assign_roles(actor, user_id, data.roles, client_ip(request)))


@router.get("/roles", response_model=list[RoleOut])
def roles(_: User = Depends(require_permission("user:read", "role:manage")), db: Session = Depends(get_db)):
    return [RoleOut(name=str(name), description=ROLE_DESCRIPTIONS.get(name, ""), permissions=sorted(perms)) for name, perms in ROLE_PERMISSIONS.items()]


# ------------------------------------------------------------------ bookings, payments, refunds
@router.get("/bookings", response_model=Page[AdminBookingRow])
def all_bookings(q: str | None = Query(None, max_length=60), category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None, status: str | None = Query(None, max_length=24), params: PageParams = Depends(),
                 _: User = Depends(require_permission("booking:read_all")), db: Session = Depends(get_db)):
    stmt = select(Booking, User.full_name, User.email).join(User, User.id == Booking.user_id).order_by(Booking.id.desc())
    if category:
        stmt = stmt.where(Booking.category == category)
    if status:
        stmt = stmt.where(Booking.status == status)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Booking.booking_ref.like(like), Booking.summary.like(like), User.email.like(like), User.full_name.like(like)))
    rows, total = paginate(db, stmt, params, scalars=False)
    return page_of([AdminBookingRow(id=b.id, booking_ref=b.booking_ref, category=b.category, status=b.status, summary=b.summary, customer=name, customer_email=email, total_amount=b.total_amount,
                                    refunded_amount=b.refunded_amount, travel_start=b.travel_start, created_at=b.created_at) for b, name, email in rows], total, params)


@router.get("/payments", response_model=Page[PaymentOut])
def all_payments(status: str | None = Query(None, max_length=12), params: PageParams = Depends(), _: User = Depends(require_permission("payment:read_all")), db: Session = Depends(get_db)):
    stmt = select(Payment).order_by(Payment.id.desc())
    if status:
        stmt = stmt.where(Payment.status == status)
    rows, total = paginate(db, stmt, params)
    return page_of([PaymentOut.model_validate(p) for p in rows], total, params)


@router.get("/refunds", response_model=Page[RefundOut])
def all_refunds(status: str | None = Query(None, max_length=12), params: PageParams = Depends(), _: User = Depends(require_permission("refund:read_all")), db: Session = Depends(get_db)):
    svc = RefundService(db)
    rows, total = paginate(db, svc.list_stmt(None, status), params)
    return page_of([svc.out(r) for r in rows], total, params)


# ------------------------------------------------------------------ coupons and offers
@router.get("/coupons", response_model=Page[CouponOut])
def coupons(params: PageParams = Depends(), _: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    rows, total = paginate(db, select(Coupon).order_by(Coupon.id.desc()), params)
    return page_of([CouponOut.model_validate(c) for c in rows], total, params)


@router.post("/coupons", response_model=CouponOut, status_code=201)
def create_coupon(data: CouponIn, actor: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    return OfferService(db).create_coupon(actor.id, data)


@router.patch("/coupons/{coupon_id}", response_model=CouponOut)
def update_coupon(coupon_id: int, data: CouponUpdate, actor: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    return OfferService(db).update_coupon(actor.id, coupon_id, data)


@router.get("/offers", response_model=list[OfferOut])
def offers(_: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    return [OfferOut.model_validate(o) for o in db.scalars(select(Offer).order_by(Offer.sort_order, Offer.id))]


@router.post("/offers", response_model=OfferOut, status_code=201)
def create_offer(data: OfferIn, actor: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    return OfferService(db).create_offer(actor.id, data)


@router.put("/offers/{offer_id}", response_model=OfferOut)
def update_offer(offer_id: int, data: OfferIn, actor: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    return OfferService(db).update_offer(actor.id, offer_id, data)


@router.delete("/offers/{offer_id}", response_model=Message)
def delete_offer(offer_id: int, actor: User = Depends(require_permission("coupon:manage")), db: Session = Depends(get_db)):
    OfferService(db).delete_offer(actor.id, offer_id)
    return Message(message="Offer deleted.")


# ------------------------------------------------------------------ pricing settings and audit
@router.get("/settings", response_model=list[SettingOut])
def settings_list(_: User = Depends(require_permission("pricing:manage")), db: Session = Depends(get_db)):
    return list(db.scalars(select(AppSetting).order_by(AppSetting.key)))


@router.put("/settings/{key}", response_model=SettingOut)
def update_setting(key: str, data: SettingIn, actor: User = Depends(require_permission("pricing:manage")), db: Session = Depends(get_db)):
    setting = db.get(AppSetting, key)
    if setting is None or key not in DEFAULT_SETTINGS:
        raise NotFoundError("Unknown setting", code="setting_not_found")
    if DEFAULT_SETTINGS[key][0] in ("true", "false"):
        if data.value not in ("true", "false"):
            raise BadRequestError("This setting must be 'true' or 'false'.", code="invalid_setting")
    else:
        try:
            if float(data.value) < 0:
                raise ValueError
        except ValueError:
            raise BadRequestError("Setting values must be non-negative numbers.", code="invalid_setting") from None
    old, setting.value = setting.value, data.value
    audit_service.record(db, actor.id, "setting.update", "setting", None, {"key": key, "from": old, "to": data.value})
    db.commit()
    return setting


@router.get("/audit-logs", response_model=Page[AuditLogOut])
def audit_logs(action: str | None = Query(None, max_length=60), entity_type: str | None = Query(None, max_length=40), actor_id: int | None = None, params: PageParams = Depends(),
               _: User = Depends(require_permission("audit:view")), db: Session = Depends(get_db)):
    stmt = select(AuditLog).order_by(AuditLog.id.desc())
    if action:
        stmt = stmt.where(AuditLog.action.like(f"{action}%"))
    if entity_type:
        stmt = stmt.where(AuditLog.entity_type == entity_type)
    if actor_id:
        stmt = stmt.where(AuditLog.actor_user_id == actor_id)
    rows, total = paginate(db, stmt, params)
    return page_of([AuditLogOut.model_validate(a) for a in rows], total, params)


# ------------------------------------------------------------------ reports (separate router, /reports)
@reports.get("/{kind}")
def report(kind: str, format: Literal["json", "csv", "xlsx", "pdf"] = "json", start: date | None = None, end: date | None = None, category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None,
           actor: User = Depends(require_permission("report:view")), db: Session = Depends(get_db)):
    title, headers, rows = ReportService(db).build(kind, actor, start, end, category)
    audit_service.record(db, actor.id, "report.export", "report", None, {"kind": kind, "format": format, "rows": len(rows)})
    db.commit()
    if format == "json":
        return {"title": title, "headers": headers, "rows": rows[:500], "total_rows": len(rows)}
    name = f"{kind}-report"
    if format == "csv":
        return Response(to_csv(headers, rows), media_type="text/csv; charset=utf-8", headers={"Content-Disposition": f'attachment; filename="{name}.csv"'})
    if format == "xlsx":
        return Response(to_xlsx(title, headers, rows), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={"Content-Disposition": f'attachment; filename="{name}.xlsx"'})
    return Response(to_pdf(title, headers, rows), media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{name}.pdf"'})
