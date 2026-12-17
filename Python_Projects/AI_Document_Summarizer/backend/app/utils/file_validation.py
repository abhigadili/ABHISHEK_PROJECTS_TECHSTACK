"""Upload validation. Nothing the client says (file name, MIME type) is trusted on its own:
extension + declared MIME type are checked first (cheap, gives friendly errors) and then the *content* is
verified by its signature before any parser touches it."""
from __future__ import annotations

import re
import unicodedata
import zipfile
from pathlib import Path, PureWindowsPath

from app.core.exceptions import UnprocessableError, UnsupportedMediaError

ALLOWED_TYPES: dict[str, dict] = {
    "pdf": {"mimes": {"application/pdf", "application/x-pdf"}},
    "docx": {"mimes": {"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}},
}
# Browsers/OSes sometimes send no or a generic type; the content signature check below is what really decides.
GENERIC_MIMES = {"", "application/octet-stream", "application/zip", "application/x-zip-compressed"}
MAX_DOCX_UNCOMPRESSED_BYTES = 300 * 1024 * 1024  # zip-bomb guard
MAX_DOCX_COMPRESSION_RATIO = 200


def safe_display_name(filename: str | None) -> str:
    """Name used for display/downloads only (never for the file system): no directories, no control chars."""
    name = PureWindowsPath(filename or "document").name  # PureWindowsPath treats both / and \ as separators
    name = "".join(ch for ch in unicodedata.normalize("NFKC", name) if ch.isprintable())
    name = re.sub(r"\s+", " ", name).strip().lstrip(".")
    if len(name) > 255:
        stem, dot, ext = name.rpartition(".")
        name = (stem[: 250 - len(ext)] + dot + ext) if dot else name[:255]
    return name or "document"


def detect_declared_type(filename: str | None, content_type: str | None) -> str:
    ext = Path(safe_display_name(filename)).suffix.lower().lstrip(".")
    if ext == "doc":
        raise UnsupportedMediaError(
            "Legacy .doc files are not supported. Please re-save the file as .docx or PDF.", code="legacy_doc_unsupported"
        )
    if ext not in ALLOWED_TYPES:
        raise UnsupportedMediaError(f"Unsupported file type '.{ext}'. Allowed: .pdf, .docx", code="unsupported_extension")
    mime = (content_type or "").split(";")[0].strip().lower()
    if mime not in ALLOWED_TYPES[ext]["mimes"] and mime not in GENERIC_MIMES:
        raise UnsupportedMediaError(
            f"The file's MIME type '{mime}' does not match a .{ext} document.", code="mime_mismatch"
        )
    return ext


def verify_signature(path: Path, file_type: str) -> None:
    """Check the real content. Raises UnsupportedMediaError / UnprocessableError."""
    if path.stat().st_size == 0:
        raise UnprocessableError("The uploaded file is empty.", code="empty_file")
    if file_type == "pdf":
        with path.open("rb") as fh:
            head = fh.read(1024)
        if b"%PDF-" not in head:  # spec allows a few bytes of junk before the header
            raise UnsupportedMediaError("The file is not a valid PDF (missing %PDF header).", code="invalid_pdf_signature")
        return
    # docx = ZIP container with these mandatory parts
    if not zipfile.is_zipfile(path):
        raise UnsupportedMediaError("The file is not a valid .docx (not a ZIP/Office container).", code="invalid_docx_signature")
    try:
        with zipfile.ZipFile(path) as zf:
            names = set(zf.namelist())
            if "[Content_Types].xml" not in names or "word/document.xml" not in names:
                raise UnsupportedMediaError("The file is a ZIP archive but not a Word document.", code="invalid_docx_signature")
            infos = zf.infolist()
            total = sum(i.file_size for i in infos)
            compressed = sum(i.compress_size for i in infos) or 1
            if total > MAX_DOCX_UNCOMPRESSED_BYTES or total / compressed > MAX_DOCX_COMPRESSION_RATIO:
                raise UnprocessableError("The document expands to an unsafe size and was rejected.", code="unsafe_archive")
    except zipfile.BadZipFile:
        raise UnprocessableError("The .docx file is corrupted.", code="docx_corrupt") from None
