/**
 * Coupons. Validation is a CHAIN OF RESPONSIBILITY (each rule passes or throws a business error, first failure wins);
 * the discount amount is computed by a STRATEGY keyed by coupon type. Usage tracking: reserved -> used | reverted.
 */
import { Op } from "sequelize";
import { CrudService } from "../../core/CrudService.js";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { BusinessRuleError, NotFoundError } from "../../errors/AppError.js";
import { round2 } from "../../utils/money.js";
import { invalidate } from "../../utils/cache.js";

const strategies = {
  percentage: (c, base) => (base * Number(c.value)) / 100,
  fixed: (c, base) => Number(c.value),
};
const rules = [
  (ctx) => {
    if (!ctx.coupon) throw new BusinessRuleError("Coupon code is not valid");
  },
  (ctx) => {
    if (!ctx.coupon.isActive)
      throw new BusinessRuleError("This coupon is no longer active");
  },
  (ctx) => {
    const n = Date.now();
    if (ctx.coupon.startsAt && n < +ctx.coupon.startsAt)
      throw new BusinessRuleError("This coupon is not valid yet");
    if (ctx.coupon.expiresAt && n > +ctx.coupon.expiresAt)
      throw new BusinessRuleError("This coupon has expired");
  },
  (ctx) => {
    if (
      ctx.coupon.usageLimitTotal != null &&
      ctx.coupon.usedCount >= ctx.coupon.usageLimitTotal
    )
      throw new BusinessRuleError("This coupon has reached its usage limit");
  },
  (ctx) => {
    if (ctx.subtotal < Number(ctx.coupon.minOrderValue))
      throw new BusinessRuleError(
        `Add items worth ${round2(ctx.coupon.minOrderValue - ctx.subtotal)} more to use this coupon (minimum order ${ctx.coupon.minOrderValue})`,
      );
  },
  async (ctx) => {
    if (
      ctx.userId &&
      ctx.coupon.usageLimitPerUser &&
      (await ctx.usesByUser) >= ctx.coupon.usageLimitPerUser
    )
      throw new BusinessRuleError(
        "You have already used this coupon the maximum number of times",
      );
  },
  async (ctx) => {
    if (ctx.coupon.firstOrderOnly && ctx.userId && (await ctx.orderCount) > 0)
      throw new BusinessRuleError(
        "This coupon is valid on your first order only",
      );
  },
  (ctx) => {
    if (ctx.applicableBase <= 0)
      throw new BusinessRuleError(
        "This coupon does not apply to any item in your cart",
      );
  },
];

export class CouponService extends CrudService {
  constructor({ couponRepo, models, orderService }) {
    super(couponRepo, {
      label: "Coupon",
      searchFields: ["code", "description"],
      sortable: ["code", "createdAt", "expiresAt", "usedCount"],
      listWhere: (q) => ({
        ...(q.active !== undefined ? { isActive: q.active } : {}),
      }),
    });
    this.m = models.marketing;
    this.orders = orderService;
  }
  async beforeSave(input, existing) {
    const v = { ...input };
    if (v.code) v.code = v.code.toUpperCase();
    if (v.type === "percentage" && v.value > 100)
      throw new BusinessRuleError("Percentage cannot exceed 100");
    if (
      v.expiresAt &&
      v.startsAt &&
      new Date(v.expiresAt) <= new Date(v.startsAt)
    )
      throw new BusinessRuleError("expiresAt must be after startsAt");
    void existing;
    return v;
  }
  async afterSave() {
    await invalidate("coupons");
  }
  async byCode(code) {
    return this.repo.findOne({ code: String(code).toUpperCase() });
  }

  /** @param lines [{ categoryId, lineTotal }] used for category-restricted coupons */
  async validate({ code, userId, subtotal, lines = [] }) {
    const svc = this;
    const coupon = await this.byCode(code);
    const cats = coupon?.applicableCategoryIds;
    const applicableBase = cats?.length
      ? lines
          .filter((l) => cats.includes(l.categoryId))
          .reduce((s, l) => s + l.lineTotal, 0)
      : subtotal;
    const ctx = {
      coupon,
      userId,
      subtotal,
      applicableBase,
      get usesByUser() {
        return coupon && userId
          ? svc.m.CouponUsage.count({
              where: {
                couponId: coupon.id,
                userId,
                status: { [Op.in]: ["reserved", "used"] },
              },
            })
          : 0;
      },
      get orderCount() {
        return svc.orders.userOrderCount(userId);
      },
    };
    for (const rule of rules) await rule(ctx);
    let discount = strategies[coupon.type](coupon, applicableBase);
    if (coupon.maxDiscount != null)
      discount = Math.min(discount, Number(coupon.maxDiscount));
    discount = round2(Math.min(discount, applicableBase));
    return {
      valid: true,
      code: coupon.code,
      couponId: coupon.id,
      type: coupon.type,
      value: Number(coupon.value),
      description: coupon.description,
      discount,
      applicableBase: round2(applicableBase),
    };
  }
  /** Reserve usage for a checkout (counted immediately so two parallel checkouts cannot both take the last use). */
  async reserveUsage({ couponId, userId, groupNumber, discount }) {
    return this.m.Coupon.sequelize.transaction(async (t) => {
      const c = await this.m.Coupon.findByPk(couponId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (c.usageLimitTotal != null && c.usedCount >= c.usageLimitTotal)
        throw new BusinessRuleError("This coupon has reached its usage limit");
      await c.update({ usedCount: c.usedCount + 1 }, { transaction: t });
      return this.m.CouponUsage.create(
        {
          couponId,
          userId,
          groupNumber,
          discountAmount: discount,
          status: "reserved",
        },
        { transaction: t },
      );
    });
  }
  async markUsed(groupNumber) {
    await this.m.CouponUsage.update(
      { status: "used" },
      { where: { groupNumber, status: "reserved" } },
    );
  }
  async revertUsage(groupNumber) {
    const rows = await this.m.CouponUsage.findAll({
      where: { groupNumber, status: { [Op.in]: ["reserved", "used"] } },
    });
    for (const u of rows) {
      await u.update({ status: "reverted" });
      await this.m.Coupon.decrement("usedCount", {
        where: { id: u.couponId, usedCount: { [Op.gt]: 0 } },
      });
    }
    await invalidate("coupons");
  }
  async available() {
    const now = new Date();
    const rows = await this.repo.findAll(
      {
        isActive: true,
        [Op.and]: [
          { [Op.or]: [{ startsAt: null }, { startsAt: { [Op.lte]: now } }] },
          { [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gte]: now } }] },
        ],
      },
      { order: [["createdAt", "DESC"]] },
    );
    return rows
      .filter(
        (c) => c.usageLimitTotal == null || c.usedCount < c.usageLimitTotal,
      )
      .map((c) => ({
        code: c.code,
        description: c.description,
        type: c.type,
        value: Number(c.value),
        minOrderValue: Number(c.minOrderValue),
        maxDiscount: c.maxDiscount && Number(c.maxDiscount),
        expiresAt: c.expiresAt,
      }));
  }
  async usages(id, { page = 1, pageSize = 50 }) {
    await this.repo.getById(id, {}, "Coupon");
    const r = await new BaseRepository(this.m.CouponUsage).paginate({
      where: { couponId: id },
      page,
      pageSize,
      order: [["id", "DESC"]],
    });
    return { items: r.items.map((x) => x.toJSON()), meta: r.meta };
  }
  async analytics() {
    const rows = await this.m.Coupon.sequelize.query(
      "SELECT * FROM v_coupon_stats ORDER BY discount_given DESC",
      { type: "SELECT" },
    );
    return {
      totalCoupons: rows.length,
      activeCoupons: rows.filter((r) => r.is_active).length,
      totalDiscountGiven: round2(
        rows.reduce((s, r) => s + Number(r.discount_given), 0),
      ),
      coupons: rows.map((r) => ({
        code: r.code,
        type: r.type,
        value: Number(r.value),
        isActive: !!r.is_active,
        usedCount: r.used_count,
        usages: Number(r.usages),
        discountGiven: Number(r.discount_given),
        distinctUsers: Number(r.distinct_users),
      })),
    };
  }
  async seedDefaults() {
    /* seeded by database/seeders */
  }
}
export { NotFoundError };
