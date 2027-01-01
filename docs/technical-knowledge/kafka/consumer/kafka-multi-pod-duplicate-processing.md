---
id: kafka-multi-pod-duplicate-processing
title: "Kafka Worker Scaling 1 to 2 Pods Created Duplicate Documents: 3-Layer Fix Without Redis Locks"
sidebar_label: "Multi-Pod Duplicate Fix"
description: "Why scaling a Kafka consumer worker from 1 pod to 2 pods produces duplicate Documents and drifted TotalAmount — check-then-act races, 4 drift paths, librdkafka auto-offset-store traps, and the 3-layer database-backed solution without Redis distributed locks."
tags: [kafka, consumer, kubernetes, autoscaling, idempotency, deduplication, distributed-systems, dotnet]
sidebar_position: 5
---

import KafkaMultiPodDuplicateDiagram from '@site/src/components/KafkaMultiPodDuplicateDiagram';

# Kafka Worker Scaled from 1 to 2 Pods Created Duplicate Data — The 3-Layer Fix (No Redis Lock Needed)

A worker consuming ticket messages (`TicketNumber`, `UserCode`, `DateOfIssue`, `Amount`) from an external team's Kafka topic (which you cannot modify) ran flawlessly on **1 Kubernetes pod**. The moment Kubernetes autoscaled to **2 pods**, the system created **2 `Document` rows for the same `(UserCode, DateOfIssue)`** and `TotalAmount` drifted away from the sum of `Transaction` rows.

You do **not** need a Redis distributed lock to fix this cleanly — the durable fix lives in your relational database.

---

## 1. Root Cause Analysis: Check-Then-Act & 4 Paths to Drifted `TotalAmount`

First, sanity-check **`GroupId`**:
- **Both pods share a fixed `GroupId`:** Kafka assigns distinct partitions per pod; duplicates happen when two tickets for the same user land on different partitions or overlap during rebalance.
- **Pods have *different* `GroupId`s** (e.g., composed from `Environment.MachineName` or a startup `Guid`): Every pod acts as an independent group reading 100% of the topic! *(Dead giveaway: 1-partition topic where both pods process every ticket.)*

<KafkaMultiPodDuplicateDiagram initialTab="scale_1_to_2" />

### Check-Then-Act Fails Even Inside a DB Transaction
- **`READ COMMITTED` (default):** A `SELECT` cannot lock a row that doesn't exist yet — both pods see "no Document" and both `INSERT` a duplicate.
- **`SERIALIZABLE`:** Prevents duplicates but triggers deadlocks / serialization errors on hot gaps and adds locking overhead to every read.

### Four Paths That Corrupt `TotalAmount`
1. **Split `Document`:** Tickets split across two `Document` rows for the same user/day.
2. **Lost Update:** Both pods read `100` in memory — Pod A adds `50` &rarr; writes `150`, Pod B adds `70` &rarr; overwrites `170` (instead of `220`!).
3. **At-Least-Once Consumer Redelivery:** Pod dies or rebalances after DB commit but before offset commit &rarr; next pod replays the ticket and adds its amount twice.
4. **Producer Duplicates (3 causes):** (a) Retry after dropped broker ACK (**Java enables idempotence by default from 3.0+, but `librdkafka` clients — .NET, Go, Python — default OFF!**), (b) producer restart resets idempotence session, (c) upstream retry/replay job emitting the same `TicketNumber`.

---

## 2. The 3-Layer Defense Architecture (No Redis Lock Needed)

<KafkaMultiPodDuplicateDiagram initialTab="three_layer_fix" />

### Layer 1: Partition Key = `UserCode` (Reduces Contention, Never Stands Alone)
If messages are keyed by `UserCode`, all tickets for user `U01` route to one partition and one pod processes them sequentially.
- If the external producer sends `null` or another key: ask them to switch keys, **or** insert a lightweight re-key worker copying into an internal topic keyed by `UserCode`.
- If neither is possible: skip Layer 1 and protect `UPDATE Document` with an **optimistic concurrency guard** (`WHERE Id = @id AND TotalAmount = @oldTotal` — 0 rows affected &rarr; rollback & retry!).
- **Kubernetes hygiene:** Cap max pods at partition count, autoscale via **consumer lag (e.g., KEDA)** with generous cooldown (every scale event triggers a rebalance!), and on `Confluent.Kafka` / `librdkafka`, set **`EnableAutoOffsetStore = false`** and call `StoreOffset()` **only after DB commit**.

### Layer 2: Database Uniqueness on `(UserCode, DateOfIssue)` — Why NOT Redis Lock?

| Option | Verdict | Key Trade-Offs |
| :--- | :--- | :--- |
| **Redis Lock (`SET NX PX`)** | **Avoid for single-DB invariants** | Extra infra outage surface; TTL stuck between deadlock/expiry; batch of 500 tickets = hundreds of locks needing Lua script atomicity; still doesn't block replays/producer dupes! |
| **Unique Index on `Document(UserCode, DateOfIssue)`** | **Recommended end state** | Zero extra infra; handles batching & rebalance overlap natively. Column **must be `DATE`**, never `DATETIME` (`08:00` ≠ `09:00`!). Build online (`CONCURRENTLY` / `INPLACE, LOCK=NONE` / `WITH (ONLINE = ON)`). |
| **Bridge Table `DocumentKey(UserCode, DateOfIssue, DocumentId)`** | **Best bridge before cleanup** | Blocks new duplicates immediately without cleaning dirty historical `Document` rows first! Backfill `GROUP BY` with `MIN(Id)` so late tickets update one canonical row. *(Alternative: filtered/partial unique index on `Id > maxId` in SQL Server / PG; unsupported in MySQL.)* |

### Layer 3: In-App Deduplication + `UNIQUE (TicketNumber)` Safety Net
Confirm with business whether refunds/changes reuse `TicketNumber` (if so, key on `(TicketNumber, event_type)`). Pre-filter duplicates in memory + `WHERE TicketNumber IN (...)` against the DB, and enforce `UNIQUE (TicketNumber)` at the DB as the final safety net.

---

## 3. Clean 5-Step Batch Processing Flow (Short DB Transaction)

Keep filtering and math **outside** the database transaction so row locks stay ultra-short:

<KafkaMultiPodDuplicateDiagram initialTab="processing_flow" />

1. **In-app dedup:** Drop duplicate `TicketNumber`s inside the polled batch + invalid payloads.
2. **DB lookup:** Single `SELECT TicketNumber FROM Transaction WHERE TicketNumber IN (...)` — skip already-processed tickets. If empty, `StoreOffset` and move on.
3. **Compute new totals in memory:** Group remaining tickets by `(UserCode, DateOfIssue)`, read existing `Document` rows, add new ticket amounts.
4. **Short atomic DB transaction:** `INSERT` `Transaction` rows, `INSERT` new `Document` (and `DocumentKey` if Layer 2 Option 3), `UPDATE Document SET TotalAmount = @newTotal`. On unique-key conflict (or 0-row optimistic `UPDATE`), **rollback and retry from Step 2**. On transient DB outage, **do NOT store offset** so the batch retries.
5. **Commit offset:** Call `StoreOffset()` strictly *after* the DB transaction commits.

### Safe Historical Data Cleanup Order
1. Deploy new code (temporarily disable autoscaling to 1 pod if adding unique index directly).
2. Deduplicate `Transaction` rows per `TicketNumber`.
3. Merge duplicate `Document` rows (keep `MIN(Id)`, re-point `Transaction` FKs, delete extras — approve first if invoices already exported externally!).
4. Recompute `TotalAmount = SUM(Amount)`.
5. Create unique indexes online in **small chunked transactions** (avoid long locks!).
6. Re-enable autoscaling and keep a **scheduled reconciliation query** asserting zero `Document` rows where `TotalAmount != SUM(Transaction.Amount)`.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Distributed Consumer Deduplication Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Verify `GroupId` First:** Rule out misconfigured per-pod consumer groups before rewriting code.
2. **Frame Kafka as Strictly At-Least-Once:** Even with Java idempotent producers, broker retries, producer restarts, and `librdkafka` defaults guarantee duplicates arrive.
3. **Layer Defense Around the DB:** Partition key minimizes contention; database `UNIQUE` constraints guarantee correctness — **never** reach for Redis locks to guard a single relational database.
4. **Close With Proof & Testing:** Describe chaos testing with `kill -9` mid-batch across multiple pods + duplicate payloads + continuous reconciliation query.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added a Redis distributed lock `SET doc:{user}:{date} NX PX 5000` around our Kafka consumer — now we're safe, right?"
* **Junior/Mid Answer:** *"Yes, Redis serializes access across pods so duplicates can't happen."*
* **Principal Rebuttal:** *"Redis is the wrong primitive for a single-DB invariant and leaves four holes: (1) GC pause or slow DB past 5s TTL lets two pods write concurrently without fencing tokens; (2) batch processing 500 messages needs multi-key Lua locking to prevent deadlocks; (3) Redis doesn't stop **at-least-once replays or producer duplicates**; (4) you added a new failure domain. Use `UNIQUE(UserCode, DateOfIssue)` + `UNIQUE(TicketNumber)` in the DB."*

#### Trap 2: "Just set the Kafka partition key to `UserCode` — then two pods can never touch the same user."
* **Junior/Mid Answer:** *"One partition belongs to one consumer, so keying by `UserCode` eliminates duplicates 100%."*
* **Principal Rebuttal:** *"Partition keying drastically reduces *contention*, not *correctness risk*. During rebalances, pod crashes, or when a slow batch exceeds `max.poll.interval.ms`, two pods briefly overlap on the same partition — and producer retries still place duplicate tickets inside the same partition. Partition key is **Layer 1**; DB uniqueness (**Layers 2 & 3**) is mandatory."*

#### Trap 3: "Our .NET worker uses `Confluent.Kafka` with default auto-commit — isn't it safe as long as our DB transaction succeeds?"
* **Junior/Mid Answer:** *"Yes, Kafka only commits offsets for processed messages."*
* **Principal Rebuttal:** *"False for `librdkafka`-based clients (.NET, Go, Python)! Unlike Java, `librdkafka` runs a real background commit thread every 5s **and** defaults `enable.auto.offset.store = true`, marking offsets the instant messages are handed to your code — **before** DB commit! A crash drops messages permanently. Set `EnableAutoOffsetStore = false` and call `StoreOffset()` only after the DB transaction commits."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Check-then-act in SQL** | "Wrap `SELECT` + `INSERT` in a transaction." | "`READ COMMITTED` can't lock non-existent rows; enforce `UNIQUE` constraint (or `DATE` column / bridge table)." |
| **Preventing `TotalAmount` drift** | "Use Redis lock around the read-modify-write." | "Pre-filter batch + `UNIQUE(TicketNumber)`; add optimistic `WHERE TotalAmount = @old` if unkeyed." |
| **Kubernetes autoscaling** | "Scale consumer pods on CPU." | "Scale on **consumer lag (KEDA)** with cooldowns, capped at partition count to prevent rebalance storms." |
| **Historical dirty duplicates** | "Run one migration to delete all dupes and add index." | "Deploy dedup code + `DocumentKey` bridge table (or partial unique index) first; clean in small chunks + reconcile." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Kafka Consumer `poll()` Loop & Configurations](/technical-knowledge/kafka/consumer/kafka-consumer-poll-loop-configs)
- [Consumer Lag & Poison Messages](/technical-knowledge/kafka/consumer/consumer-lag)
- [Exactly-Once vs. Deduplication](/technical-knowledge/kafka/advanced/exactly-once-vs-dedup)
- [Rebalance Storms](/technical-knowledge/kafka/advanced/rebalance-storms)
- [Apache Kafka Knowledge Base](/technical-knowledge/kafka/intro)
