---
id: tech-mahindra-java-developer-interview
title: Tech Mahindra Java Developer Interview Experience & Questions [16 LPA+]
description: A comprehensive collection of real interview questions and detailed answers from a Tech Mahindra Java Developer interview. Ideal for candidates with ~3 years of experience, covering Core Java, Spring Boot, Microservices, and API Design.
tags:
  - Java
  - Spring Boot
  - Microservices
  - REST API
  - Interview Experience
  - Tech Mahindra
---

# Tech Mahindra Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Tech Mahindra Java Developer interview. The candidate had 3 years of experience. The interview covered a broad range of topics, including deep Core Java concepts, Spring Boot Auto-Configuration, REST API design, and Microservices resilience.

---

## 1. Core Java & Multithreading

### Q: Why is `volatile` used in Java and when does it fail to guarantee thread safety?
**A:** The `volatile` keyword ensures that changes to a variable are immediately visible to all threads by forcing the JVM to read and write the variable directly from main memory, bypassing local CPU caches. 
**When it fails:** It fails to guarantee thread safety when multiple threads are simultaneously reading and updating the variable based on its previous state (e.g., the `count++` operation). It does not provide **atomicity**. For compound operations, you must use synchronization or `Atomic` classes (like `AtomicInteger`).

### Q: What is the risk of overriding the `equals()` method but not the `hashCode()` method?
**A:** If `equals()` is overridden but `hashCode()` is not, two objects that are logically equal might generate completely different hash codes based on their memory addresses. When inserted into hash-based collections like `HashMap` or `HashSet`, they will be placed into different hash buckets. This completely breaks the collection's behavior, leading to duplicate entries and failed lookups (returning `null` even when the object logically exists).

### Q: Explain the concept of Immutability and how do you create an immutable class in Java?
**A:** Immutability means an object's state cannot be modified after it is created. 
**To create an immutable class:**
1. Declare the class as `final` so it cannot be subclassed.
2. Make all fields `private` and `final`.
3. Do not provide any `setter` methods.
4. Initialize all fields via a parameterized constructor.
5. Return deep copies of any mutable object fields in the getter methods.
*`String` is the most famous example of an immutable class, favored for security, caching (String Pool), and automatic thread safety.*

### Q: Why is immutability preferred in multi-threaded systems?
**A:** Immutable objects are inherently **thread-safe**. Because their internal state never changes after creation, multiple threads can safely access and read the object simultaneously without the need for expensive `synchronized` blocks or locks. This drastically reduces complexity and improves performance.

### Q: What happens if a thread throws an unchecked exception, and how do you handle it in a thread pool?
**A:** If a thread throws an unchecked exception, it terminates silently. In a `ThreadPoolExecutor`, you can handle this in two ways:
1. Override the `afterExecute(Runnable r, Throwable t)` method of the thread pool to catch and log the exception.
2. Submit the task using the `submit()` method. The exception will be caught and stored inside the returned `Future` object. You can then retrieve it by calling `future.get()`, which will rethrow the exception wrapped in an `ExecutionException`.

### Q: Explain the ClassLoader hierarchy in Java and a scenario where it causes issues.
**A:** Java uses a delegation hierarchy: **Bootstrap ClassLoader** -> **Extension ClassLoader** -> **Application (System) ClassLoader**. 
**Issue Scenario:** A common issue is a `ClassNotFoundException` or `ClassCastException` in complex web server environments (like Tomcat). If two different custom ClassLoaders load the exact same class file independently, the JVM treats them as two completely different, incompatible classes, leading to casting errors even if the source code is identical.

### Q: If a service is caching data using `HashMap` but facing concurrency issues, what is wrong and what is the solution?
**A:** `HashMap` is absolutely **not thread-safe**. In a multi-threaded environment, simultaneous reads and writes can cause severe data corruption, or even infinite loops during the internal rehashing process (in pre-Java 8 versions). 
**Solution:** Replace the `HashMap` with a **`ConcurrentHashMap`**, which is specifically designed for high-performance, thread-safe access using segment/bucket-level locking.

---

## 2. Spring Boot Core & Configuration

### Q: How does Spring Boot perform Auto-Configuration behind the scenes?
**A:** Auto-configuration is triggered by the `@EnableAutoConfiguration` annotation. Spring Boot reads the `META-INF/spring.factories` file (or auto-configuration imports) to find a list of potential configuration classes. It then heavily relies on **`@Conditional`** annotations (such as `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`) to dynamically evaluate the classpath, existing beans, and properties to decide exactly which beans should be instantiated and wired automatically.

### Q: What happens when two Auto-Configurations conflict?
**A:** If two auto-configurations attempt to register a bean of the exact same type, Spring will throw a `NoUniqueBeanDefinitionException`. You can resolve this by:
* Defining your own custom bean of that type (which automatically overrides auto-configured beans).
* Using the `@Primary` annotation to mark the default bean.
* Using the `@Qualifier` annotation.
* Explicitly excluding the problematic auto-configuration class in the `@SpringBootApplication` annotation (e.g., `exclude = DataSourceAutoConfiguration.class`).

### Q: What is a `@Conditional` annotation and where have you used it?
**A:** It tells Spring to load a bean only if a specific condition is evaluated as true at runtime. 
**Example Use Case:** I used `@ConditionalOnProperty(name="mock.service.enabled", havingValue="true")` to load a mock implementation of an external API for local development and testing, while loading the real service in the production environment.

### Q: How does Spring Boot reduce boilerplate code and what are the trade-offs?
**A:** It reduces boilerplate by auto-configuring common infrastructure (like database connections and Tomcat servers) and combining dependencies into simple "Starter" packages (like `spring-boot-starter-web`). 
**Trade-offs:** You lose explicit control over the configuration. The heavy reliance on "magic" and hidden complexity makes it harder to debug when auto-configuration behaves unexpectedly.

### Q: What is the difference between `application.properties` and `application.yml`?
**A:** Both are used to externalize Spring Boot configurations. 
* `.properties` uses a flat, simple key-value pair syntax.
* `.yml` (YAML) uses a cleaner, hierarchical, tree-like structure based on indentation. YAML is generally preferred for modern applications because it is easier to read when dealing with deeply nested configurations.

### Q: What is the difference between the `@Value` and `@ConfigurationProperties` annotations?
**A:** * **`@Value`:** Injects a single, specific property value from the configuration file directly into a field.
* **`@ConfigurationProperties`:** Binds a logical group of hierarchically related properties into a strongly typed POJO (Java class). It is much better for structured, maintainable, and type-safe configuration management.

### Q: How does Spring Boot handle Circular Dependencies?
**A:** A circular dependency occurs when Bean A depends on Bean B, and Bean B depends on Bean A, causing a `BeanCurrentlyInCreationException`. 
While Spring historically attempted to resolve this using setter injection proxies, the best practice is to **redesign your code architecture** to eliminate the cycle. Alternatively, you can place the `@Lazy` annotation on one of the dependencies so Spring injects a proxy instead of fully initializing the bean at startup.

---

## 3. REST API Design & Exception Handling

### Q: What are DTOs (Data Transfer Objects) and why should you use them?
**A:** DTOs are simple POJOs used to pass data between the application layers or over the network to the client. 
**Why use them:** They prevent exposing internal, sensitive database Entity structures. They reduce network payload sizes by carrying only the required fields, and they decouple the public API contract from the internal database schema.

### Q: How do you handle exceptions in a REST API?
**A:** By using global centralized exception handling. You create a class annotated with **`@RestControllerAdvice`** and define methods annotated with **`@ExceptionHandler`** targeting specific exception classes. Inside these methods, you construct and return a customized, structured JSON response (containing the error message, timestamp, and correct HTTP status code like 400 or 404).

### Q: What are Idempotent methods in REST? Which HTTP methods are idempotent?
**A:** An idempotent HTTP method is one where making multiple identical requests has the exact same effect on the server state as making a single request. 
* **Idempotent Methods:** `GET`, `PUT`, `DELETE`, and `HEAD`. (For example, deleting a user 10 times results in the user being deleted, exactly as it would if called once).
* **Non-Idempotent Methods:** `POST` (calling it 10 times creates 10 new resources).

### Q: What is the difference between `RestTemplate` and `WebClient`?
**A:** * **`RestTemplate`:** A synchronous, blocking HTTP client. The thread making the request halts until the response is received.
* **`WebClient`:** A modern, non-blocking, reactive HTTP client introduced in Spring WebFlux. It supports both synchronous and asynchronous operations, making it significantly better for high-concurrency, scalable microservices.

---

## 4. Microservices, Data & Security

### Q: What challenges of distributed systems does Spring Cloud try to solve?
**A:** Spring Cloud provides tools to handle the inherent complexities of microservices, including:
* **Service Discovery:** Allowing services to find each other dynamically (Eureka).
* **Configuration Management:** Centralizing configs across instances (Config Server).
* **Fault Tolerance:** Preventing cascading failures (Circuit Breakers).
* **Client-Side Load Balancing.**
* **API Gateways:** Centralized routing and security.

### Q: How do you propagate security tokens from an API Gateway to downstream services?
**A:** The API Gateway acts as the single entry point. It captures the client's authentication token (like a JWT), performs initial validation, and then explicitly forwards the token by injecting it into the HTTP request headers (e.g., `Authorization: Bearer <token>`) before routing the request to the downstream microservices.

### Q: How do you protect sensitive endpoints from Brute-Force attacks?
**A:** By implementing:
1. **Rate Limiting / Throttling:** (e.g., using Bucket4j or an API Gateway) to restrict the number of requests per IP.
2. **Account Lockout:** Locking the user account temporarily after a specific number of failed login attempts.
3. **CAPTCHAs:** For login or highly sensitive forms.

### Q: One of your microservices is down. How will you handle the failure gracefully?
**A:** I would implement the **Circuit Breaker** pattern using a library like **Resilience4j**. Instead of allowing requests to continuously hit the dead service and exhaust system threads waiting for timeouts, the circuit breaker detects the failure rate and "opens." It immediately rejects requests and routes them to a **Fallback Method**, which can return cached data or a friendly error message, protecting the rest of the ecosystem.

### Q: How do you implement Pagination and Sorting with Spring Data JPA?
**A:** By using the `Pageable` and `Sort` interfaces. You pass a `PageRequest` object (containing the requested page number, page size, and sorting parameters) directly into your Repository query methods. Spring Data automatically translates this into the appropriate SQL `LIMIT`, `OFFSET`, and `ORDER BY` clauses for the database.

### Q: You have two entities: `User` and `Order`. A user can have multiple orders. How do you map this relationship?
**A:** This is a bidirectional relationship.
* In the **`User`** entity, you declare a `List<Order>` and annotate it with **`@OneToMany(mappedBy = "user")`**.
* In the **`Order`** entity, you declare a `User` field and annotate it with **`@ManyToOne`** and `@JoinColumn(name = "user_id")` to specify the foreign key linking back to the user.

---

## Additional Interview Experiences (GenZ Career)

### Video 1: Tech Mahindra 3 Yrs Interview Experience | Java Spring Boot

* **Duration:** 27m | **Candidate Profile:** ~3 Years Experience | **Round Focus:** Core Java, JVM & GC, ClassLoaders, Collections, Java Memory Model & Concurrency, Java 9–21 Migration, Spring Boot (File Uploads, Externalized Config, Secrets, Data Auditing, Jackson)
* **Already Covered Above (Deduplicated):** `volatile` visibility vs. atomicity in the JMM, `equals()` and `hashCode()` contract impact on `HashMap`/`HashSet`, the basic 3-tier ClassLoader hierarchy, `@Value` vs. `@ConfigurationProperties` for config injection, and general `@RestControllerAdvice` exception handling.
* **Candidate Knowledge Gaps Addressed Below:** The candidate explicitly could not answer **(1) the ClassLoader Parent Delegation Model**, **(2) alternatives to `synchronized`**, and **(3) Spring Boot data auditing** — all three are answered below with Principal-level depth and production Java 21 code.

---

#### Core Java, `final` Keyword & JVM Garbage Collection

#### Q1: How is the `final` keyword used across variables, methods, and classes, and what happens under the hood?
**A:** `final` expresses three distinct guarantees depending on its target — each enforced by both `javac` and the JVM verifier:

| Target | Compile-Time / Runtime Guarantee | Under-the-Hood Mechanics |
| :--- | :--- | :--- |
| **Variable** | Can be assigned **exactly once** (at declaration or in every constructor/initializer path — a *blank final*). | **Compile-time constant inlining:** if a `static final` primitive or `String` literal is initialized with a compile-time constant expression, `javac` writes a `ConstantValue` attribute and **inlines the literal value directly into every caller's bytecode**. Updating the constant later without recompiling downstream modules leaves callers using the stale value. |
| **Method** | Cannot be overridden in subclasses (prevents polymorphic replacement). | Still dispatched via `invokevirtual` (for non-private instance methods), but the JIT (C2) can apply **Class Hierarchy Analysis (CHA)** and devirtualize/inline the call aggressively when no overriding bytecode exists. |
| **Class** | Cannot be extended (`ACC_FINAL` flag in class metadata). | Guarantees behavioral invariants (security, hashing, immutability) and enables unconditional devirtualization of its methods. |

> **Critical distinction (Reference vs. State Immutability):** For reference types, `final List<String> items = new ArrayList<>();` freezes the **pointer on the stack/heap slot**, not the object's internal state. `items.add("x")` still compiles and mutates the list. Use `List.of(...)` or `Collections.unmodifiableList(...)` to protect the contents.

---

#### Q2: Give an example of a `final` class in Java and its real-world applications.
**A:** Standard JDK examples include `java.lang.String`, wrapper classes (`Integer`, `Long`, `UUID`), `LocalDate`, and every Java `record` (which is implicitly `final`).

* **Security & Contract Integrity:** `String` holds class names, JDBC URLs, file paths, and network hosts. If a malicious subclass could override `equals()` or `hashCode()`, it could bypass security checks or hijack `HashMap` / `String` Pool entries.
* **Safe Concurrency (JMM Final-Field Semantics):** When a constructor initializes `final` fields without letting `this` escape, the JMM inserts a **freeze / `StoreStore` barrier** at constructor exit so other threads never observe default zero/null values for those `final` fields even under unsafe publication.
* **Domain Value Objects:** Modeling money, identifiers, or API DTOs as `final` classes or Java `record`s prevents fragile inheritance hierarchies and preserves `equals()` symmetry across subclasses.

```java
// Java 17+: records are implicitly final with private final fields
public record Money(java.math.BigDecimal amount, String currencyCode) {
    public Money {
        java.util.Objects.requireNonNull(amount, "amount is required");
        java.util.Objects.requireNonNull(currencyCode, "currencyCode is required");
        if (amount.scale() > 2) {
            throw new IllegalArgumentException("Scale cannot exceed 2 decimal places");
        }
    }
}
```

---

#### Q3: How does a `final` method differ from a `static` method?
**A:** They serve completely orthogonal concerns:

* **Ownership & Binding:** A `final` instance method belongs to an **object instance** (`this`) and uses `invokevirtual` (bound at runtime to the instance hierarchy, though non-overridable). A `static` method belongs to the **class** itself, uses `invokestatic`, and is resolved strictly at **compile time** using the declared reference type.
* **Overriding vs. Method Hiding:** A `final` method **cannot** be overridden or replaced in a subclass (compiler error). A `static` method cannot be overridden either — declaring a `static` method with the same signature in a subclass performs **method hiding**, where which version runs depends on the *declared* reference type, not the runtime object type.
* **Access:** A `final` instance method can access instance fields, `super`, and `static` members. A `static` method has no `this` reference and can access only `static` members.
* **Note:** Combining `static final` on a method is redundant because `static` methods cannot be overridden anyway.

---

#### Q4: How does the Garbage Collector work in Java under the hood?
**A:** HotSpot GCs use **tracing reachability** (not reference counting, so cyclic references are collected cleanly) combined with the **Weak Generational Hypothesis** (most objects die shortly after allocation):

1. **GC Roots Enumeration (Safepoint):** The JVM pauses mutator threads briefly at a **safepoint** to identify root pointers — active stack frames (local variables and parameters), static fields in loaded classes, JNI global references, and monitor locks.
2. **Generational Heap Partitioning:**
   * **Young Generation (Eden + S0/S1 Survivor):** Fast bump-the-pointer allocations (via lock-free **TLABs** — Thread-Local Allocation Buffers). When Eden fills, a **Minor GC** copies live objects into the empty Survivor space and increments their age (default tenuring threshold up to 15 stored in the object's Mark Word).
   * **Old / Tenured Generation:** Long-lived objects are promoted here. Collected less frequently via **Mixed GC** (G1) or concurrent cycles (ZGC/Shenandoah) using **Card Tables / Remembered Sets (RSet)** so Minor GC does not scan the entire Old Gen for cross-generational pointers.
3. **Modern Collector Mechanics:**
   * **G1 GC** (default since JDK 9): Splits the heap into equal-sized regions (1–32 MB), uses a **SATB (Snapshot-At-The-Beginning) write barrier** for concurrent marking, and evacuates regions with the highest garbage ratio first to meet `-XX:MaxGCPauseMillis`.
   * **Generational ZGC** (JDK 21+, `-XX:+UseZGC -XX:+ZGenerational`): Uses **colored pointers** and **load barriers** to mark and relocate live objects concurrently with application threads, keeping STW pauses sub-millisecond even on multi-hundred-GB heaps.

---

#### Q5: Can you manually trigger garbage collection in Java? Should you?
**A:** You can *request* GC via `System.gc()` or `Runtime.getRuntime().gc()`, but **it is strictly a hint, not a guarantee**:

* **Production Behavior:** Calling `System.gc()` typically forces an expensive **Stop-the-World (STW) Full GC** in Parallel/G1 (unless `-XX:+ExplicitGCInvokesConcurrent` is enabled), destroying p99 latency.
* **Common Flag:** Many enterprise teams pass `-XX:+DisableExplicitGC` to neutralize stray `System.gc()` calls from legacy libraries.
* **Production Gotcha:** Disabling explicit GC can break libraries relying on `DirectByteBuffer` reclamation when off-heap direct memory hits `-XX:MaxDirectMemorySize` (the JDK's `Bits.reserveMemory()` internally invokes `System.gc()` as a last resort). Prefer `-XX:+ExplicitGCInvokesConcurrent` over blind disabling when using Netty/NIO direct buffers heavily.

---

#### Q6: If Java has automatic GC, how can memory leaks still happen?
**A:** In Java, a memory leak is **unintentional object retention** — objects remain strongly reachable from a GC Root even though the application no longer needs them, preventing the GC from reclaiming them until `OutOfMemoryError: Java heap space`.

Common production root causes:
1. **Unbounded `static` caches/collections** (`Map<String, Object>` without eviction or TTL — use Caffeine with max size/expiry).
2. **`ThreadLocal` leaks in thread pools:** Tomcat/executor worker threads live forever. Although `ThreadLocalMap` stores keys as `WeakReference`, the **values are strong references**, pinning objects indefinitely unless `threadLocal.remove()` runs inside a `finally` block.
3. **Unregistered listeners / callbacks** registered with long-lived event buses or singletons.
4. **Mutable `HashMap` keys:** Mutating a field used in `hashCode()` after insertion strands the entry in the wrong bucket so `remove(key)` can never find it.
5. **Unclosed OS/native resources** (streams, sockets, JDBC `ResultSet`, `Inflater`/`Deflater`) causing native/DirectBuffer/file-descriptor exhaustion.
6. **Non-static inner classes** holding an implicit strong reference (`Outer.this`) to a large enclosing object.

**Triage Toolkit:** Capture a heap dump on OOM (`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps`), inspect dominator trees in Eclipse MAT / VisualVM, or use low-overhead **JDK Flight Recorder (JFR)** old-object sampling (`jcmd <pid> JFR.start`) in production.

---

#### Q7: Explain the four reference types in Java (`Strong`, `Soft`, `Weak`, `Phantom`) and how they affect GC.
**A:** All non-strong reference classes reside in `java.lang.ref` and let you cooperate with the collector's lifecycle decisions:

| Reference Type | Class | When GC Collects Target | Typical Production Use Case |
| :--- | :--- | :--- | :--- |
| **Strong** | Regular reference (`Object o = new Object()`) | **Never** while reachable from a GC Root. | Normal application state. |
| **Soft** | `SoftReference<T>` | Only when the JVM is **under memory pressure** (before throwing `OutOfMemoryError`, typically tuned via `-XX:SoftRefLRUPolicyMSPerMB`). | Legacy memory-sensitive caches (in modern systems, prefer Caffeine with explicit byte-weight bounds for predictable latency). |
| **Weak** | `WeakReference<T>` | On the **next GC cycle** once no strong or soft references exist. | Canonicalizing maps / metadata keyed by object identity (`WeakHashMap`, `ThreadLocalMap` keys). |
| **Phantom** | `PhantomReference<T>` | After the object is unreachable (`.get()` **always returns `null`**). Enqueued to a `ReferenceQueue<T>` so post-mortem cleanup runs safely. | Off-heap/native resource reclamation via `java.lang.ref.Cleaner` (modern replacement for deprecated `finalize()`). |

> **Why `finalize()` is deprecated for removal:** It executes on a single low-priority `Finalizer` thread, can resurrect dead objects, delays GC by at least two cycles, and offers zero execution guarantees. Use `try-with-resources` + `java.lang.ref.Cleaner` (backed by `PhantomReference`) as a safety net.

---

#### ClassLoader Delegation & Collections Framework

#### Q8: Explain the ClassLoader Parent Delegation Model (and what changed in Java 9+).
**A:** *(Candidate explicitly missed this question.)*

When a class loader receives a `loadClass("com.example.Foo")` request, it **delegates upward to its parent first** before attempting to locate the bytecode itself:

```text
Application (System) ClassLoader  ──delegates──▶  Platform ClassLoader (JDK 9+; formerly Extension)  ──delegates──▶  Bootstrap ClassLoader (native C++)
         ▲                                                      ▲                                                           │
   If parent throws                                     If parent throws                                             Loads java.base &
 ClassNotFoundException,                              ClassNotFoundException,                                         core JDK modules
 searches app classpath                               searches platform modules                                      (getClassLoader() == null)
```

**Why Parent Delegation Exists:**
1. **Security & Core Integrity:** Prevents malicious user code from supplying a fake `java.lang.String` on the classpath — the Bootstrap loader always resolves the genuine JDK class first.
2. **Uniqueness:** Avoids duplicate loading of the same class across loaders, preventing `ClassCastException` (a class's runtime identity in the JVM is the pair `(BinaryClassName, DefiningClassLoader)`).

**When Production Frameworks *Break* Parent Delegation:**
* **Servlet Containers (Tomcat):** Uses **child-first** (`WebappClassLoader`) delegation so multiple WARs deployed in one container can carry different versions of Jackson or Spring without colliding (except `java.*`/`javax.*`/`jakarta.*`, which still delegate up).
* **SPI / JDBC (`DriverManager`):** `java.sql.DriverManager` is loaded by the Bootstrap ClassLoader, yet vendor drivers (`postgresql.jar`) sit on the Application classpath. Bootstrap cannot see downward — so `ServiceLoader` uses the **Thread Context ClassLoader (TCCL)** (`Thread.currentThread().getContextClassLoader()`) to invert delegation safely.
* **Java 9+ Change:** The Extension ClassLoader (`jre/lib/ext`) was replaced by the **Platform ClassLoader**, which is no longer a `URLClassLoader` (casting `ClassLoader.getSystemClassLoader()` to `URLClassLoader` fails with `ClassCastException` on JDK 9+).

---

#### Q9: Explain the Java Collections Framework hierarchy and why `Map` does not extend `Collection`.
**A:** The framework splits cleanly into two root hierarchies:

* **`Iterable<T>` ➔ `Collection<E>`** (single-element containers):
  * `List<E>`: Ordered by index, duplicates allowed (`ArrayList`, `LinkedList`, `CopyOnWriteArrayList`).
  * `Set<E>`: Unique elements (`HashSet`, `LinkedHashSet`, `TreeSet`, `EnumSet`).
  * `Queue<E>` / `Deque<E>`: FIFO/LIFO/priority ordering (`ArrayDeque`, `PriorityQueue`, `ArrayBlockingQueue`, `LinkedBlockingQueue`).
  * **Java 21 Addition:** `SequencedCollection<E>`, `SequencedSet<E>`, and `SequencedMap<K, V>` standardize `getFirst()`, `getLast()`, and `reversed()` across ordered collections.
* **`Map<K, V>`** (key-value associations):
  * Implementations: `HashMap`, `LinkedHashMap`, `TreeMap`, `EnumMap`, `ConcurrentHashMap`, `WeakHashMap`.
  * **Why `Map` does not extend `Collection`:** `Collection` models a container of individual elements (`add(E)`, `contains(Object)`, `Iterator<E>`). A `Map` represents a *relation* between two types (keys and values) with fundamentally incompatible semantics (`put(K, V)`, `get(K)`). Instead, `Map` exposes three `Collection` *views*: `keySet()`, `values()`, and `entrySet()`.

---

#### Q10: How do you choose between different `List`, `Set`, and `Map` implementations?
**A:** Decide based on **access pattern, ordering requirement, thread safety, and CPU cache locality** — not habit:

| Interface | Implementation | Backing Structure | Time Complexity (Lookup / Insert) | Key Trade-Off / When to Use |
| :--- | :--- | :--- | :--- | :--- |
| `List` | **`ArrayList`** | Contiguous resizable array (1.5× growth) | `O(1)` get / `O(1)` amortized append | **Default choice.** Excellent L1/L2 CPU cache locality; low per-element memory overhead. |
| `List` | **`LinkedList`** | Doubly linked nodes | `O(n)` index / `O(1)` head-tail | Almost always slower than `ArrayList`/`ArrayDeque` due to pointer chasing and cache misses (24+ bytes/node overhead). Use `ArrayDeque` for queues/stacks instead. |
| `Set` | **`HashSet`** | Backed by `HashMap` | `O(1)` avg | Fast uniqueness checks; no ordering guarantee. |
| `Set` | **`LinkedHashSet`** | `HashMap` + doubly linked list | `O(1)` avg | Unique elements preserving **insertion order**. |
| `Set` | **`TreeSet`** | Red-Black Tree (`TreeMap`) | `O(log n)` | Sorted order + range queries (`subSet`, `ceiling`, `floor`). |
| `Set` | **`EnumSet`** | Compact bit vector (`long`) | `O(1)` bitwise | Ultra-fast, zero-allocation sets for `enum` keys. |
| `Map` | **`HashMap`** | Array of bins + linked list / Red-Black Tree (at ≥ 8 nodes & capacity ≥ 64) | `O(1)` avg | General-purpose single-threaded lookup. Allows 1 `null` key. |
| `Map` | **`LinkedHashMap`** | `HashMap` + doubly linked list | `O(1)` avg | Insertion order or access order (`accessOrder=true` for simple bounded LRU caches via `removeEldestEntry`). |
| `Map` | **`TreeMap`** | Red-Black Tree | `O(log n)` | Sorted keys + `NavigableMap` range lookups. Disallows `null` keys (uses comparator). |
| `Map` | **`EnumMap`** | Flat array indexed by `ordinal()` | `O(1)` direct | Fastest, smallest map when keys are an `enum`. |
| `Map` | **`ConcurrentHashMap`** | Lock-free CAS + per-bin `synchronized` | `O(1)` avg | High-throughput concurrent maps; **forbids `null` keys and values** to avoid ambiguity in `get(k)` vs `containsKey(k)`. |

---

#### Q11: What is the difference between Synchronized Collections and Concurrent Collections?
**A:**

| Dimension | Synchronized (`Collections.synchronizedList/Map`, `Vector`, `Hashtable`) | Concurrent (`ConcurrentHashMap`, `CopyOnWriteArrayList`, `ConcurrentLinkedQueue`) |
| :--- | :--- | :--- |
| **Lock Granularity** | Single **coarse-grained mutex** wrapping the entire collection — even concurrent reads block each other. | Fine-grained: `ConcurrentHashMap` uses **lock-free reads** (volatile reads), **CAS** for empty-bin inserts, and **per-bin `synchronized`** only on hash collisions. |
| **Iteration Safety** | **Fail-fast** (`ConcurrentModificationException`); callers **must manually wrap loops** inside `synchronized (list) { ... }`. | **Weakly consistent** iterators (snapshot or live view without throwing `ConcurrentModificationException` and without holding a global lock). |
| **Compound Operations** | Not atomic! `if (!map.containsKey(k)) map.put(k, v)` races across two lock acquisitions unless externally synchronized. | Built-in **atomic compound APIs**: `computeIfAbsent`, `merge`, `putIfAbsent`, `replace(k, expected, next)`. |
| **Nulls** | Usually allowed (except `Hashtable`). | Disallowed in `ConcurrentHashMap` and `ConcurrentSkipListMap`. |
| **Best Fit** | Legacy code or rare low-contention wrappers. | Production multi-threaded services. (`CopyOnWriteArrayList` specifically suits **read-heavy, rare-write** listener registries; never use for write-heavy lists due to `O(n)` array copy on every write.) |

---

#### Java Memory Model (JMM), Synchronization & Deadlocks

#### Q12: What is the Java Memory Model (JMM) and how does it ensure thread safety?
**A:** The JMM (JLS §17.4) is a **formal memory consistency contract** between the Java program, `javac`/JIT compilers, and the CPU hardware (x86/ARM). Because CPUs buffer writes in **store buffers**, cache values in **L1/L2/L3 caches**, and execute instructions **out of order** (while compilers reorder bytecode for optimization), two threads sharing heap fields can observe stale or reordered states without proper synchronization.

The JMM guarantees thread safety across three orthogonal properties:
1. **Visibility:** A write performed by Thread A becomes observable to Thread B (flushing store buffers / invalidating stale cache lines via hardware cache coherence like MESI + memory fences).
2. **Ordering:** Constrains compiler and CPU instruction reordering around synchronization boundaries (`LoadLoad`, `StoreStore`, `LoadStore`, `StoreLoad` barriers).
3. **Atomicity:** Ensures compound read-modify-write operations execute indivisibly (via locks or CPU atomic instructions like `LOCK CMPXCHG`). Note: `volatile` provides visibility + ordering, **not** atomicity for compound actions like `count++` (already covered in Section 1).

Without synchronization, the JMM classifies concurrent reads/writes where at least one is a write as a **data race** — meaning the program has no ordering guarantee at all (even infinite loops from hoisted reads in JIT).

---

#### Q13: Explain the Happens-Before relationship in detail.
**A:** **Happens-Before (`hb(x, y)`)** is a **strict partial ordering** defined by JLS §17.4.5. If action `x` *happens-before* action `y`, then all memory writes performed by `x` are **guaranteed to be visible** to `y` and ordered before `y`.

The core JMM Happens-Before rules:
1. **Program Order Rule:** Within a single thread, each action *happens-before* every subsequent action in program order (as-if-serial semantics).
2. **Monitor Lock Rule:** An unlock on a monitor (`synchronized` exit / `Lock.unlock()`) *happens-before* every subsequent lock on that **same** monitor.
3. **Volatile Variable Rule:** A write to a `volatile` field *happens-before* every subsequent read of that **same** `volatile` field (enforced via a `#StoreLoad` fence on x86 / `dmb` on ARM).
4. **Thread Start Rule:** `thread.start()` *happens-before* any action inside the started thread.
5. **Thread Join / Termination Rule:** All actions inside a thread *happen-before* another thread successfully returns from `thread.join()`.
6. **Interruption Rule:** `t1.interrupt()` *happens-before* `t2` detects the interrupt (via `InterruptedException` or `isInterrupted()`).
7. **Transitivity:** If `hb(A, B)` and `hb(B, C)`, then `hb(A, C)`.

```java
// Piggybacking publication via Happens-Before (Transitivity):
// 1. data = 42  --hb(program order)-->  ready = true (volatile write)
// 2. ready = true  --hb(volatile)-->  read ready == true (volatile read)
// 3. read ready == true  --hb(program order)-->  read data (guaranteed to see 42!)
public final class SafeFlagPublisher {
    private int data = 0;
    private volatile boolean ready = false;

    public void publish(int value) {
        data = value;   // regular write
        ready = true;   // release fence
    }

    public int readIfReady() {
        if (ready) {    // acquire fence
            return data;
        }
        return -1;
    }
}
```

---

#### Q14: Explain `synchronized` in Java and its impact on concurrent processing (including lock escalation).
**A:** Every Java object has an intrinsic **monitor** encoded inside the **Mark Word** (first 8 bytes of the 64-bit object header, followed by a 4-byte compressed Klass Word). For synchronized blocks, `javac` emits `monitorenter` and `monitorexit` bytecode instructions (plus an implicit exception-table entry so the lock always releases even on an uncaught exception).

**Modern HotSpot Lock Escalation:**
1. **Unlocked:** Mark Word holds the identity hash code, GC age bits, and lock tag `01`.
2. **Lightweight Lock (Thin Lock):** When uncontended, the JVM allocates a lock record on the thread's stack and uses a single **CAS** to point the Mark Word to it — avoiding OS kernel involvement. *(Note: Legacy Biased Locking was disabled by default in JDK 15 and removed in JDK 18+ due to revocation safepoint overhead in modern workloads.)*
3. **Heavyweight Lock (Inflated Monitor):** Under real contention (multiple threads colliding), HotSpot spins briefly, then inflates the monitor to an OS-backed mutex (`ObjectMonitor` with `EntryList` and `WaitSet`). Blocked threads transition to `BLOCKED` via kernel syscalls (Ring 3 ➔ Ring 0 context switches).

**Performance & Concurrency Impact:**
* **Amdahl's Law:** Holding a lock across slow work (HTTP/DB calls) serializes the critical section and destroys horizontal scaling.
* **Java 21 Virtual Thread Pinning Trap:** Blocking on I/O while *inside* a `synchronized` block pins the Virtual Thread to its underlying OS carrier thread in JDK 21, starving other virtual threads. Replace `synchronized` around I/O or broad critical sections with `ReentrantLock`.

---

#### Q15: How do you detect and prevent deadlocks in Java?
**A:** A deadlock requires all four **Coffman Conditions** simultaneously: *Mutual Exclusion*, *Hold and Wait*, *No Preemption*, and *Circular Wait*. Breaking **any one** eliminates deadlock.

**Prevention Strategies:**
1. **Global Lock Ordering (breaks Circular Wait):** Always acquire multiple locks in a deterministic total order — e.g., ascending account ID, or `System.identityHashCode(obj)` with a tie-breaker lock.
2. **Timed Lock Acquisition (breaks Hold and Wait):** Use `ReentrantLock.tryLock(timeout, unit)` and release already-held locks on failure (with randomized jitter backoff to avoid livelock).
3. **Avoid Open/Alien Calls Under Locks:** Never invoke external callbacks, HTTP calls, or listener interfaces while holding a monitor lock.
4. **Minimize Lock Scope & Prefer Lock-Free APIs:** Use `ConcurrentHashMap.compute()` or `AtomicReference` where feasible.

```java
// Deadlock-free transfer using deterministic account ID lock ordering
public void transfer(Account from, Account to, long amount) {
    Account first = from.id() < to.id() ? from : to;
    Account second = from.id() < to.id() ? to : from;

    first.lock().lock();
    try {
        second.lock().lock();
        try {
            if (from.balance() < amount) {
                throw new IllegalStateException("Insufficient funds");
            }
            from.debit(amount);
            to.credit(amount);
        } finally {
            second.lock().unlock();
        }
    } finally {
        first.lock().unlock();
    }
}
```

**Runtime Detection:**
* CLI: `jcmd <pid> Thread.print` or `jstack <pid>` prints `Found one Java-level deadlock:` with exact monitor addresses and waiting thread stacks.
* Programmatic watchdog: `ManagementFactory.getThreadMXBean().findDeadlockedThreads()` (detects both intrinsic monitors and `java.util.concurrent` ownable synchronizers).

---

#### Q16: Explain lock starvation and how to mitigate it.
**A:** **Lock starvation** (indefinite postponement) occurs when one or more threads repeatedly fail to acquire a lock because competing threads continuously grab it first.

**Why It Happens:**
* **Non-fair Lock Barging:** By default, `new ReentrantLock(false)` and `synchronized` are **non-fair**. When a lock is released, an already-running thread can "barge in" and steal the lock before a parked thread finishes waking up from the OS scheduler. This maximizes throughput (avoids extra context switches) but can starve queued threads under heavy contention.
* **Writer Starvation in Read-Write Locks:** Continuous overlapping readers can indefinitely delay a waiting writer thread.
* **Priority Inversion / Long-Held Locks:** Low-priority threads holding a lock delay high-priority waiters, or CPU-heavy threads hog locks.

**Mitigations:**
* Pass **`true` for fairness**: `new ReentrantLock(true)` or `new ReentrantReadWriteLock(true)` enforces FIFO ordering (backed by AQS wait queue). Accept the throughput trade-off (~10–50% lower ops/sec under extreme contention due to wake-up latency).
* Keep critical sections tiny and free of blocking I/O.
* Use `Semaphore(permits, true)` or bounded thread pools with fair rejection/backpressure.

---

#### Q17: What are the alternatives to the `synchronized` keyword in Java?
**A:** *(Candidate explicitly missed this question.)*

`java.util.concurrent` provides richer, faster, and **Virtual-Thread-friendly** alternatives depending on the contention profile:

| Alternative | Capabilities Over `synchronized` | Best Use Case |
| :--- | :--- | :--- |
| **`ReentrantLock`** | `tryLock(timeout)`, interruptible locking (`lockInterruptibly()`), optional FIFO fairness, multiple `Condition` queues (`await`/`signal`), **no Virtual Thread pinning in JDK 21**. | General mutual exclusion needing timeouts, fairness, or Virtual Threads. |
| **`ReentrantReadWriteLock`** | Allows multiple concurrent readers while giving writers exclusive access (supports lock downgrading). | Read-dominant shared state (e.g., in-memory routing tables refreshed periodically). |
| **`StampedLock`** (Java 8+) | Adds **optimistic reads** (`tryOptimisticRead()` + `validate(stamp)`) with zero cache-line writes on the read fast path. *(Not reentrant!)* | Ultra-low-latency read-mostly coordinates/snapshots. |
| **`Atomic*` & `LongAdder`** | Lock-free hardware **CAS** (`LOCK CMPXCHG`). `LongAdder` stripes counters into a `Cell[]` array to eliminate single-cache-line contention. | Counters, sequence numbers, state-machine flags, lock-free caches. |
| **`Semaphore`** | Controls access to `N` permits rather than a single mutex (no thread ownership requirement). | Rate limiting, bulkheading concurrent outbound calls. |
| **`VarHandle`** (Java 9+) | Low-level memory access modes (`getAcquire`/`setRelease`/`compareAndSet`) without boxing overhead. | Framework/library internals (buffers, queues). |

```java
// ReentrantLock with timeout + safe finally unlock (Virtual-Thread safe in Java 21)
private final ReentrantLock lock = new ReentrantLock();

public boolean tryUpdateWithTimeout(Runnable work) throws InterruptedException {
    if (!lock.tryLock(500, java.util.concurrent.TimeUnit.MILLISECONDS)) {
        return false; // graceful backpressure instead of blocking indefinitely
    }
    try {
        work.run();
        return true;
    } finally {
        lock.unlock();
    }
}
```

---

#### Modern Java Platform & Production Migration

#### Q18: What key changes were introduced in Java 9–21 LTS, and how do they change how you write Java code?
**A:** Modern Java shifts enterprise code from verbose, mutable OOP boilerplate toward **concise, immutable, data-oriented programming** with massive I/O concurrency scalability:

* **Java 9–11 LTS:** JPMS Modules (`module-info.java`), immutable collection factories (`List.of`, `Map.of`), `var` local type inference (Java 10), standardized `java.net.http.HttpClient` (HTTP/2), `String.isBlank()`/`strip()`.
* **Java 14–17 LTS:** **Records** (`record` DTOs), **Sealed Classes** (`sealed interface ... permits ...`), **Switch Expressions** (`->` arrow syntax, no accidental fall-through), **Text Blocks** (`"""` for SQL/JSON), Pattern Matching for `instanceof`, helpful `NullPointerException` messages.
* **Java 21 LTS:** **Virtual Threads** (Project Loom — lightweight user-mode threads managed by JVM continuations for blocking I/O), **Pattern Matching for `switch` + Record Patterns** (exhaustive algebraic data type matching), **Sequenced Collections** (`getFirst()`, `getLast()`, `reversed()`), **Generational ZGC**.

```java
// Java 21 Data-Oriented Programming: sealed hierarchy + records + exhaustive switch
public sealed interface PaymentResult permits Approved, Declined, Pending {}
public record Approved(String authCode) implements PaymentResult {}
public record Declined(String reason) implements PaymentResult {}
public record Pending(String retryToken) implements PaymentResult {}

public String formatOutcome(PaymentResult result) {
    return switch (result) {
        case Approved(var code)    -> "Paid (auth=" + code + ")";
        case Declined(var reason)  -> "Rejected: " + reason;
        case Pending(var token)    -> "Processing (token=" + token + ")";
    };
}
```
*Impact:* Compiler-checked exhaustiveness eliminates `default` fallback bugs; immutable `record`s remove Lombok boilerplate and improve thread safety; Virtual Threads let simple synchronous JDBC/HTTP code scale to tens of thousands of concurrent connections without WebFlux complexity.

---

#### Q19: What real-world challenges occur when migrating a codebase to a newer Java LTS (e.g., Java 8 ➔ 17/21)?
**A:**
1. **Strong JPMS Encapsulation (JDK 17):** Reflective access to `java.base` internals (`sun.misc.*`, `java.lang.reflect.AccessibleObject.setAccessible` on JDK classes) fails with `InaccessibleObjectException`. Upgrade reflection-heavy libraries (Jackson, Hibernate, ByteBuddy, Mockito) or apply scoped `--add-opens` flags temporarily.
2. **Removed APIs & GCs:** Removed `sun.misc.BASE64Encoder`, JAXB/JAX-WS (`javax.xml.bind` moved to external Jakarta deps), Nashorn JS engine, `CMS` GC (replaced by G1/ZGC), legacy flags (`-XX:PermSize`, `-XX:+UseConcMarkSweepGC` cause JVM startup failure).
3. **Ecosystem Jump (`javax.*` ➔ `jakarta.*`):** Migrating to Java 17/21 typically pairs with **Spring Boot 3.x**, requiring full namespace migration from `javax.servlet`/`javax.persistence`/`javax.validation` to `jakarta.*` across code and third-party starters (use **OpenRewrite** for automated refactoring).
4. **Compiler & Build Tooling:** Upgrade Maven/Gradle plugins, Lombok (version mismatch breaks `javac` AST internals), JaCoCo, and SpotBugs.
5. **Subtle Runtime Changes:** Default charset became **UTF-8** in JDK 18 (JEP 400); `Locale` data switched to CLDR (formatting quirks for dates/currencies); stricter TLS 1.3 defaults may break legacy downstream endpoints; container awareness (`-XX:MaxRAMPercentage=75.0`) changed default heap sizing inside Docker/Kubernetes.

---

#### Spring Boot: File Uploads, Config, Secrets, Auditing & Jackson

#### Q20: How do you design and implement a production-ready file upload REST endpoint in Spring Boot?
**A:** In Spring Boot MVC, `StandardServletMultipartResolver` parses `multipart/form-data` payloads into `MultipartFile` abstractions.

**Production Architecture Choice:**
* **Small/Medium Files (e.g., < 10–25 MB) requiring immediate server-side scanning/validation:** Stream via Spring Boot (`MultipartFile.getInputStream()`) straight to object storage (S3/GCS/Azure Blob) — never buffer entire files as `byte[]` in heap memory (`file.getBytes()` causes OOM under concurrent uploads).
* **Large Files (50 MB – multi-GB):** **Bypass the Spring Boot JVM entirely** using **Pre-Signed S3 URLs**. The backend authenticates the user and issues a short-lived signed `PUT` URL; the browser uploads directly to S3, freeing Tomcat worker threads and ingress bandwidth.

```java
@RestController
@RequestMapping("/api/v1/documents")
public class DocumentUploadController {

    private static final long MAX_BYTES = 10L * 1024 * 1024; // 10 MB
    private static final Set<String> ALLOWED_TYPES = Set.of("application/pdf", "image/png");
    private final DocumentStorageService storageService;

    public DocumentUploadController(DocumentStorageService storageService) {
        this.storageService = storageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResponse> upload(
            @RequestPart("file") MultipartFile file) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("File must be between 1 byte and 10 MB");
        }
        // Security: never trust originalFilename (path traversal risk: "../../etc/passwd")
        // or the client-supplied Content-Type header alone; inspect magic bytes (e.g., Apache Tika).
        String detectedType = storageService.detectMimeType(file);
        if (!ALLOWED_TYPES.contains(detectedType)) {
            return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).build();
        }
        String storageKey = UUID.randomUUID() + (detectedType.equals("application/pdf") ? ".pdf" : ".png");
        try (InputStream in = file.getInputStream()) {
            storageService.streamToObjectStore(storageKey, in, file.getSize(), detectedType);
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UploadResponse(storageKey, detectedType, file.getSize()));
    }

    public record UploadResponse(String storageKey, String contentType, long sizeBytes) {}
}
```

Key `application.yml` configuration:
```yaml
spring:
  servlet:
    multipart:
      enabled: true
      max-file-size: 10MB
      max-request-size: 12MB
      file-size-threshold: 1MB   # Spill to temp disk above 1 MB to protect JVM heap
```

---

#### Q21: How do you handle exceptions when a file upload fails in Spring Boot?
**A:** *(General `@RestControllerAdvice` usage is covered in Section 3 above; below are the upload-specific failure modes.)*

```java
@RestControllerAdvice
public class FileUploadExceptionHandler {

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ProblemDetail> handleSizeExceeded(MaxUploadSizeExceededException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.PAYLOAD_TOO_LARGE, // 413
                "Uploaded file exceeds the maximum allowed size of 10 MB.");
        problem.setTitle("File Too Large");
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(problem);
    }

    @ExceptionHandler({MultipartException.class, MissingServletRequestPartException.class})
    public ResponseEntity<ProblemDetail> handleInvalidMultipart(Exception ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, // 400
                "Request must be valid multipart/form-data containing a 'file' part.");
        problem.setTitle("Malformed Upload Request");
        return ResponseEntity.badRequest().body(problem);
    }
}
```

**Classic Production Gotcha — Tomcat `max-swallow-size`:**
By default, embedded Tomcat sets `server.tomcat.max-swallow-size=2MB`. When a client uploads a 50 MB file against a 10 MB Spring limit, Tomcat may **abort the TCP connection (`ERR_CONNECTION_RESET`)** before Spring MVC can finish sending your clean HTTP `413` JSON response. Configure `server.tomcat.max-swallow-size: -1` (or enforce size limits cleanly at NGINX/API Gateway with `client_max_body_size 12m;` so oversized traffic never reaches the JVM). Also ensure temp upload directories (`java.io.tmpdir`) are monitored for disk exhaustion when requests disconnect mid-stream.

---

#### Q22: How do you externalize configuration and manage properties across environments (`dev`, `test`, `prod`)?
**A:** Follow the **12-Factor App** principle: build **one immutable container image** and inject environment-specific configuration at runtime via externalized sources — never rebuild separate JARs per environment.

**Spring Boot Property Precedence (highest wins):**
1. Command-line arguments (`--server.port=8081`)
2. `SPRING_APPLICATION_JSON` environment/system variable
3. OS Environment Variables (`SPRING_DATASOURCE_URL` via Spring Boot **relaxed binding**)
4. External `application-{profile}.yml` / `application.yml` outside the JAR (`--spring.config.additional-location` or `spring.config.import`)
5. Packaged `application-{profile}.yml` and `application.yml` inside `src/main/resources`

**Modern Multi-Document YAML (Spring Boot 2.4+ / 3.x):**
```yaml
# application.yml — shared defaults + profile-specific blocks in one file
spring:
  application:
    name: order-service
---
spring:
  config:
    activate:
      on-profile: dev
  datasource:
    url: jdbc:postgresql://localhost:5432/orders_dev
---
spring:
  config:
    activate:
      on-profile: prod
  datasource:
    url: ${DB_URL}
  jpa:
    open-in-view: false
```
*Note:* Use `spring.profiles.group.<name>` to compose multiple orthogonal profiles (e.g., `prod: [aws, json-logging, strict-security]`) and activate them via `SPRING_PROFILES_ACTIVE=prod`. For centralized fleet configuration across dozens of microservices, use Spring Cloud Config Server or Kubernetes `ConfigMap`s.

---

#### Q23: How do you manage, store, and securely access database passwords and API keys at runtime in Spring Boot?
**A:** **Hard rule:** Never commit secrets (passwords, private keys, API tokens) to Git, `application-prod.yml`, or Docker image layers.

**Layered Production Strategy:**
1. **Secret Storage:** Use a dedicated secret manager with encryption at rest (KMS), audit logging, and RBAC — **HashiCorp Vault**, **AWS Secrets Manager**, or **Azure Key Vault**. Avoid plain Base64 Kubernetes `Secret`s without etcd encryption or External Secrets Operator (ESO).
2. **Zero Static Bootstrap Credentials:** Authenticate the pod/service to the secret manager using workload identity — **AWS IAM Roles for Service Accounts (IRSA)**, **GCP Workload Identity**, or Vault **Kubernetes Auth** — never store a static Vault token or AWS access key in env vars.
3. **Runtime Injection:** Use Spring Boot's native `spring.config.import` integration (e.g., Spring Cloud AWS / Spring Cloud Vault):
   ```yaml
   spring:
     config:
       import: "optional:vault://secret/data/order-service/prod"
   ```
   Vault can even issue **dynamic, short-lived database credentials** with automatic TTL leases (e.g., 1-hour passwords rotated per instance), drastically reducing blast radius if leaked.
4. **Zero-Leak Runtime Hygiene:**
   * Keep Actuator `/actuator/env` and `/actuator/configprops` **disabled or restricted** (never exposed publicly; note Spring Boot 3 masks values by default unless `show-values: always` is set).
   * Never log `@ConfigurationProperties` objects containing secrets (`toString()` must redact sensitive fields — override `toString()` on Java `record`s holding API keys).
   * For zero-downtime password rotation, refresh credentials with `@RefreshScope` or a rotating `DataSource` pool listener rather than requiring manual restarts.

---

#### Q24: How does Spring Boot support data auditing (and full historical change tracking)?
**A:** *(Candidate explicitly missed this question.)*

There are **two distinct tiers** of auditing in Spring Boot:

**Tier 1: Entity Metadata Auditing (Who & When — Built-in Spring Data JPA)**
Enable auditing once on a configuration class and supply an `AuditorAware<String>` wired to `SecurityContextHolder`:

```java
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class JpaAuditingConfig {

    @Bean
    public AuditorAware<String> auditorProvider() {
        return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())
                .filter(Authentication::isAuthenticated)
                .map(Authentication::getName)
                .or(() -> Optional.of("SYSTEM")); // fallback for scheduled/async jobs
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

> **Critical Production Trap:** `AuditingEntityListener` relies on **JPA lifecycle callbacks (`@PrePersist` / `@PreUpdate`)**. Bulk JPQL (`@Modifying @Query("UPDATE ...")`) or native SQL queries **completely bypass** Hibernate's persistence context, leaving `updated_at` and `updated_by` stale! For guaranteed auditability regardless of write path, back timestamps with database triggers or explicit columns inside bulk queries.

**Tier 2: Full Row-Level Revision History (Old Value vs. New Value)**
When compliance (banking/healthcare/SOX) requires seeing *what* changed on every revision, add **Hibernate Envers** (`@Audited` on entities), which automatically writes immutable snapshots to companion `<table>_AUD` and `REVINFO` tables within the same ACID transaction — or stream database WAL changes via **Debezium CDC** into an append-only audit store.

---

#### Q25: How do you customize JSON serialization and deserialization with Jackson in Spring Boot?
**A:** Spring Boot auto-configures a shared Jackson `ObjectMapper` via `JacksonAutoConfiguration`. Customization works at three progressively deeper levels:

1. **Field/Class Annotations (Declarative):**
   * `@JsonInclude(JsonInclude.Include.NON_NULL)`: Omit `null` fields from responses.
   * `@JsonProperty("order_id")`: Rename JSON key (or `@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)`).
   * `@JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")`: Format dates/timestamps (or configure `spring.jackson.serialization.write-dates-as-timestamps: false` globally).
   * `@JsonIgnore` / `@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)`: Never serialize password hashes back in responses while allowing deserialization on input.
   * `@JsonIgnoreProperties(ignoreUnknown = true)`: Tolerate additive fields from evolving upstream APIs.

2. **Custom `JsonSerializer<T>` / `JsonDeserializer<T>` with `@JsonComponent`:**
   Annotating a component with `@JsonComponent` lets Spring Boot **auto-register** it on the managed `ObjectMapper` without manually wiring modules:

   ```java
   @JsonComponent
   public class MaskedEmailSerializer extends JsonSerializer<String> {
       @Override
       public void serialize(String value, JsonGenerator gen, SerializerProvider serializers)
               throws IOException {
           if (value == null || !value.contains("@")) {
               gen.writeNull();
               return;
           }
           int at = value.indexOf('@');
           String masked = value.charAt(0) + "***" + value.substring(at);
           gen.writeString(masked);
       }
   }
   ```
   *(Apply selectively with `@JsonSerialize(using = MaskedEmailSerializer.class)` on the specific DTO field rather than globally registering for every `String`.)*

3. **Global Builder Customization (Never Replace `ObjectMapper` Blindly!):**
   Defining your own `@Bean public ObjectMapper objectMapper()` triggers `@ConditionalOnMissingBean` and **disables Spring Boot's auto-configuration**, silently stripping `JavaTimeModule`, `ParameterNamesModule`, and every `spring.jackson.*` property in `application.yml`. Instead, register a `Jackson2ObjectMapperBuilderCustomizer`:

   ```java
   @Bean
   public Jackson2ObjectMapperBuilderCustomizer jsonCustomizer() {
       return builder -> builder
               .serializationInclusion(JsonInclude.Include.NON_NULL)
               .featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)
               .featuresToDisable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
   }
   ```

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Tech Mahindra Java Interviews

When interviewers at Tech Mahindra (and enterprise banking/telecom client panels they staff for) ask about **Core Java, Concurrency, JVM, and Spring Boot**, they rarely stop at textbook syntax. They test whether you can reason about **under-the-hood JVM/Spring mechanics, production failure modes under load, and safe operational defaults**.

### 1. The Four-Step "Senior Framing" Strategy

Before jumping into annotations or code, anchor your answer with these four principal constraints:

1. **State the Core Physical Invariant:**
   * *"State what must remain true under all interleavings or failures — e.g., happens-before visibility across CPU caches, single-path lock ordering to break circular wait, zero heap buffering of unbounded multipart uploads, or zero secrets baked into Git/container layers."*
2. **Quantify the Hardware / Capacity Physics:**
   * *"Ground claims in numbers: 64-bit object headers (12 bytes with compressed OOPs), `ArrayList` contiguous L1/L2 cache lines vs. `LinkedList` pointer chasing, HikariCP sizing (`2 × cores + spindles`), and Tomcat worker threads under Little's Law (`L = λ × W`)."*
3. **Highlight Partial Degradation & Failure Boundaries:**
   * *"Call out what breaks first in production: Virtual Thread pinning on `synchronized`, Tomcat `max-swallow-size` dropping TCP connections before HTTP `413` responses, bulk JPQL bypassing `@LastModifiedDate`, or `ThreadLocal` retaining strong values on pooled threads."*
4. **Address Day-2 Operations & Observability:**
   * *"Mention how you verify and operate it: `jcmd <pid> Thread.print` for deadlocks, JFR/`-XX:+HeapDumpOnOutOfMemoryError` for leaks, Vault dynamic DB credential leases for zero-downtime rotation, and Actuator endpoint hardening."*

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Marking a field `final` makes it completely immutable and thread-safe, right?"
* **Junior/Mid Answer:** *"Yes, `final` prevents any modification, so putting `final` on a `List` or `Map` makes it immutable and safe across threads."*
* **Principal Rebuttal:**
  > *"`final` only freezes the **reference slot** (plus grants JMM constructor freeze guarantees for safe publication). If the target object is mutable (`new ArrayList<>()`), callers can freely mutate its internal elements without synchronization and corrupt state. Furthermore, `public static final` primitives and `String` literals are **inlined into caller bytecode** at compile time (`ConstantValue` attribute) — changing the constant later without recompiling dependents silently leaves stale values in production. Use `List.of()` or Java `record`s with defensive copies for true deep immutability."*

#### Trap 2: "If our service runs out of heap memory, can we call `System.gc()` periodically to prevent leaks?"
* **Junior/Mid Answer:** *"Yes, calling `System.gc()` forces cleanup of unused objects and helps stop memory leaks from happening."*
* **Principal Rebuttal:**
  > *"Two misconceptions in one. First, `System.gc()` cannot collect objects that are still **strongly reachable from a GC Root** (like unbounded `static` caches or unremoved `ThreadLocal` values on Tomcat worker threads) — it simply burns CPU scanning live objects. Second, it is only a hint that frequently triggers an unscheduled **STW Full GC**, destroying p99 latency unless `-XX:+ExplicitGCInvokesConcurrent` or `-XX:+DisableExplicitGC` is set. Fix leaks by capturing heap dumps / JFR old-object samples, tracing dominator trees to the retaining GC Root, and bounding caches with Caffeine."*

#### Trap 3: "I replaced `HashMap` with `Collections.synchronizedMap()`, so my caching logic is now thread-safe and fast."
* **Junior/Mid Answer:** *"Yes, every method on a synchronized map is locked, so concurrent reads and writes are completely safe."*
* **Principal Rebuttal:**
  > *"Two production bugs happen immediately. First, **compound check-then-act sequences** (`if (!map.containsKey(k)) map.put(k, compute())`) release the mutex between calls, causing race conditions and duplicate writes. Second, iteration requires manually synchronizing on the map reference or it throws `ConcurrentModificationException`, stalling **all readers** behind a single global mutex. Use **`ConcurrentHashMap`** with atomic `computeIfAbsent()`/`merge()` (lock-free reads + CAS + per-bin `synchronized`) — and note that in Java 21, never perform blocking I/O inside `computeIfAbsent` or `synchronized` blocks on Virtual Threads because it pins the carrier thread."*

#### Trap 4: "We added `@RestControllerAdvice` for `MaxUploadSizeExceededException`, so oversized uploads always return a clean JSON `413`."
* **Junior/Mid Answer:** *"Yes, Spring catches the exception globally and sends HTTP 413 Payload Too Large."*
* **Principal Rebuttal:**
  > *"In production behind embedded Tomcat, clients often see a **TCP connection reset (`ERR_CONNECTION_RESET`)** instead of your JSON `413`. Tomcat's `server.tomcat.max-swallow-size` defaults to **2 MB** — when an oversized stream exceeds that, Tomcat aborts the socket before Spring MVC can write the HTTP response. Fix it by terminating size limits at the API Gateway/NGINX (`client_max_body_size`), streaming large files directly from the browser to **S3 via pre-signed URLs** (keeping JVM heap and Tomcat threads idle), and sanitizing filenames/magic bytes rather than trusting `originalFilename` or `Content-Type`."*

#### Trap 5: "We enabled `@EnableJpaAuditing` and customized Jackson by declaring `@Bean ObjectMapper`, so auditing and date formatting work everywhere."
* **Junior/Mid Answer:** *"Yes, `@LastModifiedDate` updates on every SQL update and our custom `ObjectMapper` bean cleanly overrides Spring's defaults."*
* **Principal Rebuttal:**
  > *"Both introduce silent bugs. First, `AuditingEntityListener` runs strictly inside **JPA entity lifecycle callbacks (`@PrePersist`/`@PreUpdate`)** — any bulk JPQL (`@Modifying @Query("UPDATE ...")`) or native query **bypasses it completely**, leaving audit timestamps stale (use DB triggers or explicit columns for bulk writes, and Hibernate Envers for full `_AUD` history). Second, defining your own `@Bean ObjectMapper` disables Spring Boot's auto-configuration via `@ConditionalOnMissingBean`, silently dropping `JavaTimeModule` and all `spring.jackson.*` YAML properties. Always use **`Jackson2ObjectMapperBuilderCustomizer`** or `@JsonComponent` instead."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`final` Keyword** | *"Prevents changing a variable, overriding a method, or extending a class."* | Distinguishes reference vs. state immutability, `ConstantValue` compile-time inlining, JMM constructor freeze barrier, and JIT devirtualization. |
| **ClassLoader Hierarchy** | *"Bootstrap, Extension, Application."* | Explains Parent Delegation flow, JDK 9+ `PlatformClassLoader`, `(Name, ClassLoader)` runtime identity, and how Tomcat/JDBC (TCCL) intentionally invert delegation. |
| **Synchronized vs. Concurrent** | *"`ConcurrentHashMap` is faster than `synchronizedMap`."* | Compares global mutex + compound-action races + fail-fast iterators vs. CAS + per-bin `synchronized` + weakly consistent iterators + `computeIfAbsent` atomicity. |
| **JMM & Happens-Before** | *"`volatile` reads from main memory."* | Explains CPU store buffers, MESI cache coherence, `LoadLoad`/`StoreStore`/`StoreLoad` barriers, JLS §17.4.5 transitivity, and piggybacking publication. |
| **Alternatives to `synchronized`** | *"Not sure / maybe `Lock`."* | Matches `ReentrantLock` (Virtual-Thread safe, `tryLock`, fairness), `StampedLock` (optimistic reads), `LongAdder` (striped cells), and `Semaphore` to exact contention profiles. |
| **File Uploads** | *"Accept `MultipartFile` and call `getBytes()` to save it."* | Streams via `getInputStream()` with `file-size-threshold`, uses S3 pre-signed URLs for large files, checks magic bytes + UUID keys, and handles Tomcat `max-swallow-size`. |
| **Secrets Management** | *"Store encrypted passwords in `application-prod.yml`."* | Uses Vault / AWS Secrets Manager with IRSA/Workload Identity, `spring.config.import`, dynamic short-lived DB leases, and Actuator `/env` hardening. |
| **Data Auditing & Jackson** | *"Use `@LastModifiedDate` and declare a custom `@Bean ObjectMapper`."* | Calls out bulk JPQL bypass, Hibernate Envers `_AUD` tables, `Jackson2ObjectMapperBuilderCustomizer`, and `@JsonComponent` auto-registration. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping JVM internals, concurrency, Spring Boot, and interview guides so shared concepts remain single-source-of-truth:

- [Garbage Collection: Lifecycle, Algorithms & STW](/technical-knowledge/java/java-gc)
- [Java ClassLoaders Delegation & Metaspace Internals](/technical-knowledge/java/java-classloaders-metaspace)
- [Java Collections Framework: Deep Dive](/technical-knowledge/java/java-collections)
- [Java Memory Model, Happens-Before & Race Conditions](/technical-knowledge/java/java-jmm-memory-model)
- [Java Locks & Synchronization](/technical-knowledge/java/java-locks)
- [Virtual Threads (Project Loom)](/technical-knowledge/java/java-virtual-threads)
- [Spring Boot — Internals & Architecture](/technical-knowledge/spring/spring-boot-internals)
- [Spring Data JPA — Complete Guide](/technical-knowledge/spring/spring-data-jpa)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
