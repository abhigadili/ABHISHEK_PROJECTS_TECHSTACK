# Gotchas and Troubleshooting

Real problems met while building this, with the fix.

## Build

| Symptom | Cause | Fix |
|---|---|---|
| Angular MF build fails with `parser.nodeOfPath is not a function` | newer webpack than the Module Federation plugin expects | `webpack` is pinned to **5.105.0** (devDependency); verify with `scripts/install.sh` output |
| The same error keeps appearing after the pin | stale babel/Angular caches baked the error into old bundles | `scripts/build-all.sh --clean` (removes `dist`, `.nx`, `.angular`, `node_modules/.cache`, `.next`) |
| "Failed to find expose module" for a React remote | the app lacked a `.babelrc` (Nx React preset), and the expose path must be `./src/mount.tsx` | keep `.babelrc` in each React app |
| TS7053 in an Angular generic table | indexing typed rows with string keys | rows are `any` in `TableComponent` |
| Angular template error on `'Bearer <access_token>'` or `}}}` | `{{ }}` parsing | put literal text in a component property or separate elements |
| Node 20.11 limits versions | newer Angular/jsdom need Node 20.19+ | Angular 19.2, Next 15.5; `sass-embedded` warns about the engine but works |
| Next build needs the backend? | not for this UI | builds are static analysis only; runtime needs the gateway |

## Runtime

| Symptom | Cause | Fix |
|---|---|---|
| React error #418 (hydration mismatch) inside a Next frame | the bridge rendered different markup on server and client | `BridgeProvider` renders after a `mounted` flag |
| Wrong page shown in the checkout/orders iframe after navigating | one `NextFrame` instance reused across routes | each route has its own `key`; the host pushes route changes into the frame |
| HTTP 429 from the gateway in tests | `/auth/me` is rate limited and full reloads call it every time | navigate in-app (`history.pushState`) in scripted tests; do not reload in a loop |
| Anonymous call (login, register) sent with a stale bearer token | default header injection | an explicit empty `Authorization` header means anonymous (`libs/session/src/http.ts`) |
| Theme flashes on reload | tokens computed after first paint | the pre-paint boot script re-applies `ecom.tokens` |
| API Explorer returns an empty list for `GET /products` | optional example query parameters were pre-filled and filtered the data | only required or defaulted parameters are pre-filled |
| Checkout "pending" for a few seconds | the order saga is asynchronous | the UI polls; `Idempotency-Key` prevents double orders |
| Gateway path `/api/v1/orders/{id}/bundle` 404 | wrong path | the aggregate is `GET /api/v1/aggregate/orders/{id}` |
| Backend `/api/v1/client-logs` 404 (older backend) | endpoint not present | use the updated backend (logging phase) |
| Telugu/Hindi selected but Angular remotes (account, admin) stay English | every remote bundle carries its own copy of `@ecom/i18n`; the host's locale was never pushed into it | `Host` (Angular) and `createReactRemote` call `setLocale()` on mount and on every locale change |
| Reset-password form opened empty from the "Continue to reset" link | the host location lags one navigation behind inside the remote | read `ActivatedRoute.snapshot.queryParamMap` (fallback: host location) |
| Order detail still "Confirmed" right after Cancel | cancellation runs through the saga (stock release, refund) and finishes a moment later | the page polls the order every 1.5 s (max 30 s) after a cancel, then refreshes |
| 404 on `GET /customers/me/wishlist` right after registering | the customer profile is created asynchronously by the UserRegistered event | backend now returns an empty list until the profile exists |
| 360 px: page scrolls sideways | 8 header icons, Appearance menu 320 px wide, raw tables, `flex: none` button rows | compact header and full-width menus under 480 px, `.table-wrap` everywhere, wrapping rows (`libs/design-tokens/src/ui.css`) |
| Dev forgot-password / register show tokens | `Auth:ExposeTokensInDev` | development convenience only; set false for real use |

## Process

* Never use `pkill -f`; `scripts/stop-all.sh` stops by PID file and by port, only processes it recognises.
* `scripts/start-all.sh` must not be piped (`| tail`) when run from automation: the child servers inherit the pipe and the command never returns. Redirect to a file instead.
* If a unit does not start, read `logs/serve-dist.log`, `logs/checkout.log`, `logs/orders.log`.
* The sandboxed environment used to build this denies `DROP DATABASE`; scratch databases created for backend tests are not removed (see the backend docs).

## Known limitations

* 52 of 111 operations have no documented response schema or example (the backend does not annotate them); the Explorer shows them without an example.
* Telugu and Hindi texts are not reviewed by a native speaker.
* The ELK stack runs without security (local only).
* There are no automated UI test suites by requirement; checks are scripted browser runs and the coverage and contrast scripts.
