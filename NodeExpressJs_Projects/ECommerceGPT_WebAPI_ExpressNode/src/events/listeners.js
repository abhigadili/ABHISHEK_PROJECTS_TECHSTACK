/** Observer wiring: domain events -> notifications, order lifecycle, cache invalidation, wishlist alerts, real-time sockets. Registered once at start-up from the composition root. */
import { onEvent } from "./eventBus.js";
import { EVENTS } from "../constants/index.js";
import { container } from "../core/Container.js";
import { invalidate } from "../utils/cache.js";

export function registerListeners() {
  const notify = (p) => container.resolve("notificationService").notify(p);
  const socket = () => container.resolve("socketGateway");
  onEvent(EVENTS.NOTIFY, (e) => notify(e.payload));
  onEvent(EVENTS.USER_REGISTERED, async (e) => {
    const p = e.payload;
    await notify({
      template: "welcome",
      userId: p.userId,
      data: { name: p.firstName },
    });
    if (p.verifyToken)
      await notify({
        template: "verify_email",
        userId: p.userId,
        data: { token: p.verifyToken },
      });
  });
  onEvent(EVENTS.PAYMENT_SUCCEEDED, (e) =>
    container.resolve("orderService").confirmGroup(e.payload.groupNumber),
  );
  onEvent(EVENTS.ORDER_PLACED, (e) =>
    notify({
      template: "order_placed",
      userId: e.payload.userId,
      data: e.payload,
    }),
  );
  onEvent(EVENTS.ORDER_STATUS_CHANGED, async (e) => {
    const p = e.payload;
    if (p.status !== "confirmed")
      await notify({ template: "order_status", userId: p.userId, data: p });
    else
      await notify({ template: "order_confirmed", userId: p.userId, data: p });
    socket().toOrder(p.orderId, "order:status", {
      orderNumber: p.orderNumber,
      status: p.status,
    });
    socket().toUser(p.userId, "order:status", {
      orderNumber: p.orderNumber,
      status: p.status,
    });
  });
  onEvent(EVENTS.ORDER_CANCELLED, (e) =>
    notify({
      template: "order_cancelled",
      userId: e.payload.userId,
      data: e.payload,
    }),
  );
  onEvent(EVENTS.PAYMENT_FAILED, (e) =>
    notify({
      template: "payment_failed",
      userId: e.payload.userId,
      data: e.payload,
    }),
  );
  onEvent(EVENTS.REFUND_COMPLETED, (e) =>
    notify({
      template: "refund_completed",
      userId: e.payload.userId,
      data: e.payload,
    }),
  );
  onEvent(EVENTS.SHIPMENT_STATUS, async (e) => {
    const p = e.payload;
    await container.resolve("orderService").applyShipmentStatus(p);
    await container.resolve("returnService").onReturnShipment(p);
    socket().toOrder(p.orderId, "shipment:status", {
      trackingNumber: p.trackingNumber,
      status: p.status,
    });
    if (p.status !== "created")
      await notify({ template: "shipment_update", userId: p.userId, data: p });
  });
  onEvent(EVENTS.RETURN_STATUS, (e) =>
    notify({
      template: "return_status",
      userId: e.payload.userId,
      data: e.payload,
    }),
  );
  onEvent(EVENTS.STOCK_LOW, async (e) => {
    await container
      .resolve("notificationService")
      .broadcastToRole("manager", { template: "low_stock", data: e.payload });
    await container
      .resolve("notificationService")
      .broadcastToRole("admin", { template: "low_stock", data: e.payload });
    socket().toRole("admin", "inventory:low", e.payload);
  });
  onEvent(EVENTS.STOCK_REPLENISHED, async (e) => {
    await container.resolve("wishlistService").onBackInStock(e.payload);
    await invalidate("products");
  });
  onEvent(EVENTS.PRICE_CHANGED, () => invalidate("products"));
  onEvent(EVENTS.REVIEW_CHANGED, () => invalidate("products"));
}
