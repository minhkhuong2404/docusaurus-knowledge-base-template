---
id: camelcamelcamel
title: Design a Price Tracking & Alerting Service Like CamelCamelCamel
sidebar_label: 24. Price Tracker (CamelCamelCamel)
description: Staff-level system design breakdown for an e-commerce price history tracker, adaptive crawl scheduler, run-length time-series engine, and real-time price drop alerting pipeline.
tags: [system-design, problem-breakdowns, long-running-tasks, web-crawler, time-series, alerting, clickhouse, kafka]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Price Tracking & Alerting Service (CamelCamelCamel)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Managing Long Running Tasks', href: '/technical-knowledge/system-design/long-running-tasks' },
  ]}
  companies={['Amazon', 'Shopify', 'Google', 'PayPal (Honey)', 'Klarna']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Price Tracking & Alerting Service?]
A price tracking and alerting platform (such as CamelCamelCamel, Keepa, or Honey) continuously monitors millions of e-commerce product listings across retailers like Amazon, Walmart, and Best Buy, records historical price and stock fluctuations over multi-year horizons, renders interactive price charts, and dispatches near-real-time notifications when a product drops below a user's target threshold.
:::

### Functional Requirements

**Core Requirements**
1. **Track Product Prices:** Continuously ingest current prices, stock availability, and seller type (1st-party retail vs. 3rd-party marketplace) for millions of tracked products.
2. **Historical Price Charts:** Serve interactive multi-year price history graphs (1 month, 1 year, all-time) with all-time low, all-time high, and average price indicators.
3. **Set Price Drop Alerts:** Users register target threshold alerts for specific products and seller conditions (e.g., *"Notify me if Apple AirPods drop below \$150"*).
4. **Trigger Multi-Channel Notifications:** When a qualifying price drop occurs, fire reliable notifications (Email, Mobile Push, Browser Extension, Webhook) before flash deals sell out.
5. **Product Search & Submission:** Users search tracked products by title, ASIN/SKU, or paste a new retailer URL to enqueue an item for tracking.

**Below the Line (Out of Scope)**
- Automated checkout / sniper bots purchasing items on behalf of users
- Merchant-facing dynamic repricing engines or ad auction bidding
- Full e-commerce checkout, cart management, and payment processing
- Review sentiment analysis and counterfeit seller fraud scoring

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive a CamelCamelCamel architecture?"
  hint="Think about scraping economics (IP bans & proxy cost), time-series storage bloat, chart query latency, and flash-sale alert fan-out."
>
  <ul>
    <li><strong>Crawl throughput vs. cost:</strong> 50M active products averaging 4 checks/day equals <strong>200M scrapes/day</strong> (~2,300/sec average, ~7,500/sec peak) — naive fixed hourly polling wastes 3x–6x proxy bandwidth.</li>
    <li><strong>Time-series bloat:</strong> Storing unchanged ticks creates 365B+ redundant rows over 5 years; run-length compression cuts storage by <strong>~98%</strong> (~180 GB raw for 6B change points).</li>
    <li><strong>Chart read SLA:</strong> Price history graphs load in <code>&lt;50 ms</code> p99 without shipping 50,000 raw data points to mobile browsers.</li>
    <li><strong>Alert freshness &amp; fan-out:</strong> Deliver drops within <code>&lt;5 minutes</code> while surviving a 500,000-subscriber thundering herd on viral SKU deals.</li>
    <li><strong>Data integrity:</strong> Never let a bot-block CAPTCHA or DOM layout change poison <code>all_time_low</code> or trigger false mass alerts.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Total tracked products:** **50 million active SKUs** across supported retailers.
- **Daily crawl volume:** With adaptive scheduling averaging 4 checks/product/day: `50M × 4 = 200M price checks/day` (&rarr; **~2,300 scrapes/sec average**, bursting to **~7,500–10,000/sec** during Prime Day or Black Friday).
- **Time-series storage (5 years, run-length compressed):** Assuming an average product changes price twice per month (`24 changes/year`), `50M × 24 × 5 = 6 billion historical change points`. At ~30 bytes per point (`product_id` 16 B + `timestamp` 8 B + `price_cents` 4 B + `in_stock` 1 B + `seller_type` 1 B), raw change data is **~180 GB** (~25–40 GB after columnar compression in ClickHouse or TimescaleDB).
- **Active alerts:** **10 million registered alerts**, skewed heavily toward popular electronics (up to **500k+ watchers** on a single viral console or GPU).

**Core Requirements**
1. **High Ingestion & Crawl Efficiency:** Track **50M products** without exhausting residential proxy budgets or triggering retailer IP/WAF bans.
2. **Adaptive Crawl Scheduling:** Poll volatile products frequently (every **60 minutes** or less) while backing off static products (up to **24 hours**).
3. **Sub-50 ms Chart Serving:** Serve multi-year interactive price charts in **`&lt;50 ms` p99** with bounded payload sizes.
4. **Reliable, Bounded-Latency Alerting:** Detect drops and enqueue/dispatch alerts in **`&lt;5 minutes`** without melting email/push providers during viral drops.
5. **Poison-Data Resilience:** Detect retailer DOM drift or soft-block responses before corrupted prices pollute history or fire false alerts.

**Below the Line (Out of Scope)**
- Multi-region active-active crawl coordination across sovereign data residency zones
- Full-text semantic search ranking infrastructure beyond SKU/ASIN/title lookup
- Financial accounting and tax compliance for affiliate payouts

---

## 2. The Set Up

### Planning the Approach

A price tracker is an **asynchronous crawl-and-stream pipeline paired with a high-read time-series store**:
1. Define clean **API contracts** for chart reads, alert subscriptions, and on-demand URL tracking.
2. Trace the **end-to-end lifecycle** from frontier scheduling &rarr; worker scrape &rarr; change detection &rarr; time-series write &rarr; alert fan-out.
3. Focus deep design energy on the three asymmetric bottlenecks: **scrape efficiency (anti-bot/cost)**, **time-series read/storage compression**, and **viral alert fan-out**.

### System Interface & API Contracts

```http
# 1. Fetch downsampled price history chart for a product
GET /v1/products/{productId}/history?range=1y&sellerType=FIRST_PARTY&points=300

# 2. Create a price drop alert
POST /v1/alerts
Authorization: Bearer <jwt>
{
  "productId": "prod_amzn_B0CHWRXH8B",
  "targetPriceCents": 14999,
  "sellerTypes": ["FIRST_PARTY", "THIRD_PARTY_NEW"],
  "channels": ["PUSH", "EMAIL"]
}

# 3. Submit an untracked retailer URL for priority ingestion
POST /v1/products/track
{
  "url": "https://www.amazon.com/dp/B0CHWRXH8B"
}
```

Example price history response (`200 OK`):

```json
{
  "productId": "prod_amzn_B0CHWRXH8B",
  "currency": "USD",
  "currentPriceCents": 16900,
  "allTimeLowCents": 13999,
  "allTimeHighCents": 24900,
  "downsampledPoints": 300,
  "series": [
    { "ts": "2026-06-01T12:00:00Z", "priceCents": 19900, "inStock": true },
    { "ts": "2026-11-24T04:15:00Z", "priceCents": 13999, "inStock": true },
    { "ts": "2026-12-28T09:30:00Z", "priceCents": 16900, "inStock": true }
  ]
}
```

### Data Flow & Core Entities

1. **Schedule:** The Adaptive Crawl Frontier selects products whose `next_check_at <= NOW()`, respects per-retailer politeness quotas, and publishes crawl jobs to Kafka.
2. **Scrape & Validate:** Distributed Scraper Workers fetch product pages via residential proxies or official partner APIs, validate extracted DOM prices against sanity thresholds, and emit normalized `ScrapedPriceEvent`s.
3. **Detect & Archive:** The Ingestion Service compares the scraped price against `product.current_price_cents`. Unchanged prices only update `last_checked_at` and widen `poll_interval_min`; changed prices append a run-length row to the Time-Series DB, update summary stats (`all_time_low`, `all_time_high`), and publish a `PriceChangedEvent`.
4. **Match & Dispatch:** The Alert Evaluation Engine queries matching active alerts (`target_price_cents >= new_price_cents`), applies Redis bounce-cooldown locks, and fans out rate-limited jobs to Push, Webhook, and Email worker pools.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Product` | `product_id` (PK), `store_name`, `external_sku` (ASIN/SKU), `title`, `current_price_cents`, `all_time_low`, `all_time_high`, `poll_interval_min`, `next_check_at`, `last_checked_at` | Sharded PostgreSQL | Authoritative product metadata, summary stats, and scheduler index |
| `PriceHistory` | `(product_id, seller_type, timestamp)` (PK), `price_cents`, `is_in_stock` | ClickHouse / TimescaleDB | Run-length compressed historical price & stock time series |
| `PriceAlert` | `alert_id` (PK), `user_id`, `(product_id, is_triggered, target_price_cents)`, `channel`, `created_at` | Sharded PostgreSQL | Active threshold subscriptions indexed for fast range lookup |
| `AlertDeliveryLog` | `(user_id, product_id, triggered_at)`, `channel`, `status` | Redis (cooldown) + PostgreSQL | Bounce deduplication and audit trail for dispatched alerts |

---

## 3. High-Level Design

Build the architecture against each functional requirement, upgrading naive designs to production-grade pipelines.

### 1) Continuously Track Product Prices at Scale Without IP Bans

<SolutionTierAccordion
  tier="bad"
  title="Fixed-Interval Cron Polling From a Central Server"
  summary="Run a cron loop polling all 50M products every hour from datacenter IPs."
>
  <p><strong>Approach:</strong> A scheduled batch runner queries <code>SELECT * FROM product</code> every hour and dispatches HTTP requests from cloud datacenter VMs.</p>
  <p><strong>Challenges:</strong> Requires <strong>14,000 scrapes/sec</strong> continuously — 80% of which wastefully re-scrape static items whose prices have not moved in months. Datacenter IP ranges are immediately blocked by Cloudflare/PerimeterX/Akamai WAFs, and full-table <code>next_check_at</code> scans lock PostgreSQL buffer pools.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Adaptive Crawl Frontier + Distributed Scraper Pool + Circuit Breakers"
  summary="Velocity-based dynamic intervals, Kafka crawl queues, residential proxy rotation, and DOM sanity checks."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> An <strong>Adaptive Polling Scheduler</strong> partitions due jobs using time-bucketed shards (e.g., <code>SELECT ... FOR UPDATE SKIP LOCKED</code> on indexed <code>(shard_id, next_check_at)</code> or Redis delayed ZSETs) and pushes crawl tasks into per-retailer Kafka topics. Stateless <strong>Scraper Workers</strong> execute hybrid fetching (lightweight HTTP/JSON API parsers first, headless Playwright only when JS hydration is mandatory), rotate residential proxy pools with consistent TLS/JA3 fingerprints, and validate extracted values against historical price bounds before publishing to the Ingestion Service.</p>
  <p><strong>Challenges:</strong> Requires careful per-retailer politeness throttling, proxy cost management, and automated circuit breakers when a retailer pushes an HTML layout change.</p>
</SolutionTierAccordion>

### 2) Store & Serve Multi-Year Historical Price Charts in Sub-50 ms

<SolutionTierAccordion
  tier="bad"
  title="Append Every Scrape Tick to Standard OLTP Tables"
  summary="Insert a row on every price check (unchanged or not) and query raw rows for every chart render."
>
  <p><strong>Approach:</strong> Every scraper result inserts a new row into <code>price_history</code> regardless of whether the price changed, and the chart API returns all matching rows to the browser.</p>
  <p><strong>Challenges:</strong> Over 5 years, 200M checks/day produces <strong>365 billion rows (&gt;11 TB uncompressed)</strong> of nearly identical values. Returning 50,000 points for a 5-year chart blows mobile JSON parsing budgets and overwhelms OLTP IOPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Run-Length Storage in Partitioned PostgreSQL"
  summary="Write to price_history only on price/stock deltas, partitioned by month."
>
  <p><strong>Approach:</strong> Ingestion compares the scraped price against <code>product.current_price_cents</code> and inserts into time-partitioned PostgreSQL only when price or stock status changes — slashing 365B rows down to <strong>6B change rows (~180 GB)</strong>.</p>
  <p><strong>Challenges:</strong> Row-oriented PostgreSQL B-Trees still suffer page bloat and slower sequential scans across multi-year spans for heavily traded items, and sending thousands of raw points still stalls client chart rendering.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Run-Length Columnar TSDB + LTTB Downsampling + Edge Cache"
  summary="Store change-only deltas in ClickHouse/TimescaleDB, downsample to ~300 points via LTTB, and cache chart JSON."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Store only price/stock change events in a columnar time-series store (<strong>ClickHouse</strong> or <strong>TimescaleDB</strong> with Gorilla/ZSTD compression). At read time (or asynchronously on write for popular items), apply <strong>Largest Triangle Three Buckets (LTTB)</strong> downsampling to compress thousands of points into <strong>~300 visually faithful points</strong> while explicitly pinning global <code>all_time_low</code> and <code>all_time_high</code> peaks. Cache rendered chart payloads in Redis / CDN and invalidate selectively when a <code>PriceChangedEvent</code> arrives.</p>
  <p><strong>Challenges:</strong> LTTB step-chart semantics require synthetic flat segments (step-after interpolation) in the client renderer so run-length plateaus look identical to continuous time-series lines.</p>
</SolutionTierAccordion>

### 3) Evaluate Price Drop Alerts & Dispatch Multi-Channel Notifications

<SolutionTierAccordion
  tier="bad"
  title="Periodic Database Polling Against All 10M Alerts"
  summary="Run a cron query joining products and alerts every minute to find crossed thresholds."
>
  <p><strong>Approach:</strong> Every 60 seconds, a background job joins <code>product</code> and <code>price_alert</code> to find rows where <code>current_price &lt;= target_price</code>.</p>
  <p><strong>Challenges:</strong> Repeatedly scanning 10M alerts and 50M products wastes massive DB CPU even when 99.9% of prices did not move, causes alert latency jitter, and easily double-fires notifications during concurrent runs.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Event-Driven Alert Matcher + Tiered Rate-Limited Fan-Out"
  summary="Evaluate alerts only on PriceChangedEvent, deduplicate bounces in Redis, and throttle email/push workers."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Ingestion Service emits a <code>PriceChangedEvent</code> to Kafka <em>only</em> when a price drops (or returns in stock). The <strong>Alert Evaluation Engine</strong> executes an indexed range scan on <code>(product_id, is_triggered, target_price_cents)</code> using keyset pagination, acquires a per-user/product <strong>24-hour Redis cooldown lock</strong>, and streams notification tasks into priority-tiered Kafka topics (immediate Push/Webhook vs. domain-throttled Email pools). Once handed off, <code>is_triggered</code> is updated atomically.</p>
  <p><strong>Challenges:</strong> Viral products with 500k+ watchers require chunked pagination and per-ISP email throttling so fan-out neither OOMs workers nor blacklists our sending IPs.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="crawler-frontier" title="CamelCamelCamel Price Scraping, Time-Series & Alerting Pipeline" />

<PatternCallout
  pattern="Managing Long Running Tasks"
  href="/technical-knowledge/system-design/long-running-tasks"
  summary="Price tracking is fundamentally an asymmetric long-running orchestration loop: adaptive scheduling of 200M daily crawl tasks, durable retries across flaky external retailers, circuit-broken HTML parsing, and chunked asynchronous alert fan-out."
/>

---

## 4. Potential Deep Dives

### 1) Adaptive Crawl Scheduling & Anti-Bot Engineering

Scraping all 50M products every hour requires **~14,000 scrapes/sec**, burning millions in residential proxy fees and triggering strict WAF blocks. Exploit the empirical distribution of retail prices:
- **80% of products** (books, cables, staples) change price less than once a month.
- **5% of products** (GPUs, consoles, seasonal deals) fluctuate multiple times per day.

**Dynamic Velocity-Based Polling Algorithm:**
```sql
-- Executed atomically by Ingestion Service after processing a scrape
IF price_changed_or_stock_flipped THEN
    poll_interval_min = GREATEST(60, poll_interval_min / 2)   -- Halve interval down to 1 hr
ELSE
    poll_interval_min = LEAST(1440, ROUND(poll_interval_min * 1.5)) -- Back off up to 24 hrs
END IF;

-- High-Demand Watchlist Cap: viral items with 100+ active alerts stay <= 60 min
IF active_alert_count >= 100 THEN
    poll_interval_min = LEAST(poll_interval_min, 60);
END IF;

next_check_at = NOW() + (poll_interval_min * INTERVAL '1 minute');
```

**Production Scheduling & Anti-Bot Mechanics:**
- **Avoid Frontier DB Lock Contention:** Never run a single global `SELECT ... ORDER BY next_check_at` across 50M rows. Shard products by `hash(product_id) % 64` (or use time-bucketed Redis ZSETs keyed by `minute_epoch`) so multiple scheduler instances claim disjoint batches using `FOR UPDATE SKIP LOCKED` with zero lock wait.
- **Two-Tier Scraper Execution:** Launching Chromium/Playwright for every request costs ~300–500 MB RAM and 2–4 seconds of CPU per page. Default to **lightweight HTTP clients with TLS/JA3 fingerprint impersonation** (`curl_cffi` / Go `utls`) hitting lightweight product endpoints (`&lt;50 KB`, `&lt;200 ms`), falling back to headless Playwright only for JS-gated pages or CAPTCHA-challenged domains.
- **Per-Retailer Politeness & Proxy Pools:** Enforce distributed Redis token buckets per retailer domain and ASN subnet so burst scrapes never trip retailer rate limits, and prefer official affiliate/product APIs (e.g., Amazon PA-API) where quota allows, reserving proxies for long-tail freshness.

### 2) Run-Length Time-Series Storage & LTTB Downsampling

How do we store 5 years of history for 50M items economically and render charts in **`&lt;50 ms`**?

<SolutionTierAccordion
  tier="bad"
  title="Store Every Scrape Tick & Return Raw Points to Client"
  summary="365 billion rows and 50,000-point JSON responses freeze mobile browsers."
>
  <p><strong>Approach:</strong> Append a row for every hourly check and send the full query result over REST.</p>
  <p><strong>Challenges:</strong> Wastes 98% of disk space on unchanged plateaus and forces mobile Canvas/SVG chart libraries to lay out tens of thousands of redundant vertices.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Run-Length Compression + Columnar TSDB + LTTB Peak-Preserving Downsampling"
  summary="Persist deltas only (6B rows / ~180 GB raw) and compress charts to 300 points."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ol>
    <li><strong>Run-Length Encoding on Write:</strong> Only insert into ClickHouse (<code>ReplacingMergeTree</code>) or TimescaleDB when <code>new_price != current_price</code> or <code>new_stock != current_stock</code>. A product sitting at \$199.99 for 6 months consumes <strong>1 row</strong> instead of 4,320 rows, shrinking 5-year storage to <strong>6B points (~180 GB raw, ~30 GB compressed)</strong>.</li>
    <li><strong>LTTB Downsampling on Read:</strong> A 1,000 px screen cannot distinguish 5,000 points from 300 well-chosen points. Run <strong>Largest Triangle Three Buckets (LTTB)</strong> in the Query Service (or in-DB UDF) to pick 300 representative vertices in O(N) time (~5–15 ms).</li>
    <li><strong>Pin Global Extrema (Crucial LTTB Fix):</strong> Standard LTTB can occasionally skip a brief 2-hour flash-sale valley inside a 1-year bucket! Always force-include the exact <code>all_time_low</code> and <code>all_time_high</code> timestamps (plus the latest current point) alongside LTTB buckets so the chart never hides a historic deal.</li>
    <li><strong>Read-Through Redis Cache:</strong> Cache the downsampled 300-point JSON per <code>(productId, range, sellerType)</code> in Redis; invalidate only when a <code>PriceChangedEvent</code> fires for that SKU.</li>
  </ol>
</SolutionTierAccordion>

### 3) Thundering Herd Alert Fan-Out & Bounce Deduplication

When a PlayStation 5 or flagship GPU drops by \$100, **500,000 users** may have active alerts on that single `product_id`. Dumping 500k emails onto an SMTP relay in 10 seconds causes OOM crashes, database lock timeouts, and ISP IP blacklisting.

- **Chunked Cursor Fan-Out (Never `SELECT *` into RAM):** The Alert Evaluation Engine iterates matching alerts using keyset pagination (`WHERE product_id = :pid AND is_triggered = FALSE AND target_price_cents >= :new_price AND alert_id > :last_id ORDER BY alert_id LIMIT 2000`), publishing batches to downstream notification topics without exhausting heap.
- **Channel Priority & Per-ISP Token Buckets:**
  - **Tier 1 (Push / Browser Extension / Webhook):** Lightweight payloads dispatched immediately (`&lt;30 sec`) so deal hunters catch flash stock.
  - **Tier 2 (Email):** Routed through worker pools governed by **per-domain token-bucket rate limiters** (e.g., cap Gmail/Yahoo/Outlook delivery rates to respect ISP warm-up thresholds and preserve DKIM/SPF sender reputation).
- **Oscillation / Bounce Cooldown Guard:** Sellers and algorithmic repricers often bounce prices rapidly between \$399 and \$401 across consecutive checks. Before enqueuing a notification, acquire an atomic Redis cooldown lock:
  `SET alert:sent:{userId}:{productId} 1 EX 86400 NX`
  If the key already exists, suppress the repeat alert for 24 hours (unless the price drops significantly further, e.g., >10% lower than the last alerted price, stored as the lock value).

### 4) Scraper Circuit Breakers & DOM Drift Protection

The silent killer of price trackers is **broken HTML parsing** — a retailer pushes a CSS class rename, returns an empty `200 OK` CAPTCHA challenge, or renders an accessory add-on price (`\$9.99` case instead of `\$999.00` laptop). If ingested unchecked, that bogus `\$9.99` overwrites `all_time_low` permanently and triggers **500,000 false alerts**!

- **Statistical Sanity & Plausibility Gate:** Reject or quarantine any scrape showing an extreme drop (e.g., `new_price < 0.25 * rolling_30d_median` or `new_price <= 0`) unless corroborated by a secondary extraction path (e.g., JSON-LD structured schema + CSS selector consensus or a second retry worker using a fresh proxy).
- **Template-Level Circuit Breakers:** Track parse failure rates and anomalous drop rates per `(retailer, parser_version)`. If anomalous/null extraction crosses **5% over 1,000 scrapes**, trip the circuit breaker immediately: halt writes for that retailer, alert on-call engineers, and replay queued jobs once the updated parser is deployed via canary.
- **Seller-Type Isolation:** Strictly segregate 1st-party retail price (`Amazon.com`), 3rd-party new, and 3rd-party used into separate `seller_type` series so a `$1` scam third-party listing with `$400` shipping never contaminates the 1st-party price history.

### 5) Cross-Retailer Inventory Mapping & Affiliate Integrity

- **Canonical Product Resolution:** Match identical physical products across Amazon (`ASIN`), Walmart (`Item ID`), and Best Buy (`SKU`) using deterministic universal identifiers (**UPC / EAN / GTIN-14**) first, falling back to normalized `(brand, model_number)` extraction and title+image vector embeddings with human-in-the-loop review for low-confidence merges.
- **Tamper-Proof Affiliate Attribution:** Generate server-side signed outbound redirect links (`/r/{productId}?merchant=amzn&sig=...`) that inject affiliate tags (`tag=camel...`) and track outbound clicks asynchronously while preventing third-party URL injection or tag stripping.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Identifies the core crawler, storage, and alerting components and designs clean relational schemas.',
    bar: [
      'Designs Products, PriceHistory, and PriceAlerts tables and asynchronous scraper workers.',
      'Explains basic price-comparison ingestion and email/push notification queues.',
      'Recognizes that polling all products at a fixed rate causes excessive load and IP bans.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Proactively optimizes scrape economics, time-series read/write bloat, and viral alert bursts.',
    bar: [
      'Implements adaptive velocity-based crawl scheduling to cut proxy/scrape volume by ~80%.',
      'Uses run-length storage in ClickHouse/TimescaleDB plus LTTB downsampling for sub-50 ms charts.',
      'Solves 500k-subscriber thundering herds with keyset batching, ISP rate limits, and Redis bounce locks.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Designs for Day-2 data correctness, anti-bot economics, and cross-retailer platform durability.',
    bar: [
      'Adds parser circuit breakers and statistical sanity gates so DOM drift never triggers false alerts.',
      'Balances lightweight TLS-impersonated HTTP extraction vs. expensive headless browser fleets.',
      'Architects canonical UPC/EAN multi-retailer SKU resolution and signed affiliate attribution links.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Price Tracker (CamelCamelCamel) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Lead With the Asymmetric Economics:** Scraping 50M products is a **proxy-bandwidth and anti-bot budget problem** first — adaptive velocity scheduling cuts 200M+ daily checks by ~80% compared to naive hourly polling.
2. **State the Storage Compression Invariant:** Prices are mostly flat step functions; **run-length encoding** (write only on delta) collapses 5 years of history from 365B redundant rows down to ~6B change points (~180 GB raw).
3. **Call Out the Two Hidden Production Failure Modes Upfront:** (a) **Thundering herd alert fan-out** when a PS5 drops by \$100 and 500k users match simultaneously, and (b) **DOM drift / soft-block poisoning** turning a broken parser into 500k false alerts.
4. **Anchor Reads to Visual Fidelity:** Return **`&lt;50 ms`** charts by pairing columnar TSDB queries + Redis caching with **peak-preserving LTTB downsampling** (~300 points).

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just store every hourly scrape in Cassandra/TimescaleDB and let the browser render the chart?"
* **Junior/Mid Answer:** *"Yes, Cassandra handles high write throughput easily, and returning a year of hourly points is simple."*
* **Principal Rebuttal:**
  > *"Storing unchanged hourly ticks writes **365 billion redundant rows** over 5 years — 98% wasted disk and compaction I/O. Worse, shipping 8,760 to 50,000 raw points to a mobile browser freezes DOM/Canvas rendering. Instead, apply **run-length encoding** on write (store deltas only, shrinking 5 years to ~180 GB raw) and run **LTTB downsampling** on read to return 300 visually identical points — while explicitly pinning `all_time_low` and `all_time_high` so brief flash-sale valleys are never averaged away."*

#### Trap 2: "Just run headless Chrome (Playwright/Puppeteer) in Kubernetes for all 200M daily scrapes so JS always renders!"
* **Junior/Mid Answer:** *"Yes, headless Chrome guarantees full JavaScript execution and accurate DOM scraping."*
* **Principal Rebuttal:**
  > *"At 2,300–7,500 scrapes/sec, full Chromium containers consume ~400 MB RAM and 2–4 CPU-seconds each — requiring **thousands of expensive compute cores** and inflating proxy payload sizes 20x–50x (loading images, fonts, tracking scripts). A production crawler routes 90%+ of traffic through **lightweight HTTP clients with TLS/JA3 fingerprint rotation** (`&lt;200 ms`, stripping assets) or official retailer APIs, escalating to Playwright only for JS-challenged fallback queues."*

#### Trap 3: "When a viral item drops in price, our alert worker queries all matching alerts and pushes them straight to SendGrid!"
* **Junior/Mid Answer:** *"Yes, one SQL query fetches matching alerts and SendGrid handles the email delivery."*
* **Principal Rebuttal:**
  > *"Loading 500,000 `PriceAlert` rows into one worker causes OOM/GC stalls, and blasting 500k emails concurrently triggers ISP throttling and IP blacklisting at Gmail/Outlook — plus if an algorithmic repricer bounces between \$399 and \$401, you spam users twice in 10 minutes. Use **keyset-paginated batch fan-out**, prioritize low-latency **Push/Webhooks first**, enforce **per-ISP domain token buckets** on email pools, and gate every user/product pair with a **24-hour Redis `SET NX` cooldown lock**."*

#### Trap 4: "What if Amazon changes its HTML layout and our parser reads `$0.00` or `$1.00` from an accessory widget?"
* **Junior/Mid Answer:** *"We will see parsing errors in logs and fix the CSS selector in the next deploy."*
* **Principal Rebuttal:**
  > *"By the time an engineer reads logs, that bogus `\$1.00` has overwritten `all_time_low` in the `Product` table, polluted `PriceHistory`, and fired **500,000 false alerts** that destroy user trust. You need an automated **statistical sanity gate** (quarantine >75% single-step drops unless confirmed by JSON-LD/secondary parser consensus), **seller-type isolation** (never mix 3rd-party used/shipping scams into 1st-party history), and a **per-retailer parser circuit breaker** that halts ingestion automatically when anomalous drop rates exceed 5%."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Crawl scheduling** | *"Use a cron job to scrape every product every hour."* | *"Adaptive velocity-based polling (60m volatile to 24h static + watchlist cap) over sharded `SKIP LOCKED` / ZSET buckets cuts scrapes by ~80%."* |
| **Time-series storage & reads** | *"Save every price check in a DB and query by timestamp."* | *"Run-length compression (6B delta rows vs. 365B ticks) in ClickHouse/TimescaleDB + peak-pinned LTTB downsampling to 300 points (`&lt;50 ms`)."* |
| **Viral alert fan-out** | *"Query matching alerts and loop to send emails."* | *"Keyset-chunked Kafka fan-out, Push-first priority tiering, per-ISP email token buckets, and 24h Redis `SET NX` bounce cooldowns."* |
| **Scraper reliability** | *"Rotate proxies so we don't get IP-banned."* | *"Two-tier TLS-impersonated HTTP vs. Playwright escalation, plus statistical sanity gates and template circuit breakers against DOM drift."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Managing Long Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Message Queues](/technical-knowledge/system-design/message-queues)
- [System Design Knowledge Base](/system-design)
