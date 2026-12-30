---
id: mid-senior-4-yrs-vol-1
title: "Java & Spring Boot Mock Interviews: 4 Years Experience (Vol. 1)"
description: "Deduplicated principal-level Q&A bank synthesized from 12 real GenZ Career mock interviews (4 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 4 Years Experience (Vol. 1)

This volume synthesizes **69 deduplicated, principal-level Q&A entries** (plus **16 recovered supplement entries** from `NJqOz6Md6bU`) distilled from **12 GenZ Career mock interviews** spanning candidates with 4.0 to 4.7 years of production Java, Spring Boot, JPA, and microservices experience (all 12 transcripts analyzed; `NJqOz6Md6bU` recovered from its `hi` auto-caption track). Repeated questions are merged into single canonical entries with exact source video citations, YouTube ASR transcription errors are corrected, and subtle candidate or interviewer misconceptions are replaced with ground-truth JVM, JMM, Spring AOP proxy, B+Tree storage engine, and distributed-systems mechanics.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
|:---:|:---|:---:|:---:|:---|
| 1 | Java Spring Boot Microservices Interview \| 4.5 Years Experience \| Live Coding | 4.5 Yrs | 35m | `LazyInitializationException`, EAGER trap, `@Transactional` self-invocation & private methods, `@Value` vs `@ConfigurationProperties`, CSRF/JWT, Jackson lifecycle, BCrypt vs SHA-256, `saveAndFlush`, `@Scheduled` ShedLock, `equals`/`hashCode`, `TreeSet`, `CopyOnWriteArrayList`, `submit` vs `execute`, Strategy pattern, Saga/Outbox, idempotency, Maven, live coding (first non-repeating char). |
| 2 | 4 Years Java Developer Interview \| Spring Boot, Kafka, Security | 4 Yrs | 30m | Saga vs `@Transactional`, Spring Boot auto-config, Jetty vs Tomcat conflict, `BeanDefinitionOverrideException`, Singleton/Builder, `ConcurrentHashMap`, `CopyOnWriteArrayList`, distributed monolith, SOLID, Spring Security/JWT/Keycloak, Docker/K8s/Argo CD, latency triage (5ms to 5s), Redis cache invalidation, idempotency. |
| 3 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 33m | Recovered via `hi` ASR: `TreeSet` `ClassCastException`, `static` block errors, unboxing `NPE`, `ConcurrentHashMap`, GC pause/safepoint diagnosis, Java 21 Virtual Threads, deadlocks, immutability, DI/`@Autowired` with `new`, `@Transactional` propagation, Bean Validation, `Filter` vs `Interceptor`, Spring Data `PartTree`, HikariCP exhaustion, `ApplicationEvent`, shared libs, graceful shutdown, Kafka partitioning, optimistic locking (`@Version`/`409`). |
| 4 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 32m | Java 17 features, `wait`/`notify`, Producer–Consumer `BlockingQueue`, `synchronized` vs thread safety, `ConcurrentHashMap`, SLF4J/logging visualization, `ResponseEntity`, `4xx` vs `5xx`, async logging, Maven `.m2`, `@Conditional`, Servlet Filters, `@PathVariable` vs `@RequestParam`, Spring Boot 2→3 migration, `@RestControllerAdvice`. |
| 5 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 30m | Constructors (`final`, return type, Builder), `equals`/`hashCode` & collisions, abstraction/encapsulation in payments, polymorphism, association/aggregation/composition, async exception handling, sync (gRPC/REST) vs async (Kafka/RabbitMQ), Saga, Enum Singleton, Feign vs `RestTemplate`, JWT, `@PreAuthorize`, AuthN vs AuthZ. |
| 6 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 32m | Scalability/resilience, Saga vs outbox/retry for notifications, `CompletableFuture`, `ReentrantLock`, `volatile` vs `AtomicInteger`, custom Spring Boot starter, Micrometer/Prometheus/Grafana, Kafka message loss, reactive basics, `default` methods, code optimization, secrets management, Blue-Green/Canary, live coding (word frequency sorted desc). |
| 7 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 34m | `NoSuchBeanDefinitionException`, `@ComponentScan`, constructor vs field DI, `NoUniqueBeanDefinitionException`, bean scope thread safety, `@Transactional` self-invocation & private PR review, `@Controller` vs `@RestController`, N+1, `saveAll()`, `@Valid`, property precedence, YAML profiles, `RestClient` vs `WebClient` vs `RestTemplate`, `@DataJpaTest`. |
| 8 | Java Spring Boot 4.7 Yrs Interview Experience | 4.7 Yrs | 33m | `ExecutorService`, circular deps without `@Lazy`, mutable `HashMap` in singleton `@Service`, `ForkJoinPool.commonPool`, Tomcat thread pool, API versioning, immutability with `List`, `record`, `CrudRepository` vs `JpaRepository`, indexing (100M rows), `RestTemplate` timeouts, Transactional Outbox, retries, live coding (3rd largest unique, even counts). |
| 9 | Java Spring Boot 4.5 Yrs Interview Experience | 4.5 Yrs | 34m | `ExecutorService`, `volatile` visibility, `Thread` vs `Runnable`, thread states, deadlock & thread dumps, `start()` vs `run()`, `synchronized`, `Exception`/`Error`/`finally`, Resilience4j (retries/fallbacks/circuit breakers), overloading/overriding, Heap vs Stack, Spring Security/JWT, Maven vs Gradle, AI JUnit testing, Java 17 migration. |
| 10 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 35m | JWT RBAC & structure, API Gateway validation, leaked GitHub secret rotation, `CrudRepository` vs `JpaRepository`, native vs JPQL, `CascadeType.ALL`, `PUT` vs `PATCH`, `GET` login security risk, `PUT` vs `POST` creation, idempotency, `HashMap`/`ConcurrentHashMap` Java 7 vs 8, `@FunctionalInterface`, `Optional`, `parallelStream`. |
| 11 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 33m | RabbitMQ vs Kafka, decoupling microservices, SOLID/SRP, polymorphism on `private`/`static`, Strategy+Factory payment design, return-type overloading, interface `default` diamond problem, immutability, auto-config, UAT vs Prod DB isolation, feature flags (1–10% rollout), OTP auth, email attachment limits, `git revert`/`cherry-pick`, IntelliJ shortcuts. |
| 12 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 34m | Spring Boot 3→4 awareness, `ConcurrentHashMap` Java 7 vs 8, `ConcurrentModificationException`, JMM & `volatile`, `Comparable` vs `Comparator` (`TreeSet` bug), loop string concat, String Pool, `OOM` vs `StackOverflowError`, stereotype annotations, double `@Primary`, `AutoConfiguration.imports`, `@Lazy`, `@Transactional` silent fails, Circuit Breaker states, Saga, Strategy+OCP. |

---

## Core Java & OOP

### Q1. What challenges arise when migrating from Java 8/11 to Java 17 (and Spring Boot 3/4), and which modern features matter day-to-day?
*(Asked in: `yKlX-09bozw`, `Gff4HW9VoHs`, `MnOYgVPGu0k`)*

**Principal Answer:**
*(Note: Candidates often describe migration as merely "rewriting classes to records"—that is optional refactoring, not the actual migration hurdle.)*
Real migration pain stems from **module encapsulation**, **removed JDK APIs**, and **ecosystem jumps**:

- **JPMS Strong Encapsulation (JEP 403):** JDK 16+ blocks illegal reflective access to `java.*` internals by default. Older serialization, mocking, or bytecode tools (PowerMock, legacy Kryo, old CGLIB/Lombok, Spring Framework < 5.3) throw `InaccessibleObjectException` unless upgraded or temporarily bridged with `--add-opens`.
- **Removed JDK Modules:** Java EE modules (`javax.xml.bind`/JAXB, `javax.activation`, CORBA) were removed in Java 11; Nashorn JS engine was removed in Java 15; Security Manager was deprecated for removal in Java 17.
- **Spring Boot 2 → 3 Namespace Break:** `javax.*` packages migrated to `jakarta.*` (Servlet, Persistence, Validation). Hibernate 6 altered default query/dialect behavior and sequence generation; Spring Security 6 removed `WebSecurityConfigurerAdapter`.
- **Runtime & GC Defaults:** Default GC moved from ParallelGC (Java 8) to **G1 GC** (Java 9+), container awareness (`-XX:+UseContainerSupport`) became default, and **Compact Strings** (JEP 254) changed `String` internals from `char[]` to `byte[]` + `coder` byte, cutting ASCII string heap footprint roughly in half.
- **High-Value Day-to-Day Features:** `record` (immutable DTOs), `sealed` classes/interfaces (exhaustive algebraic domain models), pattern matching for `instanceof` and `switch`, text blocks (`"""`), immutable collection factories (`List.of`, `Map.of`), and Java 21 **Virtual Threads** (JEP 444) for high-concurrency blocking I/O.

---

### Q2. Why use a constructor instead of a regular method? Can a constructor be `final` or have a return type? How do you handle 10–15 constructor parameters?
*(Asked in: `7GJiTMPBmbE`)*

**Principal Answer:**
- **Constructor vs Regular Method:** Constructors enforce **valid object invariants at birth** (`new Order(...)`), run automatically via the JVM bytecode sequence (`new` → `dup` → `invokespecial <init>`), and initialize `final` fields exactly once with JMM **final-field freeze semantics** (preventing safe-publication reordering bugs). A regular initializer method leaves the object partially constructed (`null` fields) until someone remembers to call it.
- **Adding a Return Type:** Java does **not** throw a compile error or exception—the compiler silently treats `public void Booking(...)` as a **regular method** whose name happens to match the class name. It loses automatic invocation during `new Booking()` (and the compiler synthesizes a default no-arg constructor if no other constructor exists).
- **Marking a Constructor `final`:** **Compile-time error** (`modifier final not allowed here`). Constructors are never inherited and cannot be overridden, so `final` has no meaning on them (similarly, `abstract` and `static` are disallowed).
- **Too Many Parameters (Telescoping Constructor Anti-Pattern):** A 12-argument constructor (especially with adjacent `String` or `boolean` parameters) invites silent positional bugs. Use the **Builder pattern** (fluent, readable, validates invariants in `build()`), or group cohesive fields into **value objects / `record`s** (e.g., `Address`, `Money`).

---

### Q3. Explain the `equals()` and `hashCode()` contract. What happens if you override only one when using `HashSet` or `HashMap`?
*(Asked in: `VpWXlrY6hlA`, `7GJiTMPBmbE`, `WPAMbeMYTb0`)*

**Principal Answer:**
The Java contract requires:
1. If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true`.
2. The converse is **not** required: two unequal objects may share the same hash code (**hash collision**), though good hash distribution keeps collisions rare.
3. `hashCode()` must stay consistent for the lifetime of an object while it serves as a map key or set element (never mutate fields used in `hashCode()`/`equals()` after insertion).

| What You Override | Adding Two Logically Equal `Employee(id=101)` Objects to `HashSet` | Under-the-Hood Reason |
|:---|:---|:---|
| **`equals()` only** | **2 elements stored** | `Object.hashCode()` derives distinct identity-based hashes, so the two objects map to **different buckets**; `equals()` is never even invoked. |
| **`hashCode()` only** | **2 elements stored** | Both objects land in the **same bucket**, but `Object.equals()` performs reference equality (`this == obj`), returning `false` for distinct instances. |
| **Both (same fields)** | **1 element stored** | Same bucket hash, then `equals()` returns `true`, so the duplicate key is replaced/rejected. |

**Hash collision handling:** When two non-equal keys land in the same bucket, `HashMap` stores them in a singly linked list (O(k)). In Java 8+, if a bucket reaches `TREEIFY_THRESHOLD = 8` **and** the backing array capacity is at least `MIN_TREEIFY_CAPACITY = 64`, the chain converts to a **Red-Black tree** (O(log k) worst case) to neutralize hash-collision DoS attacks.

---

### Q4. How do you design a truly immutable class that holds a `List<String>`? Does `final` alone make it immutable? How do Java `record`s fit in?
*(Asked in: `WPAMbeMYTb0`, `YU5agaqVD9Q`)*

**Principal Answer:**
*(Note: Marking a constructor `private` is NOT required for immutability—that is a Singleton/factory choice. Immutability is about preventing state mutation after construction.)*
Marking a field `private final List<String> tags` only freezes the **reference**, not the list's internal array. Callers who still hold the original reference—or obtain it via `getTags()`—can invoke `.add()`/`.clear()` and mutate your object.

```java
import java.util.List;

public final class Invoice {
    private final String invoiceId;
    private final List<String> lineItems;

    public Invoice(String invoiceId, List<String> lineItems) {
        this.invoiceId = invoiceId;
        // Defensive unmodifiable copy (rejects nulls too; avoids copy if already immutable)
        this.lineItems = List.copyOf(lineItems);
    }

    public String getInvoiceId() {
        return invoiceId;
    }

    public List<String> getLineItems() {
        // Safe to return directly because List.copyOf() is unmodifiable
        return lineItems;
    }
}
```

**Java `record`s (preview in 14, standard in Java 16+):** Records are **shallowly immutable** (`final` class, `private final` fields, canonical constructor, accessors, `equals`/`hashCode`/`toString`, no setters). If a record holds a `List<String>`, you **still** must defensively copy in the compact constructor:

```java
public record InvoiceRecord(String invoiceId, List<String> lineItems) {
    public InvoiceRecord {
        lineItems = List.copyOf(lineItems); // prevents caller mutation
    }
}
```

---

### Q5. How does the String Constant Pool work, why is concatenation in a loop dangerous, and how do `String`, `StringBuilder`, and `StringBuffer` compare?
*(Asked in: `VZ1UUub7Ir4`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **String Constant Pool (SCP):** Since Java 7, the SCP resides on the **Heap** (moved out of PermGen to prevent premature `OutOfMemoryError: PermGen space` and allow GC of unused interned strings). String literals (`"abc"`) are resolved/reused in the SCP, whereas `new String("abc")` always allocates a **new wrapper object** on the normal heap (while the literal inside still lives in the SCP).
- **Concatenation Inside a Loop:** Because `String` is immutable (`private final byte[] value` in Java 9+ Compact Strings), executing `result += item` inside an `n`-iteration loop allocates a new array and copies all previous characters every iteration—producing **O(n²) time and garbage allocation**, driving Young GC spikes and CPU cache churn. Even though Java 9+ compiles single-statement `+` via `invokedynamic` (`StringConcatFactory`), the compiler cannot hoist allocations out of loops. Use `StringBuilder` explicitly inside loops.

| Type | Mutability | Thread Safety | Mechanism | Best Use Case |
|:---|:---|:---|:---|:---|
| `String` | Immutable | Inherently safe | `final byte[]` + coder flag | Map keys, constants, DTO fields, single-line concatenations |
| `StringBuilder` | Mutable | Not safe | Resizable `byte[]`, zero locks | Building strings in loops within a single thread |
| `StringBuffer` | Mutable | Thread-safe | `synchronized` methods (monitor lock) | Legacy shared mutable buffers (rarely used today) |

**Gotcha:** If two threads share one `StringBuffer` and call `append("A"); append("B");` separately, each *individual* call is atomic, but the **compound sequence** `"AB"` can still interleave with the other thread (`"A1B2"`). Thread-safe methods do not guarantee compound atomicity.

---

### Q6. Explain overloading vs overriding. Can you overload only by return type? Does polymorphism apply to `private` or `static` methods?
*(Asked in: `Gff4HW9VoHs`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Overloading (Compile-Time Polymorphism / Static Binding):** Same method name in the same class (or subclass) with a **different parameter list** (arity, types, or order). Resolved by `javac` at compile time based on the **reference type** and argument types.
- **Overriding (Runtime Polymorphism / Dynamic Dispatch):** Subclass redefines an inherited instance method with the **same signature** and compatible (or **covariant**) return type, equal-or-wider visibility, and no broader checked exceptions. Resolved at runtime via the JVM vtable (`invokevirtual` / `invokeinterface`) using the **actual object type**.
- **Overloading by Return Type Alone:** **Compile-time error.** The return type is **not** part of the Java method signature (the compiler cannot disambiguate `compute();` when the caller ignores the return value). *(Correction: One candidate claimed covariant return types apply to overloading—covariant returns apply strictly to **overriding**.)*
- **`private` and `static` Methods:** Runtime polymorphism does **not** apply:
  - `private` methods are not inherited and are bound early (`invokespecial`).
  - `static` methods belong to the class, not the instance (`invokestatic`). Redefining a `static` method in a subclass is **method hiding**—calling `parentRef.foo()` always runs the parent's `static` method based on the compile-time reference type.

---

### Q7. Why were `default` methods added to Java 8 interfaces, and what happens when a class implements two interfaces with the same `default` method?
*(Asked in: `rnI3aWThMao`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Why Added:** To enable **backward-compatible API evolution** without breaking millions of existing implementations—most notably adding `stream()` and `forEach()` to `Collection`/`Iterable` and `sort()` to `List` in Java 8.
- **Diamond Problem Resolution Rules:** If a class implements two interfaces `A` and `B` that both declare `default void log()` with no inheritance relationship between `A` and `B`, **compilation fails** (`inherits unrelated defaults`). You must explicitly override `log()` and disambiguate:

```java
interface A { default void log() { System.out.println("A"); } }
interface B { default void log() { System.out.println("B"); } }

class Service implements A, B {
    @Override
    public void log() {
        A.super.log(); // explicitly choose A (or B, or write custom logic)
    }
}
```

Precedence order in JLS §15.12: **(1)** Superclass concrete method always beats interface `default` methods ("class wins"); **(2)** More specific sub-interface beats super-interface; **(3)** Otherwise explicit override is mandatory.

---

### Q8. Explain Association, Aggregation, and Composition with real e-commerce domain examples.
*(Asked in: `7GJiTMPBmbE`)*

**Principal Answer:**
All three model "has-a" / structural relationships, differing by **ownership and lifecycle coupling**:

| Relationship | Ownership | Lifecycle Dependency | E-Commerce Example | JPA / DB Modeling Hint |
|:---|:---|:---|:---|:---|
| **Association** | None (peers) | Independent | `Customer` places `Order` | Foreign key `customer_id`, **no** `CascadeType.REMOVE` |
| **Aggregation** | Weak ("uses/groups") | Child survives parent deletion | `Category` contains `Product` (moving Phone from Electronics to Mobile) | Join table / nullable FK, no orphan removal |
| **Composition** | Strong ("owns exclusively") | Child dies with parent | `Order` owns `OrderItem` (a line item has no meaning without its order) | `CascadeType.ALL` + `orphanRemoval = true` or DB `ON DELETE CASCADE` |

---

### Q9. How do Abstraction and Encapsulation improve security and maintainability in a payment module?
*(Asked in: `7GJiTMPBmbE`, `rnI3aWThMao`)*

**Principal Answer:**
- **Abstraction** exposes minimal high-level contracts (`PaymentGateway`: `authorize()`, `capture()`, `refund()`) while hiding provider-specific wire protocols (Stripe vs Adyen vs Razorpay), retries, and signature verification. Callers cannot bypass compliance checks or invoke internal settlement endpoints out of order.
- **Encapsulation** protects sensitive invariants and state behind controlled accessors:
  - Keep internal fields `private`; never expose raw PAN/CVV in `toString()`, logs, or API responses (mask as `****-4242` and use PCI-DSS **tokenization** so raw card numbers never touch backend databases).
  - Return **DTOs / `record`s** from controllers instead of JPA `@Entity` classes to prevent mass-assignment attacks (where a malicious JSON payload overwrites `isAdmin=true` or `balance`) and accidental leakage of internal columns (`passwordHash`, `tenantId`).

---

### Q10. Compare `Error` vs `Exception`, checked vs unchecked exceptions, multi-catch rules, `try-catch-finally`, and exception propagation.
*(Asked in: `VpWXlrY6hlA`, `WPAMbeMYTb0`, `Gff4HW9VoHs`)*

**Principal Answer:**
Both `Error` and `Exception` extend `Throwable`.
- **`Error`:** Serious JVM/environment failures (`OutOfMemoryError`, `StackOverflowError`, `NoClassDefFoundError`) from which application code normally cannot recover. Do **not** swallow them with `catch (Throwable t)`.
- **Checked `Exception` (compile-time verified):** Anticipated, recoverable environmental conditions (e.g., `IOException`, `SQLException`). *Modern Spring/backend caveat:* most service layers prefer **unchecked exceptions** (`RuntimeException`) because Spring `@Transactional` rolls back **only on unchecked exceptions and `Error`s by default**, and checked exceptions leak implementation details across clean architecture boundaries.
- **Multi-Catch Rule:** `catch (IOException | FileNotFoundException e)` **fails to compile** because `FileNotFoundException` is a subclass of `IOException`—alternatives in a multi-catch must be disjoint (no subtype relationship). Also, the catch parameter `e` is implicitly `final`.
- **`finally` Semantics:** Executes whether `try` completes normally or abruptly (even with `return`, though **never** return from `finally` because it silently swallows thrown exceptions!). `finally` is skipped only on `System.exit()`, `Runtime.halt()`, JVM crash (`SIGKILL`), or daemon thread termination during shutdown. Prefer **`try-with-resources`** for `AutoCloseable` resources—it preserves the primary exception and attaches close failures as *suppressed exceptions*.
- **Propagation:** An uncaught exception unwinds the thread's call stack frame by frame until a matching `catch` block is found or the thread's `UncaughtExceptionHandler` logs/terminates it.

---

### Q11. Walk through the SOLID principles with concrete Java/Spring examples. Which principle matters most?
*(Asked in: `VZ1UUub7Ir4`, `rnI3aWThMao`, `YU5agaqVD9Q`)*

**Principal Answer:**
*(Correction: One candidate said "Singleton representation" instead of **Single Responsibility**—the two are completely unrelated.)*
1. **SRP (Single Responsibility):** One *reason to change* (one actor/stakeholder). Real fix: split a monolithic `ReportService` that aggregated SQL data, rendered PDFs, and emailed attachments into `ReportQueryService`, `PdfRenderer`, and `ReportMailer`.
2. **OCP (Open-Closed):** Open for extension, closed for modification. Adding a new payment rail (`UPI`, `ApplePay`) adds a new class implementing `PaymentProcessor` without touching existing checkout dispatch logic.
3. **LSP (Liskov Substitution):** Subtypes must honor parent contracts (preconditions not strengthened, postconditions not weakened, no surprise `UnsupportedOperationException`). Classic violation: making `Penguin` extend `Bird` with `fly()`—fix by splitting capabilities (`Flyable`).
4. **ISP (Interface Segregation):** Prefer narrow, client-specific interfaces over bloated "god" interfaces so implementers are not forced to stub unused methods.
5. **DIP (Dependency Inversion):** High-level business policy and low-level adapters (JDBC, Kafka, Stripe) both depend on **abstractions** (interfaces). Spring's entire IoC container is built on DIP.

**Which matters most?** At 4+ YOE, emphasize **SRP + DIP** as foundational: DIP enables testability and decoupling across boundaries, while SRP keeps modules cohesive enough to change safely without merge conflicts.

---

### Q12. Compare Singleton (Enum vs DCL), Builder, Factory, and Decorator patterns—and their thread-safety guarantees.
*(Asked in: `VZ1UUub7Ir4`, `7GJiTMPBmbE`, `rnI3aWThMao`, `Gff4HW9VoHs`)*

**Principal Answer:**
- **Singleton:** One instance per ClassLoader. *(Prefer Spring DI singleton scope over manual static singletons for testability.)*
  - *Best manual Java implementation:* **`enum Singleton { INSTANCE; }`**. The JVM guarantees thread-safe one-time initialization via class loading (`<clinit>` lock), blocks **reflection** instantiation (`Constructor.newInstance()` throws `IllegalArgumentException`), and preserves identity across **serialization**.
  - *Double-Checked Locking (DCL):* Requires **`volatile`** on the `instance` field to prevent instruction reordering (publishing a reference to a half-constructed object before its constructor finishes under the JMM).
- **Builder:** Solves telescoping constructors and creates immutable objects cleanly when many optional parameters exist (vs **Factory**, which selects *which subtype* to instantiate based on input without step-by-step configuration).
- **Decorator:** Wraps an object implementing the same interface to layer behavior dynamically at runtime without subclass explosion (e.g., `new BufferedInputStream(new GzipInputStream(fileStream))` or Spring Security filter chains).

---

### Q13. A payment or notification service has a growing `if-else` for UPI, Card, Wallet, Email, SMS, Slack. How do you redesign it for zero edits when adding a new channel?
*(Asked in: `VpWXlrY6hlA`, `YU5agaqVD9Q`, `MnOYgVPGu0k`)*

**Principal Answer:**
Combine **Strategy Pattern + Open-Closed Principle + Spring Dependency Injection** (auto-populating a `Map` or `List` of beans at startup—zero central factory `switch` to edit!):

```java
public enum PaymentType { UPI, CARD, WALLET }

public interface PaymentStrategy {
    PaymentType type();
    PaymentResult charge(PaymentRequest request);
}

@Component
public class UpiPaymentStrategy implements PaymentStrategy {
    @Override public PaymentType type() { return PaymentType.UPI; }
    @Override public PaymentResult charge(PaymentRequest req) { /* UPI gateway call */ return PaymentResult.ok(); }
}

@Service
public class PaymentDispatcher {
    private final Map<PaymentType, PaymentStrategy> strategies;

    public PaymentDispatcher(List<PaymentStrategy> beans) {
        this.strategies = beans.stream()
            .collect(Collectors.toUnmodifiableMap(PaymentStrategy::type, Function.identity()));
    }

    public PaymentResult process(PaymentRequest req) {
        PaymentStrategy strategy = strategies.get(req.type());
        if (strategy == null) {
            throw new IllegalArgumentException("Unsupported payment type: " + req.type());
        }
        return strategy.charge(req);
    }
}
```

Adding `NET_BANKING` later requires **zero edits** to `PaymentDispatcher`—just add a new `@Component` implementing `PaymentStrategy` (and an enum value, or use a `String` key if plugins load dynamically).

---

## Java 8, Streams & Live Coding Problems

### Q14. What is a `@FunctionalInterface`, and how does it relate to Lambda expressions?
*(Asked in: `yu__1BKnwNo`)*

**Principal Answer:**
A functional interface contains **exactly one abstract method (SAM)** (it may declare any number of `default`, `static`, or `Object` method overrides like `equals`/`toString`). `@FunctionalInterface` is an optional compile-time safeguard ensuring no second abstract method is added accidentally.

**Under the hood:** A lambda expression is a concise implementation of a functional interface's single abstract method. Unlike anonymous inner classes (which emit separate `.class` files and allocate a new object on every capture with a shadowed `this`), lambdas compile via **`invokedynamic`** calling `LambdaMetafactory.metafactory(...)`—the JVM links the call site lazily at runtime, avoids `.class` bloat, and reuses a singleton instance for stateless (non-capturing) lambdas.

---

### Q15. Why was `Optional<T>` introduced, and what are the common `Optional` anti-patterns?
*(Asked in: `yu__1BKnwNo`)*

**Principal Answer:**
`Optional<T>` models an **explicitly absent return value** in the type system so callers are forced by the API contract to handle absence—reducing surprise `NullPointerException`s without relying on Javadoc.

**Common Anti-Patterns to Avoid:**
- Using `Optional` as **method parameters**, **entity/DTO fields**, or **collection elements** (adds object wrapper allocation and breaks Jackson/JPA serialization ergonomics).
- Calling `.isPresent()` followed immediately by `.get()` (just a verbose `if (x != null)` check—prefer `.map()`, `.flatMap()`, `.orElseThrow()`, or `.ifPresent()`).
- **`orElse()` vs `orElseGet()` performance trap:** `opt.orElse(expensiveDbCall())` **always executes** `expensiveDbCall()` even when `opt` is non-empty! Use `opt.orElseGet(() -> expensiveDbCall())` so the fallback is evaluated lazily.

---

### Q16. What is the difference between `map()` and `flatMap()` in Java Streams?
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**
- **`map(Function<T, R>)` (1-to-1 transformation):** Transforms each element into exactly one result. If each `Order` holds a `List<Item>`, calling `orders.stream().map(Order::getItems)` produces `Stream<List<Item>>`.
- **`flatMap(Function<T, Stream<R>>)` (1-to-many flattening):** Transforms each element into a `Stream<R>` and concatenates all inner streams into a single flat `Stream<R>`:

```java
List<Item> allItems = orders.stream()
    .flatMap(order -> order.getItems().stream())
    .toList();
```

*(Same distinction applies to `Optional.map()` vs `Optional.flatMap()`, where `flatMap()` prevents nested `Optional<Optional<T>>`.)*

---

### Q17. Compare `Stream` vs `parallelStream()`. When does `parallelStream()` make performance worse?
*(Asked in: `rnI3aWThMao`, `yu__1BKnwNo`)*

**Principal Answer:**
`stream()` runs sequentially on the calling thread. `parallelStream()` splits work using a `Spliterator` and executes chunks across the global JVM-wide **`ForkJoinPool.commonPool()`** (sized by default to `Runtime.getRuntime().availableProcessors() - 1`).

**When `parallelStream()` Hurts Production Services:**
1. **Small Collections / Trivial Operations:** Splitting, thread scheduling, and merging overhead outweigh benefits below tens of thousands of CPU-heavy elements.
2. **Blocking I/O (HTTP, DB, File):** Blocking inside `commonPool()` starves **every other** parallel stream and `CompletableFuture.supplyAsync()` task in the entire JVM!
3. **Poorly Splittable Sources:** `LinkedList`, `Stream.iterate`, or buffered `Reader`s split in O(n), destroying parallelism (unlike `ArrayList` or `IntStream.range`, which split in O(1)).
4. **Shared Mutable State:** Writing to a plain `ArrayList` or `HashMap` inside `.forEach()` causes race conditions, lost writes, or `ArrayIndexOutOfBoundsException`.
5. **Ordering Constraints:** `forEachOrdered`, `distinct`, `limit` on ordered streams serialize merging steps.

Use `parallelStream()` **only** for CPU-bound, stateless, associative work over large splittable data structures—and benchmark with JMH.

---

### Q18. [Live Coding] Find the first non-repeating character in a string using Stream API (`"successfully"` → `'e'`).
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**
Count character frequencies into a **`LinkedHashMap`** to preserve **first-seen insertion order**, then pick the first entry with count `1`. *(Using `codePoints()` instead of `chars()` also handles Unicode surrogate pairs safely.)*

```java
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class FirstNonRepeatingChar {
    public static Optional<Character> findFirstUnique(String input) {
        if (input == null || input.isEmpty()) {
            return Optional.empty();
        }
        return input.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(
                Function.identity(),
                LinkedHashMap::new,
                Collectors.counting()
            ))
            .entrySet().stream()
            .filter(e -> e.getValue() == 1L)
            .map(Map.Entry::getKey)
            .findFirst();
    }

    public static void main(String[] args) {
        System.out.println(findFirstUnique("successfully").orElse(null)); // e
    }
}
```

**Complexity:** O(n) time, O(k) space where `k` is unique characters (bounded by alphabet size). *Follow-up edge case:* ask whether comparison should be case-insensitive (`toLowerCase(Locale.ROOT)`) or skip whitespace.

---

### Q19. [Live Coding] Compute case-insensitive word frequencies and return them sorted by frequency descending using Stream API.
*(Asked in: `rnI3aWThMao`)*

**Principal Answer:**
Normalize case with `Locale.ROOT` (avoiding Turkish `'I'` locale bugs), split on whitespace (`\\s+`), filter blank tokens, group into a frequency map, then sort entries descending and collect into a **`LinkedHashMap`** so iteration order stays sorted:

```java
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public class WordFrequency {
    public static Map<String, Long> frequencyDesc(String text) {
        if (text == null || text.isBlank()) {
            return Map.of();
        }
        Map<String, Long> counts = Arrays.stream(text.trim().split("\\s+"))
            .map(w -> w.toLowerCase(Locale.ROOT))
            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));

        return counts.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                .thenComparing(Map.Entry.comparingByKey()))
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                Map.Entry::getValue,
                (a, b) -> a,
                LinkedHashMap::new
            ));
    }

    public static void main(String[] args) {
        Map<String, Long> result = frequencyDesc("Hello Ranjan hello Anubhav");
        System.out.println(result);               // {hello=2, anubhav=1, ranjan=1}
        List<String> wordsOnly = result.keySet().stream().toList();
        System.out.println(wordsOnly);            // [hello, anubhav, ranjan]
    }
}
```

---

### Q20. [Live Coding] Find the 3rd largest unique integer in a list, and print all numbers whose occurrence count is even.
*(Asked in: `WPAMbeMYTb0`)*

**Principal Answer:**
*(Catching an interview bug: In the transcript, the candidate sorted descending `[9, 6, 4, 3, 1]` and wrote `skip(3)` instead of `skip(2)`—which returned the **4th** largest element `3` instead of the **3rd** largest `4`! Always verify zero-based skip offsets: `k`-th largest requires `skip(k - 1)`.)*

```java
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

public class NumberStreams {
    // 1. Third largest unique number (O(n log n); O(n) possible with size-3 min-heap)
    public static Optional<Integer> thirdLargestUnique(List<Integer> nums) {
        return nums.stream()
            .distinct()
            .sorted(Comparator.reverseOrder())
            .skip(2) // skips 1st and 2nd -> lands on 3rd!
            .findFirst();
    }

    // 2. Numbers whose frequency count is even
    public static List<Integer> evenFrequencyNumbers(List<Integer> nums) {
        return nums.stream()
            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
            .entrySet().stream()
            .filter(e -> e.getValue() % 2 == 0)
            .map(Map.Entry::getKey)
            .toList();
    }

    public static void main(String[] args) {
        List<Integer> input = List.of(1, 3, 3, 6, 4, 9, 4, 4);
        System.out.println(thirdLargestUnique(input));     // Optional[4]
        System.out.println(evenFrequencyNumbers(input));   // [3]
    }
}
```

**Note on duplicate tie edge case:** Mention checking `nums.size()` / empty `Optional` rather than blindly returning `0` (since `0` could be a valid input value).

---

## Collections, JVM & Concurrency

### Q21. Explain `HashMap` internals (Java 7 vs Java 8) and how `HashSet` stores elements under the hood.
*(Asked in: `VpWXlrY6hlA`, `yu__1BKnwNo`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **Backing Structure:** An array `Node<K, V>[] table` (default initial capacity `16`, always a **power of 2**; default load factor `0.75`, resizing at `12` elements by doubling).
- **Hash Spreading & Index Calculation:** `hash(key)` computes `(h = key.hashCode()) ^ (h >>> 16)` to fold upper bits into lower bits, reducing collisions for small tables. Bucket index is `(table.length - 1) & hash`—a fast bitwise AND replacing slow modulo `%`.
- **Java 7 vs Java 8:**
  - *Java 7:* Collisions inserted at the **head** of a singly linked list (O(n) worst case). Under concurrent resizing (non-thread-safe), head insertion could form a **cyclic linked list**, causing 100% CPU infinite loops in `get()`.
  - *Java 8+:* Collisions append at the **tail** (eliminating resize cycles, though still NOT thread-safe!). When a bin hits `TREEIFY_THRESHOLD = 8` (and `table.length >= 64`, otherwise it resizes first), it converts to a **Red-Black tree** (O(log n)). On shrink/removal at `UNTREEIFY_THRESHOLD = 6`, it reverts to a linked list. (Poisson distribution makes hitting 8 in a bucket under a good hash ~0.00000006.)
- **`HashSet` Internals:** Backed directly by a `HashMap<E, Object>`. Each element is stored as a **key**, and every value points to a single shared dummy constant `private static final Object PRESENT = new Object();`. That is why `HashSet` inherits `HashMap`'s uniqueness, `null` (one `null` allowed), and ordering guarantees.

---

### Q22. Compare `HashMap`, `Collections.synchronizedMap`, and `ConcurrentHashMap`—and explain Java 7 vs Java 8 `ConcurrentHashMap` locking.
*(Asked in: `VZ1UUub7Ir4`, `yKlX-09bozw`, `rnI3aWThMao`, `yu__1BKnwNo`, `MnOYgVPGu0k`)*

**Principal Answer:**

| Feature | `HashMap` | `Collections.synchronizedMap` | `ConcurrentHashMap` (Java 8+) |
|:---|:---|:---|:---|
| **Thread safety** | No | Yes (single intrinsic mutex on entire map) | Yes (lock-free reads + CAS / per-bin lock) |
| **Read contention** | N/A | Blocks behind active writes/reads | **Lock-free** (`volatile` node reads) |
| **Write granularity** | N/A | Whole-map lock | Empty bin: **CAS**; collision: `synchronized` on **head node only** |
| **`null` keys/values** | 1 `null` key, many `null` values | Allowed (depends on backing map) | **Disallowed** (`NullPointerException` — prevents ambiguity in `get()` returning `null` concurrently) |
| **Iterators** | Fail-fast (`CME`) | Must manually `synchronized (map)` while iterating | **Weakly consistent** (never throws `CME`) |

**Java 7 vs Java 8 `ConcurrentHashMap`:**
- **Java 7:** Partitioned into 16 fixed **`Segment`**s extending `ReentrantLock` (concurrency level capped at segment count unless configured upfront).
- **Java 8+:** **Segments were removed.** When two threads write simultaneously:
  - To an **empty bucket**: `casTabAt(...)` succeeds lock-free for one thread; the loser retries the loop and falls into the non-empty branch.
  - To a **non-empty bucket**: threads acquire `synchronized (headNode)` strictly on that single bin's head node, leaving all other buckets completely uncontended.
  - `size()` uses a striped `CounterCell[]` (similar to `LongAdder`) to avoid single-counter cache-line bouncing.

---

### Q23. What causes `ConcurrentModificationException`? Compare Fail-Fast vs Fail-Safe iterators and `CopyOnWriteArrayList` vs `Collections.synchronizedList`.
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **`ConcurrentModificationException` (Fail-Fast):** Collections like `ArrayList` and `HashMap` maintain a structural counter `modCount`. When an iterator starts, it records `expectedModCount = modCount`. If **any** code (even on the *same* thread!) adds/removes structurally without calling `iterator.remove()`, the next `next()`/`hasNext()` sees `modCount != expectedModCount` and fails fast (best-effort; not a thread-safety guarantee).
- **Fail-Safe / Weakly Consistent Iterators:** Concurrent collections (`CopyOnWriteArrayList`, `ConcurrentHashMap`, `ConcurrentSkipListSet`) never throw `CME` because iterators traverse either an **immutable snapshot** or volatile linked nodes.
- **`CopyOnWriteArrayList` vs `Collections.synchronizedList`:**
  - `CopyOnWriteArrayList` acquires a lock on every write and copies the **entire backing array** (`Arrays.copyOf`) into a fresh array. Reads and iteration are **100% lock-free** on the snapshot array, and `iterator.remove()` throws `UnsupportedOperationException`.
  - **Use when:** Reads outnumber writes massively (e.g., 99.9% reads: listener registries, allowlists, feature-flag configs). Avoid for large lists or frequent writes due to O(n) copy overhead and GC churn.

---

### Q24. Compare `HashSet`, `LinkedHashSet`, and `TreeSet`. Which collection manages sorted free movie seats efficiently under concurrency?
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**

| Set Implementation | Ordering | Backing Structure | `add` / `contains` / `remove` | `null` Allowed? |
|:---|:---|:---|:---|:---|
| `HashSet` | Unordered | `HashMap` | O(1) avg | Yes (one) |
| `LinkedHashSet` | Insertion order | `LinkedHashMap` (doubly linked list) | O(1) avg | Yes (one) |
| `TreeSet` | Natural / `Comparator` sorted | `TreeMap` (Red-Black tree) | O(log n) | No (throws `NPE` on compare) |
| `ConcurrentSkipListSet` | Sorted + thread-safe | Lock-free skip list | O(log n) | No |

**Movie Seat Booking Scenario:** Use **`TreeSet<Integer>`** (single-threaded) or **`ConcurrentSkipListSet<Integer>`** (multi-threaded). Both implement `NavigableSet`, providing `higher(seat)` and `ceiling(seat)` in **O(log n)** without re-sorting or shifting elements (unlike `ArrayList`, where mid-list removal is O(n) and sorting after each booking costs O(n log n)). *(Production note: across multiple pods, seat reservation still requires database pessimistic/optimistic locking or Redis atomic Lua scripts—an in-memory set only protects one JVM.)*

---

### Q25. Compare `Comparable` vs `Comparator`. What bug happens when `compareTo()` / `compare()` is inconsistent with `equals()` in a `TreeSet` or `TreeMap`?
*(Asked in: `VpWXlrY6hlA`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **`Comparable<T>` (`java.lang`):** Natural ordering defined *inside* the class (`compareTo(T o)`). Only one natural order per class.
- **`Comparator<T>` (`java.util`):** External, pluggable ordering strategies (`compare(T a, T b)`), allowing multiple sort orders (e.g., by price, rating, created date) without modifying the domain class.
- **Silent Data-Loss Bug:** `TreeSet` and `TreeMap` determine key equality and uniqueness using **`compareTo() == 0` (or `compare() == 0`)**, completely ignoring `equals()`. If a `TreeSet<Product>` compares solely by `price`, adding `Phone(price=500)` and `Tablet(price=500)` causes the comparator to return `0`—`set.add(tablet)` **silently returns `false`** and drops the tablet! **Fix:** always add a deterministic tie-breaker (`Comparator.comparing(Product::price).thenComparing(Product::id)`).

---

### Q26. Explain JVM Heap vs Stack memory areas, and what triggers `OutOfMemoryError` vs `StackOverflowError`.
*(Asked in: `Gff4HW9VoHs`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **Heap (Shared across all threads):** Stores object instances, arrays, and the String Constant Pool. Managed by Garbage Collection (Young/Eden, Survivor S0/S1, Old Gen in generational collectors; regions in G1/ZGC). Exhaustion triggers `java.lang.OutOfMemoryError: Java heap space` (other OOM variants include `Metaspace`, `GC overhead limit exceeded`, and `Direct buffer memory`).
- **JVM Thread Stack (Private per thread):** Created per thread (`-Xss`, typically 1 MB). Stores **stack frames**—local primitives, object *references*, operand stack, and return addresses. Unbounded recursion or deep mutual calls (like bidirectional JPA `toString()`) exhaust stack frames and trigger `java.lang.StackOverflowError`.

---

### Q27. What is the Java Memory Model (JMM), and how does `volatile` work? Why doesn't `volatile` make `count++` thread-safe?
*(Asked in: `rnI3aWThMao`, `Gff4HW9VoHs`, `MnOYgVPGu0k`)*

**Principal Answer:**
The **JMM (JSR-133)** defines the formal **happens-before** contract governing when writes by one thread are guaranteed visible to reads by another across CPU store buffers, L1/L2 caches, and JIT compiler instruction reorderings.

**What `volatile` guarantees:**
1. **Visibility:** Writes emit a **memory barrier** (`StoreLoad` / x86 `lock addl`) flushing store buffers and establishing a happens-before edge so subsequent reads see the latest value (never cached indefinitely in a CPU register or stale cache line).
2. **Ordering (Anti-Reordering):** Prevents the JIT/CPU from reordering reads/writes across the `volatile` boundary (critical for DCL Singleton publication).

**What `volatile` does NOT guarantee — Atomicity:** `count++` is a **3-step read–modify–write** sequence (`ILOAD`, `IADD`, `ISTORE`). Two threads can both read `5`, both compute `6`, and overwrite each other—losing an increment. Use `AtomicInteger` (hardware **CAS** loop via `VarHandle`/CPU `CMPXCHG`), `LongAdder` (under high contention), or `synchronized`/`ReentrantLock`. `volatile` alone is valid for single-writer status flags (e.g., `volatile boolean running = true;`).

---

### Q28. Compare extending `Thread` vs implementing `Runnable`/`Callable`, calling `run()` vs `start()`, and the JVM thread lifecycle states.
*(Asked in: `VpWXlrY6hlA`, `Gff4HW9VoHs`)*

**Principal Answer:**
- **`Thread` vs `Runnable` vs `Callable`:** Extending `Thread` wastes Java's single inheritance slot and couples task logic to execution mechanics. Prefer `Runnable` (no return value, no checked exceptions) or `Callable<V>` (returns `V`, can throw checked exceptions) submitted to an `ExecutorService`.
- **`start()` vs `run()`:** `thread.start()` invokes native `start0()`, which asks the OS kernel to allocate a new thread stack and schedule execution asynchronously. Calling `thread.run()` directly executes `run()` synchronously as a plain method call on the **current thread**. Calling `start()` twice on the same `Thread` throws `IllegalThreadStateException`.
- **Official `Thread.State` Enum Values (6 states):** `NEW` → `RUNNABLE` (covers **both** OS-ready and actively executing—Java has **no** separate `RUNNING` state!) → `BLOCKED` (waiting for a `synchronized` monitor lock) / `WAITING` (`wait()`, `join()`, `LockSupport.park()`) / `TIMED_WAITING` (`sleep(ms)`, `wait(ms)`) → `TERMINATED`.

---

### Q29. How do threads communicate (`wait`/`notify`), and how do you safely implement a multi-producer, multi-consumer pipeline?
*(Asked in: `yKlX-09bozw`)*

**Principal Answer:**
- Low-level coordination uses `Object.wait()`, `notify()`, and `notifyAll()`—which **must** be called while holding the target object's monitor (`synchronized`), otherwise the JVM throws `IllegalMonitorStateException`. Always check the condition inside a **`while` loop** (never `if`) to guard against **spurious wakeups**, and prefer `notifyAll()` when multiple producers/consumers share one monitor so a producer doesn't wake another producer and stall.
- **Production Standard:** Do **not** hand-roll `wait`/`notify`. Use a bounded **`BlockingQueue`** (`ArrayBlockingQueue` or `LinkedBlockingQueue`) from `java.util.concurrent`: `queue.put(item)` blocks producers when full (providing natural **backpressure**), and `queue.take()` blocks consumers when empty—internally using dual `ReentrantLock` `Condition` queues (`notEmpty` / `notFull`).

---

### Q30. Does marking a method `synchronized` guarantee thread safety? Compare `synchronized` vs `ReentrantLock`, and explain how to debug a deadlock.
*(Asked in: `yKlX-09bozw`, `rnI3aWThMao`, `Gff4HW9VoHs`)*

**Principal Answer:**
- **Does `synchronized` Guarantee Thread Safety?** **No.** It serializes access to *one* monitor lock, but fails to protect against:
  - External code accessing the same shared mutable state without that lock (e.g., returning an internal `List` reference).
  - Compound check-then-act across two separate synchronized calls (`if (!map.containsKey(k)) map.put(k, v)`).
  - **Deadlocks** when two threads acquire locks `A → B` and `B → A` in opposite orders.
- **`synchronized` vs `ReentrantLock`:** `ReentrantLock` adds `tryLock(timeout)` (deadlock avoidance), `lockInterruptibly()`, optional **fairness** (FIFO), and multiple `Condition` variables—at the cost of mandatory `try { ... } finally { lock.unlock(); }`.
- **Debugging Deadlocks & Stuck `WAITING` Threads:** Capture a **thread dump** via `jstack <pid>`, `jcmd <pid> Thread.print`, or Spring Boot Actuator `/actuator/threaddump`. Look at the bottom for `Found one Java-level deadlock`, inspect thread stack traces and monitor IDs (`waiting to lock <0x...>` / `locked <0x...>`), and fix by enforcing a **global lock ordering** or using `tryLock` with timeouts.

---

### Q31. How does `ExecutorService` work, why does `submit()` "swallow" exceptions, and what is the `CompletableFuture.supplyAsync()` trap?
*(Asked in: `VpWXlrY6hlA`, `7GJiTMPBmbE`, `rnI3aWThMao`, `WPAMbeMYTb0`, `Gff4HW9VoHs`)*

**Principal Answer:**
- **`ThreadPoolExecutor` Flow:** Uses `corePoolSize`, `maximumPoolSize`, a bounded `BlockingQueue`, and a `RejectedExecutionHandler`. Incoming tasks fill core threads → then queue → then scale up to max threads → then trigger rejection policy (`AbortPolicy`, `CallerRunsPolicy`). *(Never use `Executors.newFixedThreadPool()` blindly in production—its unbounded `LinkedBlockingQueue` risks OOM under slow downstream APIs!)*
- **`submit()` vs `execute()` Exception Trap:**
  - `execute(Runnable)`: uncaught exception bubbles up to the thread's `UncaughtExceptionHandler` and prints to logs.
  - `submit(Callable/Runnable)`: wraps the task in a `FutureTask`, **catching and storing** the exception inside the `Future`. If nobody calls `future.get()` (which rethrows it wrapped in `ExecutionException`), the failure is **silently lost**!
- **`CompletableFuture` `commonPool()` Trap:** Calling `CompletableFuture.supplyAsync(this::callPartnerApi)` *without* passing a custom `Executor` runs blocking HTTP calls on **`ForkJoinPool.commonPool()`**, starving parallel streams and other async tasks JVM-wide. Always pass a dedicated, bounded I/O executor (or use Java 21 Virtual Threads via `Executors.newVirtualThreadPerTaskExecutor()`), and handle errors via `.exceptionally()` / `.handle()` / `.whenComplete()`.

---

### Q32. A lead asks you to optimize slow Java business logic (no database changes yet). Where do you look first?
*(Asked in: `rnI3aWThMao`)*

**Principal Answer:**
Measure first (JFR / async-profiler flame graphs), never guess. Top code-level wins in order of impact:
1. **Algorithmic Complexity & Data Structures:** Replace O(n²) nested loops (e.g., `list.contains()` inside a loop) with O(1) `HashSet`/`HashMap` lookups; use binary search (`Arrays.binarySearch`, O(log n)) or `TreeMap` for range/sorted queries.
2. **Allocation & GC Pressure:** Eliminate `String +=` in loops, autoboxing in hot paths (`IntStream` instead of `Stream<Integer>`), and compiling `Pattern.compile(...)` repeatedly per request.
3. **Avoid Blocking Inside Loops:** Batch or parallelize independent remote I/O calls with bounded `CompletableFuture` + timeouts instead of sequential calls.
4. **Right-Sized Collections:** Pre-size `new ArrayList<>(expectedSize)` / `new HashMap<>(expectedSize)` to eliminate repeated resizing and copying.

---

## Spring Core, Spring Boot & Security

### Q33. What does Spring Boot solve over traditional Spring, how do starters and auto-configuration work (`AutoConfiguration.imports`), and how do you disable one?
*(Asked in: `VZ1UUub7Ir4`, `yKlX-09bozw`, `rnI3aWThMao`, `TCdXmPRQqTw`, `YU5agaqVD9Q`, `MnOYgVPGu0k`)*

**Principal Answer:**
Traditional Spring required hundreds of lines of XML/Java config, manual dependency version alignment, and external Tomcat deployment. **Spring Boot** delivers opinionated starters (curated dependency sets + BOM version management), embedded servers, Actuator observability, and **auto-configuration**.

**How Auto-Configuration Works (Boot 2.7+ / 3.x / 4.x):**
1. `@SpringBootApplication` includes `@EnableAutoConfiguration`.
2. At startup, Boot loads candidate classes listed in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (replacing legacy `spring.factories` removed in Boot 3.0).
3. Each auto-config class is gated by **`@Conditional`** annotations (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnWebApplication`). If you declare your own `DataSource` bean, `@ConditionalOnMissingBean` causes Boot to politely back off.

**How to Disable One Auto-Configuration:**
- Code: `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`
- Config: `spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration` (preferred when toggling per environment/profile).

---

### Q34. You add `spring-boot-starter-jetty` to switch servers, but forget to exclude Tomcat from `spring-boot-starter-web`. Which server starts?
*(Asked in: `VZ1UUub7Ir4`)*

**Principal Answer:**
**Embedded Tomcat starts.** Both `tomcat-embed-core` and `jetty-server` end up on the classpath. Spring Boot's `ServletWebServerFactoryAutoConfiguration` imports `EmbeddedTomcat`, `EmbeddedJetty`, and `EmbeddedUndertow` **in that order**. Because `EmbeddedTomcat` is registered first and matches `@ConditionalOnClass({Servlet.class, Tomcat.class})` + `@ConditionalOnMissingBean(ServletWebServerFactory.class)`, it registers the `TomcatServletWebServerFactory` bean—causing `EmbeddedJetty`'s `@ConditionalOnMissingBean` to back off silently!

**Fix:** Explicitly exclude `spring-boot-starter-tomcat` inside `spring-boot-starter-web`:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-tomcat</artifactId>
        </exclusion>
    </exclusions>
</dependency>
```

---

### Q35. How do you build a custom Spring Boot starter?
*(Asked in: `rnI3aWThMao`)*

**Principal Answer:**
Follow Spring Boot's official two-module convention (naming rule: `acme-spring-boot-starter`, **never** `spring-boot-starter-acme`, which is reserved for the Spring team):
1. **`acme-spring-boot-autoconfigure` module:**
   - Define `@ConfigurationProperties(prefix = "acme.client")` for typed settings.
   - Write `@AutoConfiguration` class(es) guarded by `@ConditionalOnClass`, `@ConditionalOnProperty`, and `@ConditionalOnMissingBean` so consumers can override defaults.
   - Register the class FQCN in `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
2. **`acme-spring-boot-starter` module:**
   - Empty JAR containing only `pom.xml` pulling in `acme-spring-boot-autoconfigure` and the required library dependencies.
3. Publish to your internal artifact repository (Nexus/Artifactory) so microservices simply declare one dependency.

---

### Q36. Compare `@Component`, `@Service`, and `@Repository`. Are they interchangeable?
*(Asked in: `MnOYgVPGu0k`)*

**Principal Answer:**
All three are stereotypes that register a class as a Spring bean during `@ComponentScan`—`@Service` and `@Repository` are meta-annotated with `@Component`.
- **`@Component`:** Generic managed bean (utilities, mappers, filters, aspects).
- **`@Service`:** Semantic marker for business logic (no extra runtime behavior today, though AOP pointcuts often target `@within(Service)`).
- **`@Repository`:** **Not purely semantic!** It enables automatic **persistence exception translation** via `PersistenceExceptionTranslationPostProcessor`, converting raw vendor exceptions (`SQLException`, Hibernate exceptions) into Spring's unified unchecked `DataAccessException` hierarchy. Swapping `@Repository` for `@Service` silently disables that translation.

---

### Q37. Why prefer constructor injection over field injection? What happens if you put `@Autowired` on a `static` field?
*(Asked in: `VpWXlrY6hlA`, `TCdXmPRQqTw`, `WPAMbeMYTb0`)*

**Principal Answer:**
**Constructor Injection Benefits:**
1. **Immutability & Non-Null Guarantee:** Dependencies can be `private final`; the bean can never exist in a half-initialized state, and missing dependencies fail fast at startup.
2. **Pure Unit Testing (No Spring Context):** You simply call `new OrderService(mockRepo, mockClient)` in plain JUnit 5—milliseconds instead of seconds of Spring context startup.
3. **Code-Smell Visibility:** A constructor with 10 arguments screams "SRP violation," whereas 10 `@Autowired` fields quietly hide bloat.
4. **No Reflection Needed** at runtime (unlike field injection, which injects post-construction via reflection and makes circular dependencies easy to hide).

**`@Autowired` on a `static` Field:** Spring injects dependencies into **bean instances**, not class-level `static` state. Spring skips the field, logs a warning (`Autowired annotation is not supported on static fields`), and leaves it **`null`**—failing later at runtime with a `NullPointerException`. *(If a static utility genuinely needs a bean—rare and discouraged—don't do it; refactor it into an instance bean.)*

---

### Q38. Troubleshoot Spring startup errors: `NoSuchBeanDefinitionException`, `NoUniqueBeanDefinitionException`, double `@Primary`, and `BeanDefinitionOverrideException`.
*(Asked in: `VZ1UUub7Ir4`, `TCdXmPRQqTw`, `WPAMbeMYTb0`, `MnOYgVPGu0k`)*

**Principal Answer:**
*(Note: One interviewer conflated `BeanDefinitionOverrideException` with `NoUniqueBeanDefinitionException`—they are distinct errors with different fixes!)*

| Startup Exception | Root Cause | Proper Fix |
|:---|:---|:---|
| **`NoSuchBeanDefinitionException`** ("No qualifying bean of type `OrderService`") | Missing `@Service`/`@Component`/`@Bean`, class sits outside `@ComponentScan` base package, or excluded by `@ComponentScan` filter / failed `@Conditional` | Add stereotype annotation, move package under main app class, or inspect `--debug` conditions report |
| **`NoUniqueBeanDefinitionException`** (2 beans of same type `NotificationService` / `DataSource`) | Spring finds multiple matching beans for one injection point | Mark one default with `@Primary`, select explicitly with `@Qualifier("smsService")`, or inject `Map<String, NotificationService>` |
| **Double `@Primary`** (both beans annotated `@Primary`) | Spring cannot break the tie between two primaries—throws `NoUniqueBeanDefinitionException: more than one 'primary' bean found` | Keep `@Primary` on at most one bean, and use `@Qualifier` for secondary beans |
| **`BeanDefinitionOverrideException`** (duplicate bean *name* registered) | Two configs/classes define beans with the same name (`allow-bean-definition-overriding` defaults to `false` since Spring Boot 2.1) | **Reject** PRs setting `spring.main.allow-bean-definition-overriding=true`! Rename the conflicting bean or remove the duplicate `@Bean` definition so winner never depends on classpath load order |

---

### Q39. How do you resolve a circular dependency (`A → B → A`) in Spring Boot *without* using `@Lazy`?
*(Asked in: `WPAMbeMYTb0`, `MnOYgVPGu0k`)*

**Principal Answer:**
Since Spring Boot 2.6, circular references are **prohibited by default** (`BeanCurrentlyInCreationException`), and constructor injection cannot resolve them automatically at all (unlike legacy setter injection). While `@Lazy` defers injection via a proxy, it merely masks a design flaw.

**Clean Fixes (No `@Lazy`):**
1. **Extract a Shared Service (`C`):** Move the common logic both `A` and `B` need into `C` so `A → C` and `B → C`.
2. **Invert via Domain Events:** Have `A` publish an `ApplicationEvent` (`ApplicationEventPublisher`) that `B` listens to via `@EventListener` (or `@TransactionalEventListener`).
3. **Orchestrate Above Both:** Introduce a higher-level facade/service `Coordinator` that calls `A` then `B` sequentially so `A` and `B` don't know each other exist.

---

### Q40. Explain Spring bean scopes (`singleton`, `prototype`, `request`). Is a singleton bean thread-safe? What happens when you inject a prototype into a singleton?
*(Asked in: `VpWXlrY6hlA`, `TCdXmPRQqTw`, `WPAMbeMYTb0`)*

**Principal Answer:**
- **Scopes:** `singleton` (default—one instance per `ApplicationContext`, ideal for stateless services/repositories), `prototype` (new instance per lookup), `request` (one instance per HTTP request via scoped proxy), `session` (one per HTTP session).
- **Singleton ≠ Thread-Safe:** Spring's singleton scope does **not** synchronize access. Putting a mutable `private Map<String, Object> cache = new HashMap<>()` inside a `@Service` causes **two catastrophic bugs**: (1) concurrent `put()`/`get()` **race conditions / data corruption**, and (2) an **unbounded memory leak → `OutOfMemoryError`** because the map lives as long as the JVM! Keep singleton beans stateless, or use bounded caches (Caffeine/Redis) or `ConcurrentHashMap` with eviction.
- **Prototype Injected Into a Singleton Trap:** The singleton is constructed **once**, so the prototype dependency is injected **once** and reused forever—defeating prototype scope! **Fix:** inject `ObjectProvider<ReportBuilder>` and call `provider.getObject()` per operation, or use `@Lookup` / `@Scope(proxyMode = TARGET_CLASS)`.
- **`@PreDestroy` on Prototype Beans:** Spring **never invokes destroy callbacks** (`@PreDestroy`, `DisposableBean.destroy()`) on prototype beans—once handed out, Spring drops the reference to avoid leaking memory. The caller owns resource cleanup.

---

### Q41. Compare `@Value` vs `@ConfigurationProperties`. What happens if a `@Value` property is missing? Explain property precedence and YAML profiles.
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `TCdXmPRQqTw`)*

**Principal Answer:**
- **`@Value` vs `@ConfigurationProperties`:**
  - `@Value("${app.flag}")`: Fine for 1–2 isolated scalars; supports SpEL (`#{...}`), but lacks relaxed binding, nested objects, lists, or grouped JSR-380 validation.
  - `@ConfigurationProperties(prefix = "payment.gateway")`: Best for cohesive config groups—supports **type-safe binding** (even immutable `@ConfigurationProperties` Java `record`s), **relaxed naming** (`PAYMENT_GATEWAY_TIMEOUT_MS` → `timeoutMs`), nested lists/maps, IDE metadata, and fail-fast startup validation with **`@Validated`**.
- **Missing `@Value` Property With No Default:** Startup crashes with `BeanCreationException` → `IllegalArgumentException: Could not resolve placeholder 'payment.url'`. Provide a fallback using colon syntax: `@Value("${payment.url:http://localhost:8080}")` (use carefully—don't hide missing prod secrets with localhost defaults!).
- **Property Precedence (lowest → highest):** `application.properties`/`yml` < profile-specific `application-{profile}.yml` < OS environment variables < JVM `-D` system properties < command-line arguments (`--server.port=9090`).
- **YAML Profile Merging (`application.yml` + `application-dev.yml`):** When `dev` is active, keys present in `application-dev.yml` (like `server.port`) **override** base `application.yml`, while keys defined *only* in `application.yml` are **inherited**.

---

### Q42. Walk through the Spring Boot REST request lifecycle. Who converts JSON, why use Servlet Filters, and what happens if you use `@Controller` instead of `@RestController`?
*(Asked in: `VpWXlrY6hlA`, `yKlX-09bozw`, `TCdXmPRQqTw`)*

**Principal Answer:**
1. Client HTTP request arrives at **embedded Tomcat** (thread assigned from worker pool).
2. Passes through **Servlet `Filter` chain** (logging MDC, CORS, **Spring Security `SecurityFilterChain`** for JWT/auth). *Filters run before Spring MVC knows which controller matches.*
3. Enters **`DispatcherServlet`** (front controller), which queries **`HandlerMapping`** to locate the target controller method.
4. Executes `HandlerInterceptor.preHandle()` (cross-cutting Spring MVC hooks).
5. **`HttpMessageConverter`** (`MappingJackson2HttpMessageConverter` backed by **Jackson `ObjectMapper`**) deserializes the JSON request body into the Java DTO.
6. **`@Valid`** triggers Bean Validation (`Validator`).
7. Controller method executes (returns Java object or `ResponseEntity<T>`).
8. `HttpMessageConverter` serializes the return object back to JSON (respecting `@RestController` / `@ResponseBody`).
9. `HandlerInterceptor.postHandle()` / `afterCompletion()` and outgoing Filters complete the response.

**`@Controller` Without `@ResponseBody`:** `@RestController` = `@Controller` + `@ResponseBody`. If a junior uses plain `@Controller` on a REST endpoint returning `UserDto`, Spring treats the result as a **logical view name** and attempts JSP/Thymeleaf view resolution—typically failing with **`404 Not Found`** (or `500` template resolution error).

---

### Q43. Cover REST API essentials: `ResponseEntity` vs plain object, `@PathVariable`/`@RequestParam`/`@RequestBody`, `PUT` vs `PATCH`, `GET` login risk, `PUT` creation, and `4xx` vs `5xx`.
*(Asked in: `VZ1UUub7Ir4`, `yKlX-09bozw`, `7GJiTMPBmbE`, `TCdXmPRQqTw`, `yu__1BKnwNo`)*

**Principal Answer:**
- **`ResponseEntity<T>` vs Plain Object:** Both serialize JSON via Jackson. Plain objects always return `200 OK` (unless `@ResponseStatus` is added) with default headers. `ResponseEntity<T>` gives explicit per-branch control over **HTTP status codes** (`201 Created`, `204 No Content`, `404 Not Found`) and **response headers** (`Location`, `Cache-Control`, `ETag`, correlation IDs).
- **Binding Annotations:**
  - `GET /users/{id}` → **`@PathVariable`** (identifies a specific resource).
  - `GET /users?status=ACTIVE&city=Delhi&page=0` → **`@RequestParam`** (optional filtering, sorting, pagination).
  - `POST /users` → **`@RequestBody`** (complex JSON payload in HTTP body).
- **`PUT` vs `PATCH`:** `PUT` **replaces the entire resource** (idempotent; omitted fields may be nulled/reset). `PATCH` applies a **partial update** to specified fields (e.g., JSON Merge Patch `application/merge-patch+json` or JSON Patch RFC 6902; not guaranteed idempotent depending on operation).
- **`GET` for Login Credentials (Severe Security Flaw):** Query parameters (`?user=a&pass=secret`) are logged in plaintext across browser history, nginx/ALB access logs, corporate proxies, APM traces, and leaked via the `Referer` header. Always use `POST` over TLS with credentials in the body.
- **`PUT` vs `POST` for Creation:** `POST` creates a server-assigned resource URI (non-idempotent). `PUT` is valid for creation **only** when the client knows the exact target URI (`/orders/{clientUuid}`), acting as an idempotent upsert—calling it again with the same URI overwrites rather than creating duplicates.
- **`4xx` vs `5xx`:** `4xx` = **client errors** (bad payload `400`, unauthenticated `401`, forbidden `403`, missing `404`, conflict `409`, rate-limited `429`). `5xx` = **server errors** (`500`, `502`, `503`, `504`)—these drive backend SLO error-budget alerts and PagerDuty pages.

---

### Q44. How do you handle exceptions globally in Spring Boot, how does `@Valid` fail, and how do you catch exceptions in `@Async` / `CompletableFuture`?
*(Asked in: `VpWXlrY6hlA`, `yKlX-09bozw`, `7GJiTMPBmbE`, `TCdXmPRQqTw`, `Gff4HW9VoHs`)*

**Principal Answer:**
- **Global REST Handling:** Use **`@RestControllerAdvice`** (`@ControllerAdvice` + `@ResponseBody`) with targeted `@ExceptionHandler` methods returning RFC 7807/9457 **`ProblemDetail`** (built into Spring Boot 3+!):
  - `ResourceNotFoundException` → `404 Not Found`
  - `MethodArgumentNotValidException` (triggered by `@Valid` on `@RequestBody`) / `ConstraintViolationException` (triggered by `@Validated` on `@PathVariable`/`@RequestParam`) → `400 Bad Request` with structured field-level error list
  - Catch-all `Exception` → `500 Internal Server Error` with a **generic message + trace/correlation ID** (never leak stack traces or SQL errors to clients!).
- **Handling Exceptions in Async Methods:** `@RestControllerAdvice` **cannot** catch exceptions thrown on background threads!
  - `@Async` returning `void`: configure a global `AsyncUncaughtExceptionHandler` via `AsyncConfigurer`.
  - `@Async` returning `Future<T>` / `CompletableFuture<T>`: attach `.exceptionally(...)` / `.handle((res, ex) -> ...)` or inspect when calling `.get()`/`.join()`.

---

### Q45. How does `@Transactional` work under the hood? List every scenario where it *silently does nothing*!
*(Asked in: `VpWXlrY6hlA`, `TCdXmPRQqTw`, `MnOYgVPGu0k`)*

**Principal Answer:**
Spring wraps the bean in a **dynamic proxy** (CGLIB subclass by default in Spring Boot; JDK dynamic proxy if configured for interfaces). When an *external* caller invokes a `@Transactional` method, the proxy intercepts it via `TransactionInterceptor`, opens/joins a DB connection & transaction, invokes the target method, and commits or rolls back.

**6 Classic Ways `@Transactional` Silently Fails:**
1. **Self-Invocation (`this.methodB()`):** Calling `@Transactional methodB()` from `methodA()` in the same class bypasses the proxy completely (`@Async` and `@Cacheable` suffer the exact same trap!). *Fix:* extract `methodB()` into a separate bean, or place `@Transactional` on the external entry point `methodA()`.
2. **`private` / `final` / `static` Methods:** CGLIB proxies subclass the bean and **cannot override** `private`, `final`, or `static` methods—the annotation is silently ignored with zero startup error! *(Unit tests using Mockito mocks won't catch this because no Spring proxy wraps the class under test.)*
3. **Checked Exceptions:** By default, Spring rolls back **only on unchecked `RuntimeException` and `Error`**, committing on checked exceptions like `IOException`! Use `@Transactional(rollbackFor = Exception.class)` if checked exceptions must roll back.
4. **Swallowing the Exception:** Catching and logging an exception inside the `@Transactional` method without rethrowing hides the failure from `TransactionInterceptor`, so Spring **commits** partial writes.
5. **Non-Spring Instantiated Objects:** Calling `new OrderService()` bypasses the IoC container and proxy.
6. **Spawning a New Thread:** Transactions are bound to `ThreadLocal` inside `TransactionSynchronizationManager`—work sent to `@Async` or `ExecutorService` runs *outside* the caller's transaction!

---

### Q46. Explain Authentication vs Authorization, Spring Security `SecurityFilterChain`, `@PreAuthorize`, JWT structure, and OAuth 2.0 / Keycloak across microservices.
*(Asked in: `VZ1UUub7Ir4`, `yKlX-09bozw`, `7GJiTMPBmbE`, `yu__1BKnwNo`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **AuthN vs AuthZ:** **Authentication** verifies *who* you are (`401 Unauthorized` on failure). **Authorization** checks *what* you are allowed to do (`403 Forbidden` on failure).
- **Spring Security 6 Config:** Define a `SecurityFilterChain` `@Bean` (not deprecated `WebSecurityConfigurerAdapter`) configuring stateless session management (`SessionCreationPolicy.STATELESS`), `requestMatchers(...).permitAll()` / `.hasRole("ADMIN")`, and adding an OAuth2 Resource Server (`oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))`) or custom `OncePerRequestFilter`.
- **`@PreAuthorize`:** *(Correction: One candidate thought this meant "already authorized.")* `@PreAuthorize("hasRole('ADMIN') or #userId == authentication.name")` evaluates a SpEL expression **before** entering the target method (via Spring AOP proxy, requiring `@EnableMethodSecurity`).
- **JWT Structure (`header.payload.signature`):**
  - *Header:* Token type (`"typ": "JWT"`) and algorithm (`"alg": "RS256"` / `"HS256"`), plus optional key ID (`"kid"`).
  - *Payload:* Claims (`sub`, `roles`, `iss`, `aud`, `exp`, `iat`). **CRITICAL:** Base64URL-**encoded**, *NOT encrypted*—never put passwords, card numbers, or secrets in a JWT! (Use JWE only if confidentiality is required.)
  - *Signature:* Cryptographic MAC/signature over `base64url(header) + "." + base64url(payload)`. If an attacker tampers with `roles` in the payload, signature verification fails immediately.
- **Microservices Pattern (OAuth 2.0 / Keycloak):** Prefer **asymmetric signing (`RS256`/`ES256`)** over shared symmetric secrets (`HS256`). Keycloak holds the private key; API Gateway and downstream services verify tokens locally using Keycloak's public **JWKS** endpoint—enabling **zero-trust** defense-in-depth (don't trust the Gateway blindly on internal east-west calls).

---

### Q47. What is a CSRF attack, and is it safe to disable CSRF protection for a JWT-based REST API?
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**
- **CSRF (Cross-Site Request Forgery):** A user logs into `bank.com` (session cookie stored in browser). Opening `evil.com` in another tab triggers a hidden form POST to `bank.com/transfer`. Because browsers **automatically attach cookies** to matching origins, `bank.com` executes the forged transfer believing the user initiated it.
- **Disabling CSRF With JWT:**
  - **Safe ONLY when** the JWT is sent explicitly in the **`Authorization: Bearer <token>`** header (never auto-attached by browsers on cross-site requests).
  - **UNSAFE when** the JWT is stored in an HTTP **cookie** (`HttpOnly`)! In that case, browsers attach the JWT automatically just like a session cookie—you **must** re-enable CSRF tokens (synchronizer token or double-submit cookie) and configure **`SameSite=Lax` or `Strict`**.

---

### Q48. Why isn't salted SHA-256 safe for passwords? How do you design OTP login and respond to a leaked JWT secret on GitHub?
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `rnI3aWThMao`, `yu__1BKnwNo`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Password Storage (Hashing ≠ Encryption!):** *(Correction: Two candidates said "encrypt/decrypt passwords"—passwords must NEVER be encrypted/decrypted; they must be **one-way hashed**!)* Salted SHA-256 blocks rainbow tables, **but** SHA-256 is engineered for extreme speed—a single modern GPU tests **tens of billions of guesses/second**. Use a **memory-hard, intentionally slow adaptive KDF** via Spring Security's `PasswordEncoder`: **`Argon2id`** (preferred), **`BCrypt`** (cost 10–12+), or `scrypt`—tunable as hardware improves.
- **Phone OTP Login Flow:** Generate a cryptographically random 6-digit code (`SecureRandom`), store its **hash** in Redis with a short TTL (2–5 min), enforce strict **rate limiting** (per phone + per IP + max 3–5 attempts before invalidation to stop brute-forcing 10⁶ combinations), and use constant-time comparison.
- **Leaked JWT Secret Key in GitHub (P0 Incident):** Anyone with the `HS256` secret can **forge valid admin JWTs indefinitely** for any user!
  1. **Immediate Containment:** Rotate the signing key immediately (all active tokens signed with the old key become invalid—or rotate via `kid` header in RS256 JWKS), purge from git history (`git filter-repo`—though assume compromised the second it was pushed!).
  2. **Audit:** Check access logs for anomalous claims, new admin sessions, and elevated `5xx`/`401` spikes.
  3. **Prevention:** Never store secrets in `application.properties`, Git, or plaintext DB columns—use **AWS Secrets Manager / HashiCorp Vault / K8s External Secrets**, `.gitignore`, pre-commit secret scanning (`gitleaks`), and automated rotation.

---

### Q49. Compare `RestTemplate`, `RestClient`, `WebClient`, and Feign Client (and their timeout trap). Also compare `@SpringBootTest` vs `@DataJpaTest`.
*(Asked in: `yKlX-09bozw`, `7GJiTMPBmbE`, `TCdXmPRQqTw`, `WPAMbeMYTb0`, `MnOYgVPGu0k`)*

**Principal Answer:**

| HTTP Client | Execution Model | Status & Recommendation |
|:---|:---|:---|
| **`RestTemplate`** | Blocking I/O | In maintenance mode. **Default trap:** `SimpleClientHttpRequestFactory` has **no read/connect timeout** (`0` = infinite wait)—one hung partner exhausts all Tomcat threads! Always configure timeouts. |
| **`RestClient`** | Blocking I/O (fluent API) | Modern Spring Framework 6.1 / Boot 3.2+ replacement for `RestTemplate`; pairs cleanly with **Java 21 Virtual Threads**. |
| **`WebClient`** | Non-blocking reactive (Netty) | Best for genuinely reactive stacks (Spring WebFlux) or high-fanout streaming. Do not mix blocking JDBC inside WebFlux event loops. |
| **OpenFeign** | Declarative interface (blocking) | Great ergonomics for Spring Cloud microservices; always configure connect/read timeouts and Resilience4j circuit breakers. |

**`@SpringBootTest` vs `@DataJpaTest` (Test Slices):**
- `@SpringBootTest` boots the **entire** `ApplicationContext` (controllers, services, repos, security, Kafka)—slow; reserve for true end-to-end integration tests.
- `@DataJpaTest` loads **only** JPA entities, Spring Data repositories, Hibernate, and an embedded/Testcontainers DB, wrapping every test in a transaction that **rolls back automatically**—fast, focused repository testing.

---

## Spring Data JPA, Hibernate & SQL / Database

### Q50. What causes `LazyInitializationException`? Why should you REJECT a PR that switches the relationship to `FetchType.EAGER`?
*(Asked in: `VpWXlrY6hlA`, `TCdXmPRQqTw`)*

**Principal Answer:**
- **Cause:** `@OneToMany` and `@ManyToMany` default to `FetchType.LAZY`, so Hibernate substitutes a bytecode proxy for `order.getItems()`. When the `@Transactional` service method returns, the Hibernate `Session` closes (when `spring.jpa.open-in-view=false`, the production best practice). When the controller/Jackson serializer calls `order.getItems()`, no live persistence context remains—throwing `LazyInitializationException`.
- **Why `FetchType.EAGER` Is a Catastrophic "Fix":**
  1. Loads `items` on **every** query fetching `Order`—even endpoints that only need `order.id` and `order.status`, wasting DB I/O, network bandwidth, and JVM heap.
  2. Still triggers **N+1 queries** on JPQL queries (`SELECT o FROM Order o`), because Hibernate executes the main query first, then fires separate `SELECT`s per order to satisfy eager associations!
  3. Risks **Cartesian product explosions** if multiple `EAGER` bags are joined.
- **Proper Fix:** Keep relationships **`LAZY`**, fetch required associations explicitly *inside* the service transaction via **`JOIN FETCH`** or **`@EntityGraph`**, and map directly to a **DTO / projection** before returning to the controller.

---

### Q51. Your orders endpoint returns 50 orders, but SQL logs show 51 queries. What is happening and how do you fix it?
*(Asked in: `TCdXmPRQqTw`)*

**Principal Answer:**
That is the classic **N+1 query problem**: **1** query loads the 50 `Order` rows, followed by **N = 50** individual `SELECT * FROM order_item WHERE order_id = ?` queries as your loop/DTO mapper touches each order's lazy `items` collection. With 50 DB round-trips at 2 ms each, latency adds 100 ms purely to network chatter.

**Fixes (choose by shape):**
1. **`JOIN FETCH` (JPQL):** `@Query("SELECT DISTINCT o FROM Order o JOIN FETCH o.items WHERE o.customerId = :id")` — loads all orders and items in **1 query**. *(Caution: **never** combine collection `JOIN FETCH` with `Pageable`! Hibernate fetches the entire table into memory to paginate, triggering `HHH90003004: firstResult/maxResults specified with collection fetch`.)*
2. **`@EntityGraph(attributePaths = {"items"})`:** Declarative alternative to `JOIN FETCH` on Spring Data repository methods.
3. **`@BatchSize(size = 25)` / `hibernate.default_batch_fetch_size`:** Reduces 50 queries to `ceil(50 / 25) = 2` `WHERE order_id IN (?, ?, ...)` queries—**ideal for paginated queries**!
4. **DTO Projection / Two-Step Query:** Page the order IDs first, then `JOIN FETCH` items for those exact IDs.

---

### Q52. Compare `save()` vs `saveAndFlush()`, and explain why bidirectional JPA entities with Lombok `@ToString` throw `StackOverflowError`.
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**
- **`save()` vs `saveAndFlush()`:**
  - `save(entity)`: Registers the entity with Hibernate's **Persistence Context (1st-level cache)**. The actual SQL `INSERT`/`UPDATE` is deferred until Hibernate **flushes**—usually at transaction commit, or automatically before a JPQL query targeting the same table (`FlushModeType.AUTO`). *(Exception: `GenerationType.IDENTITY` forces an immediate `INSERT` during `persist()` to retrieve the DB-generated primary key!)*
  - `saveAndFlush(entity)`: Calls `save()` **and immediately executes SQL flush** to the database so DB constraints (unique keys, triggers) fire right away and other native queries inside the *same* transaction see the row.
  - **Crucial truth:** **Neither method commits the transaction!** If a later line throws a `RuntimeException`, the flushed row is still **rolled back**.
- **Bidirectional `@ToString` `StackOverflowError`:** `Order.toString()` prints `items` → each `OrderItem.toString()` prints `order` → `Order.toString()` repeats endlessly until the JVM thread stack overflows. Always annotate `@ToString.Exclude` (and `@EqualsAndHashCode.Exclude`) on back-references—or better yet, never use Lombok `@Data` on JPA `@Entity` classes!

---

### Q53. You must insert 10,000 rows, and a junior writes `for (User u : users) repo.save(u);`. How do you fix it?
*(Asked in: `TCdXmPRQqTw`)*

**Principal Answer:**
Calling `save()` 10,000 times inside a loop creates 10,000 **separate transactions** (if called outside an enclosing `@Transactional`), paying 10,000 commit fsyncs and network round-trips!
1. Switch to **`repo.saveAll(users)`** inside a single `@Transactional` boundary (or chunked transactions of e.g. 500–1,000 rows so you don't hold locks or blow up the 1st-level cache).
2. **Hidden gotcha — `saveAll()` alone is NOT JDBC batching!** To emit true multi-row batched SQL:
   - Configure `spring.jpa.properties.hibernate.jdbc.batch_size=500`, `hibernate.order_inserts=true`, and MySQL `rewriteBatchedStatements=true` (or PostgreSQL `reWriteBatchedInserts=true`).
   - **Never use `GenerationType.IDENTITY`**—Hibernate silently **disables JDBC insert batching** for `IDENTITY` because it must read back each auto-increment key immediately! Use **`GenerationType.SEQUENCE`** with `allocationSize = 500`.
   - Call `entityManager.flush()` and `entityManager.clear()` every batch chunk so the Persistence Context doesn't grow to `OutOfMemoryError`.
3. For 100k–1M+ rows, bypass JPA altogether and use **`JdbcTemplate.batchUpdate()`** or DB native bulk load (`COPY` / `LOAD DATA INFILE`).

---

### Q54. Compare `CrudRepository`, `PagingAndSortingRepository`, and `JpaRepository`; JPQL vs Native SQL; and cascading deletes (`CascadeType.ALL` vs `orphanRemoval`).
*(Asked in: `WPAMbeMYTb0`, `yu__1BKnwNo`)*

**Principal Answer:**
- **Repository Hierarchy (Spring Data 3+):**
  - `CrudRepository`: Basic CRUD (`save`, `findById`, `deleteById`).
  - `PagingAndSortingRepository`: Pagination and sorting (`findAll(Pageable)`, `findAll(Sort)`). *(Note: in Spring Data 3+, it no longer extends `CrudRepository`; `ListCrudRepository` and `ListPagingAndSortingRepository` return `List` instead of `Iterable`.)*
  - `JpaRepository`: Combines CRUD + paging/sorting + JPA-specific operations (`flush`, `saveAndFlush`, **`deleteAllInBatch`**—1 SQL `DELETE` vs `deleteAll()` which loads every row into memory and deletes one by one!).
- **Derived Query vs JPQL vs Native SQL:**
  - *Derived methods:* Great for simple 1–2 column filters (`findByEmailAndStatus`).
  - *JPQL:* Object-oriented, DB-portable, validated at startup, supports `JOIN FETCH`.
  - *Native SQL (`nativeQuery = true`):* Required for DB-specific features (CTEs, window functions, PostgreSQL JSONB/arrays, `UPSERT`, partial indexes). Trade-off: tied to one SQL dialect and skips Hibernate 1st-level cache updates for modifying queries.
- **Deleting Dependent Child Rows:**
  - `CascadeType.ALL` includes `PERSIST`, `MERGE`, `REMOVE`, `REFRESH`, `DETACH`—deleting the parent deletes children (often firing N individual `DELETE` statements unless DB has `ON DELETE CASCADE`).
  - Add **`orphanRemoval = true`** when removing a child from `user.getHobbies().remove(hobby)` should also delete the orphaned row in the DB (true Composition!).

---

### Q55. A table grows to 10M–100M rows and queries slow down. How do B+Tree indexes work, and what rules govern index design?
*(Asked in: `WPAMbeMYTb0`)*

**Principal Answer:**
- **B+Tree Mechanics:** Relational databases (InnoDB/PostgreSQL) store table data and secondary indexes in **B+Tree pages** (16 KB in MySQL InnoDB, 8 KB in PostgreSQL). Internal nodes hold routing keys; leaf nodes store pointers/row IDs (or full rows in InnoDB's clustered primary key) linked doubly for fast range scans. Searching 100M rows traverses only **~3–4 tree levels** instead of scanning millions of pages (`O(log n)` vs `O(n)`).
- **Design Rules:**
  1. **Leftmost Prefix Rule:** A composite index `(tenant_id, status, created_at)` accelerates queries filtering `(tenant_id)`, `(tenant_id, status)`, or all three—**not** `(status, created_at)` alone.
  2. **ESR Rule:** Order composite columns as **E**quality → **S**ort → **R**ange.
  3. **Covering Indexes:** Including all `SELECT` columns avoids expensive random-I/O table lookups (index-only scan).
  4. **Never Wrap Indexed Columns in Functions:** `WHERE LOWER(email) = ?` defeats the B+Tree—use a functional/expression index or normalized column.
  5. **Trade-Off:** Every extra index slows `INSERT`/`UPDATE`/`DELETE` (write amplification, page splits) and consumes buffer pool RAM. Always verify with **`EXPLAIN ANALYZE`** before adding indexes.

---

## Microservices, Kafka & Production Scenarios

### Q56. A team split their monolith into 12 microservices, yet every release still deploys all 12 together and one change touches 5 services. What went wrong?
*(Asked in: `VZ1UUub7Ir4`)*

**Principal Answer:**
They built a **Distributed Monolith**—all the operational complexity of distributed networks, latency, and partial failures with *none* of the independent deployability benefits.

**Root Causes & Fixes:**
1. **Split by Technical Layer Instead of Business Domain:** Separate "validation service," "DB access service," and "business service" maximize coupling. Re-slice boundaries along **DDD Bounded Contexts** (Orders, Payments, Inventory, Fulfillment).
2. **Shared Database:** Multiple services reading/writing the same tables breaks schema evolution. Give each service **database-per-service** ownership and expose data strictly via versioned APIs or events.
3. **Synchronous Chatty Chains:** Excessive cross-service REST coupling turns one feature into a 5-service lockstep release. Switch post-commit workflows to **async events** with backward-compatible **versioned contracts** (expand-and-contract pattern + consumer-driven contract tests).
4. **Migration Pattern:** Going forward, peel off bounded contexts incrementally using the **Strangler Fig pattern**—route specific paths through an API gateway to the new service while deprecating old monolith paths safely.

---

### Q57. When do you choose synchronous (REST/gRPC/Feign) vs asynchronous (Kafka/RabbitMQ) communication? How do you cut a 4-second checkout API—and compare RabbitMQ vs Kafka?
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `7GJiTMPBmbE`, `TCdXmPRQqTw`, `YU5agaqVD9Q`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **Use Synchronous (`REST`/`gRPC`/`RestClient`/Feign)** when the caller **cannot make progress without the immediate result**: checking live stock, validating a coupon, fetching current price, authorizing a payment card.
- **Use Asynchronous (Kafka/RabbitMQ)** for **side effects and eventual workflows**: welcome/order emails, loyalty points, analytics, push notifications, decoupling punch-in kiosks from downstream restarts.
- **Cutting a 4-Second Checkout API:** Keep *only* the critical consistency path synchronous (`Inventory Reserve` + `Payment Auth`), persist the order, and publish an `OrderPlaced` event to Kafka so `Email`, `Loyalty`, and `Analytics` consume asynchronously—dropping checkout latency to sub-second while isolating it from downstream outages.

| Dimension | RabbitMQ (Smart Broker, Dumb Consumer) | Apache Kafka (Dumb Broker, Smart Consumer) |
|:---|:---|:---|
| **Core Model** | Traditional message queue; broker tracks ACKs and deletes consumed messages | Append-only distributed **commit log**; consumers track **offsets** |
| **Replayability** | No (deleted after ACK) | **Yes** — rewind offset within retention window (days/weeks/infinite) |
| **Routing** | Rich exchange routing (direct, topic, fanout, headers) | Simple topic + partition key ordering |
| **Throughput** | Tens of thousands msg/s | Millions msg/s (sequential disk I/O + zero-copy `sendfile`) |
| **Ideal Fit** | Task queues, complex routing, per-message priority/TTL | Event streaming, audit logs, CDC, high-volume multi-consumer fan-out |

---

### Q58. Compare `@Transactional` vs the Saga Pattern (Choreography vs Orchestration). When should you *NOT* use a Saga?
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `7GJiTMPBmbE`, `rnI3aWThMao`, `WPAMbeMYTb0`, `MnOYgVPGu0k`)*

**Principal Answer:**
`@Transactional` provides ACID rollback inside a **single database**. Across microservices (database-per-service), 2PC/XA locking degrades availability and throughput, so we use the **Saga Pattern**: a sequence of **local ACID transactions** where each step publishes a message/command for the next. If a later step fails (e.g., Shipping fails after Payment and Inventory succeeded), **compensating transactions** semantically undo earlier steps (`RefundPayment`, `ReleaseInventory`). *(Note: Sagas lack **Isolation**—intermediate states are visible, so design for eventual consistency with semantic statuses like `PENDING_SHIPMENT`.)*

| Approach | Choreography | Orchestration |
|:---|:---|:---|
| **Control Flow** | Decentralized — services react to each other's domain events | Centralized — an orchestrator (Temporal, Camunda, Step Functions) directs steps via commands |
| **Pros** | Simple for 2–3 steps, zero single coordinator | Clear state machine, easy timeouts/retries/monitoring/debugging for complex flows |
| **Cons** | Cyclic event spaghetti as steps grow; hard to trace overall state | Extra service/state store to operate (must stay highly available) |

**When NOT to Use a Saga:** When a **non-critical side effect** fails—like sending an email/SMS notification after Order, Inventory, and Payment all succeeded! **Never roll back a valid payment because SendGrid is down.** Instead, retry asynchronously via Kafka + exponential backoff + **Dead Letter Queue (DLQ)** + operational alerts.

---

### Q59. Explain the Dual-Write Problem and the Transactional Outbox Pattern. How else do you prevent Kafka message loss?
*(Asked in: `VpWXlrY6hlA`, `rnI3aWThMao`, `WPAMbeMYTb0`, `MnOYgVPGu0k`)*

**Principal Answer:**
**The Dual-Write Problem:** An Order service writes `INSERT INTO orders ...` to PostgreSQL and then calls `kafkaProducer.send(...)`. Because DB and Kafka **cannot share one ACID transaction**:
- *DB commits → pod crashes before Kafka send:* **Ghost order**—downstream services never learn about it.
- *Kafka send first → DB transaction rolls back:* Downstream ships an order that **does not exist**.

**Transactional Outbox Pattern (The Fix):**
1. Inside the **exact same local DB `@Transactional`**, insert both the business row (`orders`) and an event row (`outbox`: `id`, `aggregate_id`, `event_type`, `payload`, `status='PENDING'`).
2. A **relay** reads committed outbox rows and publishes them to Kafka via either:
   - **Polling Publisher** (`SELECT ... FOR UPDATE SKIP LOCKED`), or
   - **CDC (Debezium)** tailing the DB Write-Ahead Log (WAL/binlog) — lowest latency, zero polling load on the DB.
3. Because outbox guarantees **at-least-once delivery**, downstream consumers **must be idempotent**!

**Hardening Kafka Against Loss:** Producer `acks=all`, `enable.idempotence=true`, `retries=Integer.MAX_VALUE`; broker `min.insync.replicas=2` (`RF=3`); consumer **manual offset commit** (`enable.auto.commit=false`) *after* processing succeeds.

---

### Q60. Why do payment APIs require an Idempotency Key, and how do you stop duplicate Kafka events from double-charging or double-ticketing a restaurant?
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `yu__1BKnwNo`)*

**Principal Answer:**
Networks cannot distinguish *"server never received request"* from *"server processed request, response timed out."* Clients and Kafka (`at-least-once` delivery) **will retry**.

- **HTTP Idempotency Key (`Idempotency-Key: <uuid>`):**
  1. Client generates a UUID once per user intent (e.g., checkout click) and reuses it across retries.
  2. Server atomically checks/inserts the key inside the DB transaction (`UNIQUE` constraint on `idempotency_key`—**not** a racy check-then-insert in Redis!).
  3. On a repeated key: if status is `COMPLETED`, return the **stored original HTTP response** without re-charging; if `IN_PROGRESS`, return `409 Conflict` / wait.
- **Kafka Consumer Deduplication:** Insert `event_id` into a `processed_events` table with a `UNIQUE` primary key inside the **same DB transaction** as the business update (e.g., creating the restaurant ticket). Duplicate deliveries hit a constraint violation and are safely acknowledged and skipped.

---

### Q61. Explain Resilience patterns: Circuit Breaker (3 states), Retries, Bulkheads, Timeouts, and Fallbacks—and how to protect a travel search page calling 5 slow hotel partners.
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `rnI3aWThMao`, `WPAMbeMYTb0`, `Gff4HW9VoHs`, `MnOYgVPGu0k`)*

**Principal Answer:**
*(Correction: One candidate confused Circuit Breaker with database transaction rollback—a Circuit Breaker protects callers from cascading **remote latency/outages**, NOT DB atomicity.)*

**Circuit Breaker States (Resilience4j):**
- **`CLOSED` (Healthy):** Calls flow normally; sliding window tracks failure rate and slow-call rate.
- **`OPEN` (Tripped):** Once threshold is breached (e.g., `failureRateThreshold=50%` across `minimumNumberOfCalls=20`), calls **fail fast** immediately (returning fallback/error without consuming threads or hammering the dying service) for `waitDurationInOpenState` (e.g., 30s).
- **`HALF_OPEN` (Probing):** Lets a small number of test calls through (`permittedNumberOfCallsInHalfOpenState=3`). If they succeed → transitions back to `CLOSED`; if they fail → re-opens immediately.

**Combining Patterns for 5 Hotel Partners:**
1. **Parallel Fan-Out:** Call all 5 partners concurrently with dedicated bounded executors (latency = `max(partner)`, not `sum`).
2. **Aggressive Timeouts:** Strict connect + read timeout (e.g., 800 ms) so one hung partner cannot hang the page.
3. **Bulkhead Isolation:** Separate bounded thread pools/semaphores per partner so a slow Partner #5 cannot exhaust threads serving Partners #1–#4 or unrelated APIs.
4. **Retries:** Small max (`2–3`), **exponential backoff + jitter** (to stop thundering herds), **only for idempotent operations** and transient errors (`503`/timeout, never `400`).
5. **Fallback:** Return partial results from the 4 healthy partners (or cached prices marked "may be outdated")—while still alerting on degraded partners so fallbacks don't mask silent outages.

---

### Q62. How do you implement Redis caching from scratch, and prevent stale prices when updating a product from \$1,000 to \$1,500?
*(Asked in: `VZ1UUub7Ir4`, `WPAMbeMYTb0`)*

**Principal Answer:**
**Setup:** Add `spring-boot-starter-data-redis` + configure `RedisCacheManager` (JSON serializer via Jackson—avoid brittle JDK serialization—and explicit **default TTL** + jitter to prevent cache stampedes), add `@EnableCaching`, and annotate read methods with `@Cacheable(cacheNames = "products", key = "#id")`.

**Preventing Stale Prices (Cache-Aside + Invalidation):**
- **Write-Through / `@CachePut`:** Updates DB and overwrites the cache entry with the new \$1,500 value. *Subtle race condition:* under concurrent updates, Thread A (old write) can finish updating Redis *after* Thread B (new write), leaving stale data!
- **Preferred — Cache-Aside + `@CacheEvict` (Delete After DB Commit):** On price update, update DB inside `@Transactional` and **evict** the key (using `TransactionSynchronization.afterCommit()` / `@TransactionalEventListener(AFTER_COMMIT)` so the cache isn't prematurely repopulated with uncommitted old data). Use a short TTL as a safety net.
- **Multi-Region / Event-Driven:** Emit a `ProductPriceUpdated` Kafka event so multiple service clusters invalidate local L1 caches (Caffeine) + Redis cleanly.

---

### Q63. After scaling an insurance app from 1 pod to 3 Kubernetes pods, a nightly `@Scheduled` reminder job sends every customer 3 emails. How do you fix it?
*(Asked in: `VpWXlrY6hlA`)*

**Principal Answer:**
Spring's `@Scheduled` is **JVM-local**—all 3 pods trigger independently on their own wall-clock timer!

**Production Fixes:**
1. **ShedLock (Best Minimal Change):** Uses a shared distributed lock (`shedlock` table in Postgres/MySQL or Redis `SET NX EX`). All 3 pods wake up, **exactly 1** acquires the DB row lock for `lockAtLeastFor` / `lockAtMostFor`, and the other 2 skip silently. *(Also protects against crashed pod deadlocks via `lockAtMostFor`.)*
2. **Kubernetes `CronJob` (Best Separation of Concerns):** Extract the job out of the API pods into a dedicated K8s `CronJob` (`concurrencyPolicy: Forbid`) so batch workloads scale and retry independently without impacting web traffic.
3. **Defense-in-Depth:** Pair either fix with a DB **idempotency constraint** (`UNIQUE(customer_id, billing_cycle)`) so even a clock-skew double run never spams customers.

---

### Q64. A REST endpoint that took 5–10 ms suddenly takes 5–10 seconds in production. How do you triage it, and how do you configure observability and async logging?
*(Asked in: `VZ1UUub7Ir4`, `yKlX-09bozw`, `rnI3aWThMao`)*

**Principal Answer:**
**Structured Triage (Do NOT jump straight to "add caching"!)**
1. **Scope & Correlate:** Check dashboards (Micrometer → Prometheus → Grafana) + distributed traces (OpenTelemetry/Zipkin/Tempo) to pinpoint *when* it regressed (recent deploy? traffic spike? DB batch job?) and *which span* owns the 5–10s (DB, downstream HTTP, GC pause, lock contention, or queueing wait?).
2. **If DB-bound:** Check connection pool saturation (**HikariCP** `active`/`pending` metrics), lock waits, bloated table triggering a **seq scan** (stale stats/missing index), or newly introduced N+1 queries.
3. **If JVM-bound:** Inspect GC pause logs, heap/CPU spikes, and **thread dumps** (`BLOCKED` threads or exhausted Tomcat pool).
4. **If Downstream-bound:** Missing timeouts, upstream latency spike, or retry storm amplifying load.

**Logging Best Practices:** Code against **SLF4J** facade (default impl: Logback). Visualize centrally via **ELK**, **Grafana Loki**, or **Splunk** using structured JSON logs with `traceId`/`spanId` MDC. For **async logging**, use Log4j2 **Async Loggers** (backed by LMAX Disruptor ring buffer) or Logback `AsyncAppender`—keeping slow disk/network log writes off request-handling threads.

---

### Q65. How do you design an email notification microservice with attachments—and what attachment size limit should you enforce?
*(Asked in: `YU5agaqVD9Q`)*

**Principal Answer:**
*(Correction: One candidate proposed a **25 GB** email attachment limit—no SMTP server on earth accepts 25 GB! Standard limits are **10 MB–25 MB** total encoded size, e.g., Gmail/AWS SES cap ~10–25 MB, and Base64 encoding inflates raw file size by **~33%**!)*
- **Architecture:** Decouple email sending via Kafka/RabbitMQ so sign-up/order APIs return fast. Use the **Strategy pattern** to route templates (OTP, invoice, welcome) cleanly.
- **Attachment Handling:**
  - Reject or cap direct inline attachments at **≤ 10–15 MB**.
  - For larger files (reports, exports), **never** push binary blobs through Kafka (breaks broker memory/replication limits!). Upload directly to **S3 / Object Storage** and publish only the object key in the Kafka event; the email service embeds a time-limited, authenticated **pre-signed download URL**.

---

### Q66. Compare Blue-Green vs Canary deployments, how to roll out a feature to 1–10% of users, and why UAT must never share Production's database.
*(Asked in: `VZ1UUub7Ir4`, `rnI3aWThMao`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Blue-Green Deployment:** Maintain two identical environments (`Blue` live, `Green` idle). Deploy v2 to `Green`, run smoke tests, then flip the load balancer 100% instantly. *Pros:* instant rollback (flip back to Blue). *Cons:* doubles compute cost during release; DB schema changes must remain backward-compatible!
- **Canary Deployment:** Route a small slice of real traffic (1% → 5% → 25% → 100%) to v2 while monitoring `5xx`, p99 latency, and business KPIs; halt/rollback automatically if error budgets spike.
- **Percentage Feature Flags (1–10% of Users):** Compute a **deterministic hash bucket** (e.g., `Math.floorMod(murmur3(userId + featureKey), 100) < rolloutPercent`) via LaunchDarkly/Unleash or Redis config. Deterministic hashing ensures a user doesn't flicker between v1 and v2 on every refresh, and adding `featureKey` avoids always testing the same 10% of users across features.
- **Enterprise Environments (`dev` → `qa` → `uat`/`pre-prod` → `prod`):** **Never** point UAT at the Production DB—a test script could wipe or corrupt live customer data, and load tests would degrade real traffic. Refresh UAT with an isolated DB **snapshot with PII masked/tokenized** (GDPR/PCI compliance).

---

### Q67. Compare Maven (`clean`, `package`, `install`, `deploy`, `.m2`) vs Gradle.
*(Asked in: `VpWXlrY6hlA`, `yKlX-09bozw`, `Gff4HW9VoHs`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Maven Lifecycle Phases (cumulative):**
  - `mvn clean`: Deletes `target/` build output (does **not** compile or install on its own!).
  - `mvn package`: Compiles, runs tests, produces JAR/WAR in `target/`.
  - `mvn install`: Runs `package`, then copies the artifact into your **local `~/.m2/repository`** cache for reuse across local projects. *(Maven caches downloaded dependencies in `~/.m2`—it does **not** re-download everything from the internet on every build!)*
  - `mvn deploy`: Runs `install`, then publishes the artifact to a **remote repository** (Nexus/Artifactory/Maven Central) for CI and teammates.

| Dimension | Apache Maven | Gradle |
|:---|:---|:---|
| **Config Format** | Declarative XML (`pom.xml`) | Groovy / Kotlin DSL (`build.gradle.kts`) |
| **Build Speed** | Slower on large multi-module repos | Faster (build daemon, **incremental builds**, build cache) |
| **Flexibility / Governance** | Rigid convention-over-configuration; strict predictability | Highly customizable build logic (risk: harder-to-read scripts if abused) |

---

### Q68. Explain Git recovery in production: `git revert` vs `git reset`, cherry-picking non-contiguous commits, and conflict resolution.
*(Asked in: `VpWXlrY6hlA`, `VZ1UUub7Ir4`, `YU5agaqVD9Q`)*

**Principal Answer:**
- **Undoing an Already-Pushed Commit on `main`:** Always use **`git revert <commit-sha>`**, which appends a *new* commit inverting the changes without rewriting shared history. Never `git reset --hard` + force-push on protected shared branches (breaks teammates' branches and destroys audit history).
- **Merging 4–5 Specific Commits Out of 30 (e.g., commits 1, 10, 18):** Checkout `main` (or a release branch from `main`) and run **`git cherry-pick <sha1> <sha10> <sha18>`** in chronological order (resolve conflicts per commit if any, then `git cherry-pick --continue`).
- **Conflict Resolution:** Read both sides' intent (never blindly click "Accept Yours/Theirs"), collaborate with the author when logic overlaps, and **always re-run unit/integration tests** after resolving—textually clean merges can still break semantics!
- **Useful IntelliJ Productivity:** `Ctrl+Alt+H` (Call Hierarchy), `Ctrl/Cmd+Click` (Go to Definition), `Shift+Shift` (Search Everywhere), `Ctrl/Cmd+Shift+A` (Find Action).

---

### Q69. How do you inspect/size Tomcat's thread pool, version REST APIs, and safely leverage AI coding assistants (Copilot/Cursor) as a 4+ YOE engineer?
*(Asked in: `VpWXlrY6hlA`, `TCdXmPRQqTw`, `WPAMbeMYTb0`, `Gff4HW9VoHs`, `YU5agaqVD9Q`, `MnOYgVPGu0k`)*

**Principal Answer:**
- **Tomcat Thread Pool Sizing & Monitoring:** Spring Boot defaults to **`server.tomcat.threads.max=200`** (min-spare 10). Monitor live usage via Actuator `/actuator/metrics/tomcat.threads.busy` and `tomcat.threads.config.max` (or JMX/Prometheus). Don't blindly raise to 2,000—excessive platform threads inflate RAM (`~1 MB` stack each) and OS context-switching overhead, and still bottleneck on HikariCP (default 10 connections!).
- **REST API Versioning Strategies:** URI path (`/v1/orders` → `/v2/orders`, easiest to cache/debug), custom header (`X-API-Version: 2`), or media type (`Accept: application/vnd.acme.v2+json`). Always maintain backward compatibility via deprecation headers (`Sunset`) before sunsetting `v1`.
- **AI Assistants (Copilot / Cursor) & Engineering Rigor:** AI accelerates boilerplate, refactoring, and JUnit scaffolding—it does **not** replace ownership of architecture, invariants, edge-case testing, or debugging. Review every AI-generated line (watch for silent bugs like `@Transactional` on private methods, unbounded executors, missing timeouts, or insecure `SHA-256` password advice), keep core debugging skills sharp, and pair AI PR reviews with automated tests + human sign-off.

---

## Recovered Video Supplement: Java Spring Boot 4 Yrs Interview Experience (`NJqOz6Md6bU`)

> *Transcribed from the video's `hi` auto-caption track (Hindi ASR capturing English speech phonetically in Devanagari); ASR artifacts are corrected and answers are upgraded to principal-grade ground truth. No live coding exercises were asked in this session.*

> **Topics already covered in Vol. 1 (deduplicated):** `ConcurrentHashMap` vs `Collections.synchronizedMap` (Q22), opposite-order deadlock & thread dump inspection (Q30), `private final List` & immutability (Q4), `NoSuchBeanDefinitionException` & `@ComponentScan` (Q38), constructor vs field injection in unit tests (Q37), dev vs prod logging levels & visualization (Q64), cross-DB `@Transactional` limits & Saga/retry compensation (Q58), optimizing 3 sequential 1s API calls via parallel fan-out / async events (Q57, Q61), and sync vs async microservice communication (Q57).

### S1. What happens when you add an object to a `TreeSet` whose class does not implement `Comparable` and no `Comparator` is provided?

**Principal Answer:**
*(Correction: The candidate named `ClassCastNotFoundException`—no such JDK class exists.)*
`TreeSet` is backed by a `TreeMap` (Red-Black tree) that must establish a total order to navigate left/right subtrees. When inserting an object of a class that does **not** implement `Comparable` without supplying a `Comparator` to the `TreeSet` constructor, the JVM throws **`java.lang.ClassCastException`** (`class Order cannot be cast to class java.lang.Comparable`). Since JDK 7, `TreeMap.put()` calls `compare(key, key)` even on an **empty** tree, so it **fails fast on the very first `add()` call**. *(For `HashSet`, only `hashCode()` and `equals()` are needed—no ordering interface is required. See Q24/Q25 for the `compareTo() == 0` silent-drop bug.)*

---

### S2. When does a `static` initializer block run, how many times, and what happens if it throws an exception?

**Principal Answer:**
*(Correction: Saying it throws a "class definition error" captures only half the story.)*
- **Timing & Frequency:** A `static { ... }` block compiles into the class's `<clinit>` bytecode method and executes **once per `ClassLoader`** during **class initialization** (triggered on first active use: `new`, accessing a non-constant `static` field, invoking a `static` method, or `Class.forName(...)`). If the same class bytes are loaded by two separate `ClassLoader`s (e.g., separate webapps or plugin loaders), the static block executes once in *each* `ClassLoader`.
- **Exception Behavior:** Checked exceptions cannot escape a `static` block (compile error). If an **unchecked** exception (or `Error`) escapes:
  1. **First attempt:** The JVM aborts `<clinit>`, wraps the root cause in **`java.lang.ExceptionInInitializerError`**, and permanently marks that class as *erroneous* in the `ClassLoader`.
  2. **All subsequent references:** Attempting to use that class again in the same `ClassLoader` throws **`java.lang.NoClassDefFoundError: Could not initialize class ...`**—which often hides the original root cause once the first stack trace scrolls out of logs!

---

### S3. Where in real service code does a `null` `Integer` accidentally get turned into an `int`?

**Principal Answer:**
*(Terminology note: Converting `Integer` → `int` is **auto-unboxing**, not autoboxing. `javac` emits a call to `Integer.intValue()`, throwing `NullPointerException` when the wrapper is `null`.)*
Common production incidents:
- **JPA Entity / DTO Mismatch:** A nullable database column mapped to `Integer retryCount` is passed to a helper method expecting primitive `int`.
- **Ternary Operator Promotion:** `Integer result = cond ? 0 : nullableInt;`—JLS binary numeric promotion unboxes `nullableInt` to primitive `int` before re-boxing the result, throwing `NPE` even though the target variable is `Integer`!
- **Comparisons & Arithmetic:** `if (request.getAmount() > 0)` or `sum += item.getQuantity()`.
- **Enhanced `for` Loop / `Map.get()`:** `for (int id : ids)` when `ids` contains a `null`, or `int count = map.get(missingKey);`.

---

### S4. A service freezes for a few seconds intermittently and logs show nothing unusual. How do you verify whether GC is the cause?

**Principal Answer:**
*(Correction: Jumping straight to heap dumps investigates **memory leaks / OOM**, not whether a transient pause came from Garbage Collection.)*
During a **Stop-The-World (STW)** pause, *all* application threads—including request handlers and logging appenders—are frozen, which is why application logs look strangely silent during the stall. To confirm GC definitively:
1. **GC & Safepoint Logs:** Enable unified JVM logging in Java 17/21: `-Xlog:gc*,gc+phases=debug,safepoint:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m`. Check pause durations (`Pause Full`, `Pause Young (Mixed)`) and **Time-To-Safepoint (TTSP)** delays (long non-safepointed loops or page-fault pauses during log flushing).
2. **Continuous Metrics:** Graph Micrometer/Prometheus `jvm.gc.pause` (max/count), `jvm.memory.used` (sawtooth vs steadily climbing Old Gen), and `jvm.gc.memory.promoted`.
3. **Low-Overhead Flight Recording:** Run **Java Flight Recorder (JFR)** continuously and inspect `jdk.GCPhasePause` and `jdk.SafepointBegin` events alongside latency spikes. Only capture a **heap dump** if Old Gen fails to drop after Full GC (indicating a retention leak).

---

### S5. What problem do Java 21 Virtual Threads (JEP 444) solve for web services, and why don't they help CPU-bound tasks?

**Principal Answer:**
- **The Problem Solved (Throughput on Blocking I/O):** Traditional platform threads map 1:1 to OS kernel threads (`~1 MB` stack each, expensive kernel context switches). Under Little's Law (`L = λ × W`), a service handling blocking HTTP/JDBC calls easily exhausts Tomcat's 200-thread pool while CPU sits mostly idle waiting on sockets. **Virtual threads** are lightweight, JVM-managed threads (`M:N` scheduling onto a small `ForkJoinPool` of **carrier threads** sized to CPU cores). When a virtual thread hits a blocking JDK I/O call (`Socket`, `LockSupport.park()`), it **unmounts** from its carrier thread, freeing the carrier to run other virtual threads—letting one JVM hold tens of thousands of concurrent waiting requests without rewriting code in reactive WebFlux.
- **Why CPU-Bound Tasks Get Zero Benefit:** CPU work (JSON parsing, encryption, image resizing, tight loops) never yields to wait on I/O, so it remains bound to physical CPU cores. Running 10,000 CPU-heavy virtual threads across 8 cores still executes at most 8 simultaneously—and adds scheduling overhead.
- **Java 21 Production Gotchas:**
  - **Carrier Thread Pinning:** On Java 21 LTS, blocking I/O inside a `synchronized` block or native/JNI frame **pins** the virtual thread to its OS carrier thread (detect with `-Djdk.tracePinnedThreads=full`). Replace hot `synchronized` blocks guarding I/O with **`ReentrantLock`**. *(Resolved later in Java 24 via JEP 491.)*
  - **Do NOT Pool Virtual Threads:** Create one per task (`Executors.newVirtualThreadPerTaskExecutor()`), never a fixed pool. Use **`Semaphore`** to limit concurrency against downstream DB/API rate limits.
  - **`ThreadLocal` Memory Bloat:** Avoid caching heavy buffers in `ThreadLocal` across 50,000 virtual threads; prefer `ScopedValue` (preview in 21) where applicable.

---

### S6. Why are `@Autowired` fields `null` in an object created with the `new` keyword?

**Principal Answer:**
Spring performs dependency injection via **`AutowiredAnnotationBeanPostProcessor`** strictly on objects **instantiated and managed by the IoC `ApplicationContext`**. Using `new OrderService()` allocates a plain JVM object outside the container—Spring never sees it, never injects dependencies, and never wraps it in AOP proxies (`@Transactional`, `@Cacheable`, `@Async` silently fail too).
- **Fix:** Inject the bean via **constructor injection** rather than instantiating it manually. If you need a fresh instance per operation, inject `ObjectProvider<T>` (or a factory bean) instead of calling `new`.

---

### S7. What is the default `@Transactional` propagation, and what happens when one `@Transactional` bean calls another `@Transactional` bean?

**Principal Answer:**
The default propagation is **`Propagation.REQUIRED`**. Because the call crosses into a **different Spring bean**, it passes through the callee's **AOP proxy** (`TransactionInterceptor`).

| Propagation Mode | Behavior When Caller Has an Active Transaction |
|:---|:---|
| **`REQUIRED` (default)** | Joins the caller's existing DB transaction (same `Connection`). |
| **`REQUIRES_NEW`** | Suspends the caller's transaction, opens a brand-new physical DB connection & transaction (watch out for **HikariCP pool deadlock** when pool size is small!). |
| **`NESTED`** | Creates a JDBC **savepoint** inside the current transaction (supported by `DataSourceTransactionManager`, not standard JPA/Hibernate across all dialects). |
| **`SUPPORTS`** / **`NOT_SUPPORTED`** | Runs inside the transaction if present (`SUPPORTS`), or suspends it to run non-transactionally (`NOT_SUPPORTED`). |
| **`MANDATORY`** / **`NEVER`** | Throws `IllegalTransactionStateException` if a transaction is absent (`MANDATORY`) or present (`NEVER`). |

**Classic `REQUIRED` Rollback-Only Trap:** If `BeanA` (`REQUIRED`) calls `BeanB` (`REQUIRED`), and `BeanB` throws a `RuntimeException`, `BeanB`'s proxy marks the **shared** transaction `rollbackOnly = true`. Even if `BeanA` wraps the call in `try { beanB.run(); } catch (Exception e) {}`, when `BeanA` finishes and tries to commit, Spring throws **`UnexpectedRollbackException`** and rolls back the entire transaction!

---

### S8. How do you make Spring Boot reject a request when a required field in the JSON body is missing?

**Principal Answer:**
Annotate DTO fields with Jakarta Bean Validation constraints (`spring-boot-starter-validation`) and trigger validation with **`@Valid`** on the controller's `@RequestBody` parameter:
- **`@NotNull`:** Rejects `null` only (allows `""` and `"   "`).
- **`@NotEmpty`:** Rejects `null` and empty strings/collections (`size == 0`), but allows `"   "`.
- **`@NotBlank`:** Best for required text—rejects `null`, `""`, and whitespace-only strings.
- **Gotchas:** Omitting `@Valid` on the controller parameter silently skips all annotations. Nested DTOs/lists require `@Valid` on the nested field to cascade. Primitive fields (e.g., `int amount`) deserialize as `0` when omitted from JSON instead of failing `@NotNull`—use wrapper types (`Integer`/`BigDecimal`) for required numeric fields. Handle `MethodArgumentNotValidException` in `@RestControllerAdvice` to return `400 Bad Request` (`ProblemDetail`) with field-level messages.

---

### S9. Where should you log the execution time of every HTTP request: Servlet `Filter`, Spring `HandlerInterceptor`, or elsewhere?

**Principal Answer:**
*(Nuance: Both can work, but they measure **different boundaries**!)*

| Mechanism | Execution Scope | Sees Security 401/403 & 404s? | Knows Controller `HandlerMethod`? | Best Use Case |
|:---|:---|:---|:---|:---|
| **Servlet `Filter`** (e.g., `OncePerRequestFilter`) | Wraps `SecurityFilterChain`, `DispatcherServlet`, JSON serialization, and error dispatch | **Yes** | No | **Total server-side request latency**, correlation/MDC IDs, CORS |
| **Spring `HandlerInterceptor`** | Runs inside `DispatcherServlet` around matched controller methods only | No (misses pre-MVC rejections & unmapped paths) | **Yes** | Controller-specific auditing, business handler tags |
| **Spring Boot 3+ `ObservationRegistry` / Micrometer** | Auto-configured via `ServerHttpObservationFilter` | **Yes** | **Yes** (URI template tag `/orders/{id}`, avoiding high-cardinality metric explosion!) | **Production standard** (Prometheus histograms + OpenTelemetry spans) |

---

### S10. How does Spring Data JPA build a query from a method name like `findByEmail`, what happens on a typo, and when should you use `@Query`?

**Principal Answer:**
*(Correction: The candidate predicted a runtime `MethodNotFoundException`. Spring Data fails fast **at startup**, not when an endpoint is called!)*
- **How It Works:** At `ApplicationContext` startup, Spring Data's `PartTreeJpaQuery` runs the **`PartTree` parser** over repository method names (splitting subject `findBy` and predicates `EmailAndStatus`), validates each property path against the JPA entity metamodel, and translates it into a Hibernate **Criteria / JPQL query** backed by cached parameter bindings.
- **Typo Behavior:** Misspelling a property (e.g., `findByEmial`) throws **`BeanCreationException` → `PropertyReferenceException: No property 'emial' found for type 'User'`** during startup—preventing broken code from ever serving traffic.
- **When to Use `@Query`:** Complex multi-table joins or `JOIN FETCH` (see Q51), aggregations/window functions, DTO constructor projections, bulk `UPDATE`/`DELETE` (`@Modifying(clearAutomatically = true)`), or when derived method names exceed 2–3 conditions and hurt readability.

---

### S11. Why does Spring Boot use HikariCP instead of opening a DB connection per request, and what happens when the pool is exhausted?

**Principal Answer:**
- **Why Pool:** Opening a raw database connection requires a TCP 3-way handshake, TLS negotiation, DB authentication, and backend process/thread allocation (`~20–100 ms` per request plus severe DB RAM pressure). **HikariCP** reuses pre-opened connections via a lock-light `ConcurrentBag`—reducing acquisition to sub-millisecond.
- **Sizing Rule:** More connections often *hurt* throughput via DB CPU context switching and lock contention. Start from PostgreSQL's canonical formula: `connections = (2 × CPU cores) + effective_spindle_count` (HikariCP defaults to `maximumPoolSize=10`).
- **When All Connections Are Busy:** Incoming requests block on the pool queue up to `connectionTimeout` (default **30,000 ms**). If a connection frees up, the waiter proceeds; otherwise HikariCP throws **`SQLTransientConnectionException: HikariPool-1 - Connection is not available, request timed out after 30000ms`**, surfacing as HTTP `500`s and potentially cascading into **Tomcat thread exhaustion**. Set `leakDetectionThreshold` (e.g., `2000`–`5000` ms) to catch missing transaction boundaries or slow HTTP calls erroneously nested inside `@Transactional`.

---

### S12. Why use Spring `ApplicationEvent`s instead of calling `EmailService` directly from `OrderService`?

**Principal Answer:**
- **In-Process Decoupling:** `OrderService` publishes `new OrderPlacedEvent(orderId)` via `ApplicationEventPublisher` without holding a direct dependency on `EmailService`, `AuditListener`, or `LoyaltyListener` (cleanly avoiding circular dependencies and honoring OCP).
- **Critical Production Nuances:**
  - **Synchronous by default!** Without `@Async`, listeners still execute sequentially on the caller's thread inside the caller's transaction—latency is *not* reduced.
  - **Transaction Rollback Safety:** Use **`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`** so you never send an "Order Confirmed" email if the DB transaction subsequently rolls back.
  - **Not Durable Across Crashes:** Unlike **Transactional Outbox + Kafka** (Q59), Spring `ApplicationEvent`s live strictly in JVM memory. If the pod restarts between DB commit and `@Async` email delivery, the event is **silently lost**.

---

### S13. What code belongs in a shared library across microservices, and what must stay out?

**Principal Answer:**

| Safe in a Shared Library (Technical / Cross-Cutting) | Must Stay Out (Domain / Coupling Traps) |
|:---|:---|
| Structured logging/MDC helpers, OpenTelemetry tracing config, correlation-ID filters | Business logic & pricing/tax rules (turns independent services into a **distributed monolith**) |
| Standard RFC 7807 `ProblemDetail` error envelope & custom Spring Boot auto-config starters | Shared JPA `@Entity` classes or DB repositories (breaks database-per-service ownership) |
| Generic security/JWT verification utilities (JWKS client) & HTTP client timeout defaults | Mutable global state or monolithic "common-models" JARs coupling every service's release cycle |

**Governance Rule:** Version shared JARs strictly with **SemVer**, avoid breaking transitive dependency upgrades across consumers, and accept small schema duplication over lockstep releases.

---

### S14. What happens to an in-flight HTTP request when a Spring Boot application is stopped?

**Principal Answer:**
Without graceful shutdown, stopping the JVM terminates Tomcat immediately—aborting active threads, dropping in-flight HTTP responses (`502 Bad Gateway` / connection reset), and risking half-completed workflows.
- **Graceful Shutdown (`server.shutdown=graceful`):** Became the **default in Spring Boot 3.4+** (explicitly configure on Boot 2.3–3.3). On `SIGTERM`, embedded Tomcat/Jetty stops accepting *new* requests while allowing active requests up to **`spring.lifecycle.timeout-per-shutdown-phase`** (default `30s`) to finish before forcing termination.
- **Kubernetes Alignment:** Pod removal and `kube-proxy`/ingress endpoint deregistration happen **asynchronously**. Add a short `preStop` sleep (`5–10s`) so load balancers stop routing new traffic *before* Tomcat enters graceful shutdown, and ensure `terminationGracePeriodSeconds` > `preStop` + Spring shutdown timeout!

---

### S15. Why do Kafka messages with the same key always go to the same partition?

**Principal Answer:**
Kafka's default partitioner hashes the serialized key using **Murmur2** and maps it deterministically: `Utils.toPositive(Utils.murmur2(keyBytes)) % numPartitions`. Every record with key `"order-42"` lands on the exact same partition, allowing Kafka to preserve **strict ordering per key** (Kafka guarantees message ordering *only* within a single partition, never across a whole topic).
- **Production Gotchas:**
  - **Hot-Partition Skew:** Low-cardinality keys (e.g., `country="US"` or a giant enterprise `tenantId`) funnel disproportionate traffic onto one partition and one consumer thread, causing consumer lag spikes.
  - **Adding Partitions Breaks Key Affinity:** Changing `numPartitions` changes the modulo denominator—new records for `"order-42"` may route to a *different* partition while older records still sit in the previous partition, temporarily breaking strict ordering during key migration. Size partitions proactively upfront.

---

### S16. Two users edit the same record simultaneously. What happens without locking, what exception does optimistic locking throw, and what HTTP status should the API return?

**Principal Answer:**
- **Without Locking (Lost Update Anomaly):** User A reads `row (v1, status=OPEN)`, User B reads `row (v1, status=OPEN)`. User A saves first; User B saves two seconds later and **silently overwrites** User A's change with stale data.
- **Optimistic Locking (`@Version`):** Add `@Version private Long version;` on the JPA `@Entity`. Hibernate automatically appends the version check to every update:
  ```sql
  UPDATE orders
  SET status = ?, version = version + 1
  WHERE id = ? AND version = ?
  ```
  When User B's transaction executes, `version` is already `2`, so **`0` rows are updated**. Hibernate detects the zero-row update and throws `jakarta.persistence.OptimisticLockException` (translated by Spring Data into **`org.springframework.orm.ObjectOptimisticLockingFailureException`**).
- **API Response:** Catch the exception in `@RestControllerAdvice` and return **`409 Conflict`** (or **`412 Precondition Failed`** when clients send HTTP `ETag` / `If-Match` headers on `PUT`/`PATCH`), telling the UI to re-fetch the latest state and let the user review or retry.
- **Optimistic vs Pessimistic (`SELECT ... FOR UPDATE`):** Use optimistic locking when conflicts are rare (web forms, profile edits—zero DB lock waits). Switch to pessimistic locking (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) for **high-contention** invariants (flash-sale inventory decrement, bank balance debits) where repeated `409` retries would crush throughput.

> **PR Review & Pipeline Note:** In the closing segment, the candidate described senior/lead-only PR approvals and separate UAT/Prod deployment teams. At principal bar, pair **CI/CD automated quality gates** (unit + integration tests, static analysis, container scanning) with **peer-to-peer review** plus `CODEOWNERS` enforcement on security/schema/payment paths so senior leads never become a deployment bottleneck.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 4 Years Experience Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy

At 4 to 5 years of experience, interviewers stop rewarding memorized definitions and start screening for **production scars, under-the-hood causality, and trade-off discipline**. Open complex answers using this 60-second structure:

1. **State the Core Invariant or Physical Truth First:** Before naming annotations, anchor on the mechanism—e.g., *"Spring `@Transactional` is an AOP proxy around a single `ThreadLocal` DB connection, so it cannot span Kafka or self-invocations"* or *"Passwords require one-way memory-hard hashing, never reversible encryption."*
2. **Quantify With Hardware & Capacity Math:** Drop realistic anchors—HikariCP pool formula (`(2 × CPU cores) + effective_spindle_count`), B+Tree height (~3–4 pages for 100M rows), Tomcat's default `200` worker threads vs `~1 MB` stack each, Base64 attachment bloat (+33%), or Little's Law (`L = λ × W`) explaining why one 5-second hung dependency saturates 200 threads at just 40 RPS.
3. **Call Out the Failure Boundary Proactively:** State what breaks under load before the interviewer asks—network timeouts without idempotency keys, `FetchType.EAGER` triggering N+1, `commonPool()` starvation under blocking I/O, or stale caches under concurrent writes.
4. **Close With Day-2 Operability:** Mention concrete signals—Prometheus/HikariCP pending counts, `5xx` SLO burn-rate alerts, `jstack` thread dumps, DLQ replayability, deterministic feature-flag rollouts, and zero-trust JWKS rotation.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional` on a private helper method (or called it from inside the same service), and all unit tests pass—good to merge?"
* **Junior/Mid Answer:** *"Yes, if JUnit passes and `@Transactional` is present, Spring wraps the method in a transaction and rolls back on errors."*
* **Principal Rebuttal:**
  > *"Reject the PR. Spring AOP proxies (CGLIB subclasses by default) intercept only external calls to overridable non-private, non-final methods. Calling `this.saveChild()` bypasses the proxy completely, and annotating a `private` method is silently ignored with zero warnings. Mockito unit tests never instantiate a Spring proxy, so they give false green confidence. Extract the method into a separate bean (or place `@Transactional` on the public entry point) and add an integration test asserting actual rollback behavior via `@SpringBootTest` / Testcontainers."*

#### Trap 2: "Just switch the relationship from `LAZY` to `EAGER` to eliminate `LazyInitializationException`, or add `allow-bean-definition-overriding=true` to make startup green."
* **Junior/Mid Answer:** *"Both fix the exception cleanly and unblock the deployment immediately."*
* **Principal Rebuttal:**
  > *"Both trade a loud, easy-to-fix bug for a silent production disaster. `FetchType.EAGER` loads child rows even when nobody reads them and still triggers N+1 queries on JPQL queries—keep `@OneToMany` lazy and fetch intentionally with `JOIN FETCH` or `@EntityGraph` inside the transaction boundary, returning DTOs. Likewise, `allow-bean-definition-overriding=true` lets whichever bean loads last silently replace the other—masking security or datasource bugs depending on classpath order. Rename or remove the duplicate bean definition instead."*

#### Trap 3: "Password hashes use SHA-256 with a random salt—and if the JWT secret leaks on GitHub, we'll just remove the file in the next commit."
* **Junior/Mid Answer:** *"Salted SHA-256 prevents rainbow tables, and deleting the secret in the next commit stops people from finding it."*
* **Principal Rebuttal:**
  > *"Both leave the platform wide open. SHA-256 is engineered for raw throughput—an attacker with leaked hashes and consumer GPUs can test billions of passwords per second. Use intentionally slow, memory-hard KDFs like `Argon2id` or `BCrypt` (cost 10–12+). And deleting a leaked secret in a new commit leaves it forever in Git history (and scraped by bots within seconds). Treat it as compromised: rotate the signing key immediately (preferring asymmetric `RS256` with `kid` JWKS rotation), purge history, audit access logs for forged admin tokens, and move secrets into Vault/AWS Secrets Manager with pre-commit `gitleaks` scanning."*

#### Trap 4: "Order and Inventory succeeded, but the notification email service is down—should we trigger a Saga rollback?"
* **Junior/Mid Answer:** *"Yes, use the Saga pattern to roll back inventory and refund payment so all services stay consistent."*
* **Principal Rebuttal:**
  > *"No—never cancel a valid paid customer order because an email provider is temporarily down! Sagas compensate core **transactional invariants** (like Shipping failure after Payment). Non-critical side effects (email, SMS, loyalty points) belong behind a **Transactional Outbox + Kafka** with bounded retries, exponential backoff, DLQ alerting, and idempotent consumers. Once SendGrid recovers, the event drains cleanly with zero lost revenue and zero angry customers."*

#### Trap 5: "We'll use `volatile` for our shared request counter and `CompletableFuture.supplyAsync()` without an executor to call 5 slow partner APIs in parallel."
* **Junior/Mid Answer:** *"`volatile` ensures all threads see the latest counter value, and `CompletableFuture.supplyAsync()` automatically handles parallel threads safely."*
* **Principal Rebuttal:**
  > *"Both break under real concurrency. `volatile` guarantees memory visibility and ordering via memory barriers, **not** atomicity—`count++` is a 3-step read–modify–write race that silently drops increments; use `AtomicInteger` or `LongAdder`. And omitting an `Executor` in `supplyAsync()` dumps blocking HTTP I/O onto the JVM-wide `ForkJoinPool.commonPool()` (sized to `cores - 1`), starving every parallel stream and async call in the process. Pass a dedicated, bounded executor (with aggressive timeouts, bulkheads, and circuit breakers) or Java 21 Virtual Threads."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`@Transactional` Internals** | *"It rolls back if any exception happens."* | *"Proxy-based AOP, `ThreadLocal`-bound connection, skips self-invocation/`private`/`final`, rolls back on unchecked exceptions only unless `rollbackFor` is specified."* |
| **`ConcurrentHashMap` Locking** | *"It uses segment-level locking."* | *"Java 7 used 16 `Segment` locks; Java 8+ removed segments in favor of lock-free `volatile` reads, CAS on empty bins, `synchronized` on the head node, and Red-Black treeification at 8 (`table >= 64`)."* |
| **Dual-Write (DB + Kafka)** | *"Save to DB, then send to Kafka—use Saga if it fails."* | *"DB and Kafka cannot share an ACID transaction; use the Transactional Outbox pattern (same local DB commit + Debezium CDC / polling relay) paired with idempotent consumers."* |
| **Bulk Insert (10k Rows)** | *"Replace `save()` loop with `saveAll()`."* | *"`saveAll()` still sends individual inserts with `GenerationType.IDENTITY`; switch to `SEQUENCE` + `hibernate.jdbc.batch_size` + `order_inserts=true` + periodic `flush()`/`clear()`, or `JdbcTemplate.batchUpdate()`."* |
| **REST Latency Spike (5ms → 5s)** | *"Add Redis caching and `@Async`."* | *"Measure first with Prometheus/OpenTelemetry traces: check HikariCP pending queue, Tomcat busy threads, GC pauses, thread dumps, DB execution plans (`EXPLAIN ANALYZE`), and downstream timeouts before optimizing."* |
| **Stale Redis Price Cache** | *"Update DB and call `@CachePut`."* | *"Prefers cache-aside `@CacheEvict` after transaction commit (`AFTER_COMMIT`) to eliminate concurrent write-race overwrites, backed by TTL jitter and versioned invalidation events."* |
| **JVM `volatile` vs `Atomic`** | *"`volatile` makes variables thread-safe."* | *"`volatile` emits JMM memory barriers for visibility & happens-before ordering (needed in DCL), but read–modify–write needs hardware CAS (`Atomic*`/`LongAdder`) or monitor locks."* |
| **Password Security** | *"Encrypt passwords with SHA-256 and decrypt on login."* | *"Passwords are one-way hashed (never encrypted/decrypted) using slow, memory-hard adaptive KDFs (`Argon2id`/`BCrypt`) to defeat GPU brute force."* |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
