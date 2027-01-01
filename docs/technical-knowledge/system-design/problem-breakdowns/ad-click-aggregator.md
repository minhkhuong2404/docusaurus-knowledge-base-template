---
id: ad-click-aggregator
title: Design an Ad Click Aggregator
sidebar_label: 15. Ad Click Aggregator
description: Staff-level system design breakdown for a real-time ad click ingestion, HMAC-signed deduplication, hot-shard salting, Lambda reconciliation, and sub-second OLAP analytics platform.
tags: [system-design, problem-breakdowns, scaling-writes, kafka, flink, clickhouse, olap, lambda-architecture]
---

import AdClickAggregatorDiagram from '@site/src/components/AdClickAggregatorDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Ad Click Aggregator

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
    { label: 'Stream Processing', href: '/technical-knowledge/kafka/core/kafka-overview' },
  ]}
  companies={['Meta', 'Google', 'Amazon', 'TikTok', 'Uber']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is an Ad Click Aggregator?]
An ad click aggregator captures high-volume user clicks on digital advertisements, redirects visitors to the advertiser's landing page, filters duplicate click attempts, and computes near-real-time click metrics that advertisers inspect on dashboards and billing systems rely on.
:::

### Functional Requirements

**Core Requirements**
1. **Click Tracking & Redirect:** Users click an ad and are reliably redirected to the advertiser's destination URL while the click is recorded.
2. **Time-Windowed Advertiser Analytics:** Advertisers query aggregated click metrics for their ads over configurable time ranges at **1-minute minimum granularity** (plus hourly/daily rollups).

**Below the Line (Out of Scope)**
- Ad targeting, auction bidding, and ranking models
- Ad serving / placement selection (treated as a black-box **Ad Placement Service**)
- Cross-device user attribution and post-click conversion funnels
- Offline marketing channels (billboards, print, TV)

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers matter most for an Ad Click Aggregator?"
  hint="Think about write throughput vs. read latency, financial accuracy, data durability, and duplicate-click abuse."
>
  <ul>
    <li><strong>Peak write scale:</strong> 10,000 clicks/sec peak (~1,000 avg using a 10x peak-to-average rule ≈ <strong>100M clicks/day</strong>).</li>
    <li><strong>Query latency:</strong> Sub-second (<code>&lt;500 ms</code>) dashboard reads across millions of ads.</li>
    <li><strong>Zero lost clicks:</strong> Advertisers are billed per click — durability and replayability are mandatory.</li>
    <li><strong>Idempotent counting:</strong> Accidental double-taps or replayed links must not inflate metrics.</li>
    <li><strong>Near-real-time freshness:</strong> Clicks appear on dashboards within ~1 minute.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Active ads:** ~10 million active ads.
- **Click throughput:** **10,000 clicks/sec peak** (&rarr; ~1,000 clicks/sec average using a 10x burst factor &rarr; **~100M clicks/day**).
- **Raw event storage:** ~100 bytes/event × 100M/day ≈ **10 GB/day uncompressed** (~3.6 TB/year before Parquet compression).
- **Dedup cache sizing:** 100M `impressionId` entries/day × 16 bytes ≈ **1.6 GB/day** in Redis Cluster.

**Core Requirements**
1. **High Write Throughput:** Sustain **10,000+ clicks/sec peak** without write-path lock contention or backpressure stalls.
2. **Low-Latency Analytics Reads:** Serve advertiser queries in **`&lt;500 ms` p99** (`&lt;50 ms` typical on pre-aggregated OLAP).
3. **Fault Tolerance & Zero Data Loss:** Survive processor crashes and transient outages via durable log retention and batch reconciliation.
4. **Near-Real-Time Freshness:** Reflect new clicks in dashboards within **~1 minute**.
5. **Idempotent Click Counting:** Prevent double-counting from accidental double-clicks or replayed click URLs.

**Below the Line (Out of Scope)**
- ML-based bot-farm / click-fraud scoring
- Rich demographic or geographic audience profiling
- End-to-end ad conversion attribution

---

## 2. The Set Up

### Planning the Approach

Unlike CRUD-heavy social apps, an Ad Click Aggregator is a **data-processing pipeline**. Spend less time modeling auxiliary UI entities and focus immediately on:
1. The **system interface** (click ingress + analytics egress).
2. The **end-to-end data flow** from user tap to advertiser dashboard.
3. The **write vs. read bottleneck** that drives every storage and stream decision.

### System Interface & API Contracts

```http
# 1. Click tracking + redirect (User Browser -> Click Processor)
GET /v1/ads/{adId}/click?impressionId={uuid}&sig={hmac_sha256}
# Response: HTTP 302 Found -> Location: https://advertiser.example/landing?utm_source=...

# 2. Advertiser metrics query (Dashboard -> Query Service)
GET /v1/ads/{adId}/metrics?start=2027-01-01T00:00:00Z&end=2027-01-01T01:00:00Z&granularity=1m
```

Example analytics response (`200 OK`):

```json
{
  "adId": "ad_771204",
  "granularity": "1m",
  "totalClicks": 1046,
  "series": [
    { "windowStart": "2027-01-01T00:00:00Z", "clicks": 412 },
    { "windowStart": "2027-01-01T00:01:00Z", "clicks": 634 }
  ]
}
```

### Data Flow & Core Entities

1. **Render:** Black-box Ad Placement Service serves an ad carrying an HMAC-signed `impressionId` and redirect URL.
2. **Click & Redirect:** User taps the ad; Click Processor validates the click, records the event, and redirects the browser to the advertiser's target URL.
3. **Aggregate:** Events are grouped into 1-minute tumbling windows keyed by `(adId, windowStart)` and written to an analytics store.
4. **Query:** Advertiser dashboards query pre-aggregated 1-minute, daily, or weekly rollups at sub-second latency.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `ClickEvent` | `impressionId`, `adId`, `advertiserId`, `clickedAt` | Kafka &rarr; S3 Parquet | Immutable raw event log for replay & audit |
| `AdMinuteAggregate` | `(advertiserId, adId, windowStart)`, `clickCount` | ClickHouse (`SummingMergeTree`) | Primary 1-minute serving table |
| `AdDailyRollup` | `(advertiserId, adId, dayStart)`, `clickCount` | ClickHouse / OLAP | Fast multi-week and annual trend queries |

---

## 3. High-Level Design

Build the design directly against each numbered Functional Requirement, iterating from naive designs toward production-grade architectures.

### 1) Users Can Click on Ads and Be Redirected to the Target

Assume the upstream **Ad Placement Service** renders each ad with our click tracking metadata. The key design question is **who performs the redirect**.

<SolutionTierAccordion
  tier="good"
  title="Client-Side Redirect + Async Tracking Beacon"
  summary="Browser navigates straight to the advertiser URL while firing a parallel POST /click beacon."
>
  <p><strong>Approach:</strong> The rendered ad links directly to the advertiser site. An inline click handler dispatches a non-blocking <code>POST /click</code> (or <code>navigator.sendBeacon</code>) request in parallel.</p>
  <p><strong>Challenges:</strong> Browser ad-blockers and privacy extensions routinely cancel third-party tracking requests; users copying the link or opening it in a new tab bypass the handler entirely; and the server cannot attach dynamic attribution parameters reliably.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Server-Side HTTP 302 Redirect"
  summary="User hits our /click endpoint first; we log the event and return 302 Found to the advertiser."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Every ad link points to <code>GET /v1/ads/&#123;adId&#125;/click?impressionId=...&amp;sig=...</code>. The Click Processor records the click, appends attribution parameters if needed, and replies with <strong>HTTP 302 Found</strong> (never 301 — permanent caching would prevent browsers from calling our server on subsequent clicks!).</p>
  <p><strong>Challenges:</strong> Adds one network round-trip (~20–40 ms) before the landing page starts loading, and places full peak click traffic on our horizontally scaled Click Processor fleet.</p>
</SolutionTierAccordion>

### 2) Advertisers Can Query Ad Click Metrics at 1-Minute Intervals

<SolutionTierAccordion
  tier="bad"
  title="Store Raw Clicks and Run GROUP BY on the Same Database"
  summary="Single OLTP database handles 10k inserts/sec and computes 1-minute aggregates on every read."
>
  <p><strong>Approach:</strong> Click Processor inserts rows into a relational <code>click_events</code> table; advertiser dashboards run <code>SELECT date_trunc('minute', clicked_at), COUNT(*) ... GROUP BY 1</code> at query time.</p>
  <p><strong>Challenges:</strong> Combining 10,000 raw writes/sec with repeated full-range <code>GROUP BY</code> scans saturates CPU, disk I/O, and buffer pools immediately — blowing past the sub-second query SLA and threatening lost writes under burst traffic.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Write-Optimized Store (Cassandra) + Periodic Spark Batch into OLAP"
  summary="Decouple raw LSM writes from columnar analytics via 5-minute Spark aggregations."
>
  <p><strong>Approach:</strong> Write raw clicks into a write-optimized LSM-tree store (e.g., Cassandra or DynamoDB). Every 5 minutes (~300 MB per batch at 10k/s peak × 100 B × 300 s), a Spark job aggregates counts per <code>(adId, windowStart)</code> and loads them into a columnar OLAP store (ClickHouse, Redshift, Snowflake, or BigQuery).</p>
  <p><strong>OLAP vs. Time-Series DB (TSDB):</strong> Standard TSDBs (InfluxDB, TimescaleDB) index every unique tag combination; <strong>10M high-cardinality <code>adId</code> series</strong> explode memory and index overhead. Columnar OLAP engines handle wide scans and high cardinality far more economically.</p>
  <p><strong>Challenges:</strong> Introduces 5+ minutes of end-to-end dashboard lag (plus Spark startup and ETL overhead) and risks straining the raw store during large backfill scans.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Real-Time Stream Processing (Kafka / Kinesis + Apache Flink -> OLAP)"
  summary="Ingest into a partitioned durable log and aggregate 1-minute event-time windows continuously."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Click Processor appends raw clicks to <strong>Apache Kafka</strong> (or AWS Kinesis). <strong>Apache Flink</strong> consumes the stream in parallel, groups events into <strong>1-minute tumbling windows using event time</strong> (not processing time), tracks <strong>watermarks</strong> for slightly late events, and flushes incremental window totals (e.g., every 10 seconds or at window close) into ClickHouse / OLAP.</p>
  <p><strong>Challenges:</strong> Higher operational complexity (broker partitioning, hot shards, consumer lag monitoring, and reconciling late or out-of-order events — solved cleanly in the Deep Dives below).</p>
</SolutionTierAccordion>

<AdClickAggregatorDiagram initialTab="evolution" />

<PatternCallout
  pattern="Scaling Writes"
  href="/technical-knowledge/system-design/scaling-writes"
  summary="The entire architecture — durable append-only stream ingestion, partitioned Flink aggregation, key salting, and asynchronous columnar sinks — exists to absorb 10,000+ writes/sec without putting locks or ad-hoc scans on the hot path."
/>

---

## 4. Potential Deep Dives

### 1) Scaling to 10,000 Clicks/Second & Hot Shards

Walk each hop systematically from edge to storage:
- **Click Processors:** Stateless behind an L4/L7 load balancer; horizontally auto-scale on CPU/request rate.
- **Ingestion Stream (Kafka / Kinesis):** Partition by `adId` so all clicks for an ad route cleanly to one aggregator. Remember concrete shard ceilings: **AWS Kinesis caps each shard at 1 MB/s or 1,000 records/sec** (10k/s peak requires &ge;10–20 shards even before headroom).
- **Handling Hot Shards (Celebrity Ads):** One viral Super Bowl ad can dump 6,000 clicks/sec onto a single shard! **Fix with selective key salting:** for known high-volume/high-budget ads, append a random suffix (`adId:0` … `adId:N`). Parallel Flink subtasks aggregate each salted partition independently, then **strip the `:salt` suffix** before sinking partial sums into ClickHouse `SummingMergeTree` (or upserting via `SUM`).
- **OLAP Serving Tier:** Managed warehouses (BigQuery, Snowflake) auto-scale compute; self-managed **ClickHouse** shards cleanly by **`advertiserId`** because advertisers almost always query only their own ads (eliminating scatter-gather queries).

<AdClickAggregatorDiagram initialTab="scaling_salting" />

### 2) Fault Tolerance, Zero Lost Clicks & Lambda Reconciliation

- **Durable Replicated Log (7-Day Retention):** Configure Kafka with `acks=all`, `replication.factor=3`, `min.insync.replicas=2`, and **7-day retention** so crashed consumers can replay missed offsets deterministically.
- **Pragmatic Flink State Recovery (Avoid Over-Engineering Checkpoints):** Heavy S3 checkpointing is textbook for multi-hour stateful joins, **but for tiny 1-minute tumbling windows**, a Flink crash loses at most 60 seconds of in-memory state. Replaying the last 1–2 minutes directly from Kafka is simpler, cheaper, and faster than managing huge distributed checkpoint snapshots.
- **Hybrid Lambda Reconciliation:** Mirror raw clicks continuously from Kafka to **S3 Parquet** (via Kafka Connect S3 Sink or Kinesis Firehose). Every night, a **Spark batch reconciliation job** recomputes authoritative daily/minute totals from the immutable S3 archive and **overwrites** the corresponding OLAP partitions — catching any late-arriving, out-of-order, or duplicate edge cases permanently.

<AdClickAggregatorDiagram initialTab="lambda_reconciliation" />

### 3) Preventing Duplicate Clicks & Replay Abuse

<SolutionTierAccordion
  tier="bad"
  title="Deduplicate by (userId, adId)"
  summary="Reject repeat clicks when the same user clicks the same ad again."
>
  <p><strong>Approach:</strong> Attach <code>userId</code> to the click payload and drop repeats matching <code>(userId, adId)</code>.</p>
  <p><strong>Challenges:</strong> Fails completely for logged-out visitors, breaks legitimate repeat interest across separate retargeting impressions (allowing at most 1 click per user per ad <em>forever</em>), and still fails to stop forged payloads sent directly to <code>/click</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="HMAC-Signed Impression ID + Redis Dedup Cache"
  summary="Mint one unique, tamper-proof impressionId per ad render and deduplicate per impression."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Every time the Ad Placement Service renders an ad, it generates a fresh <code>impressionId</code> and computes <code>sig = HMAC_SHA256(secret, impressionId + ":" + adId)</code>. On click, the Click Processor:</p>
  <ol>
    <li>Verifies the HMAC signature in O(1) CPU time (blocks forged or tampered IDs without touching a DB).</li>
    <li>Checks Redis Cluster with a 24-hour TTL (<strong>100M × 16 B ≈ 1.6 GB/day</strong>, easily fitting in memory).</li>
    <li><strong>Ordering invariant (prefer rare duplicate over lost click):</strong> Check Redis to reject known duplicates immediately; for unseen clicks, <strong>publish to Kafka FIRST, then write <code>SET impressionId 1 EX 86400 NX</code> to Redis</strong>. If Redis fails between Kafka write and cache write, the worst outcome is a rare duplicate caught by nightly Spark reconciliation — never a lost billable click.</li>
  </ol>
</SolutionTierAccordion>

:::note[What is an Impression?]
An **impression** is a single rendered instance of an ad on a user's screen. If the same user sees the same shoe ad twice in one evening, each render gets a distinct `impressionId` — double-tapping the *first* render counts once, while legitimately clicking a *second* render counts as a second billable click.
:::

<AdClickAggregatorDiagram initialTab="hmac_dedup" />

### 4) Sub-Second Multi-Day & Multi-Week Advertiser Queries

Querying a full year of 1-minute buckets for one ad scans `365 × 1,440 = 525,600` rows. Solve it with **hierarchical pre-aggregated rollup tables** populated nightly:
- **`ad_metrics_1m`:** Raw 1-minute Flink windows (hot retention: 30–90 days).
- **`ad_metrics_1d`:** Daily totals rolled up via scheduled job (or ClickHouse materialized views / `SummingMergeTree`).
- **`ad_metrics_1w`:** Weekly rollups for multi-year executive dashboards.
- **Query router:** Select the coarsest rollup covering the requested range, dropping a 1-year chart from 525,600 rows to **52 weekly rows** (`&lt;10 ms`).

### Final Architecture

<AdClickAggregatorDiagram initialTab="final_design" />

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Follows interviewer steering to cover core components and recognizes why pre-aggregation matters.',
    bar: [
      'Identifies that raw GROUP BY queries fail at 10k writes/sec.',
      'Proposes at least a separated batch pipeline (raw store + periodic job -> OLAP).',
      'Handles basic idempotency / redirect trade-offs when prompted.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves smoothly through HLD and proactively identifies bottlenecks and concrete trade-offs.',
    bar: [
      'Chooses Kafka + Flink stream processing over batch and justifies freshness vs. complexity.',
      'Covers scaling, hot-shard salting, and zero-loss replay/reconciliation in depth.',
      'Designs HMAC-signed impressionId deduplication with correct failure ordering.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Drives the entire interview end-to-end with production-grounded judgment rather than textbook reflexes.',
    bar: [
      'Weighs Lambda reconciliation vs. heavy Flink S3 checkpoints for 1-minute windows.',
      'Evaluates OLAP vs. TSDB cardinality limits and sharding keys (AdId vs. AdvertiserId).',
      'Surfaces operational concerns: billing disputes, late events, key rotation, and cost.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Ad Click Aggregator Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Financial Invariant:** Every click maps to real advertiser spend — prefer **rare reconcilable duplicates** over **silently lost clicks**, and keep an immutable raw archive in S3 for billing disputes.
2. **Do the Capacity Math Upfront:** 10k clicks/sec peak ≈ 100M/day; ~10 GB/day raw uncompressed; ~1.6 GB/day for 16-byte `impressionId` dedup keys in Redis.
3. **Separate Hot-Path Write Scale from Read Cardinality:** Partition ingestion by `adId` (salted when viral); shard OLAP serving by `advertiserId`.
4. **Close With Day-2 Reconciliation:** Pair the real-time Flink speed layer with an overnight Spark batch job over S3 Parquet as the authoritative ledger correction.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We can just return HTTP 301 Permanent Redirect from `/click` so the CDN caches it and saves server load!"
* **Junior/Mid Answer:** *"Yes, HTTP 301 offloads traffic to the browser cache and makes redirects instant."*
* **Principal Rebuttal:** *"HTTP 301 silently **destroys click tracking**! After a browser caches a 301 for an ad URL, every future click bypasses your server completely and jumps straight to the advertiser. Always return **HTTP 302 Found** (with `Cache-Control: no-store`)."*

#### Trap 2: "Just enable Flink checkpoints to S3 every 10 seconds so we never lose a single click!"
* **Junior/Mid Answer:** *"Yes, S3 checkpointing is required for Flink exactly-once guarantees."*
* **Principal Rebuttal:** *"For tiny **1-minute tumbling windows**, distributed S3 checkpointing adds operational fragility and write overhead to protect at most 60 seconds of state. With 7-day durable Kafka retention, simply replaying the last 1–2 minutes on crash (plus nightly Spark reconciliation from raw S3 Parquet) is simpler, cheaper, and achieves stronger auditability."*

#### Trap 3: "Write the `impressionId` into Redis first, and only write to Kafka if Redis succeeds!"
* **Junior/Mid Answer:** *"Yes, writing Redis first ensures a duplicate can never even enter Kafka."*
* **Principal Rebuttal:** *"If Redis writes `impressionId` and the pod crashes before Kafka acknowledges, **that billable click is lost forever** — Redis marks it seen, so even a user retry gets dropped. Check Redis for fast dedup, **write to Kafka FIRST**, then record in Redis. A crash between Kafka and Redis creates a rare duplicate that batch reconciliation removes, never a lost event."*

#### Trap 4: "Can't we store click metrics in InfluxDB or TimescaleDB since it's time-series data?"
* **Junior/Mid Answer:** *"Yes, click counts over time are a classic time-series DB workload."*
* **Principal Rebuttal:** *"Watch out for **tag cardinality explosion**. Tracking 10M active `adId`s (plus campaign/country dimensions) blows up inverted time-series indexes in RAM. Columnar OLAP engines like ClickHouse (`SummingMergeTree` sharded by `advertiserId`) compress identical columns 10:1–15:1 and scan 100M rows in `&lt;50 ms`."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Redirect status code** | "Use HTTP 301 or 302 to redirect." | "Must use **302 (`no-store`)** — 301 browser caching permanently bypasses click tracking." |
| **Hot viral ad skew** | "Add more Kafka partitions." | "Partitioning by `adId` still hammers 1 shard; selectively salt hot ads (`adId:0..N`) and strip salt in Flink." |
| **Dedup key design** | "Track `(userId, adId)` in Redis." | "Fails for logged-out users & retargeting; use **HMAC-signed `impressionId`** (1.6 GB/day in Redis)." |
| **Correctness guarantee** | "Flink gives 100% accuracy alone." | "Hybrid **Lambda architecture**: Flink speed layer (~1m lag) + S3 Parquet nightly Spark reconciliation." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Apache Kafka Overview](/technical-knowledge/kafka/core/kafka-overview)
- [Exactly-Once vs. Deduplication](/technical-knowledge/kafka/advanced/exactly-once-vs-dedup)
- [Data Warehousing & OLAP](/technical-knowledge/database/data-warehousing-olap)
- [System Design Knowledge Base](/system-design)
