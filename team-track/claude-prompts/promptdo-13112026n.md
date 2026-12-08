# Claude Code Prompt: Next.js Hospital / Healthcare Management Application

## 1. Project Overview

Create a complete, full-stack **Hospital / Healthcare Management** application using Next.js.

The application must demonstrate a broad range of modern Next.js, React, TypeScript, backend development, database integration, authentication, authorization, state management, rendering, caching, and performance optimization concepts.

This project is intended to be a practical, comprehensive learning application that demonstrates how Next.js can be used to develop a production-style full-stack application.

**Project Name:** Hospital / Healthcare Management

**Frontend and Backend:** Next.js

**Language:** TypeScript

**Database:** MySQL

**ORM:** Prisma or Drizzle ORM (select one and use it consistently)

**Build Tool:** Next.js CLI

**Routing Architecture:** Next.js App Router

**Project Location:**

`Documents/PROJECTS_TECKSTACK/NextJS_Projects/HospitalManagement_FE`

## 2. Important Instructions and Restrictions

1. Do not implement test cases, unit testing, integration testing, or E2E testing.
2. Do not implement monitoring, Kubernetes, Prometheus, Grafana, or related infrastructure.
3. There is no existing API endpoints project. Implement all required backend functionality within this Next.js application.
4. Do not inspect, reuse, reference, or depend on the following project or its API endpoints:

   `Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HospitalManagement`

5. Implement backend functionality using Next.js Route Handlers, Server Actions, Server Functions, and appropriate server-side modules.
6. Use MySQL as the primary database and integrate it through the selected ORM.
7. Do not connect to MySQL directly from browser-side components.
8. Use environment variables for database credentials, JWT secrets, OAuth credentials, and other sensitive configurations.
9. Do not hardcode secrets, passwords, tokens, or database credentials.
10. Use the latest stable compatible versions of Next.js, React, TypeScript, and other dependencies. Verify APIs against the installed versions instead of relying on outdated Next.js conventions.
11. Do not implement all features as theoretical examples. Implement them in the actual application wherever they make sense.
12. Avoid unnecessary abstractions and duplicated implementations. Maintain a clean, reusable, modular architecture.
13. Ensure the application can be started and used locally with clear setup instructions.

## 3. Next.js Fundamentals

Implement and demonstrate the following Next.js fundamentals:

- Next.js project structure and conventions.
- Next.js application lifecycle and request handling.
- App Router architecture.
- `page.tsx` and `layout.tsx`.
- Root layout and nested layouts.
- Template files.
- Loading UI using `loading.tsx`.
- Error handling using `error.tsx` and `global-error.tsx`.
- Not Found handling using `not-found.tsx`.
- Route groups.
- Private folders.
- Dynamic segments.
- Catch-all and optional catch-all segments.
- Parallel routes.
- Intercepting routes.
- Metadata and viewport configuration.
- `next.config.ts` configuration.
- Environment variables.
- Static assets and public directory.
- Absolute imports and path aliases.
- Next.js CLI commands.
- Development and production builds.

## 4. Routing and Navigation

Implement the different Next.js routing and navigation capabilities using actual application pages.

Include:

- Static routes.
- Dynamic routes.
- Nested routes.
- Catch-all routes.
- Optional catch-all routes.
- Route groups.
- Parallel routes.
- Intercepting routes.
- Private folders.
- Programmatic navigation.
- Declarative navigation using `Link`.
- `useRouter`.
- `usePathname`.
- `useSearchParams`.
- `useParams`.
- `redirect`.
- `permanentRedirect`.
- `notFound`.
- Route handlers.
- Navigation between layouts.
- Search parameters and query-string handling.
- Backward and forward navigation.
- Active navigation menus.
- Protected routes and role-based navigation.

Use meaningful routes for patients, doctors, appointments, hospitals, medical records, prescriptions, laboratory, billing, pharmacy, and administration.

## 5. Server Components and Client Components

Demonstrate Server Components and Client Components throughout the application.

### Server Components

- Use Server Components by default.
- Fetch data directly from server-side services.
- Access the database securely from server-side modules.
- Implement server-side authentication and authorization.
- Render data-driven pages on the server.
- Implement secure access to sensitive healthcare information.

### Client Components

- Use Client Components wherever browser interactivity is required.
- Demonstrate the `use client` directive.
- Implement interactive forms, dialogs, dropdowns, tabs, tables, and filters.
- Implement client-side state management.
- Demonstrate browser events and React hooks.
- Implement client-side navigation and interactive dashboards.

Clearly separate server-only and client-side code.

Do not unnecessarily convert entire pages into Client Components.

## 6. Rendering Strategies

Demonstrate the Next.js rendering strategies with appropriate application scenarios.

Include:

- Static Site Generation (SSG).
- Server-Side Rendering (SSR).
- Incremental Static Regeneration (ISR).
- Client-Side Rendering (CSR).
- Dynamic rendering.
- Static rendering.
- Streaming.
- Suspense boundaries.
- Partial rendering capabilities supported by the selected Next.js version.
- Loading UI and streaming responses.
- Hydration.
- Hydration error handling.

Suggested usage:

- Public hospital information: Static rendering.
- Public doctor profiles: Static rendering or ISR.
- Authenticated patient dashboard: Dynamic server rendering.
- Appointment availability: Dynamic data fetching.
- Interactive appointment booking: Client Components with server-side mutations.
- Patient medical records: Secure dynamic rendering.

Document where each strategy is used and why.

## 7. Data Fetching and API Integration

Implement and demonstrate the available Next.js data-fetching concepts.

Include:

- Native `fetch`.
- Server-side data fetching.
- Client-side data fetching.
- Fetching data inside Server Components.
- Fetching data inside Client Components.
- Parallel data fetching.
- Sequential data fetching.
- Dependent data fetching.
- Data fetching using Axios.
- TanStack Query / React Query.
- Query and mutation operations.
- Pagination.
- Sorting.
- Filtering.
- Searching.
- Infinite scrolling where appropriate.
- Error handling.
- Loading states.
- Request deduplication where supported.
- Data serialization and transfer between Server and Client Components.
- API response handling.
- Centralized API and service layers.

Use native Next.js server-side data fetching where appropriate and Axios or TanStack Query for suitable client-side use cases.

Do not introduce unnecessary API calls when a Server Component can securely access a server-side service directly.

## 8. Caching and Revalidation

Demonstrate the caching and revalidation capabilities supported by the selected Next.js version.

Include:

- Fetch caching.
- Request memoization.
- Data caching.
- Full Route Cache, where applicable.
- Router Cache.
- Time-based revalidation.
- On-demand revalidation.
- `revalidatePath`.
- `revalidateTag`.
- `unstable_cache` or its supported replacement, if applicable.
- Cache tags.
- Cache invalidation.
- Cache control.
- Dynamic data and cache behavior.
- Cache configuration for Route Handlers.
- Cache behavior in Server Components.
- Client-side query caching with TanStack Query.

Important healthcare requirement:

Never accidentally cache private patient information, medical records, prescriptions, billing information, authentication responses, or other user-specific sensitive data in a shared cache.

Clearly demonstrate public-data caching versus authenticated private-data handling.

## 9. React Hooks in Next.js

Demonstrate commonly used React hooks in actual application features.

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

Also demonstrate relevant Next.js hooks:

- `useRouter`.
- `usePathname`.
- `useSearchParams`.
- `useParams`.
- `useSelectedLayoutSegment`.
- `useSelectedLayoutSegments`.
- `useServerInsertedHTML` where appropriate.

Use hooks in meaningful scenarios rather than creating isolated demonstration pages for every hook.

## 10. State Management

Demonstrate different state-management approaches commonly used in React applications.

Include:

### React Built-in State Management

- `useState`.
- `useReducer`.
- Context API.
- Context Provider.
- Custom hooks.
- Global state using Context.
- Local component state.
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
- Global and local state patterns.

Use different approaches for different application modules to demonstrate their practical differences. Avoid maintaining multiple competing global sources of truth for the same data.

Suggested examples:

- Context API: Authentication and theme state.
- Redux Toolkit: Complex application-wide workflow state.
- Zustand: Lightweight UI state such as sidebar, filters, and preferences.
- Local state: Individual forms, dialogs, and components.
- TanStack Query: Server-state management.

Document when to use each approach and how they differ.

## 11. Forms and Validation

Implement comprehensive form handling using:

- React Hook Form.
- Formik.
- Zod.
- `@hookform/resolvers`.
- Client-side validation.
- Server-side validation.
- Schema-based validation.
- Custom validation.
- Cross-field validation.
- Conditional validation.
- Nested forms and objects.
- Dynamic fields.
- Form arrays.
- Form reset.
- Default values.
- Form submission.
- Field-level errors.
- Server validation errors.
- Form loading and submission states.
- File upload validation.

Use React Hook Form for selected forms and Formik for other suitable forms to demonstrate both libraries.

Use Zod schemas for validation and reuse validation logic safely between client and server where appropriate.

Implement forms for:

- Patient registration.
- Patient profile management.
- Doctor registration and profile management.
- Appointment booking.
- Appointment rescheduling.
- Hospital management.
- Medical record entry.
- Prescription creation.
- Laboratory test requests.
- Laboratory report entry.
- Billing.
- Payment information.
- Pharmacy inventory and dispensing.
- User management.

## 12. Server Actions and Server Functions

Implement Server Actions and Server Functions for suitable application operations.

Include:

- Server Action creation.
- `'use server'` directive.
- Form submissions using Server Actions.
- Server Actions with React Hook Form or Formik where appropriate.
- `useActionState`.
- `useFormStatus`.
- `useOptimistic`.
- Server-side validation.
- Authentication and authorization inside Server Actions.
- Database mutations.
- Error handling.
- Revalidation after mutations.
- Redirects after successful operations.
- Returning structured results.
- Handling pending and failed operations.

Use Server Actions for operations such as patient registration, profile updates, appointment booking, prescription creation, and other appropriate form-driven mutations.

Never treat Server Actions as automatically secure. Validate input and authorize every operation on the server.

## 13. Backend Development with Next.js

Implement the backend within the Next.js application itself.

Use:

- Route Handlers.
- HTTP methods: GET, POST, PUT, PATCH, DELETE.
- Request and Response APIs.
- `NextRequest`.
- `NextResponse`.
- Route parameters.
- Query parameters.
- Request body parsing.
- Headers.
- Cookies.
- File uploads.
- FormData.
- JSON responses.
- HTTP status codes.
- Centralized error handling.
- Request validation.
- Authentication and authorization.
- Service layer.
- Repository layer.
- Database layer.
- DTOs.
- Input and output schemas.
- API response standardization.
- Pagination and filtering.
- API versioning where appropriate.

Create REST API endpoints for the application's modules.

Keep Route Handlers thin. Move business logic into reusable server-side services and keep database operations in appropriate repository/data-access modules.

Implement a modular backend architecture within Next.js instead of creating a separate Node.js/Express.js application.

## 14. Database Integration and ORM

Use MySQL as the database.

Use Prisma ORM or Drizzle ORM. Select one and implement it consistently.

Include:

- MySQL database connection.
- ORM configuration.
- Database schema.
- Models/entities.
- Migrations.
- Seed data.
- CRUD operations.
- Relationships.
- One-to-one relationships.
- One-to-many relationships.
- Many-to-many relationships.
- Transactions.
- Joins and relational queries.
- Pagination.
- Sorting.
- Filtering.
- Aggregations.
- Unique constraints.
- Foreign keys.
- Indexes.
- Database-level validation.
- Soft deletes where appropriate.
- Connection management.
- Error handling.
- Repository pattern.

Create a sensible database design for all ten modules.

Suggested database entities include:

- Users.
- Roles.
- Permissions.
- Patients.
- Doctors.
- DoctorSpecializations.
- Hospitals.
- Departments.
- DoctorHospitalAssignments.
- DoctorAvailability.
- Appointments.
- MedicalRecords.
- Prescriptions.
- PrescriptionItems.
- Medicines.
- LaboratoryTests.
- LabRequests.
- LabReports.
- Invoices.
- InvoiceItems.
- Payments.
- PharmacyInventory.
- MedicationDispensing.
- Notifications.
- RefreshTokens.
- MFAConfigurations.
- OAuthAccounts.
- AuditLogs.

Use appropriate foreign keys and relationships.

Do not store passwords in plain text. Hash passwords using a secure password-hashing algorithm.

For payment information, do not store raw card numbers, CVVs, or other sensitive payment credentials.

Use database transactions for operations that require multiple related database changes.

## 15. Middleware and Proxy

Demonstrate the request interception capabilities supported by the installed Next.js version.

Include:

- Middleware or Proxy based on the selected Next.js version.
- Request interception.
- Response modification.
- Redirects.
- Rewrites.
- Request and response headers.
- Cookie handling.
- Route matching.
- Matcher configuration.
- Authentication-related redirects.
- Role-aware navigation support.
- Locale or other request-based routing where appropriate.

Important:

Use Middleware or Proxy for lightweight request handling and navigation decisions. Do not use it as the only authentication or authorization security boundary.

Perform actual authorization inside Route Handlers, Server Actions, and server-side service functions.

Document the version-specific implementation and avoid obsolete APIs.

## 16. Authentication and Authorization

Implement a complete authentication and authorization system.

### Authentication

- User registration.
- Login.
- Logout.
- Password hashing.
- Password verification.
- JWT authentication.
- Access token generation.
- Access token validation.
- Access token expiration.
- Refresh token generation.
- Refresh token rotation.
- Refresh token storage and revocation.
- Token expiration handling.
- Session management.
- Forgot password.
- Reset password.
- Change password.
- Account status management.

### Authorization

Implement Role-Based Access Control (RBAC).

Suggested roles:

- Super Admin.
- Hospital Admin.
- Doctor.
- Patient.
- Laboratory Staff.
- Pharmacist.
- Billing Staff.
- Receptionist.

Implement:

- Role-based permissions.
- Permission-based access.
- Protected pages.
- Protected Route Handlers.
- Protected Server Actions.
- Server-side authorization.
- Resource-level authorization.
- Hospital-level data access restrictions.
- Patient-specific medical record access restrictions.

### Multi-Factor Authentication

Demonstrate MFA using an appropriate secure implementation.

Include:

- MFA enrollment.
- MFA verification.
- TOTP-based authentication.
- Recovery codes.
- MFA enable/disable.
- MFA challenge during login.

### OAuth 2.0

Implement OAuth 2.0 / OpenID Connect login using a suitable authentication library and a configurable provider such as Google.

Include:

- OAuth authorization flow.
- Authorization code flow.
- Callback handling.
- OAuth account linking.
- OAuth session handling.
- Provider configuration.
- Secure state and PKCE handling where applicable.

Do not invent unsupported OAuth provider credentials. Configure credentials through environment variables.

For JWT and refresh-token flows, use secure cookie handling, appropriate token rotation, and revocation mechanisms.

Document the authentication flow, token lifecycle, and authorization checks.

## 17. Styling and UI Libraries

Demonstrate multiple styling approaches and UI libraries within the application.

Include:

### Material UI (MUI)

- ThemeProvider.
- Custom themes.
- Typography.
- Buttons.
- Dialogs.
- Tables.
- Data grids where appropriate.
- Forms.
- Responsive layouts.

### Tailwind CSS

- Utility classes.
- Responsive design.
- Flexbox.
- Grid.
- Spacing.
- Typography.
- Dark mode where appropriate.
- Custom configuration.

### Radix UI

- Dialog.
- Dropdown Menu.
- Select.
- Tabs.
- Tooltip.
- Popover.
- Accordion.
- Accessible interactive components.

### shadcn/ui

- Reusable components.
- Form components.
- Data tables.
- Dialogs.
- Dropdowns.
- Navigation.
- Toast notifications.
- Cards.

Use these libraries in appropriate modules to demonstrate their practical usage. Maintain a consistent visual design despite using multiple libraries.

Avoid unnecessarily mixing multiple UI implementations within the same component.

## 18. Image, Font, and Metadata Optimization

Implement:

- `next/image`.
- Image optimization.
- Responsive images.
- Image dimensions.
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

Use these features in hospital pages, doctor profiles, public pages, and other suitable areas.

## 19. Performance Optimization

Demonstrate practical performance optimization techniques.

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
- Avoiding unnecessary API calls.
- Avoiding unnecessary re-renders.
- `useMemo`.
- `useCallback`.
- React memoization where appropriate.
- Efficient database queries.
- Database indexes.
- Pagination.
- Cache optimization.
- Optimistic UI updates.
- Loading and error boundaries.
- Production build optimization.

Do not introduce premature optimization or unnecessary complexity.

## 20. TypeScript with Next.js

Use TypeScript throughout the entire application.

Include:

- TypeScript interfaces.
- Type aliases.
- Union types.
- Intersection types.
- Enums or appropriate alternatives.
- Generics.
- Utility types.
- Type narrowing.
- Discriminated unions.
- Strict null checks.
- Typed React components.
- Typed props.
- Typed hooks.
- Typed Server Actions.
- Typed Route Handlers.
- Typed API responses.
- Typed database operations.
- Zod inferred types.
- Shared types between server and client where safe.

Enable strict TypeScript configuration.

Avoid `any` unless there is a clear and documented reason.

## 21. Microservices / Business Modules

The application must contain the following ten logical microservice modules.

Since this solution is a single Next.js application, implement these as independently organized domain modules and backend service boundaries within the Next.js project. Do not create ten separate deployed services or separate Node.js applications.

Each module must have its own:

- Domain models.
- Validation schemas.
- Service layer.
- Repository/data-access layer.
- Route Handlers where required.
- Server Actions where appropriate.
- UI pages and components.
- Authorization rules.
- Database entities and relationships.

### 21.1 Patient Service

Implement:

- Patient registration.
- Patient login integration.
- Patient profile management.
- Patient personal details.
- Contact information.
- Emergency contact.
- Patient medical history.
- Patient dashboard.
- Patient appointment history.
- Patient medical records.
- Patient prescriptions.
- Patient laboratory reports.
- Patient billing history.

### 21.2 Doctor Service

Implement:

- Doctor registration.
- Doctor profile management.
- Doctor specialization.
- Doctor qualifications.
- Doctor experience.
- Doctor department.
- Doctor hospital assignment.
- Doctor availability.
- Doctor dashboard.
- Doctor appointment list.
- Doctor patient information access.
- Doctor consultation management.

### 21.3 Appointment Service

Implement:

- Appointment booking.
- Appointment rescheduling.
- Appointment cancellation.
- Appointment confirmation.
- Appointment status management.
- Doctor availability management.
- Appointment slot management.
- Appointment history.
- Appointment search and filtering.
- Prevent duplicate bookings.
- Prevent overlapping appointments.
- Appointment notifications.

### 21.4 Hospital Service

Implement:

- Hospital registration.
- Hospital profile management.
- Hospital details.
- Hospital branches.
- Departments.
- Doctor assignments.
- Hospital staff.
- Hospital facilities.
- Hospital operating hours.
- Hospital administration dashboard.

### 21.5 Medical Records Service

Implement:

- Patient medical records.
- Consultation records.
- Diagnosis.
- Clinical notes.
- Medical history.
- Allergies.
- Previous treatments.
- Attachments and medical documents.
- Medical record search.
- Medical record access restrictions.

### 21.6 Prescription Service

Implement:

- Prescription creation.
- Prescription updates.
- Prescription details.
- Medicine selection.
- Dosage.
- Frequency.
- Duration.
- Instructions.
- Prescription history.
- Prescription status.
- Doctor authorization.
- Pharmacy integration.

### 21.7 Laboratory Service

Implement:

- Laboratory test catalog.
- Test categories.
- Test requests.
- Test scheduling.
- Sample collection status.
- Laboratory processing status.
- Test results.
- Report generation.
- Report upload.
- Doctor access to reports.
- Patient access to reports.
- Laboratory staff dashboard.

### 21.8 Billing Service

Implement:

- Invoice generation.
- Invoice items.
- Consultation charges.
- Laboratory charges.
- Medicine charges.
- Discounts.
- Tax calculation.
- Payment tracking.
- Payment status.
- Refund records.
- Billing history.
- Printable invoices.
- Payment gateway integration through a configurable provider or safe local demonstration mode.

Never store raw payment card information.

### 21.9 Pharmacy Service

Implement:

- Medicine catalog.
- Medicine categories.
- Medicine inventory.
- Stock management.
- Stock adjustments.
- Prescription-based dispensing.
- Medicine availability.
- Batch numbers.
- Expiry dates.
- Low-stock information.
- Dispensing history.
- Pharmacy dashboard.

### 21.10 Notification Service

Implement:

- In-app notifications.
- Email notifications through configurable SMTP/provider settings.
- Appointment confirmation.
- Appointment cancellation.
- Appointment reminders.
- Prescription notifications.
- Laboratory report notifications.
- Billing notifications.
- Payment confirmation.
- Notification read/unread status.
- Notification history.
- Notification preferences.

## 22. Important End-to-End Business Scenarios

Implement the following workflows completely. Do not stop at creating individual CRUD pages.

### Scenario 1: Patient Registration

1. Patient opens the registration page.
2. Patient enters personal details and account credentials.
3. Validate the submitted information using Zod.
4. Submit through an appropriate Server Action or Route Handler.
5. Hash the password securely.
6. Create the patient and user records in MySQL.
7. Assign the Patient role.
8. Create the authentication session or issue tokens.
9. Display registration success.
10. Redirect to the patient dashboard.
11. Demonstrate login and logout.

### Scenario 2: Doctor Appointment Booking

1. Patient logs in.
2. Patient searches for hospitals.
3. Patient selects a department.
4. Patient searches for doctors.
5. Patient views doctor details.
6. Patient checks doctor availability.
7. Patient selects an available appointment slot.
8. Patient submits the appointment request.
9. Server validates the selected slot.
10. Prevent overlapping and duplicate bookings.
11. Save the appointment in MySQL using an appropriate transaction.
12. Update the appointment status.
13. Generate an appointment confirmation.
14. Notify the patient and doctor.
15. Display the appointment in both dashboards.

### Scenario 3: Appointment Availability Management

1. Doctor logs in.
2. Doctor configures working days.
3. Doctor configures available time slots.
4. Doctor configures consultation duration.
5. Doctor configures unavailable dates and breaks.
6. Patient views the available slots.
7. Patient books an appointment.
8. The booked slot becomes unavailable.
9. Doctor can view upcoming appointments.
10. Doctor can update appointment status.
11. Patient can request cancellation or rescheduling according to business rules.

### Scenario 4: Laboratory Test Requests and Reports

1. Doctor opens a patient's medical record.
2. Doctor selects laboratory tests.
3. Doctor creates a lab test request.
4. The system saves the request.
5. Laboratory staff views pending requests.
6. Laboratory staff updates sample collection status.
7. Laboratory staff updates processing status.
8. Laboratory staff enters test results.
9. Generate and publish the laboratory report.
10. Notify the doctor and patient.
11. Patient and doctor can securely view the report.

### Scenario 5: Prescription Generation

1. Doctor opens an appointment.
2. Doctor reviews patient medical history.
3. Doctor records consultation details and diagnosis.
4. Doctor selects medicines.
5. Doctor enters dosage, frequency, duration, and instructions.
6. Validate prescription details.
7. Save the prescription.
8. Associate it with the patient and appointment.
9. Notify the patient.
10. Pharmacy staff views the prescription.
11. Pharmacy staff dispenses the prescribed medicines.
12. Update inventory and dispensing records.

### Scenario 6: Billing and Payments

1. Generate billing entries based on consultation, laboratory services, and medicines.
2. Calculate applicable charges, discounts, and taxes.
3. Generate an invoice.
4. Display invoice details to the patient.
5. Allow payment through a configurable payment gateway or safe local demonstration mode.
6. Record payment details and transaction reference.
7. Update payment status.
8. Generate payment confirmation.
9. Notify the patient.
10. Display payment and invoice history.
11. Support appropriate failed-payment and refund status handling.

## 23. UI Pages and Dashboards

Create a professional, responsive healthcare management UI.

Include the following:

### Public Pages

- Home page.
- About hospital.
- Hospital directory.
- Doctor directory.
- Doctor details.
- Department directory.
- Contact page.
- Login.
- Patient registration.
- Forgot password.
- Reset password.

### Patient Dashboard

- Overview.
- Profile.
- Search hospitals.
- Search doctors.
- Book appointment.
- My appointments.
- Medical records.
- Prescriptions.
- Laboratory reports.
- Billing.
- Payments.
- Notifications.

### Doctor Dashboard

- Overview.
- Profile.
- Availability management.
- Appointment management.
- Patient list.
- Patient medical records.
- Consultation management.
- Prescription creation.
- Laboratory requests.
- Laboratory reports.
- Notifications.

### Hospital Admin Dashboard

- Overview.
- Hospital management.
- Department management.
- Doctor management.
- Staff management.
- Patient management.
- Appointment management.
- Reports.
- Notifications.

### Laboratory Dashboard

- Overview.
- Test catalog.
- Pending requests.
- Sample collection.
- Test processing.
- Report entry.
- Published reports.

### Pharmacy Dashboard

- Overview.
- Medicine catalog.
- Inventory.
- Stock management.
- Prescription queue.
- Medicine dispensing.
- Expiry management.

### Billing Dashboard

- Overview.
- Invoice management.
- Payment management.
- Payment history.
- Refund management.
- Billing reports.

### Super Admin Dashboard

- Overview.
- User management.
- Role management.
- Permission management.
- Hospital management.
- System configuration.
- Audit logs.

Ensure users can access only the pages and information permitted by their roles.

## 24. Suggested Project Architecture

Use a modular, feature-oriented architecture.

A suggested structure is:

```text
HospitalManagement_FE/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (patient)/
│   │   ├── (doctor)/
│   │   ├── (admin)/
│   │   ├── (laboratory)/
│   │   ├── (pharmacy)/
│   │   ├── (billing)/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── forms/
│   │   ├── tables/
│   │   └── ui/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── patients/
│   │   ├── doctors/
│   │   ├── appointments/
│   │   ├── hospitals/
│   │   ├── medical-records/
│   │   ├── prescriptions/
│   │   ├── laboratory/
│   │   ├── billing/
│   │   ├── pharmacy/
│   │   └── notifications/
│   │
│   ├── server/
│   │   ├── auth/
│   │   ├── database/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── authorization/
│   │   └── utilities/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── validations/
│   │   ├── constants/
│   │   ├── utilities/
│   │   └── configuration/
│   │
│   ├── hooks/
│   ├── store/
│   ├── types/
│   ├── providers/
│   └── styles/
│
├── scripts/
├── documentation/
├── .env.example
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

Adjust the structure when necessary to follow the selected Next.js version's conventions. Do not create unnecessary empty folders.

Keep database access and sensitive server-side functionality in server-only modules. Ensure Client Components cannot accidentally import database clients, secrets, or other server-only dependencies.

## 25. Environment Configuration

Create a `.env.example` file with all required configuration keys.

Include appropriate variables for:

- MySQL database URL.
- Authentication secret.
- JWT secret.
- Refresh token secret if separately required.
- OAuth client ID.
- OAuth client secret.
- OAuth callback URL.
- MFA configuration where applicable.
- Email provider configuration.
- Payment gateway configuration.
- Application URL.
- File storage configuration if required.

Do not commit actual credentials.

Document the purpose of each variable and how to configure it.

## 26. Documentation Requirements - Ignore this section for now, will check in later requests.

Claude should IGNORE THIS SECTION 26. No documenation should be generated in this request.

Create detailed Markdown documentation under the `documentation/` folder.

Each document must explain what was implemented, why it was implemented, where it is located, and how it works in the actual application.

Create the following files:

1. `01-project-overview.md`
2. `02-project-architecture.md`
3. `03-nextjs-fundamentals.md`
4. `04-routing-and-navigation.md`
5. `05-server-and-client-components.md`
6. `06-rendering-strategies.md`
7. `07-data-fetching-and-api-integration.md`
8. `08-caching-and-revalidation.md`
9. `09-react-hooks.md`
10. `10-state-management.md`
11. `11-forms-and-validation.md`
12. `12-server-actions-and-server-functions.md`
13. `13-backend-development-and-route-handlers.md`
14. `14-mysql-and-orm.md`
15. `15-middleware-and-proxy.md`
16. `16-authentication-and-authorization.md`
17. `17-styling-and-ui-libraries.md`
18. `18-image-font-and-metadata-optimization.md`
19. `19-performance-optimization.md`
20. `20-typescript-implementation.md`
21. `21-business-modules.md`
22. `22-end-to-end-business-workflows.md`
23. `23-api-endpoints-reference.md`
24. `24-database-schema-reference.md`
25. `25-environment-configuration.md`
26. `26-implementation-changelog.md`

### Documentation Rules

- Explain each concept in beginner-friendly language.
- Include actual file paths.
- Include important code snippets from the implemented application.
- Explain the execution flow.
- Explain how frontend pages communicate with server-side functionality.
- Explain how Server Components, Client Components, Server Actions, and Route Handlers interact.
- Explain database relationships.
- Include actual API endpoint methods and paths.
- Include authentication and authorization flows.
- Document the implementation of each required Next.js feature.
- Clearly identify concepts implemented through actual application features.
- Do not claim that a feature is implemented if it is only described in documentation.
- Maintain the documentation as the implementation progresses.

## 27. Implementation Approach

Implement the application in the following phases.

### Phase 1: Project Setup

- Create the Next.js project.
- Configure TypeScript.
- Configure App Router.
- Configure styling libraries.
- Configure dependencies.
- Configure environment variables.
- Configure MySQL and ORM.
- Create the base architecture.

### Phase 2: Database and Backend Foundation

- Design database models.
- Create migrations.
- Implement database connection.
- Implement repository and service layers.
- Implement Route Handlers.
- Implement shared validation schemas.
- Implement common API response and error-handling utilities.

### Phase 3: Authentication and Authorization

- Implement registration.
- Implement login and logout.
- Implement JWT and refresh-token management.
- Implement session handling.
- Implement RBAC.
- Implement MFA.
- Implement OAuth 2.0 / OIDC.
- Implement protected server-side operations.

### Phase 4: Core Business Modules

Implement the ten modules:

- Patient.
- Doctor.
- Appointment.
- Hospital.
- Medical Records.
- Prescription.
- Laboratory.
- Billing.
- Pharmacy.
- Notification.

### Phase 5: Frontend and Dashboards

- Implement public pages.
- Implement role-based dashboards.
- Implement module pages.
- Implement forms.
- Implement tables.
- Implement filters and pagination.
- Implement navigation.
- Implement responsive UI.

### Phase 6: Advanced Next.js Concepts

Integrate and demonstrate:

- Rendering strategies.
- Server and Client Components.
- Data fetching.
- Caching and revalidation.
- React hooks.
- State management.
- Server Actions.
- Server Functions.
- Middleware or Proxy.
- Image and font optimization.
- Metadata.
- Performance optimization.

### Phase 7: Business Workflow Integration

Implement and verify all six end-to-end business scenarios.

Ensure the modules communicate through clear internal service boundaries and consistent database operations.

### Phase 8: Documentation and Final Verification

- Complete all Markdown documentation.
- Verify database migrations and seed data.
- Verify all implemented pages and API endpoints.
- Verify authentication and authorization.
- Verify the six business workflows manually.
- Verify the production build.
- Resolve TypeScript and build errors.
- Update the implementation changelog.

## 28. Final Acceptance Criteria

The implementation is complete only when:

1. The Next.js application starts successfully.
2. MySQL integration works.
3. ORM models and migrations are available.
4. All ten business modules are implemented.
5. All six business workflows are functional.
6. Registration, login, and logout work.
7. JWT and refresh-token management are implemented.
8. RBAC and resource-level authorization work.
9. MFA and OAuth 2.0 / OIDC are implemented with configurable credentials.
10. Required Route Handlers and Server Actions are implemented.
11. Required routing and rendering concepts are demonstrated.
12. Required data-fetching and caching concepts are demonstrated.
13. React hooks and state-management approaches are used in meaningful features.
14. React Hook Form, Formik, and Zod are demonstrated.
15. MUI, Tailwind CSS, Radix UI, and shadcn/ui are used appropriately.
16. Image, font, and metadata optimization are implemented.
17. Sensitive healthcare data is protected from unauthorized access and unsafe caching.
18. The application has a responsive and consistent UI.
19. All requested documentation files are created and updated.
20. The production build completes successfully.

**Important final instruction:** Build a functional application, not merely a collection of sample pages or isolated concept demonstrations. Every major concept must be connected to a meaningful Hospital / Healthcare Management use case. Prioritize correctness, maintainability, security, and clear documentation over unnecessary complexity.
