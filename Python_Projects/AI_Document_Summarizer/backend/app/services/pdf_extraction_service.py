"""PDF text extraction with pypdf (text layer only - pypdf does NOT do OCR)."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.core.config import settings
from app.core.exceptions import UnprocessableError
from app.utils.logger import get_logger
from app.utils.token_utils import count_words

logger = get_logger(__name__)
MIN_TEXT_CHARS = 50  # fewer non-whitespace characters in total => treat as "no text"
MIN_TEXT_PAGE_RATIO = 0.10  # fewer than 10% of pages with text => mostly scanned images


@dataclass
class Section:
    number: int
    label: str
    text: str


@dataclass
class ExtractionResult:
    document_type: str
    sections: list[Section]
    total_pages: int | None
    extracted_pages: int | None
    empty_pages: list[int] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def content(self) -> str:
        return "\n\n".join(s.text for s in self.sections if s.text)

    @property
    def total_characters(self) -> int:
        return len(self.content)

    @property
    def total_words(self) -> int:
        return count_words(self.content)


def clean_text(text: str) -> str:
    text = text.replace("\x00", "").replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+\n", "\n", text)  # trailing spaces
    text = re.sub(r"\n{3,}", "\n\n", text)  # runs of blank lines
    return text.strip()


class PdfExtractionService:
    def extract(self, path: Path) -> ExtractionResult:
        reader = self._open(path)
        total = len(reader.pages)
        if total == 0:
            raise UnprocessableError("The PDF contains no pages.", code="pdf_corrupt")
        if total > settings.max_pdf_pages:
            raise UnprocessableError(
                f"The PDF has {total} pages; the limit is {settings.max_pdf_pages}.", code="too_many_pages"
            )

        sections: list[Section] = []
        empty: list[int] = []
        failed: list[int] = []
        for index, page in enumerate(reader.pages, start=1):  # page numbers are 1-based and kept on every section
            try:
                text = clean_text(page.extract_text() or "")
            except Exception:  # noqa: BLE001 - one bad page must not sink the whole document
                logger.warning("pdf_page_failed", extra={"page": index})
                text = ""
                failed.append(index)
            if not re.search(r"\S", text):
                empty.append(index)
            sections.append(Section(index, f"Page {index}", text))

        text_pages = total - len(empty)
        chars = sum(len(re.sub(r"\s", "", s.text)) for s in sections)
        if chars < MIN_TEXT_CHARS or text_pages / total < MIN_TEXT_PAGE_RATIO:
            raise UnprocessableError(
                "No selectable text could be extracted. This looks like a scanned/image-only PDF. "
                "OCR (text recognition for images) is not supported in this version - please upload a PDF with "
                "a text layer or a DOCX file.",
                code="pdf_no_text",
            )

        warnings = []
        if empty:
            warnings.append(f"{len(empty)} of {total} pages had no extractable text (images or blank pages): {self._ranges(empty)}.")
        if failed:
            warnings.append(f"Text extraction failed on page(s) {self._ranges(failed)}; they were skipped.")
        return ExtractionResult("pdf", sections, total, text_pages, empty, warnings)

    @staticmethod
    def _open(path: Path) -> PdfReader:
        try:
            reader = PdfReader(str(path), strict=False)
            if reader.is_encrypted:
                # Many PDFs are "encrypted" with an empty user password (only restricting printing/copying).
                if not reader.decrypt(""):
                    raise UnprocessableError(
                        "The PDF is password-protected. Remove the password and upload it again.", code="pdf_password_protected"
                    )
            len(reader.pages)  # force parsing of the page tree so structural errors surface here
            return reader
        except UnprocessableError:
            raise
        except ImportError:  # AES-encrypted PDFs need the 'cryptography' package
            raise UnprocessableError("This encrypted PDF cannot be opened on this server.", code="pdf_password_protected") from None
        except (PdfReadError, ValueError, KeyError, TypeError, OSError, RecursionError, AssertionError) as exc:
            logger.warning("pdf_open_failed", extra={"error": str(exc)[:200]})
            raise UnprocessableError("The PDF file is corrupted or not readable.", code="pdf_corrupt") from None

    @staticmethod
    def _ranges(numbers: list[int]) -> str:
        """[1, 2, 3, 7] -> '1-3, 7' (truncated for huge documents)."""
        parts: list[str] = []
        start = prev = numbers[0]
        for n in numbers[1:]:
            if n != prev + 1:
                parts.append(f"{start}-{prev}" if prev != start else str(start))
                start = n
            prev = n
        parts.append(f"{start}-{prev}" if prev != start else str(start))
        text = ", ".join(parts)
        return text if len(text) < 120 else text[:117] + "..."
