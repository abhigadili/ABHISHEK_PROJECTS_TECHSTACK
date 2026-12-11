/** ecommerce_gpt_marketing_db: coupons, discounts, promotions, coupon_usages */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  money,
  define,
} from "../../config/modelHelpers.js";
export function initMarketingModels(sq) {
  const Coupon = define(
    sq,
    "Coupon",
    "coupons",
    {
      code: req(S(40), { unique: true }),
      description: opt(S(300)),
      type: req(T.ENUM("percentage", "fixed")),
      value: money(),
      minOrderValue: money(),
      maxDiscount: { type: T.DECIMAL(12, 2), allowNull: true },
      startsAt: opt(T.DATE),
      expiresAt: opt(T.DATE),
      usageLimitTotal: opt(T.INTEGER),
      usageLimitPerUser: req(T.INTEGER, { defaultValue: 1 }),
      usedCount: req(T.INTEGER, { defaultValue: 0 }),
      isActive: bool(true),
      applicableCategoryIds: json(),
      firstOrderOnly: bool(false),
    },
    { version: true },
  );
  const CouponUsage = define(
    sq,
    "CouponUsage",
    "coupon_usages",
    {
      couponId: req(T.INTEGER),
      userId: req(T.INTEGER),
      groupNumber: req(S(40)),
      discountAmount: money(),
      status: req(T.ENUM("reserved", "used", "reverted"), {
        defaultValue: "reserved",
      }),
    },
    {
      indexes: [
        { fields: ["coupon_id", "user_id"] },
        { fields: ["group_number"] },
      ],
    },
  );
  const Promotion = define(sq, "Promotion", "promotions", {
    name: req(S(160)),
    slug: req(S(190), { unique: true }),
    description: opt(S(500)),
    startsAt: opt(T.DATE),
    endsAt: opt(T.DATE),
    isActive: bool(true),
    bannerUrl: opt(S(500)),
  });
  const Discount = define(
    sq,
    "Discount",
    "discounts",
    {
      promotionId: opt(T.INTEGER),
      scope: req(T.ENUM("product", "category", "brand")),
      targetId: req(T.INTEGER),
      type: req(T.ENUM("percentage", "fixed")),
      value: money(),
      startsAt: opt(T.DATE),
      endsAt: opt(T.DATE),
      isActive: bool(true),
      priority: req(T.INTEGER, { defaultValue: 0 }),
    },
    { indexes: [{ fields: ["scope", "target_id", "is_active"] }] },
  );
  Coupon.hasMany(CouponUsage, { foreignKey: "couponId" });
  CouponUsage.belongsTo(Coupon, { foreignKey: "couponId", as: "coupon" });
  Promotion.hasMany(Discount, { foreignKey: "promotionId", as: "discounts" });
  Discount.belongsTo(Promotion, { foreignKey: "promotionId" });
  return { Coupon, CouponUsage, Promotion, Discount };
}
