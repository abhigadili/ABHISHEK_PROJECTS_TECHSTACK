/** ecommerce_gpt_wishlist_db: wishlists, wishlist_items (multiple wishlists per user, shareable, price-drop + back-in-stock alerts) */
import { T, S, req, opt, bool, define } from "../../config/modelHelpers.js";
export function initWishlistModels(sq) {
  const Wishlist = define(
    sq,
    "Wishlist",
    "wishlists",
    {
      userId: req(T.INTEGER),
      name: req(S(100)),
      isDefault: bool(false),
      isPublic: bool(false),
      shareToken: opt(S(64), { unique: true }),
    },
    { indexes: [{ fields: ["user_id"] }] },
  );
  const WishlistItem = define(
    sq,
    "WishlistItem",
    "wishlist_items",
    {
      wishlistId: req(T.INTEGER),
      productId: req(T.INTEGER),
      variantId: opt(T.INTEGER),
      priceAtAdd: req(T.DECIMAL(12, 2), { defaultValue: 0 }),
      targetPrice: { type: T.DECIMAL(12, 2), allowNull: true },
      notifyPriceDrop: bool(true),
      notifyBackInStock: bool(true),
      lastNotifiedPrice: { type: T.DECIMAL(12, 2), allowNull: true },
      lastNotifiedAt: opt(T.DATE),
    },
    {
      indexes: [
        { unique: true, fields: ["wishlist_id", "product_id", "variant_id"] },
        { fields: ["product_id"] },
      ],
    },
  );
  Wishlist.hasMany(WishlistItem, {
    foreignKey: "wishlistId",
    as: "items",
    onDelete: "CASCADE",
  });
  WishlistItem.belongsTo(Wishlist, { foreignKey: "wishlistId" });
  return { Wishlist, WishlistItem };
}
