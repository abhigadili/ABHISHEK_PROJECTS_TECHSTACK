# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 7 — DOCKERIZE A REAL NODE.JS APPLICATION

This part Dockerizes **`node-order-service`** — one of this documentation's four fixed Node.js microservices (Part 3) — completely, from a bare Express + TypeScript project through a production-grade, non-root, gracefully-shutting-down container.

---

## Project Structure

```text
node-order-service/
├── src/
│   ├── controllers/
│   │   └── orderController.ts
│   ├── services/
│   │   └── pricing.ts
│   ├── routes/
│   │   └── orderRoutes.ts
│   └── index.ts
├── test/
│   └── pricing.test.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── Dockerfile
├── Dockerfile.dev
├── .dockerignore
└── docker-compose.yml
```

**`package.json`:**
```json
{
  "name": "node-order-service",
  "version": "2.4.1",
  "main": "dist/index.js",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "lint": "eslint src --max-warnings=0",
    "test": "jest --coverage"
  },
  "dependencies": {
    "express": "^4.19.0",
    "pg": "^8.12.0",
    "pino": "^9.3.0",
    "prom-client": "^15.1.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "tsx": "^4.16.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.0",
    "@types/express": "^4.17.0",
    "@types/node": "^20.14.0",
    "eslint": "^9.9.0"
  }
}
```

**`tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "sourceMap": false
  },
  "include": ["src"]
}
```

**`src/index.ts`:**
```ts
import express from 'express';
import pino from 'pino';
import { orderRoutes } from './routes/orderRoutes';
import { checkDatabaseConnection } from './services/pricing';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
const app = express();
const PORT = process.env.PORT || 4003;

app.use(express.json());
app.use('/api/orders', orderRoutes);

app.get('/healthz', async (_req, res) => {
  const dbHealthy = await checkDatabaseConnection();
  if (dbHealthy) return res.status(200).send('OK');
  return res.status(503).send('Database unreachable');
});

const server = app.listen(PORT, () => {
  logger.info({ port: PORT }, 'node-order-service started');
});

// Graceful shutdown — see section 8 below
function shutdown(signal: string) {
  logger.info({ signal }, 'Shutdown signal received, closing server...');
  server.close(() => {
    logger.info('HTTP server closed. Exiting.');
    process.exit(0);
  });
  setTimeout(() => {
    logger.error('Forced shutdown after 10s timeout');
    process.exit(1);
  }, 10_000);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

---

## 1. Development Container

**Purpose:** fast iteration with live TypeScript reload, using a bind mount exactly like `react-portal`'s dev setup in Part 6.

**`Dockerfile.dev`:**
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

EXPOSE 4003

CMD ["npm", "run", "dev"]
```

**`docker-compose.yml` dev service:**
```yaml
services:
  node-order-service-dev:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "4003:4003"
    volumes:
      - ./src:/app/src
    environment:
      - NODE_ENV=development
      - PORT=4003
      - DATABASE_URL=postgres://postgres:postgres@orders-db:5432/orders_dev
    depends_on:
      - orders-db
    profiles: ["dev"]
```
`tsx watch` (used in the `dev` npm script) restarts the process automatically whenever a `.ts` file inside the bind-mounted `src/` changes — no manual restart, no Docker rebuild, identical experience to running `npm run dev` directly on the host.

---

## 2. Production Container & 3. Multi-Stage Build

**`Dockerfile`:**
```dockerfile
# ---- Stage 1: Build ----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build
# → produces /app/dist (compiled JavaScript, no TypeScript remains)


# ---- Stage 2: Production ----
FROM node:20-alpine AS production

WORKDIR /app
ENV NODE_ENV=production

# Only production dependencies — no jest, no typescript, no eslint in the final image
COPY package*.json ./
RUN npm ci --production && npm cache clean --force

# Copy ONLY the compiled output from the builder stage
COPY --from=builder /app/dist ./dist

# Non-root user (see section 4 below) — "node" user already exists in the official image
USER node

EXPOSE 4003

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4003/healthz', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "dist/index.js"]
```

**Explanation of the multi-stage separation:** The `builder` stage installs **all** dependencies (including `typescript`, `jest`, `ts-jest`, `@types/*`) and runs `tsc` to compile `.ts` → `.js`. None of that toolchain, nor any `.ts` source file, is present in the final `production` stage — only compiled `dist/index.js` and production `node_modules` (Express, pg, pino, prom-client) exist in the shipped image. This typically reduces a Node.js/TypeScript image from 500+MB down to roughly 150-180MB, and removes the TypeScript compiler and test frameworks (potential CVE surface) entirely from what ships to production.

**`.dockerignore`:**
```text
node_modules
dist
.git
.env*
*.md
coverage
test
Dockerfile*
docker-compose.yml
```

---

## 4. Non-Root User

**Why it matters:** By default, a container process runs as `root` unless explicitly told otherwise — if an attacker exploits an application vulnerability (e.g., a dependency RCE), running as root inside the container gives them far more capability (writing to any file, potentially escalating further) than running as an unprivileged user would.

**How it works:** The official `node` Docker image already ships with a pre-created, unprivileged user named `node` (UID 1000) specifically for this purpose — `USER node` in the Dockerfile switches the container's process (and any subsequent `RUN` instructions, though here it's placed after all `RUN`s that need root, like `npm ci`) to run as that user instead of root.

```bash
docker exec node-order-service whoami
# node
docker exec node-order-service id
# uid=1000(node) gid=1000(node) groups=1000(node)
```
**Verification that this actually restricts capability:**
```bash
docker exec node-order-service touch /etc/test-file
# touch: /etc/test-file: Permission denied
```

**Where it fits:** Directly implements the Security guidance from Part 5, topic 29 — this is one of the highest-value, lowest-effort container security practices and should be considered non-negotiable for any production image.

---

## 5. Environment Variables

Unlike React/Vite (Part 6), a Node.js backend reads environment variables **at runtime**, via `process.env`, with no build-time baking involved — this is architecturally simpler than the frontend case and requires no special runtime-injection trick.

```ts
const PORT = process.env.PORT || 4003;
const DATABASE_URL = process.env.DATABASE_URL;
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
```

```bash
docker run -d -p 4003:4003 \
  -e NODE_ENV=production \
  -e PORT=4003 \
  -e DATABASE_URL=postgres://user:pass@prod-db-host:5432/orders \
  -e LOG_LEVEL=info \
  --name node-order-service \
  localhost:5000/node-order-service:2.4.1
```
The exact same image is used across Development, Staging, and Production (Part 33) — only the injected values differ, satisfying Continuous Delivery's "promote the same artifact" principle (Part 2, Stage 12).

---

## 6. Secrets

Per Part 5, topic 21 and Part 15, `DATABASE_URL` above contains a plaintext password when passed as a normal environment variable — acceptable for **local development** but not for production, where it would be visible via `docker inspect` to anyone with host/API access. In production, the password component is instead injected via a **Docker secret** (local Swarm/Compose) or a **Kubernetes Secret** (Part 18), never hardcoded in a Dockerfile, `docker-compose.yml`, or committed `.env` file.

**Local Compose secrets example:**
```yaml
services:
  node-order-service-prod:
    image: node-order-service:2.4.1
    environment:
      - DATABASE_HOST=orders-db
      - DATABASE_USER=orders_app
      - DATABASE_NAME=orders
    secrets:
      - db_password
secrets:
  db_password:
    file: ./secrets/db_password.txt
```
```ts
import { readFileSync } from 'fs';
const dbPassword = readFileSync('/run/secrets/db_password', 'utf-8').trim();
const DATABASE_URL = `postgres://${process.env.DATABASE_USER}:${dbPassword}@${process.env.DATABASE_HOST}:5432/${process.env.DATABASE_NAME}`;
```

---

## 7. Health Check

Already shown in the Dockerfile above. Unlike `react-portal`'s static-file health check (Part 6), `node-order-service`'s `/healthz` endpoint performs a **real dependency check** — it calls `checkDatabaseConnection()`, so the health check genuinely reflects whether the service can do its job, not merely whether the Node process is alive.

```ts
// src/services/pricing.ts
import { Pool } from 'pg';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}
```
**Why this distinction matters:** if the database is down but the Node process is still running, `docker ps` would show the container as "Up" — but the `HEALTHCHECK` (and later, Kubernetes' readiness probe, Part 18) will correctly mark it unhealthy/not-ready, preventing traffic from being routed to a service that can't actually process orders.

---

## 8. Graceful Shutdown

**What it is:** Correctly handling termination signals (`SIGTERM`) so in-flight requests complete and resources (database connections) are released cleanly before the process exits — rather than being killed abruptly mid-request.

**Why it matters:** When Kubernetes performs a rolling update (Part 1, topic 27) or Docker runs `docker stop`, it sends `SIGTERM` first and waits a grace period (default 10s in Docker, 30s in Kubernetes) before force-killing with `SIGKILL`. If the application doesn't listen for `SIGTERM`, in-flight HTTP requests are abruptly dropped, potentially corrupting an in-progress order.

**How it works (shown in `src/index.ts` above):**
```ts
function shutdown(signal: string) {
  logger.info({ signal }, 'Shutdown signal received, closing server...');
  server.close(() => {              // stop accepting NEW connections, let existing ones finish
    logger.info('HTTP server closed. Exiting.');
    process.exit(0);
  });
  setTimeout(() => {                 // safety net: force-exit if close() hangs
    logger.error('Forced shutdown after 10s timeout');
    process.exit(1);
  }, 10_000);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
```
`server.close()` stops the HTTP server from accepting *new* connections but allows already-accepted requests to finish normally — exactly the desired zero-dropped-request behavior during a rolling deployment (Part 1, topic 27).

**Verifying it locally:**
```bash
docker stop node-order-service    # sends SIGTERM, waits up to 10s (Docker default), then SIGKILL
docker logs node-order-service
# {"level":30,"msg":"Shutdown signal received, closing server...","signal":"SIGTERM"}
# {"level":30,"msg":"HTTP server closed. Exiting."}
```

---

## 9. Logging

`node-order-service` uses **`pino`**, a structured JSON logger, writing directly to stdout (never to a file — per Part 5, topic 30, containers are ephemeral).

```ts
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
logger.info({ orderId: '1234', total: 90 }, 'Order created successfully');
logger.error({ orderId: '1234', err }, 'Payment gateway timeout');
```
**Output (one JSON object per line, machine-parseable):**
```json
{"level":30,"time":1725372730123,"orderId":"1234","total":90,"msg":"Order created successfully"}
```
```bash
docker logs -f node-order-service | jq .
```
This exact structured format is what a log shipper (Fluent Bit/Promtail, Part 27) parses and indexes in production, enabling queries like "find every log where `orderId=1234`" across the whole system.

---

## 10. Port Mapping

`node-order-service` always listens on port **4003** internally (matching `PORT=4003` and `EXPOSE 4003`) — chosen deliberately (alongside `4001` for auth, `4002` for user, `4004` for product in later parts) to avoid collisions when running multiple services simultaneously via Docker Compose (Part 8).

```bash
docker run -d -p 4003:4003 --name node-order-service localhost:5000/node-order-service:2.4.1
curl http://localhost:4003/healthz
```

---

## 11. Dependency Installation — `npm ci`

**Why `npm ci`, never `npm install`, inside a Dockerfile:**
| | `npm install` | `npm ci` |
|---|---|---|
| Reads | `package.json` (resolves versions fresh) | `package-lock.json` only (exact versions) |
| Can modify lockfile | Yes | Never |
| Speed | Slower | Faster (skips dependency resolution) |
| Reproducibility | Not guaranteed — could install a newer patch version than what was tested | **Guaranteed** — installs the exact versions every other build/environment used |

```dockerfile
COPY package*.json ./
RUN npm ci
```
Using `npm install` in CI/Docker risks a scenario where a dependency publishes a new patch version between when a developer tested locally and when the pipeline builds the image — `npm ci` eliminates that entire class of "worked locally, broke in CI" bugs by making dependency installation fully deterministic.

---

## 12. `npm build`

Covered in the multi-stage Dockerfile above: `RUN npm run build` executes `tsc -p tsconfig.json`, compiling every `.ts` file under `src/` into corresponding `.js` files under `dist/`, preserving the directory structure (`src/services/pricing.ts` → `dist/services/pricing.js`).

```bash
npm run build
# tsc -p tsconfig.json
ls dist/
# index.js  controllers/  services/  routes/
```
A TypeScript type error at this step (e.g., calling `calculateTotal` with a wrong argument type) fails the build with an exact file:line:column reference — exactly the "Build" stage failure mode described in Part 2, Stage 10.

---

## 13. `npm start`

The production `CMD` in the Dockerfile is `["node", "dist/index.js"]`, functionally equivalent to running `npm start` (which the `package.json` script maps to `node dist/index.js`) — the Dockerfile invokes `node` directly rather than through `npm start` deliberately, because:

- `npm start` spawns an extra intermediate `npm` process, which then spawns the actual `node` process — this intermediate process **does not correctly forward `SIGTERM`** to the underlying `node` process by default, silently breaking the Graceful Shutdown behavior from section 8.
- Invoking `node dist/index.js` directly as the container's `CMD` makes the Node.js process **PID 1**, receiving signals directly, with no forwarding required.

```dockerfile
CMD ["node", "dist/index.js"]      # CORRECT — Node receives SIGTERM directly as PID 1
# CMD ["npm", "start"]             # AVOID — npm process intercepts, may not forward SIGTERM correctly
```

---

## Complete `docker-compose.yml`

Combining dev and prod profiles, plus the Postgres dependency:

```yaml
version: "3.9"

services:
  node-order-service-dev:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "4003:4003"
    volumes:
      - ./src:/app/src
    environment:
      - NODE_ENV=development
      - PORT=4003
      - DATABASE_URL=postgres://postgres:postgres@orders-db:5432/orders_dev
    depends_on:
      - orders-db
    profiles: ["dev"]

  node-order-service-prod:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "4003:4003"
    environment:
      - NODE_ENV=production
      - PORT=4003
      - DATABASE_URL=postgres://postgres:postgres@orders-db:5432/orders
    depends_on:
      - orders-db
    profiles: ["prod"]

  orders-db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=orders_dev
    volumes:
      - orders-db-data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  orders-db-data:
```

```bash
docker compose --profile dev up          # live-reload development
docker compose --profile prod up --build # test the actual production image locally
```

---

```text
COMPLETED:
Part 7 — Dockerize a Real Node.js Application

NEXT:
Part 8 — Multiple React + Node.js Applications
```

Say **CONTINUE** to generate Part 8.
