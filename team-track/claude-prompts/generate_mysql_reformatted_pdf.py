#!/usr/bin/env python3
"""Reformat MySQL_All_Basics (source markdown of the A4 PDF) into a print-ready A4 PDF.

Every source line is kept verbatim (tabs expanded to 8-column stops, so only whitespace
width changes).  Pipe tables, MySQL box tables, dash-ruled tables and tab-aligned tables
become real HTML tables; their cell text is verbatim.  Everything else is rendered as
dark code lines with hanging-indent wrapping.

Usage: python3 generate_mysql_reformatted_pdf.py SRC.md OUT.pdf [WORKDIR]
"""
import html, re, subprocess, sys, os, json

SRC, OUT = sys.argv[1], sys.argv[2]
WORK = sys.argv[3] if len(sys.argv) > 3 else os.path.dirname(os.path.abspath(OUT))
LINES = open(SRC, encoding='utf8').read().split('\n')
if LINES and LINES[-1] == '':
    LINES.pop()

esc = html.escape
TRAIL = re.compile(r'\s+--(\s.*)?$')


def rule_info(s):
    """(is_rule, trailing_comment) for border/rule lines such as '+---+---+' or '------' (optionally followed by '-- note')"""
    s = s.strip()
    m = TRAIL.search(s)
    core, cm = (s[:m.start()], m.group(0).strip()) if m else (s, '')
    if core and re.fullmatch(r'[-=+ \t]+', core) and len(re.findall(r'[-=]', core)) >= (2 if core.startswith('+') else 5):
        return True, cm
    return False, ''


class _R:
    @staticmethod
    def match(x):
        return rule_info(x)[0]


RULE = _R
BOX = _R
SEPCELL = re.compile(r'^\s*:?-{2,}:?\s*$')
NUM = re.compile(r'^[-+]?[\d,]*\.?\d+(e[-+]?\d+)?$', re.I)
tables_meta = []   # for validation: list of (kind, first_line, last_line, rows)


def structural_split(s):
    """split on '|' that is not escaped and not inside a balanced `code span`"""
    if s.count('`') % 2:
        return re.split(r'(?<!\\)\|', s)
    out, cur, inc = [], '', False
    for k, ch in enumerate(s):
        if ch == '`':
            inc = not inc
        if ch == '|' and not inc and not (k and s[k - 1] == '\\'):
            out.append(cur); cur = ''
        else:
            cur += ch
    out.append(cur)
    return out


def split_pipes(s):
    """split a '|' row on unescaped pipes; returns cells (verbatim, trimmed)"""
    s = s.strip()
    if s.startswith('|'):
        s = s[1:]
    parts = structural_split(s)
    if parts and parts[-1].strip() == '':
        parts.pop()
    return [p.strip() for p in parts]


def render_table(rows, kind, lo, hi, numeric_align=False, nh=1):
    """rows: list of list[str]; first row is the header."""
    ncol = max(len(r) for r in rows)
    rows = [r + [''] * (ncol - len(r)) for r in rows]
    maxlen = [max(len(r[c]) for r in rows) for c in range(ncol)]
    est = sum(min(m, 42) + 3 for m in maxlen)
    wide = est > 165
    align = []
    for c in range(ncol):
        body = [r[c] for r in rows[nh:] if r[c]]
        align.append(numeric_align and body and all(NUM.match(x) for x in body))
    lw = [max([0.85 * len(w) for r in rows[:nh] for w in r[c].split()] + [len(w) for r in rows[nh:] for w in r[c].split()] + [1])
          for c in range(ncol)]
    capf = lambda width, fs: (width - 9 * ncol) / (0.602 * fs)
    wide = est > 165 or sum(lw) > capf(516, 7.6)          # unbreakable words would not fit portrait
    fs = 7.6
    if wide and sum(lw) > capf(757, 7.6):
        fs = 6.6
    small = fs < 7
    bw = sum(lw) <= capf(757 if wide else 516, fs)
    out = ['<div class="tw%s"><table class="dt%s%s"><thead>' % (' land' if wide else '', ' sm' if small else '', ' bw' if bw else '')]
    for hr in rows[:nh]:
        out.append('<tr>')
        for c, h in enumerate(hr):
            out.append('<th%s>%s</th>' % (' class="r"' if align[c] else '', esc(h)))
        out.append('</tr>')
    out.append('</thead><tbody>')
    for r in rows[nh:]:
        out.append('<tr>' + ''.join('<td%s>%s</td>' % (' class="r"' if align[c] else '', esc(x))
                                    for c, x in enumerate(r)) + '</tr>')
    out.append('</tbody></table></div>')
    tables_meta.append(dict(kind=kind, lo=lo, hi=hi, rows=rows, nh=nh))
    return ''.join(out)


def try_pipe(i):
    j = i
    while j < len(LINES) and LINES[j].strip().startswith('|'):
        j += 1
    rows = []
    for k in range(i, j):
        cells = split_pipes(LINES[k])
        if all(SEPCELL.match(c) or c == '' for c in cells) and any(cells):
            continue
        rows.append(cells)
    return j, rows


def try_box(i):
    """rule line(s) (+---+ or ----) interleaved with '|' rows; header = rows before the first inner rule"""
    j = i
    while j < len(LINES) and (RULE.match(LINES[j].strip()) or LINES[j].strip().startswith('|')):
        j += 1
    rows, nh, seen_row = [], 0, False
    for k in range(i, j):
        t = LINES[k].strip()
        if RULE.match(t):
            cm = rule_info(t)[1]
            if cm and rows:
                rows[-1] = rows[-1] + [cm]
            if seen_row and nh == 0:
                nh = len(rows)
            continue
        seen_row = True
        rows.append(split_pipes(t))
    # trailing rule only (no inner rule): treat first row as header
    return j, rows, (nh or 1)


def tabsplit(l):
    return [c.strip() for c in re.split(r'\t+', l.strip())]


def positional(lines):
    """cut tab-expanded lines at the header's cell start columns; None if a cut falls inside text"""
    ex = [l.expandtabs(8).rstrip() for l in lines]
    ind = min(len(l) - len(l.lstrip(' ')) for l in ex)
    ex = [l[ind:] for l in ex]
    starts = [m.start() for m in re.finditer(r'\S+(?: \S+)*', ex[0])]
    if len(starts) < 2:
        return None
    rows = []
    for l in ex:
        cells = []
        for k, a in enumerate(starts):
            z = starts[k + 1] if k + 1 < len(starts) else len(l)
            if a > 0 and a < len(l) and l[a - 1] != ' ':
                return None
            cells.append(l[a:z].strip())
        if len(l) > starts[-1] and False:
            pass
        rows.append(cells)
    return rows


def try_ruled(i):
    """rule / rows / rule [/ rows / rule]; rows split on tabs or 2+ spaces (positional fallback)"""
    j = i + 1
    groups, cur = [], []
    while j < len(LINES):
        s = LINES[j].strip()
        if RULE.match(s):
            if cur:
                groups.append(cur)
                cur = []
            j += 1
            if j < len(LINES) and LINES[j].strip() and not RULE.match(LINES[j].strip()) and len(groups) < 2 \
                    and not LINES[j].lstrip().startswith(('#', '**')):
                continue
            break
        if not s:
            return i, None, 1
        cur.append(j)
        j += 1
    if cur:
        groups.append(cur)
    idx = [k for g in groups for k in g]
    if len(idx) < 2 or not groups:
        return i, None, 1
    nh = len(groups[0]) if len(groups) > 1 else 1
    rows = [re.split(r'\t+|\s{2,}', LINES[k].strip()) for k in idx]
    if len({len(r) for r in rows}) != 1:
        rows = positional([LINES[k] for k in idx])
        if not rows:
            return i, None, 1
    elif len(rows[0]) < 2 and any('\t' in LINES[k].strip() or '  ' in LINES[k].strip() for k in idx):
        return i, None, 1
    return j, rows, nh


def try_tabs(i):
    j = i
    rows = []
    n = None
    while j < len(LINES):
        l = LINES[j]
        if not l.strip() or RULE.match(l.strip()) or l.strip().startswith(('|', '+')):
            break
        c = tabsplit(l)
        if len(c) < 2 or any(x.startswith(('--', '#', '//', '/*')) or x == '' for x in c):
            break
        if n is None:
            n = len(c)
        if len(c) != n:
            break
        rows.append(c)
        j += 1
    if len(rows) < 2:
        return i, None
    return j, rows


def inline(s):
    """verbatim escape + muted -- comments"""
    m = re.search(r'(^|\s)(--(\s.*)?)$', s)
    if m and not re.match(r'^\s*(#|\*\*)', s):
        return esc(s[:m.start(2)]) + '<span class="cm">%s</span>' % esc(m.group(2))
    return esc(s)


def code_line(raw):
    line = raw.rstrip().expandtabs(8)
    if not line.strip():
        return '<div class="bl"></div>'
    lead = len(line) - len(line.lstrip(' '))
    body = line.lstrip(' ')
    extra = max(0, lead - 8) if lead >= 8 else 0
    # keep column alignment of inner spacing by keeping body as-is
    cls = 'ln'
    st = body.lstrip()
    if st.startswith('#'):
        cls += ' hc'
    elif st.startswith('**'):
        cls += ' bd'
    pad = extra + 3
    return '<div class="%s" style="padding-left:%dch;text-indent:-3ch">%s</div>' % (cls, pad if lead >= 8 else 3, inline(body))


out = []          # html chunks
code_open = False
i = 0
H1 = 0


code_buf = []


def open_code():
    pass


def close_code():
    global code_buf
    if code_buf:
        if all(c == '<div class="bl"></div>' for c in code_buf):
            out.extend(code_buf)
        else:
            # leading/trailing blank lines go outside the dark panel
            a = 0
            while code_buf[a] == '<div class="bl"></div>':
                a += 1
            b = len(code_buf)
            while code_buf[b - 1] == '<div class="bl"></div>':
                b -= 1
            out.extend(code_buf[:a]); out.append('<div class="code">'); out.extend(code_buf[a:b]); out.append('</div>'); out.extend(code_buf[b:])
        code_buf = []


while i < len(LINES):
    l = LINES[i]
    s = l.strip()
    # headings: '# ' at column 0
    if l.startswith('# '):
        close_code()
        tag = 'h2' if re.match(r'#\s+#', l) else 'h1'
        out.append('<%s>%s</%s>' % (tag, esc(l.rstrip()), tag))
        H1 += 1
        i += 1
        continue
    if RULE.match(s) and i + 1 < len(LINES) and LINES[i + 1].strip().startswith('|'):
        j, rows, nh = try_box(i)
        if len(rows) >= 2 and max(map(len, rows)) - min(map(len, rows)) <= 1:
            close_code(); out.append(render_table(rows, 'box', i + 1, j, True, nh)); i = j; continue
    if s.startswith('|'):
        j, rows = try_pipe(i)
        if len(rows) >= 2:
            close_code(); out.append(render_table(rows, 'pipe', i + 1, j)); i = j; continue
    if RULE.match(s):
        j, rows, nh = try_ruled(i)
        if rows:
            close_code(); out.append(render_table(rows, 'ruled', i + 1, j, False, nh)); i = j; continue
        open_code()
        code_buf.append('<div class="rl" style="font-size:%.2fpt">%s</div>' % (min(8.0, 8.0 * 96 / len(s)), esc(s)))
        i += 1
        continue
    if s and not s.startswith(('#', '**')):
        j, rows = try_tabs(i)
        if rows:
            close_code(); out.append(render_table(rows, 'tabs', i + 1, j)); i = j; continue
    code_buf.append(code_line(l))
    i += 1
close_code()

CSS = r"""
@page { size: A4; margin: 16mm 14mm 17mm 14mm;
  @bottom-center { content: counter(page) " / " counter(pages); font: 8pt 'Liberation Sans', Arial, sans-serif; color:#555 }
  @top-left { content: "MySQL All Basics"; font: 8pt 'Liberation Sans', Arial, sans-serif; color:#888 }
  @top-right { content: "Reformatted edition"; font: 8pt 'Liberation Sans', Arial, sans-serif; color:#888 } }
@page land { size: A4 landscape; margin: 14mm 12mm 15mm 12mm; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin:0; font-family:'DejaVu Sans Mono','Noto Color Emoji',monospace; font-size:8pt; color:#1b2430; }
h2 { font:700 10.5pt 'Liberation Sans', Arial, sans-serif; color:#16213e; border-bottom:1.5px solid #e94560;
     margin:12pt 0 5pt; padding-bottom:1.5pt; break-after:avoid; page-break-after:avoid; overflow-wrap:anywhere; }
h1 { font:700 12.5pt 'Liberation Sans', Arial, sans-serif; color:#0f3460; border-bottom:2px solid #0f3460;
     margin:16pt 0 6pt; padding-bottom:2pt; break-after:avoid; page-break-after:avoid; overflow-wrap:anywhere; }
.code { background:#1e2a3a; color:#e8edf4; border-left:4px solid #e94560; padding:4pt 7pt 4pt 6pt; margin:0 0 4pt;
        box-decoration-break:clone; -webkit-box-decoration-break:clone; border-radius:0 3px 3px 0; }
.ln { white-space:pre-wrap; overflow-wrap:anywhere; line-height:1.38; break-inside:avoid; }
.bl { height:5pt; }
.bd { color:#ffd479; font-weight:700; break-after:avoid; }
.hc { color:#8fd19e; font-style:italic; }
.cm { color:#8fd19e; font-style:italic; }
.rl { white-space:nowrap; line-height:1.2; color:#5f7490; }
.tw { margin:4pt 0 8pt; }
.tw.land { page:land; break-before:page; break-after:page; }
table.dt { border-collapse:collapse; width:100%; table-layout:auto; font-size:7.6pt; line-height:1.3; }
table.dt.sm { font-size:6.6pt; }
.dt th { background:#0f3460; color:#fff; font-family:'Liberation Sans', Arial, sans-serif; font-weight:700; text-align:left;
         padding:3pt 4pt; border:1px solid #0f3460; overflow-wrap:anywhere; vertical-align:bottom; }
.dt td { padding:2.5pt 4pt; border:1px solid #b9c3d0; vertical-align:top; overflow-wrap:anywhere; white-space:pre-wrap; }
.dt tbody tr:nth-child(even) td { background:#f2f5f9; }
.dt .r { text-align:right; }
table.dt.bw th, table.dt.bw td { overflow-wrap:break-word; }
thead { display:table-header-group; }
tr { break-inside:avoid; }
"""
doc = '<!doctype html><html><head><meta charset="utf-8"><title>MySQL All Basics</title><style>%s</style></head><body>%s</body></html>' % (CSS, '\n'.join(out))
os.makedirs(WORK, exist_ok=True)
hp = os.path.join(WORK, 'mysql_reformatted.html')
open(hp, 'w', encoding='utf8').write(doc)
json.dump(tables_meta, open(os.path.join(WORK, 'tables_meta.json'), 'w', encoding='utf8'), ensure_ascii=False)
subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
                '--run-all-compositor-stages-before-draw', '--virtual-time-budget=20000', '--no-pdf-header-footer',
                '--print-to-pdf=' + OUT, 'file://' + hp], check=True, stderr=subprocess.DEVNULL)
print('tables:', len(tables_meta), {k: sum(1 for t in tables_meta if t['kind'] == k) for k in ('pipe', 'box', 'ruled', 'tabs')},
      'landscape:', doc.count('tw land'), 'h1:', H1)
