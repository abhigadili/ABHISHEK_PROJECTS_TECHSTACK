/** Centralised logging: Winston (JSON) -> console + daily rotating files; secrets are masked; every line carries the request id (AsyncLocalStorage). */
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "node:path";
import { config } from "./environment.js";
import { requestContext } from "../utils/requestContext.js";
import { maskDeep } from "../utils/mask.js";

const withContext = winston.format((info) => {
  const ctx = requestContext.getStore();
  if (ctx) {
    info.requestId ??= ctx.requestId;
    if (ctx.userId) info.userId ??= ctx.userId;
  }
  info.pid = process.pid;
  return info;
});
const masked = winston.format((info) => {
  const { level, message, ...rest } = info;
  return Object.assign(info, maskDeep(rest));
});
const logDir = path.resolve("logs");
const json = winston.format.combine(
  winston.format.timestamp(),
  withContext(),
  masked(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);
const pretty = winston.format.combine(
  winston.format.timestamp({ format: "HH:mm:ss.SSS" }),
  withContext(),
  masked(),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, requestId, ...rest }) => {
    const { pid, userId, stack, ...extra } = rest;
    const meta = Object.keys(extra).length ? " " + JSON.stringify(extra) : "";
    return `${timestamp} ${level}${requestId ? ` [${String(requestId).slice(0, 8)}]` : ""} ${message}${meta}${stack ? "\n" + stack : ""}`;
  }),
);

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (config.isProd ? "info" : "debug"),
  defaultMeta: { service: config.appName },
  transports: [
    new winston.transports.Console({ format: config.isProd ? json : pretty }),
    new DailyRotateFile({
      dirname: logDir,
      filename: "app-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      maxFiles: "14d",
      maxSize: "20m",
      format: json,
    }),
    new DailyRotateFile({
      dirname: logDir,
      filename: "error-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "error",
      maxFiles: "30d",
      format: json,
    }),
  ],
});
/** Stream for morgan: HTTP access logs go through the same pipeline. */
export const httpLogStream = { write: (line) => logger.http(line.trim()) };
