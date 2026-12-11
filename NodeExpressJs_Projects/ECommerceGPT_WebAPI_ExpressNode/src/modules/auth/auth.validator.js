import { z } from "zod";
import { email, phone } from "../../validators/common.js";
export const password = z
  .string()
  .min(8, "At least 8 characters")
  .max(72)
  .regex(/[a-z]/, "Needs a lowercase letter")
  .regex(/[A-Z]/, "Needs an uppercase letter")
  .regex(/\d/, "Needs a digit")
  .regex(/[^A-Za-z0-9]/, "Needs a symbol");
export const registerBody = z.object({
  email,
  password,
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).optional(),
  phone: phone.optional(),
});
export const loginBody = z.object({
  email,
  password: z.string().min(1).max(72),
});
export const refreshBody = z.object({
  refreshToken: z.string().min(20).optional(),
});
export const changePasswordBody = z.object({
  currentPassword: z.string().min(1),
  newPassword: password,
});
export const forgotBody = z.object({ email });
export const resetBody = z.object({
  token: z.string().min(10),
  newPassword: password,
});
export const verifyBody = z.object({ token: z.string().min(10) });
