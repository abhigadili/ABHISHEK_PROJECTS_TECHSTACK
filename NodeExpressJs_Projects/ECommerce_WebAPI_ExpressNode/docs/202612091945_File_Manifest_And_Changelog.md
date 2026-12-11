# File Manifest and Changelog

## Changelog
| Step | Result |
|---|---|
| 1. Monorepo skeleton | npm workspaces, strict TS project references, `.env.example`, own ports (23xxx/28xxx), own containers (`ecomjs-*`) |
| 2. `packages/contracts` and `packages/common` | topics/queues/envelope, shipping strategies, proto; config, logger (pino + ES), masking, Redis helpers, db/migrations, auth, outbox/inbox, messaging, resilience, route DSL + OpenAPI, gRPC, `runService` |
| 3. Identity | register/login/refresh/logout/me, lockout, reset, OAuth2 + OIDC (PKCE, client credentials, refresh, introspect, revoke), multi-role admin |
| 4. Catalog, Inventory, Customer | CRUD, cache-aside, ETag, JSON Patch, upload, coupons (4 strategies + chain), stock with locks, gRPC, profiles from events |
| 5. Cart, Payment, Shipping, Notification, Review | Redis cart + snapshot, payment adapters + retries, shipment state machine, notifications + audit + DLQ worker, verified-purchase reviews |
| 6. Order | idempotent order placement, saga with compensation and timeout, returns state machine, stats, CSV stream, worker-thread invoice |
| 7. Gateway | proxies, edge JWT check, rate limits, CORS, swagger aggregation, dashboard + order aggregation, browser log intake, optional cluster |
| 8. Verification | `e2e-smoke.py` 131/131; `e2e-extra.mjs` 78/78; parity 111/111; unit + integration 12/12; tsc 0 errors; eslint 0 warnings; ES-stopped proof; restore proof 10/10 |
| 9. Logs stack | ES template, Kibana saved objects (data view, "All logs" search, dashboard), Grafana provisioning, screenshots |
| 10. Docs and backups | this documentation set, `database-backups/` with schema/data/full dumps |

Fixes found by live tests (worth knowing): Express 5 `req.params` typing; Kafka consumers must read `fromBeginning`; coupon type names are `percentage`/`fixed`; the proxy must keep `ETag` casing and set headers before `fixRequestBody`; `stop-all.sh` identifies processes by cwd (the first version missed relative-path processes).

## Manifest
Generated from the tree (generated artifacts such as `dist/`, `node_modules/`, `logs/`, `.run/` are omitted).

```
database-backups/scripts/README.md
docs/202612091945_API_Parity_Matrix.md
docs/202612091945_Architecture_Overview.md
docs/202612091945_Database_Guide_And_Backups.md
docs/202612091945_Design_Patterns_And_Principles.md
docs/202612091945_Endpoint_Reference.md
docs/202612091945_File_Manifest_And_Changelog.md
docs/202612091945_Logging_And_Kibana_Grafana_Guide.md
docs/202612091945_Run_From_Scratch_New_Machine.md
docs/202612091945_Security_And_Auth_Guide.md
docs/202612091945_Technology_Map.md
.env
.env.example
.eslintrc.json
gateway/package.json
gateway/src/index.ts
gateway/tsconfig.json
.gitignore
infra/docker-compose.yml
infra/elk/docker-compose.yml
infra/elk/ecomjs-logs-template.json
infra/elk/grafana/build-dashboard.py
infra/elk/grafana/dashboards/ecomjs-logs.json
infra/elk/grafana/provisioning/dashboards/dashboards.yml
infra/elk/grafana/provisioning/datasources/elasticsearch.yml
infra/elk/kibana/build-dashboard.py
infra/elk/kibana/ecomjs-dashboard.ndjson
keys/private.pem
keys/public.pem
package.json
package-lock.json
packages/common/package.json
packages/common/src/api.ts
packages/common/src/auth.ts
packages/common/src/config.ts
packages/common/src/context.ts
packages/common/src/db.ts
packages/common/src/errors.ts
packages/common/src/grpc.ts
packages/common/src/index.ts
packages/common/src/logger.ts
packages/common/src/mask.ts
packages/common/src/messaging.ts
packages/common/src/outbox.ts
packages/common/src/redis.ts
packages/common/src/resilience.ts
packages/common/src/service.ts
packages/common/src/util.ts
packages/common/test/mask-and-strategies.test.ts
packages/common/tsconfig.json
packages/contracts/package.json
packages/contracts/proto/inventory.proto
packages/contracts/src/index.ts
packages/contracts/tsconfig.json
reference/endpoints.json
reference/endpoints.txt
reference/seed.json
scripts/backup-db.sh
scripts/build-all.sh
scripts/check-api-parity.mjs
scripts/_common.sh
scripts/db-create.sh
scripts/e2e-extra.mjs
scripts/e2e-smoke.py
scripts/gen-keys.sh
scripts/install.sh
scripts/kibana-import.sh
scripts/migrate.sh
scripts/restart-service.sh
scripts/restore-db.sh
scripts/run-tests.sh
scripts/screenshots.mjs
scripts/seed.sh
scripts/setup-prereqs.sh
scripts/start-all.sh
scripts/start-elk.sh
scripts/start-infra.sh
scripts/stop-all.sh
scripts/stop-elk.sh
scripts/stop-infra.sh
scripts/ts-register.cjs
services/cart/package.json
services/cart/src/index.ts
services/cart/tsconfig.json
services/catalog/package.json
services/catalog/seed/seed.json
services/catalog/src/coupons.ts
services/catalog/src/index.ts
services/catalog/src/migrations.ts
services/catalog/src/routes.ts
services/catalog/src/seed.ts
services/catalog/test/coupons.test.ts
services/catalog/tsconfig.json
services/customer/package.json
services/customer/src/index.ts
services/customer/src/migrations.ts
services/customer/tsconfig.json
services/identity/package.json
services/identity/src/index.ts
services/identity/src/migrations.ts
services/identity/src/routes.ts
services/identity/src/security.ts
services/identity/src/seed.ts
services/identity/test/security.test.ts
services/identity/tsconfig.json
services/inventory/package.json
services/inventory/src/index.ts
services/inventory/src/migrations.ts
services/inventory/src/stock.ts
services/inventory/tsconfig.json
services/notification/package.json
services/notification/src/index.ts
services/notification/tsconfig.json
services/order/package.json
services/order/src/index.ts
services/order/src/invoice-worker.ts
services/order/src/migrations.ts
services/order/src/model.ts
services/order/src/routes.ts
services/order/src/saga.ts
services/order/test/outbox-inbox.integration.test.ts
services/order/tsconfig.json
services/payment/package.json
services/payment/src/index.ts
services/payment/tsconfig.json
services/review/package.json
services/review/src/index.ts
services/review/tsconfig.json
services/shipping/package.json
services/shipping/src/index.ts
services/shipping/tsconfig.json
tsconfig.base.json
tsconfig.json
uploads/2c33ee1e-4845-4c08-8881-bb9886615399.png
uploads/2eed6bba-4728-44c0-95db-6498af007757.png
uploads/be9eb488-69a1-44d2-bc0d-f94e2b4751a7.png
uploads/.gitkeep
(plus reference/dotnet-*.openapi.json, database-backups/*/*.sql, docs/images/*.png)
```
