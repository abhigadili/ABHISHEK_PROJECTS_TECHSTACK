import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCoupon, CouponRow } from '../src/coupons';

const base = (o: Partial<CouponRow>): CouponRow => ({ code: 'X', type: 'percentage', min_order_amount: 0, max_uses: null, used_count: 0, valid_from: new Date(Date.now() - 1e6), valid_to: new Date(Date.now() + 1e6), is_active: true, percent: 10, max_discount: null, amount: null, tiers: null, ...o });
const lines = [{ unitPrice: 100, quantity: 3 }];

test('percentage / fixed / tiered / bogo strategies', () => {
  assert.equal(evaluateCoupon(base({}), 1000, lines).discount, 100);
  assert.equal(evaluateCoupon(base({ percent: 50, max_discount: 120 }), 1000, lines).discount, 120);
  assert.equal(evaluateCoupon(base({ type: 'fixed', amount: 200 }), 150, lines).discount, 150, 'never more than the subtotal');
  assert.equal(evaluateCoupon(base({ type: 'tiered', tiers: '5000:300,20000:2000' }), 25000, lines).discount, 2000);
  assert.equal(evaluateCoupon(base({ type: 'tiered', tiers: '5000:300' }), 100, lines).discount, 0);
  assert.equal(evaluateCoupon(base({ type: 'bogo' }), 300, lines).discount, 100);
});
test('rule chain: first failing rule wins, message and status', () => {
  const fail = (c: CouponRow | undefined, s = 1000) => { try { evaluateCoupon(c, s, lines); } catch (e: any) { return e; } assert.fail('expected a business error'); };
  assert.equal(fail(undefined).status, 422); assert.match(fail(undefined).message, /not found/);
  assert.match(fail(base({ is_active: false })).message, /not active/);
  assert.match(fail(base({ valid_to: new Date(Date.now() - 1000) })).message, /expired/);
  assert.match(fail(base({ max_uses: 5, used_count: 5 })).message, /usage limit/);
  assert.match(fail(base({ min_order_amount: 5000 })).message, /Minimum order amount/);
  assert.match(fail(base({ type: 'weird' })).message, /Unsupported/);
});
