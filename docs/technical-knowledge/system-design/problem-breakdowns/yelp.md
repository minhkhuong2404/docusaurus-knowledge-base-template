---
id: yelp
title: Design a Local Business & Review Platform Like Yelp
sidebar_label: 17. Yelp (Proximity & Reviews)
description: Staff-level system design breakdown for a local business discovery and review platform using geospatial indexing, hybrid BKD-tree + BM25 search, atomic O(1) rating rollups, and CDC-driven cache consistency.
tags: [system-design, problem-breakdowns, proximity-search, geospatial, elasticsearch, postgis, reviews]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Local Business & Review Platform Like Yelp

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Proximity Search', href: '/technical-knowledge/system-design/proximity-search-geospatial-indexes' },
    { label: 'Search Systems', href: '/technical-knowledge/system-design/search-systems' },
  ]}
  companies={['Yelp', 'Google', 'Uber', 'Airbnb', 'DoorDash']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Local Business & Review Platform like Yelp?]
A local business discovery and review platform (such as Yelp, Google Maps, or TripAdvisor) lets users search for nearby restaurants, shops, and services using GPS coordinates or named neighborhoods combined with keyword, price, and open-now filters. It also serves detailed business profiles and aggregates user-submitted ratings, reviews, and photos in near real time.
:::

### Functional Requirements

**Core Requirements**
1. **Search Businesses by Location & Filters:** Users search for businesses by GPS coordinates + radius (or named city/neighborhood) combined with keywords, category, price tier, and `"open now"` filters.
2. **View Business Details & Reviews:** Users inspect a business profile, operational hours, photos, address, aggregated rating, and paginated reviews.
3. **Leave Reviews & Photos:** Authenticated users submit a 1–5 star review with text and photos, strictly limited to **one review per user per business** (subsequent submissions edit the existing review).
4. **Real-Time Average Rating Rollup:** New or edited reviews promptly update the business's `average_rating` and `review_count` across both profiles and search results.
5. **Business Owner Management:** Owners can create or update listings, addresses, categories, and operational hours.

**Below the Line (Out of Scope)**
- Food delivery dispatch, table reservation booking, and payment processing
- Sponsored ad auctions and paid search placement bidding
- Social friend feeds, check-ins, and direct messaging
- Video transcoding pipelines

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers shape a Yelp-scale architecture?"
  hint="Consider the read-to-write asymmetry, geospatial + full-text query latency, dataset footprint, and concurrent review edge cases."
>
  <ul>
    <li><strong>Extreme read asymmetry:</strong> Roughly <strong>100:1 to 1,000:1</strong> read-to-write ratio (~50,000 search QPS peak vs. ~50 avg / 200 peak review QPS).</li>
    <li><strong>Low search latency:</strong> Proximity + keyword + filter queries must resolve in <code>&lt;100 ms</code> p95.</li>
    <li><strong>Compact business index:</strong> 200M businesses × ~700 bytes ≈ <strong>140 GB</strong> (fits in memory/SSD across a modest cluster), whereas 2B reviews ≈ <strong>2 TB</strong> and 500M photos ≈ <strong>250 TB</strong> in S3.</li>
    <li><strong>Strict review deduplication:</strong> Concurrent double-clicks must never create two reviews from the same user for the same business.</li>
    <li><strong>Eventual search freshness vs. strong write integrity:</strong> New businesses or rating updates can appear in search within <code>&lt;5 s</code>, while review writes require ACID uniqueness.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Listed businesses:** 200 million businesses worldwide (~700 B per record &rarr; **~140 GB** structured metadata).
- **Total reviews:** 2 billion reviews (~1 KB text/metadata &rarr; **~2 TB** over 5 years).
- **Photo blobs:** 500 million photos (~500 KB compressed WebP/JPEG &rarr; **~250 TB** in object storage + CDN).
- **Traffic profile:** 50M DAU; **50,000 search QPS peak**; **~50 reviews/sec average** (**200 writes/sec peak**).

**Core Requirements**
1. **Sub-100 ms Search Latency:** Proximity + full-text + attribute queries must complete in **`&lt;100 ms` p95**.
2. **High Availability (`99.99%`):** Search and business profile reads must remain available even if review ingestion or batch pipelines degrade.
3. **Consistency Boundaries:** Strong uniqueness and ACID durability on review writes; eventual consistency (**`&lt;5 seconds`**) for propagating rating rollups and listing edits to the search index.
4. **Abuse & Review Integrity:** Defend against coordinated review bombing, duplicate submissions, and synthetic spam rings.

**Below the Line (Out of Scope)**
- ML-based deep NLP sentiment/spam scoring models (treat fraud classifier as an async hook)
- Multi-language real-time review translation
- Offline mobile map tile distribution

---

## 2. The Set Up

### Planning the Approach

Yelp combines two distinct workloads that cannot be served well by a single naive table:
1. **Low-latency 2D geospatial + full-text search** over 200M relatively small business documents (~140 GB).
2. **High-integrity transactional storage & O(1) aggregation** over 2B reviews (~2 TB) plus 250 TB of media blobs.

Start with clean API contracts and core entities, then separate the **OLTP Source of Truth** from the **Search & Cache Serving Tier**.

### System Interface & API Contracts

```http
# 1. Proximity + keyword + attribute search (Client -> Search Gateway)
GET /api/v1/businesses/search?latitude=37.7749&longitude=-122.4194&radius_km=5&q=coffee&open_now=true&sort_by=rating&limit=20

# 2. Business profile & paginated reviews (Client -> Business Service)
GET /api/v1/businesses/{businessId}
GET /api/v1/businesses/{businessId}/reviews?cursor=eyJjcmVhdGVkQXQiOiIyMDI3LTAxLTAxIn0=&limit=20

# 3. Submit or update a review (Client -> Review Service, idempotent upsert)
POST /api/v1/businesses/{businessId}/reviews
Authorization: Bearer <jwt_token>
Content-Type: application/json
{
  "ratingStars": 5,
  "reviewText": "Incredible pour-over and airy atmosphere.",
  "photoKeys": ["uploads/u_91/p_441.webp"]
}
```

Example search response (`200 OK`):

```json
{
  "totalResults": 142,
  "businesses": [
    {
      "businessId": "biz_88102991",
      "name": "Sightglass Coffee",
      "distanceKm": 1.2,
      "averageRating": 4.65,
      "reviewCount": 1842,
      "priceTier": 2,
      "isOpenNow": true,
      "thumbnailUrl": "https://cdn.example.com/biz/sightglass.webp"
    }
  ]
}
```

### Data Flow & Core Entities

1. **Search Read Path:** Client sends GPS coordinates (or a named place like `"SoHo"`), radius, and filters &rarr; Search Gateway normalizes location (bounding polygon or radius) &rarr; queries **Elasticsearch/OpenSearch** (BKD-tree spatial filter + BM25 text match + composite ranking) &rarr; hydrates top business cards from Redis/search payload in `&lt;50 ms`.
2. **Review Write & Rollup Path:** Authenticated user uploads photos straight to S3 via pre-signed URL, then calls `POST /reviews` &rarr; Review Service performs an ACID `INSERT ... ON CONFLICT (business_id, user_id) DO UPDATE` in PostgreSQL and computes the rating delta &rarr; updates `total_rating_sum` and `review_count` atomically &rarr; emits a CDC / Outbox event via Kafka to update Elasticsearch and evict the Redis business profile key.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Business` | `business_id` (PK), `name`, `location` (`POINT`), `geohash`, `category`, `price_tier`, `opening_hours` (`JSONB`), `total_rating_sum`, `review_count` | PostgreSQL + PostGIS (sharded) | Authoritative listing record & O(1) rating counters |
| `Review` | `review_id` (PK), `(business_id, user_id)` (`UNIQUE`), `rating_stars`, `review_text`, `photo_urls`, `created_at` | PostgreSQL (sharded by `business_id`) | ACID review ledger enforcing 1 review/user/business |
| `BusinessSearchDoc` | `business_id`, `location` (`geo_point`), `name`, `category`, `hours_intervals`, `average_rating`, `review_count` | Elasticsearch / OpenSearch | Unified BKD-tree spatial + BM25 full-text serving index |
| `NeighborhoodPolygon` | `place_id`, `name`, `aliases`, `boundary` (`POLYGON`) | In-Memory R-Tree / PostGIS | Resolves named areas (`"SoHo"`) into search polygons |

---

## 3. High-Level Design

Build the architecture against each numbered Functional Requirement, contrasting naive bottlenecks with production-grade designs.

### 1) Users Can Search Businesses by Proximity, Named Location & Filters

<SolutionTierAccordion
  tier="bad"
  title="Dual B-Tree Indexes on (lat, lng) + SQL Haversine Filter"
  summary="Create separate B-Tree indexes on latitude and longitude in a single relational database."
>
  <p><strong>Approach:</strong> Query <code>WHERE lat BETWEEN ... AND lng BETWEEN ... AND category = 'coffee'</code> in PostgreSQL, then compute Haversine distance in SQL for sorting.</p>
  <p><strong>Challenges:</strong> Suffers from <strong>locality tearing</strong>: a 1D B-Tree sorted on <code>lat</code> scans huge horizontal bands across the globe before intersecting with <code>lng</code> row IDs in memory. Adding full-text <code>LIKE '%sushi%'</code> triggers sequential scans and collapses well below 50,000 QPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="PostgreSQL + PostGIS (GiST R-Tree) + Read Replicas"
  summary="Use a native 2D spatial R-Tree index (ST_DWithin) inside PostgreSQL read replicas."
>
  <p><strong>Approach:</strong> Store <code>location GEOGRAPHY(Point, 4326)</code> with a GiST R-Tree index and query <code>ST_DWithin(location, user_point, 5000)</code> alongside <code>GIN</code> full-text indexes.</p>
  <p><strong>Challenges:</strong> While PostGIS handles pure spatial containment cleanly, combining fuzzy multi-field BM25 relevance scoring, typo tolerance, `"open now"` time-window facets, and dynamic ranking boosts (`rating × log(review_count) / distance`) at 50,000 QPS puts heavy CPU pressure on relational replicas and lacks distributed scatter-gather flexibility.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Elasticsearch / OpenSearch (BKD-Tree + BM25) + Redis Profile Cache"
  summary="Serve unified geospatial + full-text + faceted ranking from a dedicated search cluster backed by PostGIS."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Index all 200M businesses (~140 GB) into <strong>Elasticsearch / OpenSearch</strong>. Lucene stores <code>geo_point</code> fields in a disk-friendly <strong>BKD-Tree</strong> alongside an inverted BM25 text index and numeric doc-values (<code>price_tier</code>, <code>average_rating</code>, bitset/range <code>opening_hours</code>). A single shard-local pass filters by spatial bounding box/polygon, boolean predicates, and text relevance, then scores top-K candidates. Frequently viewed business profiles and hot city queries are cached in <strong>Redis Cluster</strong>.</p>
  <p><strong>Challenges:</strong> Introduces a second data store that must stay synchronized with PostgreSQL (addressed via Outbox/CDC in FR 3) and requires careful sharding to avoid scatter-gather tail latency at 50k QPS.</p>
</SolutionTierAccordion>

### 2) Users Can View Business Details & Leave Strictly One Review Per Business

<SolutionTierAccordion
  tier="bad"
  title="Application-Level Duplicate Check + On-Demand AVG(rating_stars)"
  summary="Run SELECT COUNT(*) before INSERT and compute AVG() over the reviews table on every profile view."
>
  <p><strong>Approach:</strong> Before inserting, the API checks <code>SELECT 1 FROM reviews WHERE business_id = ? AND user_id = ?</code>. Business pages run <code>SELECT AVG(rating_stars) FROM reviews WHERE business_id = ?</code>.</p>
  <p><strong>Challenges:</strong> Check-then-insert creates a classic <strong>TOCTOU race condition</strong> under concurrent double-taps, allowing duplicate reviews. Worse, a popular landmark with 50,000 reviews forces a 50,000-row index scan on every read or review write, saturating buffer pools.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="ACID Composite Unique Upsert + O(1) Denormalized Running Counters"
  summary="Enforce UNIQUE (business_id, user_id) in PostgreSQL and maintain total_rating_sum + review_count atomically."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Enforce <code>CONSTRAINT unique_user_business_review UNIQUE (business_id, user_id)</code> in PostgreSQL. On submission, execute an atomic upsert inside one transaction that captures whether the row was inserted or updated (and the prior star rating if updated), then updates <code>total_rating_sum</code> and <code>review_count</code> directly on the <code>business</code> row in <strong>O(1)</strong> time.</p>
  <p><strong>Challenges:</strong> Hot celebrity businesses receiving bursty review traffic experience row-level lock contention on the parent <code>business</code> row — mitigated cleanly by asynchronous/batched rollup buffering for viral spikes (covered in Deep Dive 2).</p>
</SolutionTierAccordion>

### 3) Real-Time Rating Rollups & Search Index Synchronization

<SolutionTierAccordion
  tier="good"
  title="Application Dual-Write to PostgreSQL and Elasticsearch"
  summary="After committing to PostgreSQL, the Review Service makes an HTTP call to update Elasticsearch."
>
  <p><strong>Approach:</strong> Review Service commits to Postgres, then issues an async REST <code>_update</code> to Elasticsearch and <code>DEL</code> to Redis.</p>
  <p><strong>Challenges:</strong> Vulnerable to the <strong>dual-write partial failure trap</strong>: if the pod crashes or Elasticsearch times out after Postgres commits, the search index permanently shows stale ratings or old business hours until a full reindex.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Transactional Outbox / Debezium WAL CDC -> Kafka -> Search & Cache Sync"
  summary="Stream committed PostgreSQL WAL changes reliably through Kafka to update Elasticsearch and evict Redis."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Commit the review, counter update, and an outbox row in the same ACID PostgreSQL transaction (or tail the Postgres Write-Ahead Log directly via <strong>Debezium CDC</strong>). Publish <code>BusinessStatsUpdated</code> / <code>BusinessListingUpdated</code> events to <strong>Apache Kafka</strong> partitioned by <code>business_id</code>. Downstream consumers perform idempotent bulk upserts into Elasticsearch (batching every 200–500 ms for throughput) and invalidate the corresponding <code>biz:&#123;id&#125;</code> key in Redis.</p>
  <p><strong>Challenges:</strong> Adds ~1–3 seconds of replication lag between review commit and global search visibility, which satisfies our <code>&lt;5 s</code> freshness SLA while keeping the write path completely decoupled from search cluster latency.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="geospatial-dispatch" title="Yelp Geospatial Proximity Search & Review Rollup Architecture" />

<PatternCallout
  pattern="Proximity Search & Geospatial Indexes"
  href="/technical-knowledge/system-design/proximity-search-geospatial-indexes"
  summary="2D geographic lookups fail under standard 1D B-Trees due to locality tearing. Production local discovery pairs spatial partitions (Geohash / Quadtree / BKD-Tree) for fast radius filtering with inverted text indexes and polygon containment for named neighborhoods."
/>

---

## 4. Potential Deep Dives

### 1) Geospatial Indexing Mechanics: Geohash vs. Quadtree vs. BKD-Tree & Named Polygons

- **Geohash (Space-Filling Z-Order Curve):** Interleaves latitude and longitude bits into a Base-32 string (6 characters ≈ 1.2 km × 0.6 km cell). Nearby places usually share a common prefix, making range queries fast in Redis (`GEORADIUS`) or key-value stores. **Gotcha — Boundary Edge Cases:** Two restaurants across the street from each other can fall on opposite sides of a prime meridian or Z-curve fold (`dr5ru` vs. `dr5rs`), sharing almost no prefix. You **must always query the center cell plus all 8 surrounding neighbor cells** (9 lookups total) and apply an exact Haversine distance filter on candidates.
- **Quadtree (Adaptive Density Splitting):** A single 6-char Geohash cell in rural Wyoming might hold 0 businesses, while one cell in Midtown Manhattan holds 5,000. A Quadtree recursively subdivides dense quadrants until each leaf holds `&lt;= 100` businesses. Because 200M points × ~24 bytes (`business_id` + `lat` + `lng`) is **~4.8 GB**, the entire global Quadtree can even fit in RAM across a handful of nodes — though keeping it synchronized across dynamic business edits is harder than managed Lucene shards.
- **Lucene BKD-Tree (Selected Primary Search Engine):** Elasticsearch indexes `geo_point` using a **Block KD-Tree (BKD-Tree)** backed by memory-mapped files. It splits alternating coordinate dimensions into compact 1024-point disk blocks, matching Quadtree's density adaptivity while persisting cleanly to SSD and uniting cleanly with BM25 inverted text indexes inside the same segment.
- **Named Locations (`"Sushi in SoHo, New York"`):** A query-understanding service extracts `"SoHo"` via an entity/gazetteer trie and resolves it to an exact boundary polygon (`POLYGON(...)`) from an in-memory **R-Tree / PostGIS** table. Elasticsearch executes a `geo_shape` / `geo_polygon` filter directly against those coordinates instead of guessing a circular radius around a neighborhood centroid.

### 2) O(1) Average Rating Rollup, Concurrent Edit Deltas & Drift Reconciliation

Running `SELECT AVG(rating_stars)` on a business with 50,000 reviews kills database throughput. Instead, store `total_rating_sum BIGINT` and `review_count INT` directly on `business` (calculating `average_rating = total_rating_sum::numeric / NULLIF(review_count, 0)` or updating the materialized decimal column).

**Critical Subtlety — Safe Delta Math on Inserts vs. Edits:**
If a user edits an existing review from `2` stars to `5` stars, blindly incrementing `total_rating_sum += 5` and `review_count += 1` corrupts the average! Execute the delta cleanly in a single SQL statement/CTE using a row lock or conditional upsert:

```sql
-- Atomic upsert + exact O(1) counter delta inside one PostgreSQL transaction
WITH prev AS (
    SELECT rating_stars
    FROM reviews
    WHERE business_id = :biz_id AND user_id = :user_id
    FOR UPDATE
),
upserted AS (
    INSERT INTO reviews (review_id, business_id, user_id, rating_stars, review_text, created_at, updated_at)
    VALUES (:rev_id, :biz_id, :user_id, :new_stars, :text, NOW(), NOW())
    ON CONFLICT (business_id, user_id)
    DO UPDATE SET
        rating_stars = EXCLUDED.rating_stars,
        review_text  = EXCLUDED.review_text,
        updated_at   = NOW()
    RETURNING rating_stars
)
UPDATE business b
SET total_rating_sum = b.total_rating_sum + :new_stars - COALESCE((SELECT rating_stars FROM prev), 0),
    review_count     = b.review_count + CASE WHEN EXISTS (SELECT 1 FROM prev) THEN 0 ELSE 1 END,
    average_rating   = ROUND(
        (b.total_rating_sum + :new_stars - COALESCE((SELECT rating_stars FROM prev), 0))::numeric
        / (b.review_count + CASE WHEN EXISTS (SELECT 1 FROM prev) THEN 0 ELSE 1 END),
        2
    )
WHERE b.business_id = :biz_id;
```

- **Hot Business Contention:** For 99.9% of businesses, this single-row lock takes `&lt;1 ms`. If a viral business faces a flash mob of thousands of reviews per second, buffer incoming review events in Kafka and aggregate per-business deltas in micro-batches (e.g., 1-second tumbling flush) so `business` row locks drop by 100x.
- **Day-2 Drift Reconciliation:** Run a nightly/weekly low-priority **Spark or read-replica batch reconciliation** job comparing `SUM(rating_stars)` and `COUNT(*)` from `reviews` against `business`, repairing any drift from partial restores or migrations without downtime.

### 3) Sharding, Read Scaling & Eliminating Scatter-Gather Search Latency

- **OLTP Sharding (`business_id`):** Shard both `business` and `reviews` by **`business_id`** (not `user_id`). Why? Almost every transactional read/write (`GET /businesses/{id}/reviews`, `POST /reviews`, and the O(1) counter update) scopes to a single `business_id` — keeping the review upsert and counter update local to **one shard** without distributed 2PC! To support `"My Reviews"` on a user's profile page, maintain a lightweight `user_reviews_index` sharded by `user_id` updated asynchronously via Kafka.
- **Search Index Sharding (Geographic vs. Hash):** A naive 50-shard Elasticsearch cluster forces every search query to scatter-gather across all 50 shards! Because **99%+ of Yelp queries target a single city or metro area**, partition search indexes by **coarse geographic region / geohash prefix** (e.g., `na-west`, `na-east`, `eu-west`) or route queries via a regional routing key so a San Francisco search only fans out to a small localized shard set — keeping p95 `&lt;50 ms` at 50,000 QPS.
- **Cache-Aside + Debezium Invalidation:** Cache `GET /businesses/{id}` and the first page of top reviews in Redis Cluster (`200M × 700 B ≈ 140 GB`, or cache the hot top 20% zip-law working set in ~30 GB RAM). Debezium CDC events evict or refresh stale business keys immediately when owners update opening hours or when ratings change.

### 4) Fake Review Defense, Review Bombing & `"Open Now"` Timezones

- **Review Bombing Circuit Breaker:** Monitor per-`business_id` review velocity in a sliding window (e.g., Redis/Flink). If a small coffee shop suddenly receives 500 1-star reviews in 10 minutes after going viral in the news, mark incoming reviews as `PENDING_MODERATION` — persist them safely in `reviews` for auditability, **exclude them from `total_rating_sum`**, and route them to an anti-abuse queue (graph clustering on shared IP/device fingerprints/account age).
- **`"Open Now"` Without Read-Time Parsing Pain:** Never parse arbitrary JSON hours across 200M rows at search time. Store normalized weekly minute intervals (`0..10079` in the business's **local timezone**, converted from the caller's UTC timestamp + business `utc_offset` / IANA timezone at query time) as Elasticsearch `integer_range` fields so `open_now=true` executes as a sub-millisecond inverted range filter.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Establishes clean relational schemas, basic geospatial indexing, and pre-aggregated ratings.',
    bar: [
      'Designs Business, Review, and User tables with UNIQUE (business_id, user_id).',
      'Explains why separate lat/lng B-Tree indexes are slow and chooses Geohash, Quadtree, or PostGIS.',
      'Pre-computes average_rating instead of running AVG() scans on every profile load.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Separates OLTP truth from unified spatial + full-text search and handles concurrency & edge cases.',
    bar: [
      'Combines Elasticsearch (BKD-Tree + BM25) for search with sharded PostgreSQL as source of truth.',
      'Writes atomic O(1) counter delta logic handling both new reviews and star edits safely.',
      'Solves Geohash 9-neighbor boundary lookups, named-location polygons (R-Tree), and CDC cache eviction.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Drives shard-routing topology, failure resilience, operational reconciliation, and abuse protection.',
    bar: [
      'Shards OLTP by business_id to keep review upsert + counter update single-shard (no 2PC), and routes search geographically to avoid scatter-gather.',
      'Designs burst/review-bombing circuit breakers and micro-batched rollups for viral hotspots.',
      'Includes nightly drift reconciliation, timezone-normalized open-now indexing, and multi-region read replication.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Yelp Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Lead With the Workload Split:** State upfront that Yelp is **100:1+ read-heavy** (50k search QPS vs. ~50–200 write QPS) and requires two distinct engines: **Elasticsearch/OpenSearch** for combined 2D spatial + full-text BM25 ranking, and **sharded PostgreSQL** for ACID review uniqueness and durability.
2. **Anchor on Dataset Physics:** Quote the footprint immediately: 200M businesses ≈ **140 GB** (tiny enough to keep hot indexes in RAM/SSD), while 2B reviews ≈ **2 TB** and 500M photos ≈ **250 TB** in S3 + CDN.
3. **Define Consistency Boundaries Explicitly:** Review uniqueness (`UNIQUE (business_id, user_id)`) and rating counter updates are strongly consistent inside one shard; search index and Redis propagation are eventually consistent (`&lt;5 s`) via Outbox/CDC.
4. **Proactively Flag Day-2 Traps:** Call out Geohash boundary edge cases, review edit delta math, scatter-gather search fan-out, and review-bombing circuit breakers before the interviewer asks.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just index `latitude` and `longitude` in PostgreSQL and run `SELECT AVG(rating)`?"
* **Junior/Mid Answer:** *"Yes, two B-Tree indexes on `lat` and `lng` narrow the bounding box, and SQL `AVG()` guarantees exact ratings."*
* **Principal Rebuttal:** *"Separate 1D B-Tree indexes suffer from **locality tearing** — a latitude slice pulls rows across entire continents and forces huge in-memory row-ID intersections before computing Haversine distance. Meanwhile, `AVG()` on a 50,000-review landmark scans 50,000 rows per request. Use a **2D spatial index** (BKD-Tree in Elasticsearch / GiST R-Tree in PostGIS) for search, and maintain **`total_rating_sum` + `review_count` atomically in O(1)** on the `business` table."*

#### Trap 2: "Just encode every business with a 6-character Geohash and look up `WHERE geohash = user_geohash`!"
* **Junior/Mid Answer:** *"Yes, matching the 6-character Geohash prefix gives O(1) lookup of nearby businesses."*
* **Principal Rebuttal:** *"Single-cell Geohash lookup breaks on **cell boundaries** — two cafes 10 meters apart across a grid line can share zero prefix characters! You must query the **center cell plus all 8 adjacent neighbors** (9 cells), then filter by exact distance. Better yet, for varied urban/rural density (Manhattan vs. Wyoming), use Lucene's **BKD-Tree** or an adaptive **Quadtree** so dense cities don't overload a single bucket."*

#### Trap 3: "To keep ratings consistent, let's shard `reviews` by `user_id` so we can load a user's profile fast!"
* **Junior/Mid Answer:** *"Sharding `reviews` by `user_id` is great because users view their own review history."*
* **Principal Rebuttal:** *"Sharding `reviews` by `user_id` makes the 99% path — loading `GET /businesses/{id}/reviews` — a **scatter-gather query across every shard**, and forces a distributed 2PC transaction between the review shard and the `business` shard to update `average_rating`! Shard both `business` and `reviews` by **`business_id`** so review upsert + O(1) rating rollup stay atomic on **one shard**, and maintain an async `user_reviews` secondary index for profile pages."*

#### Trap 4: "Shouldn't our Review Service update PostgreSQL, Elasticsearch, and Redis directly in the API handler?"
* **Junior/Mid Answer:** *"Yes, updating all three in the request path ensures search results reflect new ratings immediately."*
* **Principal Rebuttal:** *"Synchronous multi-store writes create **dual-write split-brain** — if Elasticsearch stalls or the pod crashes after the Postgres commit, your search rating drifts permanently and review writes inherit search latency. Commit the review and counter update atomically in PostgreSQL, tail the WAL via **Debezium CDC** (or Transactional Outbox) into **Kafka**, and let consumers bulk-upsert Elasticsearch and evict Redis idempotently within `&lt;5 s`."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Geospatial search engine** | "Use Geohash or PostGIS `ST_DWithin`." | "Contrast Geohash 9-neighbor boundary lookups vs. Quadtree density adaptation vs. **Lucene BKD-Tree + BM25** in Elasticsearch; resolve named areas via **R-Tree polygons**." |
| **Average rating rollup** | "Update `average_rating` when a review is posted." | "Maintain `total_rating_sum` + `review_count` atomically in O(1), handling **edit star deltas** (`new - old`), burst micro-batching, and nightly drift reconciliation." |
| **Sharding key choice** | "Shard reviews by `review_id` or `user_id`." | "Co-locate `business` and `reviews` by **`business_id`** for single-shard ACID upsert + rollup; partition search geographically to curb scatter-gather." |
| **Search & cache sync** | "Write to DB, then update ES and Redis." | "Avoid dual-write drift via **Transactional Outbox / Debezium WAL CDC &rarr; Kafka**, plus sliding-window **review-bombing circuit breakers**." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Proximity Search & Geospatial Indexes](/technical-knowledge/system-design/proximity-search-geospatial-indexes)
- [Search Systems](/technical-knowledge/system-design/search-systems)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
