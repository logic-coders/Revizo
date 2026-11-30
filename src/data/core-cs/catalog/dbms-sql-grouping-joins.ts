import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_SQL_GROUPING_JOINS_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-sql-grouping",
    title: "SQL Aggregation & Grouping",
    moduleId: "dbms-mod-sql-core",
    moduleTitle: "Module 5 · SQL Core & Grouping",
    summary:
      "Multi-row summary functions (COUNT, SUM, AVG, MIN, MAX), grouping buckets with GROUP BY, post-aggregation filtering with HAVING, multi-column and joined grouping, and CASE WHEN conditional aggregation.",
    concepts: [
      {
        id: "dbms-sql-aggregates",
        title: "Aggregate Functions (COUNT, SUM, AVG, MIN, MAX)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Aggregation Basics",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**SQL Aggregate Functions** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) collapse a multiset of rows into a single summary scalar—ignoring `NULL` values in column inputs, except **`COUNT(*)`** which counts every row.",
        whyItExists:
          "Reporting dashboards and KPIs require server-side totals, averages, and extrema computed in a single streaming pass rather than shipping millions of raw rows to application code.",
        howItWorks:
          "1. **`COUNT(*)`**: Counts all rows in the group/table, including rows that are all `NULL`.\n2. **`COUNT(col)` / `COUNT(DISTINCT col)`**: Counts non-null (or unique non-null) values in `col`.\n3. **`SUM(col)` / `AVG(col)`**: Sums or averages **non-null** numbers (`AVG = SUM(col) / COUNT(col)`, NOT `/ COUNT(*)`!).\n4. **`MIN(col)` / `MAX(col)`**: Works on numbers, strings, and dates (ignoring `NULL`s).\n5. **Empty-Set Rule**: On 0 rows (without `GROUP BY`), `COUNT` returns **`0`**, whereas `SUM`, `AVG`, `MIN`, `MAX` return **`NULL`**!",
        keyDetails: [
          "Crucial denominator distinction: `AVG(bonus)` over `[100, 200, NULL]` is `(100+200)/2 = 150`, NOT `300/3 = 100` (use `AVG(COALESCE(bonus, 0))` if missing means zero).",
          "On an empty table (`0` rows), `SELECT COUNT(*) FROM t` returns `1` row containing `0`, whereas `SELECT SUM(sal) FROM t` returns `1` row containing `NULL`.",
          "Aggregate functions **cannot be nested** directly (`MAX(AVG(sal))` is invalid — compute `AVG` in a CTE/subquery first)."
        ],
        workedExample: {
          title: "Evaluating Aggregates with `NULL`s Present",
          scenario:
            "Table `bonuses` has 4 rows: `(1, 1000)`, `(2, 2000)`, `(3, 2000)`, `(4, NULL)`. Compute `COUNT(*)`, `COUNT(amt)`, `COUNT(DISTINCT amt)`, `SUM(amt)`, and `AVG(amt)`.",
          expectedOutcome:
            "`COUNT(*) = 4`, `COUNT(amt) = 3`, `COUNT(DISTINCT amt) = 2`, `SUM(amt) = 5000`, `AVG(amt) = 5000 / 3 = 1666.67`."
        },
        visual: {
          title: "Aggregate Reduction Across Non-Null vs NULL Rows",
          caption: "Only COUNT(*) includes Row 4 (NULL); all column aggregates skip NULL before reducing.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Table: bonuses (4 rows, 1 NULL)",
            beforeHeaders: ["emp_id", "amt"],
            beforeRows: [
              ["1", "1000"],
              ["2", "2000"],
              ["3", "2000 (Dup)"],
              ["4", "NULL (Ignored by col aggs!)"]
            ],
            afterTitle: "Single-Row Aggregate Summary",
            afterTables: [
              {
                name: "Computed Aggregates",
                headers: ["COUNT(*)", "COUNT(amt)", "COUNT(DISTINCT amt)", "SUM(amt)", "AVG(amt)"],
                rows: [["4", "3", "2", "5000", "1666.67"]]
              }
            ]
          },
          components: [
            { label: "COUNT(*) vs COUNT(amt)", desc: "4 total tuples vs 3 non-null `amt` values." },
            { label: "AVG Denominator", desc: "Divides `SUM(5000)` by `COUNT(amt) = 3`, never `COUNT(*) = 4`." }
          ],
          walkthroughSteps: [
            "**Step 1**: `COUNT(*)` counts all 4 rows regardless of `NULL`.",
            "**Step 2**: `COUNT(amt)`, `SUM`, and `AVG` drop Row 4 (`NULL`), processing `[1000, 2000, 2000]`.",
            "**Step 3**: `COUNT(DISTINCT amt)` deduplicates `[1000, 2000]` $\\to$ `2`; `AVG` divides `5000 / 3 = 1666.67`."
          ]
        },
        examples: [
          {
            title: "Avoiding the `AVG` NULL Trap & Nested Aggregate Error",
            description: "Explicit zero-coercion when NULL means zero.",
            language: "sql",
            code: `SELECT
  COUNT(*) AS total_staff,
  COUNT(bonus) AS bonus_recipients,
  AVG(bonus) AS avg_among_recipients,
  AVG(COALESCE(bonus, 0)) AS avg_across_all_staff
FROM employees;`,
            output: `total_staff=4 | bonus_recipients=3 | avg_among_recipients=1666.67 | avg_across_all_staff=1250.00`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ streaming scan ($O(1)$ space for `COUNT/SUM/AVG/MIN/MAX`; $O(U)$ hash space for `COUNT(DISTINCT)`)",
          notes: "Indexed `MIN(col)` / `MAX(col)` runs in **$O(\\log N)$** by jumping straight to the leftmost or rightmost B+ tree leaf!"
        },
        prosCons: {
          advantages: [
            "Computes summaries in $O(1)$ accumulator memory during a single pass",
            "B+ tree index gives instant $O(\\log N)$ `MIN`/`MAX`"
          ],
          disadvantages: [
            "`NULL` skipping in `AVG` silently skews KPIs if missing values actually represent `0`"
          ],
          useCases: [
            "Financial totals, order counts, `MIN`/`MAX` timestamps, distinct active user counts"
          ]
        },
        examPoints: [
          "**Classic GATE Trap**: On an empty table (0 rows), `SELECT COUNT(*) FROM T` outputs `0` (1 row), whereas `SELECT SUM(x) FROM T` outputs `NULL` (1 row)!",
          "`AVG(x)` is **NOT** always equal to `SUM(x) / COUNT(*)` — it equals `SUM(x) / COUNT(x)`!"
        ],
        relatedConceptIds: ["dbms-sql-group-by", "dbms-sql-null-handling", "dbms-sql-distinct"],
        quickRevision: [
          {
            id: "qr-sql-agg-1",
            type: "Output-Based",
            question: "Column `score` has values `(10, 20, NULL, 30)`. What is `SELECT AVG(score) FROM T;`?",
            answer: "**`20`** (`(10 + 20 + 30) / 3`).",
            explanation: "`AVG` ignores `NULL` in both numerator and denominator."
          },
          {
            id: "qr-sql-agg-2",
            type: "Output-Based",
            question: "Table `orders` has 0 rows. How many rows and what values do `SELECT COUNT(*), SUM(amount) FROM orders;` return?",
            answer: "**1 row** with `(0, NULL)`.",
            explanation: "Aggregate queries without `GROUP BY` always emit exactly 1 summary row; `COUNT` defaults to `0`, while `SUM/AVG/MIN/MAX` yield `NULL`."
          }
        ]
      },
      {
        id: "dbms-sql-group-by",
        title: "GROUP BY Clause",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Grouping Mechanics",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`GROUP BY`** clause partitions rows surviving `WHERE` into disjoint buckets sharing identical grouping-key values, collapsing each bucket into **exactly one output row** evaluated with aggregate functions.",
        whyItExists:
          "Global totals (`SUM(salary)`) rarely suffice—businesses need metrics **per department**, **per customer**, or **per month**.",
        howItWorks:
          "1. Runs **after `WHERE`** and **before `HAVING` / `SELECT`**.\n2. DBMS groups rows using either **Hash Grouping** ($O(N)$ hash table keyed by group columns) or **Sort Grouping** ($O(N \\log N)$ sort).\n3. **Single-Value / Functional Dependency Rule**: Every non-aggregated column in `SELECT` **must** appear in `GROUP BY` (or be functionally dependent on a `GROUP BY` primary key in SQL:1999+).\n4. All **`NULL` values** in the grouping column merge together into **one `NULL` group**.",
        keyDetails: [
          "**Golden `GROUP BY` Rule**: Every column in `SELECT` must either be listed in `GROUP BY` or wrapped inside an aggregate function (`SUM`, `COUNT`, `MAX`, etc.).",
          "If `WHERE` filters out *all* rows, `GROUP BY` produces **0 rows** (unlike ungrouped `SELECT COUNT(*)`, which returns `0`!).",
          "`GROUP BY` merges all `NULL` keys into a single group (just like `DISTINCT`)."
        ],
        workedExample: {
          title: "Department-Wise Headcount & Average Salary",
          scenario:
            "`employees`: `(1, Rahul, 101, 50k)`, `(2, Amit, 102, 60k)`, `(3, Priya, 101, 70k)`, `(4, Neha, NULL, 40k)`. Run `SELECT dept_id, COUNT(*) AS cnt, AVG(salary) AS avg_sal FROM employees GROUP BY dept_id;`.",
          expectedOutcome:
            "Forms 3 buckets: `101` -> `(2, 60000)`, `102` -> `(1, 60000)`, and `NULL` -> `(1, 40000)`."
        },
        visual: {
          title: "GROUP BY Bucket Partitioning & Per-Group Aggregation",
          caption: "Rows sharing the same dept_id fold into one summary tuple per group (including one NULL group).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Rows (4 employees)",
            beforeHeaders: ["emp_id", "name", "dept_id", "salary"],
            beforeRows: [
              ["1", "Rahul", "101", "50000"],
              ["3", "Priya", "101", "70000"],
              ["2", "Amit", "102", "60000"],
              ["4", "Neha", "NULL", "40000"]
            ],
            afterTitle: "After GROUP BY dept_id",
            afterTables: [
              {
                name: "3 Collapsed Group Rows",
                headers: ["dept_id", "COUNT(*)", "AVG(salary)"],
                rows: [
                  ["101", "2", "60000"],
                  ["102", "1", "60000"],
                  ["NULL", "1", "40000"]
                ]
              }
            ]
          },
          components: [
            { label: "Bucket Collapse", desc: "`Rahul` and `Priya` share `dept_id = 101`, collapsing 2 input rows into 1 output row." },
            { label: "NULL Group", desc: "Rows with `dept_id IS NULL` collect into their own single `NULL` bucket." }
          ],
          walkthroughSteps: [
            "**Step 1**: Partition rows by `dept_id` into buckets `{101: [Rahul, Priya], 102: [Amit], NULL: [Neha]}`.",
            "**Step 2**: Evaluate `COUNT(*)` and `AVG(salary)` independently inside each bucket.",
            "**Step 3**: Emit exactly 1 row per bucket (`3` total rows)."
          ]
        },
        examples: [
          {
            title: "Valid vs Invalid `SELECT` Columns with `GROUP BY`",
            description: "Why ungrouped non-aggregated columns trigger errors.",
            language: "sql",
            code: `-- VALID: dept_id is in GROUP BY; salary is aggregated
SELECT dept_id, COUNT(*) AS headcount, MAX(salary) AS top_pay
FROM employees
GROUP BY dept_id;

-- INVALID: 'name' is ambiguous inside a multi-row dept_id group!
-- SELECT dept_id, name, COUNT(*) FROM employees GROUP BY dept_id;`,
            output: `dept_id=101 -> headcount=2, top_pay=70000; dept_id=102 -> 1, 60000; NULL -> 1, 40000.`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ via HashAggregate or $O(N \\log N)$ via Sort + GroupAggregate",
          space: "$O(G)$ memory for $G$ distinct groups",
          notes: "An index on the `GROUP BY` key enables streaming **GroupAggregate** in $O(1)$ extra memory!"
        },
        prosCons: {
          advantages: [
            "Aggregates millions of rows into compact per-category KPIs on the DB server"
          ],
          disadvantages: [
            "Collapses individual row details unless paired with window functions (`OVER (PARTITION BY ...)`)"
          ],
          useCases: [
            "Sales per region, daily active users, order totals per customer"
          ]
        },
        examPoints: [
          "**Illegal Query Trap**: `SELECT name, dept_id, COUNT(*) FROM emp GROUP BY dept_id;` fails in standard SQL/PostgreSQL (and MySQL `ONLY_FULL_GROUP_BY`) because `name` is neither in `GROUP BY` nor inside an aggregate!",
          "If `WHERE` matches 0 rows, `SELECT dept_id, COUNT(*) FROM emp WHERE 1=0 GROUP BY dept_id;` returns **0 rows** (NOT `0`!)."
        ],
        relatedConceptIds: ["dbms-sql-aggregates", "dbms-sql-having", "dbms-sql-group-multi-col"],
        quickRevision: [
          {
            id: "qr-sql-grp-1",
            type: "Output-Based",
            question: "In `employees`, no one works in `dept_id = 999`. What does `SELECT dept_id, COUNT(*) FROM employees WHERE dept_id = 999 GROUP BY dept_id;` return?",
            answer: "**0 rows (empty result set)**.",
            explanation: "`WHERE` removes all rows before `GROUP BY`, so zero groups are formed."
          },
          {
            id: "qr-sql-grp-2",
            type: "Technical",
            question: "Why does `SELECT dept_id, name, MAX(salary) FROM employees GROUP BY dept_id;` fail in strict ANSI SQL?",
            answer: "Because `name` is neither in the `GROUP BY` list nor wrapped in an aggregate function (multiple employees share one `dept_id`).",
            explanation: "Unless `dept_id` uniquely determines `name` (functional dependency), SQL rejects ambiguous ungrouped columns."
          }
        ]
      },
      {
        id: "dbms-sql-having",
        title: "HAVING Clause",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Grouping Mechanics",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`HAVING`** clause filters **entire groups** *after* `GROUP BY` and aggregate computation—retaining only groups whose aggregate condition evaluates to **`TRUE`**.",
        whyItExists:
          "Because `WHERE` runs *before* `GROUP BY`, it cannot test group-level properties such as \"departments with at least 5 employees\" or \"customers whose total spend exceeds ₹50,000\".",
        howItWorks:
          "1. Runs **immediately after `GROUP BY`** (stage 4, before `SELECT`).\n2. Evaluates group-level predicates containing aggregates (`HAVING COUNT(*) >= 2`, `HAVING SUM(amount) > 10000`) or grouping keys.\n3. Drops any group yielding `FALSE` or `UNKNOWN`.\n4. Can even appear **without `GROUP BY`** (treating the entire table as 1 giant group!).",
        keyDetails: [
          "`HAVING` filters **groups**; `WHERE` filters **rows**.",
          "In standard SQL, `HAVING` **cannot** reference `SELECT` aliases (`SELECT COUNT(*) AS c ... HAVING c > 2` fails in PostgreSQL/Oracle/SQL Server, though MySQL permits it as an extension).",
          "Only **grouping columns** and **aggregate expressions** are legal inside `HAVING`."
        ],
        workedExample: {
          title: "Finding Departments with Average Salary Above ₹55,000",
          scenario:
            "Groups from `employees`: `101` (`COUNT=2, AVG=60000`), `102` (`COUNT=1, AVG=60000`), `103` (`COUNT=2, AVG=45000`). Apply `HAVING AVG(salary) > 55000 AND COUNT(*) >= 2;`.",
          expectedOutcome:
            "`103` drops (`AVG = 45000`); `102` drops (`COUNT = 1`); only **`101`** survives."
        },
        visual: {
          title: "HAVING Post-Aggregation Group Filter Gate",
          caption: "HAVING discards whole aggregated buckets before SELECT emits final rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Grouped Buckets Entering HAVING AVG(salary) > 55000 AND COUNT(*) >= 2",
            beforeHeaders: ["dept_id", "COUNT(*)", "AVG(salary)", "HAVING Result"],
            beforeRows: [
              ["101", "2", "60000", "TRUE -> Kept"],
              ["102", "1", "60000", "FALSE (COUNT<2) -> Dropped"],
              ["103", "2", "45000", "FALSE (AVG<=55k) -> Dropped"]
            ],
            afterTitle: "Surviving Groups Emitted by SELECT",
            afterTables: [
              {
                name: "Final Result (1 group)",
                headers: ["dept_id", "headcount", "avg_salary"],
                rows: [["101", "2", "60000"]]
              }
            ]
          },
          components: [
            { label: "Aggregate Predicate", desc: "`AVG(salary)` and `COUNT(*)` already exist per group when `HAVING` executes." },
            { label: "Pre-SELECT Timing", desc: "`HAVING` executes before `SELECT` creates aliases." }
          ],
          walkthroughSteps: [
            "**Step 1**: `GROUP BY dept_id` forms 3 buckets (`101, 102, 103`) and computes `COUNT(*)` and `AVG(salary)`.",
            "**Step 2**: `HAVING` tests both conditions per bucket: `102` fails `COUNT >= 2`; `103` fails `AVG > 55000`.",
            "**Step 3**: Only `101` passes `HAVING` and reaches `SELECT`."
          ]
        },
        examples: [
          {
            title: "Detecting Duplicate Emails with `GROUP BY ... HAVING`",
            description: "Classic interview query using `HAVING COUNT(*) > 1`.",
            language: "sql",
            code: `SELECT email, COUNT(*) AS occurrences
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
            output: `Returns every email address appearing more than once.`
          }
        ],
        complexity: {
          notes: "Runs in $O(G)$ over the $G$ groups produced by `GROUP BY`; does not re-scan base rows."
        },
        prosCons: {
          advantages: [
            "Cleanly expresses post-aggregation thresholds (`COUNT(*) > 1`, `SUM(amt) > 1000`)"
          ],
          disadvantages: [
            "Putting non-aggregate row filters in `HAVING` (instead of `WHERE`) wastes CPU grouping rows that could have been discarded earlier"
          ],
          useCases: [
            "Finding duplicates, filtering high-spend cohorts, minimum sample-size guards (`HAVING COUNT(*) >= 30`)"
          ]
        },
        examPoints: [
          "Can a query have `HAVING` **without** `GROUP BY`? **Yes** (`SELECT COUNT(*) FROM emp HAVING COUNT(*) > 10;` treats the whole table as 1 group).",
          "In standard SQL, `SELECT SUM(x) AS s FROM t GROUP BY a HAVING s > 10` is **invalid** because `HAVING` runs before `SELECT`!"
        ],
        relatedConceptIds: ["dbms-sql-where-vs-having", "dbms-sql-group-by", "dbms-sql-aggregates"],
        quickRevision: [
          {
            id: "qr-sql-hav-1",
            type: "Conceptual",
            question: "Is `SELECT COUNT(*) FROM orders HAVING COUNT(*) > 5;` valid SQL without a `GROUP BY` clause?",
            answer: "**Yes** — the entire table is treated as a single group; if total rows $\\le 5$, it returns **0 rows**.",
            explanation: "When `GROUP BY` is absent, `HAVING` evaluates the global aggregate row."
          },
          {
            id: "qr-sql-hav-2",
            type: "Technical",
            question: "Why is `HAVING dept_id = 101` worse than `WHERE dept_id = 101` even though both give the same result?",
            answer: "`HAVING dept_id = 101` forces the engine to scan and hash/sort **all** departments before discarding non-101 groups, whereas `WHERE` prunes early and can use an index on `dept_id`.",
            explanation: "Always place non-aggregate row filters in `WHERE`."
          }
        ]
      },
      {
        id: "dbms-sql-where-vs-having",
        title: "WHERE vs HAVING",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Grouping Mechanics",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`WHERE`** filters **individual rows before grouping** (no aggregates allowed), whereas **`HAVING`** filters **grouped buckets after aggregation** (primarily using aggregate conditions)—and combining both in one query yields clean two-stage filtering.",
        whyItExists:
          "Confusing row-level filtering with group-level filtering produces syntax errors (aggregates in `WHERE`), wrong counts, or severe performance degradation.",
        howItWorks:
          "1. **Stage 1 (`WHERE`)**: Inspects each raw tuple; drops ineligible rows *before* they enter any `GROUP BY` bucket (e.g., `WHERE status = 'COMPLETED'`).\n2. **Stage 2 (`GROUP BY`)**: Aggregates only the rows that survived `WHERE`.\n3. **Stage 3 (`HAVING`)**: Inspects each aggregated group; drops groups failing aggregate thresholds (e.g., `HAVING SUM(amount) >= 5000`).",
        keyDetails: [
          "`WHERE` works with **`SELECT`, `UPDATE`, `DELETE`**; `HAVING` works **only with `SELECT`**.",
          "`WHERE` cannot contain aggregates (`COUNT`, `SUM`, etc.); `HAVING` is built specifically for aggregates.",
          "Performance rule: Never put row-level filters (like `dept_id = 101`) in `HAVING` — push them into `WHERE` so indexes can prune early!"
        ],
        workedExample: {
          title: "Two-Stage Filter: Active Employees Only (`WHERE`), Then High-Pay Depts (`HAVING`)",
          scenario:
            "Find departments whose **active** (`is_active = TRUE`) employees have an average salary `> 55000`. Inactive rows (`Priya, 101, 90k, is_active=FALSE`) must NOT inflate department averages!",
          expectedOutcome:
            "`WHERE is_active = TRUE` excludes inactive `Priya` *before* `AVG(salary)` computes for `101`; then `HAVING AVG(salary) > 55000` filters the resulting department averages."
        },
        visual: {
          title: "Two-Stage Pipeline: WHERE (Pre-Group) -> GROUP BY -> HAVING (Post-Group)",
          caption: "WHERE drops individual inactive rows early; HAVING drops low-average departments afterward.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "raw",
                title: "Raw Rows (4)",
                items: ["101: Rahul 50k (Active)", "101: Priya 90k (Inactive)", "102: Amit 65k (Active)", "102: Neha 60k (Active)"],
                tone: "neutral"
              },
              {
                id: "whr",
                title: "1. WHERE is_active",
                subtitle: "Row Filter",
                items: ["Drops Priya!", "3 rows enter GROUP BY"],
                tone: "warn"
              },
              {
                id: "grp",
                title: "2. GROUP BY dept_id",
                subtitle: "Aggregate",
                items: ["101: AVG=50k", "102: AVG=62.5k"],
                tone: "accent"
              },
              {
                id: "hav",
                title: "3. HAVING AVG > 55k",
                subtitle: "Group Filter",
                items: ["Drops 101 (50k)", "Keeps 102 (62.5k)!"],
                tone: "success"
              }
            ],
            links: [
              { from: "raw", to: "whr", label: "Filter rows" },
              { from: "whr", to: "grp", label: "Group survivors" },
              { from: "grp", to: "hav", label: "Filter groups" }
            ]
          },
          components: [
            { label: "Order Matters!", desc: "If `is_active` were tested after grouping, `Priya (90k)` would corrupt `101`'s average to `70k`!" },
            { label: "Index Utilization", desc: "`WHERE` predicates leverage B+ tree indexes; `HAVING` runs on aggregated hash buckets." }
          ],
          walkthroughSteps: [
            "**Step 1 (`WHERE`)**: Excludes inactive `Priya` immediately, leaving 3 active employees.",
            "**Step 2 (`GROUP BY`)**: `101` averages `50k` (only Rahul); `102` averages `62.5k` (Amit + Neha).",
            "**Step 3 (`HAVING`)**: Rejects `101` (`50k <= 55k`) and outputs `102` (`62.5k`)."
          ]
        },
        examples: [
          {
            title: "Combining `WHERE` and `HAVING` Correctly",
            description: "Row filter first, group aggregate filter second.",
            language: "sql",
            code: `SELECT dept_id, COUNT(*) AS active_cnt, AVG(salary) AS avg_sal
FROM employees
WHERE is_active = TRUE
GROUP BY dept_id
HAVING AVG(salary) > 55000;`,
            output: `dept_id=102 | active_cnt=2 | avg_sal=62500`
          }
        ],
        complexity: {
          notes: "Pushing selective predicates into `WHERE` minimizes the $N$ scanned into `GROUP BY`, shrinking both time and hash memory."
        },
        prosCons: {
          advantages: [
            "Using both together separates row eligibility (`WHERE`) from group thresholds (`HAVING`) cleanly"
          ],
          disadvantages: [
            "Misplacing a filter between `WHERE` and `HAVING` either throws an error or silently computes wrong averages"
          ],
          useCases: [
            "Fraud detection (valid transactions last 24h `WHERE`, users with > 5 txns `HAVING`)"
          ]
        },
        comparisonTable: {
          title: "WHERE vs HAVING Side-by-Side",
          headers: ["Dimension", "WHERE", "HAVING"],
          rows: [
            ["Filters What?", "Individual rows", "Aggregated groups"],
            ["Execution Timing", "Before `GROUP BY`", "After `GROUP BY`"],
            ["Aggregate Functions?", "Forbidden", "Allowed (primary purpose)"],
            ["Works in UPDATE/DELETE?", "Yes", "No (`SELECT` only)"],
            ["Can Use B+ Tree Index?", "Yes (for SARGable predicates)", "No (evaluates post-aggregation)"]
          ]
        },
        examPoints: [
          "Can a single query contain **both** `WHERE` and `HAVING`? **Yes** — `WHERE` always executes first, then `GROUP BY`, then `HAVING`.",
          "Non-aggregate conditions should **always** live in `WHERE`, never `HAVING`."
        ],
        relatedConceptIds: ["dbms-sql-where", "dbms-sql-having", "dbms-sql-fundamentals"],
        quickRevision: [
          {
            id: "qr-sql-whv-1",
            type: "Comparison",
            question: "Which clause runs first in `SELECT dept_id, COUNT(*) FROM emp WHERE salary > 40000 GROUP BY dept_id HAVING COUNT(*) >= 2;`?",
            answer: "**`WHERE salary > 40000`** runs before `GROUP BY`, and **`HAVING COUNT(*) >= 2`** runs after `GROUP BY`.",
            explanation: "Low-earners (`<= 40000`) are excluded *before* counting headcount per department."
          },
          {
            id: "qr-sql-whv-2",
            type: "Scenario",
            question: "Why does `SELECT dept_id FROM emp WHERE COUNT(*) > 3 GROUP BY dept_id;` fail?",
            answer: "Because **`COUNT(*)` is illegal inside `WHERE`** (`WHERE` runs before groups exist). Move `COUNT(*) > 3` to **`HAVING`**.",
            explanation: "Group cardinality isn't known until `GROUP BY` completes."
          }
        ]
      },
      {
        id: "dbms-sql-group-multi-col",
        title: "GROUP BY Multiple Columns",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Advanced Grouping",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Multi-Column `GROUP BY (col1, col2, ...)`** partitions rows into fine-grained buckets defined by every unique **tuple combination `(col1, col2)`** present in the data, producing one summary row per distinct pair.",
        whyItExists:
          "Single-column totals hide sub-category breakdowns—organizations routinely analyze headcount or revenue by `(department, role)`, `(country, year)`, or `(category, status)`.",
        howItWorks:
          "1. Rows are hashed or sorted on the composite key `(col1, col2)`.\n2. Two rows enter the **same** bucket if and only if **both** `col1` values match **and** `col2` values match (with `NULL` matching `NULL` per column).\n3. `SELECT` may project `col1`, `col2`, and aggregates over each `(col1, col2)` sub-bucket.\n4. Extensions like **`ROLLUP(a, b)`** or **`CUBE(a, b)`** additionally compute subtotals and grand totals in one pass.",
        keyDetails: [
          "Changing column order in `GROUP BY a, b` vs `GROUP BY b, a` produces the **exact same groups** (though sort order may differ if SortAggregate is used — always add `ORDER BY`!).",
          "Maximum possible groups $\\le |\\text{dom}(col_1)| \\times |\\text{dom}(col_2)|$ (bounded by total input rows $N$).",
          "`GROUP BY ROLLUP(dept_id, role)` emits `(dept, role)`, `(dept, NULL)` subtotals, and `(NULL, NULL)` grand total."
        ],
        workedExample: {
          title: "Headcount & Payroll by `(dept_id, role)` Pair",
          scenario:
            "Rows: `(1, Rahul, 101, Dev, 50k)`, `(2, Amit, 101, Dev, 60k)`, `(3, Priya, 101, QA, 55k)`, `(4, Neha, 102, Dev, 65k)`. Run `GROUP BY dept_id, role`.",
          expectedOutcome:
            "Emits **3 groups**: `(101, Dev) -> cnt=2, sum=110k`, `(101, QA) -> cnt=1, sum=55k`, and `(102, Dev) -> cnt=1, sum=65k`."
        },
        visual: {
          title: "Multi-Column GROUP BY (dept_id, role) Hierarchical Buckets",
          caption: "Only rows matching BOTH dept_id AND role collapse into the same group.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Rows (4 employees across dept_id & role)",
            beforeHeaders: ["name", "dept_id", "role", "salary"],
            beforeRows: [
              ["Rahul", "101", "Dev", "50000"],
              ["Amit", "101", "Dev", "60000"],
              ["Priya", "101", "QA", "55000"],
              ["Neha", "102", "Dev", "65000"]
            ],
            afterTitle: "After GROUP BY dept_id, role",
            afterTables: [
              {
                name: "3 Distinct (dept_id, role) Buckets",
                headers: ["dept_id", "role", "COUNT(*)", "SUM(salary)"],
                rows: [
                  ["101", "Dev", "2", "110000"],
                  ["101", "QA", "1", "55000"],
                  ["102", "Dev", "1", "65000"]
                ]
              }
            ]
          },
          components: [
            { label: "Composite Key", desc: "`(101, Dev)` and `(101, QA)` stay separate despite sharing `dept_id = 101`." },
            { label: "ORDER BY Independence", desc: "`GROUP BY` does not guarantee output order — append `ORDER BY dept_id, role`." }
          ],
          walkthroughSteps: [
            "**Step 1**: Form composite keys `(101, Dev)`, `(101, Dev)`, `(101, QA)`, `(102, Dev)`.",
            "**Step 2**: `Rahul` and `Amit` share `(101, Dev)` $\\to$ `COUNT = 2, SUM = 110000`.",
            "**Step 3**: `Priya (101, QA)` and `Neha (102, Dev)` form 1-row buckets each."
          ]
        },
        examples: [
          {
            title: "Multi-Column Grouping + `ROLLUP` Subtotals",
            description: "Computing per-(dept, role) totals plus department subtotals.",
            language: "sql",
            code: `SELECT dept_id, role, COUNT(*) AS cnt, SUM(salary) AS payroll
FROM employees
GROUP BY ROLLUP (dept_id, role)
ORDER BY dept_id, role;`,
            output: `Outputs (101, Dev), (101, QA), (101, NULL subtotal), (102, Dev), (102, NULL subtotal), and (NULL, NULL grand total).`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ HashAggregate or $O(N \\log N)$ Sort",
          space: "$O(G)$ for $G$ unique `(col1, col2)` pairs",
          notes: "High-cardinality pairs (e.g., `(user_id, timestamp)`) approach $G \\approx N$, consuming significant hash RAM."
        },
        prosCons: {
          advantages: [
            "Produces multi-dimensional OLAP pivot summaries directly in SQL"
          ],
          disadvantages: [
            "Combining many columns increases group count $G$ combinatorially"
          ],
          useCases: [
            "Monthly revenue per country, headcount per `(department, level)`, error counts per `(service, status_code)`"
          ]
        },
        examPoints: [
          "With `ROLLUP(a, b, c)` over $k=3$ columns, SQL generates **$k + 1 = 4$** grouping levels; with `CUBE(a, b, c)`, SQL generates **$2^k = 8$** grouping combinations!",
          "`GROUP BY a, b` and `GROUP BY b, a` always yield the **same set of groups**."
        ],
        relatedConceptIds: ["dbms-sql-group-by", "dbms-sql-group-join", "dbms-sql-conditional-agg"],
        quickRevision: [
          {
            id: "qr-sql-gmc-1",
            type: "Output-Based",
            question: "A table has 3 unique departments and 2 unique roles, with every department having at least 1 employee in both roles. How many rows does `GROUP BY dept_id, role` return?",
            answer: "**6 rows** ($3 \\times 2$).",
            explanation: "Each populated `(dept_id, role)` combination forms one output row."
          },
          {
            id: "qr-sql-gmc-2",
            type: "Technical",
            question: "How many subtotal grouping sets does `GROUP BY ROLLUP(a, b, c)` produce vs `GROUP BY CUBE(a, b, c)`?",
            answer: "`ROLLUP` produces **$3 + 1 = 4$** hierarchical levels; `CUBE` produces **$2^3 = 8$** subsets.",
            explanation: "`ROLLUP` strips columns right-to-left (`(a,b,c), (a,b), (a), ()`); `CUBE` computes the full power set."
          }
        ]
      },
      {
        id: "dbms-sql-group-join",
        title: "GROUP BY with JOIN",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Advanced Grouping",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Combining **`JOIN` with `GROUP BY`** stitches normalized tables together first (e.g., attaching human-readable `department` names or preserving empty parents via `LEFT JOIN`) and then aggregates each parent entity cleanly.",
        whyItExists:
          "Normalized schemas store foreign keys (`dept_id = 101`) in child tables and labels (`dept_name = 'IT'`) in parent tables; reporting requires both readable parent names and zero-count parents.",
        howItWorks:
          "1. **`FROM Parent LEFT JOIN Child ON ...`** runs first, keeping every parent row (even parents with 0 matching children!).\n2. **`GROUP BY Parent.pk, Parent.name`** groups rows per parent.\n3. **CRITICAL `COUNT` Rule**: Use **`COUNT(Child.pk)`**, NEVER `COUNT(*)` with a `LEFT JOIN` — because an unmatched parent still produces 1 `NULL`-padded row where `COUNT(*)` returns `1` instead of `0`!\n4. **Fan-Out Multiplication Trap**: Never join two unrelated `1:N` child tables before `SUM`ming (e.g., `orders` $\\bowtie$ `payments` $\\bowtie$ `shipments`) — aggregate one child first in a CTE/subquery!",
        keyDetails: [
          "With **`LEFT JOIN` + `GROUP BY`**, always use **`COUNT(child.id)`** (returns `0` for childless parents) instead of `COUNT(*)` (returns `1`!).",
          "Joining a parent to **two separate `1:N` tables** duplicates rows (Cartesian fan-out) and inflates `SUM`/`COUNT` unless pre-aggregated.",
          "Grouping by `(d.dept_id, d.dept_name)` avoids merging two distinct departments that happen to share a name."
        ],
        workedExample: {
          title: "Department Headcount Preserving Empty `104 Finance` via `LEFT JOIN`",
          scenario:
            "`Department`: `(101, IT), (102, HR), (104, Finance)`. `Employee`: `(1, Rahul, 101), (2, Amit, 102), (3, Priya, 101)`. Count employees per department, including `0` for `Finance`.",
          expectedOutcome:
            "`Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id` + `GROUP BY d.dept_id, d.dept_name` + `COUNT(e.emp_id)` outputs: `IT -> 2`, `HR -> 1`, `Finance -> 0`!"
        },
        visual: {
          title: "LEFT JOIN + GROUP BY with COUNT(e.emp_id) vs COUNT(*) Trap",
          caption: "COUNT(e.emp_id) ignores the NULL-padded Finance row and accurately reports 0.",
          spec: {
            kind: "table-transform",
            beforeTitle: "After Department LEFT JOIN Employee (4 joined rows)",
            beforeHeaders: ["d.dept_id", "d.dept_name", "e.emp_id (Nullable!)"],
            beforeRows: [
              ["101", "IT", "1 (Rahul)"],
              ["101", "IT", "3 (Priya)"],
              ["102", "HR", "2 (Amit)"],
              ["104", "Finance", "NULL (Unmatched!)"]
            ],
            afterTitle: "After GROUP BY d.dept_id, d.dept_name",
            afterTables: [
              {
                name: "Correct Headcount (COUNT(e.emp_id))",
                headers: ["dept_id", "dept_name", "COUNT(e.emp_id)", "WRONG: COUNT(*)"],
                rows: [
                  ["101", "IT", "2", "2"],
                  ["102", "HR", "1", "1"],
                  ["104", "Finance", "0 (Correct!)", "1 (Bug!)"]
                ]
              }
            ]
          },
          components: [
            { label: "LEFT JOIN Anchor", desc: "Putting `Department` on the left guarantees `104 Finance` survives even with zero staff." },
            { label: "COUNT(e.emp_id)", desc: "Skips `NULL` in `e.emp_id`, turning `Finance`'s NULL-padded row into `0`." }
          ],
          walkthroughSteps: [
            "**Step 1**: `Department LEFT JOIN Employee` emits 4 rows, padding `Finance` with `e.emp_id = NULL`.",
            "**Step 2**: `GROUP BY d.dept_id, d.dept_name` creates buckets for `101 IT`, `102 HR`, and `104 Finance`.",
            "**Step 3**: `COUNT(e.emp_id)` yields `2, 1, 0` (whereas `COUNT(*)` would mistakenly report `1` for `Finance`!)."
          ]
        },
        examples: [
          {
            title: "Safe `LEFT JOIN` Headcount & Avoiding `1:N` Fan-Out",
            description: "Counting employees per department including empty ones.",
            language: "sql",
            code: `SELECT
  d.dept_id,
  d.dept_name,
  COUNT(e.emp_id) AS emp_count,
  COALESCE(SUM(e.salary), 0) AS total_payroll
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY emp_count DESC;`,
            output: `101 IT -> 2 | 102 HR -> 1 | 104 Finance -> 0 (total_payroll = 0)`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Join + Hash Aggregate",
          notes: "In some engines, pre-aggregating the child table (`GROUP BY dept_id`) *before* joining to `Department` reduces join memory when `Employee` has millions of rows."
        },
        prosCons: {
          advantages: [
            "Produces human-readable summaries including zero-activity entities via `LEFT JOIN`"
          ],
          disadvantages: [
            "Using `COUNT(*)` on `LEFT JOIN` or joining multiple `1:N` children inflates totals silently"
          ],
          useCases: [
            "Department headcounts, customer order summaries (including 0-order signups), category sales reports"
          ]
        },
        examPoints: [
          "**#1 Real-World SQL Bug**: `LEFT JOIN ... GROUP BY` with `COUNT(*)` reports `1` instead of `0` for unmatched parent rows — always use **`COUNT(child.pk)`**!",
          "Always group by **`parent.pk`** (not just `parent.name`) in case two entities share a name."
        ],
        relatedConceptIds: ["dbms-sql-left-join", "dbms-sql-group-by", "dbms-sql-aggregates"],
        quickRevision: [
          {
            id: "qr-sql-gj-1",
            type: "Output-Based",
            question: "Department `104 Finance` has 0 employees. What does `SELECT d.dept_name, COUNT(*) FROM dept d LEFT JOIN emp e ON d.id = e.dept_id GROUP BY d.id, d.dept_name;` output for Finance?",
            answer: "**`1`** (a bug caused by `COUNT(*)` counting the `NULL`-padded row!). Fix by using `COUNT(e.emp_id)` to get **`0`**.",
            explanation: "`COUNT(*)` counts rows regardless of NULLs; `COUNT(e.emp_id)` skips the NULL `emp_id`."
          },
          {
            id: "qr-sql-gj-2",
            type: "Scenario",
            question: "Customer 1 has 3 `orders` and 2 `support_tickets`. Why does `SELECT SUM(o.amount) FROM customers c JOIN orders o ... JOIN support_tickets t ...` double-count every order?",
            answer: "Because joining two independent `1:N` tables multiplies Customer 1's rows to $3 \\times 2 = 6$, summing every order twice!",
            explanation: "Pre-aggregate `orders` and `support_tickets` in separate CTEs/subqueries before joining to `customers`."
          }
        ]
      },
      {
        id: "dbms-sql-conditional-agg",
        title: "Conditional Aggregation (CASE WHEN)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Advanced Grouping",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Conditional Aggregation** embeds a `CASE WHEN ... THEN ... ELSE ... END` expression (or PostgreSQL `FILTER (WHERE ...)`) directly inside an aggregate function (`SUM`, `COUNT`, `AVG`) to compute multiple filtered metrics or pivot columns in a **single table scan**.",
        whyItExists:
          "Running separate queries or self-joins for `active_count`, `inactive_count`, and `high_earner_count` scans the table multiple times; `CASE WHEN` inside `SUM`/`COUNT` computes all buckets in one pass.",
        howItWorks:
          "1. For each row in a group, `CASE WHEN cond THEN 1 ELSE 0 END` evaluates to `1` or `0` (or `THEN 1 ELSE NULL END` for `COUNT`).\n2. `SUM(CASE WHEN cond THEN 1 ELSE 0 END)` counts matching rows (returning `0` when none match!).\n3. `COUNT(CASE WHEN cond THEN 1 END)` omits `ELSE`, returning `NULL` on non-matches so `COUNT` skips them cleanly (also returning `0` on empty match!).\n4. **Classic Bug**: Never write `COUNT(CASE WHEN cond THEN 1 ELSE 0 END)` — `0` is NOT `NULL`, so `COUNT` counts every row!",
        keyDetails: [
          "Two valid conditional count idioms: **`SUM(CASE WHEN cond THEN 1 ELSE 0 END)`** OR **`COUNT(CASE WHEN cond THEN 1 END)`** (omit `ELSE 0`!).",
          "Enables SQL **pivoting** (turning row values like `'Jan'`, `'Feb'`, `'Mar'` into separate columns in one pass).",
          "PostgreSQL & SQLite 3.30+ support cleaner ANSI syntax: `COUNT(*) FILTER (WHERE cond)`."
        ],
        workedExample: {
          title: "Single-Pass Department Breakdown: Total, High-Earners (>=60k), and Standard Pay",
          scenario:
            "`employees`: `(Rahul, 101, 50k)`, `(Priya, 101, 70k)`, `(Amit, 102, 60k)`, `(Neha, 102, 45k)`. Compute per-department `total`, `high_earners (>=60k)`, and `high_payroll`.",
          expectedOutcome:
            "In 1 scan: `101 -> total=2, high=1, high_pay=70000`; `102 -> total=2, high=1, high_pay=60000`."
        },
        visual: {
          title: "Conditional Aggregation Pivot: CASE WHEN Inside SUM/COUNT",
          caption: "Each row routes into conditional counters simultaneously during a single GROUP BY scan.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Row-by-Row Evaluation Inside GROUP BY dept_id",
            beforeHeaders: ["name", "dept_id", "salary", "CASE sal>=60k THEN 1 ELSE 0"],
            beforeRows: [
              ["Rahul", "101", "50000", "0"],
              ["Priya", "101", "70000", "1 (High!)"],
              ["Amit", "102", "60000", "1 (High!)"],
              ["Neha", "102", "45000", "0"]
            ],
            afterTitle: "Single-Scan Pivoted Summary Table",
            afterTables: [
              {
                name: "Department Cohort Pivot",
                headers: ["dept_id", "total", "high_earners", "high_payroll"],
                rows: [
                  ["101", "2", "1", "70000"],
                  ["102", "2", "1", "60000"]
                ]
              }
            ]
          },
          components: [
            { label: "SUM(CASE ... 1 ELSE 0)", desc: "Adds `1` for matches and `0` for non-matches, yielding `0` instead of `NULL`." },
            { label: "Conditional SUM", desc: "`SUM(CASE WHEN salary >= 60000 THEN salary ELSE 0 END)` sums only qualifying salaries." }
          ],
          walkthroughSteps: [
            "**Step 1**: Evaluate `CASE WHEN salary >= 60000` per row (`Rahul->0, Priya->1, Amit->1, Neha->0`).",
            "**Step 2**: `GROUP BY dept_id` sums those `1/0` flags and conditional `salary` amounts in one pass.",
            "**Step 3**: Outputs side-by-side cohort columns without self-joins or subqueries."
          ]
        },
        examples: [
          {
            title: "Conditional Aggregation & PostgreSQL `FILTER` Syntax",
            description: "Pivoting order statuses in one table scan.",
            language: "sql",
            code: `-- Portable ANSI SQL (Works everywhere)
SELECT
  dept_id,
  COUNT(*) AS total_emp,
  SUM(CASE WHEN salary >= 60000 THEN 1 ELSE 0 END) AS high_earners,
  SUM(CASE WHEN salary >= 60000 THEN salary ELSE 0 END) AS high_payroll
FROM employees
GROUP BY dept_id;

-- PostgreSQL / SQLite 3.30+ shorthand
SELECT
  dept_id,
  COUNT(*) FILTER (WHERE salary >= 60000) AS high_earners
FROM employees
GROUP BY dept_id;`,
            output: `101 -> total=2, high_earners=1, high_payroll=70000; 102 -> total=2, high_earners=1, high_payroll=60000.`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ single scan instead of $k \\cdot O(N)$ separate filtered queries",
          space: "$O(G \\cdot m)$ accumulators for $G$ groups and $m$ conditional metrics"
        },
        prosCons: {
          advantages: [
            "Eliminates redundant table scans and messy self-joins for cross-tab/pivot reports",
            "Works identically across PostgreSQL, MySQL, Oracle, SQL Server, and SQLite"
          ],
          disadvantages: [
            "Easy to introduce `COUNT(... ELSE 0)` bug where `0` gets counted as non-null"
          ],
          useCases: [
            "Conversion funnels (visited vs signed_up vs paid), monthly pivot tables, SLA pass/fail rates"
          ]
        },
        examPoints: [
          "**Classic Bug**: `COUNT(CASE WHEN status='PAID' THEN 1 ELSE 0 END)` counts **ALL** rows (because `0` is non-null!) — drop `ELSE 0` or use `SUM(...)`!",
          "For conditional `AVG` (e.g., average salary of seniors only), omit `ELSE 0` (`AVG(CASE WHEN role='Senior' THEN salary END)`) so juniors become `NULL` and don't pull the average down toward 0!"
        ],
        relatedConceptIds: ["dbms-sql-aggregates", "dbms-sql-group-by", "dbms-sql-null-handling"],
        quickRevision: [
          {
            id: "qr-sql-ca-1",
            type: "Output-Based",
            question: "A table has 5 rows: 2 with `status = 'PAID'` and 3 with `status = 'FAILED'`. What does `SELECT COUNT(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) FROM orders;` return?",
            answer: "**`5`** (NOT `2`!).",
            explanation: "`COUNT(expr)` counts every non-null result, and `0` is not `NULL`! Fix by removing `ELSE 0` or changing `COUNT` to `SUM`."
          },
          {
            id: "qr-sql-ca-2",
            type: "Technical",
            question: "When computing `AVG(CASE WHEN dept_id = 101 THEN salary ... END)`, should you write `ELSE 0` or omit `ELSE`?",
            answer: "**Omit `ELSE`** (so non-101 rows return `NULL`).",
            explanation: "`ELSE 0` would add `0` into the `AVG` denominator, corrupting the average of department 101!"
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-sql-joins",
    title: "SQL Joins & Relational Combinations",
    moduleId: "dbms-mod-sql-core",
    moduleTitle: "Module 5 · SQL Core & Grouping",
    summary:
      "Combining normalized relations cleanly: INNER JOIN, LEFT/RIGHT/FULL OUTER JOIN, CROSS JOIN, SELF JOIN, NATURAL JOIN, Equi vs Non-Equi Joins, and JOIN vs Subquery execution trade-offs.",
    concepts: [
      {
        id: "dbms-sql-inner-join",
        title: "INNER JOIN",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Core Row-Matching Joins",
        syllabusTags: ["SQL Queries (10%)"],
        interactiveType: "sql-joins",
        definition:
          "**`INNER JOIN`** returns **only** the combined rows from two tables that satisfy the join predicate (`ON`)—any unmatched row from either the left or right table is excluded from the result.",
        whyItExists:
          "Normalized relational databases split entities into separate tables (`Employee`, `Department`) to eliminate redundancy; `INNER JOIN` reassembles matching parent-child pairs on demand.",
        howItWorks:
          "1. Conceptually inspects pairs `(e, d)` from `Employee` and `Department` satisfying `e.dept_id = d.dept_id`.\n2. Physical execution uses **Hash Join** ($O(N + M)$), **Sort-Merge Join** ($O(N \\log N + M \\log M)$), or **Nested-Loop / Index Join**.\n3. Unmatched rows from *either* table (and rows with `dept_id IS NULL`) never pass `e.dept_id = d.dept_id` and drop.\n4. `JOIN` without a prefix defaults to **`INNER JOIN`** in ANSI SQL.",
        keyDetails: [
          "Result row count for `INNER JOIN` satisfies $0 \\le |R \\bowtie S| \\le |R| \\times |S|$ (0 if nothing matches; $|R| \\times |S|$ if every key matches every row!).",
          "`INNER JOIN` is **commutative and associative** (up to column order), so optimizers freely reorder multi-table inner joins for speed.",
          "If a join key is `NULL` in *both* tables, `NULL = NULL` evaluates to `UNKNOWN`, so those rows **do not match** in `INNER JOIN`."
        ],
        workedExample: {
          title: "Joining `Employee` (1 Rahul 101, 2 Amit 102, 3 Priya 103) with `Department` (101 IT, 102 HR, 104 Finance)",
          scenario:
            "`Employee` has `(1, Rahul, 101)`, `(2, Amit, 102)`, `(3, Priya, 103)`. `Department` has `(101, IT)`, `(102, HR)`, `(104, Finance)`. Execute `SELECT e.emp_id, e.name, d.department FROM Employee e INNER JOIN Department d ON e.dept_id = d.dept_id;`.",
          expectedOutcome:
            "Only `101` (`Rahul -> IT`) and `102` (`Amit -> HR`) match in BOTH tables, yielding **2 rows**! Unmatched `3 Priya (103)` and `104 Finance` are excluded."
        },
        visual: {
          title: "SQL `INNER JOIN` Walkthrough: `Employee` ⋈ `Department` on `dept_id`",
          caption: "Only rows matching in BOTH tables (`101`, `102`) survive; unmatched `103 Priya` and `104 Finance` are excluded.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Employee (1: Rahul=101, 2: Amit=102, 3: Priya=103 — unmatched!)",
            beforeHeaders: ["emp_id", "name", "dept_id"],
            beforeRows: [
              ["1", "Rahul", "101 (Matches IT)"],
              ["2", "Amit", "102 (Matches HR)"],
              ["3", "Priya", "103 (Excluded!)"]
            ],
            afterTitle: "Department Table & Final INNER JOIN Output",
            afterTables: [
              {
                name: "Department Table",
                headers: ["dept_id", "department"],
                rows: [
                  ["101", "IT (Matched)"],
                  ["102", "HR (Matched)"],
                  ["104", "Finance (Excluded!)"]
                ]
              },
              {
                name: "Final INNER JOIN Output",
                headers: ["emp_id", "name", "department"],
                rows: [
                  ["1", "Rahul", "IT"],
                  ["2", "Amit", "HR"]
                ]
              }
            ]
          },
          components: [
            { label: "Matched (`101`, `102`)", desc: "`Rahul (101) -> IT` and `Amit (102) -> HR` satisfy `Employee.dept_id = Department.dept_id`." },
            { label: "Excluded (`103`, `104`)", desc: "`Priya (103)` has no `103` dept; `Finance (104)` has no employees — both drop in `INNER JOIN`!" }
          ],
          walkthroughSteps: [
            "**Step 1**: Compare each `Employee` row (`101, 102, 103`) against `Department` (`101, 102, 104`).",
            "**Step 2**: Row `(1, Rahul, 101)` matches `(101, IT)` -> emits `(1, Rahul, IT)`; `(2, Amit, 102)` matches `(102, HR)` -> emits `(2, Amit, HR)`.",
            "**Step 3**: `Priya (103)` & `Finance (104)` have no partner -> excluded cleanly (`LEFT JOIN` would keep `Priya` with `NULL`!)."
          ]
        },
        examples: [
          {
            title: "Explicit `INNER JOIN` Between `Employee` and `Department`",
            description: "Joining on `dept_id` using ANSI `ON` syntax.",
            language: "sql",
            code: `SELECT e.emp_id, e.name, d.department
FROM Employee e
INNER JOIN Department d
  ON e.dept_id = d.dept_id;`,
            output: `emp_id | name  | department
-------+-------+-----------
   1   | Rahul | IT
   2   | Amit  | HR`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ via Hash Join; $O(N \\log M)$ via Indexed Nested Loop",
          space: "$O(\\min(N, M))$ hash table for the smaller build input",
          notes: "Optimizers can swap `Employee` and `Department` join order freely because `INNER JOIN` is commutative."
        },
        prosCons: {
          advantages: [
            "Fastest, most optimizer-friendly join type (supports join reordering and early filtering)"
          ],
          disadvantages: [
            "Silently drops orphan/unmatched rows (e.g., `Priya` with missing `dept_id = 103`)"
          ],
          useCases: [
            "Mandatory parent-child lookups (`orders JOIN customers`), normalized foreign-key resolution"
          ]
        },
        examPoints: [
          "What is the **minimum** and **maximum** possible row count of `R INNER JOIN S` where $|R|=m, |S|=n$? Minimum = **`0`** (zero matches); Maximum = **`m * n`** (all keys identical!).",
          "Always prefer explicit `INNER JOIN ... ON ...` over legacy comma joins (`FROM R, S WHERE ...`), which easily cause accidental Cartesian products."
        ],
        relatedConceptIds: ["dbms-sql-left-join", "dbms-sql-right-join", "dbms-sql-equi-join"],
        quickRevision: [
          {
            id: "qr-sql-ij-1",
            type: "Output-Based",
            question: "`Employee` has `dept_id = [101, 102, 103]` and `Department` has `dept_id = [101, 102, 104]`. How many rows does `Employee INNER JOIN Department ON e.dept_id = d.dept_id` return?",
            answer: "**2 rows** (`101` and `102` only).",
            explanation: "`103` and `104` have no matching partner in the opposite table and are excluded."
          },
          {
            id: "qr-sql-ij-2",
            type: "Technical",
            question: "If `Employee` has 3 rows all with `dept_id = NULL`, and `Department` has 3 rows all with `dept_id = NULL`, how many rows does `INNER JOIN` on `e.dept_id = d.dept_id` emit?",
            answer: "**0 rows**.",
            explanation: "In SQL, `NULL = NULL` evaluates to `UNKNOWN`, never `TRUE`, so `NULL`s never match in an `INNER JOIN`."
          }
        ]
      },
      {
        id: "dbms-sql-left-join",
        title: "LEFT (OUTER) JOIN",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Outer Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`LEFT JOIN`** (or **`LEFT OUTER JOIN`**) returns **all rows from the left table** plus matching rows from the right table; whenever a left row has no match on the right, its right-table columns are filled with **`NULL`**.",
        whyItExists:
          "Reporting and data-audit queries often require keeping every primary entity—even employees without a valid department or customers who have placed zero orders.",
        howItWorks:
          "1. Evaluate the `ON` condition between `Employee` (left) and `Department` (right).\n2. Emit every matched `(e, d)` pair just like `INNER JOIN`.\n3. For any left row `e` that matched **zero** right rows, emit `(e, NULL, NULL, ...)`.\n4. **Critical `WHERE` vs `ON` Trap**: Filtering a right-table column in `WHERE` (e.g., `WHERE d.department = 'IT'`) rejects the `NULL`-padded rows and silently degrades `LEFT JOIN` into an `INNER JOIN`!",
        keyDetails: [
          "Minimum output rows of `L LEFT JOIN R` = **`|L|`** (assuming unique/0-or-1 match per left row; can exceed `|L|` if multiple right rows match!).",
          "**Anti-Join Pattern**: `SELECT e.* FROM Employee e LEFT JOIN Department d ON e.dept_id = d.dept_id WHERE d.dept_id IS NULL;` cleanly finds orphan left rows!",
          "Put optional right-table filters inside **`ON`** (`AND d.active = TRUE`), NOT `WHERE`, so unmatched left rows stay preserved."
        ],
        workedExample: {
          title: "Preserving `3 Priya (103)` with `NULL` Department",
          scenario:
            "`Employee` (`1 Rahul 101`, `2 Amit 102`, `3 Priya 103`) `LEFT JOIN` `Department` (`101 IT`, `102 HR`, `104 Finance`).",
          expectedOutcome:
            "Emits **3 rows**: `(1, Rahul, IT)`, `(2, Amit, HR)`, and `(3, Priya, NULL)`. `104 Finance` still drops because it belongs to the right table."
        },
        visual: {
          title: "LEFT OUTER JOIN: Preserving All Employee Rows",
          caption: "Priya (103) survives with NULL department; unmatched Finance (104) on the right drops.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Left: Employee (3 rows) ⟕ Right: Department (101=IT, 102=HR, 104=Finance)",
            beforeHeaders: ["emp_id", "name", "dept_id"],
            beforeRows: [
              ["1", "Rahul", "101 (Matches IT)"],
              ["2", "Amit", "102 (Matches HR)"],
              ["3", "Priya", "103 (No match -> Keep with NULL!)"]
            ],
            afterTitle: "Final LEFT JOIN Output (All 3 Left Rows Kept)",
            afterTables: [
              {
                name: "Employee LEFT JOIN Department",
                headers: ["emp_id", "name", "department"],
                rows: [
                  ["1", "Rahul", "IT"],
                  ["2", "Amit", "HR"],
                  ["3", "Priya", "NULL"]
                ]
              }
            ]
          },
          components: [
            { label: "Left Preservation", desc: "`Priya` is never dropped regardless of whether `103` exists in `Department`." },
            { label: "NULL Padding", desc: "`d.department` becomes `NULL` for `Priya`, enabling `WHERE d.dept_id IS NULL` anti-joins." }
          ],
          walkthroughSteps: [
            "**Step 1**: Match `Rahul (101)` $\\to$ `IT` and `Amit (102)` $\\to$ `HR`.",
            "**Step 2**: `Priya (103)` finds no `103` in `Department`, so `LEFT JOIN` emits `(3, Priya, NULL)`.",
            "**Step 3**: `Department (104, Finance)` has no left partner and is excluded."
          ]
        },
        examples: [
          {
            title: "LEFT JOIN & Anti-Join to Find Unassigned Employees",
            description: "Keeping all employees vs isolating orphans.",
            language: "sql",
            code: `-- All employees with optional department
SELECT e.emp_id, e.name, d.department
FROM Employee e
LEFT JOIN Department d ON e.dept_id = d.dept_id;

-- Anti-join: find ONLY employees with invalid/missing department
SELECT e.emp_id, e.name
FROM Employee e
LEFT JOIN Department d ON e.dept_id = d.dept_id
WHERE d.dept_id IS NULL;`,
            output: `First query: 3 rows (Priya -> NULL). Anti-join: 1 row (3, Priya).`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Left Join (build hash table on smaller side, probe while tracking unmatched left rows)",
          notes: "Unlike `INNER JOIN`, `A LEFT JOIN B` is **NOT commutative** (`A LEFT JOIN B` $\\neq$ `B LEFT JOIN A`)."
        },
        prosCons: {
          advantages: [
            "Prevents accidental loss of primary entities lacking optional child/parent matches",
            "Powers clean `IS NULL` anti-joins"
          ],
          disadvantages: [
            "Filtering right-side columns in `WHERE` silently breaks outer-join preservation"
          ],
          useCases: [
            "Zero-order customer reports, optional profile/avatar lookups, orphan record detection"
          ]
        },
        examPoints: [
          "**Most-tested `LEFT JOIN` bug**: Putting `WHERE d.department = 'IT'` after `LEFT JOIN` turns it into an `INNER JOIN` because `NULL = 'IT'` is `UNKNOWN`! Put `AND d.department = 'IT'` in the **`ON`** clause if you still want all left rows.",
          "Minimum row count of `L LEFT JOIN R` is **`|L|`** (not `0`!)."
        ],
        relatedConceptIds: ["dbms-sql-inner-join", "dbms-sql-right-join", "dbms-sql-full-outer-join"],
        quickRevision: [
          {
            id: "qr-sql-lj-1",
            type: "Output-Based",
            question: "Table `L` has 5 rows and table `R` has 4 rows, with **zero** matching keys. How many rows does `L LEFT JOIN R` return?",
            answer: "**5 rows** (all 5 rows of `L`, each padded with `NULL`s for `R`'s columns).",
            explanation: "A `LEFT JOIN` always preserves at least every row of the left table."
          },
          {
            id: "qr-sql-lj-2",
            type: "Scenario",
            question: "Why does `FROM customers c LEFT JOIN orders o ON c.id = o.cust_id WHERE o.status = 'PAID'` fail to return customers with 0 orders?",
            answer: "Because customers with 0 orders have `o.status = NULL`, and `WHERE o.status = 'PAID'` drops `NULL` rows, turning the query into an `INNER JOIN`!",
            explanation: "Move `AND o.status = 'PAID'` into the `ON` clause to preserve customers without paid orders."
          }
        ]
      },
      {
        id: "dbms-sql-right-join",
        title: "RIGHT (OUTER) JOIN",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Outer Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`RIGHT JOIN`** (or **`RIGHT OUTER JOIN`**) is the mirror image of `LEFT JOIN`: it returns **all rows from the right table** plus matching rows from the left table, padding left-table columns with **`NULL`** wherever no match exists.",
        whyItExists:
          "Allows preserving every row of a secondary/lookup table (such as showing all departments—even empty ones like `104 Finance`) without rewriting the `FROM` table order.",
        howItWorks:
          "1. Matches rows satisfying `ON e.dept_id = d.dept_id`.\n2. Any right-table row (`d`) with no left-table partner is emitted with `NULL` in all left-table columns (`e.emp_id = NULL, e.name = NULL`).\n3. Unmatched left-table rows (`3 Priya 103`) are discarded.\n4. Mathematically identical to swapping tables with `LEFT JOIN`: `A RIGHT JOIN B` $\\equiv$ `B LEFT JOIN A`.",
        keyDetails: [
          "Minimum output rows of `L RIGHT JOIN R` = **`|R|`**.",
          "In practice, most engineering teams standardize exclusively on **`LEFT JOIN`** (writing `Department LEFT JOIN Employee`) so query reading flow stays top-to-bottom.",
          "SQLite added `RIGHT JOIN` and `FULL OUTER JOIN` only recently (v3.39.0); older SQLite versions reject `RIGHT JOIN`."
        ],
        workedExample: {
          title: "Preserving Empty `104 Finance` via `Employee RIGHT JOIN Department`",
          scenario:
            "`Employee` (`1 Rahul 101`, `2 Amit 102`, `3 Priya 103`) `RIGHT JOIN` `Department` (`101 IT`, `102 HR`, `104 Finance`).",
          expectedOutcome:
            "Emits **3 rows**: `(1, Rahul, 101, IT)`, `(2, Amit, 102, HR)`, and `(NULL, NULL, 104, Finance)`. Unmatched `3 Priya (103)` on the left is dropped."
        },
        visual: {
          title: "RIGHT OUTER JOIN: Preserving All Department Rows",
          caption: "Every Department row survives; empty Finance (104) gets NULL employee fields while Priya (103) drops.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Left: Employee (101, 102, 103) ⟖ Right: Department (101, 102, 104)",
            beforeHeaders: ["dept_id", "department", "Match Status in Employee"],
            beforeRows: [
              ["101", "IT", "Matched -> (1, Rahul)"],
              ["102", "HR", "Matched -> (2, Amit)"],
              ["104", "Finance", "Unmatched -> Pad Employee NULL!"]
            ],
            afterTitle: "Final RIGHT JOIN Output (All 3 Right Rows Kept)",
            afterTables: [
              {
                name: "Employee RIGHT JOIN Department",
                headers: ["emp_id", "name", "dept_id", "department"],
                rows: [
                  ["1", "Rahul", "101", "IT"],
                  ["2", "Amit", "102", "HR"],
                  ["NULL", "NULL", "104", "Finance"]
                ]
              }
            ]
          },
          components: [
            { label: "Right Preservation", desc: "All 3 `Department` rows appear in output; `104 Finance` receives `NULL` for `emp_id` and `name`." },
            { label: "Left Drop", desc: "`Priya (103)` has no right-side department and is excluded." }
          ],
          walkthroughSteps: [
            "**Step 1**: Match `101` (`Rahul`) and `102` (`Amit`).",
            "**Step 2**: `Priya (103)` has no matching department on the right -> dropped.",
            "**Step 3**: `104 Finance` has no employee on the left -> emitted as `(NULL, NULL, 104, Finance)`."
          ]
        },
        examples: [
          {
            title: "RIGHT JOIN vs Equivalent Rewritten LEFT JOIN",
            description: "Showing exact algebraic symmetry.",
            language: "sql",
            code: `-- RIGHT JOIN keeps all Departments
SELECT e.emp_id, e.name, d.dept_id, d.department
FROM Employee e
RIGHT JOIN Department d ON e.dept_id = d.dept_id;

-- Equivalent & preferred industry style: swap tables with LEFT JOIN
SELECT e.emp_id, e.name, d.dept_id, d.department
FROM Department d
LEFT JOIN Employee e ON d.dept_id = e.dept_id;`,
            output: `Both produce identical 3 rows including (NULL, NULL, 104, Finance).`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Join",
          notes: "Query optimizers rewrite `A RIGHT JOIN B` internally into `B LEFT JOIN A` whenever `A` is smaller to build the hash table cleanly."
        },
        prosCons: {
          advantages: [
            "Preserves right-hand lookup tables without altering an existing `FROM` chain"
          ],
          disadvantages: [
            "Mixes reading direction when chained with `LEFT JOIN`s; widely discouraged by SQL style guides"
          ],
          useCases: [
            "Finding unused reference categories (`WHERE e.emp_id IS NULL`), quick ad-hoc inverted outer joins"
          ]
        },
        examPoints: [
          "Equivalence identity: **`A RIGHT JOIN B` $\\equiv$ `B LEFT JOIN A`** (identical rows, differing only in default `SELECT *` column order).",
          "In a `RIGHT JOIN`, `d.dept_id` is non-null for `Finance`, while `e.dept_id` is `NULL` — always select `d.dept_id`!"
        ],
        relatedConceptIds: ["dbms-sql-left-join", "dbms-sql-full-outer-join", "dbms-sql-inner-join"],
        quickRevision: [
          {
            id: "qr-sql-rj-1",
            type: "Output-Based",
            question: "In `Employee RIGHT JOIN Department`, what are `e.emp_id`, `e.name`, `e.dept_id`, and `d.dept_id` for `104 Finance`?",
            answer: "`e.emp_id = NULL`, `e.name = NULL`, `e.dept_id = NULL`, and **`d.dept_id = 104`**.",
            explanation: "Every column from the unmatched left table (`Employee`) becomes `NULL`, while the right table's (`Department`) columns remain populated."
          },
          {
            id: "qr-sql-rj-2",
            type: "Conceptual",
            question: "How can any `RIGHT JOIN` always be rewritten using `LEFT JOIN`?",
            answer: "Swap the two tables around `LEFT JOIN`: `A RIGHT JOIN B ON cond` $\\equiv$ `B LEFT JOIN A ON cond`.",
            explanation: "Standardizing on `LEFT JOIN` makes multi-table join chains much easier to trace."
          }
        ]
      },
      {
        id: "dbms-sql-full-outer-join",
        title: "FULL OUTER JOIN",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Outer Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`FULL OUTER JOIN`** (or **`FULL JOIN`**) combines `LEFT JOIN` and `RIGHT JOIN`: it returns matched rows from both tables **plus** all unmatched left rows (right-padded with `NULL`) **plus** all unmatched right rows (left-padded with `NULL`).",
        whyItExists:
          "Data reconciliation, schema audits, and diffing two snapshots require seeing matches **and** discrepancies on *both* sides simultaneously without dropping either side.",
        howItWorks:
          "1. Emits all matching pairs `(e, d)` satisfying `ON e.dept_id = d.dept_id`.\n2. Emits unmatched left rows with right columns set to `NULL`.\n3. Emits unmatched right rows with left columns set to `NULL`.\n4. **MySQL Workaround**: MySQL lacks native `FULL OUTER JOIN` syntax, so developers emulate it via `LEFT JOIN ... UNION ALL RIGHT JOIN ... WHERE left_key IS NULL`.",
        keyDetails: [
          "Minimum output row count of `L FULL OUTER JOIN R` = **`max(|L|, |R|)`** (actually $\\ge |L| + |R| - \\text{matched}$, bounded below by $\\max(|L|, |R|)$ when keys are unique!).",
          "**Symmetric Difference (Full Anti-Join)**: Adding `WHERE e.emp_id IS NULL OR d.dept_id IS NULL` isolates *only* mismatched rows across both tables!",
          "Use `COALESCE(e.dept_id, d.dept_id)` to merge the join key cleanly into one non-null column."
        ],
        workedExample: {
          title: "Full Reconciliation Between `Employee` and `Department`",
          scenario:
            "`Employee` (`1 Rahul 101`, `2 Amit 102`, `3 Priya 103`) `FULL OUTER JOIN` `Department` (`101 IT`, `102 HR`, `104 Finance`).",
          expectedOutcome:
            "Emits **4 rows**: `(1, Rahul, 101, IT)`, `(2, Amit, 102, HR)`, `(3, Priya, 103, NULL)`, and `(NULL, NULL, 104, Finance)`."
        },
        visual: {
          title: "FULL OUTER JOIN: Preserving Both Unmatched Left & Right Rows",
          caption: "Both Priya (103) and Finance (104) survive with NULL padding on their missing sides.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Inputs: Employee (101, 102, 103) ⟗ Department (101, 102, 104)",
            beforeHeaders: ["Source", "Matched / Unmatched Keys"],
            beforeRows: [
              ["Employee", "1:Rahul(101), 2:Amit(102), 3:Priya(103 -> Left Only)"],
              ["Department", "101:IT, 102:HR, 104:Finance (-> Right Only)"]
            ],
            afterTitle: "Final FULL OUTER JOIN Output (4 Rows)",
            afterTables: [
              {
                name: "Employee FULL OUTER JOIN Department",
                headers: ["emp_id", "name", "COALESCE(dept_id)", "department"],
                rows: [
                  ["1", "Rahul", "101", "IT"],
                  ["2", "Amit", "102", "HR"],
                  ["3", "Priya", "103", "NULL"],
                  ["NULL", "NULL", "104", "Finance"]
                ]
              }
            ]
          },
          components: [
            { label: "COALESCE(e.dept_id, d.dept_id)", desc: "Prevents `NULL` key gaps in the merged output by picking whichever side is non-null." },
            { label: "Total Union Preservation", desc: "Guarantees zero data loss from either table." }
          ],
          walkthroughSteps: [
            "**Step 1**: `101 (Rahul, IT)` and `102 (Amit, HR)` match and emit full rows.",
            "**Step 2**: Left-only `Priya (103)` emits `(3, Priya, 103, NULL)`.",
            "**Step 3**: Right-only `Finance (104)` emits `(NULL, NULL, 104, Finance)` — 4 rows total."
          ]
        },
        examples: [
          {
            title: "PostgreSQL `FULL OUTER JOIN` & MySQL `UNION ALL` Emulation",
            description: "Running full outer join natively and in MySQL.",
            language: "sql",
            code: `-- PostgreSQL / SQL Server / Oracle / SQLite 3.39+
SELECT e.emp_id, e.name, COALESCE(e.dept_id, d.dept_id) AS dept_id, d.department
FROM Employee e
FULL OUTER JOIN Department d ON e.dept_id = d.dept_id;

-- MySQL emulation (without duplicating matched rows!)
SELECT e.emp_id, e.name, d.dept_id, d.department
FROM Employee e LEFT JOIN Department d ON e.dept_id = d.dept_id
UNION ALL
SELECT e.emp_id, e.name, d.dept_id, d.department
FROM Employee e RIGHT JOIN Department d ON e.dept_id = d.dept_id
WHERE e.dept_id IS NULL;`,
            output: `Both return all 4 rows: Rahul(IT), Amit(HR), Priya(NULL), Finance(NULL emp).`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Full Join or Sort-Merge Full Join",
          notes: "Cannot use a simple Nested Loop without tracking matched right rows via a bitmap/hash."
        },
        prosCons: {
          advantages: [
            "Zero-loss reconciliation showing matches, left-only orphans, and right-only orphans in one pass"
          ],
          disadvantages: [
            "Not natively supported in MySQL (requires `LEFT JOIN UNION ALL RIGHT JOIN` emulation)"
          ],
          useCases: [
            "Data migration diffs, bank statement vs ledger reconciliation, merging two time-series feeds"
          ]
        },
        examPoints: [
          "If `L` has 4 unique rows and `R` has 3 unique rows with **0 matches**, `L FULL OUTER JOIN R` emits **`4 + 3 = 7` rows** (the maximum for unique keys!).",
          "When emulating `FULL OUTER JOIN` in MySQL, use **`UNION ALL`** + `WHERE left.pk IS NULL` (plain `UNION` wrongly collapses legitimate duplicate rows and is slower!)."
        ],
        relatedConceptIds: ["dbms-sql-left-join", "dbms-sql-right-join", "dbms-sql-inner-join"],
        quickRevision: [
          {
            id: "qr-sql-foj-1",
            type: "Output-Based",
            question: "Table `A` has 3 rows `(1, 2, 3)` and Table `B` has 3 rows `(2, 3, 4)`. How many rows does `A FULL OUTER JOIN B ON A.id = B.id` return?",
            answer: "**4 rows**: `(1, NULL)`, `(2, 2)`, `(3, 3)`, and `(NULL, 4)`.",
            explanation: "2 matched rows + 1 left-only (`1`) + 1 right-only (`4`) = 4 rows."
          },
          {
            id: "qr-sql-foj-2",
            type: "Technical",
            question: "Which SQL expression cleanly merges the join key `dept_id` across both sides of a `FULL OUTER JOIN` so it is never `NULL` for `Priya` or `Finance`?",
            answer: "`COALESCE(e.dept_id, d.dept_id)`.",
            explanation: "For `Priya`, `e.dept_id = 103`; for `Finance`, `e.dept_id` is `NULL` so `COALESCE` falls back to `d.dept_id = 104`."
          }
        ]
      },
      {
        id: "dbms-sql-cross-join",
        title: "CROSS JOIN",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Specialized Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`CROSS JOIN`** computes the mathematical **Cartesian Product ($R \\times S$)**, pairing **every row** of the first table with **every row** of the second table without any `ON` condition—producing exactly $|R| \\times |S|$ rows.",
        whyItExists:
          "Generating all valid combinations—such as every `(size, color)` SKU variant, every `(store, date)` grid slot before `LEFT JOIN`ing sales, or testing datasets—requires full pairwise enumeration.",
        howItWorks:
          "1. Takes no `ON` or `USING` clause (`FROM R CROSS JOIN S`).\n2. Loops over every tuple $r \\in R$ and pairs it with every tuple $s \\in S$.\n3. Output cardinality is **always $|R| \\times |S|$** (if either table is empty, $N \\times 0 = 0$ rows!).\n4. Legacy comma syntax `FROM R, S` without a `WHERE` join predicate also produces a `CROSS JOIN` (often accidentally!).",
        keyDetails: [
          "Exact output size: **`|R| * |S|`** rows and **`deg(R) + deg(S)`** columns.",
          "If either table has **0 rows**, `CROSS JOIN` returns **0 rows** ($N \\times 0 = 0$).",
          "Never attach an `ON` clause to `CROSS JOIN` (syntax error in standard SQL!)."
        ],
        workedExample: {
          title: "Generating a Product SKU Matrix (`Sizes` × `Colors`)",
          scenario:
            "`Sizes` has 3 rows (`S, M, L`) and `Colors` has 2 rows (`Red, Blue`). Run `SELECT s.size, c.color FROM Sizes s CROSS JOIN Colors c;`.",
          expectedOutcome:
            "Emits $3 \\times 2 = 6$ rows: `(S, Red), (S, Blue), (M, Red), (M, Blue), (L, Red), (L, Blue)`."
        },
        visual: {
          title: "CROSS JOIN Cartesian Product: Sizes (3) × Colors (2) = 6 Combinations",
          caption: "Every left row pairs with every right row unconditionally.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sizes (3 rows) × Colors (2 rows)",
            beforeHeaders: ["Sizes.size", "Colors.color"],
            beforeRows: [
              ["S", "Red"],
              ["M", "Blue"],
              ["L", "(Pairs with all Colors)"]
            ],
            afterTitle: "Final CROSS JOIN Output (3 × 2 = 6 Rows)",
            afterTables: [
              {
                name: "SKU Variants Matrix",
                headers: ["size", "color"],
                rows: [
                  ["S", "Red"],
                  ["S", "Blue"],
                  ["M", "Red"],
                  ["M", "Blue"],
                  ["L", "Red"],
                  ["L", "Blue"]
                ]
              }
            ]
          },
          components: [
            { label: "Cartesian Fan-Out", desc: "Output grows multiplicatively ($|R| \\times |S|$) — dangerous on large tables!" },
            { label: "Zero-Row Identity", desc: "Crossing any 1,000-row table with a 0-row table produces 0 rows." }
          ],
          walkthroughSteps: [
            "**Step 1**: Pick `S` from `Sizes` -> pair with `Red` and `Blue` (2 rows).",
            "**Step 2**: Pick `M` -> pair with `Red` and `Blue` (2 rows).",
            "**Step 3**: Pick `L` -> pair with `Red` and `Blue` (2 rows) -> 6 rows total."
          ]
        },
        examples: [
          {
            title: "Building a Zero-Filled Calendar × Store Reporting Grid",
            description: "Using `CROSS JOIN` to generate dense axis combinations before `LEFT JOIN`ing sales.",
            language: "sql",
            code: `SELECT d.cal_date, st.store_id, COALESCE(SUM(sa.amount), 0) AS revenue
FROM calendar_dates d
CROSS JOIN stores st
LEFT JOIN sales sa
  ON sa.sale_date = d.cal_date AND sa.store_id = st.store_id
GROUP BY d.cal_date, st.store_id;`,
            output: `Every store appears on every calendar date, showing 0 revenue on closed days.`
          }
        ],
        complexity: {
          timeAverage: "$O(|R| \\cdot |S|)$ to emit all pairs",
          notes: "Accidentally omitting a `WHERE` join condition on two 100k-row tables attempts $10^{10}$ rows and crashes temp space!"
        },
        prosCons: {
          advantages: [
            "Cleanly enumerates SKU combinations, calendar grids, and all-pairs matrices"
          ],
          disadvantages: [
            "Quadratic blow-up ($O(N^2)$) if misused on large tables or forgotten `ON` predicates"
          ],
          useCases: [
            "E-commerce variant generation (`size × color`), dense BI date-store scaffolds, parameter grids"
          ]
        },
        examPoints: [
          "`CROSS JOIN` corresponds directly to Relational Algebra **Cartesian Product ($R \\times S$)**.",
          "If `R` has 10 rows and `S` has 0 rows, `R CROSS JOIN S` produces **0 rows** (NOT 10!)."
        ],
        relatedConceptIds: ["dbms-sql-inner-join", "dbms-sql-self-join"],
        quickRevision: [
          {
            id: "qr-sql-cj-1",
            type: "Output-Based",
            question: "Table `A` has 4 rows and 3 columns; Table `B` has 5 rows and 2 columns. What are the row count and column count of `A CROSS JOIN B`?",
            answer: "**20 rows** ($4 \\times 5$) and **5 columns** ($3 + 2$).",
            explanation: "Cardinality multiplies; degree (column count) adds."
          },
          {
            id: "qr-sql-cj-2",
            type: "Technical",
            question: "What happens if you write `SELECT * FROM Employee CROSS JOIN Department ON Employee.dept_id = Department.dept_id;`?",
            answer: "**Syntax error** — `CROSS JOIN` cannot take an `ON` clause.",
            explanation: "Use `INNER JOIN` when an `ON` condition is present."
          }
        ]
      },
      {
        id: "dbms-sql-self-join",
        title: "SELF JOIN",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Specialized Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`SELF JOIN`** is not a separate SQL keyword—it is a regular `INNER` or `LEFT JOIN` of a **table to itself** using two distinct table aliases (e.g., `Employee e` and `Employee m`) to resolve hierarchical or peer relationships stored in the same relation.",
        whyItExists:
          "Trees and graphs (employee-to-manager org charts, prerequisite courses, flight legs) store foreign keys pointing back to the **same table's primary key**.",
        howItWorks:
          "1. Alias the same table twice (`FROM Employee e LEFT JOIN Employee m ON e.manager_id = m.emp_id`) so the engine treats them as two independent row streams.\n2. Without aliases, column names like `emp_id` and `name` are ambiguous and fail compilation!\n3. Use `LEFT JOIN` when you want the root node (e.g., CEO with `manager_id IS NULL`) preserved, or `INNER JOIN` for non-root pairs.",
        keyDetails: [
          "**Mandatory Aliasing**: You *must* assign two distinct aliases (`e` and `m`) to disambiguate columns.",
          "Use **`LEFT JOIN`** for `employee -> manager` when the top boss (`manager_id IS NULL`) must still appear in the output.",
          "A self-join handles fixed depth (1-hop manager, 2-hop skip-level manager); arbitrary-depth hierarchies require **Recursive CTEs (`WITH RECURSIVE`)**."
        ],
        workedExample: {
          title: "Resolving Employee-to-Manager Names in One `Employee` Table",
          scenario:
            "`Employee`: `(1, Rahul, mgr=NULL)`, `(2, Amit, mgr=1)`, `(3, Priya, mgr=1)`, `(4, Neha, mgr=2)`. Run `SELECT e.name AS employee, m.name AS manager FROM Employee e LEFT JOIN Employee m ON e.mgr_id = m.emp_id;`.",
          expectedOutcome:
            "Emits 4 rows: `(Rahul, NULL)`, `(Amit, Rahul)`, `(Priya, Rahul)`, and `(Neha, Amit)`."
        },
        visual: {
          title: "SELF JOIN Org-Chart Resolution (Employee e ⟕ Employee m)",
          caption: "Aliasing Employee as both e (subordinate) and m (manager) resolves mgr_id into manager names.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Single Table: Employee (Self-Referencing mgr_id -> emp_id)",
            beforeHeaders: ["emp_id", "name", "mgr_id"],
            beforeRows: [
              ["1", "Rahul", "NULL (CEO)"],
              ["2", "Amit", "1 (Reports to Rahul)"],
              ["3", "Priya", "1 (Reports to Rahul)"],
              ["4", "Neha", "2 (Reports to Amit)"]
            ],
            afterTitle: "After Employee e LEFT JOIN Employee m ON e.mgr_id = m.emp_id",
            afterTables: [
              {
                name: "Resolved Hierarchy Pairs",
                headers: ["e.emp_id", "employee (e.name)", "manager (m.name)"],
                rows: [
                  ["1", "Rahul", "NULL"],
                  ["2", "Amit", "Rahul"],
                  ["3", "Priya", "Rahul"],
                  ["4", "Neha", "Amit"]
                ]
              }
            ]
          },
          components: [
            { label: "Alias e vs m", desc: "`e` acts as child/subordinate; `m` acts as parent/manager lookup." },
            { label: "LEFT JOIN Root", desc: "Keeps CEO `Rahul` (`mgr_id = NULL`) with `manager = NULL`; `INNER JOIN` would drop him!" }
          ],
          walkthroughSteps: [
            "**Step 1**: Create two virtual views of `Employee`: `e` (worker) and `m` (manager).",
            "**Step 2**: `Rahul` has `mgr_id = NULL`, matching nobody in `m` -> `LEFT JOIN` outputs `(Rahul, NULL)`.",
            "**Step 3**: `Amit` & `Priya` (`mgr_id = 1`) match `m.emp_id = 1 (Rahul)`; `Neha` (`mgr_id = 2`) matches `Amit`."
          ]
        },
        examples: [
          {
            title: "Employees Earning More Than Their Manager (Classic Interview Query)",
            description: "Filtering across a self-join.",
            language: "sql",
            code: `SELECT e.name AS employee, e.salary AS emp_sal, m.name AS manager, m.salary AS mgr_sal
FROM Employee e
INNER JOIN Employee m ON e.mgr_id = m.emp_id
WHERE e.salary > m.salary;`,
            output: `Returns any subordinate whose salary exceeds their direct manager's salary.`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ Hash Join or $O(N \\log N)$ Indexed Loop on `emp_id` PK",
          notes: "For deep trees (all descendants of CEO), use `WITH RECURSIVE` instead of chaining $k$ self-joins."
        },
        prosCons: {
          advantages: [
            "Resolves parent-child, peer-pair (`e1.id < e2.id`), and consecutive-row comparisons cleanly"
          ],
          disadvantages: [
            "Only supports fixed hop depths (1 hop = 1 self-join); arbitrary depth needs recursive CTEs"
          ],
          useCases: [
            "Org charts (`emp -> mgr`), finding duplicate/pair combinations (`a.id < b.id`), 2-leg flight routing"
          ]
        },
        examPoints: [
          "To generate **unique unordered pairs** from 1 table (e.g., matching teammates without `(A, A)` or `(B, A)` duplicates), join with **`a.id < b.id`**!",
          "Always check whether the CEO (`mgr_id IS NULL`) should be kept (`LEFT JOIN`) or omitted (`INNER JOIN`)."
        ],
        relatedConceptIds: ["dbms-sql-left-join", "dbms-sql-inner-join", "dbms-sql-non-equi-join"],
        quickRevision: [
          {
            id: "qr-sql-sj-1",
            type: "Scenario",
            question: "You want all distinct pairs of distinct employees in the same department, without `(Rahul, Rahul)` or both `(Rahul, Priya)` and `(Priya, Rahul)`. What `ON` condition do you write?",
            answer: "`ON e1.dept_id = e2.dept_id AND e1.emp_id < e2.emp_id`.",
            explanation: "Strict inequality `<` eliminates both self-pairs (`=`) and symmetric reversed duplicates (`>`)."
          },
          {
            id: "qr-sql-sj-2",
            type: "Conceptual",
            question: "Why is `LEFT JOIN` usually safer than `INNER JOIN` when listing every employee along with their manager's name?",
            answer: "Because top-level executives (`mgr_id IS NULL`) have no manager row and would disappear under `INNER JOIN`.",
            explanation: "`LEFT JOIN` preserves the root node with `manager_name = NULL`."
          }
        ]
      },
      {
        id: "dbms-sql-natural-join",
        title: "NATURAL JOIN",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Equi vs Natural Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`NATURAL JOIN`** automatically joins two tables on **all columns sharing identical names and compatible types**, eliminating duplicate join columns in the output (matching Relational Algebra's $R \\bowtie S$) — without writing an `ON` clause.",
        whyItExists:
          "Provides concise shorthand matching formal Relational Algebra notation when foreign keys and primary keys share exact column names (`dept_id`).",
        howItWorks:
          "1. Inspects schemas of `R` and `S` to find every column name present in **both** tables (e.g., `dept_id`).\n2. Automatically generates an equality predicate across *all* shared columns (`R.col1 = S.col1 AND R.col2 = S.col2 ...`).\n3. Outputs each shared join column **only once** instead of twice.\n4. **Dangerous Hidden Trap**: If both tables happen to have unrelated columns with the same name (like `name`, `created_at`, or `updated_by`), `NATURAL JOIN` silently joins on those too — returning 0 rows!",
        keyDetails: [
          "`NATURAL JOIN` forbids an `ON` or `USING` clause.",
          "If `R` and `S` share **zero** common column names, `NATURAL JOIN` silently degrades into a **`CROSS JOIN`** ($|R| \\times |S|$ rows!).",
          "Safe middle ground: **`JOIN ... USING (dept_id)`** explicitly names the shared join column while still deduplicating `dept_id` in the output."
        ],
        workedExample: {
          title: "`Employee NATURAL JOIN Department` Clean Match vs `updated_at` Trap",
          scenario:
            "`Employee(emp_id, emp_name, dept_id)` and `Department(dept_id, department)` share ONLY `dept_id`. Execute `SELECT * FROM Employee NATURAL JOIN Department;`.",
          expectedOutcome:
            "Automatically joins on `Employee.dept_id = Department.dept_id`, returning 2 rows (`Rahul -> IT`, `Amit -> HR`) with **4 columns** (`dept_id, emp_id, emp_name, department` — `dept_id` appears once!)."
        },
        visual: {
          title: "NATURAL JOIN Automatic Column Matching & Column Deduplication",
          caption: "Shared column dept_id becomes the implicit join key and appears only once in the output.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Employee (emp_id, emp_name, dept_id) ⋈ Department (dept_id, department)",
            beforeHeaders: ["Table", "Columns", "Shared Column?"],
            beforeRows: [
              ["Employee", "emp_id, emp_name, dept_id", "dept_id (Match!)"],
              ["Department", "dept_id, department", "dept_id (Match!)"]
            ],
            afterTitle: "Final NATURAL JOIN Output (4 Columns — dept_id Deduplicated!)",
            afterTables: [
              {
                name: "Employee NATURAL JOIN Department",
                headers: ["dept_id (Once!)", "emp_id", "emp_name", "department"],
                rows: [
                  ["101", "1", "Rahul", "IT"],
                  ["102", "2", "Amit", "HR"]
                ]
              }
            ]
          },
          components: [
            { label: "Single `dept_id`", desc: "Unlike `INNER JOIN`, `NATURAL JOIN` projects common columns only once." },
            { label: "Schema Fragility", desc: "Adding an `updated_at` column to `Department` later silently breaks the join condition!" }
          ],
          walkthroughSteps: [
            "**Step 1**: DBMS compares schemas and discovers `dept_id` is common to both tables.",
            "**Step 2**: Implicitly runs equality `Employee.dept_id = Department.dept_id` (`101` and `102` match).",
            "**Step 3**: Emits `dept_id` once alongside `emp_id, emp_name, department` (4 columns instead of 5)."
          ]
        },
        examples: [
          {
            title: "`NATURAL JOIN` vs Safer `JOIN ... USING (dept_id)`",
            description: "Why production SQL prefers explicit `USING` or `ON` over `NATURAL JOIN`.",
            language: "sql",
            code: `-- Concise, but fragile if schemas add matching metadata columns (created_at)
SELECT * FROM Employee NATURAL JOIN Department;

-- Safer alternative: explicit key + still deduplicates dept_id!
SELECT * FROM Employee INNER JOIN Department USING (dept_id);`,
            output: `dept_id | emp_id | emp_name | department
--------+--------+----------+-----------
  101   |   1    | Rahul    | IT
  102   |   2    | Amit     | HR`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Join (same physical engine plan as `INNER JOIN`)",
          notes: "Only differs in compile-time binding and column projection, not runtime join algorithm."
        },
        prosCons: {
          advantages: [
            "Ultra-concise syntax matching Relational Algebra's Natural Join ($\\bowtie$)"
          ],
          disadvantages: [
            "Brittle in production: adding `created_at` or `name` to both tables silently corrupts query output",
            "Zero shared columns silently turns into a full `CROSS JOIN`"
          ],
          useCases: [
            "Academic Relational Algebra exercises, quick ad-hoc exploration on clean schemas"
          ]
        },
        examPoints: [
          "**Classic GATE Trap 1**: If `R(A, B)` and `S(C, D)` have **no common attributes**, `R NATURAL JOIN S` produces **`R × S` (`CROSS JOIN`)**!",
          "**Classic GATE Trap 2**: `R(A, B) NATURAL JOIN S(B, C)` has **3 columns** (`A, B, C`), whereas `R INNER JOIN S ON R.B = S.B` (`SELECT *`) has **4 columns** (`A, R.B, S.B, C`)!"
        ],
        relatedConceptIds: ["dbms-sql-equi-join", "dbms-sql-inner-join", "dbms-sql-cross-join"],
        quickRevision: [
          {
            id: "qr-sql-nj-1",
            type: "Output-Based",
            question: "Table `R(id, name)` has 3 rows and `S(dept_id, name)` has 3 rows, with `R.name` = employee names and `S.name` = department names. What does `R NATURAL JOIN S` join on?",
            answer: "It silently joins on **`R.name = S.name`** (likely returning **0 rows**!), because `name` is the common column name!",
            explanation: "This illustrates why `NATURAL JOIN` is avoided in production SQL."
          },
          {
            id: "qr-sql-nj-2",
            type: "Technical",
            question: "What happens if two tables `R(a, b)` and `S(c, d)` share zero column names and you run `SELECT * FROM R NATURAL JOIN S;`?",
            answer: "It degrades into a **`CROSS JOIN`** returning $|R| \\times |S|$ rows.",
            explanation: "Zero shared attributes means zero equality predicates — every pair satisfies the empty conjunction."
          }
        ]
      },
      {
        id: "dbms-sql-equi-join",
        title: "Equi Join",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Equi vs Natural Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "An **Equi Join** is any join whose condition uses **only the equality operator (`=`)** to match columns across two tables (explicitly via `ON` or `WHERE`), **retaining both join columns** in the full (`SELECT *`) output even when their values are identical.",
        whyItExists:
          "Explicitly specifies which columns should equate—working cleanly even when the foreign key and primary key have **different names** (e.g., `e.department_code = d.id`) without falling into `NATURAL JOIN` traps.",
        howItWorks:
          "1. Evaluates an equality predicate `R.colA = S.colB` (can join identically named or differently named columns).\n2. Supports single or composite equality (`ON a.tenant = b.tenant AND a.id = b.id`).\n3. With `SELECT *`, **both** `R.colA` and `S.colB` appear in the result set (unlike `NATURAL JOIN`, which collapses them).\n4. Unlocks fast **Hash Join** and **Sort-Merge Join** algorithms that depend strictly on `=` keys.",
        keyDetails: [
          "Equi Join is a **superset** of Natural Join in capability (every `NATURAL JOIN` is an equi-join plus duplicate-column removal, whereas an Equi Join can match differently named columns like `e.dept_code = d.id`).",
          "Any join using `<`, `>`, `<=`, `>=`, `<>`, or `BETWEEN` is a **Non-Equi Join**, NOT an Equi Join.",
          "`SELECT *` from an Equi Join preserves **both** `e.dept_id` and `d.dept_id`."
        ],
        workedExample: {
          title: "Equi Join Retaining Both Join Columns (`e.dept_id` and `d.dept_id`)",
          scenario:
            "Run `SELECT * FROM Employee e JOIN Department d ON e.dept_id = d.dept_id;` on `Employee` (`1 Rahul 101`, `2 Amit 102`, `3 Priya 103`) and `Department` (`101 IT`, `102 HR`, `104 Finance`).",
          expectedOutcome:
            "Matches `101` and `102` (2 rows), keeping **all 5 columns** (`e.emp_id, e.name, e.dept_id, d.dept_id, d.department`) — unlike `NATURAL JOIN` which outputs 4 columns!"
        },
        visual: {
          title: "Equi Join (SELECT *): Retaining Both Equality Columns",
          caption: "Equi Join matches via `=` and keeps both e.dept_id and d.dept_id columns in SELECT *.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Employee (3 cols) ⋈ Department (2 cols) ON e.dept_id = d.dept_id",
            beforeHeaders: ["e.emp_id", "e.name", "e.dept_id", "=", "d.dept_id", "d.department"],
            beforeRows: [
              ["1", "Rahul", "101", "=", "101", "IT (Match)"],
              ["2", "Amit", "102", "=", "102", "HR (Match)"],
              ["3", "Priya", "103", "≠", "104 (Finance)", "Excluded"]
            ],
            afterTitle: "Final Equi Join SELECT * Output (2 Rows, ALL 5 Columns Kept)",
            afterTables: [
              {
                name: "Equi Join Full Column Projection",
                headers: ["e.emp_id", "e.name", "e.dept_id", "d.dept_id", "d.department"],
                rows: [
                  ["1", "Rahul", "101", "101", "IT"],
                  ["2", "Amit", "102", "102", "HR"]
                ]
              }
            ]
          },
          components: [
            { label: "5 Columns vs 4 Columns", desc: "Equi Join keeps both `e.dept_id` and `d.dept_id`; `NATURAL JOIN` removes one." },
            { label: "Hash Join Eligible", desc: "Because the operator is strictly `=`, the engine can build an $O(1)$ hash map on `dept_id`." }
          ],
          walkthroughSteps: [
            "**Step 1**: Evaluate equality `e.dept_id = d.dept_id`.",
            "**Step 2**: Rows `101` (`Rahul`/`IT`) and `102` (`Amit`/`HR`) satisfy equality; `103` and `104` drop.",
            "**Step 3**: `SELECT *` emits all 5 columns (`3 + 2`) with both `dept_id` columns intact."
          ]
        },
        examples: [
          {
            title: "Equi Join Across Differently Named Columns",
            description: "Impossible with `NATURAL JOIN`, trivial with Equi Join.",
            language: "sql",
            code: `SELECT e.emp_id, e.name, e.assigned_dept, d.id, d.department
FROM Staff e
INNER JOIN Department d
  ON e.assigned_dept = d.id;`,
            output: `Matches Staff.assigned_dept = Department.id cleanly with explicit column disambiguation.`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ Hash Join or $O(N \\log N + M \\log M)$ Sort-Merge Join",
          notes: "Only equality (`=`) joins can use Hash Joins!"
        },
        prosCons: {
          advantages: [
            "Explicit join keys survive schema additions safely and unlock $O(N + M)$ Hash Joins"
          ],
          disadvantages: [
            "`SELECT *` duplicates the join key column unless columns are explicitly projected"
          ],
          useCases: [
            "99% of production relational joins (`FK = PK`, multi-tenant composite key joins)"
          ]
        },
        comparisonTable: {
          title: "Equi Join vs Natural Join",
          headers: ["Feature", "Equi Join (`ON e.k = d.k`)", "Natural Join (`NATURAL JOIN`)"],
          rows: [
            ["Column Names Must Match?", "No (`e.dept_fk = d.id` works)", "Yes (joins ALL shared names)"],
            ["Duplicate Join Column in `SELECT *`?", "Kept (both `e.k` and `d.k`)", "Eliminated (projected once)"],
            ["Schema Evolution Safe?", "Yes", "No (new shared column breaks join)"]
          ]
        },
        examPoints: [
          "Equi Join is a **Theta Join ($R \\bowtie_\\theta S$)** restricted solely to the equality operator (`=`).",
          "Key exam difference between **Equi Join** and **Natural Join**: column name requirement + duplicate column removal in `SELECT *`."
        ],
        relatedConceptIds: ["dbms-sql-natural-join", "dbms-sql-non-equi-join", "dbms-sql-inner-join"],
        quickRevision: [
          {
            id: "qr-sql-ej-1",
            type: "Comparison",
            question: "`R(a, b)` and `S(b, c)` are joined on `b`. How many columns appear in `SELECT * FROM R JOIN S ON R.b = S.b;` vs `SELECT * FROM R NATURAL JOIN S;`?",
            answer: "Equi Join outputs **4 columns** (`a, R.b, S.b, c`); Natural Join outputs **3 columns** (`a, b, c`).",
            explanation: "Equi Join retains both `b` columns; Natural Join deduplicates the common column."
          },
          {
            id: "qr-sql-ej-2",
            type: "Conceptual",
            question: "Can `NATURAL JOIN` join `orders.buyer_id` to `users.user_id`?",
            answer: "**No** — their column names differ (`buyer_id` vs `user_id`), so you must use an explicit **Equi Join (`ON o.buyer_id = u.user_id`)**.",
            explanation: "Without shared column names, `NATURAL JOIN` degenerates into a `CROSS JOIN`!"
          }
        ]
      },
      {
        id: "dbms-sql-non-equi-join",
        title: "Non-Equi Join",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Specialized Joins",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Non-Equi Join** is a join whose `ON` condition uses comparison operators **other than equality (`=`)**—such as `<`, `<=`, `>`, `>=`, `<>`, or `BETWEEN`—to match rows across intervals, thresholds, or ordered pairs.",
        whyItExists:
          "Lookup tables for tax brackets, salary bands, shipping weight tiers, and time-window overlaps (`event_time BETWEEN start_ts AND end_ts`) cannot be matched by exact equality.",
        howItWorks:
          "1. Evaluates a range or inequality condition such as `e.salary BETWEEN g.low_sal AND g.high_sal`.\n2. **Physical Execution**: Cannot use a **Hash Join** (hashing only checks exact `=`) — engine uses **Nested-Loop Join** or **Index Range / Merge Inequality Scan**.\n3. Also powers **pair-generation** self-joins (`e1.emp_id < e2.emp_id`) and **running-total** triangular joins (`t2.day <= t1.day`).",
        keyDetails: [
          "Hash Joins **do NOT work** on pure non-equi predicates (`<`, `>`, `BETWEEN`).",
          "Always verify salary/tax bands are **mutually disjoint** (`[30000..49999]`, `[50000..69999]`) — overlapping bounds duplicate rows!",
          "Triangular self-joins (`ON a.date >= b.date`) compute cumulative metrics in $O(N^2)$ (prefer SQL Window Functions `SUM(...) OVER (ORDER BY date)` for $O(N)$!)."
        ],
        workedExample: {
          title: "Assigning Salary Grades via `BETWEEN low_sal AND high_sal`",
          scenario:
            "`Employees`: `(Rahul, 45000)`, `(Amit, 62000)`, `(Priya, 85000)`. `Salary_Grades`: `(C, 30000, 49999)`, `(B, 50000, 69999)`, `(A, 70000, 120000)`. Join with `e.salary BETWEEN g.low_sal AND g.high_sal`.",
          expectedOutcome:
            "Maps `Rahul (45k) -> Grade C`, `Amit (62k) -> Grade B`, and `Priya (85k) -> Grade A`."
        },
        visual: {
          title: "Non-Equi Join Range Mapping: Salary -> Salary_Grades",
          caption: "BETWEEN matches each scalar salary into its enclosing [low_sal, high_sal] band.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Employees (45k, 62k, 85k) ⋈ Salary_Grades (C:30k-49.9k, B:50k-69.9k, A:70k-120k)",
            beforeHeaders: ["name", "salary", "Matching Range Predicate"],
            beforeRows: [
              ["Rahul", "45000", "45000 BETWEEN 30000 AND 49999 -> C"],
              ["Amit", "62000", "62000 BETWEEN 50000 AND 69999 -> B"],
              ["Priya", "85000", "85000 BETWEEN 70000 AND 120000 -> A"]
            ],
            afterTitle: "Final Non-Equi Join Output (3 Rows)",
            afterTables: [
              {
                name: "Employee Grade Assignment",
                headers: ["name", "salary", "grade"],
                rows: [
                  ["Rahul", "45000", "C"],
                  ["Amit", "62000", "B"],
                  ["Priya", "85000", "A"]
                ]
              }
            ]
          },
          components: [
            { label: "Range Predicate", desc: "`BETWEEN low_sal AND high_sal` checks two inequalities (`>=` and `<=`) without `=`." },
            { label: "No Hash Join", desc: "Optimizer executes Nested Loop or B+ tree range lookup instead of hashing." }
          ],
          walkthroughSteps: [
            "**Step 1**: `Rahul (45000)` tests all 3 grade bands and matches only `C [30000..49999]`.",
            "**Step 2**: `Amit (62000)` falls inside `B [50000..69999]`.",
            "**Step 3**: `Priya (85000)` falls inside `A [70000..120000]`, emitting 3 graded rows."
          ]
        },
        examples: [
          {
            title: "Range Join for Salary Bands & Overlap Detection",
            description: "Assigning grades and finding overlapping hotel bookings.",
            language: "sql",
            code: `-- 1. Salary Band Lookup
SELECT e.name, e.salary, g.grade
FROM Employees e
JOIN Salary_Grades g
  ON e.salary BETWEEN g.low_sal AND g.high_sal;

-- 2. Detecting Overlapping Date Bookings (Non-Equi Self Join)
SELECT b1.booking_id AS b1, b2.booking_id AS b2
FROM bookings b1
JOIN bookings b2
  ON b1.room_id = b2.room_id
 AND b1.booking_id < b2.booking_id
 AND b1.start_date < b2.end_date
 AND b1.end_date > b2.start_date;`,
            output: `Assigns C/B/A grades cleanly; second query catches conflicting double-booked rooms.`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\cdot M)$ Nested Loop (or $O(N \\log M)$ if right side uses B+ tree / interval index)",
          notes: "Cannot use $O(N + M)$ Hash Join; keep range lookup tables small or indexed."
        },
        prosCons: {
          advantages: [
            "Solves tier/bracket mapping, interval overlaps, and unique pair generation cleanly"
          ],
          disadvantages: [
            "Falls back to Nested Loops ($O(N \\cdot M)$) on large tables unless indexed with range/GiST indexes"
          ],
          useCases: [
            "Tax brackets, grading rubrics, calendar/booking conflict detection, time-window event attribution"
          ]
        },
        examPoints: [
          "Interval overlap formula between `[s1, e1]` and `[s2, e2]`: **`s1 < e2 AND e1 > s2`** (classic Non-Equi Join interview pattern!).",
          "Hash Join is **never** applicable to a pure Non-Equi Join."
        ],
        relatedConceptIds: ["dbms-sql-equi-join", "dbms-sql-self-join", "dbms-sql-operators"],
        quickRevision: [
          {
            id: "qr-sql-nej-1",
            type: "Technical",
            question: "Why can't a query optimizer use a **Hash Join** for `Employees JOIN Grades ON e.salary BETWEEN g.low AND g.high`?",
            answer: "Because hash tables only support exact **equality (`=`)** key lookups, whereas `BETWEEN` is a range inequality (`>=` and `<=`).",
            explanation: "The optimizer uses Nested Loops or B+ tree range scans instead."
          },
          {
            id: "qr-sql-nej-2",
            type: "Scenario",
            question: "What happens if `Salary_Grades` accidentally defines `B: [50000..70000]` and `A: [70000..120000]` (overlapping boundary `70000`) for an employee earning `70000`?",
            answer: "That employee matches **both** `B` and `A` and appears **twice** in the output!",
            explanation: "Always define contiguous half-open intervals or disjoint integer bounds (`..69999` and `70000..`)."
          }
        ]
      },
      {
        id: "dbms-sql-join-vs-subquery",
        title: "JOIN vs Subquery",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Query Strategy & Trade-offs",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`JOIN`** combines columns from multiple relations horizontally into one flat row stream, whereas a **Subquery** (nested `SELECT` inside `WHERE`, `FROM`, or `SELECT`) evaluates a nested result—either filtering existence (**Semi-Join**: `EXISTS` / `IN`) or computing scalar/derived summaries.",
        whyItExists:
          "Many SQL problems can be solved by *either* a `JOIN` or a Subquery, yet picking the wrong one can cause **accidental row multiplication (`1:N`)**, **`NOT IN + NULL` bugs**, or slow **correlated $O(N \\cdot M)$ loops**.",
        howItWorks:
          "1. **Filtering Existence (`EXISTS` vs `INNER JOIN`)**: If Department `101` has 2 employees, `Department JOIN Employee` returns `101` **twice** (requiring `DISTINCT`), whereas `WHERE EXISTS (...)` acts as a **Semi-Join** returning `101` **once** and short-circuiting on the first match!\n2. **Negation (`NOT EXISTS` vs `NOT IN` vs `LEFT JOIN ... IS NULL`)**: `NOT EXISTS` and `LEFT JOIN ... IS NULL` handle `NULL`s safely; `NOT IN (subquery)` silently returns **0 rows** if the subquery emits even one `NULL`!\n3. **Multi-Column Retrieval**: Need columns from *both* tables $\\implies$ use **`JOIN`** (a subquery in `WHERE` cannot expose right-table columns in `SELECT`).\n4. **Correlated Subquery**: References outer row (`WHERE e.salary > (SELECT AVG(salary) FROM emp WHERE dept_id = e.dept_id)`) — runs per outer row unless optimizer decorrelates it into a `JOIN`.",
        keyDetails: [
          "Need columns from both tables $\\implies$ **`JOIN`**.",
          "Need existence check (`1:N` without duplicating parent rows) $\\implies$ **`EXISTS` / `IN`** (Semi-Join).",
          "Need non-existence check safely when `NULL`s may exist $\\implies$ **`NOT EXISTS`** or **`LEFT JOIN ... WHERE r.pk IS NULL`** (NEVER bare `NOT IN` on nullable columns!)."
        ],
        workedExample: {
          title: "Finding Departments With At Least One Employee: `JOIN` Duplication vs `EXISTS` Semi-Join",
          scenario:
            "`Department`: `(101 IT), (102 HR), (104 Finance)`. `Employee`: `(1 Rahul 101), (2 Amit 102), (3 Priya 101)`. Find departments that have >= 1 employee.",
          expectedOutcome:
            "`Department INNER JOIN Employee` emits **`101 IT` TWICE** (because Rahul & Priya both work in 101). `WHERE EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id)` emits **`101 IT` and `102 HR` ONCE each** without `DISTINCT`!"
        },
        visual: {
          title: "JOIN Duplication vs EXISTS Semi-Join Short-Circuit",
          caption: "INNER JOIN multiplies parent rows by N matches; EXISTS stops at the first match and never duplicates.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "inp",
                title: "Dept 101 (IT)",
                items: ["Matches in Employee:", "1: Rahul (101)", "3: Priya (101)"],
                tone: "neutral"
              },
              {
                id: "jn",
                title: "INNER JOIN",
                subtitle: "Emits ALL matches",
                items: ["(101, IT, Rahul)", "(101, IT, Priya)", "2 rows -> needs DISTINCT!"],
                tone: "warn"
              },
              {
                id: "ex",
                title: "WHERE EXISTS (...)",
                subtitle: "Semi-Join (Early Stop)",
                items: ["Sees Rahul -> TRUE!", "Skips Priya", "Emits (101, IT) ONCE!"],
                tone: "success"
              }
            ],
            links: [
              { from: "inp", to: "jn", label: "Cartesian match" },
              { from: "inp", to: "ex", label: "Boolean test" }
            ]
          },
          components: [
            { label: "Semi-Join (`EXISTS`)", desc: "Stops scanning `Employee` on the first match for `101` and never inflates parent row count." },
            { label: "Derived Subquery (`FROM`) ", desc: "Pre-aggregating `Employee` in a subquery (`GROUP BY dept_id`) prevents `1:N` fan-out before joining." }
          ],
          walkthroughSteps: [
            "**Step 1**: Department `101 (IT)` has 2 matching employees (`Rahul`, `Priya`).",
            "**Step 2**: `INNER JOIN` outputs `101 IT` twice, forcing extra `DISTINCT` deduplication.",
            "**Step 3**: `EXISTS` short-circuits immediately on `Rahul`, emitting `(101, IT)` cleanly once."
          ]
        },
        examples: [
          {
            title: "Safe `EXISTS` / `NOT EXISTS` vs `JOIN` for Multi-Table Output",
            description: "Choosing the right tool per query goal.",
            language: "sql",
            code: `-- 1. Semi-Join (No duplicates!): Departments that have employees
SELECT d.dept_id, d.department
FROM Department d
WHERE EXISTS (
  SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id
);

-- 2. Safe Anti-Join: Departments with ZERO employees (Immune to NULL!)
SELECT d.dept_id, d.department
FROM Department d
WHERE NOT EXISTS (
  SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id
);`,
            output: `Query 1: (101, IT), (102, HR). Query 2: (104, Finance).`
          }
        ],
        complexity: {
          timeAverage: "Modern optimizers (PostgreSQL, MySQL 8, SQL Server) rewrite uncorrelated `IN`/`EXISTS` into $O(N + M)$ Hash Semi-Joins; naive correlated subqueries in `SELECT` risk $O(N \\cdot M)$.",
          notes: "Pre-aggregating inside a `FROM (SELECT ... GROUP BY ...)` subquery or CTE is often faster than joining raw `1:N` tables and grouping afterward."
        },
        prosCons: {
          advantages: [
            "`JOIN`: Exposes columns from all joined tables cleanly in one flat plan",
            "`EXISTS` / Subquery: Prevents `1:N` row duplication and expresses `NOT EXISTS` / `> AVG()` cleanly"
          ],
          disadvantages: [
            "Correlated scalar subqueries inside `SELECT` list execute once per outer row if not decorrelated",
            "`NOT IN (subquery)` silently fails on any `NULL` value"
          ],
          useCases: [
            "`JOIN`: Fetching order + customer + product columns",
            "`EXISTS`/`NOT EXISTS`: Permission checks, existence filters, above-group-average queries"
          ]
        },
        comparisonTable: {
          title: "JOIN vs Subquery (IN / EXISTS)",
          headers: ["Criterion", "JOIN", "Subquery (EXISTS / IN)"],
          rows: [
            ["Columns Returned", "From ALL joined tables", "Outer table only"],
            ["1:N Parent Duplication?", "Yes (needs `DISTINCT`)", "No (Semi-Join stops at 1st match)"],
            ["Negation + NULL Safety", "`LEFT JOIN ... IS NULL` (Safe)", "`NOT EXISTS` (Safe) vs `NOT IN` (TRAP!)"],
            ["Aggregation Isolation", "Risk of fan-out across 2 children", "Pre-aggregates cleanly before outer join"]
          ]
        },
        examPoints: [
          "**Golden Anti-Join Rule**: Prefer **`NOT EXISTS`** or **`LEFT JOIN ... WHERE right.pk IS NULL`** over `NOT IN (SELECT ...)` whenever the subquery column can contain `NULL`!",
          "Modern optimizers often compile `JOIN` and uncorrelated `IN`/`EXISTS` to the **same** physical Hash/Merge Semi-Join plan, except `SELECT`-list correlated subqueries."
        ],
        relatedConceptIds: ["dbms-sql-inner-join", "dbms-sql-left-join", "dbms-sql-null-handling"],
        quickRevision: [
          {
            id: "qr-sql-jvs-1",
            type: "Comparison",
            question: "When querying `Departments` that have at least one employee, why is `WHERE EXISTS (...)` cleaner than `INNER JOIN Employee`?",
            answer: "`EXISTS` returns each matching department **once** (semi-join), whereas `INNER JOIN` duplicates a department $k$ times if it has $k$ employees.",
            explanation: "With `EXISTS`, you avoid paying an extra `DISTINCT` sort/hash pass."
          },
          {
            id: "qr-sql-jvs-2",
            type: "Output-Based",
            question: "`Employee.dept_id` has `[101, 102, NULL]`. What does `SELECT * FROM Department WHERE dept_id NOT IN (SELECT dept_id FROM Employee);` return?",
            answer: "**0 rows (empty set)** — even `104 Finance` disappears!",
            explanation: "`104 NOT IN (101, 102, NULL)` evaluates `104 <> 101 AND 104 <> 102 AND 104 <> NULL`, which equals `TRUE AND TRUE AND UNKNOWN` = **`UNKNOWN`**!"
          }
        ]
      }
    ]
  }
];
