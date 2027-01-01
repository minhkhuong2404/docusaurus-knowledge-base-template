---
id: json-columns-mysql-postgresql-internals
title: "JSON Columns in MySQL and PostgreSQL: Storage Internals, TOAST Dead Zones & Antipatterns"
sidebar_label: "JSON Columns (MySQL & PG)"
description: "Deep engine dive into MySQL JSON and PostgreSQL JSONB: binary DOM layout, EAV vs JSON locality benchmarks, TOAST and off-page LOB dead zones, partial updates, binlog amplification, HOT updates, planner stats, GIN vs B-Tree indexes, and 5 silent production traps."
tags: [database, mysql, postgresql, json, jsonb, toast, gin, partial-update, internals, performance]
sidebar_position: 8
---

import JsonColumnsStorageDiagram from '@site/src/components/JsonColumnsStorageDiagram';

# JSON Columns in MySQL and PostgreSQL: When They Shine and When They Become an Antipattern

Adding a `JSON` (MySQL) or `JSONB` (PostgreSQL) column feels like an instant productivity boost when product catalogs span thousands of categories or webhook payloads vary across partners. Yet months later, list screens mysteriously slow down 90x, replication lag spikes during simple counter increments, and query planners pick disastrous Nested Loop joins.

This guide examines the **physical storage engine mechanics** measured on **MySQL 8.0.41**, **PostgreSQL 18.6**, and **MongoDB 8.0** (counting pages, 8 KB buffers, and log bytes rather than noisy laptop timings — never compare a 16 KB cold MySQL page directly against an 8 KB PostgreSQL buffer, compare rows *within* each column).

> **MariaDB Warning:** On MariaDB, `JSON` is merely an alias for `LONGTEXT`. None of MySQL's binary lookup directory or partial-update mechanics apply.

---

## 1. EAV vs. JSON Data Locality: Why Teams Reach for JSON

When modeling thousands of product categories (phones have `ram` and `battery`, shirts have `size` and `fabric`, sofas have `seats`), wide sparse tables hit three walls:
- **Hard column limits:** InnoDB caps tables at **1,017 columns**; PostgreSQL caps at **1,600 columns**.
- **Mostly `NULL` cells:** Every product populates only a few dozen columns out of thousands.
- **Constant DDL churn:** Every new category forces `ALTER TABLE` and application changes.

**EAV (Entity-Attribute-Value)** rotates the table vertically — one row per attribute, partitioned into typed value tables (`varchar`, `int`, `decimal`). Writes stay tiny and transactional, but reading a full product detail page forces assembling dozens of rows across multiple tables.

<JsonColumnsStorageDiagram initialTab="eav_vs_json" />

### Benchmark: Reading One Product (20,000 Products, 30 Attributes ≈ 0.8 KB)

| Access Layout | MySQL (16 KB cold disk pages) | PostgreSQL (8 KB buffers) |
| :--- | :---: | :---: |
| EAV — all attributes inserted together | 3.4 | 11 |
| EAV — attributes added incrementally over time | 3.5 | **39** |
| **Single JSON / JSONB column** | **1.2** | **3** |

Why is PostgreSQL EAV nearly **40 buffers** when attributes are appended later?
- **PostgreSQL uses heap tables:** Late attribute inserts land on whichever free page has space, scattering one product's 30 rows across distant pages.
- **MySQL InnoDB clusters by primary key:** With PK `(product_id, attribute_id)`, InnoDB physically groups all attributes of the same product contiguously regardless of insertion time (3.4–3.5 pages).

### The Core Trade-Off: The Warehouse Box Analogy

Think of each row as a **shipping box** on a warehouse shelf. Regular columns (`id`, `price`, `status`) are labels printed on the **outside** of the box; the JSON column holds items packed **inside**.

- **Fetch one whole product:** Grab one box — fast and clean.
- **Find every Samsung product:** Brand isn't on the outside label — hard to filter.
- **Change one item inside:** Open, modify, repack — hard to patch narrowly.
- **Reject malformed items:** Nothing on the outside validates the contents — lost constraints.

---

## 2. Binary Storage Format & Repeated Key Overhead

Neither MySQL `JSON` nor PostgreSQL `jsonb` stores raw text. On write, the engine parses JSON into a binary format with **four contiguous sections**: element count header, offset/length lookup table, sorted key names (shortest first, then byte order), and packed values.

Three consequences surprise engineers:
1. **Key order and whitespace are destroyed:** Never verify a webhook HMAC signature against a re-serialized JSON/JSONB column — compute the signature over the raw request body first.
2. **Duplicate keys silently collapse:** The engine keeps only the last value without raising an error (`SELECT '{"bb":1,"a":2,"a":5}'::jsonb;` returns `{"a": 5, "bb": 1}`).
3. **MySQL decimal precision loss:** `CAST('0.1234567890123456789' AS JSON)` coerces numbers to `DOUBLE` and rounds to `0.12345678901234568`. PostgreSQL `jsonb` preserves precision using `numeric`.

On PostgreSQL, **always choose `jsonb` over `json`** unless verbatim whitespace/key-order preservation is strictly required — `json` reparses raw text from `{` on every single access across every query.

### Repeated Key Bloat (100,000 Products, 8 Short Attributes)

| Storage Format | MySQL | PostgreSQL |
| :--- | :---: | :---: |
| 8 regular columns | 68 bytes/row | 76 bytes/row |
| 1 JSON / JSONB column | **173 bytes/row** | **215 bytes/row** |

Repeating key names in every row inflates storage **2.5x–2.8x** — adding **~105 MB** (MySQL) and **~139 MB** (PostgreSQL) per 1 million rows. Put universal keys (`brand`) in regular columns; keep sparse category-specific keys (`ram`, `fabric`, `seats`) inside JSON.

---

## 3. Document Growth, TOAST & Off-Page LOB Dead Zones

When a document grows too large for the main row, **PostgreSQL TOAST** compresses and slices payloads above ~2 KB into an external table (leaving an **18-byte pointer** inline), while **MySQL InnoDB (`DYNAMIC` row format)** moves columns exceeding ~8 KB rows to **off-page LOB** pages (leaving a **20-byte pointer**).

<JsonColumnsStorageDiagram initialTab="toast_zones" />

### Benchmark: `SELECT SUM(price) FROM products WHERE shop_id = 7` (10,000 Rows, Unindexed `shop_id`)

| Document Text Size | MySQL (16 KB cold pages) | PostgreSQL (8 KB buffers) |
| :--- | :---: | :---: |
| No JSON column | 38 | 84 |
| 0.2 KB (small inline) | 226 | 400 |
| **3.6 KB (inline dead zone!)** | **3,363 (~90x worse!)** | **1,429 (~17x worse!)** |
| **11 KB (offloaded)** | **52** | **114** |

- **Counter-intuitive physics:** An **11 KB** document makes `SUM(price)` dramatically *faster* than a **3.6 KB** document because the payload moves out of the main page, letting hundreds of rows pack into each page again!
- **Architectural fix:** If documents sit in the **1–8 KB dead zone** and list/reporting queries scan the main table, split the JSON column into a **1:1 companion table** (`product_attributes`).

### Full-Document Extraction & `SELECT *` Penalties

Even binary lookup requires loading and decompressing the **entire** document first (10,000 rows × 11 KB documents):

| Query on PostgreSQL (11 KB TOASTed JSONB) | 8 KB Buffers Read |
| :--- | :---: |
| `SELECT id` | 114 |
| 1 field via `->>` | 32,205 |
| **3 fields via three `->>` operators** | **96,387** (decompresses 3x!) |
| **3 fields via `jsonb_to_record(attributes)`** | **32,205** (decompresses 1x!) |

```sql
-- BAD: reads & decompresses the TOASTed JSONB 3 separate times (96,387 buffers)
SELECT attributes->>'brand', attributes->>'ram', attributes->>'views' FROM products;

-- GOOD: decodes each TOASTed document exactly once (32,205 buffers)
SELECT r.brand, r.ram, r.views
FROM products, jsonb_to_record(attributes) AS r(brand text, ram int, views int);
```

- **MySQL `SELECT *` trap:** Running `SELECT * FROM products WHERE shop_id = 999` (returning **0 rows**) reads **10,052 pages** on MySQL because InnoDB fetches LOB columns *before* passing rows up to the server layer for `WHERE` filtering. Listing explicit columns drops reads from **10,052 to 52 pages**. PostgreSQL keeps only the TOAST pointer during `WHERE` filtering (**114 buffers**).
- **MySQL 8.0 `Out of sort memory`:** Combining `SELECT *` with filesort `ORDER BY` copies multi-KB JSON payloads into `sort_buffer`, exhausting memory in production.

---

## 4. Update Internals: WAL Rewrite, Partial Updates & HOT Updates

Updating a single 4-byte counter (`views: 2000 -> 2001`) exposes the sharpest divergence between PostgreSQL and MySQL:

<JsonColumnsStorageDiagram initialTab="mysql_vs_pg" />

| Document Size | PostgreSQL WAL | MySQL Redo (`JSON_SET`) | MySQL Binlog (default `FULL`) |
| :--- | :---: | :---: | :---: |
| 4 KB | 417 B | 9,561 B | 8,565 B |
| 10 KB | 5,579 B | 676 B | 21,401 B |
| 100 KB | **50,463 B** | **739 B** | **218,551 B** |

### Why PostgreSQL Always Rewrites
PostgreSQL MVCC never updates rows in place. Once compressed JSONB exceeds ~2 KB and moves to TOAST (10 KB → ~4.7 KB compressed; 100 KB → ~45.7 KB compressed), **every** `jsonb_set()` rewrites the entire TOAST value into WAL (50 KB WAL per single view increment — **~25x worse** than a regular column's 227 B WAL!). Plus the first write after a checkpoint emits a full-page image.

### MySQL 8.0 Partial Update — 3 Strict Conditions
InnoDB performs an in-place LOB diff **only when ALL three hold**:
1. **Stored off-page (LOB):** Inline 4 KB rows still rewrite data page + undo log (9,561 B redo).
2. **Uses `JSON_SET` / `JSON_REPLACE` / `JSON_REMOVE` on the same column:** Full ORM overwrite (`SET attributes = ?`) explodes 100 KB redo log from **739 B to 117,800 B**! Enable `@DynamicUpdate` in Hibernate.
3. **Existing key & value fits in existing byte slot (≤100 B total diff):** Changing `"NEW"` → `"PROCESSING"` jumps 10 KB redo from **676 B to 13,892 B**.

### MySQL Binlog Amplification Trap (11 KB Document)

| Binlog Configuration | Bytes Sent Per `views` Increment |
| :--- | :---: |
| Default (`binlog_row_image = FULL`) | **23,800 B** (before + after full copy) |
| `binlog_row_value_options = PARTIAL_JSON` | 12,100 B (after-image shrunk only) |
| `PARTIAL_JSON` + `binlog_row_image = MINIMAL` | **323 B** |

*(Note: `NOBLOB` still retains the full before-image of JSON — **12,100 B** — in MySQL 8.0.41!)* And if Debezium/CDC runs against the table, it requires `binlog_row_image = FULL`, making hot counters inside JSON incompatible with CDC-enabled tables.

### PostgreSQL HOT Updates Killed by JSON Indexes
PostgreSQL checks HOT-update eligibility **per column, not per key**. Measured across 1,000 updates incrementing `views` (with `brand` unchanged and 50% page fillfactor):

| Index Strategy on `brand` | HOT Updates Achieved |
| :--- | :---: |
| No index on JSON | **1,000 / 1,000** |
| Expression index `(attributes->>'brand')` | **0 / 1,000** |
| `STORED` generated column + B-Tree index | **1,000 / 1,000** |

```sql
-- PostgreSQL 18 defaults generated columns to VIRTUAL (not indexable yet); specify STORED explicitly.
-- Note: ADD COLUMN ... STORED rewrites the whole table — use online promotion on large tables.
ALTER TABLE products
  ADD COLUMN brand TEXT GENERATED ALWAYS AS (attributes->>'brand') STORED;
CREATE INDEX idx_products_brand ON products (brand);
```

---

## 5. Query Planner Statistics & Indexing Mechanics

`ANALYZE` never collects histograms for keys inside JSON. PostgreSQL falls back to blind default selectivity guesses: **0.5%** for equality/`BETWEEN` and **33.3%** for one-sided ranges (`>`, `>=`, `<`, `<=`).

<JsonColumnsStorageDiagram initialTab="indexing" />

On **200,000 phones** (half Samsung):
- `attributes->>'brand' = 'Samsung'`: Planner guesses **1,000** rows; actual is **100,086**.
- Combining 3 JSON predicates (`brand`, `is_5g`, `dual_sim`): `200,000 × 0.005³ = 0.025` → rounded to **1 row** (actual **24,910**), causing a catastrophic Nested Loop join reading **104,640 buffers**!

```sql
-- PostgreSQL 14+: Fix planner blindness with extended expression statistics
CREATE STATISTICS st_products_attr
  ON (attributes->>'brand'), (attributes->>'is_5g'), (attributes->>'dual_sim')
  FROM products;
ANALYZE products; -- Mandatory! Stats remain empty without ANALYZE.
```

After running both statements, the planner estimates **25,413 rows**, switches to **Hash Join**, and buffer reads plummet from **104,640 to 6,082** (17x fewer reads).

### Expression Index vs. GIN Pitfalls
- **MySQL 8.0.13+ collation mismatch:** Creating an expression index without `COLLATE utf8mb4_bin` silently compiles, yet `WHERE attributes->>'$.sku' = 'SKU-777'` still full-table-scans because `->>` outputs `utf8mb4_bin`!

```sql
CREATE INDEX idx_products_sku ON products
  ((CAST(attributes->>'$.sku' AS CHAR(64)) COLLATE utf8mb4_bin));
```

- **PostgreSQL GIN limits:** On a 39 MB products table, a single-key B-Tree is **6 MB** vs. **33 MB** GIN (or **26 MB** `jsonb_path_ops`). GIN **ignores `->>`**, **cannot do range scans (`>=`) or `ORDER BY`**, and only accelerates `@>`, `?`, `@?`, `@@`.

---

## 6. Five Antipatterns, Five Silent Traps & Safe Promotion Path

### Five Antipatterns to Reject in Code Review
1. **Filtering/joining/sorting hot keys inside JSON** (causes 100x planner misestimates and currency-string sort bugs).
2. **Two-column `id, data JSON` tables** (Bhoos spent ~2 months migrating player profiles back out of `jsonb`).
3. **Money, foreign keys, or statuses inside JSON** (no `FOREIGN KEY`, MySQL `DOUBLE` rounding, `CHECK` fooled by `NULL` on typo `'pirce'`). Always write type-safe checks:
   ```sql
   CHECK (CASE WHEN jsonb_typeof(attributes->'price') = 'number'
               THEN (attributes->>'price')::numeric > 0
               ELSE false END)
   ```
4. **Hot counters or unbounded arrays inside JSON:** Appending 2,000 price changes to a JSON array generates **161.4 MB redo / 296.8 MB binlog** (MySQL) and **30 MB WAL** (PG) vs. **0.7 MB redo / 0.6 MB binlog / 0.6 MB WAL** inserting child rows!
5. **Using JSON to "avoid migrations":** Pushes migration complexity into every reader/writer (incident.io had to maintain dual readers and 1,000-row backfills). Nullable trailing columns are metadata-only `INSTANT` operations on MySQL 8.0.12+ and PostgreSQL 11+.

### Five Silent Production Traps (Zero Exceptions Logged!)
1. **Read-modify-write lost updates:** App loads JSON, edits one key, overwrites full column — clobbers concurrent updates. Fix with `@Version`, `SELECT ... FOR UPDATE`, or SQL `jsonb_set`/`JSON_SET`.
2. **PostgreSQL `jsonb_set(..., NULL)` wipes the entire column to `NULL`!** (Pleroma outage.) Delete keys with `attributes - 'status'` instead.
3. **PostgreSQL `attributes @> '{}'` matches 100% of rows** when dynamic filter maps are empty. Strip `@>` in app code when empty.
4. **MySQL `->>` turns JSON `null` into the 4-character string `'null'`**, so `IS NULL` evaluates to `0` (false)! Omit absent keys instead of storing JSON `null`.
5. **MySQL composite multi-valued index bug (#113557 / #118299, through 8.0.42 & 8.4.5):** Rows with empty arrays `{"tags": []}` emit **zero** index entries. Even `SELECT * FROM sample_products WHERE shop_id = 7` (never mentioning `tags`!) picks `idx_shop_tags` and **silently drops empty-array rows**.

### Zero-Downtime 5-Step Key Promotion Path
1. Add nullable column with short `lock_timeout` / `lock_wait_timeout` (metadata-only).
2. Dual-write both JSON key and new column; keep reads on JSON.
3. Backfill historical rows in keyset batches of **1,000 rows** per transaction (sanitizing dirty strings like `"N/A"`).
4. Reconcile, build index, run mandatory `ANALYZE`, flip reads to new column.
5. Stop dual-writing JSON key and prune old keys gradually.

### When JSON Truly Wins (Production Evidence)
- **Wix (MySQL, `TEXT` blob):** ~100M sites, 1.0–1.5 ms average reads avoiding 4 joins.
- **Odoo 16 (PG `jsonb`):** Translations stored inline (reads faster; translation imports 2x slower).
- **Heap (PG `jsonb`):** Extracted 45 hot fields out of `jsonb` to save ~30% disk.
- **GitLab (PG `jsonb`):** Mandatory app schema validation + `CHECK` capping payload size at **64 KB**.
- **Outbox payloads (lesson learned):** One import stuffed an entire run into a single JSON outbox event, exceeding Kafka's max message size and stalling CDC — cap batch events (e.g., 200 items/event).
- **When to escalate to MongoDB:** WiredTiger keeps 100 KB docs contiguous (1.8 cold blocks vs 7.4 MySQL pages vs 11 PG buffers), keeps `$set` journal tiny (~446–447 B), and provides **compound multikey** (`{tags: 1, created_at: -1}`) and **wildcard** (`{"attributes.$**": 1}`) indexes supporting sorted/range filters GIN cannot do.

---

## 🧠 Senior/Staff Interview Playbook: How to Ace JSON Column Internals Interviews

### 1. The 60-Second Senior Framing Strategy
1. **State the Core Physical Invariant:** JSON columns buy **data locality** inside SQL at the cost of **filterability, narrow updates, and relational constraints**.
2. **Quantify Engine Thresholds:** Call out the **TOAST/LOB dead zone** (~1–8 KB inline bloating scans up to 90x), PostgreSQL's full-row MVCC rewrite (50 KB WAL on 100 KB doc), and MySQL's `FULL` binlog doubling writes to 218 KB.
3. **Highlight Silent Failure Boundaries:** Mention planner blindness (0.5% default guess causing 17x buffer blowups), lost HOT updates on PG expression indexes, and MySQL's silent multi-valued index empty-array bug.
4. **Enforce Day-2 Hygiene:** Always pair JSON columns with `CHECK` type + 64 KB size caps, `@DynamicUpdate`, explicit column projections, and a 5-step dual-write key promotion path.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We added a JSONB column so we never have to run ALTER TABLE migrations again — isn't that cleaner?"
* **Junior/Mid Answer:** *"Yes, schema-less JSONB lets product move faster because adding a field doesn't lock the table."*
* **Principal Rebuttal:** *"That doesn't eliminate migrations — it pushes schema drift into every reader and writer forever. On PostgreSQL 11+ and MySQL 8.0.12+, adding a nullable trailing column is already a metadata-only `INSTANT` operation. With JSONB, you lose `NOT NULL`, `FOREIGN KEY`, accurate `ANALYZE` statistics (defaulting to 0.5% selectivity), and inflate row size 2.5x–2.8x from repeated key names."*

#### Trap 2: "Our PostgreSQL table has a GIN index on `attributes`, why is `WHERE attributes->>'sku' = 'SKU-777'` still doing a Seq Scan?"
* **Junior/Mid Answer:** *"Probably the table is too small, or we should run VACUUM."*
* **Principal Rebuttal:** *"GIN only supports containment and existence operators (`@>`, `?`, `@?`, `@@`) — it completely ignores the `->>` text extraction operator! You must rewrite the query to `attributes @> '{"sku": "SKU-777"}'`, or create a B-Tree expression index (remembering it disables HOT updates for every JSON write on that row) or better yet a `STORED` generated column."*

#### Trap 3: "Using `JSON_SET` in MySQL 8.0 makes updating a counter inside a 100 KB JSON doc cheap on replication, right?"
* **Junior/Mid Answer:** *"Yes, MySQL 8.0 supports partial JSON updates, so only a few bytes hit the disk and replica."*
* **Principal Rebuttal:** *"Only redo log drops to 739 bytes — and only if the column is stored off-page, uses `JSON_SET`/`REPLACE`/`REMOVE` directly, and stays within the old byte slot (&le;100 B diff). Binlog **still writes full before- and after-images** (218 KB per click!) unless you enable both `binlog_row_value_options=PARTIAL_JSON` and `binlog_row_image=MINIMAL` — which breaks CDC tools like Debezium that require `FULL`."*

#### Trap 4: "We only added a 3.5 KB JSON column and stopped selecting it, so our `SUM(price)` analytics query shouldn't slow down."
* **Junior/Mid Answer:** *"Right, since `SUM(price)` doesn't read the JSON column, performance stays identical."*
* **Principal Rebuttal:** *"That lands squarely in the **1–8 KB inline dead zone**. InnoDB only offloads columns to off-page LOBs past ~8 KB rows, so 3.6 KB JSON stays inside main 16 KB pages, slashing row density from dozens to ~3 rows per page and spiking `SUM(price)` from 38 to **3,363 pages (~90x slower)**. Move 1–8 KB JSON columns into a 1:1 companion table (`product_attributes`)."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **JSON vs JSONB (PG)** | "JSONB is just faster JSON." | "Binary offset directory avoids reparsing text per query, collapses duplicate keys, sorts keys, and breaks raw HMAC verification." |
| **Counter inside 100 KB doc** | "Just update the single key in JSON." | "PG rewrites ~50 KB WAL & breaks HOT updates; MySQL emits 218 KB binlog under default `FULL` row image. Extract counters to dedicated columns." |
| **Planner estimation** | "PostgreSQL handles JSONB queries well." | "No stats inside JSON — defaults to 0.5% / 33.3%; `CREATE STATISTICS` + `ANALYZE` dropped reads from 104,640 to 6,082 buffers." |
| **Empty array indexing (MySQL)** | "Put `(shop_id, tags)` in a multi-valued index." | "Empty `[]` produces zero entries — MySQL Bugs #113557/#118299 silently drop rows even when filtering only `shop_id = 7`!" |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Database Knowledge Base](/technical-knowledge/database)
- [Storage Engines & Data Structures](/technical-knowledge/database/storage-engines-data-structures)
- [SQL vs. NoSQL: Choosing Databases by Access Pattern](/technical-knowledge/database/sql-vs-nosql-access-patterns)
- [MySQL Indexing Beyond Equality](/technical-knowledge/database/mysql-indexing-beyond-equality)
- [NoSQL & Distributed Databases](/technical-knowledge/database/nosql-distributed)
