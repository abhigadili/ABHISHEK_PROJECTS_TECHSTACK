/** ecommerce_gpt_order_db: order_groups, orders, order_items, order_status_history, invoices.
 *  A checkout creates ONE order_group (what the customer pays) and one ORDER PER SELLER (order splitting). */
import {
  T,
  S,
  req,
  opt,
  json,
  money,
  define,
} from "../../config/modelHelpers.js";
export function initOrderModels(sq) {
  const OrderGroup = define(
    sq,
    "OrderGroup",
    "order_groups",
    {
      groupNumber: req(S(40), { unique: true }),
      userId: req(T.INTEGER),
      userEmail: opt(S(190)),
      paymentMethod: req(S(20)),
      paymentStatus: req(S(30), { defaultValue: "pending" }),
      couponCode: opt(S(40)),
      subtotal: money(),
      discountTotal: money(),
      taxTotal: money(),
      shippingTotal: money(),
      grandTotal: money(),
      shippingAddress: req(T.JSON),
      billingAddress: json(),
      idempotencyKey: opt(S(80)),
      notes: opt(S(500)),
    },
    {
      indexes: [
        { unique: true, fields: ["user_id", "idempotency_key"] },
        { fields: ["user_id", "created_at"] },
      ],
    },
  );
  const Order = define(
    sq,
    "Order",
    "orders",
    {
      orderNumber: req(S(40), { unique: true }),
      groupId: req(T.INTEGER),
      userId: req(T.INTEGER),
      sellerId: opt(T.INTEGER),
      status: req(S(30), { defaultValue: "pending" }),
      subtotal: money(),
      discount: money(),
      taxCgst: money(),
      taxSgst: money(),
      taxIgst: money(),
      taxTotal: money(),
      shippingFee: money(),
      total: money(),
      couponCode: opt(S(40)),
      shippingAddress: req(T.JSON),
      shippingMethod: req(S(20), { defaultValue: "standard" }),
      trackingNumber: opt(S(60)),
      carrier: opt(S(60)),
      estimatedDelivery: opt(T.DATE),
      placedAt: opt(T.DATE),
      deliveredAt: opt(T.DATE),
      cancelledAt: opt(T.DATE),
      cancelReason: opt(S(300)),
      isGift: opt(T.BOOLEAN),
    },
    {
      version: true,
      indexes: [
        { fields: ["user_id", "created_at"] },
        { fields: ["seller_id", "status"] },
        { fields: ["status", "created_at"] },
        { fields: ["group_id"] },
      ],
    },
  );
  const OrderItem = define(
    sq,
    "OrderItem",
    "order_items",
    {
      orderId: req(T.INTEGER),
      productId: req(T.INTEGER),
      variantId: req(T.INTEGER),
      sellerId: opt(T.INTEGER),
      warehouseId: opt(T.INTEGER),
      sku: req(S(70)),
      name: req(S(260)),
      attributes: json({}),
      imageUrl: opt(S(600)),
      unitPrice: money(),
      quantity: req(T.INTEGER),
      discount: money(),
      taxRate: req(T.DECIMAL(5, 2), { defaultValue: 0 }),
      taxAmount: money(),
      lineTotal: money(),
      returnedQty: req(T.INTEGER, { defaultValue: 0 }),
    },
    { indexes: [{ fields: ["order_id"] }, { fields: ["product_id"] }] },
  );
  const OrderStatusHistory = define(
    sq,
    "OrderStatusHistory",
    "order_status_history",
    {
      orderId: req(T.INTEGER),
      fromStatus: opt(S(30)),
      toStatus: req(S(30)),
      note: opt(S(300)),
      changedBy: opt(T.INTEGER),
    },
    { updatedAt: false, indexes: [{ fields: ["order_id"] }] },
  );
  const Invoice = define(sq, "Invoice", "invoices", {
    orderId: req(T.INTEGER, { unique: true }),
    invoiceNumber: req(S(40), { unique: true }),
    issuedAt: req(T.DATE),
    total: money(),
    taxTotal: money(),
    filePath: opt(S(400)),
  });
  OrderGroup.hasMany(Order, { foreignKey: "groupId", as: "orders" });
  Order.belongsTo(OrderGroup, { foreignKey: "groupId", as: "group" });
  Order.hasMany(OrderItem, {
    foreignKey: "orderId",
    as: "items",
    onDelete: "CASCADE",
  });
  OrderItem.belongsTo(Order, { foreignKey: "orderId" });
  Order.hasMany(OrderStatusHistory, {
    foreignKey: "orderId",
    as: "history",
    onDelete: "CASCADE",
  });
  OrderStatusHistory.belongsTo(Order, { foreignKey: "orderId" });
  Order.hasOne(Invoice, { foreignKey: "orderId", as: "invoice" });
  Invoice.belongsTo(Order, { foreignKey: "orderId" });
  return { OrderGroup, Order, OrderItem, OrderStatusHistory, Invoice };
}
