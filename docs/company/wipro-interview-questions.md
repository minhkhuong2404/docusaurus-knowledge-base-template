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

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Accenture Java Developer Interview Experience & Questions (Consolidated)](/company/accenture-java-developer-interview-questions)
- [Deloitte Java Developer Interview Experience & Questions (Consolidated)](/company/deloitte-java-developer-interview-questions)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
