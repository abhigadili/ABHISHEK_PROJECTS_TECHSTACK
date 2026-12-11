/**
 * Observer pattern on Node's EventEmitter: modules publish domain events in-process; listeners (notifications, analytics, sockets, cache, wishlist alerts)
 * react without the publisher knowing them. A bridge (producers/) additionally streams the events to Kafka.
 */
import { EventEmitter } from "node:events";
import { logger } from "../config/logger.js";
import { currentRequestId } from "../utils/requestContext.js";

class DomainEventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }
  /** emits asynchronously (setImmediate) so a slow/failing listener never delays or breaks the publisher */
  publish(type, payload) {
    const evt = {
      id: crypto.randomUUID(),
      type,
      occurredAt: new Date().toISOString(),
      requestId: currentRequestId(),
      payload,
    };
    setImmediate(() => {
      try {
        this.emit(type, evt);
        this.emit("*", evt);
      } catch (e) {
        logger.error(`event ${type} listener threw: ${e.message}`);
      }
    });
    return evt;
  }
}
export const eventBus = new DomainEventBus();
export const onEvent = (type, handler) =>
  eventBus.on(type, async (evt) => {
    try {
      await handler(evt);
    } catch (e) {
      logger.error(`handler for ${type} failed: ${e.message}`, {
        stack: e.stack,
      });
    }
  });
