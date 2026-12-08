# DEVOPS — COMPLETE END-TO-END GUIDE

## PART 6 — DOCKERIZE A REAL REACT APPLICATION

This part Dockerizes **`react-portal`** — one of this documentation's three fixed React applications (Part 3) — completely, from a bare Vite + TypeScript project through a production-grade, Nginx-served Docker image. Every file shown here is the exact, real file used in later parts (Jenkins CI in Part 11, Docker Compose in Part 8, Kubernetes in Part 18) — nothing here is a placeholder toy example.

---

## Project Structure

```text
react-portal/
├── src/
│   ├── components/
│   ├── pages/
│   ├── App.tsx
│   └── main.tsx
├── public/
│   └── favicon.ico
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
├── Dockerfile
├── Dockerfile.dev
├── .dockerignore
├── nginx.conf
└── docker-compose.yml
```

**`package.json`** (relevant scripts):
```json
{
  "name": "react-portal",
  "version": "2.4.1",
  "scripts": {
    "dev": "vite --host 0.0.0.0 --port 5173",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 0.0.0.0 --port 4173",
    "lint": "eslint src --max-warnings=0",
    "test": "vitest run --coverage"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vitest": "^2.0.0",
    "eslint": "^9.9.0"
  }
}
```

**`vite.config.ts`:**
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,       // never ship source maps to production — Security (Part 5, topic 29)
  },
  server: {
    host: '0.0.0.0',        // required so the dev server is reachable from OUTSIDE a Docker container
    port: 5173,
  },
});
```

**`tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

---

## 1. Development Dockerfile

**Purpose:** Fast iteration — runs Vite's dev server with hot module replacement (HMR), using a **bind mount** (Part 5, topic 17) so code edits on the host are reflected instantly, with no rebuild.

**`Dockerfile.dev`:**
```dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (cached layer — Part 5, topic 14)
COPY package*.json ./
RUN npm ci

# Source code is NOT copied here — it's bind-mounted at runtime (see docker-compose.yml below)
EXPOSE 5173

CMD ["npm", "run", "dev"]
```

**Why this shape:** Notice there is no `COPY . .` for source code — that's deliberate. The Dockerfile only bakes in `node_modules` (the slow, infrequently-changing part); actual source code arrives via a bind mount at container start, so editing `src/App.tsx` on the host is visible inside the running container immediately, and Vite's own file watcher triggers HMR in the browser — no `docker build` needed during active development.

**Running it directly:**
```bash
docker build -f Dockerfile.dev -t react-portal:dev .
docker run -it --rm \
  -p 5173:5173 \
  -v $(pwd)/src:/app/src \
  -v $(pwd)/public:/app/public \
  react-portal:dev
```

---

## 2. Production Dockerfile & 3. Multi-Stage Dockerfile

**Purpose:** A minimal, immutable, production-ready image — no Node.js runtime, no source code, no dev dependencies present in the final image at all. This is a genuine **multi-stage build** (Part 5, topic 23): stage 1 compiles the app, stage 2 serves only the compiled static output via Nginx.

**`Dockerfile`:**
```dockerfile
# ---- Stage 1: Build ----
FROM node:20-alpine AS builder

WORKDIR /app

# ARG for build-time configuration (see "Build-time variables" below)
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build
# → produces /app/dist (static HTML/JS/CSS, fully compiled and bundled)


# ---- Stage 2: Production (Nginx) ----
FROM nginx:1.27-alpine AS production

# Remove Nginx's default site config and replace with our own (see nginx.conf below)
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy ONLY the compiled static output from the builder stage — no Node.js, no source, no node_modules
COPY --from=builder /app/dist /usr/share/nginx/html

# Runtime configuration script (see "Runtime configuration" below)
COPY entrypoint.sh /docker-entrypoint.d/40-inject-runtime-env.sh
RUN chmod +x /docker-entrypoint.d/40-inject-runtime-env.sh

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
```

**Line-by-line explanation:**
| Line | Explanation |
|---|---|
| `FROM node:20-alpine AS builder` | Named build stage — has the full Node.js toolchain, discarded later |
| `ARG VITE_API_BASE_URL` | Accepts a build-time value passed via `docker build --build-arg` |
| `RUN npm run build` | Runs `tsc -b && vite build` (from `package.json`), producing static output in `dist/` |
| `FROM nginx:1.27-alpine AS production` | Second, independent stage — starts from a tiny Nginx base, NOT from the builder |
| `COPY --from=builder /app/dist ...` | The ONLY thing carried over from stage 1 — just the compiled static files |
| `HEALTHCHECK` | Docker-level health check (Part 5, topic 22) hitting a dedicated `/healthz` path |
| `CMD ["nginx", "-g", "daemon off;"]` | Runs Nginx in the foreground (required — a container's main process must not daemonize/exit) |

**Result:** a final image of roughly 25-40MB — no Node.js, no npm, no `node_modules`, no TypeScript compiler, and no application source code exist in the shipped image at all, only compiled static assets plus Nginx.

**`.dockerignore`:**
```text
node_modules
dist
.git
.env*
*.md
Dockerfile*
docker-compose.yml
coverage
```

**Building and running:**
```bash
docker build \
  --build-arg VITE_API_BASE_URL=https://api.staging.example.com \
  -t react-portal:2.4.1 .

docker run -d -p 8081:80 --name react-portal react-portal:2.4.1
curl http://localhost:8081/healthz
```

---

## 4. Nginx-Based React Deployment

**`nginx.conf`** (replaces Nginx's default site config):
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Health check endpoint used by the Docker HEALTHCHECK and Kubernetes probes (Part 18)
    location /healthz {
        access_log off;
        return 200 "OK";
        add_header Content-Type text/plain;
    }

    # Serve the runtime-injected config (see "Runtime configuration" below)
    location /env.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # Cache static assets aggressively — filenames are content-hashed by Vite, so this is safe
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff2?)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Client-side routing (React Router) — any unmatched path falls back to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Why the `try_files ... /index.html` fallback matters:** `react-portal` uses `react-router-dom` for client-side routing (e.g. `/orders/1234`). Nginx, by default, would look for a literal file at `/orders/1234` and return a 404, since no such file exists on disk — only `index.html` and hashed JS/CSS bundles exist. The fallback ensures every unmatched path still serves `index.html`, letting React Router take over routing in the browser.

---

## Why React Production Apps Are Served Through Nginx (Not the Dev Server)

This is one of the most important distinctions in frontend DevOps, and worth explaining in full:

**The Vite/Create React App dev server is designed for development, not production:**
- It runs an actual **Node.js process** that compiles/transforms code **on every request**, supports Hot Module Replacement, and has verbose debugging/error overlays — all of this is unnecessary CPU/memory overhead once code is already built.
- It is **single-threaded** and not optimized for handling concurrent production traffic — it was never designed as a hardened, high-throughput HTTP server.
- It typically has **no production-grade features**: no gzip/brotli compression tuning, no fine-grained cache-control headers, no built-in DDoS/slow-loris protections that a mature web server like Nginx has had for two decades.
- Running `npm run dev` in production would also mean shipping the **entire source code, dev dependencies, and Node.js runtime** into production — a much larger attack surface and image size (violates Part 5, topics 28-29: Image Optimization and Security).

**A production React app is just static files** — after `vite build`, the entire application is HTML, JavaScript, and CSS files that need no server-side runtime whatsoever to execute; the browser does all the work. Nginx (or any static file server / CDN) is purpose-built to serve exactly this: static files, extremely fast, extremely efficiently, with battle-tested caching, compression, and security features — using a fraction of the CPU/memory the Node.js dev server would need.

**Real-world example:** Companies like Airbnb and Netflix serve their entire React frontend bundles via CDN-fronted static hosting (conceptually identical to this Nginx approach) — there is no Node.js process "running" their React app in production at all; Node.js is only used to build it.

**Where it fits in the lifecycle:** This is precisely why the Part 2 lifecycle diagram shows "Build" happening once, producing an artifact that's then served statically — the dev server exists purely for Stage 2 ("Local Development"), never for Stage 17+ ("Production").

---

## 5. Environment Variables (React/Vite Specifics)

**The core constraint:** Vite (like Create React App) only exposes environment variables to your application code if they're prefixed `VITE_` (CRA uses `REACT_APP_`), and — critically — **they are inlined into the JavaScript bundle at build time**, not read at runtime like a Node.js backend would.

```ts
// src/config.ts
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
```

```bash
# .env.development (used automatically by `vite` during local dev)
VITE_API_BASE_URL=http://localhost:4003
```

**The problem this creates for Docker/CI/CD:** Because the value is baked into the compiled JavaScript at `vite build` time, you would naively need to **rebuild the entire image separately for every environment** (staging vs. production each need a different `VITE_API_BASE_URL`) — directly violating the DevOps principle (Part 2, Stage 12) that the *same, already-tested* image should be promoted unchanged between environments. Topics 6 and 7 below explain the two ways this is solved.

---

## 6. Build-Time Variables

**What it is:** Configuration values passed to `docker build` via `--build-arg`, consumed by an `ARG` instruction in the Dockerfile, and used **only during the image build process** (e.g., to set `VITE_API_BASE_URL` for the `vite build` command shown in the Dockerfile above).

**When to use this approach:** Appropriate when a value genuinely cannot change without a rebuild anyway (e.g., baking in a public, non-secret analytics ID) — but as topic 5 explains, using build-args for anything that should differ between staging/production **forces a separate image per environment**, which this documentation explicitly avoids for values like the API URL. Build-time variables should be reserved for values that are truly identical across all environments, or for values baked in deliberately at release time (like the app's own version number, `VITE_APP_VERSION=2.4.1`).

```bash
docker build --build-arg VITE_APP_VERSION=2.4.1 -t react-portal:2.4.1 .
```

---

## 7. Runtime Configuration (The Correct Approach for Per-Environment Config)

**What it is:** A technique that avoids Vite's build-time-only limitation by injecting configuration into a **separate JavaScript file, generated when the container starts** (not when the image is built) — allowing one single, already-built, already-tested image to be deployed unchanged across Development, Staging, and Production, each with different config, satisfying Part 2, Stage 12's promotion model.

**How it works internally:**

**`index.html`** loads a small config script before the main bundle:
```html
<script src="/env.js"></script>
<script type="module" src="/assets/main.js"></script>
```

**`entrypoint.sh`** (runs automatically at container start, via Nginx's `docker-entrypoint.d` mechanism — referenced in the Dockerfile above):
```bash
#!/bin/sh
set -e

# Generate env.js from the CONTAINER's actual runtime environment variables
cat <<EOF > /usr/share/nginx/html/env.js
window.__RUNTIME_CONFIG__ = {
  API_BASE_URL: "${API_BASE_URL:-http://localhost:4003}",
  FEATURE_NEW_CHECKOUT: "${FEATURE_NEW_CHECKOUT:-false}"
};
EOF

echo "Runtime config generated:"
cat /usr/share/nginx/html/env.js
```

**Application code reads from `window.__RUNTIME_CONFIG__` instead of `import.meta.env`:**
```ts
// src/config.ts
declare global {
  interface Window { __RUNTIME_CONFIG__: { API_BASE_URL: string; FEATURE_NEW_CHECKOUT: string } }
}
export const API_BASE_URL = window.__RUNTIME_CONFIG__.API_BASE_URL;
```

**Running the exact same image in two environments with different config, no rebuild:**
```bash
docker run -d -p 8081:80 -e API_BASE_URL=https://staging-api.example.com react-portal:2.4.1
docker run -d -p 8082:80 -e API_BASE_URL=https://api.example.com react-portal:2.4.1
```

**Where it fits in the lifecycle:** This is the technique that makes React applications compatible with Continuous Delivery's core promise (Part 1, topic 7; Part 2, Stage 12) — "promote the exact same, already-tested artifact," never rebuild per environment.

---

## 8. Health Check

Already shown in the Dockerfile (`HEALTHCHECK` instruction) and `nginx.conf` (`/healthz` location). To recap why this exists for a *static* app specifically: even though there's no application logic to "fail" the way a backend API might, the health check still verifies that **Nginx itself is running and correctly serving the expected files** — catching failure modes like a corrupted image, Nginx misconfiguration, or the container running out of file descriptors.

```bash
docker inspect --format='{{.State.Health.Status}}' react-portal
# healthy
```

In Kubernetes (Part 18), this same `/healthz` path is reused directly as the Pod's `readinessProbe` and `livenessProbe` path — one health endpoint, used consistently at both the Docker and orchestration layers.

---

## 9. Port Mapping

`react-portal`'s container always listens on port **80** internally (standard HTTP, matching the `nginx.conf` `listen 80;` directive) — only the **host-side** port varies per use case:

```bash
docker run -d -p 8081:80 react-portal:2.4.1     # local testing: http://localhost:8081
docker run -d -p 80:80   react-portal:2.4.1     # a VM meant to serve this app directly on standard HTTP
```
In Docker Compose (Part 8) and Kubernetes (Part 18), the container's internal port 80 is what Service/Ingress definitions reference — the host port mapping shown here is purely a local-Docker convenience and doesn't exist as a concept once orchestration takes over routing.

---

## 10. Docker Logs

Nginx's access and error logs, by default, write to files inside the container (`/var/log/nginx/access.log`) — but per Part 5, topic 30, container logs must go to **stdout/stderr** to be captured by `docker logs` and any log-shipping pipeline. The official `nginx:alpine` image already symlinks these log files to stdout/stderr for exactly this reason:
```bash
docker logs -f react-portal
# 172.18.0.1 - - [03/Sep/2026:15:52:10 +0000] "GET / HTTP/1.1" 200 612 "-" "Mozilla/5.0..."
# 172.18.0.1 - - [03/Sep/2026:15:52:11 +0000] "GET /env.js HTTP/1.1" 200 143 "-" "Mozilla/5.0..."
```
This confirms the symlink is working correctly — if `docker logs` showed nothing while the app was clearly receiving traffic, that would indicate Nginx is writing to real files instead of the expected stdout/stderr symlinks, a common misconfiguration when using a custom base image instead of the official one.

---

## Complete `docker-compose.yml` for Local Development

Ties development and production modes together using Compose profiles:

```yaml
version: "3.9"

services:
  react-portal-dev:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "5173:5173"
    volumes:
      - ./src:/app/src
      - ./public:/app/public
    environment:
      - VITE_API_BASE_URL=http://localhost:4003
    profiles: ["dev"]

  react-portal-prod:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        VITE_APP_VERSION: 2.4.1
    ports:
      - "8081:80"
    environment:
      - API_BASE_URL=http://localhost:4003
    profiles: ["prod"]
```

```bash
docker compose --profile dev up          # fast local development with HMR
docker compose --profile prod up --build # test the actual production image locally before pushing
```

---

```text
COMPLETED:
Part 6 — Dockerize a Real React Application

NEXT:
Part 7 — Dockerize a Real Node.js Application
```

Say **CONTINUE** to generate Part 7.
