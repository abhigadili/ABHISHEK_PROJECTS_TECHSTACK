# Project: Hospital / Healthcare Management – Next.js Application

## 1. Project Objective

Create a comprehensive, enterprise-level **Hospital / Healthcare Management application** using the latest stable Next.js version, React, TypeScript, and Next.js CLI.

The primary objective is to build a fully functional healthcare management application that demonstrates Next.js fundamentals, routing, rendering strategies, Server Components, Client Components, data fetching, caching, revalidation, state management, forms, Server Actions, backend development, database integration, authentication, authorization, and performance optimization.

This project is intended to demonstrate the Next.js ecosystem from beginner to senior-level developer concepts through a real-world Hospital Management application.

### Important Requirements

1. Do not implement test cases, unit testing, E2E testing, monitoring, Kubernetes, Prometheus, Grafana, or similar infrastructure-related functionality.
2. Focus on implementing a complete Next.js application, including frontend and appropriate Next.js backend capabilities.
3. Reuse all existing Node.js backend APIs and their associated MySQL databases wherever available.
4. Do not unnecessarily recreate existing backend APIs, microservices, business logic, or databases.
5. Every major Next.js concept mentioned in this prompt must have at least one meaningful implementation in an appropriate application module or page.
6. Avoid creating standalone demonstration pages unrelated to Hospital Management.
7. Implement Next.js concepts through meaningful healthcare-related business scenarios.
8. Maintain clean, reusable, scalable, and maintainable application architecture.
9. Prefer the App Router architecture.
10. Demonstrate both Server Components and Client Components appropriately.
11. Use the latest supported Next.js conventions and APIs rather than outdated Pages Router patterns for the main application.
12. Where Pages Router concepts are relevant for understanding legacy Next.js applications, demonstrate them only through a separate, isolated example if appropriate.

---

## 2. Project Locations

### Existing Node.js Backend

The existing Node.js Hospital Management application is available at:

`Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HospitalManagement`

### New Next.js Application

Create the Next.js application at:

`Documents/PROJECTS_TECKSTACK/NextJS_Projects/HospitalManagement`

Do not modify or overwrite the existing Node.js backend project.

### Backend Discovery and Verification

Before starting implementation:

1. Inspect the existing Node.js Hospital Management project.
2. Identify all available microservices and their responsibilities.
3. Identify all existing API endpoints, HTTP methods, request payloads, response structures, authentication requirements, and error response formats.
4. Inspect routes, controllers, services, middleware, and configuration files.
5. Identify all MySQL databases associated with the microservices.
6. Inspect existing environment configuration files to understand API base URLs and service ports.
7. The existing APIs are believed to be running on port `30080`. Verify whether the backend is actually running on this port.
8. Verify API availability using appropriate HTTP requests.
9. If port `30080` is unavailable, inspect project configuration to identify the actual ports.
10. Identify whether the backend exposes a centralized API gateway or individual microservice endpoints.
11. Identify authentication mechanisms, JWT configuration, access token expiration, refresh token mechanisms, OAuth2, and MFA support.
12. Identify available Swagger/OpenAPI specifications or other API documentation.

**Important:**

- Do not assume that configured API endpoints are operational.
- Differentiate between configured endpoints and currently operational endpoints.
- Do not invent API endpoints, request fields, response fields, or authentication mechanisms.
- Do not connect directly to MySQL from browser-side components.
- Use the existing backend APIs for functionality already implemented in Node.js.
- Do not modify the existing Node.js backend.
- If an API or functionality is missing, document it separately.
- If an API is temporarily unavailable, document the issue and continue implementing other available modules.

---

## 3. Technology Stack

Use the following technologies.

### Core Technologies

- Latest stable Next.js
- React
- TypeScript
- Next.js CLI
- Node.js runtime where required
- HTML5
- CSS3

### Application Architecture

- App Router
- Server Components
- Client Components
- Server Actions
- Server Functions
- Route Handlers
- Middleware / Proxy based on the selected Next.js version
- Next.js Configuration
- Environment Variables

Use the latest stable Next.js version and follow its currently supported architecture.

---

## 4. Next.js Fundamentals

Implement the following concepts throughout the application.

- What is Next.js
- Next.js Architecture
- Next.js Application Structure
- Next.js CLI
- Project Initialization
- Development Server
- Production Build
- Next.js Configuration
- next.config.ts
- Environment Variables
- Public and Private Environment Variables
- TypeScript Configuration
- Static Assets
- public Folder
- Application Entry Points
- App Router
- Layout Architecture
- Root Layout
- Nested Layouts
- Templates
- Loading UI
- Error UI
- Global Error UI
- Not Found UI
- Metadata
- generateMetadata()
- generateStaticParams()
- Dynamic Rendering
- Static Rendering
- Streaming
- Suspense
- Error Handling
- Font Optimization
- Image Optimization

Demonstrate these concepts through actual Hospital Management pages.

---

## 5. Next.js Routing and Navigation – Must Have

Implement the Next.js App Router and its routing capabilities comprehensively.

### 5.1 Basic Routing

Cover:

- App Router
- File-System-Based Routing
- page.tsx
- layout.tsx
- template.tsx
- loading.tsx
- error.tsx
- global-error.tsx
- not-found.tsx
- default.tsx
- Route Groups
- Private Folders
- Dynamic Routes
- Catch-All Routes
- Optional Catch-All Routes
- Static Routes
- Nested Routes
- Parallel Routes
- Intercepting Routes
- Route Segment Configuration

### 5.2 Advanced Routing

Implement:

- Dynamic Route Segments
- Dynamic Parameters
- Multiple Dynamic Segments
- Catch-All Segments
- Optional Catch-All Segments
- Route Groups
- Parallel Routes
- Intercepting Routes
- Modal-Based Routing
- Private Folders
- Route-Level Layouts
- Nested Layouts
- Multiple Layouts
- Template Components
- Route Segment Loading
- Error Boundaries
- Global Error Handling
- notFound()
- redirect()
- permanentRedirect()
- usePathname()
- useRouter()
- useSearchParams()
- useParams()
- useSelectedLayoutSegment()
- useSelectedLayoutSegments()
- router.push()
- router.replace()
- router.back()
- router.forward()
- router.refresh()
- router.prefetch()
- Link Component
- Programmatic Navigation
- Query Parameters
- Search Parameters
- Navigation Events where supported

### 5.3 Route Handlers

Implement:

- Route Handlers
- GET
- POST
- PUT
- PATCH
- DELETE
- Request
- NextRequest
- NextResponse
- Response Handling
- Dynamic Route Handlers
- Route Parameters
- Request Headers
- Request Cookies
- Response Cookies
- URL Parameters
- Request Body Parsing
- File Upload Handling
- Response Status Codes
- Content-Type Handling
- Streaming Responses where appropriate

### 5.4 Practical Routing Scenarios

Use the following examples:

- `/patients`
- `/patients/register`
- `/patients/[patientId]`
- `/patients/[patientId]/medical-records`
- `/doctors`
- `/doctors/[doctorId]`
- `/appointments`
- `/appointments/book`
- `/appointments/[appointmentId]`
- `/hospitals`
- `/laboratory`
- `/prescriptions`
- `/billing`
- `/pharmacy`
- `/notifications`

Implement meaningful nested routes, layouts, route groups, and dynamic routes.

Use Parallel Routes and Intercepting Routes for appropriate modal and dashboard scenarios.

---

## 6. Server Components and Client Components – Must Have

Demonstrate Server Components and Client Components extensively.

### 6.1 Server Components

Implement:

- Server Components
- Default Server Components
- Server-Side Data Fetching
- Async Server Components
- Server-Side Rendering
- Server-Side Data Access
- Server-Side API Calls
- Server-Side Authentication Checks
- Server-Side Authorization Checks
- Server-Only Modules
- Server Component Composition
- Server Component Nesting
- Server Component Data Passing
- Server-Side Rendering with Suspense
- Streaming Server Components

Use Server Components as the default approach.

Practical examples:

- Patient Listing
- Doctor Listing
- Hospital Details
- Medical Records
- Prescription Details
- Billing Details
- Dashboard Summary

### 6.2 Client Components

Implement:

- Client Components
- 'use client'
- Client-Side State
- Event Handlers
- Browser APIs
- React Hooks
- Client-Side Navigation
- Client-Side Form Interactions
- Client-Side Validation
- Client-Side Filtering
- Client-Side Sorting
- Client-Side Search
- Interactive Tables
- Dialogs
- Modals
- Tabs
- Date Pickers

Use Client Components only where interactive browser functionality is required.

### 6.3 Server and Client Component Communication

Demonstrate:

- Server-to-Client Data Passing
- Props Serialization
- Server Component Composition
- Client Component Nesting
- Passing Server Components as Children
- Server Component Data Fetching with Client Interactivity
- Server Actions from Client Components
- Server and Client Component Boundaries

### 6.4 Important Rules

- Do not unnecessarily convert entire pages into Client Components.
- Keep data fetching in Server Components wherever appropriate.
- Use Client Components for interactive functionality.
- Avoid passing non-serializable values across Server and Client Component boundaries.
- Do not expose server-side credentials or database access to client-side code.
- Use server-only packages and modules appropriately.

---

## 7. Rendering Strategies – Must Have

Demonstrate all important Next.js rendering strategies.

### 7.1 Static Site Generation (SSG)

Implement:

- Static Site Generation
- Build-Time Rendering
- Static Pages
- generateStaticParams()
- Static Route Generation
- Pre-rendering

Practical examples:

- Public Hospital Information
- Hospital Facilities
- Public Doctor Profiles where appropriate
- Static Information Pages

### 7.2 Server-Side Rendering (SSR)

Implement:

- Server-Side Rendering
- Dynamic Server Rendering
- Request-Time Rendering
- Dynamic Data
- Server-Side Authentication
- Server-Side Authorization
- User-Specific Data Rendering

Practical examples:

- Patient Dashboard
- Patient Medical Records
- Billing Details
- Authenticated Appointment Information

### 7.3 Incremental Static Regeneration (ISR)

Implement:

- ISR
- Time-Based Revalidation
- On-Demand Revalidation
- revalidatePath()
- revalidateTag()
- Route-Level Revalidation
- Cache Tag Management

Practical examples:

- Hospital Information
- Public Doctor Directory
- Department Information
- Public Healthcare Information

### 7.4 Other Rendering Concepts

Implement:

- Client-Side Rendering (CSR)
- Streaming
- Suspense
- Partial Rendering where supported
- Dynamic Rendering
- Static Rendering
- Hydration
- Selective Hydration
- Progressive Rendering
- Loading UI
- Deferred UI
- @defer is not a Next.js feature; use the appropriate React and Next.js Suspense-based alternatives instead.

### 7.5 Rendering Comparison

Document the differences between:

- SSR
- SSG
- ISR
- CSR
- Streaming
- Dynamic Rendering
- Static Rendering

For each, mention the exact application page where it is implemented and why that strategy is appropriate.

Use the rendering APIs supported by the selected Next.js version. Do not rely on obsolete caching or rendering defaults.

---

## 8. Data Fetching and API Integration – Must Have

Implement all major Next.js data fetching concepts.

### 8.1 Server-Side Data Fetching

Implement:

- Native fetch()
- Async Server Components
- Server-Side Fetching
- API Data Fetching
- Fetch Options
- Request Headers
- Request Parameters
- Response Parsing
- Error Handling
- Data Transformation
- Parallel Data Fetching
- Sequential Data Fetching
- Promise.all()
- Promise.allSettled()
- Promise.race()
- Error Boundaries
- Suspense-Based Data Fetching

### 8.2 Client-Side Data Fetching

Implement:

- Browser Fetch API
- Axios
- React Hooks
- useEffect()
- Custom Hooks
- TanStack Query
- Client-Side API Integration
- Loading States
- Error States
- Empty States
- Retry Mechanisms
- Request Cancellation
- AbortController
- Debouncing
- Throttling
- Pagination
- Infinite Scrolling
- Search
- Filtering
- Sorting

### 8.3 Data Fetching Patterns

Demonstrate:

- Sequential Data Fetching
- Parallel Data Fetching
- Dependent Data Fetching
- Preloading Data
- Prefetching Data
- Request Deduplication where supported
- Server Component Data Fetching
- Client Component Data Fetching
- Server-to-Server API Calls
- API Response Transformation
- API Error Handling
- Request Cancellation

### 8.4 TanStack Query / React Query

Implement important TanStack Query concepts:

- QueryClient
- QueryClientProvider
- useQuery()
- useMutation()
- Query Keys
- Query Key Factories
- Query Functions
- Query Invalidation
- Query Refetching
- Query Caching
- Stale Time
- Garbage Collection Time
- Retry
- Retry Delay
- Enabled Queries
- Dependent Queries
- Parallel Queries
- useQueries()
- Infinite Queries
- useInfiniteQuery()
- Pagination
- Placeholder Data
- Initial Data
- Prefetching
- Optimistic Updates
- Cache Updates
- Query Cancellation
- Mutation Lifecycle
- onMutate
- onSuccess
- onError
- onSettled
- Query Cache
- Mutation Cache
- Query Defaults
- Mutation Defaults
- Background Refetching
- Network Mode
- Data Transformation

Use TanStack Query for client-side server-state management.

Do not duplicate the same server state unnecessarily in Redux, Zustand, and TanStack Query.

---

## 9. Caching and Revalidation – Must Have

Implement Next.js caching and revalidation comprehensively.

Cover:

- Request Memoization
- Data Cache where supported
- Full Route Cache where supported
- Router Cache
- Client-Side Router Cache
- Cache Components where supported by the selected version
- Cache Configuration
- Cache Tags
- Cache Profiles
- Time-Based Revalidation
- On-Demand Revalidation
- revalidatePath()
- revalidateTag()
- updateTag() where supported
- Cache Invalidation
- Cache Reuse
- Fetch Cache Options
- no-store
- force-cache
- revalidate
- Dynamic Data
- Static Data
- Cache Boundaries
- Cache-Control Headers
- CDN Caching where applicable
- Server Data Cache Management

### Practical Scenarios

1. Cache public hospital information.
2. Cache public doctor directory information.
3. Revalidate doctor information when updated.
4. Revalidate appointment availability after booking.
5. Invalidate patient-related data after profile updates.
6. Revalidate laboratory reports after completion.
7. Revalidate billing information after payments.
8. Avoid caching sensitive user-specific medical and billing information inappropriately.

**Important:** Next.js caching defaults and APIs have evolved across versions. Use the selected version's actual caching model and do not assume older Next.js caching behavior.

Document which data is cached, which data is dynamic, why it is cached, and how it is invalidated.

---

## 10. React Hooks in Next.js

Implement React Hooks in Client Components wherever appropriate.

Cover:

### Basic Hooks

- useState()
- useEffect()
- useContext()
- useReducer()
- useRef()
- useMemo()
- useCallback()

### Advanced Hooks

- useLayoutEffect()
- useImperativeHandle()
- useTransition()
- useDeferredValue()
- useId()
- useSyncExternalStore()
- useDebugValue()

### Next.js Navigation Hooks

- useRouter()
- usePathname()
- useSearchParams()
- useParams()
- useSelectedLayoutSegment()
- useSelectedLayoutSegments()

### React Server and Form Hooks

- useActionState()
- useFormStatus()
- useOptimistic()
- use()

Use hooks in meaningful scenarios such as patient registration, appointment booking, doctor search, billing, notifications, and interactive dashboards.

Remember:

- Hooks requiring browser interactivity must be used in Client Components.
- Do not use client-only hooks inside Server Components.
- Follow the React Rules of Hooks.
- Use the React APIs supported by the selected Next.js version.

---

## 11. State Management

Implement different state management approaches similar to a comprehensive React application.

### 11.1 React Built-in State Management

Implement:

- useState
- useReducer
- useContext
- Context API
- Context Providers
- Custom Hooks
- State Lifting
- Component State
- Shared State
- Derived State

### 11.2 Redux Toolkit

Implement:

- Redux Store
- Redux Toolkit
- configureStore()
- createSlice()
- createReducer()
- createAction()
- createAsyncThunk()
- Redux Middleware
- Redux DevTools
- Selectors
- Memoized Selectors
- Feature Slices
- Normalized State
- React Redux
- Provider
- useSelector()
- useDispatch()
- useStore()

### 11.3 Zustand

Implement:

- Zustand Store
- create()
- Store Selectors
- Derived State
- Actions
- Middleware
- Persist Middleware
- Subscribe
- Shared State

### 11.4 TanStack Query

Use for:

- Server State
- API Data
- Query Caching
- Mutations
- Query Invalidation
- Background Refetching

### 11.5 State Management Distribution

| Approach | Suggested Module |
|---|---|
| useState | Patient Forms |
| useReducer | Billing |
| Context API | Authentication |
| Redux Toolkit | Doctor Management |
| React Redux | Appointment Management |
| Zustand | Hospital and Pharmacy |
| TanStack Query | Appointments and Laboratory |
| Custom Hooks | Shared Functionality |

Do not force all approaches into the same feature.

Document when to use local state, global state, server state, and URL state.

---

## 12. Forms and Validation

Implement multiple form-handling approaches across the application.

### 12.1 React Forms

Cover:

- Controlled Components
- Uncontrolled Components
- Form Submission
- Form State
- Form Validation
- Client-Side Validation
- Server-Side Validation Errors
- Dynamic Forms
- Multi-Step Forms
- File Upload Forms
- Form Reset
- Form Error Handling

### 12.2 React Hook Form

Implement:

- useForm()
- register()
- handleSubmit()
- Controller
- useController()
- useFieldArray()
- useWatch()
- getValues()
- setValue()
- reset()
- trigger()
- watch()
- formState
- Validation Rules
- Dynamic Fields
- Nested Fields
- Form Arrays
- Custom Form Components
- Controlled and Uncontrolled Integrations

### 12.3 Formik

Implement:

- Formik
- useFormik()
- Formik Component
- Form
- Field
- FieldArray
- ErrorMessage
- setFieldValue()
- setValues()
- setTouched()
- validateForm()
- Validation Schema
- Dynamic Fields
- Nested Forms
- Form Submission

### 12.4 Zod Validation

Implement:

- Zod Schemas
- z.object()
- z.string()
- z.number()
- z.boolean()
- z.array()
- z.enum()
- z.optional()
- z.nullable()
- z.coerce
- z.infer
- Refinements
- Cross-Field Validation
- Custom Error Messages
- Schema Reuse
- Form Validation
- API Request Validation
- Server Action Validation

### 12.5 Form Implementation Distribution

Use:

- React Hook Form + Zod in Patient Registration.
- Formik + Zod in Prescription Generation.
- React Hook Form in Appointment Booking.
- Dynamic Field Arrays for Prescription Medicines.
- Multi-Step Forms for appropriate patient registration or onboarding.
- Server-side Zod validation for Next.js Server Actions.

Do not use multiple form libraries unnecessarily within the same component.

---

## 13. Server Actions and Server Functions – Must Have

Implement Next.js Server Actions and Server Functions.

Cover:

- Server Actions
- Server Functions
- 'use server'
- Inline Server Actions
- Module-Level Server Actions
- Server Action Invocation
- Form Actions
- FormData
- Server-Side Validation
- Zod Validation
- Authentication in Server Actions
- Authorization in Server Actions
- Error Handling
- Redirects
- revalidatePath()
- revalidateTag()
- updateTag() where supported
- useActionState()
- useFormStatus()
- useOptimistic()
- Progressive Enhancement
- Server Action Security
- Server Action Arguments
- Server Action Return Values

### Practical Implementations

Implement:

1. Patient Registration.
2. Patient Profile Update.
3. Appointment Booking.
4. Appointment Cancellation.
5. Prescription Generation.
6. Lab Test Request.
7. Billing Updates where supported.
8. Notification Status Updates.

### Important Rules

- Use Server Actions for appropriate server-side mutations.
- Validate every incoming payload on the server.
- Verify authentication and authorization within every sensitive Server Action.
- Do not assume that hiding a UI button provides authorization.
- Do not expose sensitive backend credentials.
- Revalidate relevant cached data after successful mutations.
- Use Route Handlers when a conventional HTTP endpoint is more appropriate.
- Avoid duplicating the existing Node.js business logic.

---

## 14. Backend Development with Next.js

Demonstrate Next.js as a full-stack framework.

Implement:

### 14.1 Route Handlers

- GET
- POST
- PUT
- PATCH
- DELETE
- Request
- NextRequest
- NextResponse
- Response
- Request Body
- Response Body
- Request Headers
- Response Headers
- Request Cookies
- Response Cookies
- Query Parameters
- Dynamic Parameters
- Status Codes
- Error Responses
- File Upload
- File Download

### 14.2 Backend Architecture

Implement:

- Route Handlers
- Server Actions
- Server Functions
- Server-Side Services
- Data Access Layer
- Business Logic Layer
- Repository Pattern where appropriate
- Validation Layer
- Authentication Layer
- Authorization Layer
- Error Handling Layer
- Configuration Layer
- Utility Modules
- Server-Only Modules

### 14.3 Backend Integration Strategy

The existing Node.js project already provides microservices and APIs.

Therefore:

1. Reuse existing Node.js APIs for the ten microservices.
2. Use Next.js Server Components to fetch data from backend services.
3. Use Server Actions for suitable frontend-initiated mutations.
4. Use Next.js Route Handlers as a Backend-for-Frontend (BFF) layer where useful.
5. Do not unnecessarily duplicate existing Node.js business logic.
6. Do not create Next.js endpoints that simply duplicate every existing backend endpoint without architectural justification.
7. If an existing API needs adaptation, create a thin BFF layer rather than recreating the underlying business logic.
8. Clearly document which functionality is handled by Node.js and which is handled by Next.js.

---

## 15. Database Integration – MySQL and ORM

The existing Node.js application already uses MySQL databases.

### Existing Database Strategy

- Identify the MySQL databases associated with all ten microservices.
- Reuse existing backend APIs for their respective databases.
- Do not directly connect browser-side code to MySQL.
- Do not duplicate existing database models unnecessarily.
- Do not create new databases for functionality already handled by the Node.js backend.

### Additional Database Integration

If new Next.js backend endpoints are required for functionality that does not exist in Node.js, implement the appropriate database integration.

Consider:

- MySQL
- Prisma ORM
- Drizzle ORM
- Database Connection Management
- Connection Pooling
- Schema Definition
- Database Models
- Relations
- Migrations
- CRUD Operations
- Transactions
- Repository Pattern
- Data Access Layer

Choose one ORM for the additional Next.js-owned database functionality rather than unnecessarily integrating both.

Prefer Prisma or Drizzle based on compatibility with the selected Next.js and MySQL versions.

### Important Database Rules

1. Never expose database credentials to Client Components.
2. Use server-only database modules.
3. Store credentials in environment variables.
4. Do not recreate existing microservice databases.
5. Do not modify existing database schemas without explicit justification.
6. Do not access existing microservice databases directly from Next.js when an existing API already provides the required functionality.
7. Clearly document any new database tables, models, migrations, or endpoints introduced.

---

## 16. Middleware and Proxy

Implement request interception and routing-related functionality using the API supported by the selected Next.js version.

Cover:

- Middleware / Proxy
- Request Interception
- URL Rewriting
- Redirects
- Request Headers
- Response Headers
- Cookies
- Authentication Checks
- Route Protection
- Conditional Routing
- Geolocation where supported
- Matcher Configuration
- NextResponse
- Request Processing
- Route-Level Access Control

Use Proxy or Middleware according to the selected Next.js version. Do not implement both as competing solutions.

### Practical Scenarios

- Redirect unauthenticated users to login.
- Redirect authenticated users away from login pages where appropriate.
- Handle protected route navigation.
- Apply URL rewriting where required.
- Set or inspect non-sensitive routing cookies.
- Handle appropriate request headers.

**Important:** Proxy/Middleware must not be treated as the sole security boundary. Perform actual authentication and authorization checks inside Server Components, Server Actions, and backend services as appropriate.

---

## 17. Authentication and Authorization

Implement the following concepts based on actual backend capabilities.

- Login
- Registration
- Logout
- JWT Authentication
- Access Token Management
- Refresh Token Management
- Token Expiration
- Token Renewal
- Authentication State
- Session Management
- Role-Based Access Control
- Permission-Based Authorization
- Protected Routes
- Public Routes
- Server-Side Authentication
- Client-Side Authentication State
- MFA
- OAuth 2.0
- Authentication Callbacks where applicable
- Automatic Logout
- Unauthorized Response Handling
- Forbidden Response Handling
- Redirect After Login
- User Profile Management

### Security Requirements

1. Use existing Node.js authentication APIs wherever available.
2. Do not invent login, refresh token, MFA, or OAuth2 endpoints.
3. Never hardcode passwords, tokens, or OAuth client secrets.
4. Prefer secure HttpOnly cookies for refresh tokens where supported.
5. Keep server-only secrets on the server.
6. Avoid exposing sensitive tokens to Client Components.
7. Use server-side session validation for protected resources.
8. Perform authorization checks inside Server Actions and Route Handlers.
9. Use Proxy/Middleware only as an additional routing layer.
10. Document authentication features unsupported by the existing backend.

If the existing backend uses JWT, implement token handling according to its actual contract.

Do not implement fake MFA or OAuth2 flows when backend support does not exist.

---

## 18. Styling and UI Libraries

Use different UI libraries across different modules to demonstrate the Next.js UI ecosystem.

### Material UI (MUI)

Use MUI in:

- Patient Management
- Doctor Management
- Data Tables
- Forms
- Dialogs
- Date Pickers
- Navigation
- Menus
- Tabs

Ensure proper Next.js App Router integration, including server-side styling considerations and the appropriate MUI integration package.

### Tailwind CSS

Use Tailwind CSS in:

- Dashboard
- Appointment Management
- Patient Profile
- Responsive Layouts

### Radix UI

Use Radix UI in:

- Medical Records
- Dialogs
- Dropdowns
- Tabs
- Accessible UI Components

### shadcn/ui

Use shadcn/ui in:

- Laboratory Management
- Pharmacy Management
- Notifications
- Reusable Forms
- Data Tables

### Other Styling Concepts

Implement:

- CSS Modules
- Global CSS
- CSS Flexbox
- CSS Grid
- Responsive Design
- Theme Management
- Dark Mode
- Light Mode
- Component-Level Styling
- Reusable UI Components

Avoid unnecessarily mixing multiple UI libraries inside the same component.

Ensure the application has a consistent overall design despite using different UI libraries across modules.

---

## 19. Image, Font, and Metadata Optimization

Implement Next.js optimization features.

### 19.1 Image Optimization

Cover:

- next/image
- Image Component
- Image Width and Height
- Responsive Images
- Image Sizing
- Image Priority
- Lazy Loading
- Image Quality
- Image Formats
- Remote Images
- Remote Patterns
- Image Placeholder
- Blur Placeholder
- Image Optimization Configuration

Practical scenarios:

- Hospital Images
- Doctor Profile Pictures
- Patient Profile Pictures where appropriate
- Medical Document Previews
- Healthcare Banners

Follow appropriate privacy and access-control rules for patient-related images and documents.

### 19.2 Font Optimization

Cover:

- next/font
- Google Fonts
- Local Fonts
- Font Optimization
- Font Loading
- Font Display
- Variable Fonts
- Font Subsetting where supported

### 19.3 Metadata Optimization

Implement:

- Metadata API
- Static Metadata
- Dynamic Metadata
- generateMetadata()
- Title
- Description
- Keywords
- Open Graph
- Twitter Metadata
- Canonical URLs
- Robots Metadata
- Icons
- Favicon
- Metadata Templates
- Dynamic Page Metadata

Use appropriate metadata for public hospital and doctor pages.

Do not expose private patient information through page metadata.

---

## 20. Performance Optimization

Implement practical Next.js performance optimization techniques.

Cover:

- Server Components
- Client Component Minimization
- Code Splitting
- Dynamic Imports
- next/dynamic
- Lazy Loading
- Suspense
- Streaming
- Route Prefetching
- Link Prefetching
- Image Optimization
- Font Optimization
- Caching
- Revalidation
- Static Rendering
- Server-Side Rendering
- Bundle Optimization
- Tree Shaking
- Package Optimization
- Avoiding Unnecessary Client JavaScript
- React.memo
- useMemo
- useCallback
- useTransition
- useDeferredValue
- Virtualization
- Pagination
- Infinite Scrolling
- Optimistic UI Updates
- Server-Side Data Fetching
- Parallel API Calls
- Avoiding Waterfalls
- Reducing Unnecessary Re-renders
- Streaming Data
- Suspense Boundaries

Use large patient lists, doctor directories, appointments, medical records, and laboratory reports as practical examples.

---

## 21. Microservices and Application Modules

The existing Node.js backend contains the following microservices.

Build the Next.js application around these existing services.

### 1. Patient Service

Implement:

- Patient Registration
- Patient Login where supported
- Patient Profile
- Patient Personal Information
- Patient Contact Information
- Patient Address Management
- Patient Medical History
- Patient Search
- Patient Listing
- Patient Details
- Patient Update
- Patient Deactivation where supported
- Patient Document Upload
- Patient Appointment History

Demonstrate:

- Server Components
- Client Components
- Server Actions
- React Hook Form
- Zod
- Server-Side Data Fetching
- Dynamic Routing
- Server-Side Validation

### 2. Doctor Service

Implement:

- Doctor Listing
- Doctor Profile
- Doctor Details
- Doctor Specialization
- Doctor Department
- Doctor Experience
- Doctor Availability
- Doctor Schedule
- Doctor Search
- Doctor Filtering
- Doctor Sorting
- Doctor Profile Update
- Doctor Registration where supported

Demonstrate:

- SSR
- SSG where appropriate
- ISR
- Client-Side Search
- Redux Toolkit
- Zustand
- TanStack Query
- Dynamic Routes
- Metadata Generation

### 3. Appointment Service

Implement:

- Book Appointment
- Appointment Listing
- Appointment Details
- Appointment Rescheduling
- Appointment Cancellation
- Appointment Confirmation
- Appointment Status Management
- Appointment Availability
- Doctor Availability Checking
- Patient Appointment History
- Appointment Search
- Appointment Filtering
- Appointment Calendar

Demonstrate:

- Server Actions
- Client Components
- Server Components
- TanStack Query
- Mutations
- Query Invalidation
- Optimistic Updates
- Caching
- Revalidation
- Parallel and Sequential API Calls

### 4. Hospital Service

Implement:

- Hospital Registration where supported
- Hospital Listing
- Hospital Details
- Hospital Profile
- Hospital Branches
- Departments
- Hospital Facilities
- Hospital Search
- Hospital Filtering
- Hospital Update

Demonstrate:

- Static Rendering
- SSG
- ISR
- generateStaticParams()
- Dynamic Metadata
- Image Optimization
- Server Components

### 5. Medical Records Service

Implement:

- Medical Records Listing
- Patient Medical Records
- Medical Record Details
- Medical History
- Diagnosis Information
- Treatment History
- Medical Document Upload
- Medical Document Download
- Medical Record Search
- Medical Record Filtering

Demonstrate:

- SSR
- Server-Side Authentication
- Server Components
- Client Components
- Route Handlers
- File Upload
- File Download
- Dynamic Data Fetching
- Suspense
- Loading and Error States

### 6. Prescription Service

Implement:

- Prescription Generation
- Prescription Listing
- Prescription Details
- Prescription Update where supported
- Patient Prescription History
- Doctor Prescription History
- Medicine Information
- Prescription Status
- Prescription Search
- Prescription Printing or Downloading where supported

Demonstrate:

- Server Actions
- React Hook Form
- Formik
- Zod
- useOptimistic()
- Dynamic Form Arrays
- Server-Side Validation

### 7. Laboratory Service

Implement:

- Lab Test Listing
- Lab Test Details
- Lab Test Requests
- Lab Test Booking where supported
- Lab Test Status
- Sample Collection Status
- Lab Test Reports
- Patient Lab History
- Lab Test Search
- Lab Test Filtering
- Report Download

Demonstrate:

- TanStack Query
- Infinite Queries
- Pagination
- Server Components
- Client Components
- Suspense
- Caching
- Revalidation
- File Handling

### 8. Billing Service

Implement:

- Patient Billing
- Invoice Listing
- Invoice Details
- Bill Generation
- Billing History
- Payment Processing through existing APIs
- Payment Status
- Payment History
- Outstanding Payments
- Billing Search
- Billing Filtering

Demonstrate:

- SSR
- Server Actions
- Redux Toolkit
- useReducer
- Authentication
- Authorization
- Sequential API Calls
- Optimistic Updates where appropriate

Do not implement real payment gateway integrations unless they already exist in the backend.

### 9. Pharmacy Service

Implement:

- Medicine Listing
- Medicine Details
- Medicine Search
- Medicine Availability
- Medicine Categories
- Medicine Stock Information
- Prescription-Based Medicine Lookup
- Pharmacy Orders where supported
- Order Status
- Medicine Filtering
- Medicine Sorting
- Pagination

Demonstrate:

- Zustand
- TanStack Query
- Infinite Queries
- Client-Side Filtering
- Debouncing
- Caching
- Revalidation
- Dynamic Imports

### 10. Notification Service

Implement:

- Notification Listing
- Notification Details
- Read Notifications
- Unread Notifications
- Mark as Read
- Mark All as Read
- Notification Filtering
- Notification History
- Appointment Notifications
- Lab Report Notifications
- Billing Notifications
- Prescription Notifications

Demonstrate:

- Context API
- useReducer
- Zustand
- React Hooks
- Client Components
- Server Actions
- Polling or real-time communication only if supported by the existing backend.

---

## 22. Important End-to-End Business Scenarios

Implement the following scenarios using actual backend APIs.

### Scenario 1: Patient Registration

1. Open patient registration.
2. Enter patient information.
3. Validate form fields using React Hook Form and Zod.
4. Submit registration through an appropriate Server Action or existing backend API.
5. Validate the request again on the server.
6. Handle loading, success, and error responses.
7. Display registered patient information.
8. Redirect to the patient profile.
9. Revalidate relevant cached information.

### Scenario 2: Doctor Appointment Booking

1. Search for available doctors.
2. Filter doctors by specialization and department.
3. Select a doctor.
4. Retrieve available appointment slots.
5. Select an appointment date and time.
6. Retrieve patient details.
7. Submit appointment booking.
8. Display booking confirmation.
9. Invalidate or revalidate relevant appointment data.
10. Display the appointment in patient appointment history.

### Scenario 3: Appointment Availability Management

1. Display doctor schedules.
2. Retrieve appointment availability.
3. Display available and occupied slots.
4. Allow authorized doctors or administrators to manage availability where supported.
5. Prevent duplicate bookings using backend validation.
6. Refresh or invalidate appointment-related data after updates.

### Scenario 4: Lab Test Requests and Reports

1. Search available laboratory tests.
2. Select required tests.
3. Submit lab test requests.
4. Display requested test details.
5. Display test status.
6. Retrieve completed lab reports.
7. Download reports where supported.
8. Display patient laboratory history.

### Scenario 5: Prescription Generation

1. Search and select a patient.
2. Retrieve patient information.
3. Enter diagnosis and prescription details.
4. Add multiple medicines dynamically.
5. Perform medicine and dosage validation.
6. Submit prescription details.
7. Display the generated prescription.
8. Allow viewing and downloading where supported.

### Scenario 6: Billing and Payments

1. Retrieve patient billing information.
2. Display outstanding invoices.
3. Display invoice details.
4. Generate bills using existing backend functionality.
5. Submit payments through existing payment APIs.
6. Retrieve payment status.
7. Display payment history.
8. Revalidate billing and payment information.

---

## 23. Application Pages and Navigation

Create a comprehensive application with the following pages.

### Authentication Pages

- Login
- Patient Registration
- Forgot Password where supported
- Reset Password where supported
- MFA Verification where supported
- OAuth2 Login where supported
- Unauthorized Page
- Access Denied Page

### Dashboard

Display:

- Total Patients
- Total Doctors
- Total Appointments
- Today's Appointments
- Pending Appointments
- Completed Appointments
- Pending Lab Tests
- Completed Lab Reports
- Pending Bills
- Payment Summary
- Recent Activities
- Notifications

Use actual backend data wherever available.

### Patient Pages

- Patient List
- Patient Registration
- Patient Details
- Patient Edit
- Patient Profile
- Patient Medical History
- Patient Appointments
- Patient Prescriptions
- Patient Lab Reports
- Patient Billing

### Doctor Pages

- Doctor List
- Doctor Details
- Doctor Registration where supported
- Doctor Edit
- Doctor Profile
- Doctor Schedule
- Doctor Availability
- Doctor Appointments

### Appointment Pages

- Appointment List
- Book Appointment
- Appointment Details
- Appointment Calendar
- Appointment Availability
- Appointment Rescheduling

### Hospital Pages

- Hospital List
- Hospital Details
- Hospital Profile
- Hospital Departments
- Hospital Facilities

### Medical Records Pages

- Medical Records List
- Medical Record Details
- Medical History
- Medical Documents

### Prescription Pages

- Prescription List
- Generate Prescription
- Prescription Details
- Prescription History

### Laboratory Pages

- Lab Test List
- Request Lab Test
- Lab Test Details
- Lab Reports
- Lab Test History

### Billing Pages

- Billing Dashboard
- Invoice List
- Invoice Details
- Generate Bill
- Payment History

### Pharmacy Pages

- Medicine List
- Medicine Details
- Medicine Availability
- Pharmacy Orders where supported

### Notification Pages

- Notification List
- Notification Details
- Unread Notifications

---

## 24. Next.js Concepts Distribution

Distribute concepts across different modules.

| Next.js Concept | Suggested Module |
|---|---|
| Fundamentals | Entire Application |
| App Router | Entire Application |
| Dynamic Routes | Patient and Doctor |
| Nested Layouts | Dashboard |
| Route Groups | Authentication and Admin |
| Parallel Routes | Dashboard |
| Intercepting Routes | Appointment Modals |
| Route Handlers | BFF API Layer |
| Server Components | Patient and Doctor Listings |
| Client Components | Appointment Booking |
| SSR | Patient Dashboard |
| SSG | Public Hospital Pages |
| ISR | Doctor Directory |
| CSR | Interactive Search |
| Streaming | Dashboard |
| Suspense | Medical Records |
| Native Fetch | Server-Side API Integration |
| Axios | Client-Side API Integration |
| TanStack Query | Appointment and Laboratory |
| Caching | Hospital and Doctor Data |
| Revalidation | Appointment and Billing |
| useState | Patient Forms |
| useReducer | Billing |
| Context API | Authentication |
| Redux Toolkit | Doctor Management |
| Zustand | Pharmacy |
| React Hook Form | Patient Registration |
| Formik | Prescription Generation |
| Zod | Server and Client Validation |
| Server Actions | Patient and Appointment |
| Route Handlers | BFF Endpoints |
| Prisma/Drizzle | Additional Next.js-owned Database Functionality |
| Proxy/Middleware | Routing and Access Checks |
| JWT | Authentication |
| OAuth2 | Authentication where supported |
| next/image | Doctor and Hospital Images |
| next/font | Application Typography |
| Metadata API | Public Hospital and Doctor Pages |
| Dynamic Imports | Large Modules |
| Optimistic Updates | Appointment and Billing |

Every requested concept must be meaningfully implemented and documented with its exact file location.

---

## 25. Application Folder Structure

Create a scalable feature-based architecture.

Use a structure similar to the following.

```text
HospitalManagement/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── patients/
│   │   │   ├── doctors/
│   │   │   ├── appointments/
│   │   │   ├── hospitals/
│   │   │   ├── medical-records/
│   │   │   ├── prescriptions/
│   │   │   ├── laboratory/
│   │   │   ├── billing/
│   │   │   ├── pharmacy/
│   │   │   └── notifications/
│   │   │
│   │   ├── api/
│   │   │   └── [feature]/
│   │   │       └── route.ts
│   │   │
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layouts/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── dialogs/
│   │   └── providers/
│   │
│   ├── features/
│   │   ├── authentication/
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
│   ├── actions/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── backend/
│   │   └── authentication/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── database/
│   │   ├── validation/
│   │   └── utilities/
│   │
│   ├── store/
│   │   ├── redux/
│   │   ├── slices/
│   │   └── zustand/
│   │
│   ├── hooks/
│   │
│   ├── types/
│   │
│   ├── schemas/
│   │
│   ├── constants/
│   │
│   └── styles/
│
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

Use Server Components by default.

Keep Server Actions, Route Handlers, Client Components, shared components, API services, and business logic separated appropriately.

Do not force every feature into the same folder structure if a simpler structure is more appropriate.

---

## 26. API Integration Architecture

Create centralized API integration architecture.

Requirements:

1. Maintain separate API service modules for each microservice.
2. Configure API base URLs through environment variables.
3. Use native fetch() for suitable Server Component data fetching.
4. Use Axios for appropriate Client Component integrations.
5. Create reusable API clients.
6. Implement request and response handling.
7. Implement centralized API error handling.
8. Implement authentication headers according to the backend.
9. Handle loading, success, empty, and error states.
10. Support request cancellation.
11. Use typed request and response models.
12. Avoid duplicate API implementations.
13. Implement reusable error handling.
14. Handle network errors and server errors.
15. Ensure request and response models match the existing Node.js backend.

Use server-only API clients for requests that require private credentials or server-side authentication.

Avoid exposing internal service URLs or secrets unnecessarily to the browser.

---

## 27. Environment Configuration

Create an appropriate `.env.example` file.

Example:

```env
# Existing Node.js Backend
NODE_API_BASE_URL=http://localhost:30080

# Next.js Application
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional additional database configuration
DATABASE_URL=

# Authentication configuration only if required by the actual implementation
AUTH_SECRET=
```

If individual microservices use different ports, configure the actual service URLs separately.

Important:

- Verify the actual backend configuration before finalizing environment variables.
- Variables prefixed with NEXT_PUBLIC_ must not contain secrets.
- Do not expose database credentials or backend service credentials to Client Components.
- Never commit actual secrets.

---

## 28. UI/UX Requirements

Create a professional healthcare management interface.

Include:

- Responsive Sidebar
- Header and Top Navigation
- User Profile Menu
- Breadcrumbs
- Dashboard Cards
- Data Tables
- Search Boxes
- Filters
- Sorting
- Pagination
- Forms
- Modal Dialogs
- Confirmation Dialogs
- Toast Notifications
- Loading Indicators
- Skeleton Loading
- Empty States
- Error States
- Tabs
- Dropdown Menus
- Date Pickers
- Calendar Views
- File Upload Components
- Patient Profile Cards
- Doctor Profile Cards
- Medical Record Details
- Responsive Layouts

Use healthcare-related icons and visual elements.

Ensure a consistent overall design despite using multiple UI libraries.

Do not display fake patient information, appointments, medical records, billing information, or laboratory reports as real backend data.

If sample data is needed for development, isolate it and explicitly identify mock-data mode.

---

## 29. Implementation Guidelines

1. Use the latest stable Next.js version.
2. Use App Router as the primary routing architecture.
3. Use TypeScript throughout.
4. Use Server Components by default.
5. Use Client Components only where required.
6. Use appropriate rendering strategies for individual pages.
7. Use React Hooks appropriately.
8. Use TanStack Query for suitable client-side server state.
9. Use Redux Toolkit and Zustand where appropriate.
10. Implement React Hook Form, Formik, and Zod in meaningful modules.
11. Implement Server Actions and Route Handlers.
12. Reuse existing Node.js backend APIs.
13. Use MySQL and an ORM only for genuinely new Next.js-owned functionality.
14. Maintain separation of concerns.
15. Use server-only modules for sensitive operations.
16. Implement appropriate authentication and authorization.
17. Implement caching and revalidation correctly.
18. Avoid unnecessary Client Components.
19. Avoid unnecessary dependencies.
20. Use compatible library versions.
21. Use proper TypeScript typing.
22. Avoid deprecated Next.js APIs.
23. Do not hardcode backend response data.
24. Do not access MySQL directly from browser-side code.
25. Do not modify the existing Node.js backend.
26. Ensure all buttons, forms, and navigation links perform their intended functionality.
27. Do not leave major features as TODOs or non-functional placeholders.

---

## 30. Documentation Requirements

Create the following Markdown documents in the project root.

### 1. README.md

Include:

- Project Overview
- Technology Stack
- Prerequisites
- Installation
- Environment Configuration
- Application Startup
- Application URL
- Backend API Configuration
- Available Modules
- Authentication Details
- Build Instructions

### 2. NEXTJS_ARCHITECTURE.md

Include:

- Overall Application Architecture
- Folder Structure
- App Router
- Server Components
- Client Components
- Routing Architecture
- Rendering Strategies
- Data Fetching Architecture
- Caching Architecture
- State Management Architecture
- Authentication Architecture
- Backend Integration
- Database Architecture
- Styling Architecture
- Data Flow

### 3. NEXTJS_CONCEPTS_IMPLEMENTATION.md

Document every Next.js concept implemented.

For each concept, mention:

- Concept Name
- What it does
- Why it is used
- Module where it is implemented
- Exact file path
- Component or function name
- How it works in the application

Cover:

- Next.js Fundamentals
- Routing
- Server Components
- Client Components
- Rendering Strategies
- Data Fetching
- Caching and Revalidation
- React Hooks
- State Management
- Forms and Validation
- Server Actions
- Backend Development
- Database Integration
- Middleware / Proxy
- Authentication
- Authorization
- Styling
- Image Optimization
- Font Optimization
- Metadata
- Performance Optimization
- TypeScript

### 4. ROUTING_AND_RENDERING.md

Document:

- App Router
- Dynamic Routes
- Nested Routes
- Route Groups
- Parallel Routes
- Intercepting Routes
- Route Handlers
- Server Components
- Client Components
- SSR
- SSG
- ISR
- CSR
- Streaming
- Suspense
- Rendering Decisions

Mention exact implementation locations.

### 5. DATA_FETCHING_AND_CACHING.md

Document:

- Server-Side Fetching
- Client-Side Fetching
- Native Fetch
- Axios
- TanStack Query
- Parallel Requests
- Sequential Requests
- Dependent Requests
- Caching
- Request Memoization
- Cache Tags
- Cache Invalidation
- Time-Based Revalidation
- On-Demand Revalidation
- revalidatePath()
- revalidateTag()
- Cache Configuration

Include actual examples and file locations.

### 6. SERVER_ACTIONS_AND_BACKEND.md

Document:

- Server Actions
- Server Functions
- Route Handlers
- Request and Response Handling
- Validation
- Server-Side Authentication
- Server-Side Authorization
- BFF Architecture
- Backend API Integration
- New Next.js Endpoints
- Database Integration

### 7. STATE_MANAGEMENT.md

Document:

- useState
- useReducer
- Context API
- Redux Toolkit
- React Redux
- Zustand
- TanStack Query
- Server State
- Client State
- URL State
- State Management Decisions

### 8. API_INTEGRATION_DOCUMENTATION.md

Include:

- Existing Node.js Backend Location
- Backend API Gateway Information
- Verified API Base URLs
- Microservice Information
- API Endpoints
- HTTP Methods
- Request Payloads
- Response Structures
- Authentication Requirements
- Error Handling
- API Mapping to Next.js Modules
- Unavailable or Missing APIs
- API Integration Status

### 9. BUSINESS_FLOWS.md

Explain the complete implementation of:

- Patient Registration
- Doctor Appointment Booking
- Appointment Availability Management
- Lab Test Requests and Reports
- Prescription Generation
- Billing and Payments

Mention involved components, Server Actions, Route Handlers, API calls, state management, and navigation.

### 10. IMPLEMENTATION_CHANGELOG.md

Maintain a detailed record of:

- Features Implemented
- Next.js Concepts Implemented
- Components Created
- Server Components Created
- Client Components Created
- Server Actions Created
- Route Handlers Created
- API Integrations Completed
- Database Changes
- Files Created or Modified
- Configuration Changes
- Limitations and Pending Functionality

Keep documentation updated throughout implementation.

---

## 31. Final Verification

Before considering the implementation complete, verify:

1. Next.js application starts successfully.
2. Development server works.
3. Production build completes successfully.
4. All configured routes work.
5. Dynamic routes work.
6. Nested layouts work.
7. Lazy-loaded modules work where applicable.
8. Server Components work correctly.
9. Client Components work correctly.
10. Rendering strategies work as intended.
11. Caching and revalidation work correctly.
12. Server Actions work correctly.
13. Route Handlers work correctly.
14. Authentication and authorization work wherever backend support exists.
15. Existing Node.js API integrations work.
16. Patient registration works.
17. Doctor appointment booking works.
18. Appointment availability is retrieved correctly.
19. Lab test requests and report retrieval work.
20. Prescription generation works.
21. Billing and payment flows work wherever backend APIs support them.
22. Forms and validation work correctly.
23. Loading, error, and empty states are handled.
24. Image and font optimization work.
25. No major buttons or navigation links are non-functional.
26. No unintended mock data is presented as real backend data.
27. All documentation files are updated.

Do not create or execute automated test suites as part of this project.

---

## 32. Execution Sequence for Claude Code

Work directly within:

`Documents/PROJECTS_TECKSTACK/NextJS_Projects/HospitalManagement`

Follow this implementation sequence.

### Phase 1 – Existing Backend Discovery

Inspect the existing Node.js Hospital Management project.

Identify all ten microservices, APIs, MySQL databases, ports, authentication mechanisms, and API contracts.

Verify whether port `30080` is operational.

### Phase 2 – Next.js Project Setup

Create the Next.js application using Next.js CLI.

Configure:

- App Router
- TypeScript
- React
- Tailwind CSS
- ESLint configuration if needed for project tooling, without adding a testing suite
- Environment variables
- Application structure

### Phase 3 – Core Architecture

Implement:

- Root Layout
- Nested Layouts
- Route Groups
- Shared Components
- Server Components
- Client Components
- Providers
- API Integration Layer
- Authentication Architecture

### Phase 4 – Routing and Rendering

Implement:

- Dynamic Routes
- Nested Routes
- Parallel Routes
- Intercepting Routes
- Route Handlers
- SSR
- SSG
- ISR
- CSR
- Streaming
- Suspense

### Phase 5 – Data Fetching and State Management

Implement:

- Native Fetch
- Axios
- TanStack Query
- Redux Toolkit
- React Redux
- Zustand
- Context API
- Caching
- Revalidation

### Phase 6 – Forms and Server Actions

Implement:

- React Hook Form
- Formik
- Zod
- Server Actions
- Server Functions
- Server-Side Validation
- Optimistic Updates

### Phase 7 – Backend and Database Integration

Reuse existing Node.js endpoints.

Implement Next.js Route Handlers and BFF functionality where useful.

Introduce MySQL and Prisma or Drizzle only for genuinely new Next.js-owned functionality.

### Phase 8 – Feature Implementation

Implement all ten microservice-related application modules.

### Phase 9 – Business Scenario Implementation

Implement all six important healthcare business scenarios.

### Phase 10 – Advanced Next.js Features

Complete:

- Middleware / Proxy
- Authentication
- Authorization
- Image Optimization
- Font Optimization
- Metadata
- Performance Optimization
- Advanced Routing
- Advanced Caching

### Phase 11 – UI/UX Completion

Complete MUI, Tailwind CSS, Radix UI, shadcn/ui, responsive layouts, forms, tables, dialogs, and navigation.

### Phase 12 – Documentation

Create and update all ten Markdown documents with actual implementation details and file locations.

### Phase 13 – Final Verification

Start the Next.js application, verify production build, verify API integrations, and document unsupported backend functionality.

---

## 33. Final Instructions

- Do not stop after generating the initial Next.js project structure.
- Do not provide only boilerplate or sample components.
- Implement actual working application functionality.
- Do not skip any major requested Next.js concept.
- Use existing Node.js backend APIs wherever available.
- Do not modify the existing Node.js backend.
- Do not recreate existing backend microservices.
- Do not unnecessarily create additional databases.
- Prefer Server Components for server-side functionality.
- Use Client Components only where necessary.
- Demonstrate all major rendering strategies.
- Implement caching and revalidation using the selected Next.js version's supported APIs.
- Implement Server Actions and Route Handlers through real business scenarios.
- Implement state management and form libraries through practical modules.
- Do not introduce unrelated infrastructure or testing tools.
- Maintain documentation throughout implementation.
- Do not pretend unsupported backend capabilities are implemented.
- Ensure the application is runnable locally.

The final deliverable must be a fully functional, modular, TypeScript-based Hospital / Healthcare Management Next.js application that demonstrates the Next.js ecosystem from fundamentals to advanced concepts through practical, real-world healthcare business functionality.
