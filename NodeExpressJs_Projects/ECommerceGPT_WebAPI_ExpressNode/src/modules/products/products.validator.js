import { z } from "zod";
import {
  id,
  idParams,
  pageQuery,
  boolQ,
  money,
  slug,
} from "../../validators/common.js";
import { csv } from "../../utils/pagination.js";

const variantInput = z.object({
  sku: z.string().trim().max(70).optional(),
  barcode: z.string().trim().max(40).optional(),
  name: z.string().trim().min(1).max(160),
  attributes: z.record(z.string(), z.string().max(60)).default({}),
  priceOverride: money.optional(),
  weightKg: z.coerce.number().min(0).max(1000).optional(),
  initialStock: z
    .object({
      warehouseId: id,
      quantity: z.number().int().min(0).max(1_000_000),
    })
    .optional(),
});
const specInput = z.object({
  group: z.string().trim().max(80).default("General"),
  name: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(400),
});
const imageInput = z.object({
  url: z.string().url().max(600),
  alt: z.string().max(200).optional(),
  isPrimary: z.boolean().optional(),
});
export const createBody = z.object({
  name: z.string().trim().min(2).max(220),
  categoryId: id,
  brandId: id.optional().nullable(),
  sku: z.string().trim().max(60).optional(),
  sellerId: id.optional(),
  shortDescription: z.string().max(500).optional(),
  description: z.string().max(20000).optional(),
  basePrice: money,
  compareAtPrice: money.optional().nullable(),
  taxRate: z.coerce.number().min(0).max(40).optional(),
  hsnCode: z.string().max(12).optional(),
  weightKg: z.coerce.number().min(0).max(1000).optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
  isFeatured: z.boolean().optional(),
  tags: z.array(z.string().max(40)).max(20).default([]),
  metaTitle: z.string().max(160).optional(),
  metaDescription: z.string().max(300).optional(),
  variants: z.array(variantInput).max(100).optional(),
  images: z.array(imageInput).max(12).optional(),
  specifications: z.array(specInput).max(60).optional(),
});
export const updateBody = createBody
  .omit({ variants: true, images: true, sku: true })
  .partial()
  .extend({
    slug: slug.optional(),
    specifications: z.array(specInput).max(60).optional(),
  });
export const listQuery = z.object({
  ...pageQuery,
  q: z.string().max(100).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  categorySlug: z.string().max(190).optional(),
  brandId: z
    .string()
    .optional()
    .transform(csv)
    .pipe(z.array(z.coerce.number().int()))
    .optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  inStock: boolQ,
  featured: boolQ,
  tag: z.string().max(40).optional(),
  sort: z
    .enum([
      "newest",
      "oldest",
      "price_asc",
      "price_desc",
      "rating",
      "popularity",
      "name",
    ])
    .optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
  sellerId: z.coerce.number().int().optional(),
  mine: boolQ,
});
export const statusBody = z.object({
  status: z.enum(["draft", "active", "archived"]),
});
export const variantBody = variantInput;
export const variantPatch = z.object({
  name: z.string().max(160).optional(),
  barcode: z.string().max(40).optional(),
  attributes: z.record(z.string(), z.string()).optional(),
  priceOverride: money.optional().nullable(),
  isActive: z.boolean().optional(),
  weightKg: z.coerce.number().optional(),
});
export const variantParams = z.object({ id, variantId: id });
export const imageParams = z.object({ id, imageId: id });
export const limitQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(8),
});
export const codeParams = z.object({ code: z.string().min(2).max(70) });
export { idParams };
