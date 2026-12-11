import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import type { Request, Response } from 'express';
import { ALLOWED_USER_ROLES, Evt, Topics } from '@ecomjs/contracts';
import { AppError, ApiRouter, bearer, badRequest, business, cfg, clampPage, conflict, Db, events, forbidden, notFound, paged, redis, requireUser, sha256, toKafka, unauthorized, uuid, verifyToken } from '@ecomjs/common';
import type { Logger } from 'pino';
import { hashPassword, jwks, passwordProblems, revokeJti, signAccessToken, signIdToken, TokenSubject, verifyPassword } from './security';

const MAX_FAILED = 5; const LOCKOUT_MIN = 15;
const email = z.string().trim().email('Enter a valid e-mail address.').max(190);
const rolesSchema = z.array(z.string()).min(1, 'At least one role is required.');

export function buildRouters(db: Db, log: Logger) {
  const ev = events(log);
  const auth = new ApiRouter('Auth'); const admin = new ApiRouter('AdminUsers'); const oidc = new ApiRouter('Connect', '');

  // ----------------------------------------------------------------- helpers
  const rolesOf = async (userId: string): Promise<string[]> => (await db('ecomjs_user_roles as ur').join('ecomjs_roles as r', 'r.id', 'ur.role_id').where('ur.user_id', userId).orderBy('r.name').pluck('r.name')) as string[];
  const rolesMap = async (ids: string[]) => {
    const rows = ids.length ? await db('ecomjs_user_roles as ur').join('ecomjs_roles as r', 'r.id', 'ur.role_id').whereIn('ur.user_id', ids).orderBy('r.name').select('ur.user_id', 'r.name') : [];
    const m = new Map<string, string[]>(); for (const r of rows as any[]) (m.get(r.user_id) ?? m.set(r.user_id, []).get(r.user_id)!).push(r.name); return m;
  };
  const subject = async (u: any): Promise<TokenSubject> => ({ id: u.id, userName: u.user_name, email: u.email, firstName: u.first_name, lastName: u.last_name, roles: await rolesOf(u.id) });
  const issueTokens = async (u: any, clientId?: string, scope = 'openid profile email roles offline_access api') => {
    const sub = await subject(u); const at = await signAccessToken(sub, scope, clientId);
    const raw = randomBytes(48).toString('base64url'); const id = uuid();
    await db('ecomjs_refresh_tokens').insert({ id, user_id: u.id, token_hash: sha256(raw), client_id: clientId ?? null, expires_at: new Date(Date.now() + cfg.refreshTtlDays * 86_400_000) });
    return { sub, at, refresh: raw, refreshId: id };
  };
  const loginBody = (t: Awaited<ReturnType<typeof issueTokens>>) => ({ accessToken: t.at.token, refreshToken: t.refresh, tokenType: 'Bearer', expiresIn: t.at.expiresIn, user: { id: t.sub.id, userName: t.sub.userName, roles: t.sub.roles } });
  const findByLogin = (v: string) => db('ecomjs_users').whereRaw('LOWER(user_name) = ?', [v.toLowerCase()]).orWhereRaw('LOWER(email) = ?', [v.toLowerCase()]).first();
  const createToken = async (userId: string, purpose: 'email-confirm' | 'password-reset', ttlMin: number) => {
    const raw = randomBytes(32).toString('base64url');
    await db('ecomjs_user_tokens').insert({ id: uuid(), user_id: userId, purpose, token_hash: sha256(raw), expires_at: new Date(Date.now() + ttlMin * 60_000) }); return raw;
  };
  const useToken = async (userId: string, purpose: string, raw: string) => {
    const t = await db('ecomjs_user_tokens').where({ user_id: userId, purpose, token_hash: sha256(raw) }).whereNull('used_at').where('expires_at', '>', new Date()).first();
    if (!t) return false; await db('ecomjs_user_tokens').where({ id: t.id }).update({ used_at: new Date() }); return true;
  };
  const revokeAllRefresh = (userId: string) => db('ecomjs_refresh_tokens').where({ user_id: userId }).whereNull('revoked_at').update({ revoked_at: new Date() });
  const addRoles = async (trx: any, userId: string, roles: string[]) => {
    const ids = await trx('ecomjs_roles').whereIn('name', roles).select('id'); await trx('ecomjs_user_roles').insert(ids.map((r: any) => ({ user_id: userId, role_id: r.id })));
  };
  const registerUser = async (b: { userName: string; email: string; password: string; firstName: string; lastName: string }, roles: string[], confirmed: boolean) => {
    const problems = passwordProblems(b.password); if (problems.length) throw badRequest('Password does not meet the policy.', { password: problems });
    if (await db('ecomjs_users').whereRaw('LOWER(user_name) = ?', [b.userName.toLowerCase()]).first()) throw business(`Username '${b.userName}' is already taken.`);
    if (await db('ecomjs_users').whereRaw('LOWER(email) = ?', [b.email.toLowerCase()]).first()) throw business(`E-mail '${b.email}' is already registered.`);
    const id = uuid(); const hash = await hashPassword(b.password);
    await db.transaction(async (trx) => {
      await trx('ecomjs_users').insert({ id, user_name: b.userName, email: b.email, first_name: b.firstName, last_name: b.lastName, password_hash: hash, email_confirmed: confirmed ? 1 : 0 });
      await addRoles(trx, id, roles);
      await toKafka(trx, Topics.User, id, Evt.UserRegistered, { userId: id, userName: b.userName, email: b.email, firstName: b.firstName, lastName: b.lastName, roles });
    });
    ev.ok('auth', 'register', `user ${b.userName} registered`, { userId: id, roles });
    return id;
  };
  const cookie = (res: Response, token: string) => res.cookie('ecomjs_auth', token, { httpOnly: true, sameSite: 'lax', path: '/connect', maxAge: cfg.accessTtl * 1000, secure: false });

  // ----------------------------------------------------------------- /auth
  auth.post('/auth/register', { auth: 'anonymous', summary: 'Register a customer account', body: z.object({ userName: z.string().trim().min(3).max(60), email, password: z.string().min(1).max(200), firstName: z.string().trim().min(1).max(80), lastName: z.string().trim().min(1).max(80) }) },
    async (req, res) => {
      const id = await registerUser(req.body, ['Customer'], false); res.status(201);
      const out: any = { id, userName: req.body.userName, email: req.body.email, roles: ['Customer'] };
      if (cfg.exposeTokensInDev && cfg.env !== 'production') out.emailConfirmationToken = await createToken(id, 'email-confirm', 24 * 60);
      return out;
    });
  auth.post('/auth/login', { auth: 'anonymous', summary: 'Password login', body: z.object({ userNameOrEmail: z.string().min(1), password: z.string().min(1) }) }, async (req, res) => {
    const u: any = await findByLogin(req.body.userNameOrEmail);
    const fail = (why: string): never => { ev.fail('auth', 'login', `login failed (${why}) for '${String(req.body.userNameOrEmail).slice(0, 40)}'`, { reason: why }); throw unauthorized('Invalid credentials.'); };
    if (!u) return fail('unknown-user');
    if (u.lockout_end && new Date(u.lockout_end) > new Date()) { ev.fail('auth', 'login', `login refused: account locked`, { userId: u.id, reason: 'locked-out' }); throw unauthorized('Account is locked. Try again later or contact support.'); }
    if (!u.is_active) { ev.fail('auth', 'login', 'login refused: account disabled', { userId: u.id, reason: 'disabled' }); throw unauthorized('Account is disabled.'); }
    if (!(await verifyPassword(req.body.password, u.password_hash))) {
      const n = u.failed_count + 1; const lock = n >= MAX_FAILED;
      await db('ecomjs_users').where({ id: u.id }).update({ failed_count: lock ? 0 : n, lockout_end: lock ? new Date(Date.now() + LOCKOUT_MIN * 60_000) : u.lockout_end });
      if (lock) ev.fail('auth', 'lockout', `account locked for ${LOCKOUT_MIN} minutes after ${MAX_FAILED} failures`, { userId: u.id });
      return fail('bad-password');
    }
    await db('ecomjs_users').where({ id: u.id }).update({ failed_count: 0, lockout_end: null });
    const t = await issueTokens(u); cookie(res, t.at.token);
    ev.ok('auth', 'login', `user ${u.user_name} logged in`, { userId: u.id, roles: t.sub.roles });
    return loginBody(t);
  });
  auth.post('/auth/refresh', { auth: 'anonymous', summary: 'Rotate refresh token', body: z.object({ refreshToken: z.string().min(10) }) }, async (req) => {
    const row: any = await db('ecomjs_refresh_tokens').where({ token_hash: sha256(req.body.refreshToken) }).first();
    if (!row) { ev.fail('auth', 'refresh', 'unknown refresh token'); throw unauthorized('Invalid refresh token.'); }
    if (row.revoked_at) { await revokeAllRefresh(row.user_id); ev.fail('auth', 'refresh', 'revoked refresh token reused: all sessions of the user revoked', { userId: row.user_id }); throw unauthorized('Refresh token reuse detected.'); }
    if (new Date(row.expires_at) < new Date()) throw unauthorized('Refresh token expired.');
    const u: any = await db('ecomjs_users').where({ id: row.user_id }).first();
    if (!u || !u.is_active) throw unauthorized('Account is disabled.');
    const t = await issueTokens(u, row.client_id ?? undefined);
    await db('ecomjs_refresh_tokens').where({ id: row.id }).update({ revoked_at: new Date(), replaced_by: t.refreshId });
    ev.ok('auth', 'refresh', `token refreshed for ${u.user_name}`, { userId: u.id }); return loginBody(t);
  });
  auth.post('/auth/logout', { auth: 'user', summary: 'Revoke the current access token and all refresh tokens' }, async (req, res) => {
    const me = requireUser(req); await revokeJti(me.jti, me.exp); await revokeAllRefresh(me.id); res.clearCookie('ecomjs_auth', { path: '/connect' });
    ev.ok('auth', 'logout', `user ${me.userName} logged out`, { userId: me.id }); res.status(204).end();
  });
  auth.get('/auth/me', { auth: 'user', summary: 'Current user' }, async (req) => {
    const me = requireUser(req); const u: any = await db('ecomjs_users').where({ id: me.id }).first(); if (!u) throw notFound('User not found.');
    return { id: u.id, userName: u.user_name, email: u.email, firstName: u.first_name, lastName: u.last_name, emailConfirmed: !!u.email_confirmed, roles: await rolesOf(u.id) };
  });
  auth.post('/auth/change-password', { auth: 'user', body: z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(1) }) }, async (req, res) => {
    const me = requireUser(req); const u: any = await db('ecomjs_users').where({ id: me.id }).first();
    if (!(await verifyPassword(req.body.currentPassword, u.password_hash))) throw business('Current password is incorrect.');
    const p = passwordProblems(req.body.newPassword); if (p.length) throw badRequest('Password does not meet the policy.', { newPassword: p });
    await db('ecomjs_users').where({ id: u.id }).update({ password_hash: await hashPassword(req.body.newPassword), updated_at: new Date() });
    await revokeAllRefresh(u.id); ev.ok('auth', 'change-password', 'password changed', { userId: u.id }); res.status(204).end();
  });
  auth.post('/auth/forgot-password', { auth: 'anonymous', body: z.object({ email }) }, async (req) => {
    const u: any = await db('ecomjs_users').whereRaw('LOWER(email) = ?', [req.body.email.toLowerCase()]).first();
    const out: any = { message: 'If the account exists, a reset link has been sent.' };
    if (u) { const t = await createToken(u.id, 'password-reset', 30); ev.ok('auth', 'forgot-password', 'reset token issued', { userId: u.id }); if (cfg.exposeTokensInDev && cfg.env !== 'production') out.resetToken = t; }
    return out;
  });
  auth.post('/auth/reset-password', { auth: 'anonymous', body: z.object({ email, token: z.string().min(10), newPassword: z.string().min(1) }) }, async (req, res) => {
    const u: any = await db('ecomjs_users').whereRaw('LOWER(email) = ?', [req.body.email.toLowerCase()]).first();
    if (!u || !(await useToken(u.id, 'password-reset', req.body.token))) { ev.fail('auth', 'reset-password', 'invalid or expired reset token'); throw business('Invalid or expired reset token.'); }
    const p = passwordProblems(req.body.newPassword); if (p.length) throw badRequest('Password does not meet the policy.', { newPassword: p });
    await db('ecomjs_users').where({ id: u.id }).update({ password_hash: await hashPassword(req.body.newPassword), failed_count: 0, lockout_end: null, updated_at: new Date() });
    await revokeAllRefresh(u.id); ev.ok('auth', 'reset-password', 'password reset', { userId: u.id }); res.status(204).end();
  });
  auth.post('/auth/confirm-email', { auth: 'anonymous', body: z.object({ userId: z.string().min(10), token: z.string().min(10) }) }, async (req, res) => {
    if (!(await useToken(req.body.userId, 'email-confirm', req.body.token))) throw business('Invalid or expired confirmation token.');
    await db('ecomjs_users').where({ id: req.body.userId }).update({ email_confirmed: 1 }); res.status(204).end();
  });
  auth.get('/auth/external/providers', { auth: 'anonymous', summary: 'External login providers (mock: not wired to real IdPs)' }, async () => [
    { name: 'Google', enabled: false, mock: true }, { name: 'Microsoft', enabled: false, mock: true }, { name: 'GitHub', enabled: false, mock: true },
  ]);

  // ----------------------------------------------------------------- /admin/users
  admin.get('/admin/users', { auth: 'AdminOnly', summary: 'List users with their roles', query: z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), q: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    const qb = db('ecomjs_users').modify((b) => { if (req.q.q) b.where((w) => w.where('user_name', 'like', `%${req.q.q}%`).orWhere('email', 'like', `%${req.q.q}%`)); }).orderBy('user_name');
    const r = await paged(qb, page, pageSize);
    const rm = await rolesMap(r.items.map((u: any) => u.id));
    return { ...r, items: r.items.map((u: any) => ({ id: u.id, userName: u.user_name, email: u.email, firstName: u.first_name, lastName: u.last_name, isActive: !!u.is_active, createdAt: u.created_at, roles: rm.get(u.id) ?? [] })) };
  });
  admin.post('/admin/users', { auth: 'AdminOnly', summary: 'Create a user with one or more roles', body: z.object({ userName: z.string().trim().min(3).max(60), email, password: z.string().min(1), firstName: z.string().min(1), lastName: z.string().min(1), roles: rolesSchema }) }, async (req, res) => {
    const roles = [...new Set<string>(req.body.roles)]; if (roles.some((r) => !ALLOWED_USER_ROLES.includes(r))) throw badRequest('Unknown role');
    const id = await registerUser(req.body, roles, true); res.status(201).location(`/api/v1/admin/users/${id}`); return { id, userName: req.body.userName, roles };
  });
  admin.put('/admin/users/:id/roles', { auth: 'AdminOnly', summary: 'Replace the roles of a user (multiple allowed)', body: z.object({ roles: rolesSchema }) }, async (req) => {
    const u: any = await db('ecomjs_users').where({ id: req.params.id }).first(); if (!u) throw notFound('User not found.');
    const wanted = [...new Set<string>(req.body.roles)]; if (wanted.some((r) => !ALLOWED_USER_ROLES.includes(r))) throw badRequest('Unknown role');
    if (u.id === requireUser(req).id && !wanted.includes('Admin')) throw business('You cannot remove your own Admin role.');
    await db.transaction(async (trx) => { await trx('ecomjs_user_roles').where({ user_id: u.id }).delete(); await addRoles(trx, u.id, wanted); });
    ev.ok('admin', 'set-roles', `roles of ${u.user_name} set to ${wanted.join(',')}`, { targetUserId: u.id });
    return { id: u.id, roles: await rolesOf(u.id) };
  });
  admin.post('/admin/users/:id/lock', { auth: 'AdminOnly', summary: 'Lock or unlock a user', query: z.object({ locked: z.enum(['true', 'false']).optional() }) }, async (req, res) => {
    const u: any = await db('ecomjs_users').where({ id: req.params.id }).first(); if (!u) throw notFound('User not found.');
    const locked = req.q.locked !== 'false';
    if (locked && u.id === requireUser(req).id) throw business('You cannot lock your own account.');
    await db('ecomjs_users').where({ id: u.id }).update({ is_active: locked ? 0 : 1, lockout_end: null, failed_count: 0, updated_at: new Date() });
    if (locked) await revokeAllRefresh(u.id);
    ev.ok('admin', locked ? 'lock' : 'unlock', `${u.user_name} ${locked ? 'locked' : 'unlocked'}`, { targetUserId: u.id }); res.status(204).end();
  });
  admin.get('/admin/users/stats', { auth: 'AdminOnly', summary: 'Users per role + registrations in the last 7 days (raw SQL read model)' }, async () => {
    const perRole = (await db.raw('SELECT r.name AS role, COUNT(ur.user_id) AS cnt FROM ecomjs_roles r LEFT JOIN ecomjs_user_roles ur ON ur.role_id = r.id GROUP BY r.name'))[0] as any[];
    const [[t]] = await db.raw('SELECT COUNT(*) AS c FROM ecomjs_users') as any; const [[l]] = await db.raw('SELECT COUNT(*) AS c FROM ecomjs_users WHERE created_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY') as any;
    return { totalUsers: Number(t.c), newUsersLast7Days: Number(l.c), usersPerRole: Object.fromEntries(perRole.map((r) => [r.role, Number(r.cnt)])) };
  });

  // ----------------------------------------------------------------- OIDC / OAuth2
  const base = cfg.issuer;
  const discovery = () => ({
    issuer: base, authorization_endpoint: `${base}/connect/authorize`, token_endpoint: `${base}/connect/token`, userinfo_endpoint: `${base}/connect/userinfo`, jwks_uri: `${base}/.well-known/jwks`,
    end_session_endpoint: `${base}/connect/logout`, introspection_endpoint: `${base}/connect/introspect`, revocation_endpoint: `${base}/connect/revoke`,
    scopes_supported: ['openid', 'profile', 'email', 'roles', 'offline_access', 'api'], response_types_supported: ['code'], response_modes_supported: ['query', 'json'],
    grant_types_supported: ['authorization_code', 'client_credentials', 'refresh_token'], subject_types_supported: ['public'], id_token_signing_alg_values_supported: ['RS256'],
    code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['client_secret_post', 'client_secret_basic', 'none'],
    claims_supported: ['sub', 'name', 'email', 'email_verified', 'given_name', 'family_name', 'roles', 'iss', 'aud', 'exp', 'iat', 'nonce'],
  });
  oidc.get('/.well-known/openid-configuration', { auth: 'anonymous', summary: 'OIDC discovery document' }, async () => discovery());
  oidc.get('/.well-known/jwks', { auth: 'anonymous', summary: 'JSON Web Key Set (RS256 public key)' }, async () => jwks());
  oidc.get('/.well-known/jwks.json', { auth: 'anonymous', summary: 'JWKS (alias)', internal: true }, async () => jwks());

  const clientOf = async (id?: string) => (id ? ((await db('ecomjs_oauth_clients').where({ client_id: id }).first()) as any) : undefined);
  const parseList = (v: any): string[] => (typeof v === 'string' ? JSON.parse(v) : v) || [];
  const authorize = async (req: Request, res: Response) => {
    const p: Record<string, string> = { ...(req.query as any), ...(req.body || {}) };
    if (!req.user) throw new AppError(401, 'login_required', 'Sign in first (POST /api/v1/auth/login), then call authorize with the bearer token or the session cookie.');
    const c = await clientOf(p.client_id); if (!c || !parseList(c.grant_types).includes('authorization_code')) throw badRequest('invalid_client');
    if (p.response_type !== 'code') throw badRequest('unsupported_response_type');
    if (!parseList(c.redirect_uris).includes(p.redirect_uri)) throw badRequest('invalid redirect_uri');
    if (c.is_public && (!p.code_challenge || p.code_challenge_method !== 'S256')) throw badRequest('PKCE (code_challenge with S256) is required for public clients.');
    const code = randomBytes(24).toString('base64url');
    await redis().set(`oauth:code:${code}`, JSON.stringify({ userId: req.user.id, clientId: c.client_id, redirectUri: p.redirect_uri, challenge: p.code_challenge, scope: p.scope || 'openid', nonce: p.nonce }), 'EX', 60);
    const url = new URL(p.redirect_uri); url.searchParams.set('code', code); if (p.state) url.searchParams.set('state', p.state);
    ev.ok('oauth2', 'authorize', `authorization code issued to ${c.client_id}`, { clientId: c.client_id, userId: req.user.id });
    if (p.response_mode === 'json' || req.headers.accept?.includes('application/json')) return { code, state: p.state, redirect_uri: url.toString() };
    res.redirect(302, url.toString()); return undefined;
  };
  oidc.get('/connect/authorize', { auth: 'user', summary: 'OAuth2 authorization endpoint (code + PKCE)' }, authorize);
  oidc.post('/connect/authorize', { auth: 'user', summary: 'OAuth2 authorization endpoint (form post)', consumes: 'application/x-www-form-urlencoded' }, authorize);

  const oauthError = (status: number, error: string, desc?: string) => new AppError(status, error, desc);
  oidc.post('/connect/token', { auth: 'anonymous', summary: 'OAuth2 token endpoint: authorization_code (PKCE), client_credentials, refresh_token', consumes: 'application/x-www-form-urlencoded' }, async (req, res) => {
    const b: Record<string, string> = req.body || {}; let clientId = b.client_id; let secret = b.client_secret;
    const basic = req.headers.authorization?.match(/^Basic (.+)$/i); if (basic) { const [i, s] = Buffer.from(basic[1], 'base64').toString().split(':'); clientId = decodeURIComponent(i); secret = decodeURIComponent(s ?? ''); }
    const c = await clientOf(clientId); if (!c) throw oauthError(401, 'invalid_client', 'Unknown client.');
    if (!c.is_public && sha256(secret || '') !== c.secret_hash) { ev.fail('oauth2', 'token', `invalid client secret for ${c.client_id}`, { clientId }); throw oauthError(401, 'invalid_client', 'Invalid client credentials.'); }
    if (!parseList(c.grant_types).includes(b.grant_type)) throw oauthError(400, 'unauthorized_client', `Grant ${b.grant_type} is not allowed for this client.`);
    res.setHeader('Cache-Control', 'no-store');
    if (b.grant_type === 'client_credentials') {
      const at = await signAccessToken({ id: c.client_id, roles: ['Service'] }, b.scope || 'api', c.client_id);
      ev.ok('oauth2', 'token', `client_credentials token for ${c.client_id}`, { clientId }); return { access_token: at.token, token_type: 'Bearer', expires_in: at.expiresIn, scope: b.scope || 'api' };
    }
    if (b.grant_type === 'authorization_code') {
      const raw = await redis().getdel(`oauth:code:${b.code}`); if (!raw) throw oauthError(400, 'invalid_grant', 'Code is invalid, expired or already used.');
      const code = JSON.parse(raw);
      if (code.clientId !== c.client_id || code.redirectUri !== b.redirect_uri) throw oauthError(400, 'invalid_grant', 'Code was issued to a different client or redirect_uri.');
      if (code.challenge) { const { createHash } = await import('node:crypto'); const v = createHash('sha256').update(b.code_verifier || '').digest('base64url'); if (v !== code.challenge) { ev.fail('oauth2', 'token', 'PKCE verification failed', { clientId }); throw oauthError(400, 'invalid_grant', 'PKCE verification failed.'); } }
      const u: any = await db('ecomjs_users').where({ id: code.userId }).first(); const t = await issueTokens(u, c.client_id, code.scope);
      const out: any = { access_token: t.at.token, token_type: 'Bearer', expires_in: t.at.expiresIn, scope: code.scope };
      if (code.scope.includes('openid')) out.id_token = await signIdToken(t.sub, c.client_id, code.nonce);
      if (code.scope.includes('offline_access')) out.refresh_token = t.refresh;
      ev.ok('oauth2', 'token', `authorization_code exchanged for ${c.client_id}`, { clientId, userId: u.id }); return out;
    }
    if (b.grant_type === 'refresh_token') {
      const row: any = await db('ecomjs_refresh_tokens').where({ token_hash: sha256(b.refresh_token || '') }).first();
      if (!row || row.revoked_at || new Date(row.expires_at) < new Date() || row.client_id !== c.client_id) throw oauthError(400, 'invalid_grant', 'Invalid refresh token.');
      const u: any = await db('ecomjs_users').where({ id: row.user_id }).first(); const t = await issueTokens(u, c.client_id);
      await db('ecomjs_refresh_tokens').where({ id: row.id }).update({ revoked_at: new Date(), replaced_by: t.refreshId });
      return { access_token: t.at.token, token_type: 'Bearer', expires_in: t.at.expiresIn, refresh_token: t.refresh, id_token: await signIdToken(t.sub, c.client_id) };
    }
    throw oauthError(400, 'unsupported_grant_type', b.grant_type);
  });
  const userinfo = async (req: Request) => {
    const me = requireUser(req); const u: any = await db('ecomjs_users').where({ id: me.id }).first(); if (!u) throw notFound('User not found.');
    return { sub: u.id, name: u.user_name, preferred_username: u.user_name, given_name: u.first_name, family_name: u.last_name, email: u.email, email_verified: !!u.email_confirmed, roles: await rolesOf(u.id) };
  };
  oidc.get('/connect/userinfo', { auth: 'user', summary: 'OIDC userinfo' }, userinfo);
  oidc.post('/connect/userinfo', { auth: 'user', summary: 'OIDC userinfo (POST)' }, userinfo);
  const endSession = async (req: Request, res: Response) => {
    const tok = bearer(req); if (tok) { try { const u = await verifyToken(tok); await revokeJti(u.jti, u.exp); await revokeAllRefresh(u.id); } catch { /* already invalid */ } }
    res.clearCookie('ecomjs_auth', { path: '/connect' });
    const target = String((req.query as any).post_logout_redirect_uri || (req.body || {}).post_logout_redirect_uri || '');
    if (target) { const ok = (await db('ecomjs_oauth_clients').select('post_logout_uris')).some((c: any) => parseList(c.post_logout_uris).includes(target)); if (ok && !req.headers.accept?.includes('application/json')) { res.redirect(302, target); return undefined; } }
    return { loggedOut: true };
  };
  oidc.get('/connect/logout', { auth: 'anonymous', summary: 'OIDC end-session endpoint' }, endSession);
  oidc.post('/connect/logout', { auth: 'anonymous', summary: 'OIDC end-session endpoint (POST)' }, endSession);
  const clientAuth = async (req: Request) => {
    const b: any = req.body || {}; let id = b.client_id; let sec = b.client_secret; const basic = req.headers.authorization?.match(/^Basic (.+)$/i);
    if (basic) { const [i, s] = Buffer.from(basic[1], 'base64').toString().split(':'); id = decodeURIComponent(i); sec = decodeURIComponent(s ?? ''); }
    const c = await clientOf(id); if (!c || c.is_public || sha256(sec || '') !== c.secret_hash) throw oauthError(401, 'invalid_client'); return c;
  };
  oidc.post('/connect/introspect', { auth: 'anonymous', summary: 'RFC 7662 token introspection (confidential clients)', consumes: 'application/x-www-form-urlencoded' }, async (req) => {
    await clientAuth(req); try { const u = await verifyToken(String(req.body.token || '')); return { active: true, sub: u.id, scope: u.scope, client_id: u.clientId, username: u.userName, exp: u.exp, token_type: 'Bearer', roles: u.roles }; } catch { return { active: false }; }
  });
  oidc.post('/connect/revoke', { auth: 'anonymous', summary: 'RFC 7009 token revocation (access or refresh token)', consumes: 'application/x-www-form-urlencoded' }, async (req, res) => {
    await clientAuth(req); const t = String(req.body.token || '');
    const r = await db('ecomjs_refresh_tokens').where({ token_hash: sha256(t) }).update({ revoked_at: new Date() });
    if (!r) { try { const u = await verifyToken(t); await revokeJti(u.jti, u.exp); } catch { /* unknown token: spec says still 200 */ } }
    ev.ok('oauth2', 'revoke', 'token revoked'); res.status(200).end();
  });
  void forbidden; void conflict;
  return [auth, admin, oidc];
}
