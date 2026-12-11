/** Seller management: application -> approval (grants the seller role) -> suspension; dashboard of a seller's own sales. */
import { Op, QueryTypes } from "sequelize";
import {
  BusinessRuleError,
  NotFoundError,
  ConflictError,
} from "../../errors/AppError.js";
import { ROLES, EVENTS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { round2 } from "../../utils/money.js";
import { BaseRepository } from "../../repositories/BaseRepository.js";

const dto = (s, user) => ({
  id: s.id,
  userId: s.userId,
  businessName: s.businessName,
  gstin: s.gstin,
  pan: s.pan,
  state: s.state,
  city: s.city,
  description: s.description,
  status: s.status,
  commissionPct: Number(s.commissionPct),
  approvedAt: s.approvedAt,
  rejectionReason: s.rejectionReason,
  createdAt: s.createdAt,
  ...(user ? { user } : {}),
});
export class SellerService {
  constructor({ models, auditService, orderService, productService }) {
    this.m = models.user;
    this.audit = auditService;
    this.orders = orderService;
    this.products = productService;
    this.repo = new BaseRepository(this.m.SellerProfile);
  }
  async apply(user, input) {
    if (await this.m.SellerProfile.findOne({ where: { userId: user.id } }))
      throw new ConflictError("You have already applied to sell");
    const p = await this.m.SellerProfile.create({
      userId: user.id,
      ...input,
      status: "pending",
    });
    eventBus.publish(EVENTS.NOTIFY, {
      template: "seller_applied",
      userId: user.id,
      data: { businessName: p.businessName },
    });
    return dto(p);
  }
  async mine(user) {
    const p = await this.m.SellerProfile.findOne({
      where: { userId: user.id },
    });
    if (!p) throw new NotFoundError("You have not applied to sell yet");
    return dto(p);
  }
  async updateMine(user, input) {
    const p = await this.m.SellerProfile.findOne({
      where: { userId: user.id },
    });
    if (!p) throw new NotFoundError("You have not applied to sell yet");
    await p.update(input);
    return dto(p);
  }
  async list({ status, q, page = 1, pageSize = 20 }) {
    const where = {};
    if (status) where.status = status;
    if (q) where.businessName = { [Op.like]: `%${q}%` };
    const r = await this.repo.paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map((s) => dto(s)), meta: r.meta };
  }
  async get(id) {
    const p = await this.m.SellerProfile.findByPk(id);
    if (!p) throw new NotFoundError("Seller not found");
    const u = await this.m.User.findByPk(p.userId, {
      attributes: ["id", "email", "firstName", "lastName"],
    });
    return dto(
      p,
      u && {
        id: u.id,
        email: u.email,
        name: [u.firstName, u.lastName].filter(Boolean).join(" "),
      },
    );
  }
  async #grant(userId, on) {
    const role = await this.m.Role.findOne({ where: { name: ROLES.SELLER } });
    if (!role) throw new BusinessRuleError("Seller role is not configured");
    if (on)
      await this.m.UserRole.findOrCreate({
        where: { userId, roleId: role.id },
        defaults: { userId, roleId: role.id },
      });
    else await this.m.UserRole.destroy({ where: { userId, roleId: role.id } });
  }
  async decide(id, { decision, reason, commissionPct }, actor) {
    const p = await this.m.SellerProfile.findByPk(id);
    if (!p) throw new NotFoundError("Seller not found");
    const map = {
      approve: "approved",
      reject: "rejected",
      suspend: "suspended",
      reinstate: "approved",
    };
    const to = map[decision];
    if (decision === "approve" && p.status !== "pending")
      throw new BusinessRuleError(
        `Only pending applications can be approved (this one is ${p.status})`,
      );
    if (decision === "reject" && p.status !== "pending")
      throw new BusinessRuleError("Only pending applications can be rejected");
    if (decision === "suspend" && p.status !== "approved")
      throw new BusinessRuleError("Only approved sellers can be suspended");
    if (decision === "reinstate" && p.status !== "suspended")
      throw new BusinessRuleError("Only suspended sellers can be reinstated");
    await p.update({
      status: to,
      rejectionReason:
        decision === "reject" || decision === "suspend" ? reason : null,
      ...(to === "approved"
        ? { approvedBy: actor.id, approvedAt: new Date() }
        : {}),
      ...(commissionPct !== undefined ? { commissionPct } : {}),
    });
    await this.#grant(p.userId, to === "approved");
    if (to === "suspended")
      await this.products.deactivateSellerProducts?.(p.userId);
    eventBus.publish(EVENTS.NOTIFY, {
      template: `seller_${to}`,
      userId: p.userId,
      data: { businessName: p.businessName, reason },
    });
    return this.get(id);
  }
  async isApproved(userId) {
    const p = await this.m.SellerProfile.findOne({
      where: { userId },
      attributes: ["status"],
    });
    return p?.status === "approved";
  }
  async stateOf(userId) {
    const p = await this.m.SellerProfile.findOne({
      where: { userId },
      attributes: ["state"],
    });
    return p?.state ?? "Karnataka";
  }
  async names(ids) {
    if (!ids.length) return new Map();
    const rows = await this.m.SellerProfile.findAll({
      where: { userId: ids },
      attributes: ["userId", "businessName"],
    });
    return new Map(rows.map((r) => [r.userId, r.businessName]));
  }
  async dashboard(user) {
    const sq = this.m.User.sequelize;
    void sq;
    const stats = await this.orders.stats({ sellerId: user.id });
    const mine = await this.products.idsOwnedBy(user.id);
    return {
      seller: await this.mine(user),
      orders: stats,
      products: { total: mine.length },
      commissionPct: (await this.mine(user)).commissionPct,
      estimatedEarnings: round2(
        stats.revenue * (1 - (await this.mine(user)).commissionPct / 100),
      ),
    };
  }
}
