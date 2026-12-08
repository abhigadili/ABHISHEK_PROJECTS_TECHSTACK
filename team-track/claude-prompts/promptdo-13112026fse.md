# Claude Code Prompt: Train Ticket Booking – Next.js Frontend with Existing Express.js Backend

## 1. Project Overview

Create a complete Next.js frontend application for the existing **Train Ticket Booking** system.

The Express.js backend has already been developed using Node.js, Express.js, TypeScript, Prisma ORM, and MySQL.

I will provide the existing backend folder inside the new project.

Your responsibility is to:

1. Inspect and understand the existing Express.js backend.
2. Generate a completely new frontend using Next.js.
3. Integrate the Next.js frontend with the existing Express.js REST APIs.
4. Implement all required frontend features using Next.js, React, and TypeScript.
5. Implement all Train Ticket Booking screens and business workflows.
6. Demonstrate the important Next.js concepts through actual application features.

**Project Name:** TrainTicketBooking_NextjsNE

**Project Location:**

`Documents/PROJECTS_TECKSTACK/FSE_Projects/TrainTicketBooking_NextjsNE`

**Frontend:** Next.js + React + TypeScript

**Routing:** Next.js App Router

**Backend:** Existing Node.js + Express.js + TypeScript application

**Database:** Existing MySQL database managed by the backend

**ORM:** Existing backend Prisma ORM (frontend must not introduce another database connection)

**Build Tool:** Next.js CLI

## 2. Important Instructions and Restrictions

1. The Express.js backend is already implemented.
2. I will copy the existing `backend` folder into the new project.
3. Generate only the new `frontend` folder containing the Next.js application.
4. Do not recreate the Express.js backend.
5. Do not create a second backend.
6. Do not modify existing backend source files, routes, controllers, services, repositories, Prisma schema, migrations, or database configuration.
7. Do not modify existing database schemas or create another MySQL database.
8. Do not connect Next.js directly to MySQL.
9. Do not introduce Prisma, Drizzle, or another ORM into the Next.js frontend.
10. All database operations must continue through the existing Express.js APIs.
11. Inspect the existing backend to understand its actual API endpoints, request payloads, response structures, authentication implementation, token management, and business rules.
12. Do not assume that the API endpoints proposed in previous prompts are implemented exactly as written.
13. Use the actual backend API contracts.
14. Do not invent endpoints, request properties, response properties, or authentication capabilities.
15. If an essential backend API is missing, identify it and explain the limitation instead of modifying the backend.
16. Use the latest stable compatible Next.js, React, and TypeScript versions.
17. Use the App Router architecture.
18. Do not implement test cases, unit testing, integration testing, or E2E testing.
19. Do not implement monitoring, Kubernetes, Prometheus, Grafana, or related infrastructure.
20. Do not create documentation files or documentation folders.
21. Do not create unnecessary mock APIs or hardcoded business data.
22. Use real backend APIs for application functionality.
23. Use mock data only when an actual backend-independent UI demonstration is necessary, and clearly isolate it from real application data.
24. Keep all frontend implementation inside the `frontend` folder.

## 3. First Step – Inspect the Existing Backend

Before creating the frontend, thoroughly inspect the existing `backend` folder.

Understand the following:

### Backend Architecture

- Express.js application entry point.
- Server startup configuration.
- API route registration.
- Controllers.
- Services.
- Repositories.
- Middleware.
- Authentication middleware.
- Authorization middleware.
- Request validation.
- Response handling.
- Error handling.
- Environment variables.
- CORS configuration.

### Authentication

Identify how the backend implements:

- User registration.
- Login.
- Logout.
- JWT access tokens.
- Refresh tokens.
- Access-token expiration.
- Refresh-token rotation.
- Refresh-token storage.
- Refresh-token revocation.
- Password hashing.
- Forgot password.
- Reset password.
- Change password.
- User roles.
- Authorization permissions.

Determine whether tokens are returned in JSON responses or stored in cookies.

Determine whether refresh tokens use HTTP-only cookies and identify the expected cookie configuration.

### API Endpoints

Identify the actual endpoints available for:

- Authentication.
- Users.
- Trains.
- Stations.
- Routes.
- Schedules.
- Coaches.
- Seats.
- Train availability.
- Passengers.
- Bookings.
- PNR.
- Payments.
- Refunds.
- Cancellations.
- Notifications.
- Administration.

For each endpoint, understand:

- HTTP method.
- URL.
- Request parameters.
- Query parameters.
- Request body.
- Response structure.
- Authentication requirements.
- Authorization requirements.
- Error responses.

### Business Logic

Understand how the backend handles:

- Train searches.
- Station searches.
- Train schedules.
- Seat availability.
- Journey segments.
- Passenger details.
- Booking creation.
- Seat allocation.
- PNR generation.
- Fare calculation.
- Payments.
- Ticket cancellation.
- Refunds.
- Notifications.

Use the existing backend implementation as the source of truth.

Do not change backend code to accommodate frontend assumptions.

## 4. Project Structure

Create the following structure:

```text
TrainTicketBooking_NextjsNE/
│
├── backend/
│   └── Existing Express.js backend (provided by user)
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (public)/
│   │   │   ├── (auth)/
│   │   │   ├── (passenger)/
│   │   │   ├── (admin)/
│   │   │   ├── components/
│   │   │   ├── api/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── forms/
│   │   │   ├── tables/
│   │   │   └── ui/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── trains/
│   │   │   ├── stations/
│   │   │   ├── routes/
│   │   │   ├── schedules/
│   │   │   ├── coaches/
│   │   │   ├── seats/
│   │   │   ├── passengers/
│   │   │   ├── bookings/
│   │   │   ├── payments/
│   │   │   ├── refunds/
│   │   │   └── notifications/
│   │   │
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── providers/
│   │   ├── validations/
│   │   ├── types/
│   │   ├── lib/
│   │   ├── utils/
│   │   └── styles/
│   │
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.ts
│
├── .gitignore
└── package.json
```

Adjust the structure based on Next.js App Router conventions and the selected version.

Do not create unnecessary folders or duplicate implementations.

## 5. Next.js Fundamentals

Implement and demonstrate the following Next.js concepts through the Train Ticket Booking application.

- Next.js project architecture.
- App Router.
- Root layout.
- Nested layouts.
- Templates.
- Pages.
- Loading UI.
- Error boundaries.
- Global error handling.
- Not Found pages.
- Route groups.
- Private folders.
- Dynamic segments.
- Catch-all routes.
- Optional catch-all routes.
- Static assets.
- Environment variables.
- `next.config.ts`.
- Next.js CLI.
- Development and production builds.
- Absolute imports and path aliases.
- Server-only and client-side modules.

Use appropriate application pages to demonstrate these features.

## 6. Next.js Routing and Navigation

Implement all relevant Next.js routing and navigation features.

Include:

- Static routes.
- Dynamic routes.
- Nested routes.
- Route groups.
- Catch-all routes.
- Optional catch-all routes.
- Parallel routes.
- Intercepting routes.
- Private folders.
- Layout routes.
- Programmatic navigation.
- Declarative navigation using `Link`.
- `useRouter`.
- `usePathname`.
- `useSearchParams`.
- `useParams`.
- `useSelectedLayoutSegment`.
- `useSelectedLayoutSegments`.
- `redirect`.
- `permanentRedirect`.
- `notFound`.
- Query-string handling.
- Navigation between layouts.
- Active navigation menus.
- Protected navigation.
- Role-based navigation.

Use meaningful scenarios:

- Train search results.
- Dynamic train details.
- Booking details.
- PNR search.
- Passenger profile.
- Booking history.
- Admin train management.
- Admin schedule management.

Demonstrate parallel and intercepting routes where they add meaningful functionality, such as opening booking details or login dialogs without unnecessarily replacing the current page.

## 7. Server Components and Client Components

Demonstrate Server Components and Client Components throughout the application.

### Server Components

Use Server Components by default.

Implement:

- Server-side API calls to Express.js.
- Server-side data fetching.
- Public train and station information.
- Authenticated dashboard data.
- Booking history retrieval.
- Train details retrieval.
- Secure server-side session handling.
- Server-side authorization checks where appropriate.

### Client Components

Use Client Components wherever browser interaction is necessary.

Implement:

- Interactive train search.
- Passenger forms.
- Seat selection.
- Booking workflows.
- Dialogs.
- Dropdowns.
- Tabs.
- Data tables.
- Filters.
- Sorting.
- Pagination.
- Interactive dashboards.
- React hooks.
- Client-side state management.

Clearly separate server and client modules.

Avoid making every page a Client Component.

Do not import server-only dependencies into Client Components.

## 8. Rendering Strategies

Demonstrate all relevant Next.js rendering strategies.

Include:

- Static Site Generation (SSG).
- Server-Side Rendering (SSR).
- Incremental Static Regeneration (ISR).
- Client-Side Rendering (CSR).
- Static rendering.
- Dynamic rendering.
- Streaming.
- Suspense.
- Loading UI.
- Hydration.
- Hydration error handling.
- Partial rendering capabilities supported by the installed Next.js version.

Suggested implementation:

| Application feature | Rendering approach |
|---|---|
| Public home page | Static rendering |
| Public train information | Static rendering or ISR where suitable |
| Station information | Static rendering or ISR |
| Search results | Dynamic rendering |
| Seat availability | Dynamic data fetching |
| Passenger dashboard | Authenticated dynamic rendering |
| Booking history | Authenticated dynamic rendering |
| Booking forms | Client Components with backend mutations |
| Admin dashboard | Authenticated dynamic rendering |

Ensure private booking and user data are never incorrectly exposed through static rendering or shared caches.

Document the actual implementation in code comments where useful, but do not create separate documentation files.

## 9. Data Fetching and API Integration

All data must come from the existing Express.js backend.

Implement the following:

- Native `fetch`.
- Server-side data fetching.
- Client-side data fetching.
- Data fetching inside Server Components.
- Data fetching inside Client Components.
- Parallel data fetching.
- Sequential data fetching.
- Dependent data fetching.
- Axios.
- TanStack Query.
- Query and mutation operations.
- Pagination.
- Sorting.
- Filtering.
- Searching.
- Infinite queries where appropriate.
- Error handling.
- Loading states.
- Request deduplication where supported.
- Request cancellation where appropriate.
- API response handling.
- Centralized API client.
- Typed API responses.
- Query invalidation.
- Optimistic updates.

Use native Next.js server-side `fetch` for suitable Server Component scenarios.

Use Axios and TanStack Query for appropriate interactive client-side features.

Do not unnecessarily fetch the same data through multiple layers.

### Centralized API Integration

Create reusable API service modules for:

- Authentication.
- Users.
- Trains.
- Stations.
- Routes.
- Schedules.
- Coaches.
- Seats.
- Passengers.
- Bookings.
- Payments.
- Refunds.
- Notifications.

Use the actual endpoints discovered in the backend.

Do not assume the endpoint names or response structures from the previous prompt are necessarily identical to the implemented backend.

## 10. Caching and Revalidation

Demonstrate Next.js caching and revalidation features supported by the installed version.

Include:

- Fetch caching.
- Request memoization.
- Data caching.
- Full Route Cache where applicable.
- Router Cache.
- Time-based revalidation.
- On-demand revalidation.
- `revalidatePath`.
- `revalidateTag`.
- Cache tags.
- Cache invalidation.
- Dynamic data handling.
- Cache configuration.
- Client-side query caching with TanStack Query.

Suggested implementation:

- Public station information can use suitable caching.
- Public train information can use appropriate revalidation.
- Search results should reflect the latest relevant backend data.
- Seat availability must use fresh data.
- Booking status must reflect current backend information.
- User profile and booking history must not be shared between users through caches.

Never accidentally cache private authentication responses, user details, booking information, payment information, or other sensitive information in a shared cache.

## 11. React Hooks in Next.js

Demonstrate React hooks in meaningful application features.

Include:

- `useState`.
- `useEffect`.
- `useContext`.
- `useReducer`.
- `useRef`.
- `useMemo`.
- `useCallback`.
- `useId`.
- `useTransition`.
- `useDeferredValue`.
- `useSyncExternalStore`.
- `useOptimistic`.
- `useActionState`.
- `useFormStatus`.
- `use` API where appropriate.
- `useLayoutEffect` where appropriate.
- Custom hooks.

Also demonstrate Next.js hooks:

- `useRouter`.
- `usePathname`.
- `useSearchParams`.
- `useParams`.
- `useSelectedLayoutSegment`.
- `useSelectedLayoutSegments`.

Use these hooks in train search, booking, passenger management, seat selection, authentication, and other suitable features.

## 12. State Management

Implement different state-management approaches.

### React Built-in State Management

- useState.
- useReducer.
- Context API.
- Context Providers.
- Custom hooks.
- Local component state.
- Shared state.
- Derived state.

### Redux

- Redux Toolkit.
- React Redux.
- Store configuration.
- Slices.
- Actions.
- Reducers.
- Selectors.
- `useSelector`.
- `useDispatch`.
- Async Thunks.
- Middleware.
- Redux Toolkit Query where appropriate.

### Zustand

- Store creation.
- State updates.
- Actions.
- Selectors.
- Persist middleware.
- Lightweight global state.

### TanStack Query

Use TanStack Query for backend server-state management.

Suggested usage:

- Context API: Authentication and theme.
- Redux Toolkit: Complex booking workflow.
- Zustand: Lightweight UI state, filters, and preferences.
- Local state: Component-specific forms and dialogs.
- TanStack Query: Backend data, queries, and mutations.

Avoid maintaining multiple competing sources of truth for the same data.

Document the implementation through meaningful code examples and clear module organization, without creating documentation files.

## 13. Forms and Validation

Implement:

- React Hook Form.
- Formik.
- Zod.
- `@hookform/resolvers`.
- Client-side validation.
- Backend validation error handling.
- Schema-based validation.
- Custom validation.
- Cross-field validation.
- Conditional validation.
- Nested objects.
- Dynamic fields.
- Form arrays.
- Default values.
- Reset functionality.
- Field-level errors.
- Submission states.
- Server validation errors.

Use React Hook Form for selected forms and Formik for other appropriate forms to demonstrate both libraries.

Use Zod for frontend validation.

Reuse schemas with the backend only when the existing backend exports or supports compatible shared schemas. Do not modify the backend merely to share validation files.

Implement forms for:

- Login.
- Registration.
- Forgot password.
- Reset password.
- Change password.
- Train search.
- Passenger details.
- Multiple passengers.
- Seat selection.
- Booking confirmation.
- Payment details where applicable.
- User profile.
- Admin train management.
- Station management.
- Route management.
- Schedule management.
- Coach management.

## 14. Server Actions and Server Functions

Demonstrate Next.js Server Actions and Server Functions.

Include:

- `'use server'`.
- Server Actions.
- Server Functions.
- Form submissions.
- `useActionState`.
- `useFormStatus`.
- `useOptimistic`.
- Server-side validation.
- Error handling.
- Redirects.
- Revalidation.
- Pending states.
- Structured results.

Use Server Actions for suitable operations such as:

- Registration.
- Profile updates.
- Password-related operations.
- Booking requests.
- Other form-driven mutations.

Important:

The Express.js backend remains the only business backend.

Server Actions must act as a frontend-side server integration layer that communicates with Express.js APIs. They must not implement a second business backend or directly access MySQL.

For operations that already have Express.js endpoints, call those endpoints instead of implementing duplicate business logic.

Validate input and perform authorization before executing sensitive operations. Never assume Server Actions are automatically secure.

## 15. Backend Integration with Next.js

Do not create a new Express.js backend.

The existing backend must continue running independently and provide the REST APIs.

Use the following Next.js capabilities where appropriate:

- Route Handlers.
- HTTP methods.
- Request and Response APIs.
- `NextRequest`.
- `NextResponse`.
- Request parameters.
- Query parameters.
- Request body parsing.
- Headers.
- Cookies.
- FormData.
- JSON responses.
- Server Actions.
- Server Functions.
- Backend API proxying where appropriate.
- Error handling.

Use Route Handlers as a frontend-side Backend-for-Frontend (BFF) layer only when there is a clear need.

Examples:

- Secure server-side API proxying.
- Cookie-based authentication integration.
- Server-side token handling.
- Aggregating responses from existing endpoints where useful.

Do not recreate the existing backend's CRUD or business logic inside Route Handlers.

Keep all business operations in Express.js.

## 16. Middleware and Proxy

Demonstrate the request interception capabilities supported by the selected Next.js version.

Include:

- Middleware or Proxy.
- Request interception.
- Redirects.
- Rewrites.
- Headers.
- Cookies.
- Route matching.
- Matcher configuration.
- Authentication-related navigation.
- Protected route navigation.
- Role-aware navigation support.

Use the appropriate feature name and implementation for the installed Next.js version.

Do not rely exclusively on Middleware or Proxy for security.

Actual authorization must be enforced by the existing Express.js backend.

The frontend must also handle unauthorized and forbidden responses correctly.

## 17. Authentication and Authorization

Integrate with the authentication system already implemented in Express.js.

First inspect how the backend handles registration, login, access tokens, refresh tokens, logout, and user roles.

Implement the following frontend screens:

### Authentication Screens

- Login.
- Registration.
- Forgot Password.
- Reset Password.
- Change Password.
- Logout.

### Authentication Features

- Login integration.
- Registration integration.
- JWT access-token handling.
- Access-token expiration handling.
- Refresh-token handling.
- Refresh-token rotation integration.
- Logout integration.
- Session expiration handling.
- Authentication state management.
- User profile retrieval.
- Current-user retrieval.
- Protected pages.
- Public pages.
- Role-based navigation.
- Unauthorized page.
- Forbidden page.

### Token Management

Follow the existing backend's authentication contract.

If the backend uses HTTP-only cookies:

- Send requests with appropriate credentials.
- Ensure frontend and backend cookie configuration is compatible.
- Do not read HTTP-only cookies using browser JavaScript.
- Handle refresh operations through the backend-supported mechanism.

If the backend returns access tokens in JSON:

- Follow the backend's existing token contract.
- Do not invent a different authentication mechanism.
- Avoid storing sensitive tokens in local storage.
- Use an appropriate secure token-handling strategy.

Implement automatic refresh when appropriate.

Handle concurrent API requests during token refresh without triggering multiple unnecessary refresh operations.

If token refresh fails, clear authenticated application state and redirect the user to login.

### Authorization

Implement role-aware UI for the roles supported by the backend.

Expected roles from the existing application:

- Passenger.
- Administrator.
- Booking Staff.
- Train Operator.

Do not assume these exact roles exist without checking the backend.

Implement:

- Protected layouts.
- Role-based navigation.
- Role-based dashboard access.
- Conditional UI.
- Permission-aware actions.
- Unauthorized and forbidden states.

The backend remains responsible for enforcing actual authorization.

## 18. Styling and UI Libraries

Integrate all the following technologies appropriately.

### Tailwind CSS

- Utility classes.
- Responsive design.
- Flexbox.
- Grid.
- Spacing.
- Typography.
- Dark mode.
- Custom styles.

### shadcn/ui

- Buttons.
- Dialogs.
- Forms.
- Select.
- Dropdowns.
- Tables.
- Tabs.
- Cards.
- Toasts.
- Navigation.

### Material UI

- ThemeProvider.
- Custom themes.
- Typography.
- Buttons.
- Dialogs.
- Tables.
- Data Grid.
- Form controls.
- Responsive components.

### Radix UI

- Dialog.
- Dropdown Menu.
- Select.
- Tabs.
- Tooltip.
- Popover.
- Accordion.
- Accessible interactive components.

Use these libraries in appropriate modules.

Maintain consistent styling and avoid unnecessary duplication.

## 19. Image, Font, and Metadata Optimization

Implement:

- `next/image`.
- Image optimization.
- Responsive images.
- Lazy loading.
- Priority loading where appropriate.
- Remote image configuration.
- `next/font`.
- Local fonts.
- Google fonts where supported.
- Font optimization.
- Root metadata.
- Page-specific metadata.
- Dynamic metadata.
- Open Graph metadata.
- Twitter metadata.
- Canonical URLs.
- Robots metadata.
- Sitemap generation.
- Robots.txt.

Apply these features to public pages, train details, and other relevant application pages.

## 20. Performance Optimization

Implement practical performance optimization techniques.

Include:

- Server Components by default.
- Appropriate Client Component boundaries.
- Dynamic imports.
- Lazy loading.
- Code splitting.
- Bundle optimization.
- Image optimization.
- Font optimization.
- Streaming.
- Suspense.
- Parallel data fetching.
- Avoiding unnecessary API requests.
- Avoiding unnecessary re-renders.
- `useMemo`.
- `useCallback`.
- React memoization where appropriate.
- Efficient client-side queries.
- Pagination.
- Cache optimization.
- Optimistic updates.
- Loading boundaries.
- Error boundaries.
- Production build optimization.

Do not introduce premature optimization.

## 21. TypeScript with Next.js

Use TypeScript throughout the frontend.

Include:

- Interfaces.
- Type aliases.
- Union types.
- Intersection types.
- Generics.
- Utility types.
- Type narrowing.
- Discriminated unions.
- Typed components.
- Typed props.
- Typed hooks.
- Typed forms.
- Typed API responses.
- Typed Server Actions.
- Typed Route Handlers.
- Typed Redux state.
- Typed TanStack Query results.
- Zod inferred types.

Use strict TypeScript configuration.

Avoid `any` unless there is a clear reason.

Create frontend types based on the actual backend API request and response contracts.

Do not create frontend types based on assumed API structures.

## 22. Train Ticket Booking Frontend Modules

Implement the following modules using Next.js.

### 22.1 User Management

- User registration.
- Login.
- Logout.
- User profile.
- User details.
- Change password.
- Reset password.
- Account management.
- Role-aware navigation.

### 22.2 Train Management

- Train list.
- Train details.
- Train search.
- Train information.
- Train status.
- Train routes.
- Train schedules.
- Train management pages for administrators.

### 22.3 Station Management

- Station search.
- Station list.
- Station details.
- Source selection.
- Destination selection.
- Station management pages for administrators.

### 22.4 Route Management

- Train routes.
- Source station.
- Destination station.
- Intermediate stations.
- Station sequence.
- Arrival and departure information.
- Route management pages.

### 22.5 Schedule Management

- Train operating days.
- Train schedules.
- Departure information.
- Arrival information.
- Station-wise timing.
- Schedule search.
- Schedule management pages.

### 22.6 Coach and Seat Management

- Coach types.
- Sleeper.
- AC First Class.
- AC 2 Tier.
- AC 3 Tier.
- AC 3 Economy if supported by backend.
- Chair Car.
- Second Sitting.
- Coach details.
- Seat layout.
- Seat availability.
- Berth types.
- Seat selection.

### 22.7 Train Search and Availability

- Source station.
- Destination station.
- Journey date.
- Train search.
- Search results.
- Train filtering.
- Train sorting.
- Available classes.
- Seat availability.
- Fare information.

### 22.8 Passenger Management

- Passenger details.
- Passenger name.
- Age.
- Gender.
- Contact information.
- Multiple passengers.
- Passenger history.
- Passenger forms.

### 22.9 Booking Management

- Booking creation.
- Passenger selection.
- Train selection.
- Journey date.
- Class selection.
- Seat selection.
- Fare calculation.
- Booking review.
- Booking confirmation.
- PNR.
- Booking history.
- Booking details.
- Booking cancellation.
- Booking status.

### 22.10 Payment Management

- Payment initiation.
- Payment confirmation.
- Payment status.
- Payment history.
- Failed-payment handling.
- Refund information.
- Invoice and receipt display.

Integrate with the existing backend payment implementation.

### 22.11 Cancellation and Refund Management

- Ticket cancellation.
- Passenger-level cancellation if supported.
- Cancellation confirmation.
- Cancellation details.
- Refund calculation display.
- Refund status.
- Cancellation history.

Do not independently calculate or override backend cancellation rules.

### 22.12 Notification Management

- In-app notifications.
- Booking confirmation.
- Payment confirmation.
- Cancellation notification.
- Refund notification.
- Train schedule change notification.
- Read/unread status.
- Notification history.

## 23. Important End-to-End Business Workflows

Implement these complete frontend workflows by communicating with the existing backend.

### Scenario 1: User Registration and Authentication

1. User opens registration.
2. User enters personal information and credentials.
3. Frontend validates using Zod.
4. Frontend submits registration to Express.js.
5. Backend validates and creates the user.
6. Frontend handles the backend response.
7. User can log in.
8. Frontend establishes the authenticated application state.
9. User can access protected pages.
10. User can log out.
11. User can use forgot password, reset password, and change password features.

### Scenario 2: Search Trains

1. User opens the train search page.
2. User selects source station.
3. User selects destination station.
4. User selects journey date.
5. Frontend validates the search form.
6. Frontend calls the actual Express.js train-search API.
7. Display matching trains.
8. Display train schedules.
9. Display available classes.
10. Display seat availability.
11. Display fare information.
12. Allow filtering and sorting.
13. Allow users to open train details.

### Scenario 3: Train Ticket Booking

1. User searches trains.
2. User selects a train.
3. User selects journey date.
4. User selects a coach/class.
5. User views available seats.
6. User enters passenger details.
7. User selects seats or berths where supported.
8. Frontend submits booking details.
9. Backend validates availability and booking rules.
10. Frontend displays the booking result.
11. User proceeds to payment.
12. Backend processes payment.
13. Frontend displays payment status.
14. Display confirmed booking and PNR.
15. Allow users to view ticket details.

### Scenario 4: Booking History and Ticket Details

1. User opens booking history.
2. Frontend retrieves bookings from Express.js.
3. Display booking history.
4. Support pagination and filtering where available.
5. User selects a booking.
6. Display PNR.
7. Display train information.
8. Display journey details.
9. Display passenger details.
10. Display coach and seat information.
11. Display payment and booking status.

### Scenario 5: Cancellation and Refund

1. User opens booking history.
2. User selects a confirmed booking.
3. User requests cancellation.
4. Display cancellation confirmation.
5. Submit the request to Express.js.
6. Backend validates ownership and cancellation rules.
7. Backend processes cancellation and refund.
8. Frontend displays cancellation status.
9. Display refund status.
10. Display updated booking history.

### Scenario 6: Administrator Management

1. Administrator logs in.
2. Administrator opens the dashboard.
3. Display relevant dashboard information.
4. Administrator manages trains.
5. Administrator manages stations.
6. Administrator manages routes.
7. Administrator manages schedules.
8. Administrator manages coaches and seats.
9. Administrator views bookings.
10. Administrator views users and relevant payment information.

## 24. Frontend Pages and Screens

Create a professional, responsive Train Ticket Booking interface.

### Public Pages

- Home.
- Train Search.
- Train Results.
- Train Details.
- Station Search.
- Login.
- Registration.
- Forgot Password.
- Reset Password.

### Passenger Pages

- Passenger Dashboard.
- User Profile.
- Change Password.
- Search Trains.
- Train Availability.
- Seat Selection.
- Passenger Details.
- Booking Review.
- Payment.
- Booking Confirmation.
- Ticket Details.
- Booking History.
- Ticket Cancellation.
- Refund Details.
- Notifications.

### Administrator Pages

- Admin Dashboard.
- User Management.
- Train Management.
- Add/Edit Train.
- Station Management.
- Route Management.
- Schedule Management.
- Coach Management.
- Seat Management.
- Booking Management.
- Payment Management.
- Cancellation Management.

Use reusable layouts, forms, tables, cards, dialogs, navigation, and shared components.

## 25. Frontend API Integration Rules

Create a centralized API integration layer.

Suggested structure:

```text
frontend/src/
├── services/
│   ├── api-client.ts
│   ├── auth-api.ts
│   ├── user-api.ts
│   ├── train-api.ts
│   ├── station-api.ts
│   ├── route-api.ts
│   ├── schedule-api.ts
│   ├── coach-api.ts
│   ├── seat-api.ts
│   ├── passenger-api.ts
│   ├── booking-api.ts
│   ├── payment-api.ts
│   ├── refund-api.ts
│   └── notification-api.ts
│
├── features/
├── hooks/
├── store/
├── validations/
└── types/
```

The API client must support:

- Base URL configuration.
- Request headers.
- Authentication.
- Cookies.
- Access-token handling.
- Refresh-token handling.
- Request interceptors where appropriate.
- Response interceptors where appropriate.
- Error handling.
- Standardized API response handling.
- Request cancellation.
- Typed responses.

Use TanStack Query for queries and mutations where appropriate.

Use Server Components for suitable server-side data fetching.

Do not expose backend secrets to the browser.

## 26. Environment Configuration

Create `frontend/.env.example`.

Include:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:<backend-port>
```

Add other variables only when genuinely required.

Use the actual backend port discovered from its configuration.

Do not assume a port number.

Keep secrets server-side. Do not expose JWT secrets, refresh-token secrets, or backend credentials through `NEXT_PUBLIC_` variables.

Configure the frontend and backend origins correctly for local development.

## 27. Application Startup

The overall project must support running both applications from the root project.

Preserve the existing backend startup configuration.

Add or configure root-level scripts to run:

- Next.js frontend.
- Existing Express.js backend.
- Both applications together where practical.

Use `concurrently` only if necessary.

Do not replace or rewrite the backend's existing package scripts.

Ensure frontend and backend ports do not conflict.

The frontend must communicate with the existing backend through its configured API base URL.

## 28. Implementation Phases

### Phase 1: Existing Backend Inspection

- Inspect the backend folder.
- Identify its startup command.
- Identify its port.
- Identify all API endpoints.
- Understand authentication.
- Understand token management.
- Understand request and response structures.
- Understand available roles.
- Understand business workflows.
- Identify missing API functionality without modifying the backend.

### Phase 2: Next.js Frontend Setup

- Create the frontend folder.
- Initialize Next.js using the CLI.
- Configure TypeScript.
- Configure App Router.
- Configure Tailwind CSS.
- Install UI libraries.
- Configure environment variables.
- Create the base folder structure.

### Phase 3: API Integration

- Implement centralized API client.
- Implement authentication integration.
- Implement token handling.
- Implement Axios integration.
- Configure TanStack Query.
- Create typed API service modules.
- Connect frontend to actual Express.js endpoints.

### Phase 4: Authentication and Authorization

- Login.
- Registration.
- Logout.
- Forgot password.
- Reset password.
- Change password.
- JWT integration.
- Refresh-token integration.
- Protected layouts.
- Role-based navigation.

### Phase 5: Core Frontend Modules

Implement:

- User Management.
- Train Management.
- Station Management.
- Route Management.
- Schedule Management.
- Coach Management.
- Seat Management.
- Passenger Management.
- Booking Management.
- Payment Management.
- Cancellation and Refund Management.
- Notification Management.

### Phase 6: Advanced Next.js Features

Implement:

- Server Components.
- Client Components.
- Rendering strategies.
- Routing and navigation.
- Data fetching.
- Caching and revalidation.
- React hooks.
- State management.
- Forms and validation.
- Server Actions.
- Server Functions.
- Route Handlers.
- Middleware or Proxy.
- Image optimization.
- Font optimization.
- Metadata.
- Performance optimization.

### Phase 7: End-to-End Workflow Integration

Implement all six business workflows using the existing Express.js backend.

Verify that all screens, API calls, state changes, and navigation work together.

### Phase 8: Final Verification

- Verify frontend startup.
- Verify backend connectivity.
- Verify all required pages.
- Verify API integration.
- Verify authentication.
- Verify refresh-token behavior.
- Verify role-based navigation.
- Verify train search.
- Verify seat availability.
- Verify booking.
- Verify PNR.
- Verify payments.
- Verify cancellation and refunds.
- Verify administrator pages.
- Verify TypeScript compilation.
- Verify the Next.js production build.

## 29. Final Acceptance Criteria

The implementation is complete only when:

1. The existing backend folder remains intact.
2. No backend business logic is recreated.
3. Only the Next.js frontend is newly developed.
4. All frontend code is inside the `frontend` folder.
5. The application uses Next.js App Router.
6. The frontend integrates with actual Express.js APIs.
7. Authentication and authorization work using the backend implementation.
8. JWT access-token and refresh-token management work.
9. Login, registration, logout, forgot password, reset password, and change password screens work.
10. All train search and booking pages work.
11. Seat availability is obtained from the backend.
12. Booking and PNR workflows work.
13. Payment, cancellation, and refund workflows are integrated.
14. Administrator pages are implemented.
15. Server Components and Client Components are used appropriately.
16. All requested routing and rendering concepts are demonstrated.
17. Data fetching and caching are implemented appropriately.
18. React hooks and state management are used meaningfully.
19. React Hook Form, Formik, and Zod are integrated.
20. Redux Toolkit, Zustand, and TanStack Query are demonstrated appropriately.
21. Tailwind CSS, shadcn/ui, Radix UI, and MUI are integrated.
22. Server Actions, Server Functions, Route Handlers, and Middleware/Proxy are demonstrated where appropriate.
23. TypeScript is used throughout the frontend.
24. The Next.js production build completes successfully.
25. The existing Express.js backend has not been modified.

**Final instruction:** This is a frontend migration from the previously developed React application to Next.js, not a backend redevelopment.

The existing Express.js backend must remain the single source of truth for business logic, authentication, database operations, booking rules, seat availability, payments, cancellation, and refunds.

Build a fully functional Next.js frontend that consumes the existing backend APIs. Demonstrate Next.js concepts through real Train Ticket Booking features rather than isolated sample pages.

Do not create a new database, new backend, duplicate business logic, test cases, documentation, Kubernetes, or monitoring features.
