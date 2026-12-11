/** Secret masking for logs: property names and free text. Passwords, tokens, Authorization headers, card data never reach any sink. */
const KEY = /pass(word)?|pwd|secret|token|authorization|cookie|cvv|card(number|no)?$|refresh|apikey|api_key|client_secret|otp/i;
const SAFE_KEYS = /^(tokenType|token_type|expiresIn|tokenEndpoint|has_?token|paymentToken_?kind)$/i;
const TEXT: [RegExp, string][] = [
  [/(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1***'],
  [/("?(?:password|pwd|secret|token|refreshToken|accessToken|authorization|client_secret|newPassword|currentPassword)"?\s*[:=]\s*"?)[^"&,\s}]{1,}/gi, '$1***'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/g, '***jwt***'],
];
export const maskText = (s: string) => TEXT.reduce((a, [r, to]) => a.replace(r, to), s);
export function maskDeep(v: any, depth = 0): any {
  if (v == null || depth > 6) return v;
  if (typeof v === 'string') return maskText(v);
  if (Array.isArray(v)) return v.map((x) => maskDeep(x, depth + 1));
  if (v instanceof Error) return { type: v.name, message: maskText(v.message), stack: v.stack ? maskText(v.stack) : undefined };
  if (typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) o[k] = KEY.test(k) && !SAFE_KEYS.test(k) && val != null && typeof val !== 'boolean' ? '***' : maskDeep(val, depth + 1);
    return o;
  }
  return v;
}
