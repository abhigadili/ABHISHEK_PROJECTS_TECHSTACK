import knex, { Knex } from 'knex';
import { cfg, dbName, ServiceName } from './config';

export type Db = Knex;
/** One MySQL database per service (database-per-service). decimals come back as numbers, TINYINT(1) as booleans, dates as UTC. */
export function createDb(service: ServiceName | string, database?: string): Db {
  return knex({
    client: 'mysql2',
    connection: {
      host: cfg.mysql.host, port: cfg.mysql.port, user: cfg.mysql.user, password: cfg.mysql.password, database: database || dbName(service as ServiceName),
      timezone: 'Z', decimalNumbers: true, charset: 'utf8mb4',
      typeCast: (field: any, next: () => unknown) => (field.type === 'TINY' && field.length === 1 ? field.string() === '1' : next()),
    } as any,
    pool: { min: 1, max: 10 },
  });
}

export interface PagedResult<T> { items: T[]; page: number; pageSize: number; totalCount: number; totalPages: number }
export const clampPage = (page?: unknown, size?: unknown, max = 100) => {
  const p = Math.max(1, Number(page) || 1); const s = Math.min(max, Math.max(1, Number(size) || 20)); return { page: p, pageSize: s };
};
/** Builds the standard paged envelope from a query builder (count + page). */
export async function paged<T = any>(qb: Knex.QueryBuilder, page: number, pageSize: number, map?: (r: any) => T): Promise<PagedResult<T>> {
  const [{ c }] = (await qb.clone().clearSelect().clearOrder().count({ c: '*' })) as any[];
  const rows = await qb.clone().limit(pageSize).offset((page - 1) * pageSize);
  const totalCount = Number(c);
  return { items: map ? rows.map(map) : rows, page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) };
}
/** Unit of Work: run a function inside one transaction. */
export const unitOfWork = <T>(db: Db, fn: (trx: Knex.Transaction) => Promise<T>) => db.transaction(fn);

export interface Migration { id: string; up: (db: Db) => Promise<void> }
/** Versioned migrations recorded in ecomjs_migrations (idempotent, safe to run on every start). */
export async function runMigrations(db: Db, migrations: Migration[]): Promise<string[]> {
  await db.raw('CREATE TABLE IF NOT EXISTS ecomjs_migrations (id VARCHAR(120) PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const done = new Set((await db('ecomjs_migrations').select('id')).map((r: any) => r.id));
  const applied: string[] = [];
  for (const m of migrations) { if (done.has(m.id)) continue; await m.up(db); await db('ecomjs_migrations').insert({ id: m.id }); applied.push(m.id); }
  return applied;
}
export const iso = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString() : null);
