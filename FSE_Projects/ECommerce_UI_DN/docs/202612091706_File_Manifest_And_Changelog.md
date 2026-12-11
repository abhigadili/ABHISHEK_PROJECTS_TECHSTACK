# File Manifest and Changelog

## Layout

| Path | Contents |
|---|---|
| `apps/shell` | React host: login/register, session, theme/language menus, routing, remote loader, Next iframe host |
| `apps/mfe-storefront` | React remote: home, catalogue, product detail, wishlist, categories/brands, my reviews |
| `apps/mfe-account` | Angular remote: profile, addresses, security (password, forgot/reset), notifications, settings, connected sign-in |
| `apps/mfe-admin` | Angular remote: dashboard, users, products, taxonomy, inventory, coupons, orders/payments, shipments, returns, customers, review moderation, audit, status, API Explorer |
| `apps/mfe-checkout` | Next.js: cart, checkout wizard, confirmation (basePath `/mfe-checkout`) |
| `apps/mfe-orders` | Next.js: orders list, order detail with tracking, returns, parcel tracking (basePath `/mfe-orders`) |
| `libs/*` | api-contract, design-tokens, i18n, logger, next-bridge, remote-contract, session, ui-angular, ui-core, ui-react |
| `tools/` | `gen-endpoints.mjs`, `check-endpoint-coverage.mjs` (+ allow-list), `contrast-report.mjs`, `gen-matrix.mjs`, `serve-dist.mjs`, `endpoint-overrides.json`, `observed-responses.json` |
| `scripts/` | `setup-prereqs.sh`, `install.sh`, `build-all.sh`, `start-all.sh`, `stop-all.sh`, `start-dev.sh`, `gen-endpoints.sh`, `coverage.sh`, `_common.sh` |
| `patches/` | patch-package patches for the Module Federation toolchain |
| `docs/` | this documentation set (prefix `202612091706_`) |

Generated, git-ignored: `node_modules`, `dist`, `.next`, `.nx`, `.angular`, `logs`, `.run`.

## Documents

Run From Scratch; Architecture; Technology Map; Module Screen Endpoint Matrix (generated); Theming And Contrast Guide; I18n Guide; API Explorer Guide; Logging Guide; Gotchas And Troubleshooting; this file. The backend repo holds `Logging_And_Kibana_Guide`.

## Changelog (2026-12-09)

* Created the Nx monorepo with six units (React x2, Angular x2, Next.js x2), shared libs and the typed API layer (111 operations).
* Shell: auth, session with refresh, role-guarded routes, themes (Light/Dark/System, 10 presets, no flash), languages (en/te/hi), toasts, bus, logger.
* Admin API Explorer: preview, try-it-out with real response in the popup, curl copy, destructive confirmation, history, preview-only for internal and cookie flows.
* Backend (separate repo): configurable CORS, `POST /api/v1/client-logs`, Serilog -> Elasticsearch, Kibana dashboard, ELK scripts.
* Fixes found by live tests: Next frame hydration mismatch, shell iframe reuse across routes, anonymous calls carrying a stale token, Explorer prefilled filters, 360px header overflow and unwrapped tables.
* Backend: `GET /customers/me/wishlist` returns an empty list while the profile is still being created.
* i18n: 605 dictionary entries (te, hi), including status words; coverage and contrast scripts.

## Verification performed

| Check | Result |
|---|---|
| `scripts/build-all.sh --clean` | 6/6 units build |
| `scripts/coverage.sh` | 0 missing (102 used, 8 allow-listed with reasons, 1 internal) |
| `node tools/contrast-report.mjs` | 340 checks, 0 failures |
| Customer journey in Chrome (register, cart, coupon, checkout saga, order detail, orders list) | pass, no console errors |
| Role guards (customer vs admin): header link, `/admin` access | pass |
| Flows in Chrome: return dialog validation, cancel with saga, wishlist add/remove, review gate, forgot + reset + login with the new password | pass, no console errors |
| 360 / 768 / 1440 px x 40 routes: horizontal overflow | none at 360 and 1440 after fixes; 768 shows a few clipped (ellipsised) leaf texts on admin tables, not page overflow |
| Theme matrix: Light/Dark x 10 presets x 360/1440 on shop and admin | no overflow |
| Languages te/hi: script text present in every unit (storefront, account, admin, checkout, orders) | pass |
| Backend `scripts/run-tests.sh`, `scripts/e2e-smoke.py` | 76 unit tests, 131 e2e checks pass, also with Elasticsearch stopped |

## Not done or not verified

See "Known limitations" in the Gotchas document; the final report lists leftovers (scratch databases, test accounts created by browser runs, `start-dev.sh` not exercised).

## Change set: roles, sticky footer, responsive/mobile, Kibana (follow-up)

* Admin > Registered users: list now shows each user's assigned roles (backend `GET /admin/users` returns `roles`); "Roles" dialog is a multi-checkbox (new `multicheck` field type in `libs/ui-angular`), prefilled with the saved roles; create-user also takes several roles. Backend rejects an empty role set and removing your own Admin role.
* Sticky footer: `#root` is a flex column, `main` grows, footer sits at the bottom on every page (verified on short and long pages at 1440 and 390 px).
* Mobile: bottom navigation bar (Shop/Wishlist/Cart/Orders/Account), tables become stacked cards with labels, dialogs become bottom sheets, 2-column product grid, admin menu as a scrollable pill bar, 44 px touch targets. Screenshots: `docs/images/mobile-*-390.png`.
* Kibana: new saved search "All logs (every service + browser)" (Discover), default data view `ecom-logs-*`, `http://localhost:25601/` opens the dashboard.
* Mobile fix: order detail, cart and checkout used an inline `grid-template-columns` that overrode the responsive rule, so the side column overlapped the items at phone widths. They now use the `.split` class (stacks below 1000 px); cards and price lines can shrink (`min-width: 0`). Screenshot: `docs/images/mobile-order-detail-390.png`.
