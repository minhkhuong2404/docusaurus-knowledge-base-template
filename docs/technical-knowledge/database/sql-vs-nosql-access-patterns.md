---
id: sql-vs-nosql-access-patterns
title: "SQL vs. NoSQL: Choosing Databases by Access Pattern & the 8-Rung Scaling Ladder"
sidebar_label: "SQL vs. NoSQL Access Patterns"
description: "Why generic 'SQL vs NoSQL' tables fail in real system design: the 5 NoSQL families by access pattern, cross-partition 2PC costs, SQL HA/RPO models, polyglot EAV-to-MongoDB CDC case study, the 8-rung scaling ladder, and a 50M messages/day design walkthrough."
tags: [database, sql, nosql, mongodb, cassandra, redis, neo4j, opensearch, cdc, system-design, scaling]
sidebar_position: 8
---

import SqlVsNosqlAccessPatternsDiagram from '@site/src/components/SqlVsNosqlAccessPatternsDiagram';

# SQL vs. NoSQL: Choosing Databases by Access Pattern

Generic comparison tables claiming *"SQL has fixed schema, ACID, vertical scale; NoSQL has flexible schema, horizontal scale, faster"* fail to help any engineering team make a real architectural decision. They collapse five fundamentally different storage engines into a single imaginary "NoSQL" box.

The right question is never *"SQL or NoSQL?"* — it is **"What are our exact read/write access patterns, consistency requirements, peak write rate, and operational budget — and does anything break a single SQL primary?"**

---

## 1. Why SQL Is the Default Starting Point (and Debunking 4 Myths)

SQL (MySQL InnoDB, PostgreSQL) gives teams **four compounding advantages** from Day 1:
1. **ACID Transactions:** Atomicity, Consistency, Isolation (`REPEATABLE READ` on InnoDB, `READ COMMITTED` on PG), and Durability on commit.
2. **Schema & Constraints:** `UNIQUE` and `FOREIGN KEY` constraints reject bad writes regardless of which service or race condition triggers them.
3. **Normalized JOINs:** Update a customer's phone number in one row; every view reflects it instantly.
4. **Flexible Ad-Hoc Queries:** The most undervalued advantage early in a product's life — you can answer business questions you didn't predict six months ago without redesigning storage.

### Back-of-the-Envelope Single Primary Capacity Check
- **1 million orders/day** ÷ 86,400 sec = **~12 orders/sec average**.
- At a **10x peak spike** = **~120 orders/sec**.
- A mid-tier MySQL or PostgreSQL primary easily sustains **thousands of simple write transactions per second**. Most products never outgrow one SQL primary's write ceiling.

| Common Myth | Engineering Reality |
| :--- | :--- |
| "Big data requires NoSQL." | Raw size doesn't pick the engine — access shape + peak write rate do. |
| "NoSQL is faster because no JOINs." | Only when matching its target access pattern; unindexed filters or cross-partition lookups are *slower* than SQL. |
| "NoSQL scales horizontally, SQL cannot." | SQL scales via read replicas, partitioning, sharding (Vitess), and Distributed SQL (TiDB/CockroachDB). Distributed NoSQL buys horizontal writes by making cross-partition JOIN/TX expensive. |
| "Flexible schema removes migrations." | Skipping DDL shifts schema validation into application code, forcing readers to handle multiple historical versions simultaneously. |

---

## 2. The Five NoSQL Families Mapped to Access Patterns

Every NoSQL family sacrifices SQL generality to excel at **one specific access shape**.

<SqlVsNosqlAccessPatternsDiagram initialTab="five_families" />

| Family | Examples | Sweet-Spot Access Pattern | Day-1 Architectural Cost |
| :--- | :--- | :--- | :--- |
| **Key-Value** | Redis, DynamoDB | Cache, sessions, rate limits, leaderboards, shopping carts (Dynamo 2007 AP split-brain merge) | No arbitrary value filtering without secondary indexes; deleted items can resurrect during conflict merges. |
| **Document** | MongoDB | Whole-aggregate reads (product catalog, CMS, user profile); wildcard index `attributes.$**` | Cross-partition `$lookup` & 2PC multi-doc TX add network RTT + long locks. |
| **Wide-Column** | Cassandra, ScyllaDB, HBase | High-volume sequential LSM writes read by `(partition_key, time_range)` (Discord: MongoDB 2017 &rarr; Cassandra &rarr; ScyllaDB 2023) | Must lock down query shapes on Day 1; new queries require duplicate tables; deletes emit tombstones & compaction cost. |
| **Graph** | Neo4j | Multi-hop traversal (fraud rings, friend-of-friend, RBAC inheritance). At 200 friends/person: hop 2 = **40,000 paths**, hop 3 = **8,000,000 paths**! | Direct pointer hops crush SQL recursive CTE joins, but poor for wide analytical scans. |
| **Search Engine** | OpenSearch, Elasticsearch | Inverted-index full-text search, multi-facet filtering, log analytics | **Derived read model only** — no ACID transactions; always feed from SQL via CDC. |

### Why Cross-Partition JOIN & Transactions Are Expensive on NoSQL
Even though MongoDB added `$lookup` and multi-document transactions (4.0 replica sets / 4.2 sharded clusters), DynamoDB has `TransactWriteItems`, and Cassandra has Paxos LWTs, **records assigned across multiple servers force distributed two-phase commit (2PC)**: Coordinator &rarr; `Prepare` (hold locks across network!) &rarr; wait for slowest shard &rarr; `Commit` &rarr; release locks. If your NoSQL schema routinely relies on cross-partition joins or multi-doc transactions, the data belongs in SQL.

---

## 3. SQL High Availability: Comparing RPO & Failure Models

The claim *"SQL runs on one machine — if it dies, you lose data"* confuses **async replication** with SQL's full durability spectrum:

| Model | Examples | RPO on Sudden Primary Death | Latency / Operational Cost |
| :--- | :--- | :--- | :--- |
| **Async Replication** | Default MySQL binlog / PG streaming | May lose last uncommitted-to-replica TXs | Zero write latency penalty |
| **Semi-Sync** | MySQL `AFTER_SYNC` | Zero data loss (until fallback timeout `rpl_semi_sync_source_timeout`, 10s default in 8.0.26+) | +1 RTT per commit |
| **Sync Replication** | PG `synchronous_commit=on` + `synchronous_standby_names` | Zero data loss on failover to synced standby | Higher latency; writes stall if no sync standby alive |
| **Cluster Consensus** | MySQL Group Replication (Paxos), Galera | Zero data loss while majority survives | Minimum 3 nodes; consensus RTT per commit |
| **Shared Quorum Storage** | **Amazon Aurora** (6 copies across 3 AZs, 4/6 write quorum, 3/6 recovery read) | Zero data loss; failover typically &lt;60 s | AWS lock-in + I/O billing (Aurora Standard) |
| **Distributed SQL** | CockroachDB, TiDB, YugabyteDB (Raft), Spanner (Paxos) | Zero data loss while quorum alive | Cross-node quorum RTT + higher ops complexity |

*(Async, semi-sync, and sync setups require an external failover orchestrator such as Patroni for PostgreSQL or Orchestrator for MySQL.)*

---

## 4. Polyglot Persistence Case Study: EAV on MySQL &rarr; MongoDB Read Model via CDC

<SqlVsNosqlAccessPatternsDiagram initialTab="eav_cdc_polyglot" />

In a real product catalog spanning thousands of categories, **MySQL EAV** kept writes small, typed, and transactional (`product`, `attribute`, `product_attr_varchar`, `product_attr_int`, `product_attr_decimal`). Reading a product detail page required assembling rows across multiple tables.

1. **Failed first fix (Parallel Queries):** Splitting reads into concurrent queries reduced single-request latency, but failed due to: unchanged total DB load, **multiplied connection pool consumption per request**, and tail latency bound to the slowest sub-query.
2. **Why not just MySQL `JSON`?** Writes still needed normalized EAV rows; MySQL partial JSON updates fail unless 3 strict conditions hold (and default binlog still copies full before/after images); and indexing thousands of unknown attribute paths requires pre-declared generated/functional indexes vs. MongoDB's **`attributes.$**` wildcard index**. *(Note: On PostgreSQL, test `JSONB + GIN` first before adding MongoDB — though GIN still cannot range-scan `ram >= 8`.)*
3. **Production architecture (Polyglot Persistence):** Keep **MySQL** as the ACID write Source of Truth &rarr; stream binlog changes via **CDC (Kafka Connect / Debezium)** &rarr; **Kafka** &rarr; materialize whole product documents in **MongoDB** (single `_id` lookup) and inverted indexes in **OpenSearch**.

---

## 5. The 8-Rung Scaling Ladder & 50M Messages/Day Walkthrough

Never jump straight to NoSQL because *"we might scale later."* Climb one rung at a time **only when measured bottlenecks demand it**:

<SqlVsNosqlAccessPatternsDiagram initialTab="scaling_ladder" />

| Rung | Trigger Metric / Concrete Need |
| :---: | :--- |
| **1. Indexes & Query Tuning** | Slow query log shows full table scans or disk sorts. |
| **2. Cache (Redis)** | Already-tuned queries read identical hot keys repeatedly; few-second staleness OK. |
| **3. Read Replicas** | Reads dominate primary load; brief replication lag acceptable. |
| **4. Vertical Scale** | Primary hits CPU/RAM ceiling from writes; bigger instance tiers remain available. |
| **5. Table Partitioning** | Deletions/index maintenance take hours; queries always filter by time or tenant. |
| **6. NoSQL / Search Read Model via CDC** | Read shape mismatches relational layout (whole EAV doc, full-text/facet search). |
| **7. Sharding / Distributed SQL** | Writes exceed largest single primary, **AND** multi-row ACID + JOINs still required. |
| **8. Primary Data on NoSQL** | Writes exceed single primary, key/time access pattern, **NO** multi-entity ACID required. |

### Walkthrough: Chat Storage at 50 Million Messages/Day
- **Write rate:** 50,000,000 ÷ 86,400 ≈ **580 writes/sec average** (several thousand/sec at peak).
- **Read pattern:** Always fetch newest messages for one `channel_id`, paginating backward in time; old messages rarely mutated.
- **Consistency:** Slight display delay acceptable, zero message loss allowed.
- **Decision:** If peak writes stay inside one primary's headroom, **PostgreSQL time-partitioned tables** work cleanly; if peak writes exceed a single primary or multi-region low-latency writes are required, pick a **wide-column store** partitioned by `(channel_id, time_bucket)` with descending message timestamp clustering key.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace SQL vs. NoSQL Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Refuse the False Binary:** Immediately separate NoSQL into 5 specialized access-pattern families instead of comparing SQL to a mythical "NoSQL" monolith.
2. **Start with Numbers, Not Logos:** Compute average and peak write QPS (1M orders/day = 12/s avg, 120/s peak) and prove whether a single SQL primary is actually saturated before introducing distributed complexity.
3. **Walk the 8-Rung Scaling Ladder:** Show you earn complexity incrementally — only splitting to Rung 7 (Sharding / Distributed SQL) vs. Rung 8 (NoSQL SoT) based on whether multi-entity ACID transactions remain mandatory.
4. **Propose Polyglot Read Models:** When writes need ACID and reads need whole aggregates or full-text search, keep SQL as the Source of Truth and materialize MongoDB/OpenSearch via CDC.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We expect 1 million orders a day, so SQL won't scale — should we build our order service on MongoDB or Cassandra?"
* **Junior/Mid Answer:** *"Yes, Cassandra scales horizontally effortlessly and handles huge write volumes."*
* **Principal Rebuttal:** *"1 million orders/day is only **12 writes/sec average (~120/sec peak)** — a fraction of a single mid-tier PostgreSQL or MySQL primary's thousands-of-TPS capacity. Putting orders on Cassandra sacrifices `UNIQUE` constraints, multi-table ACID transactions, and ad-hoc reporting on Day 1 to solve a write bottleneck that doesn't exist."*

#### Trap 2: "MongoDB supports `$lookup` and multi-document transactions now, so doesn't it match SQL?"
* **Junior/Mid Answer:** *"Yes, MongoDB 4.2+ has full ACID transactions and joins just like PostgreSQL."*
* **Principal Rebuttal:** *"Feature parity ≠ physical performance parity. In a sharded NoSQL cluster, cross-partition `$lookup` multiplies network hops, and multi-doc transactions execute **two-phase commit (2PC)**, holding shard locks across network RTTs. If your domain routinely joins or commits across partitions, you're fighting the storage engine's grain — use SQL."*

#### Trap 3: "Our MySQL product detail page queries 5 EAV tables slowly, so we ran all 5 queries in parallel from Java. Good fix?"
* **Junior/Mid Answer:** *"Yes, parallel queries cut wall-clock latency to the slowest single query."*
* **Principal Rebuttal:** *"Parallelizing treats latency while worsening throughput: total DB load is identical, **every single HTTP request now hogs 5 HikariCP connections concurrently**, exhausting the pool under peak traffic, and tail latency equals the worst p99 across all 5 tables. Materialize a single read-model document in MongoDB (or PG `JSONB`) via CDC."*

#### Trap 4: "Doesn't adding a read replica guarantee zero data loss if the SQL primary crashes?"
* **Junior/Mid Answer:** *"Yes, if the primary dies we promote the replica and lose nothing."*
* **Principal Rebuttal:** *"Default MySQL binlog and PostgreSQL streaming replication are **asynchronous** — committed transactions still in flight are permanently lost on sudden crash (non-zero RPO). Achieve RPO=0 only via semi-sync (`AFTER_SYNC` before timeout fallback), synchronous standby (`synchronous_commit=on`), Raft/Paxos consensus, or quorum storage like **Amazon Aurora (4/6 writes across 3 AZs)**."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Scale justification** | "We'll use NoSQL because we want to scale later." | "Quantifies peak QPS first; climbs the 8-rung ladder from indexes &rarr; cache &rarr; replicas &rarr; CDC read model before sharding." |
| **Graph workloads** | "SQL can do graphs with recursive CTEs." | "At 200 friends/node, hop 3 creates 8,000,000 intermediate index-join paths — Neo4j traverses direct pointers." |
| **EAV catalog read slowdown** | "Migrate MySQL entirely to MongoDB." | "Keep MySQL EAV as ACID Source of Truth (Rung 6); stream binlog via CDC into MongoDB + OpenSearch read models." |
| **RPO / High Availability** | "We have a replica so zero data loss." | "Differentiates async (lossy RPO), semi-sync (`AFTER_SYNC`), sync standby, Paxos/Raft, and Aurora 4/6 quorum." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Database Knowledge Base](/technical-knowledge/database)
- [NoSQL & Distributed Databases](/technical-knowledge/database/nosql-distributed)
- [JSON Columns in MySQL and PostgreSQL](/technical-knowledge/database/json-columns-mysql-postgresql-internals)
- [Change Data Capture (CDC)](/technical-knowledge/system-design/cdc)
- [Transactional Outbox Pattern](/technical-knowledge/system-design/outbox-pattern)
