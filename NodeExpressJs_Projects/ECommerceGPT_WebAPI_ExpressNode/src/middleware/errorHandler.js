/** Error-handling middleware: ONE place that turns any thrown value into the JSON error envelope; unexpected errors are logged and never leak internals. */
import multer from "multer";
import { AppError, NotFoundError } from "../errors/AppError.js";
import { logger } from "../config/logger.js";
import { config } from "../config/environment.js";

export const notFound = (req, _res, next) =>
  next(
    new NotFoundError(
      `Route ${req.method} ${req.originalUrl.split("?")[0]} not found`,
    ),
  );
export function errorHandler(err, req, res, _next) {
  let e = err;
  if (err instanceof multer.MulterError)
    e = new AppError(
      400,
      "UPLOAD_ERROR",
      err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message,
    );
  else if (err?.type === "entity.parse.failed")
    e = new AppError(400, "INVALID_JSON", "Request body is not valid JSON");
  else if (err?.type === "entity.too.large")
    e = new AppError(413, "PAYLOAD_TOO_LARGE", "Request body too large");
  else if (err?.name === "SequelizeUniqueConstraintError")
    e = new AppError(
      409,
      "CONFLICT",
      "A record with the same unique value already exists",
      err.errors?.map((x) => ({ field: x.path, message: x.message })),
    );
  else if (err?.name === "SequelizeOptimisticLockError")
    e = new AppError(
      409,
      "CONCURRENT_UPDATE",
      "The record was changed by someone else, please retry",
    );
  else if (err?.name === "SequelizeForeignKeyConstraintError")
    e = new AppError(
      409,
      "CONFLICT",
      "The record is referenced by other data or references something that does not exist",
    );
  const operational = e instanceof AppError;
  const status = operational
    ? e.status
    : e?.status && e.status < 600
      ? e.status
      : 500;
  if (!operational && status >= 500)
    logger.error(`Unhandled error: ${err?.message}`, {
      sql: err?.parent?.sqlMessage ?? err?.original?.sqlMessage,
      stack: err?.stack,
      method: req.method,
      url: req.originalUrl,
    });
  else
    logger.warn(
      `${req.method} ${req.originalUrl.split("?")[0]} -> ${status} ${e.code ?? ""} ${e.message}`,
    );
  if (res.headersSent) return res.destroy();
  res.status(status).json({
    success: false,
    error: {
      code: operational ? e.code : "INTERNAL_ERROR",
      message:
        operational || status < 500 ? e.message : "Internal server error",
      ...(e.details ? { details: e.details } : {}),
      ...(!config.isProd && !operational && err?.stack
        ? { stack: err.stack.split("\n").slice(0, 6) }
        : {}),
    },
    requestId: req.id,
  });
}
