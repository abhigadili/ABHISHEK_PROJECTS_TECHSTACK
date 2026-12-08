# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 8 — MULTIPLE REACT + NODE.JS APPLICATIONS

This part brings together **every** application defined in Part 3 into one realistic, multi-container local architecture — the exact shape this documentation carries forward into Jenkins CI/CD (Parts 11-14) and Kubernetes (Parts 17-20).

```text
react-portal          (customer-facing storefront)
react-admin           (internal admin tool)
react-dashboard       (analytics dashboard)

node-auth-service     (authentication API)
node-user-service     (user profile API)
node-product-service  (product catalog API)
node-order-service    (order/checkout API)
```

---

## Complete Architecture

```text
                              ┌─────────────────┐
                              │     Browser      │
                              └────────┬─────────┘
                                       │  HTTP (port 80/443)
                                       ↓
                          ┌────────────────────────┐
                          │   Nginx Reverse Proxy    │   (single public entry point)
                          │      (edge-nginx)         │
                          └────────────┬────────────┘
                     ┌──────────────────┼──────────────────┐
                     ↓                  ↓                  ↓
              ┌─────────────┐   ┌─────────────┐    ┌──────────────┐
              │ react-portal │   │ react-admin  │    │react-dashboard│
              │  (Nginx,     │   │  (Nginx,     │    │  (Nginx,      │
              │   port 80)   │   │   port 80)   │    │   port 80)    │
              └──────┬───────┘   └──────┬───────┘    └───────┬───────┘
                     │                  │                    │
                     └──────────────────┼────────────────────┘
                                        ↓  /api/* requests
                          ┌────────────────────────┐
                          │  API Gateway (Nginx)     │   (single internal routing point for all APIs)
                          │      (api-gateway)        │
                          └────────────┬────────────┘
             ┌──────────────┬──────────┼───────────┬──────────────┐
             ↓              ↓          ↓            ↓
      ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
      │ node-auth-  │ │ node-user- │ │node-product-│ │ node-order- │
      │  service    │ │  service   │ │  service    │ │  service    │
      │ port 4001   │ │ port 4002  │ │ port 4004   │ │ port 4003   │
      └──────┬──────┘ └──────┬─────┘ └──────┬──────┘ └──────┬──────┘
             │               │               │               │
             └───────────────┴───────┬───────┴───────────────┘
                                      ↓
                       ┌──────────────────────────────┐
                       ↓                              ↓
               ┌──────────────┐               ┌──────────────┐
               │  PostgreSQL   │               │     Redis     │
               │ (postgres-db) │               │ (redis-cache) │
               │  port 5432    │               │  port 6379    │
               └──────────────┘               └──────────────┘
```

---

### How Many Docker Containers

Counting every distinct running container in this local setup:

| # | Container | Role |
|---|---|---|
| 1 | `edge-nginx` | Public reverse proxy — the only container exposed to the host/outside world |
| 2 | `react-portal` | Static frontend (Nginx-served, Part 6) |
| 3 | `react-admin` | Static frontend (Nginx-served) |
| 4 | `react-dashboard` | Static frontend (Nginx-served) |
| 5 | `api-gateway` | Internal Nginx routing all `/api/*` calls to the correct backend service |
| 6 | `node-auth-service` | Node.js API (Part 7 pattern) |
| 7 | `node-user-service` | Node.js API |
| 8 | `node-product-service` | Node.js API |
| 9 | `node-order-service` | Node.js API |
| 10 | `postgres-db` | Shared PostgreSQL instance (multiple logical databases) |
| 11 | `redis-cache` | Shared Redis instance (caching + session storage) |

**Total: 11 containers** for the complete local multi-application stack — every one of them independently built/versioned/deployed in later CI/CD parts, but running together here via one `docker-compose.yml`.

---

### How Networking Works

Docker Compose automatically creates one default network for the whole project unless you define custom ones — but for a realistic architecture, this documentation defines **two explicit, purpose-scoped networks** (Part 5, topic 18), matching a real production network-segmentation pattern:

```text
frontend-network:  edge-nginx, react-portal, react-admin, react-dashboard, api-gateway
backend-network:   api-gateway, node-auth-service, node-user-service, node-product-service,
                    node-order-service, postgres-db, redis-cache
```

`api-gateway` deliberately sits on **both** networks — it's the only bridge between the frontend-facing tier and the backend tier. This means, for example, `react-portal` (frontend-network only) has **no direct network path** to `postgres-db` (backend-network only) — it can only ever reach data through `api-gateway` → the appropriate Node service. This is a genuine security boundary, not just an organizational convenience: even if `react-portal`'s container were compromised, it could not directly connect to the database.

---

### How Services Communicate

All communication is plain HTTP over the internal Docker networks, using **container names as hostnames** (see Internal Docker DNS below) — no hardcoded IP addresses anywhere in any service's configuration.

**Example: `react-portal` fetching orders.** The browser (outside Docker entirely) never talks to `node-order-service` directly — it calls the public edge, which the browser knows only as `http://localhost` (or a real domain in production):
```text
Browser → GET http://localhost/api/orders/1234
   → edge-nginx receives it, proxies /api/* to api-gateway:80
   → api-gateway's routing rule for /api/orders/* proxies to node-order-service:4003
   → node-order-service queries postgres-db:5432, returns JSON
   → response flows back through the same chain to the browser
```
`react-portal`'s frontend code is configured (via the runtime-config technique from Part 6, topic 7) with `API_BASE_URL=http://localhost/api` — it never needs to know that `node-order-service` exists at all; that routing decision belongs entirely to `api-gateway`.

**Service-to-service example:** `node-order-service` calling `node-user-service` to validate a customer before creating an order:
```ts
const response = await fetch(`http://node-user-service:4002/api/users/${userId}`);
```
Notice this call uses the **internal** container name and **internal** port directly — it bypasses `api-gateway` entirely, since this is backend-to-backend traffic on the shared `backend-network`, not a public request.

---

### How Ports Are Assigned

| Service | Internal port | Host-published port (dev only) |
|---|---|---|
| `edge-nginx` | 80 | **80** (the only container published to the host) |
| `react-portal` | 80 | *(not published — only reachable via edge-nginx)* |
| `react-admin` | 80 | *(not published)* |
| `react-dashboard` | 80 | *(not published)* |
| `api-gateway` | 80 | *(not published)* |
| `node-auth-service` | 4001 | 4001 *(published for local debugging convenience only)* |
| `node-user-service` | 4002 | 4002 |
| `node-product-service` | 4004 | 4004 |
| `node-order-service` | 4003 | 4003 |
| `postgres-db` | 5432 | 5432 |
| `redis-cache` | 6379 | 6379 |

**Convention used throughout this documentation:** Node.js services are numbered `400X` in a fixed, memorable order — auth=1, user=2, order=3, product=4 — this exact numbering is reused unchanged in every later part (Jenkins pipelines, Kubernetes Service definitions).

**Real-world equivalent:** in production (Part 18+), only `edge-nginx`'s equivalent (a Kubernetes Ingress) is ever exposed outside the cluster — the debug port publishing shown above for the Node services is explicitly a **local-development-only convenience**, never done in a real production deployment.

---

### Internal Docker DNS

**How it works internally:** Every container on a Docker Compose **user-defined** network is automatically registered with Docker's embedded DNS server (Part 5, topic 18) under its **service name** — no manual `/etc/hosts` editing, no hardcoded IPs, and no extra configuration required.

```bash
docker compose exec node-order-service sh
# inside the container:
nslookup node-user-service
# Name: node-user-service
# Address: 172.20.0.5  (Docker automatically resolves it)

curl http://node-user-service:4002/healthz
# OK
```
If a container is recreated (e.g., during a rolling update of `node-user-service`), it may get a **different internal IP address** — but its DNS name never changes, which is exactly why every service configuration in this documentation references other services **by name**, never by IP.

---

### External vs Internal Ports

This is a critical distinction that trips up many beginners:

- **Internal port** — the port a process *inside* the container actually binds to and listens on (e.g., `node-order-service` always binds to `4003` inside its own container, regardless of anything else).
- **External (published/host) port** — the port on the **host machine** that Docker forwards to a container's internal port, configured via `ports:` in Compose or `-p` with `docker run`.

These can differ freely: `docker run -p 9000:4003 node-order-service` would make the service reachable at `http://localhost:9000` on the host, while the application code and its `EXPOSE 4003` declaration remain completely unchanged. Other containers on the same Docker network **always** use the internal port (`4003`) when talking to each other — the external/host port is only relevant to things *outside* Docker's network entirely (a developer's browser, `curl` from the host terminal).

---

### Environment Variables (Per Service)

Each service receives only the environment variables it actually needs, following the principle of least configuration surface:

```yaml
node-order-service:
  environment:
    - NODE_ENV=development
    - PORT=4003
    - DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/orders
    - REDIS_URL=redis://redis-cache:6379
    - USER_SERVICE_URL=http://node-user-service:4002
```
Note `USER_SERVICE_URL` — rather than hardcoding `http://node-user-service:4002` inside `node-order-service`'s source code, it's injected as configuration. This means the *exact same image* could be pointed at a different user-service location (e.g., during a migration, or in a different environment) without a code change or rebuild — directly applying the Part 6/7 environment-variable-driven configuration principle to service-to-service URLs, not just database URLs.

---

### Service Discovery

**What it is:** The general mechanism by which one service finds the network location of another, without hardcoding IP addresses.

**How it works at this local scale:** Docker Compose's embedded DNS (described above) **is** the service discovery mechanism — a service name is always resolvable and always routes to a currently-running healthy container. This is "DNS-based service discovery," the simplest form.

**How it evolves in production:** Kubernetes (Part 17) uses the exact same DNS-based approach at a much larger scale — every Kubernetes `Service` gets a cluster-internal DNS name (`node-order-service.default.svc.cluster.local`) resolved via `kube-dns`/CoreDNS, additionally load-balancing across every healthy Pod backing that service. The mental model established here with plain Docker Compose transfers directly and is not a throwaway local-only concept.

---

### Reverse Proxy

**What it is:** `edge-nginx`, the single container that receives all external traffic and forwards (proxies) it to the correct internal service based on the request path/hostname — the only container in the entire stack published to the host.

**Why it exists:** Without it, a browser would need to know the exact host/port of `react-portal`, `react-admin`, and `react-dashboard` individually (three different published ports) — a reverse proxy consolidates everything behind one address and one port (`localhost:80`), exactly matching how a real production domain works (`myapp.com` for everything, with path/subdomain-based routing underneath).

**`edge-nginx.conf`:**
```nginx
server {
    listen 80;

    location / {
        proxy_pass http://react-portal:80;
    }

    location /admin/ {
        proxy_pass http://react-admin:80/;
    }

    location /dashboard/ {
        proxy_pass http://react-dashboard:80/;
    }

    location /api/ {
        proxy_pass http://api-gateway:80/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

### API Gateway

**What it is:** `api-gateway`, a second, internal-only Nginx instance whose sole job is routing `/api/*` requests to the correct backend Node.js microservice — distinct from `edge-nginx`, which routes between the three *frontend* apps and everything under `/api/`.

**Why a separate gateway from the reverse proxy:** Separation of concerns — `edge-nginx` deals with "which frontend app," `api-gateway` deals with "which backend microservice." This mirrors real microservice architectures where an API gateway (Kong, AWS API Gateway, or, as here, a purpose-built Nginx config) commonly also handles cross-cutting concerns like rate limiting, request authentication, and response caching, independent of frontend routing concerns.

**`api-gateway.conf`:**
```nginx
server {
    listen 80;

    location /api/auth/ {
        proxy_pass http://node-auth-service:4001/;
    }

    location /api/users/ {
        proxy_pass http://node-user-service:4002/;
    }

    location /api/products/ {
        proxy_pass http://node-product-service:4004/;
    }

    location /api/orders/ {
        proxy_pass http://node-order-service:4003/;
    }
}
```

---

### Database Containers

A single `postgres-db` container hosts **multiple logical databases** — one per service that needs one — a common, resource-efficient pattern for **local development** (production, per Part 20/26, would typically use one managed database instance/cluster per service, or at minimum stronger isolation):

```sql
-- init-databases.sql, mounted into postgres-db's init directory
CREATE DATABASE auth;
CREATE DATABASE users;
CREATE DATABASE products;
CREATE DATABASE orders;
```

Each service connects only to its own database — `node-order-service` never has credentials for the `users` database, enforcing logical data ownership boundaries even though the databases physically share one Postgres process locally.

---

### Redis

**What it is:** `redis-cache`, a single shared in-memory data store used for two distinct purposes across the services: response caching (`node-product-service` caches product catalog lookups to reduce database load) and session/token storage (`node-auth-service` stores active session tokens with automatic expiration).

```ts
// node-product-service — caching example
const cached = await redisClient.get(`product:${productId}`);
if (cached) return JSON.parse(cached);
const product = await db.query('SELECT * FROM products WHERE id = $1', [productId]);
await redisClient.setEx(`product:${productId}`, 300, JSON.stringify(product)); // cache 5 minutes
```

---

### Message Brokers (If Required)

**Not included in this local setup** — at the scale of 4 microservices with simple synchronous request/response needs (validate a user, fetch a product, create an order), direct HTTP calls between services (as shown above) are simpler, easier to debug locally, and entirely sufficient.

**When a message broker (RabbitMQ/Kafka) would become necessary:** if services need to react to events **asynchronously** without direct coupling — e.g., `node-order-service` publishing an `OrderCreated` event that both `node-user-service` (to update loyalty points) and a future notification service (to send a confirmation email) consume independently, without `node-order-service` needing to know either of them exists. This documentation's architecture is explicitly identified here as **not yet requiring this complexity** — introducing a message broker prematurely, before a genuine asynchronous/decoupling need exists, would violate the "don't over-engineer" principle. It is called out here specifically so the decision is a deliberate, documented one rather than an oversight.

---

## Complete `docker-compose.yml`

```yaml
version: "3.9"

networks:
  frontend-network:
  backend-network:

volumes:
  postgres-data:
  redis-data:

services:

  # ── Edge / Public entry point ──────────────────────────────
  edge-nginx:
    image: nginx:1.27-alpine
    ports:
      - "80:80"
    volumes:
      - ./edge-nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - react-portal
      - react-admin
      - react-dashboard
      - api-gateway
    networks:
      - frontend-network

  # ── Frontend applications ──────────────────────────────────
  react-portal:
    build: ./react-portal
    networks:
      - frontend-network

  react-admin:
    build: ./react-admin
    networks:
      - frontend-network

  react-dashboard:
    build: ./react-dashboard
    networks:
      - frontend-network

  # ── API Gateway ─────────────────────────────────────────────
  api-gateway:
    image: nginx:1.27-alpine
    volumes:
      - ./api-gateway.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - node-auth-service
      - node-user-service
      - node-product-service
      - node-order-service
    networks:
      - frontend-network
      - backend-network

  # ── Backend microservices ──────────────────────────────────
  node-auth-service:
    build: ./node-auth-service
    ports:
      - "4001:4001"
    environment:
      - NODE_ENV=development
      - PORT=4001
      - DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/auth
      - REDIS_URL=redis://redis-cache:6379
    depends_on:
      - postgres-db
      - redis-cache
    networks:
      - backend-network

  node-user-service:
    build: ./node-user-service
    ports:
      - "4002:4002"
    environment:
      - NODE_ENV=development
      - PORT=4002
      - DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/users
    depends_on:
      - postgres-db
    networks:
      - backend-network

  node-order-service:
    build: ./node-order-service
    ports:
      - "4003:4003"
    environment:
      - NODE_ENV=development
      - PORT=4003
      - DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/orders
      - USER_SERVICE_URL=http://node-user-service:4002
      - PRODUCT_SERVICE_URL=http://node-product-service:4004
    depends_on:
      - postgres-db
      - node-user-service
      - node-product-service
    networks:
      - backend-network

  node-product-service:
    build: ./node-product-service
    ports:
      - "4004:4004"
    environment:
      - NODE_ENV=development
      - PORT=4004
      - DATABASE_URL=postgres://postgres:postgres@postgres-db:5432/products
      - REDIS_URL=redis://redis-cache:6379
    depends_on:
      - postgres-db
      - redis-cache
    networks:
      - backend-network

  # ── Shared data stores ──────────────────────────────────────
  postgres-db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=postgres
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./init-databases.sql:/docker-entrypoint-initdb.d/init-databases.sql:ro
    ports:
      - "5432:5432"
    networks:
      - backend-network

  redis-cache:
    image: redis:7-alpine
    volumes:
      - redis-data:/data
    ports:
      - "6379:6379"
    networks:
      - backend-network
```

**Bringing up the entire stack:**
```bash
docker compose up -d --build
docker compose ps
# 11 containers, all "Up"

curl http://localhost/                    # → react-portal via edge-nginx
curl http://localhost/api/orders/1234     # → edge-nginx → api-gateway → node-order-service
```

---

```text
COMPLETED:
Part 8 — Multiple React + Node.js Applications

NEXT:
Part 9 — Jenkins from Zero
```

Say **CONTINUE** to generate Part 9.
