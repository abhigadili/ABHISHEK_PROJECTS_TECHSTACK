# Database guide

MySQL 8, **one database per service**, utf8mb4. No service reads another service's database; cross-service data arrives by message or HTTP. Connection strings use the placeholders `${MYSQL_USER}` / `${MYSQL_PASSWORD}`, resolved from the environment / `.env.local`.

## 1. Databases and tables

| Database | Owner | Tables (besides `__EFMigrationsHistory`, `outbox_messages`, `inbox_messages`) |
|---|---|---|
| `ecom_identity` | Identity | AspNetUsers, AspNetRoles, AspNetUserRoles, AspNetUserClaims, AspNetRoleClaims, AspNetUserLogins, AspNetUserTokens, OpenIddictApplications, OpenIddictAuthorizations, OpenIddictScopes, OpenIddictTokens |
| `ecom_customer` | Customer | Customers, Addresses, WishlistItems |
| `ecom_catalog` | Catalog | Products, ProductDetails (owned type, table-split), ProductTags, Tags, Categories, Brands, Coupons (TPH: percentage / fixed / tiered / BOGO, discriminator column) |
| `ecom_inventory` | Inventory | StockItems, StockMovements, Reservations, ReservationLines |
| `ecom_cart` | Cart | CartSnapshots (durable copy of the Redis cart; unique on `UserId`) |
| `ecom_order` | Order | Orders, OrderItems, Sagas (orchestrator state), Returns, ReturnItems |
| `ecom_payment` | Payment | Payments, Refunds |
| `ecom_shipping` | Shipping | Shipments, ShipmentEvents |
| `ecom_notification` | Notification | Notifications, Contacts, AuditLog |
| `ecom_review` | Review | Reviews, Votes |

70 base tables in total. `ecom_test_catalog` is an extra throw-away database used only by the integration tests.

*Deviation from the original brief:* tables are not individually prefixed; the `ecom_` prefix is on the **database** name, which gives the same isolation. (The Identity tables keep ASP.NET Core Identity's default names.)

## 2. Conventions every entity follows (`ECom.Common.Domain.Entity`)

`Id (Guid)`, `CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy` (set by `AuditSaveChangesInterceptor` from `ICurrentUser`), `IsDeleted` (**soft delete** — `Remove()` is converted to an update and a global query filter hides the row; owned/table-split children are left untouched), `ConcurrencyStamp` (Guid regenerated on each update, used as an optimistic-concurrency token and as the HTTP ETag). Money columns use explicit precision (e.g. `HasPrecision(12, 2)`); status enums are stored as strings where a value converter is configured (e.g. Payment) for readability.

## 3. Migrations

* Each service has its own `Migrations/` folder created with EF Core 8 and a design-time factory (`<Service>DbFactory : IDesignTimeDbContextFactory<…>`, in each `Data/*Db.cs`) so `dotnet ef` works without running the app.
* Services call `MigrateDatabaseAsync()` on startup, so a new machine needs only the empty databases.
* Add a migration: `scripts/add-migrations.sh Order AddReturnReason` (runs `dotnet ef migrations add AddReturnReason -o Migrations` inside the service folder; needs `dotnet-ef` 8.0.10; the default name is `InitialCreate`). Restart the service to apply it.
* The server version is pinned (`MySqlServerVersion(8,0,36)`) so migrations never need a live connection to generate and Pomelo does not auto-detect at design time.

## 4. Seed data (first start)

| Service | Seeds |
|---|---|
| Identity | roles; users `abhig`, `admin`, `manager1`, `alice`, `bob`; OAuth clients and scopes |
| Catalog | 7 categories, 8 brands, 34 products (+ tags, details), coupons `WELCOME10`, `FLAT200`, `BIGSPEND`, `BOGO` |
| Inventory | stock rows are created when it consumes `ProductCreated` events (`ProductCreatedHandler`) |
| Customer | profiles for seeded users arrive via `UserRegistered` |

Seeders are idempotent (check before insert).

## 5. Reading data: EF Core vs Dapper

Writes and aggregate loads use EF Core (tracking, interceptors, concurrency). Read models for lists, search and dashboards use **Dapper** with parameterised SQL (`@param`, never string concatenation); the one place that puts user input into EF raw SQL uses `FromSqlInterpolated` (parameterised) — see `ProductsController.BySku`. Dapper's column-to-property mapping is by name, so JSON output uses `ToCamel()` and DTOs that receive MySQL `SUM()`/`COUNT()` results are plain classes with settable properties (positional records with `int` parameters fail on `decimal`/`bigint` results — a bug the live test caught).

## 6. Backups (`database-backups/`)

```
database-backups/
  00_create_databases_and_user.sql   run once as MySQL admin
  schema/ecom_*.sql                  CREATE DATABASE + tables/views/routines/triggers, no data
  data/ecom_*.sql                    INSERTs only (complete-insert, so column order does not matter)
  full-dump/ecom_*.sql               schema + data, one transaction (--single-transaction --routines --triggers --events)
  99_restore_all.sh [full|schema|data]
  README.md
```

Regenerate from the live databases with `scripts/backup-databases.sh`. **Verified:** all 10 full dumps were restored into scratch databases (`DB_PREFIX_OVERRIDE=scratch_ecom ./99_restore_all.sh full`) and the row count of every one of the 70 tables (1,461 rows) matched the live databases. The scratch databases `scratch_ecom_*` were left behind (the sandbox refused `DROP DATABASE`); drop them with `for d in identity customer catalog inventory cart order payment shipping notification review; do mysql -uabhig -p -e "DROP DATABASE scratch_ecom_$d"; done`.

The dumps contain demo data including hashed demo passwords and OAuth client secrets; do not publish them for a real system.

## 7. Useful queries

```sql
-- saga state of the newest orders
select o.OrderNumber, o.Status, s.State, s.UpdatedAt from ecom_order.Orders o join ecom_order.Sagas s on s.OrderId = o.Id order by o.CreatedAt desc limit 10;
-- messages not yet published
select Type, Attempts, Error from ecom_order.outbox_messages where ProcessedAt is null;
-- stock available per product
select Sku, QuantityOnHand, Reserved, QuantityOnHand - Reserved as Available from ecom_inventory.StockItems order by Available limit 10;
```
