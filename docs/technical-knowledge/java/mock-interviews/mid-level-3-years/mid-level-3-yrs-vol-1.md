---
id: mid-level-3-yrs-vol-1
title: "Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 1)"
description: "Deduplicated principal-level Q&A bank synthesized from 13 real GenZ Career mock interviews (3 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 1)

This volume distills **13 real GenZ Career mock interviews** spanning **2.5 to 3.7 years of experience** into **64 deduplicated, Principal-grade Q&As**. Overlapping questions across sessions are merged once with exact source video IDs cited on every entry. Each answer cuts past surface-level definitions into JVM bytecode, JMM memory semantics, Spring proxy internals, database physical execution, and production failure modes—along with runnable Java 17/21 LTS solutions for live coding rounds.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
| :-: | :--- | :-: | :-: | :--- |
| 1 | 3.5 Yrs Java Spring Boot Interview Experience | 3.5 Yrs | 31m | `HashSet`/`TreeSet`, `ConcurrentHashMap`, String Pool, OOM, Auto-Config, `@Lazy`/`ObjectProvider`, `@Scheduled`, OSIV, JWT/401 vs 403, API rename |
| 2 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 34m | OOP pillars, overloading/overriding, variable hiding, constructor pitfalls, sealed classes, serialization, 5 GB file I/O, starters, custom starter, Maven, idempotent `DELETE` |
| 3 | Java Spring Boot 2.6 Yrs Interview Experience | 2.6 Yrs | 31m | Double-booking lock, `main()` rules, memory leaks, `try-catch-finally`, immutability, `ResponseEntity`, Spring startup, JWT anatomy, `@Service` vs `@Repository` |
| 4 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 31m | Pass-by-value, suppressed exceptions, deadlocks, thread pools, `parallelStream()`, race conditions, `@ScopedProxy`, Saga vs `@Transactional`, `EXPLAIN`, `Clock.fixed()`, Git |
| 5 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 31m | Idempotency table, bean scopes, multi-pod `@Scheduled`, 300 RPS threads, defensive copy, dual-write/Kafka, JPA vs Hibernate, 20M-row slowness, high-load bugs, HTTP timeouts |
| 6 | Java Spring Boot 3.7 Yrs Interview Experience | 3.7 Yrs | 34m | OAuth 2.0/JWT, Java 21 virtual threads, `null` overload ambiguity, legacy refactoring, canary hash rollout, design patterns, `@ComponentScan`, Saga orch vs choreo, `cherry-pick` |
| 7 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 31m | Jackson deserialization, `@Valid`, status codes, `@Transactional` layers, `ExecutorService`, BOM, `git revert`, OOM heap tools, CHM Java 7 vs 8, `@RestControllerAdvice`, Stream coding |
| 8 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 31m | Java 17 features, `HashMap` treeification, `volatile`/CAS, `Callable`/`Future`, Tomcat vs Jetty, immutable lists, functional interfaces, `.properties` vs `.yml`, SLF4J/Actuator |
| 9 | [Java Spring Boot 3.5 Yrs Interview Experience [Dont Miss This!]]( | 3.5 Yrs | 34m | `@ConfigurationProperties`, method security, circular deps, `@JsonManagedReference`, N+1 `JOIN FETCH`, `@Version`, `RestClient`/`WebClient`, Resilience4j, `ThreadLocal` leak, Docker |
| 10 | Java Spring Boot 3.7 Yrs Interview Experience | 3.7 Yrs | 29m | `@Transactional` checked rollback, propagation, API versioning, soft delete, locking, Zipkin tracing, `final`/`finally`/`finalize`, `peek()` vs `map()`, `Optional` |
| 11 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 32m | `Integer` cache trap, `Iterator.remove()`, `LinkedHashMap`, `map()` vs `flatMap()`, `BeanFactory` vs `ApplicationContext`, DI types, `saveAndFlush()`, `LazyInitializationException`, OCP |
| 12 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 33m | OOP, inheritance types, `ArrayList` vs `LinkedList`, `@Controller` vs `@RestController`, `@Transactional` on `private`, DB-per-service, monolith vs microservices, Maven vs Gradle |
| 13 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 33m | `HashMap` corruption, `equals`/`hashCode`, Enum singleton & reflection/serialization attacks, LRU `LinkedHashMap`, LSP/ISP, `ThreadLocal`, slow startup/JFR, `git bisect` |

---

## Core Java & OOP

### Q1. How do the four OOP pillars work in real projects, and how does encapsulation differ from abstraction?
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY, O-IszBbDdd8, 3wslTujWIC0)*

* **Encapsulation** hides *state and enforces invariants* inside a class boundary. Making a `balance` field `public` lets any caller assign `-500`; making it `private` and exposing a domain method (`withdraw(BigDecimal amount)`) guarantees invariants cannot be bypassed. Returning a mutable internal `List` directly from a getter breaks encapsulation just as badly—callers can mutate internal state behind the object's back.
* **Abstraction** hides *implementation complexity* behind a contract (interface or abstract class). A `PaymentGateway.charge(PaymentRequest)` interface lets order orchestration remain agnostic to UPI, Card, or NetBanking wire protocols.
* **Inheritance & Polymorphism**: Prefer **composition over inheritance** for code reuse (`BaseAuditableEntity` timestamps are fine via `@MappedSuperclass`, but deep class hierarchies couple subclasses tightly). Runtime polymorphism replaces brittle `switch` blocks with polymorphic dispatch via `invokevirtual` / `invokeinterface`.

### Q2. Compare method overloading vs. overriding, `null` overload ambiguity, return-type-only overloading, and variable hiding.
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY, j3ni7WHEj08, O-IszBbDdd8, W56QyncAy1g)*

| Dimension | Method Overloading | Method Overriding |
| :--- | :--- | :--- |
| **Binding** | Compile-time (static dispatch based on declared reference type) | Runtime (dynamic dispatch via vtable on actual heap instance) |
| **Signature** | Same name, *different parameter list* (arity, types, or order) | Same name, *identical parameter list*, covariant return type allowed |
| **Return type only?** | **No** — compile error (bytecode descriptor resolution uses params, though JVM descriptors include return type, Java language forbids it) | Covariant return type allowed (e.g., parent returns `Animal`, child returns `Dog`) |
| **Visibility / Exceptions** | Any | Cannot narrow visibility or throw broader checked exceptions |

* **`null` Overload Ambiguity**: Given `getData(String s)` and `getData(Object o)`, calling `getData(null)` calls **`getData(String)`**—*not* a compile error! *(Note: Some mock transcripts incorrectly claimed ambiguity here.)* Per JLS §15.12.2.5, Java selects the **most specific** subtype; since `String extends Object`, `String` wins. A compile-time *ambiguity error* only occurs with **sibling** types (e.g., `getData(String)` and `getData(Integer)`).
* **Variable Hiding vs. Method Overriding**: With `Parent p = new Child();`, if both define field `x` and method `greet()`:
  * `p.x` accesses **`Parent.x`** (fields are statically resolved by the *reference type*).
  * `p.greet()` executes **`Child.greet()`** (instance methods are dynamically dispatched via the object's vtable).

### Q3. Can you override `static`, `private`, `final`, or `main()` methods? What happens if `main()` isn't `static` or is overloaded?
*(Asked in: gjSKwdk7HzU, w2RpwFm3sDA)*

* **`static` methods**: Cannot be overridden—they belong to the class and compile to `invokestatic`. Defining the same signature in a subclass is **method hiding** (resolved by the reference type at compile time, not runtime object).
* **`private` methods**: Not inherited and invisible to subclasses (`invokespecial`), so redefining them declares an unrelated method.
* **`final` methods**: Explicitly forbid overriding; JIT can safely devirtualize and inline them.
* **`main()` rules** (Java 8–21):
  * Without `static`, the JVM compiles the class but fails at launch (`Main method is not static in class ...`) because it invokes `main` before instantiating the class. *(Java 25 / JEP 512 introduces compact source files and instance `main` methods, finalized after Java 21.)*
  * You can **overload** `main` (e.g., `main(int x)`), but the JVM entry point strictly matches `public static void main(String[] args)` (or varargs `String... args`).

### Q4. What is the class initialization order, and why shouldn't a constructor call an overridable method?
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY)*

1. **Execution order** when instantiating `new Child()`:
   1. `Parent` `static` fields & `static {}` blocks (once at class load)
   2. `Child` `static` fields & `static {}` blocks (once at class load)
   3. `Parent` instance fields & `{}` initializer blocks → `Parent()` constructor
   4. `Child` instance fields & `{}` initializer blocks → `Child()` constructor
2. **Overridable method inside constructor trap**: When `Parent()` calls an overridable method `init()`, dynamic dispatch (`invokevirtual`) invokes **`Child.init()` before `Child`'s fields or constructor have run**. Any `final` or non-null field initialized in `Child()` reads as its zero-default (`null`, `0`, `false`), causing subtle `NullPointerException`s or corrupted invariants. Fix: make helper methods called from constructors `private` or `final`, or use a static factory method.

### Q5. Abstract Class vs. Interface (Java 8–21): constructors, default/static/private methods, and the diamond problem.
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY, j3ni7WHEj08, O-IszBbDdd8, W56QyncAy1g, 3wslTujWIC0)*

| Feature | Abstract Class | Interface (Java 8–21) |
| :--- | :--- | :--- |
| **State** | Instance fields of any visibility (mutable or `final`) | Only `public static final` constants |
| **Constructors** | **Yes** — invoked via `super(...)` by subclasses (cannot call `new Abstract()` directly) | **No** |
| **Methods** | Concrete, `abstract`, `static`, `private`, `final` | Implicitly `public abstract`, plus `default`, `static`, and `private` (Java 9+) helpers |
| **Inheritance** | Single `extends` | Multiple `implements` |
| **When to use** | Shared mutable state, common template logic (e.g., `AbstractPaymentProcessor` validation/logging) | Capability contracts across unrelated hierarchies (`Serializable`, `Comparable`, strategy ports) |

* **Adding a method to an interface with 15 implementations**: Add a `default` method to stay binary- and source-compatible. **Downside**: A default implementation might violate invariants of an existing implementor silently (e.g., throwing `UnsupportedOperationException` or assuming mutability).
* **Diamond Problem**: If class `C` implements `A` and `B` which both declare `default void run()`, compilation fails with *unrelated defaults*. `C` must explicitly override `run()` and optionally delegate via `A.super.run()`.

### Q6. Is Java pass-by-value or pass-by-reference? Does Java have pointers?
*(Asked in: w2RpwFm3sDA, uPaA6iBnA2A)*

Java is **strictly pass-by-value**—always:
* For primitives, the bit value itself is copied onto the callee's stack frame.
* For objects, the **reference value** (pointer bits) is copied. Mutating the object's fields via that copy (`user.setName("Bob")`) modifies the shared heap object visible to the caller. Reassigning the parameter (`user = new User("Eve")`) only overwrites the local stack slot; the caller's reference stays unchanged.
* Java exposes **managed references**, not raw C/C++ pointers: you cannot perform pointer arithmetic, dereference arbitrary addresses, or hold dangling references—allowing moving GCs (G1, ZGC) to relocate heap objects transparently.

### Q7. Why does `Integer a = 10; Integer b = 10; a == b` return `true`, while `1000 == 1000` returns `false`?
*(Asked in: W56QyncAy1g)*

Autoboxing compiles to `Integer.valueOf(int)`, which caches instances in `IntegerCache` for **`-128` to `127`** (configurable upper bound via `-XX:AutoBoxCacheMax`). Values inside that range return the exact same heap object reference so `==` succeeds; values outside allocate distinct objects on the heap so `==` compares references and returns `false`. **Always compare boxed wrappers with `.equals()` or `Objects.equals()`** (and avoid unintended unboxing `NPE`s when a wrapper is `null`). Note: `new Integer(10)` (deprecated since Java 9) bypassed the cache completely.

### Q8. Where do String literals vs. `new String("abc")` live? Why is `String` immutable, and when is the String Pool harmful?
*(Asked in: 7myIZUGeuIo, w2RpwFm3sDA)*

* **Memory location**: Since **Java 7**, the **String Constant Pool (SCP)** lives in the **main Heap** (no longer PermGen), allowing unused interned strings to be garbage-collected. A literal `"abc"` is interned in the SCP and shared; `new String("abc")` *always* allocates a distinct wrapper object on the heap (pointing to the same pooled backing `byte[]` since Java 9 Compact Strings).
* **Why `String` is immutable**:
  1. **SCP sharing safety** (mutating one reference would corrupt all literals).
  2. **Security** (class names, DB URLs, file paths, and auth tokens cannot change after validation).
  3. **Cached `hashCode()`** (computed once lazily and stored in `hash`, ideal for `HashMap` keys).
  4. **Inherent thread safety** across threads without locks.
* **When SCP hurts & `StringBuilder` vs. `StringBuffer`**: Calling `.intern()` on millions of high-cardinality unique strings (UUIDs, request IDs, timestamps) bloats the fixed-bucket JVM string table (tune `-XX:StringTableSize`) and slows GC pause times. For repeated concatenation inside loops, use **`StringBuilder`** (unsynchronized, faster) instead of `+` or `StringBuffer` (synchronized methods—rarely needed in modern thread-confined code).

### Q9. How do you build a truly immutable class when one field is a mutable `List`?
*(Asked in: w2RpwFm3sDA, jspt3_iWn2M, tfZbP_zTWfU)*

Omitting setters alone is **not** enough—if a caller keeps a reference to the `List` passed into the constructor or gets the internal reference back from a getter, they can still mutate it.

```java
public final class OrderSnapshot {
    private final String orderId;
    private final List<String> itemIds;

    public OrderSnapshot(String orderId, List<String> itemIds) {
        this.orderId = Objects.requireNonNull(orderId);
        // Defensive unmodifiable copy isolates from caller mutations & rejects nulls
        this.itemIds = List.copyOf(itemIds);
    }

    public String getOrderId() { return orderId; }
    public List<String> getItemIds() { return itemIds; } // Safe: already unmodifiable
}
```

In Java 17+, use a `record` with a compact constructor performing `List.copyOf(itemIds)`. For deep immutability with mutable element types (like `Date` or custom POJOs), clone/copy every element individually. *(Prefer `List.copyOf` over `Collections.unmodifiableList`, which is only a read-only *view* over the original mutable list.)*

### Q10. Exception handling gotchas: checked vs. unchecked, `finally` return/suppression, `final`/`finally`/`finalize`, and static blocks.
*(Asked in: w2RpwFm3sDA, uPaA6iBnA2A, g2Khi8vx8zM, tfZbP_zTWfU, j3ni7WHEj08, O-IszBbDdd8, 3wslTujWIC0)*

* **Checked vs. Unchecked**: Checked exceptions (`IOException`, `SQLException`) inherit `Exception` (excluding `RuntimeException`) and are enforced by `javac` for recoverable external failures. Unchecked exceptions (`NullPointerException`, `IllegalArgumentException`) inherit `RuntimeException` and represent programming/invariant bugs or unrecoverable domain errors.
* **`try-catch-finally` rules**:
  * A `try` block cannot stand alone—it needs `catch`, `finally`, or try-with-resources. Only **one** `finally` block per `try` is allowed.
  * If `try` contains `return 1;`, `finally` still runs before the method exits. *(Putting `return` inside `finally` silently swallows both the return value and any thrown exception—an anti-pattern.)*
  * `finally` does **not** run on `System.exit()`, `Runtime.halt()`, JVM crash (`SIGKILL`), daemon thread termination at JVM shutdown, or infinite loop/hang in `try`.
  * **Suppressed/hidden exceptions**: If `try` throws `SQLException` and `finally` throws `IOException` while closing the connection, `finally` *overwrites* the root cause! Always use **try-with-resources** (`AutoCloseable`), which preserves the primary exception and attaches close failures via `Throwable.addSuppressed()`.
* **Exception chaining**: Wrap low-level exceptions with `throw new PaymentException("Charge failed", cause)` so the original stack trace is preserved.
* **`final` vs. `finally` vs. `finalize()`**: `final` locks variables/methods/classes; `finally` runs cleanup; `finalize()` is **deprecated for removal** (Java 9+/18+) because it delays GC, causes unpredictable execution, and risks resurrecting objects—use `try-with-resources` or `Cleaner`.
* **Static block throwing checked exception**: **Cannot compile** unless caught inside the block (or wrapped in an unchecked `ExceptionInInitializerError` / `RuntimeException`).

### Q11. What happens when serializing an object with `transient`, `static`, and non-serializable fields? How do you read a 5 GB log file without OOM?
*(Asked in: gjSKwdk7HzU)*

* **Serialization**:
  * `transient` fields are skipped during serialization and restored to default values (`null`, `0`, `false`) on deserialization.
  * `static` fields belong to the *class*, not the object instance, so they are **never** serialized (after deserialization in the same JVM they show the current class value, *not* `null`).
  * A non-`transient` field whose class does not implement `Serializable` (e.g., `Address`) throws **`NotSerializableException`** at runtime.
  * Always declare an explicit `private static final long serialVersionUID` to avoid `InvalidClassException` on minor class edits. *(In modern systems, prefer JSON/Protobuf/Avro over native Java serialization, which carries severe RCE deserialization gadget risks.)*
* **Reading a 5 GB log file**: `Files.readAllLines()` loads the entire file into a `List<String>` on heap, causing `OutOfMemoryError`. Stream line-by-line with **constant heap memory** using `try (Stream<String> lines = Files.lines(path, StandardCharsets.UTF_8))` or `BufferedReader` (`readLine()`).

### Q12. Apply SOLID (OCP, LSP, ISP) and design patterns (Singleton attacks, Builder, Factory, Strategy, Observer, Adapter).
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY, j3ni7WHEj08, W56QyncAy1g, 12Vfu6GwfX0)*

* **SOLID principles**:
  * **OCP** (Open-Closed): Replace a growing `switch (customerType)` discount block with a `DiscountStrategy` interface (or Java 17 `sealed interface DiscountTier` + exhaustive pattern-matching `switch` when the set of variants is intentionally closed).
  * **LSP** (Liskov Substitution): A `Bicycle` extending `Vehicle` with `startEngine()` breaks callers expecting substitutability—split into `EngineVehicle` and `HumanPoweredVehicle`.
  * **ISP** (Interface Segregation): Don't force `Penguin` to implement `Bird.fly()` and throw `UnsupportedOperationException`—segregate `Flyable` from `Bird`.
* **Singleton attacks & safest implementation**: Classic double-checked locking (`volatile` + `synchronized`) is still breakable by:
  1. **Reflection** (`constructor.setAccessible(true)`) → guard in constructor or use `enum`.
  2. **Serialization** (creates a new copy on `readObject()`) → implement `readResolve()`.
  3. **Cloning** → override `clone()` to throw `CloneNotSupportedException`.
  * **Best implementation**: **Single-element `enum`** (`INSTANCE`)—thread-safe via JVM class init, immune to reflection and serialization attacks. *(In Spring apps, prefer DI-managed singletons so tests can mock dependencies cleanly.)*
* **Pattern selection**:
  * **Builder**: Avoids telescoping constructors for objects with many optional fields.
  * **Factory**: Centralizes object creation by type (e.g., picking `EmailSender` vs. `SmsSender`).
  * **Strategy**: Swaps interchangeable algorithms at runtime (e.g., payment/discount rules).
  * **Observer**: Broadcasts events to decoupled subscribers (e.g., notification fan-out).
  * **Adapter**: Translates incompatible interfaces (e.g., legacy vendor DTO to internal domain port).

---

## Java 8, Streams & Live Coding Problems

### Q13. Compare key features introduced in Java 8, Java 17, and Java 21 LTS.
*(Asked in: gjSKwdk7HzU, Wsb1haQtqFY, tfZbP_zTWfU, j3ni7WHEj08, O-IszBbDdd8, 3wslTujWIC0)*

| Release | Key Production Features | Why It Matters |
| :--- | :--- | :--- |
| **Java 8** | Lambdas, Streams, `Optional`, `CompletableFuture`, `java.time`, `default`/`static` interface methods | Functional pipelines, immutable thread-safe time API, backward-compatible interfaces |
| **Java 17 (LTS)** | `record`, `sealed` classes/interfaces, pattern matching for `instanceof`, switch expressions, text blocks | Concise immutable DTOs, algebraic data types, exhaustive compiler checks |
| **Java 21 (LTS)** | **Virtual Threads** (JEP 444), pattern matching for `switch`, record patterns, sequenced collections (`getFirst()`/`getLast()`) | Massive I/O-bound concurrency without reactive complexity; cleaner destructuring |

* **Virtual Thread Gotcha (Java 21)**: Virtual threads are *not* faster for CPU-bound work and can suffer **carrier thread pinning** in Java 21 if a thread blocks on I/O inside a `synchronized` block or native/JNI call—replace with `ReentrantLock` (or upgrade to Java 24+, which resolves `synchronized` pinning via JEP 491). Avoid pooling virtual threads; create one per task.

### Q14. What is a `@FunctionalInterface`, what happens when one extends another, and what are the four core types?
*(Asked in: tfZbP_zTWfU, O-IszBbDdd8, W56QyncAy1g, 3wslTujWIC0)*

A functional interface has **exactly one abstract method (SAM)**, allowing lambda binding via `invokedynamic` (`LambdaMetafactory`—far cheaper than anonymous inner classes, which generate extra `.class` files). It may have unlimited `default`, `static`, and `Object` method overrides (like `toString()` / `equals()`).
* **Inheritance trap**: If interface `A` declares abstract method `foo()` and `@FunctionalInterface interface B extends A` declares a *different* abstract method `bar()`, **`javac` fails to compile** because `B` inherits `foo()` and now has two abstract methods. It compiles *only* if `B` redeclares `foo()`, makes it `default`, or declares no new abstract methods.
* **Core `java.util.function` quartet**: `Predicate<T>` (`T -> boolean`), `Function<T, R>` (`T -> R`), `Consumer<T>` (`T -> void`), `Supplier<T>` (`() -> T`).

### Q15. Explain Stream `map()` vs. `flatMap()` vs. `peek()` and `Optional` pitfalls (`orElse` vs. `orElseGet`).
*(Asked in: O-IszBbDdd8, W56QyncAy1g)*

* **`map()`** is 1-to-1 transformation (`Stream<Order>` → `Stream<List<Item>>`).
* **`flatMap()`** is 1-to-many transformation + flattening (`Stream<Order>` → `Stream<Item>`).
* **`peek()`** is an intermediate debugging hook—**never put business side effects inside `peek()`** because lazy streams only evaluate elements needed (e.g., Java 9+ `count()` may optimize away `peek()` entirely!).
* **`Optional` pitfall**: `opt.orElse(expensiveFallback())` **always executes `expensiveFallback()`** even when `opt` is present! Use **`opt.orElseGet(() -> expensiveFallback())`** for lazy evaluation. Never call `.get()` without `.isPresent()`, and never use `Optional` as an entity field or method parameter.

### Q16. When does `parallelStream()` make an application *slower* instead of faster?
*(Asked in: uPaA6iBnA2A, jspt3_iWn2M)*

Never blindly replace `.stream()` with `.parallelStream()`. Under the hood, `parallelStream()` splits work on the **global shared `ForkJoinPool.commonPool()`** (sized to `CPU cores - 1`):
1. **Small datasets / cheap operations**: Fork/join splitting, thread handoff, and merging cost more than sequential iteration.
2. **Blocking I/O (DB calls, HTTP calls)**: One slow REST call blocks a common-pool worker thread, starving *every* other `parallelStream()` and `CompletableFuture.supplyAsync()` in the entire JVM.
3. **Poor split sources**: `LinkedList` or `Stream.iterate` split terribly (`O(n)`), unlike `ArrayList` or arrays (`O(1)`).
4. **Shared mutable state**: Side-effecting `forEach` causes race conditions and corrupted results.

### Q17. What benefits do Java Generics provide, and how does type erasure work?
*(Asked in: j3ni7WHEj08)*

Generics enforce **compile-time type safety** (eliminating `ClassCastException` at runtime and redundant casts). At compile time, `javac` performs **type erasure**: unbounded type parameters (`T`) become `Object`, bounded ones (`T extends Number`) become `Number`, and synthetic casts/bridge methods are emitted. Consequently, you cannot write `new T()`, `obj instanceof List<String>`, or overload methods that differ only by generic type (`foo(List<String>)` vs. `foo(List<Integer>)`).

### Q18. Live Coding: Find the longest string in a list, and the longest *word* across a list of sentences.
*(Asked in: g2Khi8vx8zM)*

```java
import java.util.*;
import java.util.regex.Pattern;

public class LongestWordFinder {
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    public static Optional<String> longestString(List<String> items) {
        if (items == null) return Optional.empty();
        return items.stream()
                .filter(Objects::nonNull)
                .max(Comparator.comparingInt(String::length));
    }

    public static Optional<String> longestWordAcrossSentences(List<String> sentences) {
        if (sentences == null) return Optional.empty();
        return sentences.stream()
                .filter(Objects::nonNull)
                .flatMap(WHITESPACE::splitAsStream)
                .filter(word -> !word.isBlank())
                .max(Comparator.comparingInt(String::length));
    }
}
```

* **Complexity**: `O(n)` single pass over all characters, `O(1)` extra space (precompiled `Pattern.splitAsStream` avoids allocating intermediate `String[]` arrays per sentence).

### Q19. Live Coding: Given millions of sales records, return the Top-10 best-selling products efficiently.
*(Asked in: 7myIZUGeuIo)*

* **In SQL (preferred when data lives in DB)**: Aggregate and push sorting down to the engine rather than loading millions of rows into JVM heap:
  ```sql
  SELECT product_id, SUM(quantity) AS total_sold
  FROM sales
  GROUP BY product_id
  ORDER BY total_sold DESC
  LIMIT 10;
  ```
* **In Java (in-memory stream / bounded `PriorityQueue`)**: Do *not* sort all `M` unique products (`O(M log M)`). Maintain a **min-heap of size `K = 10`** in **`O(M log K)`** time and `O(K)` heap memory:

```java
import java.util.*;

public record Sale(String productId, long quantity) {}

public class TopProducts {
    public static List<Map.Entry<String, Long>> topK(Iterable<Sale> sales, int k) {
        if (k <= 0) return List.of();
        Map<String, Long> totals = new HashMap<>();
        for (Sale s : sales) {
            totals.merge(s.productId(), s.quantity(), Long::sum);
        }

        // Min-heap keeps the K largest entries; smallest of the top K sits at the head
        PriorityQueue<Map.Entry<String, Long>> minHeap = new PriorityQueue<>(
                k + 1, Comparator.comparingLong(Map.Entry::getValue)
        );
        for (Map.Entry<String, Long> entry : totals.entrySet()) {
            minHeap.offer(entry);
            if (minHeap.size() > k) minHeap.poll();
        }

        List<Map.Entry<String, Long>> result = new ArrayList<>(minHeap);
        result.sort(Comparator.comparingLong(Map.Entry<String, Long>::getValue).reversed());
        return result;
    }
}
```

---

## Collections, JVM & Concurrency

### Q20. What is the difference between `Collection`, `Collections`, and `Collector`?
*(Asked in: g2Khi8vx8zM, 3wslTujWIC0)*

* **`Collection<E>`**: Root interface (`java.util`) extended by `List`, `Set`, and `Queue` (`Map` does *not* extend `Collection`).
* **`Collections`**: Utility class containing static helper methods (`sort()`, `unmodifiableList()`, `synchronizedMap()`, `emptyList()`).
* **`Collector<T, A, R>`**: Interface (`java.util.stream`) defining mutable reduction (`supplier`, `accumulator`, `combiner`, `finisher`) used by `stream.collect(...)` (e.g., `Collectors.groupingBy()`).

### Q21. Explain `HashMap` internals, collision handling, and Java 8 red-black treeification.
*(Asked in: tfZbP_zTWfU, O-IszBbDdd8, 12Vfu6GwfX0)*

* Backed by a `Node<K,V>[] table` (default capacity **16**, load factor **0.75**, resizes to `2×` at threshold `12`).
* **Hash spreading & indexing**: `(h = key.hashCode()) ^ (h >>> 16)` mixes upper bits into lower bits, then `(n - 1) & hash` picks the bucket (power-of-two capacity enables fast bitwise AND instead of `%`).
* **Collisions & Java 8 Treeification**: Colliding entries chain into a singly linked list. When a bucket reaches **`TREEIFY_THRESHOLD = 8`** *and* table capacity is at least **`MIN_TREEIFY_CAPACITY = 64`** (otherwise it resizes first), the bin converts to a **Red-Black Tree** (`O(n)` → `O(log n)` worst-case lookup, neutralizing hash-collision DoS attacks). It untreeifies back to a list at `UNTREEIFY_THRESHOLD = 6`.
* **Resizing hazard**: In Java 7, concurrent `HashMap` resize reversed linked lists, creating infinite CPU loops. Java 8 preserves order (no loop), but concurrent writes still silently lose entries or corrupt state.

### Q22. What breaks if you override `equals()` without `hashCode()` (or vice versa) on a `HashMap` key?
*(Asked in: j3ni7WHEj08, 12Vfu6GwfX0)*

* **`equals()` overridden, `hashCode()` NOT overridden**: Two logically equal keys inherit `Object.hashCode()` (distinct values) and land in **different buckets**. `map.get(equalKey)` returns `null`, and `HashSet` stores duplicates.
* **`hashCode()` overridden, `equals()` NOT overridden**: Equal keys hash to the same bucket, then fail reference equality (`==`) inside the bin, so `get()` still returns `null`.
* **Mutability trap**: Mutating a key's field *after* inserting it changes its `hashCode()`, leaving the entry stranded in the wrong bucket permanently (silent memory leak + lookup failure).

### Q23. Compare `HashSet`, `LinkedHashSet`, `TreeSet`, and `HashMap` vs. `LinkedHashMap` (LRU Cache).
*(Asked in: 7myIZUGeuIo, g2Khi8vx8zM, W56QyncAy1g, 12Vfu6GwfX0)*

* **`HashSet`** is literally backed by a `HashMap<E, Object>` using a single `static final Object PRESENT` dummy value—uniqueness follows the key's `hashCode()`/`equals()`.
* **`LinkedHashSet` / `LinkedHashMap`** layer a **doubly linked list** (`before`/`after` pointers) across all `HashMap` entries to maintain **insertion order** (or **access order** when constructed with `accessOrder = true`), keeping `O(1)` average lookup. Override `removeEldestEntry()` for a bounded **LRU Cache**.
* **`TreeSet` / `TreeMap`** are backed by a **Red-Black Tree**, keeping elements **sorted** (`O(log n)` operations).

### Q24. `Comparable` vs. `Comparator`, and the `compareTo() == 0` duplicate-loss trap.
*(Asked in: 7myIZUGeuIo, g2Khi8vx8zM)*

* **`Comparable<T>`** (`java.lang`): Natural ordering embedded *inside* the class (`compareTo(T other)`). Only one natural order per class.
* **`Comparator<T>`** (`java.util`): External, composable sorting strategy (`Comparator.comparing(Emp::salary).thenComparing(Emp::id)`).
* **`compareTo() == 0` trap**: `TreeSet` and `TreeMap` determine equality using **`compareTo() == 0`, NOT `equals()`**. If two different employees share the same age and `compareTo()` compares only `age`, the second employee is treated as a duplicate and **silently overwritten/discarded**. Always break ties with a unique ID.

### Q25. Compare `null` key/value rules across `HashMap`, `LinkedHashMap`, `TreeMap`, `Hashtable`, and `ConcurrentHashMap`.
*(Asked in: 7myIZUGeuIo, g2Khi8vx8zM, 12Vfu6GwfX0)*

| Map Implementation | `null` Keys | `null` Values | Why |
| :--- | :---: | :---: | :--- |
| `HashMap` / `LinkedHashMap` | 1 allowed (bucket `0`) | Unlimited | Single-threaded lookup supports explicit `containsKey()` |
| `TreeMap` | **No** (natural ordering throws `NPE`) | Allowed | Must invoke `key.compareTo(...)` (custom null-safe `Comparator` can permit it) |
| `Hashtable` | **No** (`NPE`) | **No** (`NPE`) | Legacy class calls `key.hashCode()` directly |
| `ConcurrentHashMap` | **No** (`NPE`) | **No** (`NPE`) | **Ambiguity in concurrency**: if `get(k)` returned `null`, caller can't tell whether the key is absent or mapped to `null` (because `containsKey()` + `get()` isn't atomic) |

### Q26. Compare `ConcurrentHashMap` (Java 7 vs. Java 8) against `Collections.synchronizedMap()` and `Hashtable`.
*(Asked in: 7myIZUGeuIo, g2Khi8vx8zM, O-IszBbDdd8, 3wslTujWIC0, 12Vfu6GwfX0)*

| Feature | `Hashtable` / `synchronizedMap` | `ConcurrentHashMap` (Java 7) | `ConcurrentHashMap` (Java 8+) |
| :--- | :--- | :--- | :--- |
| **Locking granularity** | Coarse mutex on the **entire map** (even for reads) | Fixed array of `Segment` (`ReentrantLock`) partitions | **Lock-free reads** (`volatile`), **CAS** on empty bucket insert, `synchronized` **only on the bucket's head node** on collision |
| **Iterators** | Fail-fast (manual external `synchronized` required during iteration) | Weakly consistent | **Weakly consistent** (never throws `ConcurrentModificationException`, reflects updates made during or after creation) |
| **Compound atomicity** | Unsafe without holding external lock | `putIfAbsent()` / `replace()` | `compute()`, `computeIfAbsent()`, `merge()` (never call recursive `computeIfAbsent()` on the same bin—can deadlock!) |

* **Frequent reads, occasional writes**: Always pick **`ConcurrentHashMap`** (never plain `HashMap` if *any* thread writes, and never `synchronizedMap`, which serializes concurrent readers).

### Q27. `ArrayList` vs. `LinkedList`, Fail-Fast vs. Fail-Safe iterators, and safely removing elements during iteration.
*(Asked in: g2Khi8vx8zM, j3ni7WHEj08, W56QyncAy1g, 3wslTujWIC0, 12Vfu6GwfX0)*

* **`ArrayList` vs. `LinkedList`**: `ArrayList` uses a contiguous array (`O(1)` random access, superior CPU L1/L2 cache locality, `1.5×` resize). `LinkedList` allocates a doubly-linked `Node` per element (24–32 bytes overhead, pointer chasing causes cache misses). In practice, **`ArrayList` beats `LinkedList` even for most insertions/deletions** unless mutating strictly at the head/tail—and for deque/queue use cases, prefer **`ArrayDeque`**.
* **Fail-Fast vs. Fail-Safe**:
  * **Fail-Fast** (`ArrayList`, `HashMap`): Checks `expectedModCount != modCount` and throws `ConcurrentModificationException` on best-effort basis when modified structurally during enhanced `for`-each iteration.
  * **Fail-Safe / Weakly Consistent** (`CopyOnWriteArrayList`, `ConcurrentHashMap`): `CopyOnWriteArrayList` iterates an immutable array snapshot (writes copy the whole array—ideal only for tiny read-heavy listener lists). `ConcurrentHashMap` is weakly consistent.
* **Safe removal during iteration**: Calling `list.remove(x)` inside `for (String x : list)` throws `ConcurrentModificationException`. Use **`list.removeIf(predicate)`** (Java 8+, `O(n)` single shift on `ArrayList`!) or explicit **`iterator.remove()`**.

### Q28. What causes memory leaks and `OutOfMemoryError` in Java despite GC, and how do you diagnose them?
*(Asked in: 7myIZUGeuIo, w2RpwFm3sDA, uPaA6iBnA2A, g2Khi8vx8zM, j3ni7WHEj08, 12Vfu6GwfX0)*

Garbage Collection only reclaims objects **unreachable from GC roots** (static fields, active stack frames, JNI handles, loaded classes). Classic production leaks:
1. **Unbounded `static` caches/maps** accumulating entries with no eviction or TTL.
2. **`ThreadLocal` leaks in thread pools**: Worker threads are reused indefinitely; failing to call `threadLocal.remove()` in a `finally` block leaks the value object *and* risks cross-request data leakage between users!
3. **Unclosed resources** (`InputStream`, JDBC `ResultSet`, listeners registered on long-lived publishers).
4. **Mutable `HashMap` keys** or wrong `equals`/`hashCode`.
* **Diagnosis workflow**: Start the JVM with `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/`, capture live dumps with `jcmd <pid> GC.heap_dump`, and inspect **Dominator Tree** & **GC Root paths** in **Eclipse MAT**, **VisualVM**, or **JProfiler** (plus monitor Old Gen sawtooth trends via Micrometer/Prometheus).

### Q29. Process vs. Thread, `Thread` vs. `Runnable` vs. `Callable`, and cancelling a long-running task.
*(Asked in: tfZbP_zTWfU, W56QyncAy1g)*

* **Process** has isolated virtual address space, file descriptors, and OS resources (expensive context switch + TLB flush). **Thread** shares heap/code within a process and owns only its stack, PC register, and thread-local storage (lighter switch).
* **`Runnable` vs. `Callable<V>`**: `Runnable.run()` returns `void` and cannot throw checked exceptions. `Callable.call()` returns `V` and may throw checked `Exception`s, returning a **`Future<V>`** (prefer **`CompletableFuture`** for non-blocking composition).
* **Cancelling a running task**: Call `future.cancel(true)`. This does *not* forcefully kill the thread—it sets the **interrupt flag** (`Thread.interrupted()`). The task must cooperate by catching `InterruptedException` (restoring the interrupt flag via `Thread.currentThread().interrupt()`) or periodically checking `Thread.currentThread().isInterrupted()` inside loops.

### Q30. Compare `volatile` vs. `synchronized` vs. `Atomic*` (CAS). Why is `volatile count++` NOT thread-safe?
*(Asked in: uPaA6iBnA2A, tfZbP_zTWfU, O-IszBbDdd8, W56QyncAy1g, 12Vfu6GwfX0)*

| Mechanism | Visibility (Happens-Before) | Atomicity (Compound Ops) | Mutual Exclusion | Under-the-Hood |
| :--- | :---: | :---: | :---: | :--- |
| **`volatile`** | Yes | **No** | No | JMM memory barriers (`StoreLoad`/`LoadLoad`) prevent CPU cache staleness & instruction reordering |
| **`AtomicInteger` / `AtomicReference`** | Yes | **Yes** (single variable) | Lock-free | Hardware **CAS** (`LOCK CMPXCHG` retry loop) via `VarHandle`/`Unsafe` |
| **`synchronized`** | Yes | Yes (multi-variable block) | Yes | Monitor lock (`monitorenter`/`monitorexit`); lightweight CAS → heavyweight OS mutex under contention |

* **`count++` trap**: Compiles to three separate steps—**read → increment → write**. Even if `count` is `volatile`, two threads can both read `10`, compute `11`, and overwrite each other (lost update). Use **`AtomicInteger.incrementAndGet()`** (or **`LongAdder`** under extreme write contention to avoid cache-line bouncing).

### Q31. What causes a deadlock, and how do you detect and prevent it?
*(Asked in: uPaA6iBnA2A, O-IszBbDdd8)*

A deadlock occurs when all four Coffman conditions hold: mutual exclusion, hold-and-wait, no preemption, and **circular wait** (Thread A holds Lock 1 waiting for Lock 2; Thread B holds Lock 2 waiting for Lock 1).
* **Detection**: `jstack <pid>` or `jcmd <pid> Thread.print` (reports `Found one Java-level deadlock` with exact stack traces), or JMX `ThreadMXBean.findDeadlockedThreads()`.
* **Prevention**:
  1. **Global lock ordering** (always acquire locks in ascending account ID / canonical hash order).
  2. **`ReentrantLock.tryLock(timeout, unit)`** to abort and back off instead of blocking forever.
  3. **Minimize lock scope** (never invoke external HTTP/DB calls while holding an in-process lock).

### Q32. Why does thread-per-request fail, and how do you size an `ExecutorService` thread pool?
*(Asked in: 7myIZUGeuIo, uPaA6iBnA2A, jspt3_iWn2M, g2Khi8vx8zM, W56QyncAy1g, 12Vfu6GwfX0)*

* **Thread-per-request hazard**: Every OS platform thread reserves ~**512 KB–1 MB** of native stack memory (`-Xss`). Under a traffic spike of 2,000+ concurrent requests, the JVM exhausts native memory (`OutOfMemoryError: unable to create native thread`) and thrashes the CPU with OS context switches.
* **Sizing math**:
  * **CPU-bound tasks**: `threads ≈ CPU_cores + 1`
  * **I/O-bound tasks**: `threads ≈ CPU_cores × (1 + WaitTime / ComputeTime)`
  * **Estimating active threads at 300 RPS (Little's Law: `L = λ × W`)**: You cannot know active threads from RPS alone—you need latency `W`! At 10 ms avg latency, `L = 300 × 0.01 = 3` concurrent threads; at 500 ms downstream latency, `L = 300 × 0.5 = 150` threads.
* **Production rule**: Never use `Executors.newFixedThreadPool()` blindly (unbounded `LinkedBlockingQueue` causes heap OOM!). Build an explicit `ThreadPoolExecutor` with a **bounded queue**, named thread factory, and deliberate `RejectedExecutionHandler` (`AbortPolicy` for fail-fast backpressure).

### Q33. How do you debug (a) high CPU with unchanged traffic, and (b) a bug that only occurs under high production load?
*(Asked in: uPaA6iBnA2A, jspt3_iWn2M)*

* **High CPU with flat RPS**:
  1. Find hot OS threads via `top -H -p <pid>`, convert TID to hex, and correlate with `jstack <pid>` thread dump.
  2. Common culprits: **GC thrashing** (heap nearly full—check GC logs), **infinite loops / catastrophic regex backtracking**, aggressive retry storms, or runaway background `@Scheduled` jobs.
  3. Capture low-overhead **Java Flight Recorder (JFR)** profile (`jcmd <pid> JFR.start duration=60s filename=cpu.jfr`).
* **Works locally & at low traffic, breaks at high traffic**: Classic signatures of **non-thread-safe shared state** (mutable fields in Spring singletons, shared `SimpleDateFormat`/`HashMap`), **race conditions** (check-then-act / double booking), **connection pool exhaustion** (HikariCP timeouts), or **distributed timing/ordering bugs**. Diagnose with distributed tracing, thread dumps, lock contention profiling, and stress tests (k6/JMeter) reproducing real concurrency.

---

## Spring Core, Spring Boot & Security

### Q34. What problems does Spring Boot solve over plain Spring? Explain Starters, Parent POM/BOM, and resolving dependency conflicts.
*(Asked in: gjSKwdk7HzU, w2RpwFm3sDA, g2Khi8vx8zM, tfZbP_zTWfU, W56QyncAy1g, 3wslTujWIC0, 12Vfu6GwfX0)*

* **Spring Boot vs. Plain Spring**: Eliminates verbose XML/Java boilerplate via **auto-configuration**, bundles curated **starter dependencies**, embeds the servlet container (Tomcat/Jetty/Undertow), and ships production ops (**Actuator** health, metrics, liveness/readiness probes). **Trade-offs**: slower cold startup, higher baseline RAM (~150–300 MB), and "magic" behavior that requires understanding conditions when debugging.
* **Version management (Parent POM / BOM)**: `spring-boot-starter-parent` (or importing `spring-boot-dependencies` BOM in Maven/Gradle) centralizes tested, compatible transitive library versions inside `<dependencyManagement>` so you omit `<version>` tags.
* **Resolving conflicts**: Inspect `mvn dependency:tree -Dverbose` (Maven uses **nearest-definition-wins**, whereas Gradle uses **highest-version-wins**). Pin the version in `<dependencyManagement>` or `<exclusion>` conflicting transitive artifacts.

### Q35. How does `@SpringBootApplication` and auto-configuration work internally? How do you exclude an auto-configuration class?
*(Asked in: 7myIZUGeuIo, gjSKwdk7HzU, w2RpwFm3sDA, tfZbP_zTWfU, j3ni7WHEj08, 12Vfu6GwfX0)*

`@SpringBootApplication` composes three annotations:
1. **`@SpringBootConfiguration`** (specialized `@Configuration` marking the class as a bean source).
2. **`@ComponentScan`** (scans the current package and sub-packages for `@Component`, `@Service`, `@Repository`, `@Controller`).
3. **`@EnableAutoConfiguration`** (imports candidate configuration classes).

* **Under the hood (Spring Boot 3.x / 2.7+)**: Candidates are read from **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (replacing legacy `spring.factories`). Each auto-config class is gated by `@Conditional*` rules (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`). Only matching classes register beans—and user-defined beans win automatically because of `@ConditionalOnMissingBean`.
* **Disabling one**: Use `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)` or `spring.autoconfigure.exclude=...` in YAML/properties. Run with `--debug` to inspect the **Condition Evaluation Report** (`Positive matches` vs. `Negative matches`).

### Q36. How do you build a custom Spring Boot Starter (e.g., shared audit logging across 10 microservices)?
*(Asked in: 7myIZUGeuIo, gjSKwdk7HzU, Wsb1haQtqFY, 12Vfu6GwfX0)*

Follow the standard two-module naming convention (`acme-audit-spring-boot-starter` — never prefix third-party starters with `spring-boot-starter-`):
1. **`@ConfigurationProperties(prefix = "audit")`**: Expose type-safe config (`boolean enabled = false`, destination, retention).
2. **Auto-configuration class** annotated with `@AutoConfiguration` + `@ConditionalOnProperty(name = "audit.enabled", havingValue = "true")` + `@ConditionalOnMissingBean` so consuming services can override beans cleanly.
3. **Register** the FQCN in `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
4. **Publish** to the internal Maven/Artifactory repo; apps simply add the dependency and toggle `audit.enabled=true`.

### Q37. Compare `BeanFactory` vs. `ApplicationContext`, Spring Bean vs. `new`, and `@ComponentScan` root-package pitfalls.
*(Asked in: 7myIZUGeuIo, w2RpwFm3sDA, Wsb1haQtqFY, W56QyncAy1g)*

* **`BeanFactory` vs. `ApplicationContext`**: `BeanFactory` is the minimal IoC root container (lazy instantiation). `ApplicationContext` extends it with **eager singleton initialization at startup**, AOP auto-proxying, `ApplicationEvent` publishing, i18n, and `Environment`/resource abstraction.
* **Calling `new MyService()`**: Creates a plain Java object **outside Spring's container**—all `@Autowired` fields remain `null` (causing `NPE`), and proxy-backed annotations (`@Transactional`, `@Async`, `@Cacheable`) silently **do nothing**.
* **Main class outside root package**: `@ComponentScan` only scans downward from the main class's package. Putting `Application.java` in `com.acme.app` while controllers sit in `com.acme.orders` causes `404`s or `NoSuchBeanDefinitionException` unless you specify `scanBasePackages`.

### Q38. Compare `@Component`, `@Service`, `@Repository`, and explain why constructor injection beats field injection.
*(Asked in: w2RpwFm3sDA, jspt3_iWn2M, W56QyncAy1g)*

* **Stereotypes**: All three are component-scanned beans. Semantically, `@Service` marks business logic, while **`@Repository` adds a concrete runtime feature**: `PersistenceExceptionTranslationPostProcessor` translates vendor-specific SQL/JPA exceptions into Spring's unified `DataAccessException` hierarchy. Swapping `@Service` and `@Repository` compiles, but loses exception translation and violates architectural clarity.
* **Constructor vs. Field vs. Setter injection**:
  * **Constructor (preferred)**: Enforces mandatory dependencies, allows **`final` immutable fields**, makes unit testing trivial (`new OrderService(mockRepo)` with zero Spring/reflection), and **fails fast on circular dependencies** at startup. *(No `@Autowired` needed for a single constructor since Spring 4.3.)*
  * **Field injection (avoid)**: Hides coupling, prevents `final`, breaks pure unit testing without reflection, and lets a class accumulate 10+ dependencies unnoticed.
  * **Setter injection**: Reserved for genuinely optional, reconfigurable dependencies.

### Q39. Explain Spring bean scopes (`singleton`, `prototype`, `request`), injecting a request/prototype bean into a singleton, and singleton thread safety.
*(Asked in: uPaA6iBnA2A, jspt3_iWn2M, g2Khi8vx8zM, j3ni7WHEj08)*

* **Scopes**: `singleton` (one instance per `ApplicationContext`, default), `prototype` (new instance per lookup), `request` (one per HTTP request), `session` (one per HTTP session).
* **Captive dependency trap**: Injecting a `prototype` or `request`-scoped bean directly into a `singleton` captures **one instance at startup** (or fails with `ScopeNotActiveException` for `request` scope). Fix with:
  1. **`ObjectProvider<T>`** (preferred—lazy lookup via `provider.getObject()`).
  2. **`@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)`** (injects a CGLIB proxy resolving the current request's instance on each call).
  3. **`@Lookup`** method injection (for `prototype` beans).
* **Is a Spring singleton thread-safe? NO.** `singleton` controls *instance count*, not concurrency. Keep controllers/services **stateless** (no mutable instance fields); store per-request data in method locals.

### Q40. Troubleshoot startup failures: `NoSuchBeanDefinitionException`, `NoUniqueBeanDefinitionException`, duplicate bean names, and circular dependencies.
*(Asked in: 7myIZUGeuIo, uPaA6iBnA2A, j3ni7WHEj08, W56QyncAy1g, 12Vfu6GwfX0)*

* **`NoSuchBeanDefinitionException`**: Missing stereotype annotation, outside `@ComponentScan`, inactive `@Profile`, or `@Conditional*` evaluated to `false`. Make genuinely optional dependencies safe with **`ObjectProvider<T>`**, `Optional<T>`, or `@Autowired(required = false)`.
* **`NoUniqueBeanDefinitionException`**: Multiple beans match a type. Fix with **`@Qualifier("beanName")`** (at injection site) or **`@Primary`** (default choice).
* **Two `@Configuration` classes defining the same bean name**: Since **Spring Boot 2.1**, `spring.main.allow-bean-definition-overriding` is **`false`** by default, so startup **fails fast** with `BeanDefinitionOverrideException` (older versions silently overwrote beans).
* **Circular dependency (`A -> B -> A`)**: Prohibited by default in Spring Boot 2.6+ (`spring.main.allow-circular-references=false`). **Real fix**: extract the shared logic into a third service `C`, or decouple via `ApplicationEvent`. **Workaround** (not a design fix): `@Lazy` on one constructor parameter (injects a proxy).

### Q41. Compare `@Value` vs. `@ConfigurationProperties`, profiles, `.properties` vs. `.yml` precedence, missing properties, and secrets management.
*(Asked in: 7myIZUGeuIo, gjSKwdk7HzU, tfZbP_zTWfU, j3ni7WHEj08, W56QyncAy1g, 12Vfu6GwfX0)*

* **`@Value` vs. `@ConfigurationProperties`**: Use `@Value("${app.timeout:5000}")` for a single ad-hoc key (supports SpEL and `:default` fallbacks). Use **`@ConfigurationProperties(prefix = "payment.client")`** bound to a Java `record` for grouped settings—gives **relaxed binding**, JSR-380 `@Validated` startup checks, and IDE metadata.
* **Missing required property**: Startup fails fast with `PlaceholderResolutionException` / `IllegalArgumentException`. Supply via env vars, default (`:value`), or profile-specific files.
* **`.properties` vs. `.yml` precedence**: If both sit at the same level, **`application.properties` wins** over `application.yml` in Spring Boot. `.yml` is cleaner for nested hierarchies but sensitive to whitespace indentation bugs.
* **Profiles & Secrets**: `@Profile("dev")` activates beans only when that profile is active; unannotated beans always load as defaults. **Never commit prod passwords to Git**—inject secrets at runtime via Kubernetes Secrets, AWS Secrets Manager, HashiCorp Vault, or CI/CD env vars.

### Q42. How do you swap Tomcat for Jetty/Undertow, change the port, and debug a slow (40s) Docker startup?
*(Asked in: gjSKwdk7HzU, w2RpwFm3sDA, uPaA6iBnA2A, tfZbP_zTWfU, W56QyncAy1g, 12Vfu6GwfX0)*

* **Swap embedded server**: Exclude `spring-boot-starter-tomcat` from `spring-boot-starter-web` and add `spring-boot-starter-jetty` or `spring-boot-starter-undertow`. Change port via `server.port=8081` (or `SERVER_PORT` env var).
* **Debugging 40s Docker startup**:
  1. Enable **`ApplicationStartup` buffering** (`BufferingApplicationStartup`) + Actuator **`/actuator/startup`**, or capture a startup **JFR** profile (`-XX:StartFlightRecording`).
  2. Common causes: unused starters scanning/auto-configuring, aggressive JPA schema validation/Flyway/HikariCP waiting on remote DB DNS, classpath scanning bloat, or **CPU throttling** in Kubernetes (JVM startup is bursty CPU—too low `limits.cpu` starves JIT compilation!).
  3. Quick wins: remove unused starters, use **`spring.main.lazy-initialization=true`** selectively *(beware: defers init errors until first user request!)*, or adopt **Spring Boot CDS (Class Data Sharing)** / **AOT**.

### Q43. What happens when a `@Scheduled` method throws an exception, and how do you stop duplicate runs across 2 Kubernetes pods?
*(Asked in: 7myIZUGeuIo, jspt3_iWn2M)*

* **Exception handling**: Spring's `TaskScheduler` catches and **logs** the exception, and **keeps executing future scheduled runs**—unlike raw `ScheduledExecutorService`, where a single uncaught exception silently terminates all subsequent runs permanently! Still emit custom Micrometer failure counters/alerts so silent failures don't go unnoticed.
* **Two pods running the same `@Scheduled` job**: Both pods execute independently → **duplicate emails, double charges, conflicting DB writes**. Fix via:
  1. **ShedLock** (lightweight JDBC/Redis distributed lock table with `lockAtMostFor` / `lockAtLeastFor` leases—simplest for cron jobs).
  2. **Quartz clustered mode** (for persistent misfire recovery & dynamic schedules).
  3. **DB-level row locking** (`SELECT ... FOR UPDATE SKIP LOCKED` for work-queue batches) or idempotent consumers.

### Q44. How do `@Async` and `ApplicationEvent` work, and what happens to `@Transactional` across threads?
*(Asked in: 7myIZUGeuIo, uPaA6iBnA2A, j3ni7WHEj08, 12Vfu6GwfX0)*

* **Thread-bound transactions**: Spring stores the active DB connection/transaction inside a **`ThreadLocal`** (`TransactionSynchronizationManager`). Spawning a new thread or calling an `@Async` method **does NOT inherit the transaction**—the child thread runs outside the parent transaction and won't roll back if the parent fails (and may read uncommitted data or see stale rows before the parent commits!).
* **Safe decoupling pattern**: Use `ApplicationEventPublisher.publishEvent(new UserRegisteredEvent(id))` consumed by **`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`** paired with `@Async` on a **custom bounded `ThreadPoolTaskExecutor`** (never the default `SimpleAsyncTaskExecutor`, which creates a new thread per task!). For critical durability (welcome wallet, analytics), publish to a message broker via the Transactional Outbox pattern.

### Q45. REST API essentials: `@Controller` vs. `@RestController`, `ResponseEntity`, `@RequestParam` vs. `@PathVariable`, `PUT` vs. `PATCH`, and idempotent `DELETE`.
*(Asked in: 7myIZUGeuIo, gjSKwdk7HzU, w2RpwFm3sDA, g2Khi8vx8zM, tfZbP_zTWfU, O-IszBbDdd8, W56QyncAy1g, 3wslTujWIC0)*

* **`@Controller` vs. `@RestController`**: `@RestController = @Controller + @ResponseBody` (serializes return values straight to HTTP body via Jackson `HttpMessageConverter` rather than resolving a view template).
* **Plain POJO vs. `ResponseEntity<T>`**: Returning a POJO defaults to **`200 OK`** with limited control. `ResponseEntity<T>` explicitly sets status codes (`201 Created`, `204 No Content`, `404 Not Found`), headers (`Location`, `ETag`), and body.
* **`@PathVariable` vs. `@RequestParam`**: `/orders/{id}` identifies a resource; `/orders?status=OPEN&page=0` filters/sorts/paginates.
* **`PUT` vs. `PATCH`**: `PUT` replaces the **entire** resource representation (idempotent); `PATCH` applies a **partial** update (e.g., JSON Merge Patch).
* **Calling `DELETE /orders/42` twice**: First call deletes the row and returns `204 No Content` (or `200 OK`). Second call leaves **server/DB state identical**—returning `404 Not Found` (most common) or `204`. **HTTP idempotency is about identical *server state*, not necessarily identical status codes.**

### Q46. How does Jackson deserialize JSON, how do `@Valid` vs. `@Validated` differ, and how do you handle errors globally?
*(Asked in: g2Khi8vx8zM, W56QyncAy1g)*

* **Jackson `ObjectMapper` type mismatch**: Sending `{"age": "twenty"}` for an `int age` field fails deserialization inside `MappingJackson2HttpMessageConverter` *before* validation runs, throwing **`HttpMessageNotReadableException`** (HTTP `400 Bad Request`).
* **`@Valid` vs. `@Validated`**:
  * `@Valid` (Jakarta Bean Validation): Triggers validation on `@RequestBody` DTOs and cascades into nested objects. Invalid fields throw `MethodArgumentNotValidException`.
  * `@Validated` (Spring): Adds **validation groups** (`Create.class` vs. `Update.class`) and enables method-level parameter validation on `@Service`/`@Controller` beans (throwing `ConstraintViolationException`).
* **Conditional custom validation**: Write a class-level custom constraint annotation (`@ValidPayment`) + `ConstraintValidator<ValidPayment, PaymentDto>` when field B depends on field A.
* **Global exception handling**: Centralize in a **`@RestControllerAdvice`** class with `@ExceptionHandler` methods returning RFC 7807 **`ProblemDetail`** (native in Spring Boot 3+)—never leak raw stack traces or SQL errors to clients.

### Q47. Explain Spring Security with OAuth 2.0/JWT, JWT anatomy, `401` vs. `403`, roles vs. authorities, and `@PreAuthorize`.
*(Asked in: 7myIZUGeuIo, w2RpwFm3sDA, Wsb1haQtqFY, g2Khi8vx8zM, tfZbP_zTWfU, j3ni7WHEj08, O-IszBbDdd8)*

* **JWT Anatomy** (`header.payload.signature`, Base64URL-encoded—**signed, NOT encrypted**, so never put passwords or PII in claims!):
  * **Header**: `alg` (`RS256` asymmetric preferred for microservices so only the Auth Server holds the private key; `HS256` symmetric shares one secret everywhere) and `typ` (`JWT`).
  * **Payload**: Standard claims (`sub`, `iss`, `aud`, `exp`, `iat`, `jti`) + roles/scopes.
  * **Signature**: Cryptographic MAC/signature verified by a `OncePerRequestFilter` / OAuth2 Resource Server before populating `SecurityContextHolder`.
* **`401 Unauthorized` vs. `403 Forbidden`**:
  * **`401`**: **Unauthenticated** (missing, malformed, or expired token—"who are you?").
  * **`403`**: **Authenticated, but unauthorized** (valid user lacking `ADMIN` role/scope—"you can't do this").
* **Roles vs. Authorities**: An authority is a fine-grained permission (`orders:write`); in Spring Security, `ROLE_ADMIN` is simply an authority with the `ROLE_` prefix (`hasRole("ADMIN")` checks `"ROLE_ADMIN"`).
* **Method-level security**: Enable with **`@EnableMethodSecurity`** (Spring Security 6+; replaces legacy `@EnableGlobalMethodSecurity`), then guard methods with **`@PreAuthorize("hasRole('ADMIN') or #userId == authentication.name")`** (SpEL evaluated before execution).

### Q48. How do refresh tokens work, and what breaks if a service stores sessions in memory behind a load balancer?
*(Asked in: 7myIZUGeuIo, g2Khi8vx8zM, tfZbP_zTWfU, O-IszBbDdd8)*

* **Refresh Token Flow**: Keep access JWTs **short-lived** (5–15 min) because signed JWTs cannot be revoked easily before `exp`. Issue an opaque, server-stored **refresh token** (HttpOnly, Secure, SameSite cookie) with longer TTL (days/weeks) and **rotation + reuse detection** (each refresh mints a new pair and invalidates the old refresh token; detecting reuse of an old token revokes the entire token family).
* **In-memory session behind 3 instances**: Instance A holds `JSESSIONID` in heap; when the load balancer routes the next request to Instance B, the user appears **logged out** or loses cart/session state. Sticky sessions fail on pod restarts/autoscaling. **Fix**: Go **stateless (JWT)**, or externalize sessions with **Spring Session + Redis**.

---

## Spring Data JPA, Hibernate & SQL / Database

### Q49. Differentiate Spring Data JPA vs. Hibernate, and `CrudRepository` vs. `PagingAndSortingRepository` vs. `JpaRepository`.
*(Asked in: gjSKwdk7HzU, jspt3_iWn2M, tfZbP_zTWfU, j3ni7WHEj08, 3wslTujWIC0)*

* **Layering**: **JPA** (Jakarta Persistence API) is the *specification* (interfaces/annotations); **Hibernate** is the default *ORM implementation* (manages `Session`, L1/L2 cache, dirty checking, SQL dialects); **Spring Data JPA** is a *repository abstraction* generating dynamic proxies at startup over `EntityManager` (`findById()` translates to `SELECT ... WHERE id = ?` via prepared JDBC statements).
* **Repository hierarchy** (Spring Data 3.x):
  * `CrudRepository`: Basic CRUD (`save`, `findById`, `deleteById`).
  * `PagingAndSortingRepository`: Pagination/sorting methods (no longer extends `CrudRepository` in Spring Data 3—paired with `ListCrudRepository`/`ListPagingAndSortingRepository`).
  * `JpaRepository`: Combines both + JPA-specific operations (`flush()`, `saveAndFlush()`, `deleteAllInBatch()`, `getReferenceById()`).

### Q50. Explain `@Transactional` internals: proxy pitfalls (`private`/self-invocation), checked exception rollback, propagation, and dirty checking.
*(Asked in: uPaA6iBnA2A, g2Khi8vx8zM, tfZbP_zTWfU, O-IszBbDdd8, 3wslTujWIC0)*

* **Proxy mechanics**: Spring wraps beans in a JDK dynamic or CGLIB proxy. Calling a `public` method *through the proxy* opens/joins a transaction via `TransactionInterceptor`.
  * **`private` methods** cannot be proxied/overridden → `@Transactional` is **silently ignored**.
  * **Self-invocation** (`this.innerTransactional()`) bypasses the proxy → annotation is **ignored**. Fix by moving the method to another bean.
* **Service vs. Repository**: `SimpleJpaRepository` already wraps CRUD methods in `@Transactional`, so placing it on the **Service layer** spans a single atomic transaction across *multiple* repository calls. Mark read paths **`@Transactional(readOnly = true)`** (skips Hibernate dirty-checking snapshots and lets pools route to read replicas).
* **Checked exception trap**: By default, Spring **only rolls back on unchecked (`RuntimeException`) and `Error`**—*NOT* checked exceptions (`IOException`, custom `Exception`)! Always declare `@Transactional(rollbackFor = Exception.class)` when needed.
* **Propagation**: `REQUIRED` (default—joins existing or starts new), `REQUIRES_NEW` (suspends outer tx and starts independent inner tx—commits even if outer rolls back, e.g., audit logs; watch out for **2 simultaneous DB connections per thread** causing pool deadlock!).
* **Dirty checking**: Modifying a managed entity inside `@Transactional` auto-generates an `UPDATE` at flush/commit—no explicit `repository.save()` required.

### Q51. Compare `FetchType.LAZY` vs. `EAGER`, `LazyInitializationException`, Open-Session-in-View (OSIV), and `save()` vs. `saveAndFlush()`.
*(Asked in: 7myIZUGeuIo, j3ni7WHEj08, W56QyncAy1g)*

* **JPA defaults**: `@OneToMany` / `@ManyToMany` default to **`LAZY`**; `@ManyToOne` / `@OneToOne` default to **`EAGER`** *(override to `LAZY` explicitly on `@ManyToOne` to prevent hidden join storms!)*.
* **`LazyInitializationException` & OSIV**: Accessing a `LAZY` collection after the service transaction closes throws `LazyInitializationException`. In Spring Boot, **`spring.jpa.open-in-view` (OSIV) defaults to `true`**, keeping the Hibernate `Session` and JDBC connection pinned through controller/JSON serialization! Under slow client networks, this exhausts HikariCP pools and leaks N+1 queries during Jackson serialization. **Production best practice**: Set **`spring.jpa.open-in-view=false`** and map to **DTOs inside the `@Transactional` service layer**.
* **`save()` vs. `saveAndFlush()`**: `save()` queues changes in the persistence context (flushed at commit or before queries). `saveAndFlush()` forces an immediate SQL `INSERT`/`UPDATE` to the DB (still uncommitted until tx commits)—use only when you immediately need DB-generated triggers/constraint checks mid-transaction, because it bypasses JDBC batching.

### Q52. Explain the N+1 query problem, fixes, bi-directional JSON recursion, and custom `@Query` pagination.
*(Asked in: uPaA6iBnA2A, j3ni7WHEj08, O-IszBbDdd8)*

* **N+1 problem**: 1 query loads `N` orders; looping `order.getItems()` fires `N` extra `SELECT` queries.
  * **Fixes**: JPQL **`JOIN FETCH`** (`SELECT DISTINCT o FROM Order o JOIN FETCH o.items`), **`@EntityGraph(attributePaths = "items")`**, or `@BatchSize(size = 50)` (`WHERE order_id IN (...)`).
  * **Pagination + `JOIN FETCH` warning**: Never combine `JOIN FETCH` on a collection (`@OneToMany`) with `Pageable`! Hibernate logs **`HHH90003004: firstResult/maxResults specified with collection fetch`** and pulls **all rows into JVM heap** to paginate in memory. Fix with a two-query pattern (fetch page of IDs first, then `JOIN FETCH ... WHERE o.id IN :ids`).
* **Bi-directional `@OneToMany` JSON infinite recursion**: `Order -> items -> order -> items` causes `StackOverflowError`. **Best fix**: Return **DTOs/Records**, never entities! Quick Jackson fix: `@JsonManagedReference` (parent) + `@JsonBackReference` (child) or `@JsonIgnore`.
* **Custom `@Query` with `Pageable`**: Provide an explicit **`countQuery`** on complex joins so Spring Data doesn't generate an expensive or broken count query.

### Q53. Optimistic Locking (`@Version`) vs. Pessimistic Locking (`SELECT ... FOR UPDATE`) — preventing double booking.
*(Asked in: w2RpwFm3sDA, jspt3_iWn2M, j3ni7WHEj08, O-IszBbDdd8, 12Vfu6GwfX0)*

| Strategy | JPA Mechanism | SQL Emitted | Best For | Failure Mode |
| :--- | :--- | :--- | :--- | :--- |
| **Optimistic** | `@Version private Long version;` | `UPDATE room SET booked=true, version=2 WHERE id=1 AND version=1` | Low–medium contention, read-heavy | `OptimisticLockException` (`0` rows updated) → caller retries with backoff |
| **Pessimistic** | `@Lock(LockModeType.PESSIMISTIC_WRITE)` | `SELECT * FROM room WHERE id=1 FOR UPDATE` | High contention hot rows (last hotel room, wallet ledger) | Lock wait timeouts, reduced throughput, deadlocks if locking multiple rows out of order |

* **Double-booking rule**: In-memory `synchronized` only protects **one JVM pod**! Always enforce concurrency at the **database level** (unique partial constraint, atomic conditional `UPDATE ... WHERE status = 'AVAILABLE'`, optimistic `@Version`, or pessimistic row lock).

### Q54. A JPA query slows down at 20 million rows. What do you inspect *before* rewriting SQL, and how do you optimize it?
*(Asked in: uPaA6iBnA2A, jspt3_iWn2M)*

1. **Inspect `EXPLAIN (ANALYZE, BUFFERS)` first**: Compare *estimated vs. actual row counts* (stale stats), check `Seq Scan` vs. `Index Scan`/`Index Only Scan`, join type (`Nested Loop` vs. `Hash Join`), disk spill (`temp read/written`), and buffer cache hits.
2. **Optimize physically (in order)**:
   * Add a **composite B-Tree index** obeying the **Equality-Sort-Range (ESR)** and leftmost-prefix rules (and covering columns to avoid heap lookups).
   * Replace deep **`OFFSET` pagination** (`OFFSET 1000000` scans & discards 1M rows!) with **keyset/cursor pagination** (`WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20`).
   * **Range-partition** historical tables (e.g., monthly `created_at`) for partition pruning and fast archival drops.
   * Use DTO projections instead of loading full entities with unused columns/LOBs.

### Q55. Compare Soft Delete vs. Hard Delete, and multi-database / database-per-service trade-offs.
*(Asked in: O-IszBbDdd8, 3wslTujWIC0)*

* **Soft Delete** (`deleted_at TIMESTAMP NULL` + Hibernate `@SQLDelete` / `@SQLRestriction("deleted_at IS NULL")`): Preserves audit trails and enables undo, but **pitfalls** include unique constraint conflicts (re-registering a soft-deleted email → use partial unique index `WHERE deleted_at IS NULL`), index bloat, GDPR right-to-be-forgotten compliance, and forgotten filters in native SQL queries. **Hard Delete** removes rows permanently (use when regulatory retention isn't required or archive to cold storage).
* **Database-per-service**: Each microservice owns its schema exclusively (enabling independent scaling/deployment and preventing tight schema coupling). Spring Boot *can* configure multiple `DataSource` beans when genuinely needed (e.g., primary + read replica or legacy migration), though cross-service DB sharing creates a distributed monolith.

---

## Microservices, Kafka & Production Scenarios

### Q56. Monolith vs. Microservices, and Synchronous (`RestClient`/`WebClient`/`OpenFeign`) vs. Asynchronous (Kafka/SQS) communication.
*(Asked in: Wsb1haQtqFY, g2Khi8vx8zM, j3ni7WHEj08, O-IszBbDdd8, 3wslTujWIC0)*

* **Monolith vs. Microservices**: Start with a **modular monolith** for small teams, tight transactional invariants, or early-stage products—zero network latency, single ACID transaction, simpler ops/cost. Split into microservices only for **independent team velocity, asymmetric scaling, or fault/compliance isolation**.
* **Sync vs. Async**:
  * **Synchronous** (HTTP/gRPC): Use when the caller *must* wait for an immediate answer (check inventory availability, authorize card). In Spring Boot 3.2+, prefer **`RestClient`** (modern fluent sync replacement for legacy `RestTemplate`), **`WebClient`** (reactive/non-blocking), or **OpenFeign** / `@HttpExchange` declarative clients.
  * **Asynchronous** (Kafka/SQS/RabbitMQ): Use for decoupled, burst-absorbing, or slow downstream work (order-placed emails, analytics, invoice PDFs). Protects caller latency and survives temporary downstream outages.

### Q57. Distributed Transactions: Saga Pattern (Orchestration vs. Choreography) — and when NOT to use Saga.
*(Asked in: uPaA6iBnA2A, Wsb1haQtqFY, g2Khi8vx8zM, j3ni7WHEj08)*

Two-Phase Commit (2PC/XA) holds cross-service locks and doesn't scale across HTTP/Kafka. Use a **Saga**: local ACID transactions connected by **compensating transactions** on failure (note: sagas provide **eventual consistency**, *lack Isolation*, and require **semantic rollbacks** like issuing a refund rather than `ROLLBACK`).
* **Choreography**: Services publish/react to domain events (`OrderCreated` → `PaymentCharged` → `InventoryReserved`). Low coupling for 2–3 steps, but hard to trace, debug, or spot cyclic event chains at scale.
* **Orchestration**: A central coordinator (Temporal, Camunda, custom state machine) commands each step and triggers compensations on failure. Clear observability and retry policy, but adds a coordinator component to operate.
* **When NOT to use Saga**: **Never roll back a completed order, payment, and inventory just because Notification Service failed!** Notifications are **non-critical post-commit side effects**—persist the event and retry asynchronously with exponential backoff + DLQ until it succeeds.

### Q58. Solve the Dual-Write Problem (payment saved, Kafka event missing) and duplicate consumer delivery.
*(Asked in: uPaA6iBnA2A, jspt3_iWn2M)*

* **Dual-write bug**: Committing to Postgres *and then* calling `kafkaTemplate.send()` is non-atomic—a pod crash, GC pause, or broker blip between the two silently drops the event (missing reports/invoices).
  * **Fix — Transactional Outbox Pattern**: Write the `payments` row **and** an `outbox_events` row inside the **same local DB transaction**. A relay (Debezium CDC reading Postgres WAL, or a polling publisher) forwards outbox rows to Kafka reliably (*at-least-once*).
* **Duplicate delivery & network retries** (DB commit succeeded, HTTP response dropped → client retries; or Kafka consumer crashed before committing offset → redelivery):
  * Make every mutation **idempotent** using a client-generated **`Idempotency-Key` / `event_id`** enforced by a **unique DB constraint** (`INSERT INTO processed_events(event_id) ... ON CONFLICT DO NOTHING` inside the same transaction as the state change).

### Q59. Explain resilience patterns (Circuit Breaker, Retry, Bulkhead, Timeout) and why bumping HTTP timeout from 5s to 30s is dangerous.
*(Asked in: jspt3_iWn2M, g2Khi8vx8zM, j3ni7WHEj08, O-IszBbDdd8)*

* **Resilience4j defense-in-depth**:
  * **Timeouts**: Fail fast so slow dependencies don't hold threads indefinitely.
  * **Retries**: Bounded count + **exponential backoff + jitter**—*only* for transient errors (`503`/timeouts) on **idempotent** ops (never blindly retry non-idempotent POST payments!).
  * **Circuit Breaker**: `CLOSED` → `OPEN` (when failure/slow-call rate crosses threshold; fail fast with fallback) → `HALF_OPEN` (probe subset of traffic to detect recovery).
  * **Bulkhead**: Isolate thread pools per downstream dependency so one dying payment provider cannot starve the entire service.
* **Why 5s → 30s timeout is an anti-pattern**: It hides the root cause while **multiplying held Tomcat threads and DB connections by 6×** (per Little's Law `L = λ × W`), triggering cascading thread-pool exhaustion across upstream callers! Always diagnose *why* latency jumped past 5s first (slow query, lock wait, DNS, downstream saturation).

### Q60. A cached address has a 1-hour TTL; after updating it, users still see the old address. Also, why did adding 3 REST calls double latency?
*(Asked in: jspt3_iWn2M)*

* **Stale cache**: Simply lowering TTL increases DB load without guaranteeing freshness. Use **explicit cache invalidation / write-through** on address update (`@CacheEvict(value = "addresses", key = "#userId")`) *after* the DB transaction commits (plus TTL as a safety net). For multi-pod deployments, use a shared cache (Redis) or pub/sub eviction.
* **Doubled latency from 3 REST calls**: Executing 3 independent HTTP calls **sequentially** sums their latencies (`L1 + L2 + L3`). Run independent calls **in parallel** using `CompletableFuture.allOf()` (with bounded executor + timeouts) or Java 21 **Virtual Threads / Structured Concurrency** so latency drops to `max(L1, L2, L3)`.

### Q61. How do you roll out a breaking API field rename, version REST APIs, and run a 1% canary rollout for string user IDs?
*(Asked in: 7myIZUGeuIo, uPaA6iBnA2A, Wsb1haQtqFY, g2Khi8vx8zM, j3ni7WHEj08, O-IszBbDdd8)*

* **Backward-compatible field rename (Expand-Contract pattern)**: Never rename `colorName` → `colorHex` in one release while 3 teams depend on it!
  1. **Expand**: Add `colorHex` alongside existing `colorName` (both populated in the DTO and DB).
  2. **Migrate**: Update Swagger/OpenAPI, mark `colorName` deprecated, monitor caller metrics until traffic drops to 0%.
  3. **Contract**: Remove `colorName` in a later release (or introduce `/v2/...`).
* **API versioning strategies**: URI (`/api/v1/orders` — simplest/cacheable), custom header (`X-API-Version: 2`), or media type (`Accept: application/vnd.acme.v2+json`).
* **1% canary rollout for 100k users with alphanumeric `userId`**: Compute a deterministic hash (e.g., **MurmurHash3 / SHA-256**—never Java's `String.hashCode()` for cross-service consistency, and guard negative ints with `Integer.toUnsignedLong` or `Math.floorMod`): `bucket = floorMod(hash(salt + userId), 100)`. Route `bucket == 0` (1% = 1,000 users) to the new feature flag/path, keeping rollout sticky per user and instant to kill-switch.

### Q62. How do you handle logging, Actuator health checks, distributed tracing, and shrinking Spring Boot Docker images?
*(Asked in: gjSKwdk7HzU, tfZbP_zTWfU, j3ni7WHEj08, O-IszBbDdd8)*

* **Logging**: Code against the **SLF4J** facade (default **Logback**), emit **structured JSON logs** containing `traceId`/`spanId` via **MDC** (and never log passwords/tokens/PII).
* **Health & Metrics**: Expose **Actuator** `/actuator/health/liveness`, `/actuator/health/readiness`, and `/actuator/prometheus` (keep sensitive endpoints like `/env` and `/heapdump` locked down on an internal management port).
* **Distributed Tracing**: **Micrometer Tracing** (Spring Boot 3+, replaces Sleuth) with **OpenTelemetry / Zipkin** propagates W3C `traceparent` headers across HTTP and Kafka to pinpoint slow hops across services.
* **Smaller Docker images**: Use **multi-stage builds** (`maven`/`jdk` builder → `eclipse-temurin:21-jre-alpine` or **distroless** runtime), Spring Boot **layered JARs** (`layertools`—puts rarely-changing dependencies in a cached Docker layer), or custom **`jlink`** minimal runtimes.

### Q63. How do you write deterministic tests for external clients, `current time`, async code, and untested legacy code?
*(Asked in: 7myIZUGeuIo, gjSKwdk7HzU, uPaA6iBnA2A, Wsb1haQtqFY, j3ni7WHEj08)*

* **Swapping payment client in tests**: Inject a `PaymentClient` **interface** via constructor DI. In unit tests pass a Mockito `@Mock`; in slice/integration tests use **`@MockitoBean`** (Spring Boot 3.4+; replaces deprecated `@MockBean`) or **WireMock** for real HTTP contract tests.
* **Testing time-dependent logic**: Never call `LocalDate.now()` directly. Inject **`java.time.Clock`** as a bean; in tests pass **`Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC)`**.
* **Testing `@Async` code**: Avoid brittle `Thread.sleep()`. Use **Awaitility** (`await().atMost(2, SECONDS).untilAsserted(...)`), or inject a synchronous `TaskExecutor` in unit tests.
* **Refactoring untested legacy code**: Write **characterization tests** (golden-master snapshots locking down current behavior including edge cases) *before* touching production code, then refactor incrementally behind a feature flag / **Strangler Fig** facade.

### Q64. Explain Maven build lifecycle (`clean` vs. `install`, `.m2`) vs. Gradle, and essential Git workflows (`cherry-pick`, `revert`, `bisect`, conflicts).
*(Asked in: gjSKwdk7HzU, w2RpwFm3sDA, uPaA6iBnA2A, Wsb1haQtqFY, g2Khi8vx8zM, tfZbP_zTWfU, W56QyncAy1g, 3wslTujWIC0, 12Vfu6GwfX0)*

* **Maven lifecycle**: `validate` → `compile` → `test` → `package` (JAR/WAR in `target/`) → `verify` → `install` (copies artifact to local **`~/.m2/repository`** cache so sibling local projects can depend on it) → `deploy` (uploads to remote registry). `mvn clean` deletes `target/`; it is a separate lifecycle from `install`. **Gradle** adds incremental build caching, daemon warmup, and concise DSL—often faster in large multi-module repos.
* **Essential Git workflows**:
  * **Undo 3 already-pushed commits on `main`**: Use **`git revert <hash>`** (creates inverse commits safely without rewriting shared history—*never* `git reset --hard` + force-push on `main`!).
  * **Promote 5 non-sequential commits from a 30-commit feature branch**: Branch from `main` and **`git cherry-pick <h1 h2 h3 h4 h5>`** in order.
  * **Find the exact commit that introduced a regression**: **`git bisect start` / `bad` / `good`** (binary search over history in `O(log n)` steps).
  * **Merge conflicts & temp work**: Inspect both sides semantically (don't blindly click "Accept Yours"), run tests after resolving; use `git stash` / `git switch -c`.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 3 Years Experience Java Mock Interviews

At 2.5–3.7 YOE, interviewers stop rewarding memorized definitions and start probing **whether you can debug real production outages**. Across all 13 mock interviews, the strongest candidates consistently demonstrated ownership beyond their IDE.

### 1. The Four-Step "Senior Framing" Strategy

1. **State the Non-Negotiable Invariant Upfront**: Before coding or proposing annotations, anchor on the guarantee that cannot break—e.g., *"No double booking under concurrent pods,"* *"No lost Kafka events on pod crash,"* or *"Backward compatibility for all 3 existing consumers."*
2. **Bring Concrete Hardware & Capacity Math**: Anchor answers in physical reality—Little's Law (`L = λ × W`) for sizing thread pools at 300 RPS, `512 KB–1 MB` native stack per platform thread, `16 KB` B-Tree page reads / `OFFSET` scan cost on 20M rows, or `CPU_cores × 2 + disk` for HikariCP.
3. **Call Out Failure Boundaries Proactively**: Mention what breaks when the happy path dies—thread-local tx boundaries on `@Async`, OSIV exhausting DB pools, GC pauses between DB commit and Kafka publish, or `401` vs. `403` token rotation.
4. **Close with Day-2 Observability**: Name the exact tool you'd open at 2 AM: `EXPLAIN (ANALYZE, BUFFERS)`, `jstack` / `top -H -p`, JFR, Eclipse MAT dominator tree, Micrometer Tracing / Zipkin, or Actuator `/startup`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "If we have `getData(String)` and `getData(Object)` and call `getData(null)`, does that throw a compile error?"
* **Junior/Mid Answer:** *"Yes, it's ambiguous because `null` fits both `String` and `Object`."*
* **Principal Rebuttal:**
  > *"No—it compiles and invokes `getData(String)`. Per JLS §15.12.2.5 overload resolution chooses the **most specific** subtype, and `String extends Object`. A compile-time ambiguity error only happens with unrelated sibling types like `getData(String)` and `getData(Integer)`."*

#### Trap 2: "Just mark the bean `@Scope("singleton")` and use `volatile` on the counter—then it's thread-safe, right?"
* **Junior/Mid Answer:** *"Yes, Spring singletons are thread-safe, and `volatile` syncs the counter across threads."*
* **Principal Rebuttal:**
  > *"Two separate misconceptions. First, Spring `singleton` means **one instance per container**, not thread safety—any mutable field causes cross-request corruption. Second, `volatile` guarantees **happens-before visibility** via memory barriers, NOT **atomicity**. `count++` is a 3-step read-modify-write, so concurrent threads still lose updates. Use stateless services, `AtomicInteger` (CAS), or `LongAdder` under high contention."*

#### Trap 3: "Payment API succeeded, inventory succeeded, and Notification Service failed—let's trigger a Saga rollback!"
* **Junior/Mid Answer:** *"Yes, use Saga compensation to roll back inventory and refund the payment so everything stays consistent."*
* **Principal Rebuttal:**
  > *"Never roll back committed revenue for a non-critical side effect. That turns a transient SMTP blip into lost orders and angry customers. Keep notifications **decoupled via an event + Transactional Outbox** and retry asynchronously with exponential backoff and a Dead Letter Queue until delivery succeeds."*

#### Trap 4: "Production HTTP timeouts disappeared after we bumped the timeout from 5 seconds to 30 seconds—good to merge?"
* **Junior/Mid Answer:** *"Yes, errors dropped to zero so users aren't seeing failures anymore."*
* **Principal Rebuttal:**
  > *"No—that's a textbook cascading-failure bomb. By Little's Law (`L = λ × W`), raising `W` by 6× multiplies in-flight held Tomcat threads and DB connections by 6×, starving healthy endpoints under the next burst. Keep tight fail-fast timeouts, add circuit breakers/bulkheads, and diagnose **why** the downstream call exceeded 5 seconds."*

#### Trap 5: "Just put `@Transactional` on the helper method and leave `open-in-view` enabled so lazy loading never fails."
* **Junior/Mid Answer:** *"If I call `this.saveChild()` with `@Transactional` and leave defaults on, Spring handles the transaction and lazy loading automatically."*
* **Principal Rebuttal:**
  > *"Both break under load. Calling `this.saveChild()` bypasses the Spring AOP proxy so `@Transactional` is silently ignored (as it also is on `private` methods and checked exceptions without `rollbackFor`). Leaving OSIV (`open-in-view=true`) holds a HikariCP connection open during JSON serialization and hides N+1 queries from code review. Disable OSIV, map to DTOs inside the service transaction, and fetch associations deliberately with `JOIN FETCH` or `@EntityGraph`."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`ConcurrentHashMap` & `null`** | *"It's thread-safe and doesn't allow nulls."* | *"Java 8 uses lock-free reads, CAS bin inserts, and per-bin `synchronized`; nulls are banned because `get() == null` is ambiguous without atomic `containsKey()`."* |
| **Duplicate `@Scheduled` on 2 pods** | *"Use `synchronized` on the scheduled method."* | *"JVM locks only coordinate one pod. Use ShedLock (DB/Redis lease), Quartz clustering, or `SELECT ... FOR UPDATE SKIP LOCKED`."* |
| **Slow 20M-row JPA query** | *"Add `parallelStream()` or rewrite the query."* | *"Run `EXPLAIN (ANALYZE, BUFFERS)` first, add ESR composite indexes, replace `OFFSET` with keyset pagination, and partition by date if archival is needed."* |
| **Renaming a live API field** | *"Rename it in the DTO and tell teams to redeploy."* | *"Apply Expand-Contract: add the new field alongside the old, track deprecation usage metrics, and remove the old field only after consumers hit 0%."* |
| **Payment DB write + Kafka publish** | *"Call `repository.save()` then `kafkaTemplate.send()`."* | *"Avoid dual-write loss with the **Transactional Outbox** pattern + Debezium CDC, paired with unique DB constraint idempotency on the consumer side."* |
| **Debugging prod-only OOM / CPU spike** | *"Restart the pod and increase heap RAM."* | *"Capture `-XX:+HeapDumpOnOutOfMemoryError` → Eclipse MAT dominator tree; for CPU use `top -H -p` + `jstack` / JFR to locate GC thrash, leaks, or lock contention."* |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
