---
id: robinhood
title: Design a Stock Trading Platform Like Robinhood
sidebar_label: 26. Robinhood (Stock Trading)
description: Staff-level system design breakdown for a low-latency stock trading platform with double-entry ledgers, LMAX Disruptor order matching, FIX protocol routing, and conflated real-time market data streaming.
tags: [system-design, problem-breakdowns, handling-contention, double-entry-ledger, lmax-disruptor, fix-protocol, real-time-updates]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Stock Trading Platform Like Robinhood

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Dealing with Contention', href: '/technical-knowledge/system-design/handling-contention' },
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['Robinhood', 'Coinbase', 'Stripe', 'Citadel', 'Interactive Brokers']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Stock Trading Platform Like Robinhood?]
A modern retail stock brokerage (such as Robinhood, Charles Schwab, or Interactive Brokers) enables millions of users to view live market quotes, manage cash and equity positions, and execute Market and Limit orders in real time. Under the hood, it marries ultra-low-latency pre-trade risk enforcement, deterministic Financial Information eXchange (FIX) protocol execution routing to Market Makers, and an immutable **double-entry financial ledger**.
:::

### Functional Requirements

**Core Requirements**
1. **Place & Cancel Orders:** Users place **Market Orders** (execute immediately at best available price) and **Limit Orders** (execute only at a specified price or better) and can cancel open resting orders prior to fill.
2. **Pre-Trade Risk & Buying Power Enforcement:** Validate available cash, margin buying power, and SEC Pattern Day Trader (PDT) constraints atomically before accepting any order.
3. **Order Execution & FIX Routing:** Route validated retail orders to external Market Makers (e.g., Citadel Securities, Virtu) or internal matching engines over persistent FIX protocol sessions and ingest execution reports.
4. **Double-Entry Financial Ledger & Settlement:** Record cash holds, fills, partial fills, and stock position updates in an immutable, penny-accurate double-entry ledger.
5. **Real-Time Market Data Streaming:** Stream live stock quotes (bid, ask, last price, candlestick updates) and order status notifications to millions of mobile clients.

**Below the Line (Out of Scope)**
- Complex multi-leg options Greeks pricing and automated margin-call liquidation auctions
- KYC/AML identity verification, bank ACH/wire onboarding, and fractional dividend reinvestment (DRIP)
- End-of-year tax-lot accounting (FIFO/LIFO) and 1099-B document generation

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers define a retail stock trading platform?"
  hint="Think about market-open burst contention, strict double-spend prevention, exchange quote firehose volume, and regulatory auditability."
>
  <ul>
    <li><strong>Peak order burst:</strong> 10M orders/day concentrated around the 9:30 AM EST market open (~<strong>10,000 orders/sec peak</strong>).</li>
    <li><strong>Ultra-low latency:</strong> Pre-trade validation and FIX dispatch in <code>&lt;20 ms</code> p99; conflated quote delivery in <code>&lt;50 ms</code>.</li>
    <li><strong>Zero financial anomalies:</strong> Zero double-spends, zero phantom balances, and exact penny-level double-entry consistency.</li>
    <li><strong>High availability:</strong> <code>99.999%</code> uptime during market hours (9:30 AM – 4:00 PM EST) to avoid SEC/FINRA penalties.</li>
    <li><strong>Market quote firehose:</strong> ~500,000 raw exchange quote ticks/sec across 10,000 tickers — impossible to push raw to mobile clients.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Total registered accounts:** 25 million accounts.
- **Daily executed orders:** ~10 million orders per trading day.
- **Peak order throughput:** Market open (9:30 AM EST) and major news catalysts drive **10,000 orders/sec peak**.
- **Market data ingress:** US exchanges (SIP / direct feeds) broadcast **~500,000 quote updates/sec** across ~10,000 equity/ETF symbols.
- **5-year ledger storage:** 10M orders/day × 250 trading days/year × 5 years = **12.5 billion transactions**. At 2 postings (Debit + Credit) × 128 bytes per posting ≈ **3.2 TB** of append-only ledger data (plus indexes).

**Core Requirements**
1. **Low-Latency Order Path:** Complete idempotency verification, risk checks, buying-power hold, and FIX wire dispatch in **`&lt;20 ms` p99**.
2. **Strict Financial Correctness:** Guarantee zero lost fills, zero negative buying power under concurrent taps, and mathematical conservation of money ($\sum \text{Debits} \equiv \sum \text{Credits}$).
3. **Market-Hours High Availability:** Maintain **`99.999%` availability** during trading hours (9:30 AM – 4:00 PM EST) with deterministic failover and zero silent order drops.
4. **Regulatory Auditability:** Maintain an immutable, microsecond-ordered audit trail satisfying SEC/FINRA Consolidated Audit Trail (CAT) requirements.
5. **Bounded Mobile Bandwidth:** Conflate 500k exchange ticks/sec into smooth edge-throttled client streams without saturating cellular links or mobile UI threads.

**Below the Line (Out of Scope)**
- Microsecond hardware FPGA colocation inside exchange matching datacenters (HFT proprietary trading)
- 24/7 blockchain/crypto custody and on-chain gas settlement
- DTCC/NSCC T+1 clearinghouse net settlement batch file internals

---

## 2. The Set Up

### Planning the Approach

A brokerage platform splits cleanly into **two fundamentally different planes** with opposite consistency and fan-out profiles:
1. **The Order & Ledger Control Plane (Strong Consistency, High Contention):** Every dollar and share must be accounted for once and only once per account under strict serializability and idempotency.
2. **The Market Data Plane (High Fan-Out, Loss-Tolerant Latest-State):** Millions of clients watch the same ticker prices concurrently; older intermediate ticks are superseded immediately by newer quotes.

Never mix these two planes on the same database or messaging tier.

### System Interface & API Contracts

```http
# 1. Place stock order (Client -> Order Gateway)
POST /api/v1/orders
Authorization: Bearer <jwt_token>
Idempotency-Key: ord_77120-99120
Content-Type: application/json

{
  "account_id": "acc_88192a01",
  "symbol": "NVDA",
  "side": "BUY",
  "order_type": "LIMIT",
  "quantity": 10,
  "limit_price_cents": 12500
}
```

Order acceptance response (`201 Created` — synchronous risk hold accepted, awaiting market execution):

```json
{
  "order_id": "ord_990184",
  "status": "PENDING_ROUTE",
  "symbol": "NVDA",
  "shares": 10,
  "limit_price_cents": 12500,
  "held_amount_cents": 125000
}
```

```http
# 2. Cancel open order (Client -> Order Gateway)
DELETE /api/v1/orders/{orderId}
Authorization: Bearer <jwt_token>

# 3. Live market data stream (Mobile Client <-> WebSocket Edge Gateway)
WS /ws/v1/quotes
-> { "action": "subscribe", "symbols": ["NVDA", "AAPL", "SPY"] }
<- { "symbol": "NVDA", "bidCents": 12494, "askCents": 12496, "lastCents": 12495, "tsMicros": 1735737000125000 }
```

```text
# 4. Internal Order Router -> Market Maker (FIX 4.4 Protocol)
8=FIX.4.4|9=142|35=D|49=ROBINHOOD|56=CITADEL|34=10482|52=20270101-14:30:00.120|11=ord_990184|55=NVDA|54=1|38=10|40=2|44=125.00|10=214|
```

### Data Flow & Core Entities

1. **Order Ingress & Dedup:** Client submits `POST /api/v1/orders` with a client-generated `Idempotency-Key`. The Order Gateway checks Redis/DB to guarantee retries never create duplicate orders.
2. **Pre-Trade Risk & Hold:** The Risk Engine verifies cash/margin buying power and SEC PDT rules, then records an atomic **cash/share hold** (`buying_power -= estimated_cost`) before forwarding the order.
3. **FIX Routing & Execution:** The Order Router serializes the order into a `FIX 35=D` (NewOrderSingle) message over a dedicated leased line to the Market Maker and awaits `FIX 35=8` (ExecutionReport) fills.
4. **Settlement & Ledger Posting:** On fill (e.g., 10 shares at \$124.95 vs. \$125.00 limit), the Settlement Service commits balanced **double-entry postings** (`DEBIT` cash, `CREDIT` NVDA shares, release \$0.50 price-improvement hold) and pushes a WebSocket/push notification to the user.
5. **Market Data Streaming:** Market Data Ingestors normalize exchange feeds into Kafka partitioned by `symbol`; Edge WebSocket Gateways conflate ticks into 250 ms snapshots for mobile subscribers.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Account` | `account_id` (PK), `user_id`, `cash_balance_cents`, `buying_power_cents`, `is_day_trader` | Partitioned PostgreSQL / CockroachDB | Account metadata & cached materialized balance view |
| `StockOrder` | `order_id` (PK), `account_id`, `symbol`, `side`, `order_type`, `quantity`, `limit_price_cents`, `status`, `idempotency_key` (UNIQUE), `created_at` | Partitioned PostgreSQL / CockroachDB | Order lifecycle state machine & CAT audit log |
| `LedgerPosting` | `posting_id` (PK), `transaction_id`, `account_id`, `entry_type` (`DEBIT`/`CREDIT`), `amount_cents`, `asset_type` (`USD`/`SHARES`), `created_at` | Append-Only Partitioned PostgreSQL / CockroachDB | Immutable double-entry source of truth |
| `Position` | `(account_id, symbol)` (PK), `quantity`, `held_quantity`, `avg_cost_basis_cents` | Partitioned PostgreSQL / CockroachDB | Current settled & reserved equity holdings per account |

---

## 3. High-Level Design

Build the architecture directly around the core functional requirements, iterating from naive designs to contention-safe, low-latency production patterns.

### 1) Users Can Place & Cancel Orders with Pre-Trade Buying Power Holds

Every concurrent order request for the same account contends on the same `buying_power` pool. If a user double-taps "Buy" or fires simultaneous orders on two devices, naive read-check-write logic causes catastrophic overdrafts.

<SolutionTierAccordion
  tier="bad"
  title="Read-Check-Update Balance in Application Memory"
  summary="Fetch cash balance, check if cash >= cost in app code, then UPDATE account SET balance = balance - cost."
>
  <p><strong>Approach:</strong> The Order Service runs <code>SELECT cash_balance FROM accounts WHERE id = ?</code>, checks sufficiency in Java/Go, and executes an <code>UPDATE</code> before calling the Market Maker.</p>
  <p><strong>Challenges:</strong> Classic Time-of-Check to Time-of-Use (TOCTOU) race condition. Two concurrent requests both read <code>1,000 USD</code>, both pass the check, and both place <code>1,000 USD</code> orders — instantly creating an uncollateralized negative balance. Network timeouts also cause duplicate orders without an idempotency key.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="PostgreSQL Pessimistic Row Locking (SELECT FOR UPDATE) + Idempotency Key"
  summary="Serialize per-account order mutations inside an ACID database transaction."
>
  <p><strong>Approach:</strong> Wrap order creation in a database transaction using <code>SELECT ... FROM accounts WHERE id = ? FOR UPDATE</code> (or an atomic conditional <code>UPDATE ... WHERE buying_power &gt;= cost</code>) alongside a <code>UNIQUE (account_id, idempotency_key)</code> constraint.</p>
  <p><strong>Challenges:</strong> Works cleanly at moderate scale, but under extreme 9:30 AM bursts or active algorithmic accounts placing dozens of orders/sec, holding DB row locks across synchronous downstream calls bloats HikariCP connections and spikes p99 latency past <code>20 ms</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Partitioned In-Memory Pre-Trade Risk Engine + Durable WAL & Outbox"
  summary="Route all orders for accountId deterministically to a single-writer Risk shard, then persist via transactional outbox."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Consistent-hash requests by <code>account_id</code> to a stateful <strong>Pre-Trade Risk Engine</strong> shard (using an in-memory single-writer event loop / LMAX Disruptor pattern backed by synchronous Raft or WAL replication). Each shard evaluates buying power, PDT limits, and position holds in <strong>sub-millisecond memory</strong> with zero DB lock contention, reserves the hold atomically, writes the <code>PENDING_ROUTE</code> order + hold posting durably, and hands off to the FIX Order Router.</p>
  <p><strong>Challenges:</strong> Requires careful shard failover (rehydrating in-memory account holds from the WAL/ledger on node crash) and fencing stale leaders so two nodes never validate the same account simultaneously.</p>
</SolutionTierAccordion>

### 2) Orders Are Routed via FIX Protocol & Settled in an Immutable Double-Entry Ledger

<SolutionTierAccordion
  tier="bad"
  title="Single Mutable Balance Column Updated on Execution"
  summary="Overwrite account.cash_balance directly whenever a trade fills or cancels."
>
  <p><strong>Approach:</strong> On fill, execute <code>UPDATE account SET cash_balance = cash_balance - fill_cost</code> and <code>UPDATE position SET shares = shares + qty</code>.</p>
  <p><strong>Challenges:</strong> Overwriting a scalar column destroys history. A retry bug, partial-fill edge case, or race during cancel-vs-fill leaves zero forensic evidence of where money went — violating SEC/FINRA accounting rules and making reconciliation impossible.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Persistent FIX Session Gateway + Immutable Double-Entry Ledger Settlement"
  summary="Pair sequenced FIX 4.4 routing with balanced DEBIT/CREDIT postings and asynchronous hold release."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The <strong>Order Router</strong> maintains persistent, sequence-numbered <code>FIX 4.4</code> TCP sessions over dedicated leased lines to Market Makers. Upon receiving <code>FIX 35=8</code> (ExecutionReport) via a durable Kafka topic, the <strong>Settlement Service</strong> executes an idempotent transaction keyed by <code>(order_id, exec_id)</code> that writes balanced <code>LedgerPosting</code> rows (<code>DEBIT</code> customer USD cash, <code>CREDIT</code> customer shares, plus releasing any price-improvement hold delta) and updates the materialized <code>Position</code>/<code>Account</code> projections.</p>
  <p><strong>Challenges:</strong> Must handle out-of-order FIX messages, partial fills (<code>ExecType=F</code>), and cancel-reject races (when a user clicks Cancel milliseconds after the Market Maker already filled the order).</p>
</SolutionTierAccordion>

### 3) Millions of Clients Stream Real-Time Market Quotes & Portfolio Updates

<SolutionTierAccordion
  tier="bad"
  title="Broadcast Every Exchange Tick Directly to All Connected WebSockets"
  summary="Push all 500,000 raw exchange quotes/sec straight to mobile client sockets."
>
  <p><strong>Approach:</strong> Subscribe WebSocket servers to the raw exchange feed and forward every quote message to any user watching that ticker.</p>
  <p><strong>Challenges:</strong> A volatile stock like TSLA or NVDA emits 100+ ticks/sec. Pushing 100 frames/sec per ticker across millions of mobile connections saturates gateway NICs, drains phone batteries, and freezes mobile UI threads.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Ticker-Partitioned Kafka Fan-Out + Edge WebSocket Conflation (250 ms Windows)"
  summary="Partition raw ticks by symbol and conflate at the WebSocket gateway into 250 ms OHLC snapshots."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Market Data Ingestors normalize exchange feeds and publish to Kafka partitioned by <code>symbol</code>. Stateful <strong>WebSocket Edge Gateways</strong> subscribe only to tickers currently watched by their locally connected clients, buffer incoming ticks in memory, and flush at most <strong>1 conflated quote snapshot every 250 ms</strong> per ticker (carrying latest bid/ask/last + interval high/low). Private execution updates flow on a separate user-authenticated push/WebSocket channel.</p>
  <p><strong>Challenges:</strong> Requires bounding per-client outbound WebSocket send queues so slow 3G/LTE mobile connections drop stale intermediate quotes instead of causing server OOM.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="distributed-ledger" title="Robinhood Low-Latency Order Execution & Ledger Architecture" />

<PatternCallout
  pattern="Dealing with Contention"
  href="/technical-knowledge/system-design/handling-contention"
  summary="Order placement contends per account on buying power, while order matching contends per symbol on the order book. Partitioning by account_id for risk and by symbol for matching/quotes eliminates distributed locks via single-writer event loops."
/>

---

## 4. Potential Deep Dives

### 1) Double-Entry Bookkeeping & Why Single-Balance Tables Fail

Why is `UPDATE account SET balance = balance - 100` forbidden in financial systems?

- **The Mutation Flaw:** Overwriting a balance column in place destroys provenance. If a network retry, partial-fill bug, or hardware fault shifts a balance by \$50, there is no cryptographic or algebraic trail showing which trade or deposit caused it.
- **Double-Entry Invariant:** Money is never created or destroyed inside the brokerage; it moves between accounts (e.g., `Customer Cash`, `Customer Cash Hold`, `Brokerage Clearing Omnibus`, `Customer NVDA Shares`). Every `transaction_id` contains at least one `DEBIT` and one `CREDIT` posting satisfying:

$$\sum \text{Debits} \equiv \sum \text{Credits}$$

- **Materialized Balances vs. Source of Truth:** Formally, an account's cash balance is the sum of its immutable `LedgerPosting` rows (`SELECT SUM(amount_cents) FROM ledger_posting WHERE account_id = ?`). Because scanning millions of historical rows on every order check is too slow, `Account.cash_balance_cents` and `Account.buying_power_cents` act as **synchronously updated materialized caches** inside the same ACID database transaction as the `LedgerPosting` inserts, continuously audited by an overnight reconciliation job.
- **Handling Price Improvement & Partial Fills:** Suppose a user places a Limit Buy for 10 shares of NVDA at \$125.00 (\$1,250.00 hold). The Market Maker fills 4 shares at \$124.90 and 6 shares at \$124.95:
  - Fill 1 (`exec_id=e1`): Settle 4 shares (\$499.60) and release \$0.40 excess hold.
  - Fill 2 (`exec_id=e2`): Settle 6 shares (\$749.70) and release \$0.30 excess hold.
  - Keying settlement idempotency on `(order_id, exec_id)` guarantees replayed FIX execution reports never double-credit shares.

### 2) Low-Latency Order Matching & Pre-Trade Risk (LMAX Disruptor Pattern)

When matching orders internally (e.g., fractional shares, extended-hours, or internal crossing) or running pre-trade risk at 10,000–100,000+ ops/sec, traditional multi-threaded lock architectures collapse:

- **The Mutex & Cache-Line Bottleneck:** Standard Java/Go thread pools using `ReentrantLock` or `sync.Mutex` trigger kernel `futex` syscalls and OS context switches (microseconds lost per contention event). Even worse, concurrent threads mutating adjacent fields trigger **CPU L1/L2 cache-line bouncing** (MESI coherence invalidations across 64-byte cache lines) and **false sharing**.
- **The LMAX Disruptor Architecture:**
  - **Pre-allocated Ring Buffer:** Allocates fixed-size event slots in a contiguous array at startup, eliminating heap allocation and JVM Stop-The-World GC pauses on the critical path.
  - **Single-Writer Principle:** One business-logic event processor thread pinned to an isolated CPU core (`taskset` / `sched_setaffinity`) owns the sequence cursor and order book state. With zero concurrent writers, there are **zero mutexes, zero lock contention, and zero context switches**.
  - **Cache-Line Padding & Memory Barriers:** Sequence counters are padded to 64 bytes (`@Contended`) to prevent false sharing, using lightweight CPU `StoreStore`/`LoadLoad` memory barriers (via `VarHandle` / `sun.misc.Unsafe` CAS) instead of OS locks.
  - **Throughput:** A single pinned Disruptor thread sustains **6M+ operations/sec** at sub-microsecond in-memory latency, writing asynchronously to a sequential append-only journal for durability.

### 3) Scaling Market Data Streaming (500K Ticks/Sec to Millions of Clients)

US exchanges emit ~500,000 quote updates/sec across 10,000 tickers. Pushing that firehose directly to 5M concurrent mobile WebSockets would require trillions of messages/day.

- **Edge Conflation Engine:** The WebSocket Edge Gateway aggregates ticks per `(symbol)` in a 250 ms tumbling buffer—capturing `open`, `high`, `low`, `close` (OHLC) plus latest `bid`/`ask`—and emits at most **4 updates/sec per subscribed ticker**. This cuts mobile network traffic and battery drain by **~95%** while keeping charts visually fluid.
- **Interest-Based Routing:** Gateways maintain an in-memory map `Map<Symbol, Set<WebSocketSession>>` and subscribe upstream only to symbols actively viewed by their connected clients, avoiding useless cross-datacenter broadcast of illiquid tickers.
- **Slow-Consumer Backpressure:** Mobile clients on subway LTE stall regularly. Never buffer unbounded frames per socket; use a single-slot **latest-quote overwrite ring** per `(session, symbol)` so slow clients automatically receive the freshest price upon recovery without triggering server OOM.

### 4) FIX Protocol Guarantees, Cancel Races & Regulatory Audit (FINRA CAT)

- **FIX Session Sequencing (`MsgSeqNum`):** FIX 4.4 relies on monotonically increasing `Tag 34 (MsgSeqNum)` per session. If a TCP leased line flaps and message `#10483` arrives while `#10482` is missing, the engine automatically issues a `FIX 35=2 (ResendRequest)` and deduplicates replayed executions via `Tag 17 (ExecID)` and `Tag 11 (ClOrdID)`.
- **The Cancel-vs-Fill Race:** A user taps "Cancel" at 10:00:00.005 while the Market Maker already filled the order at 10:00:00.003 (`FIX 35=8` in flight). **Rule:** Clients can only *request* cancellation (`PENDING_CANCEL`), never unilaterally release the cash hold! The hold is released **only** when the Market Maker acknowledges `ExecType=4 (Canceled)`—if a fill arrives first, the fill wins and `CancelReject (35=9)` is returned.
- **FINRA CAT & Microsecond Timestamps:** Regulators require chronological reconstruction of order events across distributed nodes (`Order Gateway -> Risk -> Router -> Market Maker`) within tight clock-drift tolerances (`<= 50 ms` / sub-millisecond with PTP). Servers sync via **PTP (Precision Time Protocol)** hardware NIC timestamps and record both `received_at` and monotonic sequence IDs.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Designs clean relational schemas for accounts/orders and separates synchronous order flow from async quote streaming.',
    bar: [
      'Understands Market vs. Limit order behavior and basic balance checks before order placement.',
      'Uses WebSockets for live ticker streaming and REST/idempotency keys for order submission.',
      'Recognizes race conditions on concurrent orders and proposes DB transactions when prompted.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Architects contention-safe buying power holds, immutable double-entry ledgers, and edge-conflated streaming.',
    bar: [
      'Designs immutable double-entry LedgerPosting tables with Debit/Credit invariants and hold release on partial fills.',
      'Explains LMAX Disruptor / single-writer partitioned risk sharding to eliminate DB lock contention under 10k orders/sec.',
      'Proposes 250 ms WebSocket edge conflation and slow-consumer overwrite buffers for 500k ticks/sec.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Drives failure domains, cancel-vs-fill state machines, FIX protocol recovery, and regulatory audit guarantees.',
    bar: [
      'Models the exact PENDING_CANCEL vs. FILL state machine so holds never release prematurely before Market Maker confirmation.',
      'Addresses FIX MsgSeqNum gap recovery, PTP clock sync for FINRA CAT audit trails, and leader fencing for in-memory risk shards.',
      'Designs synchronous active-passive journal failover and nightly ledger-vs-clearinghouse reconciliation.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Stock Trading Platform Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate the Two Planes Immediately:** Declare upfront that the **Order & Ledger Control Plane** requires strict per-account serialization and zero data loss, while the **Market Data Plane** is a high-fan-out, latest-value-wins streaming system.
2. **State the Financial Invariants:** Commit to **idempotent order submission** (`Idempotency-Key`), **explicit buying-power holds** before routing, and **immutable double-entry postings** ($\sum \text{Debits} \equiv \sum \text{Credits}$).
3. **Anchor with Concrete Market-Hours Scale:** Cite **10,000 orders/sec burst** at 9:30 AM EST (`&lt;20 ms` risk/route latency) vs. **500,000 raw exchange ticks/sec** conflated at 250 ms windows.
4. **Call Out the Classic Production Traps Early:** Cancel-vs-fill race conditions, FIX sequence gap replay, and overnight clearinghouse/ledger reconciliation.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "When a user clicks Cancel Order, can we immediately refund their cash balance in our DB so they can place another trade right away?"
* **Junior/Mid Answer:** *"Yes, as soon as the cancel API succeeds, we mark the order CANCELED and credit their buying power back immediately for better UX."*
* **Principal Rebuttal:** *"That creates a dangerous **free-riding / double-spend vulnerability**! Your `FIX 35=F (CancelRequest)` may cross on the wire with a `FIX 35=8 (Fill)` from the Market Maker. If you release the hold early and the user buys a second stock while the first order actually filled, the account goes negative. Transition the order to `PENDING_CANCEL` and release the hold **only** upon receiving `ExecType=Canceled` from the Market Maker."*

#### Trap 2: "Just use `UPDATE accounts SET cash_balance = cash_balance - cost WHERE cash_balance >= cost` — it's atomic in Postgres!"
* **Junior/Mid Answer:** *"A single atomic SQL UPDATE prevents race conditions and keeps the schema simple."*
* **Principal Rebuttal:** *"Atomic SQL prevents negative balances, **but destroys your audit trail and breaks under partial fills/settlement**. Without immutable `LedgerPosting` rows (distinguishing `CASH_AVAILABLE`, `CASH_HELD`, and `SETTLED_SHARES`), you cannot reconstruct balances after a bug, handle T+1 unsettled funds vs. settled cash, or pass a FINRA financial audit. Use an immutable double-entry ledger alongside atomic holds."*

#### Trap 3: "If we need 100,000 orders/sec in our matching/risk engine, let's spin up a 64-thread pool with fine-grained locks per order!"
* **Junior/Mid Answer:** *"More worker threads with per-object locks will scale throughput linearly across CPU cores."*
* **Principal Rebuttal:** *"Fine-grained locks still trigger OS `futex` context switches, heap allocations (GC pauses), and **MESI L1/L2 cache-line invalidations** across cores. Follow the **LMAX Disruptor** pattern: shard deterministically by `symbol` (for matching) or `account_id` (for risk), and run a **single pinned event-loop thread per shard** over a pre-allocated Ring Buffer — zero locks, zero GC, and predictable sub-millisecond tail latency."*

#### Trap 4: "Can we push raw stock quotes from Kafka straight to mobile WebSockets for the lowest possible latency?"
* **Junior/Mid Answer:** *"Yes, forwarding every exchange tick immediately gives users true real-time charts."*
* **Principal Rebuttal:** *"At 500,000 exchange ticks/sec across volatile tickers (100+ ticks/sec on TSLA alone), raw forwarding collapses mobile WebSocket buffers, drains batteries, and stalls slow cellular clients. Use **edge conflation (250 ms OHLC snapshots)** and a **latest-quote overwrite slot** per client session — dropping intermediate ticks gracefully while cutting mobile bandwidth by ~95%."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Balance & Ledger Design** | *"Store `cash_balance` in `accounts` and update it atomically."* | *"Use an **immutable double-entry ledger** ($\sum \text{Debits} \equiv \sum \text{Credits}$) with distinct `CASH_HELD` vs. `CASH_AVAILABLE` accounts and materialized balance caches."* |
| **Order Cancellation** | *"Set status to `CANCELED` and refund buying power on API call."* | *"Transition to `PENDING_CANCEL`; only release the hold after receiving `FIX 35=8 (Canceled)` to prevent cancel-vs-fill double-spending."* |
| **High-Contention Scaling** | *"Add more app servers and database read replicas."* | *"Partition risk by `account_id` and matching by `symbol` using **single-writer Ring Buffers (LMAX Disruptor)** to eliminate mutexes and cache-line bouncing."* |
| **Market Data Fan-Out** | *"Push every stock quote update over WebSockets."* | *"Partition ticks by `symbol` in Kafka and run **250 ms edge conflation** with overwrite slots for slow mobile consumers."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Dealing with Contention](/technical-knowledge/system-design/handling-contention)
- [Real-time Updates](/technical-knowledge/system-design/real-time-updates)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
