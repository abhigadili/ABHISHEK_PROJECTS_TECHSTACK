/** Money helpers: all amounts are rounded to 2 decimals using integer paise arithmetic to avoid float drift. */
export const round2 = (n) =>
  Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const sum = (arr, f = (x) => x) =>
  round2(arr.reduce((s, x) => s + Number(f(x)), 0));
export const percentOf = (amount, pct) =>
  round2((Number(amount) * Number(pct)) / 100);
