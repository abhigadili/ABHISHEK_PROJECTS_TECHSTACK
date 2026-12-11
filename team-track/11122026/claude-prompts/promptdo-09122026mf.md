# Prompt: Build `ECommerce_UI_DN` — Micro-Frontend E-Commerce UI (Angular + React + Next.js) over the .NET backend

You are Claude Code. Build a complete, working **micro-frontend (MFE) E-Commerce web application** in three technologies — **Angular, React and Next.js** — that consumes the existing .NET backend `ECommerce_WebAPI_Dotnet`, and add **structured backend logging with a Kibana dashboard (Docker)**. Do not stop at scaffolding: build it, run it, and verify it end to end in a real browser against the real running backend before reporting done.

---

## 1. Project location, naming, references

- Project name: **`ECommerce_UI_DN`**
- Create it at `~/Documents/PROJECTS_TECKSTACK/FSE_Projects/ECommerce_UI_DN`.
- **Backend (already built and verified):** `~/Documents/PROJECTS_TECKSTACK/DotNet_Projects/ECommerce_WebAPI_Dotnet`. Read its `docs/*_Run_From_Scratch_New_Machine.md`, `docs/*_API_Reference.md`, `docs/*_Architecture.md` and `docs/*_Authentication_And_Authorization_Guide.md` first. Gateway `http://localhost:26080` (Swagger at `/swagger`), services `26101-26110`, MySQL native (credentials in its git-ignored `.env.local`; user `abhig`; **never copy credentials into the UI project**), Redis/RabbitMQ/Kafka in Docker (`scripts/start-infra.sh`). Start it with `scripts/start-infra.sh && scripts/start-all.sh` (check `ss -ltnp` first; reuse what is running; stop with `scripts/stop-all.sh`; **never `pkill -f`**).
- **Reference implementation to reuse ideas from:** `~/Documents/PROJECTS_TECKSTACK/FSE_Projects/CompleteHRPortal_MFA` (Nx + Module Federation, shell + remotes, shared libs `design-tokens`, `i18n`, `session`, `ui-react`, `ui-angular`, `api-contract`; the admin **API Explorer** is in `apps/mfe-admin/src/app/api-explorer.component.ts`, `api-explorer-dialogs.ts`, `api-dialog.component.html`, with `libs/api-contract/src/{endpoints.generated.ts,samples.ts,nav.ts}`). Study it, reuse the approach and the patched-build knowledge (`patches/`, `tools/serve-dist.mjs`), but build a fresh, better-looking project; do not copy HR-specific code.
- Node on this machine is **v20.11.1** → use Angular **19.x**, Nx **20.x** (as in the reference), React 19, and a Next.js version that runs on Node 20.11 (verify; Next 15/16 are acceptable). Check `node -v`, `npm -v`, `which` before choosing versions. Do not install global tools without asking. Do not install Playwright browsers if a system Chrome exists (use `channel: 'chrome'` / `executablePath`; `npx playwright install` can garbage-collect cached browsers).

## 2. Hard constraints

1. **No test cases.** Do not create unit, component or e2e test suites or test runner configs in the repo (no Jest/Vitest/Karma/Playwright test files). Verification is done live with throwaway scripts kept in the scratchpad/outside the repo. The one allowed exception is a **build-time tooling script** (`tools/check-endpoint-coverage.mjs`, section 7) — it is a lint/coverage tool, not a test suite.
2. **Ensure no build errors and no design/layout errors**: every app must build for production with 0 errors, no console errors at runtime, no overlapping/clipped/unstyled elements at 360 px, 768 px and 1440 px widths, in all themes/colour combinations. Check this in a real browser with screenshots, not by assumption.
3. **Logging must be implemented** (backend and frontend) — section 8.
4. **Docker is allowed** for the ELK/Kibana part only (and the backend's existing brokers). The UI apps themselves run as plain Node processes. Provide a native alternative note for Elasticsearch/Kibana in the docs.
5. Keep secrets out of source. The UI holds no credentials; tokens live in memory + `sessionStorage` (state your choice and why), never in code.
6. Do **not** delegate content generation to parallel sub-agents; write the code yourself, section by section.
7. Never use `pkill -f`; kill by recorded PID / listening port only. Before testing, confirm no stale process holds your ports (stale servers produced phantom failures on the backend project).
8. Documentation file names: `docs/YYYYMMDDHHmm_<Name>.md` (datetime prefix, 12 digits, from `date +%Y%m%d%H%M`). PDFs, if any, follow the same rule.

## 3. Architecture — micro-frontends with three technologies

Use an **Nx monorepo** (`ECommerce_UI_DN`) with one **host (shell)** and several **remotes**, distributed as equally as possible across the three technologies:

| Unit | Technology | Responsibility (modules) |
|---|---|---|
| **shell** (host) | React 19 + Module Federation | layout/navigation, routing, login & registration, session/token handling, theme + colour + language switchers, error boundary per remote, global toast/loader, client logger, remote loading |
| **mfe-storefront** | React | Product Catalog, Categories & Brands, Product detail, Wishlist, Reviews & Ratings (read + write) |
| **mfe-account** | Angular 19 | Profile page, Change password, Forgot/Reset password (+ confirm e-mail), Settings (theme, colour, language, notification prefs), addresses |
| **mfe-admin** | Angular 19 | Admin Dashboard, Registered users dashboard, Create/lock users and roles, Add/edit products, Inventory, Coupons admin, Returns & refunds admin, Audit/notifications, **API Explorer** |
| **mfe-checkout** | Next.js (App Router) | Shopping Cart, Discounts & Coupons (apply), Checkout, Payment Processing |
| **mfe-orders** | Next.js (App Router) | Order Management (list/detail/cancel), Shipping & Delivery tracking, Returns & Refunds (customer side), order reviews entry points |

That gives React 2, Angular 2, Next.js 2 units. Adjust only if you find a better split, but keep it balanced and say so in the docs.

**Integration mechanics (decide, prove, document):**
- React and Angular remotes: Module Federation via `@nx/module-federation` (as in the reference), shared singletons for `react`, `react-dom`, `@angular/*`, `rxjs`, and the shared libs.
- **Next.js remotes are the hard part.** Module Federation for the Next.js App Router is not reliable. Pick the approach that you can actually prove works and document why. Recommended default: each Next.js app runs standalone with a `basePath` (`/mfe-checkout`, `/mfe-orders`), is reverse-proxied under the shell origin, and is embedded in the shell route through a thin **`<NextFrame>` host component (iframe)** plus a **`postMessage` bridge** (shell → remote: access token, theme, colour pair, language, locale; remote → shell: route sync, title, height resize, "navigate to", "logout", toasts). Every Next.js page must also work when opened directly. If you can make `@module-federation/nextjs-mf` (or another real federation approach) work with zero errors, you may use it instead — but only with live proof.
- **Same-origin serving:** provide `tools/serve-dist.mjs` (reference has one) that serves the production build of all units under one origin and **proxies `/api/**` to the gateway `http://localhost:26080`** (so no browser CORS problem) and `/mfe-*` to the Next.js servers. Additionally add a minimal, configurable CORS policy to the backend gateway (`AddCors`/`UseCors` with allowed origins from config) so direct-origin dev servers also work; rebuild and re-run the backend e2e (`python3 scripts/e2e-smoke.py`, 131 checks) afterwards to prove you broke nothing.
- Shared libs (`libs/`): `design-tokens` (CSS variables, theme/colour/background engine), `i18n` (en/te/hi dictionaries + runtime switcher usable from React, Angular and Next.js), `session` (token store, refresh handling, role helpers, cross-tab sync via `BroadcastChannel`), `api-contract` (**generated** typed client + endpoint catalogue, section 7), `logger` (client logger, section 8), `ui-react`, `ui-angular` (shared components, same visual language across all three technologies), `remote-contract` (message types for the postMessage bridge and MF remote typings).
- Ports (check each is free with `ss -ltnp` first; change if taken and record it): shell **27000**, mfe-storefront 27001, mfe-account 27002, mfe-admin 27003, mfe-checkout 27004, mfe-orders 27005, Elasticsearch 29200, Kibana 25601.

## 4. Backend contract you must follow

- All calls go through the **gateway** at `/api/v1/...` (via the proxy). Read the real contracts from the live Swagger documents (`http://localhost:261xx/swagger/v1/swagger.json`) — the generated API reference (`docs/*_API_Reference.md`) lists 107 operations across 10 services plus two gateway aggregation endpoints (`GET /api/v1/admin/dashboard`, `GET /api/v1/orders/{id}/bundle`). Do not guess shapes; where Swagger lacks a schema, call the endpoint once and infer from the real response.
- Auth: `POST /api/v1/auth/login` → `accessToken` (15 min JWT), `refreshToken` (7 d), `roles`. Implement silent refresh (`/auth/refresh`) with a single in-flight refresh promise, retry-once on 401, redirect to login on refresh failure, logout via `/auth/logout` (the backend blacklists the token id in Redis). Roles: `Admin`, `Manager`, `Customer`; the UI must hide/guard menus and routes by role **and** handle 403/401 from the server.
- Seeded accounts: `abhig / Pass@123` (Admin), `admin / Admin@123`, `manager1 / Manager@123`, `alice / Alice@123` (Customer), `bob / Bob@12345` (Customer). Payment demo tokens: `tok_ok` (success), `tok_decline` (declined → saga compensation), `tok_flaky` (retry succeeds); `cod` needs no token. Coupons: `WELCOME10`, `FLAT200`, `BIGSPEND`, `BOGO`.
- Errors are RFC 7807 problem+json with `correlationId`; show friendly messages, surface the correlation id (copyable) in an expandable "details" area, and log it.
- Order placement is asynchronous (saga): after `POST /orders` the order is `Pending` until the saga confirms. Build a proper "processing → confirmed/cancelled" experience (poll the order or the bundle endpoint with backoff, show timeline/steps, handle `tok_decline` and out-of-stock gracefully). Send an `Idempotency-Key` header on order placement.
- Forgot/reset/confirm-email: inspect what the backend actually returns/logs in development (no real mail is sent) and build a flow that works end to end in dev (for example show the dev reset token in a clearly-labelled "development mode" panel only when the backend returns it). Document what you did.
- Pagination, sorting and filtering contracts (`page`, `pageSize` max 100, `sort`, `desc`, search params) must be exposed in the UI wherever lists exist.
- Image upload (`POST /products/{id}/image`) and JSON-Patch product update (`application/json-patch+json`) must be supported in the admin product form.

## 5. Business modules → what must exist (every one, with real data from the backend)

1. **Product Catalog** — grid/list toggle, search, filter (category, brand, price range, rating, in-stock), sort, pagination, product detail (gallery/placeholder, specs, tags, stock badge, rating summary, reviews, related products, add to cart/wishlist), ETag-friendly caching.
2. **Categories & Brands** — browse pages, filter chips; admin CRUD for both.
3. **Product Inventory** — admin stock list (low-stock highlight), adjust stock with reason, movement history; stock badges on the storefront.
4. **Shopping Cart** — add/update/remove/clear, coupon apply/remove, totals breakdown (subtotal, discount, tax if provided, shipping estimate, total), persistent across reloads (server cart), mini-cart in the header with live count.
5. **Wishlist** — add/remove/move to cart.
6. **Order Management** — place order (address, shipping method, payment method), list with filters/pagination, detail with saga/status timeline, cancel (where allowed), invoice-style print view; staff view of all orders with search.
7. **Payment Processing** — card/UPI/wallet/COD selection, demo-token helper ("use tok_ok / tok_decline / tok_flaky" chips in dev mode), payment status and refunds shown on order detail.
8. **Shipping & Delivery** — shipping method quotes/selection (economy/standard/express), tracking page with the event timeline; staff can move shipments through states (Packed → Shipped → OutForDelivery → Delivered, Cancel where allowed).
9. **Discounts & Coupons** — apply in cart/checkout with clear validation messages; admin CRUD for the four coupon types (percentage, fixed, tiered, BOGO) with type-specific fields.
10. **Reviews & Ratings** — list, summary distribution chart, create (verified-purchase), edit/delete own, helpful votes, staff moderation if the API offers it.
11. **Returns & Refunds** — customer request return from a delivered order; staff approve/reject/mark received; show the return saga status and refund result.
12. **Admin Dashboard** — KPI cards and charts from `GET /api/v1/admin/dashboard` and the stats endpoints (sales, orders by status, top products, low stock, users per role, recent registrations, notification/audit highlights). Use a real chart library or hand-rolled SVG; charts must be readable in every theme.
13. **Login & Registration** — validation, password strength meter, show/hide password, remember-me semantics, redirect back after login, lockout messaging (5 attempts / 5 minutes).
14. **Profile Page** — view/edit profile, addresses CRUD, default address.
15. **Change & Forgot passwords, Settings** — as in section 4; settings page for theme, colour pair, language, and any notification preferences the backend supports.
16. **Registered users dashboard (Admin menu)** — table of users with search/paging, roles, lock/unlock, stats (users per role, registrations last 7 days).
17. **Create users & add products (Admin menu)** — create user (with role), edit roles, lock; product create/edit with all fields (category, brand, price, compare-at, weight/dimensions, specs JSON, tags, image upload), soft delete, bulk price change by category.
18. **Themes** — Light, Dark, **System** (follows `prefers-color-scheme` live, including when the OS setting changes).
19. **10 colour + background combinations** (section 6).
20. **Languages** — English, Telugu (తెలుగు), Hindi (हिन्दी), switchable at runtime, persisted, applied to every unit including the Next.js ones; correct fonts (Noto Sans Telugu/Devanagari or system fallbacks, bundled locally — no CDN dependency), no clipped glyphs, `lang` attribute updated. Translate **all** UI strings (navigation, forms, validation messages, buttons, empty states, toasts, table headers, dashboard labels). Backend-provided data (product names, descriptions) stays as is.
21. **API Explorer (Admin only)** — section 7.

Every business module must work for the right roles end to end; empty, loading, error and unauthorised states must all be designed, not left blank.

## 6. Theming: theme mode × accent colour × background (design system)

Build a token-based design system (CSS custom properties on `:root`, set by `libs/design-tokens`), shared by all three technologies, switchable at runtime without reload, persisted (localStorage + cross-tab `BroadcastChannel` + postMessage to the Next.js frames), and applied **throughout the whole application** — shell, every remote, charts, dialogs, toasts, code blocks, form controls, scrollbars, focus rings, skeleton loaders, the API Explorer popups, and the Next.js apps (no flash of wrong theme on first paint: apply from an inline script before hydration/bootstrapping).

- **Mode:** Light / Dark / System.
- **Accent colour × background combination (choose exactly one combination from 10 curated presets):** the user selects a combination in Settings (and a quick switcher in the header); the accent drives primary buttons, links, active nav, chart series 1, badges, focus rings; the background drives page/surface/card/sidebar/header surfaces. Each preset must define both a light-mode and a dark-mode variant and **must meet WCAG AA contrast (4.5:1 for text, 3:1 for UI components)** — verify with a small script that computes the contrast ratios of every token pair and fix failures. Provide these 10 presets (names + intent; choose exact hex values yourself and verify contrast):

| # | Preset | Accent | Background feel |
|---|---|---|---|
| 1 | Ocean Breeze | blue `#1E6FD9` | soft white-blue `#F3F8FF` / deep navy `#0B1626` |
| 2 | Emerald Garden | green `#12935F` | mint-white `#F2FBF6` / forest `#0A1A12` |
| 3 | Sunset Orange | orange `#E8590C` | warm cream `#FFF8F1` / dark brown `#1C120B` |
| 4 | Royal Purple | violet `#6D3FD6` | lavender-white `#F7F4FF` / midnight `#140E26` |
| 5 | Rose Quartz | rose `#D6336C` | blush `#FFF5F8` / plum-black `#1F0E16` |
| 6 | Teal Lagoon | teal `#0C8B94` | aqua-white `#F0FBFC` / deep teal `#08191B` |
| 7 | Crimson Slate | crimson `#C92A2A` | cool grey `#F5F6F8` / charcoal `#15171B` |
| 8 | Golden Sand | amber `#B7791F` | sand `#FBF7EE` / espresso `#1A150C` |
| 9 | Indigo Night | indigo `#4C4FD6` | paper `#F5F6FF` / ink `#0E1020` |
| 10 | Mono Graphite | graphite `#3B4252` | neutral `#F6F6F6` / black `#0C0C0D` |

Deliver a **colour-picker UI** that shows each preset as a live preview swatch (accent + background), marks the active one, and also lets the user pick the accent and background independently from the 10 accents / 10 backgrounds if you can do so without breaking contrast (if an independent combination fails AA, auto-adjust text colour and say so).

## 7. API Explorer (Admin role only)

Menu **"API Explorer"** in the admin MFE, visible and routable only for the `Admin` role (guard route + hide menu + handle 403). Study and improve on the reference implementation in `CompleteHRPortal_MFA`.

- **Endpoint catalogue:** generated from the backend's live OpenAPI documents by a script `tools/gen-endpoints.mjs` (fetches the ten `swagger.json` files and writes `libs/api-contract/src/endpoints.generated.ts` + a typed client). Commit the generated file so builds do not need the backend running. The catalogue must list **every** backend operation (107 + 2 gateway aggregation endpoints; re-count when you generate): service, tag/group, method, path, summary, auth requirement (anonymous / any user / role or policy — derive from the controller attributes by reading the source, `[AllowAnonymous]`, `Policies.*`), and flags: `internal` (the gateway deliberately does not route `/api/v1/internal/**`; show them as **Preview only**, "Try it Out" disabled with an explanation), `needsCookie` (OIDC `/connect/authorize`: Preview only), `multipart`/`json-patch` content types.
- **List UI:** grouped by service, search, filter by method/service/auth, counts, method colour badges, the two buttons per row: **Preview** and **Try it Out**.
- **Preview popup** shows, for the endpoint: full URL (gateway URL **and** the downstream service URL), request web URL with path/query parameters resolved from the sample, **headers** (name, required?, description, example — `Authorization`, `Content-Type`, `Idempotency-Key`, `If-None-Match`, `X-Correlation-Id` where relevant), **request details** as a table of every parameter (location: path/query/header/body; name; data type; required; description/usage; constraints/enum/format; example) including the body schema expanded recursively (nested objects/arrays), and **expected response details**: every documented status code with its description, and the response body schema table (field, data type, nullable, usage, example) plus an example JSON. Derive "usage" text from OpenAPI descriptions, XML-doc summaries and a curated override map for the important endpoints; never leave the usage column empty — write a sensible one-line description.
- **Try it Out popup** shows everything Preview shows **plus** an editable request area (path params, query params, headers, JSON body editor with validation/format button, file picker for multipart) pre-filled with a realistic **sample request** (curated samples for the endpoints that need real IDs: fetch real IDs from the backend where possible, e.g. a real product id, order id) and a **"Try now"** button. On click, call the same endpoint in the background (through the same-origin `/api` proxy, with the current admin token, never bypassing auth), show a spinner, and **update the same popup** with: status code and text (coloured), duration, response headers, pretty-printed body (with copy and download), the exact request that was sent (`curl` equivalent with copy button), and the correlation id. Handle network errors and non-JSON responses. Warn (confirm dialog) before executing destructive methods (DELETE, bulk operations, logout, refunds). Keep a per-session "history" of tries.
- Preview ⇄ Try it Out switchable inside the popup; the popup is keyboard accessible, focus-trapped, responsive, themed, translated (en/te/hi).
- **Endpoint-coverage tool:** `tools/check-endpoint-coverage.mjs` compares the generated catalogue to the endpoints actually **called by the application code** (through the typed client) and prints a table `operation → screen/component that uses it`. **Every non-internal operation must be used by at least one real screen** (not only by the API Explorer). Operations that cannot have a screen (internal, cookie-only OIDC, health) are explicitly allow-listed with a reason. The tool must exit non-zero if any operation is unused; run it and include its final output in the docs. Where a backend operation has no natural customer/admin screen, add a sensible one (for example OAuth client/consent info, health/status page for admins, audit log viewer, notification centre) rather than skipping it.

## 8. Logging

### 8.1 Backend (`ECommerce_WebAPI_Dotnet`) — structured logging, Kibana dashboard with Docker
Do not spend excessive time; add logs where they matter, consistently:
- Use Serilog everywhere (already present with console sink). Add the **Elasticsearch sink** (`Serilog.Sinks.Elasticsearch` or `Elastic.Serilog.Sinks`; add to `Directory.Packages.props`) writing to daily indices `ecom-logs-yyyy.MM.dd`, **non-blocking and failure-tolerant** (batched, buffered; if Elasticsearch is down the service must still start and run, and must not spam). Keep the console sink. Config in `appsettings.json` (`Logging:Elasticsearch:Url`, default `http://localhost:29200`, `Enabled`), overridable by environment.
- Common enrichers on every event: `Service`, `Environment`, `MachineName`, `CorrelationId`, `UserId` (when authenticated), `RequestPath`, `StatusCode`, `Elapsed`.
- **Log, with explicit structured fields (`EventType`, `Outcome`=Success|Failure, `Topic`/`Queue`, `MessageId`, `MessageType`):**
  - Kafka: publish success (Information) and failure (Error + exception), consume success, consume failure, dead-letter, commit errors.
  - RabbitMQ: publish confirm/nack, consume success/failure, retry scheduled (Warning), moved to DLQ (Error).
  - Outbox dispatcher: batch published count, attempt failures (with `Attempts`), permanently failed.
  - Inbox: duplicate detected (Information).
  - Saga: every state transition (`OrderId`, from → to, event), compensation started/finished (Warning), timeout fired (Warning).
  - Payment: charge success/decline/exception, refund result; Inventory: reserve success/insufficient stock/release/restock; Shipping: state changes.
  - HTTP clients: retries (Warning), circuit opened/half-open/closed (Warning/Information), timeouts, downstream failures.
  - Auth: login success/failure, lockout, token refresh, logout/revocation, forbidden (Warning, no secrets/PII beyond user id).
  - **Every unhandled exception and every 5xx** (the `GlobalExceptionHandler` and background services) with stack trace; business-rule failures at Warning.
  - A new gateway endpoint `POST /api/v1/client-logs` (anonymous, rate limited, size limited, schema-validated, no auth needed so login-page errors are captured) that accepts batches of **frontend** log events and writes them through Serilog with `Service="web-ui"` and the unit name — see 8.2.
- Never log passwords, tokens, card tokens, refresh tokens or full request bodies; add a destructuring/masking policy and prove it by grep on the log output.
- **Kibana with Docker:** create `infra/elk/docker-compose.yml` inside the **backend** project (or a shared infra folder you document) with Elasticsearch 8.x (single node, security disabled for local dev, memory limit, named volume) on **29200** and Kibana 8.x on **25601** (same major version). Add `scripts/start-elk.sh`, `scripts/stop-elk.sh` (same style as `start-infra.sh`, with health waits) and `scripts/kibana-import.sh` which imports the committed saved objects `infra/elk/kibana/ecom-dashboard.ndjson` through the Kibana API (idempotent, `overwrite=true`). The saved objects must be produced by you (data view `ecom-logs-*`, saved searches, visualisations, a dashboard) — build them via the Kibana saved-objects API/ndjson, then **open the dashboard in a real browser and screenshot it with real data** to prove it renders (run the backend e2e + UI flows first to generate logs).
- **Dashboard "E-Commerce Operations"** (panels): log volume over time by level; errors by service (top N); Kafka publish/consume success vs failure; RabbitMQ retries and DLQ moves; outbox failures; saga transitions and compensations (table); payment outcomes (success/decline/exception); circuit-breaker events timeline; auth failures/lockouts; slowest endpoints (p95 `Elapsed` by path); recent exceptions table (service, type, message, correlation id); frontend errors by unit. Include a `CorrelationId` search saved query so one request can be followed across services.
- Update the backend docs (`docs/YYYYMMDDHHmm_Logging_And_Kibana_Guide.md`): what is logged where, field dictionary, how to start ELK, how to import the dashboard, example KQL queries, how to run without Docker (native Elasticsearch/Kibana notes, **unverified** if you do not test it), and failure drills (stop ES → services keep running). Update the backend `README`/run-from-scratch guide, file manifest/changelog and memory notes accordingly. Add the new compose/scripts to `setup-prereqs.sh` checks if sensible.
- After the logging changes: rebuild the backend (0 errors), run its existing tests (`scripts/run-tests.sh`) and `python3 scripts/e2e-smoke.py` — all must still pass. (These are existing tests; do not add new ones.)

### 8.2 Frontend
- `libs/logger`: leveled logger (`debug|info|warn|error`), context (unit, route, user id, correlation id of the last API call, build version), console output in dev, **batched delivery to `POST /api/v1/client-logs`** (sendBeacon on unload, size/rate limits, drops on failure without recursion), redaction of secrets. Used by shell and all remotes (Angular `ErrorHandler`, React error boundaries + `window.onerror`/`unhandledrejection`, Next.js `error.tsx`/`global-error.tsx`).
- Log: route changes, login/logout/refresh outcomes, every failed API call (status, endpoint, correlation id), unhandled errors, remote-load failures, postMessage bridge errors, theme/language changes (Debug), and API Explorer executions (Info, endpoint + status only).
- Check in Kibana that frontend events appear (`Service: web-ui`).

## 9. UX and visual design requirements ("better UI")

- Modern, polished, consistent look across the three technologies: one component language (buttons, inputs, selects, tables, cards, badges, tabs, dialogs, drawers, toasts, tooltips, skeletons, pagination, breadcrumbs, empty states, stepper) implemented in `ui-react` and `ui-angular` (and consumed by Next.js via `ui-react`), driven only by design tokens. Use a sensible, light dependency set (for example Angular Material or CDK for Angular, a headless/Radix-style approach or plain components for React); avoid heavy, conflicting CSS frameworks across units. Icons: an inline SVG icon set bundled locally. **No CDN dependencies at runtime** (fonts, icons, scripts all local) so it works offline on any laptop.
- Responsive from 360 px to ultrawide; mobile navigation drawer; header with search, mini-cart, wishlist count, notification bell (from the Notification service), theme/colour/language controls and user menu; admin shell layout with sidebar sections and collapsible groups; breadcrumbs; sticky headers where useful.
- Product imagery: the backend returns `imageUrl` mostly `null` — generate attractive deterministic **SVG placeholders** (category-coloured gradient with initials/icon) and display uploaded images when present.
- Accessibility: semantic landmarks, labels, focus-visible rings, keyboard navigation, ARIA for dialogs/menus/tables, `prefers-reduced-motion` respected, contrast verified (section 6).
- Performance: route-level lazy loading, image lazy loading, memoised lists, debounce on search, request de-duplication and short-lived client caching for taxonomies; skeletons instead of spinners for lists.
- Forms: validation messages inline and translated, disabled/submitting states, unsaved-changes guard on big forms.
- No placeholder "Lorem ipsum", no dead buttons, no `TODO`, no broken links, no untranslated keys showing (add a dev-only missing-key detector in `i18n` and make sure it reports zero in the three languages for every screen you visit).

## 10. Build order (do it in this order, commit-like checkpoints, verify as you go)

1. Read the backend docs/Swagger, the reference MFA, check the toolchain and free ports; write down the endpoint count you will cover.
2. Scaffold the Nx workspace, shared libs, design tokens + theme engine + i18n skeleton, shell with login against the real backend (prove login → `/auth/me` in a browser early).
3. Generate the endpoint catalogue + typed client (`tools/gen-endpoints.mjs`).
4. Build the remotes one by one (storefront → checkout → orders → account → admin), wiring each into the shell, proving each renders inside the shell **and** (Next.js) standalone. Prove token/theme/language propagation into the Next.js frames.
5. API Explorer (admin), then the coverage tool and fill any unused-endpoint gaps.
6. Backend logging + ELK + Kibana dashboard (section 8.1), frontend logger (8.2).
7. Polish: responsive pass, contrast script, empty/error states, translations complete.
8. Production build of everything (0 errors), `tools/serve-dist.mjs`, live verification (section 11), docs, memory.

## 11. Verification (mandatory, live, in a real browser)

Run the backend stack and ELK, build all units for production, serve them with `tools/serve-dist.mjs`, and drive the UI with a headless Chrome script **kept outside the repo** (not a test suite). At minimum verify, with screenshots at 360/768/1440 px for the main screens:

- Login as `abhig` (Admin), `manager1`, `alice` (Customer); wrong password; lockout message; registration of a new user; forgot/reset flow; change password; logout and "old token rejected".
- Customer journey: browse → filter/sort/search → product → wishlist → cart → coupon (`WELCOME10`) → checkout with `tok_ok` → order processing → confirmed → shipment tracking (staff advances shipment in another session) → delivered → review → return request → staff approves/receives → refund visible. Also: `tok_decline` (order cancelled with a clear message), `cod`, cancel an order.
- Admin journey: dashboard KPIs match backend numbers; registered-users dashboard; create user with a role; add a product with image upload; edit via JSON patch; bulk price change; inventory adjust; coupon CRUD (all 4 types); returns moderation; audit/notifications; **API Explorer**: Preview and Try it Out on at least one endpoint of every service and every HTTP method type (GET, POST, PUT, PATCH, DELETE), proving the popup updates with the real response; Preview-only behaviour on internal endpoints.
- Customer role cannot see/open admin menus or routes (and gets a proper 403 page if forced).
- Theme: Light/Dark/System (change the OS preference via browser emulation and see it follow), all 10 colour combinations applied across shell + a React remote + an Angular remote + a Next.js frame; no unthemed element anywhere; contrast script passes.
- Language: English/Telugu/Hindi across every unit including the Next.js frames; fonts render; zero missing keys.
- Console: zero errors/warnings that indicate bugs on every visited route; network: no failed requests other than intentional ones.
- `node tools/check-endpoint-coverage.mjs` exits 0 and its table is saved to the docs.
- Backend logging: trigger a Kafka/RabbitMQ success, a payment decline, a deliberate downstream failure (stop Catalog briefly), an auth failure and a client-side error; open the Kibana dashboard and confirm each shows up with the right fields; screenshot it. Stop Elasticsearch and show the services keep working.
- Backend regression: `scripts/run-tests.sh` and `python3 scripts/e2e-smoke.py` still green.

When live tests reveal bugs (they will: stale processes, proxy targets, token refresh races, Module Federation singleton duplication, Angular zoneless/signal pitfalls, Next.js hydration mismatches from theme/language, iframe sizing), fix them at the root and re-run. Report real numbers. State clearly anything you could not verify or simplified.

## 12. Deliverables

- The project at `~/Documents/PROJECTS_TECKSTACK/FSE_Projects/ECommerce_UI_DN` with a root `README.md` and a git-ignored `.env.local`/`.env.example` (UI needs no secrets; list the ports and backend base URL there).
- Scripts in `scripts/`: `setup-prereqs.sh` (checks Node/npm/Docker/backend reachability, prints how to install), `install.sh`, `build-all.sh`, `start-all.sh` / `stop-all.sh` (PID files in `.run/`, refuse to start when a port is taken, wait for health), `start-dev.sh` (dev servers), `gen-endpoints.sh`, `coverage.sh`.
- Docs in `docs/` with the datetime prefix: **run-from-scratch guide for a new machine/laptop (mandatory, including Docker for ELK and the native alternative, how to start the .NET backend first, ports, seeded accounts)**, architecture (MFE split, integration mechanics incl. the Next.js approach and why), technology map, module→screen→endpoint matrix (generated from the coverage tool), theming and colour-preset guide (with the contrast table), i18n guide, API Explorer guide, logging/Kibana guide (UI side + link to the backend guide), gotchas/troubleshooting, file manifest/changelog.
- Backend changes (CORS, client-logs endpoint, Elasticsearch sink, new log statements, ELK compose/scripts/dashboard, docs updates) clearly listed in the changelog of **both** projects.
- Save a project memory entry (location, ports, run/verify steps, gotchas) and update the memory index.
- Final report: what was built, real verification numbers (builds, endpoints covered x/y, browsers checked, widths, languages, colour presets), what is unverified/simplified, and any leftover files or databases the user must clean up.
