# Claude Code Prompt: Food Delivery & Restaurant Management System – Java Spring Boot Microservices

## 1. Project Overview

Create a complete, production-style **Food Delivery and Restaurant Management System** using Java, Spring Boot, and Microservices Architecture.

The application must support customers, restaurants, restaurant administrators, delivery partners, and system administrators.

Implement a complete microservices-based backend using Java and Spring Boot, with synchronous and asynchronous communication between services.

The project must demonstrate real-world enterprise Java development concepts, including Spring Boot, Spring MVC, Servlets, Hibernate, JPA, REST APIs, WebClient, OpenFeign, Apache Kafka, Redis, MySQL, Log4j2, Elasticsearch, Kibana, and Maven.

Additionally, build a frontend application to interact with the microservices and provide administrative dashboards to monitor application activity, Kafka events, and system logs.

### Project location

- Base directory: `Documents/PROJECTS_TECKSTACK/Java_Projects/`
- Project name: `FoodDelivery_RestaurantManagement`
- Complete path: `Documents/PROJECTS_TECKSTACK/Java_Projects/FoodDelivery_RestaurantManagement`

### Technology stack

| Area | Technology |
|---|---|
| Programming language | Java (latest stable LTS version compatible with selected dependencies) |
| Backend framework | Spring Boot |
| Architecture | Microservices |
| Web framework | Spring MVC |
| Servlet | Jakarta Servlet API |
| ORM | Hibernate |
| Persistence | Spring Data JPA |
| Database | MySQL |
| Build tool | Maven |
| Synchronous communication | Spring WebClient, Spring Cloud OpenFeign |
| Asynchronous communication | Apache Kafka |
| Caching | Redis |
| Logging | Log4j2 |
| Log aggregation | Logstash |
| Log storage and search | Elasticsearch |
| Log visualization | Kibana |
| Frontend | Angular with TypeScript |
| API documentation | Springdoc OpenAPI / Swagger UI |
| Containerization for local infrastructure | Docker Compose |

Use compatible, stable versions of all dependencies. Do not mix incompatible Spring Boot, Spring Cloud, Java, Kafka, or Jakarta dependencies.

---

## 2. Important Architecture Requirements

Build this as a genuine microservices application, not as a monolithic Spring Boot application with multiple packages.

Each microservice must:

- Have its own Spring Boot application.
- Have its own Maven module and `pom.xml`.
- Run independently on its own port.
- Have its own database.
- Own its entities and repositories.
- Expose its own REST APIs.
- Implement its own business logic.
- Communicate with other services using WebClient, OpenFeign, or Kafka according to the requirement.
- Have independent configuration.
- Have appropriate exception handling.
- Have appropriate logging.
- Be independently deployable.

Use database-per-service architecture.

Do not allow one microservice to directly access another microservice's database.

Do not create a single shared database containing all microservice tables.

Shared libraries should only contain genuinely reusable technical components. Do not create shared domain entities that tightly couple services.

---

# 3. Microservices Architecture

Implement the following microservices.

## 3.1 API Gateway Service

**Purpose:** Single entry point for all frontend API requests.

Implement:

- Spring Cloud Gateway.
- Gateway routing.
- Route configuration.
- Service discovery integration if implemented.
- Authentication token validation.
- Authorization-related routing rules.
- Request forwarding.
- Response forwarding.
- Global exception handling.
- Request logging.
- Correlation ID propagation.
- Rate limiting.
- CORS configuration.
- Request filters.
- Response filters.
- Circuit breaker integration.
- Fallback handling.

All frontend requests should go through the API Gateway rather than directly calling individual microservices.

## 3.2 Service Discovery

Implement a service registry using Spring Cloud Netflix Eureka, where appropriate.

Features:

- Eureka Server.
- Service registration.
- Service discovery.
- Service health status.
- Service instance information.
- Load balancing.
- Dynamic service lookup.
- Service deregistration.

All relevant microservices should register themselves with the discovery server.

Configure gateway routing and service-to-service communication to use service discovery where appropriate.

## 3.3 Authentication and User Service

Manage customers, restaurant users, delivery partners, and administrative users.

Features:

- User registration.
- User login.
- Logout.
- JWT authentication.
- Access-token handling.
- Refresh-token handling.
- Password hashing.
- Password reset.
- Change password.
- User profile.
- User update.
- User account status.
- Role-based authorization.
- Permission-based authorization where appropriate.
- Customer management.
- Restaurant owner accounts.
- Delivery partner accounts.
- Admin accounts.

Suggested roles:

- CUSTOMER
- RESTAURANT_OWNER
- RESTAURANT_STAFF
- DELIVERY_PARTNER
- ADMIN
- SUPER_ADMIN

Implement roles according to actual application requirements.

Use Spring Security, JWT, and secure password hashing.

Do not store plain-text passwords.

## 3.4 Customer Service

Manage customer-specific information.

Features:

- Customer profile.
- Customer details.
- Customer address management.
- Multiple delivery addresses.
- Default address.
- Phone number.
- Email.
- Customer preferences.
- Customer account status.
- Customer order history integration.
- Customer activity.

## 3.5 Restaurant Service

Manage restaurant information and operations.

Features:

- Restaurant registration.
- Restaurant profile.
- Restaurant details.
- Restaurant address.
- Restaurant contact information.
- Restaurant opening hours.
- Restaurant closing hours.
- Operating days.
- Restaurant availability.
- Restaurant approval.
- Restaurant status.
- Restaurant image and logo.
- Restaurant ratings.
- Restaurant reviews.
- Restaurant search.
- Nearby restaurants.
- Restaurant categories.
- Cuisine types.
- Restaurant owner management.

Restaurant owners should be able to manage their own restaurant information.

Administrators should be able to approve, suspend, or deactivate restaurants.

## 3.6 Menu Service

Manage restaurant menus and food items.

Features:

- Menu creation.
- Menu categories.
- Food categories.
- Food item creation.
- Food item update.
- Food item deletion or deactivation.
- Food item details.
- Food images.
- Food descriptions.
- Food pricing.
- Food availability.
- Veg/non-veg classification.
- Food customization.
- Add-ons.
- Portion sizes.
- Food variants.
- Preparation time.
- Special instructions.
- Restaurant-specific menus.
- Search and filtering.

Examples of categories:

- Starters.
- Main Course.
- Biryani.
- Chinese.
- South Indian.
- North Indian.
- Desserts.
- Beverages.

Ensure menu items belong to the correct restaurant.

## 3.7 Cart Service

Manage customer shopping carts.

Features:

- Add item to cart.
- Update item quantity.
- Remove item.
- Clear cart.
- View cart.
- Add food customizations.
- Add special instructions.
- Calculate item totals.
- Calculate subtotal.
- Calculate applicable discounts.
- Calculate delivery charges.
- Calculate taxes.
- Calculate final total.

Handle restaurant-specific cart rules.

If the application allows only one restaurant per cart, enforce that rule clearly.

Do not treat frontend cart totals as authoritative. Validate final pricing through backend services before order placement.

Use Redis caching where suitable for temporary cart state.

## 3.8 Order Service

Manage complete food ordering workflows.

Features:

- Place order.
- Order confirmation.
- Order details.
- Order items.
- Order history.
- Order status.
- Order tracking.
- Order cancellation.
- Order modification where supported.
- Special instructions.
- Delivery address.
- Order summary.
- Order total.
- Order status history.
- Order search.
- Order filtering.
- Order pagination.

Implement a proper order lifecycle, such as:

```text
CREATED
  |
  v
PAYMENT_PENDING
  |
  v
CONFIRMED
  |
  v
RESTAURANT_ACCEPTED
  |
  v
PREPARING
  |
  v
READY_FOR_PICKUP
  |
  v
PICKED_UP
  |
  v
OUT_FOR_DELIVERY
  |
  v
DELIVERED
```

Also support appropriate alternative states:

- PAYMENT_FAILED
- REJECTED
- CANCELLED
- REFUND_PENDING
- REFUNDED

Implement valid status transitions and prevent invalid order state changes.

Do not allow the frontend to directly change authoritative order statuses.

## 3.9 Payment Service

Manage payments and refunds.

Features:

- Payment initiation.
- Payment verification.
- Payment status.
- Payment history.
- Payment failure handling.
- Payment cancellation.
- Refund initiation.
- Refund processing.
- Refund status.
- Transaction details.
- Payment method management where appropriate.

Use a payment provider integration abstraction.

For local development, provide a clearly identified payment sandbox or mock adapter only when a real provider is not configured. Never treat a mock payment as a real successful transaction.

Implement idempotency for payment requests and handle duplicate payment events safely.

Do not store sensitive card details.

## 3.10 Delivery Service

Manage delivery partners and delivery assignments.

Features:

- Delivery partner registration.
- Delivery partner profile.
- Availability status.
- Online/offline status.
- Delivery assignment.
- Accept/reject delivery assignment.
- Pickup details.
- Delivery address.
- Delivery status.
- Delivery history.
- Delivery completion.
- Delivery partner performance.
- Delivery partner ratings.
- Delivery assignment tracking.

Implement assignment workflows and communicate with the Order Service using the appropriate communication mechanism.

## 3.11 Notification Service

Manage application notifications.

Features:

- Order confirmation notification.
- Payment confirmation notification.
- Payment failure notification.
- Restaurant acceptance notification.
- Restaurant rejection notification.
- Food preparation notification.
- Delivery assignment notification.
- Order pickup notification.
- Out-for-delivery notification.
- Order delivered notification.
- Cancellation notification.
- Refund notification.
- User notifications.
- Read/unread status.
- Notification history.

Support notification channels through a suitable abstraction:

- Email.
- SMS.
- In-app notifications.

For local development, provide configurable adapters or sandbox implementations for external providers.

## 3.12 Review and Rating Service

Features:

- Restaurant ratings.
- Food item ratings.
- Delivery partner ratings.
- Customer reviews.
- Review submission.
- Review updates where allowed.
- Review deletion or moderation.
- Review listing.
- Rating aggregation.
- Admin review moderation.

Only permit valid reviews based on the application's order and eligibility rules.

## 3.13 Coupon and Promotion Service

Features:

- Coupon creation.
- Coupon activation/deactivation.
- Coupon expiry.
- Percentage discounts.
- Fixed amount discounts.
- Minimum order value.
- Maximum discount.
- Usage limits.
- User-specific coupon eligibility.
- Restaurant-specific coupons.
- Coupon validation.
- Coupon redemption history.
- Promotional campaigns.

Coupon validation must be performed by the backend.

## 3.14 Inventory Service

Manage restaurant food availability and inventory.

Features:

- Ingredient management.
- Inventory records.
- Stock quantities.
- Stock updates.
- Low-stock alerts.
- Ingredient consumption.
- Food item availability.
- Inventory history.
- Stock adjustments.
- Restaurant-specific inventory.

Implement inventory updates through appropriate service APIs and Kafka events.

## 3.15 Search Service

Implement search capabilities for:

- Restaurants.
- Food items.
- Cuisines.
- Categories.
- Locations.
- Available offers.

Use MySQL-based search initially, with a clean abstraction that can support a dedicated search engine later if needed.

## 3.16 Admin Service

Manage platform-wide administration.

Features:

- Admin dashboard.
- User management.
- Restaurant approvals.
- Restaurant management.
- Delivery partner management.
- Order management.
- Payment monitoring.
- Refund management.
- Coupon management.
- Review moderation.
- Inventory overview.
- System configuration.
- Application activity.

Use the appropriate services and APIs rather than accessing their databases directly.

---

# 4. Java and Spring Boot Concepts

Implement the project so that it demonstrates the important Java and Spring ecosystem concepts in actual business scenarios.

## 4.1 Core Java

Implement and apply:

- Classes and objects.
- Constructors.
- Encapsulation.
- Inheritance.
- Polymorphism.
- Abstraction.
- Interfaces.
- Abstract classes.
- Method overloading.
- Method overriding.
- Static members.
- Final keyword.
- Access modifiers.
- Packages.
- Exception handling.
- Custom exceptions.
- Collections Framework.
- List.
- Set.
- Map.
- Queue.
- Deque.
- ArrayList.
- LinkedList.
- HashMap.
- HashSet.
- TreeMap.
- Comparable.
- Comparator.
- Generics.
- Lambda expressions.
- Functional interfaces.
- Stream API.
- Optional.
- Method references.
- Date and Time API.
- Records.
- Enums.
- Immutable objects.
- Multithreading.
- ExecutorService.
- CompletableFuture.
- Synchronization.
- Concurrency utilities.
- Thread safety.
- JVM fundamentals.
- Garbage collection concepts.

Use these concepts where they improve the actual implementation rather than creating unrelated demonstration classes.

## 4.2 Servlets and Jakarta Servlet API

Demonstrate the servlet foundation of Spring MVC.

Include:

- Servlet architecture.
- Servlet lifecycle.
- Servlet API.
- HttpServlet.
- HttpServletRequest.
- HttpServletResponse.
- ServletConfig.
- ServletContext.
- RequestDispatcher.
- Forward and redirect.
- Filters.
- Servlet listeners.
- Session management.
- Cookies.
- Request parameters.
- Request attributes.
- Response headers.

Implement or demonstrate these concepts through appropriate Spring Boot servlet-container integration, servlet filters, listeners, and request processing.

Use the embedded servlet container provided by Spring Boot.

Do not build a separate legacy servlet application or use obsolete `javax.servlet` dependencies with modern Spring Boot.

Use compatible `jakarta.servlet` APIs.

## 4.3 Spring Core

Implement:

- Inversion of Control.
- Dependency Injection.
- ApplicationContext.
- BeanFactory.
- Spring Beans.
- Bean scopes.
- Bean lifecycle.
- Component scanning.
- `@Component`.
- `@Service`.
- `@Repository`.
- `@Controller`.
- `@RestController`.
- `@Configuration`.
- `@Bean`.
- `@Autowired` where appropriate.
- Constructor injection.
- `@Qualifier`.
- `@Primary`.
- Profiles.
- Property configuration.
- `@Value`.
- `@ConfigurationProperties`.
- Conditional bean configuration.
- Custom annotations where useful.

Prefer constructor injection over field injection.

## 4.4 Spring Boot

Implement:

- Spring Boot application.
- Auto-configuration.
- Starter dependencies.
- Embedded Tomcat.
- Spring Boot configuration.
- `application.yml`.
- Environment-specific profiles.
- Externalized configuration.
- Configuration properties.
- Spring Boot Actuator.
- Health endpoints.
- Readiness and liveness indicators where appropriate.
- Graceful shutdown.
- Startup configuration.
- Exception handling.
- Application events.
- Custom starters only if justified.

## 4.5 Spring MVC and REST APIs

Implement:

- Spring MVC.
- DispatcherServlet.
- Controllers.
- REST controllers.
- Request mappings.
- GET.
- POST.
- PUT.
- PATCH.
- DELETE.
- Path variables.
- Request parameters.
- Request bodies.
- Request headers.
- ResponseEntity.
- HTTP status codes.
- DTOs.
- Request DTOs.
- Response DTOs.
- Validation.
- Global exception handling.
- Pagination.
- Sorting.
- Filtering.
- File upload.
- File download.
- Multipart requests.
- Content negotiation.
- CORS.

Use proper DTOs instead of exposing JPA entities directly through REST APIs.

## 4.6 Hibernate and JPA

Implement:

- Hibernate ORM.
- Jakarta Persistence API.
- Spring Data JPA.
- Entity classes.
- EntityManager.
- Entity lifecycle.
- Entity states.
- Primary keys.
- Generated IDs.
- One-to-one relationships.
- One-to-many relationships.
- Many-to-one relationships.
- Many-to-many relationships where justified.
- Lazy loading.
- Eager loading.
- Cascade operations.
- Orphan removal.
- Embedded objects.
- Embeddable classes.
- Enumerated fields.
- Entity auditing.
- JPQL.
- Native SQL.
- Criteria API where useful.
- Specifications.
- Derived query methods.
- Custom repository queries.
- Pagination.
- Sorting.
- Transactions.
- Transaction propagation.
- Isolation levels.
- Optimistic locking.
- Pessimistic locking.
- N+1 query problem.
- Entity graphs.
- Fetch joins.
- Database indexes.

Use Hibernate through Spring Data JPA and ensure each microservice owns its own entities and repositories.

Avoid exposing lazy-loaded entities directly through API responses.

## 4.7 Spring Security

Implement:

- Spring Security.
- Authentication.
- Authorization.
- JWT.
- Access tokens.
- Refresh tokens.
- Password hashing.
- Password encoders.
- UserDetails.
- UserDetailsService.
- AuthenticationManager.
- SecurityFilterChain.
- Authentication filters.
- Authorization rules.
- Method-level security.
- Role-based access.
- Permission-based access.
- CORS.
- CSRF considerations.
- Secure session handling.
- Exception handling for unauthorized and forbidden requests.

Use secure authentication and authorization across the API Gateway and relevant microservices.

Do not assume that gateway validation alone is sufficient. Protect sensitive service endpoints appropriately.

## 4.8 Spring Validation and Exception Handling

Implement:

- Jakarta Bean Validation.
- `@Valid`.
- `@Validated`.
- `@NotNull`.
- `@NotBlank`.
- `@Size`.
- `@Email`.
- `@Min`.
- `@Max`.
- Custom validation annotations.
- Cross-field validation.
- Method validation.
- Custom exceptions.
- `@ControllerAdvice`.
- `@ExceptionHandler`.
- Standardized API error responses.

## 4.9 Spring AOP

Implement practical examples of:

- Aspect-oriented programming.
- Aspects.
- Advice.
- Pointcuts.
- Join points.
- Before advice.
- After advice.
- After returning.
- After throwing.
- Around advice.

Use AOP for cross-cutting concerns such as audit logging or execution timing where appropriate.

Do not use AOP as a replacement for normal business service logic.

---

# 5. Synchronous Microservice Communication

Implement synchronous communication using both Spring WebClient and Spring Cloud OpenFeign.

Use each approach in real business scenarios.

## 5.1 Spring WebClient

Implement:

- WebClient.
- WebClient.Builder.
- GET requests.
- POST requests.
- PUT requests.
- PATCH requests.
- DELETE requests.
- Request headers.
- Request body.
- Response body.
- Response handling.
- Error handling.
- Timeout handling.
- Retry policies.
- Exchange filters.
- Authentication propagation.
- Correlation ID propagation.
- Connection configuration.
- Reactive response handling.
- Blocking versus non-blocking execution.

Use WebClient for appropriate service-to-service operations, such as:

- Order Service retrieving customer details.
- Order Service retrieving restaurant details.
- Order Service validating menu items.
- Delivery Service retrieving order information.
- Admin Service retrieving operational summaries.

Do not call `.block()` indiscriminately. Keep reactive and imperative execution models consistent with the service design.

## 5.2 Spring Cloud OpenFeign

Implement:

- `@EnableFeignClients`.
- `@FeignClient`.
- Feign interfaces.
- Request mappings.
- Request parameters.
- Request headers.
- Request DTOs.
- Response DTOs.
- Custom error decoder.
- Request interceptor.
- Authentication propagation.
- Timeout configuration.
- Retry configuration.
- Circuit breaker integration.
- Service discovery integration.

Use OpenFeign for suitable synchronous communication, such as:

- Order Service calling Customer Service.
- Order Service calling Restaurant Service.
- Payment Service retrieving order information.
- Notification Service retrieving customer contact information.
- Admin Service calling other service APIs.

Do not use synchronous communication for every cross-service operation. Choose Kafka when the operation should be event-driven and loosely coupled.

---

# 6. Asynchronous Communication Using Apache Kafka

Kafka must be a major component of the architecture.

Implement real asynchronous communication between microservices using Kafka topics, producers, consumers, event DTOs, and consumer groups.

Do not create Kafka dependencies that are never used.

## 6.1 Kafka Infrastructure

Configure Kafka locally using Docker Compose.

Include:

- Kafka broker.
- KRaft mode or a compatible supported cluster configuration.
- Kafka bootstrap servers.
- Broker configuration.
- Topic configuration.
- Partitions.
- Replication factor appropriate for local development.
- Consumer groups.
- Offset management.
- Retention policies.
- Message serialization.
- Deserialization.
- Error handling.
- Dead-letter topics.
- Retry topics or suitable retry strategy.

Use a compatible Kafka client and Spring Kafka version.

## 6.2 Kafka Topics

Create appropriate topics for actual business events.

Suggested topic catalog:

| Topic | Purpose |
|---|---|
| `user.registered` | New user registration |
| `restaurant.registered` | Restaurant registration |
| `restaurant.approved` | Restaurant approval |
| `menu.item.created` | Food item creation |
| `menu.item.updated` | Food item update |
| `inventory.updated` | Inventory changes |
| `inventory.low-stock` | Low-stock notification |
| `order.created` | New order creation |
| `order.confirmed` | Order confirmation |
| `order.cancelled` | Order cancellation |
| `order.rejected` | Restaurant rejection |
| `order.status.updated` | Order status changes |
| `payment.initiated` | Payment initiation |
| `payment.success` | Successful payment |
| `payment.failed` | Failed payment |
| `refund.initiated` | Refund initiation |
| `refund.completed` | Refund completion |
| `delivery.assigned` | Delivery assignment |
| `delivery.accepted` | Delivery acceptance |
| `delivery.picked-up` | Food pickup |
| `delivery.completed` | Delivery completion |
| `notification.requested` | Notification request |
| `review.created` | New review submission |
| `coupon.redeemed` | Coupon redemption |

This is an initial topic catalog. Adjust the final topics according to the actual business workflows.

Do not create multiple redundant topics for the same event without a clear reason.

## 6.3 Kafka Producers

Implement producers in the appropriate microservices.

Examples:

**User Service**
- UserRegisteredEventProducer.

**Restaurant Service**
- RestaurantRegisteredEventProducer.
- RestaurantApprovedEventProducer.

**Menu Service**
- MenuItemCreatedEventProducer.
- MenuItemUpdatedEventProducer.

**Inventory Service**
- InventoryUpdatedEventProducer.
- LowStockEventProducer.

**Order Service**
- OrderCreatedEventProducer.
- OrderConfirmedEventProducer.
- OrderCancelledEventProducer.
- OrderStatusUpdatedEventProducer.

**Payment Service**
- PaymentInitiatedEventProducer.
- PaymentSuccessEventProducer.
- PaymentFailedEventProducer.
- RefundCompletedEventProducer.

**Delivery Service**
- DeliveryAssignedEventProducer.
- DeliveryAcceptedEventProducer.
- DeliveryCompletedEventProducer.

Implement:

- KafkaTemplate.
- Producer configuration.
- Producer properties.
- Key-based partitioning.
- Message keys.
- Event headers.
- Correlation IDs.
- Event timestamps.
- Serialization.
- Producer error handling.
- Asynchronous send callbacks.
- Delivery result logging.

Use appropriate message keys such as order ID, user ID, or restaurant ID to preserve ordering where required.

## 6.4 Kafka Consumers

Implement consumers in the relevant microservices.

Examples:

- Notification Service consumes `user.registered`.
- Notification Service consumes `order.created`.
- Notification Service consumes `payment.success`.
- Notification Service consumes `order.status.updated`.
- Inventory Service consumes relevant order confirmation or cancellation events.
- Delivery Service consumes eligible order events.
- Order Service consumes payment success and failure events.
- Restaurant Service consumes relevant order events.
- Review Service consumes delivered-order events where appropriate.

Implement:

- `@KafkaListener`.
- Consumer configuration.
- Consumer groups.
- Deserialization.
- Event DTO handling.
- Error handling.
- Retry handling.
- Dead-letter handling.
- Offset management.
- Idempotent event processing.
- Duplicate message protection.
- Consumer logging.

Consumers must not blindly trust incoming events. Validate the event structure and relevant business state.

## 6.5 Kafka Event DTOs

Create a clear event contract for every published business event.

Use Java records where appropriate.

Include common metadata where useful:

- Event ID.
- Event type.
- Event version.
- Event timestamp.
- Aggregate ID.
- Correlation ID.
- Producer service.
- Payload.

Example structure:

```java
public record OrderCreatedEvent(
    String eventId,
    String eventType,
    String eventVersion,
    LocalDateTime eventTimestamp,
    Long orderId,
    Long customerId,
    Long restaurantId,
    BigDecimal totalAmount,
    String correlationId
) {}
```

Adapt event DTOs to actual domain models.

Do not serialize Hibernate entities directly into Kafka messages.

Use event versioning and maintain backward compatibility when event contracts evolve.

## 6.6 Kafka Reliability and Transactional Workflows

Implement practical event reliability patterns:

- Idempotent consumers.
- Duplicate event detection.
- Retry policies.
- Dead-letter topics.
- Event failure handling.
- Correlation IDs.
- Message key strategy.
- Transactional outbox pattern for important database-to-Kafka consistency requirements.
- Outbox polling or publishing mechanism.
- Event audit records.

For example, order creation must not result in a lost Kafka event if the database transaction succeeds but Kafka publishing fails.

Use the transactional outbox pattern where appropriate.

For distributed business workflows, implement a Saga-style orchestration or choreography pattern.

Example order workflow:

1. Customer places an order.
2. Order Service creates the order.
3. Order-created event is published.
4. Payment Service processes payment.
5. Payment-success or payment-failed event is published.
6. Order Service updates the order status.
7. Restaurant receives the confirmed order.
8. Restaurant accepts or rejects it.
9. Delivery assignment is initiated when appropriate.
10. Notification Service sends relevant notifications.

Implement compensation actions for failure scenarios, such as payment failure, restaurant rejection, or order cancellation.

---

# 7. Kafka Monitoring and Management Dashboard

This is a mandatory feature.

Provide both a technical documentation view and a functional UI for Kafka topic and message monitoring.

Do not limit Kafka visibility to application logs.

## 7.1 Kafka Topic Management

Create a dedicated Kafka Monitoring section in the Angular frontend.

Display:

- All Kafka topics.
- Topic name.
- Topic description.
- Number of partitions.
- Replication factor.
- Topic configuration.
- Retention settings.
- Number of consumer groups using the topic.
- Producer services.
- Consumer services.
- Topic status where available.

Retrieve actual topic metadata using Kafka AdminClient through a dedicated backend monitoring component.

Do not connect the Angular application directly to Kafka.

## 7.2 Kafka Message History

Provide a UI to view historical Kafka messages.

Display:

- Topic name.
- Partition.
- Offset.
- Message key.
- Event ID.
- Event type.
- Event timestamp.
- Producer service.
- Consumer group information where available.
- Message payload.
- Headers.
- Processing status where tracked.
- Error information where applicable.

Support:

- Topic selection.
- Search.
- Filtering.
- Date range.
- Event type filtering.
- Pagination.
- Message detail view.
- JSON payload formatting.
- Copy message payload.

### Important message-history requirement

Kafka does not automatically provide a convenient, permanent historical UI for every message and consumer processing result.

Implement a dedicated event audit mechanism.

For relevant published and consumed events, persist appropriate audit information, including:

- Event ID.
- Topic.
- Partition.
- Offset.
- Key.
- Event type.
- Producer service.
- Consumer service.
- Consumer group.
- Event timestamp.
- Processing timestamp.
- Processing status.
- Error details where applicable.
- Message payload or a safe, redacted representation.

Use a dedicated Event Audit Service and an appropriate persistent store.

Use MySQL for the event audit database or a suitable existing centralized event store, with a clear reason for the choice.

Avoid duplicating large sensitive payloads unnecessarily. Mask sensitive data and define configurable retention.

The dashboard must show both actual Kafka topic/message metadata and persisted event processing history.

Do not claim that a message was consumed successfully merely because it was published successfully.

## 7.3 Producer and Consumer Monitoring

Provide a detailed producer/consumer view.

For each event, display:

- Which microservice produced it.
- Which producer class published it.
- Which topic received it.
- Which consumer services subscribe to the topic.
- Which consumer group processed it.
- Which consumer class handled it.
- Processing status.
- Processing time.
- Error details.
- Retry attempts where tracked.

Provide a visual event-flow view showing:

`Producer Service → Kafka Topic → Consumer Service`

Show the actual configured topic relationships rather than hardcoded sample relationships.

## 7.4 Consumer Group Monitoring

Display:

- Consumer group names.
- Topics subscribed to.
- Consumer instances where available.
- Partition assignments.
- Current offsets.
- Log end offsets.
- Consumer lag.
- Group state.
- Last observed activity.

Use Kafka AdminClient and supported Kafka APIs for actual metadata.

Do not invent consumer lag or group status values.

## 7.5 Kafka Message Publishing and Replay

Where appropriate, provide administrative capabilities to:

- Publish a test event to an approved topic.
- Inspect message payloads.
- View event history.
- Retry failed business-event processing through a safe application-level retry mechanism.

Do not provide unrestricted production-topic message deletion or arbitrary offset manipulation through the UI.

For replay functionality, use a controlled mechanism with duplicate protection and clear authorization.

## 7.6 Kafka Documentation

Create a Kafka architecture and event-flow documentation section inside the project.

Include:

- Kafka architecture.
- Topic catalog.
- Topic purpose.
- Topic partitions.
- Producer service mapping.
- Producer class mapping.
- Consumer service mapping.
- Consumer group mapping.
- Consumer class mapping.
- Event DTO structure.
- Event payload examples.
- Event lifecycle.
- Message keys.
- Retry strategy.
- Dead-letter topic strategy.
- Outbox pattern.
- Idempotency strategy.
- Event ordering considerations.
- Failure scenarios.
- Saga workflow.

Also provide a Kafka monitoring screen in the Angular application that presents the same essential information interactively.

The documentation and UI must reflect the actual implementation. Do not create documentation that describes hypothetical topics or classes that do not exist.

---

# 8. Redis Caching

Implement Redis for distributed caching and suitable temporary application state.

Include:

- Redis configuration.
- Redis connection.
- Spring Data Redis.
- RedisTemplate.
- StringRedisTemplate.
- Cache abstraction.
- `@EnableCaching`.
- `@Cacheable`.
- `@CachePut`.
- `@CacheEvict`.
- TTL.
- Cache key strategy.
- Cache serialization.
- Cache invalidation.
- Cache error handling.

Apply Redis caching to suitable data:

- Restaurant details.
- Restaurant listings.
- Food categories.
- Restaurant menus.
- Menu item details.
- Popular food items.
- Cuisine categories.
- Coupon information.
- Frequently requested reference data.

Use cache invalidation when underlying data changes.

Do not cache sensitive authentication data or payment information unnecessarily.

Implement cache TTLs appropriate to the data type.

Provide a clear explanation of cache usage and invalidation in the implementation.

---

# 9. MySQL Database Design

Use MySQL as the primary relational database.

Use the MySQL credentials previously provided for local development, if available in the environment or project configuration.

Do not invent credentials or expose passwords in source code.

If the credentials are unavailable, ask me to provide them instead of guessing.

Create separate databases for the microservices.

Suggested databases:

| Microservice | Database |
|---|---|
| User Service | `food_user_db` |
| Customer Service | `food_customer_db` |
| Restaurant Service | `food_restaurant_db` |
| Menu Service | `food_menu_db` |
| Cart Service | `food_cart_db` |
| Order Service | `food_order_db` |
| Payment Service | `food_payment_db` |
| Delivery Service | `food_delivery_db` |
| Notification Service | `food_notification_db` |
| Review Service | `food_review_db` |
| Coupon Service | `food_coupon_db` |
| Inventory Service | `food_inventory_db` |
| Event Audit Service | `food_event_audit_db` |
| Admin Service | `food_admin_db` where persistence is genuinely needed |

Adjust the final database list according to the services that actually require persistent data.

### Database requirements

- Create databases independently.
- Configure each microservice with its own database.
- Use Hibernate/JPA entities.
- Create proper primary keys.
- Create foreign keys within each service's database.
- Define relationships.
- Create indexes.
- Define unique constraints.
- Use appropriate data types.
- Use decimal types for monetary values.
- Use audit fields.
- Use appropriate date/time fields.
- Configure database connection pools.
- Configure transaction management.
- Use database migrations with Flyway or Liquibase.

Do not create cross-database foreign-key dependencies between microservices.

Do not let one service query another service's database.

---

# 10. Log4j2 Centralized Logging

Use Log4j2 as the application logging implementation.

Do not use Logback as the primary logging backend.

Configure compatible Log4j2 dependencies for Spring Boot.

Implement:

- Log4j2 configuration.
- `log4j2-spring.xml`.
- Console logging.
- Rolling file logging.
- Size-based rolling.
- Time-based rolling.
- Log levels.
- Structured JSON logging.
- Correlation IDs.
- Trace IDs where available.
- Service name.
- Environment name.
- Request path.
- HTTP method.
- Response status.
- Execution duration.
- Exception details.

Include appropriate logging for:

- Incoming API requests.
- Outgoing HTTP requests.
- Service-to-service calls.
- Kafka message publishing.
- Kafka message consumption.
- Database operations where appropriate.
- Cache hits and misses.
- Business operations.
- Payment workflows without sensitive data.
- Order status changes.
- Application errors.

Avoid logging passwords, access tokens, refresh tokens, payment credentials, or sensitive customer information.

Use a consistent logging format across microservices.

---

# 11. Local Elasticsearch, Logstash, and Kibana

Set up a local centralized logging environment using:

- Elasticsearch.
- Logstash.
- Kibana.
- Log4j2 JSON log output.

Use Docker Compose for local infrastructure.

Implement the following flow:

`Spring Boot Microservices → Log4j2 JSON Logs → Logstash → Elasticsearch → Kibana`

Configure:

- Elasticsearch service.
- Logstash service.
- Kibana service.
- Logstash pipeline.
- JSON log parsing.
- Elasticsearch indexing.
- Index naming strategy.
- Index lifecycle/retention configuration where appropriate.
- Kibana data view.
- Timestamp field.
- Service name field.
- Log level field.
- Correlation ID field.
- Trace ID field.
- Exception details.

All relevant microservices must send their logs into the centralized logging pipeline.

## 11.1 Kibana Dashboard

Create a local Kibana dashboard with:

- Total log count.
- Logs by microservice.
- Logs by log level.
- Error count.
- Warning count.
- Information logs.
- Recent errors.
- API request activity.
- Kafka producer logs.
- Kafka consumer logs.
- Redis cache activity.
- Payment-related operational events without sensitive details.
- Order lifecycle activity.
- Exception trends.
- Time-based log filtering.
- Correlation ID search.
- Trace ID search.

Make Kibana accessible through its local development URL and configure a usable dashboard/data view.

## 11.2 Logging UI in Angular

Create a dedicated Logging and Observability section in the Angular application.

Provide:

- Service-wise log overview.
- Log level filters.
- Time range filters.
- Search by correlation ID.
- Search by trace ID.
- Recent error list.
- Log detail view.
- Exception stack trace view.
- Kafka-related log filters.
- Order-related operational log filters.
- Link to open Kibana.

Retrieve logs using a secure backend integration with Elasticsearch, either through the Event Audit/Monitoring Service or a dedicated Logging Service.

Do not connect Angular directly to Elasticsearch.

Use a controlled search API and enforce administrative authorization.

Kibana remains the primary full-featured log exploration tool. The Angular logging UI should provide an application-integrated operational view.

---

# 12. Distributed Tracing and Correlation

Implement correlation IDs across requests and asynchronous events.

Use Micrometer Tracing and compatible tracing infrastructure if appropriate.

Implement:

- Correlation ID generation.
- Correlation ID propagation through gateway.
- Correlation ID propagation through WebClient.
- Correlation ID propagation through OpenFeign.
- Correlation ID propagation through Kafka headers.
- Correlation ID in Log4j2 logs.
- Trace ID where supported.
- Request-to-event traceability.

A single customer order should be traceable across:

`API Gateway → Order Service → Payment Service → Kafka → Restaurant Service → Delivery Service → Notification Service`

Provide a way to search operational logs by correlation ID.

---

# 13. Frontend Application Using Angular

Create the Angular frontend in a separate `frontend/` directory.

Use the latest stable Angular version compatible with the selected Java backend architecture.

Implement:

- Angular standalone components.
- Angular Router.
- Lazy loading.
- Signals.
- RxJS.
- Reactive Forms.
- HttpClient.
- HTTP interceptors.
- Route guards.
- Dependency Injection.
- Shared components.
- Services.
- Pipes.
- Directives.
- Angular Material.
- Responsive layouts.
- Role-based navigation.

Suggested frontend structure:

```text
frontend/
├── src/
│   └── app/
│       ├── core/
│       │   ├── auth/
│       │   ├── guards/
│       │   ├── interceptors/
│       │   ├── services/
│       │   └── models/
│       │
│       ├── shared/
│       │   ├── components/
│       │   ├── directives/
│       │   └── pipes/
│       │
│       ├── layout/
│       ├── features/
│       │   ├── authentication/
│       │   ├── customer/
│       │   ├── restaurants/
│       │   ├── menu/
│       │   ├── cart/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── delivery/
│       │   ├── reviews/
│       │   ├── coupons/
│       │   ├── inventory/
│       │   ├── restaurant-admin/
│       │   ├── system-admin/
│       │   ├── kafka-monitoring/
│       │   └── logging/
│       │
│       ├── app.config.ts
│       └── app.routes.ts
│
├── angular.json
├── package.json
└── ...
```

Adapt the structure as needed.

## 13.1 Customer Screens

Implement:

- Registration.
- Login.
- Forgot password.
- Customer dashboard.
- Restaurant listing.
- Restaurant search.
- Nearby restaurants.
- Cuisine categories.
- Restaurant details.
- Menu listing.
- Food details.
- Food customization.
- Cart.
- Checkout.
- Address selection.
- Coupon application.
- Payment.
- Order confirmation.
- Order tracking.
- Order history.
- Order details.
- Order cancellation.
- Refund status.
- Reviews and ratings.
- Customer profile.
- Address management.
- Notifications.

## 13.2 Restaurant Owner Dashboard

Implement:

- Restaurant dashboard.
- Restaurant profile.
- Restaurant operating hours.
- Restaurant availability.
- Menu management.
- Food item management.
- Food categories.
- Pricing management.
- Inventory overview.
- Incoming orders.
- Accept/reject orders.
- Food preparation status.
- Order history.
- Restaurant reviews.
- Sales summary.
- Notifications.

Only show operations supported by the backend.

## 13.3 Delivery Partner Dashboard

Implement:

- Delivery partner login.
- Profile.
- Availability status.
- Assigned orders.
- Accept/reject assignment.
- Pickup information.
- Customer delivery information.
- Delivery status updates.
- Delivery history.
- Performance summary.
- Notifications.

## 13.4 Admin Dashboard

Implement:

- Overall dashboard.
- User management.
- Restaurant approvals.
- Restaurant management.
- Menu overview.
- Order monitoring.
- Payment monitoring.
- Refund monitoring.
- Delivery monitoring.
- Coupon management.
- Review moderation.
- Inventory overview.
- System activity.

## 13.5 Kafka Monitoring UI

Implement the Kafka Monitoring Dashboard described earlier.

Provide separate screens or tabs for:

- Topics.
- Topic details.
- Message history.
- Message details.
- Producers.
- Consumers.
- Consumer groups.
- Consumer lag.
- Event flow.
- Failed messages.
- Dead-letter topics.
- Event audit history.

## 13.6 Logging and Observability UI

Implement:

- Microservice health overview.
- Log search.
- Error logs.
- Warning logs.
- Service-wise logs.
- Correlation ID search.
- Trace ID search.
- Kafka activity logs.
- Redis activity logs.
- Link to Kibana.

---

# 14. Microservice Resilience and Fault Tolerance

Implement appropriate resilience patterns.

Include:

- Resilience4j.
- Circuit breaker.
- Retry.
- Rate limiter.
- Bulkhead.
- Time limiter.
- Fallback methods.
- Timeout configuration.
- Graceful degradation.
- Service health checks.

Apply these patterns to suitable synchronous service-to-service calls.

Do not retry non-idempotent operations blindly, especially payments and order creation.

Define which failures should be retried and which should immediately return an error.

---

# 15. Distributed Transactions and Business Consistency

Implement realistic distributed business workflows.

Include:

- Database transactions within each service.
- Transaction boundaries.
- Saga orchestration or choreography.
- Transactional outbox.
- Idempotent consumers.
- Duplicate event protection.
- Compensation operations.
- Eventual consistency.
- Failure recovery.

Example: Food order workflow.

1. Customer submits an order.
2. Order Service validates the request.
3. Order Service creates a pending order.
4. Payment Service processes payment.
5. Kafka publishes the payment result.
6. Order Service updates order status.
7. Restaurant Service receives the order.
8. Restaurant accepts or rejects the order.
9. Inventory is updated as appropriate.
10. Delivery Service assigns a delivery partner.
11. Notification Service sends status notifications.
12. Customer sees the latest order status.

Implement the failure cases as well:

- Payment failure.
- Payment timeout.
- Duplicate payment callback.
- Restaurant rejection.
- Inventory shortage.
- Delivery assignment failure.
- Order cancellation.
- Refund failure.
- Kafka consumer failure.

Do not pretend that distributed database transactions are automatically available across microservices.

---

# 16. File Upload and Storage

Support file uploads where required.

Examples:

- Restaurant logo.
- Restaurant images.
- Food item images.
- Customer profile pictures.

Implement:

- Multipart file upload.
- File validation.
- File size restrictions.
- File type restrictions.
- Safe file naming.
- File storage abstraction.
- File retrieval.
- File deletion.
- Secure access to private files where needed.

For local development, use local file storage or a suitable local object-storage service.

Do not store large image binaries directly in MySQL unless there is a justified requirement.

---

# 17. API Documentation

Use Springdoc OpenAPI and Swagger UI.

Provide API documentation for each microservice.

Include:

- API endpoints.
- HTTP methods.
- Request DTOs.
- Response DTOs.
- Required headers.
- Authentication requirements.
- Authorization requirements.
- Validation rules.
- Error responses.
- Example requests.
- Example responses.

Also provide a gateway-level API documentation entry point where practical.

Keep API documentation aligned with the actual implementation.

---

# 18. Maven Build Architecture

Use Maven as the build tool.

Create a parent Maven project with independently buildable service modules.

Suggested structure:

```text
FoodDelivery_RestaurantManagement/
│
├── pom.xml
│
├── api-gateway/
│   └── pom.xml
│
├── service-discovery/
│   └── pom.xml
│
├── user-service/
│   └── pom.xml
│
├── customer-service/
│   └── pom.xml
│
├── restaurant-service/
│   └── pom.xml
│
├── menu-service/
│   └── pom.xml
│
├── cart-service/
│   └── pom.xml
│
├── order-service/
│   └── pom.xml
│
├── payment-service/
│   └── pom.xml
│
├── delivery-service/
│   └── pom.xml
│
├── notification-service/
│   └── pom.xml
│
├── review-service/
│   └── pom.xml
│
├── coupon-service/
│   └── pom.xml
│
├── inventory-service/
│   └── pom.xml
│
├── search-service/
│   └── pom.xml
│
├── admin-service/
│   └── pom.xml
│
├── event-audit-service/
│   └── pom.xml
│
├── frontend/
│
├── infrastructure/
│   ├── docker-compose.yml
│   ├── kafka/
│   ├── redis/
│   ├── elasticsearch/
│   ├── logstash/
│   └── kibana/
│
└── ...
```

This is a proposed structure. Adjust it based on the final service boundaries.

### Maven requirements

- Parent POM.
- Dependency management.
- Module declarations.
- Spring Boot Maven plugin.
- Java compiler configuration.
- Compatible Spring Cloud BOM.
- Shared dependency versions.
- Independent service builds.
- Consistent plugin versions.
- Maven profiles where appropriate.

Use `mvn clean install` from the root project to build the modules where the dependency structure permits it.

Also ensure each service can be built and run independently.

Do not put all microservice implementation code into one Maven module.

---

# 19. Local Infrastructure and Configuration

Use Docker Compose for the infrastructure required for local development.

Include services for:

- Kafka.
- Redis.
- Elasticsearch.
- Logstash.
- Kibana.
- MySQL if required for local database setup.

Service discovery and application microservices may run locally through Maven commands or through containerized configurations, but both approaches must be clearly supported where practical.

Provide:

- Port configuration.
- Service configuration.
- Environment variables.
- Database configuration.
- Kafka configuration.
- Redis configuration.
- Elasticsearch configuration.
- Logstash pipeline configuration.
- Kibana configuration.
- Health checks.
- Persistent volumes where appropriate.

Use `.env` or equivalent local configuration for secrets.

Do not commit real credentials or hardcode passwords in Java source code.

Do not assume MySQL credentials if they are not available in the environment.

---

# 20. Application Monitoring and Health

Use Spring Boot Actuator.

Expose appropriate operational endpoints:

- Health.
- Info.
- Metrics.
- Readiness.
- Liveness where applicable.

Provide an application-level service monitoring screen showing:

- Microservice name.
- Service URL.
- Service port.
- Service health.
- Database connectivity status where safely available.
- Kafka connectivity status.
- Redis connectivity status.
- Last observed health check.

Do not expose sensitive Actuator endpoints publicly.

Use appropriate security and management endpoint configuration.

---

# 21. Configuration and Environment Management

Use externalized configuration.

Implement:

- `application.yml`.
- Environment variables.
- Development profile.
- Production profile.
- Service-specific configuration.
- Database properties.
- Kafka properties.
- Redis properties.
- Logging properties.
- Gateway routing configuration.
- Service discovery configuration.

Use Spring Cloud Config only if it provides genuine value for this project. Do not introduce unnecessary infrastructure.

Keep credentials outside source code.

---

# 22. Business Scenarios to Implement

The following scenarios must work end to end.

### Scenario 1: Customer registration and login

- Customer registers.
- User Service validates and stores the user.
- Password is securely hashed.
- User registration event is published.
- Notification Service consumes the event.
- Customer receives a registration notification.
- Customer logs in and receives the appropriate authentication credentials.

### Scenario 2: Restaurant registration and approval

- Restaurant owner registers.
- Restaurant information is submitted.
- Admin reviews the restaurant.
- Admin approves the restaurant.
- Restaurant approval event is published.
- Restaurant becomes available for customer searches.

### Scenario 3: Menu management

- Restaurant owner creates food categories.
- Restaurant owner adds food items.
- Menu Service stores menu information.
- Menu events are published.
- Relevant caches are invalidated.
- Customers see updated menus.

### Scenario 4: Add food to cart

- Customer searches restaurants.
- Customer opens a restaurant.
- Customer selects food items.
- Customer customizes food.
- Customer adds items to cart.
- Cart Service stores cart information.
- Redis is used where appropriate.

### Scenario 5: Place an order

- Customer selects delivery address.
- Customer applies a coupon.
- Backend validates item availability and pricing.
- Order Service creates an order.
- Payment Service processes payment.
- Kafka events communicate the result.
- Order status is updated.
- Restaurant receives the order.
- Notification Service sends notifications.

### Scenario 6: Restaurant prepares the order

- Restaurant receives a new order.
- Restaurant accepts or rejects it.
- Order status is updated.
- Kafka publishes status events.
- Customer receives updates.

### Scenario 7: Delivery assignment

- Order becomes ready for pickup.
- Delivery Service finds an eligible delivery partner.
- Delivery partner receives an assignment.
- Delivery partner accepts the order.
- Pickup and delivery statuses are updated.
- Customer sees the latest status.

### Scenario 8: Order cancellation and refund

- Customer requests cancellation.
- Backend validates cancellation eligibility.
- Order status is updated.
- Payment Service initiates refund where applicable.
- Kafka publishes cancellation/refund events.
- Notification Service updates the customer.
- Refund status is available in the UI.

### Scenario 9: Kafka monitoring

- Customer places an order.
- Relevant Kafka events are published.
- Consumers process the events.
- Event audit records are persisted.
- Admin opens Kafka Monitoring.
- Admin can view topics, event payloads, producers, consumers, consumer groups, and processing status.

### Scenario 10: Centralized logging

- Customer performs an operation.
- Multiple microservices process the request.
- Correlation ID propagates through synchronous calls and Kafka events.
- Log4j2 produces structured logs.
- Logstash processes the logs.
- Elasticsearch stores the logs.
- Kibana displays the logs.
- Admin can search using correlation ID from the Angular logging screen.

---

# 23. Implementation Phases

Follow the implementation order below. Do not generate everything as empty classes and placeholder APIs.

**Phase 1 – Architecture and Project Setup**

- Establish project structure.
- Create Maven parent project.
- Configure Java and Spring Boot.
- Create service modules.
- Configure common dependency versions.
- Configure local infrastructure.
- Establish service ports.

**Phase 2 – Database and Persistence**

- Create service-specific MySQL databases.
- Configure Hibernate/JPA.
- Create entities.
- Create repositories.
- Implement database migrations.
- Define relationships and indexes.

**Phase 3 – Core Services**

- User Service.
- Customer Service.
- Restaurant Service.
- Menu Service.
- Authentication and security.

**Phase 4 – Business Services**

- Cart Service.
- Order Service.
- Payment Service.
- Delivery Service.
- Notification Service.
- Review Service.
- Coupon Service.
- Inventory Service.
- Search Service.
- Admin Service.

**Phase 5 – Synchronous Communication**

- Configure WebClient.
- Configure OpenFeign.
- Implement actual service-to-service calls.
- Implement timeouts.
- Implement error handling.
- Implement resilience patterns.

**Phase 6 – Kafka Integration**

- Configure Kafka.
- Create topics.
- Implement producers.
- Implement consumers.
- Create event DTOs.
- Configure consumer groups.
- Implement retries.
- Implement dead-letter topics.
- Implement idempotency.
- Implement transactional outbox.
- Implement Saga workflows.

**Phase 7 – Redis**

- Configure Redis.
- Implement caching.
- Implement TTL.
- Implement cache invalidation.
- Apply caching to appropriate services.

**Phase 8 – Logging and Kibana**

- Configure Log4j2.
- Configure structured logging.
- Configure Logstash.
- Configure Elasticsearch.
- Configure Kibana.
- Create Kibana dashboards.
- Configure correlation IDs.

**Phase 9 – Kafka Monitoring and Event Audit**

- Implement Kafka metadata monitoring.
- Implement Event Audit Service.
- Persist event history.
- Implement consumer group monitoring.
- Implement producer/consumer mappings.
- Implement message search APIs.

**Phase 10 – Angular Frontend**

- Create Angular project.
- Implement authentication.
- Implement customer screens.
- Implement restaurant owner screens.
- Implement delivery partner screens.
- Implement admin screens.
- Implement Kafka monitoring UI.
- Implement logging UI.
- Integrate all screens with gateway APIs.

**Phase 11 – Integration and Verification**

- Build all Maven modules.
- Verify each microservice starts independently.
- Verify database connectivity.
- Verify WebClient communication.
- Verify OpenFeign communication.
- Verify Kafka publishing and consuming.
- Verify Redis caching.
- Verify Log4j2 output.
- Verify Logstash and Elasticsearch ingestion.
- Verify Kibana dashboards.
- Verify Angular-to-gateway integration.
- Verify complete order lifecycle.

---

# 24. Code Quality and Implementation Standards

Follow these implementation practices:

- Use clean and maintainable Java code.
- Use meaningful package names.
- Use appropriate design patterns.
- Use DTOs for API communication.
- Use constructor injection.
- Separate controllers, services, repositories, and configuration.
- Keep business logic out of controllers.
- Avoid unnecessary static methods.
- Avoid giant service classes.
- Avoid duplicated code.
- Use meaningful exception classes.
- Use proper transaction boundaries.
- Use structured logging.
- Use configuration properties rather than scattered hardcoded values.
- Use appropriate Java records.
- Use MapStruct where it provides value.
- Use Lombok only where useful.
- Use pagination for large collections.
- Handle concurrency correctly.
- Handle duplicate Kafka events.
- Avoid blocking reactive operations unnecessarily.
- Use appropriate API response structures.
- Implement security at the appropriate boundaries.

Do not introduce unnecessary technologies simply to increase the number of dependencies.

---

# 25. Final Acceptance Criteria

The project is complete only when all of the following are satisfied:

1. A working Java Spring Boot microservices project exists at the specified location.
2. Each business microservice is an independently runnable application.
3. Maven is used as the build tool.
4. Each service has its own database where persistence is required.
5. MySQL is used for relational persistence.
6. Hibernate and Spring Data JPA are implemented.
7. Spring MVC and Jakarta Servlet concepts are demonstrated.
8. Spring Security and JWT authentication are implemented.
9. WebClient is used for actual synchronous service communication.
10. OpenFeign is used for actual synchronous service communication.
11. Kafka is used for actual asynchronous service communication.
12. Appropriate Kafka topics are created.
13. Producers publish real business events.
14. Consumers process real business events.
15. Event DTOs are implemented.
16. Consumer groups are configured.
17. Retry and dead-letter handling are implemented.
18. Event idempotency is implemented.
19. Transactional outbox is implemented for critical event flows.
20. Redis caching is implemented with appropriate TTL and invalidation.
21. Log4j2 is configured across the microservices.
22. Structured logs are generated.
23. Logstash collects and processes logs.
24. Elasticsearch stores centralized logs.
25. Local Kibana is accessible and contains useful dashboards.
26. Kafka topic metadata is visible in the Angular UI.
27. Kafka message history is available through a persistent event audit mechanism.
28. Producer-to-topic-to-consumer relationships are visible in the UI.
29. Consumer groups and lag are displayed using actual Kafka metadata.
30. Kafka architecture and event-flow documentation reflects the actual implementation.
31. Angular provides functional customer, restaurant, delivery, and admin interfaces.
32. Angular provides Kafka monitoring and logging interfaces.
33. The complete order lifecycle works across the relevant microservices.
34. Correlation IDs can be used to trace requests across services and Kafka events.
35. All infrastructure can be started locally using the provided configuration.
36. No service directly accesses another service's database.
37. No major feature is left as an empty class, hardcoded response, or placeholder implementation.

**Final instruction:** Build this as a complete, functional, enterprise-style Food Delivery and Restaurant Management application. Prioritize real microservice boundaries, actual synchronous and asynchronous communication, reliable Kafka event processing, meaningful database design, Redis caching, centralized Log4j2 logging, local Kibana dashboards, and a functional Angular UI. Do not stop after creating project skeletons or sample CRUD endpoints. Implement the actual business workflows and verify that the services communicate correctly.
