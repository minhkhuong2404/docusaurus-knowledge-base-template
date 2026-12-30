---
id: senior-5-7-yrs-vol-4
title: "Java & Spring Boot Mock Interviews: 5–7 Years Experience (Vol. 4)"
description: "Deduplicated principal-level Q&A bank synthesized from 8 real GenZ Career mock interviews (5–7 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 5–7 Years Experience (Vol. 4)

A high-signal, deduplicated, **Principal Engineer-grade** interview question bank synthesized from 8 real GenZ Career mock interview recordings covering the 5–7 years experience band (including one tricky experienced round whose candidate intro cites 4 years). Every YouTube ASR typo has been normalized, repeated questions have been merged with exact source video IDs, and **every subtle inaccuracy made by candidates or interviewers in the original recordings is explicitly corrected** with physical JVM, Spring, SQL, and distributed-systems ground truth.

---

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
|:---|:---|:---|:---|:---|
| 1 | Java Spring Boot 5 Yrs Interview Experience | 5 Yrs | 30m | `HashMap` Java 8, `volatile`, `ForkJoinPool`, `ThreadLocal`, circular dependencies, `@ConfigurationProperties`, JPA pagination, `POST` idempotency, Azure Key Vault, Stream API coding |
| 2 | Java Spring Boot 7 Years Interview Experience | 7 Yrs | 37m | Spring Boot 2→3 migration, pass-by-value, heap dumps, `ConcurrentHashMap`, `Arrays.sort()` internals, Hibernate N+1, HikariCP, HATEOAS, content negotiation, safe vs. idempotent HTTP |
| 3 | [Java Spring Boot 5.2 Years Interview Experience [Amazing Skills]]( | 5.2 Yrs | 31m | Java 17 features, OOP modeling, fail-fast vs. fail-safe, GC & leak profiling, `application.yml` vs. `application.properties`, multi-DataSource, composite keys, top-3 words Stream problem |
| 4 | [Java Spring Boot 6 Years Interview Experience [Learn from her answers]]( | 6 Yrs | 39m | `finalize()` vs. `finally`, ClassLoaders, serialization attacks, JWT/OAuth2, auto-config, Redis caching, Logback vs. Log4j2, Splunk vs. CloudWatch, second-highest salary Stream problem |
| 5 | Java Spring Boot 5 Years Interview Experience | 5 Yrs | 50m | GC collectors & algorithms, `static` blocks, `HashMap`/`TreeMap` complexity, GoF patterns, threads/lifecycle/`wait`-`notify`, JMM, caching, code reviews, string/swap/Stream coding |
| 6 | Java Spring Boot 5 Years Experience Interview | 5 Yrs | 33m | Singleton thread safety, functional interface inheritance, core Java HTTP server, embedded server replacement, MakeMyTrip schema design, Git `rebase`/`fetch`/`pull`, Maven lifecycle |
| 7 | [Java Spring Boot 5.5 Years Experience Interview [Name: Gagan Arya]]( | 5.5 Yrs | 41m | Java 21 `record`, `main()` overloading, REST versioning, `@Component` vs. `@Service`, Car Rental & Delivery Partner schemas, monolith vs. microservices, Saga/CQRS/Circuit Breaker, serverless, move-zeroes |
| 8 | Java Developer Interview Experience (Tricky & Real-Time Ques) | Experienced | 32m | Method hiding, dynamic dispatch, classpath errors, `volatile` atomicity trap, `StringBuilder` vs. `StringBuffer`, SOLID, Actuator runtime log levels, CSRF, `SecurityContextHolder`, `git cherry-pick` |

---

## Core Java & OOP

### Q1. Is Java 100% object-oriented? What are the performance advantages of primitives over wrapper classes?
*(Asked in: `F9uoA41zgGE`, `5_xR56mwFHA`)*

**No.** Java is pragmatically object-oriented rather than pure OOP (like Smalltalk or Ruby) because of its **8 primitive types** (`boolean`, `byte`, `short`, `char`, `int`, `long`, `float`, `double`), which do not inherit from `java.lang.Object`. Additionally, `static` members operate at class scope without an instance.

| Dimension | Primitive (`int`) | Wrapper (`Integer`) |
|:---|:---|:---|
| **Memory footprint (64-bit JVM, CompressedOops)** | 4 bytes inline (stack slot or field) | 16 bytes (12-byte object header + 4-byte `int` + padding) + 4-byte reference = **20 bytes total** |
| **Allocation & GC pressure** | Zero heap allocation; lives in CPU registers, stack frame, or flattened inside object fields | Heap object (unless scalar-replaced by C2 Escape Analysis); adds GC root scanning & pause overhead |
| **CPU cache locality** | `int[]` is contiguous — 16 ints fit inside a single 64-byte L1 cache line | `Integer[]` stores pointers; every element risks an L1/L2 cache miss (pointer chasing) |
| **Nullability** | Never `null` (default `0`) | Can be `null` → hidden `NullPointerException` during auto-unboxing |

> **Gotcha:** `Integer.valueOf()` caches values from `-128` to `127` by default (configurable upper bound via `-XX:AutoBoxCacheMax=<size>`). Comparing wrappers with `==` appears to work for small numbers and silently fails above `127`. Always use `.equals()`.

---

### Q2. What methods are defined in `java.lang.Object`, and what is the `equals()` / `hashCode()` contract?
*(Asked in: `prUYFwc0fmo`, `F9uoA41zgGE`)*

`java.lang.Object` exposes 11 methods (excluding the constructor):
- **Identity & hashing:** `equals(Object)`, `hashCode()`, `toString()`, `getClass()` (`final`), `clone()` (`protected`)
- **Monitor coordination:** `wait()`, `wait(long)`, `wait(long, int)`, `notify()`, `notifyAll()` (all `final`)
- **Legacy cleanup:** `finalize()` (`protected`, deprecated for removal since Java 18 / JEP 421)

**The `equals()` / `hashCode()` Contract:**
1. **Consistency with `equals()`:** If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true`.
2. **Converse is NOT required:** Equal hash codes do *not* require equality (that is simply a hash collision).
3. **Stability:** Repeated calls on an unmutated object must return the same hash code within a single JVM execution.

**What breaks if you override `equals()` without `hashCode()`?**
Logical duplicates land in **different `HashMap` / `HashSet` buckets** because `Object.hashCode()` derives from identity/memory state (cached in the object mark word on first invocation). `set.add(new User("id-1"))` called twice stores *two* entries; `map.get(new User("id-1"))` returns `null` even though an equal key is present.

---

### Q3. Is Java pass-by-value or pass-by-reference?
*(Asked in: `F9uoA41zgGE`)*

Java is **strictly pass-by-value** — always, without exception (JLS §8.4.1).
- For **primitives**, the method receives a copy of the numeric/boolean value.
- For **object references**, the method receives a **copy of the reference (pointer bits)**, not the object itself and not the caller's variable slot.

```java
void mutate(List<String> list) {
    list.add("visible-to-caller");   // Follows copied pointer to shared heap object
    list = new ArrayList<>();        // Reassigns ONLY the local parameter slot
    list.add("invisible-to-caller"); // Caller's variable still points to the original list
}
```

> **Note:** In the transcript, the candidate confused pass-by-value with Jackson JSON parsing. Jackson deserializes JSON by constructing objects on the heap; parameter-passing semantics are purely a JVM stack-frame mechanic.

---

### Q4. Explain `final`, effectively final, `finally`, and `finalize()`. What is the modern status of `finalize()`?
*(Asked in: `Jt30YPCimSM`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `5_xR56mwFHA`, `KNUwisRdNwU`)*

| Term | Kind | Semantics & Runtime Mechanics |
|:---|:---|:---|
| `final` | Keyword | Variable: single-assignment (`JMM` adds a `StoreStore` freeze barrier at end of constructor for `final` fields, guaranteeing safe publication). Method: cannot be overridden (allows static binding). Class: cannot be subclassed. |
| **Effectively final** | Compiler rule (Java 8+) | A local variable not explicitly declared `final` whose value is never reassigned after initialization — required for capture by lambdas and anonymous classes (because Java copies the value into the closure frame, avoiding stack-lifetime aliasing). |
| `finally` | Exception block | Executes regardless of whether `try` completes normally or throws — **except** on `System.exit()`, JVM crash (`SIGKILL`/`OutOfMemoryError` terminating process), infinite loop inside `try`, or daemon thread exit on JVM shutdown. Prefer **`try-with-resources`** so suppressed exceptions are preserved via `addSuppressed()`. |
| `finalize()` | `Object` method | Called at most once by the Finalizer thread before GC reclaims the object. **Deprecated in Java 9, deprecated for removal in Java 18 (JEP 421).** |

**Correction from `Zy7TNTQn86g`:** `finalize()` was *not* retired because of G1 GC. It was deprecated because it creates **arbitrary GC latency**, allows **object resurrection** (saving `this` to a static field), silently swallows exceptions, risks exhausting the single low-priority `Finalizer` thread queue (causing OOM), and imposes allocation overhead on every subclass overriding it. Replace with `AutoCloseable` + `try-with-resources` (or `java.lang.ref.Cleaner` strictly as a last-resort safety net for native memory).

---

### Q5. Why is `String` immutable in Java, and what breaks if it were mutable? How do `StringBuilder` and `StringBuffer` compare?
*(Asked in: `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `5_xR56mwFHA`, `KNUwisRdNwU`)*

**Why `String` is immutable:**
1. **String Constant Pool (SCP) aliasing:** Multiple variables safely share one pooled instance in the heap (moved from PermGen to heap in Java 7).
2. **Cached `hashCode()`:** `String` lazily caches its hash in an `int hash` field (`hashIsZero` boolean added in Java 13+ for empty/zero-hash strings). If mutable, cached hashes would silently diverge from content, breaking every `HashMap` / `HashSet`.
3. **Security & ClassLoading:** Class names, file paths, JDBC URLs, and auth tokens cannot be altered between validation (TOCTOU check) and consumption.
4. **Intrinsic thread safety:** Zero locks or memory barriers needed to share across threads.

> **Security nuance:** Storing *passwords* in `String` is an **anti-pattern** precisely because immutability prevents zeroing out the bytes immediately; sensitive credentials linger in heap dumps until GC runs. Use `char[]` or `byte[]` and wipe with `Arrays.fill(secret, '\0')`.

**`StringBuilder` vs. `StringBuffer`:**
- Both wrap a mutable `byte[]` (Java 9+ Compact Strings: Latin-1 = 1 byte/char, UTF-16 = 2 bytes/char; `char[]` prior to Java 9).
- `StringBuffer` marks mutating methods `synchronized`, acquiring an object monitor on every `append()`. In a **single-threaded** context, even with HotSpot Biased Locking (removed in Java 15) / Thin Locks / Lock Elision, uncontended monitor instructions and prevented optimizations create unnecessary overhead (and in Java 17+, biased locking is gone). Use `StringBuilder` by default; if multiple threads actually share a mutable buffer, coordinate externally or use a `ThreadLocal<StringBuilder>` / separate builders.

---

### Q6. What is immutability, why is it crucial for concurrency, and how do you create a truly immutable class?
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `5_xR56mwFHA`, `KNUwisRdNwU`)*

An immutable object's observable state **cannot change after its constructor finishes**. In concurrent systems, immutable objects eliminate data races, locks, and visibility bugs — and JMM guarantees **safe publication** of `final` fields without external synchronization (JLS §17.5).

**Checklist to build an immutable class (note: candidates repeatedly missed defensive copying and `final` fields!):**
1. Declare the class `final` (or use a `record` in Java 16+, or keep all constructors `private` with static factory methods).
2. Make all fields `private final`.
3. Provide **no setters** or mutator methods (return a new instance on "modification").
4. **Defensive copy on ingress (constructor):** Clone/copy any mutable parameter (`Date`, `List`, `Map`, arrays) — never store the caller's reference directly.
5. **Defensive copy on egress (getters):** Return unmodifiable copies (`List.copyOf()`, `new Date(this.createdAt.getTime())`) — never leak internal mutable references.

```java
public final class ImmutableOrder {
    private final String orderId;
    private final Instant createdAt;       // Instant is already immutable
    private final List<String> itemSkus;

    public ImmutableOrder(String orderId, Instant createdAt, List<String> itemSkus) {
        this.orderId = Objects.requireNonNull(orderId);
        this.createdAt = Objects.requireNonNull(createdAt);
        // Defensive immutable copy (rejects nulls and detaches from caller's list)
        this.itemSkus = List.copyOf(itemSkus);
    }

    public String getOrderId() { return orderId; }
    public Instant getCreatedAt() { return createdAt; }
    public List<String> getItemSkus() { return itemSkus; } // Safe: List.copyOf() is unmodifiable
}
```

> **Note on `nDX9ZWZ3rQg`:** The candidate listed `java.lang.Runtime` as an immutable class — `Runtime` is a **singleton**, *not* an immutable value object. Standard JDK immutable types include `String`, boxed primitives, `BigDecimal`, `BigInteger`, `UUID`, and `java.time.*` (`LocalDate`, `Instant`, `Duration`).

---

### Q7. Explain `static` keyword semantics: `static` blocks, `ExceptionInInitializerError`, method hiding vs. overriding, `main()` overloading, and printing without `main()`.
*(Asked in: `nDX9ZWZ3rQg`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **Class initialization order:** When a class is first initialized (active use), the JVM executes `<clinit>` (merging `static` field initializers and `static {}` blocks in source order) **once per ClassLoader** under an internal initialization lock. Only when an instance is constructed do instance initializers + fields run, followed by the constructor body (after `super(...)`).
- **Exception inside `static {}`:** If an unchecked exception escapes `<clinit>`, the JVM wraps it in **`ExceptionInInitializerError`** and marks the class as *erroneous*. Every subsequent reference throws **`NoClassDefFoundError`** for the lifetime of that ClassLoader.
- **Can you access non-static members from a `static` method?** Not directly — there is no implicit `this` reference in a `static` method frame. You must obtain/pass an explicit object reference.
- **Overriding `static` methods / `main()` (Method Hiding):** `static` methods are resolved **at compile time** via the *reference type* (`invokestatic` bytecode), never dynamically via the runtime object (`invokevirtual`). Declaring the same signature in a subclass **hides** the parent's method rather than overriding it.
  - **`main()` overloading:** Allowed (e.g., `main(int x)`), but the JVM launcher only invokes the entry-point signature (`public static void main(String[] args)` — or simplified launcher signatures in Java 21+ preview / Java 25).
- **Printing without `main()`:** Worked in Java 6 and earlier via a `static {}` block ending with `System.exit(0)`. Since **Java 7**, the launcher explicitly verifies `main()` exists *before* running `<clinit>`. (Java 21+ JEP 445/463/477 *instance* `main()` methods still require a `main()` method.)

---

### Q8. What is dynamic method dispatch, and can polymorphism cause performance issues?
*(Asked in: `F9uoA41zgGE`, `KNUwisRdNwU`)*

**Dynamic method dispatch** is how the JVM resolves overridden instance method calls at runtime using the actual heap object's **class metadata pointer (`klass`)** and virtual method table (**vtable**, or interface table **itable** via `invokeinterface`).

**Can it hurt performance?** Yes, specifically at **megamorphic call sites**:
- **Monomorphic** (1 observed receiver type): HotSpot C2 JIT **speculatively inlines** the target method behind a cheap type guard — effectively *zero* overhead.
- **Bimorphic** (2 receiver types): C2 emits a two-branch inline cache (still fast).
- **Megamorphic** (3+ receiver types): Inlining fails (`TypeProfileWidth` default is 2). Every call executes an indirect jump through the vtable/itable, defeating branch prediction and downstream optimizations (escape analysis, dead-code elimination). For `invokeinterface`, linear itable scanning adds extra cycles.

---

### Q9. Explain Association, Aggregation, Composition, `IS-A` vs. `HAS-A`, Composition over Inheritance, and Cohesion.
*(Asked in: `F9uoA41zgGE`, `prUYFwc0fmo`, `Zy7TNTQn86g`)*

- **Association (`uses-a`):** Independent peer objects communicate without ownership (e.g., `Professor` teaches `Student`).
- **Aggregation (weak `HAS-A`):** Whole references parts that **survive** if the whole is destroyed (e.g., `University` aggregates `Department` / `Professor` records).
- **Composition (strong `HAS-A`):** Whole exclusively **owns** the lifecycle of its parts; destroying the whole destroys its parts (e.g., `Order` owns `OrderLineItem`s).
- **`IS-A` vs. `HAS-A` & Refactoring `Vehicle`:** Putting `fly()` and `sail()` on a base `Vehicle` class violates **Liskov Substitution (LSP)** and **Interface Segregation (ISP)**. Refactor into focused capabilities (`Flyable`, `Sailable`, `Drivable`) and compose concrete behaviors (`Engine`, `PropulsionStrategy`) so a `Car` has an `Engine` instead of inheriting unrelated behavior.
- **Composition over Inheritance:** Inheritance creates fragile base-class coupling, exposes parent internals, and locks behavior at compile time. Composition allows swapping strategies at runtime and simplifies unit testing.
- **Cohesion:** Measures how tightly related the responsibilities inside a single module/class are. **High cohesion + low coupling** maximizes change isolation and readability.

---

### Q10. How do Multiple Inheritance, Hybrid Inheritance, and the Diamond Problem work in Java?
*(Asked in: `F9uoA41zgGE`, `prUYFwc0fmo`, `KNUwisRdNwU`)*

**Hybrid inheritance** combines two or more inheritance shapes (e.g., hierarchical + multiple, or multilevel + multiple). Java forbids **multiple class inheritance** (`class C extends A, B`) to avoid state-layout ambiguity (duplicated parent fields and constructor ordering, i.e., C++'s virtual base classes).

**Java 8+ Default Method Diamond Problem:**
Multiple *interface* inheritance *can* still trigger a behavioral diamond when `A` and `B` both provide `default void run()` and `C implements A, B`. Java resolves it with **3 deterministic JLS rules (§9.4.1.3)**:
1. **Classes always win** over interface defaults (superclass method beats any default).
2. **Most specific sub-interface wins** (`B extends A` ⇒ `B.run()` wins).
3. **Explicit disambiguation required:** Otherwise the compiler rejects `C` until it overrides `run()` and optionally delegates via `A.super.run()`.

---

### Q11. Explain the SOLID principles, KISS/DRY, and how Open/Closed relates to polymorphism.
*(Asked in: `prUYFwc0fmo`, `nDX9ZWZ3rQg`, `KNUwisRdNwU`)*

| Principle | One-Line Meaning | Practical Java / Spring Example |
|:---|:---|:---|
| **S — Single Responsibility** | One cohesive reason to change | Separate `OrderValidator`, `OrderRepository`, and `OrderEventPublisher` |
| **O — Open/Closed** | Open for extension, closed for modification | Add a new `PaymentStrategy` bean instead of adding `else if` branches to `PaymentService` |
| **L — Liskov Substitution** | Subtypes must honor parent contracts & preconditions | Don't have `ReadOnlyList` extend `MutableList` and throw `UnsupportedOperationException` |
| **I — Interface Segregation** | Prefer small role interfaces over fat ones | Split `Printer`/`Scanner`/`Fax` rather than one `AllInOneMachine` |
| **D — Dependency Inversion** | Depend on abstractions, not concretions | Inject `NotificationSender` interface, not `SmtpClient` directly |

- **OCP ↔ Polymorphism:** Runtime polymorphism (interfaces + Spring DI lists `List<PaymentStrategy>` or Strategy pattern) lets you introduce new behavior by adding a new implementing class rather than editing existing tested branches.
- **KISS / DRY (and AHA):** Keep designs simple; avoid duplicating *knowledge/business rules* (not just coincidental syntax — wrong DRY abstractions couple unrelated domains worse than minor duplication).

---

### Q12. Explain the Java Exception hierarchy and exception-handling best practices.
*(Asked in: `prUYFwc0fmo`, `Zy7TNTQn86g`)*

`Throwable` splits into two branches:
- **`Error`:** Serious JVM/environment failures applications generally must *not* catch and swallow (`OutOfMemoryError`, `StackOverflowError`, `NoClassDefFoundError`).
- **`Exception`:**
  - **Checked (`Exception` excluding `RuntimeException`):** Compiler-enforced recovery contracts (`IOException`, `SQLException`).
  - **Unchecked (`RuntimeException`):** Programming bugs or unrecoverable domain/infrastructure failures (`NullPointerException`, `IllegalArgumentException`, `OptimisticLockException`).

**Principal Gotchas:**
- **Never swallow exceptions** (`catch (Exception e) {}`) or log-and-rethrow at every layer (creates duplicate noisy stack traces — throw contextually, log once at the system boundary).
- **Avoid checked exceptions inside Stream lambdas** without adapter helpers or domain-specific unchecked wrappers.
- **Note on `Zy7TNTQn86g`:** The candidate listed `IOException` while naming `RuntimeException` examples — `IOException` is a **checked** exception.

---

### Q13. Explain Java serialization/deserialization, `transient`, marshalling/unmarshalling, and deserialization attacks.
*(Asked in: `F9uoA41zgGE`, `Zy7TNTQn86g`, `Bhl4XGai0QM`)*

- **Serialization vs. Marshalling:** *Serialization* converts an object graph into a raw binary byte stream (`ObjectOutputStream`, `Serializable`). *Marshalling* (e.g., Jackson JSON, JAXB XML, Protobuf) encodes data into a cross-language wire format with schema/field mappings.
- **Always declare `private static final long serialVersionUID = 1L;`** if using Java serialization; otherwise auto-generated hashes change on harmless refactors, triggering `InvalidClassException`.
- **Correction from `Zy7TNTQn86g`:** The candidate said `volatile` prevents a field from being serialized. **Wrong.** **`transient`** excludes a field from Java serialization (restored as `null`/`0`/`false` on deserialization). `volatile` is strictly a JMM concurrency modifier.
- **Deserialization Attacks (RCE):** `ObjectInputStream.readObject()` instantiates **arbitrary classes on the classpath** *before* the caller casts the result, allowing attackers to chain "gadget classes" (e.g., Commons Collections) to execute arbitrary OS commands. **Mitigations:** Never expose native Java serialization to untrusted input; use JSON/Protobuf/Avro instead. If unavoidable, enforce allowlists with **JEP 290 `ObjectInputFilter`** (`-Djdk.serialFilter`).

---

### Q14. What are Java packages, naming conventions, handling duplicate class names, and SonarQube exclusions?
*(Asked in: `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **Purpose:** Namespaces preventing collisions (e.g., `java.util.Date` vs. `java.sql.Date` — import one, fully qualify the other), access-control boundaries (package-private visibility), and module organization (Java 9+ JPMS strictly forbids split packages across modules).
- **Conventions:** All lowercase, reverse domain prefix (`com.acme.orders.service`).
- **SonarQube coverage exclusions:** Grouping pure DTOs, records, generated code, and wiring configuration into dedicated packages (or marking with `@Generated`) lets you keep unit-test coverage thresholds meaningful — focus coverage on business logic and integration contracts rather than boilerplate getters.

---

### Q15. Explain the Singleton pattern (thread-safe variants), Factory/Prototype/Observer, and managing DB connections.
*(Asked in: `nDX9ZWZ3rQg`, `5_xR56mwFHA`)*

**Thread-Safe Singleton Variants:**

| Approach | Lazy? | Thread-Safe? | Serialization / Reflection Safe? | Verdict |
|:---|:---|:---|:---|:---|
| Naive `if (instance == null)` | Yes | **No** (race creates 2 instances) | No | Broken |
| `synchronized getInstance()` | Yes | Yes | No | Lock contention on every read |
| **Double-Checked Locking (DCL) with `volatile`** | Yes | Yes (`volatile` prevents instruction reordering of constructor!) | Needs `readResolve()` + constructor guard | Valid |
| **Bill Pugh Static Holder** | Yes | Yes (JVM `<clinit>` lock) | Needs `readResolve()` + constructor guard | Cleanest classic class |
| **Single-element `enum`** | No (eager on enum load) | Yes | **Yes (guaranteed by JLS/JVM)** | **Best overall** (Effective Java Item 3) |

> **Critical correction on `5_xR56mwFHA`:** Eager initialization does *not* check `if (instance == null)` (that describes lazy initialization!). Eager creates the instance at class-loading time via a `private static final` field.

**Other patterns asked:**
- **Factory Method / Abstract Factory:** Decouples callers from concrete `new` instantiation based on runtime config/type.
- **Prototype:** Clones pre-initialized expensive objects (beware shallow vs. deep copy).
- **Observer:** One-to-many event notification (Spring's `ApplicationEventPublisher`, Reactor, Kafka pub/sub).
- **DB Connections (`nDX9ZWZ3rQg`):** Do **NOT** hold a single singleton JDBC `Connection`! A `Connection` is neither thread-safe nor concurrent. Make the **`DataSource` / Connection Pool (HikariCP)** a singleton bean that leases short-lived connections per operation.

---

### Q16. Can you build an HTTP/TCP server in core Java without Spring or any framework?
*(Asked in: `5_xR56mwFHA`)*

**Yes.** The JDK ships built-in networking and HTTP server APIs:
1. **`java.net.ServerSocket`** — Raw blocking TCP server (1 thread per socket).
2. **`java.nio.channels.ServerSocketChannel` + `Selector`** — Non-blocking multiplexed I/O (the foundation beneath Netty and Tomcat NIO).
3. **`com.sun.net.httpserver.HttpServer`** (and Java 18+ `SimpleFileServer` / `jwebserver`) — Lightweight HTTP/1.1 server directly inside the `jdk.httpserver` module.

```java
HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
server.createContext("/health", exchange -> {
    byte[] body = "{\"status\":\"UP\"}".getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().set("Content-Type", "application/json");
    exchange.sendResponseHeaders(200, body.length);
    try (OutputStream os = exchange.getResponseBody()) {
        os.write(body);
    }
});
server.setExecutor(Executors.newVirtualThreadPerTaskExecutor()); // Java 21
server.start();
```

---

### Q17. What are the key Java 17 & Java 21 features (e.g., `record`, pattern matching)?
*(Asked in: `prUYFwc0fmo`, `Bhl4XGai0QM`)*

- **Java 17 (LTS):** `sealed` classes/interfaces (exhaustive algebraic data types), pattern matching for `instanceof`, text blocks (`"""`), enhanced `switch` expressions (Java 14), **`record`** classes (Java 16 — transparent immutable data carriers with canonical constructor, `equals`/`hashCode`/`toString`, and compact constructors for validation).
- **Java 21 (LTS):** **Virtual Threads (Project Loom, JEP 444)** for high-concurrency blocking I/O, **Pattern Matching for `switch` (JEP 441)**, **Record Patterns (JEP 440)** for deconstruction, and **Sequenced Collections (JEP 431)** (`getFirst()`, `getLast()`, `reversed()`).
- **`record` vs. Lombok `@Value` / `@Data`:** Records eliminate annotation-processor breakage during JDK upgrades, integrate with pattern matching, and have guaranteed immutability — *however*, records **cannot** be JPA `@Entity` classes (Hibernate requires a non-final class, no-arg constructor, and mutable proxies) and do not support setters or inheritance (`extends`).

---

### Q18. Why is calling `System.exit()` inside application or library code dangerous?
*(Asked in: `F9uoA41zgGE`)*

`System.exit(status)` immediately initiates JVM shutdown hooks and halts the entire OS process:
- **Skips `finally` blocks** and active database transaction rollback frames in other threads (leaving partial network/batch side effects).
- **Kills the shared test runner** (Surefire/JUnit) or servlet container (if multiple apps share a runtime).
- **Breaks Kubernetes graceful shutdown** (Spring Boot expects `SIGTERM` so it can drain in-flight HTTP requests and deregister from load balancers). Use exceptions or `SpringApplication.exit(ctx, () -> code)` strictly at the top-level launcher.

---

## Java 8, Streams & Live Coding Problems

### Q19. What is a functional interface, and can it extend another interface?
*(Asked in: `5_xR56mwFHA`, `Bhl4XGai0QM`)*

A **functional interface** has **exactly one abstract method** (Single Abstract Method — SAM) and can serve as the target type of a lambda expression or method reference. It may declare any number of `default`, `static`, and `private` methods, plus redeclarations of `java.lang.Object` public methods (`equals`, `hashCode`, `toString`).

**Inheritance rules:**
- A `@FunctionalInterface` **can extend** another interface *only if* the combined set of abstract methods remains **exactly 1**:
  - Parent has 0 abstract methods (marker interface or defaults only) → Child may declare 1 abstract method.
  - Parent has 1 abstract method → Child may **override/redeclare** that same signature (or add defaults/statics), but **cannot** add a second distinct abstract method — doing so causes a compile error with `@FunctionalInterface`.

---

### Q20. Fact-check: Why did the interviewer claim "`Comparable` is NOT a functional interface"?
*(Asked in: `F9uoA41zgGE`)*

**Interviewer inaccuracy alert!** In `F9uoA41zgGE`, the interviewer claimed `Comparable` is not a functional interface "because `compareTo` can be overridden." **In reality, `Comparable<T>` *IS* a valid functional interface** under JLS §9.8 because it has exactly one abstract method: `int compareTo(T o)`. You can legally write `Comparable<String> c = s -> s.length();`.

The only reason developers confuse this is that `java.lang.Comparable` does **not** carry the optional `@FunctionalInterface` annotation (which is purely a compiler-enforced documentation check — just like `Comparator<T>` *does* carry it).

---

### Q21. What are the real use cases of `default`, `static`, and `private` methods in interfaces?
*(Asked in: `prUYFwc0fmo`, `KNUwisRdNwU`)*

- **`default` methods (Java 8):** Backward-compatible API evolution — adding methods like `Collection.stream()` or `List.sort()` without breaking millions of existing implementations. Also enables small mixin/template behaviors.
- **`static` methods (Java 8):** Co-located factory/helper methods (e.g., `Comparator.comparing()`, `List.of()`) eliminating separate companion utility classes like `Collections`.
- **`private` / `private static` methods (Java 9):** Shares common helper logic between multiple `default` or `static` methods inside the interface without polluting its public API contract.

---

### Q22. Beyond null-checking, what advantages does `Optional<T>` provide — and what are its anti-patterns?
*(Asked in: `prUYFwc0fmo`, `Bhl4XGai0QM`)*

**Advantages:**
- **Explicit API contract:** Communicates "absence is a normal outcome" in the *return type* rather than hidden Javadoc.
- **Composable pipelines:** Chains `map()`, `flatMap()`, `filter()`, `or()`, and `ifPresentOrElse()` without pyramid-of-doom `if (x != null)` blocks.
- **Expressive termination:** `orElseThrow(() -> new OrderNotFoundException(id))`.

**Principal Anti-Patterns:**
1. **Using `orElse(expensiveCall())` instead of `orElseGet(this::expensiveCall)`:** `orElse()` **eagerly evaluates** its argument even when the `Optional` is present!
2. **Using `Optional<T>` as entity fields or method parameters** (not `Serializable`, adds wrapper allocation, invites callers to pass `null` for the `Optional` itself).
3. **Wrapping collections in `Optional<List<T>>`:** Return `List.of()` (empty list) instead.
4. **Calling `.get()` without verifying presence** — trades `NullPointerException` for `NoSuchElementException`.

---

### Q23. When should you avoid refactoring imperative loops into Java Stream APIs?
*(Asked in: `nDX9ZWZ3rQg`)*

Streams excel at declarative transformation/aggregation pipelines, but **avoid forcing Streams** when:
1. **Hot, ultra-low-latency inner loops:** Stream pipelines allocate iterator/spliterator/lambda wrappers and inhibit certain loop optimizations (e.g., SIMD vectorization over primitive arrays).
2. **Checked exceptions or complex early exits (`break`/`continue`/multi-return):** Requires awkward hacks.
3. **Side-effecting mutations across shared state** or complex multi-variable state machines (e.g., dynamic programming) — plain `for` loops are dramatically easier to read, step-debug in IDE, and profile.
4. **Parallel streams inside servlet/web containers:** `.parallelStream()` shares the global `ForkJoinPool.commonPool()` (sized to `availableProcessors - 1`). Blocking I/O inside a parallel stream starves the entire JVM!

---

### Q24. Coding: Find the first non-repeating number in a list using Stream API.
*(Asked in: `Jt30YPCimSM`)*

**Key edge case:** Standard `Collectors.groupingBy()` backs the map with **`HashMap`**, which **destroys insertion order**! You *must* pass `LinkedHashMap::new` as the map supplier — otherwise `.findFirst()` returns an arbitrary element, not the *first* non-repeating one!

```java
public static Optional<Integer> firstNonRepeating(List<Integer> nums) {
    return nums.stream()
        .collect(Collectors.groupingBy(
            Function.identity(),
            LinkedHashMap::new,      // Preserves first-seen order!
            Collectors.counting()))
        .entrySet().stream()
        .filter(e -> e.getValue() == 1L)
        .map(Map.Entry::getKey)
        .findFirst();
}
```

- **Time / Space:** `O(n)` / `O(k)` where `k` is distinct elements.
- **Note on interviewer hint in `Jt30YPCimSM`:** `Collections.frequency(list, x)` inside `.filter(...)` avoids a map, *but* degrades time complexity to **`O(n²)`** — terrible for large inputs. Always use the `LinkedHashMap` frequency pass.

---

### Q25. Coding: Compute the sum of all numbers in a list using Stream API.
*(Asked in: `Jt30YPCimSM`)*

Prefer primitive `IntStream` (`mapToInt`) over `reduce(0, Integer::sum)` to eliminate boxing/unboxing overhead:

```java
long sum = nums.stream()
    .mapToLong(Integer::longValue) // Widens to long to prevent int overflow!
    .sum();
```

---

### Q26. Coding: Find the top 3 most frequently occurring words in a list of strings.
*(Asked in: `prUYFwc0fmo`)*

```java
public static List<String> topKWords(List<String> words, int k) {
    Map<String, Long> freq = words.stream()
        .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));

    // Deterministic tie-breaking: highest frequency first, then lexicographical
    Comparator<Map.Entry<String, Long>> byFreqDesc =
        Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
            .thenComparing(Map.Entry.comparingByKey());

    return freq.entrySet().stream()
        .sorted(byFreqDesc)
        .limit(k)
        .map(Map.Entry::getKey)
        .toList();
}
```

- **Stream sort complexity:** `O(n + u log u)` where `u` = unique words.
- **Scale upgrade (`PriorityQueue` min-heap of size `k`):** When `u` is millions and `k = 3`, maintain a bounded min-heap of size `k` for **`O(n + u log k)`** time and `O(u)` frequency map memory (never sort all `u` entries).

---

### Q27. Coding: Find the employee with the second-highest salary (handling duplicate salaries!).
*(Asked in: `Zy7TNTQn86g`)*

**Classic trap:** Doing `.sorted(comparing(Employee::salary).reversed()).skip(1).findFirst()` returns the *highest* salary again when two employees tie for #1! Group by salary (or distinct salaries) first:

```java
record Employee(String name, BigDecimal salary) {}

public static List<String> secondHighestEarners(List<Employee> employees) {
    return employees.stream()
        .collect(Collectors.groupingBy(
            Employee::salary,
            () -> new TreeMap<>(Comparator.reverseOrder()),
            Collectors.mapping(Employee::name, Collectors.toList())))
        .entrySet().stream()
        .skip(1)
        .findFirst()
        .map(Map.Entry::getValue)
        .orElse(List.of());
}
```

> Uses `BigDecimal` (never `double` for money!) and returns *all* employees tied at the second-highest salary tier.

---

### Q28. Coding: Count salaries > 10,000, filter even numbers, and find the maximum value using Stream API.
*(Asked in: `Zy7TNTQn86g`, `nDX9ZWZ3rQg`)*

```java
// 1. Count salaries strictly greater than 10,000 (avoid floating-point errors with BigDecimal)
long highEarners = salaries.stream()
    .filter(s -> s.compareTo(BigDecimal.valueOf(10_000)) > 0)
    .count();

// 2. Return only even integers (handles negative evens properly: -4 % 2 == 0)
List<Integer> evens = numbers.stream()
    .filter(n -> (n & 1) == 0)
    .toList();

// 3. Find max safely without throwing on empty list
OptionalInt max = numbers.stream()
    .mapToInt(Integer::intValue)
    .max();
```

---

### Q29. Coding: Reverse a string without using `StringBuilder.reverse()`.
*(Asked in: `nDX9ZWZ3rQg`)*

**Watch out for `O(n²)` concatenation!** In `nDX9ZWZ3rQg`, the candidate wrote `result = result + str.charAt(i)` inside a loop, allocating a new `String` object on every iteration (`O(n²)` memory & time!). Also note surrogate pairs for emojis/supplementary Unicode characters.

```java
public static String reverse(String input) {
    if (input == null || input.length() <= 1) {
        return input;
    }
    int[] codePoints = input.codePoints().toArray(); // Safe for Unicode surrogate pairs!
    for (int l = 0, r = codePoints.length - 1; l < r; l++, r--) {
        int tmp = codePoints[l];
        codePoints[l] = codePoints[r];
        codePoints[r] = tmp;
    }
    return new String(codePoints, 0, codePoints.length); // O(n) time, O(n) space
}
```

---

### Q30. Coding: Swap two numbers without a third variable.
*(Asked in: `nDX9ZWZ3rQg`)*

```java
// Option A: Arithmetic (WARNING: overflows if a + b > Integer.MAX_VALUE)
a = a + b;
b = a - b;
a = a - b;

// Option B: XOR (no overflow, works for any int; guard against aliasing if swapping array slots!)
if (i != j) {
    arr[i] ^= arr[j];
    arr[j] ^= arr[i];
    arr[i] ^= arr[j];
}
```

> **Production note:** XOR-swapping the same array index (`arr[i]` with itself) zeroes it out! In real production code, always use a temp variable — JIT compiles it to zero extra instructions using register renaming.

---

### Q31. Coding: Move all zeroes to the right preserving relative order — and can you sort an arbitrary array in a single loop?
*(Asked in: `Bhl4XGai0QM`)*

**Move zeroes right (in-place, stable order, `O(n)` time, `O(1)` space):**
```java
public static void moveZeroesRight(int[] nums) {
    int write = 0;
    for (int read = 0; read < nums.length; read++) {
        if (nums[read] != 0) {
            if (read != write) {
                nums[write] = nums[read];
                nums[read] = 0;
            }
            write++;
        }
    }
}
```
> *Do NOT swap `0` with the end pointer* if relative order of non-zero elements must be preserved!

**Can you sort an arbitrary array in one loop?**
**No** for general comparison-based sorting — the information-theoretic lower bound is **`Ω(n log n)`** comparisons. A single `O(n)` loop only works for **restricted domains**, such as:
- **Counting sort / Bucket sort** when the key range `k` is bounded (`O(n + k)`).
- **Dutch National Flag (3-way partition)** when elements come from at most 3 distinct values (e.g., `0, 1, 2`).

---

## Collections, JVM & Concurrency

### Q32. Explain the internal working of `HashMap` in Java 8+ vs. Java 7 (load factor, collisions, resizing, treeification).
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `Bhl4XGai0QM`)*

1. **Backing structure:** `transient Node<K,V>[] table`, default initial capacity `16` (always a **power of 2**), default load factor `0.75` (resize threshold = `16 × 0.75 = 12`).
2. **Hash perturbation & index:**
   - `h = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)` (spreads upper 16 bits into lower bits so high-order entropy isn't lost under small capacities).
   - Bucket index = `(n - 1) & h` — fast bitwise AND equivalent to `h % n` strictly because `n` is a power of 2.
   - `null` key always maps to bucket `0`.
3. **Collision handling (Java 7 → Java 8+):**
   - **Java 7:** Singly linked list with **head insertion** → concurrent resize could invert pointers into an **infinite loop** (100% CPU hang!).
   - **Java 8+:** Tail insertion (eliminates resize cycles). When a bucket exceeds **`TREEIFY_THRESHOLD = 8`** *AND* `table.length >= MIN_TREEIFY_CAPACITY (64)`, the list converts to a **Red-Black Tree (`TreeNode`)**, cutting worst-case lookup from `O(n)` to **`O(log n)`** (mitigating HashDoS attacks). If capacity `< 64`, `HashMap` resizes instead of treeifying. It converts back to a list at **`UNTREEIFY_THRESHOLD = 6`** (hysteresis prevents thrashing at boundary 7↔8).
4. **Java 8+ atomic/convenience APIs:** `computeIfAbsent()`, `computeIfPresent()`, `merge()`, `getOrDefault()`, `forEach()`.

---

### Q33. Why must custom `HashMap` keys be immutable, and what happens if you mutate a key after insertion?
*(Asked in: `F9uoA41zgGE`, `nDX9ZWZ3rQg`)*

`HashMap` computes the bucket index **once at `put()` time** and stores the entry at that slot. If a key field participating in `hashCode()`/`equals()` mutates afterward:
- `map.get(key)` hashes the *new* state → lands in a different bucket → returns **`null`** (lost key).
- `map.remove(key)` also fails to locate it → **silent memory leak** until the map itself is discarded.
- The mutated object may even collide with an existing key's `equals()`, silently violating map uniqueness.

---

### Q34. What is the difference between `HashMap` and `HashSet`, and how does `HashSet` guarantee uniqueness?
*(Asked in: `nDX9ZWZ3rQg`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

`HashSet<E>` is a thin facade backed by a `private transient HashMap<E, Object> map`. Every element is inserted as a **map key** paired with a single shared dummy sentinel (`private static final Object PRESENT = new Object()`). Because `HashMap` rejects duplicate keys (overwriting the value with the same `PRESENT` reference), `HashSet.add(e)` returns `true` iff `map.put(e, PRESENT) == null`. It allows at most **one `null` element**.

---

### Q35. Compare the time complexities of `HashMap`, `HashSet`, `TreeMap`, and `TreeSet`.
*(Asked in: `nDX9ZWZ3rQg`)*

| Collection | Underlying Structure | Insert | Delete | Lookup | Ordering | `null` Keys |
|:---|:---|:---|:---|:---|:---|:---|
| `HashMap` / `HashSet` | Array + Linked List / Red-Black Tree | `O(1)` avg, `O(log n)` worst* | `O(1)` avg, `O(log n)` worst* | `O(1)` avg, `O(log n)` worst* | Unordered | 1 `null` key |
| `LinkedHashMap` / `LinkedHashSet` | `HashMap` + doubly-linked list | `O(1)` avg | `O(1)` avg | `O(1)` avg | Insertion or access order (LRU) | 1 `null` key |
| `TreeMap` / `TreeSet` | Red-Black Tree | **`O(log n)`** | **`O(log n)`** | **`O(log n)`** | Sorted (`Comparable`/`Comparator`) | **Throws `NullPointerException`** (default natural order) |

*\*`O(log n)` worst case requires Java 8+ treeification (`table.length >= 64`); resizing itself is amortized `O(1)` (`O(n)` on the single resize event). Note: in `nDX9ZWZ3rQg`, the candidate initially guessed `O(log n)` for `HashMap` retrieval — hashing is `O(1)` average.*

---

### Q36. `Comparable` vs. `Comparator` — and which takes precedence during sorting?
*(Asked in: `Jt30YPCimSM`, `Zy7TNTQn86g`)*

- **`Comparable<T>` (`java.lang`):** Defines **one natural ordering** inside the domain class via `compareTo(T other)`.
- **`Comparator<T>` (`java.util`):** External, reusable, composable strategy (`comparing()`, `thenComparing()`, `reversed()`) via `compare(T a, T b)` — allows multiple sort orders without modifying the entity class.
- **Precedence:** When both exist, an explicitly passed **`Comparator` always overrides** `Comparable`. (Also ensure `compare` returns `Integer.compare(a, b)` rather than `a - b` to prevent integer overflow bugs!)

---

### Q37. `Arrays.sort()` vs. `Collections.sort()` — internal algorithms and primitive vs. object sorting performance.
*(Asked in: `F9uoA41zgGE`)*

- **`Collections.sort(list, comparator)`** delegates directly to **`List.sort()`**, which copies elements to an `Object[]`, calls `Arrays.sort()`, and writes back via a `ListIterator`.
- **Internal algorithms:**
  - **Primitives (`int[]`, `long[]`, `double[]`):** **Dual-Pivot Quicksort** (Yaroslavskiy/Bentley/Bloch) — **unstable**, `O(n log n)` avg, `O(n²)` theoretical worst case (mitigated by pivot sampling/counting sort for `byte`/`short`/`char`), in-place (`O(log n)` stack).
  - **Objects (`Object[]`, `List<T>`):** **TimSort** (hybrid merge + insertion sort) — **stable** (preserves equal-element order), `O(n log n)` worst case, **`O(n)` best case** on nearly sorted real-world data, uses up to `O(n)` auxiliary memory.
- **Why primitives sort faster:** Contiguous L1/L2 cache lines (no pointer chasing), no comparator virtual/megamorphic dispatch, no stability overhead, and pure in-place partitioning.

---

### Q38. How do you choose between `ArrayList`, `LinkedList`, `Vector`, `HashSet`, `LinkedHashSet`, `TreeSet`, and `TreeMap`?
*(Asked in: `prUYFwc0fmo`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **`ArrayList`:** Default choice for indexed sequences. Contiguous array gives `O(1)` random access and massive CPU cache locality — even middle insert/remove often *beats* `LinkedList` because `System.arraycopy()` is vectorized in SIMD while `LinkedList` incurs `O(n)` pointer-chasing cache misses + 24-byte `Node` wrapper per element!
- **`LinkedList`:** Almost never chosen in production Java (use **`ArrayDeque`** for queues/stacks/deques).
- **`Vector`:** Legacy Java 1.0 class synchronizing every individual method — suffers coarse lock overhead while compound operations (`if (!v.contains(x)) v.add(x)`) are *still* not atomic. Use `ArrayList` (single-threaded), `Collections.synchronizedList` (rare), or `CopyOnWriteArrayList` (read-heavy).
- **High-frequency financial order book / price sorting (`prUYFwc0fmo`):** **Wait — critical warning!** `TreeMap` / `TreeSet` works for *simple* toy sorted books (`O(log n)` update, `firstEntry()`/`lastEntry()`), **but** in real ultra-low-latency matching engines you avoid `TreeMap` GC churn and pointer chasing by using primitive arrays / ring buffers (LMAX Disruptor), off-heap memory, and `ConcurrentSkipListMap` (if multi-threaded sorted reads/writes are required).

---

### Q39. Fail-fast vs. fail-safe iterators — what causes `ConcurrentModificationException` and how do you design a concurrent shared list?
*(Asked in: `prUYFwc0fmo`, `KNUwisRdNwU`)*

- **Fail-fast** (`ArrayList`, `HashMap`): Maintain a structural mutation counter `modCount`. The iterator snapshots `expectedModCount = modCount` on creation; every `next()`/`remove()` checks `modCount != expectedModCount` and throws `ConcurrentModificationException` (**best-effort** bug detector — not a thread-safety guarantee!). Can happen even on a **single thread** if you call `list.remove(x)` instead of `iterator.remove()` or `list.removeIf(...)`.
- **Fail-safe / Weakly consistent** (`CopyOnWriteArrayList`, `ConcurrentHashMap`): Never throw `ConcurrentModificationException`.
  - `CopyOnWriteArrayList`: Every write acquires a lock and clones the entire backing array — **`O(n)` writes, lock-free snapshot reads**. Ideal for 99.9% reads (listeners/config), disastrous for write-heavy task lists!
  - `ConcurrentHashMap`: **Weakly consistent** iterators reflect the state at or after iterator creation without copying the whole table.

**Designing a concurrent multi-user shared task list:** Do *not* blindly pick `CopyOnWriteArrayList` if writes are frequent. Prefer `ConcurrentHashMap<TaskId, Task>` (keyed lookup, lock-free reads, per-bin writes) or `ConcurrentLinkedQueue` / `BlockingQueue` for producer-consumer task dispatch.

---

### Q40. Explain `ConcurrentHashMap` internals (Java 7 vs. Java 8+), same-key updates, and why `null` is forbidden.
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `nDX9ZWZ3rQg`)*

**Correction from `F9uoA41zgGE` & `nDX9ZWZ3rQg`:** Java 7 used fixed `Segment[]` striping (`ReentrantLock` per segment, default concurrency level 16). **Since Java 8, `Segment`s are gone** (kept only for serialization compatibility).

- **Java 8+ mechanics:**
  - **Reads (`get()`):** Completely **lock-free** using `volatile` reads on `table` and `Node.val`/`Node.next`.
  - **Empty bucket insert:** Lock-free **`CAS` (`compareAndSwapObject` / `VarHandle`)**.
  - **Bucket collision / same-key update:** Synchronizes **only on the first `Node` (head) of that specific bucket** (`synchronized (f)`) — so 2 threads updating the *same* key serialize safely on that bin's monitor, while threads touching other buckets proceed in parallel. Contention is bounded by bin count, not a fixed 16 segments.
  - **Size tracking:** Uses striped `CounterCell[]` (same design as `LongAdder`) to avoid single-variable CAS contention.
  - **Cooperative resizing:** Multiple threads help migrate bins in parallel via `ForwardingNode`.
- **Why `null` keys AND `null` values are prohibited:** In concurrent code, if `map.get(k)` returned `null`, you could not tell whether the key was **absent** or explicitly **mapped to `null`** — and calling `map.containsKey(k)` afterward introduces a check-then-act race condition because another thread can mutate the entry in between. (Note: contrary to `Jt30YPCimSM`, `ConcurrentHashMap` iterators are *weakly consistent*, NOT fail-fast.)

---

### Q41. What happens during `new Object()` allocation? JVM Runtime Data Areas vs. the Java Memory Model (JMM).
*(Asked in: `Jt30YPCimSM`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`)*

**What happens on `new Object()`:**
1. Ensure class metadata is loaded/initialized in **Metaspace**.
2. Allocate memory on the **Heap** — fast-path **TLAB (Thread-Local Allocation Buffer)** pointer bump (`~10 CPU instructions`, zero global lock!) inside Eden. (With C2 **Escape Analysis**, non-escaping objects may be scalar-replaced on stack/registers with zero heap allocation.)
3. Zero-initialize fields, write object header (Mark Word + compressed Klass Pointer), invoke `<init>` constructor.
4. Store the returned reference in the thread's **stack frame** local variable slot (the object itself is **never** "moved to the stack" when its reference is dropped — correcting `Jt30YPCimSM`! Unreferenced objects stay in Eden and are simply ignored during copying GC).

**JVM Runtime Data Areas ≠ Java Memory Model (JMM):**
- **Runtime Data Areas** (physical layout — clarifying `nDX9ZWZ3rQg`): Per-thread (PC Register, JVM Stack, Native Method Stack) + Shared (Heap, Metaspace, Code Cache).
- **Java Memory Model (JMM, JLS §17.4):** An abstract **concurrency specification** defining visibility, ordering, compiler/CPU reordering rules, and the **happens-before** partial order (`volatile` write→read, monitor unlock→lock, `Thread.start()`, `Thread.join()`, `final` field freeze).

---

### Q42. Explain the ClassLoader hierarchy, `Class.forName()`, and `ClassNotFoundException` vs. `NoClassDefFoundError`.
*(Asked in: `Zy7TNTQn86g`, `KNUwisRdNwU`)*

**Parent Delegation Model (Java 9+ names):**
1. **Bootstrap ClassLoader** (native C++): Core JDK modules (`java.base`, etc.).
2. **Platform ClassLoader** (replaced *Extension ClassLoader* in Java 9): Standard platform modules (`java.sql`, `java.xml`).
3. **Application / System ClassLoader:** Loads classes from `-cp` / `--module-path`.
- Requests delegate **upward first** so user code cannot spoof `java.lang.String`.

**`Class.forName("X")` vs. `ClassLoader.loadClass("X")`:**
- `Class.forName(name)` loads, links, **and initializes** (`<clinit>` runs — historically why JDBC drivers self-registered).
- `classLoader.loadClass(name)` loads the class **without** running static initializers until active use.

| Error | Type | Root Cause |
|:---|:---|:---|
| `ClassNotFoundException` | Checked `Exception` | Dynamic lookup (`Class.forName`, `loadClass`) could not locate the `.class` bytecode on the classpath |
| `NoClassDefFoundError` | `LinkageError` (`Error`) | Class *existed at compile time* (or initial load), but is missing at runtime — **or** its prior static initializer `<clinit>` threw `ExceptionInInitializerError` |

---

### Q43. Explain Generational GC, GC algorithms, and modern collectors (up to Java 21 LTS).
*(Asked in: `prUYFwc0fmo`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `5_xR56mwFHA`)*

**Weak Generational Hypothesis:** Most objects die young. The Heap separates **Young Gen** (Eden + Survivor `S0`/`S1`, collected frequently via fast copying GC — cost scales with *live* objects) from **Old/Tenured Gen** (promoted after surviving aging threshold, default max 15).

**Core GC Algorithms:**
- **Copying:** Copies live objects from Eden/S0 → S1 or Old (zero fragmentation, needs free reserve).
- **Mark-Sweep:** Marks reachable graph from GC Roots, sweeps unmarked (causes heap fragmentation).
- **Mark-Compact:** Marks live objects, slides them together to eliminate fragmentation.

**Collector Comparison (correcting `prUYFwc0fmo`, which wrongly claimed only ZGC exists in Java 17!):**

| Collector | Default? | Target Use Case | Pause Profile |
|:---|:---|:---|:---|
| **Serial** | No | Tiny single-core / CLI containers (`<100 MB`) | STW, single-threaded |
| **Parallel** | No (was Java 8) | Batch jobs maximizing raw throughput | Longer STW |
| **CMS** | **Removed in Java 14** | Legacy low-latency apps | Replaced by G1/ZGC |
| **G1 GC** | **Default (Java 9–21+)** | General-purpose microservices (`4 GB–64+ GB`) | Predictable soft target (`-XX:MaxGCPauseMillis=200`) |
| **Generational ZGC** | Opt-in (`-XX:+UseZGC -XX:+ZGenerational`, Java 21) | Ultra-low-latency, massive heaps (`100 GB+`) | **Sub-millisecond** concurrent pauses via colored pointers & load barriers |
| **Shenandoah** | Opt-in (Red Hat / OpenJDK) | Low-pause heaps without generational ZGC | Low-ms concurrent compaction via Brooks/load-reference barriers |

---

### Q44. How do memory leaks occur in Java despite automatic GC, and how do you diagnose them?
*(Asked in: `F9uoA41zgGE`, `prUYFwc0fmo`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`, `5_xR56mwFHA`)*

GC only reclaims **unreachable** objects from GC Roots (active thread stacks, static fields, JNI global refs, active monitors). Leaks occur when obsolete objects remain **logically dead but strongly reachable**:
- Unbounded `static` maps/caches (no TTL or max-size eviction like Caffeine/Redis).
- Unremoved `ThreadLocal` values in pooled Tomcat/worker threads.
- Unclosed streams, JDBC connections, or native buffers (`ByteBuffer.allocateDirect()` → off-heap OOM).
- Mutable `HashMap` keys whose hash changed after insertion.
- Listener/callback registrations never deregistered; non-static inner classes implicitly holding outer `this`.
- ClassLoader leaks on hot-redeploy (Metaspace OOM).

**Diagnostic Runbook:**
1. Enable `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof` in production.
2. Trigger on-demand dump safely with **`jcmd <pid> GC.heap_dump /dumps/live.hprof`** (or `jmap`).
3. Analyze **Dominator Tree** & **Retained Heap** (not just Shallow Heap) in **Eclipse MAT** or **JProfiler** / **VisualVM** / **Java Flight Recorder (JFR)** + **JDK Mission Control (JMC)** to locate the GC Root holding the leak.
4. For container OOMKilled (Exit 137) without Java heap error, inspect **Native Memory Tracking (`-XX:NativeMemoryTracking=summary`)** — Metaspace, thread stacks (`1 MB × threads`), direct buffers, and glibc arenas!

---

### Q45. How does Java ensure cross-thread visibility without `synchronized`? Explain `volatile` visibility vs. atomicity.
*(Asked in: `Jt30YPCimSM`, `nDX9ZWZ3rQg`, `KNUwisRdNwU`)*

**`volatile`** guarantees two things via JMM memory barriers (fences):
1. **Cross-thread visibility:** Every write flushes through store buffers to the coherent cache hierarchy (`StoreLoad` fence on x86 `lock addl` / `mfence`); every read sees the latest write, never a stale register/hoisted value.
2. **Ordering (happens-before):** Prevents instruction reordering across the `volatile` read/write (critical for Double-Checked Locking).

**Does `volatile` make a class thread-safe? NO.**
It provides **zero atomicity** for compound read-modify-write operations like `count++` (three bytecode ops: `getfield` → `iadd` → `putfield`). Two threads both read `5`, compute `6`, and overwrite each other (lost update).
- Use **`AtomicInteger` / `AtomicLong`** (hardware CAS) for single-variable counters.
- Use **`LongAdder`** under high contention (striped cells reduce cache-line bouncing / false sharing).
- Use **`synchronized` / `ReentrantLock`** for multi-variable invariants.

---

### Q46. Explain thread creation, the Java thread lifecycle, and why `start()` cannot be called twice.
*(Asked in: `nDX9ZWZ3rQg`)*

- **Creation options:** Extending `Thread` (wastes single inheritance, mixes task with execution), implementing `Runnable` (void, no checked exceptions), or implementing `Callable<V>` (returns value, can throw checked exceptions; wrapped in `FutureTask` or submitted to `ExecutorService` returning `Future<V>`). In production, **never** spawn raw `new Thread()` per request — use bounded `ThreadPoolExecutor` or Java 21 **Virtual Threads**.
- **6 official `Thread.State` enum values:** `NEW` → `RUNNABLE` (covers both ready-to-run and actively running on CPU) → `BLOCKED` (waiting to enter a `synchronized` monitor) / `WAITING` (`wait()`, `join()`, `LockSupport.park()`) / `TIMED_WAITING` (`sleep(ms)`, `wait(ms)`) → `TERMINATED`.
- **Calling `start()` twice:** Throws **`IllegalThreadStateException`** — a `Thread` transitions irreversibly from `NEW` (`threadStatus == 0`); calling `run()` directly just executes synchronously on the *caller's* thread.

---

### Q47. Solve the Producer-Consumer problem cleanly (`wait()`/`notifyAll()` vs. `BlockingQueue`).
*(Asked in: `nDX9ZWZ3rQg`, `KNUwisRdNwU`)*

**Correction from `KNUwisRdNwU`:** The candidate confused the *Producer-Consumer concurrency problem* with Java 8 functional interfaces (`Supplier`/`Consumer` — Java doesn't even have a `Producer` functional interface!).

**Classic pitfall with `wait()`:** Always guard with a **`while` loop** (never `if`!) to protect against **spurious wakeups** and stolen signals, and prefer **`notifyAll()`** over `notify()` when multiple producers and consumers share one monitor (to avoid waking the wrong thread group and deadlocking).

**Production approach — `ArrayBlockingQueue` (bounded for backpressure!):**
```java
BlockingQueue<String> queue = new ArrayBlockingQueue<>(1_024); // Bounded = backpressure
// Producer: blocks when full (or offer(item, timeout, unit))
queue.put(event);
// Consumer: blocks when empty
String event = queue.take();
```

---

### Q48. Compare concurrency control techniques (`synchronized`, `ReentrantLock`, CAS, `CompletableFuture`) and thread hazards.
*(Asked in: `prUYFwc0fmo`, `nDX9ZWZ3rQg`, `Bhl4XGai0QM`)*

| Mechanism | Strengths | Gotchas / When to Avoid |
|:---|:---|:---|
| `synchronized` | Simple, intrinsic monitor, automatic release | Non-interruptible, no `tryLock(timeout)`, **pins Virtual Threads** (Java 21–23; resolved in Java 24 JEP 491) |
| `ReentrantLock` | `tryLock()`, interruptible, fairness flag, multiple `Condition` queues | Must always `unlock()` inside `finally` |
| Lock-free CAS (`Atomic*`, `VarHandle`) | Zero OS context switch, immune to deadlocks | ABA problem (use `AtomicStampedReference`), spin waste under extreme contention |
| `CompletableFuture` | Non-blocking async DAG composition (`thenCombine`, `allOf`) | **Pass a dedicated bounded `Executor`!** Default runs on `ForkJoinPool.commonPool()` |

**Critical correction from `Bhl4XGai0QM`:** The candidate claimed `@Transactional` synchronizes two JVM threads updating the same data structure/Kafka topic. **False!** `@Transactional` scopes a **database connection transaction** (and only proxies cross-bean calls), *not* an in-memory mutex between threads.

**Key multithreading hazards:** Deadlock (fix: consistent lock ordering / `tryLock` timeout; detect via `jcmd <pid> Thread.print`), Livelock, Starvation, Race Conditions, and False Sharing (`@Contended`).

---

### Q49. How does `ForkJoinPool` work?
*(Asked in: `Jt30YPCimSM`)*

`ForkJoinPool` powers `parallelStream()` and default `CompletableFuture` tasks using **divide-and-conquer + work-stealing**:
- Each worker thread owns a **double-ended queue (deque)**: it pushes/pops its *own* subtasks at the **head (LIFO)** for hot CPU cache locality.
- Idle worker threads **steal** larger subtasks from the **tail (FIFO)** of busy threads' deques, minimizing contention and load imbalance.
- Subclasses: `RecursiveTask<V>` (returns value) and `RecursiveAction` (void).
- **Production hazard:** Blocking I/O (HTTP, JDBC) inside `ForkJoinPool.commonPool()` starves every parallel stream across the JVM. Never use parallel streams for I/O-bound work or inside request-handling threads without a custom isolated pool (or Virtual Threads).

---

### Q50. What is `ThreadLocal`, and how does it cause memory leaks and cross-tenant bugs?
*(Asked in: `Jt30YPCimSM`)*

`ThreadLocal<T>` provides thread-confined variables (used by Spring's `SecurityContextHolder`, `TransactionSynchronizationManager`, MDC logging trace IDs, and legacy non-thread-safe `SimpleDateFormat`).

**Under-the-hood memory leak trap:** Each `Thread` owns a `ThreadLocalMap` whose **keys are `WeakReference<ThreadLocal<?>>`**, but whose **values are strong references**. In Tomcat's pooled worker threads (which live for the entire JVM uptime):
1. If you fail to call **`threadLocal.remove()`** in a `finally` block (or servlet filter), the large value stays pinned until the stale entry happens to be expunged on future accesses — causing **Heap OOM**.
2. Worse, the next HTTP request reusing that worker thread can read **another user's `tenantId` / auth context**! (Java 21+ preview/25 **Scoped Values** replace `ThreadLocal` safely for Virtual Threads.)

---

## Spring Core, Spring Boot & Security

### Q51. Explain the Spring Bean lifecycle and how Spring resolves circular dependencies.
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `Zy7TNTQn86g`, `Bhl4XGai0QM`)*

**Bean lifecycle (core phases):**
1. **Instantiate** (constructor)
2. **Populate properties** (DI injection)
3. **`Aware` callbacks** (`BeanNameAware`, `ApplicationContextAware`)
4. **`BeanPostProcessor.postProcessBeforeInitialization()`** (`@PostConstruct` runs here via `CommonAnnotationBeanPostProcessor`)
5. **Initialization** (`InitializingBean.afterPropertiesSet()`, custom `initMethod`)
6. **`BeanPostProcessor.postProcessAfterInitialization()`** (AOP / `@Transactional` / `@Async` **proxies wrap the bean here**)
7. **In use → Destruction** (`@PreDestroy`, `DisposableBean.destroy()`, custom `destroyMethod` — *not* invoked for `prototype` beans!)

**Circular Dependencies (`A ↔ B`):**
- **Constructor injection fails** immediately with `BeanCurrentlyInCreationException` because neither `A` nor `B` can finish instantiation to hand a reference to the other.
- **Setter/field injection** *used to* work silently using Spring's **3-level singleton cache** (`singletonObjects`, `earlySingletonObjects`, `singletonFactories` — exposing an early raw reference/proxy before initialization completes).
- **Since Spring Boot 2.6+, circular references are disabled by default** (`spring.main.allow-circular-references=false`).
- **Preferred fix order:** (1) Extract shared collaborator `C` to break the cycle (best architecture!), (2) use `ApplicationEvent` decoupling, (3) apply `@Lazy` on one injection point as a temporary tactical bridge.

---

### Q52. How does `@SpringBootApplication` / auto-configuration work, and how do you customize or exclude it?
*(Asked in: `F9uoA41zgGE`, `Zy7TNTQn86g`, `5_xR56mwFHA`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

`@SpringBootApplication` is a meta-annotation combining:
1. `@SpringBootConfiguration` (specializes `@Configuration`, enables CGLIB proxying of `@Bean` methods)
2. `@ComponentScan` (scans sub-packages from the annotated class downward)
3. `@EnableAutoConfiguration` (imports `AutoConfigurationImportSelector`, reading `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` in Boot 2.7+/3.x — replaced `spring.factories`)

Each auto-config class is gated by **`@Conditional*`** checks (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`). User-defined `@Bean` definitions automatically **back off** the default auto-config bean.

**Ways to disable/exclude a specific auto-configuration:**
1. `@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})`
2. `excludeName = {"..."}` when the class isn't directly on compile classpath
3. `application.yml`: `spring.autoconfigure.exclude: org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration`

**What if you use `@EnableAutoConfiguration` without `@Configuration`?** Your own `@Bean` methods inside that class won't be processed in "full" CGLIB configuration mode (inter-bean method calls create new instances instead of returning the singleton from the container). Accidentally excluding a critical auto-config class (e.g., `ServletWebServerFactoryAutoConfiguration`) fails fast at startup with `NoSuchBeanDefinitionException` or missing embedded server.

---

### Q53. `@Component` vs. `@Service` vs. `@Repository` — and is `@Autowired` dependent on `@EnableAutoConfiguration`?
*(Asked in: `Bhl4XGai0QM`, `KNUwisRdNwU`)*

| Annotation | Semantic Role | Extra Runtime Behavior |
|:---|:---|:---|
| `@Component` | Generic Spring-managed bean | Base stereotype scanned by `@ComponentScan` |
| `@Service` | Business/domain service layer | Identical runtime behavior to `@Component`; ideal anchor for AOP pointcuts |
| `@Repository` | Data access / persistence layer | **Enables `PersistenceExceptionTranslationPostProcessor`**, translating vendor JDBC/JPA exceptions into Spring's unified `DataAccessException` hierarchy! |

While technically interchangeable for bean registration, swapping `@Repository` and `@Service` breaks exception translation on DAOs and misleads maintainers and AOP pointcuts.

**Fact-check (`Bhl4XGai0QM`):** The interviewer claimed "`@Autowired` won't work if auto-configuration is disabled." **False!** `@Autowired` is a **core Spring Framework** feature registered by `AnnotationConfigUtils` (`AutowiredAnnotationBeanPostProcessor`), completely independent of Spring Boot's `@EnableAutoConfiguration`.

---

### Q54. What happens with duplicate bean names across `@Configuration` files, and what causes `NoSuchBeanDefinitionException`?
*(Asked in: `Jt30YPCimSM`, `Bhl4XGai0QM`)*

- **Duplicate bean names:** Since Spring Boot 2.1+, **`spring.main.allow-bean-definition-overriding` defaults to `false`**, throwing **`BeanDefinitionOverrideException`** at startup (fail-fast). If overriding is explicitly enabled, the last registered definition silently wins.
- **Multiple beans of the same *type*:** Throws **`NoUniqueBeanDefinitionException`**. Resolve via **`@Qualifier("name")`**, **`@Primary`** (default candidate), **`@Profile`**, or injecting `List<Strategy>` / `Map<String, Strategy>`.
- **`NoSuchBeanDefinitionException`:** Context cannot find a matching bean — usually caused by wrong `@ComponentScan` base package, missing stereotype annotation, unmet `@Conditional*` / inactive `@Profile`, or unproxied class mismatch.

---

### Q55. Why would `@ConfigurationProperties` bind `null` values? Which wins: `application.properties` or `application.yml`?
*(Asked in: `Jt30YPCimSM`, `prUYFwc0fmo`)*

**Common causes of `null` in `@ConfigurationProperties(prefix = "app.mail")`:**
1. Class not registered as a bean (missing `@EnableConfigurationProperties(MailProps.class)`, `@ConfigurationPropertiesScan`, or `@Component`).
2. Missing **setters** (mutable POJO binding) or missing `@ConstructorBinding` / canonical constructor mismatch (immutable Java `record` / class).
3. YAML indentation error or prefix/property name typo (relaxed binding handles `kebab-case` → `camelCase`).
4. Spring profile not active, or file placed outside config search path.

**Fact-check (`prUYFwc0fmo`):** Both candidate and interviewer agreed `application.yml` wins over `application.properties`. **Incorrect!** Per Spring Boot's official `ConfigDataEnvironmentPostProcessor` order, **`application.properties` has HIGHER precedence than `application.yml` (and `.yaml`)** in the same directory! (And env vars / CLI args override both.)

---

### Q56. How does Spring `thread` scope work, and can it be used with `@Async`?
*(Asked in: `Jt30YPCimSM`, `Bhl4XGai0QM`)*

`SimpleThreadScope` binds one bean instance per thread via `NamedThreadLocal` — it is **not registered by default** (must register via `CustomScopeConfigurer`), and **does not invoke destruction callbacks** automatically.

**Pitfall with `@Async`:** `@Async` dispatches execution onto a **different worker thread** from a `TaskExecutor`. A `thread`-scoped bean created on the caller's HTTP thread is *not* propagated to the async worker (the worker gets a brand-new uninitialized instance). Also note: `@Async` on a private method or called via `this.foo()` bypasses the Spring AOP proxy and runs **synchronously**!

---

### Q57. What changed during the Spring Boot 2.x → 3.x migration?
*(Asked in: `F9uoA41zgGE`, `5_xR56mwFHA`)*

1. **Java 17 baseline** (minimum; supports Java 21 LTS).
2. **Jakarta EE 9/10 namespace switch:** Every `javax.servlet.*`, `javax.persistence.*`, `javax.validation.*`, `javax.annotation.*` import became **`jakarta.*`** (requiring third-party library upgrades, e.g., Hibernate 6, Spring Framework 6).
3. **Spring Security 6:** `WebSecurityConfigurerAdapter` was **removed** — replaced by `@Bean SecurityFilterChain` using lambda DSL and `requestMatchers()` (instead of `antMatchers()`).
4. **Native observability:** Micrometer Tracing replaced Spring Cloud Sleuth.
5. **Trailing slash matching disabled by default** (`/users/` ≠ `/users`).

---

### Q58. `@Controller` vs. `@RestController`, and `ResponseEntity<T>` vs. returning a plain POJO.
*(Asked in: `F9uoA41zgGE`, `prUYFwc0fmo`, `5_xR56mwFHA`, `Bhl4XGai0QM`)*

- **`@RestController` = `@Controller` + `@ResponseBody`.** Standard `@Controller` returns a logical view name resolved by a `ViewResolver` (Thymeleaf/JSP). You *can* mix both in one class by putting `@ResponseBody` on individual JSON-returning methods.
- **`ResponseEntity<T>` vs. POJO:** Returning a POJO hardcodes `200 OK` (unless annotated with `@ResponseStatus`). `ResponseEntity<T>` gives programmatic control over **status codes** (`201 Created`, `202 Accepted`, `204 No Content`), **headers** (`Location`, `ETag`, `Cache-Control`), and conditional bodies. Prefer `ResponseEntity<T>` for mutating/dynamic endpoints and clean typed DTOs + `@RestControllerAdvice` for uniform error mapping.

---

### Q59. How do you replace embedded Tomcat with Jetty or Undertow?
*(Asked in: `5_xR56mwFHA`, `Bhl4XGai0QM`)*

*(Note: JBoss/WildFly is a standalone Jakarta EE server, not an embedded Spring Boot starter alternative alongside Jetty/Undertow.)*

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
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-undertow</artifactId>
</dependency>
```
*(Swap `spring-boot-starter-undertow` for `spring-boot-starter-jetty` if you prefer Jetty.)*

---

### Q60. What is `spring-boot-devtools`, and why must it never be enabled in production?
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`)*

DevTools improves local development via automatic restarts (using a split base/restart `ClassLoader` for fast reloads), LiveReload browser triggers, and disabled template caches.
**Never run in production** because it adds file-watching/classloader memory overhead, can trigger unintended restarts, and exposes relaxed cache/debug settings. Spring Boot automatically disables it when running as a repackaged executable JAR (`java -jar`), and you should always declare it with `<optional>true</optional>` / `<scope>runtime</scope>`.

---

### Q61. Compare Logback vs. Log4j2 with SLF4J — and how do you change log levels at runtime without restart?
*(Asked in: `Zy7TNTQn86g`, `KNUwisRdNwU`)*

- **SLF4J** is the logging *facade* (decoupling app code from implementation). **Logback** is Spring Boot's **default** implementation.
- **Log4j2** offers **Async Loggers backed by the LMAX Disruptor** ring buffer — dramatically higher throughput and lower tail latency under heavy concurrent logging than Logback's `AsyncAppender`.
- **Runtime log-level change (no restart):** Expose Spring Boot Actuator's `loggers` endpoint (`management.endpoints.web.exposure.include=loggers` — **authenticated/internal network only!**) and send:

```http
POST /actuator/loggers/com.acme.payments
Content-Type: application/json

{"configuredLevel": "DEBUG"}
```

Remember to revert to `INFO` afterward to avoid disk saturation and log-ingestion bill spikes.

---

### Q62. How does Spring Caching work with Redis vs. default in-memory cache?
*(Asked in: `Zy7TNTQn86g`, `Bhl4XGai0QM`)*

- Without a cache provider on the classpath, Spring Boot falls back to **`ConcurrentMapCacheManager`** (unbounded JVM heap `ConcurrentHashMap` — **no TTL, no eviction, node-local** → causes OOM and stale reads across pods!).
- With **Redis** (`spring-boot-starter-data-redis` + `@EnableCaching`), `@Cacheable` intercepts **via AOP proxy** (watch out for `this.` self-invocation!), checks Redis first, executes on miss, and stores with configured TTL (`RedisCacheConfiguration.defaultCacheConfig().entryTtl(...)`).
- `@CachePut` always executes and refreshes the cache; `@CacheEvict` invalidates entries.
- **Production gotchas:** Always set TTL, configure `sync = true` on `@Cacheable` (per-node stampede guard) or distributed single-flight locking, and use JSON serialization with explicit type/schema versioning (never default JDK serialization in Redis!).

---

### Q63. Spring Security: Authentication vs. Authorization, `SecurityContextHolder`, JWT/OAuth2, and CSRF.
*(Asked in: `F9uoA41zgGE`, `Zy7TNTQn86g`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **Authentication (401):** *Who are you?* (validating identity/credentials/JWT signature against IDP JWKS).
- **Authorization (403):** *What can you do?* (RBAC/ABAC scopes, `@PreAuthorize`).
- **`SecurityContextHolder`:** Holds the current request's `SecurityContext` (`Authentication` principal + authorities), backed by **`MODE_THREADLOCAL`** by default (cleared by Spring's filter at request end; use `DelegatingSecurityContextExecutor` when spawning child threads).
- **JWT validation checklist:** Verify cryptographic signature (asymmetric RS256/ES256 via JWKS, never trust `alg: none`), `iss`, `aud`, `exp`, short TTL (5–15 min) + refresh token rotation.
- **Is it safe to disable CSRF for stateless REST APIs?** **Only** if authentication is transmitted strictly via the **`Authorization: Bearer <jwt>`** header (which browsers do not auto-attach cross-origin). **If you store JWTs in cookies**, CSRF protection **MUST remain enabled** (or paired with `SameSite=Strict/Lax` + anti-CSRF tokens).

---

### Q64. Testing in Spring Boot: `@Mock` vs. `@MockBean` (Boot 3.4+ `@MockitoBean`), JUnit 4 vs. 5, and testing `@Async` methods.
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `Zy7TNTQn86g`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **`@Mock` (Mockito):** Pure unit test — creates a standalone mock without starting Spring's `ApplicationContext` (fast: milliseconds). Combine with `@ExtendWith(MockitoExtension.class)` + `@InjectMocks`.
- **`@MockBean` (Spring Boot < 3.4) / `@MockitoBean` (Boot 3.4+):** Registers/replaces a bean *inside* the Spring `ApplicationContext` for slice/integration tests (`@WebMvcTest`, `@SpringBootTest`). **Gotcha:** Every unique mock combination dirties and disables Spring's **context cache**, multiplying CI suite runtime!
- **Testing `@Async` methods:** If returning `CompletableFuture<T>`, call `.get(5, TimeUnit.SECONDS)` (bounded timeout). For `void @Async` side effects, use **Awaitility** (`await().atMost(5, SECONDS).untilAsserted(...)`) — never `Thread.sleep()`.
- **Testing pyramid:** Fast unit tests (domain logic) → Testcontainers integration tests (real PostgreSQL/Kafka) → targeted contract/E2E tests.

---

### Q65. How do you implement global exception handling in Spring Boot?
*(Asked in: `prUYFwc0fmo`)*

Use **`@RestControllerAdvice`** + `@ExceptionHandler` returning standardized **RFC 7807 `ProblemDetail`** (built into Spring Boot 3.x / Spring Framework 6):

```java
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail handleNotFound(OrderNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Order Not Found");
        pd.setProperty("errorCode", "ORD_404");
        return pd;
    }
}
```
Never leak raw SQL strings, stack traces, or internal class names to API consumers.

---

### Q66. How do you configure multiple DataSources in a single Spring Boot application?
*(Asked in: `prUYFwc0fmo`, `Bhl4XGai0QM`)*

1. Define distinct property prefixes (`spring.datasource.pg.*` and `spring.datasource.snowflake.*`).
2. Create two `@Configuration` classes, marking **one** `DataSource`, `EntityManagerFactory`, and `PlatformTransactionManager` as `@Primary` (otherwise Boot auto-config collides or backs off completely).
3. Segregate Spring Data JPA repositories into separate packages using `@EnableJpaRepositories(basePackages = "...", entityManagerFactoryRef = "...", transactionManagerRef = "...")`.
4. **Distributed consistency caveat:** Two independent `PlatformTransactionManager`s do **not** give atomic ACID commits across both databases — use Saga / Outbox if writes span both.

---

## Spring Data JPA, Hibernate & SQL / Database

### Q67. `JdbcTemplate` vs. `JpaRepository` — when do you choose each?
*(Asked in: `F9uoA41zgGE`)*

*(Correcting `F9uoA41zgGE`: Both `JdbcTemplate` and JPA participate fully in Spring's `@Transactional` management!)*

| Dimension | `JdbcTemplate` / `JdbcClient` (Boot 3.2+) | `JpaRepository` (Hibernate) |
|:---|:---|:---|
| **Control over SQL** | Full manual control (CTEs, window functions, `SKIP LOCKED`, bulk `UPSERT`) | Abstracted via JPQL/HQL (can fall back to native SQL) |
| **Performance / Overhead** | Zero dirty-checking, zero persistence context, minimal memory | L1 cache, entity state tracking, proxy overhead |
| **Best fit** | Read-heavy reporting, high-throughput batch writes, complex SQL | OLTP domain aggregates, rapid CRUD, object graphs |

---

### Q68. What is the Hibernate N+1 query problem and how do you fix it?
*(Asked in: `F9uoA41zgGE`)*

**Symptom:** Fetching `N` parent rows triggers **1 query** for parents + **`N` separate lazy-load queries** for children when serialized or accessed (turning 1ms into 500ms+ network RTT).

**Fixes (in order of preference):**
1. **`JOIN FETCH` in JPQL** (beware: combining `JOIN FETCH` on a collection with `Pageable` forces Hibernate to fetch **all rows into memory** — `HHH90003004` warning! Run a 2-step ID-fetch instead).
2. **`@EntityGraph(attributePaths = "items")`** for declarative fetch plans per repository method.
3. **`@BatchSize(size = 50)`** / `hibernate.default_batch_fetch_size` (turns N queries into `⌈N/50⌉` `WHERE parent_id IN (?, ?, ...)` queries — works seamlessly with pagination!).
4. **DTO Projections** for read-only endpoints.
5. **Disable OSIV:** `spring.jpa.open-in-view=false` so lazy-loading traps fail fast inside the service layer rather than holding DB connections during JSON serialization.

---

### Q69. How do you ensure performance on large paginated queries in Spring Data JPA?
*(Asked in: `Jt30YPCimSM`)*

Offset pagination (`LIMIT 20 OFFSET 1000000`) forces the database to **scan and discard 1,000,020 rows** before returning 20, plus Spring Data's `Page<T>` runs an extra slow **`SELECT COUNT(*)`** query!
1. **Use Keyset / Cursor Pagination** (`WHERE (created_at, id) < (:lastTime, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20`) backed by a composite index → **`O(log n)`** seek even at page 50,000!
2. Return **`Slice<T>`** instead of `Page<T>` (fetches `limit + 1` rows to compute `hasNext` — skips `COUNT(*)` completely).
3. Use covering indexes and fetch DTO projections (no managed entity dirty-checking overhead).

---

### Q70. Give a practical `@ManyToOne` example, and explain `@OneToMany(cascade = CascadeType.ALL)`.
*(Asked in: `Jt30YPCimSM`)*

- **Practical `@ManyToOne`:** Many `Transaction` rows belong to one `Account` (`@ManyToOne(fetch = FetchType.LAZY)` — **critical gotcha:** JPA defaults `@ManyToOne` to **`FetchType.EAGER`**, silently triggering extra joins/queries everywhere!). Always define the foreign key on the "many" owning side with an explicit index.
- **`@OneToMany(cascade = CascadeType.ALL)` on delete:** Deleting the parent cascades `DELETE` to **every child row** (along with `PERSIST`, `MERGE`, `REFRESH`, `DETACH`). Dangerous if children are shared references or audit-ledger records (e.g., never cascade-delete financial transactions when closing a user profile — use soft-delete or `RESTRICT`). Note Hibernate may issue `N` individual `DELETE` statements unless DB-level `ON DELETE CASCADE` or bulk JPQL delete is used.

---

### Q71. How do you enforce multi-column uniqueness and implement composite primary keys in JPA?
*(Asked in: `Jt30YPCimSM`, `prUYFwc0fmo`)*

- **Multi-column unique constraint:** Declare `@Table(uniqueConstraints = @UniqueConstraint(name = "uk_tenant_email", columnNames = {"tenant_id", "email"}))` on the entity (always enforce at the **database level**, never solely via application `existsBy...()` check, which suffers race conditions!).
- **Composite primary key options:**
  - **`@Embeddable` + `@EmbeddedId` (preferred):** Encapsulates key fields into an OO value object implementing `Serializable`, `equals()`, and `hashCode()`.
  - **`@IdClass`:** Duplicates key field names on both the entity and key class; slightly nicer JPQL syntax (`e.tenantId` vs. `e.id.tenantId`).

---

### Q72. What parameters should you tune in HikariCP connection pooling, and how do you size it?
*(Asked in: `F9uoA41zgGE`)*

**More connections ≠ higher throughput!** Too many active connections cause CPU context-switching, lock contention, and disk/WAL thrashing on the database.

- **PostgreSQL / HikariCP Sizing Formula:**
  $$\text{Connections} = (\text{CPU Cores} \times 2) + \text{Effective Spindle Count}$$
  (For most modern SSD cloud DBs, **10–20 active connections per cluster** — divided across microservice pods, or fronted by **PgBouncer**!)
- **Critical HikariCP settings:**
  - `maximum-pool-size` (default `10`)
  - `minimum-idle` (match max for fixed-size pool; avoid resizing churn)
  - `connection-timeout` (default `30000ms` — fail fast in web apps, e.g., `2000–5000ms`)
  - `max-lifetime` (set 30s *shorter* than DB/NAT/firewall idle timeout, e.g., `25–29 min`)
  - `leak-detection-threshold` (e.g., `2000–5000ms` in staging to catch long transactions holding connections)

---

### Q73. Schema Design: Flight Reservation System (MakeMyTrip clone).
*(Asked in: `5_xR56mwFHA`)*

**Core normalized tables:**
- `users(id, email, kyc_status, created_at)`
- `flights(id, flight_number, airline_id, origin_airport, dest_airport, departure_at, arrival_at)`
- `flight_seats(id, flight_id, seat_no, cabin_class, status, version)` — unique `(flight_id, seat_no)`; status: `AVAILABLE` / `HELD` / `BOOKED`
- `bookings(id, user_id, pnr, status, total_amount_cents, currency, idempotency_key, expires_at)` — status: `PENDING_PAYMENT` / `CONFIRMED` / `CANCELLED` / `EXPIRED`
- `booking_passengers(id, booking_id, seat_id, passenger_name, doc_hash)`
- `payments(id, booking_id, gateway_ref, amount_cents, status, created_at)`
- `hotels`, `hotel_rooms`, `room_inventory(room_type_id, stay_date, available_count, version)`

**Concurrency invariant (no double-booking!):** Use a short-lived seat hold (`expires_at = NOW() + 10 min`) via atomic conditional update (`UPDATE flight_seats SET status='HELD', version=version+1 WHERE id=? AND status='AVAILABLE' AND version=?`) or `SELECT ... FOR UPDATE SKIP LOCKED`, plus a background **timeout reaper** releasing expired holds. Store prices in **integer minor units (cents)**, never floats.

---

### Q74. Schema Design: Car Rental Service.
*(Asked in: `Bhl4XGai0QM`)*

- `users(id, full_name, license_no_encrypted, kyc_status)`
- `locations(id, city, address, lat, lng)`
- `cars(id, owner_id, location_id, vin, category, daily_rate_cents, status)`
- `rental_agreements(id, user_id, car_id, pickup_at, return_due_at, returned_at, status, deposit_cents, total_cents)`
- `rental_payments(id, agreement_id, type, amount_cents, status)` (`DEPOSIT_HOLD`, `RENTAL_CHARGE`, `LATE_FEE`, `REFUND`)

**Double-booking prevention (PostgreSQL):** Add a **GiST Exclusion Constraint** using `tstzrange(pickup_at, return_due_at)` so two overlapping active rentals for the same `car_id` are *physically impossible* at the database engine level (`EXCLUDE USING gist (car_id WITH =, tstzrange(pickup_at, return_due_at) WITH &&) WHERE (status IN ('RESERVED','ACTIVE'))`).

---

### Q75. Schema & DTO Design: Hyperlocal Delivery Partner (Zomato / Swiggy / Zepto).
*(Asked in: `Bhl4XGai0QM`)*

- **DB separation:**
  - `delivery_partners(id, name, phone, kyc_status, vehicle_type, vehicle_ownership, is_active, avg_rating, rating_count)` — store PII/KYC encrypted in a segregated table (`partner_kyc_docs`), **never** inside list-API DTOs!
  - `partner_reviews(id, order_id, partner_id, rating_1_to_5, comment, created_at)` — never store comments as an array column inside the partner row! Maintain `avg_rating` / `rating_count` asynchronously or via transaction.
  - **Hot ephemeral location:** Keep live GPS coordinates in **Redis Geo (`GEOADD` / `GEOSEARCH`)** or H3-indexed spatial store with a 30s TTL — updating PostgreSQL every 3 seconds per rider will melt WAL & B+Tree indexes!
- **DTO split:** `PartnerRegistrationRequest` (validation + KYC refs) vs. `PartnerPublicSummaryDto` (`id`, `firstName`, `avgRating`, `vehicleType` — zero PII leak).

---

## Microservices, Kafka & Production Scenarios

### Q76. REST API design: REST vs. SOAP, HATEOAS, versioning, JSON/XML negotiation, `PATCH`, and safe vs. idempotent methods.
*(Asked in: `F9uoA41zgGE`, `Bhl4XGai0QM`)*

- **REST vs. SOAP:** REST uses HTTP semantics, lightweight JSON, stateless caching; SOAP is XML-only with strict WSDL/XSD contracts, built-in WS-Security/WS-AtomicTransaction (still common in legacy banking/B2B).
- **HATEOAS:** Level 3 of Richardson Maturity Model — responses include hypermedia `_links` driving allowed state transitions (Spring HATEOAS). High payload/client complexity; rarely enforced strictly in public microservices.
- **API Versioning strategies:** URI path (`/v1/orders` — simplest/cacheable), Header (`X-API-Version: 2`), Media Type (`Accept: application/vnd.acme.v2+json` — cleanest REST purity), Query param (`?version=2`). Always follow additive evolution first (add optional fields) before cutting a breaking major version.
- **JSON + XML content negotiation:** Configure Jackson XML (`jackson-dataformat-xml`), declare `produces = {MediaType.APPLICATION_JSON_VALUE, MediaType.APPLICATION_XML_VALUE}` — Spring picks the `HttpMessageConverter` matching the client's `Accept` header (406 if unsupported).
- **`PATCH`:** Partial update (RFC 7396 Merge Patch or RFC 6902 JSON Patch) — note `PATCH` is *not* guaranteed idempotent by spec (e.g., `increment count`).

| HTTP Method | Safe (read-only)? | Idempotent (`f(f(x)) = f(x)`)? |
|:---|:---|:---|
| `GET`, `HEAD`, `OPTIONS` | **Yes** | **Yes** |
| `PUT`, `DELETE` | No | **Yes** (same end state on repeated calls) |
| `POST`, `PATCH` | No | **No** (unless guarded by idempotency key) |

---

### Q77. How do you implement idempotency in a `POST` payment API?
*(Asked in: `Jt30YPCimSM`)*

**Correction from `Jt30YPCimSM`:** Switching to `PATCH` does *not* make a payment charge idempotent! Clients require an **Idempotency Key** (client-generated UUID v4/v7 sent via `Idempotency-Key` header).

**Two-tier production design (no double-charge on retries or crashes):**
1. **Hash request fingerprint:** Compute SHA-256 of canonical request body + HTTP path. Reject with `422 Unprocessable Entity` if the same key arrives with a *different* payload.
2. **Atomic claim in PostgreSQL (durable truth):** Insert `(merchant_id, idempotency_key, request_hash, status='IN_PROGRESS')` backed by a **`UNIQUE` constraint** (optionally fronted by short-lived Redis `SETNX` for fast hot-path deduplication).
   - If unique conflict occurs and status is `COMPLETED` → return the **exact stored HTTP status & response body**.
   - If `IN_PROGRESS` → return `409 Conflict` (or `Retry-After`) to prevent concurrent duplicate execution.
3. **Execute payment + update ledger row to `COMPLETED`** with cached response payload and retention TTL (24–72h). Never rely solely on Redis for idempotency — eviction/failover risks charging the customer twice!

---

### Q78. Monolith vs. Microservices (Amazon Prime Video lesson) & Strangler Fig migration.
*(Asked in: `prUYFwc0fmo`, `nDX9ZWZ3rQg`, `Bhl4XGai0QM`)*

- **Trade-offs:** Start with a **Modular Monolith** until team size, independent deploy cadence, or asymmetric scaling demands service extraction. Microservices trade in-process method calls (~ns) for network serialization, partial failures, distributed tracing, and eventual consistency.
- **Amazon Prime Video case study (2023):** Their serverless audio/video monitoring pipeline hit severe S3/Step Functions serialization cost bottlenecks bouncing frames between distributed lambdas; consolidating components into a single ECS process cut infrastructure costs by **~90%**. *Lesson: decompose along true domain/team/data boundaries — avoid accidental nano-services.*
- **Strangler Fig Pattern (safe monolith migration):**
  1. Place an **API Gateway / reverse proxy** in front of the monolith.
  2. Carve out one bounded context (e.g., `notifications` or `pricing`) via seam analysis.
  3. **Dual-write / shadow traffic** to verify output parity against the monolith.
  4. Gradually shift traffic (`1% → 10% → 100%`) using feature flags/canary routing, keeping instant rollback ready.
  5. Repeat until the legacy monolith code path can be safely retired.

---

### Q79. Calling 3 microservices in parallel when 1 fails — what retry & resilience strategy applies?
*(Asked in: `Jt30YPCimSM`, `Bhl4XGai0QM`)*

*(Terminology fix from `Bhl4XGai0QM`: Circuit Breaker states are **Closed** (normal flow), **Open** (failing fast, blocking calls), and **Half-Open** (probing recovery) — not "half-closed"!)*

1. **Bounded Timeouts first:** Every downstream HTTP call needs explicit connect + read timeouts (otherwise a hanging call drains Tomcat threads per **Little's Law**: `L = λ × W`).
2. **Bulkhead isolation:** Separate thread pools / semaphores per downstream service so one degraded dependency cannot starve the other two.
3. **Selective Retries with Exponential Backoff + Full Jitter:** Retry **only idempotent** calls on transient `502`/`503`/`504`/network errors — never blindly retry `POST` without an idempotency key or `4xx` client bugs! Formula: `sleep = random(0, min(cap, base × 2^attempt))`.
4. **Circuit Breaker (Resilience4j):** Trips `Closed → Open` when failure/slow-call rate breaches threshold (e.g., 50% over 20 calls), executes fallback (cached/stale/partial response), then probes in `Half-Open`.
5. **Consistency rule:** If the 3 calls represent interdependent *mutations* (reserve inventory → charge payment → ship), use **Saga compensation**, not parallel partial rollback guesses.

---

### Q80. Explain Saga, CQRS, and Kafka event-driven async messaging patterns.
*(Asked in: `prUYFwc0fmo`, `Zy7TNTQn86g`, `Bhl4XGai0QM`)*

- **Saga (distributed transactions without 2PC):** Chain of local ACID transactions with **compensating actions** on failure.
  - *Choreography:* Services react to Kafka domain events (loose coupling, harder to trace cyclic failures).
  - *Orchestration:* Central state machine (Temporal / Spring StateMachine) directs steps and compensations (clearer observability for payments).
  - **Crucial:** Never publish to Kafka directly inside `@Transactional` (dual-write race!). Use the **Transactional Outbox Pattern** + **Debezium CDC** reading the DB WAL.
- **CQRS (Command Query Responsibility Segregation):** Separates write model (normalized RDBMS enforcing invariants) from read model (Elasticsearch / Redis / denormalized materialized view updated asynchronously via Kafka). Adds **eventual consistency** lag — only adopt when read/write shapes or scales strongly diverge!
- **Async messaging use cases:** Decoupling non-critical side effects (emails, SMS, push notifications, audit indexing), absorbing bursty order spikes, and fan-out to independent analytics consumers.

---

### Q81. Designing scalable REST APIs & high-availability e-commerce architectures for peak traffic.
*(Asked in: `prUYFwc0fmo`, `Zy7TNTQn86g`)*

- **Stateless horizontal scaling:** Keep session state out of JVM memory (externalize to Redis/JWT) so Kubernetes HPA scales pods cleanly behind a load balancer.
- **Edge & caching layers:** CDN for static/catalog assets → Redis cache-aside for hot product reads → DB read replicas for non-critical queries.
- **Flash-sale / burst protection:** Rate limiting (token bucket at API Gateway), queue-based admission / Kafka buffering for order submission, and **zero** DB row-lock holds across external payment HTTP calls.
- **Availability:** Multi-AZ deployment, graceful shutdown (`server.shutdown=graceful`), separate K8s **liveness** (local JVM alive only — *never* check DB!) vs. **readiness** (DB/Redis reachable) probes.

---

### Q82. How do you securely propagate tokens between microservices?
*(Asked in: `F9uoA41zgGE`, `Bhl4XGai0QM`)*

1. **Edge termination + internal trust:** API Gateway (Spring Cloud Gateway — *note: Netflix Zuul 1.x is deprecated!*) validates external JWTs against the IDP's JWKS.
2. **Token propagation / Token Exchange (RFC 8693):** Propagate user JWT (zero-trust: **downstream services re-verify signature & scopes**, never blindly trust unsigned `X-User-Id` headers!) or exchange for a scoped internal token with short TTL.
3. **Service-to-service identity:** Use **mTLS** (service mesh: Istio/Linkerd) or OAuth2 Client Credentials flow for machine identities.

---

### Q83. What caching strategies prevent DB overload and cache stampedes?
*(Asked in: `nDX9ZWZ3rQg`, `Bhl4XGai0QM`)*

- **Tiered L1 + L2:** Hot immutable reference data (e.g., error codes, country lists) in local **Caffeine** (L1, ~100ns) backed by **Redis** (L2, ~1ms) with pub/sub invalidation.
- **Cache-Aside (Lazy Loading):** App checks cache → loads DB on miss → populates cache with **jittered TTL** (prevents synchronized mass expiration).
- **Stampede (Thundering Herd) Prevention:** Request coalescing / single-flight lock (only 1 thread queries DB for a cold key while others wait), or probabilistic early refresh.
- **Hot-key / Regional partitioning:** Shard or replicate global trending keys locally to prevent single-Redis-shard saturation.
- **Cache Penetration (miss spam):** Cache negative results (`NOT_FOUND`) with short TTL or front with a Bloom filter.

---

### Q84. Explain distributed tracing & log visualization (Zipkin, OpenTelemetry, Splunk vs. Grafana/Loki vs. CloudWatch).
*(Asked in: `F9uoA41zgGE`, `prUYFwc0fmo`, `Zy7TNTQn86g`)*

- **Distributed Tracing:** Inject **W3C `traceparent`** header (`traceId` + `spanId`) across HTTP and Kafka headers via **OpenTelemetry / Micrometer Tracing** (exported to Zipkin, Jaeger, or Grafana Tempo). Correlate `traceId` in SLF4J MDC logs.
- **Visualization / Cost Trade-Off:**
  - **Splunk:** Best enterprise search/compliance power, **very expensive** per-GB indexing licensing.
  - **Grafana + Loki + Prometheus + Tempo (LGTM):** Open-source, label-indexed Loki cuts storage cost dramatically vs. full-text indexing; ideal cloud-native standard.
  - **AWS CloudWatch:** Zero-infra-to-manage native integration on AWS, but noisy query UX and surprising scan/ingestion bills at high scale (sample `DEBUG`/healthcheck logs!).

---

### Q85. Production debugging runbook: sudden load outage, latency degradation, and dev-vs-prod parity bugs.
*(Asked in: `Jt30YPCimSM`, `F9uoA41zgGE`, `Zy7TNTQn86g`, `nDX9ZWZ3rQg`)*

**Stabilize first, debug second!**
1. **Mitigate immediately:** Check recent deploys/config changes → rollback or toggle feature flag; scale replicas/shed non-critical load.
2. **Triage via the Golden Signals (Latency p95/p99, Traffic, Errors, Saturation):**
   - **CPU spiked:** Capture **flame graph** via async-profiler / JFR (check regex backtracking, tight GC loops, megamorphic hotspots).
   - **CPU low, Latency high (thread exhaustion):** Capture `jcmd <pid> Thread.print` — look for Tomcat threads blocked on HikariCP checkout, downstream HTTP timeouts, or deadlocks.
   - **Memory climbing / GC pauses:** Inspect GC logs + heap dump (`jcmd GC.heap_dump`).
   - **DB bottleneck:** Run `EXPLAIN (ANALYZE, BUFFERS)`, inspect lock waits (`pg_stat_activity`), missing indexes, or N+1 query storms.
3. **Why it worked in dev but failed in prod:** Data cardinality/skew (query plans flip from index seek to seq scan), real concurrency/lock contention, missing env var/secret, HikariCP pool exhaustion, or different MTU/TLS/firewall timeouts.

---

### Q86. How should CI/CD secrets and sensitive customer data be stored securely?
*(Asked in: `Jt30YPCimSM`, `Zy7TNTQn86g`)*

**CRITICAL security correction from `Zy7TNTQn86g`:** The candidate suggested *"commit sensitive data as key-value pairs into a Git repo via Config Server."* **NEVER commit plaintext secrets to Git** — history persists forever even after deletion, and every fork/clone leaks credentials!

**Correct architecture:**
- **CI/CD & Runtime secrets:** Store in **Azure Key Vault / AWS Secrets Manager / HashiCorp Vault**; authenticate using **workload identity / OIDC** (zero long-lived static API keys inside Jenkins/GitHub Actions!).
- **Data at rest:** Envelope encryption with KMS (AES-256-GCM) for PII; hash passwords strictly with **Argon2id / bcrypt** (never MD5/SHA-256 or reversible encryption!).
- **If a secret leaks in Git:** Rotate/revoke the credential immediately — deleting the line in a follow-up commit does nothing.

---

### Q87. How do you adapt a Spring Boot microservice for serverless (AWS Lambda)?
*(Asked in: `Bhl4XGai0QM`)*

Standard Spring Boot JVM startup takes `2–10s` (classpath scanning, reflection, bean graph), causing painful **cold starts** in Lambda:
1. Refactor controllers into **Spring Cloud Function** (`Function<Req, Res>`) or use **AWS Serverless Java Container**.
2. **Eliminate heavy startup overhead:** Trim unused starters/Hibernate if unnecessary, enable lazy init cautiously, keep deployment JAR small.
3. **Fix cold starts:** Enable **AWS Lambda SnapStart** (Firecracker microVM snapshot + restore using CRaC — cuts startup to ~100–300ms) or compile AOT with **GraalVM Native Image** (sub-100ms, low RAM, longer build time).
4. **Database protection:** Lambda scales to thousands of concurrent containers — **never** let each Lambda open a 10-connection HikariCP pool straight to PostgreSQL! Use **RDS Proxy / PgBouncer** or DynamoDB.

---

### Q88. Git workflows: `clone` vs. `fetch` vs. `pull`, `merge` vs. `rebase`, `cherry-pick`, and pre-release merge conflicts.
*(Asked in: `Zy7TNTQn86g`, `5_xR56mwFHA`, `Bhl4XGai0QM`, `KNUwisRdNwU`)*

- **`git clone`:** Creates a full local copy of the remote repository + history.
- **`git fetch`:** Downloads remote commits/refs into remote-tracking branches (`origin/main`) **without modifying** your working tree or current branch (safe inspection).
- **`git pull`:** `git fetch` + `git merge` (or `git rebase` with `--rebase`).
- **`git merge` vs. `git rebase`:** `merge` preserves exact parallel topology with a merge commit. `rebase` replays your branch commits onto a new base for a linear history — **never rebase shared/public branches** (rewrites SHA hashes, breaks collaborators).
- **`git cherry-pick <sha>`:** Applies specific selected commit(s) onto your current branch (e.g., hotfix backport to `release/2.4`) without merging the whole feature branch.
- **Pre-release merge conflicts:** Never blindly click "accept theirs/ours." Review intent with the commit author, resolve locally, **re-run the full unit + integration suite** (even syntactically resolved conflicts can introduce semantic bugs!), and verify no stray `<<<<<<<` markers remain.

---

### Q89. Maven build lifecycle, `mvn clean` vs. `mvn install`, and optimizing large multi-module builds.
*(Asked in: `Zy7TNTQn86g`, `5_xR56mwFHA`)*

- **Lifecycles:** `clean` (deletes `target/`), `default` (`validate → compile → test → package → verify → install → deploy`), `site`.
- **`mvn install`** runs the default lifecycle up to copying the built artifact into local `~/.m2/repository` (note: **does not run `clean`** automatically!). Always pair `mvn clean` before release builds to avoid stale `.class` artifacts from deleted sources.
- **Optimizing multi-module builds:**
  - Parallel builds: **`mvn -T 1C package`** (1 thread per CPU core)
  - Incremental module builds: `mvn -pl order-service -am test` (build module + upstream dependencies only)
  - Remote **Maven Build Cache Extension** / CI `.m2` caching
  - **Enforce dependency hygiene:** `mvn dependency:tree`, `<dependencyManagement>` BOMs, and **`maven-enforcer-plugin` (`dependencyConvergence`)** to stop silent classpath conflicts before runtime `NoSuchMethodError`!

---

### Q90. What separates strong code reviews from superficial nitpicking?
*(Asked in: `nDX9ZWZ3rQg`, `KNUwisRdNwU`)*

- **Review for correctness & blast radius first:** Concurrency races, transactional boundaries, missing idempotency, unbounded queries/N+1, PII/secret leakage, missing error handling, and backward-compatible API/DB migrations (expand-and-contract).
- **Automate style:** Offload formatting, unused imports, and static bugs to Spotless/Checkstyle/SonarQube so human reviewers focus on architecture and invariants.
- **Be constructive & specific:** Pair critiques with concrete alternatives and explain *why* (e.g., "using `LinkedHashMap` preserves insertion order here").

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 5–7 Years Experience Java Mock Interviews

At 5–7 years of experience, interviewers stop rewarding memorized textbook phrases (*"HashMap uses Red-Black tree"*, *"Circuit Breaker stops failures"*). They actively probe for **production scars**: whether you understand the exact **engine boundary**, recognize **hidden failure modes**, and push back politely on flawed assumptions — including those accidentally stated by the interviewer!

### 1. The Four-Step "Senior Framing" Strategy

Before jumping into code or diagrams, spend your first 30–60 seconds setting four principal anchors:

1. **State the Non-Negotiable Invariant:**
   * *"We must guarantee no double-charges on network retry"*, *"key immutability preserves hash bucket reachability"*, or *"shared mutable state requires a JMM happens-before edge."*
2. **Quantify the Hardware / Capacity Physics:**
   * Anchor answers with real bounds: Little's Law (`L = λ × W`), HikariCP sizing (`(2 × cores) + spindles`), `ArrayList` 64-byte cache-line locality vs. `LinkedList` pointer chasing, or `HashMap` treeify thresholds (`8` items + `64` capacity).
3. **Call Out the Failure Boundary Proactively:**
   * Before being asked, name what breaks at scale: dual-write DB/Kafka races, `ThreadLocal` leaks inside Tomcat worker pools, `orElse()` eager evaluation, offset-pagination scans, or `RETRY` storms lacking jitter.
4. **Close with Day-2 Operational Realism:**
   * Mention how you observe, roll back, and recover: `jcmd` heap/thread dumps, W3C `traceId` correlation, Actuator runtime loggers, expand-and-contract schema migrations, and DLQ triage.

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `volatile` and `ConcurrentHashMap` — so our counter update is thread-safe, right?"
* **Junior/Mid Answer:** *"Yes, `volatile` forces reads/writes to main memory and `ConcurrentHashMap` is thread-safe, so `map.put(k, map.get(k) + 1)` is safe."*
* **Principal Rebuttal:**
  > *"Both guarantees are per-operation, not compound. `volatile` gives visibility and ordering barriers (`StoreLoad`/`LoadLoad`), zero atomicity for `read → modify → write`. Calling `map.get(k)` followed by `map.put(k, v + 1)` drops updates under contention. Use `map.compute(k, (key, v) -> v == null ? 1 : v + 1)` or `ConcurrentHashMap<String, LongAdder>` with `computeIfAbsent` so updates stay atomic inside the bucket lock or striped counter cells."*

#### Trap 2: "Just switch the payment `POST` endpoint to `PATCH` (or store idempotency keys in Redis) so retries won't double-charge."
* **Junior/Mid Answer:** *"Right, `PATCH` is idempotent, or we can cache processed request IDs in Redis with a 24-hour TTL."*
* **Principal Rebuttal:**
  > *"Neither holds up under production failure. First, `PATCH` is not guaranteed idempotent by RFC 9110 — only an explicit client `Idempotency-Key` guarantees at-most-once execution. Second, Redis alone risks double-charging on eviction or failover. The durable invariant lives in PostgreSQL via a `UNIQUE(merchant_id, idempotency_key)` constraint storing the SHA-256 request fingerprint, status (`IN_PROGRESS`/`COMPLETED`), and cached response body — Redis can front it strictly as a fast advisory lock."*

#### Trap 3: "Let's put `application.yml` in the project to override `application.properties`, and store our Config Server secrets in Git."
* **Junior/Mid Answer:** *"YAML has higher priority than `.properties`, and putting keys in a private Git repo for Config Server keeps them outside the JAR."*
* **Principal Rebuttal:**
  > *"Two real-world reversals here: first, in Spring Boot's `ConfigDataEnvironmentPostProcessor` precedence, **`application.properties` overrides `application.yml`** in the same location (environment variables and CLI flags override both). Second, Git is immutable history — plaintext secrets committed to Git stay leaked across every clone and backup forever. Secrets belong in Vault / Azure Key Vault / AWS Secrets Manager injected via workload identity (OIDC), never in version control."*

#### Trap 4: "Our DB is slow under peak traffic — let's bump HikariCP `maximum-pool-size` from 10 to 200."
* **Junior/Mid Answer:** *"More connections let 200 concurrent Tomcat requests hit the database simultaneously instead of waiting in line."*
* **Principal Rebuttal:**
  > *"Enlarging the pool shifts queueing from fast JVM memory into PostgreSQL OS threads, locking, and WAL fsync contention — collapsing overall throughput and spiking p99 latency. By Little's Law and the PostgreSQL sizing rule `(2 × CPU cores) + effective spindles`, an instance typically performs best with **10–20 active connections** (or fronted by PgBouncer). Fix the root cause instead: eliminate N+1 queries, switch offset pagination to keyset seeks, add composite indexes, and cache hot reads."*

#### Trap 5: "We wrapped our `KafkaTemplate.send()` inside `@Transactional` so the DB write and event publish stay atomic — and two threads can't race on it."
* **Junior/Mid Answer:** *"Yes, Spring's `@Transactional` rolls everything back if Kafka fails, and locks the method against concurrent threads."*
* **Principal Rebuttal:**
  > *"`@Transactional` is neither a JVM thread mutex nor a distributed 2PC coordinator across Postgres and Kafka. Two threads still execute concurrently inside the method, and publishing inside a DB transaction creates a classic **dual-write bug**: if the DB commit fails after Kafka acks (ghost event), or the JVM crashes after DB commit before Kafka acks (lost event). Use the **Transactional Outbox Pattern** — write the event row inside the same local ACID transaction and stream it via Debezium CDC."*

#### Trap 6: "Find the first non-repeating element using `Collections.frequency()` inside a stream, and the second-highest salary using `.skip(1)`."
* **Junior/Mid Answer:** *"Filter where `Collections.frequency(list, x) == 1` and sort salaries descending with `.skip(1).findFirst()`."*
* **Principal Rebuttal:**
  > *"`Collections.frequency()` turns an `O(n)` scan into **`O(n²)`** — lethal on large datasets. Build a single `O(n)` pass using `Collectors.groupingBy(..., LinkedHashMap::new, Collectors.counting())` (explicitly choosing `LinkedHashMap` because `HashMap` loses insertion order!). And for second-highest salary, `.skip(1)` breaks silently on **duplicate top salaries** — group by `BigDecimal` salary in a descending `TreeMap` first, then `.skip(1)`."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`HashMap` Java 8** | *"Uses Red-Black tree after 8 collisions."* | *"Treeifies only when bucket > 8 AND capacity ≥ 64 (otherwise resizes); untreeifies at 6; tail-insertion fixed Java 7 infinite resize loops."* |
| **`ConcurrentHashMap`** | *"Locks 16 segments; no nulls allowed because it's synchronized."* | *"Java 8+ replaced Segments with lock-free `volatile` reads, CAS empty-bin inserts, and per-bin head `synchronized`; forbids nulls to prevent check-then-act ambiguity."* |
| **Garbage Collection** | *"GC clears unreferenced objects; Java 17 only has ZGC."* | *"G1 is default targeting soft pause goals; Generational ZGC (Java 21) uses colored pointers + load barriers for sub-ms pauses; diagnose leaks via Dominator Tree in MAT/JFR."* |
| **Spring Circular Deps** | *"Use setter injection instead of constructor injection."* | *"Disabled by default since Boot 2.6; break the cycle structurally (extract collaborator / domain events) before falling back to `@Lazy`."* |
| **JPA Pagination & N+1** | *"Use `Pageable` and fetch eagerly."* | *"Offset scans degrade linearly and `Page` fires `COUNT(*)` — use keyset pagination + `Slice`; disable OSIV (`false`); fix N+1 with `@BatchSize` / `@EntityGraph` / 2-step ID fetch."* |
| **Resilience & Retries** | *"Add `@Retryable` and a Circuit Breaker."* | *"Enforce strict timeouts first (Little's Law), bulkhead per dependency, retry ONLY idempotent ops with Full Jitter, and trip Closed → Open → Half-Open cleanly."* |
| **Secrets & Production** | *"Commit keys in Config Server Git repo; check logs."* | *"Inject runtime secrets via Vault/Key Vault + OIDC workload identity; stabilize first via rollback/flag, then triage with flame graphs, thread dumps, and `EXPLAIN ANALYZE`."* |
| **Microservices vs. Monolith** | *"Microservices are always more scalable than monoliths."* | *"Start with a Modular Monolith; decompose along team/data seams (Strangler Fig). Prime Video cut ~90% cost by reversing over-fragmented distributed hops."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
