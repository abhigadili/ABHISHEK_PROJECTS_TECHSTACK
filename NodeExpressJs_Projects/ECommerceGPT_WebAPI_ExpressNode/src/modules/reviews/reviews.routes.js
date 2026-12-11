import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, pageQuery, boolQ } from "../../validators/common.js";
import { uploadImages } from "../../middleware/upload.js";
const R = () => container.resolve("reviewService");
const body = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(160).optional(),
  body: z.string().trim().max(4000).optional(),
});
export function reviewRoutes() {
  return defineRoutes({
    tag: "Reviews",
    routes: [
      {
        method: "get",
        path: "/products/:id/reviews",
        auth: "public",
        params: idParams,
        query: z.object({
          ...pageQuery,
          sort: z.enum(["recent", "helpful", "highest", "lowest"]).optional(),
          rating: z.coerce.number().int().min(1).max(5).optional(),
          verified: boolQ,
        }),
        summary: "Approved reviews of a product",
        handler: async (req, res) => {
          const r = await R().forProduct(req.params.id, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/products/:id/rating",
        auth: "public",
        params: idParams,
        summary: "Rating average and distribution",
        handler: async (req, res) => res.ok(await R().summary(req.params.id)),
      },
      {
        method: "post",
        path: "/products/:id/reviews",
        params: idParams,
        upload: uploadImages("images", 4),
        body,
        status: 201,
        summary:
          "Write a review (multipart; up to 4 images). Verified purchase is detected automatically.",
        handler: async (req, res) =>
          res.created(
            await R().create(
              req.user,
              req.params.id,
              req.body,
              req.files ?? [],
            ),
          ),
      },
      {
        method: "get",
        path: "/reviews/mine",
        query: z.object(pageQuery),
        summary: "My reviews",
        handler: async (req, res) => {
          const r = await R().mine(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/reviews/moderation",
        permission: "review:moderate",
        query: z.object({
          ...pageQuery,
          status: z.enum(["pending", "approved", "rejected"]).optional(),
        }),
        summary: "Moderation queue",
        handler: async (req, res) => {
          const r = await R().queue(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "patch",
        path: "/reviews/:id/moderate",
        permission: "review:moderate",
        params: idParams,
        body: z.object({
          status: z.enum(["approved", "rejected"]),
          note: z.string().max(300).optional(),
        }),
        summary: "Approve or reject",
        handler: async (req, res) =>
          res.ok(await R().moderate(req.params.id, req.body, req.user)),
      },
      {
        method: "get",
        path: "/reviews/:id",
        auth: "optional",
        params: idParams,
        summary: "One review",
        handler: async (req, res) =>
          res.ok(await R().get(req.params.id, req.user)),
      },
      {
        method: "patch",
        path: "/reviews/:id",
        params: idParams,
        body: body.partial(),
        summary: "Edit my review (re-moderated when auto-approve is off)",
        handler: async (req, res) =>
          res.ok(await R().update(req.user, req.params.id, req.body)),
      },
      {
        method: "delete",
        path: "/reviews/:id",
        params: idParams,
        status: 204,
        summary: "Delete my review (or any, for staff)",
        handler: async (req, res) => {
          await R().remove(req.user, req.params.id);
          res.status(204).end();
        },
      },
      {
        method: "post",
        path: "/reviews/:id/vote",
        params: idParams,
        body: z.object({ helpful: z.boolean() }),
        summary: "Mark a review helpful / not helpful",
        handler: async (req, res) =>
          res.ok(await R().vote(req.user, req.params.id, req.body.helpful)),
      },
    ],
  });
}
