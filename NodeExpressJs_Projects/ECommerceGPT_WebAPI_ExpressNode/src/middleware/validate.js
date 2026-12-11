/** zod validation + sanitisation (XSS): parsed values replace req.body / req.query / req.params so handlers only ever see validated data. */
import xss from "xss";
import { ValidationError } from "../errors/AppError.js";

const clean = (v) => {
  if (typeof v === "string")
    return xss(v, {
      whiteList: {},
      stripIgnoreTag: true,
      stripIgnoreTagBody: ["script", "style"],
    }).trim();
  if (Array.isArray(v)) return v.map(clean);
  if (
    v &&
    typeof v === "object" &&
    Object.getPrototypeOf(v) === Object.prototype
  )
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
  return v;
};
const SKIP_SANITIZE = new Set([
  "password",
  "currentPassword",
  "newPassword",
  "passwordConfirm",
]); // never alter secrets
const sanitizeBody = (b) =>
  b && typeof b === "object" && !Array.isArray(b)
    ? Object.fromEntries(
        Object.entries(b).map(([k, v]) => [
          k,
          SKIP_SANITIZE.has(k) ? v : clean(v),
        ]),
      )
    : clean(b);

export const validate = (schemas) => (req, _res, next) => {
  const issues = [];
  for (const part of ["params", "query", "body"]) {
    if (!schemas[part]) continue;
    const input =
      part === "body" ? sanitizeBody(req.body ?? {}) : clean(req[part]);
    const r = schemas[part].safeParse(input);
    if (!r.success)
      issues.push(
        ...r.error.issues.map((i) => ({
          in: part,
          field: i.path.join("."),
          message: i.message,
        })),
      );
    else
      Object.defineProperty(req, part, {
        value: r.data,
        writable: true,
        configurable: true,
        enumerable: true,
      }); // Express 5: req.query is a getter
  }
  if (issues.length) throw new ValidationError(issues);
  next();
};
