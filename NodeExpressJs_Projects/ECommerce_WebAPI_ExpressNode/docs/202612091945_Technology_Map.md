# Technology Map

Where every required technology is used, with the file to read.

| Technology / feature | Used for | Where |
|---|---|---|
| Node.js 20, TypeScript 5.5 strict, npm workspaces, project references | whole code base | `tsconfig*.json`, root `package.json` |
| Express 5 | HTTP layer of every service and the gateway | `packages/common/src/api.ts` |
| zod | request validation + 400 problem details | `ApiRouter` `body/query` options |
| knex + mysql2 | data access, migrations, raw SQL for stats and by-sku | `packages/common/src/db.ts`, `services/*/src/migrations.ts` |
| MySQL 8 | one database per service (`ecomjs_<service>`) | `scripts/db-create.sh` |
| Redis (ioredis) | cache-aside, namespace invalidation, distributed locks, `claimOnce` idempotency, OAuth2 codes, cart store, rate-limit store, token revocation list | `packages/common/src/redis.ts` |
| Kafka (kafkajs) | domain events, consumer groups, DLQ topics, `fromBeginning` | `messaging.ts`, `outbox.ts` |
| RabbitMQ (amqplib) | commands, dead-letter queues, retry headers | `messaging.ts` |
| Outbox / inbox | atomic state change + message, exactly-once effects | `outbox.ts` |
| Saga (orchestration + compensation + timeout) | order processing | `services/order/src/saga.ts` |
| gRPC (@grpc/grpc-js, proto-loader) | Cart to Inventory availability | `packages/contracts/proto/inventory.proto`, `grpc.ts` |
| Circuit breaker (opossum), retry with backoff, timeouts | service-to-service REST, payment provider calls | `resilience.ts`, `services/payment` |
| JWT RS256 (jose), JWKS | tokens signed by identity, verified locally by every service/gateway | `services/identity/src/security.ts`, `common/src/auth.ts` |
| OAuth2 + OIDC | authorization code + PKCE, client credentials, refresh, discovery, JWKS, userinfo, introspection, revocation | `services/identity/src/routes.ts` |
| scrypt | password hashing | `security.ts` |
| helmet, CORS, express-rate-limit (Redis store) | edge hardening and throttling | `api.ts`, `gateway/src/index.ts` |
| http-proxy-middleware | gateway reverse proxy | `gateway/src/index.ts` |
| swagger-ui-express | aggregated API docs at `/docs` | gateway |
| multer | product image upload | catalog |
| node-cron | abandoned carts, saga watchdog | cart, order |
| Node streams | CSV export of orders (constant memory) | `GET /orders/export` |
| worker_threads | PDF invoice generation off the request thread | `services/order/src/invoice-worker.ts` |
| cluster | optional multi-process gateway (`GATEWAY_CLUSTER=4`) | `gateway/src/index.ts` |
| AsyncLocalStorage | correlation id + user id per request | `context.ts` |
| pino | structured JSON logs | `logger.ts` |
| Elasticsearch 8.15 / Kibana / Grafana 11 | logs only (no Prometheus, no Kubernetes) | `infra/elk`, `scripts/start-elk.sh` |
| playwright-core + system Chrome | dashboard screenshots without a browser download | `scripts/screenshots.mjs` |
| node:test + tsx | unit and integration tests | `*/test/*.test.ts` |
| eslint 8 + typescript-eslint | lint, zero warnings | `.eslintrc.json` |
| Docker compose | Redis, RabbitMQ, Kafka, ELK, Grafana containers only | `infra/` |
