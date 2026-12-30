---
id: capgemini-java-developer-interview-questions
title: Capgemini Java Developer Interview Experience & Questions
description: A comprehensive list of technical interview questions and detailed answers from a real Capgemini Full Stack Java Developer interview (3-6 years of experience). Covers Core Java, Spring Boot, Databases, and Angular.
tags:
  - Java
  - Spring Boot
  - Angular
  - Full Stack
  - Interview Experience
  - Capgemini
---

# Capgemini Full Stack Java Developer Interview Questions & Answers

This guide covers real-world technical interview questions asked during a Capgemini Full Stack Java Developer interview for a candidate with 3 to 6 years of experience. The interview covered Core Java, Object-Oriented Programming (OOPs), Spring Boot, Databases, Angular, and Coding.

---

## 1. Core Java & Object-Oriented Programming

### Q: What is the `Optional` class, how can we avoid `NullPointerException` through this, and how to use it?
**A:** The `Optional` class in Java 8 helps avoid `NullPointerException` by providing a container object which may or may not contain a non-null value. Instead of returning `null`, a method can return an `Optional`. You use it by first creating an `Optional` object (e.g., `Optional.ofNullable(value)`). Then, you can use methods like `isPresent()` to check if a value exists, or `orElse()` / `orElseGet()` to provide a default value or fallback logic if the value is missing.

### Q: Have you worked with `Comparable` and `Comparator`, and what are the differences between them?
**A:** Yes.
* **`Comparable`:** It provides a default, natural sorting order for objects of a class. The class itself must implement the `Comparable` interface and override the `compareTo()` method, which means it modifies the class directly.
* **`Comparator`:** It lets us define custom or multiple ways to sort objects without changing their original class. You create a separate class (or use a Lambda) implementing the `Comparator` interface and override the `compare()` method.

### Q: What are the differences between method overloading and method overriding?
**A:** * **Method Overloading:** Occurs when one class has multiple methods with the exact same name but different parameters (type, number, or order). It happens at compile time and is used to perform similar tasks in different ways.
* **Method Overriding:** Occurs when a child class provides a specific implementation for a method that is already defined in its parent class (same name and exact same parameters). It happens at runtime.

### Q: Explain the SOLID principles.
**A:** SOLID principles are five guidelines for writing better, more maintainable object-oriented software:
* **S - Single Responsibility Principle:** A class should have only one main job or reason to change.
* **O - Open/Closed Principle:** Classes should be open for extension but closed for modification.
* **L - Liskov Substitution Principle:** Subclasses should be replaceable for their parent classes without causing any issues or breaking functionality.
* **I - Interface Segregation Principle:** It is better to have many small, specific interfaces rather than one large, general-purpose interface.
* **D - Dependency Inversion Principle:** High-level modules should depend on abstractions (interfaces), not on concrete implementations.

---

## 2. Spring Boot & REST APIs

### Q: What is the default server in Spring Boot, and is it possible to change the port?
**A:** The default embedded server in Spring Boot is **Tomcat**. Yes, you can easily change the port by adding `server.port=8081` (or your desired port) in the `application.properties` or `application.yml` file.

### Q: What is Dependency Injection and the IoC Container?
**A:** * **Dependency Injection (DI):** A design pattern where an object receives its dependencies from an external source rather than creating them itself.
* **IoC (Inversion of Control) Container:** The framework component in Spring that manages the lifecycle, creation, and injection of these dependencies automatically, promoting loose coupling.

### Q: What is the difference between `@Controller` and `@RestController`?
**A:** * **`@Controller`:** Used in traditional Spring MVC applications. It returns view names that are resolved into web pages (like HTML or JSP files).
* **`@RestController`:** Used for creating RESTful web services. It is a combination of `@Controller` and `@ResponseBody`, meaning it automatically serializes the returned objects into JSON or XML and sends them directly in the HTTP response body.

### Q: What is REST and what does the abbreviation stand for?
**A:** REST stands for **Representational State Transfer**. It is an architectural style and set of guidelines for building scalable web services. REST uses standard HTTP methods (like `GET`, `POST`, `PUT`, `DELETE`, `PATCH`) to perform CRUD operations on resources.

### Q: Is a REST API stateless?
**A:** Yes, REST APIs are strictly stateless. This means every request from a client to the server must contain all the necessary information to fulfill that specific request. The server does not store any session state or memory about the client between requests.

### Q: What are the differences between `PUT` and `PATCH`?
**A:** Both are HTTP methods used to update resources.
* **`PUT`:** Replaces the *entire* resource with the new data provided in the payload.
* **`PATCH`:** Applies *partial* modifications to a resource. You only send the specific fields that need to be updated.

### Q: What is the difference between `GET` and `POST`? Which is more secure?
**A:** * **`GET`:** Used to retrieve data from the server. Data is appended to the URL as query parameters.
* **`POST`:** Used to send data to the server to create or update resources. Data is sent in the HTTP request body.
**Security:** `POST` is more secure for sensitive data because the payload is enclosed in the request body and not exposed in the URL or browser history, unlike `GET`.

### Q: What are the differences between `@RequestParam` and `@PathVariable`?
**A:** * **`@RequestParam`:** Extracts data from the query parameters in the URL (e.g., `/users?id=10`).
* **`@PathVariable`:** Extracts values directly from the URI path itself, typically used to identify specific resources (e.g., `/users/10`).

---

## 3. Databases (SQL)

### Q: What are indexes in a database, and what are their disadvantages?
**A:** Indexes are special lookup tables that the database search engine can use to dramatically speed up data retrieval (`SELECT` queries).
* **Disadvantages:** They consume additional physical storage space. Furthermore, they slow down write operations (`INSERT`, `UPDATE`, `DELETE`) because the index data structure must be rebuilt or updated every time the table data changes.

### Q: What is the difference between `DROP`, `DELETE`, and `TRUNCATE`?
**A:** * **`DROP`:** Completely removes an entire table (or database) structure from the database, along with all its data.
* **`DELETE`:** A DML command that removes specific rows from a table based on a `WHERE` condition. It logs each deletion and can be rolled back.
* **`TRUNCATE`:** A DDL command that quickly deletes all rows from a table and resets auto-increment identities. It does not scan row-by-row and cannot easily be rolled back.

### Q: What is the difference between a Function and a Stored Procedure?
**A:** * **Function:** Must always return a single value (or table). It is generally used for calculations and can be called directly within a `SELECT` SQL statement.
* **Stored Procedure:** Performs a set of operations and complex business logic. It can return zero, one, or multiple output parameters/result sets, but cannot be called directly inside a `SELECT` statement.

---

## 4. Angular (Frontend)

### Q: Is TypeScript object-oriented?
**A:** Yes, TypeScript is a strictly typed, object-oriented programming language built on top of JavaScript. It supports classes, interfaces, inheritance, and access modifiers.

### Q: Is Angular a framework?
**A:** Yes, Angular is a full-fledged, opinionated framework for building robust client-side applications (unlike React, which is technically a UI library).

### Q: What is the difference between Lazy Loading and Eager Loading?
**A:** * **Lazy Loading:** Data, modules, or objects are loaded asynchronously only when they are actually requested or needed. This speeds up the initial application startup time and saves memory.
* **Eager Loading:** Loads everything upfront when the application initializes. It makes later navigation faster but significantly slows down the initial loading time.

### Q: What are the types of directives in Angular?
**A:** There are three main types of directives in Angular:
1. **Component Directives:** Directives with a template (the most common type).
2. **Structural Directives:** Change the DOM layout by adding and removing elements (e.g., `*ngIf`, `*ngFor`).
3. **Attribute Directives:** Change the appearance or behavior of an element, component, or another directive (e.g., `ngClass`, `ngStyle`).

### Q: What are Angular Lifecycle Hooks?
**A:** Angular lifecycle hooks are specific functions or interfaces (like `ngOnInit`, `ngOnChanges`, `ngOnDestroy`) that allow developers to tap into key moments in the lifespan of a component or directive, from its creation to its destruction, allowing for setup and cleanup tasks.

---

## 5. Coding Question

### Q: Write a Stream API code to find the squares of a list of numbers.
**A:**
```java
List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5);
List<Integer> squares = numbers.stream()
                               .map(n -> n * n)
                               .collect(Collectors.toList());

System.out.println(squares); // Output: [1, 4, 9, 16, 25]
```

---

## Part 2: Capgemini Java Developer Interview Experience & Questions [ 17 LPA+ ]

>
> **Candidate Profile:** Vaishnavi (~5.5 years of experience, Java Backend Developer, applied via LinkedIn)
>
> **Interview Structure:** 2 rounds total — **Round 1** (Pure Technical: Coding, Spring Boot, Spring Security, JPA/Hibernate, Microservices, Kafka, RabbitMQ, AWS, CI/CD) and **Round 2** (HR Round: motivation, team leadership, and compensation discussion).
>
> **Deduplication Note:** Duplicates skipped from the existing sections above: **None** — all 18 technical questions and the HR round below are newly added (complementing the existing Stream API squares problem, DI/IoC basics, and REST fundamentals above).

### Round 1: Pure Technical Round

#### Q1: Write a Stream API program to find the character count (frequency) of a given string.
**A:** Convert the string into a stream of characters, group by each character, and count occurrences using `Collectors.groupingBy(...)` paired with `Collectors.counting()`.

* **Classic Interview Solution (`chars()`):**
```java
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

public final class CharFrequency {

    public static Map<Character, Long> countChars(String input) {
        Objects.requireNonNull(input, "input must not be null");
        return input.chars()
                .mapToObj(c -> (char) c)
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        LinkedHashMap::new, // preserves first-seen order
                        Collectors.counting()
                ));
    }

    // Unicode-safe variant: handles surrogate pairs (e.g., emojis, CJK extensions)
    public static Map<String, Long> countCodePoints(String input) {
        Objects.requireNonNull(input, "input must not be null");
        return input.codePoints()
                .mapToObj(Character::toString)
                .collect(Collectors.groupingBy(
                        Function.identity(),
                        LinkedHashMap::new,
                        Collectors.counting()
                ));
    }
}
```
* **Under-the-Hood Mechanics & Complexity:**
  * `String.chars()` returns an `IntStream` of UTF-16 code units (primitive `int`, avoiding boxing until `.mapToObj(...)`).
  * `Collectors.groupingBy` defaults to `HashMap`, which does not preserve order. Supplying `LinkedHashMap::new` maintains insertion order — critical for follow-up questions like *"find the first non-repeating character."*
  * **Time:** `O(n)` average. **Space:** `O(k)` where `k` is the number of distinct characters.
  * **Production Gotcha:** On JDK 9+ Compact Strings (`LATIN1` 1-byte vs `UTF16` 2-byte internal arrays), `chars()` works cleanly for ASCII/BMP characters, but **breaks emojis** by splitting surrogate pairs into two separate `char` values. Prefer `codePoints()` when handling arbitrary user text. Also decide explicitly whether to normalize case (`toLowerCase(Locale.ROOT)`) or skip whitespace.

---

#### Q2: What is an API Gateway in microservices?
**A:** An API Gateway is the single reverse-proxy entry point for all external client traffic entering a microservices cluster (e.g., Spring Cloud Gateway, Kong, Envoy, AWS API Gateway). Instead of clients holding hardcoded addresses for dozens of services and repeating cross-cutting checks, all requests pass through the gateway.

* **Core Responsibilities:**
  * **Routing & Path Rewriting:** Maps external routes (e.g., `/api/v1/orders/**`) to internal services via service discovery or Kubernetes DNS.
  * **Edge Authentication & Authorization:** Validates JWTs/OAuth 2.0 tokens once at the perimeter (JWKS caching) and propagates verified identity headers downstream (while stripping untrusted client-supplied identity headers!).
  * **Rate Limiting & Throttling:** Enforces token-bucket / sliding-window quotas (often Redis-backed) per client, API key, or IP.
  * **TLS Termination, Observability & Request Correlation:** Terminates HTTPS, injects W3C `traceparent` / correlation IDs, emits unified access logs and latency histograms.
  * **Protocol Translation & Aggregation (BFF):** Bridges HTTP/REST/WebSockets to internal gRPC or combines small fan-out calls.
* **Under-the-Hood Mechanics (Non-Blocking I/O):** Modern gateways like **Spring Cloud Gateway** run on Project Reactor / **Netty** event loops rather than servlet thread-per-request Tomcat. A small pool of event-loop threads multiplexes tens of thousands of concurrent downstream connections without blocking on OS kernel wait queues.
* **Production Gotchas:**
  * **Single Point of Failure (SPOF):** Deploy horizontally across multiple availability zones behind an L4/L7 load balancer.
  * **Do NOT Put Business Logic or DB Calls in the Gateway:** Keep it thin and stateless; any blocking JDBC call on a Netty event-loop thread starves all concurrent requests.
  * **Timeouts & Payload Limits:** Always enforce strict connect/read timeouts and max body sizes to stop Slowloris or oversized-payload memory exhaustion.

---

#### Q3: How do you programmatically implement a Circuit Breaker pattern?
**A:** Beyond declarative `@CircuitBreaker` annotations (which rely on Spring AOP proxies and suffer from self-invocation bypass), you can wire **Resilience4j** programmatically via `CircuitBreakerRegistry` and functional decorators.

```java
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.TimeoutException;
import java.util.function.Supplier;

public class PaymentGatewayClient {

    private final CircuitBreaker circuitBreaker;

    public PaymentGatewayClient() {
        CircuitBreakerConfig config = CircuitBreakerConfig.custom()
                .slidingWindowType(CircuitBreakerConfig.SlidingWindowType.COUNT_BASED)
                .slidingWindowSize(20)
                .minimumNumberOfCalls(10)
                .failureRateThreshold(50.0f)                 // open if >= 50% fail
                .slowCallDurationThreshold(Duration.ofSeconds(2))
                .slowCallRateThreshold(60.0f)                // open if >= 60% are slow
                .waitDurationInOpenState(Duration.ofSeconds(30))
                .permittedNumberOfCallsInHalfOpenState(3)
                .recordExceptions(IOException.class, TimeoutException.class)
                .ignoreExceptions(IllegalArgumentException.class) // client 4xx must NOT trip breaker
                .build();

        CircuitBreakerRegistry registry = CircuitBreakerRegistry.of(config);
        this.circuitBreaker = registry.circuitBreaker("paymentGateway");
    }

    public String charge(Supplier<String> remoteCall) {
        Supplier<String> protectedCall = CircuitBreaker.decorateSupplier(circuitBreaker, remoteCall);
        try {
            return protectedCall.get();
        } catch (CallNotPermittedException ex) {
            // Fast-fail while OPEN: return cached/degraded response or queue async retry
            return "FALLBACK_QUEUED";
        }
    }
}
```
* **State Machine & Under-the-Hood Mechanics:**
  * **CLOSED:** Tracks outcomes in a lock-free ring buffer (`COUNT_BASED` or `TIME_BASED` sliding window). When `minimumNumberOfCalls` is reached and failure or slow-call rate exceeds threshold, transitions atomically to `OPEN`.
  * **OPEN:** Immediately throws `CallNotPermittedException` without opening sockets or exhausting worker threads (preventing cascading failure).
  * **HALF_OPEN:** After `waitDurationInOpenState`, allows `permittedNumberOfCallsInHalfOpenState` probe requests. If probes succeed below threshold, closes; otherwise returns to `OPEN`.
* **Production Gotchas:**
  * **4xx Client Errors vs. 5xx Infrastructure Errors:** Always configure `ignoreExceptions(...)` for business validation errors (`400`, `404`, `422`); otherwise bad user input trips the breaker for everyone.
  * **Circuit Breaker Is Not a Timeout:** Combine it with HTTP client read timeouts (or `TimeLimiter`) and bounded retries (`Retry` placed **outside** or **inside** deliberately — placing `Retry` inside without jitter multiplies load on a dying downstream!).
  * **Fallback Must Not Fail:** Never call the same struggling database inside the fallback block.

---

#### Q4: What is Service Discovery, and what are the steps to register a service in a service registry (e.g., Eureka)?
**A:** Service Discovery lets microservices locate healthy peer instances dynamically instead of hardcoding IP addresses or ports — essential in elastic environments where containers start, scale, and crash continuously.

* **Client-Side Discovery Steps (Spring Cloud Netflix Eureka):**
  1. **Add dependency:** Include `spring-cloud-starter-netflix-eureka-client` (with the matching Spring Cloud BOM).
  2. **Enable discovery client (historical note):** Older Spring Cloud versions required `@EnableDiscoveryClient` on the `@SpringBootApplication` class. In **Spring Cloud 2022+ (Spring Boot 3+)**, auto-configuration registers the client automatically whenever the dependency is on the classpath.
  3. **Configure registry URL & application name** in `application.yml`:
     ```yaml
     spring:
       application:
         name: order-service
     eureka:
       client:
         service-url:
           defaultZone: http://eureka-server:8761/eureka/
         register-with-eureka: true
         fetch-registry: true
       instance:
         prefer-ip-address: true
     ```
  4. **Use logical service names for calls:** Resolve `http://order-service/orders` via `@LoadBalanced RestClient` / `WebClient` or OpenFeign instead of hardcoded hostnames.
  5. **Start the service:** The client sends heartbeats (default every 30s) and refreshes its local registry cache (default every 30s). If heartbeats stop for 90s (lease expiration), the registry evicts the instance (unless Eureka self-preservation mode activates during mass network drops).
* **Architecture Trade-off (Eureka vs. Kubernetes DNS):**
  * **Eureka (AP in CAP):** Favors availability during network partitions using self-preservation mode and client-side caching. Every instance continues routing using slightly stale caches.
  * **Kubernetes Service / CoreDNS + kube-proxy (Server-Side Discovery):** In modern K8s deployments, Eureka is largely redundant — K8s handles registration via readiness probes, Endpoints/EndpointSlices, and Service virtual IPs natively, eliminating an extra JVM infrastructure component.

---

#### Q5: What is `@Transactional`, and what are its key attributes?
**A:** Spring's `@Transactional` declaratively defines ACID transaction boundaries around methods or classes using an AOP proxy (JDK Dynamic Proxy or CGLIB). When invoked externally through the proxy, `TransactionInterceptor` obtains a JDBC connection from `DataSourceTransactionManager` / `JpaTransactionManager`, disables `autoCommit`, executes the method, and commits or rolls back on exit.

| Attribute | Purpose | Default / Critical Nuance |
|:---|:---|:---|
| **`propagation`** | Controls interaction with an existing transaction (`REQUIRED`, `REQUIRES_NEW`, `NESTED`, `SUPPORTS`, `MANDATORY`, `NOT_SUPPORTED`, `NEVER`). | Default: `REQUIRED`. `REQUIRES_NEW` suspends the outer tx and acquires a **second DB connection** — watch for HikariCP deadlock! |
| **`isolation`** | Maps to DB isolation level (`READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE`, `READ_UNCOMMITTED`). | Default: `DEFAULT` (inherits DB engine default — `READ COMMITTED` in PostgreSQL/Oracle, `REPEATABLE READ` in MySQL InnoDB). |
| **`rollbackFor` / `noRollbackFor`** | Specifies which exceptions trigger or suppress rollback. | Default: rolls back **only** on unchecked `RuntimeException` and `Error` — **NOT** checked exceptions (`IOException`, custom checked exceptions)! Use `rollbackFor = Exception.class` explicitly when needed. |
| **`timeout`** | Maximum seconds before Spring marks the transaction timed out and rolls back (translated to JDBC statement timeout where supported). | Default: `-1` (no Spring timeout). Always set finite timeouts on OLTP paths. |
| **`readOnly`** | Signals optimization hint to JPA/Hibernate and JDBC drivers. | Default: `false`. In Hibernate, `readOnly = true` skips dirty-checking entity snapshots, reducing CPU/heap pressure; read-routing `DataSource`s can also direct traffic to replicas. |

* **Top Production Gotchas:**
  * **Self-Invocation Bypass:** Calling `this.updateOrder()` from inside the same class bypasses the Spring proxy completely — `@Transactional` silently does nothing.
  * **Private / Final Methods:** Spring AOP proxies cannot intercept `private` methods (or `final` methods with CGLIB).
  * **Swallowed Exceptions:** Catching an exception inside the method without rethrowing causes Spring to commit partial work silently (or throw `UnexpectedRollbackException` if an inner `REQUIRED` method marked the shared tx `rollback-only`).
  * **Holding Transactions Over Remote HTTP Calls:** Never perform REST/gRPC/Kafka calls inside `@Transactional`; network latency pins DB connections and drains HikariCP under load.

---

#### Q6: How do you programmatically implement JWT authentication in Spring Security?
**A:** In Spring Security 6 (Spring Boot 3+), you configure a stateless `SecurityFilterChain` bean (replacing the removed `WebSecurityConfigurerAdapter`) and register a custom `OncePerRequestFilter` that validates incoming Bearer JWTs before `UsernamePasswordAuthenticationFilter`.

* **End-to-End Flow:**
  1. Client posts credentials to `/auth/login`.
  2. `AuthenticationManager` verifies password hash (BCrypt/Argon2).
  3. Server issues a short-lived signed JWT access token (e.g., 5–15 min, signed with RS256/ES256 asymmetric private key or strong HS256 secret) containing `sub`, `iss`, `aud`, `iat`, `exp`, `jti`, and minimal scopes/roles — never passwords or PII.
  4. On subsequent API calls, client sends `Authorization: Bearer <token>`.
  5. Custom JWT filter verifies signature + claims, populates `SecurityContextHolder`, and clears nothing prematurely (Spring's `SecurityContextHolderFilter` handles per-request isolation).

```java
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter) throws Exception {
        return http
                // Safe only for stateless Authorization-header APIs (NOT cookie-based auth)
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/auth/login", "/actuator/health/**").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}

class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenVerifier tokenVerifier; // validates signature, alg allowlist, exp, iss, aud

    JwtAuthenticationFilter(JwtTokenVerifier tokenVerifier) {
        this.tokenVerifier = tokenVerifier;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);
        try {
            VerifiedClaims claims = tokenVerifier.verify(token);
            var authorities = claims.roles().stream()
                    .map(SimpleGrantedAuthority::new)
                    .toList();
            var authentication = new UsernamePasswordAuthenticationToken(
                    claims.subject(), null, authorities);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        } catch (InvalidJwtException ex) {
            // Do not populate context; let ExceptionTranslationFilter emit 401 cleanly
            SecurityContextHolder.clearContext();
        }
        chain.doFilter(request, response);
    }

    interface JwtTokenVerifier {
        VerifiedClaims verify(String token) throws InvalidJwtException;
    }
    record VerifiedClaims(String subject, List<String> roles) {}
    static class InvalidJwtException extends RuntimeException {}
}
```
* **Production Security Gotchas:**
  * **Algorithm Confusion & `alg: none`:** Always enforce an explicit algorithm allowlist (e.g., `RS256`) in your JWT library verifier; never trust the token header's `alg` claim blindly.
  * **Revocation Trade-off:** Pure stateless JWTs cannot be instantly revoked before `exp`. Use short-lived access tokens (5–15 min) + rotating opaque refresh tokens stored hashed in DB/Redis, plus a `jti` denylist or `token_version` check for immediate logout/compromise scenarios.
  * **In Microservices:** Prefer **Spring Security OAuth2 Resource Server** (`oauth2ResourceServer(oauth2 -> oauth2.jwt(...))`) with asymmetric JWKS rather than distributing symmetric HMAC secrets to every service.

---

#### Q7: What is OAuth 2.0?
**A:** OAuth 2.0 (RFC 6749) is a **delegated authorization framework** that lets a client application obtain limited, scoped access to a user's protected resources without ever handling the user's password. (Authentication — proving *who* the user is — is layered on top via **OpenID Connect (OIDC)**, which adds an ID Token and `/userinfo` endpoint.)

* **4 Core Roles:**
  * **Resource Owner:** The user who owns the data (e.g., Google account holder).
  * **Client:** The application requesting access (SPA, mobile app, backend service).
  * **Authorization Server:** Authenticates the user, obtains consent, and issues tokens (e.g., Keycloak, Okta, Auth0, Google).
  * **Resource Server:** Hosts the protected API and validates the access token (e.g., your Spring Boot microservice).
* **Recommended Grant Flows (OAuth 2.1 Alignment):**
  * **Authorization Code + PKCE (Proof Key for Code Exchange):** Mandatory standard for web apps, SPAs, and mobile apps. Prevents authorization code interception attacks.
  * **Client Credentials:** Used for machine-to-machine (service-to-service) calls with no end user involved.
  * **Deprecated / Avoid:** Implicit Grant and Resource Owner Password Credentials (ROPC) are deprecated because they leak tokens in URL fragments or expose user credentials to the client.

---

#### Q8: Suppose Services A and B `@Autowired` each other and the application fails to start. What is the reason, and how do you fix it?
**A:** This is a **circular dependency** resulting in `BeanCurrentlyInCreationException`.

* **Why It Fails (Spring Internals):**
  * Spring creates singleton beans using a **3-level cache**: `singletonObjects` (fully initialized), `earlySingletonObjects` (raw/proxied early reference), and `singletonFactories` (factory lambdas for AOP proxy resolution).
  * With **constructor injection**, Spring cannot instantiate `ServiceA` until `ServiceB` exists, and cannot instantiate `ServiceB` until `ServiceA` exists — neither can enter `singletonFactories`, so instantiation deadlocks immediately.
  * **Spring Boot 2.6+:** Even field/setter circular references are **prohibited by default** (`spring.main.allow-circular-references=false`) to surface architectural coupling early.
* **Fixes (Ranked Best to Worst):**
  1. **Refactor & Break the Cycle (Best):** Extract the shared logic into a third cohesive `ServiceC`, or decouple side effects using Spring's `ApplicationEventPublisher` / domain events.
  2. **`@Lazy` on One Injection Point (Pragmatic Workaround):** Injects a lazy proxy placeholder so instantiation completes, resolving the real target bean on first method call.
     ```java
     @Service
     public class ServiceA {
         private final ServiceB serviceB;
         public ServiceA(@Lazy ServiceB serviceB) {
             this.serviceB = serviceB;
         }
     }
     ```
  3. **`ObjectProvider<ServiceB>` (Explicit Deferred Lookup):** Avoids hidden proxy magic and makes lazy resolution explicit in code.
  4. **Setter Injection / `allow-circular-references=true` (Avoid):** Masks design smells, breaks `final` field immutability, and risks partially initialized objects during startup.

---

#### Q9: You get a `LazyInitializationException` when accessing a collection in JPA/Hibernate. What is the reason, and how do you fix it?
**A:** `LazyInitializationException: failed to lazily initialize a collection of role ... could not initialize proxy - no Session` occurs when code accesses a `FetchType.LAZY` relationship (the default for `@OneToMany` and `@ManyToMany`) **after** the Hibernate `Session` / JPA `EntityManager` has already closed — for example, inside a `@RestController` during Jackson JSON serialization after the `@Transactional` service method returned.

* **Why It Happens:** Hibernate replaces lazy collections with a `PersistentBag`/`PersistentSet` proxy holding a reference to the originating `Session`. When a collection method is called outside the transaction boundary, the session is closed and Hibernate cannot issue the SQL `SELECT`.
* **Production-Grade Fixes (Ranked Best to Worst):**
  1. **DTO Projection (Best for Read APIs):** Query only the columns needed directly into a Java `record`, completely eliminating lazy proxies and dirty-checking overhead.
     ```java
     public record OrderSummary(Long id, String status, int itemCount) {}

     @Query("""
             SELECT new com.example.OrderSummary(o.id, o.status, SIZE(o.items))
             FROM Order o WHERE o.customerId = :customerId
             """)
     List<OrderSummary> findSummaries(@Param("customerId") Long customerId);
     ```
  2. **`JOIN FETCH` or `@EntityGraph` (When Entities Are Needed):** Load the required association eagerly in **one** SQL query for that specific use case only.
     ```java
     @Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id")
     Optional<Order> findByIdWithItems(@Param("id") Long id);
     ```
     *Note:* Avoid `JOIN FETCH` combined with pagination (`Pageable`) on collections — Hibernate silently loads **all rows into JVM memory** (`HHH90003004: firstResult/maxResults specified with collection fetch`)! Fetch paginated IDs first, then fetch children with `WHERE o.id IN (:ids)`.
  3. **Fetch Inside `@Transactional(readOnly = true)`:** Map the entity graph to a response DTO before the service transaction closes.
  4. **Never Blindly Switch to `FetchType.EAGER` or Leave OSIV Enabled:**
     * `FetchType.EAGER` loads the collection on *every* query, triggering severe memory bloat, Cartesian products, and hidden N+1 queries.
     * Disable Open Session In View (`spring.jpa.open-in-view=false`) in production — keeping it `true` (Spring Boot's default!) pins a JDBC connection from HikariCP throughout the entire HTTP request and JSON serialization phase!

---

#### Q10: Spring throws `NoUniqueBeanDefinitionException`. Why does it happen, and how do you fix it?
**A:** Spring performs dependency injection by **type** first. When two or more beans in the `ApplicationContext` implement the same interface or share the same class type (e.g., `StripePaymentService` and `PayPalPaymentService` implementing `PaymentService`), Spring cannot determine which candidate to inject and fails fast at startup with `NoUniqueBeanDefinitionException`.

* **Resolution Strategies:**
  1. **`@Qualifier("beanName")` (Explicit Selection):** Best when different callers need different implementations.
     ```java
     public CheckoutService(@Qualifier("stripePaymentService") PaymentService paymentService) {
         this.paymentService = paymentService;
     }
     ```
  2. **`@Primary` (Default Implementation):** Marks one bean as the default winner whenever no `@Qualifier` is specified.
  3. **Strategy Map / List Injection (Dynamic Runtime Dispatch):** Inject `Map<String, PaymentService>` or `List<PaymentService>` to route by request type cleanly without `if/else` chains.
  4. **Conditional Registration (`@Profile`, `@ConditionalOnProperty`):** Activate only one implementation per environment or configuration flag so only a single bean exists in the container.
  5. **Parameter-Name Matching (Fragile — Not Recommended):** Spring can fall back to matching the constructor parameter name to the bean ID when compiled with `-parameters`, but refactoring a variable name silently breaks it.

---

#### Q11: Your API works fine locally, but is slow in production. How would you debug it?
**A:** Follow a **top-down, evidence-driven** funnel instead of guessing — narrow the latency to the exact layer (edge, network, JVM, thread pool, database, or downstream service) before touching code.

1. **Quantify the Scope & Golden Signals (First 5 Minutes):**
   * Check APM/observability dashboards (Datadog, Dynatrace, Grafana/Prometheus, OpenTelemetry traces): Is latency elevated across *all* endpoints or *one*? Is it p50 or only p99 tail latency (GC / lock contention / hot partition)? Did it coincide with a deployment, config change, or traffic spike?
2. **Trace the Critical Path (Distributed Tracing):**
   * Inspect a slow trace span-by-span using the W3C `traceparent` / correlation ID: distinguish **self CPU time** vs. **DB wait** vs. **downstream HTTP wait** vs. **connection pool queue wait**.
3. **Database & Connection Pool Audit (Most Common Culprit):**
   * Compare prod data volume vs. local seed data. Run `EXPLAIN (ANALYZE, BUFFERS)` on slow SQL to catch sequential scans, missing composite indexes (leftmost prefix / ESR rule), stale stats, or lock waits (`pg_stat_activity` / InnoDB lock monitor).
   * Check **N+1 ORM queries** (Hibernate SQL count per request) and **HikariCP metrics** (`hikaricp.connections.pending`, `acquire` time). A pool stuck at `max` with pending threads signals either slow queries or `@Transactional` held across external calls.
4. **JVM, Thread & Memory Profiling:**
   * Capture **thread dumps** (`jcmd <pid> Thread.print` or `/actuator/threaddump` 3× spaced 5 seconds apart) to spot blocked threads (`synchronized` lock contention), exhausted Tomcat/worker pools, or virtual thread carrier pinning.
   * Check **GC logs / pause times** (`-Xlog:gc*`) and heap usage — high allocation rates or near-full Old Gen cause thrashing. Run continuous low-overhead **JFR (Java Flight Recorder)** or async-profiler flame graphs.
5. **Network, Caching & Infrastructure:**
   * Check cross-AZ latency, DNS lookup timeouts, disabled HTTP keep-alive/connection pooling (creating a new TCP+TLS handshake per downstream call!), Redis cache hit ratio / cold cache stampedes, and container **CPU throttling** (Kubernetes `limits.cpu` causing CFS quota stalls).

---

#### Q12: Explain the full lifecycle of a Spring bean.
**A:** Spring manages every bean inside the `ApplicationContext` through a deterministic pipeline from metadata parsing to graceful shutdown:

1. **Metadata Loading (`BeanDefinition`):** Scans annotations / Java `@Configuration` / auto-config imports and registers `BeanDefinition` blueprints. (`BeanFactoryPostProcessor`s run here — e.g., resolving property placeholders before any bean instance exists.)
2. **Instantiation:** Allocates the object via constructor (reflection or factory method).
3. **Populate Properties (Dependency Injection):** Resolves and injects dependencies (`@Autowired`, constructor args, setter args, `@Value`).
4. **`*Aware` Callbacks:** Invokes `BeanNameAware.setBeanName`, `BeanFactoryAware.setBeanFactory`, and `ApplicationContextAware.setApplicationContext` if implemented.
5. **`BeanPostProcessor.postProcessBeforeInitialization`:** Runs hooks *before* init methods (e.g., `CommonAnnotationBeanPostProcessor` prepares `@PostConstruct`).
6. **Initialization Callbacks (in strict order):**
   * `@PostConstruct` method
   * `InitializingBean.afterPropertiesSet()`
   * Custom `initMethod` defined on `@Bean(initMethod = "...")`
7. **`BeanPostProcessor.postProcessAfterInitialization`:** Runs hooks *after* init — **this is where Spring wraps beans in AOP proxies** (`@Transactional`, `@Async`, `@Cacheable`, `@CircuitBreaker`). Notice that calling `this.method()` inside `@PostConstruct` runs on the **unproxied** raw target!
8. **Bean Ready / In Service:** Placed into `singletonObjects` cache and serves application requests.
9. **Destruction Callbacks (on graceful `context.close()`):**
   * `@PreDestroy` method
   * `DisposableBean.destroy()`
   * Custom `destroyMethod` on `@Bean(destroyMethod = "...")`
   * *(Gotcha: Spring does **NOT** invoke destruction callbacks for `prototype`-scoped beans — the caller owns their cleanup!)*

---

#### Q13: An application fails during startup due to a bean creation error. How do you debug it?
**A:** Spring wraps initialization failures inside nested `BeanCreationException` chains — always read from the **deepest `Caused by:`** frame upward, not the top line.

1. **Identify the Root Exception Class:**
   * `NoSuchBeanDefinitionException`: Missing `@Component`/`@Service`/`@Bean`, package outside `@ComponentScan`, or inactive `@Profile` / `@ConditionalOn*`.
   * `NoUniqueBeanDefinitionException`: Ambiguous candidates — add `@Qualifier` or `@Primary`.
   * `BeanCurrentlyInCreationException`: Circular dependency — break the cycle or use `@Lazy`.
   * `IllegalArgumentException` / `Could not resolve placeholder`: Missing env var or typo in `@Value` / `@ConfigurationProperties`.
   * `BeanInstantiationException`: Constructor or `@PostConstruct` threw an exception (DB unreachable, invalid regex, missing TLS cert).
2. **Run With Condition Evaluation Report (`--debug`):**
   * Start with `--debug` (or `debug: true` in `application.yml`). Spring Boot prints exact **Positive matches** and **Negative matches** showing why an auto-configuration class did or did not load.
3. **Check Environment, Profiles & Dependency Conflicts:**
   * Verify `SPRING_PROFILES_ACTIVE`, mounted Kubernetes ConfigMaps/Secrets, and Actuator `/actuator/env` (in non-prod).
   * If you see `NoSuchMethodError` or `ClassNotFoundException` inside auto-config, run `mvn dependency:tree` / `gradle dependencies` to resolve transitive version clashes.
4. **Prevent Silent Partial Failure in Containers:** Ensure Kubernetes readiness/startup probes reflect initialization time accurately so the orchestrator doesn't kill a legitimately slow-starting JVM in a CrashLoopBackOff loop.

---

#### Q14: What are Actuators in a Spring Boot application?
**A:** `spring-boot-starter-actuator` adds production-ready observability, diagnostics, and operational endpoints over HTTP or JMX so platforms like Kubernetes, Prometheus, and Grafana can monitor and manage running services.

* **High-Value Endpoints:**
  * `/actuator/health` (plus Kubernetes groups `/actuator/health/liveness` and `/actuator/health/readiness`): Separates *"is my JVM deadlocked?"* (restart pod) from *"is my DB/Kafka unreachable?"* (stop routing traffic, do **NOT** restart pod!).
  * `/actuator/metrics` & `/actuator/prometheus`: Micrometer counters/timers for HTTP latency, JVM heap/GC, CPU, and HikariCP pool usage.
  * `/actuator/info`: Build version, Git commit SHA, and release metadata.
  * `/actuator/loggers`: Dynamically elevate log levels (`INFO` to `DEBUG`) for a single package in production **without restarting**!
  * `/actuator/threaddump` & `/actuator/heapdump`: Live JVM diagnostics (strictly restricted to internal ops networks).
* **Security Hardening (Critical Production Rule):**
  * By default in Spring Boot 3, only `/actuator/health` is exposed over HTTP. **Never** set `management.endpoints.web.exposure.include: "*"` on a public ingress!
  * Expose only required endpoints (e.g., `health,info,prometheus`), bind management traffic to a **separate internal port** (`management.server.port: 8081`), protect diagnostic endpoints with RBAC/mTLS, and set `show-details: when-authorized`.

---

#### Q15: What is Apache Kafka, and how do you programmatically implement it in Spring Boot (including annotations)?
**A:** Apache Kafka is a distributed, partitioned, append-only commit log platform engineered for high-throughput, durable, replayable event streaming (typically tens to hundreds of thousands of messages per second per broker with sequential disk I/O and OS `sendfile` zero-copy reads).

* **Core Spring Kafka Annotations & APIs:**
  * **`@EnableKafka`:** Enables detection of `@KafkaListener` annotations on Spring beans (auto-configured by Spring Boot when `spring-kafka` is on the classpath, though explicit on custom `@Configuration`).
  * **`KafkaTemplate<K, V>`:** Thread-safe producer abstraction that serializes and asynchronously sends records (`CompletableFuture<SendResult<K, V>>`). Always provide a **partition key** (e.g., `orderId`) when per-entity ordering matters.
  * **`@KafkaListener`:** Declares a consumer method subscribed to topics/partitions within a `groupId`.
  * **`@RetryableTopic` / `@DltHandler`:** Configures non-blocking retry topics and Dead Letter Topics (DLT) for poison messages.

```java
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.EnableKafka;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Service;

@Configuration
@EnableKafka
public class KafkaConfig {
    // Custom ProducerFactory / ConsumerFactory / ConcurrentKafkaListenerContainerFactory
    // beans go here when overriding Spring Boot auto-configuration.
}

@Service
public class OrderEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public OrderEventProducer(KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publish(String orderId, String payloadJson) {
        kafkaTemplate.send("orders.v1", orderId, payloadJson)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        // Emit metric / trigger alert / persist to outbox retry
                    }
                });
    }
}

@Service
public class OrderEventConsumer {

    @KafkaListener(
            topics = "orders.v1",
            groupId = "billing-service",
            concurrency = "3" // <= partition count; extra threads sit idle!
    )
    public void onOrder(ConsumerRecord<String, String> record, Acknowledgment ack) {
        // Process idempotently using record.key() + offset/eventId
        processIdempotently(record.key(), record.value());
        ack.acknowledge(); // manual commit only AFTER durable side effect succeeds
    }

    private void processIdempotently(String key, String value) {
        // Upsert with unique event_id constraint inside DB transaction
    }
}
```
* **Essential Reliability Configuration (`application.yml`):**
  * Producer: `acks: all`, `enable.idempotence: true`, `retries: 2147483647` (default with idempotence on modern Kafka clients).
  * Consumer: `enable-auto-commit: false`, `ack-mode: manual_immediate` (or `record`), and idempotent DB processing (Kafka defaults to **at-least-once** delivery).
  * **Ordering Rule:** Strict ordering is guaranteed **only within a single partition**. Never expect global order across multiple partitions.

---

#### Q16: What is the difference between RabbitMQ and Apache Kafka?
**A:** Both enable asynchronous messaging, but they are built on fundamentally different storage and consumption models:

| Dimension | RabbitMQ | Apache Kafka |
|:---|:---|:---|
| **Architecture Philosophy** | **Smart Broker / Dumb Consumer** — broker tracks message state, routes via Exchanges (Direct, Topic, Fanout, Headers), pushes messages to consumers. | **Dumb Broker / Smart Consumer** — broker appends immutable records to partitioned log files; consumers **pull** data and track their own offsets. |
| **Message Retention** | **Ephemeral Queue:** Deleted from the queue once acknowledged by the consumer (unless using Streams feature). | **Durable Log:** Retained by time/size policy (e.g., 7 days, or compacted indefinitely) regardless of reads. Multiple consumer groups can **replay** history. |
| **Routing & Messaging Patterns** | Excels at complex per-message routing, priority queues, per-message TTL, RPC request/reply, and competing work queues. | Coarse-grained routing by topic and partition key; excels at pub/sub fan-out, event sourcing, CDC (Debezium), and stream processing. |
| **Throughput & Latency** | Lower raw throughput (tens of thousands msg/s), very low single-message tail latency (sub-ms to few ms). | Massive sustained throughput (hundreds of thousands to millions msg/s) via batching, sequential disk I/O, compression, and zero-copy `sendfile`. |
| **Best Use Cases** | Job/task queues, email/notification dispatch, complex workflow routing, low-latency command queues. | Event-driven architectures, audit logs, real-time analytics, metrics ingestion, microservices state sync, replayable event streams. |

---

#### Q17: In AWS, how would you auto-scale an EC2 instance?
**A:** You do not scale a single EC2 instance indefinitely (vertical scaling hits hardware limits and requires restarts) — you **horizontally auto-scale** a fleet of stateless EC2 instances using an **Amazon EC2 Auto Scaling Group (ASG)** behind an Application Load Balancer (ALB).

* **Step-by-Step Setup:**
  1. **Create a Launch Template:** Define the AMI (pre-baked golden image for fast boot!), instance type, IAM instance profile, security groups, and startup user-data/systemd config.
  2. **Configure the Auto Scaling Group (ASG):** Span multiple Availability Zones (AZs), attach the ALB Target Group, and set **Min**, **Desired**, and **Max** capacity bounds (Min ≥ 2 for HA; Max caps cloud bill during runaway loops/DDoS!).
  3. **Choose Scaling Policies:**
     * **Target Tracking (Recommended default):** e.g., keep average CPU utilization at 60% or `ALBRequestCountPerTarget` at 500 req/min.
     * **Step / Simple Scaling:** Explicit CloudWatch alarm thresholds (e.g., add 2 instances at CPU ≥ 75%, add 4 at CPU ≥ 90%).
     * **Scheduled Scaling:** Pre-scale before known spikes (e.g., 9 AM market open, flash sales).
     * **Predictive Scaling:** ML forecasts recurring traffic patterns to warm instances ahead of demand.
  4. **Health Checks & Graceful Lifecycle:**
     * Switch ASG health check type from `EC2` to **`ELB`** so hung JVMs failing `/actuator/health/readiness` get replaced even when the VM itself is still powered on.
     * Configure **instance warmup** (don't count booting JVMs against scaling math) and **lifecycle hooks / ALB deregistration delay** so in-flight HTTP requests drain gracefully before termination.
* **Production Gotcha (Scaling Bottleneck Downstream):** Never let ASG scale out blindly past your database's connection capacity! If 50 new pods/EC2 instances each open a 20-connection HikariCP pool, they instantly send **1,000 connections** and crush RDS. Pair ASG max capacity with HikariCP sizing or RDS Proxy / PgBouncer.

---

#### Q18: Explain the CI/CD and deployment process in your project.
**A:** CI/CD automates the path from code commit to production while enforcing repeatable quality and security gates.

1. **Source & Branching:** Developers work on short-lived feature branches, opening Pull Requests (PRs) with mandatory peer review and branch protection rules.
2. **Continuous Integration (CI):** Triggered on every PR/merge (via Jenkins, GitHub Actions, or GitLab CI):
   * **Compile & Static Analysis:** Build with Maven/Gradle, run Checkstyle/SpotBugs and SonarQube quality gates (coverage, code smells).
   * **Automated Tests:** Fast unit tests + integration tests (using **Testcontainers** for real PostgreSQL/Kafka verification rather than fragile H2 mocks).
   * **Security Scanning:** Dependency vulnerability checks (SCA like OWASP Dependency-Check / Snyk), SAST, and secret scanning.
   * **Artifact Packaging:** Build an immutable Docker image tagged with the Git SHA (never `:latest`!) and push to an artifact registry (ECR/Harbor/Nexus) after container scanning (Trivy).
3. **Continuous Delivery / Deployment (CD):**
   * **Deploy to Dev / Staging:** Automated promotion using versioned Helm charts / Terraform / GitOps (ArgoCD). Run automated smoke & contract tests.
   * **Database Migrations:** Versioned schema migrations via **Flyway** or **Liquibase** using the **expand-and-contract** pattern so old and new app versions run safely side-by-side.
   * **Production Rollout Strategy:** Choose **Rolling**, **Blue-Green** (instant DNS/LB cutover & rollback), or **Canary** (route 1% → 10% → 50% → 100% traffic while watching error rate, p99 latency, and saturation SLOs).
   * **Day-2 Safety:** Feature flags decouple *deployment* from *release*, enabling instant kill-switches and automated rollbacks without rebuilding artifacts.

---

### Round 2: HR & Behavioral Round

Questions asked in the final HR discussion:
* **"Why should we hire you?"** — Anchor your pitch in *quantified impact* (latency cut, incident MTTR reduced, throughput scaled, delivery reliability) mapped directly to Capgemini's client delivery expectations (production ownership, Java/Spring depth, cloud readiness).
* **"How would you lead a team?"** — Emphasize psychological safety, clear architectural boundaries, PR mentoring over gatekeeping, blameless post-mortems, and translating business SLAs into pragmatic technical trade-offs.
* **Salary Negotiations:** Research market bands for your YoE and stack (Spring Boot + Microservices + Cloud/Kafka), anchor on total compensation (fixed vs. variable/bonus, notice-period buyout, hybrid policy, role scope), and stay professional and flexible rather than quoting an unsupported single number early.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Capgemini Java Interviews

### 1. The Senior Framing Strategy (First 60 Seconds)
At 5–8+ years of experience (and 17 LPA+ tracks), interviewers stop rewarding memorized definitions and start grading **production judgment**:
1. **State Non-Negotiable Invariants Upfront:** Begin answers by defining the hard boundary — e.g., *"Every DB write needs an ACID boundary without network I/O inside it; every Kafka consumer must be idempotent because delivery is at-least-once; every stateless API must bound tail latency with timeouts and circuit breakers."*
2. **Anchor in Capacity & Hardware Physics:** Back up design choices with quick math — Little's Law (`L = λ × W`) for thread/connection sizing, HikariCP's pool formula `(core_count × 2) + effective_spindle_count`, and concrete JVM/container limits (RSS = Heap + Metaspace + Direct/Native buffers + Thread stacks).
3. **Proactively Identify Failure Boundaries:** Before the interviewer asks *"What if it fails?"*, call out what breaks under partial degradation — downstream timeouts, HikariCP starvation, poison-pill Kafka messages, GC pauses, or stale Eureka caches during a network split.
4. **Close With Day-2 Operational Realism:** Briefly mention the signal you would watch in production (Micrometer/Prometheus metrics, `/actuator/health/readiness` vs `liveness`, correlation IDs, expand-and-contract migrations, and instant rollback/feature flags).

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional` on a helper method in the same service, and `@Lazy` on our circular dependency — problem solved, right?"
* **Junior/Mid Answer:** *"Yes! `@Transactional` handles rollbacks automatically, and `@Lazy` resolves `BeanCurrentlyInCreationException` so the app starts cleanly."*
* **Principal Rebuttal:**
  > *"Both are classic Spring proxy traps. Calling `this.helperMethod()` inside the same class bypasses the AOP proxy (`TransactionInterceptor`), so `@Transactional` silently does zero work — no transaction starts, no rollback happens. Extract the helper into a separate Spring bean or use `TransactionTemplate`. Similarly, `@Lazy` only hides a circular dependency behind a runtime proxy instead of breaking tight domain coupling; worse, it leaves the two classes mutually entangled and harder to test. Break the cycle by extracting shared logic or emitting domain events via `ApplicationEventPublisher`. Also remember `@Transactional` rolls back **only** unchecked exceptions by default unless `rollbackFor = Exception.class` is set."*

#### Trap 2: "Just switch `@OneToMany` to `FetchType.EAGER` or turn on Open Session In View to fix `LazyInitializationException`!"
* **Junior/Mid Answer:** *"Changing to `EAGER` makes sure the collection is always loaded, and Spring Boot's default `open-in-view=true` conveniently prevents the exception in controllers."*
* **Principal Rebuttal:**
  > *"Both are severe production anti-patterns. `FetchType.EAGER` triggers unbounded memory growth and Cartesian-product joins on every single read query — even callers that never touch the child list. Leaving `spring.jpa.open-in-view=true` holds a scarce JDBC connection from HikariCP open during view rendering and slow Jackson JSON serialization, causing connection pool exhaustion under concurrent load. The production fix is to set `spring.jpa.open-in-view=false`, keep relations `LAZY`, and fetch per use case with `JOIN FETCH`, `@EntityGraph`, or immutable DTO projections (`record`s) — and never combine collection `JOIN FETCH` with `Pageable` without a two-step ID query."*

#### Trap 3: "We put a Resilience4j `@CircuitBreaker` on our payment call, so slow downstream APIs can't crash our service anymore."
* **Junior/Mid Answer:** *"Correct — once the downstream slows down or fails, the circuit breaker trips open and immediately returns the fallback."*
* **Principal Rebuttal:**
  > *"A Circuit Breaker alone does **not** interrupt or time out an in-flight blocking socket call! Until the underlying HTTP client socket times out, Tomcat/worker threads remain pinned, exhausting the pool before the breaker collects enough completed outcomes to open. Pair every breaker with strict HTTP connect/read timeouts (or `TimeLimiter`), ignore 4xx client validation exceptions (`ignoreExceptions`) so bad requests don't trip the circuit for healthy users, and never put unjittered retries outside a breaker in a way that creates a retry storm. For non-blocking safety, also ensure fallbacks don't query the same overloaded dependency."*

#### Trap 4: "Kafka guarantees exact ordering and RabbitMQ deletes messages — so Kafka is strictly better than RabbitMQ, right?"
* **Junior/Mid Answer:** *"Yes, Kafka is faster, stores messages forever, and preserves order, so we should always pick Kafka over RabbitMQ."*
* **Principal Rebuttal:**
  > *"Neither is strictly superior — they solve different problems. Kafka guarantees ordering **only within a single partition**, and scaling consumers past the partition count leaves extra consumers idle. For low-latency task queues, dynamic per-message routing, priority queues, or per-message TTLs, RabbitMQ is simpler and operationally lighter. Also, setting `enable.idempotence=true` on a Kafka producer only deduplicates broker retries — your consumer still sees **at-least-once** delivery on rebalances and crashes, so business handlers must be idempotent (e.g., unique event-ID constraint inside the DB transaction) and commit offsets manually only after durable processing succeeds."*

#### Trap 5: "We scaled EC2 from 2 to 50 instances with Auto Scaling Groups, so our API can handle 25× more traffic!"
* **Junior/Mid Answer:** *"Yes, the ASG automatically launches new instances when CPU crosses 60%, so traffic is absorbed seamlessly."*
* **Principal Rebuttal:**
  > *"Scaling stateless compute often just moves the outage downstream. If 50 instances each boot a 20-connection HikariCP pool, they immediately hit RDS with **1,000 concurrent connections**, saturating DB CPU and lock queues until everything cascades into 504s. Auto-scaling must be coordinated with DB connection budgeting (HikariCP sizing + RDS Proxy/PgBouncer), cache protection (stampede prevention/jittered TTLs), `ELB` health checks tied to `/actuator/health/readiness` (not just VM uptime), and graceful ALB deregistration delays so terminating instances don't drop in-flight requests."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|:---|:---|:---|
| **Stream Character Count** | *"Use `s.chars()` with `Collectors.groupingBy` and `counting()`."* | *"Notes `LinkedHashMap` for insertion order, `codePoints()` to avoid splitting UTF-16 emoji surrogate pairs, null guards, and `O(n)` / `O(k)` bounds."* |
| **Spring Security JWT** | *"Parse the token in a filter and set the user in `SecurityContext`."* | *"Configures stateless `SecurityFilterChain` (Spring Security 6 lambda DSL), enforces explicit alg allowlist (`RS256`/JWKS, blocking `alg: none`), handles `exp`/`iss`/`aud`, short-lived access + rotating refresh tokens, and revocation strategy."* |
| **Circular Dependency & Lifecycle** | *"Add `@Lazy` or switch to setter injection to fix startup failure."* | *"Explains Spring's 3-level singleton cache, why Boot 2.6+ disables cycles by default, when AOP proxies wrap during `postProcessAfterInitialization`, and refactors with shared collaborators or domain events."* |
| **`LazyInitializationException`** | *"Change fetch type to `EAGER` or keep OSIV enabled."* | *"Disables `spring.jpa.open-in-view=false`, uses DTO `record` projections or `JOIN FETCH` / `@EntityGraph`, and flags Hibernate's in-memory pagination trap (`HHH90003004`)."* |
| **Debugging Slow Prod API** | *"Check logs, add indexes, and increase memory or thread pool size."* | *"Runs a systematic funnel: Golden Signals → distributed trace span breakdown → `EXPLAIN (ANALYZE, BUFFERS)` + HikariCP pending counts → thread dumps / JFR flame graphs → K8s CPU throttling & HTTP keep-alive."* |
| **Spring Boot Actuator** | *"Expose `*` endpoints to monitor health and metrics."* | *"Separates liveness vs. readiness probe groups (avoiding DB-triggered restart storms), binds management to an internal port, restricts exposure (`health,info,prometheus`), and guards `/heapdump`."* |
| **Kafka vs. RabbitMQ** | *"Kafka is for streaming and RabbitMQ is for queues."* | *"Contrasts push/ephemeral smart-broker vs. pull/offset dumb-broker models, partition-scoped ordering, manual offset commits, idempotent consumers, and DLT poison-message isolation."* |
| **CI/CD & EC2 Auto Scaling** | *"Jenkins deploys to EC2; ASG scales when CPU hits 60%."* | *"Covers immutable SHA-tagged images, Testcontainers + SAST/SCA gates, expand-and-contract Flyway migrations, canary/blue-green rollbacks, `ELB` readiness checks, and downstream DB connection budgeting."* |
