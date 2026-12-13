---
id: deloitte-java-developer-interview-questions
title: "Deloitte Java Developer Interview Experience & Questions (Consolidated)"
description: A comprehensive guide covering real technical interview questions and answers from a Deloitte Java Developer interview (4 years experience). Covers Core Java, Concurrency, Spring Boot, Microservices, and System Design.
tags:
  - Java
  - Spring Boot
  - Concurrency
  - Microservices
  - System Design
  - Interview Experience
  - Deloitte
---

# Deloitte Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Deloitte Java Developer interview for a candidate with 4 years of experience. The interview process consisted of three intensive technical rounds covering Core Java, Concurrency, Spring Boot, Microservices, and System Design principles.

---

## Round 1: Core Java & Object-Oriented Programming (90 Minutes)

### Q: What is the difference between Abstraction and Interface, and when should you use them?
**A:** * **Abstract Class:** Can contain both abstract (unimplemented) and non-abstract (implemented) methods, as well as state (instance variables). 
  * *When to use:* Use when closely related classes need to share common code, state, or lifecycle behavior.
* **Interface:** Historically contains only method declarations and constants (`public static final`). 
  * *When to use:* Use when unrelated classes need to abide by a strict common contract or behavior without sharing any hierarchical relationship.

### Q: What is the difference between Java 7 and Java 8 interfaces? Why were default and static methods introduced?
**A:** * **Java 7:** Interfaces could only have `public abstract` methods. They strictly defined *what* to do, not *how*.
* **Java 8:** Interfaces can now have `default` and `static` methods with actual implementations.
  * *Why `default`?* To allow developers to add new methods to existing interfaces without breaking the legacy classes that already implement them (backward compatibility).
  * *Why `static`?* To provide utility or helper methods directly related to the interface, removing the need for separate utility classes (like `Collections` vs `Collection`).

### Q: Explain the contract between the `equals` and `hashCode` methods.
**A:** The contract states:
1. If two objects are equal according to the `equals()` method, their `hashCode()` method **must** return the exact same integer value.
2. If two objects return the same `hashCode()`, they are **not necessarily** equal (this is a hash collision).
3. If you override `equals()`, you must always override `hashCode()` to maintain this contract, otherwise hash-based collections (like `HashMap`) will fail to retrieve stored objects.

### Q: What is an Exception? Why are Checked Exceptions called "compile-time exceptions"? Do they actually occur at compile time?
**A:** An exception is an unexpected event that disrupts the normal flow of the program (e.g., File Not Found, DB Connection Timeout).
* **"Compile-time exceptions":** Checked exceptions are called this because the Java compiler *forces* the developer to handle them (using `try-catch` or `throws`) during compilation. 
* **Occurrence:** They absolutely do **not** occur at compile time. All exceptions physically occur at **runtime**. The compiler merely checks that a safety net is in place.

### Q: What is the difference between the `throw` and `throws` keywords?
**A:** * **`throw`:** Used *inside* the method body to explicitly trigger and throw an actual exception object (e.g., `throw new IllegalArgumentException();`).
* **`throws`:** Used in the method *signature/declaration* to warn callers that this method might throw one or more exceptions, forcing the caller to handle them.

### Q: Why is `String` immutable in Java, and how does immutability improve security?
**A:** `String` is immutable meaning once the object is created in memory, its value cannot be changed. Any modification creates a brand new `String` object.
* **Security:** Sensitive data like database URLs, usernames, passwords, and network ports are passed as Strings. If Strings were mutable, a malicious piece of code could intercept and change the memory reference of the URL or password after authentication has passed, completely compromising the system.

### Q: What is the difference between `Comparable` and `Comparator`?
**A:** * **`Comparable`:** Used to define the *single, natural sorting order* of an object. The class itself implements it and overrides the `compareTo()` method.
* **`Comparator`:** Used to define *multiple, custom sorting orders* externally. You create separate classes (or Lambdas) that implement it and override the `compare()` method.

### Q: What does the `@SpringBootApplication` annotation do? What alternatives are available if we don't use it?
**A:** It is a shortcut annotation that combines three core annotations: `@Configuration`, `@EnableAutoConfiguration`, and `@ComponentScan`. It automatically sets up the Spring context and discovers beans.
* **Alternative:** If you don't use it, you must explicitly declare those three individual annotations on your main startup class to achieve the exact same effect.

### Q: What are Microservices and how do they communicate with each other?
**A:** Microservices is an architectural style where a large, monolithic application is broken down into small, independently deployable services that own their own data.
* **Communication:** They communicate synchronously using HTTP REST APIs (or gRPC), or asynchronously using message brokers like Apache Kafka or RabbitMQ.

### Q: Coding Question: Detect a cycle in a Linked List using the Fast and Slow pointer approach.
**A:** Use Floyd's Cycle Detection. Move `slow` by one node and `fast` by two nodes. If they ever meet, a cycle exists. If `fast` or `fast.next` becomes `null`, no cycle exists.
```java
class ListNode {
  int val;
  ListNode next;
  ListNode(int val) { this.val = val; }
}

public static boolean hasCycle(ListNode head) {
  ListNode slow = head;
  ListNode fast = head;

  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
  }
  return false;
}
```

---

## Round 2: Concurrency, Multithreading & Spring Boot (1 Hour 45 Mins)

### Q: What is the difference between a Process and a Thread?
**A:** * **Process:** An independent running program in the OS. It has its own dedicated memory space and resources (e.g., launching Google Chrome).
* **Thread:** The smallest unit of execution *inside* a process. Multiple threads live within the same process and share its memory space (e.g., multiple tabs running concurrently in Chrome).

### Q: What is the difference between Multitasking and Multithreading?
**A:** * **Multitasking:** The OS running multiple independent processes simultaneously (e.g., running Chrome, Spotify, and an IDE at the same time).
* **Multithreading:** Executing multiple threads simultaneously within a *single* process to maximize CPU utilization.

### Q: What is `Future` in Java? What is the difference between `Callable` and `Runnable`?
**A:** * **`Future`:** An interface that acts as a placeholder for a result of an asynchronous task that is executing in a different thread. You can check if the task is done and retrieve the result later using `.get()`.
* **`Runnable`:** Represents a task. Its `run()` method returns `void` and cannot throw checked exceptions.
* **`Callable`:** Represents a task. Its `call()` method returns a result and can throw checked exceptions.

### Q: How is concurrency achieved in Java? What are Virtual Threads and the `volatile` keyword?
**A:** * **Concurrency:** Achieved using the `Thread` class, `Runnable`, the `Executor` framework (Thread Pools), and synchronization mechanisms (`synchronized`, Locks, Atomics).
* **Virtual Threads:** Introduced in Java 21, these are incredibly lightweight threads managed by the JVM (not the OS), allowing applications to handle millions of highly concurrent tasks with minimal memory overhead.
* **`volatile`:** A keyword ensuring memory visibility. It forces threads to read and write a variable directly from Main Memory rather than the CPU cache.

### Q: Explain the Producer-Consumer problem.
**A:** A classic concurrency synchronization problem. One thread (Producer) generates data and puts it into a shared buffer/queue. Another thread (Consumer) takes data from the buffer. The challenge is ensuring the Producer waits if the buffer is full, and the Consumer waits if the buffer is empty. This is solved using `wait()`/`notify()`, or safely utilizing `BlockingQueue` interfaces.

### Q: What happens in a `ThreadPoolExecutor` when the queue is full?
**A:** If the core threads are busy and the work queue becomes completely full, the Executor will attempt to spawn new temporary threads up to the `maximumPoolSize`. If the maximum limit is also reached, the Executor will reject the task based on its configured `RejectedExecutionHandler` policy (e.g., throwing a `RejectedExecutionException` or running the task on the caller's thread).

### Q: Why choose Spring Boot over the standard Spring Framework?
**A:** Spring Boot eliminates the massive XML/Java boilerplate configuration required by standard Spring. It provides Auto-Configuration, embedded servers (Tomcat/Jetty), and Starter POMs, allowing developers to build and run production-ready applications in minutes.

### Q: What is Bean Ambiguity? How do `@Primary` and `@Qualifier` solve it?
**A:** Bean ambiguity occurs when multiple beans of the exact same type exist in the Spring context, and Spring doesn't know which one to `@Autowire`.
* **`@Primary`:** Marks one specific bean as the default choice globally if no other instructions are given.
* **`@Qualifier("beanName")`:** Used at the injection point to explicitly specify exactly which bean to inject by its name, overriding `@Primary`.

### Q: What happens if you inject a `Prototype` bean into a `Singleton` bean? How do you overcome this?
**A:** When a Prototype bean is injected into a Singleton bean, the Prototype is instantiated only *once* during the Singleton's creation. Therefore, every time the Singleton is used, it uses the exact same Prototype instance, defeating the purpose of the Prototype scope.
* **Solution:** To get a fresh instance every time, use `@Lookup`, inject an `ObjectFactory<PrototypeBean>`, or utilize Method Injection (`@Lookup` annotation on a method).

### Q: Explain Kafka Partitions and Offsets. How long can a message stay in Kafka?
**A:** * **Partition:** A topic is divided into partitions to allow data to be processed in parallel across multiple consumer nodes.
* **Offset:** A unique, sequential ID assigned to each message as it arrives in a partition.
* **Retention:** Kafka does not delete messages immediately after they are read. Messages stay in Kafka based on configuration policies (either time-based, like 7 days, or size-based).

---

## Round 3: Design Principles & Cloud Technologies (80 Minutes)

### Q: Explain the SOLID principles.
**A:** Five design principles for clean OOP code:
* **S (Single Responsibility):** A class should only have one reason to change.
* **O (Open/Closed):** Software entities should be open for extension but closed for modification.
* **L (Liskov Substitution):** Child classes must be completely substitutable for their base classes without altering correctness.
* **I (Interface Segregation):** Do not force classes to implement massive interfaces they do not use; split them up.
* **D (Dependency Inversion):** Depend on abstractions (interfaces), not concrete implementations.

### Q: What is the DRY principle?
**A:** **Don't Repeat Yourself.** It dictates that every piece of knowledge or logic must have a single, unambiguous representation within a system. Duplication leads to bugs when changes are required.

### Q: Explain Microservices design patterns: Circuit Breaker, Retry, and Fallback.
**A:** * **Circuit Breaker:** Monitors external calls. If a downstream service fails repeatedly, the circuit "opens" and blocks all further calls instantly to prevent system exhaustion and cascading failures.
* **Retry:** Automatically attempts the failed network call again, usually with an exponential backoff, handling temporary network glitches.
* **Fallback:** If the primary call fails or the circuit is open, the fallback method is triggered to return a default response, a cached value, or an error message to ensure the user still receives a graceful response.

### Q: Discuss Cloud Technologies: EC2, SNS, and SQS.
**A:** * **EC2 (Elastic Compute Cloud):** Amazon's virtual servers in the cloud used to deploy and run applications.
* **SNS (Simple Notification Service):** A highly available Pub/Sub messaging service. It pushes messages immediately to multiple subscribed endpoints (like email, SMS, or SQS queues).
* **SQS (Simple Queue Service):** A fully managed message queuing service that decouples microservices. Services push messages into the queue, and consumer services poll and process them asynchronously at their own pace.

---

## Part 2: Deloitte 17 LPA+ Track (REST API Design, SQL, Mockito & Behavioral)

> Consolidated from the Deloitte 17 LPA+ interview guide.

This guide covers real-world technical interview questions asked during a Deloitte Java Developer interview for a candidate with 4 years of experience. The interview process consisted of a coding round on HackerRank, followed by two core technical rounds and a final techno-managerial round.

---

## Round 1: Coding & REST API Design

### Q: Implement REST APIs to get a list of employees and get departments with employee details.
**A:** *This was a live coding exercise.* The interviewer expected the candidate to build the APIs from scratch, writing the `Controller`, `Entity`, `Service`, and `Repository` layers with a base path of `/api`. 

### Q: What are Path Variables and Query Parameters? How can we do API versioning?
**A:** * **Path Variables:** Used to extract dynamic values directly from the URI path to identify a specific resource (e.g., `/api/employees/{id}`).
* **Query Parameters:** Used to extract values from the URL query string (after the `?`) typically for filtering, sorting, or optional data (e.g., `/api/employees?department=IT`).
* **API Versioning:** Can be implemented via URI path (`/api/v1/employees`), Request Headers (`X-API-Version: 1`), or Content Negotiation (Media Type versioning via the `Accept` header).

### Q: SQL Query: Given three tables A, B, and C. Write a query to select all person names from all tables whose status is 'eligible'.
**A:** You use the `UNION` (or `UNION ALL` if duplicates are acceptable) operator to combine the results of multiple `SELECT` statements into a single result set.
```sql
SELECT name FROM TableA WHERE status = 'eligible'
UNION
SELECT name FROM TableB WHERE status = 'eligible'
UNION
SELECT name FROM TableC WHERE status = 'eligible';
```

---

## Round 2: Core Technical & Frameworks

### Q: What are the key standards when developing a RESTful API?
**A:** Best practices include:
1. Using clear, resource-oriented endpoint URLs (using nouns, not verbs).
2. Using proper HTTP methods strictly for their intended purposes (GET, POST, PUT, DELETE).
3. Returning meaningful HTTP status codes (200, 201, 400, 404, 500).
4. Implementing pagination for large data sets.
5. Ensuring robust input validation and centralized error handling.
6. Securing endpoints with authentication/authorization (e.g., JWT, OAuth2).
7. Providing proper API documentation (e.g., Swagger/OpenAPI).

### Q: What is SQL Injection and how do we block it?
**A:** SQL Injection is a critical security vulnerability where an attacker manipulates application inputs to execute malicious SQL statements, potentially exposing or deleting database records.
**Prevention:**
* Strictly use **Prepared Statements** (Parameterized Queries) to ensure the database treats input as data, not executable code.
* Use robust ORM frameworks like Hibernate.
* Never build SQL queries by manually concatenating strings with user inputs.
* Implement input validation and apply the principle of least privilege to the database user account.

### Q: What do the HTTP 300 series status codes indicate?
**A:** The 300 series codes indicate **Redirection**. They tell the client that further action needs to be taken to complete the request, usually navigating to a different URL. 
* **301:** Moved Permanently
* **302:** Found (Temporary Redirect)
* **304:** Not Modified (Used for caching purposes to tell the browser to use its cached version).

### Q: Explain a few design patterns used in Core Java and how to optimize a Singleton.
**A:** * **Singleton:** Ensures only one instance exists. **Optimization:** Use lazy initialization combined with *Double-Checked Locking* (using `volatile` on the instance variable and `synchronized` blocks). The most bulletproof approach is using an `Enum` based Singleton to natively prevent reflection and serialization hacks.
* **Factory:** Centralizes object creation logic without exposing instantiation rules to the client.
* **Builder:** Helps construct complex objects step-by-step using a fluent API.
* **Observer:** A publish-subscribe model used for event notifications.

### Q: What is the `@Transactional` annotation and what are isolation levels?
**A:** `@Transactional` manages database transactions automatically, guaranteeing ACID properties and rolling back changes if a runtime exception occurs.
* **Isolation Levels:** Control how concurrent transactions interact. They include `READ_UNCOMMITTED`, `READ_COMMITTED` (prevents dirty reads), `REPEATABLE_READ` (prevents non-repeatable reads), and `SERIALIZABLE` (the strictest, prevents phantom reads).

### Q: How do you configure Spring Boot to use an external cache (like Redis)?
**A:** 1. Add the cache dependency (e.g., `spring-boot-starter-data-redis`).
2. Add the `@EnableCaching` annotation to the main application class.
3. Configure the external provider connection details (host, port, password) in `application.properties`.
4. Use `@Cacheable`, `@CachePut`, and `@CacheEvict` annotations on service methods to manage the cached data seamlessly.

### Q: How do you secure sensitive information in Spring Boot?
**A:** Sensitive data (passwords, API keys) must never be hardcoded or committed to version control (Git). They should be externalized using environment variables or injected securely at runtime using specialized vault tools like **HashiCorp Vault**, **AWS Secrets Manager**, or **Spring Cloud Config Server** with encryption enabled.

### Q: How do you handle CSRF in an MVC application?
**A:** Spring Security provides built-in CSRF (Cross-Site Request Forgery) protection. It works by generating a unique, unpredictable synchronizer token for each user session. This token is embedded into HTML forms as a hidden field. For every state-changing request (POST, PUT, DELETE), the server validates this token. If it is missing or incorrect, the request is blocked, preventing malicious sites from forging requests on behalf of the user.

### Q: How do you enable cross-domain access (CORS) to your application?
**A:** By using the `@CrossOrigin` annotation on specific controller classes or methods. For a global configuration, you define a `WebMvcConfigurer` bean and override the `addCorsMappings()` method to explicitly allow specific origins (frontend domains), HTTP methods, and headers.

### Q: What is the difference between `yield()` and `join()` in multi-threading?
**A:** * **`yield()`:** A hint to the thread scheduler that the current thread is willing to temporarily pause and yield its CPU time to other threads of the same or higher priority. It does not guarantee a pause.
* **`join()`:** A strict blocking method. It forces the current thread to wait and pause execution until the thread on which `join()` was called has completely finished executing.

---

## Round 2: Testing & Mockito

### Q: Explain a few JUnit annotations.
**A:** * `@Test`: Marks a method as a test case.
* `@BeforeEach` / `@AfterEach`: Executes before/after every single test method in the class (used for setup and teardown).
* `@BeforeAll` / `@AfterAll`: Executes exactly once before/after all tests in the class run (must be static methods).
* `@Disabled`: Skips the execution of the test.

### Q: What is Mocking and Stubbing?
**A:** * **Mocking:** Creating fake "dummy" objects to simulate the behavior of real, complex dependencies (like databases or external APIs) so you can test your business logic in isolation.
* **Stubbing:** The process of explicitly defining the hardcoded responses those mock objects should return when their specific methods are called during the test (e.g., using `when(...).thenReturn(...)`).

### Q: What are some annotations related to Mockito?
**A:** * `@Mock`: Creates a mock instance of a class or interface.
* `@InjectMocks`: Injects the created `@Mock` objects into the target class you are actually testing.
* `@Spy`: Creates a partial mock; real methods are invoked unless specifically stubbed.
* `@ExtendWith(MockitoExtension.class)`: Integrates Mockito with the JUnit 5 framework.

### Q: What is the Circular Dependency issue in Spring Boot? How do you fix it?
**A:** It occurs when Bean A depends on Bean B, and Bean B simultaneously depends on Bean A. Spring gets stuck in an infinite loop trying to instantiate them, resulting in a `BeanCurrentlyInCreationException`. 
* **Fix:** The best fix is to redesign the architecture to break the cycle. Alternatively, you can use the `@Lazy` annotation on one of the injected dependencies so Spring injects a proxy instead of fully initializing the bean immediately.

### Q: Explain the `doNothing()` method in Mockito.
**A:** `doNothing()` is used to stub `void` methods on mock objects. While mocks ignore void methods by default, `doNothing()` is specifically useful when working with `@Spy` objects (where you want to prevent a real void method from executing and causing side effects) or when you need to capture arguments passed to a void method.

---

## Round 3: Techno-Managerial Round

This round focused heavily on day-to-day workflow, project management, and high-level architecture decisions. Questions included:
* How do you manage your daily work and track deadlines?
* Are you involved in reviewing Pull Requests (PRs)? What criteria do you look for?
* Which specific design patterns do you see most frequently in your current project's architecture?
* Why did you choose to apply for this specific role at Deloitte?
* Which Agile methodology (Scrum/Kanban) do you follow, and how are sprint ceremonies conducted?
* What is the primary use of Apache JMeter in your workflow?
* Can you name a few core Java standard libraries that implement the Singleton and Factory patterns? (e.g., `Runtime.getRuntime()` for Singleton; `NumberFormat.getInstance()` or `Calendar.getInstance()` for Factory).
* Where do you see yourself in the next 5 years technically?

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Accenture Java Developer Interview Experience & Questions (Consolidated)](/company/accenture-java-developer-interview-questions)
- [Wipro Java Developer Interview Experience & Questions (Consolidated)](/company/wipro-fullstack-java-developer-interview)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
