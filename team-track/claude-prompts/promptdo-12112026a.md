# Project: Hospital / Healthcare Management – Angular Frontend

## 1. Project Objective

Create a comprehensive, enterprise-level **Hospital / Healthcare Management Angular application** using the latest stable Angular version, TypeScript, and Angular CLI.

The primary objective is to build a fully functional healthcare management frontend that demonstrates Angular fundamentals, modern Angular features, advanced Angular concepts, Signals, RxJS, NgRx, Routing, Dependency Injection, Services, HTTP Client, Forms, Directives, Pipes, Authentication, Authorization, and Performance Optimization.

This project is intended to demonstrate practical Angular development skills from beginner to senior-level developer concepts through a real-world Hospital Management application.

### Important Requirements

1. Do not implement test cases, unit testing, E2E testing, monitoring, Kubernetes, Prometheus, Grafana, or similar infrastructure-related functionality.
2. Focus exclusively on the Angular frontend and its associated architecture.
3. Reuse all existing Node.js backend APIs and their associated MySQL databases.
4. Do not unnecessarily recreate existing backend APIs, microservices, business logic, or databases.
5. Every major Angular concept mentioned in this prompt must have at least one meaningful implementation in an appropriate application module or component.
6. Do not create standalone Angular demonstration pages unrelated to Hospital Management.
7. Implement the concepts through practical healthcare-related business scenarios.
8. Maintain clean, reusable, scalable, modular, and maintainable Angular architecture.
9. Prefer modern standalone Angular APIs and functional providers/guards/interceptors wherever appropriate.
10. Where NgModule-based concepts are specifically requested, demonstrate them through a small, isolated feature or module rather than making the entire application use outdated architecture.

---

## 2. Project Locations

### Existing Node.js Backend

The existing Node.js application is available at:

`Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HospitalManagement`

### New Angular Frontend

Create the Angular application at:

`Documents/PROJECTS_TECKSTACK/Angular_Projects/HospitalManagement`

Do not modify or overwrite the existing Node.js backend project.

### Backend Discovery and Verification

Before starting frontend implementation:

1. Inspect the existing Node.js Hospital Management project.
2. Identify all available microservices and their responsibilities.
3. Identify all API endpoints, HTTP methods, request payloads, response structures, authentication requirements, and error response formats.
4. Inspect existing routes, controllers, services, middleware, and configuration files.
5. Identify the MySQL databases associated with each microservice.
6. Inspect existing environment configuration files to understand API base URLs and service ports.
7. The existing APIs are believed to be running on port `30080`. Verify whether the backend is actually running on this port.
8. Verify API availability using appropriate HTTP requests.
9. If port `30080` is unavailable, inspect the project configuration to identify the actual ports.
10. Identify whether the backend exposes a centralized API gateway or individual microservice endpoints.
11. Identify the existing authentication mechanisms, JWT configuration, access token expiration, refresh token mechanisms, OAuth2, and MFA support.
12. Identify available Swagger/OpenAPI documentation or other endpoint documentation.

**Important:**

- Do not assume that configured API endpoints are operational.
- Differentiate between configured endpoints and currently available endpoints.
- Do not invent API endpoints, request fields, response fields, or authentication mechanisms.
- Do not directly connect Angular to MySQL. All database operations must happen through the existing Node.js APIs.
- Do not modify the existing Node.js backend.
- If an API is missing, document it separately instead of silently implementing a mock API.
- If an API is temporarily unavailable, document it and continue implementing the other available modules.

---

## 3. Technology Stack

Use the following technologies.

### Core Technologies

- Latest stable Angular
- TypeScript
- Angular CLI
- HTML5
- CSS3
- RxJS

Use a currently supported Angular version and compatible dependency versions. Prefer standalone components and modern Angular APIs.

---

## 4. Angular Fundamentals

Implement the following concepts throughout the application:

- Angular Architecture
- Angular Application Bootstrap
- Standalone Components
- NgModules
- Component Architecture
- Component Metadata
- Component Selectors
- Templates
- Template Expressions
- Property Binding
- Event Binding
- Two-Way Data Binding
- Interpolation
- Attribute Binding
- Class Binding
- Style Binding
- Event Handling
- Template Reference Variables
- View Encapsulation
- Component Communication
- Parent-to-Child Communication
- Child-to-Parent Communication
- Content Projection
- ng-content
- ng-container
- ng-template
- Structural Directives
- Attribute Directives
- Built-in Control Flow
- @if
- @else
- @for
- @switch
- Track Expressions
- Angular Change Detection
- Zone-based Change Detection
- Zoneless Change Detection where supported
- OnPush Change Detection
- Lifecycle Hooks
- Standalone Component Architecture

Implement meaningful examples in patient, doctor, appointment, and hospital modules.

## 5. Angular Components and Lifecycle Hooks

Implement:

- Component Creation
- Component Configuration
- Component Reusability
- Component Composition
- Component Communication
- Input Properties
- Output Properties
- EventEmitter
- input()
- output()
- model()
- Component Lifecycle

Cover the following lifecycle hooks:

- ngOnChanges()
- ngOnInit()
- ngDoCheck()
- ngAfterContentInit()
- ngAfterContentChecked()
- ngAfterViewInit()
- ngAfterViewChecked()
- ngOnDestroy()

Demonstrate lifecycle hooks using real application scenarios such as appointment initialization, patient detail loading, modal lifecycle, and component cleanup.

Prefer modern signal-based inputs and outputs in suitable components while also demonstrating traditional @Input and @Output where useful.

---

## 6. Angular Signals – Must Have

This is one of the most important requirements.

Implement modern Angular Signals comprehensively throughout the application.

### 6.1 Core Signals

Implement:

- signal()
- Writable Signals
- Readonly Signals
- computed()
- effect()
- untracked()
- Signal Dependencies
- Signal Equality
- Custom Equality Functions
- Reactive Updates
- Signal-Based Change Detection
- Signal-Based State Management
- Signal-Based Component Communication

### 6.2 Signal Updates and Operations

Demonstrate:

- set()
- update()
- asReadonly()
- Signal Value Reading
- Computed Signal Dependencies
- Nested Signal State
- Derived State
- Signal Equality
- Reactive State Updates
- Avoiding Unnecessary Reactive Updates

### 6.3 Signal-Based Component APIs

Implement:

- input()
- output()
- model()
- viewChild()
- viewChildren()
- contentChild()
- contentChildren()

Demonstrate these concepts in reusable patient forms, doctor search, appointment selection, dialogs, tables, and content projection components.

### 6.4 Advanced Signals

Implement:

- linkedSignal()
- resource()
- rxResource()
- Signal-Based Async Data Loading
- Signal-Based Forms
- Signal and RxJS Interoperability
- Effect Cleanup
- Effect Dependencies
- untracked()
- toSignal()
- toObservable()

Use linkedSignal for derived writable state where appropriate.

Use resource() and rxResource() for asynchronous data scenarios where suitable and supported by the selected Angular version.

Do not force resource APIs into every API call. Use HttpClient and RxJS for conventional API integration and demonstrate resource APIs in suitable independent use cases.

### 6.5 Signal-Based Forms

Implement signal-based form functionality using the supported Angular version and APIs.

Cover:

- Signal-Based Form State
- Signal-Based Field Values
- Signal-Based Validation
- Signal-Based Form Submission
- Signal-Based Form Errors
- Reactive Form State
- Derived Validation State

Keep signal-based forms separate from traditional Reactive Forms where necessary.

### 6.6 Signal and RxJS Interoperability

Implement:

- toSignal()
- toObservable()
- RxJS to Signal Conversion
- Signal to Observable Conversion
- Observable Subscription Management
- Signal-Based Derived Observable Data
- RxJS-Based Async Operations
- Signal-Based UI Updates

**Important:** Use the correct imports and APIs from the Angular version selected. Avoid deprecated or unsupported Signal APIs.

---

## 7. Angular Routing and Navigation

Implement Angular Router comprehensively.

### 7.1 Core Routing

Cover:

- Angular Router
- RouterModule
- provideRouter()
- Routes
- RouterOutlet
- RouterLink
- RouterLinkActive
- router.navigate()
- router.navigateByUrl()
- ActivatedRoute
- RouterState
- Route Parameters
- Query Parameters
- Optional Parameters
- Nested Routes
- Child Routes
- Lazy Loading
- loadComponent()
- loadChildren()
- Route Resolvers
- Route Data
- Redirects
- Wildcard Routes
- 404 Not Found Routes
- Route Reuse Strategy
- Auxiliary Routes
- Named Router Outlets
- Navigation Events
- Programmatic Navigation
- Query Parameter Handling
- Relative Navigation
- Route-Level Providers
- Component Input Binding

### 7.2 Angular Route Guards

Implement:

- CanActivate
- CanActivateChild
- CanDeactivate
- CanMatch
- Resolve

Demonstrate both class-based guard patterns where appropriate and modern functional guards.

### 7.3 Advanced Routing

Implement:

- Functional Guards
- Functional Resolvers
- Role-Based Routing
- Permission-Based Routing
- Authentication Guards
- Lazy-Loaded Feature Areas
- Preloading Strategies
- Custom Preloading Strategy
- Route-Level Providers
- Component Input Binding
- Navigation State
- Navigation Events
- Route Data Sharing
- Unauthorized Route Handling
- Route-Based Access Control

Use the following practical examples:

- Patient routes accessible to authenticated patients and authorized staff.
- Doctor routes accessible to doctors and administrators.
- Billing routes restricted to billing-related permissions.
- Hospital administration routes restricted to administrators.
- Medical record routes restricted according to patient ownership and staff permissions.

Use the actual roles and permissions supported by the backend.

---

## 8. State Management – NgRx

Implement NgRx comprehensively.

Use compatible versions of:

- @ngrx/store
- @ngrx/effects
- @ngrx/entity
- @ngrx/store-devtools
- @ngrx/router-store
- @ngrx/component-store where useful
- @ngrx/signals where supported and appropriate

### 8.1 NgRx Store

Implement:

- Store
- Global Store
- Feature Store
- Root Store
- Feature State
- Initial State
- State Interfaces
- Immutable State
- Store Configuration
- provideStore()
- provideState()

### 8.2 Actions

Implement:

- createAction()
- props()
- Empty Actions
- Payload Actions
- Request Actions
- Success Actions
- Failure Actions
- Feature Actions
- Action Naming Conventions
- Action Grouping

### 8.3 Reducers

Implement:

- createReducer()
- on()
- Reducer Functions
- Initial State
- Immutable Updates
- Nested State Updates
- Feature Reducers
- Reducer Composition

### 8.4 Selectors

Implement:

- createSelector()
- createFeatureSelector()
- Memoized Selectors
- Feature Selectors
- Nested Selectors
- Parameterized Selectors
- Selector Composition
- Derived State
- Selector Performance Optimization

### 8.5 NgRx Effects

Implement:

- createEffect()
- Actions
- ofType()
- switchMap()
- mergeMap()
- concatMap()
- exhaustMap()
- catchError()
- API Calls Through Effects
- Success Handling
- Failure Handling
- Non-Dispatching Effects
- Functional Effects
- provideEffects()

### 8.6 NgRx Entity

Implement:

- EntityState
- createEntityAdapter()
- addOne()
- addMany()
- updateOne()
- updateMany()
- upsertOne()
- upsertMany()
- removeOne()
- removeMany()
- setAll()
- Entity Selectors
- Entity State Management

### 8.7 Advanced NgRx

Implement:

- NgRx Router Store
- Router Selectors
- Router Actions
- Component Store
- Signal Store
- Signal-Based Store Management
- provideState()
- provideEffects()
- Store Selectors with Signals
- Feature-Level State
- State Normalization
- State Persistence where appropriate
- Store DevTools Configuration

### Practical Distribution

Use NgRx for appropriate application modules:

- Patient Management
- Doctor Management
- Appointment Management
- Billing Management
- Hospital Management

Do not put every application state into NgRx.

Use Angular Signals for appropriate local and shared reactive state.

Use NgRx for complex application-level state, asynchronous workflows, and cross-feature state coordination.

Demonstrate the practical difference between Signals and NgRx.

---

## 9. RxJS and Reactive Programming – Must Have

Implement RxJS extensively throughout the application.

### 9.1 Core Concepts

- Observable
- Observer
- Subscription
- Subscriber
- Subject
- BehaviorSubject
- ReplaySubject
- AsyncSubject
- Observable Creation
- Observable Execution
- Observable Lifecycle
- Subscription Management
- Unsubscription
- Cold Observables
- Hot Observables
- Multicasting
- Operators
- Pipe
- subscribe()

### 9.2 Creation Operators

Implement:

- of()
- from()
- interval()
- timer()
- forkJoin()
- combineLatest()
- merge()
- concat()
- zip()
- defer()
- EMPTY
- throwError()

### 9.3 Transformation Operators

Implement:

- map()
- switchMap()
- mergeMap()
- concatMap()
- exhaustMap()
- scan()
- startWith()
- withLatestFrom()
- pairwise()

### 9.4 Filtering Operators

Implement:

- filter()
- take()
- takeUntil()
- takeUntilDestroyed()
- debounceTime()
- distinctUntilChanged()
- first()
- skip()
- takeWhile()

### 9.5 Utility and Side-Effect Operators

Implement:

- tap()
- delay()
- timeout()
- finalize()
- shareReplay()
- retry()
- catchError()

### 9.6 Error Handling

Demonstrate:

- catchError()
- retry()
- throwError()
- EMPTY
- finalize()
- Global Error Handling
- HTTP Error Handling
- Observable Error Handling
- Recovery Strategies
- API Retry Strategies

### 9.7 Practical RxJS Scenarios

Use meaningful examples:

1. Doctor Search with debounceTime().
2. Patient Search with distinctUntilChanged().
3. Appointment Booking with exhaustMap() to avoid duplicate submissions.
4. Appointment Availability with switchMap().
5. Multiple Dashboard APIs with forkJoin().
6. Combining patient and appointment information with combineLatest().
7. Notification streams with BehaviorSubject or appropriate real-time backend support.
8. Appointment status changes with Subject or BehaviorSubject.
9. Canceling previous API requests with switchMap().
10. Component cleanup with takeUntilDestroyed().
11. API caching with shareReplay().
12. API error handling with catchError().
13. API retry with retry().
14. Loading state management with finalize().
15. Sequential API calls using concatMap().
16. Parallel API calls using mergeMap() or forkJoin() where appropriate.

Ensure that RxJS is used naturally and not artificially.

---

## 10. Dependency Injection (DI)

Implement Angular Dependency Injection comprehensively.

Cover:

- Dependency Injection
- Injectors
- Provider Configuration
- Root Providers
- Component Providers
- Route-Level Providers
- Environment Providers
- InjectionToken
- useClass
- useValue
- useFactory
- useExisting
- providedIn: 'root'
- providedIn: 'platform' where appropriate
- Hierarchical Dependency Injection
- Element Injector
- Environment Injector
- Injector Resolution
- Optional Dependencies
- Self
- SkipSelf
- Host
- inject()
- forwardRef()
- Multi Providers
- Service Lifetime
- Singleton Services
- Feature-Level Services

Demonstrate practical DI scenarios using API services, authentication services, notification services, and configuration tokens.

---

## 11. Angular Services and Communication

Implement all important Angular service patterns.

### Service Types

- Creating Services
- Shared Services
- Singleton Services
- Feature Services
- Data Services
- Business Logic Services
- API Services
- Authentication Services
- Authorization Services
- Notification Services
- Logging Services
- Utility Services
- Configuration Services
- File Services
- Validation Services
- Communication Services

### Service Communication

Implement:

- Component to Service Communication
- Service to Component Communication
- Component to Component Communication
- Parent to Child Communication
- Child to Parent Communication
- Service to Service Communication
- Shared Service Communication
- Observable-Based Communication
- Subject-Based Communication
- BehaviorSubject-Based Communication
- Signal-Based Communication
- Dependency Injection-Based Communication

Keep business logic separate from presentation components.

---

## 12. API Integration and Data Fetching

Implement Angular HttpClient comprehensively.

### 12.1 HTTP Client

Cover:

- HttpClient
- provideHttpClient()
- HttpClientModule for isolated NgModule-based examples
- GET
- POST
- PUT
- PATCH
- DELETE
- HttpHeaders
- HttpParams
- HttpResponse
- HttpEvent
- HttpContext
- Typed API Responses
- REST API Integration
- HTTP Status Codes
- API Error Handling
- Request Cancellation
- Response Transformation
- File Upload
- File Download
- Blob Responses
- Progress Events

### 12.2 HTTP Interceptors

Implement:

- Functional Interceptors
- Class-Based Interceptors
- Authentication Interceptors
- Authorization Headers
- JWT Token Injection
- Refresh Token Handling
- Global Error Interceptors
- Logging Interceptors
- Loading Interceptors
- Request and Response Interception
- Interceptor Ordering
- HttpContext-Based Request Configuration

Prefer functional interceptors for the modern application.

Demonstrate class-based interceptors through an isolated example if appropriate.

### 12.3 API Integration Requirements

Create separate API service files for each microservice.

Examples:

- PatientApiService
- DoctorApiService
- AppointmentApiService
- HospitalApiService
- MedicalRecordApiService
- PrescriptionApiService
- LaboratoryApiService
- BillingApiService
- PharmacyApiService
- NotificationApiService

Use actual backend endpoint definitions.

Do not create fake API methods when corresponding backend endpoints do not exist.

---

## 13. Angular Forms and Validation

Forms are another major implementation requirement.

Use both Template-Driven Forms and Reactive Forms.

### 13.1 Template-Driven Forms

Implement Template-Driven Forms in a few appropriate pages.

Cover:

- FormsModule
- ngModel
- ngForm
- ngModelGroup
- Form Submission
- Template-Based Validation
- Required Validation
- MinLength
- MaxLength
- Pattern Validation
- Custom Validators
- Form State
- Dirty
- Pristine
- Touched
- Untouched
- Valid
- Invalid
- Pending
- Reset Forms
- Error Messages

Suggested pages:

- Simple Patient Contact Form
- Basic Hospital Information Form
- Simple Notification Preferences Form

### 13.2 Reactive Forms

Use Reactive Forms in most application components.

Cover:

- ReactiveFormsModule
- FormControl
- FormGroup
- FormArray
- FormBuilder
- NonNullableFormBuilder
- Validators
- Custom Validators
- Async Validators
- Cross-Field Validation
- Conditional Validation
- Dynamic Forms
- Nested FormGroups
- Dynamic FormArrays
- FormControlName
- FormGroupName
- FormArrayName
- setValue()
- patchValue()
- reset()
- getRawValue()
- updateValueAndValidity()
- valueChanges
- statusChanges
- Form State Management
- Form Submission
- Form Reset
- Disabled Controls
- Enable and Disable
- Dynamic Validation
- Validation Error Handling

### 13.3 Practical Form Scenarios

Implement:

1. Patient Registration Form.
2. Patient Profile Update Form.
3. Doctor Registration Form where supported.
4. Doctor Availability Form.
5. Appointment Booking Form.
6. Appointment Rescheduling Form.
7. Prescription Generation Form.
8. Dynamic Medicine FormArray.
9. Lab Test Request Form.
10. Medical Record Form.
11. Billing Form.
12. Hospital Registration Form where supported.

Use FormArray for multiple prescription medicines and dynamic laboratory test entries.

Use FormGroup for nested patient and address information.

Use Async Validators for server-side uniqueness checks only where the backend provides suitable APIs.

---

## 14. Directives and Pipes

Implement both built-in and custom directives and pipes.

### 14.1 Built-in Directives

Cover:

- NgIf
- NgFor
- NgSwitch
- NgClass
- NgStyle
- NgTemplateOutlet
- NgComponentOutlet
- NgContainer
- NgTemplate
- @if
- @for
- @switch

Demonstrate traditional structural directives in suitable isolated components and modern control flow in the main application.

### 14.2 Custom Directives

Implement:

- Attribute Directives
- Structural Directives
- Custom Highlight Directive
- Custom Permission Directive
- Custom Role-Based Visibility Directive
- Custom Tooltip Directive where appropriate
- Custom Focus Directive
- Custom Click Outside Directive
- HostBinding
- HostListener
- Directive Composition API
- Input-Based Directive Configuration

### 14.3 Built-in Pipes

Implement:

- DatePipe
- CurrencyPipe
- DecimalPipe
- PercentPipe
- JsonPipe
- UpperCasePipe
- LowerCasePipe
- TitleCasePipe
- SlicePipe
- AsyncPipe
- KeyValuePipe

### 14.4 Custom Pipes

Implement:

- Patient Name Formatting Pipe
- Doctor Specialization Formatting Pipe
- Appointment Status Pipe
- Medical Record Date Formatting Pipe
- Medicine Information Pipe where appropriate
- Billing Amount Formatting Pipe

Demonstrate:

- Pure Pipes
- Impure Pipes
- Parameterized Pipes
- Chaining Pipes
- Custom Pipe Creation

Avoid using pipes for complex business logic.

---

## 15. Performance Optimization

Implement practical Angular performance optimization techniques.

Cover:

- OnPush Change Detection
- Signal-Based Change Detection
- Zoneless Angular where supported
- Lazy Loading
- loadComponent()
- loadChildren()
- Route-Based Code Splitting
- Preloading Strategies
- Custom Preloading Strategy
- @defer
- Deferred Views
- trackBy for NgFor
- track for @for
- Pure Pipes
- AsyncPipe
- Avoiding Unnecessary Subscriptions
- takeUntilDestroyed()
- RxJS shareReplay()
- Signal-Based State Optimization
- Computed Signals
- Optimizing NgRx Selectors
- Virtual Scrolling
- CDK Virtual Scroll
- Large Data Table Optimization
- Pagination
- Server-Side Filtering
- Server-Side Sorting
- Image Lazy Loading
- Dynamic Imports
- Bundle Optimization
- Angular CLI Build Optimization
- Change Detection Optimization

Use large patient lists, doctor directories, medical records, and laboratory reports as practical examples.

---

## 16. Authentication and Authorization

Implement the following concepts according to existing backend capabilities.

- Login
- User Registration
- Logout
- JWT Authentication
- Access Token Management
- Refresh Token Management
- Token Expiration
- Token Renewal
- Authentication Services
- Authentication State
- Authentication Guards
- Authorization Guards
- Role-Based Access Control
- Permission-Based Authorization
- MFA
- OAuth 2.0
- Protected Routes
- Public Routes
- Session Management
- Automatic Logout
- Unauthorized Response Handling
- Forbidden Response Handling
- Refresh Token Interceptors
- Redirect After Login
- User Profile Management

### Security Requirements

1. Use the actual Node.js authentication implementation.
2. Do not invent authentication APIs.
3. Never hardcode tokens, passwords, or OAuth client secrets.
4. Prefer HttpOnly secure cookies for refresh tokens where supported.
5. Do not assume browser storage is a secure token storage mechanism.
6. Do not implement fake MFA or OAuth2 flows.
7. Use frontend authorization for UI and navigation only; actual authorization must be enforced by the backend.
8. Document unsupported authentication features.

---

## 17. Styling and UI Libraries

Use different UI technologies across different modules.

Implement:

### Angular Material

Use Angular Material in selected modules:

- Patient Management
- Doctor Management
- Data Tables
- Dialogs
- Forms
- Date Pickers
- Navigation
- Menus
- Tooltips
- Snackbars
- Tabs

### Tailwind CSS

Use Tailwind CSS in selected modules:

- Dashboard
- Appointment Management
- Patient Profile
- Responsive Layouts

### PrimeNG

Use PrimeNG in selected modules:

- Laboratory Management
- Pharmacy Management
- Medical Records
- Data Tables
- Advanced Filtering
- Pagination
- Calendar
- Dialogs

### Bootstrap

Use Bootstrap in selected modules:

- Hospital Management
- Billing
- Simple Forms
- Responsive Grid Layouts

Also implement:

- CSS Flexbox
- CSS Grid
- SCSS
- Global Styles
- Component Styles
- Responsive Design
- Dark Mode and Light Mode
- Theme Configuration
- Reusable Styling

Avoid unnecessarily mixing multiple UI libraries inside the same component.

Ensure compatible versions of Angular Material, PrimeNG, Tailwind CSS, and Bootstrap.

---

## 18. TypeScript with Angular

Use TypeScript comprehensively.

Implement:

- Type Annotations
- Interfaces
- Classes
- Access Modifiers
- Abstract Classes
- Inheritance
- Encapsulation
- Polymorphism
- Generics
- Generic Services
- Generic Components
- Enums
- Union Types
- Intersection Types
- Type Aliases
- Optional Properties
- Readonly Properties
- Utility Types
- Partial
- Required
- Pick
- Omit
- Record
- Exclude
- Extract
- NonNullable
- Type Guards
- Type Narrowing
- Discriminated Unions
- Literal Types
- Null Safety
- Strict Type Checking
- Async and Promise Types
- Observable Types
- Signal Types
- Typed Reactive Forms
- API Request and Response Types

Avoid unnecessary use of `any`.

Use strongly typed models for all microservice API contracts.

---

## 19. Microservices and Application Modules

The existing Node.js backend contains the following microservices.

Build the Angular frontend around these existing services.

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

Demonstrate Angular Fundamentals, Components, Signals, Reactive Forms, Template-Driven Forms, Directives, Pipes, and Services.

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

Demonstrate NgRx Store, Selectors, Reducers, Effects, Entity, RxJS, Signals, and Angular Material.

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

Demonstrate RxJS, Signals, NgRx, Angular Router, Route Resolvers, Guards, Reactive Forms, and PrimeNG or Angular Material.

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

Demonstrate Dependency Injection, Services, Signals, Bootstrap, Tailwind CSS, and reusable components.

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

Demonstrate HttpClient, HttpParams, HttpHeaders, HTTP Interceptors, RxJS, Custom Pipes, and PrimeNG.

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

Demonstrate Reactive Forms, FormArray, FormGroup, Custom Validators, Async Validators, Signals, and RxJS.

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

Demonstrate Dynamic Reactive Forms, FormArray, Signals, RxJS, NgRx Effects, Angular Material, and PrimeNG.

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

Demonstrate NgRx Store, Actions, Reducers, Effects, Selectors, RxJS, Signals, Reactive Forms, and Bootstrap.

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

Demonstrate Signals, RxJS, Computed Signals, linkedSignal(), Dynamic Forms, PrimeNG, and Performance Optimization.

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

Demonstrate Services, Subjects, BehaviorSubject, Signals, RxJS, AsyncPipe, and Angular Change Detection.

---

## 20. Important End-to-End Business Scenarios

Implement these scenarios using actual backend APIs.

### Scenario 1: Patient Registration

1. Open patient registration.
2. Enter patient information.
3. Perform frontend validation.
4. Use Reactive Forms and appropriate validators.
5. Demonstrate FormGroup and FormControl.
6. Submit the registration request to Patient Service.
7. Handle loading, success, and error responses.
8. Display the registered patient details.
9. Navigate to the patient profile.

### Scenario 2: Doctor Appointment Booking

1. Search for available doctors.
2. Filter doctors by specialization and department.
3. Select a doctor.
4. Retrieve available appointment slots.
5. Select an appointment date and time.
6. Retrieve patient details.
7. Submit appointment booking.
8. Display booking confirmation.
9. Update relevant NgRx or Signal state.
10. Refresh the appointment list.

### Scenario 3: Appointment Availability Management

1. Display doctor schedules.
2. Retrieve appointment availability.
3. Display available and occupied slots.
4. Allow authorized doctors or administrators to manage availability where supported.
5. Prevent duplicate bookings through backend validation.
6. Update the frontend state after availability changes.

### Scenario 4: Lab Test Requests and Reports

1. Search available laboratory tests.
2. Select required tests.
3. Submit lab test requests.
4. Display requested test details.
5. Display test status.
6. Retrieve completed laboratory reports.
7. Download reports where supported.
8. Display patient laboratory history.

### Scenario 5: Prescription Generation

1. Search and select a patient.
2. Retrieve patient information.
3. Enter diagnosis and prescription details.
4. Add multiple medicines dynamically using FormArray.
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
8. Refresh billing information.

---

## 21. Application Pages and Navigation

Create a comprehensive Angular application with the following pages.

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

Use actual backend data wherever available. Do not invent dashboard statistics.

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

## 22. Angular Concepts Distribution

Distribute Angular concepts across different modules.

Do not implement all concepts in one component or feature.

Use the following as an indicative distribution:

| Angular Concept | Suggested Module |
|---|---|
| Angular Fundamentals | Patient Management |
| Components and Lifecycle Hooks | Patient and Doctor |
| Traditional Input/Output | Patient Forms |
| Signal input()/output() | Reusable Components |
| Writable Signals | Patient Management |
| computed() | Doctor Search |
| effect() | Notification Preferences |
| untracked() | Dashboard State |
| linkedSignal() | Appointment Selection |
| resource() | Doctor Availability |
| rxResource() | Medical Records |
| viewChild()/viewChildren() | Patient Forms and Tables |
| contentChild()/contentChildren() | Reusable UI Components |
| model() | Shared Form Controls |
| toSignal() | Notification and Appointment |
| toObservable() | Doctor Search |
| NgRx Store | Patient and Doctor |
| NgRx Effects | Appointment and Billing |
| NgRx Entity | Doctor and Patient Lists |
| NgRx Selectors | Dashboard |
| RxJS Subjects | Notifications |
| BehaviorSubject | Shared Application State |
| switchMap() | Doctor Search |
| mergeMap() | Parallel Data Operations |
| concatMap() | Sequential API Operations |
| exhaustMap() | Appointment Booking |
| debounceTime() | Search |
| forkJoin() | Dashboard |
| combineLatest() | Appointment Filters |
| takeUntilDestroyed() | Component Cleanup |
| Angular DI | API and Shared Services |
| Functional Guards | Authentication |
| Route Resolvers | Patient and Doctor Details |
| Lazy Loading | All Feature Modules |
| Reactive Forms | Registration and Booking |
| Template-Driven Forms | Simple Contact Forms |
| FormArray | Prescription Medicines |
| Custom Directives | Permission Handling |
| Custom Pipes | Appointment and Billing |
| OnPush | Large Data Lists |
| @defer | Medical Records |
| Angular Material | Patient and Doctor |
| Tailwind CSS | Dashboard |
| PrimeNG | Laboratory and Pharmacy |
| Bootstrap | Hospital and Billing |

Every requested concept must be implemented meaningfully and documented with its exact file location.

---

## 23. Frontend Architecture and Folder Structure

Create a feature-based Angular architecture.

Use a structure similar to the following and extend it where necessary.

```text
HospitalManagement/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   │
│   │   ├── core/
│   │   │   ├── auth/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── configuration/
│   │   │
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── directives/
│   │   │   ├── pipes/
│   │   │   ├── validators/
│   │   │   └── utilities/
│   │   │
│   │   ├── features/
│   │   │   ├── authentication/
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
│   │   ├── layouts/
│   │   │   ├── main-layout/
│   │   │   ├── auth-layout/
│   │   │   └── admin-layout/
│   │   │
│   │   ├── state/
│   │   │   ├── actions/
│   │   │   ├── reducers/
│   │   │   ├── effects/
│   │   │   ├── selectors/
│   │   │   ├── entities/
│   │   │   └── feature-stores/
│   │   │
│   │   └── app.routes.ts
│   │
│   ├── environments/
│   │
│   ├── styles/
│   │
│   ├── assets/
│   │
│   ├── index.html
│   └── main.ts
│
├── .env.example
├── .gitignore
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

Each feature should have its own components, services, models, routes, state management, and forms where appropriate.

Use standalone components for the main application.

For NgModule-based concepts, create an isolated example feature if necessary.

---

## 24. API Integration Architecture

Create centralized API integration architecture.

Requirements:

1. Maintain separate API services for each microservice.
2. Configure API base URLs through environment configuration.
3. Use HttpClient.
4. Configure functional HTTP interceptors.
5. Demonstrate class-based interceptors in an isolated example.
6. Implement centralized API error handling.
7. Implement authentication token handling according to the backend.
8. Implement consistent loading, success, error, and empty states.
9. Support request cancellation.
10. Use RxJS appropriately.
11. Use typed request and response models.
12. Avoid duplicate API logic in components.
13. Implement reusable API error handling.
14. Handle network errors and HTTP status codes.
15. Ensure API request and response models match the existing Node.js backend.

---

## 25. Environment Configuration

Create appropriate environment configuration files.

Example:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:30080'
};
```

If the backend exposes individual microservice ports, configure the actual URLs separately.

Do not assume every service uses port `30080`.

Verify the existing backend configuration before defining final API URLs.

Do not store secrets or credentials in frontend environment files.

---

## 26. UI/UX Requirements

Create a professional healthcare management interface.

Include:

- Responsive sidebar navigation
- Header and top navigation
- User profile menu
- Breadcrumbs
- Dashboard cards
- Data tables
- Search
- Filtering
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
- File uploads
- Patient profile cards
- Doctor profile cards
- Medical record detail views
- Responsive layouts

Use suitable healthcare-related icons and visual elements.

Ensure the UI is consistent, professional, responsive, and easy to navigate.

Do not present mock patient information, medical records, appointments, billing details, or reports as real backend data.

If mock data is necessary during development, isolate it and clearly identify the mock-data mode.

---

## 27. Implementation Guidelines

1. Use the latest stable Angular version compatible with all selected dependencies.
2. Use Angular CLI for project creation and management.
3. Use standalone components and modern Angular APIs as the primary architecture.
4. Use Signals extensively where appropriate.
5. Use RxJS for asynchronous streams and event composition.
6. Use NgRx for complex application-level state management.
7. Demonstrate the difference between Signals and NgRx.
8. Implement both Template-Driven and Reactive Forms.
9. Use typed Reactive Forms.
10. Create reusable components, directives, pipes, and services.
11. Maintain separation of concerns.
12. Avoid unnecessary service dependencies.
13. Avoid unnecessary subscriptions.
14. Use takeUntilDestroyed() where appropriate.
15. Use lazy loading for feature areas.
16. Implement proper authentication and authorization.
17. Use actual backend APIs.
18. Do not hardcode backend response data.
19. Do not access MySQL directly from Angular.
20. Do not create another backend.
21. Avoid deprecated Angular APIs.
22. Avoid unnecessary dependencies.
23. Use proper TypeScript typing.
24. Ensure all navigation links and buttons perform their intended functionality.
25. Do not leave major features as TODOs or non-functional placeholders.

---

## 28. Documentation Requirements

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

### 2. ANGULAR_ARCHITECTURE.md

Include:

- Overall Angular Architecture
- Folder Structure
- Standalone Component Architecture
- NgModule Usage
- Feature-Based Architecture
- Component Architecture
- Routing Architecture
- Dependency Injection Architecture
- Services Architecture
- State Management Architecture
- API Integration Architecture
- Authentication Architecture
- Styling Architecture
- Data Flow

### 3. ANGULAR_CONCEPTS_IMPLEMENTATION.md

This document is particularly important.

Document every Angular concept implemented.

For each concept, mention:

- Concept Name
- What it does
- Why it is used
- Module where it is implemented
- Exact file path
- Component, service, directive, pipe, guard, or store name
- How it works in the application
- Relevant methods or APIs used

Cover:

- Angular Fundamentals
- Components and Lifecycle Hooks
- Signals
- Routing and Navigation
- NgRx
- RxJS
- Dependency Injection
- Services
- HttpClient
- Interceptors
- Forms and Validation
- Directives
- Pipes
- Performance Optimization
- Authentication and Authorization
- TypeScript
- Angular UI Libraries

Do not simply list concept names. Explain the actual implementation and its location.

### 4. SIGNALS_IMPLEMENTATION.md

Document all implemented Signal concepts separately.

Include:

- signal()
- computed()
- effect()
- untracked()
- input()
- output()
- model()
- viewChild()
- viewChildren()
- contentChild()
- contentChildren()
- linkedSignal()
- resource()
- rxResource()
- Writable Signals
- Readonly Signals
- Signal Equality
- Signal Dependencies
- Effect Cleanup
- Signal-Based State Management
- Signal-Based Forms
- toSignal()
- toObservable()
- Signal and RxJS Interoperability

For each concept, include its actual file location and implementation scenario.

### 5. NGRX_IMPLEMENTATION.md

Document:

- Store
- Actions
- Reducers
- Selectors
- Effects
- Entity
- Component Store
- Signal Store
- Router Store
- Feature State
- State Flow
- API Integration
- State Update Scenarios

Include actual file paths and examples from the implementation.

### 6. RXJS_IMPLEMENTATION.md

Document:

- Observable
- Subject
- BehaviorSubject
- ReplaySubject
- AsyncSubject
- Creation Operators
- Transformation Operators
- Filtering Operators
- Utility Operators
- Error Handling
- Subscription Management
- RxJS and Signals Interoperability

For every operator, mention the exact file where it is implemented and its practical use case.

### 7. API_INTEGRATION_DOCUMENTATION.md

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
- API Mapping to Angular Modules
- Unavailable or Missing APIs
- API Integration Status

### 8. BUSINESS_FLOWS.md

Explain the complete implementation flow for:

- Patient Registration
- Doctor Appointment Booking
- Appointment Availability Management
- Lab Test Requests and Reports
- Prescription Generation
- Billing and Payments

Mention the involved Angular components, services, APIs, Signals, RxJS, NgRx, and routing.

### 9. IMPLEMENTATION_CHANGELOG.md

Maintain a detailed record of:

- Features implemented
- Angular concepts implemented
- Components created
- Services created
- Directives created
- Pipes created
- Guards and interceptors created
- Signals implemented
- NgRx implementation
- RxJS operators implemented
- API integrations completed
- Files created or modified
- Configuration changes
- Limitations and pending functionality

Keep the documentation updated throughout implementation.

---

## 29. Final Verification

Before considering implementation complete, verify:

1. Angular application starts successfully.
2. Angular CLI development server works.
3. Production build completes successfully.
4. All configured routes work.
5. Navigation between modules works.
6. Lazy-loaded routes work.
7. Authentication flows work wherever backend support exists.
8. Protected routes enforce authorization rules.
9. API integrations use the existing Node.js endpoints.
10. Patient registration works.
11. Doctor appointment booking works.
12. Appointment availability is retrieved correctly.
13. Lab test requests and report retrieval work.
14. Prescription generation works.
15. Billing and payment flows work wherever backend APIs support them.
16. Signals work correctly.
17. NgRx Store, Actions, Reducers, Selectors, and Effects work correctly.
18. RxJS subscriptions are appropriately managed.
19. Reactive Forms and Template-Driven Forms work correctly.
20. Custom Directives and Pipes work correctly.
21. Loading, error, and empty states are handled.
22. No major buttons or navigation links are non-functional.
23. No unintended mock data is presented as actual backend data.
24. All documentation files are updated.

Do not create or execute automated test suites as part of this project.

---

## 30. Execution Sequence for Claude Code

Work directly within:

`Documents/PROJECTS_TECKSTACK/Angular_Projects/HospitalManagement`

Follow this implementation sequence.

### Phase 1 – Existing Backend Discovery

Inspect the existing Node.js Hospital Management project.

Identify all microservices, APIs, MySQL databases, ports, authentication mechanisms, and API contracts.

Verify whether port `30080` is operational.

### Phase 2 – Angular Project Setup

Create the Angular application using Angular CLI.

Configure TypeScript, standalone components, Angular Router, environment configuration, and required dependencies.

### Phase 3 – Core Architecture

Implement:

- Application bootstrap
- Application configuration
- Core module structure
- Shared components
- Routing
- Dependency Injection
- Services
- HTTP Client
- Interceptors
- Authentication architecture

### Phase 4 – Angular Signals

Implement all requested Signal concepts and practical use cases.

Prioritize modern Angular Signals and demonstrate Signal-based component communication, state management, forms, and RxJS interoperability.

### Phase 5 – RxJS and NgRx

Implement RxJS operators throughout the application.

Configure NgRx Store, Actions, Reducers, Selectors, Effects, Entity, Router Store, Component Store, and Signal Store where appropriate.

### Phase 6 – Feature Implementation

Implement all ten microservice-related frontend modules.

### Phase 7 – Business Scenario Implementation

Implement the six major healthcare scenarios using actual backend APIs.

### Phase 8 – Advanced Angular Concepts

Complete advanced routing, guards, resolvers, custom directives, custom pipes, dynamic forms, DI patterns, and performance optimization.

### Phase 9 – UI/UX Completion

Complete Angular Material, Tailwind CSS, PrimeNG, Bootstrap, responsive layouts, forms, tables, dialogs, and navigation.

### Phase 10 – Documentation

Create and maintain all nine Markdown documents with actual implementation details and file locations.

### Phase 11 – Final Verification

Start the Angular application, verify the production build, verify API integrations, and document any unsupported backend functionality.

---

## 31. Final Instructions

- Do not stop after creating the Angular project structure.
- Do not provide only sample components or boilerplate.
- Implement actual working frontend functionality.
- Do not skip any major requested Angular concept.
- Use existing Node.js backend APIs wherever available.
- Do not modify the existing backend.
- Do not create duplicate backend functionality.
- Do not introduce unrelated infrastructure or testing tools.
- Prefer modern Angular Signals and standalone APIs.
- Demonstrate traditional Angular approaches where specifically requested.
- Implement RxJS and NgRx through practical business scenarios.
- Maintain documentation throughout development.
- Do not pretend unsupported backend capabilities are implemented.
- Ensure the final application is runnable locally.

The final deliverable must be a fully functional, modular, TypeScript-based Hospital / Healthcare Management Angular application that demonstrates the Angular ecosystem from fundamentals to advanced concepts through practical, real-world healthcare business functionality.
