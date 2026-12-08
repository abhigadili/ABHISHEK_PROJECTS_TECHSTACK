docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}"


● Step 1 of ~19 — Confirm all three services are healthy

  What it proves: Outpost, AHR (real running server), and bp-middleware (real mvn spring-boot:run) are all genuinely up before we start.

# curl http://localhost:3333/api/v1/healthz   → {"status":"healthy",...}
#  curl http://localhost:9091/actuator/health  → {"status":"UP"}
#  curl http://localhost:9043/actuator/health  → {"status":"UP", mongo:"UP", ssl:"UP",...}


● Step 2 of 19 — Reset the demo tenant to a genuine clean slate

  What it proves: Outpost has never seen this program, and AHR's in-memory "already provisioned" cache is cleared too (this is what tripped us up last time — AHR remembers per-tenant across requests, so a Docker restart is needed after deleting the tenant on Outpost's side, not just the delete itself).

#  curl -sS -X DELETE http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026" -o /dev/null -w "cleanup status: %{http_code}\n"
  
#  docker restart ahr-live-demo
  
  Wait ~15-20 seconds for AHR to come back up, then:
  
#  curl -sS http://admin:admin@localhost:9091/actuator/health; echo
  
#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0 -H "Authorization: Bearer rcx-local-dev-api-key-2026"; echo

  Expect: AHR health shows {"status":"UP"} again, and the tenant check shows {"status":404,"message":"tenant not found"}.



● Step 3 of 19 — Get your auth token

#  source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
  
  Expect: AHR_DEMO_TOKEN refreshed (valid ~1 hour from now). Keep this same terminal open for every following step — the token needs to stay exported.



● Step 4 of 19 — CREATE (headline auto-provisioning step)

  What it proves: the real createActivity handler saves to Mongo, then auto-registers the Outpost tenant + create-activity-hook destination for the first time, then publishes activity.created.

#  source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
  
#  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST http://localhost:9091/api/v1/activities \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
    -d '{"memberId":"6fb2a1c39d4f2b0018e4a207","programId":"6fb2a1c39d4f2b0018e4a6a0","type":"accrual","value":50,"currencyCode":"USD"}'
  
  Expect: HTTP_STATUS:201 and {"status": "success", "activityId": "<hex id>"}.

  ⚠️  Save that activityId — you'll reuse it for Update, then Delete, later.
  
#  export UPDATE_ACTIVITY_ID="<hex id>" # which is "activityId"



● Step 5 of 19 — Open the Customer Portal, keep it open for the rest of the walkthrough

#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/portal -H "Authorization: Bearer rcx-local-dev-api-key-2026"
  
  Open this url in your browser:  Expect: the tenant dashboard, showing 1 destination (create-activity-hook) and 1 delivered event from Step 4. From here, every remaining Update/Delete/Retry/etc. step should show up live in this same browser  tab — refresh it as we go.




● Step 6 of 19 — Independently verify the destination via Outpost's own API

#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026"
  
  Expect: one destination object, "topics": ["activity.created"], "config":{"url":"http://172.21.0.1:9043/api/v1/hooks/create-activity-hook"}, with a generated id and a credentials.secret starting whsec_....

  Note: this secret is freshly generated each time — different from any secret we used earlier today. We'll need to sync it into bp-middleware before the signature-verification step later.



● Step 7 of 19 (corrected) — Run bp-middleware yourself, in your own terminal

  Open a new terminal tab (keep it open for the rest of the walkthrough — this is where you'll watch every hook hit live):
  
#  /home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh
  
  Expect: after ~10-50s (faster if already compiled once), you'll see:
  Tomcat started on port 9043 (http) with context path '/'
  Started RcxBpMiddlewareApplication in ... seconds
  This is now genuinely running in your terminal — no file paths, no background processes on my end. Every subsequent hook hit will scroll directly in this window.



Once bp-middleware start successfully in your own terminal


● Step 8 of 19 — UPDATE (provisions the 2nd destination)

  source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh
  
#  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$UPDATE_ACTIVITY_ID \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AHR_DEMO_TOKEN" \
    -d '{"status":"REDEEMED"}'
    
#  (Use the activityId you saved from Step 4 — mine is 6a5805aa20112247e4d74264, yours may differ if you're running these yourself.)

  Expect: HTTP_STATUS:200 and {"status": "success"}.

  Now check your run-bp-middleware.sh terminal — you should see a new line appear:
  Outpost hook hit: update-activity-hook | topic=activity.updated ... | body={...,"status":"REDEEMED"}




● Step 9 of 19 — Verify both destinations independently via Outpost's API

#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026"
  
  Expect: 2 destinations now — activity.created → .../create-activity-hook and activity.updated → .../update-activity-hook.

  Also refresh your open portal tab from Step 5 — it should now show both destinations and 2 delivered events.



● Step 10 of 19 — Break the update-activity-hook destination (retry setup)

#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
  
  Find the object where "topics": ["activity.updated"], copy its "id" value, then run (replace <paste-id-here>):
  
#  export UPDATE_DEST_ID=<paste-id-here>
  
#  curl -sS -X PATCH http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"config":{"url":"http://host-does-not-exist.invalid:9999/hook"}}'
  
  Expect: the update destination's config.url becomes http://host-does-not-exist.invalid:9999/hook. (On my end this already shows applied: id c52bed57-44fe-4de6-a5fd-922e4cfc4b6d.)



● Step 11 of 19 — Trigger a real update (will fail to deliver to the broken destination)

  Since your $AHR_DEMO_TOKEN is still valid in your own terminal, just run:
  
# curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$UPDATE_ACTIVITY_ID -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"status":"RETRY_DEMO"}'
  
  Expect: HTTP_STATUS:200 and {"status": "success"} — AHR itself succeeds; it doesn't know or care that the downstream webhook delivery is about to fail (publish is fire-and-forget).



● Step 12 of 19 — Real failure(s) confirmed via Outpost's delivery log

#  curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID/attempts?include[0]=event" -H "Authorization: Bearer rcx-local-dev-api-key-2026"
  
  Expect: entries with "status":"failed", "code":"network_error", "manual":false. Real result includes our Step 11 event:
  {
    "event_id": "19305264-18e9-4bb2-baf6-688d1b4fc6da",
    "topic": "activity.updated",
    "status": "failed",
    "code": "network_error",
    "attempt_number": 5,
    "manual": false
  }
  
  Notice Outpost is already automatically retrying it on its own (attempt_number is up to 5, all automatic) — that's genuine automatic retry, no manual intervention needed for this part.

  ⚠️  Save that event_id — you'll use it in the next step to force an immediate manual retry instead of waiting for the automatic schedule.
  
  
  
#  export EVENT_ID="19305264-18e9-4bb2-baf6-688d1b4fc6da"



● Step 13 of 19 — Fix the destination, force an immediate manual retry

  # if not done
#  export EVENT_ID=<your event_id from Step 12>

#  curl -sS -X PATCH http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d
  '{"config":{"url":"http://172.21.0.1:9043/api/v1/hooks/update-activity-hook"}}'

#  curl -sS -X POST http://localhost:3333/api/v1/retry -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d
  '{"event_id":"'"$EVENT_ID"'","destination_id":"'"$UPDATE_DEST_ID"'"}'
  
  Expect: first call shows config.url fixed back to .../update-activity-hook; second call returns {"success":true}.

  Check your bp-middleware terminal now — you should see the delayed update-activity-hook hit land, with the RETRY_DEMO status in the body.
  
  
  
  
● Step 14 of 19 — Confirm the manual retry succeeded

#  curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations/$UPDATE_DEST_ID/attempts" -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool
  
  Expect: the most recent entry shows "status":"success", "code":"200", "manual":true — proving the manual retry (not the automatic one) is what delivered it. Real result from this run:
  {"status":"success","code":"200","attempt_number":7,"manual":true}  



● Step 15 of 19 — Signature Verification: sync secrets first

#  curl -sS http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations -H "Authorization: Bearer rcx-local-dev-api-key-2026" | python3 -m json.tool

Stop the bp service for now.

● From "topics": ["activity.created"] and "activity.updated" above, copy each credentials.secret value. In your terminal, stop bp-middleware (Ctrl+C in that terminal), then export the secrets before restarting:

● Bash(echo 'export CREATE_ACTIVITY_HOOK_SECRET="whsec_f621b92471f43613d6528f428b8d5ccc6614b5c3bc0ff24544d4a8a9e2a2010a"'
      echo 'export UPDATE_ACTIVITY_HOOK_SECRET="whs…)
#  ⎿ export CREATE_ACTIVITY_HOOK_SECRET="whsec_f621b92471f43613d6528f428b8d5ccc6614b5c3bc0ff24544d4a8a9e2a2010a"
#     export UPDATE_ACTIVITY_HOOK_SECRET="whsec_17c31c623a22413b7cefa6bcc4fa647c32663956693048f53af6ad9577c4f495"

● Run those two export lines yourself, then restart bp-middleware:

#  /home/agadili/Documents/Hookdeck_15072026/run-bp-middleware.sh
  
  Expect: it restarts (fast if already built once) and comes back healthy.



● Step 16 of 19 — Trigger a real update, confirm signature verified OK

# source /home/agadili/Documents/Hookdeck_15072026/refresh-ahr-token.sh

#  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X PATCH http://localhost:9091/api/v1/activities/$UPDATE_ACTIVITY_ID -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" -d '{"status":"SIG_CHECK"}'
  
  Expect: HTTP_STATUS:200. Now check your bp-middleware terminal for a line like:
  Outpost hook update-activity-hook: signature verified OK (HMAC-SHA256 matches). eventId=...
  (Not the earlier "no destination secret configured" warning — that means the secret sync worked.)



● Step 17 of 19 — Fake or Tampered signature, sent directly to bp-middleware

#  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST http://localhost:9043/api/v1/hooks/update-activity-hook -H "Content-Type: application/json" -H "X-Acme-Topic: activity.updated" -H "X-Acme-Event-Id: tamper-check-1" -H "X-Acme-Signature: v0=0000000000000000000000000000000000000000000000000000000000000000" -d '{"activityId":"tamper-check","status":"HACKED"}'
  
  Expect: HTTP_STATUS:401 and {"reason":"signature_verification_failed","status":"rejected"}. Check your bp-middleware terminal — should show an [ERROR] line: SIGNATURE VERIFICATION FAILED - rejecting.

Check BP logs too and Then, after confirm, re-enable to 201 check as STEP 16




● Step 18 of 19 — Idempotency / Deduplication

  18a — first publish with an explicit id:
  
#  curl -sS http://localhost:3333/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"id":"demo-idem-walkthrough-001","tenant_id":"6fb2a1c39d4f2b0018e4a6a0","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}'
  
  Expect: {"id":"demo-idem-walkthrough-001","duplicate":false,...}

  18b — run the exact same call again:
  
#  curl -sS http://localhost:3333/api/v1/publish -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" -d '{"id":"demo-idem-walkthrough-001","tenant_id":"6fb2a1c39d4f2b0018e4a6a0","topic":"activity.updated","data":{"activityId":"idem-demo","status":"REDEEMED"}}'

  Expect: "duplicate":true this time — same id, recognized as one event, not delivered twice.




● Step 19 of 19 — DELETE (provisions the 3rd and final destination)

#  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X DELETE http://localhost:9091/api/v1/activities/$UPDATE_ACTIVITY_ID -H "Authorization: Bearer $AHR_DEMO_TOKEN"

  (Use your own saved activityId from Step 4.)

  Expect: HTTP_STATUS:200 and {"status": "success"}. Check your bp-middleware terminal for delete-activity-hook hit (no secret synced for it yet, so expect a "no destination secret configured" warning — that's
  fine, delivery itself still succeeds). Refresh your portal tab — it should now show all 3 destinations.




