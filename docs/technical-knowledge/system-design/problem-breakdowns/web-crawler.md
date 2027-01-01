---
id: web-crawler
title: Design a Distributed Web Crawler Like Googlebot
sidebar_label: 14. Web Crawler
description: Staff-level system design breakdown for a massive-scale distributed web crawler covering Mercator politeness queues, SQS backoff retries, async DNS caching, deduplication, and 10B-page throughput.
tags: [system-design, problem-breakdowns, long-running-tasks, distributed-systems, sqs, redis, s3, crawler]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Design a Distributed Web Crawler Like Googlebot

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Managing Long Running Tasks', href: '/technical-knowledge/system-design/long-running-tasks' },
  ]}
  companies={['Atlassian', 'ZoomInfo', 'Meta', 'Monzo', 'Google']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Distributed Web Crawler?]
A distributed web crawler (such as Googlebot, Bingbot, or Common Crawl) systematically traverses the public web starting from seed URLs to discover, download, normalize, and extract page text for search indexing, analytics, and archival. At internet scale, the hard engineering challenge is not issuing HTTP GETs—it is coordinating billions of stateful URLs without crashing target origin servers, drowning in infinite spider traps, or losing frontier progress on node failures.
:::

### Functional Requirements

**Core Requirements**
1. **Crawl the Web from Seed URLs:** Starting from an initial seed list of authoritative URLs, continuously fetch HTML documents, extract outbound links, normalize them, and enqueue unvisited URLs back into the crawl frontier (with priority and freshness scheduling).
2. **Extract & Store Page Text:** Parse downloaded HTML payloads, strip markup/boilerplate to extract clean text, deduplicate identical or near-duplicate documents, and persist the extracted text in durable object storage for downstream consumers.

**Below the Line (Out of Scope)**
- Downstream LLM training pipelines, search ranking, and inverted index construction
- Crawling and storing non-text binary media (images, video streams, audio files)
- Executing client-side JavaScript for dynamic SPAs (noted as a modular extension)
- Authenticating into login-gated, CAPTCHA-protected, or paywalled pages

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope capacity numbers dominate a 10-billion-page Web Crawler?"
  hint="Think about total network bandwidth over a 5-day crawl window, per-domain politeness ceilings, fault-tolerant state recovery, and DNS latency."
>
  <ul>
    <li><strong>Target corpus &amp; SLA:</strong> Crawl <strong>10 Billion pages</strong> within <strong><code>&lt;5 days</code></strong> (~432,000 seconds &rarr; ~23,150 pages/sec average).</li>
    <li><strong>Bandwidth math:</strong> At ~2 MB average HTTP transfer payload (with ~30 KB compressed HTML/extracted text), 8 network-optimized crawlers on 200 Gbps NICs at 30% effective throughput fetch ~3,750 pages/sec each &rarr; ~30,000 pages/sec aggregate (~3.9 days total).</li>
    <li><strong>Politeness constraint:</strong> Cap origin pressure at <strong>1 req/sec per domain</strong> (and respect stricter <code>Crawl-delay</code> / <code>Disallow</code> rules in <code>robots.txt</code>).</li>
    <li><strong>Fault tolerance:</strong> Resume smoothly after fetcher or parser crashes without re-crawling completed pages or dropping in-flight URLs.</li>
    <li><strong>Trap &amp; duplicate immunity:</strong> Resist infinite calendar/session-ID loops and avoid storing redundant copies of mirrored pages.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Corpus size & deadline:** **10 Billion pages** crawled within **`&lt;5 days`** (~432,000 seconds).
- **Transfer & text sizing:** **2 MB** average total wire transfer per page (~30 KB compressed HTML/extracted text).
  - **10B pages × 30 KB** compressed extracted text ≈ **300 TB** per crawl cycle in object storage (scaling to ~7.8 PB over 5 years of multi-cycle archives at 260B page snapshots).
- **Throughput & fleet sizing:**
  - Required aggregate rate: `10,000,000,000 / 432,000s ≈ 23,150 pages/sec`.
  - Using network-optimized crawler nodes with **200 Gbps** NICs running at **30% effective bandwidth** (`60 Gbps = 7.5 GB/sec`): `7.5 GB/sec / 2 MB ≈ 3,750 pages/sec` per node.
  - A single node needs `~30.9 days`; **8 crawler nodes** deliver `30,000 pages/sec` aggregate and complete 10B pages in **`~3.9 days`** (leaving comfortable headroom inside the 5-day SLA).
- **URL metadata footprint:** 10B discovered URLs × ~128 bytes (hash, normalized URL, depth, timestamps) ≈ **1.28 TB** in Metadata DB.

**Core Requirements**
1. **Fault Tolerance & Checkpointed Resumability:** Recover cleanly from worker crashes or network blips without losing queue state or wasting days of crawl progress.
2. **Strict Politeness (`robots.txt` & Rate Caps):** Enforce domain-level `Disallow` paths, honor `Crawl-delay` directives, and cap global concurrency at **1 req/sec per domain** so origin servers are never DoS'd.
3. **High-Throughput Scale (`&lt;5 Days` for 10B Pages):** Eliminate blocking bottlenecks (especially synchronous OS DNS lookups and coupled HTML parsing) to keep NICs saturated across millions of distinct hosts.
4. **Deduplication & Spider-Trap Immunity:** Prevent infinite URL loops and avoid storing redundant HTML/text mirrors.

**Below the Line (Out of Scope)**
- Security hardening against hostile payload exploits beyond basic sandboxing
- Cloud egress/compute budget optimization
- Legal, copyright, or regional privacy/GDPR compliance workflows

---

## 2. The Set Up

### Planning the Approach

A distributed web crawler is fundamentally a **stateful, long-running I/O and data-processing pipeline** rather than a request-response CRUD app. Anchor the design conversation around:
1. The **inputs and outputs** (seed URLs in, durable extracted text in S3 out).
2. The **end-to-end crawl loop** separating URL scheduling, network fetching, and text/link extraction.
3. The **physical bottlenecks**—network bandwidth, per-domain politeness locks, DNS resolution latency, and queue failure recovery.

### System Interface & API Contracts

Because a crawler runs autonomously rather than serving external end-user RPCs, its primary interfaces are internal control/ingestion contracts and object storage outputs:

```http
# 1. Seed & priority recrawl ingestion (Control Plane -> Frontier Queue)
POST /v1/frontier/seeds
Content-Type: application/json

{
  "urls": ["https://en.wikipedia.org/wiki/Main_Page", "https://news.ycombinator.com/"],
  "priority": "HIGH",
  "maxDepth": 18
}
```

Example internal frontier message & S3 extracted text artifact contract:

```json
// Frontier Queue Message (SQS / Kafka)
{
  "url": "https://example.com/engineering/distributed-locks",
  "urlHash": "a94a8fe5ccb19ba61c4c0873d391e987982fbbd3",
  "domain": "example.com",
  "depth": 4,
  "priority": 1
}

// Persisted Metadata + S3 Output Pointer
{
  "urlHash": "a94a8fe5ccb19ba61c4c0873d391e987982fbbd3",
  "rawHtmlS3Uri": "s3://crawler-raw-html/2027/01/01/a94a8fe5.html.zst",
  "extractedTextS3Uri": "s3://crawler-clean-text/2027/01/01/a94a8fe5.txt.zst",
  "contentHash": "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1f",
  "httpStatus": 200
}
```

### Data Flow & Core Entities

1. **Pop & Guard:** A Fetcher dequeues a candidate URL from the Frontier Queue, checks URL-seen state and `depth`, and verifies `robots.txt` rules plus per-domain politeness locks.
2. **Resolve & Fetch:** The Fetcher resolves the hostname via an asynchronous local DNS cache and downloads the HTML over non-blocking HTTP/2 I/O.
3. **Stage Raw HTML:** The Fetcher streams raw compressed HTML to S3, updates Metadata DB, and emits a lightweight pointer to the **Further Processing Queue**.
4. **Extract & Enqueue:** Auto-scaling **Text & URL Extraction** workers read the HTML from S3, extract clean text into S3, run content-hash deduplication, normalize discovered `<a href>` links, and enqueue unseen URLs back into the Frontier.

| Entity | Key Columns / Fields | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `CrawlMetadata` | `url_hash` (PK), `original_url`, `domain`, `depth`, `http_status`, `content_hash`, `last_crawled_at`, `raw_s3_uri`, `text_s3_uri` | Sharded Postgres / DynamoDB | Tracks visited URLs, hop depth, content dedup index, and S3 artifact pointers |
| `DomainPolicy` | `domain` (PK), `disallow_rules`, `crawl_delay_sec`, `last_crawled_at`, `fetched_at` | Metadata DB + Redis Cache | Caches parsed `robots.txt` directives (24h TTL) and politeness state |
| `FrontierMessage` | `url`, `domain`, `priority`, `depth`, `enqueued_at` | SQS / Kafka | Durable work queue driving distributed fetchers across domains |
| `PageArtifact` | `raw_html_zst`, `clean_text_zst` | Amazon S3 / Object Store | Decouples multi-megabyte payloads from queues and enables lossless re-parsing |

---

## 3. High-Level Design

Build the architecture directly around the two Functional Requirements, evolving from naive single-node loops to a decoupled, fault-tolerant pipeline.

### 1) Crawl the Web Reliably from Seed URLs

<SolutionTierAccordion
  tier="bad"
  title="Single-Process Recursive Crawler with In-Memory Frontier"
  summary="One process maintains an in-memory visited Set and FIFO queue, crawling sequentially or with local threads."
>
  <p><strong>Approach:</strong> Start from seed URLs in an in-memory queue, fetch HTML over standard blocking HTTP clients, extract links, and loop recursively while checking an in-memory <code>HashSet</code>.</p>
  <p><strong>Challenges:</strong> A single node caps out well below the 23k+ pages/sec needed to finish 10B pages in 5 days; an OOM or kernel panic wipes the entire frontier and visited set; and naive BFS immediately hammers popular domains with hundreds of concurrent requests per second.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Distributed Frontier Queue + Stateless Fetchers with Local DNS & Politeness Guards"
  summary="Durable queue (SQS/Kafka) feeds 8 high-bandwidth fetcher nodes backed by Metadata DB, Redis locks, and local async DNS."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Externalize the URL Frontier into a durable distributed queue (<strong>SQS</strong> or <strong>Kafka</strong>) partitioned/scheduled across millions of domains. Stateless, network-optimized <strong>URL Fetchers</strong> hold thousands of concurrent asynchronous HTTP connections across distinct domains simultaneously. Before issuing each GET, the fetcher checks cached <code>robots.txt</code> rules, acquires a per-domain Redis politeness lock, and resolves the host IP via an in-memory async DNS cache.</p>
  <p><strong>Challenges:</strong> Must coordinate distributed per-domain rate limits without blocking worker threads on busy domains, and must decouple slow CPU-bound DOM parsing from fast I/O-bound fetching.</p>
</SolutionTierAccordion>

### 2) Extract & Store Page Text at 10-Billion-Page Scale

<SolutionTierAccordion
  tier="good"
  title="Monolithic Fetch + Parse Worker Pushing HTML Across Queues"
  summary="Fetcher downloads HTML, parses DOM inline on the same node, or passes raw HTML directly inside queue messages."
>
  <p><strong>Approach:</strong> Each crawler node fetches the 2 MB response, runs HTML parsing/text extraction in-process, and writes clean text to S3—or forwards raw HTML inside message broker payloads to downstream parsers.</p>
  <p><strong>Challenges:</strong> Coupling CPU-intensive DOM parsing with 200 Gbps network fetching wastes expensive network-optimized instances whenever complex HTML stalls CPU threads. Conversely, stuffing 2 MB HTML payloads into SQS (256 KB limit) or Kafka destroys broker throughput and memory buffers. Worse, if a parser bug corrupts extracted text, you must re-crawl billions of external pages.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Pipelined Two-Stage Architecture (URL Fetcher -> S3 -> Text & URL Extractor)"
  summary="Fetchers stream raw HTML to S3 and enqueue tiny metadata pointers for auto-scaling extraction workers."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Split the crawler into two independently scaled stages joined by S3 and a lightweight <strong>Further Processing Queue</strong>:</p>
  <ol>
    <li><strong>Stage 1 — URL Fetcher:</strong> Downloads raw HTML, streams it compressed to <strong>S3</strong>, writes the S3 pointer to Metadata DB, and publishes a <code>&lt;1 KB</code> reference message to the Further Processing Queue.</li>
    <li><strong>Stage 2 — Text &amp; URL Extraction Workers:</strong> Stateless auto-scaling compute (ECS Fargate / Kubernetes / Lambda) pulls pointers, reads raw HTML from S3, extracts clean text back to S3, computes content hashes for deduplication, normalizes outbound hyperlinks, and feeds unseen URLs back to the Frontier Queue.</li>
  </ol>
  <p><strong>Benefits:</strong> Network-heavy fetchers scale purely on NIC bandwidth, CPU-heavy parsers scale independently on queue depth, queues stay sub-kilobyte, and parser updates can re-process archived S3 HTML without touching external websites.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="crawler-frontier" title="Googlebot Distributed Web Crawler & Frontier Topology" />

<PatternCallout
  pattern="Managing Long Running Tasks"
  href="/technical-knowledge/system-design/long-running-tasks"
  summary="A 10-billion-page crawl takes days to complete. Decoupling I/O fetching from CPU parsing via durable queues, S3 intermediate staging, visibility-timeout retries, and persistent frontier metadata ensures any worker crash loses seconds of work—never days."
/>

---

## 4. Potential Deep Dives

### 1) Fault Tolerance, Pipelined Stages & Failed Fetch Retries

External web servers fail constantly—DNS timeouts, TCP resets, HTTP `503` bursts, and crawler spot-instance preemptions are normal operating conditions across 10B requests. Beyond splitting Fetchers from Extractors via S3, we need deterministic retry mechanics for failed fetches:

<SolutionTierAccordion
  tier="bad"
  title="In-Memory Retry Timers on the Fetcher Node"
  summary="Sleep or schedule an in-process timer inside the crawler worker to retry failed URLs."
>
  <p><strong>Approach:</strong> Catch HTTP 5xx/timeout errors in the fetcher and push the URL onto a local in-memory delay heap.</p>
  <p><strong>Challenges:</strong> Ties up worker memory during long backoffs and <strong>permanently loses all pending retries</strong> whenever a container restarts, scales down, or OOMs.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Kafka Failed-URL Retry Topic with Custom Backoff Timestamps"
  summary="Publish failed URLs to a dedicated retry topic carrying nextRetryAt timestamps."
>
  <p><strong>Approach:</strong> Failed fetches emit events to a <code>crawl-retries</code> Kafka topic. Consumers inspect <code>nextRetryAt</code>, pause or re-enqueue early messages, and retry once the backoff elapses.</p>
  <p><strong>Challenges:</strong> Kafka partitions are strictly FIFO logs without native per-message delay timers; implementing variable exponential backoff requires maintaining multiple tiered delay topics (<code>retry-1m</code>, <code>retry-10m</code>, <code>retry-1h</code>) or pausing entire partitions—adding substantial operational complexity.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="SQS Visibility Timeout + Exponential Backoff + Dead Letter Queue"
  summary="Leverage native per-message visibility timeouts driven by ApproximateReceiveCount, routing persistent failures to a DLQ."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> When a fetcher pops a URL from SQS, the message becomes invisible for a short processing window. If the fetch fails with a transient <code>5xx</code> or socket timeout, the worker calls <code>ChangeMessageVisibility</code> with an exponential delay computed from SQS's built-in <code>ApproximateReceiveCount</code> (e.g., <code>min(3600, 10 * 2^attempt + jitter)</code> seconds) and exits without deleting the message.</p>
  <p><strong>Dead Letter Queue (DLQ):</strong> Configure a redrive policy with <code>maxReceiveCount = 5</code>. Permanently dead hosts or malformed endpoints automatically move to the DLQ after 5 attempts for offline inspection instead of poisoning live frontier throughput.</p>
</SolutionTierAccordion>

### 2) Politeness, `robots.txt` Enforcement & Mercator Frontier Queuing

Crawling 30,000 pages/sec globally while staying strictly under **1 req/sec per domain** requires isolating domain scheduling from global priority:

- **Mercator Two-Layer Frontier:**
  - **Front Priority Router:** Routes high-value domains (major news, Wikipedia, frequently updated feeds) into higher-priority queues so fresh pages aren't starved behind billions of low-value URLs.
  - **Back Politeness Router (Per-Host Isolation):** Maps each domain via consistent hashing to dedicated host-level FIFO queues (or virtual host slots). Workers pull across thousands of distinct domains concurrently while never hitting the same host twice inside its cooldown window.
- **`robots.txt` & `DomainPolicy` Caching:** Before crawling any new host, fetch `/robots.txt` once, parse `Disallow` path prefixes and `Crawl-delay` seconds, and persist them in Metadata DB + Redis (`24h` TTL). Respect `Crawl-delay` whenever it exceeds our default 1-second floor.
- **Distributed Atomic Lock & Non-Blocking Deferral:**
  - Before issuing `GET`, the fetcher runs an atomic Redis `SET lock:domain:{host} 1 EX {delay_sec} NX`.
  - **If `NX` fails (another fetcher hit this domain recently):** Do **not** `sleep()` on the worker thread! Immediately call SQS `ChangeMessageVisibility` to defer the message by `delay_sec + random_jitter` (preventing thundering-herd collisions) and move straight to the next domain's URL.
  - For bursty sub-second enforcement across crawler regions, pair the lock with a **Redis sliding-window rate limiter** enforcing the `1 req/sec/domain` global ceiling.

### 3) Scaling to 10 Billion Pages in Under 5 Days & DNS Optimization

Reaching **23,150–30,000 pages/sec** across **8 network-optimized crawlers** (`200 Gbps` NICs at 30% effective throughput = `3,750 pages/sec` per node &rarr; **~3.9 days** for 10B pages) fails immediately if any synchronous blocking sits on the fetch path:

- **Async Multiplexed I/O & Connection Pools:** Each crawler node runs an event-driven non-blocking I/O loop (epoll/io_uring, Go goroutines, or Netty/async HTTP) holding **thousands of open sockets across distinct domains** with strict 5-second connect/read timeouts and HTTP/2 connection reuse.
- **Eliminating the DNS Bottleneck:** Standard libc `gethostbyname()` / `getaddrinfo()` calls block OS threads and take **50–100 ms** per lookup—at 30,000 req/s that would saturate resolvers and stall workers.
  - Embed an **in-memory local DNS cache** inside each crawler node respecting record TTLs (dropping lookup latency to **`&lt;0.1 ms`**).
  - Configure the async DNS resolver to **round-robin across multiple upstream recursive DNS providers** (local Unbound cluster, Cloudflare `1.1.1.1`, Google `8.8.8.8`, Quad9) so no single provider rate-limits our resolver fleet.
- **`HEAD` Size Guardrails:** Before downloading suspiciously large endpoints (e.g., ISO images or uncompressed logs disguised with `.html` links), inspect `Content-Length` (or issue `HEAD` / stream-abort at `10 MB`) to skip payloads exceeding **10 MB** so single files cannot monopolize NIC bandwidth.
- **Priority Recrawls & `URL Scheduler`:** A background `URL Scheduler` periodically scans `CrawlMetadata.last_crawled_at` and pushes stale high-change-rate pages into high-priority SQS queues (or dedicated high-priority Kafka topics) without blocking discovery of newly linked pages.

### 4) URL Normalization, Content Deduplication & Spider-Trap Defense

Up to 30–50% of discovered links point to duplicate representations of the exact same page or infinite generated traps:

- **URL Normalization & Seen Filter:** Before hitting Metadata DB or Frontier Queues, normalize every extracted link: lowercase scheme and host, strip default ports (`:80`, `:443`), drop URL fragments (`#comments`), resolve relative paths (`/docs/../about` &rarr; `/about`), and strip known tracking query strings (`utm_source`, `fbclid`, `sessionid`).
- **Content-Level Deduplication (`content_hash`):** Two distinct URLs (e.g., syndicated news articles or `http://` vs `https://` mirrors) frequently return identical text.

<SolutionTierAccordion
  tier="good"
  title="RedisBloom (BF.ADD / BF.EXISTS) + 64-Bit SimHash"
  summary="Probabilistic in-memory Bloom filter for O(1) duplicate checks paired with SimHash Hamming distance for near-duplicates."
>
  <p><strong>Approach:</strong> Maintain a distributed RedisBloom filter (<code>BF.ADD</code> / <code>BF.EXISTS</code>) for ultra-fast O(1) RAM checks of seen URLs/hashes, and compute a 64-bit <strong>SimHash</strong> over token weights so near-identical syndicated pages (differing only by headers/ads) match within a Hamming distance of <code>&le;3</code> bits.</p>
  <p><strong>Trade-off:</strong> Bloom filters carry a non-zero false-positive rate (dropping a small fraction of genuinely unique pages if not backed by a secondary DB check) and add another stateful cluster to size, shard, and persist for 10B keys (~12–15 GB RAM at 1% FP rate).</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Indexed content_hash Column in Sharded Metadata DB (with Optional SimHash)"
  summary="Deterministic exact deduplication using a secondary index on content_hash alongside existing URL metadata."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Since we already maintain a sharded Metadata DB (keyed by <code>url_hash</code>) to track crawl status, depth, and S3 pointers, compute a cryptographic SHA-256 <code>content_hash</code> of the extracted text and query an indexed <code>content_hash</code> lookup before writing redundant text blobs to S3.</p>
  <p><strong>Why it wins in practice:</strong> Modern distributed databases handle 10B-row hash indexes cleanly with zero false positives, avoiding the operational overhead of operating a separate RedisBloom cluster—while still allowing an optional 64-bit SimHash column if downstream search requires near-duplicate clustering.</p>
</SolutionTierAccordion>

- **Spider Trap & Cyclic Loop Mitigation:**
  - **Hop Depth Tracking (`depth`):** Record each URL's hop distance from its seed URL in `CrawlMetadata`. Increment `depth + 1` for newly extracted child links and **drop links exceeding `max_depth` (15–20 hops)**—instantly terminating infinite `/calendar/2027/01/...` and `/dir/dir/dir/...` traps.
  - **URL Length & Parameter Caps:** Reject URLs longer than **512 characters** or containing repeating path segments.
  - **Per-Domain Page Budget:** Cap daily pages crawled per hostname (e.g., 50k/day unless explicitly allowlisted as Wikipedia/GitHub) and dynamically back off when origin servers emit `429 Too Many Requests` or rising p99 latency.

### 5) Extending for Dynamic JS Pages & Production Observability

- **Selective Headless Rendering (Puppeteer / Playwright Pool):** Most static content parses cleanly from raw HTML, saving massive CPU. When a domain is flagged as a client-rendered SPA (empty body shell + React/Next hydration bundle), route only those URLs to a separate, tightly quota-capped **Headless Chromium Pool** rather than slowing down the main 30k/sec HTTP fetcher fleet.
- **Day-2 Observability (Datadog / Prometheus):** Alert on Frontier Queue age/depth, `ChangeMessageVisibility` deferral ratio (detects hot-domain congestion), DNS resolution p99 (`&gt;5 ms` indicates cache miss storm or upstream throttling), S3 egress/put error rates, and per-domain `429`/`503` spikes.

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers the core crawl loop, basic HLD components, and recognizes politeness and scale constraints.',
    bar: [
      'Walks through the end-to-end data flow (Frontier -> Fetch -> Parse -> S3 -> Enqueue).',
      'Explains robots.txt enforcement and basic per-domain rate limiting.',
      'Provides rough storage/bandwidth math and identifies URL deduplication needs.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives a decoupled pipeline design and systematically solves politeness, retries, and 5-day scale math.',
    bar: [
      'Separates I/O-bound Fetchers from CPU-bound Text/URL Extractors via S3 + queues.',
      'Designs atomic Redis politeness locks + non-blocking SQS visibility-timeout deferrals and DLQ retries.',
      'Quantifies 10B-page / under-5-day throughput math (8x 200 Gbps nodes) and solves DNS caching bottlenecks.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anticipates operational traps before prompted and weighs pragmatic simplicity against over-engineering.',
    bar: [
      'Deep dives >=3 areas (pipelining, async DNS + multi-provider rotation, exact DB dedup vs. Bloom trade-offs, trap depth caps).',
      'Identifies non-obvious bottlenecks: head-of-line blocking on hot domains, thundering-herd retries, and >10 MB payload guards.',
      'Balances pragmatic choices (indexed content_hash vs. separate RedisBloom; selective Puppeteer pool for SPAs; telemetry/SLOs).',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Web Crawler Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Long-Running Pipeline Invariant:** This is a multi-day stateful workflow over an adversarial, unreliable external internet—never lose frontier state on worker crashes, and never put 2 MB HTML payloads on message queues.
2. **Prove the 5-Day Scale Math Upfront:** `10B pages / 5 days ≈ 23.1k pages/sec`. At 2 MB average transfer, 8 network-optimized nodes (`200 Gbps` NICs @ 30% utilization = `3,750 pages/sec` each) complete the crawl in `~3.9 days`.
3. **Protect the Origin First (Politeness):** Treat **1 req/sec per domain** and `robots.txt` as hard safety invariants—using non-blocking Redis locks + queue deferrals instead of thread `sleep()`.
4. **Separate I/O Fetching from CPU Extraction:** Stream raw HTML directly to S3 in Stage 1, and auto-scale Stage 2 parsers over sub-kilobyte S3 pointers so you can fix parser bugs without re-crawling 10B pages.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "When a domain hits its 1 req/sec politeness limit, why not just `sleep(1000)` in the fetcher thread?"
* **Junior/Mid Answer:** *"Sleeping for 1 second guarantees we don't hit the domain more than once per second and is super simple."*
* **Principal Rebuttal:** *"If a single domain has 500,000 queued URLs, sleeping inside fetcher tasks **pins all concurrency slots on one slow domain** (head-of-line blocking), collapsing global throughput from 30,000 pages/sec to 1 page/sec! Instead, attempt an atomic Redis `SET NX` lock with `EX = crawl_delay`. On lock contention, immediately call SQS `ChangeMessageVisibility` with `delay + random_jitter` so the worker moves instantly to another domain."*

#### Trap 2: "Why not just pass the downloaded HTML directly over Kafka or SQS to the parser workers?"
* **Junior/Mid Answer:** *"Kafka and SQS are designed to connect microservices, so sending the HTML in the message body avoids an extra storage hop."*
* **Principal Rebuttal:** *"At 2 MB average transfer (even 100–500 KB uncompressed HTML), SQS hard-rejects payloads over **256 KB**, and pushing 30,000 × 2 MB = **60 GB/sec** through Kafka brokers saturates broker NICs and page caches instantly. Write raw HTML once to S3, send a `&lt;1 KB` S3 pointer over the queue, and gain free replayability whenever parser logic changes."*

#### Trap 3: "We'll use standard OS DNS resolution (`getaddrinfo`)—the OS caches DNS automatically, right?"
* **Junior/Mid Answer:** *"Yes, Linux or the local network resolves DNS fast enough so we don't need custom DNS infrastructure."*
* **Principal Rebuttal:** *"Most Linux distributions ship without a persistent local DNS cache by default, and libc `getaddrinfo()` is **synchronously blocking** (50–100 ms per uncached lookup). At 30,000 pages/sec, DNS stalls thread pools and triggers upstream resolver rate limits. Embed an in-memory async DNS cache honoring TTLs (`&lt;0.1 ms` hit latency) and round-robin misses across multiple DNS providers."*

#### Trap 4: "Use a Redis Bloom Filter as the sole source of truth for URL & content deduplication—it's O(1) and saves terabytes!"
* **Junior/Mid Answer:** *"Yes, Bloom filters are the textbook answer for web crawlers because 10B strings won't fit in a normal database."*
* **Principal Rebuttal:** *"A Bloom filter has **false positives**—it will silently discard unique, unvisited pages—and cannot store `depth`, `last_crawled_at`, or S3 URIs that you already need in `CrawlMetadata`. Modern sharded databases handle 10B indexed hashes cleanly without false drops; use a Bloom filter only as an optional front-door pre-filter backed by the DB, or stick directly to indexed `url_hash` / `content_hash` lookups."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Queue-to-Parser data transfer** | "Send fetched HTML inside the Kafka/SQS message." | "Stage raw HTML in **S3** and pass `&lt;1 KB` pointers on the Further Processing Queue for zero broker bloat &amp; lossless re-parsing." |
| **Domain politeness wait** | "Sleep 1 second between requests to the same site." | "Atomic Redis `SET NX` domain lock + non-blocking SQS `ChangeMessageVisibility` with random jitter to prevent head-of-line blocking." |
| **Failed fetch retries** | "Retry 3 times in a `while` loop with `sleep`." | "Exponential backoff via SQS `ApproximateReceiveCount` + `ChangeMessageVisibility`, moving persistent failures to a DLQ at `maxReceiveCount = 5`." |
| **Spider traps** | "Filter out `/calendar` URLs with regex." | "Track link hop `depth` from seed in `CrawlMetadata` (`maxDepth = 15–20`), cap URL length (512 chars), and guard `Content-Length &gt; 10 MB`." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Managing Long Running Tasks](/technical-knowledge/system-design/long-running-tasks)
- [Message Queues](/technical-knowledge/system-design/message-queues)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [System Design Knowledge Base](/system-design)
