# Claude Code Prompt: Complete HR Portal — Micro-Frontend Application (React + Angular, Nx, Module Federation) with Extended Java Backend

## 1. Project Overview

Build the **complete, enterprise-grade HR Portal** as a **Micro-Frontend Application (MFA)** whose UI is split across **React and Angular** applications, composed at runtime with **Module Federation**, in a single **Nx monorepo**. It integrates with a **new, extended copy of the existing Java HR Portal backend**.

There are two deliverables:

1. **Frontend MFA** — application name `HR_Portal_MFA_CompleteHRPortal`
   `~/Documents/PROJECTS_TECKSTACK/FSE_Projects/HR_Portal_MFA_CompleteHRPortal`
2. **Backend** — a replica of the existing `HR_Portal_API`, renamed `Complete_HR_Portal`, extended for every feature in the catalogue (section 5)
   `~/Documents/PROJECTS_TECKSTACK/Java_Projects/Complete_HR_Portal`

The UI must be **rich, polished, enterprise-quality, with no UI glitches** (see section 10).

**Explicitly NOT required (do not create any of these):**
- Test cases / test files / test frameworks / test config in either repo.
- Monitoring / observability (Prometheus, Grafana, OpenTelemetry, tracing, dashboards).
- Deployment artifacts (new Dockerfiles, Kubernetes, CI/CD). The only container usage allowed is the same local infra compose (MySQL/Kafka/Redis) the original backend already uses.
- Documentation (no new README/markdown/API docs/guides). Do not copy the original `docs/` folder, `README.md`, `logs/`, `target/`, or `storage/` contents into the replica.

Verification (build, run, live end-to-end checks) is still mandatory — do it with throwaway scripts kept **outside** both repos (use the session scratchpad), and never leave test artifacts in the repos.

## 2. Inputs to Read First

1. **Tech references (read fully, then reuse their conventions):**
   - `~/claude-prompts/promptdo-27112026a.md` — Angular frontend prompt (standalone components, Signals, NgRx, Reactive + Template-driven forms, Angular Material/PrimeNG/CDK, ngx-translate, ngx-echarts/Chart.js, Jodit, interceptors with single-flight refresh, endpoint coverage registry, API explorer).
   - `~/claude-prompts/promptdo-27112026r.md` — React frontend prompt (Vite + TS, Redux Toolkit, Zustand, Context, TanStack Query, Axios interceptors, React Hook Form + Zod, MUI/shadcn/Bootstrap/Tailwind/Sass, Recharts/Chart.js, Motion, react-i18next, Jodit).
   Carry over their quality bars (auth refresh handling, XSS-safe rich text, lazy loading, loading/empty/error states, i18n en/te/hi, light/dark/system theme, endpoint-to-UI coverage).
   **Do not carry over** their "documentation / coverage report file / README" outputs or their "no modify backend" rule — this project explicitly modifies the (copied) backend, and the endpoint coverage registry lives only as source code + an in-app admin page.
2. **Existing backend:** `~/Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API` — 15 Spring Boot 3.4 / Java 21 services + gateway (:9080), one MySQL DB per service (Flyway), Kafka outbox, Redis, Feign/WebClient, JWT HS256, ~410 endpoints. Inspect controllers, DTOs, security config, roles/permissions seed (`auth-service` migration `V3__seed_roles_permissions.sql`), scripts (`build.sh`, `start-all.sh`, `create-databases.sh`), `.env.example`. **The source code is the source of truth; never assume.**
3. **Node/tooling:** check `node -v`/`npm -v` first and choose Nx / Angular / React / Module-Federation versions mutually compatible with the installed Node (e.g. Node 20.11 ⇒ Angular 19.x, matching Nx line, `jsdom` irrelevant since no tests). Pin versions that actually install and build.

## 3. Technology Distribution (mandatory)

| Concern | Decision |
|---|---|
| Monorepo | **Nx** (single workspace, shared libs, affected builds, module-federation generators) |
| Micro-frontends | **Module Federation** (Nx `@nx/module-federation` with webpack MF; runtime remotes manifest) |
| Host / Shell | **React** (Vite or webpack per Nx MF support — choose what builds reliably with MF and mixed Angular remotes) |
| Frontend 1 | **Angular** remotes |
| Frontend 2 | **React** remotes |
| UI libraries | **Angular Material** (Angular remotes), **MUI** (React remotes/shell), plus a **shared design system** (design tokens as CSS variables + SCSS, shared icon set, shared typography/spacing/elevation, light/dark/system theme) consumed by both frameworks so they look like one product |
| API communication | **REST** over the API gateway; one typed API layer per framework generated/shared from a single endpoint inventory |
| Server state | **TanStack Query** in React remotes/shell; **Angular services (RxJS + Signals)** in Angular remotes (TanStack Angular Query optional) |
| React state | **Redux Toolkit** (auth/session slice, permissions, cross-module UI state) |
| Angular state | **NgRx** (auth/permission mirror, complex flows) **and/or Signals** (local/derived) — no duplication of the same state |
| Backend | **Java Spring Boot** (extend the replicated services) |
| Database | **MySQL** (one DB per service, Flyway migrations) |
| Authentication | **JWT + Refresh Tokens** (existing auth-service) |
| Charts | **Recharts** (React), **ECharts via ngx-echarts** or **Chart.js/ng2-charts** (Angular) — same palette/tokens in both |

### Mixed-framework federation contract (important)
React shell must host Angular remotes safely. Define and implement one **framework-agnostic remote contract** in a shared lib, e.g.:
```
export interface RemoteApp { mount(el: HTMLElement, ctx: HostContext): Unmount; }
HostContext = { basePath, navigate(to), session (read-only accessors), onSessionChange(cb), theme, locale, toast(msg), eventBus }
```
- React remotes expose a `mount` that renders their React tree into `el` (or expose a component, but keep the same contract so the shell treats all remotes uniformly).
- Angular remotes expose a `mount` that bootstraps a standalone application (`createApplication` / `bootstrapApplication`) into `el`, wires Router to the host's base path (sub-route sync with shell URL), and returns `unmount` that destroys the app (`appRef.destroy()`), cleaning listeners/overlays.
- Shared singletons via MF `shared` config where safe (`react`, `react-dom`, `@angular/*`, `rxjs`, `zone.js` for Angular) with strict version alignment; avoid loading two copies of the same framework runtime.
- Isolate styles: CSS-variable design tokens are global; framework/component CSS must not leak between remotes (use scoped/encapsulated styles, unique class prefixes, no global resets inside remotes beyond the token layer owned by the shell). Overlays/dialogs from Angular Material and MUI must render correctly inside a remote and above the shell chrome.
- Shell owns **session**: tokens, refresh, user, roles, permissions. Remotes never implement their own login; they read the session through the `HostContext` and call APIs through the shared client (token attach + single-flight refresh handled once).
- Cross-remote communication only via the shell `eventBus` and URL — no remote imports another remote's code.
- Remotes load lazily at route level; each remote can be developed and served standalone (with a clear "open via shell" or dev-session fallback), and a failed remote must show a friendly in-shell error boundary with retry — never a blank page.

## 4. Recommended Application Split (decide, justify, finalize)

You decide the final split; the following is the recommended starting point based on feature affinity (form-heavy transactional flows → Angular; data-viz/workflow/pipeline-heavy → React). Adjust if you find a better balance, but keep **both** frameworks substantially used and record the rationale as a code comment in the workspace config (not a markdown file).

| # | App (Nx project) | Framework | Contains catalogue modules |
|---|---|---|---|
| 0 | `shell` (host) | **React** | Login/forgot/reset/change password, layout (sidebar, header, breadcrumbs, global search, notification bell, language, theme, profile menu), role-based menu, route-to-remote mapping, session/refresh, error boundaries, **S. Notifications & task inbox**, **T.** login-history/2FA-demo/session UIs |
| 1 | `mfe-self-service` | **Angular** | **A. Employee self-service** (dashboard, My Profile + change-requests, My Documents, Employee Directory) |
| 2 | `mfe-time-leave` | **Angular** | **B. Leave**, **C. Attendance**, **K. Timesheets** (weekly grid, approvals, calendars) |
| 3 | `mfe-payroll` | **React** | **D. Payroll & compensation** (salary structure, payroll runs, payslips, IT declarations, deductions, loans/advances) |
| 4 | `mfe-talent` | **React** | **E. ATS/Recruitment**, **F. Onboarding**, **G. Performance & appraisal**, **P. Exit & offboarding** (kanban pipelines, forms, approval workflows) |
| 5 | `mfe-workforce` | **React** | **I. Organization & workforce** (interactive org chart, transfers/promotions, headcount planning), **J. Projects & customers** (allocation, bench, utilization) |
| 6 | `mfe-people-services` | **Angular** | **L. Expenses**, **M. Benefits & insurance**, **H. Learning & development**, **N. Engagement & communication**, **O. Helpdesk & knowledge base** |
| 7 | `mfe-analytics` | **React** | **R. HR analytics & reporting** (interactive charts, filters, report builder, scheduled reports, Excel/PDF export) |
| 8 | `mfe-admin` | **Angular** | **Q. HR administration & configuration** + **Super Admin console** (section 7) + role/permission/user management, audit logs, feature toggles, API/endpoint-coverage explorer |

Shared Nx libraries (framework-agnostic or per-framework as needed): `design-tokens`, `ui-react` (MUI wrappers/patterns), `ui-angular` (Material wrappers/patterns), `api-contract` (endpoint inventory + DTO types), `api-client-react`, `api-client-angular`, `session` (agnostic singleton), `remote-contract`, `i18n` (shared message catalogs for en/te/hi), `utils` (dates, money, permissions helpers), `authz` (role/permission constants mirrored from backend seed).

## 5. Feature Catalogue (implement ALL; backend + UI)

> The links/images in the original catalogue were design inspiration only (Dribbble/ADP/SAP-style HR dashboards, leave dashboards, attendance trackers, ATS pipelines, performance dashboards, org charts, workforce analytics, offboarding checklists). Aim for that visual quality. Use real backend data — no hard-coded API data.

**A. Employee self-service portal** — *Employee dashboard:* personalized welcome, profile-completion %, upcoming holidays & birthdays, leave balance summary, attendance summary, upcoming meetings/events, pending approvals/tasks, recent announcements, quick actions/shortcuts. *My Profile:* personal, contact, emergency contacts, family & dependents, education, employment history, skills & certifications, bank details, tax info, profile photo upload, edit-profile requests + approval. *My Documents:* upload personal docs, download employment docs, offer/appointment letter, ID/address proof, education certificates, experience letters, salary documents, document-expiry reminders. *Employee Directory:* search; filter by department/location/designation; profile cards; contact details; reporting manager; team members; availability; organization hierarchy.

**B. Leave management** — apply leave; casual, sick, earned/privilege, paid/unpaid, maternity/paternity, bereavement, compensatory off, WFH requests, half-day, short leave; cancellation; modification; balance; accrual & carry-forward; encashment; leave calendar; team leave calendar; holiday calendar; approval workflow (multi-level manager approval + HR approval); history; leave-policy configuration; balance adjustment; automatic balance calculation; notifications & reminders.

**C. Attendance & time tracking** — daily attendance; clock-in/out; check-in/out history; working-hours calc; break duration; late arrivals; early departures; missing-punch requests; regularization; overtime; shift management (flexible, night, rotational); weekend working; WFH attendance; on-duty requests; biometric integration **simulation**; attendance calendar; monthly reports; manager approvals; payroll attendance integration.

**D. Payroll & compensation** — *Salary management:* structure configuration, basic, HRA, special/conveyance/medical allowance, other earnings, variable pay, bonus, incentives, revisions, history. *Payroll processing:* monthly run, employee-wise and department-wise payroll, attendance-based salary, LOP deductions, overtime, arrears, adjustments, payroll approval, processing history. *Employee payroll services:* monthly payslips, annual salary statement, IT declarations, investment-proof submission, tax projections, tax deductions, Form 16 management, salary-revision letters, bonus statements. *Deductions & benefits:* PF, ESI, Professional Tax, Income Tax/TDS, gratuity estimates, employee loans, salary advances, loan repayment schedules. **Use configurable tax/statutory rules (data-driven, editable in admin), never hard-coded rates, and label payroll calculations clearly as demo calculations unless validated.**

**E. Recruitment & ATS** — job requisition creation; openings; job descriptions; department-wise vacancies; candidate registration; resume upload; resume parsing (simple/simulated extraction clearly marked); candidate database; search; skills-based filtering; candidate pipeline (kanban); application tracking; interview scheduling; panel assignment; interview feedback; technical assessment; HR interview; selection; rejection management; offer-letter generation; offer accept/reject; candidate communication; recruitment analytics; hiring cost & time-to-hire reports.

**F. Employee onboarding** — new-employee registration; pre-joining formalities; personal details & document collection; identity / education / previous-employment verification status; offer acceptance; employment agreement; employee-ID generation; department & manager assignment; asset allocation; laptop/access provisioning checklist; email-account checklist; induction schedule; training assignments; probation tracking; onboarding completion tracking.

**G. Performance & appraisal** — review cycles; self-evaluation; manager evaluation; peer reviews; 360° feedback; goal setting; OKRs; KPI tracking; KRAs; quarterly/half-yearly/annual reviews; ratings; manager feedback; strengths & improvement areas; career development plans; promotion recommendations; salary-revision recommendations; performance history; appraisal approval workflows; analytics; calibration & rating distribution.

**H. Learning & development** — training catalog (technical, soft skills, mandatory compliance); enrollment; learning paths; training calendar; internal sessions; external programs; video learning; materials; assessments & quizzes; certifications + expiry reminders; completion tracking; skill-gap analysis; employee skill matrix; training feedback; learning analytics.

**I. Organization & workforce** — company; business units; departments; teams; designations; job levels; locations & branches; reporting hierarchy; **interactive org chart**; employee-manager mapping; team allocation; workforce planning; transfers; internal movements; promotions; role changes; headcount planning; employee-strength reports; department-wise workforce analytics.

**J. Projects & customers** — customers & contacts; project creation/description/managers/members; allocation; employee availability; start/end dates; budgets; billing info; allocation %; resource utilization; status tracking; milestones; timelines; skills-based allocation; bench management; customer-wise employee mapping; project-wise workforce reports.

**K. Timesheets** — daily/weekly/monthly; project-wise; task-wise hours; billable/non-billable; leave & holiday integration; submit/modify; manager approval; rejection; resubmission; missing-timesheet reminders; locking; utilization reports; project-effort reports.

**L. Expenses & reimbursements** — claims (travel, food, accommodation, transportation, internet/mobile, medical, fuel); receipt upload; categorization; expense-policy configuration; submission; manager approval; finance approval; rejection; reimbursement tracking; history; monthly reports.

**M. Benefits & insurance** — health-insurance details; employee/dependent coverage; policy details; insurance-card download; renewal reminders; wellness, meal, transport, flexible benefits; enrollment; eligibility; utilization reports.

**N. Engagement & communication** — announcements; internal news; birthdays; work anniversaries; recognition; rewards & badges; surveys (engagement/satisfaction); polls & voting; feedback; suggestion box; team & company events; internal communication; discussion forums; appreciation posts.

**O. Helpdesk & HR support** — tickets (HR, payroll, leave, attendance, profile-correction, IT support, asset requests); assignment; categorization; priority; SLA tracking; escalation; comments; attachments; history; resolution feedback; FAQ; knowledge base.

**P. Exit & offboarding** — resignation + reason + approval; notice-period calculation & waiver; last working day; exit-interview scheduling & feedback; knowledge-transfer checklist; project handover; asset & laptop return; access-revocation checklist; department/finance/HR clearance; full-and-final settlement; pending salary; leave encashment; experience & relieving letters; exit history; alumni management.

**Q. HR administration & configuration** — employee master; department/designation/location config; holiday, leave-policy, attendance-policy, shift config; salary components; payroll config; approval hierarchy; workflow config; email / notification / document templates; company policies; user/role/permission management; system settings; application configuration; feature toggles; audit logs; data import/export.

**R. HR analytics & reporting** — KPIs: total/active/inactive employees, new joiners, exits, attrition, retention, department-wise headcount, gender & age distribution, attendance trends, leave utilization, absenteeism, payroll cost, salary distribution, performance distribution, training completion, recruitment funnel, time-to-hire, project resource utilization, engagement, expense analysis, turnover trends. Support: interactive charts, date-range / department / employee filters, **export to Excel and PDF**, **custom report builder**, **scheduled reports**.

**S. Notifications & tasks** — in-app + email notifications; reminders (approval, leave, attendance, timesheet, birthday, anniversary, payroll, document expiry, training, pending tasks); notification preferences; read/unread; history; **centralized task inbox**.

**T. Security & access** — login/logout; employee registration; forgot/reset/change password; JWT + refresh management; RBAC + permission-based access; multi-role; session management; account lockout; password policy; 2FA (demo); login history; audit trails; sensitive-field masking; secure document access; data-access restrictions; admin-activity tracking.

### Roles (seed in backend, enforce in UI + API)
| Role | Access |
|---|---|
| Super Admin | Entire application |
| HR Admin | HR configuration and employee management |
| HR Executive | Employee records and HR operations |
| Payroll Admin | Payroll and salary |
| Finance Admin | Expenses and reimbursements |
| Department Manager | Team and department |
| Project Manager | Projects and timesheets |
| Recruiter | Recruitment and onboarding |
| Employee | Own profile and self-service |
| IT Admin | Assets and IT support |

Role-based experience: menu items, routes, remotes, dashboard widgets, and actions must differ by role/permission. A user with several roles gets the union. Frontend checks are UX only; **backend authorization is authoritative** (verify each new endpoint with `@PreAuthorize`/permission checks consistent with the existing services, and live-test that a forbidden role gets 403).

## 6. Backend: Replicate and Extend

1. **Replicate** `Java_Projects/HR_Portal_API` → `Java_Projects/Complete_HR_Portal` (source, poms, scripts, infra compose, `.env.example`; exclude `target/`, `logs/`, `storage/` data, `docs/`, README). Rename artifact/group/module names and any "hr-portal" identifiers where appropriate; keep package structure sensible.
2. **Isolate from the original** so both can run side by side without clashes:
   - New gateway/service ports in a free range **below 32768** (avoid the Linux ephemeral range — e.g. gateway `29080`, services `29101+`; verify each is free with `ss -ltn`).
   - New DB names with a distinct prefix (e.g. `chr_<service>_db`) and a new Flyway history; new Kafka topic names/prefix and consumer-group ids; new Kafka/Redis host ports in compose; distinct JWT secret / encryption key / storage root; distinct compose project name.
   - Re-create `.env` from the replica's `.env.example`. If you need the MySQL credentials the original uses, copy them from the original project's real `.env` into the new git-ignored `.env`; if the auto-mode classifier blocks that, stop and ask me to supply/run it rather than working around it.
3. **Gap analysis (first):** produce an in-session table mapping every catalogue bullet (A–T) to existing endpoints. Existing services cover roughly: auth/roles/users, employee (+details, directory), organization structure, leave, attendance (+requests), holiday, payroll (runs, salary), tax, performance, projects/customers, timesheets (+reports), exit, documents, notifications, reporting/dashboard. Anything without an endpoint → add or modify.
4. **Extend existing services** as needed, e.g.: employee-service (emergency contacts, dependents, education, employment history, skills/certifications, bank & tax info, profile-change requests with approval, profile photo, availability); leave-service (comp-off, WFH, short leave, encashment, modification, multi-level approval, accrual/carry-forward, balance adjustment); attendance-service (shifts incl. night/rotational, overtime, missing punch, on-duty, biometric simulation endpoint, payroll feed); payroll-service (salary revisions, arrears, adjustments, department-wise runs, loans/advances/repayment schedules, bonus statements, revision letters, configurable statutory rules, Form 16 records); organization-service (job levels, business units, branches, transfers/internal movements/role changes, headcount & workforce plans, org-chart tree endpoint); project-service (milestones, budgets/billing, allocation %, bench, utilization, skills-based allocation); timesheet-service (locking, resubmission, reminders); exit-service (notice calc/waiver, clearances, F&F, letters, alumni); document-service (templates, expiry tracking, secure access); notification-service (preferences, task inbox, reminder schedulers); reporting-service (every analytics KPI in R, custom report definitions, scheduled reports, Excel/PDF export endpoints); performance-service (360°, OKR/KPI/KRA, calibration, promotion/salary recommendations, career plans).
5. **Add new services** for modules with no home today, following the exact conventions of the existing ones (Flyway V1 baseline + V2 audit protection + later migrations, `@Column` explicit names, outbox + idempotent consumers, Feign/WebClient with `HrWebClient.as(token, cid)` pattern, per-service DB, gateway route, `start-all.sh`/`stop-all.sh`/`create-databases.sh` registration):
   - `recruitment-service` (E), `onboarding-service` (F), `learning-service` (H), `expense-service` (L), `benefits-service` (M), `engagement-service` (N), `helpdesk-service` (O, incl. assets & IT requests), `admin-config-service` (Q: workflow/approval hierarchy config, templates, company policies, feature toggles, system settings, data import/export). Merge or split sensibly, but every catalogue bullet must have a backend home.
6. **Auth/security:** seed the 10 roles and a full permission matrix for all new modules; keep JWT + refresh; add/verify account lockout, password policy, login history, session listing/revoke, 2FA-demo, sensitive-field masking, admin-activity audit; keep gateway as the single entry point. Do not weaken existing security.
7. **Super Admin management endpoints** (support section 7): full CRUD for employees/members, assign/unassign roles, assign employees to projects and customers, manage departments/designations/locations/teams, manage users (activate/deactivate/lock/reset password), manage roles/permissions — transactionally consistent across services (use the existing outbox/saga conventions for cross-service effects, e.g. creating an employee also provisions a user account when requested).
8. **Data & seeding:** Flyway for schema and reference/seed data; a idempotent seeding script (outside the repos or under `scripts/` as a plain shell script — no docs) that creates the demo users, matching employee records, departments, designations, locations, a few customers/projects/allocations, leave types/policies, holidays, shifts, salary components, and a small amount of sample transactional data so every dashboard/chart/page shows real content on first login. Mark all seeded payroll/statutory numbers as demo values.
9. Always `mvn clean package`. All services must start via the replica's `start-all.sh` and be healthy.

## 7. New App-in-MFA: Super Admin Console (role-gated)

Within `mfe-admin`, and only for `SUPER_ADMIN` (and sub-sections for HR Admin where sensible), provide **one navigation option, "Administration / People & Access"**, containing:

- **Employees / Members**: full CRUD (create with multi-step Reactive form, edit, view, deactivate/reactivate/delete where backend allows), search, filters, server-side pagination, bulk actions, import/export.
- **Role assignment**: add/remove roles for a user/employee, multi-role support, effective-permission preview.
- **Project assignment**: assign/unassign employees to projects with allocation %, dates, role in project.
- **Customer assignment**: link employees/projects to customers; create/edit customers & contacts.
- **Org structure**: departments, designations, locations/branches, teams, reporting-manager mapping.
- **Users & access**: activate/deactivate/lock/unlock, reset password, view login history & sessions, revoke sessions.
- **Roles & permissions** matrix editor, feature toggles, system settings, audit-log viewer, admin-activity tracking.
- **Endpoint coverage / API explorer** (admin only): inventory of backend endpoints with module, method, path, auth/permission requirement, related frontend page, and a controlled "try it" executor that never bypasses authentication or authorization.

All changes made here must persist through the backend (new/modified endpoints as needed) and be reflected immediately in the other micro-frontends (e.g. a newly created user can log in; a newly assigned project appears in that employee's allocation and timesheet project list).

## 8. Seed Users (create, verify by login, and report at the end)

All passwords: **`Pass@123`** (must satisfy the password policy; adjust the policy only if it rejects this value). Create a matching employee record for each.

| Username | Role |
|---|---|
| `abhigadili` | Super Admin |
| `hradmin` | HR Admin |
| `hrexecutive` | HR Executive |
| `payrolladmin` | Payroll Admin |
| `financeadmin` | Finance Admin |
| `deptmanager` | Department Manager |
| `projectmanager` | Project Manager |
| `recruiter` | Recruiter |
| `employee` | Employee |
| `itadmin` | IT Admin |

Also create a few extra `Employee` users reporting to `deptmanager` so team views, approvals, org chart, and analytics have meaningful data. Do not hard-code these credentials in committed frontend source; they live in the seed script/DB only.

## 9. Cross-Cutting Frontend Requirements

- **Auth:** JWT + refresh; shell-owned; single-flight refresh with no loop; expired-session redirect preserving return URL; protected routes + role/permission guards in the shell and inside remotes; unauthorized (403) and not-found pages; remembered-session behaviour consistent across remotes; logout clears session everywhere (broadcast through the event bus).
- **API layer:** one endpoint inventory (`api-contract` lib, derived from the backend controllers) feeding typed clients for React and Angular; environment-driven gateway base URL (no hard-coded host, no assumption of port 8080); consistent error mapping and toasts; timeouts; no HTTP calls inside templates/components directly (hooks/services only).
- **Endpoint coverage:** every usable backend endpoint (existing + new) must be reachable from a real UI workflow, or listed with the exact reason in the in-app admin coverage page (source-code registry only, no separate doc files). Do not count a client method as "integrated" unless a page/action uses it.
- **Forms:** React Hook Form + Zod in React remotes; Angular Reactive Forms (and Template-driven where simple) in Angular remotes; server-side validation errors mapped onto fields.
- **Tables:** server-side pagination/sort/filter, column visibility, sticky headers, row selection, bulk actions, skeletons, empty states, CSV/Excel export where relevant.
- **Charts:** interactive, responsive, tooltips/legends, loading/empty/error states, palette from design tokens, valid in light and dark themes.
- **Rich text:** Jodit (or equivalent) with sanitized output for announcements, policies, review/exit comments, templates.
- **Files:** upload/download with progress and toasts; document access always through authorized backend endpoints.
- **i18n:** English (default), Telugu, Hindi across shell and all remotes via one shared catalog structure; locale-aware dates/numbers/currency; persisted choice propagated to all remotes live; no hard-coded UI strings; Telugu/Hindi glyphs render correctly.
- **Theming:** light/dark/system, persisted, applied consistently across MUI, Angular Material and shared components via tokens; accessible contrast.
- **Animations:** subtle (route/remote transitions, sidebar, dialogs, cards, expand/collapse); respect `prefers-reduced-motion`.
- **Performance:** lazy remotes and routes, shared framework singletons, debounced search, query caching, lazy charts, no duplicate requests, proper unsubscribe/unmount cleanup.

## 10. UI Quality Bar ("very rich design, no UI glitches")

- A cohesive, modern enterprise look across React and Angular remotes (identical spacing scale, radii, elevation, typography, iconography, form-field and table styling). A user must not be able to tell where one framework ends and the other begins.
- Rich dashboards per role (KPI cards, trend sparklines, charts, activity feeds, calendars), kanban pipelines (ATS, onboarding, helpdesk), interactive org chart, weekly timesheet grid, leave/attendance calendars, payslip viewer with print/download, report builder, drag-and-drop where it genuinely helps.
- Loading skeletons, empty states with guidance, error states with retry, success/failure toasts (deduplicated) everywhere.
- Fully responsive (desktop, laptop, tablet, mobile): collapsible sidebar/drawer, no horizontal page overflow, no overlapping elements, dialogs/menus/date-pickers positioned correctly inside remotes, no layout shift on remote load, no flash of unstyled content, no console errors/warnings in normal use, no dead buttons, no blank screens.
- Verify visually with a real browser (Playwright, scripts kept outside the repos) at several viewport sizes, in light and dark, in all three languages, for every role — and fix what you find.

## 11. Delivery Workflow

1. **Environment & backend inspection** — Node/npm, Java/Maven, MySQL/Kafka/Redis availability; read both reference prompts; inventory the existing backend; produce the gap-analysis table.
2. **Replicate backend** to `Complete_HR_Portal`, isolate ports/DBs/topics, get the *unmodified* replica building and running first.
3. **Backend extension** — existing-service changes, new services, security/roles/permissions, super-admin endpoints, seed script. Build with `mvn clean package`; start all; smoke-test new endpoints via curl through the gateway with real role tokens (including negative/403 checks).
4. **Nx workspace** — create the monorepo, shared libs, shell, remotes, MF config, remote contract, design tokens; prove one React remote and one Angular remote render inside the shell before building features.
5. **Auth & shell** — login/refresh/guards/layout/menu/theme/i18n/notifications/search.
6. **Feature remotes** — implement in this order: self-service → time & leave → payroll → talent → workforce → people-services → analytics → admin/super-admin. After each remote: build, load in shell, live-test against the real backend.
7. **Endpoint coverage pass** — close gaps, finalize the in-app coverage registry/API explorer.
8. **Final verification** — all remotes and the shell build; shell + all remotes served together; log in as **every seeded user** and exercise representative flows end-to-end in a real browser (e.g. Super Admin creates an employee + user, assigns role/project/customer, that user logs in and sees it; employee applies leave → manager approves → balance/calendar/dashboard update; timesheet submit/approve; payroll run → payslip; requisition → candidate → offer; expense claim → manager → finance; helpdesk ticket lifecycle; resignation → clearance → relieving letter; analytics export). Fix every defect found; keep notes of bugs the live tests caught.
9. **Cleanup** — remove scratch/test artifacts from both repos; ensure `.env` files are git-ignored and no secrets are committed.

## 12. Final Report (in chat, not a file)

When finished, tell me:
- The final app split (which technology for which application, and why), ports, and how to start everything (backend infra + services, then shell + remotes) with exact commands.
- The seeded username/role table with the password.
- What was added/changed in the backend (new services, endpoints count, tables), and anything simulated (biometric, resume parsing, 2FA, statutory/payroll numbers).
- What was verified live vs. only built, and any known limitations.

## 13. Principles

- Be pragmatic about scope but never leave a catalogue module as a placeholder; if something is intentionally simulated, label it in the UI.
- Source code is the source of truth; never invent endpoints or response fields.
- Treat existing backend gotchas as given: always `mvn clean package`; use `HrWebClient.as(token, cid)` for WebClient calls; explicit `@Column(name=...)` where naming strategy splits letters/digits; avoid MySQL reserved words (e.g. `sensitive`); use Flyway repair/reset flags rather than raw deletes on `flyway_schema_history`; keep statutory values configurable.
- Do not delegate content generation to parallel background agents; build modules directly and sequentially, verifying as you go.
- No tests, no monitoring, no documentation, no deployment work.

Begin by checking the environment and inspecting the existing `HR_Portal_API` backend and the two reference prompts, then proceed through the workflow without waiting for further input.
