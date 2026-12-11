import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, pageQuery, money } from "../../validators/common.js";
import { PAYMENT_METHODS } from "../../constants/index.js";
import { idempotent } from "../../middleware/idempotency.js";
const P = () => container.resolve("paymentService");
const group = z.object({ groupNumber: z.string().min(5).max(40) });

export function paymentRoutes() {
  return defineRoutes({
    tag: "Payments",
    routes: [
      {
        method: "get",
        path: "/payments/methods",
        auth: "public",
        summary: "Supported payment methods and simulation tokens",
        handler: async (_req, res) =>
          res.ok({
            methods: PAYMENT_METHODS,
            simulationTokens: {
              tok_ok: "succeeds",
              tok_decline: "card declined",
              tok_flaky:
                "fails twice with a transient error then succeeds (retry demo)",
              tok_insufficient: "insufficient funds",
              tok_3ds: "authorised, needs confirmation",
            },
          }),
      },
      {
        method: "get",
        path: "/payments/mine",
        query: z.object(pageQuery),
        summary: "My payment history",
        handler: async (req, res) => {
          const r = await P().history(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/payments/mine/transactions",
        query: z.object(pageQuery),
        summary: "My transaction history",
        handler: async (req, res) => {
          const r = await P().transactions(req.user, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/payments/stats",
        permission: "report:read",
        summary: "Payment statistics",
        handler: async (_req, res) => res.ok(await P().stats()),
      },
      {
        method: "get",
        path: "/payments/refunds",
        permission: "payment:read:any",
        query: z.object({
          ...pageQuery,
          status: z.enum(["initiated", "succeeded", "failed"]).optional(),
        }),
        summary: "All refunds",
        handler: async (req, res) => {
          const r = await P().listRefunds(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/payments/webhooks/log",
        permission: "payment:read:any",
        query: z.object(pageQuery),
        summary: "Received webhooks",
        handler: async (req, res) => {
          const r = await P().webhooks(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/payments",
        permission: "payment:read:any",
        query: z.object({
          ...pageQuery,
          status: z.string().optional(),
          method: z.enum(PAYMENT_METHODS).optional(),
          q: z.string().max(40).optional(),
        }),
        summary: "Search payments (staff)",
        handler: async (req, res) => {
          const r = await P().search(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/payments/order-group/:groupNumber",
        params: group,
        summary: "Payment with transactions and refunds (owner or staff)",
        handler: async (req, res) =>
          res.ok(await P().getByGroup(req.params.groupNumber, req.user)),
      },
      {
        method: "post",
        path: "/payments/order-group/:groupNumber/verify",
        params: group,
        summary: "Verify payment status with the gateway record",
        handler: async (req, res) =>
          res.ok(await P().verify(req.params.groupNumber, req.user)),
      },
      {
        method: "post",
        path: "/payments/order-group/:groupNumber/mark-paid",
        permission: "payment:read:any",
        params: group,
        summary: "Mark COD collected / 3-DS confirmed (staff)",
        handler: async (req, res) =>
          res.ok(await P().markPaid(req.params.groupNumber, req.user)),
      },
      {
        method: "post",
        path: "/payments/refunds",
        permission: "payment:refund",
        middleware: [idempotent()],
        headers: ["Idempotency-Key"],
        body: z.object({
          groupNumber: z.string().min(5).max(40),
          amount: money.refine((v) => v > 0),
          reason: z.string().max(300).optional(),
          orderNumber: z.string().max(40).optional(),
        }),
        status: 201,
        summary: "Manual refund (idempotent with Idempotency-Key)",
        handler: async (req, res) =>
          res.created(
            await P().refund({
              ...req.body,
              actor: req.user,
              idempotencyKey: req.headers["idempotency-key"],
            }),
          ),
      },
      {
        method: "post",
        path: "/payments/webhooks/:provider",
        auth: "public",
        params: z.object({ provider: z.enum(["razorpay", "stripe"]) }),
        headers: ["X-Signature"],
        summary:
          "Gateway webhook: HMAC-SHA256 signature of the RAW body in X-Signature; duplicate deliveries are ignored",
        handler: async (req, res) =>
          res.ok(
            await P().handleWebhook(
              req.params.provider,
              req.rawBody ?? JSON.stringify(req.body),
              String(req.headers["x-signature"] ?? ""),
            ),
          ),
      },
    ],
  });
}
