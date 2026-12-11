#!/usr/bin/env node
/**
 * Serves the production build of every unit and wires them together:
 *   :27000 shell   (SPA fallback; proxies /api/** -> gateway, /mfe-checkout/** -> :27004, /mfe-orders/** -> :27005)
 *   :27001 mfe-storefront, :27002 mfe-account, :27003 mfe-admin  (static, CORS-open so the shell can load remoteEntry/manifest)
 * Env: GATEWAY_URL (default http://localhost:26080), PORT_* overrides, HOST (default 0.0.0.0).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = (k, d) => process.env[k] || d;
const GATEWAY = new URL(env('GATEWAY_URL', 'http://localhost:26080'));
const HOST = env('HOST', '0.0.0.0');
const P = { shell: +env('PORT_SHELL', 27000), storefront: +env('PORT_STOREFRONT', 27001), account: +env('PORT_ACCOUNT', 27002), admin: +env('PORT_ADMIN', 27003), checkout: +env('PORT_CHECKOUT', 27004), orders: +env('PORT_ORDERS', 27005) };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.map': 'application/json', '.txt': 'text/plain' };
const COMPRESSIBLE = /\.(html|js|mjs|css|json|svg|txt|map)$/;

function staticServer(name, dir, port, { spa = false, proxies = {}, api = false } = {}) {
  const abs = path.join(root, dir);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Access-Control-Allow-Headers': '*' }); return res.end(); }
    if (api && (url.pathname.startsWith('/api/') || url.pathname === '/health')) return proxy(req, res, GATEWAY.hostname, GATEWAY.port || 80, req.url);
    for (const [prefix, target] of Object.entries(proxies)) if (url.pathname === prefix || url.pathname.startsWith(prefix + '/') || url.pathname.startsWith(prefix + '?')) return proxy(req, res, 'localhost', target, req.url);
    let file = path.normalize(path.join(abs, decodeURIComponent(url.pathname)));
    if (!file.startsWith(abs)) { res.writeHead(403); return res.end('Forbidden'); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { if (spa && !path.extname(url.pathname)) file = path.join(abs, 'index.html'); else { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); } }
    const ext = path.extname(file); const hashed = /\.[0-9a-f]{12,}\.(js|css)$/.test(file);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache' };
    let body = fs.readFileSync(file);
    if (COMPRESSIBLE.test(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body); headers['Content-Encoding'] = 'gzip'; headers['Vary'] = 'Accept-Encoding'; }
    headers['Content-Length'] = body.length; res.writeHead(200, headers); res.end(req.method === 'HEAD' ? undefined : body);
  });
  server.on('upgrade', (req, sock) => { for (const [prefix, target] of Object.entries(proxies)) if (req.url.startsWith(prefix)) return tunnel(req, sock, target); sock.destroy(); });
  server.on('error', (e) => { console.error(`[serve-dist] ${name}: cannot listen on :${port} — ${e.code === 'EADDRINUSE' ? 'port already in use' : e.message}`); process.exit(1); });
  server.listen(port, HOST, () => console.log(`[serve-dist] ${name.padEnd(10)} http://localhost:${port}  <- ${dir}`));
}
function proxy(req, res, host, port, pathAndQuery) {
  const headers = { ...req.headers, host: `${host}:${port}`, 'x-forwarded-host': req.headers.host || '', 'x-forwarded-proto': 'http' };
  delete headers['origin']; // the gateway's CORS is for direct cross-origin callers; same-origin proxy calls carry no Origin
  const up = http.request({ host, port, path: pathAndQuery, method: req.method, headers }, (r) => { res.writeHead(r.statusCode || 502, r.headers); r.pipe(res); });
  up.on('error', (e) => { if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/problem+json' }); res.end(JSON.stringify({ title: 'Upstream unavailable', status: 502, detail: `${host}:${port} — ${e.code || e.message}` })); });
  req.pipe(up);
}
import net from 'node:net';
function tunnel(req, sock, port) { const up = net.connect(port, 'localhost', () => { up.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n'); sock.pipe(up).pipe(sock); }); up.on('error', () => sock.destroy()); }

const only = process.argv.slice(2);
const units = [
  ['shell', 'dist/apps/shell', P.shell, { spa: true, api: true, proxies: { '/mfe-checkout': P.checkout, '/mfe-orders': P.orders } }],
  ['storefront', 'dist/apps/mfe-storefront', P.storefront, {}],
  ['account', 'dist/apps/mfe-account', P.account, {}],
  ['admin', 'dist/apps/mfe-admin', P.admin, {}],
];
for (const [n, d, p, o] of units) if (!only.length || only.includes(n)) { if (!fs.existsSync(path.join(root, d))) { console.error(`[serve-dist] ${d} missing — run scripts/build-all.sh`); process.exit(1); } staticServer(n, d, p, o); }
