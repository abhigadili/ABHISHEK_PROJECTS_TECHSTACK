/** Audit management: who did what. Written to ecommerce_gpt_admin_db.audit_logs. Recording NEVER fails the business operation. */
import { maskDeep } from "../../utils/mask.js";
import { logger } from "../../config/logger.js";
import { currentRequestId } from "../../utils/requestContext.js";
import { Op } from "sequelize";
export class AuditService {
  constructor({ models }) {
    this.m = models.admin;
  }
  async record({ actor, action, entity, entityId, changes, req, statusCode }) {
    try {
      await this.m.AuditLog.create({
        userId: actor?.id ?? null,
        userEmail: actor?.email ?? null,
        roles: actor?.roles?.join(","),
        action,
        entity,
        entityId: entityId != null ? String(entityId) : null,
        method: req?.method,
        path: req?.originalUrl?.split("?")[0].slice(0, 300),
        statusCode,
        ip: req?.ip,
        userAgent: req?.headers?.["user-agent"]?.slice(0, 300),
        requestId: req?.id ?? currentRequestId(),
        changes: changes ? maskDeep(changes) : null,
      });
    } catch (e) {
      logger.error("audit write failed: " + e.message);
    }
  }
  async search({ userId, action, entity, from, to, page = 1, pageSize = 50 }) {
    const where = {};
    if (userId) where.userId = userId;
    if (action) where.action = { [Op.like]: `${action}%` };
    if (entity) where.entity = entity;
    if (from || to)
      where.createdAt = {
        ...(from ? { [Op.gte]: new Date(from) } : {}),
        ...(to ? { [Op.lte]: new Date(to) } : {}),
      };
    const limit = Math.min(Number(pageSize), 200);
    const { rows, count } = await this.m.AuditLog.findAndCountAll({
      where,
      order: [["id", "DESC"]],
      limit,
      offset: (page - 1) * limit,
    });
    return {
      items: rows,
      meta: {
        page: Number(page),
        pageSize: limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    };
  }
}
/** Custom middleware #3: audit trail of every mutating request made by a signed-in user (written after the response is sent). */
export const auditMiddleware = (getService) => (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  res.on("finish", () => {
    if (req.user && !req.originalUrl.includes("/auth/"))
      getService()
        .record({
          actor: req.user,
          action: `http.${req.method.toLowerCase()}`,
          req,
          statusCode: res.statusCode,
          entity: req.route?.path,
        })
        .catch(() => {});
  });
  next();
};
