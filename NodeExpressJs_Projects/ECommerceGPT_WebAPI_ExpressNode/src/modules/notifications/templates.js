/** Message templates (subject/text per event). `render(template, data)` -> { title, body, channels }. */
const inr = (n) => `Rs. ${Number(n).toFixed(2)}`;
const T = {
  welcome: (d) => ({
    title: "Welcome to ECommerce GPT",
    body: `Hi ${d.name}, your account is ready. Happy shopping!`,
    channels: ["in_app", "email"],
  }),
  verify_email: (d) => ({
    title: "Verify your email",
    body: `Use this token to verify your email: ${d.token}`,
    channels: ["email"],
  }),
  password_reset: (d) => ({
    title: "Reset your password",
    body: `Use this token to reset your password (valid 30 minutes): ${d.token}`,
    channels: ["email"],
  }),
  reset_password: (d) => ({
    title: "Reset your password",
    body: `Use this token to reset your password (valid 30 minutes): ${d.token}`,
    channels: ["email"],
  }),
  order_placed: (d) => ({
    title: `Order ${d.orderNumber} placed`,
    body: `We received your order ${d.orderNumber} worth ${inr(d.total)}.`,
    channels: ["in_app", "email", "sms"],
  }),
  order_confirmed: (d) => ({
    title: `Order ${d.orderNumber} confirmed`,
    body: `Payment received. Your order ${d.orderNumber} is confirmed.`,
    channels: ["in_app", "email"],
  }),
  order_status: (d) => ({
    title: `Order ${d.orderNumber} is ${String(d.status).replace(/_/g, " ")}`,
    body: `Your order ${d.orderNumber} is now ${String(d.status).replace(/_/g, " ")}.${d.trackingNumber ? ` Tracking: ${d.trackingNumber}.` : ""}`,
    channels: [
      "in_app",
      "push",
      ...(["out_for_delivery", "delivered"].includes(d.status) ? ["sms"] : []),
    ],
  }),
  order_cancelled: (d) => ({
    title: `Order ${d.orderNumber} cancelled`,
    body: `Your order ${d.orderNumber} was cancelled.${d.refunded ? " A refund has been initiated." : ""}`,
    channels: ["in_app", "email"],
  }),
  payment_failed: (d) => ({
    title: "Payment failed",
    body: `Payment for ${d.groupNumber} failed: ${d.reason ?? "unknown reason"}.`,
    channels: ["in_app", "email"],
  }),
  refund_completed: (d) => ({
    title: "Refund processed",
    body: `We refunded ${inr(d.amount)} for ${d.orderNumber ?? d.groupNumber}.`,
    channels: ["in_app", "email", "sms"],
  }),
  shipment_update: (d) => ({
    title: `Shipment ${String(d.status).replace(/_/g, " ")}`,
    body: `Shipment ${d.trackingNumber} (${d.carrier}) is ${String(d.status).replace(/_/g, " ")}.`,
    channels: ["in_app"],
  }),
  return_status: (d) => ({
    title: `Return ${d.returnNumber} ${String(d.status).replace(/_/g, " ")}`,
    body: `Your return ${d.returnNumber} for order ${d.orderNumber} is ${String(d.status).replace(/_/g, " ")}.${d.note ? ` ${d.note}` : ""}`,
    channels: ["in_app", "email"],
  }),
  wishlist_price_drop: (d) => ({
    title: `Price drop: ${d.productName}`,
    body: `${d.productName} fell from ${inr(d.oldPrice)} to ${inr(d.newPrice)} (${d.savedPercent}% off).`,
    channels: ["in_app", "email", "push"],
  }),
  wishlist_back_in_stock: (d) => ({
    title: `Back in stock: ${d.productName}`,
    body: `${d.productName} is available again at ${inr(d.price)}.`,
    channels: ["in_app", "email", "push"],
  }),
  low_stock: (d) => ({
    title: "Low stock alert",
    body: `Variant ${d.variantId} (product ${d.productId}) has only ${d.available} unit(s) left (reorder level ${d.reorderLevel}).`,
    channels: ["in_app", "email"],
  }),
  seller_applied: (d) => ({
    title: "Seller application received",
    body: `Thanks! ${d.businessName} is under review.`,
    channels: ["in_app", "email"],
  }),
  seller_approved: (d) => ({
    title: "You are now a seller",
    body: `${d.businessName} was approved. Log in again to refresh your access.`,
    channels: ["in_app", "email"],
  }),
  seller_rejected: (d) => ({
    title: "Seller application rejected",
    body: `${d.businessName}: ${d.reason ?? "not approved"}.`,
    channels: ["in_app", "email"],
  }),
  seller_suspended: (d) => ({
    title: "Seller account suspended",
    body: `${d.businessName}: ${d.reason ?? "suspended"}.`,
    channels: ["in_app", "email"],
  }),
};
export const render = (template, data) => {
  const t = T[template];
  if (!t) throw new Error(`Unknown notification template ${template}`);
  return t(data ?? {});
};
export const templateNames = Object.keys(T);
