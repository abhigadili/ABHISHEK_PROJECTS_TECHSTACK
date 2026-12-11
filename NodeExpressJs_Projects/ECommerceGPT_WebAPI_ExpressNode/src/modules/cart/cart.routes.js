import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams } from "../../validators/common.js";
const C = () => container.resolve("cartService");
const ctx = (req) => ({
  user: req.user,
  guestToken: req.headers["x-cart-token"]
    ? String(req.headers["x-cart-token"]).slice(0, 64)
    : undefined,
});
const out = async (res, req, promise) => {
  const v = await promise;
  if (v.token) res.setHeader("X-Cart-Token", v.token);
  return res.ok(v);
};

export function cartRoutes() {
  return defineRoutes({
    tag: "Cart",
    prefix: "/cart",
    routes: [
      {
        method: "get",
        path: "/",
        auth: "optional",
        headers: ["X-Cart-Token"],
        summary:
          "Priced cart (guest: send X-Cart-Token, a new token is returned in the X-Cart-Token header). Warnings flag price changes and stock problems.",
        handler: (req, res) => out(res, req, C().view(ctx(req))),
      },
      {
        method: "delete",
        path: "/",
        auth: "optional",
        headers: ["X-Cart-Token"],
        summary: "Empty the cart",
        handler: (req, res) => out(res, req, C().clear(ctx(req))),
      },
      {
        method: "post",
        path: "/items",
        auth: "optional",
        headers: ["X-Cart-Token"],
        body: z.object({
          variantId: id,
          quantity: z.number().int().min(1).max(20).default(1),
        }),
        summary: "Add a variant (stock-validated, quantities merge)",
        handler: (req, res) => out(res, req, C().addItem(ctx(req), req.body)),
      },
      {
        method: "patch",
        path: "/items/:id",
        auth: "optional",
        headers: ["X-Cart-Token"],
        params: idParams,
        body: z.object({ quantity: z.number().int().min(0).max(20) }),
        summary: "Change quantity (0 removes)",
        handler: (req, res) =>
          out(
            res,
            req,
            C().updateItem(ctx(req), req.params.id, req.body.quantity),
          ),
      },
      {
        method: "delete",
        path: "/items/:id",
        auth: "optional",
        headers: ["X-Cart-Token"],
        params: idParams,
        summary: "Remove a line",
        handler: (req, res) =>
          out(res, req, C().removeItem(ctx(req), req.params.id)),
      },
      {
        method: "post",
        path: "/coupon",
        auth: "optional",
        headers: ["X-Cart-Token"],
        body: z.object({ code: z.string().trim().min(2).max(40) }),
        summary: "Apply a coupon code",
        handler: (req, res) =>
          out(res, req, C().applyCoupon(ctx(req), req.body.code)),
      },
      {
        method: "delete",
        path: "/coupon",
        auth: "optional",
        headers: ["X-Cart-Token"],
        summary: "Remove the coupon",
        handler: (req, res) => out(res, req, C().removeCoupon(ctx(req))),
      },
      {
        method: "post",
        path: "/merge",
        body: z.object({ guestToken: z.string().min(10).max(64) }),
        summary:
          "Merge a guest cart into my cart (also done automatically at login)",
        handler: async (req, res) =>
          res.ok(await C().mergeGuestCart(req.user.id, req.body.guestToken)),
      },
    ],
  });
}
