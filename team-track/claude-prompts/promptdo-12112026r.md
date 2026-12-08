# Project: Hospital / Healthcare Management – React Frontend

## 1. Project Objective

Create a comprehensive, enterprise-level **Hospital / Healthcare Management React application** using React, TypeScript, and Vite.

The primary objective is to build a fully functional healthcare management frontend that demonstrates React fundamentals, intermediate concepts, advanced concepts, state management, API integration, authentication, authorization, performance optimization, form handling, component architecture, and modern UI libraries.

This project is primarily intended to demonstrate and practically implement the React ecosystem, from beginner to senior-level developer concepts, through a real-world Hospital Management application.

### Important Requirements

1. Do not implement test cases, unit testing, E2E testing, monitoring, Kubernetes, Prometheus, Grafana, or similar infrastructure-related functionality.
2. Focus exclusively on implementing the React frontend and its associated frontend architecture.
3. Reuse the existing Node.js backend APIs and their associated MySQL databases.
4. Do not unnecessarily recreate existing backend APIs, services, business logic, or databases.
5. Every major React concept mentioned in this prompt must be implemented in an appropriate application module or page.
6. Avoid creating standalone demonstration pages that have no relationship to the Hospital Management application. Implement concepts through meaningful healthcare-related use cases.
7. Maintain clean, reusable, scalable, maintainable, and enterprise-level frontend architecture.

---

## 2. Project Locations

### Existing Backend Project

The existing Node.js backend application is available at:

`Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HospitalManagement`

This backend already contains the required microservices, API endpoints, and associated MySQL database configurations.

### New React Frontend Project

Create the React frontend at:

`Documents/PROJECTS_TECKSTACK/React_Projects/HospitalManagement`

Do not modify or overwrite the existing Node.js backend project.

### Backend Discovery and Verification

Before starting frontend implementation:

1. Inspect the existing Node.js Hospital Management project.
2. Identify all available microservices and their responsibilities.
3. Identify all API endpoints, HTTP methods, request payloads, response structures, authentication requirements, and error response formats.
4. Inspect existing API route definitions, controllers, services, middleware, and configuration files wherever necessary.
5. Identify the MySQL databases associated with each microservice.
6. Inspect existing environment configuration files to understand API base URLs and service ports.
7. The existing APIs are believed to be running on port `30080`. Verify whether the backend is actually running on this port.
8. Verify API availability using appropriate HTTP requests.
9. If port `30080` is unavailable, inspect the project configuration to identify the actual ports.
10. Identify whether the backend exposes a centralized API gateway or individual microservice endpoints.
11. Identify available authentication mechanisms, JWT configuration, access token expiration, refresh token mechanisms, OAuth2, and MFA support.
12. Identify existing API documentation, Swagger/OpenAPI specifications, or other endpoint documentation if available.

**Important:**

- Do not assume that all APIs are available just because they are defined in the source code.
- Differentiate between configured endpoints and currently operational endpoints.
- Do not invent API endpoints, request fields, response fields, or authentication mechanisms.
- Use the actual existing backend API contracts.
- Do not directly connect the React application to MySQL. All database operations must happen through existing backend APIs.
- Do not modify existing backend implementations to accommodate frontend assumptions.
- If an API or functionality is missing, document it separately rather than silently implementing a mock API.
- If an API is unavailable temporarily, document it and continue implementing other available modules.

---

## 3. Technology Stack

Use the following technologies.

### Core Technologies

- React 19
- TypeScript
- Vite
- JavaScript ES6+
- HTML5
- CSS3

### Routing

- React Router DOM
- BrowserRouter
- Routes and Route
- Nested Routes
- Dynamic Routes
- Protected Routes
- Public Routes
- Layout Routes
- Route Parameters
- Query Parameters
- useNavigate
- useLocation
- useParams
- useSearchParams
- Lazy-loaded Routes

### State Management

Implement the following state management approaches in appropriate application modules:

1. React useState
2. React useReducer
3. React Context API
4. Redux Toolkit
5. React Redux
6. Zustand

Do not force all state management approaches into a single component.

Use different approaches for different modules and explain their practical use through meaningful implementations.

### API Integration and Data Fetching

- Fetch API
- Axios
- Axios Instances
- Axios Interceptors
- HTTP Methods: GET, POST, PUT, PATCH, DELETE
- Request and Response Handling
- API Authentication
- API Authorization
- Global API Error Handling
- Centralized API Services
- Loading States
- Error States
- Empty States
- Debouncing
- Throttling
- Server-side Pagination through APIs
- Client-side Pagination where appropriate
- Filtering
- Sorting
- Searching
- Parallel API Calls
- Sequential API Calls
- Retry Mechanisms
- Request Cancellation
- AbortController
- Promise.all
- Promise.allSettled
- Promise.race where appropriate

### TanStack Query / React Query

Implement the important TanStack Query concepts using the current stable version compatible with the application.

Include:

1. QueryClient
2. QueryClientProvider
3. useQuery
4. useMutation
5. Query Keys
6. Query Key Factories
7. Query Functions
8. Query Options
9. Query Invalidation
10. Query Refetching
11. Query Caching
12. Cache Time / Garbage Collection Configuration
13. Stale Time
14. Refetch on Window Focus
15. Refetch on Reconnect
16. Retry Configuration
17. Retry Delay
18. Enabled Queries
19. Dependent Queries
20. Parallel Queries
21. Dynamic Parallel Queries
22. useQueries
23. Infinite Queries
24. useInfiniteQuery
25. Pagination
26. Placeholder Data
27. Initial Data
28. Prefetching
29. Optimistic Updates
30. Cache Updates
31. Query Cancellation
32. Mutation Lifecycle
33. onMutate
34. onSuccess
35. onError
36. onSettled
37. Query Removal
38. Query Reset
39. Query Cache
40. Mutation Cache
41. Query Defaults
42. Mutation Defaults
43. Network Mode
44. Select and Data Transformation
45. Background Refetching
46. Error Handling

Use TanStack Query for server state management rather than unnecessarily duplicating the same server state in Redux or Zustand.

### Forms and Validation

Use the following approaches across different forms:

- React Controlled Components
- React Uncontrolled Components
- useState-based Forms
- useReducer-based Forms
- React Hook Form
- Formik
- Zod
- Formik + Zod where appropriate
- React Hook Form + Zod
- Yup where useful for demonstrating Formik integration
- Custom Form Validation
- Field-level Validation
- Form-level Validation
- Cross-field Validation
- Conditional Validation
- Dynamic Forms
- Dynamic Fields
- Nested Forms
- Form Arrays
- File Upload Forms
- Multi-step Forms
- Form Submission
- Server-side Validation Errors
- Reset and Dirty State Handling

Use different form implementations in different application modules so that the practical differences can be understood.

### Component Design and Architecture

Implement:

- Functional Components
- Reusable Components
- Component Composition
- Props and State
- Controlled and Uncontrolled Components
- Parent-to-Child Communication
- Child-to-Parent Communication
- Lifting State Up
- Prop Drilling
- Context API
- Higher-Order Components (HOC)
- Custom Hooks
- Compound Components
- Render Props
- Children Props
- Component Factories where appropriate
- Error Boundaries
- Portal
- Fragments
- Refs
- Forwarding Refs
- useImperativeHandle
- Reusable Layout Components
- Feature-based Architecture
- Shared Components
- Smart and Presentational Components

### Performance Optimization

Implement practical examples of:

- React.memo
- useMemo
- useCallback
- Lazy Loading
- React.lazy
- Suspense
- Code Splitting
- Route-based Code Splitting
- Component-based Code Splitting
- Virtualization for large lists
- Debouncing
- Throttling
- Avoiding Unnecessary Re-renders
- State Colocation
- Optimizing Context API
- Optimizing Redux Selectors
- React Profiler usage
- Dynamic Imports
- Bundle Optimization
- Image Lazy Loading

### Authentication and Authorization

Implement the following concepts wherever supported by the existing backend:

- Login
- User Registration
- Logout
- JWT Authentication
- Access Token Management
- Refresh Token Management
- Token Expiration
- Token Renewal
- Axios Authentication Interceptors
- Protected Routes
- Public Routes
- Role-based Access Control (RBAC)
- Permission-based Authorization
- MFA (Multi-Factor Authentication)
- OAuth 2.0
- Authentication Context
- Session Management
- Unauthorized Response Handling
- Automatic Logout
- Redirect After Login

Important security requirements:

- Never hardcode access tokens, refresh tokens, client secrets, or passwords.
- Prefer secure HttpOnly cookies for refresh tokens if supported by the backend.
- Do not assume localStorage is a secure location for sensitive tokens.
- Follow the actual backend authentication contract.
- Do not implement fake OAuth2 or MFA flows when backend support does not exist.
- Document unsupported authentication features separately.

### Styling and UI Libraries

Use different styling approaches across different modules to demonstrate the React UI ecosystem.

Implement:

1. Material UI (MUI)
2. Tailwind CSS
3. Radix UI
4. shadcn/ui
5. CSS Modules
6. Global CSS
7. CSS Flexbox
8. CSS Grid
9. Responsive Design
10. Theme Management
11. Dark Mode and Light Mode

Use MUI for some modules, Tailwind CSS for some modules, Radix UI for some modules, and shadcn/ui for other modules.

Avoid unnecessarily mixing multiple UI libraries inside the same component.

Create a consistent overall application experience while allowing individual modules to demonstrate different UI approaches.

---

## 4. Microservices and Application Modules

The existing Node.js backend contains the following microservices.

Build the React frontend around these existing services.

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

Demonstrate React fundamentals, useState, useReducer, Context API, Formik, Zod, and reusable components.

### 2. Doctor Service

Implement:

- Doctor Registration where supported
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

Demonstrate Redux Toolkit, React Redux, reusable hooks, debouncing, filtering, sorting, and pagination.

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

Demonstrate TanStack Query, useQuery, useMutation, Query Invalidation, Query Caching, Optimistic Updates, dependent queries, and parallel API calls.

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

Demonstrate Context API, Zustand, reusable components, and MUI.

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

Demonstrate Fetch API, Axios, file uploads, file downloads, and React performance optimization.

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

Demonstrate compound components, custom hooks, Formik, Zod, and reusable form components.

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

Demonstrate dynamic forms, React Hook Form, Zod, TanStack Query, pagination, and infinite queries.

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

Demonstrate Redux Toolkit, useReducer, API integration, sequential API calls, parallel API calls, and optimistic updates where appropriate.

Do not implement real payment gateway integrations unless they are already available in the backend.

### 9. Pharmacy Service

Implement:

- Medicine Listing
- Medicine Details
- Medicine Search
- Medicine Availability
- Medicine Categories
- Medicine Stock Information
- Prescription-based Medicine Lookup
- Pharmacy Orders where supported
- Order Status
- Medicine Filtering
- Medicine Sorting
- Pagination

Demonstrate Zustand, debouncing, throttling, TanStack Query caching, and infinite queries.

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

Demonstrate Context API, custom hooks, polling or real-time communication only if the existing backend supports it, and appropriate state management.

---

## 5. Important End-to-End Business Scenarios

Implement the following major scenarios using actual backend APIs.

### Scenario 1: Patient Registration

1. Open the patient registration page.
2. Enter patient information.
3. Perform frontend validation.
4. Validate fields using the selected form library and Zod where applicable.
5. Submit patient information to the Patient Service.
6. Handle loading, success, and error responses.
7. Display the registered patient details.
8. Navigate to the patient profile.

### Scenario 2: Doctor Appointment Booking

1. Search for available doctors.
2. Filter doctors by specialization and department.
3. Select a doctor.
4. Retrieve available appointment slots.
5. Select an appointment date and time.
6. Retrieve patient details.
7. Submit an appointment booking request.
8. Display booking confirmation.
9. Refresh appointment-related cached queries.
10. Display the appointment in the patient's appointment history.

### Scenario 3: Appointment Availability Management

1. Display doctor schedules.
2. Retrieve appointment availability.
3. Display available and occupied slots.
4. Allow doctors or authorized administrators to manage availability if supported.
5. Prevent duplicate bookings using backend validation.
6. Refresh relevant appointment queries after changes.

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
6. Submit the prescription to the Prescription Service.
7. Display the generated prescription.
8. Allow viewing and downloading where supported.

### Scenario 6: Billing and Payments

1. Retrieve patient billing information.
2. Display outstanding invoices.
3. Display invoice details.
4. Generate bills using existing backend functionality.
5. Submit payments using existing payment APIs.
6. Retrieve payment status.
7. Display payment history.
8. Refresh billing and payment information.

Ensure these scenarios use real API integrations rather than hardcoded mock data.

---

## 6. Application Pages and Navigation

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

Create a dashboard containing:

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

Use actual API data wherever available. Do not invent backend statistics.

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

## 7. React Concepts Distribution

Do not implement all concepts in a single page.

Distribute concepts across the modules based on their real-world requirements.

For example:

| React Concept | Suggested Module |
|---|---|
| React Fundamentals | Patient Management |
| useState | Patient Registration |
| useReducer | Billing |
| Context API | Authentication and Notifications |
| Redux Toolkit | Doctor and Billing |
| React Redux | Doctor Management |
| Zustand | Hospital and Pharmacy |
| React Router | Entire Application |
| Fetch API | Medical Records |
| Axios | Patient and Doctor |
| Axios Interceptors | API and Authentication Layer |
| TanStack Query | Appointments and Laboratory |
| useQuery | Doctor Availability |
| useMutation | Appointment Booking |
| Query Invalidation | Appointment Management |
| Infinite Queries | Laboratory and Pharmacy |
| Formik | Prescription Management |
| React Hook Form | Laboratory Requests |
| Zod | Patient and Prescription Validation |
| Custom Hooks | Shared Application Functionality |
| HOC | Protected Routes and Permission Handling |
| Compound Components | Prescription and Appointment Components |
| Render Props | Reusable Data/Table Components |
| React.memo | Doctor and Patient Lists |
| useMemo | Filtering and Sorting |
| useCallback | Event Handlers |
| React.lazy | Feature Module Loading |
| Suspense | Lazy-loaded Routes |
| Portal | Dialogs and Modals |
| Error Boundaries | Application Layout |
| MUI | Patient and Doctor Modules |
| Tailwind CSS | Appointment and Dashboard Modules |
| Radix UI | Medical Records |
| shadcn/ui | Laboratory and Pharmacy |

This is an indicative distribution. Adjust the implementation where necessary to maintain a sensible architecture.

Ensure that each concept has at least one meaningful implementation in the actual application.

---

## 8. Frontend Architecture and Folder Structure

Create a feature-based, modular architecture.

Use a structure similar to the following and extend it wherever necessary.

```text
HospitalManagement/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   ├── store.ts
│   │   ├── queryClient.ts
│   │   └── providers/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── dialogs/
│   │   ├── layouts/
│   │   └── error-boundaries/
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
│   │   ├── notifications/
│   │   └── dashboard/
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── axios/
│   │   └── endpoints/
│   │
│   ├── store/
│   │   ├── redux/
│   │   ├── slices/
│   │   └── zustand/
│   │
│   ├── contexts/
│   │
│   ├── layouts/
│   │
│   ├── routes/
│   │
│   ├── schemas/
│   │
│   ├── types/
│   │
│   ├── utils/
│   │
│   ├── constants/
│   │
│   ├── styles/
│   │
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Use the actual backend API contracts to define TypeScript interfaces and types.

Do not use `any` unnecessarily. Prefer proper types, interfaces, generics, utility types, discriminated unions, and reusable type definitions.

---

## 9. API Integration Architecture

Create a centralized API integration architecture.

Requirements:

1. Maintain separate API service modules for individual microservices.
2. Configure API base URLs through environment variables.
3. Create reusable Axios instances where appropriate.
4. Configure request and response interceptors.
5. Implement centralized API error handling.
6. Implement authentication token handling according to backend support.
7. Implement consistent loading and error handling.
8. Support request cancellation.
9. Handle unauthorized and forbidden responses.
10. Implement reusable API response types.
11. Maintain separate query key factories for TanStack Query.
12. Avoid duplicate API implementations across components.
13. Avoid making API requests directly from every UI component when a reusable service or custom hook is appropriate.
14. Handle network errors and server errors gracefully.
15. Ensure API request and response types match the existing Node.js backend.

Use the existing API endpoints instead of creating new frontend assumptions.

---

## 10. UI/UX Requirements

Create a professional healthcare management interface.

Include:

- Responsive sidebar navigation
- Header and top navigation
- User profile menu
- Breadcrumbs
- Dashboard cards
- Data tables
- Search boxes
- Filters
- Sorting
- Pagination
- Forms
- Modal dialogs
- Confirmation dialogs
- Toast notifications
- Loading indicators
- Skeleton loading
- Empty states
- Error states
- Tabs
- Dropdown menus
- Date pickers
- Calendar views
- File upload components
- Profile cards
- Detail views
- Responsive layouts

Use suitable icons and healthcare-related visual elements.

The interface should be professional, consistent, easy to navigate, and suitable for a real-world hospital environment.

Use realistic healthcare terminology and avoid generic placeholder text.

Do not display fake patient information, appointments, medical records, billing details, or reports as if they were real backend data.

If sample data is needed for UI development, clearly separate it from production API data and make the mock-data mode explicit.

---

## 11. Implementation Guidelines

Follow these guidelines throughout development.

1. Use React 19 and TypeScript with Vite.
2. Use functional components and modern React patterns.
3. Use appropriate hooks instead of unnecessary class components.
4. Create reusable components and custom hooks.
5. Maintain separation of concerns.
6. Avoid unnecessary prop drilling.
7. Use the appropriate state management library for each module.
8. Use TanStack Query for server-state management.
9. Use Redux Toolkit or Zustand only where their use is justified.
10. Avoid duplicate state management for the same data.
11. Use proper TypeScript typing.
12. Handle all API loading, success, empty, and error states.
13. Implement frontend validation and backend validation error handling.
14. Follow security best practices.
15. Avoid unnecessary dependencies.
16. Use compatible versions of all dependencies.
17. Avoid deprecated React APIs and outdated library patterns.
18. Ensure all navigation links and buttons perform their intended functionality.
19. Do not leave major features as TODOs or non-functional placeholders.
20. Do not hardcode backend response data.
21. Do not modify the existing Node.js backend.
22. Do not access MySQL directly from the frontend.
23. Do not create a separate backend for this React project.

---

## 12. Environment Configuration

Create an appropriate `.env.example` file.

Configure the existing backend API base URLs based on the actual Node.js backend configuration.

For example, if the backend exposes a centralized gateway:

```env
VITE_API_BASE_URL=http://localhost:30080
```

If individual microservices expose different ports, configure separate environment variables for them.

Do not assume that all services use port `30080`. Verify the actual configuration before creating the final environment configuration.

Never commit secrets or actual credentials.

---

## 13. Application Execution

Configure the React application with standard Vite commands.

Expected commands:

```bash
npm install
npm run dev
npm run build
npm run preview
```

The frontend should run independently from the existing Node.js backend.

Document the frontend and backend startup requirements separately.

Ensure that the application can be started locally and communicates with the existing backend.

---

## 14. Documentation Requirements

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

### 2. PROJECT_ARCHITECTURE.md

Include:

- Overall Frontend Architecture
- Folder Structure
- Feature-based Architecture
- Component Architecture
- Routing Architecture
- State Management Architecture
- API Integration Architecture
- TanStack Query Architecture
- Authentication Architecture
- Styling Architecture
- Data Flow

### 3. REACT_CONCEPTS_IMPLEMENTATION.md

This is particularly important.

Document every React concept implemented in this project.

For each concept, mention:

- Concept Name
- What it does
- Why it is used
- Module where it is implemented
- Exact file path
- Component or hook name
- How it works in the application

Cover React Fundamentals, Hooks, Routing, State Management, API Integration, TanStack Query, Forms, Validation, Component Architecture, Performance Optimization, Authentication, Authorization, TypeScript, and UI Libraries.

### 4. API_INTEGRATION_DOCUMENTATION.md

Include:

- Backend Project Location
- Backend API Gateway Information
- Verified API Base URLs
- Microservice Information
- API Endpoints
- HTTP Methods
- Request Payloads
- Response Structures
- Authentication Requirements
- Error Handling
- API Mapping to React Modules
- Unavailable or Missing APIs
- API Integration Status

### 5. BUSINESS_FLOWS.md

Explain the end-to-end implementation of:

- Patient Registration
- Doctor Appointment Booking
- Appointment Availability Management
- Lab Test Requests and Reports
- Prescription Generation
- Billing and Payments

Mention the involved frontend components, services, API calls, state management, and navigation.

### 6. IMPLEMENTATION_CHANGELOG.md

Maintain a detailed record of:

- Features implemented
- React concepts implemented
- Components created
- Services created
- Files created or modified
- API integrations completed
- Configuration changes
- Any limitations or pending functionality

Keep this documentation updated during implementation rather than generating it only at the end.

---

## 15. Final Verification

Before considering the implementation complete, verify:

1. The React application starts successfully.
2. The Vite development server works.
3. The production build completes successfully.
4. All configured routes work.
5. Navigation between modules works.
6. Authentication flows work wherever backend support exists.
7. Protected routes enforce the configured authorization rules.
8. API integrations use the existing Node.js endpoints.
9. Patient registration works.
10. Doctor appointment booking works.
11. Appointment availability is retrieved correctly.
12. Lab test requests and report retrieval work.
13. Prescription generation works.
14. Billing and payment flows work wherever backend APIs support them.
15. TanStack Query caching and invalidation work correctly.
16. Forms and validation work correctly.
17. Loading, error, and empty states are handled.
18. No major buttons or navigation links are non-functional.
19. No unintended mock data is presented as actual backend data.
20. All documentation files are updated.

Do not create or execute automated test suites as part of this project.

---

## 16. Important Execution Instructions for Claude Code

Work directly within:

`Documents/PROJECTS_TECKSTACK/React_Projects/HospitalManagement`

Follow this implementation sequence:

**Phase 1 – Existing Backend Discovery**

Inspect the existing Node.js Hospital Management project, identify the microservices, APIs, databases, ports, and authentication mechanisms. Verify whether port `30080` is operational.

**Phase 2 – React Project Setup**

Create the Vite + React 19 + TypeScript application. Install compatible dependencies and configure the project.

**Phase 3 – Core Architecture**

Implement the application layout, routing, providers, shared components, API integration layer, and authentication architecture.

**Phase 4 – State Management and Data Fetching**

Implement Context API, Redux Toolkit, React Redux, Zustand, and TanStack Query in their appropriate modules.

**Phase 5 – Feature Implementation**

Implement all ten microservice-related frontend modules and their associated pages.

**Phase 6 – Business Scenario Implementation**

Implement the six important end-to-end healthcare business scenarios using existing APIs.

**Phase 7 – Advanced React Concepts**

Ensure the remaining concepts such as HOC, compound components, render props, performance optimization, advanced hooks, lazy loading, Suspense, and other requested concepts are meaningfully implemented.

**Phase 8 – UI/UX Completion**

Complete the styling, responsive layouts, UI libraries, dialogs, forms, tables, notifications, and navigation.

**Phase 9 – Documentation**

Create and update all six Markdown documents with actual implementation details and file locations.

**Phase 10 – Final Verification**

Start the frontend, verify the build, verify available API integrations, and document unsupported or unavailable backend functionality.

### Final Instructions

- Do not stop after generating the initial project structure.
- Do not provide only sample components or boilerplate.
- Implement actual working frontend functionality.
- Use existing backend APIs wherever available.
- Do not make unnecessary backend modifications.
- Do not skip advanced React concepts.
- Do not introduce unrelated infrastructure or testing tools.
- Keep the implementation aligned with the existing Node.js backend.
- Maintain documentation throughout implementation.
- If a backend capability is unavailable, document the exact limitation rather than pretending it works.

The final deliverable must be a fully functional, modular, TypeScript-based Hospital / Healthcare Management React application that demonstrates the requested React ecosystem from fundamentals to advanced concepts through practical, real-world business functionality.
