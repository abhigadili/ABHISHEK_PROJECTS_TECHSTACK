# Technology Stack - Integration/Middleware Team

> Source: [Integration Team - Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2234515567/Integration+Team)

## Programming Language

| Technology | Version | Link |
|-----------|---------|------|
| **Java** | 21 (Amazon Corretto) | [Wikipedia](https://en.wikipedia.org/wiki/Java_(programming_language)) |

## Frameworks

| Technology | Purpose | Link |
|-----------|---------|------|
| **Spring Boot** | Application framework (auto-config, embedded server, DI) | [spring.io](https://spring.io/projects/spring-boot) |
| **Spring** | Core framework (IoC, AOP, data access) | [spring.io](https://spring.io/) |
| **Spring Integration** | Enterprise Integration Patterns (message channels, routers, transformers) | [spring.io](https://spring.io/projects/spring-integration) |
| **Spring Cloud** | Distributed systems (config server, service discovery, cloud bus) | [spring.io](https://spring.io/projects/spring-cloud) |
| **Spring Cloud Config** | Git-backed centralized configuration management | |
| **Spring Cloud Bus** | Event-driven config refresh across service instances (via Kafka) | |
| **Spring Data MongoDB** | MongoDB ORM and repository abstraction | |
| **Spring Security** | Authentication and authorization | |
| **Apache Helix** | Dynamic partitioning framework for distributed systems | [helix.apache.org](https://helix.apache.org/) |

## Event Streaming & Message Brokers

| Technology | Purpose | Link |
|-----------|---------|------|
| **Apache Kafka** | Event streaming platform (async messaging, audit, CompQ) | [kafka.apache.org](https://kafka.apache.org/) |
| **RabbitMQ** | Message broker (request buffering during migrations) | [rabbitmq.com](https://www.rabbitmq.com/) |

## Databases

| Technology | Purpose | Link |
|-----------|---------|------|
| **MongoDB** | Primary data store (MainDB, ActDB) | [mongodb.com](https://www.mongodb.com/) |
| **Amazon DynamoDB** | Buffer consumption status tracking | [aws.amazon.com/dynamodb](https://aws.amazon.com/dynamodb/) |
| **Amazon Aurora (PostgreSQL)** | Relational database (TempDB in MGM env) | [aws.amazon.com/rds/aurora](https://aws.amazon.com/rds/aurora/) |
| **Elasticsearch** | Search and analytics | |

## Java Libraries

| Library | Purpose | Link |
|---------|---------|------|
| **Lombok** | Reduces boilerplate code (@Data, @Builder, @Slf4j) | [projectlombok.org](https://projectlombok.org/) |
| **MapStruct** | Type-safe bean-to-bean mapping (code generation) | [mapstruct.org](https://mapstruct.org/) |
| **OpenFeign** | Declarative HTTP client | [spring.io](https://spring.io/projects/spring-cloud-openfeign) |
| **RestTemplate** | Synchronous HTTP client (Spring built-in) | |
| **Jackson** | JSON serialization/deserialization | [Wikipedia](https://en.wikipedia.org/wiki/Jackson_(API)) |
| **JAXB** | XML/SOAP serialization (Java ↔ XML binding) | |
| **Log4j2** | Logging framework (with async via LMAX Disruptor) | |
| **LMAX Disruptor** | High-performance async logging backend | |
| **New Relic API** | Application performance monitoring | |
| **Apache HttpClient 5** | HTTP connection pooling and client | |

## Testing Frameworks

| Technology | Purpose | Link |
|-----------|---------|------|
| **JUnit 5** | Standard Java unit testing | [junit.org/junit5](https://junit.org/junit5/) |
| **Spock Framework** | BDD testing in Groovy (used extensively) | [spockframework.org](https://spockframework.org/) |
| **Groovy** | Language for Spock tests | |
| **MockServer** | HTTP mocking for integration tests | |

## Build & Deployment

| Technology | Purpose | Link |
|-----------|---------|------|
| **Maven** | Build tool and dependency management | [maven.apache.org](https://maven.apache.org/) |
| **Docker** | Containerization | |
| **Amazon ECR** | Container image registry | |
| **Amazon Corretto JDK** | Java runtime in Docker images | |
| **Nexus** | Internal Maven artifact repository | |
| **Jenkins** | CI/CD pipeline | |
| **OWASP Dependency Check** | Security vulnerability scanning | |
| **JaCoCo** | Code coverage reporting | |

## API Documentation & Tools

| Technology | Purpose |
|-----------|---------|
| **SpringDoc OpenAPI** | Swagger/OpenAPI documentation generation |
| **Bruno** | Git-integrated API client (team adopted, replacing Postman) |
| **Postman** | Legacy API testing collections |

## Configuration Management

Each service has a companion `-config` repository on GitHub containing environment-specific YAML configuration files. Configuration is served by Spring Cloud Config Server and refreshed at runtime via Kafka-based Spring Cloud Bus.
