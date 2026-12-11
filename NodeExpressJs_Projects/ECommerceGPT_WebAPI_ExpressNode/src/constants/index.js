/** Application-wide constants (no magic strings in the business code). */
export const DB_KEYS = Object.freeze([
  "user",
  "catalog",
  "inventory",
  "cart",
  "wishlist",
  "order",
  "payment",
  "shipping",
  "marketing",
  "review",
  "return",
  "admin",
  "analytics",
]);

export const ROLES = Object.freeze({
  ADMIN: "admin",
  MANAGER: "manager",
  SELLER: "seller",
  CUSTOMER: "customer",
});
export const STAFF_ROLES = Object.freeze([ROLES.ADMIN, ROLES.MANAGER]);

/** Permission catalogue: resource:action. Roles get a subset (see database/seeders). Admin implicitly has everything. */
export const PERMISSIONS = Object.freeze([
  "product:read",
  "product:write",
  "product:delete",
  "category:write",
  "brand:write",
  "inventory:read",
  "inventory:write",
  "warehouse:write",
  "order:read:any",
  "order:update",
  "order:cancel:any",
  "payment:read:any",
  "payment:refund",
  "shipping:read:any",
  "shipping:write",
  "coupon:read",
  "coupon:write",
  "promotion:write",
  "review:moderate",
  "return:read:any",
  "return:decide",
  "user:read",
  "user:write",
  "role:manage",
  "seller:approve",
  "report:read",
  "settings:write",
  "cms:write",
  "audit:read",
  "notification:send",
  "tax:write",
]);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.ADMIN]: PERMISSIONS,
  [ROLES.MANAGER]: PERMISSIONS.filter(
    (p) =>
      !["role:manage", "settings:write", "user:write", "audit:read"].includes(
        p,
      ),
  ),
  [ROLES.SELLER]: [
    "product:read",
    "product:write",
    "inventory:read",
    "inventory:write",
  ],
  [ROLES.CUSTOMER]: [],
});

export const ORDER_STATUS = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
  PARTIALLY_RETURNED: "partially_returned",
  PAYMENT_FAILED: "payment_failed",
});
/** Order lifecycle: allowed transitions (state machine). */
export const ORDER_TRANSITIONS = Object.freeze({
  pending: ["confirmed", "cancelled", "payment_failed"],
  payment_failed: ["cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: ["returned", "partially_returned"],
  partially_returned: ["returned"],
  cancelled: [],
  returned: [],
});

export const PAYMENT_METHODS = Object.freeze([
  "card",
  "upi",
  "netbanking",
  "wallet",
  "cod",
]);
export const PAYMENT_STATUS = Object.freeze({
  PENDING: "pending",
  AUTHORIZED: "authorized",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  REFUNDED: "refunded",
  PARTIALLY_REFUNDED: "partially_refunded",
  COD_PENDING: "cod_pending",
});
export const SHIPMENT_STATUS = Object.freeze({
  CREATED: "created",
  PICKED_UP: "picked_up",
  IN_TRANSIT: "in_transit",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  FAILED: "failed",
  RETURN_PICKUP: "return_pickup",
  RETURNED_TO_WAREHOUSE: "returned_to_warehouse",
});
export const RETURN_STATUS = Object.freeze({
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  PICKUP_SCHEDULED: "pickup_scheduled",
  RECEIVED: "received",
  REFUND_INITIATED: "refund_initiated",
  REFUNDED: "refunded",
  CLOSED: "closed",
});
export const RETURN_REASONS = Object.freeze([
  "damaged",
  "wrong_item",
  "not_as_described",
  "size_issue",
  "quality_issue",
  "changed_mind",
  "other",
]);
export const MOVEMENT_TYPES = Object.freeze([
  "receipt",
  "adjustment",
  "reservation",
  "release",
  "sale",
  "return",
  "transfer_in",
  "transfer_out",
]);

/** Kafka topics and RabbitMQ queues. */
export const TOPICS = Object.freeze({
  ORDERS: "gpt.orders",
  PAYMENTS: "gpt.payments",
  INVENTORY: "gpt.inventory",
  SHIPPING: "gpt.shipping",
  REVIEWS: "gpt.reviews",
  USERS: "gpt.users",
});
export const QUEUES = Object.freeze({
  EMAIL: "gpt.email",
  SMS: "gpt.sms",
  PUSH: "gpt.push",
  INVOICE: "gpt.invoice",
  REPORT: "gpt.report",
});
export const EVENTS = Object.freeze({
  USER_REGISTERED: "user.registered",
  ORDER_PLACED: "order.placed",
  ORDER_STATUS_CHANGED: "order.status_changed",
  ORDER_CANCELLED: "order.cancelled",
  PAYMENT_SUCCEEDED: "payment.succeeded",
  PAYMENT_FAILED: "payment.failed",
  REFUND_COMPLETED: "refund.completed",
  STOCK_LOW: "inventory.low_stock",
  STOCK_REPLENISHED: "inventory.replenished",
  SHIPMENT_STATUS: "shipment.status_changed",
  REVIEW_CHANGED: "review.changed",
  RETURN_STATUS: "return.status_changed",
  PRICE_CHANGED: "product.price_changed",
  NOTIFY: "notification.requested",
});
export const CACHE_TTL = Object.freeze({ short: 60, medium: 300, long: 3600 });
