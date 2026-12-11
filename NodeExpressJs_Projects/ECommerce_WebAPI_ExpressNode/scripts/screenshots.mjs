#!/usr/bin/env node
// Screenshots of Kibana (dashboard + Discover "All logs") and Grafana using the system Chrome (no browser download): docs/images/*.png
import { chromium } from 'playwright-core';
const K = process.env.KIBANA_URL ?? 'http://localhost:28601', G = process.env.GRAFANA_URL ?? 'http://localhost:23000';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
const shot = async (url, file, wait = 9000, full = false) => { await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(wait); for (const t of ['Dismiss', 'Not now']) await p.getByRole('button', { name: t }).first().click({ timeout: 1500 }).catch(() => {}); await p.screenshot({ path: `docs/images/${file}`, fullPage: full }); console.log('saved', file); };
await shot(`${K}/app/dashboards#/view/ecomjs-operations?_g=(time:(from:now-24h,to:now))`, 'kibana-dashboard.png', 15000);
await shot(`${K}/app/discover#/view/ecomjs-all-logs?_g=(time:(from:now-24h,to:now))`, 'kibana-discover.png', 10000);
await shot(`${G}/d/ecomjs-logs?orgId=1&from=now-6h&to=now&kiosk`, 'grafana-logs.png', 12000);
await b.close();
