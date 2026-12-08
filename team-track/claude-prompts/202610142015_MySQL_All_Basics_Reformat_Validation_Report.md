# MySQL All Basics — Reformat Validation Report

## Files
| Role | Path |
|---|---|
| Original PDF (untouched, sha256 `9532450107…3036a8`, mtime 2026-10-14 18:58) | `/home/agadili/claude-prompts/MySQL_All_Basics_10102026_A4.pdf` |
| Reformatted PDF (121 pages, A4; 5 pages landscape A4) | `/home/agadili/claude-prompts/202610142015_MySQL_All_Basics_Reformatted_A4.pdf` |
| Generator script | `/home/agadili/claude-prompts/generate_mysql_reformatted_pdf.py` |
| Validator script | `/home/agadili/claude-prompts/validate_mysql_reformatted_pdf.py` |

Regenerate: `python3 -I generate_mysql_reformatted_pdf.py MySQL_All_Basics.md OUT.pdf WORKDIR`, then `python3 -I validate_mysql_reformatted_pdf.py MySQL_All_Basics.md OUT.pdf WORKDIR/tables_meta.json`.

## Source identification
The original PDF (138 pages, Cairo, DejaVu Sans Mono) is a monospace dump of `MySQL_All_Basics.md` in the same folder. I confirmed this by comparing the text of the original PDF with the markdown (whitespace-insensitive, ignoring rule lines): they are identical **except**:
1. **14 emoji** (😀 ×4, ✅ ×7, ❌ ×3) are in the markdown but missing from the original PDF (the font had no glyphs). The new PDF restores them, so it matches the markdown rather than the lossy PDF.
2. Long dash/border lines are clipped at the page edge in the original PDF; the markdown has them in full.

The reformatted PDF is built from the markdown, the lossless source of the original PDF's content.

## What was changed (layout only)
- A4 portrait, 14–16 mm margins, header ("MySQL All Basics" / "Reformatted edition") and "n / 121" page numbers in the margins. Headers and footers are added page furniture, not content.
- Heading hierarchy: lines `# X` are H1 and `# # X` are H2, with the `#` kept literally. `**bold**` lines are styled as bold labels, with asterisks kept. `--` and `#` comments are muted. Code is on dark panels (your standard) with hanging-indent wrapping, so no line is clipped.
- **309 tables rebuilt as real tables** (863 body rows): 9 pipe tables, 186 MySQL `+---+` / dash-ruled `|` tables, 112 dash-ruled tab/space-aligned tables, 2 tab-aligned tables. Features: header row repeated on every page, wrapped cells, right-aligned numeric columns in box tables, zebra rows, no row split across pages. Tables whose unbreakable words cannot fit portrait go on landscape A4 pages (5 pages); the widest use 6.6 pt.
- Tabs are expanded to 8-column stops, so whitespace width is not byte-identical, but spacing is preserved.

## Validation performed
1. **Ordered character-stream comparison** of the markdown against text extracted from the output PDF (`pdftotext -raw`), ignoring whitespace. The only text dropped from the source side is table-structure characters: `|` separators, `+---+`/`-----` border and rule lines and markdown separator rows for converted tables.
   - Result: source 202,246 chars, PDF 202,514 chars. **No mismatches, in order.** The 268 extra characters in the PDF are exactly the 13 table header rows repeated after page breaks (268 = 268 chars, verified).
2. Emoji present in the PDF text: ✅ 7, ❌ 3, 😀 4 (matches the markdown).
3. **Visual inspection** of all 121 pages as rendered images (contact sheets of every page, plus zoomed checks of the landscape and widest-table pages). Fixes made from this: box tables with 4-dash borders, tables with trailing `-- comment` cells, header-less rule tables, `||` inside backtick cells, mid-word wrapping in headers, landscape selection for wide tables.
4. Bounding-box check: no text outside the page margins on any page.
5. No `file://` or Chrome date stamps in the output.

## Limitations / unresolved differences
- **Table frame characters are not reproduced.** Pipe, `+---+` and `-----` rules in the 309 converted tables become cell borders. Cell values are validated; the ASCII border glyphs themselves are intentionally gone. This is a deliberate reformatting decision, not a content loss.
- Cell whitespace is trimmed (padding only). Internal spacing inside cells is preserved.
- A cell containing a pipe that is **not** inside a backtick span is split into two columns (e.g. `Great! 😀 | Bien fait` appears as two cells). The text is intact, but the original intent of one cell is ambiguous.
- Where a rule line did not delimit a clean table (5 spots, e.g. single-column `O/P` blocks whose padding is meaningful), it stays in the code block as a dash line scaled to fit the width. Its dash count is unchanged.
- Pages after a landscape table can have white space (forced page break between orientations).
- The validation is text-based. Table cell position/row-column mapping was checked visually, not by an automated cell-by-cell diff of the rendered grid; the order-preserving text comparison passes.
- Total pages differ from the original (121 vs 138) only because of denser, wrapped layout. No content is missing.
