# RCX Misc Services — FeedX, UI, NiFi, Verdaccio, Cube.js, Audience Builder UI, Event Sourcing (Part 3 of 5)

**Scope of this part:** `fx-metadata`, `fx-ui`, `ui`, and the commented-out `doc`, `nifi`/`registry`, `verdaccio`, `cubejs`, `abui`, `es`/`esa` blocks in `docker-compose-multi.yml`.

Grounded in direct reads of: `rcx-fx-metadata`, `rcx-fx-ui`, `rle-ui`, `rle-api` (`event-sourcing.js`/`event-sourcing-activity.js`, `lib/backend/README.md`), and the Dockerfiles/READMEs under `rcx-devops/docker/build/{fx-metadata,feedx-ui,ui,doc,nifi,nifi-registry,verdaccio,cubejs,audienceBUI}`. Where source wasn't locally checked out, that's called out explicitly rather than guessed.

---

## 1. `fx-metadata` — FeedX metadata/control-plane API

- **What it is:** The backend for **"FeedX" (FX)** — RCX's **partner data-integration subsystem**. It is a standalone Node.js app (`/home/agadili/rcx/rcx-fx-metadata`), built on the *same* in-house "rle" micro-framework skeleton as `rle-api` (own `lib/`, own `Procfile` + `process-runner.sh`, `node_modules/rle` symlinked to its own `lib/`) — it just has a much smaller, FeedX-specific domain model instead of the full loyalty engine.
- **What it stores/serves (its domain model):** `Partner`, `Integration` (an inbound/outbound feed job), `IntegrationTemplate`, `Connection` (SFTP or S3), `RunHistory`, `Job`, `Org`, `User`, `Enum`.
- **Crucially: fx-metadata does not move files itself.** It's the control-plane CRUD API; the actual file transfer/transform execution is delegated to **Apache NiFi** (see §5). Each `Integration` document corresponds to a NiFi *process group*.
- **How the FeedX ↔ NiFi handoff works:** fx-metadata reuses the exact same "stuff an event into the document's `events[]` array" convention documented in Part 1 for the core loyalty engine. Its own `lib/event-models/event.js` defines `PublishIntegrationEvent`, `UnpublishIntegrationEvent`, `RunOnceIntegrationEvent`. `lib/integration-adapter/nifi-integration.js` (`NifiIntegrationManagement`) implements the actual pause/resume/publish/unpublish/run-once logic against NiFi's REST API (via `lib/utils/nifi-client.js`, an axios client with **mutual-TLS**, defaulting to a real deployed instance `https://rcx-nifi.qa.rcx-dev7.lmvi.net/nifi-api`) — but the *direct*-call code paths are present and currently commented out in favor of the event-driven path, suggesting an in-progress migration toward "raise an event, let something oplog-driven trigger NiFi" rather than calling NiFi synchronously from the request handler.
- **Procfile mechanism:** confirmed identical in spirit to `rle-api` (see Part 1 §3), with one correction worth noting: for this service, **`START_FROM` (not `PROCFILE`) is what actually selects the process** — `process-runner.sh` greps the `Procfile` for `START_FROM`'s value, and `PROCFILE`'s value is only echoed for logging by `entry.sh`, not used for file selection here. Root `Procfile`: `api: node ./index.js`; compose sets `START_FROM: api`.
- **Port:** internal `3000`, mapped to host `3003`.
- **How to set it up:** `docker compose -f docker-compose-multi.yml up -d fx-metadata` (needs `rcx-mongo`). Standalone: `cd rcx-fx-metadata && npm install && START_FROM=api ./process-runner.sh` (or just `npm start` with no arg — process-runner.sh then picks the first non-empty Procfile line, which is `api:` anyway since it's the only one).
- **How to test:** `npm test` → `nyc mocha ./bin/test.js && jshint . && eslint .`; `npm run ci-test` (tape/tap output); `npm run ci-audit` (dependency audit).
- **Functional terms:** `NIFI_CERT_PATH`/`NIFI_PASSPHRASE` — the mTLS client cert fx-metadata presents to NiFi's secured API. `RCX_AUTO_INDEX` — auto-creates Mongo indexes on boot, same convention as `rle-api`/`crud`.

## 2. `fx-ui` — FeedX admin console (Angular)

- **What it is:** The Angular 16 front-end for fx-metadata, local repo `/home/agadili/rcx/rcx-fx-ui`. Screens map 1:1 onto the fx-metadata domain model: `partner/`, `integration/`, `templates/`, `connections/`, `run-history/`, plus a `dashboard/` (status cards, an integration-operations chart, succeeded/failed-integration widgets via `ngx-echarts`).
- **How it talks to the backend:** `config/index.js` — `FX_METADATA_URL` (compose sets it to `http://fx-metadata:3000`), `FX_ROLE_PATTERN: 'FX_,FX-'` (ACL role-name matching for who can access FeedX screens), file-size limits for template/integration uploads.
- **Extra features vs. a typical CRUD front-end:** it hosts its own Express server (`app.js`) rather than being served as static files — this server handles Okta OAuth (`/int-login`, `/callback`, `/refresh-token`), CSP via `helmet`, and i18n (English/Japanese builds via EJS-rendered `dist/en`/`dist/ja`).
- **Port:** internal `4200`, mapped to host `8084`.
- **How to run/build:** `ng serve` for local Angular dev; `npm run build` → `ng build --configuration production`; `npm start` → `node app.js` (production-style, Express-hosted).
- **How to test:** `npm test` → `ng test` (Karma/Jasmine) — this is stock Angular-CLI boilerplate, no FeedX-specific test documentation was found beyond that.

## 3. `ui` — the main RCX admin console

- **What it is:** RCX's main **loyalty-program admin console** — for managing programs, rules, members, tier/purse/reward policies, ACL, and analytics dashboards. Source repo (per `rcx-devops/docs/devops-overview.md`'s service table) is **`rle-ui`**, local checkout `/home/agadili/rcx/rle-ui`, cloned from `github.com/loyaltymethods/rle-ui`. Its own `CLAUDE.md` states plainly: "RLE-UI is the ReactorCX user interface component that provides a web-based UI for the RCX API (RLE API)."
- **Tech stack:** an older stack by design — Node/Express backend (`app.js`, handles OKTA OAuth + proxies API calls + `/app/status` healthcheck) serving an **AngularJS 1.x** (legacy Angular, not modern Angular) frontend, built via a **Gulp 4** concatenation pipeline (`start.js` → configs → api → directives → common → controllers → modals → pipes → `end.js`, producing one bundled `public/app/client/client.js`), with **Bower** managing frontend package deps. i18n supports English/Japanese via parallel `public-en/`/`public-ja/` trees.
- **What it talks to:** `REST_URL` → `crud` (the Processor/CRUD API), `AH_REST_COMPATIBILITY_URL` → `memberdata` (the legacy activity-history REST-compatibility shape).
- **Port:** internal (configurable, historically `3333`), mapped to host `80` in this compose profile.
- **How to run/build:** `npm install` triggers a `postinstall` chain: `bower install && gulp buildandlocalize && node buildscripts/inclLocaleScript.js && gulp compress`. Then `npm start` → `node ./app.js`. For live frontend dev: `gulp watch` auto-rebuilds `client.js` on change.
- **How to test:** `npm test` (istanbul + mocha + jshint, unit-level); `npm run test-ui` → `gulp test-ui && protractor ./spec/protractor-config.js` (Karma/Jasmine unit + Protractor e2e); `npm run test-ui-tap` for TAP-format e2e output.
- **Functional terms:** it fetches `RCXUI.read` from `/api/acl/permissions` before the Angular app even bootstraps — the whole UI is gated on an ACL permission check against `crud`, not just individual routes.

## 4. `doc` (commented out) — documentation site

- **What it is:** Per `rcx-devops/docker/build/doc/Dockerfile`, this clones `github.com/reactorcx/rcx-doc` (branch `develop`). **No local checkout exists under `/home/agadili/rcx`** — flagging as unverifiable beyond the Dockerfile.
- **Best-available inference:** the Dockerfile installs Python 3.6 + pip package `mkdocs-material-components`, and its `entry.sh` runs `nf start` (Foreman-style Procfile runner) inside `/home/rcx/rcx-doc` — strongly suggesting this is an **MkDocs (Material theme)** static documentation site for RCX, not a custom Node app.
- **Port:** internal `3000`, mapped to host `3090`. Also exposes SSH (2222) like other dev containers, for in-container debugging/live-edit.

## 5. `nifi` and `registry` (commented out) — Apache NiFi + NiFi Registry

- **What NiFi generally is:** an open-source, browser-based ETL/dataflow automation tool. You build "flows" from processors (source/transform/sink) wired into process groups, with built-in back-pressure and data-provenance tracking. NiFi Registry is a companion service that version-controls flow definitions (a "git for flows").
- **What's customized in RCX's build:** `rcx-devops/docker/build/nifi/Dockerfile` starts from the real `apache/nifi:2.6.0` base image and adds `nipyapi`/`boto3`/`requests`/`pyopenssl` (a Python NiFi-automation client + AWS SDK, for scripted flow provisioning), then bakes in **custom config**: `nifi.properties`, `authorizers.xml`, `authorizations.xml`, and — notably — a **pre-built `flow.xml.gz`** (a compiled/binary flow definition, so its actual processor graph couldn't be inspected as readable text in this research). Dockerfile comments call out: encryption set to `NIFI_PBKDF2_AES_GCM_256`, `authorizations.xml` grants full admin permissions, sensitive-props key hardcoded to `LocalDevNiFiKey2024` (i.e., **this is a dev-only image with baked-in, non-production secrets** — do not reuse this pattern for a real environment).
- **`build/nifi/README.md`** documents the actual local-dev access flow: import a mutual-TLS client cert (`nifi-admin-localDev.p12`) into your browser, map `rcxdev.nifi`/`rcxdev.registry` to `127.0.0.1` in `/etc/hosts`, then browse to `https://rcxdev.nifi/nifi/` — admin identity is `CN=LocalDev Administrator, OU=DevOps, O=Rythmos, ...`.
- **What RCX actually uses NiFi for, confirmed:** the FeedX partner-integration execution engine (§1) — each fx-metadata `Integration` maps to a NiFi process group, started/stopped via NiFi's REST API. **Separately confirmed again** by `rcx-sei-config/nifi/` (see Part 4) and its README, which states NiFi is used "as a platform to deploy handler services," one per client requirement, version-controlled through NiFi Registry and promoted build→test→production. So NiFi in RCX has (at least) two roles: (a) FeedX partner-file integrations, and (b) per-client custom "handler services" for the SEI program specifically.
- **How to bring it up:** `docker compose -f build nifi --no-cache` / `... -f build registry --no-cache`, then `docker compose -f docker-compose-multi.yml up -d nifi` (needs `registry` and `kafka` per its `links:`).

## 6. `verdaccio` (commented out) — private npm registry

- **What it is:** A lightweight, self-hostable private npm registry that can also proxy/cache the real npm registry.
- **Config found:** `rcx-devops/docker/build/verdaccio/Dockerfile` (`FROM verdaccio/verdaccio:nightly-master`) + `conf/config.yaml`, which configures an uplink to `https://registry.npmjs.org/` and grants scoped packages (`@*/*`, which would include RCX's own `@lm-org/*` packages) full access/publish/proxy rights.
- **Likely intended purpose:** hosting/caching the private `@lm-org/*` scoped packages published from `rcx-packages` (19 packages: auth, cls, error, log, model-defs, perm, pipe-line, solver, tenant, transporter, etc.).
- **Caveat worth flagging:** checking the actual `.npmrc` files across `rle-api`, `rle-ui`, `rcx-fx-metadata`, `rcx-fx-ui`, `rcx-sei-membercare-portal`, and `rcx-rest-compatibility` shows every one of them authenticates directly against **the real `registry.npmjs.org`** (via an auth token), not `localhost:4873`. That means, in the checked-out repos at least, RCX is publishing `@lm-org/*` as genuinely private packages on real npmjs.com — this `verdaccio` service looks like a legacy/alternate offline-dev setup or an emergency local cache, not something in active use in the current dev workflow. (Absence-of-evidence, not a confirmed "dead code" claim.)
- **Port:** `4873`.

## 7. `cubejs` (commented out) — analytics semantic layer

- **What Cube.js generally is:** an open-source headless BI/analytics API — a semantic layer in front of a data warehouse that lets front-ends query pre-aggregated metrics via REST/GraphQL/SQL instead of hitting the warehouse directly.
- **Config found:** `CUBEJS_DB_TYPE: redshift` in the compose file — confirms it's pointed at **AWS Redshift**, RCX's analytics data warehouse. No actual Cube.js schema/data-model files exist locally — the Dockerfile clones `github.com/reactorcx/rcx-cube-js` at build time, and there's no local checkout to inspect, so the specific measures/dimensions defined can't be verified here.
- **How it's used elsewhere in the compose file:** the (also commented-out) `ab` (Audience Builder API — see Part 2) service references `CUBE_BASEURL: http://cubejs:4000`, strongly implying **Cube.js backs Audience Builder's segment-querying/analytics**, and possibly broader reporting dashboards too.
- **Port:** `4000`.

## 8. `abui` (commented out) — Audience Builder UI

- **What it is:** the front-end for the (also commented-out) `ab` Audience Builder API (see Part 2). Dockerfile clones `github.com/reactorcx/rcx-audience-builder-ui` — **no local checkout exists**, so its actual UI structure couldn't be verified.
- **Tech (from Dockerfile only):** installs `@angular/cli@10.2.3` and Node 14.16.0 — a notably older Angular major version than `rcx-fx-ui`'s Angular 16, suggesting it predates FeedX by some margin or was built by a different team.
- **What it talks to:** `AB_API_URL: http://ab:9033`, `REST_URL: http://crud:3000`, `ANALYTICS_URL: http://crud:3000/analytics`.
- **Port:** internal `3000`, mapped to host `8081`.

## 9. `es` / `esa` (commented out) — the legacy/alternate Event Sourcing pipeline

These are **not** part of the live oplog→Kafka pipeline described in Part 1 — they're a **separate, on-demand command/replay channel**, built from the same `rle-api`/`rcx-api` image, just pointed at a different Procfile.

- **Procfiles:**
  - `eventsource.procfile`: `node event-handler.js --id eventsource --input-subscriptions ${KAFKA_EVENT_SOURCE_QUEUE} --chain handler/event-sourcing`
  - `eventsourceactivity.procfile`: `node event-handler.js --id eventsourceactivity --output-topic ${KAFKA_ACTIVITY_RESULT_QUEUE} --input-subscriptions ${KAFKA_EVENT_SOURCE_QUEUE} --chain handler/event-sourcing-activity`
- **What `handler/event-sourcing.js` (`EventSourcingHandler`) actually does:** consumes a generic **envelope-based CRUD command** off the `event-source` topic — `{ envelope: { model, operation: INSERT|UPSERT|UPDATE|DELETE, uniqueId, token }, lookup, payload }`. It authenticates the embedded JWT, sets the CLS (continuation-local storage) user context, resolves the target Mongoose model dynamically by name, checks ACL permissions for the requested operation, then performs the write directly against Mongo. In effect: **a generic, authenticated, permission-checked remote-CRUD executor driven by Kafka messages**, instead of an HTTP call.
- **What `handler/event-sourcing-activity.js` (`ActivityEventSourcing`, extends the above) does:** handles only a `PROCESS` operation, specifically for (re)posting **activity transactions** (accrual/redemption). It calls `POST {PROCESSOR_API_URL}/activity` (re-injecting the activity through the normal CRUD API's HTTP endpoint), with **idempotency protection** — it checks whether an activity with the same `externalTxnId`/`loyaltyID`/`jobId` already exists before reposting, making retries/replays safe — and optionally publishes an `ActivityResultEvent` back onto `KAFKA_ACTIVITY_RESULT_QUEUE`.
- **Why this exists / how it's actually used:** `rle-api/lib/backend/README.md` documents the **Requalify Tiers** backend batch job explicitly pushing its output to the `event-source` topic: `./job requalify-tiers ... -o event-source -k localhost:9092 ...`. So `event-source` is a **generic side-door for offline/backend maintenance jobs** to inject authenticated CRUD or activity-replay operations back into RCX through the same auth/ACL/model machinery the live API uses, rather than needing bespoke direct-DB-writer code in every batch job.
- **Why they're commented out here:** they're not part of the default always-on local dev stack — you'd only enable them when specifically testing/running a backend job (like tier requalification) that targets the `event-source` topic.
- **Certs:** `es` uses `/certs/event-source.pem`, `esa` uses `/certs/event-source-activity.pem` — distinct per-service Kafka mTLS identities, same pattern as every other worker in this family.

---

*Continued in Part 4 (other top-level `rcx-*` projects) and Part 5 (the `middleware/` POS-adapter ecosystem). Part 2 (Java services: AHR, AHS, the Java event-publisher family, Audience Builder API, MCP server) still in progress.*
