# ECommerce_WebAPI_ExpressNode

Express 5 + TypeScript microservices e-commerce backend: API gateway + 10 services (identity, customer, catalog, inventory, cart, order, payment, shipping, notification, review). A behavioural twin of the .NET backend: **111/111 operations** present, same JSON shapes and status codes, **131/131** of the .NET end-to-end checks pass.

* MySQL 8 (database per service, `ecomjs_*`), Redis, Kafka (events), RabbitMQ (commands), gRPC, outbox/inbox, orchestrated saga, circuit breaker and retry
* JWT RS256, OAuth2 (code + PKCE, client credentials, refresh), OIDC
* Logs only: pino to Elasticsearch, Kibana and Grafana dashboards

```bash
bash scripts/setup-prereqs.sh && bash scripts/install.sh      # edit .env (MySQL user/password)
bash scripts/db-create.sh && bash scripts/start-infra.sh && bash scripts/build-all.sh
bash scripts/migrate.sh && bash scripts/seed.sh
bash scripts/start-all.sh > logs/start.out 2>&1 < /dev/null
python3 scripts/e2e-smoke.py --gateway http://localhost:23080
```
Gateway `http://localhost:23080` (Swagger UI at `/docs`). Login `abhig` / `Pass@123` (Admin). Full guide: `docs/*_Run_From_Scratch_New_Machine.md`.

| Document | Topic |
|---|---|
| `docs/*_Run_From_Scratch_New_Machine.md` | install and run everything |
| `docs/*_Architecture_Overview.md`, `*_Technology_Map.md`, `*_Design_Patterns_And_Principles.md` | how it is built |
| `docs/*_Security_And_Auth_Guide.md` | tokens, OAuth2/OIDC, policies |
| `docs/*_API_Parity_Matrix.md`, `*_Endpoint_Reference.md` | parity with .NET, every endpoint |
| `docs/*_Database_Guide_And_Backups.md` | schemas, seeds, backup/restore |
| `docs/*_Logging_And_Kibana_Grafana_Guide.md` | logs, dashboards, screenshots |
| `docs/*_File_Manifest_And_Changelog.md`, `*_Gotchas_And_Troubleshooting.md` | maintenance |

Verification: `bash scripts/run-tests.sh` (tsc + eslint + 12 unit/integration tests), `node scripts/e2e-extra.mjs` (78 checks), `node scripts/check-api-parity.mjs`.
