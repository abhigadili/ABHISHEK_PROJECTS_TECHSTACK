import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, pageQuery, boolQ } from "../../validators/common.js";
import { templateNames } from "./templates.js";
const N = () => container.resolve("notificationService");
export function notificationRoutes() {
  return defineRoutes({
    tag: "Notifications",
    prefix: "/notifications",
    routes: [
      {
        method: "get",
        path: "/",
        query: z.object({ ...pageQuery, unread: boolQ }),
        summary: "My in-app notifications",
        handler: async (req, res) => {
          const r = await N().inbox(req.user.id, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/read-all",
        summary: "Mark all as read",
        handler: async (req, res) => res.ok(await N().markAllRead(req.user.id)),
      },
      {
        method: "post",
        path: "/:id/read",
        params: idParams,
        summary: "Mark one as read",
        handler: async (req, res) =>
          res.ok(await N().markRead(req.user.id, req.params.id)),
      },
      {
        method: "get",
        path: "/deliveries",
        permission: "notification:send",
        query: z.object({
          ...pageQuery,
          channel: z.enum(["email", "sms", "push"]).optional(),
        }),
        summary: "Delivery log of email/SMS/push (staff)",
        handler: async (req, res) => {
          const r = await N().deliveries(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/send",
        permission: "notification:send",
        body: z
          .object({
            userId: id.optional(),
            role: z.enum(["customer", "seller", "manager"]).optional(),
            template: z.enum(templateNames),
            data: z.record(z.string(), z.any()).default({}),
            channels: z
              .array(z.enum(["in_app", "email", "sms", "push"]))
              .optional(),
          })
          .refine((b) => b.userId || b.role, "Provide userId or role"),
        summary: "Send a templated notification to a user or a role (staff)",
        handler: async (req, res) =>
          res.ok(
            req.body.userId
              ? await N().notify(req.body)
              : await N().broadcastToRole(req.body.role, req.body),
          ),
      },
    ],
  });
}
