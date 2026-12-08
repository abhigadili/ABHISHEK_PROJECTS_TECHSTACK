# Claude Code Prompt — EMS-NextJS (Complete Next.js Employee Management System)


# 1. Project Overview

Create a complete, professional Employee Management System (EMS) using Next.js as the frontend application and the previously developed Express.js/Node.js EMS application as the backend.

**Project Name:** `EMS-NextJS`

## Project Locations

**Existing Backend:**
```text
~/Documents/NodeJS_Projects/EMS-ExpressJS
```

**New Next.js Frontend:**
```text
~/Documents/NextJS_Projects/EMS-NextJS
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js |
| React | React supported by selected Next.js version |
| Language | TypeScript |
| Rendering | Server Components + Client Components |
| Routing | Next.js App Router |
| Styling | Tailwind CSS + Material UI where appropriate |
| API Communication | Native Fetch + Axios where justified |
| Backend | Existing Express.js / Node.js |
| Database | Existing MySQL through Express.js |
| Form Management | React Hook Form |
| Validation | Zod |
| State Management | Context API + Redux Toolkit where justified |
| Server State | Server-side fetching + appropriate caching |
| Charts | Recharts |
| Unit Testing | Vitest + React Testing Library |
| E2E Testing | Playwright |

Use the latest stable, mutually compatible versions of Next.js, React, and TypeScript available at implementation time.

Use the **Next.js App Router** as the primary routing architecture.

Do not use the Pages Router for the main application. Explain Pages Router concepts separately in the learning documentation for completeness.

## Mandatory Project Rules

- Create only a Next.js frontend application.
- Do not create another Express.js backend.
- Do not create another MySQL database.
- Do not modify the existing backend unless explicitly approved.
- Do not reference or depend on any other frontend project.
- Do not compare this project with Angular or React-only applications.
- Use the existing Express.js backend as the single source of truth for business logic, authentication, authorization, validation, and database persistence.
- Next.js must communicate with the existing Express.js APIs.
- Do not connect Next.js directly to the existing MySQL database unless explicitly approved.
- Do not put backend secrets or private API credentials in client-side code.

---

# 2. Mandatory Existing Backend Inspection if not done in previous request. If it is done, please ignore

Before creating the Next.js application, inspect:

```text
~/Documents/NodeJS_Projects/EMS-ExpressJS
```

Inspect the following:

1. Backend `package.json`.
2. Express.js architecture.
3. MySQL database configuration.
4. Environment variables.
5. Authentication implementation.
6. JWT/session implementation.
7. Access-token and refresh-token behavior.
8. Role-based authorization.
9. API routes.
10. Controllers.
11. Services.
12. Repositories.
13. Database models.
14. Request validation.
15. Response structures.
16. Error handling.
17. Swagger/OpenAPI documentation.
18. Profile-picture upload and retrieval.
19. Employee management APIs.
20. Department and designation APIs.
21. Attendance APIs.
22. Leave management APIs.
23. Organization chart APIs.
24. Notification APIs.
25. Dashboard APIs.
26. Reporting APIs.
27. User and role management APIs.

## Backend Integration Requirements

Identify actual endpoints, HTTP methods, request parameters, response structures, authentication requirements, and permissions.

Do not invent API endpoints.

Verify:

- API base URL.
- Authentication mechanism.
- Cookie or token handling.
- Token expiration.
- Refresh-token behavior.
- Logout behavior.
- Pagination.
- Filtering.
- Sorting.
- Search.
- File upload and download.
- Error response structures.
- Role and permission rules.

Create:

```text
docs/backend-api-integration.md
```

Include:

- Existing backend location.
- API base URL.
- Authentication mechanism.
- API modules.
- Endpoint documentation.
- Request and response contracts.
- Authorization requirements.
- File upload behavior.
- Known limitations.
- Missing APIs.

If an API is missing, document it and propose the smallest required backend enhancement.

Do not modify the existing backend without approval.

---

# 3. Next.js Project Initialization

Create the project:

```text
~/Documents/NextJS_Projects/EMS-NextJS
```

Configure:

- Next.js with App Router.
- TypeScript.
- Strict TypeScript mode.
- Tailwind CSS.
- ESLint.
- Prettier.
- Environment variables.
- Responsive UI.
- Production build.
- Testing.
- API integration.

Use the `src/` directory.

Use `app/` as the App Router directory.

Create a clean, feature-based application architecture.

## Initial Project Requirements

Please consider registration page as per previous prompts for this project as well.

- Configure `layout.tsx`.
- Configure root `page.tsx`.
- Configure `loading.tsx`.
- Configure `error.tsx`.
- Configure `not-found.tsx`.
- Configure `global-error.tsx`.
- Configure metadata.
- Configure global styles.
- Configure application providers.
- Configure API clients.
- Configure authentication.
- Configure route protection.
- Configure reusable components.

Use Server Components by default.

Add `"use client"` only when browser-side interactivity or client-side APIs are necessary.

Do not turn the entire application into a Client Component.

---

# 4. Next.js Concepts — Mandatory Coverage

This application must demonstrate Next.js concepts from beginner to advanced levels through actual EMS functionality.

## 4.1 Next.js Fundamentals

Implement and document:

- What Next.js is.
- Next.js architecture.
- Next.js project structure.
- App Router.
- File-system-based routing.
- React Server Components integration.
- Server-side rendering.
- Static generation.
- Incremental Static Regeneration.
- Hybrid rendering.
- Full-stack capabilities.
- Build process.
- Development server.
- Production server.
- Environment configuration.
- TypeScript integration.
- CSS and styling.
- Asset management.
- Font optimization.
- Image optimization.
- Metadata management.

Document how Next.js handles routing, rendering, data fetching, caching, and server-side execution.

## 4.2 App Router

Use the App Router throughout the application.

Cover:

- `app/` directory.
- `layout.tsx`.
- `page.tsx`.
- `template.tsx`.
- `loading.tsx`.
- `error.tsx`.
- `global-error.tsx`.
- `not-found.tsx`.
- `default.tsx`.
- `route.ts`.
- `head`/metadata conventions appropriate to the selected version.
- Root layout.
- Nested layouts.
- Shared layouts.
- Route-level layouts.
- Templates.
- Loading UI.
- Error UI.
- Not-found UI.
- Route groups.
- Private folders.
- Parallel routes.
- Intercepting routes.

Implement appropriate concepts in the EMS application rather than creating unnecessary route files just to demonstrate syntax.

## 4.3 All Major Routing Patterns

Implement and document the following routing patterns.

### A. Static Routes

Examples:

```text
/login
/register
/dashboard
/employees
/departments
/attendance
/leaves
/reports
```

### B. Dynamic Routes

Examples:

```text
/employees/[id]
/employees/[id]/edit
/departments/[id]
/leaves/[id]
```

Use route parameters to retrieve actual employee, department, and leave records.

### C. Nested Routes

Examples:

```text
/employees/[id]/profile
/employees/[id]/attendance
/employees/[id]/leave-history
/employees/[id]/job-history
```

Use nested layouts where appropriate.

### D. Catch-All Routes

Demonstrate:

```text
/docs/[...slug]
```

Use a suitable documentation or help section if useful.

### E. Optional Catch-All Routes

Demonstrate:

```text
/help/[[...slug]]
```

Implement a useful help or documentation navigation scenario.

### F. Route Groups

Demonstrate:

```text
app/
├── (auth)/
│   ├── login/
│   └── forgot-password/
├── (dashboard)/
│   ├── dashboard/
│   ├── employees/
│   └── attendance/
```

Route groups must not affect the URL.

Use separate layouts for authentication and dashboard areas.

### G. Private Folders

Demonstrate folders prefixed with `_` for organizing non-route implementation files.

### H. Parallel Routes

Use named slots (`@slot`) where multiple independent route sections need to render simultaneously.

Potential EMS use cases:

- Dashboard with independently loaded widgets.
- Employee details with activity and summary panels.
- Notifications and contextual content.

Demonstrate:

- Named slots.
- Parallel route layouts.
- Default components.
- Slot navigation behavior.
- Independent loading and error handling where supported.

### I. Intercepting Routes

Demonstrate intercepting route conventions:

- `(.)`
- `(..)`
- `(..)(..)`
- `(...)`

Implement a practical employee-details modal opened from the employee listing.

Requirements:

- Opening an employee from the listing can display an intercepted modal.
- Direct navigation to the employee URL must display a full employee details page.
- Browser back navigation should close the modal and restore the listing.
- Refreshing the modal URL must work correctly.

### J. Programmatic Navigation

Demonstrate:

- `Link`.
- `useRouter`.
- `usePathname`.
- `useSearchParams`.
- `useParams`.
- `redirect`.
- `permanentRedirect`.
- `notFound`.
- `useSelectedLayoutSegment`.
- `useSelectedLayoutSegments`.

Use navigation functions in appropriate Server or Client Component contexts.

### K. Query Parameters

Implement:

```text
/employees?page=1&limit=10&search=john&department=IT&sort=name
```

Requirements:

- Preserve filters in URL.
- Support pagination.
- Support sorting.
- Support search.
- Support date-range filtering.
- Support shareable filtered URLs.

Use server-side search parameter handling where appropriate.

### L. Route Handlers

Implement Next.js Route Handlers using `route.ts`.

Demonstrate:

- GET.
- POST.
- PUT.
- PATCH.
- DELETE.
- Request.
- Response.
- NextRequest.
- NextResponse.
- Request headers.
- Cookies.
- Query parameters.
- Dynamic route parameters.
- JSON responses.
- File responses.
- Error handling.
- HTTP status codes.

Use Route Handlers as a controlled server-side integration layer or Backend-for-Frontend (BFF) where appropriate.

Do not duplicate the Express.js business logic.

---

# 5. Server Components and Client Components

This is one of the most important parts of the application.

Use Server Components by default and Client Components only where required.

## 5.1 Server Components

Implement practical Server Components for:

- Dashboard page.
- Employee listing.
- Employee details.
- Department listing.
- Department details.
- Reports.
- Organization hierarchy.
- Initial server-side data retrieval.
- Server-side metadata generation.

Cover:

- Server Component fundamentals.
- Default Server Components.
- Server-side rendering.
- Server-side data fetching.
- Server-only modules.
- Server environment variables.
- Server-side authentication.
- Server-side authorization.
- Async Server Components.
- Data fetching directly inside Server Components.
- Passing serializable props to Client Components.
- Server Component composition.

Requirements:

- Fetch protected employee data on the server.
- Validate user authentication on the server.
- Validate permissions before returning sensitive data.
- Avoid exposing private API URLs or secrets to the browser.
- Do not send unnecessary sensitive data to Client Components.

## 5.2 Client Components

Implement Client Components for:

- Login forms.
- Interactive employee forms.
- Dynamic field arrays.
- Search and filters.
- Modal dialogs.
- Dropdown menus.
- Tabs.
- Interactive charts.
- Attendance actions.
- Leave application forms.
- Notifications.
- Date pickers.
- File uploads.
- Browser-specific functionality.

Cover:

- `"use client"`.
- Client-side state.
- `useState`.
- `useEffect`.
- `useContext`.
- `useRef`.
- `useReducer`.
- `useMemo`.
- `useCallback`.
- Browser APIs.
- Event handlers.
- Client-side navigation.
- Client-side form validation.

## 5.3 Server and Client Component Composition

Demonstrate:

- Server Component rendering Client Components.
- Client Components receiving Server Component-compatible props.
- Passing server-fetched data to client components.
- Server Component children composition.
- Provider placement.
- Server-only code boundaries.
- Client-only code boundaries.
- Serializable props.
- Component hydration.
- Hydration mismatch prevention.

Avoid placing `"use client"` at the root layout unless absolutely necessary.

## 5.4 Server and Client Component Limitations

Document:

- What Server Components can do.
- What Client Components can do.
- What cannot be imported into a Client Component.
- Why browser APIs cannot run during server rendering.
- Why event handlers cannot be passed as ordinary serializable props from Server Components.
- How to handle interactive components.
- How to avoid hydration errors.

---

# 6. Rendering Strategies

Implement and document all major rendering strategies supported by the selected Next.js version.

## 6.1 SSR — Server-Side Rendering

Implement SSR for:

- Employee details.
- Employee listings with dynamic filters.
- Attendance reports.
- Leave approval details.
- User-specific dashboard information.

Requirements:

- Fetch data on the server for each relevant request.
- Render HTML on the server.
- Support dynamic request-dependent information.
- Handle authentication and authorization.
- Handle server-side API failures.
- Demonstrate dynamic rendering configuration where appropriate.

Explain:

- SSR fundamentals.
- Request-time rendering.
- Server-side data fetching.
- Dynamic rendering.
- SSR benefits.
- SSR limitations.
- When SSR is appropriate.

Do not assume every Server Component automatically means uncached request-time SSR.

## 6.2 SSG — Static Site Generation

Implement static generation for suitable public or non-sensitive pages, such as:

- Help documentation.
- Public information pages.
- Static policy pages.
- Static onboarding guides.

Demonstrate:

- Build-time page generation.
- Static rendering.
- Static content.
- `generateStaticParams`.
- Static metadata.

Never statically generate sensitive employee information or user-specific authenticated data.

## 6.3 ISR — Incremental Static Regeneration

Implement ISR for appropriate content that does not need immediate real-time updates.

Potential examples:

- Public help content.
- Non-sensitive organization information.
- Static reference data, if suitable.

Demonstrate:

- Time-based revalidation.
- On-demand revalidation.
- `revalidatePath`.
- `revalidateTag`.
- Tag-based invalidation.
- Revalidation behavior.

Use the current Next.js caching APIs and configuration model.

## 6.4 Dynamic Rendering

Implement dynamic rendering for:

- Authenticated dashboards.
- User-specific employee information.
- Attendance information.
- Leave approvals.
- Personalized reports.

Demonstrate request-dependent rendering and appropriate dynamic APIs.

## 6.5 Streaming

Implement streaming for:

- Dashboard widgets.
- Employee listing sections.
- Reports.
- Organization hierarchy.

Cover:

- Streaming SSR.
- React Suspense.
- `loading.tsx`.
- Suspense boundaries.
- Async Server Components.
- Independent loading sections.
- Streaming fallback UI.

Avoid blocking an entire page when independent sections can load separately.

## 6.6 Partial Prerendering

If the selected stable Next.js version supports Partial Prerendering (PPR), implement and document a practical demonstration.

Explain:

- Static shell.
- Dynamic content.
- Suspense boundaries.
- Streaming dynamic sections.
- Supported configuration and limitations.

Do not rely on experimental features unless their stability and support are explicitly documented.

---

# 7. Data Fetching and Server-Side Data Access

Implement a centralized server-side data-access architecture.

## 7.1 Server-Side Fetching

Use native `fetch` in Server Components and server-only modules where practical.

Implement:

- Server-side GET requests.
- POST requests where appropriate.
- Query parameters.
- Dynamic route parameters.
- Authentication headers.
- Cookie forwarding.
- Request cancellation and timeouts.
- Error handling.
- Response validation.
- Type-safe response handling.

Create server-side services such as:

```text
src/lib/server/
├── api-client.ts
├── auth.ts
├── employees.ts
├── departments.ts
├── attendance.ts
├── leaves.ts
├── organization.ts
├── dashboard.ts
├── reports.ts
└── notifications.ts
```

Use `server-only` to prevent accidental client imports of private server modules.

## 7.2 Client-Side Data Fetching

Use client-side fetching only where interactivity or browser-driven updates are required.

Demonstrate:

- Fetch API.
- Axios where appropriate.
- Loading states.
- Error states.
- Request cancellation.
- Search.
- Debouncing.
- Pagination.
- Mutations.
- Refetching.
- Optimistic UI where safe.

## 7.3 Server-Side Data Access Layer

Create a reusable data-access layer.

Responsibilities:

- Authenticate users.
- Verify permissions.
- Call the existing Express.js APIs.
- Validate backend responses.
- Normalize data where appropriate.
- Handle API failures.
- Avoid exposing private configuration.
- Return only the information required by the UI.

Do not use direct database queries.

Do not put database credentials in Next.js.

## 7.4 Server Actions

Implement Server Actions using `"use server"`.

Demonstrate:

- Server Action fundamentals.
- Form submission.
- Server-side validation.
- Authentication.
- Authorization.
- Form state.
- Error handling.
- Redirects.
- Revalidation.
- Progressive enhancement.
- Secure mutation handling.

Use practical EMS scenarios:

- Create employee.
- Update employee.
- Create department.
- Apply leave.
- Approve leave.
- Update profile.
- Change password.

**Important integration rule:**

Server Actions must call the existing Express.js APIs. They must not directly access MySQL or duplicate backend business logic.

Validate user input on the server and enforce authorization before making backend mutations.

Use `useActionState` and `useFormStatus` where appropriate and supported.

Use Server Actions only for suitable mutations, not as a replacement for every GET request or every API integration.

## 7.5 Route Handlers vs Server Actions

Demonstrate both.

Document:

- When to use Route Handlers.
- When to use Server Actions.
- When to call Express.js directly from a Server Component.
- When to use a BFF endpoint.
- When to use client-side API calls.
- Security implications.
- Caching implications.
- Request/response differences.

Avoid unnecessary proxy layers and duplicated endpoints.

---

# 8. Next.js Caching

Caching must be implemented carefully and documented clearly.

Use the caching model supported by the selected stable Next.js version. Do not blindly copy examples from older Next.js versions.

## 8.1 Data Cache

Demonstrate:

- Cached fetch requests.
- Uncached fetch requests.
- Time-based revalidation.
- Tag-based revalidation.
- Cache tags.
- `next.revalidate`.
- `next.tags`.
- Appropriate request-dependent fetching.

## 8.2 Full Route Cache

Explain and demonstrate:

- Static route caching.
- Static rendering.
- Dynamic rendering.
- Revalidation.
- Cache invalidation.
- Route rendering behavior.

## 8.3 Client Router Cache

Demonstrate:

- Client-side navigation.
- Cached route segments.
- Prefetching.
- Navigation behavior.
- Refresh behavior.
- Cache invalidation effects.

## 8.4 Request Memoization

Explain and demonstrate:

- Duplicate fetch requests.
- Request deduplication.
- Identical request reuse.
- Differences between request memoization and persistent caching.

## 8.5 Cache Invalidation

Use:

- `revalidatePath`.
- `revalidateTag`.
- Appropriate tag-based cache invalidation.
- Time-based revalidation.
- On-demand revalidation.

When employee or department data changes, invalidate the relevant cached data only where caching is enabled.

## 8.6 Caching Rules for EMS

Never use shared caching for user-specific sensitive data.

Do not cache:

- Private employee information across users.
- Authentication responses.
- Access tokens.
- Refresh tokens.
- Personalized salary information.
- Private attendance information.
- User-specific leave records.

For each API call, explicitly document:

1. Whether it is cached.
2. Why it is cached or uncached.
3. Cache duration, if applicable.
4. Cache tags, if applicable.
5. How it is invalidated.

Create:

```text
docs/nextjs-caching-strategy.md
```

Explain the actual caching implementation and its behavior.

---

# 9. SEO and Metadata

Implement Next.js SEO capabilities.

## 9.1 Metadata API

Demonstrate:

- Static metadata.
- Dynamic metadata.
- `metadata`.
- `generateMetadata`.
- Title.
- Description.
- Keywords where useful.
- Open Graph.
- Twitter metadata.
- Canonical URLs.
- Robots metadata.
- Icons and favicons.

## 9.2 SEO Files

Implement:

```text
app/
├── favicon.ico
├── icon.png
├── apple-icon.png
├── manifest.ts
├── robots.ts
└── sitemap.ts
```

Use the supported file conventions for the selected Next.js version.

## 9.3 Dynamic Metadata

Implement dynamic metadata for suitable public pages.

For example:

- Public department information.
- Public help pages.
- Public organization information.

Do not expose private employee details in metadata.

## 9.4 SEO Requirements

- Semantic HTML.
- Proper heading hierarchy.
- Descriptive page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Sitemap.
- Robots configuration.
- Structured data only where appropriate.
- Accessibility.
- Image alternative text.

Authenticated pages must not be indexed.

---

# 10. Authentication and Authorization

Implement authentication based on the existing Express.js backend.

Inspect whether it uses JWT, cookies, sessions, refresh tokens, or another mechanism.

Do not assume the authentication mechanism.

## 10.1 Authentication

Implement:

- Login.
- Logout.
- Forgot password.
- Reset password.
- Change password.
- Current user.
- Access-token handling.
- Refresh-token handling, if supported.
- Session validation.
- Session expiration.
- Unauthorized handling.

## 10.2 Secure Cookie Handling

Where the backend supports cookie-based authentication:

- Use HttpOnly cookies.
- Use Secure cookies in production.
- Configure SameSite appropriately.
- Configure cookie domain and path appropriately.
- Configure credentialed API requests.
- Implement CSRF protection where required.

If a Next.js BFF is used, forward authentication securely to Express.js.

Do not expose HttpOnly cookie values to browser JavaScript.

Do not store sensitive tokens in localStorage.

If the backend uses bearer tokens instead, implement a secure token-handling strategy that matches its actual design.

## 10.3 Server-Side Authentication

Implement reusable server-side utilities:

```text
src/lib/server/auth.ts
src/lib/server/session.ts
src/lib/server/permissions.ts
```

Cover:

- Reading authenticated session information.
- Verifying the current user.
- Validating permissions.
- Redirecting unauthenticated users.
- Rejecting unauthorized requests.
- Server-side route protection.

## 10.4 Middleware / Proxy

Inspect the selected Next.js version.

Use the currently supported request-interception convention (`proxy.ts` in versions where it replaces `middleware.ts`; otherwise use the convention supported by the selected version).

Implement suitable lightweight checks:

- Authentication redirects.
- Login-page redirects.
- Protected route matching.
- Basic access checks.

Do not rely on middleware/proxy alone for authorization.

Always perform authorization inside Server Components, Server Actions, Route Handlers, and backend APIs as applicable.

## 10.5 Role-Based Access Control

Support actual backend roles.

Potential roles:

- `SUPER_ADMIN`
- `HR_ADMIN`
- `MANAGER`
- `EMPLOYEE`

Use actual backend role names if they differ.

Implement:

- Protected layouts.
- Role-based navigation.
- Permission-based buttons.
- Permission-based actions.
- Unauthorized pages.
- Server-side permission checks.

The backend remains the final authority.

---

# 11. React Concepts Used Within Next.js

Next.js is built on React, so demonstrate React concepts where they are relevant to the application.

Cover:

## 11.1 Components and JSX

- Functional components.
- JSX and TSX.
- Props.
- Children.
- Component composition.
- Conditional rendering.
- List rendering.
- Fragments.
- Reusable components.
- Controlled and uncontrolled components.

## 11.2 React Hooks

Implement:

- `useState`.
- `useEffect`.
- `useContext`.
- `useRef`.
- `useReducer`.
- `useMemo`.
- `useCallback`.
- `useLayoutEffect`.
- `useImperativeHandle`.
- `useId`.
- `useTransition`.
- `useDeferredValue`.
- `useSyncExternalStore`.
- `useDebugValue`.
- `useActionState`, where supported.
- `useOptimistic`, where supported.
- `useFormStatus`, where supported.

Use appropriate Hooks in Client Components.

Document which Hooks are client-only and why.

## 11.3 Custom Hooks

Create suitable custom Hooks:

```text
useAuth.ts
useEmployees.ts
useDepartments.ts
useAttendance.ts
useLeave.ts
useOrganization.ts
useNotifications.ts
usePagination.ts
useDebounce.ts
useModal.ts
usePermissions.ts
```

## 11.4 Context API

Implement suitable contexts:

- Authentication context.
- Theme context.
- Notification context.
- Application configuration context.

## 11.5 Redux Toolkit

Use Redux Toolkit only where justified.

Cover:

- Store.
- Slices.
- Reducers.
- Actions.
- Selectors.
- Async thunks.
- Middleware.
- Typed hooks.
- State normalization.
- Redux DevTools.

Do not duplicate server data unnecessarily.

## 11.6 Forms

Use React Hook Form and Zod.

Cover:

- `useForm`.
- `register`.
- `Controller`.
- `useFieldArray`.
- `FormProvider`.
- `useFormContext`.
- `useWatch`.
- Schema validation.
- Dynamic fields.
- Nested fields.
- Asynchronous validation.
- Server-side validation.

Implement dynamic employee forms with education, work experience, emergency contacts, skills, and certifications.

## 11.7 Other React Concepts

Demonstrate:

- `React.memo`.
- Suspense.
- Error boundaries.
- Portals.
- Higher-Order Components.
- Render Props.
- Compound Components.
- TypeScript generics.
- Reconciliation.
- Keys.
- StrictMode.
- State lifting.
- Prop drilling.
- Custom Hooks.

Document their usage in the Next.js App Router environment.

---

# 12. EMS Application Modules

Implement the following modules using actual existing backend APIs.

## 12.1 Authentication

- Login.
- Logout.
- Forgot password.
- Reset password.
- Change password.
- Current user.
- Session validation.
- Protected routes.

## 12.2 Dashboard

Display:

- Total employees.
- Active employees.
- Inactive employees.
- Department-wise employee count.
- Attendance summary.
- Present employees.
- Absent employees.
- Employees on leave.
- Pending leave approvals.
- Upcoming birthdays.
- Work anniversaries.
- Employee joining information.
- Dashboard charts.

Use server-side fetching for initial dashboard information.

Use Client Components for interactive charts and filters.

Use Suspense and streaming to load independent dashboard widgets.

## 12.3 Employee Management

Implement:

- Employee listing.
- Create employee.
- Employee details.
- Edit employee.
- Employee profile.
- Employee search.
- Pagination.
- Sorting.
- Filtering.
- Employee activation/deactivation.
- Profile picture upload.
- Education history.
- Work experience.
- Emergency contacts.
- Skills.
- Certifications.
- Employee job history.

Use dynamic routes:

```text
/employees
/employees/new
/employees/[id]
/employees/[id]/edit
/employees/[id]/profile
```

Implement an intercepted employee details modal from the listing page.

## 12.4 Department Management

Implement:

- Department listing.
- Create department.
- Edit department.
- Department details.
- Department head assignment.
- Employee association.
- Search and filtering.

## 12.5 Designation and Job Management

Implement:

- Designation CRUD.
- Job title management.
- Job levels.
- Employee designation assignment.
- Department assignment.
- Job history.
- Promotions.
- Transfers.

## 12.6 Organization Chart

Implement:

- Dynamic organization chart.
- Manager hierarchy.
- Direct reports.
- Expand/collapse.
- Employee search.
- Department filters.
- Employee details navigation.
- Reporting chain.

Consume actual backend organization hierarchy APIs.

## 12.7 Attendance

Implement:

- Check-in.
- Check-out.
- Attendance listing.
- Attendance history.
- Attendance details.
- Date-range filtering.
- Monthly attendance.
- Attendance correction.
- Attendance summary.
- Attendance reports.

## 12.8 Leave Management

Implement:

- Leave types.
- Leave application.
- Leave balance.
- Leave history.
- Leave details.
- Leave cancellation.
- Leave approval.
- Leave rejection.
- Manager approval dashboard.
- HR leave administration.
- Team leave calendar.

## 12.9 Holidays and Calendar

Implement:

- Holiday listing.
- Holiday management.
- Holiday calendar.
- Attendance calendar.
- Leave calendar.

## 12.10 Notifications

Implement:

- Notification listing.
- Read/unread status.
- Mark as read.
- Mark all as read.
- Unread count.
- Real-time updates only if the backend supports them.

## 12.11 Reports

Implement:

- Employee reports.
- Attendance reports.
- Leave reports.
- Department reports.
- Employee headcount.
- CSV export.
- Search.
- Filtering.
- Date ranges.

## 12.12 Users and Roles

Implement:

- User listing.
- User creation.
- Role assignment.
- User activation/deactivation.
- Permission-based access.
- User details.

Do not invent unsupported backend features. Document missing endpoints and dependencies.

---

# 13. Next.js Image, Font, and Asset Optimization

Implement:

## 13.1 Image Optimization

Use `next/image` for:

- Employee profile pictures.
- User avatars.
- Dashboard illustrations.
- Application assets.

Cover:

- Image component.
- Width and height.
- Fill.
- Responsive images.
- Remote image configuration.
- Lazy loading.
- Priority loading where justified.
- Placeholder behavior.
- Image optimization.

Use the backend's actual profile-picture API.

Do not expose private employee images publicly through unrestricted image configuration.

## 13.2 Font Optimization

Use `next/font` for suitable local or Google fonts.

Cover:

- Font optimization.
- Local fonts.
- Google fonts.
- Font weights.
- Font subsets.
- CSS variables.

## 13.3 Static Assets

Organize:

```text
public/
├── images/
├── icons/
└── assets/
```

Use static assets only where appropriate.

---

# 14. Next.js Performance Optimization

Implement and document:

- Server Components by default.
- Client Component boundaries.
- Route-level code splitting.
- Dynamic imports.
- Lazy loading.
- Suspense.
- Streaming.
- Image optimization.
- Font optimization.
- Caching.
- Revalidation.
- Prefetching.
- Bundle optimization.
- Server-side data fetching.
- Parallel data fetching.
- Avoiding sequential request waterfalls.
- React memoization where justified.
- Efficient list rendering.
- Pagination.
- Virtualization for large lists.
- Debounced search.
- Reduced client JavaScript.
- Avoiding unnecessary hydration.
- Avoiding hydration mismatches.

Apply these concepts to employee listings, dashboard widgets, reports, and organization charts.

Do not optimize without a practical reason.

---

# 15. Security Requirements

Implement:

- Server-side authentication.
- Server-side authorization.
- Secure cookie handling.
- CSRF protection where required.
- XSS-safe rendering.
- Input validation.
- Output validation.
- Secure API communication.
- Safe file uploads.
- Environment variable protection.
- No exposed secrets.
- No client-side database credentials.
- No unrestricted server actions.
- Appropriate security headers.
- Appropriate CORS handling.
- Rate limiting at the backend or suitable edge layer.
- Safe error messages.
- Avoid leaking stack traces or internal API details.

Use:

```text
src/lib/server/
```

for server-only authentication, API, and data-access utilities.

Use `server-only` where appropriate.

Never treat hidden UI elements or route redirects as sufficient authorization.

---

# 16. Suggested Next.js Project Structure

Use the following as the initial architecture. Adjust it based on implementation requirements.

```text
EMS-NextJS/
├── public/
│   ├── images/
│   ├── icons/
│   └── assets/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx
│   │   │   ├── employees/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/
│   │   │   │   ├── [id]/
│   │   │   │   └── @modal/
│   │   │   ├── departments/
│   │   │   ├── designations/
│   │   │   ├── organization/
│   │   │   ├── attendance/
│   │   │   ├── leaves/
│   │   │   ├── holidays/
│   │   │   ├── notifications/
│   │   │   ├── reports/
│   │   │   ├── users/
│   │   │   ├── profile/
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   └── ...
│   │   ├── help/
│   │   │   └── [[...slug]]/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── not-found.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   └── manifest.ts
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── dialogs/
│   │   └── charts/
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── employees/
│   │   ├── departments/
│   │   ├── attendance/
│   │   ├── leaves/
│   │   ├── organization/
│   │   ├── notifications/
│   │   └── reports/
│   ├── lib/
│   │   ├── server/
│   │   ├── client/
│   │   ├── api/
│   │   ├── auth/
│   │   └── utils/
│   ├── actions/
│   ├── contexts/
│   ├── hooks/
│   ├── store/
│   ├── schemas/
│   ├── types/
│   ├── constants/
│   └── styles/
├── docs/
│   ├── backend-api-integration.md
│   ├── nextjs-caching-strategy.md
│   ├── nextjs-rendering-strategy.md
│   └── nextjs-concepts/
├── tests/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

Keep feature-specific implementation files together where practical.

Use `app/` for routing and route composition. Use `features/` for feature-specific business UI and reusable feature logic.

Do not create unnecessary duplicate API layers.

---

# 17. UI/UX Requirements

Create a professional enterprise HR management interface.

Use Tailwind CSS and a consistent component design system. Material UI may be used where appropriate, but avoid unnecessary mixing of component libraries.

Implement:

- Responsive sidebar.
- Top navigation.
- Breadcrumbs.
- Dashboard layout.
- User profile menu.
- Notification menu.
- Responsive tables.
- Search.
- Filters.
- Pagination.
- Modal dialogs.
- Confirmation dialogs.
- Forms.
- Dropdowns.
- Date pickers.
- Loading states.
- Error states.
- Empty states.
- Toast notifications.
- Employee cards.
- Profile pictures.
- Status badges.
- File upload components.

Support desktop, tablet, and mobile.

Ensure buttons and forms perform real operations.

Do not leave placeholder screens or nonfunctional controls.

---

# 18. Testing Requirements

Use Vitest, React Testing Library, and Playwright.

## Unit Tests

Test:

- Utility functions.
- Validation schemas.
- Client components.
- Custom Hooks.
- Authentication utilities.
- Permission utilities.
- API client behavior.
- Error handling.
- Form behavior.

## Server-Side Tests

Test where practical:

- Server-side data-access functions.
- API response validation.
- Authentication helpers.
- Authorization helpers.
- Server Action validation.
- Server Action error handling.
- Route Handler responses.
- Cache invalidation behavior.

Mock the Express.js API for isolated unit tests.

## E2E Tests

Use Playwright to test:

1. Login.
2. Dashboard.
3. Employee listing.
4. Employee creation.
5. Employee details.
6. Employee editing.
7. Employee search.
8. Employee pagination.
9. Department management.
10. Attendance check-in.
11. Leave application.
12. Leave approval.
13. Organization chart.
14. Notifications.
15. Logout.
16. Protected route access.
17. Unauthorized access.
18. Direct navigation to dynamic employee URLs.
19. Intercepted employee modal behavior.
20. Browser back/forward navigation.

Use isolated test data and a dedicated test backend/database.

---

# 19. Next.js Learning and Concept Documentation

This is also a comprehensive Next.js learning and interview-preparation project.

Create:

```text
docs/nextjs-concepts/
```

Create the following documentation files:

```text
01-nextjs-fundamentals.md
02-project-structure.md
03-app-router.md
04-file-system-routing.md
05-static-routes.md
06-dynamic-routes.md
07-nested-routes.md
08-catch-all-and-optional-catch-all-routes.md
09-route-groups-and-private-folders.md
10-parallel-routes.md
11-intercepting-routes.md
12-navigation-and-route-parameters.md
13-route-handlers.md
14-server-components.md
15-client-components.md
16-server-client-component-composition.md
17-rendering-strategies.md
18-server-side-rendering.md
19-static-site-generation.md
20-incremental-static-regeneration.md
21-dynamic-rendering.md
22-streaming-and-suspense.md
23-partial-prerendering.md
24-server-side-data-fetching.md
25-data-access-layer.md
26-server-actions.md
27-server-actions-vs-route-handlers.md
28-nextjs-caching.md
29-data-cache-and-revalidation.md
30-full-route-cache.md
31-router-cache-and-request-memoization.md
32-cache-invalidation.md
33-metadata-and-seo.md
34-sitemap-robots-and-manifest.md
35-authentication-and-authorization.md
36-middleware-and-proxy.md
37-cookies-and-headers.md
38-image-optimization.md
39-font-optimization.md
40-environment-variables.md
41-performance-optimization.md
42-error-handling.md
43-loading-and-not-found-ui.md
44-nextjs-security.md
45-nextjs-testing.md
46-deployment.md
47-nextjs-best-practices.md
48-react-concepts-in-nextjs.md
```

For every topic, document:

1. Concept explanation.
2. Syntax.
3. How Next.js implements the concept.
4. Actual EMS implementation.
5. Relevant file paths.
6. Practical use case.
7. Why the concept is used.
8. Advantages.
9. Limitations.
10. Common mistakes.
11. Interview-related considerations.

Create the following mapping document:

```text
docs/nextjs-concepts/EMS-NEXTJS-CONCEPT-MAPPING.md
```

Map every concept to the actual application files and test files.

Do not claim that a concept is implemented if it exists only in documentation.

For concepts that are not suitable for the production EMS workflow, create a small isolated demonstration under an appropriate learning/demo section and clearly identify it as a demonstration.

## Version-Specific Documentation

Next.js APIs and caching behavior change between major versions.

For each concept:

- Document the selected Next.js version.
- Use APIs supported by that version.
- Clearly identify deprecated APIs.
- Avoid outdated Pages Router examples in the App Router implementation.
- Avoid copying outdated caching examples.
- Document experimental features separately.
- Explain any version-specific differences.

---

# 20. Deployment and Production Readiness

Prepare the application for production deployment.

Cover:

- Production build.
- Environment configuration.
- Backend API configuration.
- Server-side secrets.
- Deployment environment.
- Reverse proxy configuration where required.
- HTTPS.
- Secure cookies.
- Static asset delivery.
- Image optimization configuration.
- Logging.
- Error monitoring integration points.
- Health checks where appropriate.
- Deployment documentation.

Create:

```text
docs/deployment.md
```

Document deployment steps without exposing secrets.

---

# 21. Development and Execution Sequence

Follow this order:

1. Inspect the existing Express.js backend.
2. Verify backend project location.
3. Understand actual APIs and authentication.
4. Create backend API integration documentation.
5. Check Node.js and package compatibility.
6. Initialize Next.js in the specified location.
7. Configure App Router and TypeScript.
8. Configure ESLint and Prettier.
9. Configure environment variables.
10. Configure application layouts.
11. Configure Server and Client Component boundaries.
12. Implement server-side API integration.
13. Implement authentication and authorization.
14. Implement route protection.
15. Implement dashboard.
16. Implement employee management.
17. Implement departments and designations.
18. Implement organization chart.
19. Implement attendance and leave management.
20. Implement notifications and reports.
21. Implement Server Actions where appropriate.
22. Implement Route Handlers where appropriate.
23. Implement SSR, SSG, and ISR demonstrations.
24. Implement caching and revalidation.
25. Implement parallel and intercepting routes.
26. Implement SEO and metadata.
27. Implement image and font optimization.
28. Implement performance optimization.
29. Add tests.
30. Create Next.js learning documentation.
31. Verify all API integrations.
32. Run tests and production build.
33. Fix errors.
34. Update final documentation.

Do not stop after initializing the project or creating boilerplate.

Implement real screens, real backend integration, and meaningful demonstrations of Next.js features.

Do not use hardcoded mock data as production data.

If the backend is unavailable during development, use isolated temporary fixtures for development/testing only and ensure they cannot accidentally be used in production.

---

# 22. Final Verification Checklist

## Application

- Next.js application starts successfully.
- App Router is configured.
- TypeScript strict mode is enabled.
- Production build succeeds.
- Existing Express.js backend is integrated.
- No new backend or database is created.
- No other frontend project is referenced.

## Routing

- Static routes work.
- Dynamic routes work.
- Nested routes work.
- Catch-all routes work.
- Optional catch-all routes work.
- Route groups work.
- Private folders are demonstrated.
- Parallel routes work.
- Intercepting routes work.
- Query parameters work.
- Programmatic navigation works.
- Route Handlers work.

## Rendering

- Server Components work.
- Client Components work.
- SSR is demonstrated.
- SSG is demonstrated.
- ISR is demonstrated.
- Dynamic rendering works.
- Streaming works.
- Suspense boundaries work.
- PPR is demonstrated if supported by the selected version.

## Data and Mutations

- Server-side data fetching works.
- Client-side fetching works where needed.
- Data-access layer works.
- Server Actions work where appropriate.
- Route Handlers work where appropriate.
- Express.js remains the business-logic authority.

## Caching

- Cache strategy is documented.
- Cache tags are used appropriately.
- Revalidation works.
- Cache invalidation works.
- Sensitive user-specific data is not shared through unsafe caching.

## SEO

- Static metadata works.
- Dynamic metadata works.
- Sitemap works.
- Robots configuration works.
- Canonical URLs are handled.
- Authenticated pages are excluded from indexing.

## Security

- Authentication works.
- Server-side authorization works.
- Role-based access works.
- Cookies/tokens are handled securely.
- Private environment variables are not exposed.
- File uploads are validated.
- Backend authorization remains enforced.

## EMS Features

- Dashboard.
- Employee CRUD.
- Employee profile.
- Profile picture upload.
- Department management.
- Designation management.
- Organization chart.
- Attendance.
- Leave management.
- Holidays.
- Notifications.
- Reports.
- User and role management.

Verify each feature against actual backend capabilities.

## Testing

- Unit tests pass.
- Component tests pass.
- Server utility tests pass.
- Route Handler tests pass.
- E2E tests pass where the environment supports them.
- Production build passes.

## Documentation

- Backend API integration documentation is complete.
- Next.js concepts are documented.
- Caching strategy is documented.
- Rendering strategy is documented.
- Concept-to-file mapping is complete.
- Deployment instructions are complete.

---

# 23. Final Completion Report

After implementation, provide:

1. Next.js project location.
2. Existing backend location verified.
3. Next.js version.
4. React version.
5. TypeScript version.
6. Installed dependencies.
7. Implemented EMS modules.
8. Integrated backend API endpoints.
9. App Router structure.
10. Routing patterns implemented.
11. Server Component implementation locations.
12. Client Component implementation locations.
13. SSR implementation locations.
14. SSG implementation locations.
15. ISR implementation locations.
16. Streaming and Suspense implementation locations.
17. Server Actions implementation locations.
18. Route Handler implementation locations.
19. Server-side data-access implementation locations.
20. Authentication and authorization implementation locations.
21. Caching and revalidation implementation locations.
22. SEO and metadata implementation locations.
23. Middleware/proxy implementation locations.
24. Image and font optimization.
25. Performance optimizations.
26. Testing results.
27. Production build results.
28. Next.js startup command.
29. Backend startup command.
30. Frontend development URL.
31. Backend API base URL.
32. Incomplete features or missing backend APIs.

# Final Acceptance Criteria

Deliver a fully functional Next.js Employee Management System integrated with the existing Express.js/Node.js backend.

The application must demonstrate Next.js concepts from beginner to advanced levels, including App Router, all major routing patterns, Server and Client Components, SSR, SSG, ISR, caching, revalidation, Server Actions, Route Handlers, server-side data access, SEO, authentication, security, and performance optimization.

All concepts must be demonstrated through practical EMS implementations wherever appropriate, supported by complete documentation and actual source-file references.

The application must be independently runnable, production-buildable, maintainable, secure, and fully integrated with the existing backend.

**Do not reference, inspect, compare with, or depend on any other frontend project.**
