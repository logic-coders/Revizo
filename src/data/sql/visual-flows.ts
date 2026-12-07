import { SystemFlowDiagram } from "@/types";

export const sqlVisualFlows: Record<string, SystemFlowDiagram> = {
  "sql-exec-order": {
    title: "Logical SQL Query Processing Order (Written vs Executed)",
    subtitle: "Why SELECT aliases fail inside WHERE yet work cleanly inside ORDER BY",
    steps: [
      { step: 1, title: "1. FROM & JOINs (+ ON Filters)", desc: "Identifies base tables and produces combined working row set", icon: "🧱" },
      { step: 2, title: "2. WHERE (Row-Level Filter)", desc: "Filters raw rows BEFORE grouping (cannot reference `SELECT` aliases or aggregates!)", icon: "🔍", highlight: true },
      { step: 3, title: "3. GROUP BY & HAVING", desc: "Buckets rows into aggregates, then filters groups via `HAVING`", icon: "📊" },
      { step: 4, title: "4. Window Functions -> SELECT -> DISTINCT -> ORDER BY -> LIMIT", desc: "Evaluates `OVER()`, computes projections/aliases, sorts, and slices final output", icon: "🎯" }
    ]
  },
  "sql-where-vs-having": {
    title: "Filter Timing: `WHERE` (Pre-Aggregation) vs `HAVING` (Post-Aggregation)",
    subtitle: "Why pushing non-aggregate predicates into WHERE speeds up GROUP BY 10x",
    steps: [
      { step: 1, title: "WHERE Filters Individual Rows Early", desc: "Drops irrelevant rows BEFORE sorting/hashing into groups (can use B-Tree indexes!)", icon: "⚡", highlight: true },
      { step: 2, title: "GROUP BY Computes Aggregates", desc: "Runs `SUM`/`COUNT`/`AVG` across surviving rows only", icon: "🧮" },
      { step: 3, title: "HAVING Filters Final Aggregated Groups", desc: "Applies `HAVING COUNT(*) > 5` on completed buckets", icon: "🚦" }
    ]
  },
  "sql-joins-matrix": {
    title: "SQL Joins Set Intersection Decision Flow",
    subtitle: "Choosing INNER, LEFT, RIGHT, FULL OUTER, and ANTI-JOIN cleanly",
    steps: [
      { step: 1, title: "Match Left & Right Rows on Join Key", desc: "Compares `L.key = R.key` (remember `NULL = NULL` is UNKNOWN, never matches!)", icon: "🔗" }
    ],
    branches: {
      condition: "Unmatched Row Handling",
      options: [
        { label: "Matched Only (INNER)", color: "blue", steps: [{ step: "INNER", title: "Intersection Only", desc: "Drops unmatched rows from both sides", icon: "✂️" }] },
        { label: "Keep All Left (LEFT JOIN)", color: "green", steps: [{ step: "LEFT", title: "Left + NULL-Padded Right", desc: "Retains all Left rows; `WHERE R.id IS NULL` yields Anti-Join!", icon: "⬅️" }] },
        { label: "Keep Both Unmatched (FULL)", color: "amber", steps: [{ step: "FULL", title: "Union With NULL Padding", desc: "Retains unmatched records on BOTH sides cleanly", icon: "↔️" }] }
      ]
    }
  },
  "sql-physical-join-algorithms": {
    title: "Database Optimizer Physical Join Selection",
    subtitle: "Nested Loop vs Hash Join vs Sort-Merge Join",
    steps: [
      { step: 1, title: "Planner Checks Table Sizes, Indexes & Sort Order", desc: "Inspects `pg_statistic` cardinality estimates", icon: "🧠" }
    ],
    branches: {
      condition: "Planner Choice Based on Cost",
      options: [
        { label: "Tiny Outer + Indexed Inner", color: "green", steps: [{ step: "NLJ", title: "Nested Loop Join", desc: "O(N * log M) index lookups — instant for paginated OLTP queries!", icon: "🔁" }] },
        { label: "Large Unsorted Equality Join", color: "blue", steps: [{ step: "HASH", title: "Hash Join (`work_mem`)", desc: "Builds hash table on smaller side, streams larger table in O(N + M)", icon: "⚡" }] },
        { label: "Pre-Sorted B-Tree Inputs", color: "amber", steps: [{ step: "MERGE", title: "Sort-Merge Join", desc: "Two-pointer linear merge across pre-ordered streams", icon: "🔀" }] }
      ]
    }
  },
  "sql-acid-isolation-levels": {
    title: "MVCC Snapshot Visibility & Isolation Anomaly Prevention",
    subtitle: "How Readers Never Block Writers under Read Committed vs Repeatable Read",
    steps: [
      { step: 1, title: "Transaction Begins With `txid` Snapshot", desc: "Postgres tags row versions with `(xmin, xmax)` birth/death transaction IDs", icon: "📸" },
      { step: 2, title: "READ COMMITTED vs REPEATABLE READ", desc: "RC takes a fresh snapshot per SQL statement; RR locks 1 snapshot for the whole TX!", icon: "🔒", highlight: true },
      { step: 3, title: "SERIALIZABLE (SSI Predicate Locks)", desc: "Aborts concurrent write-skew cycles with `40001` retryable error cleanly", icon: "🛡️" }
    ]
  },
  "sql-select-skip-locked-queues": {
    title: "Worker Queue Lock Contention vs `FOR UPDATE SKIP LOCKED`",
    subtitle: "Scaling concurrent SQL job pollers without serial blocking",
    steps: [
      { step: 1, title: "Worker Scans Pending Job Index", desc: "`SELECT * FROM jobs WHERE status='PENDING' ORDER BY run_at LIMIT 10`", icon: "🔍" },
      { step: 2, title: "FOR UPDATE SKIP LOCKED", desc: "Skips rows currently locked by Worker A instead of freezing Worker B/C!", icon: "⚡", highlight: true },
      { step: 3, title: "Claim & Commit Atomically", desc: "Updates status to `PROCESSING` cleanly within the transaction", icon: "✅" }
    ]
  },
  "sql-composite-index-leftmost-prefix": {
    title: "Composite B+ Tree Index Seek vs Full Scan (Leftmost Prefix Rule)",
    subtitle: "Evaluating `INDEX (tenant_id, status, created_at)`",
    steps: [
      { step: 1, title: "Query Includes Leftmost Column (`tenant_id = 42`)", desc: "B+ Tree descends directly in 3–4 page hops (`O(log N) Index Seek`)", icon: "🎯", highlight: true },
      { step: 2, title: "Narrows by Next Equality (`status = 'PAID'`)", desc: "Uses sorted sub-tree cleanly before handling Range (`created_at >= ...`)", icon: "📉" },
      { step: 3, title: "Missing Leftmost Column -> Scan Penalty", desc: "Filtering `status` alone without `tenant_id` bypasses B+ Tree seek!", icon: "⚠️" }
    ]
  },
  "sql-phase2-3": {
    title: "PostgreSQL Declarative Range Partition Pruning & `DROP` Archival",
    subtitle: "Skipping 90% of disk indexes on time-bounded queries",
    steps: [
      { step: 1, title: "Query Planner Reads `WHERE created_at >= '2026-12-01'`", desc: "Inspects child partition bounds upfront during planning", icon: "🔍" },
      { step: 2, title: "Partition Pruning Drops Irrelevant Months", desc: "Scans ONLY `audit_events_2026_12` — 11 other partitions never even opened!", icon: "⚡", highlight: true },
      { step: 3, title: "Instant Retention Archival", desc: "`DROP TABLE audit_events_2026_08` reclaims 200GB in ms without VACUUM/WAL bloat", icon: "🗑️" }
    ]
  },
  "sql-phase2-4": {
    title: "Partial Indexes & Parameterized Query Safety Flow",
    subtitle: "Shrinking index footprint by excluding 95% historical/deleted rows",
    steps: [
      { step: 1, title: "Define Filtered Partial Predicate (`WHERE deleted_at IS NULL`)", desc: "B+ Tree skips tombstoned/completed rows completely (`tiny RAM footprint`)", icon: "📐" },
      { step: 2, title: "Bind Literal Values via PreparedStatement (`$1`)", desc: "Separates SQL AST grammar from untrusted values + allowlists dynamic `ORDER BY`!", icon: "🛡️", highlight: true }
    ]
  },
  "sql-phase2-5": {
    title: "Islands & Gaps Consecutive Streak Algorithm (`date - ROW_NUMBER()`)",
    subtitle: "Grouping unbroken date runs purely in relational SQL",
    steps: [
      { step: 1, title: "Deduplicate `(user_id, activity_date)` Distinct Days", desc: "Prevents multiple same-day logins from incrementing `ROW_NUMBER` falsely", icon: "🧹" },
      { step: 2, title: "Compute Constant Streak Anchor: `dt - ROW_NUMBER()`", desc: "Consecutive dates `[Dec 1, 2, 3]` - `[1, 2, 3]` all collapse to identical `Nov 30`!", icon: "🧮", highlight: true },
      { step: 3, title: "GROUP BY `(user_id, streak_anchor)`", desc: "Extracts exact `MIN(dt)`, `MAX(dt)`, and `COUNT(*)` streak length cleanly!", icon: "📊" }
    ]
  }
};
