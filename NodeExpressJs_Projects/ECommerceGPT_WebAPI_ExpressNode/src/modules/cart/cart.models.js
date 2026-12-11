/** ecommerce_gpt_cart_db: carts, cart_items (guest + registered carts) */
import { T, S, req, opt, define } from "../../config/modelHelpers.js";
export function initCartModels(sq) {
  const Cart = define(
    sq,
    "Cart",
    "carts",
    {
      userId: opt(T.INTEGER),
      guestToken: opt(S(64), { unique: true }),
      status: req(T.ENUM("active", "merged", "converted", "expired"), {
        defaultValue: "active",
      }),
      couponCode: opt(S(40)),
      expiresAt: req(T.DATE),
      currency: req(S(3), { defaultValue: "INR" }),
    },
    {
      indexes: [
        { fields: ["user_id", "status"] },
        { fields: ["status", "expires_at"] },
      ],
    },
  );
  const CartItem = define(
    sq,
    "CartItem",
    "cart_items",
    {
      cartId: req(T.INTEGER),
      productId: req(T.INTEGER),
      variantId: req(T.INTEGER),
      quantity: req(T.INTEGER, { defaultValue: 1 }),
      unitPriceSnapshot: req(T.DECIMAL(12, 2), { defaultValue: 0 }),
    },
    { indexes: [{ unique: true, fields: ["cart_id", "variant_id"] }] },
  );
  Cart.hasMany(CartItem, {
    foreignKey: "cartId",
    as: "items",
    onDelete: "CASCADE",
  });
  CartItem.belongsTo(Cart, { foreignKey: "cartId" });
  return { Cart, CartItem };
}
