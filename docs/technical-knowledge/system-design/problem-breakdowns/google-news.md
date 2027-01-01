---
id: google-news
title: Design a Real-Time News Aggregator Like Google News
sidebar_label: 23. News Aggregator (Google News)
description: Staff-level system design breakdown for a real-time news aggregation and story clustering engine using two-stage SimHash + dense vector embeddings, HNSW search, freshness-decay ranking, and pre-computed Redis feed slates.
tags: [system-design, problem-breakdowns, scaling-reads, search-systems, kafka, vector-search, simhash, ranking]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Google News (Real-Time News Aggregator)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Search Systems', href: '/technical-knowledge/system-design/search-systems' },
  ]}
  companies={['Google', 'Apple', 'Meta', 'Yahoo', 'Flipboard']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Real-Time News Aggregator?]
A news aggregator (such as Google News or Apple News) continuously crawls, ingests, and normalizes articles from tens of thousands of global publishers, clusters independent reports covering the same breaking event into a single cohesive story package ("Full Coverage"), classifies content by topic, and delivers a personalized, freshness-ranked feed to tens of millions of readers.
:::

### Functional Requirements

**Core Requirements**
1. **Multi-Source Ingestion & Extraction:** Continuously fetch articles via RSS/Atom, WebSub push webhooks, and polite web crawlers, stripping ads, navigation Chrome, and boilerplate to isolate clean headlines, authors, timestamps, and body text.
2. **Real-Time Story Clustering & Deduplication:** Group both syndicated wire copies (AP, Reuters) and independently written articles covering the same event into a single master `StoryCluster`.
3. **Topic Classification & Personalized Ranked Feed:** Automatically tag stories by topic (World, Tech, Business, Science, Sports) and serve a ranked feed blending breaking velocity, publisher authority, freshness decay, and reader interests.

**Below the Line (Out of Scope)**
- Full-text article hosting or publisher paywall circumvention (render headline, short snippet, and canonical outbound link only)
- Social comments, user-generated reactions, and follower graphs
- Ad auction bidding and sponsored placement rendering
- Publisher self-serve CMS and monetization portals

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of Google News?"
  hint="Think about breaking-news freshness vs. read QPS, syndicated duplicate waste, vector index RAM sizing, and crawler politeness."
>
  <ul>
    <li><strong>Ingestion scale:</strong> ~10M articles/day (~115 articles/sec avg, spiking to <strong>500–2,000 articles/sec</strong> during major global breaking events) across 50+ languages.</li>
    <li><strong>Breaking-news SLA:</strong> End-to-end ingestion, embedding, clustering, and feed visibility in <code>&lt;3 minutes</code> from publication.</li>
    <li><strong>Massive read fan-out:</strong> 50M DAU × 4 visits/day = 200M feed requests/day (~2,300 QPS avg, <strong>10,000+ QPS peak</strong>) with <code>&lt;150 ms</code> p99 latency.</li>
    <li><strong>Active HNSW working set:</strong> Retaining a 48-hour sliding window of ~500K active story centroids (768-dim float32) fits in ~1.5 GB of RAM per shard.</li>
    <li><strong>Two-stage deduplication:</strong> Filter exact/near-exact wire clones cheaply before paying GPU inference costs for semantic embeddings.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Daily articles ingested:** ~10M articles/day &rarr; **~115 articles/sec average** (**500–2,000 articles/sec peak** during breaking world events).
- **Article text & metadata storage:** Clean text + metadata + 768-dim embedding vector ≈ **10 KB/article** &rarr; **~100 GB/day** (**~36.5 TB/year** across document store + object archive).
- **Active vector index footprint (48h window):** ~500K active story clusters × 768 dims × 4 bytes ≈ **1.5 GB raw vectors** (~3–4 GB with HNSW graph edges), fitting comfortably in memory.
- **Read traffic:** 50M DAU × 4 feed opens/day = **200M feed requests/day** &rarr; **~2,300 QPS average (10,000+ QPS peak)**.

**Core Requirements**
1. **Breaking-News Freshness:** Surface newly published breaking events in user feeds within **`&lt;3 minutes`**.
2. **Low-Latency High-Read Scale:** Serve **10,000+ QPS peak** personalized feeds in **`&lt;150 ms` p99** (`&lt;50 ms` for cached category slates).
3. **Accurate Wire & Semantic Clustering:** Deduplicate verbatim syndicated wires while grouping paraphrased or cross-lingual reports of the same event.
4. **High Ingestion Resilience:** Absorb 10x breaking-news bursts without dropping crawler events or starving GPU inference workers.
5. **Politeness & Copyright Compliance:** Respect `robots.txt` crawl budgets, conditional HTTP `ETag` checks, and snippet-only attribution.

**Below the Line (Out of Scope)**
- Full archival search across 20+ years of historical news
- Real-time online reinforcement learning on every user scroll event
- Cryptographic DRM or custom publisher paywall integrations

---

## 2. The Set Up

### Planning the Approach

Google News combines a **continuous streaming NLP/clustering write pipeline** with an **ultra-read-heavy personalized feed serving tier**. Avoid designing it as a monolithic search engine queried live on every page load. Focus on three core pillars:
1. The **system interface** (feed retrieval, cluster "Full Coverage" expansion, and publisher push ingestion).
2. The **end-to-end streaming data flow** from raw HTML crawl to `StoryCluster` assignment.
3. The **read/write decoupling** between expensive GPU + HNSW clustering and sub-50ms Redis-backed feed serving.

### System Interface & API Contracts

```http
# 1. Personalized / Topic Feed (Client -> Feed Service)
GET /v1/feed?topic=WORLD&region=en-US&cursor={opaque_token}&limit=20

# 2. Story Cluster "Full Coverage" View (Client -> Feed Service)
GET /v1/clusters/{clusterId}?limit=15

# 3. Tier-1 Publisher Push Ingestion (WebSub / Webhook -> Ingestion Gateway)
POST /v1/ingest/webhook
Content-Type: application/json
{
  "publisherId": "pub_reuters",
  "articleUrl": "https://www.reuters.com/science/artemis-ii-launch-2027-01-01/",
  "publishedAt": "2027-01-01T14:02:11Z",
  "feedSignature": "sha256=..."
}
```

Example feed response (`200 OK`):

```json
{
  "topic": "WORLD",
  "nextCursor": "eyJzY29yZSI6OTQuMiwiY2x1c3RlcklkIjoiY2x1XzkwMjEifQ==",
  "clusters": [
    {
      "clusterId": "clu_9021",
      "clusterTitle": "NASA Artemis II Launches Toward Lunar Orbit",
      "primaryCategory": "SCIENCE",
      "articleCount": 142,
      "firstSeenAt": "2027-01-01T14:01:00Z",
      "topArticles": [
        {
          "articleId": "art_101",
          "publisher": "Reuters",
          "headline": "NASA launches Artemis II crew on historic lunar flyby",
          "snippet": "The Space Launch System lifted off from Kennedy Space Center...",
          "canonicalUrl": "https://www.reuters.com/...",
          "publishedAt": "2027-01-01T14:02:11Z"
        },
        {
          "articleId": "art_204",
          "publisher": "BBC News",
          "headline": "Artemis astronauts begin final journey toward Moon flight",
          "snippet": "Four astronauts are now en route to lunar orbit after...",
          "canonicalUrl": "https://www.bbc.com/news/...",
          "publishedAt": "2027-01-01T14:04:30Z"
        }
      ]
    }
  ]
}
```

### Data Flow & Core Entities

1. **Ingest & Extract:** Crawlers, RSS pollers, and WebSub listeners fetch raw HTML, extract clean text/metadata via DOM density scoring (Readability/Boilerpipe), and publish normalized articles to Kafka.
2. **Fingerprint & Vectorize:** Stream workers compute a **64-bit SimHash** for instant wire-copy deduplication, classify topic labels, and generate a **768-dim dense semantic embedding** for unique articles.
3. **Cluster:** Clustering Service checks the 48-hour active **HNSW Vector Index** (`cosine similarity > 0.85`). Matches attach to an existing `StoryCluster` and update its centroid; misses spawn a new breaking `StoryCluster`.
4. **Rank & Pre-Compute:** Ranking Engine scores clusters using publisher authority, 30-minute article velocity, and exponential time decay, writing top-K slates per `(region, topic)` into Redis.
5. **Serve & Personalize:** Feed Service pulls the pre-computed Redis slate, blends lightweight per-user topic affinity and seen-story filters, and responds in `&lt;150 ms`.

| Entity | Key Columns / Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Article` | `articleId` (PK), `clusterId` (FK), `publisherId`, `canonicalUrl` (UNIQUE), `simhash64`, `embedding768`, `category`, `publishedAt` | PostgreSQL / Doc Store + S3 | Normalized article metadata, deduplication keys, and clean snippet text |
| `StoryCluster` | `clusterId` (PK), `clusterTitle`, `primaryCategory`, `articleCount`, `centroidVector`, `anchorVector`, `score`, `firstSeenAt`, `updatedAt` | PostgreSQL + Milvus/Qdrant (HNSW) | Master event grouping and active 48h vector search index |
| `Publisher` | `publisherId` (PK), `domain`, `authorityScore`, `crawlDelayMs`, `websubEndpoint` | PostgreSQL + Redis Cache | Crawl politeness budgets and authoritative ranking weights |
| `UserInterestProfile` | `userId` (PK), `topicWeights`, `blockedDomains`, `seenClusterBloom` | Redis / DynamoDB | Fast per-user affinity re-ranking and read-history suppression |

---

## 3. High-Level Design

Build the architecture against each numbered Functional Requirement, moving from naive baselines to production-grade systems.

### 1) Multi-Source Ingestion & Clean Article Extraction

<SolutionTierAccordion
  tier="bad"
  title="Cron-Job Scraper Writing Directly to PostgreSQL"
  summary="Periodic Python scripts scrape publisher homepages and insert raw HTML straight into an OLTP database."
>
  <p><strong>Approach:</strong> A scheduled cron worker loops over a list of publisher URLs every 15 minutes, parses HTML synchronously, and issues <code>INSERT</code> statements to PostgreSQL.</p>
  <p><strong>Challenges:</strong> Violates the <code>&lt;3 minute</code> breaking-news SLA, triggers IP bans from unthrottled crawling, stalls on slow/unreachable publisher domains (head-of-line blocking), and stores noisy ads/navigation boilerplate that corrupts downstream clustering.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Polite Frontier Scheduler + WebSub Push + DOM Extraction -> Kafka"
  summary="Decouple crawling politeness from DOM parsing and stream normalized articles into Kafka."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Tier-1 wire services (AP, Reuters) push instant updates via <strong>WebSub / RSS webhooks</strong>; remaining publishers are scheduled by a distributed <strong>URL Frontier</strong> partitioned by domain with per-host token buckets, <code>robots.txt</code> enforcement, and conditional <code>ETag</code> / <code>If-Modified-Since</code> headers. Stateless <strong>Article Extractor</strong> workers apply DOM text-to-tag density analysis (Readability / Boilerpipe) to strip scripts, nav bars, and comments before writing clean payloads to <strong>Apache Kafka</strong>.</p>
  <p><strong>Challenges:</strong> Requires careful DNS caching, JavaScript rendering budgets (headless browser fallback only for SPA sites), and strict canonical URL normalization (stripping tracking query params like <code>utm_*</code>) to avoid re-crawling the same story.</p>
</SolutionTierAccordion>

### 2) Real-Time Story Clustering & Wire Deduplication

<SolutionTierAccordion
  tier="bad"
  title="Exact URL / MD5 Hash or Hourly Batch K-Means"
  summary="Group articles by identical headline hashes or recompute K-Means clusters every hour."
>
  <p><strong>Approach:</strong> Hash normalized headlines with MD5 to catch exact duplicates, or run a batch K-Means clustering job every 60 minutes over all articles from the last 2 days.</p>
  <p><strong>Challenges:</strong> Minor headline edits by local affiliates break MD5 hashes completely. Hourly batch K-Means misses the <code>&lt;3 minute</code> breaking-news SLA, incurs O(N × K) compute spikes, and reassigns cluster IDs across runs — breaking shared "Full Coverage" links.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="SimHash / TF-IDF Keyword Clustering Only"
  summary="Use 64-bit SimHash Hamming distance or TF-IDF cosine similarity for fast lexical grouping."
>
  <p><strong>Approach:</strong> Tokenize each article headline and lead paragraph, compute a 64-bit SimHash fingerprint, and merge articles within Hamming distance &le; 3.</p>
  <p><strong>Challenges:</strong> Excels at catching syndicated wire copies, but <strong>fails completely on paraphrased or cross-lingual reporting</strong>. For example, NYT (<em>"NASA Astronauts Prepare for Lunar Orbit Mission"</em>) and BBC (<em>"Artemis Crew Begins Final Training for Moon Flight"</em>) share almost zero keywords and split into separate clusters.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Two-Stage Streaming Pipeline: SimHash LSH + Dense Embeddings (HNSW)"
  summary="Short-circuit syndicated wire clones via O(1) SimHash before GPU embedding + HNSW semantic search."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Stream workers run a two-stage funnel:</p>
  <ol>
    <li><strong>Stage 1 (Lexical Wire Dedup):</strong> Compute a 64-bit SimHash over normalized tokens and probe 4×16-bit band buckets in Redis/memory. If Hamming distance &le; 3, attach directly to the matched article's <code>clusterId</code> without paying GPU inference cost.</li>
    <li><strong>Stage 2 (Semantic Clustering):</strong> For genuinely novel articles, batch headlines + first 2 paragraphs through a multilingual transformer (e.g., MiniLM / Multilingual-E5) to emit a <strong>768-dim embedding</strong>, then query an in-memory <strong>HNSW Vector DB</strong> (Milvus / Qdrant / FAISS) filtered to active clusters from the last 48 hours (<code>cosine similarity &gt; 0.85</code>).</li>
  </ol>
  <p><strong>Challenges:</strong> Requires guarding against centroid drift over long-lived stories and isolating GPU inference batching during breaking-news bursts (addressed in Deep Dives 1 &amp; 4).</p>
</SolutionTierAccordion>

### 3) Personalized & Ranked Feed Serving at 10,000+ QPS

<SolutionTierAccordion
  tier="good"
  title="Live Database + Vector Join per User Request"
  summary="Query PostgreSQL and the Vector DB dynamically for each user's feed load."
>
  <p><strong>Approach:</strong> On <code>GET /v1/feed</code>, fetch the user's interest vector, run an ANN query against the Vector DB, join top articles from PostgreSQL, and rank on the fly.</p>
  <p><strong>Challenges:</strong> Executing 10,000+ ANN vector searches and multi-table SQL joins per second saturates CPU/memory immediately, blowing past the <code>&lt;150 ms</code> p99 target.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Pre-Computed Redis Topic Slates + Lightweight User Re-Ranker"
  summary="Materialize ranked top-K cluster slates per (region, topic) in Redis and personalize in-memory."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> The Ranking Engine continuously updates top-500 ranked <code>StoryCluster</code> slates per <code>(region, language, topic)</code> in <strong>Redis</strong> whenever a <code>ClusterUpdatedEvent</code> arrives. At read time, the stateless Feed Service fetches relevant category slates in one pipelined Redis read (<code>&lt;5 ms</code>), multiplies scores by the user's cached <code>UserInterestProfile</code> weights, filters already-seen clusters via a compact Bloom filter, and returns hydrated JSON in <code>&lt;50–100 ms</code>.</p>
  <p><strong>Challenges:</strong> Slight staleness (a few seconds between cluster update and slate refresh) and maintaining cold-start diversity for brand-new users with empty interest profiles.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="stream-analytics" title="Google News Ingestion, Clustering & Personalized Feed Architecture" />

<PatternCallout
  pattern="Scaling Reads"
  href="/technical-knowledge/system-design/scaling-reads"
  summary="Serving 10,000+ feed QPS at sub-150 ms latency relies on shifting expensive NLP, clustering, and authority scoring off the read path into Kafka stream workers and pre-computed Redis topic slates."
/>

---

## 4. Potential Deep Dives

### 1) Two-Stage Story Clustering: SimHash LSH vs. HNSW Dense Vectors

How do we cluster both 200 identical AP wire reprints *and* 50 independently worded articles about the exact same event within seconds?

- **Why Stage 1 (SimHash LSH) Comes First:** Roughly 40–60% of global news traffic consists of syndicated wire articles (AP, Reuters, AFP) republished verbatim or with trivial prefix edits. Hashing 64-bit SimHash signatures into **four 16-bit pigeonhole band tables** in Redis locates any candidate within Hamming distance `<= 3` in **`O(1)` (~1 ms)** — saving 50%+ of expensive GPU transformer inference capacity.
- **Why Stage 2 (Multilingual Embeddings + HNSW) Is Essential:** Independent outlets rarely share exact vocabulary:
  - *NYT:* `"NASA Astronauts Prepare for Lunar Orbit Mission"`
  - *BBC:* `"Artemis Crew Begins Final Training for Moon Flight"`
  - Lexical overlap is minimal, so SimHash misses completely. A 768-dim dense transformer embedding maps both headlines into the same semantic neighborhood (`cosine similarity = 0.91 > 0.85`).
- **HNSW Parameters & Centroid Drift Guard (Crucial Production Gotcha):**
  - Configure HNSW with `M = 16`, `efConstruction = 200`, `efSearch = 64` and apply a metadata pre-filter (`firstSeenAt >= now - 48h`) so breaking events never merge into stale stories from last month.
  - **Preventing Centroid Snowballing:** If you naively recompute `centroidVector = mean(all articles)`, tangential follow-ups over 48 hours slowly drag the centroid away from the original event ("topic drift"), eventually swallowing unrelated news. Anchor each cluster with an immutable **`anchorVector`** (the first high-authority article or cluster medoid) and require *both* `cos(article, centroid) > 0.85` **and** `cos(article, anchor) > 0.78`.
  - **Concurrency Safety:** Partition `ClusterAssigned` writes or route clustering by coarse topic/LSH bucket with optimistic versioning (`version = version + 1`) on `StoryCluster` so simultaneous breaking reports do not spawn duplicate clusters for the same event.

### 2) Story Virality, Freshness Decay & Publisher Diversity Guardrails

How does a breaking earthquake shoot to the top of Google News immediately and naturally decay once updates slow down?

$$\text{Score} = \frac{\sum_{p \in \text{Publishers}} \text{Authority}(p) \times \text{Velocity}_{30\text{m}}}{(t_{\text{current}} - t_{\text{first\_seen}} + 2)^\gamma} \times \text{UserAffinity}$$

- **Authority(p):** Weighted trust tier calibrated for primary reporting agencies (Reuters, AP, Nature) vs. unverified blogs or clickbait farms. Using *distinct* publisher count prevents one spammy network publishing 50 near-identical posts from inflating the numerator.
- **Velocity (`30m` window):** Counts newly clustered distinct-publisher reports over the last 30 minutes to detect surging breaking news before cumulative total count catches up.
- **Power-Law Time Decay ($\gamma \approx 1.5$):** Adding `+ 2` hours stabilizes brand-new stories against division-by-zero spikes while smoothly decaying 12+ hour-old stories unless major new developments inject fresh velocity.
- **Publisher Diversity & Fact-Check Guardrails:**
  - **Domain-Cap Rule:** Even if one media conglomerate owns 80% of articles in a cluster, the "Full Coverage" carousel enforces a strict constraint: **no single publisher domain or parent network may occupy more than 1 of the top 3 featured slots**.
  - **ClaimReview Tagging:** Articles embedding `schema.org/ClaimReview` structured markup are indexed as fact-check annotations and surfaced alongside disputed viral claims.

### 3) Personalized Feed Scaling: Pre-Computed Slates vs. Per-User Ranking

<SolutionTierAccordion
  tier="bad"
  title="Per-User Vector Retrieval on Every Feed Request"
  summary="Run a custom ANN search over 500K clusters for each of the 10,000 QPS feed calls."
>
  <p><strong>Approach:</strong> Maintain a 768-dim user taste vector and query Milvus/Qdrant for the top-20 nearest clusters on every page load.</p>
  <p><strong>Challenges:</strong> Destroys editorial breaking-news guarantees (a user interested in gardening misses a major global earthquake), wastes ANN CPU at 10,000+ QPS, and collapses cache hit rates because every request key is unique.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Shared Redis Topic Slates + Stateless Edge Re-Ranking"
  summary="Cache top-500 clusters per (region, topic) in Redis; personalize and deduplicate seen stories in &lt;30 ms."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> 95% of readers consume top breaking/category news with modest personalization. The Ranking Engine maintains Redis Sorted Sets (<code>ZSET</code>) holding the top-500 scored cluster IDs + hydrated summary JSON per <code>(region, language, topic)</code> (~15 MB per locale). On request, the Feed Service fetches the user's subscribed topic slates via Redis pipeline, applies <code>UserAffinity</code> multipliers, filters recently read clusters using a 1 KB per-user rotating Bloom filter, reserves fixed "Top Breaking" slots regardless of user niche, and returns in <code>&lt;50 ms</code>.</p>
  <p><strong>Challenges:</strong> Slight personalization ceiling for hyper-niche queries — solved cleanly by falling back to the Search index only when users explicitly enter custom keyword queries.</p>
</SolutionTierAccordion>

### 4) Breaking-News Spikes, Polite Crawling & Cross-Lingual Clustering

- **Handling 10x Breaking-News Bursts:** Separate Kafka ingestion into priority tiers (`ingest.tier1.wires` vs. `ingest.tier3.longtail`). During global events (elections, earthquakes), auto-scale stateless extractors and batch GPU transformer inference (`max_batch_size=64`, dynamic padding) to saturate tensor cores instead of processing 1 article per RPC. If GPU queues lag, fall back temporarily to SimHash + fast BM25 keyword matching for `tier3` blogs while reserving GPUs for `tier1` breaking wires.
- **Crawler Politeness & Copyright Boundaries:** Enforce per-domain rate limits in the URL Frontier (`Crawl-delay` from `robots.txt`), use HTTP `ETag` / `If-Modified-Since` conditional GETs to eliminate unnecessary full-body downloads, and serve strictly short snippets + headline + canonical outbound URLs to stay compliant with publisher licensing rules.
- **Cross-Lingual Event Clustering (Staff+):** Use a single shared multilingual embedding space (such as Multilingual-E5 or LaBSE) so Spanish, French, Japanese, and English reports of the same earthquake land within cosine distance `&gt;0.85` of the same `StoryCluster`, while the Feed Service projects only articles matching the reader's preferred `Accept-Language` locale.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Separates crawling from feed serving with queues and caches, and models core article/cluster tables.',
    bar: [
      'Decouples scraping from serving using Kafka or a message queue.',
      'Designs clean relational schemas for Articles, Publishers, and StoryClusters.',
      'Proposes keyword matching (TF-IDF / SimHash) for basic clustering and Redis for trending feeds.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Architects the two-stage clustering funnel, ranking formulas, and sub-150 ms read path proactively.',
    bar: [
      'Details Two-Stage Clustering (64-bit SimHash for wire clones -> 768-dim embeddings + HNSW).',
      'Explains DOM boilerplate removal, publisher authority weighting, and freshness time-decay math.',
      'Avoids per-user ANN bottlenecks via pre-computed Redis topic slates + lightweight re-ranking.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates centroid drift, breaking-news burst isolation, cross-lingual clustering, and legal/editorial invariants.',
    bar: [
      'Prevents cluster centroid snowballing via anchor-vector checks and 48h HNSW time-window bounds.',
      'Designs cross-lingual embedding clustering, domain-diversity caps, and WebSub + ETag crawl politeness.',
      'Protects the sub-3-minute breaking-news SLA during 10x spikes with tiered Kafka queues and batched GPU inference.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Google News Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on Dual SLAs:** State both sides upfront — **`&lt;3 minutes` ingest-to-feed freshness** on the write pipeline and **`&lt;150 ms` p99 at 10,000+ QPS** on the read feed.
2. **Do the Capacity & Index Math Immediately:** 10M articles/day (~115/s avg, 2,000/s breaking peak); 48-hour active window of ~500K story centroids × 768 floats ≈ **1.5 GB of vectors** (fits in HNSW RAM!).
3. **Frame Clustering as a Two-Stage Cost Funnel:** Cheap `O(1)` 64-bit SimHash filters 40–60% syndicated wire duplicates before paying GPU transformer costs + HNSW search for novel articles.
4. **Proactively Call Out Day-2 Failure Modes:** Centroid drift/snowballing, breaking-news GPU queue starvation, crawler politeness/copyright snippets, and publisher bias/domain caps.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why use expensive transformer embeddings? Can't we just use SimHash or TF-IDF to cluster all articles in microseconds?"
* **Junior/Mid Answer:** *"Yes, SimHash is fast, scales horizontally, and avoids managing GPU clusters."*
* **Principal Rebuttal:** *"SimHash is a **lexical** fingerprint — it catches syndicated AP/Reuters copies brilliantly, but fails completely when independent outlets paraphrase the same event (NYT: 'NASA Astronauts Prepare for Lunar Orbit' vs. BBC: 'Artemis Crew Begins Moon Flight Training') or write in different languages. We run **SimHash LSH first** to short-circuit ~50% wire clones in 1 ms, then invoke **dense multilingual embeddings + HNSW** only on genuinely new text."*

#### Trap 2: "Just run a Spark K-Means clustering job every 30 minutes over recent articles!"
* **Junior/Mid Answer:** *"Yes, K-Means guarantees clean global clusters across all articles."*
* **Principal Rebuttal:** *"Batch K-Means violates three invariants simultaneously: it breaks the **`&lt;3 min` breaking-news SLA**, forces you to guess `K` dynamically as news volume surges, and **regenerates unstable cluster IDs** every run — breaking user bookmarks and 'Full Coverage' links. Online incremental clustering via **48-hour HNSW search** assigns articles in seconds with stable `clusterId`s."*

#### Trap 3: "Just update each cluster's centroid by averaging every new article's embedding as it arrives!"
* **Junior/Mid Answer:** *"Yes, updating the running mean keeps the centroid representative of all articles in the story."*
* **Principal Rebuttal:** *"Unbounded centroid averaging causes **centroid drift (snowballing)**. Over 36 hours, tangential follow-up stories pull the mean vector sideways until completely unrelated events start matching and merging into a mega-cluster. Anchor each cluster with an immutable **`anchorVector`** (initial high-authority medoid) and enforce both `cos(article, centroid) &gt; 0.85` **and** `cos(article, anchor) &gt; 0.78`."*

#### Trap 4: "To personalize the feed, query the Vector DB directly with each user's interest vector on every request!"
* **Junior/Mid Answer:** *"Yes, querying Milvus per user request gives 100% real-time personalization."*
* **Principal Rebuttal:** *"Running 10,000+ ANN vector searches/sec destroys tail latency and ignores editorial breaking news (a user who reads sports still needs major world alerts). Instead, **pre-compute top-500 ranked slates per `(region, topic)` in Redis**, then blend user topic weights and a seen-story Bloom filter in a stateless re-ranker in **`&lt;30 ms`**."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Story clustering** | *"Use TF-IDF or batch K-Means every hour."* | *"Two-stage streaming funnel: **64-bit SimHash LSH** (wire clones) &rarr; **768-dim multilingual embeddings + 48h HNSW**."* |
| **Cluster stability** | *"Average all article vectors in the cluster."* | *"Prevent **centroid snowballing** with an immutable `anchorVector` threshold + optimistic versioned cluster writes."* |
| **Feed serving at 10k QPS** | *"Query DB / Vector DB per user request."* | *"Pre-computed **Redis topic slates** + stateless per-user affinity re-ranking + rotating seen Bloom filter (`&lt;50 ms`)."* |
| **Ingestion & bursts** | *"Poll RSS feeds with cron every 5 minutes."* | *"WebSub push for Tier-1 wires, per-host `ETag` polite frontier, and **tiered Kafka topics + batched GPU inference**."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Search Systems](/technical-knowledge/system-design/search-systems)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Apache Kafka Overview](/technical-knowledge/kafka/core/kafka-overview)
- [System Design Knowledge Base](/system-design)
