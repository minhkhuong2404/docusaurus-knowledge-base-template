---
id: temporal-durable-execution
title: "Temporal & Durable Execution in System Design Interviews"
sidebar_label: "Temporal & Durable Execution"
description: "Deep dive into Temporal durable execution for system design interviews — Workflows vs Activities, Event History, deterministic replay, idempotency, Signals, durable timers, Task Queues, Sticky Execution, Continue-As-New, workflow versioning, and Saga orchestration."
tags: [system-design, temporal, durable-execution, distributed-workflows, saga, event-sourcing, microservices, interview-prep]
---

import TemporalDurableExecutionDiagram from '@site/src/components/TemporalDurableExecutionDiagram';

# Temporal & Durable Execution in System Design Interviews

> **Reference & Curated Breakdown:** Synthesized and expanded to Senior/Principal depth from *Hello Interview*'s system design breakdown: [**Temporal In System Design Interviews**](https://www.youtube.com/watch?v=xKgx4XykUp0).

Whenever a system design interview asks you to build a **multi-step distributed business process** — such as an e-commerce checkout flow, loan underwriting pipeline, ride-matching dispatch, flight booking Saga, or subscription billing engine — naïve combinations of HTTP calls, Kafka topics, and database cron pollers quickly collapse under partial failures.

**Temporal** solves this problem through **Durable Execution**: you write normal sequential or asynchronous orchestration code (`async/await`, loops, `try/catch`, timers), and Temporal guarantees that every execution step survives worker crashes, network partitions, OOMKills, deployments, and multi-month waits **without losing local variable state or repeating committed side effects**.

---

## 1. Why Durable Execution Exists (The Multi-Step Failure Problem)

Consider a canonical 4-step order fulfillment workflow:

1. `chargeCard(orderId, amount)` via Stripe
2. `reserveInventory(orderId, items)` via Warehouse service
3. Wait up to **7 days** for carrier webhook `packageDelivered` (or escalate/refund)
4. `releaseSellerPayout(orderId)` to merchant ledger

Without a durable execution engine, engineers typically reach for one of two fragile approaches:

- **Ad-hoc Synchronous Orchestration:** If the checkout service dies between Step 1 (`chargeCard` succeeded) and Step 2 (`reserveInventory`), the customer has been charged, local RAM state (`receiptId`) is gone, and a retry risks **double-charging the credit card**.
- **Hand-Rolled Database State Machine + Cron Poller + Kafka:** You create `orders_workflow_state`, `scheduled_jobs`, and retry backoff tables across multiple services, build polling cron daemons, debug `FOR UPDATE SKIP LOCKED` lock contention, lose end-to-end stack trace visibility, and spend weeks rebuilding infrastructure primitives instead of product logic.

**Temporal eliminates that plumbing** by backing normal application control flow with an immutable, database-persisted **Event History** log.

---

## 2. Under-the-Hood: Temporal Server Architecture

Temporal separates **durable state coordination** (Temporal Server Cluster) from **user business execution** (external stateless Workers inside your Kubernetes cluster). Notice that **Temporal Server never runs your business code** — workers pull tasks outward over gRPC long-polling.

<TemporalDurableExecutionDiagram initialTab="architecture" />

### The 4 Server Services & Backing Stores

| Component | Scaling & State Model | Core Internal Responsibility |
|---|---|---|
| **Frontend Service** | Stateless, horizontal | gRPC/HTTP2 gateway performing auth, namespace routing, rate limiting, and rejecting oversize payloads (> 2 MB). Uses consistent hashing on `(NamespaceID, WorkflowID)` to route requests to the owning History Shard. |
| **History Service** | Sharded (4k–16k shards), Single-Writer | Brain of the engine. Each Workflow Execution maps deterministically to **one History Shard**. Executes atomic transactions updating **Mutable State** and appending to **Event History**, plus drives **Transfer Queues** (task dispatch) and **Timer Queues** (durable sleeps). |
| **Matching Service** | Partitioned Task Queues | Brokers pending **Workflow Tasks**, **Activity Tasks**, and worker-private **Sticky Queues** between History Service and long-polling Workers. Eliminates database polling storms from application fleets. |
| **Worker Service (Internal)** | Background system workers | Runs internal Temporal maintenance workflows such as system archival, replication tasks, and child deletion cleanup. |
| **Persistence & Visibility** | PostgreSQL / MySQL / Cassandra + OpenSearch | Persistence stores shards, mutable state, and append-only `history_events` (optimistic locking via shard `range_id` prevents split-brain). Visibility (OpenSearch or SQL Advanced Visibility) indexes `WorkflowID`, execution status, and custom search attributes (`OrderId`, `CustomerTier`). |

---

## 3. Workflows vs. Activities: Strict Separation of Concerns

To make arbitrary code crash-proof, Temporal enforces a strict boundary between **orchestration logic** (**Workflows**) and **side-effecting external I/O** (**Activities**):

1. **Workflow (Pure Deterministic Orchestrator):**
   - Coordinates *what* steps happen, in *what* order, retry handling, compensation branches, and waits.
   - **Forbidden:** Direct HTTP calls, SQL queries, reading disk files, `System.currentTimeMillis()`, `Math.random()`, reading non-constant environment variables, or spawning unmanaged OS threads.
2. **Activity (Idempotent Side-Effect Executor):**
   - Performs actual side effects: charging Stripe, mutating Postgres, calling LLMs, sending emails.
   - Runs as normal code with **no determinism restrictions** — it can use wall-clock time, threads, and network sockets freely.
   - Temporal automatically intercepts Activity return values and records them into Event History so the Activity does not re-run during Workflow crash replay.

### The 4 Critical Activity Timeouts

Failing to configure timeouts correctly is one of the fastest ways to burn down a production Temporal cluster (or miss a Senior interview rubric):

- **`ScheduleToStartTimeout`**: Max time an Activity waits in the Task Queue before *some* Worker picks it up. Keep tight or alert on it to detect Worker fleet saturation or dead workers.
- **`StartToCloseTimeout` (MANDATORY)**: Max time for a *single Activity execution attempt* once picked up by a Worker. If a Worker pod gets `SIGKILL`ed mid-HTTP call, Temporal detects failure cleanly only after this timeout expires and triggers a retry.
- **`ScheduleToCloseTimeout`**: Total wall-clock budget across **all** retry attempts + queue wait time combined. Caps worst-case tail SLA (e.g., fail and compensate after 30 minutes of backoff retries).
- **`HeartbeatTimeout`**: Required for long-running Activities (e.g., transcoding a 10 GB video for 40 minutes). Instead of setting a blind 1-hour `StartToCloseTimeout` (which delays failure detection by 1 hour if the worker crashes after 5 seconds), set `HeartbeatTimeout = 30s` and call `Activity.getExecutionContext().heartbeat(progressOffset)` inside your loop. On retry, the new Worker resumes directly from the last committed `progressOffset`.

---

## 4. Crash Recovery, Event History & Deterministic Replay

Unlike VM checkpointing (which snapshots gigabytes of process heap), Temporal uses **Event Sourcing** paired with **Deterministic Replay**.

<TemporalDurableExecutionDiagram initialTab="replay" />

### How Crash Recovery Works Step-by-Step

1. Every transition in a workflow appends an immutable event (`WorkflowExecutionStarted`, `ActivityTaskScheduled`, `ActivityTaskCompleted`, `TimerStarted`, `WorkflowExecutionSignaled`) into Temporal Persistence.
2. Suppose **Worker A** calls `chargeCard()` (receiving receipt `TXN_991`, durably written to Event #6), and then **crashes immediately with OOMKilled** before calling `reserveInventory()`.
3. Matching Service dispatches the next Workflow Task to healthy **Worker B**, which fetches the **Event History** (`#1..#8`).
4. **Worker B re-executes the Workflow function from Line 1** inside Temporal's replay engine:
   - When execution reaches `chargeCard()`, the SDK sees **Event #4 / #6** already exists in History, **does NOT invoke Stripe**, and immediately returns cached `"TXN_991"` to reconstruct the local variable `receipt`.
   - When execution reaches `reserveInventory()`, there is no matching completion event in History, so Replay stops and dispatches the real Activity.

### Strict Determinism Rules Inside Workflow Code

Because replay re-runs your Workflow code *days or weeks later*, taking a different code branch (`if / else`) during replay triggers a **`NonDeterministicException`** and stalls the workflow until fixed:

| Non-Deterministic Operation (FORBIDDEN in Workflow) | Temporal Deterministic Replacement (SAFE) | Why It Matters on Replay |
|---|---|---|
| `System.currentTimeMillis()` / `Instant.now()` | `Workflow.currentTimeMillis()` | Replay injects the exact original server event timestamp recorded in History. |
| `UUID.randomUUID()` / `Math.random()` | `Workflow.randomUUID()` / `Workflow.newRandom()` | Uses deterministic PRNG seeded and persisted in History (`MarkerRecorded`). |
| Calling Stripe / DB directly inside Workflow | Encapsulate inside an `@ActivityMethod` or `Workflow.sideEffect()` | Direct I/O would re-execute on every crash replay and violate single execution. |
| Iterating unordered `HashMap` / `HashSet` to schedule Activities | Sort keys or use `LinkedHashMap` / `TreeMap` | Hash seed randomization across JVM restarts reverses command ordering vs History. |
| `Thread.sleep(86_400_000L)` | `Workflow.sleep(Duration.ofDays(1))` | Records a durable server timer instead of blocking an OS thread and losing state on crash. |

---

## 5. Signals, Queries, Updates & Durable Timers

Long-running workflows frequently pause for **days, weeks, or months** waiting on humans, bank settlements, or delivery webhooks.

- **Durable Timers (`Workflow.sleep`, `Workflow.await(timeout, condition)`):** History Service stores the timer fire timestamp in its Persistence **Timer Queue** and **evicts the workflow from Worker RAM**. Millions of workflows can sleep concurrently for 90 days while consuming **zero worker CPU or pinned threads**.
- **Signals (`@SignalMethod`):** Asynchronous fire-and-forget messages sent into a running workflow (e.g., carrier webhook confirming package delivery, or manager approving a loan). Temporal appends `WorkflowExecutionSignaled` to History and immediately schedules a Workflow Task to resume execution.
- **Queries (`@QueryMethod`):** Synchronous read-only inspection of current workflow state (`OrderStatus.AWAITING_DELIVERY`) replayed without appending History events.
- **Updates (`@UpdateMethod`):** Synchronous request-response state mutation with optional validation before acceptance (avoids polling after sending a Signal).

---

## 6. Task Queues & Sticky Execution Optimization

A frequent Senior interview follow-up is: *"If Temporal replays the entire Event History from Event #1 on every single step, doesn't a workflow with 5,000 events burn huge CPU and hammer the persistence database repeatedly?"*

Temporal solves this with **Sticky Execution** backed by an in-memory Worker LRU Cache.

<TemporalDurableExecutionDiagram initialTab="sticky" />

### How Sticky Execution Achieves O(1) Step Resume

1. When **Worker 1** finishes a Workflow Task, it keeps the suspended workflow coroutine/stack and hydrated state inside its **local in-memory LRU cache** (capped via `maxCachedWorkflows`).
2. Worker 1 responds to History Service with a **worker-specific Sticky Task Queue name** (e.g., `sticky-worker-1-uuid`).
3. When the next Activity result or Signal arrives, History Service schedules the next Workflow Task onto that **Sticky Queue** with a short **`StickyScheduleToStartTimeout` (default: 5 seconds)**.
4. Worker 1 receives **only the delta events** added since its cached checkpoint and resumes execution immediately in memory without re-fetching History or replaying Events `#1..N`.
5. **Graceful Fault Fallback:** If Worker 1 died, restarted, or evicted the workflow due to RAM pressure, the 5-second sticky timeout expires cleanly; History Service moves the task back onto the **shared Normal Task Queue**, and any healthy Worker pulls the full history and cold-replays seamlessly.

---

## 7. Production Code: Order Fulfillment Saga in Java 21 Temporal SDK

Below is production-structured **Java 21** Temporal SDK code showing bounded Retry policies, explicit timeouts, deterministic idempotency keys (`workflowId + activityId`), `Saga` compensating rollbacks, and `Workflow.await` + Signal handling:

```java
import io.temporal.activity.ActivityInterface;
import io.temporal.activity.ActivityMethod;
import io.temporal.activity.ActivityOptions;
import io.temporal.common.RetryOptions;
import io.temporal.workflow.Saga;
import io.temporal.workflow.SignalMethod;
import io.temporal.workflow.Workflow;
import io.temporal.workflow.WorkflowInterface;
import io.temporal.workflow.WorkflowMethod;
import java.time.Duration;

public final class OrderFulfillmentSpec {

  public record OrderRequest(String orderId, String sku, long amountCents) {}
  public record OrderResult(String orderId, String status, String paymentTxId) {}

  @WorkflowInterface
  public interface OrderFulfillmentWorkflow {
    @WorkflowMethod
    OrderResult processOrder(OrderRequest request);

    @SignalMethod
    void confirmDelivery(String carrierTrackingId);
  }

  @ActivityInterface
  public interface FulfillmentActivities {
    @ActivityMethod
    String chargeCard(String idempotencyKey, long amountCents);

    @ActivityMethod
    void refundCard(String idempotencyKey, String paymentTxId);

    @ActivityMethod
    String reserveInventory(String orderId, String sku);

    @ActivityMethod
    void releaseInventory(String orderId, String sku);
  }

  public static class OrderFulfillmentWorkflowImpl implements OrderFulfillmentWorkflow {
    private boolean delivered = false;
    private String trackingId;

    // Strict timeouts + bounded backoff retry; Non-retryable business failures exit immediately
    private final FulfillmentActivities activities = Workflow.newActivityStub(
        FulfillmentActivities.class,
        ActivityOptions.newBuilder()
            .setStartToCloseTimeout(Duration.ofSeconds(15))
            .setScheduleToCloseTimeout(Duration.ofMinutes(10))
            .setRetryOptions(RetryOptions.newBuilder()
                .setInitialInterval(Duration.ofSeconds(2))
                .setBackoffCoefficient(2.0)
                .setMaximumInterval(Duration.ofSeconds(60))
                .setMaximumAttempts(5)
                .setDoNotRetry("InsufficientFundsException", "FraudBlockedException")
                .build())
            .build());

    @Override
    public void confirmDelivery(String carrierTrackingId) {
      this.delivered = true;
      this.trackingId = carrierTrackingId;
    }

    @Override
    public OrderResult processOrder(OrderRequest request) {
      // Saga orchestrator guarantees LIFO compensating rollbacks on downstream failures
      Saga saga = new Saga(new Saga.Options.Builder().setParallelCompensation(false).build());
      String paymentKey = Workflow.getInfo().getWorkflowId() + "-charge";
      String refundKey = Workflow.getInfo().getWorkflowId() + "-refund";

      try {
        String paymentTxId = activities.chargeCard(paymentKey, request.amountCents());
        // Register compensation ONLY after chargeCard succeeds durably
        saga.addCompensation(activities::refundCard, refundKey, paymentTxId);

        activities.reserveInventory(request.orderId(), request.sku());
        saga.addCompensation(activities::releaseInventory, request.orderId(), request.sku());

        // Durable wait: consumes 0 worker threads while waiting up to 7 days for carrier Signal
        boolean receivedInTime = Workflow.await(Duration.ofDays(7), () -> delivered);
        if (!receivedInTime) {
          saga.compensate();
          return new OrderResult(request.orderId(), "TIMED_OUT_REFUNDED", paymentTxId);
        }

        return new OrderResult(request.orderId(), "DELIVERED:" + trackingId, paymentTxId);
      } catch (Exception ex) {
        saga.compensate();
        throw ex;
      }
    }
  }
}
```

> **Notice:** `Workflow.getInfo().getWorkflowId() + "-charge"` is 100% deterministic across worker crashes and retries, allowing Stripe/Postgres to enforce end-to-end idempotency even if a Worker dies right after receiving an HTTP `200 OK` from Stripe before reporting completion back to Temporal.

---

## 8. Production Gotchas & Day-2 Operations

1. **Event History Cap (51,200 Events / 50 MB) & `Continue-As-New`:**
   - Unbounded looping workflows (e.g., hourly subscription renewals for 10 years, or polling IoT fleets) will hit Temporal's hard safety ceiling (`51,200` events or `50 MB`).
   - **Fix:** Inspect `Workflow.getInfo().isContinueAsNewSuggested()` or track iteration counts (~1,000 events) and call `Workflow.continueAsNew(nextArgs)`. Temporal atomically closes the current RunID, starts a clean Event History (`RunID_2`) carrying forward only summary state, and preserves the exact same `WorkflowID`.
2. **Safe Workflow Code Deployment (Deterministic Versioning):**
   - Deploying breaking control-flow edits (adding/removing an Activity call before an existing wait point) crashes live in-flight workflows during cold replay (`NonDeterministicException`).
   - **Fixes:**
     - **Code-level patching:** Guard changes with `Workflow.getVersion("add-fraud-check-v2", Workflow.DEFAULT_VERSION, 1)` — old histories replay `DEFAULT_VERSION`, new histories record `MarkerRecorded` and follow version `1`.
     - **Worker Versioning (Build IDs / Deployment Versions):** Pin older active Workflow runs to Build ID `v1.4` worker pods while routing newly started runs to `v1.5` worker pods until `v1.4` drains cleanly to zero.
3. **2 MB Payload Limit (Claim-Check Pattern):**
   - Temporal Server rejects single Event payloads over **2 MB** (and whole transactions above ~4 MB) to protect Persistence storage and network latency. Never pass raw PDFs, 50k-row SQL dumps, or ML tensors through Workflow/Activity arguments.
   - **Fix:** Upload large blobs to S3/GCS, pass only the URI + SHA-256 digest (`s3://bucket/batch-881.parquet`), and optionally enforce compression/encryption via a custom SDK **`PayloadCodec` / `DataConverter`**.
4. **End-to-End Idempotency at External Boundaries:**
   - Temporal guarantees *"effectively-once execution"* inside its own workflow history, **not magically at external APIs**. If `chargeCard` commits a debit in Stripe and the Worker crashes 2 milliseconds before reporting `ActivityTaskCompleted` back to Temporal History Service, Temporal retries the Activity after `StartToCloseTimeout` expires!
   - **Mandatory Invariant:** Every mutating Activity **must** forward a deterministic Idempotency Key (`WorkflowID + ActivityID` or `WorkflowID + attemptKey` depending on semantics) to Stripe/Postgres `ON CONFLICT DO NOTHING`.

---

## 9. Architectural Trade-Off Matrix

| Dimension | Temporal (Durable Execution) | Kafka + Choreographed Consumers | AWS Step Functions (Standard) | Custom Postgres State Machine + Cron |
|---|---|---|---|---|
| **Programming Model** | Imperative code (Java/Go/TS/Python) | Event handlers scattered across repos | JSON / YAML ASL DSL | SQL tables + imperative poller loops |
| **Multi-Step Failure Recovery** | Automatic deterministic replay + Saga LIFO | Manual DLQ, replay scripts, hard cross-service state | Managed state graph retries | Manual lease recovery + stale lock reaper |
| **Long Waits (Days/Months)** | Zero threads pinned (Persistence Timer Queue) | Needs external scheduler DB (Kafka lacks arbitrary 30d timers) | Up to 1 year (wait tokens / callbacks) | Polling table scans + index bloat over time |
| **Centralized Observability** | Built-in Web UI + Event History timeline | Requires distributed trace correlation across topics | Built-in AWS console execution graph | Custom SQL queries / admin tooling |
| **Operational / Cost Profile** | Run Server + Persistence + Visibility (or Temporal Cloud) | Existing Kafka cluster; high streaming throughput | Zero ops; **expensive per state transition** at high volume | Uses existing DB; hits CPU/IOPS ceiling first |
| **Best Fit** | Order checkouts, loans, AI agent pipelines, provisioning, Sagas (3–20+ steps) | High-throughput pub/sub fan-out (>100k msg/s) with loose coupling | Simple AWS Lambda orchestration at low/moderate volume | 1–2 tiny background jobs before introducing infra |

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Temporal & Durable Execution Interviews

### 1. The 60-Second Senior Framing Strategy

When an interviewer introduces a multi-step orchestration problem (checkout, trip booking, KYC verification, payout settlement), frame your proposal deliberately rather than name-dropping a buzzword:

1. **Anchor on the Physical Invariant:** State upfront that partial failures between Step $A$ and Step $B$ create **zombie state and double-execution hazards**, so every step transition requires an atomic, durable state transition before executing the next side effect.
2. **Explain *Why* Temporal Fits Better Than Ad-Hoc Plumbing:** *"We could hand-roll a Postgres workflow table with `FOR UPDATE SKIP LOCKED` pollers, retry backoff columns, and cron timers — or adopt a Durable Execution engine like Temporal, which decouples stateful History Shards from stateless Workers and lets us write resilient Sagas cleanly in code."*
3. **Capacity & Shard Math:** Estimate peak workflows/sec $\times$ average steps/workflow (state transitions/sec) and size History Shards accordingly (e.g., at 5,000 state transitions/sec with ~100–200 transitions/sec comfortable write throughput per DB-backed shard, provision **4,096 or 16,384 static shards** up front because shard count in Temporal cannot be changed on the fly without cluster migration).
4. **Proactive Failure & Day-2 Boundaries:** Immediately call out the four invariants you will enforce: `StartToCloseTimeout` + `HeartbeatTimeout`, deterministic Activity Idempotency Keys against external APIs, `Continue-As-New` below 51,200 events, and Build ID / `Workflow.getVersion` safe rollouts.

---

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We already use Kafka everywhere — why not just emit Kafka events between services instead of adding Temporal?"
* **Junior/Mid Answer:** *"Temporal has a nice UI and retries automatically, so it's easier than Kafka."*
* **Principal Rebuttal:** *"Kafka is an append-only event stream, not a workflow state machine. In 5-step choreography over Kafka, **no single component owns global workflow state**: answering 'why is Order #991 stuck?' requires stitching logs across 5 topics, implementing 7-day delayed timers requires building a secondary scheduler database anyway, and orchestrating LIFO compensating transactions when Step 4 fails causes cyclic event dependencies. I use Kafka for high-throughput decoupled pub/sub streaming, and Temporal when a bounded business process requires explicit multi-step state, branching, timeouts, and compensation."*

#### Trap 2: "If Worker B replays the workflow code from Line 1 after Worker A crashes, won't it charge the customer's credit card a second time?"
* **Junior/Mid Answer:** *"No, Temporal handles it automatically and skips lines it already ran."*
* **Principal Rebuttal:** *"Let's trace the exact boundary: If Worker A **completed** `chargeCard()`, History Service durably recorded `ActivityTaskCompleted(TXN_991)` in Event History. During Worker B's replay, the SDK matches the Activity command against History Event #6, short-circuits without hitting the network, and injects `TXN_991` directly back into local RAM. **However**, there is still a razor-thin crash window: if Stripe already processed the charge and Worker A died **before** sending completion back to Temporal, Temporal assumes the attempt failed once `StartToCloseTimeout` expires and retries the Activity on Worker B. That is why every mutating Activity **must pass a deterministic Idempotency Key** (`WorkflowID + '-charge'`) so Stripe dedupes the retry safely."*

#### Trap 3: "Your subscription workflow sleeps for 30 days. What happens if your team deploys breaking workflow code changes during those 30 days?"
* **Junior/Mid Answer:** *"We just deploy the new code and Temporal will run the updated version automatically."*
* **Principal Rebuttal:** *"Deploying breaking control-flow changes blindly to running Workers causes **`NonDeterministicException`** on replay and freezes in-flight executions! When Worker B wakes a 30-day-old workflow, it replays Events `#1..#k` against the new binary; if the new code issues Activity B where History recorded Timer A, command validation fails. In production, we handle this cleanly in two ways: either guard the branch inline via `Workflow.getVersion()` so historical runs replay the legacy branch while new runs record a version marker, or use **Worker Versioning (Build IDs)** so `v1` Workers drain existing 30-day runs while `v2` Workers handle newly started executions."*

#### Trap 4: "Won't replaying 10,000 events from Postgres on every workflow step destroy database IOPS and Worker CPU?"
* **Junior/Mid Answer:** *"Yes, maybe we should keep workflows super short or cache the DB queries."*
* **Principal Rebuttal:** *"Temporal mitigates this at two layers. First, on the hot path, **Sticky Execution** pins subsequent tasks of an active workflow to the originating Worker's private Sticky Queue for up to 5 seconds; that Worker already holds the workflow coroutine and state in its LRU cache and receives **only incremental delta events**, avoiding cold DB reads and full replay. Second, for genuinely unbounded loops (IoT heartbeats, multi-year billing), we never allow History to grow to 50,000 events — we call **`Continue-As-New`** periodically to compact state into a fresh RunID with an empty Event History."*

#### Trap 5: "Why not use a local Workflow variable `Date.now()` or `UUID.randomUUID()` right inside the Workflow function so you don't need an Activity?"
* **Junior/Mid Answer:** *"Those are fast in-memory calls so they won't slow down the workflow."*
* **Principal Rebuttal:** *"Speed isn't the constraint — **replay determinism is**. On crash recovery tomorrow, `Date.now()` and `UUID.randomUUID()` return different values than they did yesterday, which can flip a downstream `if (expired)` check or change an Activity input signature, breaking replay invariants against recorded History. Any source of wall-clock time, entropy, or I/O must go through `Workflow.currentTimeMillis()`, `Workflow.randomUUID()`, or an Activity / `Workflow.sideEffect()`, whose exact output gets persisted in Event History."*

---

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
|---|---|---|
| **Multi-Step Reliability** | *"We'll put messages in SQS/Kafka between services and add retry queues."* | Evaluates Choreography vs Orchestration trade-offs; introduces Durable Execution to keep control flow readable while preventing split state and polling taxes. |
| **Crash Recovery** | *"Temporal saves a snapshot of RAM to the database after every line."* | Explains Event Sourcing + append-only **Event History** and **Deterministic Replay** intercepting completed Activities to hydrate local stack variables. |
| **Worker Scaling & Latency** | *"Any worker picks up from the queue and replays from start every time."* | Explains **Sticky Execution** (`StickyScheduleToStartTimeout = 5s`, worker LRU cache passing delta events) + graceful normal-queue fallback on crash. |
| **Timeouts & Hung Jobs** | *"Set a 1-hour timeout on the activity so big jobs finish."* | Separates `ScheduleToStart`, tight `StartToClose`, `ScheduleToClose`, and **`HeartbeatTimeout` with checkpoint offsets** so crashes are detected in 30s, not 1 hour. |
| **External Side Effects** | *"Temporal gives us exactly-once execution so we can call Stripe safely."* | Clarifies **effectively-once orchestration ≠ atomic external API commits**; derives deterministic Idempotency Keys (`WorkflowID + step`) for external boundaries. |
| **Long-Lived / Upgrading Code** | *"Loops can run forever and we deploy normal rolling updates."* | Calls out the **51,200-event / 50 MB cap** (`Continue-As-New`), 2 MB Claim-Check pattern, and `Workflow.getVersion()` / Worker Build IDs to avoid `NonDeterministicException`. |

---

## 🔗 Related Knowledge & Canonical Deep Dives

> Cross-references across overlapping system design, internals, and interview guides so shared concepts remain single-source-of-truth:

- [Database Patterns for Microservices](/technical-knowledge/database/database-patterns-microservices)
- [Data-Driven vs Event-Driven Architecture: Deep Dive & Decision Framework](/technical-knowledge/system-design/data-driven-vs-event-driven)
- [Distributed Transactions: 2PC vs. Saga Pattern](/technical-knowledge/system-design/distributed-transactions)
- [Managing Long-Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Saga Pattern (Distributed Workflows)](/technical-knowledge/system-design/saga-pattern)
- [Two-Phase Commit (2PC) & Three-Phase Commit (3PC)](/technical-knowledge/system-design/two-phase-commit)
