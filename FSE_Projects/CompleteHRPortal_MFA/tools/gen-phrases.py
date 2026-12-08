#!/usr/bin/env python3
"""Rebuilds libs/i18n/src/phrases.json (English phrase -> te/hi) from the key-based en/te/hi.json plus an optional
TSV-like file of extra phrases ("English|Telugu|Hindi" per line): python3 tools/gen-phrases.py [extra.txt ...]"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, 'libs/i18n/src/')
norm = lambda s: re.sub(r'\s+', ' ', s.strip()).lower()
en, tej, hij = (json.load(open(B + f)) for f in ('en.json', 'te.json', 'hi.json'))
te = {norm(v): tej[k] for k, v in en.items() if tej.get(k)}
hi = {norm(v): hij[k] for k, v in en.items() if hij.get(k)}
old = json.load(open(B + 'phrases.json')) if os.path.exists(B + 'phrases.json') else {'te': {}, 'hi': {}}
te = {**old['te'], **te}; hi = {**old['hi'], **hi}
for f in sys.argv[1:]:
    for line in open(f).read().split('\n'):
        if line.strip():
            e, t, h = line.split('|'); te[norm(e)] = t.strip(); hi[norm(e)] = h.strip()
open(B + 'phrases.json', 'w').write(json.dumps({'te': te, 'hi': hi}, ensure_ascii=False, separators=(',', ':')))
print(len(te), 'phrases')
