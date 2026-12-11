#!/usr/bin/env node
// Generates libs/api-contract/src/{endpoints.generated.ts,client.generated.ts} from the live OpenAPI documents of the 10 backend services,
// the controller source (auth requirement per operation) and observed example responses (tools/observed-responses.json, recorded by the
// backend's scripts/e2e-smoke.py with E2E_RECORD=...). Safe GET operations that were not observed are probed live with an admin token.
// Usage: node tools/gen-endpoints.mjs   (backend must be running; set BACKEND_DIR / GATEWAY_URL to override)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const BACKEND = process.env.BACKEND_DIR || path.resolve(root, '..', '..', 'DotNet_Projects', 'ECommerce_WebAPI_Dotnet');
const GATEWAY = process.env.GATEWAY_URL || 'http://localhost:26080';
const SERVICES = [
  ['identity', 'Identity', 26101], ['customer', 'Customer', 26102], ['catalog', 'Catalog', 26103], ['inventory', 'Inventory', 26104],
  ['cart', 'Cart', 26105], ['order', 'Order', 26106], ['payment', 'Payment', 26107], ['shipping', 'Shipping', 26108],
  ['notification', 'Notification', 26109], ['review', 'Review', 26110],
];
const observed = fs.existsSync(path.join(here, 'observed-responses.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'observed-responses.json'), 'utf8')) : {};
const overrides = fs.existsSync(path.join(here, 'endpoint-overrides.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'endpoint-overrides.json'), 'utf8')) : {};

const GUID = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
const norm = (p) => ('/' + p.split('?')[0].replace(/^\/+/, '')).replace(GUID, '{id}').replace(/\{[^}]+\}/g, '{}').replace(/\/+$/, '');

// ---------- 1. auth requirement from controller / minimal-API source ----------
function parseAuth() {
  const out = new Map(); // "METHOD /normalized/path" -> auth
  const files = [];
  const walk = (d) => { for (const n of fs.readdirSync(d)) { if (['bin', 'obj', 'Migrations', 'node_modules'].includes(n)) continue; const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.cs') && files.push(p); } };
  walk(path.join(BACKEND, 'src', 'Services')); walk(path.join(BACKEND, 'src', 'ApiGateway'));
  const authOf = (attrs, fallback) => {
    if (/\bAllowAnonymous\b/.test(attrs)) return 'anonymous';
    const m = attrs.match(/\bAuthorize\(([^\]]*?)\)(?:\]|,|\s)/) || attrs.match(/\bAuthorize\(([^\]]*)\)\]/);
    if (m) { const pol = m[1].match(/Policy\s*=\s*Policies\.(\w+)/); if (pol) return 'policy:' + pol[1]; const roles = m[1].match(/Roles\s*=\s*"([^"]+)"/); if (roles) return 'roles:' + roles[1]; return 'user'; }
    if (/\bAuthorize\b/.test(attrs)) return 'user';
    return fallback;
  };
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    if (/ApiController/.test(src)) {
      const lines = src.split('\n'); let classAttrs = ''; let classRoute = ''; let pending = ''; let inClass = false;
      for (const raw of lines) {
        const line = raw.trim();
        if (/^\[/.test(line) && !inClass) { pending += ' ' + line; continue; }
        if (/\bclass\b/.test(line) && /Controller/.test(line)) { inClass = true; classAttrs = pending; pending = ''; const r = classAttrs.match(/Route\("([^"]+)"\)/); classRoute = r ? r[1] : ''; continue; }
        if (!inClass) { pending = ''; continue; }
        let L = line;
        if (/^\[/.test(L) && /\]\s*public\s/.test(L)) { const i = L.indexOf('] public'); pending += ' ' + L.slice(0, i + 1); L = L.slice(i + 2); }
        else if (/^\[/.test(L)) { pending += ' ' + L; continue; }
        if (/^public\s/.test(L) && /\(/.test(L)) {
          const h = pending.match(/Http(Get|Post|Put|Patch|Delete)(?:\("([^"]*)"\))?/g) || [];
          for (const one of h) {
            const mm = one.match(/Http(Get|Post|Put|Patch|Delete)(?:\("([^"]*)"\))?/); const sub = mm[2] || '';
            let route = sub.startsWith('~/') ? sub.slice(1) : (classRoute + (sub ? '/' + sub : ''));
            route = route.replace(/\{version:apiVersion\}/g, '1').replace(/\{([^}:]+):[^}]+\}/g, '{$1}').replace(/\[controller\]/gi, '');
            out.set(mm[1].toUpperCase() + ' ' + norm(route.replace('/api/v1', '/api/v1')), authOf(pending, authOf(classAttrs, 'anonymous')));
          }
          pending = ''; continue;
        }
        pending = '';
      }
    } else if (/MapGroup\(/.test(src)) {
      const grp = src.match(/MapGroup\("([^"]+)"/); const prefix = grp ? grp[1].replace('{version}', '1').replace(/\{version:apiVersion\}/, '1') : '';
      const stmts = src.split(/(?=\bg\.Map(?:Get|Post|Put|Patch|Delete)\()/);
      for (const st of stmts) {
        const m = st.match(/\bg\.Map(Get|Post|Put|Patch|Delete)\("([^"]*)"/); if (!m) continue;
        const route = (prefix + m[2]).replace(/\{([^}:]+):[^}]+\}/g, '{$1}');
        let auth = 'anonymous';
        if (/\.AllowAnonymous\(\)/.test(st)) auth = 'anonymous';
        else { const ra = st.match(/\.RequireAuthorization\((?:Policies\.(\w+))?\)/); if (ra) auth = ra[1] ? 'policy:' + ra[1] : 'user'; }
        out.set(m[1].toUpperCase() + ' ' + norm(route), auth);
      }
    }
  }
  return out;
}

// ---------- 2. schema helpers ----------
const FIELD_DOCS = {
  id: 'Unique identifier (GUID)', userid: 'Identifier of the user (GUID)', productid: 'Identifier of the product (GUID)', orderid: 'Identifier of the order (GUID)',
  email: 'E-mail address', username: 'Unique login name', password: 'Account password (sent over TLS; never logged)', name: 'Display name', sku: 'Stock keeping unit, unique per product',
  price: 'Unit price in INR', total: 'Grand total after discount and shipping, in INR', subtotal: 'Sum of line totals before discount, in INR', discount: 'Discount amount applied, in INR',
  quantity: 'Number of units', status: 'Current lifecycle status', createdat: 'Creation timestamp (UTC, ISO-8601)', updatedat: 'Last update timestamp (UTC, ISO-8601)',
  page: '1-based page number', pagesize: 'Items per page (max 100)', totalcount: 'Total number of matching items', totalpages: 'Total number of pages', items: 'Items of the current page',
  sort: 'Sort field name', desc: 'true = descending order', q: 'Free-text search term', accesstoken: 'JWT bearer access token (RS256, 15 min)', refreshtoken: 'Opaque refresh token (7 days)',
  roles: 'Role names granted to the user', code: 'Short code / identifier', reason: 'Free-text reason', rating: 'Rating from 1 to 5', title: 'Short title', comment: 'Free-text comment',
  description: 'Human-readable description', imageurl: 'Relative or absolute URL of the image', categoryid: 'Identifier of the category (GUID)', brandid: 'Identifier of the brand (GUID)',
  concurrencystamp: 'Optimistic-concurrency token; also used as the HTTP ETag', isactive: 'Whether the item is active/visible', isdeleted: 'Soft-delete flag', method: 'Method key',
  trackingnumber: 'Carrier tracking number', carrier: 'Carrier name', currency: 'ISO currency code', amount: 'Monetary amount in INR', token: 'Opaque token', hide: 'true = hide, false = show',
  postalcode: 'Postal / PIN code', phone: 'Phone number', city: 'City', state: 'State / region', country: 'Country', line1: 'Address line 1', line2: 'Address line 2', fullname: 'Full name',
  firstname: 'Given name', lastname: 'Family name', correlationid: 'Request correlation id for log tracing', message: 'Human-readable message', type: 'Type discriminator',
  ordernumber: 'Human-friendly order number', paymentmethod: 'Payment method key (card, upi, wallet, cod)', paymenttoken: 'Demo payment token (tok_ok, tok_decline, tok_flaky)', shippingmethod: 'Shipping method key (economy, standard, express)',
  couponcode: 'Coupon code applied', helpfulcount: 'Number of helpful votes', averagerating: 'Average rating (0-5)', ratingcount: 'Number of ratings', onhand: 'Units physically in stock', reserved: 'Units reserved by open orders', available: 'Units available to sell',
};
const humanize = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
const describe = (name, type) => FIELD_DOCS[name.toLowerCase()] || (type === 'boolean' ? humanize(name) + ' (true/false)' : type === 'array' ? 'List of ' + humanize(name).toLowerCase() : humanize(name));

function convert(s, comps, depth = 0, seen = []) {
  if (!s) return { type: 'object' };
  if (s.$ref) {
    const key = s.$ref.split('/').pop(); if (seen.includes(key) || depth > 6) return { type: 'object', description: 'Recursive: ' + key.split('.').pop() };
    return { ...convert(comps[key], comps, depth + 1, [...seen, key]), name: key.split('.').pop() };
  }
  if (s.allOf && s.allOf.length === 1) return convert(s.allOf[0], comps, depth + 1, seen);
  const out = { type: Array.isArray(s.type) ? s.type[0] : s.type || (s.properties ? 'object' : 'object') };
  if (s.format) out.format = s.format; if (s.nullable) out.nullable = true; if (s.description) out.description = s.description; if (s.enum) out.enum = s.enum;
  if (s.minLength != null) out.minLength = s.minLength; if (s.maxLength != null) out.maxLength = s.maxLength; if (s.minimum != null) out.minimum = s.minimum; if (s.maximum != null) out.maximum = s.maximum;
  if (s.example !== undefined) out.example = s.example;
  if (s.items) out.items = convert(s.items, comps, depth + 1, seen);
  if (s.properties) {
    out.properties = {}; for (const [k, v] of Object.entries(s.properties)) out.properties[k] = convert(v, comps, depth + 1, seen);
    if (s.required) out.required = s.required;
  }
  if (s.additionalProperties && typeof s.additionalProperties === 'object') out.additional = convert(s.additionalProperties, comps, depth + 1, seen);
  return out;
}
function infer(v, depth = 0) {
  if (v === null || v === undefined) return { type: 'string', nullable: true };
  if (Array.isArray(v)) return { type: 'array', items: v.length ? infer(v[0], depth + 1) : { type: 'object' } };
  switch (typeof v) {
    case 'number': return { type: Number.isInteger(v) ? 'integer' : 'number' };
    case 'boolean': return { type: 'boolean' };
    case 'string': return /^\d{4}-\d\d-\d\dT/.test(v) ? { type: 'string', format: 'date-time' } : GUID.test(v) && v.length === 36 ? (GUID.lastIndex = 0, { type: 'string', format: 'uuid' }) : { type: 'string' };
    default: {
      if (depth > 5) return { type: 'object' };
      const properties = {}; for (const [k, x] of Object.entries(v)) properties[k] = infer(x, depth + 1);
      return { type: 'object', properties };
    }
  }
}
function decorate(schema, nameHint = '') {
  if (!schema) return schema;
  if (schema.properties) for (const [k, v] of Object.entries(schema.properties)) { decorate(v, k); if (!v.description) v.description = describe(k, v.type); }
  if (schema.items) decorate(schema.items, nameHint);
  return schema;
}
function trimExample(v, depth = 0) {
  if (Array.isArray(v)) return v.slice(0, 2).map((x) => trimExample(x, depth + 1));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = trimExample(x, depth + 1); return o; }
  if (typeof v === 'string' && v.length > 120) return v.slice(0, 117) + '...';
  return v;
}
function exampleFromSchema(s, name = '') {
  if (!s) return null;
  if (s.example !== undefined) return s.example;
  if (s.enum) return s.enum[0];
  switch (s.type) {
    case 'string': {
      const n = name.toLowerCase();
      if (s.format === 'uuid') return '00000000-0000-0000-0000-000000000000'; if (s.format === 'date-time') return new Date().toISOString();
      if (n.includes('email')) return 'alice@example.com'; if (n.includes('password')) return 'Pass@123'; if (n.includes('username')) return 'alice'; if (n.includes('phone')) return '9876543210';
      if (n.includes('postal')) return '560001'; if (n.includes('city')) return 'Bengaluru'; if (n.includes('state')) return 'Karnataka'; if (n.includes('sku')) return 'EL-1001';
      return 'string';
    }
    case 'integer': return n1(name, 1); case 'number': return n1(name, 100); case 'boolean': return false;
    case 'array': return [exampleFromSchema(s.items, name)];
    default: { const o = {}; for (const [k, v] of Object.entries(s.properties || {})) o[k] = exampleFromSchema(v, k); return o; }
  }
}
const n1 = (name, d) => (/page$/i.test(name) ? 1 : /size/i.test(name) ? 20 : d);

// ---------- 3. build the catalogue ----------
const authMap = parseAuth();
const catalogue = [];
for (const [svc, label, port] of SERVICES) {
  const doc = await (await fetch(`http://localhost:${port}/swagger/v1/swagger.json`)).json();
  const comps = doc.components?.schemas || {};
  for (const [p, item] of Object.entries(doc.paths)) {
    const shared = item.parameters || [];
    for (const [method, op] of Object.entries(item)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
      const M = method.toUpperCase();
      const key = M + ' ' + norm(p);
      const auth = overrides[key]?.auth || authMap.get(key) || 'user';
      const params = [...shared, ...(op.parameters || [])].map((x) => {
        const sc = convert(x.schema, comps);
        return { in: x.in, name: x.name, type: sc.type + (sc.format ? `(${sc.format})` : ''), required: !!x.required || x.in === 'path', description: x.description || describe(x.name, sc.type), enum: sc.enum, example: sc.example ?? (x.in === 'path' ? undefined : exampleFromSchema(sc, x.name)), default: x.schema?.default };
      });
      let body = null;
      if (op.requestBody) {
        const content = op.requestBody.content || {}; const ct = Object.keys(content).find((c) => c === 'application/json') || Object.keys(content)[0];
        const sc = content[ct]?.schema ? convert(content[ct].schema, comps) : { type: 'object' };
        const obs = observed[key]?.request;
        const isFile = ct?.startsWith('multipart');
        body = { contentType: isFile ? 'multipart/form-data' : /json-patch/.test(p) || /patch/i.test(M) ? 'application/json-patch+json' : 'application/json', required: !!op.requestBody.required, schema: decorate(sc), example: obs ?? exampleFromSchema(sc), isFile };
        if (M === 'PATCH') { body.contentType = 'application/json-patch+json'; body.example = [{ op: 'replace', path: '/price', value: 999 }]; body.schema = { type: 'array', description: 'JSON Patch (RFC 6902) operations', items: { type: 'object', properties: { op: { type: 'string', enum: ['add', 'replace', 'remove'], description: 'Patch operation' }, path: { type: 'string', description: 'JSON pointer to the property' }, value: { type: 'string', description: 'New value' } } } }; }
      }
      const responses = [];
      for (const [st, r] of Object.entries(op.responses || {})) {
        const c = r.content && (r.content['application/json'] || Object.values(r.content)[0]);
        let schema = c?.schema ? decorate(convert(c.schema, comps)) : null; let example = null;
        const obs = observed[key]?.responses?.[st];
        if (obs !== undefined && obs !== null && (!schema || !schema.properties && !schema.items)) { schema = decorate(infer(obs)); }
        if (obs !== undefined) example = trimExample(obs);
        responses.push({ status: st, description: r.description || (st === '200' ? 'Success' : ''), schema, example });
      }
      catalogue.push({ id: '', service: svc, serviceLabel: label, port, tag: (op.tags && op.tags[0]) || label, method: M, path: p, summary: (op.summary || op.description || '').trim(), auth, internal: p.includes('/internal/'), needsCookie: p.startsWith('/connect/authorize') || p.startsWith('/connect/logout'), params, body, responses, observedKey: key });
    }
  }
}
// operations that exist on the gateway only
const gw = (method, p, summary, desc, example) => ({ id: '', service: 'gateway', serviceLabel: 'Gateway', port: 26080, tag: 'Gateway', method, path: p, summary, auth: (method === 'POST' && p.includes('client-logs')) || p.includes('gateway/info') ? 'anonymous' : 'policy:' + (p.includes('dashboard') ? 'Staff' : 'user'), internal: false, needsCookie: false,
  params: [...(p.includes('{id}') ? [{ in: 'path', name: 'id', type: 'string(uuid)', required: true, description: 'Identifier of the order (GUID)' }] : [])], body: method === 'POST' ? { contentType: 'application/json', required: true, schema: decorate({ type: 'object', properties: { unit: { type: 'string' }, events: { type: 'array', items: { type: 'object', properties: { level: { type: 'string', enum: ['debug', 'info', 'warn', 'error'] }, message: { type: 'string' }, route: { type: 'string' }, correlationId: { type: 'string' }, timestamp: { type: 'string', format: 'date-time' } } } } } }), example: { unit: 'shell', events: [{ level: 'error', message: 'Example client error', route: '/', timestamp: new Date().toISOString() }] } } : null,
  responses: [{ status: '200', description: desc, schema: example ? decorate(infer(example)) : null, example: example ? trimExample(example) : null }], observedKey: method + ' ' + norm(p) });
for (const [m, p, s, d] of [['GET', '/api/v1/admin/dashboard', 'Aggregated admin dashboard (sales, catalog, users, inventory, notifications) built by the gateway from several services', 'Dashboard aggregate'], ['GET', '/api/v1/aggregate/orders/{id}', 'Order + payment + shipment in one call, aggregated by the gateway', 'Order bundle'], ['GET', '/api/v1/gateway/info', 'Gateway identity and number of configured YARP routes (anonymous)', 'Gateway info'], ['POST', '/api/v1/client-logs', 'Receives batches of front-end log events and writes them to the structured log (anonymous, rate limited)', 'Accepted']]) {
  const g = gw(m, p, s, d, observed[m + ' ' + norm(p)]?.responses?.['200']); if (m === 'POST') g.responses = [{ status: '202', description: d, schema: decorate({ type: 'object', properties: { accepted: { type: 'integer' } } }), example: { accepted: 1 } }]; catalogue.push(g);
}

// ---------- 4. live probe: GETs without an observed response ----------
let token = null;
try { const r = await fetch(`${GATEWAY}/api/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userNameOrEmail: 'abhig', password: 'Pass@123' }) }); token = (await r.json()).accessToken; } catch { console.warn('! could not log in for probing'); }
const sampleIds = {}; // path-param name -> real id learned from list responses
async function probe(e) {
  if (!token || e.method !== 'GET' || e.internal || e.needsCookie || e.responses.some((r) => r.example && r.status === '200')) return;
  let url = e.path; const miss = [];
  url = url.replace(/\{(\w+)\}/g, (_, n) => (sampleIds[n] ? sampleIds[n] : (miss.push(n), '')));
  if (miss.length) return;
  try { const r = await fetch(GATEWAY + url, { headers: { authorization: 'Bearer ' + token } }); if (!r.ok) return; const j = await r.json(); const res = e.responses.find((x) => x.status === '200'); if (res) { if (!res.schema || (!res.schema.properties && !res.schema.items)) res.schema = decorate(infer(j)); res.example = trimExample(j); } } catch { /* ignore */ }
}
try { const prods = await (await fetch(`${GATEWAY}/api/v1/products?pageSize=3`)).json(); sampleIds.productId = sampleIds.id = prods.items[0].id; } catch { /* ignore */ }
for (const e of catalogue) await probe(e);

// ---------- 5. naming + auth sanity, outputs ----------
const used = new Map();
const cap = (s) => s.replace(/(^|[-_ ])(\w)/g, (_, __, c) => c.toUpperCase());
for (const e of catalogue) {
  const segs = e.path.replace(/^\/(api\/v1\/)?/, '').split('/').filter(Boolean).map((s) => { const m = s.match(/^\{(\w+)\}$/); return m ? 'By' + cap(m[1]) : cap(s.replace(/[^a-zA-Z0-9]+/g, '-')); });
  let name = e.method.toLowerCase() + segs.join(''); name = name.replace(/-/g, ''); let k = `${e.service}.${name}`; let i = 2; while (used.has(k)) k = `${e.service}.${name}${i++}`;
  used.set(k, 1); e.name = k.split('.')[1]; e.id = `${e.service}.${e.name}`;
  e.url = { gateway: GATEWAY + e.path, service: `http://localhost:${e.port}${e.path}` };
}
const sorted = catalogue.sort((a, b) => a.service.localeCompare(b.service) || a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
const outDir = path.join(root, 'libs', 'api-contract', 'src'); fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'endpoints.generated.ts'), `/* eslint-disable */\n// GENERATED by tools/gen-endpoints.mjs on ${new Date().toISOString().slice(0, 10)} from the backend OpenAPI documents + controller source + observed responses. Do not edit.\nimport type { EndpointInfo } from './types';\nexport const ENDPOINTS: EndpointInfo[] = ${JSON.stringify(sorted, null, 1)} as EndpointInfo[];\n`);
let client = `/* eslint-disable */\n// GENERATED by tools/gen-endpoints.mjs. Do not edit. One function per backend operation: api.<service>.<name>({ path?, query?, headers?, body? }).\nimport { invoke, type CallArgs } from './runtime';\nexport const api = {\n`;
for (const [svc] of [...SERVICES.map((s) => s), ['gateway']]) {
  client += `  ${svc}: {\n`;
  for (const e of sorted.filter((x) => x.service === svc)) client += `    /** ${e.method} ${e.path} — ${e.summary.replace(/\*\//g, '').slice(0, 110)} */\n    ${e.name}: <T = any>(a: CallArgs = {}) => invoke<T>('${e.method}', '${e.path}', a, '${e.id}'),\n`;
  client += '  },\n';
}
client += '} as const;\n';
fs.writeFileSync(path.join(outDir, 'client.generated.ts'), client);
const cnt = sorted.length; const withEx = sorted.filter((e) => e.responses.some((r) => r.example)).length; const byAuth = {};
for (const e of sorted) byAuth[e.auth] = (byAuth[e.auth] || 0) + 1;
console.log(`catalogue: ${cnt} operations (${sorted.filter((e) => e.service !== 'gateway').length} service + ${sorted.filter((e) => e.service === 'gateway').length} gateway-only), ${withEx} with an example response`);
console.log('auth classes:', JSON.stringify(byAuth));
// auth sanity: GET operations that the source says are anonymous must answer 200/404 without a token; protected ones must answer 401
let bad = 0;
for (const e of sorted.filter((x) => x.method === 'GET' && !x.internal && !x.needsCookie && x.service !== 'gateway' && !/\{/.test(x.path))) {
  try { const r = await fetch(GATEWAY + e.path); const anon = r.status !== 401 && r.status !== 403; if ((e.auth === 'anonymous') !== anon) { bad++; console.warn(`  auth mismatch: GET ${e.path} source=${e.auth} actual=${r.status}`); } } catch { /* gateway down */ }
}
console.log(bad ? `! ${bad} auth classification mismatches` : 'auth classification matches live behaviour for every parameter-less GET');
