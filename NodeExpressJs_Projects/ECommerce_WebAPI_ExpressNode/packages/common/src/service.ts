import type { Logger } from 'pino';
import type express from 'express';
import { SERVICES, ServiceName } from './config';
import { ApiRouter, bootstrap, createService } from './api';
import { Db, createDb, Migration, runMigrations } from './db';
import { createLogger, EventLog, events } from './logger';
import { closeKafka, closeRabbit, ensureTopics } from './messaging';
import { startOutbox } from './outbox';
import { closeRedis, redis } from './redis';

export interface ServiceCtx { name: ServiceName; db: Db; log: Logger; ev: EventLog }
export interface ServiceSpec {
  name: ServiceName;
  migrations: Migration[];
  seed?: (ctx: ServiceCtx) => Promise<void>;
  routers: (ctx: ServiceCtx) => ApiRouter[];
  /** start consumers, jobs, gRPC servers... return cleanup functions */
  setup?: (ctx: ServiceCtx) => Promise<Array<() => Promise<void>>>;
  configure?: (app: express.Express, ctx: ServiceCtx) => void;
  usesOutbox?: boolean;
  rateLimitPerMinute?: number;
}

/** Standard service lifecycle: `node dist/index.js [start|migrate|seed]`. migrate/seed are idempotent. */
export function runService(spec: ServiceSpec) {
  const db = createDb(spec.name); const log = createLogger(spec.name); const ctx: ServiceCtx = { name: spec.name, db, log, ev: events(log) };
  bootstrap({
    migrate: async () => { await runMigrations(db, spec.migrations); },
    seed: async () => { await spec.seed?.(ctx); },
    start: async () => {
      await spec.seed?.(ctx);
      const cleanups: Array<() => Promise<void>> = [];
      const svc = createService({
        name: spec.name, port: SERVICES[spec.name], routers: spec.routers(ctx), rateLimitPerMinute: spec.rateLimitPerMinute,
        configure: (app) => spec.configure?.(app, ctx),
        ready: async () => { await db.raw('select 1'); await redis().ping(); },
        onStop: async () => { for (const c of cleanups.reverse()) await c().catch(() => undefined); await closeKafka(); await closeRabbit(); await closeRedis(); await db.destroy(); },
      });
      await ensureTopics(spec.name).catch((e) => log.warn({ err: e.message }, 'kafka topics not ready yet'));
      if (spec.usesOutbox !== false) { const ob = startOutbox(db, spec.name, log); cleanups.push(() => ob.stop()); }
      if (spec.setup) cleanups.push(...(await spec.setup(ctx)));
      await svc.start();
    },
  });
}
