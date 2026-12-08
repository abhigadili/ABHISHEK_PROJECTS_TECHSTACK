# Claude Code Prompt: Train Ticket Booking Application – Angular Frontend with Existing Express.js Backend

## 1. Project Overview

Create a complete, production-style **Train Ticket Booking application using Angular** for the frontend and integrate it with an already existing Express.js backend.

The backend has already been generated and implemented. I will provide the existing backend folder inside this new project. Your responsibility is to inspect the backend, understand its implementation, and generate **only the Angular frontend**.

### Project details

- **Solution path:** `Documents/PROJECTS_TECKSTACK/FSE_Projects/`
- **Project name:** `TrainTicketBooking_ANE`
- **Complete project path:** `Documents/PROJECTS_TECKSTACK/FSE_Projects/TrainTicketBooking_ANE`
- **Frontend technology:** Angular, TypeScript, HTML, CSS/SCSS
- **Backend technology:** Existing Node.js, Express.js, TypeScript backend
- **Database:** Existing MySQL database
- **ORM:** Existing Prisma ORM
- **Communication:** REST APIs over HTTP/HTTPS

The expected project structure is:

```text
TrainTicketBooking_ANE/
│
├── backend/                         # Existing backend - DO NOT MODIFY
│   ├── src/
│   ├── prisma/
│   ├── package.json
│   └── ...
│
├── frontend/                        # Generate the Angular application here
│   ├── src/
│   ├── angular.json
│   ├── package.json
│   ├── tsconfig.json
│   └── ...
│
└── ...
```

If the existing backend folder is provided under a different folder name, identify it and use the actual location. Do not create another backend folder or duplicate the existing backend.

---

## 2. Strict Requirements and Restrictions

1. The existing Express.js backend is already implemented. Do not recreate it.
2. Do not modify, delete, rename, refactor, or overwrite any existing backend files.
3. Do not create another Express.js, Node.js, or API backend project.
4. Generate the Angular application exclusively inside the `frontend/` folder.
5. Inspect the existing backend before implementing frontend API integrations.
6. Use the actual backend REST API endpoints, request structures, response structures, authentication implementation, authorization rules, and business logic.
7. Do not assume or invent API endpoints, DTOs, request properties, response properties, roles, or authentication mechanisms.
8. Do not connect Angular directly to MySQL.
9. Do not introduce another ORM or database.
10. Do not duplicate backend business logic in Angular. Angular should handle presentation, client-side validation, state, navigation, and API integration.
11. Do not introduce mock APIs or hardcoded production data as substitutes for existing backend APIs.
12. Do not implement fake payment processing. Integrate with the existing payment implementation and its supported payment provider or payment flow.
13. Do not generate test cases, unit tests, integration tests, or E2E tests.
14. Do not generate separate documentation files or project documentation.
15. Do not implement Kubernetes, Docker orchestration, monitoring, Prometheus, Grafana, or other infrastructure unrelated to this frontend requirement.
16. Do not unnecessarily introduce additional backend services or technologies.
17. Use the latest stable Angular version and compatible stable versions of its dependencies at implementation time.
18. Use Angular standalone components and the modern Angular application architecture wherever supported.
19. Keep the existing backend fully functional and independently runnable.

---

## 3. First Phase: Inspect and Understand the Existing Backend

Before creating Angular components or API services, inspect the complete existing backend implementation.

Understand the following:

### Backend architecture

- Express.js application entry point.
- Server startup configuration and port.
- Express application configuration.
- API route registration.
- Controllers.
- Services.
- Repository/data-access layer, if present.
- Middleware.
- Authentication and authorization middleware.
- Request validation.
- Error handling.
- Prisma schema and database models.
- Existing database relationships.
- Environment variables.
- API response conventions.
- API versioning and route prefixes, if present.

### Identify all existing API endpoints

Inspect the backend and identify the actual endpoints for:

- User registration.
- User login.
- User logout.
- Password reset.
- Password change.
- User profile.
- Train search.
- Station search.
- Train details.
- Route details.
- Train schedules.
- Coach details.
- Seat availability.
- Passenger management.
- Ticket booking.
- Booking history.
- PNR status.
- Booking details.
- Ticket cancellation.
- Refund status.
- Payment initiation.
- Payment verification.
- Payment history.
- Notifications.
- Administrative operations.

The above list represents the required business areas. Some endpoints may be combined or implemented differently in the existing backend. Follow the actual implementation.

### Understand authentication and authorization

Determine:

- Whether authentication uses JWT or another mechanism.
- Whether access tokens and refresh tokens are implemented.
- Whether tokens are returned in response bodies or stored through cookies.
- Whether refresh-token rotation is implemented.
- Whether logout invalidates tokens.
- How authenticated API requests are handled.
- Which user roles are supported.
- How role-based authorization is enforced.
- Which endpoints require authentication.
- Which endpoints are accessible publicly.
- How token expiration and refresh failures are handled.

Do not introduce a different authentication architecture just because Angular supports another approach.

### Understand API contracts

For every API that the frontend needs:

- Identify the HTTP method.
- Identify the complete endpoint URL.
- Identify required headers.
- Identify query parameters.
- Identify path parameters.
- Identify request body properties.
- Identify response properties.
- Identify HTTP status codes.
- Identify validation and error responses.
- Identify pagination and filtering conventions.

Use these actual contracts to create Angular interfaces, models, services, and components.

---

## 4. Angular Project Setup and Architecture

Create the Angular application inside:

`TrainTicketBooking_ANE/frontend/`

Use the Angular CLI and a modern standalone application structure.

Use:

- Angular.
- TypeScript.
- Angular CLI.
- HTML.
- SCSS or CSS.
- Angular Router.
- Angular HttpClient.
- RxJS.
- Angular Signals.
- Angular Forms.
- Angular Material or another suitable Angular UI library.

Use strict TypeScript configuration and maintain a clean separation between features, shared components, services, models, and application configuration.

Suggested folder structure:

```text
frontend/
│
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── core.config.ts
│   │   │
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── directives/
│   │   │   ├── pipes/
│   │   │   ├── validators/
│   │   │   └── shared.module.ts
│   │   │
│   │   ├── layout/
│   │   │   ├── main-layout/
│   │   │   ├── auth-layout/
│   │   │   ├── passenger-layout/
│   │   │   └── admin-layout/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── trains/
│   │   │   ├── stations/
│   │   │   ├── schedules/
│   │   │   ├── seats/
│   │   │   ├── passengers/
│   │   │   ├── bookings/
│   │   │   ├── payments/
│   │   │   ├── refunds/
│   │   │   ├── profile/
│   │   │   ├── notifications/
│   │   │   └── admin/
│   │   │
│   │   ├── store/
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   └── app.component.ts
│   │
│   ├── assets/
│   ├── environments/
│   ├── styles/
│   └── index.html
│
├── angular.json
├── package.json
├── tsconfig.json
└── ...
```

This is a suggested structure. Adapt it to the Angular version and actual implementation requirements. Do not introduce unnecessary NgModules when standalone components are more appropriate.

---

# 5. Angular Core Concepts and Features

Implement the application using the following Angular concepts. Do not merely install dependencies or create empty examples. Apply these concepts meaningfully throughout the actual application.

## 5.1 Angular Fundamentals

Implement and use:

- Angular application architecture.
- Standalone components.
- Component metadata.
- Component selectors.
- Component templates.
- Component styles.
- Data binding.
- Interpolation.
- Property binding.
- Event binding.
- Two-way binding.
- Template reference variables.
- Component communication.
- Input and Output APIs.
- Modern signal-based inputs and outputs where appropriate.
- Content projection.
- View encapsulation.
- Lifecycle hooks.
- Dependency injection.
- Hierarchical injectors.
- Providers.
- Services.
- InjectionToken.
- Environment providers.
- Lazy-loaded features.

Use lifecycle hooks appropriately instead of placing all initialization logic inside constructors.

## 5.2 Modern Angular Template Features

Use the modern Angular template control-flow syntax:

- `@if`
- `@else`
- `@for`
- `@switch`
- `@case`
- `@default`
- `@empty`
- `@defer`
- `@placeholder`
- `@loading`
- `@error`

Also understand and use:

- Template expressions.
- Template reference variables.
- Built-in template directives.
- Conditional rendering.
- List rendering.
- Track expressions.
- Dynamic classes.
- Dynamic styles.
- Event handling.

Use the modern syntax where supported rather than relying exclusively on older structural directives.

## 5.3 Angular Directives

Implement and use:

**Structural directives and modern alternatives**

- `*ngIf` where appropriate for compatibility.
- `*ngFor` where appropriate for compatibility.
- `*ngSwitch` where appropriate for compatibility.
- Modern `@if`, `@for`, and `@switch`.

**Attribute directives**

- `ngClass`.
- `ngStyle`.
- `ngModel`.
- Custom attribute directives.

**Custom directives**

Create reusable directives when there is a real use case, such as:

- Permission-based visibility.
- Restricting input values.
- Reusable focus behavior.
- Custom input behavior.

## 5.4 Angular Pipes

Implement built-in pipes where appropriate:

- DatePipe.
- CurrencyPipe.
- DecimalPipe.
- PercentPipe.
- UpperCasePipe.
- LowerCasePipe.
- TitleCasePipe.
- JsonPipe.
- KeyValuePipe.
- SlicePipe.
- AsyncPipe.

Create custom pipes where useful, such as:

- PNR display formatting.
- Booking status formatting.
- Train duration formatting.
- Station display formatting.

Use pure and impure pipes appropriately. Do not use pipes to perform API calls or heavy business logic.

## 5.5 Angular Dependency Injection

Implement:

- Root-level services.
- Component-level providers where needed.
- Hierarchical dependency injection.
- InjectionToken.
- `inject()` function.
- Provider configuration.
- Multi-providers where appropriate.
- Environment providers.
- Service composition.

Create reusable services for API communication, authentication, booking, train search, and other business areas.

## 5.6 Angular Signals

Use modern Angular Signals for suitable local and application state.

Implement:

- `signal()`.
- `computed()`.
- `effect()`.
- `input()`.
- `output()`.
- `model()`.
- `linkedSignal()` where appropriate.
- Signal-based component state.
- Signal-based derived state.
- Signal-based component communication.
- Interoperability between Signals and RxJS.

Use Signals for suitable synchronous UI state such as:

- Selected passengers.
- Selected train.
- Selected coach.
- Selected seats.
- Search filters.
- UI preferences.
- Booking form state.

Do not replace RxJS for every asynchronous operation. Use the appropriate approach for each requirement.

## 5.7 RxJS

Use RxJS extensively for asynchronous programming and API integration.

Implement and understand:

- Observable.
- Observer.
- Subscription.
- Subject.
- BehaviorSubject.
- ReplaySubject.
- AsyncSubject.
- Operators.
- Pipe.
- map.
- filter.
- tap.
- switchMap.
- mergeMap.
- concatMap.
- exhaustMap.
- debounceTime.
- distinctUntilChanged.
- combineLatest.
- forkJoin.
- merge.
- concat.
- zip.
- catchError.
- retry.
- retryWhen where appropriate.
- finalize.
- take.
- takeUntil.
- takeUntilDestroyed.
- shareReplay.
- startWith.
- of.
- from.
- throwError.
- timer.
- interval.
- firstValueFrom.
- lastValueFrom.

Apply them to actual application scenarios:

- Debounced train and station search.
- API request cancellation when search criteria change.
- Loading indicators.
- Combining multiple API responses.
- Handling concurrent requests.
- Sequential dependent API calls.
- Error handling.
- Preventing duplicate submissions.
- Managing component subscriptions.
- Avoiding memory leaks.

Use `takeUntilDestroyed()` or equivalent lifecycle-safe subscription management wherever appropriate.

---

# 6. Angular Routing

Implement Angular Router with a complete routing structure.

Include:

- Root routes.
- Child routes.
- Nested routes.
- Lazy-loaded standalone components.
- Lazy-loaded route configurations.
- Route parameters.
- Query parameters.
- Optional parameters where supported.
- Dynamic routes.
- Wildcard routes.
- Redirect routes.
- Route titles.
- Route data.
- Named outlets where useful.
- Route-level providers.
- Route resolvers.
- Route reuse where justified.
- Programmatic navigation.
- Relative navigation.
- Navigation extras.
- Query parameter handling.
- Navigation state.
- Router events.
- Scroll restoration.
- Route-level loading and error handling.

Use route-level lazy loading for major feature areas such as admin, bookings, trains, and authentication.

### Route guards

Implement appropriate functional route guards:

- Authentication guard.
- Authorization guard.
- Role-based guard.
- Guest-only guard.
- Unsaved-changes guard.
- Permission guard where necessary.

Use the actual roles and authorization rules discovered in the backend.

Remember that Angular guards are for frontend navigation and user experience. The backend must remain responsible for enforcing access control.

### Route resolvers

Use resolvers where appropriate for data that should be available before a route is activated, such as:

- Booking details.
- Train details.
- User profile.
- Administrative detail pages.

Do not unnecessarily use resolvers for every API request.

---

# 7. Angular Forms and Validation

Implement both major Angular form approaches.

## 7.1 Template-driven Forms

Use template-driven forms for suitable simple forms.

Implement:

- FormsModule.
- `ngForm`.
- `ngModel`.
- `ngModelGroup`.
- Template reference variables.
- Required validation.
- Email validation.
- Minlength.
- Maxlength.
- Pattern validation.
- Custom validation.
- Form submission.
- Validation messages.
- Form state and status.

## 7.2 Reactive Forms

Use Reactive Forms for complex application forms.

Implement:

- ReactiveFormsModule.
- FormControl.
- FormGroup.
- FormArray.
- FormBuilder.
- NonNullableFormBuilder.
- FormRecord where appropriate.
- Validators.
- AsyncValidators.
- Custom validators.
- Cross-field validation.
- Conditional validation.
- Dynamic form controls.
- Dynamic FormArray controls.
- Nested FormGroups.
- FormControl state.
- FormGroup state.
- FormArray operations.
- Enable and disable controls.
- PatchValue.
- SetValue.
- Reset.
- ValueChanges.
- StatusChanges.
- Typed reactive forms.

Apply Reactive Forms to:

- Registration.
- Login.
- Password reset.
- Password change.
- Train search.
- Passenger information.
- Booking.
- Payment-related input where applicable.
- Profile management.
- Administrative forms.

### Form validation scenarios

Implement:

- Required fields.
- Email format.
- Password complexity.
- Confirm password matching.
- Phone number validation.
- Date validation.
- Passenger age validation.
- Dynamic passenger count.
- Conditional form fields.
- Cross-field validation.
- Server-side validation errors displayed against the relevant fields.

Do not rely exclusively on frontend validation. The backend remains responsible for validating requests.

---

# 8. HTTP Client and API Integration

Use Angular HttpClient for all backend communication.

Implement:

- HttpClient.
- `provideHttpClient()`.
- HttpClient service abstraction.
- GET requests.
- POST requests.
- PUT requests.
- PATCH requests.
- DELETE requests.
- Typed API responses.
- Request parameters.
- Request headers.
- HTTP context.
- Error handling.
- HTTP status handling.
- Request cancellation where appropriate.
- File upload and download if supported by backend APIs.
- API response transformation only when required.

Create a centralized API integration architecture.

Suggested services:

```text
core/
├── services/
│   ├── api-client.service.ts
│   ├── auth.service.ts
│   ├── train.service.ts
│   ├── station.service.ts
│   ├── schedule.service.ts
│   ├── seat.service.ts
│   ├── passenger.service.ts
│   ├── booking.service.ts
│   ├── payment.service.ts
│   ├── refund.service.ts
│   ├── notification.service.ts
│   └── user.service.ts
```

Adapt the services to the actual backend API structure.

Do not place all API calls directly inside components.

### API integration requirements

- Use environment-based API base URLs.
- Keep API URLs centralized.
- Use TypeScript interfaces for request and response contracts.
- Handle loading states.
- Handle empty states.
- Handle API errors.
- Handle validation errors.
- Handle unauthorized responses.
- Handle forbidden responses.
- Handle server errors.
- Handle network failures.
- Prevent duplicate submissions.
- Avoid unnecessary API calls.
- Use pagination and filtering supported by the backend.

Use actual API endpoint definitions and contracts discovered during backend inspection.

---

# 9. HTTP Interceptors

Implement functional HTTP interceptors where appropriate.

Include:

- Authentication interceptor.
- Authorization header handling.
- Refresh-token handling if supported by the backend.
- Global error interceptor.
- Request/response logging only when appropriate for development.
- API request correlation headers only if supported or required.
- Loading indicator interceptor where useful.

### Authentication interceptor requirements

- Attach the correct authentication credentials according to the backend implementation.
- Handle token expiration.
- Handle refresh-token requests only if the backend supports them.
- Prevent multiple concurrent refresh requests from creating duplicate refresh operations.
- Handle refresh-token rotation if implemented.
- Retry eligible failed requests after successful refresh.
- Clear authentication state when refresh fails.
- Avoid infinite interceptor loops.
- Do not attach authentication credentials to public endpoints unnecessarily.

If the backend uses secure HttpOnly cookies, use the appropriate credential configuration and do not attempt to read those cookies from Angular JavaScript.

If the backend uses bearer tokens, follow its existing token response and storage contract. Do not invent a different token mechanism.

---

# 10. State Management

Implement appropriate state management based on application complexity.

Use and demonstrate:

### Angular Signals

- Local component state.
- Shared service state.
- Computed state.
- Signal-based derived state.
- Signal/RxJS interoperability.

### RxJS-based state

- BehaviorSubject.
- Observable state services.
- Shared asynchronous state.

### NgRx

Where appropriate, implement NgRx Store and its related features:

- Store.
- Actions.
- Reducers.
- Selectors.
- Effects.
- Entity.
- Feature state.
- Store DevTools for development.

Use NgRx for complex application-wide state where it provides genuine value. Do not introduce it merely to store every form field or component property.

### Other state management options

Evaluate lightweight alternatives such as:

- NgRx ComponentStore.
- NgRx SignalStore.

Choose a suitable strategy rather than implementing multiple competing global state systems unnecessarily.

Suggested state areas:

- Authentication.
- Current user.
- User role and permissions.
- Train search results.
- Selected train.
- Selected journey.
- Passenger information.
- Booking state.
- Seat selection.
- Payment status.
- Notifications.

Do not treat frontend state as authoritative for seat availability, payment status, or booking confirmation. Always verify these through backend APIs.

---

# 11. UI Frameworks and Styling

Create a professional, responsive railway booking application.

Use suitable Angular-compatible UI technologies:

- Angular Material.
- Angular CDK.
- Tailwind CSS if compatible with the selected Angular version.
- Bootstrap or another CSS framework only if useful.
- SCSS.
- CSS Flexbox.
- CSS Grid.
- Responsive layouts.
- Reusable UI components.

Use Angular Material components where appropriate:

- Toolbar.
- Sidenav.
- Menu.
- Button.
- Icon.
- Card.
- Table.
- Dialog.
- Snackbar.
- Form field.
- Input.
- Select.
- Autocomplete.
- Datepicker.
- Checkbox.
- Radio button.
- Slide toggle.
- Progress spinner.
- Progress bar.
- Tabs.
- Expansion panel.
- Paginator.
- Sort.
- Stepper.
- Tooltip.
- Badge.
- Bottom sheet.

Use Angular CDK features where useful:

- Overlay.
- Dialog.
- Accessibility utilities.
- Drag and drop where appropriate.
- Scrolling.
- Portal.
- Layout utilities.

Do not build the application as a collection of unrelated screens. Maintain a consistent design system with reusable components, typography, spacing, colors, buttons, forms, tables, and notifications.

The application must be responsive across desktop, tablet, and mobile screen sizes.

---

# 12. Authentication and Authorization Screens

Implement the authentication experience using the actual backend APIs.

Required screens:

1. Registration.
2. Login.
3. Forgot password.
4. Reset password.
5. Change password.
6. Logout handling.
7. User profile.

Implement:

- Registration form.
- Login form.
- Password visibility toggle.
- Confirm password.
- Field-level validation.
- Server validation errors.
- Authentication state.
- Session handling.
- Token expiration handling.
- Protected routes.
- Role-based navigation.
- Logout behavior.
- Appropriate redirect behavior after login.

Use the backend's actual authentication implementation. Do not assume that every listed feature has a corresponding endpoint; inspect the backend and integrate only what it supports.

---

# 13. Train Ticket Booking Business Modules

Implement the following business modules using the existing backend APIs.

## 13.1 Train Search

Create a complete train search interface.

Features:

- Source station.
- Destination station.
- Journey date.
- Passenger count.
- Coach/class selection where supported.
- Search button.
- Station autocomplete.
- Date validation.
- Source and destination validation.
- Swap source and destination.
- Search results.
- Empty search results.
- Loading states.
- Error states.
- Search filters.
- Sorting.

Use RxJS debounce operators for autocomplete and search suggestions.

## 13.2 Station Management

Implement:

- Station search.
- Station autocomplete.
- Station details.
- Station listing.
- Station information.
- Administrative station management if supported.

## 13.3 Train Management and Details

Implement:

- Train listing.
- Train search results.
- Train details.
- Train number.
- Train name.
- Source and destination.
- Route information.
- Intermediate stations.
- Departure and arrival times.
- Travel duration.
- Available classes.
- Fare information.
- Train schedules.

Use the actual properties returned by the backend.

## 13.4 Schedule Management

Implement:

- Schedule listing.
- Schedule details.
- Journey date.
- Arrival and departure information.
- Running days.
- Schedule filters.
- Administrative schedule management if supported.

## 13.5 Coach and Seat Availability

Implement:

- Coach selection.
- Class selection.
- Seat availability.
- Seat layout.
- Seat selection.
- Seat status.
- Fare details.
- Available seat count.

### Important seat-booking requirement

The application must correctly display seat availability based on the backend's actual availability logic.

For example:

- A passenger books a seat from Hyderabad to Vijayawada.
- Another passenger searches for Vijayawada to Chennai.
- The same physical seat may be available for the second journey if the backend's segment-based allocation logic permits it.

Do not implement a simplistic rule that marks a seat unavailable for the entire train journey just because it has been booked for a different journey segment.

The backend must remain the authority for seat allocation and availability. Recheck availability before booking confirmation.

## 13.6 Passenger Management

Implement:

- Add passenger.
- Edit passenger.
- Remove passenger.
- Passenger list.
- Passenger details.
- Passenger name.
- Age.
- Gender.
- Other passenger details supported by the backend.
- Dynamic passenger forms using FormArray.
- Passenger validation.

## 13.7 Booking Management

Implement:

- Booking summary.
- Passenger details.
- Selected train.
- Journey information.
- Coach/class.
- Seat information.
- Fare breakdown.
- Booking confirmation.
- Booking history.
- Booking details.
- PNR generation and display.
- PNR status.
- Booking status.

Ensure that the booking process follows the backend's actual workflow and API sequence.

Prevent duplicate submissions and show meaningful booking progress and failure messages.

## 13.8 Payment Management

Implement payment integration using the existing backend.

Features:

- Payment initiation.
- Payment method selection if supported.
- Payment processing status.
- Payment verification.
- Payment success.
- Payment failure.
- Payment cancellation.
- Payment history.
- Transaction details.

Do not store sensitive payment information in browser storage or application logs.

Do not create a fake payment gateway or payment success response.

## 13.9 Ticket Cancellation

Implement:

- Booking history.
- Booking selection.
- Cancellation eligibility.
- Cancellation request.
- Cancellation confirmation.
- Cancellation status.
- Refund information.
- Cancellation history.

Use the cancellation rules and eligibility information provided by the backend.

## 13.10 Refund Management

Implement:

- Refund status.
- Refund amount.
- Refund transaction details.
- Refund history.
- Refund processing status.

Do not calculate or assume refund eligibility or amounts independently if the backend already determines them.

## 13.11 Notifications

Implement:

- Notification listing.
- Notification details.
- Read/unread status.
- Mark as read.
- Notification count.
- Notification updates.

Use the existing backend capabilities. Do not add WebSockets or real-time infrastructure unless the backend already supports them.

---

# 14. Passenger Dashboard

Create a passenger dashboard with relevant information.

Include:

- Welcome section.
- User profile summary.
- Upcoming journeys.
- Recent bookings.
- Booking history.
- PNR search.
- Pending payments where applicable.
- Cancellation and refund information.
- Notifications.
- Quick train search.

Use actual backend APIs and avoid hardcoded dashboard data.

---

# 15. Admin Dashboard

Create a separate administrative layout and dashboard.

Implement administrative modules based on the roles and APIs actually supported by the backend.

Potential modules:

- Admin dashboard.
- User management.
- Train management.
- Station management.
- Route management.
- Schedule management.
- Coach management.
- Seat management.
- Booking management.
- Payment management.
- Refund management.
- Notification management.

Include:

- Listing pages.
- Search and filtering.
- Sorting.
- Pagination.
- Add forms.
- Edit forms.
- Delete or deactivate actions where supported.
- Detail pages.
- Confirmation dialogs.
- Server-side validation messages.
- Appropriate role-based access.

Do not expose administrative functionality to passenger users.

Do not invent administrative APIs if they are absent from the backend.

---

# 16. Angular Performance Optimization

Implement suitable Angular performance features.

Include:

- Lazy loading.
- Route-level code splitting.
- Standalone components.
- `ChangeDetectionStrategy.OnPush`.
- Signals.
- Efficient RxJS subscriptions.
- `@defer`.
- Track expressions in `@for`.
- Avoiding unnecessary change detection.
- Avoiding unnecessary component recreation.
- Efficient list rendering.
- Pagination.
- Virtual scrolling where appropriate.
- Dynamic imports.
- Optimized image handling.
- Bundle optimization.
- Production build configuration.

Use `OnPush` where appropriate and ensure components update correctly with Signals and observable data.

---

# 17. Angular Change Detection

Understand and apply:

- Default change detection.
- OnPush change detection.
- ChangeDetectorRef.
- `markForCheck()`.
- `detectChanges()` where justified.
- Signals and change detection.
- AsyncPipe.
- Zone.js-based change detection where applicable.
- Zoneless change detection if supported and stable for the selected Angular version.

Do not introduce manual change detection calls unnecessarily.

---

# 18. Angular SSR, Hydration, and Rendering

Evaluate Angular's supported rendering capabilities and use them where appropriate.

Include:

- Client-side rendering (CSR).
- Server-side rendering (SSR).
- Static site generation/prerendering.
- Hydration.
- Incremental hydration if supported.
- Event replay if supported.
- Deferred loading.
- Lazy loading.
- Rendering configuration.

Use SSR or prerendering where it provides value, such as public train search pages or publicly accessible content.

Do not expose private user information, authentication data, or personalized booking information through static pages or shared server-side caches.

Ensure browser-only APIs are not accessed during server rendering.

If SSR is implemented, make sure the existing Express backend remains the only business API backend. Do not create a second business backend through Angular SSR.

---

# 19. Angular Security

Implement frontend security practices.

Include:

- Authentication and authorization.
- Route guards.
- Role-based UI visibility.
- HTTP interceptors.
- Secure handling of authentication credentials.
- Safe rendering.
- Angular sanitization.
- Avoiding unsafe direct DOM manipulation.
- Avoiding unnecessary use of `DomSanitizer.bypassSecurityTrust...`.
- XSS prevention.
- CSRF considerations based on the backend's cookie/authentication design.
- Secure environment configuration.
- Avoiding exposure of secrets in frontend environment files.
- Proper logout and session cleanup.

Do not treat frontend route guards or hidden UI elements as backend security controls.

---

# 20. Angular Accessibility

Use Angular and appropriate UI library accessibility features.

Implement:

- Semantic HTML.
- Accessible forms.
- Labels.
- Keyboard navigation.
- Focus management.
- Dialog accessibility.
- Accessible validation messages.
- ARIA attributes where required.
- Screen-reader-friendly status messages.
- Appropriate color contrast.

Ensure that booking, passenger, and payment-related interactions are usable through keyboard navigation.

---

# 21. Angular Environment Configuration

Create separate environment configurations where supported by the selected Angular version.

Example configuration:

```text
frontend/
├── src/
│   └── environments/
│       ├── environment.ts
│       └── environment.prod.ts
```

Configure the backend API base URL using the actual port and route prefix discovered during backend inspection.

Example:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:<actual-backend-port>'
};
```

Do not blindly copy the example port. Discover the actual backend configuration.

Requirements:

- Development API configuration.
- Production API configuration.
- No hardcoded backend URLs throughout components.
- No database credentials in Angular.
- No backend secrets in frontend environment files.
- Appropriate CORS configuration must already be supported by the backend; do not modify the backend to solve frontend configuration issues without explicit permission.

---

# 22. Integration and Application Execution

The final project must contain the existing backend and the newly generated Angular frontend.

### Backend

- Continue using the existing backend implementation.
- Do not change its package configuration.
- Do not replace its startup scripts.
- Do not modify its Prisma schema.
- Do not modify its database configuration.
- Do not modify its API routes or controllers.

### Frontend

- Generate Angular code only inside `frontend/`.
- Create the Angular package configuration.
- Configure the Angular development server.
- Configure environment variables.
- Configure API integration.
- Configure application routing.
- Configure the required UI dependencies.
- Ensure the Angular application starts successfully.

### Running the application

The expected development workflow should be:

1. Start the existing MySQL server.
2. Start the existing Express.js backend using its existing startup instructions.
3. Start the Angular frontend from the `frontend/` directory.
4. Access the Angular application through its development URL.
5. Verify that Angular API requests reach the existing backend.

Do not replace or break any existing backend startup scripts or commands.

---

# 23. Implementation Order

Follow this implementation sequence.

**Phase 1 – Backend Inspection**

- Inspect the existing backend.
- Understand its architecture.
- Identify all available endpoints.
- Understand authentication and authorization.
- Understand API request and response contracts.
- Understand database entities and relationships.
- Identify all supported business workflows.

**Phase 2 – Angular Project Setup**

- Create the Angular application inside `frontend/`.
- Configure TypeScript.
- Configure routing.
- Configure application providers.
- Configure styling.
- Install compatible dependencies.

**Phase 3 – Core Architecture**

- Create core services.
- Create shared components.
- Create common models and interfaces.
- Create API integration.
- Configure HttpClient.
- Implement interceptors.
- Implement authentication state.
- Implement route guards.

**Phase 4 – Authentication**

- Registration.
- Login.
- Logout.
- Password reset.
- Password change.
- User profile.
- Authentication and authorization handling.

**Phase 5 – Passenger Features**

- Dashboard.
- Train search.
- Station autocomplete.
- Train details.
- Schedule information.
- Coach selection.
- Seat availability.
- Passenger management.
- Booking.
- PNR.
- Booking history.

**Phase 6 – Payment and Cancellation**

- Payment initiation.
- Payment verification.
- Payment status.
- Booking cancellation.
- Refund status.
- Transaction history.

**Phase 7 – Admin Features**

- Admin dashboard.
- User management.
- Train management.
- Station management.
- Route management.
- Schedule management.
- Coach and seat management.
- Booking management.
- Payment and refund management.
- Notification management.

**Phase 8 – Optimization and Final Integration**

- Lazy loading.
- Performance optimization.
- Responsive design.
- Error handling.
- Accessibility.
- Security.
- Production build.
- Verify the complete frontend-to-backend integration.

---

# 24. Final Acceptance Criteria

The implementation is complete only when the following conditions are met:

1. The existing Express.js backend remains unchanged.
2. The existing MySQL database and Prisma implementation continue to be used through the backend.
3. Only the Angular frontend is generated in the `frontend/` directory.
4. The Angular application uses actual backend API endpoints.
5. Request and response interfaces match the backend contracts.
6. Authentication works with the backend's existing authentication implementation.
7. Role-based navigation uses the roles supported by the backend.
8. All supported passenger features are implemented.
9. All supported administrative features are implemented.
10. Train search, seat selection, booking, PNR, payment, cancellation, and refund workflows follow the backend's actual business logic.
11. Reactive Forms and Template-driven Forms are demonstrated in appropriate real application scenarios.
12. RxJS is used for asynchronous operations and API workflows.
13. Angular Signals are used for suitable application state.
14. Dependency Injection and reusable services are implemented.
15. Angular Router, lazy loading, guards, resolvers, and interceptors are implemented where appropriate.
16. Reusable components, directives, pipes, and validators are implemented.
17. The application is responsive and provides appropriate loading, empty, success, and error states.
18. No frontend feature depends on a direct MySQL connection.
19. No duplicate backend business logic is introduced.
20. Both the existing backend and new Angular frontend can run independently and work together.

**Important final instruction:** Do not stop after generating the Angular project skeleton or basic screens. Implement the complete frontend functionality and connect it to the actual existing Express.js backend. Inspect the backend first, use its real API contracts, and make sure the application works end to end without modifying the backend.
