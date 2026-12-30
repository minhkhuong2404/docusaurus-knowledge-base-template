---
id: microservices-full-scenario-interview-questions
title: "Crack Your Microservices Interview | Full Scenario based Ques | 2-7 Yrs Experience"
description: "Comprehensive principal-level Q&A summary of 'Crack Your Microservices Interview | Full Scenario based Ques | 2-7 Yrs Experience' from GenZ Career."
tags:
  - microservices
  - system-design
  - scenarios
  - interview-questions
---

# Crack Your Microservices Interview | Full Scenario based Ques | 2-7 Yrs Experience

This guide provides a Principal Engineer-level breakdown of all **19 scenario-based microservices interview questions** extracted from **Crack Your Microservices Interview | Full Scenario based Ques | 2-7 Yrs Experience** by GenZ Career (Duration: 16m). Every scenario preserves the original problem framing while elevating the answer with under-the-hood engine mechanics (JVM bytecode, JMM memory barriers, CGLIB/JDK dynamic proxies, HikariCP sizing, PostgreSQL MVCC / InnoDB B+Tree locks, Kafka ISR/offsets, OS epoll/TCP buffers, and CAP/PACELC trade-offs), compilable Java 17/21 patterns, production failure modes, and a Senior/Staff Interview Playbook.

## Quick Topic Summary

| Section | Questions Covered | Core Architectural Themes |
| :--- | :--- | :--- |
| **1. Concurrency, Event Integrity & Consistency** | Q1, Q2, Q3 | Optimistic/pessimistic locks, idempotency keys, schema contracts, DLQ/circuit breakers, double-entry financial ledgers, Outbox + CDC |
| **2. Observability, Debugging & Resilience** | Q4, Q5, Q6, Q7 | W3C `traceparent`/MDC propagation, Kafka poison pills & backpressure, `async-profiler`/JFR CPU triage, bounded retries with jitter |
| **3. Security, Zero Trust & Rollouts** | Q8, Q9 | API Gateway, mTLS, JWKS verification, Redis token bucket rate limiting, salted SHA-256 deterministic canary bucketing |
| **4. Latency, Service Boundaries & Monolith Trade-offs** | Q10, Q11, Q12, Q13 | BFF/API composition, Strangler Fig, DDD bounded contexts, Anti-Corruption Layer, tail-latency amplification, modular monoliths |
| **5. Global Scale, Extreme RPS & Real-Time** | Q14, Q15, Q16 | Multi-region geo-routing, Little's Law capacity sizing, shard keys, WebSocket connection registries & offline delivery |
| **6. Testing, DB Scaling & Schema Evolution** | Q17, Q18, Q19 | Testcontainers & contract tests, zero-downtime CDC dual-write cutovers, Expand-and-Contract, online DDL |

---

## 1. Concurrency Control, Event Integrity & Data Consistency

### Q1: Two services update the same data concurrently and cause conflicts. How do you handle concurrent updates in microservices?

Concurrent mutations across service boundaries cannot rely on JVM-local locks (`synchronized` or `ReentrantLock`), because those only enforce mutual exclusion inside a single process heap via object monitor headers (`mark word`) or AQS CAS loops. In a distributed environment, state integrity must be enforced at the storage engine boundary or via a coordinated locking/deduplication protocol.

There are three primary mechanisms, each with distinct MVCC, lock-contention, and tail-latency characteristics:

1. **Optimistic Locking (Compare-and-Swap at the Row Level):**
   Add a monotonically increasing `version` column to the entity. Under PostgreSQL MVCC, an update executes `UPDATE accounts SET balance = ?, version = version + 1 WHERE id = ? AND version = ?`. If two services read `version = 5`, both execute without holding read locks. The first commits a new heap tuple (`xmin = tx1`, `version = 6`), while the second waits briefly on the row tuple lock (`xmax`), re-evaluates the `WHERE` predicate after `tx1` commits, matches **0 rows**, and throws `OptimisticLockException`. The caller retries by re-reading fresh state with bounded jitter.
   - **Under-the-hood gotcha:** Under `REPEATABLE READ`, PostgreSQL raises serialization error `40001` (`could not serialize access due to concurrent update`) even before evaluating zero rows affected. Retrying must happen **outside** the `@Transactional` proxy boundary (otherwise Spring's CGLIB proxy reuses the aborted transaction context or stale Hibernate L1 persistence context).

2. **Pessimistic Locking (Row-Level Exclusive Mutex):**
   Acquire an exclusive row lock during the read via `SELECT ... FROM accounts WHERE id = ? FOR UPDATE`. In InnoDB, this takes an X-lock on the clustered B+Tree index record (and next-key gap locks under `REPEATABLE READ` if searching a non-unique index, which risks deadlocks when concurrent transactions lock ranges in different orders). Always acquire locks in a **deterministic canonical order** (for example, sort account IDs ascending before locking) and set an explicit `SET LOCAL lock_timeout = '2s'`.
   - **Pool starvation risk:** Holding pessimistic locks while making an outbound HTTP call inside `@Transactional` pins a HikariCP connection across network latency. With HikariCP sized near `(core_count * 2) + effective_spindle_count` (typically 10–30 connections per instance), even a 300ms remote call saturates the pool at under 100 RPS.

3. **Idempotency Keys (Deduplicating Retries & Duplicate Requests):**
   Every state-mutating request carries a client-generated `Idempotency-Key` (e.g., UUIDv7). Enforce a `UNIQUE` B+Tree constraint on `(tenant_id, idempotency_key)` in the **same local ACID transaction** as the domain mutation, storing the request payload hash and serialized response. If a duplicate arrives:
   - Same key + same payload hash + `COMPLETED` → return the cached HTTP status and body immediately.
   - Same key + same payload hash + `IN_PROGRESS` → return `409 Conflict` with `Retry-After` (prevents racing duplicate execution).
   - Same key + **different** payload hash → return `422 Unprocessable Entity` (guards against buggy client key reuse).

```java
package com.example.ledger;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.UUID;
import javax.sql.DataSource;

public final class ConcurrentAccountUpdater {

    public record AccountSnapshot(UUID id, BigDecimal balance, long version) {}

    public record UpdateResult(boolean applied, long newVersion, String message) {}

    private static final int MAX_RETRIES = 4;

    private final DataSource dataSource;

    public ConcurrentAccountUpdater(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Optimistic CAS update using an explicit retry loop outside any single DB transaction.
     * In production, also pair with an idempotency_keys UNIQUE constraint inside the same tx.
     */
    public UpdateResult debitWithOptimisticLock(UUID accountId, BigDecimal amount, String idempotencyKey)
            throws SQLException, InterruptedException {
        if (amount.signum() <= 0) {
            throw new IllegalArgumentException("Debit amount must be positive");
        }

        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try (Connection conn = dataSource.getConnection()) {
                conn.setAutoCommit(false);
                try {
                    if (tryClaimIdempotencyKey(conn, idempotencyKey) == ClaimStatus.ALREADY_PROCESSED) {
                        conn.rollback();
                        return new UpdateResult(false, -1, "Duplicate request ignored via idempotency key");
                    }

                    AccountSnapshot current = loadAccount(conn, accountId);
                    if (current.balance().compareTo(amount) < 0) {
                        conn.rollback();
                        return new UpdateResult(false, current.version(), "Insufficient funds");
                    }

                    int rows = compareAndSwapBalance(conn, accountId, current.balance().subtract(amount), current.version());
                    if (rows == 1) {
                        markIdempotencyCompleted(conn, idempotencyKey, Instant.now());
                        conn.commit();
                        return new UpdateResult(true, current.version() + 1, "Debit applied");
                    }

                    // Lost optimistic race: rollback so xmin/idempotency row is discarded cleanly
                    conn.rollback();
                } catch (SQLException ex) {
                    conn.rollback();
                    if (!isRetryableSqlState(ex.getSQLState())) {
                        throw ex;
                    }
                }
            }
            // Bounded jittered backoff reduces livelock under hot-key contention
            long backoffMs = (10L << attempt) + java.util.concurrent.ThreadLocalRandom.current().nextLong(15);
            Thread.sleep(backoffMs);
        }
        return new UpdateResult(false, -1, "Conflict budget exhausted; retry asynchronously");
    }

    private enum ClaimStatus { CLAIMED, ALREADY_PROCESSED }

    private ClaimStatus tryClaimIdempotencyKey(Connection conn, String key) throws SQLException {
        String sql = "INSERT INTO idempotency_keys (idem_key, status) VALUES (?, 'IN_PROGRESS') ON CONFLICT (idem_key) DO NOTHING";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, key);
            return ps.executeUpdate() == 1 ? ClaimStatus.CLAIMED : ClaimStatus.ALREADY_PROCESSED;
        }
    }

    private void markIdempotencyCompleted(Connection conn, String key, Instant completedAt) throws SQLException {
        String sql = "UPDATE idempotency_keys SET status = 'COMPLETED', completed_at = ? WHERE idem_key = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setObject(1, java.sql.Timestamp.from(completedAt));
            ps.setString(2, key);
            ps.executeUpdate();
        }
    }

    private AccountSnapshot loadAccount(Connection conn, UUID accountId) throws SQLException {
        String sql = "SELECT id, balance, version FROM accounts WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setObject(1, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    throw new IllegalStateException("Account not found: " + accountId);
                }
                return new AccountSnapshot(
                        rs.getObject("id", UUID.class),
                        rs.getBigDecimal("balance"),
                        rs.getLong("version")
                );
            }
        }
    }

    private int compareAndSwapBalance(Connection conn, UUID accountId, BigDecimal newBalance, long expectedVersion)
            throws SQLException {
        String sql = "UPDATE accounts SET balance = ?, version = version + 1 WHERE id = ? AND version = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBigDecimal(1, newBalance);
            ps.setObject(2, accountId);
            ps.setLong(3, expectedVersion);
            return ps.executeUpdate();
        }
    }

    private static boolean isRetryableSqlState(String sqlState) {
        // 40001 = serialization_failure, 40P01 = deadlock_detected
        return "40001".equals(sqlState) || "40P01".equals(sqlState);
    }
}
```

| Mechanism | Contention Profile | DB Lock Duration | Primary Failure Mode | Best Fit |
| :--- | :--- | :--- | :--- | :--- |
| **Optimistic Locking** | Low–medium; degrades under hot keys | Commit-time tuple check only | Livelock / retry storms on hot rows | Shopping carts, profile updates, inventory reads |
| **Pessimistic Locking** | High contention on small key set | Full transaction duration | Deadlocks, HikariCP pool exhaustion | Hot wallet debits, seat reservation finalization |
| **Idempotency Key** | Duplicate delivery & retries | Unique B+Tree index insert | Stale `IN_PROGRESS` row after crash (needs lease TTL) | All non-idempotent POST/payment/command APIs |
| **Distributed Lock (Redis/etcd)** | Cross-store coordination | Lease TTL | GC pause past TTL → split-brain without fencing token | Leader election, coarse cron deduplication (never sole financial guard) |

---

### Q2: A producer service starts publishing corrupted events due to a bug, affecting multiple consumers. How do you prevent this?

Event-driven systems turn a single producer bug into a **blast-radius multiplier** because Kafka retains the bad records in immutable log segments and fans them out to every subscribed consumer group. Defense requires both **producer-side admission gates** and **zero-trust consumer isolation**:

1. **Enforce Binary Schema Contracts at Publish Time (Shift Left):**
   Replace ad-hoc JSON maps with Avro or Protobuf backed by a **Schema Registry** configured for `BACKWARD` or `FULL_TRANSITIVE` compatibility. Kafka serializers reject structurally invalid payloads inside the producer JVM *before* a TCP frame leaves the host. Note that schema validation catches *structural* bugs (missing fields, type changes), not *semantic* bugs (e.g., negative order totals, invalid currency code).
2. **Consumer-Side Structural + Semantic Validation:**
   Every consumer must treat upstream events as untrusted external input. Validate required invariants (positive amounts, valid enum codes, state-machine preconditions, monotonic `eventVersion` or `sourceUpdatedAt` timestamps to drop out-of-order stale events). Route rejected messages to a **Dead Letter Queue (DLQ)** with structured failure headers (`x-error-reason`, `x-original-topic`, `x-original-offset`, `x-producer-version`) rather than silently dropping them or crashing the consumer loop.
3. **Idempotent Processing & Deduplication Table:**
   Maintain a `processed_events(event_id PRIMARY KEY, consumer_group, processed_at)` table updated in the same local DB transaction as the business projection. This guarantees corrupted replays or retries cannot double-apply side effects.
4. **Adaptive Circuit Breaker / Consumer Pause (Blast-Radius Containment):**
   Do **not** simply fail and retry corrupted events infinitely — that causes Kafka rebalance storms when `max.poll.interval.ms` expires. Track a sliding-window poison-rate ratio (e.g., if malformed event rate exceeds 5% over 50 messages). When tripped, call `consumer.pause(partitions)` (or toggle a feature kill switch) so offsets remain safely parked without dropping data, fire a high-urgency PagerDuty alert, fix/quarantine the producer, and resume or selectively replay only validated events.
5. **Canary / Shadow Validation & Observability:**
   Tag every event header with `x-producer-commit-sha` and `x-schema-version`. Export counters partitioned by `{topic, producer_version, validation_error_code}` so dashboards pinpoint the exact bad deployment within seconds.

```java
package com.example.events;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;
import java.util.concurrent.atomic.AtomicLong;

public final class OrderEventValidator {

    public record OrderCreatedEvent(
            String eventId,
            String orderId,
            String currency,
            BigDecimal totalAmount,
            long schemaVersion,
            Instant occurredAt
    ) {}

    public sealed interface ValidationResult permits ValidationResult.Valid, ValidationResult.Invalid {
        record Valid(OrderCreatedEvent event) implements ValidationResult {}
        record Invalid(String code, String reason) implements ValidationResult {}
    }

    private static final Set<String> SUPPORTED_CURRENCIES = Set.of("USD", "EUR", "GBP", "SGD");
    private static final long MAX_SUPPORTED_SCHEMA = 2L;
    private static final BigDecimal MAX_SINGLE_ORDER = new BigDecimal("1000000.00");

    private final AtomicLong totalSeen = new AtomicLong();
    private final AtomicLong totalRejected = new AtomicLong();

    public ValidationResult validate(OrderCreatedEvent event) {
        totalSeen.incrementAndGet();

        if (event == null || isBlank(event.eventId()) || isBlank(event.orderId())) {
            return reject("MISSING_IDENTIFIER", "eventId and orderId are mandatory");
        }
        if (event.schemaVersion() < 1 || event.schemaVersion() > MAX_SUPPORTED_SCHEMA) {
            return reject("UNSUPPORTED_SCHEMA", "Unsupported schemaVersion=" + event.schemaVersion());
        }
        if (event.currency() == null || !SUPPORTED_CURRENCIES.contains(event.currency())) {
            return reject("INVALID_CURRENCY", "Unsupported currency=" + event.currency());
        }
        if (event.totalAmount() == null
                || event.totalAmount().signum() <= 0
                || event.totalAmount().compareTo(MAX_SINGLE_ORDER) > 0) {
            return reject("INVALID_AMOUNT", "Amount outside valid bounds: " + event.totalAmount());
        }
        if (event.occurredAt() == null || event.occurredAt().isAfter(Instant.now().plusSeconds(300))) {
            return reject("INVALID_TIMESTAMP", "occurredAt is missing or >5m in the future");
        }
        return new ValidationResult.Valid(event);
    }

    public boolean shouldPauseConsumer(long minSamples, double maxFailureRatio) {
        long seen = totalSeen.get();
        if (seen < minSamples) {
            return false;
        }
        return ((double) totalRejected.get() / seen) > maxFailureRatio;
    }

    private ValidationResult.Invalid reject(String code, String reason) {
        totalRejected.incrementAndGet();
        return new ValidationResult.Invalid(code, reason);
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
```

| Defense Layer | Catches Structural Bugs | Catches Semantic Bugs | Operational Effect |
| :--- | :--- | :--- | :--- |
| **Schema Registry (`FULL_TRANSITIVE`)** | Yes (at producer) | No | Blocks deployment/publish before log pollution |
| **Consumer Validation + DLQ** | Yes | Yes | Isolates poison records without blocking healthy traffic |
| **Idempotency Store (`event_id`)** | No | Duplicate replay only | Prevents double-mutation during recovery |
| **Consumer Pause / Circuit Breaker** | Yes (aggregate spike) | Yes (aggregate spike) | Preserves offsets and halts corrupt state propagation |

---

### Q3: A service handles critical financial data where failure is unacceptable. How do you ensure high reliability and fault tolerance?

For financial systems, "failure is not acceptable" translates physically to **zero silent data loss (RPO = 0)**, **bounded recovery time (RTO ≤ seconds)**, and **strict accounting conservation** (`sum(debits) - sum(credits) == 0`). Under CAP/PACELC, financial ledgers choose **CP / PC-EC** — refusing or deferring a write during a network partition is strictly safer than allowing a split-brain double spend.

Key architectural controls:

1. **Multi-AZ Active-Active Compute + Synchronous Quorum Storage:**
   Deploy at least 3 stateless instances across independent Availability Zones (AZs). For the database, enable **synchronous replication** across AZs (e.g., PostgreSQL `synchronous_commit = remote_apply` with quorum standby, or Aurora/CockroachDB Raft consensus) so a committed transaction survives an entire AZ power loss with RPO = 0. Automated asynchronous backups alone do not satisfy RPO = 0 — test Point-in-Time Recovery (PITR) restores continuously.
2. **Immutable Double-Entry Ledger:**
   Never `UPDATE accounts SET balance = balance - 100` without an immutable audit trail. Record every movement as paired append-only `ledger_entries` (one `DEBIT`, one `CREDIT`) sharing a `journal_id` inside a single ACID transaction, and derive or verify balances against the ledger.
3. **Transactional Outbox + CDC (No Dual-Write Bugs):**
   Never commit a DB row and call `kafkaTemplate.send()` separately. Write the domain event into an `outbox_events` table in the **exact same local DB transaction**, then tail the Write-Ahead Log (WAL) via Debezium CDC or a `FOR UPDATE SKIP LOCKED` relay worker. Downstream consumers receive at-least-once delivery and apply idempotency keys.
4. **Safe Retries & Ambiguous Outcome Handling:**
   When a downstream payment gateway times out, the outcome is **UNKNOWN**, not failed. Never blindly create a new charge. Retry only with the **same idempotency key**, or transition the transfer into `PENDING_RECONCILIATION` and resolve it via asynchronous status polling / settlement files.
5. **Reconciliation & Automated Integrity Checks:**
   Run continuous out-of-band reconciliation jobs comparing internal ledger balances against external bank/processor settlement reports and verifying `SUM(debit) == SUM(credit)` per journal ID.

```java
package com.example.finance;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;
import javax.sql.DataSource;

public final class DoubleEntryOutboxService {

    public record TransferCommand(
            String idempotencyKey,
            UUID debitAccountId,
            UUID creditAccountId,
            BigDecimal amount,
            String currency
    ) {}

    private final DataSource dataSource;

    public DoubleEntryOutboxService(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Atomically writes balanced double-entry rows and an outbox event in one ACID tx.
     * Locks accounts in sorted UUID order to guarantee deadlock freedom.
     */
    public UUID postTransfer(TransferCommand cmd) throws SQLException {
        if (cmd.amount().signum() <= 0) {
            throw new IllegalArgumentException("Transfer amount must be positive");
        }
        if (cmd.debitAccountId().equals(cmd.creditAccountId())) {
            throw new IllegalArgumentException("Debit and credit accounts must differ");
        }

        UUID journalId = UUID.randomUUID();
        List<UUID> lockOrder = cmd.debitAccountId().compareTo(cmd.creditAccountId()) < 0
                ? List.of(cmd.debitAccountId(), cmd.creditAccountId())
                : List.of(cmd.creditAccountId(), cmd.debitAccountId());

        try (Connection conn = dataSource.getConnection()) {
            conn.setAutoCommit(false);
            try {
                // Guard against lock pile-ups under extreme contention
                try (PreparedStatement timeout = conn.prepareStatement("SET LOCAL lock_timeout = '2s'")) {
                    timeout.execute();
                }

                // Deterministic lock ordering eliminates AB-BA deadlocks
                for (UUID accountId : lockOrder) {
                    try (PreparedStatement lock = conn.prepareStatement(
                            "SELECT id FROM accounts WHERE id = ? FOR UPDATE")) {
                        lock.setObject(1, accountId);
                        lock.executeQuery().close();
                    }
                }

                try (PreparedStatement insertEntries = conn.prepareStatement(
                        "INSERT INTO ledger_entries (journal_id, account_id, direction, amount, currency, idem_key) "
                                + "VALUES (?, ?, ?, ?, ?, ?)")) {
                    insertEntries.setObject(1, journalId);
                    insertEntries.setObject(2, cmd.debitAccountId());
                    insertEntries.setString(3, "DEBIT");
                    insertEntries.setBigDecimal(4, cmd.amount());
                    insertEntries.setString(5, cmd.currency());
                    insertEntries.setString(6, cmd.idempotencyKey() + ":DR");
                    insertEntries.addBatch();

                    insertEntries.setObject(1, journalId);
                    insertEntries.setObject(2, cmd.creditAccountId());
                    insertEntries.setString(3, "CREDIT");
                    insertEntries.setBigDecimal(4, cmd.amount());
                    insertEntries.setString(5, cmd.currency());
                    insertEntries.setString(6, cmd.idempotencyKey() + ":CR");
                    insertEntries.addBatch();

                    insertEntries.executeBatch();
                }

                String payload = """
                        {"journalId":"%s","debitAccount":"%s","creditAccount":"%s","amount":"%s","currency":"%s"}"""
                        .formatted(journalId, cmd.debitAccountId(), cmd.creditAccountId(), cmd.amount(), cmd.currency());

                try (PreparedStatement insertOutbox = conn.prepareStatement(
                        "INSERT INTO outbox_events (id, aggregate_id, event_type, payload) VALUES (?, ?, ?, ?::jsonb)")) {
                    insertOutbox.setObject(1, UUID.randomUUID());
                    insertOutbox.setObject(2, journalId);
                    insertOutbox.setString(3, "TransferPosted");
                    insertOutbox.setString(4, payload);
                    insertOutbox.executeUpdate();
                }

                conn.commit();
                return journalId;
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            }
        }
    }
}
```

| Reliability Dimension | Naive Approach | Principal Financial Architecture |
| :--- | :--- | :--- |
| **Replication** | Async standby + nightly dump | Synchronous multi-AZ quorum (`RPO = 0`) + continuous WAL PITR |
| **Mutation Model** | In-place balance `UPDATE` | Append-only double-entry ledger + conservation invariant |
| **DB + Event Publishing** | Commit DB, then publish to Kafka | Transactional Outbox + WAL CDC (`Debezium`) |
| **Timeout Recovery** | Retry with new transaction ID | Idempotency key + `PENDING_RECONCILIATION` polling state |

---

## 2. Observability, Production Debugging & Resilience

### Q4: Logs from different services are hard to correlate in a centralized logging system. How do you trace a request across services?

Simply generating a random correlation ID is only half the story. In production JVM systems, naive `MDC` (Mapped Diagnostic Context) logging breaks whenever work crosses a thread boundary, reactive scheduler, or Kafka topic.

Use **W3C Trace Context** (`traceparent: 00-<32-hex-trace-id>-<16-hex-span-id>-<trace-flags>`) powered by OpenTelemetry:

1. **Ingress Edge Generation:** The API Gateway generates a globally unique 128-bit `trace_id` and root 64-bit `span_id` (if none exists, or validates/overrides untrusted external headers to prevent log injection).
2. **Thread-Local Storage + Async Context Propagation:** SLF4J `MDC` wraps a `ThreadLocal<Map<String, String>>`. When Spring delegates work to a `ThreadPoolExecutor`, `CompletableFuture`, or Kafka listener, the worker thread does **not** inherit the caller's `ThreadLocal`. Wrap executors with a context-propagating decorator (capturing and clearing `MDC` in a `finally` block — failing to call `MDC.clear()` leaks stale trace IDs to unrelated future requests on pooled threads!).
3. **Wire Propagation (Sync & Async):** Inject `traceparent` automatically on outbound HTTP/gRPC client interceptors and into Kafka `ProducerRecord.headers()`. On the consumer side, extract `traceparent` and link a new child span so the full causal chain (`Gateway → Order → Kafka → Payment → Notification`) is searchable by one `trace_id`.
4. **Structured JSON Logs + Tail-Based Sampling:** Emit single-line JSON logs containing `trace_id`, `span_id`, `service`, `env`, and `version` so Loki/OpenSearch indexes them without brittle regexes. For distributed trace spans (Jaeger/Tempo), use **tail-based sampling** to retain 100% of errors and high-latency outliers (e.g., p99+) while sampling only 1–5% of healthy 200 OK traffic to control storage cost.

```java
package com.example.tracing;

import java.util.Map;
import java.util.concurrent.Callable;
import java.util.regex.Pattern;
import org.slf4j.MDC;

public final class TraceContextPropagator {

    public static final String TRACEPARENT_HEADER = "traceparent";
    public static final String MDC_TRACE_ID = "trace_id";
    public static final String MDC_SPAN_ID = "span_id";

    // W3C Trace Context format: version(2)-traceId(32)-spanId(16)-flags(2)
    private static final Pattern W3C_TRACEPARENT =
            Pattern.compile("^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$");

    private TraceContextPropagator() {}

    public static boolean applyTraceParent(String headerValue) {
        if (headerValue == null) {
            return false;
        }
        var matcher = W3C_TRACEPARENT.matcher(headerValue);
        if (!matcher.matches()) {
            return false; // Reject malformed/untrusted headers to avoid log forging
        }
        String traceId = matcher.group(1);
        String spanId = matcher.group(2);
        if ("00000000000000000000000000000000".equals(traceId)) {
            return false;
        }
        MDC.put(MDC_TRACE_ID, traceId);
        MDC.put(MDC_SPAN_ID, spanId);
        return true;
    }

    /**
     * Wraps a task submitted to a bounded ThreadPoolExecutor so MDC propagates
     * across threads and is always restored/cleared to prevent pooled-thread leakage.
     */
    public static <T> Callable<T> wrap(Callable<T> task) {
        Map<String, String> captured = MDC.getCopyOfContextMap();
        return () -> {
            Map<String, String> previous = MDC.getCopyOfContextMap();
            if (captured != null) {
                MDC.setContextMap(captured);
            } else {
                MDC.clear();
            }
            try {
                return task.call();
            } finally {
                if (previous != null) {
                    MDC.setContextMap(previous);
                } else {
                    MDC.clear();
                }
            }
        };
    }
}
```

> **Note on Java 21 Virtual Threads & Scoped Values:** Heavy `ThreadLocal` usage across millions of virtual threads inflates heap usage; prefer `ScopedValue` (preview in Java 21 / evolving in newer JDKs) or OpenTelemetry's context bridge with shallow virtual thread lifespans to keep heap overhead bounded.

---

### Q5: Messages are stuck in your message queue and a backlog is building up. How do you debug and fix this?

A growing backlog means ingress rate (`λ_in`) exceeds effective processing rate (`λ_out`). Debug systematically from **head-of-line blockers → liveness → parallelism → per-message cost → backpressure**:

1. **Check for a Poison Pill (Head-of-Line Blocking):**
   In partitioned logs like Kafka, a single un-deserializable or uncaught-exception record keeps the consumer retrying the **same offset**. Check whether `current_offset` is frozen while `log_end_offset` rises on **one specific partition** while sibling partitions drain normally. Fix: configure a bounded `DefaultErrorHandler` with exponential backoff and a `DeadLetterPublishingRecoverer` that publishes the poison payload + stack trace header to a DLQ topic and commits the offset.
2. **Verify Consumer Liveness & Rebalance Storms:**
   Check whether consumer pods are in `CrashLoopBackOff`, OOMKilled, or trapped in continuous **rebalance loops**. In Kafka, if processing a batch takes longer than `max.poll.interval.ms` (default 5 min), or a long GC stop-the-world pause blocks heartbeats beyond `session.timeout.ms`, the broker kicks the consumer out and triggers a stop-the-world rebalance. Switch to `CooperativeStickyAssignor`, reduce `max.poll.records`, and ensure `heartbeat.interval.ms` stays under one-third of `session.timeout.ms`.
3. **Inspect Parallelism vs. Partition Ceiling:**
   In Kafka, adding more consumer instances than partitions leaves extra consumers **completely idle**. Scale consumer pods up to `partition_count`, and if throughput is still capped by slow synchronous I/O inside a single partition, decouple CPU/I/O carefully (or increase partition count knowing key ordering changes across newly added partitions).
4. **Profile Per-Message Latency (DB / Downstream Bottlenecks):**
   Measure p50/p95/p99 `process_message_duration_ms`. Usually the bottleneck is N+1 SQL queries, missing B+Tree indexes, HikariCP wait time, or a slow downstream HTTP dependency. Batch database writes (`JDBC batchUpdate` / `UNNEST`) to amortize network round-trips and fsync overhead.
5. **Apply Backpressure & Admission Control:**
   If ingress temporarily overwhelms capacity during traffic spikes, return `429 Too Many Requests` / `Retry-After` at the API edge, prioritize critical lanes via **dedicated topics/consumer groups** (so bulk backfill jobs never starve checkout notifications), and pause non-critical consumers to protect the primary database.

```java
package com.example.kafka;

import java.time.Duration;
import java.util.List;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.common.TopicPartition;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.ExponentialBackOff;

public final class KafkaBacklogResilienceConfig {

    public static DefaultErrorHandler buildErrorHandler(
            KafkaTemplate<Object, Object> dlqTemplate,
            String dlqSuffix
    ) {
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(
                dlqTemplate,
                (ConsumerRecord<?, ?> record, Exception ex) ->
                        new TopicPartition(record.topic() + dlqSuffix, record.partition())
        );

        ExponentialBackOff backOff = new ExponentialBackOff(500L, 2.0);
        backOff.setMaxInterval(10_000L);
        backOff.setMaxElapsedTime(30_000L); // Stay well below max.poll.interval.ms

        DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, backOff);

        // Non-retryable poison pills go straight to DLQ without wasting partition time
        handler.addNotRetryableExceptions(
                IllegalArgumentException.class,
                org.apache.kafka.common.errors.SerializationException.class
        );
        // Commit offset after publishing to DLQ so the partition immediately unblocks
        handler.setCommitRecovered(true);
        return handler;
    }

    public static List<String> recommendedConsumerProperties() {
        return List.of(
                "partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor",
                "max.poll.records=100",
                "max.poll.interval.ms=300000",
                "session.timeout.ms=45000",
                "heartbeat.interval.ms=10000"
        );
    }
}
```

| Symptom Signature | Likely Root Cause | Immediate Mitigation | Permanent Fix |
| :--- | :--- | :--- | :--- |
| **1 partition stuck, others draining** | Poison pill / malformed payload | Skip/quarantine offset into DLQ | Schema Registry + `notRetryableExceptions` |
| **All partitions stalled, frequent `REBALANCING`** | `max.poll.interval.ms` exceeded / GC pause | Lower `max.poll.records`, restart crashed pods | `CooperativeStickyAssignor` + bounded processing time |
| **Idle consumers despite high lag** | Consumer count `>` partition count | Optimize per-message DB/API cost | Increase partitions or separate heavy lane topics |
| **All consumers 100% busy, no errors** | DB slowdown or ingress spike | Scale up to partition count + throttle bulk ingress | Batch DB writes, cache reads, separate bulk topic |

---

### Q6: After a successful deployment, a service suddenly experiences a CPU spike. How do you debug it?

Follow a **mitigate-first, diagnose-second** incident discipline. In production, user error budget burns while you hunt for root cause.

1. **Correlate with Deployment & Rollback First:**
   Check whether the CPU inflection timestamp matches a deploy, feature flag flip, or traffic event. If correlated and error/latency SLOs are breaching, **roll back (or disable the feature flag) first** — *after* capturing one live diagnostic artifact (a 30-second JFR/flamegraph + thread dump) if the pod is stable enough to respond.
2. **Distinguish User-Space CPU vs. Kernel-Space CPU vs. GC Thrashing:**
   - **High `%user` CPU:** Infinite loops, regex catastrophic backtracking (`ReDoS`), runaway serialization, O(n²) collection scans, or aggressive retry storms.
   - **High `%sys` CPU:** Excessive context switching (too many runnable OS threads contending for `synchronized` monitors), heavy TLS handshakes, or syscall storms (unbuffered I/O).
   - **GC Thrashing (`G1` / `ZGC` CPU spikes):** Allocation rate explosion or near-full Old Gen triggers continuous GC cycles. Confirm via `GC.log` pause/allocation rate and heap histograms.
3. **Capture Safepoint-Bias-Free CPU Profiles:**
   Classic Java thread dumps suffer from **safepoint bias** (threads stop only at safepoints, hiding hot tight loops with no safepoint polls). Use **`async-profiler`** (`asprof -d 30 -e cpu -f /tmp/cpu.html <pid>`) or **JDK Flight Recorder (JFR)** (`jcmd <pid> JFR.start duration=30s filename=/tmp/rec.jfr`) to get exact native + JVM flamegraphs showing which bytecode frame and JIT-compiled C2 method burns cycles.
4. **Check Traffic Shape & Downstream Amplifiers:**
   Verify RPS per endpoint, retry amplification (clients retrying 500s at 3×), cache miss storms (e.g., broken Redis key prefix after deploy forcing 100% DB fallback), or slow queries causing Tomcat/Netty worker piles.
5. **Inspect Kubernetes CPU Throttling (`nr_throttled`):**
   If running inside containers with tight CFS CPU limits (e.g., `limits.cpu: 1000m`), multi-threaded JVM GC and C2 JIT compiler threads exhaust the 100ms quota in 15ms and get frozen for 85ms, mimicking a CPU hang while total utilization looks moderate.

```bash
# 1. Distinguish user vs kernel vs iowait and check runnable queue
pidstat -u -t -p <PID> 1 5

# 2. Capture a 30-second safepoint-bias-free CPU flamegraph (async-profiler)
asprof -d 30 -e cpu -f /tmp/cpu-flamegraph.html <PID>

# 3. Record JDK Flight Recorder telemetry including allocations & locks
jcmd <PID> JFR.start settings=profile duration=30s filename=/tmp/spike.jfr

# 4. Inspect GC activity and heap histogram (live objects)
jstat -gcutil <PID> 1000 5
jcmd <PID> GC.class_histogram | head -n 25
```

| CPU Spike Signature | Physical Engine Cause | Diagnostic Tool | Fix |
| :--- | :--- | :--- | :--- |
| **1–2 cores pinned at 100% `%user`** | Infinite loop, ReDoS regex, bad comparator | `async-profiler` CPU flamegraph | Roll back + fix algorithmic bug / regex timeout |
| **All cores high, GC logs spinning** | Heap near OOM or massive allocation rate | `jstat -gcutil` + JFR allocation tab | Fix unbounded cache/query, tune heap sizing |
| **High `%sys` + latency spikes** | OS thread context switching / lock contention | `pidstat -w` + JFR lock event profile | Right-size thread pools, replace coarse locks |
| **High p99 latency, moderate average CPU** | Kubernetes CFS CPU quota throttling | `/sys/fs/cgroup/cpu.stat` (`nr_throttled`) | Raise/remove CPU limits; rely on CPU requests |

---

### Q7: Third-party APIs start failing randomly. How do you debug and resolve this?

Treat every external dependency as **unreliable, slow, and rate-limited**. Random failures are often caused by partial brownouts, TLS handshake timeouts, token expiry races, or hitting undocumented rate limits (`429`).

1. **Diagnose with Signal Precision:**
   Slice error metrics by `{provider, endpoint, http_status, exception_type, region}`. Distinguish:
   - `ConnectTimeout` / DNS failure → network path or provider ingress down.
   - `ReadTimeout` / `SocketTimeout` → provider saturated or stuck on a long tail query.
   - `429` / `503` → rate limit or shedding load (inspect `Retry-After` header).
   - `500` / `502` → provider backend regression (cross-check status page and correlate with our outbound payload changes).
2. **Enforce Strict Timeouts at Every Layer:**
   Default HTTP clients often ship with **infinite read timeouts**. Configure separate `connectTimeout` (e.g., 500–1000ms) and `requestTimeout` (e.g., 2–3s). Note that Java `HttpClient` timeouts must be paired with **overall deadline budgets** propagated across layers so retries never exceed the caller's SLA.
3. **Bounded Retries with Exponential Backoff + Full Jitter (Only on Idempotent Ops):**
   Never retry indefinitely or synchronously in unison — synchronized retries create a **thundering herd** that prolongs the provider's outage. Retry at most 2–3 times on transient errors (`502`, `503`, `504`, `429`, connect reset), **only** for idempotent calls (or POSTs carrying an idempotency key), and use AWS-style **Full Jitter**: `sleep = random(0, min(cap, base * 2^attempt))`.
4. **Circuit Breaker + Bulkhead Isolation:**
   Wrap the provider client in a **Circuit Breaker** (e.g., Resilience4j: trips `OPEN` when failure rate exceeds 50% over a 20-call sliding window, failing fast in microseconds instead of stalling threads) and a **Bulkhead** (dedicated bounded connection pool / semaphore so a failing SMS provider cannot exhaust Tomcat threads serving checkout).
5. **Graceful Fallbacks:**
   Return stale-while-revalidate cached data (e.g., exchange rates, shipping estimates), degrade non-critical features (hide recommendations), or enqueue work into a durable async retry queue for eventual completion (e.g., invoice email dispatch).

```java
package com.example.resilience;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Supplier;

public final class ResilientPartnerClient {

    private final HttpClient httpClient;
    private final int maxAttempts;
    private final long baseBackoffMs;
    private final long maxBackoffMs;

    // Lightweight half-open circuit breaker state
    private final int failureThreshold;
    private final long openCooldownMs;
    private final AtomicInteger consecutiveFailures = new AtomicInteger();
    private final AtomicLong openUntilEpochMs = new AtomicLong(0);

    public ResilientPartnerClient(int maxAttempts, long baseBackoffMs, long maxBackoffMs,
                                  int failureThreshold, long openCooldownMs) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(800))
                .build();
        this.maxAttempts = maxAttempts;
        this.baseBackoffMs = baseBackoffMs;
        this.maxBackoffMs = maxBackoffMs;
        this.failureThreshold = failureThreshold;
        this.openCooldownMs = openCooldownMs;
    }

    public String getWithFallback(URI uri, String idempotencyKey, Supplier<String> fallback) {
        long now = System.currentTimeMillis();
        if (now < openUntilEpochMs.get()) {
            return fallback.get(); // Fail fast while circuit is OPEN
        }

        HttpRequest request = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofMillis(2000))
                .header("Idempotency-Key", idempotencyKey)
                .GET()
                .build();

        for (int attempt = 0; attempt < maxAttempts; attempt++) {
            try {
                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();
                if (status >= 200 && status < 300) {
                    consecutiveFailures.set(0);
                    openUntilEpochMs.set(0);
                    return response.body();
                }
                if (!isRetryableStatus(status)) {
                    // Do not trip circuit or retry on client errors (400, 401, 404)
                    return fallback.get();
                }
            } catch (IOException ex) {
                // Transient network/timeout error -> eligible for jittered retry
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                return fallback.get();
            }

            if (attempt + 1 < maxAttempts) {
                sleepFullJitter(attempt);
            }
        }

        if (consecutiveFailures.incrementAndGet() >= failureThreshold) {
            openUntilEpochMs.set(System.currentTimeMillis() + openCooldownMs);
        }
        return fallback.get();
    }

    private void sleepFullJitter(int attempt) {
        long expCap = Math.min(maxBackoffMs, baseBackoffMs * (1L << attempt));
        long jitterMs = ThreadLocalRandom.current().nextLong(Math.max(1, expCap));
        try {
            Thread.sleep(jitterMs);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private static boolean isRetryableStatus(int status) {
        return status == 429 || status == 502 || status == 503 || status == 504;
    }
}
```

| Resilience Pattern | What Problem It Prevents | Key Tuning Warning |
| :--- | :--- | :--- |
| **Connect + Read Timeouts** | Hung sockets consuming worker threads forever | Always set strict budgets `<` caller SLA |
| **Retry + Full Jitter** | Transient blips & thundering herds | Disable on non-idempotent POSTs without keys |
| **Circuit Breaker** | Cascading exhaustion against a dead provider | Exclude 4xx validation errors from failure ratio |
| **Bulkhead** | One slow dependency starving unrelated endpoints | Isolate thread/connection pools per partner |
| **Fallback** | Hard 500s on non-critical enrichments | Never return stale/default data for financial auth |

---

## 3. Security, Zero Trust & Controlled Rollouts

### Q8: An internal microservice was accidentally exposed to the public internet and is receiving malicious traffic. How do you secure internal services?

A single misconfigured LoadBalancer or Security Group must never grant an attacker unrestricted access to internal APIs. Principal engineers apply **Defense in Depth** and **Zero Trust** (assume the perimeter *will* be breached):

1. **Immediate Containment (First 5 Minutes):**
   Remove the public Ingress/LoadBalancer route or attach a deny-all WAF/Security Group rule immediately. Rotate any credentials/tokens that may have been exposed or probed, and inspect access logs to determine whether state-mutating endpoints were reached.
2. **Private Networking + Single API Gateway Ingress:**
   Place internal services exclusively inside private VPC subnets with no public IP. Only the hardened **API Gateway** (fronted by CDN/WAF for DDoS and OWASP filtering) sits in the public ingress path.
3. **Zero-Trust Service-to-Service Authentication (mTLS + Workload Identity):**
   Even inside the VPC, enforce **mutual TLS (mTLS)** via a service mesh (Istio/Envoy or Linkerd) using short-lived SPIFFE/X.509 certificates rotated automatically every 24h. Pair transport identity with explicit **L7 AuthorizationPolicies** (default-deny allow-list: only `order-service` may `POST /v1/payments/reserve`).
4. **JWT Verification Done Properly (Never Trust Just Decoding):**
   For user/delegated context passed across services, validate the JWT cryptographic signature against cached **JWKS** public keys, **pin the allowed algorithm** (prevent `alg: none` and HS256/RS256 key-confusion attacks), and verify `iss`, `aud`, `exp`, `nbf`, and `scope`/`roles`. Keep access token TTL short (5–15 min) because stateless JWTs cannot be cheaply revoked instantaneously without a deny-list or token introspection.
5. **Distributed Rate Limiting (Edge + Service Tier):**
   Enforce per-IP, per-API-key, and per-tenant caps using an atomic Redis Lua token bucket (or Envoy local + global rate limiter) returning `429 Too Many Requests` with `Retry-After`.

```java
package com.example.security;

import java.time.Instant;
import java.util.Set;

/**
 * Illustrates strict fail-closed claims enforcement performed *after*
 * cryptographic signature verification against cached JWKS public keys.
 */
public final class InternalServicePolicyVerifier {

    public record VerifiedJwtClaims(
            String algorithm,
            String issuer,
            Set<String> audiences,
            Set<String> scopes,
            Instant notBefore,
            Instant expiresAt,
            String subject
    ) {}

    private static final Set<String> ALLOWED_ALGORITHMS = Set.of("RS256", "ES256");
    private static final long CLOCK_SKEW_SECONDS = 30;

    private final String expectedIssuer;
    private final String expectedAudience;

    public InternalServicePolicyVerifier(String expectedIssuer, String expectedAudience) {
        this.expectedIssuer = expectedIssuer;
        this.expectedAudience = expectedAudience;
    }

    public void enforce(VerifiedJwtClaims claims, String requiredScope, Instant now) {
        if (claims == null || !ALLOWED_ALGORITHMS.contains(claims.algorithm())) {
            throw new SecurityException("Rejected disallowed JWT algorithm");
        }
        if (!expectedIssuer.equals(claims.issuer())) {
            throw new SecurityException("Unexpected JWT issuer");
        }
        if (claims.audiences() == null || !claims.audiences().contains(expectedAudience)) {
            throw new SecurityException("JWT audience mismatch");
        }
        if (claims.expiresAt() == null || now.minusSeconds(CLOCK_SKEW_SECONDS).isAfter(claims.expiresAt())) {
            throw new SecurityException("JWT expired");
        }
        if (claims.notBefore() != null && now.plusSeconds(CLOCK_SKEW_SECONDS).isBefore(claims.notBefore())) {
            throw new SecurityException("JWT not yet valid");
        }
        if (claims.scopes() == null || !claims.scopes().contains(requiredScope)) {
            throw new SecurityException("Missing required scope: " + requiredScope);
        }
    }
}
```

| Security Layer | Threat Mitigated | Common Misconfiguration Trap |
| :--- | :--- | :--- |
| **WAF / Private Subnets** | Direct internet scanning & L3/L4 floods | Accidental `0.0.0.0/0` Ingress rule in staging/prod |
| **mTLS (SPIFFE)** | Lateral movement & traffic sniffing inside VPC | Long-lived static certs that never rotate |
| **L7 Allow-List Policies** | Compromised pod calling unrelated internal APIs | Flat network trusting all pods in the cluster |
| **JWT + Scopes** | Token forgery, replay, privilege escalation | Skipping `aud`/`alg` validation or decoding without verifying |
| **Token Bucket Rate Limit** | Credential stuffing, noisy-neighbor scraping | Per-pod in-memory counter bypassed across N replicas |

---

### Q9: You need to release a new feature to only 10% of users initially. How do you implement the rollout?

Use **deterministic salted hashing** over a stable user identifier (`userId` for logged-in traffic, `deviceId` for anonymous traffic) mapped into buckets `0..99`, enabling the feature for buckets `0..9`.

**Three subtle bugs that break naive implementations in production:**

1. **Java `String.hashCode()` is weak and signed:** `userId.hashCode() % 100` returns **negative values** (`-99..99`) whenever the sign bit is set — and `Math.abs(Integer.MIN_VALUE)` overflows right back to `Integer.MIN_VALUE`! Worse, `String.hashCode()` produces correlated clusters for sequential IDs (`user_1001`, `user_1002`). Use **SHA-256** (or MurmurHash3) and `Integer.remainderUnsigned(...)`.
2. **Missing Per-Flag Salt (Correlated Canary Users):** If every feature flag hashes raw `userId` with no salt, the **same 10% of users** get hit by *every* beta experiment simultaneously, distorting A/B metrics and degrading their experience. Always hash `flagKey + ":" + salt + ":" + userId`.
3. **Hardcoded Redeploy for Ramp-Up:** Store `{flagKey, enabled, rolloutPercentage, allowList, killSwitch}` in a dynamic config plane (e.g., LaunchDarkly, Unleash, OpenFeature) streamed to an **in-memory local cache** in every pod so evaluation takes ~100ns with zero runtime network hops and can drop from `10% → 0%` in under 2 seconds on errors.

```java
package com.example.rollout;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Set;

public final class DeterministicFeatureRollout {

    public record FeatureRule(
            String flagKey,
            String salt,
            boolean killSwitch,
            int rolloutPercentage, // 0..100
            Set<String> forcedAllowUsers
    ) {}

    public boolean isEnabled(FeatureRule rule, String userId) {
        if (rule.killSwitch() || userId == null || userId.isBlank()) {
            return false;
        }
        if (rule.forcedAllowUsers().contains(userId)) {
            return true;
        }
        if (rule.rolloutPercentage() <= 0) {
            return false;
        }
        if (rule.rolloutPercentage() >= 100) {
            return true;
        }
        int bucket = computeBucket(rule.flagKey(), rule.salt(), userId);
        return bucket < rule.rolloutPercentage(); // 0..9 enabled when rolloutPercentage == 10
    }

    static int computeBucket(String flagKey, String salt, String userId) {
        String material = flagKey + ":" + salt + ":" + userId;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(material.getBytes(StandardCharsets.UTF_8));
            int rawInt = ((hash[0] & 0xFF) << 24)
                    | ((hash[1] & 0xFF) << 16)
                    | ((hash[2] & 0xFF) << 8)
                    | (hash[3] & 0xFF);
            return Integer.remainderUnsigned(rawInt, 100); // Guaranteed uniform 0..99, never negative
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable in JVM", ex);
        }
    }
}
```

| Rollout Strategy | Stickiness | Ramp Speed | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Random per request (`rand() < 0.1`)** | None (flickers per refresh) | Instant | Stateless backend optimizations invisible to UI |
| **Weighted LB / Canary Pods** | Session/IP sticky only | Fast (routing rule) | Infrastructure upgrades, JVM/framework bumps |
| **Salted Hash Bucket (Feature Flag)** | 100% user-consistent | Instant (`10% → 0%`) | UI changes, pricing logic, business workflow rollouts |
| **Progressive Allow-List (Ring)** | Cohort-based | Manual/scheduled | High-risk financial/enterprise tenant rollouts |

---

## 4. Latency Optimization, Service Boundaries & Monolith Trade-offs

### Q10: Your microservice architecture suffers from high latency due to too many inter-service calls. How do you reduce it?

Every synchronous RPC hop adds serialization, TCP/TLS framing, kernel socket traversal, thread queueing, and tail-latency variance. Reduce both the **count** of serial hops and the **wait time** on remaining calls:

1. **API Composition / Backend for Frontend (BFF) with Parallel Fan-Out:**
   Replace sequential client-to-service or A → B → C → D chains with a single BFF/aggregator issuing independent calls in **parallel** over persistent HTTP/2 or gRPC keep-alive channels with bounded concurrency and per-call timeouts. If Service A needs Profile (30ms), Orders (40ms), and Loyalty (25ms), serial execution costs **95ms**; parallel fan-out costs **~40ms** (max branch).
2. **Multi-Tier Caching (Edge → L1 Local → L2 Redis):**
   Put CDN/HTTP caching (`Cache-Control`, `ETag`) on public reads, a tiny bounded in-process L1 cache (Caffeine with short TTL + jitter to prevent **cache stampede**) for ultra-hot reference data, and Redis L2 for shared hot keys. Use **single-flight request coalescing** when a hot key expires so 500 concurrent requests trigger 1 DB reload instead of 500.
3. **Eliminate Unnecessary Calls via Event-Carried State Transfer (ECST):**
   Stop calling `user-service` synchronously inside every `invoice-service` request just to grab the customer's display name. Have `user-service` publish `UserUpdated` events and store a slim read-only local projection inside `invoice-service` (trading slight eventual consistency for zero network dependency).
4. **Shift Non-Critical Side Effects to Async Messaging:**
   Remove analytics tracking, audit webhooks, loyalty point accrual, and email notifications from the synchronous request path; publish an event via Outbox/Kafka and return `200 OK` immediately.

```java
package com.example.composition;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

public final class ProductPageComposer implements AutoCloseable {

    public record ProductPage(String details, String price, String recommendations) {}

    private final ExecutorService fanOutPool = Executors.newVirtualThreadPerTaskExecutor();

    /**
     * Composes independent downstream calls in parallel with hard timeouts and
     * graceful fallback for non-critical enrichment (recommendations).
     */
    public ProductPage loadPage(
            Supplier<String> catalogCall,
            Supplier<String> pricingCall,
            Supplier<String> recommendationCall
    ) {
        CompletableFuture<String> detailsFuture = CompletableFuture.supplyAsync(catalogCall, fanOutPool)
                .orTimeout(250, TimeUnit.MILLISECONDS);
        CompletableFuture<String> priceFuture = CompletableFuture.supplyAsync(pricingCall, fanOutPool)
                .orTimeout(200, TimeUnit.MILLISECONDS);
        CompletableFuture<String> recoFuture = CompletableFuture.supplyAsync(recommendationCall, fanOutPool)
                .orTimeout(150, TimeUnit.MILLISECONDS)
                .exceptionally(ex -> "[]"); // Degrade gracefully on slow non-critical branch

        CompletableFuture.allOf(detailsFuture, priceFuture, recoFuture).join();
        return new ProductPage(detailsFuture.join(), priceFuture.join(), recoFuture.join());
    }

    @Override
    public void close() {
        fanOutPool.shutdown();
    }
}
```

> **Note:** On virtual threads (Java 21), avoid `synchronized` blocks around outbound socket I/O if JDK 21 pinning applies (prefer `ReentrantLock`); JDK 24+ removes most monitor pinning. Always bound concurrent outbound calls to a single downstream via a `Semaphore` so virtual threads cannot overwhelm target connection pools.

---

### Q11: You are migrating a monolith to microservices, but several modules are tightly coupled. How do you extract them safely?

Never do a "big-bang" rewrite — it halts feature delivery for months and usually fails on undocumented edge cases. Instead, carve out modules incrementally while keeping the system continuously deployable using four proven migration patterns (and pair the extracted boundary with strict timeouts, caching, and horizontal scaling so network hops don't regress SLA):

1. **Domain-Driven Design (DDD) Bounded Contexts (Find the Seam First):**
   Before splitting code, map data ownership and transaction boundaries via Event Storming. Extract a module with **low afferent/efferent coupling** (e.g., Notifications, PDF Generation, Billing Ledger) rather than a deeply entangled core domain. Crucially, **split the database schema along bounded context lines** — two services sharing the same mutable tables is a distributed monolith.
2. **Strangler Fig Pattern (Incremental Traffic Shift):**
   Place an API Gateway or reverse proxy in front of the monolith. Build the new microservice alongside the monolith, route 1% → 10% → 50% → 100% of requests for a specific route to the new service, run **shadow traffic comparisons** (diffing old vs. new responses asynchronously without impacting users), and delete the legacy path only after zero discrepancies hold across peak cycles.
3. **Branch by Abstraction (Untangle Internal Code Couplings):**
   Inside the monolith, introduce a clean Java interface (`InventoryPort`) hiding the tightly coupled module. Implement `InProcessInventoryAdapter` first (behavior unchanged), verify all tests pass, then introduce `HttpInventoryAdapter` guarded by a feature flag. This decouples code refactoring from infrastructure cutover.
4. **Anti-Corruption Layer (ACL):**
   Prevent the monolith's legacy data model (arcane column names, bloated God objects, inconsistent status codes) from leaking into the new microservice's clean domain model. Translate both directions through an explicit ACL adapter class.
5. **Runtime Protection During Transition:**
   Because extraction turns an in-process method call into a network RPC, immediately wrap the new cross-boundary adapter with **strict timeouts**, **caching for hot reference reads**, and **appropriate replica scaling** so migration does not create new outage vectors.

```java
package com.example.migration;

import java.math.BigDecimal;

/**
 * Branch by Abstraction + Anti-Corruption Layer (ACL) during Strangler Fig migration.
 * Translates clean microservice domain types to/from the legacy monolith contract.
 */
public interface PricingPort {
    record MoneyQuote(String sku, BigDecimal unitPrice, String currency) {}
    MoneyQuote fetchQuote(String sku);
}

final class LegacyMonolithPricingAcl implements PricingPort {

    // Represents ugly legacy monolith DTO with magic strings and integer cents
    record LegacyPriceBean(String item_cd, long amt_cents, String curr_flg) {}

    private final java.util.function.Function<String, LegacyPriceBean> legacyLookup;

    LegacyMonolithPricingAcl(java.util.function.Function<String, LegacyPriceBean> legacyLookup) {
        this.legacyLookup = legacyLookup;
    }

    @Override
    public MoneyQuote fetchQuote(String sku) {
        LegacyPriceBean legacy = legacyLookup.apply(sku);
        String isoCurrency = switch (legacy.curr_flg()) {
            case "1" -> "USD";
            case "2" -> "EUR";
            default -> throw new IllegalStateException("Unknown legacy currency flag: " + legacy.curr_flg());
        };
        BigDecimal price = BigDecimal.valueOf(legacy.amt_cents(), 2);
        return new MoneyQuote(legacy.item_cd(), price, isoCurrency);
    }
}
```

| Migration Pattern | Problem Solved | Key Risk if Skipped |
| :--- | :--- | :--- |
| **DDD Bounded Contexts** | Wrong split boundaries | Chatty distributed monolith sharing tables |
| **Strangler Fig** | Safe incremental cutover | Big-bang outage & rollback impossibility |
| **Branch by Abstraction** | Tightly coupled callers inside monolith | Multi-month merge conflicts on long-lived branches |
| **Anti-Corruption Layer** | Legacy schema contamination | New service inherits decades of domain debt |

---

### Q12: A single user request triggers 50+ internal microservice calls. Is this a good design, and how do you fix it?

**No — it is a classic distributed monolith / fan-out anti-pattern.** The math makes it fatal at scale:

- **Tail-Latency Amplification:** Suppose every downstream call has a 99% chance of completing within 20ms (1% slow tail). Across 50 independent calls in one request, the probability that **at least one** call hits the slow tail is `1 - 0.99^50 = 39.5%`. Nearly 2 in 5 user requests suffer p99 latency!
- **Availability Collapse (Series Multiplication):** If those 50 calls are hard dependencies and each service runs at `99.9%` uptime, end-to-end availability collapses to `0.999^50 = 95.1%` — over **35 hours of downtime per month**.
- **Operational Cost & Blast Radius:** Every hop multiplies serialization CPU, TLS bytes, pod memory, observability span volume, and retry storms.

**How to refactor it:**

1. **Co-locate Over-Fragmented Services (Right-Size Boundaries):** Merge nano-services that always deploy and change together back into a cohesive bounded context (in-process calls cost nanoseconds, not milliseconds).
2. **Introduce a BFF / API Composition Layer:** Consolidate chatty client-to-service or hop-by-hop waterfalls into one parallel fan-out endpoint, reducing 50 serial trips to a handful of bounded parallel batches.
3. **CQRS / Materialized Local Read Models:** For read-heavy aggregations (dashboards, order history), subscribe to domain events and maintain a pre-joined read projection (PostgreSQL materialized view, Elasticsearch, or Redis) so a user request completes in **1 local read** instead of 50 RPCs.
4. **Targeted Multi-Tier Caching:** Cache slow-changing reference lookups (`currencies`, `tax rules`, `merchant configs`) inside L1 Caffeine / L2 Redis with event-driven invalidation.

| Metric | 50 Serial Hard-Dependency Calls | Cohesive Service + Local Read View (≤ 3 Calls) |
| :--- | :--- | :--- |
| **Composite Availability (99.9% each)** | `0.999^50 ≈ 95.1%` | `0.999^3 ≈ 99.7%` |
| **P(≥1 call hits p99 tail)** | `1 - 0.99^50 ≈ 39.5%` | `1 - 0.99^3 ≈ 2.97%` |
| **Network + Serialization Overhead** | ~50× TLS/HTTP framing & GC alloc | ≤ 3× framing, near-zero tail amplification |

---

### Q13: If network latency increases, are microservices still better than a monolith?

**No — strictly worse for runtime latency and reliability.** Every cross-service invocation exchanges reliability and nanosecond memory speed for remote socket I/O governed by the **Fallacies of Distributed Computing** (the network is *not* reliable, latency is *not* zero, bandwidth is *not* infinite).

Microservices solve **organizational scaling problems** (independent team deployments, isolated failure blast radius, heterogeneous runtimes, selective autoscaling of hot components) — **not** raw execution performance. When network latency rises (cross-AZ misplacement, noisy neighbors, congested VPC links, TLS overhead), a single monolith business transaction executing in-process method calls remains orders of magnitude faster than the same workflow hopping across 8 microservices.

| Communication Hop | Typical Latency Order | Approximate Relative Cost |
| :--- | :--- | :--- |
| **L1 CPU Cache Reference** | ~1 ns | 1× |
| **In-Process Java Method Call (Monolith)** | ~1–10 ns (often JIT-inlined) | ~5× |
| **Localhost / Unix Domain Socket** | ~10–50 µs | ~20,000× |
| **Same-AZ Microservice RPC (HTTP/gRPC)** | ~0.5–2 ms | ~1,000,000× |
| **Cross-AZ Microservice RPC** | ~1–5 ms | ~3,000,000× |
| **Cross-Region RPC (e.g., US ↔ EU)** | ~70–150 ms | ~100,000,000× |

**Principal Recommendation:** Start with a **Modular Monolith** (strict package boundaries, ArchUnit rules forbidding cross-module table joins, port/adapter interfaces) when team size is small or ultra-low latency matters (matching engines, ad auctions). Extract a microservice *only* when an independent scaling profile, release cadence, security boundary, or failure-isolation requirement justifies paying the network tax.

---

## 5. Global Distribution, Extreme Scale & Real-Time Architecture

### Q14: Users in different regions experience high latency. How do you design microservices for low latency globally?

Speed-of-light physics dictates a hard floor: round-trip fiber propagation from Singapore to US-East cannot beat ~180–220ms regardless of how fast your JVM runs. Low global latency requires terminating TLS, serving reads, and keeping compute **geographically close to the user**:

1. **Multi-Region Compute + Geo-Routing:**
   Deploy full stateless regional stacks (e.g., `us-east`, `eu-central`, `ap-southeast`) fronted by **Anycast / Geo-DNS / Latency-Based Routing** (Cloudflare, Route 53). Terminate TCP + TLS 1.3 at the nearest edge PoP to shave 2–3 cross-ocean RTTs off every cold connection handshake.
2. **CDN & Edge Caching for Static + Cacheable API Reads:**
   Serve static assets, public catalogs, and localized content straight from CDN edge locations (`s-maxage`, `stale-while-revalidate`), avoiding origin round-trips altogether.
3. **Regional Read Replicas (With Read-Your-Writes Consistency):**
   Place asynchronous read replicas in each region for fast local reads. Handle replication lag (`10–500ms`) explicitly: after a user submits a write, set a short-lived cookie/header (`x-last-write-lsn` or `read-primary-until`) routing *that user's* next read to the primary region (or waiting until the local replica catches up to that LSN) so they never experience "I updated my profile and it disappeared on refresh."
4. **Choose the Right Multi-Region Write Topology:**
   - **Single-Primary Write (Simplest, Strong Consistency):** Writes route cross-region to the leader; reads hit local replicas. Best for global catalogs and SaaS with low write ratio.
   - **Cell-Based / Data-Residency Partitioning (Home Region per User):** Pin each user/tenant's authoritative primary shard to their closest region (also satisfies GDPR data residency!). Writes and reads stay local at ~15ms; only cross-region collaborations traverse the WAN.
   - **Active-Active Multi-Leader (Highest Complexity):** Accept writes locally in multiple regions and reconcile conflicts via LWW timestamps, CRDTs, or domain merge rules. **Avoid for balances/inventory** where silent conflict resolution can lose updates.

| Global Write Strategy | Write Latency | Read Latency | Consistency Guarantee | Data Residency (GDPR) |
| :--- | :--- | :--- | :--- | :--- |
| **Single-Region Primary + Global Replicas** | High (cross-ocean) | Low (local) | Strong (on primary) / Eventual (replica) | Harder |
| **Geo-Partitioned / Cell Home Region** | Low (user's cell) | Low (local) | Strong within cell | Native fit |
| **Multi-Leader Active-Active** | Low (everywhere) | Low (local) | Eventual (conflict merge needed) | Complex |

---

### Q15: How do you design microservices to process millions of requests per second (RPS)?

At 1M+ RPS, every micro-inefficiency becomes a multi-million-dollar cloud bill or outage. Start from **Little's Law** (`L = λ × W`):
If ingress `λ = 1,000,000 RPS` and average handler latency `W = 20ms (0.02s)`, the fleet holds **20,000 concurrent in-flight requests**. At 100 RPS per lightweight CPU core (or ~5,000 RPS per tuned non-blocking/virtual-thread node depending on payload), plan for horizontal pod density, **never** single-node heroic tuning.

Core design pillars:

1. **Truly Stateless Compute + L4/L7 Load Balancing:**
   Zero in-process HTTP session state; keep auth tokens stateless (JWT) or session lookup in distributed Redis clusters. Put L4 ECMP/NLB in front of L7 proxies so load balancing itself does not become a single-core bottleneck.
2. **Multi-Tier Caching to Deflect 95%+ of Reads:**
   1M RPS hitting a single relational DB directly is physically impossible. Serve static/public responses from CDN, ultra-hot metadata from **in-process L1 cache (Caffeine)** inside the JVM (zero network hops!), and dynamic shared state from **Redis Cluster** (partitioned across 16,384 hash slots). Guard hot keys against thundering herds with request coalescing and local jittered TTLs.
3. **Async Buffering & Batching on Write Paths:**
   Never execute 1M synchronous `INSERT` fsyncs per second on one RDBMS. Terminate writes into Kafka (horizontal partitioning, sequential disk append, zero-copy `sendfile`), then drain via consumer groups doing **batched writes** (e.g., 500–2,000 rows per flush) to reduce WAL fsync and B+Tree random I/O by 100×.
4. **Database Sharding + Read Replicas:**
   Choose a **high-cardinality, uniform shard key** (e.g., `tenant_id` or `hash(user_id)`) — avoid monotonically increasing timestamps or low-cardinality keys (`country`) that create hot shards. Add read replicas behind a read/write split proxy for query scaling.
5. **Pre-Warm Autoscaling + Load Shedding:**
   Reactive CPU autoscaling lags behind flash crowds (image pull + JVM warmup + C2 JIT compilation take 30–90 seconds). Use **scheduled pre-warming** for known events, **GraalVM/CDS/CRaC** fast startup if needed, and **load shedding** (LIFO priority queues, shedding low-value requests when queue depth spikes) so the cluster survives overload instead of collapsing completely.

| Layer | Throughput Enabler | Key Bottleneck to Watch |
| :--- | :--- | :--- |
| **Edge / CDN** | Offloads 80–95% of read traffic | Low cache hit ratio / cache-busting query params |
| **L1 + L2 Cache** | Sub-millisecond hot read serving | Hot-key shard saturation & cache stampede |
| **Compute Tier** | Stateless horizontal scale-out | GC allocation pauses, JVM cold start, CFS throttling |
| **Async Bus (Kafka)** | Buffers spikes, enables batching | Under-partitioning, skewed partition keys |
| **Database Tier** | Read replicas + consistent sharding | Cross-shard joins & distributed 2PC transactions |

---

### Q16: How do you design real-time updates (chat or notifications) in microservices?

Real-time push requires holding long-lived stateful TCP connections while keeping business services stateless and horizontally scalable.

1. **Dedicated WebSocket Connection Gateway (Decoupled from Core Services):**
   Terminate WebSocket upgrades on a lightweight **Connection Gateway** built on non-blocking I/O (`epoll` on Linux / Netty / Go goroutines), NOT classic thread-per-connection blocking Tomcat workers. Each idle TLS WebSocket consumes roughly 10–30 KB of kernel + userspace memory (`SO_RCVBUF`/`SO_SNDBUF` tuned down from defaults); 100,000 concurrent sockets require ~2–4 GB RAM per gateway node — plan for ephemeral port exhaustion on proxies and OS `ulimit -n` / `fs.file-max` tuning.
2. **Connection Registry + Pub/Sub Routing:**
   Because Alice connects to `gw-pod-2` and Bob connects to `gw-pod-7`, store a lightweight presence mapping (`userId → gw-pod-7`, TTL refreshed by periodic heartbeat pings) in **Redis**. When Alice sends a message:
   - Gateway publishes the event to **Kafka** (durable log, partitioned by `conversation_id` for per-chat ordering).
   - **Chat/Notification Service** persists the message durably (e.g., Cassandra/ScyllaDB or sharded PostgreSQL keyed by `(conversation_id, message_id)` using time-sortable **UUIDv7 / Snowflake IDs**).
   - The service looks up Bob's active gateway pod(s) in Redis (supporting multi-device: phone + laptop) and publishes directly to that pod's Redis Pub/Sub / internal gRPC push channel to deliver over Bob's live socket.
3. **Offline Delivery & Reconnection Catch-Up (Cursor Sync):**
   Live push is always **best-effort** because mobile networks drop silently (half-open TCP sockets). Never rely solely on in-flight WebSocket delivery! Persist every message *first*, track each client's `last_acked_message_id` cursor, and on reconnect have the client issue a fast paginated catch-up request (`GET /messages?after=<cursor>`). If the recipient has no live socket, dispatch via **APNs / FCM** mobile push notifications.

```java
package com.example.realtime;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Coordinates durable chat persistence, active multi-device gateway lookup,
 * and offline push fallback without coupling core services to socket state.
 */
public final class RealTimeMessageDispatcher {

    public record ChatMessage(UUID messageId, String conversationId, String senderId,
                              String recipientId, String body, Instant createdAt) {}

    public interface MessageStore {
        void appendDurable(ChatMessage message);
    }

    public interface PresenceRegistry {
        Set<String> findConnectedGateways(String userId);
    }

    public interface GatewayPushClient {
        void pushToGateway(String gatewayNodeId, ChatMessage message);
    }

    public interface MobilePushClient {
        void enqueueOfflineNotification(String userId, ChatMessage message);
    }

    private final MessageStore store;
    private final PresenceRegistry presence;
    private final GatewayPushClient gatewayPush;
    private final MobilePushClient mobilePush;

    public RealTimeMessageDispatcher(MessageStore store, PresenceRegistry presence,
                                     GatewayPushClient gatewayPush, MobilePushClient mobilePush) {
        this.store = store;
        this.presence = presence;
        this.gatewayPush = gatewayPush;
        this.mobilePush = mobilePush;
    }

    public void dispatch(ChatMessage message) {
        // 1. Always persist BEFORE pushing so reconnect catch-up never loses a message
        store.appendDurable(message);

        // 2. Fan out to every online gateway node holding this user's active devices
        Set<String> gateways = Optional.ofNullable(presence.findConnectedGateways(message.recipientId()))
                .orElse(Set.of());
        if (gateways.isEmpty()) {
            mobilePush.enqueueOfflineNotification(message.recipientId(), message);
            return;
        }
        for (String gatewayId : gateways) {
            gatewayPush.pushToGateway(gatewayId, message);
        }
    }

    public List<String> deliveryGuarantees() {
        return List.of("Persist-before-push", "Per-conversation ordering via UUIDv7", "Cursor catch-up on reconnect");
    }
}
```

| Transport Protocol | Direction | Overhead | Best Fit |
| :--- | :--- | :--- | :--- |
| **Short Polling** | Client → Server | Very high (repeated HTTP headers) | Low-frequency status checks |
| **Long Polling** | Server → Client (simulated) | Moderate (re-established request) | Legacy restrictive proxies |
| **Server-Sent Events (SSE)** | Server → Client (unidirectional) | Low (native HTTP/2 multiplexing) | Live feeds, stock tickers, LLM token streaming |
| **WebSockets** | Full-duplex bidirectional | Lowest per-message (2–14 byte frame) | Real-time chat, collaborative editing, multiplayer |

---

## 6. Testing Strategies, Zero-Downtime DB Scaling & Schema Evolution

### Q17: How do you test microservices effectively? Share 2–3 core strategies.

Testing microservices solely with full end-to-end (E2E) environments produces **slow, flaky, un-debuggable pipelines** (the "ice-cream cone" anti-pattern). Use a balanced testing pyramid anchored by **Contract Testing** in the middle:

1. **Unit Tests (Fast, Isolated, 70% of suite):**
   Verify pure domain invariants, state transitions, validation logic, and edge cases in milliseconds with zero network or DB calls. Mock external ports/adapters — never mock value objects or core domain logic.
2. **Integration Tests with Real Dependencies via Testcontainers (20%):**
   Never rely exclusively on H2 in-memory databases to test PostgreSQL/MySQL code — dialect gaps hide real MVCC, locking, JSONB, and index bugs! Spin up ephemeral Dockerized **PostgreSQL + Kafka** instances via Testcontainers to verify SQL queries, Flyway migrations, transactions, and serialization wiring end to end inside one service.
3. **Consumer-Driven Contract Testing (Pact / Spring Cloud Contract):**
   Solves the microservice integration gap without booting 20 services together. Consumers declare expected request/response JSON or event schemas as a verified contract; producers run that contract in CI before merging so breaking changes fail *fast* on the producer side.
4. **End-to-End (E2E) + Synthetic Production Canaries (≤ 10%):**
   Keep E2E strictly limited to a handful of critical happy paths (signup → add to cart → checkout). Supplement with synthetic probes and canary metrics in production to catch real IAM, DNS, TLS, and ingress bugs no staging cluster fully replicates.

```java
package com.example.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@Testcontainers
class OrderRepositoryIntegrationTest {

    @Container
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:16-alpine");

    @Test
    void persistsAndQueriesDecimalBalanceWithRealPostgresMvcc() throws Exception {
        try (Connection conn = DriverManager.getConnection(
                POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword())) {
            try (PreparedStatement ddl = conn.prepareStatement(
                    "CREATE TABLE orders (id SERIAL PRIMARY KEY, amount NUMERIC(12,2) NOT NULL, version BIGINT NOT NULL)")) {
                ddl.execute();
            }
            try (PreparedStatement ins = conn.prepareStatement(
                    "INSERT INTO orders (amount, version) VALUES (?, 1)")) {
                ins.setBigDecimal(1, new BigDecimal("149.95"));
                ins.executeUpdate();
            }
            try (PreparedStatement sel = conn.prepareStatement(
                    "SELECT amount FROM orders WHERE version = 1");
                 ResultSet rs = sel.executeQuery()) {
                rs.next();
                assertEquals(new BigDecimal("149.95"), rs.getBigDecimal("amount"));
            }
        }
    }
}
```

| Test Layer | Speed | Catches | Main Trade-Off |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | Milliseconds | Domain logic, math, boundary checks | Misses SQL/HTTP/serialization bugs |
| **Integration (Testcontainers)** | Seconds | Real SQL dialects, migrations, Kafka serde | Requires Docker in CI |
| **Contract Tests (Pact)** | Seconds | Breaking API/event schema changes | Does not verify deep business semantics |
| **E2E Suite** | Minutes | Full cross-service routing & auth flow | Flaky, expensive to maintain if overused |

---

### Q18: How do you scale databases in microservices without any downtime?

Scaling a live database carrying production traffic requires keeping writes continuous while migrating storage topology through **reversible, verified phases**:

1. **Read Replicas First (Lowest Risk, Fast Win):**
   Provision asynchronous replicas initialized from a physical snapshot + WAL streaming. Route analytics, reporting, and lag-tolerant reads to the replica pool via a read/write split datasource. **Watch replica lag** — heavy long-running analytical queries on PostgreSQL hot standbys can trigger recovery conflicts and cancel queries (`hot_standby_feedback`).
2. **Vertical Scaling via Blue-Green DB Switchover:**
   Provision a larger instance synced via **logical replication** (or AWS RDS Blue/Green Deployment). Verify parity, pause writes briefly (often sub-second to a few seconds during drain + LSN catch-up), flip DNS/connection pooler endpoint (PgBouncer), and keep the old cluster warm as a fast fallback.
3. **Zero-Downtime Horizontal Sharding (Expand → Dual-Write/CDC → Backfill → Shadow Read → Cutover):**
   - **Step 1 (Provision):** Deploy the new sharded cluster (e.g., Vitess, Citus, or application-routed shards) alongside the legacy primary.
   - **Step 2 (CDC / Dual-Write):** Stream live changes continuously from the old DB WAL via **Debezium/logical replication** (preferred over fragile app-level dual-writes, which drift on partial failures!).
   - **Step 3 (Throttled Backfill):** Copy historical rows in small key-range batches (rate-limited so IOPS/CPU stays below threshold) using idempotent upserts that never overwrite newer CDC timestamps.
   - **Step 4 (Shadow Reads + Checksum Diff):** Mirror read traffic asynchronously to the new shards, compare row hashes, and alert on any drift until diff count hits **zero** consistently.
   - **Step 5 (Progressive Cutover):** Flip reads (`1% → 100%`), then flip writes with reverse replication enabled temporarily for safe rollback before decommissioning the old database.

| Zero-Downtime Technique | Solves Bottleneck | Cutover Write Pause | Reversibility |
| :--- | :--- | :--- | :--- |
| **Read Replicas** | Read CPU / IOPS saturation | None (0ms) | Instant (flip read pool back) |
| **Logical Replication Blue-Green** | Vertical compute / major PG upgrade | ~0.5–3s endpoint drain | High (old node stays hot) |
| **CDC + Backfill + Shadow Sharding** | Write throughput / table size ceiling | Sub-second per shard/tenant | High with reverse CDC enabled |
| **Connection Pooling (PgBouncer)** | Connection count explosion | None (rolling config) | Instant |

---

### Q19: How do you handle database and event schema changes safely in microservices?

In microservices, deployments are **asynchronous** — old pod versions (`v1`) and new pod versions (`v2`) run concurrently during rolling deployments and canaries, and rollbacks revert `v2 → v1` instantly. Any destructive schema change (`RENAME COLUMN`, `DROP COLUMN`, adding `NOT NULL` without default) causes immediate `500` errors on half the fleet.

Use the **Expand-and-Contract (Parallel Change)** pattern across three separate, backward-compatible deployments:

1. **Expand (Additive Only):**
   Add the new nullable column (`full_name`) alongside the old columns (`first_name`, `last_name`). Both `v1` and `v2` stay happy. For large tables, avoid locking writes during DDL:
   - In PostgreSQL, `CREATE INDEX CONCURRENTLY` avoids `SHARE` locks that block writes (normal `CREATE INDEX` blocks `INSERT/UPDATE/DELETE`!).
   - Add `CHECK (col IS NOT NULL) NOT VALID` first (metadata-only instant lock), then `VALIDATE CONSTRAINT` in a separate step (takes only `SHARE UPDATE EXCLUSIVE`, allowing reads and writes).
   - For MySQL InnoDB table rewrites, use `ALGORITHM=INSTANT` or online migration tools (`gh-ost` / `pt-online-schema-change`).
2. **Dual-Write & Backfill:**
   Deploy `v2` writing to **both** old and new columns (or install a temporary lightweight trigger), backfill historical rows in throttled batches, verify consistency, and switch `v2` reads to prefer the new column with fallback to the old.
3. **Contract (Cleanup in a Later Release):**
   *Only after* confirming 0 instances of `v1` remain running (and past the rollback window), stop writing to the old columns, and in a subsequent migration drop the obsolete column.
4. **Apply the Same Rule to Kafka / REST Events:**
   Never change field names or types in-place. Add new optional fields with defaults (`BACKWARD` compatible), or publish a new event schema version (`v2` topic/field) until every downstream consumer team upgrades.

```sql
-- Phase 1 (EXPAND): Metadata-only, zero long-held write locks in PostgreSQL 16+
ALTER TABLE customers ADD COLUMN full_name TEXT;

-- Add constraint without scanning the full table under ACCESS EXCLUSIVE lock
ALTER TABLE customers
    ADD CONSTRAINT chk_customers_full_name_not_null
    CHECK (full_name IS NOT NULL) NOT VALID;

-- Create supporting index without blocking concurrent INSERT/UPDATE/DELETE
CREATE INDEX CONCURRENTLY idx_customers_full_name ON customers (full_name);

-- Phase 2 (after throttled backfill completes): validate without blocking reads/writes
ALTER TABLE customers VALIDATE CONSTRAINT chk_customers_full_name_not_null;

-- Phase 3 (CONTRACT - separate release weeks later, once v1 pods are 100% gone):
-- ALTER TABLE customers DROP COLUMN legacy_display_name;
```

| Change Type | Safe in 1 Deploy? | Lock Hazard on Large Table | Safe Approach |
| :--- | :--- | :--- | :--- |
| **Add nullable column** | Yes | Minimal (metadata-only) | Add directly in Expand phase |
| **Add `NOT NULL` column** | Risky on old PG / no default | Table rewrite / long lock | Nullable + `NOT VALID` check → backfill → `VALIDATE` |
| **Create standard index** | No (blocks writes) | `SHARE` lock blocks DML | `CREATE INDEX CONCURRENTLY` / `gh-ost` |
| **Rename or drop column** | **No** (breaks `v1` pods) | Runtime SQL errors | Expand → Dual-write → Switch reads → Contract |
| **Change Kafka field type** | **No** (breaks deserializers) | Consumer crash / poison pill | Add new optional field (`BACKWARD` compatible) |

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Full Microservices Scenario Interviews (2–7 Yrs) Interviews

### 1. The Four-Step "Senior Framing" Strategy

Before drawing boxes or reciting buzzwords in the first 60 seconds, anchor your answer like a Staff/Principal Engineer:

1. **Core Physical Invariant:** State the non-negotiable business or mathematical rule upfront (e.g., *"Double-entry conservation `sum(debits) - sum(credits) == 0` with RPO = 0"*, *"Monotonic `version` CAS per account"*, or *"No head-of-line poison pill may stall a healthy Kafka partition"*).
2. **Hardware/Capacity Physics:** Anchor designs in concrete math and engine boundaries — Little's Law (`L = λ × W`), HikariCP pool sizing (`(cores × 2) + spindles`), tail-latency amplification (`1 - 0.99^50 ≈ 39.5%`), speed-of-light RTT across oceans (~180ms), and per-socket kernel buffer RAM (~10–30 KB per idle WebSocket).
3. **Partial Degradation & Failure Boundaries:** Proactively call out what happens when a dependency slows down (pool exhaustion), a GC pause outlives a Redis lock TTL (split-brain), a Kafka consumer exceeds `max.poll.interval.ms` (rebalance storm), or a network partition hits (CAP/PACELC choice) *before* the interviewer prompts you.
4. **Day-2 Operations & Observability:** Close with how you operate the solution at 3 a.m. — W3C `traceparent` + structured logs, `async-profiler`/JFR CPU flamegraphs, DLQ replay runbooks, feature-flag kill switches, rolling Expand-and-Contract rollbacks, and continuous reconciliation jobs.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We just wrap the service method in `@Transactional` and call Kafka + the payment API inside it. That guarantees consistency, right?"
* **Junior/Mid Answer:** *"Yes, Spring's `@Transactional` rolls everything back automatically if either the database save or the Kafka publish throws an exception."*
* **Principal Rebuttal:**
  > *"No — that is the classic dual-write failure mode and a HikariCP pool killer. Spring's CGLIB proxy only manages the JDBC connection transaction; it cannot enlist Kafka or an external HTTP payment gateway in that ACID commit. If the DB commits and the JVM dies before `kafka.send()`, the event vanishes silently; if Kafka succeeds and the DB commit fails, downstream services act on a phantom payment. Worse, holding a database connection open across an outbound HTTP timeout pins one of your ~20 HikariCP slots per pod and cascades into total outage. The production fix is the Transactional Outbox pattern (`outbox_events` written in the same local DB tx) drained by Debezium CDC, with outbound calls executed outside the transaction using idempotency keys."*

#### Trap 2: "To prevent concurrent updates across microservices, can't we just acquire a Redis distributed lock with `SET key value NX EX 10`?"
* **Junior/Mid Answer:** *"Yes, Redis is fast and single-threaded, so only one microservice instance can hold the lock for those 10 seconds and race conditions are solved."*
* **Principal Rebuttal:**
  > *"A raw Redis TTL lock is unsafe for correctness invariants like financial debits. If Service A acquires the lock, hits an 11-second Stop-the-World GC pause or network hiccup, the 10-second lease expires automatically. Service B acquires the lock and commits. Service A wakes up believing it still holds the lock and overwrites Service B's data. Without a monotonically increasing **fencing token** validated by the storage engine itself, a Redis lock is only an efficiency optimization (reducing duplicate work), never a safety guarantee. Enforce true correctness at the database layer via optimistic `version` CAS, deterministic `SELECT ... FOR UPDATE`, or unique idempotency constraints."*

#### Trap 3: "When a service starts getting 50% failures from a flaky third-party API, we should just retry 5 times synchronously so users don't see errors."
* **Junior/Mid Answer:** *"Yes, retries hide temporary glitches and improve success rate automatically."*
* **Principal Rebuttal:**
  > *"Unjittered synchronous retries turn a partial brownout into a self-inflicted DDoS — a retry storm. If every caller retries 5 times, a struggling partner at 10k RPS suddenly gets hammered with 60k RPS, while your own worker threads pile up waiting on socket timeouts until upstream load balancers trip too. Cap retries at 2–3 attempts *strictly* on idempotent calls (or with an `Idempotency-Key`), apply exponential backoff with Full Jitter, wrap the dependency in a Circuit Breaker + Bulkhead so unrelated endpoints stay healthy, and fall back to cached data or durable async queues when the breaker opens."*

#### Trap 4: "We can roll out our feature to 10% of users using `Math.abs(userId.hashCode()) % 100 < 10`."
* **Junior/Mid Answer:** *"That's simple, stateless, zero database lookup, and guarantees the same user gets the same bucket every time."*
* **Principal Rebuttal:**
  > *"Two subtle JVM/statistical bugs bite in production: first, `Math.abs(Integer.MIN_VALUE)` overflows to `-2147483648` (still negative), leaking unexpected users or crashing array lookups. Second, `String.hashCode()` has poor avalanche distribution on sequential IDs and hashing raw `userId` with no flag-specific salt means the **exact same 10% cohort** gets selected for every single experiment simultaneously, ruining A/B independence. Hash `flagKey + ":" + salt + ":" + userId` with SHA-256 (or MurmurHash3) and map via `Integer.remainderUnsigned(rawInt, 100)` driven by dynamic config with an instant kill switch."*

#### Trap 5: "We'll rename `first_name` to `full_name` in our migration script and deploy the new microservice version right after."
* **Junior/Mid Answer:** *"Just run the Flyway migration during a low-traffic window, then roll out the updated pods immediately."*
* **Principal Rebuttal:**
  > *"In a rolling deployment, `v1` and `v2` pods coexist against the same database, and an instant rollback reverts traffic to `v1`. Renaming or dropping a column breaks every live `v1` query immediately. Always use **Expand-and-Contract**: first deploy an additive nullable column (`CREATE INDEX CONCURRENTLY` and `NOT VALID` check constraints so you never hold `ACCESS EXCLUSIVE` write locks on large tables), next deploy `v2` doing dual-writes and throttled backfill, validate zero lag/diff, switch reads, and drop the obsolete column only in a separate release after `v1` is fully retired."*

### 3. Quick Reference: Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Concurrent Updates (Q1)** | *"Add `@Version` or `synchronized`."* | Compares MVCC tuple CAS retry outside `@Transactional`, deterministic lock ordering, HikariCP pinning risk, and `UNIQUE` idempotency keys |
| **Corrupt Events (Q2)** | *"Validate JSON in consumers."* | Enforces `FULL_TRANSITIVE` Schema Registry at produce time, semantic invariants + DLQ headers, idempotency, and adaptive `consumer.pause()` |
| **Financial Reliability (Q3)** | *"Use backups, retries, and DB transactions."* | Specifies RPO=0 sync quorum, double-entry ledger invariant, Transactional Outbox + CDC, and `PENDING_RECONCILIATION` for ambiguous timeouts |
| **Distributed Tracing (Q4)** | *"Add a random UUID to logs."* | Propagates W3C `traceparent` across HTTP/Kafka headers, safely wraps `MDC` with `finally` cleanup on pooled threads, and applies tail-based sampling |
| **Queue Backlog (Q5)** | *"Add more consumer pods."* | Checks single-partition poison pill freeze, `max.poll.interval.ms` rebalance loops, partition ceiling vs. consumer count, batching, and `CooperativeStickyAssignor` |
| **CPU Spike Post-Deploy (Q6)** | *"Check logs and scale up pods."* | Mitigates via rollback/flag first, distinguishes `%user` vs `%sys` vs GC vs CFS `nr_throttled`, and captures safepoint-bias-free `async-profiler`/JFR flamegraphs |
| **Third-Party Failures (Q7)** | *"Add retries and catch exceptions."* | Pairs connect/read timeouts `<` SLA, full-jitter retries only with idempotency, circuit breakers excluding 4xx, bulkheads, and graceful fallbacks |
| **Exposed Internal Service (Q8)** | *"Put it behind an API Gateway."* | Combines immediate containment, private subnets, SPIFFE mTLS, L7 allow-lists, strict JWKS `alg`/`aud` checks, and Redis atomic token buckets |
| **10% Rollout (Q9)** | *"`hashCode() % 100 < 10`."* | Uses salted SHA-256 + `Integer.remainderUnsigned` to prevent `MIN_VALUE` bugs and correlated cohorts, backed by cached dynamic flags + kill switch |
| **Monolith Extraction (Q11)** | *"Split coupled classes and add caching."* | Leads with DDD bounded contexts, separate DB ownership, Strangler Fig shadow traffic, Branch by Abstraction, and Anti-Corruption Layers |
| **50+ Calls / Monolith Trade-off (Q12–Q13)** | *"Microservices are always better and more scalable."* | Quantifies `0.999^50 = 95.1%` availability and `1 - 0.99^50 = 39.5%` tail-hit math, compares ns in-process vs ms RPC, and champions Modular Monoliths |
| **Schema Changes (Q19)** | *"Run ALTER TABLE during deployment."* | Executes 3-phase Expand-and-Contract with `NOT VALID` constraints, `CONCURRENTLY` indexes, and `BACKWARD`-compatible event schemas |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [System Design Common Interview Questions](/technical-knowledge/system-design/common-interview-questions)
- [Distributed Systems](/technical-knowledge/system-design/distributed-systems)
- [Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
