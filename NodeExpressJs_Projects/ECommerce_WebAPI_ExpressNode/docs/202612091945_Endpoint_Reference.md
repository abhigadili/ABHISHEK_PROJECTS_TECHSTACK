# Endpoint Reference (generated from the live OpenAPI documents)

Every service serves its own document at `/swagger/v1/swagger.json`; the gateway aggregates them at `/docs` (Swagger UI, one entry per service) and `/docs/{service}/swagger.json`. All public paths below are reached through the gateway on :23080.
**Total operations documented: 118**


## identity (:23101)

| Method | Path | Auth | Summary |
|---|---|---|---|
| POST | `/api/v1/auth/register` | anonymous | Register a customer account |
| POST | `/api/v1/auth/login` | anonymous | Password login |
| POST | `/api/v1/auth/refresh` | anonymous | Rotate refresh token |
| POST | `/api/v1/auth/logout` | user | Revoke the current access token and all refresh tokens |
| GET | `/api/v1/auth/me` | user | Current user |
| POST | `/api/v1/auth/change-password` | user |  |
| POST | `/api/v1/auth/forgot-password` | anonymous |  |
| POST | `/api/v1/auth/reset-password` | anonymous |  |
| POST | `/api/v1/auth/confirm-email` | anonymous |  |
| GET | `/api/v1/auth/external/providers` | anonymous | External login providers (mock: not wired to real IdPs) |
| GET | `/api/v1/admin/users` | AdminOnly | List users with their roles |
| POST | `/api/v1/admin/users` | AdminOnly | Create a user with one or more roles |
| PUT | `/api/v1/admin/users/{id}/roles` | AdminOnly | Replace the roles of a user (multiple allowed) |
| POST | `/api/v1/admin/users/{id}/lock` | AdminOnly | Lock or unlock a user |
| GET | `/api/v1/admin/users/stats` | AdminOnly | Users per role + registrations in the last 7 days (raw SQL read model) |
| GET | `/.well-known/openid-configuration` | anonymous | OIDC discovery document |
| GET | `/.well-known/jwks` | anonymous | JSON Web Key Set (RS256 public key) |
| GET | `/.well-known/jwks.json` | anonymous | JWKS (alias) |
| GET | `/connect/authorize` | user | OAuth2 authorization endpoint (code + PKCE) |
| POST | `/connect/authorize` | user | OAuth2 authorization endpoint (form post) |
| POST | `/connect/token` | anonymous | OAuth2 token endpoint: authorization_code (PKCE), client_credentials, refresh_token |
| GET | `/connect/userinfo` | user | OIDC userinfo |
| POST | `/connect/userinfo` | user | OIDC userinfo (POST) |
| GET | `/connect/logout` | anonymous | OIDC end-session endpoint |
| POST | `/connect/logout` | anonymous | OIDC end-session endpoint (POST) |
| POST | `/connect/introspect` | anonymous | RFC 7662 token introspection (confidential clients) |
| POST | `/connect/revoke` | anonymous | RFC 7009 token revocation (access or refresh token) |

## customer (:23102)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/customers` | Staff | List customer profiles |
| GET | `/api/v1/customers/me` | user | My profile |
| PUT | `/api/v1/customers/me` | user | Update my profile |
| GET | `/api/v1/customers/me/addresses` | user | My addresses |
| POST | `/api/v1/customers/me/addresses` | user | Add an address |
| PUT | `/api/v1/customers/me/addresses/{id}` | user | Update an address |
| DELETE | `/api/v1/customers/me/addresses/{id}` | user | Delete an address (soft) |
| GET | `/api/v1/customers/me/wishlist` | user | My wishlist (empty until the profile exists) |
| POST | `/api/v1/customers/me/wishlist` | user | Add a product to the wishlist |
| DELETE | `/api/v1/customers/me/wishlist/{productId}` | user | Remove from wishlist |
| GET | `/api/v1/customers/{id}` | user | A profile by id (owner or staff) |

## catalog (:23103)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/categories` | anonymous | List categorys |
| POST | `/api/v1/categories` | Staff | Create a category |
| PUT | `/api/v1/categories/{id}` | Staff | Update a category |
| DELETE | `/api/v1/categories/{id}` | AdminOnly | Delete a category |
| GET | `/api/v1/brands` | anonymous | List brands |
| POST | `/api/v1/brands` | Staff | Create a brand |
| PUT | `/api/v1/brands/{id}` | Staff | Update a brand |
| DELETE | `/api/v1/brands/{id}` | AdminOnly | Delete a brand |
| GET | `/api/v1/products` | anonymous | Search / filter / sort products (cached) |
| POST | `/api/v1/products` | Staff | Create a product (publishes ProductCreated) |
| GET | `/api/v1/products/by-sku/{sku}` | Staff | Raw SQL lookup by SKU (includes soft-deleted rows) |
| POST | `/api/v1/products/price-check` | anonymous | Current price / availability for a list of products |
| POST | `/api/v1/products/bulk-price` | AdminOnly | Percentage price change for a category (single UPDATE) |
| GET | `/api/v1/products/{id}` | anonymous | Product detail (ETag / If-None-Match) |
| PUT | `/api/v1/products/{id}` | Staff | Replace product fields |
| PATCH | `/api/v1/products/{id}` | Staff | JSON Patch (RFC 6902) on the editable fields |
| DELETE | `/api/v1/products/{id}` | AdminOnly | Soft delete |
| POST | `/api/v1/products/{id}/image` | Staff | Upload a product image (multipart: file) |
| GET | `/api/v1/coupons/available` | anonymous | Public list of currently usable coupons |
| GET | `/api/v1/coupons` | Staff | All coupons |
| POST | `/api/v1/coupons` | Staff | Create a coupon |
| POST | `/api/v1/coupons/{id}/active` | Staff | Activate / deactivate |
| DELETE | `/api/v1/coupons/expired` | AdminOnly | Delete expired coupons |
| POST | `/api/v1/coupons/validate` | user | Validate a coupon against a basket |
| GET | `/api/v1/catalog/stats` | StaffOrService | Catalogue statistics for the admin dashboard |

## inventory (:23104)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/inventory/availability` | anonymous | Public stock availability for product ids (comma separated) |
| GET | `/api/v1/inventory/low-stock` | StaffOrService | Products at or below their reorder level |
| GET | `/api/v1/inventory` | Staff | Stock list |
| GET | `/api/v1/inventory/{productId}` | Staff | Stock of one product |
| GET | `/api/v1/inventory/{productId}/movements` | Staff | Stock movement history |
| POST | `/api/v1/inventory/{productId}/adjust` | Staff | Manual stock adjustment (+/-) |

## cart (:23105)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/cart` | user | My cart (Redis, annotated with live stock through gRPC) |
| DELETE | `/api/v1/cart` | user | Empty the cart |
| POST | `/api/v1/cart/items` | user | Add an item |
| PUT | `/api/v1/cart/items/{productId}` | user | Set the quantity (0 removes) |
| DELETE | `/api/v1/cart/items/{productId}` | user | Remove an item |
| POST | `/api/v1/cart/coupon` | user | Apply a coupon (validated by the Catalog service) |
| DELETE | `/api/v1/cart/coupon` | user | Remove the coupon |

## order (:23106)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/internal/orders/verify-purchase` | ServiceOnly | Has this user received this product? (called by the Review service) |
| GET | `/api/v1/orders/stats` | StaffOrService | Sales statistics (raw SQL read model) |
| GET | `/api/v1/orders/export` | Staff | CSV export of all orders (streamed) |
| GET | `/api/v1/orders/mine` | user | My orders |
| GET | `/api/v1/orders` | Staff | Search orders |
| POST | `/api/v1/orders` | user | Place an order (asynchronous saga). Send an Idempotency-Key header to make retries safe. |
| GET | `/api/v1/orders/{id}` | user | Order detail incl. saga trail (owner or staff) |
| GET | `/api/v1/orders/{id}/invoice` | user | Invoice PDF (generated in a worker thread) |
| POST | `/api/v1/orders/{id}/cancel` | user | Cancel an order that is confirmed but not shipped (refund + restock saga) |
| POST | `/api/v1/orders/{id}/returns` | user | Request a return for delivered items |
| GET | `/api/v1/returns/mine` | user | My returns |
| GET | `/api/v1/returns` | Staff | All returns |
| GET | `/api/v1/returns/{id}` | user | A return (owner or staff) |
| POST | `/api/v1/returns/{id}/approve` | Staff | Return event: Approve |
| POST | `/api/v1/returns/{id}/reject` | Staff | Return event: Reject |
| POST | `/api/v1/returns/{id}/receive` | Staff | Return event: MarkReceived |

## payment (:23107)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/payments/methods` | anonymous | Supported payment methods |
| GET | `/api/v1/payments/stats` | StaffOrService | Payment statistics for the dashboard |
| GET | `/api/v1/payments` | Staff | All payments |
| GET | `/api/v1/payments/order/{orderId}` | user | Payment of an order (owner or staff) |

## shipping (:23108)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/shipments/rates` | anonymous | Shipping options and cost |
| GET | `/api/v1/shipments/track/{trackingNumber}` | anonymous | Public tracking |
| GET | `/api/v1/shipments/order/{orderId}` | user | Shipment of an order (owner or staff) |
| GET | `/api/v1/shipments` | Staff | All shipments |
| POST | `/api/v1/shipments/{id}/status` | Staff | Advance the shipment (state machine) |

## notification (:23109)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/notifications/mine` | user | My notifications |
| POST | `/api/v1/notifications/mine/read-all` | user | Mark all as read |
| GET | `/api/v1/notifications/audit` | Staff | Audit log (from Kafka audit events) |
| GET | `/api/v1/notifications` | Staff | All notifications |

## review (:23110)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/reviews/stats` | StaffOrService | Review statistics for the dashboard |
| GET | `/api/v1/reviews/mine` | user | My reviews |
| GET | `/api/v1/reviews/product/{productId}/summary` | anonymous | Rating summary (raw SQL) |
| GET | `/api/v1/reviews/product/{productId}` | anonymous | Reviews of a product |
| POST | `/api/v1/reviews/product/{productId}` | user | Review a product you received (verified purchase) |
| PUT | `/api/v1/reviews/{id}` | user | Edit my review |
| DELETE | `/api/v1/reviews/{id}` | user | Delete a review (author or staff) |
| POST | `/api/v1/reviews/{id}/helpful` | user | Vote a review helpful (once per user) |
| POST | `/api/v1/reviews/{id}/moderate` | Staff | Hide / show a review |

## gateway (:23080)

| Method | Path | Auth | Summary |
|---|---|---|---|
| GET | `/api/v1/gateway/info` | anonymous | Gateway and downstream health |
| GET | `/api/v1/admin/dashboard` | Staff | Aggregated admin dashboard (fan-out to 6 services, tolerant to partial failure) |
| GET | `/api/v1/aggregate/orders/{id}` | user | Order + payment + shipment in one call (caller token is forwarded: ownership rules still apply) |
| POST | `/api/v1/client-logs` | anonymous | Batched browser log events (<= 50), sanitised and masked; written with service=web-ui |
