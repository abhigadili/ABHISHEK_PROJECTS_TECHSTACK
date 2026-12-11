import test from 'node:test';
import assert from 'node:assert/strict';
import { createPrivateKey, createPublicKey, generateKeyPairSync } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { hashPassword, passwordProblems, verifyPassword } from '../src/security';

test('password policy', () => {
  assert.deepEqual(passwordProblems('Pass@123'), []); assert.equal(passwordProblems('short').length, 4); assert.ok(passwordProblems('alllowercase1!').some((p) => /uppercase/.test(p)));
});
test('scrypt hash: salted, verifiable, rejects wrong password and foreign formats', async () => {
  const a = await hashPassword('Pass@123'); const b = await hashPassword('Pass@123');
  assert.notEqual(a, b); assert.ok(await verifyPassword('Pass@123', a)); assert.ok(!(await verifyPassword('Pass@124', a))); assert.ok(!(await verifyPassword('x', 'bcrypt$1$2$3')));
});
test('RS256 tokens: valid signature passes, tampered / wrong audience / expired fail', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 }); const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const sign = (key: any, aud: string, exp: string) => new SignJWT({ role: ['Admin'] }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer('http://localhost:23080').setAudience(aud).setSubject('u1').setExpirationTime(exp).sign(key);
  const opts = { issuer: 'http://localhost:23080', audience: 'ecom-api' };
  assert.equal((await jwtVerify(await sign(privateKey, 'ecom-api', '5m'), publicKey, opts)).payload.sub, 'u1');
  await assert.rejects(jwtVerify(await sign(other.privateKey, 'ecom-api', '5m'), publicKey, opts));
  await assert.rejects(jwtVerify(await sign(privateKey, 'other', '5m'), publicKey, opts));
  await assert.rejects(jwtVerify(await sign(privateKey, 'ecom-api', '-1m'), publicKey, opts));
  void createPrivateKey; void createPublicKey;
});
