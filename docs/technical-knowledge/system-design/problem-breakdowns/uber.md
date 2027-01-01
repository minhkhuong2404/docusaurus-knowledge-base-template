---
id: uber
title: Design a Real-Time Ride-Hailing & Dynamic Dispatch Service Like Uber
sidebar_label: 13. Uber (Ride-Hailing & Dispatch)
description: Staff-level system design breakdown for a real-time ride-hailing platform with 2M/sec GPS telemetry, Redis Geospatial & Uber H3 indexing, atomic Redis driver locking, geo-partitioned Kafka queues, and durable dispatch orchestration.
tags: [system-design, problem-breakdowns, real-time-updates, geospatial, uber-h3, redis, kafka, distributed-locks]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Uber (Ride-Hailing & Dynamic Dispatch)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/proximity-search-geospatial-indexes' },
    { label: 'Multi-step Processes', href: '/technical-knowledge/system-design/long-running-tasks' },
  ]}
  companies={['Amazon', 'Google', 'Meta', 'Salesforce', 'Uber', 'Lyft']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Real-Time Ride-Hailing Platform?]
A ride-hailing service (such as Uber, Lyft, or Grab) connects passengers seeking point-to-point transit with nearby available drivers in real time. Under the hood, it combines an ultra-high-throughput geospatial telemetry pipeline, an exclusive single-driver dispatch lock, a stateful trip lifecycle machine, and regional supply-and-demand pricing.
:::

### Functional Requirements

**Core Requirements**
1. **Fare & ETA Estimation:** Riders enter a pickup location and drop-off destination and receive an upfront fare quote and estimated arrival time.
2. **Ride Request from Estimate:** Riders confirm and request a ride tied to a valid fare estimate.
3. **Driver Location Streaming & Matching:** Active drivers continuously stream GPS coordinates; the system matches each ride request with an optimal nearby available driver.
4. **Driver Acceptance & Navigation:** Matched drivers receive an offer with a **10-second acceptance window** to accept or decline; upon acceptance, the driver receives pickup coordinates and turn-by-turn routing while the trip advances through its lifecycle (`REQUESTED` → `OFFERED` → `ACCEPTED` → `ARRIVED` → `IN_PROGRESS` → `COMPLETED`).

**Below the Line (Out of Scope)**
- Rider and driver ratings, tipping, and post-trip reviews
- Advance scheduled rides and multi-stop itineraries
- Multiple vehicle classes (`UberX`, `XL`, `Comfort`, `Black`) and carpool splitting

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale math drive the architecture of Uber's dispatch engine?"
  hint="Calculate driver GPS write throughput first, then think about matching consistency, peak bursts, and acceptance timeouts."
>
  <ul>
    <li><strong>Extreme location write load:</strong> 10 million active drivers pinging every 5 seconds equals <strong>2,000,000 location updates/sec</strong> — writing that directly to a cloud NoSQL store like DynamoDB at \$1.25 per million WRUs would cost <strong>&gt; \$200,000/day</strong>!</li>
    <li><strong>Bounded match latency:</strong> Complete matching (or fail cleanly) within <strong>&lt;1 minute</strong>, with each driver offer expiring in <strong>10 seconds</strong>.</li>
    <li><strong>Strict exclusive dispatch:</strong> A single driver must never be offered or assigned to two rides concurrently.</li>
    <li><strong>Localized burst throughput:</strong> Absorb <strong>100,000+ simultaneous ride requests</strong> from one hotspot (stadium exit, airport, New Year's Eve) with zero dropped requests.</li>
    <li><strong>Cellular resilience:</strong> Handle intermittent mobile drops in tunnels and urban canyons with <code>99.99%</code> booking availability.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Active drivers & location ingress:** **10 million active drivers** pinging every **5 seconds** → **2,000,000 location updates/sec**.
- **Telemetry bandwidth & raw volume:** At ~50 bytes/ping (`driverId` + `lat/lng` + `bearing` + `status` + `timestamp`), raw ingress is **~100 MB/s (800 Mbps)**, or **~8.6 TB/day** if stored raw. Writing 172.8B updates/day directly to DynamoDB (\$1.25/M WRUs) exceeds **\$216,000/day** — proving immediately that live coordinates belong in **volatile in-memory spatial stores**, not durable disk-backed tables.
- **Trip request throughput:** ~20M daily trips (~230 avg QPS), spiking to **100,000+ requests** in localized geographic bursts.
- **In-memory spatial footprint:** 10M active driver entries × ~128 bytes (hash + geospatial index + metadata) ≈ **~1.3 GB** of RAM globally (easily sharded across regional Redis clusters).

**Core Requirements**
1. **Sub-Minute Match Latency:** Match riders with a driver (or surface a clean "no drivers available" outcome) within **`&lt;1 minute`**, with **`&lt;2 s`** end-to-end location freshness.
2. **Strong Matching Consistency:** Guarantee strict mutual exclusion so **1 driver is matched to at most 1 ride** at any instant.
3. **Peak Hotspot Absorption:** Sustain **100,000+ concurrent requests** from a single metro hotspot without dropping requests or stalling unrelated neighborhoods.
4. **High Availability & Mobile Resilience:** Maintain **99.99% uptime** on location ingestion and ride booking while tolerating mobile network jitter and tunnel disconnects.

**Below the Line (Out of Scope)**
- GDPR data-erasure workflows and regulatory retention audits
- Full cross-region active-active disaster recovery playbooks
- Observability dashboards, alerting thresholds, and CI/CD pipelines

---

## 2. The Set Up

### Planning the Approach

Uber is a **stateful, latency-sensitive geospatial coordination engine** split across two radically asymmetric paths:
1. A **2M QPS firehose** of ephemeral driver GPS pings that prioritizes low-latency in-memory indexing over disk durability.
2. A **strictly consistent transactional dispatch loop** that coordinates fare locking, spatial candidate ranking, exclusive 10-second driver offers, and trip state transitions.

Establish the core entities, public/internal APIs, and end-to-end data flow first so every subsequent scaling decision traces directly back to a concrete bottleneck.

### System Interface & API Contracts

```http
# 1. Request an upfront fare & ETA quote (Rider -> Ride Service)
POST /v1/fares
Authorization: Bearer <rider_jwt>
Content-Type: application/json

{
  "pickupLocation": { "latitude": 37.7749, "longitude": -122.4194 },
  "destination": { "latitude": 37.7833, "longitude": -122.4167 }
}
```

Example `200 OK` fare quote:

```json
{
  "fareId": "fare_882104",
  "amountCents": 1850,
  "currency": "USD",
  "surgeMultiplier": 1.25,
  "estimatedPickupSeconds": 240,
  "expiresAt": "2027-01-01T12:05:00Z"
}
```

```http
# 2. Request a ride from an active fare quote (Rider -> Ride Service)
POST /v1/rides
Authorization: Bearer <rider_jwt>
Idempotency-Key: ride_req_991823
Content-Type: application/json

{
  "fareId": "fare_882104"
}
```

```http
# 3. Stream driver location update (Driver App -> Location Service; or persistent gRPC/WS)
POST /v1/drivers/location
Authorization: Bearer <driver_jwt>
Content-Type: application/json

{
  "latitude": 37.7752,
  "longitude": -122.4189,
  "bearingDegrees": 84.5,
  "timestampMs": 1798761600000
}
# Note: driverId is ALWAYS extracted from the verified JWT — never trusted from the payload.
```

```http
# 4. Accept or decline a dispatch offer (Driver App -> Ride Service)
PATCH /v1/rides/{rideId}
Authorization: Bearer <driver_jwt>
Content-Type: application/json

{
  "action": "ACCEPT"
}
```

### Data Flow & Core Entities

1. **Quote:** Rider submits pickup and drop-off coordinates; the Ride Service calls a mapping/routing engine for road distance and ETA, applies regional surge pricing, and persists an immutable `Fare` quote with a short TTL (e.g., 3–5 minutes).
2. **Request:** Rider confirms the `fareId`; the Ride Service validates ownership and expiration, writes a `Ride` record in `REQUESTED` status, and enqueues it for matching.
3. **Stream & Index:** Active drivers continuously push GPS coordinates to the Location Service, updating an ephemeral in-memory spatial index keyed by driver status (`AVAILABLE` vs. `ON_TRIP`).
4. **Match & Lock:** The Ride Matching Service searches nearby available drivers around the pickup point, ranks top candidates by street-network ETA, acquires an exclusive 10-second lock on the chosen driver, and pushes the offer via WebSocket / APNs / FCM.
5. **Accept & Navigate:** If the driver accepts within 10 seconds (`PATCH /v1/rides/{rideId}`), the ride transitions to `ACCEPTED`, the driver is marked `ON_TRIP`, and pickup coordinates plus route polyline are returned for turn-by-turn navigation. If declined or expired, matching advances to the next candidate.

| Entity | Key Fields | Storage Tier | Purpose |
| :--- | :--- | :--- | :--- |
| `Rider` | `riderId`, `name`, `defaultPaymentId`, `status` | Relational DB (PostgreSQL) | Rider identity and billing account metadata |
| `Driver` | `driverId`, `vehicleInfo`, `status` (`OFFLINE`, `AVAILABLE`, `ON_TRIP`) | PostgreSQL + Redis State | Authoritative driver profile and live availability |
| `Fare` | `fareId`, `riderId`, `pickup`, `destination`, `amountCents`, `surgeMultiplier`, `expiresAt` | PostgreSQL / Redis TTL | Locked upfront price quote preventing bait-and-switch |
| `Ride` | `rideId`, `fareId`, `riderId`, `driverId`, `status`, `createdAt`, `acceptedAt` | PostgreSQL (Geo-Sharded) | Transactional trip state machine and audit ledger |
| `Location` | `driverId`, `lat`, `lng`, `h3Index`, `bearing`, `updatedAt` | In-Memory Redis / H3 | Ephemeral live coordinates (~5s freshness, non-durable) |

---

## 3. High-Level Design

Build the architecture against each Functional Requirement, progressing from fragile synchronous designs toward resilient, production-grade patterns.

### 1) Rider Inputs Pickup & Destination and Receives a Fare Estimate

The Rider Client sends `POST /v1/fares` through the **API Gateway** to the **Ride Service**. The Ride Service queries a **3rd-Party or Internal Road Routing Engine** (e.g., Google Maps / OSRM over Contraction Hierarchies) to compute driving distance and baseline ETA, multiplies by the current regional surge factor, persists a time-bounded `Fare` row, and returns the quote. Persisting the `Fare` guarantees the rider is charged the quoted price even if traffic shifts during the 30-second booking flow.

### 2) Rider Requests a Ride from the Estimate

<SolutionTierAccordion
  tier="bad"
  title="Synchronous Direct RPC to Matching Engine"
  summary="POST /v1/rides blocks on an HTTP call to Matching until a driver accepts or 60s elapses."
>
  <p><strong>Approach:</strong> The Ride Service writes the <code>Ride</code> row and holds the client HTTP connection open while synchronously polling drivers for up to 60 seconds.</p>
  <p><strong>Challenges:</strong> Ties up API Gateway and Ride Service worker threads for tens of seconds per user; during a 100k-request stadium exit burst, thread pools saturate instantly and incoming ride requests fail with <code>503 Service Unavailable</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Idempotent Persistence + Async 202 Accepted Dispatch Pipeline"
  summary="Persist Ride in REQUESTED state, publish to geo-partitioned matching queue, and stream updates back."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Validate <code>fareId</code> and <code>Idempotency-Key</code>, persist <code>Ride</code> with status <code>REQUESTED</code>, enqueue a match task onto a geo-partitioned message log (or durable workflow), and immediately return <strong>HTTP 202 Accepted</strong>. The rider client receives live matching progress and driver assignment over a persistent WebSocket/SSE channel (falling back to push notifications).</p>
  <p><strong>Challenges:</strong> Requires careful idempotency handling so client retries neither create duplicate rides nor charge double cancellation fees.</p>
</SolutionTierAccordion>

### 3) Match Rider with a Nearby Available Driver

<SolutionTierAccordion
  tier="bad"
  title="Write Every GPS Ping to a Relational / NoSQL DB and Scan Lat/Lng Ranges"
  summary="Persist 2M updates/sec to DynamoDB or Postgres and query bounding boxes with SQL."
>
  <p><strong>Approach:</strong> The Location Service writes every 5-second ping to a primary database table and executes bounding-box range queries (<code>WHERE lat BETWEEN ... AND lng BETWEEN ...</code>) during matching.</p>
  <p><strong>Challenges:</strong> Collapses immediately on both cost and physics — 2M writes/sec exceeds <strong>\$216,000/day</strong> in DynamoDB WRUs alone, and 2D bounding-box scans on independent 1D B-trees degrade into expensive index intersection or full partition scans.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Client/Gateway Batching + PostGIS / QuadTree Geospatial Database"
  summary="Buffer GPS pings for 15–30 seconds and write batches into a disk-backed spatial index."
>
  <p><strong>Approach:</strong> Aggregate pings in memory and flush batches into PostgreSQL/PostGIS (R-Tree/GiST) or a sharded QuadTree service.</p>
  <p><strong>Challenges:</strong> Batching introduces stale positions (a car moving at 60 mph travels over 400 meters in 15 seconds), and disk-backed B-tree/R-tree page mutations still struggle under millions of concurrent coordinate churn updates.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="In-Memory Spatial Index (Redis Geospatial / Uber H3) + Streaming Ingestion"
  summary="Route driver pings via persistent gRPC/WebSockets into sharded in-memory spatial sets (&lt;1 ms lookup)."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Drivers stream GPS pings over persistent <strong>gRPC / WebSocket</strong> connections to Location Gateways, eliminating per-ping TLS/HTTP header overhead and saving mobile battery. Updates land in sharded in-memory <strong>Redis Geospatial</strong> sorted sets (or <strong>Uber H3</strong> hexagonal cell sets) with automatic staleness eviction (&gt;30s without a ping drops the driver from active search). The Ride Matching Service queries candidates in <code>&lt;1 ms</code>, filters <code>AVAILABLE</code> drivers, and ranks the top 5–10 by road-network ETA.</p>
  <p><strong>Challenges:</strong> Pure in-memory state can be lost on sudden node failure — mitigated cleanly because live driver fleets rebuild the entire spatial index naturally within 5 seconds of incoming pings!</p>
</SolutionTierAccordion>

### 4) Driver Accepts or Declines & Navigates to Pickup

Once the Matching Service selects the top candidate, it acquires an exclusive 10-second distributed lock on `driverId`, pushes the offer via WebSocket (with APNs/FCM fallback if backgrounded), and starts a 10-second countdown. The driver sends `PATCH /v1/rides/{rideId}` with `ACCEPT` or `DENY`:
- **On `ACCEPT`:** Ride Service verifies the lock/offer ownership via conditional update, transitions `Ride` to `ACCEPTED`, flips `Driver.status` to `ON_TRIP`, removes the driver from the available spatial pool, and returns pickup coordinates plus route geometry for navigation.
- **On `DENY` or 10-second timeout:** The lock releases/expires, the driver is skipped for this attempt, and the orchestrator dispatches the offer to the next ranked candidate.

<SystemDesignArchitectureDiagram systemType="geospatial-dispatch" title="Uber Real-Time Location Ingestion & Dynamic Dispatch Topology" />

<PatternCallout
  pattern="Real-time Updates"
  href="/technical-knowledge/system-design/proximity-search-geospatial-indexes"
  summary="Sustaining 2,000,000 GPS pings/sec with sub-second match queries requires separating ephemeral in-memory geospatial indexes (Redis GEO / Uber H3) from durable transactional ride ledgers, paired with persistent bi-directional connections."
/>

---

## 4. Potential Deep Dives

### 1) High-Frequency Location Updates, Geospatial Indexing & Adaptive Pinging

At **2M updates/sec**, disk-backed indexes fall over. Two in-memory spatial models dominate production ride-hailing:
- **Redis Geospatial (`GEOADD` / `GEOSEARCH`):** Encodes `(lat, lng)` as a **52-bit Geohash integer** stored inside a standard Redis Sorted Set (`ZSET`) keyed by city/region. Proximity queries execute in `O(N + M log N)` in RAM (`<1 ms` for a 5 km search). Because Redis `ZSET` members do not support individual per-member TTLs, pair `GEOADD` with a companion **timestamp `ZSET`** (`ZADD driver:last_seen {ts} {driverId}`) and run a lightweight periodic scrubber (`ZRANGEBYSCORE` + `ZREM`) to evict drivers who went offline or lost signal for `>30 seconds`.
- **Why Uber Built H3 Hexagons (vs. Square Geohashes):** Square grids and Geohashes have **two distinct neighbor distances**: 4 orthogonal neighbors at distance `1.0` and 4 diagonal neighbors at distance `√2 ≈ 1.414`, introducing corner bias and uneven k-ring expansions. **Uber H3** partitions Earth into **hierarchical hexagons** (e.g., Resolution 8, ~460m edge) encoded as **64-bit integers**. Every hexagon has exactly **6 equidistant neighbors**, making radial k-ring search and spatial smoothing mathematically uniform.
- **Resilience Without Heavy Disk Writes:** Even with Redis RDB snapshots + Sentinel HA, you never need synchronous `fsync` on every ping — if a shard fails over cold, **10M live drivers streaming every 5s repopulate the entire index in ~5 seconds**.
- **Client-Side Adaptive Location Intervals:** Instead of blindly pinging every 4–5 seconds, the driver SDK reads on-device speed, accelerometer/gyroscope turn events, and trip phase. An idling parked driver or a car cruising straight on an interstate can drop to **15–30s intervals**, while a driver approaching a pickup curb in dense downtown increases to **2s** — slashing fleet-wide ingress QPS and battery drain by **40–60%** without sacrificing ETA precision.

### 2) Exclusive Driver Locking (10-Second Window) & Double-Dispatch Prevention

What happens when two concurrent match workers pick the same `driverId` at the exact same millisecond?

<SolutionTierAccordion
  tier="bad"
  title="In-Memory Mutex + Local Timer"
  summary="Lock driverId inside the Matching Service process RAM with a local 10s setTimeout."
>
  <p><strong>Approach:</strong> Store a <code>Set&lt;driverId&gt;</code> in the Matching Service instance's memory and clear it after 10 seconds.</p>
  <p><strong>Challenges:</strong> Fails completely across horizontally scaled pods (Pod A and Pod B both lock and dispatch the same driver), and a pod crash drops the active offer state mid-flight.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Database Status Column (OUTSTANDING_REQUEST) + Cron Sweeper"
  summary="Mark Driver row busy in Postgres and run a periodic job to reset expired offers."
>
  <p><strong>Approach:</strong> Execute <code>UPDATE drivers SET status = 'OUTSTANDING_REQUEST' WHERE id = ? AND status = 'AVAILABLE'</code> and sweep stale locks via cron every 10–30 seconds.</p>
  <p><strong>Challenges:</strong> High lock contention on hot driver rows, unnecessary disk WAL writes for ephemeral 10-second offers, and if a worker crashes or the cron runs every 15s, drivers sit phantom-locked for up to 25+ seconds.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Atomic Redis Distributed Lock (10s TTL) + Fencing CAS in Postgres"
  summary="Acquire SET NX EX 10 (or atomic Lua CAS) in Redis; validate rideId/token on PATCH accept."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Acquire an exclusive lock in Redis with an atomic Lua script or <code>SET lock:driver:&#123;driverId&#125; &#123;rideId&#125; NX EX 10</code>. Only the worker holding the matching <code>rideId</code> value may extend or release the lock on decline.</p>
  <p><strong>Closing the Late-Accept Race:</strong> What if a driver taps <em>Accept</em> at 9.95 seconds, and network latency lands <code>PATCH /v1/rides/&#123;rideId&#125;</code> at 10.2 seconds after the Redis TTL expired and another rider claimed the driver? Run a conditional check inside Redis/Postgres verifying both <code>lock:driver:&#123;driverId&#125; == rideId</code> AND <code>Ride.status == 'OFFERED'</code> before committing <code>ACCEPTED</code> — otherwise return <code>409 Conflict ("Offer expired")</code>.</p>
</SolutionTierAccordion>

```lua
-- Atomic Redis Lua script: reserve driver exclusively for 10 seconds
-- KEYS[1]: lock:driver:{driverId}, KEYS[2]: driver:state:{driverId}
-- ARGV[1]: rideId, ARGV[2]: ttlSeconds (10)
if redis.call('EXISTS', KEYS[1]) == 1 then
  return 0 -- Already offered to another ride
end
local status = redis.call('HGET', KEYS[2], 'status')
if status ~= 'AVAILABLE' then
  return 0 -- Driver offline or already on trip
end
redis.call('SET', KEYS[1], ARGV[1], 'EX', tonumber(ARGV[2]))
return 1
```

### 3) Zero Dropped Requests at Peak & Durable 10-Second Offer Timeouts

A post-concert rush can unleash **100,000 ride requests** from one square kilometer within 60 seconds:
- **Geo-Partitioned Kafka Queue (No Dropped Requests):** Decouple `POST /v1/rides` from matching via Kafka topics partitioned by coarse **geo-cell / metro region**. Consumers scale horizontally on consumer lag and **commit offsets only after a match completes (or exhausts retries)** — ensuring zero dropped requests if matching pods crash.
- **Avoiding Head-of-Line (HoL) Blocking:** Strict FIFO consumption stalls healthy requests behind one slow retry loop. Keep matching workers non-blocking: emit the 10-second offer asynchronously and immediately pull the next ride request rather than sleeping 10 seconds on a consumer thread.
- **Handling 10s Driver Timeouts — SQS Delay Queue vs. Durable Execution:**
  - *Good (SQS Delay Queue):* Emit a 10-second delayed timeout check message when sending an offer. Works at scale, but creates messy edge races if the driver accepts right as the timeout fires, requiring careful state-machine guards everywhere.
  - *Great (Durable Execution — Temporal / AWS Step Functions):* Model each `RideMatchWorkflow` as a **durable state machine** that loops over candidate drivers (`SendOffer` → `Await(Signal("ACCEPT"|"DENY"), Timer(10s))`). If a worker crashes at second 6, another worker replays the event history deterministically and resumes the exact 4-second remaining timer with clean cancellation when `ACCEPT` arrives. Trade-off: adds workflow-engine operational footprint (history DB + worker fleet) for substantially cleaner distributed state correctness.

### 4) Geo-Sharding, Dynamic Surge Pricing & Road-Network ETA Routing

- **Geo-Sharding Across Cities & Borders:** Vertical scaling hits hardware limits and creates a single point of failure. Shard API gateways, Kafka clusters, Redis Geospatial nodes, and Postgres `Ride` databases by **city / coarse H3 parent cell** (consistent hashing per region) so London traffic never contends with Tokyo. When a pickup sits near a shard border, run a lightweight **scatter-gather query** across the 1–2 adjacent border shards.
- **Dynamic Surge Pricing (Flink + Gaussian Smoothing):** A Flink streaming job computes 10-second tumbling ratios of Demand (fare quotes + active requests) vs. Supply (`AVAILABLE` drivers) per H3 cell. Applying a **Gaussian spatial filter** across neighboring hexagons smooths multiplier transitions so riders cannot walk 50 meters across a street to drop surge from `2.4x` to `1.0x`.
- **Road-Network Routing & Urban Canyon Filtering:** Straight-line Euclidean distance fails catastrophically across rivers, highways, and one-way grids. Query **spatial candidate sets** first (top 20 nearest drivers by H3/Redis radius), then compute real **street-network ETAs** via an OSRM / Contraction Hierarchies routing service for the top 5–10 candidates. Clean noisy downtown GPS pings using **Kalman filtering + HMM map-matching** onto road segments.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes clean APIs, core schema, and a working end-to-end HLD using spatial indexing and basic locking.',
    bar: [
      'Designs core entities (Driver, Rider, Fare, Ride, Location) and clean REST/WebSocket contracts.',
      'Recognizes why SQL range scans fail and proposes Geohash, QuadTree, or Redis GEO.',
      'Implements at least a Good-tier locking mechanism to prevent double-dispatching a driver.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through HLD and drives deep dives into 2+ core bottlenecks with clear quantified trade-offs.',
    bar: [
      'Quantifies 2M GPS pings/sec (~$200k+/day in DynamoDB) to justify in-memory spatial stores.',
      'Designs atomic Redis TTL locking with late-accept race protection and geo-partitioned Kafka queues.',
      'Compares Geospatial options (Redis GEO vs. H3 hexagons) and road-network ETA vs. Euclidean distance.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Navigates 3+ deep dives end-to-end with production intuition, operational pragmatism, and novel insights.',
    bar: [
      'Evaluates Durable Execution (Temporal) vs. Delay Queues for 10s offer loops and crash recovery.',
      'Introduces adaptive client-side ping intervals, Gaussian surge smoothing, and border scatter-gather.',
      'Balances theoretical durability against practical recovery (e.g., 5s live-fleet Redis index rebuild).',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Uber (Ride-Hailing & Dispatch) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Split the Architecture Into Two Asymmetric Paths:** Separate the **2M/sec ephemeral location firehose** (throughput-first, rebuildable in RAM) from the **strictly consistent transactional dispatch loop** (1 driver → 1 ride invariant).
2. **Anchor With Cost & Physics Math Upfront:** 10M drivers ÷ 5s = 2M GPS writes/sec (~100 MB/s raw, `>\$200k/day` on DynamoDB WRUs), forcing an in-memory Redis Geospatial / H3 topology (~1.3 GB RAM).
3. **Define the Mutual-Exclusion & Timeout Boundaries Early:** Call out the **10-second driver offer window**, **&lt;1 minute total match SLA**, and **100k-request hotspot bursts** before drawing boxes.
4. **Close With Physical Realism:** Mention street-network ETAs over straight-line distance, adaptive mobile ping intervals, and geo-sharding with border scatter-gather.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we persist every driver GPS ping to DynamoDB or Cassandra so we never lose location data on a server crash?"
* **Junior/Mid Answer:** *"Yes, a scalable NoSQL store like DynamoDB or Cassandra handles high write throughput and gives us durability."*
* **Principal Rebuttal:** *"At **2M updates/sec** (172.8B writes/day), DynamoDB alone costs **&gt; \$200,000/day** — and for ephemeral coordinates that go stale in 5 seconds, paying for durable disk replication on every ping is pure waste. Keep live locations in **in-memory Redis Geospatial / H3 sets** (~1.3 GB RAM); if a shard fails over cold, live driver pings rebuild the entire spatial index naturally in ~5 seconds. Only stream sampled trip breadcrumbs asynchronously to Kafka/S3 for route audits."*

#### Trap 2: "Just put `SET driver_lock` in Redis with a 10-second TTL — if the driver accepts, we're good!"
* **Junior/Mid Answer:** *"Yes, Redis `SET NX EX 10` prevents two dispatchers from picking the same driver."*
* **Principal Rebuttal:** *"The TTL lock stops concurrent dispatchers, **but does not protect against a late accept**! If the driver taps Accept at 9.95 seconds and mobile latency delivers `PATCH /rides/{id}` at 10.2 seconds, the Redis TTL has already expired and another rider may have locked that driver. Always verify **both** the Redis lock ownership (`value == rideId`) **and** a conditional Postgres CAS (`WHERE status = 'OFFERED' AND driver_id IS NULL`) before confirming `ACCEPTED`."*

#### Trap 3: "Why not just use a single Kafka FIFO queue for ride requests so it's fair?"
* **Junior/Mid Answer:** *"A Kafka queue guarantees first-come, first-served fairness during peak demand."*
* **Principal Rebuttal:** *"Strict per-partition FIFO **causes head-of-line blocking** when a consumer blocks waiting 10 seconds for an unresponsive driver, stalling thousands of healthy stadium requests behind it. Partition Kafka by **geo-cell** for locality, commit offsets only after match initiation/handoff, and hand the 10-second retry/fallback loop to **non-blocking async workers or Durable Execution (Temporal)** so consumer throughput never stalls."*

#### Trap 4: "Finding the closest driver by Euclidean `(lat, lng)` distance is much faster than routing graphs — why bother with OSRM?"
* **Junior/Mid Answer:** *"Euclidean distance is O(1) math and gives us the nearest car instantly."*
* **Principal Rebuttal:** *"In real cities, the car 200 meters away across a river, divided highway, or one-way street might have an **11-minute driving ETA**, while a car 900 meters behind on the same avenue arrives in **2 minutes**. Use **two-stage matching**: fast in-memory spatial filtering (Redis `GEOSEARCH` / H3 k-ring) to grab the top 20 candidates in `&lt;1 ms`, then compute real **street-network ETAs** via Contraction Hierarchies / OSRM on the top 5–10."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Location storage** | "Store coordinates in DynamoDB or PostGIS." | "2M writes/sec costs &gt;\$200k/day in DynamoDB; use **in-memory Redis GEO / H3** (~5s live rebuild) + adaptive client pinging." |
| **Geospatial grid** | "Use Geohash bounding boxes." | "Square grids have √2 diagonal neighbor skew; **Uber H3 hexagons** give 6 equidistant neighbors for uniform k-rings &amp; surge smoothing." |
| **Driver offer lock** | "Update `driver.status` in SQL with a cron job." | "Use **Redis `SET NX EX 10` (or Lua CAS)** + late-accept fencing check against `Ride.status == 'OFFERED'`." |
| **Timeout retries** | "Sleep 10s on the consumer or use a cron table." | "Avoid HoL blocking via **geo-partitioned Kafka** + **Durable Execution (Temporal)** or guarded delay queues." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Proximity Search & Geospatial Indexes](/technical-knowledge/system-design/proximity-search-geospatial-indexes)
- [Real-Time Updates & Streaming Protocols](/technical-knowledge/system-design/real-time-updates)
- [Handling Contention & Distributed Locks](/technical-knowledge/system-design/handling-contention)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Long-Running Tasks & Durable Execution](/technical-knowledge/system-design/long-running-tasks)
