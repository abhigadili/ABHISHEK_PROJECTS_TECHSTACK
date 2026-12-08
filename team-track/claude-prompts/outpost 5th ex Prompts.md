● Step 1 of 21 — Confirm the local Outpost stack + webhook receiver are up

  What it proves: Outpost (API, Delivery, Log services, plus Postgres/RabbitMQ/Redis) and the webhook receiver are available for real HTTP calls before we run anything against them.

  docker ps --format "{{.Names}}: {{.Status}}" | grep -E "outpost|rcx-webhook-receiver"

  From my check just now, it's already up:
  outpost-example-delivery-1: Up 2 hours
  outpost-example-log-1: Up 2 hours
  outpost-example-api-1: Up 2 hours
  outpost-example-rabbitmq-1: Up 2 hours (healthy)
  outpost-example-postgres-1: Up 2 hours (healthy)
  outpost-example-redis-1: Up 2 hours
  rcx-webhook-receiver: Up 2 hours

  Expect: all 6 containers Up (or healthy where applicable). If yours shows this already, this step is a no-op — just confirm.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 1 

Did you confirm the Outpost stack + webhook receiver are up?

❯ 1. Yes
     Stack is up — move on to Step 2 (compile the combined project).
  2. No
     Containers aren't up, or you haven't checked yet — let's pause and troubleshoot before continuing.
  3. Type something.
  
  
  


● User answered Claude's questions:
  ⎿  · Did you confirm the Outpost stack + webhook receiver are up? → Yes

● Confirmed. Moving on.

  Step 2 of 21 — Compile the combined project

  What it proves: the combined Example 4 + Example 5 code — the Activity Create/Update/Delete endpoints, the auto-provisioning service, and everything they depend on — compiles cleanly together as one codebase.
  
  cd /home/agadili/rcx/rcx-activity-history-rest
  mvn -o -q compile
  
  Expect: no output at all, exit code 0 (check with echo $? right after).
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 2 

Did you run Step 2 (mvn -o -q compile) and confirm exit code 0 / no output?

❯ 1. Yes
     Compiled cleanly — move on to Step 3 (verify Outpost health + topics).
  2. No
     Ran into an issue, or haven't run it yet — let's stop and sort it out before continuing.




● User answered Claude's questions:
  ⎿  · Did you run Step 2 (mvn -o -q compile) and confirm exit code 0 / no output? → Yes

● Compiled cleanly. Moving on.

  Step 3 of 21 — Verify Outpost is healthy and the required topics are registered

  What it proves: Outpost's web server and retry worker are both alive, and the three topics the combined example needs (activity.created, activity.updated, activity.removed) are actually registered.
  
  curl -sS http://localhost:3333/api/v1/healthz; echo

  curl -sS http://localhost:3333/api/v1/topics -H "Authorization: Bearer rcx-local-dev-api-key-2026"; echo
  
  Expect:
  {"status":"healthy","workers":{"http-server":{"status":"healthy"},"retrymq-consumer":{"status":"healthy"}}}
  ["member.created","member.updated","activity.recorded","redemption.recorded","member.merged","activity.created","activity.updated","activity.removed"]
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 3 

Did you run Step 3 and see both healthy status and the activity.* topics in the list?

❯ 1. Yes
     Outpost is healthy and topics are loaded — move on to Step 4 (prove the auto-provisioning 'before' state).
  2. No
     Health check failed, or activity.* topics are missing — let's pause and fix it before continuing.
     
     
     

User answered Claude's questions:
  ⎿  · Did you run Step 3 and see both healthy status and the activity.* topics in the list? → Answer is Yes, for every request if response is json format, then include python3 -m jsontool format whichever is 
     suitable to have formatted response

● Good call — I'll pipe every JSON response through python3 -m json.tool from here on for readability.

  Step 4 of 21 — Prove the "before" state: a fresh program has no tenant on Outpost
  
  What it proves: this sets up the auto-provisioning proof (Example 5's core value) — we start from a program Outpost has genuinely never seen.

  export API_KEY="rcx-local-dev-api-key-2026"
  export OUTPOST_URL="http://localhost:3333"
  export PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"        # main demo tenant, already provisioned earlier
  export NEW_PROGRAM_ID="6fb2a1c39d4f2b0018e4a6a0"    # never-provisioned program, used to prove auto-provisioning from scratch

  curl -sS -X DELETE $OUTPOST_URL/api/v1/tenants/$NEW_PROGRAM_ID -H "Authorization: Bearer $API_KEY" -o /dev/null -w "cleanup status: %{http_code}\n"

  curl -sS $OUTPOST_URL/api/v1/tenants/$NEW_PROGRAM_ID -H "Authorization: Bearer $API_KEY" | python3 -m json.tool

  Expect:
  {
      "status": 404,
      "message": "tenant not found"
  }
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 4 

Did you confirm Outpost returns 404/tenant not found for the fresh $NEW_PROGRAM_ID?

❯ 1. Yes
     Clean slate confirmed — move on to Step 5 (run the CREATE activity endpoint).
  2. No
     Got something other than 404, or the delete/cleanup failed — let's pause and check.




● User answered Claude's questions:
  ⎿  · Did you confirm Outpost returns 404/tenant not found for the fresh $NEW_PROGRAM_ID? → Yes

● Clean slate confirmed. Now the headline step.

  Step 5 of 21 — Run the CREATE Activity endpoint (this is where auto-provisioning happens)
  
  What it proves: this drives the real createActivity REST handler — the actual production Java method behind POST /api/v1/activities — against the real, running Outpost instance. It is not a test-suite health
  check; it's the one and only code path a real client hits. Under the hood: the Activity gets saved, then the endpoint's shared hook calls outpostTenantProvisioningService.ensureProvisioned(...) (Example 5) for
  the very first time on this tenant — creating the tenant + a webhook destination on Outpost automatically — before publishing activity.created.

  cd /home/agadili/rcx/rcx-activity-history-rest
  mvn -o test -Dtest="RcxActivityRestEndpointSpec#createActivity: LIVE - automatically provisions the tenant and destination on Outpost when they don't already exist"
  
  Expect: Tests run: 1, Failures: 0 / BUILD SUCCESS (this is just how the real endpoint method gets invoked in this environment — see the note below).

  ▎ Note on how this step runs: the full Spring Boot app can't be started standalone here without pulling in Kafka Cloud Bus, RabbitMQ TLS, and a private Spring Cloud Config Server — all unrelated to the 
  ▎ Activity CRUD feature itself. So this one Spock scenario is used purely as the invocation mechanism: it constructs the real RcxActivityRestEndpoint object with the real OutpostPublisherService and real 
  ▎ OutpostTenantProvisioningService, then calls .createActivity(request) directly — the exact same Java method a running server would call. Steps 6–7 verify the result independently against Outpost's own API, 
  ▎ not against the test's own assertions.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 5 

Did Step 5 run and report Tests run: 1, Failures: 0 / BUILD SUCCESS?

❯ 1. Yes
     CREATE executed — move on to Step 6 (independently verify auto-provisioning against Outpost's own API).
  2. No
     Failed or different result — let's pause and look at the output together.
     
     
● User answered Claude's questions:
  ⎿  · Did Step 5 run and report Tests run: 1, Failures: 0 / BUILD SUCCESS? → Yes

● CREATE executed. Now let's verify independently — don't just trust the test's own assertions.

  Step 6 of 21 — Verify auto-provisioning independently against Outpost's own API
  
  What it proves: a completely separate read against Outpost confirms the tenant and destination genuinely exist now — nothing here depends on the test file's own claims.

  curl -sS $OUTPOST_URL/api/v1/tenants/$NEW_PROGRAM_ID -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
  echo "---"
  curl -sS $OUTPOST_URL/api/v1/tenants/$NEW_PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool

  Expect: the tenant now exists with "destinations_count": 1, and the destinations list shows exactly one webhook destination pointing at http://rcx-webhook-receiver:8000/from-activity-crud-autoprovision-test,
  subscribed to activity.created/activity.updated/activity.removed, with a generated id and credentials.secret (starts whsec_...).
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 6 

Did you see destinations_count:1 on the tenant and exactly one auto-created webhook destination?

❯ 1. Yes
     Auto-provisioning confirmed independently — move on to Step 7 (confirm the webhook was actually delivered).
  2. No
     Tenant missing, destination missing, or more than one destination — let's pause and check.
     
     


● User answered Claude's questions:
  ⎿  · Did you see destinations_count:1 on the tenant and exactly one auto-created webhook destination? → Yes

● Confirmed. Now let's prove the webhook was actually delivered, not just accepted.

  Step 7 of 21 — Confirm the CREATE webhook was actually delivered
  
  What it proves: Outpost's delivery service picked up the newly auto-created destination immediately and POSTed the activity.created event to it, signed.

  docker logs rcx-webhook-receiver --tail 15

  Expect: a delivery block for path /from-activity-crud-autoprovision-test with X-Acme-Topic: activity.created, an X-Acme-Signature: v0=... header, and a JSON body containing activityId, type, value,
  currencyCode, memberId, status.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 7 

Did you see the activity.created webhook delivered to the auto-provisioned destination in the receiver logs?

❯ 1. Yes
     CREATE + auto-provisioning fully confirmed end-to-end — move on to Step 8 (run the UPDATE endpoint).
  2. No
     Nothing showed up in the receiver logs — let's pause and check timing/config.



● User answered Claude's questions:
  ⎿  · Did you see the activity.created webhook delivered to the auto-provisioned destination in the receiver logs? → Yes

● CREATE fully confirmed end-to-end. Now let's prove the steady-state behavior — no repeated provisioning work once a tenant exists.

  Step 8 of 21 — Run the UPDATE Activity endpoint (steady state, tenant already provisioned)
  
  What it proves: this drives the real updateActivity handler — PATCH /api/v1/activities/{id} — on the main demo tenant, which was provisioned once already. Example 5's ensureProvisioned(...) still runs on every
  call, but now it's a fast no-op: it lists existing destinations, finds one already matching type + url, and creates nothing new.
  
  mvn -o test -Dtest="RcxActivityRestEndpointSpec#updateActivity: LIVE - forwards activity.updated to a running Outpost instance"

  Expect: Tests run: 1, Failures: 0 / BUILD SUCCESS.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 8 

Did Step 8 (UPDATE) run and report Tests run: 1, Failures: 0 / BUILD SUCCESS?

❯ 1. Yes
     UPDATE executed — move on to Step 9 (verify no duplicate destination was created).
  2. No
     Failed or different result — let's pause and look.



● User answered Claude's questions:
  ⎿  · Did Step 8 (UPDATE) run and report Tests run: 1, Failures: 0 / BUILD SUCCESS? → Yes

● UPDATE executed. Let's verify it didn't create a duplicate destination on the main tenant.

  Step 9 of 21 — Verify UPDATE didn't create a duplicate destination
  
  What it proves: this is the anti-duplication proof for the steady-state path — Example 5's Objects.equals(url, existingUrl) check before creating means this stays at exactly one destination no matter how many
  times Create/Update/Delete run against an already-provisioned tenant.
  
  curl -sS $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
  
  Expect: exactly one destination object for $PROGRAM_ID (id: 5e2e8ca4-94f0-472e-8368-1811ad303070 from earlier setup), unchanged.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 9 

Did the main tenant still show exactly one destination (no duplicate) after UPDATE?

❯ 1. Yes
     No duplication confirmed — move on to Step 10 (run the DELETE endpoint).
  2. No
     Saw more than one destination, or something unexpected — let's pause and check.




● User answered Claude's questions:
  ⎿  · Did the main tenant still show exactly one destination (no duplicate) after UPDATE? → Yes

● No duplication confirmed. Now the last CRUD endpoint.

  Step 10 of 21 — Run the DELETE Activity endpoint (published as non-retryable)
  
  What it proves: this drives the real deleteActivity handler — DELETE /api/v1/activities/{id}. Unlike Create/Update, the delete is published with eligible_for_retry=false, because once the record is gone
  there's nothing left to reconcile if delivery ever fails. ensureProvisioned(...) still runs first (same steady-state no-op as Step 8).
  
  mvn -o test -Dtest="RcxActivityRestEndpointSpec#deleteActivity: LIVE - forwards activity.removed (eligible_for_retry=false) to a running Outpost instance"

  Expect: Tests run: 1, Failures: 0 / BUILD SUCCESS.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 10 

Did Step 10 (DELETE) run and report Tests run: 1, Failures: 0 / BUILD SUCCESS?

❯ 1. Yes
     DELETE executed — move on to Step 11 (confirm full topic coverage in receiver logs).
  2. No
     Failed or different result — let's pause and look.



● User answered Claude's questions:
  ⎿  · Did Step 10 (DELETE) run and report Tests run: 1, Failures: 0 / BUILD SUCCESS? → Yes

● DELETE executed. All three CRUD endpoints have now run for real. Let's confirm the full topic set has been exercised end to end.

  Step 11 of 21 — Confirm all three Activity topics were delivered
  
  What it proves: tallies every topic ever delivered to the receiver across this session — proof that Create, Update, and Delete each genuinely reached Outpost and were delivered.

  docker logs rcx-webhook-receiver 2>&1 | grep "X-Acme-Topic:" | sort | uniq -c

  Expect: at least one line each for activity.created, activity.updated, and activity.removed (plus member.merged from the still-active Example 3 merge hook on the same controller — that's expected, not an
  error).
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 11 

Did you see all three activity.* topics represented in the receiver log tally?

❯ 1. Yes
     All three CRUD deliveries confirmed — move on to Step 12 (full regression check).
  2. No
     One or more topics missing — let's pause and check.




● User answered Claude's questions:
  ⎿  · Did you see all three activity.* topics represented in the receiver log tally? → Yes

● All three CRUD deliveries confirmed. Now let's confirm nothing else in the codebase broke.

  Step 12 of 21 — Full regression: run the entire test suite, not just the new tests

  What it proves: every test in the project passes — pre-existing GraphQL/module tests plus all Example 3/4/5 tests (merge, create, update, delete, disabled-safety, auto-provisioning, standalone onboarding).

  mvn -o test

  Expect (near the end of the output):
  Tests run: 36, Failures: 0, Errors: 0, Skipped: 0
  BUILD SUCCESS
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 12 

Did Step 12 report Tests run: 36, Failures: 0 / BUILD SUCCESS?

❯ 1. Yes
     Full regression clean — move on to Step 13 (prove the off-by-default safety switch).
  2. No
     Different count or failures — let's pause and look at the output together.




● User answered Claude's questions:
  ⎿  · Did Step 12 report Tests run: 36, Failures: 0 / BUILD SUCCESS? → Yes

● Full regression clean. Now let's prove the safety switch is a real enforced assertion, not just a comment.

  Step 13 of 21 — Prove the "off by default" safety switch
  
  What it proves: with Outpost disabled (the default in every real environment unless OUTPOST_ENABLED=true is explicitly set), the endpoints behave exactly as before this work — no crash, no hang, no webhook —
  because both outpostPublisherService.publish(...) and outpostTenantProvisioningService.ensureProvisioned(...) are never called at all.
  
  grep -A3 "when Outpost is disabled" src/test/groovy/com/rcx/activity/rest/endpoint/RcxActivityRestEndpointSpec.groovy

  Expect: 4 matches (merge, create, update, delete), each showing 0 * outpostPublisherService.publish(*_) and 0 * outpostTenantProvisioningService.ensureProvisioned(*_) — and all 4 already passed as part of the
  36/36 in Step 12.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 13 

Did you find and review the 4 'when Outpost is disabled' safety assertions?

❯ 1. Yes
     Safety-switch assertions reviewed — move on to Step 14 (automatic retry demo).
  2. No
     Couldn't find them or need help locating — let's pause.




● User answered Claude's questions:
  ⎿  · Did you find and review the 4 'when Outpost is disabled' safety assertions? → Yes

● Confirmed. Now let's move off the Java project entirely and demo Outpost's own retry behavior directly.

  Step 14 of 21 — Demonstrate automatic retry: cause a real delivery failure
  
  What it proves: if a destination is unreachable, Outpost retries the delivery on its own — no RCX code involved at all.

  FAIL_DEST=$(curl -sS -X POST $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"type":"webhook","topics":["activity.updated"],"config":{"url":"http://host-does-not-exist.invalid:9999/hook"}}')
  echo "$FAIL_DEST" | python3 -m json.tool
  FAIL_DEST_ID=$(echo "$FAIL_DEST" | python3 -c "import json,sys;print(json.load(sys.stdin)['id'])")
  echo "FAIL_DEST_ID=$FAIL_DEST_ID"
  
  PUB=$(curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"retry-demo","status":"REDEEMED"}}')
  echo "$PUB" | python3 -m json.tool
  EVENT_ID=$(echo "$PUB" | python3 -c "import json,sys;print(json.load(sys.stdin)['id'])")
  echo "EVENT_ID=$EVENT_ID"

  sleep 10
  curl -sS "$OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID/attempts" -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
  
  Expect: an attempts entry with "status": "failed", "code": "network_error", "attempt_number": 1, "manual": false.
  
  
  
  (OR)
  
  
  Step 14 of 21 — Demonstrate automatic retry: cause a real delivery failure

  What it proves: if a destination is unreachable, Outpost retries the delivery on its own — no RCX code involved at all.

  Run these one at a time:

  14a. Create a broken destination (points at a host that doesn't exist):
  curl -sS -X POST $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"type":"webhook","topics":["activity.updated"],"config":{"url":"http://host-does-not-exist.invalid:9999/hook"}}' | python3 -m json.tool
  Copy the "id" value from the response, then set it:
  export FAIL_DEST_ID="<paste the id here>"

  14b. Publish an event (it'll route to this broken destination too):
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"retry-demo","status":"REDEEMED"}}' | python3 -m json.tool
  Copy the "id" value from the response, then set it:
  export EVENT_ID="<paste the id here>"

  14c. Wait ~10 seconds, then check the failing destination's attempts:
  sleep 10
  curl -sS "$OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID/attempts" -H "Authorization: Bearer $API_KEY" | python3 -m json.tool

  Expect: an attempts entry with "status": "failed", "code": "network_error", "attempt_number": 1, "manual": false.

───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 14 

Did you get a real failed/network_error attempt, and do you have FAIL_DEST_ID and EVENT_ID saved?

❯ 1. Yes
     Real failure captured, IDs saved — move on to Step 15 (manual retry).
  2. No
     Didn't get the expected failure, or missing an ID — let's pause.





 User answered Claude's questions:
  ⎿  · Did you get a real failed/network_error attempt, and do you have FAIL_DEST_ID and EVENT_ID saved as env vars? → Yes

● Real failure captured. Now the headline feature — forcing an immediate manual retry.

  Step 15 of 21 — Demonstrate manual retry
  
  What it proves: after fixing a broken destination, you can force Outpost to retry that specific failed event right now, instead of waiting for the automatic backoff schedule.

  15a. Fix the destination's URL:
  curl -sS -X PATCH $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"config":{"url":"http://rcx-webhook-receiver:8000/from-activity-crud"}}' | python3 -m json.tool
  
  15b. Force an immediate manual retry:
  curl -sS -X POST $OUTPOST_URL/api/v1/retry \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"event_id":"'"$EVENT_ID"'","destination_id":"'"$FAIL_DEST_ID"'"}' | python3 -m json.tool

  15c. Check the attempts log again (wait a few seconds first):
  sleep 5
  curl -sS "$OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID/attempts" -H "Authorization: Bearer $API_KEY" | python3 -m json.tool

  Expect: 15b returns {"success": true}; 15c shows a new entry with "attempt_number": 2 (or higher), "manual": true, "status": "success", alongside the earlier "manual": false, "status": "failed" entry.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 15 

Did you see the manual:true, status:success attempt appear alongside the earlier manual:false, status:failed one?

❯ 1. Yes
     Manual retry demonstrated — move on to Step 16 (idempotent publish).
  2. No
     Retry didn't work as expected — let's pause and check.




● User answered Claude's questions:
  ⎿  · Did you see the manual:true, status:success attempt appear alongside the earlier manual:false, status:failed one? → Yes

● Manual retry demonstrated. Quick cleanup before moving on — this broken-then-fixed destination was only for the retry demo:
  curl -sS -X DELETE $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID -H "Authorization: Bearer $API_KEY"

  Step 16 of 21 — Demonstrate idempotent publish

  What it proves: publishing the same event id twice is recognized as one event, not delivered twice.
  
  16a. First publish with an explicit id:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"id":"demo-idempotency-check-001","tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}' | python3 -m json.tool
  
  16b. Run the exact same call again:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"id":"demo-idempotency-check-001","tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}' | python3 -m json.tool
  
  Expect: 16a returns "duplicate": false; 16b (identical call) returns "duplicate": true.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 16 

Did the second publish call (16b) return duplicate:true?

❯ 1. Yes
     Idempotency confirmed — move on to Step 17 (disable/re-enable a destination).
  2. No
     Both returned duplicate:false, or something else unexpected — let's pause.





● User answered Claude's questions:
  ⎿  · Did the second publish call (16b) return duplicate:true? → Yes

● Idempotency confirmed. Now let's demo pausing delivery to a destination without deleting its config.

  Step 17 of 21 — Disable and re-enable a destination
  
  What it proves: disabling a destination takes it out of every future publish immediately, while preserving its config/secret; re-enabling brings it right back.

  17a. Get the main tenant's destination id (skip if you already have it: 5e2e8ca4-94f0-472e-8368-1811ad303070):
  curl -sS $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
  export DEST_ID="<paste the id here>"

  17b. Disable it:
  curl -sS -X PATCH $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$DEST_ID \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"disabled_at":"'"$(date -u +%Y-%m-%dT%H:%M:%SZ)"'"}' | python3 -m json.tool
  
  17c. Publish while disabled:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"disable-demo","status":"REDEEMED"}}' | python3 -m json.tool

  17d. Re-enable it:
  curl -sS -X PATCH $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations/$DEST_ID \
    -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"disabled_at":null}' | python3 -m json.tool
  
  Expect: 17c returns "destination_ids": [] (empty — accepted but delivered nowhere). If you see a non-empty list instead, your tenant likely has more than one destination subscribed to activity.updated — that's
  fine, just tell me and we'll identify the right one.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 17 

Did you see destination_ids:[] while disabled, and confirm the destination re-enabled afterward?

❯ 1. Yes
     Disable/re-enable confirmed — move on to Step 18 (verify webhook signature).
  2. No
     destination_ids wasn't empty, or something else unexpected — let's pause and check.





● User answered Claude's questions:
  ⎿  · Did you see destination_ids:[] while disabled, and confirm the destination re-enabled afterward? → Yes

● Disable/re-enable confirmed. Now let's independently verify a webhook's signature rather than trusting the receiver.

  Step 18 of 21 — Verify the webhook signature independently
  
  What it proves: the delivered webhook really came from this Outpost instance — recomputing the HMAC ourselves from the destination's secret and matching it against the X-Acme-Signature header.

  18a. Publish a fresh event:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"sig-demo","status":"REDEEMED"}}' | python3 -m json.tool
  
  18b. Check the receiver logs and copy the delivered signature + raw body:
  docker logs rcx-webhook-receiver --tail 8
  From the output, copy the exact string after Body (raw): and after v0=.

  18c. Get the destination's secret:
  curl -sS $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/destinations -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
  Copy the credentials.secret value (starts whsec_...).
  
  18d. Recompute the signature yourself:
  export SECRET="<paste the whsec_... secret here>"
  export BODY='<paste the exact raw JSON body here>'
  
  printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$SECRET" | awk '{print $2}'
  
  Expect: the hex digest this produces matches the v0=... value from Step 18b, character for character. (Gotcha: the HMAC key must include the full whsec_ prefix — stripping it produces a different digest.)
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 18 

Did the computed HMAC match the X-Acme-Signature (v0=...) value?

❯ 1. Yes
     Signature verified — move on to Step 19 (tenant portal link).
  2. No
     Signatures didn't match — let's pause and troubleshoot.







● User answered Claude's questions:
  ⎿  · Did the computed HMAC match the X-Acme-Signature (v0=...) value? → Yes

● Signature verified. Now let's generate a self-service link.

  Step 19 of 21 — Generate a tenant self-service portal link

  What it proves: a partner/program owner can be handed a pre-authenticated link to manage their own destinations — no custom RCX admin UI needed.
  
  curl -sS $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID/portal -H "Authorization: Bearer $API_KEY" | python3 -m json.tool

  Expect: a JSON response with a redirect_url containing a JWT token — you can paste that URL into a browser to see the portal.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 19 

Did you get a redirect_url back?

❯ 1. Yes
     Portal link generated — move on to Step 20 (negative-case checks).
  2. No
     Something unexpected — let's pause.






● User answered Claude's questions:
  ⎿  · Did you get a redirect_url back? → Yes

● Portal link generated. One more before teardown — let's confirm error behavior is predictable.

  Step 20 of 21 — Negative-case checks
  
  What it proves: Outpost's behavior for common misconfigurations is predictable — some things reject outright, some silently accept and just don't deliver.

  20a. Wrong API key:
  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" $OUTPOST_URL/api/v1/tenants/$PROGRAM_ID -H "Authorization: Bearer wrong-key-123"
  
  20b. Publish to a tenant that was never created:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"never-created-tenant-demo","topic":"activity.updated","data":{"foo":"bar"}}' | python3 -m json.tool
  
  20c. Publish an unregistered topic:
  curl -sS $OUTPOST_URL/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer $API_KEY" \
    -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"not.a.real.topic","data":{"foo":"bar"}}' | python3 -m json.tool

  Expect:
  1. HTTP_STATUS:401, empty body
  2. 202-style accept, "destination_ids": [] — accepted, delivered nowhere (Outpost never validates tenant existence)
  3. {"status":422,"message":"validation error","data":["topic is invalid"]}
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 20 

Did all three negative cases match the expected results (401, empty destination_ids, 422)?

❯ 1. Yes
     All three negative cases behaved as documented — move on to Step 21 (optional teardown).
  2. No
     One or more differed from expectations — let's pause and look.






● User answered Claude's questions:
  ⎿  · Did all three negative cases match the expected results (401, empty destination_ids, 422)? → Yes

● All 20 feature steps confirmed. Last one is optional cleanup.

  Step 21 of 21 — Teardown (optional)

  What it does: removes only the throwaway auto-provisioning tenant from Steps 4–7 (so the auto-provisioning proof is repeatable next time), and optionally stops the whole stack.

  21a. Remove the throwaway tenant:
  curl -sS -X DELETE $OUTPOST_URL/api/v1/tenants/$NEW_PROGRAM_ID -H "Authorization: Bearer $API_KEY"

  21b. Full stack teardown (only if you're done for now):
  cd /home/agadili/rcx/rcx-outpost/examples/docker-compose
  docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml down
  docker stop rcx-webhook-receiver

  If you'd rather leave it running (e.g. about to demo this live to others), skip 21b entirely.
───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 ☐ Step 21 

Do you want to tear down the stack now, or leave it running?

❯ 1. Tore it down
     Stack stopped — walkthrough is fully complete.
  2. Leaving it running
     Keeping Outpost + receiver up for now — walkthrough is still fully complete.












