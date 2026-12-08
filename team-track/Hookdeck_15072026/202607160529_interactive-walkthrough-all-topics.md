# Interactive Walkthrough — All Outpost Topics, Live Against bp-middleware

Run each step yourself, one at a time, in your own terminal. Every command below is copy-paste-safe (single-line, no embedded newlines, no custom scripts) — this was corrected after earlier drafts broke on paste. `$ACTIVITY_ID` is captured dynamically from your own CREATE response and reused everywhere after — it is never hardcoded.

**Two terminals needed:**
- **Terminal A** — everything below except bp-middleware itself.
- **Terminal B** — running `run-bp-middleware.sh` in the foreground, so you can watch its live log.

---

## Step 1 — Confirm all three services are healthy

```bash
curl -sS http://localhost:3333/api/v1/healthz; echo
curl -sS http://admin:admin@localhost:9091/actuator/health; echo
curl -sS http://admin:admin@localhost:9043/actuator/health; echo
```
**Expect:** Outpost `{"status":"healthy",...}`, AHR `{"status":"UP"}`, bp-middleware `{"status":"UP",...,"mongo":{"status":"UP"}}`.

(If bp-middleware isn't running yet, go to **Terminal B** and run `/home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh` first, then come back.)

---

## Step 2 — Reset the demo tenant AND clear AHR's provisioning cache

**Important:** AHR remembers per-tenant "already provisioned" state in memory. Deleting the tenant on Outpost's side alone is not enough — AHR needs a restart too, or it will skip re-registering the destination and your next Create will silently do nothing new.

```bash
curl -sS -X DELETE http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026" -o /dev/null -w "cleanup status: %{http_code}\n"
docker restart ahr-live-demo
```
Wait ~15-20 seconds, then:
```bash
curl -sS http://admin:admin@localhost:9091/actuator/health; echo
curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026"; echo
```
**Expect:** AHR shows `{"status":"UP"}` again, and the tenant check shows `{"status":404,"message":"tenant not found"}`.

---

## Step 3 — Get your auth token

```bash
source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
```
**Expect:** `AHR_DEMO_TOKEN refreshed (valid ~1 hour from now).`

**You only need to do this once per hour** — `$AHR_DEMO_TOKEN` stays valid in this terminal for every step below. No need to re-run it each time.

---

## Step 4 — CREATE (headline step: auto-provisions the tenant + 1st destination)

```bash
CREATE_RESPONSE=$(curl -sS -X POST http://localhost:9091/api/v1/activities -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"memberId":"6fb2a1c39d4f2b0018e4a207","programId":"6fb2a1c39d4f2b0018e4a6a0","type":"accrual","value":50,"currencyCode":"USD"}')
echo "$CREATE_RESPONSE"
ACTIVITY_ID=$(echo "$CREATE_RESPONSE" | grep -o '"activityId": "[^"]*"' | cut -d'"' -f4)
echo "ACTIVITY_ID=$ACTIVITY_ID"
```
**Expect:** the response shows `{"status": "success", "activityId": "<hex id>"}`, and `$ACTIVITY_ID` now holds that value automatically — no manual copying needed. You'll reuse `$ACTIVITY_ID` for every remaining step in this terminal session.

**What it proves:** the real `createActivity` handler saved to Mongo, then auto-registered the Outpost tenant + `create-activity-hook` destination for the first time, then published `activity.created`.

---

## Step 5 — Open the Customer Portal (do this only after Step 4 — the tenant must exist first)

```bash
curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/portal -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
Copy the `redirect_url` value and open it in your browser. **Keep this tab open — refresh it manually after each later step** (it does not auto-update).

**Expect:** the tenant dashboard showing 1 destination (`create-activity-hook`) and 1 delivered event.

---

## Step 6 — Independently verify the destination via Outpost's own API

```bash
curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
```
**Expect:** one destination, `"topics": ["activity.created"]`, `"config":{"url":"http://172.21.0.1:9043/api/v1/hooks/create-activity-hook"}`, with a generated `id` and `credentials.secret` (starts `whsec_...`).

---

## Step 7 — Confirm delivery landed in bp-middleware's real console (Terminal B)

Look at **Terminal B** (where `run-bp-middleware.sh` is running). You should see:
```
Outpost hook hit: create-activity-hook | topic=activity.created eventId=... | body={"activityId":"<your ACTIVITY_ID>",...,"status":"RECORDED"}
```
It may show `no destination secret configured, skipping signature verification` — that's expected until Step 15 (signature sync). Delivery itself still succeeds (200).

---

## Step 8 — UPDATE (provisions the 2nd destination)

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$ACTIVITY_ID -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"status":"REDEEMED"}'
```
**Expect:** `HTTP_STATUS:200`, `{"status": "success"}`. Check Terminal B for the `update-activity-hook` hit.

---

## Step 9 — Verify both destinations exist, refresh the portal

```bash
curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
```
**Expect:** 2 destinations now (`activity.created`, `activity.updated`). Refresh your portal tab — should show both plus 2 delivered events.

---

## Step 10 — Retry demo, part 1: break the update destination

From Step 9's output, find the object where `"topics": ["activity.updated"]`, copy its `"id"`:
```bash
export UPDATE_DEST_ID=<paste-the-id-here>
curl -sS -X PATCH http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"config":{"url":"http://host-does-not-exist.invalid:9999/hook"}}'
```
**Expect:** the response's `config.url` is now the broken URL.

---

## Step 11 — Trigger a real update against the now-broken destination

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$ACTIVITY_ID -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"status":"RETRY_DEMO"}'
```
**Expect:** `HTTP_STATUS:200` — AHR itself succeeds; the downstream webhook delivery is about to fail, but AHR doesn't know or care (fire-and-forget).

---

## Step 12 — Confirm the real failure (and note automatic retries already happening)

```bash
curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID/attempts?include[0]=event" -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
```
**Expect:** entries with `"status":"failed"`, `"code":"network_error"`, `"manual":false` — Outpost is already auto-retrying on its own schedule.

Find the entry whose `"event":{"time":...}` is closest to when you ran Step 11 — copy that entry's `event_id` (the field inside `"event"`, not the outer `"id"`):
```bash
export EVENT_ID=<paste-the-event_id-here>
```

---

## Step 13 — Fix the destination, force an immediate manual retry

```bash
curl -sS -X PATCH http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"config":{"url":"http://172.21.0.1:9043/api/v1/hooks/update-activity-hook"}}'
curl -sS -X POST http://localhost:3333/api/v1/retry -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"event_id":"'"$EVENT_ID"'","destination_id":"'"$UPDATE_DEST_ID"'"}'
```
**Expect:** first call shows the URL fixed; second returns `{"success":true}`. Check Terminal B for the delayed `update-activity-hook` hit with `RETRY_DEMO` in the body.

---

## Step 14 — Confirm the manual retry succeeded in the delivery log

```bash
curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID/attempts" -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
```
**Expect:** the most recent entry shows `"status":"success"`, `"code":"200"`, `"manual":true` — proving the manual retry (not the automatic one) is what delivered it.

---

## Step 15 — Signature Verification, part 1: sync secrets into bp-middleware

Destination secrets are freshly generated on every provisioning, so bp-middleware needs the *current* ones:
```bash
curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
```
Copy the `credentials.secret` for `"topics":["activity.created"]` and `"topics":["activity.updated"]`, then in **Terminal B**:
1. Stop bp-middleware (Ctrl+C).
2. Export the secrets:
```bash
export CREATE_ACTIVITY_HOOK_SECRET="<paste create secret here>"
export UPDATE_ACTIVITY_HOOK_SECRET="<paste update secret here>"
```
3. Restart it: `/home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh`

**Expect:** it comes back up healthy (`{"status":"UP"}`).

---

## Step 16 — Signature Verification, part 2: prove a valid signature is accepted

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$ACTIVITY_ID -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"status":"SIG_CHECK"}'
```
**Expect:** `HTTP_STATUS:200`. Terminal B should now show:
```
Outpost hook update-activity-hook: signature verified OK (HMAC-SHA256 matches). eventId=...
```
(Not the "no destination secret configured" warning — that confirms the secret sync worked.)

---

## Step 17 — Signature Verification, part 3: prove a tampered signature is rejected

This goes **directly to bp-middleware**, bypassing Outpost entirely — it's testing bp-middleware's own defense against a forged/corrupted webhook, not something Outpost sent (so it will **not** appear in the portal — that's expected, not a bug):
```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST http://localhost:9043/api/v1/hooks/update-activity-hook -H "Content-Type: application/json" -H "X-Acme-Topic: activity.updated" -H "X-Acme-Event-Id: tamper-check-1" -H "X-Acme-Signature: v0=0000000000000000000000000000000000000000000000000000000000000000" -d '{"activityId":"tamper-check","status":"HACKED"}'
```
**Expect:** `HTTP_STATUS:401` and `{"reason":"signature_verification_failed","status":"rejected"}`. Terminal B shows an `[ERROR]` line: `SIGNATURE VERIFICATION FAILED - rejecting`.

---

## Step 18 — Idempotency / Deduplication

```bash
curl -sS http://localhost:3333/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"id":"demo-idem-walkthrough-001","tenant_id":"6fb2a1c39d4f2b0018e4a6a0","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}'
```
**Expect:** `"duplicate":false`. Run the **exact same command again**:
```bash
curl -sS http://localhost:3333/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"id":"demo-idem-walkthrough-001","tenant_id":"6fb2a1c39d4f2b0018e4a6a0","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}'
```
**Expect:** `"duplicate":true` this time.

**Note:** neither the tampered-signature call (Step 17) nor the duplicate call (this step, second time) will show up as new entries in the portal or delivery log — Step 17 never went through Outpost at all, and a recognized duplicate is absorbed before a new delivery attempt is ever created. Only genuinely new, unique events get tracked.

---

## Step 19 — DELETE (provisions the 3rd and final destination)

```bash
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X DELETE http://localhost:9091/api/v1/activities/$ACTIVITY_ID -H "Authorization: Bearer $AHR_DEMO_TOKEN"
```
**Expect:** `HTTP_STATUS:200`, `{"status": "success"}`. Check Terminal B for the `delete-activity-hook` hit (may show "no secret configured" unless you also sync `DELETE_ACTIVITY_HOOK_SECRET` the same way as Step 15 — optional). Refresh the portal — all 3 destinations should now be visible, one per Activity CRUD operation.

---

## Summary of what this proves

| # | Topic | Where proven |
|---|---|---|
| 1 | Register a Destination | Steps 4, 8, 19 (auto-provisioned per topic) |
| 2 | Publish an Event | Implicit in every Create/Update/Delete |
| 3 | Successful Delivery | Steps 7, 8, 19 (bp-middleware console) |
| 4 | Retry | Steps 10-14 (real failure → manual retry → success) |
| 5 | Delivery Logs | Steps 12, 14 (Outpost's `/attempts` API) |
| 6 | Signature Verification | Steps 15-17 (real HMAC-SHA256, both accept and reject) |
| 7 | Customer Portal | Step 5 (real link, real HTML) |
| 8 | Idempotency/Deduplication | Step 18 |
