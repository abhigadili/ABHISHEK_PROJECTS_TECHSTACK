# Claude Code Prompt: Hospital / Healthcare Management System – Java Spring Boot Microservices

Create a complete **Hospital / Healthcare Management System** using **Java, Spring Boot, and Microservices Architecture**.

## 1. Project Requirements

- Project Name: `HospitalManagement`
- Technology: Java 21 + Spring Boot
- Architecture: Microservices
- Build Tool: Maven
- Database: MySQL
- ORM: Hibernate + Spring Data JPA
- API Gateway: Spring Cloud Gateway

Create a functional, independently structured microservices application with proper service-to-service communication, database integration, authentication, and implementation of the important healthcare business scenarios.

## 2. Technology Stack

Use the following technologies and frameworks:

| Requirement | Technology |
|---|---|
| Programming Language | Java 21 |
| Framework | Spring Boot |
| Architecture | Microservices |
| API Gateway | Spring Cloud Gateway |
| Synchronous Communication | WebClient and OpenFeign |
| Asynchronous Communication | Apache Kafka |
| ORM | Hibernate |
| Data Access | Spring Data JPA |
| Database | MySQL |
| Caching | Spring Data Redis |
| Circuit Breaker | Resilience4j |
| Authentication | Spring Security + OAuth2 / JWT |
| Background Processing | Kafka Consumers + Spring Scheduler |
| Logging | Log4j2 |
| Build Tool | Maven |

Use both **WebClient and OpenFeign** for synchronous service-to-service communication. Use Kafka for asynchronous event-driven communication.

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

- Its own Spring Boot application and Maven configuration.
- Its own package structure and responsibilities.
- REST controllers, service classes, repositories, and entities.
- Dedicated MySQL database.
- Spring Data JPA repositories and Hibernate entity mappings.
- Request and response DTOs.
- Global exception handling.
- Input validation.
- Proper logging using Log4j2.
- Appropriate API endpoints.
- Configuration through application properties or YAML files.

Do not tightly couple the services. Each service should own and manage its business data.

## 4. Synchronous Communication

Implement synchronous communication between microservices using both:

**WebClient**
- Use WebClient for non-blocking HTTP communication.
- Configure reusable WebClient instances.
- Handle HTTP errors, timeouts, and unavailable downstream services.
- Use it in appropriate service-to-service communication scenarios.

**OpenFeign**
- Use Spring Cloud OpenFeign for declarative REST communication.
- Configure Feign clients for the required downstream services.
- Handle service errors and response failures.
- Use it in appropriate service-to-service communication scenarios.

Do not use only one communication approach. Demonstrate both WebClient and OpenFeign in actual business flows.

## 5. Asynchronous Communication Using Kafka

Implement event-driven communication using Apache Kafka.

Create appropriate Kafka topics, producers, consumers, and event DTOs.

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
- When a lab report is generated, publish an event for the relevant downstream services.
- When a prescription is created, notify the Pharmacy Service.
- When a payment is completed, publish a payment event for the Notification Service.

Implement proper event handling, consumer error handling, and idempotency to avoid duplicate processing.

## 6. API Gateway

Implement Spring Cloud Gateway as the single entry point for external API requests.

Requirements:

- Configure routes for all 10 microservices.
- Forward requests to the appropriate services.
- Integrate Spring Security authentication and authorization.
- Handle unauthorized and forbidden requests.
- Configure common gateway-level error handling.
- Avoid exposing internal service endpoints directly to external clients.

Use appropriate route configuration and centralized security handling.

## 7. Authentication and Authorization

Implement authentication using Spring Security with OAuth2 / JWT.

Requirements:

- User login and authentication.
- JWT generation and validation.
- Role-based authorization.
- Secure REST endpoints.
- Appropriate roles such as ADMIN, DOCTOR, PATIENT, LAB_STAFF, PHARMACIST, and BILLING_STAFF.
- Restrict APIs according to the user's role and responsibilities.

Reuse a centralized authentication approach rather than implementing separate authentication logic in every microservice.

## 8. Redis Caching

Implement Spring Data Redis for caching.

Use caching in appropriate scenarios, such as:

- Doctor details.
- Hospital details.
- Doctor availability.
- Frequently accessed patient or appointment information where appropriate.

Implement cache creation, retrieval, update, and eviction.

Ensure that cache entries are invalidated or updated when the underlying data changes.

## 9. Circuit Breaker – Resilience4j

Integrate Resilience4j for synchronous service-to-service communication.

Requirements:

- Configure circuit breakers for downstream service calls.
- Configure appropriate failure thresholds and wait durations.
- Implement fallback methods where meaningful.
- Handle downstream service failures gracefully.
- Avoid cascading failures between microservices.

Demonstrate circuit breakers with both WebClient and OpenFeign integrations where appropriate.

## 10. Background Processing

Implement background processing using:

**Kafka Consumers**
- Process events asynchronously.
- Handle appointment-related events.
- Process lab requests and report events.
- Process billing and payment events.
- Trigger notification workflows.

**Spring Scheduler**
- Identify upcoming appointments.
- Send appointment reminders.
- Identify pending payments.
- Process scheduled healthcare-related tasks.
- Handle any other suitable periodic business operations.

Use configurable scheduling intervals rather than hardcoding business timings.

## 11. Important Business Scenarios

Implement the following end-to-end business workflows.

### Scenario 1: Patient Registration

- Register a new patient.
- Validate patient information.
- Prevent duplicate registrations using appropriate unique identifiers.
- Store patient details in the Patient Service database.
- Publish a PatientRegistered event to Kafka.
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

## 12. Database Design

Use MySQL with a separate database for each microservice.

Suggested databases:

- PatientDB
- DoctorDB
- AppointmentDB
- HospitalDB
- MedicalRecordsDB
- PrescriptionDB
- LaboratoryDB
- BillingDB
- PharmacyDB
- NotificationDB

Requirements:

- Create appropriate tables, columns, primary keys, foreign keys, and indexes.
- Use proper Hibernate entity relationships where required within each service.
- Use Spring Data JPA repositories for database operations.
- Use appropriate data types and constraints.
- Maintain data ownership within each microservice.
- Do not create cross-database foreign-key dependencies between microservices.
- Use DTOs and service APIs for accessing data owned by other services.
- Provide SQL scripts for database and table creation.

## 13. Project Structure

Organize the application with a clear structure, for example:

`Documents/PROJECTS_TECKSTACK/Java_Projects/HospitalManagement`

Include:

- API Gateway
- All 10 microservices
- Shared libraries only where genuinely required
- Kafka configuration
- Redis configuration
- MySQL initialization scripts
- Application configuration files
- README documentation

Keep each microservice independently executable.

## 14. Exclusions

Do not implement or introduce the following:

- Unit test cases or integration test cases.
- Monitoring and observability infrastructure.
- Kubernetes.
- Docker-based Kubernetes deployment.
- Prometheus.
- Grafana.
- Distributed tracing infrastructure.

Focus on implementing the actual application functionality and business workflows.

## 15. Implementation Guidelines

- Implement actual working REST APIs, not placeholder or mock implementations.
- Ensure all microservices communicate with each other correctly.
- Use WebClient, OpenFeign, and Kafka in meaningful business scenarios.
- Use proper dependency injection and layered architecture.
- Follow Spring Boot and Java best practices.
- Use centralized configuration where appropriate.
- Avoid unnecessary dependencies and duplicate implementations.
- Handle exceptions and invalid requests properly.
- Keep business logic in service classes rather than controllers.
- Use transactions appropriately within individual microservices.
- Avoid distributed database transactions. Handle cross-service workflows through event-driven coordination and suitable compensating actions where necessary.
- Ensure the application can be started and used locally.
- Provide configuration examples for MySQL, Kafka, and Redis.
- Do not leave important business workflows as TODO comments or incomplete implementations.

## 16. Documentation and Final Verification

Create a `README.md` containing:

- Project overview.
- Architecture and microservice responsibilities.
- Technology stack.
- Project folder structure.
- Database names and initialization instructions.
- Kafka topics and event flow.
- Synchronous communication flow using WebClient and OpenFeign.
- API Gateway routing configuration.
- Authentication and authorization details.
- Redis caching implementation.
- Resilience4j configuration.
- Instructions to start each microservice.
- API endpoint documentation with sample request and response payloads.
- End-to-end business workflow explanations.

## 17. Port Allocation and MySQL Database Creation

### A. Application Port Allocation

Assign a different port to every microservice and infrastructure component.

- Do not use common/default application ports or ports already occupied by other applications.
- Before assigning ports, inspect the currently occupied and listening ports on the machine.
- Also check the ports configured in other existing local projects.
- Prefer a dedicated, unused high-numbered port range for this project.
- Do not assume a port is available without checking it.
- Ensure that no two components in this project share the same port.

Suggested initial port allocation (verify availability before using):

| Component | Suggested Port |
|---|---:|
| API Gateway | 18080 |
| Patient Service | 18101 |
| Doctor Service | 18102 |
| Appointment Service | 18103 |
| Hospital Service | 18104 |
| Medical Records Service | 18105 |
| Prescription Service | 18106 |
| Laboratory Service | 18107 |
| Billing Service | 18108 |
| Pharmacy Service | 18109 |
| Notification Service | 18110 |
| Kafka | 19092 |
| Redis | 16379 |

If any suggested port is already occupied or configured in another existing project, select another available port.

Maintain a centralized port allocation document in the project, such as `PORT-CONFIGURATION.md`, containing:

- Component name.
- Assigned port.
- Application configuration location.
- Internal service URL.
- Whether the port was verified as available.

Ensure all service-to-service URLs, Kafka configurations, Redis configurations, and API Gateway routes use the newly assigned ports consistently.

Do not modify the existing MySQL server port. Use the port on which the existing MySQL server is running.

### B. Create MySQL Databases

Use the existing MySQL server and create all the databases required by this application.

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

MySQL connection requirements:

- Use the existing MySQL connection credentials previously shared for my development environment.
- The previously used MySQL username is `abhig`.
- Reuse the existing MySQL password and connection settings. Do not invent or replace credentials.
- If the password or connection details are not available in the local configuration, ask me for the missing details instead of guessing.
- Do not change the existing MySQL root account or existing user credentials.
- Do not create a new MySQL server instance.
- Do not modify or delete any existing databases.

Implementation requirements:

- Create all 10 databases in the existing MySQL server.
- Create the required tables, indexes, constraints, and relationships within their respective databases.
- Provide SQL initialization scripts in a dedicated project folder, such as `database/scripts/`.
- Use `CREATE DATABASE IF NOT EXISTS` to avoid accidentally recreating existing databases.
- Configure each microservice to connect to its respective database.
- Keep database credentials outside source code. Use environment variables or an external local configuration file.
- Provide an example environment configuration file without actual passwords.
- Verify database connectivity for every microservice.

Before creating or modifying database objects, inspect the existing MySQL databases and avoid overwriting existing data.

Also create separate Markdown documentation files explaining:

1. Each microservice's responsibilities and implementation.
2. All REST APIs and their request/response structures.
3. Synchronous communication between services.
4. Kafka producers, consumers, topics, and event flows.
5. Database schema and table details.
6. Authentication and authorization.
7. Redis caching and Resilience4j implementation.
8. How each of the six important business scenarios works end to end.

Finally, verify that the application has all 10 microservices, that the required configurations are present, and that the important business workflows are implemented. Provide a final summary of the files created or modified, databases and tables created, APIs implemented, Kafka topics configured, and instructions for running the complete application locally.
