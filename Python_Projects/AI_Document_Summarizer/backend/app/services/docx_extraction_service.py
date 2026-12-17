"""DOCX text extraction with python-docx (paragraphs + tables, in document order)."""
from __future__ import annotations

import zipfile
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.table import Table, _Cell
from docx.text.paragraph import Paragraph

from app.core.exceptions import UnprocessableError
from app.services.pdf_extraction_service import ExtractionResult, Section, clean_text
from app.utils.logger import get_logger

logger = get_logger(__name__)
PART_TARGET_CHARS = 3000  # DOCX has no fixed pages; we create virtual "Parts" of about this size for the preview


class DocxExtractionService:
    def extract(self, path: Path) -> ExtractionResult:
        try:
            document = Document(str(path))
        except (zipfile.BadZipFile, KeyError, ValueError, OSError) as exc:
            logger.warning("docx_open_failed", extra={"error": str(exc)[:200]})
            raise UnprocessableError("The Word document is corrupted or not a valid .docx file.", code="docx_invalid") from None
        except Exception as exc:  # noqa: BLE001 - python-docx raises various lxml/package errors for malformed files
            logger.warning("docx_open_failed", extra={"error": str(exc)[:200]})
            raise UnprocessableError("The Word document could not be read (invalid .docx structure).", code="docx_invalid") from None

        blocks = list(self._iter_blocks(document))
        if not any(b.strip() for b in blocks):
            raise UnprocessableError("The Word document contains no text.", code="docx_empty")

        sections = self._group(blocks)
        warnings = []
        if document.inline_shapes:
            warnings.append(f"The document contains {len(document.inline_shapes)} image(s); images are not analysed.")
        return ExtractionResult("docx", sections, None, None, [], warnings)

    # ------------------------------------------------------------------ internals
    def _iter_blocks(self, document) -> list[str]:
        """Paragraphs and tables in their original order (python-docx exposes them separately, so we walk the XML body)."""
        blocks: list[str] = []
        for child in document.element.body.iterchildren():
            if child.tag == qn("w:p"):
                text = self._paragraph(Paragraph(child, document))
                if text:
                    blocks.append(text)
            elif child.tag == qn("w:tbl"):
                table = self._table(Table(child, document))
                if table:
                    blocks.append(table)
        return blocks

    @staticmethod
    def _paragraph(par: Paragraph) -> str:
        text = par.text.strip()
        if not text:
            return ""
        style = (par.style.name if par.style is not None else "") or ""
        if style == "Title":
            return f"# {text}"
        if style.startswith("Heading"):
            level = "".join(ch for ch in style if ch.isdigit()) or "1"
            return f"{'#' * min(int(level) + 1, 6)} {text}"  # Heading 1 -> "##" (the Title owns "#")
        if "List" in style:
            return f"- {text}"
        return text

    def _table(self, table: Table, depth: int = 0) -> str:
        rows = []
        for row in table.rows:
            cells, previous = [], None
            for cell in row.cells:
                if cell._tc is previous:  # merged cells are returned once per grid column - keep a single copy
                    continue
                previous = cell._tc
                cells.append(self._cell_text(cell, depth))
            if any(cells):
                rows.append(" | ".join(cells))
        return "\n".join(rows)

    def _cell_text(self, cell: _Cell, depth: int) -> str:
        parts = [p.text.strip() for p in cell.paragraphs if p.text.strip()]
        if depth < 2:  # nested tables, bounded depth
            parts += [t for t in (self._table(nested, depth + 1) for nested in cell.tables) if t]
        return " ".join(" ".join(parts).split())

    @staticmethod
    def _group(blocks: list[str]) -> list[Section]:
        """Pack blocks into virtual 'Parts' of ~PART_TARGET_CHARS, never splitting a paragraph."""
        sections, current, size = [], [], 0
        for block in blocks:
            if current and size + len(block) > PART_TARGET_CHARS:
                sections.append(clean_text("\n\n".join(current)))
                current, size = [], 0
            current.append(block)
            size += len(block) + 2
        if current:
            sections.append(clean_text("\n\n".join(current)))
        return [Section(i, f"Part {i}", text) for i, text in enumerate(sections, start=1)]
