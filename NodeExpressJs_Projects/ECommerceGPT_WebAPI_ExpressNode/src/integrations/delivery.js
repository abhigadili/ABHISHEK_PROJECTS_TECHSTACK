/**
 * Delivery-partner integrations: ADAPTER pattern (one adapter per partner hides its API) + FACTORY (`DeliveryProviderFactory.for(code)`).
 * The adapters are simulators: they generate partner-style tracking numbers and expose the same `createConsignment` / `track` contract a real API client would.
 */
import crypto from "node:crypto";
import { CircuitBreaker, retry } from "../utils/resilience.js";

class BaseDeliveryAdapter {
  constructor(code, prefix) {
    this.code = code;
    this.prefix = prefix;
    this.breaker = new CircuitBreaker(`delivery:${code}`, {
      failureThreshold: 4,
      resetMs: 10000,
    });
  }
  tracking() {
    return `${this.prefix}${Date.now().toString().slice(-8)}${crypto.randomInt(1000, 9999)}`;
  }
  async createConsignment(shipment) {
    return this.breaker.exec(() =>
      retry(
        async () => ({
          trackingNumber: this.tracking(),
          labelUrl: null,
          partnerRef: `${this.code}-${crypto.randomUUID().slice(0, 8)}`,
        }),
        { retries: 2, name: `${this.code}.createConsignment` },
      ),
    );
  }
  async track(trackingNumber) {
    return { trackingNumber, provider: this.code };
  }
}
class DelhiveryAdapter extends BaseDeliveryAdapter {
  constructor() {
    super("DELHIVERY", "DLV");
  }
}
class BlueDartAdapter extends BaseDeliveryAdapter {
  constructor() {
    super("BLUEDART", "BD");
  }
  tracking() {
    return `${this.prefix}${crypto.randomInt(10 ** 9, 10 ** 10)}`;
  }
}
class DtdcAdapter extends BaseDeliveryAdapter {
  constructor() {
    super("DTDC", "D");
  }
  tracking() {
    return `${this.prefix}${crypto.randomInt(10 ** 10, 10 ** 11)}`;
  }
}
class GenericAdapter extends BaseDeliveryAdapter {
  constructor(code) {
    super(code, code.slice(0, 3));
  }
}

const registry = new Map([
  ["DELHIVERY", new DelhiveryAdapter()],
  ["BLUEDART", new BlueDartAdapter()],
  ["DTDC", new DtdcAdapter()],
]);
export class DeliveryProviderFactory {
  static for(code) {
    const c = String(code).toUpperCase();
    if (!registry.has(c)) registry.set(c, new GenericAdapter(c));
    return registry.get(c);
  }
}
