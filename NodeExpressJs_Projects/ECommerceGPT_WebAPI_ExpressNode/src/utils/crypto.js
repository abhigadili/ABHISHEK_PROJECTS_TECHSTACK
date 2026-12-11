/** Crypto module helpers: secure tokens, hashing, HMAC signatures, timing-safe comparison. */
import crypto from "node:crypto";
export const randomToken = (bytes = 32) =>
  crypto.randomBytes(bytes).toString("base64url");
export const sha256 = (s) =>
  crypto.createHash("sha256").update(s).digest("hex");
export const hmacSha256 = (secret, payload) =>
  crypto.createHmac("sha256", secret).update(payload).digest("hex");
export const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
export const uuid = () => crypto.randomUUID();
export const randomDigits = (n = 6) =>
  String(crypto.randomInt(0, 10 ** n)).padStart(n, "0");
/** Human-friendly business numbers, e.g. ORD-20261209-AB12CD */
export const businessNumber = (prefix) =>
  `${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
