---
id: instagram
title: Design a Photo Sharing & Social Feed App Like Instagram
sidebar_label: 18. Instagram (Photo Sharing & Feed)
description: Staff-level system design breakdown for a high-scale photo sharing platform with direct-to-object media pipelines, hybrid push/pull timelines, sharded like counters, and O(1) ephemeral story expiration.
tags: [system-design, problem-breakdowns, scaling-reads, large-blobs, caching, sharding, cdn]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Instagram (Photo Sharing & Social Feed)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
    { label: 'Large Blobs & CDN', href: '/technical-knowledge/system-design/large-blobs' },
    { label: 'Handling Contention', href: '/technical-knowledge/system-design/handling-contention' },
  ]}
  companies={['Meta', 'Pinterest', 'Snap', 'TikTok', 'LinkedIn']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Photo Sharing & Social Feed Platform Like Instagram?]
A photo-sharing social platform enables hundreds of millions of users to capture, edit, and upload photos, follow friends and creators, and browse a real-time personalized visual feed. Unlike text-only microblogs, it must combine **multi-petabyte media processing and global edge CDN delivery** with **sub-200 ms feed assembly**, **celebrity fan-out protection**, and **high-concurrency engagement counters**.
:::

### Functional Requirements

**Core Requirements**
1. **Photo Upload & Responsive Processing:** Users upload high-resolution photos; the system strips sensitive metadata, compresses binaries, and generates responsive multi-resolution derivatives.
2. **Personalized Timeline Feed:** Users view a scrollable, reverse-chronological (or ranked) feed of photos from accounts they follow.
3. **User Profile Photo Grid:** Fast browsing of a user's uploaded photo grid in reverse chronological order.
4. **Social Graph (Follow / Unfollow):** Users follow and unfollow other accounts.
5. **Engagement & Likes:** Users like photos and see accurate aggregated like counts in near real time.
6. **Ephemeral Stories:** Photos that automatically expire and disappear from follower trays after **24 hours**.

**Below the Line (Out of Scope)**
- Algorithmic Reels / Explore recommendation ML pipelines
- Full-text hashtag search and visual similarity indexing
- End-to-end encrypted Direct Messaging (DM) and live video streaming
- Ad auction serving, creator monetization, and in-app shopping checkout

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive the architecture of Instagram?"
  hint="Consider the extreme read-to-write ratio, 5-year petabyte media footprint, edge CDN offload, and the celebrity fan-out asymmetry."
>
  <ul>
    <li><strong>Read-heavy asymmetry (&gt;100:1):</strong> 500M DAU viewing ~40 photos/day yields <strong>20B photo views/day</strong> (~350k feed/API read QPS peak) vs. 100M photo uploads/day (~1,150 QPS avg, ~3,000 QPS peak).</li>
    <li><strong>Petabyte media growth:</strong> 100M uploads/day × ~300 KB multi-resolution bundle ≈ <strong>30 TB/day</strong>, or <strong>~55 PB over 5 years</strong> on object storage.</li>
    <li><strong>Low-latency delivery:</strong> Timeline API in <code>&lt;200 ms</code> p99; global image bytes in <code>&lt;500 ms</code> with <strong>98%+ CDN edge cache hit rate</strong>.</li>
    <li><strong>Skewed social graph:</strong> Most users have &lt;500 followers, while top celebrities have 100M+ followers — breaking naive fan-out-on-write and single-row like counters.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Active users:** **1 Billion MAU** / **500 Million DAU**.
- **Photo upload throughput:** **100 Million uploads/day** &rarr; `100M / 86,400` ≈ **1,150 uploads/sec average** (**~3,000 QPS peak**).
- **Media storage (5 years):** ~300 KB per photo across responsive WebP/AVIF derivatives (`150×150`, `640×640`, `1080×1080`) × 100M/day ≈ **30 TB/day** &rarr; **~55 PB over 5 years** on Amazon S3 (plus raw originals tiered to Glacier/IA or deleted after retention).
- **Feed & media read traffic:** 500M DAU × 40 photos/day = **20 Billion photo views/day** (peaking at **~350,000 read QPS**). 98%+ of media bytes must hit **Edge CDN POPs** without touching origin.
- **Feed cache sizing:** 500M active timelines × 500 cached `photoId` references × 16 bytes ≈ **4 TB** across sharded Redis Cluster (plus hot metadata cache).

**Core Requirements**
1. **Ultra-Fast Feed Delivery:** Serve timeline feed metadata in **`<200 ms` p99** (`<100 ms` typical from Redis).
2. **Global Media Latency:** Deliver images in **`<500 ms`** globally via edge CDN caching and modern codecs (WebP/AVIF).
3. **High Availability (99.99%):** Prioritize availability and partition tolerance (AP / eventual consistency) for feed browsing and like counts; enforce strong consistency for account auth and block/privacy checks.
4. **Elasticity Under Viral Skew:** Absorb **2,500–10,000+ likes/sec** on a single celebrity post without database row-lock stalls.
5. **Privacy & Metadata Hygiene:** Strip EXIF GPS coordinates from uploaded images and enforce strict 24-hour story expiration.

**Below the Line (Out of Scope)**
- Multi-bitrate HLS/DASH video transcoding for 4K Reels
- Client-side AR camera filters and offline draft syncing
- GDPR/CCPA region-locked sovereign billing workflows

---

## 2. The Set Up

### Planning the Approach

Instagram combines **two distinct scaling challenges**:
1. **Heavy Binary Ingress & Edge Egress:** Moving tens of terabytes of raw images daily without saturating stateless application servers.
2. **Extreme Read Skew & Social Graph Fan-Out:** Delivering personalized timelines and viral counters in milliseconds despite 100M-follower celebrities.

Walk through the API contracts first, define the core entities cleanly, and then separate the **Media Pipeline**, **Timeline Feed**, **Engagement Counters**, and **Ephemeral Stories** in the High-Level Design.

### System Interface & API Contracts

```http
# 1. Request a short-lived pre-signed S3 upload URL (Client -> Upload Service)
POST /v1/photos/upload-url
Content-Type: application/json
{ "contentType": "image/jpeg", "contentLength": 4194304, "sha256": "9f86d0..." }
# Response: 200 OK -> { "photoId": "ph_992104", "uploadUrl": "https://raw-uploads.s3.../ph_992104?X-Amz-Signature=..." }

# 2. Commit photo metadata after direct S3 upload completes
POST /v1/photos
{ "photoId": "ph_992104", "caption": "Golden hour in Kyoto", "visibility": "PUBLIC" }

# 3. Fetch personalized timeline feed (opaque cursor pagination)
GET /v1/feed?cursor=eyJ0cyI6MTcwNDA5NjAwMCwicGhvdG9JZCI6InBoXzg4MTEwMiJ9&limit=20

# 4. Social graph & engagement mutations
POST /v1/users/{targetUserId}/follow
POST /v1/photos/{photoId}/likes
```

Example feed response (`200 OK`):

```json
{
  "items": [
    {
      "photoId": "ph_992104",
      "author": { "userId": "u_4201", "username": "kenji_lens", "avatarUrl": "https://cdn.example/u_4201/av.webp" },
      "cdnHdUrl": "https://cdn.example/ph_992104/1080.webp",
      "cdnThumbUrl": "https://cdn.example/ph_992104/150.webp",
      "lqipBase64": "data:image/webp;base64,UklGRh4AAABXRUJQ...",
      "caption": "Golden hour in Kyoto",
      "likeCount": 14280,
      "viewerHasLiked": false,
      "createdAt": "2027-01-01T14:22:10Z"
    }
  ],
  "nextCursor": "eyJ0cyI6MTcwNDA5MTIwMCwicGhvdG9JZCI6InBoXzg4MDUwMSJ9"
}
```

### Data Flow & Core Entities

1. **Direct Media Upload:** Client requests a pre-signed URL, uploads the raw photo straight to S3, and commits metadata.
2. **Async Derivative Pipeline:** S3 ObjectCreated event triggers Kafka &rarr; Image Workers strip EXIF GPS tags, transcode responsive WebP/AVIF + LQIP thumbnails, upload to the CDN-backed bucket, and mark the photo `READY`.
3. **Feed Distribution:** Fan-Out Service inspects the author's `follower_count`: standard creators push `photoId` into followers' Redis Sorted Sets; celebrities write only to their own outbox timeline.
4. **Feed Read & Hydration:** `GET /v1/feed` reads the user's pre-computed Redis ZSET, merges recent posts from followed celebrities via a K-way Min-Heap, batch-hydrates metadata (`MGET` / cache-aside), and serves CDN image URLs.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `user_id` (PK), `username`, `follower_count`, `profile_pic_url` | PostgreSQL (sharded by `user_id`) | Account metadata & celebrity threshold check |
| `Follow` | `(follower_id, followee_id)` (PK), `created_at` | Cassandra / Sharded Postgres + Redis | Adjacency list for both followees and followers |
| `Photo` | `photo_id` (PK), `user_id`, `cdn_hd_url`, `cdn_thumb_url`, `lqip_b64`, `like_count`, `status`, `created_at` | Sharded Postgres / DynamoDB | Authoritative post metadata & profile grid index (`(user_id, created_at DESC)`) |
| `LikeEvent` | `(photo_id, user_id)` (PK), `created_at` | DynamoDB / Sharded Postgres | Idempotent per-user like state & viewer check |
| `Story` | `story_id`, `user_id`, `cdn_url`, `expires_at` | Day-Partitioned Postgres + Redis TTL | Ephemeral 24-hour media with `O(1)` partition drop |

---

## 3. High-Level Design

Build the architecture against each core Functional Requirement, replacing naive bottlenecks with production-grade decoupling.

### 1) Users Upload High-Resolution Photos & Generate Responsive Derivatives

<SolutionTierAccordion
  tier="bad"
  title="Proxy Raw Image Uploads Through API Servers & Resize Synchronously"
  summary="Mobile clients POST 10 MB JPEGs to REST APIs, which resize images inline before returning 201 Created."
>
  <p><strong>Approach:</strong> Clients send multipart form uploads straight to API application pods. Each pod runs ImageMagick/libvips synchronously to generate 3 resolutions, uploads to S3, and writes the DB row before responding.</p>
  <p><strong>Challenges:</strong> Slow mobile 3G/4G connections tie up HTTP worker threads and load-balancer connections for seconds; CPU-bound image decoding starves feed reads sharing the same fleet; and 3,000 uploads/sec peak saturates ingress network bandwidth on API servers.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Pre-Signed S3 Upload URLs + Kafka-Driven Async Image Pipeline + Edge CDN"
  summary="Clients upload directly to Raw S3; stateless workers strip EXIF, transcode WebP/AVIF + LQIP, and push to CDN."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ol>
    <li>Client calls <code>POST /v1/photos/upload-url</code> and receives a short-lived, size-constrained <strong>S3 pre-signed URL</strong>.</li>
    <li>Client uploads the raw binary directly to the <strong>Raw S3 Quarantine Bucket</strong>, bypassing API compute completely.</li>
    <li>S3 emits an <code>ObjectCreated</code> notification to <strong>Apache Kafka</strong>.</li>
    <li>Isolated <strong>Image Processing Workers</strong> (using memory-safe <code>libvips</code>) download the raw blob, strip EXIF GPS tags, generate responsive WebP/AVIF assets (<code>150×150</code> thumbnail, <code>640×640</code> medium, <code>1080×1080</code> HD) plus a 20-byte 10×10 Base64 <strong>LQIP</strong>, upload to the <strong>Public CDN-Backed S3 Bucket</strong>, update <code>Photo.status = READY</code>, and emit a <code>PhotoPublished</code> event.</li>
  </ol>
  <p><strong>Challenges:</strong> Adds 1–3 seconds of asynchronous processing delay before a photo appears in follower feeds (mitigated client-side via optimistic local preview rendering).</p>
</SolutionTierAccordion>

### 2) Users Follow Accounts & View a Personalized Timeline Feed

<SolutionTierAccordion
  tier="bad"
  title="Pure Fan-Out-on-Read (SQL JOIN Across Follows & Photos)"
  summary="Compute every user's home timeline on the fly at read time via relational JOINs."
>
  <p><strong>Approach:</strong> On <code>GET /v1/feed</code>, query <code>SELECT p.* FROM photos p JOIN follows f ON p.user_id = f.followee_id WHERE f.follower_id = ? ORDER BY p.created_at DESC LIMIT 20</code>.</p>
  <p><strong>Challenges:</strong> At 350,000 read QPS, joining a user's 500+ followed accounts across sharded photo tables triggers massive scatter-gather I/O, destroying the <code>&lt;200 ms</code> latency SLA.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Pure Fan-Out-on-Write (Push Every Post to Every Follower's Redis Feed)"
  summary="Pre-compute every timeline in Redis ZSETs whenever an author publishes a photo."
>
  <p><strong>Approach:</strong> When an author posts, a fan-out worker fetches all follower IDs and executes <code>ZADD feed:&#123;followerId&#125; timestamp photoId</code> (trimmed to the newest 500 items).</p>
  <p><strong>Challenges:</strong> Breaks catastrophically on the <strong>Celebrity Problem</strong> — if an account with 100M followers posts a photo, pushing 100M Redis writes creates a multi-minute write storm, saturates Kafka consumer lag, and wastes terabytes of RAM updating inactive accounts.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Hybrid Push / Pull Timeline Architecture"
  summary="Push-on-write for standard creators (&lt;25k followers); pull-on-read + K-way Min-Heap merge for celebrities."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ul>
    <li><strong>Standard Authors (&lt;25,000 followers):</strong> Fan-out-on-write pushes <code>photoId</code> into active followers' Redis Sorted Sets (<code>ZADD feed:&#123;followerId&#125; timestamp photoId</code>, capped with <code>ZREMRANGEBYRANK</code> at 500 entries).</li>
    <li><strong>Celebrity Authors (&ge;25,000 followers):</strong> Bypass follower fan-out entirely; write only to the celebrity's personal outbox ZSET (<code>celeb_outbox:&#123;authorId&#125;</code>).</li>
    <li><strong>Feed Read Path (<code>GET /v1/feed</code>):</strong> Read the pre-computed ZSET for <code>userId</code>, fetch recent entries from the user's followed celebrities (bounded list), merge sorted streams in memory using a <strong>K-way Min-Heap</strong>, and batch-hydrate photo/author JSON via <strong>Redis MGET</strong> in <code>&lt;100 ms</code>.</li>
  </ul>
</SolutionTierAccordion>

### 3) Users Like Photos at Viral Scale & View Ephemeral 24-Hour Stories

<SolutionTierAccordion
  tier="bad"
  title="Single-Row Database Counter Updates & Cron DELETE Sweeps"
  summary="Increment photos.like_count directly in SQL and run periodic DELETE FROM stories sweeps."
>
  <p><strong>Approach:</strong> Execute <code>UPDATE photos SET like_count = like_count + 1 WHERE photo_id = ?</code> on every like, and run a background job every minute executing <code>DELETE FROM stories WHERE expires_at &lt; NOW()</code>.</p>
  <p><strong>Challenges:</strong> Viral posts receiving 2,500+ likes/sec serialize behind a single InnoDB/Postgres row lock, exhausting connection pools; meanwhile, continuous <code>DELETE</code> sweeps trigger massive WAL write amplification, B+Tree fragmentation, and autovacuum storms.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Sharded In-Memory Like Counters + Day-Partitioned Ephemeral Stories"
  summary="Spread viral increments across N Redis counter shards and drop expired story partitions in O(1)."
  defaultOpen={true}
>
  <p><strong>Approach:</strong></p>
  <ul>
    <li><strong>Sharded Likes:</strong> Record idempotent per-user ownership in <code>LikeEvent</code>, and increment one of <code>N</code> Redis counter shards (<code>INCR photo:&#123;id&#125;:likes:&#123;rand % N&#125;</code>). Sum shards via <code>MGET</code> on reads and flush deltas asynchronously to PostgreSQL every 30 seconds.</li>
    <li><strong>O(1) Ephemeral Stories:</strong> Store story metadata in <strong>daily time-partitioned tables</strong> (e.g., <code>stories_2027_01_01</code>), cache active story rings in Redis with <code>EXPIRE 86400</code>, and configure S3 lifecycle rules for <code>type=story</code> objects. Expiring an entire day of stories is an instant <code>DROP TABLE</code> / <code>DETACH PARTITION</code> metadata operation with zero row-level I/O.</li>
  </ul>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="feed-fanout" title="Instagram Media Processing, Feed Generation & CDN Architecture" />

<PatternCallout
  pattern="Scaling Reads"
  href="/technical-knowledge/system-design/scaling-reads"
  summary="Instagram sustains 350,000+ read QPS at sub-200 ms latency by pushing 98%+ of media bytes to Edge CDNs and pre-materializing standard follower timelines in Redis ZSETs while isolating celebrity read merges."
/>

---

## 4. Potential Deep Dives

### 1) Solving the Celebrity Problem, Inactive Users & Cursor Pagination

A hybrid feed shifts work cleanly, but three production edge cases separate a Senior answer from a textbook sketch:

- **Redis Memory Cap & Inactive User Eviction:** Storing 500 `photoId` entries × 16 B across 500M DAU requires **~4 TB of RAM**, while keeping timelines for 500M *inactive* MAU wastes another 4 TB. Apply a **30-day LRU/TTL** on `feed:{userId}` keys so dormant users are evicted from Redis; when an inactive user returns, a background hydration path falls back to fan-out-on-read for their last 7 days of follows and warms the ZSET.
- **Opaque Cursor Pagination (Avoiding `OFFSET` Drift):** Never use `OFFSET/LIMIT` on live social feeds — if 3 new posts arrive while the user scrolls to page 2, items shift downward and cause duplicate cards. Encode `(lastTimestamp, lastPhotoId)` as a Base64 cursor and pass it to `ZREVRANGEBYSCORE` (and to each followed celebrity outbox ZSET) before running the K-way Min-Heap merge.
- **Unfollow & Privacy Filtering:** On unfollow, do not scan and scrub every old cached timeline immediately unless privacy demands it; filter against a compact `followingSet` / `blockedSet` cached per user at read time so unfollows take effect instantaneously with zero write amplification.

### 2) High-Contention Sharded Like Counters & Viral Skew

When a global celebrity (e.g., Lionel Messi winning the World Cup) posts a photo, it can attract **10 Million likes in 1 hour (2,700+ likes/sec sustained, spiking to 10,000+ likes/sec)**:

- **Physical Engine Bottleneck:** Executing `UPDATE photo SET like_count = like_count + 1 WHERE photo_id = ?` serializes every concurrent transaction on a single row lock (`X`-lock in InnoDB or tuple lock in Postgres). At 5 ms per transaction commit + network round-trip, a single row caps out at ~200 updates/sec, immediately exhausting HikariCP connection pools and cascading into 504 timeouts across unrelated endpoints.
- **Distributed Sharded Counters + Adaptive Tiering:**
  1. For standard posts, a single Redis key (`photo:{id}:likes:0`) handles 50k+ atomic `INCR` ops/sec on one Redis shard. However, if one viral photo hits 100k likes/sec on a single Redis slot, **even a single Redis primary thread saturates**.
  2. Maintain `N` counter shards (e.g., `N = 10` default, dynamically expanded to `N = 64` when an adaptive rate detector flags a hot post): `photo:{id}:likes:0` … `photo:{id}:likes:9`.
  3. On like/unlike, pick `shard = hash(userId) % N` (or `rand() % N`) and run `INCR` / `DECR` in memory.
  4. **Reading Total Likes:** Aggregate via pipelined `MGET photo:{id}:likes:*` (and cache the summed integer for 1–2 seconds on viral posts to shield Redis from read storms).
  5. **Idempotency & Viewer State (`viewerHasLiked`):** Counter shards only store totals — they cannot prevent a user from liking twice. Record `(photo_id, user_id)` in the `LikeEvent` store (and hot Redis Set / Bloom filter per recent post) using conditional insert (`INSERT ... ON CONFLICT DO NOTHING`) *before* emitting the counter increment.
  6. **Async DB Flush:** A background flusher drains shard deltas to PostgreSQL every 30 seconds in a single batched `UPDATE`.

### 3) Ephemeral Stories Architecture (24-Hour TTL Without Vacuum Storms)

Stories introduce a 100% churn workload: every record written today must vanish 24 hours later.

- **Why Periodic `DELETE` Sweeps Fail:** Running `DELETE FROM stories WHERE created_at < NOW() - INTERVAL '24 HOURS'` generates massive redo/WAL traffic, marks millions of dead tuples for Postgres `VACUUM` (or tombstones in Cassandra SSTables), degrades read range scans, and causes predictable I/O latency spikes.
- **Three-Layer `O(1)` Expiration:**
  1. **Database Storage (Time-Based Partitioning):** Partition `stories` by day (or 6-hour buckets): `stories_2027_01_01`, `stories_2027_01_02`. Once a partition is older than 24 hours (plus a short grace buffer for clock skew), expire the entire table via `ALTER TABLE stories DETACH PARTITION ...; DROP TABLE ...;` — an instant metadata operation with zero tuple-level I/O. Queries always add `WHERE expires_at > NOW()` so records in the current boundary partition remain hidden the exact second they expire.
  2. **In-Memory Story Tray (Redis):** Store active story IDs per author in a Redis ZSET scored by `created_at` with key TTL `EXPIRE story_ring:{userId} 86400` (refreshed on new post, filtered by `ZREMRANGEBYSCORE` on `now - 86400`).
  3. **Object Storage (S3 Lifecycle):** Tag uploaded story media with `type=story` and attach an S3 Lifecycle Rule to expire objects 1 day after creation, eliminating custom deletion workers.

### 4) Client Data Usage, Edge Media Delivery & Origin Shield Resilience

Serving **55 PB** of photos across cellular networks requires aggressive payload optimization and origin protection:

- **Next-Gen Codecs (WebP & AVIF):** Transcode uploads to **WebP (~30% smaller than JPEG)** and **AVIF (~50% smaller)** at identical visual SSIM quality, using HTTP `Accept` / client-capability negotiation at the CDN edge.
- **Low-Quality Image Placeholders (LQIP):** Embed a blurred `10×10` Base64 thumbnail (~20–40 bytes) directly inside the feed JSON payload so the UI renders an instant visual placeholder while the CDN streams the 1080p asset.
- **Origin Shield & Request Collapsing (Staff+ Resilience):** If an edge CDN POP loses cache or a viral celebrity post expires across 200 global POPs simultaneously, millions of cache misses could stampede S3/origin. Place an **Origin Shield** tier in front of S3 with **single-flight request collapsing** so 50,000 simultaneous POP misses coalesce into **one** origin fetch.
- **Async Safety & Moderation Pipeline:** Run perceptual hashing (PhotoDNA / PDQ) and NSFW/CSAM classifiers on the Kafka image-processing stream *before* transitioning `Photo.status` to `READY`.

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Feed Architecture** | Pure Fan-Out-on-Write | Hybrid Push / Pull | **Hybrid Push/Pull:** Insulates Redis and Kafka from 100M-follower celebrity write storms while keeping 99% of timelines `<100 ms`. |
| **Like Counter Storage** | Single SQL `like_count` Column | Sharded Redis Counters + Async Flush | **Sharded Redis Counters:** Eliminates InnoDB/Postgres row-lock serialization at 2,500–10,000+ likes/sec. |
| **Story Expiration** | Cron `DELETE` Sweep | Day-Partitioned `DROP` + S3 Lifecycle | **Partition Drop + TTL:** Zero WAL amplification, zero autovacuum/tombstone degradation, `O(1)` cleanup. |
| **Media Delivery** | API Proxy + JPEG | Pre-Signed S3 + WebP/AVIF + Origin Shield | **Direct S3 + Edge CDN:** Offloads 98%+ of egress bandwidth and prevents thundering-herd origin meltdowns. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core upload, relational modeling, CDN caching, and basic feed fan-out concepts cleanly.',
    bar: [
      'Separates media blobs (S3 + CDN) from structured metadata (SQL/NoSQL).',
      'Proposes pre-signed URLs or async image resizing into multiple resolutions.',
      'Identifies the Celebrity Problem when prompted on fan-out-on-write.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Proactively designs hybrid timelines, sharded viral counters, and O(1) story expiration with real capacity math.',
    bar: [
      'Details Hybrid Push/Pull thresholds, Redis ZSET sizing (~4 TB), and K-way Min-Heap merges.',
      'Solves viral post row-lock contention via N-sharded Redis counters and async DB flushes.',
      'Designs 24-hour Stories using day-partitioned table drops, Redis TTLs, and S3 lifecycle rules.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates Day-2 production failures: origin stampedes, tombstone/vacuum cliffs, cursor drift, and safety pipelines.',
    bar: [
      'Architects CDN Origin Shield + single-flight request collapsing and multi-region S3 replication.',
      'Handles inactive-user cache eviction, adaptive counter shard expansion, and perceptual-hash moderation.',
      'Articulates exact consistency boundaries (idempotent LikeEvent vs. eventual count vs. immediate block/unfollow).',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Instagram Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Read-to-Write Asymmetry:** State upfront that Instagram is `>100:1` read-heavy (~350k read QPS vs. ~3k upload QPS peak) and **55 PB over 5 years** of binary media — forcing media bytes out of the API/DB path via pre-signed S3 uploads and Edge CDNs.
2. **State the Two Skew Axes Immediately:** Call out **fan-out skew** (100M-follower celebrities) and **engagement skew** (10M likes/hour on one post) before drawing your first box.
3. **Define Consistency Boundaries:** Feed ordering and like counts are eventually consistent (`<200 ms` read SLA); user authentication, follow/block enforcement, and per-user `LikeEvent` deduplication must be strongly consistent/idempotent.
4. **Close With Day-2 Lifecycle & Safety:** Mention EXIF GPS stripping, async NSFW/perceptual-hash moderation before `READY`, and `O(1)` partition dropping for 24-hour Stories.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why not just use fan-out-on-write for everyone and add more Redis nodes for celebrities?"
* **Junior/Mid Answer:** *"We can shard Redis horizontally and queue celebrity fan-outs in Kafka so nothing crashes."*
* **Principal Rebuttal:** *"Adding Redis nodes doesn't cure **write amplification and wasted RAM**. One post from a 100M-follower celebrity triggers 100M `ZADD` operations, backing up Kafka lag for standard users for minutes and burning terabytes of memory on dormant accounts. Hybrid Push/Pull caps fan-out work at the 25k-follower threshold and merges celebrity posts on read via a tiny K-way Min-Heap."*

#### Trap 2: "To keep like counts exact, why not wrap `INSERT INTO like_events` and `UPDATE photos SET like_count = like_count + 1` in one ACID transaction?"
* **Junior/Mid Answer:** *"Keeping both in one SQL transaction guarantees the counter never drifts from the like table."*
* **Principal Rebuttal:** *"At 2,500–10,000 likes/sec on a viral post, every transaction acquires an exclusive row lock on the exact same `photos` row. Threads queue behind that single lock, connection pools saturate in milliseconds, and the entire database locks up. Instead, persist `(photo_id, user_id)` idempotently in `LikeEvent`, increment one of `N` sharded Redis counters (`INCR photo:{id}:likes:{shard}`), and flush batched deltas asynchronously every 30 seconds."*

#### Trap 3: "For 24-hour Stories, we can run a background worker every minute deleting rows where `expires_at < NOW()`."
* **Junior/Mid Answer:** *"An indexed `DELETE` batch job keeps the stories table small and clean."*
* **Principal Rebuttal:** *"Continuous `DELETE` sweeps over 100M+ daily stories trigger massive WAL write amplification, Postgres autovacuum wraparound pressure (or Cassandra tombstone storms that slow reads to a crawl). Partition the `stories` table by day (or 6-hour windows) and execute `DROP TABLE` / `DETACH PARTITION` for `O(1)` zero-I/O expiration, paired with S3 object lifecycle rules."*

#### Trap 4: "How do we paginate the feed reliably using SQL `LIMIT 20 OFFSET 20`?"
* **Junior/Mid Answer:** *"Track the page number on the client and pass `OFFSET` to fetch the next 20 photos."*
* **Principal Rebuttal:** *"Live social feeds mutate continuously. If 4 new posts are fanned out while a user reads page 1, `OFFSET 20` skips or duplicates 4 items on page 2, and deep offsets degrade to `O(N)` scans. Always use **opaque cursor pagination** keyed by `(timestamp, photoId)` against Redis `ZREVRANGEBYSCORE` and celebrity outboxes."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Photo upload path** | "POST the image to the backend server and save it to S3." | "Issue **pre-signed S3 URLs** straight from client to Raw S3; strip EXIF GPS + transcode WebP/AVIF & 20B LQIP asynchronously via Kafka." |
| **Feed generation** | "Use fan-out-on-write with Redis for fast reads." | "**Hybrid Push/Pull** (`25k` threshold), 30-day LRU eviction (~4 TB RAM), K-way Min-Heap merge, and opaque `(ts, photoId)` cursor pagination." |
| **Viral post likes** | "Update `like_count` in the database or cache it in Redis." | "Idempotent `LikeEvent` deduplication + **dynamically sharded Redis counters** (`N=10..64`) + `MGET` aggregation + 30s batched DB flush." |
| **24-hour Stories** | "Run a cron job to delete expired rows every minute." | "**Day-partitioned `DROP TABLE`** (`O(1)` zero vacuum/tombstone I/O) + Redis `EXPIRE 86400` + S3 tag lifecycle deletion." |
| **CDN outage / stampede** | "Put Cloudflare in front of S3." | "Multi-tier **CDN Origin Shield** with **single-flight request collapsing** so 50k simultaneous POP misses coalesce into 1 S3 read." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Large Blobs & Media Delivery](/technical-knowledge/system-design/large-blobs)
- [Handling Contention & Hot Keys](/technical-knowledge/system-design/handling-contention)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [System Design Knowledge Base](/system-design)
