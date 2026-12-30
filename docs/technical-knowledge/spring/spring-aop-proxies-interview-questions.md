---
id: spring-aop-proxies-interview-questions
title: "Spring AOP & Proxies From Zero | How the Proxy Really Works"
description: "Comprehensive principal-level Q&A summary of 'Spring AOP & Proxies From Zero | How the Proxy Really Works' from GenZ Career."
tags:
  - spring
  - aop
  - cglib
  - proxies
  - interview-questions
---

# Spring AOP & Proxies From Zero | How the Proxy Really Works

This guide is a comprehensive, principal-engineer-grade breakdown of every interview question, production scenario, coding pitfall, and under-the-hood proxy mechanism covered in **Spring AOP & Proxies From Zero | How the Proxy Really Works** by GenZ Career (Duration: 22m). Every answer elevates the core interview concepts into JVM bytecode, `BeanPostProcessor` lifecycle mechanics, JDK Dynamic Proxy vs. CGLIB internals, transaction/connection-pool interaction, and production-safe Java 21 patterns.

| Section | Topic | Questions Covered | Core Principal Takeaway |
| :--- | :--- | :--- | :--- |
| **1** | AOP Fundamentals & Core Concepts | Q1–Q3 | Cross-cutting separation, 5 AOP terms, and Spring AOP vs. AspectJ join points |
| **2** | Advice Types, Pointcuts & Configuration | Q4–Q6 | 5 advice semantics, `@Around` failure modes, `execution()` vs. `@annotation()` |
| **3** | Under-the-Hood Proxy Mechanics | Q7–Q9 | `BeanPostProcessor` wrapping, selective proxying, JDK Dynamic Proxy vs. CGLIB |
| **4** | Proxy Traps, Self-Invocation & `@Configuration` | Q10–Q12 | Self-invocation (`this`), 1-object vs. 2-object proxies, `private`/`final`/`new` limits |
| **5** | Production Debugging & Aspect Ordering | Q13–Q14 | 4-step silent-aspect triage, `@Order` onion model, `@Transactional` precedence |

---

## 1. AOP Fundamentals & Core Concepts

### Q1: Why does Spring use proxies everywhere, and what problem does AOP solve?

Proxies are Spring's primary mechanism for **transparently attaching runtime behavior** to managed beans without altering caller code or polluting business logic. You encounter them across the entire framework:

- `@Configuration` classes (enforcing singleton semantics for inter-`@Bean` method calls).
- Request-, session-, or websocket-scoped beans injected into singleton controllers (scoped proxies delegate per-thread to the active request's instance).
- `@Transactional`, `@Async`, `@Cacheable`, `@Validated`, and `@Repository` exception translation.
- Custom aspects built with **Spring AOP** (the single biggest driver of proxy creation).

#### The Cross-Cutting Problem (Food Delivery Scenario)

Suppose a food delivery platform sees order latency spikes, and your team lead asks you to log execution time for `OrderService.placeOrder()`, `PaymentService.pay()`, and `SmsNotificationService.sendSms()`.

With the naive approach, you copy `long start = System.nanoTime(); ... long end = System.nanoTime();` into every method. Three failure modes appear immediately:

1. **Change amplification**: Duplicating timing logic across 50+ methods means adding a single field (such as method name, correlation ID, or Micrometer timer tag) forces edits across 50 methods.
2. **Cognitive pollution**: Core domain invariants in `placeOrder()` (inventory checks, pricing, idempotency) get buried under infrastructure boilerplate.
3. **Silent blind spots**: When a new developer adds a service method and forgets the timing snippet, latency regressions in that method become invisible in production.

Logging, execution timing, security checks, auditing, transaction boundaries, and caching are **cross-cutting concerns**—they span multiple layers and classes without belonging to any single domain aggregate. **Aspect-Oriented Programming (AOP)** isolates each concern in one dedicated module and instructs Spring to weave it around matching methods declaratively.

| Dimension | Copy-Paste Infrastructure Code | Spring AOP Aspect |
| :--- | :--- | :--- |
| **Single Source of Truth** | Duplicated across N methods | Defined once inside an `@Aspect` bean |
| **Domain Readability** | Mixed with timing/logging/auth code | Business methods remain pure domain logic |
| **Coverage Enforcement** | Manual; new methods silently missed | Automatic for any method matching the pointcut |
| **Runtime Flexibility** | Requires modifying every caller | Toggle via `@ConditionalOnProperty`, profile, or annotation |
| **Hidden Control Flow Cost** | Explicit, trivial stack traces | Implicit proxy hop; requires strict discipline and tooling |

```java
package com.example.food.service;

import java.math.BigDecimal;

public record OrderRequest(String orderId, String userId, BigDecimal amount) {}
public record OrderResult(String orderId, String status) {}

public class OrderService {

    // Pure business logic — zero timing, logging, or transaction boilerplate
    public OrderResult placeOrder(OrderRequest request) {
        // Validate inventory, persist order, schedule dispatch
        return new OrderResult(request.orderId(), "CONFIRMED");
    }
}
```

> **Production gotcha (clock choice):** Never measure elapsed duration with `System.currentTimeMillis()`. Wall-clock time is non-monotonic and jumps backward/forward during NTP corrections. Always use `System.nanoTime()` (monotonic clock) or Micrometer `Timer.Sample`.

---

### Q2: What is Spring AOP, and what are its five core terms?

**Spring AOP** is a proxy-based, runtime aspect framework that separates cross-cutting logic from business beans and applies it selectively to bean method executions. Interviewers almost always ask you to map an example class onto the **five canonical AOP terms**:

1. **Aspect**: The modular class encapsulating one cross-cutting concern (e.g., `ExecutionTimeAspect` for timing, `SecurityAspect` for authorization). Annotated with both `@Aspect` and `@Component` (or declared via `@Bean`).
2. **Advice**: The action (method) executed by the aspect **plus when** it executes (`@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`).
3. **Pointcut**: The predicate expression selecting *which* join points trigger the advice (e.g., all methods inside `com.example.food.service`).
4. **Join Point**: A discrete point during program execution where an aspect *can* be plugged in (e.g., an invocation of `placeOrder()` or `pay()`). In Spring AOP, a join point is **always a method execution** on a Spring-managed bean.
5. **Weaving**: Linking aspects with target objects to create advised objects. Spring AOP performs **runtime weaving** via dynamic proxies during container initialization (as opposed to AspectJ compile-time or load-time bytecode weaving).

```java
package com.example.food.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect     // Declares this class as an Aspect holding cross-cutting logic
@Component  // Registers it as a Spring bean so the proxy creator discovers it
public class ExecutionTimeAspect {

    private static final Logger log = LoggerFactory.getLogger(ExecutionTimeAspect.class);

    // Advice: @Around | Pointcut: execution(* com.example.food.service.*.*(..))
    @Around("execution(* com.example.food.service.*.*(..))")
    public Object logTime(ProceedingJoinPoint joinPoint) throws Throwable {
        long startNanos = System.nanoTime();
        try {
            return joinPoint.proceed(); // Delegates to next advice or target method
        } finally {
            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000;
            log.info("Method {} executed in {} ms",
                    joinPoint.getSignature().toShortString(), elapsedMs);
        }
    }
}
```

#### Under-the-Hood Note: Aspect State & JMM Visibility

Aspects are **singleton beans** by default. Every HTTP request thread enters `logTime(...)` concurrently. Never store mutable per-invocation state (such as `private long startTime;`) in an aspect instance field—doing so creates a data race without happens-before ordering. Use local stack variables (as above) or, if context must flow across methods, a `ThreadLocal` that is strictly cleared via `remove()` in a `finally` block to prevent cross-tenant leakage and heap retention on Tomcat worker threads.

---

### Q3: What types of Join Points does Spring AOP support compared to full AspectJ?

This is a classic subtle trap hidden inside the core definition: **in Spring AOP, a join point is strictly a method execution on a Spring-managed bean.** Spring AOP intentionally omits compile-time bytecode instrumentation to keep build pipelines simple and avoid requiring a custom Java agent (`-javaagent`).

| Feature | Spring AOP (Default) | Full AspectJ (CTW / LTW) |
| :--- | :--- | :--- |
| **Weaving Timing** | Runtime (via JDK / CGLIB proxy creation) | Compile-time (`ajc`), post-compile binary, or load-time (`-javaagent`) |
| **Supported Join Points** | Public/overridable instance **method executions** on Spring beans only | Methods, constructors, field reads/writes (`get`/`set`), static initializers, exception handlers |
| **Target Objects** | Spring-managed beans only | Any object, including `new Foo()`, domain entities, and static utilities |
| **Self-Invocation (`this.foo()`)** | Bypassed (target object calls itself directly) | Intercepted (bytecode injected directly into class file) |
| **`private` / `final` / `static` Methods** | Cannot be intercepted by proxies | Fully supported |
| **Per-Call Overhead** | Proxy dispatch + `ReflectiveMethodInvocation` chain | Near-zero (inlined bytecode call, no wrapper object) |
| **Operational Complexity** | Zero extra build/JVM agent setup | Requires `aspectj-maven-plugin` or `-javaagent:aspectjweaver.jar` |

> **Architectural trade-off:** Use **Spring AOP** for 99% of enterprise service-layer concerns (transactions, metrics, auth checks, caching). Drop down to **AspectJ weaving** only when you genuinely need interception on constructors, field mutations (e.g., JPA dirty checking enhancers), `private` methods, or high-frequency objects instantiated via `new` outside the IoC container.

---

## 2. Advice Types, Pointcuts & Configuration

### Q4: What are the five advice types in Spring AOP, and when does each execute?

Spring AOP exposes five `@AspectJ`-style advice annotations, each defining its exact hook point around the target method invocation inside the `ReflectiveMethodInvocation` interceptor chain:

| Advice Annotation | When It Runs | Can Inspect Return Value? | Can Inspect / Suppress Exception? | Can Skip Target Method? | Typical Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `@Before` | Before target method starts | No | No | Only by throwing an exception | Authorization check (e.g., verify user can cancel order) |
| `@AfterReturning` | Only after normal completion (no throw) | Yes (`returning = "res"`) | No | No | Persist audit log with returned `orderId` |
| `@AfterThrowing` | Only if target throws a matching exception | No | Inspect only (`throwing = "ex"`); **cannot suppress** | No | Emit PagerDuty/alert metric when `pay()` fails |
| `@After` | Always after completion (success **or** failure), like Java `finally` | No | No | No | Cleanup MDC keys, release local counters |
| `@Around` | Wraps entire invocation (before + proceed + after) | Yes (and can transform it) | Yes (can catch, wrap, or rethrow) | Yes (by not calling `proceed()`) | Execution timing, retry loops, circuit breakers |

#### Critical `@AfterThrowing` Rule

`@AfterThrowing` is strictly **observational**. It receives the thrown exception so you can log or alert, after which Spring unconditionally rethrows the original exception up the call stack. It **cannot** swallow an exception or return a fallback value; only `@Around` can intercept and replace an exception.

```java
package com.example.food.aop;

import com.example.food.service.OrderResult;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.After;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.AfterThrowing;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class OrderLifecycleAspect {

    private static final Logger log = LoggerFactory.getLogger(OrderLifecycleAspect.class);

    @Before("execution(* com.example.food.service.OrderService.cancelOrder(..))")
    public void verifyCancelPermission(JoinPoint jp) {
        log.debug("Checking cancellation permission for {}", jp.getSignature().toShortString());
    }

    @AfterReturning(
            pointcut = "execution(* com.example.food.service.OrderService.placeOrder(..))",
            returning = "result")
    public void auditOrderCreated(OrderResult result) {
        log.info("Audit recorded for orderId={}", result.orderId());
    }

    @AfterThrowing(
            pointcut = "execution(* com.example.food.service.PaymentService.pay(..))",
            throwing = "ex")
    public void alertPaymentFailure(JoinPoint jp, Throwable ex) {
        // Observes exception for alerting; Spring still rethrows ex to caller
        log.error("Payment failure in {}: {}", jp.getSignature().toShortString(), ex.getMessage());
    }

    @After("execution(* com.example.food.service.*.*(..))")
    public void clearRequestMdc() {
        MDC.remove("activeServiceOp");
    }
}
```

> **Principal note on `ThreadLocal` / `MDC`:** Using `@After` to call `MDC.remove(...)` guarantees cleanup on both success and exception paths, just like a `finally` block—preventing stale trace IDs from leaking across recycled HTTP worker threads.

---

### Q5: Scenario — After adding `@Around` advice, `placeOrder()` started returning `null` and orders stopped being saved. What went wrong?

This is one of the highest-frequency production bugs caused by `@Around` advice. There are **three distinct mistakes** that produce these exact symptoms:

1. **Forgot to call `joinPoint.proceed()`**: `@Around` takes full ownership of invoking the target method. If you omit `proceed()`, the actual `placeOrder()` method **never executes**, so the database insert never happens and orders silently vanish.
2. **Called `proceed()`, but dropped its return value**: Declaring the advice method as `void` (or failing to `return result;`) causes Spring's proxy to return `null` to the caller even though the target method executed and saved the row. If the target method returns a primitive (e.g., `boolean` or `int`), Spring throws `AopInvocationException: Null return value from advice does not match primitive return type`.
3. **Caught an exception inside `@Around` and did not rethrow it**: Logging an exception inside `catch (Exception ex)` without rethrowing turns a real failure into a fake success. Worse, if `@Transactional` sits *outside* your custom aspect, swallowing the exception prevents Spring's `TransactionInterceptor` from seeing it—so the database transaction **commits partial/corrupt state** instead of rolling back!

#### Broken vs. Production-Safe `@Around` Advice

```java
// BAD: Three bugs combined — missing return, swallowed exception, risks skipped proceed()
@Around("execution(* com.example.food.service.OrderService.*(..))")
public Object brokenAdvice(ProceedingJoinPoint pjp) {
    try {
        pjp.proceed(); // Bug 1: return value discarded -> caller receives null
    } catch (Throwable ex) {
        log.error("Failed", ex); // Bug 2: swallowed -> caller & @Transactional think it succeeded
    }
    return null; // Bug 3: always returns null
}

// GOOD: Always proceed, always return result, always rethrow failures
@Around("@annotation(com.example.food.aop.LogExecutionTime)")
public Object safeTimingAdvice(ProceedingJoinPoint pjp) throws Throwable {
    long startNanos = System.nanoTime();
    try {
        return pjp.proceed();
    } catch (Throwable ex) {
        log.warn("Method {} threw {}", pjp.getSignature().toShortString(), ex.getClass().getSimpleName());
        throw ex; // Preserve exact exception type and stack trace for caller & @Transactional
    } finally {
        long elapsedMicros = (System.nanoTime() - startNanos) / 1_000;
        log.info("Method {} took {} us", pjp.getSignature().toShortString(), elapsedMicros);
    }
}
```

**Engineering rule of thumb:** Use `@Around` **only** when you genuinely need before-and-after coordination in the same stack frame (timing, retries, exception translation, distributed locks). For one-sided hooks, prefer `@Before`, `@AfterReturning`, `@AfterThrowing`, or `@After`—they make it structurally impossible to forget `proceed()` or drop a return value.

---

### Q6: How do you define pointcuts in Spring AOP (`execution` vs. custom `@annotation`), reuse them, and enable AOP?

Spring supports full AspectJ pointcut designators (`execution`, `within`, `this`, `target`, `args`, `@annotation`, `@within`), with **two patterns dominating real codebases**:

#### Pattern 1: `execution(...)` Expression (Package-Wide Targeting)

```text
execution(* com.example.food.service.*.*(..))
          │ │                         │ │ │
          │ │                         │ │ └── (..) any parameter count & types
          │ │                         │ └──── *    any method name
          │ │                         └────── *    any class directly in package
          │ └──────────────────────────────── package name (use ..service.. for subpackages)
          └────────────────────────────────── *    any return type
```

Best when you want broad, automatic coverage across a layer (e.g., recording latency metrics for every service class so new methods are never missed).

#### Pattern 2: Custom Annotation with `@annotation(...)` (Explicit Opt-In)

In enterprise codebases, custom annotations are the cleanest, safest choice because they are **self-documenting** at the method site and can be added or removed in one line. Always mark custom annotations with `@Retention(RetentionPolicy.RUNTIME)`—otherwise the JVM strips them before runtime proxy matching can see them!

```java
package com.example.food.aop;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME) // Mandatory: Spring inspects via runtime reflection
public @interface LogExecutionTime {
    String metricName() default "";
}
```

#### Reusing Pointcuts with `@Pointcut`

When multiple advices share the same selection rule, declare the expression once on an empty `void` method annotated with `@Pointcut` and reference it by method name:

```java
package com.example.food.aop;

import org.aspectj.lang.annotation.AfterThrowing;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class ReusablePointcutAspect {

    @Pointcut("execution(* com.example.food.service..*.*(..))")
    public void anyServiceMethod() {}

    @Pointcut("@annotation(com.example.food.aop.LogExecutionTime)")
    public void logExecutionTimeMethods() {}

    // Boolean composition avoids duplicating complex expressions
    @Pointcut("anyServiceMethod() && logExecutionTimeMethods()")
    public void timedServiceMethod() {}

    @Before("timedServiceMethod()")
    public void onStart() { /* ... */ }

    @AfterThrowing(pointcut = "timedServiceMethod()", throwing = "ex")
    public void onFailure(Throwable ex) { /* ... */ }
}
```

#### Enabling AOP Support

- **Plain Spring Framework**: Add `@EnableAspectJAutoProxy` to a `@Configuration` class (registers `AnnotationAwareAspectJAutoProxyCreator`).
- **Spring Boot**: Auto-configured automatically by `AopAutoConfiguration` whenever `spring-boot-starter-aop` (specifically `org.aspectj.weaver.Advice`) is on the classpath and `spring.aop.auto` is `true` (default).

| Pointcut Strategy | Readability at Call Site | Coverage for New Methods | Fragility on Refactor | Best Fit |
| :--- | :--- | :--- | :--- | :--- |
| **`execution(* pkg.*.*(..))`** | Low (hidden unless IDE shows gutter icon) | Automatic | Medium (breaks on package rename) | Layer-wide metrics, exception logging |
| **`@annotation(CustomAnn)`** | High (explicit annotation on method) | Opt-in (must annotate) | Low (compiler-checked FQN/import) | Selective timing, auditing, rate limits, feature guards |

---

## 3. Under-the-Hood Proxy Mechanics

### Q7: How does Spring AOP actually intercept a method call at startup and runtime?

`OrderService` contains zero references to `ExecutionTimeAspect`, and `OrderController` calls `orderService.placeOrder(req)` directly. Yet `logTime()` executes transparently. Here is the exact lifecycle from startup to method return:

#### Phase 1: Startup (`BeanPostProcessor` Wrapping)

1. When AOP is enabled, Spring registers `AnnotationAwareAspectJAutoProxyCreator` (a subclass of `AbstractAutoProxyCreator`, implementing `SmartInstantiationAwareBeanPostProcessor`).
2. Spring instantiates `OrderService`, populates its dependencies, and runs initialization callbacks (`@PostConstruct`, `InitializingBean`).
3. During `postProcessAfterInitialization(bean, beanName)`, the auto-proxy creator scans all discovered `Advisor` beans (compiled from `@Aspect` classes and annotations like `@Transactional`).
4. Because `OrderService` has at least one method matching a pointcut, Spring **does not store the raw `OrderService` instance** in the singleton cache. It generates a **proxy object** wrapping the target instance (via a `TargetSource`) and stores that proxy in the `ApplicationContext`.
5. When `OrderController` injects `OrderService`, Spring injects the **proxy**, not the raw target.

> **Early reference caveat:** If a circular dependency forces early exposure during startup, `SmartInstantiationAwareBeanPostProcessor.getEarlyBeanReference(...)` creates the proxy *before* initialization finishes so callers never receive an unwrapped raw instance.

#### Phase 2: Runtime Invocation Flow

Think of the proxy as an **office reception desk**: every visitor requesting the manager must pass through reception first (ID check and visitor log) before entering the manager's cabin.

```text
OrderController
   │  orderService.placeOrder(req)
   ▼
OrderService Proxy ($ProxyN or OrderService$$SpringCGLIB$$0)
   │  1. Builds MethodInterceptor chain (ReflectiveMethodInvocation)
   │  2. Runs @Around before-logic (records System.nanoTime())
   │  3. Calls joinPoint.proceed()
   ▼
Raw OrderService (target)
   │  4. Executes pure business logic -> returns OrderResult
   ▼
OrderService Proxy
   │  5. Runs @Around finally-logic (computes elapsed duration, logs)
   │  6. Returns OrderResult (or rethrows exception)
   ▼
OrderController
```

Every Spring proxy-based feature (`@Transactional`, `@Async`, `@Cacheable`, `@Repository` exception translation) uses this exact interception pipeline—for `@Transactional`, `TransactionInterceptor` opens/joins the database transaction before `proceed()`, commits on normal return, and rolls back on matching exceptions.

---

### Q8: Does Spring create a proxy for every bean in the `ApplicationContext`?

**No.** Spring uses **selective proxying**. Creating proxies unconditionally would bloat Metaspace with generated bytecode classes, slow down container startup, deepen every call stack, and add unnecessary dispatch overhead.

Inside `AbstractAutoProxyCreator.wrapIfNecessary(...)`, Spring inspects each bean against all candidate advisors. A bean receives a proxy **only if**:

- At least one `@Aspect` pointcut matches at least one method of the bean, **OR**
- The bean uses a proxy-backed Spring infrastructure annotation (`@Transactional`, `@Async`, `@Cacheable`, `@Validated`, `@Repository` with `PersistenceExceptionTranslationPostProcessor`), **OR**
- The bean is a `@Configuration` class with `proxyBeanMethods = true` (default) or a scoped proxy (`@RequestScope`, `@SessionScope`).

A plain helper bean such as `DeliveryChargeCalculator` that matches no pointcut and carries none of those annotations remains a **raw JVM object** with zero proxy wrapper.

#### Verifying at Runtime

You can inspect whether any bean is proxied using `AopUtils` (useful in integration tests and startup diagnostics):

```java
import org.springframework.aop.support.AopUtils;

boolean isProxy = AopUtils.isAopProxy(orderService);        // true for JDK or CGLIB
boolean isJdk   = AopUtils.isJdkDynamicProxy(orderService); // true if java.lang.reflect.Proxy
boolean isCglib = AopUtils.isCglibProxy(orderService);      // true if $$SpringCGLIB$$ subclass
Class<?> raw    = AopUtils.getTargetClass(orderService);    // Unwraps to OrderService.class
```

---

### Q9: What is the difference between JDK Dynamic Proxy and CGLIB Proxy, and which one does Spring use by default?

Spring creates runtime proxies using one of two mechanisms:

1. **JDK Dynamic Proxy** (`java.lang.reflect.Proxy`):
   - Built into the JDK standard library; **requires at least one interface**.
   - At runtime, generates bytecode for a class (e.g., `jdk.proxy2.$Proxy42`) that `extends java.lang.reflect.Proxy` and `implements OrderService`.
   - Because Java forbids multiple inheritance and the proxy only implements the interface, **the proxy is an `OrderService`, NOT an `OrderServiceImpl`**. Injecting by concrete class (`OrderServiceImpl`) fails at startup with `BeanNotOfRequiredTypeException`.
   - Dispatches calls through `InvocationHandler.invoke(proxy, method, args)` using reflection (`Method.invoke`).

2. **CGLIB Proxy** (repackaged inside `spring-core` as `org.springframework.cglib`):
   - Works **with or without interfaces** by generating bytecode for a **subclass** (e.g., `OrderServiceImpl$$SpringCGLIB$$0 extends OrderServiceImpl`).
   - Overrides every non-`final`, non-`private`, non-`static` method to route through a `MethodInterceptor`.
   - Uses generated `FastClass` index switching rather than reflection for target invocation, avoiding some reflective boxing/dispatch overhead on older JVMs (though JDK 18+ JEP 416 reimplemented core reflection via `MethodHandle`, dramatically narrowing the gap).
   - Cannot proxy `final` classes (throws `AopConfigException`) and silently ignores `final` methods.

| Comparison Axis | JDK Dynamic Proxy | CGLIB Subclass Proxy |
| :--- | :--- | :--- |
| **Requirement** | Target must implement at least 1 interface | No interface required (class must not be `final`) |
| **Generated Class Type** | `extends Proxy implements YourInterface` | `extends YourConcreteClass` |
| **Injectable by Concrete Class?** | No (`BeanNotOfRequiredTypeException`) | Yes (subclass *is-a* concrete class) |
| **Method Restrictions** | Only methods declared on the interface | Cannot intercept `private`, `final`, or `static` methods |
| **Constructor Behavior** | Does not invoke target constructor again | Uses Objenesis (`spring-objenesis`) to bypass target constructor |
| **Bytecode Generation Source** | Standard JDK (`java.lang.reflect.Proxy`) | Bundled `spring-core` CGLIB + ASM |
| **Default in Core Spring (`@EnableAspectJAutoProxy`)** | **Yes** (when target implements an interface) | Fallback only (when no interface exists) |
| **Default in Spring Boot (2.0+ / 3.x)** | No (opt-in via `spring.aop.proxy-target-class=false`) | **Yes** (`spring.aop.proxy-target-class=true`) |

#### Under-the-Hood JVM Bytecode & Native Image Nuance

- **Bytecode dispatch**: On an interface reference, the JVM emits `invokeinterface`; on a class reference, `invokevirtual`. Both hit the generated proxy class's overridden method table (`itable`/`vtable`) entry. Inside modern JDKs (Java 17/21), C2 JIT can devirtualize and inline monomorphic calls—meaning proxy dispatch overhead is usually **tens to hundreds of nanoseconds**, completely negligible compared to a 1–5 ms SQL query or 20 ms HTTP call. The real cost is Metaspace growth when thousands of dynamic classes are generated, and constructor-bypass quirks with Objenesis (which is why **field access directly on a CGLIB proxy reference returns `null`/default values**—the proxy subclass's fields are uninitialized; only the wrapped target holds real field state!).
- **Core Spring override**: Set `@EnableAspectJAutoProxy(proxyTargetClass = true)` to force CGLIB globally.

---

## 4. Proxy Traps, Self-Invocation & `@Configuration` Internals

### Q10: What is the Self-Invocation Problem, and why does `@LogExecutionTime` or `@Transactional` silently fail on internal method calls?

This is the single most frequently asked experienced-level Spring AOP question.

#### The Scenario

```java
@Service
public class OrderService {

    public OrderResult placeOrder(OrderRequest request) {
        // Internal call compiles to: invokevirtual #applyDiscount on `this` (raw target!)
        BigDecimal discounted = applyDiscount(request.amount());
        return new OrderResult(request.orderId(), "CHARGED:" + discounted);
    }

    @LogExecutionTime // (or @Transactional / @Async / @Cacheable)
    public BigDecimal applyDiscount(BigDecimal amount) {
        return amount.multiply(new BigDecimal("0.90"));
    }
}
```

When `OrderController` calls `orderService.placeOrder(request)`, **`applyDiscount()` is never logged** (and if it carried `@Transactional`, **no database transaction ever starts**). There is **no exception, no compiler error, and no warning**.

#### Step-by-Step Root Cause

1. `OrderController` calls `placeOrder()` on the **proxy**.
2. `placeOrder()` has no `@LogExecutionTime` annotation, so the proxy delegates directly to `target.placeOrder()`.
3. Execution is now **inside the raw `OrderService` object**.
4. Calling `applyDiscount()` compiles to `this.applyDiscount()`. Here, `this` references the **raw target instance**, **NOT the proxy**.
5. Because the call never leaves the target to pass through the proxy, **no interceptor runs**.

Using the office analogy: the manager walking directly from his cabin to the next cabin inside the office never passes the reception desk, so nothing gets logged in the register.

#### How to Fix Self-Invocation

| Fix Strategy | Code Quality | Trade-Offs | Recommended? |
| :--- | :--- | :--- | :--- |
| **1. Extract a Collaborator Bean** (`DiscountService`) | Cleanest; enforces Single Responsibility Principle | Adds one class; makes testing easier | **Yes — Default Choice** |
| **2. Self-Injection via `ObjectProvider` / `@Lazy`** | Awkward coupling; smells like a workaround | Breaks circular startup check in Boot 2.6+ safely | Only if extraction is impractical |
| **3. `AopContext.currentProxy()`** | High coupling to Spring internals | Requires `exposeProxy = true`; fragile in tests/async | Avoid |
| **4. Programmatic `TransactionTemplate`** (for tx only) | Explicit & clear transaction scope | Only solves `@Transactional`, not general AOP | Great for fine-grained tx control |
| **5. AspectJ CTW/LTW** | Transparent | Adds compiler plugin or `-javaagent` ops burden | Niche high-perf/domain cases |

```java
// FIX 1 (Recommended): Extract dedicated collaborator bean
@Service
public class DiscountService {

    @LogExecutionTime
    public BigDecimal applyDiscount(BigDecimal amount) {
        return amount.multiply(new BigDecimal("0.90"));
    }
}

@Service
public class OrderService {

    private final DiscountService discountService; // Injected CGLIB/JDK proxy!

    public OrderService(DiscountService discountService) {
        this.discountService = discountService;
    }

    public OrderResult placeOrder(OrderRequest request) {
        // Leaves OrderService target and enters DiscountService proxy -> advice RUNS
        BigDecimal discounted = discountService.applyDiscount(request.amount());
        return new OrderResult(request.orderId(), "CHARGED:" + discounted);
    }
}
```

```java
// FIX 2 (Fallback): Lazy self-injection via ObjectProvider (avoids eager circular dependency)
@Service
public class OrderServiceFallback {

    private final ObjectProvider<OrderServiceFallback> selfProvider;

    public OrderServiceFallback(ObjectProvider<OrderServiceFallback> selfProvider) {
        this.selfProvider = selfProvider;
    }

    public OrderResult placeOrder(OrderRequest request) {
        // Resolves the Spring proxy lazily at invocation time -> advice RUNS
        BigDecimal discounted = selfProvider.getObject().applyDiscount(request.amount());
        return new OrderResult(request.orderId(), "CHARGED:" + discounted);
    }

    @LogExecutionTime
    public BigDecimal applyDiscount(BigDecimal amount) {
        return amount.multiply(new BigDecimal("0.90"));
    }
}
```

---

### Q11: Why do internal method calls inside `@Configuration` classes go through the proxy, while internal calls inside `@Service` / AOP beans do not?

This is a killer Staff-level follow-up question because both mechanisms use CGLIB! Suppose you have:

```java
@Configuration // proxyBeanMethods = true (default "full" mode)
public class SmsConfig {

    @Bean
    public SmsClient smsClient() {
        return new SmsClient();
    }

    @Bean
    public OtpService otpService() {
        // Internal call smsClient() DOES hit the proxy and returns the singleton!
        return new OtpService(smsClient());
    }
}
```

Why did `this.smsClient()` hit the proxy in `@Configuration`, whereas `this.applyDiscount()` bypassed the proxy in `@Service`? **Because the two proxies have fundamentally different object topologies:**

| Property | `@Configuration` Proxy (Full Mode) | Spring AOP Proxy (`@Service`, `@Transactional`) |
| :--- | :--- | :--- |
| **Creator Class** | `ConfigurationClassEnhancer` | `AbstractAutoProxyCreator` |
| **Number of Objects Created** | **1 object** (CGLIB subclass instance itself) | **2 objects** (Proxy wrapper **+** Raw target instance) |
| **What `this` Points To Inside Methods** | **The CGLIB subclass proxy itself** | **The raw, unwrapped target instance** |
| **Internal Call (`this.otherMethod()`)** | Hits overridden CGLIB method interceptor (`BeanMethodInterceptor`) | Direct JVM `invokevirtual` inside target — **bypasses proxy** |
| **Result of Inter-Method Call** | Looks up existing singleton in `BeanFactory` | Executes raw method; **zero advice / zero transaction** |

#### Production Bonus: Full Mode vs. Lite Mode

If a `@Configuration` class has **no** inter-`@Bean` method calls, setting `@Configuration(proxyBeanMethods = false)` (**lite mode**) skips CGLIB class generation completely—reducing Spring Boot startup time and Metaspace usage. (Spring Boot itself uses `proxyBeanMethods = false` across virtually all built-in auto-configuration classes.)

---

### Q12: Why do AOP advice and `@Transactional` fail on `private`, `final`, or `static` methods and objects created with `new`?

Every single Spring AOP limitation collapses to **one immutable invariant**:

> **Advice executes if and only if the caller invokes an overridable method through the Spring-managed proxy reference.**

Applying that invariant explains every edge case immediately:

| Case | Why It Fails | Runtime Symptom | Fix |
| :--- | :--- | :--- | :--- |
| **`private` method** | Not visible to subclasses (CGLIB) and forbidden on standard proxy interface methods (JDK). Cannot be overridden. | Silently skipped (no advice, no tx) | Change visibility to `public` (or extract to collaborator bean) |
| **`final` method** | JVM forbids overriding `final` methods in CGLIB subclasses (`VerifyError` otherwise). | Silently skipped (no advice, no tx) | Remove `final` modifier |
| **`final` class** | CGLIB cannot subclass a `final` class. | Startup failure (`AopConfigException`) if no interface / `proxyTargetClass=true` | Remove `final` (or proxy via interface with JDK proxy) |
| **`static` method** | Bound at compile time via `invokestatic` to the class, not an object instance. | Silently skipped | Make it an instance method on a Spring bean |
| **`new OrderService()`** | Plain JVM heap object never passed through `BeanPostProcessor`. | Silently skipped (raw object, zero proxy) | Inject the Spring-managed bean via constructor DI |

```java
// BAD: Never proxied — bypasses ApplicationContext completely
OrderService manual = new OrderService();
manual.placeOrder(request); // Zero advice, zero @Transactional, zero metrics

// BAD: final and private methods cannot be overridden by CGLIB
@Service
public class PaymentService {

    @LogExecutionTime
    private void chargeInternal(OrderRequest req) { /* silently ignored */ }

    @Transactional
    public final void settleLedger(OrderRequest req) { /* silently ignored */ }
}
```

> **Package-private & `protected` nuance:** Under CGLIB, `protected` and package-private methods *can* technically be overridden because the generated subclass lives in the same package. However, Spring's `@Transactional` (`AnnotationTransactionAttributeSource`) historically only inspects **`public`** methods by default (Spring Framework 6.0+ expanded support for `protected`/package-private with CGLIB), and JDK dynamic proxies only cover interface methods (which are `public`). Keeping advised entry-point methods `public` avoids nasty portability surprises across proxy modes.

---

## 5. Production Debugging & Aspect Ordering

### Q13: Debugging Scenario — You wrote an aspect, there are no errors, and nothing is logged. How do you diagnose it?

When an aspect fails silently in Spring, walk through this **deterministic 4-step checklist** (plus 2 Principal runtime checks):

1. **Is the aspect actually a Spring bean?**
   - `@Aspect` is an AspectJ annotation—it does **not** extend `@Component` and is **not** picked up by component scanning on its own. Without `@Component` (or a `@Bean` factory method), Spring never even sees your aspect class.
2. **Is AOP enabled in this application context?**
   - Core Spring: verify `@EnableAspectJAutoProxy` is present on a `@Configuration` class.
   - Spring Boot: verify `spring-boot-starter-aop` (`aspectjweaver`) is on the classpath and `spring.aop.auto` is not overridden to `false`.
   - Web/parent-child context pitfall (classic Spring MVC): an aspect registered in the *root* context won't proxy `@Controller` beans living in the *child* `DispatcherServlet` context (and vice versa).
3. **Does the pointcut expression actually match the target method?**
   - Check for typos in package name (`..service..` vs `.service.`), wrong return type, missing `(..)` wildcard for arguments, wrong custom annotation FQN, or missing `@Retention(RetentionPolicy.RUNTIME)` on the custom annotation.
4. **Is the call actually passing through the proxy?**
   - Rule out self-invocation (`this.foo()`), `private`/`final`/`static` methods, and instances created with `new`.
5. **Principal check — Verify proxy creation and precedence directly:**
   - Assert `AopUtils.isAopProxy(targetBean)` in a diagnostic test or startup hook.
   - Enable `--debug` or `logging.level.org.springframework.aop=TRACE` to inspect which advisors matched each bean.
   - Check whether a higher-precedence `@Order` aspect threw an exception or returned early without calling `proceed()`.

---

### Q14: What happens when multiple aspects match the same method? How do you control their execution order?

When multiple aspects match the same join point, **Spring makes no guarantee about their execution order by default**. Depending on classpath scan order, bean registration order, or JVM version, `ExecutionTimeAspect` might run before `SecurityAspect` on one environment and after it on another.

To enforce deterministic ordering, annotate each `@Aspect` class with **`@Order(int)`** (or implement `Ordered`). **Lower integer value = higher precedence = outermost layer of the onion.**

#### The Onion Execution Model

Assume `SecurityAspect` has `@Order(1)` and `ExecutionTimeAspect` has `@Order(2)`:

```text
Caller
  │
  ▼  [1] SecurityAspect @Around (before)        <-- @Order(1): enters FIRST
        │
        ▼  [2] ExecutionTimeAspect @Around (before)  <-- @Order(2): enters SECOND
              │
              ▼  [3] Target: OrderService.placeOrder()
              │
        ▲  [4] ExecutionTimeAspect @Around (after)   <-- @Order(2): exits FIRST
        │
  ▲  [5] SecurityAspect @Around (after)         <-- @Order(1): exits LAST
  │
Caller
```

- **Short-circuiting**: If `SecurityAspect` (`@Order(1)`) throws `AccessDeniedException` (or skips `proceed()`), **`ExecutionTimeAspect` and `placeOrder()` never run at all**.
- **Same `@Aspect` class**: Inside a single aspect class, Spring guarantees `@Around` runs before `@Before`, then target, then `@AfterReturning`/`@AfterThrowing`, then `@After`, then `@Around` post-logic. Two advices of the *same* type inside the same class have undefined order—split them into separate ordered `@Aspect` classes if ordering matters.

```java
package com.example.food.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Aspect
@Order(1) // Higher priority -> outermost layer (runs FIRST inbound, LAST outbound)
@Component
public class SecurityAspect {

    @Around("execution(* com.example.food.service.*.*(..))")
    public Object enforceAuth(ProceedingJoinPoint pjp) throws Throwable {
        boolean authorized = checkCallerToken();
        if (!authorized) {
            throw new SecurityException("Unauthorized invocation: " + pjp.getSignature().toShortString());
        }
        return pjp.proceed();
    }

    private boolean checkCallerToken() {
        return true; // Replace with SecurityContextHolder verification
    }
}

@Aspect
@Order(2) // Lower priority -> inner layer (skipped completely if SecurityAspect rejects)
@Component
public class MetricsAspect {

    @Around("execution(* com.example.food.service.*.*(..))")
    public Object recordLatency(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed();
        } finally {
            long elapsedMs = (System.nanoTime() - start) / 1_000_000;
            // Emit elapsedMs to Micrometer registry
            System.getLogger(MetricsAspect.class.getName())
                    .log(System.Logger.Level.DEBUG, "{0} took {1} ms",
                            pjp.getSignature().toShortString(), elapsedMs);
        }
    }
}
```

#### Critical Production Precedence Matrix (`@Transactional` Interaction)

`@Transactional` defaults to `Ordered.LOWEST_PRECEDENCE` (`Integer.MAX_VALUE`), meaning custom aspects with `@Order(1)` or `@Order(100)` wrap **outside** the transaction boundary. Getting this order backwards causes severe production bugs:

| Aspect Pair | Correct Order | What Breaks If Reversed |
| :--- | :--- | :--- |
| **`@Retryable` + `@Transactional`** | Retry **outside** (`@Order(1)`), Tx **inside** (`MAX_VALUE`) | Retrying inside a single Tx reuses a rollback-only Hibernate `Session` and burns the same HikariCP connection across backoff sleeps |
| **Distributed Lock (Redis) + `@Transactional`** | Lock **outside**, Tx **inside** | Lock releases *before* DB `COMMIT` flushes; a second pod reads stale MVCC snapshot (race condition / double spend) |
| **Slow External Audit HTTP Call + `@Transactional`** | Audit **outside** (or async via Transactional Outbox) | Holds open DB connection + InnoDB/Postgres row locks during slow WAN RTT, starving HikariCP under Little's Law |
| **Security Auth Check + `@Transactional`** | Security **outside**, Tx **inside** | Unauthorized requests waste a pooled DB connection just to throw `AccessDeniedException` |

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Spring AOP & Dynamic Proxies Interviews

When Staff/Principal interviewers ask about Spring AOP and proxies, they rarely stop at *"What is `@Aspect`?"*. They probe whether you can reason about **object identity, JVM bytecode dispatch, connection-pool starvation, and silent production failures**.

### 1. The Four-Step "Senior Framing" Strategy

Open your answer in the first 60 seconds with these four engineering anchors:

1. **Core Physical Invariant:**
   * *"Spring AOP enforces a single invariant: cross-cutting advice runs if and only if invocation crosses a Spring-generated proxy boundary (`BeanPostProcessor`) into an overridable method. Any call on `this`, a `private`/`final`/`static` method, or an object instantiated with `new` silently breaks that invariant."*
2. **Hardware / Capacity Physics:**
   * *"The proxy invocation itself is cheap (tens to hundreds of nanoseconds after C2 JIT warmup). The real latency and capacity hazard is **what runs inside `@Around` relative to `@Transactional`**: by Little's Law ($L = \lambda \times W$), if an inner aspect adds 200 ms of synchronous HTTP logging or retry sleep while holding a database transaction, a HikariCP pool sized with $\text{Pool Size} = (2 \times \text{CPU Cores}) + \text{Disk Spindles}$ (e.g., 10–20 connections) saturates at 50–100 RPS and stalls the entire service."*
3. **Partial Degradation & Failure Boundaries:**
   * *"Swallowing exceptions inside `@Around` breaks rollback contracts with outer `TransactionInterceptor`s and hides upstream failure rates from circuit breakers. Meanwhile, publishing Kafka events inside an `@AfterReturning` aspect wrapped inside `@Transactional` creates a dual-write split-brain bug if the DB commit subsequently fails—use the Transactional Outbox pattern with CDC instead."*
4. **Day-2 Operations & Observability:**
   * *"Implicit proxy magic makes debugging painful at 3 AM. Prefer explicit custom annotations (`@LogExecutionTime`), keep `@Order` constants centralized in a single `AspectOrder` class, assert `AopUtils.isAopProxy(...)` in integration tests for critical invariants (`@Transactional`, auth guards), and emit Micrometer timers/counters with bounded cardinality tags (method signature, never raw `orderId`)."*

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added `@Transactional` / `@LogExecutionTime` on a helper method and call it from `placeOrder()` in the same service. It's CGLIB—doesn't subclassing intercept internal calls?"
* **Junior/Mid Answer:** *"It works with CGLIB because CGLIB subclasses the service, so overriding catches every method call—only JDK dynamic proxies have the self-invocation bug."*
* **Principal Rebuttal:**
  > *"Both JDK dynamic proxies and CGLIB **AOP** proxies fail on self-invocation. Spring AOP creates **two objects**: the proxy wrapper and the raw target instance. Even under CGLIB, the proxy delegates to the raw `target` reference, so once execution is inside `placeOrder()`, `this` points to the raw target object—not the CGLIB subclass. That's the exact contrast with `@Configuration(proxyBeanMethods = true)`, where `ConfigurationClassEnhancer` creates **one single subclass instance**, so `this.beanMethod()` does hit the interceptor. The clean fix is extracting the helper into a collaborator bean; if impractical, inject `ObjectProvider<Self>` rather than relying on `AopContext.currentProxy()`."*

#### Trap 2: "Since Spring Boot enables CGLIB everywhere, can't we just make our service classes and methods `final` for performance and immutability?"
* **Junior/Mid Answer:** *"Yes, marking methods `final` helps the JIT inline them and stops accidental overrides—Spring still runs annotations on them."*
* **Principal Rebuttal:**
  > *"Marking a Spring-proxied class `final` breaks startup with `AopConfigException` when `proxyTargetClass=true`. Even worse, marking a **method** `final` fails **silently**: CGLIB cannot override it, so `@Transactional`, `@Cacheable`, and custom aspects simply stop running with zero error! Modern C2 JIT already uses Class Hierarchy Analysis (CHA) to devirtualize and inline non-`final` methods automatically when there's a single loaded implementation. Keep Spring service entry points non-`final` and `public`, and reserve `final` for value objects (`record`), DTOs, and unproxied helpers."*

#### Trap 3: "Let's put our Kafka event publisher inside an `@AfterReturning` aspect on `OrderService.placeOrder()` so we never forget to emit `OrderCreated`."
* **Junior/Mid Answer:** *"Great idea—`@AfterReturning` only runs if `placeOrder()` succeeds, so we guarantee zero events for failed orders and zero duplicated producer code."*
* **Principal Rebuttal:**
  > *"That introduces a classic **dual-write race condition**. If `@Transactional` is ordered outside the aspect (`MAX_VALUE`), `@AfterReturning` fires **before** the database executes `COMMIT`! If the DB commit fails due to a deferred constraint violation, deadlock, or network drop, Kafka already received an `OrderCreated` event for an order that does not exist in Postgres. Conversely, putting the aspect *outside* `@Transactional` commits the DB first, so a JVM crash or Kafka broker timeout loses the event permanently. For cross-store mutations, write the event to an `outbox` table inside the same local ACID transaction and relay it asynchronously via Debezium CDC with idempotent consumers."*

#### Trap 4: "We added `@Around` to retry transient DB errors and forgot why our API latency spiked and HikariCP threw `ConnectionTimeoutException`."
* **Junior/Mid Answer:** *"The retry count is probably too high—just lower the max retries or increase HikariCP `maximumPoolSize` to 200."*
* **Principal Rebuttal:**
  > *"Cranking HikariCP to 200 connections worsens PostgreSQL/MySQL lock contention and CPU context switching. Check **aspect ordering**: `@Transactional` defaults to `Ordered.LOWEST_PRECEDENCE`. If your retry aspect ran **inside** the transaction (or reused a rolled-back Hibernate `Session`), every `Thread.sleep` backoff held an active DB connection and row locks hostage, exhausting the pool under Little's Law. Move the retry aspect **strictly outside** `@Transactional` (`@Order(1)`), apply AWS Full Jitter backoff, ensure the target method is idempotent, and never block inside `@Transactional` on sleeping retries or external HTTP calls."*

#### Trap 5: "Why not replace Spring AOP with full AspectJ everywhere since AspectJ handles `private` methods, `new`, and self-invocation with lower overhead?"
* **Junior/Mid Answer:** *"We should definitely switch to AspectJ—it has strictly better performance and zero proxy bugs."*
* **Principal Rebuttal:**
  > *"AspectJ trades Spring's zero-config runtime simplicity for significant build and operational complexity: either compile-time weaving (`ajc` replacing/augmenting `javac` across every module, breaking incremental IDE compiles and Spring Boot native/AOT assumptions) or load-time weaving (`-javaagent:aspectjweaver.jar` added to every container image, test runner, and profiler). Worse, intercepting arbitrary field accesses and `new` calls creates invisible control flow that ruins debuggability. Default to **Spring AOP** plus clean bean boundaries; justify AspectJ only when a measured benchmark or hard domain invariant requires non-method or non-bean join points."*

---

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **AOP Core Definition** | *"AOP moves logging and transactions out of business methods."* | Maps the 5 terms (`Aspect`, `Advice`, `Pointcut`, `Join Point`, `Weaving`), noting Spring AOP join points are strictly bean method executions via runtime proxies. |
| **`@Around` Advice Safety** | *"Use `@Around` to run code before and after a method."* | Calls out all 3 silent bugs (missing `proceed()`, dropped return value / `AopInvocationException`, swallowed exceptions breaking outer `@Transactional` rollback); prefers simpler advice types otherwise. |
| **JDK vs. CGLIB Proxies** | *"JDK needs an interface; CGLIB doesn't."* | Explains `$ProxyN` vs. `$$SpringCGLIB$$0` bytecode, Objenesis uninitialized proxy fields, concrete-class injection failure, Spring Boot 2+/3.x defaulting to `proxyTargetClass=true`, and C2 JIT devirtualization. |
| **Self-Invocation vs. `@Configuration`** | *"Calling `this.method()` skips `@Transactional`."* | Contrasts the **2-object topology** of AOP (`proxy -> target`) against the **1-object topology** of `@Configuration(proxyBeanMethods = true)`, plus `proxyBeanMethods = false` lite-mode startup savings. |
| **Aspect Ordering & DB Pools** | *"Put `@Order(1)` on the aspect you want to run first."* | Explains the onion model, `Ordered.LOWEST_PRECEDENCE` on `@Transactional`, and why placing retry, Redis lock, or HTTP audit aspects *inside* a transaction starves HikariCP and violates MVCC atomicity. |
| **Debugging Silent Aspects** | *"Double-check the pointcut regex."* | Runs a deterministic 4-step triage (`@Component` bean, `@EnableAspectJAutoProxy`/Boot auto-config, pointcut & `RUNTIME` retention, proxy boundary) verified via `AopUtils.isAopProxy(...)` and `TRACE` logs. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Spring AOP](/technical-knowledge/spring/spring-aop)
- [Spring Framework Interview Questions](/technical-knowledge/spring/spring-interview-questions)
- [Spring @Transactional Deep Dive](/technical-knowledge/spring/spring-transactional-deep-dive)
