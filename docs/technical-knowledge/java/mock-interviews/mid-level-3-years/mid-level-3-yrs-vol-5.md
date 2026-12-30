---
id: mid-level-3-yrs-vol-5
title: "Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 5)"
description: "Deduplicated principal-level Q&A bank synthesized from 12 real GenZ Career mock interviews (3 Years Experience)."
tags:
  - java
  - spring-boot
  - mock-interview
  - interview-questions
---

# Java & Spring Boot Mock Interviews: 3 Years Experience (Vol. 5)

A high-signal, deduplicated Q&A bank distilled from **12 real GenZ Career mock interviews** targeting the **2.5–3.7 years experience band**. Every repeated question is merged once with citations to all videos that asked it, every YouTube ASR typo and interviewer/candidate misconception is corrected, and every answer is elevated to **Principal Engineer depth**—covering JVM bytecode, JMM memory barriers, B+Tree storage physics, Spring proxy internals, and real production failure modes.

## 📋 Interview Sessions Covered

| # | Session Title | YOE | Duration | Key Focus Areas |
| :--- | :--- | :---: | :---: | :--- |
| 1 | Java Spring Boot 3.4 Yrs Interview Experience | 3.4 Yrs | 35m | Strings, SCP, immutability, serialization, DI/IoC, REST/status codes, JWT, PGP, embedded servers, Git (`cherry-pick`, `rebase`) |
| 2 | Java Spring Boot 2.5 Yrs Interview Experience | 2.5 Yrs | 41m | OpenFeign, Eureka, Actuator, SLF4J/Logback, CORS, `RestTemplate`/`WebClient`, JPA pagination, Maven parallel builds, `TimSort`, `volatile`, exceptions |
| 3 | Java Spring Boot 2 Years 11 Months Interview Experience | 2.9 Yrs | 32m | `ConcurrentHashMap`, `serialVersionUID`, JMM/G1, Spring Boot 2→3, bean scopes, `char[]` passwords, secrets, stereotypes, JPA hierarchy, circuit breaker |
| 4 | Java Spring Boot 2.5 Years Interview Experience | 2.5 Yrs | 35m | REST best practices, `ResponseEntity`, wrapper immutability, GC/memory leaks, `Comparable`, `java.time`, Hibernate cascade, Java 8→17 migration, sum of digits |
| 5 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 30m | Sync/async microservices, idempotent HTTP, DTO design, `LinkedHashSet`, functional interfaces, `try-with-resources`, `volatile` vs `Atomic`, PowerMock, JWT, average salary |
| 6 | Java Spring Boot 3.2 Years Interview Experience | 3.2 Yrs | 33m | Multiple inheritance, diamond problem, abstract/marker interfaces, covariant returns, SCP, autoboxing, `Iterator`/`ListIterator`, `finalize()`, Metaspace, SQL procs |
| 7 | Java Spring Boot 2.8 Years Interview Experience | 2.8 Yrs | 32m | ClassLoaders, `static`, `enum`, Java 8 lambdas/`reduce`, `HashMap` treeification, `IdentityHashMap`/`WeakHashMap`, `Runnable`/`Callable`, YAML vs properties, indexing, odd sums |
| 8 | Java Spring Boot 2.9 Years Interview Experience | 2.9 Yrs | 35m | `==` vs `equals()`, JMM, `final`, `HashMap` internals, DI types, Bean lifecycle, `@DependsOn`, profiles, `@Transactional`, Kafka/Redis, cron, capitalize strings |
| 9 | Java Spring Boot 3.2 Years Interview Experience | 3.2 Yrs | 32m | ClassLoaders, GC/profiling, `partitioningBy`, `ForkJoinPool`, auto-config, `Pageable`, Git merge/rebase, Maven multi-module, Saga, circuit breaker, JUnit 5/Mockito, odd-index sum |
| 10 | Java Spring Boot 3.6 Years Interview Experience | 3.6 Yrs | 33m | Streams vs loops, functional interfaces, anonymous classes, interface evolution, `ArrayList`/`LinkedList`, `TreeSet`, `PriorityQueue`, `CompletableFuture.allOf()`, circular DI, native SQL |
| 11 | Java Spring Boot 3.7 Years Interview Experience | 3.7 Yrs | 38m | Auto-config exclude/override, `@Conditional`, DB integration, starter parent, `@PreAuthorize`, `static` method hiding, generics, GC circular refs, single-thread deadlock, sum of primes |
| 12 | Java Spring Boot 3 Years Interview Experience | 3 Yrs | 31m | `@SpringBootApplication`, custom starters, `@Controller` vs `@RestController`, WebFlux, AOP, JWT, `@MockBean`, GC algorithms, Java 11 `HttpClient`, `Semaphore`, `wait`/`notify`, class rules |

---

## 1. Core Java & OOP

### Q1. `String` vs `StringBuilder` vs `StringBuffer`, and how does `+` concatenation work internally?
*(Asked in: jW1szeP78HE, 1NhaxIURbhM)*

| Class | Mutability | Thread Safety | Backing Store (JDK 9+) | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `String` | Immutable | Inherently thread-safe | `private final byte[] value` + `byte coder` (Compact Strings) | Keys, constants, config, cross-thread sharing |
| `StringBuilder` | Mutable | **Not** thread-safe | Resizable `byte[]` (amortized doubling) | Single-threaded loop/query building |
| `StringBuffer` | Mutable | Thread-safe (`synchronized` methods) | Resizable `byte[]` + intrinsic monitor lock | Rare legacy shared-buffer cases (prefer local `StringBuilder`) |

* **Under the Hood of `+`:**
  * **Compile-time constants** (`"a" + "b"`) are folded by `javac` into a single literal `"ab"`.
  * **JDK 8 runtime concat** compiled into `new StringBuilder().append(a).append(b).toString()`. Inside a loop, each iteration allocates a fresh `StringBuilder` + `char[]`, causing `O(n²)` copying and heavy Eden GC churn.
  * **JDK 9+ runtime concat** emits an `invokedynamic` call to `StringConcatFactory.makeConcatWithConstants`, which pre-computes the exact target length and allocates a single `byte[]` via a generated `MethodHandle`. Even on JDK 21, **loop concatenation must still use `StringBuilder`** because each iteration produces a brand-new `String` snapshot.
* **Correction:** Objects created via `new String("abc")` are still **immutable** (contrary to a slip in `MwuVGWyKN8c`)—they simply allocate an extra wrapper object on the general heap alongside the pooled literal.

### Q2. Why is `String` immutable, what predefined immutable classes exist, and what happens if it were mutable?
*(Asked in: jW1szeP78HE, BaUNxkvbqcE, jdfMA5a2bj0)*

* **Four Engine Reasons:**
  1. **String Constant Pool (SCP) safety:** Multiple references share one literal instance; mutating one would silently corrupt unrelated variables (aliasing bug).
  2. **Security:** `String` carries file paths, JDBC URLs, class names, and auth headers. If mutable, a caller could pass a validated path and flip it on another thread (TOCTOU attack) before the OS syscall executes.
  3. **Cached `hashCode()`:** `String` lazily caches its hash in an `int hash` field (`hashIsZero` added in JDK 15+), making `HashMap`/`HashSet` lookups avoid recomputing `31 * h + c`. Mutable strings would permanently orphan map entries.
  4. **Lock-free thread safety:** Zero synchronization overhead when shared across threads.
* **Predefined Immutable Classes:** All wrapper classes (`Integer`, `Long`, `Double`, `Boolean`, `Character`, `Byte`, `Short`, `Float`), `BigInteger`, `BigDecimal`, `UUID`, `URI`, `Path`, `java.time.*` (`LocalDate`, `Instant`, `Duration`), and `List.of(...)` / `Map.of(...)` unmodifiable collections.
* **GC Trade-off:** Heavy transient `String` creation increases Eden allocation rate, but modern G1GC/ZGC reclaim short-lived Young Gen objects in microseconds via bump-the-pointer allocation—the real risk is **unbounded retention** (e.g., `String.intern()` misuse or caching raw payloads in static maps).

### Q3. How do you design a truly immutable class in Java, and why are `static` / private constructors a common misconception?
*(Asked in: jW1szeP78HE, 1NhaxIURbhM, cJOaj2sAxJI)*

* **Transcript Correction:** In `1NhaxIURbhM`, the candidate confused Singleton with Immutability by requiring `private static final` fields and a `private` constructor. An immutable class holds **per-instance** `private final` fields (not `static`), and its constructor may be `public`.
* **Contract for True Immutability (or use a Java 17+ `record`):**
  1. Declare class `final` (or make constructors `private` + expose static factory methods) so subclasses cannot add mutable state or override getters.
  2. All fields `private final` (the JMM guarantees **safe publication** via a `StoreStore` / release freeze action at constructor exit—no half-constructed reads on other threads).
  3. Zero setters or mutating methods.
  4. **Defensive copies** for mutable fields (`Date`, `List`, arrays) in *both* constructor and getter (`List.copyOf(...)` / `.clone()`).

```java
public final class PaymentCommand {
    private final String id;
    private final BigDecimal amount;
    private final List<String> tags;

    public PaymentCommand(String id, BigDecimal amount, List<String> tags) {
        this.id = Objects.requireNonNull(id);
        this.amount = Objects.requireNonNull(amount);
        this.tags = List.copyOf(Objects.requireNonNull(tags)); // unmodifiable snapshot
    }

    public String id() { return id; }
    public BigDecimal amount() { return amount; }
    public List<String> tags() { return tags; }
}
```

### Q4. Explain the String Constant Pool (SCP), `intern()`, and memory optimization.
*(Asked in: jW1szeP78HE, 1LvYusL0rcY, MwuVGWyKN8c)*

* **Location:** Moved from PermGen to the **main Heap** in Java 7, so unused interned strings can be garbage collected and OOM PermGen errors disappeared.
* **Structure:** Internally a fixed-size C++ `StringTable` hash map in the JVM (default `-XX:StringTableSize=65536` in JDK 11+). Literals (`"abc"`) are resolved at class-load time into the pool; `new String("abc")` allocates a distinct heap object pointing to the same underlying `byte[]` backing (or copying in older impls) with a unique object identity.
* **`intern()` Gotcha:** Calling `s.intern()` on high-cardinality user inputs (UUIDs, request IDs) floods the native `StringTable`, elongating hash chains and inflating GC root-scanning pause times.

### Q5. `==` vs `equals()`, default `Object.equals()`, and the authentication bug if `==` is used.
*(Asked in: jW1szeP78HE, 1NhaxIURbhM, cJOaj2sAxJI)*

* **`==`:** Compares raw bit patterns on the stack—numeric value for primitives, **object reference addresses** for objects.
* **`Object.equals(Object)`:** Defaults to `return (this == obj);`. `String`, wrappers, and `record` override it for value/content equality.
* **Auth Bug:** Comparing `request.getUsername() == stored.getUsername()` compares memory addresses. Deserialized JSON/DB strings live on the heap, **not** at the same reference as pooled literals—so valid logins return `false` (`==` fails). Even worse, for passwords, neither `==` nor `String.equals()` should be used: hash with Argon2id/bcrypt and compare digests with **`MessageDigest.isEqual(a, b)`** (constant-time) to prevent timing side-channel attacks.
* **When `==` is `true` and `equals()` is `false`?** Impossible for any well-behaved `equals()` contract (reflexivity requires `x.equals(x) == true`), **except** `Double.NaN == Double.NaN` is `false` while `Double.valueOf(NaN).equals(Double.valueOf(NaN))` is `true` (and vice versa is a broken `equals` override!). Note: in `cJOaj2sAxJI`, the candidate inverted the question by illustrating `new String("123") == new String("123")` (`false`) vs `.equals()` (`true`).

### Q6. Why is `char[]` preferred over `String` for storing passwords in Java?
*(Asked in: 1NhaxIURbhM, jdfMA5a2bj0)*

* `String` is immutable and may sit in the Heap / SCP until an arbitrary future GC cycle (or forever if interned). Any heap dump (`jmap`), core dump, or compromised monitoring agent exposes the plaintext secret.
* A `char[]` (or `byte[]`) can be explicitly wiped with `Arrays.fill(password, '\0')` immediately after verifying or deriving the hash.
* **Principal Caveat:** In modern web backends, JSON deserialization into `char[]` still leaves plaintext in Netty/Tomcat byte buffers, and G1GC relocation can copy arrays before zeroing. Treat this as **defense-in-depth**: never log DTOs, avoid binding passwords as `String` in `toString()` (exclude in Lombok `@ToString`), and hash immediately on arrival.

### Q7. How do you implement "undo deleted comment" / reverse large text blocks efficiently?
*(Asked in: jW1szeP78HE)*

* **Two angles (the interviewer blended UI undo with backend design):**
  * **Backend Undo (Production):** Never physically `DELETE` user comments. Use a **soft-delete state column** (`status = 'ACTIVE' | 'DELETED'`, `deleted_at TIMESTAMP`, `deleted_by`) with an index filtered by `status = 'ACTIVE'`. Undo is an idempotent `PATCH /comments/{id}/restore` (often within a TTL grace window before a scheduled purge job deletes rows for GDPR compliance).
  * **In-memory Text Reversal:** For large blocks, avoid `s += ch` (`O(n²)`). Use `new StringBuilder(text).reverse().toString()` (`O(n)` with surrogate-pair awareness in JDK `AbstractStringBuilder.reverse()` so UTF-16 emojis aren't corrupted). For collaborative editors, store **CRDT / operational-transform delta commands** (Memento/Command pattern) instead of full text snapshots.

### Q8. What is Java Serialization, `serialVersionUID`, and why is Java native serialization discouraged?
*(Asked in: jW1szeP78HE, 1NhaxIURbhM)*

* **Mechanism:** Converts an object graph (`implements Serializable`) to a binary byte stream (`ObjectOutputStream`) and reconstructs it (`ObjectInputStream`) bypassing constructors.
* **`serialVersionUID`:** A 64-bit version stamp verified at deserialization. If omitted, the JVM synthesizes a brittle SHA-1 hash from class modifiers, fields, and method signatures—adding a single field/method causes `InvalidClassException` when reading older payloads. Always declare `private static final long serialVersionUID = 1L;` if you must use it.
* **Security & Production Warning:** Native Java deserialization is a notorious **Remote Code Execution (RCE)** vector via gadget chains (`readObject()` executes arbitrary classpath code). Modern systems use **JSON (Jackson)**, **Protobuf**, or **Avro** with explicit schema evolution rules.

### Q9. How does Java achieve platform independence?
*(Asked in: 1LvYusL0rcY)*

* `javac` compiles `.java` source to **platform-neutral JVM bytecode (`.class`)**, a standardized stack-machine instruction set.
* Each OS/architecture (Linux x64, macOS ARM64, Windows) ships its own **platform-specific JVM** that interprets bytecode and JIT-compiles hot paths (C1/C2 tiered compilation) directly into native machine instructions.
* *Write Once, Debug Everywhere* nuance: File path separators, default charsets (UTF-8 by default since JDK 18, JEP 400), line endings, and native JNI libs still require discipline.

### Q10. Why was OOP introduced (beyond naming the 4 pillars), and why use getters/setters over public fields?
*(Asked in: jdfMA5a2bj0, JnZ2WoI1xnI)*

* **Why OOP:** Procedural code couples global mutable state directly with functions—changing a struct layout breaks every caller. OOP groups **state + invariants together** (encapsulation), enables **substitutable contracts** (polymorphism via interfaces), and isolates change blast radius (modularity).
* **Getters/Setters vs Public Fields:**
  * Public mutable fields leak representation and cannot enforce invariants (`balance >= 0`), trigger lazy loading, return defensive copies, or maintain binary compatibility if you later add validation.
  * **Principal Takeaway:** Blindly generating Lombok `@Data` getters/setters for every field produces an **anemic domain model**—prefer rich domain methods (`account.debit(amount)`) or immutable `record`s for DTOs.

### Q11. Overloading vs Overriding, Method Hiding, and Covariant Return Types.
*(Asked in: GMJYh0OGYVs, 1LvYusL0rcY, KGhVrZvrdcc, _U5eMWiUL7w)*

| Dimension | Overloading | Overriding | Method Hiding (`static`) |
| :--- | :--- | :--- | :--- |
| Binding | Compile-time (static, `invokevirtual` sig chosen by `javac`) | Runtime (dynamic dispatch via vtable) | Compile-time (resolved by **reference type**) |
| Parameters | Must differ (count, type, or order) | Must be identical | Must be identical |
| Return Type | Cannot differ *alone* | Same or **covariant subtype** | Same or covariant subtype |
| Exceptions | Unrestricted | Cannot throw broader checked exceptions | Unrestricted |

* **Transcript Correction (`GMJYh0OGYVs`):** The interviewer proposed overloading `int getSpeed()` with `double getSpeed()` in the same class—**this does not compile**! Return type is NOT part of the JVM method signature for overloading resolution.
* **Covariant Return Type:** Since Java 5, a subclass overriding `Animal create()` may declare `Dog create()`. Bytecode emits a **bridge method** returning `Animal` that delegates to `Dog create()` to keep binary compatibility.
* **Subclass + Overloaded Superclass (`KGhVrZvrdcc`):** Overload resolution picks the best-matching signature at **compile time** using the declared reference type; dynamic dispatch then invokes the subclass's override if that exact signature was overridden.

### Q12. Multiple inheritance, the Diamond Problem, and Java 8 `default`/`static` interface conflicts.
*(Asked in: 1LvYusL0rcY, MwuVGWyKN8c, JnZ2WoI1xnI)*

* **Classes:** Java forbids multiple class inheritance to avoid ambiguous inherited **instance state** (C++ requires virtual base classes) and constructor ordering conflicts.
* **Interfaces:** Interfaces hold no instance state (`public static final` constants only). Since Java 8, interfaces support `default` and `static` methods (and `private` helper methods since Java 9—correcting the `JnZ2WoI1xnI` candidate who said interfaces can't have `static` methods).
* **Diamond Resolution Rules:**
  1. **Class wins** over interface `default` method.
  2. **More specific sub-interface wins** over parent interface.
  3. **Tie = compile error:** Implementing class must explicitly override and disambiguate using `InterfaceA.super.foo()`.
* **Static Interface Methods:** Not inherited by implementing classes—must be invoked as `MyInterface.helper()`.

### Q13. Abstract class vs Interface, and why can't you instantiate an abstract class?
*(Asked in: 1LvYusL0rcY)*

* An abstract class cannot be instantiated because it may declare incomplete (`abstract`) methods lacking bytecode bodies; Java enforces this at compile time (`new Foo()` fails), though you *can* create an anonymous subclass `new Foo() { ... }`. It *still has constructors*, invoked via `super(...)` by concrete subclasses to initialize shared fields.
* **Rule of Thumb:** Choose an **interface** for capabilities/contracts (`Comparable`, `Closeable`, DI ports). Choose an **abstract class** only when closely related subclasses share **mutable state**, constructors, or template-method orchestration (`AbstractQueuedSynchronizer`).

### Q14. What is a Marker Interface, and how does the JVM distinguish classes that implement it?
*(Asked in: 1LvYusL0rcY)*

* An interface with zero abstract methods (`Serializable`, `Cloneable`, `RandomAccess`).
* **How Java Distinguishes:** Runtime `instanceof` checks (e.g., `Collections.binarySearch` checks `list instanceof RandomAccess` to choose indexed access vs iterator traversal) or JVM native checks (`ObjectOutputStream` checks `obj instanceof Serializable`, `Object.clone()` checks `Cloneable`).
* **Modern Alternative:** Annotations (`@Entity`, `@Service`) carry richer typed metadata and parameters; marker interfaces remain useful only when you want **compile-time type constraints** (`<T extends Serializable>`).

### Q15. `Object` as root superclass, `toString()` on `null`, and `enum` design.
*(Asked in: 1LvYusL0rcY, BaUNxkvbqcE, jdfMA5a2bj0)*

* Every non-`Object` class implicitly extends `java.lang.Object` so universal contracts (`equals`, `hashCode`, `toString`, `getClass`, `wait`/`notify`, `clone`) exist uniformly for collections, locks, and reflection.
* **`null.toString()`:** Throws `NullPointerException`. Avoid using `String.valueOf(obj)` (returns `"null"`), `Objects.toString(obj, "default")`, or `Optional.ofNullable(obj).map(Object::toString).orElse("default")`.
* **`enum`:** Implicitly extends `java.lang.Enum<E>`, is `final`, has a `private` constructor, and creates one static singleton instance per constant at class load. Prevents invalid magic strings/ints and gives compile-time type safety, exhaustive `switch` expressions (Java 17/21), and built-in thread-safe singleton guarantees (immune to reflection and serialization attacks).

### Q16. Static keyword, static execution order, and calling non-static members from `static`.
*(Asked in: jdfMA5a2bj0, _U5eMWiUL7w)*

* `static` binds a field/method/nested class to the `Class<?>` metadata object in **Metaspace** (objects referenced by static fields live on the Heap!), not to instances.
* **Why `static` cannot access instance fields directly:** No `this` reference is passed on the operand stack of a `static` method (`invokestatic` vs `invokevirtual`).
* **Exact Initialization Order (first load + `new Child()`):**
  1. Parent `static` fields & `static {}` blocks (textual order)
  2. Child `static` fields & `static {}` blocks (textual order)
  3. Parent instance fields & `{}` blocks → Parent constructor
  4. Child instance fields & `{}` blocks → Child constructor
* Note: Methods (static or instance) do **not** run automatically on class load—only when invoked (correcting `_U5eMWiUL7w`).

### Q17. `final` keyword, modifying a `final` object reference, and autoboxing/int↔String conversions.
*(Asked in: GMJYh0OGYVs, 1LvYusL0rcY, cJOaj2sAxJI, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **`final`:**
  * Variable: Reference/primitive value cannot be **reassigned** (but internal mutable state of the referenced object *can* still mutate—e.g., `final List<String> list = new ArrayList<>(); list.add("x");` is legal!).
  * Method: Cannot be overridden (note: `final` alone does not guarantee inlining—the JIT decides inlining dynamically via profiling).
  * Class: Cannot be subclassed (`String`, `Integer`).
* **Autoboxing Pitfalls:** Wrapping `int → Integer` inside tight loops allocates millions of short-lived objects (outside the `-128..127` `IntegerCache`!), spiking GC pressure. Also beware `NullPointerException` when unboxing a `null` `Integer` inside ternary expressions (`flag ? null : 0`).
* **Conversions:** `int → String`: `Integer.toString(n)` or `String.valueOf(n)` (avoid `"" + n` ambiguity). `String → int`: `Integer.parseInt(s)` (returns primitive, no boxing) vs `Integer.valueOf(s)` (returns cached `Integer`).

### Q18. Packages, same class name in two packages, top-level class visibility, and constructor/class rules.
*(Asked in: GMJYh0OGYVs, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Same Class Name in Different Packages:** Perfectly legal (e.g., `java.util.List` vs `java.awt.List`). Import one and reference the other with its **Fully Qualified Name (FQN)** to avoid ambiguous import compile errors.
* **Top-level Class Visibility:** **Only `public` or package-private** (default). A top-level class **cannot** be `private` or `protected` (correcting `JnZ2WoI1xnI`, where the candidate claimed `protected` is legal). Only nested/inner classes can be `private`/`protected`.
* **Constructors:**
  * `javac` synthesizes a no-arg default constructor *only* if no explicit constructor is declared. Frameworks like Jackson/Hibernate historically needed a no-arg constructor for reflection instantiation (`Class.getDeclaredConstructor().newInstance()`).
  * Constructors can be overloaded and `private` (for Singletons/static factories).
  * A class can have zero fields/methods (marker class) and **cannot** extend itself (cyclic inheritance compile error).
* **How to create an object (5 ways):** `new`, `Constructor.newInstance()` (reflection—preferred over deprecated `Class.newInstance()`), `clone()`, deserialization, `MethodHandle`/factory methods.

### Q19. Error vs Exception, Checked vs Unchecked, multi-catch, and Custom Exceptions.
*(Asked in: 1NhaxIURbhM, GMJYh0OGYVs, Z8iH3IBMsT8, jdfMA5a2bj0, cJOaj2sAxJI, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **`Error` vs `Exception`:** Both extend `Throwable`. `Error` signals unrecoverable JVM/environment failures (`OutOfMemoryError`, `StackOverflowError`, `NoClassDefFoundError`)—never swallow them. `Exception` models recoverable application conditions.
* **Checked vs Unchecked:** Checked (`IOException`, `SQLException`) force compile-time `try/catch` or `throws` declaration (use sparingly at I/O boundaries where callers can genuinely recover). Unchecked (`RuntimeException` subclasses) represent programming bugs or domain failures (`OrderNotFoundException`)—preferred in Spring because `@Transactional` **rolls back on unchecked exceptions and `Error`s by default, NOT checked exceptions**.
* **Multi-catch (Java 7+):** `catch (JsonProcessingException | IllegalArgumentException e)` **is** legal (correcting `JnZ2WoI1xnI`), provided exceptions have no subclass relationship and `e` is implicitly `final`.
* **Custom Runtime Exception:** Extend `RuntimeException` (NOT `Exception`—correcting `jdfMA5a2bj0`), preserve the root cause constructor `(String msg, Throwable cause)`, and include structured error codes for `@RestControllerAdvice`.

### Q20. `try-with-resources`, `finally` execution edge cases, and exceptions in static initializer blocks.
*(Asked in: GMJYh0OGYVs, Z8iH3IBMsT8, 1LvYusL0rcY, JnZ2WoI1xnI)*

* **`try-with-resources` (Java 7+):** Automatically closes any `AutoCloseable` resource in **reverse declaration order**—even if exceptions occur. If both the `try` body and `close()` throw, the primary exception is preserved and the `close()` exception is attached via **`Throwable.addSuppressed()`** (plain `try/finally` silently overwrites the original exception!).
* **`try` without `catch`?** Yes—`try { ... } finally { ... }` and `try-with-resources` alone are both valid. Multiple `finally` blocks are illegal.
* **`return` inside `try`/`catch`:** `finally` **always runs** before returning. (Never `return` inside `finally`—it silently discards exceptions and prior return values.)
* **When `finally` does NOT execute:** `System.exit(n)`, `Runtime.getRuntime().halt(n)`, fatal JVM crash (`SIGKILL` / `hs_err_pid`), infinite loop/hang before `finally`, or daemon thread aborted when all non-daemon threads finish.
* **Exception in `static {}` block:** If uncaught, the JVM wraps it in **`ExceptionInInitializerError`** and marks the class initialization state as **erroneous**—every subsequent reference throws `NoClassDefFoundError` for the lifetime of that `ClassLoader`.

### Q21. Java Generics, Reflection, Inner Classes, and modern Java 17/21 features (`record`, `sealed`).
*(Asked in: BaUNxkvbqcE, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Generics & Type Erasure:** Provide compile-time type safety and eliminate casts. At compile time, `javac` erases `<T>` to its upper bound (`Object` or `Comparable<T>`) and inserts synthetic casts. To write a generic sort method:

```java
public static <T extends Comparable<? super T>> void sortList(List<T> list) {
    list.sort(Comparator.naturalOrder());
}
```
  * Note: Use PECS—`? extends T` for producers (read), `? super T` for consumers (write). Primitives cannot be generic type arguments (use boxed types or specialized streams like `IntStream`).
* **Reflection:** Inspects/invokes types at runtime (`java.lang.reflect`). Powers Spring DI, Hibernate proxies, and Jackson, but bypasses encapsulation, complicates GraalVM AOT native images, and is slower unless cached/converted to `MethodHandle`/`LambdaMetafactory`.
* **Inner Classes:** Non-static inner classes hold an **implicit synthetic reference (`this$0`)** to their enclosing outer instance—a classic memory leak if handed to a long-lived thread pool! Always prefer **`static` nested classes** unless outer instance state is truly needed.
* **Modern LTS (`record` & `sealed`):**
  * `record` (Java 16/17): Final immutable data carrier with auto-generated canonical constructor, accessors, `equals`, `hashCode`, `toString` (ideal for DTOs/events).
  * `sealed` classes/interfaces (Java 17): Restrict permitted subtypes (`permits Card, Upi`), enabling exhaustive pattern-matching `switch` (Java 21) without defensive `default` branches.

### Q22. Design Patterns: Thread-Safe Singleton (DCL, Cloning), Factory, Builder, and Open-Closed Principle.
*(Asked in: GMJYh0OGYVs, 1NhaxIURbhM, Z8iH3IBMsT8, MwuVGWyKN8c, JnZ2WoI1xnI)*

* **Singleton Attacks & Bulletproof Fixes:**
  * *Why naive lazy Singleton fails:* Two threads pass `if (instance == null)` concurrently and instantiate twice.
  * *Why DCL needs `volatile`:* Without `volatile`, CPU/JIT instruction reordering can allocate memory, assign the reference to `instance`, and *then* run the constructor—another thread reads a non-null, half-initialized object!
  * *Breaking via `clone()` / Reflection / Serialization:* Override `clone()` to throw `CloneNotSupportedException`, guard the constructor if non-null, implement `readResolve()`—or simply use an **`enum` Singleton** (JVM-guaranteed single instance).

```java
// Preferred class-based lazy Singleton (JLS thread-safe class init)
public final class ConfigRegistry {
    private ConfigRegistry() {}
    private static final class Holder {
        static final ConfigRegistry INSTANCE = new ConfigRegistry();
    }
    public static ConfigRegistry getInstance() { return Holder.INSTANCE; }
}
```
* **Factory vs Builder:**
  * **Factory Method / Simple Factory:** Encapsulates *which concrete subtype* to construct based on runtime input (`PaymentProcessorFactory.of(PaymentMode.UPI)`), decoupling callers from `new`.
  * **Builder:** Solves telescoping constructors for objects with many optional/validated fields; enforces immutability before returning (`build()`).
* **Open-Closed Principle (OCP):** Modules should be open for extension (new strategies/plugins implementing an interface) and closed for modification (no growing `if/else` chains when adding a new payment rail).

---

## 2. Java 8, Streams & Live Coding Problems

### Q23. Why was Java 8 introduced (beyond listing features)?
*(Asked in: jdfMA5a2bj0)*

* **Hardware & Paradigm Shift:** Single-core clock scaling stalled; multi-core CPUs required **declarative data pipelines** where *what* to compute is separated from *how* to iterate/parallelize (`Spliterator` + `ForkJoinPool`).
* **Boilerplate & Null/Date Pain:** Verbose anonymous inner classes made callbacks unreadable; `java.util.Date`/`SimpleDateFormat` were mutable and not thread-safe; `Optional` explicitly encoded absence in return types rather than silent `null` propagation.
* **Library Evolution Without Breaking Compatibility:** `default` methods allowed Oracle to add `.stream()` and `.forEach()` directly onto `Collection` and `Iterable` without breaking millions of existing custom implementations.

### Q24. Functional Interfaces, Lambdas, Type Inference, and is `Comparable` a Functional Interface?
*(Asked in: BaUNxkvbqcE, Z8iH3IBMsT8, jdfMA5a2bj0, MwuVGWyKN8c)*

* **Functional Interface:** An interface with **exactly one abstract method (SAM)**. It *can* have any number of `default`, `static`, and `private` methods, plus abstract re-declarations of `java.lang.Object` methods (`equals`, `hashCode`, `toString`)—correcting `MwuVGWyKN8c`, where the candidate claimed `default`/`static` methods aren't allowed!
* **How Lambdas Work Under the Hood:** Unlike anonymous inner classes (which generate separate `.class` files and hold `this`), lambdas compile via **`invokedynamic` + `LambdaMetafactory`**, lazily binding the target functional interface instance at runtime (zero extra `.class` bloat; non-capturing lambdas are reused as singletons!).
* **Type Inference:** `javac` infers lambda parameter types from the **target context** (method signature / assignment type), so `(a, b) -> a + b` works without repeating `(Integer a, Integer b)`.
* **Transcript Clash — Is `Comparable<T>` a Functional Interface?**
  * *Truth (JLS §9.8):* Technically **yes**—`Comparable<T>` has a single abstract method `compareTo(T)`, so it satisfies the SAM rule and *can* be targeted by a lambda. **However**, it intentionally omits `@FunctionalInterface` because `Comparable` defines intrinsic natural ordering tied to a class's identity (usually consistent with `equals`), whereas functional interfaces model reusable stateless behaviors (`Comparator<T>` *is* annotated `@FunctionalInterface`).

### Q25. `Predicate` vs `Function` vs `Consumer` vs `Supplier` (Invoice Processing Scenario).
*(Asked in: Z8iH3IBMsT8, MwuVGWyKN8c)*

| Interface | Method | Input → Output | Invoice Scenario (`Z8iH3IBMsT8`) |
| :--- | :--- | :--- | :--- |
| `Predicate<T>` | `boolean test(T)` | `T → boolean` | Check if an invoice is overdue (`inv -> inv.dueDate().isBefore(today)`) |
| `Function<T, R>` | `R apply(T)` | `T → R` | Transform / return updated invoice status (`inv -> inv.withStatus(OVERDUE)`) |
| `Consumer<T>` | `void accept(T)` | `T → void` | Print or emit invoice details (`log::info` / `System.out::println`) |
| `Supplier<T>` | `T get()` | `() → T` | Lazily supply a new invoice instance (`Invoice::new`) |

* **GC/Perf Note:** For primitives, prefer `IntPredicate`, `ToIntFunction`, `IntConsumer`, `IntSupplier` to avoid boxing overhead.

### Q26. Anonymous Inner Class vs Lambda Expression.
*(Asked in: MwuVGWyKN8c)*

* Anonymous classes can extend abstract classes or implement multi-method interfaces, maintain mutable instance fields, and bind `this` to the anonymous class itself.
* Lambdas work **only** for functional interfaces, require captured local variables to be **effectively final**, bind `this` lexically to the enclosing class, and avoid generating one `.class` file per call site.

### Q27. Intermediate vs Terminal Operations, `reduce()`, and Stream Immutability.
*(Asked in: BaUNxkvbqcE, jdfMA5a2bj0, MwuVGWyKN8c)*

* **Intermediate (`filter`, `map`, `flatMap`, `distinct`, `sorted`, `peek`):** **Lazy**—they only append a pipeline stage; zero elements move until a terminal operation runs. Note: `sorted()`/`distinct()` are *stateful* intermediate ops (buffer elements).
* **Terminal (`collect`, `reduce`, `sum`, `count`, `findFirst`, `anyMatch`):** Triggers execution (loop fusion + short-circuiting like `findFirst()`). Once consumed, a `Stream` cannot be reused (`IllegalStateException`).
* **`reduce()`:** Folds elements into a single result (`identity`, `accumulator`, `combiner` for parallel streams). Identity must be a true mathematical identity (`0` for sum, `1` for product) or parallel results corrupt!
* **Stream Immutability:** Pipelines never mutate the backing collection (`list.stream().filter(...)` leaves `list` untouched), eliminating shared-state side effects if lambdas stay pure.

### Q28. Streams vs Collections, and Streams vs Traditional `for` Loops (Performance).
*(Asked in: Z8iH3IBMsT8, 1LvYusL0rcY, MwuVGWyKN8c)*

* **Streams vs Collections:** Collections are **in-memory data structures** supporting random access/mutation/multiple iterations. Streams are **single-pass, lazily computed pipelines** over a source (collection, I/O, generator).
* **Performance Truth (Correcting `1LvYusL0rcY`):** Streams are **NOT faster** than traditional `for` loops on small/medium sequential lists—lambda indirection, boxing, and `Spliterator` setup add slight overhead. Traditional loops (and primitive arrays) win in ultra-hot numeric loops or when you need early `break`/`return` or checked exceptions. Streams win for **readability**, composable multi-step transforms, and **`parallelStream()`** only on large, CPU-bound, stateless, splittable sources (never block I/O inside `parallelStream()`—it starves the JVM-wide `ForkJoinPool.commonPool()`!).

### Q29. `Collections.sort()` vs `Stream.sorted()`.
*(Asked in: GMJYh0OGYVs)*

* `Collections.sort(list)` / `list.sort(cmp)` mutates the list **in place** using `TimSort` (zero extra list wrapper, rejects unmodifiable lists with `UnsupportedOperationException`).
* `list.stream().sorted(cmp).toList()` leaves the source **immutable**, buffers elements into an internal array, sorts with `TimSort`, and returns a new list.

### Q30. `Collectors.groupingBy()` vs `Collectors.partitioningBy()`.
*(Asked in: KGhVrZvrdcc)*

* `groupingBy(classifier)` groups elements into `Map<K, List<T>>` for arbitrary keys (`Employee::department`), omitting empty buckets.
* `partitioningBy(predicate)` is a specialized binary partition returning `Map<Boolean, List<T>>`—**always contains both `true` and `false` keys** (even when one list is empty!), avoiding null-key checks.

### Q31. Java 8 `java.time` API vs Legacy `Date` / `Calendar` / `SimpleDateFormat`.
*(Asked in: BaUNxkvbqcE, jdfMA5a2bj0)*

* **Why Legacy Failed:** `java.util.Date` was mutable, 1900-offset years, 0-indexed months; `SimpleDateFormat` stored mutable calendar state internally, causing silent data corruption when stored as `static final` across threads!
* **Java 8 `java.time` (JSR-310):** Immutable, thread-safe, ISO-8601 based: `Instant` (UTC epoch timeline for DB/events), `LocalDate`/`LocalTime`/`LocalDateTime` (wall-clock, no zone), `ZonedDateTime` (DST-aware scheduling), `Duration` (nanoseconds/seconds) vs `Period` (years/months/days). Always inject a `Clock` bean for deterministic unit tests.

### Q32. Live Coding: Sum of All Digits of a Number Using Streams
*(Asked in: BaUNxkvbqcE)*

> **Transcript Fix:** The interviewer tried `Stream.of(String.valueOf(n).split(""))`—which creates a `Stream<String[]>` of length 1 (not `Stream<String>`!)—and tried collecting `summingInt` into an `int`. Below are the clean, zero-regex Java 17/21 solutions.

```java
public static int sumOfDigits(int number) {
    int normalized = Math.abs(number); // handle negative inputs cleanly
    return String.valueOf(normalized)
            .chars() // IntStream of UTF-16 code units (no String[] allocation!)
            .map(Character::getNumericValue) // or c -> c - '0'
            .sum();
}

// Guard Integer.MIN_VALUE overflow using long:
public static int sumOfDigitsSafe(int number) {
    return String.valueOf(Math.abs((long) number))
            .chars()
            .map(c -> c - '0')
            .sum();
}
```
* **Complexity:** `O(d)` time/space where `d = log10(n)`. For zero allocation on hot paths, use a `while (n > 0) { sum += n % 10; n /= 10; }` loop (`O(1)` space).

### Q33. Live Coding: Average Salary of Employees From an Array Using Streams
*(Asked in: Z8iH3IBMsT8)*

```java
public static double averageSalary(double[] salaries) {
    return Arrays.stream(salaries)
            .average()
            .orElse(0.0); // safe on empty array (avoids NoSuchElementException)
}

// Variant: if given List<Employee>
record Employee(String name, BigDecimal salary) {}
public static double averageEmployeeSalary(List<Employee> employees) {
    return employees.stream()
            .mapToDouble(e -> e.salary().doubleValue())
            .average()
            .orElse(0.0);
}
```
* **Production Financial Note:** For monetary reporting, never average with `double`—use `BigDecimal` sum + `.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP)` to prevent IEEE-754 rounding drift.

### Q34. Live Coding: Sum of Odd Numbers and Sum of Squares of Odd Numbers
*(Asked in: jdfMA5a2bj0)*

```java
public static int sumOfOdds(List<Integer> numbers) {
    return numbers.stream()
            .filter(Objects::nonNull)
            .filter(n -> (n & 1) != 0) // handles negative odd numbers! (n % 2 == 1 fails on -3)
            .mapToInt(Integer::intValue)
            .sum();
}

public static long sumOfSquaresOfOdds(List<Integer> numbers) {
    return numbers.stream()
            .filter(Objects::nonNull)
            .filter(n -> (n & 1) != 0)
            .mapToLong(n -> (long) n * n) // widen before multiply to prevent int overflow
            .sum();
}
```

### Q35. Live Coding: Capitalize the First Letter of Each String in a List
*(Asked in: cJOaj2sAxJI)*

```java
public static List<String> capitalizeAll(List<String> words) {
    return words.stream()
            .filter(Objects::nonNull)
            .map(s -> s.isEmpty()
                    ? s
                    : Character.toUpperCase(s.charAt(0)) + s.substring(1).toLowerCase(Locale.ROOT))
            .toList(); // Java 16+ unmodifiable list
}
```
* **Edge Cases Handled:** Empty strings `""` (raw `s.substring(0, 1)` throws `StringIndexOutOfBoundsException`), single-char strings `"a"`, `null` elements, and `Locale.ROOT` (avoids the infamous Turkish `"i".toUpperCase()` → `"İ"` bug).

### Q36. Live Coding: Sum of Elements at Odd Indices Using Streams
*(Asked in: KGhVrZvrdcc)*

```java
public static int sumAtOddIndices(List<Integer> numbers) {
    return IntStream.range(0, numbers.size())
            .filter(i -> (i & 1) != 0) // indices 1, 3, 5, ...
            .map(numbers::get)
            .sum();
}
```
* **Gotcha:** `list.get(i)` is `O(1)` for `ArrayList`, **but `O(n)` for `LinkedList`** (making the stream `O(n²)`!). For non-`RandomAccess` lists, iterate sequentially once with an index counter.

### Q37. Live Coding: Filter Even/Odd Numbers and Sum Even Numbers
*(Asked in: MwuVGWyKN8c)*

```java
public static List<Integer> extractOdds(List<Integer> numbers) {
    return numbers.stream()
            .filter(Objects::nonNull)
            .filter(n -> (n & 1) != 0)
            .toList();
}

public static int sumEvens(List<Integer> numbers) {
    return numbers.stream()
            .filter(Objects::nonNull)
            .filter(n -> (n & 1) == 0)
            .mapToInt(Integer::intValue)
            .sum();
}
```

### Q38. Live Coding: Sum of Prime Numbers From 1 to `n` Purely With Streams
*(Asked in: _U5eMWiUL7w)*

```java
public static int sumOfPrimes(int n) {
    if (n < 2) return 0;
    return IntStream.rangeClosed(2, n)
            .filter(candidate -> IntStream.rangeClosed(2, (int) Math.sqrt(candidate))
                    .noneMatch(divisor -> candidate % divisor == 0))
            .sum();
}
```
* **Dry Run (`n = 13`):** Primes = `2, 3, 5, 7, 11, 13` → Sum = **`41`** (exact match with `_U5eMWiUL7w`).
* **Complexity:** `O(n √n)` time, `O(1)` extra space. For `n > 10^6`, switch to a Sieve of Eratosthenes (`O(n log log n)`). Note `noneMatch` short-circuits immediately on the first divisor.

---

## 3. Collections, JVM & Concurrency

### Q39. How does `HashMap` work internally, and what changed in Java 8?
*(Asked in: jdfMA5a2bj0, cJOaj2sAxJI, JnZ2WoI1xnI)*

* **Backing Structure:** `Node<K, V>[] table` (default capacity `16`, always a **power of 2**, load factor `0.75` → resize threshold `12`).
* **Hash Spreading & Index:** Computes `h = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)` (XORs upper 16 bits into lower bits so high-bit entropy isn't lost), then selects bucket via bitwise **`(n - 1) & hash`** instead of expensive modulo `%`.
* **Java 8 Treeification (Correcting `1NhaxIURbhM`'s "10" claim!):**
  * Collisions chain in a singly linked list (`O(n)` worst-case lookup).
  * When a single bucket exceeds **`TREEIFY_THRESHOLD = 8`** *AND* total table capacity is ≥ **`MIN_TREEIFY_CAPACITY = 64`**, it converts to a **Red-Black Tree** (`O(log n)` lookup). If capacity `< 64`, it resizes instead of treeifying.
  * When deletions/resizes shrink a bucket to **`UNTREEIFY_THRESHOLD = 6`**, it reverts to a linked list (hysteresis gap prevents thrashing).
* **Java 8 Resize Fix:** Replaced Java 7's head-insertion (which created infinite loops during unsynchronized concurrent resizes) with tail-insertion using `(e.hash & oldCap) == 0` bit split—elements either stay at `i` or move to `i + oldCap`. (Still **not** thread-safe!)

### Q40. `HashMap` vs `ConcurrentHashMap`: concurrency mechanics and null-key policy.
*(Asked in: 1NhaxIURbhM, 1LvYusL0rcY, cJOaj2sAxJI, JnZ2WoI1xnI)*

* **Concurrency (JDK 8+):** Replaced JDK 7's fixed `Segment` lock striping (`16` locks) with **lock-free CAS** on empty bucket insertion + fine-grained `synchronized` locking strictly on the **head `Node` of the collided bucket**. `get()` is completely lock-free (`volatile val` & `volatile next`). Supports **cooperative resizing** across threads via `ForwardingNode`.
* **Why `ConcurrentHashMap` Forbids `null` Keys & Values:** In single-threaded `HashMap`, `map.get(k) == null` can be disambiguated with `map.containsKey(k)`. In concurrent maps, the key could be inserted/deleted *between* `get()` and `containsKey()`, making ambiguity unresolvable—hence immediate `NullPointerException`.
* **Iterators:** `HashMap` iterators are **fail-fast** (`modCount != expectedModCount` → `ConcurrentModificationException`). `ConcurrentHashMap` iterators are **weakly consistent** (never throw CME; reflect state at or after iterator creation).
* **Note:** Individual operations are thread-safe, but compound check-then-act (`if (!map.containsKey(k)) map.put(k, v)`) is **NOT** atomic—use `computeIfAbsent` or `merge` (and never call blocking I/O or recursively modify the same map inside `computeIfAbsent`—it can deadlock on the bucket bin lock!).

### Q41. What happens if you override `equals()` without `hashCode()`? Which runs first?
*(Asked in: GMJYh0OGYVs, jdfMA5a2bj0, MwuVGWyKN8c)*

* **Execution Order:** `hashCode()` **always runs first** to compute the bucket index. If the bucket is empty, `equals()` is **never called**. If occupied, `HashMap` first compares cached `node.hash == hash` and reference `k == key`, calling `equals()` only on matching hash slots.
* **Broken Contract Consequence:** Equal objects (`a.equals(b) == true`) must produce identical `hashCode()` values. If `hashCode()` is not overridden, `Object.hashCode()` derives distinct values from memory/identity—so `map.put(a, "v")` and `map.get(b)` land in **different buckets**, returning `null`, and `HashSet` stores duplicate logical keys silently!
* **Mutable Key Hazard:** Never mutate fields contributing to `hashCode()` after inserting a key into a `HashMap`/`HashSet`.

### Q42. `ArrayList` vs `LinkedList`, and `Collection` vs `Collections`.
*(Asked in: GMJYh0OGYVs, MwuVGWyKN8c)*

* **`ArrayList` vs `LinkedList`:**
  * `ArrayList` backs elements in a contiguous `Object[]` (grows by `1.5x`: `old + (old >> 1)`). `get(i)` is `O(1)` and linear scans enjoy **CPU L1/L2 cache line prefetching**.
  * `LinkedList` stores doubly-linked `Node` objects (24+ bytes overhead per node + scattered heap addresses → frequent **cache misses**). Even mid-list insert is `O(n)` unless you already hold a `ListIterator` at the cursor! **In real JVMs, `ArrayList` beats `LinkedList` in almost every workload** (use `ArrayDeque` for queues/stacks).
* **`Collection` vs `Collections`:** `Collection<E>` is the root **interface** (`List`, `Set`, `Queue`); `Collections` is a final **utility class** of static helpers (`sort`, `unmodifiableList`, `synchronizedMap`).

### Q43. How does `Collections.sort()` work internally, and what happens with `null` elements?
*(Asked in: GMJYh0OGYVs)*

* **Algorithm:** **`TimSort`** (adaptive hybrid of Merge Sort + Binary Insertion Sort, stable, `O(n log n)` worst case, `O(n)` on already-sorted runs). Note: `Arrays.sort()` uses **Dual-Pivot Quicksort** for primitives (unstable, `O(1)` aux stack) and `TimSort` for object arrays.
* **`null` Elements (Correcting `GMJYh0OGYVs` candidate):** Default `Collections.sort(list)` throws **`NullPointerException`** when comparing `null` with a non-null element via `Comparable.compareTo()`. To sort lists containing `null`s, pass `Comparator.nullsLast(Comparator.naturalOrder())` (or `nullsFirst`).

### Q44. `Iterator` vs `ListIterator`, and what causes `ConcurrentModificationException`?
*(Asked in: 1NhaxIURbhM, 1LvYusL0rcY, jdfMA5a2bj0)*

* `Iterator` traverses any `Collection` **forward only** (`hasNext`, `next`, `remove`). `ListIterator` applies only to `List` and supports **bidirectional traversal** (`previous`), cursor index lookup, `set()`, and `add()`.
* **`ConcurrentModificationException` (CME):** Triggered *even on a single thread* when structurally modifying a fail-fast collection (e.g., `list.remove(x)` inside a `for-each` loop). Each `AbstractList` tracks `modCount`; mutating directly increments `modCount` while the iterator's `expectedModCount` stays stale. Fix with `iterator.remove()`, `list.removeIf(predicate)`, or `CopyOnWriteArrayList` for read-mostly concurrent lists.

### Q45. `HashSet` vs `LinkedHashSet` vs `TreeSet` (and why `TreeSet` rejects `null`).
*(Asked in: Z8iH3IBMsT8, jdfMA5a2bj0, MwuVGWyKN8c)*

| Implementation | Backing Structure | Ordering | `null` Allowed? | Lookup / Insert |
| :--- | :--- | :--- | :--- | :--- |
| `HashSet` | `HashMap` | Unordered | 1 `null` | `O(1)` avg |
| `LinkedHashSet` | `LinkedHashMap` (doubly-linked entries) | **Insertion order** | 1 `null` | `O(1)` avg |
| `TreeSet` | `TreeMap` (**Red-Black Tree**) | **Sorted** (`Comparable`/`Comparator`) | **No** (`NullPointerException` on compare) | `O(log n)` |

* **Transcript Fix (`jdfMA5a2bj0`):** Candidate guessed `TreeSet` for insertion order; the correct collection for *no duplicates + insertion order* is **`LinkedHashSet`**.
* **Why `TreeSet` rejects `null`:** Even single-element `add(null)` throws NPE since JDK 7 because `TreeMap` calls `compare(key, key)` immediately to validate comparator compatibility. (Only a custom null-tolerant `Comparator` can store `null`.)

### Q46. `PriorityQueue`, `IdentityHashMap`, and `WeakHashMap`.
*(Asked in: GMJYh0OGYVs, jdfMA5a2bj0, MwuVGWyKN8c)*

* **`PriorityQueue`:** Backed by a **binary min-heap** stored inside a flat array (not FIFO—correcting `GMJYh0OGYVs`!). `peek()` is `O(1)`; `offer()`/`poll()` are `O(log n)`. Only the head element is guaranteed smallest—iterating yields heap order, not sorted order.
* **`IdentityHashMap`:** Compares keys using **`==` (reference identity)** and `System.identityHashCode()`, ignoring `equals()`/`hashCode()`. Used internally by JVM serialization and Spring object-graph cycle tracking.
* **`WeakHashMap`:** Wraps keys in `WeakReference`. Entries are automatically eligible for removal once no strong reference to the **key** exists outside the map (value may still be strongly referenced—never let a value strongly reference its own key or it leaks forever!). Not thread-safe.

### Q47. `Heap` vs `Stack` vs `Metaspace`, and which is faster?
*(Asked in: 1LvYusL0rcY, cJOaj2sAxJI, MwuVGWyKN8c)*

* **Stack (per-thread):** Stores stack frames (local primitives, object references, operand stack, return address). Allocation/deallocation is a single **CPU stack pointer bump** (`O(1)`, zero GC, hot in L1 cache)—strictly faster than Heap, but bounded (`-Xss`, default ~1 MB; overflow throws `StackOverflowError`).
* **Heap (shared across threads):** Stores all objects and arrays (and String Pool). Subject to GC; modern TLAB (Thread-Local Allocation Buffer) allocation approaches stack speed, while promotion/GC pauses cost more.
* **Metaspace (native memory, replaced PermGen in Java 8):** Stores loaded class metadata, method bytecode, runtime constant pools, and JIT code cache lives separately in `CodeCache`. Unbounded by default—cap with `-XX:MaxMetaspaceSize` in containers to avoid OS OOM-killer surprises!

### Q48. Java `ClassLoader` Hierarchy, Parent Delegation, and Class Unloading.
*(Asked in: jdfMA5a2bj0, KGhVrZvrdcc, _U5eMWiUL7w)*

* **Hierarchy (JDK 9+):**
  1. **Bootstrap ClassLoader** (native C++): Core JDK modules (`java.base`, `java.lang`, etc.—note `rt.jar` was removed in JDK 9!).
  2. **Platform ClassLoader** (formerly Extension ClassLoader): Platform modules (`java.sql`, `java.xml`).
  3. **Application / System ClassLoader:** App classpath (`target/classes`, dependency JARs).
* **Parent Delegation:** Child delegates `loadClass()` upward first before trying itself—preventing user code from spoofing `java.lang.String`.
* **Can a Class Be Unloaded?** Yes—**only** when: (1) zero live instances exist, (2) zero `Class<?>` references exist, **and** (3) its defining `ClassLoader` itself is unreachable and GC'd. Application ClassLoader classes almost never unload; OSGi/Tomcat undeploy uses custom throwaway `ClassLoader`s (and forgotten `ThreadLocal`s or JDBC drivers leak them → Metaspace OOM).

### Q49. Java Memory Model (JMM), visibility, happens-before, and Java 8 changes.
*(Asked in: 1NhaxIURbhM, cJOaj2sAxJI, KGhVrZvrdcc)*

* **JMM Purpose:** Defines legal reads/writes between CPU cores, store buffers, L1/L2 caches, and compiler instruction reordering via **happens-before** edges:
  * Writing a `volatile` field *happens-before* any subsequent read of that field (emits `StoreStore` / `LoadLoad` / `StoreLoad` fences).
  * Releasing a `synchronized` monitor *happens-before* acquiring the same monitor.
  * `Thread.start()` *happens-before* actions inside the started thread; thread exit *happens-before* `join()` returns.
  * `final` field assignment in a constructor *happens-before* publication of the constructed object (freeze action).
* **Transcript Correction (`1NhaxIURbhM`):** JMM was formalized in **Java 5 (JSR-133)**, not Java 8. G1 GC was introduced in JDK 7u4 and made default in JDK 9 (JDK 8 defaulted to Parallel GC and replaced PermGen with Metaspace). Java 9 added `VarHandle` for fine-grained memory ordering (`acquire`/`release`).

### Q50. Garbage Collection: algorithms, circular references, and why `finalize()` is deprecated.
*(Asked in: BaUNxkvbqcE, 1LvYusL0rcY, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **How GC Handles Circular References:** Unlike naive reference counting (which leaks cycles `A ↔ B`), JVM collectors use **tracing reachability from GC Roots** (active thread stacks, `static` fields, JNI refs, active monitors). If an isolated cycle `A ↔ B` is unreachable from any GC root, **both are marked dead and reclaimed together**.
* **Core Algorithms & Collectors:** Mark-Sweep-Compact (eliminates fragmentation), Copying (Young Gen Eden → Survivor S0/S1). Modern collectors: **G1GC** (region-based default JDK 9–21, predictable pause target), **ZGC** (Generational ZGC in JDK 21: sub-millisecond colored-pointer concurrent GC for multi-GB heaps), **Shenandoah**.
* **Why `finalize()` is Deprecated (for removal since JDK 18):** Unpredictable timing (may never run), **resurrects objects** into a finalizer queue creating massive GC backlog/OOM, kills throughput, and risks deadlocks inside the single `Finalizer` thread. Use **`try-with-resources` (`AutoCloseable`)** or `java.lang.ref.Cleaner`.

### Q51. Memory Leaks in Java & How to Diagnose/Fix Them.
*(Asked in: BaUNxkvbqcE, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Common Causes:** Unbounded `static` caches/collections, unclosed I/O/DB resources, `ThreadLocal` values never `.remove()`d in Tomcat worker thread pools, un-deregistered listeners/callbacks, non-static inner classes capturing outer instances, broken `equals`/`hashCode` in caches.
* **Diagnosis Playbook:**
  1. Enable `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/dump.hprof` (and check GC logs `-Xlog:gc*`).
  2. Inspect dominator trees and GC root paths in **Eclipse MAT**, **VisualVM**, **JProfiler**, or **JDK Flight Recorder (JFR)** (low-overhead `<1%` production profiling!).
  3. Watch container RSS vs `-Xmx` (`MaxRAMPercentage=75.0`) to distinguish Java Heap leaks from off-heap/Metaspace/Netty `DirectByteBuffer` leaks.

### Q52. `Runnable` vs `Callable`, Thread Lifecycle, and Calling `start()` Twice.
*(Asked in: jdfMA5a2bj0, MwuVGWyKN8c, JnZ2WoI1xnI)*

* **`Runnable` vs `Callable<V>`:** `Runnable.run()` returns `void` and cannot throw checked exceptions. `Callable.call()` returns a typed result `V` and may throw checked `Exception`s; submitted to `ExecutorService`, it yields a `Future<V>`.
* **Implementing `Runnable` > Extending `Thread`:** Preserves single inheritance for domain classes, cleanly separates **task definition** from **execution mechanism** (`ExecutorService`), and avoids creating a new OS thread per task.
* **JVM `Thread.State` Lifecycle (6 states, not 5):** `NEW` → `RUNNABLE` (ready or running on OS core) → `BLOCKED` (waiting for monitor lock) / `WAITING` (`wait()`, `join()`, `LockSupport.park()`) / `TIMED_WAITING` (`sleep(ms)`, `wait(ms)`) → `TERMINATED`.
* **Calling `start()` Twice:** Immediately throws **`IllegalThreadStateException`**—even after the thread finishes `TERMINATED`. Reuse threads via an `ExecutorService` instead.

### Q53. Is Java Multi-threading Synchronous or Asynchronous by Default?
*(Asked in: 1LvYusL0rcY)*

* **Transcript Correction:** In `1LvYusL0rcY`, the interviewer called Java multi-threading "synchronous by default." More precisely: invoking `t.start()` dispatches execution **asynchronously** relative to the calling thread (spawning a concurrent OS thread—or lightweight Virtual Thread on JDK 21). Actual **simultaneous parallelism** depends on available CPU cores and the OS preemptive scheduler; **synchronization** (`synchronized`, `Lock`, `CountDownLatch`) is strictly opt-in.

### Q54. Synchronization vs Thread Safety, `volatile` vs `AtomicInteger`, `Semaphore`, and `wait()`/`notify()`.
*(Asked in: GMJYh0OGYVs, 1NhaxIURbhM, Z8iH3IBMsT8, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

| Mechanism | Visibility | Atomicity | Blocking? | Best Use Case |
| :--- | :---: | :---: | :---: | :--- |
| `volatile` | Yes | **No** (`count++` races!) | Lock-free | Single-writer status flags (`running = false`), DCL |
| `AtomicInteger` (`CAS`) | Yes | Yes (single variable) | Lock-free (`Unsafe`/CPU `CMPXCHG`) | Counters, sequence IDs, metrics |
| `synchronized` / `ReentrantLock` | Yes | Yes (compound blocks) | Blocking (OS mutex under contention) | Multi-variable invariants |
| `Semaphore(permits)` | Yes | Permit-counted | Blocking | Rate/concurrency limiting (max N concurrent DB/API calls) |

* **`wait()` / `notifyAll()`:** Must be called inside a `synchronized` block on the **exact monitor object** (otherwise `IllegalMonitorStateException`). `wait()` releases the lock and sleeps; `sleep()` holds the lock! Always call `wait()` inside a **`while (!condition)` loop** (never `if`) to guard against **spurious wakeups**, and prefer `notifyAll()` or modern `Condition` / `BlockingQueue`.

### Q55. Deadlock (Including Single-Thread Deadlock!) and Thread Leakage.
*(Asked in: MwuVGWyKN8c, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **4 Coffman Conditions:** Mutual exclusion, hold-and-wait, no preemption, circular wait. Break any one—in practice, **enforce global lock ordering** (always acquire `lockA` before `lockB`) or use `tryLock(timeout)`.
* **Can a Single Thread Deadlock? YES** (correcting `_U5eMWiUL7w`!):
  1. `Thread.currentThread().join();` — waits forever for itself to terminate.
  2. **Starvation deadlock:** A task running inside a single-threaded `ExecutorService` submits a subtask to the *same* executor and blocks on `.get()`.
  3. **Lock upgrade deadlock:** Holding a `ReentrantReadWriteLock.readLock()` and attempting to acquire `writeLock()` on the same thread.
  4. Acquiring a **non-reentrant** custom lock/semaphore (`new Semaphore(1)` acquired twice without release).
* **Thread Leak:** Spawning threads or creating an `ExecutorService` inside a request/method without calling `shutdown()`, or worker threads stuck indefinitely in un-timed blocking I/O (always set connect/read timeouts!). Detect with `jstack` / `jcmd Thread.print`.

### Q56. `ExecutorService`, `ForkJoinPool`, and Combining Multiple `CompletableFuture`s.
*(Asked in: KGhVrZvrdcc, MwuVGWyKN8c)*

* **`ExecutorService` Production Warning:** Never use `Executors.newFixedThreadPool()` / `newCachedThreadPool()` blindly—they use unbounded `LinkedBlockingQueue` (OOM risk) or unbounded thread count (`Integer.MAX_VALUE`, OOM native thread risk). Configure `ThreadPoolExecutor` with explicit **bounded queue**, named `ThreadFactory`, and backpressure `RejectedExecutionHandler` (`CallerRunsPolicy` or fail-fast). Always call `shutdown()` → `awaitTermination()` → `shutdownNow()` on app stop.
* **`ForkJoinPool`:** Work-stealing pool backing `parallelStream()` and default `CompletableFuture` async calls. Avoid blocking I/O on `commonPool()`—pass a dedicated I/O executor (or JDK 21 `Executors.newVirtualThreadPerTaskExecutor()`!).
* **Combining Futures (`allOf` vs `anyOf`):**

```java
public OrderView loadOrderView(String orderId, Executor ioPool) {
    CompletableFuture<Order> orderF = CompletableFuture.supplyAsync(() -> orderClient.get(orderId), ioPool);
    CompletableFuture<Payment> payF = CompletableFuture.supplyAsync(() -> payClient.get(orderId), ioPool);
    CompletableFuture<Shipment> shipF = CompletableFuture.supplyAsync(() -> shipClient.get(orderId), ioPool);

    return CompletableFuture.allOf(orderF, payF, shipF)
            .orTimeout(2, TimeUnit.SECONDS) // never wait forever!
            .thenApply(ignored -> new OrderView(orderF.join(), payF.join(), shipF.join()))
            .join();
}
```

---

## 4. Spring Core, Spring Boot & Security

### Q57. Explain IoC, Dependency Injection (DI) types, Constructor vs Setter injection, and DI without Spring.
*(Asked in: jW1szeP78HE, cJOaj2sAxJI, KGhVrZvrdcc)*

* **IoC (Inversion of Control):** Shifts object lifecycle and dependency wiring from application code (`new UserRepository()`) to the Spring container (`ApplicationContext`). Improves modularity, loose coupling, and testability (swap real DB repos with mocks).
* **DI Types:**
  * **Constructor Injection (Recommended):** Supports `private final` immutable fields, guarantees the bean starts in a **fully valid state** (never half-constructed), fails fast on circular dependencies, and allows plain `new OrderService(mockRepo)` unit tests with zero Spring context.
  * **Setter Injection:** Use only for truly **optional** or dynamically reconfigurable dependencies. Leaves fields mutable and risks `NullPointerException` if omitted.
  * **Field Injection (`@Autowired` on field):** Discouraged—hides coupling, breaks immutability, and forces reflection hacks in unit tests.
* **DI Without Spring:** Simply pass interface collaborators through the constructor in a composition root (`main()`): `new OrderService(new PostgresOrderRepo(dataSource))`.

### Q58. `BeanFactory` vs `ApplicationContext`: when to choose which?
*(Asked in: BaUNxkvbqcE, KGhVrZvrdcc, MwuVGWyKN8c)*

| Feature | `BeanFactory` | `ApplicationContext` |
| :--- | :--- | :--- |
| Bean instantiation | **Lazy** (on first `getBean()`) | **Eager** for singletons at startup (fail-fast) |
| Enterprise features | Core DI only | i18n (`MessageSource`), `ApplicationEvent` publishing, AOP auto-proxying, `@ConfigurationProperties`, web scopes |
| Memory footprint | Slightly lighter (rarely needed today—legacy IoT/constrained JVMs) | Standard default in all Spring Boot apps |

### Q59. Explain the Spring Bean Lifecycle, hooks (`@PostConstruct` / `@PreDestroy`), and controlling load order (`@DependsOn`).
*(Asked in: BaUNxkvbqcE, cJOaj2sAxJI, KGhVrZvrdcc)*

* **Exact Lifecycle Order:**
  1. BeanDefinition loaded → `BeanFactoryPostProcessor` runs (e.g., resolves `${...}` placeholders).
  2. **Instantiation** (`new` via reflection / constructor).
  3. **Populate Properties** (DI injection).
  4. `Aware` callbacks (`BeanNameAware`, `ApplicationContextAware`).
  5. `BeanPostProcessor.postProcessBeforeInitialization()`.
  6. **Initialization:** `@PostConstruct` → `InitializingBean.afterPropertiesSet()` → custom `initMethod`.
  7. `BeanPostProcessor.postProcessAfterInitialization()` (**AOP / `@Transactional` / `@Async` dynamic proxy wrapping happens here!**).
  8. Ready for use → on container shutdown: `@PreDestroy` → `DisposableBean.destroy()` → custom `destroyMethod` (Note: Spring does **not** manage destruction for `prototype` beans!).
* **Correction (`cJOaj2sAxJI`):** `@PostConstruct` does *not* use AOP—it is invoked by `CommonAnnotationBeanPostProcessor`. To guarantee Bean B initializes *before* Bean A without a direct field dependency (e.g., cache warm-up or legacy driver registration), use **`@DependsOn("beanB")`** (do **not** confuse with `@ConditionalOnProperty`, which controls *whether* a bean exists at all).

### Q60. What are Spring Bean Scopes, how do you create a custom scope, and how does `request` scope work with threads?
*(Asked in: 1NhaxIURbhM, 1LvYusL0rcY, KGhVrZvrdcc)*

* **Standard Scopes:** `singleton` (one instance per `ApplicationContext`—default; **must be stateless!**), `prototype` (new instance per request/injection), `request` (one per HTTP request), `session` (one per HTTP session), `application` (one per `ServletContext`), `websocket`. (Note: legacy `globalSession` was removed in Spring 5.)
* **Singleton Injecting Request/Prototype Bean Gotcha:** A singleton resolves its dependencies **once at startup**. To inject a `request`-scoped bean into a singleton service, Spring wraps it in a **scoped proxy** (`@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)`) that delegates to `RequestContextHolder`'s `ThreadLocal`. If you hand work off to an `@Async` thread pool without a `TaskDecorator` copying context, reading the request-scoped bean fails with `ScopeNotActiveException`!
* **Custom Scope (Correcting `KGhVrZvrdcc`):** Implement `org.springframework.beans.factory.config.Scope` and register it via `CustomScopeConfigurer` (NOT `@ConditionalOnProperty`).

### Q61. What is a circular dependency in Spring, and how does Spring Boot 2.6+ handle it?
*(Asked in: MwuVGWyKN8c)*

* Bean A requires Bean B and Bean B requires Bean A (`A → B → A`).
* **Under the Hood:** Spring's 3-level singleton cache (`singletonObjects`, `earlySingletonObjects`, `singletonFactories`) historically resolved **setter/field** cycles by exposing an early reference—but **cannot** resolve constructor cycles (`BeanCurrentlyInCreationException`). Since Spring Boot **2.6+**, circular references are **disallowed by default** to surface bad architecture.
* **Fix Priority:** (1) Refactor shared logic into a third Bean C (best), (2) use domain events (`ApplicationEventPublisher`), (3) `@Lazy` on one side as a last resort (never globally enable `spring.main.allow-circular-references=true`).

### Q62. `@SpringBootApplication` internals and building non-web Spring Boot apps.
*(Asked in: BaUNxkvbqcE, Z8iH3IBMsT8, JnZ2WoI1xnI)*

* `@SpringBootApplication` is a meta-annotation combining:
  * `@SpringBootConfiguration` (specialized `@Configuration` for bean definitions)
  * `@EnableAutoConfiguration` (loads `AutoConfiguration.imports` conditionally)
  * `@ComponentScan` (scans current package and sub-packages—putting it in the root package prevents missing beans!)
* You *can* replace it with all three annotations separately.
* **Non-web Apps:** Omit `spring-boot-starter-web` (use `spring-boot-starter` alone) and implement `CommandLineRunner` or `ApplicationRunner` (great for CLI tools, Spring Batch jobs, Kafka workers).

### Q63. How does Spring Boot Auto-Configuration work, and how do you exclude or override it?
*(Asked in: 1NhaxIURbhM, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Mechanism:** Spring Boot reads candidate auto-config classes from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (replaced deprecated `spring.factories` in Boot 2.7/3.0). Each class is guarded by `@Conditional*` annotations (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnWebApplication`).
* **Excluding:** `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)` (or `spring.autoconfigure.exclude` in YAML)—classic multi-DB or MongoDB-only fix so Boot doesn't fail demanding `spring.datasource.url`!
* **Overriding:** Simply declare your own `@Bean` of that type (e.g., custom `ObjectMapper` or `DataSource`); `@ConditionalOnMissingBean` automatically backs off and yields to your bean.

### Q64. Spring Boot vs traditional Spring Framework, and Convention over Configuration.
*(Asked in: 1LvYusL0rcY, _U5eMWiUL7w)*

* Spring Boot is an **opinionated bootstrap layer** on top of Spring Framework: eliminates verbose XML/Servlet `web.xml` setup, ships dependency-aligned starters, embeds Tomcat/Jetty/Undertow, adds production Actuator telemetry, and packages self-contained executable fat JARs (`java -jar app.jar`).
* **Convention over Configuration:** Sensible defaults work out of the box (e.g., Tomcat on port `8080`, `application.yml` in `src/main/resources`, Jackson JSON auto-wiring, HikariCP pool)—you only write config when deviating from the default.

### Q65. What are Starters, `spring-boot-starter-parent`, and how do you create a custom starter?
*(Asked in: jW1szeP78HE, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Starters:** Curated Maven BOM dependency bundles (e.g., `spring-boot-starter-web` pulls Spring MVC, Jackson, validation, Tomcat, and SLF4J/Logback with compatible versions).
* **`spring-boot-starter-parent`:** Sets default Java version, UTF-8 encoding, plugin configs (`spring-boot-maven-plugin` repackaging), and inherits `spring-boot-dependencies` version management. If corporate policy forbids changing `<parent>`, import `spring-boot-dependencies` in `<dependencyManagement>` with `<scope>import</scope>`.
* **Custom Starter Steps (Boot 3):**
  1. Naming convention: `<name>-spring-boot-starter` (never prefix with `spring-boot-starter-`).
  2. `<name>-autoconfigure` module with `@AutoConfiguration`, `@ConditionalOn*`, and `@ConfigurationProperties`.
  3. Register class FQNs in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (replaced `spring.factories`!).
  4. Starter POM aggregates the autoconfigure module + required runtime deps.

### Q66. Embedded Servers (Tomcat vs Jetty), pros/cons, and running a server without Spring.
*(Asked in: jW1szeP78HE, 1NhaxIURbhM, 1LvYusL0rcY, JnZ2WoI1xnI)*

* **Switching Tomcat → Jetty:** Exclude `spring-boot-starter-tomcat` from `spring-boot-starter-web`, then add `spring-boot-starter-jetty` (or `spring-boot-starter-undertow`; reactive WebFlux defaults to **Netty**).
* **Pros:** Immutable container-friendly fat JARs, zero ops drift between local and prod, independent per-service server tuning (threads, keep-alive, HTTP/2).
* **Cons:** Larger artifact size per service, memory overhead per JVM process vs shared servlet container, some legacy enterprise teams prefer centralized WAR governance.
* **Without Spring:** You can embed Tomcat/Jetty directly via `new Tomcat()`, or use JDK's built-in `com.sun.net.httpserver.HttpServer` (lightweight internal endpoints).

### Q67. `pom.xml`, Maven Build Lifecycles, Multi-Module Projects, and Optimizing Build Speed.
*(Asked in: jW1szeP78HE, GMJYh0OGYVs, KGhVrZvrdcc)*

* **3 Built-in Lifecycles:** `clean` (`pre-clean`, `clean`, `post-clean`), `default` (`validate` → `compile` → `test` → `package` → `verify` → `install` → `deploy`), and `site`.
* **Multi-Module Structure:** Root parent POM (`<packaging>pom</packaging>`) declares `<modules>`, shared `<dependencyManagement>`, and plugin versions; sub-modules (`api`, `service`, `domain`, `common`) inherit cleanly without version drift.
* **Build Speed Optimization:**
  * Parallel builds: **`mvn -T 1C clean package`** (1 thread per CPU core).
  * Maven Daemon (`mvnd`) keeps JVM warm across runs.
  * CI dependency caching (`~/.m2`), skip unnecessary tests (`-DskipTests`), or migrate to **Gradle** with remote build cache.

### Q68. Externalized Config, YAML vs `.properties` Precedence, and Dynamic `@Value` Loading.
*(Asked in: BaUNxkvbqcE, Z8iH3IBMsT8, jdfMA5a2bj0, _U5eMWiUL7w)*

* **YAML vs `.properties` Precedence:** In the **same directory**, Spring Boot loads **`application.properties` with higher precedence than `application.yml`** (overrides matching keys!). YAML excels for readable hierarchical configs and lists.
* **High-to-Low Precedence Summary (12-Factor):** Command-line args (`--server.port=9090`) > OS env vars (`SERVER_PORT=9090`) > profile-specific external files (`application-prod.yml`) > default external files > classpath profile files > classpath defaults.
* **Dynamic Config Reload:** Plain `@Value("${feature.flag}")` is injected **once at bean creation** and does NOT auto-refresh. For type-safe grouped config use **`@ConfigurationProperties`**. For runtime refresh without restart, pair **Spring Cloud Config / AWS AppConfig / Consul** with `@RefreshScope` (or event-driven flag SDKs like LaunchDarkly).

### Q69. Spring Profiles and What Happens With Conflicting Active Profiles.
*(Asked in: cJOaj2sAxJI, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* Segregate env-specific settings (`application-dev.yml`, `application-prod.yml`) and beans (`@Profile("prod")`). Activate via `SPRING_PROFILES_ACTIVE=prod` (never commit `prod` active in base `application.yml`!).
* **Conflicting Profiles (`dev,prod`):** **Last profile declared wins** (rightmost in `spring.profiles.active` overrides earlier ones for matching keys). Prefer Boot 2.4+ **profile groups** (`spring.profiles.group.prod=prod-db,prod-kafka`) for explicit, auditable layering.

### Q70. Stereotype Annotations (`@Component`, `@Service`, `@Repository`): Can You Interchange Them?
*(Asked in: jW1szeP78HE, 1NhaxIURbhM, 1LvYusL0rcY, KGhVrZvrdcc, MwuVGWyKN8c)*

* All three specialize `@Component` so component scanning registers them as beans.
* **Can they be interchanged? Technically compiles and runs—with a real behavioral caveat!**
  * **`@Repository` is NOT purely cosmetic:** Spring's `PersistenceExceptionTranslationPostProcessor` wraps `@Repository` beans to **translate raw vendor/JDBC/JPA exceptions into Spring's unified unchecked `DataAccessException` hierarchy**. Putting `@Service` on a raw Hibernate/JDBC DAO loses this translation!
  * **`@Service`** marks the business-logic layer (semantic intent, target for architectural tests like ArchUnit and AOP pointcuts). Note: Spring Data JPA interfaces extending `JpaRepository` already get proxy translation automatically even without `@Repository`.

### Q71. `@Controller` vs `@RestController` vs `@ResponseBody`.
*(Asked in: jW1szeP78HE, KGhVrZvrdcc, JnZ2WoI1xnI)*

* `@Controller` returns a **view name** resolved by `ViewResolver` (Thymeleaf/JSP HTML). To return JSON/text directly from a `@Controller`, you must also add **`@ResponseBody`** (which routes the return value through `HttpMessageConverter`, e.g., Jackson).
* `@RestController` = `@Controller` + `@ResponseBody` (JSON/XML APIs). Note: in `JnZ2WoI1xnI`, omitting `@ResponseBody` on `@Controller` causes Spring to look for a template view name and throw a 404/500 view-resolution error!

### Q72. `@RequestMapping` vs `@GetMapping` and URL Resolution With Similar Path Variables.
*(Asked in: jW1szeP78HE, Z8iH3IBMsT8, KGhVrZvrdcc)*

* `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@PatchMapping` are concise composed annotations over `@RequestMapping(method = RequestMethod.X)`. Use `@RequestMapping` on the **class level** for base path prefixes (`/api/v1/orders`) and verb-specific annotations on methods.
* **Ambiguous Mapping:** `DispatcherServlet`'s `RequestMappingHandlerMapping` selects a handler by `(URL pattern, HTTP method, consumes, produces, headers, params)`. `GET /users/{id}` and `DELETE /users/{id}` coexist cleanly; two `GET` handlers with identical path patterns (`GET /users/{id}` and `GET /users/{userId}`) fail at **startup** with `IllegalStateException: Ambiguous mapping`.

### Q73. `ResponseEntity<T>` vs Plain Object, REST Best Practices, DTOs, and JSON vs XML.
*(Asked in: jW1szeP78HE, BaUNxkvbqcE, Z8iH3IBMsT8, jdfMA5a2bj0, KGhVrZvrdcc)*

* **`ResponseEntity<T>`** gives full programmatic control over HTTP status code (`201 Created`, `204 No Content`), custom headers (`Location`, `ETag`, `X-Request-Id`), and body. Returning a plain object always emits `200 OK` (unless annotated with `@ResponseStatus`).
* **REST Best Practices:** Noun-based plural paths (`/api/v1/orders`), proper HTTP verbs & status codes, **DTO separation** (never expose `@Entity` directly—prevents mass-assignment vulnerabilities and lazy-loading JSON serialization leaks), Bean Validation (`@Valid`), pagination caps (`max size = 100`), consistent RFC 7807 `ProblemDetail` error bodies (built into Spring Boot 3!), idempotency keys on `POST /payments`, and correlation IDs.
* **Content Negotiation:** JSON (Jackson) is default; XML works by adding `jackson-dataformat-xml` + `Accept: application/xml`.

### Q74. Safe & Idempotent HTTP Methods and Status Codes (Fixing the `203` DELETE Trap!).
*(Asked in: jW1szeP78HE, Z8iH3IBMsT8, 1LvYusL0rcY, jdfMA5a2bj0)*

| Method | Safe (Read-Only)? | Idempotent (N calls = 1 call state)? | Typical Success Status |
| :--- | :---: | :---: | :--- |
| `GET` | Yes | Yes | `200 OK` |
| `POST` | No | **No** (use `Idempotency-Key` header!) | `201 Created` (`Location` header) / `202 Accepted` |
| `PUT` | No | Yes (full replace) | `200 OK` / `204 No Content` |
| `PATCH` | No | Not always (partial delta) | `200 OK` / `204 No Content` |
| `DELETE` | No | Yes (target absent after 1st or Nth) | **`204 No Content`** / `200 OK` / `202 Accepted` |

* **Transcript Correction (`jW1szeP78HE`, `jdfMA5a2bj0`):** **`203`** is *Non-Authoritative Information* (proxy-transformed response)—**NOT** successful deletion! Always return **`204 No Content`** (no body) or `200 OK` (with body).
* **4xx vs 5xx:** `400` Bad Request, `401` Unauthorized (missing/invalid auth—really *unauthenticated*), `403` Forbidden (authenticated, lacking role), `404` Not Found, `409` Conflict, `429` Too Many Requests; `500` Internal Server Error, `502` Bad Gateway, `503` Service Unavailable, `504` Gateway Timeout.
* **Why not `POST` for reads?** Breaks HTTP/CDN caching, browser history/bookmarking, retries, and violates REST semantics (use `POST /search` only when query payloads exceed URL limits or carry sensitive PII that must stay out of access logs).

### Q75. `@PathVariable` vs `@RequestParam`, API Versioning, HATEOAS, and CORS (`@CrossOrigin`).
*(Asked in: GMJYh0OGYVs, BaUNxkvbqcE, Z8iH3IBMsT8)*

* **`@PathVariable`:** Identifies a **specific resource** (`/orders/{orderId}`). **`@RequestParam`:** Filtering, sorting, pagination (`/orders?status=PAID&page=0`).
* **API Versioning (4 strategies):** URI path (`/api/v1/orders`—most cache/gateway friendly), query param (`?version=1`), custom header (`X-API-Version: 1`), or media type/Accept header (`application/vnd.app.v2+json`).
* **HATEOAS:** Responses include hypermedia `_links` (`self`, `cancel`, `pay`) so clients discover valid next transitions dynamically—great for public REST platforms, often skipped for tightly coupled internal BFFs.
* **CORS:** Browser same-origin policy blocks JS calls to another `scheme://host:port`. Configure centrally via `WebMvcConfigurer.addCorsMappings()` or `SecurityFilterChain.cors()` (never set `allowedOrigins("*")` with `allowCredentials(true)`!). Handle `OPTIONS` preflight requests before auth filters reject them.

### Q76. `RestTemplate` vs `WebClient` vs `OpenFeign` vs Java 11 `HttpClient` vs Spring `RestClient`.
*(Asked in: GMJYh0OGYVs, 1NhaxIURbhM, BaUNxkvbqcE, Z8iH3IBMsT8, JnZ2WoI1xnI)*

| Client | Execution Model | Status in Spring Boot 3.2+ | Best Fit |
| :--- | :--- | :--- | :--- |
| `RestTemplate` | Blocking (1 thread/req) | Maintenance mode | Legacy apps |
| **`RestClient`** | Blocking (fluent API) | **Modern default for MVC / Virtual Threads** | Sync calls in Boot 3.2+ |
| `WebClient` | Non-blocking reactive (Netty) | Active | WebFlux / high-concurrency fan-out |
| `OpenFeign` | Declarative HTTP interface | Active (note `@HttpExchange` native alt in Spring 6!) | Clean inter-service DTO contracts |
| `java.net.http.HttpClient` | Sync & async (`CompletableFuture`), HTTP/2 | JDK 11+ stdlib | Zero-dependency libs |

* **URL Encoding Gotcha (`1NhaxIURbhM`):** `WebClient` double-encodes `%` characters in pre-encoded query strings unless configured with `DefaultUriBuilderFactory.EncodingMode.NONE` or passing a `URI` object directly. Always configure explicit **connect, read, and response timeouts** on every client!

### Q77. Global Exception Handling With `@RestControllerAdvice`.
*(Asked in: 1NhaxIURbhM, Z8iH3IBMsT8, KGhVrZvrdcc, _U5eMWiUL7w)*

* Centralizes cross-controller exception translation into clean HTTP responses—zero `try/catch` boilerplate in controllers! In Spring Boot 3, return RFC 7807 **`ProblemDetail`** and log stack traces *only* for unexpected `5xx` errors (with correlation ID, never leaking stack traces or SQL text to clients).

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
        pd.setTitle("Validation Failed");
        pd.setProperty("errors", ex.getFieldErrors().stream()
                .map(fe -> fe.getField() + ": " + fe.getDefaultMessage()).toList());
        return pd;
    }
}
```

### Q78. AOP (Aspect-Oriented Programming) and the Proxy Self-Invocation Trap.
*(Asked in: JnZ2WoI1xnI)*

* Isolates cross-cutting concerns (logging, metrics, caching, auditing, transactions, security) from business logic using **JDK Dynamic Proxies** (interfaces) or **CGLIB subclass proxies** (classes, default in Spring Boot 2+).
* **Major Production Trap:** Calling `this.annotatedMethod()` inside the *same* class bypasses the Spring proxy completely—`@Transactional`, `@Cacheable`, `@Async`, and custom `@Around` aspects **silently do nothing**! Extract to a separate bean or avoid self-invocation.

### Q79. Spring Security: Authentication vs Authorization and Method-Level Security.
*(Asked in: jW1szeP78HE, BaUNxkvbqcE, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Authentication (401):** Proving *who* you are (JWT, OIDC/OAuth2, mTLS, passkey). **Authorization (403):** Proving *what* you can act on (RBAC roles, ABAC attributes, resource ownership).
* **Method-Level Security (Boot 3):** Enable with `@EnableMethodSecurity` (replaced deprecated `@EnableGlobalMethodSecurity`). Use **`@PreAuthorize("hasRole('ADMIN') or #userId == authentication.name")`** (SpEL—prevents IDOR / horizontal privilege escalation!) or `@Secured("ROLE_ADMIN")`. Always check ownership against the DB record, not just role names!

### Q80. JWT Anatomy, Stateless Flow, and Real Production Vulnerabilities.
*(Asked in: jW1szeP78HE, Z8iH3IBMsT8, 1LvYusL0rcY, KGhVrZvrdcc, MwuVGWyKN8c, JnZ2WoI1xnI)*

* **3 Base64URL-Encoded Parts (Correcting `jW1szeP78HE`):** **`Header.Payload.Signature`**
  * **Header:** `{"alg":"RS256","typ":"JWT"}` (asymmetric RSA/ECDSA for microservices so verifiers only hold the public key!).
  * **Payload:** Claims (`sub`, `iss`, `aud`, `exp`, `iat`, `roles`, `jti`). **SIGNED, NOT ENCRYPTED**—never put PII, SSNs, or passwords inside a JWT payload (use JWE if confidentiality is required).
  * **Signature:** Cryptographic HMAC/RSA signature preventing tampering.
* **Key Vulnerabilities & Mitigations:**
  1. `alg: "none"` downgrade attack → Explicitly pin expected algorithm (`RS256`).
  2. Weak HMAC secret → Use asymmetric `RS256`/`ES256` with rotating JWKS (`kid`).
  3. **Revocation problem:** Stateless JWTs stay valid until `exp` → Keep access token TTL short (5–15 min) + **rotating Refresh Token** stored server-side (Redis/DB) with reuse detection; maintain a short-lived `jti` denylist for immediate logout/compromise.
  4. XSS token theft → Store in `HttpOnly; Secure; SameSite=Lax/Strict` cookies instead of `localStorage`.

### Q81. Java 8 → 17 & Spring Boot 2.7 → 3.x Migration Checklist.
*(Asked in: 1NhaxIURbhM, BaUNxkvbqcE, jdfMA5a2bj0)*

* **Breaking Changes:**
  1. Minimum **Java 17** baseline (Spring Boot 3.x / Spring Framework 6).
  2. **`javax.*` → `jakarta.*`** namespace shift (Jakarta EE 9/10: Servlet, Persistence, Validation, Mail)—requires upgrading third-party libs simultaneously (use **OpenRewrite** for automated AST migration!).
  3. **`WebSecurityConfigurerAdapter` removed** → Declare a `@Bean SecurityFilterChain` using lambda DSL and `requestMatchers()` (replacing `antMatchers()`).
  4. `spring.factories` auto-config moved to `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
  5. **Hibernate 6** query parser changes (stricter JPQL typing, sequence table naming differences).
  6. Trailing slash URL matching disabled by default (`/users/` ≠ `/users`).

### Q82. Secrets Management, the Base64 Misconception, Secret Rotation, and Breach Response.
*(Asked in: 1NhaxIURbhM, BaUNxkvbqcE)*

* **Transcript Red Flag (`1NhaxIURbhM`):** **Base64 is encoding, NOT encryption or hashing**—anyone can decode it in 1 ms!
  * **User passwords:** One-way slow salted hash (**Argon2id** or **bcrypt** cost 10–12). Never store plaintext or reversible encrypted passwords.
  * **DB/API secrets:** Never commit to Git or `application.yml`. Store in **AWS Secrets Manager / HashiCorp Vault / GCP Secret Manager / K8s External Secrets** with IAM auth and **automatic rotation** (dual-secret overlapping window so running pods never drop DB connections during cutover).
* **Breach Response Steps:** Contain (revoke compromised keys/tokens, isolate hosts) → Preserve forensic logs → Notify Security/Legal/DPO (GDPR mandates **72-hour** supervisory notification!) → Eradicate root cause → Post-mortem.

### Q83. Spring Boot Actuator: Key Endpoints, Customization, and Securing Them.
*(Asked in: GMJYh0OGYVs, jdfMA5a2bj0, cJOaj2sAxJI, JnZ2WoI1xnI)*

* **Core Endpoints:** `/actuator/health` (with separate K8s `/liveness` & `/readiness` probes), `/metrics` (Micrometer → Prometheus/Datadog), `/info`, `/prometheus`, `/loggers` (change log levels dynamically at runtime without restart!).
* **Security Critical:** **Never expose `/env`, `/heapdump`, `/beans`, or `/mappings` publicly!** Serve Actuator on a **dedicated internal management port** (`management.server.port=8081`), set `management.endpoints.web.exposure.include=health,info,prometheus`, and restrict remaining endpoints with Spring Security (`hasRole('OPS')`).
* **Custom Endpoint:** Annotate a `@Component` with `@Endpoint(id = "cacheStats")` plus `@ReadOperation` / `@WriteOperation`.

### Q84. Logging Architecture: SLF4J vs Logback vs Log4j2 and Centralized Visualization.
*(Asked in: GMJYh0OGYVs, KGhVrZvrdcc, MwuVGWyKN8c)*

* **Transcript Fix (`GMJYh0OGYVs`, `KGhVrZvrdcc`):** **SLF4J** is the **logging facade (API)**; **Logback** is the **default implementation** bundled with `spring-boot-starter-logging` (you never "exclude Logback to use SLF4J"—you exclude `spring-boot-starter-logging` only to swap Logback for `spring-boot-starter-log4j2` for async LMAX Disruptor logging).
* **Production Logging Standards:** Emit **structured JSON logs** (Logstash Logback Encoder), attach **MDC trace/span IDs** (Micrometer Tracing / OpenTelemetry), mask PII/secrets, use parameterized placeholders `log.info("Paid {}", orderId)` (zero string concat when disabled!), and ship asynchronously to **ELK / OpenSearch / Splunk / Grafana Loki**.

### Q85. Testing Spring Boot Apps: JUnit 5, Mockito, `@MockBean`, `@SpringBootTest`, `@Async`, and PowerMock.
*(Asked in: Z8iH3IBMsT8, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* **Test Pyramid Annotations:**
  * **Pure unit test (fastest, ms):** `@ExtendWith(MockitoExtension.class)` + `@Mock` + `@InjectMocks` (zero Spring context!).
  * **Web slice:** `@WebMvcTest(OrderController.class)` + `MockMvc` + `@MockitoBean` (Boot 3.4+; replaces deprecated `@MockBean`!).
  * **Full integration:** `@SpringBootTest` + **Testcontainers** (real Postgres/Kafka in Docker—never trust H2 to catch Postgres dialect bugs!).
* **Testing `@Async`:** Return `CompletableFuture<T>` and assert with `.join()` or use **Awaitility** (`await().atMost(2, SECONDS).until(...)`)—never `Thread.sleep()`.
* **PowerMock Warning:** Dead/incompatible with modern Java 17/21 module encapsulation. If you think you need PowerMock to mock `private`/`static` methods, **refactor for testability** (inject a `Clock`, strategy, or package-private collaborator); Mockito 5's `mockito-inline` handles `final` and static mocks cleanly if unavoidable.

### Q86. Git Branching, Conflict Resolution, `git merge` vs `git rebase`, and `git cherry-pick`.
*(Asked in: jW1szeP78HE, GMJYh0OGYVs, KGhVrZvrdcc, _U5eMWiUL7w)*

* **Branching Strategy:** Trunk-based or short-lived feature branches (`feat/order-refund`) → PR review + CI checks → merge to `main` (squash/rebase).
* **`git merge` vs `git rebase` (Correcting `jW1szeP78HE`!):**
  * `merge` preserves exact branching topology with a merge commit (safe on shared branches).
  * `rebase` **replays your branch's commits one by one onto the tip of the target branch**, producing a clean linear history—**rewriting commit SHA-1 hashes**! **Golden Rule:** *Never rebase a shared branch (`main`, `develop`)* or others' histories diverge (`force-with-lease` only on private feature branches).
* **`git cherry-pick <sha>`:** Copies a single specific commit (e.g., Commit C out of A–I) onto the current branch as a new commit—ideal for targeted production hotfixes.
* **Fixing a Bad Earlier Commit:** If **already pushed** to a shared branch, use **`git revert <sha>`** (adds an inverse commit safely). If **local/unpushed**, use `git rebase -i <base>` (`edit`/`drop`/`fixup`).

### Q87. Cron Jobs (`@Scheduled`), Spring WebFlux, Spring Batch, i18n, and Deployment Simplification.
*(Asked in: cJOaj2sAxJI, KGhVrZvrdcc, JnZ2WoI1xnI)*

* **`@Scheduled` (Multi-Pod Gotcha!):** In Kubernetes with 5 replicas, `@Scheduled(cron = "0 0 2 * * *")` fires **5 times simultaneously**! Guard scheduled jobs with **ShedLock** (DB/Redis lease lock), Quartz clustered mode, or K8s `CronJob`.
* **Spring WebFlux:** Non-blocking reactive stack on **Netty** + Project Reactor (`Mono`/`Flux`). Excels at high-concurrency I/O fan-out; **one blocking JDBC call kills the event loop!** With **Java 21 Virtual Threads** (`spring.threads.virtual.enabled=true`), Spring MVC handles massive blocking I/O concurrency far more simply.
* **Spring Batch:** Chunk-oriented ETL/settlement jobs with restartability, skip/retry policies, and transaction checkpoints (`ItemReader → ItemProcessor → ItemWriter`).
* **i18n:** `MessageSource` backed by `messages_en.properties`, `messages_fr.properties` + `AcceptHeaderLocaleResolver`.
* **Deployment:** Multi-stage Docker build + Spring Boot layered JARs (caches dependencies separately from app classes) + CI/CD (GitHub Actions/Jenkins).

---

## 5. Spring Data JPA, Hibernate & SQL / Database

### Q88. How do you integrate a database from scratch in Spring Boot?
*(Asked in: jdfMA5a2bj0, _U5eMWiUL7w)*

1. Add `spring-boot-starter-data-jpa` + JDBC driver (`postgresql` / `mysql-connector-j`) + **Flyway/Liquibase**.
2. Configure `spring.datasource.*` (URL, credentials injected from Vault/env vars), **HikariCP sizing** (`maximum-pool-size`, `connection-timeout`), and `spring.jpa.open-in-view=false` (**disable OSIV in production** to avoid holding DB connections during HTTP serialization!).
3. Set `spring.jpa.hibernate.ddl-auto=validate` (NEVER `update` or `create-drop` in prod!).
4. Define `@Entity` classes, `JpaRepository` interfaces, transactional `@Service` layer, and DTO mappers.

### Q89. `CrudRepository` vs `PagingAndSortingRepository` vs `JpaRepository`.
*(Asked in: 1NhaxIURbhM, jdfMA5a2bj0)*

* `CrudRepository<T, ID>`: Basic CRUD (`save`, `findById`, `deleteById`, `count`).
* `ListCrudRepository` / `PagingAndSortingRepository`: Adds `Pageable` / `Sort` overloads (**note:** in Spring Data 3.0, `PagingAndSortingRepository` no longer extends `CrudRepository` directly—`JpaRepository` extends both `ListCrudRepository` and `ListPagingAndSortingRepository`!).
* `JpaRepository<T, ID>`: Full JPA capabilities—`flush()`, `saveAndFlush()`, `deleteAllInBatch()`, `getReferenceById()` (lazy proxy without hitting DB), and `QueryByExampleExecutor`.

### Q90. Derived Queries, `@Query` (JPQL vs Native SQL), and Performance Trade-offs.
*(Asked in: GMJYh0OGYVs, cJOaj2sAxJI, MwuVGWyKN8c)*

* **Derived Methods (`findByEmail`):** Zero SQL for simple lookups; unreadable past 3 conditions.
* **JPQL (`@Query("SELECT u FROM User u WHERE u.email = :email")`):** Portable, entity-oriented, validated at startup, supports DTO constructor projections (`SELECT new ...`) to skip loading unnecessary columns.
* **Native SQL (`nativeQuery = true`):** **Faster only when** leveraging DB-specific features JPQL lacks—CTEs, window functions (`DENSE_RANK`), PostgreSQL JSONB operators, `ON CONFLICT` upserts, partial indexes, or bulk updates. Otherwise JPQL parses once at boot and compiles to identical SQL! Always use **named/positional parameters** (`:email`)—never concatenate user strings (SQL injection!).

### Q91. Pagination & Sorting (`Pageable`) — and Offset vs Cursor Pagination at Scale.
*(Asked in: GMJYh0OGYVs, KGhVrZvrdcc)*

* Pass `Pageable` (`PageRequest.of(page, size, Sort.by("createdAt").descending())`) to repository methods.
* **Two Production Traps:**
  1. **`Page<T>` runs an extra `SELECT COUNT(*)` query**—use **`Slice<T>`** ("Load More" UI) to fetch `size + 1` rows and avoid expensive counts on huge tables.
  2. **Deep Offset degradation:** `OFFSET 500000 LIMIT 20` forces Postgres/MySQL to scan and discard 500,000 rows! For infinite feeds or large exports, switch to **keyset/cursor pagination**: `WHERE (created_at, id) < (:lastTs, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20` (`O(log n)` via composite index!).

### Q92. Hibernate Cascading (`CascadeType`) and Production Deletion Pitfalls.
*(Asked in: BaUNxkvbqcE)*

* Propagates entity lifecycle operations (`PERSIST`, `MERGE`, `REMOVE`, `REFRESH`, `DETACH`, `ALL`) from parent to child (`@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)`).
* **Dangerous Gotchas:**
  * Never put `CascadeType.REMOVE` or `ALL` on `@ManyToMany` (deleting one `Student` can wipe out shared `Course`s and all other students!).
  * `orphanRemoval = true` deletes child rows when removed from the parent Java collection—pair with explicit foreign-key indexes.
  * For bulk deletes of thousands of children, `CascadeType.REMOVE` issues **N individual `DELETE` statements**; use a bulk JPQL `@Modifying DELETE` query instead.

### Q93. `@Transactional` Internals, Class+Method Level, Propagation, Rollback, and Self-Invocation.
*(Asked in: Z8iH3IBMsT8, cJOaj2sAxJI, KGhVrZvrdcc, JnZ2WoI1xnI)*

* **Mechanism:** Spring wraps the bean in a proxy that grabs a JDBC connection from HikariCP, sets `autoCommit = false`, runs the method, commits on normal exit, or **rolls back on unchecked `RuntimeException` / `Error`** (checked exceptions commit by default unless `rollbackFor = Exception.class`!).
* **Class + Method Level (`cJOaj2sAxJI`):** Method-level `@Transactional` **overrides** class-level attributes (e.g., class `@Transactional(readOnly = true)`, write method `@Transactional`). It does **NOT** create two transactions!
* **Self-Invocation Trap:** Calling `this.saveChild()` from inside another method of the same class **bypasses the proxy**—propagation rules like `REQUIRES_NEW` silently fail!
* **Key Propagation Modes:** `REQUIRED` (default—joins existing tx or creates new), `REQUIRES_NEW` (suspends outer tx, grabs a **second DB connection**—watch HikariCP pool exhaustion/deadlock!), `SUPPORTS`, `MANDATORY`, `NEVER`.
* **Never** hold a `@Transactional` boundary open across slow external HTTP/Kafka calls—it starves the HikariCP connection pool under load!

### Q94. Calling SQL Stored Procedures and Functions From Spring Boot.
*(Asked in: 1LvYusL0rcY, JnZ2WoI1xnI)*

* Spring Data JPA provides **`@Procedure`** on repository methods (or `@NamedStoredProcedureQuery` on entities, or `SimpleJdbcCall` for full control over `OUT` params and result sets). Note: avoid burying complex business logic in stored procedures unless batch/ETL locality demands it—procedures are harder to version, unit-test, and horizontally scale than stateless app nodes.

```java
@Procedure(procedureName = "calculate_reward_points")
Integer calculatePoints(@Param("p_user_id") Long userId);
```

### Q95. Database Indexing (`@Index`), Composite Index Order, and Query Optimization.
*(Asked in: jdfMA5a2bj0, KGhVrZvrdcc, _U5eMWiUL7w, JnZ2WoI1xnI)*

* Define indexes in **Flyway/Liquibase DDL** (and optionally document via `@Table(indexes = @Index(name = "idx_orders_user_status", columnList = "user_id, status"))`).
* **Transcript Correction (`_U5eMWiUL7w`):** Putting the highest-selectivity condition first inside a SQL `WHERE` clause *does not* matter for modern cost-based optimizers (Postgres/MySQL reorder predicates)—**what matters is the column order inside the B+Tree composite index!** Follow the **ESR Rule (Equality → Sort → Range)** and the **Leftmost Prefix Rule**.
* **Optimization Workflow:** Run `EXPLAIN (ANALYZE, BUFFERS)` → eliminate `Seq Scan` on large tables, fix **N+1 queries** (`JOIN FETCH` / `@EntityGraph` / `@BatchSize`), select only needed columns (covering index / index-only scan), and avoid wrapping indexed columns in functions (`WHERE LOWER(email) = ?` kills standard B+Tree index—use functional index or `CITEXT`).
* **Write Trade-off:** Every extra index slows `INSERT`/`UPDATE`/`DELETE` and consumes RAM/WAL space.

### Q96. Database Migrations (Flyway/Liquibase) and Caching (JVM Cache vs Redis).
*(Asked in: Z8iH3IBMsT8, cJOaj2sAxJI, KGhVrZvrdcc, MwuVGWyKN8c)*

* **Flyway / Liquibase:** Version-controlled, checksum-verified schema migrations run automatically in CI/CD or startup—eliminates manual prod SQL drift. Follow **Expand-and-Contract** zero-downtime migrations (add nullable column → dual-write → backfill → switch reads → drop old column).
* **Caching Layers:**
  * **Local L1 (Caffeine):** Sub-microsecond latency, zero network hop, **inconsistent across pods** unless TTL is tiny or invalidated via pub/sub.
  * **Distributed L2 (Redis):** Shared across all pods (`@Cacheable` + TTL!). Watch for **cache stampede** (mutex/probabilistic early refresh), **cache penetration** (cache negative sentinel / Bloom filter), and **dual-write staleness** (invalidate after DB commit, not before!).

---

## 6. Microservices, Kafka & Production Scenarios

### Q97. Monolith vs Microservices: When Does a Monolith Win? (Amazon Prime Video Case)
*(Asked in: 1NhaxIURbhM, KGhVrZvrdcc, MwuVGWyKN8c)*

* **Modular Monolith Wins When:** Small team (`<15–20` devs), evolving domain boundaries, strict ACID transactions across tables, low ops maturity, or ultra-low latency in-process calls.
* **Microservices Win When:** Independent team scaling (Conway's Law), heterogeneous scaling/runtime needs (ML Python + Java payments), fault isolation between critical vs non-critical domains, and independent deploy cadences.
* **Amazon Prime Video Case (2023):** Consolidating a distributed Step Functions + Lambda video-monitoring pipeline into a **single ECS process** eliminated massive S3/network serialization overhead and **cut infrastructure cost by ~90%**. *Lesson:* Don't pay the **distributed systems tax** (network latency, partial failures, observability, cost, dual-writes) before you actually need independent scale or team autonomy.

### Q98. Sync vs Async Inter-Service Communication (REST, gRPC, WebSocket, Kafka, Azure Service Bus).
*(Asked in: 1NhaxIURbhM, BaUNxkvbqcE, Z8iH3IBMsT8, 1LvYusL0rcY, cJOaj2sAxJI)*

| Mode | Protocols / Tech | Coupling | Latency / Reliability | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Sync** | REST/HTTP, **gRPC** (Protobuf/HTTP2) | Temporal (caller blocks; failure cascades) | Low RTT (`ms`), requires retries/circuit breaker | User-facing queries needing immediate answer |
| **Bi-directional** | WebSocket / SSE | Persistent connection | Real-time push | Live dashboards, chat, price tickers |
| **Async** | **Kafka** (append-only event log, replay), **RabbitMQ / Azure Service Bus** (work queues, DLQ) | Decoupled (temporal & spatial isolation) | Higher E2E latency, absorbs traffic spikes | Orders, payments, notifications, CDC, fan-out |

### Q99. Service Discovery (Eureka) and Load Balancing.
*(Asked in: GMJYh0OGYVs, BaUNxkvbqcE)*

* Dynamic cloud instances change IPs constantly—hardcoded URLs fail during auto-scaling/restarts.
* **Legacy Spring Cloud:** Eureka Server registry + client-side Spring Cloud LoadBalancer (replaced Ribbon).
* **Modern Cloud-Native:** **Kubernetes `Service` DNS / kube-proxy / Envoy (Istio)** handles discovery, health-check eviction, and load balancing at the platform layer—so you don't maintain a separate Eureka cluster just to run on K8s!

### Q100. Resilience & Circuit Breaker (Resilience4j vs Hystrix).
*(Asked in: 1NhaxIURbhM, KGhVrZvrdcc)*

* **Hystrix is in maintenance mode/deprecated**—always use **Resilience4j** (lightweight, functional decorators, Micrometer metrics).
* **3 States:** **Closed** (normal traffic, records sliding window failure/slow-call rate) → trips to **Open** (fails fast immediately with fallback, protecting caller threads from hanging!) → after wait duration, enters **Half-Open** (lets N probe calls through; succeeds → Closed, fails → Open).
* **Full Resilience Stack (Order matters!):** `Retry` (with exponential backoff + **jitter**, ONLY on idempotent ops!) → `CircuitBreaker` → `RateLimiter`/`Bulkhead` (isolates thread pools so one slow partner can't starve the whole JVM) → `TimeLimiter`.

### Q101. Distributed Transactions & Saga Pattern (Choreography vs Orchestration).
*(Asked in: Z8iH3IBMsT8, cJOaj2sAxJI, KGhVrZvrdcc, MwuVGWyKN8c)*

* Cross-service ACID 2PC (`XA`) blocks locks over the network and scales poorly. Instead, use **Saga**: a chain of local transactions where each failure triggers **compensating transactions** (semantic undo—e.g., `refundPayment()`, NOT DB rollback!).
  * **Choreography:** Services publish/listen to Kafka events (decoupled, simple for 2–3 steps, risks invisible cyclic spaghetti at 6+ steps).
  * **Orchestration:** Central coordinator (Temporal / Camunda / state machine service) drives steps and compensations explicitly (auditable, easier timeouts/retries).
* **Non-Negotiable Companion Patterns:**
  * **Transactional Outbox + Debezium CDC** (solves the *dual-write* bug between DB commit and Kafka publish!).
  * **Idempotency Keys** on every step & compensation (Kafka delivers *at-least-once*—duplicates WILL happen!).

### Q102. Real-Time Event-Driven Notification System (Kafka + SSE/WebSocket).
*(Asked in: cJOaj2sAxJI)*

1. Order/Payment service commits business state + **outbox row** inside one local DB transaction.
2. Outbox relay/Debezium publishes `OrderPaidEvent` to a Kafka topic partitioned by `userId` (guarantees per-user ordering).
3. Notification consumer group (idempotent on `eventId`) routes push/email/SMS via vendor SDKs with retries + **Dead Letter Queue (DLQ)** for poison pills, and delivers live browser updates via **SSE / WebSocket** (backed by Redis Pub/Sub to locate which gateway pod holds the user's open socket).

### Q103. Scaling Spring Boot & Troubleshooting Performance Under High Load.
*(Asked in: GMJYh0OGYVs, Z8iH3IBMsT8, MwuVGWyKN8c)*

* **Horizontal Scaling:** Keep services **stateless** (externalize sessions/state to Redis/JWT), auto-scale pods (HPA on CPU/RPS/Kafka consumer lag), add read replicas, CDN for static assets, and rate-limit at API Gateway.
* **Diagnosis Playbook (Never Guess!):**
  1. **RED Metrics (p50/p95/p99 latency, RPS, error rate)** + distributed traces (OpenTelemetry/Jaeger) → isolate *which* hop is slow (app CPU, downstream HTTP, DB query, GC pause, or connection pool wait?).
  2. Check **HikariCP active/pending connections**, Tomcat busy threads, and JVM GC pause logs (`-Xlog:gc*`).
  3. Capture **JFR profile** or flame graph for CPU hotspots; `jstack` for blocked/deadlocked threads; `EXPLAIN ANALYZE` for slow SQL.

### Q104. Microservice Security (JWT / mTLS / PGP) and Distributed Session Management.
*(Asked in: jW1szeP78HE, 1LvYusL0rcY, JnZ2WoI1xnI)*

* **Edge → Internal Trust:** TLS terminates at API Gateway (validates external OAuth2/JWT, rate limits, strips untrusted headers); internal east-west traffic uses **mTLS** (Envoy/Istio service mesh) + short-lived signed JWT propagation for end-user context.
* **Banking Payload Encryption (PGP/JWE — `jW1szeP78HE`):** In regulated payment rails (UPI/ISO 20022), transport TLS alone is insufficient when payloads traverse intermediaries—apply **application-layer encryption (PGP/JWE)** + detached digital signatures (non-repudiation) with HSM-backed key rotation.
* **High-Traffic Session Management:** Prefer stateless JWTs for horizontal API scaling; when server-side sessions are mandatory (instant revocation, complex BFF state), use **Spring Session + Redis** (never sticky in-memory Tomcat sessions, which wipe logins on pod restarts/deploys!).

---

## 🧠 Senior/Staff Interview Playbook: How to Ace 3 Years Experience Java Mock Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before diving into code or annotations, frame your answer in the first 60 seconds like someone who has shipped and operated real production services:

1. **State the Non-Negotiable Invariant Upfront:** Anchor your answer in what *must* hold true—e.g., *"Immutability gives lock-free thread safety and stable `hashCode()` keys,"* or *"An idempotent consumer ensures duplicate Kafka deliveries never double-debit an account."*
2. **Anchor With Physical Mechanics & Numbers:** Cite exact engine thresholds and math instead of vague adjectives—`HashMap` treeifies at `8` when capacity ≥ `64` (untreeifies at `6`), HikariCP pool sizing ≈ `(2 × CPU cores) + effective_spindle_count`, `Local/Thread` stack ≈ `1 MB`, JWT TTL `5–15 min` vs rotating refresh token.
3. **Name the Failure Mode Before Being Asked:** Call out self-invocation breaking `@Transactional`, `parallelStream()` starving `ForkJoinPool.commonPool()`, `OFFSET 500000` full scans, dual-writes between Postgres and Kafka, and `@Scheduled` double-firing across K8s replicas.
4. **Close With Day-2 Operational Realism:** Briefly note how you observe, migrate, and recover—Micrometer/OTel traces, `EXPLAIN ANALYZE`, JFR heap dumps, Flyway Expand-and-Contract, DLQ replay, and safe `git revert`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We'll just return HTTP `200` (or `203`) with an error flag for everything, and put `@Service` and `@Repository` wherever—it still works, right?"
* **Junior/Mid Answer:** *"Yes, Spring treats them all as `@Component`, and returning `200` with a JSON error code is fine as long as the frontend parses it."*
* **Principal Rebuttal:**
  > *"Both choices quietly destroy platform contracts. Returning `200` for failures breaks HTTP caching, load balancer health alarms, API gateway retry logic, and APM error-rate SLOs—use `204 No Content` on successful `DELETE` (never `203`, which is Non-Authoritative Information), `4xx` for client faults, and `5xx` for server faults with RFC 7807 `ProblemDetail`. Likewise, while `@Service` and `@Repository` both specialize `@Component`, `@Repository` activates Spring's `PersistenceExceptionTranslationPostProcessor` to translate vendor persistence exceptions into unified unchecked `DataAccessException`s—swapping them on raw JDBC/Hibernate DAOs silently drops exception translation and violates architectural boundaries."*

#### Trap 2: "Just wrap the method in `@Transactional` and call a helper method with `REQUIRES_NEW`—that handles rollback cleanly, even if it calls a payment API."
* **Junior/Mid Answer:** *"Yes, `@Transactional(propagation = REQUIRES_NEW)` starts a fresh transaction so if the remote payment API fails, everything rolls back."*
* **Principal Rebuttal:**
  > *"That single design hits **four production bugs at once**: (1) Calling `this.helper()` inside the same class bypasses the Spring AOP proxy so `REQUIRES_NEW` silently does nothing; (2) holding a DB transaction open across a slow external HTTP call starves HikariCP connections under load (and `REQUIRES_NEW` grabs a *second* connection, risking pool deadlock); (3) checked exceptions do **not** trigger rollback unless `rollbackFor` is set; and (4) a DB rollback cannot undo a committed charge on Stripe/UPI—you need the **Transactional Outbox + Saga compensation + Idempotency Key** pattern."*

#### Trap 3: "If a single bucket in `HashMap` hits 10 collisions it turns into a tree, and `ConcurrentHashMap` fixes all thread-safety bugs."
* **Junior/Mid Answer:** *"Right, Java 8 converts linked lists to red-black trees after 10 elements, and replacing `HashMap` with `ConcurrentHashMap` makes any caching logic completely thread-safe."*
* **Principal Rebuttal:**
  > *"Two subtle corrections: `HashMap` checks `TREEIFY_THRESHOLD = 8` **and** requires `MIN_TREEIFY_CAPACITY = 64` (below 64 it resizes instead of treeifying, and reverts at `UNTREEIFY_THRESHOLD = 6`). And `ConcurrentHashMap` only makes **individual operations** atomic—compound `if (!map.containsKey(k)) map.put(k, compute(k))` still races! Use `computeIfAbsent`, keep the mapping lambda fast and non-recursive (blocking I/O or mutating the same map inside it can deadlock the bin lock), and remember `null` keys/values are intentionally forbidden to avoid read ambiguity under concurrency."*

#### Trap 4: "Can't we just store passwords Base64-encoded in config, put JWTs in `localStorage`, and use a `static` `SimpleDateFormat` to save memory?"
* **Junior/Mid Answer:** *"Base64 hides the password from plain reading, `localStorage` is easy for Angular/React to attach as a header, and making `SimpleDateFormat` static avoids object churn."*
* **Principal Rebuttal:**
  > *"Each is a P0 incident waiting to happen: Base64 is trivially reversible encoding—use Argon2id/bcrypt for user passwords and Secrets Manager/Vault with dual-key rotation for service credentials. Storing JWTs in `localStorage` exposes them to any XSS payload—prefer short-lived tokens (`5–15 min`) with rotating refresh tokens in `HttpOnly; Secure; SameSite` cookies, and remember JWT payloads are signed (Base64URL), *not* encrypted. Finally, `SimpleDateFormat` holds mutable internal `Calendar` state and silently corrupts dates across concurrent threads—always use immutable, thread-safe `java.time.format.DateTimeFormatter`."*

#### Trap 5: "A single thread can never deadlock, and microservices are always better than a monolith."
* **Junior/Mid Answer:** *"Deadlock needs two threads holding opposite locks, so one thread can't deadlock. And microservices are the modern industry standard over monoliths."*
* **Principal Rebuttal:**
  > *"A single thread deadlocks easily via `Thread.currentThread().join()`, upgrading a `ReentrantReadWriteLock` from read to write lock, acquiring a non-reentrant `Semaphore(1)` twice, or submitting a blocking subtask to the **same** single-threaded `ExecutorService`. On architecture: microservices solve **team scaling and independent deployment**, not performance—Amazon Prime Video famously cut ~90% cost by consolidating a distributed pipeline into a single process. Start with a well-bounded modular monolith unless independent scaling, failure isolation, or team autonomy justifies the distributed systems tax."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`String` `+` in a loop** | *"Use `StringBuilder` because it's mutable."* | Explains JDK 8 `StringBuilder` per iteration vs JDK 9+ `invokedynamic` `StringConcatFactory`, why loop concat still allocates `O(n²)` snapshots, and Eden GC churn. |
| **Immutable class design** | *"Make fields `private static final` and constructor `private`."* | Distinguishes Singleton vs Immutability: instance `private final` fields, `final` class (or `record`), defensive copies, and JMM constructor freeze safe-publication guarantees. |
| **`Comparable` & lambdas** | *"No, it's not a functional interface"* (or guesses blindly). | States JLS §9.8: technically a SAM target for lambdas, but omits `@FunctionalInterface` because it defines natural type identity vs stateless `Comparator<T>`. |
| **Collections & performance** | *"Use `LinkedList` for fast inserts and `TreeSet` for order."* | Explains `ArrayList` CPU cache-line locality vs `LinkedList` node pointer chasing, `LinkedHashSet` for insertion order, and `TimSort` + `Comparator.nullsLast()` for null safety. |
| **GC & Memory Leaks** | *"GC fails on circular references; call `System.gc()`."* | Tracing GC roots collect unreachable cycles natively; mentions G1/Generational ZGC, `ThreadLocal.remove()` in pools, `MaxMetaspaceSize`, and JFR/Eclipse MAT dominator trees. |
| **Spring Boot 2→3 & Security** | *"Just change version in `pom.xml` and add JWT."* | Plans `javax`→`jakarta` (OpenRewrite), `SecurityFilterChain`, Hibernate 6, `AutoConfiguration.imports`, `RS256` + JWKS, refresh rotation, and `alg:none` pinning. |
| **Pagination & DB perf** | *"Add `@Index` and `PageRequest`."* | Uses `Slice` to avoid `COUNT(*)`, keyset/cursor pagination for deep offsets, ESR leftmost-prefix composite indexes, `open-in-view=false`, and `EXPLAIN (ANALYZE, BUFFERS)`. |
| **Distributed failures** | *"Use `@Transactional` and retry failed HTTP calls."* | Applies Outbox + CDC + Saga compensations + idempotency keys, Resilience4j `Retry` (with jitter on idempotent ops only) + `CircuitBreaker` + `Bulkhead` + DLQ. |

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
