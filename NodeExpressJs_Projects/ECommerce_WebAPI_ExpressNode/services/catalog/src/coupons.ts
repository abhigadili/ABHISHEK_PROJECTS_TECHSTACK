import { business, round2 } from '@ecomjs/common';

export interface CouponRow { code: string; type: string; description?: string; min_order_amount: number; max_uses: number | null; used_count: number; valid_from: Date; valid_to: Date; is_active: boolean | number; percent: number | null; max_discount: number | null; amount: number | null; tiers: string | null }
export interface CartLine { productId?: string; unitPrice: number; quantity: number }

/** Strategy pattern: one discount calculator per coupon type. */
const strategies: Record<string, (c: CouponRow, subtotal: number, lines: CartLine[]) => number> = {
  percentage: (c, s) => Math.min((s * (c.percent ?? 0)) / 100, c.max_discount ?? Infinity),
  fixed: (c, s) => Math.min(c.amount ?? 0, s),
  tiered: (c, s) => {
    const tiers = (c.tiers || '').split(',').map((t) => t.split(':').map(Number)).filter((t) => t.length === 2 && !t.some(Number.isNaN)).sort((a, b) => b[0] - a[0]);
    return tiers.find(([min]) => s >= min)?.[1] ?? 0;
  },
  bogo: (_c, _s, lines) => lines.reduce((sum, l) => sum + Math.floor(l.quantity / 2) * l.unitPrice, 0),
};

/** Chain of Responsibility: each rule either passes or throws a business-rule error (first failure wins). */
type Rule = (c: CouponRow | undefined, subtotal: number) => void;
const rules: Rule[] = [
  (c) => { if (!c) throw business('Coupon not found'); },
  (c) => { if (!c!.is_active) throw business('Coupon is not active'); },
  (c) => { const n = Date.now(); if (n < new Date(c!.valid_from).getTime() || n > new Date(c!.valid_to).getTime()) throw business('Coupon is expired or not yet valid'); },
  (c) => { if (c!.max_uses !== null && c!.used_count >= c!.max_uses) throw business('Coupon usage limit reached'); },
  (c, s) => { if (s < c!.min_order_amount) throw business(`Minimum order amount for this coupon is ${c!.min_order_amount}`); },
];
export function evaluateCoupon(c: CouponRow | undefined, subtotal: number, lines: CartLine[]) {
  for (const r of rules) r(c, subtotal);
  const calc = strategies[c!.type]; if (!calc) throw business('Unsupported coupon type');
  return { code: c!.code, valid: true, description: c!.description ?? null, discount: round2(Math.max(0, Math.min(calc(c!, subtotal, lines), subtotal))) };
}
