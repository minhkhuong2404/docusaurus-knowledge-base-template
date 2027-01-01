---
id: bitly
title: Design a URL Shortener Like Bitly
sidebar_label: 1. Bitly (URL Shortener)
description: Staff-level system design breakdown for a globally distributed URL shortener service handling 100K+ QPS with collision-free Base62 IDs, multi-tier caching, and edge redirects.
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# URL Shortener (Bitly)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Easy"
  patterns={[{ label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' }]}
  companies={['Amazon', 'Microsoft', 'Google', 'Meta', 'Cloudflare']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a URL Shortener like Bitly?]
A URL shortener transforms arbitrarily long, parameter-heavy URLs into compact, shareable aliases (for example, `https://bit.ly/3xY7k9`). When a user clicks or curls the short link, the service resolves the alias in milliseconds and issues an HTTP redirect to the original destination while enforcing optional expiration policies.
:::

### Functional Requirements

**Core Requirements**
1. **Shorten URL:** Accept a valid long URL and return a unique shortened URL, with optional support for a user-chosen `custom_alias` and an `expiration_date` (TTL).
2. **Redirection:** Resolve a short code and redirect the caller to the original long URL (or return `410 Gone` if expired and `404 Not Found` if unknown).

**Below the Line (Out of Scope)**
- User authentication, workspace permissions, and paid account tiers
- Real-time click analytics dashboards (per-country breakdowns, referrers, time-series charts)
- Link destination editing UIs and QR-code generation

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers drive a Bitly-scale URL shortener?"
  hint="Think about read-to-write asymmetry, uniqueness invariants, tail latency, availability trade-offs (AP vs. CP), and 5-year storage footprint."
>
  <ul>
    <li><strong>Extreme read asymmetry:</strong> Roughly 100:1 to 1,000:1 read-to-write ratio — ~1B total URLs across 100M DAU (~100k new URLs/day ≈ ~1–40 writes/sec avg, vs. ~500M+ redirects/day ≈ ~5,800 avg RPS and <strong>100k–600k peak RPS</strong> during viral bursts).</li>
    <li><strong>Sub-100 ms redirect latency:</strong> End-to-end redirect resolution must complete in <code>&lt;100 ms</code> (<code>&lt;15 ms</code> p99 server-side via Redis, <code>&lt;5 ms</code> at CDN edge PoPs).</li>
    <li><strong>Strict uniqueness:</strong> Two distinct long URLs must never silently collide or overwrite an existing short code.</li>
    <li><strong>High availability (AP &gt; CP):</strong> Redirects require <code>99.99%</code>–<code>99.999%</code> availability; brief propagation delay on newly minted links is tolerable, whereas failed redirects are not.</li>
    <li><strong>Modest storage footprint:</strong> ~500–600 bytes per URL record means 1B links occupy only <strong>~500 GB</strong> (and ~3.6 TB at 6B links over 5 years).</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Active corpus & users:** **1B+ shortened URLs** (growing up to **6B URLs over 5 years** at 100M new links/month) serving **100M Daily Active Users (DAU)**.
- **Write throughput:** ~100k new URLs/day (~1.2 writes/sec average) up to ~40 writes/sec sustained and **~1,000 writes/sec peak**.
- **Read throughput (100:1 to 1,000:1 Read:Write):** ~500M redirects/day (&rarr; **~5,787 avg RPS**) with a 100x viral burst ceiling of **100k–600k peak RPS** (up to ~8.64B daily redirects at sustained 100k QPS).
- **Database storage:** `short_code` (7–10 B) + `long_url` (~500 B avg) + timestamps/owner ID/flags ≈ **500–600 bytes/record**. At 1B URLs that is **~500–600 GB** (fitting on a single modern PostgreSQL primary); at 6B URLs over 5 years it is **~3.6 TB**.
- **Cache sizing (80/20 rule):** Caching the hottest 20% of active daily URLs fits comfortably in **100 GB–1 TB of Redis RAM** across a sharded cluster, absorbing 90%+ of read traffic before it ever touches disk.

**Core Requirements**
1. **Guaranteed Short-Code Uniqueness:** Zero silent collisions between generated codes and complete isolation from user-supplied custom aliases.
2. **Low-Latency Redirects:** Resolve redirects in **`&lt;100 ms` end-to-end** (`&lt;15 ms` p99 at origin cache, `&lt;5 ms` at CDN edge).
3. **High Availability (`99.99%`–`99.999%`, AP over CP):** Keep redirects online through regional degradations and downstream analytics hiccups.
4. **Durability & Strict Expiration:** Persist active mappings durably and stop serving expired links (`410 Gone`) promptly at `expiration_date`.

**Below the Line (Out of Scope)**
- Strong real-time consistency for click-counting dashboards
- Automated ML phishing classification and malicious URL sandboxing pipelines

---

## 2. The Set Up

### Planning the Approach

A URL shortener is an archetype of **read-heavy key-value infrastructure**. Unlike complex relational workflows, almost all architectural leverage comes from two decisions:
1. **Write-path ID generation:** How to mint short, URL-safe, collision-free aliases without turning the database into a synchronization bottleneck.
2. **Read-path latency layering:** How to serve hundreds of thousands of point lookups per second out of memory and edge PoPs while keeping expiration accurate and database disks quiet.

### System Interface & API Contracts

```http
# 1. Create a short URL (Client -> Write Service)
POST /api/v1/urls
Content-Type: application/json
Idempotency-Key: 7b3e2a10-8021-4a56-b088-299cb84f679e

{
  "long_url": "https://antigravity.google.com/deepmind/advanced-agentic-coding",
  "custom_alias": "deepmind-code",
  "expiration_date": "2028-09-22T22:00:00Z"
}
```

Example creation response (`201 Created`):

```json
{
  "short_code": "deepmind-code",
  "short_url": "https://bit.ly/deepmind-code",
  "long_url": "https://antigravity.google.com/deepmind/advanced-agentic-coding",
  "expires_at": "2028-09-22T22:00:00Z"
}
```

```http
# 2. Resolve and redirect (User Browser -> CDN Edge / Read Service)
GET /{short_code}

# Active link response:
# HTTP/1.1 302 Found
# Location: https://antigravity.google.com/deepmind/advanced-agentic-coding
# Cache-Control: private, max-age=90
#
# Expired link response: HTTP/1.1 410 Gone
# Missing link response: HTTP/1.1 404 Not Found
```

### Data Flow & Core Entities

1. **Validate & Shorten:** Write Service validates `long_url` syntax/scheme, checks optional `custom_alias` availability, mints a collision-free `short_code`, persists the record, and optionally warms the cache.
2. **Resolve at Edge / Cache:** Read Service (or CDN Edge Worker) checks the local edge cache and Redis Cluster for `short_code`, returning `404` early if rejected by a Bloom filter or negative-cache entry.
3. **Check Expiry & Redirect:** If `now > expires_at`, the service returns `410 Gone` and evicts/deletes the mapping; otherwise it returns `302 Found` with the `Location` header.
4. **Emit Async Telemetry (Optional):** Read Service fires a non-blocking click event to Kafka without awaiting acknowledgment on the redirect thread.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `ShortUrl` | `short_code` (PK), `long_url`, `is_custom`, `user_id` (nullable), `created_at`, `expires_at` | PostgreSQL / DynamoDB | Authoritative mapping keyed by `short_code` for `O(1)` / `O(log n)` lookups |
| `User` | `user_id` (PK), `email`, `plan_tier`, `created_at` | PostgreSQL | Optional owner metadata for custom alias quotas & ownership |
| `UrlCacheEntry` | `short_code` &rarr; `{ long_url, expires_at }` | Redis Cluster / Edge KV | Sub-millisecond in-memory hot-key serving with TTL bounded by `expires_at` |

---

## 3. High-Level Design

Build the architecture directly around the two core Functional Requirements, evolving each path from naive approaches to production-grade tiers.

### 1) Users Can Submit a Long URL and Receive a Shortened URL

The Write Service receives `POST /api/v1/urls`, canonicalizes and validates the `long_url` (rejecting non-HTTP/HTTPS schemes or malformed hosts), and persists a unique `short_code`. If the caller supplies a `custom_alias`, it must be isolated from auto-generated codes (for example, by enforcing a prefix/namespace rule or a distinct character/length policy plus a database `UNIQUE` constraint).

How should the Write Service generate `short_code`?

<SolutionTierAccordion
  tier="bad"
  title="Truncated Long-URL Prefix or Unchecked Random Strings"
  summary="Slice the first N characters of the URL or generate random characters without collision control."
>
  <p><strong>Approach:</strong> Take the first 7–8 characters of the long URL (after stripping <code>https://</code>) or pick 7 random alphanumeric characters and insert directly.</p>
  <p><strong>Challenges:</strong> Millions of links share identical prefixes (<code>docs.google.com/...</code>, <code>github.com/...</code>), causing instant collisions. Unchecked random strings hit birthday-paradox collisions well before 1B records, silently overwriting existing users' links or failing inserts unpredictably.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Canonicalized Cryptographic Hash (SHA-256 + Salt) -&gt; Base62 with Bounded Retries"
  summary="Hash the URL, encode in URL-safe Base62, truncate to 8 chars, and enforce a DB UNIQUE constraint."
>
  <p><strong>Approach:</strong> Canonicalize the URL, compute <code>SHA-256(long_url + salt)</code> (or <code>HMAC-SHA256</code> when non-deterministic per-request aliases are desired), encode the digest into <strong>Base62</strong> (<code>[0-9a-zA-Z]</code> — deliberately avoiding Base64's URL-hostile <code>+</code> and <code>/</code> characters), and take the first 8 characters (<code>62^8 ≈ 218 trillion</code> combinations). Attempt <code>INSERT</code> against a <code>UNIQUE</code> index; on a rare collision, append a counter/salt and retry up to 3–5 times.</p>
  <p><strong>Challenges:</strong> Completely stateless (no counter coordinator needed), but every write still pays a round-trip uniqueness check against the primary database and carries non-zero retry tail latency under high concurrency.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Distributed Counter / Range-Based Key Generation Service (KGS) + Base62"
  summary="Allocate disjoint 64-bit integer blocks to stateless writers, obfuscate via XOR, and Base62-encode with zero collisions."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Maintain a monotonically increasing 64-bit counter (via Redis <code>INCRBY</code> batching or ZooKeeper/etcd range leases). Each Write Service instance reserves a local block (e.g., 1,000 IDs at a time) in an in-memory <code>AtomicLong</code>, applies a reversible bitwise XOR or Feistel permutation to prevent sequential enumeration, and converts the integer to <strong>Base62</strong> (<code>62^6 ≈ 56.8B</code> fits 1B URLs easily; <code>62^7 ≈ 3.52T</code> covers decades of growth).</p>
  <p><strong>Challenges:</strong> Introduces coordination state for range leases, and crashing workers discard the unused remainder of their local block — an acceptable trade-off given a 3.52-trillion 7-character keyspace.</p>
</SolutionTierAccordion>

### 2) Users Can Access the Original URL via the Shortened URL

The Read Service accepts `GET /{short_code}`, verifies the mapping exists and is not past `expires_at`, and issues an HTTP redirect. Choosing the right **status code** and **caching hierarchy** determines both correctness and tail latency.

<SolutionTierAccordion
  tier="bad"
  title="Unindexed Database Scan or HTTP 301 Permanent Redirect"
  summary="Query without a primary B+Tree index or let browsers permanently cache redirects via HTTP 301."
>
  <p><strong>Approach:</strong> Store mappings in an unindexed column or return <code>HTTP 301 Moved Permanently</code> so browsers cache the destination indefinitely.</p>
  <p><strong>Challenges:</strong> Unindexed scans collapse immediately as the table grows toward 1B rows. Meanwhile, <code>HTTP 301</code> causes client browsers to bypass your servers permanently on repeat visits — breaking link expiration enforcement, destination updates, and future click analytics.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Primary-Key B+Tree Indexed Database + HTTP 302 Found"
  summary="Split stateless Read and Write services, index short_code as the primary key, and return 302 Found."
>
  <p><strong>Approach:</strong> Make <code>short_code</code> the primary key (B+Tree index, <code>O(log n)</code> lookup) and scale stateless Read Service pods separately from Write Service pods. Return <strong>HTTP 302 Found</strong> (or <code>410 Gone</code> if expired) so every redirect remains under server control.</p>
  <p><strong>Challenges:</strong> Even with a B+Tree index, disk-backed SSD databases deliver roughly ~0.1–1 ms random reads and ~50k–100k IOPS per node — saturating connection pools and CPU long before 600k peak RPS.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Multi-Tier Read-Through Cache (Redis Cluster) + CDN Edge Redirects (HTTP 302)"
  summary="Serve 90%+ of reads from Redis RAM (~100 ns lookup) and offload viral hot links to CDN edge workers."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Place a sharded <strong>Redis Cluster</strong> (LRU eviction, cache TTL <code>&lt;=</code> remaining URL <code>expires_at</code>) in front of the database using a read-through pattern, backed by a compact <strong>Bloom filter</strong> + short null-cache to block non-existent key scans. For global sub-5 ms redirects, replicate hot mappings to <strong>CDN Edge Workers</strong> (Cloudflare Workers / Lambda@Edge) while still returning <code>HTTP 302 Found</code> (with <code>Cache-Control: private, max-age=90</code> or edge-side telemetry beacons).</p>
  <p><strong>Challenges:</strong> Requires careful cache-TTL alignment with link expiration and active edge purge on abusive-link takedowns.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="url-shortener" title="Bitly Distributed URL Shortener Topology" />

<PatternCallout
  pattern="Scaling Reads"
  href="/technical-knowledge/system-design/scaling-reads"
  summary="With a 100:1 to 1,000:1 read-to-write ratio, every architectural layer — read/write service separation, B+Tree primary key indexing, sharded Redis read-through caching, Bloom-filter penetration guards, and CDN edge workers — exists to keep 600k peak RPS off database disks."
/>

---

## 4. Potential Deep Dives

### 1) Ensuring Collision-Free, Non-Enumerable Short Codes

Compare the two viable production schemes side-by-side:

| Approach | Mechanics | Collision Risk | Trade-Offs |
| :--- | :--- | :--- | :--- |
| **Canonicalized SHA-256 + Salt &rarr; Base62** | Hash URL + salt &rarr; Base62 &rarr; slice first 8 chars (`62^8 ≈ 218T`) | **Low (~0 with DB `UNIQUE` + 3–5 retries)** | Stateless; pays DB uniqueness check + rare retry on write |
| **Batched Counter / KGS &rarr; Base62** | Reserve `[start, end]` integer block &rarr; XOR obfuscate &rarr; Base62 | **Zero** | Eliminates DB retries; requires counter lease coordination & drops unused block on pod crash |

To stop competitors or scrapers from estimating link creation velocity or crawling sequential IDs (`bit.ly/1`, `bit.ly/2`, `bit.ly/3`), pass the monotonic ID through a reversible 42-bit XOR/Feistel permutation before Base62 encoding, and isolate `custom_alias` entries cleanly:
- **Namespace separation:** Auto-generated Base62 codes use an exact fixed length (e.g., 7 chars matching `[0-9a-zA-Z]{7}`), while custom aliases require hyphens, underscores, or lengths `!= 7` — or both share a `short_code` `UNIQUE` constraint checked before creation.

```java
// Production-grade Base62 Encoder with reversible XOR obfuscation (Java 21)
public final class ShortCodeCodec {
    private static final String ALPHABET =
            "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final int BASE = ALPHABET.length(); // 62
    private static final long OBFUSCATION_MASK = 0x2A9F_5C3D_1E7BL; // 42-bit secret mask

    public static String encode(long sequentialId) {
        if (sequentialId <= 0) {
            throw new IllegalArgumentException("sequentialId must be positive");
        }
        long scrambled = sequentialId ^ OBFUSCATION_MASK;
        char[] buf = new char[11];
        int idx = buf.length;
        while (scrambled > 0) {
            buf[--idx] = ALPHABET.charAt((int) (scrambled % BASE));
            scrambled /= BASE;
        }
        return new String(buf, idx, buf.length - idx);
    }
}
```

### 2) Fast Redirects: SSD IOPS Ceilings, Redis Memory Physics & Cache Penetration

Understanding the physical latency tiers explains why a primary-key B+Tree index alone is necessary but insufficient at 600k peak RPS:
- **Disk-backed SSD DB:** Random page reads cost **~0.1–1 ms** (`~100k IOPS` ceiling per high-end NVMe volume) plus B+Tree traversal and SQL connection-pool contention.
- **In-memory Redis / Memcached:** Hash-table lookups execute in **`~100 ns`** in RAM and sustain **100k+ RPS per single-threaded Redis shard** (`&lt;1 ms` intra-AZ network RTT).
- **CDN Edge Workers:** Terminating TLS and serving cached `302` responses at global PoPs drops user-perceived latency to **`&lt;5 ms`** while shielding origin clusters from viral celebrity spikes.

Two failure modes must be hardened on the read path:
1. **Stale Redirects After Expiration:** Never insert a Redis or CDN entry with a flat 24-hour TTL when the link expires in 3 minutes. Always compute `cacheTtl = min(defaultCacheTtl, expiresAt - now)` so expired links drop out of cache on schedule, and verify `now > entry.expiresAt` before issuing `302 Found`.
2. **Cache Penetration Attacks:** Malicious traffic requesting millions of non-existent codes (`GET /zzz9999`) misses Redis every time and hammers the database. Put a compact **Bloom filter** (or Cuckoo filter) in the Read Service / Edge layer and cache negative lookups (`short_code -> NOT_FOUND`) in Redis with a short **60-second TTL** to absorb bursts safely.

### 3) Scaling to 1B+ URLs, 100M DAU & Multi-Region Writes

- **Database Sizing Reality Check:** At ~500 bytes/row, **1B URLs = ~500 GB**, which actually fits on a single well-provisioned PostgreSQL primary (handling 1–40 writes/sec effortlessly) with asynchronous read replicas for durability and backups. As traffic grows toward **6B URLs (~3.6 TB)**, shard by `hash(short_code)` using **Consistent Hashing** (or DynamoDB partitioned on `short_code`) so every redirect routes to exactly **one** shard with zero scatter-gather.
- **Counter Batching (Scaling KGS):** Calling Redis `INCR` on every write creates a network hop and hot key. Instead, each Write Service pod calls `INCRBY url_counter 1000` once per thousand URLs and serves IDs from a local `AtomicLong` in memory (`0` network latency). A pod crash drops at most 999 IDs, which is negligible in a `62^7` (`3.52T`) space.
- **Redis Failover & Multi-Region Disjoint Ranges:** Use **Redis Sentinel / Cluster** with synchronous-enough persistence or a **failover epoch bump** (jumping the counter forward by e.g. `+1,000,000` on promotion) so an asynchronously replicated standby never re-issues an already allocated block. For **active-active multi-region writes** without cross-ocean Raft/Paxos latency, assign **disjoint counter ranges per region** (e.g., `us-east`: `[0, 1B)`, `eu-west`: `[1B, 2B)`, `ap-southeast`: `[2B, 3B)` — or encode a 3-bit `regionId` prefix directly into the 64-bit ID).

### 4) Link Expiration, Storage Reclamation & Abuse Mitigation

- **Lazy Read Check + Async Sweeper:** Always validate `expires_at` lazily on `GET /{short_code}` so expired links immediately return `410 Gone` regardless of background job lag. Reclaim disk space asynchronously via **time-partitioned table drops** (PostgreSQL monthly partitions), **native DynamoDB TTL**, or low-priority batch deletes during off-peak hours.
- **Malicious Link Takedowns:** Integrate asynchronous URL reputation checks (e.g., Google Safe Browsing API) on link creation and enforce IP/tenant token-bucket rate limiting at the API Gateway. Because we chose **HTTP 302**, flagging a phishing link lets us invalidate Redis + purge CDN PoPs immediately, shutting down the redirect globally within seconds.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Delivers a working shortening and redirect design and covers core mechanisms with light prompting.',
    bar: [
      'Designs a clean HLD covering POST /urls and GET /{short_code}.',
      'Recognizes the uniqueness invariant and proposes at least one valid scheme (hash or counter + Base62).',
      'Explains HTTP 302 over 301 and introduces B+Tree indexing and Redis caching when prompted.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives the architecture proactively, quantifying read-heavy scale and key engineering trade-offs.',
    bar: [
      'Compares salted SHA-256 + Base62 retries vs. batched counter/KGS cleanly.',
      'Justifies Read/Write service separation, Redis TTL alignment with expiration, and Bloom-filter penetration defense.',
      'Addresses storage math (~500 GB for 1B URLs), consistent-hash sharding on short_code, and Redis counter batching.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates multi-region, failover, security, and operational lifecycle edge cases without interviewer cues.',
    bar: [
      'Designs disjoint per-region counter ranges for active-active writes and failover epoch bumps to prevent duplicate blocks.',
      'Explains reversible XOR/Feistel permutation to defeat enumeration and namespace isolation for custom aliases.',
      'Evaluates CDN Edge Workers vs. origin Redis trade-offs, lazy + batch TTL reclamation, and instant 302 phishing takedowns.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace URL Shortener (Bitly) Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on Read:Write Asymmetry & Availability (`AP > CP`):** Call out upfront that reads outnumber writes 100:1 to 1,000:1 (up to 600k peak RPS), so the redirect path must stay lock-free, memory/edge-first, and resilient (`99.99%`–`99.999%`) even if analytics or non-critical services degrade.
2. **Ground Storage vs. Compute Early:** Show the math immediately: 1B URLs at ~500 bytes/row is only **~500 GB** (3.6 TB at 6B URLs), meaning **storage capacity is not the bottleneck — point-lookup IOPS and tail latency (`&lt;15 ms` p99) are**.
3. **Separate Alias Uniqueness from Redirect Serving:** Frame ID generation (stateless SHA-256+Base62 retry vs. zero-collision batched counter/KGS) independently from read scaling (Redis + Bloom filter + CDN edge).
4. **Close With Day-2 Lifecycle:** Mention `expires_at` alignment in caches, lazy `410 Gone` checks, custom alias namespace isolation, and instant malicious-link takedowns.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Should we return HTTP 301 Permanent Redirect so browsers cache it and save our servers money?"
* **Junior/Mid Answer:** *"Yes! HTTP 301 is faster because browsers cache the redirect locally and cut backend traffic."*
* **Principal Rebuttal:** *"Returning `HTTP 301` permanently surrenders control of the link. Once a browser caches a 301, subsequent clicks never hit your edge or origin — breaking `expiration_date` enforcement, destination updates, malicious-link takedowns, and click analytics. Return **HTTP 302 Found** (optionally with a short `Cache-Control: private, max-age=90` if micro-burst smoothing outweighs exact short-window counting)."*

#### Trap 2: "Just take the first 7 characters of MD5(long_url) in Base64 — fast and stateless!"
* **Junior/Mid Answer:** *"Yes, hashing the URL and taking the first 7 characters guarantees deterministic short links with no database counter."*
* **Principal Rebuttal:** *"Two production bugs lurk here: first, **Base64 includes `+` and `/`**, which corrupt URL paths unless you switch to **Base62** (`[0-9a-zA-Z]`); second, truncating a digest to 7 characters hits birthday-paradox collisions well before billions of rows. You must pair canonicalized `SHA-256` (+ salt) with a DB `UNIQUE` constraint and bounded retries — or use a **batched KGS counter** for zero collisions."*

#### Trap 3: "A sequential Redis `INCR` counter is clean — why bother with anything else?"
* **Junior/Mid Answer:** *"Redis `INCR` is atomic and converts cleanly to Base62, so it solves uniqueness completely."*
* **Principal Rebuttal:** *"Raw sequential Base62 IDs (`bit.ly/1`, `bit.ly/2`) leak business metrics (daily link volume) and let scrapers enumerate every link in order. Furthermore, a single Redis `INCR` adds a cross-AZ hop per write and risks duplicate ranges during async failover. Fix all three by **XOR-scrambling** the ID before Base62 encoding, **batching 1,000-ID blocks** into local `AtomicLong` memory, bumping the counter on failover, and assigning **disjoint counter ranges per region**."*

#### Trap 4: "What if an attacker floods `GET /nonexistent123` with random codes that miss Redis?"
* **Junior/Mid Answer:** *"Redis has LRU eviction, so misses just fall back to the database index safely."*
* **Principal Rebuttal:** *"That is classic **cache penetration**: millions of random 404 probes bypass Redis completely and saturate primary database connections and NVMe IOPS. Guard the read path with a **Bloom filter** in front of Redis (rejecting guaranteed non-existent codes in memory) and cache negative lookups (`short_code -> null`) for **60 seconds**."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Redirect status code** | *"Use 301 to cache in the browser and save load."* | *"Use **302 Found** (`410 Gone` on expiry) so expiration, takedowns, and telemetry stay under server control."* |
| **Short-code generation** | *"Hash the URL with MD5 or use `AUTO_INCREMENT`."* | *"Compare **salted SHA-256 &rarr; Base62 + `UNIQUE` retry** vs. **batched KGS counter + reversible XOR permutation**."* |
| **Database scaling** | *"Immediately shard MySQL across 50 servers."* | *"1B rows (~500 GB) fits 1 primary initially; bottlenecks are **600k peak read RPS**, solved by Redis + Edge before sharding by `hash(short_code)`."* |
| **Cache expiration & misses** | *"Put everything in Redis with a 24-hour TTL."* | *"Bound cache TTL by `min(cacheTTL, expiresAt - now)`, check expiry lazily on read, and block 404 floods with a **Bloom filter + negative cache**."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [System Design Knowledge Base](/system-design)
