---
id: mid-level-3-yrs-vol-2
title: "Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 2)"
description: "Deduplicated principal-level Q&A bank synthesized from 13 real GenZ Career mock interviews (3 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 2)

Deduplicated, high-signal Q&A bank synthesized from **13 real GenZ Career mock interviews** (2.5–3.5 YOE Java / Spring Boot / Microservices). Repeated questions are merged with exact source video citations (`*(Asked in: ...)*`). ASR typos are cleaned, live-session myths are corrected, and answers include JVM/Spring/DB internals, edge cases, trade-offs, and Java 17/21 code.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
|---:|:---|:---:|:---:|:---|
| 1 | Java Spring Boot 3+ Yrs Interview Experience \[Dont Skip This!\] | 3+ Yrs | 30m | SOAP/REST, `BeanFactory`/`ApplicationContext`, profiles, HashMap, `TreeSet`, `ExecutorService`, immutability, SOLID |
| 2 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 34m | HashMap 1M perf, `parallelStream`, 2k RPS tuning, `@Transactional` proxy, deadlocks, N+1, S3, Streams |
| 3 | Java Spring Boot 3.5 Yrs Interview Experience | 3.5 Yrs | 33m | Diamond problem, `CopyOnWriteArrayList`, refs, Full GC, `CompletableFuture`, Security filter, Outbox, Kafka |
| 4 | Real Java Spring Boot Mock Interview in 2026 \| 3.5 YOE | 3.5 YOE | 30m | DispatcherServlet, JWT/OAuth2/HS256, custom starter, `Optional`, pagination, `ReentrantLock`, peak slowness |
| 5 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 33m | Composition vs inheritance, defensive copy, OCP, collections, REST validation/versioning, DB indexing, Kafka |
| 6 | Java Spring Boot 3.4 Yrs Interview Experience | 3.4 Yrs | 30m | Static hiding, LSP, Java 17 `record`, shallow/deep copy, autoboxing, `super()`, `@Repository`, `saveAndFlush()` |
| 7 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 31m | `EnumMap`, `equals`/`hashCode`, field hiding, 404 debug, `@Transactional`, `@Value`, Maven, Stream duplicates |
| 8 | Java Developer Interview Experience (3.3 Yrs) \| Spring Boot + Real Scenarios | 3.3 Yrs | 30m | Saga, JMM, GC gens, flame graphs, RS256 JWT, Vault/K8s secrets, JPA DTOs, Docker/K8s, Git rebase |
| 9 | Java Spring Boot 3 Yrs Interview Experience | 3 Yrs | 33m | `@Bean` in `@Component`, singleton scope, notification/search design, Redis, Maven conflicts, Git, Grafana |
| 10 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 30m | JVM/JRE/JDK, JIT, lazy streams, lambda vs anon class, `@ConfigurationProperties`, Gateway, SQL dupes |
| 11 | Java Developer Mock Interview Experience \| 3 Years \| Spring Boot & Microservices | 3 Yrs | 32m | Saga, DCL/Enum/Holder Singleton, Factory/Builder/Observer/Strategy, SOLID, `ConcurrentHashMap`, `flatMap` |
| 12 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 34m | `Integer` cache, constructor rules, `compute()`, NPE `@Autowired`, gateway auth, Git squash, K-frequent |
| 13 | Java Spring Boot Interview Experience (3 Years) \| Real Questions & Answers | 3 Yrs | 36m | Monolith→micro, `ArrayList` growth, `TreeMap`, `WeakHashMap`, Fail-Fast/Safe, `wait`/`sleep`, `ThreadLocal`, LRU |

---

## Core Java & OOP

### Q1. How do you make a class truly immutable (including mutable fields)?
*(Asked in: 4okKK8kDp3Y, JM05SR4a6wM, GUKCWVQQT04, 0FIJOLhozpk, oOqSRLD2gEY)*

Declare the class `final`, mark all fields `private final` (triggers JMM freeze semantics for safe publication), omit setters, and **defensively copy mutable fields on both ingress and egress**. In Java 17/21, prefer a `record` with a compact constructor using `List.copyOf(...)`.

```java
public final class UserProfile {
    private final String id;
    private final List<String> phones;
    public UserProfile(String id, List<String> phones) {
        this.id = Objects.requireNonNull(id);
        this.phones = List.copyOf(phones); // Immutable snapshot (rejects nulls)
    }
    public List<String> getPhones() { return phones; }
}
```
> **Gotcha:** `Arrays.asList(...)` is fixed-size, NOT immutable (`set()` works). `Collections.unmodifiableList(backing)` is a live view — mutating `backing` mutates the object.

### Q2. Why `private` fields + getters/setters instead of `public` fields?
*(Asked in: JM05SR4a6wM, GUKCWVQQT04)*

Public fields break **encapsulation and invariants**: you cannot reject `age = -5`, swap internal representations (e.g., `double` → `BigDecimal`) without breaking callers, or add synchronization/defensive copies later.

### Q3. Abstraction vs Encapsulation vs Interface (is an interface 100% abstract in Java 8+)?
*(Asked in: 4okKK8kDp3Y, ARNZ5tBB_p8, 9ONr_h9YtzI, LKtpM8MdqdA, QkvWEHugQGA)*

**Abstraction** hides complexity behind behavioral contracts ("what"); **encapsulation** guards state and invariants ("how"). Java 8+ interfaces are **no longer 100% abstract**: Java 8 added `default` and `static` methods for backward-compatible evolution; Java 9 added `private` / `private static` helpers.

### Q4. Diamond problem with two interfaces defining the same `default` method.
*(Asked in: DuvAoRuoHOE)*

Compile error unless overridden and explicitly disambiguated with `InterfaceName.super.method()`:

```java
class PaymentService implements AuditLogger, FileLogger {
    @Override public void log(String msg) { AuditLogger.super.log(msg); FileLogger.super.log(msg); }
}
```
A concrete superclass method always beats interface defaults ("class wins" rule).

### Q5. Why can't an interface have constructors or instance variables?
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, ARNZ5tBB_p8)*

Interfaces define contracts without instance state; all fields are implicitly `public static final` constants. With no instance state or single-superclass chaining, constructors are forbidden. Abstract classes *can* hold fields and constructors (called via `super()` by subclasses).

### Q6. Static method hiding, private methods, and field hiding — why non-polymorphic?
*(Asked in: 7aSxR3fZ6JQ, GUKCWVQQT04, ARNZ5tBB_p8)*

| Member | Resolved | Bytecode | Subclass Redefinition |
|:---|:---|:---|:---|
| Instance method (non-`final`/`private`) | Runtime | `invokevirtual` / `invokeinterface` | **Overriding** |
| `static` method | Compile time (ref type) | `invokestatic` | **Method hiding** (no error!) |
| `private` method | Compile time (declaring class) | `invokespecial` | Unrelated method |
| Fields | Compile time (ref type) | `getfield` / `getstatic` | **Field hiding** |

`Parent p = new Child();` calls `Parent.staticFn()` and `Child.instanceFn()`. `final` methods block overriding; `final` classes block inheritance.

### Q7. Method overloading: return type, `int` vs `Integer`, and autoboxing priority.
*(Asked in: GUKCWVQQT04, ARNZ5tBB_p8)*

Return type is **not** part of the method signature — overloading solely by return type fails to compile. Priority (compile time): **exact match** (`int`) → **widening** (`long`/`double`) → **autoboxing** (`Integer`) → **varargs** (`int...`). Passing `10` picks `foo(int)` over `foo(Integer)`.

### Q8. Composition vs Inheritance, LSP, and `super()` constructor rule.
*(Asked in: JM05SR4a6wM, GUKCWVQQT04, LKtpM8MdqdA)*

Prefer **composition (`has-a`)** for reuse/testability (`Car` has `Engine`). Use **inheritance (`is-a`)** only when **Liskov Substitution (LSP)** holds — child honors parent's behavioral contract (`Ostrich extends Bird` with `fly()` or overriding `getArea()` to add instead of multiply violates LSP; extract `Flyable` interface). Pre-Java 22, `super()` must be the first constructor line so parent invariants initialize first.

### Q9. Constructor rules: `final`, `static`, `private`, static block, and `return;`.
*(Asked in: oOqSRLD2gEY, GUKCWVQQT04)*

- `final`/`static`: compile error (not inherited; initialize instances, not class).
- Static block (`<clinit>`) runs **once** per class load; constructor (`<init>`) runs per `new` — distinct lifecycles.
- `private`: legal (Singletons, utility classes).
- `return;` (no value): **legal** early exit; `return x;` is a compile error.

### Q10. The `Integer` caching trap (`==` vs `.equals()`).
*(Asked in: oOqSRLD2gEY)*

`Integer.valueOf(int)` caches **`-128` to `127`** (`-XX:AutoBoxCacheMax=N`). Thus `Integer a = 100, b = 100; a == b` is `true`, while `200 == 200` is `false`. Always use `.equals()` / `Objects.equals()`.

### Q11. Why is `String` immutable?
*(Asked in: 4okKK8kDp3Y)*

String Pool sharing safety, lock-free thread safety, lazy cached `hashCode()` (`O(1)` map key), and security for URLs/paths/class names. Never store passwords in `String` (lingers until GC); use `char[]` and zero it.

### Q12. Shallow vs Deep copy, and `Object.clone()` pitfalls.
*(Asked in: GUKCWVQQT04, 9ONr_h9YtzI)*

Shallow copy shares nested mutable references; deep copy recursively clones them. `clone()` bypasses constructors, requires `Cloneable`, and clashes with `final` fields — prefer **copy constructors**.

### Q13. SOLID principles with Java/Spring examples.
*(Asked in: 4okKK8kDp3Y, JM05SR4a6wM, LKtpM8MdqdA, kSqg3v9Nx1o)*

- **S**ingle Responsibility: split validation, DB, and email into separate classes.
- **O**pen/Closed: replace `if/else` payment types with `PaymentStrategy` + `Map<String, PaymentStrategy>` injection.
- **L**iskov Substitution: subtypes never break caller expectations.
- **I**nterface Segregation: small focused interfaces (`Flyable`), no empty stubs.
- **D**ependency Inversion: depend on abstractions via constructor DI. *(DRY: share cohesive helpers without forcing unrelated coupling.)*

### Q14. Thread-safe Singleton implementations and production/SOLID drawbacks.
*(Asked in: kSqg3v9Nx1o, LKtpM8MdqdA, oOqSRLD2gEY, IZvhKWRl18g)*

- **Static Inner Holder (Bill Pugh)**: lazy + thread-safe via JVM `<clinit>` lock, zero runtime lock cost.
- **DCL**: requires **`volatile`** on `instance` to block instruction reordering (`StoreStore` barrier) exposing half-constructed objects.
- **Enum Singleton (`enum Config { INSTANCE; }`)**: reflection- and serialization-safe.
- **Caveat**: global state hurts testability and violates DIP — prefer **Spring singleton beans** via constructor DI.

### Q15. Factory Method vs Builder vs Observer vs Strategy patterns.
*(Asked in: 4okKK8kDp3Y, kSqg3v9Nx1o, LKtpM8MdqdA)*

- **Factory Method**: returns subtype by input (`NotificationFactory.create(type)`).
- **Builder**: builds immutable objects with optional fields (`HttpRequest.newBuilder()`, `@Builder`).
- **Observer**: 1-to-many event broadcast (`ApplicationEventPublisher`, Kafka).
- **Strategy**: interchangeable algorithms removing `if/else` (`Comparator`, `PaymentStrategy`).
*(Object lifecycle `JM05SR4a6wM`: `new` allocates on Heap TLAB, zeroes fields, runs `<init>` chain, stores ref on Stack.)*

---

## Java 8, Streams & Live Coding Problems

### Q16. Functional Interfaces beyond `Runnable` and `Callable`.
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, QkvWEHugQGA, LKtpM8MdqdA)*

Exactly one abstract method (SAM), plus any `default`/`static`/`private` or `Object` overrides. Built-ins: `Predicate<T>` (`T -> boolean`), `Function<T, R>` (`T -> R`), `Consumer<T>` (`T -> void`), `Supplier<T>` (`() -> T`), plus primitive variants (`IntPredicate`, `ToIntFunction<T>`) to avoid boxing.

### Q17. Lambda vs Anonymous Inner Class under the hood.
*(Asked in: QkvWEHugQGA, 0FIJOLhozpk)*

Anonymous classes emit a separate `.class` file, allocate per call site, and shadow `this`. Lambdas compile to **`invokedynamic`** + `LambdaMetafactory` (no extra `.class` file; non-capturing lambdas cached as singletons), capture only **effectively `final`** locals, and bind `this` to the enclosing class.

### Q18. Intermediate vs Terminal ops, `map` vs `filter` vs `flatMap`, and stream reuse.
*(Asked in: DuvAoRuoHOE, 0FIJOLhozpk, LKtpM8MdqdA, IZvhKWRl18g)*

Intermediate ops (`filter`, `map`, `flatMap`, `sorted`) are **lazy** and fuse into a single pass until a terminal op (`collect`, `toList`, `reduce`, `count`, `findFirst`) runs. `filter` keeps matching elements; `map` transforms 1-to-1; `flatMap` flattens 1-to-many (`Stream<List<T>>` → `Stream<T>`). Streams **cannot be reused** (`IllegalStateException`).

### Q19. `for` loop vs `Stream` vs `parallelStream()` — performance and traps.
*(Asked in: 4okKK8kDp3Y, 7aSxR3fZ6JQ, ARNZ5tBB_p8, 9ONr_h9YtzI, kSqg3v9Nx1o, IZvhKWRl18g)*

> **Correction:** Streams are usually **slower** than primitive `for` loops for small/medium data (lambda/iterator overhead), trading minor cost for readability.

Use **`parallelStream()`** ONLY for large (`N >> 10,000`), **CPU-bound, stateless, splittable** sources (`ArrayList`, arrays). It shares the JVM-wide **`ForkJoinPool.commonPool()`** (`cores - 1` threads): **never run blocking DB/HTTP I/O inside it** (starves the whole JVM), avoid `LinkedList` (bad splitting), and never mutate shared state.

### Q20. Null safety with `Optional<T>`.
*(Asked in: QkvWEHugQGA)*

Return `Optional.ofNullable(v)`; chain `map`/`flatMap`/`orElseGet(supplier)` (lazy!)/`orElseThrow()`. Avoid `get()` without check, `Optional` fields/params, and eager `orElse(callDb())` (always executes even when present).

### Q21. Stream API best practices.
*(Asked in: ARNZ5tBB_p8)*

Pure lambdas (no external mutation), method references, avoid `peek()` for logic, prefer `toList()` / `IntStream`, and keep I/O out of `parallelStream()`.

#### Live Coding Solutions (Java 17/21)

### Q22. 3rd largest integer & top-K highest numbers (Streams).
*(Asked in: 7aSxR3fZ6JQ, LKtpM8MdqdA)*

```java
Optional<Integer> third = nums.stream().distinct().sorted(Comparator.reverseOrder()).skip(2).findFirst();
List<Integer> top3 = nums.stream().sorted(Comparator.reverseOrder()).limit(3).toList();
```
For huge `N` and small `K`, a bounded min-heap (`PriorityQueue<Integer>`) achieves `O(N log K)` time / `O(K)` space.

### Q23. 3rd longest string by length (Streams).
*(Asked in: QkvWEHugQGA)*

```java
Optional<String> thirdLongest = words.stream()
    .distinct()
    .sorted(Comparator.comparingInt(String::length).reversed().thenComparing(Comparator.naturalOrder()))
    .skip(2).findFirst();
```

### Q24. Integer frequency map (all counts vs duplicates only).
*(Asked in: 7aSxR3fZ6JQ, ARNZ5tBB_p8)*

```java
Map<Integer, Long> freq = nums.stream().collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
Map<Integer, Long> dupes = freq.entrySet().stream()
    .filter(e -> e.getValue() > 1)
    .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
```
Note `Collectors.counting()` returns **`Long`** (use `toMap(..., v -> 1, Integer::sum)` for `Integer`).

### Q25. Group words by length (Streams).
*(Asked in: LKtpM8MdqdA)*

```java
Map<Integer, List<String>> byLen = words.stream().collect(Collectors.groupingBy(String::length));
```

### Q26. K most frequent elements (Streams).
*(Asked in: oOqSRLD2gEY)*

*(Fixes live `oOqSRLD2gEY` bug: `Collections.frequency()` inside `.filter()` is `O(N^2)` and unsorted!)*
```java
List<Integer> topK = nums.stream()
    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
    .entrySet().stream()
    .sorted(Map.Entry.<Integer, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
    .limit(k).map(Map.Entry::getKey).toList();
```

### Q27. Sum integers using `reduce()` and `IntStream`.
*(Asked in: 0FIJOLhozpk, oOqSRLD2gEY)*

```java
int sum = nums.stream().reduce(0, Integer::sum);
int fastSum = nums.stream().mapToInt(Integer::intValue).sum(); // zero accumulator boxing
```

### Q28. Palindrome check using Streams (`O(1)` extra space).
*(Asked in: oOqSRLD2gEY)*

```java
static boolean isPalindrome(String s) {
    String c = s.toLowerCase(Locale.ROOT);
    return IntStream.range(0, c.length() / 2).allMatch(i -> c.charAt(i) == c.charAt(c.length() - 1 - i));
}
```

### Q29. Multi-level `Employee` sort (salary desc, age asc, name asc).
*(Asked in: IZvhKWRl18g)*

```java
record Employee(String name, int age, BigDecimal salary) {}
List<Employee> out = employees.stream()
    .sorted(Comparator.comparing(Employee::salary, Comparator.reverseOrder())
        .thenComparingInt(Employee::age).thenComparing(Employee::name))
    .toList();
```

---

## Collections, JVM & Concurrency

### Q30. `HashMap` internals, Java 8 treeification, load factor, and 1M-entry perf drops.
*(Asked in: 4okKK8kDp3Y, 7aSxR3fZ6JQ, DuvAoRuoHOE, ARNZ5tBB_p8, kSqg3v9Nx1o, 0FIJOLhozpk, LKtpM8MdqdA, oOqSRLD2gEY)*

`Node<K, V>[]` (default **16**, power-of-2; index = `(n - 1) & hash`; hash perturbation `h ^ (h >>> 16)`). Load factor **`0.75`** triggers **2× resize + rehash** (changing iteration order). **Java 8 treeification**: converts bucket list → **Red-Black Tree** (`O(log n)`) only when **bucket `>= 8` AND `table.length >= 64`** (else resizes); untreeifies at **`<= 6`**.
- **1M-entry slowdown causes**: poor `hashCode()` collisions, ~17 resize cycles (fix with `HashMap.newHashMap(1_000_000)` in Java 19+ or capacity `1_000_000 / 0.75 + 1`), and heap/GC pressure.

### Q31. `equals()` / `hashCode()` contract (and why `equals()` runs less often).
*(Asked in: 4okKK8kDp3Y, 7aSxR3fZ6JQ, ARNZ5tBB_p8, 9ONr_h9YtzI, JM05SR4a6wM, kSqg3v9Nx1o, 0FIJOLhozpk)*

Equal objects **must** share equal `hashCode()`; equal `hashCode()` need not be equal (collision). Overriding `equals()` without `hashCode()` scatters logical duplicates into separate buckets, breaking `get()`/`HashSet`. `equals()` runs rarely because `hashCode()` jumps straight to one bucket and checks `k == key` and `e.hash == hash` first.

### Q32. Mutable `HashMap` keys & memory leaks.
*(Asked in: 7aSxR3fZ6JQ, ARNZ5tBB_p8, kSqg3v9Nx1o)*

Mutating a field used in `hashCode()` after insertion strands the entry in its old bucket: `get()`/`remove()` hash to the new bucket and miss it, keeping the entry strongly referenced forever (leak).

### Q33. `null` keys/values in `HashMap`, `ConcurrentHashMap`, `TreeMap`, and `EnumMap`.
*(Asked in: ARNZ5tBB_p8, IZvhKWRl18g)*

- `HashMap`: **1 `null` key** (bucket 0), multiple `null` values.
- `ConcurrentHashMap`: **no `null` keys or values** (`NullPointerException` — prevents `get(k) == null` ambiguity without atomic `containsKey`).
- `TreeMap`/`TreeSet`: rejects `null` keys under natural ordering.
- `EnumMap`: compact `Object[]` indexed by `ordinal()` — ultra-fast, no hashing, rejects `null` keys.

### Q34. `ConcurrentHashMap` (Java 8+) vs `Collections.synchronizedMap` — is it 100% thread-safe?
*(Asked in: ARNZ5tBB_p8, kSqg3v9Nx1o, 0FIJOLhozpk, LKtpM8MdqdA, oOqSRLD2gEY)*

- `synchronizedMap`: locks the **entire map** on every read/write; fail-fast iterators.
- `ConcurrentHashMap` (Java 8+): dropped Java 7 `Segment`s; uses **lock-free `volatile` reads**, **CAS** for empty buckets, **`synchronized` on only the colliding bin head**, `CounterCell[]` (`LongAdder`-style) for `size()`, and weakly consistent iterators. Uses more memory due to `volatile`/`TreeBin`/`CounterCell[]`.
- **Not 100% thread-safe for compound ops**: `if (!m.containsKey(k)) m.put(k, v)` races — use `putIfAbsent` / `computeIfAbsent` / `compute`.
- **`compute()` correction (`oOqSRLD2gEY`)**: `compute()` **is** atomic per key (locks bin head); concurrent `get()` reads the old `volatile` value without blocking, while other writers wait. Never mutate another key inside `compute()`.

### Q35. `ArrayList` growth formula vs `LinkedList`.
*(Asked in: 4okKK8kDp3Y, JM05SR4a6wM, LKtpM8MdqdA, IZvhKWRl18g)*

> **Correction (`IZvhKWRl18g`, `LKtpM8MdqdA`):** `ArrayList` does NOT default to 16, has NO 0.75 load factor, and does NOT double!

`ArrayList` lazily allocates **`Object[10]`** on first `add()` and grows **`1.5×`** (`old + (old >> 1)`) when full. Contiguous memory gives `O(1)` lookup and strong CPU cache locality, beating `LinkedList` (24B node overhead + pointer chasing) in almost every workload. Use `ArrayDeque` for queues.

### Q36. `HashSet` vs `LinkedHashSet` vs `TreeSet` vs `TreeMap` vs `WeakHashMap`.
*(Asked in: 4okKK8kDp3Y, ARNZ5tBB_p8, 9ONr_h9YtzI, oOqSRLD2gEY, IZvhKWRl18g)*

`HashSet` wraps `HashMap` (`O(1)` unordered); `LinkedHashSet`/`LinkedHashMap` preserves insertion (or access) order; `TreeSet`/`TreeMap` uses a Red-Black Tree (`O(log n)`; **gotcha**: `compareTo() == 0` overwrites the existing value even if `!equals()`); `WeakHashMap` stores keys via `WeakReference` so GC reclaims entries once keys lose strong refs (avoid string literals!).

### Q37. LRU Cache using `LinkedHashMap` (not `LinkedHashSet`).
*(Asked in: IZvhKWRl18g)*

```java
final class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int cap;
    LruCache(int cap) { super(cap, 0.75f, true); this.cap = cap; } // true = access-order
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; }
}
```
Use **Caffeine** (W-TinyLFU) for concurrent production caches.

### Q38. `CopyOnWriteArrayList` and Fail-Fast vs Fail-Safe iterators.
*(Asked in: DuvAoRuoHOE, ARNZ5tBB_p8, IZvhKWRl18g)*

`CopyOnWriteArrayList` copies the whole array on every write under lock and iterates over an **immutable snapshot with zero locking** — ideal for read-heavy/rare-write lists (listeners), terrible for frequent writes (`O(n)` copy). **Fail-fast** (`ArrayList`/`HashMap`) checks `modCount` and throws `ConcurrentModificationException` (use `iterator.remove()` single-threaded); **fail-safe / weakly consistent** (`CopyOnWriteArrayList`, `ConcurrentHashMap`) never throws CME.

### Q39. JVM vs JRE vs JDK, JIT vs Interpreter, and Stack vs Heap vs Metaspace.
*(Asked in: 4okKK8kDp3Y, kSqg3v9Nx1o, 0FIJOLhozpk, LKtpM8MdqdA)*

JDK = JRE + tools (`javac`, `jcmd`, `jstack`); JRE = JVM + stdlib (`java.base`); HotSpot JVM is C++, **multi-threaded** (GC, C1/C2 JIT, user threads). Tiered compilation: Interpreter (fast boot) → **C1** (light JIT) → **C2** (inlining, escape analysis).
- **Stack**: per-thread frames/primitives/refs (fast LIFO pointer).
- **Heap**: objects, String Pool, and **`Class<?>` mirror objects storing static variable values**.
- **Metaspace (JDK 8+)**: native memory holding class **metadata** (correction: NOT static object values!).

### Q40. GC generations and Strong, Soft, Weak, Phantom references.
*(Asked in: DuvAoRuoHOE, 9ONr_h9YtzI, IZvhKWRl18g)*

G1GC (default 17/21) / ZGC (sub-ms pauses 21): **Eden → Survivor (S0/S1) → Old Gen** (Weak Generational Hypothesis).
- **Strong**: never collected while reachable. **Soft**: collected before OOM. **Weak**: collected next cycle once no strong ref (`WeakHashMap`, `ThreadLocalMap` keys). **Phantom**: post-finalization cleanup via `ReferenceQueue` (`get()` always `null`, used by `Cleaner`).

### Q41. Memory leaks despite GC — causes & diagnosis.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, kSqg3v9Nx1o, LKtpM8MdqdA, IZvhKWRl18g)*

Logical leaks keep objects reachable: unbounded `static` caches, uncleaned `ThreadLocal`, unclosed resources/listeners, mutable map keys, ClassLoader leaks across hot deploys. **Diagnose**: `-Xlog:gc*:file=gc.log` (rising baseline after Full GC) → `jcmd <pid> GC.heap_dump dump.hprof` → **Eclipse MAT** Dominator Tree.

### Q42. JMM, `volatile` vs `synchronized` vs `AtomicInteger`.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, JM05SR4a6wM, 9ONr_h9YtzI, kSqg3v9Nx1o, LKtpM8MdqdA, IZvhKWRl18g)*

- **`volatile`**: visibility + ordering barriers (happens-before), **NOT atomicity** (`count++` still races!).
- **`synchronized`**: mutual exclusion + visibility + ordering via monitor lock (CAS → OS mutex escalation).
- **`AtomicInteger`**: lock-free CPU CAS (`cmpxchg`) for **single-variable** ops (two separate calls are NOT atomic; use `updateAndGet`). Under extreme contention, prefer `LongAdder`.

### Q43. `synchronized` vs `ReentrantLock`.
*(Asked in: QkvWEHugQGA, JM05SR4a6wM, oOqSRLD2gEY, IZvhKWRl18g)*

`ReentrantLock` adds `tryLock(timeout)`, `lockInterruptibly()`, optional fairness, and multiple `Condition`s. Always unlock in `finally`. On Java 21 Virtual Threads, prefer `ReentrantLock` around blocking I/O to avoid carrier-thread pinning (fixed in Java 24 JEP 491).

### Q44. Process vs Thread, `wait()` vs `sleep()`, and uncaught exceptions.
*(Asked in: IZvhKWRl18g)*

Processes isolate virtual memory (IPC); threads share Heap/statics/FDs with private Stacks/PCs. `obj.wait()` **releases the monitor** (call inside `synchronized` + `while` loop against spurious wakeups); `Thread.sleep()` **keeps locks**. Uncaught exceptions terminate threads — note `ExecutorService.submit()` **swallows** them inside `Future` until `.get()`!

### Q45. Thread creation, `ExecutorService`, and `CompletableFuture` vs `Future`.
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, 9ONr_h9YtzI, 0FIJOLhozpk)*

Use explicit bounded `ThreadPoolExecutor` (never unbounded `newFixedThreadPool`/`newCachedThreadPool`) or Java 21 **Virtual Threads** (`newVirtualThreadPerTaskExecutor()`) for blocking I/O. `CompletableFuture` adds non-blocking chaining (`thenApply`/`thenCompose`/`allOf`/`exceptionally`) and manual `complete()` — always supply a dedicated I/O `Executor`.

### Q46. `ThreadLocal` leaks and cross-request corruption.
*(Asked in: kSqg3v9Nx1o, IZvhKWRl18g)*

`ThreadLocalMap` keys are weak, **values are strong**. In pooled threads, always call `threadLocal.remove()` in `finally` to prevent both memory leaks and User B reading User A's stale auth/tenant context.

### Q47. Production Deadlock: scenario, detection, prevention.
*(Asked in: 7aSxR3fZ6JQ, 9ONr_h9YtzI)*

Account 1→2 vs 2→1 circular wait. **Detect**: `jcmd <pid> Thread.print` / `jstack` (JVM prints deadlocked monitors) or DB `SHOW ENGINE INNODB STATUS` / `pg_locks`. **Prevent**: canonical lock ordering (`minId` then `maxId`), `tryLock(timeout)`, never make HTTP calls while holding locks.

### Q48. 100% CPU in production — step-by-step diagnosis.
*(Asked in: 7aSxR3fZ6JQ, 9ONr_h9YtzI)*

`top -H -p <pid>` → hex TID → match `nid=0x...` in `jstack <pid>` or capture **async-profiler / JFR CPU flame graph**. Check GC thrashing (`-Xlog:gc*`), runaway loops, ReDoS regexes, tight retry spins, or oversized thread pools thrashing context switches.

---

## Spring Core, Spring Boot & Security

### Q49. `BeanFactory` vs `ApplicationContext`, and Spring Bean vs POJO.
*(Asked in: 4okKK8kDp3Y, kSqg3v9Nx1o, IZvhKWRl18g)*

`BeanFactory` is the minimal **lazy-init** IoC container (no built-in AOP/events/i18n). `ApplicationContext` extends it with **eager singleton creation** (fail-fast), profiles, `MessageSource`, events, and `BeanPostProcessor` auto-proxying. Objects created via `new` bypass IoC and all AOP proxies (`@Transactional`, `@Async`, `@Cacheable`).

### Q50. Spring Boot startup internals & diagnosing slow startup.
*(Asked in: DuvAoRuoHOE, GUKCWVQQT04, ARNZ5tBB_p8, kSqg3v9Nx1o, IZvhKWRl18g)*

`SpringApplication.run()` builds `Environment` → creates `ApplicationContext` → scans `@ComponentScan` + `AutoConfiguration.imports` → evaluates `@Conditional*` → wires beans + AOP proxies → boots embedded Tomcat (swappable to Jetty/Undertow by excluding `spring-boot-starter-tomcat`) → runs `ApplicationRunner`/`CommandLineRunner`.
- **Slow startup**: check `/actuator/startup` (`BufferingApplicationStartup`), oversized component scans, blocking HTTP/cache calls in `@PostConstruct`, DB initial pool timeouts, and low K8s CPU CFS quotas. *(Boot wins on DX, not raw speed over vanilla Spring; use CDS or GraalVM AOT for cold starts.)*

### Q51. Spring Bean lifecycle.
*(Asked in: GUKCWVQQT04, 0FIJOLhozpk)*

`BeanDefinition` → Constructor → DI → `*Aware` → `postProcessBeforeInitialization` → `@PostConstruct` / `afterPropertiesSet()` / `initMethod` → `postProcessAfterInitialization` *(AOP proxies wrap here)* → Ready → Shutdown: `@PreDestroy` / `destroy()` *(skipped for `prototype` beans!)*.

### Q52. Auto-Configuration internals, debugging, exclusion, and custom Starter JAR.
*(Asked in: DuvAoRuoHOE, GUKCWVQQT04, ARNZ5tBB_p8, kSqg3v9Nx1o, 0FIJOLhozpk, LKtpM8MdqdA, IZvhKWRl18g)*

Reads `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (Boot 2.7+/3.x, replacing `spring.factories`) and filters via `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`.
- **Debug**: pass `--debug` (`debug=true`) or check `/actuator/conditions` for the Condition Evaluation Report.
- **Exclude/override**: `@SpringBootApplication(exclude = ...)` or declare your own `@Bean` (triggers `@ConditionalOnMissingBean` back-off).
- **Custom Starter (`QkvWEHugQGA`)**: `@AutoConfiguration` + `AutoConfiguration.imports` + `@ConfigurationProperties`, packaged as a JAR.

### Q53. `@Component` vs `@Service` vs `@Repository` (and `@Component` on an interface).
*(Asked in: 4okKK8kDp3Y, GUKCWVQQT04, kSqg3v9Nx1o, oOqSRLD2gEY, IZvhKWRl18g)*

`@Service` is purely semantic over `@Component`. **`@Repository` adds real behavior**: `PersistenceExceptionTranslationPostProcessor` translates SQL/JPA exceptions into Spring's unchecked `DataAccessException`. **`@Component` on an interface is ignored** (Spring Data repos work via generated proxy `FactoryBean`s).

### Q54. Why is `@Bean` inside `@Component` risky (Lite vs Full Mode)?
*(Asked in: kSqg3v9Nx1o)*

`@Configuration` (**Full Mode**, `proxyBeanMethods = true`) uses a CGLIB proxy so inter-bean calls return the container singleton. `@Component` (**Lite Mode**) has **no proxy**: calling `beanA()` from `beanB()` invokes raw Java and constructs a **new instance every time**.

### Q55. Constructor vs Setter vs Field Injection & why `@Autowired` fails/throws NPE.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, JM05SR4a6wM, kSqg3v9Nx1o, oOqSRLD2gEY)*

**Constructor DI (preferred)** enables `final` fields, fails fast on missing/circular deps, and allows reflection-free unit tests. Field DI hides bloat and lets `new MyController()` leave `null` fields (NPE under traffic!). `@Autowired` also fails on: multiple matching beans, missing `@ComponentScan` coverage, or **`static` fields** (silently stays `null`).

### Q56. Circular dependencies: why field injection "works" while constructor DI fails.
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, ARNZ5tBB_p8, kSqg3v9Nx1o)*

Constructor DI deadlocks (`BeanCurrentlyInCreationException`). Field/setter DI uses Spring's 3-level singleton cache to expose an early reference — **disabled by default in Boot 2.6+**. Fix by extracting shared logic into a third bean (best), or temporarily `@Lazy` / setter DI.

### Q57. `@Primary` vs `@Qualifier` (and two `@Primary` beans).
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, oOqSRLD2gEY)*

`@Primary` sets the default candidate; `@Qualifier("name")` picks explicitly (wins over `@Primary`). Two `@Primary` beans (or none without `@Qualifier`) throw **`NoUniqueBeanDefinitionException`** *(precise correction to `4okKK8kDp3Y`!)*.

### Q58. Is a Spring singleton bean truly singleton and thread-safe?
*(Asked in: kSqg3v9Nx1o, IZvhKWRl18g)*

**One instance per `ApplicationContext`** (not per JVM) and **NOT thread-safe**. Keep `@Service`/`@Controller` beans stateless; never hold per-request mutable state in instance fields.

### Q59. `@Value` vs `@ConfigurationProperties`, profiles, and secrets.
*(Asked in: 4okKK8kDp3Y, ARNZ5tBB_p8, kSqg3v9Nx1o, 0FIJOLhozpk, 9ONr_h9YtzI)*

`@Value("${app.key}")` injects one property (fails startup with `IllegalArgumentException` if missing without default `:fallback`). `@ConfigurationProperties(prefix = "app")` binds typed POJOs/`record`s with relaxed binding and `@Validated` JSR-303 checks. Activate profiles via `SPRING_PROFILES_ACTIVE`; store secrets in **env vars, K8s Secrets, or HashiCorp Vault**.

### Q60. Spring MVC request lifecycle & debugging unexpected 404 / 415 errors.
*(Asked in: DuvAoRuoHOE, QkvWEHugQGA, JM05SR4a6wM, ARNZ5tBB_p8)*

Client → Tomcat → `Filter` chain (`SecurityFilterChain`) → **`DispatcherServlet`** → `HandlerMapping` → `HandlerInterceptor` → `HandlerAdapter` + Jackson/`@Valid` → `@RestController` (`@Controller` + `@ResponseBody`, bypasses `ViewResolver`) → `@RestControllerAdvice` on error.
- **Unexpected 404**: scan path, missing `@RestController`, context path, or Boot 3 trailing-slash change.
- **415 Unsupported Media Type**: request `Content-Type` mismatches controller `consumes`.

### Q61. REST essentials: SOAP vs REST, POST/PUT/PATCH, `@RequestParam` vs `@PathVariable`, codes, validation, versioning, pagination, headers.
*(Asked in: 4okKK8kDp3Y, 7aSxR3fZ6JQ, QkvWEHugQGA, JM05SR4a6wM, ARNZ5tBB_p8, 9ONr_h9YtzI, kSqg3v9Nx1o, LKtpM8MdqdA)*

- **SOAP** (XML, WSDL, multi-protocol) vs **REST** (HTTP, JSON, stateless).
- **`POST`** (create, non-idempotent) vs **`PUT`** (full replace, idempotent) vs **`PATCH`** (partial update).
- **`@PathVariable`** (`/orders/{id}`) identifies resource; **`@RequestParam`** (`?status=PAID`) filters/paginates.
- **Codes**: `200`/`201`/`204`; `400` validation, `401` unauthenticated, `403` forbidden, `404` missing, `409` conflict, `429` rate limit; `500` server bug, `502`/`504` gateway, `503` unavailable.
- **Validation**: `@Valid` DTO → `ProblemDetail` (RFC 7807) in `@RestControllerAdvice`. **Versioning**: URI (`/v1`), header, or media type. **Pagination**: `Pageable` (use **keyset cursor** pagination instead of deep `OFFSET`!). **Headers**: metadata (`Authorization`, `Idempotency-Key`, `X-Trace-Id`, `ETag`).

### Q62. Spring Security 6+ Filter Chain, AuthN vs AuthZ, RBAC, CSRF.
*(Asked in: DuvAoRuoHOE, QkvWEHugQGA, 9ONr_h9YtzI, oOqSRLD2gEY)*

**AuthN** = identity; **AuthZ** = permissions (`hasRole`, `hasAuthority`, `@PreAuthorize` with `@EnableMethodSecurity`). `SecurityFilterChain` bean (replaces `WebSecurityConfigurerAdapter`) inserts a custom **`OncePerRequestFilter`** before `UsernamePasswordAuthenticationFilter` to validate JWT and populate `SecurityContextHolder`. Disable **CSRF** only for stateless `Authorization: Bearer` APIs (never for cookie sessions!).

### Q63. JWT, `Bearer` (RFC 6750), HS256/512 vs RS256, OAuth2, Gateway vs Service auth.
*(Asked in: 4okKK8kDp3Y, QkvWEHugQGA, 9ONr_h9YtzI, oOqSRLD2gEY)*

JWT = `Base64URL(Header).Base64URL(Payload).Signature` (signed, **NOT encrypted** — zero secrets inside payload!). **`Bearer`** (RFC 6750) signals *"grant access to whoever bears this token"*. Prefer asymmetric **RS256/ES256 + JWKS** over symmetric HS256/HS512 so resource servers only verify with the public key and cannot forge tokens. **OAuth2** is the delegation protocol; **JWT** is a token format. Validate coarsely at **API Gateway** AND re-verify at services (zero-trust).

### Q64. `@Transactional` failure modes: self-invocation, private methods, checked exceptions.
*(Asked in: 4okKK8kDp3Y, 7aSxR3fZ6JQ, QkvWEHugQGA, ARNZ5tBB_p8, 9ONr_h9YtzI, kSqg3v9Nx1o, IZvhKWRl18g)*

| Failure Mode | Root Cause | Fix |
|:---|:---|:---|
| Non-tx calling `this.txMethod()` | Bypasses JDK/CGLIB proxy — annotation ignored! | Separate `@Service` bean or `TransactionTemplate` |
| Tx calling `this.requiresNew()` | Outer tx stays active, **`REQUIRES_NEW` ignored** | Separate `@Service` bean |
| `private` / `final` / `static` | CGLIB cannot override — silently ignored | Make `public` |
| Checked exception thrown | Default rollback = `RuntimeException`/`Error` only | `rollbackFor = Exception.class` |
| Exception caught & swallowed | Proxy sees normal return and commits | Rethrow or `setRollbackOnly()` |

### Q65. Transaction Propagation levels.
*(Asked in: DuvAoRuoHOE, ARNZ5tBB_p8, 9ONr_h9YtzI, IZvhKWRl18g)*

`REQUIRED` (default: joins or creates; inner rollback marks outer `rollback-only`), `REQUIRES_NEW` (suspends outer, opens 2nd physical DB connection — **pool exhaustion risk!**), `NESTED` (JDBC savepoint), `SUPPORTS` / `NOT_SUPPORTED` / `MANDATORY` / `NEVER`.

### Q66. Logging, test slices (`@SpringBootTest`, `@WebMvcTest`, `@DataJpaTest`), and JUnit without mocks.
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, QkvWEHugQGA, JM05SR4a6wM, 9ONr_h9YtzI)*

Default **SLF4J + Logback** (exclude starter to use Log4j2); structured JSON + MDC `traceId` → Grafana Loki/ELK, metrics → Prometheus/Grafana. **`@SpringBootTest`** (full context), **`@WebMvcTest`** (web layer only), **`@DataJpaTest`** (JPA layer + auto-rollback). Pure logic (e.g., `findPrimes(start, end)`) uses plain **JUnit 5** `@ParameterizedTest` with edge cases (`<= 1`, `2`, `start > end`) — zero Spring or Mockito needed.

---

## Spring Data JPA, Hibernate & SQL / Database

### Q67. `CrudRepository` vs `PagingAndSortingRepository` vs `JpaRepository`, and `save()` vs `saveAndFlush()`.
*(Asked in: 4okKK8kDp3Y, GUKCWVQQT04, LKtpM8MdqdA)*

`JpaRepository` adds `flush()`, `saveAndFlush()`, `deleteAllInBatch()`, `getReferenceById()` atop CRUD and paging/sorting. `save()` buffers in Hibernate's L1 Persistence Context until flush/commit (except `IDENTITY` PKs, which insert immediately); `saveAndFlush()` executes SQL immediately inside the current tx (still rolled back on failure).

### Q68. Why `LAZY` default on `@OneToMany` & `LazyInitializationException`.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, QkvWEHugQGA)*

Prevents giant Cartesian joins for large child collections (**also explicitly set `@ManyToOne`/`@OneToOne` to `LAZY`**!). Accessing an uninitialized proxy after the `Session` closes (often during Jackson serialization) throws `LazyInitializationException`. Fix via `JOIN FETCH` / `@EntityGraph` / DTO projections — disable `spring.jpa.open-in-view` (OSIV starves DB pools).

### Q69. N+1 query problem & fixes.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, 9ONr_h9YtzI, oOqSRLD2gEY)*

1 query for `N` parents + `N` queries for children. Fixes: (1) **`JOIN FETCH`** *(never combine collection `JOIN FETCH` with `Pageable` — triggers in-memory paging OOM HHH90003004!)*, (2) **`@EntityGraph`**, (3) **DTO/interface projections**, (4) **`@BatchSize(size = 100)`** (`1 + N/100` `IN` queries).

### Q70. Batch inserting 10,000+ rows in Spring Data JPA.
*(Asked in: DuvAoRuoHOE)*

Set `hibernate.jdbc.batch_size=50`, `order_inserts=true`, `order_updates=true`. **Crucial gotcha: `GenerationType.IDENTITY` disables batching** — switch to **`SEQUENCE`** (`allocationSize = 50`). Call `flush(); clear();` per batch to avoid L1 OOM. For 100k+ rows, use `JdbcTemplate.batchUpdate()` or Postgres `COPY`.

### Q71. Optimistic vs Pessimistic locking.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE)*

**Optimistic** (`@Version`): adds `WHERE version = ?` — ideal for read-heavy/low-contention; throws `ObjectOptimisticLockingFailureException` on clash (retry). **Pessimistic** (`PESSIMISTIC_WRITE` → `SELECT ... FOR UPDATE`): ideal for hot inventory/wallet rows; watch for **deadlocks** and timeouts.

### Q72. Slow SQL in prod vs dev & B+Tree indexing rules.
*(Asked in: JM05SR4a6wM)*

Run **`EXPLAIN ANALYZE`** (spot `Seq Scan`, stale stats, cardinality skew, `filesort`, function wrapping like `LOWER(col)` defeating indexes). Index high-selectivity `WHERE`, `JOIN` FKs, and `ORDER BY` using **Leftmost Prefix** and **ESR** (**E**quality → **S**ort → **R**ange); avoid over-indexing write-heavy tables (write amplification + page splits).

### Q73. SQL Live Coding: Find duplicate names in `employee`.
*(Asked in: 0FIJOLhozpk)*

```sql
SELECT name, COUNT(*) AS cnt FROM employee GROUP BY name HAVING COUNT(*) > 1;
```

### Q74. Scaling DB for 1M+ users: pooling, replicas, partitioning, sharding.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE)*

Tune queries/indexes → size **HikariCP ≈ `(CPU * 2) + disk`** → add Redis caching → **read replicas** (mind lag!) → table partitioning → **horizontal sharding** by `tenant_id`/`user_id` (loses cross-shard joins/ACID, risks hot shards).

### Q75. Database-per-Service vs Shared Database.
*(Asked in: 7aSxR3fZ6JQ, kSqg3v9Nx1o)*

Shared DB couples schemas, shares lock/pool blast radius, and blocks polyglot storage. DB-per-service enforces ownership and independent scaling; replace cross-service joins/ACID with CQRS/API composition and Saga/Outbox.

### Q76. CQRS Pattern.
*(Asked in: DuvAoRuoHOE)*

Separates write store (normalized SQL enforcing invariants) from read views (denormalized Redis/Elasticsearch synced via Kafka/CDC). Worth the eventual-consistency cost only when read/write ratios or query shapes diverge sharply.

---

## Microservices, Kafka & Production Scenarios

### Q77. Monolith vs Microservices — when monolith wins.
*(Asked in: 4okKK8kDp3Y, kSqg3v9Nx1o, IZvhKWRl18g)*

Microservices add network hops, partial failures, distributed tracing/CI overhead, and no cross-service ACID. Small teams or tightly coupled low-latency flows win with a **Modular Monolith** (e.g., Amazon Prime Video cut ~90% cost by consolidating one workflow into a monolith).

### Q78. Sync vs Async inter-service communication.
*(Asked in: 4okKK8kDp3Y, DuvAoRuoHOE, JM05SR4a6wM, 9ONr_h9YtzI, 0FIJOLhozpk, IZvhKWRl18g)*

**Sync**: `RestClient` (Spring 6.1+ replacement for legacy `RestTemplate`), **OpenFeign**, or reactive **`WebClient`** when an immediate response is required. **Async**: **Kafka/RabbitMQ** for decoupled, replayable event workflows (e.g., migrating JMS → Kafka for durability and auditability).

### Q79. Cascading failure (A → B → C, C is slow) & Resilience4j patterns.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, 9ONr_h9YtzI)*

Slow C exhausts B's threads, which exhausts A's threads. Layer: (1) explicit **connect/read timeouts**, (2) **Bulkhead** (isolated thread pools/semaphores per dependency), (3) **Circuit Breaker** (`CLOSED → OPEN → HALF_OPEN` fail-fast + fallback), (4) **jittered exponential retries** *(idempotent ops only!)*, and (5) **Rate Limiter** or Kafka decoupling. Detect crashes via `/actuator/health/liveness|readiness` and open-circuit alerts.

### Q80. Saga Pattern (debit A ok, credit B fails) & Transactional Outbox.
*(Asked in: 7aSxR3fZ6JQ, DuvAoRuoHOE, 9ONr_h9YtzI, LKtpM8MdqdA)*

- **Saga**: Local ACID steps with reverse **compensating actions** (refund A) via **Choreography** (simple flows) or **Orchestration** (central state machine, easier debugging). Every step must be idempotent.
- **Transactional Outbox (fixes Dual-Write)**: Insert business row + `outbox_events` row inside **one local DB transaction**; **Debezium CDC** (or poller) relays to Kafka at-least-once; consumers deduplicate by `event_id`.

### Q81. Kafka message ordering & testing consumers.
*(Asked in: DuvAoRuoHOE, LKtpM8MdqdA)*

Kafka guarantees FIFO **per partition only** — key related messages by `orderId` (plus `enable.idempotence=true` so retries never reorder). Test via `@EmbeddedKafka` or production-parity **Testcontainers (`KafkaContainer`)**.

### Q82. Optimizing a 2,000 RPS API (DB + external HTTP call).
*(Asked in: 7aSxR3fZ6JQ, QkvWEHugQGA, 9ONr_h9YtzI)*

Caffeine + Redis caching (jittered TTLs against stampede), indexed projections, HikariCP sizing, parallelizing independent DB + HTTP calls via `CompletableFuture` (dedicated executor) or **Java 21 Virtual Threads**, circuit breaker/timeouts on external call, Kafka for non-critical side effects, and stateless horizontal scaling behind LB/HPA.

### Q83. Notification Service design & festival traffic spikes.
*(Asked in: ARNZ5tBB_p8, kSqg3v9Nx1o)*

Validate + **idempotency key** → channel-specific Kafka topics (`email`, `sms`, `push` for bulkheading) → worker pools with Strategy adapters, backoff retries + **DLQ** for poison pills, vendor rate limits. During spikes, auto-scale by consumer lag and isolate OTP priority topics from bulk marketing.

### Q84. Search feature & large file uploads (2–10 GB).
*(Asked in: 7aSxR3fZ6JQ, kSqg3v9Nx1o)*

- **Search**: Avoid SQL `LIKE '%term%'`; sync catalog via Outbox/CDC → Kafka → **Elasticsearch/OpenSearch** (inverted index, BM25, fuzzy matching).
- **2–10 GB Uploads**: **Never proxy multi-GB files through service heap!** Issue **pre-signed S3 multipart upload URLs**, let clients upload direct to S3, then trigger async virus-scan/metadata workers on S3 completion events.

### Q85. Distributed tracing, API Gateway, and "Works in Dev, Broken in Prod".
*(Asked in: DuvAoRuoHOE, ARNZ5tBB_p8, 9ONr_h9YtzI, 0FIJOLhozpk)*

Propagate W3C **`traceparent`** (`traceId`/`spanId`) via Micrometer Tracing / OpenTelemetry across HTTP & Kafka into MDC logs + Tempo/Jaeger. **API Gateway** handles routing, TLS, rate limits, and edge JWT checks. Prod-only bugs: compare data scale, indexes, pool limits, K8s CPU/RAM/PVC quotas, GC flags, and config/secret drift.

### Q86. High Availability (HA) & memory growing after every deployment.
*(Asked in: QkvWEHugQGA, kSqg3v9Nx1o)*

Stateless multi-AZ pods, liveness/readiness probes, `server.shutdown=graceful`, DB failover, multi-node Kafka/Redis, rolling/blue-green deploys. Post-deploy growth points to **ClassLoader leaks**, static caches, unclosed resources, or `ThreadLocal` leaks — inspect heap dumps and off-heap RSS (Metaspace, CodeCache, Direct Buffers, thread stacks).

### Q87. Docker vs Kubernetes, Maven/Gradle, and Git workflows.
*(Asked in: DuvAoRuoHOE, 9ONr_h9YtzI, kSqg3v9Nx1o, 0FIJOLhozpk, oOqSRLD2gEY, JM05SR4a6wM)*

- **Docker** builds immutable container images; **K8s** orchestrates scaling, self-healing, rollouts, and Secrets.
- **Maven**: `clean → compile → test → package → install → deploy`; fix dependency conflicts via `<dependencyManagement>` BOM / `<exclusions>`; parent POM centralizes versions/plugins.
- **Git**: `fetch` downloads without merging; `pull` = `fetch + merge`; `merge` preserves history; `rebase` linearizes (never on shared branches!); `squash` combines WIP commits; `stash` shelters uncommitted work; `cherry-pick` copies one commit. **Secret pushed to Git**: ① **REVOKE/ROTATE immediately**, ② scrub with `git filter-repo`, ③ add `gitleaks` CI check.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 3 Years Experience Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy

1. **State the Non-Negotiable Invariant First**: Define the correctness rule before coding (e.g., *"A `HashMap` key's hash must remain immutable"*, *"DB + Kafka requires an Outbox for atomicity"*, *"Spring AOP only fires across proxy boundaries"*).
2. **Anchor with Hardware & Capacity Numbers**: Cite real defaults — `ArrayList` `10` → `1.5×`, `HashMap` treeify `>= 8` **and** `>= 64`, `Integer` cache `-128..127`, HikariCP `(CPU * 2) + disk`, `ForkJoinPool.commonPool()` `cores - 1`.
3. **Proactively Name the Failure Mode**: Call out what breaks under load before asked — `REQUIRES_NEW` exhausting pools, `parallelStream()` starving the JVM, `IDENTITY` disabling batching, `ThreadLocal` leaking cross-request state.
4. **Close with Day-2 Observability**: Mention `EXPLAIN ANALYZE`, `jcmd Thread.print`, async-profiler flame graphs, `/actuator/startup`, `-Xlog:gc*`, and `traceId` correlation in Grafana/Loki.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional`, so why didn't it roll back in production?"
* **Junior/Mid Answer:** *"Maybe the database doesn't support transactions or we missed `@EnableTransactionManagement`."*
* **Principal Rebuttal:**
  > *"Spring Boot auto-enables transactions. The four real culprits are: (1) **Self-invocation** (`this.inner()` bypasses the proxy); (2) **`private`/`final`/`static` methods** (CGLIB can't override); (3) **Checked exceptions** (default rollback is unchecked only — add `rollbackFor = Exception.class`); and (4) **Swallowed exceptions** (proxy commits on normal return). Verify with `TRACE` logs on `TransactionInterceptor` and extract separate beans or use `TransactionTemplate`."*

#### Trap 2: "Our stream processes 50M records slowly — can we just use `.parallelStream()`?"
* **Junior/Mid Answer:** *"Yes, parallel streams run across multiple threads so they're faster on large data."*
* **Principal Rebuttal:**
  > *"Only for **CPU-bound, stateless, splittable** sources (`ArrayList`/arrays). `parallelStream()` shares the JVM-wide `ForkJoinPool.commonPool()` (`cores - 1` threads): one blocking DB/HTTP call starves every other feature sharing that pool. Use a dedicated bounded `Executor` or Java 21 Virtual Threads for I/O, and benchmark — splitting a `LinkedList` can be **slower** than a sequential loop."*

#### Trap 3: "`save(order)` and `kafkaTemplate.send(event)` are inside `@Transactional` — isn't that atomic?"
* **Junior/Mid Answer:** *"Yes, if Kafka fails, Spring rolls back the database."*
* **Principal Rebuttal:**
  > *"That's the **Dual-Write Problem**. Spring cannot un-send a Kafka message if the DB commit fails afterward or the pod crashes post-`send()`. Write `Order` and an `outbox_events` row in the **same local DB transaction** (**Transactional Outbox**), then relay via Debezium CDC at-least-once while consumers deduplicate by `event_id`."*

#### Trap 4: "`ConcurrentHashMap` is thread-safe, so `if (!map.containsKey(k)) map.put(k, v)` is safe, right?"
* **Junior/Mid Answer:** *"Yes, it uses bucket-level locking so races can't happen."*
* **Principal Rebuttal:**
  > *"Individual methods are atomic, **compound check-then-act is not**. Two threads both pass `containsKey` and overwrite each other. Use atomic `putIfAbsent`, `computeIfAbsent`, or `compute` — and never mutate another key inside `compute()` (deadlock / recursive update risk)."*

#### Trap 5: "We added `volatile` to a shared counter and it still loses counts. Why?"
* **Junior/Mid Answer:** *"CPU cache isn't flushing fast enough — increase heap."*
* **Principal Rebuttal:**
  > *"`volatile` provides **visibility and ordering barriers**, NOT **atomicity**. `count++` is read-modify-write (`ILOAD → IADD → ISTORE`), so two threads still overwrite each other. Use `AtomicInteger` (CAS) for low/moderate contention or `LongAdder` (striped counters) for extreme write load."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`ArrayList` growth** | *"Default 16, doubles at 75%."* | *"Lazy `10`, no load factor, `1.5×` via `old + (old >> 1)`; beats `LinkedList` on CPU cache lines."* |
| **`HashMap` treeify** | *"Red-Black tree at bucket size 8."* | *"Requires `bucket >= 8` **AND** `capacity >= 64` (else resizes); untreeifies at `6`."* |
| **Static vars location** | *"Stored in Metaspace."* | *"JDK 8+: metadata in Metaspace; static values & objects live on Heap inside `Class<?>` mirror."* |
| **`@Transactional` self-call** | *"Skipped because it's nested."* | *"Separates `non-tx → @Transactional` (ignored) vs `tx → REQUIRES_NEW` (outer kept, new ignored)."* |
| **JWT in microservices** | *"Use HS256 with a shared secret."* | *"Uses RS256/ES256 + JWKS so services only verify via public key; gateway + zero-trust service checks."* |
| **JPA batch inserts** | *"Call `saveAll(list)`."* | *"Enables `batch_size` + `order_inserts`, swaps `IDENTITY` → `SEQUENCE`, flushes/clears per batch."* |
| **Leaked Git secret** | *"Revert the commit."* | *"Revokes/rotates **immediately**, scrubs history via `git filter-repo`, enforces `gitleaks`."* |
| **Slow downstream C** | *"Add retries and scale pods."* | *"Timeouts, Bulkheads, Circuit Breaker, jittered idempotent retries, and Kafka decoupling."* |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
