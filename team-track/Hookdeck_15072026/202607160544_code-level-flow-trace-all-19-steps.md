# Code-Level Flow Trace — All 19 Walkthrough Steps

This traces exactly which file calls which file, at which line, for every one of the 19 steps in the interactive walkthrough. The **Create Activity** flow (Step 4) is covered in the most detail as the flagship example, per request — Update and Delete follow the identical path with only the differences called out.

## The complete file inventory for this feature

Only these files were touched to build the whole thing:

**`rcx-activity-history-rest` (AHR):**
| File | Role |
|---|---|
| `src/main/java/com/rcx/activity/rest/endpoint/RcxActivityRestEndpoint.java` | REST controller — Create/Update/Delete handlers + the Outpost-forwarding hook |
| `src/main/java/com/rcx/activity/rest/properties/OutpostProperties.java` | Config: base URL, API key, topic names, per-hook destination URLs |
| `src/main/java/com/rcx/activity/rest/outpost/OutpostTenantProvisioningService.java` | Talks to Outpost's admin API: create tenant, list/register destinations |
| `src/main/java/com/rcx/activity/rest/outpost/OutpostPublisherService.java` | Talks to Outpost's publish API: fire the actual event |
| `src/main/resources/application.yml` | Externalizes the 3 hook URLs as real Spring config |

**`rcx-bp-middleware`:**
| File | Role |
|---|---|
| `src/main/java/com/rcx/bp/middleware/web/OutpostHooksController.java` | The 3 REST receivers Outpost delivers to, plus HMAC signature verification |
| `src/main/java/com/rcx/bp/middleware/web/OutpostHookSecretsProperties.java` | Config: the 3 destination secrets used to verify signatures |
| `src/main/resources/application.yml` | Externalizes the 3 secrets as real Spring config |

**Outpost itself** (`hookdeck/outpost`, a separate open-source service, not code we wrote) is treated as a black box below — I describe what it does based on its documented API behavior, not by tracing its Go source.

---

## Step 4 (flagship trace) — What happens, file to file, when `createActivity` is hit

### Hop 1: HTTP arrives, Spring MVC dispatches it

```
POST /api/v1/activities
Authorization: Bearer <AHR_DEMO_TOKEN>
Content-Type: application/json
{"memberId":"...","programId":"6fb2a1c39d4f2b0018e4a6a0","type":"accrual","value":50,"currencyCode":"USD"}
```
Before this reaches our controller at all, Spring Security's filter chain (`RestJwtSecurityConfig`, not part of this feature) validates the JWT. Assuming it passes, Spring MVC's `DispatcherServlet` matches the `@PostMapping` and invokes:

**`RcxActivityRestEndpoint.java:202-236`** — `createActivity(ActivityCreateRequest)`

```java
memberMergeUtil.validatePathVariables(...)                    // line 209 — just format validation, no I/O
Activity activity = Activity.builder()...build();             // line 212-221 — build the domain object in memory
Activity savedActivity = activityHistoryRepository.save(activity); // line 223 — MONGO WRITE happens here
forwardActivityMutationToOutpostIfConfigured(
    outpostProperties.getActivityCreatedTopic(), savedActivity, true); // line 225 — everything below starts here
```
At this exact point (line 225), the Activity already exists in Mongo with a real `_id`. Everything from here on is the Outpost integration — if it all failed, the Activity would still be saved (this call is inside the same try block, so a failure here *would* actually surface as a 500 to the caller, since there's no separate catch around just this call — worth knowing).

### Hop 2: The forwarding hook decides where to send it

**`RcxActivityRestEndpoint.java:317-339`** — `forwardActivityMutationToOutpostIfConfigured(topic, activity, eligibleForRetry)`

```java
if (!outpostProperties.isEnabled()) { return; }               // line 319 — kill switch, off by default everywhere
String tenantId = activity.getProgram().toHexString();         // line 322 — the "6fb2a1c39d4f2b0018e4a6a0" becomes the Outpost tenant id

outpostTenantProvisioningService.ensureProvisioned(tenantId,
    outpostProperties.getDefaultDestinationType(),              // "webhook"
    topic,                                                       // "activity.created"
    hookUrlForTopic(topic));                                     // resolves to the create-hook URL — see Hop 3
```

### Hop 3: Which URL? — the per-topic switch

**`RcxActivityRestEndpoint.java:341-352`** — `hookUrlForTopic(String topic)`

```java
if (topic.equals(outpostProperties.getActivityCreatedTopic())) { // "activity.created" == "activity.created" → true
  return outpostProperties.getCreateActivityHookUrl();           // reads from OutpostProperties.java:35
}
```
**`OutpostProperties.java:35`**:
```java
private String createActivityHookUrl = "http://172.21.0.1:9043/api/v1/hooks/create-activity-hook";
```
This value itself is bound from **`application.yml`**:
```yaml
create-activity-hook-url: ${CREATE_ACTIVITY_HOOK_URL:http://172.21.0.1:9043/api/v1/hooks/create-activity-hook}
```
So control has now moved from the controller → its own private helper → a `@ConfigurationProperties` bean → back with a concrete URL string. No I/O yet — still all in-process, still inside the original HTTP request thread.

### Hop 4: Provisioning — does the destination already exist?

Control jumps to a different class: **`OutpostTenantProvisioningService.java:71-104`** — `ensureProvisioned(tenantId, destinationType, topic, url)`

```java
String cacheKey = tenantId + "|" + topic;                       // line 72 — "6fb2a1c39d4f2b0018e4a6a0|activity.created"
if (provisionedTenantTopics.contains(cacheKey)) { return; }      // line 73 — in-memory Set<String>, JVM-lifetime only
```
First time ever for this tenant+topic, so it's a cache miss. It proceeds to make **real blocking HTTP calls** (this is synchronous — the original `createActivity` request thread is paused here waiting on network I/O):

```java
ensureTenant(tenantId);                                          // line 77 → jumps to line 131 below
```
**`OutpostTenantProvisioningService.java:131-151`** — `ensureTenant`:
```java
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create(properties.getBaseUrl() + "/api/v1/tenants/" + tenantId))
    .PUT(HttpRequest.BodyPublishers.noBody())                    // line 137
    .build();
httpClient.send(request, ...)                                    // line 140 — REAL NETWORK CALL to Outpost
```
This is a genuine `PUT http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0` — Outpost creates the tenant record if it doesn't exist (idempotent upsert).

Back in `ensureProvisioned`, next:
```java
JsonNode existingDestinations = listDestinations(tenantId);      // line 80 → jumps to line 106
```
**`OutpostTenantProvisioningService.java:106-129`** — `listDestinations`: another real HTTP call, `GET .../tenants/{id}/destinations`. First time, Outpost returns `404` (handled at line 117-119 by returning an empty array, not throwing).

```java
if (!alreadyRegistered) {                                        // line 92 — true, nothing found
  registerDestination(tenantId, destinationType, List.of(topic), url); // line 93 → jumps to line 153
}
```
**`OutpostTenantProvisioningService.java:153-187`** — `registerDestination`:
```java
Map<String, Object> config = ...; config.put("url", url);        // line 156-157
Map<String, Object> body = ...;                                  // type="webhook", topics=["activity.created"], config
HttpRequest request = ... .POST(...).build();                    // line 166-172
HttpResponse<String> response = httpClient.send(request, ...);   // line 174 — REAL NETWORK CALL, POST .../destinations
```
This is the actual `POST http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a6a0/destinations` with body `{"type":"webhook","topics":["activity.created"],"config":{"url":"http://172.21.0.1:9043/api/v1/hooks/create-activity-hook"}}`. **This is the exact HTTP call that makes the destination show up in the portal and in `GET /destinations`.** Outpost's response includes a freshly-generated `id` and `credentials.secret` (the `whsec_...` value) — this response is parsed (line 182) and returned up the call stack, but note: **AHR discards it** — it's never logged, stored, or exposed anywhere in AHR. That's exactly why Step 15 requires manually querying Outpost's own API to retrieve the secret — AHR never persists it.

```java
provisionedTenantTopics.add(cacheKey);                            // line 99 — cache the success so next Create for this tenant skips all of Hop 4
```

### Hop 5: Publish the actual event

Back in **`RcxActivityRestEndpoint.java:330-338`**, still inside `forwardActivityMutationToOutpostIfConfigured`:
```java
Map<String, Object> data = new HashMap<>();
data.put("activityId", activity.get_id().toHexString());          // line 331
data.put("memberId", ...); data.put("type", ...); data.put("status", ...);
data.put("value", ...); data.put("currencyCode", ...);            // lines 332-336

outpostPublisherService.publish(tenantId, topic, data, eligibleForRetry); // line 338 → jumps to OutpostPublisherService.java
```
Control moves to the **third and final AHR class**: **`OutpostPublisherService.publish(tenantId, topic, data, true)`**:
```java
Map<String, Object> body = new LinkedHashMap<>();
body.put("tenant_id", tenantId);
body.put("topic", topic);                                         // "activity.created"
body.put("eligible_for_retry", eligibleForRetry);                  // true — this is where Step 4/12's flag comes from
body.put("data", data);
...
CompletableFuture<HttpResponse<String>> future =
    httpClient.sendAsync(request, ...);                            // ASYNC — does NOT block the HTTP response to the client
```
This is `POST http://localhost:3333/api/v1/publish` — the real event publish. Crucially this is **async** (`sendAsync`, not `send`) — unlike Hop 4's provisioning calls, the original `createActivity` HTTP response returns to the caller (`{"status":"success","activityId":"..."}`, `201`) **without waiting** for this publish call to complete or for any downstream delivery. That's the "fire-and-forget" behavior mentioned throughout the walkthrough.

### Hop 6: Outpost itself (not our code) — routing and delivery

From here, control leaves our codebase entirely. Based on Outpost's documented behavior: it receives the publish, looks up which destinations are subscribed to `activity.created` for this tenant (finds the one destination Hop 4 just registered), computes an HMAC-SHA256 signature over the raw JSON body using that destination's `whsec_...` secret, and issues its own outbound `POST` to the destination's configured URL with headers `X-Acme-Topic`, `X-Acme-Event-Id`, `X-Acme-Timestamp`, `X-Acme-Signature`.

### Hop 7: bp-middleware receives it

Outpost's delivery lands as a real inbound HTTP request at bp-middleware's Tomcat: `POST http://172.21.0.1:9043/api/v1/hooks/create-activity-hook`. Spring MVC dispatches to:

**`OutpostHooksController.java:39-43`** — `createActivityHook(request, body)`:
```java
return handleHook("create-activity-hook", hookSecrets.getCreateActivitySecret(), request, body); // line 42
```
**`OutpostHooksController.java:57-91`** — `handleHook`:
```java
String topic = request.getHeader("X-Acme-Topic");                 // line 59 — "activity.created"
String signature = request.getHeader("X-Acme-Signature");         // line 61 — "v0=..."
log.info("Outpost hook hit: ...");                                 // line 64 — THIS is the console line you see in Terminal B

if (secret == null || secret.isBlank()) {                          // line 67
  log.warn("... skipping signature verification");                // line 68 — the common case before Step 15's sync
} else {
  boolean valid = verifySignature(secret, body, signature);        // line 71 → jumps to line 98
  if (!valid) { ... return 401 ... }                                // lines 72-80
  log.info("... signature verified OK ...");                       // line 81
}
```
**`OutpostHooksController.java:98-112`** — `verifySignature`:
```java
Mac mac = Mac.getInstance("HmacSHA256");
mac.init(new SecretKeySpec(secret.getBytes(UTF_8), "HmacSHA256")); // key = the configured whsec_... secret, verbatim
byte[] digest = mac.doFinal(body.getBytes(UTF_8));                 // HMAC over the exact raw request body
String expected = "v0=" + HexFormat.of().formatHex(digest);
return expected.equals(receivedSignature);                        // byte-for-byte string comparison
```
If this matches, `handleHook` falls through to build the ack response (lines 85-90) and returns `200`. This is the very last hop — the request that started at AHR's `POST /api/v1/activities` has now genuinely completed its round trip through 2 separate Spring Boot applications and 1 third-party service.

---

## Update (Step 8) and Delete (Step 19) — identical path, 3 differences

Both go through the exact same 7 hops above. The only differences:

| | Controller entry | Topic passed | `hookUrlForTopic` resolves to | `eligibleForRetry` |
|---|---|---|---|---|
| **Update** | `RcxActivityRestEndpoint.java:238-271` `updateActivity()` | `outpostProperties.getActivityUpdatedTopic()` (line 262) | `getUpdateActivityHookUrl()` (`OutpostProperties.java:36`) | `true` |
| **Delete** | `RcxActivityRestEndpoint.java:273-298` `deleteActivity()` | `outpostProperties.getActivityRemovedTopic()` (line 289) | `getDeleteActivityHookUrl()` (`OutpostProperties.java:37`) | `false` |

Delete's `eligibleForRetry=false` (line 290, with the comment "fire-and-forget, not retried: nothing downstream needs to eventually receive a removal notice for an activity that's already gone from RCX") is the one real business-logic difference — it changes the `eligible_for_retry` boolean inside `OutpostPublisherService.publish`'s body map (Hop 5), which Outpost's own retry engine reads to decide whether to keep retrying a failed delivery.

Each operation independently runs its own Hop 4 (`ensureProvisioned`) the first time it's called for a tenant — that's why the cache key is `tenantId + "|" + topic` (`OutpostTenantProvisioningService.java:72`) and not just `tenantId`: Create's first call provisions the create-hook destination; Update's first call independently provisions the update-hook destination; Delete's first call provisions the delete-hook destination. Three destinations, three separate `registerDestination` calls, three separate secrets.

---

## The other 16 steps, traced

**Step 1 — Health checks.** No custom code. `/actuator/health` is Spring Boot's built-in Actuator (its `mongo` and `ssl` health indicators come from auto-configuration, not anything we wrote). `/api/v1/healthz` is Outpost's own endpoint.

**Step 2 — Reset tenant + restart AHR.** The `DELETE /tenants/{id}` call is Outpost's own API (no AHR code involved). The restart matters because of `OutpostTenantProvisioningService.java:53`:
```java
private final Set<String> provisionedTenantTopics = ConcurrentHashMap.newKeySet();
```
This is plain JVM heap memory — deleting the tenant on Outpost's side does nothing to this Set. Without a restart, the next Create's `ensureProvisioned` call (Hop 4) sees a cache hit at line 73 and returns immediately, **skipping** `ensureTenant`/`registerDestination` entirely — so the event gets published (Hop 5) to a tenant Outpost no longer knows about, silently accepted and delivered nowhere. A container restart clears this Set (`new ConcurrentHashMap.newKeySet()` re-runs at construction), forcing Hop 4 to actually re-run.

**Step 3 — Get the auth token.** Not part of this feature's code — `gen_token.py` reverse-engineers AHR's existing, unrelated JWT scheme (`TokenService.java` / `TokenDecryptor.java` in the separate `rcx-api-security-common` library): AES/CBC-encrypt a JSON subject claim, then HMAC-SHA256-sign the whole JWT. See the earlier session's token doc for that trace — it doesn't touch any file listed in the inventory above.

**Step 5 — Open the portal.** `GET /tenants/{id}/portal` is entirely Outpost's own endpoint. No AHR or bp-middleware code runs.

**Step 6 — Verify destination via API.** `GET /tenants/{id}/destinations` — Outpost's own API, the same data `registerDestination` (Hop 4) wrote.

**Step 7 — Confirm delivery in bp-middleware's log.** This is literally Hop 7's `log.info` at `OutpostHooksController.java:64` — nothing new, just observing it.

**Step 9 — Verify both destinations.** Same Outpost API as Step 6, called again after Update's independent Hop 4 run.

**Step 10 — Break the destination.** `PATCH /tenants/{id}/destinations/{id}` with a bad URL — Outpost's own API. No AHR/bp-middleware code involved; this only changes what Outpost calls at delivery time (Hop 6), not anything in our code.

**Step 11 — Trigger the failing update.** Identical code path to the Update row in the table above — `RcxActivityRestEndpoint.java:238-271` all the way through Hop 5. Hop 4's `ensureProvisioned` is a fast no-op this time (cache hit from Step 8). Hop 6 is where it actually fails now — Outpost tries to reach the broken URL and can't.

**Step 12 — Confirm the failure via `/attempts`.** Outpost's own delivery-tracking API — not our code. The `eligible_for_retry: true` visible in that response is the exact value `OutpostPublisherService.publish`'s `body.put("eligible_for_retry", eligibleForRetry)` (Hop 5) sent — this is the one place our code's output is directly visible in Outpost's own tracking data.

**Step 13 — Fix + manual retry.** The `PATCH .../destinations/{id}` (fix) and `POST /api/v1/retry` (force retry) are both Outpost's own API. When Outpost retries, it repeats Hop 6 and Hop 7 exactly as before — same bp-middleware controller, same `verifySignature` call, just triggered by Outpost's retry engine instead of a fresh AHR publish.

**Step 14 — Confirm retry succeeded.** Same `/attempts` API as Step 12.

**Step 15 — Sync secrets.** The `GET /destinations` call retrieves the `credentials.secret` value that Hop 4's `registerDestination` (`OutpostTenantProvisioningService.java:174-182`) received from Outpost and discarded. Exporting `CREATE_ACTIVITY_HOOK_SECRET`/`UPDATE_ACTIVITY_HOOK_SECRET` and restarting bp-middleware feeds those values into `OutpostHookSecretsProperties.java`:
```java
private String createActivitySecret = "";   // bound from ${CREATE_ACTIVITY_HOOK_SECRET:} in application.yml
private String updateActivitySecret = "";
private String deleteActivitySecret = "";
```
which is exactly the `secret` parameter `handleHook` (Hop 7) receives via `hookSecrets.getCreateActivitySecret()` (`OutpostHooksController.java:42`).

**Step 16 — Valid signature accepted.** Exactly Hop 7's `verifySignature` returning `true` — no new code, just the first time the secret actually matches because of Step 15.

**Step 17 — Tampered signature rejected.** This curl goes straight to `localhost:9043`, skipping Hops 1-6 entirely — it's a direct, hand-crafted call to `OutpostHooksController.java:45-49` (`updateActivityHook`) with a garbage `X-Acme-Signature` value. `verifySignature` (line 98) computes the real HMAC of the (fake) body, compares to the garbage header at line 107, gets `false`, and `handleHook` returns `401` at line 79. This is the only step in the whole walkthrough where bp-middleware's code runs without Outpost or AHR being involved at all.

**Step 18 — Idempotency.** `POST /api/v1/publish` called directly with an explicit `id` field — Outpost's own dedup logic (not our code). Worth noting again: `OutpostPublisherService.java`'s `publish` method never sets an `id` field on the body it builds — so AHR's own Create/Update/Delete calls never get this protection today; this step proves the capability exists in Outpost, not that AHR uses it.

---

## One-paragraph mental model

Every Activity mutation is one HTTP request that fans out through exactly three AHR classes in a straight line — `RcxActivityRestEndpoint` (decides *what* topic and *which* URL) → `OutpostTenantProvisioningService` (makes sure Outpost *knows about* that URL, synchronously, only ever once per tenant+topic) → `OutpostPublisherService` (fires the event, asynchronously, every single time) — then Outpost (a separate system) takes over entirely for routing, signing, and delivering, landing as a plain authenticated-by-signature HTTP POST at one of three stateless controller methods in bp-middleware's `OutpostHooksController`.
