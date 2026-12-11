import { z } from "zod";
import { id, addressInput, pageQuery, money } from "../../validators/common.js";
import { PAYMENT_METHODS, ORDER_STATUS } from "../../constants/index.js";
export const checkoutBody = z
  .object({
    shippingAddressId: id.optional(),
    shippingAddress: addressInput.optional(),
    paymentMethod: z.enum(PAYMENT_METHODS),
    paymentToken: z.string().max(120).optional(),
    shippingMethod: z.enum(["standard", "express"]).default("standard"),
    couponCode: z.string().trim().max(40).optional(),
    notes: z.string().max(300).optional(),
  })
  .refine((b) => b.shippingAddressId || b.shippingAddress, {
    message: "Provide shippingAddressId or shippingAddress",
    path: ["shippingAddress"],
  });
export const orderQuery = z.object({
  ...pageQuery,
  status: z.enum(Object.values(ORDER_STATUS)).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  q: z.string().max(40).optional(),
  minTotal: z.coerce.number().optional(),
  userId: z.coerce.number().int().optional(),
  sort: z.enum(["newest", "oldest", "total_desc"]).optional(),
});
