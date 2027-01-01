---
id: distributed-rate-limiter
title: Design a High-Throughput Distributed Rate Limiter
sidebar_label: 9. Distributed Rate Limiter
description: Staff-level system design breakdown for an ultra-low latency distributed rate limiter protecting microservices against DoS and abusive traffic surges.
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Distributed Rate Limiter

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Medium"
  patterns={[
    { label: 'Dealing with Contention', href: '/technical-knowledge/system-design/rate-limiting-algorithms' },
    { label: 'Scaling Writes', href: '/technical-knowledge/system-design/scaling-writes' },
    { label: 'Scaling Reads', href: '/technical-knowledge/system-design/scaling-reads' },
  ]}
  companies={['Oracle', 'Microsoft', 'Pinterest', 'Apple', 'Stripe']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Distributed Rate Limiter?]
A distributed rate limiter governs how frequently clients can invoke APIs across a horizontally scaled fleet of gateways and services. By enforcing per-client, per-route, and global traffic quotas in sub-millisecond shared state, it sheds abusive surges and denial-of-service (DoS) spikes with HTTP `429` before downstream databases or thread pools collapse.
:::

### Functional Requirements

**Core Requirements**
1. **Multi-Dimension Client Identification:** Identify callers by authenticated user ID (JWT `sub`), client IP (`X-Forwarded-For`), or API key (`X-API-Key`), combined with target route or endpoint (e.g., `POST /checkout`).
2. **Configurable Layered Rate Rules:** Support composable throttling policies (per-user, per-IP, per-endpoint, and global caps) with dynamic runtime updates that take effect without restarting gateways.
3. **Fail-Fast Rejection & Standard Headers:** Reject throttled requests with **HTTP `429 Too Many Requests`** plus `Retry-After`, and return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` on responses.

**Below the Line (Out of Scope)**
- Complex historical analytics dashboards or ad-hoc SQL querying over blocked traffic
- Long-term durable archival of every rate-limit decision
- ML-based bot-farm or behavioral fraud scoring

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and scale numbers drive a Distributed Rate Limiter?"
  hint="Think about critical-path latency budgets, Redis single-node ceilings, failure modes (fail-open vs. fail-closed), and atomic state updates."
>
  <ul>
    <li><strong>Global throughput:</strong> Up to <strong>1M requests/sec</strong> across <strong>100M DAU</strong> (10M+ concurrently active entities in hot windows; 50M+ daily unique keys).</li>
    <li><strong>Latency budget:</strong> <code>&lt;10 ms</code> total gateway overhead (<code>&lt;2 ms</code> p99 for the Redis quota check).</li>
    <li><strong>Availability over strict global consensus:</strong> High availability with eventual cross-region consistency is acceptable; a rate limiter glitch must not take down healthy traffic unintentionally.</li>
    <li><strong>Atomicity under concurrency:</strong> Concurrent gateway pods must execute read-modify-write token updates atomically via Redis Lua scripts.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **User & request volume:** **100M DAU** generating **1M requests/sec** globally across API gateways (with **10M–50M** unique client keys active in short rolling windows).
- **Per-key memory footprint:** A Token Bucket hash or Sliding Window pair uses ~64 bytes (32-byte key + 2 numeric fields/timestamps + Redis object overhead) &rarr; 50M active keys ≈ **3.2 GB RAM** (100M keys ≈ **6.4 GB RAM**), fitting cleanly in an in-memory cluster.
- **Redis shard capacity:** A single Redis primary saturates at roughly **50,000–100,000 Lua checks/sec** (100k–200k primitive ops/sec), requiring **10–20+ Redis Cluster shards** (or local token batching) to sustain 1M RPS with headroom.

**Core Requirements**
1. **Minimal Critical-Path Latency:** Keep rate-limit evaluation under **`<10 ms`** end-to-end (`<2 ms` p99 per Redis round trip).
2. **High Availability & Fault Tolerance:** Survive Redis node crashes cleanly via replica auto-failover and explicit fail-open / fail-closed policy per route criticality.
3. **Race-Free Quota Accounting:** Prevent concurrent gateways from double-spending the last remaining token during burst concurrency.
4. **Compact State Footprint:** Track tens of millions of entities in RAM with automatic TTL eviction (`EXPIRE`).

**Below the Line (Out of Scope)**
- Strict cross-datacenter linearizability for every single token decrement across continents
- Durable cold-storage audit trails for every allowed API call

---

## 2. The Set Up

### Planning the Approach

A distributed rate limiter sits directly on the **synchronous ingress hot path** of every request. Rather than modeling heavy relational schemas, anchor the design around three decisions:
1. **Where enforcement lives** (in-process vs. sidecar/service vs. API gateway edge).
2. **How quota state is stored and mutated atomically** without lock contention or TOCTOU race conditions.
3. **How the system degrades** under Redis shard failures, hot-key floods, and cross-region traffic.

### System Interface & API Contracts

Internal evaluator contract invoked by the API Gateway before forwarding upstream:

```typescript
interface RateLimitCheckRequest {
  clientId: string; // e.g., "usr:94812", "ip:203.0.113.19", or "key:pk_live_..."
  ruleId: string;   // e.g., "checkout_post_100rpm"
}

interface RateLimitDecision {
  passes: boolean;
  remaining: number;
  resetTime: number; // Unix epoch seconds
}

// isRequestAllowed(clientId, ruleId) -> RateLimitDecision
```

Standardized HTTP response headers emitted on allowed and rejected calls:

```http
# Allowed request
HTTP/1.1 200 OK
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1774301980

# Throttled request (fail-fast at gateway)
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Retry-After: 18
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1774301980

{
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "API quota exceeded. Please retry after 18 seconds."
}
```

### Data Flow & Core Entities

1. **Ingress & Identity Extraction:** The L7 API Gateway receives the HTTP request and extracts the primary rate-limit key (`userId` from verified JWT, `X-API-Key`, or client IP from `X-Forwarded-For`) alongside the matched route.
2. **Rule Lookup:** The gateway resolves active throttling rules (burst capacity, refill rate, window size, failure posture) from its local in-memory rule cache.
3. **Atomic Quota Evaluation:** The gateway executes an atomic **Redis Lua script** against the shard owning `{clientId}` to compute refills, check availability, and decrement tokens in one round trip.
4. **Enforce & Annotate:** If allowed, the gateway forwards the request to downstream microservices and injects `X-RateLimit-*` headers; if denied, it short-circuits immediately with `HTTP 429` and `Retry-After`.

| Entity | Key Attributes | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| `Rule` | `ruleId`, `scope`, `route`, `capacity`, `refillRate`, `failPolicy` | Config DB + Gateway Memory | Defines layered quotas and failure mode |
| `Client` | `clientId` (`userId` / `ip` / `apiKey`), `tier` | Extracted per request / JWT | Identifies caller dimension and quota tier |
| `BucketState` | `tokens`, `lastRefillTs` (or `prevCount`, `currCount`) | Redis Cluster Hash (`EXPIRE`) | Mutable per-client quota state in RAM |

---

## 3. High-Level Design

Build the design against each core Functional Requirement, moving from naive approaches to production-grade enforcement.

### 1) Identify Clients & Place the Rate Limiter on the Hot Path

The first architectural decision is **where** client identification and quota evaluation happen.

<SolutionTierAccordion
  tier="bad"
  title="In-Process Rate Limiting Inside Each Application Server"
  summary="Track counters inside local JVM/Node/Go process memory with zero network overhead."
>
  <p><strong>Approach:</strong> Each backend microservice maintains an in-memory map of client counters behind an internal middleware filter.</p>
  <p><strong>Challenges:</strong> There is zero global coordination — behind a round-robin load balancer with <code>N</code> servers, a client silently gets <code>N × limit</code> requests. Worse, malicious floods still traverse the load balancer and consume application worker threads and TLS resources before rejection.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Dedicated Central Rate Limiter Microservice"
  summary="App servers or gateways call a standalone Rate Limiter RPC service backed by Redis."
>
  <p><strong>Approach:</strong> Deploy a dedicated Rate Limiter service cluster that owns rule evaluation and Redis communication, giving it access to rich internal domain/account context.</p>
  <p><strong>Challenges:</strong> Introduces an extra synchronous network hop (often adding <code>&gt;10 ms</code> p99), creates another operational tier that can become a single point of failure, and if called from backend services, still lets rejected traffic penetrate internal compute.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="API Gateway / Edge Reverse Proxy (Envoy / NGINX) + Shared Redis"
  summary="Enforce throttling right at the L7 gateway edge using shared Redis Cluster state."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Integrate rate-limit enforcement directly into the <strong>API Gateway / L7 Proxy layer</strong> (e.g., Envoy rate-limit filter, NGINX, or Kong) communicating over persistent connections with a sharded <strong>Redis Cluster</strong>. Identity is extracted directly from verified JWT claims, <code>X-API-Key</code>, or <code>X-Forwarded-For</code>.</p>
  <p><strong>Trade-offs:</strong> Rejects abusive traffic at the edge before internal service thread pools or DB connections are touched. The trade-off is that edge gateways lack deep application state (solved via JWT claims/headers) and depend tightly on Redis availability.</p>
</SolutionTierAccordion>

### 2) Enforce Configurable Algorithms Without Race Conditions

Choosing the right algorithm balances **burst tolerance**, **boundary fairness**, and **per-key memory footprint**:

| Algorithm | How It Works | Memory / Key | Trade-Off & Best Fit |
| :--- | :--- | :--- | :--- |
| **Fixed Window Counter** | Increments a counter keyed by fixed clock bucket (e.g. `10:01`). | ~1 integer (`O(1)`) | **Boundary Burst Hazard:** 2× limit allowed across `10:00:59` and `10:01:01`. |
| **Sliding Window Log** | Stores every request timestamp in a Redis Sorted Set (`ZSET`). | `O(N)` timestamps | Exact accuracy, but 1,000 req/min × 50M keys explodes RAM into terabytes. |
| **Sliding Window Counter** | Weighted sum: `prevCount × (1 - elapsedFraction) + currCount`. | 2 integers (`O(1)`) | ~99% accuracy with tiny memory; great when smooth rolling limits beat bursts. |
| **Leaky Bucket** | Requests enter a bounded FIFO queue drained at a fixed rate. | Queue / timer (`O(1)`) | Smooths egress traffic, but delays or drops legitimate short bursts. |
| **Token Bucket (Chosen)** | Bucket holds up to `capacity` tokens, refilling at `refillRate/sec`. | 2 numbers (`tokens`, `ts`) | **Industry Standard:** Permits controlled bursts while capping sustained rate; compact Redis Hash + `EXPIRE`. |

Even with Token Bucket selected, **how** you mutate `(tokens, last_refill_time)` in Redis determines whether concurrent requests race.

<SolutionTierAccordion
  tier="bad"
  title="Client-Side Read-Modify-Write (HMGET + Compute + HSET / MULTI-EXEC)"
  summary="Gateway reads bucket state from Redis, computes refill locally, and writes the new count back."
>
  <p><strong>Approach:</strong> Two gateway pods simultaneously run <code>HMGET rate:usr:42 tokens last_refill</code> and both read <code>tokens = 1</code>. Both decrement locally to <code>0</code>, write <code>0</code> back, and admit the request.</p>
  <p><strong>Challenges:</strong> Classic <strong>Time-of-Check to Time-of-Use (TOCTOU)</strong> race condition: even <code>MULTI/EXEC</code> does not prevent two readers from computing against stale state unless wrapped in optimistic <code>WATCH</code> retry loops, which fail catastrophically under hot-key contention.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Atomic Redis Lua Script (Single-Threaded Execution)"
  summary="Execute refill math, threshold check, decrement, and TTL refresh atomically inside Redis."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Redis executes Lua scripts sequentially on its single-threaded command loop — no interleaved commands can observe intermediate state. Store <code>tokens</code> and <code>last_refill</code> in a Redis Hash with <code>EXPIRE 3600</code> so idle keys self-evict automatically.</p>
  <p><strong>Alternative:</strong> When strict rolling smoothing is preferred over burst allowance, use the same atomic Lua pattern with a <strong>Sliding Window Counter</strong> (two integer keys, weighted overlap).</p>
</SolutionTierAccordion>

```lua
-- Token Bucket atomic check-and-consume in Redis Lua
-- KEYS[1]: rate:{clientId}:{ruleId}
-- ARGV[1]: capacity (max burst, e.g., 100)
-- ARGV[2]: refill_rate_per_sec (e.g., 10)
-- ARGV[3]: now_ms (gateway/Redis timestamp in milliseconds)
-- ARGV[4]: ttl_seconds (e.g., 3600)

local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now_ms = tonumber(ARGV[3])
local ttl = tonumber(ARGV[4])

local bucket = redis.call('HMGET', key, 'tokens', 'last_refill')
local tokens = tonumber(bucket[1])
local last_refill = tonumber(bucket[2])

if tokens == nil then
  tokens = capacity
  last_refill = now_ms
else
  local elapsed_sec = math.max(0, (now_ms - last_refill) / 1000.0)
  tokens = math.min(capacity, tokens + (elapsed_sec * refill_rate))
  last_refill = now_ms
end

local allowed = 0
if tokens >= 1.0 then
  tokens = tokens - 1.0
  allowed = 1
end

redis.call('HMSET', key, 'tokens', tokens, 'last_refill', last_refill)
redis.call('EXPIRE', key, ttl)

local reset_sec = math.ceil((capacity - tokens) / refill_rate)
return { allowed, math.floor(tokens), reset_sec }
```

### 3) Reject Excess Requests Fast with HTTP 429

<SolutionTierAccordion
  tier="good"
  title="Queue Excess Requests at the Gateway Until Tokens Refill"
  summary="Hold throttled connections open in an internal proxy buffer and drain at the allowed rate."
>
  <p><strong>Approach:</strong> Instead of rejecting bursts, park excess HTTP requests in a bounded gateway queue and dispatch them as tokens replenish.</p>
  <p><strong>Challenges:</strong> At 1M RPS, holding sockets open exhausts ephemeral ports, file descriptors, and proxy heap within seconds. Worse, client HTTP timeouts trigger automated retries while original requests sit queued, compounding into a retry storm.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Fail-Fast HTTP 429 with Retry-After & X-RateLimit-* Headers"
  summary="Immediately shed excess load at the edge with explicit backoff guidance."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Return <code>HTTP 429 Too Many Requests</code> immediately with <code>Retry-After</code>, <code>X-RateLimit-Limit</code>, <code>X-RateLimit-Remaining: 0</code>, and <code>X-RateLimit-Reset</code>. Well-behaved SDKs parse <code>Retry-After</code> and back off with jitter instead of hammering retries.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="rate-limiter" title="Distributed Rate Limiter Gateway & Token Bucket Topology" />

<PatternCallout
  pattern="Dealing with Contention"
  href="/technical-knowledge/system-design/rate-limiting-algorithms"
  summary="Because millions of concurrent requests contend on shared quota counters, the system eliminates lock queues by sharding keys consistently across Redis Cluster and running read-modify-write math inside single-threaded Lua scripts."
/>

---

## 4. Potential Deep Dives

### 1) Scaling to 1 Million RPS with Sharding & Local Token Batching

A single Redis instance tops out around **50,000–100,000 Lua evaluations/sec** (~100k–200k raw commands/sec). Sustaining **1M RPS** requires horizontal partitioning and optional local amortization:
- **Redis Cluster Sharding:** Partition keys across **16,384 hash slots** across **10–20+ primary shards** (each paired with replicas). Use `{clientId}` hash tags (e.g., `rate:{usr:94812}:checkout`) so all rules belonging to one client co-locate on the same shard and can be evaluated in a single pipelined round trip.
- **Local Token Batching (Amortization for Extreme Scale):** For massive read-heavy APIs or ultra-hot tiers, gateways can reserve a micro-batch of tokens from Redis (e.g., `tokens = tokens - 50` in one Lua call) and serve the next 50 checks locally from an atomic CPU counter (`AtomicInteger`) in **`~0.001 ms`**. Trade-off: if a gateway crashes before draining its batch, unused tokens are lost (or allow slight overshoot across pods), which is acceptable for high-volume non-billing limits.

### 2) High Availability & Fault Tolerance: Fail-Open vs. Fail-Closed

What happens when a Redis shard times out (`>5 ms`) or suffers a network partition? There is no universal answer — the correct choice depends on the blast radius of the protected endpoint.

<SolutionTierAccordion
  tier="good"
  title="Fail-Open (Default Allow on Rate-Limiter Failure)"
  summary="Log, emit Prometheus alerts, and forward requests if Redis fails or times out."
>
  <p><strong>Approach:</strong> Wrap Redis checks in an aggressive timeout (<code>2–5 ms</code>) and circuit breaker. If Redis is unreachable, allow traffic through so a rate-limiter outage never triggers a company-wide revenue outage.</p>
  <p><strong>Trade-offs:</strong> Maximizes uptime for normal traffic, but leaves downstream databases unprotected if the Redis failure coincides with a malicious spike or buggy client retry loop.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Fail-Closed (Reject with 503/429 on Rate-Limiter Failure)"
  summary="Block requests when quota state cannot be verified, backed by aggressive HA."
>
  <p><strong>Approach:</strong> Reject unverified requests when Redis is unavailable. Essential for high-security or fragile write paths (<code>POST /login</code> credential stuffing, <code>POST /payments/charge</code>, or expensive fan-out social/AI endpoints).</p>
  <p><strong>Mitigation:</strong> Minimize outage probability via multi-AZ <strong>Redis Cluster master-replica auto-failover</strong>, health-checked connection pools, and automated failover alerts.</p>
</SolutionTierAccordion>

- **Principal Recommendation:** Configure `failPolicy` **per rule**. Use **Fail-Closed** for auth, payments, and expensive write mutations (backed by multi-AZ Redis replicas + Sentinel/Cluster failover), and **Fail-Open** with a fallback in-process safety limiter for general read APIs so a single cache hiccup never causes a total outage.

### 3) Minimizing Critical-Path Latency (`<10 ms` Overhead)

- **Persistent Connection Pooling:** Opening fresh TCP + TLS connections per request adds **20–50 ms** — blowing the entire `<10 ms` budget before Redis even runs Lua. Gateways must maintain pre-warmed persistent connection pools (or multiplexed RESP3/Envoy channels) to every Redis shard.
- **Multi-Region Edge Deployment:** Deploy API gateways and local Redis clusters in every geographic region (`us-east`, `eu-west`, `ap-southeast`) so quota checks stay local (`<2 ms` RTT). Cross-region synchronization runs asynchronously (eventual consistency), avoiding `80–150 ms` transoceanic round trips on the hot path.
- **Redis Pipelining:** When a single API call must satisfy layered rules (e.g., per-user + per-endpoint + tenant), pipeline all Lua `EVALSHA` calls in a single network packet instead of sequential round trips.

### 4) Handling Hot Keys, Shared-NAT IPs & Abusive Bursts

- **Legitimate Hot Keys / Heavy Tenants:** A viral event or enterprise customer can hammer a single Redis shard (`hot key`). Mitigate legitimate bursts with **client-side SDK rate limiting** (exponential backoff + full jitter), **request batching endpoints**, **higher dedicated quota tiers**, or **sharded keys** (`rate:{clientId}:shard_k` across `K` shards with `limit / K` per shard).
- **Abusive / DoS Traffic:** Repeatedly querying Redis for an already-banned attacker wastes Redis CPU. Cache confirmed abusers in a short-lived **local gateway auto-blocklist** (e.g., 30–60s TTL populated when `429` rates spike or on Redis misses), backed at L3/L4/L7 by edge DDoS scrubbing (Cloudflare / AWS Shield).
- **Shared-NAT / Corporate Proxy IPs:** Thousands of legitimate employees or mobile carrier subscribers share a single egress IPv4 address. Set generous IP-level thresholds for public endpoints and switch to `userId` or `X-API-Key` keys immediately once authenticated.

### 5) Dynamic Rule Configuration Without Gateway Restarts

<SolutionTierAccordion
  tier="good"
  title="Poll-Based Config Sync (Every ~30 Seconds)"
  summary="Gateways periodically poll a central rules database or S3/CDN config bundle."
>
  <p><strong>Approach:</strong> Each API gateway polls the Rules Service (or versioned JSON manifest) every 30 seconds and swaps an immutable in-memory rule table atomically.</p>
  <p><strong>Challenges:</strong> Dead simple and partition-tolerant, but introduces up to a <strong>30-second propagation delay</strong> — painful if an on-call engineer needs to throttle a runaway scraper immediately.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Push-Based Config Sync (ZooKeeper / etcd / Redis Pub/Sub) + Poll Fallback"
  summary="Propagate emergency quota updates across all gateways within 1–2 seconds."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Store rules in a strongly consistent coordination store (<strong>ZooKeeper</strong> or <strong>etcd</strong> watches, or <strong>Redis Pub/Sub</strong> invalidation signals) that pushes rule deltas to every gateway within seconds, backed by a 60-second background poll as a safety net against missed push events.</p>
  <p><strong>Trade-offs:</strong> Slightly higher operational complexity (handling partial push failures, schema validation before broadcast, and canary rollouts so a bad rule does not accidentally set `capacity = 0` globally).</p>
</SolutionTierAccordion>

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Covers core HLD components, selects a reasonable algorithm, and places shared state in Redis.',
    bar: [
      'Places the rate limiter at the API Gateway rather than isolated app-server memory.',
      'Explains Token Bucket or Sliding Window Counter and emits HTTP 429 + Retry-After.',
      'Recognizes Redis shared state and basic sharding by client key.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Moves rapidly through algorithms into concurrency safety, Redis Cluster scaling, and operational trade-offs.',
    bar: [
      'Solves read-modify-write races with atomic Redis Lua scripts (EVALSHA) + TTL cleanup.',
      'Sizes Redis Cluster shards (~50k–100k checks/s/shard) to reach 1M RPS with persistent connection pooling.',
      'Articulates Fail-Open vs. Fail-Closed policies, hot-key mitigation, and push vs. poll rule updates.',
    ],
  }}
  staff={{
    ratio: '40% breadth / 60% depth',
    summary: 'Drives proactively with production scars: multi-region eventual consistency, blast-radius isolation, and Day-2 ops.',
    bar: [
      'Designs multi-region local enforcement vs. global quota drift trade-offs without cross-WAN locks.',
      'Combines local token batching, gateway auto-blocklists, and shared-NAT protections under real attack traffic.',
      'Covers canary rule rollouts, clock-skew safety, adaptive load shedding, and observability SLIs.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Distributed Rate Limiter Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Critical-Path Invariant:** A rate limiter sits in front of every request — **bounded tail latency (`<10 ms` overhead) and blast-radius containment** matter more than exact global linearizability across continents.
2. **Anchor with Capacity Math:** 1M RPS across 50M active keys ≈ **3.2 GB RAM** (~64 B/key). Since one Redis primary tops out around 50k–100k Lua calls/sec, you need **10–20+ Redis Cluster shards** with pre-warmed connection pools.
3. **Call Out the Concurrency & Failure Boundaries Early:** Proactively flag the read-before-write TOCTOU race (solved via single-threaded Redis Lua) and clarify per-route **Fail-Open vs. Fail-Closed** behavior before the interviewer asks.
4. **Include Day-2 Operations:** Mention safe canary rollouts for dynamic rule pushes (avoiding `limit=0` global outages), shared-NAT IP nuances, and gateway-level `429` metrics.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "Can't we just use Redis `GET`, check the limit in our gateway code, and call `DECR` inside a `MULTI/EXEC` block?"
* **Junior/Mid Answer:** *"Yes, `MULTI/EXEC` makes Redis transactions atomic, so the counter won't race."*
* **Principal Rebuttal:** *"`MULTI/EXEC` only batches queued commands — it does **not** make a read-then-compute-then-write atomic! Two gateways reading `tokens = 1` before queuing `SET` will both allow the request. You must execute the entire check, refill, decrement, and `EXPIRE` inside a single **Redis Lua script (`EVALSHA`)**, which runs atomically on Redis's single-threaded event loop."*

#### Trap 2: "Just use a Fixed Window Counter with `INCR` and `EXPIRE 60`, or a Redis `ZSET` Sliding Window Log for exactness!"
* **Junior/Mid Answer:** *"Fixed Window `INCR` is super fast and `ZSET` gives exact sliding accuracy."*
* **Principal Rebuttal:** *"Fixed Window allows a **2× boundary burst** (`100` reqs at `:59` + `100` reqs at `:01`), while a `ZSET` Sliding Window Log stores every timestamp (`O(N)` memory) — at 50M keys × 1,000 reqs, that explodes into **hundreds of gigabytes of RAM**. Use **Token Bucket** (or **Sliding Window Counter**), which needs only **2 numbers per key** (~3.2 GB total) and enforces smooth, burst-bounded quotas in `O(1)` time."*

#### Trap 3: "Should the rate limiter always Fail-Closed so attackers can't overwhelm our backend during a Redis crash?"
* **Junior/Mid Answer:** *"Yes, always Fail-Closed — otherwise your backend databases get DDoSed when Redis goes down."*
* **Principal Rebuttal:** *"Blindly failing closed turns a transient Redis blip into a **100% self-inflicted company outage** for paying customers! Make `failPolicy` configurable per rule: **Fail-Closed** on auth (`/login`), payments, and costly write paths (backed by multi-AZ Redis Cluster replicas), and **Fail-Open** with a lightweight in-process emergency cap on general read APIs."*

#### Trap 4: "To enforce a strict global limit across US, EU, and APAC, let's share one central Redis Cluster or lock across regions!"
* **Junior/Mid Answer:** *"Yes, one central Redis guarantees users can't bypass limits by hitting multiple regions."*
* **Principal Rebuttal:** *"A cross-region round trip adds **80–150 ms** to every single API call, obliterating your `<10 ms` latency budget! Keep rate-limit checks **local to each region's Redis Cluster** (`<2 ms`) and accept **eventual consistency** (async state gossip or split regional quota budgets) — unless a specific security endpoint explicitly demands strict centralized enforcement."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Placement** | "Put rate limiting in backend middleware or a central service." | "Enforce at the **L7 API Gateway** so `429`s shed load before consuming backend threads or DB connections." |
| **Concurrency safety** | "Use Redis `INCR` or `MULTI/EXEC`." | "Read-modify-write races under concurrency; run refill + check + `EXPIRE` inside an atomic **Redis Lua script**." |
| **Scaling beyond 100k RPS** | "Use one big Redis server." | "Shard across **Redis Cluster (16,384 slots, 10–20+ shards)** using `{clientId}` hash tags, persistent pools, and optional local token batching." |
| **Outage posture** | "Always fail-open (or always fail-closed)." | "Per-rule **Fail-Closed** for auth/payments/fragile writes, **Fail-Open** (+ local fallback cap) for general traffic." |
| **Hot keys & bad actors** | "Redis handles all traffic equally." | "Cache confirmed abusers in a **gateway auto-blocklist**, shard hot keys, apply edge DDoS scrubbing, and relax shared-NAT IP caps." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Rate Limiting Algorithms](/technical-knowledge/system-design/rate-limiting-algorithms)
- [Handling Contention](/technical-knowledge/system-design/handling-contention)
- [Scaling Writes](/technical-knowledge/system-design/scaling-writes)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [System Design Knowledge Base](/system-design)
