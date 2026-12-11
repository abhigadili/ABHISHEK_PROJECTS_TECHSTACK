# 05 - Business modules guide

Each module: purpose, database, key rules, notable endpoints (full list in doc 10). Roles: `admin` (implicit all permissions), `manager`, `seller`, `customer`.

## Identity and access
**auth** (`ecommerce_gpt_user_db`): register (bcrypt hash, verify-email token), login (lockout counter), refresh with rotation and **reuse detection** (replaying an already-rotated refresh token revokes the whole token family), logout (revokes the access `jti` in Redis until expiry), forgot/reset password (hashed one-time tokens, 30 min), verify email, change password (revokes all sessions). `EXPOSE_DEV_TOKENS=true` returns verify/reset tokens in the response in development so flows are testable without SMTP.
**users / addresses / RBAC**: profile, addresses (default flags, GST state code), admin user management (activate/deactivate, role assignment), roles and permissions CRUD. Permissions are strings such as `product:write`, `order:read:any`, `return:decide`; roles map to them via `role_permissions`; the JWT carries `roles` and `perms`. Changing roles takes effect at next login/refresh.
**sellers**: apply (one application per user), admin approve/reject/suspend, seller profile (GSTIN, state, pickup address, commission %). Approval grants the `seller` role; suspension deactivates the seller's products (set to `draft`). Sellers can only see/modify their own products, stock, orders, returns (ownership checks in the services, not only in routes).

## Catalogue
**categories** (nested, slug, tree endpoint, product counts view), **brands** (many-to-many with categories), **products** (variants with SKU/barcode/price/attributes, images, specifications, status `draft|active|archived`, soft delete, optimistic `version`, FULLTEXT search index, rating aggregates denormalised from reviews). Listing filters: category (includes descendants), brand, price range, rating, in-stock, seller, attributes, sort, page. **v2** adds keyset pagination (`?cursor=`) for stable deep paging. Redis cache-aside with a namespace version bump on any product/category change (O(1) invalidation).
**search**: `GET /search` (FULLTEXT natural-language mode with LIKE fallback for short terms, facets), `/search/autocomplete` (prefix match on names, brands, categories, cached 60 s), `/search/popular`.

## Stock
**inventory** (`..._inventory_db`): warehouses, per-warehouse per-variant `stocks` (`on_hand`, `reserved`, `available` computed), movements ledger (every change recorded with type, quantity, reference), reservations with TTL. Operations: reserve (all-or-nothing, locked, retried), commit (on payment), release (failure/cancel/expiry), restock (cancel/return), transfer between warehouses, adjust, receive, low-stock alerts and report. `sp_release_expired_reservations` + trigger `trg_stocks_guard` give DB-side safety.

## Buying
**cart**: authenticated or guest (`X-Cart-Token` header issued on first call); guest cart merges into the user cart at login (quantities summed, capped to availability); coupon apply/remove; each view re-prices from the catalogue and flags issues (out of stock, price change, inactive item) in `summary.hasIssues`; carts expire (settings `guest_cart_expiry_minutes` and `cart_expiry_minutes`, default 7 days, refreshed on every touch).
**wishlist**: multiple named lists, one default, items unique per list, move-to-cart, share link (token), price-drop and back-in-stock alerts driven by events.
**coupons / promotions / discounts**: coupon types percentage and fixed, caps, minimum order, per-user and global limits, validity windows, category/product/brand scoping, first-order-only, stackable flag; validation as a chain of rules; usage reserved at checkout and counted on payment. Auto-applied promotions (e.g. free shipping over a threshold) and catalogue discounts (sale prices) are applied by `PricingService`.
**GST tax**: `tax_rates` by HSN/category; intra-state (seller state = ship-to state) splits into CGST + SGST, inter-state is IGST; prices are tax-exclusive in the catalogue, tax shown per line and total; books 0 %.
**orders**: checkout creates one `order_group` and one `order` per seller (split fulfilment); statuses `pending -> confirmed -> processing -> shipped -> out_for_delivery -> delivered`, plus `cancelled`, `payment_failed`, `return_requested`, `returned`, `refunded`; every change appends `order_status_history`; customers cancel while allowed, staff move status within the state machine. Item snapshots keep history stable.
**payments**: methods card, UPI, netbanking, wallet, COD; gateway Factory/Strategy; transactions ledger; idempotent refunds (full/partial, can never exceed captured minus refunded); webhooks (`POST /payments/webhooks/:gateway`) verified by HMAC over the raw body, duplicate events ignored; COD marked collected on delivery.
**shipping**: delivery partners (Adapters), serviceability by pincode, rate quote per partner (weight slab + zone), shipment creation at confirmation, tracking events, status progression; partner webhook updates statuses; delivered shipment drives the order to `delivered`; return shipments (reverse pickup) drive return receipt.
**invoices**: PDFKit tax invoice per order (seller + buyer GSTIN/state, per-line HSN, CGST/SGST/IGST breakdown, totals in words), generated lazily and stored; also queued on `gpt.invoice` after confirmation.

## After the sale
**reviews**: only verified purchasers; one review per user per product (re-reviewing a deleted one restores it); moderation (`pending -> approved/rejected`), helpful votes, HTML stripped, images optional; rating aggregates via `sp_recalculate_rating`.
**returns**: eligibility window (setting `return_window_days`, default 7 days after delivery) and per-item quantity limits; flow `requested -> approved -> pickup_scheduled -> received -> refunded` (or `rejected`); approval creates a reverse shipment; receipt triggers an automatic refund and restock; partial refunds supported.
**notifications**: templates (order placed/status, payment, shipping, return, welcome, password reset, low stock...), channels in-app, email, SMS, push; user preferences; queued on RabbitMQ with retries and DLQ; Socket.IO push for in-app.

## Operations
**analytics / reports**: dashboard KPIs, sales time series, top products, categories, customers (repeat rate), inventory health, payments mix, returns; Kafka-fed read models in `ecommerce_gpt_analytics_db` (`daily_sales`, `product_metrics`, `customer_metrics`) plus live aggregates. Reports export JSON/CSV/Excel.
**admin / config / CMS**: application settings (typed key-value with public subset), tax rates, banners, pages, home sections; **audit log** of every mutating call (actor, route, masked payload, status, request id, IP).
**system**: the Node showcase and the `ops` sub-app (doc 03/04).
