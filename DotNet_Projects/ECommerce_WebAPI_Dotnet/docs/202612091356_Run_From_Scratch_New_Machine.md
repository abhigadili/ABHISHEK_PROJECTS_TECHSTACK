# Running ECommerce_WebAPI_Dotnet from scratch on a new machine

This is the complete checklist for taking the project from a blank laptop to a running system (10 microservices + YARP gateway, MySQL, Redis, RabbitMQ, Kafka). Every command below was exercised on Ubuntu 20.04 for this project; Windows/macOS notes are marked **(unverified)**.

## 0. What runs where

| Piece | How it runs | Port |
|---|---|---|
| 10 .NET 8 services + gateway | `dotnet` processes started by `scripts/start-all.sh` | gateway 26080, services 26101-26110 |
| MySQL 8 | **native install** (never in Docker here) | 3306 |
| Redis 7, RabbitMQ 3, Kafka 3.9 (KRaft) | **Docker Compose** (`infra/docker-compose.yml`) | 26379, 26672 (+UI 26673), 26092 |

Docker is used only for the three brokers. If you cannot use Docker, install Redis, RabbitMQ and Kafka natively on the same ports (section 9).

## 1. Install prerequisites

| Tool | Version | Linux (Ubuntu/Debian) | macOS (unverified) | Windows (unverified) |
|---|---|---|---|---|
| .NET SDK | 8.0.x | `sudo apt install dotnet-sdk-8.0` or the Microsoft install script | `brew install dotnet@8` | `winget install Microsoft.DotNet.SDK.8` |
| MySQL server + client | 8.0+ | `sudo apt install mysql-server mysql-client` | `brew install mysql` | MySQL Installer |
| Docker + Compose v2 | recent | `sudo apt install docker.io docker-compose-v2`, add yourself to the `docker` group, re-login | Docker Desktop | Docker Desktop (WSL2) |
| Python 3 | 3.8+ | usually present | present | python.org |
| git | any | `sudo apt install git` | present | Git for Windows (gives you Git Bash for the `.sh` scripts) |
| `dotnet-ef` | 8.0.10 | `dotnet tool install -g dotnet-ef --version 8.0.10` | same | same — only needed to **add** migrations |

Run `scripts/setup-prereqs.sh` at any time: it checks each item and prints what is missing and how to install it.

## 2. Get the code

Copy or clone the project folder. `bin/`, `obj/`, `logs/`, `.run/` and `.env.local` are git-ignored and are not part of it.

## 3. Create `.env.local` (secrets live here, never in source)

```bash
cp .env.example .env.local
# edit .env.local:
MYSQL_USER=abhig
MYSQL_PASSWORD=Pass@123
```

All `appsettings.json` connection strings contain the literals `${MYSQL_USER}` / `${MYSQL_PASSWORD}`; they are replaced at startup from environment variables, and `EnvFile.LoadNearest()` loads `.env.local` for you (it searches from the working directory upwards). If you prefer, export the two variables in your shell instead.

## 4. MySQL: user and databases

Start MySQL, then as a MySQL admin:

```bash
sudo mysql < database-backups/00_create_databases_and_user.sql      # creates user abhig + 10 ecom_* DBs (+ ecom_test_catalog)
```

or, if the `abhig` user already exists with sufficient rights, `scripts/init-databases.sh` creates just the databases. Check: `mysql -uabhig -p'Pass@123' -h127.0.0.1 -e 'show databases like "ecom_%"'`.

Pick one way to get the schema:

* **A — let the services migrate themselves (default).** Each service runs its EF Core migrations and seeds its data at startup. Nothing to do.
* **B — restore the shipped backup** (schema + the demo data of the last verified run, ~1,460 rows): `database-backups/99_restore_all.sh full`. Use this if you want exactly the data set the project was verified with. See `database-backups/README.md` for `schema`-only and `data`-only modes.

## 5. Start the brokers (Docker)

```bash
scripts/start-infra.sh        # docker compose up -d for Redis, RabbitMQ, Kafka, then waits until each answers
```

Verify: `docker ps` shows `ecom-redis`, `ecom-rabbitmq`, `ecom-kafka`; RabbitMQ UI at <http://localhost:26673> (guest / guest). Kafka topics and RabbitMQ exchanges/queues (with `.retry` and `.dlq` companions) are created **by the services** on first start; you do not create them by hand.

## 6. Build and start the services

```bash
dotnet build ECommerce_WebAPI_Dotnet.sln          # 0 errors expected (restores NuGet packages: needs internet the first time)
scripts/start-all.sh                              # builds if needed, starts 10 services + gateway, waits for /health on every port
```

First start takes 1-2 minutes (migrations + seeding of ~34 products, users, OAuth clients). The script prints `OK` per service and finally `Swagger (via gateway): http://localhost:26080/swagger`. Logs: `logs/<Service>.log`. PIDs: `.run/`. Stop with `scripts/stop-all.sh` (kills by recorded PID / by listening port — it never uses `pkill -f`).

`start-all.sh --no-build` skips the build; `scripts/restart-service.sh Order` rebuilds and restarts one service.

## 6b. Logging stack: Elasticsearch + Kibana (optional, Docker)

```bash
scripts/start-elk.sh        # Elasticsearch :29200, Kibana :25601, index template + dashboard import
# open http://localhost:25601/app/dashboards -> "E-Commerce Operations"
scripts/stop-elk.sh         # stop (-v also deletes stored logs)
```
Needs about 1.5 GB RAM and the images `docker.elastic.co/elasticsearch/elasticsearch:8.15.3` and `kibana:8.15.3`. Services run fine without it (set `Logging__Elasticsearch__Enabled=false` to silence sink warnings).
**Native alternative (no Docker):** download the Elasticsearch and Kibana 8.15 tarballs, set `xpack.security.enabled: false`, `http.port: 29200` in `elasticsearch.yml` and `server.port: 25601`, `elasticsearch.hosts: ["http://localhost:29200"]` in `kibana.yml`, start both, then run `scripts/kibana-import.sh` and `curl -X PUT localhost:29200/_index_template/ecom-logs -H 'Content-Type: application/json' --data-binary @infra/elk/ecom-logs-template.json`.
See `202612091701_Logging_And_Kibana_Guide.md`.

## 7. Verify it works

```bash
curl -s -X POST localhost:26080/api/v1/auth/login -H 'content-type: application/json' \
     -d '{"userNameOrEmail":"abhig","password":"Pass@123"}'          # returns accessToken + refreshToken + roles
python3 scripts/e2e-smoke.py        # ~130 live checks through the gateway: auth, catalog, cart, saga happy path + compensation, returns, reviews, dashboard, logout revocation
scripts/verify-infra.sh             # proves outbox drained, RabbitMQ DLQs empty, Kafka topics populated, consumer lag ~0, Redis keys present
scripts/run-tests.sh                # xUnit (76 unit + 5 integration) and NUnit (16) tests
scripts/chaos-circuit-breaker.sh    # stops Catalog and shows the circuit breaker opening (502 -> 503 fail-fast)
```

## 8. Seeded accounts

| User | Password | Roles |
|---|---|---|
| `abhig` | `Pass@123` | Admin |
| `admin` | `Admin@123` | Admin |
| `manager1` | `Manager@123` | Manager |
| `alice` | `Alice@123` | Customer |
| `bob` | `Bob@12345` | Customer |

Payment demo tokens (any card/UPI/wallet payment): `tok_ok` succeeds, `tok_decline` is declined (saga compensates), `tok_flaky` fails first and succeeds on Polly retry; `cod` needs no token. Coupons: `WELCOME10`, `FLAT200`, `BIGSPEND`, `BOGO`.

## 9. Without Docker (native brokers)

Install Redis 7 on port 26379, RabbitMQ 3.x on 26672 (guest/guest, enable `rabbitmq_management` on 26673), and Apache Kafka 3.9 in KRaft mode with a listener on `localhost:26092`. Or leave the broker on its default port and change the endpoints in each `appsettings.json` (`Redis:Configuration`, `RabbitMq:*`, `Kafka:BootstrapServers`). Nothing else in the project depends on Docker.

## 10. Ports already in use?

All ports are in the 26xxx range on purpose. If one is taken, `start-all.sh` refuses to start a second copy ("port N already in use") instead of silently serving stale code. Find the owner with `ss -ltnp | grep 26103`. To move a service, change `Urls` in its `appsettings.json`, the `SERVICES` array in `scripts/_common.sh`, and the YARP cluster address in `src/ApiGateway/ECom.Gateway.Api/appsettings.json`.

## 11. Production notes (not done here)

Dev OAuth client secrets (`dev-secret-*`), the RSA signing key under `src/Services/Identity/ECom.Identity.Api/keys/`, the `guest/guest` RabbitMQ login and the seeded passwords are for local development only. Rotate or externalise them (user-secrets, Key Vault, etc.) before any shared deployment. See `*_Gotchas_And_Troubleshooting.md` for what usually goes wrong.
