---
id: mid-level-3-yrs-vol-6
title: "Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 6)"
description: "Deduplicated principal-level Q&A bank synthesized from 12 real GenZ Career mock interviews (3 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 6)

This volume distills **50 unique, high-signal questions** from **12 GenZ Career mock interviews** spanning 2.5–3.8 years of Java, Spring Boot, SQL, and Microservices experience. Duplicates are merged with video ID citations, ASR typos are fixed, and **misconceptions heard in the raw transcripts are explicitly corrected** with Principal-level mechanics, edge cases, and Java 17/21 code.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
| :-: | :--- | :-: | :-: | :--- |
| 1 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 36m | SecurityFilterChain/JWT, `@Async`, Redis, `@Transactional`, AOP, rider schema, Streams, `volatile`, generics, 0/1 segregation |
| 2 | Java Spring Boot 2.5 Years Interview Experience | 2.5 Yrs | 37m | `WebClient` vs `RestTemplate`, starters, `@Profile`, Sonar/Mockito, immutability, `equals`/`hashCode`, reflection, Java 17, `volatile`, SOLID |
| 3 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 38m | Monolith vs microservices, `@Repository`/`@Service`, YAML, JPA tuning, DevTools, validation, JDK/JRE/JVM, GC, OOM, contention, Singleton |
| 4 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 32m | Auto-config exclusion, Security filter chain, Flyway/Liquibase, profiles, Actuator, `@Query`, Datadog, inheritance, `main`, `final`, JIT |
| 5 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 33m | REST best practices, DI, JPA, `@Transactional`, YAML, microservices challenges, Git revert, `ArrayList`/`LinkedList`, `HashSet`/`TreeSet` |
| 6 | Java Spring Boot 2.5 Years Interview Experience | 2.5 Yrs | 43m | Pass-by-value, access modifiers, synchronized vs concurrent, stack/heap, Bean scopes, `@Mock`/`@InjectMocks`, `@SpringBootTest`, Redis |
| 7 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 34m | Dependency mgmt, embedded servers, `@RestController`, `@WebMvcTest`, active profiles, logging, LSP, `final`/`static`, JMM, dedup, prime |
| 8 | Java Spring Boot 3 Years Interview Experience \[With MySQL\] | 3 Yrs | 34m | JDK/JRE/JVM, classloaders, stack/heap, threads, `final`, packages, encapsulation, MySQL indexes, stored procs, 2nd salary, dedup SQL |
| 9 | Java Spring Boot 3 Years Experience Interview | 3 Yrs | 30m | Boot vs Spring, Actuator security, profiles, Eureka/Gateway/Circuit Breaker, `@RequestBody`, primitives/wrappers, String pool & `StringBuffer` |
| 10 | Java Spring Boot 3.5 Years Experience Interview | 3.5 Yrs | 28m | Caching, API versioning, starters/parent POM, Bean lifecycle, prod slowness triage, zero-downtime migration, `@Qualifier`, `finally`, multi-catch |
| 11 | Java Spring Boot 3 Years Experience Interview \| GenZ Career | 3 Yrs | 24m | Pure OOP, `super`, String/`StringBuffer`, object creation, `final`/`static`, composition, Maven `clean`/`install`, Git, `HashMap`, QuickSort |
| 12 | Java Spring Boot 3 Years Experience Interview | 3 Yrs | 23m | Static block w/o `main`, multiple `finally`, `ArrayList`/`Set`, custom `HashMap` key, functional interface inheritance, `filter`/`map`, Singleton cloning |

---

## Core Java & OOP

### Q1. Why is Java not 100% OOP, primitives vs. wrappers, and autoboxing pitfalls?
*(Asked in: 2Mdbau-3fr0, ZhWc4IIDnX0, iXJfk10B2Ig)*

Java isn't pure OOP because of its **8 primitive types** (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`), which aren't `Object` subclasses, cannot be `null`, and omit the 12–16B object header, plus `static` members. Wrappers (`Integer`, `Boolean`) are immutable heap objects required by generics (`List<Integer>`) due to type erasure.

**Autoboxing pitfalls:**
* Implicit unboxing of `null` throws `NullPointerException` (`x.intValue()`).
* `Integer.valueOf()` caches `-128..127` (`-XX:AutoBoxCacheMax`), so `Integer.valueOf(127) == Integer.valueOf(127)` is `true`, while `128 == 128` is `false`. Always use `.equals()`.
* Hot-loop boxing (`Long sum = 0L; sum += i;`) creates massive heap allocation churn.
* Overload trap: `list.remove(1)` removes **index 1**, not value `Integer.valueOf(1)`.

---

### Q2. Explain `public static void main(String[] args)`, overloading/overriding, and static blocks without `main`.
*(Asked in: QU54Ok_Olvg, 2Mdbau-3fr0, JXOwT86h0gg)*

`public` lets the JVM launcher invoke it externally; `static` avoids instantiation/constructor ambiguity; `void` returns nothing (use `System.exit(code)`); `main` is the lookup symbol; `String[] args` passes CLI arguments. You **can overload** `main` (JVM runs only `main(String[])`), but **cannot override** it (`static` methods are *hidden* via compile-time binding).

> **Correction (`JXOwT86h0gg`)**: Printing from a `static {}` block *without* `main()` worked only in **JDK 6 and earlier**. Since **JDK 7**, the launcher checks for `main(String[])` *before* class initialization and aborts with `Main method not found` without executing static blocks.

---

### Q3. Compare JDK, JRE, JVM, ClassLoaders, platform independence, and JIT.
*(Asked in: 6fgXFK0HULk, QU54Ok_Olvg, A2xTcz6135E, iXJfk10B2Ig)*

| Layer | Contains | Role |
| :--- | :--- | :--- |
| **JVM** | ClassLoader, runtime data areas, interpreter/JIT, GC | Executes OS-neutral `.class` bytecode on host CPU/OS |
| **JRE** | JVM + core libraries (use `jlink` in JDK 9+) | Runtime environment |
| **JDK** | JRE + `javac`, `jar`, `jcmd`, `jfr`, `jlink` | Development, compilation, and diagnostics toolchain |

Multiple JDKs coexist freely via `JAVA_HOME`/SDKMAN *(correction to `A2xTcz6135E`)*. **Parent Delegation** (`Bootstrap` → `Platform` → `Application`) loads core `java.*` classes first to prevent spoofing. **HotSpot Tiered JIT** interprets cold code for fast startup, compiles warm paths with **C1**, promotes hot paths to **C2** (inlining, escape analysis, loop unrolling), and can **deoptimize** if speculative assumptions break.

---

### Q4. OOP pillars, Dynamic Method Dispatch, and Liskov Substitution Principle (LSP).
*(Asked in: e1rUJtvQZfY, 6fgXFK0HULk, B4kBzyGxcTg, 3i3WiZ4U0HE)*

The four pillars are **Encapsulation** (protecting invariants behind methods), **Abstraction** (hiding storage/mechanics behind contracts like `List<T>`), **Inheritance** (strict *is-a* reuse), and **Polymorphism** (one contract, multiple runtime behaviors).

* **Dynamic Method Dispatch (`invokevirtual`)**: Compiler checks the method signature on the **reference type**; runtime JVM inspects the Heap object's `vtable` to invoke the overridden method. Thus a method taking superclass `Animal` accepts any subclass `Dog` *(correction to `B4kBzyGxcTg`)*.
* **LSP**: Subtypes must be substitutable for base types without breaking behavioral contracts—no strengthened preconditions, weakened postconditions, or surprise `UnsupportedOperationException`s (classic violation: `Square extends Rectangle`).

---

### Q5. Method overloading vs. overriding, constructor overloading, and static hiding.
*(Asked in: 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, 3i3WiZ4U0HE)*

| Dimension | Overloading (Compile-Time) | Overriding (Runtime) |
| :--- | :--- | :--- |
| **Binding / Scope** | Static; same class (or inherited) | Dynamic (`vtable`); subclass |
| **Signature** | Same name, **different params** | Same name, **identical params** |
| **Return / Visibility** | Cannot differ *only* by return; any visibility | Covariant subtype return; cannot narrow visibility or broaden checked exceptions |
| **`static`/`private`/`final`** | Allowed | Disallowed (`static` re-declaration is *method hiding*) |

Constructors can be overloaded and chained with `this(...)`/`super(...)`, but are never inherited or overridden.

---

### Q6. Abstract classes vs. interfaces, default methods, Diamond Problem, and composition.
*(Asked in: e1rUJtvQZfY, 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, ZhWc4IIDnX0)*

| Feature | Abstract Class | Interface |
| :--- | :--- | :--- |
| **State / Constructors** | Instance fields + constructors | `public static final` constants only; no constructors |
| **Inheritance** | Single (`extends`) | Multiple (`implements`) |
| **Methods** | Any visibility; abstract or concrete | Implicit `public abstract`, plus `default`, `static`, `private` (Java 9+) |
| **Use case** | Related types sharing state/lifecycle | Unrelated types sharing a capability (`Comparable`, `AutoCloseable`) |

Since Java 8 added `default`/`static` methods for **backward-compatible API evolution** (e.g., `Collection.stream()`), interfaces are no longer "100% abstract." Conflicting `default` methods cause a compile error resolved by overriding and calling `InterfaceA.super.method()`. Prefer **composition** (*has-a*) over inheritance to avoid the fragile base class problem.

---

### Q7. Access modifiers, packages, encapsulation (getters/setters vs. public fields), and top-level visibility.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, A2xTcz6135E, iXJfk10B2Ig)*

Visibility order: `private` (class) < package-private/default (package) < `protected` (package + subclasses) < `public` (global). Top-level classes can only be `public` or package-private (`private`/`protected` apply only to nested classes). Packages use lowercase reverse-domain naming (`com.acme.billing`). Methods beat public fields because they validate invariants, return defensive copies, and allow future representation changes—though avoid anemic `@Data` entities; prefer domain methods like `account.debit(amount)`.

---

### Q8. `final` vs. `static` (memory, blocks, `static import`, empty classes).
*(Asked in: 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, iXJfk10B2Ig, ZhWc4IIDnX0, JXOwT86h0gg)*

* **`final`**: Variable assigned once (a `final List<String>` locks the *reference*, not mutability of elements!). Method cannot be overridden. Class cannot be extended (no runtime penalty; `static final` primitives/Strings are constant-folded). Use Java 17 `sealed` classes for closed hierarchies.
* **`static`**: Belongs to the class. Multiple `static {}` blocks run once in declaration order and **cannot throw checked exceptions** directly *(correction to `3i3WiZ4U0HE`)*. Since JDK 8, static field objects live on the **Heap** (attached to the `Class` mirror) while class metadata lives in **Metaspace**; they remain GC roots until the defining **`ClassLoader`** unloads *(correction to `6fgXFK0HULk`)*. `import static` omits class qualifiers (great for JUnit assertions). Empty classes (`class Marker {}`) are valid in all Java versions.

---

### Q9. Pass-by-value, type casting exceptions, pointers, and object creation.
*(Asked in: A2xTcz6135E, 2Mdbau-3fr0, ZhWc4IIDnX0)*

Java is **strictly pass-by-value**: primitives copy bit values; object args copy the **reference bits**. Reassigning a parameter never mutates the caller's variable, though mutating the object's fields through it is visible. Raw pointer arithmetic is omitted for memory safety. Bad reference casts throw `ClassCastException`; bad string parsing (`Long.parseLong("x")`) throws `NumberFormatException`. Objects are created via `new`, `Constructor.newInstance()`, `clone()`, deserialization, or `MethodHandle`/`Unsafe`.

---

### Q10. Designing an immutable class and why `String` is immutable.
*(Asked in: e1rUJtvQZfY, 2Mdbau-3fr0, ZhWc4IIDnX0)*

Five rules: (1) `final` class (or `private` constructor + factories), (2) `private final` fields, (3) no setters, (4) defensive copy mutable inputs in constructor (`List.copyOf()`), (5) return defensive copies from getters. Java `record`s are *shallowly* immutable—still defensively copy mutable components in the compact constructor.

`String` is immutable for **security** (class names, URLs, auth subjects), **thread safety**, **String Constant Pool** sharing, and **cached `hashCode()`**.

---

### Q11. `String` Constant Pool vs. Heap, and `String` vs. `StringBuffer` vs. `StringBuilder`.
*(Asked in: 2Mdbau-3fr0, UImkPITyTZU, ZhWc4IIDnX0)*

Since JDK 7, the **String Constant Pool (SCP)** resides inside the **main Heap** *(correction to `UImkPITyTZU`: NOT on the stack)*. Literals intern at class load; `new String("a")` forces an extra Heap object. Calling `.intern()` on high-cardinality runtime strings (UUIDs, payloads) bloats `-XX:StringTableSize` buckets and retains Heap; prefer G1's `-XX:+UseStringDeduplication` instead. JDK 9+ Compact Strings store `byte[]` + 1-byte coder (`LATIN1`/`UTF16`).

| Class | Mutability | Thread-Safe | `equals()` | Use Case |
| :--- | :---: | :---: | :---: | :--- |
| `String` | Immutable | Yes | Content | Constants, keys, payloads |
| `StringBuilder` | Mutable | No (fastest) | Identity | Single-thread/loop building |
| `StringBuffer` | Mutable | `synchronized` | Identity | Legacy shared buffer |

> **Correction (`2Mdbau-3fr0`)**: `StringBuffer` does **not** make ticket booking thread-safe—it locks only its own character buffer. Shared inventory requires atomic DB updates (`WHERE seats > 0`), `@Version` optimistic locking, or `SELECT ... FOR UPDATE`.

---

### Q12. Checked vs. unchecked exceptions, `try`/`catch`/`finally` semantics, and overhead.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, UImkPITyTZU, JXOwT86h0gg)*

* **Checked** (`Exception` minus `RuntimeException`): compiler-enforced recoverable errors (`IOException`). **Unchecked** (`RuntimeException`): bugs/unrecoverable domain errors (preferred in Spring so `@Transactional` rolls back by default).
* **Rules**: `try` needs `catch`, `finally`, or `try-with-resources`; **only one `finally`** per `try`. **`finally` executes even after `return` in `try`/`catch`** *(correction to `UImkPITyTZU`)* — skipped only on `System.exit()`, `halt()`, JVM crash, or killed daemon thread. Never `return` inside `finally` (silently masks exceptions). Multi-catch (`catch (IOException | SQLException e)`) requires disjoint types and makes `e` implicitly `final`. Order separate `catch` blocks subclass-first.
* **Performance**: Entering `try` is nearly free (exception table). **Throwing** is expensive because `Throwable.fillInStackTrace()` walks the entire stack. Never use exceptions for normal control flow.

---

### Q13. Preventing `NullPointerException` and `Optional` best practices.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, A2xTcz6135E, iXJfk10B2Ig)*

Validate boundaries (`@NotNull`, `Objects.requireNonNull`), return empty collections (`List.of()`), rely on JDK 17+ Helpful NPEs, and return `Optional<T>` from lookups. **Trap**: `orElse(compute())` **always** evaluates eagerly even when present; use `orElseGet(() -> compute())` for non-trivial fallbacks. Never use `Optional` as fields (not `Serializable`), parameters, `Map` keys, or call bare `.get()`.

---

### Q14. Java Generics and Reflection API.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, JXOwT86h0gg)*

* **Generics**: Compile-time type safety, bounded types (`<T extends Number & Comparable<T>>`), and **PECS** (`? extends` producer/read, `? super` consumer/write). **Type erasure** strips type params to bounds + synthetic casts/bridge methods (no `new T()`, no `instanceof List<String>`).
* **Reflection**: Runtime inspection/invocation powering Spring, Jackson, Hibernate, and JUnit. Drawbacks: bypasses compile-time checks, slower invocation/boxing, breaks JDK 17+ strong encapsulation (`--add-opens`), and introduces injection risk if untrusted input picks class/method names.

---

### Q15. Core Design Patterns: Singleton (hardening), Factory, and Builder.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, A2xTcz6135E, 3i3WiZ4U0HE, JXOwT86h0gg)*

Prefer DI-managed Spring singletons over global static singletons (which hide dependencies). When implementing a classic lazy thread-safe Singleton, use **Bill Pugh Holder** (or a single-element `enum` — natively immune to reflection, serialization, and cloning):

```java
public final class AppConfig {
    private AppConfig() {
        if (Holder.INSTANCE != null) throw new IllegalStateException("Use getInstance()"); // reflection
    }
    private static final class Holder { private static final AppConfig INSTANCE = new AppConfig(); }
    public static AppConfig getInstance() { return Holder.INSTANCE; }
    protected Object readResolve() { return getInstance(); } // deserialization
    @Override protected Object clone() throws CloneNotSupportedException {
        throw new CloneNotSupportedException("Singleton cannot be cloned"); // cloning
    }
}
```
For Double-Checked Locking, mark the instance field **`volatile`** to stop instruction reordering. **Factory** decouples callers from concrete `new` calls; **Builder** replaces telescoping constructors and validates invariants in `build()`.

---

## Java 8, Streams & Live Coding Problems

### Q16. Key Java 8, 11, 17, and 21 features.
*(Asked in: e1rUJtvQZfY, A2xTcz6135E, iXJfk10B2Ig, ZhWc4IIDnX0)*

* **Java 8**: Lambdas, Streams, `Optional`, `CompletableFuture`, `java.time` (immutable replacement for `SimpleDateFormat`), default/static interface methods.
* **Java 11**: `var`, `java.net.http.HttpClient`, `String.isBlank()`/`strip()`, `List.of()`/`Map.of()`.
* **Java 17**: `record`s, `sealed` classes, text blocks (`"""`), pattern matching for `instanceof`, Helpful NPEs, strong encapsulation.
* **Java 21**: **Virtual Threads** (Project Loom for high-concurrency I/O), pattern matching for `switch`, record patterns, Sequenced Collections (`getFirst()`/`getLast()`), Generational ZGC.

---

### Q17. Functional interfaces (SAM rule & inheritance) and `Comparable` vs. `Comparator`.
*(Asked in: e1rUJtvQZfY, 3i3WiZ4U0HE, JXOwT86h0gg)*

A `@FunctionalInterface` has **exactly one abstract method** (excluding `Object` public methods). Core quartet: `Predicate<T>`, `Function<T,R>`, `Consumer<T>`, `Supplier<T>`.

> **Correction (`JXOwT86h0gg`)**: A functional interface **can** extend another interface — if the parent has only `default`/`static` methods, is a marker interface, or declares the *same compatible* single abstract method. It fails only when total abstract methods ≥ 2.

`Comparable<T>` (`java.lang`, `compareTo`) defines one natural ordering inside the class (keep consistent with `equals()`). `Comparator<T>` (`java.util`, `compare`) defines external/multiple chainable orderings (`Comparator.comparing(E::dept).thenComparingInt(E::salary)`).

---

### Q18. Stream API: `filter` vs. `map`, laziness, space complexity, and Streams vs. loops.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, 6fgXFK0HULk, A2xTcz6135E, JXOwT86h0gg)*

Intermediate ops (`filter`: subset; `map`: 1-to-1 transform; `flatMap`: 1-to-many flatten) are lazy and execute only when a single-use terminal op runs (`toList`, `collect`, `findFirst`, `reduce`).

* **Space complexity correction (`A2xTcz6135E`)**: Stateless pipelines are `O(1)` space; stateful ops (`sorted()`, `distinct()`, `groupingBy()`, `toList()`) buffer elements in **`O(n)` space**.
* **Streams vs. Loops**: Tight primitive `for` loops often outperform boxed `Stream<Integer>` *even on large arrays* (allocation/boxing overhead, better vectorization). Use Streams for clarity, composition, lazy short-circuiting, and `parallelStream()` on CPU-bound splittable sources — **never** run blocking I/O on `parallelStream()` (starves `ForkJoinPool.commonPool()`).

---

### Q19. Coding: Segregate `1`s left and `0`s right in-place.
*(Asked in: 8VJeBJGO-qI)*

Use **Two Pointers** — `O(n)` time, `O(1)` extra space, single pass (avoid `Arrays.sort()` `O(n log n)`):

```java
public static void moveOnesLeft(int[] arr) {
    int left = 0, right = arr.length - 1;
    while (left < right) {
        while (left < right && arr[left] == 1) left++;
        while (left < right && arr[right] == 0) right--;
        if (left < right) {
            int tmp = arr[left]; arr[left++] = arr[right]; arr[right--] = tmp;
        }
    }
}
```
Edge cases: empty/single-element, all `0`s, all `1`s, unexpected values (`!= 0 && != 1`).

---

### Q20. Coding: Remove duplicates from an integer array.
*(Asked in: 3i3WiZ4U0HE)*

Never use nested `O(n²)` loops or sentinel `0` replacement (breaks when `0` is valid data):

```java
// Preserve order: O(n) time, O(n) space
public static int[] dedupe(int[] arr) {
    return Arrays.stream(arr).distinct().toArray(); // LinkedHashSet-backed semantics
}

// In-place O(1) extra space when sorting/mutation is allowed: O(n log n) time
public static int dedupeSortedInPlace(int[] arr) {
    if (arr.length == 0) return 0;
    Arrays.sort(arr);
    int w = 1;
    for (int r = 1; r < arr.length; r++) {
        if (arr[r] != arr[w - 1]) arr[w++] = arr[r];
    }
    return w;
}
```

---

### Q21. Coding: Optimal primality check (`O(√n)`).
*(Asked in: 3i3WiZ4U0HE)*

Check only up to `√n` using `6k ± 1` steps (`i <= n / i` avoids `int` overflow):

```java
public static boolean isPrime(int n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    for (int i = 5; i <= n / i; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0) return false;
    }
    return true;
}
```

---

### Q22. Sorting internals: QuickSort vs. `Collections.sort()` (TimSort) vs. `Arrays.sort()`.
*(Asked in: 3i3WiZ4U0HE, ZhWc4IIDnX0)*

> **Correction (`3i3WiZ4U0HE`)**: `Collections.sort()` does **not** use QuickSort.

* **`Arrays.sort(primitive[])`**: **Dual-Pivot Quicksort** (`O(n log n)` avg, `O(log n)` space, unstable, fast cache locality; poor pivots risk `O(n²)`).
* **`Arrays.sort(Object[])` / `Collections.sort(List<T>)`**: **TimSort** (MergeSort + InsertionSort; `O(n log n)` worst, **`O(n)`** on nearly sorted data, `O(n)` space, **stable** — preserves equal-key order).

---

## Collections, JVM & Concurrency

### Q23. Collections hierarchy: `List`/`Set`/`Map`, `ArrayList` vs. `LinkedList`, `HashSet` vs. `TreeSet`, ordered vs. sorted.
*(Asked in: B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, ZhWc4IIDnX0, JXOwT86h0gg)*

`List` is indexed with duplicates; `Set` enforces uniqueness; `Map` stores unique keys → values (*doesn't extend `Collection`*). **Ordered** preserves insertion sequence (`ArrayList`, `LinkedHashMap`); **Sorted** orders by `Comparable`/`Comparator` (`TreeSet`, `TreeMap`).

| Metric | `ArrayList` | `LinkedList` |
| :--- | :--- | :--- |
| `get(i)` / tail append | `O(1)` / amortized `O(1)` (1.5× growth) | `O(n)` / `O(1)` |
| Middle insert/delete | `O(n)` (vectorized `System.arraycopy`) | `O(n)` seek + `O(1)` relink |
| Memory & CPU cache | ~4B ref; **excellent locality** | ~24–32B node; **pointer-chasing misses** |

`ArrayList` frequently beats `LinkedList` even on edits; prefer `ArrayDeque` for queues/stacks. `HashSet` (`HashMap`-backed) is `O(1)` avg, unordered, allows one `null`; `TreeSet` (`TreeMap`-backed) is `O(log n)`, sorted, supports range queries, **forbids `null`**.

---

### Q24. `HashMap` internals, `equals()`/`hashCode()` contract, and custom keys.
*(Asked in: e1rUJtvQZfY, B4kBzyGxcTg, ZhWc4IIDnX0, JXOwT86h0gg)*

JDK 8+ `HashMap` uses a power-of-two `Node<K,V>[]` (default `16`, load factor `0.75`, resize at `12`). Bucket index: `(n - 1) & (h ^ (h >>> 16))`. Collisions chain as linked lists and **treeify to a Red-Black Tree** at bucket length `>= 8` *and* capacity `>= 64` (untreeify at `6`). *(Note on `B4kBzyGxcTg`: real `String.hashCode()` uses `31*h + c`, so `"Aa"` and `"BB"` collide — not `"AB"`/`"BA"`.)*

* **Contract**: `a.equals(b)` ⇒ identical `hashCode()`. Equal hash codes do *not* imply equality.
* **Custom keys — Correction (`JXOwT86h0gg`)**: Never force a constant `hashCode()` (degrades `HashMap` to `O(n)`). Make key classes **immutable** (`record`s / `final` fields) and derive `equals()`/`hashCode()` solely from immutable identity fields so entries are never stranded in wrong buckets.

---

### Q25. Synchronized collections vs. `ConcurrentHashMap`.
*(Asked in: 8VJeBJGO-qI, A2xTcz6135E)*

| Feature | `synchronizedMap()` / `Hashtable` | `ConcurrentHashMap` (JDK 8+) |
| :--- | :--- | :--- |
| **Locking** | Single coarse mutex over entire map | Lock-free reads (`volatile`), CAS on empty bins, per-bin `synchronized` on **head node** |
| **Iteration** | Fail-fast; needs external `synchronized` | Weakly consistent; no CME |
| **`null` keys/values** | `synchronizedMap`: allowed; `Hashtable`: forbidden | **Forbidden** (prevents absent-vs-null race ambiguity) |
| **Scaling** | High contention bottleneck | Near-linear; `CounterCell[]` striping for `size()` |

---

### Q26. JVM memory: Stack vs. Heap vs. Metaspace, errors, and OOM triage.
*(Asked in: 6fgXFK0HULk, A2xTcz6135E, 3i3WiZ4U0HE, iXJfk10B2Ig)*

> **Correction (`A2xTcz6135E`)**: **Objects live on the Heap; references and primitive locals live on the Stack.**

* **Stack** (per thread, `-Xss` ~1 MB): frames, primitives, object references → `StackOverflowError`.
* **Heap** (shared, `-Xms`/`-Xmx`): objects, arrays, `String`s, static field objects (JDK 8+) → `OutOfMemoryError: Java heap space`.
* **Metaspace** (native, replaced PermGen): class metadata, bytecode → `OutOfMemoryError: Metaspace`.
* **Off-Heap / Direct**: NIO/Netty buffers, thread stacks → `Direct buffer memory` or container **OOMKilled (exit 137)**.

**Triage**: Configure `-XX:+HeapDumpOnOutOfMemoryError` + `-Xlog:gc*` proactively; inspect dominator trees in Eclipse MAT for retaining GC roots (`static` caches, `ThreadLocal` leaks, unpaginated queries); set `-XX:MaxRAMPercentage=70.0` in containers.

---

### Q27. Garbage Collection fundamentals and collectors.
*(Asked in: 6fgXFK0HULk)*

Based on the **Weak Generational Hypothesis** (Eden/Survivor Young Gen vs. promoted Old Gen). **Serial** (tiny single-core heaps), **Parallel** (batch throughput), **CMS** (*removed in JDK 14*), **G1 GC** (default JDK 9+, region-based predictable pauses via `-XX:MaxGCPauseMillis`), **Generational ZGC** (JDK 21, concurrent colored-pointer relocation with sub-ms tail pauses on multi-GB heaps).

---

### Q28. Thread lifecycle, `wait()` vs. `sleep()`, and reducing lock contention.
*(Asked in: e1rUJtvQZfY, 6fgXFK0HULk, B4kBzyGxcTg, 3i3WiZ4U0HE, iXJfk10B2Ig)*

States: `NEW` → `RUNNABLE` → `BLOCKED` / `WAITING` / `TIMED_WAITING` → `TERMINATED`. Always submit `Runnable`/`Callable` tasks to a bounded **`ExecutorService`** *(correction to `iXJfk10B2Ig`: multithreading is NOT "serialization")*. `wait()` releases the monitor (call inside a `while` loop checking condition); `sleep()` retains locks. Reduce contention by shrinking critical sections (no I/O inside `synchronized`), lock striping (`LongAdder`, `ConcurrentHashMap`), `ReadWriteLock`/`StampedLock`, or eliminating shared mutable state.

---

### Q29. The `volatile` keyword: visibility, ordering, and non-atomicity.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY)*

Via JMM memory barriers (`StoreStore`/`StoreLoad`/`LoadLoad`/`LoadStore`), `volatile` guarantees **cross-core visibility** and **`happens-before` ordering** (preventing reordering, e.g., DCL singletons). It does **NOT** guarantee **atomicity** — `count++` is read-modify-write and still drops updates; use `AtomicInteger` (CAS) or `LongAdder`.

---

## Spring Core, Spring Boot & Security

### Q30. Spring vs. Spring Boot, `@SpringBootApplication`, and Auto-Configuration internals.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, 2Mdbau-3fr0, ZhWc4IIDnX0, JXOwT86h0gg)*

Spring Boot adds opinionated defaults, starter BOMs, embedded servers, and Actuator on top of Spring. `@SpringBootApplication` combines `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan` (scans its own package and sub-packages—classic bug when placed under `com.app.main` instead of root `com.app`).

> **Correction (`QU54Ok_Olvg`, `A2xTcz6135E`)**: Auto-configuration does **not** scan `pom.xml` or download JARs at runtime. Maven resolves dependencies at **build time**. At **startup**, `AutoConfigurationImportSelector` loads candidates from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (Boot 2.7+/3.x) and applies `@ConditionalOnClass`, `@ConditionalOnMissingBean`, and `@ConditionalOnProperty`.

Exclude via `@SpringBootApplication(exclude = ...)` or `spring.autoconfigure.exclude`; debug with `--debug` or `/actuator/conditions`.

---

### Q31. IoC/DI, Bean lifecycle, scopes, Constructor vs. Setter injection, `@Qualifier` vs. `@Primary`.
*(Asked in: B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, UImkPITyTZU, ZhWc4IIDnX0, JXOwT86h0gg)*

* **Lifecycle**: Instantiate → Populate deps → `*Aware` → `BPP.beforeInit` → `@PostConstruct`/`afterPropertiesSet` → `BPP.afterInit` (**AOP/`@Transactional`/`@Async` proxies wrap here!**) → Ready → `@PreDestroy` (not called for `prototype` beans!).
* **Scopes**: `singleton` (default — **one per `ApplicationContext`**, NOT thread-safe! Keep services stateless), `prototype`, web `request`/`session`/`application`.
* **Constructor Injection**: Preferred over setter/field injection — enables `final` immutable fields, guarantees non-null deps, simplifies unit testing, and fails fast on circular dependencies.
* **Disambiguation**: `@Primary` sets global default; `@Qualifier("name")` picks explicitly and **wins over `@Primary`**.

---

### Q32. Stereotypes (`@Component`, `@Service`, `@Repository`, `@Configuration`, `@Bean`) — can you swap them?
*(Asked in: 6fgXFK0HULk, QU54Ok_Olvg, 3i3WiZ4U0HE, JXOwT86h0gg)*

All register beans, but they are **not identical**: **`@Repository`** enables automatic **persistence exception translation** (SQL/Hibernate → unchecked `DataAccessException`) via `PersistenceExceptionTranslationPostProcessor`; **`@Service`** marks business/transaction boundaries for AOP pointcuts; **`@Component`** is for generic helpers; **`@Configuration` + `@Bean`** wires third-party objects (`proxyBeanMethods = true` default ensures inter-method calls return the same singleton).

---

### Q33. Starters, `spring-boot-starter-parent`, Maven conflicts, and building a Custom Starter.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, 2Mdbau-3fr0, UImkPITyTZU, ZhWc4IIDnX0, JXOwT86h0gg)*

Starters are curated POM descriptors (zero code inside). `spring-boot-starter-parent` imports `spring-boot-dependencies` BOM so child dependencies omit `<version>` (or import with `<scope>import</scope>` under a corporate parent). Diagnose conflicts with `mvn dependency:tree -Dverbose` — Maven uses **nearest-definition** (not highest version!), causing `NoSuchMethodError`; fix with `<exclusions>` or `<dependencyManagement>`.

**Custom Starter** (`acme-spring-boot-starter`): (1) `@ConfigurationProperties` class, (2) `@AutoConfiguration` gated by `@ConditionalOnClass`/`Property`/`MissingBean`, (3) list it in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`, (4) publish to internal Nexus/Artifactory.

---

### Q34. Embedded servers vs. WAR, port/server switching, disabling web, and DevTools risks.
*(Asked in: e1rUJtvQZfY, 6fgXFK0HULk, QU54Ok_Olvg, A2xTcz6135E, 3i3WiZ4U0HE, 2Mdbau-3fr0, UImkPITyTZU, JXOwT86h0gg)*

Executable fat JARs bundle Tomcat (default port `8080`), simplifying containers and horizontal scaling compared to shared external WAR servers. Override port via `server.port=9090` (`0` for random test port). Swap to Jetty/Undertow by excluding `spring-boot-starter-tomcat` and adding the target starter. Disable web server for batch/Kafka workers with `spring.main.web-application-type=none`. Mark **DevTools** `<optional>true</optional>` — Boot disables fast-restart in packaged JARs, and dev settings/bloat never belong in prod.

---

### Q35. `application.properties` vs. `application.yml`, `@Profile`, dynamic switching, and `Environment`.
*(Asked in: 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, 3i3WiZ4U0HE, 2Mdbau-3fr0, ZhWc4IIDnX0)*

YAML gives hierarchical readability and multi-doc profiles (`---`), though bad indentation breaks keys silently and `@PropertySource` supports `.properties` only. Never commit secrets — inject via env vars, Vault, or K8s Secrets. Activate profiles via `SPRING_PROFILES_ACTIVE=prod` (env var) or `--spring.profiles.active=prod` (CLI); read via `@ConfigurationProperties` records over scattered `@Value("${app.key}")` or `Environment.getActiveProfiles()`. Switching **profiles** normally requires restart (they control bean registration); dynamic runtime *config* reloads use **Spring Cloud Config + `@RefreshScope`** or feature flags.

---

### Q36. REST API design: annotations, idempotency, status codes, versioning, and validation.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, 2Mdbau-3fr0, UImkPITyTZU, JXOwT86h0gg)*

* **Annotations**: `@RestController` = `@Controller + @ResponseBody` (JSON by default; XML if `jackson-dataformat-xml` is present). `@RequestBody` parses incoming JSON; `@RequestMapping` sets base path; `@GetMapping`/`@PostMapping` are method shortcuts. **`@PathVariable`** targets a resource (`/orders/{id}`); **`@RequestParam`** filters/paginates (`/orders?status=PAID`).
* **Idempotency**: `GET`/`HEAD`/`OPTIONS` (safe + idempotent); `PUT`/`DELETE` (idempotent); `POST` (**not idempotent** — require an `Idempotency-Key` header persisted uniquely in DB/Redis!).
* **Status codes**: `200`, `201` (+ `Location`), `204` (DELETE), `400` (validation), `401` (unauthenticated), `403` (forbidden), `404`, `409` (conflict), `429` (rate limit), `500`, `503`. *(Correction to `3i3WiZ4U0HE`: 4xx = client errors, 5xx = server errors.)*
* **Versioning & Validation**: URI (`/api/v1/...`), header, or media type. Use `jakarta.validation` (`@NotBlank`, `@Positive`) with `@Valid` on `@RequestBody` or `@Validated` on controllers; custom rules implement `ConstraintValidator<Ann, Type>`.

---

### Q37. Global Exception Handling (`@RestControllerAdvice`) and DTO vs. Entity separation.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, QU54Ok_Olvg, A2xTcz6135E, 3i3WiZ4U0HE, 2Mdbau-3fr0, ZhWc4IIDnX0)*

Centralize errors in `@RestControllerAdvice` + `@ExceptionHandler` returning **RFC 9457 `ProblemDetail`** (or a typed error `record` with `errorCode`, `message`, `traceId`) — never leak stack traces or SQL details:

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setProperty("errorCode", "RESOURCE_NOT_FOUND");
        return pd;
    }
}
```
Never expose JPA `@Entity` classes directly in APIs — use DTOs to prevent **mass-assignment vulnerabilities**, `LazyInitializationException`, infinite JSON recursion, and schema coupling.

---

### Q38. Spring Security 6: `SecurityFilterChain`, AuthN/AuthZ, JWT, OAuth2, and AOP.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, UImkPITyTZU)*

**AuthN** verifies identity (`401`); **AuthZ** verifies permissions (`403`). Spring Security 6 removes `WebSecurityConfigurerAdapter` — declare a **`SecurityFilterChain` `@Bean`** with Lambda DSL, `SessionCreationPolicy.STATELESS`, and `oauth2ResourceServer(o -> o.jwt(...))`. Use multiple `@Order`-ed `SecurityFilterChain` beans (`securityMatcher`) for mixed providers (e.g., JWT APIs + OIDC admin UI), and `@EnableMethodSecurity` + `@PreAuthorize("hasRole('ADMIN')")` for fine-grained AOP checks.

**JWT** (`Header.Payload.Signature`) is **signed, NOT encrypted** — never store passwords or PII inside. Use asymmetric **`RS256`/`ES256` + JWKS** (not shared `HS256` secrets), keep access tokens short-lived (5–15m), and pair with rotating opaque refresh tokens or a Redis `jti` deny-list. *(Correction to `B4kBzyGxcTg`: `@Async` runs background tasks; it is NOT API security.)*

---

### Q39. Async (`@Async`, `WebClient` vs. `RestTemplate`, `@Scheduled`, WebFlux) and Spring Session.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, B4kBzyGxcTg)*

* **`@Async` traps**: (1) `this.method()` **self-invocation bypasses proxy**; (2) default `SimpleAsyncTaskExecutor` has **no pooling** — define a bounded `ThreadPoolTaskExecutor`; (3) return `CompletableFuture<T>` for results/errors (or set `AsyncUncaughtExceptionHandler`). For durable claim/order workflows, prefer Kafka + Outbox over in-memory `@Async`.
* **HTTP clients**: `RestTemplate` (maintenance mode) → **`WebClient`** (non-blocking Netty/WebFlux) or **`RestClient`** (Boot 3.2+ fluent blocking client, ideal with Java 21 **Virtual Threads**). Never block inside WebFlux event loops; use R2DBC for reactive DB access.
* **`@Scheduled`**: Guard multi-pod K8s cron jobs with **ShedLock** so every pod doesn't double-fire. **Spring Session** externalizes `HttpSession` to Redis for stateless horizontal scaling.

---

### Q40. Testing Spring Boot, SonarQube coverage, Maven lifecycle, and Git workflow.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, ZhWc4IIDnX0)*

* **Test slices**: `@ExtendWith(MockitoExtension.class)` (fastest pure unit; **`@Mock`** stubs deps, **`@InjectMocks`** injects into SUT); `@WebMvcTest` (web slice; **`@MockitoBean`** in Boot 3.4+ replaces deprecated `@MockBean`); `@DataJpaTest` (prefer **Testcontainers** real DB over H2!); `@SpringBootTest` (full context; use sparingly).
* **Static methods**: Call pure statics directly; `Mockito.mockStatic` exists (in `try-with-resources`), though frequent use signals a DI smell.
* **SonarQube**: 70–85% coverage is healthy only with meaningful assertions; never routinely pass `-DskipTests=true` in CI *(correction to `e1rUJtvQZfY`)*.
* **Maven/Git**: `mvn clean` wipes `target/`; `mvn install` builds/tests/installs to `~/.m2`. `git commit` is local; `git push` updates remote. Undo pushed bugs on `main` with **`git revert <sha>`** (never force-push rewritten shared history).

---

## Spring Data JPA, Hibernate & SQL / Database

### Q41. Spring Data JPA, `@Query` (JPQL vs. native), N+1 problem, and Entity Graphs.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, QU54Ok_Olvg, B4kBzyGxcTg, A2xTcz6135E, 3i3WiZ4U0HE, JXOwT86h0gg)*

`JpaRepository<Entity, ID>` generates a `SimpleJpaRepository` proxy with CRUD, `Pageable` (**never call `findAll()` on large prod tables!**), and derived queries. Use **JPQL** for portable queries and **`nativeQuery = true`** for CTEs/window functions/JSONB (add `@Modifying(clearAutomatically = true)` on bulk updates).

* **N+1 Select Problem**: Fetching `N` parents then lazy-loading children fires `N+1` queries. Fix with **`JOIN FETCH`**, **`@EntityGraph(attributePaths = {"items"})`**, `@BatchSize`, or **DTO projections** — avoid global `FetchType.EAGER`.
* **Slow-query tuning**: Run `EXPLAIN ANALYZE`, add composite indexes, avoid wrapping indexed columns in functions (`LOWER(col)`), drop `SELECT *`, and enable `hibernate.jdbc.batch_size=50`.

---

### Q42. `@Transactional` propagation, isolation, and classic pitfalls.
*(Asked in: 8VJeBJGO-qI, B4kBzyGxcTg, JXOwT86h0gg)*

Spring wraps beans in `TransactionInterceptor` managing HikariCP JDBC transactions. `SimpleJpaRepository` auto-applies `@Transactional`, but always annotate the **service layer** to keep multi-repo writes atomic. Key propagations: `REQUIRED` (default), `REQUIRES_NEW` (independent tx — watch HikariCP pool deadlocks holding 2 connections!), `NESTED` (savepoint).

**Four traps**: (1) `this.method()` **self-invocation bypasses proxy**, (2) **checked exceptions don't roll back** unless `rollbackFor = Exception.class`, (3) swallowing exceptions causes partial commits, (4) **external HTTP calls inside `@Transactional`** exhaust HikariCP pools under latency spikes.

---

### Q43. Spring Boot caching (`@EnableCaching`, `@Cacheable`, `@CachePut`, `@CacheEvict`, Redis).
*(Asked in: 8VJeBJGO-qI, A2xTcz6135E, UImkPITyTZU)*

`@Cacheable` reads-through/stores on miss; `@CachePut` always executes and updates; `@CacheEvict` invalidates on write/delete. **Production rules**: always configure **TTL** (`entryTtl`) + jitter to prevent **cache stampedes** (`sync = true` locally or single-flight), guard **cache penetration** (missing-ID floods) with short negative caches or Bloom filters, avoid self-invocation proxy bypass, and never cache user-specific PII under shared keys.

---

### Q44. Zero-downtime DB migrations: Flyway / Liquibase and Expand-Contract.
*(Asked in: QU54Ok_Olvg, UImkPITyTZU)*

> **Correction (`UImkPITyTZU`)**: Changing DB schema properties and restarting is **not** zero-downtime — in-flight requests fail and old pods break against changed columns.

Never use `ddl-auto=update` in prod. Run versioned **Flyway** (`V1__init.sql`) or **Liquibase** migrations in CI/CD using **Expand-Contract**: (1) **Expand** (add nullable new column), (2) **Dual-write** in v2, (3) **Backfill** in throttled batches, (4) **Switch reads** in v3, (5) **Contract** (drop old column after v2 exits).

---

### Q45. MySQL/SQL: B+Tree indexes, stored procedures, 2nd/Nth highest salary, and deleting duplicates.
*(Asked in: iXJfk10B2Ig, 6fgXFK0HULk, A2xTcz6135E, UImkPITyTZU)*

InnoDB **B+Tree** clustered index (PK) holds row data; secondary indexes hold key + PK (follow the **leftmost-prefix rule** on `(a, b, c)`; indexes speed reads but slow writes). Avoid **stored procedures** for microservice domain logic (poor VCS, testing, scaling, and portability). Reminder: `UPDATE students SET marks = 95 WHERE id = 42;` (never omit `WHERE`).

```sql
-- 2nd highest DISTINCT salary (iXJfk10B2Ig candidate omitted the WHERE clause!)
SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);

-- Nth highest DISTINCT salary handling ties (MySQL 8+ / PostgreSQL)
WITH ranked AS (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees
)
SELECT DISTINCT salary FROM ranked WHERE rnk = 3;

-- Delete duplicates keeping lowest id (MySQL), then add UNIQUE INDEX(email)
DELETE e1 FROM employees e1 INNER JOIN employees e2
  ON e1.email = e2.email AND e1.id > e2.id;
```

---

### Q46. Schema modeling: Zomato-style delivery rider & SQL vs. NoSQL.
*(Asked in: 8VJeBJGO-qI, QU54Ok_Olvg, 3i3WiZ4U0HE)*

Separate relational identity/accounting from high-frequency GPS telemetry:
* **`riders` (SQL)**: `rider_id` PK, `full_name`, `phone` UNIQUE, `password_hash` (Argon2/BCrypt), `status`, `avg_rating`.
* **`rider_vehicles` (SQL)**: `vehicle_id` PK, `rider_id` FK, `vehicle_type`, `plate_number` UNIQUE.
* **`rider_kyc_documents` (SQL)**: `doc_id` PK, `rider_id` FK, `doc_type`, `encrypted_doc_ref` (object storage key), `verification_status` — never raw PII blobs!
* **`rider_tips_ledger` (SQL append-only)**: `ledger_id` PK, `rider_id` FK, `order_id` FK, `amount_cents` (`BIGINT`, never `FLOAT`/`DOUBLE`).
* **Live location (`Redis GEO`)**: Riders ping every 3–5s — store latest `(lat, lng)` with TTL in Redis for sub-ms `GEOSEARCH`, not MySQL!

---

## Microservices, Kafka & Production Scenarios

### Q47. Monolith vs. Microservices & the shared-database anti-pattern.
*(Asked in: 8VJeBJGO-qI, 6fgXFK0HULk, B4kBzyGxcTg, A2xTcz6135E, 2Mdbau-3fr0, UImkPITyTZU)*

Start with a **modular monolith** for small teams and unclear boundaries (in-process calls, single ACID DB, simple debugging). Adopt **microservices** when autonomous teams need independent deploys, blast-radius isolation, and asymmetric scaling — accepting eventual consistency (Saga/Outbox), network latency, and OpenTelemetry tracing complexity.

> **Anti-pattern (`6fgXFK0HULk`, `2Mdbau-3fr0`)**: Multiple microservices sharing one MySQL DB create a **distributed monolith** (coupled migrations, noisy-neighbor contention). Enforce **database-per-service** (or isolated schemas + API/event boundaries).

---

### Q48. API Gateway, Service Discovery, Resilience4j Circuit Breaker, and real-time updates.
*(Asked in: 8VJeBJGO-qI, e1rUJtvQZfY, B4kBzyGxcTg, 2Mdbau-3fr0)*

**API Gateway** (Spring Cloud Gateway/Envoy) terminates TLS, validates JWTs, rate-limits, and injects `X-Request-Id`. Prefer **Kubernetes DNS** over legacy Eureka in cloud-native clusters. Use **Resilience4j** (not maintenance-mode **Hystrix**!) with `CLOSED → OPEN → HALF_OPEN` circuit breakers, timeouts, bulkheads, and jittered retries (idempotent calls only).

For async insurance claim workflows (`8VJeBJGO-qI`), publish events via **Kafka + Transactional Outbox** (*Cloud Foundry is a PaaS, not a Kafka alternative*). Push live claim updates to users via **Server-Sent Events (SSE)** (one-way HTTP stream), WebSockets (bidirectional), or webhooks/push.

---

### Q49. Actuator security, SLF4J structured logging, observability, and deployments.
*(Asked in: e1rUJtvQZfY, QU54Ok_Olvg, B4kBzyGxcTg, 3i3WiZ4U0HE, 2Mdbau-3fr0)*

Expose only `health,info,prometheus` on an internal port (`management.server.port=8081`), wire K8s readiness/liveness probes, and protect diagnostic endpoints (`/env`, `/heapdump`) with Spring Security — **never** expose `/actuator/*` publicly. Use **SLF4J** parameterized JSON logs with MDC `traceId`/`spanId` and zero PII. Monitor the three pillars: **Metrics** (Prometheus/Grafana/Datadog RED), **Logs** (ELK/Loki), and **Traces** (OpenTelemetry). Deploy via **Rolling** (with `server.shutdown=graceful`), **Blue-Green**, or metric-gated **Canary** rollouts.

---

### Q50. Production triage: Diagnosing high latency in prod vs. dev.
*(Asked in: 8VJeBJGO-qI, QU54Ok_Olvg, A2xTcz6135E, UImkPITyTZU)*

1. **Telemetry first**: Compare p50/p95/p99, error rates, and deploy timestamps in APM traces to isolate the slow hop (app vs. DB vs. HTTP vs. network).
2. **DB & pool**: Check slow-query logs (`EXPLAIN ANALYZE`, N+1, locks) and **`hikaricp.connections.pending`** (pool exhaustion mimics idle-CPU slowness!).
3. **JVM & threads**: Inspect GC logs (`-Xlog:gc*`) and thread dumps (`jcmd <pid> Thread.print`) for `BLOCKED` contention, deadlocks, or Tomcat worker exhaustion.
4. **Dependencies**: Verify HTTP client timeouts and retry storms; mitigate first (rollback/circuit-break/scale), then capture **JFR**/heap dump for root cause.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 3 Years Experience Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy
1. **Lead with the physical invariant**: Anchor answers in real runtime mechanics (`TransactionInterceptor` AOP proxy + HikariCP, power-of-two array + treeification at 8/64, `AutoConfiguration.imports`).
2. **Use Little's Law capacity math (`L = λ × W`)**: At `200 req/s` (`λ`) and `250 ms` DB latency (`W`), you need `50` concurrent workers (`L`). Holding a DB connection during a `2s` external HTTP call exhausts a 10-connection HikariCP pool at just `5 req/s`.
3. **Call out failure boundaries proactively**: Self-invocation proxy bypass, `volatile` non-atomicity, container OOMKill (exit 137) vs. Heap OOM, and N+1 lazy fetches.
4. **End with Day-2 observability**: Cite `EXPLAIN ANALYZE`, `hikaricp.connections.pending`, `-Xlog:gc*`, Testcontainers, OpenTelemetry `traceId`, and RFC 9457 `ProblemDetail`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Does a `static` block print without a `main()` method?"
* **Junior/Mid Answer:** "Yes, static blocks run on class load before `main()`."
* **Principal Rebuttal:** "Only in **JDK 6 and earlier**. Since **JDK 7**, the launcher checks for `public static void main(String[] args)` *before* initializing the class and fails with `Main method not found` without executing static blocks."

#### Trap 2: "Calling `this.helper()` starts a new `@Transactional` / `@Async`, and `return` inside `try` skips `finally`."
* **Junior/Mid Answer:** "Both annotations always trigger, and `return` exits the method immediately."
* **Principal Rebuttal:** "Spring AOP wraps beans in **dynamic proxies** — `this.helper()` bypasses the proxy silently. And `finally` **always** runs on `return` (skipped only by `System.exit`, `halt`, or JVM crash). Use `try-with-resources` for safe resource cleanup."

#### Trap 3: "Sharing one MySQL DB across 5 microservices keeps transactions smooth, and `Collections.sort()` uses QuickSort."
* **Junior/Mid Answer:** "Yes, one shared DB avoids distributed issues and QuickSort is Java's default."
* **Principal Rebuttal:** "One shared DB builds a **distributed monolith** with coupled migrations and noisy-neighbor outages — isolate DBs per service and coordinate via Saga/Outbox. And `Collections.sort()` uses **TimSort** (stable, `O(n log n)` worst, `O(n)` nearly sorted); only `Arrays.sort(primitive[])` uses Dual-Pivot Quicksort."

#### Trap 4: "Force a constant `hashCode()` for mutable `HashMap` keys, and mark counters `volatile`."
* **Junior/Mid Answer:** "That keeps keys findable and counters thread-safe."
* **Principal Rebuttal:** "Constant `hashCode()` turns `HashMap` into an `O(n)` list — make keys **immutable** (`record`s). And `volatile` ensures visibility/ordering, **not atomicity** — `count++` still loses updates; use `AtomicInteger` or `LongAdder`."

#### Trap 5: "Ship `ddl-auto=update`, restart to migrate schemas with zero downtime, and expose `/actuator/*`."
* **Junior/Mid Answer:** "That keeps deployments fast and debugging convenient."
* **Principal Rebuttal:** "That causes outages and data leaks. Use **Flyway/Liquibase** with **Expand-Contract** for zero-downtime changes, and expose only `health,info,prometheus` on an internal port behind Spring Security."

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Auto-Configuration** | "Spring reads `pom.xml` at runtime." | "Maven resolves at build; `AutoConfiguration.imports` filters via `@Conditional*` at startup." |
| **`ArrayList` vs `LinkedList`** | "`LinkedList` is faster for inserts/deletes." | "`ArrayList` often wins due to cache locality, low overhead (4B vs 28B), and `System.arraycopy`." |
| **`String` Pool & Statics** | "SCP is in Stack; statics live forever in Metaspace." | "SCP & static objects live on **Heap**; metadata in **Metaspace**; freed on **`ClassLoader`** unload." |
| **Streams vs Loops** | "Loops small, Streams big; `O(1)` space." | "Stateless pipelines are `O(1)`, stateful (`sorted`/`groupingBy`) are `O(n)`; never block on `parallelStream()`." |
| **JWT & Errors** | "Store user info in JWT; `try/catch` in controllers." | "JWT is signed not encrypted — `RS256`/JWKS + short TTL; `@RestControllerAdvice` + `ProblemDetail`." |
| **JPA & SQL** | "`findAll()`, `@Transactional` everywhere, `MAX` subquery." | "`Pageable`, `@EntityGraph`/`JOIN FETCH`, keep HTTP outside `@Transactional`, `DENSE_RANK()` + `EXPLAIN ANALYZE`." |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
