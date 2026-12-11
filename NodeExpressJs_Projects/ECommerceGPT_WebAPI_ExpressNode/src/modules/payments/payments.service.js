/**
 * Payments: gateway charge with retry + circuit breaker, idempotent operations, transaction ledger, COD, webhook handling (HMAC verified), refunds.
 * Events published: payment.succeeded / payment.failed / refund.completed (the Order module reacts).
 */
import { Op } from "sequelize";
import {
  PaymentGatewayFactory,
  TransientGatewayError,
  GatewayDeclined,
} from "../../integrations/payment/gateways.js";
import { retry } from "../../utils/resilience.js";
import { withLock } from "../../utils/lock.js";
import { hmacSha256 } from "../../utils/crypto.js";
import { round2 } from "../../utils/money.js";
import {
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from "../../errors/AppError.js";
import { EVENTS, PAYMENT_STATUS as PS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { isStaff } from "../../middleware/auth.js";
import { logger } from "../../config/logger.js";
import { BaseRepository } from "../../repositories/BaseRepository.js";

const paymentDto = (p) => ({
  id: p.id,
  groupNumber: p.groupNumber,
  method: p.method,
  provider: p.provider,
  amount: Number(p.amount),
  currency: p.currency,
  status: p.status,
  providerPaymentId: p.providerPaymentId,
  failureReason: p.failureReason,
  attempts: p.attempts,
  paidAt: p.paidAt,
  refundedAmount: Number(p.refundedAmount),
  createdAt: p.createdAt,
  ...(p.transactions
    ? {
        transactions: p.transactions.map((t) => ({
          id: t.id,
          type: t.type,
          amount: Number(t.amount),
          status: t.status,
          providerRef: t.providerRef,
          attempt: t.attempt,
          createdAt: t.createdAt,
        })),
      }
    : {}),
  ...(p.refunds ? { refunds: p.refunds.map(refundDto) } : {}),
});
const refundDto = (r) => ({
  id: r.id,
  paymentId: r.paymentId,
  orderNumber: r.orderNumber,
  returnId: r.returnId,
  amount: Number(r.amount),
  reason: r.reason,
  status: r.status,
  providerRef: r.providerRef,
  createdAt: r.createdAt,
});

export class PaymentService {
  constructor({ models, settingsService }) {
    this.m = models.payment;
    this.settings = settingsService;
  }

  /**
   * Charge a checkout (order group). Idempotent: the same (user, idempotencyKey) returns the earlier payment without charging again.
   * @returns {Promise<{payment, outcome:'succeeded'|'failed'|'cod_pending'|'requires_action'}>}
   */
  async charge({ groupNumber, userId, amount, method, token, idempotencyKey }) {
    return withLock(
      `payment:${groupNumber}`,
      async () => {
        if (idempotencyKey) {
          const prev = await this.m.Payment.findOne({
            where: { userId, idempotencyKey },
          });
          if (prev)
            return {
              payment: paymentDto(prev),
              outcome:
                prev.status === PS.SUCCEEDED
                  ? "succeeded"
                  : prev.status === PS.FAILED
                    ? "failed"
                    : prev.status,
              replayed: true,
            };
        }
        if (method === "cod") {
          const max = await this.settings.get("cod_max_amount", 50000);
          if (amount > max)
            throw new BusinessRuleError(
              `Cash on delivery is available up to ${max}`,
            );
        }
        const gateway = PaymentGatewayFactory.forMethod(method);
        const payment = await this.m.Payment.create({
          groupNumber,
          userId,
          method,
          provider: gateway.name,
          amount,
          status: PS.PENDING,
          idempotencyKey: idempotencyKey ?? null,
        });
        const reference = idempotencyKey ?? `${groupNumber}`;
        let attempt = 0;
        try {
          const res = await retry(
            async () => {
              attempt++;
              await payment.update({ attempts: attempt });
              try {
                const r = await gateway.charge({
                  amount,
                  currency: "INR",
                  method,
                  token,
                  reference,
                });
                await this.m.Transaction.create({
                  paymentId: payment.id,
                  type: "charge",
                  amount,
                  status: r.status,
                  providerRef: r.providerPaymentId,
                  attempt,
                  raw: r,
                });
                return r;
              } catch (e) {
                await this.m.Transaction.create({
                  paymentId: payment.id,
                  type: "charge",
                  amount,
                  status: "failed",
                  attempt,
                  raw: { error: e.message, transient: !!e.transient },
                });
                throw e;
              }
            },
            {
              retries: 3,
              baseMs: 150,
              factor: 2,
              shouldRetry: (e) => e instanceof TransientGatewayError,
              name: `payment ${groupNumber}`,
            },
          );
          const status =
            res.status === "cod_pending"
              ? PS.COD_PENDING
              : res.status === "authorized"
                ? PS.AUTHORIZED
                : PS.SUCCEEDED;
          await payment.update({
            status,
            providerPaymentId: res.providerPaymentId,
            paidAt: status === PS.SUCCEEDED ? new Date() : null,
          });
          if (status === PS.SUCCEEDED)
            eventBus.publish(EVENTS.PAYMENT_SUCCEEDED, {
              groupNumber,
              paymentId: payment.id,
              userId,
              amount,
              method,
            });
          return {
            payment: paymentDto(payment),
            outcome:
              status === PS.SUCCEEDED
                ? "succeeded"
                : status === PS.AUTHORIZED
                  ? "requires_action"
                  : "cod_pending",
          };
        } catch (e) {
          const reason =
            e instanceof GatewayDeclined
              ? e.message
              : e instanceof TransientGatewayError
                ? `Payment service unavailable after ${attempt} attempts`
                : e.code === "CIRCUIT_OPEN"
                  ? "Payment gateway is temporarily unavailable"
                  : "Payment could not be processed";
          if (
            !(e instanceof GatewayDeclined) &&
            !(e instanceof TransientGatewayError) &&
            e.code !== "CIRCUIT_OPEN"
          )
            logger.error("payment error: " + e.message, { stack: e.stack });
          await payment.update({ status: PS.FAILED, failureReason: reason });
          eventBus.publish(EVENTS.PAYMENT_FAILED, {
            groupNumber,
            paymentId: payment.id,
            userId,
            amount,
            method,
            reason,
          });
          return { payment: paymentDto(payment), outcome: "failed", reason };
        }
      },
      { ttlMs: 30000, waitMs: 5000 },
    );
  }
  /** COD collected on delivery, or a 3-D-Secure style authorisation completed. */
  async markPaid(groupNumber, actor) {
    const p = await this.m.Payment.findOne({
      where: {
        groupNumber,
        status: { [Op.in]: [PS.COD_PENDING, PS.AUTHORIZED] },
      },
    });
    if (!p)
      throw new NotFoundError("No payment awaiting collection for this order");
    await p.update({ status: PS.SUCCEEDED, paidAt: new Date() });
    await this.m.Transaction.create({
      paymentId: p.id,
      type: "capture",
      amount: p.amount,
      status: "succeeded",
      providerRef: p.providerPaymentId,
      raw: { by: actor?.id },
    });
    eventBus.publish(EVENTS.PAYMENT_SUCCEEDED, {
      groupNumber,
      paymentId: p.id,
      userId: p.userId,
      amount: Number(p.amount),
      method: p.method,
    });
    return paymentDto(p);
  }
  async verify(groupNumber, user) {
    const p = await this.#forGroup(groupNumber, user);
    const t = await this.m.Transaction.create({
      paymentId: p.id,
      type: "verify",
      amount: p.amount,
      status: p.status,
      providerRef: p.providerPaymentId,
    });
    void t;
    return {
      groupNumber,
      status: p.status,
      verified: p.status === PS.SUCCEEDED,
      providerPaymentId: p.providerPaymentId,
      paidAt: p.paidAt,
    };
  }

  async #forGroup(groupNumber, user, include = []) {
    const p = await this.m.Payment.findOne({
      where: { groupNumber },
      order: [["id", "DESC"]],
      include,
    });
    if (!p) throw new NotFoundError("Payment not found");
    if (user && !isStaff(user) && p.userId !== user.id)
      throw new ForbiddenError();
    return p;
  }
  async getByGroup(groupNumber, user) {
    return paymentDto(
      await this.#forGroup(groupNumber, user, [
        { model: this.m.Transaction, as: "transactions" },
        { model: this.m.Refund, as: "refunds" },
      ]),
    );
  }
  async history(user, { page = 1, pageSize = 20 }) {
    const r = await new BaseRepository(this.m.Payment).paginate({
      where: { userId: user.id },
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map(paymentDto), meta: r.meta };
  }
  async search({ status, method, q, page = 1, pageSize = 20 }) {
    const where = {};
    if (status) where.status = status;
    if (method) where.method = method;
    if (q) where.groupNumber = { [Op.like]: `%${q}%` };
    const r = await new BaseRepository(this.m.Payment).paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map(paymentDto), meta: r.meta };
  }
  async transactions(user, { page = 1, pageSize = 30 }) {
    const ids = (
      await this.m.Payment.findAll({
        where: { userId: user.id },
        attributes: ["id"],
      })
    ).map((p) => p.id);
    const r = await new BaseRepository(this.m.Transaction).paginate({
      where: { paymentId: ids },
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map((t) => t.toJSON()), meta: r.meta };
  }

  // ------------------------------------------------------------------ refunds
  /** Idempotent per (idempotencyKey): a retried refund request never refunds twice. */
  async refund({
    groupNumber,
    amount,
    reason,
    orderNumber,
    orderId,
    returnId,
    actor,
    idempotencyKey,
  }) {
    return withLock(
      `refund:${groupNumber}`,
      async () => {
        if (idempotencyKey) {
          const prev = await this.m.Refund.findOne({
            where: { idempotencyKey },
          });
          if (prev) return refundDto(prev);
        }
        const p = await this.m.Payment.findOne({
          where: {
            groupNumber,
            status: { [Op.in]: [PS.SUCCEEDED, PS.PARTIALLY_REFUNDED] },
          },
          order: [["id", "DESC"]],
        });
        if (!p) {
          if (
            await this.m.Payment.findOne({
              where: {
                groupNumber,
                status: { [Op.in]: [PS.COD_PENDING, PS.PENDING] },
              },
            })
          )
            return {
              skipped: true,
              reason: "Nothing was collected, no refund needed",
            };
          throw new BusinessRuleError(
            "This order has no completed payment to refund",
          );
        }
        const refundable = round2(Number(p.amount) - Number(p.refundedAmount));
        if (amount > refundable + 0.001)
          throw new BusinessRuleError(
            `Refund exceeds the refundable balance of ${refundable}`,
          );
        const refund = await this.m.Refund.create({
          paymentId: p.id,
          orderId,
          orderNumber,
          returnId,
          amount,
          reason,
          initiatedBy: actor?.id,
          status: "initiated",
          idempotencyKey: idempotencyKey ?? null,
        });
        try {
          const g = PaymentGatewayFactory.byName(p.provider);
          const r = await retry(
            () => g.refund({ providerPaymentId: p.providerPaymentId, amount }),
            {
              retries: 3,
              baseMs: 100,
              shouldRetry: (e) => e instanceof TransientGatewayError,
              name: "refund",
            },
          );
          await refund.update({
            status: "succeeded",
            providerRef: r.providerRef,
          });
          const total = round2(Number(p.refundedAmount) + amount);
          await p.update({
            refundedAmount: total,
            status:
              total >= Number(p.amount) - 0.001
                ? PS.REFUNDED
                : PS.PARTIALLY_REFUNDED,
          });
          await this.m.Transaction.create({
            paymentId: p.id,
            type: "refund",
            amount,
            status: "succeeded",
            providerRef: r.providerRef,
            raw: { reason },
          });
          eventBus.publish(EVENTS.REFUND_COMPLETED, {
            groupNumber,
            orderNumber,
            orderId,
            returnId,
            refundId: refund.id,
            amount,
            userId: p.userId,
          });
          return refundDto(refund);
        } catch (e) {
          await refund.update({ status: "failed" });
          logger.error("refund failed: " + e.message);
          throw new ConflictError(
            "The refund could not be processed right now; it can be retried safely",
          );
        }
      },
      { ttlMs: 20000, waitMs: 4000 },
    );
  }
  async listRefunds({ status, page = 1, pageSize = 20 }) {
    const r = await new BaseRepository(this.m.Refund).paginate({
      where: status ? { status } : {},
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map(refundDto), meta: r.meta };
  }

  // ------------------------------------------------------------------ webhooks (HMAC-SHA256 over the raw body)
  async handleWebhook(provider, rawBody, signature) {
    const gateway = PaymentGatewayFactory.byName(provider);
    if (!gateway) throw new NotFoundError("Unknown provider");
    const valid = gateway.verifyWebhook(rawBody, signature);
    let evt;
    try {
      evt = JSON.parse(rawBody);
    } catch {
      throw new BusinessRuleError("Webhook body is not valid JSON");
    }
    const id = evt.id ?? `evt_${hmacSha256("id", rawBody).slice(0, 20)}`;
    const dup = await this.m.PaymentWebhook.findOne({ where: { eventId: id } });
    if (dup) return { status: "duplicate", processed: false }; // providers retry deliveries: ignore repeats
    const hook = await this.m.PaymentWebhook.create({
      provider,
      eventId: id,
      eventType: evt.type ?? "unknown",
      payload: evt,
      signatureValid: valid,
      status: "received",
    });
    if (!valid) {
      await hook.update({ status: "ignored", error: "invalid signature" });
      throw new ForbiddenError("Invalid webhook signature");
    }
    try {
      const group = evt.data?.groupNumber;
      if (evt.type === "payment.captured" && group) {
        const p = await this.m.Payment.findOne({
          where: {
            groupNumber: group,
            status: { [Op.in]: [PS.PENDING, PS.AUTHORIZED, PS.COD_PENDING] },
          },
        });
        if (p) {
          await p.update({ status: PS.SUCCEEDED, paidAt: new Date() });
          eventBus.publish(EVENTS.PAYMENT_SUCCEEDED, {
            groupNumber: group,
            paymentId: p.id,
            userId: p.userId,
            amount: Number(p.amount),
            method: p.method,
          });
        }
      } else if (evt.type === "payment.failed" && group) {
        const p = await this.m.Payment.findOne({
          where: {
            groupNumber: group,
            status: { [Op.in]: [PS.PENDING, PS.AUTHORIZED] },
          },
        });
        if (p) {
          await p.update({
            status: PS.FAILED,
            failureReason: evt.data?.reason ?? "Failed (webhook)",
          });
          eventBus.publish(EVENTS.PAYMENT_FAILED, {
            groupNumber: group,
            paymentId: p.id,
            userId: p.userId,
            reason: evt.data?.reason,
          });
        }
      } else {
        await hook.update({ status: "ignored", processedAt: new Date() });
        return { status: "ignored", processed: false };
      }
      await hook.update({ status: "processed", processedAt: new Date() });
      return { status: "processed", processed: true };
    } catch (e) {
      await hook.update({ status: "failed", error: e.message.slice(0, 290) });
      throw e;
    }
  }
  async webhooks({ page = 1, pageSize = 20 }) {
    const r = await new BaseRepository(this.m.PaymentWebhook).paginate({
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map((w) => w.toJSON()), meta: r.meta };
  }
  async stats() {
    const rows = await this.m.Payment.sequelize.query(
      "SELECT * FROM v_payment_summary",
      { type: "SELECT" },
    );
    const byStatus = {};
    const byMethod = {};
    let collected = 0;
    let refunded = 0;
    for (const r of rows) {
      byStatus[r.status] = (byStatus[r.status] ?? 0) + Number(r.payments);
      byMethod[r.method] = (byMethod[r.method] ?? 0) + Number(r.payments);
      if (
        r.status === PS.SUCCEEDED ||
        r.status === PS.PARTIALLY_REFUNDED ||
        r.status === PS.REFUNDED
      )
        collected += Number(r.amount);
      refunded += Number(r.refunded);
    }
    return {
      byStatus,
      byMethod,
      collected: round2(collected),
      refunded: round2(refunded),
      net: round2(collected - refunded),
    };
  }
}
