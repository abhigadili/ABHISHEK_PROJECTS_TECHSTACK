# API reference

Generated from the live OpenAPI documents of the 10 services (2026-12-09). Clients call everything through the **gateway** at `http://localhost:26080`; the paths below are identical on the gateway and on each service's own port. Whether an endpoint needs a bearer token, and which role, is declared by the controller attribute in the source (`Policies.AdminOnly`, `Staff` = Admin+Manager, `CustomerOnly`, `ServiceOnly`, owner-or-staff); the public ones are `[AllowAnonymous]` (catalog reads, register/login, health). Interactive docs: `http://localhost:26080/swagger` (aggregated, one dropdown entry per service).

Conventions: JSON bodies; errors are RFC 7807 `application/problem+json` with a `correlationId`; paged lists return `{items, page, pageSize, totalCount, totalPages}`; list endpoints accept `page`, `pageSize` (max 100), `sort`, `desc`; send `Idempotency-Key` on order placement; `X-Correlation-Id` is accepted and echoed.


## Identity service (:26101)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/admin/users` |  |
| POST | `/api/v1/admin/users` |  |
| GET | `/api/v1/admin/users/stats` | Dapper read-model: users per role + registrations in the last 7 days (used by the Admin Dashboard). |
| POST | `/api/v1/admin/users/{id}/lock` |  |
| PUT | `/api/v1/admin/users/{id}/roles` |  |
| POST | `/api/v1/auth/change-password` |  |
| POST | `/api/v1/auth/confirm-email` |  |
| GET | `/api/v1/auth/external/providers` | Lists configured external identity providers (Google is a documented, disabled-by-default stub). |
| POST | `/api/v1/auth/forgot-password` |  |
| POST | `/api/v1/auth/login` | Login: returns access_token (JWT, RS256), refresh_token and the user's roles. |
| POST | `/api/v1/auth/logout` | Logout: revokes the user's refresh tokens (OpenIddict) and blacklists the current access token id in Redis (the gateway checks it). |
| GET | `/api/v1/auth/me` |  |
| POST | `/api/v1/auth/refresh` |  |
| POST | `/api/v1/auth/register` | Register a new CUSTOMER account. Emits UserRegistered (outbox -> Kafka) so Customer Service creates the profile. |
| POST | `/api/v1/auth/reset-password` |  |
| GET | `/connect/authorize` |  |
| POST | `/connect/authorize` |  |
| GET | `/connect/logout` |  |
| POST | `/connect/logout` |  |
| POST | `/connect/token` |  |
| GET | `/connect/userinfo` |  |
| POST | `/connect/userinfo` |  |

## Customer service (:26102)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/customers` |  |
| GET | `/api/v1/customers/me` |  |
| PUT | `/api/v1/customers/me` |  |
| GET | `/api/v1/customers/me/addresses` |  |
| POST | `/api/v1/customers/me/addresses` |  |
| PUT | `/api/v1/customers/me/addresses/{id}` |  |
| DELETE | `/api/v1/customers/me/addresses/{id}` |  |
| GET | `/api/v1/customers/me/wishlist` |  |
| POST | `/api/v1/customers/me/wishlist` |  |
| DELETE | `/api/v1/customers/me/wishlist/{productId}` |  |
| GET | `/api/v1/customers/{id}` | Resource-based authorization: the owner or staff only (OwnerOrStaffHandler). |

## Catalog service (:26103)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/brands` |  |
| POST | `/api/v1/brands` |  |
| PUT | `/api/v1/brands/{id}` |  |
| DELETE | `/api/v1/brands/{id}` |  |
| GET | `/api/v1/catalog/stats` | Dapper multi-query for the Admin Dashboard. |
| GET | `/api/v1/categories` |  |
| POST | `/api/v1/categories` |  |
| PUT | `/api/v1/categories/{id}` |  |
| DELETE | `/api/v1/categories/{id}` |  |
| GET | `/api/v1/coupons` |  |
| POST | `/api/v1/coupons` |  |
| GET | `/api/v1/coupons/available` | Active, currently valid coupons (public marketing list). |
| DELETE | `/api/v1/coupons/expired` | Housekeeping: hard-delete expired coupons with a single SQL DELETE (ExecuteDelete). |
| POST | `/api/v1/coupons/validate` | Validate a coupon against a cart (any authenticated caller incl. other services). Strategy pattern picks the discount rule. |
| POST | `/api/v1/coupons/{id}/active` |  |
| GET | `/api/v1/products` | Search/filter/sort/page products (Dapper read model). Public. |
| POST | `/api/v1/products` |  |
| POST | `/api/v1/products/bulk-price` | Bulk price change for a whole category with one SQL UPDATE (ExecuteUpdate). |
| GET | `/api/v1/products/by-sku/{sku}` | Raw SQL through EF (FromSqlInterpolated): exact SKU lookup including soft-deleted rows. Staff only. |
| POST | `/api/v1/products/price-check` | Current price / activity for a set of products (used by Cart and Order services). Public data. |
| GET | `/api/v1/products/{id}` | Product detail. Cached (L1 memory + L2 Redis) and supports ETag / If-None-Match (304). |
| PUT | `/api/v1/products/{id}` |  |
| PATCH | `/api/v1/products/{id}` | RFC 6902 JSON Patch, e.g. [{"op":"replace","path":"/price","value":999}]. Only whitelisted fields (ProductPatchDto). |
| DELETE | `/api/v1/products/{id}` |  |
| POST | `/api/v1/products/{id}/image` | Upload a product image (multipart/form-data) to the local uploads folder. |

## Inventory service (:26104)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/inventory` |  |
| GET | `/api/v1/inventory/availability` | Public availability check for a list of products (for product pages / cart). |
| GET | `/api/v1/inventory/low-stock` | Low-stock list for the Admin Dashboard. |
| GET | `/api/v1/inventory/{productId}` |  |
| POST | `/api/v1/inventory/{productId}/adjust` |  |
| GET | `/api/v1/inventory/{productId}/movements` |  |

## Cart service (:26105)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/cart` |  |
| DELETE | `/api/v1/cart` |  |
| POST | `/api/v1/cart/coupon` |  |
| DELETE | `/api/v1/cart/coupon` |  |
| POST | `/api/v1/cart/items` |  |
| PUT | `/api/v1/cart/items/{productId}` |  |
| DELETE | `/api/v1/cart/items/{productId}` |  |

## Order service (:26106)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/internal/orders/verify-purchase` | Has this user received (Delivered) an order containing this product? Used by Review Service for "verified purchase". |
| POST | `/api/v1/orders` | Place an order from the current cart. Returns 202: the saga (inventory -> payment -> shipping) continues asynchronously; poll GET /orders/{id}.
             Send an `Idempotency-Key` header to make retries safe (Redis). |
| GET | `/api/v1/orders` |  |
| GET | `/api/v1/orders/mine` |  |
| GET | `/api/v1/orders/stats` | Dashboard statistics (Dapper multi-query). |
| GET | `/api/v1/orders/{id}` | Order detail incl. items and the saga trail. Resource-based authorization (owner or staff). |
| POST | `/api/v1/orders/{id}/cancel` | Cancel a confirmed, not-yet-shipped order (refund + restock through the return saga). |
| POST | `/api/v1/orders/{id}/returns` |  |
| GET | `/api/v1/returns` |  |
| GET | `/api/v1/returns/mine` |  |
| GET | `/api/v1/returns/{id}` |  |
| POST | `/api/v1/returns/{id}/approve` |  |
| POST | `/api/v1/returns/{id}/receive` | Goods received at the warehouse: starts the refund and the restock. |
| POST | `/api/v1/returns/{id}/reject` |  |

## Payment service (:26107)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/payments` |  |
| GET | `/api/v1/payments/methods` | Supported payment methods. Demo tokens: tok_ok, tok_decline (declined), tok_flaky (fails twice, retried by Polly, then succeeds). |
| GET | `/api/v1/payments/order/{orderId}` | Resource-based authorization: owner or staff. |
| GET | `/api/v1/payments/stats` |  |

## Shipping service (:26108)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/shipments` |  |
| GET | `/api/v1/shipments/order/{orderId}` |  |
| GET | `/api/v1/shipments/rates` | Shipping rate quote for every method. |
| GET | `/api/v1/shipments/track/{trackingNumber}` | Public tracking by tracking number. |
| POST | `/api/v1/shipments/{id}/status` | Move a shipment along (Packed -> Shipped -> OutForDelivery -> Delivered). Publishes ShipmentStatusChanged (Kafka) via the outbox. |

## Notification service (:26109)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/notifications` |  |
| GET | `/api/v1/notifications/audit` |  |
| GET | `/api/v1/notifications/mine` |  |
| POST | `/api/v1/notifications/mine/read-all` |  |

## Review service (:26110)

| Method | Path | Summary |
|---|---|---|
| GET | `/api/v1/reviews/mine` |  |
| GET | `/api/v1/reviews/product/{productId}` | Reviews of a product (Dapper, paged/sorted) |
| POST | `/api/v1/reviews/product/{productId}` | Create a review (verified purchase required) |
| GET | `/api/v1/reviews/product/{productId}/summary` |  |
| GET | `/api/v1/reviews/stats` |  |
| PUT | `/api/v1/reviews/{id}` |  |
| DELETE | `/api/v1/reviews/{id}` |  |
| POST | `/api/v1/reviews/{id}/helpful` |  |
| POST | `/api/v1/reviews/{id}/moderate` |  |

---
Total: 107 operations across the 10 services. The gateway adds two aggregation endpoints: `GET /api/v1/admin/dashboard` and `GET /api/v1/orders/{id}/bundle`.
