---
id: eod-statement-pipeline-dual-write-redesign
title: "Redesigning an EOD Statement Pipeline: Eliminating 5 Dual-Write Bugs with PostgreSQL State Machines"
sidebar_label: "EOD Statement Pipeline Redesign"
description: "Production postmortem and redesign of a Spring Boot + PostgreSQL + Kafka + JasperReports end-of-day statement pipeline: how 5 dual-write bugs caused 2-of-3 PDF emails and stuck batches, and how single-source DB state, SKIP LOCKED, fencing tokens, and a 30s reaper fix it permanently."
tags: [system-design, distributed-workflows, postgresql, kafka, spring-boot, dual-write, skip-locked, batch]
sidebar_position: 11
---

import EodStatementPipelineDiagram from '@site/src/components/EodStatementPipelineDiagram';

# Redesigning an End-of-Day Statement Pipeline: Eliminating 5 Dual-Write Bugs

A production EOD (end-of-day) statement pipeline built with **Spring Boot, PostgreSQL, Kafka, and JasperReports** suffered from three escalating bugs:
- **Drifting counters:** Multi-threaded workers updated 3-tier counters across tables, drifting whenever retries or Kafka redeliveries occurred.
- **Stuck batches & emails:** Batches froze in `PROCESSING_PDF` after dispatcher crashes or worker stalls; emails stalled in `READY_FOR_EMAIL` or `SENDING`.
- **Missing safety nets:** No watchdog for dead workers, no retry limits, no DLT, and no retry path for failed emails.

Worst of all: **customers received emails containing 2 PDF attachments instead of 3**, while the system logged the batch as complete.

---

## 1. Anatomy of the Broken Design (5 Dual-Write Gaps)

In the original workflow:
1. Report Service consumed a trigger topic, ran a Stored Procedure, inserted `batch_job`, `customer_task`, and `sub_account_task`.
2. Report Service dispatched **one Kafka message per sub-account** to the worker topic (**DW1**, and **DW4** on retry).
3. PDF Worker (3 threads, `max.poll.records=1`, `MANUAL_IMMEDIATE`) rendered the PDF to disk, updated sub-account status + 3-tier counters, then ACKed (**DW2**).
4. Once `completed + failed >= total` and `failed = 0`, status flipped to `READY_FOR_EMAIL`, and an **async post-commit task** inserted the `email` row (**DW3**).
5. Email Service polled PostgreSQL every 10 seconds with `SKIP LOCKED`, sent the email via the member's provider, and marked `SENT` or `FAILED` (**DW5**).

<EodStatementPipelineDiagram initialTab="dual_write_bugs" />

| Gap | What Breaks When a Process Crashes Mid-Step |
| :--- | :--- |
| **DW1 — Dispatch** | Crash mid-loop leaves `PENDING` tasks with zero Kafka messages. Retry only queries `FAILED` &rarr; batch hangs in `PROCESSING_PDF`. |
| **DW2 — PDF Worker** | DB error while writing `FAILED` still hits ACK inside `finally` &rarr; task stuck `PROCESSING`. Redelivery during slow render double-increments counters. |
| **DW3 — Async Email Insert** | Crash right after commit leaves customer stuck in `READY_FOR_EMAIL` with `email_id = NULL` forever. |
| **DW4 — Retry Dispatch** | Failed Kafka send leaves `PENDING` tasks unqueued. A batch failing inside the Stored Procedure has no `FAILED` tasks to retry. |
| **DW5 — Email Send** | Crash mid-send leaves email frozen in `SENDING` with no watchdog to reclaim it. |
| **Failed Email Path** | Customer is `FAILED`, yet all sub-accounts are `COMPLETED` — PDF retry skips it, email retry doesn't exist. |
| **Latest-Date Filter** | Email Service only polled today's date — retrying an older batch never sent its emails! |

---

## 2. How Rebalance + Unconditional Counter Updates Sent 2 PDFs Instead of 3

The code checked `if (sub == COMPLETED) return;`, **but via a plain `SELECT`**, leaving a classic check-then-act window during Kafka rebalance:

<EodStatementPipelineDiagram initialTab="state_machine" />

1. Worker 1 renders sub-account A (uncommitted). Rebalance assigns A to Worker 2.
2. Worker 2 runs `SELECT` &rarr; sees `PROCESSING`.
3. Worker 1 commits `A = COMPLETED, completed = 1`.
4. Worker 2 commits `A = COMPLETED` again, **`completed = 2`!**
5. Worker 1 completes sub-account B &rarr; **`completed = 3 == total`!** Sub-account **C has not even rendered yet**, yet the email ships with only 2 PDFs.

### Fix the Race With Atomic Conditional `UPDATE`

```sql
-- WRONG: blind write + non-idempotent +1 counter
UPDATE sub_account_task SET status = 'COMPLETED' WHERE id = :id;
UPDATE customer_task SET completed_sub_accounts = completed_sub_accounts + 1 WHERE id = :customer_id;

-- RIGHT: state check and transition execute atomically under row lock
UPDATE sub_account_task
SET status = 'COMPLETED'
WHERE id = :id AND status = 'PROCESSING';
-- Increment counter ONLY if affected rows == 1!
```

Under PostgreSQL MVCC, Worker 2 waits on Worker 1's row lock, re-evaluates `WHERE status = 'PROCESSING'` against the committed version, updates **0 rows**, and skips the counter increment.

### Why This Broken Pattern Is So Common
1. **Over-splitting ("split small for max parallelism"):** Parallelism is bounded by **worker threads (3)**, not job granularity. Splitting 3 sub-accounts per customer forced complex 3-tier fan-in counters and negative retry math for zero extra parallelism.
2. **Kafka everywhere:** Putting Kafka between every stage treats an **append-only event log** (single contiguous partition offset) as a **per-job state machine** — `max.poll.records=1` + `MANUAL_IMMEDIATE` is a glaring smell. Ironically, the Email Service already proved `PostgreSQL + SKIP LOCKED` needed zero counters!

---

## 3. The Redesigned Architecture: Single-Source PostgreSQL State Machine

Three foundational invariants eliminate every dual-write gap:
1. **Database as the single source of truth:** Any work not committed in PostgreSQL is treated as undone, regardless of files on disk.
2. **Do work first, fence commit second:** Render PDF outside the DB transaction; commit with a conditional `UPDATE` checking `locked_by = :token` (0 rows affected = job already reclaimed, discard result).
3. **Idempotent PDF generation:** Write to `.tmp`, then atomic-rename to a deterministic path — re-rendering safely overwrites the file and Email Service never reads half-written bytes.

<EodStatementPipelineDiagram initialTab="redesigned_pipeline" />

### Step 1: Lock-Protected Cronjob Trigger (Replaces Trigger Topic)
Run a cronjob every 10 minutes in Report Service wrapping batch creation, Stored Procedure execution, and `INSERT ... SELECT` of customer jobs inside **one transaction** guarded by `pg_try_advisory_xact_lock` (auto-released on commit/rollback — completely safe behind connection pools!) and `UNIQUE (trade_date)`:
- Crash or SP error rolls back cleanly — no orphan jobs, no `total_customers` column, next tick retries automatically.
- *(If an external Kafka trigger is mandatory: use a tiny consumer or Kafka Connect JDBC sink writing `INSERT INTO batch_job (trade_date, status) VALUES (?, 'PENDING') ON CONFLICT (trade_date) DO NOTHING` before ACK.)*

### Step 2: One Job Per Customer (`SKIP LOCKED` + Fencing Token)

```sql
-- Claim job inside a short transaction; render PDF OUTSIDE the transaction!
WITH next_job AS (
    SELECT id
    FROM customer_task
    WHERE status = 'PENDING'
      AND next_run_at <= now()
    ORDER BY created_at
    LIMIT 1
    FOR UPDATE SKIP LOCKED
)
UPDATE customer_task t
SET status = 'PROCESSING',
    locked_by = :token,            -- unique UUID per claim!
    attempts = t.attempts + 1,
    heartbeat_at = now()
FROM next_job
WHERE t.id = next_job.id
RETURNING t.id, t.batch_id, t.customer_id, t.member_code, t.attempts;
```

Once **all** sub-account PDFs for that customer are atomically moved into place, mark `PDF_DONE` and insert the `email` row in **one single transaction** (completely eliminating DW3!):

```sql
BEGIN;

UPDATE customer_task
SET status = 'PDF_DONE', locked_by = NULL, finished_at = now()
WHERE id = :id
  AND status = 'PROCESSING'
  AND locked_by = :token;
-- If 0 rows updated: lease was reclaimed by reaper -> ROLLBACK & discard!

INSERT INTO email (customer_task_id, batch_id, member_code, attachments, status, attempts, next_run_at)
VALUES (:id, :batch_id, :member_code, :file_paths, 'NOT_SENT', 0, now())
ON CONFLICT (customer_task_id) DO NOTHING;

COMMIT;
```

*(For huge "whale" customers with massive daily transactions: parallelize sub-account rendering inside that single job and dedicate 1 priority worker that picks whale jobs first, falling back to normal jobs when idle.)*

### Step 3: Heartbeat, 30-Second Reaper & Email Service Fixes
A side thread updates `heartbeat_at` every **30 seconds**. Every **30 seconds**, a reaper reclaims stalled jobs older than **90 seconds**:

```sql
UPDATE customer_task
SET status = CASE WHEN attempts < :max_attempts THEN 'PENDING' ELSE 'FAILED' END,
    last_error = CASE WHEN attempts >= :max_attempts
                      THEN 'Worker lost heartbeat; max retries exhausted' ELSE last_error END,
    locked_by = NULL,
    next_run_at = now()
WHERE status = 'PROCESSING'
  AND heartbeat_at < now() - INTERVAL '90 seconds';
```

- **No separate DLT topic needed:** Terminal `FAILED` rows *are* the dead-letter queue with `last_error`. Manual retry resets `FAILED` rows to `PENDING`/`NOT_SENT` and `attempts = 0` — safe even if clicked twice.
- **Batch completion via `NOT EXISTS`:** Zero counter tables to drift!
- **Email Service fixes:** Add `locked_by` + `heartbeat_at` + backoff retries for `SENDING`, **remove the latest-date filter** (claim solely by `status` + `next_run_at`), and commit `SENT` immediately after **each** email. Email delivery remains **at-least-once** (narrow crash window between SMTP handoff and `COMMIT` — preferable to silently dropping a financial statement).

### Before vs. After Summary

| Old Bug | Redesign Fix |
| :--- | :--- |
| Drifting counters, 2-of-3 PDF email | Dropped counters + worker topic; 1 job = 1 customer + `locked_by` fencing token |
| Stuck `PENDING` / `PROCESSING` (DW1/DW2) | DB is source of truth; 30s heartbeat + 90s reaper reclaims stale leases |
| Unrecoverable batch / SP failures (DW4) | Advisory lock + 1 TX (`batch + SP + jobs`); rollback cleanly retries |
| `READY_FOR_EMAIL` with `email_id = NULL` (DW3) | `INSERT INTO email` inside same TX as `PDF_DONE` |
| Stuck `SENDING`, no email retry, old dates skipped | Heartbeat, backoff, `NOT_SENT` claim across **all dates** |
| Missing retry cap & DLT | `max_attempts` + `FAILED` rows act as queryable DLQ |

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Distributed Batch & Dual-Write Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Hunt Every Dual-Write Seam:** Mark every boundary crossing two systems (DB + Kafka, DB + disk, DB + SMTP) without a shared atomic transaction.
2. **Match Job Granularity to Business Atomicity:** Never split below the business unit of success (customer email) unless worker capacity actually demands it — fan-in counters are self-inflicted complexity.
3. **Separate Events from Jobs:** Use `PostgreSQL + SKIP LOCKED` + heartbeat/reaper for stateful background jobs with individual retry/lease lifecycles.
4. **Be Honest About the Irreducible Side Effect:** PDF writes are idempotent via `.tmp` atomic rename; **SMTP is non-idempotent**, so commit `SENT` immediately per email and declare **at-least-once** semantics explicitly.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We put `if (status == COMPLETED) return;` before incrementing the counter — why did our email still send with 2 of 3 PDFs?"
* **Junior/Mid Answer:** *"Maybe Kafka delivered out of order, so we should enable exactly-once semantics."*
* **Principal Rebuttal:** *"An application-level `SELECT` check-then-act is not atomic under `READ COMMITTED`. During a rebalance, Worker 2 reads stale `PROCESSING` before Worker 1 commits, both update the row to `COMPLETED`, and both execute `completed + 1`. Replace read-then-write with a single conditional `UPDATE ... WHERE id = :id AND status = 'PROCESSING' AND locked_by = :token` and gate subsequent work on `rowsAffected == 1`."*

#### Trap 2: "To maximize throughput, shouldn't we push every sub-account to Kafka so all sub-accounts render in parallel?"
* **Junior/Mid Answer:** *"Yes, finer granularity gives more parallelism and decouples services via Kafka."*
* **Principal Rebuttal:** *"With 3 worker threads, splitting by sub-account yields zero extra concurrency — only 3 files render at once regardless! Meanwhile it introduces dual-write dispatch bugs, Kafka rebalance storms (`max.poll.records=1` smell), and fragile 3-tier fan-in counters. Make **1 job = 1 customer** (and parallelize sub-accounts *in memory* only for whale customers)."*

#### Trap 3: "If a worker stalls for 2 minutes, the reaper reassigns the job — what prevents the old worker from overwriting the new worker's completion?"
* **Junior/Mid Answer:** *"Check `status = 'PROCESSING'` before updating."*
* **Principal Rebuttal:** *"Insufficient! The *new* worker also moved the job back to `PROCESSING`. You need a **fencing token (`locked_by = UUID`)** generated on every claim. The old worker's commit runs `WHERE id = :id AND status = 'PROCESSING' AND locked_by = :old_token`, hits **0 rows**, rolls back, and discards its stale result."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Job Orchestration** | "Put Kafka between every microservice stage." | "Use `PostgreSQL + SKIP LOCKED` for stateful jobs (no dual writes); reserve Kafka for fan-out event streams." |
| **Multi-instance Cron** | "Run cron on one dedicated pod." | "Run on all pods guarded by `pg_try_advisory_xact_lock` + `UNIQUE (trade_date)` inside one transaction." |
| **Batch Completion** | "Track `completed + failed >= total` counters." | "Eliminate counters entirely — check `NOT EXISTS` for non-terminal rows during the reaper pass." |
| **Dead-Letter Handling** | "Create a separate Kafka DLT topic." | "Terminal `FAILED` rows with `last_error` in PostgreSQL are directly queryable, joinable, and safely retryable." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Long-Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Dead Letter Queue (DLQ) Pattern](/technical-knowledge/system-design/dead-letter-queue)
- [Kafka vs. RabbitMQ & Work Queues](/technical-knowledge/kafka/core/kafka-vs-rabbitmq)
- [System Design Knowledge Base](/system-design)
