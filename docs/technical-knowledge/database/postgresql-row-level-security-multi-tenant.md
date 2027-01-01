---
id: postgresql-row-level-security-multi-tenant
title: "PostgreSQL Row Level Security (RLS) & MySQL Tenant Guard: Bulletproof Multi-Tenant Isolation"
sidebar_label: "PostgreSQL RLS & Tenant Guard"
description: "Stop cross-tenant data leaks when a query forgets WHERE tenant_id: PostgreSQL RLS (USING, WITH CHECK, FORCE, set_config transaction-local, NULLIF, STABLE planner index trap), PgBouncer session bleed, and MySQL AST tenant guards for GORM (sqlhooks + TiDB parser) and Hibernate (@TenantId + StatementInspector)."
tags: [database, postgresql, mysql, rls, multi-tenant, security, pgbouncer, hibernate, gorm]
sidebar_position: 14
---

import PostgresRlsMultiTenantDiagram from '@site/src/components/PostgresRlsMultiTenantDiagram';

# Row Level Security in PostgreSQL & Tenant Guard Alternatives on MySQL

In a shared-table multi-tenant SaaS database (`customers`, `orders`), one single forgotten `WHERE tenant_id = ?` inside a new CSV export API lets **Company A download every customer belonging to Company B**. Staging tests never catch it because staging usually seeds only one tenant.

This guide implements **defense-in-depth multi-tenant isolation** tested on **PostgreSQL 16.14** and **MySQL 8.0.41** (GORM 1.31 + Hibernate 6.6).

---

## 1. PostgreSQL Row Level Security: `USING`, `WITH CHECK` & Fail-Closed Design

Think of a shared table as an office tower where each company leases a floor. Without RLS, the lobby receptionist must manually remember to ask every visitor which floor they belong to. **RLS installs automatic keycard turnstiles on every floor** — even if the receptionist forgets to ask, the wrong card never opens the door.

```sql
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON customers
    USING      (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::bigint)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::bigint);
```

<PostgresRlsMultiTenantDiagram initialTab="rls_using_check" />

### Policy Evaluation Order (Read vs. Write)
- **`SELECT` / `DELETE`:** PostgreSQL applies `USING` to existing rows. Wrong-tenant rows are **silently hidden (`0 rows` / `DELETE 0`)** — completely neutralizing cross-tenant IDOR even if an attacker passes a valid foreign `id`.
- **`INSERT`:** PostgreSQL applies `WITH CHECK` to the new row. Wrong `tenant_id` raises: `ERROR: new row violates row-level security policy for table "customers"`.
- **`UPDATE`:** Checks `USING` *first* to locate rows (foreign ID returns `UPDATE 0`), then checks `WITH CHECK` on the *updated* row (attempting `SET tenant_id = 2` raises a policy violation error).
- **Default-deny:** Enabling RLS with **no** policy blocks all regular roles (0 rows read, errors on write).

### Defense-in-Depth: NEVER Stop Writing `WHERE tenant_id = $1`
Keep explicit `WHERE tenant_id = $1` in every SQL query even after enabling RLS:
1. Background roles with `BYPASSRLS` (or superusers, or owners without `FORCE`) bypass policies entirely — a shared repository method missing `WHERE` leaks every tenant's rows when invoked by a batch job!
2. New tables whose migration forgets `ENABLE ROW LEVEL SECURITY` stay protected until CI catches them.
3. Code reviewers immediately spot missing filters without checking old migration files.

---

## 2. Transaction-Local `set_config` & Connection Pool Bleed

<PostgresRlsMultiTenantDiagram initialTab="pool_set_local" />

Always set the tenant context **transaction-locally** using `set_config(..., true)` (preferred over `SET LOCAL`, because `SET` cannot accept prepared statement bind parameters `$1` safely):

```sql
BEGIN;
SELECT set_config('app.tenant_id', $1, true); -- is_local = true!
SELECT id, tenant_id, name FROM customers WHERE tenant_id = $1 ORDER BY id;
COMMIT;
```

```go
func WithTenantTx(ctx context.Context, db *sql.DB, tenantID int64, fn func(*sql.Tx) error) error {
    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
        return err
    }
    defer tx.Rollback()

    if _, err := tx.ExecContext(ctx,
        "SELECT set_config('app.tenant_id', $1, true)",
        strconv.FormatInt(tenantID, 10),
    ); err != nil {
        return err
    }
    if err := fn(tx); err != nil {
        return err
    }
    return tx.Commit()
}
```

> **Source of Truth:** Always extract `tenantID` from the verified server-side session or signed JWT — **never** from headers, query parameters, or request bodies.

### Why `NULLIF(..., '')` Is Mandatory
- On a **brand-new** connection, `current_setting('app.tenant_id', true)` returns `NULL` &rarr; `tenant_id = NULL` evaluates to unknown &rarr; **0 rows (fail closed)**.
- On a **reused pooled** connection after `COMMIT`, PostgreSQL resets the custom GUC to **empty string `''`**, NOT `NULL`! Without `NULLIF(..., '')`, casting `''::bigint` throws `ERROR: invalid input syntax for type bigint: ""` — turning missing-context bugs into flaky 500s on reused connections vs. `[]` on fresh ones.

---

## 3. Three Critical PostgreSQL RLS Mistakes

### Mistake 1: Session-Level `SET` on Connection Pools / PgBouncer
Calling `SET app.tenant_id = '1'` (no `LOCAL`) or `set_config('app.tenant_id', $1, false)` persists across `COMMIT` for the life of the physical connection. The next request reusing that pooled connection without calling `set_config` **inherits Tenant 1's rows** — destroying fail-closed guarantees. Under **PgBouncer transaction pooling**, it even leaks across completely different application pods!

### Mistake 2: Running Your App as Table Owner (or Missing `FORCE`)
Table owners **bypass RLS by default** unless `FORCE ROW LEVEL SECURITY` is enabled:

```sql
ALTER TABLE customers FORCE ROW LEVEL SECURITY;
```

Even with `FORCE`, **superusers** and roles with `BYPASSRLS` still bypass policies. Separate roles strictly:
- `crm_owner` (`rolsuper = f, rolbypassrls = f`): runs schema migrations only.
- `crm_app` (`rolsuper = f, rolbypassrls = f`): DML only (`SELECT/INSERT/UPDATE/DELETE`), does **not** own tables.
- `crm_job` (`BYPASSRLS`, isolated): used strictly by audited cross-tenant seed/backfill/report jobs.

### Mistake 3: Missing `tenant_id` Index or Wrapping in a `VOLATILE` Function
On **200,004 rows** (102 tenants, Tenant 7 has 2,000 rows):
- **No index on `tenant_id`:** `Parallel Seq Scan` evaluates the policy filter across all 200,004 rows.
- **Add `CREATE INDEX customers_tenant_id_idx ON customers (tenant_id, id)`:** Planner switches to `Bitmap Index Scan` using `Index Cond`.
- **The hidden `VOLATILE` trap:** Wrapping `current_setting` in a plain PL/pgSQL helper defaults to `VOLATILE` (like `random()`), forcing the planner to **abandon the index** and call the function **200,004 times**! Declare it `STABLE`:

```sql
ALTER FUNCTION current_tenant() STABLE;
-- Planner now evaluates current_tenant() ONCE and restores Bitmap Index Scan!
```

Always run `EXPLAIN` as **`crm_app`**, never as superuser (superusers skip the policy entirely, producing misleading plans).

---

## 4. MySQL Alternative: Application-Layer SQL AST Tenant Guard

MySQL 8.x has **no native Row Level Security**. Move the gatekeeper directly in front of the database driver — parse every outbound SQL query's AST and **block execution** if any tenant-scoped table lacks a valid filter.

<PostgresRlsMultiTenantDiagram initialTab="mysql_guard" />

### Auto-Discovering Protected Tables & Strict AST Rules
Load tenant-scoped tables once at startup from `information_schema` (excluding shared tables like `countries`):

```sql
SELECT table_name FROM information_schema.columns
WHERE table_schema = DATABASE() AND column_name = 'tenant_id';
```

Enforce three strict AST rules on every `SELECT`, `UPDATE`, `DELETE`, and `INSERT`:
1. **Per-table top-level `AND` predicate:** Every tenant-scoped table alias — main table, `JOIN`, and **every subquery** — must have `alias.tenant_id = ?` in the top-level `AND` chain of `WHERE` or `ON`.
2. **Reject `OR` bypasses:** `WHERE tenant_id = ? OR 1 = 1` is immediately blocked.
3. **Require `tenant_id` in `INSERT` column lists.**

Why require `tenant_id` on **both** tables in a `JOIN`? Consider this real leak:

```sql
-- BUG: o.tenant_id is missing! LEFT JOIN keeps Tenant 2 orders (with NULL customer name)!
SELECT o.id, o.amount, c.name FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id AND c.tenant_id = ?;
```

Without a tenant guard, Tenant 1 reads Tenant 2's orders (700 and 70) with `customer = NULL`! The guard catches it immediately: `table orders (alias o) has no o.tenant_id = ? in top-level AND`.

### Go / GORM: `sqlhooks` + TiDB SQL Parser
Registering at the `database/sql` driver layer intercepts `Find`, `First`, `Raw`, `Exec`, transactions, and auto-generated `Preload("Orders")` queries in one chokepoint:

```go
guard := tenantguard.New(tables, tenantguard.Enforce)
sql.Register("mysql-tenant-guard", sqlhooks.Wrap(&mysql.MySQLDriver{}, guard))

db, err := gorm.Open(gormmysql.New(gormmysql.Config{
    DriverName: "mysql-tenant-guard",
    DSN:        dsn,
}), &gorm.Config{})
```

### Java / Hibernate 6+: `@TenantId` + `StatementInspector` (JSqlParser)
Combine Hibernate 6's automatic `@TenantId` (handles `session.find()` and lazy loads!) with `StatementInspector` (catches raw native queries and hand-written HQL):

```java
@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    private String name;
}

public final class TenantGuardInspector implements StatementInspector {
    private final TenantGuard guard;

    public TenantGuardInspector(TenantGuard guard) { this.guard = guard; }

    @Override
    public String inspect(String sql) {
        guard.check(sql); // JSqlParser AST check; throws TenantGuardException
        return sql;
    }
}
```

*(In Spring Boot, register via `HibernatePropertiesCustomizer` using `hibernate.session_factory.statement_inspector` and provide a `CurrentTenantIdentifierResolver` bean.)*

### Safe Rollout, Bounded Cache & Audited Bypass
- **Bounded AST cache:** Cache parsed SQL verdicts using an LRU/Caffeine cache (unbounded maps leak RAM on variable-length `IN (?, ?, ...)` queries).
- **Explicit audited bypass:** Route admin/migration jobs through `WithoutTenantCheck(ctx)` (Go) or `ThreadLocal`-scoped `TenantGuard.withoutTenantCheck(...)` (Java — child `@Async`/pool threads do **not** inherit the bypass flag, failing closed!).
- **Roll out with `LogOnly` first:** Log offending queries for several days before flipping to `Enforce`.

### CI Enforcement Query (PostgreSQL)

```sql
-- Must return ZERO rows in CI!
SELECT c.relname AS table_missing_rls
FROM pg_class c
JOIN pg_attribute a ON a.attrelid = c.oid
WHERE a.attname = 'tenant_id'
  AND c.relkind = 'r'
  AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity);
```

---

## 🧠 Senior/Staff Interview Playbook: How to Ace Multi-Tenant Isolation Interviews

### 1. The 60-Second Senior Framing Strategy
1. **Assume Humans Forget `WHERE`:** Frame tenant isolation as **defense-in-depth** — explicit `WHERE tenant_id = ?` for normal flow, backed by database-enforced **PostgreSQL RLS** (or AST **SQL tenant guard** on MySQL), plus CI catalog checks.
2. **Design for Fail-Closed:** Missing tenant context must yield **0 rows** or an explicit exception — never silently fall back to returning all tenants.
3. **Call Out Pool & Privilege Physics:** Proactively nail `set_config(..., true)` (transaction-local) + `NULLIF(..., '')`, `FORCE ROW LEVEL SECURITY` + separated `crm_app` role, and `STABLE` policy helper functions.
4. **Test With &ge;2 Tenants:** Single-tenant staging suites never detect missing filters.

### 2. Classic Interviewer Traps & Principal Rebuttals

#### Trap 1: "We enabled PostgreSQL RLS, so we can drop `WHERE tenant_id = ?` from our SQL queries to keep code DRY."
* **Junior/Mid Answer:** *"Yes, RLS already enforces isolation automatically, so repeating `WHERE` is redundant."*
* **Principal Rebuttal:** *"Never drop explicit `WHERE tenant_id = ?`! Any shared repository method invoked by a `BYPASSRLS` batch job or backfill role ignores RLS entirely and leaks every tenant's rows. Plus, explicit `WHERE` protects any new table whose migration forgot `ENABLE ROW LEVEL SECURITY` and keeps missing filters visible during PR review."*

#### Trap 2: "We run `SET app.tenant_id = '1'` when a request starts with PgBouncer transaction pooling. Safe?"
* **Junior/Mid Answer:** *"Yes, because each HTTP request sets the right tenant ID on its connection."*
* **Principal Rebuttal:** *"That causes catastrophic **cross-tenant session bleed**! Without `LOCAL` (or `set_config(..., true)`), the setting persists on the physical connection after `COMMIT`. The next request — potentially from a *different service* sharing PgBouncer — inherits Tenant 1 if any code path skips setting context. Always use `SELECT set_config('app.tenant_id', $1, true)` inside an explicit `BEGIN...COMMIT`, paired with `NULLIF(..., '')`."*

#### Trap 3: "We wrapped `current_setting('app.tenant_id', true)` in a nice PL/pgSQL function `current_tenant()`, and now RLS queries are 100x slower despite our index."
* **Junior/Mid Answer:** *"RLS adds per-row policy overhead, so maybe PostgreSQL can't index RLS tables."*
* **Principal Rebuttal:** *"PostgreSQL indexes RLS predicates cleanly as `Index Cond` — the culprit is function volatility. Unannotated PL/pgSQL functions default to `VOLATILE`, forbidding B-Tree seeks and forcing a `Seq Scan` that calls `current_tenant()` on every single row (200,004 times!). Mark it `ALTER FUNCTION current_tenant() STABLE;` to evaluate once per query and restore the index scan."*

#### Trap 4: "MySQL doesn't have RLS — is database-per-tenant the only safe option?"
* **Junior/Mid Answer:** *"Yes, without RLS you either trust code reviews or spin up one schema/database per customer."*
* **Principal Rebuttal:** *"Schema-per-tenant explodes connection pools and DDL migration time at thousands of tenants. Instead, stack an **AST-level SQL tenant guard** at the driver/ORM boundary (`sqlhooks` + TiDB parser in Go; Hibernate 6 `@TenantId` + `StatementInspector` / JSqlParser in Java) rejecting missing `alias.tenant_id = ?`, `OR` bypasses, `LEFT JOIN` leaks, and unfiltered subqueries — rolled out safely via `LogOnly` &rarr; `Enforce`."*

### 3. Mid-Level vs. Principal Candidate Cheat Sheet

| Concept / Scenario | Mid-Level Candidate Says | Principal Candidate Demonstrates |
| :--- | :--- | :--- |
| **Tenant context propagation** | "Use `SET app.tenant_id = ...`." | "Use `SELECT set_config('app.tenant_id', $1, true)` inside TX + `NULLIF(..., '')` to avoid pool bleed & `''::bigint` 500s." |
| **Table owner privileges** | "`ENABLE ROW LEVEL SECURITY` covers everyone." | "Owners bypass RLS without `FORCE ROW LEVEL SECURITY`; separate `crm_owner`, `crm_app`, and `crm_job` roles." |
| **MySQL `LEFT JOIN` safety** | "Filtering `customers.tenant_id` in `ON` is enough." | "`LEFT JOIN` preserves all Tenant 2 rows from `orders` with `NULL` customer — require `tenant_id` on every table alias." |
| **ORM blind spots** | "Hibernate queries are safe with manual HQL checks." | "`session.find()` and lazy loads bypass manual checks — combine `@TenantId` with `StatementInspector` for native SQL." |

---

## 🔗 Related Knowledge & Canonical Deep Dives

- [Database Security](/technical-knowledge/database/database-security)
- [Database Knowledge Base](/technical-knowledge/database)
- [PostgreSQL Heap Storage Architecture](/technical-knowledge/database/postgresql-heap-storage-architecture)
- [API Security](/technical-knowledge/security/api-security)
