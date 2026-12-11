import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { crudRoutes } from "../../core/crudRoutes.js";
import { id, idParams, pageQuery, boolQ } from "../../validators/common.js";
const I = () => container.resolve("inventoryService");
const W = () => container.resolve("warehouseService");
const warehouseBody = z.object({
  code: z.string().trim().toUpperCase().min(2).max(20),
  name: z.string().trim().min(2).max(120),
  line1: z.string().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  country: z.string().max(60).optional(),
  postalCode: z.string().max(12).optional(),
  isActive: z.boolean().optional(),
  priority: z.number().int().min(1).max(99).optional(),
});
const stockQuery = z.object({
  ...pageQuery,
  productId: z.coerce.number().int().optional(),
  variantId: z.coerce.number().int().optional(),
  warehouseId: z.coerce.number().int().optional(),
  lowOnly: boolQ,
});

export function inventoryRoutes() {
  return defineRoutes({
    tag: "Inventory",
    routes: [
      ...crudRoutes({
        path: "/warehouses",
        name: "warehouse",
        getService: W,
        permission: "warehouse:write",
        readPermission: "inventory:read",
        create: warehouseBody,
        query: { isActive: boolQ },
      }),
      {
        method: "get",
        path: "/inventory/stocks",
        permission: "inventory:read",
        query: stockQuery,
        summary:
          "Stock levels per variant and warehouse (sellers see their own products)",
        handler: async (req, res) => {
          const r = await I().listStocks(req.query, req.user);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/inventory/low-stock",
        permission: "inventory:read",
        summary: "Low-stock alerts (available <= reorder level)",
        handler: async (_req, res) => {
          const r = await I().lowStock();
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/inventory/report",
        permission: "inventory:read",
        summary: "Inventory summary report",
        handler: async (_req, res) => res.ok(await I().report()),
      },
      {
        method: "get",
        path: "/inventory/availability",
        auth: "public",
        query: z.object({ variantIds: z.string().regex(/^\d+(,\d+)*$/) }),
        summary: "Public availability for variant ids (comma separated)",
        handler: async (req, res) => {
          const ids = req.query.variantIds.split(",").map(Number).slice(0, 100);
          const m = await I().availabilityByVariant(ids);
          res.ok(
            ids.map((v) => ({
              variantId: v,
              available: m.get(v) ?? 0,
              inStock: (m.get(v) ?? 0) > 0,
            })),
          );
        },
      },
      {
        method: "get",
        path: "/inventory/movements",
        permission: "inventory:read",
        query: z.object({
          ...pageQuery,
          variantId: z.coerce.number().int().optional(),
          warehouseId: z.coerce.number().int().optional(),
          type: z
            .enum([
              "receipt",
              "adjustment",
              "reservation",
              "release",
              "sale",
              "return",
              "transfer_in",
              "transfer_out",
            ])
            .optional(),
          referenceId: z.string().max(60).optional(),
          from: z.string().optional(),
          to: z.string().optional(),
        }),
        summary: "Stock movement history (ledger)",
        handler: async (req, res) => {
          const r = await I().movements(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/inventory/receive",
        permission: "inventory:write",
        body: z.object({
          variantId: id,
          productId: id,
          warehouseId: id,
          quantity: z.number().int().min(1).max(1_000_000),
          note: z.string().max(300).optional(),
          reference: z.string().max(60).optional(),
        }),
        status: 201,
        summary: "Receive stock into a warehouse",
        handler: async (req, res) =>
          res.created(await I().receive({ ...req.body, actor: req.user })),
      },
      {
        method: "post",
        path: "/inventory/stocks/:id/adjust",
        permission: "inventory:write",
        params: idParams,
        body: z
          .object({
            delta: z.number().int().optional(),
            setTo: z.number().int().min(0).optional(),
            reason: z.string().trim().min(3).max(300),
          })
          .refine(
            (b) => (b.delta === undefined) !== (b.setTo === undefined),
            "Provide exactly one of delta or setTo",
          ),
        summary: "Adjust stock (damage, recount ...) with a mandatory reason",
        handler: async (req, res) =>
          res.ok(
            await I().adjust({
              stockId: req.params.id,
              ...req.body,
              actor: req.user,
            }),
          ),
      },
      {
        method: "patch",
        path: "/inventory/stocks/:id/reorder-level",
        permission: "inventory:write",
        params: idParams,
        body: z.object({ reorderLevel: z.number().int().min(0).max(100000) }),
        summary: "Set the low-stock threshold",
        handler: async (req, res) =>
          res.ok(
            await I().setReorderLevel(req.params.id, req.body.reorderLevel),
          ),
      },
      {
        method: "post",
        path: "/inventory/transfer",
        permission: "inventory:write",
        body: z.object({
          variantId: id,
          fromWarehouseId: id,
          toWarehouseId: id,
          quantity: z.number().int().min(1),
        }),
        summary: "Transfer stock between warehouses",
        handler: async (req, res) =>
          res.ok(await I().transfer({ ...req.body, actor: req.user })),
      },
    ],
  });
}
