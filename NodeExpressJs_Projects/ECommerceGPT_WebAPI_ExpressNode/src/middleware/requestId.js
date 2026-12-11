/** Custom middleware #1: request id (honours an inbound X-Request-Id), stored in AsyncLocalStorage and echoed on the response. */
import { randomUUID } from "node:crypto";
import { requestContext } from "../utils/requestContext.js";
export function requestId(req, res, next) {
  const id =
    String(req.headers["x-request-id"] || "")
      .slice(0, 64)
      .replace(/[^\w-]/g, "") || randomUUID();
  req.id = id;
  res.setHeader("X-Request-Id", id);
  requestContext.run({ requestId: id }, next);
}
