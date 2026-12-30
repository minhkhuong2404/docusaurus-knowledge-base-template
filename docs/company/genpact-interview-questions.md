---
id: genpact-java-developer-interview-questions
title: "Genpact Java Developer Interview Experience & Questions [ 18 LPA+ ]"
description: "Comprehensive principal-level Q&A summary of Genpact Java Developer interview experience from GenZ Career."
tags:
  - java
  - spring-boot
  - interview-experience
  - genpact
---

# Genpact Java Developer Interview Experience & Questions [ 18 LPA+ ]

This guide captures a complete, principal-engineer-grade breakdown of a real **Genpact Java Backend Developer** interview experience shared via [YouTube: Genpact Java Developer Interview Experience & Questions [ 18 LPA+ ]]( (Duration: 13m 31s). The candidate, Neha Singh Thakur (~4 years of experience in Java, Spring Boot, Microservices, and backend engineering), applied via LinkedIn, cleared two technical rounds plus an HR round, and received an offer within a few weeks.

> **Source & Scope Note:** Every interview question, round sequence, coding problem, and behavioral prompt below is extracted directly from the cleaned interview experience transcript with ASR transcription errors corrected (for example, `auto configuration sort imports` → `AutoConfiguration.imports`, `resilience 4J` → `Resilience4j`, `rest controller advice` → `@RestControllerAdvice`). Sponsor/promotional segments from the video are omitted. Each answer goes beyond the candidate's spoken summary to cover under-the-hood JVM, Spring, database, and distributed-systems mechanics expected at Senior/Principal depth.

## Interview Process & Rounds Summary

Before formal rounds began, HR contacted the candidate after her LinkedIn application to confirm total experience, current project summary, notice period, and expected CTC, then scheduled a three-round loop:

| Round | Focus Area | Format & Difficulty | Core Topics Covered | Questions |
| :--- | :--- | :--- | :--- | :--- |
| **HR Screening** | Logistics & Fit | Short phone call | Experience, current project, notice period, expected CTC | Pre-round |
| **Round 1** | Core Java, Spring Boot & REST | Technical deep dive (project-driven) | Project ownership, `@Transactional`, `HashMap` vs `ConcurrentHashMap`, Bean Scopes, Auto-Configuration, `@RestController` vs `@Controller`, Global Exception Handling | Q1–Q7 |
| **Round 2** | Microservices & Live Coding | Harder technical + coding | Sync vs Async comms, Circuit Breaker (Resilience4j vs Hystrix), API Gateway vs Load Balancer, Distributed Transactions / Saga, String & Java 8+ Streams coding | Q8–Q13 |
| **Round 3** | HR & Cultural Alignment | Conversational discussion | Reason for change, 3-year vision, US-timezone collaboration, salary expectations | Q14–Q17 |

---

## 1. Round 1: Project Deep Dive, Core Java & Spring Boot

The interviewer in Round 1 took detailed notes during the introduction and anchored follow-up questions directly on technologies and patterns the candidate claimed in her project.

### Q1: Tell me about yourself and your current project.

**Interview Expectation:** Avoid reciting your resume chronologically. Structure a crisp 90–120 second narrative covering **role & years of experience → business domain & problem solved → owned modules & architecture → measurable engineering impact**. Every technology or pattern you name becomes fair game for deep follow-up probing.

**Principal-Grade Answer Structure:**

1. **Identity & Stack (15s):** Experience level, primary stack (Java 17/21, Spring Boot 3.x, Kafka, PostgreSQL/MySQL, Kubernetes/AWS), and engineering focus (high-throughput backend APIs, event-driven processing, reliability).
2. **Business Domain & Architecture (30s):** What revenue/operational problem the system solves, approximate traffic scale (RPS, daily events, SLA target like p99 ≤ 150 ms and 99.95% availability), and key boundaries between services.
3. **Owned Modules & Technical Decisions (45s):** Specific components you designed or refactored, *why* you chose certain tools (for example, Kafka over synchronous REST for order status fan-out to avoid cascading latency), and one concrete production problem you resolved (such as connection pool exhaustion, GC pauses, or duplicate message processing).
4. **Impact (15s):** Quantified outcome (reduced p99 latency, eliminated deadlocks, improved error budgets, cut cloud spend).

**Gotcha:** Never mention a buzzword (Kafka, Redis, Saga, Kubernetes) on your intro unless you can defend its failure modes, configuration knobs, and trade-offs two levels deep.

---

### Q2: In your project, how did you handle transactions across multiple database operations? Did you use `@Transactional`, and what happens if one operation fails in the middle?

**Short Answer:** Annotating a service method with `@Transactional` instructs Spring to wrap all JDBC/JPA operations executed on that thread within a single database transaction. If an unchecked exception (`RuntimeException` or `Error`) escapes the proxied method, Spring triggers a rollback so partial writes are never committed.

**Under-the-Hood Mechanics:**

1. **Proxy Interception:** `@EnableTransactionManagement` registers a `TransactionInterceptor` wrapped around your bean via Spring AOP (**CGLIB** subclass proxy by default in Spring Boot, or **JDK Dynamic Proxy** when configured with interfaces).
2. **Connection Binding:** On entry, `PlatformTransactionManager` (e.g., `JpaTransactionManager` or `DataSourceTransactionManager`) borrows a JDBC `Connection` from HikariCP, sets `autoCommit = false`, and binds it to the current thread via `TransactionSynchronizationManager` (a `ThreadLocal<Map<Object, Object>>`).
3. **Commit vs. Rollback Rule:** On normal exit, the interceptor flushes the persistence context and issues `COMMIT`. On exception, `RuleBasedTransactionAttribute.rollbackOn(Throwable)` checks whether to call `ROLLBACK`. **By default, Spring rolls back ONLY on `RuntimeException` and `Error` — NOT on checked exceptions** (e.g., `IOException` or custom `extends Exception`). Use `@Transactional(rollbackFor = Exception.class)` if checked exceptions must abort the transaction.
4. **Read-Only Optimization:** `@Transactional(readOnly = true)` sets a hint allowing Hibernate to skip dirty-checking snapshots on managed entities and allowing JDBC drivers/routers (e.g., Aurora/ProxySQL) to route queries to read replicas.

**Transaction Propagation Levels (Key Trade-Offs):**

| Propagation | Existing Transaction? | Behavior When No Transaction Exists | Primary Use Case |
| :--- | :--- | :--- | :--- |
| `REQUIRED` (default) | Joins existing | Starts a new transaction | Standard atomic business operations across DAOs |
| `REQUIRES_NEW` | Suspends outer, starts a **separate** physical transaction | Starts a new transaction | Audit logs, failure history, or outbox-like records that **must commit even if the outer flow rolls back** |
| `NESTED` | Creates a JDBC `SAVEPOINT` inside the outer transaction | Starts a new transaction | Partial rollback of a sub-step without aborting outer work (supported by `DataSourceTransactionManager`, **not** standard `JpaTransactionManager`) |
| `MANDATORY` | Joins existing | Throws `IllegalTransactionStateException` | Low-level repository methods that must never run outside an active caller transaction |
| `SUPPORTS` | Joins existing | Runs non-transactionally | Optional read utilities |
| `NOT_SUPPORTED` | Suspends outer | Runs non-transactionally | External HTTP/Kafka calls that should not hold a DB connection (better yet: move them outside `@Transactional` completely) |
| `NEVER` | Throws `IllegalTransactionStateException` | Runs non-transactionally | Operations strictly forbidden inside a transaction |

**Production Java 21 Example (Avoiding Checked-Exception & Self-Invocation Traps):**

```java
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;
    private final AuditLogService auditLogService; // Separate bean so AOP proxy fires

    public OrderService(
            OrderRepository orderRepository,
            InventoryRepository inventoryRepository,
            AuditLogService auditLogService) {
        this.orderRepository = orderRepository;
        this.inventoryRepository = inventoryRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(rollbackFor = Exception.class, timeout = 5)
    public Order placeOrder(OrderCommand cmd) throws PaymentValidationException {
        Order saved = orderRepository.save(Order.create(cmd));
        int updated = inventoryRepository.decrementStock(cmd.sku(), cmd.quantity());
        if (updated == 0) {
            auditLogService.recordFailure(saved.getId(), "OUT_OF_STOCK"); // REQUIRES_NEW commits independently
            throw new InsufficientStockException(cmd.sku());
        }
        return saved;
    }
}

@Service
public class AuditLogService {
    private final AuditRepository auditRepository;

    public AuditLogService(AuditRepository auditRepository) {
        this.auditRepository = auditRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordFailure(Long orderId, String reason) {
        auditRepository.save(AuditEntry.failure(orderId, reason));
    }
}
```

**Critical Production Gotchas:**

- **Self-invocation bypass:** Calling `this.helperMethod()` inside the same bean bypasses the AOP proxy completely; `@Transactional` metadata on `helperMethod()` is silently ignored.
- **HikariCP connection-pool deadlock with `REQUIRES_NEW`:** While the inner `REQUIRES_NEW` transaction executes, the **suspended outer transaction still holds its DB connection**. Under load with a pool of size `N`, if `N` threads each hold one outer connection and wait for a second inner connection, the service deadlocks until `connectionTimeout` fires.
- **Silent rollback-only surprises:** If an inner method with `REQUIRED` throws a `RuntimeException` and the outer `@Transactional` method catches and swallows it, Spring marks the shared transaction as `rollback-only` and throws `UnexpectedRollbackException` at commit time.
- **Non-public / `final` methods:** Spring proxy-based `@Transactional` does not intercept `private` methods (or `final` methods under CGLIB).

---

### Q3: What is the difference between `HashMap` and `ConcurrentHashMap`? Have you used either in a multithreaded scenario in your project?

**Short Answer:** `HashMap` is unsynchronized and unsafe under concurrent mutation, while `ConcurrentHashMap` is designed for high-concurrency reads and writes without locking the entire table. In a real project (such as an in-memory reference-data cache shared across request threads), `HashMap` risks lost updates, visibility bugs, and structural corruption; `ConcurrentHashMap` provides safe concurrent access with lock-free reads.

> **Important Version Correction (Java 7 vs. Java 8+):** In the video transcript, `ConcurrentHashMap` is described as using *segment-level locking*. That was true **only in Java 7** (where the map held an array of `Segment` objects extending `ReentrantLock`, defaulting to concurrency level 16). Since **Java 8 (and in Java 17/21 LTS)**, `Segment` arrays were replaced by **lock-free CAS + per-bucket head-node synchronization**. Calling out this evolution immediately signals Senior/Principal mastery.

**Under-the-Hood Mechanics (`ConcurrentHashMap` in Java 17/21):**

- **Storage Layout:** Uses `transient volatile Node<K,V>[] table`. Each node stores `volatile V val` and `volatile Node<K,V> next` so reads (`get()`) observe committed writes via JMM happens-before semantics with **zero locking**.
- **Hash Spreading & Indexing:** Applies `spread(h) = (h ^ (h >>> 16)) & HASH_BITS` (clearing the sign bit so negative hashes remain reserved for special forwarding/tree nodes like `MOVED = -1` and `TREEBIN = -2`), then computes bucket index `(n - 1) & hash`.
- **Write Path:**
  - **Empty bucket:** Uses a lock-free `CAS` (`Unsafe.compareAndSetReference` / `tabAt` + `casTabAt`) to install the new `Node<K,V>`.
  - **Non-empty bucket (collision):** Acquires a `synchronized` monitor lock **only on the head node of that single bucket**, keeping all other buckets completely uncontended.
- **Treeification:** When a single bucket reaches `TREEIFY_THRESHOLD` (8) **and** table capacity ≥ `MIN_TREEIFY_CAPACITY` (64), the linked list converts into a red-black tree wrapped in a `TreeBin` (degrading worst-case lookup from `O(n)` to `O(log n)`).
- **Resizing (Cooperative Transfer):** Multiple threads help copy buckets in parallel during resize using `ForwardingNode` sentinels and `sizeCtl` coordination, rather than stalling all writers behind one stop-the-world lock.
- **Size Counting:** Uses a `LongAdder`-style striped `CounterCell[]` array (`baseCount` + per-contention cells) instead of a single atomic counter, eliminating cache-line bouncing under heavy writes.

**Comparison Matrix:**

| Dimension | `HashMap` | `Collections.synchronizedMap(...)` | `ConcurrentHashMap` (Java 8–21) |
| :--- | :--- | :--- | :--- |
| **Thread Safety** | Not thread-safe | Thread-safe (coarse mutex on wrapper) | Thread-safe (CAS + per-bucket `synchronized`) |
| **Read Locking** | None | Full map lock on every `get()` | **Lock-free** (`volatile` reads) |
| **Write Contention** | N/A (corrupts state) | Single global mutex serializes all writers | Concurrent across distinct buckets |
| **`null` Keys / Values** | 1 `null` key, multiple `null` values | Allowed (delegates to backing map) | **Forbidden** (`NullPointerException`) — eliminates ambiguity between "missing key" and "`null` value" when `get()` and `containsKey()` are not atomic together |
| **Iterator Behavior** | Fail-fast (`ConcurrentModificationException` best-effort) | Must manually synchronize iteration | **Weakly consistent** (never throws `CME`, reflects state at or after creation) |
| **Compound Ops** | Unsafe | Unsafe without external lock | Atomic via `computeIfAbsent`, `compute`, `merge`, `putIfAbsent` |
| **Java 7 vs 8+ Bug Note** | In Java 7, concurrent resize caused infinite linked-list loops; Java 8+ still suffers lost updates & corrupted counts | Safe but high tail latency under read-heavy traffic | Safe for individual and atomic compound ops |

**Production Pitfall — Non-Atomic Check-Then-Act & `computeIfAbsent` Deadlock:**

```java
// BAD: Race condition even with ConcurrentHashMap!
if (!cache.containsKey(key)) {
    cache.put(key, loadExpensiveValue(key)); // Two threads both compute and overwrite
}

// GOOD: Atomic per-bucket computation (avoid recursive mutations on the same map!)
public final class ConfigCache {
    private final ConcurrentHashMap<String, ConfigEntry> store = new ConcurrentHashMap<>();

    public ConfigEntry getOrLoad(String key, Function<String, ConfigEntry> loader) {
        return store.computeIfAbsent(key, loader);
    }
}
```

**Warning:** In Java 8–21, calling `cache.put()` or `cache.computeIfAbsent()` on another key *that hashes to the same bucket* (or resizing inside the mapping function) from inside `computeIfAbsent`'s lambda causes `IllegalStateException: Recursive update` or a live deadlock. Never perform blocking network I/O inside `computeIfAbsent` either, because it holds the bucket monitor lock and blocks every other key colliding in that bucket (and can pin Virtual Thread carriers in Java 21!).

---

### Q4: What are the different types of bean scopes in Spring? Which one did you use and why?

**Short Answer:** Spring supports six bean scopes: `singleton` (default), `prototype`, plus four web-aware scopes (`request`, `session`, `application`, and `websocket`). In REST microservices, **`singleton` is used almost universally** because controllers, services, and repositories are stateless and sharing one instance per `ApplicationContext` minimizes heap allocations and GC pressure.

**Complete Scope Matrix:**

| Scope | Lifecycle Boundary | Context Requirement | Managed Destruction (`@PreDestroy`)? | Typical Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **`singleton`** *(default)* | One instance per Spring IoC container (`ApplicationContext`), **not** per JVM | Any | **Yes** | Stateless `@Service`, `@Repository`, `@RestController`, `ObjectMapper`, thread-safe clients |
| **`prototype`** | New instance created every time `getBean()` or injection resolves it | Any | **No** (Spring hands over ownership; caller must clean up resources) | Stateful command/task objects or non-thread-safe builders |
| **`request`** | One instance per HTTP request | Web (`WebApplicationContext`) | **Yes** (end of request) | Request-scoped tracing/tenant/audit context |
| **`session`** | One instance per HTTP session | Web | **Yes** (session invalidation/timeout) | Stateful MVC shopping carts (anti-pattern in stateless REST APIs — breaks horizontal scaling unless externalized to Redis) |
| **`application`** | One instance per `ServletContext` (shared across multiple Spring contexts in the same webapp) | Web | **Yes** | ServletContext-wide shared metadata |
| **`websocket`** | One instance per WebSocket session | WebSocket | **Yes** | Per-connection STOMP/WebSocket session state |

**Under-the-Hood Note & Scoped-Bean Traps:**

1. **Singleton ≠ GoF Singleton:** GoF Singleton guarantees one instance per `ClassLoader`; Spring `singleton` guarantees one instance per `(ApplicationContext, beanName)`. Two separate `ApplicationContext` instances (or two `@Bean` methods creating the same class) yield distinct instances.
2. **Thread-Safety Rule:** Because a singleton bean serves hundreds of concurrent Tomcat/Netty threads simultaneously, **mutable instance fields cause cross-request data leaks and race conditions**. Keep singletons strictly stateless (immutable `final` collaborators only), or use thread-safe structures (`ConcurrentHashMap`, `AtomicLong`).
3. **The Narrower-Scope-Inside-Singleton Trap:** Injecting a `prototype` or `request`-scoped bean directly into a `singleton` resolves the dependency **once at startup**, freezing a single stale instance forever. Solutions:
   - Inject `ObjectProvider<T>` (lazy per-call lookup: `provider.getObject()`), or
   - Use `@Scope(value = "request", proxyMode = ScopedProxyMode.TARGET_CLASS)` so Spring injects a CGLIB proxy that resolves the real instance from `RequestContextHolder` on every invocation, or
   - Use `@Lookup` method injection.

```java
@Service
public class ReportExportService {

    private final ObjectProvider<CsvExportContext> contextProvider;

    public ReportExportService(ObjectProvider<CsvExportContext> contextProvider) {
        this.contextProvider = contextProvider;
    }

    public byte[] export(List<String> rows) {
        // Resolves a fresh prototype instance on every call without startup capture
        CsvExportContext ctx = contextProvider.getObject();
        return ctx.render(rows);
    }
}
```

---

### Q5: Can you explain how Spring Boot auto-configuration works internally?

**Short Answer:** Spring Boot auto-configuration inspects the classpath, existing user-defined beans, and environment properties at startup, then conditionally registers sensible default infrastructure beans (like `DataSource`, `EntityManagerFactory`, `PlatformTransactionManager`, and `DispatcherServlet`) without manual XML or boilerplate `@Bean` classes.

**Step-by-Step Startup Pipeline (Spring Boot 3.x / 2.7+):**

1. **Bootstrap Entry:** `@SpringBootApplication` is a meta-annotation combining `@SpringBootConfiguration`, `@ComponentScan`, and `@EnableAutoConfiguration`.
2. **Deferred Selector Import:** `@EnableAutoConfiguration` imports `AutoConfigurationImportSelector` (implements `DeferredImportSelector`), which runs **after** all user-defined `@Configuration` classes are parsed — this ordering is critical so `@ConditionalOnMissingBean` can see your custom beans first.
3. **Candidate Discovery:**
   - **Spring Boot 2.7+ / 3.x:** `ImportCandidates.load(AutoConfiguration.class, classLoader)` reads class names from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` inside `spring-boot-autoconfigure.jar` (and third-party starter JARs).
   - **Legacy (Spring Boot ≤ 2.6):** Read from `META-INF/spring.factories` under the `EnableAutoConfiguration` key (removed for auto-config in Boot 3.0, though `spring.factories` is still used for other SPIs like `ApplicationListener` and `EnvironmentPostProcessor`).
4. **Metadata Pre-Filtering:** `FilteringSpringBootCondition` checks `META-INF/spring-autoconfigure-metadata.properties` as a fast bytecode/string filter before even loading classes into Metaspace, keeping startup fast and heap usage low.
5. **Conditional Evaluation:** Each remaining `@AutoConfiguration` class evaluates conditions:
   - `@ConditionalOnClass` / `@ConditionalOnMissingClass` — e.g., activates JPA auto-config only when `EntityManager.class` and `LocalContainerEntityManagerFactoryBean.class` are on the classpath (brought in by `spring-boot-starter-data-jpa`).
   - `@ConditionalOnMissingBean` — backs off automatically when you register your own `DataSource`, `ObjectMapper`, or `RestClient.Builder`.
   - `@ConditionalOnProperty` — enables/disables features via `application.yml` flags.
   - `@ConditionalOnWebApplication` — distinguishes Servlet (Tomcat/MVC) from Reactive (Netty/WebFlux).
6. **Property Binding:** `@EnableConfigurationProperties(...)` binds `application.properties` / `application.yml` / environment variables into strongly typed property objects (e.g., `DataSourceProperties`, `JpaProperties`, `HikariConfig`).
7. **Exclusion & Debugging:** Exclude unwanted configurations via `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)` or `spring.autoconfigure.exclude`. Launch with `--debug` (or hit Actuator `/actuator/conditions`) to print the exact `Positive matches`, `Negative matches`, and `Unconditional classes` report.

**Example: Why `spring-boot-starter-data-jpa` "Just Works":**

- Adding the starter pulls Hibernate, `spring-data-jpa`, and `HikariCP` onto the classpath.
- `DataSourceAutoConfiguration` detects `HikariDataSource` → registers a pooled `DataSource` bound to `spring.datasource.*`.
- `HibernateJpaAutoConfiguration` detects `EntityManager` + existing `DataSource` → registers `LocalContainerEntityManagerFactoryBean` and `JpaTransactionManager`.
- Defining your own `@Bean DataSource` triggers `@ConditionalOnMissingBean` to silently back off so your bean wins cleanly.

---

### Q6: What is the difference between `@RestController` and `@Controller`, and what does `@ResponseBody` do?

**Short Answer:** `@Controller` is the traditional Spring MVC stereotype where a handler method's `String` return value is interpreted as a logical **view name** (resolved via a `ViewResolver` to Thymeleaf/JSP templates). `@RestController` is a composed convenience annotation equal to **`@Controller` + `@ResponseBody`**, meaning every handler method writes its return object directly into the HTTP response body (typically serialized as JSON via Jackson).

**Under-the-Hood Request/Response Pipeline:**

1. `DispatcherServlet` routes the incoming request to `RequestMappingHandlerAdapter`.
2. The adapter selects a `HandlerMethodReturnValueHandler`:
   - **`@Controller` (without `@ResponseBody`):** Uses `ViewNameMethodReturnValueHandler` to pass `"orders/list"` to a `ViewResolver` and render server-side HTML.
   - **`@Controller` + `@ResponseBody` OR `@RestController`:** Uses `RequestResponseBodyMethodProcessor`, which bypasses view resolution entirely.
3. **Content Negotiation & Serialization:** `RequestResponseBodyMethodProcessor` inspects the HTTP `Accept` header and iterates through registered `HttpMessageConverter` implementations:
   - `MappingJackson2HttpMessageConverter` uses Jackson's `ObjectMapper` to serialize Java objects/records to `application/json` bytes directly onto the `HttpServletResponse` output stream (avoiding unnecessary intermediate `String` buffers in heap).
   - `StringHttpMessageConverter` handles plain `String` returns (`text/plain`).
   - `MappingJackson2XmlHttpMessageConverter` handles XML if `jackson-dataformat-xml` is on the classpath and requested.

| Feature | `@Controller` | `@Controller` + `@ResponseBody` | `@RestController` |
| :--- | :--- | :--- | :--- |
| **Default Return Interpretation** | Logical view name | HTTP response body | HTTP response body (all methods) |
| **Typical Use Case** | Server-side rendered MVC (Thymeleaf, JSP) | Hybrid controllers returning HTML on some endpoints and JSON on others | Pure JSON/XML REST APIs & microservices |
| **ViewResolver Invoked?** | Yes | No | No |
| **Uses `HttpMessageConverter` (Jackson)?** | Only if returning `ResponseEntity` or annotated | Yes | Yes |
| **Exception on Returning `String`** | Looks for template `<value>.html` (404/500 if missing) | Writes raw string directly to body | Writes raw string directly to body |

**Principal Gotcha:** Returning `ResponseEntity<T>` from a plain `@Controller` *still* bypasses view resolution because `HttpEntityMethodProcessor` handles it directly. Also, never return JPA `@Entity` classes straight from `@RestController` methods: Jackson can trigger lazy-loading `N+1` queries, `LazyInitializationException` (if `spring.jpa.open-in-view=false`), infinite bidirectional recursion, or mass-assignment/data-exposure bugs. Always map to immutable Java `record` DTOs.

---

### Q7: How do you handle exceptions globally in Spring Boot? Have you used `@ControllerAdvice` / `@RestControllerAdvice`?

**Short Answer:** Instead of scattering `try-catch` blocks across every controller method, centralize exception-to-HTTP translation in a class annotated with `@RestControllerAdvice` (which combines `@ControllerAdvice` + `@ResponseBody`) and define typed `@ExceptionHandler` methods that map domain exceptions to consistent JSON error payloads and accurate HTTP status codes.

**Under-the-Hood Mechanics:**

- `ExceptionHandlerExceptionResolver` intercepts exceptions thrown during controller invocation (and filter exceptions delegated via `HandlerExceptionResolver`).
- **Resolution Precedence:**
  1. `@ExceptionHandler` defined inside the throwing controller itself.
  2. `@RestControllerAdvice` / `@ControllerAdvice` beans ordered by `@Order` (lowest value wins).
  3. Within a class, Spring picks the **most specific exception type** by inheritance depth (e.g., `ResourceNotFoundException` beats `RuntimeException` beats `Exception`).
- **Modern Standard (Spring Boot 3.x):** Prefer **RFC 9457 `ProblemDetail`** (supported natively by Spring Framework 6 / Spring Boot 3 via `spring.mvc.problemdetails.enabled=true` and `ResponseEntityExceptionHandler`) so error envelopes stay uniform across services (`type`, `title`, `status`, `detail`, `instance`, plus extension properties like `traceId` and field-level `errors`).

**Production-Grade Java 21 / Spring Boot 3.x Implementation:**

```java
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleNotFound(ResourceNotFoundException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Resource Not Found");
        pd.setProperty("instance", req.getRequestURI());
        pd.setProperty("traceId", MDC.get("traceId"));
        return pd;
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {
        Map<String, List<String>> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.groupingBy(
                        FieldError::getField,
                        Collectors.mapping(
                                fe -> fe.getDefaultMessage() != null ? fe.getDefaultMessage() : "Invalid value",
                                Collectors.toList())));

        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "Request validation failed");
        pd.setTitle("Validation Error");
        pd.setProperty("errors", fieldErrors);
        pd.setProperty("traceId", MDC.get("traceId"));
        return ResponseEntity.badRequest().body(pd);
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex, HttpServletRequest req) {
        // Log full stack trace internally; NEVER leak internals/SQL messages to clients
        log.error("Unhandled exception on {} {}", req.getMethod(), req.getRequestURI(), ex);
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");
        pd.setTitle("Internal Server Error");
        pd.setProperty("traceId", MDC.get("traceId"));
        return pd;
    }
}
```

**Production Gotchas:**

- **Security-filter exceptions bypass `@RestControllerAdvice`:** Exceptions thrown in Servlet `Filter`s or Spring Security (`AuthenticationException`, `AccessDeniedException`) happen *before* `DispatcherServlet` invokes handlers. Handle them with `AuthenticationEntryPoint` / `AccessDeniedHandler` or delegate to `HandlerExceptionResolver`.
- **404 No-Handler Errors:** Enable `spring.mvc.throw-exception-if-no-handler-found=true` (or Boot 3.2+ `NoResourceFoundException` handler) if you want unmatched routes formatted by your global advice.
- **Information Leakage:** Never echo raw `ex.getMessage()` from `SQLException` or `DataIntegrityViolationException` directly to clients — log full context with a `traceId` / correlation ID and return a sanitized client message.

---

## 2. Round 2: Microservices Architecture & Java Coding

Round 2 shifted upward in difficulty, probing distributed-system trade-offs and failure handling before finishing with two live coding exercises.

### Q8: How do your microservices communicate with each other in your project (synchronous vs. asynchronous), and what are the trade-offs?

**Short Answer:** Real production platforms rarely pick *only* one style. In the candidate's project, **synchronous REST** was used for real-time data reads requiring an immediate response, while **asynchronous Apache Kafka** handled event-driven workflows such as order status updates and downstream fan-out.

**Deep Architectural Comparison:**

| Dimension | Synchronous (REST / HTTP, gRPC) | Asynchronous (Kafka, RabbitMQ) |
| :--- | :--- | :--- |
| **Temporal Coupling** | Tight — caller and callee must both be up simultaneously | Loose — broker buffers events when consumers are down or deploying |
| **Latency Profile** | Immediate round-trip; compounds along call chains | Higher end-to-end propagation latency; caller returns fast (202 Accepted) |
| **Failure Blast Radius** | Cascading failures & thread-pool exhaustion unless protected by timeouts, bulkheads, circuit breakers | Isolated — lag grows in broker; consumers catch up once healthy |
| **SLA Multiplication** | Compound availability drops: if 5 serial services are each 99.9%, chain availability is `0.999^5 ≈ 99.5%` | Each consumer fails independently without failing the producer's write |
| **Throughput / Backpressure** | Limited by slowest synchronous callee; spikes cause timeouts | Natural shock absorber; consumers pull at sustainable rate (Kafka) |
| **Consistency Model** | Immediate request/response outcome (easier UX for validation/reads) | Eventual consistency; requires idempotency, DLQ, and reconciliation |
| **Ordering Guarantee** | Inherent per sequential request | Kafka guarantees strict order **within a single partition** (keyed by e.g. `orderId`), not globally across partitions |
| **Protocol Choice** | REST/JSON for external/public APIs; **gRPC** (HTTP/2 multiplexing + Protobuf binary framing) for low-latency internal RPC | **Kafka** for durable append-only event logs, replayability, multi-consumer fan-out; **RabbitMQ** for complex routing, delayed queues, per-message acks/task queues |

**Principal Rule of Thumb:**

- **Commands/queries where the user is actively waiting** (e.g., login, balance fetch, checkout price calculation) → synchronous RPC with strict connect/read timeouts.
- **State-change notifications and cross-domain side effects** (e.g., `OrderPlaced` → email, inventory analytics, loyalty points, ledger sync) → asynchronous events via **Transactional Outbox + Kafka** with idempotent consumers (`event_id` deduplication table).

---

### Q9: What is the Circuit Breaker pattern? Have you implemented Resilience4j or Hystrix in your project?

**Short Answer:** A Circuit Breaker wraps outbound calls to downstream dependencies and stops sending traffic once failure or slow-call ratios cross a threshold — **failing fast** with a fallback instead of piling up blocked threads and crashing the caller JVM. **Resilience4j** is the modern standard (functional, lightweight, Java 8+/17/21 friendly); **Netflix Hystrix** has been in maintenance mode since 2018 and should not be chosen for new systems.

**State Machine Mechanics:**

```text
   [CLOSED] ──(failureRate ≥ threshold OR slowCallRate ≥ threshold)──► [OPEN]
      ▲                                                                  │
      │                                                         (waitDuration elapses)
(probe calls succeed)                                                    ▼
      └────────────────────────── [HALF_OPEN] ◄──────────────────────────┘
                                       │
                               (probe calls fail) ──► back to [OPEN]
```

1. **`CLOSED` (Normal):** Requests pass through to the downstream service while a sliding window (count-based, e.g., last 20 calls, or time-based, e.g., last 10 seconds) records outcomes. Once `minimumNumberOfCalls` is reached and `failureRateThreshold` or `slowCallRateThreshold` trips, the breaker transitions to `OPEN`.
2. **`OPEN` (Fail Fast):** Calls are rejected immediately without opening a TCP socket, throwing `CallNotPermittedException` (or invoking the fallback). This frees Tomcat/Netty threads and gives the struggling dependency breathing room to recover.
3. **`HALF_OPEN` (Probe):** After `waitDurationInOpenState`, the breaker allows `permittedNumberOfCallsInHalfOpenState` (e.g., 3–5 probe calls). If they succeed below threshold, it transitions back to `CLOSED`; if they fail, it snaps back to `OPEN`.

**Why Hystrix Was Replaced by Resilience4j:**

| Dimension | Netflix Hystrix (Legacy) | Resilience4j (Modern Standard) |
| :--- | :--- | :--- |
| **Maintenance Status** | Maintenance mode (no active development) | Actively maintained, first-class Spring Cloud Circuit Breaker integration |
| **Architecture & Footprint** | Heavyweight command objects (`HystrixCommand`), RxJava 1.x | Lightweight higher-order functional decorators, zero heavy transitive deps |
| **Isolation Model** | Dedicated thread pools per command (expensive context switches) | Semaphore-based `Bulkhead` or separate `ThreadPoolBulkhead` (composable) |
| **Slow-Call Detection** | Only hard timeouts | Native `slowCallDurationThreshold` + `slowCallRateThreshold` |
| **Observability** | Legacy Hystrix Dashboard / Turbine | Native Micrometer metrics → Prometheus/Grafana |

**Production Resilience4j Configuration (`application.yml` + Java 21):**

```yaml
resilience4j:
  circuitbreaker:
    instances:
      paymentService:
        slidingWindowType: TIME_BASED
        slidingWindowSize: 10           # 10-second sliding window
        minimumNumberOfCalls: 10
        failureRateThreshold: 50        # Open when >= 50% calls fail
        slowCallDurationThreshold: 2s   # Slow hangs exhaust pools faster than fast 500s
        slowCallRateThreshold: 60
        waitDurationInOpenState: 15s
        permittedNumberOfCallsInHalfOpenState: 3
        ignoreExceptions:
          - com.example.order.BadRequestException # Do NOT trip breaker on client 4xx errors!
  timelimiter:
    instances:
      paymentService:
        timeoutDuration: 3s
```

```java
@Service
public class PaymentGatewayClient {

    private final RestClient restClient;

    public PaymentGatewayClient(RestClient restClient) {
        this.restClient = restClient;
    }

    @CircuitBreaker(name = "paymentService", fallbackMethod = "authorizeFallback")
    public PaymentResult authorize(PaymentRequest request) {
        return restClient.post()
                .uri("/v1/payments/authorize")
                .body(request)
                .retrieve()
                .body(PaymentResult.class);
    }

    // Fallback signature must match arguments + final Throwable parameter
    private PaymentResult authorizeFallback(PaymentRequest request, Throwable ex) {
        // Return degraded response (e.g., PENDING_VERIFICATION) — never fake SUCCESS on money movement!
        return PaymentResult.queuedForRetry(request.orderId(), ex.getMessage());
    }
}
```

**Principal Nuances:**

- **Ignore `4xx` business exceptions:** A surge of invalid user input (`400`, `404`, `422`) must not trip a breaker and cause a self-inflicted outage for valid customers.
- **Aspect Execution Order:** Resilience4j's default Spring AOP order (outermost → innermost) is `Retry` → `CircuitBreaker` → `RateLimiter` → `TimeLimiter` → `Bulkhead`. Combine Circuit Breaker with **exponential backoff + jitter** on retries to prevent retry storms during recovery.
- **Always watch `slowCallRateThreshold`:** A downstream that returns `500` in 5 ms is benign compared to one that hangs for 30 seconds and silently drains your Tomcat thread pool (Little's Law: `L = λ × W`).

---

### Q10: What is the difference between an API Gateway and a Load Balancer? Why do we need both?

**Short Answer:** A **Load Balancer** operates at Layer 4 (TCP/UDP) or Layer 7 (HTTP) to distribute incoming traffic evenly across **multiple identical instances of the same service** for high availability and horizontal scaling. An **API Gateway** (such as Spring Cloud Gateway, Kong, or AWS API Gateway) sits at the system edge as a **single logical entry point** handling cross-cutting application concerns across **many different microservices**.

**Request Flow:**

`Client → DNS / Edge L4 Load Balancer → API Gateway (Auth, Rate Limit, SSL/TLS Termination, Routing) → Internal Service Load Balancer (Round-Robin / Least-Conn / Locality-Aware) → Service A Instances [A1, A2, A3]`

**Side-by-Side Comparison:**

| Capability | Load Balancer (NLB / ALB / NGINX / Envoy) | API Gateway (Spring Cloud Gateway / Kong / APISIX) |
| :--- | :--- | :--- |
| **Primary Responsibility** | Distribute traffic across healthy replicas of **one** service | Route, secure, and govern APIs across **multiple** domain services |
| **OSI Layer** | L4 (TCP/UDP) or L7 (HTTP/HTTPS) | Strictly L7 (application/HTTP/gRPC/WebSocket aware) |
| **Cross-Cutting Concerns** | Health checks, TLS offload, sticky sessions, connection pooling | JWT/OAuth2 validation, API keys, per-tenant rate limiting, request/response transformation, canary header routing, CORS, audit logging |
| **Awareness of Service Catalog** | Targets a backend pool/target group | Understands routes, API versions (`/v1/orders`, `/v2/orders`), schemas, and upstream service discovery |
| **Failure / SPOF Mitigation** | Deployed as managed redundant pairs / anycast VIP | **Must itself run as multiple stateless replicas behind a Load Balancer** so the gateway is never a single point of failure |

**Why You Need Both (and Spring Cloud Gateway Note):**

- **API Gateway without Load Balancer:** A single gateway node becomes a bottleneck and single point of failure, and once a request enters the cluster it still needs replica selection across dynamic Kubernetes pods (`A1`, `A2`, `A3`).
- **Load Balancer without API Gateway:** Every microservice would duplicate JWT verification, rate limiting, CORS headers, API versioning, and observability filters across dozens of repos and languages.
- **Reactive Architecture Note:** Spring Cloud Gateway is built on **Spring WebFlux + Project Reactor + Netty** (non-blocking event loop). **Never perform blocking JDBC calls or `Thread.sleep()` inside a gateway `GlobalFilter`** — a single blocking call stalls a Netty I/O event-loop thread and collapses throughput for every route.

---

### Q11: How do you manage distributed transactions in microservices? Have you heard of the Saga pattern?

**Short Answer:** With database-per-service architecture, traditional single-database ACID transactions cannot span multiple services (and distributed Two-Phase Commit / XA locking hurts availability, holds locks across network partitions, and doesn't work across heterogeneous brokers like Kafka + PostgreSQL). The **Saga pattern** decomposes one distributed business transaction into a sequence of **local ACID transactions** connected by events or commands. If step `k` fails, the saga executes **compensating transactions** (`C_{k-1} … C_1`) to semantically undo prior committed work.

**Two Saga Coordination Styles:**

| Dimension | Choreography (Event-Driven) | Orchestration (Central Coordinator) |
| :--- | :--- | :--- |
| **How It Works** | Services publish domain events (e.g., `OrderCreated`, `InventoryReserved`) and react independently | A central orchestrator (Temporal, Camunda, AWS Step Functions, or stateful service) sends commands and tracks saga state |
| **Coupling & Visibility** | Low coupling, **no single point of coordination** — great for 2–4 simple steps | Explicit workflow graph, easy debugging, centralized timeouts & retries — ideal for complex financial/order flows |
| **Cyclic Dependency Risk** | High — hard to trace end-to-end flow as services grow ("pinball architecture") | Low — domain services stay ignorant of downstream peers |
| **Failure Mode** | Event schema sprawl; missing compensation leaves silent stuck states | Orchestrator DB/availability must be engineered cleanly (stateless workers + persisted state machine) |

**Transaction Classifications Inside a Saga (Garcia-Molina / Richardson Model):**

1. **Compensatable Transactions:** Executed before the point of no return; must have a semantic undo (e.g., `reserveInventory` → `releaseInventory`).
2. **Pivot Transaction:** The go/no-go step (e.g., `capturePayment`). If it fails, compensate prior steps; once it succeeds, the saga must run forward to completion.
3. **Retriable Transactions:** Steps after the pivot guaranteed to eventually succeed via idempotent retries (e.g., `scheduleShipment`, `sendConfirmationEmail`).

**Critical Principal Insight — Isolation Anomaly (`ACD`, NOT `ACID`):**

Sagas **lack Database Isolation (`I`)** because intermediate local commits are immediately visible to other concurrent transactions (allowing **dirty reads / lost updates** — e.g., another customer seeing reserved stock or an order appearing "PAID" before shipment fails). Mitigate with:

- **Semantic Locks:** Move entities through explicit intermediate statuses (`PENDING_PAYMENT` → `CONFIRMED` / `CANCELLED_COMPENSATING`).
- **Commutative Updates:** Design compensations and credits so ordering doesn't corrupt balances (e.g., append-only ledger entries instead of mutating a balance column directly).
- **Transactional Outbox + Idempotency:** Write the local DB mutation **and** an `outbox_events` row in the **same local ACID transaction**; a relay (Debezium CDC or polling publisher) pushes to Kafka so you eliminate the dual-write bug. Consumers deduplicate using an `idempotency_key` / `event_id` unique constraint because Kafka delivery is **at-least-once**.
- **Compensation ≠ Physical Rollback:** A refund does not erase an email already sent or a bank authorization timestamp — compensations are *forward-moving* business reversals.

---

### Q12: Coding Problem — Write a program to find the first non-repeating character in a string.

**Problem Statement:** Given an input string such as `"swiss"`, return the first character that appears exactly once (`'w'`).

**Verbal Strategy First (What Interviewers Notice):** State your assumptions before typing: *character encoding (ASCII vs. full Unicode), case sensitivity (`'S'` vs `'s'`), return contract when no unique character exists (`Optional`), and time/space complexity target.*

**Approach Evolution (Basic → Optimized → Production-Grade):**

| Approach | Passes Over Data | Time Complexity | Space Complexity | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Brute-force nested loops | `O(n^2)` | `O(n^2)` | `O(1)` | Reject immediately — only mention as baseline |
| Two-pass `HashMap<Character, Integer>` | 2 passes over full `n` | `O(n)` | `O(k)` (`k` = distinct chars) | Clear, readable; boxes `char` → `Character` |
| **`LinkedHashMap` (candidate's optimization)** | Pass 1 over `n`; Pass 2 over ≤ `k` distinct keys | `O(n)` | `O(k)` | Preserves insertion order; avoids re-scanning entire string of length `n` |
| **Fixed-size `int[256]` (ASCII)** | 2 fast sequential passes | `O(n)` | `O(1)` | Fastest in practice: zero autoboxing, zero hashing, L1 cache friendly |
| **Unicode Code-Point `LinkedHashMap<Integer, Integer>`** | Pass 1 over code points; Pass 2 over ≤ `k` | `O(n)` | `O(k)` | Handles supplementary characters (emojis / non-BMP glyphs) correctly |

**Java 17/21 Solutions:**

```java
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class FirstNonRepeatingChar {

    // 1. Interview Optimization: LinkedHashMap preserves insertion order
    public static Optional<Character> findWithLinkedHashMap(String input) {
        if (input == null || input.isEmpty()) {
            return Optional.empty();
        }
        Map<Character, Integer> freq = new LinkedHashMap<>();
        for (int i = 0; i < input.length(); i++) {
            freq.merge(input.charAt(i), 1, Integer::sum);
        }
        for (Map.Entry<Character, Integer> entry : freq.entrySet()) {
            if (entry.getValue() == 1) {
                return Optional.of(entry.getKey());
            }
        }
        return Optional.empty();
    }

    // 2. High-Performance ASCII (O(1) space, zero boxing)
    public static Optional<Character> findAsciiOptimized(String input) {
        if (input == null || input.isEmpty()) {
            return Optional.empty();
        }
        int[] counts = new int[256];
        for (int i = 0; i < input.length(); i++) {
            char c = input.charAt(i);
            if (c >= 256) {
                // Fall back to LinkedHashMap if non-extended-ASCII encountered
                return findWithLinkedHashMap(input);
            }
            counts[c]++;
        }
        for (int i = 0; i < input.length(); i++) {
            char c = input.charAt(i);
            if (counts[c] == 1) {
                return Optional.of(c);
            }
        }
        return Optional.empty();
    }

    // 3. Unicode-Safe Java Streams (handles surrogate pairs like emojis)
    public static Optional<String> findUnicodeSafeStream(String input) {
        if (input == null || input.isEmpty()) {
            return Optional.empty();
        }
        return input.codePoints()
                .boxed()
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        LinkedHashMap::new,
                        Collectors.counting()))
                .entrySet().stream()
                .filter(e -> e.getValue() == 1L)
                .map(e -> new String(Character.toChars(e.getKey())))
                .findFirst();
    }

    public static void main(String[] args) {
        System.out.println(findWithLinkedHashMap("swiss"));     // Optional[w]
        System.out.println(findAsciiOptimized("swiss"));        // Optional[w]
        System.out.println(findWithLinkedHashMap("aabbcc"));    // Optional.empty
        System.out.println(findUnicodeSafeStream("s🚀s✨🚀"));   // Optional[✨]
    }
}
```

**Edge Cases to Call Out:**

- `null` or `""` input → return `Optional.empty()` rather than throwing `NullPointerException` or returning a magic sentinel like `'\0'`.
- All characters repeating (`"aabb"`) → `Optional.empty()`.
- Case sensitivity (`"Swiss"`): clarify whether `'S'` and `'s'` are distinct; if case-insensitive, normalize with `input.toLowerCase(Locale.ROOT)` (never `toLowerCase()` without `Locale`, which breaks Turkish `'I'`!).
- Non-BMP Unicode characters (e.g., emojis): `String.charAt()` splits surrogate pairs into two broken `char` units; use `codePoints()` for production correctness.

---

### Q13: Coding Problem (Follow-Up) — Given a list of `Employee` objects, use Java 8+ Streams to group them by department and find the highest salary in each department.

**Interview Focus:** Tests fluency with **nested downstream collectors** — specifically `Collectors.groupingBy(classifier, downstreamCollector)` composed with `Collectors.maxBy(comparator)`.

**Java 17/21 Production-Grade Implementation:**

```java
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

public class HighestSalaryByDepartment {

    // Use BigDecimal (never double) for monetary values to avoid binary floating-point rounding drift
    public record Employee(long id, String name, String department, BigDecimal salary) {}

    // 1. Canonical interview answer: returns Map<Department, Optional<Employee>>
    public static Map<String, Optional<Employee>> maxSalaryOptional(List<Employee> employees) {
        Objects.requireNonNull(employees, "employees must not be null");
        return employees.stream()
                .filter(e -> e.department() != null && e.salary() != null)
                .collect(Collectors.groupingBy(
                        Employee::department,
                        Collectors.maxBy(Comparator.comparing(Employee::salary))));
    }

    // 2. Cleaner API: unwrap Optional with collectingAndThen -> Map<Department, Employee>
    // Safe because every key in groupingBy is guaranteed to have at least 1 element
    public static Map<String, Employee> maxSalaryUnwrapped(List<Employee> employees) {
        Objects.requireNonNull(employees, "employees must not be null");
        return employees.stream()
                .filter(e -> e.department() != null && e.salary() != null)
                .collect(Collectors.groupingBy(
                        Employee::department,
                        Collectors.collectingAndThen(
                                Collectors.maxBy(Comparator.comparing(Employee::salary)),
                                opt -> opt.orElseThrow())));
    }

    // 3. Principal Bonus: handle salary ties cleanly (returns ALL top earners per department)
    public static Map<String, List<Employee>> allTopEarnersByDepartment(List<Employee> employees) {
        Objects.requireNonNull(employees, "employees must not be null");
        return employees.stream()
                .filter(e -> e.department() != null && e.salary() != null)
                .collect(Collectors.groupingBy(Employee::department))
                .entrySet().stream()
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        entry -> {
                            BigDecimal max = entry.getValue().stream()
                                    .map(Employee::salary)
                                    .max(Comparator.naturalOrder())
                                    .orElseThrow();
                            return entry.getValue().stream()
                                    .filter(e -> e.salary().compareTo(max) == 0)
                                    .toList();
                        }));
    }

    public static void main(String[] args) {
        List<Employee> staff = List.of(
                new Employee(1, "Aarav", "Engineering", new BigDecimal("2400000")),
                new Employee(2, "Neha", "Engineering", new BigDecimal("2800000")),
                new Employee(3, "Riya", "Engineering", new BigDecimal("2800000")),
                new Employee(4, "Kabir", "Finance", new BigDecimal("1900000")));

        System.out.println(maxSalaryOptional(staff));
        System.out.println(maxSalaryUnwrapped(staff));
        System.out.println(allTopEarnersByDepartment(staff));
    }
}
```

**Complexity & Subtle Pitfalls:**

- **Time / Space:** `O(n)` single pass for variants 1 and 2 (no full sort needed, unlike `sorted().findFirst()` which wastes `O(n log n)`!).
- **`null` Keys:** `Collectors.groupingBy` **throws `NullPointerException` if the classifier (`Employee::department`) returns `null`**. Always filter or normalize `null` departments upfront.
- **Salary Ties:** `Collectors.maxBy` keeps only **one** element when two employees tie for highest salary (and `BigDecimal.equals` vs `compareTo` differs on scale like `100.0` vs `100.00`, which `Comparator.comparing(BigDecimal)` handles properly via `compareTo`). Proactively asking the interviewer *"How should ties be broken — arbitrary winner, earliest joiner, or return all tied employees?"* is a classic senior differentiator.

---

## 3. Round 3: HR & Behavioral Discussion

The final round was conversational and focused on long-term fit, stakeholder collaboration, and compensation alignment.

### Q14: Why are you looking for a change right now?

**Key Principle:** Frame your move around **growth, architectural scope, and impact** — never frustration with your current manager, team, or salary alone.

**High-Signal Answer Framework:**
> *"I have learned a great deal owning backend services at my current company and I value the team I work with. At this stage in my career, I am looking to work on larger-scale distributed enterprise systems with deeper exposure to cloud-native microservices and cross-functional stakeholder ownership. Genpact's scale and engineering engagements align directly with the technical growth I am targeting next."*

---

### Q15: Where do you see yourself in the next 3 years?

**Key Principle:** Signal **ambition grounded in hands-on execution** — avoid extremes like *"I just want to code solo forever"* or *"I want to be VP in two years."*

**Candidate's Winning Framing:**
- Move toward a **Technical Lead / Solution Architect** trajectory.
- Mentor junior and mid-level developers through design reviews and code quality standards.
- Stay **hands-on with production code, architecture decisions, and system reliability** while taking broader ownership of end-to-end delivery.

---

### Q16: Are you comfortable with Genpact's work culture and collaborating with clients across different time zones?

**Context:** Enterprise consulting and global delivery teams (like Genpact) frequently coordinate with US/UK/EU stakeholders, occasionally requiring overlap calls in the evening.

**Strong Answer Pattern:** Highlight concrete prior experience working with distributed or US-based stakeholders, asynchronous documentation habits (clear RFCs/PR descriptions/handoff notes so teams aren't blocked waiting on live calls), and realistic boundary discipline. Mentioning proactive async communication shows maturity beyond simply saying *"yes, I can attend late calls."*

---

### Q17: What is your salary expectation?

**Key Principle:** **Never say *"whatever you offer is fine."*** It signals a lack of preparation and weakens your negotiation anchor.

**Preparation Strategy:**

1. Research current market bands for your exact YOE, city, and stack (Java + Spring Boot + Microservices + Cloud) on Levels.fyi, Glassdoor, and AmbitionBox before the call.
2. Quote a **defensible, researched range** rather than a single rigid floor (anchored near the upper end of your target band, e.g., aligned with the 18 LPA+ tier referenced for this role).
3. Ask about **total compensation structure** — fixed base vs. variable bonus percentage, joining bonus, equity/RSUs (if applicable), and notice-period buyout policy — so you compare offers on guaranteed cash flow rather than headline CTC alone.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Genpact Java Interviews

### 1. The Four-Step "Senior Framing" Strategy

In the first 60 seconds of any design or framework question (like transactions, microservices comms, or resilience), frame your answer like a Principal Engineer before listing annotations:

1. **State the Non-Negotiable Invariant First:** Define what must *never* break — e.g., *"No partial order/payment commit without ledger consistency,"* *"No unbounded thread blocking against a slow downstream,"* or *"Zero cross-request state leakage in singleton beans."*
2. **Anchor With Hardware & Capacity Math:** Cite physical constraints early — e.g., Little's Law (`L = λ × W` explaining why a 2s downstream hang at 200 RPS pins 400 threads and exhausts Tomcat's default 200-thread pool), HikariCP sizing (`connections ≈ (core_count × 2) + effective_spindle_count`), or Java 8+ `ConcurrentHashMap` cache-line contention via `CounterCell[]`.
3. **Call Out Failure Boundaries Proactively:** Address what breaks under partial outages, network partitions, duplicate Kafka deliveries, GC pauses, or DB connection exhaustion *before* the interviewer asks.
4. **Close With Day-2 Operational Realism:** Briefly note how you prove it works in production — Micrometer/Prometheus metrics (`resilience4j_circuitbreaker_state`, `hikaricp_connections_pending`), distributed tracing (`traceId` in `ProblemDetail` + logs), DLQ replay runbooks, and reconciliation jobs.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional` to a helper method and caught the exception in the caller, so the rollback is totally fine — right?"
* **Junior/Mid Answer:** *"Yes, Spring wraps every `@Transactional` method in a transaction and automatically rolls back whenever any exception occurs."*
* **Principal Rebuttal:**
  > *"That breaks in three independent ways under Spring AOP:*
  > *1. **Self-invocation:** Calling `this.helper()` inside the same bean bypasses the CGLIB/JDK proxy completely — no transaction is ever started or suspended.*
  > *2. **Checked exceptions:** Default rollback rules only trigger on `RuntimeException` and `Error`; throwing `IOException` commits partial writes unless `rollbackFor = Exception.class` is specified.*
  > *3. **Swallowed `REQUIRED` exception:** Catching an unchecked exception thrown by a joined `REQUIRED` child transaction still leaves the shared transaction marked `rollback-only`, crashing at commit with `UnexpectedRollbackException`. Separate the collaborator bean when proxy boundaries matter, keep external HTTP calls outside the DB transaction, and watch out for HikariCP pool deadlocks when using `REQUIRES_NEW`."*

#### Trap 2: "`ConcurrentHashMap` uses segment-level locking, so calling `if (!map.containsKey(k)) map.put(k, v)` is completely thread-safe."
* **Junior/Mid Answer:** *"Yes, because `ConcurrentHashMap` is thread-safe and splits the map into 16 segments locked independently."*
* **Principal Rebuttal:**
  > *"Segment-level locking (`Segment[]` extending `ReentrantLock`) was **Java 7**. In Java 8 through 21, `ConcurrentHashMap` uses lock-free `volatile` reads, `CAS` for empty-bucket insertion, and per-bucket head-node `synchronized` locks with treeification above 8 nodes (when capacity ≥ 64).*
  > *More importantly, thread safety of **individual** methods does **not** make a **compound** check-then-act sequence atomic — two threads can both observe `containsKey == false` and overwrite each other. Use atomic `computeIfAbsent` or `merge`, and never perform blocking network I/O or recursive updates on the same map inside `computeIfAbsent`, because holding the bucket monitor blocks colliding keys and pins Virtual Thread carriers in Java 21."*

#### Trap 3: "Spring Boot auto-configures everything from `spring.factories`, and we can make our singleton service stateful by injecting a `prototype` bean."
* **Junior/Mid Answer:** *"Yes, Spring reads `spring.factories` on startup and gives you a fresh prototype instance every time your singleton method runs."*
* **Principal Rebuttal:**
  > *"Two bugs here. First, since **Spring Boot 2.7+** (and **enforced exclusively in Boot 3.0+**), auto-configuration discovery moved from `spring.factories` to `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` loaded via `DeferredImportSelector` after user configs so `@ConditionalOnMissingBean` backs off accurately.*
  > *Second, injecting a `prototype` bean directly into a `singleton` resolves it **once at application startup**, effectively turning it into a shared mutable singleton field — causing cross-request data corruption under concurrency. Use `ObjectProvider<T>.getObject()`, `@Lookup`, or a scoped CGLIB proxy (`ScopedProxyMode.TARGET_CLASS`) if you genuinely need per-invocation state."*

#### Trap 4: "To make microservices resilient, we just add `@Retry` and `@CircuitBreaker` with a fallback that returns `200 OK`."
* **Junior/Mid Answer:** *"Yes, retrying failed calls and returning a default `200 OK` fallback keeps the user experience smooth."*
* **Principal Rebuttal:**
  > *"Unbounded retries without exponential backoff and jitter create a **retry storm** that turns a partial blip into a total outage by multiplying traffic against a recovering dependency. Also, configure `slowCallDurationThreshold` / `slowCallRateThreshold` alongside `failureRateThreshold`, because slow hangs exhaust Tomcat worker pools far faster than fast `500`s, and put client `4xx` exceptions in `ignoreExceptions` so bad input does not trip the breaker.*
  > *Finally, **never fake a `200 OK` success on non-idempotent financial mutations** — return a clear degraded status (`PENDING_VERIFICATION` / `503`) or route to a durable retry queue so you don't silently drop orders or cause split-brain state."*

#### Trap 5: "With the Saga pattern, we update our database and publish a Kafka event right after — so our microservices stay consistent."
* **Junior/Mid Answer:** *"Yes, once each service updates its DB and calls `kafkaTemplate.send()`, downstream services receive the event and stay in sync."*
* **Principal Rebuttal:**
  > *"That is the classic **dual-write bug**: if the pod crashes or the broker times out between `COMMIT` and `kafkaTemplate.send()`, the DB reflects the mutation while Kafka never emits the event — permanently diverging services.*
  > *Production Sagas pair local ACID commits with the **Transactional Outbox pattern** (writing business row + outbox event in the same transaction, relayed via Debezium CDC or a polling worker) and **idempotent consumers** (deduplicating on `event_id` for Kafka's at-least-once delivery). Also acknowledge that Sagas give **ACD without Isolation** — prevent dirty intermediate reads using semantic status locks (`PENDING`), pivot/compensatable boundaries, and forward-moving compensations."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`@Transactional`** | *"Rolls back on any error; use `REQUIRES_NEW` when needed."* | Proxy self-invocation trap, checked vs unchecked rollback rules, `ThreadLocal` connection binding, HikariCP deadlock risk with `REQUIRES_NEW`, `readOnly = true` optimizations. |
| **`ConcurrentHashMap`** | *"Uses 16-segment locking so it's faster than `HashMap`."* | Java 8+ CAS + head-node `synchronized` + `TreeBin` + `CounterCell[]` striping, lock-free reads, why `null` is forbidden, atomic `computeIfAbsent` pitfalls. |
| **Spring Auto-Config** | *"Reads `spring.factories` and creates beans automatically."* | `DeferredImportSelector`, Boot 3.x `AutoConfiguration.imports`, metadata pre-filtering, `@ConditionalOnMissingBean` back-off ordering, `--debug` / `/actuator/conditions`. |
| **Bean Scopes** | *"Singleton is default; prototype creates new instances."* | Container-scoped vs GoF singleton, stateless thread-safety invariants, fixing singleton-capturing-prototype via `ObjectProvider` or `ScopedProxyMode`. |
| **Global Exceptions** | *"Use `@ControllerAdvice` to return custom error JSON."* | `@RestControllerAdvice` precedence order, RFC 9457 `ProblemDetail`, `traceId` correlation, sanitizing SQL/internal stack traces, Spring Security filter boundary gap. |
| **Microservices Comms** | *"REST is sync, Kafka is async; async is more resilient."* | Compound SLA math (`0.999^N`), gRPC HTTP/2 vs REST, partition-key ordering, DLQ & poison-pill handling, Little's Law thread exhaustion. |
| **Circuit Breaker** | *"Closed, Open, Half-Open; Resilience4j replaces Hystrix."* | Slow-call rate vs failure rate, excluding `4xx` errors, retry-storm prevention with jitter, aspect execution order, honest fallbacks vs fake `200 OK`. |
| **API Gateway vs LB** | *"Gateway handles auth; LB balances instances."* | L4 vs L7 duties, reactive Netty non-blocking filter rules on Spring Cloud Gateway, placing stateless gateway replicas behind a managed LB to eliminate SPOFs. |
| **Saga Pattern** | *"Local transactions plus compensating rollback events."* | Choreography vs Orchestration trade-offs, compensatable/pivot/retriable steps, lack of Isolation (`ACD`), Transactional Outbox + CDC to kill dual writes. |
| **Java Streams Coding** | *"Use `groupingBy` and `maxBy` to get the max salary."* | `BigDecimal` over `double`, `collectingAndThen` unwrapping, `null`-key `NPE` prevention, explicit tie-breaking strategy, `O(n)` vs `O(n log n)` awareness. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
