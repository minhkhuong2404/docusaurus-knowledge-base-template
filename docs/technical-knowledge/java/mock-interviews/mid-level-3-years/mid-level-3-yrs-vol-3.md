---
id: mid-level-3-yrs-vol-3
title: "Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 3)"
description: "Deduplicated principal-level Q&A bank synthesized from 12 real GenZ Career mock interviews (3 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 3)

Deduplicated Q&A bank synthesized from **12 real GenZ Career mock interviews** (2.5–3.9 YOE), yielding **96 unique questions** upgraded to Principal Engineer depth with Java 17/21 code, JVM/Spring/Hibernate internals, and explicit corrections of common mock-interview misconceptions (`Optional` entity fields, `JIT` vs. `javac`, `HikariCP` vs. `@Async`, signed vs. encrypted JWTs, `LAZY` vs. JSON recursion, multi-column `@UniqueConstraint`, and `JpaRepository` hierarchy).

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Can You Answer These EPAM Java Spring Boot Questions? \| 3 Yrs Mock Interview | 3 Yrs | 36m | 500 debug, duplicate `@Scheduled`, dirty checking, shared DTO, immutability, GC/STW, `ConcurrentHashMap`, Jackson, JPA flush/cascade |
| 2 | Java Spring Boot 3.2 Yrs Interview Experience | 3.2 Yrs | 32m | SOLID, lambdas, parallel `reduce()`, `Optional.get()`, method refs, `saveAndFlush()`, monolith vs. microservices, validation |
| 3 | Java Spring Boot 3.9 Yrs Interview Experience | 3.9 Yrs | 31m | Java 8 vs. 11, `HashMap` collision, CME, JMM visibility, `System.exit()`/`finally`, startup tuning, circuit breaker, Stream coding |
| 4 | Java Spring Boot 2.6 Yrs Interview Experience | 2.6 Yrs | 34m | JWT/OAuth 2.0, Java 17, `TreeSet`/`TreeMap`, fail-fast/safe, `properties` vs. `yml`, profiles, Security RBAC, `PUT`/`PATCH` |
| 5 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 32m | OOP, constructors, classloaders & linking, JDK/JRE/JVM/JIT, heap vs. stack, IoC/`BeanFactory`, scopes, Logback |
| 6 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 34m | Lambda `this`, `Optional` getters, `enum` strategy, JUnit 4/5, `@RequestParam`+`@PathVariable`, Actuator, ELK, Stream sum |
| 7 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 35m | Threads, `Runnable`/`Callable`, `AtomicInteger`, deadlocks, `wait`/`notify`, Singleton attacks, Builder/Factory, Resilience4j, Gateway |
| 8 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 34m | Generics, DCL, `ThreadLocal`, `@Async` trap, request-in-singleton, `@EnableMethodSecurity`, JPA hierarchy, N+1, 2PC/Saga, Docker |
| 9 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 36m | Java 21 virtual threads, `CHM` evolution, `CompletableFuture`, phantom refs, bean lifecycle, `AuditorAware`, OSIV, K8s, rate limit |
| 10 | Java Spring Boot 3.4 Yrs Interview Experience | 3.4 Yrs | 34m | Scheduled duplicates, `@Async` trap, JSON recursion, N+1, `@UniqueConstraint`, JWT internals, circuit breaker, CI/CD |
| 11 | Java Spring Boot 3.8 Yrs Interview Experience | 3.8 Yrs | 35m | `Comparator` chaining, treeification, `TreeSet` zero comparator, `LinkedHashMap` LRU, `COWArrayList` 1M, `Optional.flatMap()` |
| 12 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 34m | JWT structure, `notify()` lost signal, producer-consumer, thread priority, object slicing, async logging, Filters, CQRS |

---

## Core Java & OOP

### Q1. `public static void main(String[] args)` — removing `static`, overloading, overriding?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q)*

`public` exposes the entry point to the JVM launcher; `static` allows invocation without instantiation; `void` returns nothing (use `System.exit(int)` for exit codes); `String[] args` passes CLI args. Removing `static` compiles but fails at runtime (`Main method is not static`). Overloading is allowed (JVM only calls `main(String[])`). Overriding is impossible because `static` methods use class-level **method hiding**, not vtable dispatch.

### Q2. Abstraction vs. Encapsulation & polymorphic `Shape` design?
*(Asked in: iGeVh2XBGu8)*

**Abstraction** hides implementation complexity behind a minimal contract (*what*). **Encapsulation** protects state invariants via `private` fields and validating methods (*how*). Use polymorphism instead of `instanceof` chains:

```java
public sealed interface Shape permits Circle, Square { double area(); }
public record Circle(double radius) implements Shape {
    public Circle { if (radius < 0) throw new IllegalArgumentException(); }
    @Override public double area() { return Math.PI * radius * radius; }
}
public record Square(double side) implements Shape {
    public Square { if (side < 0) throw new IllegalArgumentException(); }
    @Override public double area() { return side * side; }
}
```

### Q3. `IS-A` vs. `HAS-A` & does Java support object slicing?
*(Asked in: 0gt3nDxXEFs)*

`IS-A` is inheritance (tight fragile-base coupling); `HAS-A` is composition (preferred for reuse and lifecycle flexibility—GC manages Java objects independently). Java **does not** support object slicing: objects live on the heap and variables hold references. Assigning `Parent p = new Child()` only narrows the compile-time reference; the full `Child` object stays intact and virtual dispatch invokes `Child` overrides.

### Q4. Constructor execution order, `super()`/`this()`, overriding & modifiers (`final`/`static`/`abstract`)?
*(Asked in: lq8GCp9hU-o, iGeVh2XBGu8, 0gt3nDxXEFs)*

Parent constructor always runs first (up to `Object()`) so superclass invariants exist before child code runs. If the parent declares only parameterized constructors, the compiler omits the default no-arg constructor and children **must** call `super(args)`. `super()` and `this()` cannot both be called in the same constructor (both must be first). Constructors are never inherited, so they cannot be overridden or marked `final` (un-overridable), `static` (instance init), or `abstract` (cannot be implemented by subclasses).

### Q5. Method overloading vs. overriding (return-type-only change & dispatch)?
*(Asked in: iGeVh2XBGu8, h08IR1Y8htM, -fXQqLXHkVo)*

**Overloading** is compile-time static binding: parameter lists must differ; changing *only* the return type fails compilation. **Overriding** is runtime dynamic dispatch via the class vtable: exact parameter match, identical or **covariant** return subtype, and no broader checked exceptions. With `Parent p = new Child()`, `javac` resolves visibility/overloads from `Parent`, while the JVM dispatches overrides on `Child`.

### Q6. Can you override `static` or `private` methods?
*(Asked in: lq8GCp9hU-o, ZjphrpHtl6Q, iGeVh2XBGu8)*

No. Redefining a `static` method in a subclass is **method hiding** (resolved by compile-time reference/class type). `private` methods are invisible outside their declaring class (`invokespecial`, no vtable entry), so a same-named subclass method is completely unrelated (`@Override` fails compilation).

### Q7. Abstract class vs. interface (Java 7/8/9+), instantiating abstract classes, & using a class without objects?
*(Asked in: iGeVh2XBGu8, h08IR1Y8htM, -fXQqLXHkVo, 0gt3nDxXEFs)*

Java 8 added `default` and `static` methods to interfaces; Java 9 added `private` helpers. Still prefer **abstract classes** when subtypes need mutable instance fields, constructors, or `protected`/package-private methods. Writing `new AbstractClass() {}` creates an **anonymous concrete subclass** (not a direct instantiation). Classes can be used without objects via `static` members/utilities (`Math.max`).

### Q8. `default` vs. `static` interface methods & diamond conflict resolution?
*(Asked in: e8hEoXPQp0s, W3OHwEZmKf0, NClElC3Fmos)*

`default` methods are inherited instance methods called on an **object** (and overridable). `static` methods belong solely to the interface (`Interface.helper()`) and are **not** inherited. If a class implements `A` and `B` with conflicting `default void run()`, it must override `run()` and optionally delegate via `A.super.run()` / `B.super.run()`. Rule: class wins over interface; most-specific sub-interface wins.

### Q9. Why is `String` immutable, why is `==` risky, & what breaks if mutable?
*(Asked in: VMPmLKOLNv4, lq8GCp9hU-o)*

Immutability guarantees **String Constant Pool (SCP)** aliasing safety (heap SCP since Java 7), cached `hashCode()` for `HashMap`, security against TOCTOU mutation on file paths/URLs/class names, and lock-free thread safety. `==` compares **references** (succeeds accidentally for interned literals, fails for `new String("a")` or runtime strings)—always use `.equals()`. *Caveat*: avoid `String` for passwords (lingers in heap until GC); use zeroable `char[]`/`byte[]`.

### Q10. Immutable class with mutable fields (`List<String>`, `Date`) & deep copying?
*(Asked in: VMPmLKOLNv4, W3OHwEZmKf0)*

Make the class `final`, all fields `private final`, omit setters, and **defensively copy mutable fields on both input and output** (same rule for Java `record` compact constructors):

```java
public final class OrderSnapshot {
    private final String id;
    private final Date createdAt;
    private final List<String> items;
    public OrderSnapshot(String id, Date createdAt, List<String> items) {
        this.id = Objects.requireNonNull(id);
        this.createdAt = new Date(createdAt.getTime());
        this.items = List.copyOf(items);
    }
    public Date getCreatedAt() { return new Date(createdAt.getTime()); }
    public List<String> getItems() { return items; }
}
```

For deep copying, prefer **copy constructors**, factory methods, or MapStruct/Jackson over fragile `Cloneable`/`Object.clone()` or slow, unsafe native serialization.

### Q11. `enum` vs. constants — can enums implement interfaces (payment strategy)?
*(Asked in: W3OHwEZmKf0)*

Enums give compile-time safety, namespacing, built-in singleton protection against reflection/serialization, and exhaustive `switch` support. They implicitly extend `java.lang.Enum<E>` (cannot extend classes) but **can implement interfaces** with constant-specific overrides (`enum PaymentMethod implements PaymentProcessor { CREDIT_CARD { ... }, UPI { ... }, NET_BANKING { ... } }`). When strategies require Spring-injected dependencies, prefer `Map<PaymentMethod, PaymentProcessor>` beans over enums.

### Q12. `static` block checked exceptions, `System.exit()` in `try`, & `return` in `finally`?
*(Asked in: lq8GCp9hU-o, h08IR1Y8htM, -fXQqLXHkVo)*

* **`static` block**: Cannot throw uncaught checked exceptions; catch and wrap as unchecked (uncaught errors wrap in `ExceptionInInitializerError`, permanently poisoning the class → later `NoClassDefFoundError`).
* **`System.exit()`**: **`finally` does NOT run**—JVM begins shutdown directly (running shutdown hooks unless `halt()` is used).
* **`try { return 1; } finally { return 2; }`**: Returns **`2`**, silently swallowing both the return value and any exception—severe anti-pattern; reserve `finally`/`try-with-resources` strictly for cleanup.

### Q13. Benefits of Generics & type erasure?
*(Asked in: h08IR1Y8htM, -fXQqLXHkVo)*

Compile-time type safety, cast elimination, and preventing `ClassCastException`. Under the hood, **type erasure** strips type parameters in bytecode (inserting synthetic `checkcast` ops), forbidding `new T()`, `new T[]`, and `instanceof List<String>`. Apply **PECS**: `? extends T` for producers, `? super T` for consumers.

### Q14. Key differences across Java 8, 11, 17, and 21?
*(Asked in: lq8GCp9hU-o, ZjphrpHtl6Q, yk5XfePpAv4)*

| LTS | Headline Features |
| :--- | :--- |
| **Java 8** | Lambdas, Streams, `Optional<T>`, `java.time`, `default`/`static` methods, Metaspace |
| **Java 11** | `HttpClient`, `String.isBlank/strip/lines`, lambda `var`, removed Java EE/CORBA |
| **Java 17** | `sealed` types, `record`s, text blocks, `instanceof` pattern matching, switch expressions, strong encapsulation |
| **Java 21** | **Virtual Threads**, Sequenced Collections, pattern matching for `switch`, record patterns, Generational ZGC |

### Q15. SOLID in Spring & when strict SOLID hurts?
*(Asked in: e8hEoXPQp0s, W3OHwEZmKf0, yk5XfePpAv4)*

* **SRP**: Split `UserService` handling registration, email, and logging into separate services (or emit events).
* **OCP**: Inject strategy interfaces (`DiscountPolicy`) so new beans extend behavior without editing `CheckoutService`.
* **LSP**: `Square extends Rectangle` breaks width/height independence; a `BaseRepository` subclass adding stricter validations breaks the parent precondition contract.
* **DIP**: Depend on interfaces (`PaymentGateway`), wired by Spring IoC.
* **Over-engineering risk**: Dogmatic 1:1 `FooService`/`FooServiceImpl` interfaces and hyper-fragmented single-method classes hurt readability.

### Q16. Design Patterns: Singleton (attacks), Builder, Factory Method vs. Abstract Factory?
*(Asked in: lq8GCp9hU-o, W3OHwEZmKf0, ksKCEqMoLPs)*

* **Singleton**: Best thread-safe forms are **Enum Singleton** or **Initialization-on-Demand Holder**. Defeat **deserialization** creating duplicates via `private Object readResolve() { return INSTANCE; }`; defeat **reflection** by throwing if `INSTANCE != null` in the constructor (enums block both natively).
* **Builder**: Replaces telescoping constructors, enforces `final` immutability, validates cross-field rules in `.build()`.
* **Factory Method vs. Abstract Factory**: Factory Method creates *one* product hierarchy; Abstract Factory creates a *family* of matching products (e.g., cloud storage + queue + secrets clients).

---

## Java 8, Streams & Live Coding Problems

### Q17. Lambdas vs. anonymous inner classes (`this`, effectively final, checked exceptions)?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, W3OHwEZmKf0)*

Anonymous inner classes generate a separate `.class` file; lambdas use `invokedynamic` + `LambdaMetafactory` (leaner memory/loading). `this` inside an anonymous class is the inner instance; inside a lambda, `this` is the **enclosing outer class instance**. Captured local variables must be **effectively final** because lambdas copy values that outlive stack frames. Lambdas can throw checked exceptions **only** if the target functional interface method declares them.

### Q18. `@FunctionalInterface` & core functional interfaces (`Predicate`, `Function`, `Consumer`, `Supplier`)?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, ZjphrpHtl6Q, W3OHwEZmKf0, NClElC3Fmos)*

Contains **exactly one abstract method** (SAM); adding a second triggers a compile error when annotated with `@FunctionalInterface`. Default, static, and `Object` methods are permitted.

| Interface | Signature | Typical Use Case |
| :--- | :--- | :--- |
| `Predicate<T>` | `boolean test(T)` | Validation chains (`nonBlank.and(hasDigit).negate()`) |
| `Function<T, R>` | `R apply(T)` | Entity → DTO transforms (`Stream.map`) |
| `Consumer<T>` | `void accept(T)` | Logging/side effects (`Stream.forEach`) |
| `Supplier<T>` | `T get()` | Lazy defaults (`Optional.orElseGet`), OTP generation |

### Q19. Four types of Method References?
*(Asked in: e8hEoXPQp0s, NClElC3Fmos)*

1. Static method: `Integer::parseInt`
2. Instance method of a specific object: `System.out::println`
3. Instance method of an arbitrary object: `String::toUpperCase`
4. Constructor reference: `ArrayList::new`

### Q20. `Optional<T>`: `of()` vs. `ofNullable()`, `.get()`, entity/getter anti-patterns, & `flatMap()`?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, ZjphrpHtl6Q, W3OHwEZmKf0, NClElC3Fmos)*

`Optional.of(x)` throws NPE immediately if `x == null`; `ofNullable(x)` returns `Optional.empty()`. Avoid raw `.get()` (throws `NoSuchElementException`)—use `.orElse(...)` (eager!), `.orElseGet(...)` (lazy!), `.orElseThrow(...)`, or `.ifPresent(...)`. **Anti-pattern** *(correcting `e8hEoXPQp0s`)*: NEVER use `Optional<T>` for **JPA entity fields, DTO fields, or getters**—it isn't `Serializable`, adds object overhead, and breaks Jackson/Hibernate mapping; reserve it for **method return types**. Use `flatMap()` to avoid nested `Optional<Optional<T>>`: `findUser(id).flatMap(User::findAddress).map(Address::zipCode)`.

### Q21. Stream API vs. traditional loops (readability, performance, debugging)?
*(Asked in: VMPmLKOLNv4, -fXQqLXHkVo, NClElC3Fmos)*

Streams are declarative and **lazy** (single fused pass on terminal op), improving readability—but **not automatically faster** than loops due to lambda/boxing overhead (use `IntStream`/`LongStream` on hot paths). For debugging, put one operation per line and use IntelliJ's *Trace Current Stream Chain*.

### Q22. `map()` vs. `flatMap()`?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, W3OHwEZmKf0, NClElC3Fmos)*

`map()` is **1-to-1** (`T → R`); `flatMap()` is **1-to-many + flatten** (`T → Stream<R>` or `Optional<R>`), e.g., flattening `List<List<String>>` or splitting sentences into words.

### Q23. `reduce()` vs. `collect()` & parallel stream associativity traps?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, NClElC3Fmos)*

`reduce()` combines immutably into a **single value** (using it to merge lists/strings is `O(n²)`). `collect()` performs **mutable reduction** into containers (`O(n)`). On parallel streams, `reduce(identity, acc, combiner)` requires an **associative** operator (`(a op b) op c == a op (b op c)`—subtraction breaks!) and a **true identity** (`identity op x == x`—nonzero identity adds per fork!).

### Q24. `java.time` vs. legacy `Date`/`Calendar`, formatting & `Period.between()`?
*(Asked in: ZjphrpHtl6Q, W3OHwEZmKf0, NClElC3Fmos)*

Legacy `Date`/`Calendar` were mutable and 0-indexed-month; `SimpleDateFormat` was **not thread-safe**. `java.time` is immutable, thread-safe, and cleanly separates `LocalDate`, `Instant`, and `ZonedDateTime`:

```java
String out = LocalDate.of(2026, 5, 14).format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
Period p = Period.between(LocalDate.of(2025, 1, 10), LocalDate.of(2026, 4, 25)); // 1y 3m 15d
long totalDays = ChronoUnit.DAYS.between(start, end); // NOT p.getDays()!
```

### Q25. `Comparable` vs. `Comparator`?
*(Asked in: VMPmLKOLNv4, ZjphrpHtl6Q, W3OHwEZmKf0, NClElC3Fmos)*

`Comparable<T>` (`java.lang`, `compareTo(T)`) defines one **natural order** inside the domain class (keep consistent with `equals()` for `TreeSet`/`TreeMap`). `Comparator<T>` (`java.util`, `compare(T, T)`) defines **multiple external orderings** without modifying the target class and supports tie-breakers + `nullsFirst`/`nullsLast`.

### Q26. Live Coding: Flatten `List<List<Integer>>` and remove duplicates.
*(Asked in: lq8GCp9hU-o)*

```java
List<Integer> result = nested.stream()
    .filter(Objects::nonNull)
    .flatMap(Collection::stream)
    .distinct()
    .toList(); // [[1,2,3],[3,4,5],[5,6]] -> [1, 2, 3, 4, 5, 6]
```

### Q27. Live Coding: Group a `List<String>` by first character.
*(Asked in: lq8GCp9hU-o)*

```java
Map<Character, List<String>> grouped = words.stream()
    .filter(s -> s != null && !s.isEmpty())
    .collect(Collectors.groupingBy(s -> s.charAt(0))); // {A=[ABC, ACD], B=[BCD], P=[PQR]}
```

### Q28. Live Coding: Sum integers in an `int[]` array and a `List<Integer>`.
*(Asked in: W3OHwEZmKf0, NClElC3Fmos)*

```java
int arrSum = Arrays.stream(arr).sum();
int listSum = nums.stream().mapToInt(Integer::intValue).sum(); // or .reduce(0, Integer::sum)
```

*(For large/monetary values, use `mapToLong().sum()` or `reduce(BigDecimal.ZERO, BigDecimal::add)` to avoid overflow.)*

### Q29. Live Coding: Sum of even numbers via Stream API.
*(Asked in: ksKCEqMoLPs)*

```java
int evenSum = numbers.stream()
    .filter(Objects::nonNull)
    .filter(n -> (n & 1) == 0)
    .mapToInt(Integer::intValue)
    .sum(); // [1,2,3,4,5,6] -> 12
```

### Q30. Live Coding: Remove `null` and empty/blank strings using Streams & `Optional`.
*(Asked in: NClElC3Fmos)*

```java
List<String> cleaned = raw.stream()
    .flatMap(s -> Optional.ofNullable(s).stream())
    .filter(Predicate.not(String::isBlank))
    .toList();
```

### Q31. Live Coding: Sort `List<String>` alphabetically (asc & desc) in two ways.
*(Asked in: W3OHwEZmKf0)*

```java
List<String> asc = names.stream().sorted().toList();                      // Way 1: non-mutating
List<String> desc = names.stream().sorted(Comparator.reverseOrder()).toList();
names.sort(String::compareToIgnoreCase);                                  // Way 2: in-place
```

### Q32. Live Coding: Sort students by total marks descending, tie-break by name ascending.
*(Asked in: NClElC3Fmos)*

```java
record Student(String name, int totalMarks) {}
List<Student> ranked = students.stream()
    .sorted(Comparator.comparingInt(Student::totalMarks).reversed()
        .thenComparing(Student::name, Comparator.nullsLast(String::compareToIgnoreCase)))
    .toList(); // Never use subtraction (b - a): risks integer overflow!
```

---

## Collections, JVM & Concurrency

### Q33. `ArrayList` vs. `LinkedList` — why `ArrayList` dominates in practice?
*(Asked in: ZjphrpHtl6Q, h08IR1Y8htM, -fXQqLXHkVo, NClElC3Fmos)*

`ArrayList` uses a contiguous array (grows 1.5x), `O(1)` random access, and SIMD-accelerated `System.arraycopy` shifts on CPU L1/L2 cache lines. `LinkedList` allocates 24–40B per node and chases pointers (`O(n)` traversal + cache misses even for middle insert). Default to `ArrayList`; use **`ArrayDeque`** for queues/double-ended operations.

### Q34. `HashMap` internals: duplicate `put()`, Java 7 vs. 8+ collisions, & iteration?
*(Asked in: lq8GCp9hU-o, ZjphrpHtl6Q, NClElC3Fmos, 0gt3nDxXEFs)*

Bucket index is `(n - 1) & (h ^ (h >>> 16))` (`n` is a power of 2). Duplicate key `put` (`hash` + `equals`) **replaces the value** and returns the old value. On collisions (same `hashCode`, `equals == false`): Java 7 used head-inserted linked lists (infinite-loop resize bug under concurrency); Java 8+ tail-inserts and **treeifies into a Red-Black Tree** (`O(log n)`) when bin size ≥ `TREEIFY_THRESHOLD` (8) **and** capacity ≥ `MIN_TREEIFY_CAPACITY` (64), untreeifying at 6. Iterate cleanly via `entrySet()` or `map.forEach((k, v) -> ...)` (never `keySet()` + `map.get(k)`).

### Q35. `equals()`/`hashCode()` contract & constant `hashCode()`?
*(Asked in: ZjphrpHtl6Q, h08IR1Y8htM, -fXQqLXHkVo, NClElC3Fmos)*

`a.equals(b)` **implies** `a.hashCode() == b.hashCode()`. Overriding `equals` without `hashCode` hashes equal keys into different buckets → missed lookups, duplicate `HashSet` entries, and logical memory leaks. A constant `hashCode()` is legal but piles every entry into one bucket, degrading `O(1)` lookups to `O(n)`/`O(log n)`.

### Q36. `HashMap` vs. `LinkedHashMap` vs. `TreeMap`, `HashSet` vs. `TreeSet`, & `Comparator` returning `0`?
*(Asked in: ZjphrpHtl6Q, yk5XfePpAv4, NClElC3Fmos, 0gt3nDxXEFs)*

| Type | Structure | Order | `null` Keys/Elements | Lookup |
| :--- | :--- | :--- | :--- | :--- |
| `HashMap` / `HashSet` | Hash + RB-Tree | None | 1 `null` | `O(1)` avg |
| `LinkedHashMap` / `LinkedHashSet` | Hash + DLL | Insertion/Access | 1 `null` | `O(1)` avg |
| `TreeMap` / `TreeSet` | RB-Tree | Sorted | Throws `NPE` (natural) | `O(log n)` |

For sorted keys allowing `null`, pass `Comparator.nullsFirst(Comparator.naturalOrder())`. If a `TreeSet` comparator always returns **`0`**, **only the first element is stored**—`TreeSet` defines uniqueness via `compare == 0`, not `equals()`.

### Q37. LRU Cache & last-100 search history with `LinkedHashMap`?
*(Asked in: NClElC3Fmos)*

Use `new LinkedHashMap<>(16, 0.75f, true)` (`accessOrder = true` for LRU; `false` for FIFO history) and override `removeEldestEntry(Map.Entry<K, V> e) { return size() > maxEntries; }`. Note: `accessOrder = true` mutates the list even on `get()`—not thread-safe; wrap or use **Caffeine** in production.

### Q38. Fail-Fast vs. Fail-Safe (Weakly Consistent) iterators & CME?
*(Asked in: lq8GCp9hU-o, ZjphrpHtl6Q, NClElC3Fmos)*

Fail-fast iterators (`ArrayList`, `HashMap`) compare `modCount != expectedModCount` and throw `ConcurrentModificationException` on external structural edits (best-effort, not thread safety). Weakly consistent/fail-safe iterators never throw CME: `CopyOnWriteArrayList` reads an immutable array snapshot; `ConcurrentHashMap` may reflect concurrent updates safely. Fix via `iterator.remove()`, `removeIf()`, or concurrent collections.

### Q39. 1M entries, frequent reads, rare writes — use `CopyOnWriteArrayList`?
*(Asked in: NClElC3Fmos)*

Usually **no at 1M elements**. `Object[1_000_000]` is **4–8 MB**; every single write locks and copies the entire array, causing G1 humongous-object allocations and heavy GC pressure. Reserve `CopyOnWriteArrayList` for small registries (dozens–hundreds). At 1M scale, swap immutable `List.copyOf(...)` via `AtomicReference<List<T>>` (for batched reloads) or use `ConcurrentHashMap`.

### Q40. `ConcurrentHashMap` vs. `Collections.synchronizedMap()`, Java 7→8+ evolution, & why no `null`?
*(Asked in: VMPmLKOLNv4, lq8GCp9hU-o, ZjphrpHtl6Q, yk5XfePpAv4, NClElC3Fmos)*

`synchronizedMap` locks the **entire map** on every read and write. `ConcurrentHashMap` evolved from Java 7's 16 `Segment` locks to Java 8+'s **volatile lock-free reads, CAS on empty bins, and `synchronized` solely on the head node of the colliding bin**. Concurrent updates to the same key serialize on that bin lock (use atomic `compute`/`merge`, never check-then-act). `null` keys/values are disallowed because `get(k) == null` is ambiguous under concurrency (absent vs. mapped-to-null) and `null` serves as an internal lock-free sentinel.

### Q41. JDK vs. JRE vs. JVM, JIT compiler, & `new Order()` internals?
*(Asked in: iGeVh2XBGu8)*

JVM executes bytecode; JRE = JVM + runtime libs (use `jlink` post-Java 11); JDK = JRE + compiler/diagnostics. *(Correcting `iGeVh2XBGu8`)*: **`javac`** compiles `.java` → `.class`; **JIT** compiles hot bytecode into native machine code at *runtime* (Tiered C1/C2, inlining, escape analysis). `new Order()` steps: class load/init → Eden TLAB bump-pointer alloc → zero fields → write Mark Word + Klass header → invoke `<init>` → push ref to stack.

### Q42. ClassLoader hierarchy & Loading vs. Linking?
*(Asked in: iGeVh2XBGu8)*

**Parent delegation**: Bootstrap (native C++, `java.base`) → Platform (Java 9+, formerly Extension) → Application (classpath). Phases: **Loading** (read bytes into Metaspace) → **Linking** (*Verification* → *Preparation* [default static values] → *Resolution* [symbolic→direct refs]) → **Initialization** (run `<clinit>`).

### Q43. Heap vs. Stack memory & `StackOverflowError` vs. iteration?
*(Asked in: iGeVh2XBGu8)*

Stack is per-thread LIFO (`-Xss`, ~1 MB) holding frames/locals/refs; Heap is shared (`-Xms`/`-Xmx`) holding objects managed by GC. Unbounded recursion pushes frames until `StackOverflowError`; iteration runs in `O(1)` stack space.

### Q44. Garbage Collection, generational layout & Stop-the-World (STW)?
*(Asked in: VMPmLKOLNv4)*

Most objects die young: allocate in **Eden** (Young Gen) → Minor GC traces from **GC Roots** (stack locals, statics, active threads, JNI) → survivors copy between `S0`/`S1` → promoted to **Old Gen** past tenuring age. **STW** pauses mutator threads at safepoints for safe root/pointer updates. **G1 GC** (default) uses incremental regions (~200 ms target); **Generational ZGC** (Java 21) achieves sub-millisecond STW via colored pointers + load barriers.

### Q45. Strong, Soft, Weak, Phantom references & memory leaks despite GC?
*(Asked in: iGeVh2XBGu8, yk5XfePpAv4)*

Strong (never collected while reachable) → Soft (cleared under memory pressure) → Weak (cleared next GC; `WeakHashMap` / `ThreadLocalMap` keys) → Phantom (`get()` always `null`; queued post-finalization for off-heap cleanup—prefer `Cleaner`). Leaks happen from **unintentional strong paths** (unbounded `static` maps, listeners, unclosed resources, `ThreadLocal` in pools). Diagnose with `jcmd <pid> GC.heap_dump` + Eclipse MAT dominator tree.

### Q46. `ThreadLocal` memory leaks in thread pools?
*(Asked in: h08IR1Y8htM, -fXQqLXHkVo)*

In `ThreadLocalMap`, the **key** is a `WeakReference`, but the **value** is a **strong reference**. Because pooled servlet/worker threads live forever, omitting **`threadLocal.remove()`** in a `finally` block leaks values indefinitely *and* leaks one user's security/tenant context onto subsequent requests!

### Q47. Process vs. Thread, 6 `Thread.State` values, & thread priorities?
*(Asked in: ksKCEqMoLPs, 0gt3nDxXEFs)*

Processes isolate virtual memory; threads share heap/Metaspace with private stacks. States: `NEW`, `RUNNABLE`, `BLOCKED` (monitor entry), `WAITING`, `TIMED_WAITING`, `TERMINATED`. Thread priority (`1`–`10`) is only an OS scheduler **hint**—never rely on it for correctness; starvation is possible under CPU saturation.

### Q48. `Runnable` vs. `Callable`, `execute()` vs. `submit()`, & uncaught thread exceptions?
*(Asked in: lq8GCp9hU-o, ksKCEqMoLPs)*

`Runnable` returns `void` (no checked exceptions); `Callable<V>` returns `V` and throws `Exception`. `execute()` sends uncaught exceptions to `UncaughtExceptionHandler` (thread dies; app keeps running if other non-daemon threads live). `submit()` **captures exceptions inside the returned `Future`**—ignoring `.get()` silently swallows failures!

### Q49. JMM (Visibility, Atomicity, Ordering) & `volatile` vs. `AtomicInteger` vs. `synchronized`?
*(Asked in: lq8GCp9hU-o, ksKCEqMoLPs, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo, 0gt3nDxXEFs)*

`private` only restricts lexical access—CPU caches and instruction reordering still cause stale/racy reads across threads.

| Tool | Visibility | Atomicity | Ordering | Best For |
| :--- | :--- | :--- | :--- | :--- |
| `volatile` | Yes | **No** (`i++` races!) | Yes | Flags, DCL |
| `AtomicInteger` | Yes | Yes (single var) | Yes | Lock-free CAS counters (`LongAdder` under high contention) |
| `synchronized` | Yes | Yes (multi-step) | Yes | Intrinsic monitor; *does NOT protect state accessed outside the same lock!* |

### Q50. Double-Checked Locking (DCL) & why `volatile` is mandatory?
*(Asked in: lq8GCp9hU-o, h08IR1Y8htM)*

Without `volatile`, JIT/CPU can reorder object allocation's *constructor execution* and *reference assignment*. Thread B hits the outer `if (instance == null)` check, sees a non-null pointer, and uses a **half-constructed object**. Declaring `private static volatile ConfigHolder instance;` inserts happens-before barriers forbidding that reordering.

### Q51. `wait()` / `notify()` / `notifyAll()`, lost signals, & Producer-Consumer?
*(Asked in: ksKCEqMoLPs, 0gt3nDxXEFs)*

`wait()` releases the monitor lock (must hold `synchronized`); `sleep()` keeps all locks. `notify()` risks missed wakeups on shared conditions—prefer `notifyAll()`. Calling `notify()` with no waiting threads **loses the signal**. Always guard `wait()` with a **`while` loop** (not `if`, handles spurious wakeups too), or in production simply use a bounded **`ArrayBlockingQueue`**.

### Q52. Deadlocks — cause, detection & prevention?
*(Asked in: ksKCEqMoLPs)*

Caused by inconsistent lock ordering (circular wait). Detect via `jcmd <pid> Thread.print` / `jstack` (explicitly reports deadlocks), VisualVM, or `ThreadMXBean`. Prevent with **deterministic global lock ordering**, timed `ReentrantLock.tryLock()`, and never calling external I/O while holding locks.

### Q53. `CompletableFuture`, dynamic `ThreadPoolExecutor`, & Java 21 Virtual Threads?
*(Asked in: ksKCEqMoLPs, yk5XfePpAv4)*

Chain async results with `thenApply` (sync map), `thenCompose` (async flatMap), and fan-out 3 microservices with `CompletableFuture.allOf(...)` + `.orTimeout()` + `.exceptionally()`—**always pass a bounded custom `Executor`** (never starve `ForkJoinPool.commonPool()`). Prefer bounded `BlockingQueue` + explicit `RejectedExecutionHandler` (`CallerRunsPolicy`/`AbortPolicy`) over unbounded `Executors.newFixedThreadPool`. Java 21 **Virtual Threads** unmount during blocking I/O to scale to millions of tasks—avoid pinning OS carrier threads inside `synchronized` blocks doing I/O (use `ReentrantLock` pre-Java 24) and **never pool virtual threads**.

---

## Spring Core, Spring Boot & Security

### Q54. Spring vs. Spring Boot & what happens behind `SpringApplication.run()`?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, ZjphrpHtl6Q, h08IR1Y8htM, -fXQqLXHkVo)*

Spring Boot adds auto-configuration, starters/BOM, embedded servers, and Actuator on top of Spring. `@SpringBootApplication` combines `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`. `run()` builds the `Environment`, creates the `ApplicationContext`, scans `BeanDefinition`s, invokes `BeanFactoryPostProcessor`s, instantiates singletons + `BeanPostProcessor`s (AOP proxies, `@Autowired`, `@PostConstruct`), launches Tomcat (`8080`), binds `DispatcherServlet`, and fires `ApplicationReadyEvent`.

### Q55. Auto-configuration internals, exclusions & custom starters?
*(Asked in: ZjphrpHtl6Q, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo)*

`AutoConfigurationImportSelector` loads candidates from `META-INF/spring.factories` (Boot 2.x) or `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (Boot 3.x+), gated by `@ConditionalOnClass`, `@ConditionalOnMissingBean` (your `@Bean` wins), and `@ConditionalOnProperty`. Exclude via `@SpringBootApplication(exclude = ...)` or `spring.autoconfigure.exclude`. Custom starters split `starter` (deps) and `autoconfigure` (`@AutoConfiguration` + `@ConfigurationProperties` + `AutoConfiguration.imports`).

### Q56. IoC vs. DI, `BeanFactory` vs. `ApplicationContext`, & Spring Bean Lifecycle?
*(Asked in: iGeVh2XBGu8, yk5XfePpAv4, NClElC3Fmos)*

**IoC** delegates object lifecycle to the container; **DI** is the wiring pattern. `ApplicationContext` is a **superset** of `BeanFactory`: eager singleton creation (fail-fast), events, i18n, and automatic `BeanPostProcessor`s. Lifecycle: Instantiate → Populate deps → `*Aware` → `BPP.before` → `@PostConstruct` / `afterPropertiesSet` → `BPP.after` (AOP proxies wrapped here!) → Ready → `@PreDestroy` / `destroy`. (Spring does **not** run destroy hooks for `prototype` beans.)

### Q57. Stereotypes (`@Component`, `@Service`, `@Repository`, `@Controller`), AOP impact & custom annotations?
*(Asked in: iGeVh2XBGu8, W3OHwEZmKf0, NClElC3Fmos)*

All specialize `@Component`. `@Controller` registers HTTP routes; **`@Repository`** enables `PersistenceExceptionTranslationPostProcessor` (translates vendor SQL/JPA exceptions to `DataAccessException`); `@Service` gives semantic clarity + clean AOP pointcuts. Adding both `@Component` and `@Service` registers the bean **once**. Build custom stereotypes with `@Target(TYPE)`, `@Retention(RUNTIME)`, meta-annotated with `@Component`.

### Q58. Constructor vs. Field/Setter injection, `@Autowired`, `@Primary`/`@Qualifier`, `List<T>` & bean exceptions?
*(Asked in: VMPmLKOLNv4, iGeVh2XBGu8, W3OHwEZmKf0, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo, NClElC3Fmos)*

**Constructor injection** enables `final` immutable fields, fail-fast nulls, clean reflection-free unit tests, and early circular-dependency detection (no `@Autowired` needed on single constructors since Spring 4.3). `AutowiredAnnotationBeanPostProcessor` resolves by type → `@Qualifier` → `@Primary` → name (`required = false` leaves `null`; prefer `Optional<T>`). Multiple matching beans throw **`NoUniqueBeanDefinitionException`**; inject all via `List<Strategy>` (ordered with `@Order`). **`NoSuchBeanDefinitionException`** when a class exists means package outside `@ComponentScan`, missing stereotype, wrong `@Profile`, or failed `@Conditional*`.

### Q59. Resolving circular dependencies (constructor injection)?
*(Asked in: e8hEoXPQp0s, lq8GCp9hU-o, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo)*

Disabled by default in Boot 2.6+; constructor cycles throw `BeanCurrentlyInCreationException`. Fix in order of preference: (1) extract shared logic into bean `C`, (2) decouple with `ApplicationEvent`, (3) add `@Lazy` on one constructor parameter (proxy), or (4) setter/field injection (last resort).

### Q60. Bean scopes & injecting a `request`-scoped bean into a `singleton`?
*(Asked in: iGeVh2XBGu8, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo)*

`singleton` (default—must stay stateless in multi-threaded controllers!), `prototype`, `request`, `session`, `application`. Directly injecting a `request` bean into a `singleton` fails at startup (no active HTTP request). Fix with **`ObjectProvider<RequestContext>`** (`.getObject()` at call time) or `@Scope(value = SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)`.

### Q61. `@ConfigurationProperties` vs. `@Value`, `properties` vs. `yml` precedence, & runtime profiles?
*(Asked in: VMPmLKOLNv4, lq8GCp9hU-o, ZjphrpHtl6Q, iGeVh2XBGu8, h08IR1Y8htM, -fXQqLXHkVo)*

`@Value("${app.x}")` binds one property (supports SpEL, no JSR-303 validation). `@ConfigurationProperties(prefix = "app")` binds strongly typed POJOs/`record`s with relaxed binding + `@Validated` fail-fast startup checks. *(Correcting `ZjphrpHtl6Q`)*: When both exist in the same location, **`application.properties` overrides `application.yml`**. Activate profiles externally via `--spring.profiles.active=prod`, `SPRING_PROFILES_ACTIVE`, or `-Dspring.profiles.active`. Unreflected changes usually mean profile/env overrides, prefix mismatch, or missing restart/`@RefreshScope`.

### Q62. Embedded servers & diagnosing slow Spring Boot startup?
*(Asked in: e8hEoXPQp0s, lq8GCp9hU-o, ZjphrpHtl6Q, h08IR1Y8htM, yk5XfePpAv4)*

Swap default **Tomcat** (port `8080`, `server.port`) by excluding `starter-tomcat` and adding **Jetty** (leaner, strong HTTP/2/WebSocket) or **Undertow** (non-blocking XNIO; check Boot 3/Jakarta Servlet 6 compatibility). Profile startup via `BufferingApplicationStartup` (`/actuator/startup`), trim unused starters, narrow `@ComponentScan`, avoid I/O in `@PostConstruct`, and consider CDS/CRaC/AOT. Use `lazy-initialization=true` only in dev/serverless (hides errors until first request).

### Q63. `@Controller` vs. `@RestController`, overlapping mappings, & `@RequestParam` + `@PathVariable`?
*(Asked in: e8hEoXPQp0s, W3OHwEZmKf0)*

`@Controller` returns view names; `@RestController` = `@Controller` + `@ResponseBody` (JSON). Putting both on one class is redundant (`@RestController` wins). Same URL with different HTTP verbs is valid; identical URL + verb across controllers throws `AmbiguousMappingException` at startup. *(Correcting `W3OHwEZmKf0`)*: **`@PathVariable` and `@RequestParam` work seamlessly together** (`GET /users/{id}/orders?status=OPEN`).

### Q64. `ResponseEntity<T>` vs. plain object, `PUT` vs. `PATCH`, HTTP codes & Jackson?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, lq8GCp9hU-o, ZjphrpHtl6Q, iGeVh2XBGu8, W3OHwEZmKf0, yk5XfePpAv4)*

`ResponseEntity<T>` adds dynamic HTTP status codes (`201`, `204`, `404`) and headers (`Location`, `ETag`) unavailable on raw returns. `PUT` = idempotent full replacement; `PATCH` = partial update. Key codes: `401` unauthenticated, `403` forbidden, `404` not found, `415` unsupported media type, `429` rate-limited, `500` app bug, `503` unavailable, `504` gateway timeout. Jackson (`MappingJackson2HttpMessageConverter` + `ObjectMapper`) handles JSON conversion automatically inside `starter-web`.

### Q65. `@Valid` vs. `@Validated` & validation failure exception?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, W3OHwEZmKf0)*

`@Valid` (Jakarta standard) **cascades** into nested DTOs/collections, no groups. `@Validated` (Spring) supports **validation groups** (`OnCreate`/`OnUpdate`) and class-level enabling for `@RequestParam`/`@PathVariable`/`@Service` params (does *not* cascade nested objects—combine both!). Invalid `@RequestBody` throws **`MethodArgumentNotValidException`** (`400 Bad Request`).

### Q66. Global exception handling (`@RestControllerAdvice`), scoping & safe responses?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, W3OHwEZmKf0, 0gt3nDxXEFs)*

`@RestControllerAdvice` centralizes `@ExceptionHandler` methods (prefer RFC 9457 **`ProblemDetail`** in Boot 3). It *can* target a single controller (`assignableTypes = FooController.class`, `basePackages`), and multiple advices coexist cleanly ordered via **`@Order`**. Never leak stack traces, SQL, or PII—log full details server-side with `traceId` and return a safe message + `traceId`.

### Q67. Servlet Filters & modifying responses?
*(Asked in: 0gt3nDxXEFs)*

Servlet `Filter` runs before `DispatcherServlet` (auth, CORS, trace IDs, logging); `HandlerInterceptor` runs inside with `HandlerMethod` access. To inspect/modify response bodies, wrap with **`ContentCachingResponseWrapper`** (or custom `HttpServletResponseWrapper`) *before* `chain.doFilter`, mutate bytes, and always call **`wrapper.copyBodyToResponse()`** (else empty client body!).

### Q68. How does `@Async` manage thread pools?
*(Asked in: h08IR1Y8htM, -fXQqLXHkVo)*

*(Correcting `-fXQqLXHkVo`: **HikariCP is a DB connection pool, NOT an async thread pool!**)* Pure Spring defaults to **`SimpleAsyncTaskExecutor`**, spawning an unbounded new OS thread per call (OOM risk!). Spring Boot auto-configures `ThreadPoolTaskExecutor` only if no other `Executor` bean exists. Define an explicit bounded `@Bean` `ThreadPoolTaskExecutor` + `TaskDecorator` (for MDC/Security propagation). Beware self-invocation (`this.asyncMethod()`) bypassing the proxy!

### Q69. `@Scheduled` not running OR running twice in production?
*(Asked in: VMPmLKOLNv4, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo)*

**Not running**: missing `@EnableScheduling`, profile off, invalid 6-field Spring cron, or blocked default single-threaded scheduler. **Running twice**: multiple K8s pods firing simultaneously, duplicate `@EnableScheduling`/contexts, missing `zone = "UTC"`/DST shifts, or overlapping `fixedRate`. Fix with **`ShedLock`** (Redis/DB TTL lease) or K8s `CronJob` (`concurrencyPolicy: Forbid`)—plus idempotent job logic.

### Q70. Spring Security: AuthN vs. AuthZ, RBAC & Method-Level Security?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, h08IR1Y8htM, -fXQqLXHkVo)*

**AuthN** verifies identity (`SecurityContextHolder`); **AuthZ** enforces permissions/roles. In Spring Security 6 / Boot 3, enable `@EnableMethodSecurity` and annotate service methods with `@PreAuthorize("hasRole('ADMIN') or #id == authentication.name")`, `@PostAuthorize`, or `@Secured` to block IDOR bugs missed by URL rules alone.

### Q71. JWT internals, OAuth 2.0, refresh tokens & mid-chain expiry?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, yk5XfePpAv4, -fXQqLXHkVo, 0gt3nDxXEFs)*

Format: `Base64URL(Header).Base64URL(Payload).Signature`. *(Correcting `-fXQqLXHkVo`)*: Standard JWS JWTs are **SIGNED, NOT ENCRYPTED**—never put passwords or PII in claims! Prefer `RS256` asymmetric keys (only auth server holds private key) with short-lived access tokens (5–15 min) + rotating opaque refresh tokens. For mid-chain expiry across microservices, validate user JWT at the Gateway and use **OAuth 2.0 Client Credentials / Token Exchange (RFC 8693)** or mTLS for internal S2S hops.

### Q72. Logging (Logback/SLF4J/Async), Boot 2.6→3.x migration, uncommon annotations & Lombok?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, iGeVh2XBGu8, W3OHwEZmKf0, h08IR1Y8htM, yk5XfePpAv4, 0gt3nDxXEFs)*

**SLF4J** is the facade; **Logback** is default (`TRACE < DEBUG < INFO < WARN < ERROR`). Swap to Log4j2 via Maven exclusion of `starter-logging` + adding `starter-log4j2`. **Async logging** (`AsyncAppender` / Disruptor) risks dropped tail logs on crash and queue pressure—use `neverBlock=true` for non-critical logs and keep audit/error logs durable. **Boot 2.6→3.x**: Java 17+, `javax`→`jakarta`, `SecurityFilterChain` bean, `AutoConfiguration.imports`, Micrometer Tracing. Key uncommon annotations: `@PostConstruct`, `@Cacheable`/`@CacheEvict`, `@Transactional(readOnly=true)`, `@Order`. **Lombok gotcha**: NEVER put `@Data` on `@Entity` (breaks lazy loading, `Set` equality, and causes bidirectional `StackOverflowError`).

---

## Spring Data JPA, Hibernate & SQL / Database

### Q73. Multiple DataSources & exact `CrudRepository` / `PagingAndSortingRepository` / `JpaRepository` hierarchy?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, h08IR1Y8htM, -fXQqLXHkVo)*

*(Correcting `h08IR1Y8htM`)*: `CrudRepository` (basic CRUD) is the base; `PagingAndSortingRepository` adds `Pageable`/`Sort`; **`JpaRepository`** adds `flush`, `saveAndFlush`, batch deletes, and `List<T>` returns *(in Spring Data 3.x, `JpaRepository` extends `ListCrudRepository` + `ListPagingAndSortingRepository`)*. Multiple DBs require separate `@Configuration` classes (one `@Primary`), each wiring its own `DataSource`, `EntityManagerFactory`, `PlatformTransactionManager`, and `@EnableJpaRepositories`.

### Q74. `@Entity` without `@Table`, multi-column uniqueness & `AuditorAware`?
*(Asked in: VMPmLKOLNv4, yk5XfePpAv4, -fXQqLXHkVo)*

Without `@Table`, Boot's naming strategy maps `OrderItem` → `order_item`. *(Correcting `-fXQqLXHkVo`)*: `@Column(unique = true)` is **single-column only**! Composite uniqueness requires `@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"tenant_id", "email"}))`. For audit trails, enable `@EnableJpaAuditing` + `AuditorAware<String>` reading `SecurityContextHolder` (pair with Hibernate Envers for full row history).

### Q75. Entity updated in Java, changes not reflected in DB?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s)*

Common causes: missing `@Transactional` (entity is **detached**, no dirty-check flush), `@Transactional(readOnly = true)` (`FlushMode.MANUAL`), self-invocation bypassing proxy, swallowed/checked exception rollback rules, or field marked `@Transient`/`updatable = false`.

### Q76. `save()` vs. `saveAll()` vs. `flush()` vs. `saveAndFlush()`?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s)*

`save()` defers SQL until flush/commit (except `GenerationType.IDENTITY`, which inserts immediately to fetch PK). `saveAll()` batches only with `hibernate.jdbc.batch_size` **and** non-`IDENTITY` IDs (e.g., sequences). `flush()` syncs SQL to DB buffer *without committing*. `saveAndFlush()` forces immediate SQL (destroys batching if overused).

### Q77. `CascadeType.ALL` vs. `CascadeType.MERGE` & partial entity updates?
*(Asked in: VMPmLKOLNv4, yk5XfePpAv4)*

Never put `CascadeType.ALL`/`REMOVE` on `@ManyToOne`/`@ManyToMany` (risks wiping shared rows); reserve `ALL` + `orphanRemoval` for true parent-owned children. `MERGE` safely propagates updates only. For partial updates, bind a `PatchRequest` DTO (preventing mass-assignment!), load the managed entity inside `@Transactional`, apply present fields, and let dirty checking update.

### Q78. `FetchType.LAZY` vs. `EAGER` & `LazyInitializationException` (why OSIV hurts)?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, h08IR1Y8htM, yk5XfePpAv4)*

`@ManyToOne`/`@OneToOne` default to **`EAGER`**—override to `LAZY`. `LazyInitializationException` fires when Jackson touches a proxy after `@Transactional` closes. **Always disable `spring.jpa.open-in-view=false`** (OSIV pins HikariCP connections across slow JSON serialization and hides N+1 queries!). Fix with **DTO projections**, `JOIN FETCH`, or `@EntityGraph`.

### Q79. Avoiding infinite JSON recursion in bidirectional `@OneToMany`?
*(Asked in: -fXQqLXHkVo)*

*(Correcting `-fXQqLXHkVo`)*: **`FetchType.LAZY` does NOT prevent recursion**—Jackson invokes getters and loops forever! Best fix: map entities to **acyclic DTOs / `record`s**. Quick annotations: `@JsonManagedReference`/`@JsonBackReference` or `@JsonIgnore`.

### Q80. N+1 query problem & fixes?
*(Asked in: h08IR1Y8htM, -fXQqLXHkVo)*

1 query loads `N` parents + `N` extra queries load each child collection. Fix with **`@EntityGraph`**, **`@BatchSize(size = 50)`** (safe with pagination!), or **`JOIN FETCH`** *(trap: collection `JOIN FETCH` + `Pageable` triggers `HHH90003004` in-memory pagination—loads the whole table into RAM! Fix with a 2-step ID query).*

### Q81. Derived queries vs. JPQL/HQL vs. Native queries (pitfalls)?
*(Asked in: VMPmLKOLNv4, h08IR1Y8htM, yk5XfePpAv4, NClElC3Fmos)*

Derived queries fit simple lookups; JPQL targets entities (portable, startup-validated); native queries unlock CTEs/window functions/`JSONB` (`@SqlResultSetMapping`). Native pitfalls: **DB dialect lock-in** (`LIMIT` vs. `TOP`), no compile/startup validation, and stale 1st-level cache on bulk updates (use `@Modifying(clearAutomatically = true, flushAutomatically = true)`).

### Q82. Optimizing slow multi-table endpoints & `@Transactional` propagation?
*(Asked in: VMPmLKOLNv4, ZjphrpHtl6Q, h08IR1Y8htM, NClElC3Fmos)*

Inspect **`EXPLAIN (ANALYZE, BUFFERS)`**, add composite B+Tree indexes following the **ESR rule** (Equality → Sort → Range) & leftmost prefix, replace `SELECT *` with DTO projections, switch deep `OFFSET` to **keyset pagination**, and cache hot reads. Propagations: `REQUIRED` (default) joins/creates tx; `REQUIRES_NEW` opens an independent tx (great for audit logs—watch 2-connection-per-thread pool exhaustion!).

---

## Microservices, Kafka & Production Scenarios

### Q83. Monolith vs. Microservices & migration challenges?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, ksKCEqMoLPs, -fXQqLXHkVo)*

Microservices excel for independent team deployments, asymmetric scaling, and fault isolation. Monoliths win for small teams, evolving domains, and strong ACID integrity (nanosecond in-process calls vs. flaky network hops—even Prime Video saved costs consolidating a serverless pipeline!). Migrate incrementally via **Strangler Fig**; expect distributed tx loss, schema splits, observability, and CI/CD sprawl.

### Q84. `RestTemplate` vs. `WebClient` vs. `FeignClient` vs. `RestClient`, & Kafka vs. REST?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, ksKCEqMoLPs, h08IR1Y8htM, -fXQqLXHkVo)*

`RestTemplate` is maintenance-mode; **`RestClient`** (Boot 3.2+) is the modern fluent sync client (ideal with Virtual Threads); **`WebClient`** is non-blocking reactive; OpenFeign / Spring 6 `@GetExchange` HTTP Interfaces provide declarative contracts. Use **REST** for synchronous decisions (checkout fraud check); use **Kafka** for decoupling, fan-out across consumer groups, spike buffering, and replay.

### Q85. Sharing common DTOs across microservices?
*(Asked in: VMPmLKOLNv4)*

A shared `common-dto` JAR reduces boilerplate but risks **lockstep deployment coupling**. Prefer **contract-first schemas** (OpenAPI for REST, **Avro/Protobuf + Schema Registry** for Kafka). If sharing a JAR: pure POJOs/records (zero JPA/Spring deps), strict SemVer, additive optional fields, no `-SNAPSHOT` in prod, and `@JsonIgnoreProperties(ignoreUnknown = true)` (Tolerant Reader).

### Q86. Downstream slowdowns (Resilience4j) & Kafka retries / Dual-Write problem?
*(Asked in: lq8GCp9hU-o, ksKCEqMoLPs, h08IR1Y8htM, -fXQqLXHkVo)*

Defense in depth: explicit **connect/read timeouts** → **Bulkhead** (thread/semaphore isolation) → **Circuit Breaker** (`CLOSED` → `OPEN` → `HALF_OPEN` with fallback) → **Retry** with exponential backoff + jitter (only idempotent calls!). For Kafka: `acks=all`, `enable.idempotence=true`, retry topics + **DLQ**. Solve the **Dual-Write trap** (DB commit succeeds, Kafka send fails or vice versa) with the **Transactional Outbox Pattern** + Debezium CDC.

### Q87. 2PC vs. Saga Pattern & CQRS drawbacks?
*(Asked in: h08IR1Y8htM, 0gt3nDxXEFs)*

**2PC** blocks locks across partitions and has a coordinator SPOF. **Saga** chains local ACID txs with **compensating actions** + idempotency keys: *Choreography* (event-driven, hard to trace at scale) vs. *Orchestration* (central state machine, clear visibility). **CQRS** separates write/read models—drawbacks: **eventual consistency lag**, dual schemas, and projection rebuild complexity.

### Q88. Service Discovery, API Gateway HA & Config Server / Spring Cloud Bus?
*(Asked in: ksKCEqMoLPs, 0gt3nDxXEFs)*

Eureka/Consul/K8s Services map names to dynamic pod IPs. Prevent Gateway SPOF with **multiple stateless replicas** across AZs behind an ALB/Ingress with readiness probes, TLS, JWT auth, and rate limiting. Config Server stores YAML in Git; Spring Cloud Bus (`POST /actuator/busrefresh`) broadcasts live updates to `@RefreshScope` beans (in K8s, `ConfigMap` + rolling restart is often simpler).

### Q89. Distributed Tracing vs. Centralized Logging & missing logs?
*(Asked in: W3OHwEZmKf0, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo, 0gt3nDxXEFs)*

*(Correcting `yk5XfePpAv4`: tracing is NOT Saga!)* **Micrometer Tracing / OpenTelemetry** propagates W3C `traceparent` (`traceId`/`spanId`) across HTTP/Kafka to **Zipkin/Jaeger/Tempo**. Emit structured JSON logs with `traceId` to `stdout` → Fluent Bit → ELK/CloudWatch/Loki. If logs vanish from one service: check pod health → log level (`ERROR`?) → shipper DaemonSet/IAM/throttling → async buffer drops or ES index mapping errors.

### Q90. Public API IP rate limiting & secrets management?
*(Asked in: yk5XfePpAv4)*

Enforce **Token Bucket / Sliding Window** at the API Gateway or **Bucket4j + Redis** (atomic Lua script; local `ConcurrentHashMap` fails across multiple pods!), returning `429` + `Retry-After` (watch `X-Forwarded-For` spoofing). Store secrets in **Vault / AWS Secrets Manager / Azure Key Vault** with rotation and IAM injection—never in Git.

### Q91. Debugging prod 500s, stale caches & missing env vars?
*(Asked in: VMPmLKOLNv4, lq8GCp9hU-o, W3OHwEZmKf0, h08IR1Y8htM)*

* **500s**: Trace via `traceId` in ELK/CloudWatch → inspect payload, DB/downstream errors, recent deploys → reproduce with an integration test (never live-debug prod!).
* **Stale cache**: Check TTL, missing `@CacheEvict` (or proxy self-invocation!), missing tenant ID in key, write-before-commit caching, or local-cache pod desync.
* **Missing env vars**: Fail fast at startup via `@ConfigurationProperties` + `@Validated` + `@NotBlank`; validate K8s manifests in CI.

### Q92. Actuator security & Spring Boot performance checklist?
*(Asked in: VMPmLKOLNv4, W3OHwEZmKf0)*

Expose only `health`, `info`, `metrics`, `prometheus` on a separate internal management port (`9091`); never expose `/env`, `/beans`, or `/heapdump` publicly. Tune: HikariCP `(2 * CPU) + disk`, `open-in-view=false`, N+1/indexes/pagination, `-XX:MaxRAMPercentage=75.0`, G1GC/ZGC, pooled HTTP clients with timeouts, caching, and bounded `@Async`/Kafka offload.

### Q93. Testing strategy (JUnit 4 vs. 5, Mockito, `@DataJpaTest`, Testcontainers, WireMock, Contract)?
*(Asked in: W3OHwEZmKf0, ksKCEqMoLPs, h08IR1Y8htM, yk5XfePpAv4)*

JUnit 5 drops mandatory `public`, replaces `@Test(expected=...)` with `assertThrows`, uses `@BeforeEach`/`@BeforeAll` + `@ExtendWith(MockitoExtension.class)`. Use Mockito (`@Mock`, constructor injection over `@InjectMocks`), **`@DataJpaTest` + Testcontainers** (real Postgres, not H2 lies!), **WireMock / `MockWebServer`** (real HTTP timeouts/headers/circuit breakers), and **Pact / Spring Cloud Contract** for provider-consumer API safety.

### Q94. Maven (`pom.xml`, `clean` vs. `install`, lifecycles) & CI fails while local passes?
*(Asked in: e8hEoXPQp0s, ZjphrpHtl6Q, iGeVh2XBGu8, W3OHwEZmKf0, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo, NClElC3Fmos, 0gt3nDxXEFs)*

`pom.xml` manages deps, `<dependencyManagement>` BOM, plugins, and `<modules>`. `mvn clean` wipes `target/`; `mvn install` runs `validate → compile → test → package → verify → install` into `~/.m2/repository` (pair both for fresh builds). CI-only failures: untracked files, **UTC vs. local timezone** (inject `Clock`!), test-order/static state leaks, JDK/OS path differences, `-Xmx` limits, missing secrets, or flaky `Thread.sleep()`.

### Q95. Docker slim images, CI/CD & K8s zero-downtime deployments?
*(Asked in: VMPmLKOLNv4, h08IR1Y8htM, yk5XfePpAv4, -fXQqLXHkVo)*

Use **multi-stage builds**, Spring Boot **layered JARs**, `eclipse-temurin:21-jre-alpine`/distroless/`jlink`, and non-root user. CI/CD: checkout → build/test → SonarQube + Trivy scan → Docker build/sign/push → staging smoke/contract tests → progressive rollout. K8s zero-downtime: `maxUnavailable: 0, maxSurge: 1`, readiness/liveness probes, `preStop` sleep, `server.shutdown=graceful`, and **Expand-and-Contract** backward-compatible DB migrations.

### Q96. Git (`cherry-pick`, `rebase`, `squash`, `revert`, `reset`, `stash`) & Agile vs. Waterfall?
*(Asked in: VMPmLKOLNv4, e8hEoXPQp0s, lq8GCp9hU-o, ZjphrpHtl6Q, iGeVh2XBGu8, W3OHwEZmKf0, h08IR1Y8htM, yk5XfePpAv4, NClElC3Fmos, 0gt3nDxXEFs)*

Merge only 3 of 30 feature commits into `main` using **`git cherry-pick <sha1> <sha2> <sha3>`** (not `stash`, which only shelves uncommitted changes!). `rebase` linearizes *local* branches (never shared!); `merge --squash` collapses WIP commits; `revert` safely undoes pushed commits with a new inverse commit; `reset` (`--soft`/`--mixed`/`--hard`) rewinds local history. **Agile** iterates in 2-week sprints with continuous feedback; **Waterfall** runs rigid sequential phases with late risk discovery.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 3 Years Experience Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy

Stand out from textbook 3-year candidates in the **first 60 seconds**:
1. **State the Invariant First**: *"Visibility requires a JMM happens-before edge, not `private`."* / *"Order creation and event emission must be atomic via a local outbox."*
2. **Anchor with Numbers & Hardware Physics**: `Object[1_000_000]` ≈ 4–8 MB on `CopyOnWriteArrayList`, HikariCP `(2 * CPU) + disk`, L1/L2 cache-line locality, `TREEIFY_THRESHOLD = 8` + `MIN_TREEIFY_CAPACITY = 64`.
3. **Call Out Failure Modes Proactively**: Flag carrier-thread pinning in Virtual Threads, `SimpleAsyncTaskExecutor` unbounded threads, OSIV starving HikariCP, dual-writes losing Kafka events, and missing `ThreadLocal.remove()`.
4. **Close with Day-2 Ops**: Correlation `traceId`s, Actuator locked to internal port `9091`, `ShedLock`, `Expand-and-Contract` migrations, and graceful K8s shutdown.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We have 1M items, mostly reads, rare writes—use `CopyOnWriteArrayList`?"
* **Junior/Mid Answer:** *"Yes, it's lock-free on reads and never throws `ConcurrentModificationException`."*
* **Principal Rebuttal:**
  > *"Not at 1M elements. Every write locks and copies a 4–8 MB contiguous array, triggering G1 humongous-region allocations and GC churn. Use `CopyOnWriteArrayList` for small registries; at 1M scale, swap an immutable `List.copyOf(...)` via `AtomicReference<List<T>>` (batched reloads) or `ConcurrentHashMap` (per-key writes)."*

#### Trap 2: "Add `FetchType.LAZY` to stop JSON recursion and turn on `open-in-view` so Jackson won't fail!"
* **Junior/Mid Answer:** *"Yes, `LAZY` avoids infinite recursion and OSIV fixes `LazyInitializationException`."*
* **Principal Rebuttal:**
  > *"`LAZY` does not stop recursion—Jackson walks getters into a `StackOverflowError`. OSIV pins HikariCP connections across slow HTTP writes and hides controller N+1 queries until pool exhaustion. Set `spring.jpa.open-in-view=false`, fetch via `JOIN FETCH`/`@EntityGraph`/`@BatchSize`, and return acyclic DTO/`record` projections."*

#### Trap 3: "Save to MySQL and call `kafkaTemplate.send()` inside `@Transactional` so both succeed together!"
* **Junior/Mid Answer:** *"Yes, `@Transactional` rolls back Kafka if the DB insert fails."*
* **Principal Rebuttal:**
  > *"`@Transactional` covers only JDBC, not Kafka. A crash between Kafka ack and DB commit creates phantom events; a Kafka outage after DB commit loses events. Solve dual-writes with the Transactional Outbox Pattern (data + outbox row in one ACID tx) relayed by Debezium CDC plus idempotent consumers."*

#### Trap 4: "The fields are `private` and the method is `synchronized`—so it's 100% thread-safe?"
* **Junior/Mid Answer:** *"Yes, `private` protects access and `synchronized` ensures one thread runs at a time."*
* **Principal Rebuttal:**
  > *"`private` isn't a JMM barrier. One `synchronized` method still races if another method mutates the field unlocked, mutable references escape, check-then-act spans two calls, or lock orders deadlock. Prefer immutability, `Atomic*` CAS, or consistent single-monitor confinement."*

#### Trap 5: "We store email + password hash inside a 24-hour JWT—encrypted by our secret key, right?"
* **Junior/Mid Answer:** *"Yes, clients can't read JWT payloads without the secret key."*
* **Principal Rebuttal:**
  > *"Standard JWS JWTs are Base64URL-encoded and **signed, not encrypted**—anyone can decode the payload instantly. Never store passwords or PII in claims. Use 5–15 min `RS256` access tokens, rotating opaque refresh tokens, and OAuth 2.0 Client Credentials/Token Exchange for S2S hops."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`ArrayList` vs. `LinkedList`** | *"Use `LinkedList` for mid-list inserts."* | CPU cache-line locality, `System.arraycopy`, 24–40B node overhead, `ArrayDeque` for queues. |
| **`ConcurrentHashMap`** | *"Locks only one bucket."* | Java 7 segments → Java 8+ volatile reads, CAS empty bin, head-node lock, `null` ambiguity. |
| **`@Async` & Virtual Threads** | *"Add `@Async` for background work."* | Flags `SimpleAsyncTaskExecutor`, bounded `ThreadPoolTaskExecutor`, `TaskDecorator`, pinning. |
| **JPA N+1 + `Pageable`** | *"Use `JOIN FETCH` with `Pageable`."* | Warns of `HHH90003004` in-memory pagination OOM; uses 2-step ID query or `@BatchSize`. |
| **`@Scheduled` Duplicates** | *"Check the cron expression."* | Multi-pod K8s firing, UTC/DST, single-thread blocker, `ShedLock` + idempotency. |
| **Prod 500 Debugging** | *"Attach a debugger."* | `traceId` in structured JSON logs, recent deploy/timeout checks, Testcontainers repro. |
| **Shared Microservice DTOs** | *"Put DTOs in a shared module."* | Warns of lockstep coupling; OpenAPI/Avro + Schema Registry, SemVer, Tolerant Reader. |
| **Slow Startup / Deploy** | *"Add `@Lazy` everywhere."* | `/actuator/startup` profiling, layered Docker builds, `preStop` + graceful K8s rollout. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
