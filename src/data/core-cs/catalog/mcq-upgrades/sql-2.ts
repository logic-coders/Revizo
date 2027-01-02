import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_SQL_2: Record<string, McqUpgrade> = {
  "qr-mcte-2": {
    options: [
      "Yes, as long as both CTEs appear inside the same WITH block",
      "No; non-recursive CTEs can only reference CTEs defined earlier in the WITH clause",
      "Yes, provided the final SELECT references CTE_2 before CTE_1",
      "No; one CTE can never reference another CTE in standard SQL",
    ],
    correctOptionIndex: 1,
  },
  "qr-rcte-1": {
    options: [
      "When a recursive iteration produces zero new rows in the working table",
      "When the anchor member returns fewer rows than the recursive member",
      "When the total result set reaches the default DISTINCT row count",
      "When the optimizer detects a cycle automatically and halts after one pass",
    ],
    correctOptionIndex: 0,
  },
  "qr-rcte-2": {
    options: [
      "To force the optimizer to materialize the anchor query with a B+ Tree index",
      "To allow the recursive member to reference the CTE inside a subquery",
      "To deduplicate already-visited rows so cycles do not cause infinite recursion",
      "To preserve duplicate edges so shortest-path weights accumulate correctly",
    ],
    correctOptionIndex: 2,
  },
  "qr-cvsq-1": {
    options: [
      "When the same complex aggregation is reused four times in one query",
      "When traversing hierarchical parent-child data of unknown depth",
      "When splitting a multi-stage ETL transformation into readable named steps",
      "For correlated row-by-row predicates (EXISTS, NOT EXISTS, per-row comparisons) inside WHERE",
    ],
    correctOptionIndex: 3,
  },
  "qr-cvsq-2": {
    options: [
      "Yes; CTEs are always persisted to disk with automatic primary-key indexes",
      "Yes; CTEs bypass the parser and run directly on the storage engine",
      "No; modern optimizers typically inline the CTE and produce the same execution plan",
      "No; CTEs are always slower because SQL forbids predicate pushdown into them in all engines",
    ],
    correctOptionIndex: 2,
  },
  "qr-cvtmp-1": {
    options: [
      "A single CTE, because CTEs persist across all statements in a stored procedure",
      "A Temporary Table, because it persists the intermediate result across multiple queries",
      "A recursive CTE, because working tables remain cached across subsequent queries",
      "A standard View, because views materialize rows automatically on first access",
    ],
    correctOptionIndex: 1,
  },
  "qr-cvtmp-2": {
    options: [
      "Temporary Table only",
      "CTE only",
      "Both CTE and Temporary Table",
      "Neither; indexes and statistics are only allowed on permanent base tables",
    ],
    correctOptionIndex: 0,
  },
  "qr-win-intro-1": {
    options: [
      "1 row",
      "0 rows, because OVER () requires a PARTITION BY clause",
      "1 row per distinct salary value",
      "12 rows",
    ],
    correctOptionIndex: 3,
  },
  "qr-win-intro-2": {
    options: [
      "WHERE, GROUP BY, and HAVING",
      "FROM, JOIN ON, and HAVING",
      "SELECT and ORDER BY (plus QUALIFY in some dialects)",
      "WHERE, JOIN ON, and ORDER BY",
    ],
    correctOptionIndex: 2,
  },
  "qr-over-1": {
    options: [
      "1, 2, 3, 4, 5 as a running count",
      "1 on every row because no PARTITION BY is given",
      "A single collapsed row containing 5",
      "5 on all 5 rows",
    ],
    correctOptionIndex: 3,
  },
  "qr-over-2": {
    options: [
      "After HAVING and before ORDER BY",
      "Before FROM, alongside the WITH clause",
      "Between WHERE and GROUP BY",
      "After ORDER BY and before LIMIT",
    ],
    correctOptionIndex: 0,
  },
  "qr-part-1": {
    options: [
      "NULL rows are silently excluded from the window result",
      "All NULL rows are grouped together into a single NULL partition",
      "Each NULL row is placed into its own separate single-row partition",
      "The query raises a runtime error unless COALESCE is used",
    ],
    correctOptionIndex: 1,
  },
  "qr-part-2": {
    options: [
      "NULL, because LAG never crosses partition boundaries",
      "The last transaction amount of acct_id = 1",
      "0, which is the default fallback for LAG",
      "The first transaction amount of acct_id = 2 itself",
    ],
    correctOptionIndex: 0,
  },
  "qr-wob-1": {
    options: [
      "150 on the first day = 2 row and 250 on the second",
      "200 on both rows, excluding day = 1",
      "150 on both rows, counting only the first tied peer",
      "250 on both rows, because the default RANGE frame includes peers",
    ],
    correctOptionIndex: 3,
  },
  "qr-wob-2": {
    options: [
      "Yes; any window ORDER BY automatically sorts the final query output",
      "No; an explicit outer ORDER BY is required to guarantee final row ordering",
      "Yes, unless a LIMIT clause is also present",
      "Only when PARTITION BY is omitted; with PARTITION BY it raises an error",
    ],
    correctOptionIndex: 1,
  },
  "qr-rn-1": {
    options: [
      "1, 1, 2",
      "1, 1, 3",
      "1, 2, 3",
      "0, 1, 2",
    ],
    correctOptionIndex: 2,
  },
  "qr-rn-2": {
    options: [
      "RANK(), because it guarantees no ties ever receive rank 1",
      "DENSE_RANK(), because it skips duplicate values inside each email group",
      "Any of the three, since all return identical values when filtering = 1",
      "ROW_NUMBER(), because it assigns exactly one row = 1 per partition",
    ],
    correctOptionIndex: 3,
  },
  "qr-rank-1": {
    options: [
      "1, 1, 1, 2",
      "1, 1, 1, 4",
      "1, 2, 3, 4",
      "1, 1, 1, 3",
    ],
    correctOptionIndex: 1,
  },
  "qr-rank-2": {
    options: [
      "If two rows tie at rank 1, the next distinct salary gets rank 3, so RANK() = 2 returns 0 rows",
      "RANK() sorts ascending by default and ignores DESC inside OVER ()",
      "RANK() is only valid with PARTITION BY and fails on whole tables",
      "RANK() assigns 1, 1, 2 on ties, so it accidentally includes the third-highest salary",
    ],
    correctOptionIndex: 0,
  },
  "qr-dr-1": {
    options: [
      "1, 1, 1, 4",
      "1, 2, 3, 4",
      "1, 1, 1, 2",
      "1, 1, 1, 3",
    ],
    correctOptionIndex: 2,
  },
  "qr-dr-2": {
    options: [
      "RANK()",
      "ROW_NUMBER()",
      "NTILE()",
      "DENSE_RANK()",
    ],
    correctOptionIndex: 3,
  },
  "qr-ntile-1": {
    options: [
      "2, 2, 3, 3",
      "3, 3, 2, 2",
      "3, 3, 3, 1",
      "4, 2, 2, 2",
    ],
    correctOptionIndex: 1,
  },
  "qr-ntile-2": {
    options: [
      "No; equal ORDER BY values are always placed as peers in the same bucket",
      "No; NTILE raises a runtime error when tied values cross a boundary",
      "Yes, but only when NULL values exist in the ORDER BY column",
      "Yes; NTILE splits strictly by row count, so identical scores can land in different buckets",
    ],
    correctOptionIndex: 3,
  },
  "qr-lag-1": {
    options: [
      "-1, -1, 10",
      "NULL, -1, 10",
      "-1, 10, 20",
      "30, -1, -1",
    ],
    correctOptionIndex: 0,
  },
  "qr-lag-2": {
    options: [
      "Row 2 returns 0 because the default argument replaces any NULL value",
      "Row 2 skips Row 1 and returns the value from Row 0 or raises an error",
      "Row 2 returns NULL, because the default only applies when the offset row does not exist",
      "Row 2 raises a type-mismatch error comparing NULL and 0",
    ],
    correctOptionIndex: 2,
  },
  "qr-lead-1": {
    options: [
      "0, 10, 20",
      "20, 30, 0",
      "20, 30, NULL",
      "10, 20, 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-lead-2": {
    options: [
      "LEAD(page) OVER (PARTITION BY user_id ORDER BY visited_at)",
      "LAG(page) OVER (PARTITION BY user_id ORDER BY visited_at)",
      "LAST_VALUE(page) OVER (PARTITION BY user_id ORDER BY visited_at)",
      "LEAD(page) OVER (ORDER BY visited_at)",
    ],
    correctOptionIndex: 0,
  },
  "qr-fv-1": {
    options: [
      "FIRST_VALUE ignores NULL values by default, whereas MAX includes them",
      "FIRST_VALUE reduces the result to one row per department without GROUP BY",
      "FIRST_VALUE returns another column (like name) from the top-ranked row, not just the max value",
      "MAX cannot be used with OVER (PARTITION BY ...) in standard SQL",
    ],
    correctOptionIndex: 2,
  },
  "qr-fv-2": {
    options: [
      "Because FIRST_VALUE ignores window frame clauses completely, just like LAG",
      "Because FIRST_VALUE defaults to ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING",
      "Because SQL automatically rewrites FIRST_VALUE to MIN before execution",
      "Because the default frame (RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) starts at the partition's first row",
    ],
    correctOptionIndex: 3,
  },
  "qr-lv-1": {
    options: [
      "30, 30, 30",
      "10, 20, 30",
      "10, 10, 10",
      "20, 30, NULL",
    ],
    correctOptionIndex: 1,
  },
  "qr-lv-2": {
    options: [
      "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
      "ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING",
      "RANGE BETWEEN CURRENT ROW AND 1 FOLLOWING",
      "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING",
    ],
    correctOptionIndex: 3,
  },
  "qr-rt-1": {
    options: [
      "Window SUM scans the sorted stream in O(N), whereas the inequality self-join takes O(N²)",
      "Window SUM skips sorting entirely by hashing each date into a single bucket",
      "The self-join always requires a full disk backup before computing SUM",
      "Window SUM evaluates in O(log N) via B+ Tree leaf skips, whereas the self-join takes O(N)",
    ],
    correctOptionIndex: 0,
  },
  "qr-rt-2": {
    options: [
      "100",
      "200",
      "300",
      "150",
    ],
    correctOptionIndex: 2,
  },
  "qr-ma-1": {
    options: [
      "ROWS BETWEEN 5 PRECEDING AND CURRENT ROW",
      "ROWS BETWEEN 4 PRECEDING AND CURRENT ROW",
      "ROWS BETWEEN 2 PRECEDING AND 2 FOLLOWING",
      "ROWS BETWEEN 5 PRECEDING AND 1 PRECEDING",
    ],
    correctOptionIndex: 1,
  },
  "qr-ma-2": {
    options: [
      "15, computed as (10 + 20) / 2",
      "10, because 2 preceding rows do not exist yet",
      "20, because the window shrinks to CURRENT ROW on partial boundaries",
      "NULL, until 3 full rows are available",
    ],
    correctOptionIndex: 0,
  },
  "qr-wf-1": {
    options: [
      "ROWS BETWEEN 1 FOLLOWING AND 2 FOLLOWING is illegal",
      "Both are illegal because FOLLOWING cannot appear as the frame start bound",
      "ROWS BETWEEN 2 FOLLOWING AND 1 FOLLOWING is illegal",
      "Both are legal and simply scan the rows in reverse order",
    ],
    correctOptionIndex: 2,
  },
  "qr-wf-2": {
    options: [
      "Yes; LAG returns NULL when the offset falls outside the declared frame",
      "Yes; the database throws a syntax error because frame clauses require aggregate functions",
      "Only when the partition contains fewer than three rows",
      "No; LAG and LEAD ignore window frame clauses completely",
    ],
    correctOptionIndex: 3,
  },
  "qr-rvr-1": {
    options: [
      "1",
      "2",
      "0",
      "NULL",
    ],
    correctOptionIndex: 1,
  },
  "qr-rvr-2": {
    options: [
      "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW, because ROWS counts missing calendar days",
      "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW, because RANGE forbids INTERVAL bounds",
      "Either one; both produce identical sums when dates have gaps",
      "RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW",
    ],
    correctOptionIndex: 3,
  },
  "qr-vintro-1": {
    options: [
      "No; only the view's query definition is saved in the system catalog",
      "Yes; it writes a read-only copy of all rows into a hidden heap table",
      "Yes, but only for rows matching the view's WHERE clause",
      "Only if the view selects from more than one base table",
    ],
    correctOptionIndex: 0,
  },
  "qr-vintro-2": {
    options: [
      "The Internal (Physical) Level",
      "The Conceptual Level (global schema definition)",
      "The External Level (supporting logical data independence)",
      "The Storage Engine Page Level",
    ],
    correctOptionIndex: 2,
  },
  "qr-cview-1": {
    options: [
      "The row updates silently and disappears from v_active",
      "The database rejects the UPDATE with a CHECK OPTION violation error",
      "The row is deleted from the underlying base table",
      "The database keeps is_active = TRUE and returns UPDATE 1",
    ],
    correctOptionIndex: 1,
  },
  "qr-cview-2": {
    options: [
      "It automatically materializes and indexes the view rows on disk",
      "It allows adding a GROUP BY while keeping the view updatable",
      "It skips SQL syntax validation until the view is first queried",
      "It preserves existing GRANT permissions and compatible dependent objects",
    ],
    correctOptionIndex: 3,
  },
  "qr-uview-1": {
    options: [
      "Yes; it deletes every employee in departments with avg_sal < 50000",
      "No; views with GROUP BY and aggregates are non-updatable and raise an error",
      "Yes; it deletes only the aggregated row from the view definition",
      "No; it fails unless the base table has an ON DELETE CASCADE key",
    ],
    correctOptionIndex: 1,
  },
  "qr-uview-2": {
    options: [
      "When an omitted base-table column is NOT NULL and has no DEFAULT value",
      "Whenever the view includes a WHERE clause filter",
      "Whenever the view omits the table's secondary index column",
      "Whenever a user runs INSERT without specifying column aliases in CREATE VIEW",
    ],
    correctOptionIndex: 0,
  },
  "qr-dview-1": {
    options: [
      "Only the rows visible through v_sales are deleted from Sales",
      "The Sales table is dropped if no other view references it",
      "Nothing; the Sales table and all its rows remain completely untouched",
      "The Sales table becomes read-only until recreated",
    ],
    correctOptionIndex: 2,
  },
  "qr-dview-2": {
    options: [
      "RESTRICT drops only v1 leaving v2 valid; CASCADE drops the base tables too",
      "RESTRICT hides v1 temporarily; CASCADE permanently deletes its catalog entry",
      "Both drop v1 and v2, but RESTRICT prompts for confirmation first",
      "RESTRICT fails with a dependency error; CASCADE drops both v1 and v2",
    ],
    correctOptionIndex: 3,
  },
  "qr-scv-1": {
    options: [
      "A Complex (non-updatable) View, because it uses DISTINCT",
      "A Simple (updatable) View, because it references only one table",
      "A Materialized View, because DISTINCT always persists rows",
      "A Temporary View, because DISTINCT sorts rows in memory",
    ],
    correctOptionIndex: 0,
  },
  "qr-scv-2": {
    options: [
      "Adding WITH CHECK OPTION to the view definition",
      "An AFTER INSERT trigger attached to the view",
      "An INSTEAD OF INSERT trigger attached to the view",
      "Converting the query to use UNION ALL instead of JOIN",
    ],
    correctOptionIndex: 2,
  },
  "qr-mv-1": {
    options: [
      "Immediately in a Materialized View, but not in a standard View until refreshed",
      "Immediately in a standard View, but not in a Materialized View until it is refreshed",
      "Immediately in both a standard View and a Materialized View",
      "In neither until ANALYZE Orders is executed",
    ],
    correctOptionIndex: 1,
  },
  "qr-mv-2": {
    options: [
      "A primary key constraint on every joined base table",
      "A BEFORE REFRESH trigger defined on the materialized view",
      "At least one WITH CHECK OPTION clause on the view",
      "A UNIQUE index on the materialized view",
    ],
    correctOptionIndex: 3,
  },
  "qr-vvt-1": {
    options: [
      "The Base Table (or a live Standard View), to avoid stale balance reads",
      "A Materialized View refreshed hourly, to minimize disk I/O",
      "A cached Materialized View without indexes, for faster reads",
      "Either one, since Materialized Views always read committed rows live",
    ],
    correctOptionIndex: 0,
  },
  "qr-vvt-2": {
    options: [
      "Base Table and Standard View",
      "Standard View and Materialized View",
      "Base Table and Materialized View",
      "Base Table only",
    ],
    correctOptionIndex: 2,
  },
  "qr-spintro-1": {
    options: [
      "Automatic horizontal sharding across nodes and lock-free dirty reads",
      "Fewer network round-trips (multiple ops in one CALL) and encapsulated EXECUTE-only permissions",
      "Zero disk storage for tables and automatic elimination of all indexes",
      "Client-side query execution and bypass of all foreign-key constraints",
    ],
    correctOptionIndex: 1,
  },
  "qr-spintro-2": {
    options: [
      "Stored procedures cannot execute inside ACID transactions",
      "Stored procedures force extra network round-trips for every SQL statement",
      "Stored procedures can only perform SELECT queries and never DML",
      "Vendor lock-in across dialects, harder version control/testing, and database CPU scaling bottlenecks",
    ],
    correctOptionIndex: 3,
  },
  "qr-spc-1": {
    options: [
      "A syntax error occurs right after SELECT 1; because the client splits on ';'",
      "It creates the procedure and runs SELECT 1 immediately",
      "It creates two separate procedures automatically",
      "It succeeds silently but ignores SELECT 2",
    ],
    correctOptionIndex: 0,
  },
  "qr-spc-2": {
    options: [
      "At the end of the body right after EXCEPTION",
      "In the DECLARE section immediately preceding BEGIN",
      "Inside the RETURNS clause before the parameter list",
      "Only globally at the schema level with CREATE VARIABLE",
    ],
    correctOptionIndex: 1,
  },
  "qr-spp-1": {
    options: [
      "Because SQL requires all procedure parameters to start with p_ or throws a syntax error",
      "Because prefixed parameters automatically create covering indexes on matching columns",
      "To avoid shadowing where WHERE dept = dept matches column = column or parameter = parameter",
      "To allow the procedure to be called inside a SELECT WHERE clause",
    ],
    correctOptionIndex: 2,
  },
  "qr-spp-2": {
    options: [
      "Yes; all stored procedures sanitize concatenated strings automatically",
      "Yes, as long as p_tbl is declared as VARCHAR instead of TEXT",
      "No, only because DELETE statements cannot run inside EXECUTE",
      "No; dynamic string concatenation re-introduces SQL injection even inside a stored procedure",
    ],
    correctOptionIndex: 3,
  },
  "qr-mode-1": {
    options: [
      "NULL",
      "50",
      "0",
      "The previous value returned by the last call",
    ],
    correctOptionIndex: 0,
  },
  "qr-mode-2": {
    options: [
      "OUT",
      "IN",
      "INOUT",
      "RETURN",
    ],
    correctOptionIndex: 2,
  },
  "qr-cond-1": {
    options: [
      "The IF v_age < 18 branch, because NULL sorts before 18",
      "The ELSE branch, because comparisons with NULL evaluate to UNKNOWN",
      "The ELSIF v_age >= 18 branch, because NULL is treated as non-negative",
      "None; the engine raises a NULL_CONDITION exception",
    ],
    correctOptionIndex: 1,
  },
  "qr-cond-2": {
    options: [
      "Query CASE returns a value and ends with END; procedural CASE runs statements and ends with END CASE;",
      "Query CASE allows ELSE; procedural CASE forbids ELSE",
      "Procedural CASE can only test boolean literals, never variables",
      "Query CASE ends with END CASE; procedural CASE ends with END",
    ],
    correctOptionIndex: 0,
  },
  "qr-loop-1": {
    options: [
      "4 times (i = 1, 2, 3, 4)",
      "4 times (i = 2, 3, 4, 5)",
      "6 times (i = 0, 1, 2, 3, 4, 5)",
      "5 times (i = 1, 2, 3, 4, 5)",
    ],
    correctOptionIndex: 3,
  },
  "qr-loop-2": {
    options: [
      "Because SQL DELETE statements cannot affect more than 10,000 rows at once",
      "To ensure triggers do not fire during batched deletes",
      "To limit lock duration, avoid exhausting undo/WAL space, and prevent blocking concurrent traffic",
      "Because WHILE loops skip B+ Tree index maintenance on deleted rows",
    ],
    correctOptionIndex: 2,
  },
  "qr-exc-1": {
    options: [
      "EXCEPTION blocks cannot catch unique_violation errors inside PL/pgSQL loops",
      "Each EXCEPTION block opens a costly subtransaction/savepoint, whereas ON CONFLICT avoids that overhead",
      "ON CONFLICT skips checking unique indexes entirely for faster inserts",
      "EXCEPTION blocks permanently disable WAL logging for the rest of the session",
    ],
    correctOptionIndex: 1,
  },
  "qr-exc-2": {
    options: [
      "The entire outer transaction rolls back automatically",
      "The earlier UPDATE is undone unless the handler executes COMMIT",
      "Both the earlier UPDATE and the failing block stay partially committed",
      "The earlier UPDATE remains intact; only work inside the failing BEGIN ... EXCEPTION block rolls back",
    ],
    correctOptionIndex: 3,
  },
  "qr-call-1": {
    options: [
      "No; stored procedures are invoked with CALL (or EXEC in SQL Server), not SELECT",
      "Yes, in every RDBMS as long as the procedure has no OUT parameters",
      "Yes, provided it appears inside a FROM clause rather than the SELECT list",
      "No; stored procedures can only be triggered by DML events, never invoked directly",
    ],
    correctOptionIndex: 0,
  },
  "qr-call-2": {
    options: [
      "Both commits succeed silently as nested transactions",
      "The inner COMMIT ends the outer transaction and the final COMMIT is silently ignored",
      "A runtime error (invalid_transaction_termination) because COMMIT cannot run inside an active outer transaction block",
      "The procedure automatically converts COMMIT into a SAVEPOINT",
    ],
    correctOptionIndex: 2,
  },
  "qr-pvf-1": {
    options: [
      "A Stored Procedure",
      "A Function",
      "Both a Stored Procedure and a Function",
      "Neither; user-defined routines are forbidden in WHERE clauses",
    ],
    correctOptionIndex: 1,
  },
  "qr-pvf-2": {
    options: [
      "Yes, as long as it is marked IMMUTABLE",
      "Yes, but only ROLLBACK is allowed, never COMMIT",
      "Only when called from inside a WHERE clause",
      "No; transaction control statements are prohibited inside functions across major RDBMS engines",
    ],
    correctOptionIndex: 3,
  },
  "qr-trgi-1": {
    options: [
      "Event, Condition, and Action",
      "Execution, Concurrency, and Atomicity",
      "Entity, Constraint, and Attribute",
      "Error, Commit, and Audit",
    ],
    correctOptionIndex: 0,
  },
  "qr-trgi-2": {
    options: [
      "The row stays inserted because AFTER triggers run after COMMIT",
      "The row is moved to a quarantine table automatically",
      "The inserted row is rolled back because the trigger runs inside the same transaction",
      "The exception is logged as a warning and the insert completes normally",
    ],
    correctOptionIndex: 2,
  },
  "qr-tbef-1": {
    options: [
      "An AFTER UPDATE trigger",
      "A BEFORE UPDATE trigger",
      "Either one; both persist changes to NEW identically",
      "An INSTEAD OF UPDATE trigger on the base table",
    ],
    correctOptionIndex: 1,
  },
  "qr-tbef-2": {
    options: [
      "Because BEFORE triggers run in a separate auto-committed transaction that cannot roll back",
      "Because BEFORE triggers cannot execute INSERT statements on other tables",
      "Because OLD values are unavailable inside all BEFORE triggers",
      "Because a later BEFORE trigger or constraint can still mutate NEW or fail, risking stale or wasted audit writes",
    ],
    correctOptionIndex: 3,
  },
  "qr-taft-1": {
    options: [
      "BEFORE INSERT, because AFTER INSERT cannot read NEW.oid",
      "BEFORE INSERT, because child rows must exist before the parent row",
      "AFTER INSERT, because the row and its generated key are finalized and inserted",
      "Either one, since triggers run outside foreign-key checks",
    ],
    correctOptionIndex: 2,
  },
  "qr-taft-2": {
    options: [
      "No; the row write has already occurred before the AFTER trigger runs",
      "Yes; modifying NEW in an AFTER trigger automatically re-runs the UPDATE",
      "Yes, as long as the trigger is declared FOR EACH STATEMENT",
      "No, only because AFTER triggers forbid referencing NEW columns",
    ],
    correctOptionIndex: 0,
  },
  "qr-inst-1": {
    options: [
      "BEFORE trigger",
      "INSTEAD OF trigger",
      "AFTER trigger",
      "FOR EACH STATEMENT trigger on the base tables",
    ],
    correctOptionIndex: 1,
  },
  "qr-inst-2": {
    options: [
      "Yes; it runs immediately after the trigger returns OLD",
      "Yes, unless the trigger explicitly raises an exception",
      "Only when the target is a materialized view",
      "No; INSTEAD OF completely replaces the triggering DML operation",
    ],
    correctOptionIndex: 3,
  },
  "qr-tins-1": {
    options: [
      "Only NEW (OLD is NULL/unavailable)",
      "Only OLD (NEW is NULL)",
      "Both OLD and NEW, initialized with identical values",
      "Neither OLD nor NEW until the transaction commits",
    ],
    correctOptionIndex: 0,
  },
  "qr-tins-2": {
    options: [
      "deleted holds the new rows, while inserted holds the previous rows",
      "NEW and OLD tables are created in tempdb automatically",
      "inserted holds the new rows (like NEW), while deleted is empty",
      "after_image holds new rows, while before_image is NULL",
    ],
    correctOptionIndex: 2,
  },
  "qr-tupd-1": {
    options: [
      "An INSERT trigger",
      "An UPDATE trigger",
      "A DELETE trigger",
      "A TRUNCATE trigger",
    ],
    correctOptionIndex: 1,
  },
  "qr-tupd-2": {
    options: [
      "Because <> is invalid syntax inside PostgreSQL trigger WHEN clauses",
      "Because IS DISTINCT FROM uses hash lookups while <> forces a table scan",
      "Because <> compares strings case-insensitively inside row-level triggers",
      "Because NULL <> value yields UNKNOWN (skipping it), whereas IS DISTINCT FROM yields TRUE",
    ],
    correctOptionIndex: 3,
  },
  "qr-tdel-1": {
    options: [
      "No; TRUNCATE does not fire FOR EACH ROW DELETE triggers",
      "Yes, once per row removed from Employees",
      "Yes, once total as a single statement-level fire",
      "No; only BEFORE DELETE row triggers fire on TRUNCATE",
    ],
    correctOptionIndex: 0,
  },
  "qr-tdel-2": {
    options: [
      "DELETE 1 — the row is deleted normally",
      "A runtime error is thrown because RETURN NEW is illegal in DELETE triggers",
      "DELETE 0 — the row is silently skipped because NEW is NULL on DELETE",
      "All rows in Orders are deleted because the filter is bypassed",
    ],
    correctOptionIndex: 2,
  },
  "qr-rvs-1": {
    options: [
      "Row trigger fires 0 times; Statement trigger fires 0 times",
      "Row trigger fires 0 times; Statement trigger fires 1 time",
      "Row trigger fires 1 time; Statement trigger fires 1 time",
      "Row trigger fires 1 time; Statement trigger fires 0 times",
    ],
    correctOptionIndex: 1,
  },
  "qr-rvs-2": {
    options: [
      "FOR EACH STATEMENT",
      "FOR EACH TABLE",
      "FOR EACH TRANSACTION",
      "FOR EACH ROW",
    ],
    correctOptionIndex: 3,
  },
  "qr-tord-1": {
    options: [
      "trg_clean, because same-timing triggers fire in alphabetical order by name",
      "trg_validate, because it was named with a validation prefix",
      "Whichever trigger was executed first via CREATE TRIGGER",
      "Both execute concurrently in parallel threads",
    ],
    correctOptionIndex: 0,
  },
  "qr-tord-2": {
    options: [
      "The original email, because triggers always receive immutable snapshots",
      "NULL, until the row is written to disk",
      "The cleaned email returned by trg_clean",
      "Whichever email is shorter lexicographically",
    ],
    correctOptionIndex: 2,
  },
  "qr-trec-1": {
    options: [
      "PostgreSQL stops automatically after 1 level; MySQL recurses infinitely",
      "PostgreSQL recurses until stack overflow; MySQL immediately rejects updating the triggering table",
      "Both engines silently convert the update into a BEFORE UPDATE assignment",
      "Both engines run the trigger once and ignore recursive DML by default",
    ],
    correctOptionIndex: 1,
  },
  "qr-trec-2": {
    options: [
      "pg_current_trigger_level() = 0",
      "pg_backend_pid() = 1",
      "pg_is_nested_trigger() = FALSE",
      "pg_trigger_depth() = 0",
    ],
    correctOptionIndex: 3,
  },
  "qr-tvp-1": {
    options: [
      "Accept IN/OUT/INOUT runtime parameters via CALL, and execute COMMIT/ROLLBACK",
      "Read NEW/OLD row images directly, and fire automatically on INSERT",
      "Modify rows in another table, and raise exceptions to abort DML",
      "Reference sequences, and run inside the database engine",
    ],
    correctOptionIndex: 0,
  },
  "qr-tvp-2": {
    options: [
      "A Stored Procedure, because admins cannot bypass CALL statements",
      "A Trigger (AFTER INSERT/UPDATE/DELETE), because it fires regardless of how the table is modified",
      "A standard View with WITH CHECK OPTION",
      "A CTE attached to the application's login script",
    ],
    correctOptionIndex: 1,
  },
};
