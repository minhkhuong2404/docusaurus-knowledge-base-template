---
id: strava
title: Design a Fitness Tracking & Segment Leaderboard App Like Strava
sidebar_label: 19. Strava (GPS & Leaderboards)
description: Staff-level system design breakdown for a GPS activity tracking, two-stage spatial segment matching, Redis ZSET leaderboard, and physics anomaly detection platform like Strava.
tags: [system-design, problem-breakdowns, geospatial, proximity-search, leaderboards, redis, postgis, kafka]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Fitness Tracking & Segment Leaderboard App (Strava)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Proximity Search', href: '/technical-knowledge/system-design/proximity-search-geospatial-indexes' },
    { label: 'Long-Running Tasks', href: '/technical-knowledge/system-design/long-running-tasks' },
    { label: 'Large Blobs', href: '/technical-knowledge/system-design/large-blobs' },
  ]}
  companies={['Strava', 'Garmin', 'Uber', 'Apple', 'Meta']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is Strava?]
A fitness tracking and social telemetry platform like Strava allows athletes to record GPS activities (runs, bike rides, hikes), smooths noisy sensor traces into map polylines, automatically detects when an athlete traverses predefined road or trail **segments**, ranks efforts on real-time **KOM/QOM (King/Queen of the Mountain) leaderboards**, and shares workouts across a social activity feed.
:::

### Functional Requirements

**Core Requirements**
1. **Record & Upload Activities:** Athletes record GPS traces on mobile or bike computers and upload standard binary FIT/GPX files.
2. **GPS Polyline Processing:** Smooth GPS jitter and elevation spikes, compute workout summary metrics, and generate simplified polylines for map rendering.
3. **Automated Segment Matching:** Detect all predefined competitive segments intersected during an activity and calculate millisecond-accurate elapsed split times.
4. **Real-Time Segment Leaderboards:** Maintain global, gender-based, and age-group leaderboards for every segment with personal-record tracking.
5. **Social Activity Feed & Kudos:** Athletes view friends' completed activities, give Kudos (likes), and post comments.

**Below the Line (Out of Scope)**
- Live turn-by-turn route navigation and offline map tile rendering
- Bluetooth/ANT+ wearable firmware pairing protocols
- Subscription billing, training plans, and coaching marketplaces
- Live real-time beacon sharing during active races

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of a GPS fitness platform like Strava?"
  hint="Consider Sunday-morning upload bursts, binary telemetry size over years, spatial matching against 50M segments, and leaderboard query latency."
>
  <ul>
    <li><strong>Sunday-morning burst ingestion:</strong> ~15M activities/day (~175/sec avg), peaking at <strong>2,000+ uploads/sec</strong> when weekend group rides finish simultaneously.</li>
    <li><strong>Raw telemetry storage:</strong> ~3,600 GPS points/hour (~30 KB compressed FIT/Protobuf per ride) &rarr; <strong>450 GB/day</strong> (~164 TB/year) in object storage.</li>
    <li><strong>Spatial search space:</strong> <strong>50M global segments</strong> — matching a 4,000-point ride cannot scan raw geometry brute-force.</li>
    <li><strong>Sub-50ms leaderboard reads:</strong> Segment rankings and athlete rank lookups must serve in <code>&lt;50 ms</code> p99.</li>
    <li><strong>Durability &amp; anti-cheat integrity:</strong> Raw FIT files must be preserved permanently for retroactive segment backfills and vehicle-doping audits.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Registered athletes:** 100 Million total; **10 Million DAU**.
- **Activity upload rate:** **15 Million activities/day** (~175 uploads/sec average), spiking to **2,000 uploads/sec peak** on Sunday mornings.
- **GPS telemetry sizing:**
  - Average 1-hour ride at 1 Hz sampling = **3,600 points**.
  - Per point: `lat` (8 B) + `lng` (8 B) + `elevation` (4 B) + `timestamp` (8 B) + `hr/cadence` (4 B) &approx; **32 bytes**.
  - Uncompressed trace &approx; 115 KB; compressed binary FIT / Protocol Buffer &approx; **30 KB**.
  - Daily raw telemetry = $15\text{M} \times 30\text{ KB} \approx$ **450 GB/day** (&approx; **164 TB/year**).
- **Segments:** **50 Million active global segments** worldwide.

**Core Requirements**
1. **High Ingestion Burst Tolerance:** Absorb **2,000+ concurrent FIT/GPX uploads/sec** asynchronously without tying up API threads (`&lt;100 ms` upload acknowledgment).
2. **Spatial Accuracy Under GPS Drift:** Achieve millisecond-accurate start/finish split detection despite 5–15 meter urban-canyon or tree-cover sensor drift.
3. **Low-Latency Leaderboard Queries:** Serve Top-10 KOM/QOM and personal rank lookups in **`&lt;50 ms` p99** (`&lt;1 ms` from Redis).
4. **Permanent Telemetry Durability:** Preserve raw GPS binary files durably in object storage for segment backfills and route disputes.
5. **Leaderboard Integrity:** Automatically detect and exclude motorized ("digital doping") uploads from public rankings.

**Below the Line (Out of Scope)**
- Multi-region active-active synchronous writes for single-athlete timelines
- Real-time 1 Hz live-tracking WebSocket streaming to spectators
- ML-based personalized recovery and VO2max scoring

---

## 2. The Set Up

### Planning the Approach

Strava combines three distinct system archetypes: an **asynchronous blob + compute pipeline** (for FIT parsing and spatial geometry), a **geospatial indexing engine** (for matching 4,000-point tracks against 50M segments), and a **low-latency ranking + social fanout layer**. Spend minimal time on profile CRUD and focus squarely on:
1. Decoupling binary upload from CPU-heavy spatial matching.
2. Designing a **two-stage spatial matching pipeline** that filters 50M segments down in milliseconds.
3. Scaling **50M segment leaderboards** in memory without exploding RAM cost.

### System Interface & API Contracts

```http
# 1. Request presigned upload URL or upload FIT/GPX telemetry (Client -> Upload Gateway)
POST /v1/activities/upload
Content-Type: multipart/form-data
# Response: HTTP 202 Accepted { "activityId": "act_98412", "status": "PROCESSING" }

# 2. Fetch processed activity with simplified polyline & matched segment splits
GET /v1/activities/{activityId}

# 3. Query segment leaderboard (Global, Gender, or Age-Group filter)
GET /v1/segments/{segmentId}/leaderboard?filter=global&limit=10&athleteId=ath_101
```

Example leaderboard response (`200 OK`):

```json
{
  "segmentId": "seg_hawk_hill",
  "filter": "global",
  "topEfforts": [
    { "rank": 1, "athleteId": "ath_409", "elapsedTimeMs": 284120 },
    { "rank": 2, "athleteId": "ath_812", "elapsedTimeMs": 286450 }
  ],
  "viewerRank": { "rank": 142, "elapsedTimeMs": 342050 }
}
```

### Data Flow & Core Entities

1. **Upload & Persist:** Client uploads raw FIT/GPX binary via Upload Gateway (or direct S3 presigned URL); raw file lands in **S3** and an `ActivityUploadedEvent` is published to **Apache Kafka** (returning `202 Accepted`).
2. **Smooth & Simplify:** **Activity Processing Worker** parses the binary trace, applies a **Kalman filter** to strip GPS jitter, computes distance/elevation/moving time, and runs **Douglas-Peucker** simplification for map polylines.
3. **Match Segments:** **Segment Matching Engine** queries a spatial **PostGIS GiST / R-Tree index** using the activity's bounding box, validates direction and path alignment via **Discrete Fréchet Distance**, and interpolates exact start/end crossing timestamps.
4. **Commit Efforts & Rank:** Valid efforts are persisted to PostgreSQL (`segment_efforts`) and conditionally pushed into **Redis Sorted Sets (`ZSET`)** using `LT` (keep best/lowest elapsed time).
5. **Fanout Social Feed:** A post-processing event notifies followers' activity feeds (hybrid push/pull) so friends see the workout and can award Kudos.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Activity` | `activity_id` (PK), `athlete_id` (IDX), `sport_type`, `total_distance_m`, `elapsed_time_sec`, `elevation_gain_m`, `polyline_summary`, `raw_fit_s3_url`, `created_at` | PostgreSQL + S3 (raw FIT) | Workout summary metadata and encoded route polyline |
| `Segment` | `segment_id` (PK), `name`, `start_point`, `end_point`, `bounding_box` (GiST IDX), `distance_m`, `avg_grade`, `encoded_polyline` | PostgreSQL + PostGIS (R-Tree) | Canonical road/trail definitions and bounding envelopes |
| `SegmentEffort` | `effort_id` (PK), `segment_id`, `athlete_id`, `activity_id`, `elapsed_time_ms`, `rank_position`, `start_time`, `is_flagged` | PostgreSQL (sharded by `segment_id`) | Authoritative historical record of every segment traversal |
| `Leaderboard` | Key `lb:{segment_id}:{bucket}`, Score `elapsed_time_ms`, Member `athlete_id` | Redis Cluster (`ZSET`) | Sub-millisecond Top-10 KOM/QOM and `ZRANK` queries |

---

## 3. High-Level Design

### 1) Athletes Can Upload & Process GPS Activities Reliably

<SolutionTierAccordion
  tier="bad"
  title="Synchronous Processing on the Upload API Server"
  summary="Parse FIT files, run Kalman smoothing, and match segments inline before returning HTTP 200."
>
  <p><strong>Approach:</strong> The mobile app uploads a 30–150 KB FIT/GPX file to <code>POST /activities</code>, and the web handler parses the binary payload, queries spatial indexes, and updates leaderboards before responding.</p>
  <p><strong>Challenges:</strong> Binary decoding, Kalman filtering, and spatial polyline matching consume 2–4 seconds of CPU per activity. During Sunday-morning bursts (2,000 uploads/sec), thread pools saturate within seconds, mobile clients time out on flaky cellular connections, and failed requests risk losing the athlete's recorded workout.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Blob Storage + Kafka Asynchronous Worker Pool"
  summary="Persist raw FIT/GPX to S3 immediately, emit an event to Kafka, and return 202 Accepted in under 100 ms."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Upload Gateway streams the raw FIT/GPX payload straight to <strong>S3</strong> (or issues a presigned S3 upload URL to bypass API server bandwidth entirely), publishes an <code>ActivityUploadedEvent(activityId, s3Key, athleteId)</code> to <strong>Apache Kafka</strong>, and replies immediately with <strong>HTTP 202 Accepted</strong>.</p>
  <p><strong>Processing Pipeline:</strong> Stateless Kafka consumers pull the raw binary from S3, apply a <strong>Kalman filter</strong> to reject GPS spikes, compute moving time and elevation gain (using barometric or DEM elevation smoothing), and run the <strong>Douglas-Peucker</strong> algorithm to compress 3,600 points into a lightweight Google Encoded Polyline for UI rendering.</p>
  <p><strong>Resilience:</strong> Workers checkpoint offsets only after database commits succeed; poison or malformed FIT files route to a Dead Letter Queue (DLQ) without blocking healthy Sunday-morning traffic.</p>
</SolutionTierAccordion>

### 2) Automated Segment Matching Across 50M Global Segments

<SolutionTierAccordion
  tier="bad"
  title="Full Geometry Scan or Naive Bounding-Box Overlap Only"
  summary="Check every segment's polyline directly or match solely by bounding-box intersection."
>
  <p><strong>Approach A (Brute-Force):</strong> Compare the activity's 4,000 points against stored segment geometries across all 50M segments — impossible within CPU budgets.</p>
  <p><strong>Approach B (Bounding Box Only):</strong> Match any segment whose bounding box overlaps the activity's bounding box. This triggers massive false positives when an athlete rides a parallel highway, crosses a bridge over a trail segment, or rides a segment in the <em>opposite</em> direction.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Spatial Filtering: R-Tree Pruning + Discrete Fréchet Distance"
  summary="Prune 50M segments down to ~5–15 candidates via PostGIS GiST/R-Tree in under 5 ms, then verify path order, bearing, and interpolated splits."
  defaultOpen={true}
>
  <p><strong>Stage 1 (Coarse Spatial Pruning):</strong> Pre-compute a bounding-box envelope (<code>GEOMETRY</code>) for every segment indexed with a <strong>PostGIS GiST / R-Tree</strong> (partitioned by geographic region / S2 cell). Running <code>bounding_box &amp;&amp; ST_Envelope(activity_geom)</code> narrows 50M global segments down to <strong>5–15 local candidates in &lt;5 ms</strong>.</p>
  <p><strong>Stage 2 (Fine Path Verification):</strong> For each candidate segment <code>S = [p1, ..., pn]</code> against activity track <code>A = [a1, ..., am]</code>:</p>
  <ol>
    <li>Verify the athlete passed within a <strong>15-meter start gate</strong> and check directional bearing alignment.</li>
    <li>Compute the <strong>Discrete Fr&eacute;chet Distance</strong> (&ldquo;dog-on-a-leash&rdquo; ordered curve similarity) on the candidate sub-track and confirm deviation stays <code>&lt;= 20 meters</code> — catching parallel streets, wrong-way loops, and overpasses.</li>
    <li>Verify the <strong>15-meter finish gate</strong> and linearly interpolate exact millisecond crossing timestamps between adjacent 1 Hz GPS samples to compute <code>elapsed_time_ms = T_finish - T_start</code>.</li>
  </ol>
</SolutionTierAccordion>

### 3) Real-Time Segment Leaderboards & Social Feed

<SolutionTierAccordion
  tier="bad"
  title="SQL ORDER BY Over Segment Efforts Table"
  summary="Run SELECT ... ORDER BY elapsed_time_ms ASC LIMIT 10 on PostgreSQL at read time."
>
  <p><strong>Approach:</strong> Store all matched efforts in PostgreSQL and query top rankings and personal position dynamically using <code>ROW_NUMBER() OVER (ORDER BY elapsed_time_ms ASC)</code>.</p>
  <p><strong>Challenges:</strong> Popular segments (like Hawk Hill in San Francisco) accumulate millions of efforts. Computing exact global ranks and personal rank offsets via SQL window scans takes hundreds of milliseconds under load, saturating database read replicas whenever a group ride finishes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Redis Sorted Sets (ZSET with LT) + Hybrid Social Feed Fanout"
  summary="Maintain O(log N) Top-10 and rank lookups in Redis ZSETs while keeping PostgreSQL as the durable source of truth."
  defaultOpen={true}
>
  <p><strong>Leaderboard Updates:</strong> After committing the <code>SegmentEffort</code> row in PostgreSQL, the worker updates Redis using <code>ZADD lb:&#123;segment_id&#125;:global LT &#123;elapsed_time_ms&#125; &#123;athlete_id&#125;</code>. The <strong><code>LT</code></strong> (Less Than) flag ensures an athlete's personal record is overwritten <em>only</em> if the new time is faster than their existing best.</p>
  <p><strong>Fast Reads:</strong> <code>ZRANGE lb:&#123;segment_id&#125;:global 0 9 WITHSCORES</code> returns Top-10 KOM/QOM holders in <strong>&lt;1 ms</strong>, and <code>ZRANK</code> fetches the viewer's exact rank in <code>O(log N)</code>.</p>
  <p><strong>Social Feed:</strong> Use a hybrid fanout model — push completed activity IDs to followers' Redis feed lists for normal athletes, and fall back to pull-on-read merging for pro/celebrity athletes with hundreds of thousands of followers.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="geospatial-dispatch" title="Strava Activity Ingestion, Polyline Matching & Leaderboard Topology" />

<PatternCallout
  pattern="Proximity Search & Geospatial Indexes"
  href="/technical-knowledge/system-design/proximity-search-geospatial-indexes"
  summary="Matching 4,000-point GPS polylines against 50M segments in milliseconds relies on spatial bounding-box indexing (R-Tree / PostGIS GiST or S2 cells) to eliminate 99.999% of irrelevant geometry before running ordered Fréchet curve matching."
/>

---

## 4. Potential Deep Dives

### 1) Two-Stage Spatial Matching, Kalman Smoothing & Endpoint Interpolation

Consumer GPS watches sample at 1 Hz with horizontal accuracy of 5–15 meters (worse under dense canopy or downtown skyscrapers). Naive matching breaks in three ways:
- **GPS Drift Spikes:** A single outlier coordinate 200 m off-route inflates distance and breaks segment matching. **Fix:** Run a **Kalman filter** (incorporating velocity and heading state vectors) before matching, rejecting physically impossible jumps, then run **Douglas-Peucker** solely on the display polyline (never match segments against a heavily simplified display polyline — match against the smoothed 1 Hz trace!).
- **Order-Sensitive Matching (Why Point-in-Polygon Fails):** Checking whether points merely fall inside a 20 m polygon buffer fails when an athlete rides out-and-back or crosses an intersection. **Discrete Fréchet Distance** preserves temporal ordering (`a_i` must progress monotonically along `p_j`), guaranteeing direction and full traversal.
- **Sub-Second Timing Precision:** If 1 Hz samples land 8 meters before and 6 meters after the exact `start_point` line, snapping to the nearest sample introduces up to 1–2 seconds of error on short sprints. **Fix:** Project the segment start/end gate perpendicular to the segment bearing and **linearly interpolate** the crossing timestamp between the two bounding GPS points using covered distance ratio.

### 2) Scaling Leaderboards for 50M Segments Without Exploding Redis RAM

Storing all historical efforts for 50M segments inside Redis in-memory `ZSET`s is cost-prohibitive if cold segments sit unused for months:
- **Store Only Personal Bests in Redis:** A `ZSET` keyed by `athlete_id` holds at most one entry per athlete per segment (their PR via `ZADD ... LT`), not every slow commute ride.
- **Hot/Cold Tiered Caching:** Keep active/popular segments in Redis Cluster (LRU/LFU eviction with `allkeys-lfu` or application-level TTL of 30 days). On a cache miss for a dormant rural trail segment, a Leaderboard Service reconstructs the `ZSET` on demand from the PostgreSQL `segment_efforts` table (indexed on `(segment_id, is_flagged, elapsed_time_ms)`), warms Redis, and serves the request in `&lt;40 ms`.
- **Filtered Leaderboards (Gender, Age Group, Weight Class):** Instead of maintaining combinatorial `ZSET` buckets (`gender × age × club × year`) for every cold segment, pre-materialize separate `ZSET` keys only for core high-traffic facets (`global`, `M`, `F`) and serve narrower slices (e.g., `35–44`, `today`) from indexed PostgreSQL/ClickHouse queries or bitmask intersections.

### 3) Digital Doping & Physics-Based Anomaly Detection

When someone forgets to stop their bike computer before driving home, an impossible 90 km/h climb steals the KOM/QOM crown:
- **Kinematic & Grade Physics Envelopes:** Evaluate segment speed against elevation grade (`avg_grade`). For example, climbing a 7% grade faster than `45 km/h` (or exceeding `75 km/h` on flats / instantaneous acceleration `&gt;15 m/s^2`) exceeds sustained human power-to-weight limits (~6.5 W/kg) and triggers automatic flagging.
- **Multi-Sensor Telemetry Correlation:** Cross-check velocity against paired ANT+/BLE sensors inside the FIT file — zero crank cadence or a resting heart rate (`~60 bpm`) while accelerating uphill at 40 km/h strongly indicates motorized travel.
- **Non-Destructive Flagging:** Flagged efforts set `is_flagged = true` in PostgreSQL and are omitted (`ZREM`) from public `ZSET` leaderboards while remaining visible on the athlete's private activity log (allowing manual cropping of the car ride tail to restore legitimate segment splits).

### 4) Historical Segment Backfilling & Celebrity Social Fanout

<SolutionTierAccordion
  tier="bad"
  title="Scan Full Historical Activity Tables Synchronously on Segment Creation"
  summary="When an athlete creates a new segment, immediately query all 10 years of activities inline."
>
  <p><strong>Approach:</strong> Trigger an immediate PostGIS scan over billions of historical activity polylines and enqueue matching workers onto the same Kafka topic used for live activity uploads.</p>
  <p><strong>Challenges:</strong> Backfilling a newly created 2 km city segment can match 500,000+ historical rides, saturating database IOPS and starving live Sunday-morning activity processing.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Spatial Index Pruning + Low-Priority Isolated Backfill Pipeline"
  summary="Filter historical activities via S2/R-Tree bounding boxes first, then replay raw S3 FIT traces through an isolated low-priority queue."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Store each historical activity's compact <strong>bounding box envelope</strong> (and S2 cell coverage tokens) in a spatial index. When a new segment is created:</p>
  <ol>
    <li>Query the spatial index to find only historical activities whose bounding box contains the new segment's bounding box — shrinking billions of activities down to a tiny regional candidate set.</li>
    <li>Publish candidate <code>(activityId, newSegmentId)</code> pairs onto a <strong>dedicated low-priority backfill Kafka topic</strong> consumed by rate-limited spot/preemptible workers.</li>
    <li>Live uploads on the primary topic remain completely isolated and unaffected; historical KOMs appear asynchronously within minutes.</li>
  </ol>
</SolutionTierAccordion>

- **Celebrity Athlete Social Fanout:** When a Tour de France rider with 2 million followers finishes a stage, eager fanout-on-write would perform 2M Redis feed pushes simultaneously. Use **hybrid fanout**: push-on-write for regular athletes (`&lt;5,000` followers) and pull-on-read merging for high-follower accounts (caching the celebrity's recent 50 activities in a single shared Redis list).

### 5) Privacy Zones & Biometric GPS Residency

GPS traces start and end at athletes' homes and workplaces:
- **Privacy Circle Obfuscation:** Never mutate the immutable raw FIT file in S3 (required for accurate segment matching and audits). Instead, store user-configured privacy radii (`200 m–1 km`) and **trim/mask start and end polyline points at read time** (or store a pre-trimmed `public_polyline` alongside `raw_fit_s3_url`), while suppressing segment matches that start or end inside a private zone.
- **GDPR Right to Erasure:** Deleting an account hard-deletes the S3 raw FIT object, removes relational rows, and dispatches asynchronous `ZREM` tombstones across matched `segment_id` leaderboards.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Designs clean core schemas and separates upload ingestion from leaderboard serving.',
    bar: [
      'Defines schemas for Athletes, Activities, Segments, and SegmentEfforts.',
      'Decouples FIT/GPX upload via object storage + message queue rather than blocking HTTP.',
      'Uses Redis Sorted Sets (ZSET) for sub-50 ms leaderboard queries and bounding boxes for spatial search.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives spatial matching accuracy, sensor smoothing, ZSET semantics, and anti-cheat mechanics.',
    bar: [
      'Designs two-stage matching (R-Tree/PostGIS bounding box pruning followed by Discrete Fréchet Distance).',
      'Explains Kalman smoothing, Douglas-Peucker display simplification, and linear timestamp interpolation.',
      'Uses ZADD LT for personal bests, hot/cold ZSET eviction, and physics/sensor anomaly detection.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates fleet-wide scale traps, isolation boundaries, and privacy/operational trade-offs.',
    bar: [
      'Architects isolated historical segment backfilling across billions of S3 FIT files without starving live uploads.',
      'Solves celebrity athlete feed fanout via hybrid push/pull and bounds Redis RAM across 50M segments.',
      'Addresses read-time privacy circle obfuscation, GDPR ZREM cleanup, and regional data residency.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Strava Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Ingestion From Heavy Geometry Compute:** Anchor upfront on Sunday-morning bursts (2,000+ FIT uploads/sec); never parse binary telemetry or run spatial matching on the upload API thread.
2. **Quantify the Telemetry & Search Space:** 15M rides/day × ~30 KB FIT &approx; 450 GB/day (164 TB/yr in S3), matched against **50M global segments**.
3. **Frame Matching as Two-Stage Spatial Pruning:** Coarse R-Tree/PostGIS bounding-box filtering (`50M -> 10 candidates` in `&lt;5 ms`), followed by order-preserving Discrete Fréchet Distance and millisecond endpoint interpolation.
4. **Anchor Day-2 Operations:** Call out hot/cold Redis `ZSET` tiering, isolated backfill queues for newly created segments, digital-doping anomaly flags, and home privacy-zone masking.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not just store the GPS coordinate array in PostgreSQL and use `ST_DWithin` to match segments?"
* **Junior/Mid Answer:** *"PostGIS can store the activity polyline and check if points are within 20 meters of a segment."*
* **Principal Rebuttal:** *"Raw 1 Hz telemetry is **450 GB/day (164 TB/yr)** — stuffing raw point arrays into OLTP tables destroys vacuuming and buffer pools. Keep raw binary FIT files in **S3** and store only compressed display polylines and bounding envelopes in PostGIS. Even more importantly, `ST_DWithin` ignores **direction and sequence**: an athlete riding a segment backward or crossing an overpass triggers false matches unless Stage 2 validates bearing and **Discrete Fréchet Distance**."*

#### Trap 2: "Just run `ZADD leaderboard:{segmentId} GT elapsedTimeMs athleteId` in Redis to maintain the leaderboard!"
* **Junior/Mid Answer:** *"Yes, Redis ZSETs sort automatically and `GT` keeps the leaderboard updated in O(log N)."*
* **Principal Rebuttal:** *"Two critical bugs there: first, racing leaderboards rank **lowest elapsed time** first, so you must use **`LT` (Less Than)** — `GT` would overwrite a faster PR with a slower commute! Second, pinning all 50M segments (plus demographic sub-buckets) permanently in Redis RAM is prohibitively expensive. Store only personal bests in Redis, evict dormant segments via LFU/TTL, and hydrate misses on demand from PostgreSQL partitioned by `segment_id`."*

#### Trap 3: "When a user creates a new segment, how do you populate its leaderboard without melting production?"
* **Junior/Mid Answer:** *"Run a background job that scans past activities in PostgreSQL and runs the matching algorithm."*
* **Principal Rebuttal:** *"Scanning billions of historical activities directly saturates database IOPS and starves live Sunday-morning uploads. Instead, query a **spatial bounding-box index of historical activity envelopes** (or S2 cell inverted index) to isolate only regional overlaps, then feed candidate `(activityId, segmentId)` pairs into a **rate-limited, isolated backfill Kafka topic** that fetches raw FIT binaries from S3 without touching the live ingestion SLA."*

#### Trap 4: "Should we run segment matching on the Douglas-Peucker simplified polyline to save CPU?"
* **Junior/Mid Answer:** *"Yes, fewer points means faster matching and less memory."*
* **Principal Rebuttal:** *"Simplifying too aggressively strips intermediate vertices around hairpin turns and blurs exact start/finish gate crossings by tens of meters. Use **Douglas-Peucker** strictly to shrink map-rendering payloads for mobile clients; always run segment matching and millisecond linear timestamp interpolation against the **Kalman-smoothed 1 Hz trace**."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Segment matching** | "Check if GPS points are near the segment with PostGIS." | "Two-stage pipeline: **PostGIS GiST / R-Tree** pruning (`50M -> ~10` in `&lt;5 ms`) + **Discrete Fréchet Distance** + linear ms interpolation." |
| **Leaderboard updates** | "Use Redis `ZSET` sorted by time." | "Use `ZADD ... LT` for PRs, tier hot vs. cold segments out of RAM into PostgreSQL, and exclude `is_flagged` vehicle rides." |
| **GPS noise & compression** | "Smooth points and store polylines." | "**Kalman filter** on raw 1 Hz trace for matching accuracy; **Douglas-Peucker** only for UI display polylines; raw FIT archived in **S3**." |
| **New segment backfill** | "Scan old rides in a cron job." | "Spatial envelope index lookup &rarr; isolated low-priority Kafka backfill queue with rate-limited workers to protect live ingestion." |
| **Privacy & anti-cheat** | "Let users report cheaters and hide their address." | "Physics grade/speed bounds + ANT+ cadence/HR correlation; read-time **privacy circle trimming** without mutating S3 raw FIT." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Proximity Search & Geospatial Indexes](/technical-knowledge/system-design/proximity-search-geospatial-indexes)
- [Large Blobs & Object Storage](/technical-knowledge/system-design/large-blobs)
- [Long-Running Tasks & Async Workflows](/technical-knowledge/system-design/long-running-tasks)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Apache Kafka Overview](/technical-knowledge/kafka/core/kafka-overview)
