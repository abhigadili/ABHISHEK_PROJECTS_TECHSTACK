# ECommerceGPT – Docker Explained from Zero (Complete Beginner Guide)

**Project:** `~/Documents/PROJECTS_TECKSTACK/NodeJS_Projects/ECommerceGPT_WebAPI_ExpressNode`
**Written:** 10 December 2026 · **Docker used to verify:** Docker 28.1.1 + Compose v2.35.1 on Ubuntu

> **Who this is for:** someone who has never used Docker. Every Docker word is explained the first time it appears, every file I wrote is shown and explained line by line, and everything marked ✅ was actually run on this machine while writing this guide. Things I did **not** manage to verify are marked ⚠️ and listed honestly in section 13.

---

## 1. The 2-minute summary (read this first)

**What this project is made of**

| Piece | Where it runs | Docker involved? |
|---|---|---|
| The API (Node.js + Express) | **Natively on your machine** (`node src/server.js`) in development | ❌ no (a Docker image for it exists, but is only for production-style deployment) |
| MySQL (13 databases) | **Natively on your machine** (`127.0.0.1:3306`) | ❌ no – MySQL is *not* in Docker in this project |
| Redis | Docker container `ecgpt-redis` | ✅ yes |
| RabbitMQ | Docker container `ecgpt-rabbitmq` | ✅ yes |
| Kafka | Docker container `ecgpt-kafka` | ✅ yes |
| Elasticsearch | **Not used in this project** | ❌ (see 1.2) |

**1.1 What Docker changes I made (the complete list)**

| # | File | What it is | One-line purpose |
|---|---|---|---|
| 1 | `infra/docker-compose.yml` | Compose file | Starts Redis + RabbitMQ + Kafka for development |
| 2 | `scripts/infra.sh` | Shell script | A friendly wrapper: `scripts/infra.sh up` instead of a long docker command |
| 3 | `.env` / `.env.example` | Settings | Tell the app *where* Redis/RabbitMQ/Kafka are (`REDIS_URL`, `RABBITMQ_URL`, `KAFKA_BROKERS`) |
| 4 | `Dockerfile` | Image recipe | Packs the API itself into a Docker image (production style) |
| 5 | `.dockerignore` | Ignore list | Keeps secrets and junk out of that image |
| 6 | `deploy/docker-compose.prod.yml` | Compose file | Runs the **whole** stack in Docker: API + Nginx + Redis + RabbitMQ + Kafka |
| 7 | `deploy/nginx.docker.conf` | Nginx config | Tells the Nginx container how to forward traffic to the API container |

Everything else in the project (the Node.js code under `src/`) has **no idea Docker exists**. It only knows three addresses from `.env`. That is the key idea of this whole document.

**1.2 About Elasticsearch**
You mentioned Elasticsearch. **This project does not use it.** Product search is done with **MySQL `FULLTEXT` indexes**, with autocomplete results cached in Redis (see `src/modules/search/search.service.js`). Elasticsearch (and Kibana/Grafana) exist only in a *different* project on your machine (`ECommerce_WebAPI_ExpressNode`, containers named `ecomjs-*`). Section 11 shows how you *would* add Elasticsearch here as a worked example.

**1.3 The fastest path on a brand-new machine**
```bash
# 1. install Docker, Node 20, MySQL 8 (section 4)
# 2. get the code, then:
cd ECommerceGPT_WebAPI_ExpressNode
npm install
cp .env.example .env        # edit MYSQL_USER / MYSQL_PASSWORD and the change-me secrets
scripts/infra.sh up         # <-- the ONLY Docker step in development
npm run db:setup            # create + migrate + seed the 13 databases
scripts/start.sh            # API on http://localhost:24080  (Swagger: /docs)
```

---

## 2. Docker in plain English (concepts you need)

Think of **shipping containers**. A cargo ship does not care what is inside a container; each container is sealed and has the same shape. Docker does that for software.

| Word | Meaning | Analogy | In this project |
|---|---|---|---|
| **Image** | A read-only *package* containing a program and everything it needs (OS bits, libraries). Downloaded from a registry (Docker Hub). | A recipe + all ingredients, frozen | `redis:7-alpine`, `rabbitmq:3-management`, `apache/kafka:3.9.0` |
| **Container** | A *running* instance of an image. Start/stop/delete it freely. | One dish cooked from the recipe | `ecgpt-redis`, `ecgpt-rabbitmq`, `ecgpt-kafka` |
| **Registry** | Where images live (Docker Hub is the default). | A supermarket | pulled automatically on first `up` |
| **Port mapping** `HOST:CONTAINER` | A container has its *own* private network. `24379:6379` means "connect to port **24379 on my machine** and Docker forwards it to port **6379 inside** the container". | A phone extension | Redis 24379→6379 |
| **Volume** | A folder managed by Docker that **survives** when a container is deleted. Without it, deleting a container deletes its data. | An external hard disk | `redisdata`, `rabbitdata`, `kafkadata` |
| **Network** | A private virtual LAN. Containers on the same network reach each other **by service name** (`redis`, `kafka`). | An office LAN with a name directory | `ecommercegpt-infra_default` (dev), created automatically |
| **Dockerfile** | A text recipe for *building your own image*. | Writing your own recipe | `./Dockerfile` (the API) |
| **Docker Compose** | A tool that reads a **YAML file** describing *several* containers and starts them all with one command. | A menu ordering a full meal | `infra/docker-compose.yml` |
| **Compose project** | A group of containers started from one compose file; its name prefixes networks and volumes. | The table number | `ecommercegpt-infra` |
| **Healthcheck** | A command Docker runs every N seconds to see if the app inside is really working. | A pulse check | in the `Dockerfile` |
| **Restart policy** | What Docker does when a container dies or the machine reboots. | "Re-open the shop every morning" | `restart: unless-stopped` |

**Two commands to remember**

```bash
docker ps                                   # what is running right now
docker compose -f <file> up -d              # start everything in <file> in the background (-d = detached)
```

> **Important mental model:** Docker never "watches" or "reads" your files by itself. A compose file does *nothing* until **you (or a script) run `docker compose -f that-file up`**. In this project that command is hidden inside `scripts/infra.sh`.

---

## 3. The big picture – how everything connects

### 3.1 Development (what you use every day)

```text
                      YOUR MACHINE (Ubuntu)
 ┌───────────────────────────────────────────────────────────────────┐
 │                                                                   │
 │  Node.js API  (native process, port 24080)                        │
 │     │  reads settings from  .env                                  │
 │     │                                                             │
 │     ├──► MySQL  127.0.0.1:3306  (installed natively, 13 DBs)      │
 │     │                                                             │
 │     │   ┌────────────── DOCKER (infra/docker-compose.yml) ─────┐  │
 │     ├──►│ 127.0.0.1:24379 ─► container ecgpt-redis     :6379   │  │
 │     ├──►│ 127.0.0.1:24672 ─► container ecgpt-rabbitmq  :5672   │  │
 │     │   │ 127.0.0.1:24673 ─► (RabbitMQ web UI)         :15672  │  │
 │     └──►│ 127.0.0.1:24092 ─► container ecgpt-kafka     :9092   │  │
 │         └───────────────────────────────────────────────────────┘ │
 └───────────────────────────────────────────────────────────────────┘
```

The API talks to the containers **through the published ports on `127.0.0.1`**, exactly as if Redis/RabbitMQ/Kafka were installed normally. That is why the app code needs no Docker knowledge.

### 3.2 Production-style (`deploy/docker-compose.prod.yml`)

```text
 Internet ─► :80 ─► [nginx container] ─► [api container :24080]
                                              │  (Docker network, names = DNS)
                          ┌───────────────────┼───────────────────┐
                          ▼                   ▼                   ▼
                    [redis:6379]       [rabbitmq:5672]       [kafka:9092]

   MySQL = NOT in this compose; the api container must reach an external MySQL
```

Here the API is *inside* Docker too, so it uses **service names** (`redis`, `rabbitmq`, `kafka`) instead of `127.0.0.1:24xxx`.

### 3.3 Who "calls" a compose file? (your exact question)

```text
You type:  scripts/infra.sh up
              │
              ▼
scripts/infra.sh  runs:   docker compose -f infra/docker-compose.yml up -d
              │
              ▼
Docker CLI ─► Docker daemon (a background service that always runs: "dockerd")
              │  reads the YAML, pulls images if missing, creates network + volumes,
              ▼  starts containers, returns
Containers keep running on their own (restart: unless-stopped)
              │
              ▼
Later: you run scripts/start.sh  →  Node reads .env  →  connects to 127.0.0.1:24379 / 24672 / 24092
```

So: **a compose file is "hit" only by the `docker compose` command**, and **the app finds the containers only through the addresses in `.env`**. No other wiring exists.

---

## 4. Setting up a NEW machine, step by step

### Step 0 – What you need installed

| Tool | Version | Why | Check |
|---|---|---|---|
| Docker Engine + **Compose v2** | any recent (verified 28.x / v2.35) | the 3 infra containers | `docker --version` and `docker compose version` |
| Node.js | **20+** (verified 20.11) | the API | `node -v` |
| MySQL | **8.x** on `127.0.0.1:3306` | the 13 databases | `mysql --version` |
| git, curl, bash | any | scripts | |

### Step 1 – Install Docker (Ubuntu)

Simplest (Ubuntu 22.04 / 24.04):
```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2
sudo systemctl enable --now docker       # the daemon starts now and at every boot
sudo usermod -aG docker $USER            # lets you run docker without sudo
newgrp docker                            # or log out and log in once
docker run --rm hello-world              # test: should print "Hello from Docker!"
```
If `docker-compose-v2` is not available on your Ubuntu version, install Docker from Docker's official apt repository (docs.docker.com → "Install Docker Engine on Ubuntu"), which includes the `docker compose` plugin. ⚠️ I did not re-run these install commands (Docker was already installed here); they are the standard documented steps.

Windows/macOS: install **Docker Desktop**; it includes Compose. Use WSL2 on Windows and run the project's `.sh` scripts from the WSL shell.

### Step 2 – Install MySQL and create the app user

MySQL is **not** in Docker here. Install it normally (`sudo apt-get install mysql-server`) and create an account for the app. The code only touches databases whose name starts with `ecommerce_gpt_`, so grant on that pattern:

```sql
CREATE USER 'abhig'@'localhost' IDENTIFIED BY 'a-strong-password';
GRANT ALL ON `ecommerce\_gpt\_%`.* TO 'abhig'@'localhost';
```
(Use your own username/password; they go into `.env` – never into git.)

### Step 3 – Get the code and install Node packages
```bash
cd ECommerceGPT_WebAPI_ExpressNode
npm install
```

### Step 4 – Create your `.env`
```bash
cp .env.example .env
```
Edit these lines:

| Variable | Set to | Notes |
|---|---|---|
| `MYSQL_USER`, `MYSQL_PASSWORD` | your MySQL account from Step 2 | |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `INTERNAL_API_KEYS`, `WEBHOOK_SECRET` | any random strings **≥ 32 characters** | the app refuses to boot otherwise |
| `REDIS_URL` | leave `redis://127.0.0.1:24379` | matches the compose port mapping |
| `RABBITMQ_URL` | leave `amqp://guest:guest@127.0.0.1:24672` | `guest/guest` are RabbitMQ's default login |
| `KAFKA_BROKERS` | leave `127.0.0.1:24092` | matches the compose port mapping |

> **Golden rule:** the numbers in `.env` (`24379`, `24672`, `24092`) must equal the **left side** of the port mappings in `infra/docker-compose.yml`. Change one, change the other.

### Step 5 – Start the containers
```bash
scripts/infra.sh up
```
First time only, Docker **downloads the images** (Redis ≈ 40 MB, RabbitMQ ≈ 250 MB, Kafka ≈ 400 MB), so it takes a few minutes. After that it starts in seconds.

### Step 6 – Check they are alive
```bash
scripts/infra.sh status
```
Real output from this machine ✅:
```text
NAME             IMAGE                   STATUS       PORTS
ecgpt-kafka      apache/kafka:3.9.0      Up 4 hours   0.0.0.0:24092->9092/tcp
ecgpt-rabbitmq   rabbitmq:3-management   Up 4 hours   ...0.0.0.0:24672->5672/tcp, 0.0.0.0:24673->15672/tcp
ecgpt-redis      redis:7-alpine          Up 4 hours   0.0.0.0:24379->6379/tcp
```
Deeper checks ✅ (real results):
```bash
docker exec ecgpt-redis redis-cli ping        # -> PONG
```
RabbitMQ web UI: open **http://localhost:24673** (login `guest` / `guest`).

### Step 7 – Create the databases and start the API
```bash
npm run db:setup          # creates 13 databases, migrates tables, seeds demo data
scripts/start.sh          # starts the API in the background
curl http://localhost:24080/health/ready
```
Demo logins (password `Demo@12345`): `admin@ecommerce-gpt.local`, `alice@example.com`, …

### Step 8 – Everyday commands

| I want to… | Command |
|---|---|
| Start Redis/RabbitMQ/Kafka | `scripts/infra.sh up` |
| Stop them (data **kept**) | `scripts/infra.sh down` |
| See them | `scripts/infra.sh status` |
| Watch their logs | `scripts/infra.sh logs` (Ctrl+C to leave) |
| Start / stop the API | `scripts/start.sh` / `scripts/stop.sh` |
| **Delete all their data too** (⚠️ destructive) | `docker compose -f infra/docker-compose.yml down -v` |

---

## 5. File 1 in depth – `infra/docker-compose.yml` (development infra)

Full file, then every line explained.

```yaml
# Infrastructure containers ONLY (the application runs natively with Node). Own names/ports so nothing collides with other projects.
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

### 5.1 The general keys (apply to every service)

| Key | Meaning here |
|---|---|
| `name: ecommercegpt-infra` | The **compose project name**. Docker prefixes the auto-created network and volumes with it ✅: network `ecommercegpt-infra_default`, volumes `ecommercegpt-infra_redisdata`, `…_rabbitdata`, `…_kafkadata`. Without `name:` Docker would use the folder name (`infra`) and collide with other projects that also have an `infra/` folder. |
| `services:` | The list of containers to run (one entry per container). |
| `image:` | Which image to start. `redis:7-alpine` = Redis version 7 built on the tiny "alpine" Linux (≈ 40 MB). The part after `:` is the **tag** (version). |
| `container_name:` | The fixed name you see in `docker ps` (`ecgpt-redis`). Without it Docker invents `ecommercegpt-infra-redis-1`. A fixed name makes `docker exec ecgpt-redis …` easy, but means two copies of this project cannot run side by side. |
| `ports: ["HOST:CONTAINER"]` | Publish a container port on your machine (section 2). I deliberately used the **24xxx** range because other projects on this machine already use 6379, 5672, 9092 and 23xxx/26xxx. |
| `volumes: [name:/path]` | Mount a named volume at a path **inside** the container, so data survives restarts and deletions. The bottom `volumes:` block *declares* the three names. |
| `restart: unless-stopped` | Docker restarts the container if it crashes **and after a machine reboot**, unless *you* stopped it. That is why they were still "Up 4 hours". |

### 5.2 Redis
- `command: ["redis-server", "--appendonly", "yes"]` overrides the image's start command to turn on **AOF persistence** – Redis writes every change to a log in `/data` (the `redisdata` volume), so cached data and locks survive a restart. Without it Redis keeps data in memory only.
- Port **24379 → 6379** (6379 is Redis' standard port).
- Real check ✅: `redis-cli ping` → `PONG`; `dbsize` → 623 keys (rate-limit counters, cache, idempotency keys…).

### 5.3 RabbitMQ
- The tag `management` means the image includes the **web UI** plugin. ✅ Running version: 3.13.7.
- Two ports: **24672 → 5672** (AMQP, what the app connects to) and **24673 → 15672** (the web UI in your browser).
- Default login `guest` / `guest` – works because the official image allows it. Fine for development; **change it for production** (section 10).
- Volume `rabbitdata` → `/var/lib/rabbitmq` keeps queues and messages.

### 5.4 Kafka (the one that confuses everyone)
Kafka needs many settings. In plain words:

| Setting | Meaning |
|---|---|
| `KAFKA_PROCESS_ROLES: broker,controller` | **KRaft mode.** Older Kafka needed a separate program called ZooKeeper. Modern Kafka can manage itself; with one node, that single process plays both roles (*broker* = stores/serves messages, *controller* = manages the cluster). So no ZooKeeper container is needed. |
| `KAFKA_NODE_ID: 1` | This node's number. |
| `KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093` | The ports Kafka **opens inside** the container: 9092 for clients, 9093 for the internal controller. |
| `KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:24092` | **The address Kafka tells clients to use next.** A client first connects to the bootstrap address, then Kafka replies "talk to me at *this* address from now on". It must be an address the **client** can reach. Our client (Node, on the host) reaches Kafka at `localhost:24092`, so that is what we advertise. |
| `KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093` | Who votes in the controller group: node 1 at port 9093 (just itself). |
| `KAFKA_CONTROLLER_LISTENER_NAMES`, `KAFKA_LISTENER_SECURITY_PROTOCOL_MAP` | Which listener is the controller one, and "no encryption" (PLAINTEXT) for both. Fine for local development. |
| `…REPLICATION_FACTOR: 1`, `…MIN_ISR: 1` | Kafka normally keeps 3 copies of data. We have **one** broker, so 1 copy; otherwise Kafka would wait forever for non-existent replicas. |
| `KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"`, `KAFKA_NUM_PARTITIONS: 3` | A topic is created on first use with 3 partitions (parallel lanes). |

**⚠️ The advertised-listener trap (I hit it while writing this guide ✅).** Because Kafka advertises `localhost:24092`, running a Kafka tool *inside* the container fails:
```text
$ docker exec ecgpt-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
WARN ... Connection to node 1 (localhost/127.0.0.1:24092) could not be established.
Error ... Timed out waiting for a node assignment.
```
Inside the container nothing listens on 24092, so the "go to this address" reply leads nowhere. Fix: run the tool **from the host network** so `localhost:24092` is real ✅:
```bash
docker run --rm --network host apache/kafka:3.9.0 \
  /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:24092 --list
```
Real output ✅:
```text
__consumer_offsets
gpt.inventory
gpt.orders
gpt.payments
gpt.reviews
gpt.shipping
gpt.users
```
(The six `gpt.*` topics were created by the app itself at boot – see 6.3.) **Rule of thumb:** *the advertised address must be reachable by whoever is connecting.* In the production compose, clients are other containers, so it is `kafka:9092` instead (section 9).

### 5.5 The bottom `volumes:` block
```yaml
volumes:
  redisdata:
  rabbitdata:
  kafkadata:
```
Just declares the names (empty value = "use defaults"). Real files live under `/var/lib/docker/volumes/ecommercegpt-infra_<name>/_data` ✅ on the host.

---

## 6. What Redis, RabbitMQ and Kafka do **in this application** – how, when, where

First, the one-paragraph difference:

| | Redis | RabbitMQ | Kafka |
|---|---|---|---|
| Think of it as | a very fast **notebook in memory** | a **post office with queues** – one worker takes each job | a **permanent event diary** – many readers can replay it |
| Typical use | cache, counters, locks | background jobs (send email) | stream of business events (order placed) |
| Message after being read | n/a | **removed** once acknowledged | **kept** for days, each reader tracks its own position |

### 6.1 Redis – where and when it is used

Client created in `src/config/redis.js` (library `ioredis`), address from `REDIS_URL`.

| Feature | Code file | What happens, when |
|---|---|---|
| **Cache** | `src/utils/cache.js` | A catalogue/product read is stored for N seconds. Changing data bumps a "namespace version" so old entries are ignored instantly. |
| **Rate limiting** | `src/middleware/rateLimit.js` | Counts requests per client per minute (600/min; 30/min on login). Shared by all API workers. |
| **Idempotency keys** | `src/middleware/idempotency.js` | A retried `POST` with the same `Idempotency-Key` header returns the saved response instead of creating a second order/payment (kept 24 h). |
| **Distributed lock** | `src/utils/lock.js` | Stops two requests from doing the same critical thing at once (e.g. reserving the last item). |
| **Logout / token revoke** | `src/modules/auth/auth.service.js` | On logout the access token's id is stored so it can't be reused. |
| **Guest cart cache** | `src/modules/cart/cart.service.js` | Fast cart reads. |
| **Search autocomplete + "popular searches"** | `src/modules/search/search.service.js` | Cached suggestions; a sorted set ranks popular terms. |
| **Real-time (Socket.IO)** | `src/integrations/socket.js` | Redis pub/sub lets several API workers share live order-tracking rooms. |
| **De-duplicating Kafka events** | `src/consumers/analyticsProjector.js` | Kafka may deliver an event twice; `SET NX` ensures it is counted once. |
| **Health** | `GET /health/ready` | Pings Redis and reports `redis: up/down`. |

Switch it off: `REDIS_ENABLED=false` → the app still works (no cache, in-memory rate limit, no locks).

### 6.2 RabbitMQ – where and when it is used

Code: `src/config/rabbitmq.js` (connect, declare queues), producer `src/producers/queueProducer.js`, workers `src/consumers/queueWorkers.js`.

- **Five queues** (named in `src/constants/index.js`): `gpt.email`, `gpt.sms`, `gpt.push`, `gpt.invoice`, `gpt.report`.
- **Dead-letter queues:** each has a twin `<queue>.dlq`, bound through the exchange `gpt.dlx`. A job that fails **3 times** is moved there instead of being lost or retried forever.
- **When:** e.g. an order is placed → the API *publishes* an "email" job and returns immediately; a worker (in the same Node process) picks it up later and sends the mail. The slow work never blocks the customer.
- Real queue list ✅ (`docker exec ecgpt-rabbitmq rabbitmqctl list_queues name messages`):
```text
gpt.email 0      gpt.email.dlq 0
gpt.sms 0        gpt.sms.dlq 0
gpt.push 0       gpt.push.dlq 0
gpt.invoice 0    gpt.invoice.dlq 0
gpt.report 0     gpt.report.dlq 0
```
- **No Docker-side setup of queues is needed** – the app creates them at start (`assertQueue`). That is why the compose file has no queue definitions.
- If RabbitMQ is down the app logs a warning and delivers the notification **in-process** (fallback), so nothing is lost.

### 6.3 Kafka – where and when it is used

Code: `src/config/kafka.js` (client + `ensureTopics`), producer `src/producers/kafkaBridge.js`, consumer `src/consumers/analyticsProjector.js`.

- **Six topics** (3 partitions each, replication 1): `gpt.orders`, `gpt.payments`, `gpt.inventory`, `gpt.shipping`, `gpt.reviews`, `gpt.users`. Created by the app on boot (`ensureTopics`), not by compose.
- **Producer:** every domain event ("order.placed", "payment.succeeded"…) is also streamed to the matching topic. The message *key* is the aggregate id so all events of one order land in the same partition and stay in order.
- **Consumer:** the analytics projector (consumer group `gpt-analytics`) reads the topics and builds the dashboard numbers.
- If Kafka is down the analytics run **in-process** instead (the app keeps working).

### 6.4 What happens when the API boots (order of events)

From `src/server.js`:

1. Load `.env` (validated by zod; bad/missing settings → clear error and exit).
2. **Ping the 13 MySQL databases.** Any failure → log `database check failed` and **exit** (this is the only hard dependency).
3. If `RABBITMQ_ENABLED` → connect to RabbitMQ, declare queues, start workers. On failure → warn and fall back.
4. If `KAFKA_ENABLED` → `ensureTopics()`, start the bridge/consumer. On failure → warn and fall back.
5. Start the HTTP server on 24080 (Redis is connected on first use and keeps retrying in the background).

So: **MySQL must be up and the credentials correct; the three Docker services are optional at runtime**, but a "production-like" run wants all three.

---

## 7. The helper scripts

### 7.1 `scripts/infra.sh`
```bash
#!/usr/bin/env bash
set -eu; cd "$(dirname "$0")/.."; C="docker compose -f infra/docker-compose.yml"
case "${1:-status}" in up) $C up -d ;; down) $C down ;; status) $C ps ;; logs) $C logs -f --tail=100 ;; *) echo "usage: $0 up|down|status|logs"; exit 2 ;; esac
```
Line by line: `cd "$(dirname "$0")/.."` jumps to the project root no matter where you ran the script from; `C=…` stores the long command; `case` maps `up/down/status/logs` to compose sub-commands (`up -d`, `down`, `ps`, `logs -f`). **This is the only place where `infra/docker-compose.yml` gets referenced** (besides docs).

### 7.2 `scripts/start.sh` / `stop.sh`
Start/stop the **native** Node API (not Docker). `start.sh` runs `node src/server.js` in the background, saves its PID in `.run/api.pid`, and waits until `/health/live` answers. `stop.sh` sends a graceful `SIGTERM` after checking the PID really belongs to the API.

---

## 8. File 4 in depth – the `Dockerfile` (packing the API into an image)

You do **not** need this for development. It exists so the API can run *in* Docker (production style).

```dockerfile
# syntax=docker/dockerfile:1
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
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||24080)+'/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
```

| Line | Meaning |
|---|---|
| `FROM node:20-bookworm-slim AS deps` | **Stage 1** starts from an image that already has Node 20 on a slim Debian. Named `deps`. |
| `WORKDIR /app` | All following commands run in `/app` inside the image. |
| `COPY package.json package-lock.json ./` then `RUN npm ci --omit=dev` | Copies *only* the dependency lists first and installs production packages. **Why separate?** Docker caches each step; if your code changes but `package.json` doesn't, this slow step is reused. |
| second `FROM …` | **Stage 2** = the final, clean image. *Multi-stage build:* tools used for installing stay behind, so the result is smaller. |
| `ENV NODE_ENV=production` | Production mode (stricter cookies, trusted proxy headers, etc.). |
| `RUN useradd … uid 10001 app` | Creates a **non-root user**. If someone hacks the app they are not root in the container. |
| `COPY --from=deps … node_modules` | Takes the installed packages from stage 1. |
| `COPY src database scripts public` | Only the code the app needs (not docs, not `.env`). |
| `USER app` | Run as that non-root user from now on. |
| `EXPOSE 24080` | Documentation only: "this app listens on 24080" (it does not publish the port). |
| `HEALTHCHECK … /health/live` | Every 30 s Docker calls the app's `/health/live`; 3 failures → status `unhealthy`. |
| `CMD ["node","src/server.js"]` | The command that starts when a container is created. |

### `.dockerignore`
```text
node_modules
.env
logs
uploads
.git
docs
infra
*.log
```
Files listed here are **never sent** to Docker when building. Most important: **`.env`** – your passwords must never be baked into an image. (Settings are injected at run time instead.)

### Building it ✅ (verified during this write-up)
```bash
docker build -t ecommerce-gpt-api .
```
Result: **build succeeded, image size ≈ 299 MB** (I built it under a throw-away tag and deleted it afterwards).

---

## 9. Files 6 & 7 in depth – the production-style stack

`deploy/docker-compose.prod.yml`:
```yaml
name: ecommercegpt-prod
services:
  api:
    build: { context: .., dockerfile: Dockerfile }
    env_file: ../.env.production
    environment: { REDIS_URL: redis://redis:6379, RABBITMQ_URL: amqp://rabbitmq:5672, KAFKA_BROKERS: kafka:9092 }
    depends_on: [redis, rabbitmq, kafka]
    volumes: [uploads:/app/uploads, logs:/app/logs]
    restart: unless-stopped
    deploy: { resources: { limits: { memory: 768M } } }
  nginx:
    image: nginx:1.27-alpine
    ports: ["80:80"]
    volumes: ["./nginx.docker.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [api]
    restart: unless-stopped
  redis: { image: "redis:7-alpine", command: [...appendonly...], volumes: [redisdata:/data], restart: unless-stopped }
  rabbitmq: { image: "rabbitmq:3-management", volumes: [rabbitdata:/var/lib/rabbitmq], restart: unless-stopped }
  kafka:  # same as dev, but ADVERTISED_LISTENERS = PLAINTEXT://kafka:9092 and VOTERS = 1@kafka:9093
```

### 9.1 What is different from the dev compose, and why

| Topic | Dev (`infra/…`) | Prod (`deploy/…`) | Why |
|---|---|---|---|
| Is the API in Docker? | No (native) | **Yes** (`api` service built from the `Dockerfile`) | production runs everything as containers |
| `build:` | – | `context: ..` (project root), `dockerfile: Dockerfile` | the compose file lives in `deploy/`, the code is one level up |
| Where the API finds Redis | `127.0.0.1:24379` | `redis://redis:6379` | In a compose network each service name **is a host name**. Port is the container-side 6379, because API→Redis is container-to-container (no host mapping involved). |
| Kafka advertised address | `localhost:24092` | `kafka:9092` | clients are now other containers, reachable by service name |
| Published ports | Redis/Rabbit/Kafka all published | **only Nginx `80:80`** | brokers are private inside the network – safer |
| `env_file: ../.env.production` | – | secrets/settings for the API | compose reads that file and passes each line as an environment variable to the container |
| `environment:` | – | overrides the three broker URLs | takes priority over `env_file`, so even a wrong URL in the file is corrected |
| `depends_on` | – | start order: brokers → api → nginx | note: it waits for *start*, not for *ready* (no `condition: service_healthy`) |
| `volumes: uploads, logs` | – | persist uploaded images and logs | otherwise they vanish with the container |
| `deploy.resources.limits.memory: 768M` | – | caps the API at 768 MB | protect the host |
| Nginx | – | front door on port 80, forwards to `api:24080` | one public entrance; WebSocket support; upload size limit |

### 9.2 `deploy/nginx.docker.conf` (the Nginx container's rule book)
```nginx
upstream api { server api:24080; keepalive 16; }          # "api" = the compose service name
map $http_upgrade $connection_upgrade { default upgrade; '' close; }
server {
  listen 80; client_max_body_size 6m; gzip on; gzip_types application/json text/csv;
  location /socket.io/ { proxy_pass http://api; proxy_http_version 1.1;
      proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection $connection_upgrade; proxy_set_header Host $host; }
  location / { proxy_pass http://api; proxy_http_version 1.1; proxy_set_header Connection "";
      proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
- `upstream api { server api:24080; }` – forwards to the **container** named `api` on its port 24080.
- `/socket.io/` block – the `Upgrade`/`Connection` headers let **WebSocket** (live order tracking) pass through Nginx.
- `client_max_body_size 6m` – allows image uploads (the app limits files to 5 MB).
- `X-Forwarded-*` headers – tell the API the real client IP and protocol (the app trusts them only in production mode).
- The compose file mounts this file into the Nginx container at `/etc/nginx/conf.d/default.conf` (read-only `:ro`) – **that is the moment Nginx "reads" it**.
- There are two other proxy files, `deploy/nginx.conf` and `deploy/ecgpt-proxy.conf` – those are for Nginx installed **directly on a server** (with TLS), not used by Docker.

### 9.3 How you would run the production stack
```bash
cp .env.example .env.production        # then edit (see 9.4)
docker compose -f deploy/docker-compose.prod.yml --env-file .env.production up -d --build
docker compose -f deploy/docker-compose.prod.yml --env-file .env.production run --rm api node scripts/db-migrate.js
```
`--build` rebuilds the API image first; the `run --rm … db-migrate` creates the tables once.

### 9.4 ⚠️ Gaps you must close before using the prod compose
I validated the file syntax ✅ (`docker compose config` → OK) but I did **not** run the production stack end to end. Reading it carefully, these are the things a new machine needs and that are **not yet written**:

1. **`.env.production` does not exist.** Create it from `.env.example`. Set `NODE_ENV=production`, strong secrets, `COOKIE_SECURE=true`, real `CORS_ORIGINS`, `PUBLIC_URL`.
2. **MySQL is not in the compose and `127.0.0.1` does not work from a container.** Inside the `api` container `127.0.0.1` means *the container itself*, not your machine. Options:
   - **Option A – MySQL on the host:** set `MYSQL_HOST=host.docker.internal` and add this to the `api` service so Linux resolves it:
     ```yaml
     extra_hosts: ["host.docker.internal:host-gateway"]
     ```
     MySQL must also listen on the Docker bridge address (not only `127.0.0.1`) and the MySQL user must be allowed from that subnet (`'user'@'172.%'`). Changing `bind-address` needs sudo.
   - **Option B – MySQL as another container** (snippet in section 11.3).
   - **Option C – managed MySQL** (RDS/Cloud SQL): put its hostname in `MYSQL_HOST`.
3. **`depends_on` does not wait for readiness.** Add `healthcheck:` blocks and `condition: service_healthy` if the API races the brokers (the app tolerates broker absence, so this is a nicety).
4. **No TLS.** Nginx listens on port 80 only. Put certificates in front (the non-Docker `deploy/nginx.conf` shows a TLS example) or terminate TLS at a load balancer.
5. **RabbitMQ default `guest/guest`** – set `RABBITMQ_DEFAULT_USER` / `RABBITMQ_DEFAULT_PASS` and put the same in `RABBITMQ_URL`.
6. Quotes in `.env.production`: Compose's `env_file` strips quotes around values, but a plain `docker run --env-file` does **not** (it keeps the quote characters). See the smoke-test note in section 13.

---

## 10. Dev vs prod at a glance, and "any more files to write?"

| Need | File | Exists? |
|---|---|---|
| Dev brokers | `infra/docker-compose.yml` | ✅ |
| Wrapper script | `scripts/infra.sh` | ✅ |
| App image recipe | `Dockerfile` + `.dockerignore` | ✅ |
| Full stack compose | `deploy/docker-compose.prod.yml` | ✅ |
| Nginx-in-Docker config | `deploy/nginx.docker.conf` | ✅ |
| Production settings | `.env.production` | ❌ you create it |
| MySQL in Docker | – | ❌ optional (11.3) |
| Healthchecks on brokers, TLS, secrets handling | – | ❌ recommended for real production |
| `docker-compose.override.yml` (personal tweaks) | – | ❌ optional |
| Kubernetes manifests | – | ❌ not provided |

**For development nothing more is required.** The three containers + `.env` are enough.

---

## 11. "If a new service must be added, what should we do?"

A reusable **7-step recipe**, then two worked examples. (Examples are illustrations – they are **not** part of the project today.)

### 11.1 The recipe
1. **Pick image + tag** on Docker Hub (never rely on `latest`).
2. **Add a service** to `infra/docker-compose.yml`: `image`, `container_name`, `ports` (pick a free `24xxx` host port – check with `ss -ltn`), `volumes` for data, `restart`, `environment`.
3. **Declare any new volume** in the bottom `volumes:` block.
4. **Add a healthcheck** so you can tell "started" from "ready".
5. **Tell the app where it is:** add a variable to `src/config/environment.js` (zod schema), the matching line in `.env.example` and your `.env` (e.g. `ELASTICSEARCH_URL=http://127.0.0.1:24200`), plus an `…_ENABLED` flag.
6. **Write the client code** (a small `src/config/<service>.js`, connect in `src/server.js` in a try/catch with a **fallback** like Redis/Kafka have).
7. **Mirror it in `deploy/docker-compose.prod.yml`** using the service name as the host (`http://elasticsearch:9200`) and add it to the `api` service's `environment:` and `depends_on`. Document it, then `scripts/infra.sh up` (compose only creates the *new* container; the others keep running).

### 11.2 Worked example – Elasticsearch (single node, development)
```yaml
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.15.0
    container_name: ecgpt-elasticsearch
    environment:
      discovery.type: single-node          # no cluster, one node
      xpack.security.enabled: "false"      # dev only: no passwords/TLS
      ES_JAVA_OPTS: "-Xms512m -Xmx512m"    # limit memory
    ports: ["24200:9200"]
    volumes: [esdata:/usr/share/elasticsearch/data]
    healthcheck:
      test: ["CMD-SHELL", "curl -fs http://localhost:9200/_cluster/health || exit 1"]
      interval: 15s
      retries: 10
    restart: unless-stopped
# and under the bottom volumes:  esdata:
```
Then `.env`: `ELASTICSEARCH_URL=http://127.0.0.1:24200` and in code use `@elastic/elasticsearch`. Linux hosts may need `sudo sysctl -w vm.max_map_count=262144`. ⚠️ Illustrative only – not run here.

### 11.3 Worked example – MySQL as a container (if you do not want it on the host)
```yaml
  mysql:
    image: mysql:8.0
    container_name: ecgpt-mysql
    environment:
      MYSQL_ROOT_PASSWORD: change-me-root
      MYSQL_USER: abhig
      MYSQL_PASSWORD: change-me
    ports: ["24306:3306"]
    volumes: [mysqldata:/var/lib/mysql]
    restart: unless-stopped
# volumes: mysqldata:
```
`MYSQL_USER` gets no rights on the 13 databases by default – run once:
`docker exec -i ecgpt-mysql mysql -uroot -pchange-me-root -e "GRANT ALL ON \`ecommerce\_gpt\_%\`.* TO 'abhig'@'%';"`, then `.env`: `MYSQL_HOST=127.0.0.1`, `MYSQL_PORT=24306`. In the **prod** compose use `MYSQL_HOST=mysql`, `MYSQL_PORT=3306`. ⚠️ Not run here.

### 11.4 Worked example – a mail catcher for testing e-mails
The app can send SMTP mail (`SMTP_HOST`; when empty it writes `.eml` files instead). A tool like MailHog (`mailhog/mailhog`, SMTP 1025, web UI 8025) would let you *see* sent mails in a browser: add the container, then `SMTP_HOST=127.0.0.1`, `SMTP_PORT=<mapped 1025>`. ⚠️ Not tested with this app.

---

## 12. Daily operations & troubleshooting

### 12.1 Command cheat-sheet

| Task | Command |
|---|---|
| All running containers (all projects) | `docker ps` |
| Only this project's | `docker compose -f infra/docker-compose.yml ps` |
| Logs of one container | `docker logs -f --tail=100 ecgpt-kafka` |
| Open a shell inside | `docker exec -it ecgpt-redis sh` |
| Redis quick commands | `docker exec ecgpt-redis redis-cli ping` / `dbsize` / `keys 'cache:*'` |
| RabbitMQ queues | `docker exec ecgpt-rabbitmq rabbitmqctl list_queues name messages` |
| Kafka topics | `docker run --rm --network host apache/kafka:3.9.0 /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:24092 --list` |
| Restart one container | `docker restart ecgpt-redis` |
| Update to newer image | edit the tag in the compose file → `scripts/infra.sh up` |
| Free disk (unused images/containers) | `docker system prune` (⚠️ asks first; read what it lists) |
| Compose syntax check | `docker compose -f infra/docker-compose.yml config -q` |

### 12.2 Problems and fixes

| Symptom | Cause | Fix |
|---|---|---|
| `permission denied … /var/run/docker.sock` | your user is not in the `docker` group | `sudo usermod -aG docker $USER`, re-login |
| `port is already allocated` / `address already in use` | something else uses 24379/24672/24673/24092 | `ss -ltn \| grep 24379`; stop that or change the **left** number (and `.env`) |
| `container name "/ecgpt-redis" is already in use` | an old container with the same name exists | `docker rm -f ecgpt-redis` (data stays in the volume) |
| App log: `kafka unavailable, analytics runs in-process` | Kafka not up yet or wrong `KAFKA_BROKERS` | `scripts/infra.sh status`; give Kafka ~20 s after first start |
| Kafka tools hang from inside the container | advertised listener is `localhost:24092` (5.4) | use `--network host` and port 24092 |
| App log: `rabbitmq unavailable, using in-process delivery` | RabbitMQ not ready / wrong URL | check `RABBITMQ_URL`, UI at :24673 |
| `database check failed … caching_sha2_password … RSA public key` | MySQL 8 first-time login of a `caching_sha2_password` user over a non-TLS TCP connection, or a **wrong password** | verify the password; connect once with the `mysql` client to warm the auth cache; or use TLS/`mysql_native_password` for the app user |
| Everything lost after `down -v` | `-v` deletes volumes | don't use `-v` unless you want a clean slate |
| Container exits immediately | read `docker logs <name>` | usually a bad environment variable |
| Disk full | old images | `docker image prune` |

---

## 13. What I verified, and what I did not (honest status)

| Item | Status |
|---|---|
| `infra/docker-compose.yml` is valid (`docker compose config -q`) | ✅ run |
| The three containers are running with the shown images/ports/restart policy; named volumes + network exist | ✅ inspected |
| Redis answers `PONG`; RabbitMQ has the 5 queues + 5 DLQs; Kafka has the 6 `gpt.*` topics | ✅ run (real output above) |
| `deploy/docker-compose.prod.yml` syntax valid (with a dummy `.env.production`) | ✅ run |
| `Dockerfile` builds (≈ 299 MB image) | ✅ built, then removed |
| **A container from that image starts the API fully** | ⚠️ **not achieved.** My smoke test (`docker run --network host --env-file .env …`) started Node, loaded config, then **failed the MySQL login** with `caching_sha2_password … RSA public key` and exited (the container then showed `unhealthy`). The most likely cause is that `docker run --env-file` does not strip the quotes that `.env` files use, so the password was passed wrong (I could not inspect the password to confirm – that is a secret). The native run with the same `.env` works. |
| Production stack (`api` + Nginx + brokers) running end to end, Nginx proxying, WebSocket through Nginx | ⚠️ not run |
| MySQL reachable from the `api` container (host-gateway setup) | ⚠️ not set up (section 9.4) |
| Install commands in section 4 Step 1; Elasticsearch / MySQL / MailHog snippets in section 11 | ⚠️ standard documented steps, not executed |
| The API was **not running** when I wrote this guide (I did not start it) | – |

---

## 14. Glossary

| Term | Meaning |
|---|---|
| **AOF** | Append-Only File: Redis' change log that makes data survive restarts. |
| **AMQP** | The protocol RabbitMQ speaks (port 5672). |
| **Broker** | A server that moves messages (Kafka broker, RabbitMQ). |
| **Consumer group** | Readers sharing a Kafka topic; each message goes to one member of the group. |
| **DLQ** | Dead-letter queue: where failed jobs are parked. |
| **Daemon** | A background service (`dockerd`). |
| **Detached (`-d`)** | Run in the background, give the terminal back. |
| **Healthcheck** | A command that proves the app inside the container works. |
| **Idempotent** | Doing it twice has the same effect as once. |
| **KRaft** | Kafka's built-in cluster management (replaces ZooKeeper). |
| **Layer / cache** | Each Dockerfile line makes a layer; unchanged lines are reused when rebuilding. |
| **Partition** | One ordered lane inside a Kafka topic. |
| **Registry** | A store of images (Docker Hub). |
| **Reverse proxy** | A server (Nginx) that receives traffic and forwards it to apps. |
| **Service name** | A compose entry name (`redis`); it works as a host name on the compose network. |
| **Tag** | The version label after `:` in an image name. |
| **Topic** | A named stream of events in Kafka. |
| **Volume** | Docker-managed storage that outlives containers. |

## 15. Suggested learning path
1. Run `scripts/infra.sh up`, `status`, `logs`, `down`, `up` – watch what changes in `docker ps`.
2. Open the RabbitMQ UI (:24673) and see the five queues.
3. Place an order through Swagger (`/docs`) and watch Kafka/RabbitMQ activity in the API log (`logs/api.out`).
4. Read `infra/docker-compose.yml` again with section 5 beside it.
5. Add a harmless extra service (e.g. an Adminer/MailHog container) using the recipe in 11.1.
6. Only then look at the `Dockerfile` and the prod compose.
