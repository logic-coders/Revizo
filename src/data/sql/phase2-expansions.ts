import { Question } from "@/types";

export const sqlModelingAdditions: Question[] = [
  {
    id: "sql-phase2-1",
    question: "Explain Database Normalization (`1NF`, `2NF`, `3NF`, `BCNF`) vs Strategic **Denormalization** (`OLTP` vs `OLAP` Star/Snowflake Schema).",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Normalization splits tables so each fact lives in one place (`1NF` through `BCNF`), protecting OLTP databases from conflicting updates. Denormalization deliberately duplicates read-heavy fields—such as Star Schemas in OLAP warehouses—to eliminate expensive joins.",
      whyItExists:
        "Storing `customer_city` on every row of an `orders` table forces thousands of updates when a customer moves and leaves conflicting records if an update fails halfway. Conversely, normalizing analytics warehouses across 12 tables forces costly multi-way joins on billion-row scans.",
      mentalModel:
        "Remember 3NF as: \"The key (`1NF`), the whole key (`2NF`), and nothing but the key (`3NF`).\" Copying `unit_price` onto `order_items` is not a normalization mistake—it is a frozen historical snapshot so future catalog price changes never rewrite old receipts.",
      whatItIs:
        "Relational schema design balances write integrity against read speed by moving up normal forms for transactional cores (OLTP) and selectively denormalizing for analytics (OLAP).\n\n**Step-by-Step Normalization (`Orders` Example):**\n1. **1NF (Atomic Cells):** Every cell holds a single value—no comma-separated lists like `items = 'Laptop, Mouse'`.\n2. **2NF (Whole Composite Key):** Every non-key column must depend on the *entire* primary key. In `order_items(order_id, product_id, product_name)`, `product_name` depends only on `product_id`, so move it to `products`.\n3. **3NF (No Transitive Dependencies):** Non-key columns cannot depend on other non-key columns. In `employees(emp_id, dept_id, dept_name)`, `dept_name` depends on `dept_id`, not `emp_id`—move `dept_name` to `departments`.\n4. **BCNF (Every Determinant Is a Superkey):** Tightens 3NF for rare multi-key tables so no column determines only *part* of a candidate key.\n\n**Strategic Denormalization (`OLTP` vs `OLAP`):**\n• **OLTP Snapshots & Hot Counters:** Keep `snapshot_price_cents` on `order_items` (immutable history) or cache `orders_count` when avoiding joins matters.\n• **OLAP Star vs Snowflake Schema:** Warehouses like Snowflake and BigQuery flatten dimensions into a **Star Schema** (one wide `fact_orders` table joined to shallow `dim_customer` and `dim_product` tables), whereas a **Snowflake Schema** normalizes dimensions further (`dim_product -> dim_category`) at the cost of extra joins.",
      comparisonTable: {
        title: "Normal Forms Quick Reference (1NF through BCNF)",
        headers: ["Form", "Rule Enforced", "Violation Example"],
        rows: [
          ["1NF", "Atomic values, unique rows, no repeating CSV lists", "Column `phone_numbers = '555-1111, 555-2222'`"],
          ["2NF", "1NF + Every non-key depends on ENTIRE composite PK", "`order_items(order_id, product_id, product_name)` -> `product_name` depends only on `product_id`!"],
          ["3NF", "2NF + No transitive dependency (`A -> B -> C`)", "`employees(emp_id, dept_id, dept_name)` -> `dept_name` depends on `dept_id`, not `emp_id`"],
          ["BCNF", "For every functional dependency `X -> Y`, `X` MUST be a superkey", "Rare overlapping composite candidate keys where non-key determines part of key"]
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Clean 3NF OLTP Design WITH Intentional Historical Snapshot Price:
CREATE TABLE products (
    product_id BIGINT PRIMARY KEY,
    name TEXT NOT NULL,
    current_price_cents BIGINT NOT NULL
);

CREATE TABLE order_items (
    order_id BIGINT NOT NULL,
    product_id BIGINT REFERENCES products(product_id),
    quantity INT NOT NULL,
    snapshot_price_cents BIGINT NOT NULL, -- Intentional business snapshot (NOT transitive error!)
    PRIMARY KEY (order_id, product_id)
);`,
        explanation:
          "`products.name` stays normalized in `products`, while `snapshot_price_cents` is intentionally captured on `order_items` so past receipts remain accurate after future catalog price updates."
      },
      tradeoffs:
        "• **Normalization (3NF/BCNF):** Fast, anomaly-free writes with minimal storage duplication, yet reporting queries require more joins.\n• **Denormalization (Star Schema / Cached Fields):** Eliminates cross-table joins for fast reads and analytics, yet pushes sync responsibility onto application code, triggers, or CDC pipelines whenever source attributes change.",
      usedInProduction:
        "FinTech and ERP OLTP databases enforce 3NF in PostgreSQL for write integrity, while streaming CDC pipelines land data into Star Schema or One-Big-Table (OBT) marts in Snowflake, BigQuery, and ClickHouse.",
      importantTakeaways: [
        "3NF = \"The key (`1NF`), the whole key (`2NF`), and nothing but the key (`3NF`).\"",
        "Separate **frozen historical snapshots** (`snapshot_price_cents` -> store on `order_items`) from **live attributes** (`product_name` -> keep normalized).",
        "Use 3NF for OLTP cores and denormalized Star Schemas for read-heavy OLAP warehouses."
      ],
      followUpQuestions: [
        {
          question: "Why do OLAP warehouses like BigQuery/Snowflake prefer Denormalized Star Schemas over 3NF?",
          answer: "Columnar OLAP engines scan contiguous columns at high speed and avoid expensive cross-node shuffle joins when descriptive attributes sit flat inside Star dimension tables or One-Big-Table layouts."
        },
        {
          question: "When does JSONB in PostgreSQL break 1NF—and when is it justified?",
          answer: "Storing structured sub-fields inside `JSONB` relaxes 1NF atomicity, which is justified for sparse, dynamic user metadata (such as custom SaaS form fields) indexed with `GIN`—saving you from adding dozens of mostly-`NULL` columns."
        }
      ],
      relatedTopics: [
        { title: "SQL Joins Matrix", id: "sql-joins-matrix" },
        { title: "B+ Tree vs LSM Indexing & Denormalization", id: "sd-db-extra-1" }
      ]
    }
  },
  {
    id: "sql-phase2-2",
    question: "Compare **Views vs Materialized Views (`REFRESH CONCURRENTLY`)**, **Stored Procedures**, and **Triggers**—with production trade-offs.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "A View is a saved virtual query that runs live on every read. A Materialized View caches query results physically on disk for fast, indexable reads until refreshed, while Stored Procedures run multi-step transactional SQL blocks and Triggers fire automatically on table writes.",
      whyItExists:
        "Re-running heavy 10-table `GROUP BY` dashboard queries on every page load saturates primary database CPUs unless cached in Materialized Views. Meanwhile, teams need to know when server-side Stored Procedures or Triggers help—and when they create hidden bugs.",
      mentalModel:
        "A View is a saved recipe you cook fresh on every order. A Materialized View pre-bakes a tray of cookies every 15 minutes so readers grab one instantly, while a Trigger is an automatic tripwire attached to `INSERT`/`UPDATE`/`DELETE`.",
      whatItIs:
        "These four database objects encapsulate query and write logic directly inside the database server, each with distinct performance and maintainability traits.\n\n**How Each Object Works:**\n1. **Standard View (`CREATE VIEW`):** Stores only SQL text (`0` extra row storage). Always 100% real-time, great for hiding sensitive columns (`ssn`, `password_hash`) and simplifying repeated joins—but provides zero speedup.\n2. **Materialized View (`CREATE MATERIALIZED VIEW`):** Persists computed rows on disk and supports B-Tree indexes (`< 5 ms` reads). Data stays frozen until refreshed; pairing a `UNIQUE INDEX` with `REFRESH MATERIALIZED VIEW CONCURRENTLY` refreshes rows without blocking live readers.\n3. **Stored Procedures (`CALL proc()`):** Execute multi-statement SQL blocks inside the DB with `COMMIT`/`ROLLBACK` support—handy for bulk set-based backfills, risky when core domain rules get buried outside Git-tested application services.\n4. **Triggers (`BEFORE`/`AFTER INSERT|UPDATE|DELETE`):** Automatically run on every row or statement change—great for lightweight `updated_at` timestamps or audit logs, dangerous when cascading triggers hide slow unexpected writes.",
      comparisonTable: {
        title: "SQL View vs Materialized View vs Table",
        headers: ["Feature", "Standard View", "Materialized View (Postgres)", "Base Table"],
        rows: [
          ["Disk Storage", "0 bytes (query definition only)", "Stores computed rows physically on disk", "Stores primary raw rows"],
          ["Data Freshness", "100% live (real-time)", "Stale until `REFRESH` runs", "100% live"],
          ["Supports Indexes?", "No (uses underlying table indexes)", "**Yes!** Add B-Tree indexes directly on results", "Yes"],
          ["Read Performance", "Same as running base query", "**Sub-ms fast!** Pre-aggregated", "Depends on query complexity"]
        ]
      },
      codeDemo: {
        language: "sql",
        code: `CREATE MATERIALIZED VIEW mv_daily_revenue AS
SELECT date_trunc('day', created_at) AS day, merchant_id, SUM(amount_cents) AS total_cents
FROM orders
WHERE status = 'PAID'
GROUP BY 1, 2;

-- Required UNIQUE index so CONCURRENTLY never blocks live dashboard SELECTs!
CREATE UNIQUE INDEX idx_mv_daily_rev_pk ON mv_daily_revenue (day, merchant_id);

-- Refresh cleanly in background cron without acquiring an ACCESS EXCLUSIVE read lock!
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_revenue;`,
        explanation:
          "Without `CONCURRENTLY`, `REFRESH MATERIALIZED VIEW` locks out every reader until the refresh finishes. Adding `idx_mv_daily_rev_pk` lets Postgres diff old and new rows online with `CONCURRENTLY`."
      },
      tradeoffs:
        "• **Views & Materialized Views:** Views keep data live with zero storage, while Materialized Views trade minor staleness and refresh CPU for sub-millisecond reads.\n• **Stored Procedures & Triggers:** Eliminate network round-trips for bulk batch work or `updated_at` stamps, yet hiding core business rules in triggers or procedures makes unit testing, debugging, and horizontal scaling harder.",
      usedInProduction:
        "SaaS analytics dashboards use PostgreSQL Materialized Views refreshed with `CONCURRENTLY` for hourly rollups, while keeping lightweight `updated_at` triggers and putting domain logic in backend microservices.",
      importantTakeaways: [
        "Always add a `UNIQUE INDEX` to a PostgreSQL Materialized View so you can run `REFRESH MATERIALIZED VIEW CONCURRENTLY` without blocking readers.",
        "Views simplify SQL and column security, but never speed up slow underlying joins.",
        "Keep core business workflows in version-controlled application services rather than hidden inside database Triggers or Stored Procedures."
      ],
      followUpQuestions: [
        {
          question: "Can you execute INSERT/UPDATE through a standard SQL View?",
          answer: "Only simple single-table views without aggregates, `DISTINCT`, `GROUP BY`, or `UNION` are directly updatable. Complex multi-join views are read-only unless backed by `INSTEAD OF` triggers."
        },
        {
          question: "When is a CTE (WITH) strictly better than creating a persistent View?",
          answer: "Use a CTE when a sub-query is specific to one statement or needs `WITH RECURSIVE` traversal, avoiding unnecessary persistent views cluttering shared database schemas."
        }
      ],
      relatedTopics: [
        { title: "CTEs vs Subqueries vs Temp Tables", id: "sql-cte-vs-subquery-vs-temp-table" },
        { title: "Covering Indexes & Execution Plans", id: "sql-covering-index-include" }
      ]
    }
  },
];

export const sqlPerformanceSchemaAdditions: Question[] = [
  {
    id: "sql-phase2-3",
    question: "Compare **Table Partitioning (`RANGE` / `HASH` / `LIST`)** vs **Database Sharding**—and how **Partition Pruning** accelerates multi-billion-row SQL tables.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Partitioning splits one massive table into smaller physical sub-tables on the *same* server, allowing Partition Pruning to skip irrelevant chunks and enabling instant `DROP` archival. Sharding distributes data across *multiple independent* database servers once a single node hits hardware limits.",
      whyItExists:
        "Deleting 50 million expired rows from an unpartitioned 500M-row table generates massive WAL logs, locks, and `VACUUM` bloat. Monthly partitioning replaces slow `DELETE`s with a 5-millisecond `DROP TABLE`, while sharding scales writes beyond one machine.",
      mentalModel:
        "Partitioning splits one huge filing cabinet into monthly drawers inside a single office (`audit_events_2026_12`). Sharding opens eight branch offices in different cities so eight separate servers handle writes at once.",
      whatItIs:
        "Both techniques break huge datasets into manageable chunks, operating at single-node vs multi-node scale.\n\n**Step-by-Step How Partitioning Works:**\n1. **Choose a Partition Strategy:**\n   • **`RANGE`:** Continuous bounds like monthly `created_at` timestamps or ID ranges.\n   • **`LIST`:** Discrete categories like `region IN ('US', 'EU', 'APAC')`.\n   • **`HASH`:** Even spread (`hash(tenant_id) % 16`) when no natural date or region boundary fits.\n2. **Partition Pruning in Action:** When a query includes `WHERE created_at >= '2026-12-01'`, the query planner inspects child partition bounds and opens *only* `audit_events_2026_12`—skipping 11 older monthly indexes completely.\n3. **Instant Retention Cleanup:** Instead of `DELETE FROM audit_events WHERE created_at < ...`, dropping `audit_events_2026_08` unlinks the disk file immediately with zero `VACUUM` overhead.\n4. **When to Shard:** Move to multi-server Sharding (via Vitess, Citus, or app-level routing) only after partitioning, read replicas, and vertical scaling can no longer absorb write IOPS or total storage.",
      internalWorking:
        "1. **Plan-Time & Execution-Time Pruning:** Static constants in `WHERE` prune partitions during query planning; prepared-statement parameters (`$1`) prune partitions dynamically right as execution begins.\n2. **Global Constraint Rule:** Because each partition has its own local B-Tree index, PostgreSQL requires every `PRIMARY KEY` and `UNIQUE` index on a partitioned table to include the partition key (`(event_id, created_at)`).",
      codeDemo: {
        language: "sql",
        code: `-- Declarative Monthly RANGE Partitioning in PostgreSQL:
CREATE TABLE audit_events (
    event_id BIGINT NOT NULL,
    tenant_id INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    payload JSONB
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_events_2026_12 PARTITION OF audit_events
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Partition Pruning skips EVERY other month automatically when WHERE includes created_at!
-- Dropping expired 90-day partitions runs instantly without VACUUM/WAL bloat:
-- DROP TABLE audit_events_2026_08;`,
        explanation:
          "Any query filtering `created_at` within December scans only `audit_events_2026_12`. Remember that any `PRIMARY KEY` or `UNIQUE` constraint on `audit_events` must include `created_at`."
      },
      tradeoffs:
        "• **Partitioning:** Keeps single-node ACID joins and fast `DROP` archival, yet queries missing the partition key scan *every* partition (`scatter-gather`), and having 10,000+ tiny partitions slows planning memory.\n• **Sharding:** Breaks past single-machine CPU and write-IOPS walls, yet makes cross-shard joins, global unique constraints, and shard rebalancing complex.",
      usedInProduction:
        "PostgreSQL native partitioning paired with `pg_partman` or TimescaleDB manages multi-billion-row telemetry, billing ledgers, and audit tables cleanly.",
      importantTakeaways: [
        "**Partition** when hot B-Tree indexes outgrow RAM or you need instant `DROP` retention; **Shard** when write throughput exceeds one machine.",
        "Always include the partition key in `WHERE` filters (for pruning) and in `PRIMARY KEY` / `UNIQUE` constraints.",
        "Size partitions sensibly (e.g., monthly or weekly)—avoid creating thousands of tiny partitions."
      ],
      followUpQuestions: [
        {
          question: "Why does DELETE FROM logs WHERE created_at < now() - interval '90 days' hurt PostgreSQL far more than dropping an old partition?",
          answer: "`DELETE` marks millions of dead tuples, writes gigabytes of WAL logs, bloats indexes, and triggers heavy `AUTOVACUUM` passes—whereas `DROP TABLE old_partition` releases disk space in milliseconds with zero bloat."
        },
        {
          question: "Difference between RANGE, LIST, and HASH partitioning?",
          answer: "`RANGE` splits continuous intervals (dates or IDs); `LIST` splits discrete values (`'US'`, `'EU'`); `HASH` spreads rows evenly across `N` buckets (`hash(user_id) % 16`) when there is no natural range or category."
        }
      ],
      relatedTopics: [
        { title: "Database Sharding & Consistent Hashing", id: "hld-db-1" },
        { title: "B+ Tree Indexing Internals", id: "sql-composite-index-leftmost-prefix" }
      ]
    }
  },
  {
    id: "sql-phase2-4",
    question: "Explain SQL **Partial Indexes**, **Constraints (`CHECK`, `FOREIGN KEY` Cascades)**, and **SQL Injection Defense**.",
    difficulty: "Easy",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Partial Indexes add a `WHERE` filter so the B-Tree indexes only hot rows (such as `status = 'PENDING'`). `CHECK` and `FOREIGN KEY` constraints enforce data rules at the DB layer, while parameterized queries plus identifier allowlists prevent SQL Injection.",
      whyItExists:
        "Tables using soft deletes (`deleted_at`) break a plain `UNIQUE(email)` constraint whenever a deleted user tries to re-register, and indexing 100M finished orders just to poll 5,000 pending jobs wastes gigabytes of RAM. Meanwhile, string concatenation—especially in dynamic `ORDER BY` clauses—opens SQL injection holes.",
      mentalModel:
        "Think of a Partial Index as carrying a pocket notebook with just the 5,000 open tasks instead of hauling around a 100-million-page archive of finished jobs.",
      whatItIs:
        "Combining smart indexes, table constraints, and safe query binding keeps schemas fast, consistent, and secure.\n\n**1. Partial Indexes (`WHERE ...`):**\n• **Tiny Footprint:** `CREATE INDEX idx_jobs_pending ON jobs(run_at) WHERE status = 'PENDING'` indexes only active jobs, keeping the B-Tree small enough to stay pinned in RAM.\n• **Soft-Delete Uniqueness:** `CREATE UNIQUE INDEX idx_users_active_email ON users(LOWER(email)) WHERE deleted_at IS NULL` enforces case-insensitive uniqueness among active users while letting deleted rows stay in history.\n\n**2. Database Constraints (`CHECK` & `FOREIGN KEY`):**\n• `CHECK (balance_cents >= 0)` blocks negative wallet bugs from *any* microservice or ad-hoc SQL script.\n• Prefer `ON DELETE RESTRICT` over deep `ON DELETE CASCADE` chains on core tables so deleting one parent can't silently lock and wipe millions of child rows—and always index child foreign-key columns manually in PostgreSQL.\n\n**3. SQL Injection Defense:**\n• Always pass user values via Parameterized Prepared Statements (`$1`, `?`), never string interpolation.\n• Because placeholders cannot bind column names or `ASC`/`DESC` keywords, map dynamic sort/filter parameters through a strict server-side allowlist `Map`.",
      codeDemo: {
        language: "sql",
        code: `-- 1. Soft-delete-friendly Unique Partial Index (keeps index tiny & allows re-signup!):
CREATE UNIQUE INDEX idx_users_active_email
ON users (lower(email))
WHERE deleted_at IS NULL;

-- 2. Partial Index for background job queue workers (ONLY indexes pending tasks!):
CREATE INDEX idx_jobs_pending
ON jobs (run_at ASC)
WHERE status = 'PENDING';

-- 3. Domain Check Constraint (zero buggy negative balances from any client!):
ALTER TABLE wallets ADD CONSTRAINT chk_non_negative CHECK (balance_cents >= 0);`,
        explanation:
          "`idx_users_active_email` combines an expression (`lower(email)`) with a partial filter (`WHERE deleted_at IS NULL`) for case-insensitive active uniqueness, while `idx_jobs_pending` keeps worker queue scans tiny."
      },
      tradeoffs:
        "• **Partial Indexes:** Cut index RAM and write cost sharply, yet the query planner can only use a partial index if your `SELECT` includes a matching `WHERE` condition (`WHERE status = 'PENDING'`).\n• **Constraints & Cascades:** `CHECK` and `FOREIGN KEY` constraints guarantee data invariants at the lowest layer, though deep `ON DELETE CASCADE` trees risk surprise multi-table locks—prefer explicit soft deletes or `RESTRICT` on critical tables.",
      usedInProduction:
        "PostgreSQL job runners (Graphile Worker, Oban, River) rely on partial indexes (`WHERE state = 'available'`), soft-deleted SaaS user tables use partial unique indexes, and fintech ledgers enforce `CHECK` balance invariants.",
      importantTakeaways: [
        "Use **Partial Indexes** (`WHERE status = 'PENDING'` or `WHERE deleted_at IS NULL`) whenever 95%+ of rows are inactive or archived.",
        "`PreparedStatement` placeholders (`$1`, `?`) bind **values only**—dynamic table names, column names, and `ORDER BY` directions still require strict server-side allowlists.",
        "Index child Foreign Key columns explicitly in PostgreSQL so parent deletes don't scan the child table."
      ],
      followUpQuestions: [
        {
          question: "Why don't SQL PreparedStatement parameters protect dynamic ORDER BY :sortColumn clauses?",
          answer: "Bind placeholders only escape literal values, not SQL identifiers (table/column names) or keywords (`ASC`/`DESC`). Always map user-chosen sort keys through a fixed server-side allowlist before building the query."
        },
        {
          question: "Do Foreign Keys automatically create indexes in PostgreSQL?",
          answer: "No. PostgreSQL enforces uniqueness on the parent Primary Key, not on the child's Foreign Key column—forgetting `CREATE INDEX ON orders(customer_id)` causes slow full-table scans when deleting a customer."
        }
      ],
      relatedTopics: [
        { title: "Composite Index Leftmost Prefix", id: "sql-composite-index-leftmost-prefix" },
        { title: "JDBC PreparedStatement & SQL Injection", id: "java-adv-5" }
      ]
    }
  },
  {
    id: "sql-phase2-5",
    question: "Solve these 3 High-Frequency **SQL Live-Coding Patterns**: **7-Day Rolling Active Retention**, **Conditional Pivoting (`FILTER`)**, and **Consecutive Streak / Islands**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Three core analytical SQL patterns handle most business reporting: `SUM(CASE WHEN ...)` or `FILTER` pivots rows into columns in one scan; window frames (`ROWS`/`RANGE`) compute 7-day rolling metrics and retention; and `dt - ROW_NUMBER()` groups unbroken consecutive streaks.",
      whyItExists:
        "Product dashboards, cohort retention funnels, and streak features require transforming flat event logs into structured cohorts, pivoted KPI columns, and consecutive date runs in a single fast database pass.",
      mentalModel:
        "For consecutive streaks, subtract `[1, 2, 3]` from `[Dec 1, Dec 2, Dec 3]`: every day in an unbroken streak lands on the same anchor date (`Nov 30`), while any missed day jumps the anchor forward.",
      whatItIs:
        "These three reusable patterns cover conditional pivoting, rolling/cohort retention, and streak detection.\n\n**1. Conditional Pivoting (`SUM(CASE ...)` / `FILTER`):**\n• Turn row categories (`status = 'PAID'`, `'REFUNDED'`) into side-by-side summary columns in one scan.\n• Example (`orders`: `PAID $100`, `REFUNDED $30`): `SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END)` yields `paid_rev = 100`, `refund_amt = 30` cleanly across all SQL dialects (`FILTER (WHERE ...)` in Postgres).\n\n**2. 7-Day Rolling Window & Cohort Retention:**\n• For retention, find each user's first day via `MIN(activity_date) OVER (PARTITION BY user_id) AS cohort_day` (or a `signups` CTE) and check activity at `cohort_day + INTERVAL '1 day'` or `'7 days'`.\n• For 7-day rolling sums when some days have zero events, `LEFT JOIN` a `generate_series` calendar spine first (`COALESCE(rev, 0)`), then run `SUM(rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.\n\n**3. Consecutive Streaks (`Islands & Gaps`):**\n• **Step 1:** Deduplicate same-day events (`SELECT DISTINCT user_id, activity_date::date AS dt`) so two logins on Dec 2 don't shift `ROW_NUMBER()`.\n• **Step 2:** Compute `dt - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt)::int AS streak_anchor`.\n• **Step 3:** Group by `(user_id, streak_anchor)` to get `MIN(dt)`, `MAX(dt)`, and `COUNT(*) AS streak_days`.",
      codeDemo: {
        language: "sql",
        code: `-- Pattern 1: Cross-DB Conditional Pivoting (Monthly Revenue by Status)
SELECT date_trunc('month', created_at) AS month,
       SUM(CASE WHEN status = 'PAID'     THEN amount ELSE 0 END) AS paid_rev,
       SUM(CASE WHEN status = 'REFUNDED' THEN amount ELSE 0 END) AS refund_amt
FROM orders GROUP BY 1;

-- Pattern 2: Longest Consecutive Active Login Streak per User (Islands & Gaps)
WITH distinct_days AS (
    SELECT DISTINCT user_id, activity_date::date AS dt FROM logins
),
grouped AS (
    SELECT user_id, dt,
           dt - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt))::int AS streak_anchor
    FROM distinct_days
)
SELECT user_id, MIN(dt) AS streak_start, MAX(dt) AS streak_end, COUNT(*) AS streak_days
FROM grouped
GROUP BY user_id, streak_anchor
ORDER BY streak_days DESC;`,
        explanation:
          "Pattern 1 pivots `PAID` and `REFUNDED` totals into columns in one scan. Pattern 2 deduplicates `(user_id, dt)` first so `dt - ROW_NUMBER()` produces a constant anchor per unbroken streak."
      },
      tradeoffs:
        "• **Advantage:** All three patterns execute in a single linear or `O(N log N)` pass without slow quadratic self-joins.\n• **Scale Consideration:** Window functions over millions of rows sort by `(user_id, activity_date)`—add an index on `(user_id, activity_date)` so PostgreSQL streams partitions in memory instead of spilling external merge sorts to disk.",
      usedInProduction:
        "Product analytics teams power Duolingo-style streak counters, SaaS D1/D7 retention funnels, and automated monthly financial CSV exports with these patterns.",
      importantTakeaways: [
        "Always deduplicate `(user_id, dt)` with `DISTINCT` before subtracting `ROW_NUMBER()` in Islands & Gaps streak queries.",
        "Prefer `SUM(CASE WHEN ...)` for portable cross-database pivoting, or `FILTER (WHERE ...)` in PostgreSQL/SQLite.",
        "Fill missing calendar dates with a `generate_series` spine before applying `ROWS BETWEEN 6 PRECEDING` rolling averages."
      ],
      followUpQuestions: [
        {
          question: "How do you compute a 7-day rolling revenue sum per day cleanly even when some days have 0 orders?",
          answer: "Generate a continuous calendar spine via `generate_series(min_dt, max_dt, '1 day')`, `LEFT JOIN` daily totals with `COALESCE(rev, 0)`, and then run `SUM(rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`."
        },
        {
          question: "Why choose ROWS BETWEEN 6 PRECEDING vs RANGE BETWEEN?",
          answer: "`ROWS` counts exact preceding rows (ideal once dates are unique via a calendar spine); `RANGE` groups ties and supports time-interval offsets like `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL 11+ even when calendar gaps exist."
        }
      ],
      relatedTopics: [
        { title: "Islands & Gaps Streak Pattern", id: "sql-islands-and-gaps-streak" },
        { title: "Top-N Per Category (DENSE_RANK)", id: "sql-top-n-per-category" }
      ]
    }
  }
];
