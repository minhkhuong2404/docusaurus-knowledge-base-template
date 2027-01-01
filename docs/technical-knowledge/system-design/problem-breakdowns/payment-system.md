---
id: payment-system
title: Design a Mission-Critical Payment Processing Platform Like Stripe
sidebar_label: 28. Payment System (Stripe)
description: Staff-level system design breakdown for a fault-tolerant payment processing gateway with idempotency keys, double-entry ledgers, orchestrated sagas, and bank reconciliation.
tags: [system-design, problem-breakdowns, saga-pattern, outbox-pattern, idempotency, distributed-ledger, stripe, payments]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Payment System (Stripe)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Multi-step Processes', href: '/technical-knowledge/system-design/saga-pattern' },
    { label: 'Transactional Outbox', href: '/technical-knowledge/system-design/outbox-pattern' },
  ]}
  companies={['Stripe', 'Adyen', 'PayPal', 'Block', 'Airbnb']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Payment System?]
A mission-critical payment processing platform (such as Stripe, Adyen, or PayPal) enables online businesses to accept credit cards, debit cards, digital wallets, and bank transfers safely and reliably. In payments, there is zero tolerance for lost transactions, double-charging customers, or silently drifted balances — requiring strict end-to-end idempotency, immutable double-entry ledger accounting, multi-PSP orchestration, and automated daily bank reconciliation.
:::

### Functional Requirements

**Core Requirements**
1. **Process Card & Wallet Payments:** Authorize and capture funds from a customer's credit card, debit card, or digital wallet (Apple Pay, Google Pay) using tokenized payment methods.
2. **Idempotent Payment Execution:** Guarantee that retrying a payment request (due to mobile network drops, client timeouts, or gateway retries) never charges the customer twice.
3. **Double-Entry Accounting Ledger:** Record every movement of funds (customer charge, platform processing fee, merchant payable, refunds) in an immutable, mathematically balanced double-entry ledger.
4. **PSP Routing & Automated Failover:** Route transactions to optimal Payment Service Providers / Acquirers (Visa, Mastercard, Chase Paymentech, Adyen) based on cost, card network, and live bank health telemetry.
5. **Reconciliation Engine:** Asynchronously reconcile internal ledger postings against daily acquiring bank settlement statement files to surface and resolve discrepancies.

**Below the Line (Out of Scope)**
- Merchant onboarding, KYC/KYB identity verification, and underwriting workflows
- Recurring subscription billing engine, dunning schedules, and invoicing UI
- Chargeback dispute representation portal and automated tax calculation
- Physical Point-of-Sale (POS) terminal hardware firmware and EMV kernel certification

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers matter most for a Payment Processing Platform?"
  hint="Think about strict financial accuracy, peak-to-average transaction bursts, external bank round-trip latency, 5-year ledger retention, and PCI-DSS scope isolation."
>
  <ul>
    <li><strong>Throughput scale:</strong> 50 million payments/day (&approx;580 payments/sec average), peaking at <strong>3,000 payments/sec</strong> during Black Friday / Cyber Monday flash sales.</li>
    <li><strong>5-year ledger storage:</strong> ~91 billion transactions &times; 768 bytes (payment row + 4 double-entry postings) &approx; <strong>70 TB</strong> across sharded relational databases.</li>
    <li><strong>Strict financial invariants:</strong> Zero double-charging and zero lost funds; <code>sum(Debits) == sum(Credits)</code> on every committed ledger transaction.</li>
    <li><strong>High availability &amp; latency:</strong> <code>99.999%</code> uptime (<code>&lt;5.26 min</code> downtime/year) and <code>&lt;1.5 s</code> p95 authorization latency despite external bank RTTs.</li>
    <li><strong>PCI-DSS Level 1 isolation:</strong> Raw PAN/CVV cardholder data never touches general application servers; isolated in an HSM-backed tokenization vault.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily transaction volume:** **50 million payments/day**.
- **Throughput:** `50,000,000 / 86,400` &approx; **580 payments/sec average**, peaking at **3,000 payments/sec** during Black Friday / Cyber Monday traffic surges.
- **5-Year storage calculation:**
  - `50M/day * 365 * 5` &approx; **91 billion transactions**.
  - `Payment` record (`payment_id` 16 B + `customer_id` 16 B + `amount_cents` 8 B + `status` 8 B + metadata/timestamps) &approx; **256 bytes**.
  - `LedgerPosting` records: 4 double-entry postings per payment &times; 128 bytes &approx; **512 bytes**.
  - Total 5-year core financial data = `91B * 768 bytes` &approx; **~70 TB** stored across horizontally partitioned ACID relational databases (PostgreSQL / CockroachDB).
- **Idempotency cache sizing:** 50M active 24-hour idempotency keys &times; ~1 KB serialized HTTP response &approx; **~50 GB/day** in Redis Cluster backed by durable PostgreSQL state.

**Core Requirements**
1. **Strict Exactly-Once Financial Semantics:** Overcharging a customer or double-crediting a merchant causes immediate regulatory penalties, merchant churn, and direct financial loss.
2. **High Availability (`99.999%`):** A payment gateway outage halts merchant revenue globally; tolerate single-AZ, regional, and single-PSP outages seamlessly.
3. **Sub-Second to 1.5s Authorization Latency:** Complete payment authorization in **`&lt;1.5 s` p95** (accounting for 300–800 ms external acquirer network round-trips).
4. **PCI-DSS Level 1 Compliance:** Cardholder PAN and CVV must never enter general microservice memory, logs, or databases; handled exclusively inside an isolated Tokenization Vault.

**Below the Line (Out of Scope)**
- Real-time multi-currency treasury FX hedging across 135+ settlement currencies
- Custom merchant BI analytics exports and cohort reporting
- ML training pipelines for fraud detection (Radar is modeled as a synchronous risk-scoring RPC)

---

## 2. The Set Up

### Planning the Approach

Unlike read-heavy social feeds, a Payment System is a **distributed financial state machine** spanning internal ACID databases and external acquiring banks that cannot participate in our database transactions. Focus immediately on:
1. The **payment execution API contract** (enforcing `Idempotency-Key`, minor-unit integer currency amounts, and tokenized card methods).
2. The **end-to-end payment lifecycle** from client tokenization through PSP authorization, double-entry ledger commit, and async event emission.
3. The **consistency, contention, and reconciliation mechanisms** that protect monetary invariants when networks drop, pods crash, or banks settle differently than expected.

### System Interface & API Contracts

```http
# 1. Execute payment charge (Merchant Backend / Checkout -> Payment Gateway)
POST /api/v1/payments/charge
Content-Type: application/json
Authorization: Bearer <secret_key>
Idempotency-Key: pay_req_88192a01-b201-4412

{
  "amount_cents": 10000,
  "currency": "USD",
  "payment_method": "tok_visa_4242",
  "merchant_id": "mch_991203",
  "description": "Enterprise Subscription - Monthly"
}

# 2. Query authoritative payment state (Merchant Backend -> Payment Gateway)
GET /api/v1/payments/{paymentId}
```

Example charge response (`200 OK`):

```json
{
  "payment_id": "pay_99a81203",
  "status": "CAPTURED",
  "amount_cents": 10000,
  "currency": "USD",
  "psp_reference": "chase_auth_77410b",
  "receipt_url": "https://pay.example.com/receipts/pay_99a81203"
}
```

### Data Flow & Core Entities

1. **Tokenize:** Checkout client sends raw PAN/CVV directly to the isolated **PCI Tokenization Vault**, receiving an opaque token (`tok_visa_4242`) so raw card data never hits core application servers.
2. **Idempotent Guard:** Merchant server invokes `POST /api/v1/payments/charge` with `Idempotency-Key`. Payment Gateway verifies payload hash and claims an exclusive execution lease in PostgreSQL/Redis.
3. **Score & Route:** Fraud Engine (Radar) scores risk; **PSP Router** selects the optimal acquiring bank (Chase, Adyen, Visa/Mastercard) and executes Auth + Capture.
4. **Commit Ledger & Outbox:** **Ledger Service** executes one atomic ACID transaction updating `Payment` to `CAPTURED`, appending balanced `DEBIT`/`CREDIT` rows to `LedgerPosting`, and inserting `PaymentSucceededEvent` into `OutboxEvent`.
5. **Emit & Reconcile:** CDC / Relay publishes outbox events to **Apache Kafka** for receipts and merchant webhooks; nightly **Reconciliation Engine** compares internal postings against bank settlement statements.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Payment` | `payment_id` (PK), `idempotency_key` (UNIQUE), `merchant_id`, `customer_id`, `amount_cents`, `currency`, `status`, `psp_reference`, `created_at` | Sharded PostgreSQL / CockroachDB | Authoritative payment state machine (`PENDING`, `AUTHORIZED`, `CAPTURED`, `FAILED`) |
| `LedgerPosting` | `posting_id` (PK), `payment_id` (FK), `account_id`, `entry_type` (`DEBIT`/`CREDIT`), `amount_cents`, `currency`, `created_at` | Sharded PostgreSQL (Append-Only) | Immutable double-entry financial ledger; `sum(Debits) == sum(Credits)` per transaction |
| `IdempotencyRecord` | `idempotency_key` (PK), `user_id`, `request_hash`, `recovery_point`, `response_status`, `response_body`, `locked_until` | PostgreSQL + Redis 24h Cache | Prevents duplicate PSP charges and preserves deterministic replay responses |
| `OutboxEvent` | `event_id` (PK), `aggregate_id`, `event_type`, `payload`, `published_at` | PostgreSQL &rarr; Kafka (Debezium CDC) | Eliminates dual-write loss between DB commit and async receipts/webhooks |

---

## 3. High-Level Design

Build the architecture against each numbered Functional Requirement, evolving from naive single-step flows to production-grade financial resilience.

### 1) Process Card & Wallet Payments Idempotently Without Double Charging

<SolutionTierAccordion
  tier="bad"
  title="Direct Synchronous Charge Without Idempotency or Card Tokenization"
  summary="App servers accept raw card numbers and immediately call the acquiring bank on every HTTP POST."
>
  <p><strong>Approach:</strong> Checkout sends the raw PAN/CVV to the payment API, which synchronously calls Visa/Chase and inserts a row into the database.</p>
  <p><strong>Challenges:</strong> If the user's cellular connection drops after Visa approves the charge but before the HTTP <code>200 OK</code> returns, a client retry invokes Visa a second time &mdash; <strong>double-charging the customer</strong>. Passing raw PANs through general app servers also drags the entire microservice fleet into strict PCI-DSS Level 1 audit scope.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Redis-Only Idempotency Cache + Card Tokenization"
  summary="Client tokenizes card in an edge vault and Gateway caches completed responses in Redis."
>
  <p><strong>Approach:</strong> Raw card details go strictly to an isolated HSM Token Vault (<code>tok_visa_4242</code>). The Payment Gateway checks Redis for <code>Idempotency-Key</code> before calling the PSP and writes the response to Redis afterward.</p>
  <p><strong>Challenges:</strong> Redis is an in-memory cache subject to eviction, failover lag, and non-atomic split-writes between the DB commit and Redis update. Worse, without storing a cryptographic <code>request_hash</code>, a buggy client reusing the same key for a different amount receives a stale wrong receipt.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="PostgreSQL Idempotency State Machine + Redis Fast Lock + Recovery Points"
  summary="Persist idempotency state and payload hashes in ACID PostgreSQL, backed by Redis for fast lock contention."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Every charge passes through a durable two-layer idempotency guard before touching an external PSP:</p>
  <ol>
    <li><strong>Fast Lock &amp; Validation:</strong> Gateway checks Redis (<code>SET key IN_PROGRESS NX EX 30</code>) and inserts into PostgreSQL <code>idempotency_records</code> with a SHA-256 <code>request_hash</code>. If an existing key has a mismatched hash, immediately reject with <code>400 Bad Request</code>. If <code>IN_PROGRESS</code>, return <code>409 Conflict</code>.</li>
    <li><strong>External PSP Call with Recovery Points:</strong> Gateway executes Fraud Radar scoring and PSP Auth/Capture. It persists the PSP authorization reference as a durable <code>recovery_point</code> immediately on return.</li>
    <li><strong>Cached Replay:</strong> Once committed, the exact HTTP status and JSON body are saved in PostgreSQL and cached in Redis (24h TTL). Any subsequent network retry returns the original receipt in <code>&lt;5 ms</code> without ever calling the PSP again.</li>
  </ol>
</SolutionTierAccordion>

### 2) Record Every Fund Movement in an Immutable Double-Entry Ledger

<SolutionTierAccordion
  tier="bad"
  title="Mutable Account Balance Column (UPDATE accounts SET balance = balance + ...)"
  summary="Update merchant and customer balance rows in place during each payment."
>
  <p><strong>Approach:</strong> On capture, run <code>UPDATE accounts SET balance_cents = balance_cents + 9710 WHERE id = merchant_id</code> and deduct fees in application code.</p>
  <p><strong>Challenges:</strong> Concurrent payments to popular merchants serialize on database row locks (<code>FOR UPDATE</code>), collapsing throughput well below 3,000 TPS. Worse, in-place mutations destroy audit history &mdash; making it impossible to trace partial refunds, chargebacks, or fee splits during regulatory audits.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Append-Only Double-Entry Ledger + Transactional Outbox"
  summary="Write balanced immutable DEBIT/CREDIT postings and an Outbox event in one local ACID transaction."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Upon PSP capture confirmation, the Ledger Service executes a single atomic PostgreSQL transaction:</p>
  <ul>
    <li>Transitions <code>Payment.status</code> from <code>PENDING</code> to <code>CAPTURED</code>.</li>
    <li>Appends immutable postings to <code>ledger_postings</code>: <code>DEBIT</code> Customer Card Asset (<code>-10000</code> cents), <code>CREDIT</code> Merchant Payable (<code>+9710</code> cents), and <code>CREDIT</code> Platform Processing Fee (<code>+290</code> cents) &mdash; enforcing <code>sum(Debits) == sum(Credits)</code> at the database constraint/trigger boundary.</li>
    <li>Inserts <code>PaymentSucceededEvent</code> into <code>outbox_events</code> in the <strong>same transaction</strong> so Debezium CDC streams receipts and merchant webhooks to Kafka reliably with zero dual-write risk.</li>
  </ul>
</SolutionTierAccordion>

### 3) Route Across Multiple PSPs & Reconcile Daily Bank Settlements

<SolutionTierAccordion
  tier="good"
  title="Single Acquirer Integration with Blind Exponential Retries"
  summary="Route all traffic to one banking partner and retry timeouts automatically."
>
  <p><strong>Approach:</strong> Hardcode integration with a single acquirer (e.g., Chase Paymentech) and retry any HTTP 5xx or timeout with exponential backoff.</p>
  <p><strong>Challenges:</strong> If that acquirer suffers a 20-minute regional outage, 100% of merchant checkout revenue stops. Furthermore, blindly retrying an ambiguous gateway timeout without checking transaction status or passing a PSP-level idempotency key causes unrecoverable double-charges.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Adaptive Multi-PSP Router + Automated Daily Bank Settlement Reconciliation"
  summary="Dynamically route around degraded acquirers pre-flight and reconcile ledger postings against EOD bank files."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine a real-time <strong>PSP Router</strong> with an offline <strong>Reconciliation Engine</strong>:</p>
  <ul>
    <li><strong>Adaptive Routing:</strong> Selects the optimal acquirer per card brand, region, interchange fee schedule, and sliding-window authorization success rate (e.g., routing US Visa to Chase and EU SEPA to Adyen, failing over pre-flight when circuit breakers open).</li>
    <li><strong>Nightly Reconciliation:</strong> At 00:00 UTC, partner banks emit settlement batch files (CAMT.053 / BAI2 / MT940 / CSV). A distributed Spark reconciliation pipeline joins internal <code>ledger_postings</code> against bank records &mdash; auto-marking 99.98% exact matches as <code>RECONCILED</code> and routing the remaining 0.02% discrepancies (missing settlements, unexpected fee deductions, FX drift) to automated compensating workflows or financial ops queues.</li>
  </ul>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="distributed-ledger" title="Stripe Mission-Critical Payment Gateway & Settlement Pipeline" />

<PatternCallout
  pattern="Multi-step Processes"
  href="/technical-knowledge/system-design/saga-pattern"
  summary="External acquiring banks cannot participate in 2PC locks. Payment execution coordinates an Orchestrated Saga with durable idempotency recovery points, compensating void/refund actions, and a Transactional Outbox for guaranteed event delivery."
/>

---

## 4. Potential Deep Dives

### 1) The Idempotency Key State Machine & Recovery-Point Semantics

Consider a customer tapping **Pay \$100.00** on a mobile app:
1. Client sends `POST /api/v1/payments/charge` with `Idempotency-Key: K1`.
2. Payment Gateway locks `K1` in `idempotency_records`, routes the charge to Visa, and Visa returns an authorization code for `\$100.00`.
3. **Failure boundary:** The cellular connection drops before the HTTP `200 OK` reaches the client — or worse, the Payment Gateway pod crashes *after* Visa approved the charge but *before* committing the local ledger transaction.
4. Client times out after 5 seconds and retries `POST /api/v1/payments/charge` with the exact same `Idempotency-Key: K1`.
5. Gateway inspects `idempotency_records` in PostgreSQL:
   - If `response_status` is already populated (`CAPTURED`), it returns the exact cached JSON receipt immediately — **zero second call to Visa**.
   - If `recovery_point` is `PSP_CAPTURED` (pod crashed mid-flight after Visa succeeded), a worker or retry resumes *from that recovery point* to finalize the local ledger commit rather than re-charging the card.

```sql
CREATE TABLE idempotency_records (
    idempotency_key VARCHAR(64) PRIMARY KEY,
    user_id         UUID        NOT NULL,
    request_hash    CHAR(64)    NOT NULL,
    recovery_point  VARCHAR(32) NOT NULL DEFAULT 'STARTED',
    psp_reference   VARCHAR(128),
    response_status INT,
    response_body   JSONB,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
    locked_until    TIMESTAMP   NOT NULL
);
```

- **Payload Mismatch Guard:** Hashing the canonical request body into `request_hash` ensures that reusing `K1` with a different `amount_cents` or `merchant_id` fails fast with `400 Bad Request` (*"Idempotency key reused with different parameters"*).
- **Atomic Lease Expiry (`locked_until`):** If a gateway worker dies while holding `IN_PROGRESS`, `locked_until` (e.g., `NOW() + INTERVAL '30 seconds'`) prevents permanent deadlock so subsequent retries can safely recover or query the PSP status.

### 2) Orchestrated Saga vs. Two-Phase Commit (2PC) & Transactional Outbox

When a checkout flow touches internal wallet balances, inventory holds, and external card networks, **Two-Phase Commit (2PC)** fails catastrophically:
- **External Banks Do Not Speak XA/2PC:** Chase, Visa, and Adyen expose stateless HTTP/ISO-8583 APIs — they will never hold distributed database locks waiting for your coordinator's `PREPARE` / `COMMIT` phase.
- **Blocking Lock Contention:** Even across internal microservices, a network partition during Phase 2 holds database row locks and HikariCP connections indefinitely, causing cascading pool exhaustion across the entire cluster.

Instead, use an **Orchestrated Saga** paired with the **Transactional Outbox**:
1. **Local Tx 1:** Reserve internal wallet funds / inventory hold (`status = RESERVED`).
2. **External Step 2:** Call external PSP Auth & Capture using a deterministic PSP-side idempotency key.
   - *Compensating Action on Declined/Hard Failure:* Execute compensating transaction to release the wallet/inventory hold (`status = RELEASED`).
   - *Compensating Action on Post-Capture Failure:* Issue an automated PSP `VOID` (if unsettled) or `REFUND` (if settled).
3. **Local Tx 3 (Atomic Ledger + Outbox):** Commit `Payment` (`CAPTURED`), insert double-entry `LedgerPosting` rows, and write `PaymentSucceededEvent` to `outbox_events` in one local ACID transaction. Debezium CDC tails the PostgreSQL WAL (`pgoutput`) to publish to Kafka without dual-write gaps.

### 3) Double-Entry Ledger Contention, Account Sharding & Trade-Off Matrix

At **3,000 payments/sec peak**, double-entry ledgers hit a subtle physical bottleneck: **hot-account contention**. Even if merchant traffic spreads across millions of businesses, *every single payment* credits the same global `Platform Processing Fee Account` (`+\$2.90`) or a single flash-sale merchant's payable account!

- **Never Maintain Synchronous Running Balances on Hot Accounts:** Updating a `balance_cents` column on a single `accounts` row forces PostgreSQL/InnoDB to serialize all 3,000 TPS on a single row-level exclusive lock (`X-lock`), blowing past the `&lt;1.5 s` SLA.
- **Append-Only Postings + Virtual Sub-Account Salting:**
  1. `ledger_postings` is **strictly append-only** — inserts append new rows without locking historical rows.
  2. Shard core payment and ledger tables by **`merchant_id`** so all postings, balance rollups, and daily payouts for a merchant live on a single shard (avoiding cross-shard distributed joins).
  3. Partition global system accounts (like `Stripe Processing Fee Account`) into `N` virtual sub-accounts (`fee_acct_00` … `fee_acct_63`) selected randomly per transaction, and sum them asynchronously in a periodic rollup worker.

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Coordination** | Two-Phase Commit (2PC) | Orchestrated Saga with Compensations | **Orchestrated Saga:** External bank APIs cannot participate in internal database locks; sagas preserve non-blocking availability. |
| **Accounting Model** | Single Mutable Balance Column | Immutable Double-Entry Ledger Postings | **Double-Entry Ledger:** Mandatory for financial systems; enforces `sum(Debits) == sum(Credits)` and full auditability without hot-row locks. |
| **Payment Ingestion** | Pure Async Kafka Buffering | Sync HTTP Gateway + Idempotency + Async Outbox | **Sync HTTP + Async Post-Processing:** Checkout customers need immediate approval feedback (`&lt;1.5 s`), while receipts, webhooks, and analytics run asynchronously via Kafka. |
| **Ledger Sharding Key** | Random UUID / `payment_id` | `merchant_id` (with salted system fee accounts) | **`merchant_id`:** Keeps per-merchant payouts, refunds, and balance queries single-shard while salting eliminates global fee-account hotspots. |

### 4) Daily Bank Reconciliation Engine & Cross-Border FX Drift

Even with ACID ledgers, real-world banking rails fail silently: an acquiring bank might drop a settlement batch, double-deduct an interchange fee, or settle a cross-border charge at a shifted FX rate.
- **Automated EOD Pipeline:** Every night at 00:00 UTC, partner banks deliver settlement files (**CAMT.053**, **BAI2**, **MT940**, or signed CSVs) over SFTP/AS2 detailing every settled transaction through the card networks / Federal Reserve / ACH.
- **Distributed Reconciliation Join:** A Spark batch job matches bank settlement lines against internal `ledger_postings` by `(psp_reference, amount_cents, currency)`:
  - **Exact Matches (~99.98%):** Transitioned to `RECONCILED` and cleared for merchant T+2 payout.
  - **Discrepancies (~0.02%):** Classified by root cause:
    - *Missing at Bank / Orphaned Capture:* Trigger automated status inquiry or re-presentation with the acquirer.
    - *Unknown Fee Deduction:* Post an automated adjustment entry to an internal `FeeVariance` suspense account and alert finance ops.
    - *Cross-Border FX Drift:* Currency rates fluctuate between **Authorization time (T+0)** and **Bank Settlement time (T+2)**. Store both `auth_fx_rate` and `settlement_fx_rate` explicitly, posting the spread to an `FXGainLoss` ledger account so the core ledger never goes out of balance.

### 5) PCI-DSS Level 1 Tokenization Vault & Ambiguity-Safe Multi-PSP Failover

- **PCI-DSS Scope Isolation:** Raw card PANs and CVVs enter an isolated **Card Tokenization Vault** in a restricted VPC backed by **Hardware Security Modules (HSMs)** for envelope encryption (DEK/KEK rotation). The Vault returns an opaque token (`tok_visa_4242`) to the merchant checkout; general Payment Gateway services only handle tokens and never touch plaintext card data.
- **Ambiguity-Safe PSP Failover:** Multi-PSP routing boosts authorization rates and survives acquirer outages, *but failover rules differ sharply by failure phase*:
  - **Safe Pre-Send Failover:** Circuit breaker is already `OPEN`, DNS/TLS handshake fails, or PSP A returns an explicit pre-processing rejection (`503 Service Unavailable` / `Connection Refused`). The PSP Router immediately fails over to PSP B.
  - **Unsafe Ambiguous Post-Send Timeout:** If the Payment Gateway sent the charge payload to PSP A and the TCP socket timed out after 1,200 ms, **PSP A may have already charged the card!** Never fail over blindly to PSP B — instead, return a pending/retryable status or asynchronously query PSP A's transaction status API with the deterministic PSP idempotency key before voiding or retrying.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core payment entities, understands why idempotency keys are needed, and distinguishes Auth vs. Capture.',
    bar: [
      'Designs relational schemas for Payments, Customers, and Merchants using integer minor units (cents).',
      'Explains the difference between Payment Authorization and Payment Capture.',
      'Uses Idempotency-Key and basic exponential backoff to prevent duplicate charges on retries.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Details end-to-end idempotency state machines, double-entry accounting, Saga compensations, and bank reconciliation.',
    bar: [
      'Implements the full Idempotency Key lifecycle (Redis fast lock -> PostgreSQL state machine -> SHA-256 request_hash validation).',
      'Designs an immutable Double-Entry Ledger with balance conservation and Transactional Outbox for events.',
      'Justifies Orchestrated Sagas over 2PC and outlines the nightly bank settlement reconciliation engine.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates ambiguity hazards, ledger hot-account locks, PCI vault boundaries, and cross-border FX settlement drift.',
    bar: [
      'Distinguishes pre-send PSP failover from ambiguous post-send socket timeouts (preventing cross-PSP double charges).',
      'Eliminates hot-account row-lock contention via append-only postings, merchant_id sharding, and salted fee sub-accounts.',
      'Architects PCI-DSS Level 1 HSM tokenization isolation and models T+0 vs. T+2 FX drift in the ledger.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Payment System Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Non-Negotiable Financial Invariants First:** Zero lost payments, zero double-charges, and mathematical balance conservation (`sum(Debits) == sum(Credits)`) on every ledger commit.
2. **Anchor on Scale & Latency Math:** 50M payments/day (&approx;580 TPS avg, **3,000 TPS peak**), ~70 TB over 5 years, and **`&lt;1.5 s` p95** end-to-end authorization including external acquirer network round-trips.
3. **Call Out the Two-Boundary Problem Proactively:** Internal storage has ACID transactions, *external acquiring banks do not* — so every design decision revolves around idempotency recovery points, Orchestrated Sagas, and ambiguity-safe timeouts.
4. **Close With Day-2 Financial Operations:** Highlight PCI-DSS HSM vault isolation and the nightly CAMT.053/BAI2 bank reconciliation pipeline that catches the 0.02% real-world drift.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We can just store `Idempotency-Key` in Redis with a 24-hour TTL — why put it in PostgreSQL too?"
* **Junior/Mid Answer:** *"Yes, Redis is sub-millisecond and scales easily for 50 million keys a day."*
* **Principal Rebuttal:** *"Redis alone cannot survive an un-replicated node crash or an eviction spike without risking a **double charge** on client retry. Furthermore, Redis lacks transactional coupling with your `Payment` and `LedgerPosting` commits. Keep Redis as a fast contention lock and read cache, but persist the authoritative `idempotency_records` state machine — including `request_hash` and `recovery_point` — inside the same ACID PostgreSQL database as the payment record."*

#### Trap 2: "If Chase (PSP A) times out after 1.5 seconds on a charge request, should the PSP Router immediately fail over and send the charge to Adyen (PSP B)?"
* **Junior/Mid Answer:** *"Yes! Multi-PSP failover guarantees 99.999% availability if Chase is slow or timing out."*
* **Principal Rebuttal:** *"That causes an **instant cross-acquirer double charge**! A post-send TCP socket timeout is **ambiguous**: Chase may have already received the request and charged the customer's Visa card, and only the response packet was lost. You can fail over to PSP B immediately on **pre-send** failures (circuit breaker open, connection refused, explicit 503 before dispatch), **never** on an ambiguous post-send timeout until you query PSP A's status or execute a void."*

#### Trap 3: "Why not use Two-Phase Commit (2PC) across the wallet service, ledger DB, and acquiring bank so everything rolls back atomically?"
* **Junior/Mid Answer:** *"2PC guarantees strong ACID consistency across all participants."*
* **Principal Rebuttal:** *"External card networks and acquiring banks (Visa, Chase, Adyen) do **not** expose XA/2PC interfaces — they cannot hold locks waiting for your coordinator. Even internally, 2PC blocks indefinitely during network partitions, exhausting HikariCP connection pools and database lock tables. Use an **Orchestrated Saga** with deterministic recovery points, compensating void/refund transactions, and a **Transactional Outbox** for async notifications."*

#### Trap 4: "To track merchant payouts fast, why not just run `UPDATE accounts SET balance_cents = balance_cents + 9710 WHERE id = ?` inside the payment transaction?"
* **Junior/Mid Answer:** *"Updating one integer column is much faster and simpler than inserting 4 ledger rows."*
* **Principal Rebuttal:** *"In-place balance updates create two production disasters: (1) **row-lock serialization** (`FOR UPDATE`) on hot flash-sale merchants and the global `Platform Fee Account` caps throughput far below 3,000 TPS, and (2) you lose the immutable audit trail required for chargebacks, partial refunds, and regulatory audits. Use **append-only `ledger_postings`** (zero existing row locks), shard by `merchant_id`, and salt global system accounts into virtual sub-accounts."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Idempotency enforcement** | *"Check `Idempotency-Key` in Redis before charging."* | *"PostgreSQL ACID state machine (`request_hash` + `recovery_point` + `locked_until`) with Redis fast-path cache."* |
| **Multi-PSP failover** | *"If PSP A times out, immediately retry on PSP B."* | *"Fail over only on pre-send errors/open circuits; resolve ambiguous post-send timeouts via status poll/void first."* |
| **Ledger storage model** | *"Update `balance` column on the `Account` table."* | *"Append-only double-entry `ledger_postings` (`sum(Debits) == sum(Credits)`), sharded by `merchant_id` with salted fee sub-accounts."* |
| **Distributed consistency** | *"Use 2PC or retry until everything succeeds."* | *"Orchestrated Saga with compensating refunds/voids + Transactional Outbox (Debezium CDC -> Kafka)."* |
| **Correctness & bank sync** | *"Trust the PSP `200 OK` response forever."* | *"Nightly Spark reconciliation against CAMT.053/BAI2 bank settlement files + explicit `FXGainLoss` ledger postings."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Saga Pattern & Multi-Step Processes](/technical-knowledge/system-design/saga-pattern)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Handling Contention & Concurrency](/technical-knowledge/system-design/handling-contention)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
