import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, pageQuery } from "../../validators/common.js";
import { RETURN_REASONS, RETURN_STATUS } from "../../constants/index.js";
const R = () => container.resolve("returnService");
const q = z.object({
  ...pageQuery,
  status: z.enum(Object.values(RETURN_STATUS)).optional(),
  orderNumber: z.string().max(40).optional(),
});
export function returnRoutes() {
  return defineRoutes({
    tag: "Returns",
    routes: [
      {
        method: "get",
        path: "/returns/eligibility/:id",
        params: idParams,
        summary: "Which items of an order can be returned (id = order id)",
        handler: async (req, res) => {
          const { _order, ...e } = await R().eligibility(
            req.params.id,
            req.user,
          );
          res.ok(e);
        },
      },
      {
        method: "post",
        path: "/returns",
        body: z.object({
          orderId: id,
          reasonCode: z.enum(RETURN_REASONS),
          description: z.string().max(600).optional(),
          items: z
            .array(
              z.object({ orderItemId: id, quantity: z.number().int().min(1) }),
            )
            .min(1),
        }),
        status: 201,
        summary: "Request a return",
        handler: async (req, res) =>
          res.created(await R().request(req.user, req.body)),
      },
      {
        method: "get",
        path: "/returns/mine",
        query: q,
        summary: "My returns",
        handler: async (req, res) => {
          const r = await R().mine(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/returns/seller",
        roles: ["seller"],
        query: q,
        summary: "Returns on my products",
        handler: async (req, res) => {
          const r = await R().forSeller(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/returns/stats",
        permission: "report:read",
        summary: "Return statistics",
        handler: async (_req, res) => res.ok(await R().stats()),
      },
      {
        method: "get",
        path: "/returns",
        permission: "return:read:any",
        query: q,
        summary: "All returns (staff)",
        handler: async (req, res) => {
          const r = await R().search(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/returns/:id",
        params: idParams,
        summary: "Return with items and status history",
        handler: async (req, res) =>
          res.ok(await R().get(req.params.id, req.user)),
      },
      {
        method: "post",
        path: "/returns/:id/decision",
        roles: ["seller", "admin", "manager"],
        params: idParams,
        body: z.object({
          approve: z.boolean(),
          note: z.string().max(300).optional(),
        }),
        summary: "Approve (books the pickup shipment) or reject",
        handler: async (req, res) =>
          res.ok(await R().decide(req.params.id, req.body, req.user)),
      },
      {
        method: "post",
        path: "/returns/:id/retry-refund",
        permission: "return:decide",
        params: idParams,
        summary: "Retry a failed refund",
        handler: async (req, res) =>
          res.ok(await R().retryRefund(req.params.id, req.user)),
      },
      {
        method: "post",
        path: "/returns/:id/close",
        permission: "return:decide",
        params: idParams,
        summary: "Close a completed return",
        handler: async (req, res) =>
          res.ok(await R().close(req.params.id, req.user)),
      },
    ],
  });
}
