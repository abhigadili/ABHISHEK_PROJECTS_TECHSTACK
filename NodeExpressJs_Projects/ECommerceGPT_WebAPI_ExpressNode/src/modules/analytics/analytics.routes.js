import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { REPORT_KINDS } from "../reports/reports.service.js";
const A = () => container.resolve("analyticsService");
const R = () => container.resolve("reportService");
const Q = () => container.resolve("queueProducer");
const range = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  days: z.coerce.number().int().min(1).max(365).optional(),
  groupBy: z.enum(["day", "month"]).optional(),
});
const perm = { permission: "report:read" };
export function analyticsRoutes() {
  return defineRoutes({
    tag: "Admin Dashboard & Reports",
    prefix: "/admin",
    routes: [
      {
        method: "get",
        path: "/dashboard",
        ...perm,
        summary:
          "Dashboard overview: sales, revenue, orders, customers, inventory, products, coupons, refunds (cached 30s)",
        handler: async (_req, res) => res.ok(await A().overview()),
      },
      {
        method: "get",
        path: "/analytics/sales",
        ...perm,
        query: range,
        summary: "Sales analytics (daily or monthly series)",
        handler: async (req, res) => res.ok(await A().sales(req.query)),
      },
      {
        method: "get",
        path: "/analytics/revenue",
        ...perm,
        query: range,
        summary: "Revenue analytics incl. per seller",
        handler: async (req, res) => res.ok(await A().revenue(req.query)),
      },
      {
        method: "get",
        path: "/analytics/orders",
        ...perm,
        summary: "Order analytics (by status)",
        handler: async (_req, res) =>
          res.ok(await container.resolve("orderService").stats()),
      },
      {
        method: "get",
        path: "/analytics/customers",
        ...perm,
        summary: "Customer analytics",
        handler: async (_req, res) => res.ok(await A().customers()),
      },
      {
        method: "get",
        path: "/analytics/inventory",
        ...perm,
        summary: "Inventory analytics",
        handler: async (_req, res) =>
          res.ok(await container.resolve("inventoryService").report()),
      },
      {
        method: "get",
        path: "/analytics/products",
        ...perm,
        summary: "Product analytics (top sellers, most viewed, conversion)",
        handler: async (_req, res) => res.ok(await A().productStats()),
      },
      {
        method: "get",
        path: "/analytics/coupons",
        ...perm,
        summary: "Coupon analytics",
        handler: async (_req, res) =>
          res.ok(await container.resolve("couponService").analytics()),
      },
      {
        method: "get",
        path: "/analytics/refunds",
        ...perm,
        summary: "Refund and return analytics",
        handler: async (_req, res) => res.ok(await A().refunds()),
      },
      {
        method: "post",
        path: "/analytics/reconcile",
        permission: "settings:write",
        body: z.object({ days: z.number().int().min(1).max(90).default(7) }),
        summary: "Rebuild recent daily_sales from the order database",
        handler: async (req, res) => res.ok(await A().reconcile(req.body.days)),
      },
      {
        method: "get",
        path: "/reports/files",
        ...perm,
        summary: "Generated report files",
        handler: async (_req, res) => res.ok(await R().files()),
      },
      {
        method: "post",
        path: "/reports/:kind/async",
        ...perm,
        params: z.object({ kind: z.enum(REPORT_KINDS) }),
        status: 202,
        summary:
          "Generate an XLSX report in the background (RabbitMQ gpt.report queue)",
        handler: async (req, res) => {
          const via = await Q().publish("report", {
            kind: req.params.kind,
            query: {},
            requestedBy: req.user.id,
          });
          res.accepted({
            accepted: true,
            ...via,
            listAt: "/api/v1/admin/reports/files",
          });
        },
      },
      {
        method: "get",
        path: "/reports/:kind",
        ...perm,
        params: z.object({ kind: z.enum(REPORT_KINDS) }),
        query: range.extend({
          format: z.enum(["json", "csv", "xlsx"]).optional(),
        }),
        summary:
          "Report as JSON / CSV / XLSX (?format= or the Accept header; XLSX is streamed)",
        handler: async (req, res) =>
          R().send(req.params.kind, req.query, req, res),
      },
    ],
  });
}
