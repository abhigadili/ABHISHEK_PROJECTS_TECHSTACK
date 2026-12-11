/** ecommerce_gpt_payment_db: payments, transactions, payment_webhooks, refunds */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  money,
  define,
} from "../../config/modelHelpers.js";
export function initPaymentModels(sq) {
  const Payment = define(
    sq,
    "Payment",
    "payments",
    {
      groupNumber: req(S(40)),
      userId: req(T.INTEGER),
      method: req(S(20)),
      provider: req(S(30)),
      amount: money(),
      currency: req(S(3), { defaultValue: "INR" }),
      status: req(S(30), { defaultValue: "pending" }),
      providerPaymentId: opt(S(80)),
      idempotencyKey: opt(S(80)),
      failureReason: opt(S(300)),
      attempts: req(T.INTEGER, { defaultValue: 0 }),
      paidAt: opt(T.DATE),
      refundedAmount: money(),
    },
    {
      version: true,
      indexes: [
        { fields: ["group_number"] },
        { fields: ["user_id"] },
        { unique: true, fields: ["user_id", "idempotency_key"] },
      ],
    },
  );
  const Transaction = define(
    sq,
    "Transaction",
    "transactions",
    {
      paymentId: req(T.INTEGER),
      type: req(T.ENUM("charge", "capture", "refund", "void", "verify")),
      amount: money(),
      status: req(S(20)),
      providerRef: opt(S(80)),
      attempt: req(T.INTEGER, { defaultValue: 1 }),
      raw: json(),
    },
    { updatedAt: false, indexes: [{ fields: ["payment_id"] }] },
  );
  const PaymentWebhook = define(sq, "PaymentWebhook", "payment_webhooks", {
    provider: req(S(30)),
    eventId: req(S(80), { unique: true }),
    eventType: req(S(60)),
    payload: json(),
    signatureValid: bool(false),
    status: req(T.ENUM("received", "processed", "ignored", "failed"), {
      defaultValue: "received",
    }),
    processedAt: opt(T.DATE),
    error: opt(S(300)),
  });
  const Refund = define(
    sq,
    "Refund",
    "refunds",
    {
      paymentId: req(T.INTEGER),
      orderId: opt(T.INTEGER),
      orderNumber: opt(S(40)),
      returnId: opt(T.INTEGER),
      amount: money(),
      reason: opt(S(300)),
      status: req(T.ENUM("initiated", "succeeded", "failed"), {
        defaultValue: "initiated",
      }),
      providerRef: opt(S(80)),
      initiatedBy: opt(T.INTEGER),
      idempotencyKey: opt(S(80), { unique: true }),
    },
    { indexes: [{ fields: ["payment_id"] }] },
  );
  Payment.hasMany(Transaction, {
    foreignKey: "paymentId",
    as: "transactions",
    onDelete: "CASCADE",
  });
  Transaction.belongsTo(Payment, { foreignKey: "paymentId" });
  Payment.hasMany(Refund, { foreignKey: "paymentId", as: "refunds" });
  Refund.belongsTo(Payment, { foreignKey: "paymentId" });
  return { Payment, Transaction, PaymentWebhook, Refund };
}
