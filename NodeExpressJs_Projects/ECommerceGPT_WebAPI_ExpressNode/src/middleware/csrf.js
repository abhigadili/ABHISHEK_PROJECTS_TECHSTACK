/** CSRF protection (double-submit cookie) for the only cookie-authenticated endpoints (refresh / logout via the HttpOnly refresh cookie).
 *  Bearer-token API calls are not CSRF-prone (the browser never attaches the header automatically) and are exempt. */
import { config } from "../config/environment.js";
import { randomToken, safeEqual } from "../utils/crypto.js";
import { ForbiddenError } from "../errors/AppError.js";

export const issueCsrfCookie = (res) => {
  const t = randomToken(24);
  res.cookie(config.cookies.csrfName, t, {
    httpOnly: false,
    secure: config.cookies.secure,
    sameSite: config.cookies.sameSite,
    path: "/",
  });
  return t;
};
export function requireCsrfWhenCookie(req, _res, next) {
  if (!req.cookies?.[config.cookies.refreshName]) return next(); // refresh token supplied in the body: no ambient credentials
  const c = req.cookies[config.cookies.csrfName];
  const h = req.headers["x-csrf-token"];
  if (!c || !h || !safeEqual(c, h))
    throw new ForbiddenError("CSRF token missing or invalid");
  next();
}
