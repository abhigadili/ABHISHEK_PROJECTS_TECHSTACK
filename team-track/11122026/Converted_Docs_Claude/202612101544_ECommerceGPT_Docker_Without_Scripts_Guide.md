# ECommerceGPT – Docker Without the `.sh` Scripts (Plain Commands Guide)

**Project:** `~/Documents/PROJECTS_TECKSTACK/NodeJS_Projects/ECommerceGPT_WebAPI_ExpressNode`
**Written:** 10 December 2026 · Verified with Docker 28.1.1 / Compose v2.35.1

The project has three helper scripts: `scripts/infra.sh`, `scripts/start.sh`, `scripts/stop.sh`. They are only **shortcuts**. Nothing in the app or in Docker depends on them. This guide shows every step with the **plain commands** the scripts run, so you can do everything by hand, and explains every Docker file I created.

---

## 1. What the scripts really do (and the plain command that replaces each)

| Script | What it runs inside | Plain replacement (run from the project root) |
|---|---|---|
| `scripts/infra.sh up` | `docker compose -f infra/docker-compose.yml up -d` | `docker compose -f infra/docker-compose.yml up -d` |
| `scripts/infra.sh down` | `docker compose -f infra/docker-compose.yml down` | `docker compose -f infra/docker-compose.yml down` |
| `scripts/infra.sh status` | `… ps` | `docker compose -f infra/docker-compose.yml ps` |
| `scripts/infra.sh logs` | `… logs -f --tail=100` | `docker compose -f infra/docker-compose.yml logs -f --tail=100` |
| `scripts/start.sh` | starts Node in background, saves PID, waits for health | `nohup node src/server.js > logs/api.out 2>&1 &` (see 4.2) – or simply `npm start` in a terminal |
| `scripts/stop.sh` | sends SIGTERM to the saved PID | `kill -TERM <pid>` (see 4.3) – or Ctrl+C if running in a terminal |

> The compose file is **only** used when *you* run `docker compose -f <file> …`. Docker never watches or auto-reads it.
> Tip: if you `cd infra` first, you can drop `-f`: `docker compose up -d` (Compose finds `docker-compose.yml` in the current folder).

---

## 2. What is in this project (Docker point of view)

| Piece | Runs where | In Docker? |
|---|---|---|
| API (Node.js + Express 5) | natively (`node src/server.js`) in development | No (an image recipe exists for production) |
| MySQL (13 databases) | natively on `127.0.0.1:3306` | **No** |
| Redis | container `ecgpt-redis` | Yes |
| RabbitMQ | container `ecgpt-rabbitmq` | Yes |
| Kafka | container `ecgpt-kafka` | Yes |
| Elasticsearch | **not used** (search = MySQL FULLTEXT + Redis cache) | – |

**Docker-related files I created:**

| File | Purpose |
|---|---|
| `infra/docker-compose.yml` | starts Redis + RabbitMQ + Kafka for development |
| `.env` / `.env.example` | tell the app where they are (`REDIS_URL`, `RABBITMQ_URL`, `KAFKA_BROKERS`) |
| `Dockerfile` + `.dockerignore` | pack the API into an image (production style) |
| `deploy/docker-compose.prod.yml` | whole stack in Docker: API + Nginx + Redis + RabbitMQ + Kafka |
| `deploy/nginx.docker.conf` | rules for the Nginx container |
| `scripts/*.sh` | optional shortcuts (this guide shows how to live without them) |

---

## 3. Docker vocabulary

| Word | Meaning |
|---|---|
| Image | read-only package of a program + its dependencies (`redis:7-alpine`) |
| Container | a running copy of an image (`ecgpt-redis`) |
| Port mapping `HOST:CONTAINER` | `24379:6379` → connect to 24379 on your machine, Docker forwards to 6379 inside |
| Volume | Docker-managed folder that survives container deletion |
| Network | private LAN; containers reach each other by **service name** |
| Dockerfile | recipe to build your own image |
| Compose | reads a YAML file and starts several containers together |
| Healthcheck | command Docker runs periodically to see if the app works |
| Restart policy | what Docker does after a crash/reboot |

---

## 4. New machine – full setup with plain commands only

### 4.1 Install the tools
```bash
# Docker (Ubuntu 22.04/24.04)
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker $USER && newgrp docker
docker run --rm hello-world            # must print "Hello from Docker!"
docker compose version                 # must print v2.x
# Node 20+ and MySQL 8 (installed normally, NOT in Docker)
node -v ; mysql --version
```
(If `docker-compose-v2` isn't available, use Docker's official apt repository. Windows/macOS: Docker Desktop. ⚠️ install commands not re-run here – Docker was already installed.)

MySQL account (the code only touches databases starting with `ecommerce_gpt_`):
```sql
CREATE USER 'abhig'@'localhost' IDENTIFIED BY 'a-strong-password';
GRANT ALL ON `ecommerce\_gpt\_%`.* TO 'abhig'@'localhost';
```

### 4.2 Run everything by hand
```bash
cd ECommerceGPT_WebAPI_ExpressNode

# 1) node packages
npm install

# 2) settings
cp .env.example .env
#    edit .env: MYSQL_USER, MYSQL_PASSWORD, and every change-me secret (>= 32 chars)
#    leave REDIS_URL=redis://127.0.0.1:24379  RABBITMQ_URL=amqp://guest:guest@127.0.0.1:24672  KAFKA_BROKERS=127.0.0.1:24092

# 3) containers (replaces scripts/infra.sh up)
docker compose -f infra/docker-compose.yml up -d

# 4) check them (replaces scripts/infra.sh status)
docker compose -f infra/docker-compose.yml ps
docker exec ecgpt-redis redis-cli ping            # -> PONG

# 5) databases: create + migrate + seed 13 DBs
npm run db:setup

# 6a) start the API in the foreground (see logs live; Ctrl+C stops it)
npm start
# 6b) OR in the background (replaces scripts/start.sh)
mkdir -p logs .run
nohup node src/server.js > logs/api.out 2>&1 < /dev/null &
echo $! > .run/api.pid

# 7) verify
curl http://localhost:24080/health/live
curl http://localhost:24080/health/ready          # swagger: http://localhost:24080/docs
```
Real results seen on this machine ✅: `docker compose … ps` lists `ecgpt-kafka` (apache/kafka:3.9.0, 24092→9092), `ecgpt-rabbitmq` (rabbitmq:3-management, 24672→5672 and 24673→15672), `ecgpt-redis` (redis:7-alpine, 24379→6379), all `Up`; `redis-cli ping` → `PONG`.

### 4.3 Stop by hand (replaces `scripts/stop.sh`)
```bash
# background API:
kill -TERM "$(cat .run/api.pid)"      # graceful: drains HTTP, closes brokers and DB pools
rm -f .run/api.pid
# containers:
docker compose -f infra/docker-compose.yml down          # data is kept in volumes
docker compose -f infra/docker-compose.yml down -v       # ⚠️ also DELETES the data volumes
```
If you lost the PID file: `ss -ltnp | grep 24080` shows the process; stop that PID with `kill -TERM`.

### 4.4 Opening the RabbitMQ web UI
`http://localhost:24673`, login `guest` / `guest`.

---

## 5. `infra/docker-compose.yml` explained line by line

```yaml
name: ecommercegpt-infra
services:
  redis:
    image: redis:7-alpine
    container_name: ecgpt-redis
    command: ["redis-server", "--appendonly", "yes"]
    ports: ["24379:6379"]
    volumes: [redisdata:/data]
    restart: unless-stopped
  rabbitmq:
    image: rabbitmq:3-management
    container_name: ecgpt-rabbitmq
    ports: ["24672:5672", "24673:15672"]
    volumes: [rabbitdata:/var/lib/rabbitmq]
    restart: unless-stopped
  kafka:
    image: apache/kafka:3.9.0
    container_name: ecgpt-kafka
    ports: ["24092:9092"]
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:24092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
      KAFKA_NUM_PARTITIONS: 3
    volumes: [kafkadata:/var/lib/kafka/data]
    restart: unless-stopped
volumes:
  redisdata:
  rabbitdata:
  kafkadata:
```

| Key | Meaning |
|---|---|
| `name:` | compose **project name**; prefixes the network/volumes ✅ (`ecommercegpt-infra_default`, `ecommercegpt-infra_redisdata`, …) so folders named `infra` in other projects don't collide |
| `image:` | what to run; `:7-alpine` is the version tag (alpine = tiny Linux, Redis ≈ 40 MB) |
| `container_name:` | fixed name in `docker ps` so `docker exec ecgpt-redis …` works (side effect: only one copy of the project at a time) |
| `ports:` | `host:container`. I used the **24xxx** range because other projects here already use 6379/5672/9092/23xxx/26xxx |
| `volumes:` | named volume mounted inside the container so data survives; declared in the bottom block |
| `restart: unless-stopped` | restart after crash **and reboot** unless you stopped it |
| Redis `--appendonly yes` | turns on AOF persistence so cache/locks survive a restart |
| RabbitMQ `:management` tag | includes the web UI; AMQP port 5672 → 24672, UI 15672 → 24673 |

**Kafka settings in plain words**

| Setting | Meaning |
|---|---|
| `PROCESS_ROLES: broker,controller` | **KRaft mode**: one process is both message store (broker) and cluster manager (controller) – no ZooKeeper needed |
| `LISTENERS` | ports opened **inside** the container: 9092 clients, 9093 controller |
| `ADVERTISED_LISTENERS: localhost:24092` | the address Kafka tells clients to use next; it must be reachable by the *client*. Our client (Node on the host) uses `localhost:24092` |
| `CONTROLLER_QUORUM_VOTERS` | who votes in the controller group (only itself) |
| `…REPLICATION_FACTOR: 1`, `MIN_ISR: 1` | one broker ⇒ one copy of data |
| `AUTO_CREATE_TOPICS_ENABLE`, `NUM_PARTITIONS: 3` | topics created on first use with 3 partitions |

**⚠️ Advertised-listener trap ✅ (hit while writing):** running a Kafka tool *inside* the container hangs, because it is told to use `localhost:24092`, where nothing listens inside the container. Run it on the host network instead:
```bash
docker run --rm --network host apache/kafka:3.9.0 \
  /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:24092 --list
```
Real output ✅: `__consumer_offsets`, `gpt.inventory`, `gpt.orders`, `gpt.payments`, `gpt.reviews`, `gpt.shipping`, `gpt.users`.

---

## 6. What Redis, RabbitMQ and Kafka do in this app

| | Redis | RabbitMQ | Kafka |
|---|---|---|---|
| Think of it as | fast in-memory notebook | post office with job queues | permanent event diary |
| After a message is read | – | removed once acknowledged | kept; each reader tracks its position |

**Redis** (`src/config/redis.js`, address from `REDIS_URL`): cache (`utils/cache.js`), rate limiting (`middleware/rateLimit.js`), idempotency keys (`middleware/idempotency.js`, 24 h), distributed lock (`utils/lock.js`), logout token revoke (`auth.service.js`), guest-cart cache, search autocomplete and popular searches (`search.service.js`), Socket.IO pub/sub (`integrations/socket.js`), de-duplicating Kafka events (`consumers/analyticsProjector.js`), and `/health/ready`. `REDIS_ENABLED=false` ⇒ app still works without them. ✅ `dbsize` showed 623 keys.

**RabbitMQ** (`config/rabbitmq.js`, `producers/queueProducer.js`, `consumers/queueWorkers.js`): five queues `gpt.email`, `gpt.sms`, `gpt.push`, `gpt.invoice`, `gpt.report`, each with a dead-letter twin `<queue>.dlq` through exchange `gpt.dlx`; a job failing 3 times is parked there. Example: order placed → email job published → API replies instantly → worker sends the mail later. Queues are created by the **app** at boot, not by compose. ✅ All 5 + 5 DLQs present with 0 messages. If RabbitMQ is down, delivery falls back to in-process.

**Kafka** (`config/kafka.js`, `producers/kafkaBridge.js`, `consumers/analyticsProjector.js`): six topics (`gpt.orders`, `gpt.payments`, `gpt.inventory`, `gpt.shipping`, `gpt.reviews`, `gpt.users`; 3 partitions) created by the app (`ensureTopics`). Every domain event is also streamed to its topic (key = aggregate id ⇒ ordered per order). Consumer group `gpt-analytics` builds dashboard numbers. If Kafka is down, analytics run in-process.

**Boot order (`src/server.js`):** load/validate `.env` → ping 13 MySQL DBs (**failure ⇒ exit**) → RabbitMQ (fallback on failure) → Kafka (fallback on failure) → HTTP server on 24080. So MySQL is the only hard dependency.

---

## 7. How the pieces "call" each other (no scripts)

```text
YOU run:  docker compose -f infra/docker-compose.yml up -d
            → Docker daemon reads the YAML, pulls images, creates network+volumes, starts containers
YOU run:  npm start   (or nohup node src/server.js …)
            → Node reads .env → config/environment.js → connects to 127.0.0.1:24379 / 24672 / 24092
```
Two links only: **(a)** the `docker compose` command is what reads a compose file; **(b)** the numbers in `.env` must equal the **left side** of the port mappings.

---

## 8. `Dockerfile` (packs the API into an image – production style)

```dockerfile
FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:20-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
RUN useradd --create-home --uid 10001 app && mkdir -p logs uploads && chown -R app:app /app
COPY --from=deps --chown=app:app /app/node_modules ./node_modules
COPY --chown=app:app package.json ./
COPY --chown=app:app src ./src
COPY --chown=app:app database ./database
COPY --chown=app:app scripts ./scripts
COPY --chown=app:app public ./public
USER app
EXPOSE 24080
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||24080)+'/health/live')…"
CMD ["node", "src/server.js"]
```
- Stage 1 (`deps`) installs production packages; copying only `package*.json` first lets Docker **cache** this slow step.
- Stage 2 is the clean final image (multi-stage ⇒ smaller). Runs as **non-root** user `app` (uid 10001).
- It copies `src`, `database`, `public` and `scripts` – the `scripts` folder is copied **because `db-migrate.js` etc. live there** (the `.sh` files come along but are not used inside the container; the container starts with `node src/server.js` directly).
- `HEALTHCHECK` calls `/health/live` every 30 s; `CMD` starts the app.
- `.dockerignore` (`node_modules`, `.env`, `logs`, `uploads`, `.git`, `docs`, `infra`, `*.log`) keeps secrets and junk out. **`.env` is never baked into the image.**

Build ✅ (verified, then removed): `docker build -t ecommerce-gpt-api .` → success, ≈ **299 MB**.

---

## 9. Production-style stack (`deploy/docker-compose.prod.yml`)

Services: `api` (built from the Dockerfile), `nginx` (port 80), `redis`, `rabbitmq`, `kafka`.

| Topic | Dev compose | Prod compose |
|---|---|---|
| API | native Node | container built from `Dockerfile` (`build: {context: .., dockerfile: Dockerfile}`) |
| Broker addresses | `127.0.0.1:24xxx` | service names: `redis://redis:6379`, `amqp://rabbitmq:5672`, `kafka:9092` (forced via `environment:`) |
| Kafka advertised address | `localhost:24092` | `kafka:9092` (clients are other containers) |
| Published ports | all brokers | **only Nginx `80:80`** |
| Settings | `.env` | `env_file: ../.env.production` |
| Extras | – | uploads/logs volumes, 768 MB memory cap, `depends_on` start order |

`deploy/nginx.docker.conf`: `upstream api { server api:24080; }` forwards to the API container; `/socket.io/` passes WebSocket upgrade headers; `client_max_body_size 6m` allows image uploads; `X-Forwarded-*` headers give the real client IP. Compose mounts it at `/etc/nginx/conf.d/default.conf` (read-only) – that's when Nginx reads it.

Run (plain commands):
```bash
cp .env.example .env.production                       # then edit
docker compose -f deploy/docker-compose.prod.yml --env-file .env.production up -d --build
docker compose -f deploy/docker-compose.prod.yml --env-file .env.production run --rm api node scripts/db-migrate.js
docker compose -f deploy/docker-compose.prod.yml down      # stop
```
Syntax validated ✅ (`docker compose config`), but ⚠️ **not run end to end**.

**⚠️ Gaps to close first:** (1) `.env.production` doesn't exist – create it (`NODE_ENV=production`, strong secrets, `COOKIE_SECURE=true`, real `CORS_ORIGINS`/`PUBLIC_URL`). (2) **MySQL isn't in the compose and `127.0.0.1` inside a container means the container itself.** Use host MySQL via `MYSQL_HOST=host.docker.internal` + `extra_hosts: ["host.docker.internal:host-gateway"]` on `api` (MySQL must listen on the Docker bridge and the user be allowed from `172.%`), or a MySQL container (section 10.3), or a managed MySQL host. (3) `depends_on` waits for *start*, not *ready* – add healthchecks if needed. (4) No TLS (port 80 only). (5) RabbitMQ is still `guest/guest` – set `RABBITMQ_DEFAULT_USER/PASS` and update `RABBITMQ_URL`. (6) Compose's `env_file` strips quotes; plain `docker run --env-file` does not.

---

## 10. Adding a new service

**Recipe:** pick image+tag → add service to `infra/docker-compose.yml` (image, container_name, free `24xxx` host port, volume, restart, environment) → declare volume → add healthcheck → add URL + `…_ENABLED` to `src/config/environment.js`, `.env.example`, `.env` → write client in `src/config/<name>.js`, connect in `src/server.js` in try/catch with a fallback → mirror in `deploy/docker-compose.prod.yml` using the service name as host. Apply with the same `docker compose -f infra/docker-compose.yml up -d` (only the new container is created).

**10.2 Example – Elasticsearch (illustrative, not run)**
```yaml
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.15.0
    container_name: ecgpt-elasticsearch
    environment:
      discovery.type: single-node
      xpack.security.enabled: "false"      # dev only
      ES_JAVA_OPTS: "-Xms512m -Xmx512m"
    ports: ["24200:9200"]
    volumes: [esdata:/usr/share/elasticsearch/data]
    healthcheck:
      test: ["CMD-SHELL", "curl -fs http://localhost:9200/_cluster/health || exit 1"]
      interval: 15s
      retries: 10
    restart: unless-stopped
# bottom volumes:  esdata:
```
`.env`: `ELASTICSEARCH_URL=http://127.0.0.1:24200`. Linux may need `sudo sysctl -w vm.max_map_count=262144`.

**10.3 Example – MySQL as a container (illustrative, not run)**
```yaml
  mysql:
    image: mysql:8.0
    container_name: ecgpt-mysql
    environment: { MYSQL_ROOT_PASSWORD: change-me-root, MYSQL_USER: abhig, MYSQL_PASSWORD: change-me }
    ports: ["24306:3306"]
    volumes: [mysqldata:/var/lib/mysql]
    restart: unless-stopped
```
Then grant: `docker exec -i ecgpt-mysql mysql -uroot -pchange-me-root -e "GRANT ALL ON \`ecommerce\_gpt\_%\`.* TO 'abhig'@'%';"`; `.env`: `MYSQL_HOST=127.0.0.1`, `MYSQL_PORT=24306` (prod compose: `MYSQL_HOST=mysql`, `3306`).

---

## 11. Command cheat-sheet (all plain)

| Task | Command |
|---|---|
| Start infra | `docker compose -f infra/docker-compose.yml up -d` |
| Stop infra (keep data) | `docker compose -f infra/docker-compose.yml down` |
| Status / logs | `docker compose -f infra/docker-compose.yml ps` / `… logs -f --tail=100` |
| Everything running | `docker ps` |
| One container's logs | `docker logs -f --tail=100 ecgpt-kafka` |
| Shell inside | `docker exec -it ecgpt-redis sh` |
| Redis | `docker exec ecgpt-redis redis-cli ping` |
| RabbitMQ queues | `docker exec ecgpt-rabbitmq rabbitmqctl list_queues name messages` |
| Kafka topics | `docker run --rm --network host apache/kafka:3.9.0 /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:24092 --list` |
| Restart one | `docker restart ecgpt-redis` |
| Validate YAML | `docker compose -f infra/docker-compose.yml config -q` |
| API (foreground) | `npm start` · health: `curl localhost:24080/health/live` |

## 12. Troubleshooting

| Symptom | Cause → fix |
|---|---|
| `permission denied … docker.sock` | not in docker group → `sudo usermod -aG docker $USER`, re-login |
| `port is already allocated` | another process → `ss -ltn \| grep 24379`; stop it or change the **left** port (and `.env`) |
| `container name … already in use` | `docker rm -f ecgpt-redis` (data stays in the volume) |
| `kafka unavailable, analytics runs in-process` | Kafka still starting or wrong `KAFKA_BROKERS` – wait ~20 s, check `ps` |
| Kafka tools hang inside the container | advertised listener → use `--network host` + port 24092 |
| `rabbitmq unavailable, using in-process delivery` | check `RABBITMQ_URL`, UI at :24673 |
| `database check failed … caching_sha2_password … RSA public key` | wrong password or first-time MySQL 8 login over non-TLS → verify password, connect once with the `mysql` client, or use TLS |
| Data vanished | `down -v` deletes volumes |

## 13. Honest verification status

| Item | Status |
|---|---|
| Dev compose valid; 3 containers running with shown images/ports/restart policy; volumes + network exist | ✅ |
| Redis `PONG`; RabbitMQ 5 queues + 5 DLQs; Kafka 6 `gpt.*` topics | ✅ |
| Prod compose syntax valid; `Dockerfile` builds (≈ 299 MB) | ✅ |
| Container from the image serving the API | ⚠️ not achieved – smoke test reached the MySQL check and failed login (`caching_sha2_password`); likely `docker run --env-file` keeping quotes (unconfirmed; secret not inspected). Native run works |
| Prod stack end to end, Nginx proxying, MySQL from container | ⚠️ not run |
| Install commands, Elasticsearch/MySQL snippets | ⚠️ not executed |
| The scripts-free commands in sections 1/4 | the compose/`docker exec`/`curl` ones ✅ were run; `nohup node …` / `kill -TERM` mirror the script lines but I did not start the API in this session |

## 14. Glossary
**AOF** Redis change log · **AMQP** RabbitMQ protocol · **Broker** message server · **Consumer group** readers sharing a Kafka topic · **DLQ** parking queue for failed jobs · **Detached (`-d`)** run in background · **Idempotent** same effect if done twice · **KRaft** Kafka self-management (no ZooKeeper) · **Partition** ordered lane in a topic · **Reverse proxy** Nginx forwarding to the app · **Service name** compose entry that works as a hostname · **Tag** image version label · **Volume** storage outliving containers.
