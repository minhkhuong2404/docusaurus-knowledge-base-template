---
id: ticketmaster
title: Design a High-Concurrency Ticket Booking Platform Like Ticketmaster
sidebar_label: 4. Ticketmaster (Ticket Booking)
description: Staff-level system design breakdown for a high-concurrency event ticketing platform handling viral 10M-user drops, virtual waiting rooms, atomic Redis Lua seat holds, Elasticsearch CDC search, and zero double booking.
tags: [system-design, problem-breakdowns, handling-contention, scaling-reads, redis, postgresql, elasticsearch, stripe]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Ticketmaster

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Dealing with Contention', href: '/technical-knowledge/system-design/handling-contention' },
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['Meta', 'Apple', 'Amazon', 'Google', 'Uber']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is Ticketmaster?]
Ticketmaster is an event ticketing platform where fans discover concerts, sports games, and live shows, inspect interactive stadium seat maps in real time, temporarily hold seats during checkout, and purchase cryptographically verified digital tickets. The defining engineering challenge is surviving extreme flash-crowd spikes (millions of fans hitting a 50,000-seat stadium drop at 10:00 AM) while guaranteeing **zero double booking**.
:::

### Functional Requirements

**Core Requirements**
1. **Browse Events & Interactive Seat Maps:** Users view event details alongside live, interactive venue seating charts showing available, held, and booked seats.
2. **Search Events:** Users search events by keyword, performer, venue/location, date range, and event category with typo tolerance.
3. **Temporary Hold & Ticket Booking:** Users atomically lock chosen seats for **10 minutes** (`600 s`), complete payment via an external processor (e.g., Stripe), and receive digital tickets (QR/barcodes). During massive viral drops, a **Virtual Waiting Room** queues surplus demand fairly to protect core reservation systems.

**Below the Line (Out of Scope)**
- Viewing a user's historical order and past-event archive
- Organizer / admin event creation, venue onboarding, and seat-map authoring tools
- Dynamic surge pricing and secondary ticket resale marketplaces

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale realities separate Ticketmaster from a typical CRUD e-commerce site?"
  hint="Contrast the CAP trade-off between browsing and booking, then estimate the flash-crowd spike on a major stadium drop."
>
  <ul>
    <li><strong>Split CAP priorities:</strong> Favor high availability (<code>AP &gt; CP</code>) for browsing and search, but strict strong consistency (<code>CP &gt; AP</code>) for seat reservation and checkout — selling one seat twice is catastrophic.</li>
    <li><strong>Flash-crowd contention:</strong> Up to <strong>10M concurrent fans</strong> targeting a single 50,000-seat event at sale open (100x–500x normal load; ~500,000 QPS peak if unthrottled).</li>
    <li><strong>Heavy read skew:</strong> Roughly <strong>100:1 read-to-write ratio</strong> as users refresh event pages and seat maps far more often than they lock seats.</li>
    <li><strong>Search latency:</strong> Sub-500 ms (<code>&lt;500 ms</code> p99) full-text and fuzzy search across artist, venue, and date filters.</li>
    <li><strong>Storage footprint:</strong> ~5B seat records over 5 years ≈ <strong>1 TB</strong> — this is a <em>concurrency and burst-shaping problem</em>, not a big-data volume problem.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Registered user base:** ~50M users.
- **Viral drop contention:** **10M users** converging on **1 stadium event** (50,000 seats) at 10:00:00 AM; unshaped burst arrivals hit ~500,000 QPS across a 10–20 second launch window.
- **Traffic asymmetry:** **100:1 read-to-write ratio** across catalog browsing, seat-map refreshes, and checkout mutations.
- **5-year relational storage:** 100,000 events/year × 5 years = 500,000 events × 10,000 average seats = **5B seat rows** × ~200 bytes ≈ **1 TB** (easily fits in partitioned PostgreSQL).

**Core Requirements**
1. **Strict Consistency for Booking (`CP > AP`):** A single seat must never be double-sold under concurrent clicks, retries, or partial failures.
2. **High Availability for Discovery (`AP > CP`):** Event pages and search remain fast and available even when checkout queues are saturated.
3. **Sub-Second Search & Seat-Map Reads:** Search queries complete in **`&lt;500 ms` p99**; cached event views return in **`&lt;50 ms`**.
4. **Flash-Crowd Surge Tolerance:** Absorb **100x–500x traffic spikes** without cascading database lock timeouts or connection-pool exhaustion.
5. **Reliable Hold Expiry & Payment Reconciliation:** Abandoned 10-minute holds return promptly to inventory, and late payment webhooks after hold expiration never corrupt seat ownership.

**Below the Line (Out of Scope)**
- GDPR data-deletion workflows and regional data residency mechanics
- PCI-DSS Level 1 card vaulting internals (offloaded to Stripe.js tokenization)
- CI/CD pipelines, backup drills, and deep ML bot-fingerprinting models

---

## 2. The Set Up

### Planning the Approach

Ticketmaster is a **dual-regime architecture**:
1. A **read-heavy discovery and seat-map tier** that optimizes for caching, CDN edge hits, and inverted-index search (`AP > CP`).
2. A **high-contention finite-inventory booking tier** where 50,000 seats sit behind atomic in-memory locking, queue admission control, and ACID database commits (`CP > AP`).

Start by locking down the API contracts and relational/in-memory entities, then evolve each requirement from naive designs into production-grade patterns.

### System Interface & API Contracts

```http
# 1. View event details, venue seat-map layout, and current seat states
GET /v1/events/{eventId}

# 2. Search events with keyword, date window, location, and pagination
GET /v1/events/search?keyword=taylor+swift&city=seattle&start=2027-06-01&end=2027-09-01&type=concert&page=1&pageSize=20

# 3. Atomically hold seats for 10 minutes (requires admitted queue JWT on hot drops)
POST /v1/events/{eventId}/seats/hold
Authorization: Bearer <queue_jwt>
Idempotency-Key: hold_9a8f2-1082
Content-Type: application/json
{
  "ticketIds": ["tkt_sec102_a14", "tkt_sec102_a15"]
}

# 4. Initiate checkout & receive Stripe PaymentIntent client secret
POST /v1/bookings/checkout
Idempotency-Key: chk_4410b-9921
Content-Type: application/json
{
  "reservationId": "res_8819203",
  "paymentToken": "pm_card_visa_4421"
}

# 5. Asynchronous payment confirmation from Stripe (verified via HMAC signature)
POST /v1/webhooks/stripe
```

Example `GET /v1/events/{eventId}` response (`200 OK`):

```json
{
  "event": { "eventId": "evt_901", "title": "World Tour — Seattle", "saleStart": "2027-06-01T17:00:00Z" },
  "performer": { "performerId": "perf_22", "name": "Taylor Swift" },
  "venue": { "venueId": "ven_12", "name": "Lumen Field", "seatMapUrl": "https://cdn.example/maps/ven_12.json" },
  "tickets": [
    { "ticketId": "tkt_sec102_a14", "sectionId": "sec_102", "row": "A", "seat": 14, "priceCents": 18500, "status": "AVAILABLE" },
    { "ticketId": "tkt_sec102_a15", "sectionId": "sec_102", "row": "A", "seat": 15, "priceCents": 18500, "status": "RESERVED" }
  ]
}
```

### Data Flow & Core Entities

1. **Discover:** User searches via `Search Service` (Elasticsearch) or loads an event page via `Event Service` (Redis read-through cache + PostgreSQL).
2. **Queue (Viral Drops):** Edge **Virtual Waiting Room** assigns a timestamped position in a Redis Sorted Set, streams queue position over Server-Sent Events (SSE), and issues a signed `admit: true` JWT + `admitted:{eventId}` entry at admission time.
3. **Hold:** User selects seats; `Booking Service` runs an atomic **Redis Lua** lock with a 600-second TTL and records expiry timestamps in a Redis Sorted Set.
4. **Checkout & Confirm:** Frontend tokenizes card details via **Stripe.js**; Stripe fires an idempotent webhook (`bookingId` key) that commits `Ticket.status = 'BOOKED'` and `Booking.status = 'PAID'` inside one PostgreSQL ACID transaction, then emits a Kafka event for digital QR ticket generation.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Event` | `event_id` (PK), `venue_id`, `performer_id`, `title`, `sale_start_time`, `queue_enabled` | PostgreSQL &rarr; CDC to ES | Core event metadata and drop schedule |
| `Performer` | `performer_id` (PK), `name`, `genre` | PostgreSQL &rarr; CDC to ES | Artist/team catalog metadata |
| `Venue` | `venue_id` (PK), `name`, `city`, `seat_map_json` | PostgreSQL + CDN JSON | Static geometry/coordinates for seat rendering |
| `Ticket` | `ticket_id` (PK), `event_id`, `section_id`, `row`, `seat_num`, `price_cents`, `status`, `version` | PostgreSQL (sharded by `event_id, section_id`) + Redis | Pre-generated inventory (`AVAILABLE` / `BOOKED` in DB; `RESERVED` in Redis) |
| `Booking` | `booking_id` (PK), `user_id`, `event_id`, `total_cents`, `status`, `idempotency_key` | PostgreSQL | Financial order record & Stripe reconciliation state |
| `User` | `user_id` (PK), `email`, `created_at` | PostgreSQL | Customer identity & ticket ownership |

*Note on shared PostgreSQL:* `Event`, `Venue`, `Performer`, `Ticket`, and `Booking` live in a single relational schema (sharded horizontally when needed) because foreign-key integrity and multi-ticket ACID checkout transactions outweigh artificial microservice DB splits.

---

## 3. High-Level Design

Iterate through each Functional Requirement, moving from fragile baseline designs to production-ready architectures.

### 1) Users Can View Events and Interactive Seat Maps

<SolutionTierAccordion
  tier="bad"
  title="Query PostgreSQL Directly on Every Event & Seat-Map Page Load"
  summary="Every fan opening or refreshing an event executes multi-table joins and scans 50,000 ticket rows."
>
  <p><strong>Approach:</strong> <code>Event Service</code> runs <code>JOIN events, venues, performers</code> plus <code>SELECT * FROM tickets WHERE event_id = ?</code> directly against the primary PostgreSQL instance on every request.</p>
  <p><strong>Challenges:</strong> With a 100:1 read-to-write ratio and millions of fans refreshing an upcoming concert, joining 50,000 rows per request saturates database CPU, buffer pools, and I/O almost immediately — taking down checkout writes alongside reads.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Read-Through Redis Cache + CDN Seat-Map Geometry + Overlaid Live Holds"
  summary="Cache immutable venue maps at the CDN, cache event details in Redis, and overlay live Redis seat holds."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Split static and volatile read paths cleanly:</p>
  <ul>
    <li><strong>Static Venue Geometry:</strong> Store interactive SVG/JSON seat coordinates (<code>seat_map_json</code>) on object storage behind a CDN with long cache headers.</li>
    <li><strong>Event &amp; Performer Metadata:</strong> Serve via read-through Redis/Memcached keyed by <code>event:&#123;eventId&#125;</code> with long TTLs invalidated on DB updates/CDC.</li>
    <li><strong>Live Seat Availability:</strong> Read booked state from cache/read-replicas (short TTL or event-driven invalidation) and overlay active 10-minute holds directly from a Redis Sorted Set (<code>ZRANGEBYSCORE event:&#123;id&#125;:reserved now +inf</code>).</li>
  </ul>
  <p><strong>Challenges:</strong> Slight eventual consistency (hundreds of milliseconds) on the visual map during extreme drops; mitigated cleanly by atomic validation at hold time.</p>
</SolutionTierAccordion>

### 2) Users Can Search Events by Keyword, Performer, Location, and Date

<SolutionTierAccordion
  tier="bad"
  title="SQL Wildcard LIKE Queries with OR Clauses"
  summary="Run SELECT ... WHERE title LIKE '%keyword%' OR performer LIKE '%keyword%' directly on PostgreSQL."
>
  <p><strong>Approach:</strong> Translate search bars into parameterized SQL <code>ILIKE '%...%'</code> filters across <code>events</code>, <code>performers</code>, and <code>venues</code>.</p>
  <p><strong>Challenges:</strong> Leading wildcards (<code>'%taylor%'</code>) bypass B-tree indexes completely, forcing sequential table scans. Combining <code>OR</code> across multiple columns triggers inefficient bitmap merges or full scans, blowing past the <code>&lt;500 ms</code> SLA.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="PostgreSQL Full-Text Search (tsvector + GIN Index)"
  summary="Tokenize event, performer, and city text into weighted tsvector columns indexed with GIN."
>
  <p><strong>Approach:</strong> Maintain a materialized <code>search_vector</code> column updated by trigger and indexed via Generalized Inverted Index (GIN), pairing <code>@@ plainto_tsquery(...)</code> with B-tree composite filters on <code>(city, sale_start)</code>.</p>
  <p><strong>Challenges:</strong> Handles prefix/stemmed matching well within PostgreSQL, but lacks built-in Levenshtein typo tolerance (e.g., <code>"Tylor Swft"</code>), advanced relevance boosting across popularity/proximity, and independent read scaling isolated from transactional booking tables.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Elasticsearch Cluster Synced via CDC + Multi-Tier Search Caching"
  summary="Index normalized event documents in Elasticsearch via Debezium/Kafka CDC and cache hot queries at the CDN."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Stream row changes from PostgreSQL WAL using <strong>Debezium CDC</strong> into <strong>Elasticsearch</strong>. Inverted indexes + trigram/fuzzy queries answer typo-tolerant keyword, geo, and date-range filters in tens of milliseconds, while <strong>CloudFront CDN</strong> and shard-level caches absorb repeated popular queries.</p>
  <p><strong>Challenges:</strong> Introduces ~1–2 seconds of CDC replication lag between event creation/sold-out updates and search index visibility — completely acceptable for event discovery.</p>
</SolutionTierAccordion>

### 3) Users Can Hold Seats and Book Tickets Without Double Booking

<SolutionTierAccordion
  tier="bad"
  title="Long-Running Database Transactions (SELECT ... FOR UPDATE)"
  summary="Open a PostgreSQL transaction when the user clicks Reserve and hold row locks for 10 minutes until payment completes."
>
  <p><strong>Approach:</strong> Lock selected rows with <code>BEGIN; SELECT * FROM tickets WHERE ticket_id IN (...) FOR UPDATE;</code> while waiting for the customer to type credit card details.</p>
  <p><strong>Challenges:</strong> Holding database transactions open across human think-time (5–10 minutes) exhausts connection pools in seconds, blocks vacuuming/MVCC cleanup, causes multi-seat lock-order deadlocks, and drops locks immediately if a stateless API pod restarts.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Database Status Column + Expiration Timestamp + Periodic Cron"
  summary="Commit a short transaction setting status = 'RESERVED' and held_until = NOW() + 10m; let a cron job release expired holds."
>
  <p><strong>Approach:</strong> Keep <code>AVAILABLE / RESERVED / BOOKED</code> in PostgreSQL. An atomic <code>UPDATE tickets SET status='RESERVED', held_until=... WHERE ticket_id IN (...) AND (status='AVAILABLE' OR (status='RESERVED' AND held_until &lt; NOW()))</code> acquires the hold in milliseconds without holding open DB locks. A cron job resets expired rows to <code>AVAILABLE</code>.</p>
  <p><strong>Challenges:</strong> Cron runs introduce unlock lag (up to 60 seconds where seats look unavailable after expiry) and create a single point of contention under 50,000 concurrent write attempts hitting the same PostgreSQL rows.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Atomic Redis Lua Lock (10-Min TTL) + 2-State PostgreSQL Commit + Idempotent Stripe Webhook"
  summary="Absorb all high-contention hold attempts in Redis memory with automatic TTLs, keeping PostgreSQL strictly for durable AVAILABLE -> BOOKED commits."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Decouple ephemeral 10-minute holds from durable bookings:</p>
  <ol>
    <li><strong>Hold in Redis:</strong> Execute a single-threaded <strong>Redis Lua script</strong> that checks all requested <code>ticketIds</code> are unheld, writes <code>SET tkt:&#123;id&#125; &#123;userId&#125; EX 600</code> (or hash fields), and adds them to a Sorted Set <code>event:&#123;id&#125;:reserved</code> scored by expiration timestamp.</li>
    <li><strong>2-State Database:</strong> PostgreSQL <code>Ticket</code> rows store only <code>AVAILABLE</code> or <code>BOOKED</code> (plus an OCC <code>version</code> column) — zero DB writes occur for abandoned carts.</li>
    <li><strong>Payment &amp; Commit:</strong> Frontend tokenizes payment via <strong>Stripe.js</strong>. On webhook confirmation (deduplicated by <code>bookingId</code> idempotency key), <code>Booking Service</code> verifies Redis hold ownership and executes an ACID transaction: <code>UPDATE tickets SET status='BOOKED' WHERE ticket_id IN (...) AND status='AVAILABLE'</code>. If the 600s TTL expired mid-payment and another buyer took a seat, the DB check catches it and automatically issues a Stripe refund.</li>
  </ol>
  <p><strong>Challenges:</strong> Requires careful fencing between Redis TTL expiry and slow Stripe webhooks (addressed in Deep Dive 1) and composite sharding for viral events (Deep Dive 4).</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="inventory-reservation" title="Ticketmaster High-Concurrency Seat Booking Pipeline" />

<PatternCallout
  pattern="Dealing with Contention"
  href="/technical-knowledge/system-design/handling-contention"
  summary="Moving ephemeral 10-minute seat locks into single-threaded atomic Redis Lua scripts — gated by an edge Virtual Waiting Room — absorbs 50,000+ concurrent clicks/sec in memory while keeping PostgreSQL row locks reserved strictly for paid bookings."
/>

---

## 4. Potential Deep Dives

### 1) Zero Double Booking: Concurrency Control, Hold Expiry & Mid-Payment Races

When 50,000 fans click the exact same front-row seats within 200 ms, lock design determines whether the system holds steady or melts down:

| Mechanism | How It Works | Under-the-Hood Reality | Verdict |
| :--- | :--- | :--- | :--- |
| **Pessimistic DB Lock (`FOR UPDATE`)** | Holds row locks across user checkout | Starves PgBouncer / HikariCP pools; multi-seat requests trigger cyclic deadlocks | **Reject** |
| **Optimistic DB Locking (`version`)** | `UPDATE ... WHERE version = v` | Prevents corruption, but 99.9% of threads fail and retry — burning DB CPU on hot rows | **Fallback Only** |
| **Multi-Key Redlock** | Acquire lock key per seat via `SET NX PX` | User A locks Seat 14 (wants 15); User B locks Seat 15 (wants 14) &rarr; partial deadlock | **Avoid** |
| **Atomic Redis Lua Script** | Single-threaded check-and-set across `KEYS` | Executes atomically with zero network interleaving in `&lt;1 ms`; scales to 200k+ ops/shard | **Recommended** |

#### Production Atomic Multi-Seat Hold Script (Lua)

Note that in Redis Cluster, all `KEYS` in one Lua execution must share the same hash slot — achieved automatically by wrapping `{eventId}:{sectionId}` in hash tags (e.g., `seat:{evt_901:sec_102}:14`):

```lua
-- KEYS: [seat:{evt:sec}:14, seat:{evt:sec}:15, ..., zset:{evt:sec}:reserved]
-- ARGV: [1] user_id, [2] reservation_id, [3] ttl_seconds (600), [4] expires_at_epoch

local zset_key = KEYS[#KEYS]
local seat_count = #KEYS - 1

-- Step 1: Verify every requested seat is currently unheld
for i = 1, seat_count do
    if redis.call('EXISTS', KEYS[i]) == 1 then
        return {0, KEYS[i]}
    end
end

-- Step 2: Atomically lock all requested seats + register expiration score
for i = 1, seat_count do
    redis.call('HSET', KEYS[i], 'user_id', ARGV[1], 'res_id', ARGV[2])
    redis.call('EXPIRE', KEYS[i], tonumber(ARGV[3]))
    redis.call('ZADD', zset_key, tonumber(ARGV[4]), KEYS[i])
end

return {1, ARGV[2]}
```

#### Live Seat-Map Tracking & Reliable Hold Expiration
- **Fast Seat-Map Overlay:** When `Event Service` renders available seats, it runs `ZREMRANGEBYSCORE zset:{evt:sec}:reserved -inf <now>` followed by `ZRANGEBYSCORE zset:{evt:sec}:reserved <now> +inf` — cleaning stale entries lazily in O(log N + M) and returning every actively held seat in `&lt;1 ms` without scanning 50,000 individual keys.
- **Handling TTL Expiry Mid-Payment (Critical Edge Case):** Suppose a user holds a seat at `t = 0`, clicks Pay at `t = 598 s`, and Stripe's 3DS verification takes 5 seconds (`t = 603 s`).
  - **Guard 1 (Hold Renewal / Grace Check):** Reject initiating a Stripe PaymentIntent if `&lt;30 s` remain on the hold TTL (or extend the Redis TTL by 120s *once* when entering payment capture).
  - **Guard 2 (Authoritative DB Fence):** Even if the Redis lock expired and a second user bought the seat before the Stripe webhook landed, PostgreSQL runs `UPDATE tickets SET status = 'BOOKED', version = version + 1 WHERE ticket_id = ANY($1) AND status = 'AVAILABLE'`. If `updated_rows != expected_count`, the transaction rolls back immediately, marks the booking `COMPENSATED_REFUND`, and triggers an automatic **Stripe Refund API** call — guaranteeing **zero double booking** while making the customer whole.

### 2) Surviving 10M-User Viral Drops: Read Caching & Virtual Waiting Room

When a global stadium tour opens at 10:00 AM, 10M users cannot sit on live SSE seat-map streams simultaneously without exhausting server file descriptors and Redis pub/sub fan-out.

- **Tiered Read Caching:**
  - **Static Catalog (`Event`, `Performer`, `Venue`):** Served from L7 CDN + Redis read-through cache (`event:{id}`), invalidated via DB trigger/CDC on organizer edits.
  - **Dynamic Availability:** Cached in Redis (`ZSET` of held seats + bitset/hash of booked seats), keeping database read QPS near zero even under 500,000 req/s refresh storms.
- **Admin-Enabled Virtual Waiting Room:**
  - Toggle `queue_enabled = true` on high-demand drops.
  - **Ingress Queue:** Edge workers (e.g., Cloudflare Workers / Go edge proxies) assign arriving users an entry in a **Redis Sorted Set** (`queue:{eventId}`, `score = arrival_timestamp_or_lottery_seed`) and stream real-time queue position via lightweight **SSE** (`200 bytes` every few seconds).
  - **Token Bucket Admission:** A queue controller admits batches matching downstream checkout capacity (e.g., `500 users/sec`), popping top entries from the ZSET into a short-lived Redis admission set (`SET admit:{eventId}:{userId} 1 EX 900`) and signing a cryptographic **Queue JWT (`admit: true`)**.
  - **Defense in Depth:** `Booking Service` validates both the Queue JWT signature and `SISMEMBER`/`EXISTS admit:{eventId}:{userId}` before executing the Lua hold script — blocking attackers who try to curl `/seats/hold` directly.

### 3) Low-Latency Full-Text & Fuzzy Search (Elasticsearch + CDC + Edge Caching)

- **Why Relational Search Fails:** Standard B-tree indexes collapse on leading wildcards (`%Taylor%`), and `OR` predicates across `title`, `performer`, and `venue` force slow scans. Even PostgreSQL `tsvector` + GIN indexes struggle when fans mistype `"Tylor Swft"` or expect combined geo-distance + popularity ranking.
- **Elasticsearch + Debezium CDC:** Stream PostgreSQL `events`, `performers`, and `venues` changes via Debezium &rarr; Kafka &rarr; Elasticsearch indexer into a denormalized `events` index. Inverted indexes with edge-ngrams and Levenshtein `fuzziness: "AUTO"` return ranked hits in **`20–50 ms`**.
- **2-Layer Search Caching:**
  1. **CloudFront / CDN Edge Cache:** Cache non-personalized search queries (`GET /v1/events/search?keyword=seattle&...`) at edge POPs with short TTLs (`30–60 s`) + stale-while-revalidate.
  2. **Elasticsearch Shard Request Cache + Redis Query Cache:** Cache normalized query keys (`search:{hash(params)}`) for `5–15 min` (or up to 24h with tag invalidation for static future schedules), dropping cache-hit latency below **`10 ms`**.

### 4) Composite Sharding, Hot Partitions & Multi-Region Consistency

- **Avoid `event_id` Hot Shards:** Hashing shards strictly by `event_id` routes all 10M Taylor Swift fans onto **one** PostgreSQL shard and **one** Redis node, triggering catastrophic CPU/connection saturation while every other shard sits idle.
- **Composite Sharding Key (`event_id`, `section_id`):** Every stadium divides cleanly into 50–100+ sections (`sec_101`, `floor_a`, `balcony_west`). Sharding both PostgreSQL `tickets` tables and Redis Cluster hash slots (`{event_id:section_id}`) by `(event_id, section_id)` spreads a single mega-concert across dozens of independent partitions — Floor buyers never contend with Balcony buyers.
- **Cross-Region Trade-Off (Single-Leader per Event):** Active-active multi-region writes for the same seat risk split-brain double booking across WAN partitions. Instead, deploy stateless read/search tiers active-active globally, while pinning **all seat holds and booking writes for a given `event_id` (or `(event_id, section_id)`) to one home region**.

### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Spike Admission** | Direct API Gateway rate limiting | Edge Virtual Waiting Room (Redis ZSET + SSE + JWT) | **Virtual Waiting Room:** Rate limiting returns `429` storms and rewards bots; a queue smooths 500k QPS spikes into predictable backend throughput. |
| **Seat Hold Mechanism** | PostgreSQL `SELECT FOR UPDATE` / status cron | Atomic Redis Lua script (`EX 600`) + ZSET | **Redis Lua + ZSET:** Eliminates DB row lock contention and cron unlock lag while sustaining 200k+ ops/sec per shard. |
| **Event Search** | PostgreSQL `LIKE` / `tsvector` GIN | Elasticsearch synced via Debezium CDC + CDN | **Elasticsearch + CDC:** Provides sub-100 ms typo-tolerant fuzzy search and isolates heavy text queries from checkout DBs. |
| **Sharding Key** | `event_id` | `(event_id, section_id)` | **`(event_id, section_id)`:** Prevents a single viral concert from melting down one shard by spreading stadium sections across nodes. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core browsing, search, and booking APIs end-to-end and prevents double booking with a sound database pattern.',
    bar: [
      'Models Event, Venue, Ticket, and Booking entities clearly and identifies CP > AP for booking.',
      'Solves double booking with at least a Good approach (status + expiration timestamp + cleanup cron or OCC).',
      'Recognizes basic caching for high read ratios and mentions indexing for search.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Speeds cleanly through HLD and drives deep dives into atomic seat locking, search optimization, and surge protection.',
    bar: [
      'Replaces DB hold locks with atomic Redis distributed locks / Lua scripts + TTL.',
      'Introduces Elasticsearch + CDC for fuzzy search and read-through caching for 100:1 read skew.',
      'Proposes a Virtual Waiting Room and composite sharding on (event_id, section_id) for viral drops.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates subtle distributed failure modes unprompted and balances operational simplicity against strict correctness.',
    bar: [
      'Handles mid-payment TTL expiry races (DB availability fence + automated Stripe refund) and idempotent webhooks.',
      'Uses Redis ZSET overlays for O(log N) live seat-map tracking and avoids multi-key Redlock deadlocks.',
      'Justifies single-region home-leader writes per event over active-active split-brain and addresses bot/scalper defense.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Ticketmaster Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate the Two CAP Regimes Immediately:** Explicitly state that browsing/search favors `AP > CP` (eventual consistency is fine), whereas seat reservation and checkout are strictly **`CP > AP`** (rejecting a request beats double-selling a seat).
2. **Prove It's a Contention Problem, Not a Volume Problem:** Show the quick math — 5B seats over 5 years is only ~1 TB in PostgreSQL, but **10M fans hitting 50,000 seats simultaneously** (~100:1 read:write ratio) destroys naive relational row locks.
3. **Decouple Ephemeral Holds from Durable Commits:** Hold 10-minute carts in atomic Redis Lua memory (`EX 600`) and touch PostgreSQL only when money actually changes hands (`AVAILABLE -> BOOKED`).
4. **Gate Viral Drops at the Edge:** Introduce an admin-toggled Virtual Waiting Room so 500k QPS drops smoothly into a bounded 500–2,000 checkouts/sec pipeline.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just run `BEGIN; SELECT * FROM tickets WHERE id IN (...) FOR UPDATE;` when the user selects seats and `COMMIT` after they pay?"
* **Junior/Mid Answer:** *"Yes, `SELECT FOR UPDATE` is strongly consistent and prevents anyone else from modifying those ticket rows during checkout."*
* **Principal Rebuttal:** *"Never hold a database transaction open across human think-time! Five thousand users typing credit card numbers for 5–10 minutes exhausts your entire HikariCP/PgBouncer connection pool, stalls PostgreSQL MVCC vacuuming, and causes cyclic deadlocks when User A locks Seat 14 before 15 while User B locks Seat 15 before 14. Move the 10-minute hold into a single-threaded **Redis Lua script** (`EX 600`) and run the PostgreSQL `UPDATE ... WHERE status = 'AVAILABLE'` commit in `&lt;5 ms` only after Stripe confirms payment."*

#### Trap 2: "What happens if a user's 10-minute Redis hold expires while Stripe is processing their 3D Secure card check, and someone else buys the seat?"
* **Junior/Mid Answer:** *"We shouldn't let that happen — we'll just ignore the Redis expiry if payment started, or trust the user's original hold."*
* **Principal Rebuttal:** *"Trusting an expired lock creates a guaranteed double booking if another buyer already claimed the seat. Treat **PostgreSQL as the final fencing authority**: the idempotent Stripe webhook attempts `UPDATE tickets SET status = 'BOOKED' WHERE ticket_id = ANY($1) AND status = 'AVAILABLE'`. If fewer rows update than expected, the transaction rolls back cleanly and issues an automatic Stripe refund — plus we refuse starting payment if `&lt;30 s` remain on the Redis TTL (or grant a single bounded grace extension at capture start)."*

#### Trap 3: "If we shard PostgreSQL and Redis by `event_id`, isn't our scaling story complete?"
* **Junior/Mid Answer:** *"Yes, each concert lives on its own shard, so millions of events scale horizontally across machines."*
* **Principal Rebuttal:** *"Sharding strictly by `event_id` creates a catastrophic **single-shard meltdown** during a viral Taylor Swift drop: all 10M fans hammer one PostgreSQL primary and one Redis node while 99% of your cluster sits idle. Shard by **`(event_id, section_id)`** (and use Redis hash tags like `{evt_901:sec_102}`) so the 50+ sections of a stadium fan out evenly across dozens of independent shards."*

#### Trap 4: "Should we push real-time seat-map updates over WebSockets/SSE to all 10 million fans watching a viral drop?"
* **Junior/Mid Answer:** *"Yes, WebSockets keep every fan's seat map updated instantly as seats get booked."*
* **Principal Rebuttal:** *"Broadcasting every seat state change to 10M concurrent connections creates an O(N × M) fan-out storm that saturates NIC bandwidth and Redis pub/sub before a single ticket sells. Instead, put surplus traffic in a **Virtual Waiting Room** using lightweight SSE strictly for queue-position ticks, and allow live seat-map streams/short-TTL polling **only for the few thousand admitted users** actively inside the booking window."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Seat locking mechanism** | "Use pessimistic DB locks or a `RESERVED` status + cron." | "**Redis Lua multi-seat atomic lock** (`EX 600`) + ZSET expiry index; DB stays 2-state (`AVAILABLE`/`BOOKED`)." |
| **Expired hold mid-payment** | "Extend the lock forever once checkout begins." | "Bounded grace check (`&lt;30 s` guard) + **authoritative DB `WHERE status='AVAILABLE'` fence** + auto-refund." |
| **Viral spike absorption** | "Auto-scale backend pods and add a rate limiter." | "Edge **Virtual Waiting Room** (Redis ZSET + SSE + signed `admit` JWT) shaping 500k QPS into bounded backend flow." |
| **Partitioning & hot spots** | "Shard the tickets table by `event_id`." | "Composite shard key **`(event_id, section_id)`** with Redis hash tags to distribute single-stadium hotspots." |
| **Search architecture** | "Add SQL indexes on event name and date." | "**Elasticsearch synced via Debezium CDC** for fuzzy typo matching + CloudFront CDN caching for hot searches." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Dealing with Contention](/technical-knowledge/system-design/handling-contention)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Real-Time Updates](/technical-knowledge/system-design/real-time-updates)
- [Search Systems](/technical-knowledge/system-design/search-systems)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
