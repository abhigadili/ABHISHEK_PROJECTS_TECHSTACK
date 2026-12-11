import { z } from "zod";
import {
  email,
  phone,
  pageQuery,
  addressInput,
  id,
} from "../../validators/common.js";
import { password } from "../auth/auth.validator.js";
import { ROLES, PERMISSIONS } from "../../constants/index.js";
const role = z.enum(Object.values(ROLES));
export const listQuery = z.object({
  ...pageQuery,
  q: z.string().max(100).optional(),
  status: z.enum(["active", "blocked", "pending"]).optional(),
  role: z.string().max(40).optional(),
});
export const createBody = z.object({
  email,
  password,
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).optional(),
  phone: phone.optional(),
  roles: z.array(role).min(1).default([ROLES.CUSTOMER]),
});
export const profileBody = z
  .object({
    firstName: z.string().trim().min(1).max(80).optional(),
    lastName: z.string().trim().max(80).optional(),
    phone: phone.optional(),
    preferences: z.record(z.string(), z.any()).optional(),
  })
  .strict();
export const statusBody = z.object({ status: z.enum(["active", "blocked"]) });
export const rolesBody = z.object({ roles: z.array(role).min(1) });
export const roleCreateBody = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z_]{3,40}$/),
  description: z.string().max(200).optional(),
  permissions: z.array(z.enum(PERMISSIONS)).default([]),
});
export const rolePermsBody = z.object({
  permissions: z.array(z.enum(PERMISSIONS)),
});
export const roleIdParams = z.object({ roleId: id });
export const addressBody = addressInput;
export const addressPatch = addressInput.partial();
export const addrParams = z.object({ id });
