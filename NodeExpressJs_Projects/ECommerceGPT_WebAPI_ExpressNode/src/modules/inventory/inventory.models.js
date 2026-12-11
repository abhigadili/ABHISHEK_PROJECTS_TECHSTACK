/** ecommerce_gpt_inventory_db: warehouses, stocks, stock_movements, stock_reservations. Stock uses OPTIMISTIC LOCKING (Sequelize `version`). */
import { T, S, req, opt, bool, define } from "../../config/modelHelpers.js";
export function initInventoryModels(sq) {
  const Warehouse = define(sq, "Warehouse", "warehouses", {
    code: req(S(20), { unique: true }),
    name: req(S(120)),
    line1: opt(S(200)),
    city: req(S(80)),
    state: req(S(80)),
    country: req(S(60), { defaultValue: "India" }),
    postalCode: opt(S(12)),
    isActive: bool(true),
    priority: req(T.INTEGER, { defaultValue: 1 }),
  });
  const Stock = define(
    sq,
    "Stock",
    "stocks",
    {
      variantId: req(T.INTEGER),
      productId: req(T.INTEGER),
      warehouseId: req(T.INTEGER),
      onHand: req(T.INTEGER, { defaultValue: 0 }),
      reserved: req(T.INTEGER, { defaultValue: 0 }),
      reorderLevel: req(T.INTEGER, { defaultValue: 5 }),
      shelf: opt(S(30)),
      available: {
        type: T.VIRTUAL,
        get() {
          return this.getDataValue("onHand") - this.getDataValue("reserved");
        },
      },
    },
    {
      version: true,
      indexes: [
        { unique: true, fields: ["variant_id", "warehouse_id"] },
        { fields: ["product_id"] },
      ],
    },
  );
  const StockMovement = define(
    sq,
    "StockMovement",
    "stock_movements",
    {
      stockId: req(T.INTEGER),
      variantId: req(T.INTEGER),
      productId: req(T.INTEGER),
      warehouseId: req(T.INTEGER),
      type: req(
        T.ENUM(
          "receipt",
          "adjustment",
          "reservation",
          "release",
          "sale",
          "return",
          "transfer_in",
          "transfer_out",
        ),
      ),
      quantity: req(T.INTEGER),
      balanceAfter: req(T.INTEGER),
      referenceType: opt(S(30)),
      referenceId: opt(S(60)),
      note: opt(S(300)),
      createdBy: opt(T.INTEGER),
    },
    {
      updatedAt: false,
      indexes: [
        { fields: ["variant_id", "created_at"] },
        { fields: ["reference_type", "reference_id"] },
      ],
    },
  );
  const StockReservation = define(
    sq,
    "StockReservation",
    "stock_reservations",
    {
      reference: req(S(60)),
      variantId: req(T.INTEGER),
      productId: req(T.INTEGER),
      warehouseId: req(T.INTEGER),
      quantity: req(T.INTEGER),
      status: req(T.ENUM("active", "committed", "released", "expired"), {
        defaultValue: "active",
      }),
      expiresAt: req(T.DATE),
    },
    {
      indexes: [
        { fields: ["reference"] },
        { fields: ["status", "expires_at"] },
      ],
    },
  );
  Warehouse.hasMany(Stock, { foreignKey: "warehouseId" });
  Stock.belongsTo(Warehouse, { foreignKey: "warehouseId", as: "warehouse" });
  Stock.hasMany(StockMovement, { foreignKey: "stockId" });
  StockMovement.belongsTo(Stock, { foreignKey: "stockId" });
  return { Warehouse, Stock, StockMovement, StockReservation };
}
