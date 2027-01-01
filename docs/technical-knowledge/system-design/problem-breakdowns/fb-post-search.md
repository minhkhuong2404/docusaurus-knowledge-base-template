---
id: fb-post-search
title: Design Facebook's Post Search Engine
sidebar_label: 16. FB Post Search
description: Staff-level system design breakdown for a real-time full-text search engine indexing billions of social media posts with sub-second visibility.
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design Facebook's Post Search Engine

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
    { label: 'Search Systems', href: '/technical-knowledge/system-design/search-systems' },
  ]}
  companies={['Meta', 'LinkedIn', 'Amazon']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is Facebook Post Search?]
A social post search engine enables over a billion users to create posts, like posts, and query across trillions of historical and newly published posts by keyword or phrase, ordered by recency or popularity. In interviews, **pre-built search engines (Elasticsearch, OpenSearch, Solr, or PostgreSQL Full-Text)** are explicitly disallowed — forcing you to architect the inverted index, write amplification controls, ranking structures, and storage tiering from fundamental data structures.
:::

### Functional Requirements

**Core Requirements**
1. **Create & Like Posts:** Users can publish text posts and like existing posts.
2. **Keyword & Phrase Search:** Users can search across posts using single keywords or multi-word phrases.
3. **Sortable Results:** Users can sort search results by **recency** (creation timestamp) or **popularity** (like count), with cursor-based pagination.

**Below the Line (Out of Scope)**
- Fuzzy typo tolerance, stemming overrides, or synonym expansion
- Personalized search ranking or ML social-affinity scoring (noted as a Staff extension in Deep Dives)
- Fine-grained social-graph ACLs and closed-group privacy filtering on the core path (covered as a two-stage hybrid extension in Deep Dives)
- Media content indexing (image OCR, video audio transcripts)
- Real-time streaming push of newly arriving search hits over WebSockets
- Managed/off-the-shelf search engines (Elasticsearch, OpenSearch, Postgres `tsvector`)

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers make custom Post Search so challenging?"
  hint="Compare post creation QPS vs. like QPS, calculate 10-year corpus size, and look closely at the 1-minute freshness budget."
>
  <ul>
    <li><strong>Asymmetric write storm:</strong> ~10,000 new posts/sec vs. <strong>~100,000 likes/sec</strong> (10x more likes than posts, each fanning out across dozens of keywords).</li>
    <li><strong>Bursty search reads:</strong> ~10,000 searches/sec average, spiking <strong>10x+ (100,000+ QPS)</strong> on breaking news.</li>
    <li><strong>10-year corpus size:</strong> 1B posts/day &times; 365 &times; 10 years &approx; <strong>3.65 trillion posts</strong> (&approx; <strong>3.6 PB</strong> raw text &amp; metadata at 1 KB/post).</li>
    <li><strong>Latency &amp; freshness SLA:</strong> <code>&lt;500 ms</code> median query latency (<code>&lt;150 ms</code> p95 for hot queries) and <code>&lt;1 minute</code> post-indexing lag.</li>
    <li><strong>Universal searchability:</strong> All historical posts remain searchable, while older or unpopular keywords can tolerate slower cold-tier reads.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **User & write throughput:** **1 billion DAU** publishing ~1 post/day (**~10,000 posts/sec** &rarr; ~1B posts/day) and liking ~10 posts/day (**~100,000 likes/sec** &rarr; ~10B likes/day).
- **Search read throughput:** **~10,000 searches/sec** average (~1 search/user/day), bursting **10x+ (100,000+ QPS)** during breaking news or viral events.
- **10-year corpus & raw storage:** `1B posts/day × 365 × 10 ≈ 3.65 trillion posts`. At ~1 KB per post, raw document storage hits **~3.6 PB**.
- **Inverted index footprint:** With ~30 unique normalized terms per post, raw postings accumulate at ~30B postings/day (exceeding **100 trillion postings** over 10 years if uncapped) — making in-memory index capping and hot/cold tiering mandatory.

**Core Requirements**
1. **Sub-Second Query Latency:** Return paginated top results in **`&lt;500 ms` median** (`&lt;150 ms` p95 on hot queries).
2. **Near-Real-Time Indexing:** Newly created posts become searchable within **`&lt;1 minute`** (targeting `&lt;5 seconds` via streaming ingestion).
3. **Full Corpus Searchability:** Every post over the 10-year horizon remains searchable; long-tail or archival queries may incur higher cold-storage latency.
4. **High Availability & Rebuildability:** Prioritize availability over strict global read-your-writes consistency; indexes must be rebuildable from durable primary storage.

**Below the Line (Out of Scope)**
- Strict sub-second linearizability on global like counts (eventual consistency within seconds is acceptable)
- Complex boolean regex DSLs or analytical facet aggregations
- Multi-region active-active GDPR hard-delete synchronization (briefly addressed at Staff level)

---

## 2. The Set Up

### Planning the Approach

Because managed search clusters are off-limits, we must build an **inverted index engine from primitives** and resolve two conflicting physical constraints:
1. **Read Latency vs. Petabyte Scale:** Scanning raw posts or sorting millions of matching IDs at request time collapses at **10k–100k QPS**. We must pre-tokenize text into term-keyed posting structures pre-sorted by both **time** and **likes**.
2. **Write Amplification (`100k likes/s` + `300k term-writes/s`):** Updating a global sorted index on every individual like or post token causes severe hot-key contention unless we decouple ingestion via Kafka and compress index mutations aggressively.

### System Interface & API Contracts

```http
# 1. Create a new post
POST /v1/posts
Authorization: Bearer <jwt_token>
Content-Type: application/json
{ "content": "Deep dive into distributed systems and consensus!" }
# Response: HTTP 201 Created -> { "postId": "pst_90184", "createdAt": "2027-01-01T21:15:00Z" }

# 2. Like a post (idempotent per user)
POST /v1/posts/pst_90184/like
Authorization: Bearer <jwt_token>
# Response: HTTP 200 OK -> { "postId": "pst_90184", "likeCount": 1482 }

# 3. Search posts by keyword or phrase
GET /v1/search?query=distributed+systems&sort_order=LIKES&cursor=cur_a81902&limit=20
```

Example search response (`200 OK`):

```json
{
  "query": "distributed systems",
  "sortOrder": "LIKES",
  "posts": [
    {
      "postId": "pst_90184",
      "author": { "userId": "usr_441", "name": "Martin Kleppmann" },
      "snippet": "Deep dive into <b>distributed systems</b> and consensus!",
      "likeCount": 1482,
      "createdAt": "2027-01-01T21:15:00Z"
    }
  ],
  "nextCursor": "cur_b92041"
}
```

### Data Flow & Core Entities

1. **Publish (`POST /v1/posts`):** Post Service persists the canonical post record to sharded primary storage and emits a `PostCreatedEvent` to Apache Kafka.
2. **Tokenize & Index:** Ingestion Workers consume `PostCreatedEvent`, normalize and stem text tokens, and insert `postId` into both the **Creation Index** and **Likes Index** for every extracted term.
3. **Engage (`POST /v1/posts/{postId}/like`):** Like Service records the `(postId, userId)` edge, increments the live counter, and forwards milestone transitions to keep the Likes Index approximately ranked without 3M/sec `ZSET` churn.
4. **Search & Hydrate (`GET /v1/search`):** Search Service checks Edge CDN / Redis query cache, probes the Creation or Likes Index (intersecting multi-term posting lists or reading cached bigrams), batch-hydrates post snippets and exact live like counts, and returns paginated hits.

| Entity / Index | Key Fields / Structure | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `userId`, `displayName`, `avatarUrl` | Sharded RDBMS / KV | Author profile hydration on search hits |
| `Post` | `postId`, `userId`, `content`, `createdAt` | Sharded Postgres / DynamoDB | Durable canonical post store (3.6 PB / 10 yrs) |
| `Like` | `(postId, userId)`, `createdAt` + live `likeCount` | Sharded KV + Redis Counter | Idempotent like deduplication & live counts |
| `CreationIndex` | `term -> [postId_newest, ...]` | Redis `LIST` (hot) &rarr; S3 (cold) | `O(1)` newest-first post retrieval per keyword |
| `LikesIndex` | `term -> ZSET(postId, approxLikes)` | Redis `ZSET` (hot) &rarr; S3 (cold) | `O(log N + K)` popularity-ordered retrieval per keyword |

---

## 3. High-Level Design

Build the design cleanly around each Functional Requirement, moving from naive single-store ideas to high-throughput custom search primitives.

### 1) Users Can Create and Like Posts

Separate user-facing mutations from heavy downstream index maintenance:
- **Post Service:** Validates payloads, generates a time-sortable `postId` (Snowflake / ULID), writes the post to a sharded canonical database (sharded by `postId` or `userId`), and emits `PostCreatedEvent` via a transactional outbox into **Apache Kafka**. User writes finish in `&lt;50 ms`.
- **Like Service:** Stores `(postId, userId)` in a sharded key-value or relational store (enforcing at-most-one like per user) and updates an in-memory/durable `likeCount` per `postId`, emitting `PostLikedEvent` asynchronously.

### 2) Users Can Search Posts by Keyword

<SolutionTierAccordion
  tier="bad"
  title="SQL Wildcard Scans (LIKE '%keyword%') on Sharded RDBMS"
  summary="Route search queries to all relational database shards and run substring scans."
>
  <p><strong>Approach:</strong> Store posts in a sharded PostgreSQL or MySQL fleet and execute <code>SELECT * FROM posts WHERE content LIKE '%keyword%'</code> across every shard.</p>
  <p><strong>Challenges:</strong> A leading wildcard (<code>%keyword%</code>) invalidates standard B+Tree prefix indexes, forcing a full page scan across <strong>3.6 PB</strong> of text on every single search. Even across 1,000 shards, disk I/O saturates immediately and tail latency hits tens of seconds to minutes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Document-Partitioned Local Inverted Indexes (Custom Lucene-Style Shards)"
  summary="Partition posts across index nodes; each node builds a local inverted index and answers scatter-gather queries."
>
  <p><strong>Approach:</strong> Partition documents by <code>postId</code> across hundreds of Search Nodes. Each node tokenizes its local subset of posts into an in-memory RAM buffer segment, periodically flushing immutable compressed segments to NVMe SSD (similar to Lucene Near-Real-Time search). Every post write hits <strong>exactly one shard</strong>.</p>
  <p><strong>Challenges:</strong> Every keyword search must <strong>scatter-gather</strong> across <em>all</em> index shards in parallel, intersect locally, and merge global top-K results at a Coordinator. At 10k–100k QPS across hundreds of shards, tail latency tracks the slowest shard (`p99` amplification) unless aggressive query caching absorbs traffic.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Term-Partitioned Distributed Inverted Index in Redis (O(1) Single-Term Lookup)"
  summary="Tokenize posts into normalized keywords and shard posting lists by hash(keyword) in Redis Cluster."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Ingestion Workers strip punctuation, lowercase text, remove stop-words (<code>the</code>, <code>and</code>), and apply language stemming (e.g., <code>running</code> &rarr; <code>run</code>), extracting ~30 unique terms on average (10–1,000 per post). Workers append the <code>postId</code> to each term's posting list inside a <strong>Redis Cluster sharded by <code>hash(term)</code></strong>.</p>
  <p><strong>Why it excels for this problem:</strong> Searching for a keyword routes directly to <strong>one Redis shard</strong> instead of scattering across the entire cluster — yielding sub-millisecond index reads. The two core consequences — <strong>10–1,000x write fan-out</strong> on post creation and <strong>hot/massive posting lists</strong> for common terms — are solved systematically in the Deep Dives.</p>
</SolutionTierAccordion>

### 3) Users Can Sort Results by Recency or Like Count

<SolutionTierAccordion
  tier="bad"
  title="Request-Time Fetching & In-Memory Sorting"
  summary="Read all matching postIds for a keyword, hydrate timestamps or like counts, and sort on the fly."
>
  <p><strong>Approach:</strong> Maintain a single unordered set of <code>postId</code>s per keyword. When a user sorts by <code>TIME</code> or <code>LIKES</code>, fetch every matching ID, look up timestamps/likes from the DB, and sort in application memory.</p>
  <p><strong>Challenges:</strong> Popular words like <code>concert</code> or <code>happy</code> match tens of millions of posts. Streaming millions of IDs across the network, batch-reading millions of rows, and running <code>O(N log N)</code> sorts per request destroys memory and blows past the <code>&lt;500 ms</code> SLA by orders of magnitude.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Dual Pre-Sorted Indexes per Keyword (Creation List + Likes Sorted Set)"
  summary="Maintain both a chronological Redis List and a popularity-ranked Redis ZSET for each keyword."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Every normalized term maintains two specialized structures in Redis:</p>
  <ol>
    <li><strong>Creation Index (<code>Redis LIST</code>):</strong> Posts arrive in monotonically increasing time order, so prepending (<code>LPUSH term:time postId</code>) keeps the list sorted newest-first in <code>O(1)</code>. Fetching page 1 is <code>LRANGE term:time 0 19</code> in <code>&lt;1 ms</code>.</li>
    <li><strong>Likes Index (<code>Redis ZSET</code>):</strong> Stores <code>postId</code> scored by like count. Fetching the most-liked posts is <code>ZREVRANGE term:likes 0 19</code> in <code>O(log N + K)</code> with zero request-time sorting.</li>
  </ol>
  <p><strong>Trade-Off:</strong> Dual structures roughly <strong>double index memory</strong> and expose the Likes <code>ZSET</code> to extreme mutation pressure (<code>100k likes/sec &times; 30 terms = 3M ZSET updates/sec</code>), which we eliminate in Deep Dive 3.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="post-search" title="Facebook Real-Time Post Search & Inverted Index Topology" />

<PatternCallout
  pattern="Search Systems & Scaling Writes"
  href="/technical-knowledge/system-design/search-systems"
  summary="Building search without Elasticsearch requires balancing term-sharded O(1) index reads against extreme write fan-out — resolved with dual pre-sorted Redis structures, Kafka ingestion pipelines, milestone-based like updates, and S3 cold tiering."
/>

---

## 4. Potential Deep Dives

### 1) Absorbing 10,000–100,000+ Searches/Sec (Caching & Edge CDN)

Because the MVP excludes personalized search ranking and allows up to **1 minute of index lag**, identical search queries return identical results for all users over short windows — a textbook caching sweet spot.

<SolutionTierAccordion
  tier="good"
  title="Distributed Redis Search Result Cache"
  summary="Cache serialized top-K search payloads by normalized (query, sort_order, cursor) with a 30–60s TTL."
>
  <p><strong>Approach:</strong> Before touching inverted indexes, the Search Service hashes normalized parameters (<code>md5(lower(trim(query)) + ":" + sort + ":" + cursor)</code>) and checks a dedicated Redis Read Cache with a 30–45 second TTL. Use singleflight request coalescing so 5,000 simultaneous breaking-news queries trigger only one backend index lookup.</p>
  <p><strong>Challenges:</strong> Viral news spikes (100,000+ QPS) still hit your API Gateway, TLS terminators, and Search Service fleet, forcing massive origin auto-scaling.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Edge CDN Caching with Cache-Control Headers"
  summary="Offload breaking-news search bursts to globally distributed Cloudflare/CloudFront edge POPs."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Because <code>GET /v1/search</code> is public/non-personalized in this design, attach <code>Cache-Control: public, max-age=15, s-maxage=45, stale-while-revalidate=15</code> directly on responses. Edge CDN POPs absorb viral query storms in <strong>10–30 ms</strong> globally without a single packet reaching origin servers, while staying comfortably inside the <code>&lt;1 minute</code> freshness budget.</p>
  <p><strong>Nuance:</strong> Normalize and canonicalize query strings at the CDN/Edge worker (lowercase, collapse spaces, strip tracking params) so <code>"Taylor Swift"</code> and <code>"taylor  swift"</code> share one cache key.</p>
</SolutionTierAccordion>

### 2) Multi-Keyword & Phrase Queries (Skip Lists, SIMD & Selective Bigrams)

Single-keyword queries hit one Redis key in `O(1)`. Multi-word queries like `"taylor swift concert"` or `"happy birthday"` create two hazards: **cross-shard network payloads** and **intersection CPU cost**.

<SolutionTierAccordion
  tier="good"
  title="Skip-List / SIMD Bitset Intersection + Content Substring Filter"
  summary="Intersect posting lists using block-skipping and filter exact phrase order after hydration."
>
  <p><strong>Approach:</strong> Fetch posting lists for each term, drive intersection from the <strong>rarest term first</strong> (smallest cardinality), and jump over dense 128-integer PForDelta blocks using max-doc skip pointers (skipping 80%+ of non-matching entries) or AVX-512 SIMD bitset <code>AND</code> operations. For exact phrases, hydrate candidates and verify substring order; for queries mixed with high-frequency stop words (<code>"the new car"</code>), apply <strong>WAND (Weak AND)</strong> early termination so common terms do not trigger full scans.</p>
  <p><strong>Challenges:</strong> Queries composed entirely of common words (<code>"happy birthday"</code>) lack a rare anchor term, forcing transfer and intersection of millions of IDs across Redis shards.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Count-Min Sketch Selective Bigram / Shingle Indexing"
  summary="Index only high-frequency bigrams in Creation & Likes indexes, falling back to intersection for rare pairs."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Indexing <em>every</em> two-word bigram explodes unique keys from ~10M single words to <strong>100M–1B+ sparse keys</strong>, blowing up RAM. Instead, stream incoming bigrams through a probabilistic <strong>Count-Min Sketch (CMS)</strong> in Ingestion Workers (~tens of MBs of memory). Only bigrams exceeding a frequency threshold (e.g., <code>"taylor swift"</code>, <code>"happy birthday"</code>, <code>"system design"</code>) are indexed as first-class composite keys in both the Creation and Likes indexes.</p>
  <p><strong>Query routing:</strong> Check if <code>"happy birthday"</code> exists as a promoted bigram key &rarr; <strong>O(1) single-shard lookup</strong>! If absent (rare phrase like <code>"purple accordion repair"</code>), fall back cleanly to posting-list intersection + exact substring verification.</p>
</SolutionTierAccordion>

### 3) Taming 100,000 Likes/Sec & Write Fan-Out

Consider the raw math on the write path:
- **Post Creation (`10,000 posts/sec × 30 terms = 300,000 index writes/sec`):** Decouple Post Service from Redis using **Apache Kafka** (partitioned by `postId` for ordered retries) and horizontally scaled **Ingestion Workers**. Workers tokenize posts, group updates by destination Redis shard, and flush via pipelined `LPUSH`/`ZADD` batches.
- **Like Storm (`100,000 likes/sec × 30 terms = 3,000,000 ZSET mutations/sec`):** Even a small viral post with 30 terms receiving 5,000 likes/sec hammers 30 Redis `ZSET` keys continuously.

<SolutionTierAccordion
  tier="good"
  title="30-Second Windowed Like Batcher Service"
  summary="Buffer likes for 30 seconds in memory/Kafka Streams and emit net delta counts per postId."
>
  <p><strong>Approach:</strong> Aggregate likes in 30-second tumbling windows per <code>postId</code> before emitting net deltas to Ingestion Workers. A viral post receiving 30,000 likes in 30 seconds collapses into a single batch update per keyword.</p>
  <p><strong>Challenges:</strong> Great for viral mega-posts, but ineffective for the massive <strong>long tail</strong> of posts receiving 1 like every 30–60 seconds — each still triggers full fan-out across 30 keywords continuously.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Logarithmic Milestone Updates + Live Re-Ranking"
  summary="Update the Likes ZSET only when a post crosses exponential like milestones, then re-rank top candidates live."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Likes Index only needs <em>approximate</em> ordering to surface top candidates. Only emit an update to the Redis Likes <code>ZSET</code> when a post's like count crosses an <strong>exponential milestone</strong> (e.g., powers of 2: <code>1, 2, 4, 8, 16, ..., 1024, 2048</code>, or <code>floor(log2(likes))</code>).</p>
  <ol>
    <li><strong>Write reduction (~1,000x):</strong> A post climbing from 1,024 to 2,047 likes triggers <strong>zero index mutations</strong> across its 30 keywords! Only the Like Service's single <code>likeCount</code> counter increments.</li>
    <li><strong>Query-time precision:</strong> When a user asks for the top <code>N=20</code> posts by <code>LIKES</code>, Search fetches the top <code>2N</code> to <code>3N</code> (40–60) candidates from the approximate <code>ZSET</code>, batch-reads exact live counts from the Like Service (<code>MGET</code>), and re-sorts those 60 items in <code>&lt;1 ms</code> before returning the exact top 20.</li>
  </ol>
  <p><strong>Trade-Off:</strong> Introduces mild staleness if a brand-new post rockets past peers inside one milestone bucket; hybrid tuning (smaller milestones like <code>1, 5, 10, 25, 50, 100</code> early, then powers of 2/1.5x above 100) keeps rankings crisp while preserving 99%+ write savings.</p>
</SolutionTierAccordion>

### 4) Surviving 3.6 PB / 10-Year Corpus Growth (List Capping & Hot/Cold Tiering)

Holding 100 trillion raw postings from **3.65 trillion posts** in Redis RAM would require **20–36+ TB of DRAM** even after PForDelta compression — costing tens of millions per year. Since users almost never paginate past the first few pages of a keyword, exploit power-law access patterns:

1. **Per-Keyword Posting List Capping:** Cap hot Redis `LIST` and `ZSET` keys to the **top 1,000–10,000 entries** per keyword (trimming older/lower-ranked tails with `LTRIM` / `ZREMRANGEBYRANK`). A fixed upper bound prevents unbounded memory leaks on stop-words or viral terms.
2. **Hot / Cold Index Tiering (Redis &rarr; S3 / R2):** A background compaction job continuously tracks keyword query/write recency (`lastAccessedAt`). Keywords inactive for 30+ days (plus archival tail slices beyond the top 10k) are serialized as compressed PForDelta/Zstd blocks and offloaded to **S3 / Cloudflare R2**, freeing Redis RAM.
3. **Transparent Cold Fallback:** On a Redis index miss (e.g., searching an obscure 2018 topic), the Search Service fetches the term's compressed segment from S3 via byte-range read (`~150–400 ms`), optionally warms it into Redis with a short TTL, and still satisfies the `&lt;500 ms` / full-searchability NFR.

### 5) Partitioning Trade-Offs & Social-Graph Privacy Extension (Staff+)

| Dimension | Term-Partitioned (Our Custom Redis Design) | Document-Partitioned (Lucene / Elasticsearch) |
| :--- | :--- | :--- |
| **Write Path (`10k posts/s`)** | High fan-out (30 shards/post) &rarr; buffered via Kafka & pipelined workers | **1 shard per post** (localized single-node RAM segment write) |
| **Single-Term Search** | **`O(1)` 1-shard lookup** (`&lt;5 ms`, zero scatter-gather) | Scatter-gather across **all** N shards (`p99` tail amplification) |
| **Multi-Term Intersection** | Cross-shard network hop unless cached or bigram-promoted | Local in-memory SIMD / skip-list intersection per shard |
| **Privacy / ACL Extension** | Requires post-filtering against Social Graph Cache | Same two-stage filter, executed locally per shard |

**Handling Social-Graph Privacy (Staff Extension):** If private/friend-only posts are brought into scope, never embed viewer ACLs inside the inverted index (that multiplies index size by 500x–1,000x per friend list). Instead, store a compact `visibility` bit (`PUBLIC`, `FRIENDS`) in the posting entry, let `PUBLIC` hits bypass checks, and for restricted posts fetch an oversampled candidate pool (top 500) at the Search Coordinator to run an in-memory bitwise intersection against a cached **Social Graph Friend Set** (`friends:{viewerId}`).

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core APIs, data model, and basic ingestion/query flows without relying on Elasticsearch.',
    bar: [
      'Explains why SQL LIKE wildcard scans and request-time sorting fail at scale.',
      'Designs a basic term-to-postIds inverted index with Creation and Likes paths.',
      'Outlines async ingestion from Post/Like services into the index store.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives HLD briskly and proactively spots read storms, write amplification, and storage ceilings.',
    bar: [
      'Proposes dual Redis structures (LIST for recency, ZSET for likes) and justifies trade-offs.',
      'Uses Edge CDN / Redis caching aligned with the 1-minute freshness SLA for burst reads.',
      'Addresses multi-word intersections and proposes batching or milestone updates for 100k likes/s.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Deeply engineers 3+ bottlenecks with concrete math, data structures, and production trade-offs.',
    bar: [
      'Combines Count-Min Sketch selective bigrams with skip-list/SIMD intersection fallback.',
      'Designs logarithmic milestone updates + 2N live re-ranking to cut ZSET writes by ~1,000x.',
      'Solves 3.6 PB / 10-year scale via list capping, hot/cold S3 tiering, and term vs. doc sharding analysis.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Facebook Post Search Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Honor the "No Black-Box Search Engine" Constraint Immediately:** State upfront that banning Elasticsearch/Postgres FTS means our core design revolves around building a **custom inverted index**, choosing **Term-Partitioned vs. Document-Partitioned sharding**, and controlling write amplification.
2. **Anchor on the 10x Write Asymmetry:** Contrast `10k posts/sec` against **`100k likes/sec`**. Multiplying `100k likes/sec` by ~30 keywords/post yields **3 million sorted-index mutations/sec** — call this out before drawing a single box.
3. **Weaponize the Freshness Slack (`&lt;1 min` Lag):** A 1-minute index SLA plus non-personalized results unlocks **Edge CDN caching** (`s-maxage=45`) for `100k+ QPS` breaking-news read bursts and **Kafka async buffering** for writes.
4. **Separate Hot RAM from 10-Year Cold Storage (`3.6 PB`):** State early that Redis holds only capped hot posting lists (`1k–10k` items/term), while inactive keywords and archival tails spill to compressed S3 segments.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not just store posts in PostgreSQL sharded by `userId` and query `WHERE content LIKE '%term%'`?"
* **Junior/Mid Answer:** *"If we shard Postgres across 1,000 machines, each shard only searches 1/1,000th of the data, which should be fast enough."*
* **Principal Rebuttal:** *"Leading-wildcard `LIKE '%term%'` cannot use a B+Tree index, forcing sequential page scans across **3.6 TB per shard** (3.6 PB total) on every search. Even at 1,000 shards, every query fans out to all 1,000 databases and saturates NVMe I/O immediately. You must invert the structure from `postId &rarr; text` to `term &rarr; sorted postIds`."*

#### Trap 2: "On every like, just push `PostLikedEvent` to Kafka and run `ZINCRBY` on every keyword in that post's Likes sorted set!"
* **Junior/Mid Answer:** *"Yes, Kafka absorbs spikes and Redis `ZINCRBY` keeps the Likes index 100% accurate in real time."*
* **Principal Rebuttal:** *"`100k likes/sec &times; 30 terms = 3M ZINCRBY/sec`, and one viral post hammers the same 30 Redis shard keys relentlessly. Instead, apply **logarithmic milestone updates** (`floor(log2(likes))`) — updating the `ZSET` only when a post crosses a power-of-2 threshold — cutting writes by **~1,000x**. At query time, pull top `2N–3N` from the `ZSET`, `MGET` exact live counts from the Like Service, and re-rank in `&lt;1 ms`."*

#### Trap 3: "To make multi-word phrases fast, why don't we just index every 2-word and 3-word phrase as a Redis key?"
* **Junior/Mid Answer:** *"Yes! Pre-indexing bigrams and trigrams turns every phrase search into an O(1) Redis lookup."*
* **Principal Rebuttal:** *"Indexing all n-grams explodes unique keys from ~10M words to **hundreds of millions or billions of sparse keys**, causing catastrophic RAM bloat and 3x–5x worse write fan-out on every post. Gate bigram indexing behind a **Count-Min Sketch** so only frequently searched/occurring phrases (like `\"taylor swift\"`) get composite keys, while rare combinations fall back to skip-list/SIMD posting intersection."*

#### Trap 4: "Won't putting the inverted index in Redis Cluster blow past our RAM budget over 10 years?"
* **Junior/Mid Answer:** *"We can just add more Redis nodes or turn on swap/SSD tiering when data grows."*
* **Principal Rebuttal:** *"Never scale DRAM linearly with 10-year social corpus growth (`3.65 trillion posts`). Cap each hot Redis posting list to its **top 1,000–10,000 entries** (older/low-like items rarely appear in page 1–10 results) and run an async **Hot/Cold tiering job** that evicts cold keyword segments to compressed S3/R2 blocks. Hot queries stay `&lt;10 ms` in Redis while obscure historical searches fall back to S3 in `~150–400 ms`."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Sorting by Time vs. Likes** | "Fetch matching IDs and sort them by `likes` or `created_at` in the API server." | "Maintain **dual pre-sorted indexes per term**: append-only `LIST` (`O(1)` time) + `ZSET` (`O(log N + K)` likes)." |
| **100k Likes/Sec Fan-Out** | "Use Kafka to queue `ZINCRBY` updates asynchronously." | "Combine Kafka with **exponential milestone `ZSET` updates** + `2N` live-count re-ranking to cut mutations ~1,000x." |
| **Multi-Word Phrase Search** | "Index all bigrams, or intersect full lists every time." | "**Count-Min Sketch** promotes only hot bigrams to `O(1)` keys; rare phrases use **skip-list/SIMD intersection**." |
| **10-Year Storage (`3.6 PB`)** | "Shard Redis across thousands of servers." | "**Cap posting lists** (1k–10k items/key) + **Hot/Cold tiering** to compressed S3/R2 for long-tail keywords." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Search Systems & Inverted Indexes](/technical-knowledge/system-design/search-systems)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
