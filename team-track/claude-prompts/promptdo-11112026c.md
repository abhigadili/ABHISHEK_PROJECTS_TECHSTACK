# Claude Code Prompt: Hospital / Healthcare Management System – ASP.NET Core Microservices

Create a complete **Hospital / Healthcare Management System** using **C#, ASP.NET Core Web API, Entity Framework Core, and Microservices Architecture**.

## 1. Project Requirements

- Project Name: `HospitalManagement`
- Programming Language: C#
- Framework: Latest stable .NET / ASP.NET Core version supported by the installed SDK.
- Architecture: Microservices
- API Style: ASP.NET Core Web API
- ORM: Entity Framework Core
- Database: MySQL
- Build Tool: .NET CLI
- API Gateway: YARP (Yet Another Reverse Proxy)

Create a fully functional, independently structured microservices application with proper service-to-service communication, database integration, authentication, and implementation of the important healthcare business scenarios.

Use Entity Framework Core instead of Spring Data JPA / Hibernate, as this is a .NET application.

## 2. Technology Stack

Use the following technologies and frameworks:

| Requirement | Technology |
|---|---|
| Programming Language 	| C# 			|
| Framework 			| ASP.NET Core Web API |
| Architecture 		| Microservices 	|
| API Gateway 			| YARP 		|
| Synchronous Communication 	| HttpClient and gRPC 	|
| Asynchronous Communication 	| Apache Kafka 	|
| ORM 				| Entity Framework Core |
| Database 			| MySQL 		|
| Caching 			| Redis 		|
| Resilience 			| Polly 		|
| Logging 			| Serilog 		|
| Authentication 		| ASP.NET Core Identity + JWT / OAuth2 |
| Background Processing 	| Kafka Consumers + BackgroundService / IHostedService + Hosted Scheduler |
| Dependency Injection 	| Built-in .NET Dependency Injection |

Use both HttpClient and gRPC for synchronous service-to-service communication. Use Kafka for asynchronous event-driven communication.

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

- Its own ASP.NET Core Web API project.
- Its own project structure and responsibilities.
- Controllers, services, repositories, entities, and DTOs.
- Dedicated MySQL database.
- Separate DbContext.
- Entity Framework Core configurations and migrations.
- Global exception handling.
- Input validation.
- Proper logging using Serilog.
- Appropriate REST API endpoints.
- Configuration through `appsettings.json` and environment variables.
- Dependency injection and configuration registration.

Keep each microservice independently executable and maintain clear ownership of business data.

## 4. Synchronous Communication

Implement synchronous communication using both HttpClient and gRPC.

### HttpClient

- Use `IHttpClientFactory` for managing HttpClient instances.
- Configure typed or named HttpClient clients where appropriate.
- Use HttpClient for REST-based service-to-service communication.
- Configure request timeouts and error handling.
- Integrate Polly resilience policies.
- Avoid directly creating HttpClient instances throughout the application.

### gRPC

- Implement gRPC services for appropriate internal service-to-service communication.
- Create `.proto` files for service contracts.
- Generate and use strongly typed gRPC clients.
- Configure gRPC server and client projects.
- Handle communication errors and deadlines.
- Use gRPC for suitable internal operations where a strongly typed contract and efficient communication are beneficial.

Demonstrate both HttpClient and gRPC in actual business workflows. Do not implement them only as sample or unused configurations.

## 5. Asynchronous Communication Using Kafka

Implement event-driven communication using Apache Kafka.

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

- When a patient registers successfully, publish a patient registration event.
- When an appointment is booked, publish an appointment event.
- When a lab test is requested, notify the Laboratory Service through Kafka.
- When a lab report is generated, publish an event for relevant downstream services.
- When a prescription is created, notify the Pharmacy Service.
- When a payment is completed, publish a payment event for the Notification Service.

Requirements:

- Implement reusable Kafka producer and consumer configurations where appropriate.
- Use strongly typed event DTOs.
- Configure consumer groups appropriately.
- Handle consumer failures and processing exceptions.
- Implement idempotency to prevent duplicate event processing.
- Handle retries and failed message processing appropriately.
- Avoid publishing events before the corresponding database transaction is successfully committed.

## 6. API Gateway – YARP

Implement YARP as the single entry point for external API requests.

Requirements:

- Configure routes for all 10 microservices.
- Forward requests to the appropriate services.
- Integrate authentication and authorization.
- Handle unauthorized and forbidden requests.
- Configure common gateway-level error handling.
- Support appropriate routing and load-balancing configuration.
- Avoid exposing internal service endpoints directly to external clients.

Maintain gateway routes and destinations in configuration rather than hardcoding them throughout the application.

## 7. Authentication and Authorization

Implement authentication using ASP.NET Core Identity and JWT.

Requirements:

- User registration and login.
- Password hashing using ASP.NET Core Identity.
- JWT generation and validation.
- Role-based authorization.
- Secure REST API endpoints.
- Appropriate roles such as ADMIN, DOCTOR, PATIENT, LAB_STAFF, PHARMACIST, and BILLING_STAFF.
- Restrict APIs according to the user's role and responsibilities.
- Configure token expiration and appropriate validation.
- Keep authentication logic centralized rather than duplicating it in every microservice.

Use OAuth2-compatible authentication concepts where applicable. Do not implement a custom OAuth2 authorization server unless it is genuinely required.

## 8. Redis Caching

Implement Redis caching.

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
- Avoid stale appointment availability information that could result in double booking.

Use appropriate .NET caching abstractions and Redis integration.

## 9. Resilience – Polly

Integrate Polly for synchronous service-to-service communication.

Requirements:

- Configure retry policies where safe.
- Configure circuit breakers.
- Configure timeouts.
- Implement fallback behavior where meaningful.
- Handle downstream service failures gracefully.
- Avoid cascading failures between microservices.
- Avoid automatically retrying non-idempotent operations unless they are protected against duplicate execution.

Demonstrate Polly with HttpClient integrations and other appropriate service communication paths.

## 10. Logging – Serilog

Integrate Serilog across all microservices.

Requirements:

- Structured logging.
- Information, Warning, Error, and Fatal log levels.
- Log request processing and relevant business operations.
- Log service-to-service communication failures.
- Log Kafka producer and consumer operations.
- Log exceptions with useful context.
- Configure console and rolling file logging.
- Include correlation identifiers where appropriate.
- Avoid logging passwords, JWT tokens, sensitive medical information, or payment details.

## 11. Background Processing

Implement background processing using Kafka consumers and .NET hosted services.

Use:

- `BackgroundService`
- `IHostedService`
- `PeriodicTimer` or an appropriate scheduling approach.

Implement background processing for:

- Appointment reminders.
- Upcoming appointment identification.
- Pending payment identification.
- Lab request processing where appropriate.
- Notification delivery.
- Other suitable periodic healthcare business operations.

Use configurable scheduling intervals rather than hardcoding business timings.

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
- Create the required tables, columns, primary keys, foreign keys, and indexes.
- Use separate DbContext classes for each microservice.
- Use Entity Framework Core migrations.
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
- Do not invent or replace credentials.
- If the password or connection details cannot be located in the existing local configuration, ask me for the missing details instead of guessing.
- Do not change the existing MySQL root account or user credentials.
- Do not create another MySQL server instance.
- Do not modify or delete existing databases.
- Keep credentials outside source code using environment variables or an external local configuration file.
- Provide an example configuration file without actual passwords.

Use `CREATE DATABASE IF NOT EXISTS` where SQL initialization scripts are required. Ensure that existing databases and data are not overwritten.

## 14. Project Structure

Create the project under:

`Documents/PROJECTS_TECKSTACK/DotNet_Projects/HospitalManagement`

Organize the solution with a structure similar to:

- `HospitalManagement.sln`
- `src/`
  - `ApiGateway/`
  - `PatientService/`
  - `DoctorService/`
  - `AppointmentService/`
  - `HospitalService/`
  - `MedicalRecordsService/`
  - `PrescriptionService/`
  - `LaboratoryService/`
  - `BillingService/`
  - `PharmacyService/`
  - `NotificationService/`
  - `Shared/` (only for genuinely reusable contracts or utilities)
- `database/`
  - `scripts/`
- `proto/`
- `docs/`
- `README.md`

Keep the microservices independently executable.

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
- Use HttpClient, gRPC, and Kafka in meaningful business scenarios.
- Follow modern ASP.NET Core and C# best practices.
- Use dependency injection appropriately.
- Use asynchronous programming with `async` and `await` for I/O operations.
- Keep business logic in service classes rather than controllers.
- Use proper DTOs and avoid exposing database entities directly through APIs.
- Implement global exception handling and validation.
- Use transactions appropriately within individual microservices.
- Avoid distributed database transactions. Handle cross-service workflows through event-driven coordination and compensating actions where necessary.
- Use appropriate cancellation tokens for asynchronous operations.
- Avoid unnecessary dependencies and duplicate implementations.
- Ensure the application can be started and used locally.
- Do not leave important business workflows as TODO comments or incomplete implementations.

## 17. Port Allocation and MySQL Configuration

### A. Application and Infrastructure Port Allocation

Assign a different port to every microservice and infrastructure component.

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
| API Gateway | 28080 |
| Patient Service | 28101 |
| Doctor Service | 28102 |
| Appointment Service | 28103 |
| Hospital Service | 28104 |
| Medical Records Service | 28105 |
| Prescription Service | 28106 |
| Laboratory Service | 28107 |
| Billing Service | 28108 |
| Pharmacy Service | 28109 |
| Notification Service | 28110 |
| Kafka | 29092 |
| Redis | 26379 |

If any suggested port is already occupied or configured in another project, select another available port.

Maintain a `PORT-CONFIGURATION.md` file containing:

- Component name.
- Assigned port.
- Configuration file location.
- Internal service URL.
- Whether the port was verified as available.

Ensure that all YARP routes, HttpClient configurations, gRPC addresses, Kafka configurations, and Redis configurations use the assigned ports consistently.

For services supporting both HTTP and gRPC, allocate separate ports if required by the selected hosting configuration. Document both.

Do not modify the existing MySQL server port. Use the port on which the existing MySQL server is running.

### B. MySQL Database Creation

Use the existing MySQL server and create all 10 databases listed in Section 13.

- Reuse the existing MySQL username `abhig` and previously shared password.
- Inspect local configuration for existing credentials before requesting them again.
- Do not hardcode credentials in source files.
- Create all required databases and tables without overwriting existing data.
- Verify each microservice can connect to its respective database.

## 18. Documentation and Final Verification

Create a `README.md` containing:

- Project overview.
- Architecture and microservice responsibilities.
- Technology stack.
- Project folder structure.
- Database names and initialization instructions.
- Kafka topics and event flow.
- HttpClient and gRPC communication flows.
- YARP routing configuration.
- Authentication and authorization details.
- Redis caching implementation.
- Polly resilience configuration.
- Serilog configuration.
- Port allocation.
- Instructions to start each microservice.
- API endpoint documentation with sample request and response payloads.
- End-to-end business workflow explanations.

Also create separate Markdown documentation files explaining:

1. Each microservice's responsibilities and implementation.
2. All REST APIs and their request/response structures.
3. Synchronous communication using HttpClient and gRPC.
4. Kafka producers, consumers, topics, and event flows.
5. Database schema and table details.
6. Authentication and authorization.
7. Redis caching and Polly implementation.
8. How each of the six important business scenarios works end to end.
9. Port configuration and local application startup.

Finally, verify that:

- All 10 microservices are implemented.
- All assigned ports are unique and available.
- All MySQL databases and required tables are created.
- Each microservice connects to its respective database.
- Kafka producers and consumers are configured.
- HttpClient and gRPC communication are implemented.
- YARP routes point to the correct services.
- Authentication and authorization are functional.
- The six important business workflows are implemented.
- The application can be started locally.

Provide a final summary of all files created or modified, databases and tables created, APIs implemented, Kafka topics configured, ports assigned, and instructions for running the complete application locally.
