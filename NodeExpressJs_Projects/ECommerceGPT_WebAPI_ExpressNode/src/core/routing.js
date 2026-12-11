/**
 * Route DSL. One declaration gives: the Express route (with route CHAINING: several methods on a common path), the auth middleware,
 * zod validation, async error forwarding AND the OpenAPI/Swagger operation. The OpenAPI document is therefore always in sync with the code.
 */
import express from "express";
import { z } from "zod";
import {
  authenticate,
  optionalAuth,
  authorize,
  requirePermission,
  apiKey,
} from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const registry = []; // every declared operation (used by Swagger and the Postman generator)

const authChain = (r) => {
  const a = r.auth ?? "user";
  if (a === "public") return [];
  if (a === "optional") return [asyncHandler(optionalAuth)];
  if (a === "apiKey") return [apiKey];
  const chain = [asyncHandler(authenticate)];
  if (r.roles) chain.push(authorize(...r.roles));
  if (r.permission) chain.push(requirePermission(...[].concat(r.permission)));
  return chain;
};

/** @param {{tag:string, prefix:string, router?:import('express').Router, routes:object[]}} def */
export function defineRoutes({
  tag,
  prefix = "",
  router = express.Router(),
  routes,
}) {
  const byPath = new Map();
  for (const r of routes) {
    const full = (prefix + r.path).replace(/\/$/, "") || "/";
    if (!byPath.has(full)) byPath.set(full, []);
    byPath.get(full).push({ ...r, path: full });
  }
  for (const [path, ops] of byPath) {
    const chain = router.route(path); // route chaining: router.route('/x').get(..).put(..).delete(..)
    for (const r of ops) {
      const schemas = {};
      if (r.params) schemas.params = r.params;
      if (r.query) schemas.query = r.query;
      if (r.body) schemas.body = r.body;
      const mws = [
        ...authChain(r),
        ...(r.middleware ?? []),
        ...(Object.keys(schemas).length ? [validate(schemas)] : []),
      ];
      chain[r.method](...mws, asyncHandler(r.handler));
      registry.push({ tag, ...r, method: r.method, path });
    }
  }
  return router;
}

// ----------------------------------------------------------------------------------------------- OpenAPI
const toSchema = (s) => {
  try {
    const j = z.toJSONSchema(s, {
      io: "input",
      unrepresentable: "any",
      target: "draft-7",
    });
    delete j.$schema;
    return j;
  } catch {
    return { type: "object" };
  }
};
const pathParams = (p) => [...p.matchAll(/:(\w+)/g)].map((m) => m[1]);
export const openApiPath = (p) => p.replace(/:(\w+)/g, "{$1}");

export function buildOpenApi({ title, version, serverUrl, description }) {
  const paths = {};
  for (const r of registry) {
    const p = openApiPath(r.path);
    paths[p] ??= {};
    const parameters = [];
    for (const name of pathParams(r.path))
      parameters.push({
        name,
        in: "path",
        required: true,
        schema: {
          type:
            r.params?.shape?.[name] &&
            toSchema(r.params.shape[name]).type === "string"
              ? "string"
              : "integer",
        },
      });
    if (r.query?.shape)
      for (const [name, sch] of Object.entries(r.query.shape))
        parameters.push({
          name,
          in: "query",
          required: !sch.isOptional?.(),
          schema: toSchema(sch),
        });
    for (const h of r.headers ?? [])
      parameters.push({
        name: h,
        in: "header",
        required: false,
        schema: { type: "string" },
      });
    const secured = !["public", "apiKey"].includes(r.auth ?? "user");
    paths[p][r.method] = {
      tags: [r.tag],
      summary: r.summary ?? `${r.method.toUpperCase()} ${p}`,
      description:
        [
          r.description,
          r.roles && `Roles: ${r.roles.join(", ")}`,
          r.permission && `Permission: ${[].concat(r.permission).join(" | ")}`,
          r.auth === "optional" && "Token optional (guests allowed)",
          r.auth === "apiKey" && "Requires X-API-Key",
        ]
          .filter(Boolean)
          .join("\n\n") || undefined,
      operationId: `${r.tag}_${r.method}_${p}`.replace(/[^\w]+/g, "_"),
      ...(parameters.length ? { parameters } : {}),
      ...(r.body
        ? {
            requestBody: {
              required: true,
              content: { "application/json": { schema: toSchema(r.body) } },
            },
          }
        : r.upload
          ? {
              requestBody: {
                content: {
                  "multipart/form-data": {
                    schema: {
                      type: "object",
                      properties: {
                        [r.upload]: {
                          type: "array",
                          items: { type: "string", format: "binary" },
                        },
                      },
                    },
                  },
                },
              },
            }
          : {}),
      ...(secured
        ? { security: [{ bearerAuth: [] }] }
        : r.auth === "apiKey"
          ? { security: [{ apiKey: [] }] }
          : r.auth === "optional"
            ? { security: [{}, { bearerAuth: [] }] }
            : {}),
      responses: {
        [r.status ?? 200]: {
          description: "Success (envelope { success, data, meta?, requestId })",
        },
        400: { description: "Validation error" },
        ...(secured
          ? {
              401: { description: "Unauthenticated" },
              403: { description: "Forbidden" },
            }
          : {}),
        404: { description: "Not found" },
      },
    };
  }
  for (const p of Object.keys(paths))
    if (p.startsWith("/v2/"))
      paths[p].servers = [{ url: serverUrl.replace(/\/v1$/, "") }]; // other API version lives next to /api/v1
  return {
    openapi: "3.0.3",
    info: { title, version, description },
    servers: [{ url: serverUrl }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        apiKey: { type: "apiKey", in: "header", name: "X-API-Key" },
      },
    },
    paths,
  };
}
