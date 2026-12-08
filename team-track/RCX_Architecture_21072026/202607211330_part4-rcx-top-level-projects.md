# RCX Top-Level Projects Survey (Part 4 of 5)

**Scope:** every top-level directory under `/home/agadili/rcx` **except** those already covered in depth elsewhere in this series (`rle-api`, `rle-ui`, `rcx-outpost`, `rcx-packages`, `rcx-fx-metadata`, `rcx-fx-ui`, `rcx-activity-history-rest`, `rcx-activity-history-stream`, `rcx-event-publisher`, `rcx-devops/docker/*` build contexts) and **except** `middleware/` (covered separately in Part 5).

A general note that applies across almost all 15 of these: **none of them have a `CLAUDE.md`/`AGENTS.md`**, and several have thin-to-nonexistent READMEs. Where that's the case, it's called out explicitly rather than papered over — the purpose is then inferred from code/config, and flagged as inference.

---

## rcx-activity-history-config

- **What it is / Purpose:** A **config-only companion repo** for `rcx-activity-history-rest` (AHR) and `rcx-activity-history-stream` (AHS) — see Part 2. It holds nothing but a `config-server-properties/` tree of per-environment `application.yml` + `rcx-activity-history-rest.yml`/`rcx-activity-history-stream.yml` files (`local/`, `bpdev/`, `bpprod/`, `seidev/`, `wuperf/`, `mgmprod/`, `production/`, `RCX-TA-Dev/`, and many more per-client/per-environment folders). These are **Spring Cloud Config Server** property sources, fetched by AHR/AHS at startup — not code.
- **Tech stack:** N/A — plain YAML.
- **Setup/prerequisites:** none on its own; only matters paired with a running Config Server and the AHR/AHS services pointed at it.
- **How to run/test:** not applicable — no build, no tests.
- **Notes:** README is a single line. Textbook example of the "config repo" pattern used throughout RCX.

## rcx-ai-mcp-server

- **What it is / Purpose:** **"ReactorCX MCP Server"** — a TypeScript **Model Context Protocol** server exposing the RCX REST API (members, activities, rules, offers, rewards, programs — ~27 tools total) as AI-callable tools, so assistants like Claude can operate against a live RCX tenant. This is a *different* MCP server from the one wired into `docker-compose-multi.yml`'s `mcp` service (see Part 2) — worth not conflating the two.
- **Tech stack:** Node 18+, TypeScript (strict), Express, `@modelcontextprotocol/sdk`, Zod, Vitest; optional `mcpo` HTTP/CRUD bridge; OpenAI-compatible client for chat/embeddings features.
- **Setup/prerequisites:** `.env` (copy `.env.example`) with `RCX_API_URL`, auth mode (`RCX_ALLOW_SERVER_USER` + creds, or JWT), `OPENAI_COMPATIBLE_*` vars. Has `.claude/`/`.kilocode/` integration folders.
- **How to run/build:** `npm run dev` (tsx watch), `npm run dev:debug`, `npm run build` (tsc + copy `config.json`), `npm start` (runs `dist/server.js`), `npm run type-check`.
- **How to test:** `npm test` (vitest), `npm run test:watch`, `npm run test:integration`, `npm run coverage`. README documents real per-module coverage numbers (Session Manager 100%, Error Handling 100%, Logging 100%, Prompt Loader 95%, Configuration 92%, Template Engine 69%) — there's also a dedicated `TESTING.md`.
- **Notes:** the best-documented repo of this whole batch — full architecture diagram, tool catalog, troubleshooting guide, listed owner/contact (Nick Steele). Has a real `.env` committed (not just `.env.example`) — worth a look if that's meant to be temporary.

## rcx-api-security-common

- **What it is / Purpose:** Shared **Java/Spring Security** library providing JWT authentication plumbing for RCX's Java microservices — `JwtAuthenticationFilter`, `JwtPreAuthenticatedFilter`, `PreAuthenticatedAuthenticationProvider`, plus a sample `WebSecurityConfig` (permits `/actuator/health`, requires JWT on everything else, stateless sessions).
- **Tech stack:** Java 21, Spring Boot 3.4.1, Spring Security 6.4.4 (explicitly bumped from 6.4.2 in-repo to patch CVE-2024-22257/CVE-2024-22262), Spring Data MongoDB, `jjwt` 0.12.6, Auth0 `java-jwt` 4.5.0, Lombok, Log4j2. Maven artifact `com.rcx.common:rcx-api-security-common`, pom version `2.1.0`.
- **Setup/prerequisites:** consumers add it as a Maven dependency, `@ComponentScan`/`@EnableMongoRepositories` its packages, and supply their own `WebSecurityConfig`. Build needs `OWASP_DC_CACHE_PATH` (dependency-check plugin fails the build at CVSS ≥ 5) and access to the internal Nexus repo.
- **How to run/build:** library only — `mvn clean install` / `mvn deploy`.
- **How to test:** **no `src/test` directory exists** — zero automated tests, despite being security-critical shared code. Worth flagging explicitly.

## rcx-devops

*(Its docker-compose files are the primary subject of this whole document series — this entry covers the rest of the repo.)*

- **What it is / Purpose:** the central **DevOps/infrastructure** repo — Docker Compose files, AWS infra-as-code, CI/build-pipeline docs, local dev environment setup guides. README is a table of contents to internal docs: DevOps Vision/Roadmap, Build Pipeline Design, Release Management, Local DevOps Setup Overview, Dev VirtualBox setup, DB sharding, Kafka/Mongo-over-SSL guides, AWS provisioning notes for two deployment models — **Multi-tenant** (shared back-end for dev/test/demo/small clients) and **Dedicated cluster** (large, high-volume clients, sharded).
- **Tech stack:** not a single app — Docker Compose files (`docker-compose.yml`, `backend.yml`, `mongo-multi.yml`, `apache-airflow.yml`, etc.), Terraform/scripts under `infrastructure/` (ami, aws_billing_alerts, devops, github, grafana, iam, jenkins, kibana, loadtest, multi-tenant, nexus, production, rcx-entry, sei, shardtest, templates, tools, upgrades, wu), plus a `db/` folder.
- **Setup/prerequisites:** most guides assume the **`rcx-devbox`** VirtualBox image; separate SSL-cert setup guides exist for Kafka and Mongo.
- **How to run/test:** operated per-guide, not via one command — e.g. Jenkins pipelines (`docs/jenkins-auth.md`, `docs/pipeline-design.md`).
- **Notes:** this is infra/ops, not a deployable service. A stray file `202605141719_bp-kafka-debug-toolkit-build-log.md` sits *next to* `rcx-devops` at the `/home/agadili/rcx` top level — not part of the repo, looks like a personal debug log.

## rcx-env-mgmt-console

- **What it is / Purpose:** an internal console for **provisioning/managing RCX environments on AWS** — e.g. spinning up EC2 instances for a named environment. Confirmed via `controllers/environment.js`: a `POST /:id/deploy` route that loads an `Env` record (Sequelize), calls `createInstance({name, domain})` against AWS, and persists the resulting `ip`/`instanceId`. Other controllers: `aws.js`, `member.js`, `rewards.js`, `user.js`, `api.js`, `gateway.js`.
- **Tech stack:** Node/Express, EJS views, Helmet, Sequelize + SQLite, log4js, AWS SDK (EC2 provisioning), Cognito auth, React build served statically from `build/`.
- **Setup/prerequisites:** many env vars — `REST_URL`, `RLE_VERSION`, `PORT` (4200 default), `AWS_DEFAULT_REGION`, `COGNITO_USER_POOL_ID`/`COGNITO_CLIENT_ID`, `SQLITE_DB_PATH`, `DEFAULT_PROGRAM`, `CARD_NAME`, and a full `BACKEND_*` AWS-provisioning param set (AMI, VPC, subnet, instance type, key name, volume size, security group, IAM role/ARN) plus AWS creds.
- **How to run/build:** `npm start` (`node app.js`); `npm run build` (CRA-style `react-scripts build`); `npm run build:local`/`start:local` variants.
- **How to test:** `npm test` (`react-scripts test`) per the committed package.json.
- **⚠️ Notable finding:** **the root README.md and package.json are stale, verbatim copies of `rcx-member-self-service-portal`'s old README/package.json** — the README literally opens with `# rcx-member-self-service-portal`, and `package.json`'s `"name"` is `"rcx-mss-portal"` with mss-portal's dependency list, none of which reflects this repo's real purpose. This was verified by reading the raw files directly, not assumed. `docs/` contains the same two binary design docs (`Portal and App Design Initial Spec.docx`, `RCX_Portal_UX_V1.1.pdf`) found under `rcx-member-self-service-portal/docs` — also stale copies. **This repo needs a documentation cleanup** — don't trust its README/package.json name for orientation; trust `app.js`/`controllers/`/`config/index.js`.

## rcx-event-publisher-config

- **What it is / Purpose:** config-only companion repo for `rcx-event-publisher` (see Part 2). `config-server-properties/rcx-event-publisher/` holds a base `application.yml` plus per-tenant-grouping subfolders (`ah/`, `member/`, `bpmiddleware/`, `all/`) each containing per-environment `rcx-event-publisher.yml` files — dozens of environments (`bpprod`, `bpdev`, `bptest`, `bpperf`, `bpffprod`, `RCX-TA-Test`, `wudemo`, `mgmprod`, `wuproduction`, `bpstaging`, `wuperf`, `RCX-TA-Dev`, `seitest`, `mgmdev`, `spwycfg`, `seiint`, `7indev`, `7gtprodhi`, `miperf`, `spwydm`, `spwyperf`, `spwytest`, `seidev`, etc.). Base `application.yml` has real Spring Kafka wiring: `spring.kafka.bootstrap-servers: ${KAFKA_ADDRESS}`, producer/consumer serializers, SSL truststore/keystore, actuator security user.
- **Tech stack:** N/A — YAML only.
- **Setup/run/test:** not applicable, same as the other config repos.
- **Notes:** confirms the pattern again: this ecosystem organizes per-environment Spring Cloud Config properties by client/environment name (dev/test/perf/staging/prod, one per deployed tenant), with no code of its own.

## rcx-fastlink-outpost-demo-ui

- **What it is / Purpose:** **undocumented beyond its name** — a demo UI apparently related to a "FastLink" feature of `rcx-outpost`, but the README is 100% generic Vite/React scaffolding with zero project-specific content, and there's no `docs/` folder at all. Treat any claim about what it demonstrates as speculative pending someone with product context.
- **Tech stack:** React 18 + TypeScript + Vite 5, Tailwind CSS, ESLint flat config. Minimal deps (`react`, `react-dom`, `tailwindcss`, `autoprefixer`, `postcss`).
- **Setup/prerequisites:** standard Vite app — `npm install`, no `.env`/config docs found.
- **How to run/build:** `npm run dev` (Vite dev server), `npm run build` (`tsc -b && vite build`), `npm run lint`, `npm run preview`. A `dist/` build already exists in the checkout.
- **How to test:** **no test framework configured at all** — no test script, no test deps.

## rcx-graphql-common

- **What it is / Purpose:** shared **Java/Spring Boot GraphQL** infrastructure library for RCX's GraphQL services — request/context handling, exception types (`RCXBadRequestException`/`RCXDataNotFoundException` with GraphQL error extensions), a `TransactionFilter` for NewRelic event integration, and `RCXGraphqlContext` accessible from a `DataFetchingEnvironment`.
- **Tech stack:** Java, Maven, Spring Boot parent, `graphql-spring-boot-starter`, Lombok. Artifact `com.rcx.common:rcx-graphql-common`, pom version `2.1.0`.
- **Setup/prerequisites:** same Nexus/OWASP-suppression pattern as the other "common" libs.
- **How to run/build:** library only — `mvn clean install`/`mvn deploy`.
- **How to test:** actually tested — 7 Groovy Spock spec files under `src/test/groovy/...` covering config, enums, context builder/context, servlet listener, exception wrapper, and a metric-event test. Run via `mvn test`.

## rcx-member-self-service-portal

- **What it is / Purpose:** the **production member-facing self-service portal** — login, view rewards/points, manage account — integrating with the RLE API and AWS Cognito. README documents required env vars explicitly: `REST_URL` ("Rle Api URL"), `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `AWS_DEFAULT_REGION`, `RLE_VERSION`, `PORT`, `NODE_ENV`, `USER_NAME`/`USER_PASSWORD` ("to connect to rcx crud"), `DEFAULT_PROGRAM`, `CARD_NAME` ("Loyalty card name").
- **Tech stack:** Node/Express server (`app.js`) serving a nested React 18 + Vite + TypeScript SPA (`app/` subfolder), Redux Toolkit, Tailwind, Cognito Identity JS, AWS SDK, JWT, react-router-dom v6. Root package name: `rcx-mss-portal`.
- **Setup:** env vars per the table above.
- **How to run/build:** `npm run start-local` (concurrently runs server via `nodemon app.js` + client via `cd app && npm run dev`); `npm run build` (`cd app && npm i && npm run build`); `npm start` (`node app.js`, production). README's own quick-start: `git clone ... && npm i && npm run build && npm start`.
- **How to test:** root `"test"` script is **`echo 'Skipping tests' && exit 0`** — tests are explicitly stubbed out at the root (the nested `app/` client may have its own, not separately verified here).
- **Notes:** `docs/` holds only binary design docs (spec `.docx`, UX `.pdf`) — the same two files (as stale copies) live under `rcx-env-mgmt-console/docs`, confirming that repo's docs were copied from here and never updated.

## rcx-member-self-service-portal-ng

- **What it is / Purpose:** an **Angular 17 rewrite/port** of the member self-service portal above (the "-ng" suffix = Angular). README is 100% generic Angular-CLI scaffolding — **no project-specific documentation exists at all**, not even a note on migration/parity status vs. the non-Angular portal.
- **Tech stack:** Angular 17.1, Angular Material/CDK, NgRx, ngx-charts, Cognito Identity JS, AWS SDK, Express wrapper (`app.js`) + nodemon, Husky pre-commit hooks, Karma/Jasmine.
- **Setup:** requires `husky install` (wired via the `"prepare"` script). No custom env-var README table like its non-Angular sibling has.
- **How to run/build:** `npm run start-local` (concurrently: `nodemon app.js` + `ng serve`); `npm run build` (`ng build --configuration production`); `npm run watch`; `npm start` (`node app.js`, production).
- **How to test:** `npm test` → `ng test` (Karma/Jasmine); `npm run lint` → `ng lint`. No e2e package actually configured (the README's `ng e2e` mention is generic boilerplate, not a real setup here).
- **Notes:** purpose is inferred purely from the directory name and dependency list — this looks like an in-progress/parallel Angular rewrite, but there's no documentation confirming its status.

## rcx-metrics-common

- **What it is / Purpose:** shared **Java** library abstracting metrics/event publishing so business services don't need their own metrics-collection plumbing. Key classes (per its README): `TransactionFilter` (a servlet filter that creates a per-request `AbstractMetricEvent`, sets it in a `ThreadContext`, generates a CorrelationID, tracks TraceId/RoundTripDuration, publishes on completion), `AbstractMetricEvent` (base class apps extend, with `toMap`), `AbstractMetricsEventPublisher` (base for publishers), with two concrete publishers: `NewRelicEventPublisher` and `LogEventPublisher`.
- **Tech stack:** Java 21, Spring Boot 3.4.1 parent, Lombok. Artifact `com.rcx.common:rcx-metrics-common`, pom version `2.4.0`.
- **Setup:** add as Maven dependency, register a `TransactionFilter` bean at `HIGHEST_PRECEDENCE`, wire `NewRelicEventPublisher`/`LogEventPublisher` conditionally on a `Metric.isEnabled()` flag.
- **How to run/build:** library only — `mvn clean install`/`mvn deploy`.
- **How to test:** real Groovy/Spock test suite — `LogEventPublisherTest`, `NewRelicEventPublisherTest`, `CustomParameterEventPublisherTest`, `AbstractMetricEventTest`, `TransactionFilterTest`, `RCXThreadContextTest`, `MetricPropertiesTest`. Run via `mvn test`.

## rcx-rest-compatibility

*(This is `memberdata`'s source repo, referenced in Part 1 §5 — this entry adds the detail Part 1 didn't need.)*

- **What it is / Purpose:** the Node/Express service behind the `memberdata` compose service (Part 1 §5). `bin/README.md` explicitly links to `github.com/loyaltymethods/rle-api/tree/master/bin`, stating its purpose is "to provide tools for managing the REST API's building process" and to "manage test coverage for REST API." Root `index.js` loads `rle/config`/`rle/app`; `node_modules/rle` is a symlink to its own `../lib` — same skeleton pattern as `rle-api` and `rcx-fx-metadata`.
- **Tech stack:** Node 18.20.3, Express 4.19, Mongoose 6.12 + MongoDB driver 4.17, Passport (JWT + basic auth), Okta JWT verifier, New Relic APM, Redis, SQLite3, Bluebird, Joi/AJV, plus the same internal `@lm-org/*` package family `rle-api` uses.
- **Setup:** `postinstall` auto-runs `bin/postinstall`, `bin/procfile`, `bin/buildnumber`. Root `Procfile`: `api: node ./index.js`.
- **How to run:** `npm start` → `./process-runner.sh`.
- **How to test:** `npm test` → `RCX_AUTO_INDEX=true nyc mocha ./bin/test.js && jshint . && eslint .`; also `ci-test` (tape/tap), `ci-jshint`/`ci-eslint` (checkstyle XML for CI), `ci-audit`.
- **Notes:** top-level README is a single line — real understanding comes from `bin/README.md` and code structure. Given the direct `rle-api` GitHub link and identical skeleton, this strongly appears to be a **backward-compatible REST-API variant** for older API consumers, built on the same core library pattern — flagged as inference, not confirmed doc.

## rcx-sei-config

- **What it is / Purpose:** a **client-program-specific configuration repo for the "SEI" client** (distinct from the generic per-service `-config` repos above — this one holds business/program config for an entire client implementation). Contents: `programs/` (per-country program JSON — `base/us.json`, `base/ca.json`, plus `sei-dev`/`sei-prod`/`stats` subfolders and export scripts), `extensions/` (JSON Schemas for custom fields — `ActivityExtensionSchema.json`, `MemberExtensionSchema.json`, `RewardPolicyExtensionSchema.json`, `RuleExtensionSchema.json`), `DW/` (data-warehouse model — `rcx-sei-datamodel.dbs/.html`, `kpi/`), **`nifi/`** (Apache NiFi flow configs — its README confirms NiFi is used "as a platform to deploy handler services," one per client requirement, version-controlled via NiFi Registry and promoted build→test→production — this independently corroborates NiFi's role described in Part 3 §5), `program-diff-tool/` (a small Node CLI: `node run program-diff -o old.json -n new.json -f '[...]'`, diffs two program JSON files), `scripts/` (manual QA test-scenario checklists: Base Accruals, Frequency Clubs, Redemptions, Arbitration, Fraud Rules), `zapper-engagement-codes/`, `docs/notifications.md`.
- **Tech stack:** no single stack — JSON program configs, NiFi flow definitions, one small standalone Node CLI, markdown QA scripts.
- **Setup/run/test:** no overall build; `program-diff-tool` runs directly via Node; no automated tests, only manual QA checklists.
- **Notes:** a good real-world example of client-scoped (rather than service-scoped) configuration, spanning multiple downstream consumers (NiFi, the RCX engine, the data warehouse).

## rcx-sei-dm

- **What it is / Purpose:** **"SEI Data Migration"** tooling — scripts to import/export SEI client data (accounts, rewards, offers, member preferences, members, loyalty cards/IDs) and to generate/anonymize test data. `code/jobs/` holds import job definitions (`import-account.json`, `import-reward.json`, `import-offer.json`, `import-memberpreference.json`, `import-member.json`, `import-loyaltycards.json`, `import-loyaltyid.json`); `code/sql/` holds export queries (`offers-export-us.sql`, `loyaltyids-export-ca.sql`, `memberpreferences-export-ca.sql`, `members-export-us.sql`, plus `create.sql`); `code/bin/` has `test-data`, `card-bank-generator`, `pii-data` subfolders.
- **Tech stack:** shell scripts + a small Node CLI layer (`csvtojson`, `jq`), SQLite as an intermediate store, raw SQL exports.
- **Setup/prerequisites:** README says it's meant to run "from a crud container (vagrant box)," requiring `sqlite3`, `csvtojson` (with a bundled patch, `code/utils/csvtojson.patch`), and `jq`; assumes connectivity to `rcx-mongo` with local devops default auth and certs under `/cert`.
- **How to run:** no single command — run individual scripts (`code/config.sh`, `code/utils/sql2csv.sh`, `code/utils/post-install`, `code/utils/mklinks`) plus the `code/jobs/*.json` import definitions.
- **How to test:** no automated tests found.
- **Notes:** tightly coupled to the local CRUD/Vagrant devops environment described under `rcx-devops`.

## rcx-sei-membercare-portal

- **What it is / Purpose:** **"Member Care Portal"** — an internal Angular admin/support tool for the SEI client, used by member-care/support staff. README states directly: "This service is named as mcp in RCX-Devops repo... this service is dependent on both rle-api and rcx-sei-proxy." (Note: this is a *different* "mcp" naming than the AI Model Context Protocol server — an unfortunate acronym collision worth being careful about in conversation.) Folder responsibilities per its README: `controllers` (talks to rle-api/proxy), `src` (Angular app), `core` (app functionality), `shared` (reusable directives/pipes/models/services), `locale` (i18n).
- **Tech stack:** Angular 16.2, Angular Material/CDK/flex-layout, Apollo Angular/GraphQL client, `@lm-org/auth`/`cls`/`log`/`saturn-datepicker`, Okta JWT verifier, `powerbi-client` (embeds PowerBI reports), Elasticsearch client, Express wrapper (`app.js`, `api-mw.js`), Karma/Jasmine, i18n (English/Japanese production configs).
- **Setup:** Node ≥10.9; env vars `REST_URL` (Rle Api URL), `PROXY_URL`, `RLE_VERSION`, `PORT`. Permissioning: users need read permission for "RCX-MCP," grantable by an admin from Rle-UI.
- **How to run/build:** `npm run build-prod` (→ `build-prod:en`, i.e. `ng build --configuration production-en`; also `build-prod:ja`) or `npm run build-local` (dev config, unminified); then `node app.js` to serve `dist/` on port 4200. README explicitly notes: rebuild after every Angular source change before `app.js` will reflect it (no live-reload in this run mode).
- **How to test:** `npm run test-headless` → `ng test --code-coverage --source-map --watch=false --progress=false --browsers=ChromeHeadlessNoSandbox`, coverage output in `coverage/`. Also `npm run lint` and `npm run ci-audit`.
- **Notes:** best-documented Angular app in this batch — explains cross-service dependencies and permissioning, not just CLI boilerplate. Package name in package.json is `"member-portal"` (not the repo name), version `2.1.2`.

---

## Cross-cutting observations (useful context for the whole rcx/ tree)

- **Two distinct "config repo" patterns exist:** (1) per-service companion repos (`rcx-activity-history-config`, `rcx-event-publisher-config`) holding pure Spring Cloud Config YAML for one sibling service, organized by environment; (2) client-program-scoped config (`rcx-sei-config`) holding business/program configuration for an entire client implementation, consumed by multiple systems (NiFi, the engine, the data warehouse) — not just one service.
- **Documentation quality is uneven and sometimes actively wrong**, not just missing: `rcx-env-mgmt-console`'s README/package.json are stale verbatim copies of `rcx-member-self-service-portal`'s and describe the wrong project entirely — verified directly, not assumed. Don't trust a repo's README/package.json name at face value in this tree; check `app.js`/`controllers/`/`config/index.js` when in doubt.
- **Test coverage is inconsistent even among near-identical "shared Java library" repos**: `rcx-graphql-common` and `rcx-metrics-common` both have solid Groovy/Spock suites; `rcx-api-security-common` — arguably the most security-sensitive of the three — has zero tests.
- **"mcp" is an overloaded acronym in this codebase**: it refers to (a) the AI Model Context Protocol server pattern (`rcx-ai-mcp-server`, and the `mcp` compose service in Part 2), and (b) `rcx-sei-membercare-portal`, which is *also* internally called "mcp" (Member Care Portal) in `rcx-devops`. These are unrelated systems that happen to share an abbreviation — worth double-checking which one is meant whenever "mcp" comes up in this codebase.

---

*Continued in Part 5: the `middleware/` POS-adapter ecosystem (50+ projects). Part 2 (Java services: AHR, AHS, the Java event-publisher family, Audience Builder API, MCP server) still in progress.*
