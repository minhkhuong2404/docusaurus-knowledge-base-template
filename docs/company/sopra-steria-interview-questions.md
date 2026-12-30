---
id: sopra-steria-java-developer-interview-questions
title: "Sopra Steria Java Developer Interview Experience & Questions [ 20 LPA+ ]"
description: "Comprehensive principal-level Q&A summary of Sopra Steria Java Developer interview experience from GenZ Career."
tags:
  - java
  - spring-boot
  - interview-experience
  - sopra-steria
---

# Sopra Steria Java Developer Interview Experience & Questions [ 20 LPA+ ]

This guide captures and upgrades every question from a real **Sopra Steria Java Developer** interview experience shared on [YouTube: Sopra Steria Java Developer Interview Experience & Questions [ 20 LPA+ ]]( (Duration: 11m 48s). The candidate (Durga Prasad, ~4 years of experience) applied via LinkedIn, cleared two rounds for a 20 LPA+ compensation band, and was selected.

Each answer goes beyond textbook definitions into **principal-level internals**: RFC 7519 cryptography, Spring Security 6 filter chains, Hibernate/JPA persistence-context mechanics, Spring Data 3.x hierarchy evolution, distributed failure isolation, observability, and Java 17/21 production-safe code.

## Interview Rounds Overview

| Round | Focus Area | Approx. Duration | Key Topics Covered | Questions |
| :--- | :--- | :--- | :--- | :--- |
| **Round 1** | Core Technical (Security, Data, REST) | ~90 min (1.5 hrs) | Candidate introduction, project deep-dive (5–6 counter-questions), JWT internals & Spring Security RBAC, Spring Data JPA vs `CrudRepository`, `@Query`, `@ManyToMany`, `Specification`, HTTP methods | **Q1 – Q17** |
| **Round 2** | Techno-Managerial & Coding | ~45–60 min | Engineering conflict resolution, underperformance, deadline/QA trade-offs, changing requirements, 3rd-party outages, microservice fan-out (50+ calls), latency spikes, 2 DSA coding problems | **Q18 – Q27** |

> **Round 1 Warm-Up Note (Projects & Counter-Questions):** Round 1 opened with a self-introduction and 5–6 counter-questions probing the candidate's production projects. Expect interviewers at Sopra Steria to pivot immediately from project buzzwords (e.g., "we used JWT", "we used Spring Data JPA") into rapid-fire follow-ups across real domain scenarios (e-commerce checkout, healthcare RBAC, blog CRUD, social graphs). Anchor your project pitch around quantified throughput, failure modes, and *why* you rejected simpler alternatives.

---

## 1. Round 1 — JWT & Spring Security Deep Dive

### Q1: What is JWT (JSON Web Token) and why is it used in web applications?

A **JWT** (RFC 7519) is a compact, URL-safe, **cryptographically signed** (JWS) or encrypted (JWE) token format used to assert claims between two parties without requiring the server to store session state in memory or a shared session database.

**Under-the-Hood Mechanics:**
- Traditional cookie-based sessions require the backend to persist a `JSESSIONID -> Session` mapping (in heap memory, breaking horizontal scaling without sticky sessions, or in Redis, adding a network hop of ~0.5–2 ms per request and a single availability dependency).
- A **JWS** (the standard JWT used for auth) lets any stateless API node or microservice verify authenticity locally using a cryptographic key (HMAC shared secret or RSA/ECDSA public key fetched from a cached JWKS endpoint), reducing auth verification to pure CPU work (~10–80 microseconds for HMAC/ECDSA verification) with zero database round-trips on the hot path.
- **Critical Distinction:** Standard JWTs are **Base64URL-encoded, NOT encrypted**. Anyone possessing the token can decode the header and payload with `base64 -d`. Never put passwords, PII, SSNs, or API secrets inside JWS claims.

| Dimension | Stateful Server Session (Redis) | Stateless JWT (JWS) |
| :--- | :--- | :--- |
| **Lookup Cost per Request** | Network hop to Redis/DB (~0.5–2 ms) | Local CPU signature verify (~0.01–0.08 ms) |
| **Horizontal Scaling** | Shared store required | Trivial; any node with the public key verifies |
| **Instant Revocation** | `O(1)` (`DEL session:<id>`) | Hard; requires short TTL + denylist/jti or token versioning |
| **Payload Size** | ~32-byte session cookie | Typically 300–1,200 bytes on every HTTP header |
| **Best Fit** | Single-domain web apps, banking needing instant kill-switch | Distributed microservices, SPAs, mobile & federated OAuth2/OIDC |

**Production Best Practice:** Pair **short-lived access tokens** (5–15 minutes, stateless JWT) with **opaque, rotating refresh tokens** stored hashed in the database (supporting reuse detection and instant logout).

---

### Q2: Consider an application where users access resources based on roles (e.g., `ADMIN` or `USER`). How does JWT facilitate secure role-based access control?

JWT carries identity (`sub`) and authorization metadata (`roles`, `scope`, or `authorities`) as signed claims inside the payload. Because the signature binds header + payload to the identity provider's secret/private key, downstream services can enforce coarse-grained RBAC locally without querying the User/Roles table on every request.

**Flow at Runtime:**
1. **Authentication (IdP / Auth Service):** Verifies credentials, loads roles from the database (single read at login/refresh), mints a signed JWT containing `sub`, `roles`, `iss`, `aud`, `iat`, `exp`, and `jti`.
2. **Authorization (Resource Server):** Validates the signature, expiry, issuer, and audience; extracts `roles`; maps them into Spring Security `GrantedAuthority` objects (e.g., `ROLE_ADMIN`, `ROLE_USER`); evaluates endpoint rules.

**Edge Case — Stale Role Claims (Privilege Downgrade Lag):**
If an `ADMIN` is demoted to `USER` at 10:00 AM, their existing JWT still asserts `ADMIN` until `exp` elapses.
- Mitigations: (a) keep access-token TTL short (5–15 min); (b) include a `tokenVersion` or `authzVersion` claim checked against a fast local/Redis cache for sensitive admin mutations; (c) re-query authoritative permissions on high-risk operations (wire transfers, role grants, account deletion).

---

### Q3: What are the three main parts of a JWT, and what does each part represent?

A compact JWS consists of three Base64URL-encoded segments separated by dots (`.`): `header.payload.signature`.

```text
<base64url(header)>.<base64url(payload)>.<base64url(signature)>
```

1. **Header (JOSE Header):** JSON metadata describing the token type and signing algorithm:
   ```json
   {
     "alg": "RS256",
     "typ": "JWT",
     "kid": "auth-key-2026-q4"
   }
   ```
   - `alg`: Signature algorithm (`RS256`, `ES256`, `HS256`).
   - `kid`: Key ID used to look up the right verification key in a JWKS document during zero-downtime key rotation.
2. **Payload (Claims Set):** JSON object carrying **registered**, **public**, and **private** claims:
   ```json
   {
     "iss": "https://auth.example.com",
     "aud": "orders-api",
     "sub": "user-94821",
     "roles": ["USER"],
     "jti": "c91f2a70-4e3b-4c51-b9ef-6c1d3e4f5a6b",
     "iat": 1767022800,
     "exp": 1767023700
   }
   ```
   - Always validate `iss` (issuer), `aud` (audience — prevents cross-service token replay), `exp` (expiration), and optionally `nbf` (not before) with minimal clock skew (30–60s).
3. **Signature:** Cryptographic integrity tag computed over the ASCII bytes of the **encoded** header and payload:
   ```text
   RSASHA256(
     base64url(header) + "." + base64url(payload),
     privateKey
   )
   ```
   Notice it signs the exact Base64URL strings, not re-serialized JSON (eliminating JSON whitespace/key-ordering canonicalization ambiguities).

**Symmetric vs Asymmetric Signing Trade-Off:**

| Algorithm | Key Model | Blast Radius if a Resource Server Is Compromised | Latency & Rotation |
| :--- | :--- | :--- | :--- |
| **`HS256` (HMAC-SHA256)** | Single shared secret | **Severe:** Compromised downstream service can *mint* forged `ADMIN` tokens | Faster (~10 µs); hard to rotate across many services |
| **`RS256` (RSA-SHA256)** | Private key signs, Public key verifies | **Contained:** Resource servers only hold the public key and cannot forge tokens | Slightly slower (~50–100 µs); clean JWKS rotation via `kid` |
| **`ES256` (ECDSA P-256)** | Private key signs, Public key verifies | **Contained:** Same asymmetric trust boundary as RS256 | Smaller signatures & faster than RSA-2048; preferred for modern APIs |

---

### Q4: Detail a scenario where modifying any part of a JWT could lead to security vulnerabilities.

Consider a privilege-escalation attack: a user logs in with a legitimate token whose payload contains `"roles": ["USER"]`.

1. **Direct Payload Tampering:** The attacker Base64URL-decodes the middle segment, edits `"roles": ["USER"]` to `"roles": ["ADMIN"]`, re-encodes it, and sends it with the original signature. If the backend calls a decoder (`parseClaimsJwt` / `JWT.decode`) without verifying the signature, or skips verification in a custom filter, it grants full admin access.
2. **Header Algorithm Confusion — `alg: none` Attack:** Historic JWT libraries accepted `"alg": "none"` in the header and stripped signature verification entirely, allowing any attacker to forge arbitrary claims with an empty third segment (`header.payload.`).
3. **RS256-to-HS256 Key Confusion Attack:** If the server expects `RS256` (asymmetric) but lets the incoming token's `alg` header pick the verifier, an attacker changes `"alg": "HS256"` and signs a forged `"roles": ["ADMIN"]` payload using the server's **publicly available RSA public key** as the HMAC shared secret. A naive library verifies HMAC against that public key bytes and accepts the forged token.
4. **Header `kid` Injection & `jku` SSRF:** Unsanitized `kid` values passed to SQL or file paths enable SQL injection or directory traversal (e.g., `kid: "../../dev/null"` signing with empty bytes). Unvalidated `jku`/`jwk` headers let attackers point the server at an attacker-controlled JWKS URL.

**Hardened Defenses:**
- **Allowlist expected algorithms explicitly** in code (`RS256` or `ES256`) — never trust the token header's `alg` field to select the verification key type.
- Strictly verify `iss`, `aud`, `exp`, and `nbf` on every request; reject missing/blank signatures.
- Use mature, maintained libraries (`spring-security-oauth2-resource-server` with Nimbus JOSE, or `jjwt` 0.12.x) — never hand-roll signature checks.
- Store keys in KMS/Vault/HSM; resolve `kid` strictly via an in-memory map lookup from a pinned JWKS endpoint.

---

### Q5: How do you generate a JWT in a Spring Boot application?

After Spring Security authenticates the user via `AuthenticationManager` (verifying hashed password with `BCryptPasswordEncoder` or `Argon2PasswordEncoder`), mint the signed token in a dedicated `JwtService`. In production microservices, prefer asymmetric `RS256` (or `ES256`) with the private key loaded from a KMS or secret manager.

Below is a clean, Java 17/21 service using **JJWT 0.12.x** (no deprecated `SignatureAlgorithm` or `setSubject` methods):

```java
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Service;

import java.security.PrivateKey;
import java.security.PublicKey;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class JwtService {

    private static final String ISSUER = "https://auth.example.com";
    private static final String AUDIENCE = "orders-api";
    private static final Duration ACCESS_TTL = Duration.ofMinutes(15);

    private final PrivateKey privateKey;
    private final PublicKey publicKey;
    private final String keyId;
    private final Clock clock;

    public JwtService(PrivateKey privateKey, PublicKey publicKey, String keyId, Clock clock) {
        this.privateKey = privateKey;
        this.publicKey = publicKey;
        this.keyId = keyId;
        this.clock = clock;
    }

    public String generateAccessToken(String userId, List<String> roles) {
        Instant now = Instant.now(clock);
        return Jwts.builder()
                .header().keyId(keyId).and()
                .id(UUID.randomUUID().toString())
                .issuer(ISSUER)
                .audience().add(AUDIENCE).and()
                .subject(userId)
                .claim("roles", roles)
                .issuedAt(Date.from(now))
                .notBefore(Date.from(now))
                .expiration(Date.from(now.plus(ACCESS_TTL)))
                .signWith(privateKey, Jwts.SIG.RS256)
                .compact();
    }

    public Claims parseAndValidate(String token) {
        return Jwts.parser()
                .verifyWith(publicKey)                // Pins asymmetric verification key (blocks HS256 confusion)
                .requireIssuer(ISSUER)
                .requireAudience(AUDIENCE)
                .clock(() -> Date.from(Instant.now(clock)))
                .clockSkewSeconds(30)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
```

**Principal-Level Details:**
- Injecting `java.time.Clock` makes expiration and clock-skew behavior deterministic in unit tests.
- Never hardcode HMAC secrets inside `application.yml` or source control; load keys from Vault / AWS Secrets Manager / Kubernetes mounted secrets.
- Always cap `roles` / claims payload size so HTTP headers never breach proxy buffer limits (Nginx default header buffer is 8 KB; Envoy/ALB limits vary between 16–64 KB).

---

### Q6: How does Spring Security validate a JWT in an incoming request?

Every HTTP request entering a Spring Boot web app passes through the Servlet container into `DelegatingFilterProxy` -> `FilterChainProxy` -> your configured `SecurityFilterChain`.

In a stateless JWT architecture, you register a custom filter extending **`OncePerRequestFilter`** right before `UsernamePasswordAuthenticationFilter` (or, even cleaner in Spring Security 6, enable `.oauth2ResourceServer(oauth2 -> oauth2.jwt(...))` so Spring's built-in `BearerTokenAuthenticationFilter` + `JwtDecoder` handles JWKS fetching, caching, rotation, and RFC 6750 error responses automatically).

```java
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Intentionally NOT annotated with @Component — register inside @Bean SecurityFilterChain
// to prevent Spring Boot from auto-registering it a second time in the outer Servlet chain.
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";
    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(BEARER_PREFIX.length()).trim();
        try {
            Claims claims = jwtService.parseAndValidate(token);
            String userId = claims.getSubject();

            if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                @SuppressWarnings("unchecked")
                List<String> roles = claims.get("roles", List.class);
                List<SimpleGrantedAuthority> authorities = roles == null
                        ? List.of()
                        : roles.stream()
                                .map(role -> role.startsWith("ROLE_") ? role : "ROLE_" + role)
                                .map(SimpleGrantedAuthority::new)
                                .toList();

                var authToken = new UsernamePasswordAuthenticationToken(userId, null, authorities);
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContext context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(authToken);
                SecurityContextHolder.setContext(context);
            }
            filterChain.doFilter(request, response);
        } catch (JwtException | IllegalArgumentException ex) {
            SecurityContextHolder.clearContext();
            // Delegate cleanly to AuthenticationEntryPoint (returns 401 with WWW-Authenticate header)
            // instead of silently swallowing or returning 500.
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer error=\"invalid_token\"");
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"invalid_or_expired_token\"}");
        }
    }
}
```

**Why `OncePerRequestFilter` and `createEmptyContext()`?**
- `OncePerRequestFilter` guarantees the filter executes exactly once per HTTP request dispatch (preventing double execution during internal `FORWARD` or `ERROR` dispatches).
- `SecurityContextHolder.createEmptyContext()` avoids race conditions if multiple threads share a context instance across async boundaries.
- **Production Gotcha:** If you annotate the filter with `@Component`, Spring Boot **also auto-registers it in the outer Servlet container filter chain** — meaning it runs twice (even for `permitAll()` endpoints)! Either omit `@Component` and instantiate it inside `@Bean SecurityFilterChain`, or register a `FilterRegistrationBean` with `setEnabled(false)`.

---

### Q7: Imagine an e-commerce application where a user's token must be validated before they can place an order. How does Spring Security handle this validation process end-to-end?

Tracing `POST /api/v1/orders` with `Authorization: Bearer <jwt>`:

1. **TLS Termination & Edge Gateway:** HTTPS decrypts the header at the API Gateway / ALB (never send Bearer tokens over plaintext HTTP). The gateway can optionally validate signature early and reject malformed floods before consuming JVM threads.
2. **`SecurityFilterChain` Interception:** Spring's `CorsFilter` -> `JwtAuthenticationFilter` (or `BearerTokenAuthenticationFilter`) intercepts the request.
3. **Token Extraction & Cryptographic Validation:** Extracts the Bearer token, validates signature (`RS256`), `iss`, `aud`, `exp`, and `nbf`. Optional fast-path check against a Redis `jti` revocation set (only for high-risk flows like checkout or compromised sessions).
4. **Authentication Failure Path:** If missing, malformed, expired, or invalid signature, `ExceptionTranslationFilter` invokes `AuthenticationEntryPoint`, returning **`401 Unauthorized`** with `WWW-Authenticate: Bearer`. The order controller is **never executed**.
5. **SecurityContext Population:** On success, the authenticated `Principal` (`userId`) and `GrantedAuthority` collection are stored on the thread-local `SecurityContext`.
6. **Authorization Check (`AuthorizationFilter` + `@PreAuthorize`):** Checks URL rules (e.g., `hasRole("CUSTOMER")`) and method-level ownership checks. If authenticated but lacking role/permission, `AccessDeniedHandler` returns **`403 Forbidden`** (distinct from `401`).
7. **Domain Invariants (Controller / Service):** Derive `customerId` **exclusively from the verified JWT `sub` claim** — never trust a `userId` sent in the JSON request body (prevents IDOR attacks where user A submits an order billed to user B). Pair `POST /api/v1/orders` with an **`Idempotency-Key` header** so client retries after timeouts never double-charge or double-create orders.
8. **Cleanup:** `SecurityContextHolderFilter` clears the `ThreadLocal` context before the Tomcat worker thread returns to the pool, preventing cross-request identity leakage.

---

### Q8: How can you implement role-based access control (RBAC) using JWT in a Spring Boot application?

Use **defense-in-depth**: enforce coarse-grained rules in `SecurityFilterChain` (fail-closed with `anyRequest().authenticated()`) AND fine-grained business/ownership rules at the service layer with `@EnableMethodSecurity` and `@PreAuthorize`.

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity // Spring Security 6 (replaces deprecated @EnableGlobalMethodSecurity)
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtService jwtService) throws Exception {

        var jwtFilter = new JwtAuthenticationFilter(jwtService);

        return http
                .csrf(AbstractHttpConfigurer::disable) // Safe ONLY for pure Bearer-header APIs (not cookie auth!)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health/**", "/api/v1/auth/**").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/v1/orders").hasAnyRole("USER", "ADMIN")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}
```

And at the service layer (protecting against internal callers and horizontal privilege escalation):

```java
@Service
public class OrderService {

    @PreAuthorize("hasRole('ADMIN') or #customerId == authentication.name")
    public OrderResponse getOrder(String orderId, String customerId) {
        // Guaranteed caller is either ADMIN or the resource owner
        return loadOrder(orderId, customerId);
    }
}
```

**Critical Production Gotchas:**
- **CSRF Disable Rule:** Disabling CSRF is safe *only* when tokens ride in the `Authorization` header (browsers never auto-attach custom headers cross-site). If you ever store the JWT in a cookie (`HttpOnly; Secure`), you **must** keep CSRF protection enabled or enforce `SameSite=Strict/Lax` + CSRF tokens.
- **Self-Invocation Bypass:** `@PreAuthorize` works via Spring AOP dynamic proxies. Calling `this.getOrder(...)` from another method inside the same `OrderService` class bypasses the proxy and skips the security check entirely.
- **Prefix Convention:** `hasRole("ADMIN")` automatically prepends `ROLE_` and checks for authority `"ROLE_ADMIN"`. `hasAuthority("SCOPE_orders:write")` checks exact strings without any prefix.

---

### Q9: A healthcare system needs to restrict access to patient records based on whether the requester is a doctor, nurse, or administrative staff. How would JWT and RBAC work together in this case?

Pure role-only RBAC (`ROLE_DOCTOR`) is **insufficient for HIPAA/GDPR healthcare systems** because a doctor should not read the records of *every* patient in the hospital — only patients under their active care. Production healthcare combines **JWT + RBAC + ABAC (Attribute-Based Access Control)** with immutable audit logging:

1. **JWT Token Design (Minimal Claims):** Keep PII out of the token. Embed pseudonymous `sub`, `roles`, `department`, `facility_id`, and fine-grained `scopes` (e.g., `ehr:read`, `ehr:write`, `billing:read`).
2. **Permission Matrix:**

| Role | Clinical Notes / Diagnoses | Vitals & Medication Admin | Billing & Insurance |
| :--- | :--- | :--- | :--- |
| **`ROLE_DOCTOR`** | Read/Write (assigned patients only) | Read/Write (assigned) | No access (least privilege) |
| **`ROLE_NURSE`** | Read (assigned ward/shift only) | Read/Write (assigned ward/shift) | No access |
| **`ROLE_ADMIN_STAFF`** | **Denied** (masked/403) | **Denied** | Read/Write (facility-scoped) |

3. **Layered Enforcement (RBAC + ABAC Policy):**
   - Gateway/Filter validates JWT and enforces endpoint scopes (`ehr:read` vs `billing:read`).
   - Service layer evaluates an **authorization policy** against live DB/cache attributes (avoiding putting mutable patient-assignment arrays inside a stale JWT):
     - *Doctor:* `careTeamRepo.isAssigned(doctorId, patientId)` OR explicit **break-the-glass** emergency override (requiring reason code + immediate pager/alert to Compliance Officer).
     - *Nurse:* `ward == patient.currentWard && shiftIsActive(nurseId)`.
     - *Admin:* Query returns a dedicated `BillingRecordDto` projection — never load clinical columns over the wire or rely on UI hiding.
4. **Compliance Controls:**
   - **Immutable Audit Log:** Every read/write/deny emits an append-only event (`who`, `patientId`, `action`, `reason`, `timestamp`, `traceId`) to WORM storage.
   - **Short TTL + Immediate Revocation:** Keep access tokens ≤ 5 min and propagate clinician termination / suspension events immediately via a Redis revocation key or OAuth2 introspection.
   - **Field-Level Encryption:** Encrypt sensitive clinical columns at rest (envelope encryption via KMS) in addition to TLS 1.3 in transit.

---

## 2. Round 1 — Spring Data JPA & Repository Internals

### Q10: How is `CrudRepository` different from `JpaRepository`?

Spring Data builds a layered abstraction separating generic persistence contracts from JPA-specific execution mechanics. **Note the important Spring Data 3.0+ (Spring Boot 3.x) hierarchy shift** — `PagingAndSortingRepository` no longer extends `CrudRepository`, and `ListCrudRepository` / `ListPagingAndSortingRepository` were introduced to return `List<T>` instead of `Iterable<T>`:

```text
Repository<T, ID>  (marker interface)
 ├── CrudRepository<T, ID>                 (basic CRUD, returns Iterable<T>)
 │    └── ListCrudRepository<T, ID>        (returns List<T> — Spring Data 3.0+)
 ├── PagingAndSortingRepository<T, ID>     (Pageable, Sort)
 │    └── ListPagingAndSortingRepository<T, ID>
 └── QueryByExampleExecutor<T>             (dynamic Example queries)
         │
         └── JpaRepository<T, ID>          (extends ListCrudRepository, ListPagingAndSortingRepository,
                                            QueryByExampleExecutor + JPA flush/batch APIs)
```

| Feature | `CrudRepository<T, ID>` | `PagingAndSortingRepository<T, ID>` | `JpaRepository<T, ID>` |
| :--- | :--- | :--- | :--- |
| **Return Type (`findAll`)** | `Iterable<T>` | `Iterable<T>` / `Page<T>` | `List<T>` / `Page<T>` |
| **Pagination & Sorting** | No | Yes (`Pageable`, `Sort`) | Yes (inherited) |
| **Explicit Flush** | No | No | Yes (`flush()`, `saveAndFlush()`) |
| **Bulk Delete (single JPQL)** | No (`deleteAllById` loops entity deletes) | No | Yes (`deleteAllInBatch()`, `deleteAllByIdInBatch()`) |
| **Lazy Proxy Reference** | No | No | Yes (`getReferenceById(id)`) |
| **Query by Example** | No | No | Yes (`findAll(Example<S>)`) |
| **Store Portability** | Store-agnostic (Redis, Mongo, JDBC, JPA) | Store-agnostic | Strictly JPA/Hibernate |

Under the hood, Spring Data generates a JDK dynamic proxy backed by `SimpleJpaRepository`, which wraps Hibernate's `EntityManager`. Even if you extend `CrudRepository`, on a JPA stack the backing bean is *still* `SimpleJpaRepository` — you simply lose compile-time access to the JPA-specific methods on your interface.

---

### Q11: What are the consequences of using `CrudRepository` instead of `JpaRepository` in a large application with complex database transactions?

1. **No Pagination / Sorting Out-of-the-Box (Memory & OOM Risk):** Calling `findAll()` on a table with 2 million rows attempts to materialize every row into the JVM heap and Hibernate's L1 Persistence Context (`SessionImpl`), triggering GC thrashing or `OutOfMemoryError`. Engineers often fall back to slicing in Java memory or writing fragile custom JPQL.
2. **Row-by-Row Delete Amplification:** `CrudRepository.deleteAll()` / `deleteAllById()` fetches every entity into memory and emits `N` individual `DELETE` statements (plus cascades/lifecycle callbacks). `JpaRepository.deleteAllInBatch()` executes a single set-based `DELETE FROM ... WHERE id IN (...)` — orders of magnitude faster for bulk purges (**caveat:** batch deletes bypass JPA lifecycle hooks like `@PreRemove`, cascades, and do not automatically evict entities already loaded in the L1 cache).
3. **No Explicit Flush Control (`flush()` / `saveAndFlush()`):** In complex transactions combining native SQL or bulk JPQL updates with managed entities, or when catching a unique constraint violation *inside* a transaction before commit, you lack direct `saveAndFlush()` control. (Remember: Hibernate defers `INSERT`/`UPDATE` until flush time; without flushing, errors surface at transaction commit outside your `try/catch` block.)
4. **Extra `SELECT` Round-Trips When Only a Foreign Key Is Needed:** Without `getReferenceById(id)`, setting a `@ManyToOne` association requires `findById(id)` (a full `SELECT` hitting the DB). `getReferenceById` returns an uninitialized Hibernate proxy containing just the ID, eliminating the unnecessary `SELECT`.
5. **Boilerplate Conversion Friction:** `CrudRepository` returns `Iterable<T>`, forcing repetitive `StreamSupport.stream(...)` or manual list copying across service layers.

*When IS `CrudRepository` preferable?* In **strictly constrained domain modules** or polyglot libraries where you intentionally restrict callers from calling `findAll()`, or when building repositories targeting non-JPA stores (Spring Data JDBC / Redis).

---

### Q12: What are the default methods provided by `JpaRepository`?

Grouped by contract inside `SimpleJpaRepository`:

- **Core CRUD (`CrudRepository` / `ListCrudRepository`):** `save(S)`, `saveAll(Iterable<S>)`, `findById(ID)`, `existsById(ID)`, `findAll()`, `findAllById(Iterable<ID>)`, `count()`, `deleteById(ID)`, `delete(T)`, `deleteAllById(Iterable<ID>)`, `deleteAll(Iterable<T>)`, `deleteAll()`.
- **Pagination & Sorting (`ListPagingAndSortingRepository`):** `findAll(Sort)`, `findAll(Pageable)`.
- **JPA-Specific (`JpaRepository`):**
  - `flush()` — synchronizes the Persistence Context with the database immediately.
  - `saveAndFlush(S)` and `saveAllAndFlush(Iterable<S>)` — persists and immediately flushes.
  - `deleteAllInBatch()`, `deleteAllInBatch(Iterable<T>)`, `deleteAllByIdInBatch(Iterable<ID>)` — single-statement bulk deletes.
  - `getReferenceById(ID)` — returns a lazy reference proxy (replaces deprecated `getOne`/`getById`).
- **Query by Example (`QueryByExampleExecutor`):** `findOne(Example<S>)`, `findAll(Example<S>)`, `findAll(Example<S>, Sort/Pageable)`, `count(Example<S>)`, `exists(Example<S>)`.

**Subtle `save()` Internal Mechanic:** Spring Data calls `entityInformation.isNew(entity)`. If the entity's `@Id` is `null` (or primitive `0`), it executes `em.persist()` (one `INSERT`). If you assign a UUID or business ID manually *before* calling `save()`, `isNew()` returns `false`, triggering `em.merge()` — which executes an **extra `SELECT` before every `INSERT`**. Fix this by implementing `Persistable<ID>` or letting Hibernate generate the ID / using `@Version`.

---

### Q13: In a blog application, how would methods like `findAll`, `save`, and `delete` be typically used?

Naively wiring raw `findAll()`, `save()`, and `delete()` works for 100 posts but breaks down quickly in production:

- **Listing the Home Feed (`findAll`):** Never call unpaged `findAll()`. Use **DTO projections** + pagination (`Page<PostSummaryDto> findByStatusOrderByPublishedAtDesc(Status status, Pageable pageable)`), or **keyset (cursor) pagination** (`WHERE (published_at, id) < (:cursorTs, :cursorId) ORDER BY published_at DESC, id DESC LIMIT 20`) because `OFFSET 50000` forces Postgres/MySQL to scan and discard 50,000 rows (`O(N)` degradation).
- **Creating & Updating Posts (`save`):**
  - *Create:* Map request DTO -> new `Post` entity -> `postRepository.save(post)` (`persist`).
  - *Update:* Load managed entity -> apply validated mutations -> rely on **Hibernate dirty checking** inside `@Transactional` (Hibernate auto-emits an `UPDATE` at flush — no explicit `save()` call even needed!). Add `@Version Long version` for **optimistic locking** so two concurrent editors never silently overwrite each other's changes.
- **Deleting Posts (`delete`):**
  - Most production blogs prefer **soft deletion** (`deleted_at` timestamp + `@SQLRestriction("deleted_at IS NULL")` or explicit status filter) to preserve audit trails, comments, SEO redirects, and accidental-delete recovery.
  - For hard deletion, prefer `deleteById` only after confirming child-record strategy (bulk DB `ON DELETE CASCADE` vs JPA entity cascade, which loads every child comment into memory).

---

### Q14: How do you create a custom query using `@Query` annotations in a JPA repository?

Use `@Query` when derived method names become unreadable (more than 2–3 conditions), when fetching **constructor DTO projections**, or when needing SQL-dialect features (CTEs, window functions, `FOR UPDATE SKIP LOCKED`, partial indexes).

```java
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    // 1. JPQL with DTO Projection (avoids fetching LOB body & skips dirty-checking snapshots!)
    @Query("""
            SELECT new com.example.blog.dto.PostSummaryDto(p.id, p.title, a.displayName, p.publishedAt)
            FROM Post p
            JOIN p.author a
            WHERE p.status = :status
              AND p.publishedAt >= :since
            """)
    Page<PostSummaryDto> findPublishedSummaries(
            @Param("status") PostStatus status,
            @Param("since") Instant since,
            Pageable pageable);

    // 2. Native SQL with Explicit countQuery (mandatory for paginated native queries!)
    @Query(
            value = """
                    SELECT p.* FROM posts p
                    WHERE p.tags @> CAST(:tagJson AS jsonb)
                    ORDER BY p.published_at DESC
                    """,
            countQuery = """
                    SELECT COUNT(*) FROM posts p
                    WHERE p.tags @> CAST(:tagJson AS jsonb)
                    """,
            nativeQuery = true)
    Page<Post> findByJsonTag(@Param("tagJson") String tagJson, Pageable pageable);

    // 3. Bulk Update — MUST clear L1 cache to avoid stale managed entities in the same transaction
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE Post p SET p.status = :target WHERE p.status = :current AND p.publishedAt < :cutoff")
    int archiveOlderThan(
            @Param("current") PostStatus current,
            @Param("target") PostStatus target,
            @Param("cutoff") Instant cutoff);
}
```

| Approach | Query Language | Checked at Startup? | DB Portability | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **Derived Method Name** | Generated JPQL | Yes | High | Simple 1–2 predicate lookups |
| **`@Query` (JPQL)** | JPQL (entity-oriented) | Yes (Hibernate validates syntax) | High | Joins, DTO projections, bulk updates |
| **`@Query(nativeQuery = true)`** | Vendor SQL | **No** (fails at runtime!) | Low | Window functions, CTEs, JSONB, `SKIP LOCKED` |

**Gotchas:**
- Always use named parameters (`:param` + `@Param`) or positional (`?1`) — **never** concatenate user input into query strings (SQL/JPQL injection).
- Forgetting `clearAutomatically = true` on `@Modifying` causes stale reads later in the same `@Transactional` method because Hibernate's L1 cache is completely unaware of bulk SQL mutations.
- Adding `JOIN FETCH` *together with* `Pageable` causes Hibernate warning `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!` — loading the **entire table** into JVM memory! Fix with a two-step query (fetch paginated IDs first, then `JOIN FETCH` by `id IN :ids`).

---

### Q15: Consider a social media application with a complex friends and followers system. What challenges could arise with JPA when managing these relationships?

Social graphs (`followers`, `friends`, `blocks`) are classic **JPA stress traps**. Here are the failure modes and how Principal Engineers fix them:

1. **Infinite JSON Serialization Recursion:** Bidirectional entities (`User -> Set<User> followers -> Set<User> following`) throw `StackOverflowError` when Jackson walks the object graph. **Fix:** Never serialize JPA entities directly from controllers — return explicit **DTOs**.
2. **`equals()` / `hashCode()` Broken Contract & Lazy Loading Explosion:** Using Lombok `@Data` on JPA entities generates `equals`/`hashCode`/`toString` touching lazy collections, triggering accidental queries and breaking `HashSet` membership when an auto-generated `@Id` changes from `null` to `42` after `persist()`. **Fix:** Implement `equals()`/`hashCode()` using an immutable business key (UUID) or Hibernate-safe class + non-null ID pattern; never use `@Data` on `@Entity`.
3. **`@ManyToMany` `List` (Bag) Delete-All-and-Reinsert Trap:** Removing 1 follower from a `@ManyToMany List<User>` causes Hibernate to issue `DELETE FROM user_followers WHERE user_id = ?` (wiping **all** rows!) followed by `N − 1` `INSERT` statements. Adding two `List` `JOIN FETCH`es throws `MultipleBagFetchException`. **Fix:** Either use `Set<T>` or — **best practice at scale** — promote the join table to an explicit entity (`Follow` with `followerId`, `followeeId`, `createdAt`, `status`) modeled as two `@ManyToOne` mappings!
4. **N+1 Query Problem & `EAGER` Fetching Traps:** Loading 100 users and reading `user.getFollowers().size()` fires 1 + 100 SQL queries. Changing to `FetchType.EAGER` causes cartesian-product explosions and loads huge graphs even for endpoints that only need the user's username. **Fix:** Keep **every** association `FetchType.LAZY` (including `@ManyToOne`, whose JPA default is dangerously `EAGER`!). Use `@EntityGraph`, targeted `JOIN FETCH`, or batch fetching (`hibernate.default_batch_fetch_size: 50`).
5. **Cascade Misconfiguration:** Putting `CascadeType.ALL` (which includes `REMOVE`) on a `@ManyToMany` between `User` and `User` means deleting one account can cascade-delete the entire connected social graph! Only cascade lifecycle-owned child entities.
6. **Hotspot Contention & Distributed Scale:** A celebrity with 50 million followers cannot be loaded as a Java collection or queried with massive self-joins on OLTP Postgres. Maintain denormalized counters (`follower_count`), use keyset-paginated queries against indexed join tables `(followee_id, created_at DESC, follower_id)`, and for multi-hop graph queries ("friends of friends"), consider an explicit adjacency service / graph store or fan-out-on-write vs fan-out-on-read hybrid.

---

### Q16: How would you implement dynamic queries using the `Specification` interface with JPA repositories?

When users combine optional search filters at runtime (e.g., `status`, `author`, `minViews`, `publishedAfter`, `keyword`), derived method names explode combinatorially (`2^N` methods). **`JpaSpecificationExecutor<T>`** wraps the JPA Criteria API in composable predicates.

**Step 1:** Extend `JpaSpecificationExecutor<T>` on the repository:

```java
public interface PostRepository extends JpaRepository<Post, Long>, JpaSpecificationExecutor<Post> {
}
```

**Step 2:** Define reusable, null-safe `Specification` factory methods (ideally backed by the **JPA Static Metamodel** `Post_` generated by `hibernate-jpamodelgen` to prevent runtime typos on string field names):

```java
import org.springframework.data.jpa.domain.Specification;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public final class PostSpecifications {

    private PostSpecifications() {}

    public static Specification<Post> hasStatus(PostStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Post> titleContains(String keyword) {
        return (root, query, cb) ->
                cb.like(cb.lower(root.get("title")), "%" + escapeLike(keyword.toLowerCase()) + "%", '\\');
    }

    public static Specification<Post> publishedAfter(Instant since) {
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("publishedAt"), since);
    }

    public static Specification<Post> fromFilter(PostSearchFilter filter) {
        List<Specification<Post>> specs = new ArrayList<>();
        if (filter.status() != null) {
            specs.add(hasStatus(filter.status()));
        }
        if (filter.keyword() != null && !filter.keyword().isBlank()) {
            specs.add(titleContains(filter.keyword().trim()));
        }
        if (filter.since() != null) {
            specs.add(publishedAfter(filter.since()));
        }
        return Specification.allOf(specs); // Safe in Spring Data JPA 3.0+ (avoids deprecated .where())
    }

    private static String escapeLike(String input) {
        return input.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
```

**Step 3:** Execute with bounded pagination: `postRepository.findAll(PostSpecifications.fromFilter(filter), pageable);`

**Production Gotchas & Trade-Offs:**
- **Leading Wildcard Index Miss:** `LIKE '%term%'` cannot use a standard B-Tree index (forces sequential scan). For production free-text search, use PostgreSQL `pg_trgm` GIN index, Full-Text Search (`tsvector`), or OpenSearch/Elasticsearch.
- **Count Query + Joins:** Adding `root.join(...)` inside a `Specification` runs on the generated `COUNT(*)` query too — guard against `query.getResultType() == Long.class` or use `query.distinct(true)` carefully so pagination totals are accurate.
- **Ergonomics Trade-Off:** Criteria API is verbose for complex subqueries/projections; **Querydsl** or **jOOQ** offer dramatically better compile-time type safety and readability for heavy dynamic-query services.

---

## 3. Round 1 — REST & HTTP Semantics

### Q17: What are the different HTTP methods used in web development and what is their purpose?

Per **RFC 9110**, HTTP methods are classified by three formal architectural properties that govern browser behavior, CDN caching, and proxy/client retries:

- **Safe:** Read-only intent; must not mutate server state (allowing crawlers and prefetchers to invoke safely).
- **Idempotent:** Calling the method `N` times produces the **same server resource state** as calling it once (critical for automatic retries over flaky networks!).
- **Cacheable:** Responses may be stored and reused by caches (subject to `Cache-Control` headers).

| Method | Purpose | Safe? | Idempotent? | Cacheable? | Typical Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`GET`** | Retrieve resource representation | Yes | Yes | Yes | `200`, `304`, `404` |
| **`HEAD`** | Same as `GET`, headers only (no body — checks existence / `ETag` / `Content-Length`) | Yes | Yes | Yes | `200`, `304`, `404` |
| **`OPTIONS`** | Discover supported methods & **CORS preflight** negotiation | Yes | Yes | No | `200`, `204` |
| **`POST`** | Create subordinate resource or trigger non-idempotent command | No | **No** (unless guarded by `Idempotency-Key`) | Only with explicit freshness headers | `201` (`Location`), `200`, `202` |
| **`PUT`** | **Full replacement** of resource at known URI (create or replace) | No | Yes | No | `200`, `201`, `204` |
| **`PATCH`** | **Partial update** (JSON Merge Patch RFC 7396 or JSON Patch RFC 6902) | No | Not guaranteed (e.g. `increment +1` is non-idempotent) | No | `200`, `204`, `409` |
| **`DELETE`** | Remove resource at target URI | No | Yes (state is "absent"; repeated calls may return `204` or `404`) | No | `204`, `200`, `404` |

**Principal Distinction — Making `POST` Safe to Retry:** Because `POST /payments` is *not* natively idempotent, a network timeout between client and server leaves the client unsure whether the charge executed. Require a client-generated **`Idempotency-Key` UUID** persisted with a `UNIQUE` DB constraint and cached response payload so retries return the original result without double execution.

---

## 4. Round 2 — Techno-Managerial, Leadership & Production Architecture

### Q18: What would you do if a senior developer disagrees with your technical approach?

Treat disagreement as **signal, not ego**. Senior engineers often see edge cases, operational history, or organizational constraints that aren't in the design doc.

1. **Separate Goal from Mechanism:** Align first on the shared outcome (e.g., p99 latency under 200 ms, zero double-charges, shippable in 2 sprints) before debating implementations.
2. **Steel-Man Their Position:** Ask open probing questions (*"What failure mode worries you most with my approach?"*) and restate their concern accurately so they know you genuinely understood it.
3. **Move from Opinion to Evidence:** Compare both options across objective criteria in a lightweight **RFC / ADR (Architecture Decision Record)** table — throughput, complexity, operational burden, rollback safety, blast radius, and migration cost. Where uncertainty remains, run a **time-boxed spike / benchmark** (2–4 hours) instead of debating in circles.
4. **Disagree and Commit:** If the decision goes their way (or stays unresolved past the time-box), escalate neutrally to the Tech Lead/Architect only when the trade-off carries significant risk (security, data loss, irreversible schema lock-in). Once decided, **commit fully** to execution and set a measurable review checkpoint (e.g., revisit if error rate > 0.5% or p99 > 300 ms).

---

### Q19: How do you handle conflicts between developers and the QA team?

Dev-vs-QA friction almost always stems from **ambiguous acceptance criteria**, **late handoffs**, and **misaligned incentives** ("ship fast" vs "block bugs").

1. **Eliminate Ambiguity Before Coding ("Shift-Left"):** Run a quick **Three Amigos** check (Product + Dev + QA) before sprint pickup to lock down Given-When-Then acceptance criteria and edge cases (null inputs, boundary dates, duplicate retries).
2. **De-Escalate With Shared Artifacts:** Replace "works on my machine" vs "it's broken" with reproducible evidence: exact commit SHA, environment config, request/response payload, correlation `traceId`, and automated failing test.
3. **Classify Bugs Objectively:** Triage using a mutually agreed severity matrix (**P0** data loss/security/outage, **P1** broken core flow without workaround, **P2** minor defect with workaround, **P3** cosmetic). Let **severity + risk**, not personal seniority, drive release decisions.
4. **Automate the Contract:** Share ownership of integration tests (Testcontainers) and consumer-driven contract tests (Pact/Spring Cloud Contract) so regressions fail in CI rather than becoming manual ping-pong at code freeze.

---

### Q20: If one of your team members is consistently underperforming, how would you manage the situation?

Handle privately, empathetically, and systematically — **diagnose root cause before assuming lack of effort**:

1. **Private 1:1 Root-Cause Check:** Meet privately with **specific, factual observations** (e.g., PR rework rates, missed commitments, repeated incidents — never vague labels like "bad attitude"). Listen first to rule out blockers: unclear specs, missing domain context, tooling issues, mismatched skills, burnout, or personal emergencies.
2. **Calibrate Support to the Gap:**
   - *Skill / Context Gap:* Pair programming, architecture walkthroughs, smaller well-scoped tickets, written design-before-code checkpoints.
   - *Process / Ambiguity Gap:* Clearer acceptance criteria, tighter feedback loops during sprint (mid-ticket check-in instead of finding out at demo).
   - *Will / Accountability Gap:* Document explicit, **time-bound, measurable expectations** (30/60-day milestones).
3. **Document & Follow Up Regularly:** Run weekly 1:1 check-ins tracking concrete progress against milestones. Celebrate visible improvements publicly.
4. **Escalate Fairly if Unresolved:** If sustained coaching fails to move objective metrics, loop in engineering management/HR transparently with factual documentation so the team's morale and delivery health aren't silently dragged down (avoiding "heroics" where peers permanently absorb their workload).

---

### Q21: Suppose your project deadline is near, but testing is incomplete. What would you prioritize?

**Never silently ship untested critical paths.** Switch from "try to test everything equally" to **risk-based triage with transparent trade-offs**:

1. **Communicate Risk Immediately (No Surprises):** Flag the exact gap, blast radius, and revised timeline to stakeholders *right away* with concrete options — never wait until release night.
2. **Cut Scope, Not Quality:** Defer low-risk or non-essential features behind **feature flags** so core value ships safely.
3. **Prioritize Testing by Blast Radius & Reversibility:**
   - **Must-Pass (Non-Negotiable):** Authentication/authorization, financial/billing calculations, destructive DB migrations, core user journey (happy path + critical failure path), security/PII isolation, and rollback verification.
   - **Acceptable Fast-Follow:** Cosmetic UI tweaks, secondary admin exports, rare edge flows (mitigated with monitoring/alerts).
4. **Mitigate Residual Risk in Deployment:** Ship via **canary release (5% -> 25% -> 100%)**, automated health checks, and pre-tested rollback scripts (using **expand-and-contract** DB migrations so old app code still runs cleanly against the new schema!).
5. **Post-Release Hygiene:** Pay back the test gap as the very first task next sprint — and run a blameless retro on *why* testing got squeezed (late requirements, brittle environments, missing CI automation).

---

### Q22: What would you do if a client keeps changing requirements frequently?

Distinguish **healthy agile discovery** from **unmanaged scope creep**:

1. **Acknowledge & Quantify Impact:** Never say a blind "yes" or a flat "no". Respond with a calm impact framing: *"We can definitely add X. To keep Friday's release stable, it costs ~3 engineering days — we can either swap out Y from this sprint, or slot X into the next sprint."*
2. **Lock an Ironclad Sprint Boundary (with Formal Change Control):** Protect the active sprint commitment once in progress. Route new requests into the backlog for prioritization; only break the sprint for genuine P0/regulatory emergencies with explicit sign-off on what drops.
3. **Clarify the "Why" Behind the Churn:** Frequent pivots often signal unclear user outcomes or stakeholder misalignment. Run a quick discovery session / clickable prototype before writing backend schemas and migrations.
4. **Architect for Volatility:** Isolate volatile business rules behind **clean interfaces / strategy patterns / configuration flags**, defer premature abstractions, and keep database migrations incremental so pivots stay cheap.

---

### Q23: If a third-party API you depend on goes down, what will you do in this situation?

Treat every external dependency as **guaranteed to fail** and isolate its failure domain so a partner outage never cascades into your entire platform (fail-fast + graceful degradation):

**Immediate Mitigation & Resilience Patterns (Resilience4j / Java 21):**
1. **Strict Timeouts (Connect + Read):** Never leave HTTP clients at infinite default timeouts. If a partner hangs for 30s, 200 Tomcat threads fill up in seconds and take down *unrelated* endpoints (like `/actuator/health` or login).
2. **Circuit Breaker (`CLOSED -> OPEN -> HALF_OPEN`):** Trip open once failure rate exceeds a threshold (e.g., ≥ 50% over 20 calls) so subsequent calls fail fast in < 1 ms instead of piling onto a dead partner.
3. **Bulkhead Isolation:** Partition connection pools / thread pools per external vendor so a slow payment gateway cannot starve inventory or notification calls.
4. **Bounded Retries with Exponential Backoff + Full Jitter:** Only retry **idempotent** operations (or calls carrying `Idempotency-Key`) on transient errors (`429`, `502`, `503`, `504`, network reset) — **never** retry `400`/`401`/`403` and never retry synchronously in a hot loop (thundering herd).
5. **Graceful Degradation & Async Queuing:**
   - *Read Path:* Serve stale-while-revalidate cached responses (Redis/Caffeine) with an explicit UI banner ("last updated 12 min ago").
   - *Write Path:* Persist the intent locally + **Transactional Outbox -> Kafka/SQS**, acknowledge `202 Accepted` to the user, and replay cleanly when the partner recovers (with a DLQ for poison payloads).
   - *Multi-Vendor Failover:* For critical paths (payments, SMS, KYC), route traffic to a secondary provider if configured.
6. **Communication & Ops:** Page on-call, update status page honestly, monitor partner status feed, and verify recovery manually via canary traffic before closing the incident.

---

### Q24: A single API call is triggering 50+ microservice calls. Is this a good design? What would you improve?

**No — that is a classic "Distributed Monolith" / chatty fan-out anti-pattern.**

**Why It Fails Catastrophically (Quantified Math):**
- **Compounding Availability Collapse:** Even if every microservice hits **99.9% availability**, a *serial* call chain of 50 services yields effective availability of `0.999⁵⁰ ≈ 95.1%` (**~35 hours of downtime/month!**). At 99% each, availability drops to `0.99⁵⁰ ≈ 60.5%`.
- **Tail Latency Amplification:** Suppose each service has p99 = 50 ms. Even if all 50 calls run *in parallel*, the probability that *at least one* hits its p99 tail is `1 − (1 − 0.01)⁵⁰ ≈ 39.5%`! Your median user now experiences tail latency on nearly 2 out of every 5 requests.
- **Debugging, Cost & Retry Storms:** Network serialization, TLS handshakes, distributed lock contention, and amplifying retries multiply CPU/network bills and turn every incident into a 50-hop treasure hunt.

**Principal-Level Remediation Strategy:**

| Remediation Pattern | How It Eliminates the 50-Call Fan-Out | Trade-Off |
| :--- | :--- | :--- |
| **1. Merge Over-Split Bounded Contexts** | Re-align service boundaries by DDD cohesive aggregates (avoid "nanoservices" wrapping 1 table) | Requires refactoring ownership & repo boundaries |
| **2. Read-Side Denormalization / CQRS** | Consume domain events from Kafka and maintain a **materialized read view** answering the query in **1 DB lookup** | Eventual consistency (typically 50–500 ms lag) |
| **3. Batch / Bulk APIs** | Replace `N` per-item calls (`GET /price/1 ... /price/50`) with 1 `POST /prices:batchGet` | Slightly larger payloads; watch max batch size |
| **4. BFF / Aggregator with Parallelism** | Move remaining independent calls behind a **Backend-for-Frontend** using `StructuredTaskScope` (Java 21) / async fan-out + timeouts + partial fallbacks | Still bounded by slowest critical dependency |
| **5. Caching (Multi-Tier L1/L2)** | Cache slow-changing reference data (tax rules, metadata, user profile) locally via Caffeine + Redis | Cache invalidation complexity & stale TTL |

---

### Q25: Your application latency suddenly increases. How would you debug and communicate this?

Stay structured — combine **top-down incident triage (RED + USE methods)** with **calm, cadence-based stakeholder communication**:

**Phase 1 — Mitigate First, Debug Root Cause Second (0–10 min):**
1. **Check What Just Changed:** Correlate the latency spike timestamp against deployments, config/feature-flag flips, DB migrations, traffic surges (bot/DDoS/marketing campaign), or external vendor status. If a deploy correlates, **roll back immediately** — you can root-cause calmly afterward.
2. **Isolate the Layer via Distributed Tracing (OpenTelemetry / Jaeger):** Inspect p50, p95, and **p99** latency histograms (never rely on averages!) and open 5 slow traces to identify which span exploded: gateway, app CPU, GC pause, DB query, lock wait, Redis, or external HTTP.

**Phase 2 — Deep Technical Diagnosis (USE Method: Utilization, Saturation, Errors):**

| Layer | First Signal to Inspect | Common Production Culprit |
| :--- | :--- | :--- |
| **Application / JVM** | GC logs (`-Xlog:gc*`), heap usage, async-profiler flame graphs | Full GC stop-the-world pauses, lock contention, `synchronized` pinning virtual threads |
| **Thread & Conn Pools** | Tomcat active threads, **HikariCP `pending` threads** (`hikaricp_connections_pending`) | Pool exhaustion (slow DB query holds connection, cascading to all threads) |
| **Database** | `pg_stat_activity`, `EXPLAIN (ANALYZE, BUFFERS)`, lock waits | Missing index after table growth, seq scan, parameter sniffing / stale stats, row-lock pileup |
| **Network / Downstream** | Upstream HTTP durations, DNS resolution, retry rate | Partner slowdown triggering synchronous retry storms |
| **Host / K8s** | CPU throttling (`container_cpu_cfs_throttled_seconds_total`), OOMKill, disk IOPS | Over-aggressive K8s CPU limits causing CFS throttling spikes |

**Phase 3 — Communication Playbook:**
- **Internal Incident Channel:** Designate one **Incident Commander** (coordinates & communicates) separate from the debugger (fixes). Post concise updates every **15 minutes**: *Impact (who/what % affected)* -> *Current hypothesis* -> *Mitigation underway* -> *Next update time*.
- **External / Leadership:** Lead with customer impact, plain language (no raw stack traces), whether data integrity is safe, and ETA for next update — **never speculate on root cause** until confirmed by evidence.
- **Follow-Through:** Within 48 hours, write a **blameless post-mortem** covering timeline, root cause, "why existing alerts didn't catch it early", and tracked preventive action items with owners and dates.

---

## 5. Round 2 — Coding & Data Structures

### Q26: Reverse a singly linked list using recursion.

**Core Idea (Post-Order Pointer Rewiring):**
Recurse all the way to the tail node (`newHead`). As the call stack unwinds, reverse the link between `head` and `head.next` by pointing `head.next.next = head`, and immediately clear `head.next = null` so the original head becomes the new tail (preventing a **2-node cycle**!).

**Step-by-Step Trace (`1 -> 2 -> 3 -> null`):**
1. Call stack reaches `head = 3` -> base case returns `newHead = 3`.
2. Unwind to `head = 2`: `2.next.next = 2` (`3 -> 2`), `2.next = null` (`3 -> 2 -> null`). Returns `3`.
3. Unwind to `head = 1`: `1.next.next = 1` (`2 -> 1`), `1.next = null` (`3 -> 2 -> 1 -> null`). Returns `3`.

```java
public class LinkedListReversal {

    public static final class ListNode {
        public int val;
        public ListNode next;

        public ListNode(int val) {
            this.val = val;
        }

        public ListNode(int val, ListNode next) {
            this.val = val;
            this.next = next;
        }
    }

    /**
     * Recursive reversal (exact interviewer ask).
     * Time: O(N) | Space: O(N) call stack frames.
     */
    public static ListNode reverseRecursive(ListNode head) {
        if (head == null || head.next == null) {
            return head;
        }
        ListNode newHead = reverseRecursive(head.next);
        head.next.next = head;
        head.next = null; // Critical: breaks original forward link to avoid a 2-node cycle!
        return newHead;
    }

    /**
     * Production-safe iterative alternative (no StackOverflowError risk).
     * Time: O(N) | Space: O(1).
     */
    public static ListNode reverseIterative(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}
```

**Edge Cases & Principal-Level Trade-Off:**
- **Edge cases:** `head == null` (empty list), single node (`head.next == null`), 2 nodes (`1 -> 2 -> null`).
- **JVM Production Warning:** Java does **not** perform tail-call optimization (and this recursion isn't even tail-recursive!). With the default `-Xss1m` thread stack, a list longer than ~8,000–12,000 nodes triggers **`StackOverflowError`**. Always state this proactively and offer the `O(1)`-space iterative solution for production code.

| Approach | Time | Auxiliary Space | Max Safe List Size (Default JVM) |
| :--- | :--- | :--- | :--- |
| **Recursive** | `O(N)` | `O(N)` stack frames | ~8K–12K nodes (`StackOverflowError` risk) |
| **Iterative** | `O(N)` | `O(1)` | Unlimited (bounded only by heap) |

---

### Q27: Find the length of the longest substring without repeating characters.

**Core Idea (Dynamic Sliding Window + Last-Seen Jump Table):**
Maintain a window `[left, right]` with zero duplicate characters. Store the **most recent index** of every seen character. When `right` encounters a character already seen **inside the current window** (`lastSeen >= left`), jump `left` directly to `lastSeen + 1` in `O(1)` time (avoiding a redundant step-by-step shrinking loop).

**Classic Bug to Avoid (`"abba"`):**
When `right = 3` (`'a'`), `lastSeen['a']` is `0`, while `left` is already at `2` (moved past the duplicate `'b'`). Assigning `left = lastSeen + 1` naively would move `left` **backward** from `2` to `1`, letting duplicate `'b'` sneak back in! Always take **`left = Math.max(left, lastSeen + 1)`**.

```java
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

public class LongestUniqueSubstring {

    /**
     * Fast path for guaranteed 7-bit ASCII inputs.
     * Time: O(N) | Space: O(1) — fixed 512-byte array, zero boxing, L1-cache friendly.
     */
    public static int lengthAscii(String s) {
        if (s == null || s.isEmpty()) {
            return 0;
        }
        int[] lastSeen = new int[128];
        Arrays.fill(lastSeen, -1);

        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }

    /**
     * Full Unicode-safe variant (correctly handles UTF-16 surrogate pairs like emojis & CJK ext.).
     * Time: O(N) | Space: O(min(N, |alphabet|)).
     */
    public static int lengthUnicode(String s) {
        if (s == null || s.isEmpty()) {
            return 0;
        }
        Map<Integer, Integer> lastSeen = new HashMap<>();
        int left = 0;
        int maxLen = 0;
        int index = 0;

        for (int offset = 0; offset < s.length(); ) {
            int codePoint = s.codePointAt(offset);
            Integer prev = lastSeen.get(codePoint);
            if (prev != null && prev >= left) {
                left = prev + 1;
            }
            lastSeen.put(codePoint, index);
            maxLen = Math.max(maxLen, index - left + 1);

            offset += Character.charCount(codePoint);
            index++;
        }
        return maxLen;
    }
}
```

**Dry-Run Trace (`"abcabcbb"`):**

| `right` | `ch` | `lastSeen[ch]` (before) | `left` (after) | Window | `maxLen` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 0 | `'a'` | -1 | 0 | `"a"` | 1 |
| 1 | `'b'` | -1 | 0 | `"ab"` | 2 |
| 2 | `'c'` | -1 | 0 | `"abc"` | 3 |
| 3 | `'a'` | 0 (>= 0) | 1 | `"bca"` | 3 |
| 4 | `'b'` | 1 (>= 1) | 2 | `"cab"` | 3 |
| 5 | `'c'` | 2 (>= 2) | 3 | `"abc"` | 3 |
| 6 | `'b'` | 4 (>= 3) | 5 | `"cb"` | 3 |
| 7 | `'b'` | 6 (>= 5) | 7 | `"b"` | 3 |

**Result:** `3` (`"abc"`). **Edge Cases:** `null` / `""` -> `0`; `"bbbbb"` -> `1`; `"abba"` -> `2`; `"pwwkew"` -> `3`; Unicode emojis (2 UTF-16 `char`s per code point — `lengthUnicode` counts true characters, not raw `char` units!).

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Sopra Steria Java Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before answering any question in a 90-minute enterprise Java interview (whether Sopra Steria, Deloitte, Capgemini, or a Tier-1 product team), open with a 30–60 second structural anchor:

1. **State Non-Negotiable Invariants Upfront:** Name the contract that must *never* break — cryptographic integrity & least privilege for JWT/RBAC, ACID & predictable SQL count for JPA, idempotency for retries, or `O(1)` stack safety on linked lists.
2. **Anchor With Physical Mechanics & Numbers:** Cite real engine math instead of adjectives — local CPU verify (~50 µs) vs Redis hop (~1 ms), compounding availability (`0.999⁵⁰ ≈ 95.1%`), parallel tail latency (`1 − 0.99⁵⁰ ≈ 39.5%`), or HikariCP pool saturation (`pending` connections).
3. **Name Failure Boundaries Before Asked:** Proactively flag stale JWT role claims, `alg` confusion, N+1 queries, `MultipleBagFetchException`, `OFFSET` scan degradation, non-idempotent retries, and JVM `StackOverflowError`.
4. **Close With Day-2 Operational Realism:** Explain how it runs in production — JWKS key rotation via `kid`, OpenTelemetry trace correlation, immutable audit logs for healthcare/finance, canary rollouts, and blameless post-mortems.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "JWT is encrypted and completely stateless, so we can put user profile & permissions in it and never touch the database again."
* **Junior/Mid Answer:** *"Yes, JWT encrypts user data securely using the secret key, so you can store everything inside the payload and avoid database calls completely — even for logout and role updates."*
* **Principal Rebuttal:**
  > *"Standard JWTs (JWS, RFC 7519) are **signed and Base64URL-encoded — NOT encrypted**. Anyone holding the token can decode every claim in plain text, so storing PII, SSNs, or large permission graphs leaks data and bloats every HTTP header toward proxy buffer limits (8 KB on default Nginx). Second, pure statelessness creates a **revocation and privilege-downgrade blind spot**: a demoted admin or fired clinician stays valid until `exp`. Production architectures combine short-lived asymmetric access tokens (5–15 min, `RS256`/`ES256` with `kid`-based JWKS rotation) plus hashed, rotating opaque refresh tokens in storage — and check a fast `jti`/version revocation marker or authoritative DB permissions on high-risk actions."*

#### Trap 2: "Just annotate the `JwtAuthenticationFilter` with `@Component` and disable CSRF in Spring Security — and use `hasRole` everywhere."
* **Junior/Mid Answer:** *"We add `@Component` to our `OncePerRequestFilter`, call `csrf().disable()`, and verify the token header inside `doFilterInternal`."*
* **Principal Rebuttal:**
  > *"Adding `@Component` to a `OncePerRequestFilter` causes Spring Boot to register it **twice** — once in `SecurityFilterChain` and once in the outer Servlet container filter chain — meaning it runs even on `/actuator/health` and `permitAll()` endpoints unless suppressed via `FilterRegistrationBean.setEnabled(false)` (better: instantiate it inside the `@Bean SecurityFilterChain` config). Second, disabling CSRF is safe **only** for pure `Authorization: Bearer` header APIs — never for cookie-stored JWTs, where browsers auto-attach cookies cross-site. Third, never trust the token's `alg` header dynamically; pin `verifyWith(publicKey)` so an attacker cannot pull off an RS256-to-HS256 key-confusion attack. Finally, `@PreAuthorize` relies on Spring AOP proxies, so self-invocation (`this.method()`) silently bypasses authorization."*

#### Trap 3: "To optimize our social media feed, let's switch `@ManyToMany` to `FetchType.EAGER` and add `JOIN FETCH` with `Pageable`."
* **Junior/Mid Answer:** *"If lazy loading causes N+1 queries, changing `@ManyToMany` to `EAGER` and combining `JOIN FETCH` with `Pageable` loads everything cleanly in one SQL query."*
* **Principal Rebuttal:**
  > *"Combining `FetchType.EAGER` with collection joins causes massive Cartesian-product row explosions, loads giant object graphs for endpoints that don't need them, and breaks completely on hot accounts with millions of followers. Worse, combining `JOIN FETCH` on a collection with `Pageable` silently triggers Hibernate warning `HHH90003004`: Hibernate strips `LIMIT/OFFSET` from the SQL, loads **every matching row into JVM heap**, and paginates in memory — a guaranteed OOM under load. The principal fix is: keep **all** associations `FetchType.LAZY` (including `@ManyToOne`), model rich join tables as explicit entities (`Follow`), and paginate either via DTO projections / keyset cursors or a two-step query (paginated IDs first, then `JOIN FETCH` by `id IN :ids`)."*

#### Trap 4: "When a third-party API slows down, just add `@Retryable` with 5 retries so users don't see errors."
* **Junior/Mid Answer:** *"We can wrap the `RestTemplate`/`WebClient` call in 5 automatic retries so transient glitches succeed transparently."*
* **Principal Rebuttal:**
  > *"Unbounded or synchronous retries against a struggling partner multiply load by 5x, triggering a **retry storm (thundering herd)** that turns a brownout into a total outage — while tying up Tomcat worker threads and exhausting connection pools across unrelated endpoints. Production resilience enforces: (1) strict connect & read timeouts, (2) per-dependency **bulkheads** (isolated pools), (3) a **circuit breaker** (Resilience4j) to fail fast in under 1 ms when open, (4) retries **only for idempotent calls** using exponential backoff + **full jitter** (max 2–3 attempts) with a retry budget, and (5) async **Transactional Outbox + queue** decoupling on the write path so users get a clean `202 Accepted` instead of hanging."*

#### Trap 5: "Recursive linked-list reversal is cleaner, so let's use it in production."
* **Junior/Mid Answer:** *"Both recursive and iterative reversal are `O(N)` time, and recursion is only 6 lines of code, so it's strictly cleaner."*
* **Principal Rebuttal:**
  > *"While both are `O(N)` time, Java does **not** optimize tail recursion (and `head.next.next = head` executes *after* the recursive call anyway). Each call pushes a frame onto the thread's fixed stack (default `-Xss1m`), causing a hard `StackOverflowError` beyond ~8K–12K nodes — and risking DoS if input size is unbounded. In interviews, deliver the exact recursive implementation requested, point out the critical `head.next = null` cycle-prevention step, then proactively contrast it with the `O(1)`-space iterative solution for production safety."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **JWT Security** | *"Header, payload, signature; secret key checks it."* | Distinguishes Base64URL encoding vs encryption (JWS vs JWE), pins `RS256`/`ES256` with `kid` JWKS rotation, blocks `alg: none` & HS256 key-confusion, mitigates stale claims via short TTL + rotating refresh tokens. |
| **Spring Security Flow** | *"Filter checks token and lets request pass."* | Traces `DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain`, avoids double-registration of `@Component` filters, separates `401` vs `403`, derives owner ID from `sub` (no IDOR), keeps `SecurityContextHolder` leak-free. |
| **Healthcare RBAC** | *"Put Doctor/Nurse/Admin role in JWT and check `@PreAuthorize`."* | Layers RBAC + ABAC (assigned care-team/shift check), enforces field-level DTO projections (admin never sees clinical fields), break-the-glass emergency override, and immutable WORM audit logs. |
| **`CrudRepository` vs `JpaRepository`** | *"`JpaRepository` has pagination and extends `CrudRepository`."* | Knows Spring Data 3.0+ hierarchy (`ListCrudRepository`, detached `PagingAndSortingRepository`), `save()` `isNew()` extra-SELECT trap, `saveAndFlush()`, `getReferenceById()`, and `deleteAllInBatch()` bypassing L1 cache/lifecycle hooks. |
| **JPA `@ManyToMany` & Dynamic Queries** | *"Use `@ManyToMany` and `Specification` for filters."* | Avoids `List` bag delete-all-reinsert and `MultipleBagFetchException`, promotes join table to explicit entity, prevents `HHH90003004` in-memory pagination, flags `LIKE '%term%'` index miss and `@Modifying(clearAutomatically = true)`. |
| **50+ Microservice Fan-Out** | *"Use `CompletableFuture` to call them in parallel."* | Quantifies availability collapse (`0.999⁵⁰ ≈ 95.1%`) & parallel p99 tail amplification (`39.5%`); fixes root cause via DDD boundaries, CQRS materialized read views, batch APIs, BFF + timeouts, and multi-tier caching. |
| **Latency Spike Triage** | *"Check logs and increase server memory."* | Rollback-first if correlated with deploy; RED + USE framework (`p99` tracing, HikariCP `pending`, GC logs, async-profiler flame graphs, `EXPLAIN (ANALYZE, BUFFERS)`, K8s CFS CPU throttling) + 15-min Incident Commander cadence & blameless post-mortem. |
| **Coding Problems** | *"Writes happy-path code for ASCII / small lists."* | Prevents 2-node cycles (`head.next = null`), warns about `StackOverflowError` on `-Xss1m`, guards `"abba"` with `Math.max(left, lastSeen + 1)`, and handles UTF-16 Unicode code points beyond `int[128]`. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Java Interview Questions & Answers](/technical-knowledge/java/java-interview-questions)
- [Spring Boot Interview Questions](/technical-knowledge/spring/spring-boot-interview-questions)
- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
