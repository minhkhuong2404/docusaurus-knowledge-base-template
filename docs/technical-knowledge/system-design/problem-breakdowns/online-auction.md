---
id: online-auction
title: Design a Real-Time Online Auction Platform Like eBay
sidebar_label: 21. Online Auction (eBay)
description: Staff-level system design breakdown for a real-time online auction platform handling bid sniping, proxy bidding, atomic contention control, and soft-close countdown extensions.
tags: [system-design, problem-breakdowns, handling-contention, real-time-updates, redis, websockets, kafka]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Online Auction Platform (eBay)

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Dealing with Contention', href: '/technical-knowledge/system-design/handling-contention' },
    { label: 'Real-Time Updates', href: '/technical-knowledge/system-design/real-time-updates' },
  ]}
  companies={['eBay', 'Amazon', 'StockX', 'Airbnb', 'Uber']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is an Online Auction Platform?]
An online auction platform (such as eBay, Sotheby's, or StockX) enables sellers to list items with a reserve price and closing deadline while buyers place competing bids in real time. Unlike standard e-commerce checkouts, the final seconds of a popular auction create extreme single-key write contention, requiring strict linearizability, automated proxy bidding, sub-second WebSocket fan-out, and soft-close countdown extensions to neutralize last-millisecond bid sniping.
:::

### Functional Requirements

**Core Requirements**
1. **List Auction Item:** Sellers create auctions with a starting price, confidential reserve price, minimum bid increment, and closing deadline (`ends_at`).
2. **Place Real-Time Bid:** Buyers submit bids; a bid is accepted only if the auction is active and the amount is strictly `&ge; current_price + min_increment` (or opens at `starting_price` on the first bid).
3. **Proxy Bidding (Automatic Bidding):** Bidders specify a confidential maximum budget; the engine automatically outbids competitors by the minimum increment up to that budget without revealing it.
4. **Real-Time Price & Timer Broadcast:** Active bidders and watchers receive live price updates, masked leader updates, and deadline extensions over persistent connections.
5. **Countdown Timer & Anti-Sniping (Soft Close):** If a valid bid arrives inside the final 2 minutes before `ends_at`, the auction deadline automatically extends by 2 minutes until a quiet window passes.
6. **Auction Settlement:** When the final deadline expires, the platform locks the auction atomically, declares the winner (if the reserve price is met), and triggers payment capture and order creation.

**Below the Line (Out of Scope)**
- Full-text catalog search, personalized feed ranking, and recommendation engines
- Shipping label generation, carrier tracking, and cross-border tax/customs calculation
- Live video-streamed auction rooms (Whatnot-style media pipelines)
- Deep ML-based shill-bidding and multi-account fraud graph scoring

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and back-of-the-envelope numbers define an Online Auction Platform?"
  hint="Think about closing-window write bursts on a single auction key, WebSocket broadcast fan-out, clock drift across app servers, and financial durability."
>
  <ul>
    <li><strong>Peak write contention:</strong> 10,000 auctions closing concurrently × 5 bids/sec ≈ <strong>50,000 bids/sec peak</strong>, with celebrity auctions hitting thousands of bids/sec on a single <code>auction_id</code>.</li>
    <li><strong>WebSocket broadcast fan-out:</strong> 50,000 bids/sec × 50 active watchers/auction ≈ <strong>2.5 Million WebSocket frames/sec</strong>.</li>
    <li><strong>Strict linearizability:</strong> Concurrent equal or competing bids on the same auction must execute in strict serial order — never double-winning or losing a valid higher bid.</li>
    <li><strong>Ultra-low latency:</strong> Bid acknowledgment in <code>&lt;100 ms</code> p99 and live price/timer push to watchers in <code>&lt;50 ms</code>.</li>
    <li><strong>Monotonic clock truth:</strong> NTP drift across stateless app servers cannot be allowed to accept a late bid or prematurely close an auction.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Active concurrent auctions:** ~1 Million live auctions globally.
- **Registered bidders:** ~50 Million users.
- **Peak bid throughput:** 10,000 concurrently closing auctions × 5 bids/sec = **50,000 bids/sec peak** (with hot single-item spikes).
- **WebSocket fan-out:** 50,000 bids/sec × 50 average watchers = **2.5 Million WebSocket frames/sec** (~500 MB/s outbound payload at ~200 B/frame before compression/coalescing).
- **5-year historical storage:** 500M auctions × 1 KB ≈ **500 GB**; 5B historical bids × 128 bytes ≈ **640 GB** (time-partitioned relational ledger).

**Core Requirements**
1. **Strict Linearizability (Zero Race Conditions):** Every state transition for a given `auction_id` must serialize cleanly so concurrent equal bids yield exactly one winner.
2. **Ultra-Low Latency:** Confirm accepted/rejected bids in **`&lt;100 ms` p99** and fan out price/timer updates to connected watchers in **`&lt;50 ms`**.
3. **High Availability During Closing Windows:** Outages during the final 60 seconds of high-value auctions create severe financial and legal liability.
4. **Monotonic Time Enforcement:** Evaluate bid deadlines against a single authoritative clock per auction shard to eliminate server clock drift.
5. **Zero Lost Accepted Bids & Idempotency:** Client retries must never submit duplicate bids (`Idempotency-Key`), and accepted bids must be durably persisted.

**Below the Line (Out of Scope)**
- Active-active multi-region concurrent writes to the same live auction
- Multi-currency FX hedging and escrow dispute workflows
- Offline/in-person paddle synchronization

---

## 2. The Set Up

### Planning the Approach

An online auction platform is a **high-contention state machine coupled with a real-time fan-out pipeline**. Spend minimal time on catalog CRUD and focus immediately on:
1. **System interfaces** for idempotent bid submission and low-latency WebSocket push frames.
2. **Single-key serialization** so competing bids and proxy budgets evaluate atomically.
3. **End-to-end durability and settlement** bridging fast in-memory state with an authoritative relational ledger.

### System Interface & API Contracts

```http
# 1. Submit Real-Time Bid (Client -> API Gateway -> Bidding Engine)
POST /api/v1/auctions/{auction_id}/bids
Content-Type: application/json
Authorization: Bearer <jwt_token>
Idempotency-Key: bid_99a812-4019

{
  "bid_amount_cents": 150000,
  "max_proxy_cents": 200000
}
```

Example synchronous bid response (`200 OK`):

```json
{
  "status": "ACCEPTED",
  "auction_id": "auc_771204",
  "current_price_cents": 150000,
  "highest_bidder_id": "usr_current_user",
  "ends_at": "2027-01-01T23:02:00Z",
  "extended": true
}
```

Real-time WebSocket broadcast frame (`WS /ws/v1/auctions/{auction_id}`):

```json
{
  "type": "PRICE_UPDATED",
  "auction_id": "auc_771204",
  "seq": 4812,
  "current_price_cents": 150000,
  "leader_alias": "b***9",
  "ends_at": "2027-01-01T23:02:00Z",
  "server_time_ms": 1798844405120
}
```

Notice two crucial contract details: `max_proxy_cents` is **never** included in WebSocket broadcasts or read APIs, and `seq` lets clients discard out-of-order frames.

### Data Flow & Core Entities

1. **Create & Warm:** Seller publishes an auction to PostgreSQL; active closing metadata (`current_price`, `min_increment`, `ends_at`, top proxy state) is loaded into the partitioned Redis Bidding Engine.
2. **Bid & Evaluate:** Bidder sends `POST /bids` with an `Idempotency-Key`. The Bidding Engine executes an atomic Redis Lua script using Redis server `TIME` to check the deadline, resolve any standing proxy budget, extend `ends_at` if inside the soft-close window, and return the new price.
3. **Publish & Fan-Out:** Committed state updates publish immediately to Redis Pub/Sub (for `&lt;50 ms` WebSocket edge fan-out) and append to Kafka / a durable stream for asynchronous PostgreSQL persistence and audit.
4. **Expire & Settle:** A partitioned timing wheel fires when `ends_at` elapses, verifies no soft-close extension superseded the timer, transitions the auction to `ENDED`, and triggers the idempotent payment capture saga.

| Entity | Key Columns | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Auction` | `auction_id` (PK), `seller_id`, `current_price`, `current_winner_id`, `min_increment`, `reserve_price`, `status`, `ends_at`, `version` | PostgreSQL + Redis Hash | Authoritative auction state & hot closing-window cache |
| `Bid` | `bid_id` (PK), `(auction_id, created_at)`, `bidder_id`, `bid_amount_cents`, `idempotency_key` | PostgreSQL (time-partitioned) | Immutable chronological audit log of every accepted bid |
| `ProxyBid` | `proxy_bid_id` (PK), `(auction_id, bidder_id)`, `max_budget_cents`, `created_at` | PostgreSQL + Redis Hash | Confidential max budgets evaluated during counter-bidding |
| `SettlementOutbox` | `event_id` (PK), `auction_id`, `winner_id`, `final_price_cents`, `status` | PostgreSQL &rarr; Kafka | Transactional outbox guaranteeing exactly-once payment trigger |

---

## 3. High-Level Design

Build the architecture directly against the numbered Functional Requirements, progressing from naive implementations to production-grade designs.

### 1) Sellers List Auctions & Buyers Place Bids with Strict Linearizability

The central concurrency hazard is that thousands of bidders compete on a **single `auction_id` row** during the final seconds.

<SolutionTierAccordion
  tier="bad"
  title="Relational Row Locks (SELECT ... FOR UPDATE) or Optimistic Retries"
  summary="Serialize every bid directly inside PostgreSQL on the hot auction row."
>
  <p><strong>Approach:</strong> Wrap each <code>POST /bids</code> inside a SQL transaction using <code>SELECT ... FROM auctions WHERE auction_id = $1 FOR UPDATE</code> (or an optimistic <code>WHERE version = $v</code> retry loop).</p>
  <p><strong>Challenges:</strong> Under 5,000 bids/sec on a single closing auction, pessimistic row locks queue transactions sequentially across disk WAL flushes, exhausting HikariCP connection pools and cascading into 504 timeouts. Optimistic concurrency control fares even worse — 99% of concurrent threads fail CAS on <code>version</code> and trigger an internal retry storm.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Partitioned In-Memory Redis Lua Bidding Engine + Durable Async Ledger"
  summary="Route each auction_id to a single-threaded Redis shard executing atomic Lua state transitions."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Shard Redis Cluster by <code>auction_id</code> so all state for one auction lives on a single shard. Every bid executes an atomic <strong>Redis Lua script</strong> that checks <code>idempotency_key</code>, compares Redis <code>TIME</code> against <code>ends_at</code>, validates the bid increment, updates price/leader, and applies any soft-close extension in one uninterruptible RAM operation (~0.2 ms). The Bidding Service then emits the committed transition to Kafka for asynchronous PostgreSQL persistence.</p>
  <p><strong>Challenges:</strong> Requires careful Redis durability tuning (<code>appendfsync everysec</code> or dual-write/WAL verification), clean state hydration before auction open, and fencing stale nodes during shard failover.</p>
</SolutionTierAccordion>

### 2) Automated Proxy Bidding (Max-Budget Automatic Outbidding)

<SolutionTierAccordion
  tier="good"
  title="Separate Async Proxy Worker Consuming Bid Events"
  summary="Accept the human bid first, then let a background worker place counter-bids via queue."
>
  <p><strong>Approach:</strong> Commit User B's bid to the database, emit a <code>BidPlacedEvent</code> to Kafka, and have a Proxy Worker read User A's <code>max_budget_cents</code> and submit a follow-up bid on User A's behalf.</p>
  <p><strong>Challenges:</strong> Introduces a dangerous race window! Between User B's bid and the async counter-bid, watchers temporarily see User B winning at a lower price, or User C sneaks in a competing bid while the proxy worker is mid-flight, corrupting bid ordering and violating strict linearizability.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Synchronous Atomic Proxy Evaluation Inside the Bidding Lua Script"
  summary="Compute the winning leader, standing proxy counter-bid, and final visible price in a single atomic step."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Store the active standing leader's <code>max_proxy_cents</code> directly inside the auction's Redis hash alongside <code>current_price</code> and <code>current_winner_id</code>. When a new bid (with optional <code>max_proxy_cents</code>) arrives, the Lua script evaluates both budgets simultaneously and jumps straight to the true equilibrium price (e.g., <code>min(winner_max, runner_up_max + min_increment)</code>) in one atomic execution.</p>
  <p><strong>Challenges:</strong> Script logic must carefully handle edge cases — equal maximum budgets (tie goes to the earlier timestamp), reserve price thresholds, and self-outbid prevention when the current leader raises their own ceiling.</p>
</SolutionTierAccordion>

### 3) Real-Time Price & Countdown Broadcast to Watchers

<SolutionTierAccordion
  tier="bad"
  title="Client-Side Short Polling (GET /auctions/{id} Every 1 Second)"
  summary="Watchers repeatedly poll REST endpoints to refresh price and remaining seconds."
>
  <p><strong>Approach:</strong> Every open browser tab polls <code>GET /api/v1/auctions/&#123;id&#125;</code> once per second.</p>
  <p><strong>Challenges:</strong> At 500,000 concurrent closing-window watchers, polling generates 500,000 wasted QPS even when zero bids occur, wastes mobile battery, and adds up to 1,000 ms of stale-price lag — fatal during final-second bidding.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Sharded WebSocket Edge Tier + Redis Pub/Sub Fan-Out"
  summary="Push monotonic price and deadline frames to subscribed edge servers in &lt;50 ms."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Watchers maintain persistent WebSocket connections to horizontally scaled regional <strong>WebSocket Edge Servers</strong>. When the Bidding Engine commits a bid, it publishes a lightweight delta frame (carrying a monotonic <code>seq</code> number, <code>current_price_cents</code>, masked leader, and <code>ends_at</code>) to a sharded <strong>Redis Pub/Sub</strong> channel (or NATS/Kafka edge fan-out). Edge servers push the update exclusively to sockets subscribed to that <code>auction_id</code>, while clients render countdown ticks locally using <code>server_time_ms</code> offsets.</p>
  <p><strong>Challenges:</strong> Celebrity auctions with 50,000+ watchers on one item can saturate edge NICs if every rapid-fire bid triggers a full frame — solved cleanly with per-auction micro-batch coalescing (e.g., 100 ms flush intervals).</p>
</SolutionTierAccordion>

### 4) Anti-Sniping Soft Close & Durable Auction Settlement

<SolutionTierAccordion
  tier="good"
  title="Periodic SQL Cron Polling Expired Auctions"
  summary="Run SELECT * FROM auctions WHERE ends_at &lt;= NOW() AND status = 'ACTIVE' every 60 seconds."
>
  <p><strong>Approach:</strong> A scheduled cron worker sweeps PostgreSQL once per minute for auctions whose deadline passed.</p>
  <p><strong>Challenges:</strong> Leaves up to 60 seconds of settlement limbo where winners are left guessing, performs heavy full-index scans across 1M active auctions, and risks closing an auction whose <code>ends_at</code> was just extended via soft-close in Redis before async DB sync completed.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Partitioned Timing Wheel / Delay Queue + Versioned Settlement Saga"
  summary="Trigger exact-second expiration events carrying expected ends_at tokens and run an idempotent settlement saga."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Schedule expiration tasks in a partitioned <strong>Hierarchical Timing Wheel</strong> (or Redis ZSET / Kafka delay topic keyed by <code>ends_at</code>). Each timer carries the expected <code>(auction_id, expected_ends_at)</code> token. When it fires, the Settlement Service runs a final atomic Redis Lua close check: if a soft-close extended <code>ends_at</code>, it simply reschedules the timer for the new deadline; otherwise it transitions status to <code>ENDED</code>, writes a <code>SettlementOutbox</code> row to PostgreSQL, and triggers the payment capture Saga.</p>
  <p><strong>Challenges:</strong> Requires handling payment authorization declines gracefully (automated second-chance offer or quick relist flow) and reconciling Redis vs. PostgreSQL state after abrupt node crashes.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="online-auction" title="Real-Time Online Auction Bidding & Anti-Sniping Topology" />

<PatternCallout
  pattern="Dealing with Contention"
  href="/technical-knowledge/system-design/handling-contention"
  summary="Online auctions exemplify extreme single-entity contention: routing each auction_id to a single-threaded Redis Lua execution unit eliminates row-lock queues and optimistic retry storms while preserving strict serializability."
/>

---

## 4. Potential Deep Dives

### 1) Atomic Contention Control: Redis Lua Mechanics & Crash Durability

Why does Redis Lua outperform relational locking on 5,000+ bids/sec bursts for a single auction?
- **Zero Lock Waiting & Context Switches:** A relational `SELECT ... FOR UPDATE` suspends worker threads across network RTTs and fsync disk waits. Redis processes Lua scripts sequentially inside a single-threaded in-memory event loop (`~100–200 µs` per execution), completely eliminating thread contention and lock convoys on `auction:{id}`.
- **Built-In Idempotency Window:** Store recent `idempotency_key` hashes (or a small ring/hash with TTL) inside the same shard so retried HTTP requests inside the Lua script return the exact original `ACCEPTED` result rather than re-bidding or erroneously rejecting the user's own bid.
- **Preventing Lost Accepted Bids on Redis Failover:** Pure asynchronous Redis replication can lose the last few milliseconds of writes if a primary crashes before replicating. Mitigate this with two layers:
  1. **Synchronous Replication / Durable Log Gate:** Require either Redis `WAIT 1 5` (wait for at least 1 replica acknowledgment with a 5 ms timeout) or synchronously append the committed bid payload to a high-throughput Kafka partition (`acks=all`, `min.insync.replicas=2`) **before** returning `200 OK` to the bidder, while treating PostgreSQL persistence as an idempotent consumer downstream.
  2. **Cold-Start / Failover Hydration:** On shard promotion, if an auction key is missing from memory, a single-flight loader hydrates `current_price`, `current_winner_id`, `max_proxy_cents`, and `ends_at` from PostgreSQL before accepting bids.

### 2) Automated Proxy Bidding State Machine & Edge Cases

Proxy bidding turns an open ascending auction into a **second-price sealed-bid (Vickrey-equivalent) mechanism** without exposing bidders' private ceilings:

1. **Initial Setup:** User A sets `max_proxy_cents = \$100` on an item with `starting_price = \$20` and `min_increment = \$5`. User A leads at **\$20**.
2. **Defended Challenge:** User B places a bid of **\$50**. Inside the Lua script, the engine compares User A's hidden ceiling (`\$100`) against User B's bid (`\$50`): User A wins automatically at `\$50 + \$5` = **\$55**. Watchers see the price jump to \$55 with User A still leading; User B is immediately notified `OUTBID`.
3. **Ceiling Breakthrough:** User C enters and bids **\$120** (`max_proxy_cents = \$120`). Because `\$120 &gt; \$100`, User A is knocked out, and User C becomes the new leader at `\$100 + \$5` = **\$105** (not \$120!), retaining \$15 of hidden proxy headroom.

**Critical Production Edge Cases:**
- **Equal Maximum Budgets (Tie-Breaking):** If User A has `max_proxy = \$100` and User B later bids `\$100`, **User A keeps the lead at \$100** because User A reached that valuation first (`earlier timestamp wins ties`).
- **Reserve Price Jump:** If the seller's hidden `reserve_price` is `\$80` and User A enters `max_proxy = \$100` while current price is `\$20`, the engine immediately advances `current_price` to `\$80` (meeting reserve) rather than idling at `\$20` and falsely signaling *"Reserve Not Met"*.
- **Self-Outbidding Guard:** If the current winning bidder submits a higher `max_proxy_cents`, update their confidential ceiling **without** incrementing `current_price` against themselves.

### 3) Bid Sniping, Soft-Close Extensions & Monotonic Clock Enforcement

- **The Bid Sniping Exploit:** Malicious bots monitor WebSockets and fire a bid at `ends_at - 100 ms`. Human bidders have zero time to observe the price flash and submit a counter-bid, depressing final seller realizations by 15–20%.
- **The Soft-Close Solution (Overtime Rule):** Any valid bid processed when `ends_at - now &lt; 120 seconds` atomically shifts `ends_at = max(ends_at, now + 120 seconds)` (or `ends_at + 120 seconds` with a configurable hard cap). Each extension increments a `timer_version` and emits a `PRICE_UPDATED` frame so all client countdowns jump smoothly back to `02:00`.
- **Eliminating NTP Clock Drift:** Never call `System.currentTimeMillis()` on stateless API servers to decide whether an auction is still open. If App Server 1's clock lags App Server 2 by 3 seconds due to NTP skew, Server 1 could accept a bid at `10:00:01` believing it is `09:59:58`, after Server 2 already closed the auction!
  - **Fix:** Call Redis's built-in `redis.call('TIME')` **directly inside the Lua script** (or maintain a monotonic epoch clock per Redis shard). Because all bids for a given `auction_id` execute serially on that single Redis primary, every deadline check and soft-close extension uses one strictly consistent monotonic clock source.

### 4) 2.5M/sec WebSocket Fan-Out, Coalescing & Thundering Herd Mitigation

Delivering **2.5 Million frames/sec** cleanly requires protecting both the Redis Pub/Sub bus and the WebSocket edge servers:
- **Sharded Pub/Sub Channels:** Never broadcast all auction updates onto a single global channel. Use Redis 7+ **Sharded Pub/Sub (`SPUBLISH` / `SSUBSCRIBE`)** hashed by `auction_id` (or dedicated Kafka topic partitions consumed by WebSocket gateway groups) so edge servers only receive traffic for auctions their connected clients are actively watching.
- **Micro-Batch Coalescing for Celebrity Auctions:** If a rare sneaker auction receives 800 bids/sec in its final 30 seconds, pushing 800 JSON frames/sec to 100,000 watchers creates 80M outbound frames/sec and freezes mobile browsers. Instead, WebSocket Edge Servers buffer per-auction updates in a 100 ms conflation slot — keeping only the **highest `seq` snapshot** — capping client push rate at **10 frames/sec** without losing the final price.
- **Reconnect Jitter:** When an edge node restarts, 50,000 clients disconnecting simultaneously will DDoS the auth/handshake tier unless clients apply exponential backoff with randomized jitter (`500 ms–5,000 ms`) and send `last_seen_seq` on reconnect to fetch any missed price jump via REST.

### 5) Multi-Region Reality, Settlement Saga & Architectural Trade-Offs

- **Single-Leader Region Per Auction:** Active-active multi-region writes for a live auction cannot satisfy both strict serializability and `&lt;100 ms` latency — speed-of-light RTT between US-East and EU-West alone is ~75 ms before Raft/Paxos consensus rounds. Partition each auction to a **single home leader region** (e.g., matching the seller's primary market) while serving static item pages and read-only WebSocket edge relays globally.
- **Idempotent Settlement Saga & Second-Chance Offers:** When the closing timer fires and Redis transitions `status = ENDED`, the Settlement Service runs a Saga:
  1. Persist `ENDED` + `SettlementOutbox` atomically in PostgreSQL.
  2. Charge the pre-authorized payment method (or initiate capture with `idempotency_key = settle:{auction_id}:{winner_id}`).
  3. **Compensation on Payment Failure:** After bounded retries, mark the winner defaulted, optionally issue an automated time-boxed **Second-Chance Offer** to the runner-up bidder from the `Bid` ledger, or transition the item for instant relisting.

#### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Bidding Engine** | Relational DB Row Lock (`FOR UPDATE`) | Partitioned Redis Lua Engine | **Redis Lua:** Relational row locks at 5,000 bids/sec freeze connection pools; Redis serializes state in sub-millisecond RAM. |
| **Auction Closing** | Hard Fixed Clock Deadline | Dynamic Soft-Close Extension | **Soft-Close:** Neutralizes bot sniping, preserves fair human reaction time, and increases seller clearing prices. |
| **Price Updates** | Client HTTP Polling (1s) | Sharded WebSockets + Coalescing | **WebSockets:** Eliminates ~95% wasted polling traffic and delivers `&lt;50 ms` updates with 100 ms conflation protection. |
| **Multi-Region Writes** | Active-Active Global Consensus | Single-Leader Region per Auction | **Single-Leader Region:** Avoids 150+ ms cross-continent consensus overhead on the critical `&lt;100 ms` bid path. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Identifies concurrency hazards in bidding and designs a clean relational schema plus WebSocket updates.',
    bar: [
      'Recognizes race conditions on concurrent equal bids and proposes DB locking or transactions.',
      'Models core Auctions, Bids, and Users tables with clear bid-placement APIs.',
      'Uses WebSockets instead of 1-second polling for live price updates.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Replaces DB bottlenecks with atomic Redis Lua execution and covers proxy bidding, soft close, and clock skew.',
    bar: [
      'Solves final-second write contention via partitioned Redis Lua + async durable persistence.',
      'Walks cleanly through the proxy-bidding state machine, tie-breaking, and soft-close extensions.',
      'Uses Redis TIME inside Lua to eliminate NTP clock drift across stateless servers.',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Addresses physical network limits, crash durability, edge fan-out backpressure, and settlement failure sagas.',
    bar: [
      'Justifies single-leader region pinning per auction (speed-of-light RTT vs. consensus latency).',
      'Protects accepted bids across Redis crashes (WAIT / Kafka acks=all) and coalesces celebrity fan-out.',
      'Designs versioned timing-wheel settlement sagas with payment failures and second-chance fallbacks.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Online Auction Platform Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Anchor on the Linearizability Invariant:** State upfront that all bids for a given `auction_id` form a strict total order — two concurrent bids can never both think they won, and a valid higher bid can never be silently overwritten.
2. **Quantify the Asymmetry & Contention:** Frame the traffic shape early: 50,000 bids/sec peak concentrated heavily on closing auctions, amplified 50× to **2.5M WebSocket frames/sec** for watchers.
3. **Separate Hot-Path Execution from Cold-Path Persistence:** Execute atomic bid validation, proxy resolution, and soft-close timing in single-threaded partitioned memory (Redis Lua), then stream immutable audit events via Kafka to PostgreSQL.
4. **Proactively Call Out Time & Failure Boundaries:** Flag NTP clock drift, Redis failover data-loss windows, and payment-capture failures during settlement before the interviewer probes for them.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Why add Redis? Just use PostgreSQL optimistic locking with a `version` column!"
* **Junior/Mid Answer:** *"Yes, optimistic locking avoids holding row locks and keeps the stack simple with just PostgreSQL."*
* **Principal Rebuttal:** *"Optimistic locking works great when conflicts are rare (&lt;1%). In the final 10 seconds of a hot auction receiving 1,000+ bids/sec on one row, 99.9% of transactions collide on `version`, triggering massive client/server retry storms and saturating DB CPU. Partitioning by `auction_id` into a single-threaded Redis Lua script turns lock contention into sequential RAM execution at ~0.2 ms per bid."*

#### Trap 2: "Just use `Instant.now()` on the Java/Go API servers to check if a bid arrived before `ends_at`!"
* **Junior/Mid Answer:** *"We sync all our servers with NTP, so comparing server timestamps against `ends_at` is accurate."*
* **Principal Rebuttal:** *"NTP drift routinely causes 50 ms–2,000 ms skew between hosts. If API Server A trails Server B by 500 ms, Server A accepts a 'valid' bid after Server B's settlement timer already closed the auction — creating a legal dispute. Evaluate `redis.call('TIME')` **inside the atomic Lua script** on the auction's single shard so every bid and close check shares one monotonic clock."*

#### Trap 3: "When a bidder places a bid against someone's proxy budget, enqueue a background job to place the counter-bid!"
* **Junior/Mid Answer:** *"Decoupling proxy counter-bids into a Kafka consumer keeps the bid API fast."*
* **Principal Rebuttal:** *"Async proxy counter-bids open a race window where the UI briefly displays the wrong leader and a third bidder can slip between the human bid and the proxy counter-bid. Evaluate standing `max_proxy_cents` **synchronously inside the same atomic Lua transition** so the auction jumps straight to its true equilibrium price with zero intermediate invalid state."*

#### Trap 4: "Make the bidding engine active-active multi-region so global bidders get low latency everywhere!"
* **Junior/Mid Answer:** *"Put Redis/CockroachDB active-active in US, EU, and APAC so users hit their nearest region."*
* **Principal Rebuttal:** *"Strict linearizability across continents requires synchronous cross-region consensus (minimum ~75–150 ms RTT just for speed of light), blowing past our `&lt;100 ms` bid budget — or else CRDT/async replication creates split-brain dual winners! Pin each `auction_id` to a **single home leader region** for writes while terminating TLS and read-only WebSocket edge relays globally."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Concurrent bid races** | *"Use SQL transactions or optimistic `version` locks."* | *"Row locks/CAS melt down on hot closing keys; serialize per `auction_id` via **Redis Lua** + durable log."* |
| **Proxy bidding** | *"Trigger a background worker to auto-bid back."* | *"Async workers introduce race windows; resolve both ceilings **atomically in one Lua state transition**."* |
| **Deadline & soft close** | *"Check `Date.now()` on the API server and run a 1-min cron."* | *"Use **Redis `TIME`** inside Lua against NTP drift + **versioned timing-wheel tokens** for soft-close reschedules."* |
| **Celebrity fan-out** | *"Broadcast every bid to all WebSocket connections."* | *"Use **Sharded Pub/Sub** + **100 ms edge conflation** so 800 bids/sec don't DDoS 100k watchers."* |
| **Multi-region scaling** | *"Run active-active writes in every region."* | *"Pin writes to a **single home leader region** per auction; distribute read-only WebSocket edge POPs globally."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Dealing with Contention](/technical-knowledge/system-design/handling-contention)
- [Real-Time Updates (WebSockets, SSE & Fan-Out)](/technical-knowledge/system-design/real-time-updates)
- [Long-Running Tasks & Distributed Timers](/technical-knowledge/system-design/long-running-tasks)
- [Saga Pattern & Distributed Settlement](/technical-knowledge/system-design/saga-pattern)
- [System Design Knowledge Base](/system-design)
