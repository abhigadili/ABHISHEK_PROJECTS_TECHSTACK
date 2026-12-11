/** Mounts every module router under /api/v1. Versioning: /api/v1 is the stable contract; /api/v2 (products keyset pagination) shows how a breaking change ships side by side. */
import express from "express";
import { authRoutes } from "../modules/auth/auth.routes.js";
import { userRoutes } from "../modules/users/users.routes.js";
import { sellerRoutes } from "../modules/sellers/sellers.routes.js";
import {
  categoryRoutes,
  brandRoutes,
} from "../modules/categories/categories.routes.js";
import { productRoutes } from "../modules/products/products.routes.js";
import { searchRoutes } from "../modules/search/search.routes.js";
import { inventoryRoutes } from "../modules/inventory/inventory.routes.js";
import { cartRoutes } from "../modules/cart/cart.routes.js";
import { wishlistRoutes } from "../modules/wishlist/wishlist.routes.js";
import { couponRoutes } from "../modules/coupons/coupons.routes.js";
import { orderRoutes } from "../modules/orders/orders.routes.js";
import { paymentRoutes } from "../modules/payments/payments.routes.js";
import { shippingRoutes } from "../modules/shipping/shipping.routes.js";
import { reviewRoutes } from "../modules/reviews/reviews.routes.js";
import { returnRoutes } from "../modules/returns/returns.routes.js";
import { notificationRoutes } from "../modules/notifications/notifications.routes.js";
import { analyticsRoutes } from "../modules/analytics/analytics.routes.js";
import { adminRoutes } from "../modules/admin/admin.routes.js";
import { systemRoutes } from "../modules/system/system.routes.js";
import { v2ProductRoutes } from "../modules/products/products.v2.routes.js";

export function v1Router() {
  const r = express.Router();
  for (const f of [
    authRoutes,
    userRoutes,
    sellerRoutes,
    categoryRoutes,
    brandRoutes,
    productRoutes,
    searchRoutes,
    inventoryRoutes,
    cartRoutes,
    wishlistRoutes,
    couponRoutes,
    orderRoutes,
    paymentRoutes,
    shippingRoutes,
    reviewRoutes,
    returnRoutes,
    notificationRoutes,
    analyticsRoutes,
    adminRoutes,
    systemRoutes,
  ])
    r.use(f());
  return r;
}
export const v2Router = () => v2ProductRoutes();
