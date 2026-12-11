import { z } from "zod";
export const id = z.coerce.number().int().positive();
export const idParams = z.object({ id });
export const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};
export const boolQ = z.preprocess(
  (v) =>
    v === undefined || v === "" ? undefined : ["true", "1", true].includes(v),
  z.boolean().optional(),
);
export const money = z.coerce.number().min(0).max(10_000_000);
export const email = z.string().trim().toLowerCase().email().max(190);
export const phone = z
  .string()
  .trim()
  .regex(/^[+]?[0-9 -]{7,18}$/, "Invalid phone number");
export const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Invalid slug")
  .max(180);
export const addressInput = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2).max(120),
  phone: phone.optional(),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.string().trim().max(60).default("India"),
  isDefault: z.boolean().optional(),
});
