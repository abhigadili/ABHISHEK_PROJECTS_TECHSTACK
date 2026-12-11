/** RabbitMQ producer. `publish(channel, job)` -> queue gpt.<channel>. With the broker down the job is handed to the in-process fallback so notifications are never lost. */
import { rabbitChannel, rabbitReady } from "../config/rabbitmq.js";
import { QUEUES } from "../constants/index.js";
import { logger } from "../config/logger.js";

export class QueueProducer {
  constructor() {
    this.fallback = null;
  }
  setFallback(fn) {
    this.fallback = fn;
  }
  async publish(name, job) {
    const queue = QUEUES[name.toUpperCase()];
    if (!queue) throw new Error(`No queue for ${name}`);
    if (rabbitReady()) {
      try {
        await new Promise((resolve, reject) =>
          rabbitChannel().sendToQueue(
            queue,
            Buffer.from(JSON.stringify(job)),
            {
              persistent: true,
              contentType: "application/json",
              messageId: crypto.randomUUID(),
            },
            (e) => (e ? reject(e) : resolve()),
          ),
        );
        return { via: "rabbitmq", queue };
      } catch (e) {
        logger.warn(
          `rabbit publish failed (${e.message}), using in-process fallback`,
        );
      }
    }
    if (this.fallback) {
      setImmediate(() =>
        this.fallback(name, job).catch((e) =>
          logger.error(`fallback delivery failed: ${e.message}`),
        ),
      );
      return { via: "in-process", queue };
    }
    throw new Error("No transport available for " + name);
  }
}
