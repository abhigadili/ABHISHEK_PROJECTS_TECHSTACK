# Claude Code Prompt: Complete HR Portal API Using .NET and Microservices

## 1. Project Overview

Create a complete, enterprise-level **HR Portal Backend API using C#, .NET 10, ASP.NET Core, and Microservices architecture**.

The application should provide all major HR functionalities required by employees, managers, HR administrators, payroll administrators, finance teams, and project managers.

Build a fully functional backend application with:

- C#
- Latest stable .NET SDK compatible with the development environment
- ASP.NET Core
- ASP.NET Core Web API
- ASP.NET Core MVC
- REST APIs
- Microservices architecture
- Entity Framework
- Entity Framework Core
- ADO.NET
- MySQL
- MySqlConnector
- EF Core MySQL provider
- LINQ
- Collections
- Generics
- Delegates and Events
- Async/Await
- Task Parallel Library
- Threading and Concurrency
- Kafka
- Redis
- Synchronous and asynchronous communication
- HttpClient
- Dependency Injection
- Middleware and Filters
- API Gateway
- Authentication and Authorization
- JWT
- OAuth 2.0 concepts where appropriate
- Security
- Design Patterns
- Configuration Management
- Database Migrations
- Validation
- Serialization and Deserialization
- Object Mapping
- Logging
- SQL Injection Prevention
- MySQL Stored Procedures
- MySQL Functions
- MySQL Views
- MySQL Triggers
- Docker and Docker Compose

Do not create a simple CRUD-only application. Implement realistic HR business workflows with proper relationships between microservices.

## 2. Project Location

Create the entire project at the following location:

`~/Documents/PROJECTS_TECKSTACK/DotNet_Projects/HR_Portal_API`

On Ubuntu, resolve the home directory using the current user's home directory.

Requirements:

- Create the directory if it does not exist.
- Initialize the complete .NET solution inside this directory.
- Keep all microservices, shared libraries, configurations, and infrastructure files inside this project directory.
- Do not create project files in unrelated directories.
- Do not overwrite unrelated existing files.
- If the directory already contains a project, inspect it before making changes.
- Create a root-level solution file named `HRPortal.sln`.

## 3. Important Project Restrictions

Follow these requirements throughout the project.

1. Do not write any test cases.
2. Do not create unit tests, integration tests, API tests, or end-to-end tests.
3. Do not create testing-related projects or files.
4. Do not create test scripts or testing documentation.
5. Do not implement monitoring or observability components.
6. Do not integrate Prometheus, Grafana, OpenTelemetry, Jaeger, Zipkin, or similar monitoring tools.
7. Do not create monitoring dashboards.
8. Do not create README files or technical documentation.
9. Do not create documentation folders or documentation files.
10. Do not leave TODO comments for required functionality.
11. Do not implement business logic inside controllers.
12. Do not create one monolithic ASP.NET Core application.
13. Do not create a new MySQL server.
14. Do not create duplicate HR databases when existing databases are available.
15. Do not drop, truncate, or overwrite existing databases or tables.
16. Do not use mock implementations for required business workflows.

The application must be functional and runnable without any testing or monitoring infrastructure.

## 4. Existing MySQL Server and Database Reuse

**Use the existing MySQL server, credentials, and databases created by the previous Java HR Portal project.**

The MySQL connection credentials have already been shared in previous requests.

Follow these requirements:

- Reuse the previously shared MySQL host, port, username, and password.
- Reuse the existing MySQL server.
- Do not install or create another MySQL server.
- Do not create a separate set of HR databases for the .NET application.
- Inspect the existing databases, tables, columns, relationships, indexes, stored procedures, functions, views, and triggers before implementation.
- Reuse existing tables and data wherever applicable.
- Identify the database corresponding to each microservice.
- Ensure the .NET application is compatible with the existing Java application's database structure.
- Preserve existing table names, column names, primary keys, and relationships.
- Do not unnecessarily rename or recreate existing database objects.
- Do not execute destructive EF Core migrations.
- If additional tables or columns are required, create only missing schema elements using safe, non-destructive migrations.
- Ensure Java and .NET applications can continue accessing the same HR data without schema conflicts.
- Reuse previously shared credentials from available configuration files or environment variables.
- Never hardcode credentials in source code.
- Do not expose database credentials in logs or API responses.
- If the previously shared credentials are not accessible from the current environment, ask for the missing connection details instead of inventing them.

### Existing databases to reuse

Reuse the existing databases created by the Java HR Portal project, including:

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

Inspect the actual MySQL server and confirm which databases exist before configuring the application.

Do not assume every database or table exists exactly as listed above.

## 5. Technology Stack

### Core .NET

- C#
- .NET 10
- .NET SDK
- CLR
- CTS
- CLS
- Assemblies
- Namespaces
- Classes and Objects
- Interfaces
- Abstract Classes
- Inheritance
- Polymorphism
- Encapsulation
- Generics
- Delegates
- Events
- Lambda Expressions
- Extension Methods
- Attributes
- Reflection
- Records
- Nullable Reference Types
- Pattern Matching
- Exception Handling

### ASP.NET Core

- ASP.NET Core Web API
- ASP.NET Core MVC
- ASP.NET Core Routing
- Minimal APIs where appropriate
- Controllers
- Action Methods
- Model Binding
- Model Validation
- Middleware
- Filters
- Dependency Injection
- Configuration
- Options Pattern
- Logging
- Authentication
- Authorization
- Exception Handling
- API Versioning
- CORS
- Content Negotiation
- Serialization

### Database and ORM

- Entity Framework
- Entity Framework Core
- ADO.NET
- MySqlConnector
- EF Core MySQL provider
- DbContext
- DbSet
- LINQ to Entities
- LINQ to Objects
- Raw SQL
- Stored Procedures
- Database Transactions
- Migrations
- Repository Pattern where appropriate

Use EF Core for primary ORM operations and ADO.NET for appropriate low-level database operations.

### Infrastructure

- Apache Kafka
- Redis
- HttpClient
- IHttpClientFactory
- Docker
- Docker Compose
- Maven is not applicable
- NuGet
- Swagger / OpenAPI

## 6. Microservices Architecture

Create the following independent microservices.

### 6.1 API Gateway

Service name: `HR.ApiGateway`

Responsibilities:

- Single entry point for frontend requests
- Route requests to appropriate microservices
- JWT authentication validation
- Request header propagation
- Correlation ID generation and propagation
- CORS configuration
- Centralized routing
- Request logging
- Gateway-level authorization
- Redis-based rate limiting

Use **YARP (Yet Another Reverse Proxy)** or an appropriate ASP.NET Core API Gateway implementation.

Configure routes and destinations through configuration files.

### 6.2 Authentication Service

Service name: `HR.AuthService`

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

### 6.3 Employee Service

Service name: `HR.EmployeeService`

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

### 6.4 Organization Service

Service name: `HR.OrganizationService`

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

### 6.5 Leave Management Service

Service name: `HR.LeaveService`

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

### 6.6 Attendance Service

Service name: `HR.AttendanceService`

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

### 6.7 Holiday Service

Service name: `HR.HolidayService`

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

### 6.8 Payroll Service

Service name: `HR.PayrollService`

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

### 6.9 Tax Management Service

Service name: `HR.TaxService`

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

### 6.10 Performance Management Service

Service name: `HR.PerformanceService`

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

### 6.11 Project Management Service

Service name: `HR.ProjectService`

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

### 6.12 Timesheet Service

Service name: `HR.TimesheetService`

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

### 6.13 Exit Management Service

Service name: `HR.ExitService`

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

### 6.14 Document Management Service

Service name: `HR.DocumentService`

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

Store file metadata in MySQL and actual files in configurable file storage.

### 6.15 Notification Service

Service name: `HR.NotificationService`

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

### 6.16 Reporting Service

Service name: `HR.ReportingService`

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

## 7. Entity Framework and Entity Framework Core

Implement comprehensive ORM functionality.

Demonstrate:

- Entity Framework concepts
- Entity Framework Core
- DbContext
- DbSet
- Entity Configuration
- Fluent API
- Data Annotations
- Code First
- Database First
- Reverse Engineering existing MySQL schemas
- LINQ to Entities
- Navigation Properties
- One-to-One relationships
- One-to-Many relationships
- Many-to-Many relationships
- Owned Entities
- Value Converters
- Shadow Properties
- Global Query Filters
- Change Tracking
- No Tracking Queries
- Eager Loading
- Explicit Loading
- Lazy Loading where appropriate
- Include
- ThenInclude
- Raw SQL queries
- ExecuteSqlRaw
- ExecuteSqlInterpolated
- Stored procedure integration
- Transactions
- Optimistic Concurrency
- Row Versioning where supported
- Pagination
- Sorting
- Projections
- Compiled Queries
- Query Splitting
- Interceptors
- SaveChanges overrides
- Entity lifecycle
- Repository Pattern
- Unit of Work Pattern

Use EF Core as the primary ORM.

Avoid N+1 query problems.

Do not return EF entities directly from API controllers.

## 8. ADO.NET and MySQL

Demonstrate practical ADO.NET usage.

Implement:

- MySqlConnection
- MySqlCommand
- MySqlDataReader
- MySqlDataAdapter where appropriate
- MySqlParameter
- ExecuteReader
- ExecuteScalar
- ExecuteNonQuery
- ExecuteStoredProcedure
- Parameterized queries
- Batch operations
- Transactions
- Connection pooling

Use ADO.NET for suitable low-level database operations and stored procedure integration.

Use parameterized queries to prevent SQL injection.

## 9. MySQL Advanced Database Components

Reuse existing MySQL database objects wherever available.

### Stored Procedures

Use or create procedures for:

- Monthly payroll processing
- Leave balance calculation
- Monthly attendance summary
- Employee project allocation summary
- Timesheet summary
- Employee exit settlement summary

### Functions

Use or create functions for:

- Working days calculation
- Leave duration calculation
- Employee tenure calculation
- Overtime calculation

### Views

Use or create views for:

- Employee directory
- Employee department details
- Employee salary summary
- Monthly attendance summary
- Employee leave summary
- Project employee allocation
- Timesheet summary

### Triggers

Use or create appropriate triggers for:

- Audit history
- Salary revision history
- Employee status history
- Leave balance transaction history

Do not recreate existing database objects unnecessarily.

Avoid triggers for complex business workflows that should be managed by application services.

## 10. LINQ

Demonstrate the complete LINQ functionality using real HR business scenarios.

Implement:

- LINQ to Objects
- LINQ to Entities
- Query Syntax
- Method Syntax
- Where
- Select
- SelectMany
- Join
- GroupJoin
- GroupBy
- OrderBy
- OrderByDescending
- ThenBy
- ThenByDescending
- Distinct
- DistinctBy
- Union
- Intersect
- Except
- Any
- All
- Contains
- First
- FirstOrDefault
- Single
- SingleOrDefault
- Last
- LastOrDefault
- ElementAt
- Skip
- Take
- SkipWhile
- TakeWhile
- Count
- LongCount
- Sum
- Average
- Min
- Max
- Aggregate
- ToList
- ToArray
- ToDictionary
- ToLookup
- AsEnumerable
- AsQueryable
- Cast
- OfType
- DefaultIfEmpty
- Append
- Prepend
- Chunk
- Zip
- GroupBy with multiple keys
- Left Outer Join
- Inner Join
- Group Join

Use real HR business scenarios:

- Employees grouped by department
- Salary totals by department
- Average salary by designation
- Employees sorted by joining date
- Leave applications grouped by status
- Attendance summaries
- Timesheet hours grouped by project
- Employee performance summaries
- Project allocation reports
- Employees with no assigned projects

Use efficient server-side LINQ queries where working with EF Core.

Avoid loading entire database tables into memory unnecessarily.

## 11. C# Collections

Demonstrate practical usage of the complete C# Collections ecosystem.

### Non-Generic Collections

- Array
- ArrayList
- Hashtable
- SortedList
- Stack
- Queue
- BitArray

### Generic Collections

- List<T>
- Dictionary<TKey,TValue>
- HashSet<T>
- SortedSet<T>
- SortedDictionary<TKey,TValue>
- SortedList<TKey,TValue>
- Stack<T>
- Queue<T>
- LinkedList<T>

### Concurrent Collections

- ConcurrentDictionary<TKey,TValue>
- ConcurrentQueue<T>
- ConcurrentStack<T>
- ConcurrentBag<T>
- BlockingCollection<T>

### Additional Concepts

- IEnumerable<T>
- IEnumerator<T>
- ICollection<T>
- IList<T>
- IDictionary<TKey,TValue>
- IReadOnlyCollection<T>
- IReadOnlyList<T>
- Immutable Collections
- Collection Initializers
- Collection Expressions
- Comparers
- Equality Comparers
- Custom Collections

Use meaningful HR scenarios.

## 12. Async Programming, Threading, and Concurrency

Implement practical asynchronous and concurrent programming.

Demonstrate:

- async
- await
- Task
- Task<T>
- Task.WhenAll
- Task.WhenAny
- Task.Run
- ValueTask
- CancellationToken
- CancellationTokenSource
- Parallel
- Parallel.For
- Parallel.ForEach
- Parallel LINQ
- Thread
- ThreadPool
- Lock
- Monitor
- Mutex
- Semaphore
- SemaphoreSlim
- ReaderWriterLockSlim
- Interlocked
- Volatile
- Concurrent Collections
- ConcurrentDictionary
- BackgroundService
- IHostedService
- Channels where appropriate
- Async streams
- IAsyncEnumerable<T>
- ConfigureAwait where appropriate
- Task scheduling
- Race conditions
- Deadlocks
- Thread safety
- Synchronization
- CPU-bound vs I/O-bound operations

Implement real use cases:

- Retrieve employee profile and organization information concurrently.
- Retrieve leave balance and attendance summary concurrently.
- Generate payroll information from multiple service responses.
- Retrieve project allocation and timesheet summaries concurrently.
- Generate reports using parallel processing where appropriate.
- Process independent notification tasks asynchronously.

Avoid blocking ASP.NET Core request threads with unnecessary synchronous operations.

Do not create uncontrolled threads for every API request.

Use BackgroundService for suitable background business processing, not monitoring.

## 13. ASP.NET Core Middleware, Filters, and Request Pipeline

Implement the complete ASP.NET Core request pipeline.

Demonstrate:

- Kestrel
- HTTP Request Pipeline
- Middleware
- Custom Middleware
- Built-in Middleware
- Use
- Run
- Map
- MapWhen
- UseWhen
- RequestDelegate
- HttpContext
- HttpRequest
- HttpResponse
- Endpoint Routing
- Routing Middleware
- Authentication Middleware
- Authorization Middleware
- Exception Handling Middleware
- CORS Middleware
- Static Files Middleware
- Session Middleware where appropriate

Implement MVC Filters:

- Authorization Filters
- Resource Filters
- Action Filters
- Exception Filters
- Result Filters
- IAsyncActionFilter
- IExceptionFilter
- Custom Action Filters

Implement:

- Global filters
- Controller-level filters
- Action-level filters
- Dependency-injected filters

Create custom middleware for:

- Request logging
- Correlation ID
- Request header validation
- Exception handling
- Security-related processing

Explain the difference through actual implementation of middleware and filters in the application code.

## 14. Dependency Injection

Demonstrate:

- IoC
- DI
- IServiceCollection
- IServiceProvider
- Constructor Injection
- Transient Lifetime
- Scoped Lifetime
- Singleton Lifetime
- Service Registration
- Interface-based injection
- Multiple implementations
- Keyed Services where appropriate
- Factory-based registration
- Options Pattern
- IOptions
- IOptionsSnapshot
- IOptionsMonitor
- Service Scopes
- Custom Service Providers where appropriate

Prefer constructor injection.

Avoid service locator patterns and unnecessary service provider access.

## 15. ASP.NET Core MVC and Web API

Demonstrate:

- MVC Architecture
- Controllers
- Models
- Views concepts where applicable
- Web API Controllers
- ApiController
- Routing
- Attribute Routing
- Conventional Routing
- Model Binding
- Model Validation
- Action Results
- IActionResult
- ActionResult<T>
- Ok
- CreatedAtAction
- NoContent
- BadRequest
- NotFound
- Unauthorized
- Forbid
- Conflict
- ModelState
- Content Negotiation
- API Versioning
- Minimal APIs where useful

Use REST conventions for all APIs.

Keep controllers thin and move business logic to service classes.

## 16. Synchronous and Asynchronous Service Communication

Implement synchronous service-to-service communication using HttpClient.

Demonstrate:

- HttpClient
- IHttpClientFactory
- Typed Clients
- Named Clients
- HttpRequestMessage
- HttpResponseMessage
- GetAsync
- PostAsync
- PutAsync
- PatchAsync
- DeleteAsync
- SendAsync
- Request headers
- Authentication headers
- Timeout
- CancellationToken
- JSON serialization
- Error handling
- Retry policies where appropriate

Implement service communication:

- Employee Service → Organization Service
- Leave Service → Employee Service
- Attendance Service → Holiday Service
- Payroll Service → Employee Service
- Payroll Service → Attendance Service
- Payroll Service → Leave Service
- Timesheet Service → Project Service
- Exit Service → Employee Service

Use environment-based service URLs.

Implement asynchronous HTTP requests using HttpClient.

Do not create unnecessary blocking calls.

## 17. Apache Kafka

Implement Kafka-based asynchronous communication between microservices.

Create topics:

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

Implement:

- Kafka Producer
- Kafka Consumer
- Kafka Topics
- Consumer Groups
- Partitions
- Offset Management
- Event DTOs
- Event Serialization
- Event Deserialization
- Retry Handling
- Dead Letter Topics
- Idempotent Event Processing
- Duplicate Event Prevention
- Event Versioning
- Correlation IDs
- Transactional Outbox Pattern where appropriate

Use Kafka for:

- Employee lifecycle events
- Leave workflows
- Payroll events
- Timesheet events
- Notification workflows
- Exit management events

Use a suitable .NET Kafka client such as Confluent.Kafka.

Create APIs to view relevant business event history and topic information.

Do not create Kafka monitoring dashboards.

## 18. Redis

Implement Redis for caching and distributed operations.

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

- StackExchange.Redis
- IDistributedCache
- Redis connection configuration
- Cache keys
- TTL
- Cache invalidation
- Distributed locking
- Serialization
- Cache-aside pattern

Implement cache eviction when employee, leave, payroll, or organization data changes.

## 19. Authentication and Authorization

Implement ASP.NET Core Security.

Features:

- JWT authentication
- Access tokens
- Refresh tokens
- Password hashing
- Role-based authorization
- Claims-based authorization
- Policy-based authorization
- Permission-based authorization
- Authentication handlers
- Authorization handlers
- [Authorize]
- [AllowAnonymous]
- Role-based policies
- Claims
- ClaimsPrincipal
- ClaimsIdentity
- SecurityContext
- Secure HTTP headers
- CORS
- CSRF protection appropriate to the authentication model
- Password policies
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

Protect bank details, salary information, tax details, and employee personal information.

Never hardcode JWT secrets or passwords.

## 20. Design Patterns

Implement practical design patterns throughout the project.

Demonstrate:

### Creational Patterns

- Singleton
- Factory Method
- Abstract Factory
- Builder
- Prototype where appropriate

### Structural Patterns

- Adapter
- Decorator
- Facade
- Proxy
- Composite

### Behavioral Patterns

- Strategy
- Observer
- Mediator
- Command
- Chain of Responsibility
- Template Method
- State
- Specification

### Enterprise Application Patterns

- Repository
- Unit of Work
- Dependency Injection
- CQRS where appropriate
- Domain Events
- Outbox Pattern
- API Gateway
- Saga Pattern where appropriate

Use actual HR business scenarios instead of creating unrelated pattern examples.

Avoid overengineering and unnecessary abstraction.

## 21. Configuration Management

Implement:

- appsettings.json
- appsettings.Development.json
- Environment Variables
- IConfiguration
- IOptions
- IOptionsSnapshot
- IOptionsMonitor
- Connection Strings
- Logging Configuration
- Kafka Configuration
- Redis Configuration
- Service URLs
- JWT Configuration
- Feature Flags where appropriate

Never commit real credentials.

Create an `.env.example` file with placeholder values.

Use environment-specific configuration.

## 22. Validation, Serialization, and Mapping

Implement:

### Validation

- Data Annotations
- Required
- StringLength
- MinLength
- MaxLength
- Range
- RegularExpression
- EmailAddress
- Compare
- Custom Validation Attributes
- IValidatableObject
- FluentValidation

Create custom validation for:

- Leave date range
- Leave overlap
- Employee ID validity
- Timesheet date range
- Salary component validation
- Resignation date validation
- Project allocation percentage

### Serialization

Use System.Text.Json for:

- JSON serialization
- JSON deserialization
- Custom converters
- Enum conversion
- Date conversion
- Null handling
- Naming policies
- Custom serialization
- Sensitive property exclusion

### Mapping

Use AutoMapper or Mapster where appropriate.

Implement:

- Request DTOs
- Response DTOs
- Entity-to-DTO mapping
- DTO-to-entity mapping
- Nested mapping
- Collection mapping
- Enum mapping
- Partial update mapping

Never expose EF Core entities directly from API controllers.

## 23. SQL Injection Prevention

Implement SQL injection prevention throughout the application.

Mandatory rules:

- Use EF Core parameterized queries.
- Use ADO.NET parameters.
- Use MySqlParameter.
- Use FromSqlInterpolated where appropriate.
- Avoid unsafe raw SQL string concatenation.
- Validate dynamic sorting fields against an allowlist.
- Validate dynamic table or column names where dynamic SQL is unavoidable.
- Use least-privilege database users.
- Do not expose database exception details to clients.

## 24. Logging and Exception Handling

Implement centralized and service-specific logging.

Use:

- Microsoft.Extensions.Logging
- Serilog where appropriate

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

Implement:

- Global exception handling middleware
- Custom business exceptions
- Resource-not-found exceptions
- Validation exceptions
- Unauthorized exceptions
- Forbidden exceptions
- Conflict exceptions
- Standard API error response

Use appropriate HTTP status codes.

## 25. API Design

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

Suggested API routes:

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

## 26. Employee Dashboard APIs

Create an employee dashboard aggregation API.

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

Use HttpClient and Task.WhenAll to retrieve information from multiple microservices concurrently.

Create a manager dashboard containing:

- Team members
- Pending leave approvals
- Team attendance summary
- Pending timesheet approvals
- Upcoming employee reviews
- Team project allocation

## 27. Audit History

Implement business audit history for:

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

## 28. Docker and Local Infrastructure

Create Docker Compose configuration for:

- Kafka
- Kafka UI
- Redis
- API Gateway
- All microservices

Do not create a new MySQL container.

Use the existing MySQL server and databases.

Configure all .NET services to connect to the existing MySQL server using the previously shared credentials.

Provide:

- Dockerfiles
- Docker Compose
- Environment variable configuration
- Kafka configuration
- Redis configuration
- Service startup dependencies
- Application profiles

Ensure the application can run locally without Kubernetes.

## 29. Project Structure

Use a clean .NET solution structure.

Project root:

`HR_Portal_API/`

Suggested structure:

HR_Portal_API/
├── HRPortal.sln
├── global.json
├── Directory.Build.props
├── Directory.Packages.props
├── .gitignore
├── .env.example
├── docker-compose.yml
├── src/
│   ├── ApiGateway/
│   │   └── HR.ApiGateway/
│   ├── Services/
│   │   ├── Auth/
│   │   │   └── HR.AuthService/
│   │   ├── Employee/
│   │   │   └── HR.EmployeeService/
│   │   ├── Organization/
│   │   │   └── HR.OrganizationService/
│   │   ├── Leave/
│   │   │   └── HR.LeaveService/
│   │   ├── Attendance/
│   │   │   └── HR.AttendanceService/
│   │   ├── Holiday/
│   │   │   └── HR.HolidayService/
│   │   ├── Payroll/
│   │   │   └── HR.PayrollService/
│   │   ├── Tax/
│   │   │   └── HR.TaxService/
│   │   ├── Performance/
│   │   │   └── HR.PerformanceService/
│   │   ├── Project/
│   │   │   └── HR.ProjectService/
│   │   ├── Timesheet/
│   │   │   └── HR.TimesheetService/
│   │   ├── Exit/
│   │   │   └── HR.ExitService/
│   │   ├── Document/
│   │   │   └── HR.DocumentService/
│   │   ├── Notification/
│   │   │   └── HR.NotificationService/
│   │   └── Reporting/
│   │       └── HR.ReportingService/
│   └── BuildingBlocks/
│       └── HR.Common/
├── infrastructure/
│   ├── mysql/
│   ├── kafka/
│   └── redis/
└── scripts/

Each microservice should follow a layered structure:

- Controllers
- Services
- Interfaces
- Repositories
- Entities
- DTOs
- Mappings
- Validators
- Middleware
- Filters
- Configurations
- Exceptions
- Clients
- Events
- Producers
- Consumers
- Extensions
- Utilities

Use common building blocks only for genuinely reusable technical components.

Do not place business entities or business logic from one microservice into another microservice's project.

## 30. Implementation Approach

Implement the project systematically.

### Phase 1: Environment and Existing Database Inspection

- Inspect the existing project directory.
- Check installed .NET SDK versions.
- Inspect the existing MySQL server.
- Retrieve the previously shared connection configuration.
- Identify existing HR databases.
- Inspect existing tables and relationships.
- Inspect existing stored procedures, functions, views, and triggers.
- Map existing databases to microservices.
- Confirm compatibility with the Java HR Portal schema.
- Do not create duplicate databases.

### Phase 2: Solution Foundation

- Create HRPortal.sln.
- Configure the .NET SDK.
- Configure shared build properties.
- Create common building blocks.
- Configure MySQL connection management.
- Configure Kafka.
- Configure Redis.
- Create API Gateway.
- Configure dependency injection.

### Phase 3: Core HR Services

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
- HttpClient communication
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

## 31. Final Requirements

The final application must be a fully functional HR Portal backend using C#, .NET, and ASP.NET Core Microservices.

Ensure:

- All listed microservices are implemented.
- All major HR modules have working APIs.
- Existing Java HR Portal MySQL databases are reused.
- Existing MySQL data is preserved.
- Java and .NET applications remain compatible with the shared database schema.
- EF Core and ADO.NET are demonstrated through real use cases.
- LINQ and C# Collections are used in meaningful business logic.
- Async/Await, Task Parallel Library, threading, and concurrency are implemented in practical scenarios.
- Middleware, MVC filters, and request pipeline components are implemented.
- Kafka is used for asynchronous business communication.
- HttpClient is used for synchronous service-to-service communication.
- Redis is used for appropriate caching and distributed operations.
- MySQL stored procedures, functions, views, and triggers are used or reused.
- Authentication and authorization are implemented.
- SQL injection prevention is applied.
- Design patterns are implemented in meaningful business scenarios.
- Sensitive employee and payroll data are protected.
- All APIs have proper validation and exception handling.
- All microservices can start and operate locally using the provided configuration.
- Docker Compose does not create another MySQL server.

**Do not create test cases, testing-related projects, monitoring components, or documentation files.**

Start by inspecting the existing repository, the specified project location, installed .NET SDK, and MySQL databases created by the previous Java HR Portal project.

Do not stop after generating architecture or empty service skeletons. Implement the actual application code, database integration, Kafka integrations, Redis integrations, REST APIs, and business workflows.

Work through the implementation phases systematically, ensuring that the .NET application reuses the existing Java HR Portal databases and remains compatible with the existing data.

Prioritize complete, functional microservices over generating many incomplete service skeletons.
