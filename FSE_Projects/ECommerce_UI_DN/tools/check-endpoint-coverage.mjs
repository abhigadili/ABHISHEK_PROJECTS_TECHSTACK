#!/usr/bin/env node
// Fails (exit 1) when a non-internal backend operation is not used by a real screen.
// "Used" = `api.<service>.<name>` (or the id string "<service>.<name>") appears in apps/** or libs/** outside the API Explorer and the generated client.
// Operations that legitimately have no screen go in tools/endpoint-coverage-allowlist.json with a reason.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(root, 'libs/api-contract/src/endpoints.generated.ts'), 'utf8');
const ENDPOINTS = JSON.parse(src.slice(src.indexOf('[\n'), src.indexOf('] as EndpointInfo[]') + 1));
const allow = JSON.parse(fs.readFileSync(path.join(root, 'tools/endpoint-coverage-allowlist.json'), 'utf8'));
const skip = (p) => /node_modules|[\\/]dist[\\/]|\.next|[\\/]explorer[\\/]|\.generated\.ts$|api-contract/.test(p);
let text = '';
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (skip(p)) continue; if (e.isDirectory()) walk(p); else if (/\.(ts|tsx|html)$/.test(e.name)) text += fs.readFileSync(p, 'utf8') + '\n'; } })(path.join(root, 'apps'));
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (skip(p)) continue; if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name)) text += fs.readFileSync(p, 'utf8') + '\n'; } })(path.join(root, 'libs'));

const rows = []; let missing = 0, used = 0, allowed = 0, internal = 0;
for (const e of ENDPOINTS) {
  const hit = text.includes(`api.${e.service}.${e.name}`) || text.includes(`'${e.id}'`) || text.includes(`"${e.id}"`);
  const st = e.internal ? 'internal (explorer preview only)' : hit ? 'used' : allow[e.id] ? 'allow-listed' : 'MISSING';
  if (e.internal) internal++; else if (hit) used++; else if (allow[e.id]) allowed++; else missing++;
  rows.push({ id: e.id, method: e.method, path: e.path, status: st, reason: allow[e.id] || '' });
}
const stale = Object.keys(allow).filter((id) => !ENDPOINTS.some((e) => e.id === id) || rows.find((r) => r.id === id)?.status === 'used');
if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 1));
else {
  for (const r of rows.filter((r) => r.status === 'MISSING')) console.log(`MISSING  ${r.method.padEnd(6)} ${r.path}   (${r.id})`);
  for (const id of stale) console.log(`STALE allow-list entry (now used or unknown): ${id}`);
}
console.log(`\nendpoints: ${ENDPOINTS.length} | used by screens: ${used} | allow-listed: ${allowed} | internal: ${internal} | missing: ${missing}`);
process.exit(missing || stale.length ? 1 : 0);
