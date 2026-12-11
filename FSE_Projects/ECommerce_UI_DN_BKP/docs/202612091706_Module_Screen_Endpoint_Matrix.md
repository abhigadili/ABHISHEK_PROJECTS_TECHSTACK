# Module, Screen and Endpoint Matrix

Generated from the sources by `node tools/gen-matrix.mjs` (so it cannot drift). Routes: `/shop/*` storefront, `/account/*` account, `/admin/*` admin (including `/admin/explorer`), `/cart` and `/checkout/*` checkout, `/orders/*` orders, `/login` and `/register` shell.

| Unit | Screen / source | Operations used |
|---|---|---|
| React shell (:27000) | `app/Auth.tsx` | `POST /api/v1/auth/confirm-email`<br>`POST /api/v1/auth/register` |
| React shell (:27000) | `app/Header.tsx` | `GET /api/v1/cart`<br>`GET /api/v1/customers/me/wishlist`<br>`GET /api/v1/notifications/mine` |
| React storefront (:27001) | `app/Catalog.tsx` | `GET /api/v1/brands`<br>`GET /api/v1/categories`<br>`GET /api/v1/products` |
| React storefront (:27001) | `app/Home.tsx` | `GET /api/v1/categories`<br>`GET /api/v1/coupons/available`<br>`GET /api/v1/customers/me/wishlist`<br>`GET /api/v1/products` |
| React storefront (:27001) | `app/Lists.tsx` | `DELETE /api/v1/reviews/{id}`<br>`GET /api/v1/brands`<br>`GET /api/v1/categories`<br>`GET /api/v1/customers/me/wishlist`<br>`GET /api/v1/products/{id}`<br>`GET /api/v1/reviews/mine`<br>`POST /api/v1/products/price-check`<br>`PUT /api/v1/reviews/{id}` |
| React storefront (:27001) | `app/Product.tsx` | `DELETE /api/v1/reviews/{id}`<br>`GET /api/v1/inventory/availability`<br>`GET /api/v1/products/{id}`<br>`GET /api/v1/reviews/product/{productId}`<br>`GET /api/v1/reviews/product/{productId}/summary`<br>`GET /api/v1/shipments/rates`<br>`POST /api/v1/reviews/product/{productId}`<br>`POST /api/v1/reviews/{id}/helpful`<br>`PUT /api/v1/reviews/{id}` |
| React storefront (:27001) | `app/shared.tsx` | `DELETE /api/v1/customers/me/wishlist/{productId}`<br>`POST /api/v1/cart/items`<br>`POST /api/v1/customers/me/wishlist` |
| Angular account (:27002) | `app/addresses.ts` | `DELETE /api/v1/customers/me/addresses/{id}`<br>`GET /api/v1/customers/me/addresses`<br>`POST /api/v1/customers/me/addresses`<br>`PUT /api/v1/customers/me/addresses/{id}` |
| Angular account (:27002) | `app/connected.ts` | `GET /api/v1/auth/external/providers` |
| Angular account (:27002) | `app/notifications.ts` | `GET /api/v1/notifications/mine`<br>`POST /api/v1/notifications/mine/read-all` |
| Angular account (:27002) | `app/profile.ts` | `GET /api/v1/customers/me`<br>`PUT /api/v1/customers/me` |
| Angular account (:27002) | `app/security.ts` | `POST /api/v1/auth/change-password`<br>`POST /api/v1/auth/forgot-password`<br>`POST /api/v1/auth/reset-password` |
| Angular admin (:27003) | `app/coupons.ts` | `DELETE /api/v1/coupons/expired`<br>`GET /api/v1/coupons`<br>`POST /api/v1/coupons`<br>`POST /api/v1/coupons/validate`<br>`POST /api/v1/coupons/{id}/active` |
| Angular admin (:27003) | `app/dashboard.ts` | `GET /api/v1/admin/dashboard` |
| Angular admin (:27003) | `app/inventory.ts` | `GET /api/v1/inventory`<br>`GET /api/v1/inventory/low-stock`<br>`GET /api/v1/inventory/{productId}`<br>`GET /api/v1/inventory/{productId}/movements`<br>`POST /api/v1/inventory/{productId}/adjust` |
| Angular admin (:27003) | `app/people.ts` | `GET /api/v1/catalog/stats`<br>`GET /api/v1/customers`<br>`GET /api/v1/customers/{id}`<br>`GET /api/v1/gateway/info`<br>`GET /api/v1/notifications`<br>`GET /api/v1/notifications/audit`<br>`GET /api/v1/products`<br>`GET /api/v1/reviews/product/{productId}`<br>`GET /api/v1/reviews/stats`<br>`POST /api/v1/reviews/{id}/moderate` |
| Angular admin (:27003) | `app/products.ts` | `DELETE /api/v1/products/{id}`<br>`GET /api/v1/brands`<br>`GET /api/v1/categories`<br>`GET /api/v1/products`<br>`GET /api/v1/products/by-sku/{sku}`<br>`GET /api/v1/products/{id}`<br>`PATCH /api/v1/products/{id}`<br>`POST /api/v1/products`<br>`POST /api/v1/products/bulk-price`<br>`POST /api/v1/products/{id}/image`<br>`PUT /api/v1/products/{id}` |
| Angular admin (:27003) | `app/sales.ts` | `GET /api/v1/aggregate/orders/{id}`<br>`GET /api/v1/orders`<br>`GET /api/v1/orders/stats`<br>`GET /api/v1/orders/{id}`<br>`GET /api/v1/payments`<br>`GET /api/v1/payments/stats`<br>`GET /api/v1/returns`<br>`GET /api/v1/returns/{id}`<br>`GET /api/v1/shipments`<br>`POST /api/v1/returns/{id}/approve`<br>`POST /api/v1/returns/{id}/receive`<br>`POST /api/v1/returns/{id}/reject`<br>`POST /api/v1/shipments/{id}/status` |
| Angular admin (:27003) | `app/taxonomy.ts` | `DELETE /api/v1/brands/{id}`<br>`DELETE /api/v1/categories/{id}`<br>`GET /api/v1/brands`<br>`GET /api/v1/categories`<br>`POST /api/v1/brands`<br>`POST /api/v1/categories`<br>`PUT /api/v1/brands/{id}`<br>`PUT /api/v1/categories/{id}` |
| Angular admin (:27003) | `app/users.ts` | `GET /api/v1/admin/users`<br>`GET /api/v1/admin/users/stats`<br>`POST /api/v1/admin/users`<br>`POST /api/v1/admin/users/{id}/lock`<br>`PUT /api/v1/admin/users/{id}/roles` |
| Next.js checkout (:27004) | `app/cart/page.tsx` | `DELETE /api/v1/cart`<br>`DELETE /api/v1/cart/coupon`<br>`DELETE /api/v1/cart/items/{productId}`<br>`GET /api/v1/cart`<br>`GET /api/v1/coupons/available`<br>`POST /api/v1/cart/coupon`<br>`POST /api/v1/coupons/validate`<br>`PUT /api/v1/cart/items/{productId}` |
| Next.js checkout (:27004) | `app/checkout/confirmation/page.tsx` | `GET /api/v1/orders/{id}` |
| Next.js checkout (:27004) | `app/checkout/page.tsx` | `GET /api/v1/cart`<br>`GET /api/v1/customers/me/addresses`<br>`GET /api/v1/payments/methods`<br>`GET /api/v1/shipments/rates`<br>`POST /api/v1/customers/me/addresses`<br>`POST /api/v1/orders` |
| Next.js orders (:27005) | `app/orders/[id]/page.tsx` | `GET /api/v1/orders/{id}`<br>`GET /api/v1/payments/order/{orderId}`<br>`GET /api/v1/shipments/order/{orderId}`<br>`POST /api/v1/orders/{id}/cancel`<br>`POST /api/v1/orders/{id}/returns` |
| Next.js orders (:27005) | `app/orders/page.tsx` | `GET /api/v1/orders/mine` |
| Next.js orders (:27005) | `app/orders/returns/page.tsx` | `GET /api/v1/returns/mine`<br>`GET /api/v1/returns/{id}` |
| Next.js orders (:27005) | `app/orders/track/page.tsx` | `GET /api/v1/shipments/track/{trackingNumber}` |

Operations referenced by at least one screen: **98** of 111. The rest are listed with reasons in `tools/endpoint-coverage-allowlist.json`.

## Allow-listed operations (no screen, with reason)

| Operation | Reason |
|---|---|
| `identity.getConnectAuthorize` | OpenID Connect browser/cookie flow for third-party apps; the SPA signs in with POST /auth/login. API Explorer shows it as preview-only. |
| `identity.postConnectAuthorize` | OpenID Connect browser/cookie flow (see GET /connect/authorize). Preview-only in the API Explorer. |
| `identity.getConnectLogout` | OpenID Connect end-session browser flow; the SPA uses POST /auth/logout. Preview-only. |
| `identity.postConnectLogout` | OpenID Connect end-session browser flow; the SPA uses POST /auth/logout. Preview-only. |
| `identity.postConnectToken` | OAuth token endpoint called server-side by /auth/login and /auth/refresh; browsers never call it directly. Preview-only. |
| `identity.getConnectUserinfo` | OIDC userinfo for third-party apps; the SPA reads GET /auth/me. Preview-only. |
| `identity.postConnectUserinfo` | OIDC userinfo for third-party apps; the SPA reads GET /auth/me. Preview-only. |
| `gateway.postClientLogs` | Called by the @ecom/logger batching transport (fetch/sendBeacon), not by a screen. |

The API Explorer additionally reaches every operation; it is deliberately not counted as a screen.
