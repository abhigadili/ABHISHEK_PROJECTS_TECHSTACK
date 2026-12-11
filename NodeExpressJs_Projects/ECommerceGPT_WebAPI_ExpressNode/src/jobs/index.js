/** Background jobs (node-cron). Every run is guarded by a Redis distributed lock so only ONE instance/worker executes a given tick. */
import cron from "node-cron";
import { runExclusive } from "../utils/lock.js";
import { container } from "../core/Container.js";
import { logger } from "../config/logger.js";

export class JobScheduler {
  constructor() {
    this.tasks = new Map();
    this.defs = [];
  }
  define(name, schedule, description, fn, lockTtlMs = 60000) {
    this.defs.push({ name, schedule, description, fn, lockTtlMs });
  }
  start() {
    for (const d of this.defs) {
      const task = cron.schedule(d.schedule, () => this.#run(d), {
        scheduled: true,
      });
      this.tasks.set(d.name, task);
    }
    logger.info(`scheduled ${this.defs.length} background jobs`);
  }
  async #run(d) {
    const t = Date.now();
    try {
      const r = await runExclusive(`job:${d.name}`, d.lockTtlMs, d.fn);
      if (!r.skipped) {
        d.last = {
          at: new Date().toISOString(),
          ms: Date.now() - t,
          result: r.result,
        };
        if (
          r.result &&
          JSON.stringify(r.result) !== "0" &&
          JSON.stringify(r.result) !== "{}"
        )
          logger.info(`job ${d.name}: ${JSON.stringify(r.result)}`);
      }
      return r;
    } catch (e) {
      d.last = { at: new Date().toISOString(), error: e.message };
      logger.error(`job ${d.name} failed: ${e.message}`);
      return { error: e.message };
    }
  }
  list() {
    return this.defs.map(({ name, schedule, description, last }) => ({
      name,
      schedule,
      description,
      last: last ?? null,
    }));
  }
  async runNow(name) {
    const d = this.defs.find((x) => x.name === name);
    if (!d) {
      const e = new Error(`Unknown job ${name}`);
      e.status = 404;
      e.code = "NOT_FOUND";
      throw e;
    }
    return this.#run(d);
  }
  stop() {
    for (const t of this.tasks.values()) t.stop();
  }
}
export function buildJobs() {
  const s = new JobScheduler();
  const r = (n) => container.resolve(n);
  s.define(
    "release-expired-reservations",
    "*/1 * * * *",
    "Releases stock reservations whose TTL passed (stored procedure)",
    () => r("inventoryService").expireReservations(),
  );
  s.define(
    "expire-carts",
    "*/10 * * * *",
    "Marks abandoned carts as expired",
    () => r("cartService").expireStale(),
  );
  s.define(
    "wishlist-price-alerts",
    "*/15 * * * *",
    "Notifies wishlist owners about price drops",
    () => r("wishlistService").scanAlerts(),
  );
  s.define(
    "cancel-unpaid-orders",
    "*/5 * * * *",
    "Cancels orders still unpaid after the reservation TTL",
    () => r("orderService").cancelStalePending(),
  );
  s.define(
    "analytics-reconcile",
    "15 2 * * *",
    "Nightly: rebuild daily_sales for the last 7 days from the order DB",
    () => r("analyticsService").reconcile(7),
    300000,
  );
  s.define(
    "purge-sessions",
    "30 3 * * *",
    "Deletes expired refresh sessions and action tokens",
    () => r("authService").purgeExpired?.() ?? 0,
  );
  return s;
}
