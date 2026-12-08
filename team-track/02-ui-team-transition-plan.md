# UI Team Transition Plan: Working with the Middleware Team

> **Audience:** UI team developers transitioning to work alongside (and eventually contribute to) the Java-based Middleware/Integration team.
>
> **Assumption:** You have strong JavaScript/TypeScript and React skills, basic understanding of REST APIs, and are new to Java, Spring Boot, and the middleware ecosystem.
>
> **Goal:** Progress from understanding the middleware system to being able to read, debug, review, and eventually contribute to middleware codebases.

---

## Phase 1: Conceptual Foundation (Weeks 1-2)

### Week 1: Understand What the Middleware Does

Before touching any Java code, understand the WHAT and WHY.

**Day 1-2: The Big Picture**
- [ ] Read [RCX Architecture](./05-rcx-architecture.md)
- [ ] Read [Team Overview](./03-team-overview.md)
- [ ] Key mental model: The middleware team builds the **glue** between external client systems and the core RCX loyalty platform
  ```
  Client POS/App → [Middleware] → RCX Core Platform → MongoDB/Kafka
       ↑                                                    ↓
       └────────────── Response ←──────────────────────────┘
  ```

**Day 3-4: Technology Mapping (UI ↔ Middleware)**

| UI Concept | Middleware Equivalent |
|------------|---------------------|
| React Component | Spring Bean / Service Class |
| Redux Store | Spring Application Context |
| Express/Next.js API Route | Spring REST Controller / SOAP Endpoint |
| Axios/Fetch | Feign Client / RestTemplate |
| npm/yarn | Maven |
| package.json | pom.xml |
| .env files | application.yml + Spring Cloud Config |
| Redux middleware | Spring Integration Message Channel |
| Event emitter | Kafka Producer |
| WebSocket listener | Kafka Consumer |
| Jest/Vitest | JUnit5 / Spock Framework |
| TypeScript interfaces | Java POJOs with Lombok annotations |
| ESLint | Checkstyle |
| Webpack/Vite | Maven Compiler + Spring Boot Plugin |
| Docker build | Same! (Dockerfile) |

**Day 5: Trace a Request End-to-End**
- [ ] Pick one API endpoint you already call from the UI (e.g., member profile lookup)
- [ ] Trace it through the middleware: UI → Proxy → Adapter/Middleware → RCX CRUD API → Response
- [ ] Understand that most middleware services follow this same pattern

### Week 2: Java Survival Kit

**You don't need to become a Java expert. You need to READ Java fluently.**

- [ ] **Java Basics for JS/TS Developers** (4-6 hours):
  - Types: `String`, `int`, `long`, `boolean`, `List<T>`, `Map<K,V>`, `Optional<T>`
  - Classes: `public class Foo { }` is like `class Foo { }` in TS
  - Interfaces: `interface Bar { }` same concept as TS interfaces
  - Annotations: `@Something` = decorators in TS. Key ones:
    - `@RestController` = this class handles HTTP requests
    - `@GetMapping("/path")` = handles GET on /path
    - `@PostMapping("/path")` = handles POST on /path
    - `@Autowired` / `@RequiredArgsConstructor` = dependency injection (like React context/hooks)
    - `@Service` = business logic class
    - `@Component` = generic Spring-managed bean
    - `@Value("${property}")` = reads config value (like `process.env.PROPERTY`)
  - Lombok shortcuts:
    - `@Data` = auto-generates getters, setters, toString, equals, hashCode
    - `@Builder` = builder pattern (like `Object.assign` but type-safe)
    - `@Slf4j` / `@Log4j2` = auto-creates a logger
    - `@RequiredArgsConstructor` = auto-creates constructor for final fields (DI)
  - Generics: `List<String>` = `string[]`, `Map<String, Object>` = `Record<string, any>`
  - Streams: `list.stream().filter().map().collect()` = `array.filter().map()`

- [ ] **Recommended**: Complete a basic Spring Boot tutorial (2-3 hours):
  - [Spring Boot Quickstart](https://spring.io/quickstart)
  - Build a simple REST API that returns JSON - just enough to understand the pattern

---

## Phase 2: Read the Code (Weeks 3-4)

### Week 3: Navigate the Codebase

**Goal: Be able to open any middleware repo and find what you're looking for.**

- [ ] Set up your Java development environment:
  - Follow [Onboarding Guide](./06-onboarding-guide.md) - Phase 2 (Java, Maven, Docker)
  - Install IntelliJ IDEA (recommended) or VS Code with Java extensions
  - Clone the repos (see repos/ folder for descriptions)

- [ ] **Learn to read a pom.xml** (equivalent of package.json):
  ```xml
  <parent>...</parent>          <!-- Like "extends" - inherits config from Spring Boot -->
  <groupId>com.rcx</groupId>   <!-- Like npm scope: @rcx -->
  <artifactId>rcx-wu-middleware</artifactId>  <!-- Like package name -->
  <version>3.2.0</version>     <!-- Version -->
  <dependencies>                <!-- Like "dependencies" in package.json -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
  </dependencies>
  ```

- [ ] **Learn the standard project layout**:
  ```
  src/main/java/com/rcx/...    → Source code (like src/)
  src/main/resources/           → Config files (like public/ or config/)
    application.yml             → Main config (like .env)
    bootstrap.yml               → Cloud config bootstrap
    log4j2.yml                  → Logging config
  src/test/                     → Tests (like __tests__/)
  pom.xml                       → Dependencies (like package.json)
  SBI/docker/Dockerfile         → Docker build
  ```

- [ ] **Navigate a middleware repo** (start with `rcx-wu-middleware` - it's well-structured):
  1. Open `pom.xml` → see dependencies
  2. Find the `*Application.java` → entry point (like `index.ts`)
  3. Find `rest/` or `web/` or `endpoints/` → controllers (like API routes)
  4. Find `service/` → business logic (like hooks/services in React)
  5. Find `configuration/` → Spring config (like app configuration)
  6. Find `application.yml` → runtime config

### Week 4: Understand the Patterns

- [ ] **Study 3 key patterns** used across all repos:

**Pattern 1: REST Controller → Service → External Client**
```java
// Controller (like an API route handler)
@RestController
public class CustomerController {
    private final CustomerService customerService;  // injected

    @PostMapping("/api/v1/customer/profile")
    public ResponseEntity<?> getProfile(@RequestBody Request req) {
        return customerService.getProfile(req);  // delegates to service
    }
}

// Service (business logic)
@Service
public class CustomerService {
    private final RcxCrudClient rcxClient;  // injected

    public ResponseEntity<?> getProfile(Request req) {
        // Transform request, call RCX API, transform response
        var rcxResponse = rcxClient.getMember(req.getMemberId());
        return transformResponse(rcxResponse);
    }
}
```

**Pattern 2: Spring Integration Message Flow**
```
Request → Gateway → Channel → Router → [Read Channel / Write Channel]
                                              ↓
                                    Service Activator → External API Call
                                              ↓
                                    Transformer → Response Channel → Response
```
This is the async message-driven pattern used in proxy services.

**Pattern 3: Feign Client (Declarative HTTP Client)**
```java
// Like defining an API client with just types - no implementation needed
@FeignClient(name = "rcx-api", url = "${feign.baseurl}")
public interface RcxFeignClient {
    @PostMapping("/login")
    LoginResponse login(@RequestBody LoginRequest request);

    @GetMapping("/members/{id}/profile")
    MemberProfile getProfile(@PathVariable String id);
}
```

- [ ] Read the repository deep-dive docs in [repos/](./repos/) for 2-3 repos

---

## Phase 3: Debug & Investigate (Weeks 5-6)

### Week 5: Local Development Setup

- [ ] Follow [Onboarding Guide](./06-onboarding-guide.md) completely
- [ ] Build and run one middleware service locally:
  ```bash
  cd rcx-wu-middleware  # or any middleware repo
  mvn clean install -s settings.xml  # build (like npm install && npm run build)
  comp build wumiddleware            # build Docker image
  comp up -d wumiddleware            # start container
  logs wumiddleware                  # view logs (like docker logs -f)
  ```
- [ ] Make a test API call to the running service (use Postman or Bruno - see api-collections/)

### Week 6: Log Reading & Debugging

- [ ] **Learn to read Java logs** - the most important debugging skill:
  ```
  [ERROR] 2024-03-15 10:23:45.123 [rcx-wu-middleware,abc-123-correlation-id] c.r.w.m.service.MergeHandler - Failed to merge member: 404 Not Found
  ```
  - `[ERROR]` = log level
  - `[rcx-wu-middleware,abc-123-correlation-id]` = service name + correlation ID for tracing
  - `c.r.w.m.service.MergeHandler` = class name (abbreviated package path)
  - The message = what went wrong

- [ ] **Understand common error patterns**:
  - `Connection refused` = downstream service is down
  - `401 Unauthorized` = token expired (check token refresh scheduler)
  - `504 Gateway Timeout` = downstream service too slow
  - `NullPointerException` = a value was null when it shouldn't be
  - `JsonMappingException` = request/response JSON doesn't match expected format
  - `KafkaException` = messaging issue (broker down, topic doesn't exist)

- [ ] Practice: Given a correlation ID, trace a request through logs across multiple services

---

## Phase 4: Contribute (Weeks 7-10)

### Week 7-8: Start with Low-Risk Contributions

- [ ] **Configuration changes**: Update properties in `-config` repos (these are like editing .env files)
- [ ] **Log message improvements**: Add better error messages or context to log statements
- [ ] **Test writing**: Write unit tests for existing services using Spock or JUnit5
- [ ] **Documentation**: Improve README files, add API endpoint documentation
- [ ] **Code reviews**: Start reviewing PRs - focus on:
  - Does the logic make sense? (you can assess this without deep Java knowledge)
  - Are there error cases not handled?
  - Is the response transformation correct?

### Week 9-10: Feature Contributions

- [ ] **Mapper changes**: Add new field mappings (MapStruct mappers are declarative, like type definitions)
- [ ] **New endpoint**: Add a simple REST endpoint to an existing service
- [ ] **Bug fixes**: Fix issues with guidance from senior middleware developers
- [ ] **Shared library changes**: Modify `rcx-data-model` or `rcx-metrics-common` (high impact, needs careful review)

---

## Phase 5: Independence (Weeks 11+)

### Ongoing Growth Areas

- [ ] **Spring Integration deep-dive**: Understand message flows, error channels, retry patterns
- [ ] **Kafka operations**: Understanding consumer groups, partitions, lag monitoring
- [ ] **Performance**: Thread pool tuning, connection pool management, async processing
- [ ] **Deployment**: Docker builds, Kubernetes deployments, CI/CD pipeline management
- [ ] **Cross-service debugging**: Tracing requests across proxy → adapter → RCX → Kafka

### Recommended Learning Resources

**Java & Spring Boot:**
- [Baeldung.com](https://www.baeldung.com/) - best Java/Spring tutorials
- [Spring Guides](https://spring.io/guides) - official Spring tutorials
- [Java Brains YouTube](https://www.youtube.com/c/JavaBrains) - video tutorials

**Middleware-Specific:**
- [Spring Integration Reference](https://docs.spring.io/spring-integration/reference/)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [MapStruct Reference Guide](https://mapstruct.org/documentation/stable/reference/html/)

**Tools:**
- IntelliJ IDEA (best Java IDE - free Community edition works)
- [Bruno](https://www.usebruno.com/) - API client with version control (team already uses this)
- Docker Desktop / Docker CLI

---

## Quick Reference: Common Tasks

| Task | Command |
|------|---------|
| Build a service | `mvn clean install -s settings.xml` |
| Run tests | `mvn test` |
| Build Docker image | `comp build <service-name>` |
| Start a service | `comp up -d <service-name>` |
| View logs | `logs <service-name>` |
| Stop a service | `comp stop <service-name>` |
| Check running containers | `docker ps` |
| Login to ECR | `regloginnew` |
| Clean Docker volumes | `clearvols` |
| Switch Java version | `sdk use java <version>` |
