# Claude Code Prompt: Enterprise HR Portal Using Angular with Java API Integration

## 1. Project Overview

Create a complete, modern, enterprise-level HR Portal frontend application using Angular.

The application must integrate with an existing Java HR Portal backend project.

The frontend must be a standalone Angular application.

Do not use React, Next.js, or any React-based frameworks.

Application name:

`HR_Portal_Angular_With_JavaAPI`

The application must provide a rich, professional, responsive, secure, multilingual, and fully functional HR management experience.

Use the latest stable Angular version compatible with the installed Node.js and npm environment. Prefer standalone components, modern Angular APIs, Signals, and a modular feature-based architecture.

## 2. Project Locations

### Existing Java Backend

`Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API`

### New Angular Frontend

`Documents/PROJECTS_TECKSTACK/Angular_Projects/HR_Portal_Angular_With_JavaAPI`

Before implementing anything:

1. Verify that the backend project exists.
2. Inspect its complete directory structure.
3. Identify all implemented backend modules.
4. Discover every available REST API endpoint.
5. Understand controllers and their mappings.
6. Inspect request and response DTOs.
7. Understand authentication and authorization.
8. Inspect Spring Security configuration.
9. Identify JWT, refresh token, and session handling mechanisms.
10. Identify database entities, relationships, enums, and business rules.
11. Inspect Swagger/OpenAPI specifications if available.
12. Identify backend ports, API base URLs, and configuration.

Do not assume backend implementation details.

The Java backend is the source of truth.

Do not unnecessarily modify the backend project. All frontend implementation must remain inside the Angular project directory.

## 3. Angular Technology Stack

Use the following technologies.

### Core Angular

- Angular
- TypeScript
- Angular CLI
- Angular Router
- Angular Signals
- RxJS
- Angular HttpClient
- Angular standalone components
- Angular lazy loading
- Angular route guards
- Angular interceptors

Use modern Angular coding conventions.

Prefer standalone components instead of unnecessary NgModules.

Use Angular Signals for appropriate local and shared reactive state.

Use RxJS for asynchronous operations, streams, and event-driven functionality.

### UI and Styling Libraries

Use:

- Bootstrap
- Angular Material
- Sass / SCSS
- Tailwind CSS where appropriate
- PrimeNG or another suitable Angular UI component library where needed
- Angular CDK

Use Angular-compatible libraries only.

Do not use React-specific libraries such as shadcn/ui for React, React Bootstrap, or React Material UI.

Establish clear responsibilities:

**Angular Material**
- Dialogs
- Menus
- Form controls
- Date pickers
- Tooltips
- Navigation
- Tables
- Drawers

**PrimeNG or suitable Angular UI library**
- Advanced data tables
- Tree tables
- Calendar components
- Organization chart
- Advanced selection controls

**Bootstrap**
- Layout utilities
- Responsive grid
- Basic UI utilities

**Tailwind CSS**
- Utility styling where appropriate.

**Sass**
- Global styles
- Component themes
- Reusable mixins
- Design tokens
- Custom styling

**Angular CDK**
- Overlay
- Accessibility
- Drag and drop
- Scrolling
- Portal functionality

Avoid conflicting styles and duplicate component implementations.

Do not use multiple UI libraries for the same component unnecessarily.

### State Management

Use both NgRx and Zustand-compatible Angular state management.

Use a suitable Angular-compatible Zustand implementation or a lightweight Signal-based store inspired by Zustand. Do not install or use React Zustand.

Use the following responsibilities:

**NgRx**
- Authentication state
- User permissions
- Complex cross-feature business state
- Global application state where appropriate

Use NgRx Store, Effects, Selectors, and Entity where useful.

**Zustand-style store**
- Sidebar preferences
- UI preferences
- Temporary workflow state
- Lightweight component-shared state

**Angular Signals**
- Local component state
- Derived state
- Computed values
- Simple reactive UI state

Do not duplicate the same state across NgRx, Signals, and the Zustand-style store.

### TanStack Query

Use `@tanstack/angular-query-experimental` or the latest stable Angular-compatible TanStack Query package available for the selected Angular version.

Use it for:

- Server-state management
- API data fetching
- Query caching
- Mutations
- Query invalidation
- Pagination
- Background refetching
- Optimistic updates where appropriate
- API loading and error states

Use Angular HttpClient as the underlying HTTP transport where supported.

Do not use the React version of TanStack Query.

### Forms

Implement both Angular form approaches throughout the application.

**Reactive Forms**

Use Reactive Forms for complex business workflows, including:

- Employee creation and editing
- Leave applications
- Timesheets
- Performance evaluations
- Exit interviews
- Tax declarations
- Registration
- Password changes
- Approval workflows
- Multi-step forms

Use:

- FormGroup
- FormControl
- FormArray
- FormBuilder
- Validators
- Custom validators
- Async validators
- Dynamic forms

**Template-driven Forms**

Use Template-driven Forms for suitable simpler workflows, including:

- Basic profile preferences
- Simple search forms
- Quick filters
- Simple feedback forms
- Basic settings
- Small configuration forms

Use:

- FormsModule
- ngModel
- ngForm
- Template-driven validation

Both form approaches must be implemented in actual functional application features. Do not merely import both modules without using them.

### Rich Text Editor

Use Jodit Editor or another suitable Angular-compatible rich text editor.

Use it for:

- Employee announcements
- Performance review comments
- Exit interview comments
- HR communications
- Feedback
- HR policy descriptions

Ensure safe HTML handling.

### Charts

Use Angular-compatible chart libraries.

Preferred options:

- Apache ECharts with ngx-echarts
- Chart.js with ng2-charts
- Highcharts Angular where licensing permits

Choose suitable libraries based on chart requirements.

Implement interactive and responsive charts.

### Animations

Use:

- Angular Animations where appropriate
- Motion-compatible Angular solutions where suitable
- CSS transitions
- Angular CDK animation utilities

Implement smooth animations for:

- Page transitions
- Sidebar expansion
- Dialogs
- Dropdowns
- Dashboard cards
- Expandable sections
- Loading transitions
- Navigation
- Charts and widgets

Avoid excessive animations.

### Toast Notifications

Use Angular-compatible notification libraries such as:

- ngx-toastr
- Angular Material Snackbar
- PrimeNG Toast

Implement notifications for:

- Successful operations
- API errors
- Login and logout
- Leave applications
- Leave approvals
- Timesheet submissions
- Employee updates
- Password changes
- File uploads
- File downloads
- Form validation failures

Avoid duplicate notifications.

## 4. Application Architecture

Use a feature-based Angular architecture.

Suggested structure:

src/
  app/
    core/
      auth/
      guards/
      interceptors/
      services/
      models/
      config/

    shared/
      components/
      directives/
      pipes/
      validators/
      utilities/

    layout/
      main-layout/
      auth-layout/
      sidebar/
      header/
      footer/

    features/
      authentication/
      dashboard/
      employees/
      organization/
      attendance/
      leaves/
      holidays/
      payroll/
      tax/
      performance/
      customers/
      projects/
      timesheets/
      exit-interviews/
      announcements/
      documents/
      approvals/
      notifications/
      reports/
      administration/

    state/
      ngrx/
      signals/
      zustand-style/

    api/
      clients/
      services/
      queries/
      mutations/
      models/

    i18n/
      locales/
        en/
        te/
        hi/

    app.config.ts
    app.routes.ts
    app.component.ts

  assets/
    images/
    icons/
    fonts/
    translations/

  environments/

  styles/
    abstracts/
    base/
    components/
    themes/
    utilities/

Adapt this structure based on the actual backend modules.

Use lazy-loaded routes and standalone feature components.

Create reusable components, services, directives, pipes, and validators.

Avoid oversized components and duplicated business logic.

## 5. Authentication and Security

Implement a complete authentication system based on the actual backend implementation.

Include:

- Login
- User registration
- Logout
- Forgot password
- Reset password
- Change password
- Email verification
- Account activation
- Access token management
- Refresh token management
- Session handling
- Authentication state persistence
- Protected routes
- Role-based access
- Permission-based navigation
- User profile
- Security settings
- Unauthorized access handling

Do not invent unsupported backend endpoints.

If registration is not supported, provide an appropriate informational or disabled experience rather than implementing fake registration functionality.

If the backend uses JWT:

- Implement token handling.
- Implement HTTP interceptors.
- Implement refresh token handling where supported.
- Handle token expiration.
- Handle concurrent refresh requests.
- Prevent infinite refresh loops.
- Redirect users appropriately when sessions expire.

Prefer secure HttpOnly cookie-based authentication when supported by the backend.

If browser-managed token storage is required, implement the safest compatible approach.

Implement:

- Route guards
- Role guards
- Permission guards
- HTTP interceptors
- CSRF protection where applicable
- Input validation
- XSS prevention
- Secure rich-text rendering
- Sensitive employee data protection

Never consider frontend permissions a replacement for backend authorization.

## 6. Main Application Layout

Create a modern enterprise HR Portal layout.

Include:

- Responsive sidebar
- Top navigation bar
- Main content area
- Breadcrumbs
- Page title
- Global search
- Notification center
- User profile dropdown
- Language selector
- Theme selector
- Help section
- Quick actions
- Responsive mobile navigation

Sidebar requirements:

- Expand and collapse
- Nested menu items
- Active navigation highlighting
- Role-based menu visibility
- Icons
- Tooltips
- Responsive mobile behavior
- Collapsible sections

Create a consistent enterprise design system.

## 7. Dashboard

Create a comprehensive HR Dashboard using actual backend information.

Include KPI cards for:

- Total employees
- Active employees
- Employees on leave
- Present employees
- Absent employees
- Pending leave requests
- Upcoming holidays
- Pending timesheets
- Performance review completion
- Payroll information where authorized

Implement interactive charts:

- Employee distribution by department
- Employee distribution by designation
- Attendance trends
- Monthly leave utilization
- Employee joining trends
- Employee attrition trends
- Department-wise employee distribution
- Project allocation
- Timesheet utilization
- Performance review completion

Use ECharts or Chart.js.

Include:

- Date filters
- Department filters
- Interactive legends
- Tooltips
- Loading skeletons
- Empty states
- Error states
- Responsive chart layouts

Use actual backend data.

Do not hardcode chart values.

Provide dashboard widget customization, including hiding, showing, and rearranging widgets where practical.

## 8. Employee Management

Create a complete Employee Directory.

Include:

- Employee listing
- Employee search
- Employee details
- Employee creation
- Employee editing
- Employee deletion or deactivation where supported
- Employee status
- Department
- Designation
- Reporting manager
- Contact information
- Work location
- Employment information
- Joining date
- Employee documents
- Skills
- Project allocation
- Attendance history
- Leave history
- Timesheets
- Performance information where authorized

Create a detailed employee profile page with tabs.

Implement:

- Pagination
- Sorting
- Filtering
- Column visibility
- Bulk operations where supported
- Export functionality
- Responsive tables

Use actual backend APIs.

## 9. Organization Chart

Create an interactive Organization Chart.

Include:

- Company hierarchy
- Departments
- Teams
- Managers
- Employee reporting relationships
- Expand and collapse
- Employee profile navigation
- Search employees
- Department filtering

Use actual backend organizational relationships.

Use an Angular-compatible organization chart component or a custom reusable hierarchy implementation.

## 10. Leave Management

Create a complete Leave Management module.

### Leave Application

- Apply for leave
- Select leave type
- Select start date
- Select end date
- Full-day leave
- Half-day leave where supported
- Reason for leave
- Supporting documents where supported
- Leave history
- Edit leave requests where supported
- Cancel leave requests where supported

### Leave Balance

- Available balance
- Leave entitlement
- Leave consumed
- Pending leave
- Carry-forward balance
- Leave types
- Leave balance history

### Leave Calendar

- Monthly calendar
- Weekly calendar
- Approved leaves
- Pending leaves where appropriate
- Employee leave visibility based on permissions
- Department-wise calendar

### Leave Approval

- Manager approvals
- HR approvals
- Approve requests
- Reject requests
- Approval comments
- Approval history
- Pending approval list

Use actual backend policies and endpoints.

## 11. Holiday Management

Include:

- Holiday calendar
- Upcoming holidays
- Public holidays
- Company holidays
- Regional holidays
- Holiday details
- Holiday listing
- Holiday creation and editing for authorized users
- Year filtering
- Location filtering

Show upcoming holidays on the dashboard.

## 12. Attendance Management

Include:

- Attendance overview
- Daily attendance
- Monthly attendance
- Attendance history
- Check-in and check-out where supported
- Working hours
- Break duration
- Late arrivals
- Early departures
- Absences
- Attendance corrections
- Attendance regularization
- Attendance approvals
- Attendance calendar
- Attendance reports

Use actual backend operations.

Do not simulate unsupported attendance actions.

## 13. Payroll and Salary Management

Create a complete Salary and Payroll section.

### Salary

- Employee salary information
- Salary structure
- Salary components
- Earnings
- Deductions
- Net salary
- Salary history where supported

### Payslips

- Payslip listing
- Monthly payslip
- Payslip details
- Payslip download
- Payslip printing
- Salary breakdown

### Income Tax

- Income tax payslip
- Income tax statements
- Tax declarations
- Tax declaration submission
- Tax declaration history
- Tax-saving investments
- Proof submission
- Tax calculation information where supported
- Tax regime details where supported

Ensure that sensitive salary and tax information is accessible only to authorized users.

## 14. Performance Management

Include:

- Performance review cycles
- Self-evaluation forms
- Employee self-assessment
- Goal setting
- Objectives
- Key results
- Performance ratings
- Manager evaluation
- Peer feedback where supported
- Review comments
- Performance review history
- Review status
- Review submission
- Review approvals
- Performance improvement plans where supported

Use Jodit Editor or an appropriate Angular-compatible rich text editor for comments and feedback.

Use Reactive Forms for complex evaluation forms.

## 15. Customers and Projects

### Customers

Include:

- Customer listing
- Customer details
- Customer creation
- Customer editing
- Customer status
- Customer contacts
- Customer projects
- Customer search
- Customer filtering

### Projects

Include:

- Project listing
- Project details
- Project creation
- Project editing
- Project status
- Project manager
- Project members
- Employee allocation
- Project start date
- Project end date
- Customer association
- Project progress
- Related timesheets

Use actual backend relationships.

## 16. Timesheet Management

Include:

- Daily timesheets
- Weekly timesheets
- Monthly timesheets
- Timesheet creation
- Timesheet editing
- Project selection
- Task selection
- Working hours
- Billable hours
- Non-billable hours
- Timesheet submission
- Timesheet approval
- Timesheet rejection
- Approval comments
- Timesheet history
- Timesheet calendar
- Timesheet reports

Create an interactive weekly timesheet grid.

Implement automatic calculation of total hours.

Use actual backend validation rules.

## 17. Exit Interview

Include:

- Exit interview listing
- Employee exit details
- Exit interview forms
- Exit reasons
- Feedback
- Employee experience questions
- Manager feedback where supported
- HR comments
- Interview scheduling where supported
- Interview submission
- Interview history
- Exit status

Protect confidential information with appropriate permissions.

## 18. Additional HR Modules

Inspect the backend and implement every additional module that has corresponding APIs.

Potential modules:

- Recruitment
- Job openings
- Candidate management
- Onboarding
- Employee documents
- Employee announcements
- HR policies
- Employee benefits
- Training and learning
- Certifications
- Employee skills
- Asset management
- Travel requests
- Expense claims
- Reimbursements
- Employee grievances
- Employee feedback
- Employee engagement
- Employee recognition
- Approval workflows
- Notifications
- HR reports
- Department management
- Designation management
- Role management
- Permission management
- Audit history
- Administrative settings

Do not restrict the application to this list.

Discover and implement other backend-supported modules as well.

## 19. Advanced Features

### Global Search

Provide a global search interface for:

- Employees
- Departments
- Projects
- Customers
- Documents
- HR records

Use backend search endpoints where available.

### Notification Center

Include:

- Notification listing
- Read/unread status
- Mark as read
- Mark all as read
- Filtering
- Navigation to related records

### Approval Center

Create a centralized approval dashboard for:

- Leave requests
- Timesheets
- Attendance corrections
- Expense requests
- Performance reviews
- Other approval workflows discovered in the backend

### Reports

Implement:

- Employee reports
- Attendance reports
- Leave reports
- Payroll reports
- Timesheet reports
- Performance reports
- Project allocation reports

Include appropriate filtering and export features.

### File Operations

Implement backend-supported:

- File uploads
- File downloads
- Excel exports
- CSV exports
- PDF exports
- Bulk imports where supported

Use suitable Angular-compatible libraries.

Ensure that confidential documents are protected.

## 20. Multilingual Support

Implement multilingual functionality using ngx-translate or another suitable Angular-compatible i18n library.

Support:

1. English
2. Telugu
3. Hindi

Create separate translation resources:

assets/i18n/en.json
assets/i18n/te.json
assets/i18n/hi.json

Translate:

- Navigation
- Dashboard
- Forms
- Buttons
- Labels
- Validation messages
- Toast notifications
- Dialogs
- Tables
- Empty states
- Authentication
- All HR modules

Provide a language selector in the header.

Persist language preferences.

Use English as the default language.

Ensure Telugu and Hindi text display correctly.

Support locale-aware:

- Dates
- Numbers
- Currency
- Time
- Calendar formatting

Avoid hardcoded UI strings.

## 21. Theme Management

Implement:

- Light theme
- Dark theme
- System theme
- Theme persistence
- Centralized color configuration
- Typography
- Consistent spacing
- Shadows
- Borders
- Accessible contrast

Ensure compatibility between Angular Material, Bootstrap, Tailwind, PrimeNG, and Sass styles.

## 22. UI and UX Requirements

The UI must be modern, polished, and enterprise-ready.

Use:

- Modern cards
- Professional typography
- Consistent icons
- Responsive data tables
- Clean forms
- Appropriate whitespace
- Clear visual hierarchy
- Modern dropdowns
- Dialogs and drawers
- Calendar interfaces
- Dashboard widgets
- Breadcrumbs
- Tooltips
- Loading skeletons
- Responsive navigation

Support:

- Desktop
- Laptop
- Tablet
- Mobile

Avoid:

- Broken layouts
- Horizontal overflow
- Overlapping components
- Inconsistent spacing
- Misaligned forms
- Broken navigation
- Nonfunctional buttons
- Incorrect modal positioning
- Chart rendering problems
- Duplicate API calls
- Unnecessary re-renders
- Console errors

Provide proper loading, success, empty, and error states.

## 23. API Integration Architecture

Create a centralized Angular HttpClient integration layer.

Implement:

- Environment-based API base URL
- HTTP interceptors
- Authentication handling
- Error handling
- Timeout handling
- Refresh token handling where supported

Create domain-based API services such as:

- AuthService
- EmployeeService
- LeaveService
- AttendanceService
- HolidayService
- PayrollService
- TaxService
- PerformanceService
- ProjectService
- CustomerService
- TimesheetService
- ExitInterviewService

Adapt services to actual backend modules.

Create Angular Query hooks or feature-level query abstractions for:

- Data fetching
- Mutations
- Pagination
- Search
- Filtering
- Cache invalidation
- Refetching

Use RxJS and Angular Signals appropriately.

Do not put HTTP calls directly inside templates or unnecessarily inside component classes.

Use reusable services and query abstractions.

Create TypeScript interfaces for all backend request and response DTOs.

Use actual backend DTO definitions as the source of truth.

## 24. Endpoint-to-UI Mapping and Coverage

This is a mandatory requirement.

Discover every backend endpoint.

If the backend contains 100 or more endpoints, integrate all usable endpoints.

If it contains fewer than 100 endpoints, integrate every available usable endpoint.

Create a centralized endpoint coverage registry containing:

- Endpoint ID
- HTTP method
- Endpoint URL
- Backend controller
- Backend module
- Frontend module
- Frontend page or component
- Angular service method
- Query or mutation integration
- Authentication requirement
- Authorization requirement
- Integration status

Every endpoint must be connected to meaningful frontend functionality.

Do not consider an endpoint integrated merely because an Angular service method exists.

Integration means that the endpoint is used in a functional page, component, action, form, workflow, or authorized administrative interface.

For endpoints that cannot be meaningfully integrated, identify the exact reason.

Do not invent endpoints or backend functionality.

Ensure that all endpoints are accounted for.

## 25. Backend API Explorer

Create an administrative API Explorer / Backend Feature Access section.

Include:

- Endpoint listing
- Module grouping
- HTTP method
- Endpoint URL
- Description
- Request parameters
- Request body information
- Response information
- Authentication requirements
- Authorization requirements
- Related frontend module
- Integration status

Where appropriate, allow authorized administrators to execute controlled API operations.

Never bypass authentication or backend permissions.

Do not expose dangerous operations to ordinary employees.

Use the actual endpoint inventory discovered from the backend.

## 26. Application Configuration

Create environment-based configuration.

Example:

`environment.ts`

`environment.prod.ts`

Example API configuration:

`apiBaseUrl: 'http://localhost:8080'`

Do not assume that the backend uses port 8080.

Inspect its actual configuration and configure the correct URL.

Provide:

- Development configuration
- Production configuration
- API base URL configuration
- Application name configuration

Never commit secrets.

The frontend must be capable of starting independently, showing a clear API connection error if the backend is unavailable.

## 27. Performance Optimization

Implement:

- Lazy-loaded routes
- Standalone components
- Efficient change detection
- OnPush change detection where appropriate
- Signals
- RxJS optimization
- TanStack Query caching
- Debounced search
- Server-side pagination
- Lazy-loaded charts
- Optimized tables
- Proper subscription cleanup
- Efficient rendering

Avoid unnecessary complexity.

## 28. Application Startup

The application must work with Angular CLI.

Provide suitable npm scripts.

Expected commands:

`npm install`

`npm start`

`npm run build`

`ng serve`

`ng build`

Ensure that:

- Angular configuration is correct.
- Bootstrap is configured.
- Angular Material is configured.
- Tailwind CSS is configured if used.
- Sass is configured.
- PrimeNG is configured if used.
- Angular Router works.
- NgRx works.
- Zustand-style state management works.
- Angular Signals work.
- TanStack Angular Query works.
- RxJS works.
- i18n works.
- Jodit Editor works.
- Charts render properly.
- Toast notifications work.
- Animations work.

Use package versions compatible with the selected Angular version.

## 29. Strict Project Restrictions

The following requirements are mandatory.

**Do not create any test-related files or testing infrastructure.**

Do not implement:

- Unit tests
- Integration tests
- End-to-end tests
- Component tests
- Test cases
- Test specifications
- Test fixtures
- Test mocks
- Testing frameworks
- Testing configuration
- Test automation

Do not create monitoring or observability functionality.

Do not implement:

- Application monitoring
- Performance monitoring dashboards
- Logging dashboards
- Prometheus
- Grafana
- OpenTelemetry
- Distributed tracing
- Monitoring agents
- Alerting infrastructure

Do not create documentation.

Do not create:

- README files
- Markdown documentation
- API documentation
- Architecture documentation
- Setup documentation
- Implementation documentation
- Developer guides
- User guides
- Separate endpoint coverage documentation files

The endpoint coverage registry may exist as application source code and may be presented inside the authorized application UI. Do not create separate documentation files for it.

Focus exclusively on implementing the functional Angular HR Portal frontend.

Do not modify the Java backend unnecessarily.

Do not use Docker or introduce additional infrastructure.

## 30. Implementation Workflow

Follow this sequence.

### Phase 1: Backend Inspection

- Inspect the Java backend.
- Identify all modules.
- Discover all endpoints.
- Understand authentication.
- Inspect DTOs.
- Inspect entities and relationships.
- Understand business rules.
- Identify authorization requirements.

### Phase 2: Angular Project Setup

- Create the Angular application.
- Configure TypeScript.
- Configure standalone components.
- Configure Angular Router.
- Configure Bootstrap.
- Configure Angular Material.
- Configure Sass.
- Configure other selected Angular-compatible UI libraries.
- Configure NgRx.
- Configure Zustand-style state management.
- Configure Angular Signals.
- Configure TanStack Angular Query.
- Configure RxJS.
- Configure i18n.
- Configure Axios only if genuinely needed; otherwise use Angular HttpClient consistently.

### Phase 3: Authentication

- Login
- Registration if supported
- Forgot password
- Reset password
- Change password
- Route guards
- Authentication state
- Permission-based navigation

### Phase 4: Core HR Modules

Implement:

- Dashboard
- Employee Directory
- Employee Profile
- Organization Chart
- Leave Management
- Holiday Calendar
- Attendance
- Payroll
- Tax
- Performance Management
- Customers
- Projects
- Timesheets
- Exit Interviews

### Phase 5: Additional HR Modules

Implement every other backend-supported module.

### Phase 6: Endpoint Integration

- Integrate every usable endpoint.
- Map endpoints to frontend functionality.
- Implement the endpoint coverage registry.
- Provide administrative endpoint access where appropriate.
- Ensure no usable endpoints are silently skipped.

### Phase 7: UI Enhancement

- Apply consistent design system.
- Add animations.
- Add multilingual support.
- Add charts.
- Add dark and light themes.
- Add toasts.
- Add responsive layouts.
- Add advanced tables.
- Improve all loading and error states.

### Phase 8: Build and Runtime Verification

Verify that:

- The application starts.
- The application builds.
- All imports resolve.
- All dependencies are compatible.
- All routes work.
- The major UI workflows are functional.
- The backend integration uses actual API contracts.
- Authentication and authorization work.
- No obvious UI glitches exist.
- No usable backend endpoints remain unintegrated.

Do not introduce test cases or monitoring as part of verification.

## 31. Final Deliverable

Create the complete Angular application at:

`Documents/PROJECTS_TECKSTACK/Angular_Projects/HR_Portal_Angular_With_JavaAPI`

The final result must be a fully functional, responsive, enterprise-level Angular HR Portal integrated with the existing Java HR Portal API.

Priority order:

1. Complete backend API integration.
2. All usable backend endpoints.
3. Authentication and security.
4. All HR modules.
5. Professional UI and UX.
6. Reactive Forms and Template-driven Forms.
7. Multilingual support.
8. Advanced state management.
9. Performance and responsiveness.

Begin by inspecting the existing Java backend project.

Do not ask me to manually provide endpoint lists when they can be discovered from the backend source code.

Proceed with implementation after backend analysis.

Remember: No tests, no monitoring, and no documentation. Only the functional Angular frontend application.
