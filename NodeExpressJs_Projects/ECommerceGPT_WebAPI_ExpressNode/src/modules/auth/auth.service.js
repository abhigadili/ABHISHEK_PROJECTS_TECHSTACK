/**
 * Authentication service: registration, login (lockout), JWT access tokens + ROTATING opaque refresh tokens with reuse detection,
 * logout (revokes the access token jti in Redis), password change / reset, e-mail verification.
 */
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";
import { config } from "../../config/environment.js";
import { redis } from "../../config/redis.js";
import { signAccessToken } from "../../middleware/auth.js";
import { randomToken, sha256, uuid } from "../../utils/crypto.js";
import {
  ConflictError,
  UnauthorizedError,
  BusinessRuleError,
  BadRequestError,
  ForbiddenError,
} from "../../errors/AppError.js";
import { ROLES, EVENTS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { userDto } from "../users/users.dto.js";
import { logger } from "../../config/logger.js";

const MAX_FAILS = 5;
const LOCK_MIN = 15;
const COST = 11;

export class AuthService {
  constructor({ userRepo, sessionRepo, models }) {
    this.users = userRepo;
    this.sessions = sessionRepo;
    this.m = models.user;
  }

  async register(input) {
    if (await this.users.exists({ email: input.email }))
      throw new ConflictError("An account with this e-mail already exists");
    const passwordHash = await bcrypt.hash(input.password, COST);
    const user = await this.users.transaction(async (t) => {
      const u = await this.users.create(
        {
          email: input.email,
          passwordHash,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          status: "active",
        },
        { transaction: t },
      );
      await this.users.setRoles(u, [ROLES.CUSTOMER], { transaction: t });
      return u;
    });
    const verifyToken = await this.#actionToken(
      user.id,
      "verify_email",
      24 * 60,
    );
    const full = await this.users.findByIdWithRoles(user.id);
    eventBus.publish(EVENTS.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      verifyToken,
    });
    return {
      user: userDto(full),
      ...(config.exposeDevTokens
        ? { emailVerificationToken: verifyToken }
        : {}),
    };
  }

  async login({ email, password }, meta = {}) {
    const user = await this.users.findByEmail(email);
    const bad = () => new UnauthorizedError("Invalid e-mail or password");
    if (!user) {
      await bcrypt.compare(
        password,
        "$2b$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv",
      );
      throw bad();
    } // equalise timing
    if (user.lockedUntil && user.lockedUntil > new Date())
      throw new UnauthorizedError(
        `Account is temporarily locked. Try again after ${user.lockedUntil.toISOString()}`,
      );
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      const fails = user.failedLogins + 1;
      await user.update(
        fails >= MAX_FAILS
          ? {
              failedLogins: 0,
              lockedUntil: new Date(Date.now() + LOCK_MIN * 60000),
            }
          : { failedLogins: fails },
      );
      logger.warn("login failed", { email, fails });
      throw bad();
    }
    if (user.status === "blocked")
      throw new ForbiddenError("This account has been blocked");
    await user.update({
      failedLogins: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    });
    return this.#issue(user, meta);
  }

  async refresh(rawToken, meta = {}) {
    if (!rawToken) throw new UnauthorizedError("Refresh token required");
    const session = await this.sessions.byHash(sha256(rawToken));
    if (!session) throw new UnauthorizedError("Invalid refresh token");
    if (session.revokedAt) {
      await this.sessions.revokeFamily(session.familyId);
      logger.warn("refresh token reuse detected: family revoked", {
        userId: session.userId,
      });
      throw new UnauthorizedError(
        "Refresh token reuse detected; please sign in again",
      );
    }
    if (session.expiresAt < new Date())
      throw new UnauthorizedError("Refresh token expired");
    const user = await this.users.findByIdWithRoles(session.userId);
    if (!user || user.status === "blocked")
      throw new UnauthorizedError("Account unavailable");
    const out = await this.#issue(user, meta, session.familyId);
    await session.update({
      revokedAt: new Date(),
      replacedBy: sha256(out.refreshToken),
    });
    return out;
  }

  async logout(rawToken, accessUser) {
    if (rawToken) {
      const s = await this.sessions.byHash(sha256(rawToken));
      if (s && !s.revokedAt) await s.update({ revokedAt: new Date() });
    }
    if (accessUser) await this.#revokeAccess(accessUser);
  }
  async logoutAll(accessUser) {
    await this.sessions.revokeAllForUser(accessUser.id);
    await this.#revokeAccess(accessUser);
  }
  async #revokeAccess(u) {
    if (config.redis.enabled && u?.jti)
      await redis()
        .set(
          `revoked:jti:${u.jti}`,
          "1",
          "EX",
          Math.max(1, u.exp - Math.floor(Date.now() / 1000)),
        )
        .catch(() => {});
  }

  async me(userId) {
    return userDto(await this.users.findByIdWithRoles(userId));
  }
  /** Job: housekeeping of expired refresh sessions (kept 7 days for audit) and used / expired action tokens. */
  async purgeExpired() {
    const cut = new Date(Date.now() - 7 * 86400000);
    const a = await this.m.Session.destroy({
      where: { expiresAt: { [Op.lt]: cut } },
    });
    const b = await this.m.ActionToken.destroy({
      where: { expiresAt: { [Op.lt]: new Date() } },
    });
    return { sessions: a, actionTokens: b };
  }
  async activeSessions(userId) {
    return (await this.sessions.active(userId)).map((s) => ({
      id: s.id,
      userAgent: s.userAgent,
      ip: s.ip,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
    }));
  }

  async changePassword(userId, { currentPassword, newPassword }, accessUser) {
    const user = await this.users.getById(userId, {}, "User");
    if (!(await bcrypt.compare(currentPassword, user.passwordHash)))
      throw new BusinessRuleError("Current password is incorrect");
    if (currentPassword === newPassword)
      throw new BusinessRuleError(
        "New password must differ from the current one",
      );
    await user.update({ passwordHash: await bcrypt.hash(newPassword, COST) });
    await this.sessions.revokeAllForUser(userId);
    await this.#revokeAccess(accessUser);
  }
  async forgotPassword(email) {
    const user = await this.users.findOne({ email });
    if (!user) return {}; // same answer either way: no account enumeration
    const token = await this.#actionToken(user.id, "reset_password", 30);
    eventBus.publish(EVENTS.NOTIFY, {
      userId: user.id,
      email: user.email,
      template: "password_reset",
      data: { token },
    });
    return config.exposeDevTokens ? { resetToken: token } : {};
  }
  async resetPassword({ token, newPassword }) {
    const row = await this.#useToken(token, "reset_password");
    const user = await this.users.getById(row.userId, {}, "User");
    await user.update({
      passwordHash: await bcrypt.hash(newPassword, COST),
      failedLogins: 0,
      lockedUntil: null,
    });
    await this.sessions.revokeAllForUser(user.id);
  }
  async verifyEmail(token) {
    const row = await this.#useToken(token, "verify_email");
    await this.users.model.update(
      { emailVerified: true },
      { where: { id: row.userId } },
    );
  }

  // ---- internals
  async #issue(user, meta, familyId = uuid()) {
    const roles = (user.roles ?? []).map((r) => r.name);
    const isAdmin = roles.includes(ROLES.ADMIN);
    const permissions = isAdmin
      ? []
      : [
          ...new Set(
            (user.roles ?? []).flatMap((r) =>
              (r.permissions ?? []).map((p) => p.name),
            ),
          ),
        ];
    const accessToken = signAccessToken({
      id: user.id,
      email: user.email,
      roles,
      permissions,
    });
    const refreshToken = randomToken(48);
    await this.sessions.create({
      userId: user.id,
      tokenHash: sha256(refreshToken),
      familyId,
      userAgent: meta.userAgent?.slice(0, 300),
      ip: meta.ip,
      expiresAt: new Date(Date.now() + config.jwt.refreshTtlDays * 86400000),
    });
    const d = jwt.decode(accessToken);
    return {
      user: userDto(user),
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: d.exp - d.iat,
    };
  }
  async #actionToken(userId, type, minutes) {
    const token = randomToken(32);
    await this.m.ActionToken.update(
      { usedAt: new Date() },
      { where: { userId, type, usedAt: null } },
    );
    await this.m.ActionToken.create({
      userId,
      type,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + minutes * 60000),
    });
    return token;
  }
  async #useToken(token, type) {
    const row = await this.m.ActionToken.findOne({
      where: {
        tokenHash: sha256(token),
        type,
        usedAt: null,
        expiresAt: { [Op.gt]: new Date() },
      },
    });
    if (!row)
      throw new BadRequestError("Token is invalid, expired or already used");
    await row.update({ usedAt: new Date() });
    return row;
  }
}
