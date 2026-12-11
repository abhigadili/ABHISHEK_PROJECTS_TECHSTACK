/** Composition of all Sequelize models: each module's models are initialised on ITS OWN database connection. */
import { getDb } from "./database.js";
import { initUserModels } from "../modules/users/users.models.js";
import { initCatalogModels } from "../modules/products/products.models.js";
import { initInventoryModels } from "../modules/inventory/inventory.models.js";
import { initCartModels } from "../modules/cart/cart.models.js";
import { initWishlistModels } from "../modules/wishlist/wishlist.models.js";
import { initOrderModels } from "../modules/orders/orders.models.js";
import { initPaymentModels } from "../modules/payments/payments.models.js";
import { initShippingModels } from "../modules/shipping/shipping.models.js";
import { initMarketingModels } from "../modules/coupons/marketing.models.js";
import { initReviewModels } from "../modules/reviews/reviews.models.js";
import { initReturnModels } from "../modules/returns/returns.models.js";
import { initAdminModels } from "../modules/admin/admin.models.js";
import { initAnalyticsModels } from "../modules/analytics/analytics.models.js";

let cache;
export function getModels() {
  return (cache ??= {
    user: initUserModels(getDb("user")),
    catalog: initCatalogModels(getDb("catalog")),
    inventory: initInventoryModels(getDb("inventory")),
    cart: initCartModels(getDb("cart")),
    wishlist: initWishlistModels(getDb("wishlist")),
    order: initOrderModels(getDb("order")),
    payment: initPaymentModels(getDb("payment")),
    shipping: initShippingModels(getDb("shipping")),
    marketing: initMarketingModels(getDb("marketing")),
    review: initReviewModels(getDb("review")),
    return: initReturnModels(getDb("return")),
    admin: initAdminModels(getDb("admin")),
    analytics: initAnalyticsModels(getDb("analytics")),
  });
}
