#!/usr/bin/env node
// Node-specific end-to-end checks THROUGH THE GATEWAY (complements scripts/e2e-smoke.py, the 131 parity checks):
// OAuth2 (PKCE, client credentials, refresh, introspect, revoke), OIDC, lockout, refresh-token rotation + reuse detection, multi-role admin,
// forgot/reset password, 401/403 matrix, CORS, image upload, browser log intake + masking, CSV export, invoice (worker thread), rate limiting.
// Usage: node scripts/e2e-extra.mjs [--gateway http://localhost:23080] [--es http://localhost:28200] [--no-ratelimit]
import { createHash, randomBytes } from 'node:crypto';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const GW = arg('--gateway', 'http://localhost:23080'); const ES = arg('--es', 'http://localhost:28200');
let passed = 0, failed = 0; const failures = [];
const check = (name, cond, detail = '') => { if (cond) { passed++; console.log(`  PASS  ${name}`); } else { failed++; failures.push(name); console.log(`  FAIL  ${name}  ${detail}`); } };
const section = (t) => console.log(`\n== ${t}`);
const call = async (method, path, { body, token, headers = {}, form, raw } = {}) => {
  const h = { ...headers }; if (token) h.authorization = `Bearer ${token}`;
  let b; if (form) { b = new URLSearchParams(form); h['content-type'] = 'application/x-www-form-urlencoded'; } else if (body !== undefined) { b = JSON.stringify(body); h['content-type'] = h['content-type'] ?? 'application/json'; }
  const r = await fetch(path.startsWith('http') ? path : GW + path, { method, headers: h, body: b, redirect: 'manual' });
  const t = await r.text(); let j = t; try { j = t ? JSON.parse(t) : null; } catch { /* text */ }
  return { status: r.status, body: raw ? t : j, headers: r.headers };
};
const login = async (u, p) => { const r = await call('POST', '/api/v1/auth/login', { body: { userNameOrEmail: u, password: p } }); return r.status === 200 ? r.body : null; };
const jwt = (t) => JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString());
const sfx = randomBytes(3).toString('hex');

const admin = await login('abhig', 'Pass@123'); const mgr = await login('manager1', 'Manager@123'); const alice = await login('alice', 'Alice@123');
check('seeded admin / manager / customer can log in', admin && mgr && alice);

section('OIDC discovery + JWKS + userinfo');
const disc = (await call('GET', '/.well-known/openid-configuration')).body;
check('discovery lists endpoints, S256 and RS256', disc.issuer && disc.authorization_endpoint && disc.code_challenge_methods_supported.includes('S256') && disc.id_token_signing_alg_values_supported.includes('RS256'));
const keys = (await call('GET', disc.jwks_uri)).body; check('JWKS: RS256 signing key with kid', keys.keys[0].alg === 'RS256' && keys.keys[0].kid && !keys.keys[0].d, 'private part must never be published');
const claims = jwt(admin.accessToken); check('access token: iss/aud/sub/jti/exp + role + scope claims', claims.iss === disc.issuer && claims.aud === 'ecom-api' && claims.sub && claims.jti && claims.exp && claims.role.includes('Admin') && claims.scope.includes('openid'));
const ui = await call('GET', '/connect/userinfo', { token: admin.accessToken }); check('userinfo returns sub, email, roles', ui.status === 200 && ui.body.sub === claims.sub && ui.body.roles.includes('Admin') && ui.body.email);
check('userinfo without token -> 401', (await call('GET', '/connect/userinfo')).status === 401);

section('OAuth2: authorization code + PKCE (public client ecom-spa)');
const verifier = randomBytes(32).toString('base64url'); const challenge = createHash('sha256').update(verifier).digest('base64url'); const redirect = 'http://localhost:27000/auth/callback';
const qs = (o) => new URLSearchParams(o).toString();
const authz = (extra = {}, token = alice.accessToken) => call('GET', `/connect/authorize?${qs({ response_type: 'code', client_id: 'ecom-spa', redirect_uri: redirect, scope: 'openid profile email offline_access', state: 'st1', nonce: 'n1', code_challenge: challenge, code_challenge_method: 'S256', response_mode: 'json', ...extra })}`, { token });
check('authorize without a session -> 401 login_required', (await authz({}, null)).status === 401);
check('authorize with an unregistered redirect_uri is rejected', (await authz({ redirect_uri: 'http://evil.example/cb' })).status === 400);
check('authorize without PKCE challenge is rejected for a public client', (await authz({ code_challenge: '' })).status === 400);
const a1 = await authz(); check('authorize issues a one-time code and echoes state', a1.status === 200 && a1.body.code && a1.body.state === 'st1', JSON.stringify(a1.body));
const bad = await call('POST', '/connect/token', { form: { grant_type: 'authorization_code', code: a1.body.code, redirect_uri: redirect, client_id: 'ecom-spa', code_verifier: 'wrong-verifier' } }); check('wrong PKCE verifier -> invalid_grant', bad.status === 400 && bad.body.title === 'invalid_grant', JSON.stringify(bad.body));
const a2 = await authz(); const tok = await call('POST', '/connect/token', { form: { grant_type: 'authorization_code', code: a2.body.code, redirect_uri: redirect, client_id: 'ecom-spa', code_verifier: verifier } });
check('code + correct verifier -> access, id and refresh token', tok.status === 200 && tok.body.access_token && tok.body.id_token && tok.body.refresh_token, JSON.stringify(tok.body).slice(0, 200));
const idc = tok.body.id_token ? jwt(tok.body.id_token) : {}; check('id_token carries nonce, aud=client, name, email, roles', idc.nonce === 'n1' && idc.aud === 'ecom-spa' && idc.email && idc.roles?.includes('Customer'));
check('the same code cannot be used twice', (await call('POST', '/connect/token', { form: { grant_type: 'authorization_code', code: a2.body.code, redirect_uri: redirect, client_id: 'ecom-spa', code_verifier: verifier } })).status === 400);
const rt = await call('POST', '/connect/token', { form: { grant_type: 'refresh_token', refresh_token: tok.body.refresh_token, client_id: 'ecom-spa' } }); check('refresh_token grant (public client)', rt.status === 200 && rt.body.access_token && rt.body.refresh_token !== tok.body.refresh_token);
check('rotated refresh token cannot be reused', (await call('POST', '/connect/token', { form: { grant_type: 'refresh_token', refresh_token: tok.body.refresh_token, client_id: 'ecom-spa' } })).status === 400);

section('OAuth2: client credentials, introspection, revocation');
const cc = await call('POST', '/connect/token', { form: { grant_type: 'client_credentials', client_id: 'gateway', client_secret: 'dev-secret-gateway', scope: 'api' } });
check('client_credentials works and yields the Service role', cc.status === 200 && jwt(cc.body.access_token).role.includes('Service'));
check('wrong client secret -> 401 invalid_client', (await call('POST', '/connect/token', { form: { grant_type: 'client_credentials', client_id: 'gateway', client_secret: 'nope' } })).status === 401);
check('public client cannot use client_credentials', (await call('POST', '/connect/token', { form: { grant_type: 'client_credentials', client_id: 'ecom-spa' } })).status === 400);
const svc = cc.body.access_token;
check('service token reaches StaffOrService endpoints', (await call('GET', '/api/v1/orders/stats', { token: svc })).status === 200);
check('service token is NOT admin (403 on /admin/users)', (await call('GET', '/api/v1/admin/users', { token: svc })).status === 403);
const intro = (t) => call('POST', '/connect/introspect', { form: { token: t, client_id: 'gateway', client_secret: 'dev-secret-gateway' } });
check('introspect: active token', (await intro(alice.accessToken)).body.active === true);
check('introspect requires client authentication', (await call('POST', '/connect/introspect', { form: { token: alice.accessToken } })).status === 401);
const tmp = await login('bob', 'Bob@12345'); const rev = await call('POST', '/connect/revoke', { form: { token: tmp.accessToken, client_id: 'gateway', client_secret: 'dev-secret-gateway' } });
check('revoke access token -> immediately rejected everywhere', rev.status === 200 && (await call('GET', '/api/v1/auth/me', { token: tmp.accessToken })).status === 401 && (await intro(tmp.accessToken)).body.active === false);
const t2 = await login('bob', 'Bob@12345'); await call('POST', '/connect/revoke', { form: { token: t2.refreshToken, client_id: 'gateway', client_secret: 'dev-secret-gateway' } });
check('revoke refresh token -> refresh fails', (await call('POST', '/api/v1/auth/refresh', { body: { refreshToken: t2.refreshToken } })).status === 401);

section('Account security: lockout, refresh rotation, password reset');
const u = `sec_${sfx}`; const pw = 'Sec@12345';
check('register', (await call('POST', '/api/v1/auth/register', { body: { userName: u, email: `${u}@ecom.local`, password: pw, firstName: 'S', lastName: 'U' } })).status === 201);
const p1 = await login(u, pw); const r1 = await call('POST', '/api/v1/auth/refresh', { body: { refreshToken: p1.refreshToken } });
check('refresh rotates the refresh token', r1.status === 200 && r1.body.refreshToken !== p1.refreshToken);
const reuse = await call('POST', '/api/v1/auth/refresh', { body: { refreshToken: p1.refreshToken } });
check('reusing an old refresh token is detected (401)', reuse.status === 401);
check('...and revokes the whole token family', (await call('POST', '/api/v1/auth/refresh', { body: { refreshToken: r1.body.refreshToken } })).status === 401);
for (let i = 0; i < 5; i++) await call('POST', '/api/v1/auth/login', { body: { userNameOrEmail: u, password: 'Wrong@1234' } });
const locked = await call('POST', '/api/v1/auth/login', { body: { userNameOrEmail: u, password: pw } });
check('5 failed logins lock the account (correct password refused)', locked.status === 401 && /locked/i.test(locked.body.detail), JSON.stringify(locked.body));
const fp = await call('POST', '/api/v1/auth/forgot-password', { body: { email: `${u}@ecom.local` } });
check('forgot-password returns a dev token only because EXPOSE_TOKENS_IN_DEV=true', fp.status === 200 && fp.body.resetToken, JSON.stringify(fp.body));
check('unknown e-mail gets the same answer (no account enumeration)', (await call('POST', '/api/v1/auth/forgot-password', { body: { email: 'nobody@ecom.local' } })).body.message === fp.body.message);
check('reset with a weak password is rejected', (await call('POST', '/api/v1/auth/reset-password', { body: { email: `${u}@ecom.local`, token: fp.body.resetToken, newPassword: 'weak' } })).status === 400);
const fp2 = await call('POST', '/api/v1/auth/forgot-password', { body: { email: `${u}@ecom.local` } });
check('reset password -> 204 and the lockout is cleared', (await call('POST', '/api/v1/auth/reset-password', { body: { email: `${u}@ecom.local`, token: fp2.body.resetToken, newPassword: 'NewSec@123' } })).status === 204 && !!(await login(u, 'NewSec@123')));
check('reset token is single use', (await call('POST', '/api/v1/auth/reset-password', { body: { email: `${u}@ecom.local`, token: fp2.body.resetToken, newPassword: 'Another@123' } })).status === 422);
const me2 = await login(u, 'NewSec@123'); check('change-password needs the current password', (await call('POST', '/api/v1/auth/change-password', { token: me2.accessToken, body: { currentPassword: 'bad', newPassword: 'Third@1234' } })).status === 422);

section('Admin: users with MULTIPLE roles');
const aid = admin.user.id;
const cu = await call('POST', '/api/v1/admin/users', { token: admin.accessToken, body: { userName: `multi_${sfx}`, email: `multi_${sfx}@ecom.local`, password: 'Multi@12345', firstName: 'M', lastName: 'R', roles: ['Customer', 'Manager'] } });
check('create a user with two roles', cu.status === 201 && cu.body.roles.length === 2, JSON.stringify(cu.body));
const lst = (await call('GET', `/api/v1/admin/users?q=multi_${sfx}`, { token: admin.accessToken })).body.items[0];
check('GET /admin/users returns the assigned roles (saved roles are listed)', lst && lst.roles.includes('Customer') && lst.roles.includes('Manager'), JSON.stringify(lst));
const set = await call('PUT', `/api/v1/admin/users/${cu.body.id}/roles`, { token: admin.accessToken, body: { roles: ['Manager', 'Admin', 'Customer'] } });
check('assign three roles', set.status === 200 && set.body.roles.length === 3, JSON.stringify(set.body));
check('the new roles are in a fresh token', jwt((await login(`multi_${sfx}`, 'Multi@12345')).accessToken).role.length === 3);
check('empty role list -> 400', (await call('PUT', `/api/v1/admin/users/${cu.body.id}/roles`, { token: admin.accessToken, body: { roles: [] } })).status === 400);
check('unknown role -> 400', (await call('PUT', `/api/v1/admin/users/${cu.body.id}/roles`, { token: admin.accessToken, body: { roles: ['Root'] } })).status === 400);
check('an admin cannot remove their own Admin role', (await call('PUT', `/api/v1/admin/users/${aid}/roles`, { token: admin.accessToken, body: { roles: ['Customer'] } })).status === 422);
check('an admin cannot lock themselves', (await call('POST', `/api/v1/admin/users/${aid}/lock`, { token: admin.accessToken })).status === 422);
check('lock a user -> cannot log in', (await call('POST', `/api/v1/admin/users/${cu.body.id}/lock?locked=true`, { token: admin.accessToken })).status === 204 && !(await login(`multi_${sfx}`, 'Multi@12345')));
check('unlock -> can log in again', (await call('POST', `/api/v1/admin/users/${cu.body.id}/lock?locked=false`, { token: admin.accessToken })).status === 204 && !!(await login(`multi_${sfx}`, 'Multi@12345')));
const st = (await call('GET', '/api/v1/admin/users/stats', { token: admin.accessToken })).body; check('stats: users per role', st.totalUsers >= 6 && st.usersPerRole.Admin >= 2 && st.usersPerRole.Manager >= 1);

section('Authorisation matrix (anonymous / customer / manager / admin)');
const M = [
  ['GET', '/api/v1/products', [200, 200, 200, 200]], ['GET', '/api/v1/cart', [401, 200, 200, 200]], ['GET', '/api/v1/inventory', [401, 403, 200, 200]], ['GET', '/api/v1/coupons', [401, 403, 200, 200]],
  ['GET', '/api/v1/admin/users', [401, 403, 403, 200]], ['GET', '/api/v1/admin/dashboard', [401, 403, 200, 200]], ['GET', '/api/v1/orders', [401, 403, 200, 200]], ['GET', '/api/v1/payments', [401, 403, 200, 200]],
  ['GET', '/api/v1/shipments', [401, 403, 200, 200]], ['GET', '/api/v1/notifications', [401, 403, 200, 200]], ['GET', '/api/v1/returns', [401, 403, 200, 200]], ['GET', '/api/v1/orders/export', [401, 403, 200, 200]],
  ['DELETE', '/api/v1/coupons/expired', [401, 403, 403, 200]], ['GET', '/api/v1/gateway/info', [200, 200, 200, 200]],
];
for (const [m, p, exp] of M) { const got = []; for (const t of [undefined, alice.accessToken, mgr.accessToken, admin.accessToken]) got.push((await call(m, p, { token: t })).status); check(`${m} ${p}  anon/cust/mgr/admin = ${exp.join('/')}`, got.join() === exp.join(), `got ${got.join('/')}`); }

section('Gateway: CORS, aggregation, upload, CSV, invoice');
const pf = await fetch(`${GW}/api/v1/products`, { method: 'OPTIONS', headers: { origin: 'http://localhost:27000', 'access-control-request-method': 'GET' } });
check('CORS preflight allows the configured UI origin with credentials', pf.headers.get('access-control-allow-origin') === 'http://localhost:27000' && pf.headers.get('access-control-allow-credentials') === 'true');
const bad2 = await fetch(`${GW}/api/v1/products`, { method: 'OPTIONS', headers: { origin: 'http://evil.example', 'access-control-request-method': 'GET' } }); check('CORS preflight from an unknown origin gets no allow-origin', !bad2.headers.get('access-control-allow-origin'));
const gi = (await call('GET', '/api/v1/gateway/info')).body; check('gateway/info lists the 10 services as Up', gi.services.length === 10 && gi.services.every((s) => s.status === 'Up'), JSON.stringify(gi.services.filter((s) => s.status !== 'Up')));
const dash = await call('GET', '/api/v1/admin/dashboard', { token: admin.accessToken }); check('dashboard has all sections and no degraded flag', dash.status === 200 && dash.body.sales && dash.body.catalog && dash.body.payments && dash.body.users && dash.body.reviews && !dash.body.degraded, Object.keys(dash.body).join());
const mdash = await call('GET', '/api/v1/admin/dashboard', { token: mgr.accessToken }); check('manager sees the dashboard without the admin-only users block', mdash.status === 200 && mdash.body.users === null);
const prod = (await call('GET', '/api/v1/products?pageSize=1')).body.items[0];
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==', 'base64');
const fd = new FormData(); fd.append('file', new Blob([png], { type: 'image/png' }), 'dot.png');
const up = await fetch(`${GW}/api/v1/products/${prod.id}/image`, { method: 'POST', headers: { authorization: `Bearer ${mgr.accessToken}` }, body: fd }); const upj = await up.json();
check('manager uploads a product image (multipart)', up.status === 200 && upj.imageUrl?.startsWith('/uploads/'), JSON.stringify(upj));
check('uploaded image is served through the gateway', (await fetch(GW + upj.imageUrl)).headers.get('content-type')?.startsWith('image/png'));
const csv = (await call('GET', '/api/v1/orders/export', { token: admin.accessToken, raw: true })); check('orders CSV export streams rows', csv.status === 200 && csv.body.startsWith('orderNumber,status') && csv.body.split('\n').length > 3);
const od = (await call('GET', '/api/v1/orders?status=PartiallyReturned&pageSize=1', { token: admin.accessToken })).body.items?.[0];
if (od) { const inv = await fetch(`${GW}/api/v1/orders/${od.id}/invoice`, { headers: { authorization: `Bearer ${admin.accessToken}` } }); const b = Buffer.from(await inv.arrayBuffer()); check('invoice PDF generated in a worker thread', inv.status === 200 && b.subarray(0, 5).toString() === '%PDF-' && b.includes('INVOICE')); }
check('internal endpoints are not routable through the gateway', (await call('GET', '/api/v1/internal/orders/verify-purchase', { token: svc })).status === 404);
check('malformed JSON -> 400 problem details', (await call('POST', '/api/v1/auth/login', { headers: { 'content-type': 'application/json' }, body: undefined, raw: true })).status === 400);

section('Browser log intake + masking');
const marker = `e2e-${sfx}`;
const cl = await call('POST', '/api/v1/client-logs', { body: { unit: 'shell', events: [
  { level: 'error', message: `${marker} boom password=Hunter2 Authorization: Bearer eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmnop`, route: '/shop', data: { token: 'abc123secret', ok: 'visible' } },
  { level: 'info', message: `${marker} ok`, unit: 'storefront' }, { level: 'warn', message: `${marker} warn\nnewline-injection` } ] } });
check('client-logs accepts a batch (202, accepted=3)', cl.status === 202 && cl.body.accepted === 3, JSON.stringify(cl.body));
check('client-logs rejects an empty batch (400)', (await call('POST', '/api/v1/client-logs', { body: { events: [] } })).status === 400);
try {
  await new Promise((r) => setTimeout(r, 3500)); const s = await (await fetch(`${ES}/ecomjs-logs-*/_search`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ size: 10, query: { match_phrase: { msg: marker } } }) })).json();
  const text = JSON.stringify(s.hits?.hits ?? []);
  check('browser logs reach Elasticsearch as service=web-ui', (s.hits?.hits ?? []).length >= 2 && s.hits.hits.every((h) => h._source.service === 'web-ui'), `hits=${s.hits?.hits?.length}`);
  check('secrets are masked in Elasticsearch (no password, bearer or token value)', !/Hunter2|abc123secret|eyJzdWIi/.test(text) && /\*\*\*/.test(text));
  check('control characters are stripped (no log injection)', !/newline-injection/.test(text) || !text.includes('\\n'));
} catch (e) { console.log('  SKIP  Elasticsearch checks (not reachable):', e.message); }

if (!process.argv.includes('--no-ratelimit')) {
  section('Rate limiting (login limiter: 60 / minute / IP)');
  let limited = 0; for (let i = 0; i < 75; i++) { const r = await call('POST', '/api/v1/auth/login', { body: { userNameOrEmail: 'nobody', password: 'x' } }); if (r.status === 429) limited++; }
  check('rapid logins are throttled with 429 problem details', limited > 0, `429 count=${limited}`);
  console.log('  (note: the login limiter stays active for up to a minute after this check)');
}
console.log(`\n==== RESULT: ${passed} passed, ${failed} failed ====`); if (failures.length) console.log('Failed checks:\n  - ' + failures.join('\n  - ')); process.exit(failed ? 1 : 0);
