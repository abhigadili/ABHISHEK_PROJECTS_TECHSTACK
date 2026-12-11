/** Masks secrets before they reach logs / audit trails. */
const KEY =
  /pass(word)?|secret|token|authorization|cookie|cvv|card_?number|refresh|api_?key|otp|signature/i;
const SAFE = /^(tokenType|token_type|expiresIn|hasToken|paymentTokenKind)$/i;
export const maskText = (s) =>
  String(s)
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, "$1***")
    .replace(/\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]*/g, "***jwt***");
export function maskDeep(v, depth = 0) {
  if (v == null || depth > 6) return v;
  if (typeof v === "string") return maskText(v);
  if (Array.isArray(v)) return v.map((x) => maskDeep(x, depth + 1));
  if (v instanceof Error) return v;
  if (typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype)
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [
        k,
        KEY.test(k) && !SAFE.test(k) ? "***" : maskDeep(x, depth + 1),
      ]),
    );
  return v;
}
/** Masks a phone / identifier for logs: keeps the last 4 characters. */
export const mask = (v) => {
  const s = String(v ?? "");
  return s.length <= 4 ? "****" : `${"*".repeat(s.length - 4)}${s.slice(-4)}`;
};
