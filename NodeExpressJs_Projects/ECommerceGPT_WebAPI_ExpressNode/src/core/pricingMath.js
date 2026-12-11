import { round2 } from "../utils/money.js";
/** Spreads an order-level discount over the lines in proportion to their value; the rounding remainder lands on the last line so the parts always add up. */
export function allocateDiscount(lines, discount) {
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);
  if (!discount || !total) return lines.map(() => 0);
  let left = round2(discount);
  return lines.map((l, i) => {
    const share =
      i === lines.length - 1 ? left : round2((l.lineTotal / total) * discount);
    left = round2(left - share);
    return share;
  });
}
