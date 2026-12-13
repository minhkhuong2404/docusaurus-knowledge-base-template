---
id: accenture-java-developer-interview-questions
title: "Accenture Java Developer Interview Experience & Questions (Consolidated)"
description: A detailed collection of technical interview questions and answers from a real Accenture Java Developer interview, covering Core Java, Spring Boot, and Microservices.
tags:
  - Java
  - Spring Boot
  - Microservices
  - OOPs
  - Interview Experience
---

# Accenture Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during an Accenture Java Developer interview for a candidate with 3 years of experience. The interview covered Core Java, Object-Oriented Programming (OOPs), Spring Boot, and Microservices architecture.

---

## 1. Core Java & Collections Framework

### Q: What is the difference between `Collection` and `Collections`?
**A:** * **`Collection`:** It is a core interface in Java used to hold and manipulate a group of objects (like a toolbox for managing items). 
* **`Collections`:** It is a utility class (helper tool) that provides static methods to organize, sort, search, and manage elements within those collection groups.

### Q: What is the difference between `ArrayList` and `LinkedList`, and in which scenarios would you use each?
**A:** * **`ArrayList`:** Backed by a dynamic array. It allows quick random access ($O(1)$) to elements, making it ideal for lists where read operations are frequent.
* **`LinkedList`:** Backed by a doubly-linked list. It allows fast insertions and deletions ($O(1)$) at the ends or in the middle (once the node is found) without shifting elements. It is ideal when you frequently add or remove data.

### Q: If you try to insert an element into the middle of a `LinkedList` with 10 million elements, how will it perform compared to an `ArrayList`?
**A:** Inserting into the middle of a massive `LinkedList` can be surprisingly slow because it must traverse sequentially from the start to reach the middle node ($O(n)$ access time). An `ArrayList` provides direct $O(1)$ access to the index, making reaching the midpoint instantaneous, even though it still requires shifting elements afterwards.

### Q: Explain the difference between `HashMap` and `Hashtable`.
**A:** * **`HashMap`:** Not thread-safe, allows one `null` key and multiple `null` values, and is highly performant in single-threaded environments.
* **`Hashtable`:** Thread-safe, does not allow any `null` keys or values, and is much slower due to legacy synchronization techniques.

### Q: Why would using a `Hashtable` lead to potential issues in a highly concurrent environment, even though it is synchronized?
**A:** `Hashtable` uses method-level synchronization, meaning it locks the entire map for every single read or write operation. In a highly concurrent environment, this causes a severe bottleneck and significant slowdowns as threads wait for the lock. Modern concurrent applications should use `ConcurrentHashMap`, which uses fine-grained segment locking for better efficiency.

### Q: How would you design a custom immutable class that uses a collection like `ArrayList` internally?
**A:** 1. Declare the class as `final` so it cannot be extended.
2. Make the `ArrayList` field `private` and `final`.
3. Initialize the list strictly via the constructor.
4. Do not provide setter methods.
5. In the getter method, return a **deep copy** of the list or an **unmodifiable view** (using `Collections.unmodifiableList()`) to prevent external code from mutating the internal collection.

### Q: What happens if you add elements to a `HashSet` with duplicate `hashCode` values but different `equals` implementations?
**A:** Both elements are successfully stored. A `HashSet` uses the `hashCode()` to determine the bucket location. When two objects share a hash code (a hash collision), they go to the same bucket. The set then uses the `equals()` method to check if they are identical. Since `equals` returns false, Java keeps both objects separately in that same bucket (usually as a linked list or tree).

---

## 2. Object-Oriented Programming (OOPs)

### Q: What is the purpose of a Constructor? Can a Constructor be `static` or `final`?
**A:** A constructor initializes a newly created object, setting up its initial state.
* It cannot be **`static`** because it is explicitly called during object instantiation, not on the class itself.
* It cannot be **`final`** because constructors are not inherited by subclasses, meaning there is no need to restrict overriding.

### Q: Can a Constructor have a return type? What would it mean if it did?
**A:** No, a constructor cannot have a return type. If you provide a return type (even `void`), Java treats it as a standard method that just happens to share the class name, entirely losing its constructor property.

### Q: Can a Constructor be inherited? If not, can it still be called in a subclass?
**A:** Constructors are not inherited. Each class must define its own constructors. However, a superclass constructor can (and often must) be invoked from a subclass using the `super()` method. This is done to properly initialize the parent class's state before configuring the child's properties.

### Q: Can you create an object of an abstract class? Can you create a reference variable of it?
**A:** You cannot directly instantiate (create an object of) an abstract class because it is incomplete by design. However, you **can** create a reference variable of an abstract class type and point it to an instance of a concrete subclass. This is a core pillar of polymorphism.

### Q: Explain the concept of Coupling and Cohesion in OOP.
**A:** * **Coupling:** Refers to how strongly dependent modules or classes are on each other. Low/loose coupling is ideal for easier maintenance and testing.
* **Cohesion:** Describes how closely related and focused the responsibilities of a single module are. High cohesion is ideal for code clarity and reusability (doing one thing perfectly).

### Q: Can you have low coupling and low cohesion at the same time? Provide an example.
**A:** Yes. Imagine a single `Utility` class that formats dates, sends emails, and calculates taxes. It has **low cohesion** because these responsibilities are completely unrelated. However, if it does not depend on external services or other internal classes, it still exhibits **low coupling**.

---

## 3. Spring Boot & Microservices

### Q: What is the difference between Spring and Spring Boot?
**A:** * **Spring:** A comprehensive framework providing infrastructure support (like Dependency Injection and MVC) for developing Java apps, but it requires extensive XML or Java-based configuration and manual server setup.
* **Spring Boot:** Built on top of the Spring framework, it simplifies development through auto-configuration, starter POMs, and embedded servers (like Tomcat). It gets applications running quickly with minimal boilerplate.

### Q: What are Actuators in Spring Boot?
**A:** Spring Boot Actuators provide production-ready features to monitor and manage applications. They expose HTTP endpoints that allow you to check application health, view metrics, analyze environment properties, and inspect configuration details in real-time.

### Q: How do you ensure compatibility when upgrading to the latest version of Spring Boot?
**A:** Thoroughly test the application, review the official Spring migration guides and release notes for breaking changes, systematically update dependencies (Maven/Gradle), and adjust any deprecated configurations or code logic as required.

### Q: Can Spring Boot's built-in caching be used in a distributed system?
**A:** The default in-memory caching is not suitable for distributed systems. However, Spring Boot caching can easily be used in a distributed environment by integrating it with centralized cache providers like **Redis** or **Hazelcast**. These tools manage caching across multiple instances, ensuring data consistency.

### Q: What are the ways to implement security using Spring Security?
**A:** Spring Security provides authentication, authorization, and protection against common exploits. Ways to implement it include: Form-based authentication, OAuth2, JWT (JSON Web Tokens) for stateless APIs, LDAP integration, and method-level security using annotations like `@PreAuthorize`.

### Q: How do microservices communicate with each other?
**A:** * **Synchronous Communication:** Using lightweight protocols like HTTP/REST (via RestTemplate, WebClient, or OpenFeign).
* **Asynchronous Communication:** Using messaging message brokers like RabbitMQ or Apache Kafka to decouple services and process events in the background.

### Q: What happens if you use synchronous communication for critical microservices with varying latencies? What is the alternative?
**A:** Using synchronous REST calls between microservices with unpredictable latencies can lead to cascading delays, thread pool exhaustion, and systemic timeouts, severely impacting reliability. 
**Alternative:** Use **Asynchronous Messaging** (Event-Driven Architecture). This decouples services, allowing the caller to drop a message in a queue without waiting for an immediate response, highly improving system resilience.

### Q: What is the `@SpringBootApplication` annotation? Can you run an app without it?
**A:** `@SpringBootApplication` is a convenience annotation that wraps three core annotations: `@Configuration`, `@EnableAutoConfiguration`, and `@ComponentScan`. 
Yes, you can remove it and manually add those three specific annotations to your main class, and the application will still boot up correctly.

### Q: What testing tools do you prefer for your projects?
**A:** * **JUnit:** For standard unit testing.
* **Mockito:** For mocking external dependencies and isolating business logic.
* **Selenium:** For automated end-to-end web testing.
* **JMeter:** To simulate user loads and measure application performance/stress capacity.

### Q: What is the difference between RESTful services and SOAP?
**A:** * **REST:** Uses standard HTTP methods (GET, POST, PUT, DELETE), is stateless, lightweight, typically uses JSON, and is highly scalable for modern web apps.
* **SOAP:** A strict protocol that uses XML for messaging. It can operate over HTTP or SMTP. It is more rigid and verbose but natively supports high-level enterprise security and strict ACID transactional compliances (WS-Security, WS-AtomicTransaction).

### Q: How do you handle exceptions in a Spring Boot application?
**A:** Exception handling is typically centralized using the **`@ControllerAdvice`** annotation. Within this class, you define methods annotated with **`@ExceptionHandler`** to catch specific exception types globally and return formatted, consistent error response payloads to the client.

### Q: Coding Question: Merge two unsorted arrays and print the merged array in a sorted way using the Stream API.
**A:** ```java
int[] array1 = {5, 2, 9};
int[] array2 = {1, 8, 3};

int[] mergedAndSorted = IntStream.concat(Arrays.stream(array1), Arrays.stream(array2))
                                 .sorted()
                                 .toArray();

---

## Part 2: Accenture 16 LPA+ Senior Round (Core Java, JVM, Spring Boot & Hibernate)

> Consolidated from the Accenture 16 LPA+ interview track.

This guide covers real-world technical interview questions asked during an Accenture Java Developer interview for a candidate with 3.3 years of experience. The interview covered extensive Core Java concepts, exception handling, Stream API, Spring Boot, Hibernate, and Microservices architecture.

---

## 1. Core Java & Object-Oriented Programming

### Q: Can private methods be overridden and why?
**A:** No, private methods cannot be overridden because they are completely hidden and not visible to child classes. Method overriding strictly depends on inheritance and method visibility. If a child class defines a method with the exact same name as a private method in the parent class, it is treated as a completely new, independent method, not an override.

### Q: Can a static method be overridden?
**A:** No, static methods cannot be overridden because they belong to the class itself, not to a specific object instance. Method overriding works at runtime using dynamic binding based on the object type, whereas static methods are resolved at compile-time based on the reference type. If a subclass defines a static method with the exact same signature as the parent, it is called **Method Hiding**, not overriding.

### Q: Can we overload private and static methods?
**A:** Yes, both private and static methods can be overloaded. Overloading happens entirely at compile-time and depends solely on the method signature (the number, type, and order of parameters) within the same class. It has nothing to do with inheritance or runtime binding.

### Q: What is the JVM and what are its main components?
**A:** The JVM (Java Virtual Machine) is the engine responsible for running Java programs. It loads class files, manages memory, and executes bytecodes. 
Its main components are:
1. **Class Loader:** Loads the compiled `.class` files into memory.
2. **Runtime Data Areas:** Includes the Heap (for objects) and Stack (for method execution and local variables).
3. **Execution Engine:** Interprets the bytecode and compiles hot code to native machine code via the JIT compiler.
4. **Garbage Collector:** Automatically handles memory cleanup by destroying unreachable objects.

### Q: Why is Java considered platform-independent?
**A:** Java is platform-independent because Java source code is not compiled directly into machine-specific hardware code. Instead, it is compiled into an intermediate **bytecode** (`.class` files). This bytecode can run on any operating system (Windows, Mac, Linux) as long as that system has a JVM installed to interpret it. Hence the principle: "Write Once, Run Anywhere".

### Q: Explain the String Pool mechanism.
**A:** The String Pool is a special, dedicated memory area inside the Java Heap used exclusively to store String literals. When you create a String literal (e.g., `String s = "Hello";`), the JVM first checks the pool. If an identical string already exists there, it returns the reference to the existing string instead of creating a new object. This significantly saves memory and improves performance.

### Q: Why is `String` immutable in Java?
**A:** `String` is immutable meaning once the object is created, its value cannot be changed. This design choice exists to improve:
* **Security:** Sensitive data like database URLs, usernames, and passwords cannot be accidentally or maliciously altered after authentication.
* **Performance/Memory:** It enables the String Pool to function safely. Multiple variables can point to the same memory location without fear of one variable altering the value for the others.
* **Thread Safety:** Because the state cannot change, Strings are inherently thread-safe and can be shared across multiple threads without synchronization.

---

## 2. Exception Handling

### Q: How do you create a custom exception in plain Java?
**A:** You create a custom exception by creating a new class that extends either `Exception` (for a Checked Exception) or `RuntimeException` (for an Unchecked Exception). You then define constructors that call `super(message)` to pass custom error messages. Finally, you use the `throw` keyword in your business logic to trigger this exception when a specific condition fails.

### Q: Differentiate between Checked and Unchecked exceptions.
**A:** * **Checked Exceptions:** Inherit directly from `Exception` (e.g., `IOException`, `SQLException`). The compiler forces you to handle them using `try-catch` blocks or declare them using `throws`. They represent external issues outside the program's immediate control.
* **Unchecked Exceptions:** Inherit from `RuntimeException` (e.g., `NullPointerException`, `ArrayIndexOutOfBoundsException`). The compiler does not force you to handle them. They usually represent logical programming errors.

### Q: Can we catch exceptions in static blocks or constructors?
**A:** Yes, we can catch exceptions in both.
* **Static Blocks:** Since they are used for class-level initialization before any object is created, handling exceptions here prevents critical class-loading failures.
* **Constructors:** Try-catch blocks can be used inside constructors to gracefully handle initialization issues and ensure the object is created safely, or to throw a meaningful error if creation must fail.

### Q: Differentiate between the `throw` and `throws` keywords.
**A:** * **`throw`:** Used explicitly *inside* a method body to instantiate and trigger an actual exception object (e.g., `throw new Exception("Error");`).
* **`throws`:** Used in a *method signature/declaration* to indicate to the caller that this method might pass an exception upwards, forcing the caller to handle it.

---

## 3. Access Modifiers & Java 8 Features

### Q: Differentiate between `private` and `protected` access modifiers.
**A:** * **`private`:** Restricts access strictly to within the exact same class where it is declared, providing maximum data hiding and encapsulation.
* **`protected`:** Allows access within the same package, AND allows access to subclasses that reside in entirely different packages. It is used when controlled inheritance is required.

### Q: What is a Functional Interface and what are its uses?
**A:** A Functional Interface is an interface that contains **exactly one abstract method**. They are primarily used to enable and support **Lambda Expressions** in Java. They help developers write concise, readable, and flexible code by passing behavior as parameters. Common examples include `Runnable`, `Callable`, `Predicate`, and `Consumer` used heavily in the Stream API.

### Q: Can a functional interface have default methods?
**A:** Yes. The strict rule is that it must have only one *abstract* method. Because `default` and `static` methods contain actual implementations, they do not count towards the abstract method limit. Therefore, you can have as many default/static methods as you want in a functional interface.

### Q: Why were default methods introduced in interfaces when abstract classes already exist?
**A:** Default methods were introduced primarily to ensure **backward compatibility**. They allow developers to add new methods to an existing interface without breaking all the legacy classes that already implement that interface. Unlike abstract classes (where a class can only extend one), a class can implement multiple interfaces, making default methods crucial for upgrading core Java APIs (like the Collections framework) gracefully.

### Q: Differentiate between Intermediate and Terminal Stream operations.
**A:** * **Intermediate Operations:** Operations like `filter()`, `map()`, and `sorted()` that transform one stream into another. They are **lazy**, meaning they do not execute immediately until a terminal operation is invoked.
* **Terminal Operations:** Operations like `forEach()`, `collect()`, and `reduce()` that trigger the actual execution of the entire stream pipeline and produce a final result or a side-effect.

### Q: Differentiate between `map` and `flatMap` in the Stream API.
**A:** * **`map`:** Used to transform each element into exactly one other form (a 1-to-1 mapping).
* **`flatMap`:** Used when each element in the stream produces *multiple* values (like a List of Lists). It flattens these nested, complex structures into a single, continuous, unified stream (a 1-to-Many mapping).

---

## 4. Spring Boot & Microservices

### Q: Differentiate between `@Controller` and `@RestController`.
**A:** * **`@Controller`:** Used in traditional Spring MVC applications to return View names that are resolved into web pages (like JSP or Thymeleaf templates).
* **`@RestController`:** A convenience annotation that combines `@Controller` and `@ResponseBody`. It completely skips view resolution and directly writes the returned data (usually as JSON or XML) into the HTTP response body, making it ideal for building RESTful APIs.

### Q: What is CORS (Cross-Origin Resource Sharing)?
**A:** CORS is a strict browser security mechanism. It controls which external web domains are allowed to access your backend APIs. When a frontend application hosted on Domain A tries to call a backend hosted on Domain B, CORS rules established by the backend dictate whether the browser should permit or block the request, preventing unauthorized cross-site access.

### Q: Differentiate between `@PathVariable` and `@RequestParam`.
**A:** * **`@PathVariable`:** Extracts dynamic values directly from the URI path itself. It is typically used to identify a specific resource (e.g., `/users/{id}`).
* **`@RequestParam`:** Extracts values from the query parameters appended to the end of the URL after the question mark. It is typically used for filtering, sorting, or passing optional data (e.g., `/users?role=admin`).

### Q: What are Microservices?
**A:** Microservices is an architectural style where a massive, monolithic application is broken down into small, independent, and highly focused services. Each service handles a specific business domain, runs in its own process, manages its own database, and communicates with other services via lightweight protocols (like HTTP REST APIs or messaging queues). This improves scalability, flexibility, and deployment speed.

---

## 5. Hibernate / JPA

### Q: What is Hibernate?
**A:** Hibernate is a powerful ORM (Object-Relational Mapping) framework for Java. It maps Java object classes directly to database tables, allowing developers to interact with the database using standard Java objects instead of writing complex, repetitive SQL queries. It handles CRUD operations, complex relationships, and caching automatically.

### Q: Differentiate between Eager and Lazy fetching in Hibernate.
**A:** * **Eager Fetching:** Loads all related child data immediately along with the parent entity in a single query, even if that data isn't needed right away. This can negatively impact performance and memory if the dataset is large.
* **Lazy Fetching:** Loads related data strictly on-demand. The data is only fetched from the database at the exact moment it is accessed in the Java code (via a getter). This vastly improves initial loading efficiency.

### Q: Differentiate between the `get` and `load` methods in Hibernate.
**A:** * **`get()`:** Fetches the data immediately from the database. If the requested record does not exist, it safely returns `null`.
* **`load()`:** Returns a lightweight "proxy" object and delays hitting the database until a property of that object is actually accessed. If the record is missing when accessed, it throws an `ObjectNotFoundException`.

---

## Part 3: Accenture Core Concurrency, Reflection & Serialization Deep Dive

> Consolidated from the Accenture technical first-round Q&A.

This guide documents the technical questions asked during a successful first-round interview at Accenture.

## 1. ConcurrentHashMap Internals
`ConcurrentHashMap` was introduced in Java 1.5 to provide a more performant thread-safe alternative to `Hashtable`.
* **Segment Locking:** Instead of locking the entire map, it uses segment locking (lock stripping). Only the specific bucket being updated is locked, allowing other threads to read or write to different segments simultaneously.
* **Concurrency Level:** Defines the number of concurrent threads that can update the map (default is 16).
* **Load Factor:** The threshold for resizing (default is 0.75).
* **Two-Step Hash:** First, it calculates the **Segment Index**, then the **Bucket Index** within that segment.

## 2. Java Reflection API
Reflection allows you to analyze or modify the behavior of classes, interfaces, fields, and methods at **runtime**.
* **Utility:** You can access private members of a class and examine its blueprint without having the source code at compile time.
* **Advantages:** Powerful manipulation, useful for debugging and testing, and enables dynamic code execution.
* **Disadvantages:** Not thread-safe, significant performance overhead, and breaks OOP principles like abstraction and encapsulation.

## 3. Serializable vs. Externalizable
| Feature         | Serializable                  | Externalizable                         |
| :-------------- | :---------------------------- | :------------------------------------- |
| **Type**        | Marker Interface (No methods) | Standard Interface (2 methods)         |
| **Control**     | JVM handles everything        | Developer handles everything           |
| **Methods**     | None                          | `writeExternal()` and `readExternal()` |
| **Performance** | Slower (JVM overhead)         | Faster (Customized/Optimized)          |
| **Transient**   | Essential to skip fields      | Ignored (Logic is in methods)          |

## 4. Object Lock vs. Class Lock
* **Object Lock:** Every instance of a class has its own lock. Used to synchronize non-static methods or blocks.
* **Class Lock:** Every class has exactly one lock, regardless of how many instances exist. Used to synchronize static methods or blocks.

## 5. Method Overloading vs. Overriding Restrictions
### Overloading (Static Polymorphism)
* Must be in the same class.
* Method name must be same; parameters must differ (count, type, or order).
* **Return type** is not part of the signature and does not affect overloading.

### Overriding (Dynamic Polymorphism)
* Must be in a parent-child relationship (two different classes).
* **Visibility:** You cannot decrease the visibility of the overridden method (e.g., Public cannot become Private).
* **Private, Static, and Final:** Methods marked with these keywords cannot be overridden.
* **Exceptions:** The child method can only throw the same or a narrower checked exception than the parent.

## 6. What is a Transient Variable?
The `transient` keyword is used in serialization. A variable marked as transient will **not be saved** during the serialization process. When the object is deserialized, the variable will be initialized with its default value (e.g., `null` for objects, `0` for `int`). It is commonly used for sensitive data like passwords.

## 7. Programming Challenge: Filter Even Numbers > 5
**Task:** Given a list of integers, return a list of all even numbers greater than 5 using Java 8 Streams.

```java
List<Integer> numbers = Arrays.asList(1, 2, 6, 8, 10, 11, 12);

List<Integer> result = numbers.stream()
    .filter(n -> n % 2 == 0 && n > 5)
    .collect(Collectors.toList());

// Output: [6, 8, 10, 12]

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Deloitte Java Developer Interview Experience & Questions (Consolidated)](/company/deloitte-java-developer-interview-questions)
- [Wipro Java Developer Interview Experience & Questions (Consolidated)](/company/wipro-fullstack-java-developer-interview)
- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot: Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
