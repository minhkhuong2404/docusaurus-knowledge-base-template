---
id: spring-beans-interview-questions
title: "Spring Beans Explained: Every Interview Question, From Zero"
description: "Comprehensive principal-level Q&A summary of 'Spring Beans Explained: Every Interview Question, From Zero' from GenZ Career."
tags:
  - spring
  - beans
  - lifecycle
  - interview-questions
---

# Spring Beans Explained: Every Interview Question, From Zero

This guide distills every interview question, scenario, and tricky follow-up from **Spring Beans Explained: Every Interview Question, From Zero** (Channel: GenZ Career, Duration: 33m) into a principal-engineer reference. Throughout, examples use a food delivery domain (`OrderController`, `OrderService`, `OrderRepository`, `EmailNotificationService`, `SmsClient`, `DeliveryZoneService`, `InvoiceBuilder`) and pair core Spring IoC semantics with JVM bytecode, proxy mechanics, Java Memory Model (JMM) visibility, and production failure modes.

| Section | Focus Area | Questions |
| :--- | :--- | :--- |
| **1. Bean Fundamentals & Stereotypes** | IoC container ownership, `@Component` vs. stereotypes, exception translation, MVC routing | Q1–Q5 |
| **2. Component Scanning & Startup Scenarios** | `@ComponentScan`, `@SpringBootApplication`, `basePackages` override trap, interface scanning | Q6–Q7 |
| **3. `@Bean`, Disambiguation & `@Configuration` Proxies** | Factory methods, `@Qualifier`/`@Primary`, Full vs. Lite mode CGLIB bytecode interception | Q8–Q12 |
| **4. Bean Lifecycle, Callbacks & Graceful Shutdown** | `@PostConstruct`, `@PreDestroy`, Jakarta migration, `BeanPostProcessor`, `SIGTERM` vs. `SIGKILL` | Q13–Q18 |
| **5. Bean Scopes & Scope-Mismatch Traps** | `singleton` vs. GoF, `prototype` leak hazards, `ObjectProvider`, `@Lookup`, `@RequestScope`/`@SessionScope` | Q19–Q24 |
| **6. Senior/Staff Interview Playbook** | 60-second framing, 5 classic interviewer traps & rebuttals, Mid vs. Principal cheat sheet | Playbook |

---

## 1. Bean Fundamentals & Stereotype Annotations

### Q1: What is a Spring Bean, and how does it differ from a regular Java object created with `new`?

A **Spring Bean** is any Java object instantiated, assembled (dependency-injected), lifecycle-managed, and stored inside a Spring IoC container (`ApplicationContext`, backed internally by `DefaultListableBeanFactory`). When your code executes `new OrderService(...)` directly outside container control, the JVM allocates memory on the Heap and initializes the object, but Spring has **zero visibility** into it: no dependency injection, no `BeanPostProcessor` lifecycle hooks, no `@Transactional` / `@Async` AOP proxying, and no destruction callbacks at shutdown.

**Under the hood:**
- `DefaultSingletonBeanRegistry` stores singleton beans in a hierarchy of maps—primarily `singletonObjects` (`ConcurrentHashMap<String, Object>`), `earlySingletonObjects`, and `singletonFactories` (the **three-level cache** used to resolve early references during initialization and AOP wrapping).
- **Safe publication under JMM:** Bean creation and registration occur under container synchronization (`synchronized (this.singletonObjects)` in `DefaultSingletonBeanRegistry.getSingleton`), establishing a **happens-before** edge so that all worker threads reading a singleton bean observe fully initialized `final` fields and injected references without stale CPU-cache reads.
- **Bytecode distinction:** Calling `new` emits raw `new` + `dup` + `invokespecial <init>` bytecode bound tightly to a concrete class; obtaining a bean from Spring resolves a `BeanDefinition` metadata graph (class name, scope, lazy flag, constructor arguments, init/destroy methods, proxy target) and returns either the raw instance or a generated proxy.

---

### Q2: What are the two primary ways to tell Spring to create and manage a bean?

In a food delivery application containing `OrderController`, `OrderService`, `OrderRepository`, and `EmailNotificationService`, you register beans in two ways:

1. **Class-level stereotype annotations (`@Component` and specializations):** Placed directly on classes you own so Spring discovers them via classpath scanning and instantiates them automatically.
2. **Method-level `@Bean` factory methods inside `@Configuration`:** Placed on methods that construct and return an instance explicitly—essential for third-party JAR classes you cannot modify or objects requiring conditional/programmatic setup.

```java
// 1. Class-level registration (classes you own)
@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final EmailNotificationService emailService;

    public OrderService(OrderRepository orderRepository,
                        EmailNotificationService emailService) {
        this.orderRepository = orderRepository;
        this.emailService = emailService;
    }
}

// 2. Method-level registration (third-party JAR classes or custom construction)
@Configuration
public class SmsConfig {
    @Bean
    public SmsClient smsClient(SmsProperties props) {
        return SmsClient.builder()
                .endpoint(props.endpoint())
                .apiKey(props.apiKey())
                .build();
    }
}
```

| Registration Style | Target | Discovery Mechanism | Primary Use Case |
| :--- | :--- | :--- | :--- |
| **`@Component` / Stereotypes** | Class you own | `@ComponentScan` bytecode metadata reading | Controllers, services, repositories, internal helpers |
| **`@Bean` in `@Configuration`** | Method returning object | `ConfigurationClassPostProcessor` invokes factory method | Third-party SDK clients, `ObjectMapper`, conditional factories |

---

### Q3: What are stereotype annotations (`@Component`, `@Service`, `@Repository`, `@Controller`, `@RestController`), and how are they defined?

Stereotype annotations communicate an architectural layer's role. Under the hood, `@Service`, `@Repository`, and `@Controller` are all **meta-annotated** with `@Component`. Spring's `ClassPathScanningCandidateComponentProvider` reads ASM bytecode metadata (not reflective classloading) to match any class carrying `@Component` directly or transitively.

- **`@Component`**: Generic managed component (helpers, validators, mappers that do not fit a standard tier).
- **`@Service`**: Business-logic tier (e.g., `OrderService`).
- **`@Repository`**: Data-access / persistence tier (e.g., `OrderRepository`).
- **`@Controller`**: Web MVC handler returning views (or response bodies when paired with `@ResponseBody`).
- **`@RestController`**: Composed meta-annotation combining `@Controller` + `@ResponseBody`, so return values pass directly through `HttpMessageConverter` (typically Jackson `ObjectMapper`) to serialize JSON over HTTP instead of resolving a view template.

```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Component // <-- Meta-annotation enabling component-scan discovery
public @interface Service {
    @AliasFor(annotation = Component.class)
    String value() default "";
}
```

**Principal note:** Because Spring inspects `.class` files using ASM `MetadataReaderFactory` during component scanning, it avoids eagerly loading non-candidate classes into **Metaspace**, keeping startup memory footprint and classloader overhead bounded.

---

### Q4: If `@Service`, `@Repository`, and `@Controller` are all `@Component`, are they functionally identical? What extra behavior does each add?

They are identical **only for bean registration**. Runtime behavior differs sharply across Spring's post-processors and handler mappings:

1. **`@Repository` — Persistence Exception Translation:**
   When a database operation violates a unique constraint on a B+Tree index or loses a TCP connection, vendors throw different exceptions (`SQLException` vendor code `1062` in MySQL, `ORA-00001` in Oracle, `23505` in PostgreSQL, or Hibernate's `ConstraintViolationException`). For classes marked `@Repository`, `PersistenceExceptionTranslationPostProcessor` wraps the bean in an AOP proxy with `PersistenceExceptionTranslationInterceptor`. It catches provider-specific exceptions and translates them via `SQLExceptionTranslator` into Spring's vendor-neutral `DataAccessException` hierarchy (e.g., `DuplicateKeyException` / `DataIntegrityViolationException`).
   - *Subtlety:* Spring Data JPA repositories inherit this behavior automatically through `SimpleJpaRepository` (which is annotated with `@Repository`) and repository proxy factories. Plain JDBC/EntityManager DAOs annotated only with `@Component` do **not** get exception translation!
2. **`@Controller` / `@RestController` — Web MVC Request Mapping:**
   `RequestMappingHandlerMapping.isHandler(Class<?>)` explicitly inspects classes for `@Controller` or `@RequestMapping` at the type level. If you annotate `OrderController` with `@Service` instead of `@Controller`, Spring still creates the bean, **but Spring MVC ignores its `@GetMapping` / `@PostMapping` methods**, returning HTTP `404 Not Found` at runtime with no startup error.
3. **`@Service` — Architectural Semantics & AOP Targeting:**
   Adds no specialized post-processor behavior today. Its value is code clarity and acting as a clean AspectJ pointcut anchor (e.g., `within(@org.springframework.stereotype.Service *)`) for metrics, tracing, or boundary enforcement (e.g., ArchUnit rules forbidding `@Controller` from calling `@Repository` directly).

| Annotation | Bean Created? | Extra Runtime Behavior | Consequence If Misplaced |
| :--- | :--- | :--- | :--- |
| **`@Component`** | Yes | None (baseline lifecycle & DI) | Misses exception translation & MVC routing |
| **`@Service`** | Yes | None today (semantic + AOP pointcut target) | Putting it on a controller causes HTTP `404` |
| **`@Repository`** | Yes | AOP persistence exception translation to `DataAccessException` | Putting it on non-DAO wastes a proxy wrapper |
| **`@Controller`** | Yes | Registered by `RequestMappingHandlerMapping` | Putting it on non-web bean pollutes handler scan |
| **`@RestController`** | Yes | `@Controller` + `@ResponseBody` (JSON/HTTP serialization) | Methods cannot return logical view names |

---

### Q5: Can you annotate every class with `@Component` and skip `@Service`, `@Repository`, and `@Controller`?

Technically, the container will instantiate and wire every class. In production, doing so causes three concrete failures:

1. **Loss of database portability & broken error contracts:** Custom DAOs leak raw `PersistenceException` or vendor `SQLException` instead of `DataIntegrityViolationException`, breaking `@ControllerAdvice` handlers and retry policies that classify transient vs. permanent `DataAccessException` subclasses.
2. **Dead HTTP endpoints:** Controllers annotated with `@Component` (without type-level `@RequestMapping`) are skipped by `RequestMappingHandlerMapping`, silently serving `404` responses.
3. **Degraded governance & observability:** Static architecture tests (ArchUnit), OpenTelemetry/Micrometer span tagging, and AOP pointcuts relying on layer stereotypes break down.

**Rule:** Always match the stereotype to the architectural role; reserve `@Component` for cross-cutting helpers, adapters, strategies, and validators.

---

## 2. Component Scanning & Startup Scenarios

### Q6: How does Spring discover annotated classes? Compare `@ComponentScan` in plain Spring vs. `@SpringBootApplication` in Spring Boot.

Spring discovers stereotype-annotated classes through **component scanning**:

- **Plain Spring Framework:** You explicitly annotate a configuration class (e.g., `AppConfig` in `com.genz.food`) with `@ComponentScan`.
- **Spring Boot:** `@SpringBootApplication` is a composed annotation combining `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`. Placing the main class at the root package (e.g., `com.genz.food`) eliminates boilerplate `AppConfig` classes.

**Default scanning rule (identical in both):** Starting from the **package of the annotated class**, Spring recursively scans that package and every subpackage (`com.genz.food`, `com.genz.food.order`, `com.genz.food.payment`, etc.) for `@Component`, `@Service`, `@Repository`, `@Controller`, `@RestController`, and `@Configuration`.

```java
// Spring Boot entry point placed at root package com.genz.food
package com.genz.food;

@SpringBootApplication
public class FoodDeliveryApplication {
    public static void main(String[] args) {
        SpringApplication.run(FoodDeliveryApplication.class, args);
    }
}
```

**Startup performance note:** Never place `@SpringBootApplication` or `@ComponentScan("com")` in a broad top-level package. Scanning thousands of third-party JAR classes inflates classpath I/O and ASM bytecode parsing during startup. In containerized platforms (Kubernetes/ECS) with tight startup probes, broad scans noticeably increase cold-start latency.

---

### Q7: Scenario — You put `@Service` on a class, yet startup fails with "bean of that type could not be found" (`NoSuchBeanDefinitionException`). What are the root causes and fixes?

There are two classic causes (plus one subtle override trap):

1. **Cause A: The class lives outside the scanned base package** (common with multi-module Maven/Gradle repos or a shared library package like `com.shared.notify`).
   - **Fix 1 (Preferred):** Move the class inside the root package (`com.genz.food.*`) so zero extra configuration is required.
   - **Fix 2 (Cross-team shared module):** Declare explicit packages in `@ComponentScan(basePackages = ...)` (plain Spring) or `@SpringBootApplication(scanBasePackages = ...)` (Spring Boot).
   - **Critical gotcha:** As soon as you specify `basePackages` or `scanBasePackages`, Spring **stops scanning the annotated class's own package automatically**. You must explicitly include both your main package and the external package!
2. **Cause B: `@Service` was placed on an interface instead of the implementing class.**
   - Spring cannot instantiate an interface (`NotificationService`) via reflection, so `ClassPathScanningCandidateComponentProvider.isCandidateComponent()` skips non-concrete types. Always place `@Service` on the concrete implementation class (`EmailNotificationService`).

```java
package com.genz.food;

// ✅ Explicitly retain main package when adding external shared packages
@SpringBootApplication(scanBasePackages = {
    "com.genz.food",
    "com.shared.notification"
})
public class FoodDeliveryApplication {
    public static void main(String[] args) {
        SpringApplication.run(FoodDeliveryApplication.class, args);
    }
}
```

**Other principal-level checks when diagnosing `NoSuchBeanDefinitionException`:**
- Conditional registration (`@Profile`, `@ConditionalOnProperty`, `@ConditionalOnMissingBean`) evaluated to `false`.
- A `type` mismatch with a JDK Dynamic Proxy (injecting the concrete class instead of the interface when `proxyTargetClass = false`).
- Multiple `ApplicationContext` hierarchies (e.g., parent root context vs. child DispatcherServlet context in legacy Spring MVC).

---

## 3. `@Bean`, Disambiguation & `@Configuration` Proxies

### Q8: Why does Spring provide `@Bean` when `@Component` exists? When should you use `@Bean`?

Use `@Bean` (inside a `@Configuration` class) in two primary situations:

1. **Third-party library classes you cannot modify:** A vendor SDK JAR gives you `SmsClient` (or Spring's `RestTemplate`, Jackson's `ObjectMapper`, HikariCP's `HikariDataSource`). Because you do not own its source code, you cannot add `@Component` to it.
2. **Programmatic or conditional instantiation logic:** Creating the object requires reading properties, initializing bounded pools/builders, or choosing between two implementations dynamically based on configuration.

```java
@Configuration
public class SmsConfig {

    @Bean
    public SmsClient smsClient(@Value("${sms.api-key}") String apiKey,
                               @Value("${sms.url}") String providerUrl) {
        return new SmsClient(providerUrl, apiKey);
    }
}
```

**Key defaults:**
- The **bean name** defaults to the **method name** (`smsClient`).
- The **default scope** is **singleton**—Spring invokes the factory method once and caches the returned instance in `singletonObjects`.
- Consumers inject it via constructor injection identically to any `@Component` bean.

---

### Q9: If you call `new SmsClient(...)` yourself inside a `@Bean` method, is the returned object really a Spring Bean?

**Yes.** What defines a Spring Bean is **who manages the object after creation**, not whether Spring invoked the constructor via reflection. Spring invokes the `@Bean` factory method, captures the returned reference, registers it in the `ApplicationContext`, applies `BeanPostProcessor` hooks (including `@PostConstruct` and AOP proxy wrapping), injects it into dependents, and invokes destruction callbacks on shutdown.

---

### Q10: What is the difference between `@Component` and `@Bean`?

| Dimension | `@Component` (and Stereotypes) | `@Bean` |
| :--- | :--- | :--- |
| **Placement** | Class level (`@Target(ElementType.TYPE)`) | Method level (`@Target(ElementType.METHOD)`) |
| **Instantiation** | Automatic by Spring via reflection & DI | Explicit Java factory code written by you |
| **Target Ownership** | Classes you own in your codebase | Third-party JAR classes or complex custom builders |
| **Decoupling** | Couples domain class to Spring annotation | Keeps POJO / domain class 100% framework-free |
| **Default Bean Name** | Lower-camel-case class name (`orderService`) | Method name (`smsClient`) |
| **Multiple Instances of Same Type** | Awkward (needs subclassing) | Trivial (declare two `@Bean` methods with distinct names) |

---

### Q11: What happens if you declare two `@Bean` methods returning the same type (e.g., two `SmsClient` beans for order updates and promotional offers)? How do you resolve it?

If two beans implement the same type and a consumer injects `SmsClient` by type without disambiguation, Spring fails fast at startup with `NoUniqueBeanDefinitionException`. Resolve the ambiguity using one of two annotations:

1. **`@Qualifier("beanName")` (Explicit, recommended for distinct roles):** Targets a specific bean by its method name (or custom `@Bean("...")` name).
2. **`@Primary` (Default fallback):** Marks one bean as the default choice whenever no `@Qualifier` is specified—useful when 90% of callers use the primary instance and 10% opt into the secondary with `@Qualifier`.

```java
@Configuration
public class SmsConfig {

    @Bean
    @Primary
    public SmsClient orderSmsClient(SmsProperties props) {
        return new SmsClient(props.orderUrl(), props.orderApiKey());
    }

    @Bean
    public SmsClient offerSmsClient(SmsProperties props) {
        return new SmsClient(props.offerUrl(), props.offerApiKey());
    }
}

@Service
public class PromotionService {
    private final SmsClient offerClient;

    public PromotionService(@Qualifier("offerSmsClient") SmsClient offerClient) {
        this.offerClient = offerClient;
    }
}
```

**Principal tip:** Avoid relying blindly on `@Primary` for multi-tenant or multi-datasource beans (e.g., read-replica vs. primary `DataSource`). Explicit `@Qualifier` names prevent silent misrouting bugs where a write accidentally hits a read replica or sends promotional SMS via the transactional OTP account.

---

### Q12: Can you put `@Bean` methods inside a `@Component` class instead of `@Configuration`? What is Full Mode vs. Lite Mode?

Yes, Spring will still register the returned objects as beans—**but there is a critical bytecode/proxy difference** when one `@Bean` method calls another `@Bean` method directly:

Consider `SmsConfig` defining `smsClient()` and `otpService()`, where `otpService()` calls `smsClient()`:

- **`@Configuration` (Full Mode, `proxyBeanMethods = true` default):**
  At startup, `ConfigurationClassPostProcessor` generates a **CGLIB subclass proxy** (class name like `SmsConfig$$SpringCGLIB$$0`) that overrides every `@Bean` method. When `otpService()` invokes `smsClient()`, the CGLIB `BeanMethodInterceptor` checks whether the caller is the currently creating bean method or another method. Because it is an **inter-bean reference**, the interceptor delegates to `beanFactory.getBean("smsClient")` instead of executing the method body again—returning the **exact same container-managed singleton**.
- **`@Component` (Lite Mode) or `@Configuration(proxyBeanMethods = false)`:**
  **No CGLIB subclass is generated.** Inside `otpService()`, calling `smsClient()` compiles to a plain JVM `invokevirtual` call on `this`. The method body runs a **second time**, executing `new SmsClient(...)` again and producing an **unmanaged duplicate instance** (no lifecycle callbacks, no AOP proxy, broken singleton, potentially duplicate connection pools!).

```java
// ✅ BEST PRACTICE: Method parameter injection works cleanly in BOTH Full and Lite mode!
@Configuration(proxyBeanMethods = false) // Faster startup, zero CGLIB overhead
public class SmsConfig {

    @Bean
    public SmsClient smsClient(SmsProperties props) {
        return new SmsClient(props.url(), props.apiKey());
    }

    @Bean
    public OtpService otpService(SmsClient smsClient) {
        // Spring injects the container-managed singleton directly; no direct method call
        return new OtpService(smsClient);
    }
}
```

| Mode | Proxy Generated? | Direct `smsClient()` Call Behavior | Startup / Memory Cost | Best Practice |
| :--- | :--- | :--- | :--- | :--- |
| **`@Configuration` (Full, default)** | Yes (`CGLIB` subclass) | Intercepted → returns container singleton | Slightly higher (bytecode generation + Metaspace) | Safe if legacy inter-bean calls exist |
| **`@Component` (Lite Mode)** | No | Plain JVM call → creates duplicate unmanaged object! | Lowest | Avoid for `@Bean` factories with dependencies |
| **`@Configuration(proxyBeanMethods = false)`** | No | Plain JVM call → avoid inter-bean calls | Lowest (used heavily by Spring Boot auto-configs) | **Recommended** with parameter injection |

**JVM constraint:** Because Full Mode uses CGLIB subclassing, `@Configuration` classes and `@Bean` methods cannot be `final` or `private` (unless `proxyBeanMethods = false`).

---

## 4. Bean Lifecycle, Callbacks & Graceful Shutdown

### Q13: Why shouldn't you load database data (e.g., delivery zones in `DeliveryZoneService`) inside the constructor, and what should you use instead?

In our food delivery app, `DeliveryZoneService` loads serviceable zones once into memory to avoid querying the database on every order:

- **With setter or field injection:** Spring calls the constructor **before** populating fields/setters. Accessing `zoneRepository` in the constructor throws a `NullPointerException`.
- **With constructor injection:** `zoneRepository` is non-null, so it compiles and runs—yet executing heavy database/network I/O in a constructor is an **anti-pattern**:
  - Constructors should establish object invariants quickly and predictably without external side effects.
  - Heavy I/O makes unit testing require live databases or mocks just to construct the object.
  - Lifecycle callbacks and bean post-processing haven't finished yet.

Use **`@PostConstruct`**, which Spring executes once **after** all dependencies are injected:

```java
@Service
public class DeliveryZoneService {
    private final ZoneRepository zoneRepository;
    private volatile Set<String> cachedZones = Set.of();

    public DeliveryZoneService(ZoneRepository zoneRepository) {
        this.zoneRepository = zoneRepository;
    }

    @PostConstruct
    void loadZones() {
        // Atomic immutable snapshot swap ensures lock-free reads + JMM visibility
        this.cachedZones = Set.copyOf(zoneRepository.findAllActiveZoneCodes());
    }

    public boolean isDeliverable(String zoneCode) {
        return cachedZones.contains(zoneCode);
    }
}
```

**Principal production caveats for `@PostConstruct`:**
1. **`@PostConstruct` runs BEFORE AOP proxy wrapping!** If you call a `@Transactional` or `@Async` method on `this` inside `@PostConstruct`, the proxy does **not** exist yet, so the transaction or async boundary is silently skipped. Use `ApplicationListener<ApplicationReadyEvent>` (or delegate to another already-proxied bean) if you need AOP/transactional behavior on startup.
2. **Startup blocking & cascading restarts:** If `zoneRepository` hangs or fails at boot, `@PostConstruct` aborts container startup (or trips Kubernetes `startupProbe`). For large caches, consider lazy/async warmup or serving stale-from-local-snapshot until DB readiness completes.
3. **JMM safety:** Storing the result in a `volatile` field holding an immutable `Set.copyOf(...)` guarantees safe publication across HTTP worker threads with zero lock contention.

---

### Q14: How do you flush buffered state (e.g., pending SMS batches) on shutdown? What changed for `@PostConstruct` and `@PreDestroy` in Spring 6 / Spring Boot 3?

To flush buffered messages before the JVM exits, annotate a cleanup method with **`@PreDestroy`**:

```java
@Service
public class SmsNotificationService {
    private final SmsClient smsClient;
    private final ConcurrentLinkedQueue<SmsMessage> buffer = new ConcurrentLinkedQueue<>();

    public SmsNotificationService(SmsClient smsClient) {
        this.smsClient = smsClient;
    }

    @PreDestroy
    void flushPendingMessages() {
        List<SmsMessage> batch = new ArrayList<>();
        SmsMessage msg;
        while ((msg = buffer.poll()) != null) {
            batch.add(msg);
        }
        if (!batch.isEmpty()) {
            smsClient.sendBatch(batch);
        }
    }
}
```

**Important Spring 6 / Spring Boot 3 migration:** `@PostConstruct` and `@PreDestroy` are **Jakarta EE annotations, not Spring annotations**. During the Java EE → Jakarta EE namespace shift:
- **Spring 5 / Spring Boot 2:** `javax.annotation.PostConstruct` / `javax.annotation.PreDestroy`
- **Spring 6 / Spring Boot 3:** `jakarta.annotation.PostConstruct` / `jakarta.annotation.PreDestroy`

When upgrading legacy services, stale `javax.annotation` imports cause compile failures (or silently fail to trigger callbacks if an old JAR stays on the classpath).

---

### Q15: What are the three ways to define initialization and destruction callbacks, and in what exact order do they execute?

If a single bean implements all three mechanisms, Spring invokes them strictly in this order:

| Phase | 1st (Annotation) | 2nd (Interface) | 3rd (`@Bean` Attribute) |
| :--- | :--- | :--- | :--- |
| **Initialization** | `@PostConstruct` | `InitializingBean.afterPropertiesSet()` | `@Bean(initMethod = "init")` |
| **Destruction** | `@PreDestroy` | `DisposableBean.destroy()` | `@Bean(destroyMethod = "close")` |

**When to use which:**
- **`@PostConstruct` / `@PreDestroy` (Default for your classes):** Standard Jakarta annotations; keeps domain classes decoupled from Spring framework interfaces.
- **`@Bean(initMethod = ..., destroyMethod = ...)` (Third-party JAR classes):** Use for classes like `SmsClient` or `HikariDataSource` whose source code you cannot annotate. (Bonus: Spring auto-infers public `close()` or `shutdown()` methods on `@Bean` return types unless you pass `destroyMethod = ""`!)
- **`InitializingBean` / `DisposableBean` (Rarely used):** Tightly couples classes to Spring; mostly seen inside Spring infrastructure code itself.

---

### Q16: What is a `BeanPostProcessor`, and how does Spring use it for `@PostConstruct` and `@Transactional` proxies?

A **`BeanPostProcessor` (BPP)** is an extension-point bean inside Spring that intercepts **every other bean** in the container twice around initialization:

1. **`postProcessBeforeInitialization(Object bean, String beanName)`** — runs *before* `InitializingBean` and `initMethod`. `CommonAnnotationBeanPostProcessor` hooks in here to execute **`@PostConstruct`**.
2. **`postProcessAfterInitialization(Object bean, String beanName)`** — runs *after* `initMethod`. `AbstractAutoProxyCreator` hooks in here to check AOP advisors (`@Transactional`, `@Async`, `@Cacheable`, `@Retryable`, `@Repository` exception translation) and return a **JDK Dynamic Proxy** or **CGLIB subclass proxy** wrapping the original bean.

```java
public interface BeanPostProcessor {
    @Nullable
    default Object postProcessBeforeInitialization(Object bean, String beanName) {
        return bean;
    }

    @Nullable
    default Object postProcessAfterInitialization(Object bean, String beanName) {
        return bean;
    }
}
```

**Why this matters in interviews:** Whenever an interviewer asks *"How does Spring magically implement `@Autowired`, `@Value`, `@PostConstruct`, `@Transactional`, or `@Async`?"*, the engine answer is a specialized `BeanPostProcessor` (`AutowiredAnnotationBeanPostProcessor`, `CommonAnnotationBeanPostProcessor`, `AnnotationAwareAspectJAutoProxyCreator`). Note also a subtle gotcha: declaring a custom `BeanPostProcessor` causes Spring to instantiate it very early, so injecting normal `@Service` beans into a BPP can accidentally trigger premature initialization and **bypass AOP proxying** for those injected beans!

---

### Q17: Walk through the complete Spring Bean lifecycle step by step.

```text
1. Instantiation & Dependency Injection (Constructor → Setter / Field population)
        │
        ▼
2. Aware Interfaces + Before-Init BPP (BeanNameAware, ApplicationContextAware → @PostConstruct)
        │
        ▼
3. Initialization Callbacks (InitializingBean.afterPropertiesSet() → @Bean(initMethod))
        │
        ▼
4. After-Init BPP (AOP proxy wrapping for @Transactional, @Async, @Repository, etc.)
        │
        ▼
5. In-Service / Usage (Stored in singletonObjects cache; served to application threads)
        │
        ▼
6. Destruction at Shutdown (@PreDestroy → DisposableBean.destroy() → @Bean(destroyMethod))
```

*(Step 2 & Step 3 correspond to initialization; Step 4 executes post-initialization proxy wrapping before the bean enters service.)*

| Lifecycle Stage | Internal Spring Component | Production Significance |
| :--- | :--- | :--- |
| **1. Instantiation & DI** | `AbstractAutowireCapableBeanFactory.createBeanInstance()` & `populateBean()` | Prefer constructor injection for `final` fields and immutable wiring |
| **2. Before-Init BPP** | `CommonAnnotationBeanPostProcessor` | Executes `@PostConstruct`; AOP proxy does **not** exist yet |
| **3. Init Callbacks** | `invokeInitMethods()` | Calls `afterPropertiesSet()`, then custom `initMethod` |
| **4. After-Init BPP** | `AbstractAutoProxyCreator` | Wraps bean in JDK/CGLIB proxy; returns proxy reference to container |
| **5. Usage** | `DefaultSingletonBeanRegistry.singletonObjects` | Must be stateless / thread-safe for singleton scope |
| **6. Destruction** | `DisposableBeanAdapter.destroy()` | Triggered only on graceful context close; skipped for `prototype` beans |

---

### Q18: Scenario — In production, `@PreDestroy` sometimes never executes and pending SMS messages are lost. Why, and how do you fix it?

Whether `@PreDestroy` executes depends on **how the OS/orchestrator terminates the JVM**:

| Termination Event | Signal / Mechanism | Runs `@PreDestroy`? | Root Cause |
| :--- | :--- | :--- | :--- |
| **Graceful stop / Kubernetes rollout** | `SIGTERM` (`kill -15`) | Yes (if within grace window) | JVM triggers registered shutdown hook (`registerShutdownHook()` in plain Spring; automatic in Boot) |
| **Force kill** | `SIGKILL` (`kill -9`) | **No** | Kernel terminates process immediately; uncatchable signal |
| **Hard crash / power loss** | Hardware / kernel fault | **No** | Process vanishes without running user-space code |
| **Container memory limit exceeded** | Kernel OOM Killer (`OOMKilled`) | **No** | Kernel sends `SIGKILL` to reclaim pages |
| **Slow shutdown past grace period** | `SIGTERM` → timeout → `SIGKILL` | **Partially / No** | Kubernetes default `terminationGracePeriodSeconds` is **30s** |

**Principal-grade architecture fixes:**
1. **Never rely solely on in-memory buffers + `@PreDestroy` for durable business events.** Persist outbound notifications atomically using the **Transactional Outbox pattern** (business row + `outbox` row written in the same local ACID transaction) and relay asynchronously via Debezium CDC / Kafka / SQS. Under CAP/PACELC trade-offs, durability beats pure in-memory batching latency.
2. **Coordinate graceful HTTP draining:** Configure `server.shutdown=graceful`, `spring.lifecycle.timeout-per-shutdown-phase=20s`, and align Kubernetes `terminationGracePeriodSeconds` (e.g., `45s`) strictly greater than Spring's shutdown phase + any `preStop` sleep hook (`5–10s`) used for kube-proxy endpoint removal.
3. **Keep `@PreDestroy` fast and idempotent:** Flush only what can finish reliably inside the grace window; avoid blocking unboundedly on degraded external APIs (apply explicit HTTP connect/read timeouts).

---

## 5. Bean Scopes & Scope-Mismatch Traps

### Q19: What are the Spring Bean scopes, how many instances does each create, and why must singletons be stateless?

**Bean scope** defines how many instances Spring creates and how long each lives:

| Scope | Instances Created | Lifecycle / Storage | Typical Use Case | Startup Creation |
| :--- | :--- | :--- | :--- | :--- |
| **`singleton`** *(default)* | 1 per bean definition per `ApplicationContext` | Container lifetime (`singletonObjects`) | Stateless `@Service`, `@Repository`, `@Controller`, `ObjectMapper` | Eager *(unless `@Lazy`)* |
| **`prototype`** | New instance on every `getBean()` / lookup | Created & handed off; untracked afterward | Stateful builders needing injected beans (`InvoiceBuilder`) | Lazy |
| **`request`** *(web)* | 1 per HTTP request | Bound to `ServletRequestAttributes` (`ThreadLocal`) | `RequestContext` (trace ID, tenant ID, user metadata) | Lazy |
| **`session`** *(web)* | 1 per HTTP session | Bound to `HttpSession` | Server-side shopping cart *(use with care in K8s)* | Lazy |
| **`application`** *(web)* | 1 per `ServletContext` | Shared across contexts in one servlet container | Servlet-wide shared state | Lazy |

**Why singletons must be stateless:** Tomcat/Netty serves hundreds of concurrent requests simultaneously against the **same** `OrderService` instance. If `OrderService` stores mutable request data (`private Order currentOrder;`) in an instance field, Thread A and Thread B overwrite each other's state—causing silent data corruption and cross-user PII leaks (no lock or `synchronized` fixes this architecture cleanly because serializing requests destroys throughput). Keep per-request state strictly in **local method variables** (thread stack frames) or immutable `record` parameters.

---

### Q20: Is a Spring `singleton` bean the same as the Gang of Four (GoF) Singleton design pattern?

**No.** Interviewers love testing this distinction:

| Dimension | GoF Singleton Design Pattern | Spring `singleton` Scope |
| :--- | :--- | :--- |
| **Uniqueness Boundary** | 1 instance per **ClassLoader** (typically per JVM) | 1 instance per **bean definition per `ApplicationContext`** |
| **Enforcement Mechanism** | `private` constructor + `static getInstance()` | Container registry map (`singletonObjects`) |
| **Calling `new`** | Prevented at compile time | Still allowed — `OrderService` is a normal class with a public constructor |
| **Two Bean Definitions of Same Class** | Impossible | Supported — two `@Bean` methods returning `SmsClient` produce 2 distinct singleton instances |
| **Two `ApplicationContext`s in One JVM** | Still 1 shared instance | 2 separate instances (one per container) |
| **Testability** | Poor (global mutable state across tests) | High (easy constructor injection / mocking) |

---

### Q21: How does `prototype` scope behave at startup and shutdown? What resource-leak hazard does it introduce?

Two critical behavioral differences separate `prototype` from `singleton`:

1. **Lazy creation:** Spring does **not** instantiate prototype beans during container startup. An instance is created only when explicitly requested.
2. **No destruction callbacks (`@PreDestroy` / `destroy()` never run!):** Spring executes instantiation → DI → `@PostConstruct` → hands the reference to the caller → **and immediately forgets about it**.
   - *Why?* If the container retained strong references to every prototype instance to call `@PreDestroy` at shutdown, a long-running service creating thousands of prototypes per second would retain every instance in the Heap until `OutOfMemoryError: Java heap space`.
   - *Consequence:* If a prototype bean holds native/OS resources (JDBC `Connection`, file handle, socket, thread pool), **you must close it explicitly**—prefer implementing `AutoCloseable` with `try-with-resources`.

```java
try (var session = sessionProvider.getObject()) {
    session.executeWork();
} // Guaranteed close() even on exceptions — never wait for Spring @PreDestroy!
```

---

### Q22: Scenario — What happens when you inject a `prototype` bean (`InvoiceBuilder`) into a `singleton` bean (`OrderService`)? How do you fix it?

**The trap:** `OrderService` is a singleton, so Spring runs its constructor **once at startup**. At that exact moment, Spring resolves `InvoiceBuilder` once, passes that single instance into `OrderService`, and never asks the container again. Even though `InvoiceBuilder` is marked `@Scope("prototype")`, **every order shares the exact same `InvoiceBuilder`**, causing Order B's invoice to include Order A's line items and creating concurrent mutation races!

**Fix 1 (Recommended): `ObjectProvider<T>`**
Inject `ObjectProvider<InvoiceBuilder>` and call `getObject()` on every `placeOrder()` invocation so Spring queries the `BeanFactory` each time:

```java
@Service
@Scope("prototype")
public class InvoiceBuilder {
    private final TaxService taxService;
    private final List<LineItem> items = new ArrayList<>();

    public InvoiceBuilder(TaxService taxService) {
        this.taxService = taxService;
    }

    public InvoiceBuilder addItem(LineItem item) {
        items.add(item);
        return this;
    }

    public Invoice build() {
        BigDecimal tax = taxService.calculateGst(items);
        return new Invoice(List.copyOf(items), tax);
    }
}

@Service
public class OrderService {
    private final ObjectProvider<InvoiceBuilder> invoiceBuilderProvider;

    public OrderService(ObjectProvider<InvoiceBuilder> invoiceBuilderProvider) {
        this.invoiceBuilderProvider = invoiceBuilderProvider;
    }

    public Invoice placeOrder(List<LineItem> items) {
        InvoiceBuilder builder = invoiceBuilderProvider.getObject(); // Fresh instance per call
        items.forEach(builder::addItem);
        return builder.build();
    }
}
```

**Fix 2: `@Lookup` Method Injection**
Declare a lookup method annotated with `@Lookup`. Spring generates a **CGLIB subclass** of `OrderService` overriding `newInvoiceBuilder()` to call `beanFactory.getBean(InvoiceBuilder.class)` dynamically on every invocation:

```java
@Service
public class OrderService {

    public Invoice placeOrder(List<LineItem> items) {
        InvoiceBuilder builder = newInvoiceBuilder(); // Intercepted by CGLIB subclass
        items.forEach(builder::addItem);
        return builder.build();
    }

    @Lookup
    protected InvoiceBuilder newInvoiceBuilder() {
        return null; // Overridden by Spring CGLIB subclass at runtime
    }
}
```

| Solution | Proxy Overhead | Works with `final` Classes? | Unit Testing | Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| **`ObjectProvider<T>`** | None (lightweight lookup handle) | Yes | Easy (mock or lambda) | **Preferred** in modern Spring |
| **`@Lookup`** | Yes (CGLIB subclass of singleton) | No (cannot be `final`/`private`) | Awkward (needs subclass/Spring context) | Useful for legacy XML/abstract classes |
| **Scoped Proxy (`TARGET_CLASS`)** | High (creates new target per method call!) | No | Easy | **Dangerous trap** for stateful builders (`addItem()` and `build()` would hit *different* instances!) |

---

### Q23: Follow-up — Why make `InvoiceBuilder` a prototype Spring bean at all instead of calling `new InvoiceBuilder()` inside `placeOrder()`?

This is a sharp senior-level question. **If `InvoiceBuilder` has no Spring-managed dependencies, calling `new InvoiceBuilder()` directly is strictly better:** zero `BeanFactory` lookup overhead, zero reflection/proxy cost, zero risk of accidental singleton capture, and trivial unit testing.

Make `InvoiceBuilder` a `prototype` bean **only** when it genuinely requires Spring-managed dependencies (like `TaxService`) or AOP/lifecycle infrastructure. Even then, a principal engineer often prefers keeping builders as **pure domain objects** and passing the dependency from the singleton service:

```java
// Often cleaner than prototype scope: zero IoC coupling, pure JVM allocation on TLAB
public Invoice placeOrder(List<LineItem> items) {
    return new InvoiceBuilder(taxService) // taxService injected into singleton OrderService
            .addAll(items)
            .build();
}
```

---

### Q24: Scenario — What happens when you inject a `request`-scoped (`RequestContext`) or `session`-scoped (`ShoppingCart`) bean into a `singleton` bean (`OrderService`)?

**Without a proxy:** Using bare `@Scope("request")` or `@Scope("session")` causes the application to **fail at startup** (`ScopeNotActiveException: Error creating bean with name 'requestContext': Scope 'request' is not active for the current thread`). `OrderService` is instantiated during container bootstrap when **no HTTP request or session exists**.

**The fix — Scoped Proxy (`@RequestScope` / `@SessionScope`):**
`@RequestScope` and `@SessionScope` are composed annotations that automatically set `proxyMode = ScopedProxyMode.TARGET_CLASS`:

```java
@Component
@RequestScope // Equivalent to @Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)
public class RequestContext {
    private String requestId;
    private String userId;

    public String getRequestId() { return requestId; }
    public String getUserId() { return userId; }
    public void init(String requestId, String userId) {
        this.requestId = requestId;
        this.userId = userId;
    }
}
```

**How it works under the hood:**
1. At startup, Spring injects a lightweight **CGLIB scoped proxy** into `OrderService`'s single field instead of a real `RequestContext`.
2. When an HTTP thread invokes `requestContext.getUserId()`, the proxy reads `RequestContextHolder.currentRequestAttributes()` (backed by a **`ThreadLocal`** bound to that Servlet worker thread).
3. It fetches or creates the `RequestContext` attribute stored on that request's `HttpServletRequest` (or `HttpSession` for `@SessionScope`) and delegates the method call.
4. When the HTTP request finishes, Spring MVC's `RequestContextFilter` clears the `ThreadLocal` and triggers request-scope destruction callbacks.

**Two critical production gotchas:**
1. **Async / background thread failure:** Passing a `@RequestScope` or `@SessionScope` proxy into `@Async`, `CompletableFuture.supplyAsync()`, a bounded `ThreadPoolExecutor`, or `@Scheduled` fails at runtime with `IllegalStateException: No thread-bound request found` because `RequestContextHolder` is `ThreadLocal`-bound to the original HTTP thread. Extract immutable values into a Java `record` (`record UserTrace(String userId, String requestId) {}`) **before** dispatching across thread boundaries!
2. **Horizontal scaling & `@SessionScope`:** In-memory `HttpSession` state pins users to a single pod (requiring sticky sessions and losing carts on pod restart). For stateless Kubernetes deployments, either externalize sessions via **Spring Session + Redis** or persist carts directly in a database/cache keyed by user/session ID.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Spring Beans Lifecycle & Scopes Interviews

When Tier-1 interviewers probe Spring Beans, they are not checking whether you memorized annotation names. They want to know whether you understand **proxy bytecode, container thread-safety, JVM memory leaks, and graceful shutdown failure modes under production traffic**.

### 1. The Four-Step "Senior Framing" Strategy

Before writing annotations or reciting lifecycle steps, anchor your answer in the first 60 seconds:

1. **State the Core Physical Invariant:**
   * *"A Spring singleton guarantees one instance per bean definition per `ApplicationContext`—not per JVM—and its thread-safety relies entirely on statelessness plus container safe publication (`happens-before` via synchronized singleton registration)."*
2. **Quantify the Hardware / Capacity Physics:**
   * *"Component scanning reads ASM `.class` bytecode to avoid eager Metaspace classloading, CGLIB proxies add class-generation and indirect dispatch overhead, and `@PostConstruct` startup work directly extends Kubernetes cold-start latency—while unbounded prototype retention would exhaust Heap (`OOM`)."*
3. **Highlight Partial Degradation & Failure Boundaries:**
   * *"Proxies break on `self-invocation` and `final`/`private` methods, `@PreDestroy` never runs on `SIGKILL`/`OOMKilled` or past Kubernetes' 30s grace window, and `ThreadLocal`-backed `@RequestScope` proxies blow up across `@Async` thread boundaries."*
4. **Address Day-2 Operations & Observability:**
   * *"Pair `server.shutdown=graceful` with aligned Kubernetes `terminationGracePeriodSeconds` and `preStop` hooks, persist critical outbound batches via the Transactional Outbox instead of in-memory `@PreDestroy` queues, and monitor startup duration via Spring Boot `ApplicationStartup` metrics."*

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We declared `@Bean` methods inside `@Component` instead of `@Configuration`, and the app starts fine—so there's no difference, right?"
* **Junior/Mid Answer:** *"Yes, both register beans in the `ApplicationContext`, so `@Component` works just fine."*
* **Principal Rebuttal:**
  > *"Wrong—that triggers **Lite Mode**. With `@Configuration(proxyBeanMethods = true)`, Spring wraps the class in a CGLIB subclass (`$$SpringCGLIB$$`) that intercepts inter-bean method calls and resolves the singleton from the `BeanFactory`. Inside `@Component`, no proxy exists, so calling `smsClient()` from `otpService()` emits a plain JVM `invokevirtual`, allocating an unmanaged duplicate object—potentially spinning up duplicate HTTP/HikariCP connection pools that never get closed on shutdown. The cleanest fix is **parameter injection** with `@Configuration(proxyBeanMethods = false)`, which avoids duplicate instances and eliminates CGLIB startup overhead."*

#### Trap 2: "Can't we just put `@Transactional` on a helper method and call it inside `@PostConstruct` to seed our database cache safely?"
* **Junior/Mid Answer:** *"Yes, `@PostConstruct` runs after dependency injection, so all Spring features like `@Transactional` work inside it."*
* **Principal Rebuttal:**
  > *"No—two separate mechanisms break that. First, `CommonAnnotationBeanPostProcessor` runs `@PostConstruct` during `postProcessBeforeInitialization`, **before** `AbstractAutoProxyCreator` wraps the bean in a `@Transactional` proxy during `postProcessAfterInitialization`. Second, even afterward, calling `this.seed()` is a self-invocation that bypasses the proxy completely. Move transactional startup work to an `ApplicationListener<ApplicationReadyEvent>` calling a separate collaborator bean—and ensure you guard against multi-pod startup races and HikariCP pool saturation."*

#### Trap 3: "If we set `server.shutdown=graceful` and flush our SMS batch list in `@PreDestroy`, we'll never lose a notification during deployments, right?"
* **Junior/Mid Answer:** *"Yes, Spring automatically invokes `@PreDestroy` before exiting, so every buffered SMS gets flushed."*
* **Principal Rebuttal:**
  > *"`@PreDestroy` only executes on catchable `SIGTERM` and only if cleanup finishes within Kubernetes' `terminationGracePeriodSeconds` (default **30s**). If the kubelet hits timeout, if a node crashes, or if the Linux OOM-killer terminates the container (`OOMKilled`), the process receives uncatchable `SIGKILL` (`kill -9`) and every in-memory SMS is permanently lost. Never store durable business side effects solely in JVM memory; use the **Transactional Outbox** pattern committed in the same local DB transaction and drained asynchronously to Kafka/SQS."*

#### Trap 4: "We fixed injecting a `prototype` `InvoiceBuilder` into singleton `OrderService` by adding `proxyMode = ScopedProxyMode.TARGET_CLASS`—problem solved?"
* **Junior/Mid Answer:** *"Yes, scoped proxies make injecting shorter-lived beans into singletons work automatically."*
* **Principal Rebuttal:**
  > *"Scoped proxies work for `request` and `session` scopes because those share one instance per HTTP request/session, **but they are catastrophic for stateful `prototype` beans**. Every single method call (`builder.addItem(a)`, `builder.addItem(b)`, `builder.build()`) goes through the proxy and asks the `BeanFactory` for a **brand-new** `InvoiceBuilder`, silently discarding every previous line item! Use `ObjectProvider<InvoiceBuilder>.getObject()` once per order—or better yet, keep `InvoiceBuilder` as a plain POJO created with `new InvoiceBuilder(taxService)`."*

#### Trap 5: "We use `@RequestScope` for `RequestContext`, and we pass it into a `CompletableFuture.supplyAsync()` task to speed up checkout. Isn't the proxy thread-safe?"
* **Junior/Mid Answer:** *"Yes, the proxy dynamically fetches the right user's `RequestContext` whenever any thread calls a getter."*
* **Principal Rebuttal:**
  > *"No—the scoped proxy looks up the active request via `RequestContextHolder`, which is backed by a **`ThreadLocal`** attached strictly to the Tomcat/Servlet worker thread. Once execution hops onto `ForkJoinPool.commonPool()` (or a custom bounded executor), that thread has no bound `RequestAttributes`, crashing at runtime with `IllegalStateException: No thread-bound request found`. Snapshot immutable request metadata into a Java `record` on the HTTP thread before crossing any async boundary—and never run blocking I/O on `ForkJoinPool.commonPool()`."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`@Repository` vs. `@Component`** | *"`@Repository` is just a label for DAO classes."* | *"`PersistenceExceptionTranslationPostProcessor` wraps `@Repository` in an AOP proxy translating vendor SQL/Hibernate errors into Spring's unified `DataAccessException` hierarchy."* |
| **`@Configuration` vs. `@Component` for `@Bean`** | *"They both create beans the same way."* | *"Explains Full Mode CGLIB subclass interception vs. Lite Mode `invokevirtual` duplicate allocations, and recommends `proxyBeanMethods = false` with parameter injection."* |
| **`@PostConstruct` Timing** | *"Runs after the bean is completely ready with proxies."* | *"Executes inside `postProcessBeforeInitialization`—before AOP proxy wrapping in `postProcessAfterInitialization`. Uses `ApplicationReadyEvent` for proxied/transactional boot work."* |
| **Graceful Shutdown & `@PreDestroy`** | *"Spring calls `@PreDestroy` whenever the app stops."* | *"Distinguishes `SIGTERM` vs. `SIGKILL`/`OOMKilled` and K8s 30s grace window; pairs `server.shutdown=graceful` with durable Transactional Outbox instead of in-memory buffers."* |
| **Singleton Scope Semantics** | *"Spring singleton is the GoF Singleton pattern."* | *"One instance per bean definition per `ApplicationContext` (not per JVM/ClassLoader); relies on statelessness and synchronized container safe publication (`happens-before`)."* |
| **Prototype-in-Singleton Trap** | *"Use `@Scope('prototype')` or a scoped proxy."* | *"Avoids scoped proxy trap on stateful builders; injects `ObjectProvider<T>`, uses `@Lookup` (noting CGLIB cost), or eliminates the bean entirely with `new` when no DI is needed."* |
| **Request/Session Scope in Async** | *"Inject `@RequestScope` proxy and pass it everywhere."* | *"Knows `RequestContextHolder` is `ThreadLocal`-bound; snapshots immutable `record` values before async handoff and avoids in-memory `@SessionScope` in stateless K8s."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Spring Framework Interview Questions](/technical-knowledge/spring/spring-interview-questions)
- [Spring Framework Deep Dive](/technical-knowledge/spring/spring-framework-deep-dive)
- [Spring Boot Internals](/technical-knowledge/spring/spring-boot-internals)
