---
id: flash-sale
title: Design a High-Concurrency Flash Sale System
sidebar_label: 32. Flash Sale System
description: Staff-level system design breakdown for an extreme-concurrency flash sale and limited-drop e-commerce platform with multi-tier traffic shedding, edge token gating, Redis Lua atomic inventory deduction, and delayed-queue rollback.
tags: [system-design, problem-breakdowns, handling-contention, redis, lua, kafka, rate-limiting, flash-sale]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a High-Concurrency Flash Sale System

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Dealing with Contention', href: '/technical-knowledge/system-design/handling-contention' },
    { label: 'Rate Limiting', href: '/technical-knowledge/system-design/rate-limiting-algorithms' },
  ]}
  companies={['Amazon', 'Nike', 'Shopify', 'Alibaba', 'Ticketmaster']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Flash Sale System?]
A flash sale system (such as Nike SNKRS sneaker drops, Xiaomi flash sales, or Amazon Prime Day lightning deals) sells a strictly limited quantity of high-demand items (e.g., 10,000 units) at steep discounts during a brief launch window. At the exact second the sale opens, millions of human shoppers and automated botnets converge on the same SKU simultaneously, creating an extreme single-row write-contention spike that will lock and collapse a standard relational e-commerce database within milliseconds.
:::

### Functional Requirements

**Core Requirements**
1. **Flash Sale Landing Page & Countdown:** Display real-time countdown, SKU details, and live sale state (`UPCOMING`, `ACTIVE`, `SOLD_OUT`, `ENDED`).
2. **Atomic Inventory Reservation (Zero Overselling):** Deduct limited stock strictly atomically with a **one-item-per-user** fairness constraint — selling 10,001 units when stock is 10,000 is a hard failure.
3. **Bot & Scalper Defense:** Filter automated bot scripts, multi-account ballot stuffing, and rapid-fire click-spamming before requests reach core stateful tiers.
4. **Asynchronous Order Creation & Auto-Rollback:** Once inventory is reserved, grant the user a **10-minute checkout hold** to complete payment and shipping; if unpaid when the timer expires, automatically restore the unit to the sale pool.

**Below the Line (Out of Scope)**
- Full marketplace product catalog search, recommendations, and browsing feeds
- Payment gateway internals, card network routing, and PCI-DSS vaulting
- Warehouse fulfillment, shipping carrier integration, and returns workflows
- Multi-item general shopping cart bundling and promotional coupon stacking

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers dictate the architecture of a Flash Sale System?"
  hint="Think about extreme burst ratios, single-row database lock limits, tail latency under saturation, and blast-radius isolation."
>
  <ul>
    <li><strong>Extreme burst spike:</strong> 10M waiting shoppers with 1M concurrent buyers hitting &ldquo;Buy Now&rdquo; in 3 seconds &rarr; <strong>300,000 to 500,000 requests/sec peak</strong> (100x&ndash;500x normal baseline).</li>
    <li><strong>Strict inventory invariant:</strong> Zero overselling (10,000 units max) and at most 1 unit per user, even under network retries or concurrent tabs.</li>
    <li><strong>Sub-second reservation feedback:</strong> Confirm <code>RESERVED</code> or <code>SOLD_OUT</code> in <code>&lt;500 ms</code> p99.</li>
    <li><strong>Blast-radius isolation:</strong> A flash sale meltdown must never degrade general catalog browsing, login, or regular checkout.</li>
    <li><strong>Abandonment recovery:</strong> Unpaid 10-minute holds must recycle cleanly into available inventory without double-restoring paid orders.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Waiting shoppers:** ~10 million registered shoppers watching the drop.
- **Total sale inventory:** 10,000 units for a single flagship SKU (`hot_sku`).
- **Peak ingress at launch (`12:00:00 PM`):** ~1 million concurrent buyers clicking "Buy Now" within the first 3 seconds &rarr; **300,000 to 500,000 requests/sec**.
- **Relational database reality:** A tuned PostgreSQL or MySQL primary handles ~5,000–10,000 simple QPS, and **far fewer** when every transaction locks the **exact same inventory row** (`UPDATE ... WHERE id = ?`). Row-lock queues and connection pools exhaust in **`&lt;500 ms`**.
- **In-memory execution budget:** A single Redis primary running pre-loaded Lua scripts executes a reservation check-and-decrement in **~0.05 ms** (~50,000+ atomic ops/sec), meaning edge/gateway tiers must shed ~90% of invalid, bot, and post-sellout traffic before Redis.
- **Order persistence drain:** 10,000 winning reservations buffered through Kafka can drain into PostgreSQL smoothly at **50–200 orders/sec**, keeping DB CPU flat.

**Core Requirements**
1. **Extreme Peak Surge Tolerance:** Absorb **300k–500k RPS** (100x–500x baseline) without cascading timeouts or thread-pool starvation.
2. **Strict Consistency (Zero Overselling):** Guarantee linearizable, atomic stock decrements so committed reservations never exceed `total_stock`.
3. **Sub-Second Reservation Latency:** Return deterministic `RESERVED` or `SOLD_OUT` responses in **`&lt;500 ms` p99**.
4. **System & Blast-Radius Isolation:** Isolate flash-sale traffic on dedicated edge routes, gateways, Redis shards, and worker pools so core marketplace services stay healthy.
5. **Fairness & Bot Resistance:** Block headless automation and enforce idempotent one-per-user purchasing.

**Below the Line (Out of Scope)**
- Dynamic surge pricing or real-time bidding auctions
- Offline post-sale fraud-ring graph analytics
- Global multi-currency tax and customs calculation

---

## 2. The Set Up

### Planning the Approach

A flash sale is not a general CRUD e-commerce app — it is an **extreme single-key write-contention and load-shedding funnel**. Spend minimal time on catalog metadata and focus immediately on:
1. The **reservation and checkout API contracts** (including idempotency keys and human-verification tokens).
2. The **four-tier traffic absorption pipeline** (Edge CDN &rarr; Gateway Token Gate &rarr; Redis Lua Atomic Engine &rarr; Async Kafka/DB Workers).
3. The **state transitions and rollback invariants** between `HELD`, `PAID`, and `EXPIRED` reservations.

### System Interface & API Contracts

```http
# 1. Fetch flash sale metadata & live status (CDN-cached, 1s edge TTL)
GET /api/v1/flash-sales/{sale_id}

# 2. Attempt atomic flash sale reservation (Requires JWT, Turnstile PoW, & Idempotency-Key)
POST /api/v1/flash-sales/{sale_id}/reserve
Content-Type: application/json
Authorization: Bearer <jwt_token>
Idempotency-Key: fls_99a812-4019-b201

{
  "user_id": "usr_88192a01",
  "captcha_token": "cf_turnstile_response_token..."
}
```

Example reservation responses (`200 OK`):

```json
// Winning reservation (within first 10,000 atomic claims)
{
  "status": "RESERVED",
  "reservation_id": "res_441029",
  "checkout_url": "/checkout?reservation_id=res_441029",
  "expires_at": "2027-01-01T12:10:00Z"
}
```

```json
// Fast short-circuit once inventory hits zero
{
  "status": "SOLD_OUT",
  "message": "All items have been claimed."
}
```

```http
# 3. Complete checkout / payment confirmation within 10-minute hold
POST /api/v1/flash-sales/reservations/{reservation_id}/confirm
Content-Type: application/json
Authorization: Bearer <jwt_token>
Idempotency-Key: pay_7710c2-8812-a114

{
  "payment_intent_id": "pi_3Qx89120ab"
}
```

### Data Flow & Core Entities

1. **Edge Serve & Countdown:** CDN serves static HTML/JS/media and a cached sale-status JSON manifest (`max-age=1`), keeping origin servers completely off the pre-sale polling hot path.
2. **Gate & Verify:** At launch time, Cloudflare Turnstile / edge WAF drops automated scripts; the API Gateway validates JWTs, checks a local L1 `is_sold_out` flag, and enforces per-user rate limits and token-bucket shedding.
3. **Atomic Reserve:** Surviving requests invoke a pre-loaded Redis Lua script (`EVALSHA`) that atomically checks `SISMEMBER`, decrements `available_stock`, records the user hold, and flips `is_sold_out` when stock reaches `0`.
4. **Async Persist & Rollback:** Winning claims emit an event to Kafka (for smooth PostgreSQL order creation) and schedule a 10-minute expiration score in a Redis Sorted Set (`ZSET`); unpaid holds automatically roll back into Redis inventory.

| Entity | Key Columns / Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `FlashSaleItem` | `sale_id` (PK), `product_id`, `total_stock`, `available_stock`, `flash_price_cents`, `start_time`, `end_time`, `status` | PostgreSQL (source) &rarr; Redis (`sale:{id}:inventory`) | Canonical SKU config & atomic remaining stock counter |
| `SaleReservation` | `reservation_id` (PK), `sale_id`, `user_id` (`UNIQUE(sale_id, user_id)`), `status` (`HELD`/`PAID`/`EXPIRED`), `expires_at`, `created_at` | Redis Hash + ZSET &rarr; PostgreSQL | 10-minute checkout hold, user dedup, and rollback schedule |
| `FlashOrder` | `order_id` (PK), `reservation_id` (`UNIQUE FK`), `user_id`, `total_cents`, `status` (`PENDING`/`PAID`), `created_at` | Kafka &rarr; PostgreSQL | Durable financial order persisted asynchronously at steady rate |

---

## 3. High-Level Design

Build the architecture against each Functional Requirement, moving from naive blocking designs to multi-tier load shedding and atomic in-memory execution.

### 1) Users View the Flash Sale Landing Page & Countdown Without Crashing Origin

<SolutionTierAccordion
  tier="bad"
  title="Dynamic Server-Side Rendering (SSR) + Live DB Polling"
  summary="Every user refresh executes application rendering and queries PostgreSQL for remaining stock."
>
  <p><strong>Approach:</strong> The product page renders dynamically on web servers and polls <code>SELECT available_stock, status FROM flash_sale_item</code> every 1&ndash;2 seconds.</p>
  <p><strong>Challenges:</strong> With 10 million shoppers refreshing ahead of 12:00:00 PM, dynamic page rendering and stock-count polling saturate origin CPU and database read replicas <em>before</em> a single purchase even starts.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Static CDN Page + Client-Clock Countdown + 1s Edge-Cached Status"
  summary="Offload 99% of pre-sale reads and countdown jitter to CDN edge POPs."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Serve the entire landing page, images, and JS bundle as static assets from a CDN (Cloudflare / Fastly). Embed <code>start_time</code> and server-synced clock offset so the browser computes the countdown locally without polling. Expose a tiny JSON manifest (<code>GET /api/v1/flash-sales/&#123;sale_id&#125;</code>) with <code>Cache-Control: public, max-age=1</code> so millions of edge requests collapse into ~1 origin check per POP per second.</p>
  <p><strong>Challenges:</strong> Clock skew on client devices requires returning an authoritative <code>server_time</code> header on page load, and the &ldquo;Buy Now&rdquo; button must stay disabled until the edge/gateway releases the active sale token.</p>
</SolutionTierAccordion>

### 2) Users Reserve Strictly Limited Inventory Atomically (Zero Overselling)

<SolutionTierAccordion
  tier="bad"
  title="Direct Relational Database Row Lock (SELECT FOR UPDATE)"
  summary="Every /reserve request opens a DB transaction and locks the single SKU inventory row."
>
  <p><strong>Approach:</strong> Execute <code>BEGIN; SELECT available_stock FROM flash_sale_item WHERE sale_id = ? FOR UPDATE; UPDATE ... SET available_stock = available_stock - 1; COMMIT;</code> directly against PostgreSQL or MySQL.</p>
  <p><strong>Challenges:</strong> All 300k&ndash;500k RPS serialize onto a <strong>single row-level mutex</strong> in InnoDB/PostgreSQL. Lock wait queues spike past connection pool limits (e.g., HikariCP 20&ndash;50 connections), exhausting database threads and crashing the entire marketplace in <code>&lt;500 ms</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Optimistic Locking + Conditional Update (WHERE available_stock &gt; 0)"
  summary="Avoid long read locks by issuing atomic conditional updates with version checks."
>
  <p><strong>Approach:</strong> Run <code>UPDATE flash_sale_item SET available_stock = available_stock - 1, version = version + 1 WHERE sale_id = ? AND available_stock &gt; 0 AND version = ?</code>.</p>
  <p><strong>Challenges:</strong> While it prevents overselling and read-lock holds, 99.9% of concurrent updates fail their version check and retry, while the winning update still acquires an exclusive row write lock inside the storage engine. Disk WAL flushes (`fsync`) and lock contention still cap throughput around a few thousand TPS &mdash; 100x below a 500k RPS flash drop.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Multi-Tier Traffic Shedding + In-Memory Redis Atomic Lua Engine"
  summary="Shed 95%+ of load at CDN/Gateway and execute atomic stock deduction in Redis RAM."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Route traffic through four progressively narrower funnels: (1) <strong>Tier 1 CDN</strong> absorbs static assets and blocks ~70% of automated bots via Turnstile/WAF; (2) <strong>Tier 2 API Gateway</strong> enforces 1 req/user rate limits, checks a local 1-second <code>is_sold_out</code> L1 cache, and applies token-bucket admission capped at ~2x remaining stock; (3) <strong>Tier 3 Redis Lua</strong> atomically validates user uniqueness and decrements inventory in 0.05 ms of single-threaded memory execution; (4) <strong>Tier 4 Kafka</strong> buffers only the 10,000 winning reservations.</p>
  <p><strong>Challenges:</strong> Requires careful Redis Cluster slot co-location (hash tags) and durability planning for primary failover mid-sale (covered in Deep Dives 1 and 4).</p>
</SolutionTierAccordion>

### 3) Bot Defense, Asynchronous Order Creation & Automatic Abandonment Rollback

<SolutionTierAccordion
  tier="good"
  title="Synchronous Order DB Write + Periodic Cron Cleanup"
  summary="Write PostgreSQL orders inline after Redis decrement and scan expired rows every minute."
>
  <p><strong>Approach:</strong> Immediately after Redis returns <code>SUCCESS</code>, the API server synchronously writes <code>SALE_RESERVATION</code> and <code>FLASH_ORDER</code> into PostgreSQL; a cron job runs <code>SELECT * FROM sale_reservation WHERE status = 'HELD' AND expires_at &lt; NOW()</code> every 60 seconds.</p>
  <p><strong>Challenges:</strong> A burst of 10,000 concurrent synchronous writes in 200 ms still spikes PostgreSQL IOPS and connection pools; minute-level table scans create periodic lock contention and delay returning abandoned stock to live buyers.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Kafka Async Order Workers + Redis ZSET Delayed Rollback Queue"
  summary="Drain winning orders smoothly at 50/sec and recycle unpaid holds immediately at TTL expiry."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> On winning reservation, push an event to <strong>Kafka</strong> and add <code>reservation_id</code> to a <strong>Redis Sorted Set (ZSET)</strong> with score <code>now + 600s</code>. A bounded Order Worker pool consumes Kafka at a steady <strong>50&ndash;200 orders/sec</strong>, writing PostgreSQL rows with zero CPU spikes. Meanwhile, a Rollback Worker polls ZSET members with <code>score &lt;= now</code>, atomically verifies the hold was not marked <code>PAID</code>, and executes a Lua rollback (<code>INCR</code> stock + <code>SREM</code> user).</p>
  <p><strong>Challenges:</strong> Must guard against the race where a user submits payment right at <code>t = 599.9s</code> while the rollback worker fires (solved via atomic status check in Deep Dive 3).</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="inventory-reservation" title="Flash Sale Multi-Tier Traffic Shedding & Atomic Lua Engine" />

<PatternCallout
  pattern="Dealing with Contention"
  href="/technical-knowledge/system-design/handling-contention"
  summary="Because 500,000 concurrent buyers target one hot SKU row, relational row locks collapse immediately. Moving the critical serialization point into single-threaded in-memory Redis Lua — protected upfront by edge bot filtering, gateway token buckets, and a local sold-out short-circuit — eliminates DB lock contention while preserving strict zero-oversell invariants."
/>

---

## 4. Potential Deep Dives

### 1) Atomic Inventory Deduction & Single-User Fairness (Redis Lua Engine)

Why does **Redis Lua** guarantee zero overselling at 50,000+ reservations/sec without distributed locks?
- **Single-Threaded Execution Atomicity:** Redis processes commands and Lua scripts (`EVALSHA` using pre-cached script SHA1 digests) sequentially on one main event loop thread. No other client can interleave a `GET` or `DECR` between checking `stock <= 0` and updating `SADD` + `DECR`.
- **Cluster Hash-Tag Co-Location (Critical Production Invariant):** In **Redis Cluster**, multi-key Lua scripts fail with `CROSSSLOT Keys in request must hash to the same slot` unless every key hashes to the same slot. Wrap the sale identifier in curly braces — **`{sale_id}`** (e.g., `sale:{sale_id}:inventory`, `sale:{sale_id}:users`, `sale:{sale_id}:is_sold_out`) — so all keys for a sale reside on the same shard.

```lua
-- Pre-loaded via SCRIPT LOAD and invoked via EVALSHA
-- KEYS[1]: sale:{sale_id}:inventory   (Remaining stock integer)
-- KEYS[2]: sale:{sale_id}:users       (Set of user IDs who already reserved)
-- KEYS[3]: sale:{sale_id}:is_sold_out (Global short-circuit flag: "1" when 0)
-- ARGV[1]: user_id
-- ARGV[2]: reservation_id
-- ARGV[3]: hold_ttl_seconds (600)

-- Step 1: Enforce one-item-per-user fairness
if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then
    return {0, "ALREADY_RESERVED"}
end

-- Step 2: Check remaining inventory
local stock = tonumber(redis.call('GET', KEYS[1]) or '0')
if stock <= 0 then
    redis.call('SET', KEYS[3], '1', 'EX', 3600)
    return {0, "SOLD_OUT"}
end

-- Step 3: Atomically decrement stock and record user claim
local remaining = redis.call('DECR', KEYS[1])
redis.call('SADD', KEYS[2], ARGV[1])

if remaining <= 0 then
    redis.call('SET', KEYS[3], '1', 'EX', 3600)
end

-- Step 4: Record temporary reservation hold (separate key with same hash tag if needed)
local res_key = "res:" .. ARGV[2]
redis.call('HSET', res_key, 'user_id', ARGV[1], 'status', 'HELD')
redis.call('EXPIRE', res_key, tonumber(ARGV[3]) + 60)

return {1, "SUCCESS"}
```

- **Throughput & Latency:** Each `EVALSHA` executes in **~0.05 ms** in RAM. A single Redis shard handles **50,000+ atomic reservations/sec**. (Note: `res:{reservation_id}` can use `{sale_id}` in its key name, e.g., `sale:{sale_id}:res:res_441029`, to stay strictly single-slot in Redis Cluster!)

### 2) Token Gating, Virtual Waiting Room & The "Sold Out" Short-Circuit

Once all 10,000 units are claimed in the first ~200 milliseconds, what stops the remaining **990,000 shoppers** (and refreshing bots) from hammering Redis with pointless `EVALSHA` calls?

<SolutionTierAccordion
  tier="bad"
  title="Let All Remaining Traffic Hit Redis Until Sale End"
  summary="Every /reserve call executes the Lua script in Redis even after stock hits 0."
>
  <p><strong>Approach:</strong> Rely on Redis returning <code>&#123;0, "SOLD_OUT"&#125;</code> for the remaining 990,000+ clicks and retries.</p>
  <p><strong>Challenges:</strong> Even fast Lua rejections consume TCP sockets, NIC bandwidth, and Redis single-thread CPU cycles — risking saturation that delays legitimate checkout confirmations or hold rollbacks.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="API Gateway Local L1 Sold-Out Cache + Token-Bucket Shedding"
  summary="Flip an in-memory gateway flag to reject 99% of post-sellout traffic before touching Redis."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ol>
    <li><strong>Token-Bucket / Admission Gate:</strong> Before the sale opens, the API Gateway enforces strict per-user rate limits (1 request/user/sec) and sheds total downstream RPS above a configured ceiling (e.g., 2x remaining stock or 20,000 RPS) with <code>429 Too Many Requests</code> + jittered <code>Retry-After</code>.</li>
    <li><strong>Global Sold-Out Short-Circuit:</strong> As soon as Redis inventory hits <code>0</code>, the Lua script sets <code>sale:&#123;sale_id&#125;:is_sold_out = "1"</code> (and publishes a lightweight Redis Pub/Sub invalidation). API Gateway pods cache this boolean in local process RAM with a <strong>1-second TTL</strong>.</li>
    <li><strong>Zero-Backend Rejections:</strong> Once local RAM reads <code>is_sold_out == true</code>, every API Gateway pod immediately returns <code>&#123;"status": "SOLD_OUT"&#125;</code> in <code>&lt;1 ms</code> without opening a single Redis or DB connection. If abandoned holds later restore stock, Pub/Sub or the 1s TTL clears the flag automatically.</li>
  </ol>
</SolutionTierAccordion>

### 3) Checkout Abandonment, Automatic Rollback & Idempotent Order Drain

- **Delayed Rollback Queue (Redis ZSET):** When a reservation succeeds, enqueue `reservation_id` into `sale:{sale_id}:holds` (a Redis Sorted Set) with `score = now + 600` (10-minute TTL).
- **Smooth Order Persistence:** Publishing winning reservations to **Kafka** decouples the 200 ms burst from PostgreSQL. Order Workers consume at a bounded rate (e.g., 50–200 inserts/sec) using `INSERT INTO flash_order (...) VALUES (...) ON CONFLICT (reservation_id) DO NOTHING` for idempotent consumer retries.
- **Race-Safe Rollback Invariant:** What if a user clicks "Pay" at `t = 599.9s` right as the Rollback Worker sweeps expired holds?
  1. Payment confirmation first checks/updates the authoritative state in **PostgreSQL** (`UPDATE sale_reservation SET status = 'PAID' WHERE reservation_id = ? AND status = 'HELD'`).
  2. When the Rollback Worker pops an expired `reservation_id` from the Redis ZSET, it executes an **idempotent conditional DB transition** (`UPDATE sale_reservation SET status = 'EXPIRED' WHERE reservation_id = ? AND status = 'HELD' RETURNING user_id`).
  3. **Only if that SQL transition updates 1 row** does the Rollback Worker execute the Redis restore Lua script (`INCR sale:{id}:inventory`, `SREM sale:{id}:users user_id`, `DEL sale:{id}:is_sold_out`). A paid reservation can *never* be double-restored, and an expired reservation can *never* be resurrected by a late payment!

### 4) Redis Failover, Multi-Region Quotas & Bot/Scalper Mitigation

- **Redis Primary Failure Mid-Sale (Avoiding Phantom Oversell):** Default Redis replication to replicas is **asynchronous**. If the Redis primary crashes 100 ms after acknowledging 500 reservations before replicating them, a promoted replica has stale higher `available_stock`, risking overselling when traffic resumes.
  - **Production Mitigations:** (1) Enable `WAIT 1 5` (wait for 1 synchronous replica ACK within 5 ms) on critical reservation writes, OR accept rare failover pauses by **rebuilding Redis inventory from PostgreSQL** (`total_stock - COUNT(HELD + PAID)`) during a brief 2-second circuit-breaker pause before resuming the sale, backed by a hard PostgreSQL `CHECK (available_stock >= 0)` / unique `(sale_id, user_id)` constraint on order confirmation.
- **Multi-Region Inventory Sharding:** Running cross-WAN distributed locks across US, EU, and APAC adds 150–300 ms per request and creates split-brain hazards. Instead, **pre-allocate regional stock quotas** (e.g., 4,000 US, 3,000 EU, 3,000 APAC) to independent regional Redis clusters, with an async coordinator rebalancing unused quota near the end of the sale.
- **Bot & Scalper Defense (Fairness Beyond Speed):** Pure speed drops reward co-located bots. Combine **edge Cloudflare Turnstile / Proof-of-Work client puzzles**, **authenticated account age / phone-verification scoring**, and **virtual waiting-room lottery draws** (e.g., Nike SNKRS 10-minute entry window followed by randomized winner selection) so millisecond ping advantages no longer guarantee wins.

### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Inventory Store** | PostgreSQL `SELECT FOR UPDATE` | In-Memory Redis Lua Atomic CAS | **Redis Lua:** Relational row locks at 500k RPS freeze connection pools in `&lt;500 ms`. Single-threaded Redis Lua processes atomic checks in 0.05 ms. |
| **Order Creation** | Synchronous DB insert on `/reserve` | Asynchronous Kafka Queue to Worker Pool | **Asynchronous Queue:** Buffers the 10,000 winning orders and drains into PostgreSQL at a steady 50–200 orders/sec with zero DB CPU spikes. |
| **Page Rendering** | Dynamic Server-Side Render (SSR) | Static CDN HTML + 1s Edge Status API | **Static CDN:** Absorbs 99% of pre-sale page and image load; origin only handles authenticated `/reserve` JSON requests. |
| **Multi-Region Stock** | Global cross-WAN distributed lock | Pre-partitioned regional stock quotas | **Regional Quotas:** Eliminates 200 ms WAN round-trips and split-brain failures while keeping regional sales blazing fast. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Identifies the single-row database lock bottleneck and proposes caching inventory in Redis with async order persistence.',
    bar: [
      'Explains why direct SQL stock updates collapse under flash-sale concurrency.',
      'Stores inventory counters in Redis and enforces one-item-per-user checks.',
      'Decouples order creation with a message queue to protect PostgreSQL.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Architects the full multi-tier load-shedding funnel, atomic Redis Lua deduction, sold-out short-circuiting, and hold rollbacks.',
    bar: [
      'Walks through CDN -> API Gateway token bucket -> Redis Lua -> Kafka -> DB worker tiers.',
      'Writes race-free single-threaded Redis Lua logic (with Cluster hash-tag awareness).',
      'Solves unpaid cart abandonment via delayed queues and gateway L1 sold-out caching.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Reasons about failover data-loss windows, rollback vs. late-payment races, multi-region quotas, and adversarial bot fairness.',
    bar: [
      'Quantifies Redis async replication oversell risk and defines deterministic DB recovery/backstops.',
      'Prevents payment-at-expiry double-restore races using atomic state transitions.',
      'Designs regional stock partitioning and lottery/PoW bot defenses to eliminate speed-bot advantages.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Flash Sale System Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Hard Physical Invariant Upfront:** Zero overselling (`committed <= total_stock`) and strict one-item-per-user fairness under **300k–500k RPS** targeting a **single hot SKU**.
2. **Anchor with Hardware & Engine Limits:** Point out immediately that relational DB row locks (`SELECT FOR UPDATE`) serialize onto one mutex and collapse around a few thousand TPS, so the architecture must **shed 95%+ of load at the edge/gateway** and serialize only surviving requests in **in-memory Redis Lua (~0.05 ms/op)**.
3. **Separate Hot-Path Claim from Cold-Path Persistence:** Confirm the reservation in `&lt;500 ms` from Redis, then drain the 10,000 winning orders asynchronously through Kafka into PostgreSQL at 50–200 orders/sec.
4. **Proactively Call Out Day-2 Failure Boundaries:** Unpaid 10-minute hold rollbacks, the `SOLD_OUT` gateway short-circuit, bot/scalper fairness, and Redis primary failover recovery.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not just use Optimistic Locking (`UPDATE ... WHERE stock > 0 AND version = ?`) in PostgreSQL so we don't need Redis?"
* **Junior/Mid Answer:** *"Optimistic locking avoids `SELECT FOR UPDATE` locks, so PostgreSQL can handle the flash sale safely without Redis."*
* **Principal Rebuttal:** *"Optimistic locking still forces every request through PostgreSQL connection pools, transaction logs, and exclusive write-row locks on the winning row — and 99.9% of concurrent threads fail the `version` check and retry, creating a massive retry storm. At 300k–500k RPS on a single row, PostgreSQL saturates CPU and WAL I/O within `&lt;500 ms`. Only in-memory single-threaded Redis Lua (`~0.05 ms`) keeps the critical section fast enough without disk fsyncs."*

#### Trap 2: "In Redis, we can just run `GET stock`, check `if stock > 0`, and then send `DECR stock` from our Java/Go app!"
* **Junior/Mid Answer:** *"Yes, Redis is fast enough that reading `stock` and calling `DECR` right after works fine."*
* **Principal Rebuttal:** *"That is a classic **check-then-act TOCTOU race condition**! Under 50,000 concurrent requests, thousands of threads read `stock = 1` simultaneously before any `DECR` executes, overselling by thousands of units. Even a Redis `MULTI/EXEC` transaction without `WATCH` fails to branch on values. You **must** execute the `SISMEMBER` check, `stock > 0` guard, `DECR`, and `SADD` inside a single atomic **Lua script (`EVALSHA`)**, and use `{sale_id}` hash tags so every key maps to one Redis Cluster slot."*

#### Trap 3: "What happens if a user's payment webhook arrives at `t = 599.9s` at the exact instant the 10-minute Rollback Worker expires their reservation?"
* **Junior/Mid Answer:** *"The payment succeeds and the rollback worker probably checks Redis first so it won't happen often."*
* **Principal Rebuttal:** *"If both run concurrently without a single linearizable state transition, the user gets charged **and** the Rollback Worker calls `INCR sale:inventory`, silently overselling the item! Enforce the terminal state transition atomically in **PostgreSQL** (`UPDATE sale_reservation SET status = 'PAID' WHERE reservation_id = ? AND status = 'HELD'`), and require the Rollback Worker to win `UPDATE ... SET status = 'EXPIRED' WHERE reservation_id = ? AND status = 'HELD' RETURNING user_id` before calling `INCR` in Redis."*

#### Trap 4: "What if the Redis primary node crashes mid-sale right after returning `RESERVED` to 500 users?"
* **Junior/Mid Answer:** *"Redis Sentinel promotes a replica automatically so the sale continues without issues."*
* **Principal Rebuttal:** *"Standard Redis replication is **asynchronous**. If the primary dies before streaming those 500 `DECR` commands to the replica, the promoted replica reports higher remaining stock and **oversells 500 units**! Mitigate this by enabling `WAIT 1 5` (or `min-replicas-to-write`) for synchronous replication, or pausing `/reserve` briefly via circuit breaker on failover while rebuilding `available_stock` from PostgreSQL's durable `HELD + PAID` rows before reopening."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Inventory Contention** | *"Put stock in Redis instead of SQL."* | *"Use **single-threaded Redis Lua (`EVALSHA`)** with `{sale_id}` Cluster hash-tags (`~0.05 ms`), shielded by CDN/Gateway load shedding."* |
| **Post-Sellout Traffic** | *"Redis rejects extra requests with Sold Out."* | *"Flip a **gateway L1 RAM `is_sold_out` flag** (1s TTL + Pub/Sub) so 990k losers short-circuit at the edge in `&lt;1 ms`."* |
| **Order Creation** | *"Write orders to DB asynchronously via Kafka."* | *"Drain 10k winning claims at a **bounded 50–200 orders/sec** using `ON CONFLICT (reservation_id) DO NOTHING` for idempotency."* |
| **Hold Abandonment** | *"Run a cron job to restore expired stock."* | *"Use a **Redis ZSET delayed queue** (`score = now + 600s`) gated by an **atomic SQL `HELD -> EXPIRED` transition** to avoid payment races."* |
| **Redis Failover Risk** | *"Use Redis Sentinel/Cluster replicas."* | *"Addresses **async replication oversell gaps** (`WAIT` acks or circuit-broken SQL state reconstruction) and **regional stock quotas**."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Dealing with Contention](/technical-knowledge/system-design/handling-contention)
- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Message Queues & Async Pipelines](/technical-knowledge/system-design/message-queues)
