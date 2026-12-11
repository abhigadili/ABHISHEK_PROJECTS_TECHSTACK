import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, money } from "../../validators/common.js";
const W = () => container.resolve("wishlistService");
export function wishlistRoutes() {
  return defineRoutes({
    tag: "Wishlist",
    prefix: "/wishlists",
    routes: [
      {
        method: "get",
        path: "/",
        summary: "My wishlists",
        handler: async (req, res) => res.ok(await W().lists(req.user.id)),
      },
      {
        method: "post",
        path: "/",
        body: z.object({ name: z.string().trim().min(1).max(100) }),
        status: 201,
        summary: "Create a wishlist",
        handler: async (req, res) =>
          res.created(await W().create(req.user.id, req.body.name)),
      },
      {
        method: "get",
        path: "/shared/:token",
        auth: "public",
        params: z.object({ token: z.string().min(10).max(64) }),
        summary: "View a shared wishlist",
        handler: async (req, res) => res.ok(await W().shared(req.params.token)),
      },
      {
        method: "post",
        path: "/items",
        body: z.object({
          wishlistId: id.optional(),
          productId: id,
          variantId: id.optional(),
          targetPrice: money.optional(),
          notifyPriceDrop: z.boolean().optional(),
          notifyBackInStock: z.boolean().optional(),
        }),
        status: 201,
        summary: "Add a product (default list when wishlistId is omitted)",
        handler: async (req, res) =>
          res.created(await W().add(req.user.id, req.body)),
      },
      {
        method: "patch",
        path: "/items/:id",
        params: idParams,
        body: z.object({
          targetPrice: money.nullable().optional(),
          notifyPriceDrop: z.boolean().optional(),
          notifyBackInStock: z.boolean().optional(),
        }),
        summary: "Update alert settings of an item",
        handler: async (req, res) =>
          res.ok(await W().updateItem(req.user.id, req.params.id, req.body)),
      },
      {
        method: "delete",
        path: "/items/:id",
        params: idParams,
        status: 204,
        summary: "Remove an item",
        handler: async (req, res) => {
          await W().removeItem(req.user.id, req.params.id);
          res.status(204).end();
        },
      },
      {
        method: "post",
        path: "/items/:id/move-to-cart",
        params: idParams,
        body: z.object({
          quantity: z.number().int().min(1).max(20).default(1),
        }),
        summary: "Move an item to the cart",
        handler: async (req, res) =>
          res.ok(
            await W().moveToCart(req.user, req.params.id, req.body.quantity),
          ),
      },
      {
        method: "get",
        path: "/:id",
        params: idParams,
        summary: "A wishlist with live prices and stock",
        handler: async (req, res) =>
          res.ok(await W().get(req.user.id, req.params.id)),
      },
      {
        method: "patch",
        path: "/:id",
        params: idParams,
        body: z.object({ name: z.string().trim().min(1).max(100) }),
        summary: "Rename",
        handler: async (req, res) =>
          res.ok(await W().rename(req.user.id, req.params.id, req.body.name)),
      },
      {
        method: "delete",
        path: "/:id",
        params: idParams,
        status: 204,
        summary: "Delete a (non-default) wishlist",
        handler: async (req, res) => {
          await W().remove(req.user.id, req.params.id);
          res.status(204).end();
        },
      },
      {
        method: "put",
        path: "/:id/share",
        params: idParams,
        body: z.object({ enabled: z.boolean() }),
        summary: "Enable / disable the public share link",
        handler: async (req, res) =>
          res.ok(await W().share(req.user.id, req.params.id, req.body.enabled)),
      },
    ],
  });
}
