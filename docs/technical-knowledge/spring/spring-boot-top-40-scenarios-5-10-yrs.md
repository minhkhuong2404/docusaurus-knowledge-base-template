---
id: spring-boot-top-40-scenarios-5-10-yrs
title: "Top 40 Spring Boot Scenarios Asked in 5-10 Yrs Interviews"
description: "Comprehensive principal-level Q&A summary of 'Top 40 Spring Boot Scenarios Asked in 5-10 Yrs Interviews' from GenZ Career."
tags:
  - spring-boot
  - senior
  - scenarios
  - interview-questions
---

# Top 40 Spring Boot Scenarios Asked in 5-10 Yrs Interviews

This guide synthesizes every scenario-based interview question from **Top 40 Spring Boot Scenarios Asked in 5-10 Yrs Interviews** (Channel: GenZ Career / `@genz-career`, Duration: 17m). Although the video title references "Top 40", the recording presents **37 distinct production scenarios**, expanded here with principal-engineer-grade under-the-hood mechanics, compilable Java 17/21 patterns, failure modes, and architectural trade-off matrices.

| Section | Questions | Core Themes |
| :--- | :--- | :--- |
| **1. Production Stability, Upgrades & Spring Boot Core** | Q1–Q7 | Scheduled OOMs, payment ordering, deploy warm-up, Boot 2→3, starters, bean scopes, multi-tenancy |
| **2. Data Integrity, Schema Migrations & Persistence** | Q8–Q12 | Distributed sequences, read-after-write lag, 200M-row DDL, dual-write outbox, entity/DTO isolation |
| **3. Distributed Systems, Microservices & Kafka** | Q13–Q18 | Sagas, Kafka ordering, lag scaling, L4 vs L7 pod skew, cascading timeouts, schema evolution |
| **4. Observability, Debugging, Security & Delivery** | Q19–Q27 | Tracing, 100% CPU triage, Vault rotation, log masking, RED/USE, feature flags, CI speed, Strangler Fig, SEV-1 |
| **5. Concurrency, Caching, Traffic Cliffs & Partial Failure** | Q28–Q37 | Pool limits, data resurrection, silent hangs, index overhead, overselling, queue time, stampedes, EOS, Monday cliffs |

---

## 1. Production Stability, Upgrades & Spring Boot Core (Q1–Q7)

### Q1: Production has no recent code changes, zero known bugs, and all tests pass — yet crashes every night at exactly 2:00 AM. What happened?

A deterministic wall-clock crash with unchanged code almost always points to a **time-triggered workload whose input cardinality grows monotonically**: a `@Scheduled` job, Spring Batch job, cron-driven ETL, or nightly report/archival task. Early in production, `SELECT * FROM orders WHERE created_at >= ...` fits comfortably inside the JVM heap. Months later, data volume crosses the `-Xmx` ceiling, triggering aggressive G1GC/ZGC allocation stalls, `OutOfMemoryError: Java heap space`, Linux OOM-killer (`SIGKILL` / exit code `137`) inside a container cgroup, or long-running PostgreSQL/MySQL undo-log and connection exhaustion.

**Under-the-hood mechanics:**
- **Hibernate 1st-level cache blow-up:** Loading entities inside a single `@Transactional` method pins every managed entity and its snapshot array in `StatefulPersistenceContext` inside the JVM old generation (`OldGen`). Even if you discard your local `List<Order>`, the Hibernate `Session` retains strong references until `entityManager.flush()` and `entityManager.clear()` run (or the transaction commits).
- **Offset pagination trap:** `LIMIT 1000 OFFSET 500000` still scans and discards 500,000 B+Tree leaf entries on every chunk, degrading from `O(n)` to `O(n^2)` and saturating disk I/O and buffer pool cache. Use **keyset (seek) pagination** on an indexed monotonic column (`id` or `(created_at, id)`).
- **Heap vs container memory:** If heap is sized at 75% of the container limit, metaspace, direct ByteBuffers, thread stacks, and Netty/RocksDB off-heap allocations push RSS past the cgroup limit at 2:00 AM with no Java heap dump written.

```java
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class NightlyOrderArchivalJob {

    private static final int CHUNK_SIZE = 500;
    private final JdbcTemplate jdbcTemplate;

    public NightlyOrderArchivalJob(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Scheduled(cron = "0 0 2 * * *", zone = "UTC")
    public void archiveOldOrders() {
        long lastId = 0L;
        Instant cutoff = Instant.now().minusSeconds(90L * 24 * 3600);

        while (true) {
            // Keyset pagination avoids OFFSET O(n^2) scans and bounds heap retention
            List<Long> batchIds = jdbcTemplate.queryForList(
                """
                SELECT id FROM orders
                WHERE status = 'COMPLETED' AND completed_at < ? AND id > ?
                ORDER BY id ASC
                LIMIT ?
                """,
                Long.class, cutoff, lastId, CHUNK_SIZE
            );
            if (batchIds.isEmpty()) {
                break;
            }
            processChunkInShortTransaction(batchIds);
            lastId = batchIds.get(batchIds.size() - 1);
        }
    }

    private void processChunkInShortTransaction(List<Long> batchIds) {
        // Archive & delete inside a bounded transaction (not shown for brevity)
    }
}
```

**Production checklist:** Enable `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps`, correlate container `oom_killed` events and GC logs (`-Xlog:gc*`) at 02:00 UTC, verify no other tenant cron collides on the same DB node, and use **ShedLock** or Spring Batch's `JobRepository` if multiple pods run `@Scheduled`.

---

### Q2: A customer's money was deducted, but your database shows the order was never placed. What happened, and where did the money go?

The application executed an external **non-transactional side effect** (payment gateway charge) before persisting local durable state. The payment gateway committed and settled the charge (the funds sit in the gateway/merchant settlement account or pending authorization hold), and the JVM crashed, threw an unchecked exception, timed out, or lost its DB connection before committing the `orders` row.

**Under-the-hood mechanics:**
- A local RDBMS ACID transaction cannot enroll a remote HTTPS payment gateway. Even if you put `@Transactional` around the controller/service method and call the gateway *inside* it, two failures happen: (1) holding a HikariCP connection open during a 500ms–5s external HTTP call exhausts the pool, and (2) a DB rollback after HTTP `200 OK` leaves money captured with zero order record.
- **Correct ordering (State Machine + Idempotency):** Persist the order **first** in state `PENDING` with a unique `idempotency_key` in a fast local transaction, release the DB connection, call the payment gateway passing that `idempotency_key`, then transition `PENDING -> PAID` (or `FAILED`) using an atomic guarded update (`WHERE id = ? AND status = 'PENDING'`).
- **Two-phase safety:** Prefer **Authorize -> Create/Reserve -> Capture** for physical inventory so unfulfilled holds simply expire or void instead of requiring refund fees and settlement delays.
- **Day-2 reconciliation:** Webhooks and app crashes still create transient drift. Run a scheduled **T+1 / hourly reconciliation job** comparing gateway settlement reports against `orders` rows; automatically capture, mark `PAID`, or refund/alert orphaned charges.

```java
public enum OrderStatus { PENDING, PAID, PAYMENT_FAILED, REFUND_REQUIRED }

public record CheckoutCommand(String idempotencyKey, long userId, long amountMinorUnits, String currency) {}

public class CheckoutWorkflow {
    private final OrderRepository orderRepo;
    private final PaymentGatewayClient gateway;

    public CheckoutWorkflow(OrderRepository orderRepo, PaymentGatewayClient gateway) {
        this.orderRepo = orderRepo;
        this.gateway = gateway;
    }

    public OrderReceipt checkout(CheckoutCommand cmd) {
        // Step 1: Fast local TX (no external I/O inside @Transactional)
        OrderEntity pending = orderRepo.createPendingIfAbsent(
            cmd.idempotencyKey(), cmd.userId(), cmd.amountMinorUnits(), cmd.currency()
        );
        if (pending.status() == OrderStatus.PAID) {
            return OrderReceipt.from(pending);
        }

        // Step 2: External call outside DB transaction with same idempotency key
        PaymentResult result = gateway.charge(cmd.idempotencyKey(), cmd.amountMinorUnits(), cmd.currency());

        // Step 3: Guarded state transition prevents duplicate regression
        OrderStatus next = result.succeeded() ? OrderStatus.PAID : OrderStatus.PAYMENT_FAILED;
        orderRepo.transitionStatus(pending.id(), OrderStatus.PENDING, next, result.gatewayTxId());
        return new OrderReceipt(pending.id(), next, result.gatewayTxId());
    }
}
```

---

### Q3: After every deployment, users experience errors and slow responses for the first 2–3 minutes before everything normalizes. Why?

This combines **premature traffic routing**, **abrupt pod termination**, and **JVM/framework cold-start latency**:

1. **Readiness gap:** Kubernetes sends traffic as soon as the container starts unless a `readinessProbe` gates `Service` EndpointSlice membership until Spring Boot completes `ApplicationReadyEvent` and external dependencies are reachable.
2. **Hard termination (502/504 errors):** Without graceful shutdown and `preStop` sleep, `kube-proxy`/Ingress is still routing new requests to terminating pods while the JVM receives `SIGTERM` and immediately closes the Tomcat socket.
3. **JVM cold start & JIT compilation:** New JVMs execute bytecode in the **interpreter** (`Tier 0`), progress through C1 profiling (`Tier 1–3`), and only emit optimized native machine code via C2 (`Tier 4`) after methods cross invocation thresholds (`CompileThreshold` ~10,000 invocations). Meanwhile, HikariCP pools haven't warmed connections, TLS session caches and DNS caches are empty, and lazy Spring beans (`DispatcherServlet`, Jackson `ObjectMapper` serializers, Hibernate query plan caches) initialize on the first user request.

```yaml
# application.yml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 30s
  mvc:
    servlet:
      load-on-startup: 1
management:
  endpoint:
    health:
      probes:
        enabled: true
      group:
        readiness:
          include: readinessState,db
        liveness:
          include: livenessState
  endpoints:
    web:
      exposure:
        include: health,prometheus
```

**Kubernetes deployment safeguards:** Pair `readinessProbe` (`/actuator/health/readiness`) with a `preStop` hook (`sleep 10`) so `kube-proxy` / Envoy finishes draining endpoints before Tomcat receives `SIGTERM`, set `terminationGracePeriodSeconds: 45` (> `preStop` + `timeout-per-shutdown-phase`), pre-size `minimum-idle` on HikariCP cautiously, and optionally add a **startup warm-up** (`ApplicationRunner` executing synthetic read-only calls) or **CDS / AppCDS / CRaC** if cold-start p99 breaches SLOs.

> **Never put `db` in the `livenessProbe`:** A temporary database blip will make Kubernetes kill-loop every healthy pod simultaneously, turning a brief brownout into a total outage.

---

### Q4: You must upgrade a 6-year-old Spring Boot 2.x app to Spring Boot 3.x. After upgrading, it compiles, yet half the endpoints return `403 Forbidden` and several queries fail. How do you plan and execute the migration?

Never jump directly from Boot 2.1/2.3 + Java 8 to Boot 3.x + Java 17/21. Execute a **staged, verifiable migration**:

1. **Stage 1 — Upgrade runtime & Boot 2.7:** Move to **Java 17 LTS**, then upgrade through **Spring Boot 2.7.x** (final 2.x bridge release). Eliminate deprecated APIs and migrate away from `WebSecurityConfigurerAdapter`.
2. **Stage 2 — Spring Boot 3.0 / 3.2+ (`jakarta.*`):** Use **OpenRewrite** (`UpgradeSpringBoot_3_2`) to automate `javax.* -> jakarta.*` namespace refactoring, dependency coordinates, and removed properties. Check `spring-boot-properties-migrator` at startup to catch silently renamed keys (e.g., `spring.redis.* -> spring.data.redis.*`).
3. **Stage 3 — Fix the `403 Forbidden` storm (Spring Security 6):**
   - `authorizeRequests()` was replaced by `authorizeHttpRequests()` which is **deny-by-default** for unmatched dispatches — notably including internal `ERROR` (`/error`) and `ASYNC` servlet dispatches! An unauthenticated `404` or thrown exception forwarding to `/error` now turns into `403`.
   - `antMatchers()` / `mvcMatchers()` are replaced by `requestMatchers()`.
   - Explicit `SecurityContextRepository` persistence behavior changed; custom filters mutating `SecurityContextHolder` must save the context explicitly if relying on HTTP sessions.
   - CSRF token handling uses deferred loading (`XorCsrfTokenRequestAttributeHandler`).
4. **Stage 4 — Fix failing queries (Hibernate 6):**
   - Stricter **SQM (Semantic Query Model)** validation rejects malformed JPQL/HQL that Hibernate 5 silently coerced (e.g., type mismatches in `IN` clauses, missing `GROUP BY` columns, implicit cross joins).
   - Default `@GeneratedValue(strategy = GenerationType.AUTO)` on PostgreSQL/MySQL changed sequence naming and `allocationSize` behavior (`<table>_SEQ`, default 50). Always specify explicit `IDENTITY` or `SEQUENCE` with matching DB DDL.
   - `hibernate-types` / JSON / enum mappings changed (`@JdbcTypeCode(SqlTypes.JSON)`).

```java
import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain apiSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Permit ERROR/ASYNC dispatches so real 400/404/500 responses are not masked as 403
                .dispatcherTypeMatchers(DispatcherType.ERROR, DispatcherType.ASYNC).permitAll()
                .requestMatchers("/actuator/health/**", "/api/v1/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .build();
    }
}
```

**Execution safety:** Run contract tests against a staging copy of production schema and traffic replay (shadowing / golden response diffing) before cutting over.

---

### Q5: Your company has 15 microservices duplicating logging, security, and error-handling code. How do you build a shared custom Spring Boot Starter?

Extract cross-cutting infrastructure into a **Spring Boot 3 auto-configuration library** following the starter convention:

1. **Module split (clean dependency hygiene):**
   - `platform-spring-boot-autoconfigure`: holds `@AutoConfiguration` classes, `@ConfigurationProperties`, conditional beans, and `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (Boot 3 replaced `spring.factories` for auto-configuration discovery).
   - `platform-spring-boot-starter`: empty aggregator POM/Gradle module pulling in `autoconfigure` + curated transitive dependencies (optional dependencies marked `<optional>true</optional>` so services opt in without classpath bloat).
2. **Override-friendly design:** Annotate defaults with `@ConditionalOnMissingBean`, gate optional features with `@ConditionalOnClass` and `@ConditionalOnProperty`, and validate configuration early via `@ConfigurationProperties` + `@Validated` (`@NotBlank`, `@Min`).
3. **Avoid the "distributed monolith" trap:** Never put **business domain entities, service-to-service DTOs, or shared DB repositories** inside a platform starter. Version with strict SemVer and publish a **BOM** (`platform-dependencies`) so services upgrade intentionally rather than breaking in lockstep.

```java
// File: META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
// com.acme.platform.autoconfigure.ObservabilityAutoConfiguration

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@ConfigurationProperties(prefix = "acme.observability")
public record ObservabilityProperties(boolean enabled, String correlationHeader) {
    public ObservabilityProperties {
        if (correlationHeader == null || correlationHeader.isBlank()) {
            correlationHeader = "X-Correlation-Id";
        }
    }
}

@AutoConfiguration
@EnableConfigurationProperties(ObservabilityProperties.class)
@ConditionalOnProperty(prefix = "acme.observability", name = "enabled", havingValue = "true", matchIfMissing = true)
public class ObservabilityAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public CorrelationIdFilter correlationIdFilter(ObservabilityProperties props) {
        return new CorrelationIdFilter(props.correlationHeader());
    }
}
```

**Production gotcha:** Never put `@ComponentScan("com.acme")` inside an auto-configuration class — it can scan unintended packages in consuming services or register duplicate beans. Use explicit `@Bean` methods and `@Import`.

---

### Q6: You injected a `prototype`-scoped bean into a `singleton` bean, yet it returns the exact same instance on every call. Why, and how do you fix it?

**Why it happens (IoC lifecycle mechanics):** Spring resolves dependencies during singleton instantiation (`AbstractAutowireCapableBeanFactory.doCreateBean()`). The container calls `getBean(prototype)` **once**, assigns that single object reference to the singleton's field/constructor parameter, and caches the singleton in `singletonObjects` (`ConcurrentHashMap`). Subsequent method calls simply dereference that frozen reference — Spring never intercepts normal Java field reads.

Also remember: Spring **does not manage the destruction lifecycle** of prototype beans. Once handed out, `@PreDestroy` / `DisposableBean.destroy()` is never invoked on prototypes to prevent the container from holding strong references to millions of short-lived instances (memory leak).

| Fix Approach | Mechanism | Trade-Off / Best Use |
| :--- | :--- | :--- |
| **`ObjectProvider<T>`** (Recommended) | Injects lightweight factory handle; `getObject()` asks `BeanFactory` for a fresh instance on demand | Zero proxy overhead, explicit in code, supports `getIfAvailable()` and `orderedStream()` |
| **`@Lookup` method** | Spring generates a CGLIB subclass overriding the method to call `beanFactory.getBean(...)` | Fails on `final` classes/methods and private methods; awkward with constructor injection & unit tests |
| **`@Scope(proxyMode = ScopedProxyMode.TARGET_CLASS)`** | Injects a CGLIB proxy that resolves a new target bean per method invocation | Subtle footgun: calling **two** methods on the field (`bean.setX(1); bean.getX();`) hits **two different instances** |
| **Refactor to stateless bean + method parameter** | Eliminate mutable state from the bean altogether | Often the cleanest JVM design: zero allocation pressure, thread-safe, easy to test |

```java
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.config.ConfigurableBeanFactory;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class StatefulReportBuilder {
    // Holds per-execution mutable state; NOT thread-safe
}

@Service
public class ReportExportService {
    private final ObjectProvider<StatefulReportBuilder> builderProvider;

    public ReportExportService(ObjectProvider<StatefulReportBuilder> builderProvider) {
        this.builderProvider = builderProvider;
    }

    public byte[] generateReport() {
        StatefulReportBuilder builder = builderProvider.getObject(); // Fresh instance per call
        // Close/release any manual resources in try-with-resources; @PreDestroy won't run
        return new byte[0];
    }
}
```

---

### Q7: Your SaaS serves 50 clients, each with its own isolated database. How do you design multi-tenancy in Spring Boot?

For database-per-tenant isolation, resolve the tenant identifier from a **cryptographically verified source** (JWT claim, mTLS CN, or signed gateway header — never blindly trust an unvalidated `X-Tenant-Id` header), store it in a scoped holder for the request lifetime, and route connections via `AbstractRoutingDataSource` or Hibernate's `MultiTenantConnectionProvider`.

**Under-the-hood & capacity traps:**
- **`ThreadLocal` leak & async loss:** Tomcat reuses worker threads. If you forget `TenantContext.clear()` in a `finally` block, Request B for Tenant Beta can accidentally query Tenant Alpha's database (catastrophic data breach!). Likewise, `@Async`, `CompletableFuture`, and parallel streams lose `ThreadLocal` state unless propagated with a `TaskDecorator` (or Java 21 `ScopedValue`).
- **Connection pool explosion math:** 50 tenants × 10 `maximumPoolSize` × 6 app pods = **3,000 open DB connections**. Even if idle, each PostgreSQL backend process consumes ~5–10 MB RAM plus lock-table overhead. Cap pool sizes per tenant (e.g., `maximumPoolSize = 2–4` with `idleTimeout` and `minimumIdle = 0`) or sit **PgBouncer / RDS Proxy** in front.
- **L2 cache / Spring Cache poisoning:** Prefix every cache key with `tenantId` (`tenantA:user:42`), or two tenants with sequential `id = 42` overwrite/leak each other's data.

```java
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;

public final class TenantContext {
    private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();
    private TenantContext() {}

    public static void set(String tenantId) { CURRENT.set(tenantId); }
    public static String get() { return CURRENT.get(); }
    public static void clear() { CURRENT.remove(); }
}

public class TenantRoutingDataSource extends AbstractRoutingDataSource {
    @Override
    protected Object determineCurrentLookupKey() {
        String tenantId = TenantContext.get();
        if (tenantId == null) {
            throw new IllegalStateException("Missing tenant context for database access");
        }
        return tenantId;
    }

    public static TenantRoutingDataSource of(Map<Object, Object> targetDataSources) {
        TenantRoutingDataSource routing = new TenantRoutingDataSource();
        routing.setTargetDataSources(targetDataSources);
        routing.setLenientFallback(false); // Fail closed: never route unknown tenant to default DB
        routing.afterPropertiesSet();
        return routing;
    }
}
```

| Multi-Tenancy Model | Isolation | Connection Overhead | Ops / Migration Cost |
| :--- | :--- | :--- | :--- |
| **Database-per-tenant** | Strongest (physical) | High (N pools × pods) | High (Flyway across N DBs) |
| **Schema-per-tenant** | Medium (logical) | Low (1 shared pool, `SET search_path`) | High (DDL fan-out, pg_catalog bloat) |
| **Discriminator column + RLS** | Weakest (app + DB Row-Level Security) | Lowest (1 shared pool) | Lowest (1 schema migration) |

---

## 2. Data Integrity, Schema Migrations & Persistence (Q8–Q12)

### Q8: You must generate sequential invoice numbers across 10 running app instances with zero duplicates. How?

An in-memory `AtomicLong` fails because each JVM maintains an independent heap counter, and restarts reset it. Delegate uniqueness to a **single durable authority**:

- **Option 1 — Database `SEQUENCE` (standard choice for unique monotonic IDs):** Executes outside the caller's transaction so rolled-back transactions do **not** block other writers. High throughput when combined with `CACHE 50` (Hibernate `allocationSize = 50` hi/lo batching). **Gotcha:** Crashes and rollbacks create **gaps** (`1001, 1002, 1051`).
- **Option 2 — Strictly gapless legal/tax invoice numbers:** Many jurisdictions mandate gapless invoice numbering per fiscal year. A `SEQUENCE` cannot guarantee zero gaps. Use a dedicated `invoice_counter(tenant_id, fiscal_year, next_num)` row locked with `UPDATE ... SET next_num = next_num + 1 WHERE ... RETURNING next_num` **inside the same final commit transaction** that inserts the finalized invoice (never when creating a draft). Trade-off: row-lock contention serializes writes per `(tenant, year)`.
- **Option 3 — Distributed non-sequential IDs (Snowflake / UUIDv7):** Zero central contention, B+Tree friendly (time-ordered prefix avoids random page splits), globally unique across regions — but not strictly sequential human-facing invoice numbers.

```sql
-- PostgreSQL: Fast unique sequence (allows gaps on rollback/crash)
CREATE SEQUENCE invoice_number_seq START WITH 100001 INCREMENT BY 1 CACHE 50;
SELECT nextval('invoice_number_seq');

-- PostgreSQL: Strictly gapless counter (execute at invoice finalization only)
UPDATE invoice_counter
SET current_value = current_value + 1
WHERE tenant_id = 'acme' AND fiscal_year = 2026
RETURNING current_value;
```

**Do NOT use `SELECT MAX(invoice_no) + 1`:** Under `READ COMMITTED`, two pods read the same max concurrently and hit either duplicate invoices or unique-constraint retry storms.

---

### Q9: After adding a read replica, a user updates their profile, refreshes the page, and still sees the old data. Why?

This is a **Read-Your-Own-Writes (RYOW) consistency violation** caused by **asynchronous replication lag**. The `UPDATE` commits on the primary (WAL written & fsynced), the primary acknowledges `200 OK`, and the user's immediate `GET /profile` routes to a replica whose replay position (LSN / GTID) is tens of milliseconds to several seconds behind the primary.

| Mitigation Pattern | How It Works | Trade-Off |
| :--- | :--- | :--- |
| **Route user's own mutable views to primary** | `@Transactional` (readWrite) hits primary; reserve `@Transactional(readOnly = true)` for feeds, reports, analytics | Simplest and deterministic; slightly higher primary read load |
| **Sticky-primary window** | After a user write, store `primary_until = now + 5s` in Redis/cookie/JWT; route that user's reads to primary during the window | Survives normal lag without pinning all reads to primary; lag spikes > window can still leak stale data |
| **LSN / GTID causal wait** | Write returns primary commit LSN; client sends it back; replica serves only if `replay_lsn >= write_lsn`, else routes to primary | Exact causal consistency; requires driver/proxy support (e.g., AWS Aurora read-after-write, PostgreSQL `pg_last_wal_replay_lsn()`) |

**Spring Boot gotcha:** With `LazyConnectionDataSourceProxy`, Spring defers acquiring a JDBC connection until the first SQL statement, allowing `AbstractRoutingDataSource` to honor `@Transactional(readOnly = true)`. Without `LazyConnectionDataSourceProxy`, Spring grabs a connection from the **default** datasource *before* reading the `readOnly` transaction flag — silently sending all read-only queries to the primary anyway!

---

### Q10: You need to rename a column on a 200-million-row table while 6 app instances are running, with zero downtime. How?

Running `ALTER TABLE orders RENAME COLUMN cust_id TO customer_id` breaks immediately for two reasons: (1) **application skew** — running pods executing Hibernate SQL with `cust_id` crash with `Unknown column`, and (2) **metadata lock (MDL) stalling** — on large tables, DDL can queue behind a single long-running transaction and block every subsequent read and write behind the lock queue.

Use the **Expand-and-Contract (Parallel Change) pattern** across 5 safe deployments:

1. **Expand (DDL):** Add nullable `customer_id` column (PostgreSQL 11+ / MySQL 8 `ALGORITHM=INSTANT` completes metadata-only in milliseconds without rewriting 200M rows). Do **not** add `NOT NULL` with table-scan validation yet.
2. **Dual-write (App deploy 1):** Update pods to write to **both** `cust_id` and `customer_id` on every `INSERT`/`UPDATE`, while still reading from `cust_id`.
3. **Chunked backfill (Background job):** Copy `cust_id -> customer_id` in small keyset batches (e.g., 5,000 rows, sleep/throttle based on replica lag and vacuum/IO metrics) where `customer_id IS NULL`. Verify row parity (`COUNT(*)` delta = 0).
4. **Cut over reads & add constraint (App deploy 2):** Switch reads to `customer_id`. In PostgreSQL, add `CHECK (customer_id IS NOT NULL) NOT VALID`, then `VALIDATE CONSTRAINT` (takes only `SHARE UPDATE EXCLUSIVE`, allowing concurrent reads/writes).
5. **Contract (App deploy 3 + DDL):** Stop referencing `cust_id` in code, deploy across all 6 pods, confirm zero queries hit `cust_id` in `pg_stat_statements`, then drop the old column.

**Bonus:** On MySQL 5.7/8.0 tables where DDL isn't instant, use **gh-ost** or **pt-online-schema-change** (shadow table + binlog/trigger sync + atomic rename swap) to keep lock duration sub-second.

---

### Q11: A method saves to MySQL and then saves to MongoDB, and the MongoDB save fails. How do you keep both stores consistent?

Two independent storage engines (MySQL InnoDB + MongoDB WiredTiger) share no atomic commit protocol. Two-phase commit (XA/2PC) across heterogeneous databases degrades availability under CAP/PACELC, holds locks across network round-trips, and often lacks full MongoDB/driver XA support.

Use the **Transactional Outbox Pattern**:
1. Inside **one local MySQL ACID transaction**, write both the domain row (`orders`) and an immutable event row (`outbox_events`) with `status = 'PENDING'` and a unique `event_id`.
2. Either both commit or both roll back — zero lost intent.
3. A **Relay** reads committed outbox rows via either:
   - **Polling publisher** (`SELECT ... FOR UPDATE SKIP LOCKED LIMIT 100` on a schedule) — simple, portable, adds slight DB poll load.
   - **CDC (Debezium)** tailing the MySQL binlog — sub-second latency, zero polling load, higher ops complexity.
4. The relay upserts into MongoDB **idempotently** keyed by the document `_id` / `event_id` (plus `version` guard so stale events never overwrite newer state).

```java
@Service
public class OrderDualStoreService {
    private final JdbcTemplate mysql;

    public OrderDualStoreService(JdbcTemplate mysql) {
        this.mysql = mysql;
    }

    @Transactional
    public void createOrder(String orderId, String payloadJson) {
        mysql.update(
            "INSERT INTO orders (id, payload, status) VALUES (?, ?, 'CREATED')",
            orderId, payloadJson
        );
        // Atomic with business write: guarantees durable sync intent
        mysql.update(
            "INSERT INTO outbox_events (id, aggregate_id, event_type, payload, status) VALUES (?, ?, 'ORDER_CREATED', ?, 'PENDING')",
            UUID.randomUUID().toString(), orderId, payloadJson
        );
    }
}
```

**Trade-off:** You trade immediate cross-store consistency for **eventual consistency** (typically 50ms–2s). Design downstream UIs and APIs to handle transient propagation delay, and alert on `outbox_events` age/backlog.

---

### Q12: Hibernate entities are shared across 3 teams, and one schema change broke another team's API. How do you decouple persistence from APIs?

Exposing `@Entity` classes directly in `@RestController` endpoints couples your wire contract to database storage layout and causes four severe production bugs:
1. **Breaking API contracts:** Renaming a column/field breaks downstream JSON consumers silently.
2. **Mass-assignment security vulnerability:** Clients can send `{"role": "ADMIN", "balance": 999999}` on a `POST`/`PUT` body and overwrite unintended entity columns.
3. **`LazyInitializationException` & N+1 storms:** Jackson serializing an entity walks lazy associations, triggering `SELECT` storms during HTTP rendering (masked only by the anti-pattern `spring.jpa.open-in-view=true`, which pins DB connections for the entire HTTP response).
4. **Infinite JSON recursion** on bidirectional `@OneToMany` / `@ManyToOne` mappings.

**Fix:** Treat entities as internal persistence state only. Expose versioned **immutable Java `record` DTOs** mapped explicitly (or via compile-time **MapStruct**, zero runtime reflection overhead). Disable OSIV (`spring.jpa.open-in-view: false`).

```java
public record OrderResponse(String orderId, String status, long totalMinorUnits) {}

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    private final OrderQueryService queryService;

    public OrderController(OrderQueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping("/{id}")
    public OrderResponse getOrder(@PathVariable String id) {
        return queryService.findOrderSummary(id); // Maps directly via projection / MapStruct
    }
}
```

---

## 3. Distributed Systems, Microservices & Kafka (Q13–Q18)

### Q13: Across Order, Payment, and Inventory services, Payment succeeds but Inventory reservation fails. How do you roll back the payment?

Distributed microservices cannot share a rollbackable ACID transaction. Use the **Saga Pattern**, modeling the workflow as a sequence of local transactions paired with **compensating ("undo") transactions** executed in reverse order upon failure:

1. `OrderService`: create order (`PENDING`) → compensate: `CANCEL_ORDER`.
2. `PaymentService`: capture/authorize payment (`PAID`) → compensate: `REFUND_PAYMENT` / `VOID_AUTH` (note: semantic undo, not physical erasure — both ledger entries remain immutable for auditing).
3. `InventoryService`: reserve stock → **fails** (`OUT_OF_STOCK`).
4. Trigger compensation: `PaymentService` executes idempotent refund → `OrderService` transitions to `CANCELLED`.

| Dimension | Choreography (Events) | Orchestration (Central Coordinator) |
| :--- | :--- | :--- |
| **Control flow** | Services react to domain events (`PaymentCompleted`, `InventoryFailed`) | Dedicated workflow engine (Temporal / Camunda / state machine) issues commands |
| **Coupling & visibility** | Low central coupling; hard to trace full flow or debug cyclic chains | Explicit DAG/state visible in one place; easier timeouts & retries |
| **Best fit** | Simple 2–3 step flows | Complex multi-step financial flows, human approvals, SLA timers |

**Critical invariant — Pivot transaction & retries:** Every compensating action must be **idempotent** and **retriable forever** (dead-letter + manual ops alert if exhausted), because if the refund call fails transiently you cannot leave the customer charged with zero inventory. Ensure **semantic isolation** (e.g., `PENDING` order state prevents shipping or double-canceling before the saga finishes).

---

### Q14: An `OrderCancelled` event is processed before `OrderCreated` for the same order. Why, and how do you fix it?

Apache Kafka guarantees strict ordering **only within a single partition** — never across partitions or topics. When `OrderCreated` and `OrderCancelled` were published without a key (sticky/round-robin partitioner), or with different keys, they landed on different partitions and were consumed concurrently by different consumer threads/instances.

**Fixes (and hidden edge cases):**
1. **Partition by aggregate key:** Always pass `orderId` as the Kafka record key. Kafka's default murmur2 hash (`toPositive(murmur2(key)) % numPartitions`) deterministically routes every event for that order to the same partition.
2. **Producer retry reordering:** Enable `enable.idempotence=true` (default in Kafka 3.x+). With idempotence enabled, brokers enforce sequence numbers per `(ProducerId, Partition)`, allowing `max.in.flight.requests.per.connection=5` **without** out-of-order batch retries.
3. **Partition count changes break hashing:** Increasing partitions from 12 to 24 changes `hash % N` for existing keys. Drain/wait out ordering windows or route by consistent hashing / versioned topic.
4. **Consumer internal concurrency:** Do not hand polled records to an unkeyed thread pool and commit offsets early. Shard internal worker queues by `orderId` hash if parallelizing inside a pod.
5. **Defensive state machine:** Treat out-of-order arrival as a possibility (e.g., if producers span two topics): store `aggregateVersion` / event timestamp, park orphan `OrderCancelled` events or keep a tombstone so a late `OrderCreated` cannot resurrect a cancelled order.

---

### Q15: A Kafka producer sends 10,000 messages/sec, but your consumer processes only 2,000/sec, and consumer lag keeps growing. How do you scale it?

By Little's Law, if arrival rate λ (10,000 msg/s) exceeds aggregate service rate μ (2,000 msg/s), queue depth (consumer lag) grows unboundedly at **+8,000 msg/s**. You must raise μ above λ with headroom (e.g., 15,000+ msg/s to drain backlog and absorb bursts).

**Step-by-step scaling playbook:**
1. **Parallelize via partitions + consumer group:** A single partition can only be read by **one** consumer within a consumer group. If lag is CPU/I/O-bound across 2 partitions, adding 10 pods leaves 8 idle. Scale partitions to at least `target_pods` (e.g., 12–24+ partitions; watch out for hot keys and broker file-handle/memory overhead — don't blindly jump to 1,000 partitions).
2. **Optimize per-record throughput (highest ROI first):** Replace per-message `repository.save()` round-trips with **batch consumption** (`@KafkaListener` receiving `List<ConsumerRecord<String, Event>>` with `max.poll.records=500`) and **JDBC batch inserts** (`rewriteBatchedStatements=true` on MySQL, `reWriteBatchedInserts=true` on PostgreSQL). Eliminating 499 network RTTs routinely boosts throughput 5x–20x before adding a single pod.
3. **Avoid rebalance storms:** Long batch processing can exceed `max.poll.interval.ms` (default 5 min), causing the broker to evict the consumer, trigger a stop-the-world rebalance, and reprocess the entire batch — **making lag worse**. Tune `max.poll.records` down or switch to `CooperativeStickyAssignor` for incremental rebalancing.
4. **Decouple slow external calls:** Move slow webhook/email/PDF work to a dedicated retry topic or bounded async worker pool with explicit backpressure (`consumer.pause()`/`resume()`).

---

### Q16: Service B is scaled to 10 Kubernetes pods, yet nearly all traffic from Service A hits just 1 pod. Why?

This is the classic **L4 TCP connection multiplexing / keep-alive pin** problem:
- Kubernetes `Service` (`ClusterIP` / `kube-proxy` iptables or IPVS) load-balances at **Layer 4 (per TCP connection)** — *not* per HTTP request.
- When Service A opens a persistent HTTP/1.1 Keep-Alive connection pool (or **HTTP/2 / gRPC**, which multiplexes thousands of concurrent streams over **one single TCP connection**), every request flows down the same TCP socket to the exact same Service B pod indefinitely.
- Scaling Service B from 2 to 10 pods sends **zero** traffic to the 8 new pods until Service A tears down and re-establishes TCP connections.

**Production fixes:**
| Solution | Mechanism | Best Fit |
| :--- | :--- | :--- |
| **Service Mesh (Envoy / Linkerd / Istio)** | Sidecar intercepts traffic and load-balances **L7 per request** (round-robin / least-request / EWMA) | Polyglot fleets, HTTP/2 & gRPC |
| **Headless Service + Client-Side LB** | `clusterIP: None` returns all pod A records; Spring Cloud LoadBalancer / gRPC `dns:///service-b` balances per request | No mesh overhead; Java/gRPC stacks |
| **Connection TTL / `maxConnectionAge`** | Force client pool (`WebClient` / Apache HttpClient) or gRPC server (`MAX_CONNECTION_AGE=60s`) to recycle TCP sockets periodically | Quick tactical fix; weaker than true L7 EWMA |

---

### Q17: Service A calls B, B calls C, C calls D. A times out at 3s, D keeps running and commits, and the user retries. How do you design timeouts across services?

Two bugs occurred: (1) **inverted/uncoordinated timeout budgets**, causing wasted downstream work ("zombie requests" that still execute after the caller gave up), and (2) **missing idempotency**, turning the retry into a duplicate mutation.

**Timeout & deadline budget design:**
- Every downstream hop must have a **strictly shorter timeout** than its caller, subtracting network RTT and serialization overhead (~100–200ms per hop): e.g., Edge/A = `3000ms` → B = `2400ms` → C = `1700ms` → D = `1000ms`.
- Better than static hardcoded timeouts: propagate an absolute **deadline timestamp** (`X-Request-Deadline-Epoch-Ms` or gRPC native deadline). At each hop, compute `remaining = deadline - now() - safetyMargin`; if `<= 0`, **fail fast locally** (`504`) instead of invoking D.
- **Avoid retry amplification storms:** If A retries 3x, B retries 3x, C retries 3x, a single user click spawns `3 × 3 × 3 = 27` requests into a struggling D! **Retry only at one layer** (typically the edge/client or immediate non-cascading caller) with exponential backoff + full jitter and a retry budget (&lt;10% of traffic).
- **Idempotency key:** Require clients to send `Idempotency-Key` (UUID). D persists `(idempotency_key, request_hash, response_body, status)` in a unique-indexed table inside the commit transaction so retries return the exact original outcome without re-executing business logic.

---

### Q18: A team renamed one field in a Kafka event and broke 3 consumer teams in production. How do you evolve event schemas safely?

Renaming a field (`userName -> fullName`) is simultaneously a **deletion** (old field missing) and an **addition** — a breaking change for any reader expecting the old name.

**Zero-breakage evolution workflow (Expand-and-Contract + Schema Registry):**
1. **Register schemas with compatibility enforcement:** Use **Confluent Schema Registry** (or AWS Glue / Apicurio) with **Avro** or **Protobuf** (preferred over raw JSON for compact wire format + strict field IDs/defaults).
2. **Compatibility mode:** Set `BACKWARD` (new schema reads old data — add fields with defaults, delete optional fields only) or `FULL_TRANSITIVE` (both new and old readers interoperate across all historical versions in the topic).
3. **CI/CD gate:** Run the schema registry compatibility check plugin in PR builds so breaking renames/type changes **fail CI** before merging.
4. **3-step rename:**
   - Add `fullName` as optional with default `null`, keep `userName` populated (dual-write both fields).
   - Migrate all 3 consumer teams to read `fullName` (verify lag/metrics).
   - Deprecate and remove `userName` only once zero active consumer versions reference it (or wait past topic retention period for replay safety).

---

## 4. Observability, Debugging, Security & Delivery (Q19–Q27)

### Q19: A request traverses 7 microservices and takes 4 seconds. How do you pinpoint the slow service?

Use **distributed tracing** built on **OpenTelemetry / Micrometer Tracing** exporting to **Tempo, Jaeger, or Zipkin**:
- Spring Boot 3 auto-configures `ObservationRegistry` + Micrometer Tracing (`micrometer-tracing-bridge-otel`). Every inbound request gets (or continues) a globally unique `traceId` and a new `spanId`, propagated automatically across `RestClient`/`WebClient`, Kafka headers, and JMS via **W3C Trace Context** (`traceparent: 00-<traceId>-<spanId>-01`).
- Inject `traceId` and `spanId` into structured JSON logs (MDC) so you can jump straight from a slow trace waterfall to the exact log lines on that pod.
- **Reading the waterfall correctly:** Look at the **critical path**, not just longest single span. Distinguish:
  - **Self-time** inside a service (CPU, GC pause, synchronized lock).
  - **Gap between parent end and child start** (thread queue / network transit / DNS / TLS handshake).
  - **Sequential fan-out** (`N` serial 400ms calls = 4s) vs parallel fan-out (`CompletableFuture` / Virtual Threads reducing to `max = 400ms`).
- **Sampling strategy:** At high QPS, use **tail-based sampling** (OpenTelemetry Collector) to keep 100% of error traces and `p99` slow traces (`> 1s`) while sampling 1–5% of fast `200 OK` requests.

---

### Q20: One Kubernetes pod is pinned at 100% CPU while every other pod is healthy. How do you debug it step by step?

Do **not** blindly kill/restart the pod first — you destroy the forensic evidence! Follow a disciplined triage:

1. **Confirm load symmetry (30s):** Check per-pod RPS, Kafka partition assignment, and canary/feature-flag membership. A hot partition key or stuck L4 HTTP/2 connection (Q16) can legitimately peg one pod.
2. **Capture thread + CPU evidence (1 min):** Exec into the pod (or attach an ephemeral debug container if distroless):
   ```bash
   # 1. Identify hottest OS thread IDs (decimal)
   top -H -b -n 1 -p 1 | head -n 20
   # 2. Convert top TID to hex (e.g., 42 -> 0x2a) and correlate with `nid=0x2a` in thread dumps
   jcmd 1 Thread.print -l > /tmp/td1.txt
   sleep 5
   jcmd 1 Thread.print -l > /tmp/td2.txt
   ```
3. **Check GC thrashing (30s):** Inspect JVM GC pause/CPU metrics (`jvm_gc_pause_seconds_sum`, `jvm_memory_used_bytes{area="heap"}`). When heap reaches ~98% full, G1GC/ZGC spins worker threads at 100% CPU trying to reclaim bytes (**GC thrashing** — application threads barely advance).
4. **Capture a CPU flamegraph:** Run `async-profiler` (`asprof -d 15 -e cpu -f /tmp/flame.html 1`) or JFR (`jcmd 1 JFR.start duration=30s filename=/tmp/cpu.jfr`) — minimal safepoint bias, pinpoints exact hot methods in seconds.
5. **Common root causes:** Infinite `while` loop, **ReDoS** (catastrophic regex backtracking on malicious input), `HashMap` / `String.intern()` spin, runaway JSON serialization of a multi-GB entity graph, or a poison request pinned to that pod's retry loop.
6. **Mitigate safely:** Isolate the pod (remove its readiness label / cordon traffic so it stays alive for inspection if needed), scale replicas, then patch root cause.

---

### Q21: Your database password must rotate every 30 days with zero downtime. How do you implement this?

Hardcoded passwords in `application.yml` or static K8s Secrets require downtime or manual coordinated rollouts. Use a **dynamic secrets manager** (HashiCorp Vault, AWS Secrets Manager) + **overlapping dual-credential window**:

1. **Dual-active window:** DB holds two valid credentials simultaneously (e.g., `role_v1` and `role_v2`). Rotation creates the new credential while keeping the old valid for a grace period (e.g., 24h) longer than any active connection/pod lifetime.
2. **Spring Boot credential refresh:**
   - **Preferred (Vault Dynamic DB Secrets):** Each app lease gets its own ephemeral DB user/password rotated via **Spring Cloud Vault** + lease renewal listener.
   - **Dynamic pool update:** Update credentials on `HikariConfigMXBean` (`setUsername`/`setPassword`) and call `hikariPoolMXBean.softEvictConnections()` — existing in-flight queries finish safely on old connections; newly opened connections authenticate with the new password.
   - **AWS/GCP alternative:** Use **IAM Database Authentication** (short-lived 15-min signed tokens instead of static passwords).
3. **Revoke old credential:** Only after metrics confirm zero active sessions using `role_v1`.

```java
import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;

public class RotatingCredentialsHandler {
    private final HikariDataSource dataSource;

    public RotatingCredentialsHandler(HikariDataSource dataSource) {
        this.dataSource = dataSource;
    }

    public void applyNewCredentials(String newUsername, String newPassword) {
        // Affects all newly established physical TCP connections immediately
        dataSource.setUsername(newUsername);
        dataSource.setPassword(newPassword);

        // Soft-evict idle connections; active in-flight transactions finish undisturbed
        HikariPoolMXBean poolMxBean = dataSource.getHikariPoolMXBean();
        if (poolMxBean != null) {
            poolMxBean.softEvictConnections();
        }
    }
}
```

---

### Q22: A security audit found credit card numbers (PANs) and access tokens in your application logs. How do you remediate and prevent recurrence?

Treat leaked secrets/PII as a **security incident**, not a cleanup ticket:

1. **Immediate containment & incident response:**
   - Revoke/rotate every exposed access token, API key, and signing secret immediately.
   - Purge affected records across the entire log pipeline — not just local disk, but **Elasticsearch/OpenSearch/Splunk/Loki indices, S3 cold archives, backups, and APM trace attributes**.
   - Escalate to Security/Compliance for PCI-DSS / GDPR breach assessment (never store raw PAN/CVV — tokenize at the edge via payment provider vault).
2. **Root-cause fix (defense in depth):**
   - **Stop logging full HTTP request/response bodies and headers** (`Authorization`, `Cookie`, `Set-Cookie`).
   - Override `toString()` on DTOs/records (or annotate fields with custom `@Sensitive` masking in Jackson/Logback) so accidental `log.info("req={}", dto)` never prints raw secrets.
   - Add a **Logback `PatternLayout` / JSON encoder masking converter** as a safety net matching Bearer/JWT tokens and Luhn-validated PAN patterns.
   - Add CI unit tests asserting logs contain `[REDACTED]` and run DLP/regex scanning at the log collector (Fluent Bit / OpenTelemetry Collector).

```java
import java.util.regex.Pattern;
import ch.qos.logback.classic.PatternLayout;
import ch.qos.logback.classic.spi.ILoggingEvent;

public class MaskingPatternLayout extends PatternLayout {
    private static final Pattern BEARER_PATTERN =
        Pattern.compile("(?i)(bearer\\s+)[A-Za-z0-9._~+/=-]+");
    private static final Pattern PAN_PATTERN =
        Pattern.compile("\\b(?:\\d[ -]*?){13,19}\\b");

    @Override
    public String doLayout(ILoggingEvent event) {
        String message = super.doLayout(event);
        String masked = BEARER_PATTERN.matcher(message).replaceAll("$1[REDACTED_TOKEN]");
        return PAN_PATTERN.matcher(masked).replaceAll("[REDACTED_PAN]");
    }
}
```

> **Performance note:** Keep masking regexes **linear-time (no nested quantifiers)** to avoid ReDoS and high CPU overhead on hot logging paths. Better yet, mask structurally in Jackson/structured logging fields before regex ever runs.

---

### Q23: You are launching a new critical service next week. Which metrics and alerts must be live on Day 1?

Structure monitoring around **user-facing symptoms (RED / Golden Signals)** and **resource saturation (USE)** — never alert on raw CPU spikes alone unless paired with SLO impact.

| Category | Must-Have Metrics (Micrometer / Prometheus) | Day-1 Alert Rule |
| :--- | :--- | :--- |
| **RED (Per Endpoint)** | Request **R**ate, **E**rror ratio (`5xx` / total), **D**uration histograms (`p50`, `p95`, `p99`) | Multi-window SLO burn rate (e.g., error ratio > 1% for 5m; `p99` > SLO for 10m) |
| **JVM Runtime** | Heap used vs max, OldGen occupancy post-GC, GC pause duration/sec, Metaspace, live threads | OldGen > 85% after full GC; GC time > 10% wall clock |
| **Pool Saturation** | HikariCP `active`, `idle`, `pending`, `acquire` time; Tomcat busy/max threads; HTTP client pool pending | `hikaricp_connections_pending > 0` sustained for 2m |
| **Dependencies** | Downstream call latency/errors, CircuitBreaker state (`OPEN`), Kafka consumer lag (records & oldest age) | Breaker `OPEN`; consumer lag growing continuously > 5m |
| **Business KPIs** | Checkout conversion, payments succeeded vs failed, outbox backlog age | Zero successful checkouts for 5m during business hours (dead-man switch) |

**Operational hygiene:** Every paging alert must include a **runbook link**, clear severity (`SEV-1/2` page vs Slack ticket), and **low cardinality tags** (never put `userId`, `orderId`, or raw URL paths with IDs in Prometheus labels — use route templates `/orders/{id}` to prevent TSDB memory explosion).

---

### Q24: You need to release a risky new payment flow to only 5% of users and roll back instantly if anything breaks. How?

Decouple **deployment** (code on pods) from **release** (user exposure) using **Feature Flags** (LaunchDarkly, Unleash, Flagsmith, OpenFeature) backed by deterministic traffic bucketing:

1. **Deterministic bucketing:** Compute `murmur3(flagKey + ":" + userId) % 100`. A user in bucket `0–4` consistently stays in the 5% treatment cohort across requests and pods — preventing flip-flop UX glitches.
2. **Instant kill switch (zero redeploy):** Flag updates stream via SSE/polling to an in-memory SDK cache inside every pod (evaluating locally in nanoseconds, zero network hop per checkout). Setting the flag to `false` reverts 100% of users within seconds.
3. **Compare cohorts, not global averages:** Tag metrics and traces with `payment_flow=v2|v1`. A global 0.2% error spike looks benign until sliced by cohort — where it's actually a **4% failure rate on the 5% canary!**
4. **Ramp & clean up:** Ramp `5% -> 25% -> 50% -> 100%`, keep an automatic rollback rule if cohort error rate breaches threshold, then **delete the flag and dead v1 code path** within 2 sprints to prevent flag debt.

**Financial safety caveat:** Never switch mid-flight for the same `orderId`. Persist the chosen flow version on the order record when created so retries, webhooks, and refunds execute against the exact same processor.

---

### Q25: Your Spring Boot integration test suite takes 25 minutes in CI. How do you cut it down?

The #1 killer of Spring Boot CI speed is **Spring TestContext cache thrashing**. Spring's `TestContext` framework caches `ApplicationContext` instances keyed by configuration (`@ActiveProfiles`, `@ContextConfiguration`, `@TestPropertySource`, `@MockBean`/`@MockitoBean`, `@Import`). Every unique combination boots a **brand-new** Spring context, Hibernate `SessionFactory`, Flyway migration, and embedded server (10–30 seconds each × 50 variations = 20+ minutes).

**High-impact optimizations:**
1. **Audit context reloads:** Turn on `logging.level.org.springframework.test.context.cache=DEBUG` (and check cache miss counts).
2. **Stop abusing `@MockBean` / `@MockitoBean`:** Every test class mocking a different service creates a brand-new context key. Consolidate mocks into a shared base `@TestConfiguration`, or replace mocks with fakes/stubs or pure unit tests.
3. **Eliminate unnecessary `@DirtiesContext`:** Reset DB tables cleanly (`TRUNCATE`, `@Sql`, or `@Transactional` rollback where valid) instead of destroying the JVM Spring context.
4. **Use Test Slices for fast layer tests:** `@WebMvcTest` (controllers/security/validation, ~2s), `@DataJpaTest` (repositories/queries), `@JsonTest` (Jackson serialization). Reserve `@SpringBootTest` strictly for critical end-to-end journeys.
5. **Reuse Testcontainers & shard CI:** Enable singleton/static reusable PostgreSQL/Kafka containers (`withReuse(true)` locally; single shared container per JVM fork in CI), run JUnit 5 tests in parallel (when isolated), and shard tests across parallel CI runners.

---

### Q26: You own an 8-year-old monolith, and leadership wants microservices without stopping feature delivery. How?

Reject a **big-bang rewrite** — it freezes value delivery, duplicates bugs under "Second System Effect", and typically fails before parity. Use the **Strangler Fig Pattern**:

1. **Place a routing facade (API Gateway / Reverse Proxy)** in front of the monolith so callers never hardcode backend topology.
2. **Start with a high-pain, low-coupling seam:** Choose a bounded context with minimal transactional coupling (e.g., Notification, PDF/Reporting, Search), **not** core Billing/Ledger first.
3. **Define an Anti-Corruption Layer (ACL):** Translate monolith domain language into clean APIs/events so legacy schema quirks don't leak into the new service.
4. **Build new features in the new service**, migrate traffic progressively using **shadow/dark reads** (compare responses asynchronously before flipping), and flip routes `5% -> 100%` behind the gateway.
5. **Break DB coupling deliberately:** Replicate read data via CDC/events (Debezium) until the new service owns its own database exclusively. Two services sharing the same mutable tables is a **distributed monolith**, not microservices.

---

### Q27: You are the Tech Lead and production goes down at 3:00 AM with errors spiking. What do you do in the first 30 minutes?

Your single KPI during an active SEV-1 outage is **MTTR (restore service)** — **not** finding the ultimate root cause.

| Time Window | Action Plan |
| :--- | :--- |
| **0–5 min (Stabilize & Triage)** | Declare incident bridge, assign **Incident Commander (IC)** vs **Comms Lead** vs **Debuggers**, check golden dashboards (global vs one region/AZ/endpoint), post initial internal status update. |
| **5–15 min (Mitigate fast)** | Correlate spike start timestamp with **recent deployments, config pushes, feature flags, DB migrations, or upstream partner outages**. If correlated: **roll back immediately / kill-switch the flag / shed non-critical load** (rate-limit or disable expensive features). |
| **15–25 min (Isolate & Protect)** | If no recent change, isolate failing dependency (trip circuit breaker, scale replicas if CPU/mem starved, failover unhealthy AZ, stop runaway cron/batch job). Keep capturing diagnostic snapshots (thread dump/heap/logs) *before* restarting pods. |
| **25–30 min (Verify & Communicate)** | Confirm `5xx` rate and `p99` latency recovered across full SLO window. Publish status update with impact scope and next check-in time. Schedule **blameless post-mortem** with concrete preventive action items (never rush fixes at 3:30 AM once green). |

---

## 5. Concurrency, Caching, Traffic Cliffs & Partial Failure (Q28–Q37)

### Q28: Your API works for 1 user and 100 users, yet at 101 users every single request fails. What is happening?

A **hard concurrency ceiling of 100** exists somewhere on the request path — Tomcat `server.tomcat.threads.max`, HikariCP `maximumPoolSize`, upstream `PoolingHttpClientConnectionManager` `maxTotal`, a Java `Semaphore(100)`, database `max_connections=100`, or an API gateway rate limit.

**Why "every single request" can fail at 101 (cascading collapse):**
- When request 101 arrives, it queues waiting for a free slot. As more requests arrive faster than slots free up (ρ ≥ 1 under queueing theory), **queue wait time explodes toward infinity**.
- Every queued request eventually exceeds `connectionTimeout` / client timeout, **retries**, doubles arrival rate, and causes even the first 100 requests to time out behind locked/slow DB resources (metastable failure).

**Principal fix:**
1. **Audit end-to-end pool math** using Little's Law: `Concurrency = RPS × Latency (sec)`. For example, 500 RPS at 200ms avg latency requires `500 × 0.2 = 100` concurrent threads/slots.
2. **Don't blindly increase HikariCP to 500!** Optimal DB pool size is near `(CPU cores × 2) + effective_spindle_count` (typically **10–30** per DB instance across *all* pods combined, adjusted for lock contention). Bigger DB pools worsen context switching and L1/L2 cache thrashing.
3. **Fail fast with backpressure:** Use **bounded queues** (never unbounded `LinkedBlockingQueue` which hides latency until OOM) and reject excess load immediately with `429 Too Many Requests` / `503 Service Unavailable` + `Retry-After` so the active 100 continue succeeding smoothly.

---

### Q29: You deleted a user's data from the database, and the next day it reappeared. Nobody restored a backup. How?

In distributed systems, **deletes are harder than writes**. Data resurrection happens via **asynchronous shadow copies and replay paths**:
1. **Stale cache / read-through re-hydration:** Another service read the deleted user from Redis before eviction and wrote it back to the DB on its next profile save.
2. **Scheduled ETL / CDC / sync job:** A nightly batch or CRM sync saw the user missing locally, treated it as "new," and re-inserted it from a partner store.
3. **Kafka replay / non-tombstoned compacted topic:** Replaying a log-compacted topic missing a **`null`-value tombstone** re-materializes the deleted user record into the DB projection.
4. **Replication lag / dual-write race:** An in-flight update arrived *after* the hard delete and did an `INSERT ... ON CONFLICT DO UPDATE` (upsert).

**Durable deletion architecture:**
- Broadcast an immutable **`UserDeletedEvent`** (containing `userId` and `deletedAt`) to all owning services, search indices, and caches — plus emit a **Kafka tombstone** (`key = userId, value = null`) on compacted topics.
- Maintain a **minimal deletion ledger / suppression list** (`user_id_hash`, `deleted_at`) so sync jobs and delayed events refuse to resurrect deleted entities.
- For GDPR "Right to be Forgotten" across immutable backups/event logs, use **crypto-shredding**: encrypt each user's PII with a unique per-user DEK stored in a key vault; deleting the key renders every historical backup and Kafka segment permanently unreadable.

---

### Q30: The server is running, CPU is near 0%, memory looks healthy — yet it is not responding to a single request. What do you check first?

**Take a thread dump immediately** (`jcmd 1 Thread.print -l` or `jstack -l 1`). Low CPU + healthy heap + zero throughput means **every request-handling thread is blocked/waiting, not executing**:

| Thread Dump Signature | Root Cause | Fix |
| :--- | :--- | :--- |
| 200 Tomcat threads in `TIMED_WAITING` at `HikariPool.getConnection` | **DB connection pool exhaustion** (slow query, leaked connection, or external HTTP inside `@Transactional`) | Set `leak-detection-threshold`, move I/O out of transactions, tune query/pool |
| 200 Tomcat threads in `RUNNABLE` at `SocketInputStream.socketRead0` | **Missing socket/read timeout** to a hung downstream API (Java `RUNNABLE` includes blocking OS I/O syscalls!) | Enforce explicit `connectTimeout` and `readTimeout` on every HTTP client |
| `Found one Java-level deadlock:` | **Classic lock ordering inversion** or `synchronized` cycle | Lock in canonical global order or migrate to `tryLock(timeout)` |
| Tomcat acceptor stuck / `Too many open files` | **OS file descriptor (`ulimit -n`) or ephemeral port exhaustion** | Fix unclosed streams/clients (`try-with-resources`), raise `nofile` limit |
| Virtual Threads (Java 21) hung at `Object.wait` | **Carrier thread pinning** inside `synchronized` blocks during blocking I/O (mitigated in JDK 24 JEP 491) | Replace `synchronized` around I/O with `ReentrantLock` |

**Defense-in-depth:** Never ship an HTTP client (`RestClient`, `WebClient`, `Feign`, `OkHttp`) using infinite default timeouts, and isolate slow dependencies behind **Resilience4j Bulkhead + CircuitBreaker** so one hung vendor cannot consume all Tomcat threads.

---

### Q31: You added a database index to speed up one query, and the entire application slowed down. Why?

Indexes are **not free** — they trade write throughput, memory, and storage for read speed:

1. **DDL table locking during creation:** Running plain `CREATE INDEX` in PostgreSQL takes a `SHARE` lock, **blocking all concurrent `INSERT`/`UPDATE`/`DELETE`** until the entire index finishes building (minutes to hours on large tables). Use `CREATE INDEX CONCURRENTLY` in PostgreSQL (or `ALGORITHM=INPLACE, LOCK=NONE` in MySQL 8 InnoDB).
2. **Write amplification & B+Tree page splits:** Every `INSERT`, `DELETE`, and non-HOT `UPDATE` must locate and mutate the new B+Tree index page, write extra WAL/redo bytes, and trigger **random disk I/O + B+Tree page splits** when keys are non-monotonic (e.g., UUIDv4).
3. **Buffer pool eviction:** An oversized index steals precious InnoDB Buffer Pool / Postgres `shared_buffers` RAM, evicting hot table pages and driving up disk cache-miss rates globally.
4. **Query planner regression:** A new index with skewed statistics can trick the optimizer into choosing an inferior index scan + random heap lookups instead of a sequential or better composite index scan.

**Rule of thumb:** Audit `pg_stat_user_indexes` (`idx_scan = 0`) and remove unused/redundant indexes (e.g., `(a)` is redundant if `(a, b)` already exists because of the leftmost-prefix rule). Always run `EXPLAIN (ANALYZE, BUFFERS)` before and after.

---

### Q32: Two users click "Buy" on the last item at the exact same millisecond, and both get `200 OK`. Who gets the product?

Neither user should — that's a classic **Time-of-Check-to-Time-of-Use (TOCTOU) / lost update** race condition under default `READ COMMITTED` isolation:
- Thread A runs `SELECT stock FROM inventory WHERE id = 1` → sees `1`.
- Thread B runs `SELECT stock FROM inventory WHERE id = 1` → also sees `1` (MVCC snapshot).
- Both compute `1 - 1 = 0` in Java and execute `UPDATE inventory SET stock = 0 WHERE id = 1`. Both commit successfully → **oversold by 1**!

| Concurrency Strategy | SQL / Mechanism | Best Fit & Trade-Off |
| :--- | :--- | :--- |
| **Atomic Conditional Update** (Best for counters) | `UPDATE inventory SET stock = stock - 1 WHERE id = ? AND stock >= 1` | Single round-trip, row X-lock held only microseconds; check `affectedRows == 1` |
| **Optimistic Locking (`@Version`)** | `UPDATE ... SET stock = ?, version = version + 1 WHERE id = ? AND version = ?` | Great for low contention; throws `ObjectOptimisticLockingFailureException` under flash-sale hot rows (retry storm) |
| **Pessimistic Locking (`SELECT ... FOR UPDATE`)** | Acquires exclusive row lock upfront for the TX duration | Needed for complex multi-row invariants; serializes hot-item access and risks deadlocks if ordering varies |

```java
@Service
public class InventoryReservationService {
    private final JdbcTemplate jdbcTemplate;

    public InventoryReservationService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean tryReserve(long productId, int quantity) {
        // Atomic inside InnoDB / PostgreSQL row exclusive lock; zero TOCTOU window
        int updated = jdbcTemplate.update(
            "UPDATE inventory SET stock = stock - ? WHERE product_id = ? AND stock >= ?",
            quantity, productId, quantity
        );
        return updated == 1; // Exactly one concurrent buyer wins; losers return 409 Conflict
    }
}
```

---

### Q33: Your Java code takes 10ms, your database query takes 5ms, yet the API takes 3 seconds. Where did the other 2,985ms go?

**It was spent waiting, not working.** Method-level profilers and SQL query timers only measure *active execution time*, completely hiding **queueing and infrastructure overhead**:
- **Application queue wait:** Sitting in Tomcat's `acceptCount` queue waiting for a busy worker thread.
- **Connection acquisition wait:** Sitting inside `HikariPool.getConnection()` (remember: query timer starts *after* acquiring the connection!).
- **Network / connection setup:** DNS lookup, TCP 3-way handshake, TLS handshake on unpooled clients, or cross-AZ/cross-region hops.
- **JVM Stop-The-World (STW) pauses:** GC safepoint pauses freeze all threads simultaneously (a 1s GC pause makes every concurrent 15ms call look like 1,015ms!).
- **API Gateway / Ingress / Proxy buffering:** Reverse proxy queueing, slow mobile client uploading request body (reading body delays controller entry), or thread-pool lock contention / synchronized blocks.

**How to prove where time went:** Instrument **boundary spans** (Ingress → Tomcat filter → `hikaricp_connections_acquire_seconds` → SQL execute → serialization → response write) with OpenTelemetry + GC logs. Subtract child span duration from parent span duration: the gap immediately reveals which queue consumed 2,985ms.

---

### Q34: You added a cache to reduce database load, and database load actually went *up*. How is that possible?

Four classic caching failure modes can amplify DB traffic beyond uncached baseline:

1. **Cache Stampede (Thundering Herd):** A hot key expires (or 10,000 keys seeded by a batch share identical `TTL = 3600s` — **Cache Avalanche**). All concurrent requests miss simultaneously and fire identical expensive queries at the DB.
2. **Cache Penetration:** Malicious or buggy traffic queries non-existent IDs (`id = -999`). Every request misses the cache and hits the DB.
3. **Cold-start / eviction thrash:** Too-small cache `maxmemory` evicts hot keys continuously, paying **both** cache RTT overhead **and** full DB query cost (worse than no cache!).
4. **Over-aggressive invalidation / retry loops:** Writing on a hot aggregate clears the cache key every 100ms, or cache timeouts trigger synchronous DB fallback during a Redis blip (retry storm).

**Defenses:**
- **TTL Jitter:** `ttl = baseTtl + random(0, 0.2 * baseTtl)` spreads expirations smoothly over time.
- **Single-Flight / Request Coalescing:** Only **one** thread fetches from the DB per missing key (`ConcurrentHashMap` future locally or Redis mutex lock globally); other concurrent callers wait briefly or serve slightly stale data (**stale-while-revalidate / probabilistic early expiration**).
- **Negative caching + Bloom Filter:** Cache explicit `NOT_FOUND` tombstones with short TTL (e.g., 30–60s) or reject impossible keys upfront with a Bloom filter.

```java
import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;

public final class CacheTtl {
    private CacheTtl() {}

    public static Duration withJitter(Duration base, double jitterRatio) {
        long baseMillis = base.toMillis();
        long extraMillis = (long) (baseMillis * jitterRatio * ThreadLocalRandom.current().nextDouble());
        return Duration.ofMillis(baseMillis + extraMillis);
    }
}
```

---

### Q35: A Kafka message was produced once, yet your service processed it 3 times and sent the customer 3 emails. Why?

Kafka's default consumer delivery guarantee is **at-least-once**, not exactly-once. Even if the producer sent the record once:
1. Consumer polls message `offset = 42`, sends the email via SMTP/SES, then **crashes or triggers a rebalance** (e.g., exceeded `max.poll.interval.ms`) *before* committing offset `43`.
2. Another consumer takes over the partition, resumes from the last committed offset (`42`), and sends the email a second (and third) time.
3. Kafka's EOS (`isolation.level=read_committed` + transactions) covers **Kafka-to-Kafka** read-process-write only — it **cannot** wrap an external SMTP/REST email provider.

**Fix — Idempotent Consumer (Inbox / Deduplication Table):**
1. Extract a unique `messageId` (or deterministic key `eventType + ":" + orderId`).
2. Before calling the email provider, atomically claim the message in your DB using `INSERT ... ON CONFLICT DO NOTHING` on a unique-indexed `processed_messages` table (transitioning `PENDING -> SENT` with a lease/timeout for crash recovery, or using the external email provider's own `Idempotency-Key` header if supported).
3. Duplicate redeliveries see `0 rows inserted` (already `SENT`) and skip straight to offset commit.

```sql
CREATE TABLE processed_messages (
    message_id   VARCHAR(128) PRIMARY KEY,
    status       VARCHAR(16)  NOT NULL, -- 'IN_PROGRESS', 'SENT'
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Atomic deduplication claim (returns 1 row only for the first consumer)
INSERT INTO processed_messages (message_id, status)
VALUES ('email:order-98123:confirmed', 'IN_PROGRESS')
ON CONFLICT (message_id) DO NOTHING
RETURNING message_id;
```

---

### Q36: A production bug appears *only* on Mondays after 9:00 AM. What would you check?

Calendar-correlated bugs combine **idle weekend decay** with a **sudden traffic cliff**:

1. **Stale/dropped idle connections:** Firewalls, NAT gateways, or MySQL `wait_timeout` silently sever idle TCP sockets over the quiet weekend. At 9:00 AM Monday, pooled connections fail with `Communications link failure` / `Broken pipe` until recycled. **Fix:** Configure HikariCP `maxLifetime` shorter than DB/NAT idle timeout and enable `keepaliveTime` (e.g., 2 minutes).
2. **Cold / expired caches:** 24-hour or 48-hour TTLs expire across Saturday–Sunday; Monday 9:00 AM login wave triggers a simultaneous **cache stampede** (Q34). **Fix:** TTL jitter + scheduled pre-warming before peak.
3. **Weekend batch side effects:** Large weekend ETL/bulk deletes create PostgreSQL **dead tuples / bloat** or stale optimizer statistics until `autovacuum`/`ANALYZE` catches up, flipping query plans from Index Scan to Seq Scan.
4. **Autoscaler lag & JVM warmup:** Pods scaled down to minimum replicas on Sunday night hit Monday's burst simultaneously with cold C2 JIT and slow pod boot times. **Fix:** Predictive **scheduled HPA scaling** at 08:30 AM Monday.
5. **Weekly cron collision / timezone bugs:** Overlapping weekly reports or DST/UTC weekday boundary bugs (`DayOfWeek.MONDAY` edge conditions).

Compare Monday 08:50–09:15 metrics directly against Tuesday–Friday in Prometheus/Grafana and check DB `pg_stat_activity` + HikariCP timeouts.

---

### Q37: Your logs say the request succeeded, your database says it succeeded, yet the user says it failed. Who is right?

**Both are right.** This is the real-world manifestation of the **Two Generals' Problem** over unreliable networks:
1. Client sends `POST /payments` → LB → Spring Boot executes, commits the DB row, logs `200 OK`, and writes bytes to the socket.
2. Somewhere on the return path (app-to-LB timeout, LB-to-client idle drop, NAT reset, or mobile tunnel drop), the response is **lost** or arrives after the **client's read timeout** expired.
3. The server genuinely succeeded; the client genuinely observed failure (and knows **only** that outcome is *unknown*, never *failed*!).

**Principal architecture fix (Never leave ambiguous writes):**
- **Mandatory `Idempotency-Key`:** Client generates a UUID per user intent and sends it on retry. If the server already committed that key, it returns the **stored original `200 OK` response body** instead of double-charging or throwing `409`.
- **Align timeouts cleanly:** Server write timeout < LB timeout < Client timeout (or propagate deadlines as in Q17) so callers don't disconnect milliseconds before commit responses travel back.
- **Explicit reconciliation/polling endpoint:** For non-idempotent/async actions, return `202 Accepted` + `GET /payments/{id}` so clients safely query authoritative server state on timeout ("Check status before retrying").

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Spring Boot Scenarios (5–10 Yrs) Interviews

### 1. The Four-Step "Senior Framing" Strategy

In the first 60 seconds of any scenario answer, frame the problem like a Principal Engineer before jumping to annotations or framework names:

1. **Core Physical Invariant:** State what *cannot* be violated before proposing components (e.g., *"A local ACID transaction cannot span an external payment gateway or MongoDB"*, *"Kafka only orders within a single partition"*, *"A payment must never be captured without a durable intent record"*).
2. **Hardware & Capacity Physics:** Anchor the diagnosis in numbers — Little's Law (`L = λ × W`), HikariCP pool sizing (`(CPU × 2) + spindles`), JVM memory regions (`Heap` vs `Metaspace` vs container `cgroup` RSS), and B+Tree page/lock costs (`200M` rows × random page splits).
3. **Partial Degradation & Failure Boundaries:** Call out what happens when the network lies, replicas lag, consumers rebalance, or pods lose power *between* two lines of code (timeouts, retries, idempotency, dual-write gaps, out-of-order delivery).
4. **Day-2 Operations & Observability:** Close every answer with how you *prove* it in production (`jcmd`, flamegraphs, RED/USE SLO burn rates, trace critical paths, reconciliation jobs, feature-flag cohort slicing, instant rollback).

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just increase the HikariCP pool size from 10 to 200 to fix the failure at user 101?"
* **Junior/Mid Answer:** *"Yes, bumping `maximum-pool-size` to 200 lets all 101+ concurrent users get a DB connection immediately and stops the timeouts."*
* **Principal Rebuttal:**
  > *"Increasing HikariCP blindly makes outages worse. Every active PostgreSQL/MySQL connection competes for CPU cores, L1/L2 caches, disk IOPS, and row locks. Once active connections exceed roughly `(cores × 2) + spindles` across all pods combined, context-switching and lock thrashing collapse total throughput while RAM grows (~5–10 MB per PostgreSQL backend). The real fix is removing external HTTP I/O from `@Transactional`, fixing slow queries, adding bounded queues + `429`/`503` backpressure, and sizing via Little's Law."*

#### Trap 2: "Just annotate the checkout method with `@Transactional` so if the payment fails, everything rolls back cleanly."
* **Junior/Mid Answer:** *"Putting `@Transactional` on `placeOrder()` guarantees atomicity between saving the order and charging the payment gateway."*
* **Principal Rebuttal:**
  > *"`@Transactional` only rolls back your local JDBC connection — it cannot un-charge a remote payment gateway. Worse, holding a HikariCP connection open during a 2-second HTTPS payment call starves the entire service under load. You must persist the order `PENDING` in a fast local transaction, release the connection, invoke the gateway outside the transaction with an `Idempotency-Key`, transition `PENDING -> PAID` with a guarded `UPDATE`, and backstop edge crashes with a settlement reconciliation job."*

#### Trap 3: "We added `enable.idempotence=true` and Kafka transactions, so our email-sending consumer is guaranteed exactly-once now."
* **Junior/Mid Answer:** *"With Kafka EOS enabled, duplicate messages are impossible so customers will only ever receive one email."*
* **Principal Rebuttal:**
  > *"Kafka EOS (`read_committed` + transactional producer) strictly covers **Kafka-to-Kafka** pipelines. It cannot enroll an external SMTP/SES server or REST API in a two-phase commit. If the consumer sends the email and crashes before committing the offset (or exceeds `max.poll.interval.ms`), Kafka **will** redeliver the record. External side effects require an idempotent inbox/deduplication ledger in the database (or provider-side idempotency keys)."*

#### Trap 4: "We use `AbstractRoutingDataSource` with a `ThreadLocal` tenant ID, and our code passed unit tests. Is it production-ready?"
* **Junior/Mid Answer:** *"Yes, setting `ThreadLocal` in a servlet filter and looking it up in `determineCurrentLookupKey()` safely isolates all 50 tenants."*
* **Principal Rebuttal:**
  > *"Unit tests run on a fresh thread and miss three catastrophic multi-tenant failures: (1) Tomcat reuses threads, so without `TenantContext.clear()` in a `finally` block (plus `setLenientFallback(false)`), Tenant B can read Tenant A's DB after an exception; (2) `@Async` and `CompletableFuture` drop `ThreadLocal` unless explicitly bridged via `TaskDecorator` or Java 21 `ScopedValue`; and (3) 50 tenants × 10 pool connections × 6 pods = 3,000 open DB connections, exhausting DB memory unless capped or fronted by PgBouncer/RDS Proxy."*

#### Trap 5: "CPU is 100% on one pod — just kill the pod and let Kubernetes reschedule it."
* **Junior/Mid Answer:** *"Deleting the pod fixes the alert immediately and Kubernetes brings up a fresh healthy replica in seconds."*
* **Principal Rebuttal:**
  > *"Killing it first destroys the forensic evidence and invites an instant recurrence if the trigger is a hot Kafka key, L4 HTTP/2 pin, or poison request looping back to another pod. Capture evidence first (`top -H -p 1`, two spaced `jcmd Thread.print -l` dumps matching hex `nid`, GC stats, and a 15-second `async-profiler` CPU flamegraph), then drain or isolate the pod from `Service` traffic while preserving it for analysis if needed."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **2:00 AM Crash** | *"Probably a memory leak in the scheduled job; I'll bump `-Xmx`."* | Distinguishes Hibernate 1st-level cache retention, `OFFSET` `O(n^2)` scan, and container cgroup RSS vs `-Xmx`; fixes with keyset pagination + bounded chunks + `HeapDumpOnOutOfMemoryError`. |
| **Boot 2 → Boot 3** | *"Fix compile errors and change `javax` to `jakarta`."* | Stages Java 17 → Boot 2.7 → Boot 3.x with OpenRewrite; specifically flags Security 6 deny-by-default `/error` dispatch (`403`), Hibernate 6 SQM strictness, and sequence `allocationSize` changes. |
| **200M-Row Rename** | *"Run `ALTER TABLE` during a quiet weekend maintenance window."* | Zero-downtime 5-step Expand-and-Contract with dual-writes, throttled keyset backfill, `NOT VALID` + `VALIDATE CONSTRAINT`, or `gh-ost` / `pt-online-schema-change`. |
| **Pod Traffic Skew** | *"Check Kubernetes `Service` YAML selector labels."* | Diagnoses L4 TCP keep-alive / HTTP/2 multiplexing pin; proposes Envoy/Linkerd L7 per-request LB, headless service + client-side LB, or `maxConnectionAge` recycling. |
| **Server Up, Zero Responses** | *"Check logs and maybe add more replicas."* | Pulls thread dump first to distinguish DB pool wait (`TIMED_WAITING`), hung HTTP `socketRead0` (`RUNNABLE`), Java deadlocks, FD exhaustion, or Virtual Thread carrier pinning. |
| **Cache Raised DB Load** | *"Redis must be down or misconfigured."* | Calls out synchronized TTL Stampede/Avalanche, cache penetration, eviction thrash; applies TTL jitter, single-flight coalescing, negative caching, and Bloom filters. |
| **Logs = OK, User = Failed** | *"Probably a bug in the frontend or browser cache."* | Recognizes the Two Generals' partial-failure window where commit succeeded but response dropped; enforces client `Idempotency-Key` with stored responses and aligned hop timeouts. |
| **3:00 AM SEV-1** | *"Tail the logs and start debugging the stack trace immediately."* | Prioritizes MTTR over RCA: assigns IC/comms roles, checks recent deploy/flag correlation, rolls back fast, captures snapshots before restart, runs blameless post-mortem later. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [Spring Boot Advanced](/technical-knowledge/spring/spring-boot-advanced)
- [Kubernetes Graceful Shutdown](/technical-knowledge/spring/kubernetes-graceful-shutdown-zero-downtime)
