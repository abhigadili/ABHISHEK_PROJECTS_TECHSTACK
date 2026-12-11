# Technology Map

| Concern | Choice | Where | Why |
|---|---|---|---|
| Monorepo / task runner | Nx 20.8 | `nx.json`, `apps/*/project.json` | one install, one cache, per-unit builds |
| Host + storefront | React 19, react-router 6, webpack 5 | `apps/shell`, `apps/mfe-storefront` | requirement: React shell and React remote |
| Account + admin | Angular 19.2 (standalone, signals, new control flow) | `apps/mfe-account`, `apps/mfe-admin` | requirement; Angular 19 is the newest that builds on Node 20.11 |
| Checkout + orders | Next.js 15.5 App Router, `basePath`, `externalDir` | `apps/mfe-checkout`, `apps/mfe-orders` | requirement; iframe isolation |
| Federation | `@nx/module-federation` over webpack 5.105.0 (pinned), patched via `patches/` | `module-federation.config.ts` | React/Angular remotes loaded at run time through `mf-manifest.json` |
| Cross-framework contract | `mount(el, ctx)` + `HostContext` | `libs/remote-contract`, `libs/ui-react/mount`, `libs/ui-angular/mount` | no unit imports another unit or the shell |
| Next bridge | postMessage protocol | `libs/next-bridge` | token/theme/locale/route/height sync |
| API layer | generated typed client + catalogue (111 operations) | `libs/api-contract`, `tools/gen-endpoints.mjs` | one source of truth from swagger + controller source + observed responses |
| Design system | CSS custom properties, tokens computed in code, 10 presets, Light/Dark/System | `libs/design-tokens` | contrast guaranteed by construction and re-checked by `tools/contrast-report.mjs` |
| i18n | `t('English text')`, dictionaries en/te/hi | `libs/i18n` | works identically in React, Angular and Next |
| Fonts | `@fontsource` packages bundled locally | `apps/shell/src/styles.scss` | no network fonts |
| Charts / icons | hand-written SVG | `libs/ui-core` | no chart dependency, theme-aware |
| Logging | `@ecom/logger` -> `POST /api/v1/client-logs` -> Serilog -> Elasticsearch -> Kibana | `libs/logger`, backend | browser and server logs in one dashboard |
| Serving | `tools/serve-dist.mjs` (Node http: static, gzip, proxy, SPA fallback) | `tools/` | single origin, no nginx needed |
| Sanitising | DOMPurify | admin API Explorer (JSON/HTML previews) | untrusted response bodies |

Not used on purpose: UI test frameworks (requirement), browser-download tools (system Chrome is used for checks), remote fonts or CDNs.
