/** Kafka (kafkajs): shared client; topics auto-created with 3 partitions. */
import { Kafka, logLevel } from "kafkajs";
import { config } from "./environment.js";
import { logger } from "./logger.js";
import { TOPICS } from "../constants/index.js";

let kafka;
let admin;
export const kafkaClient = () =>
  (kafka ??= new Kafka({
    clientId: config.kafka.clientId,
    brokers: config.kafka.brokers,
    logLevel: logLevel.NOTHING,
    retry: { retries: 4, initialRetryTime: 300 },
    connectionTimeout: 4000,
    requestTimeout: 8000,
    logCreator:
      () =>
      ({ level, log }) => {
        if (level <= 2) logger.warn("kafka: " + log.message);
      },
  }));
export async function ensureTopics() {
  admin = kafkaClient().admin();
  await admin.connect();
  try {
    await admin.createTopics({
      waitForLeaders: true,
      topics: Object.values(TOPICS).map((topic) => ({
        topic,
        numPartitions: 3,
        replicationFactor: 1,
      })),
    });
  } finally {
    await admin.disconnect();
  }
}
