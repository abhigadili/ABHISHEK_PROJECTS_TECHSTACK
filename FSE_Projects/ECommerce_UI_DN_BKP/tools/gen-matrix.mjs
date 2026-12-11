#!/usr/bin/env node
// Builds the module -> screen (source file) -> endpoint matrix as Markdown on stdout, straight from the sources, so the doc cannot drift.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(root, 'libs/api-contract/src/endpoints.generated.ts'), 'utf8');
const EP = JSON.parse(src.slice(src.indexOf('[\n'), src.indexOf('] as EndpointInfo[]') + 1));
const byKey = new Map(EP.map((e) => [`${e.service}.${e.name}`, e]));
const UNITS = [['shell', 'React shell (:27000)'], ['mfe-storefront', 'React storefront (:27001)'], ['mfe-account', 'Angular account (:27002)'], ['mfe-admin', 'Angular admin (:27003)'], ['mfe-checkout', 'Next.js checkout (:27004)'], ['mfe-orders', 'Next.js orders (:27005)']];
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => { const p = path.join(d, e.name); return e.isDirectory() ? (/node_modules|\.next/.test(p) ? [] : files(p)) : /\.(ts|tsx)$/.test(e.name) ? [p] : []; });
const out = ['| Unit | Screen / source | Operations used |', '|---|---|---|']; const used = new Set();
for (const [dir, label] of UNITS) {
  const rows = [];
  for (const f of files(path.join(root, 'apps', dir, 'src'))) {
    const s = fs.readFileSync(f, 'utf8'); const hits = new Set();
    for (const m of s.matchAll(/\bapi\.([a-z]+)\.([A-Za-z0-9]+)/g)) { const e = byKey.get(`${m[1]}.${m[2]}`); if (e) { hits.add(`${e.method} ${e.path}`); used.add(e.id); } }
    if (hits.size) rows.push([path.relative(path.join(root, 'apps', dir, 'src'), f), [...hits].sort()]);
  }
  for (const [f, h] of rows.sort()) out.push(`| ${label} | \`${f}\` | ${h.map((x) => '`' + x + '`').join('<br>')} |`);
}
out.push('', `Operations referenced by at least one screen: **${used.size}** of ${EP.length}. The rest are listed with reasons in \`tools/endpoint-coverage-allowlist.json\`.`);
console.log(out.join('\n'));
