# Claude Code Prompt: Complete HR Portal API Using Node.js, Express.js, and Microservices

## 1. Project Overview

Create a complete, enterprise-level **HR Portal Backend API** using Node.js, Express.js, and Microservices architecture.

The application must provide all major HR functionalities required by employees, managers, HR administrators, payroll administrators, finance teams, and project managers.

Build a fully functional backend application with:

- Node.js
- Express.js
- JavaScript or TypeScript (prefer TypeScript)
- Microservices architecture
- MySQL
- mysql2
- Sequelize or Prisma ORM
- Raw SQL and stored procedure integration
- REST APIs
- API Gateway
- JWT authentication
- Role-based access control
- Redis
- Apache Kafka
- Synchronous service-to-service communication
- Asynchronous event-driven communication
- Middleware and request pipeline
- Dependency injection and reusable service components
- JavaScript/TypeScript asynchronous programming
- Promises and async/await
- Worker Threads where appropriate
- Validation and serialization
- DTOs and data mapping
- Logging
- SQL injection prevention
- MySQL stored procedures, functions, views, and triggers

Do not create a simple CRUD-only application. Implement realistic HR business workflows with proper relationships between microservices.

### Project details

- **Solution path:** `Documents/PROJECTS_TECKSTACK/NodeJS_Projects/`
- **Project name:** `HR_Portal_API`
- **Complete project path:** `Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HR_Portal_API`

---

## 2. Important Project Restrictions

Follow these requirements throughout the project.

1. Do not write any test cases.
2. Do not create unit tests, integration tests, API tests, or end-to-end tests.
3. Do not create testing-related files or folders.
4. Do not create test scripts or testing documentation.
5. Do not implement monitoring or observability components.
6. Do not integrate Prometheus, Grafana, OpenTelemetry, Jaeger, Zipkin, or similar monitoring tools.
7. Do not create monitoring dashboards.
8. Do not create documentation files or documentation requirements.
9. Do not create README files or technical guide documents.
10. Do not leave TODO comments for required functionality.
11. Do not implement business logic inside controllers.
12. Do not create a monolithic Express application.
13. Do not create a new MySQL server.
14. Do not create duplicate HR databases when the existing Java HR Portal databases are available.
15. Do not drop, truncate, or overwrite existing databases or tables.
16. Do not use mock implementations for required business workflows.

The application must be functional and runnable without any testing or monitoring infrastructure.

---

## 3. Existing MySQL Server and Database Reuse

**Use the existing MySQL server, credentials, and databases created by the previous Java HR Portal project.**

The MySQL connection credentials have already been shared in previous requests.

Follow these requirements:

- Reuse the previously shared MySQL host, port, username, and password.
- Reuse the existing MySQL server.
- Do not install or create another MySQL server.
- Do not create a separate set of HR databases for the Node.js application.
- Use the existing databases created by the Java HR Portal project.
- Inspect the existing database names, tables, columns, relationships, indexes, stored procedures, functions, and views before implementing the Node.js services.
- Identify which existing database belongs to each HR microservice.
- Reuse the existing tables and data wherever applicable.
- Ensure the Node.js application works with the existing Java application's database structure.
- Do not unnecessarily rename existing tables or columns.
- Do not drop or recreate existing tables.
- Do not run destructive migrations.
- Do not delete existing employee, leave, attendance, payroll, project, or other HR data.
- If additional tables or columns are required, create only the missing schema elements using safe, non-destructive migration scripts.
- Avoid modifying existing schema elements unless absolutely necessary.
- Ensure Java and Node.js applications can continue using the shared HR data without breaking each other.
- Use the previously shared credentials from existing configuration files or environment variables when available.
- Do not hardcode credentials in source code.
- Do not expose credentials in logs or API responses.
- If the credentials cannot be accessed from the current environment, ask for the missing connection details instead of inventing them.

### Existing databases to reuse

Reuse the databases created by the Java HR Portal project, including the following databases where they exist:

- hr_auth_db
- hr_employee_db
- hr_organization_db
- hr_leave_db
- hr_attendance_db
- hr_holiday_db
- hr_payroll_db
- hr_tax_db
- hr_performance_db
- hr_project_db
- hr_timesheet_db
- hr_exit_db
- hr_document_db
- hr_notification_db
- hr_reporting_db

The actual database names and schemas in the existing MySQL server must be inspected and confirmed before use.

Do not assume every database or table exists exactly as listed above.

---

## 4. Technology Stack

Use the following technologies.

### Backend

- Node.js
- TypeScript
- Express.js
- REST APIs
- Modular Microservices
- npm
- ts-node or an appropriate TypeScript build configuration

### Database

- MySQL 8
- mysql2
- Sequelize or Prisma
- Raw SQL
- Stored procedures
- Functions
- Views
- Triggers
- Transactions
- Connection pooling

Prefer Sequelize or Prisma for ORM-based operations, while using mysql2 and raw SQL where appropriate to demonstrate direct database interaction.

### Authentication and Security

- JSON Web Tokens
- bcrypt
- Express middleware
- Role-based access control
- Permission-based authorization
- Input validation
- Secure HTTP headers
- CORS

### Communication

- REST APIs
- Axios or native Node.js HTTP client
- Kafka
- Redis
- Promises
- async/await
- Event-driven architecture

### Additional Libraries

Use appropriate libraries for:

- Request validation
- DTO mapping
- PDF generation
- File uploads
- Email notifications
- Date and time calculations
- Structured logging
- API routing
- Configuration management

---

## 5. Microservices Architecture

Create the following independent microservices.

### 5.1 API Gateway

Service name: `hr-api-gateway`

Responsibilities:

- Single entry point for frontend requests
- Route requests to appropriate microservices
- JWT authentication validation
- Request header propagation
- Correlation ID generation and propagation
- CORS configuration
- Centralized routing
- Request logging
- Global error handling where appropriate
- Redis-based rate limiting
- Authentication and authorization rules

Use Express.js for the API Gateway.

### 5.2 Authentication Service

Service name: `hr-auth-service`

Responsibilities:

- User account management
- Login
- Logout
- JWT access token generation
- Refresh token management
- Password hashing
- Password change
- Password reset
- Role management
- Permission management
- Account activation and deactivation
- Account lockout after repeated failed login attempts
- Token invalidation
- Employee-to-user account mapping

Roles:

- EMPLOYEE
- MANAGER
- HR_ADMIN
- PAYROLL_ADMIN
- FINANCE_ADMIN
- PROJECT_MANAGER
- SUPER_ADMIN

Implement role-based and permission-based authorization.

### 5.3 Employee Service

Service name: `hr-employee-service`

Responsibilities:

- Employee onboarding
- Employee profile management
- Employee personal details
- Employee professional details
- Employee contact information
- Employee address
- Employee emergency contacts
- Employee education
- Employee experience
- Employee documents
- Employee bank details
- Employee employment history
- Employee designation
- Employee department
- Employee location
- Employee manager
- Employee status
- Employee directory
- Employee search
- Employee pagination
- Employee filtering
- Employee profile update history

Employee statuses:

- ACTIVE
- INACTIVE
- ON_NOTICE
- RESIGNED
- TERMINATED

### 5.4 Organization Service

Service name: `hr-organization-service`

Responsibilities:

- Organization management
- Department management
- Business unit management
- Designation management
- Job grade management
- Reporting hierarchy
- Manager assignment
- Organization chart
- Department employee listing
- Organizational structure
- Company locations
- Office locations
- Work locations
- Reporting manager hierarchy

Provide APIs to retrieve the organization chart as a hierarchical structure.

### 5.5 Leave Management Service

Service name: `hr-leave-service`

Implement a complete leave management system.

Features:

- Apply for leave
- Update leave application
- Cancel leave application
- View leave applications
- View leave balance
- Leave balance history
- Leave types
- Leave accrual
- Leave carry-forward
- Leave encashment configuration
- Leave approval
- Leave rejection
- Leave cancellation approval
- Manager approval workflow
- HR approval workflow
- Leave calendar
- Team leave calendar
- Upcoming employee leaves
- Leave policy management
- Holiday calendar integration
- Leave attachment support
- Leave comments
- Leave approval history

Leave types:

- Casual Leave
- Sick Leave
- Earned Leave
- Privilege Leave
- Maternity Leave
- Paternity Leave
- Unpaid Leave
- Compensatory Leave

Leave application statuses:

- PENDING
- APPROVED
- REJECTED
- CANCELLED
- WITHDRAWN

Implement leave balance validation and prevent overlapping leave applications.

### 5.6 Attendance Service

Service name: `hr-attendance-service`

Responsibilities:

- Employee check-in
- Employee check-out
- Attendance records
- Daily attendance
- Monthly attendance
- Attendance summary
- Attendance correction requests
- Attendance correction approval
- Work-from-home requests
- Office attendance
- Shift management
- Shift assignment
- Late arrival tracking
- Early departure tracking
- Missing punch handling
- Working hours calculation
- Overtime calculation
- Attendance regularization
- Employee attendance calendar
- Team attendance reports

Calculate attendance using configurable working hours, shifts, holidays, and approved leaves.

### 5.7 Holiday Service

Service name: `hr-holiday-service`

Responsibilities:

- Company holiday management
- Holiday creation
- Holiday update
- Holiday deletion
- Holiday calendar
- Location-specific holidays
- Department-specific holidays where applicable
- Upcoming holidays
- Holiday year configuration
- Optional and restricted holidays
- Holiday calendar APIs

Provide APIs for retrieving holidays by year, location, and date range.

### 5.8 Payroll Service

Service name: `hr-payroll-service`

Responsibilities:

- Salary structure management
- Employee salary assignment
- Salary components
- Salary revisions
- Monthly payroll processing
- Payroll calculation
- Payroll approval
- Payroll finalization
- Salary deductions
- Allowances
- Bonuses
- Overtime payments
- Arrears
- Reimbursements
- Loan deductions
- Salary history
- Payslip generation
- Monthly payslip listing
- Employee salary summary
- Payroll reports

Salary components:

- Basic Salary
- HRA
- Special Allowance
- Conveyance Allowance
- Medical Allowance
- Bonus
- Overtime
- PF
- Professional Tax
- TDS
- Other Deductions

Create a configurable salary calculation engine.

Do not hardcode tax rates or statutory rules into business logic. Store applicable configuration separately.

Generate payslips in PDF format.

### 5.9 Tax Management Service

Service name: `hr-tax-service`

Responsibilities:

- Employee tax declarations
- Investment declarations
- Tax regime selection
- Tax-saving investment details
- Proof submission
- Proof verification
- Tax deduction calculation
- Monthly TDS calculation
- Annual tax summary
- Income tax statement
- Tax declaration history
- Tax declaration approval
- Tax proof rejection
- Tax proof resubmission
- Employee tax documents
- Tax computation statement
- Form 16 document management

Implement configurable tax rules and financial-year-based calculations.

### 5.10 Performance Management Service

Service name: `hr-performance-service`

Responsibilities:

- Performance review cycles
- Review period configuration
- Employee self-evaluation
- Self-evaluation forms
- Manager evaluation
- Goal management
- Objectives and key results
- Employee achievements
- Strengths and improvement areas
- Performance ratings
- Review comments
- Manager feedback
- Peer feedback
- Performance review submission
- Performance review approval
- Review history
- Performance reports

Implement configurable performance evaluation forms.

### 5.11 Project Management Service

Service name: `hr-project-service`

Responsibilities:

- Customer management
- Customer contacts
- Customer details
- Project creation
- Project update
- Project assignment
- Project manager assignment
- Project team management
- Employee project allocation
- Project start and end dates
- Project status
- Project budget
- Project billing information
- Project employee allocation percentage
- Project history
- Customer-project relationships
- Employee project listing

Project statuses:

- PLANNED
- ACTIVE
- ON_HOLD
- COMPLETED
- CANCELLED

### 5.12 Timesheet Service

Service name: `hr-timesheet-service`

Responsibilities:

- Daily timesheet entry
- Weekly timesheet
- Project-based timesheet
- Task-based timesheet
- Billable hours
- Non-billable hours
- Timesheet submission
- Timesheet approval
- Timesheet rejection
- Timesheet resubmission
- Timesheet correction
- Manager approval
- Timesheet history
- Timesheet reports
- Employee work-hour summary
- Project work-hour summary

Validate employee project allocation before accepting timesheet entries.

Prevent duplicate or invalid timesheet submissions.

### 5.13 Exit Management Service

Service name: `hr-exit-service`

Responsibilities:

- Resignation submission
- Resignation approval
- Notice period calculation
- Last working day
- Notice period waiver
- Exit checklist
- Exit interview
- Exit interview forms
- Exit interview feedback
- Knowledge transfer tracking
- Asset return
- Access revocation workflow
- Full and final settlement
- Employee clearance
- Exit status
- Exit history

Exit workflow:

1. Employee submits resignation.
2. Manager reviews resignation.
3. HR confirms the last working day.
4. Employee completes exit checklist.
5. Department clearances are collected.
6. Exit interview is completed.
7. Payroll processes final settlement.
8. Employee status is updated.

### 5.14 Document Management Service

Service name: `hr-document-service`

Responsibilities:

- Employee document upload
- Employee document download
- Document metadata
- Document categories
- Document expiry dates
- Document verification
- Document approval
- Document rejection
- Document access permissions
- Salary document storage
- Payslip storage
- Tax document storage
- Exit document storage
- Employee document history

Use a configurable file storage abstraction.

Store file metadata in MySQL and actual files in a configurable storage location.

### 5.15 Notification Service

Service name: `hr-notification-service`

Responsibilities:

- Email notifications
- In-app notifications
- Leave approval notifications
- Leave rejection notifications
- Attendance correction notifications
- Payroll completion notifications
- Payslip availability notifications
- Tax declaration reminders
- Performance review reminders
- Timesheet approval notifications
- Exit workflow notifications
- Notification history
- Notification read/unread status

Use Kafka for receiving business events from other microservices.

Implement notification templates and configurable email settings.

### 5.16 Reporting Service

Service name: `hr-reporting-service`

Responsibilities:

- Employee reports
- Department reports
- Leave reports
- Attendance reports
- Payroll reports
- Tax reports
- Project allocation reports
- Timesheet reports
- Performance reports
- Exit reports
- Employee headcount
- Employee joining and exit summaries

Use service APIs and Kafka-maintained reporting data where appropriate.

Avoid direct access to other microservices' databases except through the existing shared database structure where explicitly required.

---

## 6. Existing Database Integration

The Node.js application must integrate with the MySQL databases created by the Java HR Portal project.

Use the existing databases and tables wherever possible.

For every microservice:

- Identify the corresponding existing database.
- Inspect the existing schema.
- Reuse existing entities and tables.
- Map existing database columns to TypeScript models.
- Preserve existing primary keys and foreign key relationships.
- Preserve existing employee IDs and cross-service identifiers.
- Use the existing database data.
- Avoid duplicate employee, leave, attendance, payroll, and project records.
- Do not create a second independent set of HR tables.
- Do not introduce incompatible schema changes.

If the Java project uses JPA-generated table names or column naming conventions, map the Node.js ORM models to those exact names.

Use explicit table and column mappings where required.

Ensure both Java and Node.js applications can access the same HR data without schema conflicts.

---

## 7. MySQL and ORM Implementation

Implement comprehensive MySQL integration.

### MySQL Connection

Use mysql2 with connection pooling.

Configure:

- Host
- Port
- Database
- Username
- Password
- Connection pool size
- Connection timeout
- Query timeout
- Connection lifecycle

Use environment variables for database configuration.

### ORM

Use Sequelize or Prisma.

Implement:

- Models
- Associations
- One-to-One relationships
- One-to-Many relationships
- Many-to-One relationships
- Many-to-Many relationships
- Transactions
- Pagination
- Sorting
- Filtering
- Raw queries
- Entity mapping
- Model validation
- Soft deletion where appropriate

### Raw SQL

Use raw SQL for:

- Complex joins
- Stored procedures
- Reporting queries
- Advanced aggregations
- Window functions
- CTEs
- Bulk operations

Use parameterized SQL for all dynamic values.

---

## 8. MySQL Advanced Database Components

Demonstrate practical usage of MySQL features.

### Stored Procedures

Create or reuse stored procedures for:

- Monthly payroll processing
- Leave balance calculation
- Monthly attendance summary
- Employee project allocation summary
- Timesheet summary
- Employee exit settlement summary

Invoke stored procedures using mysql2 or ORM-supported raw query methods.

### Functions

Create or reuse functions for:

- Working days calculation
- Leave duration calculation
- Employee tenure calculation
- Overtime calculation where suitable

### Views

Create or reuse views for:

- Employee directory
- Employee department details
- Employee salary summary
- Monthly attendance summary
- Employee leave summary
- Project employee allocation
- Timesheet summary

Ensure sensitive information is not exposed through unrestricted views.

### Triggers

Create or reuse appropriate triggers for:

- Audit history
- Salary revision history
- Employee status history
- Leave balance transaction history

Avoid using triggers for complex business workflows that should be handled by application services.

Do not recreate existing stored procedures, functions, views, or triggers unnecessarily.

---

## 9. Express.js Request Pipeline and Middleware

Implement the complete Express.js request pipeline.

Request flow:

Client → API Gateway → Authentication Middleware → Request Validation Middleware → Authorization Middleware → Controller → Service → Repository → MySQL

Implement:

- Express application
- Express Router
- Middleware
- Error-handling middleware
- Request parsing
- Response handling
- Route parameters
- Query parameters
- Request body
- Request headers
- Custom middleware
- Authentication middleware
- Authorization middleware
- Request logging middleware
- Correlation ID middleware
- Validation middleware
- File upload middleware
- Rate-limiting middleware

Create reusable middleware for:

- Request logging
- Correlation ID
- JWT authentication
- Role authorization
- Permission authorization
- Request validation
- Error handling
- Security headers

Do not implement business logic inside middleware.

---

## 10. Node.js Core Concepts

Demonstrate practical usage of Node.js concepts.

Implement:

- Node.js runtime
- Event loop
- Call stack
- Callback queue
- Microtask queue
- Event-driven architecture
- EventEmitter
- Buffer
- Streams
- Readable streams
- Writable streams
- Transform streams
- File system operations
- Path module
- Process module
- Environment variables
- Module system
- CommonJS where appropriate
- ES Modules
- Async programming
- Promise handling
- Error handling
- Worker Threads where appropriate
- Cluster concepts where applicable

Use actual HR application scenarios.

Do not create unrelated sample applications.

---

## 11. JavaScript and TypeScript Concepts

Use TypeScript throughout the application.

Demonstrate:

- Interfaces
- Types
- Classes
- Abstract classes
- Generics
- Enums
- Union types
- Intersection types
- Type guards
- Optional properties
- Readonly properties
- Utility types
- Decorators where appropriate
- Async functions
- Promises
- Generators where appropriate
- Higher-order functions
- Functional programming
- Array methods
- Object manipulation
- Map
- Set
- WeakMap
- WeakSet
- Error classes
- Optional chaining
- Nullish coalescing
- Destructuring
- Spread and rest operators

Use these concepts in real business logic.

---

## 12. Asynchronous Programming

Implement asynchronous programming using:

- Callbacks where appropriate
- Promises
- async/await
- Promise.all()
- Promise.allSettled()
- Promise.race()
- Promise.any()
- Promise chaining
- Error handling
- Async iteration
- Event-driven processing

Implement practical use cases:

- Retrieve employee profile and organization details concurrently.
- Retrieve employee leave balance and attendance summary concurrently.
- Generate payroll data from multiple service responses.
- Retrieve project allocation and timesheet summary concurrently.
- Process independent report sections asynchronously.
- Send notifications asynchronously.
- Process Kafka events asynchronously.

Use Promise.all or Promise.allSettled where appropriate.

Handle errors and timeouts properly.

Avoid blocking the Node.js event loop with CPU-intensive operations.

Use Worker Threads for suitable CPU-intensive operations such as large report calculations or document processing where appropriate.

---

## 13. Synchronous Service-to-Service Communication

Implement synchronous communication using REST APIs.

Use Axios or native Node.js HTTP client.

Implement:

- GET
- POST
- PUT
- PATCH
- DELETE
- Request headers
- Request body
- Query parameters
- Path parameters
- Request timeout
- Retry configuration
- Error handling
- Authentication header propagation
- Correlation ID propagation

Implement service communication for:

- Employee Service → Organization Service
- Leave Service → Employee Service
- Attendance Service → Holiday Service
- Payroll Service → Employee Service
- Payroll Service → Attendance Service
- Payroll Service → Leave Service
- Timesheet Service → Project Service
- Exit Service → Employee Service

Use environment-based service URLs.

Do not hardcode service URLs in business logic.

---

## 14. Apache Kafka

Implement Kafka-based asynchronous communication between microservices.

Create appropriate Kafka topics.

Suggested topics:

- employee.created
- employee.updated
- employee.terminated
- leave.applied
- leave.approved
- leave.rejected
- leave.cancelled
- attendance.checked-in
- attendance.checked-out
- attendance.corrected
- payroll.processed
- payslip.generated
- tax.declaration.submitted
- performance.review.submitted
- timesheet.submitted
- timesheet.approved
- resignation.submitted
- employee.exited
- notification.requested

For each event, create:

- Event DTO
- Producer
- Consumer
- Topic configuration
- Event payload
- Event metadata
- Event timestamp
- Event ID
- Correlation ID
- Employee ID where applicable
- Event version

Implement:

- Kafka producer
- Kafka consumer
- Consumer groups
- Partitioning
- Offset management
- Error handling
- Retry topics
- Dead-letter topics
- Idempotent event processing
- Duplicate event prevention
- JSON message format
- Event serialization
- Event deserialization

Use Kafka for notifications, employee lifecycle events, payroll events, and other asynchronous workflows.

Implement the transactional outbox pattern for important business events where appropriate.

Create APIs to view relevant business event history and Kafka topic information.

Do not create a Kafka monitoring dashboard.

---

## 15. Redis

Implement Redis for practical caching and distributed operations.

Use Redis for:

- Employee directory caching
- Employee profile caching
- Organization structure caching
- Holiday calendar caching
- Leave balance caching
- Frequently accessed reference data
- JWT token invalidation
- Refresh token storage
- Login attempt tracking
- Rate limiting
- Distributed locking where appropriate
- Temporary verification tokens
- Notification deduplication

Demonstrate:

- Redis client configuration
- Redis data structures
- Cache key design
- TTL
- Cache invalidation
- Redis serialization
- Distributed lock handling
- Cache management

Implement proper cache eviction when employee, leave, payroll, or organization data changes.

Do not cache sensitive payroll or employee information without appropriate access controls.

---

## 16. Validation, Serialization, and Mapping

Implement complete request validation and DTO mapping.

### Validation

Use a suitable validation library such as Zod, Joi, or express-validator.

Implement:

- Required fields
- String validation
- Number validation
- Date validation
- Email validation
- Enum validation
- Nested object validation
- Array validation
- Custom validation
- Business rule validation

Create custom validators for:

- Leave date range
- Leave overlap
- Employee ID validity
- Timesheet date range
- Salary component validation
- Resignation date validation
- Project allocation percentage

### Serialization

Implement:

- JSON serialization
- JSON deserialization
- Date serialization
- Enum serialization
- Null handling
- Response transformation
- Sensitive field exclusion

### Mapping

Create:

- Request DTOs
- Response DTOs
- Database model mapping
- Entity-to-DTO mapping
- DTO-to-entity mapping
- Nested DTO mapping
- Collection mapping
- Partial update mapping

Never expose raw database models directly from controllers.

---

## 17. Security

Implement authentication and authorization.

Features:

- JWT authentication
- Access tokens
- Refresh tokens
- Password hashing using bcrypt
- Role-based access control
- Permission-based access control
- Authentication middleware
- Authorization middleware
- CORS
- Secure HTTP headers
- Input validation
- Secure file access
- Sensitive data masking
- Password policy
- Account lockout

Implement authorization rules for:

- Employees accessing their own profiles
- Employees accessing their own payslips
- Managers accessing team information
- Managers approving leave
- HR administrators managing employees
- Payroll administrators processing payroll
- Finance administrators accessing tax and payroll information
- Project managers managing project assignments

Prevent unauthorized access to salary, tax, bank, and personal employee information.

Do not store passwords, JWT secrets, database passwords, or Kafka credentials in source code.

Use environment variables and local configuration files excluded from Git.

---

## 18. SQL Injection Prevention

Implement SQL injection prevention throughout the project.

Mandatory rules:

- Use parameterized queries.
- Use prepared statements.
- Use mysql2 parameter binding.
- Use ORM parameter binding.
- Avoid string concatenation for SQL queries.
- Validate dynamic sorting fields against an allowlist.
- Validate dynamic table or column names where dynamic SQL is unavoidable.
- Use least-privilege database users.
- Do not expose database exception details to clients.

Use safe SQL practices for all database operations.

---

## 19. Logging and Exception Handling

Implement centralized and service-specific logging.

Use a suitable logging library such as Winston or Pino.

Implement:

- Request logging
- Response status logging
- Correlation ID
- User ID logging where appropriate
- Service-to-service request logging
- Kafka producer logging
- Kafka consumer logging
- Business workflow logging
- Exception logging
- Database operation logging with sensitive data protection

Do not log:

- Passwords
- JWT tokens
- Refresh tokens
- Bank account numbers
- Tax identifiers
- Sensitive employee information
- Full salary details unnecessarily

Create:

- Global error handler
- Custom business exceptions
- Resource-not-found exceptions
- Validation exceptions
- Unauthorized exceptions
- Forbidden exceptions
- Conflict exceptions
- Standard API error format

Use appropriate HTTP status codes.

---

## 20. API Design

Create REST APIs following standard REST conventions.

Use:

- GET
- POST
- PUT
- PATCH
- DELETE

Implement:

- API versioning
- Pagination
- Sorting
- Filtering
- Search
- Request validation
- Response DTOs
- Standard response formats
- Error response formats
- Idempotency for critical operations where appropriate

Suggested API structure:

`/api/v1/auth`

`/api/v1/employees`

`/api/v1/organization`

`/api/v1/leaves`

`/api/v1/attendance`

`/api/v1/holidays`

`/api/v1/payroll`

`/api/v1/tax`

`/api/v1/performance`

`/api/v1/customers`

`/api/v1/projects`

`/api/v1/timesheets`

`/api/v1/exit`

`/api/v1/documents`

`/api/v1/notifications`

`/api/v1/reports`

---

## 21. Employee Dashboard APIs

Create a dashboard aggregation API.

Example:

`GET /api/v1/dashboard/employee`

The response should contain:

- Employee profile summary
- Leave balance
- Upcoming holidays
- Attendance summary
- Recent timesheets
- Latest payslip information
- Pending approvals
- Performance review status
- Upcoming company events where available

Use asynchronous HTTP requests to retrieve data from multiple microservices concurrently.

Implement a separate manager dashboard containing:

- Team members
- Pending leave approvals
- Team attendance summary
- Pending timesheet approvals
- Upcoming employee reviews
- Team project allocation

---

## 22. Audit History

Implement business audit history for important operations.

Track:

- Employee profile changes
- Salary revisions
- Leave approval history
- Attendance corrections
- Tax declaration changes
- Performance review updates
- Project allocation changes
- Timesheet approval history
- Exit workflow changes

Audit records should include:

- Entity ID
- Action
- Previous value where appropriate
- New value where appropriate
- User ID
- Timestamp
- Correlation ID

Protect audit history from unauthorized modification.

---

## 23. Docker and Local Infrastructure

Create Docker Compose configuration for:

- Kafka
- Kafka UI
- Redis
- API Gateway
- All Node.js microservices

**Do not create a new MySQL container.**

Use the existing MySQL server and databases.

Configure the Node.js services to connect to the existing MySQL server using the previously shared credentials.

Provide:

- Dockerfiles
- Docker Compose
- Environment variable configuration
- Kafka configuration
- Redis configuration
- Service startup dependencies
- Application configuration

Ensure the application can run locally without Kubernetes.

---

## 24. Project Structure

Use a clean TypeScript multi-service structure.

Suggested structure:

hr-portal-node/
├── package.json
├── tsconfig.json
├── docker-compose.yml
├── .env.example
├── .gitignore
├── api-gateway/
├── auth-service/
├── employee-service/
├── organization-service/
├── leave-service/
├── attendance-service/
├── holiday-service/
├── payroll-service/
├── tax-service/
├── performance-service/
├── project-service/
├── timesheet-service/
├── exit-service/
├── document-service/
├── notification-service/
├── reporting-service/
├── common-library/
└── infrastructure/

Each microservice should follow a layered structure:

- controllers
- services
- repositories
- models
- entities
- dto
- validators
- middleware
- routes
- config
- exceptions
- clients
- events
- producers
- consumers
- utils

Use common-library only for genuinely reusable technical components.

Do not place business entities or business logic from one microservice into another microservice's module.

---

## 25. Implementation Approach

Implement the project in a structured manner.

### Phase 1: Existing Database Inspection

- Inspect the existing MySQL server.
- Retrieve the previously shared connection configuration.
- Identify existing HR databases.
- Inspect existing tables and relationships.
- Identify existing stored procedures, functions, views, and triggers.
- Map existing databases to microservices.
- Confirm compatibility with the Java HR Portal schema.
- Do not create duplicate databases.

### Phase 2: Foundation

- Create TypeScript multi-service project.
- Configure Node.js.
- Configure Express.js.
- Create common-library.
- Configure MySQL connection pools.
- Configure Kafka.
- Configure Redis.
- Create API Gateway.

### Phase 3: Core HR

- Authentication Service
- Employee Service
- Organization Service
- Holiday Service
- Leave Service
- Attendance Service

### Phase 4: Payroll and Finance

- Payroll Service
- Tax Management Service
- Payslip generation
- Tax declarations
- Income tax statements

### Phase 5: Projects and Performance

- Customer Management
- Project Management
- Timesheet Management
- Performance Reviews
- Self-Evaluation Forms

### Phase 6: Employee Lifecycle

- Document Management
- Exit Management
- Resignation
- Exit Interview
- Full and Final Settlement

### Phase 7: Integration

- Kafka event integration
- Synchronous service communication
- Redis caching
- Employee dashboard
- Manager dashboard
- Reporting Service

### Phase 8: Finalization

- Complete all APIs.
- Complete database integration.
- Complete Kafka integration.
- Complete security.
- Complete application configuration.
- Complete Docker configuration.
- Ensure all services can start and operate locally.

---

## 26. Final Requirements

The final application must be a fully functional HR Portal backend using Node.js and Express.js.

Ensure:

- All listed microservices are implemented.
- All major HR modules have working APIs.
- Existing Java HR Portal databases are reused.
- Existing MySQL data is preserved.
- No duplicate HR databases are created.
- No destructive database migrations are executed.
- Java and Node.js applications remain compatible with the shared database schema.
- Kafka is used for asynchronous business communication.
- REST APIs are used for synchronous service communication.
- Redis is used for appropriate caching and distributed operations.
- MySQL stored procedures, functions, views, and triggers are used or reused.
- Node.js asynchronous programming is implemented in practical scenarios.
- Express middleware and request pipeline components are implemented.
- SQL injection prevention is applied.
- Authentication and authorization are implemented.
- Sensitive employee and payroll data are protected.
- All APIs have proper validation and exception handling.
- The project can be started using Docker Compose without creating a new MySQL server.

**Do not create any test cases, testing-related files, monitoring components, or documentation files.**

Start by inspecting the existing repository and the MySQL databases created by the previous Java HR Portal project.

If the repository is empty, create the complete project structure. If it already contains code, preserve existing functionality and integrate the HR Portal implementation without unnecessarily deleting or replacing existing files.

Do not stop after generating the architecture or empty service skeletons. Implement the actual application code, database integration, Kafka integrations, Redis integrations, REST APIs, and business workflows.

Work through the implementation phases systematically, ensuring the Node.js application reuses the existing Java HR Portal databases and remains compatible with the existing data.
