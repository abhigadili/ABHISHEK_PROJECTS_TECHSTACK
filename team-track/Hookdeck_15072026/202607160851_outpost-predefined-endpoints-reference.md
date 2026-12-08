# Outpost's Predefined API Endpoints — Full Reference

This is the complete, exact list of every REST endpoint Outpost itself exposes, extracted directly from its own OpenAPI spec at `/home/agadili/rcx/rcx-outpost/docs/apis/openapi.yaml` — not a summary, the real thing (30 endpoints total). Base URL in this environment: `http://localhost:3333/api/v1`.

These are **predefined by Outpost** — nothing here is code we wrote. Compare against `create-activity-hook`/`update-activity-hook`/`delete-activity-hook`, which are the opposite: custom endpoints *we* built in bp-middleware that Outpost calls *into*.

## Authentication, first

Every endpoint below defaults to accepting **either** of these (`Authorization: Bearer <token>`), unless a row explicitly says otherwise:

| Scheme | What it is | Example from this session |
|---|---|---|
| **AdminApiKey** | A single static bearer token, configured via the `API_KEY` env var on the Outpost server itself | `Bearer rcx-local-dev-api-key-2026` — what every one of our curl commands has used |
| **TenantJwt** | A per-tenant JWT, HS256-signed, valid 24 hours, claims `iss:"outpost"`, `sub:<tenant_id>`, `iat`, `exp` | The token embedded in the portal `redirect_url` we generated — decode it and you'll see exactly this shape |

A few endpoints (marked below) require **AdminApiKey specifically** — a tenant's own JWT isn't enough for those.

---

## Health & Config

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/healthz` | Health Check | Reports the status of all workers (http-server, retrymq-consumer, etc.) | public, no auth |
| GET | `/config` | Get Managed Configuration | Returns managed Outpost configuration values | default |
| PATCH | `/config` | Update Managed Configuration | Updates config values; setting a value to `null` reverts it to Outpost's default | default |

## Tenants

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/tenants` | List Tenants | Cursor-paginated list of all tenants | default |
| PUT | `/tenants/{tenant_id}` | Create or Update Tenant | **Idempotent** upsert — creates the tenant if new, no-ops if it already exists. Required before any destination can be attached. This is what `OutpostTenantProvisioningService.ensureTenant()` calls. | default |
| GET | `/tenants/{tenant_id}` | Get Tenant | Fetch one tenant's details (`destinations_count`, `topics`, timestamps) — what we used repeatedly to prove the "before" 404 state | default |
| DELETE | `/tenants/{tenant_id}` | Delete Tenant | Deletes the tenant **and all its destinations** in one call — what we used to reset for a clean demo run | default |

## Portal & Tenant Auth

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/tenants/{tenant_id}/portal` | Get Portal Redirect URL | Returns a URL containing a fresh TenantJwt, for handing a customer a self-service dashboard link | **AdminApiKey only** |
| GET | `/tenants/{tenant_id}/token` | Get Tenant JWT Token | Returns a raw TenantJwt for that tenant, for making authenticated calls from a browser/frontend on the tenant's behalf | **AdminApiKey only** |

## Destinations

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/tenants/{tenant_id}/destinations` | List Destinations | All destinations for a tenant — **not paginated** (returns everything at once) | default |
| POST | `/tenants/{tenant_id}/destinations` | Create Destination | Registers a new destination; request body shape depends on `type` (webhook needs `config.url`, SQS needs queue ARN, etc.). Response includes the generated `id` and `credentials.secret` — this is the one and only time the secret is returned. | default |
| GET | `/tenants/{tenant_id}/destinations/{destination_id}` | Get Destination | Fetch one destination's full details, including its secret | default |
| PATCH | `/tenants/{tenant_id}/destinations/{destination_id}` | Update Destination | Partial update (we used this to break/fix the URL for the retry demo). `type` itself can never be changed. | default |
| DELETE | `/tenants/{tenant_id}/destinations/{destination_id}` | Delete Destination | Removes a single destination | default |
| PUT | `/tenants/{tenant_id}/destinations/{destination_id}/enable` | Enable Destination | Re-activates a disabled destination | default |
| PUT | `/tenants/{tenant_id}/destinations/{destination_id}/disable` | Disable Destination | Pauses delivery to a destination without deleting its config/secret | default |

## Events

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/events` | List Events | List published events across a tenant | default |
| GET | `/events/{event_id}` | Get Event | Fetch one event's details (topic, data, `eligible_for_retry`, matched destinations) | default |

## Attempts (delivery logs)

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/attempts` | List Attempts | Paginated list of delivery attempts, tenant-wide | default |
| GET | `/attempts/{attempt_id}` | Get Attempt | One attempt's full detail | default |
| GET | `/tenants/{tenant_id}/destinations/{destination_id}/attempts` | List Destination Attempts | Attempts scoped to one destination — what we used to prove retry failure/success | default |
| GET | `/tenants/{tenant_id}/destinations/{destination_id}/attempts/{attempt_id}` | Get Destination Attempt | One attempt, scoped to a specific destination | default |

## Publish & Retry — the two write-heavy endpoints we used most

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| POST | `/publish` | Publish Event | Publishes an event to a topic; Outpost matches it against every destination subscribed to that topic and queues delivery to each. Returns `202` with `{id, duplicate, destination_ids}`. Pass your own `id` for idempotency — same `id` twice → second call returns `duplicate:true` and is **not** redelivered (`409` if you re-POST a *different* body under the same `id`). | **AdminApiKey only** |
| POST | `/retry` | Retry Event Delivery | Forces an immediate redelivery attempt of a specific event to a specific destination, bypassing the automatic backoff schedule. The event must exist and the destination must be enabled and subscribed to that event's topic. With a TenantJwt, only that tenant's own events can be retried; AdminApiKey can retry across any tenant. | default |

## Destination Types & Topics (metadata/introspection)

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/destination-types` | List Destination Type Schemas | JSON-schema for every supported destination type's config shape (webhook, aws_sqs, aws_s3, kafka, etc.) — useful for building a dynamic "add destination" form | default |
| GET | `/destination-types/{type}` | Get Destination Type Schema | Same, for one specific type | default |
| GET | `/topics` | List Available Topics | The full list of topics this Outpost instance is configured with (the `TOPICS` env var) — this is where `activity.created`/`activity.updated`/`activity.removed` show up alongside `fastlink.*`, `member.*`, etc. | default |

## Metrics

| Method | Path | Summary | What it does | Auth |
|---|---|---|---|---|
| GET | `/metrics/events` | Get Event Metrics | Aggregated publish counts, with time-bucketing (`granularity` param) | default |
| GET | `/metrics/attempts` | Get Attempt Metrics | Aggregated delivery-attempt counts/success-rate, with time-bucketing | default |

---

## Quick tally

**30 endpoints total** across 8 groups: Health/Config (3), Tenants (4), Portal/Auth (2), Destinations (7), Events (2), Attempts (4), Publish/Retry (2), Destination Types/Topics (3), Metrics (2).

## What we've actually exercised this session, vs. what's still untouched

| Used | Not yet used |
|---|---|
| `PUT /tenants/{id}` (via `ensureTenant`) | `GET /tenants` (list-all) |
| `GET /tenants/{id}` | `PATCH /config`, `GET /config` |
| `DELETE /tenants/{id}` | `GET /events`, `GET /events/{id}` |
| `GET /tenants/{id}/destinations` | `GET /attempts` (tenant-wide, non-destination-scoped) |
| `POST /tenants/{id}/destinations` (via `registerDestination`) | `GET /attempts/{id}` |
| `GET /tenants/{id}/destinations/{id}` | `PUT .../enable`, `PUT .../disable` (demoed only in yesterday's earlier session, not this one) |
| `PATCH /tenants/{id}/destinations/{id}` | `DELETE /tenants/{id}/destinations/{id}` |
| `GET /tenants/{id}/destinations/{id}/attempts` | `GET /destination-types`, `GET /destination-types/{type}` |
| `POST /publish` | `GET /metrics/events`, `GET /metrics/attempts` |
| `POST /retry` | |
| `GET /tenants/{id}/portal` | |
| `GET /healthz` | |
| `GET /topics` (implicitly, via the AHR/bp-middleware `TOPICS` env var setup) | |
