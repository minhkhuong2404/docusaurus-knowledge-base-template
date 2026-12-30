---
id: fresher-1-2-yrs-vol-1
title: "Java & Spring Boot Mock Interviews: Fresher & 1–2 Years (Vol. 1)"
description: "Deduplicated principal-level Q&A bank synthesized from 9 real GenZ Career mock interviews (Fresher & 1–2 Years)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: Fresher & 1–2 Years (Vol. 1)

This volume synthesizes **83 unique, deduplicated technical questions** extracted from 9 real GenZ Career mock interviews covering Fresher through 2 years of experience (YOE). Sponsor segments and conversational filler have been stripped, YouTube ASR errors have been corrected (for example, *faint line* → `FeignClient`, *accept* → `Aspect`, *radius* → `Redis`, *Ureka* → `Eureka`, *G cherrypick* → `git cherry-pick`), and every answer has been upgraded to **Principal Engineer ground truth** — including correcting subtle misconceptions stated by either candidates or interviewers during the live recordings.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
|:---|:---|:---|:---|:---|
| 1 | Java Fresher Mock Interview \| 43 Real Java + Spring Boot Questions | Fresher | 30m | Exceptions, `final`, static/private overriding, composition vs. inheritance, REST basics, `@RestControllerAdvice`, pagination, `@Mock`, AWS/Docker, Kafka async |
| 2 | 1 Year Experience But Answers Like a Senior Java Developer | 1 Yr | 34m | Saga & Circuit Breaker, threads/executors, `synchronized` vs. `ReentrantLock`, `volatile`, `CompletableFuture`, CHM, `@SpringBootApplication`, auto-config, AOP proxies, scopes, Maven, Git |
| 3 | Fresher's Java Developer Interview Experience | Fresher | 31m | JDK/JRE/JVM, OOP pillars, abstract class vs. interface, diamond problem, `String` pool, `HashMap`/`HashSet`, functional interfaces, `map` vs. `flatMap`, threads, ACID, stereotypes |
| 4 | 2 Yrs Java Spring Boot Interview: Live Coding & Feedback | 2 Yrs | 34m | Java 8 → 17 (`record`, `sealed`, `jdeps`), `ArrayList` vs. `LinkedList`, `equals`/`hashCode`, `Comparator`, `ConcurrentModificationException`, CHM, IoC vs. DI, `@Primary`/`@Qualifier`, `@Cacheable`, API Gateway, Saga, Maven mediation |
| 5 | Java Spring Boot 2 Yrs Interview Experience | 2 Yrs | 38m | CHM internals, GC & memory leaks, Singleton (`enum`/holder), Core Java optimization, DI/circular deps, JWT security, `JpaRepository` hierarchy, monolith→microservices, live Stream coding |
| 6 | Java Spring Boot 2 Yrs Interview Experience | 2 Yrs | 34m | Access modifiers, Java 8 features, `LinkedHashSet`, `Optional`, auto-config exclusion, `4xx` vs. `5xx`, `ResponseEntity`, `devtools`, prod debugging, `@KafkaListener` vs. `@StreamListener`, `git cherry-pick`, Copilot |
| 7 | Java Spring Boot 2 Yrs Interview Experience (Genius Girl) | 2 Yrs | 34m | `String` vs. `StringBuilder` vs. `StringBuffer`, immutability, `==` vs. `.equals()`, `+` concatenation, serialization/`transient`, Spring vs. Spring Boot, `MultipartFile`, Eureka, testing & AI |
| 8 | Java Spring Boot 2 Yrs Interview Experience | 2 Yrs | 31m | Spring AI, overloading, `Object` class, `try/finally` return, static block timing, CORS & preflight, `@Valid`, YAML indentation, JWT vs. OAuth 2.0, `@Version` optimistic locking, flight booking schema |
| 9 | Java Spring Boot 2 Yrs Interview Experience | 2 Yrs | 34m | Non-web Spring Boot, `@ConfigurationProperties`, `@Async`, Actuator custom `@Endpoint`, JPA vs. JDBC, slow query tuning, Bearer/refresh tokens, `git switch`, live coding (lambda sort, `synchronized`, `reduce`) |

---

## 1. Core Java & OOP

### Q1. How do JDK, JRE, and JVM relate, and why is Java platform-independent while the JVM is not?
*(Asked in: `uWFalA-JTAc`)*

- **JDK (Java Development Kit)** = developer toolchain (`javac`, `jdeps`, `jcmd`, `jshell`, `javadoc`) + runtime. In Java 11+, standalone JRE distributions were discontinued by Oracle/OpenJDK; you ship a JDK or a trimmed custom runtime image built with `jlink`.
- **JRE (Java Runtime Environment)** = JVM + standard class library modules (`java.base`, `java.sql`, etc.).
- **JVM (Java Virtual Machine)** = platform-specific native binary (C/C++/assembly) that executes platform-neutral bytecode (`.class` files).

| Layer | Contains | Platform Dependent? | Role |
|:---|:---|:---|:---|
| Bytecode (`.class`) | Stack-based JVM opcodes (`aload`, `invokevirtual`) | No | "Write Once, Run Anywhere" IR |
| JVM | ClassLoader, Runtime Data Areas, Execution Engine (Interpreter + C1/C2 JIT + GC) | Yes | Translates bytecode to host ISA (x86_64, ARM64) and handles OS syscalls |
| JDK | `javac` + compiler/diagnostic tools + modules/JVM | Yes | Compiles, profiles, debugs, and runs Java apps |

**Under the hood:** Bytecode is NOT "half-compiled machine code." It is an instruction set for a virtual stack machine. At runtime, the HotSpot JVM interprets bytecode initially and profiles hot methods; once invocation/back-edge thresholds are crossed, the **C1 (client)** and **C2 (server)** JIT compilers emit native CPU instructions into the CodeCache (tiered compilation).

---

### Q2. What are the four pillars of OOP, and how is abstraction different from encapsulation?
*(Asked in: `uWFalA-JTAc`, `w2tAhgd1s-U`)*

1. **Encapsulation** — bundling state and invariants together while hiding internal representation behind controlled behavior (`private` fields + invariant-enforcing methods, *not* blindly generating public getters/setters for everything).
2. **Abstraction** — exposing *what* a component does while hiding *how* it works (interfaces, abstract classes, service boundaries).
3. **Inheritance** — modeling strict `is-a` behavioral substitution (Liskov Substitution Principle).
4. **Polymorphism** — invoking a single contract across multiple implementations (compile-time overloading, runtime overriding via `vtable` / `itable` dispatch).

> **Which pillar matters most in production?** Encapsulation and abstraction. Poor inheritance hierarchies create fragile base classes; strong encapsulation prevents invalid state transitions (e.g., preventing `order.setStatus("SHIPPED")` without passing through `order.ship()`). Note that `private` fields with mindless getters and setters provide **zero** encapsulation — they are just verbose public fields.

---

### Q3. When should you favor composition (`has-a`) over inheritance (`is-a`)? Consider `Truck extends Engine` and `OrderService` instantiating `new EmailSender()`.
*(Asked in: `69z5t7eZOmY`)*

- **`class Truck extends Engine`** compiles, but violates both semantics and LSP: a `Truck` *has an* `Engine`, it *is not* an `Engine`. Extending `Engine` leaks `Engine`'s public API onto `Truck`, couples `Truck` to `Engine` internals, and burns Java's single class-inheritance slot so `Truck` cannot later extend `Vehicle`.
- **`new EmailSender()` inside `OrderService`** tightly couples business logic to one concrete delivery channel, making SMS/WhatsApp additions require modifying `OrderService` (violating Open/Closed Principle) and making unit testing impossible without sending real emails.

```java
public interface NotificationSender {
    void send(String recipient, String message);
}

public interface Engine {
    void start();
}

public final class Truck extends Vehicle {
    private final Engine engine; // Composition (has-a)

    public Truck(Engine engine) {
        this.engine = engine;
    }

    public void ignite() {
        engine.start();
    }
}

public final class OrderService {
    private final List<NotificationSender> senders; // Polymorphic DI

    public OrderService(List<NotificationSender> senders) {
        this.senders = List.copyOf(senders);
    }

    public void notifyCustomer(String recipient, String msg) {
        senders.forEach(s -> s.send(recipient, msg));
    }
}
```

---

### Q4. After Java 8/9 added `default`, `static`, and `private` methods to interfaces, why do we still need abstract classes?
*(Asked in: `69z5t7eZOmY`, `uWFalA-JTAc`, `w2tAhgd1s-U`, `oQYNmmV_Tug`)*

Even though interfaces gained `default`/`static` (Java 8) and `private` helper methods (Java 9, to deduplicate logic shared between `default` methods without exposing it as public API), they still differ fundamentally from abstract classes:

| Capability | Abstract Class | Interface (Java 9+) |
|:---|:---|:---|
| Instance fields (mutable state) | Yes | No (`public static final` constants only) |
| Constructors | Yes (invoked via `super(...)` when subclass is instantiated) | No |
| Non-public instance methods (`protected`, package-private) | Yes | No (only `public` or `private` helpers) |
| Override `Object` methods (`equals`, `hashCode`, `toString`) | Yes | No (`default` methods cannot override `Object` methods) |
| Multiple inheritance of type/behavior | No (single `extends`) | Yes (multiple `implements`) |

**Key nuance on constructors:** You cannot do `new MyAbstractClass()`, *but* abstract classes **can and do** have constructors to initialize shared instance fields and enforce invariants when any concrete subclass is constructed via `super(...)`.

**Why `default` methods exist:** Primary motivation was **binary and source backward compatibility** when evolving widely implemented interfaces such as `Collection.stream()` and `List.sort()` in Java 8 without breaking millions of existing implementations.

---

### Q5. Why does Java disallow multiple inheritance of classes, and how does it resolve the diamond problem with interface `default` methods?
*(Asked in: `uWFalA-JTAc`, `w2tAhgd1s-U`)*

If class `D` could extend both `B` and `C` (which share ancestor `A`), Java would face ambiguity over both **inherited method bodies** and **duplicated instance state** (memory layout conflicts in `A`'s fields, plus constructor initialization order).

Interfaces avoid state conflict (no instance fields), so multiple interface inheritance is allowed. If two interfaces define the same `default` method signature, Java applies **three compile-time resolution rules** (not runtime guesswork!):

1. **Class wins rule:** A method declared in a superclass always beats an interface `default` method.
2. **Most specific interface wins:** If `SubInterface extends SuperInterface`, `SubInterface`'s `default` method wins.
3. **Explicit override required:** If neither rule applies (unrelated interfaces `A` and `B` both define `default void log()`), **compilation fails** until the implementing class overrides `log()` and disambiguates explicitly:

```java
interface A { default String name() { return "A"; } }
interface B { default String name() { return "B"; } }

class C implements A, B {
    @Override
    public String name() {
        return A.super.name() + "+" + B.super.name(); // Explicit disambiguation
    }
}
```

---

### Q6. Can a top-level class be declared `private`? Can a method be both `private` and `protected`?
*(Asked in: `w2tAhgd1s-U`, `oQYNmmV_Tug`)*

- **Top-level class:** Only `public` or package-private (default). Declaring a top-level class `private` or `protected` is a compile-time error because nothing outside it could reference it.
- **Nested (inner or `static` nested) class:** **Yes** — it can be `public`, `protected`, package-private, or `private`, scoped to the enclosing class.
- **`private` + `protected` on the same method:** **No.** Access modifiers are mutually exclusive (`private`, package-private, `protected`, `public`); specifying two fails compilation.

---

### Q7. Can you overload by return type alone? Can you override `static`, `private`, or `final` methods?
*(Asked in: `69z5t7eZOmY`, `uWFalA-JTAc`, `IFVbh-zKZbM`, `oQYNmmV_Tug`)*

- **Overloading by return type alone:** **Invalid.** Overloading (compile-time polymorphism) is resolved by **method name + parameter type list** (erased signature in source/javac). Changing only the return type causes a duplicate method compile error. *(Note: At JVM bytecode level, method descriptors do include the return type, which is how covariant return types generate synthetic bridge methods — but Java source code prohibits overloading solely on return type.)*
- **Overriding `static` methods:** **No.** `static` methods use **static binding** (`invokestatic`) resolved from the *reference type* at compile time. Declaring the same signature in a subclass is **method hiding**, not overriding.
- **Overriding `private` methods:** **No.** `private` methods are invisible to subclasses (`invokespecial` at bytecode level). A same-named method in a subclass is an unrelated brand-new method; adding `@Override` triggers a compile error.
- **Overriding `final` methods:** **No** (compile error), *but* you **can overload** a `final` method in the same class or subclass.

---

### Q8. What does `final` mean on a class, method, field, blank `final` field, and `final List<String>`?
*(Asked in: `69z5t7eZOmY`)*

- **`final class`:** Cannot be subclassed (e.g., `String`, `Integer`, `record` classes).
- **`final method`:** Cannot be overridden by subclasses (allows safe invariants; JIT can devirtualize/inline easily — though HotSpot also inlines non-`final` methods via Class Hierarchy Analysis when there is only one loaded subtype).
- **`final` variable / field:** Reference or primitive value can be assigned **exactly once**.
- **Blank `final` field:** A `final` field declared without an initializer *is valid*. An instance blank `final` must be assigned exactly once in every constructor path (or an instance initializer block). A `static final` blank field must be assigned in a `static` block.
- **`final List<String> items = new ArrayList<>();`:** You **can** call `items.add("x")` or `items.clear()`. `final` freezes the *reference binding*, **not** the internal mutability of the referenced heap object. Use `List.of(...)` or `List.copyOf(...)` for unmodifiable contents.

---

### Q9. How does `static` work, why is `main` `static`, can a `static` method access instance variables, and can you delay a `static` block?
*(Asked in: `69z5t7eZOmY`, `uWFalA-JTAc`, `oQYNmmV_Tug`)*

- **`static`:** Binds the member to the class (`Class<?>` / Metaspace metadata) rather than to individual object instances on the heap.
- **Why `main` is `static`:** The JVM launcher invokes the entry point before any application object exists, avoiding arbitrary constructor requirements. *(Note: JEP 445 / Java 21 preview → finalized in Java 25 simplifies launcher syntax to instance `main()` for beginners, where the JVM instantiates the class via a no-arg constructor.)*
- **Accessing instance fields from a `static` method:** **Not directly**, because there is no implicit `this` reference in a `static` frame. You must obtain/pass an explicit object reference (`user.getName()`).
- **Delaying a `static` block:** A `static` initializer runs **once**, strictly when the class is *initialized* (per JLS §12.4.1 — first active use such as instantiating, reading a non-compile-time-constant `static` field, or calling a `static` method). You cannot defer a `static` block *after* the class initializes; instead, move the logic into a **lazy `static` holder class** (Initialization-on-Demand Holder idiom) or a synchronized/double-checked lazy factory method.

---

### Q10. What is constructor chaining (`this()` vs. `super()`), and why would a constructor be `private`?
*(Asked in: `uWFalA-JTAc`)*

- **Constructor chaining** delegates initialization from one constructor to another within the same class using `this(...)` or to the immediate superclass using `super(...)`. Traditionally, it must be the very first statement (Java 22+ preview / JEP 513 in Java 25 relaxes this with Flexible Constructor Bodies). You cannot call both `this(...)` and `super(...)` in the same constructor.
- **`private` constructors** prevent external `new` calls. Key uses:
  1. **Utility classes** (`java.lang.Math`, `Collections`) — prevents meaningless instantiation.
  2. **Singleton / static factory methods** (`LocalDate.of(...)`, `Optional.of(...)`) — controls instance creation, caching, or returning subtypes.
  3. **Builder pattern** — forces construction through `MyObject.builder()...build()`.

---

### Q11. What is the difference between `int` and `Integer`, autoboxing/unboxing, and `instanceof`?
*(Asked in: `69z5t7eZOmY`, `oQYNmmV_Tug`)*

- **`int`** is a 4-byte stack/register primitive (default field value `0`, cannot be `null`).
- **`Integer`** is an immutable heap reference wrapper (~16 bytes on 64-bit JVM with Compressed Oops: 12-byte object header + 4-byte `int` value, default `null`). Required for generics (`List<Integer>`).
- **Autoboxing / Unboxing:** Syntactic sugar compiled to `Integer.valueOf(i)` and `obj.intValue()`.
  - **Gotcha 1 (`IntegerCache`):** `Integer.valueOf()` caches `-128` to `127`. So `Integer a = 127, b = 127; a == b` is `true`, while `Integer c = 128, d = 128; c == d` is `false`! Always use `.equals()`.
  - **Gotcha 2 (Hidden NPE):** Unboxing a `null` `Integer` (e.g., `if (count == 0)`) throws `NullPointerException`.
  - **Gotcha 3 (Heap churn):** Summing `Integer` in a hot loop boxes/unboxes millions of times; use `int`/`long` or `IntStream`.
- **`instanceof`:** Runtime type check against a class, subclass, or interface (returns `false` safely for `null`). In Java 16+, prefer **pattern matching**: `if (obj instanceof String s && !s.isEmpty())`.

---

### Q12. What key methods come from `java.lang.Object`, and why is `==` dangerous for `String` credential checks?
*(Asked in: `5wSNji4qI-I`, `oQYNmmV_Tug`)*

Every class implicitly extends `Object`, which provides:
- `equals(Object)` & `hashCode()` — logical equality and hash bucket placement.
- `toString()` — human-readable representation (default: `ClassName@hexHashCode`).
- `getClass()` — runtime `Class<?>` token (`final`).
- `wait()`, `notify()`, `notifyAll()` — intrinsic monitor coordination.
- `clone()` (`protected`) & `finalize()` (deprecated for removal in Java 18+ due to unpredictable GC timing and resurrection bugs — use `Cleaner` or `try-with-resources`).

**`==` vs. `.equals()` in authentication:**
- `==` compares **memory reference addresses**, which may accidentally return `true` for interned literals yet return `false` for runtime-deserialized `String` objects from JSON/DB with identical text.
- **Principal security upgrade:** For passwords or tokens, **neither `==` nor `String.equals()` is ideal**!
  1. Never store plaintext passwords — store **Argon2id** or **BCrypt** salted hashes.
  2. When comparing HMAC signatures, API keys, or password hashes, use **`MessageDigest.isEqual(a, b)`** (constant-time comparison) to defeat **timing side-channel attacks**, since `String.equals()` short-circuits on the first mismatched character.

---

### Q13. Why is `String` immutable, how does `+` concatenation work internally, and when do you pick `String` vs. `StringBuilder` vs. `StringBuffer`?
*(Asked in: `uWFalA-JTAc`, `5wSNji4qI-I`, `oQYNmmV_Tug`)*

**Why `String` is immutable:**
1. **String Constant Pool (SCP) safety:** Literals are interned in the heap-resident SCP (moved from PermGen in Java 7). If strings were mutable, changing one user's `"Pune"` would silently corrupt every other reference pointing to `"Pune"`.
2. **Thread safety:** Freely shareable across threads with zero synchronization.
3. **Security & `hashCode` caching:** Safe for class names, file paths, DB URLs, and credentials; `String` lazily caches its `hash` field so `HashMap` lookups are `O(1)` without recomputing.

**Correction on `+` concatenation (Java 8 vs. Java 9+):**
- In **Java 8**, single-expression `a + b + c` compiles to `new StringBuilder().append(a).append(b).append(c).toString()`. Inside a loop, each iteration allocates a fresh `StringBuilder` + `char[]`/`byte[]`, yielding **`O(n^2)` time and GC allocation**.
- In **Java 9+**, `javac` emits **`invokedynamic`** calling `StringConcatFactory.makeConcatWithConstants(...)`, which computes exact length up front and allocates the backing `byte[]` (Compact Strings, Latin-1 or UTF-16) **once**. Still, inside a *loop*, always use an explicit `StringBuilder`!

| Class | Mutability | Thread-Safe? | Internals | Use Case |
|:---|:---|:---|:---|:---|
| `String` | Immutable | Yes | `private final byte[] value` (Java 9+ Compact Strings) | Literals, keys, DTO fields, fixed text |
| `StringBuilder` | Mutable | No | Resizable `byte[]`, unsynchronized | Local variables & loops (including web servers — each request has its own stack-confined builder!) |
| `StringBuffer` | Mutable | Yes | Resizable `byte[]`, `synchronized` methods | Legacy APIs / rare shared mutable buffers |

> **Interview gotcha (`5wSNji4qI-I`):** Even on a web server handling 10,000 concurrent requests, **`StringBuilder` is still the right choice** because each HTTP request creates its *own* local `StringBuilder` inside the method stack frame (zero shared state). Only use `StringBuffer` if *multiple threads mutate the exact same buffer instance*.

---

### Q14. How do you design a custom immutable class, and what are its trade-offs?
*(Asked in: `5wSNji4qI-I`)*

Five strict rules:
1. Declare the class `final` (prevents subclasses from adding mutable state or overriding getters).
2. Make all fields `private final`.
3. Provide **no setters** or mutator methods.
4. Perform **defensive deep copies** of mutable inputs in the constructor **and** return defensive copies (or unmodifiable views) from getters.
5. Do not leak `this` during construction.

```java
public final class OrderSnapshot {
    private final String orderId;
    private final List<String> itemIds;

    public OrderSnapshot(String orderId, List<String> itemIds) {
        this.orderId = Objects.requireNonNull(orderId);
        this.itemIds = List.copyOf(itemIds); // Defensive unmodifiable copy
    }

    public String getOrderId() { return orderId; }
    public List<String> getItemIds() { return itemIds; }
}
```
*(In Java 16+, prefer a `record` — it automatically makes fields `private final` and class `final`, though you still need `List.copyOf(...)` in the compact constructor to guard mutable collections!)*

- **Pros:** Inherently thread-safe, safe `Map`/`Set` keys, easier reasoning/debugging, no defensive locking.
- **Cons:** Higher short-lived allocation rate (more young-gen GC cycles) and memory overhead when modeling frequently mutated large structures.

---

### Q15. Checked vs. unchecked exceptions, `Error` vs. `Exception`, custom exceptions, and `try-catch-finally` return behavior
*(Asked in: `69z5t7eZOmY`, `uWFalA-JTAc`, `oQYNmmV_Tug`)*

- **`Throwable` hierarchy:**
  - **`Error`** (`OutOfMemoryError`, `StackOverflowError`, `NoClassDefFoundError`): Severe JVM/runtime failures — do **not** catch and swallow them in normal application code.
  - **Checked `Exception`** (direct subclasses of `Exception`, e.g., `IOException`, `SQLException`): Compiler forces `try-catch` or `throws`. Use only when the caller can genuinely *recover*.
  - **Unchecked `RuntimeException`** (`NullPointerException`, `IllegalArgumentException`, custom business exceptions like `OrderNotFoundException`): Not compiler-checked; preferred in modern Spring/lambda codebases.
- **Custom exception steps:** Extend `RuntimeException` (preferred in Spring) or `Exception`; provide `(String message)` and `(String message, Throwable cause)` constructors so the **original root-cause stack trace is preserved**.

```java
public class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(String orderId) {
        super("Order not found: " + orderId);
    }
    public OrderNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

- **`try-catch-finally` with `return` in both:** Both blocks execute (the `catch` block prepares its return value), **then `finally` executes and its `return` silently overrides the `catch`/`try` return value *and swallows any pending exception*!** Never `return` from `finally` in production code. Use `try-with-resources` for `AutoCloseable` cleanup.

---

### Q16. What is Java Serialization, what happens without `Serializable`, and what does `transient` do?
*(Asked in: `5wSNji4qI-I`)*

- **Java Native Serialization** (`ObjectOutputStream` / `ObjectInputStream`) converts an object graph into a binary byte stream for persistence or wire transfer. *(Note: JSON serialization via Jackson in Spring Boot does **not** require implementing `java.io.Serializable` — the candidate in `5wSNji4qI-I` conflated the two!)*
- **Missing `Serializable` marker interface:** Calling `ObjectOutputStream.writeObject(obj)` throws `java.io.NotSerializableException` at runtime.
- **`transient` keyword:** Excludes sensitive or derived fields (e.g., passwords, cached calculations, open streams) from Java binary serialization; upon deserialization they receive default values (`null`, `0`, `false`).
- **Principal warning:** Native Java deserialization is a notorious **RCE (Remote Code Execution) attack surface** (gadget chains) and breaks across class evolution unless `serialVersionUID` is managed carefully. For APIs/events, use JSON, Protobuf, or Avro.

---

### Q17. What are the ways to implement a thread-safe Singleton, and which is best? Mention other core design patterns.
*(Asked in: `uWFalA-JTAc`, `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

| Approach | Thread-Safe? | Lazy? | Resists Reflection? | Resists Serialization? | Verdict |
|:---|:---|:---|:---|:---|:---|
| Naive `if (instance == null)` | No | Yes | No | No | Broken in prod |
| `synchronized getInstance()` | Yes | Yes | No | No | Lock contention on every read |
| Double-Checked Locking (`volatile`) | Yes | Yes | No | Needs `readResolve()` | Must mark field `volatile` to prevent instruction reordering |
| Initialization-on-Demand Holder | Yes | Yes | No | Needs `readResolve()` | Clean, zero lock overhead (`<clinit>` guaranteed thread-safe by JVM) |
| **`enum` Singleton** | **Yes** | No | **Yes** | **Yes** | **Best overall** (Joshua Bloch, *Effective Java* Item 3) |

```java
// 1. Recommended: Enum Singleton (immune to reflection, cloning, and deserialization attacks)
public enum ConfigRegistry {
    INSTANCE;

    public String getRegion() {
        return "ap-south-1";
    }
}

// 2. Lazy Holder Idiom (when inheritance or lazy initialization is required)
public final class LazyService {
    private LazyService() {}

    private static final class Holder {
        private static final LazyService INSTANCE = new LazyService();
    }

    public static LazyService getInstance() {
        return Holder.INSTANCE;
    }
}
```
*(In Spring applications, prefer letting the IoC container manage singleton-scoped beans rather than hand-rolling static singletons, which hurt testability.)*

**Other common patterns cited in interviews:**
- **Strategy:** Swappable algorithms behind a common interface (e.g., `PaymentStrategy` for Razorpay/Stripe/PayPal).
- **Factory:** Encapsulates object creation logic without exposing concrete constructors.
- **Builder:** Readable, immutable construction for objects with many optional fields.

---

### Q18. How do you migrate a project from Java 8 to Java 17, and where do `record` and `sealed` classes shine?
*(Asked in: `Mm4P01YVbS4`)*

**Java 17 features replacing boilerplate:**
- **`record`** (Java 16): Concise immutable data carriers (DTOs, API responses, events, composite `Map` keys) — auto-generates `private final` fields, canonical constructor, accessors, `equals`, `hashCode`, `toString`. Note: records are implicitly `final` and **do not** generate mutable setters or JavaBean `getX()` prefixes.
- **`sealed` classes/interfaces** (Java 17): Exhaustive, restricted inheritance hierarchies (`permits`) enabling safe pattern-matching `switch` statements without fragile `default` branches.

```java
public sealed interface PaymentResult permits PaymentSuccess, PaymentFailure {}
public record PaymentSuccess(String txnId, long amountCents) implements PaymentResult {}
public record PaymentFailure(String code, String reason) implements PaymentResult {}
```

**Migration playbook for freshers/team:**
1. **Run `jdeps --jdk-internals`** on compiled JARs/WARs to catch removed internal APIs (`sun.misc.*`, `com.sun.*`).
2. **Audit removed JDK modules** (JAXB, `javax.xml.ws`, `javax.activation` — removed in Java 11; add explicit Maven coordinates).
3. **Check `--illegal-access` / strong encapsulation** (default in Java 16+): older reflection-heavy libraries (Lombok, Mockito, ByteBuddy, Gradle, Jackson, Spring) must be upgraded.
4. **Upgrade build plugins & Spring Boot** (`maven-compiler-plugin`, `maven-surefire-plugin`, Spring Boot 2.7.x intermediate or 3.x with `jakarta.*` namespace).
5. **Validate GC flag changes** (CMS removed in Java 14; G1GC is default — update `-XX:` flags and remove `-XX:MaxPermSize`).
6. **Migrate incrementally:** Compile on JDK 17 with `--release 17`, pass full test/integration suite, benchmark memory/GC, then adopt `record`, text blocks, and pattern matching selectively.

---

## 2. Java 8, Streams & Live Coding Problems

### Q19. What are the major Java 8 features, and should you replace every traditional `for` loop with the Stream API?
*(Asked in: `w2tAhgd1s-U`, `IFVbh-zKZbM`)*

Key Java 8 additions: **Functional interfaces & Lambdas**, **Method References**, **Stream API**, **`Optional`**, **`default`/`static` interface methods**, **`CompletableFuture`**, and **`java.time` (`LocalDate`, `LocalDateTime`, `Instant`, `ZonedDateTime`)**.

> **Correction on the transcript myth (`IFVbh-zKZbM`):** The interviewer stated *"Stream API is faster for larger data sets."* **False in general!** A sequential stream allocates pipeline stages, `Spliterator` objects, and lambda invocations, making it typically **equal or slower** than a primitive indexed `for` loop for tight CPU-bound loops or small collections. Use streams for **declarative clarity, composability, and laziness**; use plain `for` loops when:
> - Collection is small or on an ultra-hot latency path (avoid object/GC overhead).
> - You need checked exceptions, early `break`/`continue`, or indexed mutations.
> - Debugging step-by-step stack traces matters more than functional chaining.
> - **Parallel streams** should **never** be used blindly for I/O or inside shared web server threads because they share `ForkJoinPool.commonPool()`.

---

### Q20. Name the built-in functional interfaces, confirm whether `Runnable` is one, and explain `@FunctionalInterface`.
*(Asked in: `uWFalA-JTAc`, `w2tAhgd1s-U`)*

| Functional Interface | Abstract Method | Signature | Typical Use |
|:---|:---|:---|:---|
| `Predicate<T>` | `test(T)` | `T -> boolean` | Stream `.filter(...)` |
| `Function<T, R>` | `apply(T)` | `T -> R` | Stream `.map(...)` |
| `Consumer<T>` | `accept(T)` | `T -> void` | `.forEach(...)`, logging |
| `Supplier<T>` | `get()` | `() -> T` | Lazy evaluation (`.orElseGet(...)`) |
| `Runnable` | `run()` | `() -> void` | Thread / executor task (yes, it IS a functional interface!) |
| `Callable<V>` | `call()` | `() -> V throws Exception` | Async task returning a value / checked exception |

- **`@FunctionalInterface` is optional:** Any interface with **exactly one abstract method** (excluding `Object` method overrides and `default`/`static`/`private` methods) is a functional interface and accepts lambdas.
- Adding `@FunctionalInterface` makes the compiler **enforce** that invariant so nobody accidentally breaks downstream lambdas by adding a second abstract method.

---

### Q21. How do lambdas let you pass behavior as a parameter, and how do they differ under the hood from anonymous inner classes?
*(Asked in: `w2tAhgd1s-U`, `TNyaG3im0yQ`)*

Any method accepting a functional interface (e.g., `Comparator<String>`, `Predicate<Order>`, `Runnable`) accepts a lambda or method reference — letting you parameterize *behavior* rather than hardcoding branches.

**Under-the-hood difference (critical JVM insight):**
- **Anonymous inner class:** `javac` generates a separate `Outer$1.class` file on disk and instantiates a new object each time. `this` refers to the *anonymous class instance*.
- **Lambda expression:** `javac` emits **`invokedynamic`** linked to `LambdaMetafactory.metafactory(...)` at runtime. No extra `.class` file is generated; non-capturing lambdas are typically cached as a singleton instance. `this` refers to the *enclosing class instance*, and captured local variables must be **effectively `final`**.

---

### Q22. What is the difference between `Stream.map()` and `Stream.flatMap()`?
*(Asked in: `uWFalA-JTAc`)*

- **`map()` (1-to-1):** Transforms each element `T` into exactly one `R` (`Stream<T>` → `Stream<R>`).
- **`flatMap()` (1-to-N, flattened):** Transforms each element `T` into a `Stream<R>` and concatenates all inner streams into a single flat `Stream<R>`.

```java
List<List<String>> nested = List.of(List.of("a", "b"), List.of("c", "d"));

List<String> flat = nested.stream()
    .flatMap(Collection::stream) // ["a", "b", "c", "d"]
    .toList();
```
*(Common real-world use: extracting all line items across a `List<Order>`, or unwrapping `Stream<Optional<User>>` with `.flatMap(Optional::stream)`.)*

---

### Q23. How do you use `Optional` to prevent `NullPointerException` safely, and what anti-patterns should you avoid?
*(Asked in: `w2tAhgd1s-U`)*

Use `Optional<T>` **as a method return type** to signal explicitly that a result may be absent:

```java
// Preferred: lazy fallback with orElseGet(), never eager DB call inside orElse()
User user = userRepo.findById(id)
    .orElseThrow(() -> new UserNotFoundException(id));

String displayName = userRepo.findById(id)
    .map(User::name)
    .orElse("Guest");
```

**Anti-patterns to avoid:**
1. **`orElse(expensiveCall())`:** Evaluates `expensiveCall()` **even when the `Optional` is present!** Always use `orElseGet(() -> expensiveCall())` for computed fallbacks.
2. **`.orElse(null)` inside business code:** Defeats the purpose of `Optional` (reintroduces null checks).
3. **`Optional` as entity fields, DTO fields, or method parameters:** Not `Serializable`, adds heap wrapper overhead, and complicates Jackson/JPA mappings.
4. **Calling `.get()` without checking `isPresent()`:** Just swaps `NPE` for `NoSuchElementException`.

---

### Q24. Live Coding: Find all integers in a list that start with the digit `1` using Java Streams.
*(Asked in: `IFVbh-zKZbM`)*

```java
import java.util.List;

public class StartsWithOne {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 11, 12, 32, 33, 17, 105, -14);

        List<Integer> result = nums.stream()
            .filter(n -> String.valueOf(Math.abs((long) n)).startsWith("1"))
            .toList(); // Java 16+ unmodifiable list

        System.out.println(result); // [1, 11, 12, 17, 105, -14]
    }
}
```
- **Edge cases covered:**
  - `Math.abs((long) n)` prevents integer overflow on `Integer.MIN_VALUE` and handles negative numbers cleanly (if negatives should be excluded, omit `Math.abs`).
  - Keeping the output type as `List<Integer>` (instead of `List<String>` as in the transcript) preserves type safety.
  - Note: In Java, `Collectors.toList()` requires `import java.util.stream.Collectors;`, whereas Java 16+ `.toList()` works out of the box.

---

### Q25. Live Coding: Group words by their length using `Collectors.groupingBy()`.
*(Asked in: `IFVbh-zKZbM`)*

```java
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class GroupWordsByLength {
    public static void main(String[] args) {
        List<String> words = List.of("cat", "apple", "dog", "banana", "kiwi", "pear");

        Map<Integer, List<String>> grouped = words.stream()
            .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));

        grouped.forEach((len, list) -> System.out.println(len + " = " + list));
    }
}
```
**Output:**
```text
3 = [cat, dog]
4 = [kiwi, pear]
5 = [apple]
6 = [banana]
```
*(In the transcript, the candidate's code failed to compile due to missing `import java.util.stream.Collectors;` and typoed `Collectors` plus calling `forEach(entry -> ...)` on a `Map` instead of `BiConsumer (k, v) -> ...`!)*

---

### Q26. Live Coding: Sort a list of strings by length using a lambda expression (vs. anonymous `Comparator`).
*(Asked in: `TNyaG3im0yQ`)*

```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class SortByLength {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("banana", "cat", "apple", "kiwi"));

        // Lambda form
        names.sort((a, b) -> Integer.compare(a.length(), b.length()));

        // Even cleaner idiomatic Java 8+ form with deterministic tie-breaker
        names.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));

        System.out.println(names); // [cat, kiwi, apple, banana]
    }
}
```
**Why `Integer.compare(a, b)` instead of `a - b`?** Subtraction risks signed 32-bit integer overflow on extreme values (`Integer.MIN_VALUE - 1`), silently corrupting sort order. Also note: `List.of(...)` is immutable, so wrap in `new ArrayList<>(...)` before calling `.sort(...)` in place.

---

### Q27. Live Coding: Sum a list of integers using `Stream.reduce()`.
*(Asked in: `TNyaG3im0yQ`)*

```java
import java.util.List;

public class StreamSum {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4, 5);

        // Option 1: reduce with identity (safe on empty list -> returns 0)
        int sumReduce = nums.stream().reduce(0, Integer::sum);

        // Option 2: primitive IntStream (zero boxing overhead, fastest)
        int sumPrimitive = nums.stream().mapToInt(Integer::intValue).sum();

        System.out.println(sumReduce + " == " + sumPrimitive); // 15 == 15
    }
}
```
*(In the transcript, the candidate forgot the identity value `0` and called `.get()` on `Optional<Integer>`, which throws `NoSuchElementException` on an empty list!)*

---

### Q28. Live Coding: How do you reverse a large text block efficiently in Java?
*(Asked in: `5wSNji4qI-I`)*

```java
public static String reverseText(String input) {
    if (input == null || input.length() <= 1) {
        return input;
    }
    return new StringBuilder(input).reverse().toString();
}
```
**Under-the-hood nuance:** `StringBuilder.reverse()` runs in **`O(n)` time** and **correctly preserves Unicode surrogate pairs** (e.g., emojis like `"🚀"` remain valid instead of flipping high/low UTF-16 surrogates, which a naive `char[]` swap loop corrupts!). For multi-GB text files, do **not** load the entire string onto the heap — stream chunks in reverse or memory-map carefully.

---

### Q29. Live Coding: Write a thread-safe counter using `synchronized` and compare with `AtomicInteger`.
*(Asked in: `TNyaG3im0yQ`, `WZ3hro-N6qo`)*

```java
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.LongAdder;

// 1. Intrinsic lock (use when protecting compound invariants across multiple fields)
public final class SynchronizedCounter {
    private int count;

    public synchronized void increment() {
        count++; // read -> modify -> write is non-atomic without lock
    }

    public synchronized int get() {
        return count;
    }
}

// 2. Lock-free CAS (best for a single counter under moderate contention)
public final class AtomicCounter {
    private final AtomicInteger count = new AtomicInteger();

    public void increment() { count.incrementAndGet(); }
    public int get() { return count.get(); }
}

// 3. Striped cells (best for ultra-high write contention metrics)
public final class HighContentionCounter {
    private final LongAdder count = new LongAdder();

    public void increment() { count.increment(); }
    public long sum() { return count.sum(); }
}
```
**Why `count++` breaks without sync:** It compiles to 3 distinct steps (read `count`, add `1`, write `count`). Two threads reading `5` concurrently both write `6` — a classic **lost update** race condition.

---

### Q30. Live Coding: Enum-based vs. Holder-based Singleton
*(Asked in: `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

See **Q17** above for full compilable implementations of both `ConfigRegistry.INSTANCE` (`enum`) and `LazyService.Holder` (lazy static nested class) alongside the thread-safety / reflection / serialization comparison matrix.

---

### Q31. What Core Java optimization techniques help when processing millions of records?
*(Asked in: `IFVbh-zKZbM`)*

Ignoring DB/JPA indexing (covered in Section 5), at the **Core Java & JVM layer**:
1. **Algorithmic complexity:** Replace `O(n^2)` nested list lookups (`list.contains()` inside a loop) with `HashSet`/`HashMap` (`O(1)` lookup → `O(n)` total).
2. **Streaming & bounded batching:** Never load millions of rows into a single `List<Entity>`. Process in bounded batches (e.g., 1,000–5,000 records) so young-gen objects die early and avoid Old-Gen promotion / `OutOfMemoryError`.
3. **Avoid autoboxing & allocation churn:** Use primitive arrays, `IntStream`, pre-sized collections (`new ArrayList<>(expectedSize)` and `HashMap.newHashMap(expectedSize)` in Java 19+), and avoid creating regex `Pattern` or `SimpleDateFormat` objects inside loops.
4. **Right concurrency model:** Bounded `ExecutorService` or Virtual Threads (Java 21) for I/O-bound enrichment; carefully sized `ForkJoinPool` for pure CPU crunching.
5. **Measure before tuning:** Profile with **JDK Flight Recorder (JFR)** / **async-profiler** and inspect allocation flame graphs rather than guessing.

---

## 3. Collections, JVM & Concurrency

### Q32. What is the difference between `ArrayList` and `LinkedList`, and when would you actually pick `LinkedList`?
*(Asked in: `Mm4P01YVbS4`)*

| Operation / Property | `ArrayList` | `LinkedList` |
|:---|:---|:---|
| Backing structure | Contiguous `Object[]` (resizes by `1.5x`: `old + (old >> 1)`) | Doubly-linked `Node<E>` (24–40 bytes/node overhead) |
| Random access `get(i)` | `O(1)` | `O(n)` traversal |
| Append at tail | Amortized `O(1)` | `O(1)` (with extra node allocation) |
| Insert/remove at head | `O(n)` (`System.arraycopy`) | `O(1)` |
| CPU cache locality | **Excellent** (fits in 64-byte cache lines) | **Poor** (pointer chasing → L1/L2 cache misses) |

**Principal truth:** In modern JVM apps, **`ArrayList` beats `LinkedList` 95%+ of the time** — even for mid-list insertions, because contiguous `System.arraycopy` leverages SIMD/cache prefetching whereas `LinkedList` pays `O(n)` cache-missing traversal just to reach index `i`! If you genuinely need fast head/tail queue/deque operations, prefer **`ArrayDeque`** (ring buffer, zero node allocation, better locality than `LinkedList`).

---

### Q33. How does `HashMap` work internally, and what changed in Java 8?
*(Asked in: `uWFalA-JTAc`, `Mm4P01YVbS4`)*

1. **Default capacity & load factor:** Backing array `Node<K,V>[] table` initializes lazily on first `put()` with **16 buckets** and **load factor `0.75`** (resize threshold = `12`). Capacity is always a **power of 2**.
2. **Hash perturbation & bucket index:**
   ```java
   int h = (key == null) ? 0 : (key.hashCode() ^ (key.hashCode() >>> 16));
   int index = (n - 1) & h; // Fast bitwise AND (equivalent to h % n when n is power of 2)
   ```
   XOR-ing the upper 16 bits into the lower 16 bits reduces collisions when `n` is small.
3. **Collision resolution (Java 8+):**
   - Initially chains colliding entries in a **singly linked list** (`O(n)` worst case).
   - **Treeification:** When a bucket's list length reaches **`TREEIFY_THRESHOLD = 8`** **AND** total table capacity is at least **`MIN_TREEIFY_CAPACITY = 64`**, the bucket converts into a **Red-Black Tree** (`O(log n)` worst case, preventing hash-flooding DoS attacks). If capacity `< 64`, `HashMap` *resizes* first instead of treeifying.
   - **Untreeification:** During resize, if a tree bucket shrinks to **`UNTREEIFY_THRESHOLD = 6`**, it converts back to a linked list. (Hysteresis gap `6` vs `8` prevents thrashing.)
4. **Java 7 → Java 8 resize fix:** Java 8 appends to the tail (avoiding Java 7's head-insertion order reversal that could create infinite-loop cycles under accidental concurrent mutation — though `HashMap` is still **not** thread-safe!).

---

### Q34. What happens if you override `equals()` without `hashCode()` (or vice versa), or mutate a `HashMap` key after insertion?
*(Asked in: `Mm4P01YVbS4`, `oQYNmmV_Tug`)*

**The `equals()` / `hashCode()` contract:**
- Equal objects (`a.equals(b) == true`) **MUST** return the same `hashCode()`.
- Unequal objects *may* share the same `hashCode()` (hash collision — slower, still correct).
- **Override `equals()` without `hashCode()`:** Two logically equal objects get different identity-based hash codes (`Object.hashCode()`), land in different buckets, and `HashSet` stores **duplicates** while `HashMap.get(newKey)` returns `null`.
- **Override `hashCode()` without `equals()`:** Both land in the same bucket, but `Object.equals()` checks reference identity (`==`), so lookups still fail and duplicates enter `HashSet`.

**Mutable key disaster:**
Suppose you insert `map.put(user, "VIP")` while `user.email = "a@x.com"` (hashes to bucket `3`). Later you mutate `user.email = "b@x.com"` (now hashes to bucket `11`). Calling `map.get(user)` looks in bucket `11`, finds nothing, returns `null` — and worse, the original entry in bucket `3` becomes an **unreachable memory leak** until you clear/drop the map! **Always use immutable keys** (`String`, `UUID`, `Integer`, `record`).

---

### Q35. How does `HashSet` prevent duplicates, how does `LinkedHashSet` differ, and what happens in `TreeSet` when `compareTo()` returns `0`?
*(Asked in: `uWFalA-JTAc`, `Mm4P01YVbS4`, `w2tAhgd1s-U`)*

- **`HashSet`** wraps an internal `HashMap<E, Object>`. Each element is stored as a **key** mapped to a single shared dummy constant `private static final Object PRESENT = new Object();`. Duplicate keys overwrite the dummy value rather than inserting a second entry.
- **`LinkedHashSet`** wraps a `LinkedHashMap` (doubly-linked list threaded through hash entries), preserving **insertion order** with `O(1)` lookup/insert and slightly higher memory per entry.
- **`TreeSet`** wraps a `TreeMap` (Red-Black Tree, `O(log n)`). **Critical trap:** `TreeSet` determines equality using **`compareTo() == 0` (or `Comparator.compare() == 0`), NOT `.equals()`!** If two distinct objects compare to `0` (e.g., two `Employee`s with the same salary when comparing only by salary), **`TreeSet` silently drops the second object as a duplicate!** Always add a deterministic tie-breaker (such as unique `id`).

---

### Q36. Which `Map` implementations allow `null` keys and `null` values?
*(Asked in: `WZ3hro-N6qo`, `uWFalA-JTAc`)*

| Map Implementation | `null` Key? | `null` Value? | Reason |
|:---|:---|:---|:---|
| `HashMap` | Yes (1 max, stored in bucket 0) | Yes (multiple) | Single-threaded lookup supports `containsKey()` |
| `LinkedHashMap` | Yes (1 max) | Yes (multiple) | Inherits `HashMap` semantics |
| `TreeMap` | **No** (with natural ordering) | Yes (multiple) | Must call `key.compareTo(...)`; throws `NPE`. *(A custom null-safe `Comparator` can technically permit one `null` key.)* |
| `ConcurrentHashMap` | **No** | **No** | Eliminates ambiguity between "key absent" vs. "key mapped to `null`" in concurrent code where check-then-act (`containsKey` + `get`) is non-atomic |
| `Map.of(...)` (Java 9+) | **No** | **No** | Throws `NullPointerException` immediately on creation or lookup |

---

### Q37. How do `Comparable` and `Comparator` differ, and how do you handle `null` fields during sorting?
*(Asked in: `Mm4P01YVbS4`, `TNyaG3im0yQ`)*

- **`Comparable<T>`** defines a class's single **natural ordering** (`compareTo(T other)` inside the domain class).
- **`Comparator<T>`** defines **multiple external/contextual orderings** (`compare(T a, T b)` outside the class — e.g., sort employees by salary on Screen A and by joining date on Screen B).

```java
// Null-safe multi-field sorting (zero NPE risk)
Comparator<Employee> byJoiningDate = Comparator.comparing(
    Employee::joiningDate,
    Comparator.nullsLast(Comparator.naturalOrder())
).thenComparing(Employee::id);

employees.sort(byJoiningDate);
```
Without `Comparator.nullsFirst(...)` / `Comparator.nullsLast(...)`, comparing a `null` `LocalDate` throws `NullPointerException` inside `TimSort`.

---

### Q38. What happens when removing items from an `ArrayList` inside a `for-each` loop? Explain Fail-Fast vs. Fail-Safe and `CopyOnWriteArrayList`.
*(Asked in: `Mm4P01YVbS4`)*

Calling `list.remove(item)` inside an enhanced `for (T item : list)` loop throws **`ConcurrentModificationException` (CME)** because the compiler desugars `for-each` into an `Iterator`.

- **Fail-Fast (`ArrayList`, `HashMap`, `HashSet`):** Track a structural modification counter **`modCount`**. On creation, the iterator snapshots `expectedModCount = modCount`. If `list.remove(...)` changes `modCount` without going through the iterator, the next `next()`/`hasNext()` call fails fast with CME. *(Note: CME is **best-effort**, NOT a thread-safety guarantee!)*
- **Safe single-threaded fixes:**
  1. **`list.removeIf(item -> matches(item))`** *(best, Java 8+ — single `O(n)` pass using bitset shifting instead of `O(n^2)` repeated array shifts!)*
  2. **`Iterator.remove()`** (updates `expectedModCount`).
- **Fail-Safe / Weakly Consistent (`CopyOnWriteArrayList`, `ConcurrentHashMap`):**
  - `CopyOnWriteArrayList` creates a **brand-new snapshot copy of the entire underlying array on every write** under a lock; iterators read the immutable snapshot with zero locks and never throw CME.
  - **Trade-off:** Great for **read-heavy, rarely mutated** lists (e.g., event listeners); **terrible** for large or write-heavy lists (severe `O(n)` copy & GC pressure).

---

### Q39. Compare `ConcurrentHashMap` vs. `Collections.synchronizedMap()`, and explain atomic check-then-put.
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `w2tAhgd1s-U`)*

| Aspect | `Collections.synchronizedMap` | `ConcurrentHashMap` (Java 8+) |
|:---|:---|:---|
| Locking granularity | **Single mutex over the entire map** | **Lock-free reads** + **CAS** for empty buckets + `synchronized` **only on the head node of one colliding bucket** |
| Read concurrency | Blocked during any write or read | Fully non-blocking (`volatile` node fields) |
| Iteration | **Must manually wrap iteration in `synchronized(map)`** or risk CME | Weakly consistent — no CME, no external lock |
| Compound ops | Manual external locking | Built-in atomic `putIfAbsent`, `computeIfAbsent`, `merge` |

*(Java 7 CHM used fixed `Segment` locks extending `ReentrantLock`; Java 8 removed segments in favor of CAS + per-bin node locking, drastically reducing memory overhead and contention.)*

**Check-then-put race condition:**
```java
// BROKEN: non-atomic check-then-act (TOCTOU race — two threads both insert!)
if (!cache.containsKey(key)) {
    cache.put(key, loadValue(key));
}

// SAFE & ATOMIC: single atomic operation per bucket
Value v = cache.computeIfAbsent(key, k -> loadValue(k));
```
*(Gotcha: Never perform a slow remote HTTP call inside `computeIfAbsent`, because the bucket head stays locked during the mapping function — blocking other keys hashing to the same bucket! And never recursively modify the same `ConcurrentHashMap` inside `computeIfAbsent` — causes deadlock or `IllegalStateException`.)*

---

### Q40. What is the difference between a process and a thread, ways to create threads, and Java's thread lifecycle states?
*(Asked in: `WZ3hro-N6qo`, `uWFalA-JTAc`)*

- **Process:** Isolated OS execution unit with its own virtual address space, heap, file descriptors, and PID. Expensive context switch (TLB flush).
- **Thread:** Lightweight execution unit inside a process; shares heap & Metaspace with sibling threads while keeping its own **PC register, JVM stack, and native stack** (~1 MB default OS stack per platform thread; Java 21 **Virtual Threads** reduce this to hundreds of bytes on the heap for I/O-bound workloads!).

**Ways to create threads / execute async work:**
1. **`ExecutorService` (preferred in production):** Reuses bounded pooled threads, separates task submission from lifecycle, supports `Callable<V>`/`Future<V>` and graceful shutdown.
2. **Implement `Runnable` / `Callable`:** Preserves single-inheritance slot and separates *task* from *thread*.
3. **Extend `Thread`:** Rarely used — couples task to thread lifecycle and wastes single class inheritance.

**`Thread.State` lifecycle (6 exact states):**
`NEW` → `RUNNABLE` (ready OR actively executing on CPU) ↔ `BLOCKED` (waiting to acquire an intrinsic monitor lock) / `WAITING` (indefinite: `wait()`, `join()`, `LockSupport.park()`) / `TIMED_WAITING` (`sleep(ms)`, `wait(ms)`) → `TERMINATED`.

---

### Q41. What happens if you call `run()` directly, call `start()` twice, or submit 1,000 tasks to a 5-thread fixed pool?
*(Asked in: `WZ3hro-N6qo`)*

- **Calling `t.run()` directly:** Runs synchronously on the **caller's current thread** (e.g., `main`). No new OS thread is spawned.
- **Calling `t.start()` twice:** Throws **`IllegalThreadStateException`** — a `Thread` transitions out of `NEW` permanently and cannot be restarted even after `TERMINATED`.
- **Fixed pool (`Executors.newFixedThreadPool(5)`) receiving 1,000 tasks:**
  > **Critical correction on the transcript (`WZ3hro-N6qo`):** The candidate claimed excess tasks go into a *stack* and immediately throw `RejectedExecutionException`. **FALSE!** `Executors.newFixedThreadPool(5)` internally creates a `ThreadPoolExecutor` backed by an **unbounded `LinkedBlockingQueue` (FIFO queue, capacity `Integer.MAX_VALUE`)**!
  - Tasks 1–5 execute on the 5 worker threads.
  - Tasks 6–1,000 **sit in the FIFO queue** — `RejectedExecutionException` is **NOT** thrown!
  - **Production hazard:** Under sustained traffic spikes, an unbounded queue silently balloons heap until **`OutOfMemoryError`**! Always construct **`ThreadPoolExecutor` explicitly with a bounded `ArrayBlockingQueue`** and choose a deliberate `RejectedExecutionHandler` (`AbortPolicy`, `CallerRunsPolicy`, or drop/metric).

---

### Q42. Compare `synchronized` method vs. block, `static synchronized`, and reentrancy (`synchronized` vs. `ReentrantLock`).
*(Asked in: `WZ3hro-N6qo`, `TNyaG3im0yQ`)*

- **`synchronized` instance method:** Locks the entire method on `this`.
- **`synchronized (privateLock)` block:** Locks only the critical section (minimizes contention) and prevents external callers from accidentally synchronizing on `this`.
- **`static synchronized` method:** Locks on **`MyClass.class`**, a completely different monitor from `this`! Therefore, a `static synchronized` method and an instance `synchronized` method **can execute concurrently** on two threads.

> **Critical correction on the transcript (`WZ3hro-N6qo`):** The candidate claimed a thread **cannot** re-enter a `synchronized` block it already holds. **FALSE! Intrinsic `synchronized` locks ARE reentrant in Java!** Each object monitor maintains an owner thread reference and an acquisition counter (incremented on re-entry, decremented on exit; released when count hits `0`). Otherwise a synchronized method calling another synchronized method on `this` would instantly deadlock!

**When to choose `ReentrantLock` over `synchronized`:**
- Need **non-blocking acquisition** (`tryLock()`) or **timeout** (`tryLock(100, MILLISECONDS)`).
- Need **interruptible lock wait** (`lockInterruptibly()`).
- Need **fairness policy** (`new ReentrantLock(true)`).
- Need **multiple `Condition` queues** (separate `notFull` / `notEmpty` signals).
- Always unlock in a **`finally`** block!

---

### Q43. If a counter is marked `volatile` and 10 threads increment it, is the final count correct? Where IS `volatile` right?
*(Asked in: `WZ3hro-N6qo`, `IFVbh-zKZbM`, `oQYNmmV_Tug`)*

**No — lost updates will occur!**
- **`volatile` guarantees:**
  1. **Memory visibility:** Writes flush directly past CPU store buffers / L1 cache to main memory; subsequent reads observe the latest write (`happens-before` edge).
  2. **Ordering (prevents instruction reordering):** Inserts JVM memory barriers (`LoadLoad`, `LoadStore`, `StoreStore`, `StoreLoad` on x86/ARM).
- **`volatile` does NOT guarantee atomicity** for compound read-modify-write ops like `count++`.

**Valid production uses for `volatile`:**
1. **Simple state/stop flags:** `private volatile boolean running = true;` (one writer, multiple readers).
2. **Publishing immutable object references:** Swapping a config snapshot reference atomically.
3. **Double-Checked Locking (DCL):** Prevents another thread from observing a partially constructed singleton reference due to instruction reordering.

---

### Q44. What are all the main ways to achieve thread safety in Java?
*(Asked in: `IFVbh-zKZbM`)*

1. **Immutability & confinement** (zero locks — best): `record`, immutable objects, stack-confined locals (and careful `ThreadLocal` with mandatory `.remove()` in thread pools!).
2. **Intrinsic locks:** `synchronized` blocks/methods.
3. **Explicit `java.util.concurrent.locks`:** `ReentrantLock`, `ReadWriteLock`, `StampedLock`.
4. **Lock-free atomics (CAS):** `AtomicInteger`, `AtomicReference`, `LongAdder`.
5. **Thread-safe collections:** `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue`.
6. **Visibility flags:** `volatile` (for single-write/flag semantics only).

---

### Q45. How do you call 3 independent external APIs in parallel with `CompletableFuture`, handle failures/timeouts, and avoid starving `ForkJoinPool.commonPool()`?
*(Asked in: `WZ3hro-N6qo`, `69z5t7eZOmY`)*

*(Note: If API `B` depends on `A` and `C` depends on `B` as in `69z5t7eZOmY`, you **cannot** run them in parallel — chain them with `.thenCompose(...)` instead. Run in parallel only when independent!)*

```java
// Dedicated bounded executor for blocking I/O (NEVER rely on ForkJoinPool.commonPool()!)
private final ExecutorService ioPool = new ThreadPoolExecutor(
    16, 32, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(200),
    new ThreadPoolExecutor.CallerRunsPolicy()
);

public AggregatedResponse fetchDashboard(String userId) {
    CompletableFuture<Profile> profileF = CompletableFuture
        .supplyAsync(() -> profileClient.get(userId), ioPool)
        .orTimeout(2, TimeUnit.SECONDS)
        .exceptionally(ex -> Profile.fallback(userId));

    CompletableFuture<List<Order>> ordersF = CompletableFuture
        .supplyAsync(() -> orderClient.getRecent(userId), ioPool)
        .completeOnTimeout(List.of(), 2, TimeUnit.SECONDS)
        .handle((res, ex) -> ex != null ? List.of() : res);

    CompletableFuture<Points> pointsF = CompletableFuture
        .supplyAsync(() -> loyaltyClient.getPoints(userId), ioPool)
        .completeOnTimeout(Points.zero(), 1500, TimeUnit.MILLISECONDS);

    CompletableFuture.allOf(profileF, ordersF, pointsF).join();
    return new AggregatedResponse(profileF.join(), ordersF.join(), pointsF.join());
}
```
**Why avoid `ForkJoinPool.commonPool()` for HTTP/DB calls?** It defaults to **`Runtime.getRuntime().availableProcessors() - 1`** threads shared JVM-wide (including parallel streams and other `CompletableFuture` calls). Blocking I/O stalls every other CPU task in the entire microservice! *(In Java 21+, `Executors.newVirtualThreadPerTaskExecutor()` is ideal for high-concurrency blocking I/O.)*

---

### Q46. Why do memory leaks still happen with Garbage Collection? Compare `OutOfMemoryError` vs. `StackOverflowError` and diagnose high GC CPU.
*(Asked in: `IFVbh-zKZbM`)*

GC reclaims **unreachable** objects (not reachable from GC Roots: stack frames, `static` fields, active threads, JNI refs). **Memory leaks in Java happen when objects are no longer *needed* logically, yet remain strongly *referenced*:**
- Unbounded `static` caches or `Map`s without eviction/TTL.
- **`ThreadLocal` values** not cleared with `.remove()` inside pooled Tomcat/worker threads.
- Unclosed streams/JDBC connections/listeners/callbacks registered on long-lived singletons.
- Mutable keys stuck inside `HashMap` (Q34).

| Error | Memory Region | Classic Cause |
|:---|:---|:---|
| `StackOverflowError` | Thread Stack (`-Xss`) | Unbounded recursion or accidental mutual recursion |
| `OutOfMemoryError: Java heap space` | Heap (`-Xmx`) | Unbounded cache, loading millions of rows into memory, memory leak |
| `OutOfMemoryError: Metaspace` | Native Metaspace | ClassLoader leak (repeated dynamic proxy/redeploy generation) |
| `OutOfMemoryError: GC overhead limit exceeded` | Heap + GC CPU | JVM spending `>98%` CPU in GC recovering `<2%` heap |

**Diagnosing high CPU caused by excessive GC:**
1. Enable GC logs (`-Xlog:gc*:file=gc.log:time,uptime,level,tags`) and inspect pause times & promotion rate.
2. Check if Old Gen stays near 100% after Full GC (live leak vs. undersized heap).
3. Capture a heap dump (`jcmd <pid> GC.heap_dump heap.hprof` or `-XX:+HeapDumpOnOutOfMemoryError`) and analyze **Dominator Tree / Retained Heap** in Eclipse MAT.
4. Select appropriate collector (**G1GC** balanced default; **ZGC** with `-XX:+UseZGC -XX:+ZGenerational` on Java 21 for sub-millisecond tail latency).

---

## 4. Spring Core, Spring Boot & Security

### Q47. Why did we move from Spring Framework to Spring Boot? What are its trade-offs, and can you build a non-web console app?
*(Asked in: `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

**Advantages over classic Spring MVC:**
1. **Auto-configuration** driven by classpath presence + `@Conditional*` rules (eliminates verbose XML / boilerplate JavaConfig).
2. **Opinionated Starters & BOM** (`spring-boot-dependencies`) managing mutually compatible library versions.
3. **Embedded Servlet/Reactive Container** (Tomcat, Jetty, Undertow, or Netty) packaged as a self-contained executable fat JAR.
4. **Production readiness** via Actuator (`/actuator/health`, `/metrics`, `/prometheus`), externalized config, and profiles.

**Honest disadvantages / trade-offs:**
- **"Magic" indirection & harder debugging** when auto-configuration backs off unexpectedly (mitigated with `--debug`).
- **Slower startup & larger memory footprint** compared to plain Java or GraalVM native/Quarkus/Micronaut (reflection + classpath scanning).
- **Fat JAR bloat & unintended transitive dependencies** if starters are pulled carelessly.

**Can you build a non-web app in Spring Boot?** **Yes.** Omit `spring-boot-starter-web` (or set `spring.main.web-application-type=none`) and implement `CommandLineRunner` or `ApplicationRunner` for batch/CLI jobs.

---

### Q48. Is IoC the same as DI? Compare `BeanFactory` vs. `ApplicationContext` and Spring Bean vs. plain Java object.
*(Asked in: `Mm4P01YVbS4`, `IFVbh-zKZbM`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

- **IoC (Inversion of Control)** is the broad architectural principle: framework controls object creation, lifecycle, and wiring instead of your code calling `new`. **DI (Dependency Injection)** is one *concrete pattern* implementing IoC (others include Service Locator, Template Method, Strategy/Events).
- **Spring Bean vs. plain Java object:** Both live on the JVM heap, but a **Spring Bean** is instantiated, dependency-injected, proxy-wrapped (for `@Transactional`, `@Async`, `@Cacheable`, AOP), and destroyed by the Spring IoC container; a `new Foo()` object receives **none** of those features.

| Aspect | `BeanFactory` | `ApplicationContext` (sub-interface of `BeanFactory`) |
|:---|:---|:---|
| Instantiation timing | Lazy (creates singleton on first `getBean()`) | Eager (pre-instantiates singletons at startup — fails fast) |
| Enterprise features | Basic DI only | AOP auto-proxying, `MessageSource` (i18n), `ApplicationEvent` publishing, `Environment`/profiles, BeanPostProcessors |
| Real usage | Legacy / ultra-constrained environments | Standard container in virtually all Spring Boot apps |

---

### Q49. Compare Constructor, Setter, and Field Injection — and correct the lazy-loading myth.
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

> **Correction on the transcript myth (`Mm4P01YVbS4`):** The candidate claimed *"constructor injection provides lazy loading"* and the interviewer agreed. **FALSE!** Singleton beans using constructor injection are **eagerly instantiated at startup** just like field-injected beans (unless explicitly annotated `@Lazy`).

**Why Constructor Injection IS the gold standard:**
1. **Immutability:** Dependencies can be marked `private final`.
2. **Fail-fast contract:** Object cannot even be constructed in an invalid half-wired state.
3. **Pure unit testing:** Instantiate with `new OrderService(mockRepo)` — zero Spring context or reflection hacks needed!
4. **Early circular-dependency detection:** Fails immediately at startup instead of hiding runtime bugs.

- **Setter injection:** Only for genuinely *optional* dependencies with sensible defaults (or rare reconfiguration).
- **Field injection (`@Autowired` on field):** Discouraged — hides coupling, prevents `final`, relies on reflection, complicates unit testing, and allows "god classes" with 15 dependencies to grow unnoticed.

---

### Q50. What happens when two beans implement the same interface? Compare `@Primary`, `@Qualifier`, and dynamic runtime selection.
*(Asked in: `Mm4P01YVbS4`)*

Startup fails with **`NoUniqueBeanDefinitionException`** (unless injection point specifies which bean to pick):
- **`@Primary`:** Sets the *default* winner across the entire context when no `@Qualifier` is specified.
- **`@Qualifier("stripePayment")`:** Picks a specific bean *at a particular injection site* (always overrides `@Primary`).
- **Dynamic runtime selection (e.g., Razorpay / Stripe / PayPal by user's country):** **Neither `@Primary` nor `@Qualifier` works**, because selection changes per HTTP request! Inject a `Map<String, PaymentService>` (bean name → instance) or a `List<PaymentService>` indexed by supported region (**Strategy Pattern**):

```java
@Service
public class PaymentRouter {
    private final Map<String, PaymentService> providers;

    public PaymentRouter(Map<String, PaymentService> providers) {
        this.providers = providers; // Key = Spring bean name ("stripe", "razorpay", "paypal")
    }

    public Receipt charge(String country, ChargeRequest req) {
        String beanKey = switch (country.toUpperCase()) {
            case "IN" -> "razorpay";
            case "US" -> "stripe";
            default -> "paypal";
        };
        PaymentService provider = providers.get(beanKey);
        if (provider == null) throw new IllegalArgumentException("Unsupported provider: " + beanKey);
        return provider.charge(req);
    }
}
```

---

### Q51. If you inject a `prototype`-scoped bean into a `singleton` bean, how many prototype instances do you get?
*(Asked in: `WZ3hro-N6qo`)*

**Only ONE** — because the singleton bean is instantiated once at startup, and the prototype dependency is resolved and wired once during that construction. Every subsequent call to the singleton reuses the exact same instance!

**Three proper fixes:**
1. **`ObjectProvider<MyPrototype>`** *(cleanest, zero Spring proxy magic)* — call `provider.getObject()` on demand.
2. **`@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)`** — injects a CGLIB scoped proxy that resolves a fresh bean on every method call. *(Watch out for performance overhead and calling `equals()`/field access.)*
3. **`@Lookup` method injection** (classic container-managed factory method).

---

### Q52. What causes circular dependencies in Spring, and how do you fix them? (IoC vs. Jackson!)
*(Asked in: `Mm4P01YVbS4`, `IFVbh-zKZbM`)*

> **Clarification on the transcript (`IFVbh-zKZbM`):** The candidate suggested `@JsonIgnore` and DTOs to fix circular dependencies. That fixes **Jackson JSON serialization infinite recursion** (`Order` → `List<Item>` → `Order` → `StackOverflowError`), **NOT** **Spring IoC bean circular dependencies** (`ServiceA` ↔ `ServiceB`)!

**Spring IoC Circular Dependency (BeanCurrentlyInCreationException):**
- Since **Spring Boot 2.6+**, circular references are **disallowed by default** (fail fast).
- **Best fix (architectural):** Refactor! Extract shared logic into a third `ServiceC` or communicate via Spring `ApplicationEvent`s.
- **Tactical escape hatches (only if refactoring is blocked):** `@Lazy` on one constructor parameter (injects a lazy proxy) — *avoid* enabling `spring.main.allow-circular-references=true` globally.

---

### Q53. Can you interchange `@Component`, `@Service`, `@Repository`, and `@Controller`?
*(Asked in: `uWFalA-JTAc`, `Mm4P01YVbS4`, `TNyaG3im0yQ`)*

All four are meta-annotated with `@Component`, so component scanning registers them as beans — **technically**, `@Service` and `@Component` behave identically. However, **two of them carry real runtime semantics**:
- **`@Repository`:** Enables **`PersistenceExceptionTranslationPostProcessor`**, which wraps vendor-specific JDBC/Hibernate exceptions into Spring's unified unchecked `DataAccessException` hierarchy! Replacing `@Repository` with `@Service` **silently disables that exception translation**.
- **`@Controller` / `@RestController`:** Recognized by `RequestMappingHandlerMapping` to register HTTP handler routes. Replacing `@RestController` with `@Service` breaks URL routing!

---

### Q54. How do `@SpringBootApplication`, component scanning, and auto-configuration work? How do you debug missing beans or unconfigured `DataSource`?
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `oQYNmmV_Tug`)*

`@SpringBootApplication` combines **three annotations**:
1. **`@SpringBootConfiguration`** (specialized `@Configuration`).
2. **`@EnableAutoConfiguration`** — loads candidate configuration classes from **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (Spring Boot 2.7/3.x; replaced legacy `spring.factories`) and evaluates `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, etc.
3. **`@ComponentScan`** — scans the main class's package and all **sub-packages** recursively.

**Common failure scenarios & debugging:**
- **Beans outside main package:** Silently ignored → `NoSuchBeanDefinitionException`. Fix by placing `@SpringBootApplication` at the root package or adding `scanBasePackages = ...`.
- **Adding `spring-boot-starter-data-jpa` without DB config:** Fails at startup with `Failed to configure a DataSource: 'url' attribute is not specified`. Add datasource URL/credentials, exclude `DataSourceAutoConfiguration`, or include an embedded DB (H2) for tests.
- **Inspecting which auto-configuration created a bean:** Start with `--debug` (`debug=true`) to print the **Condition Evaluation Report** (positive/negative matches), or hit Actuator `/actuator/conditions` and `/actuator/beans`.
- **Debugging `NoSuchBeanDefinitionException` checklist:** (1) Stereotype annotation present? (2) Inside scanned base package? (3) Excluded by `@Profile` or `@Conditional*`? (4) Maven multi-module JAR included as a dependency? (5) Interface has `>0` matching impls?

---

### Q55. How do you disable/override auto-configuration, define your own `ObjectMapper`/`DataSource`, and build a custom Spring Boot starter?
*(Asked in: `WZ3hro-N6qo`, `w2tAhgd1s-U`, `oQYNmmV_Tug`)*

- **Disable a specific auto-configuration class:**
  - Code: `@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})`
  - Property: `spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration`
- **Override an auto-configured bean (e.g., `ObjectMapper`, `DataSource`):** Most Spring Boot auto-config beans carry **`@ConditionalOnMissingBean`**. Simply declare your own `@Bean` of that type and Spring Boot automatically **backs off** and uses yours! *(Tip: to *customize* rather than replace, inject `Jackson2ObjectMapperBuilderCustomizer`.)*
- **Building a custom internal starter** *(correction on `WZ3hro-N6qo`, which described Config Server instead of a starter!)*:
  1. Create a library module `company-logging-starter`.
  2. Define `@AutoConfiguration` class + `@ConfigurationProperties(prefix = "company.logging")` + `@ConditionalOnProperty` / `@ConditionalOnMissingBean`.
  3. Register the `@AutoConfiguration` FQCN inside `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
  4. Publish to internal Maven/Artifactory — all 5 microservices simply add one `<dependency>`!

---

### Q56. What is Spring Boot's property precedence? Compare `@Value` vs. `@ConfigurationProperties`, `@Profile`, and YAML gotchas.
*(Asked in: `WZ3hro-N6qo`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

**Precedence (highest wins):**
1. Command-line arguments (`--server.port=9090`)
2. OS Environment variables (`SERVER_PORT=9090`)
3. External profile-specific config (`application-prod.properties` / `.yml`)
4. External base config (`application.properties` / `.yml`)
5. Packaged jar profile-specific (`classpath:/application-prod.properties`)
6. Packaged jar base (`classpath:/application.properties`)

*(So between `application.properties`, `application-prod.properties`, and an OS env var → **OS env var wins**; CLI arg beats env var.)*

- **`@Value("${app.timeout}")`** — fine for 1–2 isolated scalars; no type-safe nested binding, no JSR-303 validation.
- **`@ConfigurationProperties(prefix = "app")`** — strongly typed, supports relaxed binding (`APP_MAX_RETRIES` ↔ `maxRetries`), nested records, IDE metadata, and **`@Validated`** startup verification (recommended for real config!).
- **`@Profile("dev")`** — restricts bean creation to active profiles (`spring.profiles.active=dev`).
- **YAML migration failure:** Indentation uses **spaces only (never tabs)**; unquoted `yes`/`no`/`on`/`off` parse as booleans in YAML 1.1; duplicate mapping keys fail SnakeYAML parsing; inconsistent colon spacing (`key:value` vs `key: value`).

---

### Q57. How does Spring AOP work under the hood? Explain the self-invocation trap, `private`/`final` methods, and timing pointcuts.
*(Asked in: `69z5t7eZOmY`, `WZ3hro-N6qo`)*

Spring AOP wraps beans in **runtime dynamic proxies**:
- **JDK Dynamic Proxy** (interface-based) or **CGLIB Subclass Proxy** (default in Spring Boot 2+/3+ via `spring.aop.proxy-target-class=true`).

**Two classic traps:**
1. **Self-invocation trap:** `this.helperMethod()` inside the same bean **bypasses the proxy completely**, so `@Transactional`, `@Async`, `@Cacheable`, and custom `@Around` aspects **do not execute**! **Fix:** Extract `helperMethod()` into a separate collaborating bean (cleanest) or inject `ObjectProvider<Self>`.
2. **`private` and `final` methods:** CGLIB subclasses the target class and overrides methods. It **cannot override `private` or `final` methods**, so aspects silently never fire! *(Full bytecode weaving via AspectJ is required if you ever truly need those.)*

```java
@Aspect
@Component
public class ServiceTimingAspect {
    private static final Logger log = LoggerFactory.getLogger(ServiceTimingAspect.class);

    @Around("within(@org.springframework.stereotype.Service *)")
    public Object measure(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed();
        } finally {
            long ms = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            log.info("{} took {} ms", pjp.getSignature().toShortString(), ms);
        }
    }
}
```

---

### Q58. What makes an API truly RESTful? Explain `PUT` vs. `PATCH`, idempotency on retries, and HTTP status codes (`201`, `404`, `4xx` vs. `5xx`).
*(Asked in: `69z5t7eZOmY`, `w2tAhgd1s-U`, `5wSNji4qI-I`)*

Returning JSON alone does **NOT** make an API RESTful (that's just JSON-over-HTTP / RPC). REST requires: **resource-oriented URIs** (`/orders/101`, nouns not verbs), **proper HTTP method semantics**, **stateless requests** (no server HTTP session), **accurate HTTP status codes**, **cacheability headers**, and uniform representation.

| Method | Semantics | Idempotent? | Safe to retry 3x after timeout? |
|:---|:---|:---|:---|
| `GET` | Read resource | Yes | Yes |
| `POST` | Create / non-idempotent command | **No** | **No** — unless guarded by an **`Idempotency-Key` header**! |
| `PUT` | Full replacement of resource at target URI | Yes | Yes |
| `PATCH` | Partial update | Not strictly guaranteed (depends on patch op, e.g., `$inc` vs `set`) | Only if written idempotently |
| `DELETE` | Remove resource | Yes | Yes (subsequent calls return `204` or `404`) |

- **GET order by ID not found:** Return **`404 Not Found`**, *not* `200 OK` with empty body! (List search returning zero matches returns `200 OK` with `[]`.)
- **POST create order success:** Return **`201 Created`** (ideally with `Location: /orders/{id}` header).
- **`4xx` vs. `5xx` alerting:** `4xx` signals **client errors** (bad input `400`, unauthenticated `401`, forbidden `403`, missing `404`, conflict `409`). **`5xx` signals server/backend failures** (`500`, `502`, `503`, `504`) — page on-call for `5xx` rate spikes! *(Still monitor sudden `401`/`403`/`404` surges for bad client releases, broken deployments, or credential-stuffing attacks.)*

---

### Q59. Compare `@Controller` vs. `@RestController`, `@ResponseBody`, combining them, and `ResponseEntity<T>` vs. direct return.
*(Asked in: `69z5t7eZOmY`, `5wSNji4qI-I`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

- **`@Controller`:** Return value is resolved by a `ViewResolver` (Thymeleaf/JSP template name) unless annotated with `@ResponseBody`.
- **`@ResponseBody`:** Writes the return object directly into the HTTP response body via **`HttpMessageConverter`** (Jackson `MappingJackson2HttpMessageConverter` for JSON).
- **`@RestController`:** Meta-annotation combining `@Controller` + `@ResponseBody`.
- **Putting both `@Controller` and `@RestController` on one class:** Redundant but harmless — Spring simply treats it as `@RestController`.
- **Specific mappings (`@GetMapping`, `@PostMapping`):** Preferred over verbose `@RequestMapping(method = ...)` for clarity.
- **`ResponseEntity<OrderDto>` vs. returning `OrderDto` directly:** Direct return always yields `200 OK` (or fixed `@ResponseStatus`) with default headers. `ResponseEntity<OrderDto>` gives dynamic control over **HTTP status code** (e.g., `201`, `202`, `404`), **custom headers** (`Location`, `ETag`, `Cache-Control`), and body.

---

### Q60. Design a paginated Hotel Search API and explain standard Spring Boot CRUD package layering.
*(Asked in: `69z5t7eZOmY`, `uWFalA-JTAc`)*

**Hotel search URL & controller:**
```java
@GetMapping("/api/v1/hotels")
public ResponseEntity<Page<HotelDto>> searchHotels(
    @RequestParam(required = false) String city,
    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
    @RequestParam(required = false) BigDecimal minPrice,
    @RequestParam(required = false) BigDecimal maxPrice,
    @PageableDefault(size = 20, sort = "pricePerNight") Pageable pageable
) {
    return ResponseEntity.ok(hotelService.search(city, checkIn, checkOut, minPrice, maxPrice, pageable));
}
```
- **Method:** `GET` (read/search, cacheable, bookmarkable — **not** `POST`), filters as **query params** (`@RequestParam`).
- **Pagination:** Bound `size` (`max-page-size` cap to prevent `?size=1000000` DoS!). For deep pagination on millions of rows, prefer **keyset / cursor pagination** (`WHERE id > :lastId LIMIT 20`) over SQL `OFFSET 500000`.
- **CRUD layering:** `controller` (HTTP, `@Valid`, DTOs only — never expose `@Entity`!) → `service` (business invariants, `@Transactional`) → `repository` (Spring Data JPA) → `domain/entity` + `dto` + `exception`.

---

### Q61. How do `@RestControllerAdvice`, `@ControllerAdvice`, and `@ExceptionHandler` work?
*(Asked in: `69z5t7eZOmY`, `w2tAhgd1s-U`, `oQYNmmV_Tug`)*

- **`@ControllerAdvice`:** Cross-cutting global interceptor for exceptions thrown across controllers (classic MVC views).
- **`@RestControllerAdvice`:** `@ControllerAdvice` + `@ResponseBody` — serializes error payloads directly to JSON (standard for REST APIs, ideally returning **RFC 9457 `ProblemDetail`** built into Spring Boot 3!).

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(OrderNotFoundException.class)
    public ProblemDetail handleNotFound(OrderNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Order Not Found");
        return pd;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        pd.setProperty("errors", ex.getBindingResult().getFieldErrors().stream()
            .collect(Collectors.toMap(FieldError::getField, fe -> Objects.toString(fe.getDefaultMessage(), "invalid"), (a, b) -> a)));
        return pd;
    }
}
```
Always include a catch-all `@ExceptionHandler(Exception.class)` that logs the full stack trace internally (with correlation/trace ID) and returns a **generic `500` message** — never leak SQL queries or stack traces to clients!

---

### Q62. How do request validation (`@Valid`), file uploads (`MultipartFile` vs. S3), and CORS preflight work?
*(Asked in: `5wSNji4qI-I`, `oQYNmmV_Tug`)*

- **Validation:** Add `spring-boot-starter-validation`, annotate DTO fields (`@NotBlank`, `@Email`, `@Min`, `@Positive`, `@Size`), and put **`@Valid`** on `@RequestBody`. On method parameters (`@RequestParam`/`@PathVariable`), annotate the controller with `@Validated`.
- **File uploads:** Accept `@RequestParam("file") MultipartFile file` (Spring Boot auto-configures `StandardServletMultipartResolver`). **Never store large images/PDFs as DB `BLOB`s** — they bloat backups, buffer pool, and DB RAM. Store files in **object storage (AWS S3 / GCS)** using **presigned upload URLs** when possible (so large uploads never tie up Tomcat threads!) and store only the metadata + object key/URL in the DB.
- **CORS error despite `@CrossOrigin`:**
  1. Missing allowed HTTP methods (`OPTIONS` preflight, `PUT`, `DELETE`, `PATCH`) or custom headers (`Authorization`, `Content-Type`).
  2. **Spring Security runs BEFORE Spring MVC's `@CrossOrigin`!** If you don't call `.cors(Customizer.withDefaults())` inside `SecurityFilterChain`, unauthenticated browser **`OPTIONS` preflight requests get rejected with `401`/`403`**!
  3. `allowCredentials(true)` cannot be combined with wildcard `allowedOrigins("*")`. Prefer a centralized `CorsConfigurationSource` bean instead of scattering `@CrossOrigin`.

---

### Q63. Authentication vs. Authorization, Spring Security + JWT structure, OAuth 2.0 vs. JWT, Access vs. Refresh tokens, and login returning `403`.
*(Asked in: `69z5t7eZOmY`, `IFVbh-zKZbM`, `5wSNji4qI-I`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

- **Authentication (401):** *"Who are you?"* (verifying credentials/token).
- **Authorization (403):** *"What are you allowed to do?"* (RBAC/ABAC via `@EnableMethodSecurity` + `@PreAuthorize("hasRole('ADMIN')")` / `@PostAuthorize`).
- **JWT (`header.payload.signature`):** Base64URL-encoded JSON — **signed, NOT encrypted**! Never put passwords/PII inside a JWT payload.
  > **Correction on the transcript (`oQYNmmV_Tug`):** JWT is **NOT** a server-side session! It is a **stateless, self-contained token** verified by signature (HMAC `HS256` or asymmetric RSA/ECDSA `RS256`/`ES256`). **OAuth 2.0** is an *authorization delegation framework* (authorization code + PKCE, client credentials) — JWT is just one *token format* OAuth 2.0 can issue.
- **Access Token vs. Refresh Token:**
  - **Access token:** Short-lived (5–15 min), sent in `Authorization: Bearer <token>`.
  - **Refresh token:** Long-lived (days/weeks), rotated on use, stored in an **`HttpOnly; Secure; SameSite=Strict`** cookie (revoked server-side on logout/compromise).
- **Why `/login` returns `403 Forbidden`:**
  1. **CSRF protection** is enabled by default for state-changing `POST` requests (for stateless JWT APIs, disable CSRF; for cookie sessions, keep CSRF enabled!).
  2. `/login` wasn't added to `.requestMatchers("/api/auth/**").permitAll()`.
  3. `UserDetails` authority lacks the expected `ROLE_` prefix.

---

### Q64. Compare `@Cacheable`, `@CachePut`, and `@CacheEvict`, and explain why `spring-boot-devtools` must NOT run in production.
*(Asked in: `Mm4P01YVbS4`, `w2tAhgd1s-U`, `oQYNmmV_Tug`)*

| Annotation | Runs Method Body? | Cache Behavior | Typical Use |
|:---|:---|:---|:---|
| `@Cacheable` | **Only on cache miss** | Returns cached value on hit; stores return value on miss | Read-heavy lookups (`getProductById`) |
| `@CachePut` | **Always** | Executes method and **updates** cache entry | Write-through updates (`updateProduct`) |
| `@CacheEvict` | Always | **Removes** entry (or `allEntries = true`) | Deletes / invalidations (`deleteProduct`) |

- In distributed microservices, use a shared cache like **Redis** (not local `ConcurrentMapCache`!) with explicit **TTL**, JSON serialization, and awareness of the **AOP self-invocation trap** (Q57).
- **`spring-boot-devtools`:** Provides automatic local restart and disables template caching. **Spring Boot automatically disables devtools when launched as a packaged fat JAR** (`java -jar`), and Maven's `<optional>true</optional>` excludes it from repackaging — still, never force-enable it in production (security/restart hazards via remote devtools!).

---

### Q65. How do you unit test a Spring Boot controller (e.g., missing mobile number returns `400`)?
*(Asked in: `69z5t7eZOmY`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

Use **`@WebMvcTest`** (slice test — loads only the web layer, filters, Jackson, and `@Valid` validation, NOT the entire DB context) plus **`@MockitoBean`** (Spring Boot 3.4+; `@MockBean` in older Boot) to mock the service layer:

```java
@WebMvcTest(AccountController.class)
class AccountControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean AccountService accountService;

    @Test
    void createAccount_returns400_whenMobileMissing() throws Exception {
        mockMvc.perform(post("/api/v1/accounts")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Alice\"}"))
            .andExpect(status().isBadRequest());

        verifyNoInteractions(accountService);
    }
}
```
- **Pure service tests:** Use `@ExtendWith(MockitoExtension.class)` with `@Mock` + `@InjectMocks` (milliseconds, no Spring context). Note: JUnit 5 uses `@BeforeEach`/`@AfterEach`/`@BeforeAll`/`@AfterAll` (replacing JUnit 4 `@Before`/`@After`).

---

### Q66. How do Actuator, SLF4J/Logback work, and how do you fix a Spring Boot app taking 90 seconds to start?
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

- **Actuator:** Exposes `/actuator/health` (liveness/readiness probes for Kubernetes), `/metrics`, `/prometheus`, `/beans`, `/conditions`, `/env`. **Security rule:** Never expose `env`, `heapdump`, or `beans` publicly without authentication! You can add custom endpoints with `@Endpoint(id = "featureFlags")` + `@ReadOperation`.
- **Logging:** **SLF4J** is the logging facade; **Logback** is the default implementation. Always log **structured JSON** (with `traceId`/`spanId` in MDC) for log aggregation (ELK, Loki, Splunk, CloudWatch) — Actuator does *not* provide dashboards.
- **Debugging a 90-second startup:**
  1. Enable **Startup Actuator / `BufferingApplicationStartup`** to capture exact millisecond cost of every bean creation. *(Zipkin traces runtime HTTP requests, NOT JVM startup!)*
  2. Common culprits: broad `@ComponentScan`, Hibernate `ddl-auto=validate`/schema scanning over thousands of entities, remote HTTP calls inside `@PostConstruct`, bloated classpath auto-configurations, or undersized container CPU throttling (K8s CPU limit starving startup JIT).
  3. Fixes: Exclude unused auto-configs, move slow warmup off startup thread, tune K8s startup CPU bursts, or enable **Spring Boot CDS (Class Data Sharing)** / **AOT** (or `spring.main.lazy-initialization=true` **only** for dev — in prod, lazy init shifts latency and errors to the first user request!).

---

### Q67. What is Spring AI, and how does it differ from calling an LLM provider directly?
*(Asked in: `oQYNmmV_Tug`)*

**Spring AI** is a portable Spring abstraction over LLM providers (OpenAI, Vertex AI Gemini, Anthropic, Ollama, AWS Bedrock) — analogous to what **Spring Data** is for databases or **SLF4J** is for loggers:
- Unified `ChatClient` / `EmbeddingModel` / `VectorStore` APIs (swap models via starter dependency + config).
- Built-in **Advisors** (RAG retrieval, conversation memory, guardrails), **Structured Outputs** (mapping LLM JSON to Java `record`s), and **Tool / Function Calling** (`@Tool`).

---

## 5. Spring Data JPA, Hibernate & SQL / Database

### Q68. Compare Spring Data JPA vs. raw JDBC, and `CrudRepository` vs. `PagingAndSortingRepository` vs. `JpaRepository`.
*(Asked in: `IFVbh-zKZbM`, `TNyaG3im0yQ`)*

- **JDBC:** Low-level SQL API — explicit `PreparedStatement`, `ResultSet` mapping, full SQL control, lowest overhead (great for bulk ETL, complex analytical CTEs, or Spring `JdbcClient`).
- **Spring Data JPA (over Hibernate):** Eliminates CRUD boilerplate, provides derived query methods (`findByEmail`), pagination, dirty checking, L1 persistence context caching, and JPQL/Criteria API. *(Trade-off: easy to accidentally trigger N+1 queries or over-fetch huge entity graphs!)*

| Repository Interface | Extends | Key Added Capabilities |
|:---|:---|:---|
| `CrudRepository<T, ID>` | `Repository` | `save`, `findById`, `findAll`, `delete`, `count` |
| `PagingAndSortingRepository<T, ID>` | `Repository` *(note: decoupled from `CrudRepository` in Spring Data 3.0!)* | `findAll(Pageable)`, `findAll(Sort)` |
| `ListCrudRepository` / `JpaRepository<T, ID>` | `ListCrudRepository` + `ListPagingAndSortingRepository` + `QueryByExampleExecutor` | Returns `List<T>` instead of `Iterable<T>`, plus `flush()`, `saveAndFlush()`, `deleteAllInBatch()`, `getReferenceById()` |

---

### Q69. Explain `@Entity`, `@Id`, `@OneToMany` / `@ManyToOne`, `mappedBy`, and what happens if `@Id` is missing.
*(Asked in: `uWFalA-JTAc`, `oQYNmmV_Tug`)*

- **`@Entity`:** Marks a class as a persistent domain object mapped to a database table (requires a non-`final` class and a `protected` or `public` no-arg constructor for Hibernate proxies).
- **`@Id`:** Designates the primary key column. If omitted, startup fails with Hibernate **`AnnotationException: Entity '...' has no identifier (every '@Entity' class must declare or inherit at least one '@Id' or '@EmbeddedId' property)`**.
- **`@ManyToOne` / `@OneToMany` + `mappedBy`:**
  - The **`@ManyToOne`** side (e.g., `Employee.department`) **owns the foreign key column** (`department_id`).
  - The **`@OneToMany(mappedBy = "department")`** side (e.g., `Department.employees`) is the inverse mirror — omitting `mappedBy` causes Hibernate to create an **unnecessary extra join table** (`department_employees`)!
  - **Production gotcha:** `@OneToMany` defaults to `LAZY`, `@ManyToOne` defaults to **`EAGER`**! Always explicitly set **`fetch = FetchType.LAZY`** on `@ManyToOne` to prevent hidden join explosions, and avoid `CascadeType.REMOVE` blindly on collections.

---

### Q70. How does JPA Optimistic Locking (`@Version`) work, and how do you prevent double-booking the very last flight seat?
*(Asked in: `oQYNmmV_Tug`)*

> **Critical correction on the transcript (`oQYNmmV_Tug`):** The candidate suggested using Java `synchronized` or `ReentrantLock` to prevent two users booking the last seat. **FAILS in production!** Microservices run on **multiple Kubernetes pods/JVMs** — an in-memory JVM lock only synchronizes threads on *one* pod, so User A on Pod 1 and User B on Pod 2 **both book the last seat!**

**Database-backed concurrency control (works across all pods):**
1. **Optimistic Locking (`@Version`):**
   ```sql
   UPDATE flights
   SET available_seats = available_seats - 1, version = version + 1
   WHERE id = :flightId AND version = :expectedVersion AND available_seats > 0;
   ```
   If `0` rows are updated, Hibernate throws **`ObjectOptimisticLockingFailureException`**, and the loser receives `409 Conflict` (or retries cleanly). Best for **low-to-medium contention**.
2. **Atomic Conditional Update (simplest for inventory counters):**
   ```sql
   UPDATE flights
   SET available_seats = available_seats - 1
   WHERE id = :flightId AND available_seats >= :requestedSeats;
   ```
   Check `updatedRows == 1` — executes under a brief DB row lock, **zero retry storm**, impossible to go negative!
3. **Pessimistic Locking (`SELECT ... FOR UPDATE` / `LockModeType.PESSIMISTIC_WRITE`):** Serializes concurrent seat holds on hot flash sales (pair with a short lock timeout + Redis/DB TTL seat-hold expiration so abandoned checkouts release the seat!).
4. **Hard DB uniqueness invariant:** `UNIQUE (flight_instance_id, seat_number)` on active bookings as the final unbreakable safety net!

---

### Q71. How would you design the database schema for a MakeMyTrip-style flight booking feature?
*(Asked in: `oQYNmmV_Tug`)*

Never put flights, schedules, seats, and bookings into one bloated table. Separate **static catalog**, **scheduled instances**, **seat inventory**, and **bookings/payments**:

| Table | Key Columns | Purpose / Invariant |
|:---|:---|:---|
| `airports` | `code` (PK, e.g., `DEL`), `city`, `timezone` | Normalized airport metadata |
| `flights` | `id` (PK), `airline_code`, `flight_number`, `origin_code` (FK), `dest_code` (FK) | Route definition |
| `flight_instances` | `id` (PK), `flight_id` (FK), `departure_utc`, `arrival_utc`, `status`, `aircraft_id` | Specific scheduled departure (store timestamps in UTC!) |
| `flight_seats` | `id` (PK), `flight_instance_id` (FK), `seat_no`, `cabin_class`, `status` (`AVAILABLE`/`HELD`/`BOOKED`), `version`, `hold_expires_at` | `UNIQUE(flight_instance_id, seat_no)` — prevents double booking |
| `bookings` | `id` (PK), `pnr` (UNIQUE), `user_id` (FK), `status` (`PENDING`/`CONFIRMED`/`CANCELLED`), `total_amount`, `idempotency_key` (UNIQUE) | Order lifecycle header |
| `booking_passengers` | `id` (PK), `booking_id` (FK), `full_name`, `flight_seat_id` (FK) | Multi-passenger bookings (1 booking → N passengers/seats) |
| `payments` | `id` (PK), `booking_id` (FK), `provider_ref` (UNIQUE), `amount`, `status` | Reconciliation & idempotent webhooks |

---

### Q72. Explain ACID properties, SQL vs. NoSQL, and how to optimize a JPA query returning millions of rows.
*(Asked in: `uWFalA-JTAc`, `IFVbh-zKZbM`, `TNyaG3im0yQ`)*

- **ACID:**
  - **Atomicity:** All-or-nothing (via WAL / undo logs).
  - **Consistency:** DB transitions strictly between valid invariant states (FKs, `UNIQUE`, `CHECK`).
  - **Isolation:** Concurrent transactions don't corrupt each other (`READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE` — watch for MVCC snapshots & write skew).
  - **Durability:** Committed data survives power loss (`fsync` WAL to disk).
- **SQL vs. NoSQL:** Pick **SQL** (PostgreSQL/MySQL) for strong relational integrity, multi-row ACID transactions, and ad-hoc joins; pick **NoSQL** (MongoDB/DynamoDB/Cassandra/Redis) for flexible documents, ultra-high write throughput, key-value caching, or linear horizontal sharding with relaxed join needs.

**Optimizing a JPA query returning millions of rows:**
1. **Fix N+1 queries:** Inspect SQL logs (`hibernate.generate_statistics=true`); use `JOIN FETCH`, `@EntityGraph`, or `@BatchSize`.
2. **Never return full `@Entity` graphs for read screens:** Use **DTO / Interface projections** (`SELECT new ...Dto(...)`) to fetch only needed columns and bypass Hibernate dirty-checking snapshots!
3. **Keyset (cursor) pagination** (`WHERE id > :cursor ORDER BY id LIMIT 100`) instead of returning millions of rows or deep `OFFSET`.
4. **Covering B+Tree indexes** matching `WHERE` + `ORDER BY` (follow **ESR rule**: Equality → Sort → Range, and leftmost prefix rule); verify with **`EXPLAIN ANALYZE`**.
5. **Streaming/batch jobs:** Use Spring Batch, `Stream<T>` with `@QueryHints(HINT_FETCH_SIZE = "1000")`, and periodically call `entityManager.clear()` so the L1 persistence context doesn't cause `OutOfMemoryError`!

---

## 6. Microservices, Kafka, DevOps & Production Scenarios

### Q73. When should you pick Monolith vs. Microservices, and how do you migrate safely? (Database-per-Service)
*(Asked in: `69z5t7eZOmY`, `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

**Microservices are NOT always better!** Start with a **well-structured Modular Monolith** when:
- Small team (`< 10` engineers), early MVP, unclear domain boundaries, or low independent scaling needs.
- Strong local ACID transactions matter more than independent deployability.

**Move to Microservices when:** Distinct teams need independent release cadences, heterogeneous scaling (e.g., search vs. billing), fault isolation, or polyglot persistence.

**Step-by-step migration (Strangler Fig Pattern — never big-bang rewrite!):**
1. Gather NFRs (SLOs, throughput, consistency, compliance).
2. Identify **bounded contexts** (Order, Payment, Inventory, Notification) using DDD — not technical layers.
3. Introduce an **API Gateway / reverse proxy** in front of the monolith.
4. Extract **one low-risk bounded context at a time** (often Notification or Search first), routing its URLs through the gateway while shadowing/verifying traffic.
5. **Decouple the database (Database-per-Service):** First restrict cross-module SQL joins inside the monolith, sync changes via CDC/Outbox, cut over reads/writes, and finally split schemas/instances so each service owns its private data store (communicating via APIs or events, never shared tables!).

---

### Q74. Compare synchronous vs. asynchronous service-to-service communication (`FeignClient`, `WebClient`, `RestTemplate`, Kafka, RabbitMQ) and dependent chains (`A → B → C`).
*(Asked in: `69z5t7eZOmY`, `WZ3hro-N6qo`, `5wSNji4qI-I`, `TNyaG3im0yQ`)*

| Style | Tools | Best For | Risks |
|:---|:---|:---|:---|
| Synchronous | **`RestClient`** (modern Boot 3.2+ sync), **`WebClient`** (non-blocking reactive), **`OpenFeign`** (declarative) — *note: `RestTemplate` is in maintenance mode* | Caller immediately needs result to render response or validate precondition | Temporal coupling, cascading latency (`p99` multiplies!), thread exhaustion |
| Asynchronous | **Kafka** (distributed durable event log, replayable), **RabbitMQ** (smart broker, flexible routing/task queues) | Notifications, analytics, auditing, eventual-consistency workflows, burst absorption | Eventual consistency, duplicate deliveries (must be **idempotent**!), DLQ ops |

- **Dependent chain (`A → B → C` where `B` needs `A`'s result and `C` needs `B`'s):** You **cannot** execute `A`, `B`, and `C` in parallel because of data dependencies — execute sequentially (or asynchronously off the request thread via an event pipeline / `.thenCompose()`).

---

### Q75. What logic belongs in an API Gateway (vs. out of it), and why might a service registered in Eureka still not be found?
*(Asked in: `Mm4P01YVbS4`, `5wSNji4qI-I`, `oQYNmmV_Tug`)*

**API Gateway responsibilities:**
- **Keep IN:** TLS termination, JWT authentication/signature check, coarse rate limiting, routing/load balancing, CORS, request correlation ID injection, circuit breaking/timeouts.
- **Keep OUT:** Domain business logic, database access, complex multi-service response aggregation (keep that in a dedicated BFF if needed), fine-grained resource ownership authorization.

**Service shows UP in Eureka, yet clients can't reach it:**
1. Caller missing **load-balanced HTTP client** (`@LoadBalanced` on `RestTemplate`/`WebClient.Builder` or Spring Cloud LoadBalancer dependency — plain HTTP clients try DNS lookup for `http://order-service`!).
2. Caller using wrong `spring.application.name` (case/typo mismatch) or `fetch-registry=false`.
3. Container/Docker networking bug: service registered **`localhost` / internal container IP** instead of routable host/IP (`eureka.instance.prefer-ip-address=true`).
4. Stale client registry cache (Eureka clients cache registry ~30s by default).

---

### Q76. How do you stop cascading failures when Service B is slow (10s) or down? (`Resilience4j` Circuit Breaker, Timeouts, Bulkheads)
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

When Service B hangs for 10 seconds, every caller thread in Service A blocks waiting — exhausting Tomcat's default 200 threads, causing Service A (and everything calling A!) to collapse even though A's own code is healthy.

**Defense-in-depth stack (always configure in this order):**
1. **Strict Timeouts (mandatory first!):** Connect timeout (e.g., 500ms) + read timeout (e.g., 1.5s). Never call downstream with infinite timeout!
2. **Circuit Breaker (`Resilience4j`):** Three states — **`CLOSED`** (normal) → **`OPEN`** (fail fast immediately with fallback once failure/slow-call rate breaches threshold in sliding window) → **`HALF_OPEN`** (lets limited probe calls through to test recovery).
3. **Bulkhead:** Isolates thread/connection pools per downstream dependency so a slow Recommendation service cannot starve Checkout.
4. **Bounded Retries with Exponential Backoff + Jitter:** **Only** on idempotent operations and transient failures (`503`/timeout) — never blindly retry `400` or non-idempotent `POST`s (causes retry storms!).

---

### Q77. Why can't `@Transactional` span microservices? Compare Saga Pattern (Payment Failure vs. Notification Failure) and 2PC.
*(Asked in: `WZ3hro-N6qo`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `w2tAhgd1s-U`, `TNyaG3im0yQ`)*

**Why `@Transactional` fails across microservices:** `@Transactional` wraps a method in a Spring proxy bound to a single local `PlatformTransactionManager` and **one JDBC `Connection`/database** (ThreadLocal-bound). It cannot coordinate rollbacks over HTTP or across separate service databases.

- **Two-Phase Commit (2PC / XA):** Strong consistency, **but** holds DB locks across network round-trips, degrades availability, and fails badly on coordinator crashes (rarely used in modern HTTP microservices).
- **Saga Pattern (Eventual Consistency):** Sequence of local ACID transactions, each paired with a **compensating transaction** to undo prior steps on business failure.
  - **Choreography:** Services react to domain events (Kafka) — decoupled, hard to trace at scale.
  - **Orchestration:** Central Saga orchestrator drives steps and compensations — explicit state machine, easier debugging.

**Crucial distinction asked in 4 videos:**
| Failing Step | Roll back Order & Payment with Saga? | Production Action |
|:---|:---|:---|
| **Payment fails** (or Inventory unavailable after payment) | **YES** | Execute compensating actions: cancel order, release reserved inventory, issue refund (if charged) |
| **Notification (SMS/Email) fails** after order + payment succeeded | **NO — NEVER!** | Commit the order! Publish `OrderConfirmed` via **Transactional Outbox → Kafka**; Notification consumer retries with backoff → **Dead Letter Queue (DLQ)** + alert for later replay |

---

### Q78. How does Kafka work, what is `@KafkaListener` vs. `@StreamListener`, and what are real async use cases?
*(Asked in: `69z5t7eZOmY`, `w2tAhgd1s-U`, `TNyaG3im0yQ`)*

- **Kafka** is a distributed, partitioned, append-only commit log. Producers publish keyed events to **Topics** (split into ordered **Partitions**); **Consumer Groups** read partitions in parallel while tracking committed offsets (allowing **replay** even if a consumer was down for hours!).
- **Real use cases:** Notifications (email/SMS/push), employee onboarding fan-out (leave balance, payroll, welcome email), CDC/search indexing, audit trails, fraud scoring, analytics pipelines.
- **`@KafkaListener` vs. `@StreamListener`:**
  - **`@KafkaListener`** (Spring for Apache Kafka): Native, actively maintained, gives direct access to Kafka partitions, headers, offsets, and manual `Acknowledgment`.
  - **`@StreamListener`** (Spring Cloud Stream): **Deprecated and removed in Spring Cloud Stream 4.x!** Replaced by standard **functional bindings** (`Consumer<T>`, `Function<T, R>`, `Supplier<T>`), which decouple code from broker-specific APIs (Kafka vs. RabbitMQ).

---

### Q79. Production Diagnostics: Service unresponsive, "Works in Dev, fails in Prod", and setting up Observability dashboards.
*(Asked in: `Mm4P01YVbS4`, `w2tAhgd1s-U`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

**Service suddenly stops responding (triage order):**
1. **Check golden signals (Prometheus + Grafana):** Latency (`p95`/`p99`), Traffic (RPS), Error rate (`5xx`), Saturation (CPU, heap, GC pauses, DB pool active connections, Tomcat threads).
2. **Check recent deploys/config changes** first (rollback if immediately correlated!).
3. **Inspect distributed traces (OpenTelemetry + Zipkin/Tempo/Jaeger)** to pinpoint which DB query or downstream API stalled.
4. **Search structured logs (ELK / Loki / Splunk)** by `traceId` for OOMs, connection timeouts, deadlocks.
5. **If hung with low CPU:** Capture **thread dump (`jcmd <pid> Thread.print`)** to spot deadlocks or blocked thread pools.

**"Works in Dev, fails in Prod" checklist:** Active profile (`prod` vs `dev`), missing/overridden env vars or secrets, DB schema drift (Flyway/Liquibase), different data volumes (N+1/missing index only hurts at 1M rows!), firewall/DNS/TLS certs, or Spring Security/CORS origin differences.

**Setting up request count, error rate & latency dashboard:** Add `spring-boot-starter-actuator` + **`micrometer-registry-prometheus`**, expose `/actuator/prometheus`, scrape via Prometheus, and visualize RED metrics in Grafana using PromQL (e.g., `http_server_requests_seconds_count`, `rate(...[5m])`, `histogram_quantile(0.99, ...)`).

---

### Q80. Explain Docker, AWS deployment options (EC2, S3, RDS, ECR, EKS), and designing CSV/Excel import-export microservices.
*(Asked in: `69z5t7eZOmY`, `IFVbh-zKZbM`, `5wSNji4qI-I`)*

- **Docker:** Packages your Spring Boot fat JAR + trimmed JRE + OS libraries into an immutable **container image** so it behaves identically across laptop, staging, and prod (use multi-stage builds + non-root user + layered JARs).
- **AWS building blocks:** **S3** (object storage for files/exports), **RDS** (managed PostgreSQL/MySQL with automated backups & Multi-AZ), **ECR** (private Docker image registry), **EC2** (virtual servers), **ECS / EKS** (managed container / Kubernetes orchestration).
- **CSV/Excel import-export at scale:** Never load 500,000 rows into an Apache POI `XSSFWorkbook` on heap (instant `OOM`!). Use **streaming writers** (`SXSSFWorkbook` for Excel or streaming CSV writer), run large imports/exports **asynchronously** (store file in S3 → return `202 Accepted` with job ID → notify/provide presigned download link when ready).

---

### Q81. Maven Deep Dive: Purpose, `clean` vs. `install`, `.m2` repository, version conflict resolution, and `<dependency>` vs. `<dependencies>`.
*(Asked in: `69z5t7eZOmY`, `WZ3hro-N6qo`, `uWFalA-JTAc`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `oQYNmmV_Tug`)*

- **Purpose:** Standardized build lifecycle (`validate → compile → test → package → verify → install → deploy`), declarative dependency & transitive version management via `pom.xml` (and Gradle offers Groovy/Kotlin DSL + faster incremental build cache).
- **`mvn clean` vs. `mvn install`:**
  > **Correction on the transcript (`69z5t7eZOmY`):** `mvn clean` deletes the project's **`target/` directory** (compiled classes & old JARs), **NOT** the `~/.m2/repository` cache! `mvn install` runs through the `install` lifecycle phase, packaging the artifact and copying it into `~/.m2/repository` so other local modules can depend on it.
- **Renaming `~/.m2` to `~/.m3`:** Maven recreates a brand-new `~/.m2/repository` directory on the next build and re-downloads all dependencies from Maven Central/mirror (unless `settings.xml` specifies `<localRepository>`).
- **Stale dependency after bumping `pom.xml`:** Reload Maven project in IDE, run `mvn clean install -U` (`-U` forces update check for snapshots/missing metadata), inspect with `mvn dependency:tree`.
- **Two libraries pulling different Jackson versions:** Maven uses **"nearest definition wins"** (shortest hop distance in the dependency graph — **NOT** highest/latest version!). Ties at equal depth pick the **first declared** in `pom.xml`. Fix explicitly via `<dependencyManagement>` (or Spring Boot BOM).
- **`<dependencies>` vs. `<dependency>`:** `<dependencies>` is the plural container element holding one or more `<dependency>` items (`groupId`, `artifactId`, `version`).

---

### Q82. Git Workflows: `merge` vs. `rebase`, `reset` vs. `revert`, `cherry-pick`, `switch` vs. `checkout`, `stash`, conflicts, and leaked DB passwords!
*(Asked in: `69z5t7eZOmY`, `WZ3hro-N6qo`, `uWFalA-JTAc`, `Mm4P01YVbS4`, `IFVbh-zKZbM`, `w2tAhgd1s-U`, `5wSNji4qI-I`, `oQYNmmV_Tug`, `TNyaG3im0yQ`)*

- **Git vs. GitHub:** Git is the local distributed VCS CLI; GitHub/GitLab/Bitbucket are hosted remote platforms adding PRs, CI/CD, permissions, and code review.
- **`git merge` vs. `git rebase`:**
  - `merge` preserves exact branching history and creates a merge commit.
  - `rebase` **replays** your commits onto the tip of the target branch (linear history, **rewrites commit SHAs** — never rebase commits already pushed to a shared branch!). *(Correction on `Mm4P01YVbS4`: rebase does NOT "delete all previous commits" — it re-applies them cleanly on top of the new base.)*
- **`git reset` vs. `git revert` (buggy commit on shared branch):**
  - **`git revert <sha>`:** Creates a **new inverse commit** undoing the bug while preserving shared history (**safe for shared branches!**).
  - **`git reset` (`--soft`/`--mixed`/`--hard`):** Moves branch pointer backward and rewrites history (use **only** on unpushed local branches).
- **Picking 3–5 specific commits out of 30 into `main`:** **`git cherry-pick <sha1> <sha2> <sha3>`** (note: `squash` collapses *all* 30 into one commit — not selective!).
- **`git switch` vs. `git checkout`:** Prefer `git switch <branch>` (and `git restore`) — clearer, safer separation from file restoration.
- **`git stash` / `git stash pop`:** Temporarily shelves uncommitted tracked changes so you can pull or switch branches cleanly.
- **Merge conflict resolution:** Locate `<<<<<<<` / `=======` / `>>>>>>>` markers, collaborate with the other author if intent is unclear, keep/combine the correct logic, remove markers, **run tests**, `git add`, and commit/continue.
- **Accidentally pushed a DB password to a shared branch (CRITICAL security protocol):**
  > **Correction on the transcript (`Mm4P01YVbS4`, `WZ3hro-N6qo`):** Simply running `git revert` does **NOT** remove the password from Git history — it remains readable in the old commit forever!
  1. **Immediately rotate/revoke the password** (assume it is already scraped and compromised!).
  2. Audit access logs for unauthorized usage during the exposure window.
  3. Purge the secret from history (`git filter-repo` / BFG Repo-Cleaner) + coordinate force-push & re-clone across the team.
  4. Move secrets to Vault / AWS Secrets Manager / env vars and add pre-commit secret scanning (`gitleaks` / push protection).

---

### Q83. How should a junior/mid team use AI coding assistants (GitHub Copilot) safely in production?
*(Asked in: `w2tAhgd1s-U`, `5wSNji4qI-I`)*

- **Where AI excels:** Boilerplate DTOs/mappers, scaffolding JUnit/Mockito tests to lift coverage (e.g., reaching 80%+), explaining unfamiliar error logs, generating regex/SQL drafts.
- **Non-negotiable guardrails:**
  1. **Human owns correctness:** Never merge AI-generated code without understanding every line (watch for subtle edge cases, hallucinated APIs, silent swallowed exceptions, or non-thread-safe code).
  2. **Test behavior, not mocks:** AI-written tests often mirror buggy implementation details (tautological tests) — verify meaningful assertions and failure paths!
  3. **Security & IP hygiene:** Never paste customer PII, production secrets, or proprietary keys into unapproved prompts; keep static analysis (SonarQube, SAST, dependency checks) active in CI.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Fresher & 1–2 Years Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy

Most Fresher and 1–2 YOE candidates recite textbook definitions and stop the moment they finish a keyword. To stand out immediately (even with 1 year of experience), frame answers using four habits:

1. **State the Physical / Business Invariant First:** Before naming annotations or patterns, state what must remain true — e.g., *"Two users must never book the same seat across pods, so an in-memory JVM lock cannot guarantee uniqueness; we need a DB-level atomic conditional update or `@Version` + `UNIQUE` constraint."*
2. **Anchor Answers in Under-the-Hood Mechanics & Numbers:** Cite the exact JVM/Spring/DB mechanism — `16` initial buckets + `0.75` load factor + `8`/`64` treeification in `HashMap`, `ForkJoinPool.commonPool()` sized to `CPU - 1`, `LinkedBlockingQueue` unbounded default in `newFixedThreadPool`, CGLIB proxy bypass on self-invocation, and `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
3. **Call Out the Production Failure Mode Before Asked:** Mention what breaks under load or failure — *"Calling `computeIfAbsent` with a slow HTTP call locks the bucket head"*, *"Notification failure shouldn't roll back a paid order — use Outbox + Kafka + DLQ"*, *"A leaked DB password stays in Git history after `git revert` — rotate first!"*
4. **Close with Day-2 Observability & Testing:** Briefly mention how you verify and operate it — Prometheus RED metrics, `traceId` in structured logs, `--debug` Condition Evaluation Report, `@WebMvcTest` slice tests, or `EXPLAIN ANALYZE`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `Executors.newFixedThreadPool(5)` and submitted 1,000 tasks. Excess tasks immediately throw `RejectedExecutionException`, right?"
* **Junior/Mid Answer:** *"Yes, once all 5 threads are busy, extra tasks hit `RejectedExecutionException`."*
* **Principal Rebuttal:**
  > *"Actually no — `Executors.newFixedThreadPool(5)` uses an **unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`)** by default! Tasks 6 through 1,000 queue silently in memory, so `RejectedExecutionException` never fires; under sustained load, the JVM dies with `OutOfMemoryError`. In production, always construct `ThreadPoolExecutor` directly with a bounded `ArrayBlockingQueue`, explicit rejection policy (`AbortPolicy` or `CallerRunsPolicy`), and queue-depth metrics."*

#### Trap 2: "A user already holds a `synchronized` lock — can that same thread re-enter it? Or should we use `synchronized` to stop double-booking the last flight seat?"
* **Junior/Mid Answer:** *"No, `synchronized` deadlocks on re-entry; only `ReentrantLock` is reentrant. And yes, wrap `bookSeat()` in `synchronized` to stop double-booking."*
* **Principal Rebuttal:**
  > *"Two separate traps here. First, Java's intrinsic **`synchronized` monitor IS reentrant** — the JVM tracks the owning thread and recursion count on the object header/monitor so synchronized methods calling each other on `this` never self-deadlock. Second, `synchronized` (and `ReentrantLock`) only protects threads inside **one JVM**. In a horizontally scaled microservice with multiple pods, two concurrent bookings hit different JVMs and both succeed! Double-booking must be prevented in the **database** via atomic conditional `UPDATE ... WHERE available_seats > 0`, `@Version` optimistic locking, or `SELECT ... FOR UPDATE` backed by a `UNIQUE(flight_instance_id, seat_no)` constraint."*

#### Trap 3: "Constructor injection gives us lazy loading — and circular dependencies are fixed with `@JsonIgnore`, right?"
* **Junior/Mid Answer:** *"Yes! Constructor injection lazily loads beans to save memory, and `@JsonIgnore` resolves circular dependency errors."*
* **Principal Rebuttal:**
  > *"Both mix up unrelated mechanisms. Constructor injection is **eager** for singletons just like field injection (unless annotated `@Lazy`); its real advantages are `final` immutability, fail-fast invariants, and reflection-free unit testing. Similarly, `@JsonIgnore` fixes **Jackson JSON serialization loops** between bidirectional entities (better solved with DTOs), whereas a **Spring IoC circular dependency** (`BeanCurrentlyInCreationException`) is fixed architecturally by extracting shared logic or using events (with `@Lazy` only as a temporary escape hatch)."*

#### Trap 4: "Payment succeeded, inventory is deducted, and the notification SMS failed. Should we trigger a Saga rollback?"
* **Junior/Mid Answer:** *"Yes, use Saga pattern to roll back the order, restore inventory, and refund the customer so everything stays consistent."*
* **Principal Rebuttal:**
  > *"Never roll back a completed revenue transaction just because an email or SMS gateway had a transient outage! Notifications are **non-critical, eventually consistent side effects**. Commit the order + write an `OrderConfirmed` event to an **Outbox table** in the same DB transaction, publish asynchronously to Kafka, and let the Notification consumer retry with exponential backoff (routing poison messages to a **DLQ** with alerts). Reserve Saga compensations for **core business failures** like payment decline or inventory shortage."*

#### Trap 5: "We accidentally pushed our production DB password to `main`. Running `git revert` fixes it, right?"
* **Junior/Mid Answer:** *"Yes, `git revert` removes the password safely without breaking teammates' history."*
* **Principal Rebuttal:**
  > *"`git revert` only adds a **new** commit that deletes the line — the password remains readable in the original commit forever, and automated bots scrape public/leaked repos within seconds. **Step 1 is always rotating/revoking the database credential immediately** and checking audit logs. Only after rotation should you rewrite history (`git filter-repo`) with a coordinated force-push, migrate secrets to Vault/Secrets Manager, and enforce pre-commit secret scanning (`gitleaks`)."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **String `+` & `StringBuilder` on web server** | *"Always uses `StringBuilder`; use `StringBuffer` on web servers for thread safety."* | *"Java 9+ compiles single-expression `+` via `invokedynamic`/`StringConcatFactory`; loops still need explicit `StringBuilder`. Web servers use `StringBuilder` because each request has its own stack-confined instance."* |
| **`ArrayList` vs. `LinkedList`** | *"Use `LinkedList` whenever you insert/delete frequently."* | *"`ArrayList` wins 95%+ of the time due to contiguous memory & CPU cache locality; `LinkedList` suffers pointer-chasing cache misses. Use `ArrayDeque` for queues/deques."* |
| **Removing from `ArrayList` in loop** | *"Switch to `CopyOnWriteArrayList`."* | *"Single-threaded: use `removeIf()` (`O(n)`) or `Iterator.remove()`. `CopyOnWriteArrayList` copies the entire array on every write — great for rare-write listener lists, disastrous for write-heavy lists."* |
| **`volatile` & `CompletableFuture`** | *"`volatile` fixes caching; `CompletableFuture.supplyAsync()` runs calls in parallel."* | *"`volatile` ensures visibility/ordering (memory barriers) but NOT atomicity for `count++`. Pass a dedicated bounded I/O executor (or Virtual Threads) to `supplyAsync()` so blocking HTTP calls never starve `ForkJoinPool.commonPool()`."* |
| **Spring Stereotypes** | *"`@Service` and `@Repository` are just naming labels."* | *"`@Repository` activates `PersistenceExceptionTranslationPostProcessor` to translate JDBC/JPA errors into `DataAccessException`. `@RestController` registers handler mappings."* |
| **REST Retries & `POST`** | *"JSON APIs are REST; retry failed requests 3 times."* | *"REST requires resource URIs, statelessness, accurate status codes (`201`, `404`), and proper verbs. `PUT` is idempotent; never retry `POST` without an `Idempotency-Key` header."* |
| **JWT & OAuth 2.0** | *"JWT is encrypted and stores session state; OAuth is social login."* | *"JWT is Base64URL-encoded and **signed, not encrypted** (never put secrets in payload), enabling stateless verification. OAuth 2.0 is an authorization framework; pair short-lived access tokens with rotated `HttpOnly` refresh cookies."* |
| **Maven Version Conflicts** | *"Maven picks the latest version; `mvn clean` clears `.m2`."* | *"Maven uses **nearest definition wins** (declaration order on ties) — pin via `<dependencyManagement>`/BOM. `mvn clean` deletes `target/`, not `~/.m2/repository`."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
