# Activity CRUD → Outpost — Full Demo From Scratch

Assumes: machine just restarted, **no Docker containers are running** (but Docker images, volumes, and bind-mounted data on disk still exist — this is a normal reboot, not a `docker system prune`).

Goal: prove that hitting the real `rcx-activity-history-rest` REST endpoints (Create/Update/Delete Activity) with plain `curl` genuinely triggers Outpost tenant provisioning, webhook destination registration, signed event delivery, and retry semantics — no test framework involved anywhere.

Three files live alongside this doc in `Documents/Hookdeck_15072026/`:
- **`setup-ahr-demo.sh`** — brings up the entire environment from scratch (or fills in whatever's missing if some of it's already running) and exports a ready-to-use auth token as `$AHR_DEMO_TOKEN`.
- **`refresh-ahr-token.sh`** — re-exports a fresh `$AHR_DEMO_TOKEN` without touching any containers (tokens expire after ~1 hour).
- **`gen_token.py`** — the token generator both scripts call.

---

## Quick start

```bash
source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```

**Must be `source`d, not executed** (`./setup-ahr-demo.sh`) — otherwise the final `export AHR_DEMO_TOKEN=...` only lives inside the script's own subshell and disappears the moment it exits, leaving nothing behind in your terminal.

That one command does everything in "What it does" below and leaves you with `$AHR_DEMO_TOKEN` ready to use. Safe to re-run any time — every step checks whether it's already done and skips it, **including the app container itself**: if `ahr-live-demo` is already running and `/actuator/health` is `UP`, the script skips the jar rebuild, the config copy, and the container recreate entirely (that recreate — kill + ~30-60s fresh boot — was the slow part on a re-run, not the Mongo/Outpost checks). So a re-run when everything's already up finishes in a couple seconds, not minutes.

If you've changed the app's code and need a real rebuild + restart, force it:
```bash
AHR_FORCE_REBUILD=1 source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```

If just the token expires (curl starts returning `Token hard expiration detected`) and everything else is still running, you don't need to redo any of the Docker/build steps — just:
```bash
source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
```

Then jump straight to [Reset the demo tenant](#reset-the-demo-tenant-to-a-genuine-never-seen-before-state) and the curl steps below.

---

## What `setup-ahr-demo.sh` does

Each of these is idempotent — checked by port/health, not by container name (a stale hash-prefixed container name from an old interrupted `docker compose recreate` can otherwise fool a name-based check into thinking something's down when it's actually fine).

1. **Mongo replica set + RabbitMQ** — `docker compose -f backend-multi.yml -f mep-single.yml -f docker-compose-multi.yml -f mongo-multi.yml -f local.yml up -d rcx-mongo mongors1n1 mongors2n1 rabbitmq` from `/home/agadili/rcx/rcx-devops/docker`. Starts exactly 4 containers: a 3-node TLS-only Mongo replica set (certs from `build/ssl_create/ssl`) and plain `rabbitmq:3.7.8-management` (no TLS, guest/guest — loopback restriction is disabled by the official image's default config). Kafka/Zookeeper are **not started** — they're not required (see step 7's note on Spring Cloud Bus).
2. **Outpost stack** — `docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d` from `/home/agadili/rcx/rcx-outpost/examples/docker-compose`. Brings up `outpost-example-api-1`, `-delivery-1`, `-log-1`, `-rabbitmq-1`, `-postgres-1`, `-redis-1` (project name is pinned via `name: outpost-example` at the top of `compose.yml`). A `migrate-1` container runs once and exits — expected, not a failure.
3. **Webhook receiver** — `docker start rcx-webhook-receiver`, falling back to a fresh `docker run` (plain `python:3-alpine` running `webhook_receiver.py`) only if the container was actually removed, not just stopped.
4. **Waits** for `http://localhost:3333/api/v1/healthz` to respond.
5-7. **App build + container** — first checks if `ahr-live-demo` is already running and healthy; if so, **all of this is skipped** (see the note above). Otherwise: builds the jar (`mvn -o -q package -DskipTests` in `/home/agadili/rcx/rcx-activity-history-rest` — this is the actual uncommitted code, no test execution involved), prepares a disposable writable copy of the config repo at `~/rcx-demo-scratch/ahr-config-scratch` (`chmod -R 777`'d — needed because the app's Spring Cloud Config bootstrap does a real `git checkout` at startup, and a read-only or wrong-UID mount makes JGit fail with a lock-file error), then runs the real Spring Boot server as a container (`ahr-live-demo`) on the same Docker network as Mongo/RabbitMQ/Outpost and waits for `/actuator/health` to report `UP` (can take ~20-30s; **the container prints almost nothing to `docker logs` even on a fully successful boot** — `LOG_LEVEL` defaults to `ERROR` — so silence is normal, not a hang). Two non-obvious choices baked into this container's env vars:
   - `/certs` is mounted from **`ssl_create/ssl`**, not the older `build/java-ahr/ssl` copy — the two are different CA generations, and `java-ahr/ssl`'s certs don't chain to the live Mongo container's actual certificate (`PKIX path building failed` on every write otherwise).
   - `SPRING_CLOUD_BUS_ENABLED=false` — Spring Cloud Bus (unrelated to this feature) otherwise tries an SSL handshake against Kafka with certs that don't validate, blocking startup indefinitely.
8. **Generates and exports `$AHR_DEMO_TOKEN`** via `gen_token.py`.

---

## Reset the demo tenant to a genuine "never seen before" state

This is what makes the Create-endpoint proof meaningful — Outpost must not already have this tenant. Do this before every fresh Create demo:

```bash
export API_KEY="rcx-local-dev-api-key-2026"
export OUTPOST_URL="http://localhost:3333"
export DEMO_PROGRAM_ID="6fb2a1c39d4f2b0018e4a6a0"

curl -sS -X DELETE $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID -H "Authorization: Bearer $API_KEY" -o /dev/null -w "cleanup: %{http_code}\n"
curl -sS $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID -H "Authorization: Bearer $API_KEY"; echo
```
Expect `{"status":404,"message":"tenant not found"}`.

---

## CREATE — real curl against the real running server

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST http://localhost:9091/api/v1/activities \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
  -d '{"memberId":"6fb2a1c39d4f2b0018e4a207","programId":"6fb2a1c39d4f2b0018e4a6a0","type":"accrual","value":50,"currencyCode":"USD"}'
```
Expect `201` and `{"status": "success", "activityId": "<some hex id>"}`. **Save that `activityId`** — you need it below.

Now verify independently (not trusting the app's own response) that Outpost really auto-created the tenant + destination:
```bash
curl -sS $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
curl -sS $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
```
Expect `destinations_count: 1` and a webhook destination pointing at `http://rcx-webhook-receiver:8000/from-activity-crud`.

Confirm the signed webhook actually landed:
```bash
docker logs rcx-webhook-receiver --tail 15
```
Expect a delivery block: `X-Acme-Topic: activity.created`, `X-Acme-Signature: v0=...`, and a JSON body with your `activityId`/`type`/`value`/`currencyCode`/`memberId`/`status`.

---

## UPDATE — real curl

```bash
ACTIVITY_ID="<paste the activityId from the CREATE step>"
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$ACTIVITY_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
  -d '{"status":"REDEEMED"}'
```
Expect `200 {"status": "success"}`. Check the receiver logs again — you should see a second delivery with `X-Acme-Topic: activity.updated` and `"status":"REDEEMED"` in the body.

---

## DELETE — real curl

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X DELETE http://localhost:9091/api/v1/activities/$ACTIVITY_ID \
  -H "Authorization: Bearer $AHR_DEMO_TOKEN"
```
Expect `200 {"status": "success"}`. Receiver logs should show a third delivery with `X-Acme-Topic: activity.removed`.

Confirm the retry-eligibility distinction directly from Outpost's own records (not from the app's code):
```bash
DEST_ID=$(curl -sS $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -c "import json,sys;print(json.load(sys.stdin)[0]['id'])")
curl -sS "$OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID/destinations/$DEST_ID/attempts?include[0]=event" -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
```
Expect the `activity.removed` event to show `"eligible_for_retry": false`, while `activity.updated`/`activity.created` show `true`. This is a real, first-class Outpost field (used by its own retry engine) — not a cosmetic flag.

---

## View it on the live Outpost dashboard

```bash
curl -sS "$OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID/portal" -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
```
Copy the `redirect_url` from the response and open it in a browser — it's a real self-hosted Outpost web portal (confirmed to serve real HTML, not JSON), showing this tenant's destinations, delivery history, event payloads, and attempt logs for everything you just triggered above.

---

## Why a real JWT is unavoidable here (not just a doc/demo choice)

`/api/**` is secured by `RestJwtSecurityConfig.java` with an unconditional `.authenticated()` — no profile check, no property gate, no bypass, and no login/token endpoint exists anywhere in this codebase or `rcx-api-security-common`. Without a valid token, every call gets `401` regardless of environment. `gen_token.py` produces a real token the app's own `TokenAuthenticationUserDetailsService` accepts (AES-encrypted subject claim + HS256 signature, matching `rcx.jwt.*` properties) — this is not a shortcut around security, it's what a real client of this API has to do. Changing that requirement (e.g. a profile-gated bypass) is a legitimate option but a real security-config change, not something to do silently — flag it separately if you want it.

---

## Troubleshooting (things that actually went wrong building this)

| Symptom | Cause | Fix |
|---|---|---|
| Container log shows nothing at all, ever, but container stays `Up` | `LOG_LEVEL` defaults to `ERROR` in `log4j2.yml` — a quiet startup looks identical to a hang | Don't judge by log volume — poll `/actuator/health` instead |
| `JGit ... index.lock: Read-only file system` | Config repo was bind-mounted read-only, but Spring Cloud Config does a real `git checkout` at boot | Mount a writable **copy** (handled by the script), never the real repo |
| `JGit ... index.lock: AccessDeniedException` | Container's `rcx` user UID doesn't own the mounted copy's files | `chmod -R 777` the scratch copy (handled by the script) |
| `MongoTimeoutException` / `PKIX path building failed` on every write | `/certs` was mounted from `build/java-ahr/ssl` — a different CA generation than what the live `rcx-mongo` container's cert actually chains to (`build/ssl_create/ssl`) | Always mount `/certs` from `ssl_create/ssl` (handled by the script) |
| Startup hangs indefinitely with repeating `CertPathValidatorException` | Spring Cloud Bus (unrelated to this feature) tries an SSL handshake to Kafka with certs that don't validate | `SPRING_CLOUD_BUS_ENABLED=false` (handled by the script) |
| `docker compose up` fails with `Conflict. The container name "/af926ad0ddff_mongors1n1" is already in use` | A prior interrupted `compose recreate` left a Mongo container running under a temporary hash-prefixed name; it's healthy, just oddly named | Not a real problem — `setup-ahr-demo.sh` checks by port (27017/27018/27019/5672), not container name, specifically to avoid retriggering this |
| `{"message":"Missing Authorization Header","code":401}` | No `Authorization` header sent | `source setup-ahr-demo.sh` or `source refresh-ahr-token.sh` first |
| `HTTP Status 400 – Bad Request` (Tomcat error page) on every authenticated call | `$AHR_DEMO_TOKEN` has an embedded newline — happens if `gen_token.py` ever gets edited to print more than one line, since `$(...)` command substitution preserves internal newlines | Confirm `echo ${#AHR_DEMO_TOKEN}` is one sane number (~400-450) and `gen_token.py` ends with exactly one `print(make_token())` |
| `java.lang.StringIndexOutOfBoundsException: Range [7, 6) ... at TokenUserDetailsHandler.getParsedToken` | `$AHR_DEMO_TOKEN` was empty/unset when the curl ran, so the header became just `Bearer` with nothing after it | Re-run `source refresh-ahr-token.sh` in the **same terminal session** you're running curl from — the export doesn't cross terminal/session boundaries |
| `{"message":"Token hard expiration detected...","code":401}` even with a freshly-generated token | The decode path double-divides the `exp` claim's millis value by 1000, so a standard epoch-seconds `exp` always looks ~56,000 years expired | `gen_token.py` already uses the `exp = current_millis + buffer_millis` convention — verified empirically against the real server |

---

## Cleanup (optional)

```bash
docker rm -f ahr-live-demo
curl -sS -X DELETE http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
Leave the Mongo/RabbitMQ/Outpost/webhook-receiver containers running if you plan to demo again soon — they're cheap to leave up, and `setup-ahr-demo.sh` no-ops on anything already up.
