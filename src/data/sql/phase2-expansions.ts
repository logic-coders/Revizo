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
        "**Normalization** eliminates update, insert, and delete anomalies by isolating single facts in one table (`1NF`: atomic columns, no repeating arrays; `2NF`: no partial dependency on composite PK; `3NF`: no transitive non-key -> non-key dependencies; `BCNF`: every determinant is a candidate key). **OLTP** databases target **3NF/BCNF** for write integrity; **OLAP** warehouses intentionally **denormalize** into Star Schemas (wide `fact_orders` joined cleanly to shallow `dim_product`/`dim_customer`) or duplicate hot display columns (`author_name` on `posts`) to eliminate cross-shard joins on read-heavy workloads.",
      whyItExists:
        "Storing `customer_city` on every `order` row in an OLTP database causes partial updates when a customer moves; conversely, normalizing 12 joins across sharded tables ruins feed/analytics read P99.",
      whatItIs:
        "Normal Form progression (`1NF -> BCNF`) alongside OLTP vs OLAP dimensional modeling trade-offs.",
      mentalModel:
        "**3NF** follows `'The key, the whole key (2NF), and nothing but the key (3NF)'`. Storing a snapshot copy of `unit_price` inside `order_items` isn't bad normalization—it's intentional **historical snapshot denormalization** so later catalog edits never rewrite past receipts!",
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
          "Keeping `snapshot_price_cents` on `order_items` captures what the buyer actually paid at checkout—unlike duplicating mutable `products.name`, which belongs in `products`."
      },
      tradeoffs:
        "Denormalization cuts `JOIN` CPU and allows zero-join reads, yet shifts consistency burden onto application code or Debezium CDC whenever source fields change.",
      usedInProduction:
        "Production FinTech/ERP OLTP cores enforce strict **3NF** in PostgreSQL; Snowflake/BigQuery/ClickHouse analytical marts denormalize into **Star Schema / One-Big-Table (OBT)** layouts.",
      importantTakeaways: [
        "Remember the phrase: **1NF (atomic), 2NF (whole key), 3NF (nothing but the key)**.",
        "Always check whether a duplicated field is a **frozen historical snapshot** (`paid_price` -> keep!) vs a **live synced attribute** (`user_avatar` -> join or sync via CDC!)."
      ],
      followUpQuestions: [
        {
          question: "Why do OLAP warehouses like BigQuery/Snowflake prefer Denormalized Star Schemas over 3NF?",
          answer: "Columnar OLAP engines read contiguous columns rapidly at petabyte scale and avoid expensive multi-way shuffle joins across worker nodes when attributes sit flat in Star dimension tables or OBT."
        },
        {
          question: "When does JSONB in PostgreSQL break 1NF—and when is it justified?",
          answer: "JSONB blurs strict 1NF atomic columns, yet shines for truly sparse dynamic metadata (custom SaaS form fields, audit snapshots) indexed via `GIN`, avoiding 50 mostly-NULL columns."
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
        "A standard **SQL View** is a virtual saved query executing dynamically every time it's read (zero extra storage, zero staleness, same underlying query cost). A **Materialized View** persists computed query results physically on disk—allowing B-Tree **indexes** and sub-millisecond reads on complex aggregations at the cost of periodic staleness until `REFRESH MATERIALIZED VIEW CONCURRENTLY`. **Stored Procedures** execute multi-step SQL transactions inside the DB engine (great for bulk set-based ELT, harmful when scattering core domain logic across untestable SQL scripts). **Triggers** fire automatically on `INSERT`/`UPDATE`/`DELETE`—useful for low-level audit trails, dangerous when hiding cascading writes invisibly.",
      whyItExists:
        "Dashboard pages running slow `12-table JOIN GROUP BY` queries on every page reload crash primary Postgres CPUs unless cached in Redis or **Materialized Views**.",
      whatItIs:
        "Virtual vs persisted relational abstractions and server-side procedural DB extensions.",
      mentalModel:
        "A **View** is a saved recipe you still have to cook fresh every time someone orders. A **Materialized View** pre-bakes a tray of cookies every 15 minutes so customers grab one instantly!",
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
          "Calling `REFRESH MATERIALIZED VIEW` WITHOUT `CONCURRENTLY` locks out ALL reads until the refresh finishes! Always define a `UNIQUE INDEX` and pass `CONCURRENTLY`."
      },
      tradeoffs:
        "Avoid putting complex application business logic inside Database Triggers or Stored Procedures: they are hard to version-control, unit-test, debug, and horizontally scale outside the single primary database node.",
      usedInProduction:
        "SaaS analytics dashboards use PostgreSQL **Materialized Views (`CONCURRENTLY`)** for hourly rollups, and `updated_at` triggers strictly for lightweight timestamp/audit safety.",
      importantTakeaways: [
        "Always pair Postgres Materialized Views with a **`UNIQUE INDEX`** so you can run **`REFRESH MATERIALIZED VIEW CONCURRENTLY`** lock-free for readers.",
        "Keep business domain rules in application microservices (Java/Python), not hidden inside SQL Triggers."
      ],
      followUpQuestions: [
        {
          question: "Can you execute `INSERT`/`UPDATE` through a standard SQL View?",
          answer: "Only simple single-table views without aggregates, `DISTINCT`, `GROUP BY`, or `UNION`; complex multi-join views are read-only unless backed by `INSTEAD OF` triggers."
        },
        {
          question: "When is a CTE (`WITH`) strictly better than creating a persistent View?",
          answer: "When the projection is specific to one report or recursive tree query (`WITH RECURSIVE`) without polluting shared database catalog schemas."
        }
      ],
      relatedTopics: [
        { title: "CTEs vs Subqueries vs Temp Tables", id: "sql-cte-vs-subquery-vs-temp-table" },
        { title: "Covering Indexes & Execution Plans", id: "sql-covering-index-include" }
      ]
    }
  }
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
        "**Partitioning** splits ONE huge logical table into smaller physical sub-tables **within the same database server** (`orders_2026_11`, `orders_2026_12` by `RANGE(created_at)`). When queries include `WHERE created_at >= '2026-12-01'`, PostgreSQL's planner performs **Partition Pruning**—scanning ONLY the December partition and skipping 11 months of older indexes (`VACUUM` and `DROP PARTITION` archiving become instant `O(1)` vs painful slow `DELETE`s!). **Sharding** distributes partitions across **multiple independent database servers** once single-node CPU, IOPS, or write throughput hits physical hardware limits.",
      whyItExists:
        "Deleting 50M old log rows from an unpartitioned 500M-row table causes massive WAL bloat and dead-tuple `VACUUM` stalls—whereas `DROP TABLE logs_2025_01` frees 200GB in 5 milliseconds!",
      whatItIs:
        "Single-node storage segmentation (`RANGE`/`LIST`/`HASH` partitioning) vs multi-node horizontal distribution (`Sharding`).",
      mentalModel:
        "**Partitioning** splits one giant filing cabinet into monthly drawers inside ONE office room (`orders_dec`). **Sharding** opens 8 branch offices in different cities so 8 clerks handle writes simultaneously.",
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
          "Crucial rule: every `PRIMARY KEY` / `UNIQUE` index on a PostgreSQL partitioned table MUST include the partition key (`PRIMARY KEY (event_id, created_at)`)."
      },
      tradeoffs:
        "Queries omitting the partition key in `WHERE` must fan out across ALL partitions (`scatter-gather`), becoming slower than a single unpartitioned index! Also avoid creating 10,000 tiny partitions (hurts query planner memory).",
      usedInProduction:
        "PostgreSQL native partitioning + **pg_partman** (or **TimescaleDB** hypertables) powers time-series telemetry, audit logs, and billing ledgers.",
      importantTakeaways: [
        "**Partition** when your working-set B-Tree index exceeds RAM or you drop old time windows cleanly; **Shard** when writes exceed 1 machine.",
        "Always include the partition key inside `WHERE` clauses and `UNIQUE` constraints."
      ],
      followUpQuestions: [
        {
          question: "Why does `DELETE FROM logs WHERE created_at < now() - interval '90 days'` hurt PostgreSQL far more than dropping an old partition?",
          answer: "`DELETE` marks millions of dead tuples requiring heavy WAL writes, index cleanup, and expensive `VACUUM` passes (`bloat`), whereas `DROP TABLE old_partition` unlinks disk files immediately!"
        },
        {
          question: "Difference between `RANGE`, `LIST`, and `HASH` partitioning?",
          answer: "`RANGE` = continuous dates/IDs; `LIST` = discrete regions/tenants (`'US'`, `'EU'`); `HASH` = even spread when no natural range exists (e.g., `hash(user_id) % 16`)."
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
        "Database-level **Constraints** (`NOT NULL`, `CHECK`, `UNIQUE`, `FOREIGN KEY`) enforce unbreakable invariants regardless of which script or microservice touches the table. A **Partial Index** (`WHERE deleted_at IS NULL` or `WHERE status = 'PENDING'`) dramatically shrinks index size by indexing ONLY active/rare rows—AND lets you enforce unique active emails while allowing soft-deleted historical rows (`CREATE UNIQUE INDEX uniq_active_email ON users(email) WHERE deleted_at IS NULL`)! Prevent **SQL Injection** strictly via **Parameterized Prepared Statements** (`$1`, `?`), never string interpolation—especially for dynamic `ORDER BY` columns via strict allowlists!",
      whyItExists:
        "Soft-delete tables (`deleted_at`) fail on naive `UNIQUE(email)` when users re-register after deleting an account; Partial Unique Indexes solve it cleanly at the DB layer!",
      whatItIs:
        "Storage-efficient filtered indexing (`Partial Index`), relational integrity rules, and parameterized dynamic query safety.",
      mentalModel:
        "Indexing 100M historical `DELIVERED` orders just to query the 5,000 `PENDING` orders wastes gigabytes of SSD/RAM. A **Partial Index (`WHERE status = 'PENDING'`)** builds a tiny pocket notebook containing ONLY those 5,000 active tickets!",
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
          "Notice `lower(email)` makes email uniqueness **case-insensitive** directly inside the index (`Expression Index`), and `WHERE deleted_at IS NULL` keeps deleted archives safely untouched."
      },
      tradeoffs:
        "`ON DELETE CASCADE` foreign keys look convenient yet can accidentally lock and wipe millions of child rows silently on one parent delete; many large OLTP schemas prefer explicit application-managed archival/soft-delete over deep `ON DELETE CASCADE` chains.",
      usedInProduction:
        "Postgres job queues (`Graphile Worker`, `Oban`), multi-tenant soft-deletes, and FinTech ledger `CHECK` constraints.",
      importantTakeaways: [
        "Remember: `PreparedStatement` placeholders (`?`/`$1`) bind **values only**—column names and `ORDER BY` directions still require strict **whitelist `switch` mapping** to prevent SQL Injection!",
        "Use **Partial Indexes** whenever 95%+ of rows are inactive/historical (`WHERE status = 'PENDING'`)."
      ],
      followUpQuestions: [
        {
          question: "Why don't SQL `PreparedStatement` parameters protect dynamic `ORDER BY :sortColumn` clauses?",
          answer: "Placeholders only escape literal values, NOT SQL identifiers (table/column names) or keywords (`ASC`/`DESC`). Map client sort params through a fixed server-side allowlist Map!"
        },
        {
          question: "Do Foreign Keys automatically create indexes in PostgreSQL?",
          answer: "**No!** PostgreSQL enforces uniqueness on the referenced parent PK, NOT on the child's FK column—forgetting `CREATE INDEX ON orders(customer_id)` causes slow full-table scans whenever deleting a customer!"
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
        "Three canonical analytical SQL queries interviewers love testing on whiteboards: **(1) Pivoting rows to columns** cleanly using `COUNT(*) FILTER (WHERE ...)` (Postgres) or `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` (cross-DB); **(2) Cohort / Next-Day Retention** using CTE `FIRST_VALUE` / `MIN(activity_date) OVER (PARTITION BY user_id)` self-joined cleanly at `signup_date + INTERVAL '1 day'`; **(3) Islands & Consecutive Streaks** via **`date - ROW_NUMBER()` grouping invariant** (identical difference `grp` groups unbroken consecutive sequences cleanly!).",
      whyItExists:
        "Tests real SQL fluency (`CTEs`, `Window Functions`, `Date Arithmetic`, `Conditional Aggregation`) rather than memorizing textbook definitions.",
      whatItIs:
        "Annotated production-ready SQL solutions for cohort retention, row-to-column pivoting, and consecutive streak detection.",
      mentalModel:
        "The **Islands & Gaps `ROW_NUMBER` trick**: if consecutive days `[Dec 1, Dec 2, Dec 3]` have row numbers `[1, 2, 3]`, subtracting `(date - rn)` produces the **exact same constant anchor date** (`Nov 30`) for the entire unbroken streak—a gap jumps the anchor forward!",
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
          "Deduplicating `(user_id, activity_date)` FIRST inside `distinct_days` is vital—otherwise two logins on the same calendar day shift `ROW_NUMBER()` and break the streak math!"
      },
      tradeoffs:
        "In analytical window queries over millions of rows, ensure an index exists matching `(partition_col, order_col)` (`CREATE INDEX ON logins(user_id, activity_date)`) so PostgreSQL avoids expensive disk external-merge sorts.",
      usedInProduction:
        "Product analytics funnels, Duolingo streak badges, SaaS D1/D7 retention KPIs, and financial monthly summary exports.",
      importantTakeaways: [
        "Always deduplicate same-day events (`SELECT DISTINCT user_id, dt`) BEFORE applying the `dt - ROW_NUMBER()` Islands trick.",
        "Prefer `SUM(CASE WHEN ...)` over proprietary `PIVOT` syntax for portable SQL across PostgreSQL, MySQL, Snowflake, and BigQuery."
      ],
      followUpQuestions: [
        {
          question: "How do you compute a 7-day rolling revenue sum per day cleanly even when some days have 0 orders?",
          answer: "Generate a continuous calendar spine via `generate_series(min_dt, max_dt, '1 day')`, `LEFT JOIN` daily totals (`COALESCE(rev, 0)`), then run `SUM(rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`!"
        },
        {
          question: "Why choose `ROWS BETWEEN 6 PRECEDING` vs `RANGE BETWEEN`?",
          answer: "`ROWS` counts exact physical preceding rows (reliable with unique dates); `RANGE` groups ties or interprets interval offsets (`INTERVAL '6 days' PRECEDING`) safely even when calendar gaps exist!"
        }
      ],
      relatedTopics: [
        { title: "Islands & Gaps Streak Pattern", id: "sql-islands-and-gaps-streak" },
        { title: "Top-N Per Category (DENSE_RANK)", id: "sql-top-n-per-category" }
      ]
    }
  }
];
