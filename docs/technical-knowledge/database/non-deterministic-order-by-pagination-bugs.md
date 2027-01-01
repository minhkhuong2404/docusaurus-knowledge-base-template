---
id: non-deterministic-order-by-pagination-bugs
title: "Non-Deterministic ORDER BY: Why Page 2 Duplicates & Silently Drops Rows"
sidebar_label: "Non-Deterministic ORDER BY Bugs"
description: "Why ORDER BY created_at DESC LIMIT 20 OFFSET 20 duplicates rows on page 2 and silently loses orders: priority-queue heap permutations, index-masking traps, PostgreSQL ctid MVCC shifts, silent batch sync corruption, and deterministic tie-breaker + keyset fixes."
tags: [database, mysql, postgresql, pagination, order-by, keyset, filesort, bugs, performance]
sidebar_position: 7
---

import NonDeterministicOrderByDiagram from '@site/src/components/NonDeterministicOrderByDiagram';

# Non-Deterministic `ORDER BY`: Why Page 2 Duplicates Page 1 and Silently Drops Orders

A user reports that an order is missing from a paginated list API. You open every page — still gone. You paste the exact order ID into the search box — it appears immediately. Logs are green, every page returns HTTP 200 with exactly 20 rows, and there are zero exceptions.

The root cause hides in plain sight inside a completely innocent-looking query:

```sql
-- BUG: created_at is NOT unique — ties swap across page boundaries!
SELECT * FROM orders ORDER BY created_at DESC LIMIT 20 OFFSET 20;

-- FIX: append a unique tie-breaker in the SAME sort direction
SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 20;
```

All measurements below were reproduced on **MySQL 8.0.41** and **PostgreSQL 16.14**.

---

## 1. The Page Boundary Swap & Priority-Queue Filesort Mechanics

When two rows share the exact same sort value (`created_at`), SQL grants the database engine **complete freedom** to order them differently on every execution. Two requests for Page 1 and Page 2 run independently — a row returning at position 19 on Page 1 can jump to position 21 on Page 2 (**duplicated**), pushing the row that sat at position 21 up to position 19 (**silently skipped by `OFFSET 20`**).

<NonDeterministicOrderByDiagram initialTab="tie_break_bug" />

### 1,000-Order Repro (50 Orders Per Second, Unindexed `created_at`)

Across 3 pages (60 returned rows), the 50 newest orders (`id` 951–1000) share one exact `created_at` second:
- **Page 2 duplicates 9 orders** that already appeared on Page 1.
- **Order `966` appears on all 3 pages.**
- **16 out of 50 newest orders (including Order `999`) vanish completely** — they do not appear on Page 4+ either, because later pages only contain older timestamps.

### Why Two Runs on Static Data Produce Different Orders

```text
EXPLAIN FORMAT=TREE (Page 2: LIMIT 20 OFFSET 20)
-> Limit/Offset: 20/20 row(s)
    -> Sort: demo_orders.created_at DESC, limit input to 40 row(s) per chunk
        -> Table scan on demo_orders
```

<NonDeterministicOrderByDiagram initialTab="priority_queue" />

MySQL's **priority-queue filesort optimization** allocates a bounded heap sized strictly to `OFFSET + LIMIT`:
- **Page 1 (`LIMIT 20 OFFSET 0`):** Heap size **20** → produces Permutation A among tied rows.
- **Page 2 (`LIMIT 20 OFFSET 20`):** Heap size **40** → produces Permutation B among tied rows.

Even when data never changes, sifting tied rows through a 20-slot heap vs. a 40-slot heap permutes their relative order.

### Four Common Sources of Duplicate Sort Values
1. **MySQL default `DATETIME` / `TIMESTAMP`:** Precision defaults to whole seconds (`fsp = 0`) unless explicitly declared `DATETIME(6)`.
2. **PostgreSQL `now()` / `CURRENT_TIMESTAMP`:** Returns the **transaction start time**, not per-statement time. Inserting 500 rows in one transaction gives all 500 the exact same microsecond timestamp!
3. **Bulk updates / imports / migrations:** A midnight job closing 20,000 expired orders in one `UPDATE` assigns all 20,000 the identical `updated_at`.
4. **Low-cardinality sorts:** Sorting by `status`, `priority`, or `category_id`.

Quick diagnostic query (run on a replica for large tables):

```sql
SELECT created_at, COUNT(*) AS order_count
FROM orders
GROUP BY created_at
ORDER BY order_count DESC
LIMIT 5;
```

---

## 2. How Indexes Temporarily Mask the Bug — Until One API Change Exposes It

On **1 million orders** across 20 shops (`idx(shop_id, created_at)`, 50 orders/sec, 20,000 orders bulk-updated with the same `updated_at`), paginating **50 pages (1,000 rows)** gives dramatically different results:

| API Change (Same `ORDER BY`, No `id`) | Execution Plan | Dropped (MySQL) | Dropped (PostgreSQL) |
| :--- | :--- | :---: | :---: |
| `WHERE shop_id = 7 ORDER BY created_at DESC` | Direct index walk | **0** | **0** |
| `WHERE shop_id IN (7, 8, 9)` | Forced Sort | **45** | **46** |
| `ORDER BY updated_at DESC` (`shop_id = 7`) | Forced Sort | **281** | **438** |
| `ORDER BY status` (`shop_id = 7`) | Forced Sort | **483** | **182** |
| `IN (7, 8, 9)` + **`ORDER BY created_at DESC, id DESC`** | Sort w/ tie-breaker | **0** | **0** |

Even at **low traffic (3 orders/sec)**, `IN (7, 8, 9)` dropped 1–2 orders, `updated_at DESC` dropped **281** (MySQL) / **417** (PG), and `status` dropped **483** (MySQL) / **188** (PG).

### Two Hidden Layers Where Even a Matching Index Fails
1. **MySQL Optimizer Plan Switch at Deep Offsets:** With `idx(created_at)` and 330 rows/page, MySQL walks the index through `OFFSET 8000` (0 duplicates). At **`OFFSET 9000`**, it decides a full `Table scan` + filesort is cheaper — dropping **20 orders** across 60 pages (19,800 rows)!
2. **PostgreSQL MVCC `ctid` Shift & Parallel Gather:** Updating `status` (not `created_at`) on 5 rows between Page 1 and Page 2 allocates new physical tuple locations (`ctid`). Because PostgreSQL B-Tree indexes break ties by `ctid`, Page 2 immediately **duplicates 1 row and drops 1 row**! Worse, on `WHERE shop_id IN (7, 8, 9) ORDER BY created_at DESC LIMIT 20` (**even Page 1!**), running the exact same query **20 times** returned **1 consistent result on MySQL** vs. **20 different permutations on PostgreSQL** due to `Parallel Bitmap Heap Scan` + `Gather Merge`.

---

## 3. Silent Data Corruption in Page-Based Sync Jobs

When a batch job — not a human — paginates nightly changes (`WHERE shop_id = 7 AND updated_at >= '2027-01-01' ORDER BY updated_at`, 100 rows/page):

| Metric | Actual DB Data | Job Received (MySQL) |
| :--- | :---: | :---: |
| Total rows fetched | 998 | **998** (looks healthy!) |
| Distinct orders (`COUNT(DISTINCT id)`) | 998 | **798 (200 orders LOST — >20%!)** |
| Monetary sum (`SUM(total)`) | 453,349,483 | 453,153,090 (only **0.04%** off!) |

Every missing order was masked by a duplicate read, fooling both row-count alerts and coarse monetary sanity checks. On PostgreSQL (1,042 rows), the same bug silently fetched only **1,038 distinct orders** (off by 896,908). Adding `, id` dropped loss to **0%** on both engines.

---

## 4. Deterministic Tie-Breakers, Index Costs & Direction Mismatch

<NonDeterministicOrderByDiagram initialTab="fix_keyset" />

### MySQL InnoDB vs. PostgreSQL Leaf Entry Cost (1M Rows, `shop_id = 7`, Limit 20)

| `ORDER BY` + Index | MySQL 8.0.41 | PostgreSQL 16.14 |
| :--- | :---: | :---: |
| `updated_at DESC` on `(shop_id, updated_at)` | 0.22 ms | 0.04 ms |
| `updated_at DESC, id DESC` on `(shop_id, updated_at)` | **0.25 ms** (PK already appended!) | **0.68 ms (17x slower — Incremental Sort!)** |
| `updated_at DESC, id DESC` on `(shop_id, updated_at, id)` | Not needed | **0.05 ms** (10 buffer hits) |

- **InnoDB bonus:** Every secondary index implicitly appends the clustered primary key (`id`) to leaf entries, making `, id DESC` essentially free. *(Warning: non-PK `UNIQUE` columns like `order_code` are NOT appended automatically.)*
- **PostgreSQL `Incremental Sort`:** Secondary B-Tree leaves store only `(shop_id, updated_at) -> ctid`, not `id`. PG had to fetch **1,043 tied rows (401 buffers)** to sort ties. Add `id` to the index `(shop_id, updated_at, id)` to restore **0.05 ms / 10 buffers**.

### The Sort Direction Mismatch Trap (476x Slower!)
Writing `ORDER BY updated_at DESC, id ASC` against a default `(updated_at ASC, id ASC)` index matches **neither** forward `(ASC, ASC)` nor backward `(DESC, DESC)` scans. MySQL read all **49,935 rows** of shop 7 and jumped from **0.25 ms to 119 ms (476x slower)**! Always match directions (`DESC, DESC` or `ASC, ASC`), or create a mixed-direction index explicitly:

```sql
CREATE INDEX idx_orders_mixed ON orders (shop_id, updated_at DESC, id ASC);
```

### Offset Drift vs. Keyset Pagination
Even with a deterministic tie-breaker, inserting **3 brand-new orders** between Page 1 and Page 2 shifts `OFFSET 20` down by 3 slots — repeating rows 18, 19, and 20 (returning 40 rows, only 37 distinct). For batch sync and export jobs, pair the unique tie-breaker with **keyset (seek) pagination**:

```sql
SELECT id, created_at, total
FROM orders
WHERE shop_id = :shop_id
  AND (created_at, id) < (:last_created_at, :last_id)
ORDER BY created_at DESC, id DESC
LIMIT 100;
```

### Production Rules for Joins & Dynamic Sorting
- **After `JOIN`:** `orders.id` is no longer unique across `order_items` — tie-break on `(orders.created_at DESC, orders.id DESC, order_items.id DESC)`.
- **Dynamic `?sort=` APIs:** Centralize query building in a shared helper that automatically appends `id` in the matching direction whenever missing.
- **Automated test:** Insert **100 rows** with identical `created_at`, paginate through all pages, and assert `distinctIds.size() === 100`.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Deterministic Pagination Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the SQL Contract Invariant:** SQL guarantees ordering *only* over columns in `ORDER BY`. Any non-unique `ORDER BY` is legally allowed to permute tied rows on every request.
2. **Explain the Engine Physics:** Contrast bounded priority-queue heap sizes (`LIMIT 20 OFFSET 0` vs `LIMIT 20 OFFSET 20`), InnoDB's implicit PK leaf suffix vs. PostgreSQL's `ctid` + `Incremental Sort`, and parallel `Gather Merge` nondeterminism.
3. **Expose Silent Failure Modes:** Emphasize that sync jobs validating row count (`998/998`) or `SUM(total)` (0.04% delta) miss 20%+ missing records unless they check `COUNT(DISTINCT id)`.
4. **Separate Two Bugs:** A unique tie-breaker fixes **non-deterministic sort permutations**; **keyset pagination** fixes **offset drift** under concurrent inserts.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "When users report Page 2 duplicates Page 1 rows, we just deduplicate by ID in React. Problem solved?"
* **Junior/Mid Answer:** *"Yes, deduplicating on the client guarantees users never see duplicate cards."*
* **Principal Rebuttal:** *"That hides the symptom while guaranteeing **silent data loss**! Every row duplicated at position 21 replaced a different row that jumped to position 19 and got skipped by `OFFSET 20`. Client dedup removes the only visible clue that orders vanished completely. Fix the root cause with a unique tie-breaker in `ORDER BY`."*

#### Trap 2: "We always index `created_at`, so ties are already ordered safely by the B-Tree. Why add `, id`?"
* **Junior/Mid Answer:** *"Adding an index on `created_at` keeps pagination deterministic without touching `ORDER BY`."*
* **Principal Rebuttal:** *"Three reasons that breaks in production: (1) MySQL switches from index scan to full table scan + filesort past deep offsets (e.g., `OFFSET 9000` dropped 20 orders). (2) Adding `WHERE shop_id IN (...)` breaks single-range index ordering. (3) PostgreSQL orders B-Tree ties by physical `ctid`, so any unrelated `UPDATE` on a row between Page 1 and Page 2 shifts it across the page boundary."*

#### Trap 3: "Does adding `, id DESC` to `ORDER BY updated_at DESC` hurt performance?"
* **Junior/Mid Answer:** *"Sorting by a second column always doubles sort cost, so avoid it if possible."*
* **Principal Rebuttal:** *"It depends on the engine's secondary index leaf layout! On MySQL InnoDB, PK `id` is already appended to every leaf (0.22 ms &rarr; 0.25 ms, free). On PostgreSQL, leaves store only `ctid`, triggering an `Incremental Sort` (0.04 ms &rarr; 0.68 ms) until you add `id` to the index `(shop_id, updated_at, id)` (0.05 ms). And **never** mismatch directions (`DESC, ASC`), which destroyed MySQL latency **476x** (0.25 ms &rarr; 119 ms)."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **`created_at` uniqueness** | "Timestamps are unique down to microseconds." | "MySQL `DATETIME` defaults to seconds (`fsp=0`); PG `now()` freezes at TX start; bulk `UPDATE` ties 20,000 rows." |
| **Missing order ticket** | "Check `WHERE id = 999`; if found, close ticket." | "Single-row lookup has no ties. Repro with the full paginated query and assert `COUNT(DISTINCT id)`." |
| **Sync job verification** | "Log shows 998/998 rows processed — success!" | "Duplicates mask drops; MySQL returned 998 rows with only 798 distinct orders and 0.04% sum drift." |
| **Concurrent inserts** | "Add `, id DESC` to stop duplicates forever." | "Tie-breaker fixes static permutations; concurrent inserts cause `OFFSET` drift — use keyset `(created_at, id) < (?, ?)`." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Database Knowledge Base](/technical-knowledge/database)
- [Exporting 5 Million Rows Without Killing the Database](/technical-knowledge/database/exporting-large-datasets-streaming-internals)
- [MySQL Indexing Beyond Equality](/technical-knowledge/database/mysql-indexing-beyond-equality)
- [Query Planner & Optimizer](/technical-knowledge/database/query-planner-optimizer)
