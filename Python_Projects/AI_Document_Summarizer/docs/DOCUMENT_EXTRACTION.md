# Document Extraction (PDF and DOCX)

## PDF processing
**What pypdf is.** A pure-Python library that parses the PDF file structure (cross-reference table, page tree, content streams, fonts) and can extract the *text layer* of each page. It reads what is encoded in the file; it does **not** look at pixels.

**How reading works** (`services/pdf_extraction_service.py`):
```python
reader = PdfReader(str(path), strict=False)     # strict=False tolerates the many slightly-broken PDFs found in the wild
if reader.is_encrypted:
    if not reader.decrypt(""):                  # many PDFs are "encrypted" with an empty user password
        raise UnprocessableError("The PDF is password-protected ...", code="pdf_password_protected")
len(reader.pages)                               # forces parsing of the page tree so structural errors surface here
```
**Page extraction and page numbers.**
```python
for index, page in enumerate(reader.pages, start=1):      # 1-based
    text = clean_text(page.extract_text() or "")
    sections.append(Section(index, f"Page {index}", text))
```
Every page becomes a `Section(number, label, text)`; the page number travels with the text into `storage/extracted/<id>.json`, the preview API (`Page 5`), and — as `[Page N]` markers — into the text sent to the model so summaries can mention pages. `clean_text` removes NUL bytes, trailing spaces and runs of blank lines.

**Statistics.** `total_pages = len(reader.pages)`; `extracted_pages` = pages with text; `empty_pages` = list of page numbers without text; words = `len(content.split())`; characters = `len(content)`. Example (tested with a generated 10-page PDF): `total_pages 10, extracted_pages 10, total_words 4500, total_characters 23338`. For a 6-page PDF with blank pages 2, 3 and 5 the result is 3 text pages and the warning *“3 of 6 pages had no extractable text … 2-3, 5.”*

**Error handling** (all → HTTP 422 with a code the UI shows):
| Situation | Code | Detection |
|---|---|---|
| Not a PDF at all | `invalid_pdf_signature` (415) | no `%PDF-` in the first KB |
| Corrupted structure | `pdf_corrupt` | `PdfReadError`, `ValueError`, `KeyError`, `RecursionError` … while opening |
| Password-protected | `pdf_password_protected` | `decrypt("")` fails (verified with a user-password PDF; owner-password-only PDFs extract normally) |
| Too many pages | `too_many_pages` | > `MAX_PDF_PAGES` |
| One page fails | warning | exception on that page is isolated, page treated as empty |
| No usable text / scanned | `pdf_no_text` | see below |

**Scanned PDFs and OCR.** A scanned PDF stores each page as an *image*; there is no text to extract, so `extract_text()` returns an empty string. Recognising letters in an image requires OCR (e.g. Tesseract), which is **not** part of this version, and pypdf does not provide it. The service therefore refuses to pretend success: if the document has fewer than 50 non-whitespace characters in total, or fewer than 10 % of its pages contain text, the upload is rejected with: *“No selectable text could be extracted. This looks like a scanned/image-only PDF. OCR … is not supported in this version.”* (Verified with an image-only PDF.) Mixed documents (some scanned pages) are accepted with a warning listing the empty pages.

**Limitations.** Reading order in multi-column or heavily designed layouts may be imperfect; text in images, charts and scanned pages is lost; tables become lines of text; ligatures/odd font encodings may produce wrong characters; very large PDFs take seconds of CPU (done in a thread pool so the server stays responsive).

## DOCX processing
**What python-docx is.** A library that opens the Office Open XML package (a ZIP of XML parts) and exposes paragraphs, tables, styles and properties as Python objects. Only `.docx` is supported — legacy binary `.doc` files get a dedicated message (`legacy_doc_unsupported`) instead of a silent failure.

**Paragraphs and ordering.** `document.paragraphs` and `document.tables` are separate lists, which would lose the order. The service therefore walks the XML body:
```python
for child in document.element.body.iterchildren():
    if child.tag == qn("w:p"):      blocks.append(self._paragraph(Paragraph(child, document)))
    elif child.tag == qn("w:tbl"):  blocks.append(self._table(Table(child, document)))
```
Paragraph styles are used to keep structure: `Title` → `# …`, `Heading 1..n` → `## …`, `List …` → `- …`. This helps the AI (and the section-wise summary type) see the document outline.

**Tables.** Each row becomes `cell | cell | cell`; python-docx returns a merged cell once per grid column, so consecutive cells that share the same underlying XML element are de-duplicated; nested tables are extracted up to depth 2.

**Combining.** Real example from the implementation test (a generated document with a title, headings, a bullet and a 2×3 table):
```
# Annual Report

## Revenue

Revenue grew 12% in 2026 to $4.2M.

- Item one

Region | Q1 | Q2
EMEA | 1.1 | 1.3

## Outlook

We expect continued growth.
```
Blocks are then packed into virtual **Parts** of about 3000 characters (never splitting a paragraph) because DOCX has no fixed pages — these are what the preview paginates.

**Errors.** `docx_invalid` (ZIP but not Word / corrupt XML / random bytes), `docx_empty` (no text), `unsafe_archive` (zip-bomb limits: 300 MB uncompressed, ratio ≤ 200), `invalid_docx_signature` (ZIP without `word/document.xml`).

**Limitations.** Not extracted: headers/footers, footnotes, text boxes, comments, tracked-change history, embedded images (a warning reports their number), SmartArt/charts. Auto-numbering text (“1.”, “a)”) is generated by Word at render time and is not in the XML, so numbered lists appear as `- ` items.

## Structured result
`POST /documents/{id}/extract` returns (fields from the brief plus a few extras):
```json
{ "document_id": 1, "filename": "sample.pdf", "document_type": "pdf", "total_pages": 10, "extracted_pages": 10,
  "empty_pages": [], "total_words": 4500, "total_characters": 23338, "warnings": [], "content": "…" }
```
For DOCX `total_pages` and `extracted_pages` are `null` (no real pages).
