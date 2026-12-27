import type { HandsOnLab } from "@/types";

export const SQL_LABS: Record<string, HandsOnLab> = {
  "sql-q1-nth-highest-salary": {
    title: "Nth Highest Salary Without Tie Bugs",
    mode: "sql-query",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "Payroll reports need the 3rd highest distinct salary in each department from `employees(id, name, dept_id, salary)`. The current `LIMIT 1 OFFSET 2` query breaks when two engineers tie for #1 and ignores department boundaries.",
    language: "sql",
    starterCode: `-- TODO: Return dept_id, name, salary for the 3rd highest DISTINCT salary per department.
-- Current query breaks on ties and doesn't partition by dept_id:
SELECT dept_id, name, salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 2;`,
    tasks: [
      "Wrap the base query in a CTE or subquery that ranks salaries within each `dept_id`.",
      "Use `DENSE_RANK()` ordered by `salary DESC` so tied top salaries do not skip rank 3.",
      "Filter the outer query with `WHERE rnk = 3` (avoid `OFFSET`).",
    ],
    hints: [
      "Compare `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` when salaries are `[200, 200, 180, 150]`.",
      "Use `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk` inside a CTE, then filter `rnk = 3`.",
    ],
    checks: [
      {
        label: "Uses DENSE_RANK() to handle salary ties cleanly",
        pattern: "DENSE_RANK\\s*\\(\\s*\\)\\s*OVER",
      },
      {
        label: "Partitions ranking by dept_id",
        pattern: "PARTITION\\s+BY\\s+dept_id",
      },
      {
        label: "Orders salaries descending inside window",
        pattern: "ORDER\\s+BY\\s+salary\\s+DESC",
      },
      {
        label: "Avoids fragile LIMIT/OFFSET paging trick",
        forbidPattern: "\\bOFFSET\\s+2\\b",
      },
    ],
    solutionCode: `WITH ranked_salaries AS (
  SELECT
    dept_id,
    name,
    salary,
    DENSE_RANK() OVER (
      PARTITION BY dept_id
      ORDER BY salary DESC
    ) AS rnk
  FROM employees
)
SELECT dept_id, name, salary
FROM ranked_salaries
WHERE rnk = 3
ORDER BY dept_id, name;`,
    solutionExplanation:
      "`DENSE_RANK()` assigns `[1, 1, 2, 3]` for `[200, 200, 180, 150]`, guaranteeing rank 3 is always the 3rd distinct salary level per department. `PARTITION BY dept_id` isolates each department without a correlated subquery.",
    expectedOutput: `dept_id | name   | salary
--------+--------+-------
10      | Maya   | 150000
20      | Devin  | 132000`,
    runLocally: `psql -c "SELECT version();" && psql -f nth_salary.sql`,
  },

  "sql-q2-where-vs-having": {
    title: "Fix WHERE COUNT(*) Aggregate Bug",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 5,
    scenario:
      "An analytics dashboard query fails in production with `ERROR: aggregate functions are not allowed in WHERE`. It should list customers with more than 5 PAID orders in 2026 and their total spend.",
    language: "sql",
    starterCode: `-- Broken query failing in production:
SELECT customer_id, COUNT(*) AS order_count, SUM(total_cents) AS total_spend
FROM orders
WHERE status = 'PAID'
  AND created_at >= '2026-01-01'
  AND COUNT(*) > 5
GROUP BY customer_id
ORDER BY total_spend DESC;`,
    tasks: [
      "Keep row-level predicates (`status = 'PAID'`, `created_at >= '2026-01-01'`) in `WHERE`.",
      "Move the aggregate filter `COUNT(*) > 5` out of `WHERE` into `HAVING`.",
      "Preserve `GROUP BY customer_id` and descending `total_spend` ordering.",
    ],
    hints: [
      "`WHERE` filters individual rows before grouping, so aggregates do not exist yet.",
      "Place `HAVING COUNT(*) > 5` immediately after `GROUP BY customer_id`.",
    ],
    checks: [
      {
        label: "Keeps row-level status filter in WHERE",
        pattern: "WHERE[\\s\\S]*status\\s*=\\s*'PAID'",
      },
      {
        label: "Moves COUNT(*) > 5 into HAVING clause",
        pattern: "HAVING\\s+COUNT\\s*\\(\\s*\\*\\s*\\)\\s*>\\s*5",
      },
      {
        label: "Groups rows by customer_id",
        pattern: "GROUP\\s+BY\\s+customer_id",
      },
      {
        label: "Does not leave COUNT(*) inside WHERE",
        forbidPattern: "WHERE(?:(?!GROUP\\s+BY)[\\s\\S])*COUNT\\s*\\(",
      },
    ],
    solutionCode: `SELECT
  customer_id,
  COUNT(*) AS order_count,
  SUM(total_cents) AS total_spend
FROM orders
WHERE status = 'PAID'
  AND created_at >= '2026-01-01'
GROUP BY customer_id
HAVING COUNT(*) > 5
ORDER BY total_spend DESC;`,
    solutionExplanation:
      "Filtering `status` and `created_at` in `WHERE` shrinks the working set before aggregation (and can use indexes). `HAVING` executes after `GROUP BY`, where `COUNT(*)` is defined.",
    expectedOutput: `customer_id | order_count | total_spend
------------+-------------+------------
4812        | 14          | 982400
1029        | 7           | 415000`,
    runLocally: `psql -c "EXPLAIN ANALYZE SELECT customer_id, COUNT(*) FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING COUNT(*) > 5;"`,
  },

  "sql-q3-joins-matrix": {
    title: "Fix the NOT IN NULL Trap with NOT EXISTS",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Marketing wants all active customers who have never placed an order. Since one guest checkout row inserted `orders.customer_id = NULL`, the nightly `NOT IN` query suddenly returns 0 rows every night.",
    language: "sql",
    starterCode: `-- Production bug: returns 0 rows whenever orders.customer_id contains ANY NULL!
SELECT c.id, c.email
FROM customers c
WHERE c.is_active = TRUE
  AND c.id NOT IN (
    SELECT o.customer_id
    FROM orders o
  );`,
    tasks: [
      "Replace the `NOT IN (...)` subquery with a correlated `NOT EXISTS` anti-join.",
      "Correlate `o.customer_id = c.id` inside the `EXISTS` subquery.",
      "Ensure `c.is_active = TRUE` remains in the outer filter.",
    ],
    hints: [
      "In SQL three-valued logic, `x NOT IN (1, NULL)` evaluates to `UNKNOWN`, filtering out every row.",
      "Rewrite as `AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`.",
    ],
    checks: [
      {
        label: "Uses NOT EXISTS anti-join pattern",
        pattern: "NOT\\s+EXISTS\\s*\\(\\s*SELECT\\s+1",
      },
      {
        label: "Correlates orders.customer_id with customers.id",
        pattern: "o\\.customer_id\\s*=\\s*c\\.id",
      },
      {
        label: "Removes nullable NOT IN trap",
        forbidPattern: "\\bNOT\\s+IN\\s*\\(",
      },
    ],
    solutionCode: `SELECT c.id, c.email
FROM customers c
WHERE c.is_active = TRUE
  AND NOT EXISTS (
    SELECT 1
    FROM orders o
    WHERE o.customer_id = c.id
  )
ORDER BY c.id;`,
    solutionExplanation:
      "`NOT EXISTS` checks row existence using two-valued boolean logic (`TRUE`/`FALSE`), so `NULL` values in `orders.customer_id` never poison the result set. Query planners typically compile it to an efficient Hash/Merge Anti-Join.",
    expectedOutput: `id  | email
----+--------------------
19  | aisha@example.com
42  | kenji@example.com`,
  },

  "sql-q4-delete-truncate-drop": {
    title: "Safe Retention Purge Without Lock Storms",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "You must delete `audit_logs` older than 90 days during business hours while keeping recent rows and table DDL intact. A junior engineer suggested `DROP TABLE` or a single unbounded `DELETE` that blows out WAL and holds locks.",
    language: "sql",
    starterCode: `-- TODO: Purge audit_logs older than 90 days safely in bounded batches.
-- Never wipe the whole table or destroy the schema!
DELETE FROM audit_logs;`,
    tasks: [
      "Target only rows older than 90 days using a `created_at < NOW() - INTERVAL '90 days'` predicate.",
      "Delete in bounded chunks (e.g., `LIMIT 10000` inside a CTE keyed by `id`) so locks and WAL stay small.",
      "Wrap the batch in a transaction (`BEGIN;` ... `COMMIT;`) and avoid `DROP` / `TRUNCATE`.",
    ],
    hints: [
      "Select a batch of primary keys with `WHERE created_at < NOW() - INTERVAL '90 days' LIMIT 10000` inside a CTE.",
      "Join or `WHERE id IN (SELECT id FROM batch)` inside `DELETE FROM audit_logs`.",
    ],
    checks: [
      {
        label: "Filters purge to rows older than 90 days",
        pattern: "created_at\\s*<\\s*NOW\\(\\)\\s*-\\s*INTERVAL\\s+'90\\s+days'",
      },
      {
        label: "Bounds each purge batch with LIMIT",
        pattern: "LIMIT\\s+\\d+",
      },
      {
        label: "Runs inside explicit transaction boundaries",
        pattern: "BEGIN;[\\s\\S]*COMMIT;",
      },
      {
        label: "Avoids destructive TRUNCATE or DROP TABLE",
        forbidPattern: "\\b(TRUNCATE|DROP)\\s+TABLE\\b",
      },
    ],
    solutionCode: `BEGIN;

WITH batch AS (
  SELECT id
  FROM audit_logs
  WHERE created_at < NOW() - INTERVAL '90 days'
  ORDER BY created_at
  LIMIT 10000
)
DELETE FROM audit_logs
WHERE id IN (SELECT id FROM batch);

COMMIT;`,
    solutionExplanation:
      "`DELETE` is DML supporting `WHERE`, rollback, and triggers; chunking to 10k rows prevents lock escalation, replication lag, and WAL spikes. `TRUNCATE` removes all rows instantly (no `WHERE`), and `DROP` deletes the table schema itself.",
    expectedOutput: `BEGIN
DELETE 10000
COMMIT`,
  },

  "sql-q5-rank-functions": {
    title: "Top-2 Earners Per Dept Preserving Ties",
    mode: "sql-query",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "HR needs the top 2 distinct salary tiers in every department. In Engineering, salaries are `220k, 220k, 195k, 180k`. `RANK()` skips tier 2 (`1, 1, 3`) and drops the `195k` engineer; `ROW_NUMBER()` arbitrarily drops one `220k` engineer.",
    language: "sql",
    starterCode: `-- TODO: Fix window function so BOTH 220k engineers AND the 195k engineer appear.
SELECT dept_id, emp_name, salary
FROM (
  SELECT
    dept_id,
    emp_name,
    salary,
    RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS tier
  FROM employees
) t
WHERE tier <= 2;`,
    tasks: [
      "Replace `RANK()` with `DENSE_RANK()` so tied #1 rows do not skip rank 2.",
      "Keep `PARTITION BY dept_id ORDER BY salary DESC`.",
      "Filter the outer query with `WHERE tier <= 2`.",
    ],
    hints: [
      "`ROW_NUMBER`: `1,2,3,4`. `RANK`: `1,1,3,4`. `DENSE_RANK`: `1,1,2,3`.",
      "Only `DENSE_RANK()` includes both 220k earners and the 195k earner under `tier <= 2`.",
    ],
    checks: [
      {
        label: "Uses DENSE_RANK() for gapless tie ranking",
        pattern: "DENSE_RANK\\s*\\(\\s*\\)\\s*OVER",
      },
      {
        label: "Partitions by dept_id and orders by salary DESC",
        pattern: "PARTITION\\s+BY\\s+dept_id\\s+ORDER\\s+BY\\s+salary\\s+DESC",
      },
      {
        label: "Filters to top 2 distinct tiers",
        pattern: "WHERE\\s+tier\\s*<=\\s*2",
      },
      {
        label: "Does not use gap-producing RANK() or arbitrary ROW_NUMBER()",
        forbidPattern: "\\b(ROW_NUMBER|(?<!DENSE_)RANK)\\s*\\(",
      },
    ],
    solutionCode: `SELECT dept_id, emp_name, salary, tier
FROM (
  SELECT
    dept_id,
    emp_name,
    salary,
    DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS tier
  FROM employees
) t
WHERE tier <= 2
ORDER BY dept_id, salary DESC, emp_name;`,
    solutionExplanation:
      "`DENSE_RANK()` produces gapless rankings (`1, 1, 2, 3`), keeping both tied top earners and the next distinct salary tier (`195k`). Use `ROW_NUMBER()` only when you strictly want at most 2 physical rows per group.",
    expectedOutput: `dept_id | emp_name | salary | tier
--------+----------+--------+-----
eng     | Priya    | 220000 | 1
eng     | Owen     | 220000 | 1
eng     | Sofia    | 195000 | 2`,
  },

  "sql-q6-find-delete-duplicates": {
    title: "Deduplicate Users Keeping Latest Signup",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "A retry bug inserted duplicate `users(id, email, created_at)` rows before a `UNIQUE(email)` constraint existed. Delete all older duplicates while keeping strictly the single most recent row per lowercase email.",
    language: "sql",
    starterCode: `-- TODO: Delete duplicate emails keeping ONLY the latest row (created_at DESC, id DESC).
-- Then add a UNIQUE constraint to prevent recurrence.
WITH ranked AS (
  SELECT id, email
  FROM users
)
SELECT * FROM ranked;`,
    tasks: [
      "Assign `ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY created_at DESC, id DESC)` inside the CTE.",
      "Delete rows from `users` where the CTE's `rn > 1`.",
      "Add a `UNIQUE` index on `LOWER(email)` (or `UNIQUE (email)`) so duplicates cannot return.",
    ],
    hints: [
      "Tie-break identical `created_at` timestamps with `id DESC` so deduplication is deterministic.",
      "Use `DELETE FROM users WHERE id IN (SELECT id FROM ranked WHERE rn > 1);`.",
    ],
    checks: [
      {
        label: "Uses ROW_NUMBER partitioned by normalized email",
        pattern: "ROW_NUMBER\\s*\\(\\s*\\)\\s*OVER\\s*\\(\\s*PARTITION\\s+BY\\s+LOWER\\(email\\)",
      },
      {
        label: "Orders deterministically by created_at DESC, id DESC",
        pattern: "ORDER\\s+BY\\s+created_at\\s+DESC,\\s*id\\s+DESC",
      },
      {
        label: "Deletes only rows where rn > 1",
        pattern: "DELETE\\s+FROM\\s+users[\\s\\S]*rn\\s*>\\s*1",
      },
      {
        label: "Avoids SELECT * in final code",
        forbidPattern: "SELECT\\s+\\*",
      },
    ],
    solutionCode: `WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY LOWER(email)
      ORDER BY created_at DESC, id DESC
    ) AS rn
  FROM users
)
DELETE FROM users
WHERE id IN (
  SELECT id
  FROM ranked
  WHERE rn > 1
);

CREATE UNIQUE INDEX CONCURRENTLY idx_users_lower_email
  ON users (LOWER(email));`,
    solutionExplanation:
      "`ROW_NUMBER()` guarantees exactly one row per case-insensitive email gets `rn = 1` (the latest by `created_at`, tie-broken by `id`). Creating a `UNIQUE` index `CONCURRENTLY` locks down future duplicates without blocking writes.",
    expectedOutput: `DELETE 418
CREATE INDEX`,
  },

  "sql-q7-clustered-vs-nonclustered": {
    title: "Eliminate Key Lookups with a Covering Index",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Your hottest checkout API query scans `orders(id, tenant_id, status, created_at, total_cents)` filtering by `tenant_id` and `status`, sorted by `created_at DESC`, and selects `total_cents`. Today it hits the secondary index and does 40k random Heap/Clustered key lookups per page.",
    language: "sql",
    starterCode: `-- Slow query doing index scan + 40,000 random table lookups:
SELECT id, created_at, total_cents
FROM orders
WHERE tenant_id = 42 AND status = 'PAID'
ORDER BY created_at DESC
LIMIT 50;

-- TODO: Create a covering non-clustered index so PostgreSQL/SQL Server does an Index-Only Scan.
CREATE INDEX idx_orders_status ON orders (status);`,
    tasks: [
      "Put equality predicates first (`tenant_id`, `status`) and the sort column next (`created_at DESC`).",
      "Use `INCLUDE (id, total_cents)` to make it a covering index without bloating B-Tree branch keys.",
      "Replace the weak single-column `status` index.",
    ],
    hints: [
      "Rule of thumb: Equality columns first, then Range/Sort columns, then `INCLUDE (...)` payload columns.",
      "Write `CREATE INDEX idx_orders_tenant_status_created ON orders (tenant_id, status, created_at DESC) INCLUDE (id, total_cents);`.",
    ],
    checks: [
      {
        label: "Orders composite key as (tenant_id, status, created_at DESC)",
        pattern: "ON\\s+orders\\s*\\(\\s*tenant_id,\\s*status,\\s*created_at\\s+DESC\\s*\\)",
      },
      {
        label: "Uses INCLUDE clause to cover non-key SELECT columns",
        pattern: "INCLUDE\\s*\\([^)]*total_cents[^)]*\\)",
      },
      {
        label: "Replaces weak single-column status index",
        forbidPattern: "CREATE\\s+INDEX\\s+idx_orders_status\\s+ON\\s+orders\\s*\\(\\s*status\\s*\\)",
      },
    ],
    solutionCode: `CREATE INDEX CONCURRENTLY idx_orders_tenant_status_created
  ON orders (tenant_id, status, created_at DESC)
  INCLUDE (id, total_cents);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at, total_cents
FROM orders
WHERE tenant_id = 42 AND status = 'PAID'
ORDER BY created_at DESC
LIMIT 50;`,
    solutionExplanation:
      "Key columns follow Equality → Sort (`tenant_id, status, created_at DESC`) so the engine jumps straight to the matching slice in sorted order. `INCLUDE (id, total_cents)` stores payload columns only in leaf pages, enabling an Index-Only Scan with zero random heap fetches.",
    expectedOutput: `Index Only Scan using idx_orders_tenant_status_created on orders
  Heap Fetches: 0
  Execution Time: 0.14 ms`,
  },

  "sql-q8-union-vs-union-all": {
    title: "Stop Dropping Valid Rows & Cut Sort Cost",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 5,
    scenario:
      "A reconciliation job combines `card_payments` and `wallet_payments` and sums the amounts. Accounting caught missing $20.00 transactions AND a 9-second external disk sort when two identical $20.00 payments appeared on the same day.",
    language: "sql",
    starterCode: `-- Bug: silently deduplicates legitimate identical payments and forces a huge sort!
SELECT customer_id, amount_cents, settled_on
FROM card_payments
WHERE settled_on = '2026-06-01'
UNION
SELECT customer_id, amount_cents, settled_on
FROM wallet_payments
WHERE settled_on = '2026-06-01';`,
    tasks: [
      "Replace `UNION` with `UNION ALL` so valid identical payments across or within sources are preserved.",
      "Wrap the combined stream in a CTE or add explicit projection columns (never `SELECT *`).",
      "Optionally label the source (`'card' AS channel`, `'wallet' AS channel`) for auditability.",
    ],
    hints: [
      "`UNION` executes an implicit `DISTINCT` (hash/sort across all columns), destroying identical financial rows.",
      "Change `UNION` to `UNION ALL` and add a literal `channel` column to each branch.",
    ],
    checks: [
      {
        label: "Uses UNION ALL to preserve every payment row without sorting",
        pattern: "\\bUNION\\s+ALL\\b",
      },
      {
        label: "Tags payment channel for auditability",
        pattern: "AS\\s+channel",
      },
      {
        label: "Does not use deduplicating UNION alone",
        forbidPattern: "\\bUNION\\b(?!\\s+ALL)",
      },
    ],
    solutionCode: `SELECT customer_id, amount_cents, settled_on, 'card' AS channel
FROM card_payments
WHERE settled_on = '2026-06-01'
UNION ALL
SELECT customer_id, amount_cents, settled_on, 'wallet' AS channel
FROM wallet_payments
WHERE settled_on = '2026-06-01';`,
    solutionExplanation:
      "`UNION ALL` streams both branches straight to the caller in O(N) time and O(1) memory, preserving legitimate duplicate amounts. Adding `'card' AS channel` also makes both legs trivially traceable during financial audits.",
    expectedOutput: `customer_id | amount_cents | settled_on | channel
------------+--------------+------------+--------
882         | 2000         | 2026-06-01 | card
882         | 2000         | 2026-06-01 | wallet`,
  },

  "sql-q9-lag-lead-mom": {
    title: "Month-over-Month Revenue Growth with LAG()",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "Finance wants monthly revenue and Month-over-Month (MoM) growth % from `monthly_revenue(month_start, revenue)`. Last month had `$0` revenue in one region, causing division-by-zero crashes.",
    language: "sql",
    starterCode: `-- TODO: Compute prev_revenue via LAG() and MoM growth % safely (no divide-by-zero).
SELECT
  month_start,
  revenue
FROM monthly_revenue
ORDER BY month_start;`,
    tasks: [
      "Compute `prev_revenue` using `LAG(revenue) OVER (ORDER BY month_start)` inside a CTE.",
      "Calculate growth % as `ROUND(100.0 * (revenue - prev_revenue) / NULLIF(prev_revenue, 0), 2)`.",
      "Use `NULLIF(prev_revenue, 0)` to prevent division-by-zero errors.",
    ],
    hints: [
      "`LAG(revenue, 1)` returns `NULL` for the very first month — no self-join needed.",
      "Multiply by `100.0` (not integer `100`) to avoid integer truncation in PostgreSQL.",
    ],
    checks: [
      {
        label: "Uses LAG(revenue) ordered by month_start",
        pattern: "LAG\\s*\\(\\s*revenue(?:\\s*,\\s*1)?\\s*\\)\\s*OVER\\s*\\(\\s*ORDER\\s+BY\\s+month_start\\s*\\)",
      },
      {
        label: "Guards against division by zero with NULLIF",
        pattern: "NULLIF\\s*\\(\\s*prev_revenue\\s*,\\s*0\\s*\\)",
      },
      {
        label: "Uses floating-point percentage multiplier (100.0)",
        pattern: "100\\.0\\s*\\*\\s*\\(\\s*revenue\\s*-\\s*prev_revenue\\s*\\)",
      },
    ],
    solutionCode: `WITH with_prev AS (
  SELECT
    month_start,
    revenue,
    LAG(revenue, 1) OVER (ORDER BY month_start) AS prev_revenue
  FROM monthly_revenue
)
SELECT
  month_start,
  revenue,
  prev_revenue,
  ROUND(
    100.0 * (revenue - prev_revenue) / NULLIF(prev_revenue, 0),
    2
  ) AS mom_growth_pct
FROM with_prev
ORDER BY month_start;`,
    solutionExplanation:
      "`LAG()` inspects the prior ordered row in a single pass instead of an expensive self-join. `NULLIF(prev_revenue, 0)` returns `NULL` when prior revenue is `0`, gracefully yielding `NULL` growth rather than crashing the report.",
    expectedOutput: `month_start | revenue | prev_revenue | mom_growth_pct
------------+---------+--------------+---------------
2026-01-01  | 100000  | NULL         | NULL
2026-02-01  | 125000  | 100000       | 25.00`,
  },

  "sql-q10-acid-isolation-levels": {
    title: "Prevent Double-Spend Lost Updates",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 9,
    scenario:
      "Two concurrent withdrawal requests of `$80` hit an account holding `$100` under default `READ COMMITTED`. Both transactions read `100`, both pass `>= 80`, and the final balance becomes `$20` (one withdrawal lost) or `-60`.",
    language: "sql",
    starterCode: `-- Broken concurrent withdrawal under READ COMMITTED (race condition!):
BEGIN;
SELECT balance FROM accounts WHERE id = 77;
-- App checks balance >= 80, then executes:
UPDATE accounts SET balance = balance - 80 WHERE id = 77;
COMMIT;`,
    tasks: [
      "Lock the account row with `SELECT balance FROM accounts WHERE id = 77 FOR UPDATE` OR elevate isolation to `SERIALIZABLE` / `REPEATABLE READ`.",
      "Make the `UPDATE` atomic with a guard predicate (`AND balance >= 80`).",
      "Check affected row count (or raise/rollback) instead of trusting a stale app-side read.",
    ],
    hints: [
      "A guarded atomic `UPDATE accounts SET balance = balance - 80 WHERE id = 77 AND balance >= 80 RETURNING balance;` avoids reading an unlocked balance.",
      "Combine `FOR UPDATE` (pessimistic lock) with `AND balance >= 80` on the `UPDATE` inside `BEGIN ... COMMIT`.",
    ],
    checks: [
      {
        label: "Uses pessimistic row lock FOR UPDATE or SERIALIZABLE isolation",
        pattern: "(FOR\\s+UPDATE|ISOLATION\\s+LEVEL\\s+(SERIALIZABLE|REPEATABLE\\s+READ))",
      },
      {
        label: "Guards UPDATE with balance >= 80 predicate",
        pattern: "UPDATE\\s+accounts[\\s\\S]*WHERE\\s+id\\s*=\\s*77\\s+AND\\s+balance\\s*>=\\s*80",
      },
      {
        label: "Returns updated balance atomically",
        pattern: "RETURNING\\s+balance",
      },
    ],
    solutionCode: `BEGIN;
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;

SELECT balance
FROM accounts
WHERE id = 77
FOR UPDATE;

UPDATE accounts
SET balance = balance - 80
WHERE id = 77 AND balance >= 80
RETURNING balance;

COMMIT;`,
    solutionExplanation:
      "`FOR UPDATE` serializes concurrent writers on row `id = 77` so the second transaction waits until the first commits, then sees the new balance (`20`). Adding `AND balance >= 80` enforces the invariant atomically in SQL itself.",
    expectedOutput: `-- Tx1: UPDATE 1 (balance = 20)
-- Tx2: UPDATE 0 (insufficient funds)`,
  },

  "sql-execution-order": {
    title: "Fix Logical Query Order Alias Failures",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "A query fails with `column \"net_amount\" does not exist` in `WHERE`, and another references `order_cnt` inside `HAVING`. Fix both clauses according to SQL's logical execution order: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`.",
    language: "sql",
    starterCode: `-- Broken query violating SQL logical execution order:
SELECT
  region,
  COUNT(*) AS order_cnt,
  SUM(gross - discount) AS total_net
FROM orders
WHERE (gross - discount) AS net_amount > 0
  AND net_amount > 100
GROUP BY region
HAVING order_cnt >= 10
ORDER BY total_net DESC;`,
    tasks: [
      "Repeat the expression `gross - discount > 100` directly in `WHERE` (SELECT aliases do not exist yet).",
      "Replace `HAVING order_cnt >= 10` with `HAVING COUNT(*) >= 10`.",
      "Keep `ORDER BY total_net DESC` since `ORDER BY` runs after `SELECT`.",
    ],
    hints: [
      "Remember the execution order: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`.",
      "You cannot alias inside `WHERE` or reference `SELECT` aliases in `WHERE` or `HAVING`.",
    ],
    checks: [
      {
        label: "Uses raw expression in WHERE without invalid alias",
        pattern: "WHERE\\s*\\(?\\s*gross\\s*-\\s*discount\\s*\\)?\\s*>\\s*100",
      },
      {
        label: "Uses COUNT(*) in HAVING instead of SELECT alias",
        pattern: "HAVING\\s+COUNT\\s*\\(\\s*\\*\\s*\\)\\s*>=\\s*10",
      },
      {
        label: "Keeps valid alias reference in ORDER BY",
        pattern: "ORDER\\s+BY\\s+total_net\\s+DESC",
      },
      {
        label: "Does not reference order_cnt inside HAVING",
        forbidPattern: "HAVING\\s+order_cnt",
      },
    ],
    solutionCode: `SELECT
  region,
  COUNT(*) AS order_cnt,
  SUM(gross - discount) AS total_net
FROM orders
WHERE (gross - discount) > 100
GROUP BY region
HAVING COUNT(*) >= 10
ORDER BY total_net DESC;`,
    solutionExplanation:
      "`SELECT` runs *after* `FROM`, `WHERE`, `GROUP BY`, and `HAVING`, so aliases defined in `SELECT` (`order_cnt`, `total_net`) are invisible until `ORDER BY`.",
    expectedOutput: `region | order_cnt | total_net
-------+-----------+----------
us-east| 241       | 81240.00
eu-west| 118       | 49310.00`,
  },

  "sql-joins": {
    title: "Query Full Org Tree with Recursive CTE",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 10,
    scenario:
      "Given `employees(id, name, manager_id)`, print every employee reporting directly or indirectly under VP `id = 10` along with their depth level (`0` for the VP, `1` for direct reports, etc.). Guard against accidental cyclic manager links.",
    language: "sql",
    starterCode: `-- TODO: Write a WITH RECURSIVE org_tree CTE starting at manager id = 10.
-- Track depth (starting at 0) and stop runaway recursion if depth >= 10.
SELECT id, name, manager_id
FROM employees
WHERE manager_id = 10;`,
    tasks: [
      "Define an anchor member selecting `id = 10` with `0 AS depth`.",
      "Add `UNION ALL` and a recursive member joining `employees e` to `org_tree t ON e.manager_id = t.id`.",
      "Increment `t.depth + 1` and guard with `WHERE t.depth < 10`.",
    ],
    hints: [
      "Recursive CTEs always need an anchor `SELECT`, `UNION ALL`, and a recursive `SELECT` referencing the CTE itself.",
      "Add `WHERE t.depth < 10` to prevent infinite loops if bad data introduces a cycle.",
    ],
    checks: [
      {
        label: "Uses WITH RECURSIVE CTE syntax",
        pattern: "WITH\\s+RECURSIVE\\s+org_tree",
      },
      {
        label: "Connects anchor and recursive step via UNION ALL",
        pattern: "UNION\\s+ALL",
      },
      {
        label: "Self-joins employees.manager_id to parent CTE id",
        pattern: "ON\\s+e\\.manager_id\\s*=\\s*t\\.id",
      },
      {
        label: "Includes depth counter and cycle safety bound",
        pattern: "t\\.depth\\s*\\+\\s*1[\\s\\S]*t\\.depth\\s*<\\s*10",
      },
    ],
    solutionCode: `WITH RECURSIVE org_tree AS (
  SELECT id, name, manager_id, 0 AS depth
  FROM employees
  WHERE id = 10

  UNION ALL

  SELECT e.id, e.name, e.manager_id, t.depth + 1
  FROM employees e
  JOIN org_tree t ON e.manager_id = t.id
  WHERE t.depth < 10
)
SELECT id, name, manager_id, depth
FROM org_tree
ORDER BY depth, id;`,
    solutionExplanation:
      "A `WITH RECURSIVE` CTE walks arbitrary-depth adjacency lists in one query without N+1 round-trips. In PostgreSQL 14+, you can also append `CYCLE id SET is_cycle USING path` for exact cycle detection.",
    expectedOutput: `id | name  | manager_id | depth
---+-------+------------+------
10 | Elena | NULL       | 0
21 | Arjun | 10         | 1
35 | Nora  | 21         | 2`,
  },

  "sql-modeling-normalization": {
    title: "Normalize Order Table to 3NF",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 9,
    scenario:
      "A legacy `raw_orders` table stores comma-separated `product_ids`, duplicates `customer_email` on every line, and embeds `product_price` (causing update anomalies). Split it cleanly into 3NF tables with proper keys and foreign keys.",
    language: "sql",
    starterCode: `-- Anti-pattern schema (violates 1NF, 2NF, 3NF!):
CREATE TABLE raw_orders (
  order_id INT,
  customer_email TEXT,
  product_ids TEXT,      -- comma-separated!
  product_names TEXT,
  total_amount NUMERIC(10, 2)
);

-- TODO: Replace with normalized customers, orders, products, and order_items tables.`,
    tasks: [
      "Extract `customers` and `products` into independent entity tables with primary keys.",
      "Model `orders` referencing `customers(id)` via `FOREIGN KEY`.",
      "Create junction table `order_items` with composite `PRIMARY KEY (order_id, product_id)`, `quantity`, and snapshot `unit_price_cents`.",
    ],
    hints: [
      "Eliminate repeating groups (1NF) using `order_items` instead of CSV columns.",
      "Store `unit_price_cents` on `order_items` as the historical purchase price snapshot (not a live transitive dependency).",
    ],
    checks: [
      {
        label: "Defines customers and products master tables",
        pattern: "CREATE\\s+TABLE\\s+customers[\\s\\S]*CREATE\\s+TABLE\\s+products",
      },
      {
        label: "Links orders to customers via FOREIGN KEY",
        pattern: "REFERENCES\\s+customers\\s*\\(\\s*id\\s*\\)",
      },
      {
        label: "Models order_items with composite primary key",
        pattern: "PRIMARY\\s+KEY\\s*\\(\\s*order_id,\\s*product_id\\s*\\)",
      },
      {
        label: "Removes comma-separated product_ids anti-pattern",
        forbidPattern: "product_ids\\s+TEXT",
      },
    ],
    solutionCode: `CREATE TABLE customers (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0)
);

CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, product_id)
);`,
    solutionExplanation:
      "Splitting out `customers`, `products`, `orders`, and `order_items` eliminates repeating CSV groups (1NF), partial dependencies on composite keys (2NF), and transitive dependencies (3NF). Snapshotting `unit_price_cents` preserves historical invoice accuracy when catalog prices change.",
    expectedOutput: `CREATE TABLE (customers)
CREATE TABLE (products)
CREATE TABLE (orders)
CREATE TABLE (order_items)`,
  },

  "sql-window-advanced": {
    title: "Fix Running Total Ties: ROWS vs RANGE",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "A ledger running balance chart jumps weirdly whenever two transactions happen on the same `tx_date`, and the 7-row moving average should always average the current + 6 preceding rows.",
    language: "sql",
    starterCode: `-- Subtle SQL default trap: omitting the frame defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW!
SELECT
  tx_id,
  tx_date,
  amount,
  SUM(amount) OVER (ORDER BY tx_date) AS running_total,
  AVG(amount) OVER (ORDER BY tx_date) AS moving_avg_7
FROM ledger_entries
ORDER BY tx_date, tx_id;`,
    tasks: [
      "Add deterministic ordering (`ORDER BY tx_date, tx_id`) to both window specs.",
      "Specify `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for `running_total` so same-date peers don't lump together.",
      "Specify `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` for `moving_avg_7`.",
    ],
    hints: [
      "`RANGE` groups all peer rows sharing the same `ORDER BY` value into one combined step.",
      "`ROWS` counts exact physical rows relative to the current row (`6 PRECEDING AND CURRENT ROW` = 7 rows total).",
    ],
    checks: [
      {
        label: "Uses ROWS BETWEEN UNBOUNDED PRECEDING for running total",
        pattern: "ROWS\\s+BETWEEN\\s+UNBOUNDED\\s+PRECEDING\\s+AND\\s+CURRENT\\s+ROW",
      },
      {
        label: "Uses ROWS BETWEEN 6 PRECEDING for 7-row moving average",
        pattern: "ROWS\\s+BETWEEN\\s+6\\s+PRECEDING\\s+AND\\s+CURRENT\\s+ROW",
      },
      {
        label: "Includes deterministic tie-breaker tx_id in ORDER BY",
        pattern: "ORDER\\s+BY\\s+tx_date,\\s*tx_id",
      },
    ],
    solutionCode: `SELECT
  tx_id,
  tx_date,
  amount,
  SUM(amount) OVER (
    ORDER BY tx_date, tx_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  ROUND(AVG(amount) OVER (
    ORDER BY tx_date, tx_id
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ), 2) AS moving_avg_7
FROM ledger_entries
ORDER BY tx_date, tx_id;`,
    solutionExplanation:
      "When you omit the window frame with `ORDER BY`, SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which aggregates tied `tx_date` peers together. Explicit `ROWS` framing plus tie-breaker `tx_id` produces exact row-by-row running totals and 7-row windows.",
    expectedOutput: `tx_id | tx_date    | amount | running_total | moving_avg_7
------+------------+--------+---------------+-------------
101   | 2026-05-01 | 50.00  | 50.00         | 50.00
102   | 2026-05-01 | 20.00  | 70.00         | 35.00`,
  },

  "sql-indexing": {
    title: "Rewrite Non-SARGable EXPLAIN ANALYZE Query",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "`EXPLAIN ANALYZE` shows a 4.2-second Sequential Scan over 18M rows even though `(status, created_at)` has a B-Tree index! Wrapping `created_at` in `EXTRACT(YEAR FROM ...)` prevents the index from being used.",
    language: "sql",
    starterCode: `-- EXPLAIN ANALYZE shows Seq Scan (4,200 ms) ignoring idx_orders_status_created (status, created_at)!
SELECT id, customer_id, total_cents
FROM orders
WHERE status = 'SHIPPED'
  AND EXTRACT(YEAR FROM created_at) = 2026
ORDER BY created_at DESC;`,
    tasks: [
      "Replace `EXTRACT(YEAR FROM created_at) = 2026` with a half-open SARGable range predicate.",
      "Use `created_at >= '2026-01-01'` and `created_at < '2027-01-01'` so timestamps on Dec 31 23:59:59 are included.",
      "Keep `status = 'SHIPPED'` first to match the composite index leftmost prefix `(status, created_at)`.",
    ],
    hints: [
      "Never wrap an indexed column in a function on the left side of `=` unless you have a matching expression index.",
      "Use a half-open interval: `[2026-01-01, 2027-01-01)`.",
    ],
    checks: [
      {
        label: "Uses half-open lower bound >= '2026-01-01'",
        pattern: "created_at\\s*>=\\s*'2026-01-01",
      },
      {
        label: "Uses half-open upper bound < '2027-01-01'",
        pattern: "created_at\\s*<\\s*'2027-01-01",
      },
      {
        label: "Keeps leftmost index column status = 'SHIPPED'",
        pattern: "status\\s*=\\s*'SHIPPED'",
      },
      {
        label: "Removes non-SARGable EXTRACT()/YEAR() wrapper",
        forbidPattern: "(EXTRACT\\s*\\(\\s*YEAR|YEAR\\s*\\(\\s*created_at)",
      },
    ],
    solutionCode: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, customer_id, total_cents
FROM orders
WHERE status = 'SHIPPED'
  AND created_at >= '2026-01-01'
  AND created_at < '2027-01-01'
ORDER BY created_at DESC;`,
    solutionExplanation:
      "Making the predicate SARGable lets PostgreSQL seek directly into the B-Tree index `(status, created_at)` instead of running `EXTRACT()` on 18M rows. A half-open `< '2027-01-01'` bound avoids missing sub-second timestamps on December 31.",
    expectedOutput: `Index Scan Backward using idx_orders_status_created on orders
  Index Cond: ((status = 'SHIPPED') AND (created_at >= '2026-01-01') AND (created_at < '2027-01-01'))
  Execution Time: 1.82 ms`,
  },

  "sql-partitioning-partial-indexes": {
    title: "Range Partitioning & Hot Partial Index",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 9,
    scenario:
      "Your `jobs` queue table holds 2 billion completed historical rows, yet workers only ever poll the ~500 rows with `status = 'PENDING'`. Design a range-partitioned table by `created_at` and add a tiny partial index strictly for pending jobs.",
    language: "sql",
    starterCode: `-- TODO: Range-partition jobs by created_at and create a 2026_06 partition.
-- Also add a partial index ONLY covering status = 'PENDING' rows.
CREATE TABLE jobs (
  id BIGSERIAL,
  status TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);`,
    tasks: [
      "Declare `PARTITION BY RANGE (created_at)` on `jobs` (include `created_at` in any PK).",
      "Create one monthly child partition `jobs_2026_06 PARTITION OF jobs FOR VALUES FROM (...) TO (...)`.",
      "Create a partial index with `WHERE status = 'PENDING'` so completed rows consume zero index pages.",
    ],
    hints: [
      "In PostgreSQL, partitioned tables require the partition key to be part of every PRIMARY KEY / UNIQUE constraint.",
      "Partial index syntax: `CREATE INDEX idx_jobs_pending ON jobs (created_at) WHERE status = 'PENDING';`.",
    ],
    checks: [
      {
        label: "Partitions jobs table by RANGE (created_at)",
        pattern: "PARTITION\\s+BY\\s+RANGE\\s*\\(\\s*created_at\\s*\\)",
      },
      {
        label: "Defines concrete monthly partition bounds",
        pattern: "PARTITION\\s+OF\\s+jobs\\s+FOR\\s+VALUES\\s+FROM",
      },
      {
        label: "Creates partial index strictly for PENDING rows",
        pattern: "CREATE\\s+INDEX[\\s\\S]*WHERE\\s+status\\s*=\\s*'PENDING'",
      },
    ],
    solutionCode: `CREATE TABLE jobs (
  id BIGSERIAL NOT NULL,
  status TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE jobs_2026_06 PARTITION OF jobs
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE INDEX idx_jobs_pending
  ON jobs (created_at)
  WHERE status = 'PENDING';`,
    solutionExplanation:
      "Range partitioning lets PostgreSQL prune entire monthly partitions during queries and drop old history instantaneously with `DROP TABLE jobs_2024_01` instead of slow `VACUUM`. The partial index stays ~32 KB even when the table reaches billions of completed rows.",
    expectedOutput: `CREATE TABLE
CREATE TABLE
CREATE INDEX`,
  },

  "sql-concurrency-acid": {
    title: "Eliminate Transfer Deadlocks via Lock Ordering",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 8,
    scenario:
      "Under peak traffic, money transfers throw `ERROR: deadlock detected` whenever Tx1 transfers `A → B` while Tx2 transfers `B → A`. Fix the lock acquisition order so circular wait is mathematically impossible.",
    language: "sql",
    starterCode: `-- Deadlock-prone transfer (locks rows in arbitrary caller order!):
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = :from_id;
UPDATE accounts SET balance = balance + 100 WHERE id = :to_id;
COMMIT;`,
    tasks: [
      "Acquire locks on BOTH account rows in a single `SELECT ... WHERE id IN (:from_id, :to_id) ORDER BY id ASC FOR UPDATE` statement.",
      "Perform the debit using a balance guard (`AND balance >= 100`) and then the credit.",
      "Keep all steps inside one atomic `BEGIN ... COMMIT` transaction.",
    ],
    hints: [
      "Deadlocks require a circular wait (`Tx1 waits on B`, `Tx2 waits on A`). Sorting lock acquisition breaks the cycle.",
      "Always lock `LEAST(from_id, to_id)` first via `ORDER BY id ASC FOR UPDATE`.",
    ],
    checks: [
      {
        label: "Locks both rows in deterministic ascending id order",
        pattern: "ORDER\\s+BY\\s+id(?:\\s+ASC)?\\s+FOR\\s+UPDATE",
      },
      {
        label: "Selects both involved accounts before updating",
        pattern: "WHERE\\s+id\\s+IN\\s*\\(\\s*:from_id\\s*,\\s*:to_id\\s*\\)",
      },
      {
        label: "Guards debit against overdraft",
        pattern: "SET\\s+balance\\s*=\\s*balance\\s*-\\s*100[\\s\\S]*balance\\s*>=\\s*100",
      },
    ],
    solutionCode: `BEGIN;

SELECT id, balance
FROM accounts
WHERE id IN (:from_id, :to_id)
ORDER BY id ASC
FOR UPDATE;

UPDATE accounts
SET balance = balance - 100
WHERE id = :from_id AND balance >= 100;

UPDATE accounts
SET balance = balance + 100
WHERE id = :to_id;

COMMIT;`,
    solutionExplanation:
      "Locking both accounts in strictly ascending `id` order enforces a global lock hierarchy, guaranteeing both `A → B` and `B → A` lock `min(A, B)` first. Without circular wait, deadlocks between transfers cannot occur.",
    expectedOutput: `-- Both concurrent transfers serialize cleanly on id = min(A, B).
-- Zero SQLSTATE 40P01 deadlock errors.`,
  },

  "sql-views-matviews-procs": {
    title: "Zero-Downtime Materialized View Refresh",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Your executive revenue dashboard joins 5 tables taking 11 seconds per load. A regular `REFRESH MATERIALIZED VIEW` blocks all dashboard reads with an `ACCESS EXCLUSIVE` lock. Set up non-blocking concurrent refreshes.",
    language: "sql",
    starterCode: `-- TODO: Create materialized view mv_daily_revenue, add required UNIQUE index,
-- and refresh it CONCURRENTLY without blocking readers.
CREATE VIEW v_daily_revenue AS
SELECT DATE(created_at) AS day, SUM(total_cents) AS revenue_cents
FROM orders
WHERE status = 'PAID'
GROUP BY DATE(created_at);`,
    tasks: [
      "Change `CREATE VIEW` to `CREATE MATERIALIZED VIEW mv_daily_revenue`.",
      "Create a `UNIQUE INDEX` on `mv_daily_revenue (day)` (mandatory prerequisite for concurrent refresh).",
      "Execute `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_revenue;`.",
    ],
    hints: [
      "PostgreSQL rejects `REFRESH ... CONCURRENTLY` unless there is at least one `UNIQUE` index covering no expressions and no `WHERE` clause.",
      "Sequence: `CREATE MATERIALIZED VIEW` → `CREATE UNIQUE INDEX` → `REFRESH MATERIALIZED VIEW CONCURRENTLY`.",
    ],
    checks: [
      {
        label: "Creates a MATERIALIZED VIEW for precomputed dashboard rows",
        pattern: "CREATE\\s+MATERIALIZED\\s+VIEW\\s+mv_daily_revenue",
      },
      {
        label: "Adds required UNIQUE index on day column",
        pattern: "CREATE\\s+UNIQUE\\s+INDEX[\\s\\S]*ON\\s+mv_daily_revenue\\s*\\(\\s*day\\s*\\)",
      },
      {
        label: "Uses CONCURRENTLY refresh to keep reads unblocked",
        pattern: "REFRESH\\s+MATERIALIZED\\s+VIEW\\s+CONCURRENTLY\\s+mv_daily_revenue",
      },
    ],
    solutionCode: `CREATE MATERIALIZED VIEW mv_daily_revenue AS
SELECT
  DATE(created_at) AS day,
  COUNT(*) AS order_count,
  SUM(total_cents) AS revenue_cents
FROM orders
WHERE status = 'PAID'
GROUP BY DATE(created_at);

CREATE UNIQUE INDEX idx_mv_daily_revenue_day
  ON mv_daily_revenue (day);

REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_revenue;`,
    solutionExplanation:
      "`REFRESH MATERIALIZED VIEW CONCURRENTLY` builds a fresh snapshot and diffs against the existing view using the `UNIQUE` index, allowing `SELECT` queries to continue uninterrupted while acquiring only brief row-level updates instead of an `ACCESS EXCLUSIVE` lock.",
    expectedOutput: `SELECT 365
CREATE INDEX
REFRESH MATERIALIZED VIEW`,
  },
};

export const KAFKA_LABS: Record<string, HandsOnLab> = {
  "kafka-fundamentals": {
    title: "Provision Topic & Inspect Consumer Group",
    mode: "cli-lab",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "You are onboarding a new `order.created.v1` topic onto a 3-broker Kafka cluster expecting 6 parallel consumer instances in group `billing-svc`. Provision the topic with proper replication and verify partition assignments.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# TODO: Create topic order.created.v1 with 6 partitions, replication-factor 3, min.insync.replicas=2
# Then describe topic leader distribution and consumer group lag for billing-svc.
BOOTSTRAP="broker-1:9092"`,
    tasks: [
      "Create `order.created.v1` with `--partitions 6` and `--replication-factor 3`.",
      "Set topic-level `--config min.insync.replicas=2`.",
      "Run `kafka-consumer-groups.sh --describe --group billing-svc` to inspect offsets and lag.",
    ],
    hints: [
      "Each partition can be assigned to at most one consumer per group, so 6 consumers require >= 6 partitions.",
      "Use `kafka-topics.sh --bootstrap-server \"$BOOTSTRAP\" --create --topic order.created.v1 ...`.",
    ],
    checks: [
      {
        label: "Creates topic with 6 partitions for 6-way parallelism",
        pattern: "kafka-topics\\.sh[\\s\\S]*--create[\\s\\S]*--partitions\\s+6",
      },
      {
        label: "Sets replication factor 3 for HA durability",
        pattern: "--replication-factor\\s+3",
      },
      {
        label: "Sets min.insync.replicas=2 topic config",
        pattern: "min\\.insync\\.replicas=2",
      },
      {
        label: "Describes billing-svc consumer group lag",
        pattern: "kafka-consumer-groups\\.sh[\\s\\S]*--describe[\\s\\S]*--group\\s+billing-svc",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
set -euo pipefail
BOOTSTRAP="broker-1:9092"

kafka-topics.sh --bootstrap-server "$BOOTSTRAP" \\
  --create --if-not-exists \\
  --topic order.created.v1 \\
  --partitions 6 \\
  --replication-factor 3 \\
  --config min.insync.replicas=2

kafka-topics.sh --bootstrap-server "$BOOTSTRAP" \\
  --describe --topic order.created.v1

kafka-consumer-groups.sh --bootstrap-server "$BOOTSTRAP" \\
  --describe --group billing-svc`,
    solutionExplanation:
      "6 partitions give all 6 instances of `billing-svc` exactly 1 active partition each. Replication factor 3 with `min.insync.replicas=2` survives one full broker outage without halting writes.",
    expectedOutput: `Created topic order.created.v1.
Topic: order.created.v1 PartitionCount: 6 ReplicationFactor: 3 Configs: min.insync.replicas=2
GROUP        TOPIC             PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
billing-svc  order.created.v1  0         10420          10420          0`,
  },

  "kf-storage-kraft-internals": {
    title: "Configure KRaft & Compacted Changelog Topic",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Your team is replacing ZooKeeper with KRaft quorum mode and creating a `user.profile.state` topic that must retain only the latest profile record per `user_id` key forever (no time-based deletion of active users).",
    language: "yaml",
    starterCode: `# TODO: Configure KRaft combined/quorum metadata properties
# and topic compaction policy for user.profile.state
process.roles: broker
node.id: 1
topic:
  name: user.profile.state
  cleanup.policy: delete`,
    tasks: [
      "Enable KRaft mode with `process.roles: broker,controller` and `controller.quorum.voters`.",
      "Switch `cleanup.policy` from `delete` to `compact`.",
      "Configure `segment.bytes` and `min.cleanable.dirty.ratio` so compaction actually runs promptly.",
    ],
    hints: [
      "KRaft replaces ZooKeeper using Raft quorum voters (`id@host:port`).",
      "Use `cleanup.policy: compact` and e.g. `min.cleanable.dirty.ratio: 0.1` (default 0.5 waits too long on low-traffic topics).",
    ],
    checks: [
      {
        label: "Configures KRaft controller role and quorum voters",
        pattern: "controller\\.quorum\\.voters",
      },
      {
        label: "Enables log compaction cleanup policy",
        pattern: "cleanup\\.policy:\\s*compact",
      },
      {
        label: "Tunes min.cleanable.dirty.ratio for timely compaction",
        pattern: "min\\.cleanable\\.dirty\\.ratio",
      },
      {
        label: "Removes delete-only cleanup policy",
        forbidPattern: "cleanup\\.policy:\\s*delete\\b",
      },
    ],
    solutionCode: `process.roles: broker,controller
node.id: 1
controller.listener.names: CONTROLLER
controller.quorum.voters: 1@kraft-1:9093,2@kraft-2:9093,3@kraft-3:9093
log.dirs: /var/lib/kafka/data

topic:
  name: user.profile.state
  partitions: 12
  replication.factor: 3
  cleanup.policy: compact
  segment.bytes: 104857600
  min.cleanable.dirty.ratio: 0.1
  delete.retention.ms: 86400000`,
    solutionExplanation:
      "KRaft stores cluster metadata in an internal Raft-replicated `__cluster_metadata` log, eliminating ZooKeeper split-brain and accelerating failover. Log compaction preserves the latest value per key indefinitely (and tombstones with `null` values expire after `delete.retention.ms`).",
    expectedOutput: `KRaft quorum elected leader node 1 (epoch 4)
Topic user.profile.state configured with cleanup.policy=compact`,
  },

  "kf-kafka-vs-rabbitmq": {
    title: "Choose Kafka vs RabbitMQ Routing Topology",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 6,
    scenario:
      "An order event must fan out independently to Billing, Fraud, Analytics (with 30-day replay for ML backfill), AND separately dispatch priority-queued PDF invoice jobs with per-message ACK/NACK and TTL retry. Document the right broker choice per workload.",
    language: "yaml",
    starterCode: `# TODO: Assign each workload to either kafka or rabbitmq with key justification fields.
workloads:
  order_events_fanout_and_replay:
    broker: TBD
  pdf_invoice_priority_worker:
    broker: TBD`,
    tasks: [
      "Route `order_events_fanout_and_replay` to `kafka` with independent consumer groups and retention-based replay.",
      "Route `pdf_invoice_priority_worker` to `rabbitmq` using smart exchange/queue push routing and per-message ack.",
      "Specify `retention_days` on Kafka and `prefetch` / `dlx` on RabbitMQ.",
    ],
    hints: [
      "Kafka excels at immutable append-only logs, fan-out consumer groups, and offset replay.",
      "RabbitMQ excels at complex routing keys, priority queues, per-message ack/nack, and task-queue deletion on consume.",
    ],
    checks: [
      {
        label: "Selects Kafka for durable fan-out and replay",
        pattern: "order_events_fanout_and_replay:[\\s\\S]*broker:\\s*kafka",
      },
      {
        label: "Specifies Kafka retention and independent consumer groups",
        pattern: "retention_days:\\s*30[\\s\\S]*consumer_groups",
      },
      {
        label: "Selects RabbitMQ for priority task queue",
        pattern: "pdf_invoice_priority_worker:[\\s\\S]*broker:\\s*rabbitmq",
      },
      {
        label: "Configures RabbitMQ prefetch and dead-letter exchange",
        pattern: "(dlx|dead_letter)[\\s\\S]*prefetch|prefetch[\\s\\S]*(dlx|dead_letter)",
      },
    ],
    solutionCode: `workloads:
  order_events_fanout_and_replay:
    broker: kafka
    model: append-only commit log (pull)
    retention_days: 30
    consumer_groups:
      - billing-svc
      - fraud-svc
      - ml-backfill-replay
    partition_key: order_id

  pdf_invoice_priority_worker:
    broker: rabbitmq
    model: smart broker exchange + queue (push)
    priority_queue: true
    prefetch: 10
    dead_letter_exchange: invoice.dlx
    ack_mode: manual`,
    solutionExplanation:
      "Kafka retains events for 30 days so new consumers (like ML backfill) can replay from offset 0 without impacting live consumers. RabbitMQ deletes messages once acked, natively supporting priority queues, flexible exchange routing, and dead-letter exchanges.",
    expectedOutput: `Architecture validated: Kafka for event log/replay, RabbitMQ for priority job dispatch.`,
  },

  "kf-producer-partitioner-internals": {
    title: "High-Throughput Idempotent Kafka Producer",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "Payment event producers are seeing 4x duplicate writes during transient broker retries AND high CPU overhead from sending single tiny messages without batching. Configure a tuned idempotent `KafkaProducer`.",
    language: "java",
    starterCode: `import org.apache.kafka.clients.producer.ProducerConfig;
import java.util.Properties;

public class ProducerFactory {
  public static Properties create() {
    Properties props = new Properties();
    props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "broker-1:9092");
    // TODO: Enable idempotence, acks=all, batching (batch.size + linger.ms), and compression (lz4/zstd)
    props.put(ProducerConfig.ACKS_CONFIG, "1");
    props.put(ProducerConfig.LINGER_MS_CONFIG, 0);
    return props;
  }
}`,
    tasks: [
      "Enable `ENABLE_IDEMPOTENCE_CONFIG = true` and `ACKS_CONFIG = \"all\"`.",
      "Increase `LINGER_MS_CONFIG` (e.g., `20`) and `BATCH_SIZE_CONFIG` (e.g., `65536`) so `RecordAccumulator` fills batches.",
      "Set `COMPRESSION_TYPE_CONFIG` to `\"lz4\"` or `\"zstd\"` and cap `MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION` to `5`.",
    ],
    hints: [
      "Idempotent producers require `acks=all`, `retries > 0`, and `max.in.flight.requests.per.connection <= 5`.",
      "Batching turns thousands of tiny RPCs into compressed network frames inside `RecordAccumulator`.",
    ],
    checks: [
      {
        label: "Enables producer idempotence",
        pattern: "ENABLE_IDEMPOTENCE_CONFIG\\s*,\\s*true|\"enable\\.idempotence\"\\s*,\\s*\"?true\"?",
      },
      {
        label: "Sets acks=all",
        pattern: "ACKS_CONFIG\\s*,\\s*\"all\"",
      },
      {
        label: "Configures linger.ms > 0 and batch.size",
        pattern: "LINGER_MS_CONFIG\\s*,\\s*[1-9]\\d*[\\s\\S]*BATCH_SIZE_CONFIG|BATCH_SIZE_CONFIG[\\s\\S]*LINGER_MS_CONFIG\\s*,\\s*[1-9]\\d*",
      },
      {
        label: "Enables lz4 or zstd batch compression",
        pattern: "COMPRESSION_TYPE_CONFIG\\s*,\\s*\"(lz4|zstd)\"",
      },
    ],
    solutionCode: `import org.apache.kafka.clients.producer.ProducerConfig;
import java.util.Properties;

public class ProducerFactory {
  public static Properties create() {
    Properties props = new Properties();
    props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "broker-1:9092");
    props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
    props.put(ProducerConfig.ACKS_CONFIG, "all");
    props.put(ProducerConfig.RETRIES_CONFIG, Integer.MAX_VALUE);
    props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);
    props.put(ProducerConfig.BATCH_SIZE_CONFIG, 65_536);
    props.put(ProducerConfig.LINGER_MS_CONFIG, 20);
    props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "lz4");
    return props;
  }
}`,
    solutionExplanation:
      "Idempotence assigns a Producer ID (PID) and per-partition sequence number so broker retries deduplicate automatically while preserving ordering with up to 5 in-flight requests. Waiting `linger.ms=20` with 64 KB `lz4` batches multiplies throughput and cuts broker CPU.",
    expectedOutput: `KafkaProducer initialized: idempotent=true, acks=all, batch=64KB, linger=20ms, compression=lz4`,
  },

  "kf-replication-isr-hw": {
    title: "Zero-Data-Loss ISR & Durability Config",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 6,
    scenario:
      "During a broker reboot, a payments topic silently lost 412 committed messages because an out-of-sync replica was elected leader and producers only waited for `acks=1`. Harden both broker/topic and producer settings.",
    language: "yaml",
    starterCode: `# Vulnerable config that lost 412 committed records during failover:
topic:
  name: payments.settled
  replication.factor: 2
  min.insync.replicas: 1
  unclean.leader.election.enable: true

producer:
  acks: "1"
  enable.idempotence: false`,
    tasks: [
      "Set `replication.factor: 3` and `min.insync.replicas: 2` (tolerates 1 dead broker while keeping >= 2 copies).",
      "Disable `unclean.leader.election.enable: false` so lagging replicas can never become leader.",
      "Require `acks: \"all\"` and `enable.idempotence: true` on the producer.",
    ],
    hints: [
      "Durability formula: `RF = 3`, `min.insync.replicas = 2`, `acks = all` → tolerates 1 broker failure with zero data loss.",
      "`unclean.leader.election.enable: false` prefers brief unavailability over permanent data loss.",
    ],
    checks: [
      {
        label: "Configures RF=3 and min.insync.replicas=2",
        pattern: "replication\\.factor:\\s*3[\\s\\S]*min\\.insync\\.replicas:\\s*2",
      },
      {
        label: "Disables unclean leader election",
        pattern: "unclean\\.leader\\.election\\.enable:\\s*false",
      },
      {
        label: "Requires acks=all and idempotence on producer",
        pattern: "acks:\\s*\"?all\"?[\\s\\S]*enable\\.idempotence:\\s*true",
      },
      {
        label: "Removes unsafe unclean leader election = true",
        forbidPattern: "unclean\\.leader\\.election\\.enable:\\s*true",
      },
    ],
    solutionCode: `topic:
  name: payments.settled
  replication.factor: 3
  min.insync.replicas: 2
  unclean.leader.election.enable: false

producer:
  acks: "all"
  enable.idempotence: true
  retries: 2147483647
  delivery.timeout.ms: 120000`,
    solutionExplanation:
      "With `acks=all` + `min.insync.replicas=2` + `RF=3`, every acknowledged write is persisted on at least 2 ISR brokers before advancing the High Watermark (HW). Disabling unclean leader election guarantees only an ISR broker containing all committed offsets can be promoted.",
    expectedOutput: `Durability check passed: RPO = 0 records, tolerates 1 broker failure.`,
  },

  "kf-consumer-offsets-rebalance": {
    title: "Stop Rebalance Storms with CooperativeSticky",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 8,
    scenario:
      "Rolling deploys stall all 24 consumers in `fulfillment-group` for 90 seconds per pod restart due to eager stop-the-world rebalances and slow poll batches triggering `CommitFailedException`.",
    language: "java",
    starterCode: `import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.RangeAssignor;
import java.util.Properties;

public class ConsumerFactory {
  public static Properties create(String instanceId) {
    Properties props = new Properties();
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, RangeAssignor.class.getName());
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, true);
    props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, 500);
    // TODO: Switch to CooperativeStickyAssignor, static membership, manual commits, smaller batch
    return props;
  }
}`,
    tasks: [
      "Switch to `CooperativeStickyAssignor` for incremental partition reassignment.",
      "Enable static membership via `GROUP_INSTANCE_ID_CONFIG` (with `SESSION_TIMEOUT_MS_CONFIG` set) so fast restarts avoid rebalances.",
      "Set `ENABLE_AUTO_COMMIT_CONFIG = false` and lower `MAX_POLL_RECORDS_CONFIG` (e.g., `100`) to stay inside `MAX_POLL_INTERVAL_MS_CONFIG`.",
    ],
    hints: [
      "Import `org.apache.kafka.clients.consumer.CooperativeStickyAssignor`.",
      "Pass `instanceId` into `ConsumerConfig.GROUP_INSTANCE_ID_CONFIG` so Kubernetes StatefulSet pods keep their partitions during brief restarts.",
    ],
    checks: [
      {
        label: "Uses CooperativeStickyAssignor for incremental rebalances",
        pattern: "CooperativeStickyAssignor",
      },
      {
        label: "Configures static group membership with group.instance.id",
        pattern: "GROUP_INSTANCE_ID_CONFIG",
      },
      {
        label: "Disables auto-commit for safe manual offset control",
        pattern: "ENABLE_AUTO_COMMIT_CONFIG\\s*,\\s*false",
      },
      {
        label: "Removes eager RangeAssignor",
        forbidPattern: "RangeAssignor\\.class",
      },
    ],
    solutionCode: `import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.CooperativeStickyAssignor;
import java.util.Properties;

public class ConsumerFactory {
  public static Properties create(String instanceId) {
    Properties props = new Properties();
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, CooperativeStickyAssignor.class.getName());
    props.put(ConsumerConfig.GROUP_INSTANCE_ID_CONFIG, instanceId);
    props.put(ConsumerConfig.SESSION_TIMEOUT_MS_CONFIG, 45_000);
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
    props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, 100);
    props.put(ConsumerConfig.MAX_POLL_INTERVAL_MS_CONFIG, 300_000);
    return props;
  }
}`,
    solutionExplanation:
      "`CooperativeStickyAssignor` revokes only the specific partitions moving between consumers so unaffected partitions never pause. Static membership (`group.instance.id`) prevents a rolling pod restart shorter than `session.timeout.ms` from triggering a rebalance at all.",
    expectedOutput: `Rebalance completed incrementally: 2/24 partitions reassigned, 0ms stop-the-world pause.`,
  },

  "kf-eos-schemas": {
    title: "Backward-Compatible Avro Schema Evolution",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "You need to add `loyalty_tier` to `OrderCreated` Avro v2 while older consumers still read both v1 and v2 events. Yesterday a deploy failed Schema Registry validation because a non-null field without a default broke `BACKWARD` compatibility.",
    language: "yaml",
    starterCode: `# Schema Registry compatibility check FAILED on OrderCreated v2!
compatibility: BACKWARD
schema:
  type: record
  name: OrderCreated
  namespace: com.acme.orders
  fields:
    - name: order_id
      type: string
    - name: amount_cents
      type: long
    - name: loyalty_tier
      type: string   # BREAKING under BACKWARD compatibility!`,
    tasks: [
      "Keep `compatibility: BACKWARD` enabled (consumers upgrade before producers).",
      "Change `loyalty_tier` type to a nullable union `[\"null\", \"string\"]`.",
      "Add `default: null` so old v1 records deserialize cleanly with the new v2 schema.",
    ],
    hints: [
      "In Avro, the `default` value's type MUST match the FIRST type inside the union.",
      "Use `type: [\"null\", \"string\"]` with `default: null`.",
    ],
    checks: [
      {
        label: "Preserves BACKWARD compatibility enforcement",
        pattern: "compatibility:\\s*BACKWARD",
      },
      {
        label: "Declares loyalty_tier as nullable union [\"null\", \"string\"]",
        pattern: "loyalty_tier[\\s\\S]*\\[\\s*\"null\"\\s*,\\s*\"string\"\\s*\\]",
      },
      {
        label: "Supplies matching default: null for old events",
        pattern: "default:\\s*null",
      },
    ],
    solutionCode: `compatibility: BACKWARD
schema:
  type: record
  name: OrderCreated
  namespace: com.acme.orders
  fields:
    - name: order_id
      type: string
    - name: amount_cents
      type: long
    - name: loyalty_tier
      type: ["null", "string"]
      default: null`,
    solutionExplanation:
      "`BACKWARD` compatibility allows a v2 consumer to read historical v1 payloads seamlessly by substituting `default: null` for the missing `loyalty_tier`. Putting `\"null\"` first in the union satisfies Avro's rule that defaults match the first branch.",
    expectedOutput: `POST /compatibility/subjects/order-created-value/versions/latest -> {"is_compatible": true}`,
  },

  "duplicate-handling": {
    title: "Idempotent Consumer via DB Deduplication",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "At-least-once Kafka delivery re-delivered `eventId=evt_91` after a consumer crashed right after charging Postgres but before committing the offset. Make the listener idempotent using a transactional inbox table.",
    language: "java",
    starterCode: `@KafkaListener(topics = "payment.charged", groupId = "ledger-svc")
public void onEvent(PaymentChargedEvent evt, Acknowledgment ack) {
  // BUG: Duplicate delivery inserts a second ledger row!
  jdbc.update(
      "INSERT INTO ledger(event_id, amount_cents) VALUES (?, ?)",
      evt.eventId(), evt.amountCents());
  ack.acknowledge();
}`,
    tasks: [
      "Annotate the handler with `@Transactional` so inbox insert and business write commit atomically.",
      "Insert `event_id` into `processed_events` using `ON CONFLICT (event_id) DO NOTHING`.",
      "Skip the ledger write when `inserted == 0`, and call `ack.acknowledge()` only after DB commit.",
    ],
    hints: [
      "Let PostgreSQL's `PRIMARY KEY (event_id)` reject duplicates atomically with `ON CONFLICT DO NOTHING`.",
      "Return early if `jdbc.update(...) == 0`, then still call `ack.acknowledge()` so the duplicate isn't replayed forever.",
    ],
    checks: [
      {
        label: "Wraps dedupe check and business write in @Transactional",
        pattern: "@Transactional",
      },
      {
        label: "Uses atomic INSERT ... ON CONFLICT DO NOTHING",
        pattern: "ON\\s+CONFLICT\\s*\\(\\s*event_id\\s*\\)\\s*DO\\s+NOTHING",
      },
      {
        label: "Skips duplicate side effect when row count is 0",
        pattern: "if\\s*\\(\\s*inserted\\s*==\\s*0\\s*\\)",
      },
      {
        label: "Acknowledges offset after idempotent handling",
        pattern: "ack\\.acknowledge\\(\\)",
      },
    ],
    solutionCode: `@Transactional
@KafkaListener(topics = "payment.charged", groupId = "ledger-svc")
public void onEvent(PaymentChargedEvent evt, Acknowledgment ack) {
  int inserted = jdbc.update(
      "INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT (event_id) DO NOTHING",
      evt.eventId());
  if (inserted == 0) {
    ack.acknowledge();
    return;
  }
  jdbc.update(
      "INSERT INTO ledger(event_id, amount_cents) VALUES (?, ?)",
      evt.eventId(), evt.amountCents());
  ack.acknowledge();
}`,
    solutionExplanation:
      "Because Kafka EOS stops at Kafka brokers, end-to-end exactly-once into PostgreSQL relies on an atomic idempotency inbox table (`processed_events`) inside the same DB transaction as the business update. Duplicate deliveries hit `ON CONFLICT DO NOTHING`, skip side effects, and acknowledge cleanly.",
    expectedOutput: `First delivery evt_91: inserted=1 -> ledger row written, offset committed.
Duplicate evt_91: inserted=0 -> skipped safely, offset committed.`,
  },

  "kf-streams-cdc-dlq-sec": {
    title: "Non-Blocking Retry Topics & DLT Handler",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "A flaky webhook timeout causes a consumer to sleep and retry synchronously inside the main `@KafkaListener`, blocking 50,000 unrelated healthy orders behind one poison message. Refactor to Spring Kafka's non-blocking `@RetryableTopic` + `@DltHandler`.",
    language: "java",
    starterCode: `@KafkaListener(topics = "order.shipped")
public void handle(OrderShipped evt) {
  // BUG: Blocking Thread.sleep retries stall the entire partition!
  for (int i = 0; i < 3; i++) {
    try {
      webhookClient.send(evt);
      return;
    } catch (TransientHttpException ex) {
      sleepQuietly(5000);
    }
  }
}`,
    tasks: [
      "Annotate the listener with `@RetryableTopic` configuring `attempts`, exponential `backoff`, and `autoCreateTopics`.",
      "Remove the blocking retry loop and `Thread.sleep` inside `handle()`.",
      "Add a `@DltHandler` method to persist poison messages and alert ops.",
    ],
    hints: [
      "`@RetryableTopic(attempts = \"4\", backoff = @Backoff(delay = 2000, multiplier = 2.0))` routes failures to `-retry-0`, `-retry-1`, and finally `-dlt` topics.",
      "Exclude non-retryable validation exceptions with `exclude = IllegalArgumentException.class` if desired.",
    ],
    checks: [
      {
        label: "Uses non-blocking @RetryableTopic annotation",
        pattern: "@RetryableTopic",
      },
      {
        label: "Configures exponential backoff multiplier",
        pattern: "@Backoff\\([^)]*multiplier\\s*=",
      },
      {
        label: "Adds @DltHandler for poison-pill recovery",
        pattern: "@DltHandler",
      },
      {
        label: "Removes blocking sleep retry loop",
        forbidPattern: "sleepQuietly|Thread\\.sleep",
      },
    ],
    solutionCode: `@RetryableTopic(
    attempts = "4",
    backoff = @Backoff(delay = 2000, multiplier = 2.0),
    exclude = IllegalArgumentException.class)
@KafkaListener(topics = "order.shipped", groupId = "webhook-svc")
public void handle(OrderShipped evt) {
  webhookClient.send(evt);
}

@DltHandler
public void onDeadLetter(OrderShipped evt, @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
  dlqRepository.savePoisonEvent(topic, evt);
  alertService.notify("Moved to DLT: " + evt.orderId());
}`,
    solutionExplanation:
      "`@RetryableTopic` immediately publishes failed messages to delayed retry topics so healthy orders on the main partition continue flowing with zero head-of-line blocking. Exhausted or non-retryable messages land in the Dead Letter Topic (`@DltHandler`) for inspection and replay.",
    expectedOutput: `Main topic lag: 0 | order.shipped-retry-0: 1 | order.shipped-dlt: 0`,
  },

  "consumer-lag": {
    title: "Diagnose Lag & Mitigate Hot-Partition Skew",
    mode: "cli-lab",
    difficulty: "Advanced",
    estimatedMins: 7,
    scenario:
      "Consumer lag hit 1.4M messages, yet 11 of 12 pods sit idle at 2% CPU while pod #4 is pinned at 100% CPU because one enterprise tenant generates 80% of all events keyed by `tenant_id`.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# TODO: 1) Inspect per-partition consumer lag for group analytics-svc
# 2) Show skewed partition end-offsets
# 3) Document salted key strategy when strict global tenant order isn't required
GROUP="analytics-svc"
TOPIC="events.clickstream"`,
    tasks: [
      "Run `kafka-consumer-groups.sh --describe` for `$GROUP` to confirm skew sits on one partition.",
      "Inspect per-partition `LOG-END-OFFSET` using `kafka-get-offsets.sh` or `kafka-run-class.sh`.",
      "Document salting the producer key (e.g., `tenant_id + '-' + (hash % N)`) or increasing partitions for hot tenants.",
    ],
    hints: [
      "Look at the `LAG` column per partition: if 11 partitions show `0` and 1 partition shows `1,400,000`, adding consumers won't help!",
      "Salting (`tenantId + \"-\" + bucket`) spreads a hot tenant across multiple partitions while a downstream aggregator re-combines if needed.",
    ],
    checks: [
      {
        label: "Inspects per-partition consumer lag with kafka-consumer-groups.sh",
        pattern: "kafka-consumer-groups\\.sh[\\s\\S]*--describe[\\s\\S]*--group\\s+\"?\\$GROUP\"?",
      },
      {
        label: "Checks topic partition offsets for skew confirmation",
        pattern: "(kafka-get-offsets\\.sh|GetOffsetShell)",
      },
      {
        label: "Applies key salting strategy to spread hot tenant",
        pattern: "salt|bucket|tenant_?id\\s*\\+",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
set -euo pipefail
BOOTSTRAP="broker-1:9092"
GROUP="analytics-svc"
TOPIC="events.clickstream"

# 1. Confirm single-partition skew in lag
kafka-consumer-groups.sh --bootstrap-server "$BOOTSTRAP" \\
  --describe --group "$GROUP"

# 2. Compare partition end-offsets directly
kafka-get-offsets.sh --bootstrap-server "$BOOTSTRAP" \\
  --topic "$TOPIC" --time -1

# 3. Fix hot-key skew in producer (when strict per-tenant ordering isn't required):
# key = tenant_id + "-" + (abs(murmur3(user_id)) % 12)`,
    solutionExplanation:
      "When one partition holds nearly all lag while sibling consumers sit idle, scaling pods fails because Kafka assigns at most 1 consumer per partition. Salting the hot `tenant_id` key (or keying by `tenant_id:user_id`) spreads load evenly across all 12 partitions.",
    expectedOutput: `events.clickstream:4 -> LAG 1,412,000 (hot tenant acme-corp)
events.clickstream:0..3,5..11 -> LAG 0`,
  },

  "kf-ops-monitoring-tuning": {
    title: "Production Kafka Prometheus Alert Rules",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Last week an under-replicated broker ran silently for 4 hours before failing completely. Write Prometheus alert rules covering replication health, rising consumer lag, and broker controller loss.",
    language: "yaml",
    starterCode: `groups:
  - name: kafka-production-alerts
    rules:
      # TODO: Add alerts for:
      # 1. UnderReplicatedPartitions > 0
      # 2. OfflinePartitionsCount > 0
      # 3. High consumer group lag (> 10000 for 5m)
      []`,
    tasks: [
      "Alert critically whenever `UnderReplicatedPartitions > 0` for `5m`.",
      "Page immediately (`severity: critical`) when `OfflinePartitionsCount > 0` or `ActiveControllerCount != 1`.",
      "Alert on sustained consumer lag (`kafka_consumergroup_lag > 10000` for `5m`).",
    ],
    hints: [
      "Standard JMX exporter names include `kafka_server_replicamanager_underreplicatedpartitions` and `kafka_controller_kafkacontroller_offlinepartitionscount`.",
      "Include `for: 5m` on transient alerts to suppress brief restart noise, and `for: 1m` on offline partitions.",
    ],
    checks: [
      {
        label: "Alerts on UnderReplicatedPartitions > 0",
        pattern: "underreplicatedpartitions\\s*>\\s*0",
      },
      {
        label: "Alerts on OfflinePartitionsCount > 0",
        pattern: "offlinepartitionscount\\)?\\s*>\\s*0",
      },
      {
        label: "Alerts on sustained consumer group lag",
        pattern: "consumergroup_lag\\)?\\s*>\\s*10000",
      },
      {
        label: "Assigns severity labels to alerts",
        pattern: "severity:\\s*(critical|warning)",
      },
    ],
    solutionCode: `groups:
  - name: kafka-production-alerts
    rules:
      - alert: KafkaUnderReplicatedPartitions
        expr: kafka_server_replicamanager_underreplicatedpartitions > 0
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Broker has under-replicated partitions"

      - alert: KafkaOfflinePartitions
        expr: sum(kafka_controller_kafkacontroller_offlinepartitionscount) > 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Kafka partitions are offline (data unavailable)"

      - alert: KafkaConsumerLagHigh
        expr: sum by (consumergroup, topic) (kafka_consumergroup_lag) > 10000
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Consumer group lag exceeded 10k for 5m"`,
    solutionExplanation:
      "These three golden signals detect silent durability degradation (`UnderReplicatedPartitions`), immediate outage (`OfflinePartitions`), and slow/stuck downstream pipelines (`consumergroup_lag`). Pair with `RequestHandlerAvgIdlePercent` (< 0.3) for broker CPU saturation.",
    expectedOutput: `Checking kafka-alerts.yml -> SUCCESS: 3 rules found`,
  },
};

export const REDIS_LABS: Record<string, HandsOnLab> = {
  "redis-eventloop-probabilistic": {
    title: "Exact-ish DAU & 7-Day Union via HyperLogLog",
    mode: "cli-lab",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "Storing 50M daily active user IDs in Redis `SET`s consumes ~4 GB RAM per day (~28 GB/week). Switch to HyperLogLog (`12 KB` max per key, ~0.81% std error) to count daily and 7-day deduplicated active users.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# Anti-pattern: Redis SET uses ~4 GB/day for 50M UUIDs!
# TODO: Replace SADD/SCARD/SUNIONSTORE with HyperLogLog commands.
redis-cli SADD dau:2026-06-01 user:1001 user:1002
redis-cli SCARD dau:2026-06-01`,
    tasks: [
      "Record daily visits using `PFADD` on `dau:2026-06-01` and `dau:2026-06-02`.",
      "Count unique daily users with `PFCOUNT`.",
      "Merge both days into `wau:2026-06` using `PFMERGE` and query the union cardinality with `PFCOUNT`.",
    ],
    hints: [
      "HyperLogLog commands all start with `PF` (named after Philippe Flajolet).",
      "Replace `SADD` → `PFADD`, `SCARD` → `PFCOUNT`, and `SUNIONSTORE` → `PFMERGE`.",
    ],
    checks: [
      {
        label: "Uses PFADD to ingest user IDs in fixed 12KB memory",
        pattern: "\\bPFADD\\s+dau:2026-06-01",
      },
      {
        label: "Uses PFCOUNT for O(1) approximate cardinality",
        pattern: "\\bPFCOUNT\\b",
      },
      {
        label: "Uses PFMERGE to union multi-day HyperLogLogs",
        pattern: "\\bPFMERGE\\s+wau:2026-06",
      },
      {
        label: "Removes RAM-heavy SADD/SCARD SET commands",
        forbidPattern: "\\b(SADD|SCARD)\\b",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
redis-cli PFADD dau:2026-06-01 user:1001 user:1002 user:1003
redis-cli PFADD dau:2026-06-02 user:1002 user:1004
redis-cli PFCOUNT dau:2026-06-01
redis-cli PFMERGE wau:2026-06 dau:2026-06-01 dau:2026-06-02
redis-cli PFCOUNT wau:2026-06`,
    solutionExplanation:
      "Every HyperLogLog occupies at most 12 KB regardless of whether it tracks 100 or 100M users, yielding ~0.81% standard error while keeping the single-threaded Redis event loop blazingly fast.",
    expectedOutput: `(integer) 1
(integer) 1
(integer) 3
OK
(integer) 4`,
  },

  strings: {
    title: "Safe Distributed Lock with Fencing Token",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 9,
    scenario:
      "Worker A acquired a lock with naive `SETNX`, crashed before `EXPIRE`, deadlocking billing forever — and when TTL was added, a slow GC pause made Worker A delete Worker B's lock! Fix acquire, fencing token, and safe Lua release.",
    language: "python",
    starterCode: `import uuid

def acquire_lock(r, key: str, ttl_ms: int = 10_000):
    # BUG: non-atomic SETNX + EXPIRE can leave lock without TTL forever!
    if r.setnx(key, "1"):
        r.expire(key, ttl_ms // 1000)
        return "1"
    return None

def release_lock(r, key: str, token: str):
    # BUG: blind DELETE can erase another worker's lock after TTL expiry!
    r.delete(key)`,
    tasks: [
      "Acquire atomically with `r.set(key, token, nx=True, px=ttl_ms)` using a unique `uuid4()` owner token.",
      "Increment a monotonic fencing counter (`r.incr(f\"{key}:fence\")`) so downstream DB writes reject stale holders.",
      "Release via an atomic Lua script that calls `DEL` only if `redis.call('GET', KEYS[1]) == ARGV[1]`.",
    ],
    hints: [
      "In Redis, `SET key token NX PX 10000` combines existence check, value write, and millisecond expiry into one atomic command.",
      "Use `r.eval(UNLOCK_LUA, 1, key, token)` inside `release_lock`.",
    ],
    checks: [
      {
        label: "Uses atomic SET NX PX with unique owner token",
        pattern: "r\\.set\\([^)]*nx\\s*=\\s*True[^)]*px\\s*=\\s*ttl_ms",
      },
      {
        label: "Generates monotonic fencing token via INCR",
        pattern: "r\\.incr\\(",
      },
      {
        label: "Releases lock with Lua compare-and-delete",
        pattern: "redis\\.call\\(\\s*'GET'\\s*,\\s*KEYS\\[1\\]\\s*\\)\\s*==\\s*ARGV\\[1\\]",
      },
      {
        label: "Removes non-atomic setnx call",
        forbidPattern: "\\.setnx\\s*\\(",
      },
    ],
    solutionCode: `import uuid

UNLOCK_LUA = """
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
"""

def acquire_lock(r, key: str, ttl_ms: int = 10_000):
    token = str(uuid.uuid4())
    if r.set(key, token, nx=True, px=ttl_ms):
        fence = r.incr(f"{key}:fence")
        return token, fence
    return None

def release_lock(r, key: str, token: str) -> bool:
    return bool(r.eval(UNLOCK_LUA, 1, key, token))`,
    solutionExplanation:
      "`SET key token NX PX` removes the crash window between locking and setting TTL. Lua compare-and-delete prevents Worker A from deleting Worker B's lock after a pause, and the monotonic `fence` token lets Postgres reject stale writes (`WHERE last_fence < :fence`).",
    expectedOutput: `Worker A acquires (token='a1...', fence=41)
Worker A stalled -> TTL expires -> Worker B acquires (token='b9...', fence=42)
Worker A release returns False (lock preserved for B)`,
  },

  "sets-hashes": {
    title: "Real-Time Leaderboard with Sorted Sets",
    mode: "cli-lab",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "Fetching the top 3 players and a single player's live rank via SQL `ORDER BY score DESC` hammers Postgres at 25k reads/sec. Move the gaming leaderboard to a Redis `ZSET` for `O(log N)` updates and rankings.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# TODO: Populate leaderboard:s1 with ZADD, increment player:aria score with ZINCRBY,
# fetch top 3 descending with scores, and check player:aria rank (0-indexed).
KEY="leaderboard:s1"`,
    tasks: [
      "Insert initial player scores into `leaderboard:s1` using `ZADD`.",
      "Atomically add `+150` points to `player:aria` with `ZINCRBY`.",
      "Query top 3 players descending with `ZREVRANGE ... WITHSCORES` and Aria's rank with `ZREVRANK`.",
    ],
    hints: [
      "Redis Sorted Sets are sorted ascending by default, so use the `REV` variants for highest-score-first leaderboards.",
      "Note: `ZREVRANGE leaderboard:s1 0 2 WITHSCORES` returns the top 3 players and scores (0, 1, 2).",
    ],
    checks: [
      {
        label: "Adds player scores using ZADD",
        pattern: "\\bZADD\\s+\"?\\$KEY\"?|\\bZADD\\s+leaderboard:s1",
      },
      {
        label: "Atomically increments score with ZINCRBY",
        pattern: "\\bZINCRBY\\b[\\s\\S]*player:aria",
      },
      {
        label: "Reads top 3 descending WITHSCORES",
        pattern: "\\bZREVRANGE\\b[\\s\\S]*0\\s+2\\s+WITHSCORES",
      },
      {
        label: "Looks up Aria's O(log N) rank via ZREVRANK",
        pattern: "\\bZREVRANK\\b[\\s\\S]*player:aria",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
KEY="leaderboard:s1"
redis-cli ZADD "$KEY" 1200 player:aria 1450 player:leo 980 player:maya 1300 player:jin
redis-cli ZINCRBY "$KEY" 150 player:aria
redis-cli ZREVRANGE "$KEY" 0 2 WITHSCORES
redis-cli ZREVRANK "$KEY" player:aria`,
    solutionExplanation:
      "Redis `ZSET` combines a Hash Table (`O(1)` score lookup by member) with a Skip List (`O(log N)` ordered inserts, range scans, and rank queries). `ZINCRBY` avoids race conditions during simultaneous score updates.",
    expectedOutput: `"1600"
1) "player:aria"  2) "1600"
3) "player:leo"   4) "1450"
5) "player:jin"   6) "1300"
(integer) 0`,
  },

  persistence: {
    title: "Configure Hybrid RDB + AOF Persistence",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 6,
    scenario:
      "An RDB-only Redis instance lost 4 minutes of shopping carts during an abrupt power cut. Configure Hybrid RDB+AOF (`aof-use-rdb-preamble yes`) for at most ~1 second of data loss AND fast restarts.",
    language: "text",
    starterCode: `# Vulnerable RDB-only redis.conf (loses minutes on crash!)
save 900 1
save 300 10
appendonly no`,
    tasks: [
      "Enable `appendonly yes` with `appendfsync everysec`.",
      "Turn on `aof-use-rdb-preamble yes` so rewrites emit a compact RDB snapshot prefix plus incremental AOF tail.",
      "Set `no-appendfsync-on-rewrite yes` (or justify) and tune auto-rewrite thresholds.",
    ],
    hints: [
      "`appendfsync always` hurts throughput heavily; `everysec` bounds data loss to ~1 second with near-memory speed.",
      "Redis 7 stores multi-part AOF files automatically with `aof-use-rdb-preamble yes`.",
    ],
    checks: [
      {
        label: "Enables AOF persistence",
        pattern: "appendonly\\s+yes",
      },
      {
        label: "Uses everysec fsync balancing durability and speed",
        pattern: "appendfsync\\s+everysec",
      },
      {
        label: "Enables Hybrid RDB+AOF preamble for fast restarts",
        pattern: "aof-use-rdb-preamble\\s+yes",
      },
      {
        label: "Removes appendonly no",
        forbidPattern: "appendonly\\s+no",
      },
    ],
    solutionCode: `save 900 1
save 300 10
appendonly yes
appendfsync everysec
aof-use-rdb-preamble yes
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
no-appendfsync-on-rewrite yes`,
    solutionExplanation:
      "Hybrid persistence writes a compact binary RDB preamble on AOF rewrite followed by incremental RESP commands. On crash recovery, Redis loads at RDB speed while losing at most ~1 second of writes (`appendfsync everysec`).",
    expectedOutput: `CONFIG OK: Hybrid RDB+AOF active (max RPO ~1s, fast binary restart).`,
  },

  "redis-cow-fragmentation-ttl": {
    title: "Diagnose & Fix CoW Fork Latency Spikes",
    mode: "cli-lab",
    difficulty: "Advanced",
    estimatedMins: 8,
    scenario:
      "Every hour during `BGSAVE`, Redis p99 latency spikes from 0.4ms to 180ms and RSS doubles from 16 GB to 31 GB. Inspect fragmentation, fork latency, and disable Linux Transparent Huge Pages (THP).",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# TODO: Inspect Redis memory/fragmentation, fork latency stats, disable THP,
# and enable Redis active defragmentation.
redis-cli PING`,
    tasks: [
      "Inspect `mem_fragmentation_ratio` and `latest_fork_usec` via `redis-cli INFO`.",
      "Disable Transparent Huge Pages (`never` written to `/sys/kernel/mm/transparent_hugepage/enabled`) so CoW faults copy 4KB pages instead of 2MB huge pages.",
      "Enable `activedefrag yes` via `CONFIG SET` when fragmentation stays above `1.5`.",
    ],
    hints: [
      "THP multiplies Copy-on-Write memory amplification 512x (2 MB vs 4 KB per mutated key page during `fork()`).",
      "Check `redis-cli INFO memory` and `redis-cli INFO stats | grep latest_fork_usec`.",
    ],
    checks: [
      {
        label: "Inspects INFO memory for fragmentation ratio",
        pattern: "INFO\\s+memory",
      },
      {
        label: "Checks latest_fork_usec latency metric",
        pattern: "latest_fork_usec",
      },
      {
        label: "Disables Linux Transparent Huge Pages (THP)",
        pattern: "echo\\s+never\\s*>\\s*/sys/kernel/mm/transparent_hugepage/enabled",
      },
      {
        label: "Enables Redis active defragmentation",
        pattern: "activedefrag\\s+yes",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
set -euo pipefail

# 1. Inspect memory RSS vs used_memory and fragmentation ratio
redis-cli INFO memory | grep -E "used_memory_human|used_memory_rss_human|mem_fragmentation_ratio"

# 2. Check fork() duration causing event-loop pauses
redis-cli INFO stats | grep latest_fork_usec

# 3. Disable Transparent Huge Pages to stop 2MB CoW amplification
echo never > /sys/kernel/mm/transparent_hugepage/enabled

# 4. Turn on active defrag if fragmentation_ratio > 1.5
redis-cli CONFIG SET activedefrag yes`,
    solutionExplanation:
      "During `BGSAVE`, `fork()` copies page tables; writes mutate pages via Copy-on-Write (CoW). With THP enabled, a single 64-byte string write duplicates an entire 2 MB page, exploding both latency and RSS. Setting THP to `never` limits CoW faults to 4 KB pages.",
    expectedOutput: `used_memory_human:15.80G
mem_fragmentation_ratio:1.62
latest_fork_usec:142810
OK`,
  },

  "caching-eviction": {
    title: "Select LFU Eviction Policy & Bound Memory",
    mode: "architecture-drill",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "Redis hit `maxmemory` and started throwing `OOM command not allowed` for every `SET`, breaking login sessions. One-time seasonal batch scans also evict hot product pages under LRU. Tune `maxmemory-policy`.",
    language: "text",
    starterCode: `# Incident config: throws OOM errors when cache fills up!
maxmemory 0
maxmemory-policy noeviction`,
    tasks: [
      "Cap `maxmemory` explicitly (e.g., `12gb`, leaving headroom for CoW forks).",
      "Switch `maxmemory-policy` from `noeviction` to `allkeys-lfu` so frequently accessed hot keys survive one-time scans.",
      "Tune `maxmemory-samples` (e.g., `10`) for higher eviction accuracy.",
    ],
    hints: [
      "`noeviction` is only right when Redis acts as a primary persistent queue/DB where dropping keys loses data.",
      "`allkeys-lfu` tracks Morris-counter frequency, resisting scan pollution far better than `allkeys-lru`.",
    ],
    checks: [
      {
        label: "Sets bounded maxmemory limit",
        pattern: "maxmemory\\s+[1-9]\\d*(mb|gb)",
      },
      {
        label: "Selects allkeys-lfu eviction policy",
        pattern: "maxmemory-policy\\s+allkeys-lfu",
      },
      {
        label: "Increases eviction sample precision",
        pattern: "maxmemory-samples\\s+(?:[5-9]|\\d{2,})",
      },
      {
        label: "Removes OOM-causing noeviction policy",
        forbidPattern: "maxmemory-policy\\s+noeviction",
      },
    ],
    solutionCode: `maxmemory 12gb
maxmemory-policy allkeys-lfu
maxmemory-samples 10
lfu-log-factor 10
lfu-decay-time 1`,
    solutionExplanation:
      "`allkeys-lfu` uses a logarithmic frequency counter with time decay (`lfu-decay-time 1`), preventing one-off scan bursts from evicting hot keys. Raising `maxmemory-samples` from 5 to 10 approaches true LFU accuracy at minimal CPU cost.",
    expectedOutput: `CONFIG OK: maxmemory=12gb, policy=allkeys-lfu (0 OOM errors under saturation)`,
  },

  "redis-sentinel-cluster-slots": {
    title: "Prevent Redis Sentinel Split-Brain Writes",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "During a network partition, the isolated old primary kept accepting writes for 18 seconds after Sentinel promoted a new primary. When the partition healed, those writes vanished permanently.",
    language: "text",
    starterCode: `# Vulnerable primary redis.conf (accepts writes even when completely partitioned!)
min-replicas-to-write 0
min-replicas-max-lag 10

# Sentinel config (only 2 sentinels, no majority!)
sentinel monitor mymaster 10.0.1.10 6379 2`,
    tasks: [
      "Require at least `1` healthy replica (`min-replicas-to-write 1`) lagging by at most `5`–`10` seconds (`min-replicas-max-lag 5`).",
      "Deploy an odd number of Sentinels (3) with quorum `2` (`sentinel monitor mymaster 10.0.1.10 6379 2`).",
      "Set a tight `down-after-milliseconds` (e.g., `5000`).",
    ],
    hints: [
      "With `min-replicas-to-write 1`, an isolated primary sees 0 healthy replicas and refuses writes instead of diverging.",
      "Note: `min-replicas` minimizes the split-brain window (async replication can still drop last seconds of writes).",
    ],
    checks: [
      {
        label: "Requires at least 1 connected replica to accept writes",
        pattern: "min-replicas-to-write\\s+[1-9]\\d*",
      },
      {
        label: "Bounds acceptable replica lag seconds",
        pattern: "min-replicas-max-lag\\s+(?:[1-9]|10)\\b",
      },
      {
        label: "Configures Sentinel quorum monitor and down-after timeout",
        pattern: "sentinel\\s+down-after-milliseconds\\s+mymaster",
      },
    ],
    solutionCode: `# Primary redis.conf — refuse writes when isolated from replicas
min-replicas-to-write 1
min-replicas-max-lag 5

# Sentinel config (deploy 3 independent nodes for quorum 2/3)
sentinel monitor mymaster 10.0.1.10 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000`,
    solutionExplanation:
      "If a partition isolates the old primary from its replicas, after 5 seconds it stops acknowledging writes with `-NOREPLICAS`, dramatically shrinking split-brain data loss until Sentinel (quorum 2/3) completes failover.",
    expectedOutput: `Partitioned old primary returns: -NOREPLICAS Not enough good replicas to write.`,
  },

  clustering: {
    title: "Fix CROSSSLOT Errors Using Cluster Hash Tags",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 6,
    scenario:
      "After migrating to Redis Cluster (16,384 hash slots), atomic multi-key checkout `MGET` / Lua scripts fail with `CROSSSLOT Keys in request don't hash to the same slot`.",
    language: "python",
    starterCode: `def reserve_cart_atomic(rc, user_id: str, lua_sha: str):
    # BUG: These two keys hash to different CRC16 slots in Redis Cluster!
    cart_key = f"cart:{user_id}"
    coupon_key = f"coupon:{user_id}"
    return rc.evalsha(lua_sha, 2, cart_key, coupon_key)`,
    tasks: [
      "Wrap the shared routing key segment in curly braces `{user_id}` hash tags on BOTH keys.",
      "Keep the logical key prefixes (`cart:` and `coupon:`) readable.",
      "Ensure both keys remain distinct while hashing to the identical CRC16 % 16384 slot.",
    ],
    hints: [
      "Redis Cluster only hashes the substring inside the FIRST `{...}` braces when computing `CRC16(key) % 16384`.",
      "Use `f\"cart:{{{user_id}}}\"` and `f\"coupon:{{{user_id}}}\"` in Python f-strings.",
    ],
    checks: [
      {
        label: "Uses {user_id} hash tag on cart key",
        pattern: "cart:\\{\\{\\{user_id\\}\\}\\}|cart:\\{'\\s*\\+\\s*user_id",
      },
      {
        label: "Uses {user_id} hash tag on coupon key",
        pattern: "coupon:\\{\\{\\{user_id\\}\\}\\}|coupon:\\{'\\s*\\+\\s*user_id",
      },
      {
        label: "Executes multi-key operation against co-located keys",
        pattern: "evalsha\\s*\\(\\s*lua_sha\\s*,\\s*2",
      },
    ],
    solutionCode: `def reserve_cart_atomic(rc, user_id: str, lua_sha: str):
    # Both keys hash only on "{user_id}" -> guaranteed identical slot (0..16383)
    cart_key = f"cart:{{{user_id}}}"
    coupon_key = f"coupon:{{{user_id}}}"
    return rc.evalsha(lua_sha, 2, cart_key, coupon_key)`,
    solutionExplanation:
      "Redis Cluster hashes only the text inside `{...}`, placing `cart:{u42}` and `coupon:{u42}` onto the same shard/slot so `MGET`, `MULTI/EXEC`, and Lua scripts execute atomically without `CROSSSLOT`. Caution: never tag by a low-cardinality constant like `{global}` or you create a hot shard.",
    expectedOutput: `CLUSTER KEYSLOT "cart:{u42}"   -> 9412
CLUSTER KEYSLOT "coupon:{u42}" -> 9412 (OK)`,
  },

  "redis-pipelining-lua-patterns": {
    title: "Atomic Sliding-Window Rate Limiter in Lua",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 10,
    scenario:
      "A Python rate limiter calling `ZREMRANGEBYSCORE` → `ZCARD` → `ZADD` as 3 separate commands lets 40 concurrent burst requests bypass a 10 req/sec limit due to race conditions. Collapse it into a single atomic Lua script.",
    language: "python",
    starterCode: `def allow_request(r, key: str, now_ms: int, window_ms: int, limit: int, req_id: str) -> bool:
    # BUG: 3 network round-trips = non-atomic TOCTOU race condition!
    r.zremrangebyscore(key, 0, now_ms - window_ms)
    if r.zcard(key) < limit:
        r.zadd(key, {req_id: now_ms})
        r.pexpire(key, window_ms)
        return True
    return False`,
    tasks: [
      "Implement a single Lua script performing `ZREMRANGEBYSCORE`, `ZCARD`, conditional `ZADD`, and `PEXPIRE`.",
      "Invoke it atomically using `r.eval(SLIDING_WINDOW_LUA, 1, key, now_ms, window_ms, limit, req_id)`.",
      "Return `1` (True) if allowed, `0` (False) if over limit.",
    ],
    hints: [
      "Redis executes a Lua script strictly atomically — no other command can interleave mid-script.",
      "Pass `KEYS[1]` as the key and `ARGV[1..4]` as `now_ms`, `window_ms`, `limit`, `req_id` (always `tonumber()` math args).",
    ],
    checks: [
      {
        label: "Removes expired timestamps with ZREMRANGEBYSCORE inside Lua",
        pattern: "redis\\.call\\(\\s*'ZREMRANGEBYSCORE'",
      },
      {
        label: "Checks current window count with ZCARD",
        pattern: "redis\\.call\\(\\s*'ZCARD'",
      },
      {
        label: "Adds request and refreshes TTL atomically inside Lua",
        pattern: "redis\\.call\\(\\s*'ZADD'[\\s\\S]*redis\\.call\\(\\s*'PEXPIRE'",
      },
      {
        label: "Executes via single r.eval() / evalsha() round-trip",
        pattern: "r\\.eval(?:sha)?\\s*\\(",
      },
    ],
    solutionCode: `SLIDING_WINDOW_LUA = """
local key = KEYS[1]
local now_ms = tonumber(ARGV[1])
local window_ms = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', key, '-inf', now_ms - window_ms)
if redis.call('ZCARD', key) >= limit then
  return 0
end

redis.call('ZADD', key, now_ms, member)
redis.call('PEXPIRE', key, window_ms)
return 1
"""

def allow_request(r, key: str, now_ms: int, window_ms: int, limit: int, req_id: str) -> bool:
    return bool(r.eval(SLIDING_WINDOW_LUA, 1, key, now_ms, window_ms, limit, req_id))`,
    solutionExplanation:
      "Executing all 4 ZSET operations inside one Lua script eliminates both network RTT overhead (3 RTT → 1 RTT) and TOCTOU races between concurrent app servers. In production, pre-load with `register_script` / `EVALSHA` to avoid re-sending script bytes.",
    expectedOutput: `Burst of 20 concurrent requests (limit=10/s): 10 allowed, 10 rejected (HTTP 429).`,
  },

  "pub-sub": {
    title: "Replace Lossy Pub/Sub with Redis Streams",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "During a 12-second worker deploy, fire-and-forget Redis `PUBLISH`/`SUBSCRIBE` dropped 840 invoice emails permanently. Migrate to durable Redis Streams with a consumer group, `XREADGROUP`, and `XACK`.",
    language: "bash",
    starterCode: `#!/usr/bin/env bash
# Anti-pattern: Pub/Sub drops all events while workers are offline!
redis-cli PUBLISH emails:outbound '{"to":"a@b.com"}'`,
    tasks: [
      "Append an invoice event to stream `emails:stream` using `XADD` (capped via `MAXLEN ~ 100000`).",
      "Create consumer group `mailers` with `XGROUP CREATE ... MKSTREAM`.",
      "Read one pending event using `XREADGROUP GROUP mailers worker-1` and acknowledge it via `XACK`.",
    ],
    hints: [
      "Use `0` or `$` offset in `XGROUP CREATE emails:stream mailers 0 MKSTREAM` depending on whether you want existing entries.",
      "Always pair `XREADGROUP ... STREAMS emails:stream >` with `XACK emails:stream mailers <id>` after processing.",
    ],
    checks: [
      {
        label: "Appends event to durable stream with XADD",
        pattern: "\\bXADD\\s+emails:stream",
      },
      {
        label: "Creates consumer group with MKSTREAM",
        pattern: "\\bXGROUP\\s+CREATE\\s+emails:stream\\s+mailers",
      },
      {
        label: "Consumes entries via XREADGROUP",
        pattern: "\\bXREADGROUP\\s+GROUP\\s+mailers",
      },
      {
        label: "Acknowledges processed entry via XACK",
        pattern: "\\bXACK\\s+emails:stream\\s+mailers",
      },
    ],
    solutionCode: `#!/usr/bin/env bash
redis-cli XGROUP CREATE emails:stream mailers 0 MKSTREAM
MSG_ID=$(redis-cli XADD emails:stream MAXLEN ~ 100000 '*' to "a@b.com" tpl "invoice")
redis-cli XREADGROUP GROUP mailers worker-1 COUNT 1 BLOCK 2000 STREAMS emails:stream '>'
redis-cli XACK emails:stream mailers "$MSG_ID"`,
    solutionExplanation:
      "Redis Streams persist messages in a radix tree with consumer-group pending entry lists (PEL). If `worker-1` restarts before `XACK`, `XAUTOCLAIM` recovers the unacked entry to another healthy worker — zero dropped emails.",
    expectedOutput: `OK
1) 1) "emails:stream"
   2) 1) 1) "1750000000123-0"  2) ["to", "a@b.com", "tpl", "invoice"]
(integer) 1`,
  },

  "redis-production-patterns-security": {
    title: "Stampede-Proof Cache-Aside with Jitter",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 9,
    scenario:
      "When a viral product page key expires, 3,000 concurrent threads miss Redis simultaneously and crush Postgres (thundering herd), while missing product IDs bypass cache forever (penetration). Harden `get_product()`.",
    language: "python",
    starterCode: `import json

def get_product(r, db, product_id: str):
    key = f"product:{product_id}"
    cached = r.get(key)
    if cached:
        return json.loads(cached)
    # BUG: Stampede on expiry, penetration on NULL, synchronized TTL avalanche!
    row = db.fetch_product(product_id)
    r.setex(key, 300, json.dumps(row))
    return row`,
    tasks: [
      "Acquire a short mutex lock (`r.set(lock_key, '1', nx=True, ex=5)`) before querying Postgres so only 1 thread rebuilds.",
      "Cache missing IDs with a short null-sentinel (`\"__NULL__\"`, e.g., 60s TTL) to block penetration attacks.",
      "Add random TTL jitter (`random.randint(0, 60)`) to prevent synchronized cache avalanches.",
    ],
    hints: [
      "If the mutex isn't acquired, sleep briefly (e.g., `0.05s`) and retry reading `r.get(key)`.",
      "Release the lock inside a `finally:` block so exceptions don't stall rebuilders.",
    ],
    checks: [
      {
        label: "Uses Redis mutex lock (SET NX EX) to collapse stampede",
        pattern: "r\\.set\\([^)]*nx\\s*=\\s*True",
      },
      {
        label: "Caches negative sentinel for nonexistent IDs",
        pattern: "__NULL__|NULL_SENTINEL",
      },
      {
        label: "Applies random TTL jitter to avoid avalanche",
        pattern: "random\\.randint\\(",
      },
      {
        label: "Cleans up lock inside finally block",
        pattern: "finally:[\\s\\S]*r\\.delete\\(",
      },
    ],
    solutionCode: `import json
import random
import time

NULL_SENTINEL = "__NULL__"

def get_product(r, db, product_id: str):
    key = f"product:{product_id}"
    cached = r.get(key)
    if cached == NULL_SENTINEL:
        return None
    if cached is not None:
        return json.loads(cached)

    lock_key = f"lock:{key}"
    if r.set(lock_key, "1", nx=True, ex=5):
        try:
            row = db.fetch_product(product_id)
            if row is None:
                r.setex(key, 60, NULL_SENTINEL)
                return None
            ttl = 300 + random.randint(0, 60)
            r.setex(key, ttl, json.dumps(row))
            return row
        finally:
            r.delete(lock_key)

    time.sleep(0.05)
    retry = r.get(key)
    return None if retry in (None, NULL_SENTINEL) else json.loads(retry)`,
    solutionExplanation:
      "The `SET NX EX` mutex funnels 3,000 concurrent cache misses into exactly 1 DB query (stampede fix), `NULL_SENTINEL` absorbs repeated lookups for fake IDs (penetration fix), and `+ random.randint(0, 60)` spreads expirations over a 60s window (avalanche fix).",
    expectedOutput: `3,000 concurrent misses on expired product:99 -> 1 DB query, 2,999 cache hits.`,
  },
};

export const PYTHON_LABS: Record<string, HandsOnLab> = {
  "python-basics": {
    title: "Fix O(N^2) List Lookup with Set & Counter",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "A fraud check comparing 100k `tx_users` against 50k `blocked_users` takes 38 seconds in Python because `u in blocked_users` scans a `list` linearly on every iteration.",
    language: "python",
    starterCode: `def flag_transactions(tx_users: list[str], blocked_users: list[str]) -> tuple[list[str], dict[str, int]]:
    # BUG: O(N * M) linear membership scan + manual count dict boilerplate!
    flagged = []
    counts = {}
    for user in tx_users:
        if user in blocked_users:
            flagged.append(user)
            counts[user] = counts.get(user, 0) + 1
    return flagged, counts`,
    tasks: [
      "Convert `blocked_users` to a `set` once before looping (`blocked = set(blocked_users)`) for `O(1)` average lookup.",
      "Replace manual counting with `collections.Counter`.",
      "Use a list comprehension to build `flagged` cleanly.",
    ],
    hints: [
      "CPython `dict` and `set` are open-addressed hash tables with `O(1)` amortized membership testing.",
      "`flagged = [u for u in tx_users if u in blocked]` and `Counter(flagged)`.",
    ],
    checks: [
      {
        label: "Converts blocked_users list to O(1) set",
        pattern: "set\\(\\s*blocked_users\\s*\\)",
      },
      {
        label: "Uses collections.Counter for frequency counting",
        pattern: "Counter\\s*\\(",
      },
      {
        label: "Builds flagged list cleanly with comprehension",
        pattern: "\\[\\s*\\w+\\s+for\\s+\\w+\\s+in\\s+tx_users\\s+if\\s+\\w+\\s+in\\s+blocked",
      },
    ],
    solutionCode: `from collections import Counter

def flag_transactions(tx_users: list[str], blocked_users: list[str]) -> tuple[list[str], dict[str, int]]:
    blocked = set(blocked_users)
    flagged = [user for user in tx_users if user in blocked]
    return flagged, dict(Counter(flagged))`,
    solutionExplanation:
      "Converting `blocked_users` to a `set` drops time complexity from `O(N * M)` (~5B comparisons) to `O(N + M)` (~150k hash probes), turning a 38-second job into ~12 ms. `Counter` executes its tally loop in C inside CPython.",
    expectedOutput: `Runtime before: 38.4s | Runtime after: 0.012s (3,200x faster)`,
  },

  "python-memory-mutability-scope": {
    title: "Fix Mutable Default & Shallow Copy Traps",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 6,
    scenario:
      "API users are seeing OTHER users' permission tags leak into their session! `append_tag` uses a mutable default list `tags=[]`, and `clone_config` uses `.copy()` on nested lists.",
    language: "python",
    starterCode: `def add_role(role: str, roles: list[str] = []) -> list[str]:
    # BUG: list [] is evaluated ONCE at function definition time!
    roles.append(role)
    return roles

def clone_config(base: dict) -> dict:
    # BUG: shallow copy shares nested lists/dicts with base!
    return base.copy()`,
    tasks: [
      "Change default argument `roles` to `None` and initialize a fresh `list` inside `add_role`.",
      "Replace `base.copy()` with `copy.deepcopy(base)` so nested mutable containers cannot leak changes.",
      "Keep both functions returning new isolated structures.",
    ],
    hints: [
      "Default argument values live on `fn.__defaults__` for the entire lifetime of the process.",
      "Import `copy` and return `copy.deepcopy(base)`.",
    ],
    checks: [
      {
        label: "Uses None sentinel instead of mutable default []",
        pattern: "def\\s+add_role\\([^)]*roles[^=]*=\\s*None",
      },
      {
        label: "Allocates fresh list when roles is None",
        pattern: "if\\s+roles\\s+is\\s+None:[\\s\\S]*roles\\s*=\\s*\\[\\]",
      },
      {
        label: "Uses copy.deepcopy() for nested config isolation",
        pattern: "deepcopy\\s*\\(\\s*base\\s*\\)",
      },
      {
        label: "Removes mutable default list [] trap",
        forbidPattern: "def\\s+add_role\\([^)]*roles[^=]*=\\s*\\[\\s*\\]",
      },
    ],
    solutionCode: `import copy

def add_role(role: str, roles: list[str] | None = None) -> list[str]:
    if roles is None:
        roles = []
    roles.append(role)
    return roles

def clone_config(base: dict) -> dict:
    return copy.deepcopy(base)`,
    solutionExplanation:
      "Python evaluates default parameter expressions once at `def` time, so `roles=[]` is shared across every call omitting `roles`. Using `None` creates a brand-new list per call, and `copy.deepcopy` clones nested mutable objects recursively.",
    expectedOutput: `add_role("admin") -> ["admin"]
add_role("viewer") -> ["viewer"]  (no leak!)`,
  },

  "py-functions-decorators": {
    title: "Production Timing Decorator with wraps()",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "A team-written `@log_latency` decorator breaks FastAPI/OpenAPI introspection and pytest names because every wrapped function reports `__name__ == 'wrapper'` and drops arguments.",
    language: "python",
    starterCode: `import time

def log_latency(fn):
    def wrapper(x):
        start = time.perf_counter()
        result = fn(x)
        print(f"{fn.__name__}: {(time.perf_counter() - start)*1000:.2f}ms")
        return result
    return wrapper`,
    tasks: [
      "Decorate `wrapper` with `@functools.wraps(fn)` to preserve `__name__`, `__doc__`, and type annotations.",
      "Accept arbitrary positional and keyword arguments via `*args, **kwargs` and forward them to `fn(*args, **kwargs)`.",
      "Measure elapsed time reliably inside `try ... finally` so exceptions still emit timing metrics.",
    ],
    hints: [
      "`from functools import wraps` copies metadata (`__name__`, `__doc__`, `__wrapped__`).",
      "Put the elapsed calculation and `print` inside `finally:` so latency is logged even when `fn` raises.",
    ],
    checks: [
      {
        label: "Preserves function metadata using @wraps(fn)",
        pattern: "@(?:functools\\.)?wraps\\s*\\(\\s*fn\\s*\\)",
      },
      {
        label: "Forwards arbitrary *args and **kwargs",
        pattern: "def\\s+wrapper\\s*\\(\\s*\\*args\\s*,\\s*\\*\\*kwargs\\s*\\)",
      },
      {
        label: "Logs latency reliably inside finally block",
        pattern: "finally:[\\s\\S]*perf_counter\\s*\\(\\)",
      },
    ],
    solutionCode: `from functools import wraps
import time

def log_latency(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            elapsed_ms = (time.perf_counter() - start) * 1000
            print(f"{fn.__name__}: {elapsed_ms:.2f}ms")
    return wrapper`,
    solutionExplanation:
      "`@wraps(fn)` keeps introspection tools (`inspect.signature`, FastAPI, Swagger, `help()`) intact. Forwarding `*args, **kwargs` supports any signature, and `try/finally` guarantees telemetry even on raised exceptions.",
    expectedOutput: `charge_card.__name__ == "charge_card"
charge_card: 14.23ms`,
  },

  "py-iterators-generators": {
    title: "Stream 20 GB Log File with Lazy Generators",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "A Kubernetes pod processing a 20 GB NDJSON access log crashes with `OOMKilled (Exit 137)` because `f.readlines()` loads the entire file into RAM before filtering `status == 500`.",
    language: "python",
    starterCode: `import json

def find_500_paths(path: str) -> list[str]:
    # BUG: readlines() buffers 20 GB in RAM -> OOMKilled!
    with open(path, encoding="utf-8") as f:
        lines = f.readlines()
    records = [json.loads(line) for line in lines]
    return [r["path"] for r in records if r.get("status") == 500]`,
    tasks: [
      "Replace `f.readlines()` with lazy line-by-line iteration (`for line in f:`).",
      "Yield matching `r[\"path\"]` lazily using `yield` instead of building intermediate lists in memory.",
      "Return a `Iterator[str]` generator type hint.",
    ],
    hints: [
      "Iterating directly over a file object reads one line buffer at a time in `O(1)` memory.",
      "Keep `yield record[\"path\"]` inside the `with open(...)` block so the file stays open while yielding.",
    ],
    checks: [
      {
        label: "Uses lazy yield generator instead of list materialization",
        pattern: "\\byield\\b",
      },
      {
        label: "Iterates directly over file handle line-by-line",
        pattern: "for\\s+line\\s+in\\s+f\\s*:",
      },
      {
        label: "Removes RAM-exhausting readlines() call",
        forbidPattern: "\\.readlines\\s*\\(",
      },
    ],
    solutionCode: `from collections.abc import Iterator
import json

def find_500_paths(path: str) -> Iterator[str]:
    with open(path, encoding="utf-8") as f:
        for line in f:
            record = json.loads(line)
            if record.get("status") == 500:
                yield record["path"]`,
    solutionExplanation:
      "A generator pauses at `yield` and emits one error path at a time, holding only a single line in RAM regardless of whether the file is 5 MB or 500 GB. Consumers can also stop early (e.g., `itertools.islice(..., 10)`) without scanning the whole file.",
    expectedOutput: `Peak RSS: 18 MB (constant on 20 GB input) vs OOMKilled (> 4 GB)`,
  },

  "python-oop": {
    title: "Slash Object Memory 60% with __slots__",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "Caching 5 million `TickEvent` objects consumes 980 MB RAM because every Python instance allocates a per-object `__dict__` hash table. Convert it to `@dataclass(slots=True, frozen=True)` and define a structural `Protocol`.",
    language: "python",
    starterCode: `class TickEvent:
    # BUG: every instance allocates a ~152-byte __dict__!
    def __init__(self, symbol: str, price: float, ts_ms: int):
        self.symbol = symbol
        self.price = price
        self.ts_ms = ts_ms`,
    tasks: [
      "Decorate `TickEvent` with `@dataclass(slots=True, frozen=True)` (or define explicit `__slots__`).",
      "Define a `PriceSource(Protocol)` interface specifying `def latest_price(self, symbol: str) -> float: ...`.",
      "Preserve type annotations for `symbol`, `price`, and `ts_ms`.",
    ],
    hints: [
      "Python 3.10+ supports `@dataclass(slots=True)` which automatically generates `__slots__` and drops `__dict__`.",
      "`from typing import Protocol` enables static duck-typing verified by mypy/pyright with zero inheritance coupling.",
    ],
    checks: [
      {
        label: "Uses @dataclass(slots=True) or explicit __slots__",
        pattern: "(@dataclass\\([^)]*slots\\s*=\\s*True|__slots__\\s*=)",
      },
      {
        label: "Marks value object immutable with frozen=True",
        pattern: "frozen\\s*=\\s*True",
      },
      {
        label: "Defines structural typing Protocol interface",
        pattern: "class\\s+\\w+\\s*\\(\\s*Protocol\\s*\\)",
      },
    ],
    solutionCode: `from dataclasses import dataclass
from typing import Protocol

class PriceSource(Protocol):
    def latest_price(self, symbol: str) -> float: ...

@dataclass(slots=True, frozen=True)
class TickEvent:
    symbol: str
    price: float
    ts_ms: int`,
    solutionExplanation:
      "`slots=True` replaces the per-instance `__dict__` with fixed C-struct pointer slots, cutting RAM by ~55-65% and speeding attribute access. `frozen=True` makes events hashable and safe across caches, while `Protocol` enables clean duck-typed contracts.",
    expectedOutput: `5M TickEvent objects: 980 MB -> 360 MB (-63% RAM)`,
  },

  "py-exceptions-context-io": {
    title: "Safe Context Manager & Exception Chaining",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 7,
    scenario:
      "A config loader swallows root-cause errors with bare `except:` and leaks temp files if JSON parsing fails. Refactor using `pathlib.Path`, `@contextmanager` with `try/finally`, and `raise ... from err`.",
    language: "python",
    starterCode: `import json

def load_config(file_path: str) -> dict:
    f = open(file_path)
    try:
        return json.load(f)
    except:
        raise RuntimeError("bad config")`,
    tasks: [
      "Use `pathlib.Path(file_path).read_text(encoding=\"utf-8\")` or a `with` block so the file descriptor always closes.",
      "Replace bare `except:` with `except (OSError, json.JSONDecodeError) as err:` and chain `raise ConfigError(...) from err`.",
      "Provide a `@contextmanager` temp-lock or resource helper guaranteeing cleanup in `finally:`.",
    ],
    hints: [
      "Bare `except:` catches `KeyboardInterrupt` and `SystemExit` — never use it!",
      "`raise ConfigError(...) from err` preserves the exact original traceback in `__cause__`.",
    ],
    checks: [
      {
        label: "Uses pathlib.Path with explicit UTF-8 encoding",
        pattern: "Path\\([^)]*\\)[\\s\\S]*encoding\\s*=\\s*\"utf-8\"",
      },
      {
        label: "Chains root cause exception with raise ... from err",
        pattern: "raise\\s+\\w+\\([^)]*\\)\\s+from\\s+err",
      },
      {
        label: "Guarantees resource cleanup in @contextmanager finally block",
        pattern: "@contextmanager[\\s\\S]*finally:",
      },
      {
        label: "Removes dangerous bare except: handler",
        forbidPattern: "except\\s*:",
      },
    ],
    solutionCode: `from contextlib import contextmanager
import json
from pathlib import Path

class ConfigError(RuntimeError):
    pass

@contextmanager
def acquire_flag(lock_path: Path):
    lock_path.touch()
    try:
        yield lock_path
    finally:
        lock_path.unlink(missing_ok=True)

def load_config(file_path: str) -> dict:
    try:
        raw = Path(file_path).read_text(encoding="utf-8")
        return json.loads(raw)
    except (OSError, json.JSONDecodeError) as err:
        raise ConfigError(f"Failed to load {file_path}") from err`,
    solutionExplanation:
      "`Path.read_text(encoding=\"utf-8\")` closes handles deterministically and avoids platform locale bugs. Explicit exception catching plus `raise ... from err` preserves diagnostic root causes while `@contextmanager` enforces cleanup even on exceptions.",
    expectedOutput: `ConfigError: Failed to load bad.json (caused by JSONDecodeError line 3 col 12)`,
  },

  "concurrency-async": {
    title: "Async Timeout & CPU Offload Without Blocking",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 9,
    scenario:
      "A FastAPI service stalls every HTTP request because it calls a slow CPU-heavy PDF hash loop directly inside `async def`, and `asyncio.gather()` hangs forever when one upstream partner API stalls.",
    language: "python",
    starterCode: `import asyncio

async def enrich_batch(urls: list[str], client, blobs: list[bytes]):
    # BUG 1: No timeout on concurrent HTTP calls -> hangs indefinitely!
    responses = await asyncio.gather(*(client.get(u) for u in urls))
    # BUG 2: CPU-bound work runs on the single event loop thread, blocking all users!
    hashes = [compute_heavy_hash(b) for b in blobs]
    return responses, hashes`,
    tasks: [
      "Bound `asyncio.gather(...)` with `asyncio.wait_for(..., timeout=2.0)` (or `async with asyncio.timeout(2.0):`).",
      "Pass `return_exceptions=True` to `gather` (or handle per-call errors) so one 500 doesn't discard all healthy results.",
      "Offload CPU-bound `compute_heavy_hash` to `ProcessPoolExecutor` via `loop.run_in_executor(...)` to bypass the GIL.",
    ],
    hints: [
      "Threads cannot parallelize pure-Python CPU work under the standard GIL — use `ProcessPoolExecutor`.",
      "Call `await loop.run_in_executor(pool, compute_heavy_hash, b)` inside `asyncio.gather`.",
    ],
    checks: [
      {
        label: "Enforces timeout on asyncio.gather",
        pattern: "(asyncio\\.wait_for|asyncio\\.timeout)",
      },
      {
        label: "Uses return_exceptions=True for partial failure resilience",
        pattern: "return_exceptions\\s*=\\s*True",
      },
      {
        label: "Offloads CPU work to ProcessPoolExecutor bypassing the GIL",
        pattern: "ProcessPoolExecutor[\\s\\S]*run_in_executor|run_in_executor[\\s\\S]*ProcessPoolExecutor",
      },
    ],
    solutionCode: `import asyncio
from concurrent.futures import ProcessPoolExecutor

async def enrich_batch(urls: list[str], client, blobs: list[bytes]):
    responses = await asyncio.wait_for(
        asyncio.gather(*(client.get(u) for u in urls), return_exceptions=True),
        timeout=2.0,
    )
    loop = asyncio.get_running_loop()
    with ProcessPoolExecutor() as pool:
        hashes = await asyncio.gather(
            *(loop.run_in_executor(pool, compute_heavy_hash, b) for b in blobs)
        )
    return responses, hashes`,
    solutionExplanation:
      "`asyncio.wait_for` bounds tail latency and cancels hung coroutines, `return_exceptions=True` isolates individual HTTP failures, and `ProcessPoolExecutor` moves CPU-bound work across OS processes with separate GILs so the event loop stays responsive.",
    expectedOutput: `All 20 I/O calls bounded <= 2.0s; event loop jitter < 2ms during CPU hashing.`,
  },

  "py-web-typing-pytest-uv": {
    title: "Isolated pytest Fixture & FastAPI Test Override",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 8,
    scenario:
      "API tests randomly hit the real production email gateway and leak state between runs. Build an isolated pytest suite using a `yield` fixture for teardown, `app.dependency_overrides`, and `@pytest.mark.parametrize`.",
    language: "python",
    starterCode: `import pytest

def test_discounts():
    # BUG: hits live gateway dependency, no parametrization, no teardown cleanup!
    assert apply_discount(100, "SAVE10") == 90
    assert apply_discount(100, "VIP20") == 80`,
    tasks: [
      "Create a `@pytest.fixture` that overrides `app.dependency_overrides[get_email_client]`, `yield`s a fake client, and clears overrides in teardown.",
      "Use `@pytest.mark.parametrize` to test multiple `(price, code, expected)` discount cases cleanly.",
      "Verify the fake client call with `pytest` assertions.",
    ],
    hints: [
      "Code after `yield` in a pytest fixture runs unconditionally as teardown after each test.",
      "Always call `app.dependency_overrides.clear()` after `yield` so overrides don't leak into other tests.",
    ],
    checks: [
      {
        label: "Defines yield pytest fixture with cleanup teardown",
        pattern: "@pytest\\.fixture[\\s\\S]*yield[\\s\\S]*dependency_overrides\\.clear\\(\\)",
      },
      {
        label: "Overrides FastAPI dependency with fake implementation",
        pattern: "app\\.dependency_overrides\\[get_email_client\\]",
      },
      {
        label: "Parametrizes discount test matrix",
        pattern: "@pytest\\.mark\\.parametrize",
      },
    ],
    solutionCode: `import pytest

@pytest.fixture
def fake_mailer():
    sent = []
    class FakeMailer:
        def send(self, to: str, body: str) -> None:
            sent.append((to, body))

    app.dependency_overrides[get_email_client] = lambda: FakeMailer()
    yield sent
    app.dependency_overrides.clear()

@pytest.mark.parametrize(
    "price,code,expected",
    [(100, "SAVE10", 90), (100, "VIP20", 80), (100, "INVALID", 100)],
)
def test_discounts(fake_mailer, price: int, code: str, expected: int):
    assert apply_discount(price, code) == expected
    assert isinstance(fake_mailer, list)`,
    solutionExplanation:
      "`@pytest.fixture` with `yield` mirrors `try/finally` teardown, ensuring `app.dependency_overrides.clear()` executes even on assertion failure. `@pytest.mark.parametrize` reports each case independently so one broken code doesn't mask the rest.",
    expectedOutput: `test_discounts[100-SAVE10-90] PASSED
test_discounts[100-VIP20-80] PASSED
test_discounts[100-INVALID-100] PASSED`,
  },
};
