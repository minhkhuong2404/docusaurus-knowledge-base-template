---
id: fb-live-comments
title: Design Facebook's Live Comments System
sidebar_label: 11. FB Live Comments
description: Staff-level system design breakdown for a real-time live video comment ingestion, SSE broadcast, partitioned pub/sub, and mega-stream CDN snapshot architecture.
tags: [system-design, problem-breakdowns, real-time-updates, sse, pub-sub, redis, dynamodb, cdn]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Facebook Live Comments

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Real-time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['Meta', 'Amazon', 'Bloomberg', 'Google', 'TikTok']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Live Comments System?]
A live comments system enables viewers watching a live video stream (such as Facebook Live, YouTube Live, or Twitch Chat) to submit comments and watch incoming comments appear in real time alongside the broadcast, as well as scroll back through comments posted before they joined. Unlike one-to-one chat, live video comments are overwhelmingly asymmetric: a handful of viewers write while millions read simultaneously.
:::

### Functional Requirements

**Core Requirements**
1. **Post Live Comments:** Viewers watching a live broadcast can submit text comments that are persisted and broadcast to the stream.
2. **Real-Time Comment Feed:** Active viewers receive newly posted comments live while watching the video without manual refreshing.
3. **Pre-Join Comment History:** Viewers joining mid-broadcast (or scrolling upward) can paginate backward through previously posted comments via infinite scroll.

**Below the Line (Out of Scope)**
- Nested comment replies and threaded conversations
- Inline comment reactions (likes, heart counters, animated sticker bursts)
- Synchronized Video-on-Demand (VOD) post-broadcast replay timelines

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale bottlenecks define a Live Comments system?"
  hint="Think about read-to-write asymmetry, end-to-end delivery latency, per-server socket density, and what happens during a World Cup mega-stream."
>
  <ul>
    <li><strong>Concurrent stream scale:</strong> Millions of active live videos running simultaneously across global regions.</li>
    <li><strong>Extreme burst skew:</strong> Average streams see a trickle of writes, while celebrity/mega-streams hit <strong>500 to 50,000 comments/sec</strong> across <strong>100,000 to 5M+ concurrent viewers</strong>.</li>
    <li><strong>Sub-second live delivery:</strong> Aim for <code>&lt;200 ms</code> end-to-end broadcast latency under normal load (and smooth perceptual trickle on mega-streams).</li>
    <li><strong>Availability over strict consistency (AP):</strong> Eventual consistency and rare dropped/reordered frames on mega-streams are acceptable; stalling video playback or crashing edge servers is not.</li>
    <li><strong>Socket capacity:</strong> A single tuned messaging node holds roughly <strong>100,000+ concurrent SSE connections</strong>, requiring careful routing and fan-out coordination.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Concurrent broadcasts:** Millions of live video streams globally at peak.
- **Socket density per messaging node:** ~**100,000+ concurrent SSE connections** per well-tuned Linux server (bounded by ephemeral ports/file descriptors, kernel `epoll` event tables, and ~15–30 KB of per-connection socket + TLS + app buffer memory, i.e., ~2–3 GB RAM per 100k sockets).
- **Mega-stream fan-out math (why 100% broadcast breaks physics):** Suppose a viral broadcast draws **5,000,000 concurrent viewers** and 1% comment once per second (**50,000 comments/sec**, or even 500–5,000 comments/sec on typical large streams).
  - Naive 100% fan-out at 50,000 comments/sec × 5,000,000 viewers = **250 billion egress deliveries/sec**.
  - At ~200 bytes per JSON payload, that demands **~50 TB/sec (400 Tbps)** of egress bandwidth — exhausting NICs, cross-AZ links, and mobile client UI threads alike.
  - Even at a more modest **1,000 comments/sec × 100,000 viewers**, naive fan-out pushes **100 million messages/sec (~160 Gbps)** for a *single* video.

**Core Requirements**
1. **High Concurrency & Fan-Out Scalability:** Support millions of concurrent broadcasts and thousands of comments/sec per stream without saturating network egress or origin databases.
2. **Low End-to-End Broadcast Latency:** Deliver new comments to active viewers within &lt;200 ms during normal streams.
3. **AP / Eventual Consistency:** Favor high availability and graceful degradation over linearizable global ordering; viewers tolerate slight ordering jitter or sampled drops under extreme bursts.
4. **Perceptual Client Stability:** Keep client rendering smooth (10–20 comments/sec max visible scroll) rather than flooding mobile UI main threads.

**Below the Line (Out of Scope)**
- Authentication, session issuance, and posting authorization mechanics
- ML-based spam detection, toxicity scoring, and automated abuse moderation pipelines

---

## 2. The Set Up

### Planning the Approach

A live comments system looks simple on the write path, so avoid spending half the interview modeling user profiles or video transcoding. Focus immediately on:
1. The **client-server contract** separating write mutations, cursor history reads, and persistent live streams.
2. The **core storage schema** that enables fast chronological history scans without locking.
3. The **fan-out asymmetry** (millions of passive readers vs. few writers) that drives every protocol, pub/sub, and mega-stream caching decision.

### System Interface & API Contracts

```http
# 1. Post a live comment (Commenter -> Comment Management Service)
# User identity is extracted from the Authorization JWT / session token.
POST /v1/videos/{liveVideoId}/comments
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "clientCommentId": "cli_7f92a1e0",
  "message": "Unbelievable goal in stoppage time!"
}

# 2. Fetch pre-join comment history (Infinite Scroll)
GET /v1/videos/{liveVideoId}/comments?cursor=0194b8c2-9104-7a11&pageSize=10&sort=desc

# 3. Catch-up after transient disconnect
GET /v1/videos/{liveVideoId}/comments?since=0194b8c2-9104-7a11&limit=100

# 4. Subscribe to real-time comment stream (Server-Sent Events)
GET /v1/videos/{liveVideoId}/comments/stream
Accept: text/event-stream
Last-Event-ID: 0194b8c2-9104-7a11
```

Example SSE event frame delivered to connected viewers:

```text
id: 0194b8c2-94f0-7c22
event: comment
data: {"commentId":"0194b8c2-94f0-7c22","userId":"usr_8841","authorName":"Maya R.","message":"Unbelievable goal!","createdAtMs":1774301980120}

```

### Data Flow & Core Entities

1. **Publish:** Commenter sends `POST /v1/videos/{liveVideoId}/comments` with a client-generated deduplication ID (`clientCommentId`).
2. **Persist:** Comment Management Service validates rate limits, assigns a time-ordered `commentId` (e.g., UUIDv7 / ULID / Snowflake), and writes the comment to DynamoDB.
3. **Fan-Out:** The newly persisted comment is published to the real-time messaging layer (partitioned Redis Pub/Sub or mega-stream snapshot ring buffer) so connected viewers receive it in &lt;200 ms.
4. **Backfill / Scroll:** Newly joined or scrolling clients issue keyset cursor queries against DynamoDB (or a short-lived Redis catch-up buffer on reconnect).

| Entity | Key Columns / Schema | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `User` | `userId` (PK), `displayName`, `isVerified`, `avatarUrl` | User Service / Cache | Supplies author metadata for rendered comments |
| `LiveVideo` | `liveVideoId` (PK), `broadcasterId`, `status`, `viewerCount`, `startedAt` | DynamoDB / Metadata Cache | Tracks broadcast state and mega-stream mode thresholds |
| `Comment` | `liveVideoId` (Partition Key), `commentId` (Sort Key, UUIDv7/ULID), `userId`, `message`, `createdAtMs` | DynamoDB (or Cassandra) | Chronologically sortable per-stream comment store enabling O(`pageSize`) cursor scans |

:::tip[Why Time-Ordered `commentId` (UUIDv7 / ULID) Matters]
Using a lexicographically time-ordered identifier like **UUIDv7** (48-bit millisecond timestamp prefix + random bits) as the DynamoDB Sort Key eliminates the need for a separate secondary index on `createdAtMs`. Every write appends sequentially at the tail of the `liveVideoId` partition, and reverse-chronological history queries scan backward in a single contiguous range read.
:::

---

## 3. High-Level Design

Build the architecture against each numbered Functional Requirement, moving from simple baselines to production-grade designs.

### 1) Viewers Can Post Comments on a Live Video

Viewers submit comments over standard HTTP `POST` to a stateless **Comment Management Service** behind an L7 load balancer.

- **Idempotency & Self-Echo:** The client generates a unique `clientCommentId` and renders the comment **optimistically in the local UI immediately** on submit. That way, even if the backend drops the comment during mega-stream throttling or experiences brief fan-out lag, the author always sees their own comment without confusion, and retries cannot double-write the database.
- **Persistence Choice:** Write comments to **DynamoDB** partitioned by `liveVideoId` with `commentId` as the Sort Key. Partitioning by `liveVideoId` groups all history for a video onto contiguous storage partitions for fast scans, while an LSM-tree storage engine absorbs thousands of append-only writes/sec without relational row-lock contention.
- **Hot-Write Guardrail:** For extreme mega-streams (10k–50k writes/sec on one `liveVideoId`), append a small write-shard suffix (`liveVideoId#0..K`) if a single DynamoDB partition approaches its 1,000 WCU/sec physical partition ceiling, and scatter-gather only across those `K` buckets for history reads.

### 2) Viewers See New Comments Live While Watching

<SolutionTierAccordion
  tier="bad"
  title="Naive Short HTTP Polling (?since=last_comment_id)"
  summary="Clients poll GET /comments/{liveVideoId}?since=... every 1–2 seconds."
>
  <p><strong>Approach:</strong> Every watching client runs a timer calling <code>GET /v1/videos/&#123;liveVideoId&#125;/comments?since=&#123;lastId&#125;</code> every 1–2 seconds.</p>
  <p><strong>Challenges:</strong> At 100,000 concurrent viewers on one stream, polling every 1 second generates <strong>100,000 QPS</strong> of mostly empty HTTP responses — hammering both the API tier and DynamoDB read capacity, wasting mobile battery on repeated TLS/header overhead, and delivering 1–2 second jittery latency instead of <code>&lt;200 ms</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Push-Based Streaming via Realtime Messaging Tier"
  summary="Comment Management Service persists the write and pushes immediately into a fan-out tier."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Separate writes from live reads. Commenters hit <code>POST /comments</code> on the Comment Management Service, which persists to DynamoDB and immediately emits the event to a <strong>Realtime Messaging Service</strong> holding persistent connections to active viewers — delivering new comments in <code>&lt;200 ms</code> with zero polling DB load. (Deep Dive 1 and Deep Dive 2 unpack the exact transport protocol and fan-out routing.)</p>
</SolutionTierAccordion>

### 3) Viewers Can Load Pre-Join Comment History (Infinite Scroll)

<SolutionTierAccordion
  tier="bad"
  title="Offset-Based Pagination (LIMIT / OFFSET)"
  summary="Query page N using OFFSET = page * pageSize."
>
  <p><strong>Approach:</strong> Client requests <code>?page=4&amp;pageSize=10</code>, which translates to scanning and discarding the first 40 rows before returning 10.</p>
  <p><strong>Challenges:</strong> First, scanning deepens linearly at <strong>O(offset + pageSize)</strong> — scrolling 5,000 comments back wastes massive read capacity. Second, because live comments are continuously inserted at index 0 while the user scrolls backward, every new insert shifts row offsets downward, causing <strong>duplicate comments to reappear</strong> on the next page fetch.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Cursor-Based Keyset Pagination (ScanIndexForward: false)"
  summary="Anchor each scroll page strictly to the oldest commentId seen so far."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Client passes the last rendered <code>commentId</code> as an opaque cursor: <code>GET /v1/videos/&#123;liveVideoId&#125;/comments?cursor=0194b8c2-9104-7a11&amp;pageSize=10&amp;sort=desc</code>. DynamoDB executes a B-Tree / SSTable range seek with <code>KeyConditionExpression: liveVideoId = :vid AND commentId &lt; :cursor</code> and <code>ScanIndexForward: false</code>, returning the exact 10 prior comments in <strong>O(pageSize)</strong> time.</p>
  <p><strong>Challenges:</strong> Each unique scroll page hits DynamoDB (mitigated easily because pre-join scrolling is infrequent compared to live watching, and hot initial pages — e.g., the latest 50 comments — can be served straight from a shared Redis cache).</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="realtime-chat" title="Facebook Live Comments Ingestion, Sampling & Broadcast Topology" />

<PatternCallout
  pattern="Real-time Updates"
  href="/technical-knowledge/system-design/real-time-updates"
  summary="Live comments exhibit an extreme asymmetric read-to-write ratio. Combining HTTP POST writes with persistent Server-Sent Events (SSE), partitioned pub/sub routing, and automatic fallback to CDN snapshots for mega-streams keeps delivery under 200 ms without melting origin servers."
/>

---

## 4. Potential Deep Dives

### 1) Real-Time Broadcast Protocol: WebSockets vs. Server-Sent Events (SSE)

<SolutionTierAccordion
  tier="good"
  title="Bidirectional WebSockets"
  summary="Upgrade every viewer connection to a persistent full-duplex WebSocket."
>
  <p><strong>Approach:</strong> Clients establish <code>wss://.../comments/stream</code> and send/receive comment frames over the same TCP connection.</p>
  <p><strong>Challenges:</strong> Full-duplex framing is overkill when 99%+ of viewers never post a comment or post once every few minutes. WebSockets require custom heartbeat ping/pong logic, manual reconnect state tracking, and stateful L7 proxy upgrade handling — without buying meaningful latency gains over HTTP streaming.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Server-Sent Events (SSE) + HTTP POST Writes"
  summary="Use unidirectional HTTP streaming for reads and stateless HTTP POST for writes."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Viewers open a lightweight <code>text/event-stream</code> response over HTTP/2 while comment submissions go through stateless <code>POST /comments</code> calls. SSE natively supplies:</p>
  <ul>
    <li><strong>Built-in reconnection &amp; cursor resume:</strong> Browsers automatically reconnect on drop and attach the last received <code>Last-Event-ID</code> HTTP header.</li>
    <li><strong>Simpler load balancing &amp; TLS termination:</strong> Pure HTTP semantics integrate cleanly with standard reverse proxies, CDN/edge terminators, and WAF rules.</li>
  </ul>
  <p><strong>Production Gotchas:</strong></p>
  <ul>
    <li><strong>HTTP/1.1 connection limit:</strong> Browsers cap HTTP/1.1 to 6 concurrent connections per origin, which starves multiple tabs. <strong>Require HTTP/2 (or HTTP/3)</strong> so 100+ concurrent streams multiplex over a single TCP connection.</li>
    <li><strong>Reverse-proxy buffering:</strong> NGINX and Envoy buffer upstream responses by default, stalling real-time delivery. Explicitly disable buffering on SSE routes (<code>X-Accel-Buffering: no</code> and <code>proxy_buffering off</code>).</li>
  </ul>
</SolutionTierAccordion>

### 2) Scaling to Millions of Viewers: Partitioned Pub/Sub & Viewer Co-Location

A single Realtime Messaging node holds ~100,000 SSE connections. When a broadcast grows to 1,000,000 viewers, at least 10+ messaging servers hold sockets for that single `liveVideoId`. How does a comment written to one API server reach all relevant messaging nodes efficiently?

<SolutionTierAccordion
  tier="good"
  title="Naive Global Pub/Sub Broadcast"
  summary="Every Realtime Messaging Server subscribes to one shared stream or all video topics."
>
  <p><strong>Approach:</strong> Comment Management Service publishes every comment onto a single shared pub/sub bus, and every messaging server filters out videos with zero local viewers.</p>
  <p><strong>Challenges:</strong> With millions of active broadcasts, every messaging node wastes CPU deserializing and discarding 99.9% of traffic belonging to videos none of its connected users are watching.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Partitioned Redis Pub/Sub + L7 Consistent Hashing (Viewer Co-Location)"
  summary="Route viewers of the same video to the same server pool and shard pub/sub channels."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine two complementary layers:</p>
  <ol>
    <li><strong>Partitioned Redis Pub/Sub:</strong> Shard pub/sub channels across a Redis Cluster using <code>hash(liveVideoId) % N</code> (or dynamic per-video topics <code>video:&#123;liveVideoId&#125;</code>). Each Realtime Messaging Server subscribes <em>only</em> to topics for videos currently watched by its local SSE clients (tracking local reference counts so the last viewer disconnecting triggers <code>UNSUBSCRIBE</code>). <strong>Redis Pub/Sub beats Kafka here</strong> because live video topics spin up and tear down dynamically in seconds without partition-rebalance overhead or disk retention costs.</li>
    <li><strong>Viewer Co-Location via L7 Consistent Hashing:</strong> Configure Envoy / NGINX edge proxies to hash <code>liveVideoId</code> onto a virtual shard of messaging servers (using bounded-load consistent hashing so a single mega-video spills cleanly across a ring slice of servers rather than overloading 1 box). Co-locating 100k viewers of the same stream onto 1–2 nodes collapses cross-server pub/sub fan-out dramatically.</li>
  </ol>
  <p><strong>Alternative — Direct Dispatcher Service (ZooKeeper / etcd):</strong> A central Dispatcher maintains <code>liveVideoId &rarr; [serverIPs]</code> in etcd/ZooKeeper and pushes comments directly over RPC without pub/sub brokers. While it eliminates broker hops, rapid viewer join/leave churn creates stale routing-table caches and thundering control-plane updates at scale — making partitioned Redis Pub/Sub cleaner to operate.</p>
</SolutionTierAccordion>

### 3) Surviving Mega-Streams (World Cup / Celebrity Broadcasts)

When a broadcast surges past **100,000+ concurrent viewers** or **500–50,000 comments/sec**, pushing every comment over persistent SSE connections saturates both server NICs and viewer mobile UI threads.

<SolutionTierAccordion
  tier="good"
  title="Adaptive Server-Side Representative Sampling"
  summary="Drop excess general comments on the backend while retaining VIPs and close connections."
>
  <p><strong>Approach:</strong> When stream velocity crosses a threshold, a Stream Sampler keeps 100% of broadcaster, verified, and close-friend comments, and probabilistically samples general audience comments (scaling from 50% down to 1–2%) to cap egress at ~50–100 comments/sec per stream.</p>
  <p><strong>Challenges:</strong> Even when payload rate drops to 50 comments/sec, the backend still holds <strong>5,000,000 open SSE TCP sockets</strong> across ~50+ dedicated messaging servers — consuming huge stateful memory and risking reconnect storms on any regional blip.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="CDN-Based Periodic Snapshots with Hysteresis Switching"
  summary="Flip mega-streams off stateful SSE onto 1-second cached CDN JSON snapshots."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Automatically transition ultra-hot streams out of stateful SSE fan-out into stateless edge caching:</p>
  <ol>
    <li><strong>Hysteresis Mode Switch:</strong> Enter <code>MEGA_STREAM</code> mode when a video exceeds <code>&ge;100,000</code> viewers or <code>&ge;500 comments/sec</code>, and exit only when it falls below <code>&lt;60,000</code> viewers and <code>&lt;250 comments/sec</code> for 60 seconds (preventing threshold flapping).</li>
    <li><strong>Ring Buffer + 1s CDN Snapshot:</strong> Comment Management Service writes incoming comments (priority-sampled to the top 100–200 items) into a bounded Redis ring buffer. Every ~1 second, a Snapshotter flushes a static JSON bundle to an origin bucket / Redis-backed endpoint fronted by the CDN with <code>Cache-Control: public, max-age=1</code>.</li>
    <li><strong>Edge Offload &amp; Smooth Client Trickle:</strong> Connected SSE servers send a control event instructing clients to close SSE and poll the CDN URL every 1–2 seconds (with randomized jitter). 5,000,000 viewers hitting the CDN collapse into <strong>~1 origin fetch/sec per CDN POP</strong>! The client drip-animates received comments at 10–15/sec and renders the user's own <code>POST</code> locally via optimistic UI.</li>
  </ol>
  <p><strong>Trade-Off:</strong> End-to-end latency relaxes from <code>&lt;200 ms</code> to <strong>1–2 seconds</strong> during mega-streams — an imperceptible delay on passive mass broadcasts that saves orders of magnitude in origin compute and socket RAM.</p>
</SolutionTierAccordion>

### 4) Handling Client Disconnections, Mobile Churn & Duplicate Delivery

<SolutionTierAccordion
  tier="bad"
  title="Ignore Transient Disconnects"
  summary="Let clients reconnect cleanly and only see comments emitted after reconnect."
>
  <p><strong>Approach:</strong> On reconnect, the client opens a fresh SSE stream and ignores anything sent during the 5–15 second tunnel or Wi-Fi/LTE handoff.</p>
  <p><strong>Challenges:</strong> Mobile viewers constantly lose connectivity briefly; missing bursts of live conversation degrades engagement, and naive full-history reloads hammer DynamoDB during reconnect storms.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="SSE Last-Event-ID + Bounded Redis Catch-Up & Mobile Lifecycle Hooks"
  summary="Replay missed gaps from an in-memory Redis ring buffer and deduplicate via clientCommentId."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Combine protocol-native resume with bounded memory caching:</p>
  <ol>
    <li><strong>Shared Redis Catch-Up Buffer:</strong> Every live comment written to DynamoDB is simultaneously pushed (<code>ZADD</code> or Redis Stream <code>XADD</code> with <code>MAXLEN ~ 500</code> and 5-minute TTL) into a per-video Redis cache.</li>
    <li><strong>Seamless Gap Replay:</strong> When an SSE client drops and reconnects, the browser automatically includes <code>Last-Event-ID: &lt;lastCommentId&gt;</code> (or the mobile SDK falls back to <code>GET /comments?since=&lt;lastId&gt;&amp;limit=100</code>). The server checks Redis first to stream only the missed delta — bounded strictly to the last 5 minutes / 100 comments — without touching DynamoDB.</li>
    <li><strong>Preemptive Mobile Backgrounding &amp; Client Dedup:</strong> Mobile apps close the SSE socket immediately when backgrounded (saving battery and freeing server file descriptors) and deduplicate incoming frames by <code>commentId</code> / <code>clientCommentId</code> so optimistic self-writes never render twice.</li>
  </ol>
</SolutionTierAccordion>

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core endpoints and storage, recognizes polling limits, and reaches push/pub-sub with light guidance.',
    bar: [
      'Identifies why 1-second HTTP polling fails under concurrent viewer load.',
      'Replaces offset pagination with cursor pagination on time-ordered comment IDs.',
      'Proposes WebSockets or SSE backed by a basic pub/sub layer when prompted.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves cleanly through the HLD and proactively leads pub/sub scaling, SSE trade-offs, and disconnect recovery.',
    bar: [
      'Justifies SSE + HTTP POST over WebSockets for asymmetric read-heavy traffic (including HTTP/2 multiplexing).',
      'Designs partitioned Redis Pub/Sub with L7 viewer co-location and explains why Redis beats Kafka for ephemeral channels.',
      'Handles client disconnects cleanly using Last-Event-ID, bounded Redis catch-up, and optimistic UI dedup.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Proactively diagnoses mega-stream physics, socket density ceilings, and operational failure modes with concrete tech depth.',
    bar: [
      'Quantifies 100k+ SSE socket memory/FD bounds and naive fan-out collapse (billions of msgs/sec).',
      'Architects hysteresis-gated fallback from stateful SSE to 1-second CDN periodic snapshots for mega-streams.',
      'Covers hot DynamoDB partition salting, reverse-proxy buffering flags, and thundering-herd reconnect mitigation.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Live Comments Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Read-to-Write Asymmetry:** Live comments are 99%+ passive reads with extreme skew — thousands of writers vs. millions of concurrent readers watching the same `liveVideoId`.
2. **Do the Catastrophic Fan-Out Math Upfront:** A single node holds ~100k SSE sockets; 1,000 comments/sec × 100k viewers is already 100M egress deliveries/sec, and mega-streams (5M viewers × 50k comments/sec) hit 250B messages/sec (~400 Tbps) — proving why 100% fan-out breaks physics.
3. **Choose the Right Transport & State Boundary:** Pair HTTP `POST` writes with HTTP/2 **SSE** reads, **partitioned Redis Pub/Sub + L7 co-location** for normal streams, and **hysteresis-gated CDN snapshots** for mega-streams.
4. **Close With Reconnect & Client Stability:** Protect the origin from mobile reconnect storms via `Last-Event-ID` + bounded Redis catch-up buffers, and protect client UIs via optimistic self-echo + 10–15 comments/sec trickle animation.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Live comments are real-time chat — shouldn't we default to WebSockets?"
* **Junior/Mid Answer:** *"Yes, WebSockets are bidirectional and the standard choice for any real-time chat feature."*
* **Principal Rebuttal:** *"Bidirectionality buys us almost nothing when 99%+ of connected clients only read. **SSE over HTTP/2 + stateless HTTP POST writes** avoids custom WebSocket ping/pong framing, preserves native `Last-Event-ID` reconnect cursors, and multiplexes cleanly over HTTP/2 without tripping HTTP/1.1's 6-connection browser limit — provided you disable proxy buffering (`X-Accel-Buffering: no`)."*

#### Trap 2: "Just use Kafka topics per video for fan-out to the messaging servers!"
* **Junior/Mid Answer:** *"Yes, Kafka scales to millions of messages per second and persists everything."*
* **Principal Rebuttal:** *"Kafka is great for durable ingestion logs, but terrible for **millions of ephemeral, rapidly churning per-video pub/sub subscriptions**. Spinning up millions of dynamic Kafka topics exhausts ZooKeeper/KRaft metadata and partition file handles. Use **partitioned Redis Pub/Sub** (`hash(liveVideoId) % N` or local-refcounted video channels) for zero-disk-overhead ephemeral fan-out."*

#### Trap 3: "For mega-streams, just add more SSE servers behind the load balancer until it scales!"
* **Junior/Mid Answer:** *"If each SSE server holds 100k connections, 50 servers handle 5M viewers easily."*
* **Principal Rebuttal:** *"Holding the sockets is only half the cost — **pushing 5,000–50,000 comments/sec across 50 servers still generates tens of billions of deliveries/sec** and freezes mobile UIs. Above `100k` viewers or `500` comments/sec (with hysteresis), flip clients off stateful SSE onto **1-second cached CDN JSON snapshots**, collapsing 5M viewers into ~1 origin fetch/sec per POP while showing commenters their own post immediately via optimistic UI."*

#### Trap 4: "Use `OFFSET` and `LIMIT` in SQL/NoSQL for infinite scroll history!"
* **Junior/Mid Answer:** *"Page 1 is `OFFSET 0 LIMIT 10`, Page 2 is `OFFSET 10 LIMIT 10`, and so on."*
* **Principal Rebuttal:** *"On a live stream where new comments constantly insert at the top, `OFFSET` shifts every item downward — causing **duplicate comments on every scroll** and `O(offset)` scan waste. Use **cursor-based keyset pagination** with a time-ordered `commentId` (UUIDv7/ULID) Sort Key (`commentId < :cursor`, `ScanIndexForward: false`) for stable `O(pageSize)` reads."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Push transport** | "Use WebSockets for real-time updates." | "Prefer **SSE over HTTP/2 + HTTP POST** for read-heavy asymmetry; disable proxy buffering." |
| **Pub/Sub routing** | "Broadcast comments to all messaging servers." | "**Partitioned Redis Pub/Sub + L7 consistent hashing** (bounded-load) to co-locate stream viewers." |
| **Mega-stream spike** | "Autoscale SSE servers horizontally." | "Adaptive sampling + **hysteresis-gated CDN periodic snapshots** (`max-age=1`) + optimistic local echo." |
| **History & reconnects** | "Poll `OFFSET/LIMIT` or reload full history." | "**UUIDv7 cursor pagination** (`O(pageSize)`) + `Last-Event-ID` backed by a 5-min Redis catch-up ring buffer." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Real-time Updates](/technical-knowledge/system-design/real-time-updates)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [System Design Knowledge Base](/system-design)
