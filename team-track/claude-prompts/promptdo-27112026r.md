# Claude Code Prompt: HR Portal React Application with Java API Integration

## 1. Project Overview

Create a complete, modern, enterprise-level HR Portal frontend application using React.

The application must integrate with an existing Java HR Portal backend project.

The frontend must be a standalone React application built using Vite.

**Do not use Next.js.**

The application must provide a rich, professional, responsive, secure, multilingual, and fully functional HR management experience.

The application name must be:

`HR_Portal_React_With_JavaAPI`

---

## 2. Project Locations

### Existing Backend Project

Backend project location:

`Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API`

This project already contains the Java HR Portal backend and its REST API endpoints.

### New Frontend Project

Create the frontend application at:

`Documents/PROJECTS_TECKSTACK/React_Projects/HR_Portal_React_With_JavaAPI`

Before creating the frontend:

1. Verify that the backend project exists.
2. Inspect the complete backend project structure.
3. Understand its architecture and implemented functionality.
4. Identify all available REST API endpoints.
5. Understand the authentication and authorization mechanisms.
6. Identify request DTOs, response DTOs, entities, enums, and validation rules.
7. Identify database relationships and business rules where relevant.
8. Identify API base URLs, application ports, and configuration requirements.
9. Identify existing Swagger/OpenAPI specifications, if available.
10. Identify any existing frontend-compatible API documentation.

Do not assume the backend follows a particular architecture without inspecting it.

Do not modify the backend project unless a change is absolutely necessary for frontend integration and explicitly approved.

All frontend implementation must be created inside the specified React project directory.

---

## 3. Mandatory Backend API Discovery

The existing Java backend is the source of truth for all backend functionality.

Inspect the backend thoroughly before implementing the frontend.

Discover every available endpoint from:

- Spring Boot controllers
- REST controller mappings
- Swagger/OpenAPI specifications
- API interfaces
- Request and response DTOs
- Authentication controllers
- Security configuration
- Existing API documentation
- Other backend modules containing REST endpoints

Create a complete API inventory.

For every endpoint, identify:

- HTTP method
- Endpoint URL
- Controller or module
- Purpose
- Request parameters
- Request body
- Response structure
- Authentication requirements
- Authorization requirements
- Related frontend module
- Whether the endpoint is implemented and usable

Do not invent endpoints.

Do not assume endpoint URLs, request properties, response properties, or authentication mechanisms.

Use the actual backend implementation.

### Endpoint Coverage Requirement

If the backend contains 100 or more endpoints, integrate all usable endpoints into the frontend.

If the backend contains fewer than 100 endpoints, integrate every available endpoint.

Do not leave endpoints unused merely because they are not part of the main navigation.

Every usable endpoint must be accessible through an appropriate frontend feature, workflow, detail page, action, dialog, administrative page, or supporting functionality.

For endpoints that perform similar operations, reuse shared UI components and API service methods.

For endpoints that are administrative or intended for privileged users, provide appropriate role-based access.

If an endpoint cannot be integrated because it is deprecated, incomplete, unavailable, unsupported, or requires a backend operation that does not exist, document the exact reason in the endpoint coverage report.

Do not silently skip endpoints.

---

## 4. Frontend Technology Stack

Use the following technologies.

### Core Framework

- React
- Vite
- JavaScript or TypeScript
- React Router DOM

Prefer TypeScript for better type safety and maintainability.

Use functional components and React Hooks.

Do not use Next.js.

### UI Libraries

Use the following UI technologies where appropriate:

- Bootstrap
- Tailwind CSS
- shadcn/ui
- Material UI
- Sass / SCSS

Integrate these libraries carefully.

Avoid conflicting global styles, duplicate CSS resets, inconsistent spacing, and conflicting component styles.

Use a consistent design system with reusable components.

Do not use all UI libraries unnecessarily for the same component.

Establish clear usage guidelines:

- Material UI for complex enterprise components where appropriate.
- shadcn/ui for modern reusable interface components.
- Bootstrap for compatible layout and utility features.
- Tailwind CSS for utility-based styling.
- Sass for organized custom styling and theme-specific styles.

Ensure that the application has a consistent visual identity.

### State Management

Use all of the following state-management technologies:

- Redux Toolkit
- Zustand
- React Context API

Use TanStack Query for server-state management.

Do not use these libraries randomly or duplicate the same state across multiple stores.

Establish clear responsibilities:

**Redux Toolkit**
- Authentication-related application state where appropriate
- Global application settings
- User permissions
- Complex cross-module business UI state

**Zustand**
- UI preferences
- Sidebar state
- Table preferences
- Temporary workflow state
- Lightweight feature-specific state

**Context API**
- Theme context
- Language context
- Application-level providers
- Shared configuration

**TanStack Query**
- API requests
- Server-side data fetching
- Caching
- Mutations
- Query invalidation
- Pagination
- Refetching
- Optimistic updates where appropriate

Avoid storing API response data redundantly in Redux and Zustand.

### API and Form Libraries

Use:

- Axios
- TanStack Query
- React Hook Form
- Zod
- Appropriate form validation libraries

Use actual backend validation rules wherever available.

### Charts

Use Chart.js with react-chartjs-2 or Recharts.

Implement meaningful charts using real backend data.

### Animations

Use Motion (formerly Framer Motion) or the appropriate current Motion React package.

Implement smooth and subtle animations for:

- Page transitions
- Sidebar transitions
- Dropdowns
- Modals
- Cards
- Dashboard widgets
- Loading transitions
- Expandable sections
- Navigation interactions

Avoid excessive animations that affect usability or performance.

### Toast Notifications

Use React Toastify or another suitable toast notification library.

Provide notifications for:

- Successful API operations
- Failed API operations
- Login and logout
- Leave applications
- Leave approvals and rejections
- Timesheet submissions
- Profile updates
- Password changes
- Form validation failures
- File uploads and downloads

Avoid duplicate or unnecessary notifications.

### Rich Text Editor

Use Jodit Editor or another suitable rich text editor.

Use it for appropriate HR features such as:

- Employee announcements
- Performance review comments
- Feedback
- Exit interview comments
- Internal HR communications
- Policy descriptions

Ensure that rich-text content is safely handled.

---

## 5. Application Architecture

Create a scalable, modular frontend architecture.

Use feature-based organization.

Suggested structure:

src/
  app/
    App.tsx
    router/
    providers/
    store/
    config/

  assets/
    images/
    icons/

  components/
    common/
    layout/
    navigation/
    tables/
    forms/
    charts/
    dialogs/
    feedback/
    editors/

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
    projects/
    customers/
    timesheets/
    exit-interviews/
    announcements/
    documents/
    approvals/
    reports/
    administration/

  api/
    client/
    services/
    endpoints/
    interceptors/
    types/

  hooks/
  contexts/
  store/
    redux/
    zustand/

  i18n/
    locales/
      en/
      te/
      hi/

  layouts/
  pages/
  routes/
  styles/
  utils/
  constants/
  types/

Adapt the structure based on the actual backend modules.

Do not create empty modules that have no purpose.

Use reusable layouts, components, hooks, API services, and validation schemas.

---

## 6. Authentication and Security

Implement a complete authentication experience based on the backend's actual security implementation.

Include the following features wherever supported by the backend:

- Login
- User registration
- Logout
- Forgot password
- Reset password
- Change password
- Email verification
- Account activation
- Session management
- Refresh token handling
- Access token handling
- Authentication state persistence
- Unauthorized access handling
- Permission-based navigation
- Role-based access control
- Protected routes
- Public routes
- User profile
- Security settings

Do not assume that registration or email verification endpoints exist.

If registration is not supported by the backend, provide an appropriate disabled or informational experience instead of creating fake registration functionality.

Use the backend's actual authentication mechanism.

If the backend uses JWT:

- Handle access tokens correctly.
- Handle refresh tokens if supported.
- Implement Axios request interceptors.
- Implement appropriate response interceptors.
- Handle expired sessions.
- Avoid infinite refresh-token loops.
- Handle concurrent requests during token refresh.
- Redirect users appropriately when authentication expires.

Do not expose secrets or credentials in frontend source code.

Do not store sensitive authentication information insecurely.

Prefer secure, HttpOnly cookie-based authentication when supported by the backend.

If the backend requires browser-managed token storage, use the safest compatible approach and document the security considerations.

Implement appropriate frontend security practices:

- XSS prevention
- Safe rendering of HTML
- Input validation
- Secure handling of rich-text content
- CSRF protection where applicable
- Avoid exposing sensitive employee information
- Permission-based access to sensitive HR data

Frontend permissions must never be considered a replacement for backend authorization.

---

## 7. Application Layout

Create a modern enterprise HR Portal layout.

Include:

- Responsive sidebar
- Top navigation bar
- Main content area
- Breadcrumbs
- Page title
- Page descriptions
- Global search
- Notification center
- User profile menu
- Language selector
- Theme selector
- Help section
- Quick actions
- Responsive mobile navigation

The sidebar must support:

- Expand and collapse
- Nested navigation
- Active route highlighting
- Role-based menu visibility
- Icons
- Tooltips
- Responsive behavior

Create a professional dashboard-style interface similar to modern enterprise HR applications.

---

## 8. Dashboard

Create a comprehensive HR Dashboard.

Display real information from the backend APIs.

Include suitable KPI cards such as:

- Total employees
- Active employees
- Employees on leave
- Present employees
- Absent employees
- Pending leave requests
- Upcoming holidays
- Pending timesheets
- Upcoming performance reviews
- Payroll information where authorized
- Open exit interviews where authorized

Create charts using Chart.js or Recharts.

Include appropriate charts such as:

- Employee distribution by department
- Employee distribution by designation
- Attendance trends
- Leave utilization
- Monthly employee joining trends
- Employee attrition trends
- Gender or demographic distribution only when supported and appropriate
- Department-wise employee distribution
- Project allocation
- Timesheet utilization
- Performance review completion

Use actual backend data.

If a chart requires an endpoint that does not exist, use an appropriate combination of existing endpoints only when the calculation is valid.

Do not fabricate chart values.

Include:

- Date range filters
- Department filters
- Chart legends
- Tooltips
- Loading states
- Empty states
- Error states
- Responsive chart layouts

Provide dashboard customization where practical.

Allow users to rearrange or hide dashboard widgets using an appropriate state-management solution.

---

## 9. Employee Management

Create a comprehensive Employee Directory.

Include:

- Employee listing
- Employee search
- Employee details
- Employee profile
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
- Employee skills
- Employee projects
- Employee attendance
- Employee leave history
- Employee timesheets
- Employee performance information where authorized

Create employee profile pages with appropriate tabs.

Implement:

- Pagination
- Sorting
- Filtering
- Column visibility
- Export functionality where appropriate
- Responsive data tables
- Bulk actions where supported

Use backend APIs for all employee operations.

---

## 10. Organization Chart

Create an interactive Organization Chart.

Include:

- Company hierarchy
- Departments
- Teams
- Reporting managers
- Employee reporting relationships
- Expand and collapse hierarchy
- Employee profile navigation
- Search employees
- Department filtering

Use actual organizational relationships from the backend.

Use a suitable React organizational chart library or implement a reusable hierarchy component.

---

## 11. Leave Management

Create a complete Leave Management module.

Include:

### Leave Application

- Apply for leave
- Select leave type
- Select start and end dates
- Full-day leave
- Half-day leave where supported
- Reason for leave
- Supporting documents where supported
- Leave application history
- Edit or cancel leave requests where supported

### Leave Balance

- Available leave balance
- Leave entitlement
- Leave consumed
- Pending leave
- Leave carry-forward
- Leave types
- Leave balance history

### Leave Calendar

- Monthly calendar
- Weekly calendar
- Employee leave visibility based on permissions
- Department-wise leave calendar
- Approved leaves
- Pending leaves where appropriate

### Leave Approval

- Manager approval
- HR approval
- Approve leave
- Reject leave
- Approval comments
- Approval history
- Pending approval list

Use actual backend leave policies and endpoints.

---

## 12. Holiday Management

Create a Holiday Management module.

Include:

- Holiday calendar
- Upcoming holidays
- Public holidays
- Company holidays
- Regional holidays
- Holiday details
- Holiday listing
- Holiday creation and editing for authorized users
- Holiday filtering by year
- Holiday filtering by location

Show upcoming holidays on the dashboard.

---

## 13. Attendance Management

Create a complete Attendance module.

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
- Absent days
- Attendance corrections
- Attendance regularization
- Attendance approval
- Attendance calendar
- Attendance reports

Use backend-supported attendance operations.

Do not simulate attendance actions that are not supported by the backend.

---

## 14. Payroll and Salary Management

Create a comprehensive Payroll section.

Include:

### Salary Information

- Employee salary details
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
- Tax calculation details where supported
- Tax regime information where supported

Protect all salary and tax information with appropriate permissions.

Do not expose payroll data to unauthorized employees.

---

## 15. Performance Management

Create a Performance Management module.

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
- Review approval
- Performance improvement plans where supported

Use Jodit Editor or an appropriate rich text editor for review comments and feedback.

Create professional forms with clear sections and validation.

---

## 16. Customers and Projects

Create Customers and Projects modules.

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
- Project allocation
- Project start date
- Project end date
- Project customer
- Project progress
- Project-related timesheets

Use actual backend relationships.

---

## 17. Timesheet Management

Create a complete Timesheet module.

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

Include a weekly timesheet grid with editable cells where appropriate.

Implement automatic total-hour calculations.

Use backend-supported validation rules.

---

## 18. Exit Interview

Create an Exit Interview module.

Include:

- Exit interview listing
- Employee exit details
- Exit interview forms
- Exit reasons
- Feedback
- Employee experience questions
- Manager feedback where supported
- HR comments
- Exit interview scheduling where supported
- Exit interview submission
- Exit interview history
- Exit status

Use appropriate permissions for confidential exit interview information.

---

## 19. Additional HR Modules

Inspect the backend and implement additional modules wherever corresponding APIs exist.

Potential modules include:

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
- Administrative settings
- Department management
- Designation management
- Role management
- Permission management
- Audit history

Only implement features that are supported by actual backend functionality.

If additional backend modules exist beyond this list, discover and implement them as well.

---

## 20. Advanced Features

Implement advanced functionality wherever supported by the backend.

### Global Search

Provide a global search experience for:

- Employees
- Departments
- Projects
- Customers
- Documents
- HR records

Use backend search APIs where available.

### Notification Center

Include:

- Notification listing
- Read and unread status
- Mark as read
- Mark all as read
- Notification filtering
- Notification navigation

### Approval Center

Create a centralized approval dashboard.

Include pending items such as:

- Leave approvals
- Timesheet approvals
- Attendance corrections
- Expense approvals
- Performance review approvals
- Other approval workflows discovered in the backend

### Reports

Create a reports section.

Include:

- Employee reports
- Attendance reports
- Leave reports
- Payroll reports
- Timesheet reports
- Performance reports
- Project allocation reports

Provide filtering and export functionality where appropriate.

### Export and Import

Implement supported export and import functionality.

Include:

- Excel export
- CSV export
- PDF export
- Bulk employee import where supported
- File upload
- File download

Use suitable libraries such as SheetJS, jsPDF, or other appropriate packages.

Do not create export functionality that exposes unauthorized data.

### Advanced Tables

Use suitable table libraries or custom reusable components.

Include:

- Server-side pagination
- Sorting
- Filtering
- Column selection
- Column resizing where supported
- Sticky headers
- Row selection
- Bulk actions
- Search
- Empty states
- Loading skeletons

---

## 21. Multilingual Support

Implement multilingual support using i18next and react-i18next.

Support the following languages:

1. English
2. Telugu
3. Hindi

Create language translation files:

src/i18n/locales/en/
src/i18n/locales/te/
src/i18n/locales/hi/

Translate all major UI content:

- Navigation
- Dashboard
- Forms
- Buttons
- Labels
- Validation messages
- Notifications
- Dialogs
- Tables
- Empty states
- Authentication pages
- HR module pages

Provide a language selector in the top navigation bar.

Persist the selected language appropriately.

Use English as the default language.

Ensure that Telugu and Hindi text render correctly.

Use locale-aware date, number, currency, and time formatting.

Avoid hardcoded UI strings in components.

---

## 22. Theme and Appearance

Implement a professional theme system.

Include:

- Light mode
- Dark mode
- System preference
- Theme persistence
- Consistent colors
- Typography
- Spacing
- Borders
- Shadows
- Rounded corners
- Accessible contrast

Use a centralized theme configuration.

Ensure that Bootstrap, Tailwind, shadcn/ui, Material UI, and Sass styles remain consistent.

---

## 23. UI and UX Quality

The application must have a polished enterprise UI.

Use:

- Modern cards
- Clean layouts
- Professional typography
- Consistent icons
- Responsive tables
- Smooth transitions
- Appropriate whitespace
- Clear visual hierarchy
- Professional forms
- Modern dropdowns
- Dialogs and drawers
- Calendar interfaces
- Dashboard widgets
- Breadcrumbs
- Tooltips
- Skeleton loaders

Ensure that the application works properly on:

- Desktop
- Laptop
- Tablet
- Mobile

Avoid:

- Broken layouts
- Overlapping components
- Horizontal overflow
- Incorrect spacing
- Inconsistent colors
- Misaligned forms
- Broken navigation
- Empty pages
- Unresponsive buttons
- Incorrect modal positioning
- Chart rendering issues
- Duplicate API requests
- Unnecessary re-renders

Use appropriate error boundaries.

Provide loading, error, success, and empty states for every major feature.

---

## 24. API Integration Architecture

Create a centralized Axios API client.

Configure:

- Base URL
- Request interceptors
- Response interceptors
- Authentication handling
- Error handling
- Timeout handling
- Refresh token handling where supported

Create modular API services for each backend domain.

For example:

- authApi
- employeeApi
- leaveApi
- attendanceApi
- holidayApi
- payrollApi
- taxApi
- performanceApi
- projectApi
- customerApi
- timesheetApi
- exitInterviewApi

Adapt these service names to the actual backend modules.

Use TanStack Query for API integration.

Implement:

- Queries
- Mutations
- Query keys
- Cache invalidation
- Pagination
- Search
- Filtering
- Refetching
- Optimistic updates where appropriate

Do not place API calls directly inside UI components.

Use reusable hooks such as:

- useEmployees
- useEmployeeDetails
- useLeaveBalance
- useLeaveApplications
- useAttendance
- usePayslips
- useProjects
- useTimesheets

Create appropriate TypeScript interfaces for API requests and responses.

Use the backend DTOs as the reference for frontend types.

---

## 25. Endpoint-to-UI Mapping

Create an endpoint coverage registry.

Every backend endpoint must have a corresponding frontend mapping.

The registry should contain:

- Endpoint ID
- HTTP method
- Endpoint path
- Backend module
- Frontend module
- Frontend page or component
- API service function
- React Query hook where applicable
- Authentication requirement
- Authorization requirement
- Integration status

Create a suitable endpoint coverage report in the frontend project.

The report must clearly identify:

- Total discovered endpoints
- Total integrated endpoints
- Total endpoints not integrated
- Integration percentage
- Endpoints requiring special permissions
- Endpoints that are unavailable or incomplete
- Endpoints that cannot be meaningfully exposed in the UI

The endpoint coverage registry must reflect actual implementation.

Do not mark an endpoint as integrated simply because an API service function exists.

An endpoint is integrated only when its functionality is connected to an appropriate user-facing workflow or interface.

If the backend contains 100+ endpoints, ensure that all usable endpoints are integrated.

---

## 26. API Explorer / Backend Feature Access

Create an appropriate administrative API explorer or backend feature access page.

This page must help authorized users access backend functionality that does not naturally belong in the primary HR navigation.

Include:

- Endpoint listing
- Module grouping
- HTTP method
- Endpoint description
- Request parameters
- Request body information
- Response information
- Authentication requirements
- Permission requirements
- Related UI module
- Integration status

Where appropriate, provide a controlled API execution interface for administrative or diagnostic operations.

Do not expose dangerous operations to ordinary employees.

Do not allow unrestricted API execution without authorization.

Do not bypass backend security.

The API explorer must use the actual endpoint inventory discovered from the backend.

---

## 27. Application Configuration

Create environment-based configuration.

Example:

VITE_API_BASE_URL=http://localhost:8080

Do not assume the backend port is 8080.

Inspect the actual backend configuration and use the correct value.

Provide:

- `.env.example`
- Development configuration
- Production configuration
- API base URL configuration
- Application title configuration

Never commit secrets.

Ensure the application can be started independently of the backend, while clearly showing an appropriate API connection error if the backend is unavailable.

---

## 28. Performance and Optimization

Implement appropriate performance optimizations.

Include:

- Lazy loading
- Route-based code splitting
- Dynamic imports
- React memoization where useful
- Efficient React Query caching
- Debounced search
- Optimized chart rendering
- Efficient table rendering
- Proper pagination
- Avoid unnecessary re-renders
- Avoid duplicate API requests

Do not introduce premature or unnecessary complexity.

---

## 29. Application Startup

The application must start successfully using Vite.

Provide appropriate npm scripts.

Expected commands:

npm install

npm run dev

npm run build

npm run preview

Ensure that:

- Dependencies are installed correctly.
- Vite configuration is correct.
- Tailwind CSS is configured correctly.
- Bootstrap is integrated correctly.
- Material UI is integrated correctly.
- shadcn/ui is configured correctly.
- Sass is configured correctly.
- React Router works correctly.
- TanStack Query works correctly.
- Redux Toolkit works correctly.
- Zustand works correctly.
- Context providers work correctly.
- i18next works correctly.
- Motion animations work correctly.
- Chart.js or Recharts renders correctly.

---

## 30. Final Implementation Requirements

Implement the application fully.

Do not stop after generating the project structure.

Do not create only a dashboard mockup.

Do not create static pages with fake data.

Do not create buttons that have no functionality.

Do not leave major modules as placeholders.

Do not hardcode API response data.

Do not create fake backend endpoints.

Do not duplicate backend business logic unnecessarily.

Do not use Next.js.

Do not modify the backend unnecessarily.

Use actual backend endpoints and actual backend response structures.

If the backend is unavailable during development, inspect its source code and build the integration based on the real controllers, DTOs, and security configuration.

Use mock data only when absolutely necessary for isolated UI development, and keep it clearly separated from the real API integration. Never present mock data as actual HR information.

---

## 31. Implementation Workflow

Follow this implementation sequence.

### Phase 1: Backend Analysis

- Inspect the backend project.
- Identify all modules.
- Discover all endpoints.
- Understand authentication.
- Understand DTOs.
- Understand business rules.
- Create the endpoint inventory.

### Phase 2: Frontend Setup

- Create the Vite React application.
- Configure TypeScript.
- Configure React Router.
- Configure UI libraries.
- Configure state management.
- Configure TanStack Query.
- Configure Axios.
- Configure i18next.
- Configure Motion.
- Configure charting.
- Configure global styles.

### Phase 3: Authentication

- Implement login.
- Implement registration if supported.
- Implement password reset.
- Implement protected routes.
- Implement authentication state.
- Implement role-based navigation.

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

### Phase 5: Additional Modules

Implement all additional backend-supported modules.

### Phase 6: Endpoint Coverage

- Integrate every usable endpoint.
- Connect each endpoint to a meaningful UI.
- Create the endpoint coverage registry.
- Create the endpoint coverage report.
- Identify and resolve missing integrations.

### Phase 7: UI Enhancement

- Apply the design system.
- Add animations.
- Add responsive layouts.
- Add charts.
- Add multilingual support.
- Add theme support.
- Add notifications.
- Add advanced tables.
- Improve loading and error states.

### Phase 8: Build and Runtime Verification

Verify that the application:

- Starts successfully.
- Builds successfully.
- Has no unresolved imports.
- Has no missing dependencies.
- Has no broken routes.
- Has no obvious UI glitches.
- Has no nonfunctional buttons in implemented workflows.
- Uses the correct backend API base URL.
- Handles backend errors gracefully.
- Uses all applicable backend endpoints.

---

## 32. Final Deliverable

Create the complete React application at:

`Documents/PROJECTS_TECKSTACK/React_Projects/HR_Portal_React_With_JavaAPI`

The final application must be a rich, responsive, modern HR Portal frontend integrated with the existing Java backend.

Prioritize:

1. Complete backend endpoint integration.
2. Real functionality.
3. Authentication and security.
4. All HR modules.
5. Professional UI and UX.
6. Multilingual support.
7. Performance.
8. Maintainable architecture.
9. Accurate endpoint coverage reporting.

Begin by inspecting the existing Java backend project.

Do not ask me to manually provide endpoint lists if they can be discovered from the backend source code.

Proceed with implementation after completing the backend analysis.
