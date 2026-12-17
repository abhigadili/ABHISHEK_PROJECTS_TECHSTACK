"""Operational reports and the admin dashboard. Exports: CSV, XLSX (openpyxl) and PDF (reportlab)."""
from __future__ import annotations

import csv
import io
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import BadRequestError
from app.core.permissions import user_has
from app.models.booking import Booking, Reservation
from app.models.cancellation import Cancellation
from app.models.enums import BookingStatus as S
from app.models.payment import Payment
from app.models.refund import Refund
from app.models.user import User
from app.schemas.admin import DashboardOut, SeriesPoint
from app.services.category import get_adapter
from app.utils.datetime_utils import utcnow

MAX_ROWS = 10000
SOLD = [S.CONFIRMED, S.CANCEL_REQUESTED, S.PARTIALLY_CANCELLED, S.CANCELLED, S.REFUND_PENDING, S.PARTIALLY_REFUNDED, S.REFUNDED]
KINDS = {"bookings", "revenue", "cancellations", "refunds", "payments"}


def _day_bounds(d: date) -> datetime:
    return datetime.combine(d, time.min, tzinfo=settings.tz).astimezone(utcnow().tzinfo)


class ReportService:
    def __init__(self, db: Session):
        self.db = db

    # ------------------------------------------------------------------ dashboard
    def dashboard(self, days: int = 14) -> DashboardOut:
        db, now = self.db, utcnow()
        today = _day_bounds(now.astimezone(settings.tz).date())
        total_users = db.scalar(select(func.count()).select_from(User).where(User.deleted_at.is_(None))) or 0
        new_users = db.scalar(select(func.count()).select_from(User).where(User.created_at >= now - timedelta(days=7))) or 0
        by_status = dict(db.execute(select(Booking.status, func.count()).group_by(Booking.status)).all())
        by_cat = dict(db.execute(select(Booking.category, func.count()).where(Booking.status.in_(SOLD)).group_by(Booking.category)).all())
        rev_cat = {k: float(v) for k, v in db.execute(select(Booking.category, func.coalesce(func.sum(Booking.total_amount), 0)).where(Booking.status.in_(SOLD)).group_by(Booking.category)).all()}
        gross = db.scalar(select(func.coalesce(func.sum(Payment.amount), 0)).where(Payment.status == "SUCCESS")) or Decimal(0)
        refunded = db.scalar(select(func.coalesce(func.sum(Refund.amount), 0)).where(Refund.status == "SUCCESS")) or Decimal(0)
        start = _day_bounds(now.astimezone(settings.tz).date() - timedelta(days=days - 1))
        pay_rows = db.execute(select(Payment.paid_at, Payment.amount).where(Payment.status == "SUCCESS", Payment.paid_at >= start)).all()
        book_rows = db.execute(select(Booking.created_at).where(Booking.created_at >= start, Booking.status.in_(SOLD))).all()
        labels = [(now.astimezone(settings.tz).date() - timedelta(days=days - 1 - i)) for i in range(days)]
        rev, cnt = {d: 0.0 for d in labels}, {d: 0.0 for d in labels}
        for paid_at, amount in pay_rows:
            rev[paid_at.astimezone(settings.tz).date()] = rev.get(paid_at.astimezone(settings.tz).date(), 0) + float(amount)
        for (created,) in book_rows:
            cnt[created.astimezone(settings.tz).date()] = cnt.get(created.astimezone(settings.tz).date(), 0) + 1
        top = db.execute(select(Booking.summary, func.count().label("n")).where(Booking.status.in_(SOLD)).group_by(Booking.summary).order_by(func.count().desc()).limit(6)).all()
        return DashboardOut(
            total_users=total_users, new_users_7d=new_users, total_bookings=sum(by_status.values()), bookings_today=db.scalar(select(func.count()).select_from(Booking).where(Booking.created_at >= today)) or 0,
            confirmed_bookings=by_status.get(S.CONFIRMED, 0), cancelled_bookings=sum(by_status.get(s, 0) for s in (S.CANCELLED, S.PARTIALLY_CANCELLED, S.REFUND_PENDING, S.REFUNDED, S.PARTIALLY_REFUNDED)),
            gross_revenue=gross, refunded_amount=refunded, net_revenue=gross - refunded,
            pending_refunds=db.scalar(select(func.count()).select_from(Refund).where(Refund.status.in_(["INITIATED", "PROCESSING", "FAILED"]))) or 0,
            failed_payments_7d=db.scalar(select(func.count()).select_from(Payment).where(Payment.status == "FAILED", Payment.created_at >= now - timedelta(days=7))) or 0,
            active_holds=db.scalar(select(func.count()).select_from(Reservation).where(Reservation.status == "HELD", Reservation.expires_at > now)) or 0,
            bookings_by_category=by_cat, bookings_by_status=by_status, revenue_by_category=rev_cat,
            revenue_trend=[SeriesPoint(label=d.strftime("%d %b"), value=round(v, 2)) for d, v in rev.items()], bookings_trend=[SeriesPoint(label=d.strftime("%d %b"), value=v) for d, v in cnt.items()],
            top_routes=[SeriesPoint(label=s[:60], value=n) for s, n in top],
        )

    # ------------------------------------------------------------------ tabular reports
    def build(self, kind: str, actor: User, start: date | None, end: date | None, category: str | None) -> tuple[str, list[str], list[list]]:
        if kind not in KINDS:
            raise BadRequestError(f"Unknown report. Choose one of: {', '.join(sorted(KINDS))}", code="unknown_report")
        end = end or utcnow().astimezone(settings.tz).date()
        start = start or end - timedelta(days=29)
        if start > end:
            raise BadRequestError("The start date must not be after the end date.", code="invalid_range")
        if (end - start).days > 366:
            raise BadRequestError("Reports are limited to 366 days.", code="range_too_large")
        lo, hi = _day_bounds(start), _day_bounds(end + timedelta(days=1))
        scoped = not user_has(self.db, actor, "booking:read_all")
        title = f"{kind.title()} report {start.isoformat()} to {end.isoformat()}"
        local = lambda dt: dt.astimezone(settings.tz).strftime("%Y-%m-%d %H:%M") if dt else ""  # noqa: E731
        allowed_ids = self._scoped_booking_ids(actor, lo, hi, category) if scoped else None
        if kind == "bookings":
            stmt = select(Booking, User.full_name, User.email).join(User, User.id == Booking.user_id).where(Booking.created_at >= lo, Booking.created_at < hi).order_by(Booking.id.desc()).limit(MAX_ROWS)
            if category:
                stmt = stmt.where(Booking.category == category)
            if allowed_ids is not None:
                stmt = stmt.where(Booking.id.in_(allowed_ids or [0]))
            rows = [[b.booking_ref, b.category, b.status, b.summary, name, email, float(b.base_amount), float(b.tax_amount), float(b.fee_amount), float(b.total_amount), float(b.refunded_amount), local(b.travel_start), local(b.created_at)]
                    for b, name, email in self.db.execute(stmt)]
            return title, ["Reference", "Category", "Status", "Summary", "Customer", "Email", "Base", "Tax", "Fees", "Total", "Refunded", "Travel start", "Booked at"], rows
        if kind == "revenue":
            stmt = select(func.date(Booking.created_at), Booking.category, func.count(), func.sum(Booking.total_amount), func.sum(Booking.refunded_amount)).where(
                Booking.created_at >= lo, Booking.created_at < hi, Booking.status.in_(SOLD)).group_by(func.date(Booking.created_at), Booking.category).order_by(func.date(Booking.created_at))
            if category:
                stmt = stmt.where(Booking.category == category)
            if allowed_ids is not None:
                stmt = stmt.where(Booking.id.in_(allowed_ids or [0]))
            rows = [[str(d), c, n, float(t or 0), float(r or 0), float((t or 0) - (r or 0))] for d, c, n, t, r in self.db.execute(stmt)]
            return title, ["Date", "Category", "Bookings", "Gross", "Refunded", "Net"], rows
        if allowed_ids is not None and kind in ("payments",):
            raise BadRequestError("Payment reports are available to administrators and support only.", code="forbidden")
        if kind == "cancellations":
            stmt = select(Cancellation, Booking.booking_ref, Booking.category).join(Booking, Booking.id == Cancellation.booking_id).where(Cancellation.created_at >= lo, Cancellation.created_at < hi).order_by(Cancellation.id.desc()).limit(MAX_ROWS)
            if category:
                stmt = stmt.where(Booking.category == category)
            if allowed_ids is not None:
                stmt = stmt.where(Booking.id.in_(allowed_ids or [0]))
            rows = [[c.cancellation_ref, ref, cat, "Partial" if c.is_partial else "Full", float(c.gross_amount), float(c.charge_amount), float(c.refund_amount), c.reason or "", local(c.created_at)] for c, ref, cat in self.db.execute(stmt)]
            return title, ["Cancellation", "Booking", "Category", "Type", "Gross", "Charges", "Refund", "Reason", "Cancelled at"], rows
        if kind == "refunds":
            stmt = select(Refund, Booking.booking_ref).join(Booking, Booking.id == Refund.booking_id).where(Refund.created_at >= lo, Refund.created_at < hi).order_by(Refund.id.desc()).limit(MAX_ROWS)
            if category:
                stmt = stmt.where(Booking.category == category)
            if allowed_ids is not None:
                stmt = stmt.where(Booking.id.in_(allowed_ids or [0]))
            rows = [[r.refund_ref, ref, float(r.amount), r.status, r.provider, "yes" if r.is_simulated else "no", r.attempts, r.failure_reason or "", local(r.created_at), local(r.processed_at)] for r, ref in self.db.execute(stmt)]
            return title, ["Refund", "Booking", "Amount", "Status", "Provider", "Simulated", "Attempts", "Failure", "Created", "Processed"], rows
        stmt = select(Payment).where(Payment.created_at >= lo, Payment.created_at < hi).order_by(Payment.id.desc()).limit(MAX_ROWS)
        rows = [[p.payment_ref, p.order_id, float(p.amount), float(p.refunded_amount), p.status, p.provider, "yes" if p.is_simulated else "no", p.method or "", p.failure_reason or "", local(p.created_at)] for p in self.db.scalars(stmt)]
        return title, ["Payment", "Order", "Amount", "Refunded", "Status", "Provider", "Simulated", "Method", "Failure", "Created"], rows

    def _scoped_booking_ids(self, actor: User, lo, hi, category) -> list[int]:
        """Operators and hotel managers only see bookings on their own buses / flights / hotels."""
        stmt = select(Booking).where(Booking.created_at >= lo, Booking.created_at < hi).order_by(Booking.id.desc()).limit(MAX_ROWS)
        if category:
            stmt = stmt.where(Booking.category == category)
        return [b.id for b in self.db.scalars(stmt) if actor.id in get_adapter(b.category).owner_user_ids(self.db, b)]


# ---------------------------------------------------------------------- exporters
def to_csv(headers: list[str], rows: list[list]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(headers)
    for row in rows:
        writer.writerow([_csv_safe(v) for v in row])
    return ("﻿" + buf.getvalue()).encode("utf-8")


def _csv_safe(v):
    """Neutralise spreadsheet formula injection from user-controlled text."""
    return "'" + v if isinstance(v, str) and v[:1] in ("=", "+", "-", "@") else v


def to_xlsx(title: str, headers: list[str], rows: list[list]) -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = "Report"[:31]
    ws.append([title])
    ws["A1"].font = Font(bold=True, size=13)
    ws.append(headers)
    for cell in ws[2]:
        cell.font, cell.fill = Font(bold=True, color="FFFFFF"), PatternFill("solid", fgColor="0F766E")
    for row in rows:
        ws.append([_csv_safe(v) for v in row])
    for i, h in enumerate(headers, 1):
        width = max([len(str(h))] + [len(str(r[i - 1])) for r in rows[:200]] or [10])
        ws.column_dimensions[ws.cell(row=2, column=i).column_letter].width = min(48, width + 2)
    ws.freeze_panes = "A3"
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def to_pdf(title: str, headers: list[str], rows: list[list]) -> bytes:
    styles = getSampleStyleSheet()
    cell = styles["BodyText"].clone("cell", fontSize=6.5, leading=8)
    data = [[Paragraph(f"<b>{h}</b>", cell) for h in headers]] + [[Paragraph(_esc(v), cell) for v in r] for r in rows[:1500]]
    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e6f4f1")), ("GRID", (0, 0), (-1, -1), 0.2, colors.grey), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    buf = io.BytesIO()
    story = [Paragraph(_esc(title), styles["Title"]), Paragraph(f"{len(rows)} row(s)" + (" (first 1500 shown)" if len(rows) > 1500 else ""), styles["Normal"]), Spacer(1, 6), table]
    SimpleDocTemplate(buf, pagesize=landscape(A4), leftMargin=10 * mm, rightMargin=10 * mm, topMargin=10 * mm, bottomMargin=10 * mm).build(story)
    return buf.getvalue()


def _esc(v) -> str:
    from xml.sax.saxutils import escape

    return escape(str(v))
