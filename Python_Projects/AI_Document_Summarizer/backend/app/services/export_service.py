"""Render a completed summary as TXT, PDF (ReportLab) or DOCX (python-docx). Everything is built in memory (BytesIO):
summaries are small, so no temporary files are created and there is nothing to clean up."""
from __future__ import annotations

import re
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape

from docx import Document as WordDocument
from docx.shared import Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import ListFlowable, ListItem, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.core.config import settings
from app.core.exceptions import UnprocessableError
from app.schemas.summary import SummaryOut

LABELS = {
    "short": "Short summary", "detailed": "Detailed summary", "executive": "Executive summary", "bullets": "Bullet point summary",
    "technical": "Technical summary", "section_wise": "Section-wise summary", "key_takeaways": "Key takeaways", "findings": "Important findings",
    "brief": "Brief", "medium": "Medium", "custom": "Custom", "simple_english": "Simple English", "professional": "Professional English",
    "beginner": "Explain for beginners",
}
_BULLET = re.compile(r"^\s*[-*+•]\s+(.*)$")
_NUMBER = re.compile(r"^\s*\d+[.)]\s+(.*)$")
_HEADING = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$")
_FONT_CANDIDATES = [
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
]


@dataclass
class Block:
    kind: str  # "h" | "p" | "ul" | "ol"
    text: str = ""
    level: int = 0
    items: list[str] | None = None


def label(value: str) -> str:
    return LABELS.get(value, value.replace("_", " ").title())


def parse_markdown(md: str) -> list[Block]:
    """Tiny Markdown subset: headings, bullet lists, numbered lists, paragraphs (inline **bold** handled by renderers)."""
    blocks: list[Block] = []
    paragraph: list[str] = []

    def flush() -> None:
        if paragraph:
            blocks.append(Block("p", " ".join(paragraph)))
            paragraph.clear()

    for line in md.splitlines():
        if not line.strip():
            flush()
        elif m := _HEADING.match(line):
            flush()
            blocks.append(Block("h", m.group(2), level=len(m.group(1))))
        elif m := _BULLET.match(line):
            flush()
            if blocks and blocks[-1].kind == "ul":
                blocks[-1].items.append(m.group(1))
            else:
                blocks.append(Block("ul", items=[m.group(1)]))
        elif m := _NUMBER.match(line):
            flush()
            if blocks and blocks[-1].kind == "ol":
                blocks[-1].items.append(m.group(1))
            else:
                blocks.append(Block("ol", items=[m.group(1)]))
        else:
            paragraph.append(line.strip())
    flush()
    return blocks


def plain(text: str) -> str:
    return re.sub(r"(\*\*|__|`)", "", text)


def to_reportlab_inline(text: str) -> str:
    out = escape(text)
    out = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", out)
    out = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<i>\1</i>", out)
    return re.sub(r"`(.+?)`", r"<font face='Courier'>\1</font>", out)


def metadata_rows(s: SummaryOut) -> list[tuple[str, str]]:
    rows = [
        ("Document", s.document_filename or "-"),
        ("Summary type", label(s.summary_type)),
        ("Length", label(s.summary_length) + (f" (~{s.custom_word_count} words)" if s.custom_word_count else "")),
        ("Language / style", label(s.style)),
        ("Model", s.model_name),
        ("Generated", s.completed_at.strftime("%Y-%m-%d %H:%M UTC") if s.completed_at else "-"),
    ]
    if s.document_pages:
        rows.append(("Document pages", str(s.document_pages)))
    if s.document_words:
        rows.append(("Document words", f"{s.document_words:,}"))
    return rows


def extra_sections(s: SummaryOut) -> list[tuple[str, list[str]]]:
    candidates = [
        ("Key takeaways", s.key_takeaways),
        ("Keywords", s.keywords),
        ("Main topics", s.main_topics),
        ("Action items", s.action_items),
        ("Important dates and figures", s.important_dates_and_figures),
    ]
    return [(name, items) for name, items in candidates if items]


def _ensure_exportable(s: SummaryOut) -> None:
    if s.processing_status != "completed" or not s.summary_content:
        raise UnprocessableError("Only completed summaries can be downloaded.", code="summary_not_ready")


class ExportService:
    # ------------------------------------------------------------------ TXT
    def to_txt(self, s: SummaryOut) -> bytes:
        _ensure_exportable(s)
        title = s.title or "Summary"
        lines = [title, "=" * len(title), ""]
        lines += [f"{k}: {v}" for k, v in metadata_rows(s)]
        lines += ["", "SUMMARY", "-------", ""]
        for b in parse_markdown(s.summary_content or ""):
            if b.kind == "h":
                lines += ["", plain(b.text).upper()]
            elif b.kind == "p":
                lines += [plain(b.text), ""]
            else:
                lines += [(f"  - {plain(i)}" if b.kind == "ul" else f"  {n}. {plain(i)}") for n, i in enumerate(b.items or [], 1)] + [""]
        for name, items in extra_sections(s):
            lines += ["", name.upper(), "-" * len(name)] + [f"  - {plain(i)}" for i in items]
        return ("\n".join(lines).strip() + "\n").encode("utf-8")

    # ------------------------------------------------------------------ DOCX
    def to_docx(self, s: SummaryOut) -> bytes:
        _ensure_exportable(s)
        doc = WordDocument()
        doc.core_properties.title = s.title or "Summary"
        doc.core_properties.author = settings.app_name
        doc.core_properties.subject = f"{label(s.summary_type)} of {s.document_filename}"
        doc.core_properties.keywords = ", ".join(s.keywords)
        doc.add_heading(s.title or "Summary", 0)
        table = doc.add_table(rows=0, cols=2)
        table.style = "Light Grid Accent 1"
        for key, value in metadata_rows(s):
            cells = table.add_row().cells
            cells[0].text, cells[1].text = key, value
            cells[0].paragraphs[0].runs[0].bold = True
        doc.add_heading("Summary", 1)
        for b in parse_markdown(s.summary_content or ""):
            if b.kind == "h":
                doc.add_heading(plain(b.text), min(b.level + 1, 4))
            elif b.kind == "p":
                self._runs(doc.add_paragraph(), b.text)
            else:
                for item in b.items or []:
                    self._runs(doc.add_paragraph(style="List Bullet" if b.kind == "ul" else "List Number"), item)
        for name, items in extra_sections(s):
            doc.add_heading(name, 1)
            for item in items:
                self._runs(doc.add_paragraph(style="List Bullet"), item)
        footer = doc.add_paragraph(f"Generated by {settings.app_name}")
        footer.runs[0].font.size = Pt(8)
        footer.runs[0].font.color.rgb = RGBColor(0x88, 0x88, 0x88)
        buf = BytesIO()
        doc.save(buf)
        return buf.getvalue()

    @staticmethod
    def _runs(paragraph, text: str) -> None:
        for i, part in enumerate(re.split(r"\*\*(.+?)\*\*", text)):  # odd indexes are the **bold** segments
            if part:
                paragraph.add_run(part.replace("`", "")).bold = i % 2 == 1

    # ------------------------------------------------------------------- PDF
    def to_pdf(self, s: SummaryOut) -> bytes:
        _ensure_exportable(s)
        regular, bold = self._fonts()
        styles = getSampleStyleSheet()
        body = ParagraphStyle("body", parent=styles["BodyText"], fontName=regular, fontSize=10.5, leading=15, alignment=TA_LEFT, spaceAfter=6)
        h1 = ParagraphStyle("h1", parent=styles["Heading1"], fontName=bold, fontSize=18, leading=22, spaceAfter=8)
        h2 = ParagraphStyle("h2", parent=styles["Heading2"], fontName=bold, fontSize=13, leading=17, spaceBefore=12, spaceAfter=4, textColor=colors.HexColor("#3949ab"))
        h3 = ParagraphStyle("h3", parent=styles["Heading3"], fontName=bold, fontSize=11, leading=14, spaceBefore=8, spaceAfter=2)
        small = ParagraphStyle("small", parent=body, fontSize=9, leading=12)

        story: list = [Paragraph(escape(s.title or "Summary"), h1)]
        meta = Table([[Paragraph(f"<b>{escape(k)}</b>", small), Paragraph(escape(v), small)] for k, v in metadata_rows(s)], colWidths=[4 * cm, 12 * cm])
        meta.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.25, colors.lightgrey), ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f3f4fb"))]))
        story += [meta, Spacer(1, 10), Paragraph("Summary", h2)]

        def lst(items: list[str], ordered: bool) -> ListFlowable:
            return ListFlowable(
                [ListItem(Paragraph(to_reportlab_inline(i), body), leftIndent=14) for i in items],
                bulletType="1" if ordered else "bullet", bulletFontName=regular, leftIndent=14, start=None if ordered is False else 1,
            )

        for b in parse_markdown(s.summary_content or ""):
            if b.kind == "h":
                story.append(Paragraph(to_reportlab_inline(b.text), h3 if b.level >= 2 else h2))
            elif b.kind == "p":
                story.append(Paragraph(to_reportlab_inline(b.text), body))
            else:
                story.append(lst(b.items or [], b.kind == "ol"))
        for name, items in extra_sections(s):
            story += [Paragraph(escape(name), h2), lst(items, False)]

        buf = BytesIO()

        def footer(canvas, doc):
            canvas.saveState()
            canvas.setFont(regular, 8)
            canvas.setFillColor(colors.grey)
            canvas.drawString(2 * cm, 1.2 * cm, f"Generated by {settings.app_name}")
            canvas.drawRightString(A4[0] - 2 * cm, 1.2 * cm, f"Page {doc.page}")
            canvas.restoreState()

        SimpleDocTemplate(
            buf, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
            title=s.title or "Summary", author=settings.app_name, subject=f"{label(s.summary_type)} of {s.document_filename}",
        ).build(story, onFirstPage=footer, onLaterPages=footer)
        return buf.getvalue()

    @staticmethod
    def _fonts() -> tuple[str, str]:
        """DejaVu (Unicode) when installed - the built-in Helvetica only covers Latin-1 - else Helvetica."""
        for regular, bold in _FONT_CANDIDATES:
            if Path(regular).exists() and Path(bold).exists():
                if "DejaVuSans" not in pdfmetrics.getRegisteredFontNames():
                    pdfmetrics.registerFont(TTFont("DejaVuSans", regular))
                    pdfmetrics.registerFont(TTFont("DejaVuSans-Bold", bold))
                    pdfmetrics.registerFontFamily("DejaVuSans", normal="DejaVuSans", bold="DejaVuSans-Bold", italic="DejaVuSans", boldItalic="DejaVuSans-Bold")
                return "DejaVuSans", "DejaVuSans-Bold"
        return "Helvetica", "Helvetica-Bold"


export_service = ExportService()
