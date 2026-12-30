---
id: cognizant-fresher-java-developer-interview
title: Cognizant Fresher Technical Interview Experience & Questions
description: A comprehensive list of real technical interview questions and answers from a Cognizant Java Developer campus interview for freshers. Covers Core Java, Collections Framework, OOPs, and SQL.
tags:
  - Java
  - Fresher
  - Collections Framework
  - OOPs
  - SQL
  - Interview Experience
  - Cognizant
---

# Cognizant Fresher Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Cognizant campus placement interview for a Fresher Java Developer role. The technical round heavily focused on Core Java fundamentals, the Collections Framework, Object-Oriented Programming (OOP), and basic Database concepts.

---

## 1. Java Collections Framework

### Q: What is the difference between `ArrayList` and `LinkedList`?
**A:** * **`ArrayList`:** Uses a dynamic array internally to store elements. It provides extremely fast read access ($O(1)$) using an index but is slow for insertions and deletions in the middle because it requires shifting elements. It is preferred for read-heavy operations.
* **`LinkedList`:** Uses a doubly-linked list internally. It makes insertions and deletions much faster ($O(1)$ once positioned) but random access is slow ($O(n)$) because it must traverse the nodes. It is suited for scenarios with frequent insertions and removals.

### Q: Which is faster for insertion in the middle: `ArrayList` or `LinkedList`, and why?
**A:** A `LinkedList` is significantly faster for insertion in the middle. This is because inserting a new node simply requires updating the pointers of the neighboring nodes. An `ArrayList` is slower because it has to physically shift all the elements that come after the insertion index one position to the right to create space.

### Q: Why does `ArrayList` have an $O(1)$ `get()` method but `LinkedList` has an $O(n)$ `get()` method?
**A:** `ArrayList` stores elements in a continuous, contiguous block of memory, allowing Java to mathematically calculate the exact memory address of any index instantly. `LinkedList` stores elements as scattered, independent nodes connected by pointers. To reach a specific index, Java must traverse the chain node-by-node from the beginning (or end), making it slower.

### Q: What is the default size of an `ArrayList` and how does it grow?
**A:** By default, an `ArrayList` starts with an initial capacity of **10** (once the first element is added). When the array becomes completely full, it automatically grows by increasing its size by **50%** (1.5 times) of its current capacity. 

### Q: What exactly happens internally when an `ArrayList` becomes full?
**A:** When it becomes full, it automatically triggers a resize operation. Internally, it creates a brand new array with a larger capacity (usually 1.5x the old size). It then copies all existing elements from the old array into the new array. Because of this copying process, resizing is considered an expensive operation.

### Q: Can we store primitive types in an `ArrayList`?
**A:** No, we cannot store raw primitive types (like `int`, `double`, `char`) directly in an `ArrayList` or any Java Collection because collections only work with Objects. However, Java handles this seamlessly using **Wrapper Classes** (like `Integer`, `Double`). Through a feature called **Autoboxing**, Java automatically converts primitive values into their corresponding Wrapper objects when adding them to a list.

### Q: Why do we override the `equals` and `hashCode` methods?
**A:** We override them to define how objects should be logically compared based on their internal data (like an Employee ID) rather than simply comparing their memory references. This is critically important when using hash-based collections like `HashMap` or `HashSet`. If both methods are not overridden consistently, the collections will behave unpredictably, leading to duplicate objects being stored or data lookups failing completely.

### Q: What happens if `hashCode` is the same but `equals` is false?
**A:** This causes a **Hash Collision**. Both objects will be routed to the exact same hash bucket in the `HashMap`. The map then uses the `equals()` method to differentiate between the objects residing in that bucket. It does not break the application's functionality, but if collisions happen frequently, it degrades the map's lookup performance from $O(1)$ to $O(n)$ (or $O(\log n)$ with modern Java trees).

### Q: What happens if `equals` is true but `hashCode` is different?
**A:** This breaks the Java contract. The `HashMap` will treat the logically identical objects as completely different keys because they will generate different hash codes and be routed to different buckets. Duplicates will accidentally be stored. When you try to look up the data later using an identical object, the map will look in the wrong bucket and return `null`, causing lookup failures.

---

## 2. Core Java & Object-Oriented Programming (OOP)

### Q: What is the difference between an `Error` and an `Exception`?
**A:** Both represent problems during execution, but they differ in severity:
* **`Error`:** Represents critical, system-level issues (like `OutOfMemoryError` or `StackOverflowError`) that an application generally cannot recover from. You should not try to catch them.
* **`Exception`:** Represents problems that a programmer can anticipate and recover from using `try-catch` blocks (like `NullPointerException` or `IOException`), allowing the application to continue running gracefully.

### Q: What are the 4 main pillars of OOP?
**A:** 1. **Encapsulation:** Protecting data by hiding it and exposing it via controlled methods.
2. **Inheritance:** Promoting code reuse by allowing a child class to inherit properties from a parent.
3. **Polymorphism:** Allowing a single action or method to behave differently based on the object (Overloading and Overriding).
4. **Abstraction:** Hiding complex implementation details and exposing only the essential features to the user.

### Q: What is an Abstract Class and where do we use it in a project?
**A:** An abstract class is a class declared with the `abstract` keyword that cannot be instantiated. It can contain both abstract (unimplemented) and non-abstract (implemented) methods. We use it when we want to share common logic, fields, and code across closely related classes, while simultaneously forcing those child classes to implement specific, distinct behaviors.

### Q: What is an Interface and what is a Functional Interface? Give an example.
**A:** * **Interface:** A blueprint of a class that defines a strict contract by declaring abstract methods that implementing classes must define.
* **Functional Interface:** A special type of interface that contains exactly **one abstract method**. They are primarily used to enable Lambda Expressions in Java. 
* *Example:* `Runnable` (which only has the `run()` method) or `Comparator`.

### Q: What is a Constructor? Can we override a constructor?
**A:** A constructor is a special method used to initialize an object exactly when it is created. It has the exact same name as the class and does not have a return type. 
**No**, constructors cannot be overridden because they belong to the specific class and are not inherited by child classes. However, they *can* be overloaded within the same class.

### Q: Explain Encapsulation vs. Inheritance.
**A:** * **Encapsulation:** Focuses on data security and hiding. You make class variables `private` and provide access via `public` getter and setter methods.
* **Inheritance:** Focuses on code reusability and establishing relationships. A subclass extends a parent class to acquire its properties and behaviors, reducing code duplication.

### Q: What is a Wrapper class and what are its uses?
**A:** Wrapper classes (like `Integer`, `Boolean`, `Double`) wrap primitive data types into fully-fledged Objects. 
* **Uses:** They are mandatory when working with the Java Collections Framework (which only accepts Objects). They also provide highly useful static utility methods (like `Integer.parseInt("123")`). Java handles the conversion automatically via Autoboxing and Unboxing.

---

## 3. SQL & Databases

### Q: What are the most common SQL commands?
**A:** * **DML (Data Manipulation):** `SELECT` (read), `INSERT` (add), `UPDATE` (modify), `DELETE` (remove).
* **DDL (Data Definition):** `CREATE`, `ALTER`, `DROP`, `TRUNCATE`.
* **Clauses:** `WHERE` (filtering), `JOIN` (combining tables), `GROUP BY` (aggregating data).

### Q: Explain `COMMIT` vs. `ROLLBACK`.
**A:** Both are used in database transaction management:
* **`COMMIT`:** Saves all data changes permanently to the database when all statements in a transaction execute successfully.
* **`ROLLBACK`:** Undoes all pending changes made in the current transaction if an error or exception occurs, reverting the database to its previous, consistent state.

### Q: What are ACID properties and where are they useful?
**A:** ACID stands for **A**tomicity (all-or-nothing execution), **C**onsistency (data remains valid according to rules), **I**solation (concurrent transactions do not interfere with each other), and **D**urability (committed data is saved permanently, even during power loss).
* **Use Case:** They are mandatory in critical systems where data integrity cannot be compromised, such as banking transfers, payment gateways, and e-commerce order processing.

### Q: Write a SQL query to get the top 5 employees with a salary above 1,00,000 and age above 40.
**A:**

```sql
SELECT * FROM employees 
WHERE salary > 100000 AND age > 40 
ORDER BY salary DESC 
LIMIT 5;
```

---

## Additional Interview Experiences (GenZ Career)

> The sections below consolidate two real Cognizant experienced-hire Java backend interviews (4–5 YOE) sourced from GenZ Career, deduplicated against the Fresher guide above and expanded with Principal-level engine mechanics, production gotchas, and Java 17/21 code.

---

## Part 2: Cracked Cognizant at 19 LPA With 5 Years of Java | Real Interview Questions

- **Candidate Profile:** Aditya Raza — ~5 YOE (Java, Spring Boot, Microservices), applied via Naukri portal
- **Interview Structure (3 Rounds):**
  1. **Technical Round 1:** Projects, Core Java, Spring Data JPA, Locking, N+1, and 2 coding problems
  2. **Technical Round 2:** Production scenarios across Kafka, Microservices resilience, Database tuning/partitioning, Caching (stale price design), Unit Testing, and Stream sorting
  3. **HR Round:** Notice period, current & expected compensation, and reason for switching
- **Already covered above (Part 1):** Basic `equals`/`hashCode` contract and Wrapper class/Autoboxing purpose — only deep under-the-hood supplements are added below.

### Technical Round 1: Core Java, Spring Data JPA & Coding

#### Q1: "Rate yourself in Java out of 10." (Calibration Trap)
**A:** This is a calibration probe, not a confidence check. Rating yourself `9` or `10` invites deep JVM bytecode, JMM memory ordering, GC pause-tuning, and compiler-optimization drills designed to expose gaps.
- **How to answer:** Give a calibrated **`7` or `8`**, anchored to specifics: *"I'd rate myself 7.5/10 — strong on Java 17/21 core language, concurrency (`CompletableFuture`, `ConcurrentHashMap`, lock semantics), Collections internals, and Spring/JPA production debugging, while still deepening my hands-on mastery of low-level GC ergonomics (ZGC/Shenandoah) and JIT/JFR profiling."*

#### Q2: Which Java version have you worked on?
**A:** Anchor your answer in **production LTS releases** (Java 8 → 11 → 17 → 21) and cite concrete runtime/API wins rather than a bare version number:
- **Java 8:** Lambdas, Streams, `Optional`, `CompletableFuture`, `java.time`, Metaspace replacing PermGen.
- **Java 11:** Compact Strings (introduced in 9, standard in 11 LTS), `HttpClient`, container-aware JVM flags (`UseContainerSupport`), G1 GC as default.
- **Java 17 LTS:** `record`, `sealed` classes, pattern matching for `instanceof`, text blocks, stronger encapsulation of JDK internals (`--add-opens`).
- **Java 21 LTS:** Virtual Threads (Project Loom — cheap blocking I/O at scale without carrier thread pinning hazards), sequenced collections, pattern matching for `switch`, Generational ZGC.

#### Q3: Is Java 100% object-oriented?
**A:** **No.** Java is predominantly object-oriented, but deliberately breaks pure OOP for performance and pragmatism:
1. **Primitive types** (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) are raw unboxed values on the stack or inline in arrays/fields — they have no object header, no vtable, and do not extend `Object`.
2. **`static` members** belong to the class (`Class` metadata in Metaspace) rather than an instance, so they can be invoked without object instantiation.
3. **Why this exists:** Pure objects require a 12–16 byte object header (Mark Word + Klass pointer on 64-bit HotSpot with compressed OOPs) plus heap indirection. Primitives eliminate allocation pressure and preserve CPU L1/L2 cache locality.

#### Q4: Why does Java have both `int` and `Integer`?
**A:** *(Wrapper basics and Autoboxing are already covered in Part 1.)* Under the hood on HotSpot:
- **`int`:** 32-bit raw value stored directly in stack frames, CPU registers, or packed contiguously inside `int[]`. Zero GC overhead and zero `NullPointerException` risk.
- **`Integer`:** Immutable heap object (typically 16 bytes on 64-bit compressed OOPs: 12-byte header + 4-byte `int value`, plus 4–8 bytes for each reference slot). Required by erased generics (`List<Integer>`) and nullable domain fields.
- **Production gotchas:**
  - `Integer.valueOf(int)` caches values `-128` to `127` (`IntegerCache`). Comparing with `==` appears to work for `100 == 100` but fails for `1000 == 1000` — always use `.equals()` or `Objects.equals()`.
  - Tight loops unboxing a `null` `Integer` throw `NullPointerException`; excessive autoboxing in hot paths allocates short-lived garbage that inflates young-gen GC frequency.

#### Q5: What would have happened if `String` were not immutable?
**A:** Mutability would break four foundational JVM and security invariants simultaneously:
1. **String Pool aliasing corruption:** Interned literals share a single heap instance in the String Pool. Mutating `"USD"` through one reference would silently corrupt every unrelated object holding that literal.
2. **Security & TOCTOU vulnerabilities:** Strings carry class names, JDBC URLs, file paths, and permission tokens. A caller could pass a validated path `"/app/public/file.txt"`, pass a security check, and mutate it on another thread to `"/etc/passwd"` before the OS syscall executes (Time-of-Check to Time-of-Use).
3. **`HashMap` / `HashSet` corruption:** `String` lazily caches its computed `hash` field (`private int hash;`). If the backing `byte[]` (Java 9+ Compact Strings) mutated after insertion, the key's bucket would no longer match its live hash, creating permanently unreachable entries.
4. **Thread safety & synchronization cost:** Immutable Strings are safely published across threads without `synchronized` blocks or defensive copying.

#### Q6: Can we overload a method of a `final` class?
**A:** **Yes.** Do not confuse **overloading** with **overriding**:
- **Overloading** defines multiple methods with the same name and different parameter lists inside the *same* class. It is resolved statically at **compile time** (`invokestatic` / `invokevirtual` targeting distinct descriptors) and is completely unaffected by `final`.
- **Overriding** redefines a superclass method in a *subclass* and is resolved dynamically at **runtime**. A `final` class forbids inheritance, so its methods cannot be *overridden* (and are implicitly `final`), yet they can freely be *overloaded* (e.g., `java.lang.String` is `final` and has numerous `indexOf(...)` and `valueOf(...)` overloads).

#### Q7: Explain the internal working of `HashMap`, the `equals`/`hashCode` contract, and what happens if `equals()` is not overridden.
**A:** *(The `equals`/`hashCode` contract rules are already covered in Part 1.)* Under the hood in Java 8–21:
- **Backing structure:** `Node<K,V>[] table` of power-of-two capacity (default `16`, load factor `0.75`, threshold `12`).
- **Hash perturbation & index calculation:** `HashMap` spreads high bits downward via `h ^ (h >>> 16)` to reduce collisions when the table is small, then maps to a bucket using bitwise AND: `(n - 1) & hash` (faster than modulo and requires `n` to be a power of 2).
- **Collision handling & treeification:** Buckets start as singly linked lists. When a single bucket exceeds `TREEIFY_THRESHOLD = 8` **and** table capacity is at least `MIN_TREEIFY_CAPACITY = 64`, the bucket converts into a Red-Black Tree (`TreeNode`), bounding worst-case lookup from `O(n)` to `O(log n)`. Below `UNTREEIFY_THRESHOLD = 6` during resize, it reverts to a linked list. (If capacity is `< 64`, `HashMap` resizes instead of treeifying.)
- **Resizing:** When `size > threshold`, capacity doubles (`newCap = oldCap << 1`). Each entry either stays at `index` or moves to `index + oldCap` depending on the newly exposed bit (`e.hash & oldCap == 0`).
- **Follow-up — What if you override `hashCode()` (or don't override `equals()` at all)?** `Object.equals()` defaults to reference identity (`this == obj`). Two distinct instances with identical business keys (e.g., `new UserKey(42L)`) will land in the same bucket if `hashCode()` matches, yet `equals()` returns `false`. `map.get(new UserKey(42L))` returns `null`, and `map.put(...)` inserts duplicate logical keys.

#### Q8: How do you create custom queries in Spring Data JPA?
**A:** Choose the lightest mechanism that matches query complexity and performance needs:
1. **Derived query methods:** Simple predicates parsed from method names at startup (e.g., `findByEmailAndStatus(String email, Status status)`). Keep short — long chains become unreadable.
2. **`@Query` with JPQL:** Entity-oriented queries portable across SQL dialects, validated by Hibernate at startup. Always bind parameters (`:email`) to prevent SQL injection and preserve prepared-statement plan caching.
3. **`@Query(value = "...", nativeQuery = true)`:** Plain SQL for vendor-specific features (CTEs, window functions, PostgreSQL JSONB operators, `FOR UPDATE SKIP LOCKED`, partial indexes).
4. **DML updates (`@Modifying` + `@Transactional`):** For bulk `UPDATE`/`DELETE` JPQL/native queries, set `clearAutomatically = true` (and `flushAutomatically = true` when prior unflushed changes matter) so the Persistence Context (`L1` cache) does not hold stale entities.
5. **Dynamic queries & projections:** Use `Specification<T>` / QueryDSL for dynamic filters and interface/record DTO projections to avoid hydrating full entity graphs.

```java
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumberAndStatus(String orderNumber, OrderStatus status);

    @Query("""
        select new com.example.order.OrderSummary(o.id, o.totalAmount, o.status)
        from Order o
        where o.customerId = :customerId and o.createdAt >= :since
        order by o.createdAt desc
        """)
    List<OrderSummary> findRecentSummaries(@Param("customerId") Long customerId,
                                           @Param("since") Instant since);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Order o set o.status = :status where o.id = :id and o.status = :expected")
    int transitionStatus(@Param("id") Long id,
                         @Param("expected") OrderStatus expected,
                         @Param("status") OrderStatus status);
}
```

#### Q9: What is the difference between Optimistic and Pessimistic Locking?
**A:**

| Dimension | Optimistic Locking (`@Version`) | Pessimistic Locking (`SELECT ... FOR UPDATE`) |
|:---|:---|:---|
| **Core Assumption** | Conflicts are rare; validate at commit/flush time | Conflicts are frequent; block competitors up front |
| **DB Mechanism** | `UPDATE tbl SET ..., version = version + 1 WHERE id = ? AND version = ?` (0 rows updated → `OptimisticLockException` / `ObjectOptimisticLockingFailureException`) | Acquires database row/gap locks (`PESSIMISTIC_READ` = shared, `PESSIMISTIC_WRITE` = exclusive) for the transaction duration |
| **Concurrency & Throughput** | High — no DB locks held during read/think time | Lower — waiting threads hold DB connections from HikariCP, risking pool exhaustion |
| **Failure Modes** | Retry storms under hot-key contention | Deadlocks, lock wait timeouts, InnoDB gap-lock contention |
| **Best Fit** | Profile updates, CMS edits, low-contention orders | Financial balance debits, inventory seat reservation, high-contention counters |

- **Production nuance:** Optimistic locking also works naturally across HTTP think-time (return `ETag` / `version` in `GET`, enforce `If-Match` or version check on `PATCH`). Pessimistic locks must **never** be held across remote HTTP/Kafka calls — always keep the transaction boundary minimal and configure `jakarta.persistence.lock.timeout`.

#### Q10: How do you identify and resolve N+1 queries in JPA/Hibernate?
**A:**
- **What it is:** Fetching `N` parent rows executes `1` query, then iterating over a lazy association (or accidentally misconfigured eager association loaded via JPQL) executes `N` additional queries — turning one screen load into `1 + N` DB round trips.
- **How to identify:**
  1. Enable SQL logging temporarily in dev/staging (`spring.jpa.show-sql=false`, prefer `logging.level.org.hibernate.SQL=DEBUG` + `datasource-proxy` / `p6spy`).
  2. Assert max SQL statement counts in integration tests via Hibernate `Statistics` (`statistics.getPrepareStatementCount()`).
  3. Catch it in production via APM spans (OpenTelemetry JDBC instrumentation) and `pg_stat_statements`.
- **How to resolve:**
  1. **`JOIN FETCH` in JPQL:** Loads parent + child in a single SQL `JOIN`.
  2. **`@EntityGraph(attributePaths = {"items"})`:** Declarative fetch plan without rewriting JPQL.
  3. **`@BatchSize(size = 50)` / `default_batch_fetch_size`:** Turns `N` queries into `ceil(N / 50)` `WHERE parent_id IN (?, ?, ...)` queries — safe with pagination!
  4. **DTO projections:** Select only the flat columns needed by the API contract.
- **Critical trap (`HHH90003004`):** Never combine `JOIN FETCH` on a *collection* (`@OneToMany`) with `Pageable` (`LIMIT`/`OFFSET`). Hibernate fetches **all** rows into JVM heap and paginates in memory, risking `OutOfMemoryError`. Instead, paginate parent IDs first, then run a second query `WHERE o.id IN (:ids)` with `JOIN FETCH`.

#### Q11: Coding — Find the character with the maximum frequency without using any inbuilt method.
**A:** Here we avoid `Map`, `String.toCharArray()`, `Character.isLetter()`, and stream helpers — using only primitive indexing, `length()`, and `charAt()` (the minimal primitives required to traverse a `String` in Java). Using an `int[65536]` frequency array covers the entire Unicode BMP in `O(n)` time and `O(1)` auxiliary space (fixed 256 KB array; for ASCII-only inputs, `int[256]` uses 1 KB).

```java
public final class MaxFrequencyChar {

    private MaxFrequencyChar() {}

    public static char findMaxFrequencyChar(String input) {
        if (input == null || input.length() == 0) {
            throw new IllegalArgumentException("Input string must not be null or empty");
        }

        // Fixed array covers ASCII (use 65536 for full BMP chars); no HashMap or helper APIs
        int[] freq = new int[256];
        char maxChar = input.charAt(0);
        int maxCount = 0;

        for (int i = 0; i < input.length(); i++) {
            char ch = input.charAt(i);
            if (ch >= freq.length) {
                throw new IllegalArgumentException("Non-extended-ASCII char encountered: " + ch);
            }
            int count = ++freq[ch];
            // Strictly greater keeps the earliest-reaching char deterministic on ties
            if (count > maxCount) {
                maxCount = count;
                maxChar = ch;
            }
        }
        return maxChar;
    }
}
```
- **Edge cases to call out in the interview:** `null`/empty input, tie-breaking rules (first occurrence vs. lexicographically smallest), whitespace/case sensitivity, and surrogate pairs (emojis/supplementary Unicode code points beyond BMP).

#### Q12: Coding — Create an `Employee` class and convert `List<Employee>` into a `Map` keyed by Employee ID using Java 8+ Streams.
**A:** Using a Java 17+ `record` keeps the model immutable, concise, and free of boilerplate `equals`/`hashCode`.

```java
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public record Employee(long id, String name, String department, BigDecimal salary) {}

public class EmployeeMapper {
    public static Map<Long, Employee> toMapById(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.toMap(
                Employee::id,
                Function.identity(),
                // Merge function prevents IllegalStateException on duplicate IDs
                (existing, replacement) -> replacement,
                LinkedHashMap::new
            ));
    }
}
```
- **Two classic `Collectors.toMap` traps:**
  1. Without the 3rd argument (merge function), duplicate keys throw `IllegalStateException: Duplicate key`.
  2. `Collectors.toMap` calls `Map.merge()` internally, which throws `NullPointerException` if the **value mapper returns `null`** (even when `HashMap` itself allows `null` values).

---

### Technical Round 2: Kafka, Microservices, Databases, Caching & Testing

#### Q13: Explain your project and why you are using Apache Kafka.
**A:** Frame Kafka around the specific architectural properties that plain synchronous REST or traditional JMS queues cannot deliver:
1. **Temporal decoupling & backpressure absorbing:** Producers write at peak burst rates without waiting for slow downstream consumers; Kafka buffers events durably on disk.
2. **Append-only immutable log & replayability:** Events are persisted per partition segment with configurable retention/compaction, enabling disaster recovery, new consumer onboarding from offset `0`, and audit trails.
3. **Horizontal fan-out & independent consumer groups:** One order event can independently drive billing, inventory, notifications, and analytics without changing the producer.
4. **Sequential disk I/O + zero-copy (`sendfile`):** Brokers bypass JVM heap copies when serving consumers from OS page cache, sustaining hundreds of MB/s throughput with low CPU overhead.
- **When *not* to use Kafka:** Request-reply RPC requiring sub-10ms synchronous answers, complex ad-hoc message routing/priority queues (prefer RabbitMQ/SQS), or low-volume CRUD apps where a DB table suffices.

#### Q14: Dual-Write Problem — You publish an order event to Kafka, then the DB transaction fails. How do you prevent inconsistent state?
**A:** Never perform an uncoordinated dual write (`kafkaTemplate.send()` + `repository.save()`). Even reversing the order fails: if the DB commits and the JVM crashes before Kafka acks, the event is lost forever.
- **Production Solution — Transactional Outbox Pattern:**
  1. Inside the **single local ACID database transaction**, insert/update the `orders` row **and** insert the serialized event into an `outbox_events` table (`id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload`, `created_at`, `published_at`).
  2. Both writes commit atomically or roll back together.
  3. An asynchronous relay publishes outbox rows to Kafka:
     - **Option A (Preferred at scale):** CDC via **Debezium** tailing PostgreSQL WAL / MySQL binlog → near-real-time, zero polling load, preserves commit order.
     - **Option B (Simpler ops):** Scheduled poller using `SELECT ... FOR UPDATE SKIP LOCKED` to claim batches safely across multiple pods, publish with `acks=all` + idempotent producer, and mark published.
- **Delivery guarantee:** Transactional Outbox provides **at-least-once** delivery to Kafka (the relay can crash after Kafka ACKs and before updating `published_at`), so downstream consumers **must be idempotent**.

#### Q15: How do you avoid processing the same Kafka message again (idempotent consumer)?
**A:** Kafka consumers are **at-least-once** by default (rebalances, crashes before offset commit, or upstream outbox retries cause redelivery).
- **Atomic Idempotency Pattern:**
  1. Producer attaches a globally unique deterministic `eventId` (e.g., UUIDv7 or `orderId:eventType:version`) in record headers/payload.
  2. Consumer disables auto-commit (`enable.auto.commit=false`).
  3. Inside **one local DB transaction**, perform an atomic insert into `processed_events(event_id PRIMARY KEY, processed_at)` alongside the business mutation (`INSERT ... ON CONFLICT (event_id) DO NOTHING`).
     - If `0` rows inserted → duplicate already committed; skip business side effect safely and commit offset.
     - If `1` row inserted → apply business change and commit both DB rows together.
  4. Commit Kafka offset **only after** the DB transaction succeeds.
- **Pitfall:** Checking `existsById()` and then saving in a separate step creates a TOCTOU race condition under concurrent redelivery. Rely on the **database `PRIMARY KEY` / `UNIQUE` constraint**, not an application-level `SELECT`-then-`INSERT`. Schedule TTL cleanup/partition dropping on `processed_events` so the table does not grow unbounded.

#### Q16: Your team increases Kafka topic partitions from `3` to `12`. Can this affect message ordering?
**A:** **Yes — and this breaks ordering even when every message uses the same partition key.**
- **Why:** Kafka guarantees strict ordering **only within a single partition**. The default partitioner routes keyed records via:
  ```text
  partition = toPositive(murmur2(keyBytes)) % numPartitions
  ```
- When `numPartitions` changes from `3` to `12`, `murmur2(key) % 3` and `murmur2(key) % 12` frequently produce **different partitions** for the same key (e.g., `order-42` moves from partition `1` to partition `7`). Because consumers read partitions independently in parallel, a newer event on partition `7` can be processed **before** an older event still waiting in lag on partition `1`.
- **Mitigations:**
  1. Over-provision partition counts up front (sized for 2–3 years of peak throughput and max consumer parallelism).
  2. Create a **new topic** with `12` partitions, drain the old `3`-partition topic completely, and cut over producers/consumers during a controlled window.
  3. Carry a monotonic `aggregateVersion` / sequence number inside the payload and enforce order/idempotency at the consumer (reject or buffer out-of-order stale versions).

#### Q17: Producer logs show a message was published, but the consumer never processes it. How do you troubleshoot end-to-end?
**A:** Walk systematically from **producer → broker/topic → consumer group → application code**:
1. **Verify producer actually got a broker ACK:** Confirm `acks=all` (not fire-and-forget `acks=0`), no silent callback error, and log the exact `topic`, `partition`, and `offset` returned in `RecordMetadata`.
2. **Verify the record exists on the broker:** Check topic offsets (`kafka-get-offsets.sh` or AdminClient) and inspect the specific partition/offset with `kafka-console-consumer.sh --partition <p> --offset <o> --max-messages 1`.
3. **Check consumer group health & lag:** Run `kafka-consumer-groups.sh --describe --group <g>`. Look for:
   - Group state stuck in `PreparingRebalance` / `CompletingRebalance` (rebalance storm, slow processing exceeding `max.poll.interval.ms`).
   - `CURRENT-OFFSET` advancing with no side effect (code silently swallowing exception / wrong filter) vs. `CURRENT-OFFSET` frozen with rising `LAG` (consumer stuck/crashed).
   - `auto.offset.reset=latest` with a brand-new group ID missing messages written before the group joined.
4. **Inspect consumer logs & environment:** Check `SerializationException` / poison pills, schema registry mismatches, mismatched `bootstrap.servers` / topic name typo, missing ACL `READ` permissions, `isolation.level=read_committed` waiting on an aborted/open producer transaction, or message routed to a Dead Letter Topic (DLT).

#### Q18: You call a downstream microservice that is degraded. How do you prevent cascading failures?
**A:** Apply defense-in-depth so one slow dependency cannot exhaust upstream Tomcat/Jetty threads or HikariCP connections:
1. **Aggressive, explicit timeouts:** Always set both **connect** and **read** timeouts (never infinite defaults!). Ensure upstream timeout budget > downstream timeout budget.
2. **Circuit Breaker (Resilience4j):** Tracks rolling failure/slow-call rates. When threshold trips:
   - **`CLOSED` → `OPEN`:** Fails fast immediately without hitting the broken downstream, freeing threads and letting the dependency recover.
   - **`OPEN` → `HALF_OPEN`:** After `waitDurationInOpenState`, allows a small probe batch (`permittedNumberOfCallsInHalfOpenState`) to decide whether to close or reopen.
3. **Bulkhead isolation:** Cap concurrent calls per downstream dependency (thread-pool or semaphore bulkhead) so one degraded partner consumes at most its quota.
4. **Bounded retries + exponential backoff + jitter + retry budget:** Retry **only idempotent** operations on transient failures (`503`, timeouts), and never retry blindly when a circuit is `OPEN` (prevents retry amplification storms).
5. **Graceful fallbacks & load shedding:** Return cached stale data, degraded default responses, or `503 Service Unavailable` early rather than queuing unbounded work.

#### Q19: Your database is responding slowly. How do you optimize DB calls systematically?
**A:** Follow evidence before guessing:
1. **Locate the culprit:** Check slow query log / `pg_stat_statements` / APM DB spans ranked by *total execution time* (`calls * mean_time`), not just single worst query.
2. **Read the execution plan:** Run `EXPLAIN (ANALYZE, BUFFERS)` (PostgreSQL) or `EXPLAIN ANALYZE` (MySQL 8+). Watch for `Seq Scan` on large tables, bad row estimates (`rows` vs actual), disk spills (`Sort Method: external merge`), and nested-loop explosions.
3. **Fix schema & indexes:** Create composite indexes following the **ESR rule (Equality, Sort, Range)** and leftmost-prefix rule; consider covering indexes (`INCLUDE (...)`) for index-only scans; eliminate implicit type casts and functions on indexed columns that defeat B+Tree seeks.
4. **Fix query shape:** Eliminate `SELECT *` (fetch only needed columns), fix N+1 loops, replace deep `OFFSET` pagination with keyset/cursor pagination (`WHERE (created_at, id) < (?, ?)`).
5. **Check concurrency & pool saturation:** Inspect lock waits, long-running open transactions blocking MVCC vacuum/undo cleanup, and HikariCP pool starvation (`pending threads`, `acquire time`).
6. **Scale reads appropriately:** Route heavy analytics to read replicas (tolerating replication lag) and place hot immutable/semi-static reads behind Redis/Caffeine.

#### Q20: What is partitioning in a database?
**A:** **Horizontal table partitioning** physically splits one large logical table into smaller child segments (partitions) based on a **partition key** while applications continue querying the single parent table name.
- **Common strategies:**
  - **Range:** Time-series/orders by month or day (e.g., `orders_2026_12`). Enables fast **partition pruning** and instant archival (`DROP TABLE` instead of expensive `DELETE` + vacuum).
  - **List:** Discrete regions, tenants, or currencies (`US`, `EU`, `APAC`).
  - **Hash:** Even write distribution across `N` buckets when no natural range exists.
- **Production trade-offs & gotchas:**
  - Queries *without* the partition key scan **all** partitions (scatter-gather overhead).
  - Primary/unique keys in PostgreSQL/MySQL **must include the partition key** — global uniqueness across partitions is not enforced natively.
  - **Partitioning vs. Sharding:** Partitioning keeps all chunks on **one DB instance** (helps B+Tree height, buffer-pool locality, and maintenance); sharding distributes chunks across **multiple physical DB servers** (solves write/storage ceiling at the cost of cross-shard transactions and distributed routing).

#### Q21: What is caching, and what caching strategies do you use?
**A:** Caching keeps hot data in faster memory (L1 in-process **Caffeine** at ~50–100 ns; L2 distributed **Redis** at ~0.5–2 ms) to avoid repeated disk/DB queries (~5–50 ms+).
- **Core strategies:**
  - **Cache-Aside (Lazy Loading):** App reads cache → on miss, reads DB → writes to cache with TTL. Simple, resilient, only caches data actually requested.
  - **Read-Through:** Cache library itself loads from DB on miss (hides cache logic from callers).
  - **Write-Through:** App writes to cache, which synchronously writes to DB before returning. Keeps cache warm and consistent, adds write latency.
  - **Write-Behind (Write-Back):** Writes hit cache first and flush asynchronously to DB in batches. Highest write throughput, risks data loss if cache crashes before flush.
- **Key production guards:** Jitter TTLs to prevent synchronized expiration (**cache avalanche**), single-flight/distributed mutex to prevent **cache stampede** (thundering herd on hot expired keys), and cache negative sentinels briefly to prevent **cache penetration** on missing IDs.

#### Q22: You update a product price to ₹1,500, yet some users still see ₹1,000. How do you design the cache for price-sensitive data?
**A:** Stale pricing directly causes revenue loss or legal disputes. Never rely on a single long-lived cache overwrite:
1. **Update DB first, then DELETE (invalidate) the cache key:** Never update DB and `SET` the new value in cache — two concurrent writers can overwrite DB in order `A → B` and cache in reverse order `B → A`, leaving stale data indefinitely until TTL expiry. Deleting forces the next reader to reload authoritative state.
2. **Short TTL + delayed double-delete / CDC invalidation:** Keep a short safety TTL (e.g., 30–60s) on browse-catalog keys. For stronger consistency, emit an invalidation event from the **Transactional Outbox / Debezium CDC** when the price row commits (guarantees invalidation even if the app crashes right after DB commit).
3. **Multi-node L1 local cache invalidation:** If instances run Caffeine L1 in front of Redis, broadcast the evicted `productId` via **Kafka** (dedicated compact/fan-out consumer group per pod) or **Redis Pub/Sub** so every JVM evicts its local copy immediately.
4. **Checkout-time source of truth (non-negotiable invariant):** Store monetary amounts as `BigDecimal` / integer minor units (never `double`/`float`). Treat cached catalog prices as **display hints only** — on `Add to Cart` / `Place Order`, re-validate the authoritative price (and `priceVersion`) **directly against the primary database**, rejecting mismatches explicitly so the user confirms any price change before payment.

#### Q23: Coding/Testing — Write two unit test cases using Mockito: one for `createEmployee` and one for `deleteEmployee`.
**A:** Use JUnit 5 + Mockito (`@ExtendWith(MockitoExtension.class)`), testing both state/return values and interaction invariants (including negative/not-found branches):

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeService employeeService;

    @Test
    void createEmployee_shouldPersistAndReturnSavedEmployee() {
        Employee input = new Employee(null, "Aarav", "Engineering", new BigDecimal("1800000"));
        Employee saved = new Employee(101L, "Aarav", "Engineering", new BigDecimal("1800000"));
        when(employeeRepository.existsByEmail("aarav@example.com")).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenReturn(saved);

        Employee result = employeeService.createEmployee(input, "aarav@example.com");

        ArgumentCaptor<Employee> captor = ArgumentCaptor.forClass(Employee.class);
        verify(employeeRepository).save(captor.capture());
        assertEquals("Engineering", captor.getValue().department());
        assertEquals(101L, result.id());
    }

    @Test
    void deleteEmployee_whenExists_shouldDeleteById() {
        Employee existing = new Employee(101L, "Aarav", "Engineering", new BigDecimal("1800000"));
        when(employeeRepository.findById(101L)).thenReturn(Optional.of(existing));

        employeeService.deleteEmployee(101L);

        verify(employeeRepository).delete(existing);
    }

    @Test
    void deleteEmployee_whenMissing_shouldThrowAndNeverDelete() {
        when(employeeRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(EmployeeNotFoundException.class, () -> employeeService.deleteEmployee(999L));
        verify(employeeRepository, never()).delete(any());
    }
}
```

#### Q24: Coding — Sort employees by `department` ascending, `salary` descending, and `name` ascending.
**A:** Use `Comparator.comparing(...)` with `Comparator.nullsLast(...)` when fields may be nullable:

```java
import java.util.Comparator;
import java.util.List;

public class EmployeeSorter {
    public static List<Employee> sortEmployees(List<Employee> employees) {
        Comparator<Employee> comparator = Comparator
            .comparing(Employee::department, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER))
            .thenComparing(Employee::salary, Comparator.nullsLast(Comparator.reverseOrder()))
            .thenComparing(Employee::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));

        return employees.stream()
            .sorted(comparator)
            .toList(); // Java 16+ unmodifiable list (use Collectors.toList() on Java 8/11)
    }
}
```
- **Subtle Java 8 trap:** Calling `.reversed()` *at the end* of a chained comparator reverses **all** preceding criteria! Always pass `Comparator.reverseOrder()` as the second argument inside `.thenComparing(...)` for the single descending field.

---

## Part 3: Cognizant Java Developer Interview Experience & Questions [2 Rounds]

- **Candidate Profile:** Durga Prasad — 4 YOE (Java Backend Developer, Insurance domain), applied via LinkedIn
- **Interview Structure (2 Rounds):**
  1. **Technical Round:** 7–8 deep-dive questions on the insurance project, CI/CD, API security, Spring Boot, Microservices architecture patterns, Kafka, Caching, and 2 Stream API coding questions
  2. **Managerial Round:** Project ownership, delivery trade-offs, and fit
- **Already covered above (deduplicated):**
  - **Circuit Breaker design pattern:** Already covered in Part 2 (Q18 — Resilience4j states, timeouts, fallbacks, retry amplification).
  - **Apache Kafka basics & producer-consumer communication:** Already covered in Part 2 (Q13–Q17 — append-only log, partitions, consumer groups, outbox, idempotency).

### CI/CD, API Security & Spring Web Internals

#### Q1: What is a CI/CD pipeline, and which essential jobs should you add?
**A:** A CI/CD pipeline turns every commit into a repeatable, auditable, deployable artifact without manual human steps:
1. **Checkout & Dependency Resolution:** Pinned versions/lockfiles for reproducible builds.
2. **Compile & Build:** Fail fast on syntax/type errors.
3. **Automated Tests:** Fast unit tests (parallelized), integration tests (Testcontainers for real Postgres/Kafka/Redis), and contract tests (Pact/Spring Cloud Contract).
4. **Code Quality & Coverage Gates:** SonarQube / SpotBugs / Checkstyle; block PRs on critical code smells or dropped branch coverage.
5. **Security Scanning (Shift-Left):** SAST (Semgrep/CodeQL), SCA for vulnerable dependencies (OWASP Dependency-Check/Trivy/Snyk), and secret scanning (Gitleaks).
6. **Artifact Packaging & Signing:** Immutable Docker image tagged by Git SHA (never `:latest`), SBOM generation, Cosign image signing.
7. **Deployment + Verification + Rollback:** Automated promotion (Dev → Staging → Prod via canary/blue-green), post-deploy smoke tests, and instant rollback triggers on elevated `5xx` or p99 latency.

#### Q2: How do you secure a REST API end-to-end?
**A:** Apply layered security aligned to the OWASP API Security Top 10:
1. **Transport security:** Enforce TLS 1.2/1.3 (HSTS, disable plaintext HTTP and weak ciphers).
2. **Authentication (AuthN):** OAuth 2.0 / OIDC with short-lived signed JWTs (RS256/ES256, verified against JWKS with `iss`, `aud`, `exp`, `nbf` checks) or mTLS for service-to-service traffic.
3. **Authorization (AuthZ):** Both role/scope checks **and** object-level checks (**BOLA/IDOR** — e.g., verify `policy.ownerId == caller.userId` so user A cannot read `/policies/123` belonging to user B!).
4. **Input validation & output encoding:** Bean Validation (`@Valid`), strict payload size limits, DTO allow-listing (prevent mass assignment), and parameterized SQL queries.
5. **Abuse protection & headers:** Distributed rate limiting (Redis token bucket / sliding window per IP/user/API key), strict CORS origins (never `*` with credentials), and security headers (`X-Content-Type-Options`, `Cache-Control: no-store` for sensitive responses).
6. **Auditability & secrets:** Structured audit logs (masking PII/tokens), secrets injected from Vault/AWS Secrets Manager — never committed in properties files.

#### Q3: What does the `doFilter()` method do in Servlet Filters?
**A:** In the Jakarta Servlet specification, `Filter.doFilter(ServletRequest, ServletResponse, FilterChain)` implements the **Chain of Responsibility** pattern around `DispatcherServlet`:
- Code **before** `chain.doFilter(request, response)` executes on the **inbound request** (authentication token parsing, correlation ID / MDC injection, request logging, CORS, rate limiting).
- Code **after** `chain.doFilter(...)` executes on the **outbound response** (latency metrics, security headers, auditing).
- Spring Security itself is implemented as a `FilterChainProxy` delegating through ~15 ordered servlet filters (`SecurityFilterChain`).

```java
@Component
public class CorrelationIdFilter extends OncePerRequestFilter {

    private static final String HEADER = "X-Correlation-Id";

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        String correlationId = Optional.ofNullable(request.getHeader(HEADER))
            .filter(id -> !id.isBlank())
            .orElseGet(() -> UUID.randomUUID().toString());
        MDC.put("correlationId", correlationId);
        response.setHeader(HEADER, correlationId);
        try {
            filterChain.doFilter(request, response);
        } finally {
            // Mandatory on pooled servlet threads to avoid ThreadLocal context bleed
            MDC.clear();
        }
    }
}
```
- **Production gotcha:** Prefer extending `OncePerRequestFilter` in Spring so async/error dispatches do not execute your filter twice, and always clean `MDC` / `ThreadLocal` inside `finally`.

#### Q4: How do you implement RBAC (Role-Based Access Control)?
**A:** Model **Users → Roles → Permissions (Authorities)** rather than hardcoding role names inside business logic:
- **Database schema:** `users`, `roles`, `permissions`, `user_roles(user_id, role_id)`, `role_permissions(role_id, permission_id)`. Assigning fine-grained permissions (`POLICY_WRITE`, `CLAIM_APPROVE`) decouples code from org-chart churn.
- **Enforcement in Spring Security:**
  - Map JWT scopes/roles (or DB-loaded authorities) into `GrantedAuthority` inside a custom `JwtAuthenticationConverter`.
  - Default to **deny-all** (`anyRequest().authenticated()`) and enforce permissions at endpoints and service boundaries using `@EnableMethodSecurity` + `@PreAuthorize("hasAuthority('CLAIM_APPROVE')")`.
- **RBAC nuance:** For multi-tenant / insurance systems, pair RBAC with **attribute/ownership checks (ABAC)** so an `AGENT` can edit only *their assigned* policies, not every policy in the database.

#### Q5: What does an API Gateway provide, and how do you implement security at the API Gateway?
**A:** An API Gateway (Spring Cloud Gateway, Kong, Envoy, AWS API Gateway) serves as the single edge entry point for north-south client traffic:
- **Core capabilities:** Path/header routing, load balancing, TLS termination, request/response transformation, rate limiting/quotas, circuit breaking, CORS, distributed trace header injection, and centralized access logging.
- **Gateway security pipeline:**
  1. Terminate TLS 1.3 and enforce WAF rules / body size caps.
  2. Validate JWT signature (cached JWKS rotated periodically), expiration, issuer, and audience — reject invalid tokens at the edge with `401 Unauthorized` before traffic touches internal compute.
  3. Enforce per-client / per-route rate limits using Redis-backed token buckets (`429 Too Many Requests`).
  4. Strip untrusted client headers (e.g., spoofed `X-User-Id` or `X-Internal-Role`) before forwarding downstream.
- **Zero-trust caveat:** Gateway authentication alone is a **perimeter castle-and-moat**. Pair it with mTLS (e.g., Istio/Envoy) and downstream authorization checks so a compromised internal pod cannot forge calls.

#### Q6: What is the difference between OAuth 2.0 and JWT?
**A:** They solve different problems and are frequently used **together**:

| Dimension | OAuth 2.0 | JWT (JSON Web Token, RFC 7519) |
|:---|:---|:---|
| **What it is** | Delegated **authorization framework/protocol** (roles: Resource Owner, Client, Authorization Server, Resource Server) | Compact, URL-safe, self-contained **token format** (`header.payload.signature`) |
| **Primary Goal** | Lets a user grant a client scoped access *without sharing credentials* (e.g., Authorization Code + PKCE) | Carries verifiable claims (e.g., `sub`, `scope`, `exp`, `iss`) signed via JWS (or encrypted via JWE) |
| **Relationship** | OAuth 2.0 access tokens **can** be JWTs *or* opaque random strings requiring introspection | JWTs can be issued via OAuth 2.0, OIDC (`id_token`), or custom API auth flows |
| **Revocation Trade-off** | Opaque tokens revoke instantly at the Auth Server | Stateless JWTs cannot be un-signed before `exp` — mitigate with short TTL (5–15 min) + refresh token rotation / denylist |

- **Security note:** JWT payloads are **Base64URL-encoded, NOT encrypted**. Never put passwords, SSNs, or sensitive PII inside a standard JWS token.

#### Q7: What is Token Relay in microservices?
**A:** **Token Relay** propagates the caller's validated bearer access token from the API Gateway (or edge BFF) to downstream microservices (`Authorization: Bearer <jwt>`), preserving the original end-user identity and scopes across hops.
- **Implementation:** In Spring Cloud Gateway, use the `TokenRelay` gateway filter (or a `WebClient` / `RestClient` interceptor forwarding the JWT from `SecurityContextHolder`).
- **Two senior-level caveats:**
  1. **Confused-deputy & blast-radius risk:** A downstream service receives a token scoped for the whole gateway surface. For strict least-privilege architectures, prefer **OAuth 2.0 Token Exchange (RFC 8693)** to mint a narrowly scoped, audience-restricted token for the specific downstream call.
  2. **Async/Kafka hops:** Never put short-lived user JWTs into long-lived Kafka messages expecting consumers to validate them hours later — capture immutable actor metadata (`actorId`, `tenantId`, `rolesAtActionTime`) in event headers and authenticate Kafka consumers via service credentials.

---

### Caching & Spring Boot Configuration

#### Q8: What is an LRU Cache?
**A:** An **LRU (Least Recently Used)** cache has bounded capacity and evicts the entry whose last `get` or `put` occurred longest ago when inserting into a full cache.
- **Optimal complexity (`O(1)` `get` & `put`):** Combine a **`HashMap<K, Node>`** (for `O(1)` lookup by key) with a **Doubly Linked List** (head = most recently used, tail = least recently used for `O(1)` move-to-front and eviction).
- **Concise Java implementation using `LinkedHashMap`:**

```java
import java.util.LinkedHashMap;
import java.util.Map;

public final class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int maxCapacity;

    public LruCache(int maxCapacity) {
        // accessOrder = true moves accessed entries to the tail (MRU)
        super(maxCapacity, 0.75f, true);
        if (maxCapacity <= 0) {
            throw new IllegalArgumentException("maxCapacity must be positive");
        }
        this.maxCapacity = maxCapacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > maxCapacity;
    }
}
```
- **Production caveats:** `LinkedHashMap` is **not thread-safe** — wrapping with `Collections.synchronizedMap` serializes every read behind one coarse mutex (since `get()` mutates the linked list order!). For high-concurrency Java services, use **Caffeine**, which uses **W-TinyLFU** (higher hit rate than pure LRU under scan workloads) and lock-free striped ring buffers.

#### Q9: How do you implement caching in Spring Boot?
**A:** Enable Spring's cache abstraction with `@EnableCaching` backed by **Caffeine** (in-process L1) or **Redis** (distributed L2):
- **`@Cacheable(value = "policies", key = "#id", sync = true)`:** Returns cached entry on hit; invokes method and populates cache on miss (`sync = true` coalesces concurrent misses on a single JVM).
- **`@CachePut(value = "policies", key = "#result.id")`:** Always executes the method and updates the cache entry.
- **`@CacheEvict(value = "policies", key = "#id")`:** Deletes stale entry after update/delete (`allEntries = true` sparingly — causes cold-cache spike!).
- **Top 2 production traps:**
  1. **AOP self-invocation bypass:** Calling `this.getPolicyById(id)` from inside the same bean bypasses the Spring proxy, so `@Cacheable` silently never executes.
  2. **Serialization & schema drift in Redis:** Prefer JSON serialization with explicit versioned cache key prefixes (`policies:v2:{id}`) instead of Java default serialization so rolling deploys don't crash on `InvalidClassException`.

#### Q10: You have both `application.properties` and `application.yml` in the same folder. Which one wins and why?
**A:** **Both files are loaded and merged — and for conflicting (identical) keys, `application.properties` takes precedence over `application.yml`.**
- **Under the hood (Spring Boot 2.4+ / 3.x):** `StandardConfigDataLocationResolver` registers `PropertySourceLoader`s in order:
  1. `PropertiesPropertySourceLoader` (`.properties`, `.xml`)
  2. `YamlPropertySourceLoader` (`.yml`, `.yaml`)
- Because Spring's `Environment` resolves a property from the **first matching `PropertySource`**, any key present in `application.properties` shadows the same key in `application.yml`, while unique keys from `application.yml` remain visible.
- **Note:** Profile-specific files (e.g., `application-prod.yml`) override default non-profile files (`application.properties`). In real projects, standardize on **one** format per repository to avoid silent override surprises.

---

### Microservices Architecture & Deployment Patterns

#### Q11: What is the Saga design pattern, and Choreography vs. Orchestration?
**A:** A **Saga** manages distributed business transactions spanning multiple microservices without 2PC locks, breaking the workflow into a sequence of **local ACID transactions**. If step `k` fails, the saga executes **compensating transactions** (`k-1 ... 1`) in reverse order to restore semantic consistency (eventual consistency — *no isolation* by default, so dirty/in-flight reads must be handled via pending states!).

| Dimension | Choreography (Event-Driven) | Orchestration (Central Coordinator) |
|:---|:---|:---|
| **Control Flow** | Decentralized — services react to domain events on Kafka/RabbitMQ | Centralized — a Saga Orchestrator (state machine / Temporal / Camunda) commands each participant |
| **Coupling** | Low temporal coupling, high implicit workflow coupling (hard to trace end-to-end) | Explicit visible state machine; easier timeouts, retries, and compensations |
| **Best Fit** | Simple 2–3 service flows | Complex multi-step workflows (insurance claims, payments, order fulfillment) |
| **Failure Mode** | Cyclic event loops, forgotten failure handlers | Orchestrator becoming a god-service if business logic leaks into it |

- **Production rule:** Define the **pivot transaction** (point of no return, e.g., charging a card or booking a flight). Steps *before* the pivot must be **compensatable**; steps *after* the pivot must be **retriable** until success.

#### Q12: What is a Config Server in microservices?
**A:** A **Config Server** (e.g., Spring Cloud Config Server) centralizes externalized configuration across microservices and environments inside a version-controlled backend (Git, Vault, S3) so configuration changes don't require rebuilding JARs.
- **How it works:** Microservices fetch their environment-specific properties at startup (`spring.config.import=configserver:...`). Secrets are encrypted via Vault or JKS/KMS rather than stored plaintext in Git.
- **Dynamic refresh:** `@RefreshScope` + `/actuator/refresh` (broadcast via Spring Cloud Bus over Kafka/RabbitMQ) updates selected beans at runtime.
- **Modern cloud-native trade-off:** On Kubernetes, many teams replace Spring Cloud Config Server with **ConfigMaps + External Secrets Operator (Vault/AWS SM)** and immutable rolling restarts because runtime `@RefreshScope` mutation can leave services in inconsistent half-reloaded states.

#### Q13: What is Service Discovery and why do we use it?
**A:** In elastic environments, pod/container IPs change constantly during autoscaling, restarts, and deploys — hardcoding hostnames/IPs fails immediately. Service Discovery maintains a live registry of healthy service instances:
- **Client-side discovery (e.g., Netflix Eureka):** Services register and send heartbeats; callers fetch the registry cache locally and load-balance via Spring Cloud LoadBalancer.
- **Server-side / Platform-native discovery (preferred on K8s):** Kubernetes **CoreDNS + ClusterIP Services** (or Envoy/Istio service mesh) routes traffic transparently to healthy endpoints passing `readinessProbe`.
- **Stale cache gotcha:** Client-side registries (Eureka) favor **AP** over CP — during restarts, callers may briefly hit terminated pods unless you pair discovery with **graceful shutdown** (`server.shutdown=graceful`), preStop drain hooks, and fast retries on idempotent reads.

#### Q14: What is the Bulkhead pattern?
**A:** Named after watertight ship compartments, **Bulkhead** partitions resources so a failure or slowness in one dependency cannot sink the entire JVM process.
- **Two Resilience4j implementations:**
  - **Semaphore Bulkhead:** Limits max concurrent calls in-place using a semaphore (very low overhead, caller thread still blocks until timeout). Good for fast non-blocking or virtual-thread workloads.
  - **Thread-Pool Bulkhead:** Gives each downstream dependency an isolated bounded thread pool + bounded queue. Protects the servlet container pool from slow blocking I/O (e.g., slow legacy SOAP insurer API won't starve fast policy-lookup endpoints).
- **Gotcha:** Oversized bulkhead queues inflate tail latency and heap usage; keep queues small and fail fast with `BulkheadFullException` + fallback.

#### Q15: What is the Blue/Green deployment strategy?
**A:** Maintain two identical production environments: **Blue** (current live version) and **Green** (new candidate version). Deploy and run smoke/synthetic tests on Green with zero live traffic, then switch the load balancer / router atomically from Blue → Green.
- **Pros:** Zero-downtime cutover, **instant rollback** (flip router back to Blue), full prod-scale pre-flight verification.
- **Cons & critical gotchas:**
  - Doubles compute cost during deployment windows.
  - **Shared database hazard:** Both Blue (v1) and Green (v2) hit the same DB during switchover/rollback — you **must** use **Expand-and-Contract** backward-compatible schema migrations (never drop/rename a column in the same deploy!).
  - Cold caches and un-drained in-flight requests/Kafka consumers require warm-up and graceful drain before retiring Blue.

#### Q16: What is the Database per Service pattern?
**A:** Each microservice privately owns its schema/database (no other service executes SQL directly against its tables). Access occurs exclusively through versioned APIs or published domain events.
- **Why it matters:** Enables independent schema migrations, independent scaling/backup/tuning, polyglot persistence (Postgres for ledger, Elasticsearch for search, Redis for sessions), and prevents accidental tight coupling where a column rename breaks 4 unrelated teams.
- **Trade-offs:** No cross-service SQL `JOIN`s or single-DB ACID transactions. Solve cross-service reads with **API Composition**, **CQRS materialized views**, or **Event-Carried State Transfer**, and cross-service writes with **Sagas + Transactional Outbox**.

#### Q17: What is CQRS (Command Query Responsibility Segregation)?
**A:** **CQRS** splits the system into two distinct models:
- **Command (Write) Model:** Optimized for strict domain invariants, transactional normalization, and business validation.
- **Query (Read) Model:** Denormalized read replicas/views (e.g., PostgreSQL materialized tables, Elasticsearch, Redis) optimized for exact UI/API read shapes without expensive runtime joins.
- **Sync mechanism:** Write side publishes domain events (via Outbox/CDC) → async projectors update read models.
- **When *not* to use it:** Most CRUD microservices do not need full CQRS — it introduces **eventual consistency lag** (requiring "read-your-own-writes" UX tricks like returning the created state or version polling), dual-schema maintenance, and projector replay complexity. Reserve CQRS for asymmetric read/write ratios (e.g., 100:1) or complex search/aggregation workloads.

---

### Stream API Coding Questions

#### Q18: Coding (Stream API) — Count the frequency of elements in a list.
**A:**

```java
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public class FrequencyCounter {
    public static <T> Map<T, Long> countFrequency(List<T> items) {
        return items.stream()
            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
    }
}
```
- **Edge case:** Standard `Collectors.groupingBy` throws `NullPointerException` if `items` contains a `null` element — filter `Objects::nonNull` first or handle nulls explicitly before collecting.

#### Q19: Coding (Stream API) — Find the average salary grouped by department.
**A:**

```java
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class DepartmentStats {

    // Floating-point average (quick interview answer)
    public static Map<String, Double> avgSalaryByDept(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(
                Employee::department,
                Collectors.averagingDouble(e -> e.salary().doubleValue())
            ));
    }

    // Production monetary precision using BigDecimal (avoids IEEE-754 drift)
    public static Map<String, BigDecimal> avgSalaryByDeptExact(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(
                Employee::department,
                Collectors.collectingAndThen(
                    Collectors.toList(),
                    list -> list.stream()
                        .map(Employee::salary)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(list.size()), 2, RoundingMode.HALF_UP)
                )
            ));
    }
}
```

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Cognizant Java Interviews

### 1. The Senior Framing Strategy (First 60 Seconds)
Notice how Cognizant's experienced-hire loops (4–5 YOE, 19 LPA+ band) transition sharply from Core Java fundamentals in Round 1 to **real production failure modes** in Round 2 (dual writes, stale prices, partition scaling, slow queries, security boundaries). Frame every scenario answer using four anchors in the first 60 seconds:
1. **State the non-negotiable invariant up front:** e.g., *"Checkout price must match the authoritative DB ledger, never a cached display price"*, *"Order persistence and event publication must be atomic (no silent lost events)"*, or *"Every endpoint fails closed on missing object-level ownership."*
2. **Anchor in physical mechanics & capacity math:** Mention `HashMap` bucket capacity/treeification thresholds (`8`/`6`/`64`), HikariCP sizing (`2 * cores + effective_spindle_count`), Little's Law (`L = lambda * W`) when explaining why a slow downstream freezes servlet threads, and Kafka partition modulus routing.
3. **Call out the failure boundary before being asked:** Proactively name what breaks when the network drops, Redis goes cold, a JVM crashes between DB commit and Kafka ACK, or two Blue/Green versions share one database schema.
4. **Close with Day-2 operational realism:** Mention observability (`EXPLAIN (ANALYZE, BUFFERS)`, consumer lag metrics, MDC correlation IDs, dead-letter replay tooling, and safe rollback criteria).

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just update the DB and call `kafkaTemplate.send()` inside `@Transactional` so both roll back together?"
* **Junior/Mid Answer:** *"Yes, putting `@Transactional` around both the repository save and Kafka send ensures if Kafka fails, the database transaction rolls back."*
* **Principal Rebuttal:**
  > *"That creates a classic dual-write illusion. Spring's `@Transactional` governs only the JDBC connection — Kafka is not enrolled in a 2PC transaction with PostgreSQL/MySQL. If Kafka succeeds and the DB commit subsequently fails (unique constraint, serialization conflict, network drop), consumers receive a phantom order event that never existed in the DB. Conversely, if the DB commits first and the broker call times out or the pod crashes before ACK, the event is lost silently. The production fix is the **Transactional Outbox pattern** (atomic local DB insert into `orders` + `outbox_events`) drained by Debezium CDC or a `SKIP LOCKED` poller, paired with idempotent consumers keyed on a DB `UNIQUE` constraint."*

#### Trap 2: "Increasing Kafka partitions from 3 to 12 keeps keyed messages ordered, right?"
* **Junior/Mid Answer:** *"Yes, because Kafka guarantees ordering per key, so messages with the same order ID still arrive in order."*
* **Principal Rebuttal:**
  > *"Kafka guarantees ordering **per partition**, not per key across topology changes. The default partitioner hashes the key modulo partition count (`toPositive(murmur2(key)) % numPartitions`). Jumping from 3 to 12 remaps existing keys onto different partitions while lag from the old partition is still draining, allowing newer events to overtake older ones. Either over-provision partitions up front, migrate cleanly to a new 12-partition topic after draining the old one, or carry monotonic aggregate version numbers so consumers reject/reorder out-of-sequence events."*

#### Trap 3: "When a product price updates, why not just overwrite the Redis key right after updating the DB?"
* **Junior/Mid Answer:** *"After updating the DB price from ₹1,000 to ₹1,500, I'll call `redis.set(productKey, 1500)` so users immediately see the new price."*
* **Principal Rebuttal:**
  > *"Concurrent updates interleave: Thread A writes ₹1,000 to DB, Thread B writes ₹1,500 to DB, Thread B sets ₹1,500 in Redis, and Thread A wakes up last and overwrites Redis with stale ₹1,000 until TTL expires. Instead: (1) update DB first and **delete** the Redis key (even better, trigger invalidation via Outbox/CDC); (2) broadcast invalidations via Kafka/Redis Pub/Sub if pods hold Caffeine L1 caches; (3) store money as `BigDecimal`/minor units; and (4) never trust cache at checkout — validate the authoritative price directly against the primary DB."*

#### Trap 4: "Adding `JOIN FETCH` fixes N+1 queries everywhere, including paginated endpoints, right?"
* **Junior/Mid Answer:** *"Yes, I just add `JOIN FETCH` on the `@OneToMany` collection and pass `Pageable` to Spring Data JPA."*
* **Principal Rebuttal:**
  > *"Combining a collection `JOIN FETCH` with `Pageable` triggers Hibernate warning `HHH90003004`: SQL `LIMIT`/`OFFSET` applies to the **joined child rows**, not distinct parent entities, so Hibernate drops `LIMIT` from the SQL, loads the **entire table into JVM heap**, and paginates in memory — a fast path to `OutOfMemoryError` in production. Fix it with a two-step query (paginate parent IDs first, then `JOIN FETCH` with `WHERE id IN (:ids)`), use `@BatchSize`, or project directly to a flat DTO."*

#### Trap 5: "If our API Gateway validates the JWT, are our internal microservices completely secure?"
* **Junior/Mid Answer:** *"Yes, because clients only enter through the gateway, so downstream services can trust every request."*
* **Principal Rebuttal:**
  > *"That is a brittle perimeter-only model vulnerable to lateral movement and BOLA/IDOR. First, the gateway verifies **who** you are (AuthN) and coarse route scopes, rarely whether user A owns `/policies/123` (object-level AuthZ). Second, forwarding raw broad-scoped tokens via Token Relay increases blast radius if one downstream service is compromised. Apply defense-in-depth: strip spoofable identity headers at the gateway, enforce mTLS between pods, use OAuth 2.0 Token Exchange (RFC 8693) when narrowing scopes is required, and enforce ownership/permission checks in the owning service."*

### 3. Quick Reference — Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`HashMap` internals** | *"Uses array + linked list, turns into tree at 8."* | Explains `h ^ (h >>> 16)` perturbation, power-of-two `(n - 1) & hash`, resize bit-shift, `TREEIFY_THRESHOLD=8` **plus** `MIN_TREEIFY_CAPACITY=64`, and `UNTREEIFY_THRESHOLD=6`. |
| **Dual Writes (DB + Kafka)** | *"Call Kafka inside `@Transactional`."* | Explains why JDBC transactions cannot span Kafka, designs Transactional Outbox + Debezium CDC / `SKIP LOCKED`, and enforces atomic consumer deduplication via DB `UNIQUE` constraint. |
| **Kafka Troubleshooting** | *"Check consumer logs for errors."* | Traces systematically: producer ACK/metadata → broker offset & console consumer → consumer group state/rebalance/lag/`max.poll.interval.ms` → deserialization, ACLs, `auto.offset.reset`, and DLT. |
| **Slow DB Queries** | *"Add an index on the column."* | Runs `EXPLAIN (ANALYZE, BUFFERS)`, applies ESR composite index rule & covering indexes, replaces deep `OFFSET` with keyset pagination, checks HikariCP saturation & long-running transactions. |
| **`application.properties` vs `application.yml`** | *"Spring picks whichever one is newer."* | Explains `StandardConfigDataLocationResolver` order: both load and merge, and `.properties` overrides `.yml` for duplicate keys; recommends single format per repo. |
| **LRU Cache in Java** | *"Use `LinkedHashMap`."* | Writes `super(cap, 0.75f, true)` + `removeEldestEntry`, notes it is **not thread-safe** (even `get()` mutates links), and recommends Caffeine W-TinyLFU for concurrent JVM production loads. |
| **Blue/Green Deployments** | *"Switch traffic to Green for zero downtime."* | Explains shared-DB Expand-and-Contract migrations so Blue rollback stays safe, plus cache warm-up and graceful shutdown/drain before terminating Blue. |
| **Mockito Unit Tests** | *"Mock the repo and assert the result isn't null."* | Uses `@ExtendWith(MockitoExtension.class)`, `ArgumentCaptor` to verify persisted fields, and explicitly tests negative/not-found paths with `assertThrows` + `verify(..., never()).delete(...)`. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Kafka: Exactly-Once vs. Consumer Deduplication](/technical-knowledge/kafka/advanced/exactly-once-vs-dedup)
- [Kafka: Message Ordering & Partitioning](/technical-knowledge/kafka/advanced/order-messages)
- [Spring Data JPA: Custom Queries](/technical-knowledge/spring/spring-data-jpa-query-annotation)
- [Spring Data JPA: Transactions & Locking](/technical-knowledge/spring/spring-data-jpa-transactions)
- [Optimistic vs. Pessimistic Locking Deep Dive](/technical-knowledge/database/optimistic-vs-pessimistic-lock-deep-dive)
- [Database Indexing & Query Optimization](/technical-knowledge/database/indexing-query-optimization)
- [Redis Distributed Cache & Strategies](/technical-knowledge/redis/redis-distributed-cache)
- [Circuit Breaker Pattern](/technical-knowledge/system-design/circuit-breaker-pattern)
- [Bulkhead Pattern](/technical-knowledge/system-design/bulkhead-pattern)
- [CQRS Pattern](/technical-knowledge/system-design/cqrs)
- [Database per Service Pattern](/technical-knowledge/system-design/database-per-service)
- [Blue/Green Deployment Strategy](/technical-knowledge/system-design/blue-green-deployment)
- [JWT, OAuth 2.0 & OIDC Deep Dive](/technical-knowledge/security/jwt-oauth2-oidc-deep-dive)
- [API Security Fundamentals](/technical-knowledge/security/api-security)
