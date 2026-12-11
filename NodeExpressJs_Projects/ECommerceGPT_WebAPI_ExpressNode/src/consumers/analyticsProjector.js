/**
 * Analytics read-model projector. Fed by a Kafka consumer group (gpt-analytics) when Kafka is up, or directly by the in-process bus otherwise,
 * so the dashboards work in both modes. Idempotent per event id (Redis SET NX) because Kafka delivers at-least-once.
 */
import { kafkaClient } from "../config/kafka.js";
import { config } from "../config/environment.js";
import { redis } from "../config/redis.js";
import { TOPICS } from "../constants/index.js";
import { eventBus } from "../events/eventBus.js";
import { logger } from "../config/logger.js";

const day = (d = new Date()) => new Date(d).toISOString().slice(0, 10);
export class AnalyticsProjector {
  constructor({ models }) {
    this.m = models.analytics;
    this.sq = this.m.DailySale.sequelize;
  }
  async #once(id) {
    if (!config.redis.enabled) return true;
    try {
      return (
        (await redis().set(
          `evt:done:analytics:${id}`,
          "1",
          "EX",
          86400,
          "NX",
        )) === "OK"
      );
    } catch {
      return true;
    }
  }
  #daily(d, v) {
    return this.sq.query(
      "CALL sp_upsert_daily_sale(:d,:o,:i,:g,:disc,:t,:s,:c,:r,:dl,:n)",
      {
        replacements: {
          d,
          o: v.orders ?? 0,
          i: v.items ?? 0,
          g: v.gross ?? 0,
          disc: v.discount ?? 0,
          t: v.tax ?? 0,
          s: v.shipping ?? 0,
          c: v.cancelled ?? 0,
          r: v.refunds ?? 0,
          dl: v.delivered ?? 0,
          n: v.newCustomers ?? 0,
        },
      },
    );
  }
  #product(id, name, v) {
    return this.sq.query(
      "INSERT INTO product_metrics (product_id, name, views, add_to_cart, purchases, units_sold, revenue, returns_count, last_sold_at, created_at, updated_at) VALUES (:pid,:pname,:views,:cart,:purch,:units,:rev,0,:lastSold,UTC_TIMESTAMP(),UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE views = views + :views, add_to_cart = add_to_cart + :cart, purchases = purchases + :purch, units_sold = units_sold + :units, revenue = revenue + :rev, last_sold_at = COALESCE(:lastSold, last_sold_at), name = COALESCE(name, :pname), updated_at=UTC_TIMESTAMP()",
      {
        replacements: {
          pid: id,
          pname: name ?? null,
          views: v.views ?? 0,
          cart: v.cart ?? 0,
          purch: v.purchases ?? 0,
          units: v.units ?? 0,
          rev: v.revenue ?? 0,
          lastSold: v.sold ? new Date() : null,
        },
      },
    );
  }
  #customer(userId, email, v) {
    return this.sq.query(
      "INSERT INTO customer_metrics (user_id, email, orders_count, total_spent, returns_count, first_order_at, last_order_at, created_at, updated_at) VALUES (:uid,:mail,:ord,:spent,0,:now,:now,UTC_TIMESTAMP(),UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE orders_count = orders_count + :ord, total_spent = total_spent + :spent, last_order_at = IF(:ord > 0, :now, last_order_at), email = COALESCE(:mail, email), updated_at=UTC_TIMESTAMP()",
      {
        replacements: {
          uid: userId,
          mail: email ?? null,
          ord: v.orders ?? 0,
          spent: v.spent ?? 0,
          now: new Date(),
        },
      },
    );
  }

  async handle(evt) {
    const p = evt.payload ?? {};
    const d = day(evt.occurredAt);
    if (
      ![
        "order.placed",
        "order.cancelled",
        "order.status_changed",
        "refund.completed",
        "user.registered",
        "product.viewed",
        "cart.item_added",
      ].includes(evt.type)
    )
      return;
    if (!(await this.#once(evt.id))) return;
    switch (evt.type) {
      case "order.placed": {
        const items = p.items.reduce((s, i) => s + i.quantity, 0);
        await this.#daily(d, {
          orders: 1,
          items,
          gross: p.subtotal,
          discount: p.discount,
          tax: p.tax,
          shipping: p.shipping,
        });
        for (const i of p.items)
          await this.#product(i.productId, i.name ?? null, {
            purchases: 1,
            units: i.quantity,
            revenue: i.lineTotal,
            sold: true,
          });
        await this.#customer(p.userId, p.userEmail, {
          orders: 1,
          spent: p.total,
        });
        break;
      }
      case "order.cancelled":
        if (!["pending", "payment_failed"].includes(p.previous)) {
          await this.#daily(d, {
            orders: -1,
            cancelled: 1,
            items: -(p.items ?? []).reduce((s, i) => s + i.quantity, 0),
            gross: -(p.subtotal ?? 0),
            discount: -(p.discount ?? 0),
            tax: -(p.tax ?? 0),
            shipping: -(p.shipping ?? 0),
          });
          await this.#customer(p.userId, null, { orders: -1, spent: -p.total });
        }
        break;
      case "order.status_changed":
        if (p.status === "delivered") await this.#daily(d, { delivered: 1 });
        break;
      case "refund.completed":
        await this.#daily(d, { refunds: p.amount });
        break;
      case "user.registered":
        await this.#daily(d, { newCustomers: 1 });
        break;
      case "product.viewed":
        await this.#product(p.productId, p.name, { views: 1 });
        break;
      case "cart.item_added":
        await this.#product(p.productId, null, { cart: p.quantity ? 1 : 0 });
        break;
    }
  }
  /** Start consuming: Kafka consumer group, or the in-process bus when Kafka is not available. */
  async start({ kafka }) {
    if (kafka) {
      this.consumer = kafkaClient().consumer({
        groupId: "gpt-analytics",
        sessionTimeout: 15000,
      });
      await this.consumer.connect();
      for (const t of [TOPICS.ORDERS, TOPICS.PAYMENTS, TOPICS.USERS])
        await this.consumer.subscribe({ topic: t, fromBeginning: false });
      await this.consumer.run({
        eachMessage: async ({ message }) => {
          try {
            await this.handle(JSON.parse(message.value.toString()));
          } catch (e) {
            logger.error("analytics projector failed: " + e.message);
          }
        },
      });
      this.mode = "kafka";
      logger.info(
        "analytics projector consuming from Kafka (group gpt-analytics)",
      );
    } else {
      this.listener = (evt) =>
        this.handle(evt).catch((e) =>
          logger.error("analytics projector failed: " + e.message),
        );
      eventBus.on("*", this.listener);
      this.mode = "in-process";
      logger.info("analytics projector subscribed to the in-process bus");
    }
    // product.viewed / cart.item_added are high-volume and low-value: always handled in-process (not routed through Kafka topics)
    if (kafka) {
      this.extra = (evt) => {
        if (evt.type === "product.viewed" || evt.type === "cart.item_added")
          this.handle(evt).catch(() => {});
      };
      eventBus.on("*", this.extra);
    }
  }
  async stop() {
    if (this.listener) eventBus.off("*", this.listener);
    if (this.extra) eventBus.off("*", this.extra);
    await this.consumer?.disconnect().catch(() => {});
  }
}
