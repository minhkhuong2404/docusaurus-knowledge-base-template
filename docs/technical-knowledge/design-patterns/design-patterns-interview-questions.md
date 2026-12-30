---
id: design-patterns-interview-questions
title: "50+ Java Design Patterns Interview Questions and Answers with Examples"
description: "Comprehensive principal-level Q&A summary of '50+ Java Design Patterns Interview Questions and Answers with Examples' from GenZ Career."
tags:
  - design-patterns
  - java
  - oop
  - interview-questions
---

# 50+ Java Design Patterns Interview Questions and Answers with Examples

This guide is a principal-engineer-level distillation of every question, follow-up, and production scenario covered in **50+ Java Design Patterns Interview Questions and Answers with Examples** by GenZ Career (`@genz-career`, Duration: 46m). Using a running food-delivery application domain (`OrderService`, `CartService`, `PaymentService`, `DeliverySettings`), it concentrates on the five GoF patterns that account for the vast majority of Java and Spring Boot interviews—Singleton, Factory, Builder, Strategy, and Observer—upgraded with JVM bytecode, Java Memory Model (JMM), Spring proxy, HikariCP, and distributed-systems mechanics.

| Section | Focus Area | Question Range | Total Q&As | Core Production Mechanics |
| :--- | :--- | :--- | :---: | :--- |
| **1. Singleton** | Creational — Single Instance | Q1–Q16 | 16 | JMM `volatile` barriers, `<clinit>` lock, reflection/serialization hardening, HikariCP sizing, cluster-wide uniqueness |
| **2. Factory & Abstract Factory** | Creational — Object Selection | Q17–Q27 | 11 | Spring `Map<String, T>` DI dispatch, `@Profile` isolation, `Integer` flyweight cache, boundary validation |
| **3. Builder** | Creational — Complex Assembly | Q28–Q36 | 9 | Immutability invariants, Lombok `@Builder` / `@Singular` / `toBuilder`, Java `record` synergy, step-builder type safety |
| **4. Strategy** | Behavioral — Interchangeable Logic | Q37–Q48 | 12 | `invokedynamic` lambdas, OCP/DIP, canary routing, gateway failover idempotency, Parameter Object |
| **5. Observer** | Behavioral — Event Decoupling | Q49–Q58 | 10 | `@TransactionalEventListener`, `@Async` bounded executors, `CopyOnWriteArrayList`, lapsed-listener leaks, Kafka Pub/Sub |
| **6. Cross-Pattern & Meta** | Spring Internals & Review | Q59–Q62 | 4 | Spring CGLIB/JDK proxy usage, YAGNI PR reviews, Problem–Pattern–Benefit storytelling |

---

## 1. Singleton Pattern

### Q1: What is the Singleton design pattern, and what problem does it solve?

The Singleton pattern restricts a class to a **single instance per classloader (and effectively per JVM)** and exposes a single global access point (conventionally `getInstance()`).

In the food-delivery app example, `DeliverySettings` loads delivery charges from configuration. If `OrderService`, `CartService`, and `PaymentService` each call `new DeliverySettings()`, three independent heap objects exist: mutating one leaves the other two stale, wastes file/network I/O, and breaks consistency. Making the constructor `private` and serving a single instance prevents divergent in-memory state.

**Under-the-hood nuance:** In Java, instance uniqueness is actually scoped to the **`(ClassLoader, ClassName)` pair**, not the entire host or cluster. In containers with child-first or OSGi/WAR classloaders, loading the same class bytes through two classloaders yields two distinct `static` fields and therefore two Singleton instances.

---

### Q2: What is the difference between the GoF Singleton pattern and a Spring Singleton bean?

| Dimension | GoF Singleton Pattern | Spring Singleton Bean (`@Scope("singleton")`) |
| :--- | :--- | :--- |
| **Uniqueness Scope** | One instance per `ClassLoader` per class | One instance per `ApplicationContext` per **bean ID** |
| **Enforcement Mechanism** | `private` constructor + `static` accessor | IoC container (`DefaultSingletonBeanRegistry`) caching instances in `ConcurrentHashMap` |
| **Direct `new` Call** | Prevented at compile time (`private` constructor) | Still allowed—normal classes have `public` constructors |
| **Multiple Instances of Same Class** | Disallowed by design | Trivial: declare two `@Bean` methods returning the same class with different bean names |
| **Testability & Mocking** | Hard (global mutable state, static coupling) | Easy (constructor injection, mock substitution) |
| **Proxy / AOP Support** | None natively | Full JDK dynamic proxy / CGLIB subclass proxy wrapping |

**Under-the-hood nuance:** In a `@Configuration` class (`proxyBeanMethods = true`, the default), Spring generates a **CGLIB subclass proxy** that intercepts inter-`@Bean` method calls and looks up the existing bean in `BeanFactory` instead of executing `new` twice.

---

### Q3: Is a Spring Singleton bean thread-safe?

**No.** Spring guarantees only that one shared reference is injected into dependents; it adds **zero synchronization** around the bean's mutable fields.

Multiple Tomcat/Jetty worker threads (or virtual threads) concurrently invoke the same controller, service, or repository bean. Any mutable instance field (e.g., `private int discount;`, `private SimpleDateFormat formatter;`, or a plain `HashMap`) introduces data races, lost updates, or corrupted internal structures.

```java
// UNSAFE: mutable request state on a singleton bean
@Service
public class BadPriceService {
    private BigDecimal lastTotal = BigDecimal.ZERO; // Data race across HTTP threads
}

// SAFE: stateless bean; request state lives on the thread stack (or in immutable records)
@Service
public class PriceService {
    public BigDecimal calculateTotal(List<BigDecimal> items) {
        return items.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
```

**Production rule:** Keep Spring singleton beans strictly stateless or hold only immutable / thread-safe collaborators (`ConcurrentHashMap`, `AtomicLong`, `DateTimeFormatter`, `volatile` immutable snapshots).

---

### Q4: You stored user data in a Singleton in memory, and after every restart all data disappears. Why?

A Singleton instance lives strictly on the **JVM heap** of a single OS process. On restart, deployment, OOM kill, or Kubernetes pod eviction, the process virtual address space is reclaimed and a brand-new JVM boots with an empty heap and fresh Singleton instance.

**Architectural principle:** A Singleton is an **object lifecycle pattern**, not a durability layer. Persist authoritative state in a durable store (e.g., PostgreSQL with WAL/MVCC or Redis with AOF persistence for shared ephemeral state). Treat in-memory Singleton maps strictly as **read-through / rebuildable caches** bounded by size and TTL (e.g., Caffeine) to avoid `OutOfMemoryError`.

---

### Q5: What are the six ways to implement a Singleton in Java?

| Implementation | Lazy? | Thread-Safe? | Reflection Safe? | Serialization Safe? | Read Path Cost | Best Use Case |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **1. Eager Initialization** | No | Yes | No | No | Zero lock (direct field load) | Lightweight, always-needed config |
| **2. Naive Lazy Initialization** | Yes | **No** | No | No | Unsynchronized null check | Single-threaded toys only (avoid in prod) |
| **3. Synchronized Method** | Yes | Yes | No | No | Monitor enter/exit on **every** call | Legacy/low-QPS code (avoid on hot path) |
| **4. Double-Checked Locking (DCL)** | Yes | Yes (with `volatile`) | Guard needed | `readResolve()` needed | `volatile` load (nearly free on x86) | Lazy + parameterized/complex init |
| **5. Bill Pugh Static Holder** | Yes | Yes | Guard needed | `readResolve()` needed | Plain static field load after init | Cleanest lazy class-based Singleton |
| **6. Single-Element `enum`** | No* | Yes | **Yes** | **Yes** | Plain static field load | **Best default in plain Java** |

*\*An `enum` constant is initialized lazily on first active reference to the `enum` type itself.*

```java
// 1. Eager (thread-safe via JVM <clinit> class initialization lock)
public final class EagerSettings {
    private static final EagerSettings INSTANCE = new EagerSettings();
    private EagerSettings() {}
    public static EagerSettings getInstance() { return INSTANCE; }
}

// 4. Double-Checked Locking (volatile is MANDATORY)
public final class DclSettings {
    private static volatile DclSettings instance;
    private DclSettings() {
        if (instance != null) {
            throw new IllegalStateException("Singleton already initialized");
        }
    }
    public static DclSettings getInstance() {
        DclSettings local = instance; // single volatile read on hot path
        if (local == null) {
            synchronized (DclSettings.class) {
                local = instance;
                if (local == null) {
                    local = new DclSettings();
                    instance = local;
                }
            }
        }
        return local;
    }
}

// 5. Bill Pugh Holder (lazy + lock-free reads via JLS §12.4.2 <clinit> lock)
public final class HolderSettings {
    private HolderSettings() {}
    private static final class Holder {
        private static final HolderSettings INSTANCE = new HolderSettings();
    }
    public static HolderSettings getInstance() { return Holder.INSTANCE; }
}

// 6. Enum Singleton (immune to reflection and serialization by JVM spec)
public enum DeliverySettingsEnum {
    INSTANCE;
    private volatile BigDecimal baseCharge = new BigDecimal("49.00");
    public BigDecimal getBaseCharge() { return baseCharge; }
    public void updateBaseCharge(BigDecimal updated) { this.baseCharge = updated; }
}
```

**Why Bill Pugh works:** Under JLS §12.4.2, the JVM does not load and initialize `Holder` until `getInstance()` references `Holder.INSTANCE`. Class initialization (`<clinit>`) is guaranteed by the JVM to be serialized across threads with a happens-before edge for all subsequent readers—zero explicit `synchronized` overhead after initialization.

**Enum limitation:** An `enum` implicitly extends `java.lang.Enum`, so it cannot extend another superclass (though it *can* implement interfaces).

---

### Q6: If a Singleton has a `private` constructor, can someone still create a second instance?

**Yes**, for normal class-based Singletons—via at least three mechanisms:
1. **Reflection:** Calling `Constructor#setAccessible(true)` bypasses compile-time `private` visibility (unless blocked by JPMS strong encapsulation in Java 17+ for non-opened modules).
2. **Serialization / Deserialization:** `ObjectInputStream#readObject()` allocates a brand-new heap instance via internal reflection (`sun.reflect.ReflectionFactory`), ignoring the `private` constructor.
3. **Cloning (`Cloneable`):** If the Singleton or a superclass implements `Cloneable`, calling `clone()` performs a native shallow copy without invoking the constructor.

For a single-element **`enum`**, neither reflection nor deserialization can create a second instance: `Constructor.newInstance()` explicitly throws `IllegalArgumentException("Cannot reflectively create enum objects")`, and `ObjectInputStream` resolves enum constants by name via `Enum.valueOf()`.

---

### Q7: How do you prevent Reflection, Serialization, and Cloning from breaking a Singleton?

1. **Reflection guard:** Track initialization state inside the constructor (throw if already constructed). Note that an attacker who calls reflection *before* the first `getInstance()` can still beat an eagerless check unless guarded with an `AtomicBoolean` or static initialization.
2. **Serialization guard:** Implement `private Object readResolve()` returning the canonical instance so deserialized duplicates are discarded immediately for GC.
3. **Cloning guard:** Override `clone()` to throw `CloneNotSupportedException`.
4. **Preferred approach:** Use a single-element `enum` when inheritance is not required.

```java
public final class HardenedSettings implements Serializable, Cloneable {
    @Serial
    private static final long serialVersionUID = 1L;
    private static final HardenedSettings INSTANCE = new HardenedSettings();

    private HardenedSettings() {
        if (INSTANCE != null) {
            throw new IllegalStateException("Use getInstance() instead of reflection");
        }
    }

    public static HardenedSettings getInstance() { return INSTANCE; }

    @Serial
    private Object readResolve() { return INSTANCE; }

    @Override
    protected Object clone() throws CloneNotSupportedException {
        throw new CloneNotSupportedException("Singleton cannot be cloned");
    }
}
```

---

### Q8: During load testing, a lazy Singleton `ProductCatalogCache` logged its constructor executing twice. Why?

That is a classic **check-then-act race condition** under concurrent thread scheduling:
1. Thread A evaluates `if (instance == null)` → `true` and is preempted by the OS scheduler before completing construction.
2. Thread B enters `getInstance()`, also sees `instance == null` → `true`, constructs object #1, and assigns `instance`.
3. Thread A resumes and constructs object #2, overwriting `instance`.

In low-concurrency unit tests, threads rarely overlap on the few-nanosecond window between check and assignment. Under load (dozens of cold-start requests arriving simultaneously), the bug triggers deterministically.

**Fix:** Switch to **Bill Pugh Holder**, **Enum**, or **Double-Checked Locking with `volatile`**.

---

### Q9: In Double-Checked Locking (DCL), why is `volatile` mandatory?

Object creation (`instance = new DclSettings()`) looks atomic in Java source, but compiles into **three distinct bytecode/machine steps**:
1. Allocate heap memory (`new`).
2. Invoke `<init>` constructor to initialize fields (`invokespecial`).
3. Store the reference into the static field (`putstatic`).

Without `volatile`, the JIT compiler (C2) and CPU store buffers are legally permitted (under the JMM "as-if-serial" rule for a single thread) to **reorder steps 2 and 3**.
- Thread A executes step 1 (allocate) and step 3 (write non-null reference to `instance`) **before** step 2 finishes initializing fields.
- Thread B performs the outer unlocked read `if (instance == null)`, sees a **non-null reference**, skips `synchronized`, and reads a **partially constructed object** with default `0`/`null`/`false` fields.

Adding `volatile` establishes a **happens-before edge** via JMM memory barriers:
- A **StoreStore** barrier before the `volatile` write prevents constructor writes from floating past the reference publication.
- A **StoreLoad** barrier after the `volatile` write (on x86-64, typically `lock addl $0x0, (%rsp)`) ensures visibility across CPU cores.
- A **LoadLoad** barrier on the reader side prevents field reads from reordering before the `volatile` reference load.

Also note the local variable optimization `DclSettings local = instance;` shown in Q5: it performs **one** volatile read instead of two on the fast path, avoiding an unnecessary memory-fence penalty.

---

### Q10: Among all Singleton implementations, which one is the best choice?

- **In plain Java:** Single-element **`enum`** is the safest default—thread-safe via `<clinit>`, immune to reflection and serialization attacks, minimal boilerplate. Use **Bill Pugh Holder** only when the Singleton must extend a base class or when strict laziness relative to other static constants in the same class is required.
- **In Spring Boot:** Don't hand-roll a GoF Singleton at all—declare a `@Service`/`@Component`/`@Bean`. Let the IoC container manage lifecycle, dependency injection, graceful shutdown (`@PreDestroy`), AOP proxies, and test mocking.

---

### Q11: A banking app runs on 3 servers and uses a Singleton to generate transaction reference numbers, producing duplicates. Why?

Because a Singleton guarantees **one instance per JVM**, not one per distributed system. With 3 pods/servers, there are **3 independent JVMs**, 3 heaps, and 3 local counters—each happily emitting `TXN-1001` simultaneously.

**Production solutions:**
- **Database Sequence (strongly ordered, single source of truth):** PostgreSQL `CREATE SEQUENCE txn_ref_seq CACHE 100;` (note: `CACHE` trades strict gaplessness across node crashes for massive throughput—each JVM allocates blocks of 100 IDs in memory without hitting a WAL fsync per ID).
- **Snowflake / TSID (64-bit time-sortable, coordination-free):** Combines timestamp + worker/node ID + local sequence. Works across regions with low latency; watch out for **NTP clock skew** (freeze or alert on backward clock jumps).
- **UUIDv7 (128-bit time-ordered):** Ideal for B+Tree index locality (avoids the random page-split amplification of UUIDv4).

---

### Q12: Can you fix the multi-server duplicate reference number problem using `synchronized`?

**No.** Java's `synchronized` keyword compiles to `monitorenter` / `monitorexit` bytecodes that lock an object's **mark word / OS mutex strictly inside a single JVM process**. It has zero visibility into peer JVMs running on other hosts or containers.

Distributed mutual exclusion requires an external coordinator (database sequence, Redis atomic `INCR`, or consensus-backed lease like etcd/ZooKeeper with **fencing tokens** to survive GC pauses and split-brain partitions).

---

### Q13: Why use a Singleton when you can just write a utility class with `static` methods?

| Criterion | Utility Class (`static` Methods) | Singleton Object |
| :--- | :--- | :--- |
| **Implements Interfaces / Polymorphism** | No | **Yes** — injectable, swappable at runtime |
| **Unit Testing / Mocking** | Awkward (requires bytecode mocking like Mockito-inline) | **Easy** — inject mock/stub via interface |
| **Lazy Initialization** | Only at class init | **Yes** (Holder / DCL) |
| **Stateful Lifecycle & Inheritance** | Global static fields only; cannot override methods | Full OOP encapsulation, inheritance, `@PreDestroy` |
| **Best Fit** | Pure, stateless helpers (`Math.max`, `DateTimeUtils`) | Shared stateful resources, strategies, config snapshots, pools |

---

### Q14: A hospital app wraps a single JDBC `Connection` in a Singleton. Under load, APIs stall and queries fail. Why?

Two physical failure modes collide:
1. **Protocol & thread-safety bottleneck:** A single TCP socket carries one active JDBC statement at a time (without multiplexing). Concurrent threads block waiting for the connection monitor, turning parallel requests into a serial queue—violating Little's Law ($L = \lambda \times W$) as response time $W$ explodes and queues saturate Tomcat worker threads. Moreover, JDBC `Connection` objects are **not guaranteed thread-safe**; interleaved commits/rollbacks corrupt transaction boundaries.
2. **Idle socket eviction & half-open TCP connections:** Databases, NAT gateways, and load balancers silently drop idle TCP connections after a timeout. Every subsequent request fails with `SQLException: Connection is closed` / `Broken pipe` until the app restarts.

**Fix:** Make the **connection pool** (e.g., **HikariCP**, Spring Boot's default) a Singleton—never the individual `Connection`. Always borrow and return connections with `try-with-resources`.

```java
try (Connection conn = dataSource.getConnection();
     PreparedStatement ps = conn.prepareStatement("SELECT name FROM patients WHERE id = ?")) {
    ps.setLong(1, patientId);
    try (ResultSet rs = ps.executeQuery()) {
        return rs.next() ? Optional.of(rs.getString("name")) : Optional.empty();
    }
}
```

**HikariCP sizing formula:** Start with PostgreSQL/Hikari's rule of thumb:

$$
\text{connections} = (\text{CPU\_cores} \times 2) + \text{effective\_spindle\_count}
$$

On a 4-core SSD DB node, ~10–20 connections outperform 200 because fewer connections minimize OS context switching, CPU L1/L2 cache thrashing, and PostgreSQL MVCC lock contention.

---

### Q15: A loan app reads its interest rate from a file once at startup. How do you allow dynamic updates without restarting?

1. **Externalize storage:** Move the rate from a bundled file to a database table (or config service like Spring Cloud Config / Consul / Vault).
2. **Immutable atomic snapshot + periodic refresh:** Schedule a refresh task (`@Scheduled`) that reads the DB and swaps a **`volatile` reference** (or `AtomicReference<RateConfig>`), so readers perform a lock-free read and never observe half-updated multi-field configs (e.g., new base rate paired with old promo rate).
3. **Resilience:** Keep serving the last-known-good snapshot if the DB refresh temporarily fails, and emit a Micrometer staleness gauge alert.

```java
@Component
public class InterestRateProvider {
    private final InterestRateRepository repository;
    private final AtomicReference<RateSnapshot> current =
            new AtomicReference<>(new RateSnapshot(new BigDecimal("8.50"), Instant.EPOCH));

    public InterestRateProvider(InterestRateRepository repository) {
        this.repository = repository;
    }

    @Scheduled(fixedDelayString = "PT1M")
    public void refresh() {
        try {
            BigDecimal rate = repository.findActiveBaseRate();
            current.set(new RateSnapshot(rate, Instant.now()));
        } catch (DataAccessException ex) {
            // Preserve last-known-good snapshot; increment failure metric and alert
        }
    }

    public RateSnapshot currentRate() {
        return current.get();
    }

    public record RateSnapshot(BigDecimal annualRate, Instant loadedAt) {}
}
```

**Cluster note:** Because each pod refreshes independently every 60s, nodes may temporarily disagree for up to 1 minute (eventual consistency). For immediate propagation across pods, publish a Redis Pub/Sub or Kafka invalidation event alongside the scheduled safety net.

---

### Q16: Why not query the database for the interest rate on every single HTTP request?

If the rate changes once a month while the API handles 2,000 RPS, querying the DB per request generates **~5.2 billion redundant round-trips per month**—adding 1–5 ms of tail latency per request, burning HikariCP pool slots, and creating a hard availability dependency where a brief DB blip takes down read paths. Caching an immutable snapshot in memory with a bounded staleness window (60s) eliminates >99.99% of DB traffic while keeping convergence fast. (Only query per request when strict linearizability is required—e.g., quoting the exact locked rate at final contract signing.)

---

## 2. Factory & Abstract Factory Patterns

### Q17: What is the Factory pattern, and what problem does it solve?

The Factory pattern centralizes **object creation** behind a dedicated method or class so callers request an abstraction by key/type without coupling to concrete classes or repeating `if-else` / `switch` construction blocks.

In the food-delivery app, `OrderService`, `PaymentService`, and `DeliveryService` all sent Email, SMS, or Push notifications using duplicated `if-else` chains. Adding WhatsApp required editing three services—miss one, and customers silently lose alerts. Extracting a `NotificationSender` interface and a `NotificationFactory#getSender(Channel)` isolates selection in one place. Spring's core IoC container (`BeanFactory`) is itself a giant configurable factory.

---

### Q18: When should you use a Factory instead of `new`?

Use a Factory in three situations:
1. **Runtime polymorphism:** Multiple implementations share an interface and the concrete type is known only at request time (e.g., Email vs. SMS vs. Push).
2. **Complex/multi-step construction:** Creating the object requires validation, pooling, default wiring, or protocol negotiation that shouldn't leak to callers.
3. **Duplicated instantiation logic:** The same selection or construction code appears across multiple services.

If there is a single implementation with trivial construction, prefer plain `new` or direct Spring dependency injection. Over-factorying adds indirection with zero payoff.

---

### Q19: In a banking app, `PaymentProcessorFactory` has an `if-else` for UPI, Card, and Net Banking. How do you avoid modifying it for every new payment method?

Leverage **Spring's `Map<String, PaymentProcessor>` constructor injection**. Annotate each implementation with a deterministic bean name (or better, expose a typed `PaymentMethod method()` on the interface and index by enum key to prevent magic-string typos!).

```java
public enum PaymentMethod { UPI, CARD, NET_BANKING, WALLET }

public interface PaymentProcessor {
    PaymentMethod supportedMethod();
    Receipt process(PaymentCommand command);
}

@Component
public class UpiProcessor implements PaymentProcessor {
    @Override public PaymentMethod supportedMethod() { return PaymentMethod.UPI; }
    @Override public Receipt process(PaymentCommand cmd) { /* ... */ return Receipt.ok(); }
}

@Service
public class PaymentProcessorFactory {
    private final Map<PaymentMethod, PaymentProcessor> processors;

    public PaymentProcessorFactory(List<PaymentProcessor> beans) {
        Map<PaymentMethod, PaymentProcessor> map = new EnumMap<>(PaymentMethod.class);
        for (PaymentProcessor bean : beans) {
            if (map.putIfAbsent(bean.supportedMethod(), bean) != null) {
                throw new IllegalStateException("Duplicate processor for " + bean.supportedMethod());
            }
        }
        this.processors = Collections.unmodifiableMap(map);
    }

    public PaymentProcessor get(PaymentMethod method) {
        PaymentProcessor processor = processors.get(method);
        if (processor == null) {
            throw new UnsupportedPaymentMethodException(method);
        }
        return processor;
    }
}
```

**Why `EnumMap` > `Map<String, T>` in production:**
- Eliminates silent typos in `@Component("upi")` vs. lookup string `"UPI"`.
- Fails fast at **application startup** if two beans accidentally claim the same `PaymentMethod`.
- `EnumMap` uses a flat array indexed by `enum.ordinal()`—zero hashing, zero GC allocations, L1-cache friendly.

---

### Q20: Spring already injects beans for us—why do we still need a Factory?

Spring DI and Factory operate at **different lifecycle phases**:
- **Spring DI** resolves and wires dependencies **once at startup** (static topology).
- **A Factory** selects the active collaborator **per request at runtime** based on dynamic input (user preference, country code, payment type).

They work together: Spring eagerly constructs and injects *all* candidate beans into the factory's map at startup, and the factory performs O(1) lookup per request. Only when the entire app uses a single fixed implementation (e.g., email-only) can you skip the factory and inject that bean directly.

---

### Q21: What is the difference between Factory Method and Abstract Factory?

| Dimension | Factory Method | Abstract Factory |
| :--- | :--- | :--- |
| **Output** | Creates **one** product type (e.g., `NotificationSender`) | Creates a **family of related products** meant to work together (e.g., `PaymentGateway` + `SmsProvider` + `TaxCalculator`) |
| **Primary Guarantee** | Hides concrete class of one collaborator | Prevents **cross-family mismatch** (e.g., Indian order hitting a US payment gateway) |
| **Extensibility** | Easy to add new product variants | Easy to add new families; adding a new *product method* changes the abstract factory interface and all implementations |
| **Real-World Java Example** | `Integer.valueOf()`, `Calendar.getInstance()` | `DocumentBuilderFactory`, `ConnectionFactory`, multi-region provider suites |

---

### Q22: An e-commerce app runs in India and the US. Each country has its own payment gateway and SMS provider that must never mix. How would you design this?

Use **Abstract Factory** so both collaborators are resolved together as one coherent regional bundle.

```java
public enum Region { IN, US }

public interface CountryProviderFactory {
    Region region();
    PaymentGateway paymentGateway();
    SmsProvider smsProvider();
}

@Component
public class IndiaProviderFactory implements CountryProviderFactory {
    private final RazorpayGateway gateway;
    private final Msg91SmsProvider sms;

    public IndiaProviderFactory(RazorpayGateway gateway, Msg91SmsProvider sms) {
        this.gateway = gateway;
        this.sms = sms;
    }

    @Override public Region region() { return Region.IN; }
    @Override public PaymentGateway paymentGateway() { return gateway; }
    @Override public SmsProvider smsProvider() { return sms; }
}
```

When an order arrives, look up `CountryProviderFactory` **once** by `order.region()`, then obtain *both* `paymentGateway()` and `smsProvider()` from that same factory instance. It becomes structurally impossible for an Indian order to call the US payment gateway with an Indian SMS provider.

---

### Q23: What if each country runs on its own dedicated servers/clusters?

If a deployment serves only a single region, runtime Abstract Factory dispatch per request is unnecessary. Use **Spring `@Profile("in")` / `@Profile("us")`** so each regional deployment only instantiates and registers its own region's `PaymentGateway` and `SmsProvider` beans.

**Bonus operational benefit:** Credentials and SDK clients for Region B are never even loaded into Region A's JVM memory, tightening blast radius and data-residency compliance (e.g., RBI / GDPR boundaries).

---

### Q24: A request passes `WHATSAPP`, which has no registered sender, causing a `NullPointerException`. How do you fix it?

Defense in depth across three layers:
1. **API boundary validation:** Model `channel` as an `enum` (or validated value object) in the request DTO so malformed/unknown values are rejected at JSON deserialization (`HttpMessageNotReadableException` → HTTP `400 Bad Request`) before touching business logic.
2. **Fail-fast domain exception inside Factory:** Never return `null` from a factory lookup. Throw an explicit domain exception such as `UnsupportedChannelException(channel)`.
3. **Centralized HTTP mapping:** Catch `UnsupportedChannelException` in `@RestControllerAdvice` and return HTTP `400 Bad Request` (client input error, never `500 Internal Server Error`) with RFC 9457 `ProblemDetail`.

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(UnsupportedChannelException.class)
    public ProblemDetail handleUnsupportedChannel(UnsupportedChannelException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        pd.setTitle("Unsupported Notification Channel");
        return pd;
    }
}
```

---

### Q25: Give an example of the Factory pattern in the JDK itself.

`Integer.valueOf(int)` is a classic **static factory method** backed by a flyweight cache (`IntegerCache`) covering **`-128` to `127`** (upper bound tunable via `-XX:AutoBoxCacheMax=N`).

- `Integer.valueOf(100) == Integer.valueOf(100)` evaluates to **`true`** (same cached object reference).
- `Integer.valueOf(200) == Integer.valueOf(200)` evaluates to **`false`** (two distinct heap allocations).

This is why boxed primitives must **always** be compared with `.equals()` (or `Objects.equals()`), never `==`. Other JDK factories include `List.of()`, `Optional.of()`, `Charset.forName()`, and `Executors.newVirtualThreadPerTaskExecutor()`.

---

### Q26: In a stock trading app, a customer wants trade alerts on both Email and SMS. How do you handle this with a Factory?

Keep the Factory **single-responsibility** (one channel → one `NotificationSender`). Store a `Set<NotificationChannel>` per customer preference, iterate over it, and **isolate exceptions per channel** so an Email outage never prevents SMS delivery.

```java
public void notifyCustomer(Customer customer, TradeAlert alert) {
    for (NotificationChannel channel : customer.preferredChannels()) {
        try {
            senderFactory.getSender(channel).send(customer, alert);
        } catch (RuntimeException ex) {
            // Log with correlationId + channel, increment failure metric, enqueue retry
            log.error("Alert delivery failed: customerId={}, channel={}", customer.id(), channel, ex);
        }
    }
}
```

**Production upgrade:** For latency-sensitive trade alerts where Email SMTP may stall for 30s, never loop synchronously on the HTTP/order-matching thread. Persist alert intents via a **Transactional Outbox** and fan them out asynchronously (per-channel Kafka consumer groups or bounded executors with circuit breakers) so slow SMTP cannot starve SMS.

---

### Q27: How should you answer "Where have you used Factory in your project?"

Follow the **Problem → Pattern → Benefit** arc:
- **Problem:** Report download endpoint (PDF, Excel, CSV) had a sprawling `if-else` in the service layer; every new format forced edits to tested code and risked regressions.
- **Pattern:** Defined a `ReportExporter` interface with one Spring bean per format, wired into a `ReportExporterFactory` backed by `EnumMap<ReportFormat, ReportExporter>`.
- **Benefit:** Adding a new format (e.g., Parquet/JSON) requires adding one cohesive class with zero edits to the service or factory, making unit testing and PR reviews dramatically cleaner.

---

## 3. Builder Pattern

### Q28: What is the Builder design pattern, and what problem does it solve?

The Builder pattern constructs a complex object **step by step** using readable named methods before finalizing it with `build()`.

In the food-delivery app, an `Order` has required fields (`customerId`, `restaurantId`, `address`) and optional fields (`coupon`, `tip`, `deliveryInstructions`).
- **Telescoping constructors** create unreadable call sites: `new Order(101L, 25L, "12 Main St", null, null, "Ring bell")`. Two adjacent `long` parameters (`customerId`, `restaurantId`) can be silently swapped with zero compiler warning.
- **JavaBean setters** allow missing required fields and leave the object **mutable** after construction.

Builder solves both readability and partial-optional construction, and pairs cleanly with a `private` constructor so callers construct valid, complete instances in one place (used by Lombok `@Builder` and Spring's `ResponseEntity.status(201).header(...).body(...)`).

---

### Q29: What is the difference between Factory and Builder?

| Dimension | Factory | Builder |
| :--- | :--- | :--- |
| **Core Question** | *Which* concrete class should I instantiate? | *How* do I assemble one complex object step by step? |
| **Hierarchy** | Typically selects across multiple subtypes of an interface | Typically builds one complex class (with optional/many fields) |
| **Call Shape** | Single call: `factory.getSender(SMS)` | Fluent chain: `Order.builder().customerId(1).coupon("SAVE").build()` |
| **Combined Usage** | Factory can invoke a Builder internally when constructing a chosen subtype | — |

---

### Q30: In a flight-booking app, a customer updates only the travel date while all other fields stay identical. How do you do this with Builder?

Use **`toBuilder = true`** on Lombok's `@Builder` annotation to enable copy-on-write updates on immutable objects without hand-copying 15 fields:

```java
@Value
@Builder(toBuilder = true)
public class FlightBooking {
    String bookingId;
    String passengerId;
    String origin;
    String destination;
    LocalDate travelDate;
    String seatClass;
}

FlightBooking rescheduled = existing.toBuilder()
        .travelDate(newTravelDate)
        .build();
```

`existing` remains untouched and safe to share across threads; `rescheduled` is a brand-new immutable snapshot.

---

### Q31: If an object is created with a Builder, is it automatically immutable?

**No.** Builder governs **how an object is constructed**, not whether it can be mutated afterward. If the target class exposes setters (`@Data` instead of `@Value`), non-`final` fields, or returns direct references to mutable `List`/`Date`/`Map` fields, callers can still mutate internal state post-`build()`.

To guarantee **true immutability** (safe publication across threads without locks under JLS §17.5 `final` field freeze semantics):
1. Mark the class `final` and all fields `private final`.
2. Provide **no setters**.
3. Copy mutable collections defensively (`List.copyOf(items)` / `Map.copyOf(map)`).

---

### Q32: In an HR app, a developer forgot `employeeId` in the builder and saved a leave request with a `null` employee. How do you prevent this?

Apply **defense in depth** across compile time, runtime, and database layers:
1. **Compile-time guarantee (best):** Require mandatory fields in a static `builder(...)` factory method or a **Step Builder**, making it impossible to call `.build()` without `employeeId`.
2. **Runtime check:** Use Lombok `@NonNull` or `Objects.requireNonNull(employeeId)` inside the constructor / compact record constructor so `build()` fails fast with an exception.
3. **Database invariant (last line of defense):** Enforce `employee_id BIGINT NOT NULL REFERENCES employees(id)` in SQL DDL so no bug, batch script, or alternate service can ever persist an orphan row.

```java
public final class LeaveRequest {
    private final Long employeeId;
    private final LocalDate startDate;
    private final String reason; // optional

    private LeaveRequest(Builder builder) {
        this.employeeId = Objects.requireNonNull(builder.employeeId, "employeeId is required");
        this.startDate = Objects.requireNonNull(builder.startDate, "startDate is required");
        this.reason = builder.reason;
    }

    public static Builder builder(Long employeeId, LocalDate startDate) {
        return new Builder(employeeId, startDate);
    }

    public static final class Builder {
        private final Long employeeId;
        private final LocalDate startDate;
        private String reason;

        private Builder(Long employeeId, LocalDate startDate) {
            this.employeeId = employeeId;
            this.startDate = startDate;
        }

        public Builder reason(String reason) { this.reason = reason; return this; }
        public LeaveRequest build() { return new LeaveRequest(this); }
    }
}
```

---

### Q33: When should you NOT use the Builder pattern?

Avoid Builder for **small classes with 2–3 mandatory fields**. A constructor or Java `record` is shorter, faster to read, and enforces all required parameters at compile time—no risk of forgetting a field.

**Rule of thumb:** Use Builder when a class has **4+ fields and several are optional** (or share types like multiple `String`/`Long` fields where positional swaps are easy).

---

### Q34: A `Student` has a list of `subjects`, and the team wants to add subjects one by one in the builder without creating a list first. How?

Annotate the collection field with Lombok's **`@Singular`**:

```java
@Value
@Builder
public class Student {
    String name;
    @Singular
    List<String> subjects;
}

Student student = Student.builder()
        .name("Ananya")
        .subject("Mathematics")
        .subject("Computer Science")
        .build();
```

Lombok generates **both** `.subject(String)` (single add) and `.subjects(Collection<String>)` (bulk add), plus `.clearSubjects()`. On `build()`, Lombok wraps the collection in an **unmodifiable list** (`Collections.emptyList()`, `singletonList()`, or `unmodifiableList()`), preventing accidental post-build mutation.

---

### Q35: Now that Java has `record`s, do we still need the Builder pattern?

**Yes—they are complementary.** A Java `record` gives you immutability, value-based `equals`/`hashCode`/`toString`, and concise syntax, **but** its canonical constructor still requires every single field positionally.

For a 10-field `record` where 6 fields are optional, callers still end up writing ugly `null`-stuffed constructor calls. Combining `record` with `@Builder` (plus a compact validation constructor) delivers the best of both worlds:

```java
@Builder
public record OrderDetailsResponse(
        Long orderId,
        Long customerId,
        BigDecimal totalAmount,
        String couponCode,
        BigDecimal tipAmount,
        String deliveryInstructions) {

    public OrderDetailsResponse {
        Objects.requireNonNull(orderId, "orderId is required");
        Objects.requireNonNull(customerId, "customerId is required");
        Objects.requireNonNull(totalAmount, "totalAmount is required");
    }
}
```

---

### Q36: Where have you used Builder in your project?

Use **Problem → Pattern → Benefit**:
- **Problem:** An `OrderDetailsResponse` DTO grew to ~15 fields (many optional: coupon, tip, delivery partner info, ETA). Positional constructors became error-prone and hard to review in PRs.
- **Pattern:** Migrated the DTO to an immutable Java `record` / `@Value` class annotated with `@Builder` (and `@Singular` for line items).
- **Benefit:** Every field assignment at call sites is self-documenting, `null` placeholders disappeared, and immutable response objects became safe to cache and share across threads.

---

## 4. Strategy Pattern

### Q37: What is the Strategy design pattern, and what problem does it solve?

The Strategy pattern encapsulates interchangeable algorithms ("different ways of doing the same job") behind a common interface, allowing the active algorithm to be selected or swapped at runtime.

In the food-delivery app, `calculateCharge()` started with Normal, Express, and Scheduled delivery branches. Over time, rain surcharges, peak hours, and Gold member exemptions bloated it into a fragile 200-line `if-else` method where editing Express risked breaking Normal. Extracting `DeliveryChargeStrategy` puts each rule in its own cohesive class; Java's `Collections.sort(list, comparator)` is the textbook JDK example.

---

### Q38: What is the difference between Strategy and Factory?

| Dimension | Factory (Creational) | Strategy (Behavioral) |
| :--- | :--- | :--- |
| **Responsibility** | Selects/constructs **which object** to return | Encapsulates **how work is performed** |
| **Runtime Relationship** | Often returns a Strategy | Executed by the caller/context |
| **Typical Real-World Pairing** | Looking up `DeliveryChargeStrategy` from Spring's `Map` by `DeliveryType` is **Factory** | Calling `strategy.calculate(order)` is **Strategy** |

In Spring Boot, the same delivery module commonly combines **three** patterns simultaneously:
- **Singleton:** Each strategy bean has one shared stateless instance in the container.
- **Factory:** The resolver picks the matching strategy from an `EnumMap`.
- **Strategy:** Each concrete bean executes its own isolated pricing algorithm.

---

### Q39: An e-commerce app has New User, Festival, and Premium Member discounts and must apply the best one automatically. How do you design this?

Inject `List<DiscountStrategy>` (all active discount beans), evaluate every eligible strategy, and take the **maximum discount** (returning `BigDecimal.ZERO` when a strategy does not apply).

```java
public interface DiscountStrategy {
    BigDecimal calculateDiscount(Order order);
}

@Service
public class BestDiscountService {
    private final List<DiscountStrategy> strategies;

    public BestDiscountService(List<DiscountStrategy> strategies) {
        this.strategies = strategies;
    }

    public BigDecimal bestDiscountFor(Order order) {
        return strategies.stream()
                .map(strategy -> strategy.calculateDiscount(order))
                .max(Comparator.naturalOrder())
                .orElse(BigDecimal.ZERO);
    }
}
```

**Production gotchas:**
- **Always use `BigDecimal`** (never `double`/`float`) for currency calculations to prevent IEEE 754 rounding drift.
- **Cap the discount** at `order.subtotal()` so stacked bugs never produce negative totals.
- **Log which strategy won** (return a `record DiscountResult(String code, BigDecimal amount)`) for invoice auditing and customer support reconciliation.

---

### Q40: Even with Strategy, something still chooses the right class—haven't we just moved the `if-else` somewhere else?

Partially yes—**a single dispatch point still exists**, although an `EnumMap` turns linear `if-else` branching into an O(1) array lookup.

The real engineering win of Strategy is **not** "zero `if` statements"; it is **blast-radius isolation and independent evolution**. Each pricing rule has its own class, its own unit tests, and its own dependencies. Modifying Express delivery cannot accidentally break Scheduled delivery or trigger giant merge conflicts across feature teams.

---

### Q41: What is the difference between Strategy and Template Method?

| Dimension | Strategy | Template Method |
| :--- | :--- | :--- |
| **Mechanism** | **Composition** (implements an interface) | **Inheritance** (`abstract` superclass) |
| **What Varies** | Entire algorithm is replaced | Only 1–2 hook steps inside a fixed skeleton change |
| **Runtime Swapping** | Easy (swap delegate reference anytime) | Fixed at class instantiation |
| **Coupling** | Low — depends only on interface | Higher — subclasses inherit parent internals and state |
| **Classic Example** | `Comparator<T>`, `PasswordEncoder` | `AbstractList`, Spring `JdbcTemplate` callbacks |

---

### Q42: In a ride-booking app, the business wants to test a new fare rule on only 10% of riders. How do you design this?

Keep the old rule untouched as `StandardFareStrategy` and introduce `DynamicFareV2Strategy`. Perform **deterministic bucketing** using `Math.floorMod(riderId, 100)` (never raw `%`, because negative hash codes yield negative remainders in Java!) against an **externalized, live-reloadable percentage config**:

```java
@Service
public class FareStrategyRouter {
    private final FareStrategy legacyStrategy;
    private final FareStrategy experimentStrategy;
    private final AtomicInteger rolloutPercent = new AtomicInteger(10);

    public FareStrategy resolve(long riderId) {
        int bucket = Math.floorMod(riderId, 100);
        return bucket < rolloutPercent.get() ? experimentStrategy : legacyStrategy;
    }
}
```

**Why deterministic bucketing matters:** The same rider consistently sees the same pricing rule across retries and refresh clicks (no price flickering!). Setting `rolloutPercent` to `0` gives an **instant kill switch** with zero redeployment, while gradually stepping `10 → 25 → 50 → 100` enables safe canary validation. (Watch out for hot/skewed IDs—hash `riderId` with Murmur3/SHA-256 first if IDs have non-uniform suffix patterns.)

---

### Q43: Can you implement Strategy without creating a separate class for every algorithm?

**Yes**, when strategies are short, stateless, and have no Spring bean dependencies:
- **Functional interface + Lambdas:** A single-method interface uses JVM `invokedynamic` (`LambdaMetafactory`)—no separate `.class` file per strategy and near-zero allocation overhead for non-capturing lambdas.
- **`enum` with abstract method:** Clean, exhaustive, self-contained catalog of formulas.

```java
public enum ShippingFormula {
    STANDARD {
        @Override public BigDecimal calculate(BigDecimal weightKg) {
            return weightKg.multiply(new BigDecimal("10"));
        }
    },
    EXPRESS {
        @Override public BigDecimal calculate(BigDecimal weightKg) {
            return weightKg.multiply(new BigDecimal("25"));
        }
    };
    public abstract BigDecimal calculate(BigDecimal weightKg);
}
```

**When to return to full classes:** Once a strategy exceeds a few lines, needs collaborator beans (`Repository`, `WebClient`), or requires independent mocking and transaction boundaries, separate classes win decisively.

---

### Q44: Standard shipping needs only `distance`, while Express needs `distance`, `weight`, and `weather`. How do you keep one method signature?

Apply the **Parameter Object pattern**: pass an immutable context DTO (`ShipmentRequest`) rather than exploding positional arguments.

```java
public record ShipmentRequest(
        BigDecimal distanceKm,
        BigDecimal weightKg,
        WeatherCondition weather) {}

public interface ShippingStrategy {
    BigDecimal calculate(ShipmentRequest request);
}
```

`StandardShipping` reads only `request.distanceKm()`, while `ExpressShipping` reads all three fields. When a future strategy needs `fragileItem` or `zoneCode`, add an optional field to `ShipmentRequest`—the `ShippingStrategy` interface and existing implementations stay untouched.

---

### Q45: Which SOLID principles does the Strategy pattern follow?

1. **Open/Closed Principle (OCP) — primary:** Open for extension (add a new strategy class), closed for modification (existing strategies and caller remain untouched).
2. **Single Responsibility Principle (SRP):** Each strategy encapsulates exactly one business rule or algorithm.
3. **Dependency Inversion Principle (DIP):** High-level services depend on the `Strategy` abstraction rather than concrete implementations.

---

### Q46: Your primary payment gateway goes down for 10 minutes. How does Strategy help with failover to a secondary gateway?

Model both providers as implementations of `PaymentGateway` and inject `List<PaymentGateway>` ordered by `@Order(1)` (primary) and `@Order(2)` (secondary). Wrap each call with a **circuit breaker** (e.g., Resilience4j) so once the primary trips open, requests route immediately to the secondary without wasting 5–10s per request waiting for connection timeouts.

```java
@Service
public class FailoverPaymentService {
    private final List<PaymentGateway> gateways; // sorted by @Order

    public FailoverPaymentService(List<PaymentGateway> gateways) {
        this.gateways = gateways;
    }

    public PaymentResult charge(PaymentRequest request) {
        for (PaymentGateway gateway : gateways) {
            try {
                return gateway.charge(request);
            } catch (GatewayConnectException ex) {
                // Safe to fail over: request never reached primary's ledger
                log.warn("Gateway {} unreachable for key={}", gateway.name(), request.idempotencyKey());
            }
        }
        throw new PaymentUnavailableException("All payment gateways unreachable");
    }
}
```

---

### Q47: What is the dangerous timeout trap in payment gateway failover?

A **read/socket timeout is ambiguous**: the request may have succeeded on the primary gateway's bank ledger and only the *response packet* was dropped. Blindly failing over to the secondary gateway **double-charges the customer**.

**Mandatory rule:**
- **Connect timeout / DNS failure / HTTP 503 circuit-open:** Safe to fail over immediately (the charge could not have committed on the primary).
- **Read timeout / HTTP 504 / connection reset mid-flight:** **Never** blindly charge the secondary. Persist the attempt as `PENDING_UNKNOWN`, call the primary's status-inquiry API using the same **idempotency key**, and fail over *only* after the primary confirms `FAILED` / `NOT_FOUND` (or reconcile asynchronously via a background job).

---

### Q48: How would you describe using Strategy in your project?

Use **Problem → Pattern → Benefit**:
- **Problem:** A single `PaymentService` held all Card, UPI, and Wallet logic in one giant `if-else`; a Wallet change once broke Card payments in QA.
- **Pattern:** Introduced a `PaymentStrategy` interface with one Spring bean per payment rail, resolved via `EnumMap<PaymentMethod, PaymentStrategy>`.
- **Benefit:** When Net Banking arrived, we added a single new class and tests with zero edits to Card/UPI/Wallet code, slashing regression risk.

---

## 5. Observer Pattern & Event-Driven Design

### Q49: What is the Observer design pattern, and what problem does it solve?

The Observer pattern establishes a **one-to-many notification contract** where a subject announces that a state transition occurred (`OrderPlacedEvent`) and registered observers react independently without the subject knowing their concrete classes.

In the food-delivery app, `placeOrder()` previously called email, loyalty, restaurant, and reporting services sequentially. Every new downstream team had to edit `placeOrder()`, and a loyalty-service failure broke checkout. In Spring Boot, `ApplicationEventPublisher#publishEvent()` plus `@EventListener` implements Observer cleanly without maintaining manual listener lists.

---

### Q50: What is the difference between Observer and Publish-Subscribe (Pub/Sub)?

| Dimension | Observer Pattern (e.g., Spring Events) | Publish-Subscribe (e.g., Kafka, RabbitMQ) |
| :--- | :--- | :--- |
| **Coupling / Broker** | Subject holds direct list of listeners (or in-process `ApplicationEventMulticaster`) | Decoupled through an **external message broker** |
| **Scope** | Single JVM process | Cross-service, distributed clusters |
| **Durability & Replay** | Ephemeral — lost if JVM crashes before listener finishes | Durable append-only log; offset-based replay across consumer groups |
| **Backpressure & Scaling** | Limited to local executor queue and heap | Partitioned horizontal scaling with consumer lag observability |
| **Delivery Guarantee** | In-memory direct invocation | At-least-once (with idempotent consumers) or EOS v2 transactions |

**Architectural rule:** Use **Spring Events** for lightweight **in-process** decoupling inside one service; use **Kafka + Transactional Outbox** when other microservices need reliable, durable, replayable delivery.

---

### Q51: A movie-booking app sent a confirmation SMS even though payment failed and the booking rolled back. Why?

Because plain **`@EventListener` runs synchronously and immediately when `publishEvent()` is called**—*before* the enclosing `@Transactional` database commit executes! If the payment step fails later in the same method, PostgreSQL rolls back the booking row, **but an external SMS cannot be rolled back** (non-transactional side effect).

**Fix:** Replace `@EventListener` with **`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`** (the default phase). Spring registers a `TransactionSynchronization` callback and invokes the listener **only after** the DB transaction actually commits.

```java
@Component
public class BookingSmsListener {
    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onBookingConfirmed(BookingConfirmedEvent event) {
        smsGateway.send(event.phoneNumber(), "Booking confirmed: " + event.bookingId());
    }
}
```

**Principal caveat:** `AFTER_COMMIT` prevents phantom SMS on rollback, *not* lost SMS if the JVM crashes between DB commit and SMS dispatch. For **zero-loss** guarantees on critical notifications, write the event to an **outbox table** inside the same DB transaction and let a worker/Debezium relay it to Kafka.

---

### Q52: What happens if a method publishes an event without `@Transactional`, and the listener uses `@TransactionalEventListener`?

By default (`fallbackExecution = false`), **the listener silently never runs—and no error or warning is logged.** Because there is no active `TransactionSynchronizationManager` transaction to bind to, Spring drops the callback quietly.

- If you *expect* the listener to always fire even when called outside a transaction, explicitly pass `fallbackExecution = true`.
- Even better, write an integration test asserting that the event handler executes on the real transaction path, so a missing `@Transactional` (or proxy self-invocation bypass!) is caught in CI instead of production.

---

### Q53: Do Spring `@EventListener` methods run on a separate thread?

**No.** By default, `SimpleApplicationEventMulticaster` invokes every listener **synchronously on the publisher's thread, sequentially**. If an email listener takes 3 seconds over SMTP, the customer's `POST /orders` API takes 3+ seconds longer and holds a Tomcat worker thread (and potentially a HikariCP DB connection!) open the entire time.

To offload execution, add `@EnableAsync` on configuration, declare a **bounded `ThreadPoolTaskExecutor`** (never rely on Spring's default `SimpleAsyncTaskExecutor`, which spawns an unbounded new thread per event and causes OOM under spikes!), and annotate the listener with `@Async("notificationExecutor")`.

```java
@Configuration
@EnableAsync
public class AsyncConfig {
    @Bean("notificationExecutor")
    public Executor notificationExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(4);
        executor.setMaxPoolSize(16);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("evt-notify-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.initialize();
        return executor;
    }
}
```

---

### Q54: A bug in a reward-coins listener throws an exception, blocking all course purchases. Why?

Two defaults compound into an outage:
1. **Same thread execution:** The uncaught `RuntimeException` propagates straight back into `purchaseCourse()`.
2. **Same transaction boundary:** Because `purchaseCourse()` is `@Transactional`, Spring marks the entire transaction for rollback on unchecked exceptions—so a non-critical loyalty bug breaks core revenue checkout.

**Fix:** Decouple with `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` **plus** `@Async("notificationExecutor")`. Register an `AsyncUncaughtExceptionHandler` to log structured errors, increment alert counters, and persist failed reward grants to a retry table / DLQ so no student permanently loses coins.

---

### Q55: Iterating over a listener `ArrayList` throws `ConcurrentModificationException` when a listener unsubscribes itself. Why?

`ArrayList`'s iterator is **fail-fast**: it snapshots `expectedModCount = modCount` at loop start. When a listener calls `remove(this)` mid-loop, `modCount` increments, and the iterator's next `next()` check throws `ConcurrentModificationException`.

**Fix:** Store listeners in **`CopyOnWriteArrayList<OrderListener>`**. Mutating operations (`add`/`remove`) acquire an internal lock, copy the backing array, and atomically publish the new array reference. Readers iterate over the immutable snapshot lock-free without ever throwing `ConcurrentModificationException`.

**Trade-off:** `CopyOnWriteArrayList` is ideal for **read-heavy, write-rare** listener registries. Avoid it if listeners register/unregister thousands of times per second (O(N) array copy + GC churn on every write).

---

### Q56: In a live cricket-score app, memory grows steadily until slowdown whenever users open/close the live screen. Why?

This is the classic **Lapsed Listener problem** (strong-reference memory leak):
- `ScoreService` (long-lived Singleton) holds a strong reference to every registered listener in its internal list.
- When a user closes the screen, the UI/session object is *never unregistered*.
- Because a live GC root (`ScoreService`) still references it, the Garbage Collector **cannot reclaim** the listener or the entire object graph retained by it—and `ScoreService` keeps wasting CPU broadcasting score ticks to zombie listeners.

**Fix:** Enforce symmetric lifecycle pairing (`subscribe()` ↔ `unsubscribe()` in `try-with-resources`, `AutoCloseable`, `@PreDestroy`, or screen-unmount hooks). Add a Micrometer gauge tracking `active_listeners_count` so leaks alert immediately in staging. (Avoid blindly relying on `WeakReference` for business listeners without careful design—non-referenced anonymous lambdas get collected prematurely!)

---

### Q57: Why shouldn't we use Java's built-in `java.util.Observable` and `Observer`?

Both were **deprecated in Java 9** (`@Deprecated(since = "9")`) for concrete design flaws:
1. **`Observable` is a class, not an interface:** Because Java lacks multiple class inheritance, domain classes cannot extend both `Observable` and another base class.
2. **Untyped `Object` payload:** `update(Observable o, Object arg)` forces unsafe runtime downcasting.
3. **Rigid internal locking:** `setChanged()` is `protected`, preventing composition and causing coarse-grained `synchronized` contention.

**Modern replacements:** Spring `ApplicationEventPublisher` + `@EventListener` for in-process domain events, typed custom listener interfaces, `java.beans.PropertyChangeSupport` for simple property change hooks, or Reactor/Kafka for streaming pipelines.

---

### Q58: How would you answer "Where have you used Observer in your project?"

Use **Problem → Pattern → Benefit**:
- **Problem:** `placeOrder()` synchronously invoked email, loyalty, and analytics services, inflating P99 latency and letting email outages roll back orders.
- **Pattern:** Published an immutable `OrderPlacedEvent` via `ApplicationEventPublisher` and moved side effects to `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` on a bounded `ThreadPoolTaskExecutor` (and used Kafka + Outbox for cross-service consumers).
- **Benefit:** Checkout latency dropped sharply, email failures no longer impacted orders, and new internal consumers could subscribe without touching `placeOrder()`.

---

## 6. Cross-Pattern, Spring Internals & Meta Interview Questions

### Q59: Which design patterns does Spring Framework itself use?

| Design Pattern | Where Spring Uses It | Under-the-Hood Mechanism |
| :--- | :--- | :--- |
| **Singleton** | Default bean scope (`@Component`, `@Service`, `@Bean`) | `DefaultSingletonBeanRegistry` caches instances per bean name in `ConcurrentHashMap` |
| **Factory / Abstract Factory** | `BeanFactory`, `ApplicationContext`, `FactoryBean<T>` | Reads `BeanDefinition` metadata, resolves deps, invokes constructors/factory methods |
| **Builder** | `ResponseEntity.status(...).body(...)`, `UriComponentsBuilder`, `SecurityFilterChain` | Fluent immutable/staged construction DSL |
| **Strategy** | `PasswordEncoder` (`BCryptPasswordEncoder`, `Argon2PasswordEncoder`), `Resource`, `HandlerMapping` | Interface-driven runtime algorithm pluggability |
| **Observer** | `ApplicationEventPublisher` + `@EventListener` | `ApplicationEventMulticaster` dispatches events to matched listener adapters |
| **Proxy** | `@Transactional`, `@Async`, `@Cacheable`, AOP | JDK dynamic proxy (interfaces) or CGLIB subclass proxy (concrete classes) |
| **Template Method** | `JdbcTemplate`, `RestTemplate`, `TransactionTemplate` | Fixed connection/exception/commit skeleton + caller-supplied callbacks |

---

### Q60: A teammate opens a PR adding Factory, Strategy, and Builder for a small feature with only one implementation (14 new classes). What do you say in code review?

Be constructive, principle-driven, and concrete:
1. **Apply YAGNI & ask for the real problem:** *"Which concrete change or second implementation is planned right now? Design patterns are solutions—without the problem, they only add indirection, cognitive load, and review/test surface."*
2. **Simplify to a single cohesive service class:** Keep the API boundary clean (an interface only if mocking/external contract demands it) and delete speculative factories/strategies.
3. **Commit to refactoring triggers:** Agree to introduce Strategy or Factory on the day the **second** implementation actually lands (Rule of Three / evolutionary design).

---

### Q61: How should you answer "Which design patterns have you used in your project?"

Never rattle off a bare list (*"Singleton, Factory, Builder"*). Pick **two patterns you genuinely shipped** and present each with the **Problem → Pattern → Benefit** formula:
- **Strategy (Payments):** *"A single payment method branched across Card, UPI, and Wallet—a Wallet change once broke Card. We extracted `PaymentStrategy`, injected an `EnumMap`, and later added Net Banking in one isolated class with zero edits to existing rails."*
- **Observer (Post-Payment Effects):** *"Sending emails and loyalty points synchronously inside checkout inflated latency and coupled order success to email uptime. Moving them to `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` (and Kafka for other services) isolated failures and cut checkout latency."*

---

### Q62: What should you say if an interviewer asks about a pattern you haven't used (e.g., Bridge or Visitor)?

**Do not bluff or fabricate experience.** Senior interviewers immediately spot textbook guesses on follow-up questions. Use an honest, confident pivot:

> *"I haven't applied the Visitor/Bridge pattern in production code. In practice, most of our real-world Java and Spring problems have been solved cleanly with Singleton, Factory, Builder, Strategy, and Observer—for example, I can walk you through how we used Strategy with canary routing and timeout-safe failover in our payment module, or how we moved side effects to `@TransactionalEventListener` with a bounded executor."*

(Only pivot to examples you have genuinely built and can defend down to edge cases and failure modes.)

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Java Design Patterns Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before jumping into UML diagrams or Lombok annotations, anchor your answer in the first 60 seconds with four engineering dimensions:

1. **Core Physical Invariant:** Define the non-negotiable invariant first—e.g., *"One instance per ClassLoader, never per cluster"*, *"No non-transactional side effect fires before DB commit"*, or *"No ambiguous timeout triggers a duplicate charge"*.
2. **Hardware / Capacity Physics:** Quantify runtime costs—e.g., HikariCP pool sizing `connections = (CPU_cores * 2) + effective_spindle_count`, `volatile` memory barriers (`StoreStore`/`LoadLoad`), O(1) `EnumMap` ordinal indexing vs. hashed lookup, and bounded executor queues protecting heap under spikes.
3. **Partial Degradation & Failure Boundaries:** Call out what breaks under load or crashes before the interviewer asks—reflection/serialization attacks, `CopyOnWriteArrayList` write churn, lapsed-listener leaks, self-invocation bypassing Spring CGLIB proxies, and split-brain duplicate IDs.
4. **Day-2 Operations & Observability:** Mention deterministic kill switches (canary `floorMod` rollout config), Micrometer gauges (`active_listeners_count`, snapshot staleness, rejected task counts), and offline reconciliation / outbox workers for zero-loss delivery.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We made our ID generator a `synchronized` Singleton, so duplicate transaction IDs can't happen."
* **Junior/Mid Answer:** *"Yes, `synchronized` guarantees only one thread enters at a time, so every transaction gets a unique ID."*
* **Principal Rebuttal:**
  > *"That holds only inside a single JVM process. `synchronized` compiles to `monitorenter`/`monitorexit` operating on the object monitor in local RAM. With 3 Kubernetes pods, you have 3 independent JVMs and 3 counters emitting identical IDs. For cluster-wide uniqueness, use a PostgreSQL sequence (with `CACHE` tuned for throughput), TSID/Snowflake (monitoring NTP clock skew), or UUIDv7 for B+Tree index locality."*

#### Trap 2: "Our Spring `@EventListener` calls `@TransactionalEventListener` or `@Async` inside the same class—why isn't it working?"
* **Junior/Mid Answer:** *"Maybe `@EnableAsync` is missing, or Spring events don't support async execution."*
* **Principal Rebuttal:**
  > *"In Spring, `@Transactional`, `@Async`, and `@Cacheable` are enforced by JDK dynamic proxies or CGLIB subclass proxies wrapping the bean. When a method calls `this.handleEvent()` directly inside the same class, execution bypasses the proxy completely. Move the listener into a separate Spring bean, verify `@EnableAsync` with a bounded `ThreadPoolTaskExecutor`, and remember that `@TransactionalEventListener` silently drops events if the publisher lacks `@Transactional` unless `fallbackExecution = true`."*

#### Trap 3: "Primary payment gateway timed out—our Strategy automatically retries on the secondary gateway so payments never fail."
* **Junior/Mid Answer:** *"That's great resilience using the Strategy pattern and fallback ordering."*
* **Principal Rebuttal:**
  > *"Blind failover on a read timeout causes double charges. Connect timeouts prove the request never reached the primary ledger, making failover safe. Read timeouts are ambiguous—the debit may already be committed. Mark the transaction `PENDING_UNKNOWN`, reconcile status with the primary using the same idempotency key, and invoke the secondary only after confirmed failure."*

#### Trap 4: "Adding `volatile` makes our Singleton's mutable fields completely thread-safe."
* **Junior/Mid Answer:** *"Yes, `volatile` forces reads and writes to main memory, so threads always see accurate values."*
* **Principal Rebuttal:**
  > *"`volatile` provides visibility and ordering guarantees (happens-before via StoreStore/StoreLoad/LoadLoad barriers), NOT atomicity for compound read-modify-write operations like `counter++` or updating two interdependent rate fields. For DCL, `volatile` prevents half-constructed reference publication. For multi-field config refreshes, swap an immutable `record` inside an `AtomicReference` so readers never observe torn state."*

#### Trap 5: "We replaced our single JDBC connection with a Singleton `CopyOnWriteArrayList` listener and a 200-connection HikariCP pool to be safe."
* **Junior/Mid Answer:** *"More connections handle more traffic, and `CopyOnWriteArrayList` prevents all concurrency errors."*
* **Principal Rebuttal:**
  > *"Oversized pools starve database CPU via context switching and MVCC contention—start with `(core_count * 2) + effective_spindle_count` (~10–20 on a 4-core SSD node) and measure wait queues before increasing. Likewise, `CopyOnWriteArrayList` shines for read-heavy registries with rare writes; under high subscribe/unsubscribe churn, O(N) array copies saturate GC allocation rates. Always pair registration with deterministic unregistration to prevent lapsed-listener leaks."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **DCL `volatile`** | *"It ensures threads read from main memory instead of CPU cache."* | *"It prevents JIT/CPU reordering of constructor `<init>` and `putstatic` via StoreStore/LoadLoad barriers, avoiding publication of a half-initialized object; plus local-var copy cuts fast-path volatile reads in half."* |
| **Spring Singleton** | *"Spring makes the class thread-safe because there is only one bean."* | *"Container-scoped per `(ApplicationContext, beanName)`, zero thread-safety guarantees on mutable state; CGLIB proxies `@Configuration` classes and enforce AOP/async boundaries."* |
| **Single DB Connection** | *"Just synchronize the connection or make pool size 200."* | *"Serializes TCP requests and breaks on idle eviction; use singleton HikariCP sized near `(cores * 2) + spindles` with `try-with-resources`."* |
| **Factory Dispatch** | *"Replace `if-else` with a `Map<String, T>`."* | *"Use constructor-injected `List<T>` indexed into an immutable `EnumMap` with duplicate-key fail-fast at startup, `enum` boundary validation, and `@RestControllerAdvice` HTTP 400 mapping."* |
| **Builder & Immutability** | *"Using `@Builder` automatically makes my object immutable."* | *"Only if fields are `final`, setters are absent, and collections are defensively copied (`@Singular` / `List.copyOf`). Pairs with Java `record` + compact constructor + DB `NOT NULL`."* |
| **Strategy Failover** | *"Catch exception from gateway 1 and call gateway 2."* | *"Distinguish safe connect failures from ambiguous read timeouts; wrap with Resilience4j circuit breaker, idempotency keys, and `PENDING_UNKNOWN` reconciliation."* |
| **Spring Events** | *"Use `@EventListener` to decouple emails and loyalty points."* | *"Plain `@EventListener` runs synchronously inside the caller's TX; use `@TransactionalEventListener(AFTER_COMMIT)` + bounded `@Async` executor, or Outbox + Kafka for zero-loss cross-service delivery."* |
| **Over-Engineering** | *"Always apply Factory, Strategy, and Builder to follow best practices."* | *"Patterns have maintenance cost. Apply YAGNI until a real second implementation arrives; justify every abstraction with the Problem–Pattern–Benefit arc."* |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Design Patterns Overview](/technical-knowledge/design-patterns/design-patterns-overview)
- [Singleton Pattern](/technical-knowledge/design-patterns/singleton)
- [Strategy Pattern](/technical-knowledge/design-patterns/strategy)
