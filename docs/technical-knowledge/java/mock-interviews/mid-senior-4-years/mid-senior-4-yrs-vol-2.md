---
id: mid-senior-4-yrs-vol-2
title: "Java & Spring Boot Mock Interviews: 4 Years Experience (Vol. 2)"
description: "Deduplicated principal-level Q&A bank synthesized from 12 real GenZ Career mock interviews (4 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 4 Years Experience (Vol. 2)

This volume synthesizes **100 deduplicated, high-signal questions** extracted from **12 real-world GenZ Career mock interviews** targeting the ~4-year Java/Spring Boot backend developer band (including one 4.8-year session). Every answer is elevated to **Principal Engineer bar** — explaining JVM bytecode, memory-model barriers, Spring proxy mechanics, database storage realities, distributed failure modes, and production-safe Java 17/21 code while correcting common misconceptions and YouTube ASR typos that surfaced during the live interviews.

> **Coverage note:** All **12 of 12** videos are now covered. Videos #2–#12 had usable English captions mined line by line; Video #1 (`LE08T9zn3js`) was subsequently recovered from its Hindi (`hi`) auto-caption track (phonetic Devanagari ASR capturing English speech) and added in the **Recovered Video Supplement** section below.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
|:---|:---|:---|:---|:---|
| 1 | [Java Spring Boot 4 Yrs Interview Experience [Don't Miss This!]]( | 4 Yrs | 37m | Tx-status race condition, `@Async` executor defaults, `Callable` vs. `Runnable`, `synchronized` block vs. method, checked exception wrapping, exception chaining, Streams vs. loops, boot startup, `@ComponentScan`, property precedence, HTTP 401/403/204 & stack-trace hiding, `persist`/`merge`/`saveOrUpdate`, Bulkhead, DB event idempotency, 10M-row SQL timeouts, OpenTelemetry tracing |
| 2 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 33m | Circular dependencies, `LazyInitializationException`, N+1, bulk JPA updates, Saga vs. 2PC, latency isolation, thread-safe LRU cache, missing number coding |
| 3 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 36m | Bean lifecycle, auto-configuration, `@Scheduled` troubleshooting, custom starter, `CompletableFuture` fan-out, `git cherry-pick`, `volatile`, memory leaks, fail-fast/safe |
| 4 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 34m | Constructor modifiers, static block order, `ConcurrentHashMap` Java 7 vs. 8, Integer cache, `NoQualifyingBeanDefinitionException`, API gateway, deadlock, `submit()` vs. `execute()`, GC generations |
| 5 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 32m | `List.remove(int)`, generics invariance, immutable config reads, `AtomicInteger`, 10k tasks/20 threads, `REQUIRES_NEW`, 50k CSV async upload, Feign timeouts, Strangler Fig DB split |
| 6 | Java Spring Boot 4 Yrs Interview Experience \| Mock Interview | 4 Yrs | 25m | `RestTemplate`/`WebClient`, CORS, high-load profiling, `Pageable`, Maven optimization, `PriorityQueue`, overloading/overriding/`main()`, `HashMap` internals, `volatile` |
| 7 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 30m | `ApplicationContext` vs. `BeanFactory`, duplicate bean names, double `@Primary`, conflicting profiles, `ResponseEntity`, Kafka vs. RabbitMQ, `git squash`, Maven lifecycles |
| 8 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 32m | Lambda/effectively final, `map`/`flatMap`, `peek`, lazy streams, `reduce`/`collect`, `Optional`, default methods, `java.time`, startup slowdown, `rollbackFor`, self-invocation, secret rotation, parent POM |
| 9 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 32m | `LinkedHashMap`, TimSort, `HashSet` internals, `TreeSet`/`Comparable`, dirty checking, `@Bean` override, Actuator/CloudWatch, ECS/Terraform/Blue-Green, Gradle vs. Maven |
| 10 | Java Spring Boot 4 Yrs Interview Experience | 4 Yrs | 30m | `new` keyword internals, object creation without constructor, `final`/`finally`/`finalize`, `ArrayList` vs. `LinkedList`, `@Qualifier` vs. `@Primary`, `private` `@Transactional`, Stream coding (3rd highest int & 3rd longest string) |
| 11 | Java Spring Boot 4.8 Yrs Interview Experience | 4.8 Yrs | 32m | Spring Security + JWT from scratch, stereotype interchangeability, Spring Data repository hierarchy, entity lifecycle callbacks, JMM/Heap/Stack, MakeMyTrip design, Amazon Prime Video monolith case study |
| 12 | Java Backend Developer Interview \| Spring Boot \| 4 Years | 4 Yrs | 41m | Mutated `HashMap` key, duplicate `orderId` locking, `ReentrantLock`, `parallelStream`, GC roots, auto-config exclusion, `saveAndFlush`, `@Version`, Redis pitfalls, ELK, search at scale, sharding, Stream sort & first non-repeating char |

---

## Core Java & OOP

### Q1. What happens internally when you create an object with `new`, and can an object be created without calling a constructor?
*(Asked in: `I8j6aM9ffuQ`)*

When the JVM executes `new MyClass(arg)`, bytecode emits `new` → `dup` → `invokespecial <init>`:
1. **Class Loading Check:** The JVM checks if `MyClass` is loaded, linked (verified, prepared, resolved), and initialized (`<clinit>`). If not, class loading runs first.
2. **Heap Allocation:** Memory is allocated in the Young Generation (Eden). In hot paths, threads use their lock-free **Thread-Local Allocation Buffer (TLAB)** for `O(1)` bump-the-pointer allocation, falling back to a CAS/synchronized slow path if TLAB is full.
3. **Zero-Initialization:** All instance fields are zeroed (`0`, `false`, `null`), and the object header (12 bytes with compressed OOPs: 8-byte Mark Word + 4-byte Klass Word) is initialized.
4. **Constructor Invocation (`<init>`):** Superclass constructors execute up to `java.lang.Object`, instance initializers run, and the constructor body executes.
5. **Reference Return:** The reference is returned on the operand stack (assigned to a local variable or field).

**Creating an object without invoking its constructor** is possible via four low-level mechanisms:
- **Java Deserialization (`ObjectInputStream.readObject()`):** Instantiates the class using the first non-`Serializable` superclass's no-arg constructor, skipping the deserialized class's own constructor.
- **`Object.clone()`:** Performs a native shallow memory copy without executing `<init>`.
- **`sun.misc.Unsafe.allocateInstance(Class<?>)`** (or `jdk.internal.misc.Unsafe`): Allocates uninitialized memory directly (used by serialization frameworks like Objenesis/Kryo).
- **`ReflectionFactory.newConstructorForSerialization()`:** Internal JDK hook used by mocking frameworks and serializers.

> **Production gotcha:** Deserialization and `clone()` bypass constructor invariants and validation logic — which is why Java `record`s (deserialized via their canonical constructor) and explicit `readObject` / `readResolve` guards exist.

---

### Q2. Can a constructor be `final`, `static`, `abstract`, or `private`?
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`)*

| Modifier | Allowed? | Why (JLS / Bytecode Reality) |
|:---|:---|:---|
| `final` | No | Constructors are never inherited or overridden, so `final` has no meaning (`javac` compile error). |
| `static` | No | Constructors initialize a newly allocated instance (`this`); `static` members belong to the class with no `this` reference. |
| `abstract` | No | An `abstract` method delegates implementation to subclasses; constructors cannot be overridden, so they can never be implemented by subclasses. |
| `private` | Yes | Prevents external instantiation. Used in **utility classes** (`Math`, `Collections`), **Singleton** classes, **static factory patterns**, and **enums** (implicitly `private`). |

---

### Q3. In what order do `static` blocks and constructors execute when creating two objects, and what happens if a `static` block throws an exception?
*(Asked in: `vsr8bxtpNxQ`)*

1. **`static` initializer block (`<clinit>`)**: Runs **exactly once** when the class is first initialized (before the first instance is created or any static member is accessed).
2. **Instance initializer block** (if present) → **Constructor (`<init>`)**: Run **once per `new` invocation**, after superclass `<init>` completes.

So for two `new Foo()` calls, the sequence is: `static block` → `instance init / constructor (obj 1)` → `instance init / constructor (obj 2)`.

If a `static` block throws an uncaught `RuntimeException`, the JVM wraps it in **`java.lang.ExceptionInInitializerError`** (an `Error`), marks the class initialization state as **erroneous**, and aborts class loading. Any subsequent attempt to reference that class in the same `ClassLoader` immediately throws **`NoClassDefFoundError`** — it will *never* retry the static block.

---

### Q4. Explain `==` vs. `.equals()` and why `Integer a = 200; Integer b = 200; a == b` returns `false` while `100` or `127` returns `true`.
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `I8j6aM9ffuQ`)*

- **`==`** compares **values** for primitives (`int`, `long`, `boolean`) and **memory reference identity** for objects.
- **`.equals()`** compares logical equality (defaults to `==` in `Object` unless overridden, as in `String`, `Integer`, `record`).

Autoboxing `Integer a = 127;` compiles to `Integer.valueOf(127)`. Per the JLS, `Integer.IntegerCache` pre-allocates and caches `Integer` instances in the range **`[-128, 127]`** (upper bound configurable via `-XX:AutoBoxCacheMax=<size>`):

```java
Integer x = 127, y = 127; // Same cached instance -> x == y is true
Integer p = 128, q = 128; // Distinct heap objects -> p == q is false
Objects.equals(p, q);     // true (null-safe logical comparison)
```

> **Trap:** Never use `==` on boxed numeric wrappers (`Integer`, `Long`, `Short`, `Byte`) in business logic — it silently passes unit tests with small IDs (`1`, `42`) and breaks in production once database IDs cross `127`.

---

### Q5. What is the difference between `int` and `Integer`, and what does `list.remove(1)` do on a `List<Integer>`?
*(Asked in: `9fiQmkRnXyA`)*

- **`int`** is a 32-bit signed primitive (4 bytes, no object header, cannot be `null`, stored directly in stack frames or object field slots).
- **`Integer`** is a heap-allocated immutable wrapper class (16 bytes with compressed OOPs: 12-byte header + 4-byte `value` field), nullable, required for Java generics (`List<Integer>`). Autoboxing/unboxing triggers hidden allocations and `NullPointerException` when unboxing `null`.

On `List<Integer>`, there are two overloaded `remove` methods:
- `E remove(int index)` — **exact primitive match!**
- `boolean remove(Object o)` — requires autoboxing `1` to `Integer.valueOf(1)`.

Java's overload resolution prioritizes exact primitive matches over boxing, so `list.remove(1)` **removes the element at index `1`**, NOT the integer value `1`. To remove the value `1`, pass `list.remove(Integer.valueOf(1))`.

---

### Q6. Why can you add a `String` to `List<Object>`, yet fail to pass `List<Integer>` to a method accepting `Collection<Number>`?
*(Asked in: `9fiQmkRnXyA`)*

- **`List<Object>.add("hi")`**: Valid because `"hi"` is a `String`, which IS-A `Object` (subtyping applies to individual *elements* inserted into a typed collection).
- **`void process(Collection<Number> c)` called with `List<Integer>`**: **Compile error**, because Java generics are **invariant**. Even though `Integer extends Number`, `List<Integer>` is *not* a subtype of `Collection<Number>`. If it were allowed, `process` could call `c.add(3.14)` (a `Double`) and corrupt the caller's `List<Integer>` with a heap-pollution `ClassCastException`.

**Fix using PECS (Producer `extends`, Consumer `super`):**
```java
double sum(Collection<? extends Number> nums) { // Read-only producer
    return nums.stream().mapToDouble(Number::doubleValue).sum();
}
```
Note: Arrays in Java are *covariant* (`Number[] arr = new Integer[5]`), which is why writing `arr[0] = 3.14` throws `ArrayStoreException` at runtime instead of failing at compile time.

---

### Q7. How do you design a truly immutable class in Java, what happens when it contains mutable fields (like `Date` or `List`), and is `String` truly immutable and thread-safe?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

A truly immutable class guarantees **no observable state mutation after construction**, giving free thread safety via the JMM's `final`-field freeze semantics (safe publication):
1. Declare the class `final` (or use a `record` / private constructor + static factories) so subclasses cannot override getters to return mutable state.
2. Make all fields `private final`.
3. Provide **no setters** or mutator methods.
4. Perform **defensive copying** on *both* input (in constructor) and output (in getters) for mutable fields (`Date`, arrays, `ArrayList`), or store unmodifiable copies via `List.copyOf()` / `Map.copyOf()`.

```java
public final class ImmutableEmployee {
    private final String id;
    private final Instant hiredAt;      // Prefer immutable java.time over Date
    private final List<String> roles;

    public ImmutableEmployee(String id, Date hiredAt, List<String> roles) {
        this.id = Objects.requireNonNull(id);
        this.hiredAt = Objects.requireNonNull(hiredAt).toInstant();
        this.roles = List.copyOf(roles); // Rejects nulls & isolates caller list
    }

    public String getId() { return id; }
    public Date getHiredAt() { return Date.from(hiredAt); } // Fresh copy if legacy API
    public List<String> getRoles() { return roles; }        // Already unmodifiable
}
```

**If a mutable field is returned directly**, any caller can mutate `emp.getRoles().add("ADMIN")` or `emp.getHiredAt().setTime(0)`, silently corrupting internal state, breaking `HashMap` key invariants, and introducing race conditions.

**Is `String` truly immutable and thread-safe?** Yes — `String` is `final`, backed by a `private final byte[] value` (since Java 9 Compact Strings with `LATIN1`/`UTF16` coder byte), exposes no mutators, and every transformation returns a new `String`. Reflection (`setAccessible(true)`) can technically bypass encapsulation on non-modular JVMs, though strong encapsulation in Java 17+ blocks reflective access into `java.base` unless `--add-opens` is explicitly passed. Its `hash` field is safely cached lazily via benign data-race semantics (JLS allows non-volatile 32-bit int reads/writes to converge identically).

---

### Q8. How does method overloading resolution work, what are the rules for overriding, and can `final` or `main()` methods be overridden or overloaded?
*(Asked in: `LsWREuK2_UI`, `I8j6aM9ffuQ`)*

**Overloading (compile-time polymorphism)** resolves in three strict phases (`javac`):
1. Exact match / primitive widening (`int` → `long` → `double`) — no boxing or varargs.
2. Autoboxing / unboxing (`int` → `Integer`) combined with widening reference conversion.
3. Varargs (`int...`) as last resort.

If two overloads match equally specifically, compilation fails with *reference to method is ambiguous*. Return type alone does **not** overload a method.

**Overriding (runtime polymorphism / dynamic dispatch via `invokevirtual`)** rules:
- Identical method name and parameter types (signature).
- Return type must be identical or **covariant** (a subtype of the parent's return type).
- Access modifier must be **equal or less restrictive** (cannot narrow `public` to `protected`).
- Cannot throw broader checked exceptions than the overridden method (may throw fewer, narrower, or any unchecked exception).
- **`final`, `private`, and `static` methods cannot be overridden.** A subclass defining the same `static` signature performs **method hiding** (resolved by *reference* type at compile time, not *object* type at runtime).

**`public static void main(String[] args)`:**
- **Can be overloaded?** Yes — e.g., `public static void main(int x)` compiles, though the JVM launcher exclusively invokes `main(String[])` (or parameterless instance `main()` in preview/modern Java 21+ JEP 445).
- **Can be overridden?** No — it is `static`, so a subclass declaration only *hides* the parent's `main`.

---

### Q9. If two packages contain classes with the same name, can both be used in the same file? And when should you use an `enum`?
*(Asked in: `LsWREuK2_UI`, `9fiQmkRnXyA`)*

**Same class name in two packages:** Yes. Import one explicitly (e.g., `import java.util.Date;`) and reference the other by its **fully qualified class name (FQCN)** (`java.sql.Date sqlDate = ...;`). Wildcard imports of both packages (`java.util.*` and `java.sql.*`) compile fine until the simple name is actually referenced, which triggers an ambiguous type error.

**`enum` in Java:** A compile-time fixed, type-safe set of singleton instances extending `java.lang.Enum<E>`. Each constant is `public static final`, constructors are implicitly `private`, and enums support fields, methods, abstract methods per constant (strategy pattern), and fast bitmask collections (`EnumSet`, `EnumMap`).

> **API tip:** Never persist `enum.ordinal()` to a database — reordering or inserting an enum constant silently corrupts historical rows. Always persist a stable `name()` or explicit domain code column (`@Enumerated(EnumType.STRING)`).

---

### Q10. Compare checked vs. unchecked exceptions, `finally` block execution guarantees, and `final` vs. `finally` vs. `finalize()`.
*(Asked in: `LsWREuK2_UI`, `I8j6aM9ffuQ`)*

- **Checked exceptions** (`IOException`, `SQLException`, subclasses of `Exception` excluding `RuntimeException`): Enforced at compile time (`try-catch` or `throws`). Intended for *recoverable* external boundary failures.
- **Unchecked exceptions** (`NullPointerException`, `IllegalArgumentException`, subclasses of `RuntimeException`): Not checked by `javac`. Intended for programming bugs or unrecoverable invariants.
- **`Error`** (`OutOfMemoryError`, `StackOverflowError`, `ExceptionInInitializerError`): Serious JVM failures applications should generally not catch.

**`finally` guarantees:** Runs whether `try` completes normally, throws, or hits `return`. Exceptions where `finally` does **not** run: `System.exit()`, JVM crash (`SIGKILL`/OOM in native code), infinite loop in `try`/`catch`, or daemon thread termination during JVM shutdown.

**`final` vs. `finally` vs. `finalize()`:**

| Keyword / Method | Purpose | Status in Java 17/21 |
|:---|:---|:---|
| `final` | Immutable variable reference, non-overridable method, non-extendable class | Core keyword |
| `finally` | Cleanup block executed after `try`/`catch` | Core keyword (prefer `try-with-resources` for `AutoCloseable`) |
| `finalize()` | Legacy pre-GC callback on `Object` | **Deprecated for removal** (JEP 421) — unpredictable timing, resurrects dead objects, adds GC pressure. Use `try-with-resources` or `java.lang.ref.Cleaner`. |

---

### Q11. What is the best way to implement a thread-safe Singleton in Java, and how can Reflection or Serialization break it?
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `nioh8cd3SOI`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

| Approach | Thread-Safe | Lazy | Reflection-Safe | Serialization-Safe | Clone-Safe |
|:---|:---|:---|:---|:---|:---|
| **Double-Checked Locking (DCL)** | Yes (with `volatile`!) | Yes | No (needs guard) | No (needs `readResolve`) | No (override `clone`) |
| **Bill Pugh Static Holder** | Yes (`<clinit>` lock) | Yes | No | No | No |
| **`enum` Singleton** | Yes (JVM guarantee) | No (on class init) | **Yes** (JVM blocks `Constructor.newInstance` on enums) | **Yes** (serialized by constant name) | **Yes** (`clone()` is `final`, throws) |

```java
// ✅ Recommended default (Josh Bloch - Effective Java)
public enum ConfigRegistry {
    INSTANCE;
    private final Map<String, String> settings = Map.of("region", "us-east-1");
    public String get(String key) { return settings.get(key); }
}

// ✅ When lazy initialization or subclassing is strictly required
public final class LazySingleton {
    private static volatile LazySingleton instance; // MUST be volatile!
    private LazySingleton() {
        if (instance != null) throw new IllegalStateException("Already instantiated");
    }
    public static LazySingleton getInstance() {
        LazySingleton local = instance; // Single volatile read on hot path
        if (local == null) {
            synchronized (LazySingleton.class) {
                local = instance;
                if (local == null) {
                    instance = local = new LazySingleton();
                }
            }
        }
        return local;
    }
}
```

**Why `volatile` is mandatory in DCL:** `instance = new LazySingleton()` is not atomic — the CPU/JIT can reorder (1) allocate memory → (2) assign reference to `instance` → (3) run constructor. Without `volatile` (`StoreStore` barrier before publishing reference), Thread B can observe a non-null `instance` pointing to a **half-constructed object**.

---

### Q12. Explain the Factory Method vs. Builder design patterns and what problem each solves.
*(Asked in: `vsr8bxtpNxQ`, `LsWREuK2_UI`, `I8j6aM9ffuQ`)*

- **Factory Method:** Decouples object *creation* from usage when callers should depend on an interface/supertype rather than concrete classes (e.g., `PaymentProcessorFactory.forProvider(type)` returning `StripeProcessor` or `AdyenProcessor`). Enables Open/Closed extensibility.
- **Builder Pattern:** Solves the **telescoping constructor anti-pattern** and mutable JavaBean setters when constructing complex immutable objects with many optional parameters (e.g., `HttpRequest.newBuilder().uri(...).timeout(...).header(...).build()`). Validates cross-field invariants atomically inside `.build()`.

---

### Q13. Why was `java.time` (JSR-310) introduced to replace `java.util.Date` and `Calendar`?
*(Asked in: `1jgBhQcIGhY`)*

Legacy `Date`/`Calendar` and `SimpleDateFormat` had severe production defects:
1. **Mutable & Not Thread-Safe:** Sharing a `SimpleDateFormat` across threads silently corrupts dates under concurrent load. `java.time.format.DateTimeFormatter` and all `java.time` types are immutable and thread-safe.
2. **Confusing Design:** Zero-indexed months (`0 = January`), year offset `1900`, `Date` representing an instant yet rendering in the JVM's default timezone.
3. **Domain Precision:** `java.time` separates machine time (`Instant`), calendar dates (`LocalDate`), wall-clock date-times (`LocalDateTime`), timezone-aware instants (`ZonedDateTime`), and fixed-offset timestamps (`OffsetDateTime`).

---

### Q14. What Java 17/21 features and coding best practices should a 4-year Spring Boot engineer apply daily?
*(Asked in: `ojVmj0OKzU0`, `I8j6aM9ffuQ`)*

- **`record` for immutable DTOs & API payloads** — eliminates Lombok boilerplate, ensures value equality, and works natively with Jackson and Spring Boot 3.
- **`sealed interface` + Pattern Matching `switch`** — exhaustive domain modeling (e.g., payment states, result types) verified at compile time.
- **Bean Validation (`@Valid`, `@NotNull`, `@NotBlank`, `@Positive`)** at controller boundaries so invalid requests fail fast with `400 Bad Request`.
- **`Optional<T>` strictly as return types** to force explicit absence handling.
- **Explicit, bounded `ExecutorService` / `CompletableFuture`** with timeouts (`orTimeout`) for concurrent I/O — or Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`) for high-concurrency blocking I/O.
- **Text blocks (`"""`)** for readable JPQL/SQL and JSON test fixtures.

---

## Java 8, Streams & Live Coding Problems

### Q15. What problem did lambda expressions solve, how do they differ from anonymous inner classes, and what are effectively final variables?
*(Asked in: `LsWREuK2_UI`, `1jgBhQcIGhY`)*

Before Java 8, passing behavior (callbacks, comparators, filters) required verbose anonymous inner classes that obscured intent. Lambdas express behavior concisely for any functional interface — **without** generating an extra `.class` file per call site. Under the hood, `javac` compiles a lambda into an **`invokedynamic`** instruction backed by `LambdaMetafactory`, which generates the functional-interface instance dynamically at runtime (and caches stateless non-capturing lambdas as singletons).

| Dimension | Lambda Expression | Anonymous Inner Class |
|:---|:---|:---|
| Bytecode / Memory | `invokedynamic` + `LambdaMetafactory` (no extra `.class` file) | Generates `Outer$1.class`; new object per site |
| `this` keyword | Refers to the **enclosing** class instance | Refers to the **anonymous class** instance |
| Target types | Only `@FunctionalInterface` (single abstract method) | Any interface (multiple methods) or abstract/concrete class |
| Instance fields / state | Cannot declare instance fields | Can hold mutable instance fields |

**Effectively final variables:** A lambda can capture a local variable only if it is `final` or **never reassigned after initialization** (effectively final). Why? Local variables live on the creating thread's **stack frame**, which disappears once the method returns. Java copies the variable's value into the lambda instance (heap) — allowing mutation would cause silent divergence between the stack variable and the lambda's copy (or thread-safety races across cores).

---

### Q16. What makes an interface a functional interface, what happens when extending another interface, and why is `@FunctionalInterface` optional yet recommended?
*(Asked in: `vsr8bxtpNxQ`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`)*

A functional interface has **exactly one abstract method (SAM)** — excluding `public` methods inherited from `java.lang.Object` (such as `equals`, `hashCode`, `toString`). It *can* declare **any number of `default` and `static` methods**.

- **Inheritance trap:** If interface `Child extends Parent` and `Parent` already has 1 abstract method, adding a *different* abstract method to `Child` makes 2 abstract methods across the inheritance chain — so `Child` is no longer a functional interface and existing lambdas fail to compile. (Redeclaring the *exact same* abstract signature still counts as 1.)
- **Why `@FunctionalInterface` is optional:** The compiler structurally recognizes any SAM interface as a valid lambda target.
- **Why it is strongly recommended:** It acts as a compile-time contract guard (like `@Override`). If a teammate later adds a second abstract method, compilation fails immediately at the interface definition rather than breaking downstream callers.

---

### Q17. Compare `Predicate`, `Function`, `Consumer`, and `Supplier`. Which fits logging an input without returning anything?
*(Asked in: `1jgBhQcIGhY`, `I8j6aM9ffuQ`)*

| Interface | Signature | Primary Stream / API Usage |
|:---|:---|:---|
| `Predicate<T>` | `boolean test(T t)` | `filter()`, `removeIf()`, `anyMatch()` |
| `Function<T, R>` | `R apply(T t)` | `map()`, `flatMap()`, `computeIfAbsent()` |
| `Consumer<T>` | `void accept(T t)` | `forEach()`, `peek()`, **logging/auditing** |
| `Supplier<T>` | `T get()` | `orElseGet()`, `Stream.generate()`, lazy factories |

*(Other core functional interfaces: `Runnable` (`() -> void`), `Callable<V>` (`() -> V throws Exception`), `BiFunction<T, U, R>`, `UnaryOperator<T>`, and primitive specializations like `IntPredicate` / `ToIntFunction<T>` to avoid boxing.)*

For a method that accepts an input, **logs it, and returns nothing**, use **`Consumer<T>`**.

---

### Q18. What are method references, and what are the four types in Java?
*(Asked in: `1jgBhQcIGhY`)*

Method references (`::`) are shorthand syntax for lambdas that simply delegate directly to an existing method or constructor:

| # | Type | Syntax | Equivalent Lambda |
|:---|:---|:---|:---|
| 1 | Static method | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| 2 | Bound instance method (specific object) | `log::info` | `msg -> log.info(msg)` |
| 3 | Unbound instance method (arbitrary object of type `T`) | `String::toUpperCase` | `s -> s.toUpperCase()` |
| 4 | Constructor reference | `ArrayList::new` | `() -> new ArrayList<>()` |

---

### Q19. Why were `default` methods added to interfaces, how is the diamond problem resolved, and why are interface `static` methods not inherited?
*(Asked in: `1jgBhQcIGhY`)*

**Purpose of `default` methods:** Introduced in Java 8 for **binary and source backward compatibility** — allowing the JDK team to add `stream()` to `Collection<E>` and `forEach()` to `Iterable<T>` without breaking millions of existing implementations worldwide. Implementing classes **can** override `default` methods normally.

**Diamond problem resolution rules** (when a class inherits conflicting `default` methods from two interfaces):
1. **Class wins over interface:** A concrete/abstract superclass method always takes priority over any interface `default` method.
2. **More specific sub-interface wins:** If interface `B extends A` overrides `A`'s default method, `B`'s version wins.
3. **Explicit override required:** If neither rule resolves the tie, compilation fails until the implementing class overrides the method and optionally calls `InterfaceA.super.foo()`.

**Why interface `static` methods are not inherited:** They belong exclusively to the defining interface namespace (called as `InterfaceName.helper()`). Because a class can implement multiple interfaces, inheriting static methods would introduce ambiguity and break encapsulation — making them utility methods scoped cleanly to the interface contract.

---

### Q20. Why was `Optional` introduced, and why should you avoid it in entity fields or method parameters?
*(Asked in: `ojVmj0OKzU0`, `1jgBhQcIGhY`)*

`Optional<T>` was introduced as a **method return type** to make the possible absence of a value explicit in the API contract, reducing accidental `NullPointerException`s and defensive null pyramids.

**Why avoid `Optional<T>` in fields and method parameters:**
- **Not `Serializable`:** JPA entities, cached DTOs, and RMI/session objects break if a field is `Optional<T>`.
- **Extra heap/GC overhead:** Allocates a wrapper object per field instead of a direct reference.
- **Awkward caller ergonomics:** Forces callers to wrap values (`foo(Optional.of(x))`) and still permits `foo(null)` — creating a *three-state* bug (`null`, `Optional.empty()`, present). Use method overloading or `@Nullable` / Bean Validation instead.
- **Performance trap:** Always prefer `opt.orElseGet(this::expensiveFallback)` over `opt.orElse(expensiveFallback())` — `orElse()` eagerly evaluates its argument *even when the `Optional` is present*.

---

### Q21. What is the difference between `map()` and `flatMap()` in Streams, and what happens if you use `map()` where `flatMap()` is required?
*(Asked in: `vsr8bxtpNxQ`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`)*

- **`map(Function<T, R>)`**: **1-to-1** transformation (`Stream<T>` → `Stream<R>`).
- **`flatMap(Function<T, Stream<R>>)`**: **1-to-many** transformation + flattening (`Stream<T>` → `Stream<R>`, collapsing nested streams/collections into one flat stream).

If you mistakenly use `map()` when transforming each element into a `List<Order>` or `Stream<Order>`, you end up with a nested **`Stream<List<Order>>`** or **`Stream<Stream<Order>>`** instead of `Stream<Order>` — forcing extra unwrapping and breaking downstream operators like `filter(Order::isPaid)`.

```java
// ✅ Flattens all customer orders into a single Stream<Order>
List<Order> allOrders = customers.stream()
    .flatMap(c -> c.orders().stream())
    .toList();
```

---

### Q22. What is lazy evaluation in Streams, does `filter()` execute without a terminal operation, and can a Stream modify the source collection?
*(Asked in: `1jgBhQcIGhY`, `Ou4PBRIqhsE`)*

Java Streams are **pull-based, lazily evaluated pipelines** composed of intermediate operations (`filter`, `map`, `flatMap`, `limit`, `peek`, `sorted`) and one terminal operation (`collect`, `toList`, `forEach`, `count`, `findFirst`, `reduce`).

- **No terminal operation = zero execution.** Calling `list.stream().filter(x -> { log.info("x={}", x); return x > 0; });` merely constructs pipeline stage descriptors — **`filter()` never runs** and nothing is logged.
- **Loop fusion & short-circuiting:** Once a terminal operation runs, elements pass *vertically* through fused stages one by one, letting `findFirst()` stop immediately upon the first match instead of filtering the entire collection. (Stateful ops like `sorted()` and `distinct()` act as barriers.)
- **Can Streams modify the original collection?** By design, **no** — Streams are non-interfering read views producing a new result. Mutating the backing collection during traversal causes `ConcurrentModificationException` or unpredictable results.

---

### Q23. What is the difference between `filter()` and `peek()`, and why should `peek()` never contain business logic?
*(Asked in: `1jgBhQcIGhY`)*

- **`filter(Predicate<T>)`** retains only elements matching a boolean predicate (changes stream cardinality).
- **`peek(Consumer<T>)`** is strictly a **debugging / observation hook** that passes every element through unchanged.

**Why `peek()` must never hold business logic:**
1. **Elision in Java 9+:** Terminal operations like `count()` can skip intermediate stateless stages whose outcome cannot affect the count (including `peek()`!), meaning your business logic literally **never executes**.
2. **Lazy execution:** Runs only for elements pulled by the terminal op (so `findFirst()` ignores remaining elements).
3. **Parallel hazards:** In `parallelStream()`, side effects inside `peek()` run concurrently across worker threads, causing race conditions and non-deterministic ordering.

---

### Q24. Compare `findFirst()` vs. `findAny()`, and `reduce()` vs. `collect()`. Which should sum salaries grouped by department?
*(Asked in: `1jgBhQcIGhY`)*

- **`findFirst()`** strictly honors **encounter order** (even in parallel streams, incurring coordination overhead to guarantee the earliest element).
- **`findAny()`** returns *any* matching element — identical to `findFirst()` in practice on sequential streams, but significantly faster in `parallelStream()` because the first thread to find a match wins immediately.
- **`reduce()`** performs **immutable reduction** — repeatedly combining elements into a new immutable value (sums, min/max, string concatenation). Using `reduce()` to accumulate into a mutable `List` or `Map` breaks parallel streams and causes `O(n²)` copying.
- **`collect()`** performs **mutable reduction** — accumulating elements into mutable containers (`ArrayList`, `HashMap`, `StringBuilder`) using thread-safe supplier/accumulator/combiner contracts.

**Summing salaries grouped by department → use `collect()`:**
```java
Map<String, BigDecimal> salaryByDept = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::department,
        Collectors.reducing(BigDecimal.ZERO, Employee::salary, BigDecimal::add)
    ));
```
*(Use `BigDecimal` — never `double` — for monetary salaries to avoid IEEE-754 rounding drift.)*

---

### Q25. Compare `stream()` vs. `parallelStream()` — when is `parallelStream()` harmful in Spring Boot?
*(Asked in: `Ou4PBRIqhsE`, `I8j6aM9ffuQ`)*

`parallelStream()` splits work via `Spliterator` across the JVM-global **`ForkJoinPool.commonPool()`** (sized to `Runtime.getRuntime().availableProcessors() - 1` by default).

**Never use `parallelStream()` when:**
1. **Blocking I/O occurs inside the pipeline** (DB queries, HTTP/Feign calls, file I/O): Blocks threads in the shared `commonPool()`, starving *every other* parallel stream and `CompletableFuture.supplyAsync()` call across the entire JVM.
2. **Dataset is small** (rule of thumb: under 10,000 elements or trivial CPU per element): Fork/join splitting and context-switching overhead dwarfs computation time.
3. **Source splits poorly**: `LinkedList`, `Stream.iterate()`, or `BufferedReader.lines()` degrade to `O(n)` sequential splitting.
4. **Shared mutable state or strict encounter ordering** is required.

Use `parallelStream()` only for large, pure **CPU-bound** tasks on array-backed sources (`ArrayList`, `int[]`, `IntStream.range`).

---

### Q26. [Live Coding] Find the missing number in an array of `n - 1` unique elements from `1..n`.
*(Asked in: `HgkTQKexPpM`)*

During the mock interview, the candidate initially proposed a boolean/marker array (`O(n)` extra space), and the interviewer suggested Gauss's sum `n(n+1)/2 - sum`. **Principal upgrade:** Gauss's sum can **overflow 32-bit `int`** when `n >= 46,341`! Use either `long` arithmetic or **bitwise XOR** (zero overflow risk, `O(n)` time, `O(1)` space):

```java
public final class MissingNumber {
    /**
     * Overflow-safe O(n) time, O(1) space using XOR cancellation (a ^ a == 0, a ^ 0 == a).
     */
    public static int findMissingXor(int[] nums, int n) {
        if (nums == null || nums.length != n - 1 || n < 1) {
            throw new IllegalArgumentException("Expected array of length n - 1 for n >= 1");
        }
        int xor = 0;
        for (int i = 1; i <= n; i++) {
            xor ^= i;
        }
        for (int num : nums) {
            xor ^= num;
        }
        return xor;
    }

    /**
     * Alternative Gauss sum using long to avoid int overflow.
     */
    public static int findMissingSum(int[] nums, int n) {
        long expected = (long) n * (n + 1) / 2;
        long actual = 0;
        for (int num : nums) {
            actual += num;
        }
        return (int) (expected - actual);
    }
}
```

---

### Q27. [Live Coding] Find the 3rd highest integer in a `List<Integer>` using the Java Stream API.
*(Asked in: `I8j6aM9ffuQ`)*

Always clarify **duplicates** (`[10, 10, 9, 8]` → is 3rd highest `8` distinct or `9` positional?) and **short lists** (`size < 3`).

```java
public static Optional<Integer> thirdHighestDistinct(List<Integer> nums) {
    if (nums == null || nums.isEmpty()) {
        return Optional.empty();
    }
    return nums.stream()
        .filter(Objects::nonNull)
        .distinct()
        .sorted(Comparator.reverseOrder())
        .skip(2)
        .findFirst();
}
```

> **Scale note:** Stream `sorted()` is `O(n log n)` time and `O(n)` memory. For massive streams where only top-`k` (`k = 3`) is needed, maintain a bounded size-`k` min-heap (`PriorityQueue<Integer>`) in `O(n log k)` = `O(n)` time and `O(1)` space.

---

### Q28. [Live Coding] Sort a `List<String>` by length, and find the 3rd longest string using the Stream API.
*(Asked in: `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

Avoid `s2.length() - s1.length()` (risk of integer overflow on general comparisons); prefer `Comparator.comparingInt(String::length)`.

```java
// 1. Sort strings ascending by length (tie-break alphabetically for determinism)
public static List<String> sortByLength(List<String> words) {
    if (words == null) return List.of();
    return words.stream()
        .filter(Objects::nonNull)
        .sorted(Comparator.comparingInt(String::length)
            .thenComparing(Comparator.naturalOrder()))
        .toList();
}

// 2. Find the 3rd longest distinct string
public static Optional<String> thirdLongest(List<String> words) {
    if (words == null) return Optional.empty();
    return words.stream()
        .filter(Objects::nonNull)
        .distinct()
        .sorted(Comparator.comparingInt(String::length).reversed()
            .thenComparing(Comparator.naturalOrder()))
        .skip(2)
        .findFirst();
}
```

*(Note: If the interviewer asks for the 3rd longest **distinct length**, group by length or map lengths first, because two strings of length 10 would otherwise occupy positions 1 and 2.)*

---

### Q29. [Live Coding] Find the first non-repeating character in a `String` (e.g., `"swiss"` → `'w'`).
*(Asked in: `Ou4PBRIqhsE`)*

Use a **`LinkedHashMap`** to preserve first-seen insertion order in two clean `O(n)` passes (`O(k)` space where `k` is unique characters, handling full Unicode code points rather than brittle ASCII-256 arrays).

```java
public static Optional<Character> firstNonRepeatingChar(String input) {
    if (input == null || input.isEmpty()) {
        return Optional.empty();
    }
    Map<Character, Integer> counts = new LinkedHashMap<>();
    for (int i = 0; i < input.length(); i++) {
        counts.merge(input.charAt(i), 1, Integer::sum);
    }
    return counts.entrySet().stream()
        .filter(e -> e.getValue() == 1)
        .map(Map.Entry::getKey)
        .findFirst();
}
```
*Stream one-liner variant:* `input.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))...` — though the `counts.merge` loop avoids extra boxing/collector overhead on hot paths. For pure BMP/non-BMP emoji support, iterate `input.codePoints()` instead of `charAt`.

---

## Collections, JVM & Concurrency

### Q30. Explain the internal working of `HashMap` in Java 7 vs. Java 8+ (load factor, collisions, treeification).
*(Asked in: `LsWREuK2_UI`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Defaults:** Initial capacity **`16`** (always a power of 2 so index calculation uses fast bitwise mask `(n - 1) & hash` instead of `%`), **load factor `0.75`** (resize threshold = `capacity * 0.75 = 12`).
- **Hash perturbation:** `(h = key.hashCode()) ^ (h >>> 16)` mixes upper bits into lower bits to reduce collisions when capacity is small.
- **Resize:** Doubles capacity (`16 → 32 → ...`) and re-places entries into either `oldIndex` or `oldIndex + oldCap` based on a single bit check.

| Aspect | Java 7 | Java 8+ |
|:---|:---|:---|
| Collision structure | Singly-linked list (head insertion) | Linked list → **Red-Black Tree** (`TreeNode`) |
| Treeification condition | Never | Bin size `>= 8` (`TREEIFY_THRESHOLD`) **AND** table length `>= 64` (`MIN_TREEIFY_CAPACITY`); otherwise resizes first |
| Untreeify threshold | N/A | Shrinks back to linked list at bin size `<= 6` (hysteresis prevents thrashing) |
| Worst-case lookup (DoS hash collision) | `O(n)` | `O(log n)` |
| Resize insertion order | Head insertion (caused **infinite loops** under concurrent resize!) | Tail insertion (preserves order, avoids cycle — still **not** thread-safe!) |

> **Why threshold 8?** Under well-distributed hashes, bucket occupancy follows a Poisson distribution (λ = 0.5): probability of 8 nodes in one bucket is 6 × 10⁻⁸, so treeification fires almost exclusively on poor `hashCode()` implementations or HashDoS attacks.

---

### Q31. Why must equal objects share the same `hashCode()`, why does `HashMap` call `hashCode()` first, and what happens if `equals()` is overridden without `hashCode()` or two unequal keys collide?
*(Asked in: `HgkTQKexPpM`, `LsWREuK2_UI`, `GzfzCuUhjqY`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Why `hashCode()` runs first:** It computes the bucket array index in `O(1)`, narrowing the search from `N` entries down to typically `0–1` entries. Only entries inside that bucket are compared via `equals()` (checking `e.hash == hash && (e.key == key || key.equals(e.key))`).
- **Overriding `equals()` without `hashCode()`:** Two logically equal keys inherit distinct `Object.hashCode()` values, route to **different buckets**, and produce silent production bugs: `map.get(equalKey)` returns `null`, `map.put(equalKey, v2)` inserts a **duplicate entry**, and `set.contains(equalKey)` returns `false`.
- **Two unequal keys with the same `hashCode()` (hash collision):** *Correcting a slip from mock interview `GzfzCuUhjqY`:* The existing value is **NOT overwritten!** Because `equals()` returns `false`, `HashMap` appends the second key-value node into the same bucket's linked list (or Red-Black tree). Only when `equals()` returns `true` is the value replaced.

---

### Q32. Why does a `HashMap` suddenly "stop finding" keys in production when mutable/non-final fields are used as keys?
*(Asked in: `HgkTQKexPpM`, `LsWREuK2_UI`, `GzfzCuUhjqY`, `Ou4PBRIqhsE`)*

If a key object's field involved in `hashCode()`/`equals()` is mutated **after** `map.put(key, val)`:
1. The entry remains physically parked in **bucket `A`** (computed from the old hash).
2. Calling `map.get(key)` or `map.remove(key)` recomputes the hash from the *new* state, searches **bucket `B`**, and returns `null` / `false`.
3. Even worse, the entry stays **unreachable yet strongly referenced** inside bucket `A`, causing a **silent memory leak** until the entire map is discarded or resized (which happens to rehash it into bucket `B`, making it magically reappear!).

**Rule:** Always use immutable types (`String`, `UUID`, `Integer`, Java `record`) with strictly `private final` fields as `HashMap`/`HashSet` keys.

---

### Q33. How does `HashSet` work internally, and what happens when adding duplicates without overriding `equals()`/`hashCode()`?
*(Asked in: `GzfzCuUhjqY`)*

`HashSet<E>` is a thin facade wrapping a **`HashMap<E, Object>`**:
- Every element added via `set.add(e)` is stored as a **key** in the backing `HashMap`.
- Every **value** points to the exact same dummy constant sentinel: `private static final Object PRESENT = new Object();` (`map.put(e, PRESENT) == null`).

If you add two logically identical custom objects without overriding `equals()` and `hashCode()`, `Object.equals()` falls back to reference identity (`==`), so **`HashSet` treats them as distinct and stores duplicates**.

---

### Q34. Compare `LinkedHashMap`, `TreeMap`, and `TreeSet`. How does `TreeSet` detect duplicates, and can it contain `null`?
*(Asked in: `GzfzCuUhjqY`)*

| Collection | Ordering Guarantee | Backing Structure | Time (`get`/`put`) | `null` Keys/Elements | Duplicate Rule |
|:---|:---|:---|:---|:---|:---|
| `HashMap` | None | Hash table + list/RB-tree | `O(1)` avg | 1 `null` key | `hashCode()` + `equals()` |
| `LinkedHashMap` | Insertion order (or LRU access order) | Hash table + doubly-linked list | `O(1)` avg | 1 `null` key | `hashCode()` + `equals()` |
| `TreeMap` / `TreeSet` | Sorted (natural or `Comparator`) | **Red-Black Tree** | `O(log n)` | **No** (`NullPointerException`) | `compareTo() == 0` / `compare() == 0` (ignores `hashCode()`!) |

**Can `TreeSet` contain `null`?** No — sorting requires comparing elements (`a.compareTo(b)`), so adding `null` throws `NullPointerException` (and custom comparators must explicitly handle `null` via `Comparator.nullsFirst(...)`). *(Pre-Java 7 allowed a single `null` as the very first element in an empty `TreeSet` by skipping comparison; Java 7+ throws `NullPointerException` immediately.)*

---

### Q35. Compare `ArrayList` vs. `LinkedList`, and how does `Collections.sort()` work internally?
*(Asked in: `GzfzCuUhjqY`, `I8j6aM9ffuQ`)*

- **`ArrayList`** (contiguous `Object[]`, grows by `1.5x` via `oldCapacity + (oldCapacity >> 1)`): `O(1)` random access, amortized `O(1)` append, `O(n)` middle insert/delete (`System.arraycopy`). **Far faster in real workloads** due to CPU **L1/L2 cache-line locality** (64-byte contiguous fetches) and low memory overhead.
- **`LinkedList`** (doubly-linked `Node<E>` with `prev`, `item`, `next` = 24+ bytes overhead per node): `O(n)` random access (pointer chasing causes CPU cache misses on every hop), `O(1)` insert/remove *only if you already hold the iterator node*. In modern Java, **`ArrayDeque`** beats `LinkedList` for both stacks and queues.

**How `Collections.sort(list)` works internally:** Calls `list.sort(null)`, which copies elements into an `Object[]` via `toArray()`, runs **TimSort** (hybrid merge sort + insertion sort, `O(n log n)` worst case, `O(n)` on already-sorted runs, **stable**), and writes sorted references back via `ListIterator`.

---

### Q36. How does `PriorityQueue` work internally, and when should you choose it over a normal FIFO queue?
*(Asked in: `LsWREuK2_UI`)*

*(Correcting the interview answer where the candidate confused `PriorityQueue` with OS thread priorities 1–10 and called `LinkedList` thread-safe:)*

- **`PriorityQueue<E>`** is backed by an **array-based binary min-heap** (`Object[] queue`, not linked nodes, **not thread-safe**). Parent at `i`, children at `2i+1` and `2i+2`.
- **Complexity:** `peek()` is `O(1)`; `offer()` and `poll()` are `O(log n)` (sift-up / sift-down); `remove(Object)` is `O(n)`. Iteration order is **not** guaranteed sorted — only `poll()` drains in priority order!
- **Ordering:** Elements must implement `Comparable` or pass a `Comparator`. Rejects `null`.
- **Use over FIFO queue (`ArrayDeque`)** for top-`k` queries, Dijkstra's shortest path, job schedulers by urgency/deadline, and merging `k` sorted streams. For concurrent access, use **`PriorityBlockingQueue`**.

---

### Q37. Compare `Comparable` vs. `Comparator`, multiple natural orderings, and what happens if `compareTo()` returns `0` for two distinct objects.
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `LsWREuK2_UI`, `GzfzCuUhjqY`)*

| Aspect | `Comparable<T>` (`java.lang`) | `Comparator<T>` (`java.util`) |
|:---|:---|:---|
| Method | `int compareTo(T other)` | `int compare(T o1, T o2)` |
| Location | Inside the domain class itself | Separate external strategy / lambda |
| Count per class | **Exactly one** natural ordering | **Unlimited** (e.g., by salary, by name, by hire date) |
| Typical use | Intrinsic order (`String`, `LocalDate`, `BigDecimal`) | Multiple/ad-hoc sort orders or third-party classes you cannot modify |

```java
// Sorting Employees by salary descending, tie-breaking by ID
employees.sort(Comparator.comparing(Employee::salary).reversed()
    .thenComparing(Employee::id));
```

**What if `compareTo()` returns `0` for two objects where `equals()` is `false`?** (e.g., `new BigDecimal("2.0")` vs. `new BigDecimal("2.00")`): Sorted collections (`TreeSet`, `TreeMap`) treat them as **duplicates** and silently drop/overwrite the second object because they compare strictly via `compareTo() == 0`, breaking the general `Set`/`Map` contract defined in terms of `equals()`.

---

### Q38. Explain fail-fast vs. fail-safe (weakly consistent) iterators.
*(Asked in: `ojVmj0OKzU0`, `GzfzCuUhjqY`)*

- **Fail-fast** (`ArrayList`, `HashMap`, `HashSet`): Tracks a structural modification counter `modCount`. Creating an iterator snapshots `expectedModCount = modCount`. Every `next()` / `remove()` asserts `modCount == expectedModCount`; any structural modification outside the iterator throws **`ConcurrentModificationException`** on a *best-effort* basis (never rely on it for thread safety — `modCount` is not `volatile`!).
- **Fail-safe / Weakly consistent** (`ConcurrentHashMap`, `CopyOnWriteArrayList`):
  - `CopyOnWriteArrayList` creates an immutable **snapshot copy** of the underlying array on every write (`O(n)` write cost, `O(1)` lock-free reads — ideal for listener lists). Its iterator sees the snapshot at creation time and never throws `ConcurrentModificationException`.
  - `ConcurrentHashMap` iterators are **weakly consistent**: they operate directly on the live table without copying, never throw `ConcurrentModificationException`, reflect some (not necessarily all) concurrent updates made after creation, and never return elements twice.

---

### Q39. Why is `HashMap` unsafe in multithreading, how does `ConcurrentHashMap` evolve from Java 7 to Java 8+, and when would you still choose `Collections.synchronizedMap()`?
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `LsWREuK2_UI`, `GzfzCuUhjqY`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`)*

`HashMap` performs **non-atomic compound operations** (`size++`, check-then-insert, rehashing) with zero memory barriers, leading to **lost updates**, **corrupted counts**, **visibility failures**, and in Java 7 **infinite loops / 100% CPU hangs** during concurrent resize.

**`ConcurrentHashMap` Evolution:**
- **Java 7:** Partitioned into **16 `Segment`s** extending `ReentrantLock` — max concurrency fixed at `16` concurrent writers, higher memory footprint per segment.
- **Java 8+:** Eliminated `Segment`s completely. Uses a flat `Node<K,V>[]` table:
  - **Reads (`get()`):** Completely **lock-free** using `volatile` reads on `table` and `Node.val` / `Node.next`.
  - **Writes (`put()`):** Uses **CAS (`compareAndSwap`)** when inserting into an empty bucket; acquires **`synchronized` only on the single bucket's head node** on collision, allowing concurrency proportional to table capacity.
  - **Size tracking:** Uses striped `CounterCell[]` (like `LongAdder`) to avoid single-cache-line contention.
  - **Null policy:** Rejects both `null` keys and `null` values (prevents ambiguity between "absent" and "mapped to `null`" in non-atomic `containsKey` + `get` checks).

**When to choose `Collections.synchronizedMap(map)` over `ConcurrentHashMap`:**
1. When you **must allow `null` keys/values** (rare — prefer redesigning).
2. When you need **strict map-wide atomic compound transactions** or strongly consistent iteration across multiple keys using an explicit `synchronized (syncMap) { ... }` monitor — `ConcurrentHashMap` intentionally does *not* expose a whole-map lock. *(Remember: compound calls like `if (!map.containsKey(k)) map.put(k, v)` are still broken on both unless using `computeIfAbsent` or holding the `syncMap` lock!)*

---

### Q40. How do you implement a thread-safe LRU cache in Java?
*(Asked in: `HgkTQKexPpM`)*

*(Correcting the interview phrasing: do NOT "wrap `LinkedHashMap` inside `ConcurrentHashMap`" — that breaks access-order atomicity. Either guard `LinkedHashMap(accessOrder = true)` with a single `ReentrantLock` / `synchronized` wrapper, or for high read concurrency use a Caffeine-style segmented/ring-buffer W-TinyLFU cache.)*

```java
public final class ThreadSafeLruCache<K, V> {
    private final int maxCapacity;
    private final LinkedHashMap<K, V> cache;
    private final ReentrantLock lock = new ReentrantLock(); // Avoids virtual-thread pinning

    public ThreadSafeLruCache(int maxCapacity) {
        if (maxCapacity <= 0) throw new IllegalArgumentException("Capacity must be > 0");
        this.maxCapacity = maxCapacity;
        // accessOrder = true moves accessed entries to tail; eldest is at head
        this.cache = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > ThreadSafeLruCache.this.maxCapacity;
            }
        };
    }

    public V get(K key) {
        lock.lock(); // Must hold exclusive lock! Even get() mutates access-order list
        try {
            return cache.get(key);
        } finally {
            lock.unlock();
        }
    }

    public void put(K key, V value) {
        lock.lock();
        try {
            cache.put(key, value);
        } finally {
            lock.unlock();
        }
    }
}
```
> **Subtle trap:** `ReentrantReadWriteLock` fails here because `LinkedHashMap.get()` with `accessOrder = true` **mutates** the doubly-linked list on every read — using a read lock causes silent list corruption! In production Java, prefer **Caffeine** (near-optimal hit ratio, lock-free reads via buffered ring updates, TTL/size eviction, metrics).

---

### Q41. Explain the Java Memory Model (JMM) and Heap vs. Stack vs. Metaspace (including where `static` fields live).
*(Asked in: `qVR3aNgNPfo`)*

*(Correcting the interview misconception that "`static` variables and methods live in the heap":)*

| Runtime Data Area | Scope | What Lives Here |
|:---|:---|:---|
| **JVM Stack** | Per-thread | Stack frames, local primitives, object *references*, operand stack, return addresses. Throws `StackOverflowError`. |
| **Heap** | Shared | **All object instances**, arrays, String Constant Pool (moved from PermGen in Java 7), and since Java 8 **`static` fields** (stored inside each class's `java.lang.Class` mirror object on the heap!). Throws `OutOfMemoryError: Java heap space`. |
| **Metaspace** (native OS memory) | Shared | Class metadata, method bytecode, runtime constant pool, JIT code metadata (replaced PermGen in Java 8). Throws `OutOfMemoryError: Metaspace`. |
| **PC Register / Native Method Stack** | Per-thread | Current bytecode instruction address and JNI frame state. |

**JMM (Java Memory Model)** defines formal **happens-before** rules guaranteeing when writes by one thread become visible to reads by another across CPU store buffers, L1/L2 caches, and JIT/CPU reordering: program order, monitor lock (`unlock` → subsequent `lock`), `volatile` (`write` → subsequent `read`), `Thread.start()`, `Thread.join()`, and transitivity.

---

### Q42. How does Garbage Collection work (GC Roots, reference types), and what are Minor GC, Major GC, and Full GC?
*(Asked in: `vsr8bxtpNxQ`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

Modern JVMs use **tracing reachability GC** (not reference counting, which fails on cyclic references). Starting from **GC Roots** (active stack frame references, `static` references, JNI global references, active threads, monitor-held objects), the GC traces live objects; anything unreachable is eligible for collection.

**Reference strengths:** `Strong` (never collected while reachable) → `SoftReference` (collected under memory pressure) → `WeakReference` (collected on next GC cycle — e.g., `WeakHashMap`, `ThreadLocalMap` keys) → `PhantomReference` (post-mortem cleanup via `ReferenceQueue`, powering `Cleaner`).

| Event | Space Collected | Typical Pause & Cause |
|:---|:---|:---|
| **Minor GC** | Young Gen (**Eden + Survivor S0/S1**) | Fast (usually single-digit ms); triggered when Eden fills. Survivors copy & increment age; promoted to Old Gen after tenuring threshold (default max 15). |
| **Major GC** | **Old / Tenured Gen** | Longer (or mostly concurrent in G1/ZGC); triggered as Old Gen occupancy climbs. |
| **Full GC** | **Entire Heap (Young + Old) + Metaspace** | Longest STW pause; triggered by allocation failure, humongous fragmentation, `System.gc()`, or Metaspace exhaustion. |

*(Modern collectors: **G1 GC** is default — region-based with `-XX:MaxGCPauseMillis`; **Generational ZGC** achieves sub-ms pauses via colored pointers and load barriers on multi-GB heaps.)*

---

### Q43. How do you diagnose memory leaks and OOM errors in long-running Java applications?
*(Asked in: `ojVmj0OKzU0`, `qVR3aNgNPfo`)*

1. **Always enable automatic heap dump on OOM** in JVM flags: `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/` and GC logging `-Xlog:gc*:file=/logs/gc.log:time,uptime,level,tags`.
2. **Observe live symptoms:** Sawtooth Old Gen baseline rising steadily *after* every Full GC (classic leak), rising GC CPU%, allocation stalls, or `Metaspace` climb (dynamic classloader leaks).
3. **Capture & inspect:** Grab live heap dump (`jcmd <pid> GC.heap_dump heap.hprof` — note this triggers an STW pause, so drain pod traffic first!), open in **Eclipse MAT** or **VisualVM**, inspect **Dominator Tree** and **Leak Suspects Report**, and trace *GC Root retention paths*.
4. **Continuous low-overhead profiling:** Use **JDK Flight Recorder (JFR)** + **JDK Mission Control (JMC)** or **async-profiler** (`alloc` mode) to pinpoint allocation hot spots in production with under 1–2% overhead.
5. **Common Java leak culprits:** Unbounded static `Map`/caches, unclosed `InputStream`/DB connections, `ThreadLocal` values missing `.remove()` in Tomcat pools, mutable `HashMap` keys, listeners never deregistered.

---

### Q44. Compare Process vs. Thread, `wait()` vs. `sleep()` vs. `join()`, and whether a terminated thread can be restarted.
*(Asked in: `HgkTQKexPpM`, `9fiQmkRnXyA`, `I8j6aM9ffuQ`)*

- **Process** owns isolated virtual address space, file descriptors, and OS resources. **Thread** shares the parent process's heap/code/open files with its own stack and PC register — lighter context switching, but requires synchronization on shared mutable memory.

| Method | Class | Releases Monitor Lock? | Wakes Up Via |
|:---|:---|:---|:---|
| `obj.wait(timeout)` | `Object` | **Yes** (must hold `synchronized(obj)` or throws `IllegalMonitorStateException`) | `notify()`, `notifyAll()`, timeout, or interrupt |
| `Thread.sleep(ms)` | `Thread` | **No** (holds all locks!) | Timer expiry or interrupt |
| `t.join(timeout)` | `Thread` | Releases only `t`'s internal join monitor, **not** any user locks held by caller | Thread `t` terminates, timeout, or interrupt |

**Can you restart a terminated thread (`t.start()` a second time)?** **No** — once a thread exits `RUNNABLE` into `TERMINATED`, calling `start()` again throws **`IllegalThreadStateException`**. Submit repeatable work to an `ExecutorService` instead of managing raw `Thread` lifecycles.

---

### Q45. Why does `volatile` NOT guarantee atomicity? Compare `volatile`, `synchronized`, `ReentrantLock`, and `AtomicInteger` / `LongAdder`.
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `LsWREuK2_UI`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

`volatile` guarantees **cross-thread visibility** and **prevents instruction reordering** (emitting JMM barriers: `LoadLoad`/`LoadStore` after volatile reads, `StoreStore`/`StoreLoad` around volatile writes). It gives **zero atomicity** for compound read-modify-write ops like `count++` (`getfield` → `iadd` → `putfield`): two threads both read `5`, both compute `6`, and one write is lost.

| Mechanism | Visibility | Atomicity | Lock-Free? | Unique Strengths / Trade-offs |
|:---|:---|:---|:---|:---|
| `volatile` | Yes | Only single read/write (64-bit safe) | Yes | Status flags, DCL reference publishing |
| `AtomicInteger` / `AtomicLong` | Yes | Yes (hardware CAS) | Yes | Single-variable counters under low/medium contention; watch ABA (`AtomicStampedReference`) |
| `LongAdder` | Yes | Eventual exact (`sum()`) | Yes | Striped cell array; **far higher throughput** under heavy write contention |
| `synchronized` | Yes | Yes | No (OS mutex on contention) | Simple, JVM-managed release; **pins Virtual Threads** in Java 21 during blocking I/O |
| `ReentrantLock` | Yes | Yes | No | `tryLock(timeout)`, interruptible locking, fairness flag, multiple `Condition` queues, **Virtual-Thread-friendly** |

---

### Q46. When do you NOT need synchronization for configuration state read concurrently by multiple threads?
*(Asked in: `9fiQmkRnXyA`)*

If a configuration object is loaded **once at startup**, is **strictly immutable** (all fields `final`, unmodifiable collections), and is **safely published** (via Spring singleton bean initialization, `static final` field, or `volatile` reference), **zero locking is needed** on reads — multiple threads read freely from CPU L1 caches with zero contention.

> **When you *do* need care:** If the config supports live hot-reload, swap the entire immutable snapshot object atomically via an `AtomicReference<AppConfig>` or `volatile AppConfig` reference — never mutate fields inside the live config map in place.

---

### Q47. How do you safely share a counter across 100 threads, and how do you prevent multiple threads/pods from processing the same `orderId`?
*(Asked in: `vsr8bxtpNxQ`, `Ou4PBRIqhsE`)*

**100-thread counter (single JVM):**
- Exact instant reads under moderate contention: `AtomicLong.incrementAndGet()`.
- High-throughput write-heavy metrics: `LongAdder.increment()` (striped cells eliminate cache-line bouncing).
- Compound invariant (e.g., check cap + increment): `synchronized` / `ReentrantLock` or `AtomicLong.updateAndGet(...)`.

**Preventing duplicate `orderId` processing (multi-thread AND multi-pod!):**
- **In-memory only (single pod):** `ConcurrentHashMap.putIfAbsent(orderId, IN_FLIGHT)` — **fails** as soon as you scale horizontally to 2+ pods behind a load balancer!
- **Production multi-pod solution (defense in depth):**
  1. **Authoritative DB guard:** `UNIQUE` constraint on `(order_id)` in PostgreSQL/MySQL or atomic status transition `UPDATE orders SET status = 'PROCESSING' WHERE id = ? AND status = 'PENDING'` (check `rowsAffected == 1`).
  2. **Optional fast-path distributed lock:** Redis `SET lock:order:{id} {token} NX PX 30000` (with Lua compare-and-delete on unlock) to shed duplicate traffic before hitting SQL — **never rely solely on Redis** for financial correctness because GC pauses or failovers break mutual exclusion without fencing tokens.

---

### Q48. What is a deadlock, how does it occur, and how do you prevent or resolve it?
*(Asked in: `vsr8bxtpNxQ`)*

A deadlock occurs when all four **Coffman conditions** hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, (4) Circular Wait (e.g., Thread A holds `Lock1` waiting for `Lock2` while Thread B holds `Lock2` waiting for `Lock1` — or two SQL transactions locking rows in opposite order).

**Prevention strategies:**
- **Global lock ordering (breaks Circular Wait):** Always acquire locks in a deterministic canonical order (e.g., sort account IDs: lock `min(fromId, toId)` then `max(fromId, toId)`).
- **Timed `tryLock(timeout)` (breaks Hold and Wait):** Back off and retry with jitter if lock acquisition times out.
- **Keep critical sections tiny:** Never call external HTTP/DB I/O while holding an in-memory lock.
- **Diagnosis in prod:** Capture thread dump via `jcmd <pid> Thread.print` or `jstack <pid>` — JVM automatically prints *"Found one Java-level deadlock"* with exact thread stacks and monitor IDs.

---

### Q49. Compare `ExecutorService.execute()` vs. `submit()`, thread pool factories, and when multithreading hurts.
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `Ou4PBRIqhsE`)*

| Method | Interface | Return Type | Uncaught Exception Behavior |
|:---|:---|:---|:---|
| `execute(Runnable)` | `Executor` | `void` | Immediately propagates to the thread's `UncaughtExceptionHandler` (terminates worker; pool replaces it) |
| `submit(Runnable / Callable)` | `ExecutorService` | `Future<T>` | **Swallowed inside `Future`!** Only surfaces when caller invokes `future.get()` (wrapped in `ExecutionException`) — silent failure trap if caller drops the `Future`! |

**`Executors` factory traps:**
- `newFixedThreadPool(n)` uses an **unbounded** `LinkedBlockingQueue` → `OutOfMemoryError: Java heap space` under traffic spikes.
- `newCachedThreadPool()` spawns **unbounded** OS threads → `OutOfMemoryError: unable to create new native thread`.
- **Production rule:** Construct `ThreadPoolExecutor` directly with explicit `corePoolSize`, `maximumPoolSize`, `ArrayBlockingQueue(capacity)`, named `ThreadFactory`, and explicit `RejectedExecutionHandler` (`AbortPolicy` with HTTP `429`/`503` + metrics, or `CallerRunsPolicy` for backpressure). Always shut down gracefully (`shutdown()` → `awaitTermination()`).

**When multithreading hurts:** Strictly sequential/dependent pipelines, tiny CPU tasks (thread scheduling + context-switch overhead exceeds work), shared contended locks (Amdahl's Law), or hitting a single bottlenecked DB pool where extra threads only inflate queue wait time.

---

### Q50. How do you process 10,000 independent tasks while capping concurrency at 20 active tasks at a time?
*(Asked in: `9fiQmkRnXyA`)*

**Classic platform-thread approach (bounded queue + backpressure, NOT unbounded `Executors.newFixedThreadPool(20)`!):**

```java
ExecutorService executor = new ThreadPoolExecutor(
    20, 20, 0L, TimeUnit.MILLISECONDS,
    new ArrayBlockingQueue<>(500),
    Thread.ofPlatform().name("worker-", 0).factory(),
    new ThreadPoolExecutor.CallerRunsPolicy() // Applies backpressure instead of OOM
);
try {
    List<CompletableFuture<Result>> futures = tasks.stream()
        .map(task -> CompletableFuture.supplyAsync(() -> process(task), executor))
        .toList();
    CompletableFuture.allOf(futures.toArray(CompletableFuture[]::new)).join();
} finally {
    executor.shutdown();
    executor.awaitTermination(30, TimeUnit.SECONDS);
}
```

**Java 21 Virtual Threads upgrade:** For I/O-bound tasks, use `Executors.newVirtualThreadPerTaskExecutor()` gated by a **`Semaphore(20)`** so you keep lightweight task concurrency while strictly bounding pressure on downstream APIs/databases.

---

## Spring Core, Spring Boot & Security

### Q51. How does Spring Boot differ from the core Spring Framework, and how does auto-configuration work internally?
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

The **Spring Framework** provides core IoC, DI, AOP, MVC, and Transaction abstractions — requiring manual XML or Java config for servlet containers, `DataSource`, Jackson, logging, and compatible library versions. **Spring Boot** adds opinionated convention-over-configuration: curated **starter BOMs**, **embedded servlet containers** (Tomcat/Jetty/Undertow), **production Actuator** endpoints, and **auto-configuration**.

**How auto-configuration works under the hood:**
1. `@SpringBootApplication` is a meta-annotation combining `@SpringBootConfiguration`, `@ComponentScan`, and `@EnableAutoConfiguration`.
2. `@EnableAutoConfiguration` imports `AutoConfigurationImportSelector`, which loads candidate auto-configuration class names from:
   - **Spring Boot 3.x:** `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`
   - **Spring Boot 2.x (legacy):** `META-INF/spring.factories` (`EnableAutoConfiguration` key)
3. Each candidate class is filtered dynamically by **`@Conditional*`** annotations (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnWebApplication`). Only matching configurations register beans into the `ApplicationContext`.
4. **Debug tip:** Start the app with `--debug` to print the complete `CONDITIONS EVALUATION REPORT` (positive vs. negative matches).

---

### Q52. Compare `BeanFactory` vs. `ApplicationContext`, and explain the difference between a Spring bean and a regular Java object.
*(Asked in: `nioh8cd3SOI`, `I8j6aM9ffuQ`)*

| Dimension | `BeanFactory` | `ApplicationContext` (extends `BeanFactory`) |
|:---|:---|:---|
| Singleton instantiation | **Lazy** (on first `getBean()`) | **Eager** at startup (fails fast on wiring errors!) |
| Enterprise features | Core DI only | Events (`ApplicationEvent`), i18n (`MessageSource`), `Environment`/Profiles, automatic `BeanPostProcessor` & AOP registration, resource loading |
| When to use | Severely memory-constrained embedded tooling | Virtually all Spring / Spring Boot apps |

A **Spring bean** is an object whose creation, dependency wiring, lifecycle callbacks, AOP proxying (for `@Transactional`, `@Async`, `@Cacheable`), and destruction are managed by the IoC container. A **regular Java object** (`new Foo()`) has no container visibility — placing `@Autowired` or `@Transactional` inside it does **nothing** silently!

---

### Q53. Walk through the complete Spring Bean lifecycle internally (from instantiation to destruction).
*(Asked in: `ojVmj0OKzU0`, `nioh8cd3SOI`, `I8j6aM9ffuQ`)*

1. **Metadata Loading & `BeanFactoryPostProcessor`:** Spring parses `@Component`/`@Bean` definitions into `BeanDefinition` objects; `BeanFactoryPostProcessor`s (e.g., resolving `${...}` placeholders) run *before* any bean is instantiated.
2. **Instantiation:** Calls the bean constructor (via reflection) or `@Bean` factory method.
3. **Populate Properties (DI):** Injects dependencies (`@Autowired` constructor/setter/field, `@Value`).
4. **`Aware` Interfaces:** Invokes `BeanNameAware`, `BeanFactoryAware`, `ApplicationContextAware`.
5. **`BeanPostProcessor.postProcessBeforeInitialization()`:** Runs pre-init hooks (e.g., `CommonAnnotationBeanPostProcessor` triggering `@PostConstruct`).
6. **Initialization Callbacks:** `@PostConstruct` → `InitializingBean.afterPropertiesSet()` → custom `@Bean(initMethod = "...")`.
7. **`BeanPostProcessor.postProcessAfterInitialization()`:** **Where Spring wraps the bean in a JDK/CGLIB AOP proxy** (for `@Transactional`, `@Async`, `@Cacheable`, `@Validated`).
8. **Ready / In Use:** Served from the singleton cache (`singletonObjects`).
9. **Destruction (on graceful context shutdown):** `@PreDestroy` → `DisposableBean.destroy()` → custom `@Bean(destroyMethod = "...")`. *(Note: Spring does **not** manage destruction callbacks for `prototype`-scoped beans!)*

---

### Q54. Compare Spring Bean scopes and explain when to use `prototype` over `singleton`.
*(Asked in: `HgkTQKexPpM`, `nioh8cd3SOI`)*

| Scope | Lifetime / Cardinality | Typical Use Case |
|:---|:---|:---|
| `singleton` *(default)* | 1 instance per `ApplicationContext` | Stateless services, repositories, controllers, HTTP clients |
| `prototype` | New instance on every `getBean()` / injection | Stateful, non-thread-safe builders/parsers/command objects |
| `request` | 1 instance per HTTP request | Request-scoped tracing/tenant context metadata |
| `session` | 1 instance per HTTP session | Legacy server-side user cart/preferences (avoid in stateless REST) |
| `application` | 1 instance per `ServletContext` | Servlet-wide shared state across multiple Spring contexts |
| `websocket` | 1 instance per WebSocket session | Per-connection socket state |

> **Classic `singleton` + `prototype` trap:** Injecting a `prototype` bean directly into a `singleton` service freezes **one** prototype instance forever (injected once at startup!). Fix by injecting `ObjectProvider<MyPrototype>` (`provider.getObject()`), `@Lookup`, or `scoped-proxy = ScopedProxyMode.TARGET_CLASS`.

---

### Q55. Compare constructor vs. setter vs. field injection (`@Autowired`), and explain why constructor injection is the industry standard.
*(Asked in: `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `nioh8cd3SOI`, `I8j6aM9ffuQ`)*

1. **Immutability & Null Safety:** Fields can be declared `private final`, guaranteeing a bean can never exist in a half-initialized state or hit runtime `NullPointerException`s.
2. **Easy Pure Unit Testing:** Instantiate directly with `new OrderService(mockRepo)` — no Spring container or slow reflection hacks (`ReflectionTestUtils`) required.
3. **Fail-Fast Circular Dependency Detection:** Forces cycles to surface immediately at startup rather than hiding behind setter timing.
4. **Visible Coupling Smell:** A constructor with 8 parameters immediately signals a violation of the Single Responsibility Principle — field injection hides bloat.
5. **Spring Boot idiom:** Single-constructor beans omit `@Autowired` entirely.

Use **setter injection** only for genuinely *optional* or runtime-reconfigurable dependencies. Avoid **field injection** in production code (acceptable sparingly in test classes).

---

### Q56. Compare `@Component`, `@Service`, `@Repository`, and `@Bean`. Can `@Component`, `@Service`, and `@Repository` be interchanged?
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `GzfzCuUhjqY`, `qVR3aNgNPfo`)*

- **`@Component`**: Generic class-level stereotype discovered by `@ComponentScan`.
- **`@Service`**: Specialization of `@Component` for business logic — currently semantic only (also useful as an AOP pointcut target like `within(@Service *)`).
- **`@Repository`**: Specialization of `@Component` for DAOs — **NOT purely cosmetic!** It triggers **`PersistenceExceptionTranslationPostProcessor`**, automatically translating vendor-specific `SQLException`/JPA exceptions into Spring's consistent unchecked **`DataAccessException`** hierarchy.
- **`@Bean`**: **Method-level** annotation inside a `@Configuration` class. Required for registering **third-party library classes** you cannot annotate (e.g., `ObjectMapper`, `DataSource`, `SecurityFilterChain`) or beans needing programmatic construction.

*(So while `@Component` and `@Service` are technically interchangeable at DI level, swapping `@Repository` for `@Component` silently disables Spring's persistence exception translation!)*

---

### Q57. What causes `BeanCurrentlyInCreationException` (circular dependencies), and how do you fix it?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `nioh8cd3SOI`, `I8j6aM9ffuQ`)*

Thrown when Spring encounters an unresolvable dependency cycle — e.g., `ServiceA` requires `ServiceB` and `ServiceB` requires `ServiceA` via **constructor injection**. (Spring Boot 2.6+ also **disabled circular references by default** via `spring.main.allow-circular-references=false`, turning even setter cycles into startup failures.)

**Fixes (best → worst):**
1. **Refactor (Root fix):** Extract the shared logic into a third `ServiceC` so `A -> C` and `B -> C` form a clean DAG, or decouple with `ApplicationEventPublisher` (domain events).
2. **`@Lazy` on one injection point:** Injects a lightweight proxy so construction completes without blocking startup (deferring resolution to first call).
3. **Setter/method injection or `ObjectProvider<T>`:** Breaks construction-time cycle (avoid globally enabling `allow-circular-references=true`, which masks architectural decay).

---

### Q58. Diagnose `NoUniqueBeanDefinitionException`, `NoSuchBeanDefinitionException` (works locally, fails in prod), duplicate bean names, and double `@Primary`.
*(Asked in: `HgkTQKexPpM`, `vsr8bxtpNxQ`, `nioh8cd3SOI`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`)*

- **`NoUniqueBeanDefinitionException`:** Multiple beans of the requested type exist and Spring cannot pick one. Fix with `@Primary` (sets default across all injection sites) or `@Qualifier("beanName")` (selects explicitly at the injection site — **`@Qualifier` always overrides `@Primary`**).
- **Two beans both annotated `@Primary`:** Still throws **`NoUniqueBeanDefinitionException`** (*"more than one 'primary' bean found"*).
- **`NoSuchBeanDefinitionException` (works locally, crashes in prod):** Common root causes:
  1. **Active `@Profile` mismatch** (e.g., bean annotated `@Profile("dev")` missing when `SPRING_PROFILES_ACTIVE=prod`).
  2. **`@ConditionalOnProperty` / `@ConditionalOnClass`** evaluating false due to missing prod env var.
  3. **Package outside `@ComponentScan` base package** (main class moved or multi-module JAR not scanned).
  4. **Missing `@Service`/`@Component`/`@Configuration`** annotation.
- **Duplicate bean names:** In Spring Boot 2.1+, silently overriding a bean name is disabled by default — startup fails fast with **`BeanDefinitionOverrideException`** (preventing unpredictable prod wiring bugs where one config mysteriously replaces another).

---

### Q59. Why might a custom `@Configuration` class fail to load, or a `@Scheduled` task silently stop running?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`)*

**Custom `@Configuration` not picked up:**
1. Located **outside** the `@SpringBootApplication` base package (requires `@ComponentScan(basePackages = ...)` or `@Import(MyConfig.class)`).
2. Missing `@Configuration` (or missing `@Bean` on factory methods).
3. Inactive `@Profile` or unmet `@Conditional*` predicate.
4. Excluded via `exclude` / `spring.autoconfigure.exclude`.

**`@Scheduled` task not executing:**
1. Missing **`@EnableScheduling`** on a `@Configuration` class.
2. Enclosing class is not a Spring bean (missing `@Component`/`@Service`).
3. Method is `private`, `static`, or accepts parameters (`@Scheduled` requires no-arg method).
4. Invalid **cron expression** (Spring uses **6 fields**: `sec min hour day month dow`, *not* Unix 5-field cron!) or mismatched `zone`.
5. **Single-threaded scheduler starvation (classic prod bug!):** Spring's default `TaskScheduler` has **only 1 thread**. If Job A hangs on a slow DB call or HTTP request without a timeout, **every other `@Scheduled` job freezes silently!** Configure `spring.task.scheduling.pool.size=5` (or ShedLock for multi-pod cluster deduplication).

---

### Q60. How do `@Conditional*` annotations work, can a custom `@Bean` override an auto-configured bean, and how do you exclude unwanted auto-configuration?
*(Asked in: `ojVmj0OKzU0`, `GzfzCuUhjqY`, `Ou4PBRIqhsE`)*

- **`@Conditional*` family:** Gates bean registration on runtime conditions — `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnBean`, `@ConditionalOnExpression`.
- **Overriding auto-configuration:** Yes! Spring Boot auto-configuration classes evaluate *after* user-defined `@Configuration` classes and typically guard beans with **`@ConditionalOnMissingBean`**. Defining your own `@Bean` of the same type cleanly backs off Boot's default (e.g., providing a custom `ObjectMapper` or `DataSource`).
- **Excluding unwanted auto-configuration:** *(Clarifying interview `Ou4PBRIqhsE` — Maven `<exclusion>` excludes JARs; to disable a Spring auto-config class specifically, use Spring Boot's exclude mechanism:)*
  ```java
  @SpringBootApplication(exclude = { DataSourceAutoConfiguration.class })
  ```
  or in `application.yml`:
  ```yaml
  spring:
    autoconfigure:
      exclude:
        - org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration
  ```

---

### Q61. What are Spring Boot starters, how do they prevent version conflicts, and how do you build a custom starter?
*(Asked in: `ojVmj0OKzU0`, `GzfzCuUhjqY`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`)*

**Starters** (e.g., `spring-boot-starter-web`, `spring-boot-starter-data-jpa`) are curated POM descriptors bundling compatible transitive dependencies for a capability. They prevent version conflicts via **`spring-boot-dependencies` BOM** (Bill of Materials) imported through `<parent>` or `<dependencyManagement>`, pinning tested versions across hundreds of libraries.

**Building a custom starter (Spring Boot 3 convention — e.g., `acme-logging-spring-boot-starter`):**
1. Create a Maven/Gradle module (avoid the reserved `spring-boot-starter-*` prefix; use `*-spring-boot-starter`).
2. Add `@ConfigurationProperties(prefix = "acme.logging")` + an `@AutoConfiguration` class guarded by `@ConditionalOnClass` / `@ConditionalOnProperty` / `@ConditionalOnMissingBean`.
3. Register the FQCN of the auto-config class in **`src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** *(replaces legacy `META-INF/spring.factories` from Spring Boot 2)*.
4. Mark optional runtime dependencies `<optional>true</optional>` so consumers opt in cleanly.
5. Publish to internal Maven/Nexus/Artifactory and import in microservices.

---

### Q62. How do Spring Profiles, `@ConfigurationProperties`, and externalized secrets work — and what happens if conflicting profiles are active or DB URLs are hardcoded?
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `nioh8cd3SOI`, `1jgBhQcIGhY`, `GzfzCuUhjqY`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Spring Profiles:** Partition config and beans across `dev`, `staging`, `prod` via `application-{profile}.yml` and `@Profile("prod")`, activated by `SPRING_PROFILES_ACTIVE=prod` (never hardcode prod URLs in `application.properties` or commit secrets to Git!).
- **`@ConfigurationProperties`:** Binds hierarchical properties to strongly typed, validated POJOs/`record`s (with JSR-380 `@Validated`, relaxed binding `my-prop` → `myProp`) — far cleaner than scattered `@Value("${...}")`.
- **Externalized secrets:** Inject via environment variables / Kubernetes Secrets backed by **AWS Secrets Manager, HashiCorp Vault, Azure Key Vault, or CyberArk**. If a teammate accidentally commits a prod password to Git, **rotate the secret immediately** (removing it in a new commit leaves it forever in Git history!).
- **Conflicting multiple active profiles:** Spring evaluates profiles in **activation order** (last profile wins for duplicate keys), which can silently mix `dev` queue URLs with `prod` DB URLs. If two active profiles declare beans of the same type without `@Qualifier`, startup fails with `NoUniqueBeanDefinitionException`.

---

### Q63. How do you rotate secrets (e.g., DB password, API key) without restarting a Spring Boot application?
*(Asked in: `1jgBhQcIGhY`)*

1. **Spring Cloud Config / Vault + `@RefreshScope`:** Store secrets in Vault / Secrets Manager; update the secret externally, then trigger `POST /actuator/refresh` (or broadcast via **Spring Cloud Bus** on Kafka/RabbitMQ). Beans marked `@RefreshScope` are destroyed lazily and recreated with fresh values on next access.
2. **Database credential rotation (zero-downtime):** HikariCP does **not** automatically recreate pools for changed passwords unless you refresh credentials cleanly: either use AWS **RDS IAM token auth** / `Vault` dynamic DB leases that reconfigure the `DataSource` pool, or dual-user blue/green password rotation (DB supports old+new credentials briefly while pods roll gracefully via Kubernetes `Deployment` rolling update).
3. **API keys / JWT signing keys:** Cache JWKS keys with TTL/key-ID (`kid`) rotation so old and new signing keys validate smoothly during the overlap window.

---

### Q64. How does Spring Boot pick its HTTP port, and how do you design REST APIs with proper HTTP semantics (`@PathVariable` vs. `@RequestParam`, `ResponseEntity<T>`, returning `null`)?
*(Asked in: `9fiQmkRnXyA`, `nioh8cd3SOI`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Default port:** `TomcatServletWebServerFactory` defaults to **`8080`** unless overridden via `server.port=9000` (or `SERVER_PORT` env var / `--server.port=9000`; `server.port=0` picks a random ephemeral port, great for integration tests).
- **`@PathVariable`** identifies a **specific resource** in the URI path (`/users/{id}` → `/users/101`). **`@RequestParam`** applies **optional filtering, sorting, or pagination** in the query string (`/users?role=ADMIN&page=0&size=20`).
- **Raw object vs. `ResponseEntity<T>`:** Returning a raw DTO always emits `200 OK` with default headers. `ResponseEntity<T>` gives full control over **HTTP status codes** (`201 Created` + `Location` header, `202 Accepted`, `204 No Content`, `404 Not Found`) and **custom response headers** (`ETag`, `Cache-Control`, `Deprecation`).
- **What happens if a `@RestController` method returns `null`?** Spring MVC still responds with **`200 OK` and an empty body** (0 bytes) — *NOT* `404 Not Found`! Always return `ResponseEntity.notFound().build()` or throw a domain exception mapped via `@RestControllerAdvice` (`ProblemDetail` RFC 7807/9457 in Spring Boot 3).

---

### Q65. Why might `@RestControllerAdvice` fail to catch exceptions, or return `500` instead of `400` on validation errors?
*(Asked in: `HgkTQKexPpM`, `1jgBhQcIGhY`)*

**`@RestControllerAdvice` not catching an exception:**
1. Advice class sits **outside `@ComponentScan`** base packages or lacks `@RestControllerAdvice`.
2. `@ExceptionHandler(SpecificException.class)` does not match the actual thrown type (or an inner checked exception is wrapped in a framework exception).
3. Exception occurs **before** `DispatcherServlet` invokes the controller — e.g., inside a **Servlet `Filter` / Spring Security filter chain** (401/403 must be handled via `AuthenticationEntryPoint` / `AccessDeniedHandler`).
4. A more specific/higher-precedence `@ExceptionHandler` inside the controller itself intercepts it first.

**Validation error returning `500` instead of `400`:**
1. Missing a dedicated `@ExceptionHandler(MethodArgumentNotValidException.class)` (for `@RequestBody @Valid`) or `ConstraintViolationException` (for `@RequestParam`/`@PathVariable` with `@Validated`).
2. Having a catch-all `@ExceptionHandler(Exception.class)` returning `500` (or custom advice extending `ResponseEntityExceptionHandler` inconsistently). Always return structured RFC 7807 `ProblemDetail` payloads with field-level errors and `400 Bad Request`.

---

### Q66. How do you consume external REST APIs (`RestClient` vs. `RestTemplate` vs. `WebClient` vs. `OpenFeign`) and configure CORS safely?
*(Asked in: `LsWREuK2_UI`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

| Client | Paradigm | Status / Recommendation (Spring Boot 3.x) |
|:---|:---|:---|
| `RestTemplate` | Blocking, servlet | In **maintenance mode** — avoid in new code |
| **`RestClient`** | Blocking, fluent API (Boot 3.2+) | **Recommended default** for synchronous calls (pairs seamlessly with Java 21 Virtual Threads!) |
| **`WebClient`** | Non-blocking, reactive (Netty) | Best for **WebFlux / reactive stacks** or massive fan-out streaming |
| `OpenFeign` / `@HttpExchange` | Declarative interface | Clean DX; **always set explicit connect + read timeouts** (Spring Cloud OpenFeign defaults can be long!) |

**CORS (Cross-Origin Resource Sharing):** *(Correcting candidate confusion in `LsWREuK2_UI` — CORS is a **browser security policy**, not a microservices pattern!)* Configure explicitly with exact allowed origins (never `*` with `allowCredentials(true)`!):
- Controller-level: `@CrossOrigin(origins = "https://app.example.com")`
- Global (with Spring Security): register a **`CorsConfigurationSource`** bean and enable `http.cors(Customizer.withDefaults())` inside `SecurityFilterChain` so preflight `OPTIONS` requests aren't blocked with `401`/`403` before reaching MVC!

---

### Q67. How do you design a multi-threaded / non-blocking REST controller, and what does `@Async` actually do?
*(Asked in: `ojVmj0OKzU0`, `qVR3aNgNPfo`)*

- **Offloading long work inside a controller:** Return `CompletableFuture<ResponseEntity<T>>` (Servlet 3+ async support frees the Tomcat worker thread immediately while I/O completes on a bounded executor), or use **Java 21 Virtual Threads** (`spring.threads.virtual.enabled=true`) so simple imperative code scales cleanly without callback complexity.
- **How `@Async` works:** Requires `@EnableAsync` on a `@Configuration` class. Spring wraps the bean in an AOP proxy that submits calls to a `TaskExecutor`.
  - **Two critical `@Async` traps:** (1) Default `SimpleAsyncTaskExecutor` **creates a brand-new thread per call without pooling** — always define a bounded `ThreadPoolTaskExecutor` bean! (2) **Self-invocation (`this.asyncMethod()`)** bypasses the proxy and executes synchronously on the caller's thread.

---

### Q68. Your Spring Boot startup time jumped from 15 seconds to 2 minutes. How do you diagnose and fix it?
*(Asked in: `1jgBhQcIGhY`)*

**Diagnose with evidence (never guess!):**
1. Enable **`BufferingApplicationStartup`** (`app.setApplicationStartup(new BufferingApplicationStartup(2048))`) and query `GET /actuator/startup` to get exact millisecond timings for every single bean creation and auto-configuration step.
2. Inspect startup logs with timestamps for pauses between log lines.

**Common root causes & fixes:**
- **Blocking network/DB/Vault calls** inside constructors or `@PostConstruct` (e.g., slow DNS lookup, unresponsive config server, warm-up queries).
- **Hibernate schema scanning/validation** (`spring.jpa.hibernate.ddl-auto=validate` on hundreds of tables or misconfigured metadata lookup).
- **Over-broad `@ComponentScan`** or massive classpath scanning in fat JARs.
- **Eager initialization of rarely used heavy beans:** Use `spring.main.lazy-initialization=true` carefully for *dev* (in **prod**, lazy init hides wiring bugs and shifts latency onto the first live user request — prefer fixing the slow bean instead, or using Spring AOT / CDS!).

---

### Q69. Differentiate Authentication vs. Authorization, explain what "Bearer" JWT tokens mean, and walk through Spring Security 6 setup from scratch.
*(Asked in: `ojVmj0OKzU0`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Authentication (AuthN):** *Who are you?* (Verifying credentials, SSO, mTLS, JWT signature). Failure → **`401 Unauthorized`**.
- **Authorization (AuthZ):** *What are you allowed to do?* (RBAC roles, scopes, ownership checks). Failure → **`403 Forbidden`**.
- **"Bearer" (RFC 6750):** Means *"grant access to the **bearer** (holder) of this token"* — no secondary proof-of-possession signature is attached, so **HTTPS/TLS is strictly mandatory** and tokens must stay short-lived (e.g., 5–15 min access token + rotated refresh token).
- **JWT anatomy:** `Base64Url(Header).Base64Url(Payload).Signature` — **signed, NOT encrypted!** (Never place passwords, SSNs, or secrets inside JWT claims — anyone can Base64-decode them!)

**Spring Security 6 stateless JWT pipeline:**
1. Add `spring-boot-starter-security` and `spring-boot-starter-oauth2-resource-server` (prefer standard Nimbus JOSE validation over hand-rolled JWT parsing!).
2. Configure a `@Bean SecurityFilterChain` (note: `WebSecurityConfigurerAdapter` was **removed** in Spring Security 6):
   - Disable CSRF *only* for pure stateless header-based token APIs (keep enabled if using cookies).
   - Set `SessionCreationPolicy.STATELESS`.
   - Define `authorizeHttpRequests` rules (deny-by-default: `.anyRequest().authenticated()`, permit only `/auth/**` and `/actuator/health/**`).
   - Register custom `OncePerRequestFilter` (or `.oauth2ResourceServer(oauth2 -> oauth2.jwt(...))`) to verify signature, `exp`, `iss`, and `aud`, populating `SecurityContextHolder`.
3. Store user passwords strictly with `BCryptPasswordEncoder` or `Argon2PasswordEncoder`.

---

### Q70. How do you handle an OAuth2/JWT token expiring midway through a long asynchronous process or downstream microservice call chain?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`)*

Never let a background job silently stall on a user's short-lived `15-minute` access token!
1. **Separate user ingress auth from internal execution:** Authenticate and **authorize the command at the API gateway/entry point**, validate permissions upfront, and persist the verified `principalId` + `tenantId` + `scopes` inside the job payload/outbox event.
2. **Service-to-service (S2S) auth for async steps:** Downstream background workers authenticate to internal services using **OAuth2 Client Credentials** (auto-refreshed machine token) or **mTLS** + signed delegation/context headers — *never* replaying an expired end-user JWT.
3. **Interactive / long-running client chains:** Return `401` on expiry so the client exchanges a **refresh token** (with rotation + reuse detection) for a fresh access token. For multi-hop sync chains, keep budgets short and verify token TTL (`exp`) before starting non-idempotent downstream steps.

---

## Spring Data JPA, Hibernate & SQL / Database

### Q71. Compare `CrudRepository`, `PagingAndSortingRepository`, and `JpaRepository`, and explain `@EnableJpaRepositories`.
*(Asked in: `LsWREuK2_UI`, `nioh8cd3SOI`, `qVR3aNgNPfo`)*

**Hierarchy (Spring Data 3.x / Spring Boot 3.x):**
- `Repository<T, ID>` — marker interface.
- `CrudRepository<T, ID>` — basic CRUD (`save`, `findById`, `delete`, returns `Iterable`).
- `ListCrudRepository<T, ID>` — same as `CrudRepository`, returning `List<T>`.
- `PagingAndSortingRepository<T, ID>` — adds `findAll(Sort)` and `findAll(Pageable)` *(in Spring Data 3.x it extends `Repository` directly, NOT `CrudRepository`!)*.
- **`JpaRepository<T, ID>`** — combines `ListCrudRepository` + `ListPagingAndSortingRepository` + JPA-specific operations (`flush`, `saveAndFlush`, `saveAllAndFlush`, `deleteAllInBatch`, `getReferenceById`).

**`@EnableJpaRepositories`:** Bootstraps Spring Data JPA proxy generation for repository interfaces. Spring Boot auto-enables it automatically inside the main package, so you only declare it explicitly when **configuring multiple `DataSource`s** (pointing each `basePackages` to its own `entityManagerFactoryRef` and `transactionManagerRef`) or scanning repositories in an external package.

---

### Q72. What is the role of `EntityManager`, DTO projections, and Hibernate dirty checking?
*(Asked in: `ojVmj0OKzU0`, `GzfzCuUhjqY`, `qVR3aNgNPfo`)*

- **`EntityManager`** is the core JPA interface managing the **Persistence Context (First-Level Cache)** — tracking entity states (`Transient` → `Managed` → `Detached` → `Removed`), running JPQL/native queries, and coordinating `flush()` / `merge()` / `persist()` / `remove()`.
- **Dirty checking:** When Hibernate loads an entity inside a transaction, it stores an internal **loaded-state snapshot**. At `flush()` or transaction commit, Hibernate diffs every managed entity's current fields against its snapshot — automatically issuing SQL `UPDATE` statements for modified rows **without requiring an explicit `repository.save()` call**.
  - *Performance tip:* Annotate read-only queries with **`@Transactional(readOnly = true)`** so Hibernate skips snapshot allocation and dirty-checking diffs entirely (and Spring can route queries to read replicas!).
- **DTO Projections (`record` / interface projections):** Select **only required columns** directly in SQL — eliminating entity hydration overhead, preventing accidental lazy-load N+1 explosions, and decoupling API contracts from DB tables.

---

### Q73. Walk through JPA entity lifecycle callbacks.
*(Asked in: `qVR3aNgNPfo`)*

| Callback Annotation | When It Fires | Typical Use |
|:---|:---|:---|
| `@PrePersist` | Before initial `INSERT` SQL | Generating UUIDs, setting `createdAt` |
| `@PostPersist` | After `INSERT` (ID is now assigned) | Audit logging (avoid publishing Kafka here — TX may still roll back!) |
| `@PostLoad` | After entity loaded from DB | Populating `@Transient` computed fields |
| `@PreUpdate` | Before `UPDATE` SQL on dirty flush | Updating `updatedAt` timestamp |
| `@PostUpdate` | After `UPDATE` executes | Post-flush metrics |
| `@PreRemove` / `@PostRemove` | Before / after `DELETE` SQL | Cleanup guards / audit |

*(For audit columns in Spring Data JPA, prefer `@EnableJpaAuditing` + `@CreatedDate` / `@LastModifiedDate` / `@CreatedBy`.)*

---

### Q74. Compare `FetchType.LAZY` vs. `FetchType.EAGER`, their defaults, `LazyInitializationException`, and JSON serialization traps.
*(Asked in: `HgkTQKexPpM`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

*(Correcting a major inaccuracy from mock interview `qVR3aNgNPfo`: default is NOT always `LAZY`, and `EAGER` does NOT fix N+1 — it **causes** unpreventable N+1 queries!)*

**JPA Default Fetch Types:**
- `@ManyToOne` and `@OneToOne` → **`EAGER`** by default *(override to `LAZY` almost universally!)*
- `@OneToMany` and `@ManyToMany` → **`LAZY`** by default

**`LazyInitializationException`:** Occurs when application code (or **Jackson JSON serialization** in a controller) touches an uninitialized Hibernate lazy proxy *after* the DB session/transaction has already closed.

**Production-grade fixes (and what NOT to do):**
- **DO:** Fetch exact required graphs via **`JOIN FETCH`**, **`@EntityGraph`**, or **DTO projections** inside the repository/service boundary.
- **DO:** Set **`spring.jpa.open-in-view=false`** (disable OSIV!) so DB connections aren't pinned idle while rendering JSON or streaming slow HTTP responses to mobile clients.
- **DON'T:** Flip associations to `FetchType.EAGER` — it silently pulls giant object graphs on *every* query even when callers don't need them.

---

### Q75. What is the N+1 query problem, how do you solve it, and how does `@EntityGraph` differ from `JOIN FETCH`?
*(Asked in: `HgkTQKexPpM`, `1jgBhQcIGhY`, `GzfzCuUhjqY`, `Ou4PBRIqhsE`)*

Loading `1` query for `N` parent rows (e.g., `SELECT * FROM users`) followed by `N` separate queries (`SELECT * FROM orders WHERE user_id = ?`) executes **`N + 1` database round-trips**, crushing throughput and exhausting connection pools.

**Fixes:**
1. **`JOIN FETCH` (JPQL):** Single SQL `INNER JOIN` fetching parent + children together.
2. **`@EntityGraph(attributePaths = {"orders"})`:** Declarative fetch plan on Spring Data repository methods — emits **`LEFT OUTER JOIN`** without duplicating JPQL strings.
3. **`@BatchSize(size = 50)` / `hibernate.default_batch_fetch_size`:** Turns `N` queries into `ceil(N / 50)` `WHERE user_id IN (?, ?, ...)` queries — **best fix when combining pagination with collection fetches!**
4. **DTO Projection:** Flat SQL join returning exact columns with zero Hibernate collection hydration.

| Aspect | `JOIN FETCH` | `@EntityGraph` |
|:---|:---|:---|
| Default SQL join type | `INNER JOIN` (drops parents with 0 children unless `LEFT JOIN FETCH`) | **`LEFT OUTER JOIN`** (preserves parents with 0 children) |
| Placement | Hardcoded inside JPQL `@Query` string | Declarative annotation / reusable named graph |
| Pagination hazard | `LIMIT`/`OFFSET` applied **in memory** (`HHH90003004`) when fetching `@OneToMany`! | Same in-memory pagination hazard — solve with **two-step ID query** or `@BatchSize`! |

---

### Q76. How does `@Transactional` work internally, why do `private` methods and self-invocation fail, and why don't checked exceptions trigger rollback?
*(Asked in: `HgkTQKexPpM`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

Spring implements `@Transactional` using **AOP dynamic proxies** (`TransactionInterceptor` → `PlatformTransactionManager`):
- **JDK Dynamic Proxy** (if target implements an interface): intercepts interface method calls only.
- **CGLIB Proxy** (Spring Boot default `proxy-target-class=true`): generates a runtime **subclass** overriding non-`final`, non-`private` methods.

**Three classic traps:**
1. **`private` / `final` / `static` methods:** CGLIB subclasses **cannot override** `private`, `final`, or `static` methods — `@Transactional` compiles cleanly and is **silently ignored**!
2. **Self-invocation (`this.innerMethod()`):** Calling another `@Transactional` method inside the same class hits `this` directly instead of the Spring proxy — **completely bypassing** transaction setup, rollback, and `REQUIRES_NEW`! Fix by extracting a separate `@Service` collaborator bean (or injecting via `ObjectProvider`).
3. **Checked exceptions do NOT roll back by default:** Following EJB conventions, Spring rolls back **only on unchecked exceptions (`RuntimeException` and `Error`)**. Checked exceptions (`IOException`, custom `extends Exception`) **commit** the transaction unless configured with:
   ```java
   @Transactional(rollbackFor = Exception.class)
   ```

---

### Q77. What happens when `@Transactional(propagation = Propagation.REQUIRES_NEW)` is called from inside an existing transactional method?
*(Asked in: `9fiQmkRnXyA`, `GzfzCuUhjqY`)*

*(Default propagation is `REQUIRED` — join existing transaction or start a new one.)*

With **`REQUIRES_NEW`**:
1. Spring **suspends** the outer transaction (retaining its open JDBC connection and locks!).
2. Acquires a **second, independent JDBC connection** from HikariCP and begins a brand-new transaction.
3. Inner transaction **commits or rolls back independently**: if the inner commits (e.g., an audit log) and the outer later throws and rolls back, **the inner commit persists**. If the inner throws an uncaught exception, it rolls back the inner transaction and propagates upward (rolling back the outer too unless caught!).

> **Production deadlock trap:** If HikariCP pool size is `10` and `10` concurrent requests are inside an outer transaction that calls a `REQUIRES_NEW` method, **every request holds 1 connection and waits forever for a 2nd connection** — instant self-inflicted **connection pool deadlock**! Keep `REQUIRES_NEW` short and watch pool sizing carefully.

---

### Q78. Compare `save()`, `flush()`, and `saveAndFlush()`, and explain what happens when `save()` succeeds inside a transaction that later throws.
*(Asked in: `HgkTQKexPpM`, `Ou4PBRIqhsE`)*

| Method | What It Does | When SQL Actually Runs |
|:---|:---|:---|
| `save(entity)` | Calls `persist()` (new) or `merge()` (detached) inside Persistence Context | Deferred until flush/commit (unless `IDENTITY` ID generator forces immediate `INSERT` to obtain PK!) |
| `flush()` | Synchronizes pending SQL changes in Persistence Context to DB buffer | **Immediately** (still uncommitted; visible only inside current TX!) |
| `saveAndFlush(entity)` | `save()` + immediate `flush()` | Immediately (useful to surface DB constraint violations early or trigger DB-computed columns) |

**If `save()` (or even `saveAndFlush()`!) succeeds inside `@Transactional` and an exception is thrown later:** The database executes **`ROLLBACK`**, discarding all flushed SQL changes — **nothing is persisted** (assuming unchecked exception or matching `rollbackFor`).

---

### Q79. How do you bulk-update 10,000+ records or update only selected fields efficiently in Spring Data JPA without OOM?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`)*

1. **For uniform bulk updates (fastest — 1 SQL statement, zero entity loading!):**
   ```java
   @Modifying(clearAutomatically = true, flushAutomatically = true)
   @Query("UPDATE Order o SET o.status = :newStatus WHERE o.status = :oldStatus AND o.createdAt < :cutoff")
   int expireOrders(@Param("oldStatus") Status oldStatus,
                    @Param("newStatus") Status newStatus,
                    @Param("cutoff") Instant cutoff);
   ```
   *(Always chunk very large tables — e.g., 5,000 rows per batch — to avoid huge undo logs, table lock escalation, and replication lag!)*
2. **For heterogeneous bulk inserts/updates:** Configure JDBC batching (`hibernate.jdbc.batch_size=50`, `hibernate.order_inserts=true`, `hibernate.order_updates=true`; note `GenerationType.IDENTITY` **disables** JDBC insert batching in Hibernate — use `SEQUENCE`!). Call `entityManager.flush()` and **`entityManager.clear()`** every batch size to bound First-Level Cache memory to `O(50)` instead of `O(10,000)`.
3. **Updating only selected fields of a single entity:** Use a dedicated PATCH DTO + explicit `@Modifying @Query("UPDATE Employee e SET e.salary = :salary WHERE e.id = :id")` — or Hibernate `@DynamicUpdate` (emits only changed columns, though still requires loading the entity first).

---

### Q80. Compare derived queries, JPQL, and native SQL (`@Query`), plus pagination (`Page<T>` vs. `Slice<T>`).
*(Asked in: `ojVmj0OKzU0`, `LsWREuK2_UI`, `qVR3aNgNPfo`)*

- **Derived queries** (`findByEmailAndStatus`): Great for simple 1–2 predicate lookups; becomes unreadable beyond 3 predicates.
- **JPQL (`@Query("SELECT o FROM Order o ...")`):** Database-portable, operates on entity/field names, returns typed DTO projections (`new com.acme.OrderSummary(...)`).
- **Native SQL (`nativeQuery = true`):** Required for DB-specific power features — PostgreSQL JSONB, CTEs (`WITH`), window functions (`ROW_NUMBER()`), `FOR UPDATE SKIP LOCKED`, partial indexes.

**Pagination:** Pass `Pageable` (`PageRequest.of(page, size, Sort.by(...))`).
- **`Page<T>`** executes **2 SQL queries** (data query + expensive `SELECT COUNT(*)`).
- **`Slice<T>`** fetches `size + 1` rows with **zero `COUNT(*)` query** — far faster for infinite scroll / mobile feeds!
- **Deep pagination trap:** `OFFSET 100000 LIMIT 20` forces the DB to scan & discard 100,000 rows. Use **keyset / cursor pagination** (`WHERE id > :lastId ORDER BY id LIMIT 20`) for constant `O(log n)` latency at any depth.

---

### Q81. Compare optimistic vs. pessimistic locking in Spring Data JPA / SQL.
*(Asked in: `GzfzCuUhjqY`, `Ou4PBRIqhsE`)*

| Dimension | Optimistic Locking (`@Version`) | Pessimistic Locking (`@Lock(PESSIMISTIC_WRITE)`) |
|:---|:---|:---|
| Mechanism | Adds `version` column; SQL appends `WHERE id = ? AND version = ?` and increments version | SQL `SELECT ... FOR UPDATE` acquires row lock immediately |
| Contention profile | **Low contention / read-heavy** (no DB locks held during think time) | **High contention** (hot inventory rows, wallet debits) |
| Failure mode | Throws `ObjectOptimisticLockingFailureException` (caller must retry!) | Lock wait timeouts, deadlocks, reduced concurrency |
| Risk | Live-lock / retry storms under extreme contention | Connection pool exhaustion if held across slow I/O |

---

### Q82. How do you prevent sensitive data like passwords from being persisted or leaked with JPA?
*(Asked in: `HgkTQKexPpM`)*

1. **Passwords:** Never store plaintext or reversible encryption — hash strictly with **adaptive one-way hashing** (`BCryptPasswordEncoder` or `Argon2PasswordEncoder`).
2. **Non-persistent sensitive fields:** Mark `@Transient` so JPA ignores the column completely.
3. **API & Log leak prevention:** Exclude sensitive fields from response DTOs (never return `@Entity` classes from controllers!), add `@JsonProperty(access = Access.WRITE_ONLY)` where needed, and override `toString()` (never blindly slap Lombok `@Data` on entities!).
4. **PII at rest:** Encrypt sensitive columns (SSN, tax ID) via JPA `AttributeConverter` with KMS-managed envelope encryption (AWS KMS / Vault Transit).

---

### Q83. What is database sharding, and how would you architect a search bar over billions of records?
*(Asked in: `Ou4PBRIqhsE`)*

**Database sharding (horizontal partitioning):** Splitting rows of a single logical table across multiple independent physical database servers using a **shard key** (e.g., `hash(tenant_id) % N`, consistent hashing, or range partitioning) so writes, RAM, and disk IOPS scale linearly.
- *Trade-offs:* Cross-shard joins and distributed transactions become expensive; poor shard key choice creates **hot shards** (e.g., celebrity user ID); re-sharding requires dual-writes or consistent hashing virtual nodes.

**Search bar over billions of records (NOT `LIKE '%term%'` on SQL!):**
1. **Sync write path:** Transactional Outbox / **Debezium CDC** streams SQL commits into **Kafka** → indexes into **Elasticsearch / OpenSearch** (sharded **inverted index** for sub-100ms full-text, typo tolerance, fuzzy matching, faceting).
2. **Typeahead / autocomplete:** Prefix/edge-ngram index (or Redis sorted sets / in-memory Trie for top hot queries) with client debounce (150–250ms) and rate limiting.
3. **Caching & read optimization:** Cache popular top-N queries in Redis (short TTL), avoid deep offsets (`search_after` cursor), and project only lightweight search hit fields. *(Use JPA **Criteria API / Specifications** only for moderate structured SQL filters backed by composite B+Tree indexes — never for billion-row full-text search.)*

---

## Microservices, Kafka & Production Scenarios

### Q84. Monolith vs. Microservices — when should you NOT use microservices, and why did Amazon Prime Video move back to a monolith?
*(Asked in: `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

**Start with a Modular Monolith when:** team is small (fewer than 20–30 engineers), domain boundaries are still evolving, strict ACID transactions dominate, and low ops overhead matters. Microservices trade in-process method calls (~nanoseconds) for network RPCs (ms), distributed transactions, eventual consistency, observability complexity, and deployment coordination.

**Amazon Prime Video case study (Video Quality Analysis tool, 2023):**
Their serverless microservices design chained **AWS Step Functions + Lambda** passing video frames and audio chunks through **S3 intermediate storage** between every step. At high stream volume, Step Functions state-transition pricing and constant S3 read/write serialization hit a **hard cost & latency wall**. By packing those tightly coupled components into a **single process (EC2/ECS monolith)** passing media frames in **shared process memory**, they cut infrastructure cost by **over 90%** while increasing throughput!
> **Lesson:** *Microservices are an organizational scaling pattern, not a default performance optimization.*

---

### Q85. Should two microservices share a database table? How do you safely split a `users` service into `users` and `auth`?
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `Ou4PBRIqhsE`)*

**No — never share a database table in mature microservices.** Shared tables create **invisible runtime coupling**: a schema migration or unindexed query in Service A breaks Service B in production, destroys independent deployability, and prevents per-service scaling.

**Safely splitting `users` (shared DB) → `users` + `auth` (zero downtime, Strangler Fig + Expand-and-Contract):**
1. **Logical separation first:** Inside the existing DB, separate tables logically (`auth_credentials`, `user_profiles`), eliminate cross-domain SQL joins, and communicate through internal interfaces.
2. **Stand up `auth` DB & dual-sync:** Provision dedicated `auth` database; backfill historical credentials; sync ongoing changes via **CDC (Debezium)** or transactional outbox. Verify row parity continuously with shadow reads/diffing.
3. **Cut over traffic gradually (Strangler Fig):** Route `/login`, `/token` through the API Gateway to the new `auth` service using canary weights (`5% → 25% → 100%`).
4. **Contract:** Once `users` no longer reads/writes auth columns for a full rollback window, drop deprecated columns/tables.

---

### Q86. Compare synchronous vs. asynchronous communication (Kafka vs. RabbitMQ), and how to call 3 microservices in parallel and combine results.
*(Asked in: `ojVmj0OKzU0`, `nioh8cd3SOI`, `I8j6aM9ffuQ`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

| Dimension | Apache Kafka | RabbitMQ |
|:---|:---|:---|
| Model | **Append-only distributed commit log** (pull-based) | **Smart broker / dumb consumer** message queue (push-based) |
| Retention & Replay | Retains messages for days/weeks/forever; **consumers can replay offsets** | Messages deleted upon ACK |
| Throughput | Very high (sequential disk I/O + zero-copy `sendfile`) | Moderate-high; excels at complex routing |
| Routing | Topics + partitions (key-based ordering per partition) | Exchanges (direct, topic, fanout, headers) |
| Best fit | Event streaming, CDC, audit logs, high-volume analytics, decoupled microservices | Task queues, RPC commands, complex routing, per-message TTL/priority |

**Calling 3 microservices in parallel and combining results (bounded executor + timeouts + fallback!):**
```java
public record DashboardDto(UserDto user, List<OrderDto> orders, LoyaltyDto loyalty) {}

public DashboardDto fetchDashboard(String userId) {
    CompletableFuture<UserDto> userF = CompletableFuture
        .supplyAsync(() -> userClient.get(userId), ioExecutor)
        .orTimeout(800, TimeUnit.MILLISECONDS);
    CompletableFuture<List<OrderDto>> ordersF = CompletableFuture
        .supplyAsync(() -> orderClient.list(userId), ioExecutor)
        .orTimeout(800, TimeUnit.MILLISECONDS);
    CompletableFuture<LoyaltyDto> loyaltyF = CompletableFuture
        .supplyAsync(() -> loyaltyClient.get(userId), ioExecutor)
        .orTimeout(800, TimeUnit.MILLISECONDS)
        .exceptionally(ex -> LoyaltyDto.empty()); // Graceful degradation for non-critical call

    CompletableFuture.allOf(userF, ordersF, loyaltyF).join();
    return new DashboardDto(userF.join(), ordersF.join(), loyaltyF.join());
}
```
*(In Java 21+, also evaluate `StructuredTaskScope.ShutdownOnFailure` so sibling calls are cancelled immediately when a mandatory call fails!)*

---

### Q87. Why is `@Transactional` insufficient in microservices? Compare Two-Phase Commit (2PC) vs. the Saga pattern.
*(Asked in: `HgkTQKexPpM`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`)*

`@Transactional` wraps a **single local JDBC connection / single database**. It cannot atomically span independent databases owned by `OrderService`, `PaymentService`, and `InventoryService`.

| Dimension | Two-Phase Commit (2PC / XA) | Saga Pattern (Choreography / Orchestration) |
|:---|:---|:---|
| Consistency | Strong atomic (ACID) | **Eventual consistency** (local ACID + semantic compensation) |
| Lock holding | Holds DB locks **across network round-trips** | **No cross-service locks** |
| Availability | Coordinator SPOF; blocks participants if coordinator dies | High availability; fault-tolerant via async retries |
| Rollback | Physical DB rollback | **Compensating transactions** (e.g., `refundPayment()`, `releaseStock()`) |
| Latency / Throughput | Low throughput, poor WAN scalability | High throughput, async-friendly |

> **Saga reality check:** Use **Orchestration** (explicit state machine, e.g., Temporal / Step Functions / orchestrator service) for complex multi-step business workflows where observability matters; pair every DB write + event publish with the **Transactional Outbox Pattern** to eliminate the dual-write bug, and make **all compensations strictly idempotent**.

---

### Q88. Compare Timeout, Retry, Circuit Breaker, and Fallback — and handle a Feign 5s timeout against a 6s Tuesday batch spike.
*(Asked in: `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `1jgBhQcIGhY`, `I8j6aM9ffuQ`, `Ou4PBRIqhsE`)*

- **Timeout:** Upper bound on wait time so threads aren't pinned indefinitely (always configure both `connectTimeout` and `readTimeout`).
- **Retry:** Re-attempts transient failures (network blip, `503`) using **exponential backoff + Full Jitter** (`random(0, min(maxCap, base * 2^attempt))`). *Only retry idempotent operations!*
- **Circuit Breaker (Resilience4j):** Tracks rolling failure/slow-call rate across 3 states: **`CLOSED`** (normal) → **`OPEN`** (fail fast immediately, zero downstream load) → **`HALF_OPEN`** (allows limited probe requests to verify recovery).
- **Fallback:** Graceful degraded response (cached value, partial result, queued job) when circuit opens or times out.
- **Bulkhead:** Isolates thread/connection pools per downstream dependency so one slow partner cannot drain Tomcat threads for healthy endpoints.

**Tuesday 6s batch spike vs. 5s Feign timeout:**
1. **Immediate impact:** Feign throws `RetryableException` / `SocketTimeoutException` every Tuesday; worse, naive retries **double load** on the already-saturated downstream service, triggering cascading outages.
2. **Proper fix (don't blindly bump timeout to 10s!):** Raising timeouts ties up upstream Tomcat threads twice as long (Little's Law: `L = λ × W`!). Instead: (a) isolate/throttle the Tuesday batch job (read replica, off-peak scheduling, lower batch concurrency), (b) isolate the Feign client behind a **Bulkhead + Circuit Breaker** with cached fallback, and (c) convert non-interactive Tuesday workflows to **async messaging (Kafka)** so HTTP callers never wait on batch contention.

---

### Q89. A synchronous chain `A -> B -> C` suffers high latency due to `C`. How do you isolate the bottleneck and prevent cascading failure?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `1jgBhQcIGhY`)*

1. **Pinpoint latency with Distributed Tracing (OpenTelemetry / Micrometer Tracing):** Propagate W3C **`traceparent` (`traceId` + `spanId`)** headers automatically across HTTP/Kafka boundaries; inspect waterfall flame graphs in **Jaeger / Tempo / Zipkin / AWS X-Ray** to separate network time vs. service B wait vs. service C DB query time.
2. **Fix root cause in `C`:** Check slow SQL logs (`EXPLAIN ANALYZE`), missing composite indexes, N+1 queries, unpaginated full-table scans, HikariCP pool starvation, or GC pauses.
3. **Protect `A` and `B`:** Enforce strict **decreasing deadline budgets** (e.g., `A` = 1000ms, `B` = 700ms, `C` = 400ms), Resilience4j **Bulkhead + Circuit Breaker**, and convert non-critical steps to async events.

---

### Q90. How do you design an API Gateway, API versioning/backward compatibility, rate limiting, and horizontal vs. vertical scaling?
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `vsr8bxtpNxQ`, `9fiQmkRnXyA`, `LsWREuK2_UI`, `GzfzCuUhjqY`)*

- **API Gateway** (Spring Cloud Gateway, Kong, Envoy, AWS API Gateway): Single edge entrypoint handling TLS termination, AuthN/JWT verification, routing, rate limiting, CORS, request correlation IDs, and response aggregation — *keep business logic out of the gateway!*
- **API Versioning & Backward Compatibility:** Prefer **additive, non-breaking changes** first (new optional fields). For breaking changes, run URL versioning (`/api/v1/` vs. `/api/v2/`) side-by-side, emit RFC `Deprecation` and `Sunset` headers, track legacy client traffic metrics, maintain DB schema compatibility (**expand-and-contract**), and retire `v1` only once traffic hits zero.
- **Rate Limiting:** Protects against bots, noisy neighbors, and DDoS. Common algorithms: **Token Bucket** (allows short bursts), **Leaky Bucket** (smooth outflow), **Sliding Window Log/Counter** (accurate edge boundaries). Enforce across pods with **Redis + atomic Lua script** (or Gateway/Bucket4j), returning `429 Too Many Requests` + `Retry-After`.
- **Vertical vs. Horizontal Scaling & Load Balancing:** Vertical adds CPU/RAM to one node (hard ceiling, SPOF). Horizontal adds stateless pods behind a load balancer (**server-side LB**: AWS ALB, Nginx, K8s Service; vs. **client-side LB**: Spring Cloud LoadBalancer picking healthy instances from registry).

---

### Q91. What are idempotent APIs, why is `POST` NOT naturally idempotent, and how do you prevent duplicate `POST` mutations?
*(Asked in: `9fiQmkRnXyA`, `GzfzCuUhjqY`, `I8j6aM9ffuQ`)*

*(Correcting an error from mock interview `9fiQmkRnXyA` where the candidate stated "`POST` is idempotent":)*

An operation is **idempotent** if executing the exact same request **1 time or N times** produces the **same server state**.
- **Naturally idempotent:** `GET`, `HEAD`, `PUT` (full replace), `DELETE`.
- **NOT naturally idempotent:** **`POST`** (repeating `POST /payments` or `POST /orders` creates duplicate charges/orders!).

**Preventing duplicate `POST`s (Two-tier Idempotency Key):**
1. Client sends a unique UUID header: `Idempotency-Key: <uuid>` (generated once per user action and reused across network retries).
2. Fast-path lock: Redis `SET idem:{key} IN_FLIGHT NX EX 60`.
3. **Authoritative durable record:** PostgreSQL table with **`UNIQUE(client_id, idempotency_key)`** storing SHA-256 request fingerprint (reject mismatched payload reuse with `422`), status, and serialized response. On duplicate retry, return the **cached original response** without re-executing side effects!

---

### Q92. A REST API accepts a 50,000-row CSV upload and times out. How do you redesign the flow?
*(Asked in: `9fiQmkRnXyA`)*

Never parse and insert 50,000 rows synchronously inside a single HTTP request thread!
1. **Immediate Ingress (`202 Accepted`):** Stream the file directly to **object storage (S3/GCS)** via **presigned URL** (so your Spring pod's heap and Tomcat threads aren't buffered with raw uploads!). Create a `jobs` row (`PENDING`) and publish a `CsvUploadedEvent(jobId, s3Key)` to Kafka/SQS. Return **`202 Accepted`** with `Location: /api/v1/jobs/{jobId}`.
2. **Async Chunked Processing (Worker / Spring Batch):** Stream the CSV line-by-line (never `Files.readAllLines()`!), validate rows, collect invalid rows into an **error CSV report** uploaded to S3, and insert valid rows using **JDBC batching (`batch_size=500`)** with checkpointed chunk offsets so crashes resume idempotently without duplicating rows.
3. **Progress & Completion:** Client polls `GET /api/v1/jobs/{jobId}` (or receives WebSocket/webhook notification) showing `processedRows`, `failedRows`, and downloadable error report URL.

---

### Q93. How do you implement caching in Spring Boot (`@Cacheable`, `@CachePut`, `@CacheEvict`, Redis), and what distributed cache problems occur in production?
*(Asked in: `LsWREuK2_UI`, `Ou4PBRIqhsE`)*

- **Spring Cache Abstraction:** Enable `@EnableCaching` backed by `spring-boot-starter-data-redis` (or L1 Caffeine + L2 Redis):
  - `@Cacheable("users")` — return cached hit, else execute & populate.
  - `@CachePut("users")` — always execute & update cache entry.
  - `@CacheEvict("users")` — remove stale entry (watch AOP self-invocation!).
- **Distributed Cache Production Pitfalls:**
  1. **Cache Stampede (Thundering Herd):** Hot key expires → 1,000 concurrent requests hammer DB simultaneously. Fix with `sync = true` (single-flight lock), probabilistic early refresh, or randomized **TTL jitter**.
  2. **Cache Invalidation & Staleness:** Race between DB update and concurrent read re-populating stale data. Use cache-aside with write-invalidate + short TTL safety net (or CDC invalidation).
  3. **Cache Penetration:** Malicious requests for non-existent IDs bypass cache every time. Cache short-lived **null/empty sentinels** or front with a **Bloom filter**.
  4. **Serialization & Redis Failure:** Prefer JSON (`GenericJackson2JsonRedisSerializer`) over brittle Java serialization; fail *open* gracefully with circuit breakers if Redis glitches.

---

### Q94. [System Design] How would you decompose a MakeMyTrip-style travel booking platform into microservices?
*(Asked in: `qVR3aNgNPfo`)*

Organize services strictly around **bounded business domains** (each owning its private database):
1. **API Gateway / BFF:** Auth enforcement, rate limiting, response aggregation for web/mobile.
2. **User & Identity Service:** Profiles, auth/OAuth2, saved travelers, preferences.
3. **Catalog & Search Service (Read-Heavy):** Flights/hotels/trains aggregated from GDS/supplier APIs, served from **Elasticsearch + Redis** with aggressive caching (99% of traffic is reads!).
4. **Pricing & Fare Service:** Dynamic fare rules, promo codes, tax calculation, short-lived fare locks.
5. **Booking Orchestrator Service (Saga):** Coordinates seat/room **hold (TTL)** → payment → supplier PNR confirmation → compensation release on timeout/failure.
6. **Inventory / Supplier Adapter Service:** Anti-corruption layers isolating quirky airline/hotel/rail partner APIs behind bulkheads & circuit breakers.
7. **Payment Service:** PCI-isolated ledger, idempotent payment gateway integration (Stripe/Razorpay), refunds/reconciliation.
8. **Notification Service (Async via Kafka):** Tickets, SMS, WhatsApp, email invoices consumed off booking events.

---

### Q95. Walk through Spring Boot logging (Logback vs. Log4j2, ELK/CloudWatch), Actuator endpoints, and investigating `5xx` errors.
*(Asked in: `vsr8bxtpNxQ`, `GzfzCuUhjqY`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Default logging:** **Logback** (via SLF4J facade). Switch to **Log4j2** (exclude `spring-boot-starter-logging`, add `spring-boot-starter-log4j2`) when needing **async LMAX Disruptor logging** for ultra-low latency. Output **structured JSON logs** containing `traceId`, `spanId`, `userId`, `service`, and `latencyMs` shipped to **ELK (Elasticsearch/Logstash/Kibana)** or **AWS CloudWatch / OpenSearch / Grafana Loki**.
- **Key Actuator endpoints:** `/actuator/health` (**keep `/liveness` strictly local** — never tie pod restarts to transient DB blips; put DB/Redis checks in `/readiness`!), `/actuator/metrics` (Prometheus scrape via `/actuator/prometheus`), `/actuator/info`, `/actuator/beans`, `/actuator/env` *(restrict & lock down sensitive endpoints on internal management port!)*.
- **Investigating `5xx` errors:** Check status subtype (`500` app exception, `502` upstream bad gateway, `503` overloaded/circuit open, `504` gateway timeout), filter logs by `traceId`, inspect stack trace + recent deploy diff, verify downstream dependencies and DB pool metrics (`hikaricp.connections.pending`).

---

### Q96. Production Triage: 3:00 AM DB overload outage, dev-vs-prod behavioral drift, and high-load performance tuning.
*(Asked in: `HgkTQKexPpM`, `LsWREuK2_UI`, `1jgBhQcIGhY`, `GzfzCuUhjqY`, `qVR3aNgNPfo`)*

- **3:00 AM DB Overload Incident Runbook:**
  1. **Mitigate first (restore availability):** Check CloudWatch/Grafana alerts; if linked to a recent deploy, **roll back immediately**. Shed non-critical traffic/rate-limit bots; kill runaway `pg_stat_activity` / long-running lock-holder queries.
  2. **Isolate & diagnose:** Inspect active connections (`hikaricp.connections.active` vs. DB `max_connections`), top queries by total time (`pg_stat_statements` / Performance Insights), lock waits, missing indexes, sudden batch job overlaps, or retry storms.
  3. **Post-incident:** Add missing index/query cap, fix pool sizing (`2 * CPU + Disks`), add alerts on leading indicators (connection wait time, replication lag), write blameless postmortem.
- **Dev works, Prod fails (classic causes):** Config/env var/profile drift, **data volume & edge-case anomalies** (nulls, huge tables hitting full scans, bad Unicode), timezone/locale differences, **concurrency race conditions** invisible to single-user testing, or network/firewall/IAM permissions. *Never "fix" prod by debugging live in Postman — use structured logs, traces, metrics, and replay anonymized data in staging.*
- **High-load performance tuning:** Load-test (`k6`/`JMeter`) → profile CPU & allocs (**async-profiler / JFR**) → fix top bottleneck (typically SQL queries/indexes → N+1 → missing Redis/Caffeine cache → lock contention → thread/connection pool sizing → GC tuning).

---

### Q97. Walk through CI/CD pipelines, Docker/ECS/Terraform deployments, and Blue-Green deployment strategies.
*(Asked in: `HgkTQKexPpM`, `GzfzCuUhjqY`)*

- **Modern CI/CD Pipeline (GitHub Actions / Jenkins / GitLab CI):**
  1. *Build & Static Analysis:* Compile, Checkstyle/Spotless, SonarQube, dependency CVE scan (Trivy/Snyk).
  2. *Automated Tests:* Unit tests + **Testcontainers** integration tests (real PostgreSQL/Kafka).
  3. *Package:* Build minimal multi-stage Docker image (distroless/Alpine JRE), push immutable tag (`git-sha`, *never* `:latest`!) to **ECR / Artifactory**.
  4. *Infra & Deploy:* Deploy via **Terraform / Helm** to **ECS Fargate / Kubernetes** with readiness checks, smoke tests, and automated rollback on SLO breach.
- **Blue-Green Deployment:** Maintain two identical environments: **Blue** (live prod `v1`) and **Green** (new `v2`). Verify `v2` health + smoke tests on Green, then atomically flip the load balancer router to Green. Instant rollback = flip back to Blue! *(Requirement: DB migrations MUST remain **backward-compatible** across both `v1` and `v2` during overlap — expand-and-contract!)* Compare with **Canary** (progressive 1% → 10% → 50% → 100% traffic ramp, minimizing blast radius).

---

### Q98. Explain Maven lifecycles (`clean` vs. `install`), `<dependencyManagement>` vs. `<dependencies>`, dependency conflicts, parent POM / BOM for 10 microservices, `.m2` cache, and Maven vs. Gradle.
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `LsWREuK2_UI`, `nioh8cd3SOI`, `1jgBhQcIGhY`, `GzfzCuUhjqY`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Three built-in Maven lifecycles:** `clean` (deletes `target/`), `default` (`validate` → `compile` → `test` → `package` → `verify` → `install` → `deploy`), and `site`.
  - **`mvn clean`**: Wipes previous compiled artifacts in `target/`.
  - **`mvn install`**: Runs everything through `package`/`verify` (compiling & running tests) and installs the JAR/WAR into the local **`~/.m2/repository`** cache so sibling modules can resolve it.
- **`<dependencyManagement>` vs. `<dependencies>`:** `<dependencyManagement>` **only declares version rules** (adds *zero* JARs to the classpath). `<dependencies>` **actually adds** the library (inheriting its version if managed).
- **Resolving dependency conflicts:** Run `mvn dependency:tree -Dverbose` (or inspect `mvn help:effective-pom`), find duplicate transitive versions (Maven uses *nearest definition* in the tree), and fix via `<exclusions>` or pinning the version in `<dependencyManagement>`.
- **10 microservices sharing common code:** Create a company **Parent POM / BOM** (`<packaging>pom</packaging>`) centralizing Java version, plugins, `<dependencyManagement>`, and Spring Boot BOM version; extract shared DTOs/utils/starters into a separate versioned **common library JAR** (avoid dumping domain business logic into a shared "god JAR" — keep coupling minimal!).
- **Optimizing large Maven builds:** Parallel builds (`mvn -T 1C clean verify`), Maven Build Cache extension, and `maven-dependency-plugin:analyze` to drop unused dependencies.
- **Maven vs. Gradle:** Maven offers strict, declarative XML predictability and universal familiarity; Gradle offers faster incremental builds, daemon/build cache, and expressive Kotlin/Groovy DSL for complex multi-module pipelines.

---

### Q99. Git workflows: Git vs. GitHub, branching & merge conflicts, `git rebase`, `git squash`, and `git cherry-pick`.
*(Asked in: `ojVmj0OKzU0`, `LsWREuK2_UI`, `nioh8cd3SOI`, `qVR3aNgNPfo`, `Ou4PBRIqhsE`)*

- **Git vs. GitHub:** Git is the distributed **version control CLI** tracking commits locally; GitHub/GitLab is the **hosted platform** adding remotes, PR reviews, CI Actions, and branch protection.
- **Branching & conflict resolution:** Cut short-lived branches (`feature/ticket-123`) from `main`, pull/rebase frequently to shrink drift. On conflict, inspect markers (`<<<<<<<` / `=======` / `>>>>>>>`), combine intent carefully (never blindly pick "ours" or "theirs"), re-run tests, and commit.
- **`git rebase`:** Replays your branch commits on top of the updated target branch for a clean, linear history. *Golden rule: NEVER rebase shared/public branches that others base work on!*
- **`git squash` (interactive rebase `git rebase -i` or PR "Squash and merge"):** Collapses noisy WIP commits into 1 clean atomic commit for readable history and trivial `git revert`.
- **Selecting 10 random commits out of 100 from `feature` → `dev`:** Use **`git cherry-pick`**:
  ```bash
  git checkout dev
  git cherry-pick <sha1> <sha2> ... <sha10>
  ```
  Resolve any conflicts per commit (`git cherry-pick --continue`) and run the full test suite before pushing.

---

### Q100. Testing strategy: mocking a Spring service bean in JUnit/Mockito, and testing a `private` method with no public constructor or setter.
*(Asked in: `HgkTQKexPpM`, `ojVmj0OKzU0`, `vsr8bxtpNxQ`)*

- **Testing strategy pyramid:** Fast isolated **unit tests** (JUnit 5 + Mockito, majority of suite) → **slice/integration tests** (`@WebMvcTest`, `@DataJpaTest`, `@SpringBootTest` + **Testcontainers**) → focused **contract/E2E tests**. *(Manual Postman checks complement, never replace, automated regression tests!)*
- **Mocking a service bean:**
  - Pure unit test (fastest, preferred): `@ExtendWith(MockitoExtension.class)` with `@Mock UserRepository` and `@InjectMocks UserService`, stubbing via `when(repo.findById(1L)).thenReturn(...)` + `verify(...)`.
  - Spring context test (`@WebMvcTest` / `@SpringBootTest`): **`@MockitoBean`** (Spring Boot 3.4+, replaces deprecated `@MockBean`).
- **Testing a `private` method with no public constructor or setter:**
  1. **Principal answer (preferred):** *Do not test private methods directly!* They are implementation details. Test the **observable behavior through the public API**. If a private method holds complex standalone logic, **extract it into a cohesive package-private collaborator/utility class** with clear inputs/outputs and test that directly.
  2. **Legacy emergency fallback (only when refactoring is blocked):** Use Java Reflection (`getDeclaredMethod`, `setAccessible(true)` — or Spring's `ReflectionTestUtils.invokeMethod()`) to avoid brittle bytecode agents like **PowerMock**, which breaks on Java 17/21 module encapsulation.

---

## Recovered Video Supplement: Java Spring Boot 4 Yrs Interview Experience [Don't Miss This!] (`LE08T9zn3js`)

> *Source note: Transcribed and reconstructed from the video's `hi` auto-caption track (Hindi ASR capturing English speech phonetically in Devanagari). Corrections to candidate misconceptions and ASR artifacts are flagged inline.*

### Deduplicated Questions Already Covered in This Volume

The following questions from `LE08T9zn3js` overlap directly with existing entries in Q1–Q100 and are cross-referenced rather than repeated verbatim:

| Topic Asked in `LE08T9zn3js` | Canonical Q&A | Quick Principal Note / Live-Interview Correction |
|:---|:---|:---|
| Running 1,000 tasks in parallel without 1,000 threads | [Q50](#q50-how-do-you-process-10000-independent-tasks-while-capping-concurrency-at-20-active-tasks-at-a-time) | Use a bounded `ThreadPoolExecutor` (or Java 21 Virtual Threads + `Semaphore` for downstream rate-capping). |
| Running two async tasks in parallel and combining results | [Q86](#q86-compare-synchronous-vs-asynchronous-communication-kafka-vs-rabbitmq-and-how-to-call-3-microservices-in-parallel-and-combine-results) | Use `CompletableFuture.supplyAsync(..., customExecutor).thenCombine(...)` with `.orTimeout(...)` for 2 tasks, or `allOf(...)` for N tasks. |
| Java Memory Model, Heap vs. Stack, String Constant Pool | [Q41](#q41-explain-the-java-memory-model-jmm-and-heap-vs-stack-vs-metaspace-including-where-static-fields-live) | Separate the JMM happens-before specification from JVM runtime memory areas (Eden/Old/Metaspace/per-thread Stack). |
| Production `OutOfMemoryError` & leak tooling (Eclipse MAT, VisualVM) | [Q43](#q43-how-do-you-diagnose-memory-leaks-and-oom-errors-in-long-running-java-applications) | Candidate cited unclosed JDBC connections: always use `try-with-resources` and enable `spring.datasource.hikari.leak-detection-threshold`. |
| Minor GC vs. Major GC | [Q42](#q42-how-does-garbage-collection-work-gc-roots-reference-types-and-what-are-minor-gc-major-gc-and-full-gc) | Young Gen (Minor) pauses scale with *live* objects; Old Gen (Major/Full) dominates tail latency in oversized heaps. |
| Why lambdas were introduced & difference from anonymous classes | [Q15](#q15-what-problem-did-lambda-expressions-solve-how-do-they-differ-from-anonymous-inner-classes-and-what-are-effectively-final-variables) | Lambdas use `invokedynamic` (`LambdaMetafactory`) — no per-class `.class` file, and `this` refers to the enclosing class. |
| Spring Bean lifecycle + `@PostConstruct` / `@PreDestroy` | [Q53](#q53-walk-through-the-complete-spring-bean-lifecycle-internally-from-instantiation-to-destruction) | `@PostConstruct` runs *between* `BeanPostProcessor.postProcessBeforeInitialization` and `afterPropertiesSet()` (not *after* `afterPropertiesSet()`). |
| When to use `prototype` scope over `singleton` | [Q54](#q54-compare-spring-bean-scopes-and-explain-when-to-use-prototype-over-singleton) | Avoid injecting a `prototype` bean directly into a `singleton` without `ObjectProvider<T>` or `@Lookup` — otherwise it's created only once! |
| Externalizing secrets (DB passwords) | [Q62](#q62-how-do-spring-profiles-configurationproperties-and-externalized-secrets-work--and-what-happens-if-conflicting-profiles-are-active-or-db-urls-are-hardcoded)–[Q63](#q63-how-do-you-rotate-secrets-eg-db-password-api-key-without-restarting-a-spring-boot-application) | **Correction:** Candidate suggested saving DB passwords in `application.properties`. Never commit plaintext secrets to Git; inject from Vault, AWS Secrets Manager, or K8s Secrets. |
| Global exception handling (`@RestControllerAdvice` / `@ExceptionHandler`) | [Q65](#q65-why-might-restcontrolleradvice-fail-to-catch-exceptions-or-return-500-instead-of-400-on-validation-errors) | Keep filter/security exceptions (`401`/`403`) in `AuthenticationEntryPoint` / `AccessDeniedHandler`. |
| Modifying an entity inside `@Transactional` without `save()` | [Q72](#q72-what-is-the-role-of-entitymanager-dto-projections-and-hibernate-dirty-checking) | Managed entities in the Persistence Context flush changes automatically via Hibernate dirty checking at commit/flush time. |
| Retry vs. Circuit Breaker in microservices | [Q88](#q88-compare-timeout-retry-circuit-breaker-and-fallback--and-handle-a-feign-5s-timeout-against-a-6s-tuesday-batch-spike) | Retry only idempotent calls with exponential backoff + Full Jitter; Circuit Breaker trips open to fail fast and halt cascading load. |
| Saga pattern vs. Two-Phase Commit (2PC) | [Q87](#q87-why-is-transactional-insufficient-in-microservices-compare-two-phase-commit-2pc-vs-the-saga-pattern) | Saga replaces distributed locking with local ACID transactions + idempotent compensating actions. |
| Fixing a colleague's non-thread-safe Singleton | [Q11](#q11-what-is-the-best-way-to-implement-a-thread-safe-singleton-in-java-and-how-can-reflection-or-serialization-break-it) | Prefer `enum` Singleton (or Initialization-on-Demand Holder); if lazy DCL is required, `volatile` prevents half-constructed object publication. |

---

### S1. Describe a real concurrency bug (e.g., two threads overwriting transaction status `SUCCESS` vs. `FAILED`). How do you actually fix it?

*(Live-interview correction: the candidate resolved a transaction-status race condition with a local `synchronized` block.)*

- **Why a `synchronized` block alone is dangerous:** It only serializes threads inside **one JVM instance**. In a Kubernetes deployment with multiple pods (or across async Kafka consumers + webhook callbacks), two pods still execute `SELECT status` → compute → `UPDATE status` concurrently, overwriting `SUCCESS` with `FAILED` (classic **lost update** / invalid state transition).
- **Principal fix — enforce state transitions atomically in the database:**
  ```sql
  -- Atomic conditional transition (works across all pods without distributed locks)
  UPDATE transactions
     SET status = 'SUCCESS', version = version + 1, updated_at = CURRENT_TIMESTAMP
   WHERE id = :txId
     AND status = 'PENDING';
  ```
  Inspect the affected row count (`updated == 1`). If `0`, another worker already transitioned the row — treat as a safe no-op or conflict rather than blindly overwriting a terminal state.
- **Alternative (JPA):** Add `@Version` for optimistic locking (`OptimisticLockException` on concurrent write) or pair with a strict state-machine enum validator rejecting terminal-to-terminal transitions.
- **Debugging path:** Correlate interleaved events via structured logs (`txId`, `thread`, `podId`, `traceId`), reproduce under `CountDownLatch`-synchronized concurrency tests, and capture thread dumps (`jcmd <pid> Thread.print`) if lock contention appears.

---

### S2. How do you configure an `@Async` executor in Spring Boot, and what happens if you do NOT configure a custom `TaskExecutor`?

*(Live-interview correction: the candidate stated Spring Boot defaults to `ForkJoinPool`. That is incorrect.)*

What actually happens depends on whether Spring Boot auto-configuration is active:
1. **Plain Spring Framework (`@EnableAsync` without Boot's `TaskExecutionAutoConfiguration`):** Falls back to **`SimpleAsyncTaskExecutor`**, which spawns a **brand-new non-pooled OS thread per invocation** — causing native thread exhaustion / OOM under traffic spikes.
2. **Spring Boot (`TaskExecutionAutoConfiguration`, Boot 2.1–3.x):** Auto-configures a `ThreadPoolTaskExecutor` named `applicationTaskExecutor` with:
   - `corePoolSize = 8`
   - `queueCapacity = Integer.MAX_VALUE` (**unbounded queue!**)
   - `maxPoolSize = Integer.MAX_VALUE` (never even scales past 8 threads because an unbounded queue never fills!)
   - Risk: slow tasks pile up in heap memory until `OutOfMemoryError: Java heap space`.
   - Note: With `spring.threads.virtual.enabled=true` (Boot 3.2+ / Java 21), Boot swaps in a virtual-thread-based `SimpleAsyncTaskExecutor` (still wrap downstream calls in a `Semaphore` / bulkhead to avoid swamping DB pools).

**Production configuration (bounded queue + explicit rejection + context propagation + graceful shutdown):**
```java
@Configuration
@EnableAsync
public class AsyncConfig implements AsyncConfigurer {

    @Bean(name = "notifyExecutor")
    public Executor notifyExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(8);
        executor.setMaxPoolSize(32);
        executor.setQueueCapacity(200);
        executor.setThreadNamePrefix("notify-async-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(30);
        executor.setTaskDecorator(runnable -> {
            Map<String, String> mdc = MDC.getCopyOfContextMap();
            return () -> {
                if (mdc != null) MDC.setContextMap(mdc);
                try {
                    runnable.run();
                } finally {
                    MDC.clear(); // prevent context leak across pooled threads
                }
            };
        });
        executor.initialize();
        return executor;
    }

    @Override
    public AsyncUncaughtExceptionHandler getAsyncUncaughtExceptionHandler() {
        return (ex, method, params) ->
            log.error("Async failure in {} with params={}", method.getName(), params, ex);
    }
}
```

> **Gotchas:** Calling `@Async("notifyExecutor")` from *inside the same bean* (`this.send()`) bypasses the AOP proxy and runs synchronously. Also, `CallerRunsPolicy` provides backpressure but will stall Tomcat request threads if the downstream queue stays saturated — prefer `AbortPolicy` + metric alert when strict HTTP latency SLOs apply.

---

### S3. What is the difference between `Callable<V>` and `Runnable`?

| Dimension | `Runnable` | `Callable<V>` |
|:---|:---|:---|
| Package | `java.lang` (Java 1.0) | `java.util.concurrent` (Java 1.5) |
| Abstract method | `void run()` | `V call() throws Exception` |
| Return value | None (`void`) | Generic value `V` via `Future<V>` |
| Checked exceptions | Cannot throw checked exceptions (must catch internally) | Allowed (`throws Exception`, surfaced as `ExecutionException` on `future.get()`) |
| Works with `new Thread(...)`? | Yes | No — requires `ExecutorService.submit()` or wrapping in `FutureTask<V>` |
| Exception handling trap | Uncaught runtime exception hits `UncaughtExceptionHandler` via `execute()` | `submit()` **swallows** exceptions inside `Future` until `future.get()` is called |

---

### S4. What is the difference between a `synchronized` method and a `synchronized` block, and when should you choose each?

| Aspect | `synchronized` Method | `synchronized` Block |
|:---|:---|:---|
| Bytecode mechanism | `ACC_SYNCHRONIZED` flag on method metadata (implicit monitor acquire/release) | Explicit `monitorenter` / `monitorexit` bytecode instructions (plus exception-table release) |
| Lock target (monitor) | `this` (instance method) or `MyClass.class` (static method) | **Any explicit object reference** — best practice is a `private final Object lock = new Object()` |
| Critical section scope | Entire method body (holds lock during logging, I/O, validation) | **Minimal shared-state mutation only** — higher throughput, lower contention |
| Encapsulation hazard | External code calling `synchronized(yourBean)` shares the exact same monitor! | Private lock object prevents external callers from accidentally deadlocking with your internals |

**When to choose:** Almost always prefer a **`synchronized` block on a private `final` lock object** (or `ReentrantLock` when you need `tryLock(timeout)`, interruptibility, or fairness). Use a `synchronized` method only when the entire tiny method mutates internal state guarded by `this` and external monitor sharing is acceptable. *(Java 21 note: before JDK 24 JEP 491, blocking I/O inside `synchronized` pins Virtual Threads to their OS carrier thread — prefer `ReentrantLock` for I/O-heavy virtual-thread paths!)*

---

### S5. A method implementation throws a checked exception, but the interface method it overrides does not declare it. How do you handle this?

By **JLS §8.4.8.3**, an overriding method **cannot declare broader or new checked exceptions** than the overridden interface method — `javac` rejects `throws IOException` or `throws SQLException` at compile time.

**Three valid options (in order of preference):**
1. **Wrap in a domain-specific unchecked exception (preserving the cause):**
   ```java
   public Order loadOrder(String id) {
       try {
           return jdbcRepository.fetch(id);
       } catch (SQLException ex) {
           throw new OrderPersistenceException("Failed to load order " + id, ex);
       }
   }
   ```
   *(For standard I/O in lambdas/Streams, Java provides `java.io.UncheckedIOException`.)*
2. **Handle & recover locally** if the error is genuinely expected and recoverable (e.g., returning `Optional.empty()` or falling back to cache) — *never swallow silently*.
3. **Evolve the interface contract** only if you own all callers and the checked failure is a true business outcome callers must explicitly handle (rare in modern Spring services, where unchecked domain exceptions + `@RestControllerAdvice` dominate).

---

### S6. How do you design a custom exception hierarchy in a Spring Boot microservice?

Use a **shallow, semantic hierarchy** anchored on an abstract unchecked base carrying a stable machine-readable error code — never create 40 empty subclasses mirroring HTTP status codes:

```java
public sealed abstract class ApplicationException extends RuntimeException
        permits ResourceNotFoundException, BusinessRuleViolationException,
                ExternalDependencyException {

    private final String errorCode;
    private final HttpStatus status;

    protected ApplicationException(String errorCode, HttpStatus status,
                                   String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
        this.status = status;
    }

    public String errorCode() { return errorCode; }
    public HttpStatus status() { return status; }
}
```
- **Why this scales:** `@RestControllerAdvice` needs **one** `@ExceptionHandler(ApplicationException.class)` to map every domain failure consistently to RFC 9457 `ProblemDetail` (`type`, `title`, `status`, `detail`, `errorCode`, `traceId`).
- **Distinguish retryable vs. non-retryable:** Marking `ExternalDependencyException` separately lets Resilience4j `retry` and `circuitBreaker` ignore `4xx` domain validation errors (`BusinessRuleViolationException`).
- **Performance note:** Only suppress stack trace generation (`writableStackTrace = false` in `super(msg, cause, enableSuppression, false)`) for ultra-high-frequency expected control-flow exceptions — keep full traces for unexpected faults.

---

### S7. What is exception chaining, and why is it critical in production?

**Exception chaining** links a higher-level domain exception to the underlying root-cause `Throwable` via `super(message, cause)` (or `initCause()`), creating a `Caused by:` chain across architectural layers:
- **Preserves forensic evidence:** Logs keep the exact low-level line number, SQL state, or socket error (`SocketTimeoutException` → `PaymentGatewayException`), instead of throwing away the root cause with `throw new PaymentException("failed")`.
- **Enforces layer abstraction & security:** Callers and HTTP clients see a clean, safe domain message (`PAYMENT_FAILED`), while engineers retain the full root cause in server logs and APM tools.
- **Anti-pattern:** Never log *and* rethrow the exact same exception at every layer ("log-and-throw spam") — wrap/enrich when translating layer boundaries, and **log once** at the global handler or transaction boundary.

---

### S8. If Java has an automatic Garbage Collector, why do memory leaks still happen in production?

GC only reclaims objects that are **unreachable** from **GC Roots** (active thread stacks, `static` fields, JNI references, monitor locks, loaded classes). A Java memory leak occurs whenever objects become **logically dead** yet remain **strongly reachable** ("loitering objects"):
- **Unbounded `static` or singleton caches** (`Map<String, Object>` without eviction/TTL — use **Caffeine** with `maximumSize` + `expireAfterWrite`).
- **`ThreadLocal` values in pooled threads** when `.remove()` is omitted in a `finally` block (values survive as long as the Tomcat worker thread lives!).
- **Registered listeners/callbacks** that are never deregistered.
- **Non-static inner classes** holding an implicit `OuterClass.this` reference escaping past the outer object's lifetime.
- **Unclosed OS/native resources** (JDBC `Connection`/`ResultSet`, `InputStream`, `Deflater`, direct `ByteBuffer`) — Java heap may look fine while **off-heap / native RSS** triggers a container **OOMKill (exit code 137)**.

---

### S9. In which scenarios would you avoid Streams and prefer a plain `for` loop (and vice versa)?

| Prefer a Plain `for` Loop When... | Prefer Streams When... |
|:---|:---|
| You need early exit with complex control flow (`break`, `continue`, labeled jumps, bidirectional indexing) | Expressing declarative `filter` → `map` → `collect` / `groupingBy` pipelines on collections |
| Body throws **checked exceptions** (avoids ugly `try/catch` wrapping inside lambdas) | Building readable immutable transformations without mutating shared external lists |
| **Hot-path / low-allocation loops** over huge primitive arrays (Stream pipelines + boxing + lambda captures add overhead) | One-pass aggregations (`Collectors.summarizingDouble`, `partitioningBy`) where clarity outweighs nanoseconds |
| You must mutate multiple accumulators/state variables safely in order | Composing reusable `Predicate`/`Function` steps or using primitive specializations (`IntStream`) |

> **Subtle trap:** `stream.peek()` and mutating external state inside `forEach()` make pipelines fragile and non-parallelizable — keep Stream lambdas **stateless and side-effect-free**.

---

### S10. What happens step-by-step when a Spring Boot application starts (`SpringApplication.run`)?

1. **Bootstrap & `SpringApplication` construction:** Infers `WebApplicationType` (`SERVLET`, `REACTIVE`, or `NONE`) from classpath classes, loads `BootstrapRegistryInitializer`, `ApplicationContextInitializer`, and `ApplicationListener` implementations via `META-INF/spring.factories`.
2. **Startup listeners & `Environment` preparation:** Fires `ApplicationStartingEvent`, parses CLI args (`--server.port`), builds `ConfigurableEnvironment` (profiles, env vars, `application.yml`/`.properties`, Config Server), fires `ApplicationEnvironmentPreparedEvent`, and prints the banner.
3. **`ApplicationContext` creation:** Instantiates `AnnotationConfigServletWebServerApplicationContext` (for Spring MVC) and binds the `Environment`.
4. **Bean definition loading:** Loads the primary `@SpringBootApplication` source, runs `@ComponentScan` (registering bean definitions), processes `@Configuration` classes and `@EnableAutoConfiguration` (`AutoConfiguration.imports` filtered by `@Conditional*`).
5. **`context.refresh()` (the heavy phase):**
   - Runs `BeanFactoryPostProcessor`s (e.g., `ConfigurationClassPostProcessor`, placeholder resolution).
   - Registers `BeanPostProcessor`s (autowiring, AOP proxies, `@Async`, `@Transactional`).
   - Starts the **embedded web server** (`onRefresh()` creates Tomcat/Jetty/Undertow connector).
   - Pre-instantiates all non-lazy **singleton beans** (DI + lifecycle callbacks).
   - Publishes `ContextRefreshedEvent`.
6. **Ready phase:** Starts listening for HTTP traffic, invokes `ApplicationRunner` and `CommandLineRunner` beans in `@Order`, and fires `ApplicationStartedEvent` → `ApplicationReadyEvent`.

---

### S11. How does `@ComponentScan` work internally, and what happens if a `@Component` class is outside the base package?

*(Live-interview correction: the candidate stated Spring uses reflection during component scanning. In reality, Spring avoids eager class loading.)*

- **How it actually works:** `ClassPathBeanDefinitionScanner` searches classpath resources matching `**/*.class` under the configured base package(s) (by default, the package of the `@SpringBootApplication` class). For each `.class` file, it uses **ASM bytecode parsing** (`MetadataReader` / `SimpleMetadataReader`) to inspect stereotype annotations (`@Component`, `@Service`, `@Repository`, `@Controller`, `@Configuration`) **without calling `ClassLoader.loadClass()`** — saving memory and startup time until the bean definition actually passes filters.
- **If a class is outside the base package:**
  - It is **never scanned**, no `BeanDefinition` is registered, and startup fails with `NoSuchBeanDefinitionException` when another bean tries to inject it (or a `@RestController` silently returns `404` and a `@RestControllerAdvice` silently stops catching errors!).
- **Fixes:** Place `@SpringBootApplication` at the **root package** (e.g., `com.company.orders`), add explicit `@ComponentScan(basePackages = {"com.company.orders", "com.company.shared"})`, or — for reusable external libraries — expose beans via a Spring Boot **Auto-Configuration** entry in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.

---

### S12. Compare `@ConfigurationProperties` vs. `@Value` in Spring Boot.

| Dimension | `@Value("${...}")` | `@ConfigurationProperties(prefix = "...")` |
|:---|:---|:---|
| Granularity | Single scalar property per field/parameter | Groups cohesive hierarchical config into one typed POJO or Java `record` |
| Relaxed binding | **No** (exact key name required) | **Yes** (`app.max-retries`, `APP_MAX_RETRIES`, `app.maxRetries` all bind) |
| Validation | Not supported via JSR-380 annotations | First-class `@Validated` + `@NotBlank`, `@Min`, `@DurationMin` (fails fast at boot!) |
| Immutability | Fields typically non-final (or verbose constructor params) | Immutable Java `record` constructor binding out of the box (Boot 3+) |
| SpEL support | **Yes** (`#{...}` expressions, arithmetic, bean refs) | No (pure property binding) |
| Testability & IDE help | Scattered strings across classes | Single mockable bean + `spring-boot-configuration-processor` autocomplete metadata |

**Rule of thumb:** Use `@ConfigurationProperties` for structured app/integration config (`payment.*`, `kafka.*`); reserve `@Value` for rare standalone scalars or SpEL expressions.

---

### S13. How does Spring Boot resolve property precedence across CLI args, environment variables, and `application.properties`?

Spring Boot orders `PropertySource`s inside `Environment` from **highest priority (wins)** to **lowest priority** (key subset of the full 16-level order):

1. **Command-line arguments** (`--server.port=9090`)
2. **`SPRING_APPLICATION_JSON`** (inline JSON env var / system property)
3. **Java System properties** (`-Dserver.port=9090`)
4. **OS Environment variables** (`SERVER_PORT=9090`)
5. **External profile-specific config** (`./config/application-prod.yml` outside the JAR)
6. **External base config** (`./config/application.yml` outside the JAR)
7. **Packaged profile-specific config** (`classpath:application-prod.yml`)
8. **Packaged base config** (`classpath:application.yml`)
9. **`@PropertySource`** annotations & default properties (`SpringApplication.setDefaultProperties`)

> **Production tip:** Remember `SPRING_APPLICATION_JSON` and CLI args override env vars, which override packaged YAML — making **12-factor container overrides** trivial without rebuilding JARs. Debug the winning source of any key via **`GET /actuator/env/{propertyName}`** (keep management port internal and sensitive values redacted!).

---

### S14. Give the exact HTTP status codes for validation failure, not found, unauthorized vs. forbidden, internal error, and successful `DELETE`.

*(Critical live-interview correction: the candidate answered **`403` for Unauthorized** and **`200`/`201` for `DELETE`**. Fix both immediately!)*

| Scenario | Exact Status Code | Principal Nuance |
|:---|:---|:---|
| Validation failure (malformed body / failed `@Valid`) | **`400 Bad Request`** | Return structured field-level errors (`ProblemDetail`); use **`422 Unprocessable Content`** only for syntactically valid JSON failing business semantics (optional convention). |
| Unauthenticated (missing/expired/invalid JWT) | **`401 Unauthorized`** | Despite the historic RFC name, `401` means **"Who are you?"** (authentication failed). Include `WWW-Authenticate` header when applicable. |
| Forbidden (valid JWT, missing role/scope/ownership) | **`403 Forbidden`** | `403` means **"I know who you are, but you cannot do this"** (authorization failed). |
| Resource not found | **`404 Not Found`** | Note: returning `404` instead of `403` for *another tenant's* resource ID avoids leaking resource existence (IDOR enumeration). |
| Internal server error | **`500 Internal Server Error`** | Log full stack trace internally; return sanitized message + `traceId` only. |
| Successful `DELETE` | **`204 No Content`** *(preferred)* or **`200 OK`** | Return `204` when no response body is sent; `200` if returning the deleted representation/summary; `202 Accepted` if queued asynchronously. *(Never `201 Created` on `DELETE`!)* |

---

### S15. How do you prevent leaking stack traces, SQL errors, or internal bean names in Spring Boot API responses?

1. **Disable default error leakage in `application.yml`:**
   ```yaml
   server:
     error:
       include-stacktrace: never
       include-message: never
       include-binding-errors: never
       include-exception: false
   ```
2. **Return RFC 9457 `ProblemDetail` from a catch-all `@RestControllerAdvice`:**
   ```java
   @RestControllerAdvice
   public class GlobalExceptionHandler {

       private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

       @ExceptionHandler(Exception.class)
       public ProblemDetail handleUnexpected(Exception ex, HttpServletRequest req) {
           String traceId = Optional.ofNullable(MDC.get("traceId"))
               .orElseGet(() -> UUID.randomUUID().toString());
           log.error("Unhandled exception traceId={} method={} path={}",
               traceId, req.getMethod(), req.getRequestURI(), ex);

           ProblemDetail pd = ProblemDetail.forStatusAndDetail(
               HttpStatus.INTERNAL_SERVER_ERROR,
               "An unexpected error occurred. Reference the traceId with support.");
           pd.setTitle("Internal Server Error");
           pd.setProperty("traceId", traceId);
           return pd;
       }
   }
   ```
3. **Never expose raw `SQLException` / `DataIntegrityViolationException` strings:** They leak table names, column constraints, and database engine versions (OWASP **CWE-209**). Map constraint violations to safe domain codes (e.g., `409 Conflict` with `"Email already registered"`).

---

### S16. In Spring Data JPA / Hibernate, compare `save()`, `persist()`, `merge()`, and `saveOrUpdate()`.

*(Complements [Q78](#q78-compare-save-flush-and-saveandflush-and-explain-what-happens-when-save-succeeds-inside-a-transaction-that-later-throws), which covers `save()` vs. `flush()` vs. `saveAndFlush()`.)*

| Method | API | Allowed Entity States | Return Value & Semantics | Hibernate 6 / Boot 3 Status |
|:---|:---|:---|:---|:---|
| `save(e)` | Spring Data `CrudRepository` | Transient (new) or Detached | Returns managed instance; delegates to `persist()` if `isNew()` else `merge()` | Standard (watch extra `SELECT` when manually assigning IDs without `Persistable<ID>`!) |
| `persist(e)` | Standard JPA `EntityManager` | **Transient only** (`PersistentObjectException` / `EntityExistsException` if detached with existing ID) | `void` — transitions passed instance itself into **managed** state | Standard |
| `merge(e)` | Standard JPA `EntityManager` | Transient or **Detached** | **Returns a *different* managed copy** — the original passed instance stays **detached**! (Forgetting to reassign `e = em.merge(e)` silently drops later edits!) | Standard |
| `saveOrUpdate(e)` | Legacy Hibernate `Session` | Transient or Detached | `void` — decides `INSERT` vs. `UPDATE` from ID/unsaved-value | **Deprecated in Hibernate 6** (removed in Hibernate 7) — use `persist()` / `merge()` |

---

### S17. Explain the Bulkhead pattern in microservices and compare Resilience4j's two bulkhead implementations.

A **Bulkhead** (named after watertight compartments in a ship's hull) isolates concurrency capacity per downstream dependency so one slow or hung partner API **cannot exhaust your entire Tomcat thread pool** and bring down unrelated healthy endpoints.

| Dimension | Semaphore Bulkhead (`SemaphoreBulkhead`) | Thread-Pool Bulkhead (`ThreadPoolBulkhead`) |
|:---|:---|:---|
| Thread model | Runs on the **caller's thread**; gates entry via atomic semaphore counter | Dedicated bounded **`ThreadPoolExecutor` + bounded queue** per dependency |
| Overhead | Near-zero (no context switch, no queue copy) | Higher (thread pool memory + context switching + `CompletableFuture` return type) |
| Timeout / interrupt on hung socket? | **No** — caller thread remains blocked until socket read timeout fires | **Yes** — caller can time out while pool thread absorbs the stall |
| Best suited for | High-throughput non-blocking calls, Java 21 **Virtual Threads**, or fast bounded local limits | Classic blocking servlet calls to flaky/slow external APIs |

```yaml
resilience4j:
  bulkhead:
    instances:
      paymentClient:
        max-concurrent-calls: 20
        max-wait-duration: 50ms # fail fast instead of queueing indefinitely
```

> **Stacking order matters:** Outer `Retry` → `CircuitBreaker` → `RateLimiter` → `TimeLimiter` → `Bulkhead` (Resilience4j default aspect order — confirm carefully when combining `@Retry` with `@CircuitBreaker` so retries don't spam an already-open circuit!).

---

### S18. How do you ensure a Kafka / queue event is NOT processed twice in the database (idempotent consumer)?

*(Complements HTTP `POST` `Idempotency-Key` in [Q91](#q91-what-are-idempotent-apis-why-is-post-not-naturally-idempotent-and-how-do-you-prevent-duplicate-post-mutations).)*

Because brokers like Kafka deliver **at-least-once** by default (consumer crashes *after* DB commit but *before* offset commit → redelivery), you must deduplicate **inside the exact same local ACID database transaction** as the business mutation (**Transactional Inbox Pattern**):

```sql
CREATE TABLE processed_events (
    event_id      UUID PRIMARY KEY,
    consumer_name VARCHAR(64) NOT NULL,
    processed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

```java
@Transactional
public void handleOrderPaid(OrderPaidEvent event) {
    int inserted = jdbc.update("""
        INSERT INTO processed_events (event_id, consumer_name)
        VALUES (?, 'billing-service')
        ON CONFLICT (event_id) DO NOTHING
        """, event.eventId());

    if (inserted == 0) {
        log.info("Duplicate event ignored: {}", event.eventId());
        return; // safe idempotent no-op — let consumer commit offset
    }

    ledgerService.recordPayment(event); // executes atomically in same TX!
}
```
- **Why this beats "SELECT then INSERT":** `SELECT` followed by `INSERT` races under concurrent consumer threads. Relying on the DB `PRIMARY KEY` / `UNIQUE` constraint (`ON CONFLICT DO NOTHING` or catching `DataIntegrityViolationException`) is atomic and race-free.
- **Day-2 maintenance:** Add a retention/TTL job (or daily range partitions) so `processed_events` stays compact and index-cached; pair with the **Transactional Outbox** on the producer side for end-to-end reliability.

---

### S19. A table has 10 million rows and a query is timing out. What is your systematic fix?

Never jump straight to "add an index" or "shard the DB." Follow an evidence-driven checklist:

1. **Measure first with `EXPLAIN (ANALYZE, BUFFERS)`** (PostgreSQL) or `EXPLAIN ANALYZE` (MySQL 8+): identify `Seq Scan` / full table scans, wrong join order, temp disk sorts (`external merge Disk`), or stale planner stats (`ANALYZE table`).
2. **Design the right B+Tree composite index (ESR rule):** Order columns by **E**quality predicates first → **S**ort columns → **R**ange predicates (respecting the leftmost-prefix rule). Add `INCLUDE (...)` columns for a **covering index** (`Index Only Scan`) on hot read paths.
3. **Fix non-sargable queries** that silently bypass indexes:
   - Replace `WHERE DATE(created_at) = '2026-01-01'` with `WHERE created_at >= '2026-01-01' AND created_at < '2026-01-02'`.
   - Fix implicit type mismatches (e.g., passing a string `'123'` for a `BIGINT` column or mismatched collation).
   - Avoid leading wildcards (`LIKE '%foo'`) on B+Tree — use trigram (`pg_trgm`) GIN index or OpenSearch/Elasticsearch.
4. **Fix pagination & payload bloat:** Replace deep `OFFSET 500000 LIMIT 20` with **keyset (seek) pagination** (`WHERE (created_at, id) < (:cursorTs, :cursorId) ORDER BY created_at DESC, id DESC LIMIT 20`), and stop `SELECT *`.
5. **Scale storage/read tier only after SQL is clean:** Time-based **table partitioning** (for pruning + fast archival drops), **read replicas** (for analytical/reporting queries), **Redis caching** for hot unchanging lookups, and explicit JDBC statement timeouts so one runaway query can't starve the pool.

---

### S20. You have 5 microservices — how do you trace a single request end-to-end across all of them?

Use **OpenTelemetry (via Micrometer Tracing in Spring Boot 3.x)** propagating **W3C Trace Context** headers:

1. **Context propagation (`traceparent`):** The edge API Gateway creates a globally unique **128-bit `traceId`** and a root **64-bit `spanId`**:
   `traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`
   Every downstream service keeps the same `traceId`, generates a new child `spanId`, and records `parentSpanId` — forming a causal waterfall tree.
2. **Transport coverage:** Auto-instrumented HTTP (`RestClient`, `WebClient`, `OpenFeign`), **async executors** (via Micrometer `ContextSnapshot` / `TaskDecorator`), and **Kafka/RabbitMQ** (propagate `traceparent` in message headers, never lose trace across async hops!).
3. **Log + trace correlation:** Configure Logback/Log4j2 JSON pattern with `traceId` and `spanId` from **MDC** so clicking any span in **Grafana Tempo / Jaeger / Zipkin / AWS X-Ray** jumps straight to the matching logs in **Loki / ELK**.
4. **Production sampling:** Use **head-based sampling** (e.g., 1–10% at high QPS) to bound ingestion cost, or **tail-based sampling** in the **OpenTelemetry Collector** to keep 100% of error (`5xx`) and slow (`p99`) traces while dropping routine fast `200 OK` calls.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 4 Years Experience Java Mock Interviews

Across all 12 transcribed mock interviews in this volume, **80% of candidate misses had nothing to do with syntax** — candidates got tripped up when interviewers probed *one layer deeper* past memorized buzzwords ("What happens if both beans are `@Primary`?", "What if `REQUIRES_NEW` runs under load?", "Why didn't `POST` deduplicate?"). Use this playbook to separate yourself from the 4-year median immediately.

### 1. The Four-Step "Senior Framing" Strategy

Before writing a line of code or naming a Spring annotation, spend the first 30–60 seconds framing your answer like an engineer who has carried a pager:

1. **State the Core Physical Invariant:**
   * *Define the non-negotiable guarantee upfront:* memory visibility and happens-before ordering in JMM, single-database ACID boundary in `@Transactional`, immutable keys in hash tables, or idempotent mutation on network retries.
2. **Quantify the Hardware / Capacity Physics:**
   * *Anchor scaling answers in real math:* Little's Law (`L = λ × W`) when explaining why slow downstream services exhaust Tomcat threads; HikariCP pool sizing (`2 × CPU Cores + Effective Spindles`); `Integer` cache bounds (`-128..127`); `HashMap` treeification Poisson math (`threshold = 8`, `minCap = 64`).
3. **Highlight Partial Degradation & Failure Boundaries:**
   * *Proactively call out what breaks under load:* connection pool deadlocks on `REQUIRES_NEW`, `ForkJoinPool.commonPool()` starvation from blocking `parallelStream()`, single-threaded `@Scheduled` starvation, cache stampedes, and retry storms without jitter.
4. **Address Day-2 Operations & Observability:**
   * *Finish past the happy path:* mention W3C Trace IDs in OpenTelemetry, `/actuator/startup` for slow boot diagnosis, heap dumps + MAT/JFR for memory leaks, Testcontainers in CI, and backward-compatible expand-and-contract migrations.

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional` on the helper method and used `try-catch` / checked exceptions — why didn't it roll back?"
* **Junior/Mid Answer:** *"Maybe `@EnableTransactionManagement` is missing or Spring Boot didn't scan the class."*
* **Principal Rebuttal:**
  > *"Two separate proxy mechanics break `@Transactional` silently with zero compiler warning. First, **AOP self-invocation**: calling `this.helper()` inside the same class bypasses the CGLIB subclass proxy completely — and `private`/`final` methods can never be overridden by CGLIB anyway. Second, **rollback defaults**: Spring only rolls back on unchecked `RuntimeException` and `Error`; checked exceptions commit unless you specify `@Transactional(rollbackFor = Exception.class)`. Always extract collaborating methods into a separate bean and verify rollback behavior with an integration test against real SQL (Testcontainers)."*

#### Trap 2: "Our downstream payment partner takes 6s on Tuesdays, so let's raise the Feign timeout from 5s to 10s — problem solved?"
* **Junior/Mid Answer:** *"Yes, bumping the timeout to 10 seconds gives the downstream service enough room to finish and stops the timeout exceptions."*
* **Principal Rebuttal:**
  > *"Blindly doubling timeouts turns a Tuesday slowdown into a **full cascading outage**. By Little's Law (`L = λ × W`), doubling response time doubles in-flight worker threads held open at the exact same arrival rate — exhausting your Tomcat pool and taking down completely unrelated healthy endpoints. The right fix is isolating the Feign client behind a **Bulkhead + Circuit Breaker (Resilience4j)**, verifying **idempotency** before retrying with Full Jitter, moving non-interactive Tuesday workflows to **async messaging (Kafka)**, and fixing or scheduling the batch contention at the source."*

#### Trap 3: "To fix `LazyInitializationException` and N+1 queries, shouldn't we just set `FetchType.EAGER` on the relationship?"
* **Junior/Mid Answer:** *"Yes, eager loading fetches everything up front so the session never closes on an uninitialized proxy."*
* **Principal Rebuttal:**
  > *"`FetchType.EAGER` does **not** solve N+1 — it guarantees N+1 on every single query in the entire codebase, even when callers don't need the child rows, causing Cartesian blowups and wasted heap! `@ManyToOne` and `@OneToOne` already default to `EAGER` in JPA, which is itself a footgun. Keep **all** associations `LAZY`, disable `spring.jpa.open-in-view=false`, and fetch exact required graphs per use case with `JOIN FETCH`, `@EntityGraph`, `@BatchSize`, or flat DTO projections."*

#### Trap 4: "`volatile` keeps our shared counter synchronized across threads, right? And `ConcurrentHashMap` stops duplicate `orderId` processing in prod?"
* **Junior/Mid Answer:** *"Yes, `volatile` makes threads always read the latest value, and `ConcurrentHashMap` is thread-safe so it prevents duplicate orders."*
* **Principal Rebuttal:**
  > *"`volatile` emits JMM memory barriers for **visibility and ordering**, NOT atomicity — `count++` is still a 3-step non-atomic read-modify-write that loses updates under concurrency. Use `AtomicLong` or `LongAdder` (striped cells under high contention). Likewise, `ConcurrentHashMap` only protects **one JVM heap**; behind a load balancer with 5 pods, two pods simultaneously process the same `orderId`. True duplicate prevention requires a **durable DB `UNIQUE` constraint** or atomic conditional `UPDATE ... WHERE status = 'PENDING'` (optionally fronted by Redis `SET NX PX` to shed load, never as the sole source of truth)."*

#### Trap 5: "We use `POST` with retries so it's idempotent, and we run `parallelStream()` to call 3 microservices faster."
* **Junior/Mid Answer:** *"Calling the API again with retries ensures the request succeeds, and `parallelStream()` automatically uses multiple threads to speed up the 3 HTTP calls."*
* **Principal Rebuttal:**
  > *"`POST` is **not** naturally idempotent — retrying a timed-out `POST /payments` double-charges the customer unless protected by a client-supplied **`Idempotency-Key`** backed by a unique DB constraint storing the request fingerprint and cached response. And never put blocking HTTP/DB I/O inside `parallelStream()`: all parallel streams share the single JVM-wide **`ForkJoinPool.commonPool()`**, so slow calls starve every parallel task across your entire Spring Boot app. Use `CompletableFuture.supplyAsync(..., customBoundedExecutor).orTimeout(...)` or Java 21 Virtual Threads instead."*

#### Trap 6: "Just store the `Employee` object in `HashMap` or `LinkedHashMap` wrapped in `ConcurrentHashMap` for a thread-safe LRU cache."
* **Junior/Mid Answer:** *"Override `equals()` on `Employee` and put the `LinkedHashMap` inside a `ConcurrentHashMap` so it's thread-safe."*
* **Principal Rebuttal:**
  > *"Three bugs at once: (1) overriding `equals()` without `hashCode()` routes equal keys to different buckets; (2) any **mutable field** in a map key turns an update into an unreachable silent memory leak; (3) wrapping `LinkedHashMap` inside `ConcurrentHashMap` doesn't exist as a valid LRU guard — and even `ReadWriteLock` breaks `LinkedHashMap(accessOrder=true)` because `get()` *mutates* the linked list! Use an exclusive `ReentrantLock` around `LinkedHashMap` (or **Caffeine** in production) and strictly immutable `record` keys."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **`HashMap` internals** | *"Stores key-value pairs using hashCode and becomes a tree in Java 8."* | *"Power-of-2 mask `(n-1)&hash`, load factor `0.75`, perturbs upper bits, treeifies at bin size `8` AND capacity `>= 64` (Poisson math), untreeifies at `6`."* |
| **`ConcurrentHashMap`** | *"Locks the bucket instead of the whole map."* | *"Java 7 used 16 `Segment` locks; Java 8+ uses lock-free `volatile` reads, CAS for empty bins, `synchronized` on bin head node, striped `CounterCell[]`, forbids `null`."* |
| **Spring `@Transactional`** | *"Rolls back the DB if an error happens."* | *"CGLIB proxy interception, fails on `private`/`final`/self-invocation, commits on checked exceptions without `rollbackFor`, `REQUIRES_NEW` risks HikariCP pool deadlock."* |
| **JPA N+1 & Pagination** | *"Use `EAGER` or `JOIN FETCH` with `Pageable`."* | *"Keep `LAZY`, disable OSIV (`false`), `JOIN FETCH` + `Pageable` triggers in-memory pagination (`HHH90003004`); fix with `@BatchSize`, two-step ID query, or keyset cursor."* |
| **Bulkhead / Timeouts** | *"Increase Feign timeout and add `@Retryable`."* | *"Little's Law thread exhaustion, decreasing hop budgets, Resilience4j Bulkhead + Circuit Breaker, Full Jitter backoff, retry **only** idempotent operations."* |
| **Memory Leak Triage** | *"Restart the pod when we get `OutOfMemoryError`."* | *"Auto-dump on OOM (`-XX:+HeapDumpOnOutOfMemoryError`), analyze Dominator Tree in Eclipse MAT, watch Old Gen baseline post-Full-GC, continuous JFR/async-profiler."* |
| **Duplicate Prevention** | *"Use `synchronized` or `ConcurrentHashMap`."* | *"Works only inside 1 JVM; multi-pod needs DB `UNIQUE` / conditional `UPDATE` + two-tier `Idempotency-Key` (Redis fast lock + durable SQL ledger)."* |
| **Monolith vs. Microservices** | *"Microservices are always cleaner and more scalable."* | *"Start with Modular Monolith; Prime Video cut >90% cost consolidating serverless Step Functions/S3 chatter back into shared-memory monolith."* |
| **Private Method Testing** | *"Use PowerMock or skip testing it."* | *"Test observable behavior via public contract, or extract complex logic into a cohesive package-private collaborator; reserve reflection for unrefactorable legacy code."* |
| **Singleton Pattern** | *"Use double-checked locking with `synchronized`."* | *"`enum` Singleton is concise, JVM-thread-safe, reflection-proof, and serialization-proof; if lazy DCL is required, `volatile` prevents half-constructed reordering."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
