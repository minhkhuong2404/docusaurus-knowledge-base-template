---
id: metrics-monitoring
title: Design a Large-Scale Metrics Monitoring System Like Datadog
sidebar_label: 29. Metrics Monitoring (Datadog)
description: Staff-level system design breakdown for a time-series metrics ingestion, TSDB storage, Gorilla compression, and alerting platform like Datadog or Prometheus.
tags: [system-design, problem-breakdowns, scaling-writes, sharding-partitioning, tsdb, gorilla, datadog, prometheus]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Metrics Monitoring System (Datadog)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
    { label: 'Sharding & Partitioning', href: '/technical-knowledge/system-design/sharding-partitioning' },
  ]}
  companies={['Datadog', 'Google', 'Amazon', 'Uber', 'Meta']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Large-Scale Metrics Monitoring System?]
A distributed metrics monitoring and alerting platform (e.g., Datadog, Prometheus/Mimir, Amazon CloudWatch, VictoriaMetrics) continuously ingests, compresses, stores, and queries time-series telemetry (CPU, memory, request rates, latency distributions) emitted by millions of servers, containers, and microservices—while evaluating real-time alerting rules and SLO burn rates without slowing down production workloads.
:::

### Functional Requirements

**Core Requirements**
1. **Metrics Telemetry Ingestion:** Ingest counters, gauges, and histograms emitted by host agents, sidecars, or OpenTelemetry collectors at regular intervals (every 10–15 seconds) as well as ephemeral push workloads.
2. **Multi-Dimensional Tagging:** Query metrics filtered and grouped by arbitrary key-value labels (e.g., `service="checkout"`, `env="prod"`, `region="us-east-1"`).
3. **Time-Series Query Engine:** Execute fast analytical PromQL/SQL range queries (rates, sums, `DDSketch` percentiles, moving averages) for live operational dashboards.
4. **Automated Downsampling & Tiered Retention:** Retain high-resolution 10s raw samples for 7 days, roll up into 1-minute/5-minute aggregates for 30 days, and retain 1-hour aggregates for 1 year.
5. **Real-Time Alert Rule Evaluation:** Continuously evaluate hundreds of thousands of alerting thresholds and multi-window SLO burn rates (e.g., *"Page on-call if burn rate exceeds 14.4x"*).

**Below the Line (Out of Scope)**
- Full-text unstructured log indexing and arbitrary retention of 100% raw distributed traces
- Customer billing, metering, and invoice generation
- Synthetic browser/API uptime probing from global edge POPs
- Custom dashboard drag-and-drop UI rendering details

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of a Datadog-scale TSDB?"
  hint="Separate raw sample write throughput from active time-series cardinality, and think about compression ratio and fail-open behavior."
>
  <ul>
    <li><strong>Ingestion scale:</strong> 100,000 hosts × 500 metrics/host = <strong>50M active time series</strong>; at 10s intervals, that is <strong>5M data points/sec</strong> continuous write load.</li>
    <li><strong>Storage compression:</strong> Uncompressed <code>(timestamp, float64)</code> = 16 bytes/sample (6.9 TB/day); <strong>Gorilla compression</strong> shrinks this to <strong>~1.37–1.5 bytes/sample</strong> (<strong>~648 GB/day</strong>, &gt;90% savings).</li>
    <li><strong>Dashboard query SLA:</strong> Sub-second (<code>&lt;500 ms</code> p99, <code>&lt;200 ms</code> typical) even across 90-day or 1-year lookbacks.</li>
    <li><strong>Fail-open availability:</strong> Telemetry ingestion must never block or crash client apps; bounded agent buffers shed oldest samples during network partitions.</li>
    <li><strong>Cardinality protection:</strong> Unbounded labels (like <code>user_id</code> or <code>request_id</code>) can explode RAM indexes and must be bounded per tenant.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Monitored entities:** 100,000 servers and containers.
- **Active time series:** 100,000 hosts × 500 unique metric series/host = **50 Million active time series**.
- **Write throughput:** 50,000,000 series / 10-second interval = **5 Million data points/sec** continuous ingestion load.
- **Daily & annual storage (with Gorilla compression):**
  - Uncompressed sample: `timestamp` (8 bytes) + `value` (8 bytes) = **16 bytes** &rarr; 80 MB/sec &rarr; ~6.9 TB/day.
  - Gorilla compressed sample: **~1.37–1.5 bytes/sample** (&gt;90% compression) &rarr; **~648 GB/day**.
  - 1-year tiered footprint (7d raw 10s + 30d 1m/5m + 1y 1h rollups): **~45 TB** across the distributed TSDB cluster.

**Core Requirements**
1. **Extreme Write Throughput:** Sustain **5M+ data points/sec** continuously without write-lock contention or disk `fsync` stalls.
2. **Low-Latency Analytics Reads:** Serve dashboard range queries in **`&lt;500 ms` p99** (`&lt;200 ms` typical) across both recent (`&lt;2h`) and historical (`&gt;2h` to 1-year) windows.
3. **High Compression Efficiency:** Maintain `&lt;1.5 bytes/sample` on disk/memory via series-local Gorilla bit-packing.
4. **Fail-Open Telemetry Isolation:** Protect monitored services from backpressure and protect the shared TSDB from runaway high-cardinality tenants.

**Below the Line (Out of Scope)**
- ML-based anomaly forecasting across arbitrary multi-metric correlations
- Cross-region billing reconciliation pipelines
- End-user real-user monitoring (RUM) browser SDKs

---

## 2. The Set Up

### Planning the Approach

A metrics monitoring platform is an **ultra-high-throughput append-only streaming and compression engine**, not a transactional CRUD database. Frame the architecture around four core decisions:
1. **Series Identity & Routing:** Deterministic hashing (`SeriesID`) so samples for the same time series stay co-located.
2. **In-Memory Compression & Indexing:** How the TSDB Head Block packs floats/timestamps and resolves multi-tag filters in microseconds.
3. **Tiered Block Lifecycle:** Moving closed 2-hour chunks from RAM to object storage (S3/GCS) with automated downsampling.
4. **Decoupled Alert Evaluation:** Evaluating alert rules inline on streams rather than hammering storage with periodic PromQL scans.

### System Interface & API Contracts

```http
# 1. Ingest Metrics Batch (Agent / OTel Collector -> Ingestion Gateway)
POST /api/v1/metrics/ingest
Content-Type: application/x-protobuf
Content-Encoding: snappy

# Protobuf payload carries repeated MetricSample { metric_name, labels<string,string>, timestamp_ms, value }
# Response: HTTP 204 No Content (processed asynchronously via durable log / ingester quorum)

# 2. Query Metrics Range (Dashboard -> Query Frontend / Coordinator)
GET /api/v1/query_range?query=sum(rate(http_requests_total[5m]))+by+(service)&start=1774215580&end=1774301980&step=60
```

Example range query response (`200 OK`):

```json
{
  "status": "success",
  "data": {
    "resultType": "matrix",
    "result": [
      {
        "metric": { "service": "payment" },
        "values": [
          [1774215580, "420.5"],
          [1774215640, "438.2"]
        ]
      }
    ]
  }
}
```

### Data Flow & Core Entities

1. **Emit & Batch:** Local Datadog/OpenTelemetry agents collect counters, gauges, and `DDSketch` histograms, batch samples every 10s, Snappy-compress the Protobuf payload, and push to the Ingestion Gateway.
2. **Hash & Route:** The Gateway normalizes labels, computes `SeriesID = MurmurHash3(metric_name + sorted_labels)`, enforces per-tenant quotas, and routes samples to Kafka / an Ingester consistent-hash ring (`RF=3`).
3. **Compress & Index:** Ingester nodes append samples to an async batched Write-Ahead Log (WAL) and an in-memory **2-hour Head Block** using Gorilla encoding, updating a **Roaring Bitmap inverted index** per label pair.
4. **Compact, Rollup & Query:** Every 2 hours, closed blocks flush to S3; Compactors deduplicate 3x replicas and build 5-minute/1-hour downsampled rollups; Queries split between Ingester RAM (`&lt;2h`) and Store Gateways (`&gt;2h`).

| Entity | Key Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `MetricSeries` | `SeriesID`, `metric_name`, canonical `labels` | In-Memory Head Block &rarr; S3 Index | Uniquely identifies a tagged metric stream via `MurmurHash3` |
| `RawSampleChunk` | `SeriesID`, 2-hour Gorilla bitstream `(t, v)` | Ingester RAM / WAL &rarr; S3 Block | Stores compressed 10s telemetry at ~1.37 bytes/sample |
| `InvertedPostings` | `(label_key, label_value)` &rarr; Roaring Bitmap | Memory-Mapped Index Header | Intersects multi-dimensional label filters in microseconds |
| `DownsampledRollup` | `SeriesID`, `windowStart`, `(min, max, sum, count)` | S3 Rollup Blocks (5m / 1h) | Serves 30-day to 1-year range queries in `&lt;200 ms` |
| `AlertRuleState` | `ruleId`, `tenantId`, sliding window counters | Streaming Evaluator / Redis | Tracks consecutive breaches and SLO burn rates inline |

---

## 3. High-Level Design

Build the design against the core Functional Requirements, contrasting naive architectures against production TSDB engines.

### 1) Metrics Telemetry Ingestion & Series Routing

<SolutionTierAccordion
  tier="bad"
  title="Pull-Only Scraping + Stateless Round-Robin Ingestion"
  summary="A central scraper polls every target, or an API gateway round-robins batches across stateless writer pods."
>
  <p><strong>Approach:</strong> Rely exclusively on centralized Prometheus pull scraping over HTTP, or distribute incoming push batches round-robin across stateless ingestion workers.</p>
  <p><strong>Challenges:</strong> Pure pull scraping misses short-lived serverless functions (AWS Lambda, Kubernetes Jobs) that terminate in <code>&lt;500 ms</code> and struggles across outbound-only NAT boundaries. Worse, round-robin routing scatters samples for the same <code>SeriesID</code> across random nodes—destroying Gorilla delta-of-delta and XOR compression by 10x because each node must open fragmented chunk headers with uncompressed 16-byte samples.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Hybrid Push/Pull + Consistent-Hash Routing by SeriesID (RF=3)"
  summary="Agents push Snappy-compressed Protobuf batches; Distributors hash SeriesID onto a 3-replica Ingester ring."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Support local node agents / OpenTelemetry collectors (for push + ephemeral jobs) alongside Kubernetes service-discovery scrapers (for pull). The Ingestion Distributor computes <code>SeriesID = MurmurHash3(metric_name + sorted_labels)</code>, enforces per-tenant rate and cardinality limits, and routes samples via consistent hashing (or Kafka partitioned by <code>SeriesID</code>) to <strong>3 Ingester replicas across distinct Availability Zones</strong> with quorum write <code>W = 2</code>.</p>
  <p><strong>Why it works:</strong> Every sample for a given series deterministically lands on the same Ingesters in order, keeping the entire 2-hour Gorilla chunk state contiguous in RAM while tolerating single-AZ or node crashes without per-sample <code>fsync()</code>.</p>
</SolutionTierAccordion>

### 2) Time-Series Storage, Gorilla Compression & Downsampling

<SolutionTierAccordion
  tier="bad"
  title="Store Raw Samples as Rows in PostgreSQL or Cassandra"
  summary="Write (metric_name, labels, timestamp, value) rows directly into an OLTP or wide-column store."
>
  <p><strong>Approach:</strong> Insert every incoming metric point as a database row keyed by <code>(metric_name, timestamp)</code> with secondary indexes on label tags.</p>
  <p><strong>Challenges:</strong> At 5M points/sec, relational B-Tree indexes thrash page splits immediately. Even wide-column LSM stores like Cassandra incur <strong>30–60 bytes per sample</strong> of cell/timestamp/tombstone overhead (a 25x–40x penalty over Gorilla's 1.37 bytes) and require cluster-wide scatter-gather scans to intersect multi-dimensional labels like <code>env="prod" AND service="checkout"</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Single-Node Prometheus with Local NVMe SSD"
  summary="Use Prometheus's embedded TSDB (Gorilla chunks + inverted index) on vertically scaled local storage."
>
  <p><strong>Approach:</strong> Run federated Prometheus servers with local WAL, 2-hour Head Blocks, and local NVMe retention.</p>
  <p><strong>Challenges:</strong> Bound to single-node RAM limits when active series climb past a few million, lacks multi-tenant isolation, stores no deduplicated long-term object storage tier, and leaves global cross-cluster queries fragile during node replacement.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Distributed TSDB (Mimir / Thanos / Cortex): Head Block + S3 Tiering + Compactor"
  summary="Ingesters hold 2-hour Gorilla Head Blocks in RAM, flush immutable blocks to S3, and Compactors downsample rollups."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Split the storage lifecycle cleanly across hot and cold tiers:</p>
  <ul>
    <li><strong>Hot Tier (&lt;2 hours):</strong> Ingester nodes maintain an in-memory <strong>Head Block</strong> (Gorilla chunks + Roaring Bitmap inverted index) backed by a batched async WAL on local disk and RF=3 quorum replication.</li>
    <li><strong>Cold Tier (&gt;2 hours):</strong> Every 2 hours, closed Head Blocks freeze into immutable TSDB block files and upload to Amazon S3 / GCS.</li>
    <li><strong>Compactor &amp; Downsampler:</strong> Background workers deduplicate the 3x replica blocks in S3 and materialize <code>5m</code> and <code>1h</code> rollup blocks storing <code>(min, max, sum, count, counter_reset_hint)</code>.</li>
    <li><strong>Query Fan-Out:</strong> The Query Coordinator fans recent <code>&lt;2h</code> windows to Ingester RAM and historical <code>&gt;2h</code> windows to Store Gateways backed by cached S3 index headers and byte-range reads.</li>
  </ul>
</SolutionTierAccordion>

### 3) Real-Time Alert Rule Evaluation

<SolutionTierAccordion
  tier="bad"
  title="Periodic Polling PromQL Queries Against TSDB Storage"
  summary="Run 500,000 customer PromQL queries every 60 seconds against the Query Coordinator and Store Gateways."
>
  <p><strong>Approach:</strong> Schedule a cron evaluator that executes every alert rule as a standard range query against the TSDB read path once per minute.</p>
  <p><strong>Challenges:</strong> 500,000 concurrent PromQL scans every minute saturate Store Gateway CPU, S3 read IOPS, and query caches—creating thundering herds that delay live engineer dashboards during an active outage.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Inline Streaming Alert Evaluation + Multi-Window Burn Rates"
  summary="Compile alert rules into streaming operators evaluated in-memory as samples flow through ingestion."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Partition alert rules onto a dedicated <strong>Streaming Rule Evaluator</strong> fleet fed directly from the Kafka/Distributor stream. Each evaluator maintains compact sliding-window state in memory (or Redis) for consecutive breaches and SLO burn-rate windows (e.g., <code>1h</code> and <code>5m</code>), firing PagerDuty/Slack webhooks immediately upon breach while keeping the disk read path completely idle.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="stream-analytics" title="Datadog Metrics Ingestion, TSDB Gorilla Compression & Alerting Topology" />

<PatternCallout
  pattern="Scaling Writes"
  href="/technical-knowledge/system-design/scaling-writes"
  summary="Sustaining 5M data points/sec requires series-hash routing into memory-resident Gorilla bit-streams, batched async WAL appends with RF=3 quorum durability, and decoupled S3 compaction—avoiding random disk I/O and read-path locks completely."
/>

---

## 4. Potential Deep Dives

### 1) Gorilla Time-Series Compression & Distributed TSDB Storage (WAL, Head Block & S3 Tiering)

How does Facebook's **Gorilla compression** shrink an 8-byte timestamp and an 8-byte IEEE 754 float64 down to **~1.37 bytes per sample**?

- **Timestamp Delta-of-Deltas Encoding:** Because metrics arrive at regular intervals (e.g., every 10s), consecutive deltas $D_1 = t_1 - t_0 = 10$ and $D_2 = t_2 - t_1 = 10$ produce a delta-of-deltas $D_2 - D_1 = 0$. When $\Delta\Delta = 0$, Gorilla writes a **single `0` bit**—compressing a 64-bit timestamp into **1 bit**! Small jitter (e.g., $\pm 64$ s) uses compact variable-length bit prefixes instead of full 64-bit timestamps.
- **Floating-Point XOR Encoding:** Consecutive samples for metrics like CPU or connection count rarely change wildly. Gorilla computes `v_curr XOR v_prev`. If unchanged (`XOR == 0`), it writes a **single `0` bit**. When values differ slightly, matching leading and trailing zero bits in the IEEE 754 representation are omitted, typically requiring only **4–12 bits** per sample.
- **Distributed Durability Without Per-Sample `fsync`:** Calling `fsync()` at 500,000 samples/sec per Ingester node saturates NVMe IOPS. Instead, Mimir/Cortex Ingesters use **Quorum Replication ($N=3, W=2, R=2$)** across three Availability Zones paired with OS page-cache buffered WAL flushes. If one node crashes, the remaining two AZ replicas preserve the intact 2-hour Head Block.
- **Making 90-Day Queries Return in `&lt;200 ms`:** Scanning 90 days of raw 10s data requires reading `777,600` points per series. Two mechanisms eliminate that bottleneck:
  1. **Resolution-Aware Downsampling:** For a 90-day chart at 1-hour step resolution, the Query Coordinator automatically selects the `1h` S3 rollup block—reading **2,160 points** instead of **777,600** (a **360x speedup**).
  2. **Query Frontend Step-Aligning & Time-Splitting:** A stateless **Query Frontend** aligns `start`/`end` timestamps to `step` boundaries (maximizing result-cache hits) and splits a 90-day query into 90 parallel 1-day sub-queries fanned out across Store Gateways.

### 2) Metric Semantics, `DDSketch` Percentiles & Exemplar Tail Sampling

> **Reference:** [Sujeet Pro — Distributed Monitoring Systems](https://sujeet.pro/articles/distributed-monitoring)

A monitoring engine cannot treat every number as an undifferentiated float. Four distinct mathematical structures govern ingestion and aggregation:

- **Counters:** Monotonically non-decreasing cumulative totals (`http_requests_total`). Query engines must detect counter resets (when a pod restarts and drops from `45,000` to `0`) and compute slopes via `rate()` or `increase()`.
- **Gauges:** Instantaneous point-in-time values (`memory_in_use_bytes`, `active_connections`) that move up or down arbitrarily.
- **Summaries vs. Histograms vs. `DDSketch`:**
  - *Client-Side Summaries* compute quantiles locally (e.g., CKMS algorithm) inside the app process, but `p99` values from 100 pods **cannot be aggregated** across a fleet (`avg(p99)` is mathematically invalid under skewed traffic).
  - *Fixed-Bucket Histograms* (`_bucket{le="..."}`) allow cross-host summation before interpolation, but multiply series cardinality by $B$ buckets per metric.
  - **`DDSketch` / Native Exponential Histograms:** Used by Datadog and Prometheus 2.40+. Bucket boundaries grow exponentially ($b_i = \gamma^i$), guaranteeing a bounded **relative error** (e.g., $\le 1\%$) across microseconds to hours while merging **losslessly** across thousands of hosts in a single time series.
- **Metric Exemplars & Two-Tier Tail Sampling:** Metrics reveal *when* latency spiked; distributed traces reveal *why*. When recording a slow sample into a histogram bucket, the SDK attaches `{trace_id="4bf92f3577b34da6"}` as an **Exemplar**. A two-tier OTel Collector pipeline propagates W3C `traceparent` headers and load-balances spans by `MurmurHash3(trace_id)` so all spans for a trace land on the same collector, buffering for `decision_wait` (10–15s) to retain **100% of errors (`http.status_code &gt;= 500`), `p99` outliers, and Exemplar-linked traces** while dropping 99% of healthy baseline traces.

### 3) High-Cardinality Labels, Inverted Indexing & Multi-Tenant Isolation

What happens when a developer accidentally tags `http_requests_total` with `user_id` or `request_id`?

<SolutionTierAccordion
  tier="bad"
  title="Unrestricted Tag Ingestion + Naive Label Maps"
  summary="Accept arbitrary label keys and scale Ingester RAM whenever active series spike."
>
  <p><strong>Approach:</strong> Allow every microservice to emit arbitrary tag keys and expand cluster memory reactively.</p>
  <p><strong>Challenges:</strong> A single deploy adding <code>request_id</code> creates <strong>100M+ distinct time series</strong>, blowing up the inverted index (<code>label_key:label_value -&gt; List&lt;SeriesID&gt;</code>) and OOM-crashing shared Ingesters across all tenants.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Roaring Bitmap Inverted Index + Relabeling Quotas + Clock-Drift Clamping"
  summary="Intersect labels in memory with Roaring Bitmaps, shed offending tag keys at the gateway, and clamp skewed timestamps."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine fast bitmap intersections with strict tenant guardrails:</p>
  <ul>
    <li><strong>Roaring Bitmap Postings:</strong> Maintain a memory-mapped inverted index mapping each <code>label=value</code> pair to a compressed Roaring Bitmap of matching <code>SeriesID</code> integers, resolving multi-label queries (<code>env="prod" AND service="checkout"</code>) via bitwise <code>AND</code> in microseconds.</li>
    <li><strong>Per-Tenant Quotas &amp; Relabeling:</strong> Enforce <code>max_global_series_per_user</code> and ingestion relabeling rules that drop or hash banned high-cardinality keys before they enter the Head Block. Route high-cardinality slicing to <strong>Exemplars + Traces / ClickHouse</strong>.</li>
    <li><strong>Clock-Drift Clamping:</strong> Across 100,000 hosts, NTP skew sends timestamps slightly in the future or past; clamp incoming timestamps within an allowed ingestion window (e.g., <code>[-1h, +5m]</code>) so skewed agents cannot corrupt closed 2-hour block boundaries.</li>
  </ul>
</SolutionTierAccordion>

### 4) Multi-Window Multi-Burn-Rate SLO Alerting & Architectural Trade-Offs

Static threshold alerts (`error_rate > 0.1% for 5m`) force an impossible trade-off between **slow incident detection** and **alert fatigue**. Google SRE's **Multi-Window Multi-Burn-Rate** model alerts on how rapidly the monthly **Error Budget** ($1 - \text{SLO}$) is burning:

- For a **99.9% SLO** (30-day error budget = **43.2 minutes**, allowable error ratio = `0.001`):
  - **Critical Page (`Burn Rate >= 14.4x` — exhausts 2% of monthly budget in 1 hour):**
    $$\text{ErrorRatio}_{1\text{h}} > 14.4 \times 0.001 \quad \mathbf{\text{AND}} \quad \text{ErrorRatio}_{5\text{m}} > 14.4 \times 0.001$$
    The `1h` window suppresses brief 30-second blips; the `5m` companion window clears the alert within 5 minutes of recovery (preventing a 55-minute "reset shadow").
  - **Ticket Alert (`Burn Rate >= 6x` — exhausts 5% of monthly budget in 6 hours):**
    $$\text{ErrorRatio}_{6\text{h}} > 6 \times 0.001 \quad \mathbf{\text{AND}} \quad \text{ErrorRatio}_{30\text{m}} > 6 \times 0.001$$

| Design Area | Option A | Option B | Selected Choice &amp; Rationale |
| :--- | :--- | :--- | :--- |
| **Ingestion Protocol** | Pull-Only Scraping | Push (Agent / OTel) + Pull Hybrid | **Push + Pull Hybrid:** Push captures ephemeral serverless/K8s jobs (`&lt;500 ms`) across NATs while Pull handles standard target liveness (`up == 0`). |
| **Data Compression** | Generic Gzip / Snappy Rows | Gorilla Bit-Stream Encoding | **Gorilla Encoding:** Compresses 16-byte samples down to ~1.37 bytes/sample (12:1), cutting cluster RAM and storage costs by &gt;90%. |
| **Storage Architecture** | Relational / Cassandra Rows | Distributed TSDB (Head Block + S3) | **Distributed TSDB:** Contiguous series-local chunks, Roaring Bitmap label indexes, and automated `10s -> 5m -> 1h` S3 rollups. |
| **Alert Evaluation** | Periodic PromQL Polling | Inline Streaming Evaluators | **Inline Streaming:** Evaluates 500k+ rules/min directly off ingestion streams without saturating storage read IOPS. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes the time-series data model, compares push vs. pull ingestion, and separates hot writes from downsampled reads.',
    bar: [
      'Defines metric name, key-value labels, timestamp, and float64 value.',
      'Compares Push (Datadog/OTel agent) vs. Pull (Prometheus scrape) trade-offs.',
      'Recognizes why raw retention must be downsampled (10s -> 1m -> 1h) for long queries.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Explains Gorilla bit-level mechanics, inverted label indexing, and streaming alert evaluation proactively.',
    bar: [
      'Details Gorilla compression (Delta-of-Deltas timestamps + IEEE 754 XOR floats).',
      'Identifies the high-cardinality label trap and explains Roaring Bitmap inverted indexes.',
      'Designs series-hash routing and inline streaming alert evaluation to protect disk I/O.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Drives multi-tenant isolation, quorum durability without per-sample fsync, accurate quantile math, and SLO burn rates.',
    bar: [
      'Justifies DDSketch / exponential histograms over client summaries for fleet-wide p99s.',
      'Balances RF=3 quorum + async WAL against fsync stalls and protects against clock drift.',
      'Designs multi-tenant series quotas, Exemplar tail-sampling, and 14.4x SLO burn-rate alerts.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Metrics Monitoring Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Separate Sample Throughput from Active Series Cardinality:** Clarify immediately that **5M samples/sec** is solved by Gorilla compression (~`7 MB/s`–`14 MB/s` compressed stream), whereas **active series cardinality** (50M+ unique label combinations) is the true RAM bottleneck in the inverted index and Head Block.
2. **Anchor on Series-Hash Affinity:** Gorilla compression only works if consecutive samples for the same `SeriesID` land sequentially on the **same Ingester nodes**—making consistent-hash routing by `MurmurHash3(metric_name + sorted_labels)` non-negotiable.
3. **Establish Fail-Open Telemetry &amp; Tenant Guardrails:** Monitoring must never cascade failures into production apps; agents use bounded ring buffers while gateways enforce per-tenant `max_global_series_per_user` quotas.
4. **Close With Tiered Storage &amp; Streaming Alerts:** Pair 2-hour RAM Head Blocks + S3 downsampled rollups (`10s -> 5m -> 1h`) with inline streaming alert evaluation so dashboards stay `&lt;200 ms`.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "To scale ingestion horizontally, our API Gateway can round-robin incoming metric batches across any stateless TSDB writer node."
* **Junior/Mid Answer:** *"Yes, stateless round-robin load balancing spreads writes evenly across all worker nodes."*
* **Principal Rebuttal:** *"Round-robin routing **destroys Gorilla compression** and inflates storage and I/O by 10x! Gorilla's delta-of-delta timestamp encoding and XOR float encoding require comparing sample $t_n$ against $t_{n-1}$ for the **same series** inside a contiguous 2-hour in-memory chunk. Scattering `Series_A` across 50 random nodes forces 50 fragmented chunk headers with uncompressed 16-byte samples. You must use **Consistent Hashing (`RF=3`)** keyed by `SeriesID` so every sample for a series routes deterministically to the same 3 replicas."*

#### Trap 2: "Why not store metrics in Cassandra or DynamoDB with `partition_key = metric_name` and `sort_key = timestamp`?"
* **Junior/Mid Answer:** *"Cassandra uses an LSM-tree, which is built for high-volume time-series writes."*
* **Principal Rebuttal:** *"Raw rows in Cassandra fail on two fronts: first, multi-dimensional tag filtering (`env='prod' AND region='us-east' AND status='500'`) requires scatter-gather secondary index lookups instead of sub-millisecond **Roaring Bitmap inverted index intersections**. Second, per-row cell metadata and timestamps consume **30–60 bytes per sample** even with Snappy—a **25x–40x storage penalty** compared to `1.37 bytes/sample` in a Gorilla bitstream."*

#### Trap 3: "How do you avoid losing the last 2 hours of in-memory Gorilla chunks if an Ingester crashes without calling `fsync()` on every metric sample?"
* **Junior/Mid Answer:** *"Call `fsync()` on the Write-Ahead Log on every sample write for strict durability."*
* **Principal Rebuttal:** *"Calling `fsync()` at 500,000 samples/sec per node saturates NVMe IOPS immediately. Production TSDBs like Mimir and Cortex use **Quorum Replication ($N=3, W=2, R=2$) across Availability Zones paired with batched async WAL flushes**. Writing to 2 of 3 AZ replicas in RAM + OS page cache guarantees that a single node or AZ outage never loses the active 2-hour chunk."*

#### Trap 4: "A 90-day dashboard query for `sum(rate(http_requests_total[5m]))` times out scanning 777,600 raw 10s points per series. Does Redis solve this?"
* **Junior/Mid Answer:** *"Yes, cache the PromQL response in Redis so repeated dashboard loads are fast."*
* **Principal Rebuttal:** *"Caching only helps identical repeat queries—it does nothing for cold scans or shifted time windows. Solve it structurally with **Compactor downsampled rollups** (routing 90-day `1h`-step queries to `1h` S3 blocks, cutting `777,600` points down to `2,160`—a **360x speedup**) plus a **Query Frontend** that aligns timestamps to step boundaries and splits the 90-day query into 90 parallel 1-day sub-queries across Store Gateways."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Write routing** | "Round-robin metric batches to stateless writers." | "Consistent-hash by **`SeriesID`** (`RF=3, W=2`) so consecutive points append to the same in-memory Gorilla chunk." |
| **Compression mechanics** | "Compress metric JSON with Gzip or Snappy." | "**Gorilla bitwise encoding** (Delta-of-Delta timestamps + IEEE 754 XOR floats) at `~1.37 bytes/sample` in 2h blocks." |
| **Percentile accuracy** | "Average each pod's `p99` summary across the fleet." | "Use **`DDSketch` / exponential histograms** (`&lt;=1%` bounded relative error) that merge losslessly across hosts." |
| **High-cardinality defense** | "Scale RAM when tag counts grow." | "Enforce **per-tenant active series quotas**, relabeling drops, and offload high-cardinality slicing to **Exemplars + Traces**." |
| **Long queries &amp; alerting** | "Poll PromQL against the DB every minute and cache results." | "Evaluate **inline streaming alerts** (including `14.4x` SLO burn rates) and serve 1y graphs via **S3 rollups + Query Frontend splitting**." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Apache Kafka Overview](/technical-knowledge/kafka/core/kafka-overview)
- [Data Warehousing & OLAP](/technical-knowledge/database/data-warehousing-olap)
- [System Design Knowledge Base](/system-design)
