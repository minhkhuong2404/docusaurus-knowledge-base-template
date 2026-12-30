---
id: wipro-fullstack-java-developer-interview
title: "Wipro Java Developer Interview Experience & Questions (Consolidated)"
description: A comprehensive guide covering real technical interview questions and answers from a Wipro Full Stack Java Developer interview for a candidate with 3 to 7 years of experience.
tags:
  - Java
  - Spring Boot
  - Design Patterns
  - Exception Handling
  - Interview Experience
  - Wipro
---

# Wipro Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Wipro Full Stack Java Developer interview. The candidate fell into the 3 to 7 years of experience bracket. The technical round focused heavily on Java 8 features, Design Patterns, Spring Boot architecture, advanced Exception Handling, and Microservices.

---

## 1. Core Java & Java 8 Features

### Q: What are the new features introduced in Java 8?
**A:** Java 8 introduced several major enhancements to support functional programming and streamline development:
* **Lambda Expressions:** For concise and flexible coding.
* **Stream API:** For efficient, declarative data processing.
* **Date/Time API (`java.time`):** A thread-safe, modern replacement for legacy date handling.
* **Optional Class:** To gracefully handle null values.
* **Functional Interfaces** and **Default/Static Methods** inside interfaces.

### Q: Provide a detailed explanation of Lambda Expressions. How do you use them to instantiate a functional interface?
**A:** A Lambda Expression allows us to write a short, anonymous block of code that can be passed around as data. It significantly reduces boilerplate code, especially when working with collections or streams.
To instantiate a functional interface (which has exactly one abstract method), you simply provide an inline implementation using the lambda syntax `(parameters) -> { body }`, bypassing the need to create a dedicated implementation class.

### Q: Can an interface be considered functional if it has multiple `default` methods?
**A:** Yes. An interface can have as many `default` or `static` methods as you want. As long as it contains **exactly one abstract method**, it is still considered a valid Functional Interface and can be targeted by lambda expressions.

### Q: Do we really need the Stream API? Can we not just work with traditional coding (loops)?
**A:** Traditional coding (like `for` and `while` loops) works perfectly fine, but the Stream API helps manage and process collections much more easily. It allows you to perform complex operations like filtering, mapping, and sorting with significantly less code in a highly readable, declarative way. It also inherently supports easy parallel processing (`parallelStream()`) which is difficult to write manually with traditional loops.

### Q: How do you handle `NullPointerException`s?
**A:** We can handle them by:
1. Performing explicit null checks (`if (obj != null)`).
2. Using the Java 8 **`Optional`** class to wrap values that might be null, forcing the developer to handle the absence of a value gracefully.
3. Using validation annotations like `@NotNull` or `@NonNull`.

### Q: What is the difference between `Comparable` and `Comparator`?
**A:** * **`Comparable`:** Defines a default, "natural" sorting order for objects. The sorting logic is implemented *inside* the class itself by overriding the `compareTo()` method.
* **`Comparator`:** Defines custom, multiple sorting strategies. The logic is implemented *outside* the target class by creating separate classes (or lambdas) that override the `compare()` method.

### Q: What is the difference between `final`, `finally`, and `finalize`?
**A:** * **`final`:** A keyword used to declare a constant variable, prevent a method from being overridden, or prevent a class from being subclassed.
* **`finally`:** A block used in a `try-catch` structure. Code inside the `finally` block will always execute, making it ideal for cleaning up resources (like closing connections), regardless of whether an exception was thrown or not.
* **`finalize`:** A legacy method called by the Garbage Collector right before an object is destroyed. (Note: It is heavily deprecated in modern Java).

---

## 2. Design Patterns & Architecture

### Q: Explain the Factory, Singleton, and Abstract Factory design patterns.
**A:** * **Factory Pattern:** Creates objects without exposing the exact instantiation logic to the client. It uses a factory method to delegate object creation to subclasses.
* **Singleton Pattern:** Ensures a class has only exactly one instance across the entire JVM and provides a global point of access to it.
* **Abstract Factory Pattern:** Provides an interface for creating families of related or dependent objects without specifying their concrete classes (a "factory of factories").

### Q: Follow-up: Suppose you are using a Factory pattern to create objects in a multi-threaded environment. How would you ensure the factory itself is thread-safe without impacting performance?
**A:** To ensure thread safety without a massive performance hit, we can use the **Double-Checked Locking** pattern combined with a `volatile` instance variable for the Singleton factory. This approach ensures that the expensive `synchronized` block is only executed once during the very first initialization of the factory, minimizing synchronization overhead for all subsequent calls.

### Q: Give a few real-world scenarios where we can use the Singleton design pattern.
**A:** 1. Creating a Database Connection Pool.
2. Building a centralized Logging Service.
3. Creating a Configuration Manager that loads application properties once.
4. Implementing a common Application Cache.

### Q: What is the Circuit Breaker design pattern in Microservices?
**A:** The Circuit Breaker pattern prevents an application from repeatedly trying to execute an operation that is likely to fail. It stops calls to a downstream service when it detects a high failure rate, "opening" the circuit. This prevents network overloads, protects upstream thread pools from timing out, and gives the failing service time to recover.

### Q: Follow-up: How would you configure a Circuit Breaker for a service that experiences periodic, very brief spikes in failure rates?
**A:** For a service with brief, expected spikes, you should configure the Circuit Breaker with a slightly **higher failure rate threshold** (so it tolerates the spike without opening immediately) and a **shorter reset timeout** (so if it does open, it transitions to a "half-open" state quickly to test if the brief spike has passed).

---

## 3. Spring Boot & Exception Handling

### Q: What is the difference between Spring and Spring Boot? What are the advantages of Spring Boot?
**A:** * **Spring** is a comprehensive dependency injection and application framework for Java. However, it requires extensive manual XML or Java configuration.
* **Spring Boot** is built on top of Spring. It eliminates boilerplate configuration through **Auto-Configuration** and provides embedded servers (like Tomcat).
* **Advantages:** Rapid setup, minimal configuration, standalone execution, and production-ready features (Actuator).

### Q: What does the `@SpringBootApplication` annotation do? How can you customize or exclude auto-configuration?
**A:** It is a convenience annotation that combines `@Configuration`, `@EnableAutoConfiguration`, and `@ComponentScan`. To exclude a specific auto-configuration class (e.g., if you don't want Spring to automatically configure a database connection), you use the exclude parameter: `@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})`.

### Q: What are the best practices for optimizing the performance of a Spring Boot application?
**A:** 1. Enable data caching (e.g., Redis).
2. Optimize database queries and configure connection pooling (HikariCP).
3. Utilize asynchronous processing (`@Async`) for background tasks.
4. Minimize eager Bean creation (use Lazy initialization where appropriate).
5. Optimize JVM memory and Garbage Collection settings.

### Q: Walk through the process of creating, using, and globally handling Custom Exceptions in Spring Boot.
**A:** 1. Create a custom exception class extending `RuntimeException`.
2. Throw this exception inside your Service layer when a specific business rule fails.
3. Handle it globally using a class annotated with **`@ControllerAdvice`** (or `@RestControllerAdvice`). 
4. Inside the advice class, define a method annotated with **`@ExceptionHandler(YourCustomException.class)`** to catch the error and return a standardized, meaningful JSON error payload to the client.

### Q: How would you design an Exception Hierarchy in a large Spring Boot project to improve maintainability?
**A:** I would create a base custom abstract exception (e.g., `BaseApplicationException`). Then, I would derive highly specialized exceptions from it (e.g., `DatabaseException`, `ServiceValidationException`, `ResourceNotFoundException`). This structured hierarchy makes error tracking, logging, and defining global `@ExceptionHandler` blocks much cleaner and easier to maintain.

### Q: How can we handle exceptions thrown from Asynchronous methods (`@Async`) in Spring Boot?
**A:** Exceptions thrown in `@Async` methods running on background threads cannot be caught by standard `@ControllerAdvice`. To handle them, you must implement the `AsyncUncaughtExceptionHandler` interface and override the `handleUncaughtException()` method. This allows you to specifically capture, log, and process errors that occur in asynchronous tasks.

### Q: How do you map exceptions to different HTTP status codes in a RESTful Spring Boot application?
**A:** You can do this in two ways:
1. Using the `@ResponseStatus(HttpStatus.BAD_REQUEST)` annotation directly on the Custom Exception class.
2. By returning a `ResponseEntity<Object>` inside your `@ExceptionHandler` method. This is much more flexible, as it allows you to dynamically customize both the HTTP status code and the JSON body content.

---

## 4. DevOps & Microservices

### Q: What are CI/CD pipelines and what are the best deployment strategies?
**A:** CI/CD automates the software delivery process. **Continuous Integration (CI)** ensures code changes are merged and tested automatically and frequently. **Continuous Deployment (CD)** automates the release of that validated code to production.
* **Best Deployment Strategies:** * **Blue-Green Deployment:** Spinning up an identical new environment and switching router traffic instantly.
  * **Canary Deployment:** Rolling out the new version to a very small subset of users first.
  * **Rolling Deployment:** Gradually replacing old instances with new ones to ensure zero downtime.

### Q: What are the advantages of Microservices, and how do they communicate?
**A:** * **Advantages:** High scalability, technology stack flexibility, complete fault isolation, and faster, independent deployments.
* **Communication:** They communicate *synchronously* using REST APIs or gRPC, and *asynchronously* using message brokers like Apache Kafka or RabbitMQ to ensure reliable, decoupled integration.

---

## 5. Coding Questions
*The candidate was asked to solve the following problem using Java 8:*
* **Stream API:** Write a Stream API code snippet to remove all duplicate elements from a `List<String>`.

---

## Part 2: Wipro & ICICI Client Technical Round (3–4 Years Experience)

> Consolidated from the companion Wipro Client Round interview guide for unified preparation.

This guide covers real-world technical interview questions asked during a Wipro Java Developer interview. The candidate had 3 to 4 years of experience. The process consisted of two rounds: an initial technical round by Wipro, and a subsequent client technical round by ICICI Bank.

---

## Round 1: Wipro Technical Round

### Q: What is a memory leak and what are the steps to avoid it?
**A:** A memory leak occurs when objects stay in the heap memory even when they are no longer needed by the application, preventing the Garbage Collector from removing them. Over time, the memory keeps filling up, causing the application to slow down or crash with an `OutOfMemoryError`.
**How to avoid:**
* Always close resources (like DB connections, streams) using `try-with-resources`.
* Remove unused object references.
* Avoid the unnecessary or prolonged use of `static` variables, as they live for the entire application lifecycle.
* Utilize `WeakReference` for caching.
* Monitor memory actively using profiling tools (like VisualVM or Splunk).

### Q: Explain the key features introduced in Java 8.
**A:** Java 8 introduced powerful features for functional programming and cleaner code:
* **Lambda Expressions:** To write concise, anonymous functions.
* **Stream API:** For functional-style, highly efficient processing of collections.
* **Functional Interfaces:** Interfaces with exactly one abstract method (like `Runnable`, `Predicate`).
* **Default & Static Methods:** Allowed adding methods with implementations inside interfaces without breaking backward compatibility.
* **`Optional` Class:** To handle potential null values gracefully and avoid `NullPointerException`.
* **New Date/Time API (`java.time`):** A thread-safe and comprehensive API for date handling.

### Q: What are the pros and cons of using the Stream API?
**A:** * **Pros:** Makes code cleaner and highly readable. It processes collections efficiently using chained operations like `filter()`, `map()`, and `reduce()`. It also easily supports multithreading via parallel streams.
* **Cons:** It can actually be slower than traditional loops for very small datasets due to the overhead of stream creation. Overusing complex, nested stream chains can make the code harder to debug and understand.

### Q: Explain the life cycle of a Thread in Java.
**A:** A thread transitions through several distinct states:
1. **New:** The thread object is created, but `start()` has not been called.
2. **Runnable:** The `start()` method is called; the thread is ready and waiting for CPU time.
3. **Running:** The CPU scheduler selects the thread and it begins executing its `run()` method.
4. **Blocked / Waiting / Timed Waiting:** The thread is temporarily halted (e.g., waiting for a lock, calling `wait()`, or `sleep()`).
5. **Terminated:** The thread has completely finished executing its task.

### Q: Explain the use of the `volatile` keyword.
**A:** The `volatile` keyword is used in multi-threading to ensure the visibility of shared variables. When a variable is marked as `volatile`, every thread reads its latest value directly from the main memory, completely bypassing local CPU caches. This prevents data inconsistency. **Note:** It guarantees visibility, but it does *not* provide atomicity (it doesn't solve race conditions for compound operations like `count++`).

### Q: Which OOP concept is heavily used in Lambda Expressions?
**A:** **Abstraction**. Lambda expressions allow us to focus purely on *what* the code should do, rather than *how* the underlying object is structured. By utilizing Functional Interfaces, we can write concise behavior-driven code, effectively hiding the implementation details and boilerplate class structures.

### Q: How did you implement JWT (JSON Web Token) authentication?
**A:** Upon a successful user login (validating username and password), the backend generates a signed JWT and returns it to the client. For every subsequent request, the client includes this token in the HTTP `Authorization` header. A Spring Security filter intercepts the request, validates the token's signature, checks expiration, extracts the user details, and grants access. If the token is invalid, the request is immediately rejected.

### Q: What is Microservices Architecture?
**A:** It is an architectural style where a large, monolithic application is broken down into small, independent, and loosely coupled services. Each service handles one specific business feature, owns its own database, and can be developed, deployed, and scaled independently. They communicate using lightweight protocols like HTTP REST or message queues. It improves flexibility but requires robust monitoring and distributed management.

### Q: What is a Feign Client?
**A:** OpenFeign is a declarative web service client used in Spring Cloud microservices. Instead of writing verbose and repetitive `RestTemplate` code to call other microservices, you simply create an interface and annotate it. Feign automatically handles the HTTP calls, URL mapping, and JSON serialization/deserialization under the hood, making service-to-service communication much cleaner.

### Q: What is an index in a database? Provide its pros and cons.
**A:** An index is a special data structure (usually a B-Tree or Hash) that operates like the index at the back of a book. It helps the database locate data quickly without scanning every single row in a table.
* **Pros:** Drastically speeds up `SELECT` data retrieval queries.
* **Cons:** Consumes additional disk storage. It also slows down write operations (`INSERT`, `UPDATE`, `DELETE`) because the index must be updated every time the table data changes.

### Q: Explain the difference between a Stored Procedure and a Function.
**A:** * **Stored Procedure:** A precompiled, reusable set of SQL instructions that performs actions (like inserting or updating records). It does not always have to return a value, and it *cannot* be called directly from inside a standard `SELECT` statement.
* **Function:** Primarily used to perform calculations and *must* return a single value (or a table). Functions can easily be embedded and called directly inside `SELECT` queries.

---

## Round 2: Client Round (ICICI Bank)

### Q: What is Serialization?
**A:** Serialization is the process of converting a Java object's state into a continuous byte stream. This allows the object to be easily saved to a file, transmitted over a network, or stored in a database. Deserialization is the reverse process, recreating the object from the byte stream.

### Q: What is the `@Transient` annotation used for?
**A:** In JPA/Hibernate, the `@Transient` annotation marks a specific field in an Entity class that should **not** be mapped or saved to the database table. It tells the ORM to completely ignore the field during persistence. It is typically used for temporary, calculated, or derived values that only live in the application's memory.

### Q: What does the `@Transactional` annotation do?
**A:** It is used to manage database transactions automatically. It ensures that all database operations inside a method execute as a single, atomic unit. If everything succeeds, the changes are committed to the database. If any runtime exception is thrown during the method's execution, the entire transaction automatically rolls back, keeping the data perfectly consistent.

### Q: Explain the difference between a `synchronized` block and a `Lock`.
**A:** * **`synchronized` Block:** A built-in, intrinsic way to lock a resource. It is simple to use and automatically releases the lock when the thread exits the block, but it lacks advanced flexibility.
* **`Lock` Interface (e.g., `ReentrantLock`):** Found in `java.util.concurrent.locks`. It provides much finer control, offering features like `tryLock()` (to avoid blocking indefinitely), fairness policies, and interruptible locks. However, you must manually release the lock, typically inside a `finally` block.

### Q: What are implicit objects in JSP?
**A:** Implicit objects are built-in Java objects automatically provided by the web container (like Tomcat) to JavaServer Pages (JSP). Developers can use them directly in JSP scripts without explicitly declaring them. Examples include `request`, `response`, `session`, `out`, and `application`.

### Q: Explain the difference between an Interceptor and a Filter.
**A:** * **Filter:** Operates at the lower Web/Servlet layer *before* a request even reaches the Spring DispatcherServlet. It is used for broad, request-level tasks like logging, CORS, early authentication, and modifying HTTP headers.
* **Interceptor:** Operates higher up at the Spring MVC layer. It intercepts requests specifically routing to Spring Controllers, allowing for pre-processing and post-processing specifically tailored to controller methods and model views.

### Q: If Spring Initializr is down, how will you create a Spring Boot project manually?
**A:** I would create a standard Maven or Gradle project in my IDE. I would open the `pom.xml` (or `build.gradle`), define the `spring-boot-starter-parent` to manage versions, and add the necessary dependencies (like `spring-boot-starter-web`). Finally, I would create a standard Java class containing the `main` method, annotate it with `@SpringBootApplication`, and invoke `SpringApplication.run()`.

### Q: Explain Bean Scopes and provide examples.
**A:** Bean scopes dictate the lifecycle and visibility of a bean in the Spring container.
* **Singleton (Default):** Only one single instance of the bean is created for the entire application.
* **Prototype:** A brand new instance is created every single time the bean is requested.
* **Web Scopes:** * `Request`: One instance per HTTP request.
  * `Session`: One instance per HTTP session.
  * `Application`: One instance per `ServletContext`.

### Q: Explain the internal working of `HashMap`.
**A:** A `HashMap` stores data as Key-Value pairs in an array of "buckets". When you insert an entry via `put()`, Java calculates the key's hash code to determine its specific bucket index. 
* **Collision:** If two different keys generate the same hash code and land in the same bucket, it creates a Linked List (or a balanced Red-Black Tree in Java 8+ if the list exceeds 8 elements) within that bucket. 
* **Retrieval:** When you call `get()`, it computes the hash again, jumps instantly to the correct bucket, and traverses any existing tree/list using the `equals()` method to return the exact value. This makes lookups $O(1)$ on average.

### Q: What are `Pageable` and `Sort` in Spring Data JPA?
**A:** They are interfaces used to efficiently handle massive database tables.
* **`Pageable`:** Handles pagination, allowing you to fetch records page-by-page (e.g., "Give me page 2 with a size of 20") instead of loading thousands of records into memory at once.
* **`Sort`:** Used to dynamically arrange the query results in ascending or descending order based on specific entity fields, enhancing both database performance and API usability.

### Q: What are Views in SQL?
**A:** A View is a virtual table whose contents are dynamically generated by a pre-defined SQL query. Views do not store physical data themselves; they merely display data from the underlying base tables. They are highly useful for simplifying complex, multi-join queries and improving security by restricting user access to only specific rows or columns.

---

## Part 3: Wipro — Wipro Java Developer Interview Experience & Questions [Client and Technical Round]

* **Candidate Context:** Manish Hassan, 3–4 years of Java experience (applied via Naukri.com).
* **Interview Structure:** 2 technical rounds — **Round 1** (Wipro internal technical panel) followed by **Round 2** (ICICI Bank client technical round).
* **Deduplication Summary (22 questions already covered verbatim in Part 2 above — not duplicated here):**
  * *Round 1 (Wipro Technical) — Already covered above:* Memory leak & prevention; Java 8 features; Stream API pros & cons; Thread life cycle; `volatile` keyword; OOP concept used in Lambda Expressions (Abstraction); JWT authentication; Microservices architecture; OpenFeign client; Database indexes (pros & cons); Stored Procedure vs. Function.
  * *Round 2 (ICICI Bank Client Technical) — Already covered above:* Serialization; `@Transient` annotation; `@Transactional` annotation; `synchronized` block vs. `Lock`; JSP implicit objects; Interceptor vs. Filter; Creating a Spring Boot project manually without Spring Initializr; Spring Bean Scopes; Internal working of `HashMap`; `Pageable` and `Sort` in Spring Data JPA; SQL Views.
* **What This Section Adds:** The original video explicitly deferred its live coding and SQL solutions to the video description, and Part 2 omitted both the **project/role framing** and **production monitoring tool** questions. Below are all **7 missing/new items** from the full transcript with Principal-level answers, under-the-hood mechanics, edge cases, and Java 17/21 code.

---

### Round 1 — Wipro Technical Round (New Questions & Coding)

#### Q1 (Round 1 & Round 2 Opener): Walk me through your current project, architecture, and day-to-day responsibilities.
**A:** Both the Wipro internal panel (Round 1) and the ICICI Bank client panel (Round 2) opened with this prompt. Treat it as an architectural pitch, not a resume recital:
* **30-Second Context:** State the business domain, traffic profile (e.g., RPS, daily transactions, P99 latency SLA), and team topology.
* **System Architecture & Ownership:** Name the exact components you owned (e.g., Spring Boot 3 / Java 17–21 services, PostgreSQL/Oracle, Kafka, Redis, OpenFeign clients) and explain *why* those boundaries exist (sync REST vs. async events, database-per-service isolation).
* **Hardest Production Problem Solved:** Highlight one concrete scar — e.g., eliminating an N+1 Hibernate query, fixing a `HikariCP` connection pool exhaustion incident, resolving a `@Transactional` self-invocation rollback bug, or adding idempotency keys to prevent duplicate payment charges.
* **Security, Testing & Delivery:** Mention JWT/OAuth2 resource server filters, Testcontainers/JUnit 5 integration coverage, CI/CD deployment strategy (blue-green/canary), and observability ownership (Splunk/Grafana dashboards and on-call runbooks).

#### Q2: Which tools did you use to monitor applications in production?
**A:** Standard enterprise stacks referenced in Wipro/banking engagements combine **Splunk** (log aggregation/search) and **Grafana** (metrics & dashboards) — typically organized around the **Three Pillars of Observability**:

| Pillar | Common Tools | What to Emit & Monitor | Production Gotcha |
| :--- | :--- | :--- | :--- |
| **Logs** | Splunk, ELK / OpenSearch, Loki | Structured JSON logs with `traceId`, `spanId`, `correlationId` via SLF4J **MDC** | Unbounded `DEBUG` logging saturates disk/network I/O and spikes ingestion bills; redact PII/PAN/JWTs before shipping |
| **Metrics** | Micrometer + Prometheus + Grafana | **RED** (Rate, Errors, Duration) per endpoint, **JVM** GC pause time/heap occupancy, **HikariCP** active/pending connections, Kafka consumer lag | **High-cardinality labels** (e.g., putting `userId`, `orderId`, or raw URL paths with IDs into Prometheus tags) explode time-series memory and can OOM the scraper |
| **Traces** | OpenTelemetry + Tempo / Jaeger / Zipkin | End-to-end latency breakdown across HTTP filters, DB queries, and downstream Feign/Kafka hops | Sampling at 100% under high TPS adds overhead; use **head/tail-based sampling** (e.g., 1–5% baseline, 100% on errors or slow requests exceeding P99) |

**Under-the-Hood Mechanics (Spring Boot Actuator + Micrometer):**
* Actuator exposes `/actuator/prometheus` where counters, gauges, and histograms (`Timer` with `publishPercentiles` or `SLO` buckets) are aggregated **in-memory** inside the JVM using lock-free ring buffers / `LongAdder` — minimal overhead on the hot request path.
* Alert on **symptom-based SLO burn rates** (e.g., P99 latency breach or 5xx error ratio), not noisy raw CPU spikes alone. Always correlate Grafana latency spikes to Splunk logs using the `traceId` via **exemplars**.

#### Q3 (Coding — Round 1): Given a string, remove all special characters, spaces, and numbers, then print the count of each alphabet.
**A:** First clarify two edge cases with the interviewer: **case sensitivity** (should `'A'` and `'a'` merge?) and **character set** (ASCII `a-z` only, or Unicode letters like `'é'`, `'ñ'`?). Using `Character.isLetter(int codePoint)` handles Unicode safely; an `int[26]` array is faster and zero-boxing for strict ASCII.

```java
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public class AlphabetFrequencyCounter {

    /**
     * Unicode-safe solution using code points and LinkedHashMap to preserve first-seen order.
     * Case-folded to lowercase with Locale.ROOT to avoid Turkish 'I' -> 'ı' locale bugs.
     */
    public static Map<String, Long> countAlphabets(String input) {
        if (input == null || input.isEmpty()) {
            return Map.of();
        }
        return input.codePoints()
                .filter(Character::isLetter)
                .mapToObj(cp -> new String(Character.toChars(cp)).toLowerCase(Locale.ROOT))
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        LinkedHashMap::new,
                        Collectors.counting()
                ));
    }

    /**
     * Zero-boxing fast path strictly for ASCII letters ('a'-'z', 'A'-'Z').
     * Time: O(n), Auxiliary Space: O(1) (fixed 26-int array).
     */
    public static void printAsciiAlphabetCounts(String input) {
        if (input == null || input.isEmpty()) {
            return;
        }
        int[] freq = new int[26];
        for (int i = 0; i < input.length(); i++) {
            char c = input.charAt(i);
            if (c >= 'A' && c <= 'Z') {
                freq[c - 'A']++;
            } else if (c >= 'a' && c <= 'z') {
                freq[c - 'a']++;
            }
        }
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) {
                System.out.println((char) ('a' + i) + " -> " + freq[i]);
            }
        }
    }

    public static void main(String[] args) {
        String sample = "Wipro@2025! Java #1 Developer";
        countAlphabets(sample).forEach((ch, cnt) -> System.out.println(ch + " -> " + cnt));
    }
}
```

**Why Principal Engineers Mention These Details:**
* **Regex cost:** Avoid chaining `input.replaceAll("[^a-zA-Z]", "")` inside hot paths — it compiles a regex `Pattern` and allocates an intermediate `String` buffer on every call. Single-pass filtering avoids extra allocations.
* **`Locale.ROOT`:** Calling `toLowerCase()` with the default JVM locale silently breaks `'I'` on Turkish-locale containers (`tr-TR` maps `'I'` to dotless `'ı'`).
* **Complexity:** Both approaches run in `O(n)` time; `int[26]` uses `O(1)` stack/heap space with zero boxing (`Character` / `Long` allocations), while the `LinkedHashMap` version uses `O(k)` space where `k` is the number of distinct letters.

#### Q4 (Coding — Round 1): Given a string, change (toggle) the case of all characters and print the output.
**A:** Use `Character.codePoints()` with a pre-sized `StringBuilder` so digits, punctuation, spaces, and non-BMP Unicode characters (like emojis or astral scripts) remain intact without corrupting UTF-16 surrogate pairs.

```java
public class ToggleCaseConverter {

    /**
     * Toggles case for every Unicode code point while leaving non-letters unchanged.
     * Time: O(n), Space: O(n) for the output buffer.
     */
    public static String toggleCase(String input) {
        if (input == null || input.isEmpty()) {
            return input == null ? "" : input;
        }
        StringBuilder result = new StringBuilder(input.length());
        input.codePoints().forEach(cp -> {
            if (Character.isUpperCase(cp)) {
                result.appendCodePoint(Character.toLowerCase(cp));
            } else if (Character.isLowerCase(cp)) {
                result.appendCodePoint(Character.toUpperCase(cp));
            } else {
                result.appendCodePoint(cp);
            }
        });
        return result.toString();
    }

    public static void main(String[] args) {
        String sample = "Wipro@Java 17!";
        System.out.println(toggleCase(sample)); // wIPRO@jAVA 17!
    }
}
```

**Production Edge Cases & Under-the-Hood Notes:**
* **Why NOT `c ^ 32`:** Bitwise XOR toggling flips bit 5 (`0x20`), which only works for strict ASCII letters (`'A'..'Z'`, `'a'..'z'`). Applied blindly to `' '` (`32`), `'@'` (`64`), or `'1'` (`49`), it corrupts them into `'\0'`, `` '`' ``, and `'\u0011'`.
* **Special case mappings:** `Character.toUpperCase(int)` handles single code-point mappings (e.g., `'ß'` stays `'ß'` or uppercase sharp S `'ẞ'`), whereas `String.toUpperCase(Locale.ROOT)` expands German `'ß'` to `"SS"` (2 chars). Mentioning this distinction signals real Unicode awareness.
* **Compact Strings (Java 9+):** `StringBuilder` stores Latin-1 strings at 1 byte/char until a non-Latin-1 code point forces an internal upgrade to UTF-16 (2 bytes/char), so pre-sizing with `input.length()` prevents repeated array resizing copies.

#### Q5 (SQL Coding — Round 1): Write a SQL query to print the second highest salary.
**A:** Always clarify **tie handling** ("If two employees share the highest salary `100000`, is the second highest `90000` or `100000`?") and **empty/single-row behavior** (should it return `NULL`?).

```sql
-- Option 1 (Recommended — ANSI SQL, handles ties, portable across PostgreSQL / MySQL 8+ / Oracle / SQL Server)
WITH ranked_salaries AS (
    SELECT
        salary,
        DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employee
    WHERE salary IS NOT NULL
)
SELECT DISTINCT salary AS second_highest_salary
FROM ranked_salaries
WHERE rnk = 2;

-- Option 2 (Classic nested MAX — guaranteed single row returning NULL if no 2nd distinct salary exists)
SELECT MAX(salary) AS second_highest_salary
FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);

-- Option 3 (PostgreSQL / MySQL 8+ concise form — DISTINCT prevents duplicate-top bug)
SELECT (
    SELECT DISTINCT salary
    FROM employee
    WHERE salary IS NOT NULL
    ORDER BY salary DESC
    LIMIT 1 OFFSET 1
) AS second_highest_salary;
```

**Comparison & Physical Query-Plan Mechanics:**

| Approach | Duplicate Top Salary (`100k, 100k, 90k`) | Returns `NULL` When Missing? | Physical Execution & Index Behavior |
| :--- | :--- | :--- | :--- |
| **`DENSE_RANK()`** | Correctly returns `90k` | Wrap with `MAX(salary)` if a single `NULL` row is required | Single backward index scan if `employee(salary DESC)` B+Tree exists; otherwise one sort pass |
| **`MAX` Subquery** | Correctly returns `90k` | **Yes** (`MAX` over 0 rows returns `NULL`) | Two B+Tree leaf edge seeks (`O(log n)`) on an indexed `salary` column — often the fastest plan |
| **`OFFSET 1 LIMIT 1` (without `DISTINCT`)** | **BUG** — returns `100k` | Only when wrapped as a scalar subquery | Needs `DISTINCT` to avoid duplicate ties; breaks on older Oracle without `FETCH FIRST` |

* **Why `ROW_NUMBER()` and `RANK()` fail on ties:** With `(100k, 100k, 90k)`, `ROW_NUMBER()` assigns `(1, 2, 3)` (returning `100k` for row 2), and `RANK()` assigns `(1, 1, 3)` (returning **zero rows** for `rnk = 2`). Always use `DENSE_RANK()` (`1, 1, 2`) for "Nth highest *distinct* salary".

---

### Round 2 — ICICI Bank Client Round (New Coding Questions)

#### Q6 (Coding — Round 2): Given a string, count the number of palindromes and print them.
**A:** The interviewer phrasing ("count the number of palindromes and print them") can mean either **all palindromic substrings** inside a string (e.g., `"aba"` -> `"a"`, `"b"`, `"a"`, `"aba"`) or **palindromic words** in a sentence (e.g., `"madam racecar java"` -> `"madam"`, `"racecar"`). Clarify upfront — and be ready to implement the harder **Expand-Around-Center** substring algorithm cleanly.

```java
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class PalindromeFinder {

    /**
     * Variant A: Find and count all palindromic substrings of length >= minLength
     * using Expand-Around-Center.
     * Time: O(n^2), Auxiliary Space: O(1) excluding the output collection.
     */
    public static List<String> findPalindromicSubstrings(String s, int minLength) {
        List<String> palindromes = new ArrayList<>();
        if (s == null || s.isEmpty()) {
            return palindromes;
        }
        for (int center = 0; center < s.length(); center++) {
            expand(s, center, center, minLength, palindromes);     // odd-length centers
            expand(s, center, center + 1, minLength, palindromes); // even-length centers
        }
        return palindromes;
    }

    private static void expand(String s, int left, int right, int minLength, List<String> out) {
        while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
            int len = right - left + 1;
            if (len >= minLength) {
                out.add(s.substring(left, right + 1));
            }
            left--;
            right++;
        }
    }

    /**
     * Variant B: Find and count palindromic words in a sentence (case-insensitive).
     * Strips leading/trailing punctuation per whitespace-delimited token.
     */
    public static List<String> findPalindromicWords(String sentence) {
        List<String> result = new ArrayList<>();
        if (sentence == null || sentence.isBlank()) {
            return result;
        }
        for (String token : sentence.trim().split("\\s+")) {
            String cleaned = stripNonAlphanumeric(token).toLowerCase(Locale.ROOT);
            if (!cleaned.isEmpty() && isPalindrome(cleaned)) {
                result.add(cleaned);
            }
        }
        return result;
    }

    private static String stripNonAlphanumeric(String token) {
        int start = 0;
        int end = token.length() - 1;
        while (start <= end && !Character.isLetterOrDigit(token.charAt(start))) {
            start++;
        }
        while (end >= start && !Character.isLetterOrDigit(token.charAt(end))) {
            end--;
        }
        return start > end ? "" : token.substring(start, end + 1);
    }

    private static boolean isPalindrome(String word) {
        int left = 0;
        int right = word.length() - 1;
        while (left < right) {
            if (word.charAt(left++) != word.charAt(right--)) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        String subInput = "ababa";
        List<String> allSubs = findPalindromicSubstrings(subInput, 2);
        Set<String> uniqueSubs = new LinkedHashSet<>(allSubs);
        System.out.println("Substrings (len>=2) count=" + allSubs.size() + " -> " + allSubs);
        System.out.println("Unique palindromes count=" + uniqueSubs.size() + " -> " + uniqueSubs);

        String sentence = "Madam, arora teaches malayalam in level 1";
        List<String> words = findPalindromicWords(sentence);
        System.out.println("Palindromic words count=" + words.size() + " -> " + words);
    }
}
```

**Algorithmic Trade-Offs:**
* **Expand-Around-Center** achieves `O(n²)` time and `O(1)` auxiliary space (no DP matrix allocation), beating the naive `O(n³)` generate-and-check approach.
* **DP table** also takes `O(n²)` time but wastes `O(n²)` heap memory — usually unnecessary unless you also answer repeated substring queries.
* **Manacher's Algorithm** achieves `O(n)` time and `O(n)` space for *counting* / finding longest palindromic substring, though printing every palindrome is inherently bounded by the output size (`O(n²)` for `"aaaa..."`).
* Note `minLength = 2` vs `minLength = 1` and duplicate vs unique counts (`List` vs `LinkedHashSet`) — calling this out immediately shows senior rigor.

#### Q7 (Coding — Round 2): Given an integer array, print it in sorted order using Java 8 and print the count of each number.
**A:** Use a single Stream pipeline collecting directly into a **`TreeMap<Integer, Long>`** so sorting and frequency counting happen in one pass — and mention the zero-boxing primitive alternative for huge arrays.

```java
import java.util.Arrays;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

public class SortedFrequencyCounter {

    /**
     * Idiomatic Java 8+ Stream solution: sorts keys and counts occurrences in one pass.
     * Time: O(n log k) where k = distinct numbers, Space: O(k).
     */
    public static Map<Integer, Long> sortAndCountWithStreams(int[] nums) {
        if (nums == null || nums.length == 0) {
            return Map.of();
        }
        return Arrays.stream(nums)
                .boxed()
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        TreeMap::new,
                        Collectors.counting()
                ));
    }

    /**
     * High-throughput primitive alternative for large arrays (zero boxing / minimal GC pressure).
     * Mutates a copy to preserve caller's array. Time: O(n log n), Space: O(n) for copy (O(1) if in-place).
     */
    public static void printSortedAndCountPrimitive(int[] nums) {
        if (nums == null || nums.length == 0) {
            return;
        }
        int[] sorted = Arrays.copyOf(nums, nums.length);
        Arrays.sort(sorted); // Dual-Pivot Quicksort for primitive int[]

        System.out.println("Sorted array: " + Arrays.toString(sorted));
        int i = 0;
        while (i < sorted.length) {
            int val = sorted[i];
            int count = 1;
            while (i + count < sorted.length && sorted[i + count] == val) {
                count++;
            }
            System.out.println(val + " -> " + count);
            i += count;
        }
    }

    public static void main(String[] args) {
        int[] nums = {5, 2, 8, 2, 5, 5, 1, 8, 3};

        System.out.println("Sorted (Stream): " + Arrays.toString(Arrays.stream(nums).sorted().toArray()));
        Map<Integer, Long> counts = sortAndCountWithStreams(nums);
        counts.forEach((num, cnt) -> System.out.println(num + " -> " + cnt));
    }
}
```

**Under-the-Hood JVM Mechanics:**
* **`Arrays.sort(int[])` vs `Stream.sorted()`:** For primitive `int[]`, `Arrays.sort` uses **Dual-Pivot Quicksort** (`O(n log n)` average, cache-friendly, zero boxing). Calling `.boxed().collect(Collectors.groupingBy(...))` allocates an `Integer` object for every value outside the JVM's `IntegerCache` (`-128..127`) plus a `Long` / `long[1]` counter box per distinct key — clean and ideal for typical API payloads or interviews, but measurable GC pressure on tens of millions of elements.
* **Complexity advantage of `TreeMap` when `k << n`:** Grouping into a `TreeMap` takes `O(n log k)` instead of sorting all `n` elements in `O(n log n)`, and iterating `counts.entrySet()` already yields entries in ascending key order. If the array order of *unique* elements must also be emitted in sorted form, each key `k` can be printed `count` times, or use `Arrays.stream(nums).sorted().toArray()`.
* **Null/duplicate key check:** Avoid `Collectors.toMap(k -> k, v -> 1L, Long::sum, TreeMap::new)` if you forget the merge function `Long::sum` — duplicate numbers immediately throw `IllegalStateException: Duplicate key`.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Wipro Java Interviews

### 1. The Senior Framing Strategy (First 60 Seconds)
Wipro's internal rounds test breadth across Java 8+, Spring Boot, SQL, and coding speed, while **banking client rounds (like ICICI Bank)** aggressively probe **correctness under concurrency, transaction boundaries, and production scars**. Frame every answer in the first 60 seconds with four anchors:
* **State Non-Negotiable Invariants Upfront:** In banking systems, lead with correctness guarantees — ACID boundaries, idempotency keys preventing double debits, exact monetary types (`BigDecimal` with explicit `RoundingMode`, never `double`/`float`), and JMM `happens-before` visibility.
* **Anchor in Hardware & Capacity Math:** Quote real numbers instead of hand-waving — HikariCP pool sizing `connections = (core_count * 2) + effective_spindle_count`, Little's Law (`L = λ × W`) to justify thread-pool and timeout budgets, and boxing/GC allocation cost (`IntegerCache` only covers `-128..127`).
* **Name Failure Boundaries Proactively:** Before the panel asks, surface what breaks under load: Spring proxy self-invocation bypassing `@Transactional`, `ThreadLocal` leaks on pooled Tomcat threads, `ForkJoinPool.commonPool()` starvation from `parallelStream()`, or downstream timeout cascades without Circuit Breakers.
* **Close with Day-2 Operational Realism:** Tie design decisions to Splunk/Grafana observability (structured JSON logs + MDC `traceId`, Micrometer RED/JVM metrics, SLO burn-rate alerts), rollback safety (blue-green/canary + backward-compatible DB migrations), and reconciliation jobs.

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "If I mark my counter variable `volatile`, is `count++` thread-safe?"
* **Junior/Mid Answer:** *"Yes, because `volatile` forces every thread to read the latest value directly from main memory instead of CPU cache."*
* **Principal Rebuttal:**
  > *"No. `volatile` guarantees **visibility** and **ordering** via JMM memory barriers (`StoreStore`/`StoreLoad`), preventing stale reads and instruction reordering (such as in Double-Checked Locking). It does **not** guarantee **atomicity**. `count++` compiles to three distinct bytecode instructions — read (`getfield`), increment (`iadd`), write (`putfield`). Two threads can both read `10`, compute `11`, and overwrite each other, silently losing updates. Use `AtomicInteger` (hardware CAS loop via `lock xadd` / `lock cmpxchg`) for low-to-medium contention, or **`LongAdder`** (striped cells reducing cache-line bouncing) for high-contention write-heavy metrics counters."*

#### Trap 2: "Just put `@Transactional` on the private helper method — Spring automatically rolls back on any error."
* **Junior/Mid Answer:** *"Yes, Spring intercepts any `@Transactional` method and rolls back the transaction if an exception happens."*
* **Principal Rebuttal:**
  > *"That fails in **three** silent ways in production. First, Spring AOP uses JDK dynamic proxies or CGLIB subclasses — calling `this.helperMethod()` from inside the same bean **bypasses the proxy**, so no transaction starts at all (and `private` methods can't be overridden by CGLIB). Second, by default Spring **only rolls back on unchecked (`RuntimeException` / `Error`) exceptions**; a checked `IOException` or custom business exception commits partial writes unless you specify `rollbackFor = Exception.class`. Third, wrapping slow remote HTTP/Feign calls inside `@Transactional` holds a HikariCP DB connection open during network latency, starving the entire pool under downstream slowdowns. Move transactional logic into a separate collaborator bean (or use `TransactionTemplate` for tight programmatic boundaries) and keep I/O calls outside the DB transaction."*

#### Trap 3: "`SELECT salary FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 1` is cleaner than `DENSE_RANK()`. Why complicate it?"
* **Junior/Mid Answer:** *"It gives the exact same result in one line and avoids window functions."*
* **Principal Rebuttal:**
  > *"It returns the **wrong answer** the moment two top earners tie (`100000, 100000, 90000`) — without `DISTINCT`, `OFFSET 1` returns `100000` instead of `90000`. It also returns zero rows instead of `NULL` when there is no second distinct salary, and `LIMIT/OFFSET` isn't ANSI-portable to older Oracle dialects. Use `DENSE_RANK() OVER (ORDER BY salary DESC)` filtered on `rnk = 2` (or `SELECT MAX(salary) FROM employee WHERE salary < (SELECT MAX(salary) FROM employee)` when a single `NULL`-safe scalar row and dual B+Tree index seeks are preferred)."*

#### Trap 4: "Stream API with `parallelStream()` is the modern, faster way to process collections everywhere."
* **Junior/Mid Answer:** *"Always prefer `parallelStream()` for performance because it splits work across all CPU cores automatically."*
* **Principal Rebuttal:**
  > *"Blindly using `parallelStream()` inside a Spring Boot web service is a production outage waiting to happen. Every `parallelStream()` shares the **single global `ForkJoinPool.commonPool()`** (default size = `availableProcessors - 1`). Blocking I/O or heavy CPU tasks inside it stall unrelated requests and `CompletableFuture` tasks across the entire JVM. Moreover, for small collections or boxed primitives, Spliterator splitting and thread handoff cost **more** than a tight sequential loop or primitive `Arrays.sort`. Reserve parallel streams strictly for large, CPU-bound, stateless, in-memory workloads — or isolate them on a dedicated bounded `ForkJoinPool`/`ExecutorService`."*

#### Trap 5: "For monitoring, just enable `DEBUG` logs in Splunk and tag every Prometheus metric with `userId` so we can debug anything."
* **Junior/Mid Answer:** *"More logs and more labels mean better visibility when an outage happens."*
* **Principal Rebuttal:**
  > *"Both choices cause self-inflicted outages. Unbounded `DEBUG` logging multiplies disk/network I/O, triggers GC allocation spikes from string formatting, and risks leaking PII/tokens into Splunk. Worse, tagging Prometheus metrics with unbounded values like `userId`, `transactionId`, or un-templated URL paths causes **cardinality explosion** — Prometheus creates a distinct time series per unique label combination until memory exhausts and scraping dies. Keep **high-cardinality identifiers** (`traceId`, `userId`, `orderId`) inside structured JSON logs/traces via **SLF4J MDC** and OpenTelemetry exemplars, keep Prometheus labels strictly **bounded** (`http_method`, `uri_template`, `status_class`), and alert on SLO burn rates."*

---

### 3. Quick Reference — Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Project Walkthrough** | *"I built REST APIs in Spring Boot and wrote unit tests."* | Opens with SLA/throughput invariants, explains sync vs. async boundaries, shares one real production failure fixed (pool exhaustion, N+1, rollback bug), and cites CI/CD + observability ownership. |
| **Memory Leaks & GC** | *"Memory leak means objects aren't garbage collected; close connections and avoid `static`."* | Names concrete JVM leak vectors (`ThreadLocal` without `remove()` in pooled threads, unbounded `static` caches, unclosed `Stream`/HTTP bodies, listener registries), plus heap-dump analysis via `jcmd`/MAT/JFR. |
| **`volatile` vs. `Lock` vs. `synchronized`** | *"`volatile` ensures thread safety; `Lock` has `tryLock()`."* | Separates visibility (`volatile` memory barriers) from atomicity (CAS / `AtomicInteger` / `LongAdder`); explains `synchronized` lock escalation & Virtual Thread carrier pinning vs. `ReentrantLock` fairness/interruptibility. |
| **`@Transactional` & JPA** | *"It wraps the method in a transaction and rolls back on failure."* | Calls out proxy self-invocation bypass, checked-vs-unchecked rollback defaults, HikariCP starvation from remote calls inside DB txns, `open-in-view: false`, and `@Transient` vs. `transient` serialization semantics. |
| **String & Array Coding** | *"I'll use `replaceAll`, `c ^ 32`, or `HashMap` to count."* | Clarifies Unicode/ASCII, case folding (`Locale.ROOT`), tie/duplicate semantics; picks zero-boxing `int[26]` or `Arrays.sort` Dual-Pivot Quicksort vs. single-pass `TreeMap` grouping and avoids regex recompilation. |
| **SQL Second Highest Salary** | *"Use `ORDER BY salary DESC LIMIT 1 OFFSET 1`."* | Clarifies ties and `NULL` behavior; compares `DENSE_RANK()` vs. nested `MAX` vs. `DISTINCT + OFFSET`, explains why `ROW_NUMBER()`/`RANK()` break on ties, and connects to B+Tree index seeks. |
| **Filter vs. Interceptor & Security** | *"Filter runs before servlet; Interceptor runs before controller."* | Explains exact lifecycle placement (Servlet container -> Spring Security filter chain for JWT -> `DispatcherServlet` -> `HandlerInterceptor`), noting why auth belongs in Filters (short-circuits before MVC mapping) and controller-scoped metrics/auditing in Interceptors. |
| **Observability (Splunk / Grafana)** | *"We use Splunk for logs and Grafana for graphs."* | Distinguishes Logs (high-cardinality JSON + MDC `traceId`, PII redaction), Metrics (bounded-cardinality RED/USE/HikariCP/GC), and Traces (tail sampling), tying alerts to SLO burn rates. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Accenture Java Developer Interview Experience & Questions (Consolidated)](/company/accenture-java-developer-interview-questions)
- [Deloitte Java Developer Interview Experience & Questions (Consolidated)](/company/deloitte-java-developer-interview-questions)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
