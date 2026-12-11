import test from 'node:test';
import assert from 'node:assert/strict';
import { maskDeep, maskText } from '../src/mask';
import { ShippingStrategies, shippingFor } from '@ecomjs/contracts';

test('maskText hides bearer tokens, passwords and JWTs', () => {
  const m = maskText('Authorization: Bearer abcdefghijklmnop password=Hunter2 eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmnop');
  assert.ok(!/abcdefghijklmnop|Hunter2|eyJhbGci/.test(m)); assert.match(m, /\*\*\*/);
});
test('maskDeep masks secret keys at any depth but keeps safe ones', () => {
  const m = maskDeep({ user: 'abhig', password: 'x', nested: { refreshToken: 'r', tokenType: 'Bearer', list: [{ client_secret: 's' }] } });
  assert.equal(m.user, 'abhig'); assert.notEqual(m.password, 'x'); assert.notEqual(m.nested.refreshToken, 'r'); assert.equal(m.nested.tokenType, 'Bearer'); assert.notEqual(m.nested.list[0].client_secret, 's');
});
test('shipping strategies: rates, carriers, ETA, international multiplier', () => {
  assert.equal(shippingFor('standard').cost(2), 120); assert.equal(shippingFor('express').cost(1), 215); assert.equal(shippingFor('overnight').cost(2), 450);
  assert.equal(shippingFor('standard').cost(2, 'USA'), Math.round(120 * 1.8)); assert.equal(shippingFor(undefined).carrier, 'BlueDart');
  assert.deepEqual(Object.values(ShippingStrategies).map((s) => s.etaDays), [5, 2, 1]);
});
