"""PDF tickets and invoices (reportlab). All documents carry the simulation disclaimer where applicable."""
from __future__ import annotations

import io
from xml.sax.saxutils import escape

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Flowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import ConflictError
from app.models.booking import Booking
from app.models.order import Order
from app.models.payment import Payment
from app.services.booking_service import TICKET_STATUSES
from app.services.category import get_adapter
from app.utils.datetime_utils import utcnow

BRAND = colors.HexColor("#0f766e")


class QRCode(Flowable):
    def __init__(self, value: str, size: float = 34 * mm):
        super().__init__()
        self.value, self.size = value, size
        self.width = self.height = size

    def draw(self):
        widget = qr.QrCodeWidget(self.value)
        x0, y0, x1, y1 = widget.getBounds()
        d = Drawing(self.size, self.size, transform=[self.size / (x1 - x0), 0, 0, self.size / (y1 - y0), 0, 0])
        d.add(widget)
        renderPDF.draw(d, self.canv, 0, 0)


def _styles():
    s = getSampleStyleSheet()
    return {"title": ParagraphStyle("t", parent=s["Title"], textColor=BRAND, fontSize=18, alignment=0), "h": ParagraphStyle("h", parent=s["Heading3"], textColor=BRAND),
            "n": s["BodyText"], "small": ParagraphStyle("sm", parent=s["BodyText"], fontSize=8, textColor=colors.HexColor("#555555"))}


def _grid(rows, widths=None, header=False) -> Table:
    t = Table(rows, colWidths=widths, hAlign="LEFT")
    style = [("FONTSIZE", (0, 0), (-1, -1), 9), ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#cbd5e1")), ("VALIGN", (0, 0), (-1, -1), "TOP"),
             ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]
    style.append(("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e6f4f1")) if header else ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f1f5f9")))
    t.setStyle(TableStyle(style))
    return t


class TicketService:
    def __init__(self, db: Session):
        self.db = db

    def _doc(self, story) -> bytes:
        buf = io.BytesIO()
        SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm, title="Travel document", author=settings.app_name).build(story)
        return buf.getvalue()

    def ticket_pdf(self, booking: Booking) -> tuple[bytes, str]:
        if booking.status not in TICKET_STATUSES:
            raise ConflictError("A ticket is available only for confirmed bookings.", code="ticket_unavailable")
        st = _styles()
        info = get_adapter(booking.category).ticket_info(self.db, booking)
        story = [Paragraph(escape(info["title"]), st["title"]), Spacer(1, 4)]
        story.append(Table([[ _grid([[escape(str(k)), escape(str(v))] for k, v in info["rows"]], [38 * mm, 90 * mm]), QRCode(f"{booking.booking_ref}|{booking.contact_name}|{booking.category}") ]], hAlign="LEFT"))
        story += [Spacer(1, 8), Paragraph("Passengers" if booking.category != "HOTEL" else "Guests", st["h"])]
        rows = [["#", "Name", "Type", "Age", "Allocation", "Status"]]
        for i, p in enumerate(booking.passengers, 1):
            alloc = ", ".join(x for x in (p.seat_label, p.meal_preference, p.ticket_number, f"Room {p.room_index}" if p.room_index else None) if x) or "-"
            rows.append([i, escape(p.full_name), p.passenger_type, p.age if p.age is not None else "-", escape(alloc), p.status])
        story.append(_grid(rows, [8 * mm, 52 * mm, 24 * mm, 14 * mm, 46 * mm, 22 * mm], header=True))
        story += [Spacer(1, 8), _grid([["Booking reference", booking.booking_ref], ["Fare paid", f"INR {booking.total_amount}"], ["Booked on", booking.created_at.astimezone(settings.tz).strftime("%d %b %Y %H:%M")]], [38 * mm, 90 * mm])]
        story += [Spacer(1, 10), Paragraph("SIMULATED DEMONSTRATION DOCUMENT. This platform uses simulated inventory and, in mock mode, simulated payments. It is not valid for real travel.", st["small"])]
        return self._doc(story), f"ticket-{booking.booking_ref}.pdf"

    def invoice_pdf(self, order: Order) -> tuple[bytes, str]:
        st = _styles()
        payment = self.db.scalar(select(Payment).where(Payment.order_id == order.id, Payment.status == "SUCCESS"))
        story = [Paragraph(f"Tax Invoice / Receipt - {escape(order.order_number)}", st["title"]),
                 Paragraph(f"Issued {utcnow().astimezone(settings.tz).strftime('%d %b %Y %H:%M')} &middot; Payment status: {escape(order.payment_status)}", st["n"]), Spacer(1, 6)]
        rows = [["Item", "Base", "Tax", "Fees", "Discount", "Total"]]
        for it in order.items:
            rows.append([Paragraph(escape(it.description), st["small"]), it.base_amount, it.tax_amount, it.fee_amount, it.discount_amount, it.total_amount])
        story.append(_grid(rows, [66 * mm, 20 * mm, 18 * mm, 18 * mm, 20 * mm, 22 * mm], header=True))
        story += [Spacer(1, 8), _grid([["Subtotal", f"INR {order.subtotal}"], ["Tax", f"INR {order.tax_total}"], ["Convenience fees", f"INR {order.fees_total}"], ["Discount" + (f" ({order.coupon_code})" if order.coupon_code else ""), f"- INR {order.discount_total}"], ["Total paid" if payment else "Total due", f"INR {order.total_amount}"]], [50 * mm, 40 * mm])]
        if payment:
            story += [Spacer(1, 6), Paragraph(f"Payment {escape(payment.payment_ref)} via {escape(payment.provider)}" + (" - SIMULATED, no real money moved." if payment.is_simulated else ""), st["n"])]
        story += [Spacer(1, 10), Paragraph("This document is generated by a demonstration platform with simulated inventory. It is not a statutory tax invoice.", st["small"])]
        return self._doc(story), f"invoice-{order.order_number}.pdf"
