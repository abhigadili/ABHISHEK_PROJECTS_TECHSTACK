/**
 * Database connections: one Sequelize instance (= one connection pool) per module database, e.g. ecommerce_gpt_catalog_db.
 * Singleton registry. A module can only reach another module's data through that module's service (no cross-database joins).
 */
import { Sequelize } from "sequelize";
import mysql from "mysql2/promise";
import { config } from "./environment.js";
import { logger } from "./logger.js";
import { DB_KEYS } from "../constants/index.js";

export const dbName = (key) => `${config.db.prefix}${key}${config.db.suffix}`;
const instances = new Map();

export function getDb(key) {
  if (!DB_KEYS.includes(key)) throw new Error(`Unknown database key "${key}"`);
  if (!instances.has(key)) {
    instances.set(
      key,
      new Sequelize(dbName(key), config.db.user, config.db.password, {
        host: config.db.host,
        port: config.db.port,
        dialect: "mysql",
        timezone: "+00:00",
        pool: { max: config.db.poolMax, min: 0, acquire: 30000, idle: 10000 }, // connection pooling
        logging: (sql, ms) => logger.debug(`[sql:${key}] ${sql}`, { ms }),
        benchmark: true,
        define: {
          underscored: true,
          freezeTableName: true,
          charset: "utf8mb4",
          collate: "utf8mb4_unicode_ci",
        },
        dialectOptions: {
          decimalNumbers: true,
          dateStrings: false,
          supportBigNumbers: true,
          bigNumberStrings: false,
        },
        retry: { max: 3 },
      }),
    );
  }
  return instances.get(key);
}
export const allDbs = () => DB_KEYS.map((k) => [k, getDb(k)]);

/** Creates the 13 databases when missing. Only names with our prefix are ever created. */
export async function ensureDatabases() {
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
  });
  try {
    for (const k of DB_KEYS) {
      const n = dbName(k);
      if (!n.startsWith(config.db.prefix))
        throw new Error("refusing to touch " + n);
      await conn.query(
        `CREATE DATABASE IF NOT EXISTS \`${n}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
    }
  } finally {
    await conn.end();
  }
}
export async function pingAll() {
  const out = {};
  await Promise.all(
    allDbs().map(async ([k, db]) => {
      try {
        await db.query("SELECT 1");
        out[k] = "up";
      } catch (e) {
        out[k] = "down: " + e.message;
      }
    }),
  );
  return out;
}
export async function closeAllDbs() {
  await Promise.allSettled([...instances.values()].map((s) => s.close()));
  instances.clear();
}
