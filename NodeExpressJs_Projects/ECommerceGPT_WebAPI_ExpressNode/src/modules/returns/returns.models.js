/** ecommerce_gpt_return_db: return_requests, return_items, return_status_history */
import { T, S, req, opt, money, define } from "../../config/modelHelpers.js";
export function initReturnModels(sq) {
  const ReturnRequest = define(
    sq,
    "ReturnRequest",
    "return_requests",
    {
      returnNumber: req(S(40), { unique: true }),
      orderId: req(T.INTEGER),
      orderNumber: req(S(40)),
      userId: req(T.INTEGER),
      sellerId: opt(T.INTEGER),
      status: req(S(30), { defaultValue: "requested" }),
      reasonCode: req(S(30)),
      description: opt(S(600)),
      refundAmount: money(),
      approvedBy: opt(T.INTEGER),
      decisionNote: opt(S(300)),
      pickupShipmentId: opt(T.INTEGER),
      refundId: opt(T.INTEGER),
    },
    {
      indexes: [
        { fields: ["order_id"] },
        { fields: ["user_id"] },
        { fields: ["status"] },
      ],
    },
  );
  const ReturnItem = define(sq, "ReturnItem", "return_items", {
    returnId: req(T.INTEGER),
    orderItemId: req(T.INTEGER),
    productId: req(T.INTEGER),
    variantId: req(T.INTEGER),
    warehouseId: opt(T.INTEGER),
    quantity: req(T.INTEGER),
    itemCondition: opt(S(30)),
    refundAmount: money(),
  });
  const ReturnStatusHistory = define(
    sq,
    "ReturnStatusHistory",
    "return_status_history",
    {
      returnId: req(T.INTEGER),
      fromStatus: opt(S(30)),
      toStatus: req(S(30)),
      note: opt(S(300)),
      changedBy: opt(T.INTEGER),
    },
    { updatedAt: false },
  );
  ReturnRequest.hasMany(ReturnItem, {
    foreignKey: "returnId",
    as: "items",
    onDelete: "CASCADE",
  });
  ReturnItem.belongsTo(ReturnRequest, { foreignKey: "returnId" });
  ReturnRequest.hasMany(ReturnStatusHistory, {
    foreignKey: "returnId",
    as: "history",
    onDelete: "CASCADE",
  });
  ReturnStatusHistory.belongsTo(ReturnRequest, { foreignKey: "returnId" });
  return { ReturnRequest, ReturnItem, ReturnStatusHistory };
}
