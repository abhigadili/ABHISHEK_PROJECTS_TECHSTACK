# Steps to enable all 3 demo services (Outpost / AHR / bp-middleware)

Context: all three health checks from `Outpost_AHR_CreateUpdateDeleteActivity.md` Step 1
were failing with `curl: (7) Failed to connect ... Connection refused` on ports
3333, 9091, and 9043. This is because the underlying containers/process were not
running (previously stopped). Below are the steps that were actually run to bring
them back up, plus the confirmation output.

Status after running these steps (2026-07-20 ~06:42 UTC):
- Port 3333 (Outpost) — **UP**, confirmed via curl
- Port 9091 (AHR) — **UP**, confirmed via curl
- Port 9043 (bp-middleware) — **NOT started** (skipped intentionally this run — see Step 3, run it yourself in its own terminal when ready)

---

## Prerequisite: shared infra (Mongo replica set, Kafka, RabbitMQ)

Checked by port reachability (27017/27018/27019 for Mongo, 9092 for Kafka, 5672 for
the shared RabbitMQ) — these were already up and running in this environment, so no
action was needed. If they were ever down, `setup-ahr-demo.sh` (see Step 1 below)
brings them up too via:

```bash
cd /home/agadili/rcx/rcx-devops/docker
docker compose -f backend-multi.yml -f mep-single.yml -f docker-compose-multi.yml \
  -f mongo-multi.yml -f local.yml up -d rcx-mongo mongors1n1 mongors2n1 rabbitmq
```

---

## Step 1 — Bring up port 3333 (Outpost) and port 9091 (AHR)

Run the one-shot setup script — it is idempotent (checks each port before doing
work, skips anything already up):

```bash
source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```

What it does, in order:
1. Confirms/starts Mongo replica set + RabbitMQ (skipped here, already up).
2. Starts the **Outpost stack** (port 3333):
   ```bash
   cd /home/agadili/rcx/rcx-outpost/examples/docker-compose
   docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d
   ```
   This brings up Outpost's `api`, `delivery`, `log`, `migrate`, `postgres` (mapped
   to host port 5433) and its own `rabbitmq` (mapped to 5673/15673 — no conflict
   with the shared RabbitMQ on 5672), plus `redis`.
3. Starts the webhook receiver test container (port 8000) if not already running.
4. Waits for `http://localhost:3333/api/v1/healthz` to respond.
5. Builds and (re)starts the **AHR server** (port 9091):
   ```bash
   cd /home/agadili/rcx/rcx-activity-history-rest && mvn -o -q package -DskipTests
   ```
   Copies `rcx-activity-history-config` to a writable scratch dir
   (`~/rcx-demo-scratch/ahr-config-scratch`), then:
   ```bash
   docker rm -f ahr-live-demo
   docker run -d --name ahr-live-demo \
     --network docker_default -p 9091:9091 \
     -v /home/agadili/rcx/rcx-activity-history-rest:/home/rcx/rcx-activity-history-rest \
     -v ~/rcx-demo-scratch/ahr-config-scratch:/home/rcx/rcx-activity-history-config \
     -v /home/agadili/rcx/rcx-devops/docker/build/ssl_create/ssl:/certs:ro \
     -e PROFILE=local -e ACTIVITY_HISTORY_REST_PORT=9091 \
     -e ACTUATOR_USERNAME=admin -e ACTUATOR_PASSWORD=admin \
     -e RCX_ACTIVITY_OUTPOST_ENABLED=true \
     -e RCX_ACTIVITY_OUTPOST_BASEURL=http://api:3333 \
     -e RCX_ACTIVITY_OUTPOST_APIKEY=rcx-local-dev-api-key-2026 \
     ... (Mongo/Kafka/RabbitMQ connection env vars) \
     rcx-activity-history-rest:latest
   docker network connect outpost-example_default ahr-live-demo
   ```
   Then polls `http://admin:admin@localhost:9091/actuator/health` until `"UP"`.
6. Generates and exports `AHR_DEMO_TOKEN` via `gen_token.py` (valid ~1 hour).

To force a full rebuild + container recreate instead of reusing an already-healthy
`ahr-live-demo` container:
```bash
AHR_FORCE_REBUILD=1 source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```

Verify:
```bash
curl http://localhost:3333/api/v1/healthz          # → {"status":"healthy",...}
curl http://admin:admin@localhost:9091/actuator/health  # → {"status":"UP"}
```

---

## Step 2 — Refresh the auth token later if needed

The token from Step 1 is only valid ~1 hour. Re-export it any time without
touching containers:

```bash
source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
```

---

## Step 3 — Bring up port 9043 (bp-middleware) — run this yourself when ready

This one is intentionally **not** run in the background — it's a real
`mvn spring-boot:run` process meant to occupy its own terminal tab so you can watch
live hook hits scroll by. Open a new terminal and run:

```bash
/home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh
```

It first checks that the shared infra (Mongo 27017, Kafka 9092, RabbitMQ 5672) is
reachable (it was, per Step 1), then starts the app on `SERVER_PORT=9043` with the
Kafka/Mongo SSL env vars pointed at `/home/agadili/rcx/rcx-devops/docker/build/ssl_create/ssl`.

Expect after ~10-50s (faster once already compiled once):
```
Tomcat started on port 9043 (http) with context path '/'
Started RcxBpMiddlewareApplication in ... seconds
```

Verify (from another terminal, once it's up):
```bash
curl http://localhost:9043/actuator/health   # → {"status":"UP", mongo:"UP", ssl:"UP",...}
```

Ctrl+C in that terminal stops it.
