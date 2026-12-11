/**
 * Environment configuration (dotenv + process module).
 * `process.env` is the only source; values are validated once at start-up and frozen (Singleton: this module is evaluated once).
 */
import "dotenv/config";
import { z } from "zod";

const bool = (d) =>
  z.preprocess(
    (v) =>
      v === undefined || v === "" ? d : String(v).toLowerCase() === "true",
    z.boolean(),
  );
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  APP_NAME: z.string().default("ECommerceGPT"),
  PORT: z.coerce.number().default(24080),
  PUBLIC_URL: z.string().default("http://localhost:24080"),
  CLUSTER_WORKERS: z.coerce.number().default(0),
  MYSQL_HOST: z.string().default("127.0.0.1"),
  MYSQL_PORT: z.coerce.number().default(3306),
  MYSQL_USER: z.string().min(1),
  MYSQL_PASSWORD: z.string().default(""),
  DB_POOL_MAX: z.coerce.number().default(10),
  REDIS_URL: z.string().default("redis://127.0.0.1:24379"),
  RABBITMQ_URL: z.string().default("amqp://guest:guest@127.0.0.1:24672"),
  KAFKA_BROKERS: z.string().default("127.0.0.1:24092"),
  KAFKA_ENABLED: bool(true),
  RABBITMQ_ENABLED: bool(true),
  REDIS_ENABLED: bool(true),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(7),
  COOKIE_SECURE: bool(false),
  CORS_ORIGINS: z.string().default("http://localhost:3000"),
  INTERNAL_API_KEYS: z.string().default(""),
  WEBHOOK_SECRET: z.string().default("dev-webhook-secret"),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().default(600),
  LOGIN_RATE_LIMIT_PER_MINUTE: z.coerce.number().default(30),
  STORAGE_DRIVER: z.enum(["local", "cloudinary"]).default("local"),
  CLOUDINARY_CLOUD_NAME: z.string().default(""),
  CLOUDINARY_API_KEY: z.string().default(""),
  CLOUDINARY_API_SECRET: z.string().default(""),
  SMTP_HOST: z.string().default(""),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  MAIL_FROM: z.string().default("ECommerceGPT <no-reply@ecommercegpt.local>"),
  RAZORPAY_KEY_ID: z.string().default(""),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  STRIPE_SECRET_KEY: z.string().default(""),
  EXPOSE_DEV_TOKENS: bool(false),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // console is fine here: the logger itself depends on this module
  console.error(
    "Invalid environment configuration:\n" +
      parsed.error.issues
        .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
        .join("\n"),
  );
  process.exit(1);
}
const e = parsed.data;

export const config = Object.freeze({
  env: e.NODE_ENV,
  isProd: e.NODE_ENV === "production",
  appName: e.APP_NAME,
  port: e.PORT,
  publicUrl: e.PUBLIC_URL,
  clusterWorkers: e.CLUSTER_WORKERS,
  db: Object.freeze({
    host: e.MYSQL_HOST,
    port: e.MYSQL_PORT,
    user: e.MYSQL_USER,
    password: e.MYSQL_PASSWORD,
    poolMax: e.DB_POOL_MAX,
    prefix: "ecommerce_gpt_",
    suffix: "_db",
  }),
  redis: Object.freeze({ url: e.REDIS_URL, enabled: e.REDIS_ENABLED }),
  rabbit: Object.freeze({ url: e.RABBITMQ_URL, enabled: e.RABBITMQ_ENABLED }),
  kafka: Object.freeze({
    brokers: e.KAFKA_BROKERS.split(",").map((s) => s.trim()),
    enabled: e.KAFKA_ENABLED,
    clientId: "ecommerce-gpt",
    groupPrefix: "ecgpt",
  }),
  jwt: Object.freeze({
    accessSecret: e.JWT_ACCESS_SECRET,
    refreshSecret: e.JWT_REFRESH_SECRET,
    accessTtl: e.ACCESS_TOKEN_TTL,
    refreshTtlDays: e.REFRESH_TOKEN_TTL_DAYS,
    issuer: "ecommerce-gpt",
    audience: "ecommerce-gpt-clients",
  }),
  cookies: Object.freeze({
    secure: e.COOKIE_SECURE,
    sameSite: "strict",
    refreshName: "ecgpt_refresh",
    csrfName: "ecgpt_csrf",
  }),
  corsOrigins: e.CORS_ORIGINS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  internalApiKeys: e.INTERNAL_API_KEYS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  webhookSecret: e.WEBHOOK_SECRET,
  rateLimit: Object.freeze({
    perMinute: e.RATE_LIMIT_PER_MINUTE,
    loginPerMinute: e.LOGIN_RATE_LIMIT_PER_MINUTE,
  }),
  storage: Object.freeze({
    driver: e.STORAGE_DRIVER,
    cloudinary: {
      cloudName: e.CLOUDINARY_CLOUD_NAME,
      apiKey: e.CLOUDINARY_API_KEY,
      apiSecret: e.CLOUDINARY_API_SECRET,
    },
  }),
  mail: Object.freeze({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    user: e.SMTP_USER,
    pass: e.SMTP_PASS,
    from: e.MAIL_FROM,
  }),
  payments: Object.freeze({
    razorpayKeyId: e.RAZORPAY_KEY_ID,
    razorpayKeySecret: e.RAZORPAY_KEY_SECRET,
    stripeSecret: e.STRIPE_SECRET_KEY,
  }),
  exposeDevTokens: e.EXPOSE_DEV_TOKENS,
});
