---
id: top-k
title: Design a Real-Time Top K Heavy Hitters System Like YouTube
sidebar_label: 12. YouTube Top K (Heavy Hitters)
description: Staff-level system design breakdown for a real-time Top K heavy hitters platform at 700k+ views/sec using partitioned stream aggregation, sliding bucket deltas, Count-Min Sketch, and precomputed Redis leaderboards.
tags: [system-design, problem-breakdowns, scaling-writes, scaling-reads, kafka, flink, count-min-sketch, redis, olap]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# YouTube Top K (Heavy Hitters)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
  ]}
  companies={['Meta', 'LinkedIn', 'Google', 'Monzo', 'YouTube']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Real-Time Top K Heavy Hitters System?]
A Top K Heavy Hitters platform (such as YouTube Trending, Spotify Top Charts, or X/Twitter Trending Topics) continuously ingests billions of raw engagement events and identifies the `K` highest-frequency items (`K <= 1,000`) over rolling or tumbling time windows—serving global and segmented leaderboards in milliseconds without exhausting cluster memory.
:::

### Functional Requirements

**Core Requirements**
1. **All-Time Top K Queries:** Return the top `K` most-viewed videos of all time (`K <= 1,000`).
2. **Time-Windowed Top K Queries:** Return the top `K` most-viewed videos (`K <= 1,000`) over **1-hour (`1h`)**, **1-day (`1d`)**, **1-month (`1m`)**, and **all-time** lookback windows (with optional category/country segmentation if scoped).

**Below the Line (Out of Scope)**
- Arbitrary custom date ranges or arbitrary `(start, end)` intervals (lookback windows anchored at "now" only)
- Personalized ML ranking, watch-history recommendations, or user-specific feeds
- Exact real-time view counter display on individual video watch pages
- Upstream client DRM, ad-view billing, and multi-channel attribution

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and capacity numbers turn 'Top K videos' from a trivial SQL query into a Staff-level distributed systems problem?"
  hint="Think about global view ingestion QPS, 10-year corpus cardinality, window tabulation lag, and why exact hash maps or naive GROUP BY queries collapse."
>
  <ul>
    <li><strong>Massive write throughput:</strong> ~70B views/day averages <strong>~700k–810k views/sec</strong> and spikes past <strong>1M+ events/sec</strong> during global live events.</li>
    <li><strong>Billion-scale key cardinality:</strong> ~1M new videos uploaded/day grows to <strong>~3.6B–4B distinct videos</strong> over 10 years (~64 GB just for naive ID + count pairs, before indexes or time buckets).</li>
    <li><strong>Sub-minute tabulation delay:</strong> New viral surges must reflect in leaderboards within <strong>&le;1 minute</strong>.</li>
    <li><strong>Millisecond read SLA:</strong> Leaderboard endpoints must respond in <strong>tens of milliseconds</strong> (<code>&lt;20 ms</code> p99, <code>&lt;5 ms</code> from Redis).</li>
    <li><strong>Exactness vs. bounded approximation:</strong> Clarify early whether exact counts are strictly required or if a <strong>Count-Min Sketch</strong> (<code>&epsilon; &le; 0.1%</code>) is acceptable to slash state memory from gigabytes to megabytes.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily view volume:** ~70 Billion views/day &rarr; **~700,000+ transactions/sec (TPS)** average (peaking past **1,000,000+ events/sec** during global premieres).
- **Video corpus growth:** ~1 hour of video uploaded every second &rarr; **~1M new videos/day** &rarr; **~3.6B–4B distinct videos** over 10 years (~100M active videos daily).
- **Naive table footprint:** `4B videos × 16 bytes` (`videoId` + `BIGINT count`) ≈ **64 GB** uncompressed—before B-Tree indexes, replication, or multiplying row count across hourly/minute time windows.

**Core Requirements**
1. **Low Tabulation Delay:** Surface shifting viral trends within **&le;1 minute** of view occurrence.
2. **Tens-of-Milliseconds Read Latency:** Serve `GET /views/top-k` in **`&lt;20 ms` p99** (`&lt;5 ms` typical from in-memory leaderboards).
3. **High Write Throughput & Bounded Memory:** Sustain **700k–1M+ events/sec** across billions of distinct `videoId`s without single-node locks, GC stalls, or OOM crashes.
4. **Count Precision (or Controlled Approximation):** Maintain exact/precise counts when backed by partitioned window aggregates, or mathematically bounded error (`ε ≤ 0.1%` at 99.9% confidence) when trading exactness for sub-MB probabilistic sketches.

**Below the Line (Out of Scope)**
- Cross-region strong linearizability across continental edges
- Ad-hoc analytical slicing across arbitrary unindexed user demographics

---

## 2. The Set Up

### Planning the Approach

A Top K system has extreme **read/write asymmetry**: 700,000+ raw view writes every second versus read queries that only ever ask for at most `1,000` winning IDs. Rather than indexing billions of raw rows on every write, structure your design around:
1. A clean **read interface** and partitioned **upstream view stream** contract.
2. Separating **stream aggregation** (reducing 700k TPS into small window deltas) from **leaderboard serving** (O(1)/O(K) memory reads).
3. Solving **sliding window state explosion** and **hot-video skew** systematically.

### System Interface & API Contracts

Assume an upstream playback telemetry gateway emits validated view events onto a partitioned **Kafka `ViewEvent` stream**.

```http
# 1. Query Top K Videos for a Lookback Window (Client -> Leaderboard API)
GET /v1/views/top-k?window=1h&k=100
```

Example response (`200 OK`):

```json
{
  "window": "1h",
  "k": 100,
  "generatedAt": "2027-01-01T14:30:00Z",
  "items": [
    { "rank": 1, "videoId": "dQw4w9WgXcQ", "views": 1420500 },
    { "rank": 2, "videoId": "9bZkp7q19f0", "views": 982100 }
  ]
}
```

Upstream Kafka `ViewEvent` message payload (partitioned by `videoId` unless salted for viral skew):

```json
{
  "eventId": "evt_9f82c1a4",
  "videoId": "dQw4w9WgXcQ",
  "watchedAt": "2027-01-01T14:29:42.183Z",
  "countryCode": "US",
  "categoryId": 10
}
```

### Data Flow & Core Entities

1. **Ingest:** Playback clients emit view beacons; gateways publish `ViewEvent` records to a partitioned Kafka topic.
2. **Aggregate:** Stream processors (Apache Flink) consume partitions, group counts by `videoId` within event-time buckets (plus watermarks for late mobile pings), and optionally update a Count-Min Sketch + local Min-Heap.
3. **Reduce & Materialize:** Per-window candidate counts merge into global Top-K leaderboards (`K <= 1,000`) written to Redis Sorted Sets (`ZSET`) and/or per-window aggregate stores.
4. **Serve:** `GET /v1/views/top-k` reads precomputed rankings from Redis in `&lt;5 ms` with zero database scans on the user read path.

| Entity | Key Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `ViewEvent` | `eventId`, `videoId`, `watchedAt`, `countryCode` | Kafka (1–30d retention) | Durable partitioned ingestion & replay log |
| `WindowVideoViews` | `(windowType, videoId)`, `viewCount`, `updatedAt` | Flink RocksDB / Sharded OLTP / OLAP | Exact or rolled-up per-window video counts |
| `TopKLeaderboard` | `top-k:{window}:{bucket}`, `rank`, `videoId`, `views` | Redis `ZSET` | Sub-5 ms precomputed serving leaderboard (`K <= 1,000`) |

---

## 3. High-Level Design

Iterate cleanly from naive single-database designs to a production two-stage streaming architecture against each Functional Requirement.

### 1) Query All-Time Top K Videos (K &le; 1,000)

<SolutionTierAccordion
  tier="bad"
  title="Direct Unbatched Upserts into a Single Postgres Table"
  summary="Every Kafka ViewEvent triggers an immediate row lock and B-Tree index update on VideoViews."
>
  <p><strong>Approach:</strong> A view consumer reads <code>ViewEvent</code> records and executes <code>INSERT INTO video_views (video_id, views) ... ON CONFLICT DO UPDATE SET views = views + 1</code> on a single Postgres instance, indexed on <code>views DESC</code> so <code>ORDER BY views DESC LIMIT k</code> reads in <code>O(k)</code>.</p>
  <p><strong>Challenges:</strong> Even though reads are fast <code>O(k)</code> index scans, maintaining a global B-Tree index on <code>views</code> costs <code>O(log n)</code> random page writes per update. At <strong>700,000 TPS</strong> across 4B rows (~64 GB table + massive index), single-node IOPS, WAL fsync, and hot-row lock contention on viral videos collapse immediately.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Micro-Batched Consumer Writes + Read Cache"
  summary="Buffer increments in consumer memory for a few seconds before flushing bulk updates to Postgres."
>
  <p><strong>Approach:</strong> Consumers aggregate deltas in memory over 5–10 second batches and flush bulk <code>views = views + delta</code> updates into a sharded <code>VideoViews</code> table while caching top-K reads.</p>
  <p><strong>Challenges:</strong> Collapses duplicate increments on popular videos, but raw consumer crashes lose unbuffered deltas unless offsets commit only after DB flush, and extending this pattern directly to overlapping time windows explodes table size and scan cost.</p>
</SolutionTierAccordion>

### 2) Query 1-Hour, 1-Day, and 1-Month Top K Windows

<SolutionTierAccordion
  tier="bad"
  title="Add Hourly Timestamp Column and Run GROUP BY at Query Time"
  summary="Store (videoId, hourBucket, views) in one table and aggregate across time ranges per API call."
>
  <p><strong>Approach:</strong> Partition rows by hour bucket and run <code>SELECT video_id, SUM(views) FROM video_views WHERE bucket &gt;= NOW() - INTERVAL '30 days' GROUP BY video_id ORDER BY 2 DESC LIMIT 100</code>.</p>
  <p><strong>Challenges:</strong> Storing an hourly row for every active video multiplies storage by <code>24 × 30 = 720</code>+ rows per month, while every 1-month query triggers multi-gigabyte hash aggregations and top-N sorts—blowing past the <code>&lt;20 ms</code> latency SLA under any read concurrency.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Partitioned Stream Aggregation (Kafka + Flink -> Redis ZSET / Window Aggregates)"
  summary="Collapse 700k TPS in Flink event-time windows, merge local Top-K candidates, and serve from Redis ZSET."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Partition Kafka by <code>videoId</code> and process events in <strong>Apache Flink</strong> using event time and bounded watermarks:</p>
  <ol>
    <li><strong>Stage 1 (Map / Partitioned Local Aggregation):</strong> Parallel Flink task slots track per-window counts (exact in RocksDB or compact via Count-Min Sketch + local Min-Heap of size <code>K</code>) and emit only top candidates or aggregated minute deltas every 10–60 seconds.</li>
    <li><strong>Stage 2 (Reduce / Global Leaderboard Merge):</strong> A lightweight reducer merges candidate lists across shards into the global top <code>K &le; 1,000</code> and atomically swaps/updates a <strong>Redis Sorted Set (<code>ZSET</code>)</strong> per window (<code>topk:1h</code>, <code>topk:1d</code>, <code>topk:1m</code>, <code>topk:all</code>).</li>
    <li><strong>Read Path:</strong> API servers execute <code>ZREVRANGE topk:1h 0 99 WITHSCORES</code> in <strong><code>&lt;2 ms</code></strong> with zero database hits.</li>
  </ol>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="stream-analytics" title="YouTube Top K Real-Time Streaming & Aggregation Topology" />

<PatternCallout
  pattern="Scaling Writes"
  href="/technical-knowledge/system-design/scaling-writes"
  summary="Absorbing 700,000+ view events/sec requires collapsing raw writes before they touch persistent indexes: partitioned Kafka ingestion, in-stream window pre-aggregation in Flink, and serving precomputed K <= 1,000 leaderboards straight from Redis."
/>

---

## 4. Potential Deep Dives

### 1) Eliminating Database Read Hotspots & Cache Stampedes

Even if Top K queries only inspect `1,000` items, serving viral dashboards straight from a database fails under high read QPS or cold window rollovers.

<SolutionTierAccordion
  tier="good"
  title="On-Demand Redis / Memcached Cache with Window-Aligned Keys"
  summary="Cache top-k:{window}:{truncated_ts} with multi-minute/hour TTL and request coalescing."
>
  <p><strong>Approach:</strong> Key Redis entries by truncated boundary (e.g., <code>top-k:1h:202701011400</code>) and coalesce concurrent misses with singleflight locking so only one request queries the backing store.</p>
  <p><strong>Challenges:</strong> At the exact moment a window key expires or rolls over, the first wave of callers still suffers a synchronous cold-cache latency spike (violating the tens-of-milliseconds SLA) while waiting for an expensive backing query.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Proactive Precomputation + Stale-While-Revalidate Fallback"
  summary="Flink/cron pipeline warms the next leaderboard key ahead of window rollovers and keeps stale fallback."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Never compute Top K lazily on user request. Either Flink emits updated rankings continuously every 10–30 seconds into a standby Redis key followed by atomic <code>RENAME</code>, or a scheduled precomputation worker materializes the next boundary key <em>before</em> the clock flips. Keep the prior snapshot with a long fallback TTL so transient pipeline delays serve slightly stale data in <code>&lt;5 ms</code> rather than timing out.</p>
</SolutionTierAccordion>

### 2) Scaling to 700,000+ Views/Second & Viral Skew

Walk the write pipeline end to end:
- **Naive Sharding Ceiling:** Sharding both Kafka and Postgres by `videoId` at ~10k TPS per Postgres primary requires **~70 database shards** plus a **70-way scatter-gather merge** on every Top K recomputation. Worse, a single viral premiere (e.g., 150k views/sec on one `videoId`) overwhelms its single partition and database shard.
- **Stream Pre-Aggregation (10–100x Write Reduction):** Inserting **Apache Flink** with **`BoundedOutOfOrdernessWatermarkStrategy`** (30 s–2 min tolerance for delayed mobile telemetry) and **1-minute tumbling pre-aggregation** collapses 150,000 raw increments for one viral video into **1 single aggregated delta per minute**, shrinking storage pressure down to **~5–10 shards** (or eliminating Postgres entirely in favor of Redis `ZSET`s).
- **Mitigating Hot Kafka Partitions:** For mega-viral videos, attach a deterministic/random salt (`videoId:0` … `videoId:N`) at the gateway so ingestion fans out across `N` Kafka partitions and Flink subtasks; Stage 1 sums each salted partial count independently, and Stage 2 strips `:salt` before adding into the global video total.

### 3) Optimizing Top-K Storage & Exact Sliding Window Mechanics

How do we compute a **rolling 1-hour or 1-month window** refreshed every **1 minute** without blowing up memory?

- **Why Naive Flink Sliding Windows Fail:** Configuring native `SlidingEventTimeWindows.of(Time.days(30), Time.minutes(1))` forces Flink to assign every single `ViewEvent` into `30 × 24 × 60 = 43,200` overlapping windows simultaneously—multiplying state memory by **`43,200x`**!
- **Discrete 1-Minute Bucket Ring Buffer (`+(T)` / `-(T - window)` Deltas):**
  1. Partition each rolling window into discrete 1-minute tumbling buckets: `60` buckets for `1h`, `1,440` for `1d`, or `43,200` for `1m` (alternatively, negotiate tumbling `1d`/`1m` with sliding `1h` to bound bucket retention).
  2. As minute `T` closes, **add `+(T)`** and **subtract `-(T - window)`** in `O(1)` per active video: `W(1h) = Σ B[t - i]` for `i = 0..59`.
  3. **Lagged Kafka Consumer Pattern (Zero Long-Lived RocksDB Buckets):** Retain raw/1m-aggregated `ViewEvent`s in Kafka for 30 days. A primary consumer group reads at `now` (`+1`), while a lagged consumer group reads at `now - 1h` or `now - 1m` (`-1`), keeping sliding counters exact without storing 30 days of per-minute RocksDB arrays!

<SolutionTierAccordion
  tier="good"
  title="Per-Window Aggregate Tables (VideoViewsLastHour / Day / Month)"
  summary="Maintain separate materialized Postgres/OLAP tables indexed on views, updated in bulk by Flink."
>
  <p><strong>Approach:</strong> Flink writes bulk minute/window deltas into dedicated <code>video_views_1h</code>, <code>video_views_1d</code>, and <code>video_views_1m</code> tables (using unlogged tables or relaxed fsync for speed), each indexed on <code>views DESC</code>.</p>
  <p><strong>Trade-Off vs. Pure Flink + Redis:</strong> Maintaining exact tables supports arbitrary drill-downs and auditability, whereas keeping state solely inside <strong>Flink + RocksDB -&gt; local Min-Heap -&gt; Redis ZSET</strong> removes an entire database tier—at the cost of RocksDB disk sizing and steeper operational recovery tuning.</p>
</SolutionTierAccordion>

### 4) Sub-Linear Memory with Count-Min Sketch (CMS) & Min-Heap

When exactness across 4 billion videos is relaxed to bounded approximation (`ε ≤ 0.1%`), **Count-Min Sketch + Min-Heap (`K <= 1,000`)** replaces gigabytes of hash maps with **kilobytes**.

- **Mechanics:** A CMS is a `d × w` 2D integer matrix paired with `d` independent hash functions (`h1 … hd`). On each view of `videoId`, increment `matrix[r][hr(videoId) % w]` across all `d` rows.
- **Why `min()` Bounds Collisions:** Hash collisions can only *inflate* counters—never shrink them. Querying `min_r(matrix[r][hr(videoId) % w])` cancels worst-case collision noise.
- **Space Math:** Choosing `w = ceil(e / ε)` and `d = ceil(ln(1 / δ))`: for `ε = 0.001` (0.1% error) and `δ = 0.001` (99.9% confidence), `w ≈ 2,718` and `d ≈ 7` requires just **`2,718 × 7 × 4 bytes ≈ 76 KB`** per window bucket! Pair it with a bounded Min-Heap of size `K = 1,000` updated whenever `CMS.estimate(videoId) > heap.peek().views`.

<SolutionTierAccordion
  tier="good"
  title="Redis Stack Count-Min Sketch (CMS.INCRBY) + Trimmed ZSET"
  summary="Offload CMS matrix and top-1,000 ZSET directly to Redis Stack modules."
>
  <p><strong>Approach:</strong> Workers execute <code>CMS.INCRBY</code> and <code>CMS.QUERY</code> in Redis, updating a <code>ZSET</code> trimmed to 1,000 members via <code>ZREMRANGEBYRANK</code>.</p>
  <p><strong>Challenges:</strong> Weak durability linkage between Kafka consumer offsets and Redis in-memory mutations—if Redis fails over mid-batch, replay can double-count increments in the non-idempotent sketch.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="In-Memory CMS + Min-Heap Inside Checkpointed Flink Operators"
  summary="Embed CMS + heap directly in Flink operator state tied to Kafka offsets; sink only Top-K snapshots to Redis."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Each Flink task slot maintains compact 1-minute CMS arrays (and supports sliding window expiration via element-wise subtraction of expiring minute sketches) plus a local <code>K=1,000</code> Min-Heap inside Flink's checkpointed state. Checkpoints align atomically with Kafka consumer offsets, and only final merged Top-K snapshots publish to Redis—yielding deterministic replay with sub-MB per-bucket memory.</p>
</SolutionTierAccordion>

### 5) Specialized Storage: Time-Series DBs vs. Real-Time OLAP

| Engine Class | Examples | Behavior at 4B `videoId` Cardinality | Verdict |
| :--- | :--- | :--- | :--- |
| **Classic TSDB** | InfluxDB, Prometheus | Indexes every unique `videoId` tag combination in RAM; billions of series cause inverted-index explosion and OOM. | **Avoid** for per-video Top K |
| **Relational TSDB** | TimescaleDB | Hypertables + continuous aggregates + columnar compression reduce disk, but 700k TPS still demands sharding + Redis cache. | **Good** with pre-aggregation |
| **Real-Time OLAP** | Apache Druid, Apache Pinot, ClickHouse | Druid ingest rollups, Pinot star-tree indexes, and ClickHouse `SummingMergeTree` absorb high cardinality and aggregate fast; watch background compaction SLAs under heavy update churn. | **Great** for multi-dimensional slicing (country/category) |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Identifies why naive SQL fails at 700k TPS and proposes a working partitioned + cached pipeline.',
    bar: [
      'Replaces synchronous DB row-per-view writes with Kafka ingestion and batched aggregation.',
      'Uses Redis Sorted Sets (ZSET) to serve Top K reads in milliseconds.',
      'Spots basic bottlenecks (single DB limit, hot videos) when guided.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives streaming vs. batch choices proactively and solves sliding windows and hot-key skew.',
    bar: [
      'Applies Flink event-time tumbling/bucketed deltas (+T / -(T-window)) with watermarks instead of naive native sliding windows.',
      'Solves viral hot shards with two-stage local/global reduction or selective key salting.',
      'Prevents cache stampedes via proactive precomputation before window boundaries.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Navigates the full algorithmic and storage trade-off space with production-grade precision.',
    bar: [
      'Quantifies Count-Min Sketch + Min-Heap error/space bounds (KB vs. 64 GB exact maps) and checkpointed Flink durability.',
      'Evaluates TSDB cardinality failure vs. Pinot/Druid/ClickHouse OLAP vs. pure Flink+RocksDB.',
      'Addresses operational Day-2 concerns: lagged-consumer sliding deltas, stale-cache fallback, and bot-burst anomaly filtering.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace YouTube Top K Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Quantify the Asymmetry Immediately:** State the gap between **700k–1M+ writes/sec** across **4B historical videos** (~64 GB raw ID+count) versus tiny **`K <= 1,000`** reads expected in **`&lt;20 ms`**.
2. **Clarify Two Pivots Early:** Ask whether counts must be **exact** or **bounded-approximate** (`Count-Min Sketch`), and whether windows are **tumbling** or **1-minute sliding lookbacks**—these two answers dictate your entire state footprint.
3. **Decouple Stream Aggregation from Memory Serving:** Use partitioned Kafka + Flink two-stage reduction so user-facing `GET /views/top-k` queries never touch raw event storage or run `GROUP BY`.
4. **Build in Day-2 Resilience:** Address viral hot-key salting, watermarks for late mobile telemetry, and precomputed Redis snapshots with stale fallback.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Just call `ZINCRBY` on a single Redis Sorted Set for every video view and `ZREVRANGE` on read!"
* **Junior/Mid Answer:** *"Redis `ZINCRBY` is O(log N) and in-memory, so it handles Top K reads and writes easily."*
* **Principal Rebuttal:** *"Single-threaded Redis caps out around ~100k ops/sec—far below **700k–1M TPS**—and holding **4 billion distinct `videoId`s** in one `ZSET` blows past 300+ GB of RAM with dangerous BGSAVE/failover pauses. Use **Kafka + Flink two-stage aggregation** to collapse 700k TPS into small deltas or a `K=1,000` heap, and treat Redis strictly as the **serving cache**."*

#### Trap 2: "In Flink, just use a built-in sliding window of size 1 month and slide 1 minute!"
* **Junior/Mid Answer:** *"Flink supports sliding windows natively, so a 1-month window sliding every 1 minute solves FR2 cleanly."*
* **Principal Rebuttal:** *"A native Flink 1-minute slide over a 30-day window assigns every view to **43,200 overlapping panes simultaneously**, multiplying RocksDB/heap state by **43,200x** and crashing the job. Instead, aggregate **1-minute tumbling buckets** and apply `+(T)` / `-(T - window)` deltas (or use a **lagged Kafka consumer group** reading at `now - 30d` against 30-day Kafka retention)."*

#### Trap 3: "Let's store per-video view counts in InfluxDB or Prometheus since it's time-series metrics!"
* **Junior/Mid Answer:** *"Yes, views over time are time-series metrics, so InfluxDB or Prometheus fits naturally."*
* **Principal Rebuttal:** *"Both engines suffer catastrophic **tag cardinality explosion** when `videoId` has hundreds of millions or billions of unique values—inverted series indexes exhaust RAM and degrade into full scans. Use **Flink + RocksDB / Count-Min Sketch** for Top K, or a **columnar real-time OLAP** store (ClickHouse `SummingMergeTree`, Druid, or Pinot) if multi-dimensional slicing is required."*

#### Trap 4: "Use Redis `CMS.INCRBY` directly from stateless ingestion pods so we don't even need Flink!"
* **Junior/Mid Answer:** *"Redis Stack has native Count-Min Sketch commands, which removes Flink complexity."*
* **Principal Rebuttal:** *"Calling `CMS.INCRBY` directly from stateless pods severs **offset-to-state atomicity**—if a pod crashes after incrementing Redis but before committing Kafka offsets, replay **double-counts non-idempotent CMS buckets**; if it commits first, crashes lose views. Embedding compact 1-minute CMS arrays inside **checkpointed Flink operators** couples state snapshots directly to Kafka offsets for deterministic recovery."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Counting at 700k TPS** | "Write views to Postgres or one Redis ZSET." | "Collapse 700k TPS in **Kafka + Flink**; keep Redis strictly as a `K <= 1,000` serving cache." |
| **1-month sliding window** | "Use native Flink 1m sliding windows." | "Avoid `43,200x` state blowup via **1m bucket deltas `+(T)/-(T-W)`** or a **lagged Kafka consumer**." |
| **Memory at 4B videos** | "Shard hash maps across 100 servers." | "Use **Count-Min Sketch (`~76 KB`/bucket) + Min-Heap** inside checkpointed Flink for `ε ≤ 0.1%`." |
| **Cache boundary rollover** | "Expire Redis key on TTL and recompute on miss." | "**Precompute next window key proactively** and retain stale snapshot fallback for `&lt;5 ms` SLA." |
| **Viral video hot shard** | "Add more Kafka partitions by `videoId`." | "1 viral video still hammers 1 partition; **selectively salt `videoId:0..N`** and merge in Stage 2." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Apache Kafka Overview](/technical-knowledge/kafka/core/kafka-overview)
- [Data Warehousing & OLAP](/technical-knowledge/database/data-warehousing-olap)
