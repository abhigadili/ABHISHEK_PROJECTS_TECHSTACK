import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { crudRoutes } from "../../core/crudRoutes.js";
import {
  id,
  idParams,
  pageQuery,
  boolQ,
  money,
} from "../../validators/common.js";
const C = () => container.resolve("couponService");
const PR = () => container.resolve("promotionService");
const D = () => container.resolve("discountService");
const date = z.coerce.date();
const couponBody = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,40}$/),
  description: z.string().max(300).optional(),
  type: z.enum(["percentage", "fixed"]),
  value: money.refine((v) => v > 0, "Must be positive"),
  minOrderValue: money.optional(),
  maxDiscount: money.nullable().optional(),
  startsAt: date.nullable().optional(),
  expiresAt: date.nullable().optional(),
  usageLimitTotal: z.number().int().min(1).nullable().optional(),
  usageLimitPerUser: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
  applicableCategoryIds: z.array(id).nullable().optional(),
  firstOrderOnly: z.boolean().optional(),
});
const promoBody = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().max(190).optional(),
  description: z.string().max(500).optional(),
  startsAt: date.nullable().optional(),
  endsAt: date.nullable().optional(),
  isActive: z.boolean().optional(),
  bannerUrl: z.string().url().optional(),
});
const discountBody = z.object({
  promotionId: id.nullable().optional(),
  scope: z.enum(["product", "category", "brand"]),
  targetId: id,
  type: z.enum(["percentage", "fixed"]),
  value: money.refine((v) => v > 0),
  startsAt: date.nullable().optional(),
  endsAt: date.nullable().optional(),
  isActive: z.boolean().optional(),
  priority: z.number().int().optional(),
});

export function couponRoutes() {
  return defineRoutes({
    tag: "Coupons & Promotions",
    routes: [
      {
        method: "get",
        path: "/coupons/available",
        auth: "public",
        summary: "Currently usable coupons (for the cart page)",
        handler: async (_req, res) => res.ok(await C().available()),
      },
      {
        method: "post",
        path: "/coupons/validate",
        body: z.object({
          code: z.string().trim().min(2).max(40),
          subtotal: money,
          lines: z
            .array(z.object({ categoryId: id, lineTotal: money }))
            .optional(),
        }),
        summary:
          "Preview a coupon against an order value (nothing is consumed)",
        handler: async (req, res) =>
          res.ok(
            await C().validate({
              code: req.body.code,
              userId: req.user.id,
              subtotal: req.body.subtotal,
              lines: req.body.lines,
            }),
          ),
      },
      {
        method: "get",
        path: "/coupons/analytics",
        permission: "report:read",
        summary: "Coupon analytics (usage, discount given)",
        handler: async (_req, res) => res.ok(await C().analytics()),
      },
      ...crudRoutes({
        path: "/coupons",
        name: "coupon",
        getService: C,
        permission: "coupon:write",
        readPermission: "coupon:read",
        create: couponBody,
        query: { active: boolQ },
      }),
      {
        method: "get",
        path: "/coupons/:id/usages",
        permission: "coupon:read",
        params: idParams,
        query: z.object(pageQuery),
        summary: "Who used this coupon",
        handler: async (req, res) => {
          const r = await C().usages(req.params.id, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/promotions/active",
        auth: "public",
        summary: "Active promotions with their discounts",
        handler: async (_req, res) => res.ok(await PR().active()),
      },
      ...crudRoutes({
        path: "/promotions",
        name: "promotion",
        getService: PR,
        permission: "promotion:write",
        readPermission: "coupon:read",
        create: promoBody,
      }),
      ...crudRoutes({
        path: "/discounts",
        name: "discount",
        getService: D,
        permission: "promotion:write",
        readPermission: "coupon:read",
        create: discountBody,
        query: {
          scope: z.enum(["product", "category", "brand"]).optional(),
          promotionId: z.coerce.number().int().optional(),
        },
      }),
    ],
  });
}
