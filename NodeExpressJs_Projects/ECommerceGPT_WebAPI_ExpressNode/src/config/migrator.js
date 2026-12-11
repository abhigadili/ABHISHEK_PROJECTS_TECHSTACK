/**
 * Migration runner (per database):
 *  1. baseline   - sequelize.sync() creates the tables from the models (000_baseline)
 *  2. migrations - database/migrations/<db>/NNN_name.sql, applied once, recorded in schema_migrations (indexes, views)
 *  3. routines   - database/stored-procedures/<db>/*.sql, re-applied on every run (stored procedures + triggers, idempotent DROP/CREATE)
 * Statements inside a .sql file are separated by a line containing only `-- @@` (so procedure bodies may contain semicolons).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { QueryTypes } from "sequelize";
import { allDbs } from "./database.js";
import { getModels } from "./models.js";
import { logger } from "./logger.js";

const root = path.resolve("database");
const statements = (sql) =>
  sql
    .split(/^\s*-- @@\s*$/m)
    .map((s) => s.trim())
    .filter(Boolean);
const files = async (dir) => {
  try {
    return (await fs.readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  } catch {
    return [];
  }
};

export async function migrateAll() {
  getModels();
  const report = {};
  for (const [key, sq] of allDbs()) {
    const r = { baseline: false, applied: [], routines: [] };
    await sq.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(160) PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
    );
    const done = new Set(
      (
        await sq.query("SELECT name FROM schema_migrations", {
          type: QueryTypes.SELECT,
        })
      ).map((x) => x.name),
    );
    if (!done.has("000_baseline")) {
      await sq.sync();
      await sq.query(
        "INSERT INTO schema_migrations (name) VALUES ('000_baseline')",
      );
      r.baseline = true;
    }
    for (const f of await files(path.join(root, "migrations", key))) {
      if (done.has(f)) continue;
      for (const st of statements(
        await fs.readFile(path.join(root, "migrations", key, f), "utf8"),
      ))
        await sq.query(st);
      await sq.query("INSERT INTO schema_migrations (name) VALUES (?)", {
        replacements: [f],
      });
      r.applied.push(f);
    }
    for (const f of await files(path.join(root, "stored-procedures", key))) {
      for (const st of statements(
        await fs.readFile(path.join(root, "stored-procedures", key, f), "utf8"),
      ))
        await sq.query(st);
      r.routines.push(f);
    }
    report[key] = r;
    logger.info(
      `migrate ${key}: baseline=${r.baseline} migrations=[${r.applied.join(", ")}] routines=[${r.routines.join(", ")}]`,
    );
  }
  return report;
}
