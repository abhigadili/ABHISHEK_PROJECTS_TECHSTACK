import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

/** Singleton configuration (env-driven). The root .env is found by walking up from this file; real env vars always win. */
function findEnv(): string | undefined {
  let dir = __dirname;
  for (let i = 0; i < 8; i++) { const f = path.join(dir, '.env'); if (fs.existsSync(f)) return f; dir = path.dirname(dir); }
  return undefined;
}
const envFile = findEnv();
if (envFile) dotenv.config({ path: envFile });
export const rootDir = envFile ? path.dirname(envFile) : process.cwd();

const e = process.env;
export const cfg = {
  env: e.NODE_ENV || 'development',
  mysql: { host: e.MYSQL_HOST || '127.0.0.1', port: Number(e.MYSQL_PORT || 3306), user: e.MYSQL_USER || '', password: e.MYSQL_PASSWORD || '' },
  redisUrl: e.REDIS_URL || 'redis://127.0.0.1:23379',
  kafkaBrokers: (e.KAFKA_BROKERS || '127.0.0.1:23092').split(','),
  rabbitUrl: e.RABBITMQ_URL || 'amqp://guest:guest@127.0.0.1:23672',
  esUrl: e.ELASTICSEARCH_URL || 'http://127.0.0.1:28200',
  esEnabled: (e.LOG_TO_ELASTICSEARCH || 'true') !== 'false',
  issuer: e.ISSUER || 'http://localhost:23080',
  audience: e.AUDIENCE || 'ecom-api',
  keyId: e.JWT_KEY_ID || 'ecomjs-signing-1',
  accessTtl: Number(e.ACCESS_TOKEN_TTL_SECONDS || 900),
  refreshTtlDays: Number(e.REFRESH_TOKEN_TTL_DAYS || 7),
  exposeTokensInDev: (e.EXPOSE_TOKENS_IN_DEV || 'true') === 'true',
  serviceClientSecret: e.SERVICE_CLIENT_SECRET || 'dev-secret-gateway',
  gatewayPort: Number(e.GATEWAY_PORT || 23080),
  corsOrigins: (e.CORS_ORIGINS || 'http://localhost:27000').split(',').map((s) => s.trim()),
  keysDir: path.join(rootDir, 'keys'),
};

/** Service registry: name -> HTTP port (database names follow ecomjs_<name>). */
export const SERVICES = {
  identity: 23101, customer: 23102, catalog: 23103, inventory: 23104, cart: 23105, order: 23106, payment: 23107, shipping: 23108, notification: 23109, review: 23110,
} as const;
export type ServiceName = keyof typeof SERVICES;
export const serviceUrl = (n: ServiceName) => e[`${n.toUpperCase()}_URL`] || `http://127.0.0.1:${SERVICES[n]}`;
export const dbName = (n: ServiceName) => `ecomjs_${n}`;
