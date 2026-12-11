# Database Guide and Backups

## 1. Rules
* MySQL 8, one database per service named `ecomjs_<service>`; every table carries the `ecomjs_` prefix. This keeps the project away from other databases on the same server (for example the .NET project's `ecom_*`). `scripts/db-create.sh` refuses to create or touch a name that does not start with `ecomjs_`.
* Credentials come from `.env` (`MYSQL_HOST/PORT/USER/PASSWORD`). Nothing is read from other projects.
* Migrations: each service owns an ordered list in `services/<name>/src/migrations.ts`; `runMigrations` records applied ids in `ecomjs_migrations`, so running them twice is a no-op. `outboxMigration` (outbox + inbox tables) is shared. Run with `scripts/migrate.sh` or automatically at service start.
* Types: money `DECIMAL(12,2)` (driver returns numbers), flags `TINYINT(1)` (returned as booleans), times stored UTC.

## 2. Tables
| Database | Tables |
|---|---|
| ecomjs_identity | users, roles, user_roles, refresh_tokens, user_tokens, oauth_clients, outbox, inbox, migrations |
| ecomjs_customer | profiles, addresses, wishlist + outbox/inbox/migrations |
| ecomjs_catalog | products, categories, brands, coupons, coupon_redemptions + shared |
| ecomjs_inventory | stock, reservations, stock_movements + shared |
| ecomjs_cart | carts (MySQL snapshot of the Redis cart) + shared |
| ecomjs_order | orders, order_items, saga, returns, return_items + shared |
| ecomjs_payment | payments, refunds + shared |
| ecomjs_shipping | shipments, shipment_events + shared |
| ecomjs_notification | notifications, audit_log + shared |
| ecomjs_review | reviews, review_votes + shared |

(each name above is prefixed `ecomjs_` in MySQL, e.g. `ecomjs_orders`). Notable constraints: `ecomjs_orders` has unique `order_number` and unique `(user_id, idempotency_key)`; `ecomjs_inbox` is unique on `(message_id, consumer)`; `ecomjs_saga.order_id` is the primary key (one saga per order) with a `(state, deadline_at)` index used by the timeout watchdog; `ecomjs_order_items.returned_quantity` tracks partial returns.

## 3. Seed data
`scripts/seed.sh` (idempotent): 5 users and roles, OAuth clients (`gateway`, `svc-*`, `ecom-spa`), 34 products across 7 categories and 8 brands (from `reference/seed.json`, the same data as the .NET project), 4 coupons. Stock rows are created by Inventory when it consumes each `ProductCreated` event (40 to 60 units), customer profiles by Customer from `UserRegistered`.

## 4. Backups: `database-backups/`
```
database-backups/
  schema/ecomjs_<svc>.schema.sql   structure only
  data/ecomjs_<svc>.data.sql       rows only (complete INSERTs)
  full/ecomjs_<svc>.full.sql       structure + rows, with CREATE DATABASE
  full/all-databases.sql           the ten full dumps concatenated
  scripts/                         pointers to scripts/backup-db.sh and scripts/restore-db.sh
```
Create: `bash scripts/backup-db.sh` (mysqldump with `--single-transaction --routines --triggers`, only `ecomjs_*`).

### Restore
```bash
bash scripts/restore-db.sh order --verify     # SAFE: loads into ecomjs_restore_check_order_<HHMMSS>, compares every table's row count with the live DB
bash scripts/restore-db.sh order --in-place   # DESTRUCTIVE: overwrites ecomjs_order after you type the database name
```
Restore into a **new machine**: run `db-create.sh`, then `mysql < database-backups/full/all-databases.sql` (it contains `CREATE DATABASE IF NOT EXISTS` and `USE` per database), or restore a single service with `--in-place`.

### Proof that restore works
All ten databases were restored into temporary `ecomjs_restore_check_<service>_<time>` databases and verified: every table present with identical row counts (10 of 10 `VERIFY OK`). The temporary databases were **not dropped** because `DROP DATABASE` is blocked by this machine's tool sandbox; drop them yourself when you no longer need them:
```sql
SHOW DATABASES LIKE 'ecomjs\_restore\_check%';   -- then DROP DATABASE `<name>`; for each
```
The integration tests also use a separate `ecomjs_test_order` database which is emptied (tables truncated) rather than dropped.

## 5. Caution
Dumps contain password hashes and personal data of the demo users. Do not commit them to a public repository.
