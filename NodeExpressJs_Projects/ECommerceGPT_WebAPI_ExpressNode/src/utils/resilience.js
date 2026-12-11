/** Retry with exponential backoff + jitter, and a small circuit breaker (closed -> open -> half-open) to protect integrations. */
import { logger } from "../config/logger.js";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function retry(
  fn,
  {
    retries = 3,
    baseMs = 200,
    factor = 2,
    maxMs = 5000,
    shouldRetry = () => true,
    name = "operation",
    signal,
  } = {},
) {
  let attempt = 0;
  for (;;) {
    try {
      return await fn(attempt);
    } catch (e) {
      if (attempt >= retries || !shouldRetry(e) || signal?.aborted) throw e;
      const delay =
        Math.min(maxMs, baseMs * factor ** attempt) * (0.5 + Math.random() / 2);
      attempt++;
      logger.warn(
        `${name} failed (${e.message}); retry ${attempt}/${retries} in ${Math.round(delay)}ms`,
      );
      await sleep(delay);
    }
  }
}
export class CircuitBreaker {
  #state = "closed";
  #failures = 0;
  #openedAt = 0;
  constructor(name, { failureThreshold = 5, resetMs = 15000 } = {}) {
    this.name = name;
    this.failureThreshold = failureThreshold;
    this.resetMs = resetMs;
  }
  get state() {
    return this.#state;
  }
  async exec(fn) {
    if (this.#state === "open") {
      if (Date.now() - this.#openedAt < this.resetMs)
        throw Object.assign(new Error(`circuit "${this.name}" is open`), {
          code: "CIRCUIT_OPEN",
          status: 503,
        });
      this.#state = "half-open";
    }
    try {
      const r = await fn();
      this.#failures = 0;
      if (this.#state !== "closed")
        logger.info(`circuit "${this.name}" closed`);
      this.#state = "closed";
      return r;
    } catch (e) {
      this.#failures++;
      if (
        this.#state === "half-open" ||
        this.#failures >= this.failureThreshold
      ) {
        this.#state = "open";
        this.#openedAt = Date.now();
        logger.warn(
          `circuit "${this.name}" opened after ${this.#failures} failures`,
        );
      }
      throw e;
    }
  }
}
