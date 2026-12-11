import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { cfg, serviceUrl } from './config';
import { als, currentContext } from './context';
import { forbidden, unauthorized } from './errors';
import { redis } from './redis';

export interface AuthUser { id: string; userName?: string; email?: string; roles: string[]; scope: string; clientId?: string; jti: string; exp: number; isService: boolean; token: string }
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Express request augmentation requires a global namespace
declare global { namespace Express { interface Request { user?: AuthUser; q: any } } }

/** Authorisation policies (same names as the .NET backend). */
export type AuthPolicy = 'anonymous' | 'user' | 'Staff' | 'AdminOnly' | 'StaffOrService' | 'ServiceOnly';
const has = (u: AuthUser, ...r: string[]) => r.some((x) => u.roles.includes(x));
export const policies: Record<Exclude<AuthPolicy, 'anonymous' | 'user'>, (u: AuthUser) => boolean> = {
  Staff: (u) => has(u, 'Admin', 'Manager'),
  AdminOnly: (u) => has(u, 'Admin'),
  StaffOrService: (u) => has(u, 'Admin', 'Manager', 'Service'),
  ServiceOnly: (u) => has(u, 'Service'),
};
export const isStaff = (u?: AuthUser) => !!u && has(u, 'Admin', 'Manager');

/** JWT validation is local: signature (RS256) via the cached JWKS of the Identity service, plus iss / aud / exp. No per-request call to Identity. */
let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
const keySet = () => (jwks ??= createRemoteJWKSet(new URL(`${serviceUrl('identity')}/.well-known/jwks`), { cooldownDuration: 15_000, cacheMaxAge: 10 * 60_000 }));

export async function verifyToken(token: string): Promise<AuthUser> {
  let payload: JWTPayload;
  try { ({ payload } = await jwtVerify(token, keySet(), { issuer: cfg.issuer, audience: cfg.audience, algorithms: ['RS256'] })); }
  catch (e) { throw unauthorized((e as Error).message.includes('exp') ? 'Token expired.' : 'Invalid token.'); }
  const jti = String(payload.jti || '');
  try { if (jti && (await redis().exists(`revoked:jti:${jti}`))) throw unauthorized('Token revoked'); }
  catch (e) { if ((e as any).status === 401) throw e; /* redis down: fail open for reads, signature already verified */ }
  const role = payload.role; const roles = Array.isArray(role) ? role.map(String) : role ? [String(role)] : [];
  return { id: String(payload.sub), userName: payload.name as string | undefined, email: payload.email as string | undefined, roles, scope: String(payload.scope || ''), clientId: payload.client_id as string | undefined, jti, exp: Number(payload.exp), isService: roles.includes('Service'), token };
}
export const bearer = (req: Request) => {
  const h = req.headers.authorization; if (h?.toLowerCase().startsWith('bearer ')) return h.slice(7).trim();
  if (!req.path.startsWith('/connect/')) return undefined;   // the browser session cookie is only honoured for the OIDC redirect endpoints (no CSRF surface on the API)
  const c = req.headers.cookie?.split(';').map((s) => s.trim()).find((s) => s.startsWith('ecomjs_auth=')); return c ? decodeURIComponent(c.split('=')[1]) : undefined;
};

/** Middleware factory for a policy. Attaches req.user and the user id to the log context. */
export function authorize(policy: AuthPolicy): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const tok = bearer(req);
      if (!tok) { if (policy === 'anonymous') return next(); throw unauthorized(); }
      let user: AuthUser;
      try { user = await verifyToken(tok); } catch (e) { if (policy === 'anonymous') return next(); throw e; }
      req.user = user; const ctx = currentContext(); if (ctx) ctx.userId = user.id;
      if (policy !== 'anonymous' && policy !== 'user' && !policies[policy](user)) throw forbidden();
      next();
    } catch (e) { next(e); }
  };
}
void als;
export const requireUser = (req: Request): AuthUser => { if (!req.user) throw unauthorized(); return req.user; };
