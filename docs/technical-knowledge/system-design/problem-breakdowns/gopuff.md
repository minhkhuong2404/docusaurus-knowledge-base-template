---
id: gopuff
title: Design a Local Quick-Commerce Delivery Service Like Gopuff
sidebar_label: 3. Local Delivery Service (Gopuff)
description: Staff-level system design breakdown for a local quick-commerce platform with 1-hour dark store availability, two-stage geospatial travel-time pruning, strongly consistent multi-item ordering, and Redis Lua checkout holds.
tags: [system-design, problem-breakdowns, scaling-reads, geospatial, postgresql, redis, inventory]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Local Delivery Service (Gopuff)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Easy"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Handling Contention', href: '/technical-knowledge/system-design/handling-contention' },
  ]}
  companies={['Gopuff', 'DoorDash', 'Instacart', 'Uber', 'Amazon']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Local Quick-Commerce Delivery Service?]
A local quick-commerce platform (such as Gopuff, DoorDash DashMart, or Getir) delivers everyday essentials, snacks, and groceries within **15–60 minutes** from company-operated micro-fulfillment centers (**dark stores** or **distribution centers**). Unlike third-party marketplace aggregators that scrape external supermarket shelves, the platform owns its localized warehouse inventory and must strictly reconcile physical stock against high-concurrency mobile browsing and multi-item checkout traffic.
:::

### Functional Requirements

**Core Requirements**
1. **Location-Based 1-Hour Availability:** Customers query catalog items deliverable within **1 hour** of their GPS coordinates, computed as the combined in-stock inventory across all qualifying nearby distribution centers (DCs).
2. **Atomic Multi-Item Ordering:** Customers submit an order containing multiple items at once; every requested unit must be available within the 1-hour delivery radius and committed atomically without double-selling.

**Below the Line (Out of Scope)**
- Payment processor settlement, invoicing, and ledger payouts
- Real-time courier turn-by-turn routing and live GPS map streaming
- Full-text catalog search relevance ranking and personalized recommendations
- Order cancellations, refunds, and damaged-item returns

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale asymmetries define a Gopuff-style quick-commerce system?"
  hint="Contrast catalog browsing QPS against order placement QPS, and think about what happens when two users buy the last ice cream pint simultaneously."
>
  <ul>
    <li><strong>Massive read-to-write skew:</strong> Roughly 10 catalog views per session at ~5% conversion yields <strong>~20,000 availability QPS</strong> against <strong>O(10M orders/day)</strong> (~115 orders/sec average, 1,000+ peak).</li>
    <li><strong>Sub-100 ms availability reads:</strong> Browsing local stock must feel instantaneous (<code>&lt;100 ms</code> p99), even though drive-time estimation is expensive.</li>
    <li><strong>Strong consistency on ordering:</strong> Physical warehouse shelves cannot be oversold; multi-item orders must either commit every item or fail cleanly.</li>
    <li><strong>Localized failure domains:</strong> 10,000 distribution centers and 100,000 catalog SKUs partition naturally by geographic region and store ID.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Distribution centers (dark stores):** **10,000 DCs** globally, each holding ~4,000 active convenience SKUs.
- **Global catalog size:** **100,000 distinct SKUs** across all regions.
- **Order volume:** **O(10M orders/day)** (~115 orders/sec average; ~1,000+ orders/sec during evening dinner/late-night peaks).
- **Availability lookup QPS:** Assuming ~10 browse/pagination calls per visitor and a ~5% conversion rate (200 availability calls per completed order), **10M orders/day &rarr; ~20,000 availability QPS** (with 40k–50k QPS bursts).
- **In-memory DC index footprint:** 10,000 DCs × ~200 bytes metadata ≈ **2 MB** — small enough to keep the entire global DC coordinate catalog resident in every application pod's RAM.

**Core Requirements**
1. **Low-Latency Availability Reads:** Serve availability queries in **`&lt;100 ms` p99** (`&lt;30 ms` on cache hits) under **20,000+ QPS**.
2. **Strict Inventory Consistency:** Guarantee **zero overselling** and zero negative stock balances during flash spikes or concurrent multi-item checkouts.
3. **High Read Availability:** Keep catalog availability responsive (`99.99%`) even if external drive-time routing APIs degrade or lag.
4. **Accurate Delivery Promises:** Enforce true **1-hour drive-time reachability** rather than naive straight-line radius approximations.

**Below the Line (Out of Scope)**
- GDPR/PCI compliance audits and regional data-residency encryption policies
- Multi-region active-active disaster recovery runbooks
- Warehouse automated conveyor / robotics telemetry

---

## 2. The Set Up

### Planning the Approach

A local quick-commerce platform looks deceptively simple until you notice its **split consistency personality**:
1. **Availability browsing** is an ultra-high-throughput **read-heavy geospatial join** (`20,000 QPS`) that comfortably tolerates 1–30 seconds of staleness.
2. **Order placement** is a **low-latency ACID / contention-sensitive transaction** where even 10 ms of stale state can sell a phantom unit on a physical shelf.

Establish the public contracts and relational data model first, then design separate read and write execution paths optimized for each invariant.

### System Interface & API Contracts

```http
# 1. Query deliverable item availability within 1 hour of customer location
GET /v1/availability?lat=39.9526&long=-75.1652&keyword=ice+cream&page_size=20&page_num=1

# 2. Place a strongly consistent multi-item order (with client idempotency key)
POST /v1/orders
Content-Type: application/json
Idempotency-Key: 9f8a21c0-7b1e-4b66-a12b-88f103c4e201

{
  "lat": 39.9526,
  "long": -75.1652,
  "items": [
    { "itemId": "sku_ice_cream_402", "quantity": 2 },
    { "itemId": "sku_sparkling_118", "quantity": 1 }
  ]
}
```

Example availability response (`200 OK`):

```json
{
  "servicingStores": ["dc_phl_04", "dc_phl_11"],
  "pageNum": 1,
  "pageSize": 20,
  "items": [
    { "itemId": "sku_ice_cream_402", "name": "Vanilla Bean Pint", "quantity": 7 },
    { "itemId": "sku_ice_cream_905", "name": "Mint Chip Pint", "quantity": 3 }
  ]
}
```

Example order response (`201 Created`, or `409 Conflict` when any requested item lacks sufficient stock):

```json
{
  "orderId": "ord_7741902",
  "assignedStoreId": "dc_phl_04",
  "status": "PLACED",
  "estimatedDeliveryMinutes": 24,
  "items": [
    { "itemId": "sku_ice_cream_402", "quantity": 2 },
    { "itemId": "sku_sparkling_118", "quantity": 1 }
  ]
}
```

*Note why both endpoints require `lat` and `long`:* A customer cannot order by `itemId` alone because eligibility depends on whether a dark store holding those exact units can physically deliver to the drop-off coordinate within 1 hour. Passing `Idempotency-Key` on `POST /v1/orders` also ensures mobile network retries never deduct inventory twice.

### Data Flow & Core Entities

1. **Resolve Reachable DCs:** `Nearby Service` narrows the 10,000 DCs to candidates reachable within a 1-hour drive of `(lat, long)`.
2. **Aggregate Stock:** `Availability Service` fetches in-stock quantities across those servicing DCs, sums per `itemId` (or selects the single best store fulfilling the basket), and returns paginated items.
3. **Commit Order Atomically:** `Order Service` locks/verifies every requested SKU in a single atomic unit of work, transitions inventory out of available stock, records the `Order` + `OrderItem` rows, and triggers warehouse picking.
4. **Fulfill & Reconcile:** Dark store pickers pack the order; any physical shelf discrepancy immediately zeros digital availability and prompts substitution.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `DistributionCenter` | `dc_id` (PK), `name`, `lat`, `long`, `region_id`, `is_active` | PostgreSQL + In-Memory Pod Cache | Dark store coordinates & regional partition key |
| `Item` | `item_id` (PK), `name`, `category`, `unit_price_cents` | PostgreSQL + Redis Catalog Cache | Global 100k-SKU catalog metadata |
| `Inventory` | `(dc_id, item_id)` (PK), `available_qty`, `reserved_qty`, `version` | PostgreSQL (partitioned by `region_id`) + Redis | Real-time stock balance per dark store & SKU |
| `Order` | `order_id` (PK), `customer_id`, `dc_id`, `idempotency_key`, `status`, `created_at` | PostgreSQL (Leader) | Durable order state machine (`PLACED` &rarr; `PACKED`) |
| `OrderItem` | `order_item_id` (PK), `order_id` (FK), `item_id` (FK), `quantity` | PostgreSQL (Leader) | Line items tied atomically to `Order` |

*Modeling nuance (unit rows vs. counter rows):* Modeling `Inventory` as one row per physical unit (`inventory_id, item_id, dc_id, status`) works cleanly for serial-tracked items, whereas storing a numeric counter `(dc_id, item_id, available_qty, reserved_qty)` avoids scanning and updating dozens of rows when a customer buys 12 cans of sparkling water — shrinking B+Tree index churn by an order of magnitude.

---

## 3. High-Level Design

Design each Functional Requirement directly from naive baselines to production-grade architecture.

### 1) Users Can Query Deliverable Item Availability Within 1 Hour

<SolutionTierAccordion
  tier="bad"
  title="Scan All 10,000 DCs with SQL Haversine + Live Inventory Join"
  summary="Every availability request computes trigonometry in PostgreSQL across all DCs and joins Inventory."
>
  <p><strong>Approach:</strong> The Availability Service runs a spatial distance formula directly inside PostgreSQL across the <code>DistributionCenter</code> table, joins <code>Inventory</code> and <code>Item</code>, and sums available quantities per SKU.</p>
  <p><strong>Challenges:</strong> At 20,000 QPS, running trigonometric distance scans and multi-million-row joins against the transactional leader melts CPU immediately. Worse, straight-line Euclidean or Haversine distance ignores rivers, bridges, highways, and rush-hour gridlock — promising 1-hour delivery to customers across an unbridged bay.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Geospatial Pruning + Cached & Partitioned Read Path"
  summary="Prune 10k DCs in pod RAM first, check real drive time only for nearby DCs, and read cached/replica inventory."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Keep all 10,000 DC coordinates (~2 MB) cached in memory inside the <strong>Nearby Service</strong> (refreshed every few minutes). On <code>GET /v1/availability</code>:</p>
  <ol>
    <li><strong>Stage 1 (In-memory coarse filter):</strong> Filter DCs within a generous 60-mile bounding box / Uber H3 grid in <code>&lt;1 ms</code>, leaving ~3–10 candidate DCs.</li>
    <li><strong>Stage 2 (True drive-time filter):</strong> Query an external <strong>Travel Time Estimation Service</strong> (backed by road-graph routing &amp; live traffic) for only those 3–10 candidates to keep DCs within a 60-minute drive (or subtract ~15 min picking buffer = 45-min drive).</li>
    <li><strong>Stage 3 (Fast stock lookup):</strong> Query Redis inventory cache (falling back to regionally partitioned PostgreSQL <strong>Read Replicas</strong>) and sum available quantities across qualifying DCs.</li>
  </ol>
  <p><strong>Challenges:</strong> External routing APIs add network latency and rate limits, and Redis/replica reads can lag behind real-time checkouts by milliseconds to seconds — mitigated via caching, regional partitioning, and explicit write invalidation in the Deep Dives below.</p>
</SolutionTierAccordion>

### 2) Users Can Atomically Order Multiple Items Simultaneously

When a customer submits `[2x Ice Cream, 1x Sparkling Water]`, the system must never commit half an order or sell the last unit twice to concurrent shoppers.

<SolutionTierAccordion
  tier="bad"
  title="Separate Read-Then-Write Without Transaction Isolation"
  summary="Check inventory counts in application code, then decrement items and insert the order in separate queries."
>
  <p><strong>Approach:</strong> Application code runs <code>SELECT available_qty</code> for each item, checks <code>available_qty &gt;= requested_qty</code> in memory, and issues individual <code>UPDATE</code> and <code>INSERT</code> statements.</p>
  <p><strong>Challenges:</strong> Classic Time-of-Check to Time-of-Use (TOCTOU) race condition. Two users reading <code>available_qty = 1</code> simultaneously both pass the check and decrement stock to <code>-1</code>, resulting in cancelled orders and furious customers.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Two Data Stores (KV Inventory + SQL Orders) with Distributed Locks"
  summary="Store hot inventory counts in Redis/DynamoDB and orders in PostgreSQL, coordinating with distributed locks."
>
  <p><strong>Approach:</strong> Acquire distributed locks (e.g., Redlock / Redis <code>SET NX PX</code>) on every <code>(dc_id, item_id)</code> key in the basket, decrement inventory in the KV store, insert the order in PostgreSQL, and release the locks.</p>
  <p><strong>Challenges:</strong> Splits state across two independent engines without atomic 2PC:</p>
  <ul>
    <li><strong>Crash-consistency gap:</strong> If the app decrements Redis and crashes before committing PostgreSQL, physical stock vanishes into thin air; reversing the order creates phantom overselling.</li>
    <li><strong>Multi-item lock deadlocks:</strong> If User A locks <code>Item X</code> then waits for <code>Item Y</code> while User B holds <code>Item Y</code> and waits for <code>Item X</code>, both threads stall until lock TTL expiry.</li>
    <li><strong>GC-pause split-brain:</strong> A stop-the-world JVM/Go pause longer than the Redis lock TTL allows a second worker to acquire the same lock while the paused thread resumes and overwrites stock.</li>
  </ul>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Colocated PostgreSQL ACID Transaction on Leader (Deterministic Lock Order)"
  summary="Keep Inventory, Order, and OrderItem in the same regionally sharded PostgreSQL instance and commit atomically."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Colocate <code>Inventory</code>, <code>Order</code>, and <code>OrderItem</code> inside the same <strong>regionally partitioned PostgreSQL database</strong> and execute <code>POST /v1/orders</code> inside a single ACID transaction on the <strong>Leader</strong>:</p>
  <ol>
    <li>Verify client <code>Idempotency-Key</code> (unique constraint on <code>(customer_id, idempotency_key)</code>).</li>
    <li>Sort basket <code>item_id</code>s lexicographically to prevent multi-item deadlocks.</li>
    <li>Execute conditional atomic updates: <code>UPDATE inventory SET available_qty = available_qty - :qty WHERE dc_id = :dc AND item_id = :id AND available_qty &gt;= :qty</code> (or <code>SERIALIZABLE</code> / row locks in sorted key order).</li>
    <li>If any item affects <code>0</code> rows, <code>ROLLBACK</code> the entire transaction cleanly and return <code>409 Conflict</code>; otherwise insert <code>Order</code> + <code>OrderItem</code> + an Outbox event and <code>COMMIT</code>.</li>
  </ol>
  <p><strong>Challenges:</strong> Couples order writes and inventory updates onto one database engine per region, requiring regional sharding and read replicas so 20k QPS availability browsing never contends with order writes — plus optional Redis Lua pre-checkout holds when UX requires a 10-minute cart reservation timer.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="inventory-reservation" title="Gopuff Inventory Reservation & Dark Store Dispatch Engine" />

<PatternCallout
  pattern="Scaling Reads"
  href="/technical-knowledge/system-design/scaling-reads"
  summary="A 200:1 read-to-write ratio (20,000 availability QPS vs. ~115 avg orders/sec) lets us decouple read scaling onto Redis + regionally partitioned PostgreSQL read replicas while keeping strongly consistent multi-item orders on a clean single-DB ACID leader."
/>

---

## 4. Potential Deep Dives

### 1) Incorporating Real-Time Traffic & Drive Time Without Blowing Latency

Fulfilling a "1-hour delivery" promise requires knowing actual road travel time, not bird-flight distance.

<SolutionTierAccordion
  tier="bad"
  title="Call External Travel Time Service for All 10,000 DCs"
  summary="Sync DC coordinates in memory, then query a routing engine for every store."
>
  <p><strong>Approach:</strong> Maintain the list of 10,000 DCs in memory and query an external Mapbox / Google Distance Matrix / internal OSRM service to find every DC under 60 minutes.</p>
  <p><strong>Challenges:</strong> Sending 10,000 origin-destination pairs per availability call at 20,000 QPS equals <strong>200 million matrix evaluations/sec</strong> — astronomically slow and prohibitively expensive.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Spatial Pruning (In-Memory H3/Radius + Bounded Routing Call)"
  summary="Eliminate 99.9% of DCs in sub-millisecond RAM lookup, then query live traffic routing on just 3–10 candidates."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ol>
    <li><strong>Stage 1 (In-memory R-tree / Uber H3 index):</strong> Every Nearby Service pod loads all 10,000 DCs (~2 MB) and updates them via a 5-minute background refresh. On request, a spatial lookup filters DCs within a generous 60-mile (or H3 k-ring) envelope in <code>&lt;1 ms</code>, leaving 3–10 realistic candidates.</li>
    <li><strong>Stage 2 (External Travel Time Service + Edge Cache):</strong> Query the routing engine in a single batched matrix call for only those 3–10 DCs, subtracting a warehouse picking SLA buffer (e.g., 15 min pick/pack &rarr; &le;45 min drive time). Cache quantized results by <code>(h3_res8_customer_cell, dc_id)</code> for 2–5 minutes to slash external routing QPS by &gt;90%.</li>
    <li><strong>Circuit Breaker Fallback:</strong> If the external Travel Time Service exceeds its 30 ms timeout budget, fall back gracefully to cached historical traffic speeds or conservative polygon boundaries so catalog browsing stays at 99.99% availability.</li>
  </ol>
</SolutionTierAccordion>

### 2) Scaling Availability Reads to 20,000 QPS Under `&lt;100 ms`

Even after pruning to 2–4 servicing DCs per request, hitting a single primary PostgreSQL instance at 20,000 QPS would saturate connections and starve critical `POST /v1/orders` commits. Solve this with three complementary layers:

1. **Redis Write-Invalidated Cache (Short TTL + Request Coalescing):**
   - Cache each DC's active SKU availability map (`dc:{dc_id}:inventory`, ~4,000 SKUs × 32 B ≈ **128 KB per DC**, or **~1.28 GB total** across all 10,000 DCs) in Redis Cluster with a **60-second safety TTL**.
   - Whenever `Order Service` commits an order (or a dark store restocks/zeros an item), asynchronously publish an invalidation/delta update via Transactional Outbox &rarr; Kafka (or direct post-commit Redis update) for only the affected `(dc_id, item_id)` keys.
   - Use **request coalescing (`singleflight`)** on cache misses so 500 concurrent shoppers browsing the same neighborhood after an invalidation trigger only 1 replica query instead of 500.
2. **Regional Partitioning (Co-located Locality):**
   - Partition `Inventory`, `Order`, and `OrderItem` by **`region_id`** (for example, the 3-digit ZIP prefix or metro shard ID such as `us-east-phl`).
   - Because all qualifying DCs within a 1-hour drive almost always share the same metro `region_id` (or at most 2 bordering regions), availability queries and multi-item orders route to **1–2 regional database shards** — never a global scatter-gather across 10,000 DCs.
3. **Read-Replica Isolation for Availability vs. Leader for Orders:**
   - Route `GET /v1/availability` cache misses exclusively to **PostgreSQL Read Replicas**, where sub-second replication lag (typically 10–50 ms) is completely acceptable for browsing.
   - Route `POST /v1/orders` strictly to the **Regional Leader**, preserving zero-lag linearizable reads/writes for final checkout validation.

### 3) Preventing Double-Selling Under Flash Spikes, Cart Holds & Physical Drift

What if the product team also wants a **10-minute cart reservation hold** during checkout (so items aren't snatched mid-Apple-Pay), or what happens when physical warehouse reality diverges from the database?

- **Deadlock-Free Multi-Item SQL Locking:** Inside PostgreSQL, never use naked `SELECT ... FOR UPDATE` on unsorted item lists. Always **sort `item_id`s ascending** before locking or updating rows (`UPDATE inventory ... WHERE dc_id = $1 AND item_id = $2 AND available_qty >= $3`). A single conditional `UPDATE ... RETURNING` acquires the row lock and validates stock in one B+Tree index probe without round-trips, avoiding connection pool exhaustion and eliminating circular wait deadlocks.
- **Sub-Millisecond Redis Lua Checkout Holds (When Pre-Checkout Holds Are Needed):** If holding stock for 10 minutes while a user types payment details, execute an atomic **Redis Lua script** that checks `available >= qty`, decrements `available`, increments `reserved`, and stores `hold:{reservation_id}` with a 600-second TTL:

```lua
-- KEYS[1] = dc:{dc_id}:sku:{item_id}:available
-- KEYS[2] = dc:{dc_id}:sku:{item_id}:reserved
-- ARGV[1] = quantity, ARGV[2] = hold_key, ARGV[3] = ttl_seconds
local available = tonumber(redis.call('GET', KEYS[1]) or '0')
local qty = tonumber(ARGV[1])
if available >= qty then
  redis.call('DECRBY', KEYS[1], qty)
  redis.call('INCRBY', KEYS[2], qty)
  redis.call('SET', ARGV[2], qty, 'EX', tonumber(ARGV[3]))
  return 1
end
return 0
```

- **Reliable Expiration Rollback (Don't Trust Keyspace Notifications Alone):** Redis Keyspace Notifications (`__keyevent@0__:expired`) are **fire-and-forget** — if a worker restarts during the millisecond an event fires, the expired reservation leaks stock permanently! Always pair TTL holds with a **durable delayed-queue / Postgres `expires_at` reaper** (scanning `WHERE status = 'HELD' AND expires_at < NOW()` every 10–30 seconds) to guarantee abandoned holds always return to `available_qty`.
- **Physical Warehouse Drift & Offline-First Dark Stores:** Dropped jars, theft, or miscounts create drift between digital `available_qty` and the shelf. When a picker taps **"Out of Stock"** on their warehouse scanner, immediately force `available_qty = 0` in Postgres + Redis to halt further orders and push a one-tap substitution prompt to the customer. Each dark store also acts as an autonomous failure domain with local tablet buffering so brief ISP drops never halt active picking.

### 4) Dark Store Picking & Dynamic Order Batching (Extension)

If the interviewer extends scope into fulfillment efficiency after dispatch:
- **Sub-3-Minute Picking:** Route committed orders via WebSocket to warehouse picking tablets ordered by aisle/bin coordinates.
- **60-Second Dynamic Batching (VRPTW):** Instead of dispatching 1 driver per order, batch **2–3 packed orders** destined for adjacent Uber H3 Resolution-9 cells (~100 m hexagons) every 60 seconds using a Clarke-Wright Savings heuristic — cutting delivery cost per drop by ~40% while enforcing a hard constraint that no customer's 60-minute total delivery SLA is violated.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Defines clean APIs and core tables, separates availability reads from ordering writes, and avoids basic race conditions.',
    bar: [
      'Passes lat/long on both availability and order endpoints to enforce the 1-hour delivery boundary.',
      'Models DistributionCenter, Item, Inventory, and Order cleanly without missing cardinality links.',
      'Recognizes why naive read-then-write ordering oversells stock and proposes a transactional SQL or lock-based fix.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through HLD, spots the 20k QPS read skew early, and resolves traffic routing + consistency trade-offs proactively.',
    bar: [
      'Replaces SQL Haversine with two-stage pruning (in-memory bounding box/H3 -> Travel Time Service on few candidates).',
      'Explains why colocated Postgres ACID transactions beat fragile Redis + SQL distributed locks (crash gaps & deadlocks).',
      'Scales availability to 20k QPS (sub-100 ms) via Redis caching + write invalidation, regional partitioning, and read replicas.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates production failure modes before being prompted and anchors design in hardware/operational reality.',
    bar: [
      'Prevents multi-item deadlocks via deterministic SKU lock sorting and handles hot-SKU contention / idempotency keys.',
      'Designs graceful routing degradation (H3 cell caching + circuit breaker fallback) and durable expired-hold reconciliation.',
      'Addresses physical-to-digital inventory drift (picker overrides, cycle counts, autonomous dark-store failure domains).',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Local Quick-Commerce (Gopuff) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Core Asymmetry Immediately:** Quick commerce has a **~200:1 read-to-write ratio** (`20,000 QPS` availability browsing vs. `~115 avg / 1,000 peak` orders/sec) AND **split consistency requirements** — browsing tolerates seconds of lag, whereas ordering demands zero overselling of physical shelf stock.
2. **Quantify the Small Footprint of DCs:** Only **10,000 dark stores** exist (~2 MB of coordinates). Keeping all DCs in application RAM makes coarse geospatial pruning sub-millisecond (`&lt;1 ms`) without touching a database.
3. **Establish Regional Failure Domains Early:** Partition data by `region_id` (metro area / 3-digit ZIP prefix) so every read and multi-item transaction stays confined to 1–2 regional shards rather than doing global distributed transactions.
4. **Account for Physical World Reality:** Software ACID transactions do not stop dropped milk cartons — build picker out-of-stock overrides, idempotent checkouts, and cycle-count reconciliation into Day-2 operations.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just use PostGIS or a Haversine `WHERE` clause in PostgreSQL to find stores within 10 miles?"
* **Junior/Mid Answer:** *"Yes, a PostGIS spatial index (`GIST`) easily finds all dark stores within a 10-mile radius."*
* **Principal Rebuttal:** *"Distance is not drive time. A dark store 2 miles away across a river with one congested bridge can take 55 minutes, while a store 8 miles up an expressway takes 14 minutes. Use **two-stage pruning**: filter the 10,000 in-memory DCs down to 3–10 candidates within a generous 60-mile / H3 envelope in `&lt;1 ms`, then call the **Travel Time Estimation Service** (cached by H3 cell) only on those few candidates."*

#### Trap 2: "Let's put inventory in Redis for speed and orders in Postgres, coordinated with a distributed Redis lock!"
* **Junior/Mid Answer:** *"Yes, distributed locks on each item let Redis handle fast inventory checks while Postgres stores durable orders."*
* **Principal Rebuttal:** *"Splitting inventory and orders across two engines without 2PC introduces **crash-consistency gaps** (decrementing Redis then crashing before Postgres commits silently destroys sellable inventory) and **multi-item lock-order deadlocks** when two baskets overlap in opposite order. Colocating `Inventory` and `Order` in one **regionally partitioned PostgreSQL leader** gives atomic multi-item rollback for free, and sorting `item_id`s before conditional `UPDATE`s eliminates deadlocks."*

#### Trap 3: "Just listen to Redis Keyspace Notifications to release abandoned 10-minute checkout holds!"
* **Junior/Mid Answer:** *"Yes, when the 600-second Redis key expires, `__keyevent@0__:expired` triggers a worker to restore available stock."*
* **Principal Rebuttal:** *"Redis Pub/Sub and Keyspace Notifications are **at-most-once and non-persistent**. If the listener pod restarts or drops a TCP packet when a key expires, that hold event is gone forever and physical stock stays permanently locked in `reserved`. Always back TTL holds with a **durable delayed job or PostgreSQL `expires_at` reaper** so abandoned carts are guaranteed to roll back."*

#### Trap 4: "To guarantee fresh inventory on the catalog page, shouldn't `GET /availability` also query the Postgres Leader?"
* **Junior/Mid Answer:** *"Yes, reading from the leader prevents users from ever seeing an out-of-stock item on the catalog screen."*
* **Principal Rebuttal:** *"Routing **20,000 availability QPS** to the transactional leader saturates CPU and connection pools, starving actual `POST /v1/orders` commits. Serve browsing from **Redis (60s TTL + write invalidation) and Read Replicas** (`&lt;100 ms`), and let the Postgres Leader enforce strict truth at checkout time — a user occasionally hitting a `409` on the last unit is infinitely better than taking down checkout for everyone."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **1-hour delivery radius** | "Query DCs within X miles using SQL Haversine." | "In-memory 60-mile / H3 pruning (2 MB RAM) &rarr; batched **Travel Time Service** on 3–10 candidates + H3 cell cache." |
| **Multi-item consistency** | "Use distributed locks across Redis and SQL." | "Colocated **PostgreSQL ACID transaction** on regional leader with **sorted `item_id`** conditional updates (zero crash gap, zero deadlock)." |
| **Scaling 20k read QPS** | "Add a generic cache in front of the database." | "1.28 GB Redis inventory cache (write-invalidated) + `singleflight` + **region-partitioned Read Replicas** (`&lt;100 ms`)." |
| **Physical shelf drift** | "The database always knows exact inventory." | "Picker **Out-of-Stock** override zeros Redis/DB immediately + customer substitution flow + daily cycle counts." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Handling Contention](/technical-knowledge/system-design/handling-contention)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Proximity Search & Geospatial Indexes](/technical-knowledge/system-design/proximity-search-geospatial-indexes)
- [System Design Knowledge Base](/system-design)
