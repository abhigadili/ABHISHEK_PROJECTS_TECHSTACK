# Run From Scratch (new machine or laptop)

Goal: get the E-Commerce micro-frontend UI (6 units) running against the .NET backend, with optional Elasticsearch/Kibana logging.

## 0. What runs where

| What | Port | Started by |
|---|---|---|
| Backend gateway + 10 services (`ECommerce_WebAPI_Dotnet`) | 26080, 26101-26110 | backend `scripts/start-all.sh` |
| Redis / RabbitMQ / Kafka (Docker) | 26379 / 26672 / 26092 | backend `scripts/start-infra.sh` |
| MySQL (native) | 3306 | your OS service |
| Elasticsearch / Kibana (Docker, optional) | 29200 / 25601 | backend `scripts/start-elk.sh` |
| UI shell (host, `/api` proxy) | 27000 | `scripts/start-all.sh` |
| UI storefront (React) / account (Angular) / admin (Angular) | 27001 / 27002 / 27003 | `scripts/start-all.sh` |
| UI checkout / orders (Next.js) | 27004 / 27005 | `scripts/start-all.sh` |

Open **http://localhost:27000**. Everything the browser needs is same-origin: the shell proxies `/api/**` to the gateway and `/mfe-checkout`, `/mfe-orders` to the Next.js apps, so no CORS is involved.

## 1. Install prerequisites

* Linux / macOS / WSL with bash, `curl`, `ss` (iproute2).
* Node.js 20.11 or newer (`nvm install 20`). Angular 19 and Next 15 are used because they build on Node 20.11.
* Docker (only for the backend brokers and the optional ELK stack), .NET 8 SDK and MySQL for the backend (see the backend's own run-from-scratch guide).
* Chrome or Chromium only if you want to take screenshots; this project downloads no browser.

```bash
scripts/setup-prereqs.sh      # prints [ok]/[MISSING] per item and how to fix it
```

## 2. Start the backend first

```bash
cd ../../DotNet_Projects/ECommerce_WebAPI_Dotnet
scripts/start-infra.sh && scripts/start-all.sh
scripts/start-elk.sh          # optional: Elasticsearch + Kibana + dashboard
curl http://localhost:26080/health      # -> Healthy
```

## 3. Install, build, start the UI

```bash
cd ECommerce_UI_DN
scripts/install.sh            # npm install + patches/ (patch-package). Log: logs/npm-install.log
scripts/build-all.sh          # builds 6 units, logs in logs/build-<unit>.log (add --clean after a failed Angular build)
scripts/start-all.sh          # serves everything; prints OK per unit
```

Stop with `scripts/stop-all.sh` (PID- and port-based; it never uses `pkill -f`).

## 4. Sign in

| Role | Username / password | Sees |
|---|---|---|
| Admin | `abhig` / `Pass@123` | shop + account + Admin console (users, products, taxonomy, inventory, coupons, orders, payments, shipments, returns, reviews, audit, API Explorer) |
| Customer | register on `/register` (the confirm-email token is returned in dev) | shop, cart, checkout, orders, account |

Payment demo tokens at checkout: `tok_ok` succeeds, `tok_decline` is declined (shows the failure path). A coupon to try: `WELCOME10`.

## 5. Development mode

```bash
scripts/start-dev.sh          # Next dev servers, Angular dev servers, watch-builds for React units
scripts/stop-all.sh
```

## 6. Other commands

| Command | Purpose |
|---|---|
| `scripts/gen-endpoints.sh` | regenerate the typed API client + endpoint catalogue from the running backend (swagger + controller source), then run the coverage check |
| `scripts/coverage.sh` | fail if a backend operation has no screen (allow-list with reasons in `tools/endpoint-coverage-allowlist.json`) |
| `node tools/contrast-report.mjs` | WCAG contrast of every theme preset (340 checks, 0 failures) |
| `node tools/gen-matrix.mjs` | print the module -> screen -> endpoint matrix |

## 7. Logging (ELK)

Browser errors and events are batched by `@ecom/logger` to `POST /api/v1/client-logs` and appear in Kibana next to the backend logs (Service = `web-ui`). Start the stack with the backend's `scripts/start-elk.sh` (Docker). **Without Docker:** install Elasticsearch and Kibana 8.15 natively (security off, ports 29200 and 25601) and run the backend's `scripts/kibana-import.sh`; or skip ELK entirely: the UI and backend work without it and the logs stay in the backend's `logs/*.log`. See the backend's Logging and Kibana guide.

## 8. Troubleshooting

* Blank remote or "Failed to find expose module": run `scripts/build-all.sh --clean` (see Gotchas).
* HTTP 429 after many full page reloads: the gateway rate-limits `/auth/me`; wait a minute (in-app navigation does not reload).
* Port in use: `ss -ltnp | grep :27000`; stop only your own processes.
* Screens show errors: confirm `curl http://localhost:26080/health`; set `GATEWAY_URL` if the gateway runs elsewhere.
