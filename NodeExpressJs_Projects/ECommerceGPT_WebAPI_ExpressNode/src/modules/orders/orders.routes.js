import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { idParams } from "../../validators/common.js";
import { idempotent } from "../../middleware/idempotency.js";
import { checkoutBody, orderQuery } from "./orders.validator.js";
const O = () => container.resolve("orderService");
const I = () => container.resolve("invoiceService");
export function orderRoutes() {
  return defineRoutes({
    tag: "Orders",
    routes: [
      {
        method: "post",
        path: "/checkout",
        middleware: [idempotent()],
        headers: ["Idempotency-Key"],
        body: checkoutBody,
        status: 201,
        summary:
          "Place an order from the cart: reserves stock, splits per seller, applies GST/coupon/shipping, charges the payment. 402 PAYMENT_FAILED leaves the cart untouched.",
        handler: async (req, res) =>
          res.created(
            await O().placeOrder(
              req.user,
              req.body,
              req.headers["idempotency-key"],
            ),
          ),
      },
      {
        method: "get",
        path: "/orders",
        query: orderQuery,
        summary: "My order history",
        handler: async (req, res) => {
          const r = await O().mine(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/orders/seller",
        roles: ["seller"],
        query: orderQuery,
        summary: "Orders containing my products",
        handler: async (req, res) => {
          const r = await O().forSeller(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/orders/admin",
        permission: "order:read:any",
        query: orderQuery,
        summary: "Search all orders (staff)",
        handler: async (req, res) => {
          const r = await O().search(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/orders/stats",
        permission: "report:read",
        summary: "Order counts by status and revenue",
        handler: async (_req, res) => res.ok(await O().stats()),
      },
      {
        method: "get",
        path: "/orders/number/:orderNumber",
        params: z.object({ orderNumber: z.string().min(5).max(40) }),
        summary: "Order by its number",
        handler: async (req, res) =>
          res.ok(await O().byNumber(req.params.orderNumber, req.user)),
      },
      {
        method: "get",
        path: "/orders/group/:groupNumber",
        params: z.object({ groupNumber: z.string().min(5).max(40) }),
        summary: "A checkout (all its split orders)",
        handler: async (req, res) =>
          res.ok(await O().groupByNumber(req.params.groupNumber, req.user)),
      },
      {
        method: "get",
        path: "/orders/:id",
        params: idParams,
        summary: "Order detail with items, status history, invoice",
        handler: async (req, res) =>
          res.ok(await O().get(req.params.id, req.user)),
      },
      {
        method: "get",
        path: "/orders/:id/tracking",
        params: idParams,
        summary: "Order status timeline plus shipment tracking",
        handler: async (req, res) => {
          const o = await O().get(req.params.id, req.user);
          res.ok({
            orderNumber: o.orderNumber,
            status: o.status,
            estimatedDelivery: o.estimatedDelivery,
            trackingNumber: o.trackingNumber,
            carrier: o.carrier,
            history: o.history,
            shipments: await container
              .resolve("shippingService")
              .forOrder(o.id, req.user),
          });
        },
      },
      {
        method: "post",
        path: "/orders/:id/cancel",
        params: idParams,
        body: z.object({ reason: z.string().trim().min(3).max(300) }),
        summary:
          "Cancel an order (before shipping). Stock is released/restocked and paid orders are refunded automatically.",
        handler: async (req, res) =>
          res.ok(
            await O().cancel(req.params.id, {
              actor: req.user,
              reason: req.body.reason,
            }),
          ),
      },
      {
        method: "patch",
        path: "/orders/:id/status",
        permission: "order:update",
        params: idParams,
        body: z.object({
          status: z.enum(["processing", "cancelled"]),
          note: z.string().max(300).optional(),
        }),
        summary: "Staff: manual status step",
        handler: async (req, res) =>
          res.ok(
            await O().updateStatus(req.params.id, req.body.status, {
              note: req.body.note,
              actor: req.user,
            }),
          ),
      },
      {
        method: "get",
        path: "/orders/:id/invoice",
        params: idParams,
        summary:
          "Invoice PDF (content negotiation: Accept: application/json returns invoice data)",
        handler: async (req, res) => {
          const inv = await I().forOrder(req.params.id, req.user);
          res.format({
            "application/pdf": () => {
              res.setHeader(
                "Content-Disposition",
                `inline; filename="${inv.invoiceNumber}.pdf"`,
              );
              I().stream(inv, res);
            },
            "application/json": () => res.ok(inv.data),
            default: () => {
              res.setHeader(
                "Content-Disposition",
                `inline; filename="${inv.invoiceNumber}.pdf"`,
              );
              res.type("application/pdf");
              I().stream(inv, res);
            },
          });
        },
      },
    ],
  });
}
