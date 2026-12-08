# Project: Student Management System Using ASP.NET Core Microservices

## 1. Objective

Create a complete Student Management System using ASP.NET Core Web API and Microservices Architecture.

The primary objective is to understand and implement real-world Microservices Architecture concepts through a simple business application.

Implement four independent microservices:

1. Student Service
2. Course Service
3. Enrollment Service
4. Notification Service

Use the existing MySQL Server and the following existing databases:

- StudentDB
- CourseDB
- EnrollmentDB
- NotificationDB

IMPORTANT:
- Do not use SQL Server.
- Do not create additional databases.
- Do not drop, rename, or recreate the existing databases.
- Use the existing databases and create or update only the required application tables.
- Preserve any existing data and tables.
- Use MySQL-compatible Entity Framework Core migrations.
- Do not perform destructive database operations.

Create the entire project from scratch in the specified project directory.

## 2. Technology Stack

Use the following technologies:

| Category | Technology |
|---|---|
| Language | C# |
| Backend | ASP.NET Core Web API |
| Framework | Latest stable supported .NET LTS |
| ORM | Entity Framework Core |
| Database | Existing MySQL Server |
| MySQL Provider | Pomelo.EntityFrameworkCore.MySql |
| API Gateway | YARP |
| Authentication | ASP.NET Core Identity + JWT |
| Messaging | RabbitMQ |
| Caching | Redis |
| Resilience | Microsoft.Extensions.Http.Resilience |
| Logging | Serilog |
| Distributed Tracing | OpenTelemetry |
| Monitoring | Prometheus + Grafana |
| Testing | xUnit |
| Mocking | Moq |
| Containerization | Docker + Docker Compose |
| Orchestration | Kubernetes |

Use compatible package versions for the selected .NET version.

## 3. Microservices Implementation

Create the following four independent microservices.

### A. Student Service

Database: StudentDB

Responsibilities:
- Student registration.
- Create, update, delete, and retrieve students.
- Retrieve individual student details.
- Manage student profiles.
- Search and filter students.
- Student status management (Active, Inactive).

Suggested fields:
- StudentId
- FirstName
- LastName
- Email
- PhoneNumber
- DateOfBirth
- Gender
- Address
- EnrollmentDate
- Status
- CreatedAt
- UpdatedAt

### B. Course Service

Database: CourseDB

Responsibilities:
- Create, update, delete, and retrieve courses.
- Manage course categories.
- Manage course duration and fees.
- Manage course availability and seat capacity.
- Search and filter courses.
- Retrieve course details.
- Reserve and release course seats.

Suggested fields:
- CourseId
- CourseName
- CourseCode
- Description
- Duration
- Fees
- TotalSeats
- AvailableSeats
- Status
- CreatedAt
- UpdatedAt

### C. Enrollment Service

Database: EnrollmentDB

Responsibilities:
- Enroll students into courses.
- Retrieve student enrollment history.
- Retrieve course enrollment details.
- Cancel enrollments.
- Manage enrollment status.
- Validate student and course availability.
- Prevent duplicate enrollments.
- Maintain enrollment dates and status.

Suggested fields:
- EnrollmentId
- StudentId
- CourseId
- EnrollmentDate
- EnrollmentStatus
- CreatedAt
- UpdatedAt

Enrollment statuses:
- Pending
- Confirmed
- Rejected
- Cancelled

### D. Notification Service

Database: NotificationDB

Responsibilities:
- Handle enrollment notifications.
- Send enrollment confirmation notifications.
- Send enrollment rejection notifications.
- Send enrollment cancellation notifications.
- Maintain notification history.
- Implement background message processing.

Suggested fields:
- NotificationId
- StudentId
- EnrollmentId
- NotificationType
- Message
- Status
- CreatedAt
- ProcessedAt

Use email simulation initially. Actual external email integration is not mandatory.

## 4. MySQL Database Configuration

Configure all four microservices to connect to their respective existing MySQL databases.

Example configuration:

Student Service:
- Database: StudentDB

Course Service:
- Database: CourseDB

Enrollment Service:
- Database: EnrollmentDB

Notification Service:
- Database: NotificationDB

Requirements:

- Use separate DbContext classes.
- Use separate connection strings.
- Use Pomelo.EntityFrameworkCore.MySql.
- Use Entity Framework Core migrations independently for each service.
- Use Fluent API for entity configurations.
- Configure primary keys, indexes, unique constraints, and appropriate data types.
- Use MySQL-compatible column types and SQL syntax.
- Implement pagination, sorting, and filtering.
- Use DTOs instead of exposing database entities directly.
- Configure appropriate database transactions.

Create an appsettings.json configuration for each microservice.

Use environment variables for database credentials where appropriate.

Example connection string format:

Server=localhost;Port=3306;Database=StudentDB;User=YOUR_MYSQL_USER;Password=YOUR_MYSQL_PASSWORD;

Repeat with the respective database names for the other services.

IMPORTANT:
- Never share a single DbContext across multiple microservices.
- Never access another microservice's database directly.
- Do not create cross-database foreign keys.
- Each service must own its database and data.
- Use REST APIs or RabbitMQ events for communication between services.
- Do not automatically drop, recreate, or reset existing databases.
- Before applying migrations, ensure they only make the required non-destructive schema changes.

## 5. API Gateway Using YARP

Create a separate API Gateway project using YARP.

Requirements:
- Route incoming requests to the appropriate microservices.
- Configure route patterns and destination clusters.
- Implement centralized authentication where appropriate.
- Configure request forwarding.
- Handle unavailable downstream services gracefully.
- Configure correlation IDs.
- Provide a single entry point for client applications.

All client requests should enter through API Gateway rather than directly accessing individual microservices.

## 6. Inter-Service Communication

Implement both synchronous and asynchronous communication.

### A. Synchronous Communication

Use HttpClient and IHttpClientFactory.

Examples:
- Enrollment Service communicates with Student Service to validate students.
- Enrollment Service communicates with Course Service to validate courses and reserve available seats.
- Enrollment Service communicates with Course Service to release reserved seats when necessary.

Implement:
- HTTP status handling.
- Request and response DTOs.
- Timeout configuration.
- Retry policies.
- Circuit breaker policies.
- Proper exception handling.

### B. Asynchronous Communication

Use RabbitMQ.

Implement the following integration events:

- EnrollmentRequested
- EnrollmentConfirmed
- EnrollmentRejected
- EnrollmentCancelled
- LowCourseAvailability

Requirements:
- Enrollment Service publishes enrollment events.
- Notification Service consumes enrollment events.
- Notification Service processes notifications asynchronously.
- Course Service publishes course availability events.
- Use durable queues and exchanges.
- Use persistent messages.
- Implement acknowledgement and retry handling.
- Configure dead-letter queues for failed messages.

## 7. Architecture Concepts

Implement the following architecture concepts as working functionality.

### A. Database per Service

Each microservice owns its respective MySQL database.

### B. API Gateway Pattern

Use YARP as the centralized API Gateway.

### C. Synchronous Communication

Use REST APIs and HttpClient.

### D. Event-Driven Architecture

Use RabbitMQ for publishing and consuming integration events.

### E. Saga Pattern

Implement an orchestration-based Enrollment Saga inside Enrollment Service.

Workflow:

1. Receive enrollment request.
2. Validate student through Student Service.
3. Validate course through Course Service.
4. Create a pending enrollment.
5. Reserve an available course seat.
6. Confirm enrollment.
7. Publish EnrollmentConfirmed.
8. Notification Service consumes the event.
9. Send enrollment confirmation notification.

Failure scenarios:

- If student validation fails, reject enrollment.
- If course validation fails, reject enrollment.
- If seat reservation fails, reject enrollment.
- If enrollment processing fails after seat reservation, release the reserved seat.
- Publish appropriate failure events.
- Maintain consistency using compensating actions.

### F. Outbox Pattern

Implement Transactional Outbox Pattern.

Requirements:
- Create an Outbox table inside EnrollmentDB.
- Save business changes and outgoing events in the same local database transaction.
- Implement background publishing using BackgroundService.
- Publish pending events to RabbitMQ.
- Track event publishing status.
- Retry failed publishing operations.
- Prevent event loss when the service crashes after committing a transaction.

Implement an appropriate Inbox or processed-message table in NotificationDB to prevent duplicate message processing.

### G. Idempotency

Prevent:
- Duplicate enrollment requests.
- Duplicate message processing.
- Duplicate notification creation.

Use idempotency keys and message identifiers.

### H. CQRS

Implement CQRS in Enrollment Service.

Separate:
- Commands: Create, Cancel, Update enrollment.
- Queries: Retrieve enrollment, Search enrollment, Student enrollment history.

Use separate command and query handlers or application services.

Avoid unnecessary complexity.

### I. Redis Caching

Implement Redis caching for:
- Student information.
- Course information.
- Course availability.

Implement:
- Cache expiration.
- Cache invalidation.
- Cache updates when relevant data changes.

### J. Resilience Patterns

Implement:
- Retry.
- Circuit Breaker.
- Timeout.
- Graceful failure handling.

Use Microsoft.Extensions.Http.Resilience or its compatible supported packages.

### K. Concurrency Control

Handle multiple students enrolling in the same course simultaneously.

Requirements:
- Prevent available seats from becoming negative.
- Implement atomic conditional updates or appropriate optimistic concurrency.
- Use MySQL-compatible transaction handling.
- Prevent overselling of available seats.
- Ensure seat reservation and release operations are idempotent.

### L. Background Processing

Use ASP.NET Core BackgroundService for:
- Outbox message publishing.
- Notification processing.
- Failed-message retry processing.
- Other required background tasks.

## 8. Authentication and Authorization

Implement ASP.NET Core Identity and JWT authentication.

Requirements:
- User registration.
- Login.
- Password hashing.
- JWT generation and validation.
- Role-based authorization.
- Refresh token handling.
- Protected API endpoints.

Roles:
- Admin
- Student
- Staff

Use secure password hashing. Never store plain-text passwords.

Keep authentication responsibilities appropriately separated from the four business microservices. If an additional authentication component is required, document its ownership and database implications before introducing it.

## 9. Logging, Monitoring and Observability

### Logging

Use Serilog.

Implement:
- Request logging.
- Application logging.
- Exception logging.
- RabbitMQ message processing logs.
- Correlation IDs.

### Distributed Tracing

Use OpenTelemetry.

Track requests across:
- API Gateway.
- Student Service.
- Course Service.
- Enrollment Service.
- Notification Service.

### Monitoring

Use:
- Prometheus.
- Grafana.
- OpenTelemetry metrics.

### Health Checks

Implement:
- Liveness checks.
- Readiness checks.
- MySQL connectivity checks.
- RabbitMQ connectivity checks.
- Redis connectivity checks.

Expose health endpoints for each service.

## 10. Docker and Docker Compose

Create Dockerfiles for all four microservices and API Gateway.

Create docker-compose.yml for:

- API Gateway.
- Student Service.
- Course Service.
- Enrollment Service.
- Notification Service.
- RabbitMQ.
- Redis.
- Prometheus.
- Grafana.

IMPORTANT:
- MySQL is already installed and running on the host machine.
- Do not create another MySQL server container.
- Configure Docker containers to connect to the existing host MySQL server.
- Make the host address configurable using environment variables.
- Account for the difference between localhost inside a container and the MySQL host address.
- Do not expose database credentials in source code.

Include:
- Container networking.
- Environment variables.
- Health checks.
- Persistent volumes for RabbitMQ and Redis where applicable.
- Correct service startup dependencies.

The application should be runnable using Docker Compose without requiring a second MySQL installation.

## 11. Kubernetes

Provide optional Kubernetes deployment configurations for:
- API Gateway.
- Student Service.
- Course Service.
- Enrollment Service.
- Notification Service.
- RabbitMQ.
- Redis.

Include:
- Deployments.
- Services.
- ConfigMaps.
- Secrets.
- Liveness probes.
- Readiness probes.
- Resource requests and limits.

Use the existing MySQL server through configurable connection settings.

Kubernetes deployment should remain optional for local development.

## 12. Testing

Use xUnit for unit and integration testing.

### Unit Tests

Test:
- Student business logic.
- Course business logic.
- Enrollment business logic.
- Saga orchestration.
- Compensating actions.
- CQRS handlers.
- Idempotency.
- Validation rules.

### Integration Tests

Test:
- API endpoints.
- MySQL database operations.
- REST service communication.
- RabbitMQ publishing and consuming.
- Outbox processing.
- Redis caching.
- JWT authentication.
- Role-based authorization.

Use Moq and Testcontainers where practical.

Do not require destructive operations against the existing databases during automated testing. Use separate test databases or isolated test containers.

## 13. API Documentation

Use Swagger / OpenAPI.

Requirements:
- Enable Swagger for all microservices.
- Enable JWT authentication in Swagger.
- Include meaningful endpoint descriptions.
- Include request and response examples.
- Document API Gateway routes.
- Document integration events.

## 14. Suggested Project Structure

StudentManagement/
│
├── StudentManagement.sln
│
├── ApiGateway/
│
├── Services/
│   ├── StudentService/
│   ├── CourseService/
│   ├── EnrollmentService/
│   └── NotificationService/
│
├── BuildingBlocks/
│   ├── EventContracts/
│   ├── Messaging/
│   ├── Observability/
│   └── Common/
│
├── Tests/
│   ├── UnitTests/
│   └── IntegrationTests/
│
├── Docker/
│
├── Kubernetes/
│
├── Monitoring/
│   ├── Prometheus/
│   └── Grafana/
│
└── README.md

Each microservice should have its own:
- Controllers
- Entities
- DTOs
- Data
- Repositories
- Services
- Middleware
- Configurations

Enrollment Service should additionally contain:
- Commands
- Queries
- Saga
- Outbox
- Event handlers

Avoid tightly coupling microservices through shared business logic or database entities.

## 15. Implementation Phases

Implement the application incrementally.

Phase 1: Solution Setup
- Create solution and projects.
- Configure MySQL connections.
- Connect to the four existing databases.
- Configure EF Core and migrations.
- Implement CRUD APIs.

Phase 2: API Gateway
- Configure YARP.
- Implement routing.
- Verify all services through Gateway.

Phase 3: Synchronous Communication
- Configure HttpClient.
- Connect Enrollment Service with Student and Course Services.

Phase 4: Asynchronous Communication
- Configure RabbitMQ.
- Implement event publishing and consuming.
- Integrate Notification Service.

Phase 5: Distributed Workflows
- Implement Enrollment Saga.
- Implement compensating transactions.
- Implement Outbox Pattern.
- Implement Idempotency.

Phase 6: Security
- Configure Identity.
- Implement JWT.
- Implement role-based authorization.

Phase 7: Performance and Resilience
- Implement Redis.
- Implement CQRS.
- Configure retry, timeout, and circuit breaker.
- Implement concurrency controls.

Phase 8: Observability
- Configure Serilog.
- Configure OpenTelemetry.
- Integrate Prometheus and Grafana.
- Implement health checks.

Phase 9: Docker
- Create Dockerfiles.
- Configure Docker Compose.
- Connect containers to the existing MySQL server.
- Verify the complete application.

Phase 10: Testing and Kubernetes
- Implement unit and integration tests.
- Validate end-to-end workflows.
- Create optional Kubernetes manifests.

## 16. README Documentation

Create a detailed README.md containing:

- Project overview.
- Microservices architecture.
- Responsibilities of each service.
- Technology stack.
- Solution folder structure.
- Existing MySQL database configuration.
- Connection string configuration.
- EF Core migration instructions.
- API endpoints.
- API Gateway routing.
- Synchronous communication.
- RabbitMQ exchanges, queues, and events.
- Saga workflow.
- Outbox implementation.
- CQRS implementation.
- Redis caching.
- Authentication and authorization.
- Logging and monitoring.
- Docker setup.
- Kubernetes deployment.
- Testing instructions.
- Sample API requests and responses.
- Troubleshooting instructions.

Include Mermaid architecture and sequence diagrams in the README.

## 17. Final Acceptance Criteria

The application is complete only when:

1. All four microservices run independently.
2. Each service connects to its respective existing MySQL database.
3. Existing databases and data are preserved.
4. EF Core migrations work with MySQL.
5. All APIs are accessible through YARP.
6. Student and Course validation works through REST communication.
7. RabbitMQ event publishing and consuming work.
8. Student enrollment works end-to-end.
9. Course seat reservation and release work correctly.
10. Saga compensation works for failed enrollments.
11. Outbox reliably publishes pending events.
12. Duplicate enrollment and message processing are prevented.
13. Redis caching works.
14. JWT authentication and role-based authorization work.
15. Logging, tracing, metrics, and health checks work.
16. Docker Compose starts the application and connects to the existing MySQL server.
17. Unit and integration tests execute successfully.
18. README contains complete setup and execution instructions.

## 18. Important Instructions for Claude Code

- Create the project directly from scratch. Do not inspect or search for an existing project.
- Do not use SQL Server.
- Use only the four existing MySQL databases for the business microservices.
- Never drop, recreate, rename, or reset existing databases.
- Preserve existing database tables and data.
- Do not generate placeholder implementations for architecture concepts.
- Implement actual working functionality.
- Work phase by phase.
- Build and verify every project before proceeding.
- Resolve compilation errors and dependency conflicts.
- Run migrations safely.
- Verify actual API responses.
- Test successful and failed enrollment workflows.
- Do not mark any feature as completed without implementation and verification.
- Maintain a checklist of completed and pending tasks in README.md.
- Avoid unnecessary abstractions and overengineering.
- Do not stop after creating project structure or documentation.
- Continue implementation until all acceptance criteria are satisfied.
- Ask for clarification only when an essential configuration or decision is missing.

## 19. Implementation Change Documentation (Mandatory)

Maintain detailed documentation of all implementation changes in separate Markdown (`.md`) files.

Create a dedicated documentation directory:

Documentation/
│
├── 00-Project-Overview.md
├── 01-Solution-Setup.md
├── 02-MySQL-Database-Configuration.md
├── 03-Student-Service.md
├── 04-Course-Service.md
├── 05-Enrollment-Service.md
├── 06-Notification-Service.md
├── 07-API-Gateway-YARP.md
├── 08-Service-to-Service-Communication.md
├── 09-RabbitMQ-Event-Driven-Architecture.md
├── 10-Saga-Pattern.md
├── 11-Outbox-Pattern.md
├── 12-Idempotency.md
├── 13-CQRS-Implementation.md
├── 14-Redis-Caching.md
├── 15-Authentication-and-Authorization.md
├── 16-Resilience-Patterns.md
├── 17-Concurrency-Control.md
├── 18-Background-Processing.md
├── 19-Logging-and-Monitoring.md
├── 20-OpenTelemetry-and-Distributed-Tracing.md
├── 21-Health-Checks.md
├── 22-Docker-and-Docker-Compose.md
├── 23-Kubernetes.md
├── 24-Unit-and-Integration-Testing.md
├── 25-API-Documentation.md
├── 26-Configuration-and-Environment-Variables.md
└── 27-Implementation-Change-Log.md

### Documentation requirements

For every implemented feature, create or update its corresponding Markdown file.

Each documentation file must contain:

1. **Feature Overview:** What functionality or architecture concept was implemented.
2. **Purpose:** Why this implementation is required.
3. **Files Created:** Complete relative paths of all newly created files.
4. **Files Modified:** Complete relative paths of all modified existing files.
5. **Implementation Details:** Explain what changes were implemented in each file.
6. **Architecture Details:** Explain how the feature fits into the overall microservices architecture.
7. **Dependencies:** List the NuGet packages and external services used.
8. **Configuration Changes:** Mention appsettings.json, environment variables, connection strings, and other configuration changes.
9. **Database Changes:** Mention affected database names, tables, columns, indexes, constraints, and migrations, wherever applicable.
10. **API Changes:** Document newly introduced or modified API endpoints, HTTP methods, request payloads, and response formats.
11. **Communication Changes:** Document REST APIs, RabbitMQ exchanges, queues, routing keys, events, and consumers wherever applicable.
12. **Execution Instructions:** Explain how to run and verify the implementation.
13. **Testing:** Mention the tests implemented and their execution results.
14. **Pending Items:** Clearly identify incomplete or unverified functionality.

### File-level change tracking

For every implementation phase, maintain accurate file-level change information.

Use the following format:

| File Path | Change Type | Description |
|---|---|---|
| Services/StudentService/Controllers/StudentController.cs | Created | Added student CRUD endpoints |
| Services/StudentService/Data/StudentDbContext.cs | Created | Configured StudentDB DbContext |
| Services/StudentService/Program.cs | Modified | Registered EF Core and dependencies |
| Services/EnrollmentService/Services/EnrollmentService.cs | Modified | Added student and course validation |

Change types should include:
- Created
- Modified
- Deleted
- Renamed

Do not report a file as modified unless an actual change was made to it.

### Implementation Change Log

Maintain `Documentation/27-Implementation-Change-Log.md` as the central chronological record.

For every completed implementation phase, record:

- Phase number and name.
- Implementation date.
- Features completed.
- Files created.
- Files modified.
- Databases and tables affected.
- NuGet packages added or updated.
- Configuration changes.
- Tests executed and their results.
- Known issues and pending items.

Keep the change log updated after every implementation phase.

### Documentation accuracy rules

- Documentation must reflect actual implemented code, not planned functionality.
- Do not document features as completed if they are only partially implemented.
- Include exact relative file paths.
- Do not omit configuration, database, or dependency changes.
- When modifying a previously documented feature, update its corresponding documentation file.
- Preserve previous change-log entries instead of replacing them.
- Avoid duplicating the entire implementation explanation across multiple files.
- Use cross-references between related documentation files wherever necessary.

### Final documentation verification

Before declaring the project complete:

1. Verify that every implemented feature has corresponding documentation.
2. Verify that all created and modified files are accurately listed.
3. Verify that database and configuration changes are documented.
4. Verify that all implementation phases appear in the central change log.
5. Ensure that README.md links to all documentation files.
6. Identify any missing documentation or unverified implementation.

**Important:** Documentation is a mandatory deliverable alongside the actual source code. Do not wait until the entire project is completed to write documentation. Update the appropriate Markdown files immediately after completing each implementation phase.

