/** Pricing: active catalogue discounts (product / category / brand scope, percentage or fixed). The best discount for a product wins. */
import { Op } from "sequelize";
import { cached } from "../../utils/cache.js";
import { round2 } from "../../utils/money.js";

export class PricingService {
  constructor({ models, categoryService }) {
    this.m = models.marketing;
    this.categories = categoryService;
  }
  async #active() {
    return cached("discounts", "active", 60, async () => {
      const now = new Date();
      const rows = await this.m.Discount.findAll({
        where: {
          isActive: true,
          [Op.and]: [
            { [Op.or]: [{ startsAt: null }, { startsAt: { [Op.lte]: now } }] },
            { [Op.or]: [{ endsAt: null }, { endsAt: { [Op.gte]: now } }] },
          ],
        },
        order: [["priority", "DESC"]],
      });
      const out = [];
      for (const d of rows)
        out.push({
          scope: d.scope,
          type: d.type,
          value: Number(d.value),
          priority: d.priority,
          targets:
            d.scope === "category"
              ? await this.categories
                  .idsWithDescendants(d.targetId)
                  .catch(() => [d.targetId])
              : [d.targetId],
          id: d.id,
        });
      return out;
    });
  }
  /** @returns Map<productId, {percent, price, discountId}> only for products that have an applicable discount */
  async forProducts(products) {
    const discounts = await this.#active();
    const out = new Map();
    if (!discounts.length) return out;
    for (const p of products) {
      let best = null;
      const base = Number(p.basePrice);
      for (const d of discounts) {
        const hit =
          (d.scope === "product" && d.targets.includes(p.id)) ||
          (d.scope === "category" && d.targets.includes(p.categoryId)) ||
          (d.scope === "brand" && d.targets.includes(p.brandId));
        if (!hit) continue;
        const percent =
          d.type === "percentage"
            ? Math.min(d.value, 100)
            : Math.min((d.value / (base || 1)) * 100, 100);
        if (!best || percent > best.percent)
          best = { percent: round2(percent), discountId: d.id };
      }
      if (best)
        out.set(p.id, {
          ...best,
          price: round2(base - (base * best.percent) / 100),
        });
    }
    return out;
  }
}
