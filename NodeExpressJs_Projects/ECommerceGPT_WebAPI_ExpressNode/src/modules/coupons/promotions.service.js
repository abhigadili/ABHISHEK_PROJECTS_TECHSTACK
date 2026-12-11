import { Op } from "sequelize";
import { CrudService } from "../../core/CrudService.js";
import { invalidate, cached } from "../../utils/cache.js";
import { uniqueSlug } from "../../utils/slug.js";
import { eventBus } from "../../events/eventBus.js";
import { BusinessRuleError } from "../../errors/AppError.js";

export class PromotionService extends CrudService {
  constructor({ promotionRepo, models }) {
    super(promotionRepo, {
      label: "Promotion",
      searchFields: ["name", "slug"],
      sortable: ["name", "startsAt", "endsAt", "id"],
    });
    this.m = models.marketing;
  }
  async beforeSave(input, existing) {
    const v = { ...input };
    if (!existing)
      v.slug =
        v.slug ??
        (await uniqueSlug(
          v.name,
          async (s) => !!(await this.repo.findOne({ slug: s })),
        ));
    if (v.endsAt && v.startsAt && new Date(v.endsAt) <= new Date(v.startsAt))
      throw new BusinessRuleError("endsAt must be after startsAt");
    return v;
  }
  async afterSave() {
    await invalidate("discounts", "products", "cms");
  }
  active() {
    const now = new Date();
    return cached("discounts", "promotions", 60, async () =>
      (
        await this.m.Promotion.findAll({
          where: {
            isActive: true,
            [Op.and]: [
              {
                [Op.or]: [{ startsAt: null }, { startsAt: { [Op.lte]: now } }],
              },
              { [Op.or]: [{ endsAt: null }, { endsAt: { [Op.gte]: now } }] },
            ],
          },
          include: [
            {
              model: this.m.Discount,
              as: "discounts",
              where: { isActive: true },
              required: false,
            },
          ],
        })
      ).map((p) => p.toJSON()),
    );
  }
}
export class DiscountService extends CrudService {
  constructor({ discountRepo }) {
    super(discountRepo, {
      label: "Discount",
      sortable: ["priority", "startsAt", "id"],
      listWhere: (q) => ({
        ...(q.scope ? { scope: q.scope } : {}),
        ...(q.promotionId ? { promotionId: q.promotionId } : {}),
      }),
    });
  }
  async beforeSave(input) {
    if (input.type === "percentage" && input.value > 100)
      throw new BusinessRuleError("Percentage cannot exceed 100");
    return input;
  }
  async afterSave(row, action) {
    await invalidate("discounts", "products", "cms");
    if (action !== "delete")
      eventBus.publish("product.price_changed", {
        scope: row.scope,
        targetId: row.targetId,
        discount: true,
      });
  }
}
