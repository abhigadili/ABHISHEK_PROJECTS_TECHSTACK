/** ecommerce_gpt_shipping_db: shipments, delivery_partners, tracking_events */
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
export function initShippingModels(sq) {
  const DeliveryPartner = define(sq, "DeliveryPartner", "delivery_partners", {
    code: req(S(30), { unique: true }),
    name: req(S(100)),
    baseFee: money(),
    perKgFee: money(),
    expressMultiplier: req(T.DECIMAL(4, 2), { defaultValue: 1.8 }),
    etaDaysStandard: req(T.INTEGER, { defaultValue: 5 }),
    etaDaysExpress: req(T.INTEGER, { defaultValue: 2 }),
    supportsCod: bool(true),
    isActive: bool(true),
    trackingUrlTemplate: opt(S(300)),
    serviceableStates: json(),
  });
  const Shipment = define(
    sq,
    "Shipment",
    "shipments",
    {
      orderId: req(T.INTEGER),
      orderNumber: req(S(40)),
      userId: opt(T.INTEGER),
      partnerId: req(T.INTEGER),
      trackingNumber: req(S(60), { unique: true }),
      type: req(T.ENUM("forward", "return"), { defaultValue: "forward" }),
      status: req(S(30), { defaultValue: "created" }),
      fromAddress: json(),
      toAddress: json(),
      weightKg: req(T.DECIMAL(8, 3), { defaultValue: 0.5 }),
      fee: money(),
      method: req(S(20), { defaultValue: "standard" }),
      estimatedDelivery: opt(T.DATE),
      deliveredAt: opt(T.DATE),
      returnId: opt(T.INTEGER),
    },
    { indexes: [{ fields: ["order_id"] }, { fields: ["status"] }] },
  );
  const TrackingEvent = define(
    sq,
    "TrackingEvent",
    "tracking_events",
    {
      shipmentId: req(T.INTEGER),
      status: req(S(30)),
      location: opt(S(120)),
      description: opt(S(300)),
      occurredAt: req(T.DATE, { defaultValue: T.NOW }),
    },
    { updatedAt: false, indexes: [{ fields: ["shipment_id"] }] },
  );
  DeliveryPartner.hasMany(Shipment, { foreignKey: "partnerId" });
  Shipment.belongsTo(DeliveryPartner, {
    foreignKey: "partnerId",
    as: "partner",
  });
  Shipment.hasMany(TrackingEvent, {
    foreignKey: "shipmentId",
    as: "events",
    onDelete: "CASCADE",
  });
  TrackingEvent.belongsTo(Shipment, { foreignKey: "shipmentId" });
  return { DeliveryPartner, Shipment, TrackingEvent };
}
