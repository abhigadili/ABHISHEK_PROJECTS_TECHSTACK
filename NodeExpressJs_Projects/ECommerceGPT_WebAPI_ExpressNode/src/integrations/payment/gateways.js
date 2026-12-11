/**
 * Payment gateway integrations: FACTORY (`PaymentGatewayFactory.forMethod`) + STRATEGY/ADAPTER (each gateway implements charge / refund / verifyWebhook).
 * With no real credentials the gateways run in SIMULATION mode (deterministic, documented tokens) so the whole payment flow, retries, webhooks and refunds
 * can be exercised end to end. A real Razorpay REST call is wired behind the same interface when keys are configured (unverified without live keys).
 *
 * Simulation tokens (paymentToken): tok_ok -> success | tok_decline -> card declined | tok_flaky -> fails twice with a transient error, then succeeds
 *                                   tok_insufficient -> insufficient funds | tok_3ds -> authorised, needs a follow-up action
 */
import crypto from "node:crypto";
import { config } from "../../config/environment.js";
import { hmacSha256, safeEqual } from "../../utils/crypto.js";
import { CircuitBreaker } from "../../utils/resilience.js";

export class TransientGatewayError extends Error {
  constructor(m) {
    super(m);
    this.transient = true;
  }
}
export class GatewayDeclined extends Error {
  constructor(m, code = "declined") {
    super(m);
    this.declined = true;
    this.code = code;
  }
}
const flaky = new Map(); // tok_flaky: attempts per payment reference

class SimulatedGateway {
  constructor(name) {
    this.name = name;
    this.breaker = new CircuitBreaker(`payment:${name}`, {
      failureThreshold: 8,
      resetMs: 8000,
    });
  }
  async charge({ amount, method, token, reference }) {
    return this.breaker.exec(async () => {
      await new Promise((r) => setTimeout(r, 40));
      switch (token) {
        case "tok_decline":
          throw new GatewayDeclined(
            "Your card was declined by the issuer.",
            "card_declined",
          );
        case "tok_insufficient":
          throw new GatewayDeclined(
            "Insufficient funds.",
            "insufficient_funds",
          );
        case "tok_flaky": {
          const n = (flaky.get(reference) ?? 0) + 1;
          flaky.set(reference, n);
          if (n <= 2)
            throw new TransientGatewayError("Gateway timeout, please retry");
          flaky.delete(reference);
          break;
        }
        case "tok_3ds":
          return {
            providerPaymentId: `${this.name}_pay_${crypto.randomUUID().slice(0, 12)}`,
            status: "authorized",
          };
        default:
          if (method === "card" && token && !String(token).startsWith("tok_"))
            throw new GatewayDeclined("Invalid payment token", "invalid_token");
      }
      void amount;
      return {
        providerPaymentId: `${this.name}_pay_${crypto.randomUUID().slice(0, 12)}`,
        status: "succeeded",
      };
    });
  }
  async refund({ providerPaymentId, amount }) {
    await new Promise((r) => setTimeout(r, 30));
    return {
      providerRef: `${this.name}_rf_${crypto.randomUUID().slice(0, 12)}`,
      status: "succeeded",
      amount,
      of: providerPaymentId,
    };
  }
  verifyWebhook(rawBody, signature) {
    return (
      !!signature &&
      safeEqual(signature, hmacSha256(config.webhookSecret, rawBody))
    );
  }
}
class RazorpayGateway extends SimulatedGateway {
  constructor() {
    super("razorpay");
    this.live = !!(
      config.payments.razorpayKeyId && config.payments.razorpayKeySecret
    );
  }
  async charge(p) {
    if (!this.live) return super.charge(p);
    return this.breaker.exec(async () => {
      const auth = Buffer.from(
        `${config.payments.razorpayKeyId}:${config.payments.razorpayKeySecret}`,
      ).toString("base64");
      const r = await fetch(
        `https://api.razorpay.com/v1/payments/${p.token}/capture`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            amount: Math.round(p.amount * 100),
            currency: "INR",
          }),
          signal: AbortSignal.timeout(10000),
        },
      );
      const j = await r.json();
      if (!r.ok) {
        if (r.status >= 500)
          throw new TransientGatewayError(
            j?.error?.description ?? "Razorpay unavailable",
          );
        throw new GatewayDeclined(j?.error?.description ?? "Declined");
      }
      return { providerPaymentId: j.id, status: "succeeded" };
    });
  }
}
class StripeGateway extends SimulatedGateway {
  constructor() {
    super("stripe");
  }
}
class CodGateway {
  name = "cod";
  async charge({ reference }) {
    return { providerPaymentId: `cod_${reference}`, status: "cod_pending" };
  }
  async refund({ amount }) {
    return {
      providerRef: `cod_rf_${crypto.randomUUID().slice(0, 8)}`,
      status: "succeeded",
      amount,
    };
  }
  verifyWebhook() {
    return false;
  }
}

const instances = {
  razorpay: new RazorpayGateway(),
  stripe: new StripeGateway(),
  cod: new CodGateway(),
};
export class PaymentGatewayFactory {
  /** card -> Stripe, upi / netbanking / wallet -> Razorpay, cod -> cash on delivery */
  static forMethod(method) {
    return method === "cod"
      ? instances.cod
      : method === "card"
        ? instances.stripe
        : instances.razorpay;
  }
  static byName(name) {
    return instances[name];
  }
}
