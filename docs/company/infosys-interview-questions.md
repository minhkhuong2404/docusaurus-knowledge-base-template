---
id: infosys-java-developer-interview-17lpa
title: Infosys Java Developer Interview Experience & Questions [17 LPA]
description: A detailed collection of real interview questions and answers from an Infosys Java Developer interview. Ideal for candidates with ~3 years of experience, covering Java 8, Multithreading, Garbage Collection, Spring Boot, and Microservices.
tags:
  - Java
  - Spring Boot
  - Multithreading
  - Microservices
  - Interview Experience
  - Infosys
---

# Infosys Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during an Infosys Java Developer interview. The candidate had 3.2 years of experience. The interview covered a wide range of topics including deep Java 8 concepts, Multithreading, Garbage Collection tuning, Spring Boot internals, REST API design, and Microservices resilience.

---

## 1. Core Java & Java 8 Features

### Q: What are functional interfaces in Java?
**A:** Functional interfaces are interfaces that contain exactly **one abstract method**. They are used as the basis for Lambda expressions and Method References in Java, enabling developers to write highly concise, functional-style code.

### Q: If designing a custom operation to be passed to multiple utility methods, how can a functional interface help and how would you use a lambda here?
**A:** A functional interface helps by allowing us to pass *behavior* as a parameter (like passing a function into a method). Instead of creating a whole new implementation class for each custom operation, we simply define the parameter type as a Functional Interface. When calling the utility method, we can use a Lambda expression to write that specific behavior instantly in one short line.

### Q: Explain the role of `Predicate`, `Function`, and `Consumer` in Java.
**A:** * **`Predicate<T>`:** Takes an input, tests a specific condition, and returns a `boolean`. (Used heavily in Stream `.filter()`).
* **`Function<T, R>`:** Takes an input of type T, transforms or computes it, and returns a result of type R. (Used heavily in Stream `.map()`).
* **`Consumer<T>`:** Takes an input and performs an action (like printing or modifying the object) but returns absolutely nothing (`void`). (Used heavily in Stream `.forEach()`).

### Q: What are transient fields in Java? If marked as transient in a serializable class, what happens during deserialization and how do you restore it?
**A:** Fields marked with the `transient` keyword are ignored by the JVM during the Object Serialization process; they are not saved to the byte stream. This is used to prevent saving sensitive data (like passwords) or temporary, easily recalculated data to save space.
* **Deserialization:** When the object is deserialized, the transient field is not restored and is assigned its default value (e.g., `null` for objects, `0` for primitives). 
* **Restoration:** You can restore or reinitialize them manually by defining a `private void readObject(ObjectInputStream ois)` method in your class to provide custom post-deserialization logic.

---

## 2. Multithreading & Garbage Collection

### Q: What are the different states of a thread in Java?
**A:** A Java thread transitions through the following lifecycle states:
1. **New:** Created but not yet started.
2. **Runnable:** `start()` has been called, waiting for CPU execution time.
3. **Running:** Currently executing on the CPU.
4. **Blocked:** Waiting to acquire a monitor lock to enter a `synchronized` block.
5. **Waiting / Timed Waiting:** Paused temporarily (via `wait()`, `join()`, or `sleep()`).
6. **Terminated:** Finished executing its `run()` method.

### Q: If you are writing to a file from multiple threads simultaneously, what synchronization techniques can you apply to ensure thread-safe behavior?
**A:** To ensure thread-safe file writing and prevent data corruption, we must use locking mechanisms. We can use a standard **`synchronized`** block locking on a shared file-writer object, or we can use a **`ReentrantLock`** from the `java.util.concurrent.locks` package to ensure only one single thread writes to the file at any given time.

### Q: What is a deadlock and how can you avoid it?
**A:** A deadlock occurs when two or more threads are blocked forever, each waiting for a lock on a resource that the other thread is currently holding.
**How to avoid:**
1. Always acquire multiple locks in a strict, fixed global order.
2. Use `tryLock()` with a timeout instead of blocking indefinitely.
3. Minimize the scope and size of `synchronized` blocks.

### Q: What is a race condition and how can it be prevented?
**A:** A race condition occurs when multiple threads read, modify, and write shared data concurrently, and the final outcome depends on the unpredictable timing of the OS thread scheduler, causing incorrect results. It is prevented by using `synchronized` blocks/locks to enforce mutual exclusion, or by using atomic classes (like `AtomicInteger`) that perform operations in a single, unbreakable hardware step.

### Q: How does Garbage Collection (GC) work in Java?
**A:** The Garbage Collector is a daemon thread that automatically manages memory in the Java Heap. It periodically identifies "unreachable" objects (objects that no active part of the application holds a reference to) and reclaims their memory to prevent Memory Leaks and `OutOfMemoryError`s. Common GC implementations include the Serial, Parallel, CMS, and G1 Garbage Collectors.

### Q: If you notice GC is taking up significant time in production, how would you analyze logs and tune the JVM?
**A:** First, I would enable GC logging using JVM flags (like `-Xlog:gc*` in modern Java) to capture pause times and memory generation sizes. I would analyze these logs using tools like **GCViewer** or **VisualVM**.
To tune it, I might:
* Adjust the overall heap size (`-Xms` and `-Xmx`).
* Tweak the ratio between the Young and Old generations.
* Switch to a more concurrent algorithm like the **G1GC** or **ZGC** to minimize "Stop-The-World" pause times if latency is the primary issue.

---

## 3. Spring Boot Core & Configuration

### Q: What is the difference between eager and lazy initialization in Spring?
**A:** * **Eager Initialization (Default):** Spring creates and configures all Singleton beans immediately at application startup. This makes startup slower but ensures errors are caught immediately.
* **Lazy Initialization:** Spring delays the creation of the bean until the exact moment it is first requested by the application. This drastically improves startup performance and saves memory, but defers configuration errors until runtime.

### Q: In a large application, startup time is slow. How would you optimize bean loading using lazy initialization?
**A:** I would enable lazy initialization globally by adding `spring.main.lazy-initialization=true` to the `application.properties` file. This speeds up the startup process significantly by only instantiating the beans strictly necessary for the application context to start, deferring heavy, non-critical beans until they are actually used.

### Q: How is the `@Bean` annotation different from the `@Component` annotation?
**A:** * **`@Component`:** A class-level annotation. It tells Spring to automatically detect the class during classpath scanning and instantiate it as a bean. Requires less configuration.
* **`@Bean`:** A method-level annotation used strictly inside `@Configuration` classes. It is used to manually instantiate and configure an object before returning it to the Spring container. It gives the developer full programmatic control over the creation process.

### Q: If you have a third-party class you cannot annotate with `@Component`, how can you register it as a bean?
**A:** You use the **`@Bean`** annotation. You create a `@Configuration` class and write a method that instantiates the third-party class using the `new` keyword, configures it, and returns it. Spring will then manage that returned instance as a bean, completely bypassing the need to modify the closed third-party source code.

### Q: What is the role of `@Value` and `@ConfigurationProperties` in Spring Boot?
**A:** * **`@Value("${property.name}")`:** Injects a single, specific property value directly from `application.properties` into a field.
* **`@ConfigurationProperties(prefix="app.config")`:** Binds an entire group of hierarchically related properties into a strongly typed POJO. This promotes cleaner, safer, and highly maintainable configuration management compared to scattering `@Value` annotations everywhere.

---

## 4. REST API Design & Error Handling

### Q: What are DTOs (Data Transfer Objects) and why are they used?
**A:** DTOs are simple POJOs used to transfer data between architectural layers (e.g., between the Service and the Web Controller). They reduce coupling, carry only the fields required for that specific API call (saving bandwidth), and act as a buffer to prevent exposing sensitive internal database entity structures to the outside world.

### Q: If your controller exposes Entity objects directly to the clients, what risk does this have?
**A:** Exposing JPA Entities directly risks leaking highly sensitive database fields (like passwords, audit columns, or internal IDs). It also creates massive tight coupling; if you rename a database column or alter the Entity, you instantly break the public API contract for all consuming clients. DTOs completely solve this issue.

### Q: How does exception handling work in Spring Boot REST APIs? How do you implement it centrally?
**A:** Spring Boot handles exceptions cleanly using the **`@RestControllerAdvice`** and **`@ExceptionHandler`** annotations. 
* **Implementation:** You create a global configuration class annotated with `@RestControllerAdvice`. Inside, you write methods annotated with `@ExceptionHandler(CustomException.class)`. When an exception is thrown anywhere in a controller, Spring intercepts it here. You then construct a meaningful, standardized custom error JSON object (containing a message, timestamp, and HTTP status code) and return it wrapped in a `ResponseEntity`.

### Q: What is HATEOAS in REST?
**A:** HATEOAS stands for **Hypermedia as the Engine of Application State**. It enhances standard REST responses by embedding hypermedia links within the JSON payload. These links dynamically guide the client on what "next actions" are available based on the current state of the resource, making the API self-descriptive and reducing the client's reliance on hardcoded endpoint URLs.

### Q: What is the difference between `@RequestParam`, `@PathVariable`, and `@RequestBody`?
**A:** * **`@RequestParam`:** Extracts values from the URL query string (e.g., `?role=admin`).
* **`@PathVariable`:** Captures dynamic values directly integrated into the URL path itself (e.g., `/users/{id}`).
* **`@RequestBody`:** Deserializes the entire incoming HTTP request payload (usually a JSON string) and binds it to a complex Java object.

### Q: How do you handle pagination in Spring Data JPA?
**A:** Pagination is implemented using the `Pageable` and `Page` interfaces. You instantiate a `PageRequest.of(pageNumber, pageSize)` and pass it into a repository method (e.g., `repository.findAll(pageable)`). Spring Data automatically applies the SQL `LIMIT` and `OFFSET` clauses, returning a `Page` object containing the specific data chunk alongside metadata like total pages and total elements.

---

## 5. Microservices Resilience

### Q: What is the Circuit Breaker pattern? Have you used Resilience4j or Hystrix?
**A:** The Circuit Breaker pattern prevents cascading failures in microservice architectures by temporarily halting calls to a downstream service that is continuously failing or timing out. 
Tools like **Resilience4j** monitor the failure rate. If it breaches a threshold, the circuit "opens" and immediately rejects requests (returning a predefined Fallback response). It periodically allows a few requests through (half-open) to test if the service has recovered, and "closes" the circuit to resume normal traffic if healthy.

### Q: If your API depends on an external service that occasionally fails, what will you do?
**A:** I would implement a Circuit Breaker using Resilience4j. This ensures that when the external service goes down, our system doesn't exhaust all of its threads waiting for timeouts. The circuit opens, our system gracefully returns a cached or fallback response to the user immediately, and the external service is given time to recover without being hammered by continuous retry requests.

---

## 6. Coding Questions
*The candidate was asked to solve the following algorithmic problems:*
1. **Stream API Sum:** Write a Java 8 program to find the sum of all elements in a `List<Integer>` using the Stream API.
2. **First Non-Repeating Element:** Write a program to find and print the first non-repeating number from a List using the Stream API.

---

## Additional Interview Experiences (GenZ Career)

## Part 2: Infosys — Java Developer Interview Experience & Questions [18 LPA+] (5 YOE)

- **Candidate Profile & Loop:** ~5 years of experience in Java, Spring Boot, and Microservices. Applied directly through the Infosys career portal. Total **3 rounds**: Technical Round 1, Technical Round 2 (scenario-heavy & coding), and HR (only the two technical rounds are shared in the video).
- **Already covered above (deduplicated):**
  - Centralized REST error handling with `@RestControllerAdvice` / `@ExceptionHandler` (see Section 4).
  - Circuit Breaker pattern using Resilience4j (see Section 5).

### Technical Round 1: Delivery Process, Spring Internals, Microservices, Security & Performance

#### Q1: Introduce yourself and explain your role in your project.
**A:** At the 5+ year level, structure your intro in ~60–90 seconds so you steer the technical deep-dive toward your strongest ground:
1. **Identity & Stack:** Name, total years of experience, core stack (Java 17/21, Spring Boot, Kafka/PostgreSQL, cloud/K8s).
2. **One-Line Product Context:** What business problem the system solves and rough scale (e.g., requests/sec, data volume).
3. **Owned Modules & Impact:** Specific services/flows you designed, owned end-to-end, or optimized.
4. **Interview Discipline:** Only name-drop tools, brokers, or cloud services you can defend down to failure modes and internals—interviewers derive follow-up questions directly from every keyword you mention.

#### Q2: Once you have written the code, what process do you follow to move it to live (production)?
**A:** A production-safe delivery path minimizes blast radius at every stage through automated gates:
1. **Version Control & Peer Review:** Feature branch, pull request with clear test evidence, code-owner review, and static checks (Checkstyle/Spotless).
2. **Continuous Integration (CI):** Automated build (Maven/Gradle), unit tests (JUnit 5/Mockito), integration tests (Testcontainers), SonarQube quality gate (coverage, code smells, cognitive complexity), and SCA/SAST vulnerability scans (e.g., OWASP Dependency-Check, Snyk, Trivy).
3. **Artifact & Environment Promotion:** Build an immutable versioned container image once (never rebuild per environment) and promote the same digest across `dev -> qa -> staging/uat -> prod` with externalized config/secrets.
4. **Deployment Strategy:** Rolling, Blue-Green, or Canary rollout behind feature flags to eliminate downtime and allow instant traffic shift back on regression.
5. **Post-Deploy Verification:** Readiness/liveness health probes, automated smoke tests, and watching RED metrics (Rate, Errors, Duration) plus logs for an agreed bake window before closing the release.

#### Q3: If a bug is raised by a tester (QA), what tools do you use to monitor and resolve it?
**A:** Use a deterministic, evidence-driven triage loop:
1. **Issue Tracking (`Jira`):** Capture exact reproduction steps, environment, payload, timestamp, and correlation/trace ID.
2. **Distributed Log & Trace Correlation (`Splunk` / `Kibana` / `OpenTelemetry`):** Query logs by `traceId` or `X-Correlation-Id` across service hops instead of grepping timestamps manually.
3. **Metrics & Saturation Dashboards (`Grafana` + `Prometheus`):** Check latency percentiles (`p95`/`p99`), HTTP `5xx` spikes, JVM heap/GC pauses, thread pool saturation, and HikariCP active/pending connections around the incident window.
4. **Reproduce & Guard:** Write a failing unit or integration test that reproduces the bug *before* fixing it, apply the minimal root-cause fix, verify the regression test passes, and add missing alerts or validation so the bug class cannot silently recur.

#### Q4: What is a circular dependency in Spring? Did you face it, and how do you fix it?
**A:** A circular dependency happens when Bean `A` requires Bean `B`, and Bean `B` requires Bean `A` (directly or transitively `A -> B -> C -> A`).
- **Under the Hood:** Spring resolves **setter/field** circular references for singletons via a three-level cache (`singletonObjects`, `earlySingletonObjects`, `singletonFactories`) exposing early object references. However, with **constructor injection** (the recommended default), Spring cannot invoke `new A(b)` before `B` exists and vice versa, so context startup fails fast with `BeanCurrentlyInCreationException`. Since Spring Boot 2.6, circular references are also disallowed by default (`spring.main.allow-circular-references=false`).
- **Root Architectural Fix (Preferred):**
  1. **Extract a third collaborator** holding the shared logic/state so `A -> C` and `B -> C` (acyclic DAG).
  2. **Invert control with domain events** (`ApplicationEventPublisher` + `@EventListener`) when the reverse call is a side-effect notification rather than a synchronous return value.
  3. **Merge cohesive responsibilities** if `A` and `B` actually represent one bounded concept split artificially.
- **Tactical Workaround (Last Resort):** Annotate one constructor parameter with `@Lazy` so Spring injects a dynamic proxy and breaks the eager cycle. Be aware of the trade-off: initialization bugs defer to first runtime invocation, and `@Lazy` hides coupling debt rather than eliminating it.

```java
// Preferred: break A <-> B by publishing an event for the side effect
@Service
public class OrderService {
    private final ApplicationEventPublisher events;

    public OrderService(ApplicationEventPublisher events) {
        this.events = events;
    }

    @Transactional
    public void placeOrder(String orderId) {
        // Persist order...
        events.publishEvent(new OrderPlacedEvent(orderId));
    }
}

@Service
public class NotificationService {
    @EventListener
    public void onOrderPlaced(OrderPlacedEvent event) {
        // Trigger email/SMS without OrderService depending on NotificationService
    }
}

public record OrderPlacedEvent(String orderId) {}
```

#### Q5: Explain the difference between `@Component`, `@Service`, and `@Repository` annotations.
**A:** All three are class-level stereotype annotations discovered by `@ComponentScan` and registered as Spring beans (`@Service` and `@Repository` are meta-annotated with `@Component`). They differ in **architectural intent and container behavior**:

| Annotation | Layer / Intent | Special Spring Container Behavior |
|:---|:---|:---|
| `@Component` | Generic Spring-managed component (utility, mapper, adapter). | Component scanning only. |
| `@Service` | Business/domain service layer. | Semantic marker today; lets Spring AOP pointcuts target service-layer transactions/metrics cleanly. |
| `@Repository` | Data access / DAO layer. | Enables **persistence exception translation** via `PersistenceExceptionTranslationPostProcessor` (converts vendor-specific `SQLException` / JPA / Hibernate exceptions into Spring's unchecked `DataAccessException` hierarchy). |

#### Q6: How do microservices communicate with each other?
**A:** Communication falls into two primary models with distinct coupling and failure semantics:
1. **Synchronous (Request/Response):**
   - **REST over HTTP/1.1 or HTTP/2:** Using Spring 6+ `RestClient` (blocking), `WebClient` (reactive/non-blocking), or declarative `OpenFeign`. (`RestTemplate` is in maintenance mode.)
   - **gRPC (HTTP/2 + Protobuf):** Lower serialization overhead, strict `.proto` contracts, and streaming support for internal high-throughput east-west calls.
   - **Service Discovery:** Clients resolve logical service names instead of hardcoded IPs using Kubernetes DNS/Services (modern cloud-native default) or Eureka/Consul.
2. **Asynchronous (Event/Message-Driven):**
   - **Apache Kafka:** High-throughput, durable, replayable partitioned commit log for event streaming and multi-consumer fan-out.
   - **RabbitMQ / SQS:** Smart broker / competing-consumer work queues with flexible routing and per-message acknowledgments.

#### Q7: What patterns do you use for inter-service communication?
**A:** *(Circuit Breaker / Resilience4j is already covered above in Section 5.)*
- **API Gateway Pattern:** Single edge entry point handling TLS termination, authentication/JWT validation, rate limiting, request routing, and coarse-grained aggregation so internal topologies remain hidden.
- **Publish/Subscribe (Event-Driven):** Producers emit immutable domain facts (`OrderCreated`) to a broker; downstream services consume independently without synchronous coupling.
- **Saga Pattern (Distributed Transactions):** Replaces brittle 2PC/XA locks across microservice databases with a sequence of local transactions plus **compensating transactions** on failure—either **Choreography** (events) for simple flows or **Orchestration** (state machine) for complex multi-step workflows.
- **Transactional Outbox:** Writes the domain row and outbound event row in the *same local DB transaction*, then relays the outbox to Kafka via polling or CDC (Debezium) so dual-write inconsistency cannot occur.

#### Q8: Explain `@Spy` and `@Mock` annotations in Mockito.
**A:** Both create test doubles, usually powered by ByteBuddy bytecode generation:
- **`@Mock` (Full Fake):** Creates a blank shell object that does **not** run the real constructor or real method bodies. Every unstubbed method returns a default value (`null`, `0`, `false`, empty collection). Used for isolating external collaborators (repositories, HTTP clients, brokers).
- **`@Spy` (Partial Mock):** Wraps a **real** object instance. Unless explicitly stubbed, real methods execute with real state and logic. Used rarely—primarily for legacy classes where you need to intercept one collaborator method while letting the rest execute.
- **Critical Gotcha (`when()` vs `doReturn()`):** On a `@Spy`, calling `when(spy.compute()).thenReturn(42)` *executes the real `compute()` method first* before Mockito stubs it (causing unintended side effects or NPEs). Always use `doReturn(42).when(spy).compute()` for spies.

```java
@ExtendWith(MockitoExtension.class)
class PricingServiceTest {

    @Mock
    private TaxClient taxClient;

    @Spy
    private List<String> auditLog = new ArrayList<>();

    @Test
    void demonstratesMockVsSpy() {
        when(taxClient.rateFor("US")).thenReturn(BigDecimal.valueOf(0.08));
        // Safe stubbing on a spy: avoids calling the real method during stub setup
        doReturn(10).when(auditLog).size();

        auditLog.add("TAX_LOOKUP"); // executes real ArrayList.add(...)
        verify(auditLog).add("TAX_LOOKUP");
        assertEquals(10, auditLog.size());
    }
}
```

*Note:* Standard Mockito inline mock maker can mock `final` classes/methods and static methods, though needing to mock `final`/static helpers often signals a missing abstraction seam.

#### Q9: What HTTP methods have you used?
**A:** Production APIs rely on RFC 9110 semantics for **safety** (no server state mutation) and **idempotency** (repeating the same request yields the same server state):

| Method | Typical Purpose | Safe? | Idempotent? | Request Body |
|:---|:---|:---:|:---:|:---:|
| `GET` | Fetch resource representation. | Yes | Yes | No |
| `POST` | Create a new resource or trigger a non-idempotent action. | No | No* | Yes |
| `PUT` | Full replacement of a target resource (or upsert at a known URI). | No | Yes | Yes |
| `PATCH` | Partial update (e.g., JSON Merge Patch RFC 7396 or JSON Patch RFC 6902). | No | Depends** | Yes |
| `DELETE` | Remove a resource. | No | Yes | Rare |

- *`POST` can be made idempotent in payments/orders using an `Idempotency-Key` header persisted uniquely in the DB.
- **`PATCH` replacing fields is idempotent, while `PATCH` expressing relative operations (e.g., `increment balance by 10`) is not.

#### Q10: What are `4xx` and `5xx` errors? What is the difference between `400` and `404`?
**A:**
- **`4xx` (Client Error):** The caller sent an invalid, unauthorized, conflicting, or non-existent request. **Retry Rule:** Never blindly auto-retry `4xx` responses (except `429 Too Many Requests` honoring `Retry-After`).
- **`5xx` (Server Error):** The server or a downstream dependency failed to fulfill an apparently valid request (`500` internal error, `502` bad gateway, `503` service unavailable, `504` gateway timeout). Bounded retries with backoff + jitter apply only if the operation is idempotent.
- **`400 Bad Request` vs `404 Not Found`:**
  - **`400 Bad Request`:** Malformed syntax, invalid JSON, missing required field, or constraint violation (some APIs return `422 Unprocessable Content` for syntactically valid JSON that violates business validation).
  - **`404 Not Found`:** The request itself is well-formed, but no resource exists at the specified URI/ID. *Security note:* APIs often intentionally return `404` instead of `403` for unauthorized access to private resource IDs to prevent **object ID enumeration**.
- **Production Format:** Return RFC 9457 `ProblemDetail` (built into Spring Boot 3+) carrying `type`, `title`, `status`, `detail`, and a `traceId`—never leak raw stack traces, SQL errors, or internal class names.

#### Q11: What authentication methods have you used?
**A:**
- **JWT (JSON Web Token) with Spring Security:**
  1. User authenticates once; identity server issues a short-lived signed access token (e.g., 5–15 min) signed asymmetrically (`RS256` / `ES256`, never weak hardcoded `HS256` secrets in multi-service architectures).
  2. Client passes `Authorization: Bearer <token>` on every API call.
  3. Resource server validates signature via cached JWKS public keys, `exp`, `iss`, `aud`, and scopes in a stateless filter chain (`SessionCreationPolicy.STATELESS`, `OncePerRequestFilter` or `spring-boot-starter-oauth2-resource-server`).
  4. **Revocation Reality:** Because JWTs are stateless, immediate logout/ban requires short TTLs + rotating **refresh tokens** stored server-side (or a Redis denylist keyed by `jti` for high-security domains).
- **OAuth 2.0 + OIDC (e.g., Login with Google / Enterprise SSO):** Use **Authorization Code Flow with PKCE** for web/mobile user logins. OAuth 2.0 handles *delegated authorization* (access token); OpenID Connect (OIDC) layers *authentication* on top via the signed `id_token`.

#### Q12: If you want to add hundreds of records through an API, how will you improve performance?
**A:** Eliminate per-record round trips at both the **HTTP boundary** and the **database boundary**:
1. **Bulk API Endpoint:** Replace `N` sequential `POST /items` calls with one `POST /items/batch` accepting a bounded JSON list (enforce a max batch size, e.g., 500–1,000 items, to protect heap/thread pools).
2. **JDBC / Hibernate Batch Inserts:** Enable statement batching so Hibernate sends multi-row batched `PreparedStatement`s instead of `N` round trips.
   - **Critical Hibernate Trap (`IDENTITY` vs `SEQUENCE`):** If your JPA `@Id` uses `GenerationType.IDENTITY` (common in MySQL/Postgres `SERIAL`), Hibernate **silently disables JDBC insert batching** because it must immediately read the generated PK after each row! Switch to `GenerationType.SEQUENCE` (with `allocationSize = 50`) or client-generated UUIDv7.
   - **MySQL Driver Flag:** Add `rewriteBatchedStatements=true` to the JDBC URL so MySQL actually rewrites batched inserts into multi-value `INSERT INTO ... VALUES (...), (...)`.
3. **Large Payloads (Async Chunking):** For tens of thousands of rows, accept the job with an `Idempotency-Key`, persist or upload to object storage, return `202 Accepted` with a job ID, and process in fixed chunks (e.g., Spring Batch / virtual-thread or bounded worker pool).

```yaml
spring:
  jpa:
    properties:
      hibernate:
        jdbc:
          batch_size: 50
        order_inserts: true
        order_updates: true
        batch_versioned_data: true
```

#### Q13: If a DB query is taking a long time, how do you diagnose and optimize it?
**A:** Never guess or blindly add indexes—measure the physical execution plan first:
1. **Identify the Query:** Check slow query logs, `pg_stat_statements` (PostgreSQL), or APM traces (Micrometer/OTel) to distinguish *SQL execution time* from *HikariCP pool wait time*.
2. **Inspect Execution Plan (`EXPLAIN (ANALYZE, BUFFERS)`):** Look for:
   - `Seq Scan` / full table scan on large tables.
   - Huge `rows` estimate mismatch (stale table statistics -> `ANALYZE`).
   - Disk spills (`external merge Disk`, temp buffers) during sorts/hash joins.
   - High buffer reads or random heap lookups.
3. **Targeted Fixes:**
   - **Composite B+Tree Index (ESR Rule):** Order columns as **E**quality predicates first, **S**ort columns second, **R**ange predicates last, respecting the leftmost-prefix rule.
   - **Covering Index / Narrow Projection:** Avoid `SELECT *`; project only needed columns into DTOs so Index-Only Scans avoid heap hops.
   - **Fix Pagination:** Replace deep `OFFSET 100000 LIMIT 50` (which scans and discards 100k rows) with **keyset (cursor) pagination** (`WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 50`).
   - **Eliminate N+1 Queries:** Use `JOIN FETCH`, `@EntityGraph`, or batch fetching (`@BatchSize`) where ORM lazy associations trigger loops of queries.

#### Q14: Have you worked on an event-driven model?
**A:** In an event-driven architecture (EDA), services communicate asynchronously by emitting immutable domain facts (e.g., `OrderCreated`) to a broker such as Kafka or RabbitMQ rather than issuing tight synchronous RPC chains.
- **Core Benefits:** Loose temporal/runtime coupling (downstream downtime does not fail the producer), independent consumer scaling, and natural fan-out (billing, inventory, analytics all subscribe independently).
- **Production Realities You Must Mention:**
  - **Ordering:** Kafka only guarantees ordering *within a single partition*—choose partition keys deliberately (e.g., `orderId` or `customerId`).
  - **At-Least-Once Delivery & Idempotency:** Network retries and consumer rebalances cause duplicates; make every consumer idempotent (unique `eventId` dedup table or upsert semantics).
  - **Poison Pills & DLQ:** Route unrecoverable deserialization/validation failures to a Dead Letter Queue (DLQ) with alerting instead of blocking the partition head-of-line.
  - **Schema Evolution & Lag Monitoring:** Use Avro/Protobuf + Schema Registry for backward/forward compatibility and alert on consumer lag growth rate.

---

### Technical Round 2: Coding, Production Scenarios & Reliability

#### Q15 (Coding): 10 Amazon orders belong to 5 customers — find the total cost per customer using Java 8+ Streams.
**A:** Use `Collectors.groupingBy` paired with a downstream reducing collector. **Principal detail:** Never use `double` / `Collectors.summingDouble` for monetary totals in real financial code because IEEE-754 binary floating point introduces rounding drift (e.g., `0.1 + 0.2 = 0.30000000000000004`). Always use `BigDecimal`!

```java
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

public record Order(String orderId, String customerId, BigDecimal amount) {}

public class OrderTotals {

    public static Map<String, BigDecimal> totalCostPerCustomer(List<Order> orders) {
        return orders.stream()
                .filter(Objects::nonNull)
                .filter(o -> o.customerId() != null && o.amount() != null)
                .collect(Collectors.groupingBy(
                        Order::customerId,
                        Collectors.reducing(
                                BigDecimal.ZERO,
                                Order::amount,
                                BigDecimal::add
                        )
                ));
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("O1", "C1", new BigDecimal("120.50")),
                new Order("O2", "C2", new BigDecimal("80.00")),
                new Order("O3", "C1", new BigDecimal("49.50")),
                new Order("O4", "C3", new BigDecimal("210.25")),
                new Order("O5", "C4", new BigDecimal("15.75")),
                new Order("O6", "C5", new BigDecimal("99.99")),
                new Order("O7", "C2", new BigDecimal("40.00")),
                new Order("O8", "C3", new BigDecimal("39.75")),
                new Order("O9", "C4", new BigDecimal("84.25")),
                new Order("O10", "C5", new BigDecimal("0.01"))
        );

        Map<String, BigDecimal> totals = totalCostPerCustomer(orders);
        totals.forEach((customer, total) ->
                System.out.println(customer + " -> " + total));
    }
}
```

- **Complexity:** Single pass `O(n)` time, `O(k)` space where `k` is the number of distinct customers.
- **Follow-Up Ready:** For deterministic output ordering use `LinkedHashMap::new` or `TreeMap::new` as the map factory; for very large datasets with multiple currencies, group by `(customerId, currency)` rather than summing incompatible currencies.

#### Q16: Explain a production incident and what you learned from it.
**A:** Frame your real project incident with a structured **blameless post-mortem** template (never blame QA or another team):
1. **Severity & Customer Impact:** Quantify error rate, latency spike, affected endpoint, and duration (e.g., `p99 jumped from 180ms to 12s; 18% checkout 5xx for 22 minutes`).
2. **Detection & Immediate Mitigation (Restore First, Debug Second):** Which alert fired, how you stopped the bleeding (feature flag off / rollback / scaling / pausing a retry job).
3. **Root Cause (5 Whys):** Example Java/Spring Boot failure mode—an external payment API slowed from 100ms to 4s; missing socket read timeouts + unbounded retries exhausted both Tomcat worker threads and the HikariCP pool because `@Transactional` stayed open during the external HTTP call.
4. **Structural Action Items:** Moved external HTTP call *outside* `@Transactional`, configured explicit connect/read timeouts, capped retries with exponential backoff + jitter, added a Resilience4j bulkhead + circuit breaker, and added a pool-utilization alert at 80%.

#### Q17: In microservices, if a downstream service is failing, what will you do?
**A:** Layer your defense in order from innermost to outermost *(Resilience4j Circuit Breaker mechanics are already covered in Section 5)*:
1. **Explicit Timeouts First:** Always set connect and read timeouts (`HttpClient` / `WebClient` / Feign) lower than the caller's SLA budget so threads never hang forever.
2. **Bounded Retries with Exponential Backoff + Jitter:** Only retry transient errors (`502`/`503`/`504`, network reset) on *idempotent* endpoints; jitter prevents thundering-herd retry storms.
3. **Bulkhead Isolation:** Partition thread pools or semaphores per downstream dependency so one slow partner cannot starve unrelated endpoints.
4. **Circuit Breaker + Graceful Fallback:** Return stale cache, degraded partial data, or enqueue for async retry instead of cascading failure.
5. **Diagnose & Recover:** Inspect `/actuator/health` (keeping **liveness** lightweight so Kubernetes does not restart healthy pods when a downstream DB/service blinks, while **readiness** drops traffic cleanly), logs by `traceId`, and downstream dashboards.

#### Q18 (Database Design): In a form, if a user wants to enter multiple phone numbers, how will you implement it?
**A:** Do **not** store comma-separated strings or `phone1`, `phone2`, `phone3` columns (violates 1NF, breaks indexing, uniqueness, and querying). Normalize into a dedicated **1:N** child table:

```sql
CREATE TABLE user_phone_numbers (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    e164_number  VARCHAR(20) NOT NULL,   -- normalized E.164 e.g. +14155550199
    label        VARCHAR(20) NOT NULL,   -- MOBILE, HOME, WORK
    is_primary   BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at  TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_phone UNIQUE (user_id, e164_number)
);

CREATE INDEX idx_user_phone_user_id ON user_phone_numbers (user_id);

-- Enforce at most ONE primary phone per user at the DB level (PostgreSQL)
CREATE UNIQUE INDEX uq_user_primary_phone
    ON user_phone_numbers (user_id)
    WHERE is_primary = TRUE;
```

- **JPA / Hibernate Mapping Caveats:**
  - Use `@OneToMany(mappedBy = "user", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)`—never `FetchType.EAGER` (triggers Cartesian explosions and N+1 issues).
  - Alternatively, keep the child repository explicit (`UserPhoneNumberRepository`) for high-scale entities so loading a `User` never silently hydrates unbounded lists.
- **API & Validation:** Accept a bounded JSON array inside a DTO (`@Size(max = 5) List<@Valid PhoneNumberDto> phones`) and validate format (`@Pattern` / `libphonenumber` -> E.164), duplicate rejection, and single-primary invariants both in the service layer and via DB constraints.

#### Q19 (Performance Design): If you want to create a dashboard to view thousands of MQ messages, how will you improve performance?
**A:** Apply a **CQRS Read-Projection** pattern—**never** browse or poll Kafka/RabbitMQ directly from dashboard HTTP requests (brokers are optimized for sequential log/queue delivery, not ad-hoc multi-field filtering, sorting, or random pagination):
1. **Dedicated Projection Consumer:** A background consumer reads message metadata/events from the queue/topic and idempotently upserts a read-optimized summary row (`message_id`, `status`, `topic`, `error_code`, `created_at`, truncated payload preview or S3/blob pointer for huge payloads) into a relational DB or OpenSearch.
2. **Composite Indexing:** Index common dashboard filter combinations, e.g. `(status, created_at DESC)` and `message_id` (exact lookup).
3. **Pagination:** Use **keyset (cursor) pagination** (`LIMIT 20` or `50`) rather than unbounded queries or deep offsets.
4. **Pre-Aggregated Counters & Caching:** Serve top-level KPI cards (pending/failed/DLQ counts) from Redis or periodic materialized rollups instead of running `COUNT(*)` over millions of rows on every page refresh.
5. **Retention & Partitioning:** Time-partition the projection table (e.g., daily/weekly) so expired rows can be dropped cheaply via `DROP TABLE` instead of vacuum-heavy `DELETE` sweeps.

#### Q20: How do you make sure that the application you create will work fine without any issues?
**A:** Defense in depth across the full lifecycle (no single layer catches every defect):
1. **Testing Pyramid:** Fast unit tests (JUnit 5 + Mockito) covering business invariants and edge cases; real integration tests (Spring Boot + Testcontainers for Postgres/Kafka/Redis) catching SQL/serialization bugs mocks miss; contract tests (Pact/Spring Cloud Contract) guarding API compatibility.
2. **Static Quality & Security Gates:** SonarQube (bugs, hotspots, coverage on *new* code) plus dependency/container vulnerability scans in CI.
3. **Non-Functional Verification:** Load/soak tests (k6/Gatling) before major releases to verify latency, GC behavior, and connection-pool ceilings.
4. **Safe Rollout & Post-Release Observability:** Canary/blue-green deployment with feature flags, automated smoke checks, SLO/error-budget alerts, and active monitoring of logs/metrics/traces during the post-release bake window.

---

## Part 3: Infosys — Java Developer Interview (2025) [17 LPA Offer] (3.2 YOE)

- **Candidate Profile:** 3.2 years of experience (applied via LinkedIn for a 3–6 YOE role).
- **Already covered above (deduplicated — identical questions in Sections 1–6):**
  - Core Java & Java 8: Functional interfaces, passing custom lambda behavior to utility methods, `Predicate`/`Function`/`Consumer`, `transient` fields & `readObject()` restoration (Section 1).
  - Multithreading & GC: Thread states, synchronized/lock-based concurrent file writing, deadlock avoidance, race condition prevention, GC basics & `-Xlog:gc*` tuning (Section 2).
  - Spring Boot Core: Eager vs lazy initialization (`spring.main.lazy-initialization=true`), `@Bean` vs `@Component` & third-party bean registration, `@Value` vs `@ConfigurationProperties` (Section 3).
  - REST & JPA: DTOs & entity-exposure risks, `@RestControllerAdvice` / `@ExceptionHandler`, HATEOAS fundamentals, `@RequestParam` / `@PathVariable` / `@RequestBody`, Spring Data JPA `Pageable`/`Page` (Section 4).
  - Resilience: Circuit Breaker pattern & Resilience4j (Section 5).
  - Coding Prompts: Sum of list via Streams & first non-repeating number via Streams (Section 6; reference solutions included below).

### New Questions & Scenario Follow-Ups (Not in Sections 1–6)

#### Q21: How does caching work in Spring Boot (`@Cacheable`, `@CachePut`, `@CacheEvict`)?
**A:** Spring's Cache Abstraction (`@EnableCaching`) decouples cache logic from the underlying store (Caffeine for in-process L1, Redis for distributed L2) via Spring AOP proxies:
- **`@Cacheable`:** Checks the cache first using a computed key (default `SimpleKeyGenerator` or custom SpEL like `key = "#id"`). On **cache hit**, returns immediately *without* executing the method; on **cache miss**, invokes the method and stores the result.
- **`@CachePut`:** *Always* executes the method and updates the cache entry with the returned value (useful for write-through updates so the cache stays warm).
- **`@CacheEvict`:** Removes one entry (or `allEntries = true`) from the cache—typically placed on `DELETE`/`UPDATE` methods to prevent stale reads.
- **Production Gotchas You Must Know:**
  1. **Self-Invocation Bypass:** Calling a `@Cacheable` method via `this.getItem(id)` inside the *same class* bypasses the Spring AOP proxy, silently skipping the cache! Move the cached method to another bean or inject carefully.
  2. **Key Collisions & `unless`:** Avoid caching `null` errors or empty transient failures (`unless = "#result == null"`). Always bound TTL (with small random jitter to prevent synchronized mass expiration).
  3. **Cache Stampede:** For hot keys on expiry, enable `sync = true` (single-flight per JVM) or distributed locking/background refresh so 1,000 concurrent misses do not crush PostgreSQL simultaneously.
  4. **Never Ship `ConcurrentMapCacheManager` to Scaled Prod:** Spring Boot's default simple in-memory cache has no TTL or size cap and causes unbounded heap growth + cross-pod inconsistency. Use Caffeine (local bounded LRU/W-TinyLFU) or Redis (shared).

```java
@Service
public class ProductCatalogService {

    private final ProductRepository repo;

    public ProductCatalogService(ProductRepository repo) {
        this.repo = repo;
    }

    @Cacheable(cacheNames = "products", key = "#productId", sync = true)
    public ProductDto getProduct(long productId) {
        return repo.findById(productId)
                .map(ProductDto::from)
                .orElseThrow(() -> new ProductNotFoundException(productId));
    }

    @CachePut(cacheNames = "products", key = "#result.id()")
    public ProductDto updateProduct(long productId, UpdateProductRequest req) {
        Product saved = repo.updateAndFlush(productId, req);
        return ProductDto.from(saved);
    }

    @CacheEvict(cacheNames = "products", key = "#productId")
    public void deleteProduct(long productId) {
        repo.deleteById(productId);
    }
}
```

#### Q22 (Scenario Follow-Up): Designing a REST API for a product catalog — how would you use HATEOAS?
**A:** Use Spring HATEOAS (`EntityModel<T>` / `WebMvcLinkBuilder`) so the response dynamically advertises **state-dependent** valid next actions instead of forcing clients to hardcode URL templates or duplicate business eligibility rules:
- Always attach a `self` link.
- Attach action links conditionally—for example, include `add-to-cart` only when `stockCount > 0`, and `update`/`delete` only when the authenticated caller holds the `ADMIN` role.
- **Architectural Trade-Off:** HATEOAS excels for dynamic workflow/state-machine APIs (checkout steps, approvals), though many internal microservice teams still prefer OpenAPI/REST or GraphQL when clients already share versioned contracts and want smaller payloads without `_links` overhead.

#### Q23 (Scenario Follow-Up): Designing a REST endpoint to update user profile details — which annotations map user ID, query parameters, and JSON body?
**A:** Map each HTTP input source explicitly and combine with validation + optimistic concurrency:
- **`@PathVariable`** -> Resource identity in the URL path (`userId`).
- **`@RequestParam`** -> Optional behavior toggles/query filters (e.g., `notifyUser=true`, `locale`).
- **`@RequestBody`** -> Deserialized JSON payload containing the updated profile fields, paired with `@Valid` for Bean Validation.
- **HTTP Verb Nuance:** Use **`PUT`** for full replacement and **`PATCH`** for partial updates, and guard against lost updates using an `If-Match` ETag header backed by JPA `@Version`.

```java
@RestController
@RequestMapping("/api/v1/users")
public class UserProfileController {

    private final UserProfileService service;

    public UserProfileController(UserProfileService service) {
        this.service = service;
    }

    @PatchMapping("/{userId}")
    public ResponseEntity<UserProfileDto> updateProfile(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "false") boolean notifyUser,
            @Valid @RequestBody UpdateUserProfileRequest request) {
        UserProfileDto updated = service.update(userId, request, notifyUser);
        return ResponseEntity.ok(updated);
    }
}
```

#### Bonus: Reference Java 17/21 Solutions for Section 6 Coding Prompts
*(The two coding prompts are preserved verbatim in Section 6 above; here are clean, overflow-safe implementations.)*

```java
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class InfosysStreamSolutions {

    // 1. Overflow-safe sum using mapToLong (handles Integer.MAX_VALUE sums cleanly)
    public static long sumOfList(List<Integer> numbers) {
        return numbers.stream()
                .filter(Objects::nonNull)
                .mapToLong(Integer::longValue)
                .sum();
    }

    // 2. First non-repeating number using LinkedHashMap to preserve encounter order
    public static Optional<Integer> firstNonRepeating(List<Integer> numbers) {
        Map<Integer, Long> counts = numbers.stream()
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        LinkedHashMap::new,
                        Collectors.counting()
                ));

        return counts.entrySet().stream()
                .filter(entry -> entry.getValue() == 1L)
                .map(Map.Entry::getKey)
                .findFirst();
    }
}
```

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Infosys Java Interviews

### 1. The Senior Framing Strategy (First 60 Seconds)
At Infosys 3–6 YOE (17–18 LPA+) loops, Round 1 checks core Spring/Java/REST correctness while Round 2 aggressively tests **production scars**—how code ships, scales, fails, and gets debugged. Frame every answer like a Staff Engineer:
- **State Non-Negotiable Invariants First:** Lead with the physical contract—exact monetary precision (`BigDecimal`), acyclic bean dependency graphs, idempotency of retries/consumers, or strict DB constraints (`UNIQUE` / partial index) rather than application-only checks.
- **Anchor With Capacity & Engine Physics:** Quantify bottlenecks with back-of-the-envelope numbers—HikariCP sizing (`(2 * cores) + effective_spindle_count`), Little's Law (`L = lambda * W` showing how a 4s downstream stall multiplies in-flight threads 40x), JDBC batching (`batch_size = 50`), and keyset pagination keeping reads `O(log N + limit)`.
- **Call Out Failure Boundaries Proactively:** Before the interviewer asks *"what if it fails?"*, mention timeouts, self-invocation proxy bypasses, `IDENTITY` PK batch-disabling, duplicate Kafka deliveries, and broker-browsing exhaustion.
- **Close With Day-2 Operational Realism:** Tie fixes to `traceId` correlation in Splunk/Kibana, Grafana RED/USE alerts, `/actuator/health` readiness vs liveness separation, SonarQube/Testcontainers gates, and canary rollbacks.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We got a circular dependency in Spring Boot — why not just add `@Lazy` or enable `allow-circular-references=true` and ship it?"
* **Junior/Mid Answer:** *"Adding `@Lazy` or allowing circular references in `application.properties` fixes the startup error cleanly with minimal code changes."*
* **Principal Rebuttal:**
  > *"`@Lazy` only defers instantiation via a proxy; it masks an architectural cycle instead of breaking it. In production, the underlying initialization order bug or AOP proxy edge case now detonates on the first live request rather than failing fast at boot. The root fix is keeping the bean graph a strict DAG—extract shared logic into a third collaborator or publish a Spring `ApplicationEvent` for reverse side effects—and reserve `@Lazy` strictly as a temporary migration shim tracked by tech-debt tickets."*

#### Trap 2: "Just annotate the helper method with `@Cacheable` inside the same service class to cut DB queries."
* **Junior/Mid Answer:** *"I'll put `@Cacheable` on `fetchUserFromDb(id)` and call `this.fetchUserFromDb(id)` from my public method so Spring caches it automatically."*
* **Principal Rebuttal:**
  > *"That silently bypasses the cache completely. Spring Cache relies on dynamic AOP proxies wrapping the bean; an internal `this.method()` call never crosses the proxy boundary, so every request still hits PostgreSQL. On top of that, Spring Boot's default `ConcurrentMapCacheManager` has zero TTL or max-size eviction, leading to stale cross-pod reads and heap exhaustion. Move cached methods onto a separate collaborator bean, configure Caffeine or Redis with explicit TTL + jitter, and set `sync = true` (or single-flight) to prevent cache stampedes on hot keys."*

#### Trap 3: "To insert 500 records fast, just call `repository.saveAll(list)` — Hibernate will batch them automatically."
* **Junior/Mid Answer:** *"Yes, `saveAll()` wraps everything in one batch call to the database so it's much faster than calling `save()` in a loop."*
* **Principal Rebuttal:**
  > *"By default, `saveAll()` executes 500 individual `INSERT` round trips unless `hibernate.jdbc.batch_size` is configured AND your primary key generator supports pre-allocation. If your entity uses `GenerationType.IDENTITY`, Hibernate silently disables insert batching because it needs the DB-generated PK immediately after each statement. Switch to `GenerationType.SEQUENCE` (with `allocationSize = 50`) or UUIDv7, enable `order_inserts=true`, and for MySQL add `rewriteBatchedStatements=true` to the JDBC URL. Verify with SQL logging/WireShark that batched multi-row statements actually hit the wire."*

#### Trap 4: "Our ops dashboard needs to show thousands of MQ messages — can't the REST endpoint just browse the queue directly?"
* **Junior/Mid Answer:** *"Sure, we can connect a consumer/browser in the controller, read the latest messages with pagination, and return them as JSON."*
* **Principal Rebuttal:**
  > *"Browsing Kafka or RabbitMQ directly from synchronous HTTP requests couples user traffic to broker internals—brokers are optimized for sequential log/queue throughput, not ad-hoc multi-column filtering, status sorting, or random pagination. Under concurrent dashboard refreshes, it steals broker I/O from mission-critical consumers. Use CQRS: a dedicated consumer projects lightweight metadata rows into an indexed relational table (`(status, created_at DESC)`) or OpenSearch, serves `LIMIT 20/50` via keyset pagination, caches aggregate counters, and time-partitions the table for cheap retention."*

#### Trap 5: "Summing customer order totals with `Collectors.summingDouble(Order::amount)` is simpler than `BigDecimal`, right?"
* **Junior/Mid Answer:** *"Yes, `double` is built into Java streams with `summingDouble()` and avoids verbose `BigDecimal` code."*
* **Principal Rebuttal:**
  > *"Never use binary floating-point (`float`/`double`) for currency. IEEE-754 cannot represent base-10 decimals like `0.1` or `0.2` exactly, so summing thousands of orders introduces silent penny drift that breaks financial reconciliation. Use `BigDecimal` with `Collectors.reducing(BigDecimal.ZERO, Order::amount, BigDecimal::add)` (or integer minor units like cents/`long` paired with an explicit currency code), and group by `(customerId, currency)` in multi-currency catalogs."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **Spring Circular Dependency** | *"Put `@Lazy` on one field so the app starts."* | *"Diagnoses `BeanCurrentlyInCreationException` and the 3-level singleton cache; refactors to a DAG via extraction or `ApplicationEvent`."* |
| **Mockito `@Mock` vs `@Spy`** | *"`@Mock` is fake, `@Spy` is real."* | *"Explains ByteBuddy proxying and avoids real-method side effects on spies by using `doReturn(...).when(spy)`."* |
| **REST `400` vs `404` & Errors** | *"`400` is bad request, `404` is not found."* | *"Returns RFC 9457 `ProblemDetail` with `traceId`, forbids blind `4xx` retries (except `429`), and prevents ID enumeration (`404` vs `403`)."* |
| **Spring Boot Caching** | *"Add `@Cacheable` to speed up the method."* | *"Flags AOP self-invocation bypass, replaces unbounded default map with Caffeine/Redis + jittered TTL, and mitigates stampedes (`sync = true`)."* |
| **Bulk Inserts (500+ Rows)** | *"Call `saveAll()` inside a bulk API."* | *"Knows `IDENTITY` disables Hibernate batching; uses `SEQUENCE`/`allocationSize`, `order_inserts`, `rewriteBatchedStatements`, or `202 Accepted` async chunking."* |
| **Slow SQL Investigation** | *"Add an index to the slow column."* | *"Checks HikariCP wait vs query time, runs `EXPLAIN (ANALYZE, BUFFERS)`, applies ESR composite index ordering, and replaces deep `OFFSET` with keyset pagination."* |
| **Multi-Phone DB Design** | *"Store comma-separated numbers or `phone1/phone2` columns."* | *"Normalizes 1:N `user_phone_numbers` with E.164 format, partial unique index for `is_primary`, lazy JPA mapping, and validated DTO arrays."* |
| **MQ Dashboard Scalability** | *"Fetch and paginate messages straight from the broker."* | *"Designs a CQRS read-projection consumer writing indexed metadata rows with keyset pagination, cached KPI rollups, and partitioned retention."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Accenture Java Developer Interview Experience & Questions (Consolidated)](/company/accenture-java-developer-interview-questions)
- [Deloitte Java Developer Interview Experience & Questions (Consolidated)](/company/deloitte-java-developer-interview-questions)
- [Wipro Java Developer Interview Experience & Questions (Consolidated)](/company/wipro-fullstack-java-developer-interview)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
