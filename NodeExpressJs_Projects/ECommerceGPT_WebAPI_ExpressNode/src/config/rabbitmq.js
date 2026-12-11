/** RabbitMQ (amqplib): one connection, confirm channel. Queues are durable and dead-letter to <queue>.dlq. */
import amqp from "amqplib";
import { config } from "./environment.js";
import { logger } from "./logger.js";
import { QUEUES } from "../constants/index.js";

let conn;
let channel;
let ready = false;
export const rabbitReady = () => ready;
export async function connectRabbit() {
  if (!config.rabbit.enabled) return null;
  conn = await amqp.connect(config.rabbit.url, { heartbeat: 30 });
  conn.on("error", (e) =>
    logger.warn("rabbitmq connection error: " + e.message),
  );
  conn.on("close", () => {
    ready = false;
    logger.warn("rabbitmq connection closed");
  });
  channel = await conn.createConfirmChannel();
  await channel.assertExchange("gpt.dlx", "direct", { durable: true });
  for (const q of Object.values(QUEUES)) {
    await channel.assertQueue(`${q}.dlq`, { durable: true });
    await channel.bindQueue(`${q}.dlq`, "gpt.dlx", q);
    await channel.assertQueue(q, {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": "gpt.dlx",
        "x-dead-letter-routing-key": q,
      },
    });
  }
  ready = true;
  return channel;
}
export const rabbitChannel = () => channel;
export async function closeRabbit() {
  ready = false;
  await Promise.allSettled([channel?.close(), conn?.close()]);
  channel = conn = undefined;
}
