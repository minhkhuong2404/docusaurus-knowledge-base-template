---
id: airtel-java-developer-interview-questions
title: Airtel Java Developer Interview Experience & Questions
description: A detailed collection of technical interview questions and answers from a real Airtel Java Developer interview for candidates with 3 to 5 years of experience.
tags:
  - Java
  - Spring Boot
  - Hibernate/JPA
  - ElasticSearch
  - Interview Experience
---

# Airtel Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Java Developer interview at Airtel. It includes Core Java, Multithreading, Spring Framework, Hibernate/JPA, and ElasticSearch concepts.

---

## 1. Java Collections Framework

### Q: What is the difference between `HashMap`, `LinkedHashMap`, and `TreeMap`?
**A:** * **`HashMap`:** Stores key-value pairs with absolutely no guarantee of insertion order.
* **`LinkedHashMap`:** Maintains a doubly-linked list internally, which preserves the insertion order of the elements.
* **`TreeMap`:** Stores keys in a strictly sorted (ascending) order based on natural ordering or a custom `Comparator`.

### Q: Scenario: You are designing a cache system where the order of insertion must be preserved. Later, the same system needs to support sorted keys. Which Map implementation would you choose at each stage and why?
**A:** For the first stage (preserving insertion order), we should use **`LinkedHashMap`** because it natively maintains the exact order in which entries were added. When the requirement changes to sorted keys, we can easily switch to a **`TreeMap`**, which automatically keeps all keys in a sorted order. 

### Q: What happens if you insert `null` as a key in `HashMap`, `LinkedHashMap`, and `TreeMap`?
**A:** * **`HashMap` & `LinkedHashMap`:** Both allow exactly one `null` key. They treat it like a normal key (storing it typically at bucket index 0) without throwing any errors.
* **`TreeMap`:** Does **not** allow `null` as a key if it is using natural ordering. It will throw a `NullPointerException` because it internally attempts to use the `compareTo()` method against `null`, which fails.

---

## 2. Core Java & Object-Oriented Programming

### Q: Explain the concept of Immutability. How do you make a class immutable in Java?
**A:** Immutability means an object's state cannot be changed after it is created. To make a class immutable:
1. Declare the class as `final` so it cannot be extended.
2. Make all fields `private` and `final`.
3. Do not provide any setter methods.
4. Initialize all fields via a parameterized constructor.
5. If the class contains mutable objects (like collections or dates), return deep copies (defensive copies) instead of the actual object references.

### Q: Scenario: Suppose your immutable class has a mutable field like `Date`. If you return this field in a getter, is your class still immutable?
**A:** No, the class is not fully immutable in that case. If you return a mutable field reference directly, external code can modify the object's internal state (e.g., `date.setTime()`). To maintain true immutability, you must return a **defensive copy** (a clone or a new instance) of the `Date` object in the getter.

### Q: What is the difference between `Comparable` and `Comparator`?
**A:** * **`Comparable`:** Used to define the *natural ordering* of objects. The class itself implements `Comparable` and overrides the `compareTo()` method. Only one sorting sequence is possible.
* **`Comparator`:** Used to define *custom ordering*. It is implemented in a separate class (or via lambdas) using the `compare()` method. You can create multiple comparators for different sorting logic (e.g., sort by age, sort by salary).

---

## 3. Multithreading & Concurrency

### Q: What is the `volatile` keyword and how is it used in Java?
**A:** The `volatile` keyword ensures that changes made to a variable are always visible to all threads. It prevents threads from caching the variable in CPU registers. When one thread updates a `volatile` variable, the change is written directly to main memory, ensuring other threads always read the latest value.

### Q: Can `volatile` alone guarantee thread safety when multiple threads are incrementing a counter?
**A:** No, `volatile` alone cannot guarantee thread safety for an increment operation. It ensures *visibility* but not *atomicity*. Incrementing (`count++`) involves three distinct steps (read, modify, write) which can easily be interrupted by other threads, causing race conditions.

### Q: Explain the `synchronized` keyword and how it works.
**A:** The `synchronized` keyword ensures that only one thread can execute a block of code or a method at a specific time. It does this by applying a lock on the object (or class). Other threads attempting to enter the synchronized block must wait until the executing thread releases the lock.

### Q: Scenario: In a banking app, two users access the same account concurrently. How would you use `synchronized` to ensure consistency?
**A:** To ensure consistency, you must place the `synchronized` keyword on critical methods like `deposit()` and `withdraw()`, locking on the specific Account instance. This ensures that only one transaction modifies the balance at a given time.

### Q: If a static synchronized method and an instance synchronized method are called simultaneously on the same object, will there be a conflict?
**A:** No, there won't be a conflict. A static synchronized method locks on the **Class object** (`ClassName.class`), whereas an instance synchronized method locks on the **current instance object** (`this`). Because they acquire locks on entirely different entities, they can execute concurrently without blocking each other.

---

## 4. ElasticSearch

### Q: What is ElasticSearch and how does it search internally?
**A:** ElasticSearch is a distributed search and analytics engine primarily used for full-text search. Internally, it relies on an **Inverted Index** data structure. Instead of mapping documents to words, it maps words to the documents containing them. This allows it to perform highly efficient, lightning-fast text searches and relevance scoring.

### Q: What is the default mapping type in ElasticSearch?
**A:** The default mapping type is `_doc`. Since ElasticSearch version 6.x, having multiple mapping types per index was deprecated and eventually removed. Now, a single `_doc` type is the default standard for all documents within an index.

### Q: What is the default type for Strings in ElasticSearch: `keyword` or `text`?
**A:** By default, string fields are mapped dynamically as **`text`**. The `text` type is analyzed and broken down into tokens for full-text search. If you need exact matching, aggregations, or sorting, you should use the **`keyword`** type, which stores the string exactly as-is without analyzing it.

---

## 5. Spring Boot & Architecture

### Q: What is Liquibase?
**A:** Liquibase is an open-source database schema change management tool. It functions like version control for your database, allowing developers to track, manage, and automate database schema changes (using XML, YAML, or SQL files) across different environments.

### Q: What is Dependency Injection (DI) and what types are there?
**A:** Dependency Injection is a design pattern where an object's dependencies are provided to it by an external framework (like Spring) rather than the object creating them itself. It promotes loosely coupled, testable code. The three main types are:
1. Constructor Injection (Recommended)
2. Setter Injection
3. Field Injection (Using `@Autowired` directly on fields)

### Q: How do configuration dependencies work in Spring?
**A:** Dependencies are defined in a central configuration class (often marked with `@Configuration`). By defining methods annotated with `@Bean`, you instruct the Spring container to manage the lifecycle of those objects and inject them into other components wherever needed.

---

## 6. Hibernate & JPA

### Q: What is the difference between `FetchType.LAZY` and `FetchType.EAGER` in JPA?
**A:** * **`LAZY`:** Loads related entities only when they are explicitly accessed via getter methods. This improves initial performance and saves memory. It is the default for Collection associations (`@OneToMany`, `@ManyToMany`).
* **`EAGER`:** Loads related entities immediately alongside the parent entity, which can lead to performance issues if unnecessary data is fetched. It is the default for single-entity associations (`@ManyToOne`, `@OneToOne`).

### Q: How do you optimize a slow database query?
**A:** * Use the `EXPLAIN` plan to analyze query execution.
* Add proper indexes to heavily queried columns.
* Avoid using `SELECT *` (fetch only required columns).
* Filter data early using efficient `WHERE` clauses.
* Limit the result sets.
* Optimize table joins and remove unnecessary subqueries.

### Q: What is the N+1 Select Problem and how do you solve it?
**A:** The N+1 problem occurs when an ORM (like Hibernate) executes 1 query to retrieve a list of *N* parent entities, and then executes *N* additional queries to fetch the related child entities for each parent. 
**Solution:** It can be solved by using **Fetch Joins** (e.g., `JOIN FETCH` in JPQL) or **Entity Graphs** to fetch the parent and child entities simultaneously in a single query.

### Q: How do you perform pagination and sorting in Spring Data JPA?
**A:** Spring Data JPA makes this easy using the `Pageable` and `Sort` interfaces. You pass a `PageRequest.of(pageNumber, pageSize, Sort.by("fieldName"))` object to your repository method. The repository will return a `Page<T>` object containing the paginated data and metadata (like total pages).

### Q: How do transactions work in Spring?
**A:** Transactions in Spring are managed declaratively using the `@Transactional` annotation. When a method is annotated, Spring wraps it in a database transaction proxy. It automatically commits the transaction if the method completes successfully, and automatically triggers a rollback if a RuntimeException is thrown, guaranteeing data consistency and atomicity.

### Q: How do you connect two tables in Hibernate? (Give annotations)
**A:** Tables are connected by mapping entity relationships using the following annotations:
* `@OneToOne`
* `@OneToMany`
* `@ManyToOne`
* `@ManyToMany`
(Often paired with `@JoinColumn` to specify the foreign key column mapping the two tables).

---

## Part 2: Airtel — Java Developer Interview Experience [22 LPA+]

>
> **Candidate Profile:** Shweta Gupta (~6 years experience in Java, Spring Boot, Microservices) • **Role:** Senior Java Developer • **Application:** Naukri (shortlisted in ~1 week) • **Rounds:** 4 (`HackerEarth` Online Test → Tech Round 1 → Tech Round 2 → Managerial) • **Outcome:** Offer received
>
> **Already covered above (skipped duplication):** N+1 Select Problem in JPA (see [Section 6](#6-hibernate--jpa) — tip: pair `JOIN FETCH` or `@EntityGraph` with automated query-count assertions via `datasource-proxy` or Hibernate `Statistics` in integration tests rather than only squinting at SQL logs).

### Round 1: Online Coding Test (HackerEarth — 90 Minutes)

The test had a tight timer split across two parts:
* **MCQs:** Core Java, Collections, Multithreading, and output-based Spring Boot questions.
* **Coding:** Two array problems (the candidate did not recall the second prompt, only that it was array-implementation based).

#### Q1 (Coding): Given an integer array and target `k`, find the length of the longest subarray whose sum equals `k`.
**Why interviewers ask this:** Naive candidates reach for a two-pointer sliding window, which **breaks silently when the array contains negative integers or zeros**. The optimal `O(n)` solution uses **prefix sums + earliest-index `HashMap`**.

```java
import java.util.HashMap;
import java.util.Map;

public final class LongestSubarraySumK {

    private LongestSubarraySumK() {}

    /**
     * Handles positive, negative, and zero values in O(n) time and O(n) space.
     * Uses long for prefix sums to prevent int overflow on large inputs.
     */
    public static int longestSubarray(int[] nums, long target) {
        if (nums == null || nums.length == 0) {
            return 0;
        }

        // Maps prefixSum -> FIRST index where that sum occurred (maximizes length).
        Map<Long, Integer> firstIndexBySum = new HashMap<>();
        firstIndexBySum.put(0L, -1); // Subarray starting at index 0

        long prefixSum = 0L;
        int maxLen = 0;

        for (int i = 0; i < nums.length; i++) {
            prefixSum += nums[i];

            Integer earlierIdx = firstIndexBySum.get(prefixSum - target);
            if (earlierIdx != null) {
                maxLen = Math.max(maxLen, i - earlierIdx);
            }

            // Only store the first occurrence so (i - earlierIdx) stays maximal.
            firstIndexBySum.putIfAbsent(prefixSum, i);
        }
        return maxLen;
    }
}
```

* **Trade-off note:** If inputs are guaranteed strictly positive (`nums[i] > 0`), a sliding window drops space from `O(n)` to `O(1)` while preserving `O(n)` time. Always clarify constraints before coding.

---

### Round 2: Technical Round 1 (~1 Hour — Core Java & Spring Boot)

A calm, depth-first round where the interviewer asked a follow-up question after every single answer. Started with a concise self-introduction covering modules owned and daily responsibilities.

#### Q2: How does `HashMap` work internally, and what happens when two keys share the same `hashCode()`?
**Under-the-hood mechanics (Java 8+):**
1. **Hash perturbation:** `HashMap.hash(Object key)` computes `(h = key.hashCode()) ^ (h >>> 16)` to spread high-order entropy into the lower bits used for bucket indexing.
2. **Bucket index:** Computed via `(table.length - 1) & hash` (requires `table.length` to always be a power of 2 so bitwise AND substitutes for slower modulo division).
3. **Collision chaining:** Colliding entries link inside the same bucket as a singly linked list (`Node<K,V>`), comparing keys with `hash == e.hash && (k == key || key.equals(k))`.
4. **Treeification (`O(n)` → `O(log n)`):** Once a bucket reaches `TREEIFY_THRESHOLD = 8` **and** total table capacity is at least `MIN_TREEIFY_CAPACITY = 64`, the bucket converts into a Red-Black Tree (`TreeNode<K,V>`). Otherwise, the map resizes first to reduce collisions. Under a healthy hash function, the Poisson probability of 8 keys landing in one bucket is under `10^-7`. When shrinking/removing drops a tree bucket to `UNTREEIFY_THRESHOLD = 6` (hysteresis gap avoids thrashing), it converts back to a linked list.
5. **Resizing:** When `size > capacity * loadFactor` (default `16 * 0.75 = 12`), the table doubles. In Java 8+, entries split cleanly into low/high buckets via `(e.hash & oldCap) == 0` without rehashing, eliminating Java 7's head-insertion circular-list infinite loop.

#### Q3 (Follow-up): What happens if you use a mutable object as a `HashMap` key?
If a field involved in `hashCode()` / `equals()` changes *after* insertion:
* `map.get(key)` hashes the **new** state, probes the wrong bucket, and returns `null` even though the entry is still stored inside the old bucket.
* `map.remove(key)` fails for the same reason, turning the orphaned entry into a **memory leak** until the entire map is discarded or cleared.
* **Exception case:** If the map resizes later, the mutated entry may be re-indexed into its new bucket — creating baffling, intermittent Heisenbugs.
* **Fix:** Use immutable keys (Java `record` with immutable fields, `String`, `Integer`, `UUID`) or compute identity exclusively on `final` fields.

#### Q4: What is the difference between Fail-Fast and Fail-Safe iterators?
| Dimension | Fail-Fast (`ArrayList`, `HashMap`) | Fail-Safe / Snapshot (`CopyOnWriteArrayList`) | Weakly Consistent (`ConcurrentHashMap`) |
|:---|:---|:---|:---|
| **Mechanism** | Tracks structural `modCount` vs iterator `expectedModCount` | Copies the entire backing array on every write | Traverses live lock-free buckets with volatile reads |
| **Concurrent modification** | Best-effort `ConcurrentModificationException` (not a guaranteed concurrency contract) | Never throws; iterator sees snapshot from creation time | Never throws; may or may not reflect concurrent writes |
| **Write cost** | `O(1)` amortized | `O(n)` array copy + GC churn under write-heavy loads | Low (CAS + per-bucket lock) |
| **Best use case** | Single-threaded loops (use `iterator.remove()` for safe deletion) | Read-heavy, rare-write registries (event listeners, routing tables) | High-concurrency caches, counters, maps |

#### Q5: Java 8 Diamond Problem — If a class implements two interfaces with identical `default` method signatures, what happens?
It **fails to compile** with `class X inherits unrelated defaults for show() from types InterfaceA and InterfaceB`. Java refuses to guess because both interfaces are at equal hierarchy depth. You must override the method explicitly and disambiguate with `InterfaceName.super`:

```java
interface InterfaceA {
    default String show() { return "A"; }
}

interface InterfaceB {
    default String show() { return "B"; }
}

public class Resolver implements InterfaceA, InterfaceB {
    @Override
    public String show() {
        return InterfaceA.super.show() + "+" + InterfaceB.super.show();
    }
}
```

*(Rule nuance: A concrete superclass method always wins over an interface `default` method — "class wins" rule — and a more specific sub-interface wins over its super-interface.)*

#### Q6: What is the difference between `synchronized` and `ReentrantLock`? When would you choose `ReentrantLock`?
Both are reentrant mutual-exclusion monitors with identical JMM *happens-before* semantics on lock release → acquire. Under the hood, `ReentrantLock` builds on `AbstractQueuedSynchronizer` (AQS) using a `volatile int state` and a CLH wait queue; `synchronized` uses JVM object headers (Mark Word) and OS mutex inflation (`ObjectMonitor`).

Choose `ReentrantLock` when you need:
* **Timed lock acquisition (`tryLock(timeout, unit)`):** Prevents indefinite deadlocks and enables fail-fast degradation under contention.
* **Interruptible waiting (`lockInterruptibly()`):** Allows shutdown hooks or task cancellations to break waiting threads cleanly.
* **Fairness policy (`new ReentrantLock(true)`):** Reduces starvation at the cost of lower throughput (~10x slower under heavy contention due to forced queue wake-ups).
* **Multiple `Condition` queues:** Separate `notFull` / `notEmpty` wait sets (as used in `ArrayBlockingQueue`), impossible with a single monitor `wait()/notify()`.

```java
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public final class BoundedResourceGuard {
    private final ReentrantLock lock = new ReentrantLock();

    public boolean tryExecute(Runnable task, long timeoutMs) throws InterruptedException {
        if (!lock.tryLock(timeoutMs, TimeUnit.MILLISECONDS)) {
            return false; // Fail fast instead of piling up blocked threads
        }
        try {
            task.run();
            return true;
        } finally {
            lock.unlock(); // Always release inside finally, ONLY after successful acquisition
        }
    }
}
```

* **Java 21 Virtual Threads note:** Prior to JDK 24 (JEP 491), blocking inside a `synchronized` block pinned the OS carrier thread; `ReentrantLock` avoids pinning and remains the safer choice for I/O-adjacent locking on Java 21 LTS.

#### Q7: Scenario — Two Spring beans depend on each other (circular dependency). How does Spring handle it, and how should you fix it?
* **Field / Setter Injection (Legacy):** Spring's `DefaultSingletonBeanRegistry` uses a **3-level cache** (`singletonObjects`, `earlySingletonObjects`, `singletonFactories`) to expose an early reference (or AOP proxy via `SmartInstantiationAwareBeanPostProcessor`) before dependency population finishes. However, **since Spring Boot 2.6**, circular references are **disabled by default** (`spring.main.allow-circular-references=false`) because they mask architectural coupling.
* **Constructor Injection:** Always fails fast at startup with `BeanCurrentlyInCreationException` because neither bean can finish construction before the other exists.
* **Resolution hierarchy (best → fallback):**
  1. **Refactor (preferred):** Extract shared orchestration/logic into a third coordinator bean, or decouple the reverse edge using Spring application events (`ApplicationEventPublisher`).
  2. **`@Lazy` on one constructor parameter (tactical):** Injects a dynamic proxy placeholder so bean creation completes; the real target resolves on first invocation (still fragile if invoked in `@PostConstruct`).
  3. **Avoid** flipping `spring.main.allow-circular-references=true` globally — it merely postpones design rot and breaks deterministically ordered startup checks.

#### Q8: What is the difference between `REQUIRED` and `REQUIRES_NEW` transaction propagation in Spring?
* **`Propagation.REQUIRED` (default):** Joins an existing physical transaction if one is active; otherwise opens a new one. If an inner method throws and marks the transaction rollback-only (`UnexpectedRollbackException`), the **entire** outer transaction rolls back even if the caller catches the exception!
* **`Propagation.REQUIRES_NEW`:** Suspends the outer transaction (unbinds its JDBC `Connection` from `TransactionSynchronizationManager`), acquires a **brand-new JDBC `Connection`** from the pool, runs an independent commit/rollback, and resumes the outer transaction afterward. Classic use case: writing an immutable audit/error log even when the outer business transaction rolls back.
* **Production deadlock trap (HikariCP starvation):** If your pool has `maximumPoolSize = 10` and 10 concurrent requests hold outer `REQUIRED` connections while trying to open inner `REQUIRES_NEW` connections, **all 10 threads deadlock** waiting for an 11th connection until `connectionTimeout` expires. Fix: isolate audit writes onto a separate small pool, publish asynchronously after commit (`@TransactionalEventListener` / Outbox), or size the pool strictly above max concurrent nested borrows.

#### Q9: If you call a `@Transactional` method from another method inside the same class, will the transaction work?
**No.** Spring applies `@Transactional` (and `@Async`, `@Cacheable`, `@Retryable`) via **proxy-based AOP** (JDK dynamic proxy or CGLIB subclass). An internal `this.innerMethod()` call bypasses the proxy completely — so annotations on `innerMethod()` (including `REQUIRES_NEW` or read-only routing) are **silently ignored**.

* **Fixes (cleanest → pragmatic):**
  1. **Extract to a separate `@Service` bean** (preferred — preserves single responsibility and guarantees proxy interception).
  2. **Programmatic `TransactionTemplate`** inside the same class when you need fine-grained transaction boundaries without creating extra beans.
  3. **Self-injection** (`@Autowired @Lazy private OrderService self; self.innerMethod();`) — works, though couples the bean to Spring's proxy model.
  4. **AspectJ compile-time / load-time weaving** (`@EnableTransactionManagement(mode = AdviceMode.ASPECTJ)`) — modifies bytecode directly so even `this.` calls are intercepted.

---

### Round 3: Technical Round 2 (Senior Architect — Microservices, Kafka, Performance & Prod)

A scenario-heavy architectural round with minimal textbook theory.

#### Q10: Explain your current project's architecture — how many services exist, how they communicate (REST vs Kafka), and why each protocol was chosen.
**How to structure a Principal-level answer:**
1. **Request path:** Edge/API Gateway (TLS termination, JWT validation, rate limiting, correlation ID injection) → Domain Microservices → Owned Data Stores / Read Replicas / Caches.
2. **Synchronous REST / gRPC** when the caller **needs an immediate answer** to return to the user (auth check, balance lookup, order validation) — acknowledging tight temporal coupling and tail-latency amplification (`p99` compounds across hops).
3. **Asynchronous Kafka** when the caller only needs to record a durable fact and **decouple downstream fan-out** (order created → billing, inventory, analytics, notifications) — absorbing traffic spikes, surviving consumer downtime, and enabling replayability.

#### Q11: Scenario — One API calls three downstream services sequentially and is very slow. How do you make it faster?
1. **Check data dependencies first:** Only parallelize independent calls (or run a DAG where step C depends on A+B).
2. **Parallel fan-out with `CompletableFuture` on a bounded custom `ExecutorService`:** **Never** run blocking HTTP/JDBC I/O on `ForkJoinPool.commonPool()` — you will starve parallel streams and other async tasks JVM-wide.
3. **Explicit per-call timeouts & graceful degradation:** Use `.orTimeout(...)` + HTTP client connect/read timeouts + `.exceptionally(...)` fallbacks for non-critical enrichments (e.g., recommendations).
4. **Caching & payload trimming:** Put Redis / Caffeine (L1) in front of hot, slow-changing reads; evaluate whether responses can be denormalized or batched to eliminate chatty RPCs.
5. **Java 21 LTS upgrade:** Consider Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`) with a `Semaphore` bulkhead when doing high-concurrency blocking I/O.

```java
import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;

public record OrderSummary(String profile, String loyalty, String recommendations) {}

public final class OrderAggregationService {
    private final ExecutorService ioExecutor; // Dedicated bounded pool (or managed virtual-thread executor)

    public OrderAggregationService(ExecutorService ioExecutor) {
        this.ioExecutor = ioExecutor;
    }

    public OrderSummary fetchSummary(String userId) {
        CompletableFuture<String> profileFuture = CompletableFuture
                .supplyAsync(() -> callProfileService(userId), ioExecutor)
                .orTimeout(300, TimeUnit.MILLISECONDS); // Critical: fail fast on timeout

        CompletableFuture<String> loyaltyFuture = CompletableFuture
                .supplyAsync(() -> callLoyaltyService(userId), ioExecutor)
                .orTimeout(300, TimeUnit.MILLISECONDS)
                .exceptionally(ex -> "UNAVAILABLE"); // Non-critical fallback

        CompletableFuture<String> recsFuture = CompletableFuture
                .supplyAsync(() -> callRecommendationsService(userId), ioExecutor)
                .orTimeout(250, TimeUnit.MILLISECONDS)
                .exceptionally(ex -> "DEFAULT");

        return CompletableFuture.allOf(profileFuture, loyaltyFuture, recsFuture)
                .thenApply(ignored -> new OrderSummary(
                        profileFuture.join(),
                        loyaltyFuture.join(),
                        recsFuture.join()))
                .join();
    }

    private String callProfileService(String userId) { return "profile:" + userId; }
    private String callLoyaltyService(String userId) { return "gold"; }
    private String callRecommendationsService(String userId) { return "bundle-a"; }
}
```

#### Q12: Scenario — Service B is down and Service A keeps calling it. How do you stop the failure from cascading?
Layer **defense-in-depth** with Resilience4j:
1. **`TimeLimiter` + HTTP client connect/read timeouts:** Bound how long any thread waits (`connectTimeout = 200ms`, `readTimeout = 500ms`).
2. **`CircuitBreaker`:** Tracks sliding window failure/slow-call rate (e.g., 50% over last 20 calls). Transitions `CLOSED → OPEN` (fail fast, serve fallback or stale cache), then after `waitDurationInOpenState` moves to `HALF_OPEN` to probe recovery with a capped number of calls.
3. **`Retry` with exponential backoff + jitter (only on idempotent operations!):** Never retry non-idempotent POST payments without an `Idempotency-Key`. Note Resilience4j's default aspect ordering: `Retry` wraps `CircuitBreaker` (or place `CircuitBreaker` outside `Retry` if you want each physical call recorded once without retry storms inflating latency).
4. **`Bulkhead`:** Caps concurrent in-flight calls to Service B so a slow dependency cannot hijack all threads needed for healthy endpoints.

#### Q13: How do you ensure a Kafka message is not processed twice?
True deduplication requires **both** producer-side and consumer-side guarantees — Kafka's `enable.idempotence=true` alone does **not** stop duplicate business side effects on consumers!
* **Producer side:** Enable `enable.idempotence=true` (automatically enforces `acks=all`, `retries=Integer.MAX_VALUE`, `max.in.flight.requests.per.connection <= 5`). Brokers deduplicate retried batches using `(ProducerID, Epoch, SequenceNumber)` within the producer session.
* **Consumer side (Idempotent Consumer / Inbox Pattern):**
  * Assign every business event a globally unique `eventId` (UUIDv7 / composite natural key).
  * Inside the **same local database transaction** as the business mutation, insert `(event_id, processed_at)` into a `processed_events` table protected by a `UNIQUE` primary key constraint.
  * If a duplicate arrives (rebalance, crash before commit, upstream retry), catch the unique-constraint violation (`INSERT ... ON CONFLICT DO NOTHING` / `DataIntegrityViolationException`), acknowledge the offset, and skip reprocessing.
* **Edge case — External non-DB side effects:** If calling a payment gateway or sending an SMS, pass `eventId` as the downstream `Idempotency-Key` so the external call is itself idempotent.

#### Q14 (Follow-up): What happens if a Kafka consumer crashes mid-processing, and how do you handle offsets and poison messages?
* **Auto-commit danger (`enable.auto.commit=true`):** Offsets commit on a background timer *regardless* of whether business logic finished — a crash after auto-commit causes **silent data loss**.
* **Process-then-commit (At-Least-Once):** Set `enable.auto.commit=false` and Spring Kafka `AckMode.MANUAL_IMMEDIATE` (or `AckMode.RECORD`). Persist the DB change **first**, then commit the offset. If the pod dies between DB commit and offset commit, the message redelivers — and the idempotent consumer check (Q13) safely ignores it.
* **Poison pills & retries:** Never loop forever on a malformed payload (blocks the partition and stalls `max.poll.interval.ms`, causing a **rebalance storm**!). Use Spring Kafka's `DefaultErrorHandler` with bounded exponential backoff retries; after exhaustion, route the record (plus original headers, exception stack trace, topic/partition/offset) to a **Dead Letter Topic (DLT)** (`<topic>.DLT`) for alerting, inspection, and selective replay.

#### Q15: How do you manage one transaction spanning three microservices?
Distributed two-phase commit (2PC / XA) destroys availability and holds locks across network boundaries. Use the **Saga Pattern** (each service commits its own local DB transaction and emits an event or responds to an orchestrator; failures trigger semantic **compensating transactions**):
* **Choreography:** Services react to Kafka domain events autonomously. Lower initial coupling, great for 2–3 simple steps; hard to debug cyclic flows or global timeouts at scale.
* **Orchestration:** A central state-machine coordinator (e.g., Temporal, Camunda, or a persisted Spring state machine) invokes commands and tracks exact compensation order. Better observability, explicit retries, and clear SLA handling.
* **Critical glue — Transactional Outbox Pattern:** Never update your DB and call `kafkaTemplate.send(...)` as two separate uncoordinated steps (dual-write bug). Insert the domain row **and** an `outbox_events` row in the same local ACID transaction; relay to Kafka via Debezium CDC or a polling publisher (`FOR UPDATE SKIP LOCKED`).

#### Q16: Production Scenario — Your service's memory keeps growing and restarts with `OutOfMemoryError` every 2 days. How do you find the root cause?
**Always lead with diagnosis before proposing fixes** (do not blindly bump `-Xmx`!):
1. **Confirm leak signature in telemetry:** Inspect Grafana / Micrometer / Prometheus dashboards (JVM heap *used* vs *committed* sawtooth after Full GC, Metaspace, Direct/off-heap buffers, native thread count). Check if the container was actually **OOMKilled by cgroup** (`exit code 137`, native/off-heap leak) versus a JVM `java.lang.OutOfMemoryError: Java heap space`.
2. **Capture the heap dump safely:** Ensure production JVM flags include `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/`. For live inspection before the crash (prefer a canary/draining pod because STW pauses traffic), run `jcmd <pid> GC.heap_dump /dumps/live.hprof` or `jmap -dump:live,format=b,file=/dumps/live.hprof <pid>`. Take **two dumps hours apart** to diff growing object counts.
3. **Analyze with Eclipse MAT / VisualVM:** Check the **Dominator Tree** and **Leak Suspects** report, inspecting the shortest path to **GC Roots**.
4. **Top real-world culprits:** Unbounded `static Map` / in-memory caches without eviction (Caffeine/TTL), unclosed `ThreadLocal` values on pooled servlet threads, accumulating event listeners/callbacks, or huge Hibernate persistence contexts in batch jobs missing periodic `flush()` + `clear()`.
5. **Fix, add regression guard, verify:** Patch the leak, confirm flat sawtooth baseline under soak testing, and alert on post-GC heap occupancy ratio (`> 75%`).

#### Q17: Distributed Tracing — One request traverses 5 microservices. How do you trace it end to end?
1. **Edge generation:** At the API Gateway, generate a globally unique trace ID (or accept a valid inbound W3C `traceparent` header: `00-<trace-id>-<span-id>-<flags>`).
2. **Context propagation:** Propagate `traceparent` (plus baggage/correlation ID) automatically across every HTTP (`RestClient`/`WebClient`) and **Kafka header** hop using **Micrometer Tracing** bridged to **OpenTelemetry** (Spring Boot 3+ standard; replaces Spring Cloud Sleuth).
3. **Structured log correlation:** Inject `traceId` and `spanId` into **SLF4J MDC** so JSON logs emitted by all 5 services can be stitched instantly in Loki/ELK/Splunk.
4. **Span collection & sampling:** Export spans asynchronously to **Zipkin / Tempo / Jaeger** with **head- or tail-based sampling** (e.g., sample 100% of error / slow `> 1s` traces, 1–5% of healthy traffic) to control storage cost.
5. **Async trap:** MDC is `ThreadLocal`-backed — clear it in `finally` blocks and propagate context explicitly across `CompletableFuture` executors (Micrometer `ContextSnapshot` / Spring `ContextPropagatingTaskDecorator`).

#### Q18 (Live Coding — Streams): Find duplicate elements in a `List<Integer>`.
Solved in ~2 minutes in a shared editor. Know **both** approaches and call out the parallel-stream trap:

```java
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

public final class DuplicateFinder {

    private DuplicateFinder() {}

    // Approach 1: O(n) single pass — sequential streams ONLY (HashSet is NOT thread-safe!)
    public static Set<Integer> findDuplicatesSequential(List<Integer> numbers) {
        Set<Integer> seen = new HashSet<>();
        return numbers.stream()
                .filter(n -> !seen.add(n))
                .collect(Collectors.toSet());
    }

    // Approach 2: Pure, side-effect-free (safe for parallel streams, preserves deterministic keys)
    public static List<Integer> findDuplicatesPure(List<Integer> numbers) {
        return numbers.stream()
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
                .entrySet().stream()
                .filter(e -> e.getValue() > 1L)
                .map(Map.Entry::getKey)
                .toList(); // Java 16+ unmodifiable list
    }
}
```

---

### Round 4: Managerial Round (Discussion & Leadership)

Focused on ownership, composure under pressure, and real production judgment:
* Most difficult production issue you personally resolved (use **STAR + metrics + root cause + preventive guardrail**).
* Disagreement with a tech-stack or architectural design decision (disagree objectively with benchmarks/trade-offs, then commit cleanly once decided).
* Requirement change arriving **2 days before release** (quantify blast radius, negotiate phased scope / feature flag vs release slip, never silently ship untested code).
* How you mentor junior developers as a Senior Engineer (constructive PR reviews explaining *why*, pairing on debugging, owning small features end-to-end).
* **Production outage at 2:00 AM** — first steps (triage blast radius & mitigate/rollback first to restore SLA, communicate clearly on incident bridge, preserve logs/dumps for blameless post-mortem next day).
* Why are you leaving your current company, and why Airtel?
* Expected CTC & notice period.

---

## Part 3: Airtel — Java Developer Interview Experience [20 LPA+]

>
> **Candidate Profile:** Neha Singh Thakur (~4 years experience in Java, Spring Boot, Microservices, REST APIs) • **Role:** Java Backend Developer • **Application:** Naukri (recruiter call in 3–4 days covering stack, CTC, notice period, location: Noida / Pune) • **Rounds:** 3 (Tech Round 1 → Tech Round 2 → HR) • **Outcome:** Offer letter within 10 days
>
> **Already covered above (skipped duplication):** `@Transactional` self-invocation proxy bypass (see [Part 2, Q9](#q9-if-you-call-a-transactional-method-from-another-method-inside-the-same-class-will-the-transaction-work) — Neha also faced this exact bug in production; note that AspectJ weaving removes the proxy boundary completely when bean extraction isn't viable).

### Round 1: Technical Round 1 (Project Deep Dive ~50 Min & Production Scenarios)

#### Q19: "Tell me about a time something worked perfectly on your local machine but completely broke in production."
Interviewers ask this to separate textbook learners from engineers who have shipped to production.
* **Neha's real case:** A Spring `@Scheduled` job executed locally every run but **failed silently in production** because `@EnableScheduling` was present in a dev-only/local config class and missing from the production configuration profile.
* **Other high-signal production parity bugs to keep ready:**
  * Missing or mismatched environment variables / profile overrides (`application-prod.yml`).
  * Different JVM version, GC flags, or container memory limits (`-XX:MaxRAMPercentage` vs fixed `-Xmx`).
  * Case-sensitivity differences (macOS APFS/Windows vs Linux ext4) or default charset/timezone drift (`UTC` vs `IST`).
  * Concurrency race conditions that never manifest under single-user local smoke tests.
* **Principal prevention:** Run integration tests against **Testcontainers** matching production DB/Kafka versions, enforce startup `@ConfigurationProperties` validation (`@Validated` + `@NotBlank`), emit metrics/heartbeats for scheduled jobs so silent non-execution pages you immediately, and treat config as code.

#### Q20: Scenario — A shared `HashMap` inside a Spring singleton bean stored temporary user session data. Under load testing, users started seeing each other's data. What went wrong?
* **Root cause:** Spring beans default to **singleton scope** (one instance shared by all Tomcat request threads). `java.util.HashMap` has **zero synchronization and no happens-before memory barriers**. Concurrent writes cause lost updates, torn visibility, stale reads, and corrupted bucket structures — causing User A's request thread to read User B's entry.
* **Important Java 8+ correction:** Candidates often claim `ConcurrentHashMap` uses "segment-level locking." That was **Java 7 only** (`Segment[]`). In **Java 8+**, `ConcurrentHashMap` uses a flat `Node<K,V>[]` array with **lock-free CAS** for empty-bucket inserts and **per-bucket `synchronized` locks on the head node** for collisions — allowing far higher write concurrency.
* **Architectural Principal upgrade:** Even swapping `HashMap` → `ConcurrentHashMap` only fixes single-JVM thread safety! In a horizontally scaled Kubernetes deployment (multiple pods behind a load balancer), **storing user session state inside JVM memory still breaks sticky-less routing and loses sessions on pod restart**. Use **Redis** (Spring Session) or stateless signed tokens (JWT) — and key strictly by a cryptographically random `sessionId`, never a shared mutable field.

#### Q21: How do you prevent breaking existing clients when releasing a new REST API version without forcing immediate upgrades?
* **Backward-compatible evolution first:** Additive changes (adding optional JSON fields or endpoints) rarely need a new version at all — design clients to ignore unknown fields (`DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES = false`).
* **When a breaking change is unavoidable, compare versioning strategies:**
  * **URI path versioning (`/api/v1/orders` → `/api/v2/orders`):** Easiest to route at the API Gateway, cache in CDNs, and debug in logs (used by Neha's team).
  * **Media-type / `Accept` header versioning (`application/vnd.airtel.order.v2+json`):** Keeps URIs resource-pure (RESTful purist preference) at the cost of harder curl/browser testing and CDN `Vary: Accept` cache complexity.
  * **Query parameter (`?version=2`):** Simple but often awkward with strict caching keys.
* **Zero-surprise deprecation lifecycle (6-month window):** Emit RFC `Deprecation` and `Sunset` HTTP response headers, document exact diffs + migration guides, track per-version consumer traffic via API Gateway metrics, actively notify owners of remaining `v1` callers, and only decommission when traffic hits zero (or agrees to cutover).

#### Q22: Saga Edge Case — Order Service orchestrates Inventory deduction, Payment charging, and Email Notification. Payment succeeds and Inventory deducts, but Email Notification fails. How do you handle it?
*(General Saga Choreography vs Orchestration and Transactional Outbox are covered in [Part 2, Q15](#q15-how-do-you-manage-one-transaction-spanning-three-microservices). The critical unique distinction here is **critical vs non-critical side effects**.)*
* **Do NOT roll back the order or refund the customer just because an email failed!** Sending a confirmation email is a **non-critical, idempotent, eventually consistent side effect**.
* **Correct behavior:**
  * **Inventory / Payment failure (critical pivot failure):** Trigger a **compensating transaction** (e.g., `ReleaseInventoryCommand`) to restore stock and mark the order `FAILED`.
  * **Notification failure (post-pivot side effect):** Persist the order as `CONFIRMED`, publish `OrderConfirmedEvent` via Transactional Outbox to Kafka, retry asynchronously with exponential backoff, and park persistent failures in a **DLT** (with customer fallback such as in-app status or SMS).
* **Interview gold:** Explicitly name the **Pivot Transaction** (the point of no return — usually *Payment Capture*). Steps *before* the pivot are **compensatable**; steps *after* the pivot are **retryable** until they succeed.

#### Q23: Cascading Failure Incident — Deployed Friday evening, Saturday morning shows HTTP 500s from a flaky downstream, and by Saturday afternoon your own service's thread pool is exhausted and crashes. What happened and what should have been in place?
*(General Resilience4j patterns are covered in [Part 2, Q12](#q12-scenario--service-b-is-down-and-service-a-keeps-calling-it-how-do-you-stop-the-failure-from-cascading). This question probes **thread-pool saturation forensics**.)*
* **Forensics:** A *hard* fast `500` rarely exhausts threads; a **slow, hanging downstream** (missing/infinite socket read timeout) pins every incoming Tomcat worker thread (default `200` threads) waiting on I/O. Once all `200` workers stall, even unrelated endpoints like `/actuator/health` stop responding — Kubernetes **liveness probes fail** and repeatedly restart pods in a **CrashLoop / retry storm**.
* **Mandatory protections:**
  1. **Aggressive connect + read timeouts** sized below the caller's SLA budget (e.g., `200ms` connect, `800ms` read).
  2. **Bulkhead isolation** (Resilience4j Semaphore or ThreadPool Bulkhead) capping calls to that downstream to e.g. `30` of `200` threads so healthy APIs stay responsive.
  3. **Circuit Breaker** opening fast when slow-call/failure rate breaches threshold, returning cached/degraded fallback, and probing recovery via `HALF_OPEN`.
  4. **Safe deployment hygiene:** Canary/blue-green rollouts + automated rollback gates — and avoid deploying risky unverified changes right before Friday evening peak/low-staffing windows.

---

### Round 2: Technical Round 2 (Coding & Microservices Architecture)

#### Q24 (Coding — No Built-in Sorting): Given a `List<String>`, find the top two most frequently occurring words without using any built-in sorting method.
Must handle **ties**, **empty lists**, and **all words sharing the same frequency** in `O(n)` time (no `Collections.sort()`, no `Stream.sorted()`, no `PriorityQueue` sorting shortcut).

```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class TopTwoFrequentWords {

    private TopTwoFrequentWords() {}

    public record TopTwoResult(int firstFreq, List<String> firstWords,
                               int secondFreq, List<String> secondWords) {}

    /**
     * O(n) time, O(u) space (u = unique words). Preserves all ties at rank 1 and rank 2.
     */
    public static TopTwoResult findTopTwo(List<String> words) {
        if (words == null || words.isEmpty()) {
            return new TopTwoResult(0, List.of(), 0, List.of());
        }

        Map<String, Integer> freq = new HashMap<>();
        for (String word : words) {
            if (word != null) {
                freq.merge(word, 1, Integer::sum);
            }
        }

        int firstFreq = 0;
        int secondFreq = 0;
        List<String> firstWords = new ArrayList<>();
        List<String> secondWords = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : freq.entrySet()) {
            String word = entry.getKey();
            int count = entry.getValue();

            if (count > firstFreq) {
                // Demote current rank 1 down to rank 2
                secondFreq = firstFreq;
                secondWords = firstWords;

                firstFreq = count;
                firstWords = new ArrayList<>();
                firstWords.add(word);
            } else if (count == firstFreq) {
                firstWords.add(word);
            } else if (count > secondFreq) {
                secondFreq = count;
                secondWords = new ArrayList<>();
                secondWords.add(word);
            } else if (count == secondFreq && secondFreq > 0) {
                secondWords.add(word);
            }
        }

        return new TopTwoResult(firstFreq, List.copyOf(firstWords),
                                secondFreq, List.copyOf(secondWords));
    }
}
```

* **Edge cases covered:** `null`/empty input returns empty lists; single unique word or all-words-tied leaves `secondFreq = 0, secondWords = []` cleanly; multiple words tied at rank 1 or rank 2 are all retained.

#### Q25 (Live Coding — Java Streams): Given a `List<Transaction>` (`amount`, `date`, `category`), compute the total transaction amount per category for transactions in the last 30 days.
**Principal upgrades over naive answers:**
1. Use **`BigDecimal` instead of `double`** for monetary sums (avoids binary floating-point rounding drift like `0.1 + 0.2 = 0.30000000000000004`).
2. Inject **`java.time.Clock`** instead of calling `LocalDate.now()` inline so unit tests are deterministic across midnight/DST/time zones.

```java
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

public final class TransactionAggregator {

    public record Transaction(BigDecimal amount, LocalDate date, String category) {}

    private TransactionAggregator() {}

    public static Map<String, BigDecimal> totalByCategoryLast30Days(
            List<Transaction> transactions, Clock clock) {
        if (transactions == null || transactions.isEmpty()) {
            return Map.of();
        }

        LocalDate today = LocalDate.now(clock);
        LocalDate cutoff = today.minusDays(30);

        return transactions.stream()
                .filter(Objects::nonNull)
                .filter(tx -> tx.date() != null
                        && !tx.date().isBefore(cutoff)
                        && !tx.date().isAfter(today)) // Exclude accidental future-dated rows
                .collect(Collectors.groupingBy(
                        Transaction::category,
                        Collectors.reducing(
                                BigDecimal.ZERO,
                                tx -> tx.amount() == null ? BigDecimal.ZERO : tx.amount(),
                                BigDecimal::add)));
    }
}
```

#### Q26: Database-per-Service — You have 12 microservices, each with its own DB. Service A needs data owned by Service B without direct DB access. How do you solve it?
**Rule zero: Never allow cross-database access or foreign-key joins across service boundaries.** Sharing databases couples schemas, breaks independent deployability, causes surprise table-lock contention, and turns every migration into a coordinated multi-team outage.

| Approach | How It Works | Pros | Cons / Trade-offs |
|:---|:---|:---|:---|
| **1. Synchronous API (`REST` / `gRPC`)** | Service A calls Service B live when handling a request | Strong read-after-write freshness; zero duplicated storage | Adds hop latency (`p99` multiplies), reduces availability if B is down (needs cache + circuit breaker) |
| **2. Event-Carried State Transfer / Local Read Projection (CQRS)** | Service B publishes state-change events to Kafka (via Outbox); Service A maintains a denormalized local read table | Sub-millisecond local reads, survives Service B downtime, scales independently | Eventual consistency (staleness lag), storage duplication, must handle out-of-order events & backfill/replay |
| **3. API Composition (BFF / Aggregator)** | API Gateway or aggregator queries A & B in parallel (`CompletableFuture`) | Keeps domain services cleanly decoupled | Poor fit for cross-service sorting/pagination/filtering over large datasets |

#### Q27: Monolith vs Microservices — Core Trade-offs & Essential Microservices Patterns
| Dimension | Modular Monolith | Microservices |
|:---|:---|:---|
| **Deployment & scaling** | Single artifact; scale entire app together | Independent deployability & per-service autoscaling |
| **Transactions & consistency** | Single ACID database transaction | Distributed Saga / Outbox / eventual consistency |
| **Latency & debugging** | In-process method calls (`ns`); simple stack traces | Network RPCs (`ms`), retries, partial failures; needs tracing |
| **Organizational fit** | Small teams (`< 20` devs), evolving domain boundaries | Multiple autonomous teams owning clear bounded contexts |

* **Essential patterns expected at 4–6 YOE:** API Gateway, Service Discovery, Circuit Breaker, Bulkhead, Timeout/Retry, Saga, Transactional Outbox, CQRS, Database-per-Service, Distributed Tracing.

---

### Round 3: HR Round (Partial Recall)

Questions remembered by the candidate:
* *"You have spent 3+ years at your current company — what are they not giving you that you hope to find at Airtel?"* (Frame positively toward scale, telecom-grade throughput, and growth — never vent about your current manager.)
* *"Tell me about a time something you built went wrong in production. What happened and what did you do?"* (Own the mistake clearly, explain mitigation → root cause → automated guardrail added afterward.)
* *"How do you feel about working with global clients (teams in the UK and Singapore)?"* (Highlight clear async documentation, overlap hours, and crisp written status updates.)
* Salary expectations & notice period.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Airtel Java Interviews

Airtel's Java backend loops (20–22 LPA+ track) aggressively pivot away from syntax trivia toward **production failure forensics, Spring AOP internals, Kafka delivery semantics, and bounded concurrency**.

### The Senior Framing Strategy (First 60 Seconds)
1. **State Non-Negotiable Invariants Upfront:** Before proposing a pattern or drawing boxes, state the correctness contract (e.g., *"Every payment state change must be strictly idempotent under at-least-once Kafka delivery,"* or *"Order state and outbox event must commit atomically inside one local DB transaction"*).
2. **Anchor with Capacity Math & Hardware Physics:** Back decisions with concrete numbers — Little's Law (`L = lambda × W`) for Tomcat/executor sizing, HikariCP formula (`connections ≈ (core_count × 2) + effective_spindle_count`), `HashMap` Poisson treeification threshold (`8` + capacity `64`), and `double` vs `BigDecimal` binary representation precision.
3. **Proactively Call Out Failure Boundaries:** Don't wait for the interviewer to ask *"what if Service B hangs?"* — immediately address slow-I/O thread saturation, duplicate delivery on consumer crashes, `REQUIRES_NEW` pool deadlocks, and proxy bypasses.
4. **Close with Day-2 Operational Realism:** Tie designs to observability and recovery — Micrometer/OpenTelemetry `traceparent` + MDC logs, DLT alerting & replay procedures, Prometheus post-GC heap ratios, and graceful `Sunset` deprecation metrics.

### Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We turned on `enable.idempotence=true` on our Kafka producer — so our messages will never be processed twice, right?"
* **Junior/Mid Answer:** *"Yes, Kafka guarantees exactly-once processing once `enable.idempotence=true` is enabled on the producer."*
* **Principal Rebuttal:**
  > *"`enable.idempotence=true` only guarantees **producer-to-broker deduplication** within a single producer session using `(PID, Epoch, SequenceNumber)`. It does nothing if the upstream service emits the same business command twice, or if the **consumer crashes after writing to its DB but before committing the Kafka offset**. End-to-end deduplication requires an **Idempotent Consumer** — inserting a unique `event_id` into a `processed_events` table inside the **same local DB transaction** as the domain mutation (and passing an `Idempotency-Key` to external HTTP APIs)."*

#### Trap 2: "To log errors even when a transaction rolls back, I'll add `@Transactional(propagation = REQUIRES_NEW)` on a helper method in the same `@Service` class."
* **Junior/Mid Answer:** *"Great, `REQUIRES_NEW` pauses the outer transaction and commits the audit log independently."*
* **Principal Rebuttal:**
  > *"That fails in **two** ways in production. First, calling `this.logError()` inside the same bean **bypasses the Spring AOP proxy**, so `REQUIRES_NEW` is silently ignored and the log rolls back with the outer transaction. Second, even after extracting it to a separate bean, `REQUIRES_NEW` holds **two simultaneous HikariCP connections per request thread** — under a burst equal to `maximumPoolSize`, every thread deadlocks waiting for a second connection until timeout. Prefer publishing the audit event asynchronously via `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMPLETION)` or writing to a separate isolated pool."*

#### Trap 3: "For our slow API calling 3 services, we'll wrap them in `CompletableFuture.supplyAsync()` and fix our shared `HashMap` using `ConcurrentHashMap`'s segment locks."
* **Junior/Mid Answer:** *"Default `CompletableFuture` runs them in parallel cleanly, and `ConcurrentHashMap` locks one of 16 segments so it scales great."*
* **Principal Rebuttal:**
  > *"Two subtle flaws: (1) `supplyAsync()` without an executor uses **`ForkJoinPool.commonPool()`**, sized to `cores - 1`. Blocking HTTP calls will starve every parallel stream and async task in the JVM — always pass a **bounded custom `ExecutorService`** (or Java 21 virtual-thread executor with a bulkhead) plus explicit `orTimeout(...)` budgets. (2) Segment locking was **Java 7**. Since **Java 8**, `ConcurrentHashMap` uses **CAS for empty buckets and per-bucket `synchronized` head-node locks**. And if the data is user session state across multiple Kubernetes pods, move it out of JVM memory into **Redis** or stateless JWTs."*

#### Trap 4: "In our Order Saga, inventory deducted and payment captured, but the email notification failed — let's compensate payment and inventory to keep everything consistent."
* **Junior/Mid Answer:** *"Yes, in a Saga, if any step fails we must run compensating transactions for all previous steps."*
* **Principal Rebuttal:**
  > *"Refunding a customer who successfully paid because an SMTP relay hiccuped destroys revenue and UX. Identify the **Pivot Transaction** (*Payment Capture*). Steps **before** the pivot (inventory reservation) are **compensatable**; steps **after** the pivot (email, SMS, analytics) are **retryable and idempotent**. Mark the order `CONFIRMED`, write `OrderConfirmedEvent` to the **Transactional Outbox**, retry email asynchronously with exponential backoff, and route persistent failures to a **DLT** with ops alerting."*

#### Trap 5: "Our Spring Boot pod hits `OutOfMemoryError` every 2 days — let's double `-Xmx` and schedule a nightly restart."
* **Junior/Mid Answer:** *"Doubling the heap gives us more breathing room and prevents the crash during business hours."*
* **Principal Rebuttal:**
  > *"Bumping `-Xmx` only stretches the crash window from 2 days to 4 days — and makes Full GC pauses twice as brutal. First verify via container/Prometheus metrics whether it is JVM heap exhaustion versus cgroup **OOMKill (exit 137 / off-heap leak)**. Capture two live heap dumps hours apart (`jcmd <pid> GC.heap_dump`) or `-XX:+HeapDumpOnOutOfMemoryError`, inspect the **Dominator Tree** and shortest path to GC Roots in **Eclipse MAT**, eliminate the retained reference (unbounded static map, missing `ThreadLocal.remove()`, huge JPA persistence context), and verify a flat post-GC baseline."*

### Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`HashMap` internals** | *"Stores in buckets, turns into a tree after 8 elements."* | Explains hash perturbation (`h ^ (h >>> 16)`), power-of-2 bitmasking, `TREEIFY_THRESHOLD=8` **plus** `MIN_TREEIFY_CAPACITY=64`, `UNTREEIFY_THRESHOLD=6`, and mutable-key bucket drift leaks. |
| **`ConcurrentHashMap`** | *"It uses segment-level locking to be thread-safe."* | Corrects to **Java 8+ CAS + per-bucket node `synchronized` locking**, weakly consistent iterators, and notes why single-JVM state still breaks in multi-pod deployments. |
| **Spring `@Transactional`** | *"Put `@Transactional` on the method and use `REQUIRES_NEW` for logs."* | Explains JDK/CGLIB proxy self-invocation bypass, `UnexpectedRollbackException` trap, **HikariCP nested-connection deadlock**, and `AFTER_COMPLETION` / Outbox alternatives. |
| **Kafka guarantees** | *"Set `enable.idempotence=true` and commit offsets manually."* | Distinguishes producer session dedup vs end-to-end **Inbox `UNIQUE(event_id)`** DB transactions, rebalance-storm prevention via **DLT**, and Transactional Outbox against dual writes. |
| **Resilience under outage** | *"Add a Resilience4j circuit breaker and retries."* | Diagnoses **slow-I/O Tomcat thread exhaustion**, combines connect/read timeouts + **Bulkhead isolation** + jittered retries *only* for idempotent calls + `HALF_OPEN` recovery probes. |
| **Money & Date Streams** | *"Use `summingDouble` and `LocalDate.now()`."* | Uses **`BigDecimal`** (avoids binary floating-point rounding bugs) and injects **`Clock`** for deterministic UTC/DST-safe tests. |
| **OOM troubleshooting** | *"Increase `-Xmx` and restart the container."* | Distinguishes Heap OOM vs cgroup OOMKill (`137`), captures **differential heap dumps** with `jcmd`, analyzes Dominator Tree in Eclipse MAT, and adds post-GC occupancy alerts. |
| **Distributed tracing** | *"Log a UUID in each microservice."* | Standardizes on W3C **`traceparent`**, Micrometer Tracing + OpenTelemetry across HTTP **and** Kafka headers, SLF4J MDC propagation across async executors, and tail-based sampling. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

* **Java Concurrency & Collections:** [Java Collections Deep Dive](/technical-knowledge/java/java-collections) • [Thread Pools & Connection Pooling](/technical-knowledge/java/thread-pools-and-connection-pooling) • [Java Virtual Threads](/technical-knowledge/java/java-virtual-threads)
* **Spring Boot & Transactions:** [Spring `@Transactional` Deep Dive](/technical-knowledge/spring/spring-transactional-deep-dive) • [Spring Boot Internals](/technical-knowledge/spring/spring-boot-internals) • [Spring Boot Top 40 Scenarios (5–10 Yrs)](/technical-knowledge/spring/spring-boot-top-40-scenarios-5-10-yrs)
* **Kafka Reliability & Ordering:** [Kafka Producer Idempotency](/technical-knowledge/kafka/producer/producer-idempotency) • [Exactly-Once vs Deduplication](/technical-knowledge/kafka/advanced/exactly-once-vs-dedup) • [Rebalance Storms](/technical-knowledge/kafka/advanced/rebalance-storms)
* **Microservices, Resilience & Data:** [Saga Pattern](/technical-knowledge/system-design/saga-pattern) • [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern) • [Circuit Breaker Pattern](/technical-knowledge/system-design/circuit-breaker-pattern) • [Database Patterns for Microservices](/technical-knowledge/database/database-patterns-microservices)
* **Observability:** [DevOps & Distributed Observability](/technical-knowledge/devops/devops-observability)
