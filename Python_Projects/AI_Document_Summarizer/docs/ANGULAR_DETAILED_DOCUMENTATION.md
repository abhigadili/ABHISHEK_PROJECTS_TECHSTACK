# Angular – Detailed Documentation

## Concepts used
- **Standalone components** – no NgModules; each component lists its own `imports`. `app.config.ts` provides router, HttpClient and an app initializer; `main.ts` calls `bootstrapApplication(App, appConfig)`.
- **Signals** – `signal()`, `computed()`, `effect()`, `input()` / `output()` hold UI state (e.g. `AuthService.user`, `LoadingService.loading`, upload queue). All components use `ChangeDetectionStrategy.OnPush`; signal reads in templates trigger precise updates.
- **RxJS** – HTTP calls are Observables; polling uses `timer → switchMap → takeWhile`; uploads map `HttpEvent`s to progress; search uses `debounceTime`; `takeUntilDestroyed` prevents leaks.
- **Reactive Forms** – typed `FormBuilder.nonNullable` groups in login, register, summarization, history filters, settings; validators (`required`, `email`, `min/max`, `pattern`, custom `passwordsMatch`).
- **HttpClient + interceptors** – functional interceptors registered with `provideHttpClient(withInterceptors([...]))`.
- **Guards** – functional `CanActivateFn`s. **Routing** – lazy `loadComponent`, `withComponentInputBinding()` binds `:id` to `id = input.required<string>()`.
- **Angular Material** – toolbar, sidenav, list, card, form-field, select, input, checkbox, chips, table, paginator, tabs, dialog, snack-bar, menu, progress bar/spinner, tooltip, icon (local icon font).

## How Angular talks to FastAPI
1. `environment.apiBaseUrl` (dev: `environment.development.ts`) → `ApiService.baseUrl`.
2. Feature services call `ApiService` (`get/post/delete/upload/blob`); components call feature services.
3. `authInterceptor` adds `Authorization: Bearer <jwt>` for URLs starting with the API base; `loadingInterceptor` drives the progress bar; `errorInterceptor` shows `error.error.detail` from the backend (`{detail, code}`) and handles 401.
4. Uploads: `FormData` + `reportProgress: true, observe: 'events'` → `HttpEventType.UploadProgress` gives the percentage. Downloads: `responseType: 'blob'` + `Content-Disposition` filename.
5. The browser enforces CORS; the backend allows the origins from `CORS_ORIGINS` and exposes `Content-Disposition`.

## Files
### Root
| File | Purpose |
|---|---|
| `src/main.ts` | bootstrap |
| `src/app/app.ts` | root component: `<app-loading/>` + `<router-outlet/>` |
| `src/app/app.config.ts` | providers: router (+input binding), HttpClient with 3 interceptors, `provideAppInitializer` that waits for `AuthService.restoreSession()` so guards know the login state on first navigation |
| `src/app/app.routes.ts` | `/login`, `/register` (guestGuard); everything else under `MainLayoutComponent` with `authGuard`: `''` dashboard, `upload`, `documents/:id`, `documents/:id/summarize`, `summaries/:id`, `history`, `settings`; `**` → `''` |
| `src/environments/*.ts` | `apiBaseUrl`; `angular.json` `fileReplacements` use the development file for `ng serve` |
| `src/styles.css` | global styles, Material font tokens, `.snack-error` |
| `angular.json` | styles: azure-blue theme, Roboto, material-icons; budgets; fileReplacements |

### `shared/models/models.ts`
Interfaces/types mirroring backend schemas: `User`, `TokenResponse`, `DocumentItem`, `Page<T>`, `Preview`, `ExtractionResult`, `Summary`, `SummaryOptions`, `GenerateRequest`, `OptionCatalog`, `Dashboard`, `UploadEvent` (discriminated union `progress | done`), unions for `SummaryType/Length/Style`, `IncludeOption`, `ProcessingStatus`, `DownloadFormat`.

### `shared/pipes`
`FileSizePipe` (`1536 → 1.5 KB`), `MarkdownPipe` (`marked.parse`; output goes through Angular's `[innerHTML]` sanitiser, so scripts/handlers in model output cannot execute), `HumanizePipe` (`section_wise → Section wise`).

### `shared/components`
- `loading/LoadingComponent` – fixed `mat-progress-bar` shown while `LoadingService.loading()`.
- `confirmation-dialog/ConfirmationDialogComponent` + `confirm(dialog, data)` helper returning `Observable<boolean>`; used for deleting documents/summaries and clearing.
- `file-upload/FileUploadComponent` – inputs `extensions`, `maxSizeMb`, `multiple`, `disabled`; output `filesSelected`; handles `dragover/dragleave/drop`, hidden `<input type=file>` + Browse button, keyboard (Enter), client-side validation (extension, empty, size) with a list of messages.

### `core/services`
| Service | Responsibility / main members |
|---|---|
| `ApiService` | `get`, `post`, `delete`, `upload`, `blob`; builds `HttpParams` ignoring empty values |
| `AuthService` | signals `user`, `isLoggedIn`; `login`, `register`, `restoreSession`, `logout`; token in `localStorage` (`docsum.token`) |
| `DocumentService` | `upload(file)` → `Observable<UploadEvent>`, `list(filters)`, `get`, `remove`, `extract`, `preview`, `dashboard` |
| `SummarizationService` | `options`, `generate`, `get`, `list`, `regenerate`, `remove`, `watch(id)` (polling), `download(id, format)` |
| `SettingsService` | `settings` signal persisted by an `effect` to `localStorage` (default type/length/style/extras) |
| `NotificationService` | `success/info/error` via `MatSnackBar` |
| `LoadingService` | request counter → `loading` computed |

### `core/interceptors`, `core/guards`
`authInterceptor`, `loadingInterceptor` (skips requests with `X-Silent`, used by polling), `errorInterceptor` (`messageOf` helper; 401 → `auth.logout()` + info toast; auth calls are shown inline by their forms); `authGuard` (redirects to `/login?returnUrl=…`), `guestGuard`.

### `layouts/main-layout`
Toolbar (brand, user menu with Settings/Log out), `mat-sidenav` – `side` mode on desktop, `over` + hamburger on mobile (`BreakpointObserver` → `toSignal`), nav links with `routerLinkActive`.

### `features`
| Component | What it does / state / interactions |
|---|---|
| `authentication/LoginComponent`, `RegisterComponent` | Reactive forms; signals `busy`, `error`, `hide`; call `AuthService`; login honours `returnUrl`; shared `auth-card.css` |
| `dashboard/DashboardComponent` | loads `/history/dashboard` into a signal; counters, recent documents/summaries, quick upload button |
| `document-upload/DocumentUploadComponent` | `queue` signal of `{file,state,percent,error,document}`; `add`, `remove`, `uploadAll` (sequential `concatMap`, per-file progress, per-file error without stopping the rest); “Extracting text…” while the server parses after 100 % transfer; a single successful upload navigates to the preview; links to Preview/Summarize |
| `document-preview/DocumentPreviewComponent` | `id` input; loads document + paginated preview (`MatPaginator`, sizes 3-20); shows type, size, pages, words, characters, warnings; **Copy text** (calls `/extract` for the full text and uses CDK `Clipboard`), **Clear document** (confirm → delete), **Continue to summarization** |
| `summarization/SummarizationComponent` | reactive form built from the backend option catalog (types, lengths, styles, models, extras); custom length field appears when length = custom; defaults from `SettingsService`; submit → `generate` → navigate to the result page; disabled when the server has no OpenAI key |
| `summary-result/SummaryResultComponent` | `id` input; `effect` starts `watch(id)` (restarts if the route param changes); progress card while pending/processing (determinate bar from `progress_done/progress_total`); failure card with *Try again*; completed view with Markdown, chips, side cards (takeaways, keywords, topics, actions, dates/figures, statistics incl. compression ratio), **Copy**, **Regenerate**, **Download** menu |
| `document-history/DocumentHistoryComponent` | tabs *Documents* / *Summaries*; filter form (name, type, from/to dates) with 300 ms debounce; `mat-table` + `mat-paginator` (server-side paging); status badges; delete dialogs; “N summaries” jumps to the Summaries tab filtered by that document |
| `settings/SettingsComponent` | edit default options (saved locally), shows account info and safe server info (max size, model, AI availability) |

## State management
No store library: (1) **auth** – `AuthService` signals; (2) **settings** – `SettingsService` signal + localStorage; (3) **loading** – counter signal; (4) **page data** – component-level signals fetched from services; (5) **server is the source of truth** for documents/summaries (history reloads after mutations).

## File-upload handling summary
Select/drop → client validation → queue (user can remove items) → *Upload* → one request per file with progress → server validation/extraction → result or error shown on the same row → Preview / Summarize.
