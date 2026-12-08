#!/usr/bin/env node
// Serves the production builds: shell on :4200 (SPA fallback) and every micro-frontend on its own port (CORS enabled).
// Usage: node tools/serve-dist.mjs   (after `npm run build`)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'apps');
const apps = {
  shell: 4200,
  'mfe-self-service': 4201,
  'mfe-time-leave': 4202,
  'mfe-payroll': 4203,
  'mfe-talent': 4204,
  'mfe-workforce': 4205,
  'mfe-people-services': 4206,
  'mfe-analytics': 4207,
  'mfe-admin': 4208,
};
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.map': 'application/json',
  '.txt': 'text/plain',
};

for (const [name, port] of Object.entries(apps)) {
  const dir = path.join(root, name);
  if (!fs.existsSync(dir)) {
    console.warn(`skip ${name}: ${dir} missing (run npm run build)`);
    continue;
  }
  http
    .createServer((req, res) => {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      let file = path.join(dir, url);
      if (!file.startsWith(dir)) {
        res.writeHead(403);
        return res.end();
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
        file =
          name === 'shell' && !path.extname(url) ? path.join(dir, 'index.html') : path.join(dir, url, 'index.html');
      if (!fs.existsSync(file)) {
        res.writeHead(404, { 'Access-Control-Allow-Origin': '*' });
        return res.end('not found');
      }
      const ext = path.extname(file);
      const immutable = /\.[0-9a-f]{16,}\.(js|css|woff2?)$/.test(file);
      res.writeHead(200, {
        'Content-Type': types[ext] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
      });
      fs.createReadStream(file).pipe(res);
    })
    .listen(port, () => console.log(`${name.padEnd(20)} http://localhost:${port}`));
}
