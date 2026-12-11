import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { crudRoutes } from "../../core/crudRoutes.js";
import { idParams, pageQuery, boolQ, money } from "../../validators/common.js";
import { SHIPMENT_STATUS } from "../../constants/index.js";
const SH = () => container.resolve("shippingService");
const partnerBody = z.object({
  code: z.string().trim().toUpperCase().min(2).max(30),
  name: z.string().trim().min(2).max(100),
  baseFee: money,
  perKgFee: money,
  expressMultiplier: z.coerce.number().min(1).max(5).optional(),
  etaDaysStandard: z.number().int().min(1).max(30).optional(),
  etaDaysExpress: z.number().int().min(1).max(15).optional(),
  supportsCod: z.boolean().optional(),
  isActive: z.boolean().optional(),
  trackingUrlTemplate: z.string().max(300).optional(),
  serviceableStates: z.array(z.string()).nullable().optional(),
});
const status = z.enum(Object.values(SHIPMENT_STATUS));

export function shippingRoutes() {
  return defineRoutes({
    tag: "Shipping",
    routes: [
      {
        method: "post",
        path: "/shipping/rates",
        auth: "public",
        body: z.object({
          weightKg: z.number().min(0.01).max(500).default(0.5),
          state: z.string().max(80).optional(),
          orderValue: money.default(0),
          cod: z.boolean().default(false),
        }),
        summary:
          "Shipping fee options per delivery partner and method (free shipping above the configured order value)",
        handler: async (req, res) => res.ok(await SH().rates(req.body)),
      },
      {
        method: "get",
        path: "/shipping/track/:trackingNumber",
        auth: "public",
        summary: "Public tracking timeline",
        handler: async (req, res) =>
          res.ok(await SH().track(req.params.trackingNumber)),
      },
      {
        method: "get",
        path: "/shipping/shipments",
        permission: "shipping:read:any",
        query: z.object({
          ...pageQuery,
          status: status.optional(),
          type: z.enum(["forward", "return"]).optional(),
          partnerId: z.coerce.number().int().optional(),
          q: z.string().max(60).optional(),
        }),
        summary: "Search shipments (staff)",
        handler: async (req, res) => {
          const r = await SH().search(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/shipping/shipments/order/:id",
        params: idParams,
        summary:
          "Shipments (with tracking events) of an order (owner or staff)",
        handler: async (req, res) =>
          res.ok(await SH().forOrder(req.params.id, req.user)),
      },
      {
        method: "get",
        path: "/shipping/shipments/:id",
        params: idParams,
        summary: "Shipment with tracking events",
        handler: async (req, res) =>
          res.ok(await SH().get(req.params.id, { user: req.user })),
      },
      {
        method: "patch",
        path: "/shipping/shipments/:id/status",
        permission: "shipping:write",
        params: idParams,
        body: z.object({
          status,
          location: z.string().max(120).optional(),
          description: z.string().max(300).optional(),
        }),
        summary: "Update shipment status (validated state machine)",
        handler: async (req, res) =>
          res.ok(
            await SH().updateStatus(req.params.id, req.body.status, {
              ...req.body,
              actor: req.user,
            }),
          ),
      },
      {
        method: "post",
        path: "/shipping/shipments/:id/advance",
        permission: "shipping:write",
        params: idParams,
        summary: "Move a shipment to its next lifecycle state (demo helper)",
        handler: async (req, res) =>
          res.ok(await SH().advance(req.params.id, req.user)),
      },
      {
        method: "post",
        path: "/shipping/webhooks/delivery",
        auth: "apiKey",
        body: z.object({
          trackingNumber: z.string().min(5).max(60),
          status,
          location: z.string().max(120).optional(),
          description: z.string().max(300).optional(),
        }),
        summary: "Delivery-partner callback (X-API-Key)",
        handler: async (req, res) =>
          res.ok(await SH().partnerWebhook(req.body)),
      },
      ...crudRoutes({
        path: "/shipping/partners",
        name: "delivery partner",
        getService: SH,
        permission: "shipping:write",
        readPermission: "shipping:read:any",
        create: partnerBody,
        query: {},
      }),
    ],
  });
}
