import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { id, idParams, pageQuery } from "../../validators/common.js";
const S = () => container.resolve("sellerService");
const profile = z.object({
  businessName: z.string().trim().min(2).max(160),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Invalid GSTIN")
    .optional(),
  pan: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Invalid PAN")
    .optional(),
  state: z.string().trim().min(2).max(80),
  city: z.string().max(80).optional(),
  description: z.string().max(2000).optional(),
});
export function sellerRoutes() {
  return defineRoutes({
    tag: "Sellers",
    prefix: "/sellers",
    routes: [
      {
        method: "post",
        path: "/apply",
        body: profile,
        status: 201,
        summary: "Apply to become a seller",
        handler: async (req, res) =>
          res.created(await S().apply(req.user, req.body)),
      },
      {
        method: "get",
        path: "/me",
        summary: "My seller profile and approval status",
        handler: async (req, res) => res.ok(await S().mine(req.user)),
      },
      {
        method: "patch",
        path: "/me",
        body: profile.partial(),
        summary: "Update my seller profile",
        handler: async (req, res) =>
          res.ok(await S().updateMine(req.user, req.body)),
      },
      {
        method: "get",
        path: "/me/dashboard",
        roles: ["seller"],
        summary: "Seller dashboard (orders, products, earnings)",
        handler: async (req, res) => res.ok(await S().dashboard(req.user)),
      },
      {
        method: "get",
        path: "/",
        permission: "seller:approve",
        query: z.object({
          ...pageQuery,
          status: z
            .enum(["pending", "approved", "rejected", "suspended"])
            .optional(),
          q: z.string().max(60).optional(),
        }),
        summary: "Seller applications and sellers",
        handler: async (req, res) => {
          const r = await S().list(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/:id",
        permission: "seller:approve",
        params: idParams,
        summary: "Seller detail",
        handler: async (req, res) => res.ok(await S().get(req.params.id)),
      },
      {
        method: "post",
        path: "/:id/decision",
        permission: "seller:approve",
        params: idParams,
        body: z.object({
          decision: z.enum(["approve", "reject", "suspend", "reinstate"]),
          reason: z.string().max(300).optional(),
          commissionPct: z.number().min(0).max(50).optional(),
        }),
        summary:
          "Approve / reject / suspend / reinstate (grants or revokes the seller role; the seller must log in again)",
        handler: async (req, res) =>
          res.ok(await S().decide(req.params.id, req.body, req.user)),
      },
    ],
  });
}
