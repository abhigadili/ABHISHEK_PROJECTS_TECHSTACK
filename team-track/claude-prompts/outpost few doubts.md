In some places, we are passing topics right, for example, while publish api call. so when to pass what topics? and moreover what are these topics? why we need them? where to store? what is the purpose?        

● Good question — "topic" shows up in two different kinds of API calls with two different meanings for what you pass. Let me break it down.

  What a topic actually is

  A topic is just a string label naming a category of event — e.g. activity.created, member.merged, redemption.recorded. Outpost uses it purely as a routing key: "does this destination care about this kind of
  event, yes or no." Outpost doesn't interpret the string semantically — it's an opaque label that both sides (publisher and subscriber) have to agree on in advance.

  The two places you pass topics — and what to pass in each

  ┌────────────────────────────────────┬───────────────────────────────────────────────────────────────────────────┬───────────────────────────────────────────────────────────────────────────────────────────┐
  │                Call                │                               What you pass                               │                                          Meaning                                          │
  ├────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
  │ POST /tenants/{id}/destinations    │ An array of topics, e.g.                                                  │ "This destination wants to receive any event published under any of these topics." A      │
  │ (registering a destination)        │ "topics":["activity.created","activity.updated","activity.removed"]       │ destination can subscribe to one topic, several, or (if TOPICS_ALLOW_WILDCARDS=true)      │
  │                                    │                                                                           │ ["*"] for everything.                                                                     │
  ├────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
  │ POST /api/v1/publish (publishing   │                                                                           │ "This one event that just happened belongs to this one category." Must exactly match one  │
  │ an event)                          │ A single topic string, e.g. "topic":"activity.created"                    │ of the destination's subscribed topics for that destination to receive it — and must be   │
  │                                    │                                                                           │ one of the strings in Outpost's configured TOPICS list, or you get 422 topic is invalid.  │
  └────────────────────────────────────┴───────────────────────────────────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────────────────────────────┘

  So: destinations subscribe to a set of topics; each published event declares exactly one topic. Outpost's matching logic is just "does this event's topic appear in this destination's topics array?" — if yes,
  deliver; if no, skip.

  Why we need topics at all

  Without topics, every published event for a tenant would go to every destination that tenant has — which breaks down the moment a tenant has more than one destination for different purposes. In Example 4, the
  tenant (a program) has destinations subscribed to activity.created/activity.updated/activity.removed — if a partner only cares about deletions, they'd subscribe only to activity.removed and never see
  creates/updates. Topics are the filter that makes that possible without RCX writing any per-partner filtering logic itself — Outpost does the matching.

  Where topics are stored — the two sides that must stay in sync

  1. Outpost's side — the master list. Topics only "exist" (are valid to publish or subscribe to) if they're in Outpost's own .env:
  env
  TOPICS="member.created,member.updated,activity.recorded,redemption.recorded,member.merged,activity.created,activity.updated,activity.removed"
  1. This is a closed allow-list by default — anything not listed here is rejected. Verify what's actually loaded with GET /api/v1/topics.
  2. RCX's side — the topic names the code uses. RCX doesn't store a list of topics anywhere — it stores the specific topic string each hook publishes to, as config fields in OutpostProperties.java:
  private String activityCreatedTopic = "activity.created";
  private String activityUpdatedTopic = "activity.updated";
  private String activityRemovedTopic = "activity.removed";
  2. bound from application.yml/OUTPOST_ACTIVITY_*_TOPIC env vars.

  The catch: these two lists aren't automatically kept in sync — they're maintained by hand in two different places. If someone adds a new hook to RCX's code that publishes activity.expired, but forgets to add
  activity.expired to Outpost's TOPICS env var (and recreate the api container), every publish call for that new topic will fail with 422, even though the RCX code and the destination subscription are both
  correct. This exact gotcha is why every example's setup sequence adds the new topic to .env before running any live test.

  Naming convention (not enforced, just a convention used throughout)

  All topics across the four examples follow resource.action dot-notation: member.created, member.updated, member.merged, activity.created, activity.updated, activity.removed, redemption.recorded. This is a
  taxonomy RCX chose for readability — Outpost has no opinion on the string format itself, only on whether it's in the allow-list.

  Let me know if you'd like this turned into a standalone md/PDF reference, similar to the earlier docs.
  
  
  
  
  
  
  
  
  
❯ Are we passing these topics in any of the apis related to RCX not the Outpost? How does we differentiate these topics? like we need to pass this topic when this api and so on                                   

● No — and this is worth being precise about, because it's a common point of confusion. The Outpost "topic" concept never appears as an input on any of RCX's own APIs. It's entirely internal, decided server-side
  by RCX's code, and only surfaces once — when RCX's code calls Outpost's /api/v1/publish.

  The two sides, and where "topic" actually lives

  ┌─────────────────┬─────────────────────────────────────────────────────────────────────────────────────────────────┬────────────────────────────────────────────────────────────────────────────────────────┐
  │                 │                                 External caller → RCX's own API                                 │                               RCX's code → Outpost's API                               │
  ├─────────────────┼─────────────────────────────────────────────────────────────────────────────────────────────────┼────────────────────────────────────────────────────────────────────────────────────────┤
  │ Who supplies    │ Nobody — no RCX endpoint has a topic field anywhere in its request body                         │ RCX's own hook code, automatically                                                     │
  │ the topic?      │                                                                                                 │                                                                                        │
  ├─────────────────┼─────────────────────────────────────────────────────────────────────────────────────────────────┼────────────────────────────────────────────────────────────────────────────────────────┤
  │ Example         │ POST /api/v1/activities body: {"memberId":..., "programId":..., "type":..., "value":...,        │ POST /api/v1/publish body: {"tenant_id":..., "topic":"activity.created", "data":{...}} │
  │                 │ "currencyCode":..., "status":...} — no topic field exists in ActivityCreateRequest at all       │  — topic appears here, added by RCX's code, not the original caller                    │
  └─────────────────┴─────────────────────────────────────────────────────────────────────────────────────────────────┴────────────────────────────────────────────────────────────────────────────────────────┘

  So the answer to "are we passing topics on RCX's APIs" is no — a caller hitting rcx-activity-history-rest's endpoints never types a topic anywhere. RCX's code decides the topic entirely on its own, based on
  which endpoint ran, then tacks it onto the internal call to Outpost that the original caller never sees.

  How RCX's code differentiates which topic to use, per endpoint

  This mapping is hardcoded (via config lookups, not a caller-supplied value) at the one hook point in each example's code. Four different differentiation strategies were actually used, depending on how much
  variety that particular endpoint sees:

  ┌───────────────────────────────────────────────┬───────────────────────────────────────────────────────────────────────────────────┬───────────────────────────────────────────────────────────────────────┐
  │              Example / Endpoint               │                             How the topic is decided                              │                          Differentiator used                          │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 4 — POST /api/v1/activities           │ outpostProperties.getActivityCreatedTopic() → "activity.created"                  │ Which HTTP verb/method ran — the createActivity() method always       │
  │                                               │                                                                                   │ hardcodes this call                                                   │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 4 — PATCH /api/v1/activities/{id}     │ outpostProperties.getActivityUpdatedTopic() → "activity.updated"                  │ Same — updateActivity() always uses this one                          │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 4 — DELETE /api/v1/activities/{id}    │ outpostProperties.getActivityRemovedTopic() → "activity.removed"                  │ Same — deleteActivity() always uses this one                          │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 3 — POST                              │ Fixed to "member.merged"                                                          │ None needed — this endpoint only ever represents one kind of event    │
  │ /activities/{survivor}/merge/{victim}         │                                                                                   │                                                                       │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 2 — RedemptionHandler (Kafka          │ Fixed to "redemption.recorded"                                                    │ None needed — same reasoning                                          │
  │ listener, not a REST call)                    │                                                                                   │                                                                       │
  ├───────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────────┤
  │ Example 1 — OplogReader/KafkaPublisher        │ Looked up from a topic map: ns (which Mongo collection changed) + op (i=insert vs │ Which collection + which operation type — the only example where the  │
  │ (watches every Mongo write)                   │  u=update) → e.g. ns=member & op=i → "member.created", ns=member & op=u →         │ topic genuinely varies based on inspecting the event itself, because  │
  │                                               │ "member.updated"                                                                  │ this one hook watches everything, not one specific action             │
  └───────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────────┘

  The pattern in one sentence: when an endpoint/handler only ever represents one specific business action (merge, redemption, a single CRUD verb), the topic is just a fixed constant read from config. Only
  Example 1 needed real branching logic to pick a topic, because it's the one hook that sits in front of any database write rather than one specific action — everywhere else, "which method/endpoint executed"
  already is the differentiator, so no runtime decision logic was even necessary.

  Where the topic does eventually reach an outside party

  The one place a "topic" is externally visible again is in the delivered webhook itself — Outpost stamps X-Acme-Topic: activity.created (etc.) as a header when it delivers to a destination. That's the
  receiver/partner seeing it, not the original RCX API caller — still consistent with "never an RCX API input," just an RCX-to-Outpost-to-partner output.

