import { createPrivateKey, createPublicKey, randomBytes, scrypt as scryptCb, timingSafeEqual, KeyObject } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { exportJWK, JWK, SignJWT } from 'jose';
import { cfg, redis } from '@ecomjs/common';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, o: object) => Promise<Buffer>;

/** Password hashing: scrypt (N=2^15, r=8, p=1) with a per-password random salt, constant-time compare. */
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16); const h = await scrypt(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  return `scrypt$32768$${salt.toString('base64')}$${h.toString('base64')}`;
}
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, n, salt, hash] = stored.split('$'); if (alg !== 'scrypt') return false;
  const h = await scrypt(pw, Buffer.from(salt, 'base64'), 64, { N: Number(n), r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  const exp = Buffer.from(hash, 'base64'); return exp.length === h.length && timingSafeEqual(exp, h);
}
/** Password policy: >= 8 chars with upper, lower, digit and symbol. */
export function passwordProblems(pw: string): string[] {
  const p: string[] = [];
  if (pw.length < 8) p.push('Password must be at least 8 characters.');
  if (!/[a-z]/.test(pw)) p.push('Password must contain a lowercase letter.');
  if (!/[A-Z]/.test(pw)) p.push('Password must contain an uppercase letter.');
  if (!/\d/.test(pw)) p.push('Password must contain a digit.');
  if (!/[^A-Za-z0-9]/.test(pw)) p.push('Password must contain a symbol.');
  return p;
}

// ---------------------------------------------------------------- signing keys + JWKS
let privateKey: KeyObject; let publicJwk: JWK;
export async function loadKeys() {
  const f = path.join(cfg.keysDir, 'private.pem');
  if (!fs.existsSync(f)) throw new Error(`signing key missing: run scripts/gen-keys.sh (expected ${f})`);
  privateKey = createPrivateKey(fs.readFileSync(f)); publicJwk = { ...(await exportJWK(createPublicKey(privateKey))), kid: cfg.keyId, alg: 'RS256', use: 'sig' };
}
export const jwks = () => ({ keys: [publicJwk] });

export interface TokenSubject { id: string; userName?: string; email?: string; roles: string[]; firstName?: string; lastName?: string }
export async function signAccessToken(sub: TokenSubject, scope: string, clientId?: string): Promise<{ token: string; jti: string; expiresIn: number }> {
  const jti = randomBytes(16).toString('hex');
  const claims: Record<string, unknown> = { scope, role: sub.roles, ...(sub.userName ? { name: sub.userName } : {}), ...(sub.email ? { email: sub.email } : {}), ...(clientId ? { client_id: clientId } : {}) };
  const token = await new SignJWT(claims).setProtectedHeader({ alg: 'RS256', kid: cfg.keyId, typ: 'at+jwt' }).setIssuer(cfg.issuer).setAudience(cfg.audience).setSubject(sub.id).setJti(jti).setIssuedAt().setExpirationTime(`${cfg.accessTtl}s`).sign(privateKey);
  return { token, jti, expiresIn: cfg.accessTtl };
}
export async function signIdToken(sub: TokenSubject, clientId: string, nonce?: string): Promise<string> {
  return new SignJWT({ name: sub.userName, email: sub.email, email_verified: true, given_name: sub.firstName, family_name: sub.lastName, roles: sub.roles, ...(nonce ? { nonce } : {}), auth_time: Math.floor(Date.now() / 1000) })
    .setProtectedHeader({ alg: 'RS256', kid: cfg.keyId, typ: 'JWT' }).setIssuer(cfg.issuer).setAudience(clientId).setSubject(sub.id).setIssuedAt().setExpirationTime('10m').sign(privateKey);
}
/** Access-token revocation list (Redis, TTL = token lifetime). */
export const revokeJti = async (jti: string, exp: number) => { const ttl = Math.max(1, exp - Math.floor(Date.now() / 1000)); await redis().set(`revoked:jti:${jti}`, '1', 'EX', ttl); };
