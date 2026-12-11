import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import {
  idParams,
  pageQuery,
  boolQ,
  slug,
  id,
} from "../../validators/common.js";
import { uploadImage } from "../../middleware/upload.js";
import { BadRequestError } from "../../errors/AppError.js";

const catBody = z.object({
  parentId: id.nullable().optional(),
  name: z.string().trim().min(2).max(120),
  slug: slug.optional(),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().max(500).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  defaultHsn: z.string().max(12).optional(),
  metaTitle: z.string().max(160).optional(),
  metaDescription: z.string().max(300).optional(),
});
const brandBody = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slug.optional(),
  description: z.string().max(2000).optional(),
  logoUrl: z.string().url().max(500).optional(),
  isActive: z.boolean().optional(),
});
const cats = () => container.resolve("categoryService");
const brands = () => container.resolve("brandService");

export function categoryRoutes() {
  return defineRoutes({
    tag: "Categories",
    routes: [
      {
        method: "get",
        path: "/categories/tree",
        auth: "public",
        query: z.object({ includeInactive: boolQ }),
        summary: "Nested category tree (cached)",
        handler: async (req, res) =>
          res.ok(
            await cats().tree({ includeInactive: !!req.query.includeInactive }),
            undefined,
          ),
      },
      {
        method: "get",
        path: "/categories",
        auth: "public",
        query: z.object({
          ...pageQuery,
          q: z.string().optional(),
          parentId: z.coerce.number().int().min(0).optional(),
          isActive: boolQ,
        }),
        summary: "List categories (flat, filterable)",
        handler: async (req, res) => {
          const r = await cats().list(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/categories",
        permission: "category:write",
        body: catBody,
        status: 201,
        summary: "Create a category (slug auto-generated)",
        handler: async (req, res) => res.created(await cats().create(req.body)),
      },
      {
        method: "get",
        path: "/categories/slug/:slug",
        auth: "public",
        summary: "Category by SEO slug (breadcrumb + children)",
        handler: async (req, res) =>
          res.ok(await cats().bySlug(req.params.slug)),
      },
      {
        method: "get",
        path: "/categories/:id",
        auth: "public",
        params: idParams,
        summary: "Category with breadcrumb and children",
        handler: async (req, res) => res.ok(await cats().get(req.params.id)),
      },
      {
        method: "put",
        path: "/categories/:id",
        permission: "category:write",
        params: idParams,
        body: catBody.partial(),
        summary: "Update / move a category",
        handler: async (req, res) =>
          res.ok(await cats().update(req.params.id, req.body)),
      },
      {
        method: "delete",
        path: "/categories/:id",
        permission: "category:write",
        params: idParams,
        status: 204,
        summary: "Delete an empty category",
        handler: async (req, res) => {
          await cats().remove(req.params.id);
          res.noContent();
        },
      },
      {
        method: "patch",
        path: "/categories/:id/active",
        permission: "category:write",
        params: idParams,
        body: z.object({ isActive: z.boolean() }),
        summary: "Activate / deactivate (deactivation cascades to children)",
        handler: async (req, res) =>
          res.ok(await cats().setActive(req.params.id, req.body.isActive)),
      },
      {
        method: "get",
        path: "/categories/:id/brands",
        auth: "public",
        params: idParams,
        summary: "Brands mapped to a category",
        handler: async (req, res) =>
          res.ok(await cats().brandsOf(req.params.id)),
      },
      {
        method: "put",
        path: "/categories/:id/brands",
        permission: "category:write",
        params: idParams,
        body: z.object({ brandIds: z.array(id).max(200) }),
        summary: "Replace the category-brand mapping",
        handler: async (req, res) =>
          res.ok(await cats().setBrands(req.params.id, req.body.brandIds)),
      },
    ],
  });
}
export function brandRoutes() {
  return defineRoutes({
    tag: "Brands",
    routes: [
      {
        method: "get",
        path: "/brands/all",
        auth: "public",
        summary: "All active brands (cached)",
        handler: async (_req, res) => res.ok(await brands().all()),
      },
      {
        method: "get",
        path: "/brands",
        auth: "public",
        query: z.object({
          ...pageQuery,
          q: z.string().optional(),
          isActive: boolQ,
        }),
        summary: "List brands",
        handler: async (req, res) => {
          const r = await brands().list(req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/brands",
        permission: "brand:write",
        body: brandBody,
        status: 201,
        summary: "Create a brand",
        handler: async (req, res) =>
          res.created(await brands().create(req.body)),
      },
      {
        method: "get",
        path: "/brands/slug/:slug",
        auth: "public",
        summary: "Brand by slug",
        handler: async (req, res) =>
          res.ok(await brands().bySlug(req.params.slug)),
      },
      {
        method: "get",
        path: "/brands/:id",
        auth: "public",
        params: idParams,
        summary: "Brand by id",
        handler: async (req, res) => res.ok(await brands().get(req.params.id)),
      },
      {
        method: "put",
        path: "/brands/:id",
        permission: "brand:write",
        params: idParams,
        body: brandBody.partial(),
        summary: "Update a brand",
        handler: async (req, res) =>
          res.ok(await brands().update(req.params.id, req.body)),
      },
      {
        method: "post",
        path: "/brands/:id/logo",
        permission: "brand:write",
        params: idParams,
        middleware: [uploadImage("image", 2)],
        upload: "image",
        summary: "Upload brand logo",
        handler: async (req, res) => {
          if (!req.file) throw new BadRequestError("image file is required");
          res.ok(await brands().setLogo(req.params.id, req.file));
        },
      },
      {
        method: "delete",
        path: "/brands/:id",
        permission: "brand:write",
        params: idParams,
        status: 204,
        summary: "Delete a brand without products",
        handler: async (req, res) => {
          await brands().remove(req.params.id);
          res.noContent();
        },
      },
    ],
  });
}
