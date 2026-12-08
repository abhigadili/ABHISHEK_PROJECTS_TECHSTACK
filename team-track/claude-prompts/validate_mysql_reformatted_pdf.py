#!/usr/bin/env python3
"""Validate reformatted PDF against source markdown (ordered, whitespace-insensitive character stream).
Usage: validate_mysql_reformatted_pdf.py SRC.md OUT.pdf tables_meta.json [ORIG.pdf]"""
import re, sys, json, subprocess
from collections import Counter
SRC, PDF, META = sys.argv[1:4]
src = open(SRC, encoding='utf8').read().split('\n')
meta = json.load(open(META, encoding='utf8'))
tbl = set(); pipe_lines = set(); headers = set()
for t in meta:
    tbl.update(range(t['lo'], t['hi'] + 1))
    if t['kind'] in ('pipe', 'box'):
        pipe_lines.update(range(t['lo'], t['hi'] + 1))
    headers.add(''.join(''.join(t['rows'][0]).split()))
    if t.get('nh', 1) > 1:
        for r in t['rows'][:t['nh']]: headers.add(''.join(''.join(r).split()))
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

TRAIL = re.compile(r'\s+--(\s.*)?$')

def rule(s):
    s = s.strip(); m = TRAIL.search(s)
    core, cm = (s[:m.start()], m.group(0).strip()) if m else (s, '')
    return (bool(core) and re.fullmatch(r'[-=+ \t]+', core) is not None and len(re.findall(r'[-=]', core)) >= (2 if core.startswith('+') else 5)), cm

# source stream: table lines lose '|' and rule lines (rule trailing comments are kept)
parts = []
for n, l in enumerate(src, 1):
    if n in tbl:
        r, cm = rule(l)
        if r:
            parts.append(cm); continue
        if n in pipe_lines and re.fullmatch(r'[\s|:\-]+', l) and '-' in l:
            parts.append(''); continue   # markdown/ascii separator row
        parts.append((' '.join(structural_split(l)) if n in pipe_lines else l))
    else:
        r, cm = rule(l)
        parts.append(l)
srcs = '\n'.join(parts)
raw = subprocess.run(['pdftotext', '-raw', PDF, '-'], capture_output=True, text=True).stdout
pages = raw.split('\f')
if pages and not pages[-1].strip(): pages.pop()
clean = []
for p in pages:
    ls = p.split('\n')
    ls = [x for x in ls if x.strip() not in ('MySQL All Basics', 'Reformatted edition', 'MySQL All Basics Reformatted edition') and not re.fullmatch(r'\s*\d+ / %d\s*' % len(pages), x)]
    clean.append('\n'.join(ls))
pdfs = '\n'.join(clean)
ns = lambda s: re.sub(r'\s+', '', s)
# rule lines inside code (clipped decoration) are kept verbatim in the DOM, so they count
a, b = ns(srcs), ns(pdfs)
print('pages', len(pages), 'source chars', len(a), 'pdf chars', len(b), 'IDENTICAL' if a == b else 'DIFFERENT')
print('multiset equal:', Counter(a) == Counter(b))
if a != b:
    ca, cb = Counter(a), Counter(b)
    print('char diffs:', {k: (ca[k], cb[k]) for k in set(ca) | set(cb) if ca[k] != cb[k]})
    i = j = 0; shown = 0; skipped = 0; skipchars = 0
    while i < len(a) and j < len(b) and shown < 15:
        hs = [h for h in headers if h and b.startswith(h, j) and not a.startswith(h, i)]
        if hs:   # text the PDF repeats at a page break (table header row), absent at this point in the source
            j += len(max(hs, key=len)); skipped += 1; skipchars += len(max(hs, key=len)); continue
        if a[i] == b[j]: i += 1; j += 1; continue
        print('MISMATCH src@%d: %r | pdf@%d: %r' % (i, a[max(0,i-40):i+60], j, b[max(0,j-40):j+60])); shown += 1
        anchor = a[i + 25:i + 45]; k = b.find(anchor, j)
        i2 = i + 25
        if k < 0: break
        i, j = i2, k
    print('extra pdf chars', len(b) - len(a), '= repeated header chars', skipchars, '->', 'EQUAL' if len(b) - len(a) == skipchars and i == len(a) and j == len(b) and not shown else 'NOT EQUAL')
    print('repeated table headers skipped:', skipped, '| walk end', i, len(a), j, len(b))
