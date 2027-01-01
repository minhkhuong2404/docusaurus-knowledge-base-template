---
id: distributed-cache
title: Design a Distributed In-Memory Cache Like Redis
sidebar_label: 20. Distributed Cache
description: Staff-level system design breakdown for a high-performance distributed in-memory key-value cache with consistent hashing, 16,384 hash slots, W-TinyLFU eviction, Meta Leases, hot-key mitigation, and primary-replica failover.
tags: [system-design, problem-breakdowns, caching-strategies, sharding, redis, memcached, consistent-hashing]
---

import SystemDesignArchitectureDiagram from '@site/src/components/SystemDesignArchitectureDiagram';
import {
  ProblemBreakdownHeader,
  TryItYourselfPrompt,
  SolutionTierAccordion,
  PatternCallout,
  LevelExpectationsGrid,
} from '@site/src/components/ProblemBreakdownWidgets';

# Distributed In-Memory Cache

<ProblemBreakdownHeader
  category="Common Problems"
  difficulty="Hard"
  patterns={[
    { label: 'Caching Strategies', href: '/technical-knowledge/system-design/caching-strategies' },
    { label: 'Sharding & Partitioning', href: '/technical-knowledge/system-design/sharding-partitioning' },
  ]}
  companies={['Meta', 'Amazon', 'Google', 'Redis', 'Cloudflare']}
  estimatedTime="45 min"
/>

## 1. Understanding the Problem

:::info[What is a Distributed In-Memory Cache?]
A distributed in-memory cache (such as Redis Cluster, Memcached, Amazon ElastiCache, or Meta's TAO/McRouter) is a horizontally sharded RAM-first key-value store that sits between application services and durable databases to serve reads and writes in sub-millisecond tail latency, absorb burst traffic, and protect backing OLTP storage from connection and I/O exhaustion.
:::

> **Reference:** [Sujeet Pro — Distributed Cache Design](https://sujeet.pro/articles/distributed-cache-design)

### Functional Requirements

**Core Requirements**
1. **Sub-Millisecond Key-Value Operations:** Clients execute `get(key)`, `put(key, value, ttl)`, and `delete(key)` against arbitrary byte payloads.
2. **Configurable Eviction Policies:** When a shard reaches its memory budget (`maxmemory`), it deterministically evicts cold entries using LRU, LFU, or scan-resistant W-TinyLFU.
3. **Automatic Key Expiration (TTL):** Entries expire automatically once their Time-To-Live elapses without stalling request threads.
4. **Horizontal Scalability:** Add or remove cache shards dynamically while minimizing key remapping and database miss storms.
5. **High Availability & Failover:** Replicate shards across Availability Zones and automatically promote replicas on primary failure.

**Below the Line (Out of Scope)**
- Rich multi-table SQL joins, secondary indexes, or analytical aggregations
- Cross-region multi-master conflict-free replicated data types (CRDTs)
- Full ACID durability across cluster-wide power loss (cache is an acceleration tier, not a primary ledger)
- Embedded user-defined stored-procedure sandboxes beyond bounded atomic Lua/script execution

<TryItYourselfPrompt
  title="First Question — Pause & Think"
  question="Before scrolling further, what Non-Functional Requirements and hardware sizing limits govern a 10 TB distributed cache?"
  hint="Think beyond raw RAM division: consider p99 latency, NIC bandwidth, single-core command ceilings, and fork() Copy-on-Write headroom."
>
  <ul>
    <li><strong>Tail latency:</strong> Intra-AZ <code>p99 &lt; 1 ms</code> for single-key reads and writes.</li>
    <li><strong>Cluster throughput:</strong> <strong>5,000,000 ops/sec</strong> (80% reads, 20% writes) across hundreds of shards.</li>
    <li><strong>Memory headroom:</strong> Cap RAM at <strong>75–80%</strong> (51.2 GB usable on a 64 GB node) to prevent OS swapping and leave space for replication buffers and <code>fork()</code> Copy-on-Write snapshots.</li>
    <li><strong>NIC &amp; CPU physics:</strong> A <code>10 Gbps</code> NIC saturates near ~1.1 GB/s (~110k reads/sec at 10 KB payloads), and a single-threaded shard event loop caps near ~100k–150k ops/sec.</li>
    <li><strong>Zero fragmentation crashes:</strong> Use Slab Allocation or <code>jemalloc</code> active defragmentation so mixed key sizes never trigger spurious OOMs.</li>
  </ul>
</TryItYourselfPrompt>

### Non-Functional Requirements

**Back-of-the-Envelope Scale**
- **Total ingress throughput:** **5,000,000 operations/sec** (4M reads/sec, 1M writes/sec at an 80/20 read-write ratio).
- **Active working set:** **10 TB** of cached keys, values, and metadata.
- **Node sizing & memory cap:** Standard cloud cache nodes with **64 GB RAM** and **10 Gbps NICs**. Capping RAM at **80%** to avoid Linux `kswapd` stalls and leave `fork()` CoW headroom yields `64 GB × 0.80 = 51.2 GB` usable RAM per node.
- **Shard & node count:** `10 TB / 51.2 GB ≈ 200 primary shards`. With 1 replica per shard (2x replication across AZs), the fleet requires **400 total nodes** (~25,000 ops/sec average per primary shard, leaving 4x–6x burst headroom below the ~150k single-core ceiling).

**Core Requirements**
1. **Sub-Millisecond Latency:** Maintain **`&lt;1 ms` p99** intra-AZ latency for `get`, `put`, and `delete`.
2. **High Throughput & Predictable Tail:** Sustain **millions of ops/sec** without stop-the-world GC pauses or kernel lock contention.
3. **Memory Safety & Efficiency:** Minimize per-key overhead (~64–96 bytes metadata) and eliminate external memory fragmentation.
4. **Database Shielding & Fault Tolerance:** Survive node crashes, resharding, hot keys, and stale-set races without triggering cascading database collapse.

**Below the Line (Out of Scope)**
- Kernel-bypass DPDK / eBPF / XDP packet pipelines (covered in Staff expectations)
- Persistent memory (PMEM) tiered NVMe spill-over engines

---

## 2. The Set Up

### Planning the Approach

A distributed cache is a **latency-critical, memory-bound storage fabric**. Spend minimal time on user schemas and anchor the design around:
1. The **client-to-shard routing contract** (avoiding extra network hops and handling topology shifts).
2. **In-node data structures & memory allocators** that guarantee `O(1)` operations without fragmentation.
3. **Cache-to-database coherence topologies** and failure protections (leases, stampede guards, hot-key defenses).

### System Interface & API Contracts

Clients interact over a persistent pipelined binary TCP protocol (e.g., Redis RESP3 or Memcached binary protocol) or a typed RPC wrapper:

```java
// Client Driver Interface (Smart Topology-Aware Client)
public interface DistributedCacheClient {
    CacheResult get(String key);
    boolean put(String key, byte[] value, long ttlSeconds);
    boolean delete(String key);

    // Lease-aware primitives to prevent stale-set races and thundering herds
    LeaseResult getWithLease(String key);
    boolean putWithLease(String key, byte[] value, long ttlSeconds, long leaseToken);
}
```

Wire-level protocol exchange (RESP3-style request / redirection / lease flow):

```text
# 1. Standard Read
GET user:{9481}:profile
-> $128\r\n<binary payload>\r\n

# 2. Cluster Slot Redirection during Live Migration
GET user:{9481}:profile
-> -MOVED 11428 10.0.4.19:6379

# 3. Lease-Protected Cache-Aside Read Miss & Set
GET_LEASE item:42
-> MISS lease_token=88412
SET_LEASE item:42 <payload> EX 300 LEASE 88412
-> +OK   (or -LEASE_INVALIDATED if an intervening DELETE arrived)
```

### Data Flow & Core Entities

#### End-to-End Request Lifecycle
1. **Route:** The topology-aware client driver hashes `key` locally via `CRC16(key) % 16384` (or MurmurHash3 on a consistent hash ring) to resolve the owning primary shard in **O(1)** without a proxy hop.
2. **Lookup & Expire:** The owning shard executes a lock-free/single-threaded hash-table lookup, performs **lazy expiration** if `now > expiresAt`, and updates eviction metadata (`W-TinyLFU` / `LRU`).
3. **Evict (If Full):** On `put`, if `used_memory >= maxmemory`, the eviction engine samples or pops cold victim keys before inserting.
4. **Replicate:** Primary writes the mutation to its in-memory replication backlog and streams it asynchronously over TCP to its AZ replica(s).

#### Core Architectural Reference Tables

**1. Deployment Models: Co-Located (L1) vs. Dedicated Cluster (L2)**

| Architectural Dimension | Co-Located / In-Process Cache (Caffeine, Local Memcached) | Dedicated Cache Cluster (Redis Cluster, ElastiCache) |
| :--- | :--- | :--- |
| **Access Latency** | **~50–200 ns** (direct heap dereference; zero network RTT or serialization). | **~0.5–2 ms** (TCP socket hop + RESP/Protobuf serialization). |
| **Coherence** | **Low:** Each pod holds an isolated copy; invalidating across 200 pods requires a Pub/Sub mesh. | **High:** Single authoritative shard per key; one `DEL` updates visibility for all callers. |
| **Memory Efficiency** | **Duplicated:** Hot keys are copied into every pod's RAM, inflating JVM GC pause times. | **Consolidated:** Each key lives once per primary shard (+ replica), maximizing working set. |
| **Scaling Coupling** | **Coupled:** Scaling compute pods scales cache RAM; rolling deploys wipe local caches cold. | **Decoupled:** Cache RAM and app CPU scale independently; deploys never flush cache state. |
| **Production Sweet Spot** | L1 Near-Cache for ultra-hot keys (feature flags, celebrity posts) with 1–3 s micro-TTL. | Primary L2 shared cache for sessions, feeds, counters, rate limiters, and leases. |

**2. Eviction Policies & Underlying Data Structures**

| Eviction Policy | Underlying Data Structure | Complexity & Production Behavior |
| :--- | :--- | :--- |
| **LRU (Least Recently Used)** | Hash Map + Doubly Linked List | `O(1)` `get`/`put`. Vulnerable to **scan pollution**: a single batch scan flushes the hot working set. |
| **LFU (Least Frequently Used)** | Hash Map + Frequency Buckets (Doubly Linked Lists) | `O(1)` `get`/`put`. Suffers **historical bias**: once-popular keys linger forever unless decayed over time. |
| **W-TinyLFU (Window TinyLFU)** | TinyLFU Admission Filter (4-bit Count-Min Sketch) + Segmented LRU (`SLRU`) | Near-optimal hit ratio & **scan resistance**. New items enter a tiny 1% Window LRU and only enter the 99% Main SLRU if frequency beats the victim. Used by Caffeine & modern caches. |

**3. Cache Access & Write Topologies**

| Pattern | Read / Write Path | Consistency & Latency Trade-Off |
| :--- | :--- | :--- |
| **Cache-Aside (Lazy)** | App reads cache; on miss, queries DB & populates cache. Writes update DB and **`DEL`** cache. | Best for general read-heavy workloads; susceptible to stale-set races unless paired with **Leases** or **CDC**. |
| **Read-Through** | Inline cache/proxy (e.g., Meta McRouter/TAO) fetches from DB on miss transparently. | Simplifies app code and centralizes single-flight coalescing inside the caching tier. |
| **Write-Through** | App writes synchronously to cache + DB before returning success. | Strong cache freshness, but doubles write latency and pollutes RAM with unread writes. |
| **Write-Behind (Write-Back)** | Writes return in `&lt;1 ms` after updating cache; background workers batch-flush dirty keys to DB. | Crucial for high-velocity counters (views, likes); risks data loss if primary + replica crash pre-flush. |
| **Refresh-Ahead** | Background worker asynchronously reloads hot keys when remaining TTL crosses ~80% elapsed. | Eliminates tail-latency miss spikes on predictable hot keys at the cost of extra background DB reads. |

---

## 3. High-Level Design

Build the architecture against the core Functional Requirements, evolving from naive single-tier solutions toward a production-ready sharded cluster.

### 1) Sub-Millisecond Key-Value Storage, Eviction & TTL Expiration

<SolutionTierAccordion
  tier="bad"
  title="Global-Lock Hash Table + Naive LRU + Stop-the-World Expiration Sweep"
  summary="Coarse mutex locking on a standard heap map with synchronous full-scan TTL cleanup."
>
  <p><strong>Approach:</strong> Wrap a standard language map in a global <code>ReentrantReadWriteLock</code>, evict with strict LRU, and run a periodic background timer that locks the entire map to delete expired keys.</p>
  <p><strong>Challenges:</strong> Lock contention destroys multi-core throughput; standard malloc/free across mixed object sizes causes severe <strong>external memory fragmentation</strong> and OOM crashes despite free OS RAM; and full-table TTL sweeps stall tail latency far past <code>&lt;1 ms</code>.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Single-Threaded Shard Event Loop + W-TinyLFU + Slab / jemalloc + Hybrid TTL"
  summary="Eliminate locks via partitioned single-threaded event loops, fragmentation-safe allocators, and bounded randomized TTL expiry."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Partition each host into independent single-threaded shards (or run Redis's non-blocking <code>epoll</code>/<code>kqueue</code> event loop per core) so commands execute sequentially with zero mutex contention. Manage memory via fixed-size <strong>Slab Classes</strong> (Memcached) or <strong><code>jemalloc</code> with active defragmentation</strong> (Redis). Combine <strong>W-TinyLFU</strong> (or approximated-LRU with 5–10 random samples) for eviction with <strong>Hybrid TTL Expiration</strong>:</p>
  <ul>
    <li><strong>Lazy Expiration:</strong> Check <code>now &gt; expiresAt</code> on read; delete and return miss immediately.</li>
    <li><strong>Active Bounded Sampling:</strong> Every 100 ms, sample 20 random keys with TTLs; delete expired ones, and repeat only if &gt;25% were expired (capping CPU to &lt;25% of event-loop time).</li>
  </ul>
  <p><strong>Challenges:</strong> Single-threaded execution means a single slow <code>KEYS *</code> or unbounded Lua script blocks every queued client on that shard — enforce <code>O(1)</code> commands and cursor-based <code>SCAN</code>.</p>
</SolutionTierAccordion>

### 2) Horizontal Scaling & Sharding Across Hundreds of Nodes

<SolutionTierAccordion
  tier="bad"
  title="Static Modulo Hashing (hash(key) % N)"
  summary="Route keys directly by dividing the key hash by the number of cache servers."
>
  <p><strong>Approach:</strong> Compute <code>shard = MurmurHash3(key) % N</code> across 200 nodes.</p>
  <p><strong>Challenges:</strong> When a single node crashes or scales (<code>N=200</code> &rarr; <code>N=199</code>), nearly <strong>100% of keys remap</strong> simultaneously (<code>hash % 199 != hash % 200</code>), triggering a fleet-wide miss storm that slams the backing database with 100x read traffic (<strong>Cascading Failure</strong>).</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="good"
  title="Consistent Hashing Ring with Virtual Nodes"
  summary="Map keys and 100–256 virtual tokens per physical server onto a 2^32 - 1 ring."
>
  <p><strong>Approach:</strong> Map servers and keys onto a circular <code>0 .. 2^32 - 1</code> hash ring. Assign <strong>100–256 virtual nodes</strong> per physical host (e.g., <code>Node1#v1..v256</code>) and route via persistent client-side TCP pools (eliminating proxy hops).</p>
  <p><strong>Challenges:</strong> Adding or removing a node remaps only <code>K / N</code> keys (~0.5% on a 200-node cluster) and keeps key variance within ~2%. However, migrating explicit key ownership cleanly during zero-downtime live rebalancing requires custom ring-version coordination across clients.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Deterministic 16,384 Hash Slots (Redis Cluster Model) + Smart Client Driver"
  summary="Partition the keyspace into 16,384 explicit slots via CRC16(key) mod 16,384 with zero-hop client routing."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Partition the entire keyspace into <strong>16,384 deterministic Hash Slots</strong> using <code>slot = CRC16(key) % 16384</code>. Smart clients cache the slot-to-primary routing table locally and issue direct pipelined TCP requests in ~0.4 ms (saving ~0.5 ms vs. a Twemproxy/Envoy hop). Operators migrate individual slots live with <code>CLUSTER SETSLOT</code> while clients follow <code>-ASK</code> / <code>-MOVED</code> redirects seamlessly.</p>
  <p><strong>Multi-Key Locality:</strong> Brace-enclosed <strong>Hash Tags</strong> (e.g., <code>user:&#123;9481&#125;:profile</code> and <code>user:&#123;9481&#125;:orders</code>) force Redis to hash only the substring inside <code>&#123;...&#125;</code>, guaranteeing co-location on the same shard for atomic <code>MGET</code> or Lua transactions.</p>
  <p><strong>Challenges:</strong> Requires careful hash-tag discipline — putting a coarse tenant ID inside <code>&#123;...&#125;</code> creates giant hot shards.</p>
</SolutionTierAccordion>

### 3) High Availability, Replication & Failover

<SolutionTierAccordion
  tier="good"
  title="Synchronous Primary-Replica Replication"
  summary="Block every put() until all replicas acknowledge the mutation over cross-AZ TCP."
>
  <p><strong>Approach:</strong> Primary waits for replica <code>ACK</code> before returning <code>+OK</code> to the client.</p>
  <p><strong>Challenges:</strong> Cross-AZ network RTT (0.5–2 ms+) and replica jitter sit directly on the write critical path, violating the <code>&lt;1 ms</code> p99 SLA and stalling writes whenever one replica degrades.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Asynchronous Primary-Replica Replication + Quorum Epoch Failover"
  summary="Acknowledge writes in sub-millisecond RAM, stream asynchronously to cross-AZ replicas, and promote via quorum."
  defaultOpen={true}
>
  <p><strong>Approach:</strong> Primary commits to RAM immediately and streams mutations asynchronously via a circular replication backlog to 1–2 cross-AZ replicas (using partial resync <code>PSYNC</code> on transient disconnects). When a primary misses heartbeats beyond <code>cluster-node-timeout</code> (e.g., 5 s), a quorum of primary shards elects the replica with the highest <code>replication_offset</code> and bumps <code>configEpoch</code> to fence stale leaders.</p>
  <p><strong>Challenges:</strong> Async replication has a tiny window (a few milliseconds) of acknowledged-write loss if a primary dies before streaming; also requires a <strong>cold-cache warm-up protocol</strong> when spinning up empty replacements.</p>
</SolutionTierAccordion>

<SystemDesignArchitectureDiagram systemType="in-memory-cache" title="Distributed In-Memory Cache Cluster Architecture" />

<PatternCallout
  pattern="Caching Strategies"
  href="/technical-knowledge/system-design/caching-strategies"
  summary="A distributed cache only protects the database when topology-aware sharding (consistent hashing / 16,384 slots) is paired with strict coherence guards — Lease tokens or CDC invalidation, single-flight stampede protection, and L1/salted hot-key defenses."
/>

---

## 4. Potential Deep Dives

### 1) Consistent Hashing Rings vs. Redis Cluster 16,384 Hash Slots

While Memcached ecosystems (Ketama client rings, Meta McRouter) map keys onto a continuous $2^{32}-1$ **Consistent Hashing Ring** with 100–256 virtual nodes per host, **Redis Cluster** explicitly divides the keyspace into **16,384 Hash Slots**:

$$\text{Hash Slot} = \text{CRC16}(\text{key}) \bmod 16,384$$

| Dimension | Consistent Hashing Ring + Virtual Nodes | Redis Cluster 16,384 Hash Slots |
| :--- | :--- | :--- |
| **Mapping Mechanism** | Keys & 100–256 virtual tokens/server mapped onto `0 .. 2^32 - 1`. | Fixed `CRC16(key) % 16384` buckets explicitly assigned to primaries. |
| **Rebalancing Granularity** | Implicit boundary shifts when a node joins/leaves (`K/N` keys move). | Explicit atomic slot migration (`CLUSTER SETSLOT MIGRATING/IMPORTING`). |
| **Client Topology Discovery** | External registry (ZooKeeper / etcd) or proxy config push. | Built-in gossip state + `-MOVED` / `-ASK` inline client redirects. |
| **Multi-Key Atomicity** | Typically single-key only across shards. | Supported on one shard via `{hash_tag}` co-location. |

**Why exactly 16,384 ($2^{14}$) instead of 65,536 ($2^{16}$)?**
1. **Gossip Heartbeat Bitmap Size:** Every Redis Cluster node exchanges cluster membership and slot ownership inside periodic gossip `PING`/`PONG` packets. At **16,384 slots**, the slot-ownership bitmap is `16,384 / 8 = 2 KB` per heartbeat. At 65,536 slots, every heartbeat balloons to `8 KB`, saturating internal cluster bandwidth across hundreds of nodes.
2. **Practical Cluster Ceiling:** Gossip convergence limits Redis Cluster to ~1,000 primaries; 16,384 slots still provide `&ge;16` discrete slots per node for smooth load balancing.

### 2) Cache Invalidation, Stale-Set Race Conditions & Meta's Lease Mechanism

In standard **Cache-Aside** (`Update DB -> Delete Cache`), a slow read overlapping a concurrent write triggers the **Stale-Set Race Condition**:

1. `t1`: Reader Thread misses cache (`GET item:42` &rarr; `MISS`).
2. `t2`: Reader queries DB and reads old value `v1` (`\$100`), then hits a 50 ms JVM GC pause or network stall.
3. `t3–t4`: Writer Thread updates DB to `v2` (`\$150`) and sends `DEL item:42` (cache is already empty &rarr; no-op).
4. `t5`: Reader wakes up and executes `SET item:42 = v1`, **permanently poisoning the cache with `\$100`** until TTL expires.

<SolutionTierAccordion
  tier="bad"
  title="Write Updates Cache (SET) or Naive Delete-on-Write Without Fencing"
  summary="Rely solely on application-level SET or DEL calls after DB commits."
>
  <p><strong>Approach:</strong> Application writes to the DB and issues <code>SET key value</code> or <code>DEL key</code> directly from the request thread.</p>
  <p><strong>Challenges:</strong> Concurrent <code>SET</code>s reorder across the network (<code>W2</code> overwrites <code>W1</code> in DB, but <code>W1</code> arrives last in Redis). Even <code>DEL</code> fails when a paused reader writes stale <code>v1</code> after the delete completes.</p>
</SolutionTierAccordion>

<SolutionTierAccordion
  tier="great"
  title="Meta 64-Bit Lease Tokens + Debezium CDC Versioned Invalidation"
  summary="Fence out stale readers using cache-issued Lease tokens and decouple writes via WAL-ordered CDC."
  defaultOpen={true}
>
  <p><strong>Approach 1 — Meta Memcached / TAO Lease Mechanism:</strong> Introduced in Meta's <em>Scaling Memcache at Facebook</em> paper, <strong>Lease</strong> tokens solve both <strong>Stale Sets</strong> and <strong>Thundering Herds</strong> atomically:</p>
  <ol>
    <li><strong>Lease Issuance on Miss:</strong> On cache miss for <code>K</code>, the cache server returns a monotonic 64-bit <code>Lease</code> token (e.g., <code>lease_id=88412</code>) stored in <code>K</code>'s tombstone slot.</li>
    <li><strong>Thundering Herd Rate-Limiting:</strong> If other clients miss <code>K</code> within a ~10 ms window, the server withholds new leases and returns <code>HOT_MISS</code> (wait/backoff or serve slightly stale value) so only one caller hits the DB.</li>
    <li><strong>Invalidation on Delete:</strong> When a writer commits to the DB and issues <code>DELETE K</code>, the cache invalidates the active <code>Lease</code> token.</li>
    <li><strong>Fencing on Set:</strong> When the stalled reader wakes up and calls <code>SET(K, v1, lease=88412)</code>, the server sees <code>88412</code> was invalidated and <strong>rejects the stale write</strong>.</li>
  </ol>
  <p><strong>Approach 2 — Asynchronous CDC Invalidation:</strong> For durable write paths, stream committed DB mutations via <strong>Debezium</strong> (PostgreSQL WAL / MySQL Binlog) &rarr; Kafka &rarr; Cache Invalidator Consumer. A Redis Lua script compares the incoming database <code>LSN</code> (Log Sequence Number) against the cached <code>LSN</code> so older events can never overwrite newer state.</p>
</SolutionTierAccordion>

### 3) Cache Stampede (Thundering Herd) & Hot-Key Skew Mitigation

Two distinct overload failures occur on popular keys:
- **Cache Stampede (Expiration Cliff):** A hot key (`breaking:news`) expires under 50,000 QPS; all 50,000 concurrent requests miss simultaneously and crush the primary database.
  - **Defense A — Single-Flight Request Coalescing:** Application threads (e.g., Go `singleflight` or per-key Java `CompletableFuture` map) allow **only 1 caller** per pod to query the DB while the remaining callers await the shared future. Combined with `Lease` rate-limiting (`HOT_MISS`), DB load drops to 1 query per shard.
  - **Defense B — Probabilistic Early Expiration (XFetch):** Recompute before hard TTL expiry when `delta * beta * ln(rand()) > TTL - now()`, refreshing hot keys asynchronously in the background.
- **Hot-Key Skew (Single-Shard Saturation):** Even with 16,384 hash slots, one celebrity key receiving 2M QPS hashes to **one slot on one primary core** (~150k ops/sec ceiling), melting that shard while 199 other shards sit idle.
  - **Defense A — Client-Side L1 Near-Cache + `CLIENT TRACKING`:** Detect top-K keys locally using a Count-Min Sketch / HeavyKeeper structure and serve them from in-process `Caffeine` RAM (~100 ns) with a 1–3 s micro-TTL (or RESP3 `CLIENT TRACKING` invalidation pushes).
  - **Defense B — Key Salting / Shadow Replicas (`key#replica:0..15`):** Fan out hot-key writes to `N` salted copies across `N` different hash slots, multiplying read capacity by `N`x.

```java
// Production Hot-Key Defense: L1 Near-Cache + Salted Read Replicas (Java 17/21)
public final class HotKeyResilientCacheClient {
    private final Cache<String, byte[]> l1NearCache;
    private final DistributedCacheClient l2RedisCluster;
    private final HotKeyDetector topKDetector; // Count-Min Sketch + Min-Heap tracking QPS/key
    private static final int SALT_BUCKETS = 16;

    public HotKeyResilientCacheClient(DistributedCacheClient l2RedisCluster) {
        this.l2RedisCluster = l2RedisCluster;
        this.topKDetector = new HotKeyDetector(5000); // Threshold: 5,000 QPS per client
        this.l1NearCache = Caffeine.newBuilder()
            .maximumSize(2_000)
            .expireAfterWrite(Duration.ofSeconds(2)) // Ultra-short 2s micro-TTL
            .build();
    }

    public byte[] get(String key) {
        topKDetector.recordAccess(key);
        if (topKDetector.isHot(key)) {
            // Defense 1: Serve from in-process L1 Near-Cache (0 network hops, ~100 ns)
            byte[] cached = l1NearCache.getIfPresent(key);
            if (cached != null) return cached;

            // Defense 2: Read-Replica Salting across 16 distinct hash slots
            int salt = ThreadLocalRandom.current().nextInt(SALT_BUCKETS);
            String saltedKey = key + "#replica:" + salt;
            byte[] value = l2RedisCluster.get(saltedKey).payloadOrNull();
            if (value == null) {
                value = l2RedisCluster.get(key).payloadOrNull();
            }
            if (value != null) {
                l1NearCache.put(key, value);
            }
            return value;
        }
        return l2RedisCluster.get(key).payloadOrNull();
    }
}
```

### 4) Memory Management, External Fragmentation & Eviction Internals

Repeatedly allocating and freeing variable-sized payloads (100 B, 4 KB, 1 MB) causes **external memory fragmentation**: the OS sees 10 GB of free pages, yet no contiguous span exists for a new allocation, triggering OOM kills.

- **Slab Allocation (Memcached Model):** Pre-allocates RAM into fixed 1 MB pages partitioned into uniform **Slab Classes** (e.g., 64 B, 128 B, 256 B ... growing by factor 1.25x). Eliminates external fragmentation completely, though workloads whose object-size distribution shifts abruptly can suffer **slab calcification** unless dynamic slab page reassignment (`slab_automove`) is enabled.
- **`jemalloc` + Active Defragmentation (Redis Model):** Uses size-classed thread/arena bins in `jemalloc` alongside background `activedefrag yes`, which incrementally relocates fragmented allocations into contiguous memory pages and updates pointers without blocking read latency.
- **80% RAM Ceiling & `fork()` CoW Safety:** Never run cache nodes at 95–100% RAM. When Redis snapshots (`BGSAVE` / `RDB`) or performs full replica syncs, it calls `fork()`. Under write load, OS Copy-on-Write (CoW) duplicates modified 4 KB memory pages; without 20%+ spare RAM headroom, a heavy write spike during `BGSAVE` triggers the Linux OOM killer.

### 5) High Availability, Quorum Failover & Cold-Cache Warm-Up Protocols

1. **Quorum Promotion & Fencing:** Asynchronous replicas maintain a replication offset. On primary failure (`cluster-node-timeout`), surviving primaries vote to promote the replica with the highest `replication_offset`, increment `configEpoch`, and broadcast the updated slot map.
2. **The Cold-Cache Replacement Catastrophe:** At 5M QPS and a 99% cache hit ratio, the backing database is provisioned strictly for the **1% miss rate (50k QPS)**. Dropping a cold, empty replacement shard directly into active routing causes a 100% miss storm on that shard's slice (`+25k QPS` burst on 1/200th of the keyspace, or far worse on smaller clusters), crashing the DB.
3. **Production Warm-Up Protocols:**
   - **Promote Warm Replica First:** Always fail over to an already-warm AZ replica before provisioning a replacement replica.
   - **Peer Snapshot + Backlog Replay:** Hydrate a new node from a sibling replica's RDB/memory snapshot plus the replication backlog stream before admitting it to read rotation.
   - **Shadow Traffic Replay (Dark Launch):** Mirror live `GET`/`SET` traffic asynchronously to the cold node while discarding its responses until its hit ratio crosses 85%+, then flip active routing weights.

#### Architectural Trade-Off Matrix

| Design Area | Option A | Option B | Selected Choice & Rationale |
| :--- | :--- | :--- | :--- |
| **Routing Topology** | Proxy-Based (Twemproxy / Envoy) | Smart Client Driver (Ring / 16,384 Slots) | **Smart Client Driver:** Eliminates an extra proxy network hop (~0.5 ms saved per request) and scales linearly with app pods. |
| **Eviction Algorithm** | Strict LRU | W-TinyLFU | **W-TinyLFU:** Rejects one-off scan pollution via its TinyLFU Count-Min Sketch admission filter while keeping `O(1)` operations. |
| **Replication Mode** | Synchronous Cross-AZ | Asynchronous Primary-Replica | **Asynchronous:** Keeps cross-AZ network RTT off the `&lt;1 ms` write path; accepts a tiny millisecond crash-loss window. |
| **Invalidation Guard** | Naive `Update DB -> DEL` | Meta `Lease` + Debezium CDC (`LSN`) | **Lease + CDC:** Prevents stale-set poisoning from paused readers and eliminates dual-write drift after DB commits. |

---

## 5. What is Expected at Each Level?

<LevelExpectationsGrid
  mid={{
    ratio: '80% breadth / 20% depth',
    summary: 'Understands why caching protects databases and designs basic sharded Cache-Aside flows.',
    bar: [
      'Implements single-node LRU mechanics (Hash Map + Doubly Linked List) and explains TTL expiry.',
      'Identifies why modulo hashing breaks on node failure and proposes Consistent Hashing.',
      'Covers basic Cache-Aside read/write flows and recognizes Cache Stampede when prompted.',
    ],
  }}
  senior={{
    ratio: '60% breadth / 40% depth',
    summary: 'Drives shard placement, memory safety, stampede defense, and failover mechanics proactively.',
    bar: [
      'Contrasts Consistent Hashing + virtual nodes against Redis Cluster 16,384 hash slots and hash tags.',
      'Explains external memory fragmentation (Slab Allocation vs. jemalloc) and 80% RAM CoW headroom.',
      'Solves Cache Stampede (single-flight / XFetch) and Stale-Set races (Meta Leases / CDC LSN checks).',
    ],
  }}
  staff={{
    ratio: 'Highly proactive',
    summary: 'Anchors design in NIC/CPU hardware limits, production failure scars, and operational warm-up safety.',
    bar: [
      'Sizes fleet by NIC bandwidth and single-core ops/sec ceiling alongside RAM; mitigates hot keys via L1 Near-Cache + key salting.',
      'Designs cold-cache warm-up protocols (shadow traffic replay, replica cloning) to prevent DB collapse.',
      'Evaluates kernel-bypass networking (DPDK/eBPF/XDP), multi-DC invalidation coherence, and PMEM cold-start trade-offs.',
    ],
  }}
/>

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Distributed Cache Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Two Non-Negotiable Invariants:** A distributed cache is an **AP acceleration tier**, never the authoritative ledger. Every architectural choice serves **bounded tail latency** (`&lt;1 ms` p99 intra-AZ) and **database shielding** (no shard crash, resharding, or key expiry may trigger a cascading DB meltdown).
2. **Anchor on Hardware Physics, Not Just RAM:** Size shards across three dimensions — **RAM** (cap at 75–80% for `fork()` CoW safety), **single-core event loop throughput** (~100k–150k ops/sec), and **NIC bandwidth** (10 Gbps saturates at ~1.1 GB/s, or ~110k 10 KB reads/sec).
3. **Call Out the Four Distributed Failure Modes Upfront:** Before drawing boxes, name **stale-set races** (Meta `Lease` / CDC), **hot-key single-shard meltdown** (L1 Near-Cache + salting), **thundering herds** (single-flight / XFetch), and **cold-shard miss storms** (shadow warm-up).
4. **Close With Day-2 Operations:** Highlight `jemalloc` active defragmentation vs. Memcached slab calcification, live slot migration (`-ASK`/`-MOVED`), and asymmetric failover fencing (`configEpoch`).

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "In Cache-Aside, if our app updates the database and immediately calls `DEL key` on Redis, are we guaranteed never to have stale cache data?"
* **Junior/Mid Answer:** *"Yes — deleting the key forces the next reader to pull fresh data from the database, so stale writes can't happen."*
* **Principal Rebuttal:** *"No! A paused reader still poisons the cache. If Reader A misses the cache, reads `v1` from the DB, and pauses on a 50 ms GC or network stall while Writer B commits `v2` and executes `DEL key` (a no-op on an empty cache), Reader A wakes up and executes `SET key v1`, locking stale `v1` into Redis until TTL expires. Solve this with **Meta 64-bit `Lease` tokens** (where `DEL` invalidates the reader's pending lease so the cache rejects the stale `SET`) or **Debezium CDC** tailing the DB WAL with a monotonic `LSN` check inside a Redis Lua script."*

#### Trap 2: "Consistent Hashing with 200 virtual nodes spreads load evenly — so why worry about a viral celebrity key hitting 1M QPS?"
* **Junior/Mid Answer:** *"Virtual nodes split traffic across all 200 servers, so each server only takes 5,000 QPS."*
* **Principal Rebuttal:** *"Virtual nodes distribute **distinct keys** evenly, not a single key! One hot key (`post:999`) always hashes deterministically to **one hash slot on one physical shard**, slamming 1,000,000 QPS onto a single 150k-ops/sec CPU core and melting that shard. Defend it with a **Client-Side L1 Near-Cache** (`Caffeine` with 1–2 s micro-TTL + `CLIENT TRACKING` invalidations) paired with **Key Salting (`post:999#replica:0..15`)** across 16 shards."*

#### Trap 3: "Why did Redis Cluster pick exactly 16,384 hash slots instead of a continuous consistent hash ring or 65,536 slots?"
* **Junior/Mid Answer:** *"16,384 is just an arbitrary power of two that works identically to consistent hashing."*
* **Principal Rebuttal:** *"Every Redis Cluster node exchanges cluster state via gossip `PING`/`PONG` heartbeats carrying an explicit bitmap of owned slots. At **16,384** ($2^{14}$) slots, that bitmap is `16,384 / 8 = 2 KB` per packet; at 65,536 slots, it balloons to `8 KB` per heartbeat, wasting internal cluster bandwidth. Explicit slots also let operators migrate individual buckets (`CLUSTER SETSLOT`) cleanly without shifting token ranges of unrelated nodes."*

#### Trap 4: "When a cache node crashes in Kubernetes, can we just spin up an empty pod and put it straight into the hash ring?"
* **Junior/Mid Answer:** *"Yes, consistent hashing routes only 1/N of traffic to the new pod, and Cache-Aside will lazily warm it up."*
* **Principal Rebuttal:** *"At 5M QPS with a 99% hit ratio, the database is sized for the **1% miss rate (50k QPS)**. Putting a 0%-hit cold node straight into active rotation instantly turns 100% of that shard's slice into live DB queries, spiking database load and risking a cascading outage. Always promote an already-warm AZ replica first, or warm replacement nodes via **peer replica snapshot cloning** or **Shadow Traffic Replay (Dark Launch)** until their hit ratio clears ~85%."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Sharding Strategy** | *"Use consistent hashing instead of modulo."* | *"Contrasts **Consistent Hashing + 200 vnodes** (Memcached/McRouter) vs. **Redis 16,384 Hash Slots** (`CRC16 % 16384`, 2 KB gossip bitmaps, `{hash_tag}` co-location)."* |
| **Stale-Set Race** | *"Update DB, then `DEL` cache key."* | *"Proves how a paused reader overwrites newer DB state; solves via **Meta 64-bit `Lease` tokens** or **Debezium CDC + Lua `LSN` fencing**."* |
| **Hot Key Skew** | *"Add more shards to the ring."* | *"Adding shards never splits one key; combines **L1 `Caffeine` Near-Cache** (`CLIENT TRACKING`) with **Salted Shadow Keys (`key#0..15`)**."* |
| **Memory & OOM Safety** | *"Use LRU when memory hits 100%."* | *"Caps RAM at **75–80%** for `fork()` CoW safety; explains **Slab Classes** vs. **`jemalloc` active defrag** and **W-TinyLFU** scan resistance."* |
| **Node Recovery** | *"Restart empty node and let misses fill it."* | *"Promotes highest-`replication_offset` replica via `configEpoch` quorum; warms cold nodes via **snapshot cloning** or **shadow dark traffic**."* |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Caching Strategies](/technical-knowledge/system-design/caching-strategies)
- [Sharding & Partitioning](/technical-knowledge/system-design/sharding-partitioning)
- [Scaling Reads](/technical-knowledge/system-design/scaling-reads)
- [Handling Contention](/technical-knowledge/system-design/handling-contention)
- [System Design Knowledge Base](/system-design)
