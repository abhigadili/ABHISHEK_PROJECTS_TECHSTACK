import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import * as v from "./products.validator.js";
import { uploadImages } from "../../middleware/upload.js";
import { BadRequestError } from "../../errors/AppError.js";

const P = () => container.resolve("productService");
export function productRoutes() {
  return defineRoutes({
    tag: "Products",
    routes: [
      {
        method: "get",
        path: "/products",
        auth: "optional",
        query: v.listQuery,
        summary:
          "Search / filter / sort / paginate products (anonymous traffic is cached in Redis). Sort: newest, price_asc, price_desc, rating, popularity, name",
        handler: async (req, res) => {
          const r = await P().list(req.query, req.user);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "post",
        path: "/products",
        permission: "product:write",
        roles: ["admin", "manager", "seller"],
        body: v.createBody,
        status: 201,
        summary:
          "Create a product with variants, images and specifications (sellers: draft until approved)",
        handler: async (req, res) => {
          const p = await P().create(req.body, req.user);
          res.created(p, `/api/v1/products/${p.id}`);
        },
      },
      {
        method: "get",
        path: "/products/featured",
        auth: "public",
        query: v.limitQuery,
        summary: "Featured products",
        handler: async (req, res) =>
          res.ok(await P().featured(req.query.limit)),
      },
      {
        method: "get",
        path: "/products/trending",
        auth: "public",
        query: v.limitQuery,
        summary: "Trending products (sales and views)",
        handler: async (req, res) =>
          res.ok(await P().trending(req.query.limit)),
      },
      {
        method: "get",
        path: "/products/new-arrivals",
        auth: "public",
        query: v.limitQuery,
        summary: "Newest products",
        handler: async (req, res) =>
          res.ok(await P().newArrivals(req.query.limit)),
      },
      {
        method: "get",
        path: "/products/lookup/:code",
        permission: "inventory:read",
        params: v.codeParams,
        summary: "Find a variant by SKU or barcode",
        handler: async (req, res) =>
          res.ok(await P().lookupCode(req.params.code)),
      },
      {
        method: "get",
        path: "/products/:id",
        auth: "optional",
        summary:
          "Product detail by numeric id or slug: variants with live availability, images, specifications",
        handler: async (req, res) =>
          res.ok(await P().get(req.params.id, req.user)),
      },
      {
        method: "put",
        path: "/products/:id",
        permission: "product:write",
        roles: ["admin", "manager", "seller"],
        params: v.idParams,
        body: v.updateBody,
        summary: "Update a product (owner or staff)",
        handler: async (req, res) =>
          res.ok(await P().update(req.params.id, req.body, req.user)),
      },
      {
        method: "delete",
        path: "/products/:id",
        permission: "product:write",
        roles: ["admin", "manager", "seller"],
        params: v.idParams,
        status: 204,
        summary: "Soft-delete a product",
        handler: async (req, res) => {
          await P().remove(req.params.id, req.user);
          res.noContent();
        },
      },
      {
        method: "patch",
        path: "/products/:id/status",
        permission: "product:write",
        params: v.idParams,
        body: v.statusBody,
        summary: "Publish / archive",
        handler: async (req, res) =>
          res.ok(await P().setStatus(req.params.id, req.body.status, req.user)),
      },
      {
        method: "get",
        path: "/products/:id/related",
        auth: "public",
        params: v.idParams,
        query: v.limitQuery,
        summary: "Related products (same category / brand)",
        handler: async (req, res) =>
          res.ok(await P().related(req.params.id, req.query.limit)),
      },
      {
        method: "post",
        path: "/products/:id/variants",
        permission: "product:write",
        params: v.idParams,
        body: v.variantBody,
        status: 201,
        summary: "Add a variant (size / colour / SKU / barcode)",
        handler: async (req, res) =>
          res.created(await P().addVariant(req.params.id, req.body, req.user)),
      },
      {
        method: "put",
        path: "/products/:id/variants/:variantId",
        permission: "product:write",
        params: v.variantParams,
        body: v.variantPatch,
        summary: "Update a variant",
        handler: async (req, res) =>
          res.ok(
            await P().updateVariant(
              req.params.id,
              req.params.variantId,
              req.body,
              req.user,
            ),
          ),
      },
      {
        method: "delete",
        path: "/products/:id/variants/:variantId",
        permission: "product:write",
        params: v.variantParams,
        status: 204,
        summary: "Deactivate a variant",
        handler: async (req, res) => {
          await P().removeVariant(
            req.params.id,
            req.params.variantId,
            req.user,
          );
          res.noContent();
        },
      },
      {
        method: "post",
        path: "/products/:id/images",
        permission: "product:write",
        params: v.idParams,
        middleware: [uploadImages("images", 8, 5)],
        upload: "images",
        status: 201,
        summary: "Upload gallery images (multipart, up to 8 x 5 MB)",
        handler: async (req, res) => {
          if (!req.files?.length)
            throw new BadRequestError(
              'Attach at least one image in the "images" field',
            );
          res.created(await P().addImages(req.params.id, req.files, req.user));
        },
      },
      {
        method: "patch",
        path: "/products/:id/images/:imageId/primary",
        permission: "product:write",
        params: v.imageParams,
        status: 204,
        summary: "Make an image the primary one",
        handler: async (req, res) => {
          await P().setPrimaryImage(
            req.params.id,
            req.params.imageId,
            req.user,
          );
          res.noContent();
        },
      },
      {
        method: "delete",
        path: "/products/:id/images/:imageId",
        permission: "product:write",
        params: v.imageParams,
        status: 204,
        summary: "Delete an image",
        handler: async (req, res) => {
          await P().removeImage(req.params.id, req.params.imageId, req.user);
          res.noContent();
        },
      },
    ],
  });
}
