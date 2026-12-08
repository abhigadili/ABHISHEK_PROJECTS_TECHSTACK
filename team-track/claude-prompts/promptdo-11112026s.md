# Claude Code Prompt: Hospital / Healthcare Management System – Node.js + Express.js Microservices

Create a complete **Hospital / Healthcare Management System** using **Node.js, Express.js, JavaScript, and Microservices Architecture**.

## 1. Project Requirements

- Project Name: `HospitalManagement`
- Runtime: Node.js (latest stable LTS version compatible with the selected dependencies).
- Programming Language: JavaScript (modern ES Modules).
- Backend Framework: Express.js 5.
- Architecture: Microservices.
- API Style: REST Web APIs.
- ORM: Prisma ORM.
- Database: MySQL.
- API Gateway: Express.js + http-proxy-middleware.

Create a fully functional, independently structured microservices application with proper service-to-service communication, database integration, authentication, and implementation of the important healthcare business scenarios.

Use JavaScript rather than introducing TypeScript unnecessarily. Maintain consistent ES Module syntax throughout the project.

## 2. Technology Stack

Use the following technologies and packages:

| Requirement | Recommended Technology |
|---|---|
| Runtime | Node.js LTS |
| Backend Framework | Express.js 5 |
| Programming Language | JavaScript |
| Architecture | Microservices |
| API Gateway | Express.js + http-proxy-middleware |
| Synchronous HTTP | Native fetch / Axios |
| Synchronous RPC | gRPC using @grpc/grpc-js |
| gRPC Contract | Protocol Buffers |
| Asynchronous Communication | Apache Kafka + KafkaJS |
| ORM | Prisma ORM |
| Database | MySQL |
| Database Driver | Prisma MySQL connector |
| Caching | Redis + node-redis |
| Circuit Breaker | Opossum |
| Logging | Pino + pino-http |
| Authentication | Passport.js + JWT |
| JWT Library | jose |
| Password Hashing | bcrypt or Argon2 |
| Background Processing | Kafka Consumers + node-cron |
| Validation | Zod |
| API Documentation | Swagger / OpenAPI |
| File Uploads | Multer |
| Security | Helmet, CORS, express-rate-limit |
| Environment Configuration | dotenv / Node.js environment variables |

### Technology Selection Guidelines

- Use native `fetch` for straightforward HTTP requests. Axios can be used when interceptors, advanced request configuration, or other features are genuinely useful.
- Use `@grpc/grpc-js` and `@grpc/proto-loader` for gRPC communication.
- Use KafkaJS for Kafka producers and consumers.
- Use Prisma ORM for MySQL database operations, schema definitions, relations, and migrations.
- Use `node-redis` for Redis caching. Use ioredis only if a specific feature requires it.
- Use Opossum for circuit-breaker functionality.
- Use Pino for structured logging. Winston is an alternative if required by a specific integration.
- Use Passport.js with an appropriate JWT strategy or `jose` for token creation and validation.
- Use an existing OAuth2 / OpenID Connect identity provider when OAuth2 login is required. Do not build a custom OAuth2 authorization server unnecessarily.
- Use node-cron for simple scheduled jobs. Use BullMQ with Redis only if durable job queues, delayed jobs, or more advanced retry management are required.
- Use Zod for request validation. Joi and express-validator are alternatives.
- Use Swagger / OpenAPI for API documentation.

Do not install multiple libraries that solve the same problem without a clear technical requirement.

## 3. Microservices to Create

Create the following 10 independent microservices:

1. Patient Service
2. Doctor Service
3. Appointment Service
4. Hospital Service
5. Medical Records Service
6. Prescription Service
7. Laboratory Service
8. Billing Service
9. Pharmacy Service
10. Notification Service

Each microservice should have:

- Its own independent Express.js application.
- Its own package.json and dependencies where appropriate.
- Its own folder structure and business responsibilities.
- Routes and controllers.
- Service classes containing business logic.
- Prisma schema and database configuration.
- Dedicated MySQL database.
- Request and response DTO or validation schemas.
- Global error-handling middleware.
- Input validation.
- Proper logging using Pino.
- Appropriate REST API endpoints.
- Environment-based configuration.
- Dependency and connection initialization.
- Graceful shutdown handling.

Keep every microservice independently executable and maintain clear ownership of its business data.

## 4. Synchronous Communication

Implement synchronous communication using both HTTP and gRPC.

### A. HTTP Communication

Use native Node.js `fetch` or Axios for REST-based service-to-service communication.

Requirements:

- Create reusable HTTP client modules.
- Configure request timeouts.
- Handle HTTP errors and unavailable downstream services.
- Use appropriate headers and authentication propagation.
- Implement reusable request and response handling.
- Integrate Opossum circuit breakers where appropriate.
- Avoid duplicating HTTP client configurations throughout the application.

Demonstrate actual HTTP communication between relevant services.

### B. gRPC Communication

Implement gRPC for appropriate internal service-to-service communication.

Use:

- `@grpc/grpc-js`
- `@grpc/proto-loader`
- Protocol Buffer `.proto` files.

Requirements:

- Create `.proto` files for service contracts.
- Implement gRPC server methods.
- Create reusable gRPC clients.
- Configure service addresses and ports.
- Handle deadlines and communication errors.
- Use strongly defined request and response contracts.
- Implement appropriate error handling.

Use gRPC for suitable internal operations such as doctor information retrieval, hospital information retrieval, and other appropriate service-to-service operations.

Demonstrate both HTTP and gRPC in actual business workflows. Do not implement them as unused sample configurations.

## 5. Asynchronous Communication Using Kafka

Implement event-driven communication using Apache Kafka and KafkaJS.

Create appropriate Kafka topics, producers, consumers, and event contracts.

Implement events for scenarios such as:

- PatientRegistered
- AppointmentBooked
- AppointmentCancelled
- LabTestRequested
- LabReportGenerated
- PrescriptionCreated
- BillingGenerated
- PaymentCompleted
- MedicineDispensed

Use asynchronous communication wherever the business process does not require an immediate response.

Examples:

- When a patient registers successfully, publish a PatientRegistered event.
- When an appointment is booked, publish an AppointmentBooked event.
- When a lab test is requested, notify the Laboratory Service through Kafka.
- When a lab report is generated, publish a LabReportGenerated event.
- When a prescription is created, notify the Pharmacy Service.
- When a payment is completed, publish a PaymentCompleted event for the Notification Service.

Requirements:

- Create reusable Kafka producer and consumer configurations.
- Use strongly structured event payloads.
- Configure appropriate consumer groups.
- Handle consumer errors and processing failures.
- Implement idempotency to prevent duplicate event processing.
- Implement appropriate retries and failed-message handling.
- Avoid publishing events before the corresponding database transaction is successfully committed.
- Use an Outbox pattern where appropriate to prevent database and event-publishing inconsistencies.
- Keep Kafka event contracts independent of internal database entities.

## 6. API Gateway

Implement a separate Express.js API Gateway as the single entry point for external API requests.

Use `http-proxy-middleware` for forwarding requests to the microservices.

Requirements:

- Configure routes for all 10 microservices.
- Forward incoming requests to the appropriate services.
- Integrate authentication and authorization.
- Handle unauthorized and forbidden requests.
- Configure common gateway-level error handling.
- Support request correlation identifiers.
- Configure appropriate timeout handling.
- Avoid exposing internal microservice endpoints directly to external clients.

Maintain gateway routes and service destinations in configuration rather than hardcoding them throughout the application.

Do not introduce a separate gateway product unless there is a genuine technical requirement.

## 7. Authentication and Authorization

Implement authentication using Passport.js and JWT.

Requirements:

- User registration and login.
- Password hashing using bcrypt or Argon2.
- JWT generation and validation.
- Access token and refresh token handling.
- Role-based authorization.
- Secure REST API endpoints.
- Appropriate roles such as:
  - ADMIN
  - DOCTOR
  - PATIENT
  - LAB_STAFF
  - PHARMACIST
  - BILLING_STAFF
- Restrict APIs according to the user's role and responsibilities.
- Configure token expiration.
- Validate JWT issuer, audience, and signature where applicable.
- Store passwords securely.
- Never store plaintext passwords.
- Never expose password hashes or tokens in API responses or logs.

Use a centralized authentication approach rather than duplicating authentication logic across all microservices.

Use OAuth2 / OpenID Connect integration when required through an existing identity provider. Do not unnecessarily implement an OAuth2 authorization server from scratch.

## 8. Redis Caching

Implement Redis caching using `node-redis`.

Use caching in appropriate scenarios, such as:

- Doctor details.
- Hospital details.
- Doctor availability.
- Frequently accessed patient or appointment information where appropriate.

Requirements:

- Cache creation and retrieval.
- Cache update and eviction.
- Configurable expiration.
- Cache invalidation when underlying data changes.
- Reusable Redis client configuration.
- Appropriate error handling when Redis is unavailable.

Ensure appointment availability is not served from stale cache data in a way that could cause double bookings. The Appointment Service database must remain the source of truth for booking decisions.

## 9. Circuit Breaker – Opossum

Integrate Opossum for service-to-service communication resilience.

Requirements:

- Configure circuit breakers for downstream HTTP calls.
- Configure failure thresholds.
- Configure timeout values.
- Configure reset durations.
- Implement fallback methods where meaningful.
- Handle unavailable downstream services gracefully.
- Avoid cascading failures between microservices.
- Log circuit-breaker state changes.

Do not automatically retry non-idempotent operations unless they are protected against duplicate execution.

## 10. Logging – Pino

Integrate Pino and pino-http across all microservices.

Requirements:

- Structured JSON logging.
- Information, Warning, Error, and Fatal log levels.
- Log incoming HTTP requests and responses.
- Log important business operations.
- Log service-to-service communication failures.
- Log Kafka producer and consumer operations.
- Log exceptions with useful context.
- Configure console and rolling file logging where appropriate.
- Include correlation identifiers.
- Avoid logging passwords, JWT tokens, sensitive medical information, or payment details.

## 11. Background Processing

Implement background processing using Kafka consumers and node-cron.

### Kafka Consumers

Use Kafka consumers for:

- Appointment-related events.
- Lab test requests and report events.
- Prescription events.
- Billing and payment events.
- Notification workflows.

### Scheduled Jobs

Use node-cron for:

- Upcoming appointment identification.
- Appointment reminders.
- Pending payment identification.
- Periodic notification processing.
- Other suitable periodic healthcare business operations.

Use configurable scheduling intervals rather than hardcoding business timings.

If a job requires durable retries, delayed execution, or persistent queue processing, evaluate BullMQ with Redis instead of implementing a complex custom queue.

## 12. Important Business Scenarios

Implement the following end-to-end business workflows.

### Scenario 1: Patient Registration

- Register a new patient.
- Validate patient information.
- Prevent duplicate registrations using appropriate unique identifiers.
- Store patient details in the Patient Service database.
- Publish a PatientRegistered event to Kafka after successful persistence.
- Allow the Notification Service to process the registration event.
- Implement patient details retrieval and update APIs.

### Scenario 2: Doctor Appointment Booking

- Retrieve available doctors.
- Retrieve doctor details and specializations.
- Check doctor availability.
- Book an appointment for a registered patient.
- Prevent duplicate or overlapping appointments.
- Store appointment information.
- Publish an AppointmentBooked event to Kafka.
- Notify the patient and doctor asynchronously.
- Support appointment cancellation and rescheduling.

Use synchronous HTTP or gRPC calls where an immediate response is required and Kafka for asynchronous downstream processing.

### Scenario 3: Appointment Availability Management

- Allow doctors or authorized hospital staff to manage availability.
- Support working days, time slots, breaks, and unavailable dates.
- Retrieve available appointment slots.
- Prevent overlapping appointments.
- Update availability when appointments are booked or cancelled.
- Use Redis caching where appropriate.
- Ensure concurrent booking requests cannot reserve the same slot.

### Scenario 4: Lab Test Requests and Reports

- Allow doctors to request laboratory tests for patients.
- Store test requests in the Laboratory Service.
- Publish LabTestRequested events through Kafka.
- Allow laboratory staff to update test status.
- Generate and store lab reports.
- Publish LabReportGenerated events.
- Allow authorized doctors and patients to retrieve reports.

### Scenario 5: Prescription Generation

- Allow doctors to generate prescriptions for patients.
- Include prescribed medicines, dosage, frequency, duration, and instructions.
- Store prescriptions in the Prescription Service.
- Publish PrescriptionCreated events through Kafka.
- Allow the Pharmacy Service to consume prescription events.
- Support prescription retrieval and status tracking.

### Scenario 6: Billing and Payments

- Generate bills for appointments, consultations, lab tests, and medicines.
- Store billing information in the Billing Service.
- Support payment initiation and payment status updates.
- Maintain payment transaction references.
- Publish BillingGenerated and PaymentCompleted events through Kafka.
- Notify patients about payment status.
- Support pending, successful, and failed payment statuses.

Use a simulated payment integration if an actual payment gateway is not configured. Do not store sensitive payment-card information.

## 13. Database Design – MySQL

Use the existing MySQL server and create a separate database for each microservice.

Create the following databases:

1. PatientDB
2. DoctorDB
3. AppointmentDB
4. HospitalDB
5. MedicalRecordsDB
6. PrescriptionDB
7. LaboratoryDB
8. BillingDB
9. PharmacyDB
10. NotificationDB

Requirements:

- Create all 10 databases in the existing MySQL server.
- Use Prisma ORM for database access.
- Create separate Prisma schema files or clearly separated schema configurations for each microservice.
- Create appropriate tables, columns, primary keys, foreign keys, and indexes.
- Use Prisma migrations to manage schema changes.
- Use appropriate entity relationships within each service.
- Maintain database ownership within each microservice.
- Do not create cross-database foreign-key dependencies between microservices.
- Use DTOs and service APIs for accessing data owned by other services.
- Provide SQL initialization scripts where appropriate.
- Verify database connectivity for all microservices.

### MySQL Credentials

- Reuse the MySQL connection credentials previously shared for my development environment.
- The previously used MySQL username is `abhig`.
- Reuse the existing MySQL password and connection settings.
- Inspect existing local configuration files for the credentials before asking me.
- If the password or connection details cannot be located, ask me for the missing details instead of guessing.
- Do not change the existing MySQL root account or user credentials.
- Do not create another MySQL server instance.
- Do not modify or delete existing databases.
- Keep credentials outside source code using environment variables or an external local configuration file.
- Provide an example environment configuration file without actual passwords.

Use `CREATE DATABASE IF NOT EXISTS` where SQL initialization scripts are required. Ensure existing databases and data are not overwritten.

## 14. Project Structure

Create the project under:

`Documents/PROJECTS_TECKSTACK/NodeJS_Projects/HospitalManagement`

Organize the application with a structure similar to:

- `HospitalManagement/`
  - `api-gateway/`
  - `services/`
    - `patient-service/`
    - `doctor-service/`
    - `appointment-service/`
    - `hospital-service/`
    - `medical-records-service/`
    - `prescription-service/`
    - `laboratory-service/`
    - `billing-service/`
    - `pharmacy-service/`
    - `notification-service/`
  - `shared/`
    - `contracts/`
    - `constants/`
    - `utils/`
    - `kafka/`
    - `grpc/`
    - `logging/`
  - `proto/`
  - `database/`
    - `scripts/`
  - `docs/`
  - `README.md`
  - `PORT-CONFIGURATION.md`

Keep each microservice independently executable with its own package.json and configuration.

Do not create unnecessary shared dependencies that tightly couple the microservices.

## 15. Exclusions

Do not implement or introduce:

- Unit test cases or integration test cases.
- Monitoring and observability infrastructure.
- Kubernetes.
- Prometheus.
- Grafana.
- Distributed tracing infrastructure.

Focus on implementing the actual application functionality and business workflows.

## 16. Implementation Guidelines

- Implement actual working REST APIs, not placeholder or mock implementations.
- Ensure all microservices communicate with each other correctly.
- Use HTTP, gRPC, and Kafka in meaningful business scenarios.
- Follow modern Node.js and Express.js best practices.
- Use modern JavaScript ES Modules consistently.
- Use async/await for asynchronous operations.
- Keep business logic in service modules rather than route handlers.
- Use proper request validation.
- Avoid exposing database records directly when a dedicated API response structure is appropriate.
- Implement centralized error-handling middleware.
- Use appropriate database transactions within individual microservices.
- Avoid distributed database transactions. Handle cross-service workflows through event-driven coordination and compensating actions where necessary.
- Use graceful shutdown to close HTTP servers, Kafka clients, Redis connections, and Prisma connections.
- Avoid unnecessary dependencies and duplicate implementations.
- Keep environment-specific configuration outside source code.
- Ensure the application can be started and used locally.
- Do not leave important business workflows as TODO comments or incomplete implementations.

## 17. Port Allocation and MySQL Configuration

### A. Application and Infrastructure Port Allocation

Assign a different port to every microservice and infrastructure component.

Requirements:

- Do not use common/default application ports.
- Do not use ports already occupied by other applications or configured in existing projects.
- Before assigning ports, inspect currently occupied and listening ports on the machine.
- Also inspect existing local project configurations to avoid port conflicts.
- Prefer a dedicated, unused high-numbered port range for this project.
- Do not assume a port is available without checking it.
- Ensure that no two components in this project share the same port.

Suggested initial port allocation (verify availability before using):

| Component | Suggested Port |
|---|---:|
| API Gateway | 38080 |
| Patient Service | 38101 |
| Doctor Service | 38102 |
| Appointment Service | 38103 |
| Hospital Service | 38104 |
| Medical Records Service | 38105 |
| Prescription Service | 38106 |
| Laboratory Service | 38107 |
| Billing Service | 38108 |
| Pharmacy Service | 38109 |
| Notification Service | 38110 |
| Kafka | 39092 |
| Redis | 36379 |

If any suggested port is already occupied or configured in another project, select another available port.

For services supporting both HTTP and gRPC, allocate separate ports if required by the selected hosting configuration. Document both.

Maintain a `PORT-CONFIGURATION.md` file containing:

- Component name.
- Assigned port.
- Configuration file location.
- Internal service URL.
- Whether the port was verified as available.

Ensure all API Gateway routes, HTTP client configurations, gRPC addresses, Kafka configurations, and Redis configurations use the assigned ports consistently.

Do not modify the existing MySQL server port. Use the port on which the existing MySQL server is running.

### B. MySQL Database Creation

Use the existing MySQL server and create all 10 databases listed in Section 13.

- Reuse the existing MySQL username `abhig` and previously shared password.
- Inspect local configuration for existing credentials before requesting them again.
- Do not hardcode credentials in source files.
- Create all required databases and tables without overwriting existing data.
- Verify that every microservice can connect to its respective database.

## 18. Documentation and Final Verification

Create a `README.md` containing:

- Project overview.
- Architecture and microservice responsibilities.
- Technology stack and package choices.
- Project folder structure.
- Database names and initialization instructions.
- Kafka topics and event flow.
- HTTP and gRPC communication flows.
- API Gateway routing configuration.
- Authentication and authorization details.
- Redis caching implementation.
- Opossum circuit-breaker configuration.
- Pino logging configuration.
- Background processing and scheduled jobs.
- Port allocation.
- Instructions to start each microservice.
- API endpoint documentation with sample request and response payloads.
- End-to-end business workflow explanations.

Also create separate Markdown documentation files explaining:

1. Each microservice's responsibilities and implementation.
2. All REST APIs and their request/response structures.
3. Synchronous communication using HTTP and gRPC.
4. Kafka producers, consumers, topics, and event flows.
5. Database schema and table details.
6. Authentication and authorization.
7. Redis caching and Opossum implementation.
8. Pino logging and background processing.
9. How each of the six important business scenarios works end to end.
10. Port configuration and local application startup.

Finally, verify that:

- All 10 microservices are implemented.
- All assigned ports are unique and available.
- All MySQL databases and required tables are created.
- Each microservice connects to its respective database.
- Kafka producers and consumers are configured.
- HTTP and gRPC communication are implemented.
- API Gateway routes point to the correct services.
- Authentication and authorization are functional.
- Redis caching is implemented.
- Circuit breakers are configured.
- Background jobs are implemented.
- The six important business workflows are implemented.
- The application can be started locally.

Provide a final summary of all files created or modified, databases and tables created, APIs implemented, Kafka topics configured, ports assigned, and instructions for running the complete application locally.
