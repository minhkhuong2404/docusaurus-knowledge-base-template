---
id: tinder
title: Design a Proximity Dating App Like Tinder
sidebar_label: 6. Tinder (Proximity Matchmaking)
description: Staff-level system design breakdown for a location-based dating and matchmaking platform handling billions of daily swipes, atomic mutual-match detection, Google S2 geospatial discovery, and Bloom-filter swipe deduplication.
tags: [system-design, problem-breakdowns, proximity-search, geospatial, redis, cassandra, kafka, websockets]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Tinder (Proximity Matchmaking)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Proximity Search', href: '/technical-knowledge/system-design/proximity-search-geospatial-indexes' },
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
  ]}
  companies={['Meta', 'Uber', 'Match Group', 'Snap', 'DoorDash']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Proximity Dating App like Tinder?]
A proximity-based matchmaking platform connects nearby users based on real-time geographic distance, mutual preferences (age range, gender orientation, interests), and directional swipe decisions. Users evaluate candidate profiles one card at a time; when two users mutually swipe right, the system must detect the bilateral match immediately, notify both clients in real time, and unlock downstream messaging.
:::

### Functional Requirements

**Core Requirements**
1. **Profile & Match Preferences:** Users create a profile and configure discovery filters including age range, gender orientation, interests, and maximum search radius (e.g., 25 miles / 40 km).
2. **Proximity Candidate Deck:** Users fetch a continuous stack of nearby candidate profiles matching their active preferences and distance radius.
3. **One-by-One Swipe Ingestion:** Users swipe right (Like) or left (Pass) through their deck one profile at a time with immediate responsiveness.
4. **Mutual Match Notification:** When both users swipe right on each other, the system immediately declares a match and notifies both participants in real time.

**Below the Line (Out of Scope)**
- Photo uploads, CDN transcoding, and automated NSFW/content moderation
- Post-match direct messaging and chat history persistence
- Monetization mechanics (Super Likes, Boosts, Rewinds, subscription tiers)

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers define a global proximity matchmaking system like Tinder?"
  hint="Think about swipe write throughput, atomic mutual-match consistency, feed load latency, and preventing duplicate profile impressions."
>
  <ul>
    <li><strong>Swipe volume:</strong> 20M–50M DAU averaging 100–200 swipes/day produces <strong>2B–4B swipes/day</strong> (~23,000–46,000 avg QPS, peaking above <strong>60,000–100,000 QPS</strong> during evening hours).</li>
    <li><strong>Immediate match consistency:</strong> A mutual right swipe must be detected atomically — simultaneous swipes from both users can never be silently dropped.</li>
    <li><strong>Low-latency UX:</strong> Deck loads complete in <code>&lt;300 ms</code> p99; individual swipe acknowledgements complete in <code>&lt;50 ms</code>; match alerts arrive in <code>&lt;1 s</code>.</li>
    <li><strong>Zero repeat impressions:</strong> Users must never repeatedly see profiles they already swiped on, even after tens of thousands of historical swipes.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily Active Users (DAU):** ~20M–50M active users globally.
- **Swipe throughput:** At 20M DAU × 100–200 swipes/day (or 50M DAU × 40–80 swipes/day), the system ingests **2B–4B swipes/day** → **~23,000–46,000 swipes/sec average** and **60,000–100,000+ swipes/sec peak** during local evening bursts.
- **Match volume:** Assuming ~1% of right swipes produce a mutual match → **~10M–20M matches/day** (~115–230 matches/sec avg).
- **Swipe log storage:** At ~100 bytes per raw swipe event × 2B/day ≈ **200 GB/day** (~73 TB/year raw); compact 32-byte partitioned Cassandra rows (`swiper_id, target_id, decision, ts`) require **~116 TB over 5 years** at 2B swipes/day.
- **Active spatial index footprint:** 50M active user geo-records × ~128 bytes ≈ **~6.4 GB** in memory across sharded geo-index nodes.

**Core Requirements**
1. **Atomic Mutual-Match Consistency:** Simultaneous right swipes by User A and User B must reliably trigger exactly one match event without lost updates or duplicate notifications.
2. **Sub-50 ms Swipe Ingestion & Sub-300 ms Deck Loads:** Swipe actions must feel instantaneous (`&lt;50 ms` p99), while opening the app loads the initial candidate stack in `&lt;300 ms`.
3. **Real-Time Match Delivery:** Both users receive the match confirmation in `&lt;1 s` (in-app HTTP/WebSocket response for the second swiper + APNS/FCM or WebSocket push for the first swiper).
4. **No Re-Shown Swiped Profiles:** Previously swiped candidates must be excluded cleanly across sessions, even as swipe histories exceed 50,000 profiles per user.

**Below the Line (Out of Scope)**
- ML fake-profile / bot-farm detection and shadow-banning pipelines
- Infrastructure observability, alerting dashboards, and chaos testing

---

## 2. The Set Up

### Planning the Approach

Tinder combines two opposing workload profiles on the same user journey:
1. **Spatial + multi-attribute discovery reads** (`GET /feed`) that must intersect dynamic GPS coordinates, age/gender preferences, and a massive negative exclusion set (`NOT IN` past swipes) in `&lt;300 ms`.
2. **Write-heavy bilateral state checks** (`POST /swipes`) running at **60k+ QPS peak** where two independent users racing to swipe right on each other must converge deterministically on a single `Match`.

Treat every API request as authenticated via JWT/session middleware — **always derive `swiperId` from the verified auth context**, never from a client-supplied body field or header.

### System Interface & API Contracts

```http
# 1. Create or update profile & discovery preferences
POST /v1/profile
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Alex",
  "birthDate": "1998-05-14",
  "gender": "MAN",
  "interestedIn": ["WOMAN"],
  "ageMin": 24,
  "ageMax": 32,
  "maxDistanceKm": 40,
  "interests": ["hiking", "espresso", "bouldering"]
}

# 2. Fetch candidate deck (cursorless batch; client re-fetches when local stack runs low)
GET /v1/feed?lat=37.7749&lng=-122.4194&distanceKm=40&limit=50
Authorization: Bearer <jwt_token>

# 3. Record a single swipe (swiperId derived strictly from JWT)
POST /v1/swipes/usr_78a10
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "decision": "LIKE"
}
```

Example swipe response when a mutual match occurs (`200 OK`):

```json
{
  "status": "RECORDED",
  "isMatch": true,
  "match": {
    "matchId": "match_99018",
    "matchedAt": "2027-01-01T20:14:09Z",
    "candidate": {
      "userId": "usr_78a10",
      "name": "Sarah",
      "primaryPhotoUrl": "https://cdn.example.com/photos/sarah_1.webp"
    }
  }
}
```

Notice why `GET /v1/feed` avoids traditional page/offset pagination: once a user swipes through a batch, those profiles are removed from future decks permanently, so each refill simply requests a fresh batch of unseen candidates rather than advancing `offset=50, 100, ...`.

### Data Flow & Core Entities

1. **Profile & Location Sync:** User updates profile preferences or periodic GPS coordinates; Profile Service persists authoritative attributes and emits a CDC/event update to the Geospatial Search Index.
2. **Feed Construction:** Client requests `GET /v1/feed`; Feed Service serves a pre-warmed candidate stack (falling back to real-time spatial + attribute queries) and strips out already-swiped IDs.
3. **Swipe & Mutual Check:** User swipes on candidate `targetUserId`; Swipe Service executes an atomic mutual-like check in Redis, records the swipe asynchronously to durable storage via Kafka, and immediately returns `isMatch`.
4. **Notification Fan-Out:** On mutual like, Match Service persists the canonical `Match` record and dispatches a real-time push/WebSocket alert to the first swiper while the second swiper receives the match payload directly in the HTTP response.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `userId`, `gender`, `birthDate`, `interestedIn`, `ageMin`, `ageMax`, `maxDistanceKm`, `lat`, `lng`, `lastActiveAt` | PostgreSQL (sharded) + Elasticsearch / S2 Index | Authoritative profile & real-time spatial discovery |
| `Swipe` | `(swiperId, targetId)`, `decision` (`LIKE`/`PASS`), `createdAt` | Redis Hash (hot window) + Cassandra / Kafka | High-throughput swipe ingestion & durable history |
| `Match` | `matchId`, `userAId` (`min`), `userBId` (`max`), `createdAt` | PostgreSQL / DynamoDB (unique `(userAId, userBId)`) | Canonical mutual-match ledger unlocking chat |

---

## 3. High-Level Design

Build the architecture incrementally against the four core Functional Requirements, upgrading each bottleneck from naive baseline to production scale.

### 1) Users Can Create Profiles and Set Match Preferences

Client requests route through an **API Gateway** (JWT validation, rate limiting, TLS termination) to a stateless **Profile Service** backed by a sharded relational database (**PostgreSQL**). Storing structured attributes (`birthDate`, `gender`, `interestedIn`, `ageMin`, `ageMax`, `maxDistanceKm`) in PostgreSQL gives strong transactional guarantees on account edits, while an outbox/CDC stream propagates updated coordinates and filter preferences asynchronously to the discovery index.

### 2) Users Can View a Stack of Potential Matches Near Them

<SolutionTierAccordion
  tier="bad"
  title="SQL Bounding-Box Query Against Primary Profile DB"
  summary="Run latitude/longitude range predicates plus age/gender filters directly on PostgreSQL."
>
  <p><strong>Approach:</strong> On every <code>GET /v1/feed</code> request, execute a relational query computing a bounding box around <code>(lat, lng)</code>, filtering by <code>gender</code>, <code>age</code>, and excluding prior rows from a <code>swipes</code> table.</p>
  <p><strong>Challenges:</strong> Two-dimensional range predicates on separate B-Tree columns (<code>lat BETWEEN ... AND lng BETWEEN ...</code>) intersect poorly at 50M rows; joining or anti-joining against billions of historical swipes saturates disk I/O and blows past the <code>&lt;300 ms</code> deck load target.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Hybrid Pre-Computed Deck + Geospatial Search Index (S2 / Elasticsearch)"
  summary="Serve warm candidate stacks in sub-50 ms and fall back seamlessly to spatial + attribute index queries."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Decouple discovery into a dedicated <strong>Feed / Recommendation Service</strong> backed by a <strong>Geospatial Index</strong> (Elasticsearch/OpenSearch geo-point index or sharded Redis Geo / Google S2 cells) synced via CDC from the Profile DB. On app open, serve a pre-computed batch of 50–100 candidate IDs from Redis; as the client consumes ~80% of its local deck, trigger an asynchronous background refresh against the spatial index and apply ML desirability ranking.</p>
  <p><strong>Challenges:</strong> Requires careful cache invalidation when a user changes GPS location or discovery filters (solved in Deep Dive 2) and fast negative filtering of past swipes (solved in Deep Dive 3).</p>
</SolutionTierAccordion>

### 3) Users Can Swipe Right or Left One-by-One

<SolutionTierAccordion
  tier="bad"
  title="Synchronous Relational DB Write + Cross-Table Mutual Lookup"
  summary="Insert every swipe into PostgreSQL and query the reverse row inside an ACID transaction."
>
  <p><strong>Approach:</strong> Every <code>POST /v1/swipes/&#123;targetUserId&#125;</code> opens a PostgreSQL transaction, inserts into <code>swipes</code>, and queries whether <code>(targetUserId, swiperId)</code> exists with <code>decision = 'LIKE'</code>.</p>
  <p><strong>Challenges:</strong> At 60,000–100,000 swipes/sec peak, B-Tree index updates and WAL flushes across a multi-terabyte table stall on lock contention and random I/O, violating the <code>&lt;50 ms</code> swipe SLA.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Dedicated Swipe Service + Cassandra Partitioned by swiping_user_id"
  summary="Scale writes linearly across LSM-tree partitions keyed by the active swiper."
>
  <p><strong>Approach:</strong> Partition Cassandra by <code>swiper_id</code> so all of User A's outbound swipes append sequentially to one memtable/SSTable partition, absorbing 100k+ writes/sec effortlessly.</p>
  <p><strong>Challenges:</strong> Checking whether User B already liked User A hits a <em>different</em> partition (<code>swiper_id = B</code>). Under Cassandra's tunable eventual consistency and async replication, two simultaneous right swipes can read stale misses on each other's partitions and fail to trigger a match!</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Consistent-Hashed Redis Atomic Pair Check + Async Kafka -> Cassandra"
  summary="Serialize bilateral swipe evaluation in Redis via Lua in sub-5 ms while persisting durably via Kafka."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Route every swipe between <code>UserA</code> and <code>UserB</code> to a deterministic canonical Redis key <code>swipes:&#123;min(A,B)&#125;:&#123;max(A,B)&#125;</code>. A single-threaded Redis Lua script atomically records User A's decision and reads User B's decision in one round-trip (<code>&lt;2 ms</code>). The Swipe Service immediately publishes the event to <strong>Kafka</strong> for durable persistence in <strong>Cassandra</strong> and ML ranking feedback.</p>
  <p><strong>Challenges:</strong> Redis memory cannot hold 5 years of swipes indefinitely — solved by expiring cold pair keys after an active window (e.g., 30–90 days) and backing up with Cassandra/async reconciliation (detailed in Deep Dive 1).</p>
</SolutionTierAccordion>

### 4) Users Are Notified Immediately on a Mutual Match

- **Second Swiper (Active in App):** Receives `isMatch: true` synchronously in the `POST /v1/swipes/{targetUserId}` HTTP response and renders the `"It's a Match!"` modal immediately.
- **First Swiper (Backgrounded or Browsing):** Swipe Service publishes a `MatchCreatedEvent` (with canonical `matchId` and sorted `(userAId, userBId)` unique constraint) to Kafka. The **Notification Service** checks active WebSocket sessions first for sub-second delivery, falling back to **APNS / FCM** push notifications if the user is offline.

<SystemDesignArchitectureDiagram systemType="geospatial-dispatch" title="Tinder Proximity Discovery & Matchmaking Pipeline" />

<PatternCallout
  pattern="Proximity Search & Geospatial Indexes"
  href="/technical-knowledge/system-design/proximity-search-geospatial-indexes"
  summary="High-throughput location discovery relies on mapping 2D (lat, lng) coordinates into 1D space-filling cell IDs (Google S2 / H3) or inverted geo-indexes, then intersecting candidate cells with user preferences and swipe-exclusion sets."
/>

---

## 4. Potential Deep Dives

### 1) Consistent, Low-Latency Mutual Match Detection (Simultaneous Swipe Race)

If User A swipes right on User B at `t = 0.000s` on API server 1, while User B swipes right on User A at `t = 0.001s` on API server 2, a naive `READ-then-WRITE` across separate keys causes **both** servers to read `NOT_FOUND`, write their own like, and miss the match entirely.

<SolutionTierAccordion
  tier="bad"
  title="Periodic Background DB Polling"
  summary="Write likes asynchronously and run batch self-joins every few minutes to discover matches."
>
  <p><strong>Approach:</strong> Append every swipe blindly and schedule a periodic job joining <code>swipes s1 JOIN swipes s2 ON s1.swiper_id = s2.target_id AND s1.target_id = s2.swiper_id</code>.</p>
  <p><strong>Challenges:</strong> Destroys the instant `"It's a Match!"` dopamine loop when the second user swipes, wastes massive I/O scanning multi-terabyte tables, and creates bursty notification lag.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Cassandra Lightweight Transactions (LWT / Paxos) or Pair-Keyed Partitions"
  summary="Use single-partition Paxos batches keyed by sorted user pairs."
>
  <p><strong>Approach:</strong> Standard Cassandra LWTs cannot atomically coordinate across two separate partitions (<code>swiper_id = A</code> and <code>swiper_id = B</code>). Instead, key a dedicated matching table by a canonical compound partition key <code>((pair_key), from_user, to_user)</code> where <code>pair_key = min(A,B) + ":" + max(A,B)</code>, and issue a single-partition <code>BEGIN BATCH</code> / LWT check.</p>
  <p><strong>Challenges:</strong> Paxos LWTs require 4 network round-trips (Prepare/Promise/Propose/Accept) across quorum replicas, adding 15–40 ms tail latency under 60k+ QPS; additionally, unpruned pair rows risk unbounded partitions or hot-node pressure around viral profiles.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Consistent-Hashed Redis Atomic Lua Execution + Kafka Durability"
  summary="Co-locate both directions of a user pair inside one Redis hash key for single-threaded atomic evaluation."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Hash both directions onto the exact same Redis shard using canonical pair ordering <code>KEYS[1] = "swipe_pair:" .. min(A,B) .. ":" .. max(A,B)</code>. A single Lua script executes atomically on Redis's single-threaded event loop:</p>
  <ul>
    <li>Writes <code>HSET KEYS[1] swiperId decision</code> (<code>LIKE</code> or <code>PASS</code>) and refreshes a TTL (e.g., 30 days) to bound RAM.</li>
    <li>Reads <code>HGET KEYS[1] targetId</code> in the exact same atomic frame.</li>
    <li>If both equal <code>LIKE</code>, sets a <code>matched</code> flag idempotently (<code>HSETNX KEYS[1] "matched" 1</code>) so concurrent retries can never emit duplicate matches.</li>
  </ul>
  <p><strong>Failure Mode &amp; Trade-Off:</strong> If a Redis primary crashes before replicating the last millisecond of writes or during cluster resharding, a recent single-sided swipe could be absent from Redis. Mitigate with Redis AOF + synchronous-enough replica monitoring, and run a lightweight fallback check against Cassandra if a pair key misses Redis or via an async Kafka stream join that reconciles missed mutual likes within seconds.</p>
</SolutionTierAccordion>

```lua
-- KEYS[1]: "swipe_pair:" .. min(swiperId, targetId) .. ":" .. max(swiperId, targetId)
-- ARGV[1]: swiperId, ARGV[2]: targetId, ARGV[3]: decision ("LIKE"|"PASS"), ARGV[4]: ttlSeconds
redis.call("HSET", KEYS[1], ARGV[1], ARGV[3])
redis.call("EXPIRE", KEYS[1], tonumber(ARGV[4]))

if ARGV[3] ~= "LIKE" then
  return 0
end

local reverseDecision = redis.call("HGET", KEYS[1], ARGV[2])
if reverseDecision == "LIKE" then
  local newlyMatched = redis.call("HSETNX", KEYS[1], "matched", "1")
  if newlyMatched == 1 then
    return 1 -- Atomic mutual match (emit MatchCreatedEvent exactly once)
  end
  return 2 -- Already matched earlier (idempotent retry)
end

return 0
```

Notice how `HSETNX KEYS[1] "matched" "1"` prevents duplicate match alerts if the client retries a timed-out `POST /v1/swipes` request, and pinning the hash slot via `{minId:maxId}` hash tags guarantees single-shard execution in Redis Cluster.

### 2) Low-Latency Feed Generation & Geospatial Indexing

Evaluating distance across 50M users on every app launch requires spatial partitioning that preserves 2D locality in 1D memory/index structures.

| Indexing Scheme | How It Partitions Space | Boundary & Density Behavior | Production Fit |
| :--- | :--- | :--- | :--- |
| **Geohash (Base32)** | Interleaves lat/lng bits into a hierarchical string (`9q8yy`) | **Edge-effect flaw:** Points 10 m apart across a grid seam share zero common prefix; every query must scan target cell + 8 neighbors. Distortion increases near poles. | Simple point-proximity lookups in Redis Geo. |
| **QuadTree** | Recursive 2D tree subdividing dense cells into 4 quadrants | Naturally adapts cell size to population density (Manhattan vs. rural Montana), but requires in-memory state and complex cross-node synchronization. | Single-region in-memory geo-services with static/low churn. |
| **Google S2 / Uber H3** | Projects sphere onto cube/icosahedron; **Hilbert space-filling curve** maps cells to 64-bit integers | Uniform area distortion, clean covering-set algorithms for arbitrary radii, and contiguous 64-bit integer range scans fit Redis/Elasticsearch naturally. | **Recommended:** Cleanest spatial cell representation for global sharded discovery. |

<SolutionTierAccordion
  tier="good"
  title="Real-Time Indexed DB (Elasticsearch Geo + CDC) vs. Pure Pre-Computation"
  summary="Compare live geo+attribute index queries against static pre-built user decks."
>
  <p><strong>Real-Time Elasticsearch / OpenSearch:</strong> Indexing <code>location</code> (geo_point / S2 cell tokens) alongside <code>gender</code>, <code>age</code>, and <code>lastActiveAt</code> lets the Feed Service answer multi-filter radius queries in ~30–60 ms. However, running full geo-queries + ML ranking on every single app open wastes compute and strains search clusters during evening peaks.</p>
  <p><strong>Pure Pre-Computation:</strong> Background workers pre-build each user's next 200 candidates into Redis. App opens hit <code>&lt;10 ms</code>, but power swipers exhaust the cache quickly and any GPS movement or filter change leaves the pre-computed list stale.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Hybrid Pre-Computed Stack + Real-Time Geo Index Fallback"
  summary="Serve warm Redis stacks immediately, trigger background refills at 80% depletion, and invalidate on location/filter drift."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Maintain a compact warm stack of ~50–100 ranked candidate IDs per active user in Redis (populated by background workers and refreshed asynchronously when the client hits 20% remaining cards). If a user exhausts the cache or edits filters, fall back synchronously to the sharded <strong>Elasticsearch / S2 Geo Index</strong>.</p>
  <p><strong>Controlling Staleness:</strong></p>
  <ul>
    <li>Enforce a <strong><code>&lt;1 hour</code> TTL</strong> on pre-computed stacks so inactive or departed users age out automatically.</li>
    <li>Only pre-warm stacks for recently active users (e.g., active within the last 24–72 hours) instead of all dormant accounts.</li>
    <li>Publish an invalidation event whenever a user's GPS shifts beyond a threshold (e.g., &gt;5 km) or preferences change, flushing the stale Redis stack immediately.</li>
  </ul>
</SolutionTierAccordion>

### 3) Avoiding Re-Shown Profiles at Scale (Swipe Exclusion)

If a long-term user has swiped on 50,000+ profiles, excluding those IDs during feed generation becomes a serious memory and latency bottleneck.

<SolutionTierAccordion
  tier="bad"
  title="SQL NOT IN / Live Cassandra Partition Scan on Every Feed Call"
  summary="Fetch all historical swipes from the database and filter candidates on the fly."
>
  <p><strong>Approach:</strong> Query <code>swipes</code> for <code>swiper_id = UserA</code> and subtract them from the geo-search results.</p>
  <p><strong>Challenges:</strong> Reading 50,000 rows per feed refresh balloons p99 latency and hammers database read IOPS, while replica lag can miss swipes cast in the last few seconds.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Three-Tier Exclusion: Client Local Ring Buffer + Redis Recent Set + Per-User Bloom Filter"
  summary="Guarantee zero false negatives with O(1) memory footprint even at 100k+ lifetime swipes."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Layer three complementary filters on the exclusion path:</p>
  <ol>
    <li><strong>Client Local Cache:</strong> The mobile app retains its most recent <code>K</code> swiped IDs (e.g., last 200) and deduplicates any in-flight batch prefetch locally, eliminating replica-lag repeats immediately.</li>
    <li><strong>Redis Recent Swipe Set:</strong> Store the last 7–30 days of swiped <code>targetId</code>s (or active session swipes) in a Redis Set / Roaring Bitmap for exact short-term exclusion.</li>
    <li><strong>Per-User Counting Bloom Filter:</strong> For lifetime history (50,000+ swipes), maintain a compact Bloom filter per active user (~60 KB for 50,000 items at 0.1% false-positive rate). Because Bloom filters have <strong>0% false negatives</strong>, a previously swiped user is <em>never</em> shown again; a 0.1% false positive merely skips an unseen candidate out of thousands nearby, which is invisible to the user experience. On cache eviction, rebuild lazily from Cassandra in the background.</li>
  </ol>
</SolutionTierAccordion>

### 4) Global Roaming, Celebrity Hotspots & Cold-Start Fairness

- **Cross-Region Location Roaming:** When User A flies from New York to London, their profile and geo-index cell must migrate to the European spatial shard (`eu-west`) while retaining pending inbound likes from New York users. Because `swipe_pair:{min}:{max}` keys are globally sharded by user ID pair rather than geography (and backed by multi-region Cassandra), a delayed mutual match from an earlier New York admirer still resolves cleanly even after User A's geo-index moves to London.
- **Hotspot / Viral Profile Contention:** A viral profile receiving thousands of inbound right swipes per minute does **not** create a single-key write bottleneck on the Bloom filter (each swiper updates their *own* filter), and `swipe_pair:{min}:{max}` distributes inbound swipes across N distinct pair keys (`N` different swipers) rather than hammering one `likes:{celebrityId}` hash! That pair-key design inherently eliminates celebrity hot-shard contention.
- **Cold-Start Boost vs. Desirability Balance:** Newly onboarded users start with zero historical right-swipe ratios in ML rankers. Inject a time-boxed **cold-start exploration slot** (e.g., first 50–100 impressions) into local candidate pools so new profiles receive initial feedback quickly without starving active established users.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes clean API contracts, data models, and a working end-to-end architecture with interviewer guidance.',
    bar: [
      'Models User, Swipe, and Match entities cleanly and derives swiperId from JWT/session auth.',
      'Designs a functional HLD combining geo + preference filtering and duplicate-swipe exclusion.',
      'Identifies basic push notification / WebSocket delivery for mutual matches.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives through HLD briskly and dives deep into spatial indexing, cache freshness, and swipe consistency.',
    bar: [
      'Solves the simultaneous mutual-swipe race condition using canonical pair keys and atomic Redis Lua or single-partition Cassandra batches.',
      'Evaluates geospatial indexing trade-offs (Geohash vs. S2/H3 vs. Elasticsearch) and pairs pre-computed stacks with real-time fallback.',
      'Addresses 50k+ swipe exclusion efficiently using Bloom filters / client ring buffers.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Operates as a technical peer, proactively surfacing distributed failure modes, hot-shard geometry, and operational trade-offs.',
    bar: [
      'Explains why pair-keyed Redis hashes eliminate celebrity single-key hot spots compared to per-user inbound like hashes.',
      'Weighs Redis persistence/rebalancing windows against Cassandra async reconciliation and idempotent match creation.',
      'Covers cross-region roaming, Bloom filter rebuild storms, and cold-start fairness without prompting.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Proximity Matchmaking (Tinder) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Two Core Constraints:** Frame Tinder immediately as a **dual-workload problem** — low-latency spatial + negative-set reads (`&lt;300 ms` deck load) paired with high-throughput bilateral write coordination (**60k+ swipes/sec peak**).
2. **State the Consistency Invariant Upfront:** Two users swiping right on each other within the same millisecond must deterministically produce **exactly one** match — never zero, never two.
3. **Establish Scale Early:** Anchor at ~20M–50M DAU, 2B–4B swipes/day (~23k–46k avg, 60k–100k peak QPS), and highlight why SQL `NOT IN` and `lat/lng` bounding-box scans collapse under this volume.
4. **Close With Day-2 Operational Realities:** Mention TTL-bounded caches, Bloom filter rebuild paths, pair-key sharding against celebrity skew, and async reconciliation for missed Redis edge windows.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just store all likes in a Redis Hash `likes:{targetUserId}` and check `HEXISTS` on swipe?"
* **Junior/Mid Answer:** *"Yes, storing inbound likes under `likes:{targetUserId}` makes checking if someone liked you an O(1) Redis lookup."*
* **Principal Rebuttal:** *"That fails in two subtle ways: first, checking `likes:{A}` while writing to `likes:{B}` spans **two different keys** (and often two different Redis shards), re-introducing the simultaneous-swipe race condition! Second, a viral/celebrity profile gets hammered on a single hot key. Keying by a **sorted pair** `swipe_pair:{min(A,B)}:{max(A,B)}` co-locates both directions on one shard for single-Lua atomicity and distributes viral traffic across millions of distinct pair keys."*

#### Trap 2: "Just use Cassandra Lightweight Transactions (`IF NOT EXISTS`) across the `swipes` table for strong consistency!"
* **Junior/Mid Answer:** *"Cassandra supports Paxos LWTs, so we can get strongly consistent mutual matching directly in Cassandra."*
* **Principal Rebuttal:** *"Cassandra LWTs are strictly **single-partition**; you cannot run an atomic Paxos transaction across `swiper_id = A` and `swiper_id = B`. Even if you re-key a table by `(min, max)` pair, Paxos adds 4 network round-trips across replicas on every swipe — inflating p99 latency under 60k+ QPS. Consistent-hashed Redis Lua handles the hot matching window in `&lt;2 ms`, while Kafka streams swipes asynchronously into Cassandra for cheap multi-year durability."*

#### Trap 3: "Why not pre-compute every user's entire recommendation deck overnight in Spark so `GET /feed` is always `&lt;10 ms`?"
* **Junior/Mid Answer:** *"Pre-computing decks in batch eliminates expensive geo-queries at runtime."*
* **Principal Rebuttal:** *"Dating apps have real-time **GPS mobility, preference edits, and heavy power swipers**. An overnight Spark deck breaks the moment a user opens the app at an airport, widens their age filter by 2 years, or burns through 200 cards in 10 minutes. Use a **hybrid architecture**: pre-warm small 50-card stacks only for recently active users with `&lt;1h` TTL, invalidate on move/filter changes, and fall back seamlessly to a real-time S2/Elasticsearch geo-index."*

#### Trap 4: "A Bloom Filter has false positives — won't that break our matching correctness?"
* **Junior/Mid Answer:** *"Yes, false positives mean we might accidentally show someone a profile they already swiped on, or miss matches."*
* **Principal Rebuttal:** *"You have the false direction backwards! A Bloom filter guarantees **0% false negatives** — it will **never** claim a swiped profile is unseen, so you never re-show an already-swiped card. Its tunable ~0.1% false positive rate only means skipping 1 out of 1,000 unseen profiles in a dense city — completely imperceptible to users, while shrinking 50,000 historical swipe IDs down to ~60 KB per user."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Mutual match race** | "Query the DB to see if the other user liked first, then insert." | "Single-key atomic Lua check on canonical **`swipe_pair:{min}:{max}`** with `HSETNX matched` idempotency." |
| **Geospatial search** | "Use SQL `BETWEEN lat AND lng` or basic Geohash." | "Explain Geohash 8-neighbor edge seams; use **Google S2 / H3** 64-bit Hilbert cells or ES geo-index + warm stacks." |
| **Swipe deduplication** | "Store all swipes in SQL and run `NOT IN`." | "Layer **Client ring buffer + Redis recent set + 60 KB per-user Bloom filter** (0% false negatives)." |
| **Feed pagination** | "Use `GET /feed?page=1&limit=20`." | "Cursorless batch refill (`GET /feed?limit=50`) since swiped cards are permanently removed from future decks." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Proximity Search & Geospatial Indexes](/technical-knowledge/system-design/proximity-search-geospatial-indexes)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Real-Time Updates](/technical-knowledge/system-design/real-time-updates)
- [System Design Knowledge Base](/system-design)
