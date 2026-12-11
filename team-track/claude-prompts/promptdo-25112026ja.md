# Claude Code Prompt: Complete HR Portal API Using Java Microservices

## 1. Project Overview

Create a complete, enterprise-level **HR Portal Backend API** using Java, Spring Boot, and Microservices architecture.

The application should provide all major HR functionalities required by employees, managers, HR administrators, payroll administrators, finance teams, and project managers.

The project must be implemented as a real, functional backend application with:

- Multiple independent Spring Boot microservices
- MySQL databases
- Spring Data JPA and Hibernate
- JDBC and JdbcTemplate
- REST APIs using Spring MVC
- Apache Kafka for asynchronous communication
- Redis for caching and distributed data operations
- OpenFeign and WebClient for synchronous service-to-service communication
- Java Servlets, Filters, Interceptors, and Middleware
- Dependency Injection and Inversion of Control
- Java Collections Framework
- Java Streams API and Collectors
- Asynchronous programming and concurrency
- CompletableFuture and Future
- HTTP Client and REST communication
- DTO mapping, validation, serialization, and deserialization
- Spring Security and JWT authentication
- MySQL stored procedures, functions, views, triggers, and advanced SQL
- Proper exception handling and logging

The application must have a well-structured architecture, reusable components, meaningful business logic, and comprehensive documentation.

Do not create a simple CRUD-only application. Implement realistic HR business workflows with proper relationships between microservices.

### Project details

- **Solution path:** `Documents/PROJECTS_TECKSTACK/Java_Projects/`
- **Project name:** `HR_Portal_API`
- **Complete project path:** `Documents/PROJECTS_TECKSTACK/Java_Projects/HR_Portal_API`
- **Database:** Create Databases in MySQL and use

---

## 2. Important Project Restrictions

Follow these requirements throughout the project.

1. Do not write any test cases.
2. Do not create unit tests, integration tests, API tests, or end-to-end tests.
3. Do not create test classes or test source files.
4. Do not create testing-related documentation.
5. Do not implement monitoring or observability components.
6. Do not integrate Prometheus, Grafana, Zipkin, Jaeger, OpenTelemetry, or similar monitoring tools.
7. Do not create monitoring dashboards or monitoring configuration.
8. Do not create unnecessary demo-only or placeholder APIs.
9. Do not leave TODO comments for required functionality.
10. Do not implement business logic inside controllers.
11. Do not use hardcoded employee data for actual application functionality.
12. Do not use a single shared database schema for all microservices.
13. Do not create one monolithic Spring Boot application.
14. Do not use mock implementations for required business workflows.

The application must compile and run without requiring any testing or monitoring infrastructure.

---

## 3. Technology Stack

Use the following technologies.

### Core Java

- Java 21
- Object-Oriented Programming
- Interfaces and Abstract Classes
- Encapsulation, Inheritance, and Polymorphism
- Exception Handling
- Generics
- Java Collections Framework
- Java Streams API
- Collectors
- Optional
- Records
- Enums
- Functional Interfaces
- Lambda Expressions
- Method References
- Date and Time API
- Reflection where appropriate
- Annotations
- Immutable Objects

### Spring Ecosystem

- Spring Boot
- Spring MVC
- Spring Core
- Spring Context
- Spring Dependency Injection
- Spring IoC Container
- Spring Data JPA
- Spring ORM
- Hibernate
- Spring JDBC
- JdbcTemplate
- Spring Transaction Management
- Spring Validation
- Spring Security
- Spring Cloud OpenFeign
- Spring WebFlux WebClient
- Spring Cache
- Spring Kafka
- Spring Configuration
- Spring Boot Actuator must not be used for monitoring functionality.

### Database

- MySQL 8
- MySQL Stored Procedures
- MySQL Functions
- MySQL Views
- MySQL Triggers
- Indexes
- Foreign Keys
- Constraints
- Transactions
- Joins
- CTEs
- Window Functions
- JSON columns where appropriate
- Query optimization
- Pagination and sorting

### Infrastructure

- Apache Kafka
- Redis
- Docker
- Docker Compose
- Maven
- Lombok where useful
- MapStruct or a reusable manual mapping approach
- OpenAPI / Swagger documentation


## Existing MySQL Server and Database Configuration

Use the existing MySQL server and connection credentials that were shared in previous requests.

- Connect to the existing MySQL server using the previously provided host, port, username, and password.
- Do not install or create a new MySQL server if the existing server is available.
- Inspect the existing MySQL configuration or previously provided project configuration to retrieve the connection details.
- If the credentials are available in an existing configuration file or environment variables, reuse them securely.
- Create all necessary databases for the HR Portal microservices.
- Create a separate database for each microservice, as specified in the Database Architecture section.
- Create all required tables, relationships, indexes, stored procedures, functions, views, and triggers within the appropriate databases.
- Use the existing MySQL server for all microservices.
- Configure each microservice with its respective database connection.
- Do not modify, drop, or overwrite existing databases or tables unrelated to this HR Portal project.
- Do not hardcode database credentials in Java source code, Dockerfiles, or committed configuration files.
- Use environment variables or local configuration files excluded from Git for database credentials.
- Create an `.env.example` file containing placeholder values only.
- If the previously shared credentials cannot be accessed from the current project environment, ask for the missing connection details instead of inventing credentials or silently creating a new database server.

---

## 4. Microservices Architecture

Create the following independent microservices.

### 4.1 API Gateway

Service name: `hr-api-gateway`

Responsibilities:

- Single entry point for all frontend API requests
- Route requests to appropriate microservices
- JWT authentication validation
- Request header propagation
- Correlation ID generation and propagation
- CORS configuration
- Centralized API routing
- Request logging
- Global exception handling where appropriate
- Rate limiting using Redis
- Gateway-level authentication and authorization rules

Use Spring Cloud Gateway.

### 4.2 Authentication Service

Service name: `hr-auth-service`

Responsibilities:

- User registration and provisioning
- Login
- Logout
- JWT access token generation
- Refresh token management
- Password hashing
- Password change
- Password reset workflow
- Role management
- Permission management
- User account activation and deactivation
- Account lockout after repeated failed login attempts
- Session and token invalidation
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

### 4.3 Employee Service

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

Implement proper employee relationships and historical records.

### 4.4 Organization Service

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

### 4.5 Leave Management Service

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

### 4.6 Attendance Service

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

### 4.7 Holiday Service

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

### 4.8 Payroll Service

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

Do not hardcode tax rates or statutory rules into business logic. Store applicable configuration separately and document that statutory values must be verified before production payroll use.

Generate payslips in PDF format.

### 4.9 Tax Management Service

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

Support the employee tax declaration workflow:

1. Employee submits declaration.
2. HR or finance reviews declaration.
3. Employee uploads supporting proofs.
4. Reviewer approves or rejects proofs.
5. Payroll service retrieves approved tax information.
6. Payroll calculates applicable deductions.

### 4.10 Performance Management Service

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

Support multiple review stages and review statuses.

### 4.11 Project Management Service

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

### 4.12 Timesheet Service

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

### 4.13 Exit Management Service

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

### 4.14 Document Management Service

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

Do not store large file contents directly in relational database columns unless specifically required.

### 4.15 Notification Service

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

### 4.16 Reporting Service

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

Avoid direct access to other microservices' databases.

---

## 5. Database Architecture

Create an independent MySQL database for each microservice.

Suggested databases:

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

Each microservice must own its database schema.

Do not create cross-database foreign keys between microservices.

Use service APIs or Kafka events to maintain relationships across services.

For each database, implement:

- Proper table design
- Primary keys
- Foreign keys within the service database
- Unique constraints
- Not-null constraints
- Check constraints where supported
- Indexes
- Audit columns
- Created timestamp
- Updated timestamp
- Created by
- Updated by
- Soft deletion where appropriate

Use UUIDs or suitable identifiers for cross-service entity references.

Create database migration scripts using Flyway.

---

## 6. MySQL Advanced Database Components

Demonstrate practical usage of all major MySQL database features.

### Stored Procedures

Create stored procedures for:

- Monthly payroll processing
- Leave balance calculation
- Monthly attendance summary
- Employee project allocation summary
- Timesheet summary
- Employee exit settlement summary

Invoke stored procedures using JDBC or JdbcTemplate.

### Functions

Create reusable database functions for:

- Working days calculation
- Leave duration calculation
- Salary component calculation where suitable
- Employee tenure calculation
- Overtime calculation where suitable

### Views

Create views for:

- Employee directory
- Employee department details
- Employee salary summary
- Monthly attendance summary
- Employee leave summary
- Project employee allocation
- Timesheet summary

Ensure sensitive information is not exposed through unrestricted views.

### Triggers

Create appropriate triggers for:

- Audit history
- Salary revision history
- Employee status history
- Leave balance transaction history

Avoid using triggers for complex business workflows that should be handled by application services.

### JDBC

Demonstrate:

- JDBC Connection
- PreparedStatement
- CallableStatement
- ResultSet
- Batch updates
- Transaction handling
- Stored procedure execution
- SQL parameter binding

### JdbcTemplate

Demonstrate:

- query
- queryForObject
- update
- batchUpdate
- named parameters using NamedParameterJdbcTemplate
- RowMapper
- ResultSetExtractor
- stored procedure invocation

Use parameterized queries to prevent SQL injection.

---

## 7. JPA and Hibernate

Implement comprehensive JPA and Hibernate usage.

Demonstrate:

- Entity
- EntityManager
- EntityManagerFactory
- Repository
- JpaRepository
- CrudRepository
- Hibernate ORM
- Entity lifecycle
- Persistence context
- First-level cache
- Second-level cache where appropriate
- Lazy loading
- Eager loading
- One-to-One relationships
- One-to-Many relationships
- Many-to-One relationships
- Many-to-Many relationships
- Embeddable objects
- Embedded IDs
- Composite keys
- Entity inheritance
- JPQL
- Native SQL
- Criteria API
- Specifications
- Pagination
- Sorting
- Projections
- DTO queries
- Optimistic locking
- Pessimistic locking
- Transaction boundaries
- Dirty checking
- Entity callbacks
- Auditing

Avoid unnecessary bidirectional relationships.

Prevent N+1 query problems through appropriate fetch strategies and query design.

Use DTOs instead of returning JPA entities directly from REST APIs.

---

## 8. Spring MVC, Servlets, and Request Pipeline

Implement the complete Spring MVC request pipeline.

Demonstrate the request flow:

Client → API Gateway → Security Filter → Servlet Filter → DispatcherServlet → HandlerMapping → HandlerInterceptor → Controller → Service → Repository → Database

Implement:

- Servlet
- HttpServlet
- HttpServletRequest
- HttpServletResponse
- Servlet Filter
- FilterChain
- DispatcherServlet
- HandlerMapping
- HandlerAdapter
- HandlerInterceptor
- Controller
- RestController
- RequestMapping
- RequestParam
- PathVariable
- RequestBody
- ResponseBody
- ResponseEntity
- ExceptionHandler
- ControllerAdvice

Create custom filters for:

- Request logging
- Correlation ID
- Request header validation
- Security-related request processing

Create interceptors for:

- Request timing
- User context
- Request metadata
- Authorization-related business checks where appropriate

Explain the difference between Servlet Filters, Spring Interceptors, AOP, and Gateway filters in documentation.

---

## 9. Dependency Injection and Spring Core

Demonstrate:

- IoC Container
- ApplicationContext
- BeanFactory
- Bean creation
- Bean lifecycle
- Constructor injection
- Setter injection
- Field injection explanation
- Component scanning
- @Component
- @Service
- @Repository
- @Controller
- @RestController
- @Configuration
- @Bean
- @Autowired
- @Qualifier
- @Primary
- @Profile
- @Value
- ConfigurationProperties
- Bean scopes
- Singleton
- Prototype
- Request scope
- Application events
- Custom annotations
- AOP
- Aspect
- Advice
- Pointcut
- JoinPoint

Prefer constructor-based dependency injection.

Avoid field injection in application classes.

---

## 10. Java Collections Framework

Demonstrate practical usage of the complete Java Collections Framework.

### List

- ArrayList
- LinkedList
- Vector
- Stack

### Set

- HashSet
- LinkedHashSet
- TreeSet
- EnumSet

### Map

- HashMap
- LinkedHashMap
- TreeMap
- Hashtable
- ConcurrentHashMap
- EnumMap
- WeakHashMap

### Queue and Deque

- Queue
- PriorityQueue
- ArrayDeque
- LinkedList as Queue
- BlockingQueue
- ArrayBlockingQueue
- LinkedBlockingQueue
- PriorityBlockingQueue
- DelayQueue

### Additional Concepts

- Iterator
- ListIterator
- Comparable
- Comparator
- Collections utility class
- Arrays utility class
- Immutable collections
- Unmodifiable collections
- Fail-fast iterators
- Fail-safe behavior explanation
- Hashing
- equals and hashCode
- Collection performance characteristics
- Thread-safe collections

Use real HR business scenarios to demonstrate these concepts.

Do not create artificial collection examples unrelated to the application.

---

## 11. Java Streams API and Collectors

Demonstrate the complete Java Streams API using HR business data.

Implement examples for:

- stream()
- parallelStream()
- filter()
- map()
- flatMap()
- distinct()
- sorted()
- limit()
- skip()
- takeWhile()
- dropWhile()
- peek()
- forEach()
- reduce()
- collect()
- count()
- min()
- max()
- findFirst()
- findAny()
- anyMatch()
- allMatch()
- noneMatch()
- toArray()
- mapToInt()
- mapToLong()
- mapToDouble()
- boxed()
- IntStream
- LongStream
- DoubleStream
- Stream.of()
- Stream.generate()
- Stream.iterate()
- Stream.concat()
- Stream.empty()
- Optional handling
- Stream pipelines
- Lazy evaluation
- Short-circuiting
- Sequential streams
- Parallel streams

Demonstrate Collectors:

- toList()
- toSet()
- toMap()
- joining()
- counting()
- summingInt()
- summingLong()
- summingDouble()
- averagingInt()
- averagingLong()
- averagingDouble()
- summarizingInt()
- summarizingLong()
- summarizingDouble()
- groupingBy()
- groupingByConcurrent()
- partitioningBy()
- mapping()
- flatMapping()
- filtering()
- collectingAndThen()
- teeing()
- reducing()
- maxBy()
- minBy()

Use examples such as:

- Employees grouped by department
- Employees grouped by designation
- Salary totals by department
- Average salary by department
- Employees partitioned by employment status
- Employees sorted by joining date
- Leave applications grouped by status
- Timesheet hours grouped by project
- Attendance records summarized by employee
- Payroll deductions grouped by component

Create a dedicated Java Streams documentation file with practical HR examples and expected output.

---

## 12. Asynchronous Programming and Concurrency

Implement asynchronous processing using Java concurrency APIs.

Demonstrate:

- Thread
- Runnable
- Callable
- Future
- ExecutorService
- ScheduledExecutorService
- ForkJoinPool
- ThreadPoolExecutor
- CompletableFuture
- CompletionStage
- Future.get()
- Future.isDone()
- Future.cancel()
- CompletableFuture.supplyAsync()
- CompletableFuture.runAsync()
- thenApply()
- thenAccept()
- thenRun()
- thenCompose()
- thenCombine()
- allOf()
- anyOf()
- exceptionally()
- handle()
- whenComplete()
- orTimeout()
- completeOnTimeout()

Implement realistic use cases:

- Retrieve employee profile and organization details concurrently.
- Retrieve employee leave balance and attendance summary concurrently.
- Generate payroll data from multiple service responses.
- Retrieve project allocation and timesheet summary concurrently.
- Process independent report sections asynchronously.

Demonstrate:

- Thread safety
- Race conditions
- Synchronization
- Locks
- ReentrantLock
- Atomic variables
- Volatile
- Deadlocks
- Thread pools
- Thread pool sizing
- Concurrent collections
- Parallel processing
- Exception handling in asynchronous tasks

Use CompletableFuture for appropriate service orchestration.

Do not create uncontrolled threads for every request.

---

## 13. Synchronous Service-to-Service Communication

Implement synchronous communication using both OpenFeign and WebClient.

### OpenFeign

Use Feign clients for:

- Employee Service → Organization Service
- Leave Service → Employee Service
- Attendance Service → Holiday Service
- Payroll Service → Employee Service
- Payroll Service → Attendance Service
- Payroll Service → Leave Service
- Timesheet Service → Project Service
- Exit Service → Employee Service

Demonstrate:

- FeignClient
- Request mapping
- Path variables
- Query parameters
- Request headers
- Request and response DTOs
- ErrorDecoder
- Retry configuration where appropriate
- Connection and read timeouts
- Service URL configuration
- Authentication header propagation

### WebClient

Use WebClient for:

- Parallel API requests
- Non-blocking HTTP requests
- Aggregated employee dashboard data
- Employee profile aggregation
- Attendance and leave summaries
- Payroll information retrieval

Demonstrate:

- GET
- POST
- PUT
- PATCH
- DELETE
- retrieve()
- exchangeToMono()
- Mono
- Flux
- timeout()
- retryWhen()
- onErrorResume()
- onErrorReturn()
- flatMap()
- zip()
- block() only where justified

Document the difference between blocking Feign communication and reactive WebClient communication.

Avoid blocking reactive request pipelines unnecessarily.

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

- KafkaTemplate
- @KafkaListener
- Consumer groups
- Partitioning
- Offset management
- Error handling
- Retry topics
- Dead-letter topics
- Idempotent event processing
- Duplicate event prevention
- Event serialization
- Event deserialization
- JSON message format
- Kafka transaction concepts where appropriate

Use Kafka for notifications, employee lifecycle events, payroll events, and other asynchronous workflows.

Implement the transactional outbox pattern for important business events where appropriate.

Create a dedicated Kafka documentation folder containing:

- Topic list
- Producer-to-topic mapping
- Consumer-to-topic mapping
- Event DTO examples
- Event flow documentation
- Sample Kafka messages
- Local Kafka commands
- How to view topic messages
- How to understand event processing

Create a provision to view Kafka topic information and relevant business event history through APIs.

Do not build a separate Kafka monitoring dashboard.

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

- RedisTemplate
- StringRedisTemplate
- CacheManager
- @Cacheable
- @CachePut
- @CacheEvict
- TTL
- Cache invalidation
- Redis data structures
- Distributed lock handling
- Redis serialization
- Cache key design

Implement proper cache eviction when employee, leave, payroll, or organization data changes.

Do not cache sensitive payroll or employee information without appropriate access controls and encryption considerations.

---

## 16. Validation, Serialization, and Mapping

Implement complete request validation and DTO mapping.

### Validation

Use:

- @Valid
- @Validated
- @NotNull
- @NotBlank
- @NotEmpty
- @Size
- @Min
- @Max
- @Positive
- @PositiveOrZero
- @Email
- @Pattern
- @Past
- @Future
- @FutureOrPresent
- @AssertTrue
- Custom validation annotations
- Class-level validation

Create custom validators for:

- Leave date range
- Leave overlap
- Employee ID validity
- Timesheet date range
- Salary component validation
- Resignation date validation
- Project allocation percentage

### Serialization

Use Jackson for:

- JSON serialization
- JSON deserialization
- Date serialization
- Enum serialization
- Custom serializers
- Custom deserializers
- Null handling
- Unknown property handling
- DTO conversion

### Mapping

Implement DTO mapping using MapStruct or a reusable manual mapping approach.

Create:

- Request DTOs
- Response DTOs
- Entity-to-DTO mapping
- DTO-to-entity mapping
- Nested DTO mapping
- Collection mapping
- Enum mapping
- Partial update mapping

Never expose database entities directly from controllers.

---

## 17. Security

Implement Spring Security with JWT authentication.

Features:

- JWT authentication
- Access tokens
- Refresh tokens
- Password hashing using BCrypt
- Role-based access control
- Permission-based access control
- Method-level security
- @PreAuthorize
- @PostAuthorize
- Authentication filters
- SecurityContext
- AuthenticationEntryPoint
- AccessDeniedHandler
- CORS
- CSRF configuration appropriate for the authentication model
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

Use environment variables and configuration profiles.

---

## 18. SQL Injection Prevention

Implement SQL injection prevention throughout the project.

Mandatory rules:

- Use PreparedStatement.
- Use parameterized JDBC queries.
- Use JdbcTemplate parameter binding.
- Use NamedParameterJdbcTemplate.
- Use JPA parameter binding.
- Use safe JPQL parameters.
- Avoid string concatenation for SQL queries.
- Validate dynamic sorting fields against an allowlist.
- Validate dynamic table or column names where dynamic SQL is unavoidable.
- Use least-privilege database users.
- Do not expose database exception details to clients.

Create documentation explaining SQL injection risks and how the project prevents them.

---

## 19. Logging and Exception Handling

Implement centralized and service-specific logging.

Use SLF4J and Logback.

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

- Global exception handler
- Custom business exceptions
- Resource-not-found exceptions
- Validation exceptions
- Unauthorized exceptions
- Forbidden exceptions
- Conflict exceptions
- Error response DTO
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

Create OpenAPI documentation for all APIs.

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

Use WebClient and CompletableFuture where appropriate to retrieve data from multiple microservices concurrently.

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

- MySQL
- Kafka
- Kafka UI
- Redis
- All microservices
- API Gateway

Use a suitable Kafka setup for local development.

Provide:

- Dockerfiles
- Docker Compose
- Environment variable configuration
- Database initialization
- Kafka topic initialization
- Redis configuration
- Service startup dependencies
- Application profiles

Create a single command to start the infrastructure and application.

Ensure the application can run locally without Kubernetes.

---

## 24. Project Structure

Use a clean Maven multi-module structure.

Suggested structure:

hr-portal/
├── pom.xml
├── README.md
├── docker-compose.yml
├── .env.example
├── infrastructure/
│   ├── mysql/
│   ├── kafka/
│   └── redis/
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
└── docs/

Each microservice should follow a layered structure:

- controller
- service
- service.impl where useful
- repository
- entity
- dto
- mapper
- config
- exception
- validation
- client
- event
- producer
- consumer
- util

Use common-library only for genuinely reusable technical components.

Do not place business entities or business logic from one microservice into another microservice's module.

---

## 25. Documentation Requirements

Create detailed Markdown documentation.

### Main Documentation

- README.md
- ARCHITECTURE.md
- MICROSERVICES.md
- DATABASE_DESIGN.md
- API_DOCUMENTATION.md
- SECURITY.md
- KAFKA_GUIDE.md
- REDIS_GUIDE.md
- JAVA_CONCEPTS.md
- SPRING_BOOT_CONCEPTS.md
- JPA_HIBERNATE_GUIDE.md
- JDBC_GUIDE.md
- MYSQL_ADVANCED_GUIDE.md
- JAVA_COLLECTIONS_GUIDE.md
- JAVA_STREAMS_GUIDE.md
- JAVA_CONCURRENCY_GUIDE.md
- FEIGN_WEBCLIENT_GUIDE.md
- SERVLET_REQUEST_PIPELINE.md
- DEPENDENCY_INJECTION_GUIDE.md
- VALIDATION_MAPPING_GUIDE.md
- SQL_INJECTION_PREVENTION.md
- LOGGING_EXCEPTION_HANDLING.md
- DOCKER_SETUP.md
- BUSINESS_WORKFLOWS.md

### Java Concepts Documentation

For every major Java concept used in the project, explain:

- What it is
- Why it is used
- Where it is implemented
- Relevant class or file path
- Practical HR use case
- Code example
- Expected output where applicable
- Advantages and limitations

Do not create documentation that merely lists technology names.

Explain the actual implementation in this project.

---

## 26. Implementation Approach

Implement the project in a structured manner.

### Phase 1: Foundation

- Create Maven multi-module project.
- Configure Java 21.
- Configure Spring Boot.
- Create common-library.
- Configure MySQL.
- Configure Kafka.
- Configure Redis.
- Configure Docker Compose.
- Create API Gateway.

### Phase 2: Core HR

- Authentication Service
- Employee Service
- Organization Service
- Holiday Service
- Leave Service
- Attendance Service

### Phase 3: Payroll and Finance

- Payroll Service
- Tax Management Service
- Payslip generation
- Tax declarations
- Income tax statements

### Phase 4: Projects and Performance

- Customer Management
- Project Management
- Timesheet Management
- Performance Reviews
- Self-Evaluation Forms

### Phase 5: Employee Lifecycle

- Document Management
- Exit Management
- Resignation
- Exit Interview
- Full and Final Settlement

### Phase 6: Integration

- Kafka event integration
- Feign communication
- WebClient communication
- Redis caching
- Employee dashboard
- Manager dashboard
- Reporting Service

### Phase 7: Finalization

- Complete all APIs.
- Complete database scripts.
- Complete Kafka integration.
- Complete security.
- Complete documentation.
- Complete Docker configuration.
- Ensure all services can start and operate locally.

---

## 27. Final Requirements

The final application must be a fully functional HR Portal backend.

Ensure:

- All listed microservices are implemented.
- All major HR modules have working APIs.
- Each microservice owns its database.
- All important business workflows are implemented.
- Kafka is used for asynchronous business communication.
- Feign and WebClient are used for synchronous communication.
- Redis is used for appropriate caching and distributed operations.
- JDBC, JdbcTemplate, JPA, and Hibernate are demonstrated through real use cases.
- MySQL stored procedures, functions, views, and triggers are implemented.
- Java Collections and Streams are used in meaningful business logic.
- CompletableFuture and concurrency are implemented in practical scenarios.
- Servlet filters, Spring interceptors, and request pipeline components are implemented.
- SQL injection prevention is applied.
- Authentication and authorization are implemented.
- Sensitive employee and payroll data are protected.
- All APIs have proper validation and exception handling.
- All important technical concepts are documented.
- The project can be started using Docker Compose.

**Do not create any testing-related files, test cases, or monitoring components.**

Start by inspecting the existing repository. If it is empty, create the complete project structure. If it already contains code, preserve existing functionality and integrate the HR Portal implementation without unnecessarily deleting or replacing existing files.

Do not stop after generating the architecture or documentation. Implement the actual application code, database scripts, configurations, Kafka integrations, Redis integrations, REST APIs, and business workflows.

Work through the implementation phases systematically, keeping the application runnable and the documentation updated as each microservice is completed.


Once done of the above request, please work on below.

## Prompt

Open the Excel file located at:

`Documents/ALL_FILES_25112026/Consolidated_List.xlsx`

In the same worksheet, fill in all blank cells in columns **B, C, D, E, F, G, H, I, and J** for every applicable row.

Use the corresponding value in **Column A** of each row as the reference to determine and generate the appropriate data for the blank cells.

Requirements:
- Process all rows in the worksheet.
- Fill only blank cells in columns B through J.
- Do not modify existing non-empty cells.
- Keep all data aligned with the corresponding Column A value.
- Preserve the existing worksheet structure, formatting, formulas, and other data.
- Save the completed data in the same Excel file.
- Verify that no applicable blank cells remain in columns B through J.
