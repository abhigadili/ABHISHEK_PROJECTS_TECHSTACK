/** RabbitMQ consumers: one worker per queue, prefetch 5, ack on success, nack (-> dead-letter queue) after 3 attempts via the x-retries header. */
import { rabbitChannel } from "../config/rabbitmq.js";
import { QUEUES } from "../constants/index.js";
import { logger } from "../config/logger.js";

export async function startQueueWorkers(handlers) {
  const ch = rabbitChannel();
  await ch.prefetch(5);
  const tags = [];
  for (const [name, handler] of Object.entries(handlers)) {
    const queue = QUEUES[name.toUpperCase()];
    const { consumerTag } = await ch.consume(queue, async (msg) => {
      if (!msg) return;
      let job;
      try {
        job = JSON.parse(msg.content.toString());
      } catch {
        return ch.nack(msg, false, false);
      }
      try {
        await handler(job);
        ch.ack(msg);
      } catch (e) {
        const tries = (msg.properties.headers?.["x-retries"] ?? 0) + 1;
        logger.warn(`${queue} job failed (attempt ${tries}): ${e.message}`);
        if (tries >= 3)
          ch.nack(msg, false, false); // -> <queue>.dlq through the dead-letter exchange
        else {
          ch.sendToQueue(queue, msg.content, {
            persistent: true,
            headers: { "x-retries": tries },
          });
          ch.ack(msg);
        }
      }
    });
    tags.push(consumerTag);
  }
  return () => Promise.allSettled(tags.map((t) => ch.cancel(t)));
}
