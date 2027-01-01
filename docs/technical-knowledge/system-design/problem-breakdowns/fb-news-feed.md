---
id: fb-news-feed
title: Design Facebook's News Feed
sidebar_label: 5. FB News Feed
description: Staff-level system design breakdown for a global social news feed supporting 2B users, hybrid push/pull fan-out, precomputed timelines, replicated hot-key caching, and real-time ML ranking.
tags: [system-design, problem-breakdowns, scaling-reads, redis, dynamodb, kafka, fan-out]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design Facebook's News Feed

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
  ]}
  companies={['Meta', 'X (Twitter)', 'LinkedIn', 'Instagram', 'TikTok']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is Facebook's News Feed?]
Facebook's News Feed is a continuously updated, personalized stream of posts published by the people and pages a user follows. At billion-user scale, the core engineering challenge is reconciling extreme read-to-write asymmetry with severe graph skew—accounts that follow thousands of creators, celebrity accounts followed by tens of millions, and viral posts that hammer cache shards concurrently.
:::

### Functional Requirements

**Core Requirements**
1. **Create Posts:** Users can publish posts (text and media references) to their timeline.
2. **Uni-Directional Follow:** Users can follow other users or public creators without mutual friendship approval.
3. **View Personalized Feed:** Users retrieve an aggregated stream of posts from accounts they follow, ordered reverse-chronologically (with optional ML ranking layers in production).
4. **Infinite Scroll Pagination:** Users can page seamlessly through older feed posts without duplicates or skipped items as new posts arrive.

**Below the Line (Out of Scope)**
- Likes, comments, shares, and live reaction counters
- Private/restricted post visibility, custom friend lists, and blocklist ACL workflows
- Media upload, image resizing, and video transcoding pipelines
- Full-text search, trending hashtags, and sponsored ad insertion

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale asymmetries make a News Feed dramatically harder than a standard CRUD timeline?"
  hint="Think about read-to-write ratio, bounded staleness vs. strict consistency, high out-degree (following thousands), and high in-degree (millions of followers)."
>
  <ul>
    <li><strong>Massive read dominance:</strong> ~2.5B feed reads/day (~29k avg, ~60k QPS peak) vs. ~50M posts/day (~580 avg, ~2.5k QPS peak)—roughly a 50:1 read-to-write ratio.</li>
    <li><strong>Sub-500 ms read SLA:</strong> Initial feed load and post creation must complete in <code>&lt;500 ms</code> (<code>&lt;200 ms</code> target for the first 20 posts).</li>
    <li><strong>Availability over strict consistency (AP &gt; CP):</strong> Tolerates <code>&lt;1 minute</code> of propagation delay so new posts appear asynchronously without blocking reads.</li>
    <li><strong>Unbounded graph skew:</strong> Unlimited follows per user break pure pull feeds; unlimited followers (90M+ celebrities) break synchronous push fan-out; viral posts saturate single cache shards.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **User base:** **2 billion total users**, **500 million Daily Active Users (DAU)**.
- **Feed read traffic:** 500M DAU × 5 feed opens/day = **2.5 billion reads/day** (~29,000 QPS average, **~60,000 QPS peak**).
- **Post write traffic:** ~10% of DAU post daily = **50 million posts/day** (~580 posts/sec average, **~2,500 QPS peak**).
- **Precomputed timeline footprint:** Storing **200 post IDs/user** at ~10 bytes/ID ≈ **2 KB/user** &rarr; across **2B users** = **4 TB total** (or far smaller in RAM when scoped to 72-hour active users with an 800-ID Redis Sorted Set cap).
- **5-year metadata & media:** 50M posts/day × 365 × 5 ≈ **91 billion posts** (~64 TB metadata at ~700 B/post); 20% photo posts at 500 KB average ≈ **5 TB/day** (~9 PB over 5 years in blob storage + CDN).

**Core Requirements**
1. **High Availability (`AP > CP`):** Maintain **99.99% read availability**; degraded downstream rankers or lagging replicas must fall back to cached or chronological feeds rather than failing the request.
2. **Low End-to-End Latency:** Serve the initial feed page and post creation requests in **`&lt;500 ms` p99** (`&lt;200 ms` target for cached reads).
3. **Bounded Eventual Consistency:** Newly created posts propagate into followers' feeds within **`&lt;1 minute`** (typically 2–5 seconds).
4. **Unbounded Graph & Viral Skew Tolerance:** Support users with unlimited outbound follows, creators with tens of millions of inbound followers, and viral posts generating extreme concurrent reads.

**Below the Line (Out of Scope)**
- Cross-region strong linearizability for global edits/deletes
- Real-time spam/abuse classification and regulatory compliance audits
- End-to-end client-side offline sync queues

---

## 2. The Set Up

### Planning the Approach

A News Feed looks simple at small scale—join `Follow` and `Post`, sort by `createdAt DESC`, and return 20 rows. At 2 billion users and 60,000 read QPS, that query collapses under scatter-gather amplification. Anchor your setup around three points:
1. Clean, cursor-paginated **REST API contracts** with JWT authentication.
2. **1-hop adjacency storage** optimized for key-value / wide-column partitioning rather than multi-hop graph traversals.
3. Identifying where **fan-out amplification** and **hot-key skew** break naive read and write paths.

### System Interface & API Contracts

```http
# 1. Publish a post (Client -> Post Service)
POST /v1/posts
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Just shipped our hybrid fan-out pipeline!",
  "mediaUrls": ["https://cdn.example.com/media/99a812.jpg"]
}
# Response: 201 Created -> { "postId": "pst_01J9X8A2K7", "createdAt": "2027-01-01T14:30:00Z" }

# 2. Follow a creator or user (idempotent binary state; Client -> Follow Service)
PUT /v1/users/{targetUserId}/follow
Authorization: Bearer <jwt_token>
# Response: 200 OK

# 3. Fetch paginated personalized feed (Client -> Feed Service)
GET /v1/feed?pageSize=20&cursor=2027-01-01T14:25:00Z_pst_01J9X7Z1M4
Authorization: Bearer <jwt_token>
```

Example feed response (`200 OK`):

```json
{
  "items": [
    {
      "postId": "pst_01J9X8A2K7",
      "authorId": "usr_48291",
      "authorName": "Jane Doe",
      "content": "Just shipped our hybrid fan-out pipeline!",
      "mediaUrls": ["https://cdn.example.com/media/99a812.jpg"],
      "createdAt": "2027-01-01T14:30:00Z"
    }
  ],
  "nextCursor": "2027-01-01T13:58:12Z_pst_01J9X6Q9B2"
}
```

### Data Flow & Core Entities

1. **Follow Edge Creation:** A user issues `PUT /v1/users/{targetUserId}/follow`; the **Follow Service** records the directed `(userFollowing, userFollowed)` edge and updates follower tier metadata.
2. **Post Ingestion:** A creator publishes a post via `POST /v1/posts`; the **Post Service** persists the immutable post record and emits a `PostCreatedEvent` onto a durable message bus.
3. **Timeline Distribution:** Asynchronous **Fan-Out Workers** inspect the author's follower tier—pushing `postId` into followers' precomputed timelines for standard users while skipping high-fan-out celebrity accounts.
4. **Feed Retrieval & Hydration:** On `GET /v1/feed`, the **Feed Service** reads the user's precomputed `postId` list, merges recent posts from any followed celebrity accounts, hydrates post payloads from a replicated cache, optionally applies ML scoring, and returns a cursor-paginated page.

| Entity | Primary Key & Indexes | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | PK: `userId` | DynamoDB / Sharded Postgres | Profile attributes and `followerCount` tier flag |
| `Follow` | PK: `userFollowing`, SK: `userFollowed`; GSI: `userFollowed` (PK) | DynamoDB | Directed follow graph supporting both outbound & inbound 1-hop scans |
| `Post` | PK: `postId`; GSI: `creatorId` (PK) + `createdAt` (SK) | DynamoDB / Cassandra | Canonical post payload plus time-ordered creator timeline scans |
| `PrecomputedFeed` | PK: `userId` (or Redis ZSET `feed:{userId}`) | Redis Cluster / DynamoDB | Bounded reverse-chronological list of latest `postId`s per active reader |

---

## 3. High-Level Design

Build each Functional Requirement explicitly and evolve from a naive CRUD baseline into a skew-resilient distributed feed pipeline.

### 1) Users Can Create Posts

<SolutionTierAccordion
  tier="great"
  title="Stateless Post Service + Partitioned Durable Store + Event Emission"
  summary="Persist post metadata by postId/creatorId and publish an asynchronous event for downstream fan-out."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Requests hit an API Gateway / Load Balancer and route to a stateless <strong>Post Service</strong>. The service generates a time-sortable unique ID (e.g., ULID or Snowflake ID), writes the record to the <code>Post</code> table (indexed by <code>postId</code> and a GSI on <code>(creatorId, createdAt)</code>), and emits a <code>PostCreatedEvent</code> to Apache Kafka (via an Outbox or reliable producer).</p>
  <p><strong>Why it works:</strong> Decoupling post persistence from follower distribution keeps <code>POST /v1/posts</code> latency strictly under <code>50 ms</code> regardless of whether the author has 10 followers or 90 million.</p>
</SolutionTierAccordion>

### 2) Users Can Follow Other Users

<SolutionTierAccordion
  tier="bad"
  title="Dedicated Graph Database (Neo4j) for Social Edges"
  summary="Adopt a specialized graph engine just to store and query 1-hop follow relationships."
>
  <p><strong>Approach:</strong> Store <code>User</code> nodes and <code>FOLLOWS</code> edges inside Neo4j or a similar graph database.</p>
  <p><strong>Challenges:</strong> News feed generation only requires <strong>1-hop adjacency lookups</strong> ("who do I follow?" and "who follows this author?"). Scaling a stateful graph database horizontally across billions of users and tens of billions of edges adds operational fragility and cross-partition traversal overhead with zero benefit over a partitioned key-value store.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="DynamoDB Adjacency List with Inverted GSI"
  summary="Use a partitioned wide-column Follow table supporting O(log N) prefix scans in both directions."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Store every directed edge in a <code>Follow</code> table keyed by <code>(userFollowing PK, userFollowed SK)</code> so <code>PUT /v1/users/&#123;id&#125;/follow</code> is idempotent and retrieving a user's followees is a single partition query. Add a Global Secondary Index (GSI) with <code>userFollowed</code> as the partition key so fan-out workers can paginate an author's followers cleanly.</p>
  <p><strong>Hot-celebrity caveat:</strong> A single celebrity with 90M followers concentrates inbound follow writes onto one GSI partition. Mitigate by sharding the GSI key with a bucket suffix (<code>userFollowed#0..N</code>) for high-follower accounts.</p>
</SolutionTierAccordion>

### 3) &amp; 4) Users Can View and Paginate Through Their Feed

<SolutionTierAccordion
  tier="bad"
  title="Pure Fan-Out on Read (Scatter-Gather Query per Request)"
  summary="Query Follow table for every followee, scan each followee's Post GSI, merge, and sort at read time."
>
  <p><strong>Approach:</strong> When a user calls <code>GET /v1/feed</code>, the Feed Service queries <code>Follow</code> to retrieve all <code>K</code> followed accounts, issues <code>K</code> parallel range queries against the <code>Post</code> GSI (<code>creatorId</code> + <code>createdAt &lt; cursor</code>), merges results in memory, and returns the top 20.</p>
  <p><strong>Challenges:</strong> Latency scales linearly with follow count <code>K</code>. If a user follows 2,000 accounts, every feed open triggers 2,001 database round-trips—saturating read capacity, exhausting connection pools, and blowing past the <code>500 ms</code> SLA.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Pure Fan-Out on Write (Precomputed Timelines for Everyone)"
  summary="Push every new postId into all followers' PrecomputedFeed records immediately on publish."
>
  <p><strong>Approach:</strong> On every post creation, workers fetch all followers of the author and prepend the <code>postId</code> into each follower's <code>PrecomputedFeed</code> (capped at 200–800 IDs). Feed reads drop to a single O(1) lookup plus post hydration.</p>
  <p><strong>Challenges:</strong> Works brilliantly for ordinary users, but collapses catastrophically when a celebrity with 90M followers posts—triggering 90M downstream timeline writes per post and starving normal users' updates in the queue.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Hybrid Fan-Out + Replicated Post Cache + Optional Two-Stage ML Ranking"
  summary="Push standard authors asynchronously, pull celebrity outboxes on read, hydrate from replicated cache, and rank."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine the best of both models:</p>
  <ol>
    <li><strong>Standard authors (&lt;25,000 followers):</strong> Kafka-backed async Fan-Out Workers push <code>postId</code> into active followers' Redis Sorted Sets (<code>ZADD feed:&#123;userId&#125; timestamp postId</code>) or <code>PrecomputedFeed</code> store.</li>
    <li><strong>Celebrity authors (&ge;25,000 followers):</strong> Flagged in the <code>Follow</code> edge (<code>isPrecomputed = false</code>). Workers skip fan-out; the post lives only in the celebrity's <code>Post</code> GSI / outbox cache.</li>
    <li><strong>Read-time merge &amp; hydration:</strong> <code>Feed Service</code> reads the user's precomputed timeline, fetches recent posts from their followed celebrities, merges via a min-heap in <code>&lt;10 ms</code>, hydrates full post JSON from a <strong>replicated Post Cache</strong>, and optionally runs a two-stage ML ranker with chronological fallback.</li>
  </ol>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="feed-fanout" title="Facebook News Feed Fan-Out & Real-Time Ranking Architecture" />

<PatternCallout
  pattern="Scaling Reads"
  href="/technical-knowledge/system-design/scaling-reads"
  summary="Precomputing bounded timelines (fan-out on write for 99% of authors), selectively pulling celebrity outboxes at read time, storing IDs instead of full payloads, and serving viral posts from a replicated cache eliminate scatter-gather reads and hot-shard bottlenecks."
/>

---

## 4. Potential Deep Dives

### 1) Following Many Users: Fan-Out on Read vs. Fan-Out on Write (200-ID Cap &amp; 4 TB Math)

Pure fan-out on read degrades into an `O(K)` fan-out storm whenever a user follows hundreds or thousands of accounts. Transitioning to a precomputed feed shifts the work off the critical read path:

- **Bounded `PrecomputedFeed` Store:** Maintain a reverse-chronological list of the latest **200 `postId`s** per user (or up to **800 IDs** in a Redis Sorted Set trimmed via `ZREMRANGEBYRANK feed:{userId} 0 -801`).
- **Storage Sizing:** `200 post IDs × ~10 bytes ≈ 2 KB/user`. Across **2 billion total users**, the entire precomputed timeline footprint is only **~4 TB** (`2 KB × 2B`). Even better, expiring inactive timelines after **72 hours of inactivity** shrinks hot Redis memory to active DAU (~500M users × 800 × 16 B ≈ 6.4 TB across a Redis cluster, or &lt;1 TB at 100–200 IDs); cold users fall back seamlessly to a one-time backfill on next login.
- **Deep Scroll Fallback:** Beyond page depth 200 (rare in practice—over 99% of sessions stay within the top 50–100 posts), the Feed Service falls back gracefully to paginated `Follow` + `Post` GSI queries using the cursor timestamp.

### 2) Celebrity Accounts (90M+ Followers): Request Blasts vs. Async Hybrid Feeds

When an account with tens of millions of followers publishes a post, naive push fan-out fails immediately. Evaluate the progression clearly:

<SolutionTierAccordion
  tier="bad"
  title="Synchronous Request Blast from the Post Service"
  summary="Post Service loops over every follower and synchronously updates PrecomputedFeed inside the HTTP handler."
>
  <p><strong>Approach:</strong> On <code>POST /v1/posts</code>, the handling web server fetches all followers and fires batched writes directly to <code>PrecomputedFeed</code> before returning <code>201 Created</code>.</p>
  <p><strong>Failure Mode:</strong> Exhausts outbound socket pools, violates the <code>&lt;500 ms</code> write SLA by orders of magnitude, and creates catastrophic host load imbalance when one worker catches a mega-celebrity post.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Shared Durable Queue + Async Fan-Out Worker Pool"
  summary="Decouple post creation from timeline updates using Kafka/SQS and horizontally scaled workers."
>
  <p><strong>Approach:</strong> <code>Post Service</code> publishes <code>PostCreatedEvent</code> to a queue and returns immediately. Fan-out workers consume events in batches and update <code>PrecomputedFeed</code> asynchronously within the <code>&lt;1 minute</code> staleness budget.</p>
  <p><strong>Remaining Flaw:</strong> A single celebrity post still injects 90M write operations into the queue—creating massive consumer lag spikes that delay posts from ordinary friends for minutes or hours.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Async Workers + Per-Account Hybrid Fan-Out"
  summary="Skip precomputation for high-fan-out creators and merge their cached outbox posts at read time."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Classify accounts dynamically by follower count (e.g., threshold <code>25,000</code> followers, or explicit celebrity flag). Store <code>isPrecomputed</code> on the <code>Follow</code> edge (or check the author's tier in cache):</p>
  <ul>
    <li><strong>Write path:</strong> Fan-out workers completely skip authors above the celebrity threshold; the post is written once to the <code>Post</code> table and a small per-celebrity recent-posts cache.</li>
    <li><strong>Read path:</strong> <code>Feed Service</code> fetches the user's precomputed feed plus a single small lookup of their followed celebrities (typically <code>&lt;20</code> accounts), grabs each celebrity's recent cached posts, and merges the sorted streams with a <code>K</code>-way min-heap in <code>&lt;10 ms</code>.</li>
  </ul>
</SolutionTierAccordion>

### 3) Viral Posts &amp; Uneven Reads: Sharded Redis vs. Replicated Redundant Post Cache

Because `PrecomputedFeed` stores **only `postId`s** (reducing timeline RAM by ~95% vs. embedding full post JSON), `Feed Service` must hydrate every candidate `postId` into full post objects on read. When a celebrity or viral news post appears in 10 million feeds within the same minute, read traffic for that single `postId` spikes violently:

<SolutionTierAccordion
  tier="good"
  title="Sharded Redis Cluster (Consistent Hashing by postId)"
  summary="Partition the post cache across N shards to maximize total distinct posts cached in RAM."
>
  <p><strong>Approach:</strong> Deploy a sharded Redis Cluster where <code>hash(postId) % N</code> determines which shard stores and serves each post, with long TTLs and LRU eviction (invalidating explicitly only on post edit/delete).</p>
  <p><strong>Bottleneck:</strong> Sharding scales <em>keyspace size</em>, not <em>single-key throughput</em>. One viral post still hashes to <strong>one primary shard</strong>, saturating its single-threaded command loop and NIC while the other <code>N - 1</code> shards sit idle.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Replicated Redundant Post Cache (Unsharded Pool Behind Load Balancer)"
  summary="Every cache replica can hold and serve any postId, multiplying hot-key read capacity by N."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Instead of partitioning posts across <code>N</code> independent shards, place <code>N</code> redundant (unsharded) cache nodes behind a round-robin or least-connections load balancer. Any node can cache and serve any hot <code>postId</code> independently.</p>
  <p><strong>Trade-offs:</strong></p>
  <ul>
    <li><strong>Huge hot-key win:</strong> Viral post read capacity scales linearly by <code>N</code> without cross-node coordination or hotspot detection lag.</li>
    <li><strong>Capacity &amp; cold-miss cost:</strong> Total distinct cached posts drops from <code>N × RAM</code> to <code>1 × RAM</code> (acceptable because viral/recent posts follow a steep Zipfian distribution), and a cold viral post may trigger up to <code>N</code> origin DB reads across the pool (mitigated with singleflight request coalescing per node).</li>
  </ul>
</SolutionTierAccordion>

### 4) Cursor Pagination, Hydration &amp; Two-Stage ML Ranking

- **Opaque Composite Cursor Pagination:** Classic `LIMIT / OFFSET` pagination breaks on live feeds—if 3 new posts are pushed while a user reads page 1, `OFFSET 20` returns 3 duplicate posts from the bottom of page 1. Instead, encode an opaque cursor combining `(createdAt, postId)` (or `(score, postId)` in ranked mode) so the backend seeks deterministically (`createdAt < cursorTime OR (createdAt = cursorTime AND postId < cursorId)`).
- **Two-Stage ML Ranking Pipeline (Production Extension):**
  1. **Candidate Generation:** Gather ~500 recent post IDs from the hybrid timeline (`PrecomputedFeed` + followed celebrity outboxes).
  2. **Parallel Feature & Post Hydration:** `MGET` post metadata, author affinity scores, content format, and time-decay signals from low-latency caches.
  3. **Two-Stage Scoring & Diversity Re-Ranking:** A fast lightweight model prunes 500 candidates to top 50; a deeper neural model scores `P(click)`, `P(like)`, `P(comment)`, and `P(share)` minus clickbait penalties, followed by diversity rules preventing consecutive posts from the same creator.
  4. **Circuit-Breaker Degradation:** If the ML ranking service exceeds a tight timeout budget (e.g., `&gt;80 ms`), `Feed Service` degrades gracefully to pure reverse-chronological order from the precomputed cache—preserving the `99.99%` availability SLA.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Designs clean REST contracts, normalized relational/NoSQL schemas, and a working baseline HLD.',
    bar: [
      'Defines User, Follow, and Post entities cleanly and avoids unnecessary graph-DB over-engineering.',
      'Identifies why pure Fan-Out on Read fails as follow counts grow.',
      'Proposes caching precomputed feeds in Redis when guided by the interviewer.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through HLD and proactively resolves fan-out skew, pagination, and hot-key bottlenecks.',
    bar: [
      'Quantifies PrecomputedFeed storage (200 IDs × 10 B = 4 TB) and caps memory via active-user eviction.',
      'Designs async Kafka fan-out workers + per-account Hybrid Fan-Out for 90M-follower celebrities.',
      'Articulates sharded vs. replicated post caching and cursor pagination trade-offs cleanly.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Drives the entire discussion end-to-end with production-grounded math, failure boundaries, and Day-2 ops.',
    bar: [
      'Proactively catches secondary hotspots (Follow GSI celebrity shards, viral post cache saturation, cold-miss stampedes).',
      'Weighs ID-only timeline storage + parallel hydration + two-stage ML ranking with chronological circuit breakers.',
      'Addresses unfollow/blocklist cache invalidation, multi-region replication lag, and duplicate suppression.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Facebook News Feed Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Lead With Read/Write Asymmetry & Consistency Tier:** State upfront that feeds are ~50:1 read-heavy (`~60k QPS` peak reads vs. `~2.5k QPS` writes) and strictly `AP > CP` with a `&lt;1 minute` eventual-consistency budget.
2. **Name the Two Skew Axes Immediately:** Declare that average QPS is easy; the real design problem is **high out-degree** (users following 5,000+ accounts), **high in-degree** (celebrities with 90M followers), and **Zipfian viral post reads**.
3. **Anchor Storage With Back-of-the-Envelope Math:** Show why storing **200–800 `postId`s only** (`2 KB/user × 2B = 4 TB`) fits comfortably while full post payloads stay normalized in a separate cache/store.
4. **Build in Day-2 Graceful Degradation:** Commit to cursor pagination (zero offset drift), singleflight cache fill, and an ML-ranker timeout circuit breaker that falls back to chronological feeds.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Since Facebook is a social graph, shouldn't we store Users and Follows in Neo4j?"
* **Junior/Mid Answer:** *"Yes, Neo4j is built for social networks and makes traversing friend-of-friend relationships clean."*
* **Principal Rebuttal:** *"News Feed generation only performs **1-hop lookups**—fetching a user's direct followees or an author's direct followers. A partitioned wide-column store like DynamoDB (`Follow` table with a `userFollowed` GSI) scales horizontally across billions of edges with predictable `&lt;10 ms` partition scans, without the distributed sharding pain of a stateful graph DB."*

#### Trap 2: "Fan-out on write makes reads O(1)—why not push every post to every follower via Kafka?"
* **Junior/Mid Answer:** *"Async Kafka workers decouple the HTTP request, so pushing to all followers in the background solves the problem."*
* **Principal Rebuttal:** *"Async queues protect post-creation latency, but they do **not** eliminate write amplification. A single 90M-follower celebrity post injects 90 million timeline writes into the queue—starving ordinary friends' posts behind minutes of lag. Use **Hybrid Fan-Out**: push asynchronously for standard accounts (`&lt;25k` followers), skip fan-out for celebrities, and merge celebrity outboxes at read time in `&lt;10 ms`."*

#### Trap 3: "We'll put all Posts in a 10-shard Redis Cluster—so viral posts won't hit DynamoDB!"
* **Junior/Mid Answer:** *"Consistent hashing spreads posts across 10 Redis nodes, keeping DB load near zero."*
* **Principal Rebuttal:** *"Consistent hashing spreads **total keyspace memory**, not **traffic to one hot key**. A viral post still hashes to a single Redis shard and melts that shard's single-threaded event loop. Serve hot posts from a **replicated (unsharded) cache pool** behind a load balancer so all `N` nodes can serve the same viral `postId` concurrently."*

#### Trap 4: "Can't we just store full post JSON inside each user's Redis timeline and use `OFFSET` pagination?"
* **Junior/Mid Answer:** *"Storing full JSON avoids a second hydration hop, and `OFFSET 20` is standard SQL/API pagination."*
* **Principal Rebuttal:** *"Two production bugs at once: embedding full post JSON across billions of timeline slots inflates RAM by 20x and makes post edits/deletes require millions of cache rewrites; meanwhile `OFFSET` shifts whenever new posts arrive, causing duplicate items across pages. Store **`postId`s only**, hydrate in parallel via `MGET`, and paginate with opaque `(createdAt, postId)` cursors."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Social graph storage** | "Use Neo4j because it's a social graph." | "Only 1-hop lookups are needed—use DynamoDB `Follow` adjacency table + sharded `userFollowed` GSI." |
| **Celebrity fan-out** | "Use Kafka workers to push to everyone async." | "90M writes still starve queues; **Hybrid Fan-Out** pushes `&lt;25k` accounts and pulls celebrity outboxes on read." |
| **Viral post caching** | "Shard Redis by `postId`." | "Single-key hotspot melts one shard; use a **replicated unsharded Post Cache** (`N`x hot-key throughput) + singleflight." |
| **Timeline payload &amp; paging** | "Cache full post objects and use `page=2` offset." | "Cache **200–800 `postId`s only** (4 TB global / 72h active TTL), hydrate via `MGET`, and use `(createdAt, postId)` cursors." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Message Queues](/technical-knowledge/system-design/message-queues)
- [System Design Knowledge Base](/system-design)
