# Dynamic Per-Endpoint Outpost Hooks — Activity CRUD → rcx-bp-middleware

This is an extension of the base Activity CRUD → Outpost demo (see `202607160113_activity-crud-outpost-demo-from-scratch.md` in this same folder — that doc is untouched, this is a separate, additive step). It replaces the single shared webhook receiver (`rcx-webhook-receiver`, a bare Python script) with **three real, distinct REST endpoints inside `rcx-bp-middleware`** — one per Activity CRUD operation — each getting its own independent Outpost destination.

## What changed and why

**Before:** one Outpost destination per tenant, subscribed to all three topics (`activity.created`/`updated`/`removed`), delivering to one shared URL.

**Now:** three separate destinations per tenant, each subscribed to exactly one topic, each pointing at its own endpoint:

| Topic | Destination URL |
|---|---|
| `activity.created` | `http://172.21.0.1:9043/api/v1/hooks/create-activity-hook` |
| `activity.updated` | `http://172.21.0.1:9043/api/v1/hooks/update-activity-hook` |
| `activity.removed` | `http://172.21.0.1:9043/api/v1/hooks/delete-activity-hook` |

`172.21.0.1` is the `outpost-example_default` Docker network's bridge gateway IP — how Outpost's containerized delivery service reaches `rcx-bp-middleware`, which runs bare on the host via `mvn spring-boot:run` (not containerized), on port 9043. This means you get to watch the **real `mvn` console log** light up with each hook hit, live.

## Code changes (for reference)

**`rcx-bp-middleware`** (new file):
- `src/main/java/com/rcx/bp/middleware/web/OutpostHooksController.java` — `@RestController` at `api/v1/hooks`, three `@PostMapping`s (`create-activity-hook`, `update-activity-hook`, `delete-activity-hook`). Each logs the Outpost delivery headers (`X-Acme-Topic`, `X-Acme-Event-Id`, `X-Acme-Timestamp`, `X-Acme-Signature`) and the raw body at INFO, then returns `200 {"status":"received", ...}`. No auth — this project has no Spring Security at all, so nothing extra was needed to expose it.

**`rcx-activity-history-rest`** (modified):
- `src/main/resources/application.yml` — added `rcx.activity.outpost.create-activity-hook-url` / `update-activity-hook-url` / `delete-activity-hook-url`, each overridable via `CREATE_ACTIVITY_HOOK_URL` / `UPDATE_ACTIVITY_HOOK_URL` / `DELETE_ACTIVITY_HOOK_URL` env vars, defaulting to the three URLs above.
- `src/main/java/com/rcx/activity/rest/properties/OutpostProperties.java` — added the three matching `@ConfigurationProperties` fields with the same defaults (so the values are real, documented config, not something buried only in logic).
- `src/main/java/com/rcx/activity/rest/endpoint/RcxActivityRestEndpoint.java` — added a `hookUrlForTopic(topic)` switch that resolves the right URL per topic, and now calls `ensureProvisioned(...)` once per topic instead of once with all three topics bundled together.
- `src/main/java/com/rcx/activity/rest/outpost/OutpostTenantProvisioningService.java` — `ensureProvisioned(...)` signature changed from `(tenantId, type, List<String> topics, url)` to `(tenantId, type, String topic, url)`; the "already provisioned" cache is now keyed by `tenantId|topic` instead of just `tenantId`, so Create/Update/Delete each independently provision (and idempotency-check) their own destination.

**Not touched:** the Groovy test specs (per standing instruction). One existing test (`createActivity: LIVE - automatically provisions...`) now fails on a hardcoded assertion checking the *old* shared destination URL — expected fallout from this change, not a regression. All 35 other tests still pass. See Troubleshooting below if you want to know why, without editing the file.

## New files in this folder

- **`run-bp-middleware.sh`** — launches the real `rcx-bp-middleware` app via `mvn spring-boot:run` in the foreground (run it directly, not sourced — it's meant to occupy its own terminal so you can watch the live log). Ctrl+C to stop.

## Prerequisites

The base AHR demo environment must already be up (Mongo, RabbitMQ, Outpost, webhook receiver, the `ahr-live-demo` container, `$AHR_DEMO_TOKEN`):
```bash
source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```
If AHR's code changed since it was last built (it did, for this feature — see above), force a rebuild:
```bash
AHR_FORCE_REBUILD=1 source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh
```

## Step 1 — Start rcx-bp-middleware (separate terminal)

```bash
/home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh
```
Leave this running in its own terminal/tab — you'll watch this console for hook hits later. Expect, after ~40-50 seconds:
```
Tomcat started on port 9043 (http) with context path '/'
Started RcxBpMiddlewareApplication in ... seconds
```

Quick sanity check from another terminal, once it's up:
```bash
curl -sS http://admin:admin@localhost:9043/actuator/health; echo
```
Expect `{"status":"UP", ...}`.

## Step 2 — Reset the demo tenant to a clean slate

(In your main terminal, where `$AHR_DEMO_TOKEN` and the other exports from `setup-ahr-demo.sh` are already in scope.)

```bash
export API_KEY="rcx-local-dev-api-key-2026"
export OUTPOST_URL="http://localhost:3333"
export DEMO_PROGRAM_ID="6fb2a1c39d4f2b0018e4a6a0"

curl -sS -X DELETE $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID -H "Authorization: Bearer $API_KEY" -o /dev/null -w "cleanup: %{http_code}\n"
```

## Step 3 — Drive the real CRUD flow

```bash
echo "=== CREATE ==="
CREATE_RESP=$(curl -sS -X POST http://localhost:9091/api/v1/activities \
  -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
  -d '{"memberId":"6fb2a1c39d4f2b0018e4a207","programId":"6fb2a1c39d4f2b0018e4a6a0","type":"accrual","value":50,"currencyCode":"USD"}')
echo "$CREATE_RESP"
ACTIVITY_ID=$(echo "$CREATE_RESP" | python3 -c "import json,sys; print(json.load(sys.stdin)['activityId'])")

echo "=== UPDATE ==="
curl -sS -X PATCH http://localhost:9091/api/v1/activities/$ACTIVITY_ID \
  -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
  -d '{"status":"REDEEMED"}'; echo

echo "=== DELETE ==="
curl -sS -X DELETE http://localhost:9091/api/v1/activities/$ACTIVITY_ID -H "Authorization: Bearer $AHR_DEMO_TOKEN"; echo
```
Each should return `{"status": "success", ...}`.

## Step 4 — Watch it happen, live, in bp-middleware's console

Switch to the `run-bp-middleware.sh` terminal. Within a couple seconds of each curl above, you should see three lines like:
```
[INFO ] ... com.rcx.bp.middleware.web.OutpostHooksController - Outpost hook hit: create-activity-hook | topic=activity.created eventId=... timestamp=2026-... signature=v0=... | body={"activityId":"...","type":"accrual","value":50,"currencyCode":"USD","memberId":"6fb2a1c39d4f2b0018e4a207","status":"RECORDED"}
[INFO ] ... com.rcx.bp.middleware.web.OutpostHooksController - Outpost hook hit: update-activity-hook | topic=activity.updated ... | body={...,"status":"REDEEMED"}
[INFO ] ... com.rcx.bp.middleware.web.OutpostHooksController - Outpost hook hit: delete-activity-hook | topic=activity.removed ... | body={...,"status":"REDEEMED"}
```
Each carries a real HMAC signature and a real Outpost event ID — this is a genuine delivery, not a stub.

## Step 5 — Verify independently that 3 separate destinations exist

Don't just trust the app logs — check Outpost's own records:
```bash
curl -sS $OUTPOST_URL/api/v1/tenants/$DEMO_PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
```
Expect **3 destination objects**, each with a single-element `topics` array and a distinct `config.url`:
- `topics: ["activity.created"]` → `.../create-activity-hook`
- `topics: ["activity.updated"]` → `.../update-activity-hook`
- `topics: ["activity.removed"]` → `.../delete-activity-hook`

Each has its own generated `id` and its own `credentials.secret` (`whsec_...`) — they're fully independent destinations, not one destination with three subscriptions.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `{"message":"Invalid request for Buffer Phase","code":6000,"status":400}` on every hook call | `rcx-bp-middleware`'s `application-local.yml` sets `buffer.phase.BUFFER: "2000-01-01T00:00:00Z"` with no `FINAL` entry — under the `local` Spring profile, this makes the buffering filter (`BpRequestBufferRejectingFilter`, matches all `/api/v1/*`) treat the app as permanently in `Phase.BUFFER`, rejecting anything not on its hardcoded allow-list | `run-bp-middleware.sh` passes `-Dbuffer.phase.FINAL=2020-01-01T00:00:00Z` as a JVM system property at launch — Spring's map-property binding adds this as another entry alongside the yml's `BUFFER` one, and since phase resolution picks the latest date that's still ≤ now, `FINAL` (2020) wins over `BUFFER` (2000). The yml file itself is never edited. |
| bp-middleware won't start / hangs on Kafka or Mongo SSL | Wrong cert source | Only use `rcx-devops/docker/build/ssl_create/ssl` (the currently-active cert set, same CA as the live Mongo/Kafka containers) — never the older `build/java-bp-middleware/ssl` (doesn't even exist) or a different service's stale copy. `run-bp-middleware.sh` already does this correctly. |
| Groovy test `createActivity: LIVE - automatically provisions...` fails with a URL diff (`http://172.21.0.1:9043/...` vs `http://rcx-webhook-receiver:8000/...`) | That test hardcodes the *old* shared destination URL from before this feature; it never sets `createActivityHookUrl` on its manually-constructed `OutpostProperties`, so the real code correctly falls back to the new class default (`172.21.0.1:9043/...`), which no longer matches the test's stale assertion | Expected, not a regression — verified via curl/Outpost API above, independent of this test. Per standing instruction, this file is left untouched. |
| Outpost destination created, but bp-middleware never sees the hit | `172.21.0.1` doesn't match your machine's actual `outpost-example_default` gateway IP | Check with `docker network inspect outpost-example_default --format '{{json .IPAM.Config}}'` — if the gateway differs, override via `CREATE_ACTIVITY_HOOK_URL` / `UPDATE_ACTIVITY_HOOK_URL` / `DELETE_ACTIVITY_HOOK_URL` env vars when starting `ahr-live-demo`, or edit the defaults in `application.yml`. |

## Cleanup

```bash
# Stop bp-middleware: Ctrl+C in its terminal, or:
pkill -f RcxBpMiddlewareApplication

# Reset the demo tenant for a clean re-run next time:
curl -sS -X DELETE http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
