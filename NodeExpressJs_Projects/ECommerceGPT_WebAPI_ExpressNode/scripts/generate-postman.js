/** Generates a Postman v2.1 collection from the route registry (same source as Swagger), so it never drifts from the code. Output: docs/postman/ECommerceGPT_API.postman_collection.json */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { registry } from "../src/core/routing.js";
import { v1Router, v2Router } from "../src/routes/index.js";

v1Router();
v2Router(); // building the routers fills the registry (handlers are lazy, nothing is started)
const example = (s) => {
  try {
    return sampleOf(
      z.toJSONSchema(s, {
        io: "input",
        unrepresentable: "any",
        target: "draft-7",
      }),
    );
  } catch {
    return {};
  }
};
function sampleOf(j) {
  if (!j) return null;
  if (j.default !== undefined) return j.default;
  if (j.enum) return j.enum[0];
  if (j.anyOf)
    return sampleOf(j.anyOf.find((x) => x.type !== "null") ?? j.anyOf[0]);
  switch (j.type) {
    case "object":
      return Object.fromEntries(
        Object.entries(j.properties ?? {})
          .filter(([k]) => (j.required ?? []).includes(k))
          .map(([k, v]) => [k, sampleOf(v)]),
      );
    case "array":
      return j.minItems ? [sampleOf(j.items)] : [];
    case "integer":
    case "number":
      return j.minimum ?? 1;
    case "boolean":
      return true;
    case "string":
      return j.format === "email"
        ? "user@example.com"
        : j.format === "uri"
          ? "https://example.com"
          : j.minLength > 8
            ? "x".repeat(j.minLength)
            : "string";
    default:
      return null;
  }
}
const folders = new Map();
for (const r of registry) {
  const url =
    (r.path.startsWith("/v2/") ? "{{baseApi}}" : "{{baseUrl}}") +
    r.path.replace(/:(\w+)/g, "{{$1}}");
  const secured = !["public", "apiKey"].includes(r.auth ?? "user");
  const query = r.query?.shape
    ? Object.entries(r.query.shape)
        .filter(([, s]) => !s.isOptional?.())
        .map(([key]) => ({ key, value: "" }))
    : [];
  const item = {
    name: `${r.method.toUpperCase()} ${r.path}`,
    request: {
      method: r.method.toUpperCase(),
      description: [
        r.summary,
        r.roles && `Roles: ${r.roles.join(", ")}`,
        r.permission && `Permission: ${[].concat(r.permission).join(" | ")}`,
      ]
        .filter(Boolean)
        .join("\n"),
      header: [
        ...(r.body ? [{ key: "Content-Type", value: "application/json" }] : []),
        ...(r.headers ?? []).map((h) => ({
          key: h,
          value: h === "Idempotency-Key" ? "{{$guid}}" : "",
          disabled: h !== "Idempotency-Key",
        })),
        ...(r.auth === "apiKey"
          ? [{ key: "X-API-Key", value: "{{apiKey}}" }]
          : []),
      ],
      url: {
        raw: url,
        host: [url.split("/")[0]],
        path: url.split("/").slice(1),
        query,
      },
      ...(r.body
        ? {
            body: {
              mode: "raw",
              raw: JSON.stringify(example(r.body), null, 2),
              options: { raw: { language: "json" } },
            },
          }
        : {}),
      ...(secured
        ? {
            auth: {
              type: "bearer",
              bearer: [
                { key: "token", value: "{{accessToken}}", type: "string" },
              ],
            },
          }
        : { auth: { type: "noauth" } }),
    },
  };
  if (r.path === "/auth/login")
    item.event = [
      {
        listen: "test",
        script: {
          type: "text/javascript",
          exec: [
            "const j = pm.response.json(); if (j.data && j.data.accessToken) { pm.collectionVariables.set('accessToken', j.data.accessToken); pm.collectionVariables.set('refreshToken', j.data.refreshToken); }",
          ],
        },
      },
    ];
  if (!folders.has(r.tag)) folders.set(r.tag, []);
  folders.get(r.tag).push(item);
}
const collection = {
  info: {
    name: "ECommerce GPT API",
    schema:
      "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    description: `Generated from the route registry (${registry.length} operations). Run "Auth / POST /auth/login" first: the test script stores the access token.`,
  },
  auth: {
    type: "bearer",
    bearer: [{ key: "token", value: "{{accessToken}}", type: "string" }],
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:24080/api/v1" },
    { key: "baseApi", value: "http://localhost:24080/api" },
    { key: "accessToken", value: "" },
    { key: "refreshToken", value: "" },
    { key: "apiKey", value: "" },
    { key: "id", value: "1" },
  ],
  item: [...folders].map(([name, item]) => ({ name, item })),
};
const out = path.resolve(
  "docs/postman/ECommerceGPT_API.postman_collection.json",
);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(collection, null, 2));
console.log(
  `Postman collection written: ${path.relative(process.cwd(), out)} (${registry.length} requests in ${folders.size} folders)`,
);
process.exit(0);
