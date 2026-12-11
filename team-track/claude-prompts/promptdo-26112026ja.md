# Claude Code Prompt — Java HR Portal API (Microservices, No Docker or Infrastructure Setup)

## Project Goal

Implement a complete, production-style **HR Portal API using Java and Spring Boot Microservices**.

First, inspect the existing Java HR Portal project and continue working within its existing structure. Reuse the previously shared MySQL server, database credentials, existing databases, and schema wherever applicable.

Do not create a separate project unnecessarily. Do not overwrite or delete existing project files or data without checking their purpose.

## 1. Project Location

### Project details

- **Solution path:** `Documents/PROJECTS_TECKSTACK/Java_Projects/`
- **Project name:** `HR_Portal_API_No_Docker`
- **Complete project path:** `Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API_No_Docker`

## 2. Technology Stack

Use the following technologies and implement them meaningfully throughout the application:

- Java (use the installed compatible JDK)
- Spring Boot
- Spring Web / REST APIs
- Spring MVC
- Spring Data JPA
- Hibernate
- JDBC / JdbcTemplate
- MySQL
- Spring Security
- JWT authentication and authorization
- Apache Kafka integration
- Redis integration
- OpenFeign and WebClient for synchronous service communication
- CompletableFuture and asynchronous programming
- Spring Dependency Injection
- Spring configuration and profiles
- Bean Validation
- DTOs and request/response models
- MapStruct or another suitable mapping approach
- Maven or reuse the existing build tool
- YARP is not applicable; use **Spring Cloud Gateway** for the API Gateway

Use compatible versions of the dependencies. Avoid unnecessary libraries and duplicate implementations.

## 3. Important Restrictions

Follow these restrictions throughout the implementation:

- Do not use Docker or Docker Compose.
- Do not create Dockerfiles or container configuration.
- Do not install, provision, or configure infrastructure.
- Do not create Kubernetes, Terraform, cloud infrastructure, or deployment infrastructure.
- Do not create a new MySQL server.
- Reuse the existing MySQL server and previously shared credentials.
- Reuse existing Kafka and Redis installations if they are already available.
- Do not provision or install Kafka or Redis infrastructure.
- If Kafka or Redis is not available locally, keep the application configuration clear and report the missing local dependency instead of setting up infrastructure.
- Do not write test cases or testing code.
- Do not create test classes, test folders, testing scripts, or test-related project files.
- Do not execute tests or testing commands.
- Do not implement monitoring or observability.
- Do not add Prometheus, Grafana, Zipkin, Jaeger, or monitoring dashboards.
- Do not create documentation requirements.
- Do not create README files, technical documentation, API documentation files, implementation reports, or separate documentation folders.
- Do not add unnecessary sample projects or unrelated modules.

Focus entirely on implementing the application and its functionality.

## 4. Microservices Architecture

Create independent Spring Boot microservices with clear responsibilities.

Suggested services:

1. API Gateway
2. Authentication and Authorization Service
3. Employee Service
4. Organization Service
5. Leave Management Service
6. Attendance Service
7. Holiday Service
8. Payroll Service
9. Tax Management Service
10. Performance Management Service
11. Customer and Project Service
12. Timesheet Service
13. Exit Management Service
14. Document Management Service
15. Notification Service
16. Reporting Service

Inspect the existing project before deciding whether these services already exist. Reuse and extend existing services rather than creating duplicates.

Each service should have:

- Its own Spring Boot application entry point
- Appropriate controllers
- Service layer
- Repository layer
- Entity and DTO classes
- Validation
- Exception handling
- Configuration
- Database access
- Business logic

Keep business logic out of controllers.

Use appropriate service boundaries and avoid unnecessary coupling.

## 5. API Gateway

Implement Spring Cloud Gateway.

The gateway should provide:

- Routing to the appropriate microservices
- JWT validation
- Authentication and authorization integration
- Request forwarding
- Centralized gateway-level exception handling
- Appropriate CORS configuration
- Service-specific route configuration

Do not implement business logic inside the gateway.

## 6. Authentication and Authorization

Implement:

- User registration where appropriate
- Login
- Logout or token invalidation where supported
- JWT access tokens
- Refresh token handling
- Password hashing
- Role-based authorization
- Permission-based access control
- Employee-specific access restrictions
- Admin, HR, Manager, Employee, Finance, and other relevant roles

Protect all sensitive HR APIs.

Ensure employees cannot access another employee's confidential salary, tax, personal, or performance information without authorization.

## 7. Employee Management

Implement complete employee management functionality:

- Create employee
- Update employee
- View employee details
- Search employees
- Filter employees
- Employee directory
- Employee profile
- Personal information
- Contact information
- Employment information
- Joining date
- Designation
- Department
- Manager
- Employee status
- Employee documents
- Employee history
- Employee onboarding
- Employee offboarding

Provide appropriate pagination, sorting, filtering, and validation.

## 8. Organization Management

Implement:

- Departments
- Teams
- Designations
- Job levels
- Reporting managers
- Organization hierarchy
- Employee reporting relationships
- Organization chart APIs
- Department-wise employee listing

## 9. Leave Management

Implement:

- Leave types
- Leave policies
- Leave balance
- Leave application
- Leave cancellation
- Leave approval
- Leave rejection
- Manager approval workflow
- HR approval workflow where applicable
- Leave history
- Leave calendar
- Employee leave calendar
- Department leave calendar
- Leave accrual
- Leave carry-forward
- Leave encashment where applicable
- Holiday consideration
- Weekend consideration
- Leave balance calculation

Prevent invalid leave applications and overlapping leave requests.

## 10. Holiday Management

Implement:

- Create holidays
- Update holidays
- Delete holidays where permitted
- Public holidays
- Company holidays
- Regional holidays
- Holiday calendar
- Year-wise holiday listing
- Holiday validation in leave and attendance calculations

## 11. Attendance Management

Implement:

- Daily attendance
- Check-in
- Check-out
- Attendance status
- Present
- Absent
- Half-day
- Work from home
- On-duty attendance
- Attendance correction requests
- Attendance approval
- Monthly attendance summary
- Employee attendance history
- Late arrival
- Early departure
- Working hours calculation
- Overtime calculation where applicable

## 12. Payroll Management

Implement:

- Salary structure
- Employee salary details
- Basic salary
- HRA
- Allowances
- Deductions
- Bonus
- Incentives
- Gross salary
- Net salary
- Payroll processing
- Monthly payroll
- Payroll approval
- Payroll history
- Salary revision
- Employee payslips
- Payslip generation
- Payslip download
- Payroll summary
- Department-wise payroll

Generate payslips in PDF format using a suitable Java library.

Apply appropriate authorization to salary and payroll information.

## 13. Tax Management

Implement:

- Employee tax profile
- Tax declarations
- Tax regime selection
- Tax-saving declarations
- Investment declarations
- Proof submission
- Proof approval
- Tax deduction calculation
- Monthly TDS calculation
- Annual tax summary
- Tax statement
- IT payslip or tax payslip
- Form 16-related employee information
- Tax declaration history

Use configurable tax rules rather than hardcoding values throughout the application.

## 14. Performance Management

Implement:

- Performance review cycles
- Review periods
- Employee self-evaluation
- Manager evaluation
- Goals and objectives
- Key performance indicators
- Feedback
- Ratings
- Review submission
- Review approval
- Performance history
- Employee performance summary

## 15. Customer and Project Management

Implement:

- Customers
- Customer details
- Projects
- Project assignments
- Project managers
- Project team members
- Project status
- Project start and end dates
- Employee project allocation
- Project-related employee information

## 16. Timesheet Management

Implement:

- Daily timesheets
- Weekly timesheets
- Project-wise timesheets
- Task-wise timesheets
- Hours worked
- Timesheet submission
- Timesheet approval
- Timesheet rejection
- Timesheet correction
- Timesheet history
- Employee timesheet summary
- Project timesheet summary

Validate working hours and prevent invalid or duplicate submissions.

## 17. Exit Management

Implement:

- Resignation request
- Resignation approval
- Notice period
- Last working day
- Exit interview
- Exit feedback
- Clearance process
- Asset return status
- Exit checklist
- Final settlement information
- Employee exit status
- Exit history

## 18. Document Management

Implement employee document management for:

- Identity documents
- Address proof
- Educational certificates
- Employment documents
- Offer letters
- Appointment letters
- Salary documents
- Payslips
- Tax documents
- Exit documents

Use appropriate local file storage or the existing application's storage mechanism. Do not create cloud storage infrastructure.

Implement secure document access and authorization.

## 19. Notification Management

Implement notifications for:

- Leave application
- Leave approval or rejection
- Attendance correction
- Payroll processing
- Payslip availability
- Tax declaration reminders
- Performance review
- Timesheet approval
- Project assignment
- Exit workflow

Use Kafka for asynchronous events where the existing local Kafka service is available.

Create suitable event DTOs, producers, and consumers.

Use meaningful event names and avoid tightly coupling services.

## 20. Reporting

Implement useful HR reports and APIs:

- Employee count
- Department-wise employee count
- Employee joining and exit reports
- Attendance reports
- Leave reports
- Payroll reports
- Tax reports
- Performance reports
- Project allocation reports
- Timesheet reports
- Employee status reports

Apply role-based access to reports containing confidential information.

## 21. Database Requirements

Use the existing MySQL server and previously shared credentials.

Before implementing database changes:

1. Inspect the existing MySQL databases.
2. Identify databases and tables belonging to the existing Java HR Portal.
3. Inspect existing schemas and relationships.
4. Reuse existing databases and tables wherever applicable.
5. Create only the additional databases or tables that are genuinely required.
6. Preserve existing records and relationships.

Do not assume database names from another project.

Do not create duplicate databases if suitable databases already exist.

Use database-per-service where appropriate, while respecting the existing database structure.

Implement:

- Entity relationships
- Primary keys
- Foreign keys
- Unique constraints
- Indexes
- Appropriate column types
- Created and updated timestamps
- Soft deletion where appropriate
- Database migrations using the existing migration approach, if present

Do not drop databases or tables, truncate data, or perform destructive schema changes.

## 22. MySQL Advanced Features

Implement and use MySQL features where they provide meaningful business value:

- Stored procedures
- Stored functions
- Views
- Triggers

Use them for appropriate HR operations such as payroll calculations, employee summaries, attendance summaries, or other suitable database-level functionality.

Avoid duplicating the same business logic unnecessarily between Java code and database routines.

## 23. Java and Spring Concepts

Use the following concepts naturally in the application:

- Core Java
- OOP
- Interfaces and abstract classes
- Collections
- Generics
- Exception handling
- Streams
- Lambda expressions
- Functional interfaces
- Optional
- Multithreading
- Concurrency
- CompletableFuture
- Async programming
- Synchronization where required
- Spring Dependency Injection
- Spring IoC
- Spring MVC
- Spring filters
- Interceptors
- Middleware-style request processing
- REST API design
- Hibernate
- JPA
- JDBC
- Transactions
- Spring Security
- Kafka
- Redis
- OpenFeign
- WebClient

Do not create artificial examples just to demonstrate a concept. Use these concepts in actual application functionality.

## 24. Service Communication

Implement synchronous communication using:

- OpenFeign
- WebClient

Use synchronous communication for operations that require immediate responses.

Implement asynchronous communication using Kafka for suitable business events.

Use Redis for appropriate caching or frequently accessed data if the existing local Redis service is available.

Use CompletableFuture and asynchronous execution where they provide actual value.

Handle communication failures appropriately without creating unnecessary infrastructure.

## 25. API Implementation Requirements

For all APIs:

- Use proper HTTP methods
- Use appropriate HTTP status codes
- Validate request payloads
- Use request and response DTOs
- Implement pagination and filtering where appropriate
- Implement centralized exception handling
- Avoid exposing database entities directly
- Avoid exposing sensitive fields
- Prevent SQL injection
- Use parameterized queries
- Use transactions where required
- Implement appropriate authorization
- Return consistent API responses

## 26. Configuration

Use application properties or YAML configuration.

Support local configuration for:

- MySQL
- Kafka
- Redis
- Service ports
- Gateway routes
- JWT settings
- Application profiles

Reuse existing configuration wherever possible.

Do not expose passwords, tokens, or credentials in source code.

Do not overwrite existing credentials or configuration files.

If a required credential cannot be found, ask me for it instead of inventing one.

## 27. Implementation Instructions

Work directly in the existing Java HR Portal project.

First inspect the current source code, project structure, dependencies, configuration, and database setup.

Then implement the application incrementally.

For each service:

- Complete the required business functionality.
- Implement controllers, services, repositories, entities, and DTOs.
- Implement the database integration.
- Implement service communication where required.
- Implement security and validation.
- Integrate the service with the API Gateway.
- Reuse existing code and components where possible.

Do not leave placeholder controllers, empty service methods, TODO implementations, or fake responses.

Do not create unnecessary duplicate classes or services.

Do not remove existing working functionality.

## Final Requirement

Implement the complete Java HR Portal API with the requested microservices and HR modules.

Run the application using the existing local Java and MySQL environment, without Docker or infrastructure provisioning.

Do not write or execute tests. Do not implement monitoring. Do not create documentation or documentation-related files.

Focus only on the actual application source code, configuration, database integration, and functional implementation.
