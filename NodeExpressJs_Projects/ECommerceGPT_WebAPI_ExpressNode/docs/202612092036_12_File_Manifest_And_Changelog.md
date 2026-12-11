# 12 - File manifest and changelog

## Top level
| Path | Purpose |
|---|---|
| `package.json`, `package-lock.json` | ESM project, scripts (start, dev, db:*, postman, lint, pm2) |
| `.env.example` / `.env` | config template (committed) / real values (git-ignored) |
| `ecosystem.config.cjs` | PM2 |
| `.eslintrc.cjs` | lint rules (0 errors) |
| `Dockerfile`, `.dockerignore` | production image |
| `infra/docker-compose.yml` | Redis, RabbitMQ, Kafka for development |
| `deploy/` | `nginx.conf`, `ecgpt-proxy.conf`, `docker-compose.prod.yml`, `nginx.docker.conf` |
| `scripts/` | `db-create.js`, `db-migrate.js`, `db-seed.js`, `generate-postman.js`, `start.sh`, `stop.sh`, `infra.sh` |
| `database/` | `migrations/<db>/NNN_*.sql` (views, fulltext), `stored-procedures/<db>/*.sql` (procedures, trigger) |
| `public/tracking.html` | Socket.IO live tracking demo |
| `docs/` | this documentation + `postman/` |

## src/ directories (files per folder)
```
src (3 files)
src/config (9 files)
src/constants (1 files)
src/consumers (2 files)
src/core (6 files)
src/errors (1 files)
src/events (2 files)
src/integrations (4 files)
src/integrations/payment (1 files)
src/jobs (1 files)
src/middleware (9 files)
src/modules/admin (2 files)
src/modules/analytics (3 files)
src/modules/audit (1 files)
src/modules/auth (4 files)
src/modules/brands (1 files)
src/modules/cart (3 files)
src/modules/categories (2 files)
src/modules/cms (2 files)
src/modules/coupons (6 files)
src/modules/inventory (4 files)
src/modules/invoices (2 files)
src/modules/notifications (3 files)
src/modules/orders (5 files)
src/modules/payments (3 files)
src/modules/products (5 files)
src/modules/reports (1 files)
src/modules/returns (3 files)
src/modules/reviews (3 files)
src/modules/search (2 files)
src/modules/sellers (2 files)
src/modules/settings (1 files)
src/modules/shipping (4 files)
src/modules/system (4 files)
src/modules/tax (2 files)
src/modules/users (7 files)
src/modules/wishlist (3 files)
src/producers (2 files)
src/repositories (1 files)
src/routes (1 files)
src/utils (11 files)
src/validators (1 files)
src/workers (1 files)
```

## Changelog (this build)
* Built 26 modules, 13 databases, 251 operations, Kafka/RabbitMQ/Redis/Socket.IO integration, seeder, docs, deployment files.
* Live verification: 226/226 end-to-end checks; cluster mode (2 workers), graceful shutdown, login rate limit (429 after 30), start/stop scripts.
* Bugs found and fixed by the live runs are listed in doc 11.

## Not verified
Real Razorpay/Stripe/Cloudinary/SMTP, PM2, Nginx, Docker image build and production compose, Kubernetes (not provided).
