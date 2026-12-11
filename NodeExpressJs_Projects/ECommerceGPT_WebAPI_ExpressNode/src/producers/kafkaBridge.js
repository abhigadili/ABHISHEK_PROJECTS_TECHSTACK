/** Observer -> Kafka bridge: every domain event is also streamed to a Kafka topic (key = aggregate id so one order's events stay ordered in one partition). */
import { kafkaClient } from "../config/kafka.js";
import { TOPICS } from "../constants/index.js";
import { eventBus } from "../events/eventBus.js";
import { logger } from "../config/logger.js";

const topicFor = (t) =>
  t.startsWith("order.")
    ? TOPICS.ORDERS
    : t.startsWith("payment.") || t.startsWith("refund.")
      ? TOPICS.PAYMENTS
      : t.startsWith("inventory.")
        ? TOPICS.INVENTORY
        : t.startsWith("shipment.")
          ? TOPICS.SHIPPING
          : t.startsWith("review.")
            ? TOPICS.REVIEWS
            : t.startsWith("user.")
              ? TOPICS.USERS
              : null;
export class KafkaBridge {
  async start() {
    this.producer = kafkaClient().producer({
      allowAutoTopicCreation: false,
      idempotent: true,
    });
    await this.producer.connect();
    this.listener = async (evt) => {
      const topic = topicFor(evt.type);
      if (!topic) return;
      const p = evt.payload;
      const key = String(
        p.orderNumber ?? p.groupNumber ?? p.userId ?? p.productId ?? evt.id,
      );
      try {
        await this.producer.send({
          topic,
          messages: [
            { key, value: JSON.stringify(evt), headers: { type: evt.type } },
          ],
        });
      } catch (e) {
        logger.warn(`kafka publish failed for ${evt.type}: ${e.message}`);
      }
    };
    eventBus.on("*", this.listener);
    logger.info("kafka bridge started");
  }
  async stop() {
    if (this.listener) eventBus.off("*", this.listener);
    await this.producer?.disconnect().catch(() => {});
  }
}
