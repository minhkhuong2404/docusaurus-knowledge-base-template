---
id: spring-boot-top-40-scenarios-2-5-yrs
title: "Top 40 Spring Boot Scenarios Asked in 2-5 Yrs Interviews"
description: "Comprehensive principal-level Q&A summary of 'Top 40 Spring Boot Scenarios Asked in 2-5 Yrs Interviews' from GenZ Career."
tags:
  - spring-boot
  - scenarios
  - backend
  - interview-questions
---

# Top 40 Spring Boot Scenarios Asked in 2–5 Yrs Interviews

This guide synthesizes and elevates every production scenario from GenZ Career's **Top 40 Spring Boot Scenarios Asked in 2-5 Yrs Interviews** (Duration: 26m). Although titled "Top 40", the video walks through **41 distinct real-world Spring Boot scenarios**; each is extracted below with ASR typos corrected, organized by engineering domain, and expanded with JVM/Spring internals, production failure modes, trade-off tables, and modern Java 17/21 LTS code examples.

| Section | Domain | Questions | Key Concepts Covered |
| :--- | :--- | :--- | :--- |
| **1** | IoC Container, Bean Wiring, Profiles & Startup | Q1–Q8 | Component scanning, `PropertySource` precedence, circular deps, startup profiling, `@Primary`/`@Qualifier`, `@Value` lifecycle |
| **2** | Transactions, Proxies & Async Execution | Q9–Q13 | CGLIB/JDK proxy self-invocation, rollback rules, DB connection pinning, `@TransactionalEventListener`, `@Async` executors |
| **3** | Spring Data JPA, Hibernate & Database Performance | Q14–Q22 | N+1, optimistic/pessimistic locking, 50M-row query tuning, JDBC batching, projections, soft deletes, auditing, HikariCP & OSIV |
| **4** | REST API Design, Scalability & Reliability | Q23–Q27 | Idempotency keys, keyset vs. offset pagination, API versioning, streaming/pre-signed uploads, async `202 Accepted` jobs |
| **5** | Caching, Observability & Production Debugging | Q28–Q32 | End-to-end latency breakdown, 200ms-to-8s triage, cache invalidation, `@Cacheable` misses, runtime Actuator log levels |
| **6** | Security, Access Control & Rate Limiting | Q33–Q37 | JWT revocation, IDOR/BOLA prevention, distributed rate limiting, refresh token rotation, RBAC & `@PreAuthorize` |
| **7** | Design Patterns, Distributed Scheduling & Testing | Q38–Q41 | Strategy pattern via `Map<String, PaymentService>`, ShedLock/distributed crons, `@WebMvcTest` slices, Testcontainers |

---

## 1. IoC Container, Bean Wiring, Profiles & Startup

### Q1: You added a new `@Service` class, but startup fails with `NoSuchBeanDefinitionException` ("no qualifying bean found"). What are the root causes?

Spring's `BeanFactory` registers bean definitions during the `refresh()` phase via `ConfigurationClassPostProcessor` and `ClassPathBeanDefinitionScanner`. If injection fails at startup, the bean definition was either never registered, registered under a different type/name, or filtered out before instantiation.

**Root-Cause Checklist (Ordered by Frequency):**
1. **Missing or wrong stereotype annotation**: Missing `@Service` / `@Component`, or using an annotation that is not meta-annotated with `@Component`.
2. **Outside component-scan base package**: `@SpringBootApplication` implicitly configures `@ComponentScan` starting from the package of the main class downward. A class in a sibling package (e.g., `com.acme.billing` when main lives in `com.acme.orders`) is never scanned.
3. **Conditional/profile filtering**: `@Profile`, `@ConditionalOnProperty`, `@ConditionalOnMissingBean`, or `@ConditionalOnClass` evaluated to `false`.
4. **Module or visibility issues**: Missing dependency in a multi-module build, non-public inner class without `static`, or an interface injected when only a concrete class without the expected interface exists.
5. **AOP proxy mismatch**: When JDK dynamic proxies wrap a bean implementing an interface, injecting the **concrete implementation class** fails because the proxy implements the interface, not the subclass (`BeanNotOfRequiredTypeException` / `NoSuchBeanDefinitionException`).

```java
package com.acme.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Explicit scanBasePackages only when modules live outside com.acme.app
@SpringBootApplication(scanBasePackages = {"com.acme.app", "com.acme.shared"})
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
```

**Production Debugging Tip:** Start with `--debug` to print the `ConditionEvaluationReport`, or inspect `/actuator/beans` and `/actuator/conditions` in non-prod to see why a bean definition was excluded.

---

### Q2: Your app works locally, but picks up the wrong database configuration in production. How do you find which properties are actually loaded?

Spring Boot resolves configuration through an ordered `MutablePropertySources` stack inside `ConfigurableEnvironment`. The **first matching property source wins**—so an OS environment variable, Kubernetes ConfigMap, or command-line flag silently overrides `application-prod.yml`.

**Precedence (Highest to Lowest, Simplified):**
1. Command-line arguments (`--spring.datasource.url=...`)
2. `SPRING_APPLICATION_JSON` environment/system property
3. JVM system properties (`-Dspring.datasource.url=...`)
4. OS environment variables (`SPRING_DATASOURCE_URL` — Spring relaxed binding converts `_` to `.`)
5. Profile-specific external files (`config/application-prod.yml`)
6. Profile-specific packaged files (`classpath:/application-prod.yml`)
7. Base `application.yml`

**Step-by-Step Investigation:**
1. Verify active profiles via startup log line (`The following 1 profile is active: "prod"`) or `SPRING_PROFILES_ACTIVE`.
2. Hit Actuator's `/actuator/env/spring.datasource.url` (never expose raw secrets—Spring Boot 3+ masks values by default unless `management.endpoint.env.show-values=always`, which should remain restricted in prod) to see the exact **`origin` / `propertySources`** entry supplying the winning value.
3. Check `/actuator/configprops` to inspect the bound `DataSourceProperties` record/object after relaxed binding.
4. Inspect container manifests (`env`, `envFrom`, mounted ConfigMaps/Secrets) for stale overrides left behind during earlier incidents.

```yaml
# application.yml — safe baseline with fail-fast placeholder (no silent localhost fallback)
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
```

**Production Gotcha:** Avoid giving production datasource URLs a default like `${DB_URL:jdbc:postgresql://localhost:5432/app}`. Failing fast at startup is vastly safer than connecting to the wrong database or a local sidecar.

---

### Q3: Two beans depend on each other, and startup fails with a circular dependency error. How do you resolve it?

Spring resolves singleton cycles using `DefaultSingletonBeanRegistry`'s three-level cache (`singletonObjects`, `earlySingletonObjects`, `singletonFactories`). With constructor injection, Bean A cannot be instantiated before Bean B exists, and Bean B cannot be instantiated before Bean A exists—so no early reference can ever be exposed. Since **Spring Boot 2.6**, `spring.main.allow-circular-references` defaults to `false` even for field/setter injection, turning hidden coupling into a fail-fast startup error.

| Approach | Mechanism | Verdict |
| :--- | :--- | :--- |
| **Extract shared collaborator** | Move shared logic into a third bean `C` injected by both `A` and `B` | **Preferred** — fixes the dependency graph |
| **Domain events (`ApplicationEventPublisher`)** | `A` publishes an event; `B` subscribes via `@EventListener` / `@TransactionalEventListener` | **Great for side effects** — decouples lifecycle |
| **Caller orchestration** | Introduce facade `Orchestrator` calling `A` then `B` | **Preferred** for workflows |
| **`@Lazy` on one constructor parameter** | Injects a CGLIB/JDK proxy stub resolved on first invocation | **Tactical workaround only** — hides design smell, adds proxy indirection |
| **`allow-circular-references=true`** | Re-enables legacy three-level cache resolution | **Anti-pattern** — can break AOP proxying and `BeanPostProcessor` ordering |

```java
// Preferred: break the cycle via ApplicationEventPublisher
public record OrderPlacedEvent(Long orderId, Long customerId) {}

@Service
public class OrderService {
    private final ApplicationEventPublisher events;

    public OrderService(ApplicationEventPublisher events) {
        this.events = events;
    }

    public void placeOrder(Long orderId, Long customerId) {
        // Persist order first, then publish event instead of calling NotificationService directly
        events.publishEvent(new OrderPlacedEvent(orderId, customerId));
    }
}
```

**Principal Nuance:** When `@Lazy` is used on a circular dependency involving `@Async` or `@Transactional`, the early proxy reference can occasionally trigger `BeanCurrentlyInCreationException` if the underlying `BeanPostProcessor` wraps the bean differently on final initialization. Always prefer breaking the cycle structurally.

---

### Q4: Your Spring Boot application startup time has grown to 2 minutes. How do you diagnose and reduce it?

Startup latency breaks down into JVM classloading/JIT warmup, classpath scanning, `BeanFactory` instantiation (`@PostConstruct`, `InitializingBean`), Hibernate `SessionFactory` metamodel + schema validation, and eager network connections.

**Step 1 — Measure, Don't Guess:**
Enable `BufferingApplicationStartup` to record timed startup steps exposed via `/actuator/startup`:

```java
@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Application.class);
        app.setApplicationStartup(new BufferingApplicationStartup(2048));
        app.run(args);
    }
}
```

Also inspect:
- `GET /actuator/startup` (sorted by `duration` descending) to pinpoint the slowest beans.
- `-XX:+PrintCompilation` or Flight Recorder (JFR) startup profile if classloading/reflection dominates.
- Hibernate `hibernate.session_factory` initialization time (often 20–40s on hundreds of entities).

**Step 2 — Targeted Fixes:**
1. **Eliminate blocking I/O in `@PostConstruct`**: Move remote cache warmups, metadata fetches, or external API pings to `@EventListener(ApplicationReadyEvent.class)` or an async executor (with readiness probes properly configured so traffic waits only for required dependencies).
2. **Disable unnecessary Hibernate work**: Set `spring.jpa.hibernate.ddl-auto=none` (use Flyway/Liquibase) and ensure `hibernate.temp.use_jdbc_metadata_defaults=false` when dialect is explicitly set.
3. **Use `spring-context-indexer`**: Generates `META-INF/spring.components` at compile time, avoiding full classpath bytecode scanning at startup.
4. **Exclude unused auto-configurations**: Narrow auto-config imports when starters pull in unneeded modules.
5. **Lazy initialization (with caution)**: `spring.main.lazy-initialization=true` cuts startup dramatically, **but shifts latency and wiring errors to the first HTTP request**—rarely ideal for latency-sensitive production pods without warmup requests.
6. **Spring Boot 3.3+ CDS / AOT**: Class Data Sharing (AppCDS) and Spring AOT processing routinely cut JVM startup by 30–50% on Kubernetes.

---

### Q5: Your app must behave differently in `dev`, `qa`, and `prod` without changing code. How do you set this up?

Use **Spring Profiles** for structural environment differences and **externalized configuration + secret managers** for credentials and endpoints. Build **one immutable container artifact** promoted across environments (Twelve-Factor parity).

```yaml
# application.yml (common defaults)
spring:
  application:
    name: order-service
  jpa:
    open-in-view: false

---
# application-dev.yml
spring:
  config:
    activate:
      on-profile: dev
logging:
  level:
    com.acme.orders: DEBUG

---
# application-prod.yml
spring:
  config:
    activate:
      on-profile: prod
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 20
```

For environment-specific beans, bind implementations with `@Profile` or `@ConditionalOnProperty`:

```java
@Service
@Profile("prod")
public class SesEmailSender implements EmailSender { /* AWS SES */ }

@Service
@Profile("!prod")
public class LoggingEmailSender implements EmailSender { /* logs locally */ }
```

**Security Rule:** Never commit secrets into `application-prod.yml`. Inject secrets at runtime via Kubernetes Secrets, HashiCorp Vault, AWS Secrets Manager, or GCP Secret Manager. In Spring Boot 3+, use `spring.config.import=optional:aws-secretsmanager:...` or env vars injected by the orchestrator.

---

### Q6: You have a `NotificationService` interface and added a second implementation. Now the app fails to start. How do you fix it without deleting either implementation?

Spring throws `NoUniqueBeanDefinitionException` because type-based autowiring found two matching bean definitions and has no tie-breaker.

| Strategy | Code | Best For |
| :--- | :--- | :--- |
| **`@Primary`** | Place `@Primary` on the default implementation | One dominant implementation, rare overrides |
| **`@Qualifier`** | `@Qualifier("smsNotificationService") NotificationService sms` | Explicit, unambiguous call-site selection |
| **Inject all implementations** | `List<NotificationService>` or `Map<String, NotificationService>` | Fan-out notifications or runtime strategy lookup |
| **Meta-qualifier annotation** | Custom `@SmsNotifier` annotated with `@Qualifier("sms")` | Type-safe large codebases (avoids magic strings) |

```java
@Service("email")
@Primary
public class EmailNotificationService implements NotificationService {
    @Override
    public void send(String recipient, String message) { /* SMTP / SES */ }
}

@Service("sms")
public class SmsNotificationService implements NotificationService {
    @Override
    public void send(String recipient, String message) { /* Twilio / SNS */ }
}

@Service
public class AlertDispatcher {
    private final NotificationService defaultSender;
    private final NotificationService smsSender;
    private final List<NotificationService> allSenders;

    public AlertDispatcher(
            NotificationService defaultSender,
            @Qualifier("sms") NotificationService smsSender,
            List<NotificationService> allSenders) {
        this.defaultSender = defaultSender;
        this.smsSender = smsSender;
        this.allSenders = allSenders;
    }
}
```

**Gotcha:** Avoid relying on field/parameter name matching as an implicit qualifier—if someone refactors a parameter name during a rename, startup breaks or silently wires a different bean. Prefer explicit `@Qualifier` or typed meta-annotations.

---

### Q7: You created an object using `new`, and its `@Autowired` dependency is `null`. Why?

Spring performs Dependency Injection **only on beans instantiated and tracked by the `ApplicationContext`** (via `AutowiredAnnotationBeanPostProcessor`). Calling `new OrderProcessor()` allocates an object directly on the JVM heap through `invokespecial <init>`, completely bypassing Spring's `BeanFactory`, lifecycle callbacks, AOP proxies, and field injection.

**Fixes:**
1. **Manage the class as a Spring bean** (`@Component` / `@Service`) and inject it where needed.
2. **If the object is a short-lived domain entity/command** (not a singleton bean), pass collaborators explicitly through its constructor from a Spring-managed factory or service rather than using `@Autowired` inside the domain object.
3. **Prefer constructor injection** over field injection: it enables `final` immutable fields, makes unit testing trivial without reflection, and guarantees fail-fast behavior if a required collaborator is missing (impossible to construct a half-initialized object with `null` dependencies).

```java
@Service
public class InvoiceService {
    private final TaxCalculator taxCalculator;

    // Constructor injection: fail-fast, immutable, testable without Spring
    public InvoiceService(TaxCalculator taxCalculator) {
        this.taxCalculator = Objects.requireNonNull(taxCalculator);
    }
}
```

*(Side note: `@Configurable` with AspectJ Load-Time Weaving exists for legacy domain-object injection, but it adds build/agent complexity and is almost never justified in modern Spring Boot services.)*

---

### Q8: A `@Value` field is `null` in one class while working fine everywhere else. What causes this?

Spring resolves `@Value` placeholders inside `AutowiredAnnotationBeanPostProcessor.postProcessProperties()` **after** the constructor has returned and **only** on non-static instance fields of Spring-managed beans.

**All Four Classic Causes:**
1. **Field is `static`**: Spring deliberately ignores `static` fields during injection to prevent classloader-wide mutable state bugs.
2. **Object instantiated via `new`**: Bypasses the `ApplicationContext` entirely (same root cause as Q7).
3. **Read inside the constructor**: During constructor execution, field injection has not happened yet—the field is still its JVM default (`null` for references, `0` for primitives).
4. **Missing/misspelled property or wrong class type**: Unresolved placeholder with fallback, or `@Value` placed on a bean registered before `PropertySourcesPlaceholderConfigurer` finishes (rare custom `BeanFactoryPostProcessor` case).

```java
@Component
public class PaymentGatewayConfig {
    private final String endpoint;
    private final Duration timeout;

    // Constructor injection: non-null and usable immediately inside the constructor
    public PaymentGatewayConfig(
            @Value("${payments.gateway.url}") String endpoint,
            @Value("${payments.gateway.timeout:2s}") Duration timeout) {
        this.endpoint = endpoint;
        this.timeout = timeout;
    }
}
```

**Principal Upgrade:** For grouped properties (3+ keys), replace scattered `@Value` annotations with a validated `@ConfigurationProperties` Java `record`:

```java
@ConfigurationProperties(prefix = "payments.gateway")
@Validated
public record PaymentGatewayProperties(
        @NotBlank String url,
        @NotNull Duration timeout,
        @Min(1) @Max(5) int maxRetries) {}
```

This provides strong typing, IDE metadata, JSR-380 startup validation, and immutability.

---

## 2. Transactions, Proxies & Async Execution

### Q9: A method annotated with `@Transactional(propagation = Propagation.REQUIRES_NEW)` is called from another method in the same class, yet no new transaction is created. Why?

Spring AOP implements `@Transactional` using dynamic proxies—**CGLIB subclasses** by default in Spring Boot (`spring.aop.proxy-target-class=true`), or **JDK dynamic proxies** when configured for interfaces.

```text
External Caller ──▶ [CGLIB Proxy: TransactionInterceptor] ──▶ target.outer()
                                                                    │
                                            this.inner()  ◀─────────┘  (BYPASSES proxy!)
```

When `outer()` calls `this.inner()`, the JVM emits `invokevirtual` directly on the raw target instance (`this`), never passing through the proxy's `TransactionInterceptor`. As a result, `REQUIRES_NEW` (as well as `@Async`, `@Cacheable`, and `@PreAuthorize`) is completely ignored.

**Fixes (Best to Worst):**
1. **Extract `inner()` into a separate Spring bean** (preferred—clean separation of concerns and transaction boundaries).
2. **Use `TransactionTemplate`** programmatically inside the same bean when extraction is awkward—it interacts directly with `PlatformTransactionManager` with zero proxy ambiguity and lets you scope the exact lines inside the transaction.
3. **Self-injection via `@Lazy` or `ObjectProvider<Self>`**—works, but clutters the class and is generally discouraged.
4. **AspectJ compile-time/load-time weaving (`AdviceMode.ASPECTJ`)**—rewrites bytecode directly so even `this.inner()` is advised, but complicates build tooling.

```java
@Service
public class AuditWriter {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAttempt(String orderRef, String status) {
        // Suspends caller's DB connection and acquires a SECOND connection from HikariCP!
    }
}
```

**Production Deadlock Warning:** `REQUIRES_NEW` suspends the outer transaction while **keeping its JDBC connection checked out**, then borrows a **second** connection from the same HikariCP pool. Under high concurrency with pool size `N`, if `N` threads each hold one connection inside `outer()` and simultaneously block waiting for a second connection in `REQUIRES_NEW`, **the pool deadlocks permanently** until `connectionTimeout` expires.

---

### Q10: An exception is thrown inside a `@Transactional` method, but when you inspect the database, the data is still committed. Why didn't it roll back?

By default, Spring's `RuleBasedTransactionAttribute` follows EJB conventions: it rolls back **only** on unchecked exceptions (`RuntimeException` and `Error`) and **commits** on checked exceptions (e.g., `IOException`, `SQLException`, custom checked business exceptions).

**Other Common Causes of Silent Commits:**
1. **Swallowed exception**: A `try/catch` block catches the exception without rethrowing or calling `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`.
2. **Proxy bypass (self-invocation)**: The method ran without a transaction proxy at all, so auto-commit (`true`) persisted each statement immediately.
3. **Non-public method / `final` method**: With CGLIB, `final` methods cannot be overridden in the generated subclass proxy, so Spring cannot wrap them.
4. **Non-transactional engine or mismatched `TransactionManager`**: e.g., MySQL MyISAM table, or multiple datasources where `@Transactional` bound the wrong `PlatformTransactionManager`.

```java
@Service
public class DocumentService {

    @Transactional(rollbackFor = Exception.class)
    public void saveAndArchive(Document doc) throws IOException {
        documentRepo.save(doc);
        archiveClient.upload(doc); // Checked IOException now triggers rollback
    }
}
```

**Principal Trade-off:** Be cautious combining `@Transactional(rollbackFor = Exception.class)` with external I/O like `archiveClient.upload(doc)`. Rolling back the DB does **not** un-upload a file from S3—use the Transactional Outbox pattern or compensating actions for dual writes (see Q11 and Q12).

---

### Q11: A `@Transactional` method calls an external HTTP API that takes 10 seconds to respond. Under load, the database connection pool runs dry. What is happening?

When a thread enters a `@Transactional` method, `DataSourceTransactionManager` / `JpaTransactionManager` binds a physical JDBC `Connection` to the thread's `TransactionSynchronizationManager` `ThreadLocal` and holds it until the method returns.

Applying **Little's Law** (`L = λ × W`):
- Suppose HikariCP has `maximum-pool-size = 20`.
- Each request holds a DB connection for `W = 10s` (waiting on TCP/socket I/O to the external API).
- Maximum throughput collapses to `λ = L / W = 20 / 10 = 2 requests/sec`!
- At just 3 req/s, the pool hits 100% saturation, queues pile up, and every unrelated endpoint sharing the datasource starts failing with `SQLTransientConnectionException`.
- Worse: on PostgreSQL/MySQL, long `idle in transaction` sessions block `VACUUM`, hold MVCC snapshots open (causing table bloat), and retain row locks acquired before the HTTP call.

**The Fix:** Split the network call completely outside the transaction boundary, enforce strict HTTP timeouts, and use `TransactionTemplate` (or a separate `@Transactional` bean) strictly for the fast DB write:

```java
@Service
public class CheckoutService {
    private final PaymentClient paymentClient;
    private final OrderRepository orderRepo;
    private final TransactionTemplate txTemplate;

    public CheckoutService(
            PaymentClient paymentClient,
            OrderRepository orderRepo,
            PlatformTransactionManager txManager) {
        this.paymentClient = paymentClient;
        this.orderRepo = orderRepo;
        this.txTemplate = new TransactionTemplate(txManager);
    }

    public OrderReceipt checkout(CheckoutCommand cmd) {
        // 1. External I/O happens with ZERO DB connection held (strict 2s timeout + idempotency key)
        PaymentResult payment = paymentClient.charge(cmd.idempotencyKey(), cmd.amount());

        // 2. Short, pure-DB transaction (~5–20ms)
        return txTemplate.execute(status -> {
            Order order = Order.confirmed(cmd, payment.providerRef());
            return OrderReceipt.from(orderRepo.save(order));
        });
    }
}
```

**Distributed Consistency Note:** If step 1 succeeds and step 2 crashes before committing, the customer was charged without an order row. Real payment systems solve this with a 2-phase state machine (`PENDING_PAYMENT` row committed first → external charge with idempotency key → second short transaction marking `CONFIRMED` + reconciliation job/outbox).

---

### Q12: An email must be sent after an order is saved, but only if the database transaction actually commits. How do you guarantee that?

If you call `emailClient.send()` directly inside `@Transactional`, a subsequent exception or constraint violation at commit time rolls back the order while the email has **already left the building**.

Spring's `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` hooks into `TransactionSynchronization.afterCommit()` on the current thread's transaction, firing the listener **only** after the database confirms commit.

```java
public record OrderConfirmedEvent(Long orderId, String customerEmail) {}

@Service
public class OrderService {
    private final OrderRepository orderRepo;
    private final ApplicationEventPublisher events;

    @Transactional
    public Order confirm(Order order) {
        Order saved = orderRepo.save(order);
        events.publishEvent(new OrderConfirmedEvent(saved.getId(), saved.getCustomerEmail()));
        return saved;
    }
}

@Component
public class OrderNotificationListener {
    private final EmailClient emailClient;

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderConfirmed(OrderConfirmedEvent event) {
        emailClient.sendConfirmation(event.customerEmail(), event.orderId());
    }
}
```

**Three Subtle Production Gotchas:**
1. **DB updates inside `AFTER_COMMIT` won't commit** with the original transaction (it's already closed). If the listener must write back to the DB, annotate it with `@Transactional(propagation = Propagation.REQUIRES_NEW)`.
2. **Durability gap (crash window)**: `@TransactionalEventListener` lives in JVM memory. If the pod dies (OOM/SIGKILL) in the millisecond between DB commit and SMTP send, the email is lost forever. For **guaranteed delivery**, persist an event row in an **`outbox_events` table in the same DB transaction** (Transactional Outbox pattern) and relay it via a poller or Debezium CDC to Kafka/SQS.
3. **Never let `@Async` silently drop work**: Configure a bounded `ThreadPoolTaskExecutor` and monitor rejections.

---

### Q13: You added `@Async` to a method, but logs show it still runs on the caller's thread. Why?

`@Async` is executed by `AsyncExecutionInterceptor` through Spring's AOP proxy—so it suffers from the same proxy invariants as `@Transactional`, plus missing executor activation.

**Checklist:**
1. **Missing `@EnableAsync`** on a `@Configuration` or `@SpringBootApplication` class.
2. **Self-invocation (`this.asyncMethod()`)** inside the same bean—bypasses the proxy (see Q9).
3. **Non-public or `final` method**—invisible to CGLIB/JDK proxy interception.
4. **Class is not a Spring bean** (created with `new`).
5. **Wrong return type or blocking `.get()` immediately**—calling `result.get()` on the very next line still executes asynchronously on the worker thread, but stalls the caller thread so you lose concurrency.

```java
@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean("notificationExecutor")
    public Executor notificationExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(8);
        executor.setMaxPoolSize(16);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("notify-");
        // CallerRunsPolicy provides backpressure without silently discarding tasks
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.initialize();
        return executor;
    }
}
```

**Default Executor Trap:** Without defining a custom `Executor` bean, Spring's `SimpleAsyncTaskExecutor` **does not pool threads**—it spawns a brand-new OS thread on every single call and can trigger `OutOfMemoryError: unable to create native thread` under traffic spikes. Always declare a bounded `ThreadPoolTaskExecutor` (or a Virtual Thread executor on Java 21+ with explicit concurrency semaphores if downstream resources are bounded). Also note that `SecurityContext` and MDC logging context do **not** propagate across threads unless you attach a `TaskDecorator`.

---

## 3. Spring Data JPA, Hibernate & Database Performance

### Q14: Fetching 100 orders triggers 101 SQL queries. How do you identify and fix the N+1 problem?

This is the classic **N+1 query problem**: 1 query loads `N = 100` `Order` rows, and then iterating `order.getItems()` (with `FetchType.LAZY`, the default for `@OneToMany`/`@ManyToMany`) triggers 100 additional `SELECT * FROM order_items WHERE order_id = ?` round-trips. Even at 1ms per query, that adds 100ms of serial network latency and 100x parser overhead.

**How to Identify:**
- Enable SQL stats in dev/staging: `spring.jpa.properties.hibernate.generate_statistics=true` (or tools like `datasource-proxy` / `p6spy` with a test assertion capping SQL query count per endpoint).
- Never rely only on `spring.jpa.show-sql=true` in prod—use structured tracing (OpenTelemetry JDBC spans) to measure statement counts per HTTP trace.

| Fix Strategy | How It Works | Caveat / Best For |
| :--- | :--- | :--- |
| **`JOIN FETCH` (JPQL)** | Single SQL `LEFT JOIN` hydrating parent + child graph | Breaks `Pageable` (`HHH90003004`: in-memory pagination!) on collection joins |
| **`@EntityGraph`** | Declarative `LEFT JOIN` fetch plan on repository method | Clean reuse; same pagination caveat for `@OneToMany` |
| **`@BatchSize(size = 50)` / `default_batch_fetch_size`** | Replaces N queries with `ceil(N / 50)` queries using `WHERE order_id IN (?, ?, ...)` | **Best choice for paginated collection fetching** |
| **Two-query ID fetch** | Query 1 fetches page of `order_id`s; Query 2 runs `JOIN FETCH` with `WHERE o.id IN :ids` | Exact pagination + single-pass hydration |
| **DTO Projection** | Native/JPQL query returning flat DTO rows | Fastest for read-only APIs |

```java
public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"items", "customer"})
    @Query("SELECT o FROM Order o WHERE o.status = :status")
    List<Order> findWithItemsByStatus(@Param("status") OrderStatus status);

    // Pagination-safe Step 1 + Step 2:
    @Query("SELECT o.id FROM Order o WHERE o.status = :status ORDER BY o.createdAt DESC")
    Page<Long> findIdsByStatus(@Param("status") OrderStatus status, Pageable pageable);

    @Query("SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id IN :ids")
    List<Order> findAllWithItemsByIds(@Param("ids") List<Long> ids);
}
```

**Warning:** Never "fix" N+1 by changing associations to `FetchType.EAGER`—that silently turns every unrelated lookup into massive joins and Cartesian products (`MultipleBagFetchException` if two `List` bags are joined simultaneously).

---

### Q15: Only 1 item remains in stock, and two users click "Buy" simultaneously. Both orders succeed. How do you prevent overselling?

Both transactions read `stock = 1` under the database's default `READ COMMITTED` isolation level before either writes `stock = 0`—a textbook **lost update / write skew race condition**.

| Approach | SQL / Mechanism | Best For | Trade-off |
| :--- | :--- | :--- | :--- |
| **Atomic Conditional Update** | `UPDATE inventory SET qty = qty - :n WHERE sku = :sku AND qty >= :n` | Flash sales, high contention inventory | **Fastest & simplest** — single round-trip row lock, zero retries |
| **Optimistic Locking (`@Version`)** | `UPDATE ... SET qty = ?, version = version + 1 WHERE id = ? AND version = ?` | Low/medium contention edits (profiles, carts) | Second writer gets `OptimisticLockException`; must retry |
| **Pessimistic Locking (`PESSIMISTIC_WRITE`)** | `SELECT ... FOR UPDATE` acquires exclusive row lock | Multi-row invariants requiring read-compute-write | Holds row lock for TX duration; deadlock risk if lock order varies |

```java
public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    // Preferred for flash-sale stock decrement: atomic, zero lost updates
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
        UPDATE Inventory i
           SET i.availableQty = i.availableQty - :qty
         WHERE i.sku = :sku AND i.availableQty >= :qty
        """)
    int decrementIfAvailable(@Param("sku") String sku, @Param("qty") int qty);
}

// In service (inside @Transactional):
int updated = inventoryRepo.decrementIfAvailable(cmd.sku(), cmd.qty());
if (updated == 0) {
    throw new OutOfStockException(cmd.sku());
}
```

**Distributed Lock Trap:** Candidates often jump to Redis `SET NX` locks for stock decrements. A single Redis lock adds network latency and split-brain failure modes when the database row itself already offers ACID mutual exclusion. Keep inventory consistency in the DB (with atomic conditional updates), and use `ORDER BY id` when locking multiple SKUs to prevent deadlocks.

---

### Q16: A report query runs fine in QA, but is painfully slow in production on a 50-million-row table. What is your systematic fix?

Lower environments fit entirely in the database buffer pool (RAM) and execute sequential scans in milliseconds. At 50M rows, working sets spill to disk I/O, B+Tree depth increases, and wrong cardinality estimates cause catastrophic Nested Loop or full-table scans.

**Step-by-Step Playbook:**
1. **Capture the real execution plan**: Run `EXPLAIN (ANALYZE, BUFFERS)` (PostgreSQL) or `EXPLAIN ANALYZE` (MySQL 8+) in prod-like conditions. Look for:
   - `Seq Scan` / `type = ALL` instead of Index Scan / Index Only Scan
   - High `Buffers: read` (physical disk reads) vs. `hit` (RAM)
   - Row estimate mismatch (`rows=100` estimated vs. `rows=4,200,000` actual) → run `ANALYZE table_name`
   - Disk spills in `Sort` or `HashAggregate` (`temp read/written`)
2. **Design composite indexes with the ESR rule** (Equality → Sort → Range):
   - Index columns used in `=` predicates first, then `ORDER BY`, then range (`BETWEEN`, `>`).
   - Add a **covering index** (`INCLUDE (...)` in Postgres) to satisfy queries via Index-Only Scan without heap lookups.
   - Avoid wrapping indexed columns in functions (`WHERE DATE(created_at) = ...` disables B+Tree usage—rewrite as `created_at >= :start AND created_at < :end`).
3. **Eliminate over-fetching**: Select only needed columns (DTO projections) and apply keyset pagination.
4. **Architectural offload for heavy analytics**:
   - Route report queries to a **Read Replica** (protecting OLTP primary CPU and buffer pool).
   - Introduce **pre-aggregated summary tables / materialized views** refreshed incrementally.
   - **Range-partition** the table by `created_at` (monthly/quarterly) so partition pruning skips 95% of data.
   - For multi-dimensional BI at hundreds of millions of rows, offload to a columnar OLAP store (ClickHouse, BigQuery, Redshift) via CDC.

---

### Q17: Saving 100,000 (1 lakh) records via `saveAll()` takes forever. How do you speed it up?

By default, Hibernate sends 100,000 individual `INSERT` statements over the wire (100,000 network round-trips), retains all 100,000 managed entities in the L1 Persistence Context (`Session`) causing quadratic dirty-checking pauses and OOM risk, and **silently disables JDBC batching** if entities use `GenerationType.IDENTITY`.

**Why `IDENTITY` Breaks Batching:** Hibernate needs the generated primary key immediately to register the entity in the Persistence Context (`EntityKey`), so it cannot defer `INSERT` execution into a JDBC batch with `IDENTITY` auto-increment columns.

**The Complete High-Throughput Batching Recipe:**
1. Switch primary key generation to `GenerationType.SEQUENCE` with `allocationSize = 50` (Hibernate fetches 50 IDs in one DB round-trip using a pooled optimizer).
2. Enable JDBC batching and statement ordering:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://db:5432/app?reWriteBatchedInserts=true  # PG driver rewrite! (MySQL: rewriteBatchedStatements=true)
  jpa:
    properties:
      hibernate:
        jdbc:
          batch_size: 50
        order_inserts: true
        order_updates: true
        batch_versioned_data: true
```

3. Chunk writes and explicitly `flush()` + `clear()` the `EntityManager` to keep heap usage `O(chunk_size)`:

```java
@Service
public class BulkOrderImporter {
    private static final int CHUNK_SIZE = 1_000;
    private final OrderRepository orderRepo;
    private final EntityManager entityManager;

    @Transactional
    public void importAll(List<Order> orders) {
        for (int i = 0; i < orders.size(); i += CHUNK_SIZE) {
            List<Order> chunk = orders.subList(i, Math.min(i + CHUNK_SIZE, orders.size()));
            orderRepo.saveAll(chunk);
            entityManager.flush();
            entityManager.clear(); // Prevents L1 cache OOM & quadratic dirty checking
        }
    }
}
```

**Throughput Ceiling:** For ultra-fast ingestion (100k+ rows in under 1 second), bypass JPA completely and use `JdbcTemplate.batchUpdate()` or PostgreSQL `COPY FROM STDIN` (`CopyManager`). Note also that `reWriteBatchedInserts=true` (Postgres) / `rewriteBatchedStatements=true` (MySQL) is essential—without it, JDBC drivers may still transmit statements individually over the wire.

---

### Q18: A table has 30 columns, but your API needs only 3. How do you fetch just those 3 columns?

Loading full `@Entity` graphs wastes network bandwidth, database page I/O (especially if wide `TEXT`/`JSONB` columns sit in the table), JVM heap, and Hibernate dirty-checking snapshot memory. Use **Spring Data JPA Projections**.

| Projection Type | Generated SQL | Mutable/Managed? | Best For |
| :--- | :--- | :--- | :--- |
| **Closed Interface Projection** | Selects **only** the 3 columns | No (JDK proxy) | Simple read-only views |
| **Record / Class DTO Projection** | `SELECT new ...Record(c1, c2, c3)` | No (plain value object) | **Preferred** — zero proxy overhead, works seamlessly in JSON |
| **Open Interface Projection (`@Value` SpEL)** | Selects **ALL 30 columns!** | No | Avoid for performance-sensitive paths |

```java
// Preferred: Java 17/21 Record DTO projection
public record OrderSummary(Long id, String status, BigDecimal totalAmount) {}

public interface OrderRepository extends JpaRepository<Order, Long> {
    // Closed interface projection (also selects only 3 columns)
    interface OrderSummaryView {
        Long getId();
        String getStatus();
        BigDecimal getTotalAmount();
    }

    @Query("SELECT new com.acme.orders.OrderSummary(o.id, o.status, o.totalAmount) FROM Order o WHERE o.customerId = :customerId")
    List<OrderSummary> findSummariesByCustomerId(@Param("customerId") Long customerId);

    // Dynamic projection for reuse across endpoints
    <T> List<T> findByCustomerId(Long customerId, Class<T> type);
}
```

**Gotcha:** Verify the generated SQL in tests—an open projection using `@Value("#{target.firstName + ' ' + target.lastName}")` defeats column pruning entirely because Hibernate must hydrate the entire entity to populate `target`.

---

### Q19: Business requires that records are never deleted from the database, only hidden from users. How do you implement soft deletes?

Add a `deleted_at` timestamp (preferred over a bare `boolean deleted` because it captures *when* the record was deleted and supports unique constraint design cleanly).

```java
@Entity
@Table(name = "users")
@SQLDelete(sql = "UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND version = ?")
@SQLRestriction("deleted_at IS NULL") // Hibernate 6.3+ (replaces deprecated @Where)
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Version
    private long version;
}
```

**Three Production Traps with Soft Deletes:**
1. **Unique constraints break on re-creation**: If a user deletes their account (`email = 'a@b.com'`) and later re-registers, a naive `UNIQUE(email)` fails. Fix with a **partial unique index** (PostgreSQL: `CREATE UNIQUE INDEX uq_users_email_active ON users(email) WHERE deleted_at IS NULL;`).
2. **Global `@SQLRestriction` hides rows from admin/audit queries**: Admin reports and GDPR hard-purge jobs need deleted rows visible. Use native queries or explicit Hibernate `@Filter` (enabled per session) instead of an unconditional `@SQLRestriction`.
3. **Query bloat & index design**: Every active query filters `deleted_at IS NULL`. Use partial indexes (`WHERE deleted_at IS NULL`) rather than a low-cardinality standalone index on a boolean column (which query planners routinely ignore). Also note **GDPR "Right to be Forgotten"** may legally require crypto-shredding or true PII anonymization, not just hiding rows.

---

### Q20: Every table must automatically populate `createdBy`, `createdAt`, and `updatedAt`. How do you set up JPA Auditing?

Spring Data JPA provides `AuditingEntityListener`, which hooks into `@PrePersist` and `@PreUpdate` lifecycle callbacks automatically.

```java
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class JpaAuditingConfig {

    @Bean
    public AuditorAware<String> auditorProvider() {
        return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())
                .filter(Authentication::isAuthenticated)
                .filter(auth -> !(auth instanceof AnonymousAuthenticationToken))
                .map(Authentication::getName)
                .or(() -> Optional.of("system"));
    }
}

@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class AuditableEntity {

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @CreatedBy
    @Column(name = "created_by", nullable = false, updatable = false)
    private String createdBy;

    @LastModifiedBy
    @Column(name = "updated_by", nullable = false)
    private String updatedBy;
}
```

**Production Gotchas:**
1. **Bulk JPQL/SQL updates bypass `AuditingEntityListener`**: `@Modifying @Query("UPDATE ...")` runs straight in SQL without firing `@PreUpdate`, so `updated_at` goes stale unless explicitly set in the `UPDATE` clause (or via DB trigger).
2. **`@WebMvcTest` failure trap**: Putting `@EnableJpaAuditing` directly on `@SpringBootApplication` breaks slice tests like `@WebMvcTest` because no `JpaMetamodelMappingContext` bean exists! Always isolate `@EnableJpaAuditing` in its own `@Configuration` class.
3. **Background/Kafka threads**: `SecurityContextHolder` is empty in scheduled/async jobs—falling back to `"system"` prevents `NOT NULL` constraint failures. Use `Instant` (UTC), never `LocalDateTime`, to avoid DST ambiguities.

---

### Q21: You need to update one column across thousands of rows without loading each entity into memory. How do you do it?

Execute a set-based bulk update query using `@Modifying` + `@Query`. It compiles to a single SQL `UPDATE` statement executed inside the database engine with zero entity hydration, zero GC pressure, and zero round-trips per row.

```java
public interface OrderRepository extends JpaRepository<Order, Long> {

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        UPDATE Order o
           SET o.status = :newStatus,
               o.updatedAt = :now
         WHERE o.status = :oldStatus
           AND o.createdAt < :cutoff
        """)
    int expireStaleOrders(
            @Param("oldStatus") OrderStatus oldStatus,
            @Param("newStatus") OrderStatus newStatus,
            @Param("cutoff") Instant cutoff,
            @Param("now") Instant now);
}
```

**Critical Mechanics:**
- **Requires an active transaction** (`@Transactional`); otherwise Spring throws `TransactionRequiredException`.
- **`flushAutomatically = true`**: Flushes pending in-memory changes *before* the bulk SQL runs so prior saves in the same transaction are not missed by the `UPDATE`.
- **`clearAutomatically = true`**: Clears the L1 Persistence Context *after* the bulk SQL runs because bulk JPQL bypasses Hibernate's entity cache; without it, reading a previously loaded entity in the same transaction returns stale state. (Note: any unsaved dirty entities held in local variables become detached after clear!)
- **Locking/replication blast radius on huge tables**: Updating 500,000 rows in a single transaction locks every row until commit, causes replication lag, and bloats WAL/undo logs. For very large tables, chunk updates by primary key range (e.g., 5,000 rows per short transaction).

---

### Q22: Under load, requests fail with `HikariPool-1 - Connection is not available, request timed out`. What is happening and how do you fix it?

Every incoming request waits up to `connection-timeout` (default `30s`) for an idle JDBC connection from HikariCP, then fails with `SQLTransientConnectionException`.

**Top Root Causes & Fixes:**
1. **Open-Session-in-View (`spring.jpa.open-in-view`) defaults to `true`!**
   - OSIV binds a Hibernate session—and potentially a JDBC connection—for the **entire HTTP request lifecycle**, including controller JSON serialization and outbound HTTP calls after the service returns. Always set `spring.jpa.open-in-view: false`.
2. **External I/O or slow logic inside `@Transactional`** (see Q11).
3. **Slow unindexed queries** inflating hold time `W` in Little's Law (`L = λ × W`).
4. **Connection leaks** (manual `dataSource.getConnection()` without `try-with-resources`, or unclosed `Stream<Entity>` from JPA repository methods).
5. **Mis-sized pool**: Counterintuitively, setting `maximum-pool-size: 200` makes contention **worse** via DB CPU context-switching and lock thrashing. HikariCP's benchmark formula:
   `connections = (CPU_cores × 2) + effective_spindle_count` (typically **10–25 per DB instance** split across pods).

```yaml
spring:
  jpa:
    open-in-view: false
  datasource:
    hikari:
      maximum-pool-size: 15
      minimum-idle: 15
      connection-timeout: 3000          # Fail fast (3s) instead of hanging 30s!
      max-lifetime: 1740000             # 29m (shorter than DB wait_timeout / NAT idle kill)
      leak-detection-threshold: 10000   # Logs stack trace if connection held > 10s
```

**Observability:** Monitor Micrometer metrics `hikaricp.connections.active`, `hikaricp.connections.pending`, and `hikaricp.connections.acquire`. Rising `pending` + flat `active == max` pinpoints saturation immediately.

---

## 4. REST API Design, Scalability & Reliability

### Q23: A client calls your payment API, the request times out, and the client retries—charging the customer twice. How do you prevent double charges?

Network timeouts are **ambiguous**: the client cannot distinguish "request never reached server" from "server charged the card and the TCP ACK was dropped." Because HTTP `POST` is not naturally idempotent, retries require an **explicit Idempotency Key** enforced atomically at the database boundary.

**How Principal Engineers Build Idempotent Payments:**
1. Client generates a UUID v4 `Idempotency-Key` header per logical checkout intent (reused on retries, regenerated only for a new purchase).
2. Server enforces a `UNIQUE(idempotency_key, merchant_id)` constraint in the database (`idempotency_records` table).
3. Store a **request payload hash** (SHA-256) alongside the key to reject key reuse with mutated amounts (`422 Unprocessable Entity`).
4. **Never check-then-insert in application code alone** (race condition when two retries arrive 1ms apart). Use atomic `INSERT ... ON CONFLICT DO NOTHING` (or catch `DataIntegrityViolationException`) so the DB arbitrates who owns execution.
5. Persist state transitions (`IN_PROGRESS` → `COMPLETED` with stored HTTP status + response body) and return the cached response on subsequent retries (`409 Conflict` or `200/202` with `Retry-After` if still `IN_PROGRESS`).
6. Forward the **same derived idempotency key** downstream to the PSP (Stripe, Adyen, etc.).

```java
@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {
    private final PaymentIdempotencyService idempotencyService;

    @PostMapping
    public ResponseEntity<PaymentResponse> charge(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody PaymentRequest request) {
        PaymentResponse response = idempotencyService.executeOnce(idempotencyKey, request);
        return ResponseEntity.ok(response);
    }
}
```

**Why Redis-Only Fails:** Redis is great for fast pre-checks, **not** as the sole source of truth for money movement. Eviction, failover replication lag, or a crash between charging Stripe and writing to Redis creates duplicate charges. Anchor the invariant in the ACID database with a 24–72h key retention policy.

---

### Q24: One of your APIs returns 100,000 records and freezes the browser frontend. How do you redesign it?

Unbounded collection endpoints violate defensive API design—they blow up DB sort buffers, JVM heap (Jackson buffering JSON trees), network egress, and browser DOM rendering simultaneously.

| Pagination Strategy | SQL Pattern | Performance at Page 5,000 | Drift on Concurrent Writes | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Offset (`Pageable`)** | `LIMIT 50 OFFSET 250000` | **Poor (`O(offset)`)** — DB scans & discards 250k rows | Skips or duplicates rows | Admin tables needing page jumps ("Page 12 of 50") |
| **Keyset / Cursor** | `WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 50` | **Constant (`O(limit)`)** via B+Tree seek | Immune to shifts | Infinite scroll, feeds, mobile APIs, large exports |

```java
public record CursorPage<T>(List<T> items, String nextCursor, boolean hasMore) {}

// Repository: deterministic tie-breaker (created_at, id) prevents skipping rows with equal timestamps
@Query("""
    SELECT o FROM Order o
     WHERE o.customerId = :customerId
       AND (:cursorTs IS NULL
            OR o.createdAt < :cursorTs
            OR (o.createdAt = :cursorTs AND o.id < :cursorId))
     ORDER BY o.createdAt DESC, o.id DESC
    """)
List<Order> findNextPage(
        @Param("customerId") Long customerId,
        @Param("cursorTs") Instant cursorTs,
        @Param("cursorId") Long cursorId,
        Pageable limitOnly); // Pass PageRequest.of(0, pageSize + 1) to compute hasMore without COUNT(*)!
```

**Principal Detail:** Notice fetching `pageSize + 1` eliminates the expensive `SELECT COUNT(*)` query (which requires a full filtered scan on PostgreSQL MVCC tables!). Also enforce a server-side maximum page size (`Math.min(requestedSize, 100)`), add DTO projections, and return `400` if a client requests an unbounded size.

---

### Q25: You need to change an API response structure, but older mobile app versions still rely on the old schema. How do you handle this?

Unlike web frontends, mobile clients cannot be force-refreshed instantaneously—old builds stay in the wild for months. Practice **additive evolution first**, and **explicit versioning** only for true breaking changes (renaming fields, changing JSON types, altering semantics).

| Versioning Strategy | Example | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **URI Path** | `/api/v1/orders` → `/api/v2/orders` | Dead simple, cache-friendly, clear in logs/dashboards | Duplicate route mappings |
| **Header** | `Accept: application/vnd.acme.order.v2+json` or `API-Version: 2` | Clean URLs, REST purist friendly | Needs `Vary: API-Version` header for CDNs; harder to test in browser |
| **Query Param** | `/api/orders?version=2` | Easy testing | Pollutes query string & cache keys |

```java
@RestController
@RequestMapping("/api/v1/orders")
public class OrderV1Controller {
    private final OrderService orderService;

    @GetMapping("/{id}")
    public OrderV1Response getOrder(@PathVariable Long id) {
        return OrderV1Response.from(orderService.findById(id));
    }
}

@RestController
@RequestMapping("/api/v2/orders")
public class OrderV2Controller {
    private final OrderService orderService;

    @GetMapping("/{id}")
    public OrderV2Response getOrder(@PathVariable Long id) {
        return OrderV2Response.from(orderService.findById(id));
    }
}
```

**Safe Lifecycle (Expand-and-Contract):**
1. Keep domain logic shared inside `OrderService`; keep versioned controllers as thin translation adapters (Anti-Corruption Layer).
2. Return `Deprecation: true` and `Sunset: <HTTP-date>` headers (RFC 8594) on `v1`.
3. Track real traffic per version/app-build via metrics before retiring `v1`. Never abruptly delete a contract still serving active paying users.

---

### Q26: Users are uploading 2GB files through your API, and the Spring Boot server crashes with `OutOfMemoryError`. How do you fix it?

Reading `MultipartFile.getBytes()` or buffering the request body into heap allocates a contiguous ~2GB byte array inside a container that likely has 1–2GB of heap—instant OOM kill. Even streaming through Spring ties up Tomcat/Netty worker threads and pod disk for minutes per upload, starving regular API requests.

**Tier 1 — Immediate Mitigation (Streaming + Hard Caps):**
Set hard multipart limits and stream directly via `InputStream` (`try-with-resources`) rather than buffering into heap:

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 50MB
      max-request-size: 55MB
```

**Tier 2 — Principal Architecture (Direct-to-Object-Storage Pre-Signed URLs):**
Keep multi-GB payloads **completely off the application tier**:
1. Client sends lightweight metadata (`POST /api/v1/uploads`: filename, size, content-type, SHA-256 checksum).
2. Spring Boot authenticates/authorizes, creates a `PENDING` upload record, and returns a short-lived **S3 Pre-Signed URL** (or multipart upload URLs for >100MB resumable uploads) valid for 5–15 minutes.
3. Client uploads directly to S3/GCS over TLS (offloading bandwidth, retries, and backpressure to object storage).
4. S3 event notification (via SQS/EventBridge) triggers an async worker to verify magic bytes, run virus scanning (ClamAV), and transition the DB row to `READY`.

*(Trade-off: Validate `Content-Length-Range` and `Content-Type` in pre-signed policies so clients cannot bypass upload quotas.)*

---

### Q27: Generating a report takes 3 minutes, causing HTTP gateway timeouts (`504`). How do you redesign the API?

Holding a synchronous HTTP connection open for 3 minutes exceeds typical Load Balancer/API Gateway idle timeouts (30–60s), pins servlet worker threads, causes duplicate work on client retries, and destroys tail-latency isolation.

**Switch to the Asynchronous Request-Reply Pattern (`202 Accepted`):**
1. `POST /api/v1/reports` validates parameters, persists a `ReportJob` row (`status = QUEUED`), enqueues a durable message (Kafka/SQS/RabbitMQ) via outbox, and immediately returns **`202 Accepted`** with `Location: /api/v1/reports/{jobId}` and `Retry-After`.
2. A dedicated worker fleet (isolated from web pods so heavy exports cannot starve live APIs) consumes the job, streams SQL cursor results to S3 as CSV/Parquet, and updates `status = COMPLETED` + object key.
3. Client polls `GET /api/v1/reports/{jobId}` (or receives a signed **webhook** / email notification). Once ready, return a short-lived pre-signed download URL.

```java
@PostMapping("/api/v1/reports")
public ResponseEntity<ReportJobResponse> createReport(@Valid @RequestBody ReportRequest req) {
    ReportJob job = reportService.enqueue(req); // Persists QUEUED job + outbox event
    return ResponseEntity.accepted()
            .location(URI.create("/api/v1/reports/" + job.id()))
            .header(HttpHeaders.RETRY_AFTER, "5")
            .body(new ReportJobResponse(job.id(), job.status()));
}
```

**Why Not Just `@Async`?** If the web pod restarts 2 minutes into a 3-minute `@Async` job, the job vanishes silently while the client polls `IN_PROGRESS` forever. Durable queues + persisted job state + idempotent worker retries + stalled-job reaper guarantee completion.

---

## 5. Caching, Observability & Production Debugging

### Q28: A client complains your API is slow, but server logs show it responds in 50ms. What is happening and how do you fix it?

Your server log only measures **application handler time** inside the JVM—typically from entering the Spring `DispatcherServlet` (after Tomcat accepts the connection and finishes reading the body) until the controller returns. It completely misses everything outside that window!

**Where the Missing Time Hides (End-to-End Request Anatomy):**
1. **Client-side & DNS/TLS**: Slow DNS lookup, missing HTTP keep-alive (new TCP 3-way + TLS 1.3 handshake every call), mobile cellular RTT, or client-side JSON parsing/rendering.
2. **CDN / Edge / WAF / API Gateway**: Rate-limiter round-trips, JWT introspection, WAF rule evaluation, TLS termination.
3. **Load Balancer & Tomcat Accept Queue**: Requests sitting in the OS `backlog` or Tomcat's thread pool queue *before* entering the `DispatcherServlet` filter chain!
4. **Response Serialization & Egress Bandwidth**: Huge uncompressed JSON payloads (no `gzip`/`br`), or slow client TCP window causing socket write stalls *after* the controller returns.
5. **Metrics Blind Spot (`Avg` vs. `p99`)**: Looking at a 50ms average hides 5-second `p99` outliers caused by GC stop-the-world pauses or intermittent pool waits.

**How to Diagnose:**
- Propagate a `traceparent` (W3C Trace Context / OpenTelemetry) header from client/edge gateway through Spring Boot to the DB.
- Compare **`client_duration`**, **`gateway_upstream_time`**, **`tomcat_queue_time`**, and **`app_handler_time`**.
- Use percentiles (`p50`, `p95`, `p99`), never averages. Check `Server-Timing` response headers to expose backend breakdown cleanly during investigation.
- Fixes vary by culprit: enable HTTP/2 & connection pooling, enable response compression (`server.compression.enabled=true`), shrink payload size (pagination/projections), or scale Tomcat/worker threads if queue time dominates.

---

### Q29: An API takes 200ms on your local machine, but 8 seconds in production. Walk through your step-by-step debugging process.

Never jump straight to code edits. Follow a **top-down evidence-driven elimination loop**:

1. **Correlate timing with Distributed Tracing (OpenTelemetry / Jaeger / Datadog)**: Inspect a real slow `8s` trace waterfall. Is the time inside a single SQL span, 40 sequential N+1 spans, an external HTTP span, or a mysterious "gap" between spans (usually thread starvation, lock contention, or GC STW pause)?
2. **Compare Environment Differences**:
   - **Data volume & skew**: 1,000 rows locally vs. 50M rows in prod (check `EXPLAIN (ANALYZE, BUFFERS)`).
   - **Network hops & cross-AZ latency**: Localhost loopback (`0.05ms`) vs. cross-AZ DB/Redis (`1–3ms` per hop × 100 calls).
   - **Resource limits & CPU throttling**: Kubernetes `cpu.limit` causing Linux CFS quota throttling during spikes.
3. **Check JVM & Pool Telemetry**:
   - GC pause logs / Micrometer `jvm.gc.pause` (is a 2s Stop-the-World GC happening?).
   - HikariCP `pending` & `acquire` timers (pool exhaustion).
   - Thread dump (`jcmd <pid> Thread.print`) or async-profiler flamegraph if CPU is pegged or threads are `BLOCKED`/`WAITING`.
4. **Reproduce with Prod-Scale Synthetic Data** in staging, implement the targeted fix, validate with a load test (k6/Gatling), and add a `p99` regression alert.

---

### Q30: A product's price was updated, yet users still see the old price. Why is this happening and how do you fix it?

Classic **stale cache** failure: writes updated the primary database without invalidating or updating the cache layer (or multiple pod-local caches drifted out of sync).

| Pattern | Mechanism | Pros | Risks |
| :--- | :--- | :--- | :--- |
| **Cache-Aside + `@CacheEvict`** | Update DB, then delete key from cache | Simple, avoids caching cold keys | Brief race if concurrent read refills old value between DB read & write |
| **`@CachePut`** | Update DB, overwrite cache entry with return value | Keeps hot key warm | Only works when method returns full cached representation |
| **Shared Redis + TTL** | Central distributed cache with bounded expiration | All pods see consistent state; self-heals on missed evictions | Network hop (~0.5–1ms); Redis becomes a dependency |
| **Two-level (Caffeine L1 + Redis L2) + Pub/Sub** | Ultra-fast local L1 invalidated via Redis Pub/Sub | Sub-microsecond reads across fleet | Pub/Sub is fire-and-forget (pair with short L1 TTL like 30s) |

```java
@Service
public class ProductService {
    private final ProductRepository productRepo;

    @Cacheable(cacheNames = "products", key = "#productId")
    public ProductDto getProduct(Long productId) {
        return ProductDto.from(productRepo.findById(productId).orElseThrow());
    }

    @Transactional
    @CacheEvict(cacheNames = "products", key = "#productId")
    public ProductDto updatePrice(Long productId, BigDecimal newPrice) {
        Product product = productRepo.findById(productId).orElseThrow();
        product.updatePrice(newPrice);
        return ProductDto.from(productRepo.save(product));
    }
}
```

**Principal Edge Cases:**
1. **Evict *after* commit, not before**: If `@CacheEvict` deletes the key before the transaction commits, a concurrent reader refills Redis with the old uncommitted value! Use `beforeInvocation = false` (default) and for high-strictness systems, emit the invalidation via `AFTER_COMMIT` or Debezium CDC.
2. **Checkout Source of Truth**: Never calculate final order charges from a cached price. Always re-read authoritative price inside the checkout DB transaction.
3. **Always set a TTL** (with jitter to prevent thundering herd/cache stampede when thousands of keys expire together).

---

### Q31: You added `@Cacheable` to a method, but every single call still hits the database. What could be wrong?

Check these 6 exact causes (in order):
1. **Missing `@EnableCaching`** on a `@Configuration` class.
2. **Self-invocation (`this.cachedMethod()`)** from another method inside the same bean—bypasses the Spring AOP proxy.
3. **Non-public or `final` method**—proxy interceptor never runs.
4. **Broken cache key (`equals()` / `hashCode()`)**: If a parameter is a custom query object without proper `equals`/`hashCode` (or a mutable object, or a `record` containing an array), every call generates a distinct cache key—**100% miss rate plus unbounded memory leak!** Always define an explicit SpEL key (e.g., `key = "#customerId + ':' + #status"`).
5. **Caching `null` / `unless` / `condition` mismatch**: `condition = "#id > 0"` evaluating false, or `unless = "#result == null"` skipping cache-penetration protection for missing rows.
6. **Wrong/no-op `CacheManager`**: e.g., `NoOpCacheManager` active in a test profile, or Redis serialization exception silently suppressed by a custom `CacheErrorHandler`.

```java
@Cacheable(
    cacheNames = "productDetails",
    key = "#productId",
    sync = true // Prevents cache stampede: only 1 thread computes a missing key!
)
public ProductDetailDto loadDetails(Long productId) {
    return ProductDetailDto.from(productRepo.findById(productId).orElseThrow());
}
```

**Observability Tip:** Watch `cache.gets{result=hit}` vs. `cache.gets{result=miss}` in Micrometer. A flat `hit = 0` rate catches broken keys or missing proxies immediately after deployment.

---

### Q32: You need to change a package's log level to `DEBUG` in a running production app without restarting. How do you do it?

Use **Spring Boot Actuator's `/actuator/loggers` endpoint**, which dynamically mutates the underlying Logback/Log4j2 `LoggerContext` in memory without redeploying or losing pod state.

```bash
# 1. Inspect current effective and configured level
curl -H "Authorization: Bearer $OPS_TOKEN" \
  https://orders.internal/actuator/loggers/com.acme.orders.payment

# 2. Switch to DEBUG immediately (no restart)
curl -X POST \
  -H "Authorization: Bearer $OPS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"configuredLevel":"DEBUG"}' \
  https://orders.internal/actuator/loggers/com.acme.orders.payment

# 3. Revert back to parent inherited level after debugging
curl -X POST \
  -H "Authorization: Bearer $OPS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"configuredLevel":null}' \
  https://orders.internal/actuator/loggers/com.acme.orders.payment
```

**Production Guardrails:**
- **Never expose `/actuator/loggers` on the public internet**—bind Actuator to a separate internal management port (`management.server.port=9091`) protected by NetworkPolicy/mTLS and RBAC.
- **Per-pod caveat**: In Kubernetes with 10 replicas, hitting the Service URL changes **only one random pod**. Hit individual pod IPs/headless service, or use centralized dynamic config (Spring Cloud Bus / feature-flag-driven logging).
- **Remember to revert!** Leaving `DEBUG` enabled floods log aggregators (Datadog/ELK bills spike) and adds string-formatting + I/O overhead.

---

## 6. Security, Access Control & Rate Limiting

### Q33: Your app issues 24-hour JWTs, but you must log a user out (or revoke a compromised account) immediately. How do you handle this?

JWTs are self-contained and cryptographically verified via HMAC/RSA signature without consulting the server—so **stateless verification cannot revoke an already-issued token before `exp`**.

**Two-Layer Production Solution:**
1. **Architecture fix (Long-term)**: Shorten Access Token TTL to **5–15 minutes** and pair it with revocable opaque Refresh Tokens stored in the DB/Redis (see Q36).
2. **Immediate revocation (When you cannot wait 15 minutes)**: Maintain a **revocation list (denylist) in Redis** keyed by `jti` (JWT ID) or a per-user `tokens_valid_after` timestamp:
   - **Single-session logout**: Store `revoked:jti:{jti} = 1` in Redis with `TTL = token.exp - now`. Once the JWT naturally expires, Redis evicts the key automatically—bounding memory strictly to active logged-out sessions!
   - **Global logout / hacked account ("log out all devices")**: Store `user:revoked_before:{userId} = nowEpochSec` (or increment `token_version` in DB cached in Redis). Any JWT with `iat < revoked_before` is immediately rejected.

```java
// Spring Security OncePerRequestFilter check (fail-closed strategy for high-risk APIs)
String jti = jwt.getId();
if (Boolean.TRUE.equals(redisTemplate.hasKey("revoked:jti:" + jti))) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token revoked");
    return;
}
```

**Trade-off:** Checking Redis on every request introduces a stateful hop (~0.5ms). Accept this honestly: pure stateless JWTs cannot support instant revocation. Decide your **fail-open vs. fail-closed** posture during a Redis outage based on risk tier (banking/payments must **fail closed**).

---

### Q34: A user changes the `orderId` in the URL (`GET /orders/1002`) and can view another user's order. How do you fix this properly?

This is **IDOR / BOLA (Broken Object Level Authorization)**—OWASP API Security Top 10 **#1**. Authentication (`401`) only proves *who* the caller is; it does **not** prove they own resource `1002`.

**Never rely on security-by-obscurity (UUIDs alone)** or trust a `userId` sent in query params/request body! Always derive the caller identity server-side from `SecurityContextHolder` (the verified JWT subject) and enforce ownership **inside the data query itself**:

```java
public interface OrderRepository extends JpaRepository<Order, Long> {
    // Scopes query by both resource ID and authenticated owner ID
    Optional<Order> findByIdAndUserId(Long id, Long userId);
}

@Service
public class OrderQueryService {
    private final OrderRepository orderRepo;

    public OrderDto getMyOrder(Long orderId, Long authenticatedUserId) {
        Order order = orderRepo.findByIdAndUserId(orderId, authenticatedUserId)
                // Return 404 (not 403!) so attackers cannot enumerate valid order IDs
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return OrderDto.from(order);
    }
}
```

**Multi-Tenant Bonus:** For B2B SaaS, combine tenant scoping via Hibernate `@Filter` or **PostgreSQL Row-Level Security (RLS)** as defense-in-depth so even a buggy repository query cannot leak cross-tenant rows. Write an explicit integration test proving User A gets `404` on User B's resource ID for every mutating/reading endpoint.

---

### Q35: A single client hammers one endpoint 10,000 times per minute. How do you protect your API?

Enforce **multi-layer distributed rate limiting** returning HTTP `429 Too Many Requests` along with standard `Retry-After` and `X-RateLimit-*` headers.

| Layer / Algorithm | How It Works | Trade-off |
| :--- | :--- | :--- |
| **API Gateway / Edge (Envoy, Kong, Cloud Armor)** | Stops abusive traffic before it hits JVM pods | **First line of defense** — saves app CPU/heap |
| **Fixed Window (Redis `INCR` + `EXPIRE`)** | Counter per `(client, minute)` | Allows 2x burst right at window boundary |
| **Sliding Window Log / Counter** | Weighted overlap of current + previous window | Smooth enforcement, minimal memory |
| **Token Bucket (Bucket4j + Redis)** | Refills tokens continuously; allows controlled bursts | **Industry standard** for APIs; atomic via Redis Lua script |

**Critical Details:**
1. **Why in-memory Resilience4j alone fails in clusters**: Across 10 pods, a limit of `100 req/min` becomes `1,000 req/min` (or worse, uneven when load balancers aren't sticky). Use a **shared Redis backend** with atomic Lua execution (e.g., Bucket4j + Lettuce).
2. **Client identity key**: Prefer **API key / authenticated `userId`** over raw IP address (corporate NATs and mobile carriers share one IP across thousands of legitimate users!). Use IP only for unauthenticated endpoints like `/login`.
3. **Resilience**: Set short Redis timeouts; decide whether rate limiting fails open (keep serving traffic during brief Redis blips) or fails closed (protect expensive downstream APIs/login endpoints from credential stuffing).

```java
// Conceptual Bucket4j + Spring Filter returning proper 429 headers
ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
if (probe.isConsumed()) {
    response.setHeader("X-RateLimit-Remaining", String.valueOf(probe.getRemainingTokens()));
    filterChain.doFilter(request, response);
} else {
    long retrySeconds = Math.max(1, TimeUnit.NANOSECONDS.toSeconds(probe.getNanosToWaitForRefill()));
    response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
    response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retrySeconds));
}
```

---

### Q36: Your JWT expires every 15 minutes, forcing users to log in repeatedly. How do you fix this securely?

Pair **short-lived JWT Access Tokens (10–15 min)** with **long-lived opaque Refresh Tokens (7–30 days)** stored hashed (SHA-256) on the server, using **Refresh Token Rotation with Reuse Detection**.

```text
Login:          Client ──▶ Server returns Access JWT (15m) + Refresh Token R1 (7d, HttpOnly cookie)
Token Expires:  Client ──▶ API returns 401
Silent Refresh: Client ──▶ POST /auth/refresh (R1) ──▶ Server hashes R1, verifies active,
                           marks R1 USED, issues new Access JWT + R2 (same family_id)
Replay Attack:  Attacker replays stolen R1 ──▶ Server sees R1 already USED!
                           Revokes ENTIRE family_id ──▶ forces both attacker & user to re-auth
```

**Security Best Practices:**
- **Store Refresh Tokens in `HttpOnly; Secure; SameSite=Strict/Lax` cookies** (not `localStorage`, which is trivially exfiltrated by any XSS payload).
- **Store only the SHA-256 hash** of the refresh token in the DB (like passwords, a DB leak shouldn't hand over live sessions).
- **Handle concurrent browser tabs gracefully**: Two tabs refreshing simultaneously with `R1` can falsely trip reuse detection; allow a narrow grace window (e.g., 5 seconds returning `R2`) or coordinate refresh in the frontend with a single in-flight promise.

---

### Q37: Only `ADMIN` users may delete accounts. How do you enforce RBAC in Spring Boot?

Apply **defense in depth**: enforce coarse-grained URL rules in the `SecurityFilterChain` **and** fine-grained business authorization at the service layer using `@EnableMethodSecurity` + `@PreAuthorize`.

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Spring Security 6+ (replaces deprecated @EnableGlobalMethodSecurity)
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable()) // Safe only for stateless bearer-token APIs
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health/**").permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/accounts/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
                .build();
    }
}

@Service
public class AccountAdminService {
    // Defense-in-depth: protects service even if called from a different controller or messaging consumer
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteAccount(Long accountId) {
        // Soft-delete + audit log who performed the deletion
    }
}
```

**Two Classic Spring Security Pitfalls:**
1. **`ROLE_` prefix mismatch**: `hasRole("ADMIN")` automatically checks for authority `"ROLE_ADMIN"`, whereas `hasAuthority("ADMIN")` checks the literal string `"ADMIN"`. Mismatched JWT claim mappers silently return `403 Forbidden` even for real admins!
2. **Self-invocation bypass**: `@PreAuthorize` is AOP-proxied—calling a `@PreAuthorize` method from another method in the same class skips the security check.

---

## 7. Design Patterns, Distributed Scheduling & Testing

### Q38: `UPI`, `Card`, and `Wallet` all implement `PaymentService`, and the user picks one at checkout. How do you select the right bean at runtime?

Use the **Strategy Pattern powered by Spring's Map injection**. Spring automatically injects every bean implementing `PaymentService` into a `Map<String, PaymentService>`, keyed by bean name. Adding a new payment method (e.g., `Crypto`) requires adding one new class—zero edits to existing dispatch logic (**Open/Closed Principle**).

```java
public enum PaymentMethod { UPI, CARD, WALLET }

public interface PaymentService {
    PaymentMethod method();
    PaymentReceipt process(PaymentCommand command);
}

@Service
public class UpiPaymentService implements PaymentService {
    @Override public PaymentMethod method() { return PaymentMethod.UPI; }
    @Override public PaymentReceipt process(PaymentCommand cmd) { /* UPI flow */ }
}

@Service
public class PaymentRouter {
    // Even safer than String bean names: typed EnumMap built from List<PaymentService>
    private final Map<PaymentMethod, PaymentService> strategies;

    public PaymentRouter(List<PaymentService> services) {
        Map<PaymentMethod, PaymentService> map = new EnumMap<>(PaymentMethod.class);
        for (PaymentService service : services) {
            PaymentService previous = map.put(service.method(), service);
            if (previous != null) {
                throw new IllegalStateException("Duplicate strategy for " + service.method());
            }
        }
        this.strategies = Map.copyOf(map);
    }

    public PaymentReceipt route(PaymentCommand cmd) {
        PaymentService strategy = strategies.get(cmd.method());
        if (strategy == null) {
            throw new UnsupportedOperationException("Unsupported payment method: " + cmd.method());
        }
        return strategy.process(cmd);
    }
}
```

**Why `List` → `EnumMap` Beats Raw `Map<String, PaymentService>`:** You never couple business API values to fragile Spring bean names (refactoring a class name won't silently break checkout), and duplicate registrations **fail fast at startup** instead of overwriting at runtime.

---

### Q39: Your app runs on 3 instances, so your `@Scheduled` job runs 3 times instead of once. How do you fix this?

`@Scheduled` uses an in-memory JVM `TaskScheduler` local to each pod—instances have zero awareness of one another.

| Solution | Coordination Mechanism | Best For | Limitation |
| :--- | :--- | :--- | :--- |
| **ShedLock** | Atomic conditional DB/Redis lock row (`shedlock` table) | Lightweight single-run crons inside Spring Boot | **Not a distributed job queue**; no automatic failover mid-run if lock TTL expires too late |
| **Quartz (Clustered)** | JDBC job store with row-level locks, misfire policies | Complex dynamic schedules, multi-step jobs | Heavier schema & operational overhead |
| **Kubernetes `CronJob`** | Orchestrator spawns exactly 1 pod per tick | **Cleanest decoupling** for batch jobs in K8s | Cold-start JVM overhead per run |

```java
@Configuration
@EnableScheduling
@EnableSchedulerLock(defaultLockAtMostFor = "PT10M")
public class SchedulerConfig {
    @Bean
    public LockProvider lockProvider(DataSource dataSource) {
        return new JdbcTemplateLockProvider(
                JdbcTemplateLockProvider.Configuration.builder()
                        .withJdbcTemplate(new JdbcTemplate(dataSource))
                        .usingDbTime() // Critical: immune to pod NTP clock drift!
                        .build());
    }
}

@Component
public class InvoiceReconciliationJob {
    @Scheduled(cron = "0 0 * * * *")
    @SchedulerLock(name = "reconcileInvoices", lockAtMostFor = "PT15M", lockAtLeastFor = "PT30S")
    public void run() {
        // Guaranteed at most 1 pod executes at a time
    }
}
```

**Two Production Must-Haves:**
1. **Always call `.usingDbTime()`**: Comparing timestamps using individual pod clocks breaks mutual exclusion when NTP drifts across nodes.
2. **Make the job idempotent anyway**: ShedLock uses lease-based locking (`lockAtMostFor`). If a pod pauses for a 16-minute GC/freeze while `lockAtMostFor = 15m`, a second pod acquires the lock and runs concurrently. Leases reduce overlap—**idempotency guarantees correctness**.

---

### Q40: How do you test *only* your controller layer without starting the entire Spring Boot application or hitting a database?

> **Video Correction Note:** The transcript mentions `@SpringBootTest` alongside `MockMvc` / `@MockitoBean`, which actually **boots the full `ApplicationContext`**, defeating the goal of controller-only slice testing. The right tool for controller-only testing in Spring Boot is **`@WebMvcTest`**.

`@WebMvcTest(OrderController.class)` loads **only** the web MVC slice (controllers, `@ControllerAdvice`, Jackson converters, Bean Validation, Spring Security filters), skipping services, JPA repositories, and datasource auto-configuration—running in ~1 second instead of 15+.

```java
@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean // Spring Boot 3.4+ replacement for deprecated @MockBean
    private OrderService orderService;

    @Test
    void returns400WhenPayloadInvalid() throws Exception {
        mockMvc.perform(post("/api/v1/orders")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\": -1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors").exists());

        verifyNoInteractions(orderService);
    }
}
```

| Test Annotation | Context Loaded | Speed | Use For |
| :--- | :--- | :--- | :--- |
| **`@WebMvcTest`** | Web layer only (MVC, filters, JSON, validation) | Fast (~1s) | HTTP contracts, status codes, validation, auth rules |
| **`@DataJpaTest`** | Repositories, Hibernate, DataSource slice | Fast–Medium | JPQL queries, projections, locks, migrations |
| **`@SpringBootTest`** | Full app context (real wiring) | Slow (5–20s) | End-to-end integration tests with Testcontainers |

*(Also note the `@EnableJpaAuditing` trap from Q20: isolating it in a separate config class keeps `@WebMvcTest` green!)*

---

### Q41: Your integration tests need a real database, but you cannot depend on a shared DB server. How do you handle this?

Use **Testcontainers** with Spring Boot 3.1+'s **`@ServiceConnection`**. Instead of relying on H2 (which silently differs from PostgreSQL/MySQL on JSONB, partial indexes, MVCC locking, and SQL dialect), Testcontainers launches a real database inside an ephemeral Docker container matching production's exact major version.

`@ServiceConnection` inspects the container bean and automatically registers dynamic JDBC URL, username, and password properties—eliminating boilerplate `@DynamicPropertySource` methods.

```java
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

    @Bean
    @ServiceConnection
    PostgreSQLContainer<?> postgresContainer() {
        return new PostgreSQLContainer<>("postgres:16-alpine");
    }
}

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class OrderRepositoryIntegrationTest {

    @Autowired
    private OrderRepository orderRepo;

    @Test
    void atomicDecrementPreventsOverselling() {
        // Exercises real PostgreSQL row-level locking and constraints
    }
}
```

**CI Speed Optimization:** Starting a fresh container per test class slows pipelines down. Share a **static singleton container** across the test suite (`static final PostgreSQLContainer<?>`) and reset data between tests via `@Transactional` rollback or fast `TRUNCATE` (avoid `@DirtiesContext`, which tears down both context and containers!). Also remember: never rely solely on H2 when verifying `@Modifying` native queries, `FOR UPDATE`, or `pg_trgm`/partial unique indexes.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Spring Boot Scenarios (2–5 Yrs) Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before jumping into an annotation name (`@Transactional`, `@Cacheable`, `@Async`), anchor your first 60 seconds like a Principal Engineer:

1. **Core Physical Invariant**: State the non-negotiable truth first—e.g., *"Money movement requires exactly-once business effect enforced by a DB unique constraint,"* or *"Proxy-based AOP only intercepts calls crossing the proxy boundary."*
2. **Hardware / Capacity Physics**: Quantify bottlenecks with real math—e.g., Little's Law (`L = λ × W`) showing why a 10s HTTP call destroys a 20-connection HikariCP pool at 3 req/s, or why `OFFSET 250000` forces a B+Tree leaf scan.
3. **Partial Degradation & Failure Boundaries**: Proactively name what fails between two hops—pod crash between DB commit and email send, network timeout ambiguity on payment retry, GC pause outliving a ShedLock lease, Redis blip during JWT revocation checks.
4. **Day-2 Operations & Observability**: Close with how you verify the fix in prod—Micrometer metrics (`hikaricp.connections.pending`, `cache.gets`), OpenTelemetry trace waterfalls, `/actuator/startup`, `EXPLAIN (ANALYZE, BUFFERS)`, and fail-fast timeouts.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we fix HikariCP timeout errors by bumping `maximum-pool-size` from 15 to 200?"
* **Junior/Mid Answer:** *"Yes, increasing the pool size gives more connections so requests stop waiting for a connection."*
* **Principal Rebuttal:**
  > *"Increasing HikariCP to 200 usually makes latency worse. By Little's Law (`L = λ × W`), if connections are stuck for 10 seconds inside `@Transactional` HTTP calls or OSIV, 200 connections still saturate in seconds—while saturating the DB with 200 concurrent threads causes severe CPU context-switching, lock contention, and memory bloat. Fix the hold time `W` first (`open-in-view: false`, remove external I/O from `@Transactional`, fix missing indexes), then size the pool near `(CPU_cores × 2) + spindles`."*

#### Trap 2: "Just put a Redis `SET NX` lock around checkout so two users can't buy the last item."
* **Junior/Mid Answer:** *"A distributed lock in Redis ensures only one thread enters the checkout method at a time."*
* **Principal Rebuttal:**
  > *"A Redis lock introduces a second failure domain: GC pauses outliving lock TTL, asynchronous replication failover losing the lock key, and extra network round-trips. Because inventory state already lives in an ACID relational database, enforce mutual exclusion at the storage engine with a single atomic conditional update (`UPDATE inventory SET qty = qty - ? WHERE sku = ? AND qty >= ?`). Zero split-brain, zero lock leaks, single round-trip."*

#### Trap 3: "We'll use `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` for order confirmation emails—problem solved, right?"
* **Junior/Mid Answer:** *"Yes, because the listener only runs after the database commits, no emails are sent on rollback and `@Async` keeps latency low."*
* **Principal Rebuttal:**
  > *"That solves sending emails on rollback, not losing emails on crash. Because the event lives in JVM memory, a `SIGKILL`/OOM between DB commit and thread dispatch drops the email permanently—and Spring's default `SimpleAsyncTaskExecutor` isn't even bounded. For guaranteed delivery, commit an `outbox_events` row inside the same DB transaction and relay it asynchronously to Kafka/SQS with idempotent consumers."*

#### Trap 4: "H2 in-memory DB is faster than Testcontainers, so why bother with Docker in CI?"
* **Junior/Mid Answer:** *"H2 runs inside the JVM with zero Docker startup cost and still tests our JPA repositories."*
* **Principal Rebuttal:**
  > *"H2 creates false confidence: it silently passes queries that break on PostgreSQL/MySQL—partial unique indexes, `ON CONFLICT` semantics, `JSONB` operators, `FOR UPDATE SKIP LOCKED`, and MVCC lock behaviors. Use `@WebMvcTest` / unit tests for speed, and use a singleton PostgreSQL Testcontainer with `@ServiceConnection` for repository and concurrency integration tests so production SQL behavior is tested before merge."*

#### Trap 5: "We added `@Lazy` to break our circular dependency and set `allow-circular-references: true`—is that fine?"
* **Junior/Mid Answer:** *"Yes, Spring Boot starts cleanly now and both beans work."*
* **Principal Rebuttal:**
  > *"That masks a tangled dependency graph and risks subtle proxy/lifecycle bugs when `BeanPostProcessor` wraps beans for `@Async` or `@Transactional`. Spring Boot 2.6 disabled circular references by default for a reason. The clean fix is extracting the shared logic into a third bean, introducing an orchestrator facade, or decoupling side effects with `ApplicationEventPublisher`."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`@Transactional` self-invocation** | *"Spring ignores the annotation inside the same class."* | Explains CGLIB subclass proxy vs. `this` `invokevirtual`, `REQUIRES_NEW` dual-connection pool deadlock risk, and `TransactionTemplate` alternative |
| **Double payment on retry** | *"Store the UUID key in Redis and return cached result."* | Enforces DB `UNIQUE(idempotency_key)` with payload SHA-256 hash, atomic `INSERT ... ON CONFLICT`, `IN_PROGRESS` handling, and PSP key forwarding |
| **Bulk `saveAll()` performance** | *"Enable Hibernate `batch_size=50`."* | Calls out `GenerationType.IDENTITY` disabling batching, driver `reWriteBatchedInserts=true`, `SEQUENCE` pooled allocation, and chunked `flush()`/`clear()` |
| **Slow 50M-row query** | *"Add an index on the `WHERE` column."* | Demands `EXPLAIN (ANALYZE, BUFFERS)`, ESR composite/covering indexes, avoiding functions on indexed columns, keyset pagination, read replicas/partitioning |
| **Pagination at scale** | *"Use Spring Data `Pageable`."* | Contrasts `O(offset)` scan cost & write drift against constant-time `(created_at, id)` keyset cursor pagination + `pageSize + 1` to drop `COUNT(*)` |
| **JWT immediate logout** | *"JWTs are stateless, so we can't log users out."* | Pairs 10–15m access JWTs with rotated SHA-256-hashed refresh tokens (reuse detection) + bounded-TTL Redis `jti` denylist / `revoked_before` timestamp |
| **Multi-pod `@Scheduled`** | *"Use ShedLock on the method."* | Notes `usingDbTime()` to defeat NTP clock drift, `lockAtMostFor` lease overrun under GC pauses, and mandatory job idempotency |
| **Controller-only tests** | *"Use `@SpringBootTest` with `@MockitoBean`."* | Uses `@WebMvcTest` slice + `@MockitoBean` (Boot 3.4+), isolates `@EnableJpaAuditing` config, and reserves `@SpringBootTest` + Testcontainers for real DB behavior |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [Spring Boot Internals](/technical-knowledge/spring/spring-boot-internals)
- [Spring Data JPA Interview Questions](/technical-knowledge/spring/spring-data-jpa-interview-questions)
