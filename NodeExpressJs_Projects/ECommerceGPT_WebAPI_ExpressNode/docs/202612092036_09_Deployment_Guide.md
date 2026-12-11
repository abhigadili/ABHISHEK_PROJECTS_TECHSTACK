# 09 - Deployment: PM2, Nginx, Docker

Status: the PM2 file, Nginx config, Dockerfile and production compose are provided and syntax-checked (`docker compose config`); **they were not run end to end** in this build (no PM2/Nginx installed, image not built). The native run, cluster mode, graceful shutdown and health endpoints were verified live.

## Option A - PM2 + Nginx on a VM

```bash
npm ci --omit=dev
cp .env.example .env && edit        # production values (doc 07 checklist)
npm run db:migrate                   # NOT db:seed in production
npm i -g pm2 && pm2 start ecosystem.config.cjs --env production
pm2 save && pm2 startup              # survive reboot
```
`ecosystem.config.cjs`: cluster mode, `instances: max` (override `PM2_INSTANCES`), `max_memory_restart 700M`, `kill_timeout 12000` (> the app's 10 s graceful window), exponential restart back-off, logs in `logs/`. Keep `CLUSTER_WORKERS=0` so Node's own cluster is not layered on PM2's. Cron runs in every instance but each job takes a Redis lock, so it executes once per tick.

Nginx: copy `deploy/nginx.conf` to `sites-enabled`, `deploy/ecgpt-proxy.conf` to `/etc/nginx/ecgpt-proxy.conf`, fix `server_name` and certificate paths, `nginx -t && systemctl reload nginx`. Features: HTTP->HTTPS, TLS 1.2/1.3, gzip, 6 MB body limit, stricter `limit_req` on `/api/v1/auth/`, WebSocket upgrade for `/socket.io/`, upload caching, keep-alive upstream. Set `NODE_ENV=production` so Express trusts one proxy hop for client IPs.

## Option B - Docker

```bash
docker build -t ecommerce-gpt-api .
cp .env.example .env.production && edit
docker compose -f deploy/docker-compose.prod.yml --env-file .env.production up -d --build
```
The compose file runs API + Nginx + Redis + RabbitMQ + Kafka and expects MySQL to be external (`MYSQL_HOST`). The image is multi-stage, non-root (uid 10001), has a `HEALTHCHECK` on `/health/live`, and copies only `src`, `database`, `scripts`, `public`. Run migrations once: `docker compose ... run --rm api node scripts/db-migrate.js`.

## Health, readiness, metrics

* `/health/live` - process up (use for liveness / container healthcheck).
* `/health/ready` - checks every DB, Redis, RabbitMQ, Kafka; 503 when a required one is down (use for load-balancer readiness).
* `/api/v1/system/metrics` (X-API-Key) - Prometheus text: uptime, memory, event-loop lag, request counters.

## Scaling notes

Stateless app (JWT, Redis for shared state) so horizontal scaling is: more instances behind Nginx. Socket.IO needs the Redis adapter (already on) and websocket transport or sticky sessions. Databases are separate per module, so the heaviest ones (order, catalog) can move to their own MySQL servers by changing connection settings per module (`config/database.js` reads host/port per registry entry). Kafka partitions (3) allow up to 3 parallel analytics consumers.

## Rollout / rollback

Deploy new code, run `db:migrate` (additive), `pm2 reload` (zero-downtime rolling in cluster mode; each worker drains in-flight requests on SIGTERM). Roll back by redeploying the previous release; migrations are additive so the old code still works against the newer schema.
