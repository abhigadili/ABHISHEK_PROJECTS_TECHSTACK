/** Authentication (JWT bearer + optional internal API key), RBAC (roles) and fine-grained permission checks. */
import jwt from "jsonwebtoken";
import { config } from "../config/environment.js";
import { UnauthorizedError, ForbiddenError } from "../errors/AppError.js";
import { requestContext } from "../utils/requestContext.js";
import { safeEqual } from "../utils/crypto.js";
import { STAFF_ROLES, ROLES } from "../constants/index.js";
import { redis } from "../config/redis.js";

export const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      roles: user.roles,
      perms: user.permissions,
    },
    config.jwt.accessSecret,
    {
      expiresIn: config.jwt.accessTtl,
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      jwtid: crypto.randomUUID(),
    },
  );
const bearer = (req) => {
  const h = req.headers.authorization;
  return h?.startsWith("Bearer ") ? h.slice(7).trim() : null;
};

/** Verifies a JWT access token (signature, issuer, audience, expiry, Redis revocation list) and returns the request user. Also used by the Socket.IO handshake. */
export async function verifyAccessToken(token) {
  let p;
  try {
    p = jwt.verify(token, config.jwt.accessSecret, {
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
    });
  } catch (e) {
    throw new UnauthorizedError(
      e.name === "TokenExpiredError"
        ? "Access token expired"
        : "Invalid access token",
    );
  }
  if (config.redis.enabled) {
    try {
      if (await redis().get(`revoked:jti:${p.jti}`))
        throw new UnauthorizedError("Token has been revoked");
    } catch (e) {
      if (e instanceof UnauthorizedError) throw e;
    }
  }
  return {
    id: Number(p.sub),
    email: p.email,
    roles: p.roles || [],
    permissions: p.perms || [],
    jti: p.jti,
    exp: p.exp,
    token,
  };
}
async function resolveUser(req) {
  const token = bearer(req);
  return token ? verifyAccessToken(token) : null;
}
const attach = (req, user) => {
  req.user = user;
  const ctx = requestContext.getStore();
  if (ctx) ctx.userId = user.id;
};

export async function authenticate(req, _res, next) {
  const u = await resolveUser(req);
  if (!u) throw new UnauthorizedError();
  attach(req, u);
  next();
}
/** Guests are allowed (guest carts, public catalogue) but a presented token must be valid. */
export async function optionalAuth(req, _res, next) {
  const u = await resolveUser(req);
  if (u) attach(req, u);
  next();
}
export const hasRole = (user, ...roles) =>
  !!user && roles.some((r) => user.roles.includes(r));
export const isStaff = (user) => hasRole(user, ...STAFF_ROLES);
export const hasPermission = (user, perm) =>
  !!user &&
  (user.roles.includes(ROLES.ADMIN) || user.permissions.includes(perm));
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!hasRole(req.user, ...roles))
      throw new ForbiddenError(`Requires role: ${roles.join(" or ")}`);
    next();
  };
export const requirePermission =
  (...perms) =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!perms.some((p) => hasPermission(req.user, p)))
      throw new ForbiddenError(`Requires permission: ${perms.join(" or ")}`);
    next();
  };
/** API key authentication for internal service integrations (header X-API-Key, timing-safe compare). */
export function apiKey(req, _res, next) {
  const k = String(req.headers["x-api-key"] || "");
  if (!k || !config.internalApiKeys.some((x) => safeEqual(x, k)))
    throw new UnauthorizedError("Valid X-API-Key required");
  req.internalCaller = true;
  next();
}
/** Either a valid user token with the permission, or a valid internal API key. */
export const userOrApiKey = (perm) => async (req, res, next) => {
  if (req.headers["x-api-key"]) return apiKey(req, res, next);
  await authenticate(req, res, () => {});
  return requirePermission(perm)(req, res, next);
};
