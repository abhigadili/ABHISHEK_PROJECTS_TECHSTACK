# Run From Scratch on a New Machine

Everything below was executed on Ubuntu 20.04 (Node 20.11.1, npm 10.2.4, Docker 28, MySQL 8.0.42). Commands are run from the project root.

## 0. What you need
| Need | Why | Check |
|---|---|---|
| Node.js 20+ and npm | all services (TypeScript compiled with `tsc -b`) | `node -v` |
| MySQL 8 on `localhost:3306` with a user that can create `ecomjs_*` databases | one database per service | `mysql -u <user> -p -e 'select 1'` |
| Docker + compose plugin | **only** for Redis, RabbitMQ, Kafka and the ELK/Grafana log stack; services run natively | `docker compose version` |
| python3, curl | e2e script and helpers | |
| google-chrome (optional) | only `scripts/screenshots.mjs` | `/usr/bin/google-chrome` |

`scripts/setup-prereqs.sh` checks all of it (`--install` runs `apt-get` for what is missing).

## 1. Ports used (all in the 23xxx / 28xxx range, nothing collides with the .NET project)
| Component | Port |
|---|---|
| API gateway | 23080 |
| identity, customer, catalog, inventory, cart, order, payment, shipping, notification, review | 23101 ... 23110 |
| inventory gRPC | 23204 |
| Redis / Kafka / RabbitMQ (UI) | 23379 / 23092 / 23672 (23673) |
| Elasticsearch / Kibana / Grafana | 28200 / 28601 / 23000 |

## 2. Steps
```bash
bash scripts/setup-prereqs.sh            # verify tools
bash scripts/install.sh                  # creates .env from .env.example (chmod 600) + npm install + JWT keys (keys/*.pem)
$EDITOR .env                             # set MYSQL_USER / MYSQL_PASSWORD (never committed)
bash scripts/db-create.sh                # creates ecomjs_identity ... ecomjs_review (refuses any non-ecomjs_ name)
bash scripts/start-infra.sh              # Redis + RabbitMQ + Kafka containers, waits until each answers
bash scripts/build-all.sh                # tsc -b over every workspace (0 errors expected)
bash scripts/migrate.sh                  # creates tables (ecomjs_ prefix); idempotent
bash scripts/seed.sh                     # users, roles, OAuth clients, 34 products, categories, brands, coupons
bash scripts/start-all.sh > logs/start.out 2>&1 < /dev/null   # 10 services + gateway, PID files in .run/, logs in logs/
python3 scripts/e2e-smoke.py --gateway http://localhost:23080  # 131 parity checks -> "131 passed, 0 failed"
node scripts/e2e-extra.mjs               # 78 Node-specific checks (OAuth2, lockout, roles, CORS, logs, rate limit ...)
node scripts/check-api-parity.mjs        # 111/111 .NET operations present
bash scripts/start-elk.sh                # optional: Elasticsearch + Kibana + Grafana, imports dashboards
```
Stop: `bash scripts/stop-all.sh`, `bash scripts/stop-elk.sh`, `bash scripts/stop-infra.sh`. Restart one service after a rebuild: `bash scripts/restart-service.sh order`.

> Run `start-all.sh` with output redirected to a file and `< /dev/null` when it is launched by automation; otherwise the child processes keep the caller's pipes open.

## 3. Seed accounts
| User | Password | Roles |
|---|---|---|
| abhig | Pass@123 | Admin |
| admin | Admin@123 | Admin |
| manager1 | Manager@123 | Manager |
| alice | Alice@123 | Customer |
| bob | Bob@12345 | Customer |

Coupons: `WELCOME10` (10 %), `FLAT200`, `BIGSPEND` (tiered), `BOGO`. Payment tokens: `tok_ok` succeeds, `tok_decline` is declined, `tok_flaky` fails twice then succeeds (retry demo). `cod` always succeeds.

## 4. Smoke test by hand
```bash
curl -s -X POST localhost:23080/api/v1/auth/login -H 'content-type: application/json' -d '{"userNameOrEmail":"alice","password":"Alice@123"}'
curl -s localhost:23080/api/v1/gateway/info          # all 10 services "Up"
open http://localhost:23080/docs                     # Swagger UI for every service
```

## 5. Backups and restore
`bash scripts/backup-db.sh` writes `database-backups/{schema,data,full}`; `bash scripts/restore-db.sh order --verify` restores into a throw-away `ecomjs_restore_check_*` database and compares row counts. Details: the Database Guide.

## 6. Running the tests
`bash scripts/run-tests.sh` = `tsc -b` + eslint (0 warnings) + unit and integration tests (integration uses the real MySQL database `ecomjs_test_order`).
