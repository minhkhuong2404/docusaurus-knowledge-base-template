---
id: citi-java-developer-interview-questions
title: "Citi Senior Java Developer Interview | 6 Yrs | All 4 Rounds"
description: "Comprehensive principal-level Q&A summary of Citi Java Developer interview experience from GenZ Career."
tags:
  - java
  - spring-boot
  - interview-experience
  - citi
---

# Citi Senior Java Developer Interview | 6 Yrs | All 4 Rounds

This guide captures a complete, real-world **Senior Java Developer** interview experience at **Citi** for a candidate with ~6 years of experience in Java, Spring Boot, Microservices, Kafka, and SQL, sourced from **Citi Senior Java Developer Interview | 6 Yrs | All 4 Rounds** (Duration: 11m 6s).

Each question has been expanded to **Principal Engineer depth**—covering JVM internals, Spring proxy mechanics, JDBC connection pool physics, distributed consistency, Java 17/21 code patterns, and banking-grade production trade-offs.

---

## Interview Process & Rounds Overview

The candidate applied directly through the **Citi Careers Portal**. After a brief non-technical recruiter screen (verifying total experience, tech stack, notice period, and willingness to work hybrid), **all 4 interview rounds completed in approximately two weeks**, followed by document submission, background verification (BGV), and an offer for the Senior Java Developer role.

| Stage | Round Name | Format & Duration | Panel / Platform | Focus Areas |
|:---|:---|:---|:---|:---|
| **Screen** | Recruiter Screening | Phone call (10–15 min) | Citi Recruiter | Experience, stack, notice period, hybrid readiness (no technical questions) |
| **Round 1** | Karat Technical Round | Technical Q&A + Live Repo Coding (40–45 min coding) | Karat (3rd-party platform) | Core Java concurrency, Spring bean thread safety, pre-written Card Account Manager repo (bug fix + new feature) |
| **Round 2** | Citi Team Technical Round | Deep-dive + Live IDE Coding (~60 min) | 2 Developers + 1 Manager | Project architecture, Spring Boot internals, AOP/Security, `@Transactional`, JPA N+1, Java 21 Virtual Threads, `CompletableFuture`, Streams & DSA |
| **Round 3** | Techno-Managerial Round | Scenario & Design (~45 min) | Senior Manager | Banking system design (idempotent fund transfer, real-time card alerts), production latency triage, leadership/behavioral |
| **Round 4** | HR Discussion | Final Alignment Call (15–20 min) | HR Partner | Current/expected CTC, notice period, 3-day/week hybrid model, competing offers, BGV & offer |

---

## 1. Round 1 — Karat Technical Round (Core Java, Concurrency & Pre-Written Repo Coding)

*Note: Karat is a third-party technical interviewing service frequently used by global banks like Citi to run standardized first-round technical assessments.*

### Q1: What is the difference between `HashMap` and `ConcurrentHashMap`?

**Short Answer:** `HashMap` is not thread-safe and allows one `null` key plus multiple `null` values. `ConcurrentHashMap` is thread-safe, disallows both `null` keys and `null` values, and provides high concurrency by avoiding whole-map locking.

**Principal Under-the-Hood Mechanics:**

- **`HashMap` Failure Modes Under Concurrency:** Concurrent structural mutations can cause lost updates, inconsistent `size` tracking, and corrupted bucket chains (in Java 7, concurrent resize even caused circular linked lists and infinite 100% CPU loops; Java 8+ eliminated the resize loop by preserving node order via bit-split chains, but lost writes and torn reads still occur).
- **`ConcurrentHashMap` (Java 8+ Architecture):**
  - Java 7 used **segmented locking** (`Segment[]` extending `ReentrantLock`, default concurrency level 16).
  - **Java 8+ removed `Segment` locking entirely** and switched to a flat `Node<K,V>[] table` using:
    1. **Lock-free reads (`get`):** Traverse `volatile` table references and `volatile` `Node.val` / `Node.next` links—zero locks acquired on read.
    2. **CAS insertion for empty buckets:** Uses `Unsafe.compareAndSwapObject` (via `VarHandle` / `Unsafe` intrinsics) to insert the head node when `tabAt(tab, i) == null`.
    3. **`synchronized` on the bucket head node:** On hash collision, locks *only* that single bin's first node (not the whole map and not an entire segment), giving bin-level write parallelism.
  - **Treeification:** When a bucket exceeds `TREEIFY_THRESHOLD` (8) *and* the table capacity is at least `MIN_TREEIFY_CAPACITY` (64), it converts to a red-black tree (`TreeBin`) backed by an internal reader-writer lock state so concurrent reads stay fast even during rotations.
  - **Striped `size()` Counter:** Maintains `baseCount` plus a `CounterCell[]` array (similar to `LongAdder`) to avoid single-cache-line false sharing and contention on writes. `size()` and `mappingCount()` are therefore **weakly consistent approximations**, not linearizable snapshots.
- **Why `null` Keys and `null` Values Are Forbidden:** In a concurrent map, `map.get(k) == null` is ambiguous—does `k` not exist, or was it explicitly mapped to `null`? In a non-concurrent `HashMap`, you can call `containsKey(k)` safely afterward; in a concurrent map, another thread can mutate the map *between* `get()` and `containsKey()`, creating a check-then-act race. Doug Lea explicitly forbade `null`s to eliminate that ambiguity.

| Dimension | `HashMap` | `ConcurrentHashMap` (Java 8+) | `Collections.synchronizedMap` |
|:---|:---|:---|:---|
| **Thread Safety** | Not thread-safe | Thread-safe | Thread-safe (coarse lock) |
| **Lock Granularity** | None | Lock-free reads, CAS empty bins, per-bin `synchronized` | Single mutex over entire map |
| **Null Keys / Values** | 1 `null` key, many `null` values | Forbidden (`NullPointerException`) | Allowed (delegates to backing map) |
| **Iterator Semantics** | Fail-fast (`ConcurrentModificationException`) | Weakly consistent (never throws CME, reflects *some* updates) | Fail-fast (requires manual `synchronized(map)`) |
| **Compound Ops (`putIfAbsent`, `compute`)** | Non-atomic | Atomic per key (`compute` holds bin lock) | Requires external lock |

> **Production Gotcha:** Calling `ConcurrentHashMap.computeIfAbsent(k, mappingFn)` executes `mappingFn` **while holding the bin lock**. If `mappingFn` does I/O (DB/HTTP) or recursively calls `computeIfAbsent` on another key in the same map (or hash-colliding bin), it can block other threads on that bucket or **deadlock** in Java 8 (Java 9+ throws `IllegalStateException: Recursive update` for self-same bin, but cross-bin cycles remain possible).

---

### Q2: What is the difference between `synchronized` and `ReentrantLock`?

**Short Answer:** `synchronized` is a JVM keyword providing intrinsic monitor locks with automatic acquisition and release. `ReentrantLock` is a `java.util.concurrent.locks.Lock` implementation backed by `AbstractQueuedSynchronizer` (AQS), offering try-lock timeouts, interruptible acquisition, fairness policies, and multiple condition variables—at the cost of mandatory manual `unlock()` inside a `finally` block.

**Principal Under-the-Hood Mechanics:**

- **`synchronized` (JVM Monitor / `monitorenter` & `monitorexit`):**
  - Stored via the object header's Mark Word (HotSpot). Historically escalated from *Biased Locking* (deprecated in Java 15, removed by default) → *Lightweight Lock* (CAS stack lock record) → *Heavyweight Lock* (OS mutex / `ObjectMonitor` via futex).
  - Bytecode guarantees `monitorexit` executes on normal return *and* exceptional exit via a compiler-generated exception table handler.
  - Supports **one** implicit wait set (`wait()` / `notify()` / `notifyAll()`).
- **`ReentrantLock` (AQS + `LockSupport.park()`):**
  - Maintains a `volatile int state` (0 = unlocked, `≥ 1` = hold count for reentrancy) and a CLH-style FIFO wait queue.
  - **Fair vs. Non-Fair Mode:** Default is **non-fair** (`new ReentrantLock(false)`). A newly arriving thread attempts CAS immediately ("barging"), eliminating expensive context switches and maximizing throughput. Fair mode (`new ReentrantLock(true)`) strictly honors FIFO queue order, preventing starvation but reducing throughput dramatically under high contention due to forced park/unpark cycles.
  - **Java 21 Virtual Threads Consideration:** Prior to Java 24 (JEP 491), blocking inside a `synchronized` block **pins** the Virtual Thread to its OS carrier thread. `ReentrantLock` does *not* pin the carrier thread, making it the preferred mutex when guarding I/O or potentially blocking critical sections on Java 21.

```java
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public final class AccountDebitGuard {

    private final ReentrantLock lock = new ReentrantLock(false); // non-fair default for throughput

    public boolean tryExecuteWithTimeout(Runnable criticalSection, long timeoutMs) {
        boolean acquired = false;
        try {
            acquired = lock.tryLock(timeoutMs, TimeUnit.MILLISECONDS);
            if (!acquired) {
                return false; // fail fast instead of piling up blocked threads
            }
            criticalSection.run();
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // restore interrupt flag
            throw new IllegalStateException("Interrupted while waiting for account lock", e);
        } finally {
            if (acquired) {
                lock.unlock();
            }
        }
    }
}
```

| Feature | `synchronized` | `ReentrantLock` |
|:---|:---|:---|
| **Lock Release** | Automatic (normal & exception exit) | Manual (`finally { lock.unlock(); }`) |
| **Timed / Non-blocking Acquire** | Not supported | `tryLock()` / `tryLock(timeout, unit)` |
| **Interruptible Wait** | Not supported | `lockInterruptibly()` |
| **Fairness Policy** | Non-fair only | Configurable (`fair = true/false`) |
| **Condition Variables** | Single (`wait`/`notify`) | Multiple (`newCondition()` — e.g., `notFull` / `notEmpty`) |
| **Java 21 Virtual Thread Pinning** | **Pins carrier thread** on blocking inside monitor | **Unmounts cleanly** (no pinning) |
| **Heap / GC Overhead** | Zero extra allocation | One `ReentrantLock` + AQS node objects per contender |

> **Subtle Bug Watch:** Never write `lock.lock()` *inside* the `try` block paired with an unconditional `finally { lock.unlock(); }` when using `tryLock` or `lockInterruptibly`. If acquisition throws or returns `false`, calling `unlock()` throws `IllegalMonitorStateException` and masks the original exception. Always track `boolean acquired` (or call `lock.lock()` immediately *before* `try`).

---

### Q3: Spring beans are singleton by default—are they thread-safe?

**Short Answer:** **No.** Singleton scope in Spring means *one bean instance per Spring `ApplicationContext` (container)*—it says **zero** about thread safety. (It also differs from the GoF Singleton pattern, which enforces one instance per `ClassLoader`.)

**Principal Reality in Production:**

- When 500 concurrent HTTP requests hit a `@RestController` or `@Service`, Tomcat's worker pool dispatches all 500 threads onto the **exact same bean instance** simultaneously.
- Every thread gets its own **JVM stack frame** (local variables and method parameters are naturally isolated), but **instance fields live on the heap** and are shared across all threads.
- **How to Make Spring Singletons Thread-Safe:**
  1. **Preferred: Keep them strictly stateless.** Inject only other stateless singletons or thread-safe infrastructure beans (`DataSource`, `JdbcTemplate`, `KafkaTemplate`, `RestClient`). Pass per-request state via method parameters or immutable Java `record` DTOs.
  2. **If state is truly required:** Use `Atomic*` classes, `ConcurrentHashMap`, `ReentrantLock`, or immutable snapshots via `AtomicReference`.
  3. **Avoid unsafe shared libraries as fields:** Classic offenders include `SimpleDateFormat` (use `DateTimeFormatter`, which is immutable and thread-safe), `HashMap`, mutable caches, or `StringBuilder`.
  4. **Careful with `ThreadLocal`:** If used for request context (like correlation IDs or tenant IDs), *always* clear it in a `finally` block (servlet filter / interceptor), because Tomcat reuses worker threads—leaking `ThreadLocal` data causes both **memory leaks** and **cross-customer data exposure** (a catastrophic banking vulnerability!).

```java
// BAD: Shared mutable instance field in a singleton @Service -> race condition + data leak
@Service
public class UnsafeTransferService {
    private String currentCustomerId; // DANGER: overwritten by concurrent requests!
    private int requestCount = 0;     // DANGER: non-atomic read-modify-write!

    public void process(String customerId) {
        this.currentCustomerId = customerId;
        this.requestCount++;
        // Thread B overwrites currentCustomerId before Thread A audits it
    }
}

// GOOD: Stateless singleton with explicit method arguments and atomic metrics
@Service
public class SafeTransferService {
    private final AtomicLong requestCount = new AtomicLong();

    public TransferReceipt process(TransferCommand command) {
        long seq = requestCount.incrementAndGet();
        // Per-request state stays on the thread stack or immutable TransferCommand record
        return new TransferReceipt(command.customerId(), seq);
    }
}
```

---

### Q4: Coding Task — Pre-Written Card Account Manager Project (40–45 min)

**What Happened in the Round:** Unlike blank-slate algorithm tests, Karat provided an **existing small codebase** modeled on a banking domain (**Card Account Manager**). The real challenge was **time pressure (40–45 minutes)**:

- **Part 1 (Bug Fix):** One or more unit tests were failing. The candidate had to diagnose and fix the defect in production code **without modifying the existing test suite**.
- **Part 2 (Feature Extension):** Add a new feature and handle several additional edge-case requirements while keeping all existing and new tests green.

**Principal Playbook for Pre-Written Repo Coding Rounds:**

1. **Run the test suite FIRST (first 2 minutes):** Execute `mvn test` or `./gradlew test` *before editing a single line*. Record the exact failing test names and assertion diffs—good test names encode the business contract directly (e.g., `shouldRejectWithdrawalWhenCardIsFrozen`, `shouldApplyFeeOnlyOncePerBillingCycle`).
2. **Trace the data flow top-down:** Open the failing test → jump to the service method under test → inspect the domain model/repository. Ignore unrelated boilerplate classes until needed.
3. **Watch for classic banking domain bugs:**
   - **Floating-point precision errors:** Using `double` instead of `BigDecimal` (always use `new BigDecimal("0.01")` or `BigDecimal.valueOf(...)` and compare with `compareTo()`, *never* `equals()`, because `10.0.equals(10.00)` is `false`!).
   - **Boundary & off-by-one bugs:** `amount >= balance` vs `amount > balance` (exact-balance withdrawals should usually succeed), `<` vs `<=` on daily spend limits or date ranges.
   - **State machine ordering:** Updating balance *before* validating card status (`ACTIVE` / `FROZEN` / `CLOSED`) or expiration date.
   - **Null / missing account handling:** Returning `null` instead of throwing domain exceptions or returning `Optional.empty()`.
   - **Collection aliasing:** Returning internal mutable `List` of transactions that callers accidentally mutate.
4. **Part 2 incremental delivery:** Reuse existing helpers, domain exceptions, and constants. Write small, focused helper methods so you can re-run tests every 5 minutes and never run out of time with uncompilable code.

---

## 2. Round 2 — Citi Team Technical Round (Spring Boot Internals, Java 21 & Live Coding)

*Panel: 2 Senior Developers + 1 Manager (~60 minutes). Longest and deepest technical round, ending with live IDE execution.*

### Q5: Explain your current project and what exactly was your contribution.

**What the Interviewer Evaluates:** Ownership clarity, end-to-end architectural fluency, and whether your resume matches hands-on execution.

**Principal Strategy (Under 2 Minutes):**

> **Rule of Thumb:** Every noun you drop in your intro becomes the interviewer's next question—so **intentionally steer the conversation toward your strongest technical areas**.

Use a crisp 4-part narrative (~90–120 seconds):

1. **Business Domain & Scale:** *"I work on our real-time payments processing platform handling ~15M daily transactions with strict 99.99% availability and p99 latency under 180 ms."*
2. **End-to-End Flow:** *"Requests enter via API Gateway → Payment Orchestrator (Spring Boot 3, Java 21) → PostgreSQL ledger + Kafka events → Notification & Settlement services."*
3. **Your Exact Ownership (Use 'I', not 'we'):** *"I personally owned the idempotency engine, transactional outbox publisher, and our HikariCP + JVM tuning that cut p99 latency from 620 ms to 145 ms during peak load."*
4. **One Quantified Trade-off:** *"We chose outbox + CDC over 2PC to avoid locking core ledger rows across downstream broker outages."*

---

### Q6: How does Spring Boot Auto-Configuration work, and what do `@ConditionalOnClass` and `@ConditionalOnMissingBean` do?

**Short Answer:** `@SpringBootApplication` bundles `@EnableAutoConfiguration`, which triggers `AutoConfigurationImportSelector` to load candidate auto-configuration classes from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (in Spring Boot 2.7+/3.x; previously `META-INF/spring.factories`). Each candidate is conditionally evaluated via `@Conditional*` annotations before beans are registered.

**Principal Under-the-Hood Mechanics:**

1. **Bootstrap & Import Discovery:**
   - `@EnableAutoConfiguration` imports `AutoConfigurationImportSelector` (a `DeferredImportSelector`, ensuring **user-defined `@Configuration` classes are processed FIRST** before auto-configurations run).
   - Boot 3 reads `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (plain newline-delimited class names, replacing the slower properties parsing of legacy `spring.factories` and separating auto-configurations from listeners/initializers).
2. **ASM-Based Pre-Filtering (Zero `NoClassDefFoundError`):**
   - Spring Boot reads `META-INF/spring-autoconfigure-metadata.properties` (generated at compile time by `spring-boot-autoconfigure-processor`) to evaluate `@ConditionalOnClass` conditions *before* loading the class into the JVM.
   - Because conditions inspect bytecode metadata via **Spring's embedded ASM reader**, referencing `DataSource.class` when JDBC isn't on the classpath never throws `NoClassDefFoundError`.
3. **Ordering & Condition Evaluation:**
   - Auto-configurations use `@AutoConfiguration(before = ..., after = ...)` (replacing standalone `@AutoConfigureAfter`/`@AutoConfigureBefore` in Boot 3) to control evaluation sequence (e.g., `DataSourceAutoConfiguration` runs *before* `HibernateJpaAutoConfiguration`).
   - Debug exact match/skip decisions at startup with `--debug` or Actuator's `/actuator/conditions` endpoint (`ConditionEvaluationReport`).

**Key Conditional Annotations:**

| Annotation | Behavior | Common Production Pitfall |
|:---|:---|:---|
| `@ConditionalOnClass(Foo.class)` | Activates only if `Foo` is present on the classpath | Using a direct field/return type of `Foo` outside `@ConditionalOnClass` without ASM-safe isolation can trigger classloading errors |
| `@ConditionalOnMissingBean(Foo.class)` | Registers default bean only if no `Foo` bean already exists in the `BeanFactory` | **User beans in custom `@ComponentScan` or manual `@Import`** can interact unexpectedly if placed in another auto-config; always define overrides in regular `@Configuration` classes |
| `@ConditionalOnProperty` | Matches based on `Environment` property value (`havingValue`, `matchIfMissing`) | Silent misconfiguration if typo exists in YAML key and `matchIfMissing = true` |
| `@ConditionalOnWebApplication` | Restricts to `SERVLET` or `REACTIVE` web contexts | Mixing `spring-boot-starter-web` and `spring-boot-starter-webflux` defaults Spring Boot to **SERVLET** mode |

```java
@AutoConfiguration(after = DataSourceAutoConfiguration.class)
@ConditionalOnClass(HikariDataSource.class)
public class CustomAuditAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(AuditPublisher.class)
    public AuditPublisher defaultAuditPublisher(DataSource dataSource) {
        return new JdbcAuditPublisher(dataSource);
    }
}
```

---

### Q7: What is AOP and how does `@PreAuthorize` work?

**Short Answer:** Aspect-Oriented Programming (AOP) modularizes cross-cutting concerns (logging, auditing, transactions, authorization, metrics) outside core business logic. `@PreAuthorize` is a Spring Security method-security annotation that evaluates a SpEL expression *before* the target method executes. Both rely on **runtime proxies**.

**Principal Under-the-Hood Mechanics:**

- **Core AOP Concepts:**
  - **Aspect (`@Aspect`):** Module encapsulating the cross-cutting behavior.
  - **Pointcut (`@Pointcut`):** Predicate matching join points (in Spring AOP, *method executions on Spring beans only*—unlike full AspectJ bytecode weaving).
  - **Advice (`@Before`, `@AfterReturning`, `@AfterThrowing`, `@Around`):** Code executed at matched join points. `@Around` is the most powerful because it wraps `ProceedingJoinPoint.proceed()` and can modify arguments, return values, exceptions, or short-circuit execution.
- **How Proxies Are Built:**
  - Spring Boot 2+/3+ defaults to **CGLIB subclass proxies** (`spring.aop.proxy-target-type=true`) even when interfaces exist; legacy JDK dynamic proxies (`java.lang.reflect.Proxy`) are used only when explicitly configured and an interface is present.
  - **CGLIB Limitations:** Cannot proxy `final` classes, `final` methods, or `private` methods (it overrides methods in a generated subclass).
- **How `@PreAuthorize` Works (Spring Security 6):**
  - Enabled with `@EnableMethodSecurity` (replaces deprecated `@EnableGlobalMethodSecurity(prePostEnabled = true)`).
  - Registers `AuthorizationManagerBeforeMethodInterceptor` backed by `PreAuthorizeAuthorizationManager`.
  - Before invoking the target method, the interceptor builds a `MethodInvocation`, evaluates the SpEL expression (e.g., `@PreAuthorize("hasRole('ADMIN') or #accountId == authentication.name")`) against the `SecurityContextHolder`, and throws `AccessDeniedException` (mapped to HTTP `403 Forbidden`) if denied.
- **Critical Production Gotchas:**
  1. **Self-Invocation Bypass:** Calling `this.restrictedMethod()` from another method inside the *same* class invokes the raw target object directly, **completely bypassing both `@PreAuthorize` and `@Transactional` proxies**!
  2. **Advice Ordering:** When `@PreAuthorize` and `@Transactional` share a method, confirm `@Order` so authorization rejects *before* opening a DB transaction and acquiring a pooled JDBC connection.

```java
@Aspect
@Component
@Order(1)
public class BankingAuditAspect {

    @Around("@annotation(com.citi.audit.AuditedTransfer)")
    public Object auditExecution(ProceedingJoinPoint pjp) throws Throwable {
        long startNanos = System.nanoTime();
        try {
            Object result = pjp.proceed();
            logSuccess(pjp.getSignature().toShortString(), System.nanoTime() - startNanos);
            return result;
        } catch (Throwable ex) {
            logFailure(pjp.getSignature().toShortString(), ex.getClass().getSimpleName());
            throw ex;
        }
    }
}
```

---

### Q8: Method A has `@Transactional` and calls Method B (on another bean) annotated with `@Transactional(propagation = Propagation.REQUIRES_NEW)`. Method B completes, then Method A fails. What gets rolled back?

**Short Answer:** **Only Method A's work is rolled back. Method B's work stays permanently committed.**

**Principal Under-the-Hood Mechanics:**

1. Caller enters `ServiceA.methodA()` through Spring's proxy → `PlatformTransactionManager` acquires **JDBC Connection `C1`**, sets `autoCommit = false`, and binds `C1` to `ThreadLocal` (`TransactionSynchronizationManager`).
2. `ServiceA` calls `ServiceB.methodB()` (on a *different* Spring bean, so it passes through `ServiceB`'s proxy).
3. Seeing `Propagation.REQUIRES_NEW`, Spring **suspends** Transaction A (detaching `C1` from `ThreadLocal` and storing it in a `SuspendedResourcesHolder`).
4. Spring acquires a **brand-new JDBC Connection `C2`** from HikariCP, starts Transaction B (`autoCommit = false`), and executes Method B.
5. Method B returns cleanly → Spring **commits `C2`**, returns `C2` to the pool, and **resumes Transaction A** (re-binding `C1` to `ThreadLocal`).
6. Method A throws an unchecked `RuntimeException` (or `Error`, unless `rollbackFor` includes checked exceptions) → Spring **rolls back `C1`**. Because `C2` is already committed in the database, Method B's row persists (classic use case: **immutable audit logs** and failure tracking).

```java
@Service
public class PaymentService {
    private final LedgerRepository ledgerRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public void transfer(TransferRequest req) {
        ledgerRepository.debit(req.fromAccount(), req.amount()); // runs on Connection C1
        auditLogService.recordAttempt(req);                      // suspends C1, commits on Connection C2!
        if (req.amount().compareTo(req.dailyLimit()) > 0) {
            throw new IllegalStateException("Daily limit exceeded"); // rolls back C1 ONLY
        }
    }
}

@Service
public class AuditLogService {
    private final AuditRepository auditRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAttempt(TransferRequest req) {
        auditRepository.save(AuditEntry.attempted(req)); // committed independently on C2
    }
}
```

> **Two Massive Production Traps:**
> 1. **HikariCP Connection Pool Deadlock:** While `C1` is suspended, it is *still held open* by the thread! If your HikariCP `maximumPoolSize` is 10 and 10 concurrent threads hit `methodA()`, all 10 try to borrow `C2` for `methodB()` → **100% self-inflicted deadlock** until `connectionTimeout` (30s) expires and every request fails! Mitigation: keep transactions tiny, publish audit events asynchronously via Transactional Outbox / Kafka, or size pools carefully with monitoring (`hikaricp_connections_pending`).
> 2. **What if B throws and A catches it?**
>    - With `REQUIRES_NEW`: `C2` rolls back independently; if `A` catches B's exception, `A` **can still commit** `C1`.
>    - With default `REQUIRED`: B shares `C1` and marks it `rollback-only`. Even if `A` catches the exception, Spring throws `UnexpectedRollbackException` when `A` tries to commit!
>    - Note: Checked exceptions do **not** trigger rollback by default—use `@Transactional(rollbackFor = Exception.class)` when required.

---

### Q9: What is the N+1 query problem in Hibernate/JPA, and how do you fix it?

**Short Answer:** When loading `N` parent entities (1 query) and lazily accessing a child collection or association for each parent inside a loop, Hibernate fires `N` additional SQL queries (`1 + N` total). You fix it via `JOIN FETCH`, `@EntityGraph`, batch fetching (`@BatchSize` / `hibernate.default_batch_fetch_size`), or direct DTO projections.

**Principal Fix Matrix & Production Gotchas:**

| Strategy | SQL Executed | Pagination Safe? | Key Gotcha |
|:---|:---|:---|:---|
| **JPQL `JOIN FETCH`** | 1 SQL query with `LEFT/INNER JOIN` | **NO** for collections (`HHH90003004`: loads *entire* result set into JVM heap, risk of OOM!) | Fetching `≥ 2` `List` bags in one query throws `MultipleBagFetchException` |
| **`@EntityGraph`** | 1 SQL query (left outer join) | **NO** for collections (same Cartesian product issue) | Clean declarative per-repository fetch plans without duplicating JPQL |
| **`@BatchSize(size = 50)` / `default_batch_fetch_size`** | `1 + ceil(N / 50)` queries using `WHERE parent_id IN (?, ?, ...)` | **YES** (gold standard for paginated parent lists with child collections) | Keep batch size moderate (50–100) to avoid huge `IN` clauses / Oracle's 1000-element limit |
| **DTO Projection / Java `record`** | 1 minimal SQL query selecting only needed columns | **YES** | Best read performance (skips Hibernate dirty-checking persistence context overhead) |

```java
public interface AccountRepository extends JpaRepository<Account, Long> {

    // Fix 1: JOIN FETCH (use ONLY for non-paginated queries or @ManyToOne / @OneToOne)
    @Query("SELECT DISTINCT a FROM Account a LEFT JOIN FETCH a.cards WHERE a.customerId = :customerId")
    List<Account> findByCustomerIdWithCards(@Param("customerId") Long customerId);

    // Fix 2: Declarative @EntityGraph
    @EntityGraph(attributePaths = {"cards"})
    Optional<Account> findWithCardsById(Long id);
}

// Fix 3: Safe pagination with batch fetching (in Account entity or application.yml)
// spring.jpa.properties.hibernate.default_batch_fetch_size: 50
// Step 1: Paginate parent IDs/rows at DB level (LIMIT/OFFSET)
// Step 2: Accessing account.getCards() loads up to 50 accounts' cards in a single IN(...) query!
```

> **Verification Habit:** Never assume N+1 is fixed by guessing—enable `spring.jpa.properties.hibernate.generate_statistics=true`, log SQL with `p6spy` / `datasource-proxy`, and assert query counts directly in integration tests (e.g., verifying `assertThat(sqlCount).isLessThanOrEqualTo(2)`).

---

### Q10: What are Java 21 Virtual Threads, and when would you *not* use them?

**Short Answer:** Introduced as a standard feature in **Java 21 (JEP 444)**, Virtual Threads are lightweight, user-mode threads managed by the JVM (rather than 1:1 OS kernel threads). They allow creating hundreds of thousands or millions of concurrent threads with minimal memory (~few KB stack chunks on heap vs ~1 MB default OS stack per platform thread), transforming blocking I/O-bound services into simple thread-per-request code that scales like reactive frameworks.

**Principal Under-the-Hood Mechanics:**

- **Mounting & Unmounting:** Virtual threads execute on top of a small pool of **carrier platform threads** managed by a dedicated FIFO work-stealing `ForkJoinPool` (default parallelism = `Runtime.getRuntime().availableProcessors()`).
- When a virtual thread hits a JDK blocking I/O call (socket read, `LockSupport.park()`, JDBC socket wait), the JVM saves its **stack continuation** to the heap and **unmounts** it from the carrier thread—freeing the carrier to run another virtual thread. When epoll/kqueue signals readiness, the continuation is re-scheduled onto an available carrier.
- **Spring Boot 3.2+ Activation:** `spring.threads.virtual.enabled=true` automatically configures Tomcat/Jetty and Spring async task executors to use virtual threads.

**When You MUST NOT Use Virtual Threads:**

1. **CPU-Intensive Workloads:** Virtual threads do not create extra CPU cores. For hashing, cryptography, video encoding, or heavy matrix math, a fixed platform-thread pool sized to `availableProcessors()` avoids scheduler overhead.
2. **Thread-Pinning Critical Sections (Java 21!):** Blocking I/O while holding a **`synchronized` monitor** or inside a **native JNI frame** *pins* the virtual thread to its OS carrier thread—starving all other virtual threads sharing that carrier pool!
   - *Fix in Java 21:* Replace `synchronized` guarding I/O with `ReentrantLock`, and detect pinning with `-Djdk.tracePinnedThreads=full` (or JFR `jdk.VirtualThreadPinned` events).
   - *Note:* **Java 24 (JEP 491)** resolved `synchronized` pinning by decoupling object monitors from carrier threads, though JNI frames still pin.
3. **Pooling Virtual Threads:** **Never** put virtual threads inside a fixed `ExecutorService` thread pool (`Executors.newFixedThreadPool`). Virtual threads are cheap and disposable—use `Executors.newVirtualThreadPerTaskExecutor()` (one new virtual thread per task).
4. **Heavy `ThreadLocal` Caches:** Pooling expensive objects (e.g., byte buffers, formatters) inside `ThreadLocal` works for 200 platform threads, but explodes heap memory across 500,000 virtual threads! Use **`Semaphore`** to bound concurrency to scarce downstream resources (like a 20-connection database pool) instead.

---

### Q11: You need data from three downstream services to assemble one response. How do you call them in parallel?

**Short Answer:** Use `CompletableFuture.supplyAsync()` with a **dedicated bounded executor** (never `ForkJoinPool.commonPool()`), coordinate completion via `CompletableFuture.allOf()`, enforce **strict per-call timeouts** (`orTimeout()` / `completeOnTimeout()`), and attach fallbacks (`exceptionally()` / `handle()`) so one slow or failed dependency cannot cascade into a full outage.

**Why You Must NEVER Use `ForkJoinPool.commonPool()` for I/O:**

- `commonPool()` is sized to `CPU cores - 1` (e.g., 3 threads on a 4-vCPU container) and is shared globally by parallel streams and default async calls.
- Blocking those 3 threads on 200 ms downstream HTTP calls instantly **starves the entire JVM**.

```java
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public final class AccountAggregationService {

    // Dedicated executor: bounded thread pool OR virtual threads + Semaphore for backpressure
    private final ExecutorService ioExecutor = Executors.newVirtualThreadPerTaskExecutor();
    private final ProfileClient profileClient;
    private final BalanceClient balanceClient;
    private final RewardsClient rewardsClient;

    public AccountSummary fetchSummary(String accountId) {
        CompletableFuture<ProfileDto> profileFuture = CompletableFuture
            .supplyAsync(() -> profileClient.getProfile(accountId), ioExecutor)
            .orTimeout(300, TimeUnit.MILLISECONDS)
            .exceptionally(ex -> ProfileDto.unavailable(accountId));

        CompletableFuture<BalanceDto> balanceFuture = CompletableFuture
            .supplyAsync(() -> balanceClient.getBalance(accountId), ioExecutor)
            .orTimeout(300, TimeUnit.MILLISECONDS);
            // Critical data: NO silent fallback; let failure propagate explicitly!

        CompletableFuture<RewardsDto> rewardsFuture = CompletableFuture
            .supplyAsync(() -> rewardsClient.getRewards(accountId), ioExecutor)
            .completeOnTimeout(RewardsDto.empty(), 250, TimeUnit.MILLISECONDS)
            .exceptionally(ex -> RewardsDto.empty());

        CompletableFuture.allOf(profileFuture, balanceFuture, rewardsFuture).join();

        return new AccountSummary(
            profileFuture.join(),
            balanceFuture.join(),
            rewardsFuture.join()
        );
    }
}
```

**Principal Edge Cases to Call Out:**

1. **Critical vs. Optional Dependencies:** Never slap a fake `exceptionally()` fallback onto *critical* banking data (like `BalanceDto`—showing `$0.00` during a balance service timeout causes panic and double transfers!). Degrade gracefully *only* on optional widgets (e.g., rewards points, recommendations).
2. **Cancellation Trap:** `CompletableFuture.orTimeout()` completes the *future* with `TimeoutException`, **it does NOT interrupt the underlying HTTP socket read or cancel the downstream thread!** Always configure real **connect + read timeouts** on your HTTP client (`RestClient` / `WebClient` / `HttpClient`) and pair with **circuit breakers** (e.g., Resilience4j) to prevent thread exhaustion.
3. **Trace Context Propagation:** Worker threads don't automatically inherit MDC / OpenTelemetry trace IDs or `SecurityContext`. Wrap your executor with `ContextPropagatingTaskDecorator` / Micrometer `ContextSnapshot`.
4. **Java 21 Structured Concurrency Note:** Mention `StructuredTaskScope.ShutdownOnFailure` (preview in Java 21) for automatic cooperative cancellation when any critical sibling fails—avoiding orphaned downstream calls.

---

### Q12: Live Coding (Java Streams) — Find the Highest-Paid Employee in Each Department

**Problem:** Given a `List<Employee>`, return the highest-paid employee in each department using the Java Stream API.

```java
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public final class EmployeeSalaryAnalytics {

    public record Employee(long id, String name, String department, BigDecimal salary) {}

    // 1. Standard interview solution: Map<Department, Optional<Employee>>
    public static Map<String, Optional<Employee>> topEarnerOptionalByDept(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(
                Employee::department,
                Collectors.maxBy(
                    Comparator.comparing(Employee::salary, Comparator.nullsFirst(BigDecimal::compareTo))
                )
            ));
    }

    // 2. Unwrapped directly to Employee (safe because groupingBy only creates non-empty groups)
    public static Map<String, Employee> topEarnerByDept(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(
                Employee::department,
                Collectors.collectingAndThen(
                    Collectors.maxBy(
                        Comparator.comparing(Employee::salary, Comparator.nullsFirst(BigDecimal::compareTo))
                    ),
                    opt -> opt.orElseThrow()
                )
            ));
    }

    // 3. Principal edge case: preserve ALL employees tied for the highest salary in each dept
    public static Map<String, List<Employee>> topEarnersIncludingTies(List<Employee> employees) {
        Map<String, BigDecimal> maxSalaryByDept = employees.stream()
            .filter(e -> e.salary() != null)
            .collect(Collectors.toMap(
                Employee::department,
                Employee::salary,
                (a, b) -> a.compareTo(b) >= 0 ? a : b
            ));

        return employees.stream()
            .filter(e -> e.salary() != null
                && e.salary().compareTo(maxSalaryByDept.get(e.department())) == 0)
            .collect(Collectors.groupingBy(Employee::department));
    }
}
```

**Principal Edge Cases to Mention Live:**

- **Null safety:** `Collectors.groupingBy` throws `NullPointerException` if the classifier (`department`) returns `null`, and `Comparator.comparing` throws NPE on `null` salary unless wrapped in `Comparator.nullsFirst(...)`.
- **`BigDecimal` precision & comparison:** Always use `BigDecimal` (not `double`) for salaries and compare with `compareTo()` rather than `equals()`.
- **Ties:** `Collectors.maxBy` returns only *one* arbitrary winner if two employees share the maximum salary. Proactively ask the interviewer whether ties should return a `List<Employee>` or deterministic tie-breaking (e.g., `.thenComparing(Employee::id)`).

---

### Q13: Live Coding (DSA) — Longest Substring Without Repeating Characters

**Problem (LeetCode #3):** Given a string `s`, find the length of the longest substring without repeating characters.

**Approach — Sliding Window with Last-Seen Index Map:**

- Maintain a window `[left, right]` containing **zero duplicate characters**.
- Store the most recent index of each character in a map (or fixed `int[128]` array for pure ASCII).
- Whenever `s.charAt(right)` was already seen at `prevIdx ≥ left`, jump `left` directly to `prevIdx + 1` in `O(1)` time (never moving `left` backward!).

```java
import java.util.HashMap;
import java.util.Map;

public final class LongestUniqueSubstring {

    // Handles full BMP characters (general Unicode-friendly; O(n) time, O(min(n, charset)) space)
    public static int lengthOfLongestSubstring(String s) {
        if (s == null || s.isEmpty()) {
            return 0;
        }
        Map<Character, Integer> lastSeenIndex = new HashMap<>();
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            Integer prevIdx = lastSeenIndex.get(ch);
            if (prevIdx != null && prevIdx >= left) {
                left = prevIdx + 1; // shrink past previous duplicate; never move left backward
            }
            lastSeenIndex.put(ch, right);
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }

    // Fast path when ASCII input is guaranteed: zero boxing, O(1) space
    public static int lengthOfLongestSubstringAscii(String s) {
        if (s == null || s.isEmpty()) {
            return 0;
        }
        int[] lastSeen = new int[128];
        java.util.Arrays.fill(lastSeen, -1);
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}
```

| Complexity | `HashMap<Character, Integer>` | `int[128]` (ASCII Only) |
|:---|:---|:---|
| **Time** | `O(n)` single pass | `O(n)` single pass (no hashing/boxing) |
| **Space** | `O(min(n, |Σ|))` | `O(1)` (fixed 512 bytes) |

> **Edge Cases Verified:** `""` → `0`, `"bbbbb"` → `1`, `"pwwkew"` → `3` (`"wke"`), `"abba"` → `2` (tests the `prevIdx >= left` guard—without it, seeing the second `'a'` resets `left` backward to `1` and falsely returns `3`!). For supplementary Unicode characters (emojis), mention iterating `s.codePoints()`.

---

## 3. Round 3 — Techno-Managerial Round (Banking Scenarios, System Design & Leadership)

*Interviewer: Senior Manager (~45 minutes). Focused heavily on banking judgment, fault tolerance, and production ownership.*

### Q14: You have a Fund Transfer API. The client gets a timeout and retries the exact same request. How do you guarantee money is never debited twice?

**Short Answer:** Implement **end-to-end idempotency** using a client-generated unique `Idempotency-Key` (UUIDv4), persisted atomically alongside the transfer record and serialized response under a **database `UNIQUE` constraint** inside the same ACID transaction as the ledger debit.

**Principal Banking-Grade Design:**

1. **Client Contract:** Client sends `Idempotency-Key: <uuid>` in the HTTP header on *every* logical transfer attempt, reusing the **exact same key** on retries after network timeouts.
2. **Idempotency Table Schema (PostgreSQL Example):**

```sql
CREATE TABLE idempotency_keys (
    client_id        VARCHAR(64)  NOT NULL,
    idempotency_key  VARCHAR(128) NOT NULL,
    request_hash     CHAR(64)     NOT NULL, -- SHA-256 of canonical payload
    status           VARCHAR(20)  NOT NULL, -- 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
    http_status      INT,
    response_body    JSONB,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    expires_at       TIMESTAMPTZ  NOT NULL,
    PRIMARY KEY (client_id, idempotency_key)
);
```

3. **Atomic Execution Flow (Avoid Check-Then-Act Races!):**
   - **Step 1:** Do *not* do `SELECT` then `INSERT` without a constraint—two simultaneous retries will both see empty rows and double-debit! Instead, execute `INSERT ... VALUES (..., 'IN_PROGRESS', ...) ON CONFLICT (client_id, idempotency_key) DO NOTHING`.
   - **Step 2:** If the insert succeeds (1 row affected), this request owns the key:
     - Perform debit + credit using **double-entry ledger rows** and guarded balance update: `UPDATE accounts SET balance = balance - :amt WHERE id = :src AND balance >= :amt`.
     - Update the idempotency row to `COMPLETED`, storing `http_status` and `response_body`, **in the same DB transaction**!
   - **Step 3:** If the insert affects 0 rows (conflict on PK):
     - Fetch the existing row.
     - **Payload Tamper Check:** If `existing.request_hash != current_hash`, reject with **`422 Unprocessable Entity`** (client accidentally reused a key for a different amount/beneficiary!).
     - If `status == 'COMPLETED'`, immediately replay the cached `http_status` + `response_body` (zero re-execution!).
     - If `status == 'IN_PROGRESS'`, return **`409 Conflict`** (or `425 Too Early` with `Retry-After`) so the client backs off instead of double-executing.
4. **Why Redis Alone Is NOT Sufficient:** Storing idempotency keys solely in Redis risks split-brain / failover data loss or dual-write divergence between Redis and PostgreSQL. The database hosting the **debit transaction itself** must be the source of truth for the lock/key. (Redis can act only as a short-circuit fast cache *in front* of the DB.)
5. **External Core Banking / Payment Rails:** When forwarding to downstream clearing rails (ACH/Fedwire/SWIFT), persist a deterministic outbound reference ID derived from the internal transfer ID and run periodic **reconciliation jobs** for stuck `IN_PROGRESS` records.

---

### Q15: System Design — Design a Real-Time Card Transaction Alert System (SMS & Email)

**Short Answer:** Decouple card transaction persistence from notification dispatch using the **Transactional Outbox pattern + Apache Kafka**, partition by `accountId` for per-account ordering, consume via a stateless **Notification Service** checking user preferences and enforcing idempotent deduplication, and handle provider failures with **retries + Dead Letter Topics (DLT)**.

**End-to-End Architecture Flow:**

```text
[Card Auth / Transaction Service]
        │
        │  Single ACID DB Transaction
        ├──► INSERT INTO card_transactions (...)
        └──► INSERT INTO outbox_events (id, aggregate_id=accountId, payload, status='PENDING')
                    │
                    ▼  (Debezium CDC log tailing — preferred over polling)
             [Apache Kafka]
        Topic: card.transactions.events
        Partition Key: accountId (preserves per-account order!)
                    │
                    ▼
        [Notification Service (Consumer Group)]
          1. Deduplicate event_id (idempotent consumer store / Redis + DB)
          2. Check user alert preferences (SMS / Email / thresholds / quiet hours)
          3. Mask sensitive data (PCI-DSS: last 4 digits ONLY, never raw PAN/CVV!)
                    │
         ┌──────────┴──────────┐
         ▼                     ▼
  [SMS Provider]         [Email Provider]
  (Twilio / SNS)         (SES / SendGrid)
         │                     │
         └────── On Failure ───┘
                    ▼
     [Non-blocking Retry Topics]
     retry-10s → retry-1m → retry-5m
                    │ (after max retries)
                    ▼
          [Dead Letter Topic (DLT)]
     (Alert SREs + Replay Tooling)
```

**Principal Engineering Deep Dive:**

- **Why Transactional Outbox (Solving the Dual-Write Problem):** Writing to the database and calling `kafkaTemplate.send()` separately can fail in either direction—DB commits while Kafka fails (lost fraud alert!), or Kafka publishes while DB rolls back (ghost alert for declined/non-existent transaction!). Writing the event to `outbox_events` in the **same DB transaction** guarantees atomic durability. Use **Debezium CDC** reading the DB WAL/binlog for sub-second latency and zero polling load on OLTP tables.
- **Ordering vs. Hot-Key Trade-off:** Keying Kafka messages by `accountId` ensures `AUTHORIZED → CAPTURED → REVERSED` arrive in strict order within one partition. For massive corporate/omnibus accounts causing a **hot partition**, use compound routing or separate high-volume corporate topics.
- **At-Least-Once Delivery & Deduplication:** Outbox + Kafka + third-party SMS/Email APIs provide *at-least-once* delivery. Deduplicate on `event_id` + `channel` inside the Notification Service so retries never spam a cardholder with duplicate fraud alerts.
- **Non-Blocking Retries:** Never `Thread.sleep()` inside a Kafka `@KafkaListener`—blocking the consumer thread stalls the entire partition and triggers group rebalance storms (`max.poll.interval.ms` exceeded)! Route transient failures (`429`, `5xx`, timeouts) to delayed retry topics and poison messages to a **DLT** with alerting and replay tooling.
- **Banking / Regulatory Invariants (PCI-DSS & Fraud Priority):**
  - **Never** publish raw PAN (Primary Account Number), CVV, or PIN onto Kafka or into SMS bodies—transmit masked `last4` and internal `card_token` only.
  - **Separate Priority Lanes:** Isolate high-priority **fraud / OTP / decline alerts** onto a dedicated Kafka topic & consumer pool so bulk marketing or monthly statement emails can never cause lag on time-sensitive SMS alerts!
  - **Observability:** Track end-to-end SLA (`alert_sent_at - tx_authorized_at`), Kafka consumer lag per partition, SMS provider delivery receipts (DLRs), and DLT depth.

---

### Q16: Production Scenario — After a Release, One API Suddenly Becomes Slow. How Do You Find the Root Cause?

**Golden Rule (Say This First!):** **"Protect the business first, debug second."** If the latency regression strictly correlates with the recent release and breaches SLOs, **roll back (or toggle the feature flag / abort the canary)** immediately to restore customer service—then analyze the root cause safely offline.

**Structured Principal Triage Sequence:**

| Phase | Action | Specific Signals & Tools |
|:---|:---|:---|
| **1. Mitigate** | Correlate deploy timestamp with latency spike; roll back immediately if customer-facing SLA is impacted | Canary/Blue-Green switch, ArgoCD/CI rollback, LaunchDarkly/feature flags |
| **2. Isolate (RED Metrics)** | Narrow down *which* endpoint, region, instance, or HTTP method degraded (`p50` vs `p95` vs `p99`) | Prometheus / Grafana / Datadog — check if *all* requests are slow (DB/pool/GC) or only a tail (lock/specific tenant) |
| **3. Trace (Span Breakdown)** | Compare distributed traces before vs. after the release to locate the exact slow span | OpenTelemetry / Jaeger / Zipkin: App CPU vs. DB query vs. downstream HTTP vs. queue wait |
| **4. Database & Pool Forensics** | Inspect newly introduced SQL, missing indexes, N+1 regressions, row lock contention, or pool starvation | `pg_stat_statements` / Oracle AWR, `EXPLAIN ANALYZE`, `hikaricp_connections_pending`, `active` vs `max` |
| **5. JVM & OS Forensics** | Capture thread dumps and GC/JFR snapshots on a canary/affected pod *before* terminating it | `jcmd <pid> Thread.print` (look for `BLOCKED`/`WAITING` piles), `jcmd <pid> JFR.start`, GC pause logs, container CPU throttling (`cfs_throttled_periods`) |
| **6. Diff & Prevent** | Diff release commit/config (dependency upgrades, timeouts, Hibernate queries, pool sizes) + add regression gates | Blameless post-mortem, automated query-count tests, load/canary SLO gates |

> **Senior Touch:** Remind the interviewer to **capture heap dump / thread dump / JFR *before* restarting or rolling back the bad pod**, otherwise you wipe the forensic evidence (e.g., spin-looping thread stack or pinned virtual thread).

---

### Q17: Behavioral — Tell me about a production issue you handled end-to-end.

**Principal Framework (STAR-L — Situation, Task, Action, Result, Learning):**

- **Pick a real, meaty incident** (e.g., connection pool exhaustion, Kafka consumer rebalance storm, memory leak, silent data drift, or downstream timeout cascade)—not a trivial typo.
- **Show ownership across all 4 phases:**
  1. **Detection & Containment:** How you caught it (alert/SLO burn rate), communicated clearly in the incident bridge, and stopped the bleeding (rollback/rate limit/circuit breaker).
  2. **Root Cause Investigation:** Concrete evidence you examined (traces, thread dumps, SQL execution plans, commit diff).
  3. **Permanent Fix + Guardrail:** Code fix *plus* systemic prevention (automated integration test, circuit breaker, pool alert, runbook update).
  4. **Quantified Impact:** *"Reduced incident MTTR to 12 minutes, cut p99 latency from 2.4s to 110 ms, zero recurrence over the next 8 months."*
- **Avoid:** Blaming QA, other teams, or "nobody documented it."

---

### Q18: Behavioral — How do you handle a design disagreement with your team?

**Principal Playbook:**

1. **Anchor on Data & Constraints, Not Ego:** Restate the other person's proposal fairly first (*steel-manning*) to show genuine listening.
2. **Convert Opinions into Trade-offs:** Evaluate both options against shared objective criteria—latency SLA, consistency guarantee, operational burden, migration risk, and delivery timeline.
3. **Time-Box with Evidence:** When deadlocked, propose a quick **POC / benchmark** (e.g., 2-hour load test) or write a concise 1-page **ADR (Architecture Decision Record)** documenting options, pros/cons, and revisit triggers.
4. **Disagree and Commit:** Once the team or decision owner chooses a direction, support execution wholeheartedly without undermining morale—and flag measurable rollback triggers or checkpoints if risks materialize.

---

### Q19: Behavioral — How do you review code and mentor junior developers?

**Principal Playbook:**

- **Structured Code Review Priorities (Top-Down):**
  1. *Correctness, Concurrency & Security:* Thread safety, idempotency, transaction boundaries, input validation, PII masking, exception handling.
  2. *Observability & Failure Modes:* Metrics, structured logs, timeouts, retry safety, rollback compatibility (expand-and-contract DB migrations!).
  3. *Design Clarity & Maintainability:* Cohesion, test quality, simplicity—while automating formatting/linting in CI so humans never waste reviews on brace placement.
- **Tone & Psychological Safety:** Label feedback clearly (`[Blocking]`, `[Suggestion]`, `[Nit]`), explain the **"why"** (e.g., linking to a real incident or concurrency invariant), and ask guiding questions rather than rewriting their PR.
- **Mentoring:** Pair programming on ambiguous design problems, progressive ownership (start with scoped bug fixes → own a small module → draft a mini-design doc), and regular growth feedback.

---

### Q20: Behavioral — Why Citi?

**How to Stand Out from Generic Answers:**

- **Connect Your Strengths to Banking-Scale Engineering:** Highlight passion for systems where **correctness, durability, regulatory auditability, low latency, and scale** genuinely matter (high-throughput payments, risk/card systems, global multi-region compliance)—not generic *"Citi is a great brand with good culture."*
- **Specificity Over Fluff:** Mention Citi's ongoing modernization toward cloud-native Java/Spring Boot microservices, event-driven Kafka architectures, and mission-critical institutional/consumer banking platforms serving clients across 160+ markets.
- **Two-Way Curiosity:** Prepare 2 sharp questions for the manager (e.g., *"What is the biggest reliability or modernization bottleneck your team is tackling in the next two quarters?"* or *"How do you balance feature velocity with regulatory audit controls?"*).

---

## 4. Round 4 — HR Discussion (Compensation, Logistics & BGV)

### Q21: HR Round — Current/Expected CTC, Notice Period, Hybrid Policy & Competing Offers

The final round was a concise alignment call covering logistics and compensation, immediately followed by document submission, background verification (BGV), and the formal offer letter.

| HR Question | Strategic Approach for Senior Java Candidates |
|:---|:---|
| **Current CTC & Expected CTC** | Share accurate current compensation breakdown (base, variable/bonus, equity/RSUs). Anchor expected CTC to **market range for Senior Java (6 yrs) at Tier-1 banks** and role scope rather than just an arbitrary % hike. |
| **Notice Period** | State exact official notice period plus realistic buyout/early-release flexibility (never exaggerate—BGV and relieving letters verify dates!). |
| **Hybrid Model (3 days/week in office)** | Give a clear, unambiguous answer aligned with Citi's policy; ask which specific office location and team anchor days apply. |
| **Competing Offers in Hand** | Be transparent and factual if you hold active offers/late-stage loops—it sets realistic decision timelines without bluffing. |
| **Documents & Background Check (BGV)** | Tier-1 banks conduct **strict BGV** (employment history, exact titles/dates, payslips, tax records, education, criminal/credit checks). Ensure resume dates and titles match official HR letters 100%. |

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Citi Java Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before diving into code or boxes on any technical question at a Tier-1 bank like Citi, frame your answer in the first **60 seconds**:

1. **State Non-Negotiable Invariants First:** In banking, clarify correctness invariants upfront—*zero double-debits*, *strict double-entry balance conservation*, *atomic event publication*, *PCI-DSS masking*, and *happens-before memory visibility*.
2. **Anchor with Physical & Capacity Math:** Quote real engine constraints—HikariCP pool formula (`(core_count * 2) + effective_spindle_count`), JVM memory layout (heap vs. ~1 MB OS thread stack vs. KB-sized virtual thread continuations), `commonPool` default sizing (`CPU - 1`), and Little's Law (`L = λ × W`) when sizing concurrency and timeouts.
3. **Proactively Call Out Failure Boundaries:** Surface what breaks *before* the interviewer probes—connection pool deadlock under `REQUIRES_NEW`, dual-write loss without Outbox, carrier pinning inside `synchronized` on Java 21, and non-idempotent retries on client timeouts.
4. **Close with Day-2 Operational Realism:** Always mention observability and safe recovery—rollback first during latency spikes, `hikaricp_connections_pending` alerts, DLT replay tooling, SQL query count assertions, and automated reconciliation jobs.

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Spring beans are singleton by default, so Spring handles concurrency automatically, right?"
* **Junior/Mid Answer:** *"Yes, since Spring creates only one instance per container, it manages thread safety across incoming HTTP requests."*
* **Principal Rebuttal:**
  > *"Singleton scope only controls lifecycle cardinality—one instance per `ApplicationContext`—not synchronization. All concurrent servlet threads invoke methods on that exact same heap object simultaneously. Local variables are isolated per JVM stack frame, but any mutable instance field (`HashMap`, `SimpleDateFormat`, request state, counters) immediately introduces race conditions and cross-customer data leaks. We keep beans strictly stateless, use immutable DTOs/`record`s, and rely on thread-safe primitives (`Atomic*`, `ConcurrentHashMap`, `DateTimeFormatter`) or properly cleaned `ThreadLocal`s."*

#### Trap 2: "We fixed our audit logging with `@Transactional(propagation = Propagation.REQUIRES_NEW)`—it's completely safe, right?"
* **Junior/Mid Answer:** *"Yes, `REQUIRES_NEW` starts a separate transaction so the audit log commits even if the main payment rolls back—no downsides."*
* **Principal Rebuttal:**
  > *"Functionally it isolates the audit commit, but physically it **holds the outer JDBC connection suspended while requesting a second connection from HikariCP**. Under burst traffic, if `N = maximumPoolSize` threads simultaneously enter the outer method and wait for a second connection, the service suffers a **100% self-inflicted connection pool deadlock** until `connectionTimeout` triggers cascading failures. For high-throughput banking systems, prefer asynchronous **Transactional Outbox + Kafka** audit events, or reserve `REQUIRES_NEW` for bounded paths with dedicated pools and alerts on `hikaricp_connections_pending`."*

#### Trap 3: "We enabled Java 21 Virtual Threads—can we delete our rate limiters and wrap DB calls in `synchronized` for safety?"
* **Junior/Mid Answer:** *"Yes, virtual threads scale to millions effortlessly, so we can run unlimited concurrent DB calls and guard critical sections with `synchronized`."*
* **Principal Rebuttal:**
  > *"Two production outages happen right there. First, on **Java 21**, blocking I/O inside a `synchronized` block **pins the virtual thread to its OS carrier thread**, starving the entire carrier `ForkJoinPool` (fixed for monitors only in Java 24 via JEP 491)—replace `synchronized` guarding I/O with `ReentrantLock` and monitor `jdk.VirtualThreadPinned` via JFR. Second, virtual threads remove the *thread* limit, NOT downstream capacity—firing 50,000 concurrent queries at a 20-connection PostgreSQL pool just turns thread starvation into DB timeout storms. Keep bounded backpressure via `Semaphore` (and never pool virtual threads)."*

#### Trap 4: "To make Fund Transfer idempotent, we'll do `if (!repo.existsByKey(key)) { debit(); repo.saveKey(key); }`."
* **Junior/Mid Answer:** *"Checking whether the idempotency key exists first prevents duplicate debits when a client retries after a timeout."*
* **Principal Rebuttal:**
  > *"That's a classic **check-then-act (TOCTOU) race condition**. Two duplicate requests arriving within milliseconds both read `false` and execute `debit()` twice. In production, we enforce idempotency with a **database `PRIMARY KEY` / `UNIQUE` constraint** using `INSERT ... ON CONFLICT DO NOTHING` inside the **same ACID transaction** as the debit ledger mutation. We also store a SHA-256 `request_hash` (returning `422 Unprocessable Entity` if a key is reused with altered amount/account) and an explicit `IN_PROGRESS` status (returning `409 Conflict` to concurrent in-flight duplicates)."*

#### Trap 5: "We added `CompletableFuture.supplyAsync()` and `.orTimeout(300, MILLISECONDS)`—so our downstream calls are safe and cancelled on timeout."
* **Junior/Mid Answer:** *"Yes, using `supplyAsync()` runs calls in parallel and `orTimeout()` cancels slow downstream services after 300 ms."*
* **Principal Rebuttal:**
  > *"Two subtle traps: first, omitting a custom executor sends blocking HTTP/DB calls into `ForkJoinPool.commonPool()`, which only has `CPU - 1` threads and starves the entire JVM. Second, `orTimeout()` only completes the Java `CompletableFuture` exceptionally—it **does not abort the underlying HTTP socket read or thread**, so slow dependencies still accumulate hanging threads until memory or pool exhaustion. Pair a dedicated executor with **actual socket connect/read timeouts**, **circuit breakers** (Resilience4j), trace-context propagation, and selective fallbacks (never fake default balances for critical financial reads)."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`ConcurrentHashMap`** | *"It locks segments instead of the whole map and rejects nulls."* | *"Java 8+ replaced Segment locks with lock-free `volatile` reads, CAS empty-bin inserts, per-bin `synchronized` on collisions, treeification at 8/64, and striped `CounterCell` sizing; explains why `null` creates concurrent lookup ambiguity."* |
| **`synchronized` vs. `ReentrantLock`** | *"`ReentrantLock` has `tryLock` and fairness; don't forget `unlock()` in `finally`."* | *"Compares intrinsic Mark Word/ObjectMonitor escalation vs. AQS + CLH queue, non-fair barging throughput vs. fair starvation prevention, and Java 21 virtual thread pinning inside `synchronized`."* |
| **Spring Auto-Configuration** | *"Spring Boot reads `spring.factories` and uses `@ConditionalOnClass`."* | *"Explains Boot 3 `AutoConfiguration.imports`, `DeferredImportSelector` ordering (user beans first), ASM bytecode pre-filtering via `spring-autoconfigure-metadata.properties` avoiding `NoClassDefFoundError`, and `/actuator/conditions`."* |
| **`@Transactional(REQUIRES_NEW)`** | *"B commits independently; A rolls back—good for audit logs."* | *"Traces exact JDBC connection suspension (`C1` held, `C2` borrowed), calls out HikariCP pool-deadlock math, contrasts `UnexpectedRollbackException` under `REQUIRED`, and covers self-invocation proxy bypass."* |
| **JPA N+1 Queries** | *"Add `JOIN FETCH` or `@EntityGraph` to avoid loops of queries."* | *"Flags `HHH90003004` in-memory pagination OOM and `MultipleBagFetchException`; prescribes `@BatchSize` / `default_batch_fetch_size` for paginated parents, DTO records for reads, and SQL-count integration assertions."* |
| **Idempotent Payments** | *"Save the idempotency key in a table or Redis and return saved response."* | *"Eliminates TOCTOU via atomic `UNIQUE` constraint in the same ACID DB transaction as double-entry debit, hashes payloads (`422` on mismatch), handles `IN_PROGRESS` (`409`), and addresses external rail reconciliation."* |
| **Card Alert Design** | *"Save transaction, send to Kafka, Notification Service sends SMS/email."* | *"Solves dual-write via Transactional Outbox + Debezium CDC, partitions by `accountId` with hot-key awareness, uses non-blocking retry topics + DLT, deduplicates at-least-once deliveries, masks PAN (PCI-DSS), and isolates fraud-alert priority lanes."* |
| **Post-Release Latency Spike** | *"Check logs, dashboards, and thread dumps to find the bug, then fix it."* | *"Executes **mitigate-first** (rollback/canary abort to protect SLA while preserving dumps/JFR on an affected pod), correlates RED metrics → OpenTelemetry spans → DB `EXPLAIN ANALYZE` / HikariCP pending → JFR."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
