import { CoreCSTopic } from "@/types/core-cs";

// Standalone SEBI Grade A IT SQL Repository (slug: "sql")
// Canonical regulatory/financial schema used consistently across all modules:
//
// departments(dept_id PK, dept_name, location, budget_lakh) — 4 rows (dept 40 Legal has 0 employees)
//   (10, 'Surveillance', 'Mumbai', 120), (20, 'Enforcement', 'Mumbai', 95),
//   (30, 'Market Data', 'Bengaluru', 150), (40, 'Legal', 'Delhi', 60)
//
// employees(emp_id PK, emp_name, dept_id FK->departments, role, salary, bonus, manager_id FK->employees) — 6 rows
//   (101, 'Asha',   10,   'Analyst',  90000,  10000, NULL)
//   (102, 'Rohan',  10,   'Officer',  75000,  NULL,  101)
//   (103, 'Meera',  20,   'Analyst',  90000,  12000, 101)
//   (104, 'Vikram', 30,   'Engineer', 110000, 15000, 101)
//   (105, 'Kabir',  30,   'Analyst',  75000,  NULL,  104)
//   (106, 'Nisha',  NULL, 'Trainee',  50000,  NULL,  102)
//
// trades(trade_id PK, emp_id FK->employees, symbol, side, qty, price, trade_date, status) — 6 rows
//   ('T1', 101,  'TCS',      'BUY',  100, 3500, '2026-01-10', 'SETTLED')
//   ('T2', 101,  'INFY',     'SELL',  50, 1600, '2026-01-11', 'SETTLED')
//   ('T3', 103,  'TCS',      'BUY',  200, 3520, '2026-01-12', 'PENDING')
//   ('T4', 104,  'HDFCBANK', 'BUY',  150, 1700, '2026-01-12', 'SETTLED')
//   ('T5', 104,  'INFY',     'BUY',   80, 1620, '2026-01-13', 'CANCELLED')
//   ('T6', NULL, 'RELIANCE', 'SELL',  60, 2800, '2026-01-14', 'PENDING')
//
// orders(order_id PK, emp_id FK->employees, symbol, side, qty, order_status) — 5 rows
//   ('O1', 101, 'TCS',      'BUY',  100, 'FILLED')
//   ('O2', 102, 'SBIN',     'BUY',  300, 'OPEN')
//   ('O3', 104, 'HDFCBANK', 'BUY',  150, 'FILLED')
//   ('O4', 105, 'WIPRO',    'SELL', 120, 'OPEN')
//   ('O5', 106, 'TCS',      'SELL',  40, 'REJECTED')

export const SQL_REPO_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Querying, Views & Schema/Data Modification (3 concepts)
  // ============================================================================
  {
    id: "sqlr-topic-core",
    title: "1. Querying, Views & Schema/Data Modification",
    moduleId: "sqlr-mod-core",
    moduleTitle: "Module 1 · Querying, Views & Schema/Data Modification",
    summary:
      "Master SQL's logical query execution pipeline, virtual and materialized views with WITH CHECK OPTION, exact DDL/DML semantics of TRUNCATE, DELETE, UPDATE and DROP, and safe schema evolution with ALTER TABLE.",
    concepts: [
      // ------------------------------------------------------------------------
      // 1. SELECT and VIEW
      // ------------------------------------------------------------------------
      {
        id: "sqlr-select-view",
        title: "SELECT and VIEW",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "Query Execution & Views",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "SELECT", "VIEW", "Logical Execution Order", "SEBI Phase I"],
        definition:
          "**`SELECT`** is SQL's declarative **Data Query Language (DQL)** statement used to project, compute, filter, deduplicate, and sort rows from one or more tables or views. A **`VIEW`** is a named **virtual table** defined by a stored `SELECT` query — it holds **no row data of its own** (unlike a **materialized view**), presenting a fresh, customized window over underlying base tables whenever queried.",
        whyItExists:
          "Without declarative `SELECT`, every analyst would have to write procedural loops to pull records and risk inconsistent filtering logic. Without `VIEW`s, organizations would have to copy sensitive tables like `employees` or repeat complex 5-table regulatory reporting joins in dozens of dashboards — causing **data duplication**, **stale copies**, and **excessive privilege exposure** (e.g., exposing salaries when a team only needs names and departments).",
        howItWorks:
          "1. **Written Order vs Logical Execution Order (CRITICAL!)**:\nYou *write* clauses as `SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT/OFFSET`, but the SQL engine *logically evaluates* them in a very different order:\n   - **Step 1 (`FROM` / `JOIN` / `ON`)**: Build the working rowset from base tables/views and join predicates.\n   - **Step 2 (`WHERE`)**: Filter individual rows (rows failing or returning `UNKNOWN` are dropped). `SELECT` aliases do **not** exist yet!\n   - **Step 3 (`GROUP BY`)**: Partition surviving rows into groups.\n   - **Step 4 (`HAVING`)**: Filter entire groups using aggregate conditions.\n   - **Step 5 (`SELECT`)**: Evaluate projections, expressions (`salary + COALESCE(bonus, 0)`), and assign **column aliases**.\n   - **Step 6 (`DISTINCT`)**: Eliminate duplicate output rows (treating two `NULL` values as equal for deduplication!).\n   - **Step 7 (`ORDER BY`)**: Sort the final output set (`ASC` default, `DESC` descending). `SELECT` aliases **are** visible here!\n   - **Step 8 (`LIMIT` / `OFFSET` / `FETCH FIRST`)**: Slice the top/paginated rows.\n\n2. **Projections, Expressions, Aliases & `DISTINCT`**:\n   - `SELECT col1 AS alias1` renames the output column (note: `AS` is optional for columns and table aliases in standard SQL, though preferred for clarity).\n   - `DISTINCT` applies to the **entire projected tuple** (`SELECT DISTINCT dept_id, role`), NOT just the first column!\n   - In `ORDER BY`, `SELECT DISTINCT` enforces that every sort expression must appear in the `SELECT` list (otherwise duplicate collapsing makes the sort order ambiguous).\n   - `NULL` sorting varies by dialect: **PostgreSQL / Oracle** place `NULL`s **last** on `ASC` and **first** on `DESC`; **MySQL / SQL Server** place `NULL`s **first** on `ASC` and **last** on `DESC`. Use `NULLS FIRST` / `NULLS LAST` explicitly when supported.\n\n3. **Creating and Managing Views (`CREATE VIEW`)**:\n   - Syntax: `CREATE [OR REPLACE] VIEW view_name AS SELECT ... [WITH [LOCAL | CASCADED] CHECK OPTION];`\n   - **Query Rewrite (View Resolution)**: When you run `SELECT * FROM v_surveillance_emp`, the DBMS merges the view's stored definition into your query AST, optimizes the combined query, and reads directly from base table `employees`.\n   - **`WITH CHECK OPTION`**: Prevents `INSERT` or `UPDATE` through the view if the resulting row would **disappear from the view's `WHERE` filter** (e.g., inserting a `dept_id = 30` employee through a `WHERE dept_id = 10` view). `CASCADED` (default in ANSI SQL / MySQL) checks all underlying view conditions; `LOCAL` checks only the current view's predicate (and underlying views defined with their own check option).\n\n4. **Updatable vs Non-Updatable Views**:\n   - A **simple view** maps 1-to-1 to rows of a single base table and is generally **updatable** (`INSERT`/`UPDATE`/`DELETE`) provided it includes every `NOT NULL` column without a default (for `INSERT`).\n   - A view becomes **non-updatable** if its query contains any of: `DISTINCT`, `GROUP BY`, `HAVING`, aggregate functions (`SUM`, `COUNT`, `AVG`), set operations (`UNION`, `INTERSECT`, `EXCEPT`), window functions, `LIMIT`/`OFFSET`, or unresolvable computed columns (`salary + 1000`). Multi-table join views are read-only in standard SQL (Oracle allows updating only the *key-preserved* table; PostgreSQL allows `INSTEAD OF` triggers).\n\n5. **Simple vs Complex vs Materialized Views**:\n   - **Materialized View (MV)**: Unlike a standard virtual view, an MV **physically stores** the query result on disk (and can be indexed!). Reads are lightning-fast for analytical dashboards, but data can go **stale** until refreshed (`REFRESH MATERIALIZED VIEW`, `ON DEMAND` vs `ON COMMIT`).",
        keyDetails: [
          "**Alias Trap**: `SELECT salary * 12 AS annual_sal FROM employees WHERE annual_sal > 900000` **fails** with unknown column because `WHERE` executes before `SELECT`; the same alias works in `ORDER BY annual_sal DESC`.",
          "**`DISTINCT` Covers the Whole Row**: `SELECT DISTINCT dept_id, role FROM employees` deduplicates `(dept_id, role)` pairs, not `dept_id` alone — and multiple `NULL` values collapse into a single `NULL`.",
          "**`ORDER BY` + `DISTINCT` Rule**: Sorting on a column omitted from `SELECT DISTINCT` raises an error because collapsed duplicates no longer have a single deterministic value for that column.",
          "**Virtual View Storage**: A regular `CREATE VIEW` stores only the SQL **metadata** in the data dictionary — updating a base table row immediately reflects in subsequent `SELECT` queries against the view.",
          "**`WITH CHECK OPTION` Guardrail**: Without it, you can `INSERT` a `dept_id = 30` row through a `dept_id = 10` view — the row lands in the base table yet is invisible when querying the view itself!",
          "**Updatability Disqualifiers**: `DISTINCT`, `GROUP BY`, `HAVING`, aggregates, `UNION`/`INTERSECT`/`EXCEPT`, and derived expressions (`salary * 1.1`) block direct DML on a view unless backed by an `INSTEAD OF` trigger.",
          "**Base Table Drop Impact**: Dropping a base table invalidates dependent views (`Oracle`/`MySQL` mark them invalid and fail on query; `PostgreSQL` blocks `DROP TABLE` unless `CASCADE` is specified)."
        ],
        workedExample: {
          title: "Logical Execution Trace & View with WITH CHECK OPTION",
          scenario:
            "On `employees` (6 rows), run: `SELECT emp_name, dept_id, salary + COALESCE(bonus, 0) AS total_comp FROM employees WHERE dept_id IN (10, 30) ORDER BY total_comp DESC, emp_id ASC;`",
          expectedOutcome:
            "1) `FROM employees` loads 6 rows.\n2) `WHERE dept_id IN (10, 30)` drops Meera (dept 20) and Nisha (`dept_id = NULL`, because `NULL IN (10, 30)` is `UNKNOWN`), leaving 4 rows: Asha(101), Rohan(102), Vikram(104), Kabir(105).\n3) `SELECT` computes `total_comp`: Asha = 100000, Rohan = 75000, Vikram = 125000, Kabir = 75000 (turning NULL bonus into 0 via `COALESCE`).\n4) `ORDER BY total_comp DESC, emp_id ASC` outputs: Vikram (125000), Asha (100000), Rohan (75000), Kabir (75000) — tie between Rohan and Kabir broken by `emp_id`!"
        },
        visual: {
          title: "SELECT Pipeline on employees (Filter → Project → Compute → Sort)",
          caption: "Concrete row-by-row transformation from base table `employees` (6 rows) to output / virtual view `v_ops_comp` (4 rows).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Base Table: employees (6 rows)",
            beforeHeaders: ["emp_id", "emp_name", "dept_id", "salary", "bonus"],
            beforeRows: [
              ["101", "Asha", "10", "90000", "10000"],
              ["102", "Rohan", "10", "75000", "NULL"],
              ["103", "Meera", "20", "90000", "12000"],
              ["104", "Vikram", "30", "110000", "15000"],
              ["105", "Kabir", "30", "75000", "NULL"],
              ["106", "Nisha", "NULL", "50000", "NULL"]
            ],
            afterTitle: "After WHERE → SELECT → ORDER BY (4 rows)",
            afterTables: [
              {
                name: "Result / View: v_ops_comp",
                headers: ["emp_name", "dept_id", "total_comp"],
                rows: [
                  ["Vikram", "30", "125000"],
                  ["Asha", "10", "100000"],
                  ["Rohan", "10", "75000"],
                  ["Kabir", "30", "75000"]
                ]
              }
            ]
          },
          components: [
            { label: "Dropped by WHERE", desc: "Meera (dept 20 fails IN test) and Nisha (NULL fails IN with UNKNOWN) never reach SELECT." },
            { label: "COALESCE(bonus, 0)", desc: "Prevents `75000 + NULL` from collapsing to `NULL` for Rohan and Kabir." },
            { label: "Tie-Breaker Sort", desc: "Rohan (102) precedes Kabir (105) because `emp_id ASC` resolves the 75000 tie." }
          ],
          walkthroughSteps: [
            "Load all 6 tuples from `employees` into the working set (`FROM`).",
            "Evaluate `WHERE dept_id IN (10, 30)`: retain 101, 102, 104, 105; discard 103 and 106.",
            "Project `emp_name`, `dept_id`, and compute alias `total_comp = salary + COALESCE(bonus, 0)`.",
            "Sort surviving 4 rows by `total_comp DESC`, breaking ties with `emp_id ASC`."
          ]
        },
        extraVisuals: [
          {
            title: "SQL Logical Query Execution Order & Alias Visibility",
            caption: "Clause execution order determines why aliases work in ORDER BY but fail in WHERE and HAVING.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "s1",
                  title: "1. FROM / JOIN",
                  subtitle: "Source rowset",
                  items: ["Base tables & views", "ON predicates"],
                  tone: "neutral"
                },
                {
                  id: "s2",
                  title: "2. WHERE",
                  subtitle: "Row filter",
                  items: ["NO SELECT aliases", "NO aggregates"],
                  tone: "warn"
                },
                {
                  id: "s3",
                  title: "3. GROUP BY / 4. HAVING",
                  subtitle: "Group & filter",
                  items: ["NULLs form 1 group", "Aggregate filters"],
                  tone: "neutral"
                },
                {
                  id: "s4",
                  title: "5. SELECT / 6. DISTINCT",
                  subtitle: "Project & dedup",
                  items: ["Aliases created here", "NULL = NULL for dedup"],
                  tone: "accent"
                },
                {
                  id: "s5",
                  title: "7. ORDER BY / 8. LIMIT",
                  subtitle: "Sort & slice",
                  items: ["Aliases VISIBLE here", "Top-N / pagination"],
                  tone: "success"
                }
              ],
              links: [
                { from: "s1", to: "s2", label: "rows" },
                { from: "s2", to: "s3", label: "filtered" },
                { from: "s3", to: "s4", label: "groups" },
                { from: "s4", to: "s5", label: "tuples" }
              ]
            },
            components: [
              { label: "Alias Boundary", desc: "Column aliases declared in step 5 are invisible to steps 2–4 (standard SQL), but visible in step 7." },
              { label: "DISTINCT before ORDER BY", desc: "Deduplication runs before sorting, so `ORDER BY` cannot reference unprojected columns with `DISTINCT`." }
            ],
            walkthroughSteps: [
              "Start at `FROM / JOIN` to materialize the candidate rows (and expand any non-materialized view).",
              "Prune individual rows in `WHERE`, then form buckets in `GROUP BY` and prune buckets in `HAVING`.",
              "Evaluate `SELECT` expressions and aliases, collapse duplicates with `DISTINCT`.",
              "Finally sort in `ORDER BY` and slice with `LIMIT` / `OFFSET`."
            ]
          }
        ],
        comparisonTable: {
          title: "Simple View vs Complex View vs Materialized View vs CTE (WITH)",
          headers: ["Feature", "Simple View", "Complex View", "Materialized View", "CTE (WITH)"],
          rows: [
            ["Stores row data?", "No (metadata only)", "No (metadata only)", "Yes (physical snapshot)", "No (query-scoped)"],
            ["Lifetime", "Persistent in DB", "Persistent in DB", "Persistent in DB", "Single SQL statement"],
            ["Joins / GROUP BY / DISTINCT", "Single table, none", "Allowed", "Allowed", "Allowed"],
            ["Directly updatable (DML)?", "Usually Yes", "No (read-only)", "No (refresh only)", "Rare (DBMS-specific)"],
            ["Data freshness", "Always live", "Always live", "Stale until refreshed", "Live per execution"],
            ["Can hold own indexes?", "No (uses base indexes)", "No", "Yes", "No"]
          ]
        },
        examples: [
          {
            title: "SELECT with Computed Alias, COALESCE, DISTINCT & ORDER BY",
            description: "Computes total compensation safely handling NULL bonuses and contrasts DISTINCT tuple deduplication.",
            language: "sql",
            code: `-- Query A: Safe computed alias (works in ORDER BY, NOT in WHERE)
SELECT emp_name, dept_id,
       salary + COALESCE(bonus, 0) AS total_comp
FROM employees
WHERE dept_id IN (10, 30)
ORDER BY total_comp DESC, emp_id ASC;

-- Query B: DISTINCT applies to the full (dept_id, role) pair
SELECT DISTINCT dept_id, role
FROM employees
ORDER BY dept_id, role;`,
            output: `Query A (4 rows):
emp_name | dept_id | total_comp
---------+---------+-----------
Vikram   | 30      | 125000
Asha     | 10      | 100000
Rohan    | 10      | 75000
Kabir    | 30      | 75000

Query B (6 rows — every (dept_id, role) pair is unique!):
dept_id | role
--------+---------
10      | Analyst
10      | Officer
20      | Analyst
30      | Analyst
30      | Engineer
NULL    | Trainee`
          },
          {
            title: "Updatable View with WITH CHECK OPTION & Materialized View",
            description: "Restricts modifications to dept 10 employees and shows an MV snapshot for executive dashboards.",
            language: "sql",
            code: `CREATE VIEW v_surveillance_emp AS
SELECT emp_id, emp_name, dept_id, role, salary
FROM employees
WHERE dept_id = 10
WITH CHECK OPTION;

-- Succeeds (satisfies dept_id = 10):
INSERT INTO v_surveillance_emp VALUES (107, 'Diya', 10, 'Analyst', 80000);

-- Fails CHECK OPTION violation (would vanish from view):
INSERT INTO v_surveillance_emp VALUES (108, 'Arjun', 30, 'Engineer', 95000);

-- Materialized View (PostgreSQL syntax) for fast read-heavy summary:
CREATE MATERIALIZED VIEW mv_dept_payroll AS
SELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total_salary
FROM employees
GROUP BY dept_id;

-- Must be refreshed explicitly after base table changes:
REFRESH MATERIALIZED VIEW mv_dept_payroll;`,
            output: `INSERT 107 -> 1 row inserted (visible in both employees and v_surveillance_emp).
INSERT 108 -> ERROR: new row violates check option for view "v_surveillance_emp"
SELECT * FROM mv_dept_payroll (before refresh on original 6 rows):
dept_id | headcount | total_salary
--------+-----------+-------------
10      | 2         | 165000
20      | 1         | 90000
30      | 2         | 185000
NULL    | 1         | 50000`
          }
        ],
        prosCons: {
          advantages: [
            "**Logical Data Independence**: Base table columns can be reorganized while preserving the view contract for downstream reports.",
            "**Least-Privilege Security**: Grant `SELECT` on a view exposing only `(emp_id, emp_name, dept_id)` while blocking direct access to `salary`.",
            "**Query Reuse**: Encapsulates complex regulatory joins and business definitions in one authoritative place.",
            "**MV Speed**: Materialized views precompute expensive aggregations for sub-second dashboard reads."
          ],
          disadvantages: [
            "**No Automatic Caching (Standard Views)**: Complex views re-execute their underlying SQL on every read.",
            "**Updatability Restrictions**: Views with `GROUP BY`, `DISTINCT`, aggregates, or joins cannot accept direct `INSERT`/`UPDATE`/`DELETE` in standard SQL.",
            "**Staleness & Storage (MVs)**: Materialized views consume extra disk space and return outdated rows until refreshed."
          ],
          useCases: [
            "Row- and column-level security exposure for surveillance vs HR teams.",
            "Backward-compatible schema refactoring facades during legacy app migrations.",
            "Pre-aggregated SEBI daily market summary dashboards using Materialized Views."
          ]
        },
        examPoints: [
          "**Logical Execution Order** (`FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT`) is the #1 source of alias-visibility and `WHERE`-vs-`HAVING` exam traps.",
          "**Regular `VIEW` = Virtual** (0 data rows stored; always live). **Materialized View = Physical** (stores rows on disk; can be indexed; requires refresh).",
          "**`WITH CHECK OPTION`** blocks `INSERT`/`UPDATE` through a view when the new row fails the view's `WHERE` predicate.",
          "**`SELECT DISTINCT a, b`** deduplicates the entire `(a, b)` pair, collapses multiple `NULL`s into one, and prohibits `ORDER BY c` if `c` is not in the `SELECT` list.",
          "**`salary + NULL = NULL`**: arithmetic with `NULL` propagates `NULL` unless wrapped in `COALESCE(bonus, 0)` (ANSI) / `NVL` (Oracle) / `ISNULL` (SQL Server).",
          "**Non-updatable triggers**: `DISTINCT`, `GROUP BY`, `HAVING`, aggregates, set operators (`UNION`/`INTERSECT`/`EXCEPT`), and computed expressions make a view read-only."
        ],
        quickRevision: [
          {
            id: "sqlr-select-view-q1",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the following SQL query fail in ANSI SQL (and PostgreSQL/Oracle)?",
            codeSnippet: {
              language: "sql",
              code: "SELECT emp_name, salary * 12 AS annual_sal\nFROM employees\nWHERE annual_sal > 900000\nORDER BY annual_sal DESC;"
            },
            options: [
              "Aliases cannot be used in ORDER BY either",
              "WHERE is logically evaluated before SELECT, so annual_sal does not exist yet when WHERE runs",
              "Multiplication (*) is disallowed inside a SELECT projection",
              "AS keyword is invalid for numeric expressions"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: ORDER BY runs after SELECT, so `annual_sal` IS completely valid in ORDER BY.",
              "Correct: Logical execution order runs `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`. When `WHERE` executes, `annual_sal` has not been created yet; repeat `salary * 12 > 900000` or wrap in a CTE/subquery.",
              "Incorrect: Arithmetic expressions like `salary * 12` are standard and valid in SELECT projections.",
              "Incorrect: `AS` is standard ANSI SQL syntax for aliasing any expression, numeric or otherwise."
            ],
            answer: "WHERE is logically evaluated before SELECT, so annual_sal does not exist yet when WHERE runs",
            explanation: "Because `WHERE` executes before `SELECT`, column aliases defined in `SELECT` are out of scope in `WHERE` (and `HAVING` in strict ANSI SQL). Repeating `salary * 12 > 900000` or placing it in a subquery/CTE fixes the error."
          },
          {
            id: "sqlr-select-view-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `employees` with `(dept_id, role)` values: `(10, Analyst), (10, Officer), (20, Analyst), (30, Engineer), (30, Analyst), (NULL, Trainee)`. How many rows are returned by `SELECT DISTINCT role FROM employees;` vs `SELECT DISTINCT dept_id FROM employees;`?",
            options: [
              "4 rows and 3 rows",
              "4 rows and 4 rows",
              "5 rows and 3 rows",
              "6 rows and 4 rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `DISTINCT` does NOT drop `NULL`! It keeps one `NULL` row in `dept_id`, giving 4 rows (`10, 20, 30, NULL`), not 3.",
              "Correct: Distinct roles are `{Analyst, Officer, Engineer, Trainee}` (4 rows). Distinct `dept_id` values are `{10, 20, 30, NULL}` (4 rows), because `DISTINCT` treats `NULL` as equal to `NULL` and retains one `NULL`.",
              "Incorrect: `Analyst` repeats three times across departments, so distinct roles are 4, not 5.",
              "Incorrect: `SELECT DISTINCT` collapses duplicates rather than returning all 6 base rows."
            ],
            answer: "4 rows and 4 rows",
            explanation: "A classic SEBI exam trap: `DISTINCT` retains **one** `NULL` (unlike `COUNT(col)` which ignores `NULL` completely). Thus `{10, 20, 30, NULL}` produces 4 rows, matching the 4 distinct roles `{Analyst, Officer, Engineer, Trainee}`."
          },
          {
            id: "sqlr-select-view-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which query is INVALID under strict ANSI SQL rules?",
            options: [
              "SELECT emp_name FROM employees ORDER BY salary DESC;",
              "SELECT DISTINCT dept_id FROM employees ORDER BY dept_id DESC;",
              "SELECT DISTINCT dept_id FROM employees ORDER BY salary DESC;",
              "SELECT emp_name, salary + COALESCE(bonus, 0) AS comp FROM employees ORDER BY comp;"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Without `DISTINCT`, ordering by a base-table column omitted from `SELECT` is perfectly valid.",
              "Incorrect: `dept_id` appears in the `SELECT DISTINCT` list, so ordering by it is valid.",
              "Correct: With `SELECT DISTINCT`, multiple employees with different salaries collapse into a single `dept_id` row (e.g., dept 10 has 90000 and 75000), making `ORDER BY salary` ambiguous and therefore illegal in ANSI SQL/PostgreSQL/Oracle.",
              "Incorrect: `comp` is declared in `SELECT` and referenced in `ORDER BY`, which runs after `SELECT`."
            ],
            answer: "SELECT DISTINCT dept_id FROM employees ORDER BY salary DESC;",
            explanation: "Because `DISTINCT` executes before `ORDER BY` and discards unprojected columns while collapsing duplicate rows, every `ORDER BY` expression in a `DISTINCT` query must appear in the `SELECT` list."
          },
          {
            id: "sqlr-select-view-q4",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A view is created as `CREATE VIEW v_high AS SELECT emp_id, emp_name, salary FROM employees WHERE salary >= 90000 WITH CHECK OPTION;`. What happens on `INSERT INTO v_high VALUES (107, 'Dev', 60000);`?",
            options: [
              "The row is inserted into `employees` and also appears in `v_high`",
              "The row is inserted into `employees` but hidden when querying `v_high`",
              "The database rejects the INSERT with a CHECK OPTION violation error",
              "The salary is silently rounded up to 90000"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `60000 >= 90000` is FALSE, so it could never appear in `v_high`.",
              "Incorrect: That would happen ONLY if `WITH CHECK OPTION` were omitted.",
              "Correct: `WITH CHECK OPTION` enforces that any row inserted or updated through the view must still satisfy the view's `WHERE` predicate (`salary >= 90000`), rejecting `60000`.",
              "Incorrect: SQL never auto-modifies user input to satisfy a `CHECK OPTION`."
            ],
            answer: "The database rejects the INSERT with a CHECK OPTION violation error",
            explanation: "Without `WITH CHECK OPTION`, a DML statement through a view can insert rows that immediately disappear from that view. Enabling `WITH CHECK OPTION` rejects any `INSERT`/`UPDATE` that fails the view predicate."
          },
          {
            id: "sqlr-select-view-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following views is MOST likely to be directly updatable (`INSERT`/`UPDATE`/`DELETE`) in standard SQL?",
            options: [
              "A view containing `GROUP BY dept_id` and `AVG(salary)`",
              "A view projecting `emp_id, emp_name, dept_id, salary` from `employees WHERE dept_id = 10`",
              "A view defined with `UNION` between `trades` and `orders`",
              "A view using `SELECT DISTINCT role FROM employees`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Aggregates and `GROUP BY` collapse multiple base rows into one, so the DBMS cannot map an update back to a unique base row.",
              "Correct: It is a simple single-table view with no `DISTINCT`, `GROUP BY`, `HAVING`, aggregates, set operations, or computed expressions — preserving a 1-to-1 row mapping to `employees`.",
              "Incorrect: Set operations (`UNION`, `INTERSECT`, `EXCEPT`) make a view non-updatable.",
              "Incorrect: `DISTINCT` prevents unambiguous row-level mapping back to the base table."
            ],
            answer: "A view projecting `emp_id, emp_name, dept_id, salary` from `employees WHERE dept_id = 10`",
            explanation: "For a view to be directly updatable, the engine must unambiguously map each view row to exactly one base-table row. Simple single-table projections with a `WHERE` filter satisfy this; `GROUP BY`, aggregates, `UNION`, and `DISTINCT` break it."
          },
          {
            id: "sqlr-select-view-q6",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Updating a salary in the base table `employees` immediately appears when querying a standard `VIEW`, but may NOT immediately appear in a `MATERIALIZED VIEW`.\nReason (R): A standard view stores only its query definition and runs on demand, whereas a materialized view physically stores a precomputed result snapshot until refreshed.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements are factually accurate, and the virtual-vs-physical storage difference in R directly explains why standard views stay live while materialized views can lag until refreshed.",
              "Incorrect: R directly and causally explains A.",
              "Incorrect: R accurately contrasts metadata-only views with snapshot-backed materialized views.",
              "Incorrect: Standard views indeed reflect base-table updates immediately."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation: "A regular `VIEW` is virtual (query rewritten at runtime over live base tables). A `MATERIALIZED VIEW` persists its computed rows on disk for faster reads and stays stale until an explicit or scheduled refresh (unless configured `ON COMMIT`)."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 2. TRUNCATE, DELETE and UPDATE
      // ------------------------------------------------------------------------
      {
        id: "sqlr-dml-trunc-del-upd",
        title: "TRUNCATE, DELETE and UPDATE",
        difficulty: "Beginner",
        estimatedReadMins: 11,
        subtopic: "DDL vs DML Modification",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "TRUNCATE", "DELETE", "UPDATE", "DROP", "DDL vs DML", "SEBI Phase I"],
        definition:
          "**`UPDATE`** and **`DELETE`** are **DML (Data Manipulation Language)** statements that modify or remove individual rows selectively using a `WHERE` clause, firing row-level triggers and generating full transaction log entries. **`TRUNCATE`** is a **DDL (Data Definition Language)** statement that rapidly empties an **entire table** by deallocating its data pages while preserving its schema, indexes, and constraints — contrasted with **`DROP`**, which destroys both the data and the table definition itself.",
        whyItExists:
          "Applications routinely correct individual trade statuses (`UPDATE`), purge cancelled records (`DELETE`), wipe multi-million-row staging tables between overnight regulatory ETL runs (`TRUNCATE`), or retire obsolete tables (`DROP`). Using row-by-row `DELETE` to empty a 50-million-row staging table would flood the **Write-Ahead Log (WAL / redo/undo log)**, fire millions of triggers, and leave fragmented pages; `TRUNCATE` accomplishes the reset in milliseconds.",
        howItWorks:
          "1. **`UPDATE` Internals & Atomic RHS Trap**:\n   - Syntax: `UPDATE table_name SET col1 = expr1, col2 = expr2 [WHERE condition];`\n   - **Critical Standard SQL Rule**: All expressions on the right-hand side (RHS) of `SET` are evaluated using the row's **original pre-update values** simultaneously (atomically)! So `UPDATE t SET a = b, b = a;` **swaps** `a` and `b` in ANSI SQL, PostgreSQL, Oracle, and SQL Server. *(Famous quirk: **MySQL** evaluates `SET` clauses **left-to-right sequentially**, so `SET a = b, b = a` overwrites `a` first and leaves BOTH equal to the old `b`!)*\n   - Omitting `WHERE` updates **every row** in the table!\n   - Validates `NOT NULL`, `CHECK`, `UNIQUE`, `PRIMARY KEY`, and `FOREIGN KEY` constraints on affected rows and fires `BEFORE/AFTER UPDATE` triggers.\n\n2. **`DELETE` Internals**:\n   - Syntax: `DELETE FROM table_name [WHERE condition];`\n   - Scans matching rows (via index or full scan), checks child **FK referential actions** (`RESTRICT`/`NO ACTION`, `CASCADE`, `SET NULL`, `SET DEFAULT`), logs each deleted row in the undo/WAL log (fully rollback-safe in ALL DBMSs), and fires `BEFORE/AFTER DELETE` triggers per row.\n   - Does **NOT** reset `AUTO_INCREMENT` / `IDENTITY` / `SEQUENCE` counters, and in many engines keeps allocated disk pages (High-Water Mark stays elevated until `VACUUM`/`OPTIMIZE`/`SHRINK`).\n\n3. **`TRUNCATE TABLE` Internals**:\n   - Syntax: `TRUNCATE TABLE table_name;`\n   - Cannot accept a `WHERE` clause — always removes **100% of rows**.\n   - **Deallocates data pages** (minimal metadata/allocation logging rather than logging every deleted row), freeing space back to the OS/tablespace and resetting the **High-Water Mark (HWM)**.\n   - Resets `AUTO_INCREMENT` / `IDENTITY` counter back to its seed (e.g., `1`) *(PostgreSQL requires `TRUNCATE ... RESTART IDENTITY`; `CONTINUE IDENTITY` is default)*.\n   - Row-level `ON DELETE` triggers do **NOT** fire *(PostgreSQL does support a statement-level `ON TRUNCATE` trigger)*.\n   - **Foreign Key Restriction**: Blocked if the table is referenced by an active `FOREIGN KEY` — **even if the child table is currently empty!** *(PostgreSQL allows `TRUNCATE parent CASCADE`, which truncates child tables too.)*\n   - **Rollback Nuance (MEGA EXAM TRAP!)**: In **Oracle** and **MySQL**, `TRUNCATE` is DDL and issues an **implicit `COMMIT`** before/after — it **cannot be rolled back**! In **PostgreSQL** and **SQL Server**, `TRUNCATE` **is transactional** and **can** be rolled back inside `BEGIN ... ROLLBACK`!\n\n4. **`DROP TABLE`**:\n   - Removes **data + schema + constraints + indexes + triggers + table privileges** from the catalog. Dependent views become invalid (or block the drop unless `CASCADE`).",
        keyDetails: [
          "**DDL vs DML Classification**: `TRUNCATE` and `DROP` are **DDL**; `INSERT`, `UPDATE`, and `DELETE` are **DML** (frequently asked direct 1-mark question!).",
          "**`WHERE` Support**: `UPDATE` and `DELETE` accept `WHERE` (omitting it hits ALL rows); `TRUNCATE` and `DROP` **never** accept `WHERE`.",
          "**Rollback Dialect Trap**: `DELETE` and `UPDATE` are **always rollback-safe**. `TRUNCATE` is **NOT rollback-safe in Oracle/MySQL** (implicit commit), yet **IS rollback-safe in PostgreSQL/SQL Server**!",
          "**Identity Reset**: `DELETE` preserves the next `AUTO_INCREMENT`/`IDENTITY` value (e.g., next ID stays `7`). `TRUNCATE` resets it back to seed `1` (MySQL/SQL Server/Oracle; Postgres needs `RESTART IDENTITY`).",
          "**FK Check Even When Empty**: In MySQL/SQL Server/Oracle, `TRUNCATE TABLE departments` fails if `employees` has a `FOREIGN KEY` referencing `departments`, **even if `employees` has 0 rows** — whereas `DELETE FROM departments` succeeds when no child row references a parent key!",
          "**Triggers**: `DELETE` fires row-level `DELETE` triggers for every removed row; `TRUNCATE` bypasses row-level `DELETE` triggers completely.",
          "**Atomic `UPDATE SET`**: Standard SQL evaluates all RHS expressions before assigning (`SET a = b, b = a` swaps cleanly); **MySQL** evaluates sequentially left-to-right (clobbers `a`!)."
        ],
        workedExample: {
          title: "Sequential UPDATE, DELETE & TRUNCATE on trades (6 rows)",
          scenario:
            "Starting with `trades` (`T1..T6`, 6 rows), execute: (1) `UPDATE trades SET status = 'SETTLED', price = price + 10 WHERE trade_id = 'T3';` (2) `DELETE FROM trades WHERE status = 'CANCELLED';` (3) `TRUNCATE TABLE trades;`",
          expectedOutcome:
            "After Step 1 (`UPDATE`): 6 rows remain; `T3` changes from `(PENDING, 3520)` to `(SETTLED, 3530)`.\nAfter Step 2 (`DELETE`): `T5` is removed (5 rows remain: `T1, T2, T3, T4, T6`). Identity counter does NOT reset; 1 row-level DELETE trigger fires.\nAfter Step 3 (`TRUNCATE`): 0 rows remain, schema/indexes/constraints stay intact, pages are deallocated, identity resets to 1, 0 row-level DELETE triggers fire. On Oracle/MySQL this auto-commits; on PostgreSQL/SQL Server a surrounding `ROLLBACK` restores the 5 rows!"
        },
        visual: {
          title: "Effect of UPDATE, DELETE, TRUNCATE & DROP on trades",
          caption: "Comparing row state, schema retention, triggers, and identity counter across all four modification commands.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Initial Table: trades (6 rows, schema exists)",
            beforeHeaders: ["trade_id", "emp_id", "symbol", "price", "status"],
            beforeRows: [
              ["T1", "101", "TCS", "3500", "SETTLED"],
              ["T2", "101", "INFY", "1600", "SETTLED"],
              ["T3", "103", "TCS", "3520", "PENDING"],
              ["T4", "104", "HDFCBANK", "1700", "SETTLED"],
              ["T5", "104", "INFY", "1620", "CANCELLED"],
              ["T6", "NULL", "RELIANCE", "2800", "PENDING"]
            ],
            afterTitle: "State After Each Command (Applied Sequentially)",
            afterTables: [
              {
                name: "1) UPDATE T3 -> SETTLED, +10 (6 rows)",
                headers: ["trade_id", "symbol", "price", "status"],
                rows: [
                  ["T1", "TCS", "3500", "SETTLED"],
                  ["T2", "INFY", "1600", "SETTLED"],
                  ["T3", "TCS", "3530", "SETTLED"],
                  ["T4", "HDFCBANK", "1700", "SETTLED"],
                  ["T5", "INFY", "1620", "CANCELLED"],
                  ["T6", "RELIANCE", "2800", "PENDING"]
                ]
              },
              {
                name: "2) DELETE WHERE status='CANCELLED' (5 rows)",
                headers: ["trade_id", "symbol", "price", "status"],
                rows: [
                  ["T1", "TCS", "3500", "SETTLED"],
                  ["T2", "INFY", "1600", "SETTLED"],
                  ["T3", "TCS", "3530", "SETTLED"],
                  ["T4", "HDFCBANK", "1700", "SETTLED"],
                  ["T6", "RELIANCE", "2800", "PENDING"]
                ]
              },
              {
                name: "3) TRUNCATE TABLE trades (0 rows, schema KEPT)",
                headers: ["trade_id", "symbol", "price", "status"],
                rows: [["(empty)", "(schema intact)", "(ID reset)", "(no row triggers)"]]
              }
            ]
          },
          components: [
            { label: "UPDATE (DML)", desc: "Modifies column values in-place (or MVCC new tuple) for rows matching `WHERE`." },
            { label: "DELETE (DML)", desc: "Removes only `T5`; generates per-row undo log and fires row-level DELETE trigger once." },
            { label: "TRUNCATE (DDL)", desc: "Deallocates all data pages instantly; schema, columns, and indexes survive." }
          ],
          walkthroughSteps: [
            "Start with 6 rows in `trades`; `T3` is PENDING and `T5` is CANCELLED.",
            "Execute `UPDATE` targeting `T3`: row count stays 6, only `T3`'s `price` and `status` change.",
            "Execute `DELETE` targeting `CANCELLED`: `T5` is removed and logged; 5 rows remain.",
            "Execute `TRUNCATE`: all 5 remaining rows disappear instantaneously via page deallocation while the table definition remains ready for future `INSERT`s."
          ]
        },
        comparisonTable: {
          title: "UPDATE vs DELETE vs TRUNCATE vs DROP — Complete Exam Matrix",
          headers: ["Property", "UPDATE", "DELETE", "TRUNCATE", "DROP"],
          rows: [
            ["SQL Category", "DML", "DML", "DDL", "DDL"],
            ["WHERE clause?", "Yes (optional!)", "Yes (optional!)", "No", "No"],
            ["Table schema retained?", "Yes", "Yes", "Yes", "No (completely removed)"],
            ["Row-level triggers fire?", "Yes (UPDATE)", "Yes (DELETE)", "No (except PG TRUNCATE)", "No"],
            ["Logging overhead", "Full (per row)", "Full (per row)", "Minimal (page/metadata)", "Minimal (catalog drop)"],
            ["Rollback-safe?", "Yes (all DBMS)", "Yes (all DBMS)", "No in Oracle/MySQL; Yes in PG/SQL Server", "No in Oracle/MySQL; Yes in PG/SQL Server"],
            ["Resets IDENTITY / AUTO_INC?", "No", "No", "Yes (PG: RESTART IDENTITY)", "Table removed"],
            ["Blocked by child FK?", "If parent PK changed", "If matching child row exists", "Yes even if child empty (PG: CASCADE)", "Yes (unless CASCADE)"],
            ["Frees space / resets HWM?", "No", "No (fragmented)", "Yes (immediate)", "Yes (immediate)"]
          ]
        },
        examples: [
          {
            title: "UPDATE Atomic Swap, Conditional Bonus Update & Safe DELETE",
            description: "Shows multi-column UPDATE, subquery-free filtering, and verifying affected row counts.",
            language: "sql",
            code: `-- 1) Settle T3 and bump price atomically
UPDATE trades
SET status = 'SETTLED',
    price  = price + 10
WHERE trade_id = 'T3';

-- 2) ANSI SQL atomic column swap (CAUTION: MySQL evaluates left-to-right!)
-- In PostgreSQL/Oracle/SQL Server: swaps col_a and col_b cleanly.
UPDATE pair_tbl SET col_a = col_b, col_b = col_a WHERE id = 1;

-- 3) Remove cancelled trades (always check with SELECT first!)
DELETE FROM trades
WHERE status = 'CANCELLED';`,
            output: `Step 1: UPDATE 1 (T3 -> price=3530, status='SETTLED')
Step 2 (ANSI/PG/Oracle/SQL Server): (col_a=10, col_b=20) -> (col_a=20, col_b=10)
Step 2 (MySQL quirk!):              (col_a=10, col_b=20) -> (col_a=20, col_b=20)
Step 3: DELETE 1 (T5 removed; 5 rows remain in trades)`
          },
          {
            title: "DELETE vs TRUNCATE Transaction, Rollback & Identity Reset",
            description: "Contrasts Oracle/MySQL implicit-commit behavior with PostgreSQL/SQL Server transactional DDL.",
            language: "sql",
            code: `-- Suppose staging_alerts has AUTO_INCREMENT / IDENTITY ids 1, 2, 3
BEGIN;
DELETE FROM staging_alerts;            -- deletes 3 rows, fires 3 triggers
INSERT INTO staging_alerts(msg) VALUES ('Check TCS');
-- New row gets id = 4 (counter NOT reset!)
ROLLBACK;                              -- ALL 3 original rows RESTORED!

-- Now contrast TRUNCATE inside a transaction:
BEGIN;
TRUNCATE TABLE staging_alerts;         -- Oracle/MySQL: IMPLICIT COMMIT!
ROLLBACK;
-- Result in Oracle / MySQL:           0 rows! (Cannot undo!)
-- Result in PostgreSQL / SQL Server:  3 rows restored! (Transactional DDL!)`,
            output: `After DELETE + INSERT:
  new row id = 4 (identity counter preserved)
  after ROLLBACK -> 3 original rows safely restored in ALL RDBMSs.

After TRUNCATE + ROLLBACK:
  Oracle / MySQL             -> 0 rows (implicit commit killed rollback!)
  PostgreSQL / SQL Server    -> 3 rows (restored cleanly!)`
          }
        ],
        prosCons: {
          advantages: [
            "**`TRUNCATE` Speed**: Empties huge staging tables in O(pages) with minimal WAL bloat and reclaims space immediately.",
            "**`DELETE`/`UPDATE` Precision**: `WHERE` targets exact rows while firing audit triggers and honoring row-level FK cascades.",
            "**Constraint Integrity**: All three (`UPDATE`, `DELETE`, `TRUNCATE`) enforce referential integrity rules automatically."
          ],
          disadvantages: [
            "**Catastrophic Omission**: `DELETE FROM trades;` or `UPDATE employees SET salary = 0;` without `WHERE` wipes/corrupts every row.",
            "**Oracle/MySQL Irreversibility**: `TRUNCATE` and `DROP` implicitly commit, leaving zero undo safety inside a transaction.",
            "**FK Blocking**: `TRUNCATE` refuses to run on a referenced parent table even when the child table is empty."
          ],
          useCases: [
            "`UPDATE`: Fixing trade statuses, adjusting commissions, backfilling NULL defaults.",
            "`DELETE`: Purging aged/cancelled records selectively where audit triggers must run.",
            "`TRUNCATE`: Clearing overnight ETL staging tables between regulatory market batches.",
            "`DROP`: Decommissioning temporary or deprecated tables completely."
          ]
        },
        examPoints: [
          "**Classic 1-liner**: `DELETE` = DML, row-by-row, `WHERE` allowed, triggers fire, keeps identity, always rollbackable. `TRUNCATE` = DDL, page-level, no `WHERE`, no row triggers, resets identity, implicit commit in Oracle/MySQL.",
          "**Textbook subtlety**: Whenever an MCQ generically asks *'Can TRUNCATE be rolled back?'* in Indian CS/SEBI exams, the expected standard textbook (Oracle/MySQL-era) answer is **NO** — unless the question explicitly specifies PostgreSQL or SQL Server!",
          "**`DROP` vs `TRUNCATE`**: `TRUNCATE` removes all **rows** (structure survives); `DROP` removes **rows + structure + indexes + constraints + privileges**.",
          "**Empty Child Table Trap**: `TRUNCATE TABLE departments` still throws an FK error if `employees` references `departments`, even with 0 rows in `employees`.",
          "**`UPDATE` without `WHERE`** updates every row silently — always verify with `SELECT` using the same `WHERE` clause first.",
          "**MySQL `SET a = b, b = a` quirk**: Unlike ANSI SQL, MySQL assigns sequentially left-to-right instead of atomically from pre-update values."
        ],
        quickRevision: [
          {
            id: "sqlr-dml-q1",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately differentiates `TRUNCATE TABLE` from `DELETE FROM` (without `WHERE`) in standard textbook SQL (Oracle/MySQL)?",
            options: [
              "TRUNCATE is DML and fires row-level DELETE triggers; DELETE is DDL and skips triggers",
              "TRUNCATE is DDL, resets identity/AUTO_INCREMENT counters, skips row-level DELETE triggers, and cannot accept a WHERE clause",
              "DELETE removes the table schema along with rows; TRUNCATE retains only the rows",
              "TRUNCATE logs every single removed row individually in the undo log, making it slower than DELETE"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: This reverses both the DDL/DML category and the trigger behavior.",
              "Correct: `TRUNCATE` is DDL, deallocates pages with minimal logging, does not accept `WHERE`, bypasses row-level `DELETE` triggers, and resets the identity counter.",
              "Incorrect: `DROP` removes the schema; neither `DELETE` nor `TRUNCATE` removes the table structure.",
              "Incorrect: `DELETE` logs per row; `TRUNCATE` logs page deallocation minimally and is much faster."
            ],
            answer: "TRUNCATE is DDL, resets identity/AUTO_INCREMENT counters, skips row-level DELETE triggers, and cannot accept a WHERE clause",
            explanation: "`TRUNCATE` operates at the storage/page level (DDL) rather than row-by-row (DML), giving it superior speed, identity reset, minimal logging, and no `WHERE` clause or row-level DELETE triggers."
          },
          {
            id: "sqlr-dml-q2",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In **MySQL** (and **Oracle**), a DBA runs `BEGIN; TRUNCATE TABLE orders; ROLLBACK;`. What is the state of `orders` afterward? And how does **PostgreSQL** differ?",
            options: [
              "Both retain all rows because ROLLBACK always reverses TRUNCATE",
              "Both have 0 rows because TRUNCATE can never be transactional in any RDBMS",
              "Oracle/MySQL have 0 rows (implicit commit); PostgreSQL restores all rows (transactional DDL)",
              "Oracle/MySQL restore all rows; PostgreSQL has 0 rows"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Oracle and MySQL issue an implicit commit on DDL statements like `TRUNCATE`.",
              "Incorrect: PostgreSQL and SQL Server genuinely support transactional `TRUNCATE` inside explicit transactions.",
              "Correct: In Oracle and MySQL, `TRUNCATE` implicitly commits and cannot be undone by `ROLLBACK`; PostgreSQL (and SQL Server) execute it inside the transaction boundary so `ROLLBACK` restores the table!",
              "Incorrect: This swaps the actual dialect behaviors."
            ],
            answer: "Oracle/MySQL have 0 rows (implicit commit); PostgreSQL restores all rows (transactional DDL)",
            explanation: "Exam questions often treat `TRUNCATE` as non-rollbackable based on Oracle/MySQL, yet knowing the PostgreSQL/SQL Server distinction ensures accuracy on modern advanced SQL questions too."
          },
          {
            id: "sqlr-dml-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Row 1 of `limits(id, low_val, high_val)` holds `(1, 100, 500)`. After running `UPDATE limits SET low_val = high_val, high_val = low_val WHERE id = 1;`, what are `(low_val, high_val)` in **ANSI SQL / PostgreSQL** vs **MySQL**?",
            options: [
              "ANSI SQL: (500, 100); MySQL: (500, 500)",
              "ANSI SQL: (500, 500); MySQL: (500, 100)",
              "ANSI SQL: (100, 100); MySQL: (500, 500)",
              "Both raise a syntax error because a column cannot appear twice in SET"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: ANSI SQL (PostgreSQL, Oracle, SQL Server) evaluates all RHS expressions simultaneously from pre-update values -> `(500, 100)`. MySQL evaluates `SET` left-to-right -> `low_val` becomes `500`, then `high_val` reads the NEW `low_val = 500` -> `(500, 500)`!",
              "Incorrect: Reverses ANSI SQL and MySQL behavior.",
              "Incorrect: Neither sets `low_val` to `100`, because `high_val` was `500`.",
              "Incorrect: Referencing columns on the RHS in multiple assignments is completely valid SQL."
            ],
            answer: "ANSI SQL: (500, 100); MySQL: (500, 500)",
            explanation: "This famous SQL quirk tests atomic tuple evaluation (`SET a = b, b = a`) versus MySQL's sequential left-to-right assignment."
          },
          {
            id: "sqlr-dml-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `employees` has a `FOREIGN KEY (dept_id) REFERENCES departments(dept_id)` constraint. Even after running `DELETE FROM employees;` (so `employees` has **0 rows**), `TRUNCATE TABLE departments;` fails in MySQL/SQL Server/Oracle. Why?",
            options: [
              "Because `DELETE` leaves deleted rows visible to `TRUNCATE` until a reboot",
              "Because `TRUNCATE` refuses to run on any table referenced by an enabled FOREIGN KEY constraint, even if the child table is empty",
              "Because `departments` has a PRIMARY KEY, and primary-key tables can never be truncated",
              "Because `TRUNCATE` only works on views, not base tables"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Committed deletes are immediately invisible; the block is a metadata/DDL constraint check, not stale rows.",
              "Correct: DDL `TRUNCATE` checks catalog metadata for referencing FKs rather than scanning child rows, so it fails even with 0 child rows (unless FK is dropped/disabled, or PostgreSQL `TRUNCATE ... CASCADE` is used).",
              "Incorrect: Tables with PRIMARY KEYs can be truncated freely if no child FK references them.",
              "Incorrect: Views cannot be truncated at all — `TRUNCATE` applies only to base tables."
            ],
            answer: "Because `TRUNCATE` refuses to run on any table referenced by an enabled FOREIGN KEY constraint, even if the child table is empty",
            explanation: "Unlike `DELETE` (which checks actual referencing rows), `TRUNCATE` skips row-level checking and therefore blocks unconditionally whenever an active FK points at the target table."
          },
          {
            id: "sqlr-dml-q5",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A table `audit_log` with `id INT AUTO_INCREMENT PRIMARY KEY` has 5 rows (`id = 1..5`). An admin runs `DELETE FROM audit_log;` followed by `INSERT INTO audit_log(event) VALUES ('login');`. What `id` is assigned to `'login'` in MySQL/PostgreSQL?",
            options: [
              "1",
              "5",
              "6",
              "NULL"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `1` would be assigned only after `TRUNCATE TABLE` (or `RESTART IDENTITY` in Postgres), NOT after `DELETE`.",
              "Incorrect: `5` was already consumed by the last deleted row; sequences do not rewind.",
              "Correct: `DELETE` does not reset `AUTO_INCREMENT` / `IDENTITY` / `SEQUENCE` counters, so the next generated ID is `6`.",
              "Incorrect: Primary key auto-increment columns never generate `NULL`."
            ],
            answer: "6",
            explanation: "A core difference between `DELETE` and `TRUNCATE`: `DELETE` retains the sequence/identity high-water value (`6`), whereas `TRUNCATE` resets it back to seed (`1`)."
          },
          {
            id: "sqlr-dml-q6",
            type: "Assertion-Reasoning",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): After running `TRUNCATE TABLE trades;`, an `INSERT INTO trades ...` statement still succeeds.\nReason (R): `DROP TABLE` deletes only rows while keeping the structure, whereas `TRUNCATE TABLE` deletes the structure too.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: R has `DROP` and `TRUNCATE` completely backwards.",
              "Incorrect: R is factually false.",
              "Correct: A is true (`TRUNCATE` preserves schema, columns, constraints, and indexes, so future `INSERT`s succeed immediately). R is false because it swaps `DROP` and `TRUNCATE`!",
              "Incorrect: A is true and R is false."
            ],
            answer: "A is true, but R is false",
            explanation: "`TRUNCATE` empties data pages while preserving table metadata; `DROP` removes both data and table metadata completely (so subsequent `INSERT` throws 'table does not exist')."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 3. ALTER
      // ------------------------------------------------------------------------
      {
        id: "sqlr-alter",
        title: "ALTER",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Schema Evolution & Constraints",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "ALTER TABLE", "Constraints", "DDL", "Schema Migration", "SEBI Phase I"],
        definition:
          "**`ALTER TABLE`** is a **DDL (Data Definition Language)** statement that modifies the **structure (schema)** of an existing table without dropping it — adding, dropping, renaming, or reshaping columns, setting/clearing defaults, and adding or dropping integrity constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`, `NOT NULL`).",
        whyItExists:
          "Production regulatory databases cannot be dropped and rebuilt whenever SEBI introduces a new KYC field, widens a `NUMERIC` precision for larger market volumes, or tightens a `CHECK (salary >= 50000)` rule. `ALTER TABLE` evolves live schemas while preserving historical rows — though careless `ALTER` statements on populated tables cause **constraint failures, implicit commits, or exclusive locking outages**.",
        howItWorks:
          "1. **Column Operations**:\n   - **Add column**: `ALTER TABLE employees ADD COLUMN kyc_verified BOOLEAN DEFAULT TRUE;` *(Adding a `NOT NULL` column **without** a `DEFAULT` fails on any non-empty table because existing rows would receive `NULL`!)*\n   - **Drop column**: `ALTER TABLE employees DROP COLUMN kyc_verified;` *(Permanently deletes the column **and** all values in it — blocked if referenced by views/FKs/indexes unless `CASCADE` is used in Postgres/Oracle.)*\n   - **Modify type/size/nullability (DIALECT TRAP!)**:\n     - **PostgreSQL**: `ALTER TABLE employees ALTER COLUMN salary TYPE NUMERIC(12,2);` and `ALTER COLUMN bonus SET NOT NULL;`\n     - **Oracle / MySQL**: `ALTER TABLE employees MODIFY salary NUMERIC(12,2);` (MySQL also uses `MODIFY COLUMN` — CAUTION: omitting `NOT NULL` or `DEFAULT` in MySQL `MODIFY` **silently resets** them!)\n     - **SQL Server**: `ALTER TABLE employees ALTER COLUMN salary DECIMAL(12,2) NOT NULL;`\n   - **Rename column / table**: `ALTER TABLE employees RENAME COLUMN emp_name TO full_name;` / `ALTER TABLE employees RENAME TO staff;` *(MySQL historically used `CHANGE old new TYPE` to rename + redefine simultaneously.)*\n\n2. **Constraint Operations**:\n   - Always assign **explicit constraint names** (`CONSTRAINT chk_sal CHECK (salary >= 50000)`), because dropping a constraint (`DROP CONSTRAINT chk_sal`) requires knowing its name! *(Auto-generated names like `SYS_C00712` differ across dev/prod.)*\n   - `ADD CONSTRAINT pk_emp PRIMARY KEY (emp_id);` — fails if **any `NULL` OR duplicate** exists!\n   - `ADD CONSTRAINT uq_pan UNIQUE (pan_no);` — fails if duplicate non-`NULL` values exist *(in ANSI SQL/PG/Oracle/MySQL, multiple `NULL`s are permitted under `UNIQUE`; **SQL Server** allows only **one** `NULL` unless filtered index is used!)*\n   - `ADD CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES departments(dept_id);` — fails if any non-`NULL` `dept_id` lacks a matching parent row in `departments`.\n   - `ADD CONSTRAINT chk_sal CHECK (salary >= 50000);` — scans existing rows; fails if even 1 existing row violates it.\n   - **`DROP CONSTRAINT`**: ANSI/PG/Oracle/SQL Server use `DROP CONSTRAINT name`. **MySQL** uniquely uses `DROP FOREIGN KEY name`, `DROP CHECK name`, `DROP PRIMARY KEY`, and `DROP INDEX name` (for `UNIQUE`)!\n\n3. **Existing-Data Validation & Safe Migration Pattern**:\n   - Adding `NOT NULL`, `UNIQUE`, `CHECK`, `PK`, or `FK` to a populated table **validates every existing row** first!\n   - Narrowing a column (e.g., `VARCHAR(50)` → `VARCHAR(10)` or `INT` → `SMALLINT` or `NUMERIC(10,2)` → `INT`) fails if any existing row overflows or loses incompatible characters.\n   - **Safe Zero-Outage Pattern** (for adding a `NOT NULL UNIQUE` column `pan_no`): (1) `ADD` nullable column → (2) `UPDATE` backfill all rows in batches → (3) verify 0 `NULL`s and 0 duplicates → (4) `SET NOT NULL` + `ADD CONSTRAINT uq_pan UNIQUE (pan_no)` (in PostgreSQL, use `NOT VALID` followed by `VALIDATE CONSTRAINT` to avoid holding long blocking locks!).",
        keyDetails: [
          "**`ALTER` = Schema, `UPDATE` = Data**: `ALTER TABLE` changes column definitions/constraints (DDL); `UPDATE` modifies cell values inside rows (DML). Never confuse adding a column (`ALTER`) with populating its values (`UPDATE`)!",
          "**Dialect Syntax Hotspot**: `MODIFY` = Oracle/MySQL; `ALTER COLUMN` = PostgreSQL/SQL Server; `DROP FOREIGN KEY` = MySQL (vs `DROP CONSTRAINT` elsewhere).",
          "**MySQL `MODIFY` Overwrite Trap**: Running `ALTER TABLE t MODIFY salary INT;` in MySQL **strips** any existing `NOT NULL` or `DEFAULT` attribute unless re-specified in the same statement!",
          "**`ADD NOT NULL` Without `DEFAULT`**: Always fails on a non-empty table because existing rows have no value for the new column.",
          "**`UNIQUE` vs `PRIMARY KEY` on `NULL`s**: Both reject duplicates, but `PRIMARY KEY` rejects `NULL`s (and max 1 PK per table), while `UNIQUE` permits multiple `NULL`s in ANSI SQL/PG/Oracle/MySQL (SQL Server permits only 1 `NULL` by default).",
          "**Implicit Commit**: Like `TRUNCATE`/`DROP`, `ALTER TABLE` issues an implicit commit in **Oracle and MySQL**, so it cannot be rolled back there (it IS transactional in PostgreSQL and SQL Server).",
          "**Constraint Check on Existing Rows**: Adding `CHECK (salary > 60000)` on `employees` fails immediately because Nisha earns `50000` — fix data first or adjust threshold."
        ],
        workedExample: {
          title: "Adding Constraints to employees — What Passes vs What Fails",
          scenario:
            "On `employees` (`salary`: 90k, 75k, 90k, 110k, 75k, 50k; `bonus`: 10k, NULL, 12k, 15k, NULL, NULL; `dept_id`: 10, 10, 20, 30, 30, NULL), test 4 `ALTER TABLE` statements.",
          expectedOutcome:
            "1) `ALTER TABLE employees ADD CONSTRAINT chk_sal CHECK (salary >= 50000);` -> **PASSES** (minimum salary is 50000).\n2) `ALTER TABLE employees ADD CONSTRAINT uq_bonus UNIQUE (bonus);` -> **PASSES** in PG/Oracle/MySQL (non-NULL values 10k, 12k, 15k are distinct; 3 NULLs allowed!), **FAILS** in SQL Server (multiple NULLs rejected!).\n3) `ALTER TABLE employees ALTER COLUMN bonus SET NOT NULL;` -> **FAILS** (3 existing NULLs violate NOT NULL — backfill `UPDATE ... SET bonus = 0 WHERE bonus IS NULL` first!).\n4) `ALTER TABLE employees ADD CONSTRAINT uq_sal UNIQUE (salary);` -> **FAILS** (duplicate salaries: `90000` and `75000`)."
        },
        visual: {
          title: "ALTER TABLE Evolution of employees Schema & Data Validation",
          caption: "Schema changes reshape every row's structure and immediately validate constraints against existing rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before ALTER: employees (6 rows, 4 cols shown)",
            beforeHeaders: ["emp_id", "emp_name", "salary", "bonus"],
            beforeRows: [
              ["101", "Asha", "90000", "10000"],
              ["102", "Rohan", "75000", "NULL"],
              ["103", "Meera", "90000", "12000"],
              ["104", "Vikram", "110000", "15000"],
              ["105", "Kabir", "75000", "NULL"],
              ["106", "Nisha", "50000", "NULL"]
            ],
            afterTitle: "After: ADD kyc_ok DEFAULT TRUE + Backfill bonus + CHECK(salary>=50000)",
            afterTables: [
              {
                name: "employees (Schema v2 — valid!)",
                headers: ["emp_id", "emp_name", "salary", "bonus (NOT NULL)", "kyc_ok (NEW)"],
                rows: [
                  ["101", "Asha", "90000", "10000", "TRUE"],
                  ["102", "Rohan", "75000", "0", "TRUE"],
                  ["103", "Meera", "90000", "12000", "TRUE"],
                  ["104", "Vikram", "110000", "15000", "TRUE"],
                  ["105", "Kabir", "75000", "0", "TRUE"],
                  ["106", "Nisha", "50000", "0", "TRUE"]
                ]
              }
            ]
          },
          components: [
            { label: "ADD COLUMN + DEFAULT", desc: "Populates `kyc_ok = TRUE` for all 6 existing rows automatically without error." },
            { label: "Backfill Before NOT NULL", desc: "`bonus` NULLs (Rohan, Kabir, Nisha) must be `UPDATE`d to `0` before `SET NOT NULL` can pass." },
            { label: "CHECK (salary >= 50000)", desc: "Validates Nisha's boundary value `50000 >= 50000` (TRUE) so the constraint attaches cleanly." }
          ],
          walkthroughSteps: [
            "Inspect existing data for NULLs, duplicates, and boundary values before running `ALTER`.",
            "Execute `ADD COLUMN kyc_ok BOOLEAN NOT NULL DEFAULT TRUE` — safe because DEFAULT supplies values for existing rows.",
            "Run `UPDATE employees SET bonus = 0 WHERE bonus IS NULL` to eliminate existing NULLs.",
            "Apply `ALTER COLUMN bonus SET NOT NULL` and `ADD CONSTRAINT chk_sal CHECK (salary >= 50000)`."
          ]
        },
        extraVisuals: [
          {
            title: "Safe 5-Step Production Migration: Adding NOT NULL UNIQUE Column (pan_no)",
            caption: "Avoids immediate ALTER failures and reduces table-lock downtime on populated tables.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Step 1: ADD Nullable Column",
                  statusNote: "Instant metadata change — no existing-row failure",
                  cells: [
                    { label: "ALTER TABLE employees ADD pan_no VARCHAR(10)", highlight: "accent" },
                    { label: "Existing rows = NULL", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "Step 2: Backfill Data (DML)",
                  statusNote: "Populate PAN values in safe batches",
                  cells: [
                    { label: "UPDATE employees SET pan_no = ...", highlight: "accent" },
                    { label: "0 NULLs remain", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 3: Audit Duplicates & NULLs",
                  statusNote: "Verify before locking the schema",
                  cells: [
                    { label: "GROUP BY pan_no HAVING COUNT(*) > 1", highlight: "warn" },
                    { label: "0 rows returned", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 4: Enforce NOT NULL & UNIQUE",
                  statusNote: "Now succeeds cleanly without error",
                  cells: [
                    { label: "SET NOT NULL", highlight: "success" },
                    { label: "ADD CONSTRAINT uq_pan UNIQUE (pan_no)", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 5: Verify (PG: VALIDATE CONSTRAINT)",
                  statusNote: "Postgres NOT VALID skips long AccessExclusiveLock",
                  cells: [
                    { label: "Schema locked", highlight: "success" },
                    { label: "Future bad writes blocked", highlight: "success" }
                  ]
                }
              ]
            },
            components: [
              { label: "Audit Step", desc: "Always check duplicates and NULLs before applying `UNIQUE`/`PRIMARY KEY`/`NOT NULL`." },
              { label: "PG NOT VALID Pattern", desc: "PostgreSQL can add `CHECK`/`FK` as `NOT VALID` instantly, then validate under a weaker lock." }
            ],
            walkthroughSteps: [
              "Start nullable so existing rows pass immediately.",
              "Backfill values via batched `UPDATE` statements.",
              "Run diagnostic `GROUP BY ... HAVING COUNT(*) > 1` and `IS NULL` queries.",
              "Tighten constraints (`NOT NULL`, `UNIQUE`) once existing data satisfies them."
            ]
          }
        ],
        comparisonTable: {
          title: "ALTER TABLE Dialect Syntax Cheat Sheet",
          headers: ["Operation", "PostgreSQL", "Oracle", "MySQL", "SQL Server"],
          rows: [
            ["Add column", "ADD [COLUMN] col type", "ADD col type", "ADD [COLUMN] col type", "ADD col type"],
            ["Drop column", "DROP COLUMN col", "DROP COLUMN col", "DROP COLUMN col", "DROP COLUMN col"],
            ["Change data type", "ALTER COLUMN col TYPE type", "MODIFY col type", "MODIFY [COLUMN] col type", "ALTER COLUMN col type"],
            ["Add NOT NULL", "ALTER COLUMN col SET NOT NULL", "MODIFY col NOT NULL", "MODIFY col type NOT NULL", "ALTER COLUMN col type NOT NULL"],
            ["Rename column", "RENAME COLUMN old TO new", "RENAME COLUMN old TO new", "RENAME COLUMN old TO new", "EXEC sp_rename 't.old','new','COLUMN'"],
            ["Drop FK constraint", "DROP CONSTRAINT fk_name", "DROP CONSTRAINT fk_name", "DROP FOREIGN KEY fk_name", "DROP CONSTRAINT fk_name"],
            ["Drop CHECK constraint", "DROP CONSTRAINT chk_name", "DROP CONSTRAINT chk_name", "DROP CHECK chk_name", "DROP CONSTRAINT chk_name"],
            ["Transactional rollback?", "Yes", "No (implicit commit)", "No (implicit commit)", "Yes"]
          ]
        },
        examples: [
          {
            title: "Complete ALTER Lifecycle on employees (Add, Rename, Modify, Constrain, Drop)",
            description: "Uses named constraints and PostgreSQL/ANSI syntax with realistic outcomes.",
            language: "sql",
            code: `-- 1) Add new column with safe default for existing 6 rows
ALTER TABLE employees
  ADD COLUMN kyc_verified BOOLEAN NOT NULL DEFAULT TRUE;

-- 2) Widen salary precision (safe widening: no data loss)
ALTER TABLE employees
  ALTER COLUMN salary TYPE NUMERIC(12, 2);

-- 3) Add named CHECK constraint (passes: min salary = 50000)
ALTER TABLE employees
  ADD CONSTRAINT chk_min_salary CHECK (salary >= 50000);

-- 4) Drop the CHECK constraint by explicit name
ALTER TABLE employees
  DROP CONSTRAINT chk_min_salary;

-- 5) Rename a column (metadata-only!)
ALTER TABLE employees
  RENAME COLUMN emp_name TO full_name;`,
            output: `Step 1: ALTER TABLE -> kyc_verified added; all 6 existing rows set to TRUE.
Step 2: ALTER TABLE -> salary widened to NUMERIC(12,2) (e.g., 90000.00).
Step 3: ALTER TABLE -> chk_min_salary added (validated all 6 rows: min=50000).
Step 4: ALTER TABLE -> chk_min_salary removed cleanly.
Step 5: ALTER TABLE -> emp_name renamed to full_name (data intact).`
          },
          {
            title: "Constraint Migration Failure & Safe Backfill Fix",
            description: "Illustrates why ALTER fails on dirty existing data and how to fix it safely.",
            language: "sql",
            code: `-- FAILS immediately because 3 employees (102, 105, 106) have bonus = NULL:
ALTER TABLE employees
  ALTER COLUMN bonus SET NOT NULL;

-- FAILS because Asha (101) & Meera (103) share salary = 90000 (and 102/105 share 75000):
ALTER TABLE employees
  ADD CONSTRAINT uq_salary UNIQUE (salary);

-- SAFE FIX for bonus NOT NULL:
UPDATE employees SET bonus = 0 WHERE bonus IS NULL;
ALTER TABLE employees ALTER COLUMN bonus SET NOT NULL;`,
            output: `1st ALTER -> ERROR: column "bonus" of relation "employees" contains null values
2nd ALTER -> ERROR: could not create unique index "uq_salary": Key (salary)=(90000) is duplicated
UPDATE    -> UPDATE 3 (rows 102, 105, 106 updated from NULL to 0)
3rd ALTER -> ALTER TABLE (succeeded!)`
          }
        ],
        prosCons: {
          advantages: [
            "**In-Place Schema Evolution**: Adds fields, widens precision, and enforces new business rules without exporting/reimporting whole tables.",
            "**Named Constraints**: Explicit constraint names simplify auditing, error messages, and clean roll-forward/drop scripts.",
            "**Data Integrity Guarantee**: Existing rows are automatically validated against newly added constraints."
          ],
          disadvantages: [
            "**Dialect Fragmentation**: `MODIFY` vs `ALTER COLUMN`, `DROP FOREIGN KEY` vs `DROP CONSTRAINT`, and `sp_rename` vary sharply across DBMSs.",
            "**Table Locks on Large Tables**: Rewriting column types or validating constraints can block concurrent reads/writes if not staged carefully.",
            "**Irreversible in Oracle/MySQL**: Implicit commit prevents wrapping `ALTER` inside a `BEGIN ... ROLLBACK` safety net."
          ],
          useCases: [
            "Adding regulatory compliance columns (`kyc_verified`, `pan_no`) to live customer/employee tables.",
            "Widening numeric types (`INT` → `BIGINT` / `NUMERIC(14,2)`) before volume overflow.",
            "Adding `FOREIGN KEY`, `CHECK`, or `UNIQUE` constraints during data-quality remediation."
          ]
        },
        examPoints: [
          "**`ALTER` = DDL (structure), `UPDATE` = DML (row values)** — classic distinction question!",
          "**`MODIFY` (Oracle/MySQL) vs `ALTER COLUMN` (PostgreSQL/SQL Server)** is the #1 `ALTER` syntax MCQ.",
          "**`ADD col INT NOT NULL` without `DEFAULT`** fails on any table with ≥1 row.",
          "**Adding `PRIMARY KEY`** fails if existing rows have **NULLs OR duplicates**; adding **`UNIQUE`** fails on duplicates (and >1 NULL in SQL Server).",
          "**MySQL `DROP` constraint quirk**: Uses `DROP FOREIGN KEY name` / `DROP CHECK name` / `DROP PRIMARY KEY` instead of generic `DROP CONSTRAINT name`.",
          "**Safe `ALTER` workflow**: Add nullable → Backfill (`UPDATE`) → Audit duplicates/NULLs → Enforce `NOT NULL` / `UNIQUE` / `CHECK`."
        ],
        quickRevision: [
          {
            id: "sqlr-alter-q1",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement changes the data type of column `salary` from `INT` to `DECIMAL(12,2)` in **Oracle / MySQL** vs **PostgreSQL**?",
            options: [
              "Oracle/MySQL: `UPDATE TABLE` — PostgreSQL: `CHANGE COLUMN`",
              "Oracle/MySQL: `ALTER TABLE employees MODIFY salary DECIMAL(12,2);` — PostgreSQL: `ALTER TABLE employees ALTER COLUMN salary TYPE DECIMAL(12,2);`",
              "Oracle/MySQL: `ALTER TABLE employees ALTER COLUMN salary TYPE DECIMAL(12,2);` — PostgreSQL: `ALTER TABLE employees MODIFY salary DECIMAL(12,2);`",
              "Both require `DROP COLUMN` followed by `ADD COLUMN` to change a type"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `UPDATE TABLE` is invalid SQL syntax (`UPDATE` is DML for rows).",
              "Correct: Oracle/MySQL use `MODIFY`, whereas PostgreSQL uses `ALTER COLUMN ... TYPE` (and SQL Server uses `ALTER COLUMN ... <type>` without `TYPE`).",
              "Incorrect: Swaps Oracle/MySQL and PostgreSQL syntax.",
              "Incorrect: `ALTER TABLE` can widen/convert compatible types directly in place."
            ],
            answer: "Oracle/MySQL: `ALTER TABLE employees MODIFY salary DECIMAL(12,2);` — PostgreSQL: `ALTER TABLE employees ALTER COLUMN salary TYPE DECIMAL(12,2);`",
            explanation: "SQL dialect syntax for modifying columns differs across major engines: `MODIFY` (Oracle, MySQL), `ALTER COLUMN col TYPE` (PostgreSQL), and `ALTER COLUMN col type` (SQL Server)."
          },
          {
            id: "sqlr-alter-q2",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `trades` currently contains 1,000 rows. What happens when you execute `ALTER TABLE trades ADD settlement_ref VARCHAR(20) NOT NULL;`?",
            options: [
              "It succeeds and fills existing rows with empty strings ''",
              "It succeeds and fills existing rows with NULL",
              "It fails because existing rows would receive NULL, violating NOT NULL without a DEFAULT clause",
              "It deletes the 1,000 existing rows first and then adds the column"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: SQL does not invent empty strings for a `NOT NULL` column without a `DEFAULT` clause (except in obsolete non-strict MySQL modes).",
              "Incorrect: Filling with `NULL` directly violates the declared `NOT NULL` constraint.",
              "Correct: Without a `DEFAULT` value, existing rows have no valid non-NULL value for `settlement_ref`, so strict SQL rejects the `ALTER` statement.",
              "Incorrect: `ALTER TABLE` never deletes rows to make a constraint fit."
            ],
            answer: "It fails because existing rows would receive NULL, violating NOT NULL without a DEFAULT clause",
            explanation: "Always supply a `DEFAULT` value or add the column as nullable first, backfill with `UPDATE`, and then apply `SET NOT NULL`."
          },
          {
            id: "sqlr-alter-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `employees` (`bonus` values: `10000, NULL, 12000, 15000, NULL, NULL`; `salary` values: `90000, 75000, 90000, 110000, 75000, 50000`), which `ALTER TABLE` statement succeeds in **PostgreSQL / Oracle / MySQL**?",
            options: [
              "ALTER TABLE employees ADD CONSTRAINT pk_bonus PRIMARY KEY (bonus);",
              "ALTER TABLE employees ADD CONSTRAINT uq_salary UNIQUE (salary);",
              "ALTER TABLE employees ADD CONSTRAINT uq_bonus UNIQUE (bonus);",
              "ALTER TABLE employees ADD CONSTRAINT chk_sal CHECK (salary > 60000);"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `PRIMARY KEY` forbids `NULL`, and `bonus` has 3 `NULL`s.",
              "Incorrect: `salary` has duplicates (`90000` twice, `75000` twice), failing `UNIQUE`.",
              "Correct: All non-NULL `bonus` values (`10000, 12000, 15000`) are distinct, and ANSI SQL / PostgreSQL / Oracle / MySQL permit multiple `NULL`s in a `UNIQUE` constraint! *(Note: SQL Server would reject it.)*",
              "Incorrect: Nisha has `salary = 50000`, which violates `salary > 60000`."
            ],
            answer: "ALTER TABLE employees ADD CONSTRAINT uq_bonus UNIQUE (bonus);",
            explanation: "`UNIQUE` rejects duplicate non-NULL values while permitting multiple `NULL`s in ANSI SQL, PostgreSQL, Oracle, and MySQL — contrasting with `PRIMARY KEY` (which rejects every `NULL`)."
          },
          {
            id: "sqlr-alter-q4",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact difference between `ALTER TABLE employees DROP COLUMN bonus;` and `UPDATE employees SET bonus = NULL;`?",
            options: [
              "Both produce identical table schemas with 0 values in `bonus`",
              "`DROP COLUMN` permanently removes the `bonus` column from the schema (DDL); `UPDATE ... SET bonus = NULL` keeps the column and clears its cell values (DML)",
              "`UPDATE ... SET bonus = NULL` drops the column; `DROP COLUMN` only clears data",
              "`DROP COLUMN` can always be undone with `ROLLBACK` in Oracle and MySQL"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `DROP COLUMN` removes the column from the table definition itself, changing the degree (arity) of the relation.",
              "Correct: `DROP COLUMN` is DDL reducing the table's column count by 1; `UPDATE` is DML preserving the schema while setting existing cell values to `NULL`.",
              "Incorrect: Reverses DDL and DML effects.",
              "Incorrect: In Oracle and MySQL, `ALTER TABLE` triggers an implicit commit and cannot be rolled back."
            ],
            answer: "`DROP COLUMN` permanently removes the `bonus` column from the schema (DDL); `UPDATE ... SET bonus = NULL` keeps the column and clears its cell values (DML)",
            explanation: "A foundational relational distinction: `ALTER ... DROP COLUMN` reduces the **degree** (number of columns), whereas `UPDATE` changes **attribute values** inside existing rows."
          },
          {
            id: "sqlr-alter-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In **MySQL**, a developer created a foreign key with `CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES departments(dept_id)`. Which command drops it, and why does `ALTER TABLE employees MODIFY salary INT;` pose a subtle bug if `salary` was `INT NOT NULL DEFAULT 50000`?",
            options: [
              "`DROP CONSTRAINT fk_emp_dept`; MySQL keeps `NOT NULL` and `DEFAULT` intact automatically",
              "`DROP FOREIGN KEY fk_emp_dept`; MySQL's `MODIFY` replaces the entire column definition, silently stripping `NOT NULL` and `DEFAULT` unless restated",
              "`REMOVE FK fk_emp_dept`; MySQL rejects `MODIFY` if `DEFAULT` exists",
              "`DROP INDEX fk_emp_dept`; MySQL automatically converts `INT` to `BIGINT`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: MySQL uses `DROP FOREIGN KEY` (not generic `DROP CONSTRAINT` for FKs), and `MODIFY` overwrites omitted column attributes!",
              "Correct: MySQL requires `DROP FOREIGN KEY fk_emp_dept`, and omitting `NOT NULL DEFAULT 50000` in `MODIFY` silently resets the column to nullable with no default — a notorious production bug!",
              "Incorrect: `REMOVE FK` is invalid SQL syntax.",
              "Incorrect: `DROP INDEX` removes indexes (not the FK rule itself), and `INT` does not auto-promote to `BIGINT`."
            ],
            answer: "`DROP FOREIGN KEY fk_emp_dept`; MySQL's `MODIFY` replaces the entire column definition, silently stripping `NOT NULL` and `DEFAULT` unless restated",
            explanation: "Always restate full column nullability and defaults when using MySQL `MODIFY`, and remember MySQL's specialized `DROP FOREIGN KEY` / `DROP CHECK` / `DROP PRIMARY KEY` syntax."
          },
          {
            id: "sqlr-alter-q6",
            type: "Scenario",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You must add a `NOT NULL UNIQUE` column `pan_no` to a live 10-million-row `clients` table without causing an immediate failure. Which sequence is CORRECT?",
            options: [
              "ADD `pan_no` NOT NULL UNIQUE → UPDATE backfill values",
              "ADD `pan_no` nullable → UPDATE backfill values in batches → verify 0 NULLs & 0 duplicates → SET NOT NULL & ADD UNIQUE",
              "TRUNCATE `clients` → ADD `pan_no` NOT NULL UNIQUE",
              "ADD UNIQUE(`pan_no`) before adding the `pan_no` column"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Fails immediately on step 1 because existing 10M rows have no `pan_no` value.",
              "Correct: Adding nullable first succeeds instantaneously; batched `UPDATE` backfills data cleanly; auditing ensures constraint validity; finally tightening to `NOT NULL UNIQUE` succeeds safely.",
              "Incorrect: Truncating destroys 10 million live production client records!",
              "Incorrect: You cannot attach a `UNIQUE` constraint to a column that does not exist yet."
            ],
            answer: "ADD `pan_no` nullable → UPDATE backfill values in batches → verify 0 NULLs & 0 duplicates → SET NOT NULL & ADD UNIQUE",
            explanation: "This expand-backfill-contract migration pattern is the gold standard for safe schema evolution on populated production tables."
          }
        ]
      }
    ]
  },
  // ============================================================================
  // MODULE 2: Joins, Aggregates & Set Operations (4 concepts)
  // ============================================================================
  {
    id: "sqlr-topic-joins-agg",
    title: "2. Joins, Aggregates & Set Operations",
    moduleId: "sqlr-mod-joins-agg",
    moduleTitle: "Module 2 · Joins, Aggregates & Set Operations",
    summary:
      "Combine tables accurately with INNER, OUTER, CROSS, and SELF joins while mastering duplicate-key multiplication and the ON-vs-WHERE trap; summarize groups safely around NULLs; and unite or diff rowsets with UNION, UNION ALL, INTERSECT, and EXCEPT.",
    concepts: [
      // ------------------------------------------------------------------------
      // 4. INNER JOIN
      // ------------------------------------------------------------------------
      {
        id: "sqlr-inner-join",
        title: "INNER JOIN",
        difficulty: "Beginner",
        estimatedReadMins: 11,
        subtopic: "Inner & Equi-Joins",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "INNER JOIN", "NATURAL JOIN", "USING", "Equijoin", "SEBI Phase I"],
        interactiveType: "sql-joins",
        definition:
          "An **`INNER JOIN`** (equivalently written simply as **`JOIN`**, corresponding to relational algebra **θ-join `R ⋈_θ S`**) pairs rows from two tables **only when the join predicate evaluates to `TRUE`**. Unmatched rows from either table — and any row whose join key is `NULL` (since `NULL = NULL` is `UNKNOWN`, never `TRUE`) — are excluded from the result.",
        whyItExists:
          "Normalized relational databases split entities across separate tables (`departments`, `employees`, `trades`) to eliminate update/insertion anomalies and redundant storage. `INNER JOIN` reconstructs combined views (e.g., *which department executed which settled trade?*) cleanly on demand without duplicating employee or department attributes inside every trade row.",
        howItWorks:
          "1. **Explicit SQL-92 `ON` vs Implicit Comma Join**:\n   - Prefer `FROM employees e INNER JOIN trades t ON e.emp_id = t.emp_id;` over legacy `FROM employees e, trades t WHERE e.emp_id = t.emp_id;`.\n   - Separating **join predicates (`ON`)** from **filter predicates (`WHERE`)** eliminates accidental Cartesian products when a join condition is forgotten and prevents subtle bugs when converting to `OUTER JOIN`.\n\n2. **`ON` vs `USING(col)` vs `NATURAL JOIN`**:\n   - **`ON e.emp_id = t.emp_id`**: Explicit condition; works for different column names (`a.id = b.owner_id`) and non-equality predicates (`BETWEEN`, `<`, `>`). Keeps **both** `e.emp_id` and `t.emp_id` in the output.\n   - **`USING (emp_id)`**: Requires identical column names; **coalesces** both join columns into a **single** `emp_id` column in output. In strict ANSI SQL / PostgreSQL / Oracle, you **cannot qualify** `emp_id` with a table alias (`e.emp_id` raises an error!).\n   - **`NATURAL JOIN`**: Implicitly equijoins on **ALL columns sharing identical names** across both tables and coalesces them! *(MASSIVE PRODUCTION TRAP: adding a `status` or `updated_at` column to one table later silently changes the join condition — e.g., `trades NATURAL JOIN orders` joins on **4 columns**: `emp_id, symbol, side, qty`!)*\n\n3. **Equijoin vs Theta (Non-Equi) Join**:\n   - **Equijoin**: uses `=` (`e.dept_id = d.dept_id`).\n   - **Non-Equi (Theta) Join**: uses `<`, `<=`, `>`, `>=`, `!=`, or `BETWEEN` — e.g., assigning salary grades via `INNER JOIN pay_bands b ON e.salary BETWEEN b.min_sal AND b.max_sal`.\n\n4. **Duplicate-Key Row Multiplication Formula (HIGH-YIELD NUMERICAL!)**:\n   - For every distinct **non-NULL** join key value `k_i` that appears `m_i` times in table `R` and `n_i` times in table `S`, `INNER JOIN` emits **`m_i × n_i`** paired rows!\n   - Total output rows = **`∑ (m_i × n_i)`** over all non-NULL keys `k_i`.\n   - Special case: if all `|R|` rows and all `|S|` rows share the same single non-NULL key, output = `|R| × |S|` (maximum possible!). Minimum = `0` (disjoint keys or all `NULL`s).\n\n5. **Physical Join Execution Algorithms (Brief Exam Note)**:\n   - **Nested-Loop Join**: `O(|R| × |S|)` worst-case (or `O(|R| log |S|)` with an index on inner key) — best for small outer tables or selective index lookups.\n   - **Sort-Merge Join**: `O(|R| log |R| + |S| log |S|)` — ideal when inputs are pre-sorted or output needs sorting.\n   - **Hash Join**: `O(|R| + |S|)` average — builds a hash table on the smaller relation; fastest for large unsorted **equijoins** (cannot directly run non-equi `<`/`>` joins!).",
        keyDetails: [
          "**`NULL` Never Matches `NULL`**: Under three-valued logic, `NULL = NULL` evaluates to `UNKNOWN`, NOT `TRUE` — so `T6 (emp_id = NULL)` and `Nisha (dept_id = NULL)` are **always dropped** by `INNER JOIN`.",
          "**Row Multiplication**: Duplicate keys multiply, they do NOT stay 1-to-1! Formula: `Total Rows = ∑ (m_i × n_i)` across non-NULL keys `k_i`.",
          "**`NATURAL JOIN` Hazard**: Silently joins on **every** identically named column. On `trades` and `orders`, it joins on `(emp_id, symbol, side, qty)` yielding **2 rows** instead of joining on `emp_id` alone (**4 rows**).",
          "**`USING(col)` Qualifier Rule**: After `JOIN ... USING (dept_id)`, writing `SELECT e.dept_id` is an **error** in strict SQL (PostgreSQL/Oracle) because `USING` merges the pair into one unqualified `dept_id`.",
          "**Default `JOIN` = `INNER JOIN`**: Writing bare `FROM a JOIN b ON ...` always performs an `INNER JOIN`.",
          "**3-Table Join Chaining**: `departments d JOIN employees e ON d.dept_id = e.dept_id JOIN trades t ON e.emp_id = t.emp_id` — any row unmatched at *either* hop drops out.",
          "**Hash Join Limitation**: Hash Join supports **equijoins (`=`)** only; theta/range joins (`BETWEEN`, `<`, `>`) fall back to Nested-Loop or Merge strategies."
        ],
        workedExample: {
          title: "Duplicate-Key Multiplication & NULL Non-Matching Trace",
          scenario:
            "Relation `R(k)` has 7 rows: `[1, 1, 1, 2, 2, NULL, NULL]`. Relation `S(k)` has 5 rows: `[1, 1, 3, NULL, NULL]`. Compute the exact row count of `SELECT * FROM R INNER JOIN S ON R.k = S.k;`.",
          expectedOutcome:
            "Group counts by non-NULL key:\n• `k = 1`: `m_1 = 3`, `n_1 = 2` → `3 × 2 = 6` rows.\n• `k = 2`: `m_2 = 2`, `n_2 = 0` → `2 × 0 = 0` rows.\n• `k = 3`: `m_3 = 0`, `n_3 = 1` → `0 × 1 = 0` rows.\n• `k = NULL`: `NULL = NULL` is `UNKNOWN` → **0 rows** (NOT `2 × 2 = 4`!).\nTotal `INNER JOIN` rows = **6 rows**."
        },
        visual: {
          title: "employees INNER JOIN trades ON e.emp_id = t.emp_id (5 rows)",
          caption: "Only matching non-NULL emp_id keys survive; unmatched employees (102, 105, 106) and NULL-key trade (T6) are discarded.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input: employees (6 rows) ⋈ trades (6 rows)",
            beforeHeaders: ["Side", "emp_id", "emp_name / trade_id", "Role / Symbol", "Match?"],
            beforeRows: [
              ["employees", "101", "Asha", "Analyst", "Matches T1, T2 (×2)"],
              ["employees", "102", "Rohan", "Officer", "NO match — dropped"],
              ["employees", "103", "Meera", "Analyst", "Matches T3 (×1)"],
              ["employees", "104", "Vikram", "Engineer", "Matches T4, T5 (×2)"],
              ["employees", "105, 106", "Kabir, Nisha", "Analyst, Trainee", "NO match — dropped"],
              ["trades", "NULL", "T6", "RELIANCE", "NULL ≠ anything — dropped"]
            ],
            afterTitle: "INNER JOIN Output (2 + 1 + 2 = 5 rows)",
            afterTables: [
              {
                name: "Matched Resultset (5 rows)",
                headers: ["emp_id", "emp_name", "trade_id", "symbol", "qty", "status"],
                rows: [
                  ["101", "Asha", "T1", "TCS", "100", "SETTLED"],
                  ["101", "Asha", "T2", "INFY", "50", "SETTLED"],
                  ["103", "Meera", "T3", "TCS", "200", "PENDING"],
                  ["104", "Vikram", "T4", "HDFCBANK", "150", "SETTLED"],
                  ["104", "Vikram", "T5", "INFY", "80", "CANCELLED"]
                ]
              }
            ]
          },
          components: [
            { label: "1-to-Many Expansion", desc: "Asha (101) and Vikram (104) each appear **twice** because each executed 2 trades (`1 × 2 = 2`)." },
            { label: "Dropped Unmatched Left", desc: "Rohan (102), Kabir (105), and Nisha (106) have zero trades, so they disappear." },
            { label: "Dropped NULL Right", desc: "Trade `T6` has `emp_id = NULL` — excluded because `NULL = emp_id` is never `TRUE`." }
          ],
          walkthroughSteps: [
            "Match `101` (1 row in `employees`) against `101` (2 rows in `trades`: `T1, T2`) → emit 2 rows.",
            "Match `103` (1 row) against `103` (`T3`) → emit 1 row.",
            "Match `104` (1 row) against `104` (`T4, T5`) → emit 2 rows.",
            "Discard `102, 105, 106` (no trades) and `T6` (`NULL` key) → final count = 5 rows."
          ]
        },
        extraVisuals: [
          {
            title: "Duplicate-Key Multiplication: ∑ (m_i × n_i) with NULLs",
            caption: "Shows why duplicate keys explode row counts while NULL keys contribute strictly zero matches in INNER JOIN.",
            spec: {
              kind: "table-transform",
              beforeTitle: "Key Frequency in R (7 rows) vs S (5 rows)",
              beforeHeaders: ["Join Key k", "Count in R (m_i)", "Count in S (n_i)", "Rule", "Output Rows"],
              beforeRows: [
                ["1", "3", "2", "3 × 2", "6"],
                ["2", "2", "0", "2 × 0", "0"],
                ["3", "0", "1", "0 × 1", "0"],
                ["NULL", "2", "2", "UNKNOWN (dropped)", "0"]
              ],
              afterTitle: "Total Output Cardinality",
              afterTables: [
                {
                  name: "INNER JOIN Summary",
                  headers: ["Metric", "Value", "Note"],
                  rows: [
                    ["Total INNER JOIN rows", "6", "All 6 rows have k = 1"],
                    ["If NULL matched (WRONG!)", "10", "Common trap: 6 + (2×2)"],
                    ["Max possible (7×5)", "35", "If all rows shared key 1"]
                  ]
                }
              ]
            },
            components: [
              { label: "Multiplicative Key k=1", desc: "Every `1` in R pairs with every `1` in S, generating `3 × 2 = 6` rows." },
              { label: "Zero Contribution of NULL", desc: "Even with two `NULL`s on each side, `NULL = NULL` is `UNKNOWN`, contributing 0 rows." }
            ],
            walkthroughSteps: [
              "Build frequency histograms of non-NULL keys for R and S.",
              "Multiply frequencies for matching keys: `k=1 → 3 × 2 = 6`.",
              "Ignore unmatched keys (`2`, `3`) and completely exclude all `NULL` keys.",
              "Sum all products → `6` total output rows."
            ]
          }
        ],
        comparisonTable: {
          title: "Join Syntax Comparison: ON vs USING vs NATURAL vs Comma vs CROSS",
          headers: ["Form", "Join Condition", "Duplicate Key Cols?", "Handles Differing Names?", "Safety / Exam Verdict"],
          rows: [
            ["INNER JOIN ... ON", "Explicit boolean expr", "Both kept (`e.id, t.id`)", "Yes + non-equi (`<, BETWEEN`)", "Best practice — always preferred"],
            ["INNER JOIN ... USING(c)", "Equality on listed `c`", "Coalesced to 1 `c`", "No (must match name)", "No table alias allowed on `c` in strict SQL"],
            ["NATURAL JOIN", "ALL shared col names", "Coalesced to 1 each", "No", "Dangerous — schema changes silently alter join!"],
            ["Implicit Comma (`FROM a, b`)", "In `WHERE` clause", "Both kept", "Yes", "Legacy; easy to omit condition → Cartesian explosion"],
            ["CROSS JOIN", "None (all pairs)", "Both kept", "N/A", "Always emits `|R| × |S|` rows"]
          ]
        },
        examples: [
          {
            title: "3-Table INNER JOIN: departments → employees → trades",
            description: "Links department names, employees, and trade records; drops dept 40 Legal, unassigned Nisha, and NULL-emp trade T6.",
            language: "sql",
            code: `SELECT d.dept_name, e.emp_name, t.trade_id, t.symbol,
       t.qty * t.price AS trade_value
FROM departments d
INNER JOIN employees e ON d.dept_id = e.dept_id
INNER JOIN trades t    ON e.emp_id  = t.emp_id
ORDER BY t.trade_id;`,
            output: `dept_name    | emp_name | trade_id | symbol   | trade_value
-------------+----------+----------+----------+------------
Surveillance | Asha     | T1       | TCS      | 350000
Surveillance | Asha     | T2       | INFY     | 80000
Enforcement  | Meera    | T3       | TCS      | 704000
Market Data  | Vikram   | T4       | HDFCBANK | 255000
Market Data  | Vikram   | T5       | INFY     | 129600
(5 rows)`
          },
          {
            title: "The NATURAL JOIN Trap: trades vs orders",
            description: "trades and orders share 4 column names (emp_id, symbol, side, qty) — NATURAL JOIN silently matches ALL 4!",
            language: "sql",
            code: `-- Explicit ON on emp_id alone -> 4 rows (T1-O1, T2-O1, T4-O3, T5-O3)
SELECT t.trade_id, o.order_id, t.emp_id
FROM trades t
INNER JOIN orders o ON t.emp_id = o.emp_id
ORDER BY t.trade_id, o.order_id;

-- NATURAL JOIN silently equates (emp_id, symbol, side, qty) -> ONLY 2 rows!
SELECT trade_id, order_id, emp_id, symbol, side, qty
FROM trades
NATURAL JOIN orders
ORDER BY trade_id;`,
            output: `Explicit ON (4 rows):
trade_id | order_id | emp_id
---------+----------+-------
T1       | O1       | 101
T2       | O1       | 101
T4       | O3       | 104
T5       | O3       | 104

NATURAL JOIN (2 rows — T2 and T5 silently disappeared!):
trade_id | order_id | emp_id | symbol   | side | qty
---------+----------+--------+----------+------+----
T1       | O1       | 101    | TCS      | BUY  | 100
T4       | O3       | 104    | HDFCBANK | BUY  | 150`
          }
        ],
        prosCons: {
          advantages: [
            "**Clean Normalization**: Lets you keep normalized tables while composing arbitrary multi-table reports at query time.",
            "**Optimizer-Friendly**: Equijoins (`=`) unlock Hash Join (`O(N+M)`), Sort-Merge Join, and B-Tree index nested-loop lookups.",
            "**Explicit `ON` Safety**: Separates join relationships from business filters cleanly."
          ],
          disadvantages: [
            "**Silent Data Loss**: Unmatched rows (e.g., employees with 0 trades, orphan `T6`) vanish silently unless an `OUTER JOIN` is used.",
            "**Row Multiplication Surprise**: Joining a 1-to-many table before `SUM(e.salary)` silently double-counts salaries!",
            "**`NATURAL JOIN` Fragility**: Adding a column named `created_at` to both tables silently breaks existing production queries."
          ],
          useCases: [
            "Joining normalized OLTP entities (`orders`, `trades`, `employees`, `departments`) for valid matched reports.",
            "Range/band lookups via non-equi theta join (`salary BETWEEN min_sal AND max_sal`).",
            "Re-normalizing star-schema fact tables with dimension lookup tables."
          ]
        },
        examPoints: [
          "**Duplicate-Key Formula**: `INNER JOIN` cardinality = `∑ (m_i × n_i)` over distinct non-NULL keys; min = `0`, max = `|R| × |S|`.",
          "**`NULL = NULL` is `UNKNOWN`**: `NULL` keys **never** match in `INNER JOIN` (unlike `GROUP BY`, `DISTINCT`, and `UNION`/`INTERSECT`/`EXCEPT`!).",
          "**`NATURAL JOIN` = Equijoin on ALL identically named columns**, coalescing them; avoid in production because it breaks silently on schema changes.",
          "**`USING(col)`** coalesces `col` so `t.col` fails in strict ANSI/PostgreSQL/Oracle — reference bare `col`!",
          "**Join-then-Aggregate Double-Counting Trap**: Joining `employees` (Asha salary 90000) to `trades` (2 trades) before `SUM(salary)` counts Asha's salary **twice** (180000)!",
          "**Algorithm Matching**: Equijoins → Hash Join `O(|R|+|S|)`; pre-sorted inputs → Sort-Merge; small outer + indexed inner → Index Nested-Loop."
        ],
        quickRevision: [
          {
            id: "sqlr-ij-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `A(k)` contains `[10, 10, 10, 20, NULL, NULL]` and Table `B(k)` contains `[10, 10, 30, NULL]`. How many rows are returned by `SELECT * FROM A INNER JOIN B ON A.k = B.k;`?",
            options: [
              "2",
              "6",
              "8",
              "12"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `2` would be a set intersection count ignoring duplicates.",
              "Correct: Key `10` appears 3 times in `A` and 2 times in `B` → `3 × 2 = 6` rows. Keys `20` and `30` have 0 matches. `NULL`s never match `NULL` (`0` rows). Total = `6`.",
              "Incorrect: `8` mistakenly adds `2 × 1 = 2` for matching `NULL` with `NULL`, violating SQL three-valued logic!",
              "Incorrect: `12` is an unrelated overcount (half of `6 × 4 = 24`)."
            ],
            answer: "6",
            explanation: "Apply `∑ (m_i × n_i)` over non-NULL keys: only `k = 10` matches (`3 × 2 = 6`). `NULL = NULL` evaluates to `UNKNOWN`, contributing 0 rows."
          },
          {
            id: "sqlr-ij-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Tables `trades(trade_id, emp_id, symbol, side, qty, price, trade_date, status)` and `orders(order_id, emp_id, symbol, side, qty, order_status)` share four column names: `emp_id, symbol, side, qty`. Compared to `trades INNER JOIN orders ON trades.emp_id = orders.emp_id`, how does `trades NATURAL JOIN orders` behave on our canonical tables?",
            options: [
              "Returns the exact same 4 rows because both join on the primary/foreign key `emp_id`",
              "Returns only 2 rows (`T1-O1` and `T4-O3`) because `NATURAL JOIN` silently requires equality on ALL 4 shared columns",
              "Raises a syntax error because tables can share at most 1 column in a `NATURAL JOIN`",
              "Returns a 30-row Cartesian product"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `NATURAL JOIN` does NOT inspect FK metadata — it blindly matches ALL identically named columns.",
              "Correct: Matching `(emp_id, symbol, side, qty)` filters out `T2-O1` and `T5-O3` (different symbol/side/qty), leaving only `T1-O1` (`101, TCS, BUY, 100`) and `T4-O3` (`104, HDFCBANK, BUY, 150`).",
              "Incorrect: `NATURAL JOIN` permits any number of shared column names.",
              "Incorrect: A Cartesian product happens only when tables share ZERO column names."
            ],
            answer: "Returns only 2 rows (`T1-O1` and `T4-O3`) because `NATURAL JOIN` silently requires equality on ALL 4 shared columns",
            explanation: "`NATURAL JOIN` compares every column name shared between both tables — making it notoriously fragile when non-key columns like `symbol`, `side`, `qty`, or `status` share names."
          },
          {
            id: "sqlr-ij-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `SELECT e.dept_id, d.dept_name FROM employees e INNER JOIN departments d USING (dept_id);` throw an error in PostgreSQL and Oracle?",
            options: [
              "`USING` is only valid with `OUTER JOIN`, not `INNER JOIN`",
              "Because `USING (dept_id)` coalesces both join columns into a single unqualified `dept_id`, so table qualifier `e.dept_id` is forbidden",
              "`dept_id` must be listed twice inside `USING (dept_id, dept_id)`",
              "Table aliases (`e`, `d`) cannot be used anywhere with `INNER JOIN`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `USING` works with both `INNER` and `OUTER` joins.",
              "Correct: ANSI SQL merges the two `dept_id` columns into one column; write `SELECT dept_id, d.dept_name ...` without the `e.` qualifier.",
              "Incorrect: `USING` takes each shared column name once.",
              "Incorrect: Aliases `e` and `d` are valid for non-`USING` columns like `d.dept_name`."
            ],
            answer: "Because `USING (dept_id)` coalesces both join columns into a single unqualified `dept_id`, so table qualifier `e.dept_id` is forbidden",
            explanation: "Unlike `ON e.dept_id = d.dept_id` (which preserves two distinct columns), `USING (dept_id)` emits a single merged `dept_id` column that cannot be qualified with `e.` or `d.` in strict SQL."
          },
          {
            id: "sqlr-ij-q4",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `P` has 8 rows and Table `Q` has 5 rows. What are the **minimum** and **maximum** possible number of rows returned by `P INNER JOIN Q ON P.k = Q.k` (no uniqueness constraints assumed)?",
            options: [
              "Min = 5, Max = 40",
              "Min = 0, Max = 40",
              "Min = 0, Max = 13",
              "Min = 8, Max = 40"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Min is `0` (disjoint keys or all NULLs), not `5`.",
              "Correct: If no keys match (or all are NULL), `0` rows are returned. If all 8 rows of `P` and all 5 rows of `Q` share the same single non-NULL key, `8 × 5 = 40` rows are returned.",
              "Incorrect: `13` (`8 + 5`) confuses multiplication with addition.",
              "Incorrect: Min `8` is the bound for `LEFT OUTER JOIN`, not `INNER JOIN`."
            ],
            answer: "Min = 0, Max = 40",
            explanation: "Without PK/FK constraints, an `INNER JOIN` spans `[0, |P| × |Q|]` = `[0, 40]`."
          },
          {
            id: "sqlr-ij-q5",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider `pay_bands(grade, low_sal, high_sal)` = `{('G1', 40000, 75000), ('G2', 75000, 100000), ('G3', 100001, 150000)}`. Note the overlapping boundary at `75000`! Running `SELECT e.emp_name, b.grade FROM employees e INNER JOIN pay_bands b ON e.salary BETWEEN b.low_sal AND b.high_sal;` produces how many rows?",
            options: [
              "6 rows (one grade per employee)",
              "7 rows",
              "8 rows (Rohan and Kabir each match BOTH G1 and G2!)",
              "5 rows (Nisha is excluded)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Because `BETWEEN` is inclusive on both ends, `75000` matches both `G1` and `G2`.",
              "Incorrect: There are **two** employees earning `75000` (Rohan and Kabir), adding 2 extra rows, not 1.",
              "Correct: Asha(90k→G2), Meera(90k→G2), Vikram(110k→G3), Nisha(50k→G1) give 4 rows; Rohan(75k→G1, G2) and Kabir(75k→G1, G2) give `2 + 2 = 4` rows. Total = **8 rows**!",
              "Incorrect: Nisha earns `50000`, which is inside `[40000, 75000]` (`G1`)."
            ],
            answer: "8 rows (Rohan and Kabir each match BOTH G1 and G2!)",
            explanation: "A classic theta/non-equi join trap: `BETWEEN` is **inclusive** on both endpoints, so overlapping ranges multiply matching boundary rows (Rohan & Kabir each emit 2 rows)."
          },
          {
            id: "sqlr-ij-q6",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which join query computes the total salary of employees who executed at least one trade, WITHOUT accidentally double-counting Asha's and Vikram's salaries?",
            options: [
              "SELECT SUM(e.salary) FROM employees e INNER JOIN trades t ON e.emp_id = t.emp_id;",
              "SELECT SUM(e.salary) FROM employees e WHERE EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);",
              "SELECT SUM(DISTINCT e.salary) FROM employees e INNER JOIN trades t ON e.emp_id = t.emp_id;",
              "SELECT SUM(e.salary) FROM employees e CROSS JOIN trades t;"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Asha (90k) and Vikram (110k) each have 2 trades, so `INNER JOIN` duplicates them and outputs `490000` instead of `290000`!",
              "Correct: `EXISTS` performs a semi-join — each matching employee (`101: 90k, 103: 90k, 104: 110k`) appears **once**, yielding the exact sum `290000`.",
              "Incorrect: `SUM(DISTINCT e.salary)` collapses Asha's `90000` and Meera's `90000` into one `90000`, wrongly returning `200000`!",
              "Incorrect: `CROSS JOIN` multiplies every employee by 6 trades — wildly wrong!"
            ],
            answer: "SELECT SUM(e.salary) FROM employees e WHERE EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);",
            explanation: "Never aggregate columns from the 'one' side (`employees.salary`) directly after a 1-to-many `INNER JOIN` to `trades` — and note that `SUM(DISTINCT e.salary)` is also broken when two distinct employees share the same salary (`90000`)."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 5. Different Types of OUTER JOIN
      // ------------------------------------------------------------------------
      {
        id: "sqlr-outer-joins",
        title: "Different Types of OUTER JOIN",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Outer, Self & Cross Joins",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "LEFT OUTER JOIN", "RIGHT OUTER JOIN", "FULL OUTER JOIN", "SELF JOIN", "SEBI Phase I"],
        interactiveType: "sql-joins",
        definition:
          "An **`OUTER JOIN`** returns all matched pairs from an `INNER JOIN` **plus** unmatched rows from the preserved side(s), **NULL-padding** the missing columns from the opposite table. SQL provides three outer joins — **`LEFT [OUTER] JOIN`**, **`RIGHT [OUTER] JOIN`**, and **`FULL [OUTER] JOIN`** — alongside two structural contrasts: **`CROSS JOIN`** (Cartesian product `|L| × |R|`) and **`SELF JOIN`** (joining a table to itself via distinct aliases).",
        whyItExists:
          "In real regulatory audits, the **missing** rows are often the most important finding: *Which employees executed zero trades? Which departments (like dept 40 Legal) have zero staff? Which trades (`T6`) carry no assigned employee?* `INNER JOIN` silently erases every one of those anomalies; `OUTER JOIN` preserves them with explicit `NULL` markers so they can be reported or isolated.",
        howItWorks:
          "1. **The Three Outer Joins (keyword `OUTER` is optional)**:\n   - **`L LEFT OUTER JOIN R`**: Keeps **all** rows of `L` (left table); appends `NULL`s for `R` columns when no match exists in `R`. *(Not commutative: `L LEFT JOIN R ≠ R LEFT JOIN L`!)*\n   - **`L RIGHT OUTER JOIN R`**: Keeps **all** rows of `R` (right table); appends `NULL`s for `L` columns when no match exists in `L` (`L RIGHT JOIN R` ≡ `R LEFT JOIN L`).\n   - **`L FULL OUTER JOIN R`**: Union of `LEFT` and `RIGHT` — keeps **all** unmatched rows from **both** sides, NULL-padding whichever side lacked a match. *(**MySQL** lacks native `FULL OUTER JOIN`; simulate with `LEFT JOIN ... UNION RIGHT JOIN ...` — wait: careful with genuine duplicate rows! Using `LEFT JOIN UNION ALL RIGHT JOIN WHERE L.key IS NULL` avoids accidentally deduplicating legitimate duplicate matches!)*\n\n2. **THE #1 SEBI SQL EXAM TRAP — `ON` vs `WHERE` Filter Placement!**:\n   - **Condition in `ON`**: `FROM employees e LEFT JOIN trades t ON e.emp_id = t.emp_id AND t.status = 'SETTLED'`\n     → Filters **`trades` *before* matching**. Unmatched employees (including Meera, whose only trade `T3` is `PENDING`!) are **STILL preserved** with `NULL` trade columns → **7 rows**!\n   - **Condition in `WHERE`**: `FROM employees e LEFT JOIN trades t ON e.emp_id = t.emp_id WHERE t.status = 'SETTLED'`\n     → `WHERE` runs **AFTER** the `LEFT JOIN` builds NULL-padded rows! For every unmatched row, `t.status` is `NULL`, and `NULL = 'SETTLED'` evaluates to `UNKNOWN`, **dropping all unmatched rows**! This silently converts your `LEFT JOIN` into an **`INNER JOIN`** → **3 rows**!\n   - *Exception*: Checking `WHERE t.trade_id IS NULL` intentionally isolates unmatched left rows (**Left Anti-Join** pattern!).\n\n3. **Exact Row-Count Min / Max Formulas** (for tables of sizes `|L|` and `|R|`, no uniqueness assumed):\n   - **`INNER JOIN`**: min = `0`, max = `|L| × |R|`\n   - **`LEFT OUTER JOIN`**: min = **`|L|`**, max = `|L| × |R|`\n   - **`RIGHT OUTER JOIN`**: min = **`|R|`**, max = `|L| × |R|`\n   - **`FULL OUTER JOIN`**: min = **`max(|L|, |R|)`** *(wrong common guess: `|L| + |R|`, which is the bound when keys are disjoint, NOT the minimum! Wait — if all keys are disjoint, FULL JOIN gives `|L| + |R|`; if every row matches 1-to-1 with `|L| ≥ |R|`, it gives `|L| = max(|L|, |R|)`!)*, max = `|L| × |R|` *(or if 0 matches, `|L| + |R|`, so exact upper bound is `max(|L| × |R|, |L| + |R|)` for degenerate `|L|=1` or `|R|=1` cases — e.g., `|L|=1, |R|=5` with NO matches gives `1 + 5 = 6` > `1 × 5 = 5`!! Wow, check edge cases!)*\n   - **`CROSS JOIN`**: always **exact** `|L| × |R|` (no `ON` clause!).\n\n4. **`SELF JOIN` Pattern**:\n   - Joins a table to itself using two aliases — e.g., `employees e LEFT JOIN employees m ON e.manager_id = m.emp_id` — to traverse hierarchies (`employee → manager`). `LEFT JOIN` keeps root node Asha (`manager_id = NULL`).",
        keyDetails: [
          "**`WHERE` Kills `LEFT JOIN`**: Filtering a right-table column in `WHERE` (e.g., `WHERE t.status = 'SETTLED'`) discards NULL-padded rows and turns `LEFT JOIN` into `INNER JOIN`. Put optional right-table filters in **`ON`**!",
          "**Anti-Join Pattern**: `SELECT e.* FROM employees e LEFT JOIN trades t ON e.emp_id = t.emp_id WHERE t.trade_id IS NULL;` returns **exact unmatched rows** (`102, 105, 106`). Always check a `NOT NULL` PK column (like `t.trade_id`), never a nullable column!",
          "**Asymmetry**: `A LEFT JOIN B` ≠ `B LEFT JOIN A`, whereas `A FULL OUTER JOIN B` ≡ `B FULL OUTER JOIN A` (commutative in row content).",
          "**MySQL `FULL OUTER JOIN` Gap**: MySQL does not support `FULL OUTER JOIN` syntax natively — emulate it with `LEFT JOIN UNION ALL RIGHT JOIN ... WHERE left_pk IS NULL` (preserves true duplicates safely!).",
          "**Exact Row-Count Trap**: For `|L| = 1, |R| = 5` with **zero** matching keys, `FULL OUTER JOIN` yields `1 + 5 = 6` rows (exceeding `|L| × |R| = 5`!), and its min is `max(|L|, |R|) = 5` (only if all rows match!).",
          "**`SELF JOIN` Root Loss**: `employees e INNER JOIN employees m ON e.manager_id = m.emp_id` drops top boss Asha (`manager_id = NULL`, 5 rows); use `LEFT JOIN` to retain all 6 rows.",
          "**`LEFT JOIN` Display Polish**: Wrap NULL-padded columns with `COALESCE(t.symbol, 'NO TRADE')` for clean reports."
        ],
        workedExample: {
          title: "The ON vs WHERE Trap on employees LEFT JOIN trades (7 rows vs 3 rows!)",
          scenario:
            "Show all employees alongside any **SETTLED** trades (`T1` for 101, `T2` for 101, `T4` for 104). Note `T3` (Meera, 103) is `PENDING`, `T5` (Vikram, 104) is `CANCELLED`, and `T6` (NULL) is `PENDING`.",
          expectedOutcome:
            "• **With `AND t.status = 'SETTLED'` inside `ON`**:\n  101 Asha → `T1, T2` (2 rows); 102 Rohan → `NULL` (1); 103 Meera → `NULL` (1 — `T3` excluded *before* preserving Meera!); 104 Vikram → `T4` (1 — `T5` excluded); 105 Kabir → `NULL` (1); 106 Nisha → `NULL` (1). Total = **7 rows** (all 6 employees preserved!).\n• **With `WHERE t.status = 'SETTLED'`**:\n  The 4 NULL-padded rows fail `NULL = 'SETTLED'` (`UNKNOWN`) and vanish! Only `(101, T1), (101, T2), (104, T4)` survive. Total = **3 rows** (silently became `INNER JOIN`!)."
        },
        visual: {
          title: "The Famous ON vs WHERE Filter Trap (7 rows vs 3 rows)",
          caption: "Moving `t.status = 'SETTLED'` from ON to WHERE silently destroys every unmatched employee row.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Source: employees (6 rows) LEFT JOIN trades (6 rows)",
            beforeHeaders: ["emp_id", "emp_name", "Matching trade_id(s)", "status"],
            beforeRows: [
              ["101", "Asha", "T1, T2", "SETTLED, SETTLED"],
              ["102", "Rohan", "(none)", "—"],
              ["103", "Meera", "T3", "PENDING"],
              ["104", "Vikram", "T4, T5", "SETTLED, CANCELLED"],
              ["105", "Kabir", "(none)", "—"],
              ["106", "Nisha", "(none)", "—"]
            ],
            afterTitle: "Compare ON Placement vs WHERE Placement",
            afterTables: [
              {
                name: "TRUE LEFT JOIN — Filter in ON (7 rows)",
                headers: ["emp_id", "emp_name", "trade_id", "status"],
                rows: [
                  ["101", "Asha", "T1", "SETTLED"],
                  ["101", "Asha", "T2", "SETTLED"],
                  ["102", "Rohan", "NULL", "NULL"],
                  ["103", "Meera", "NULL", "NULL"],
                  ["104", "Vikram", "T4", "SETTLED"],
                  ["105", "Kabir", "NULL", "NULL"],
                  ["106", "Nisha", "NULL", "NULL"]
                ]
              },
              {
                name: "BROKEN — Filter in WHERE (3 rows = INNER!)",
                headers: ["emp_id", "emp_name", "trade_id", "status"],
                rows: [
                  ["101", "Asha", "T1", "SETTLED"],
                  ["101", "Asha", "T2", "SETTLED"],
                  ["104", "Vikram", "T4", "SETTLED"]
                ]
              }
            ]
          },
          components: [
            { label: "Meera (103) Preserved in ON", desc: "Because `T3` fails `t.status='SETTLED'` during the join step, Meera emits `(103, Meera, NULL, NULL)`." },
            { label: "Meera & Others Killed in WHERE", desc: "`WHERE` evaluates `NULL = 'SETTLED'` → `UNKNOWN`, erasing rows 102, 103, 105, and 106." },
            { label: "Anti-Join Exception", desc: "Only `WHERE t.trade_id IS NULL` preserves unmatched rows — isolating 102, 105, 106." }
          ],
          walkthroughSteps: [
            "Filter `trades` to SETTLED rows (`T1, T2, T4`) inside the `ON` clause first.",
            "Match against all 6 `employees`: Asha gets `T1, T2`, Vikram gets `T4`, the other 4 get `NULL` → 7 rows.",
            "Now move `t.status = 'SETTLED'` to `WHERE`: SQL runs the `LEFT JOIN` first (8 rows), then filters `t.status = 'SETTLED'`.",
            "Rows with `T3` (`PENDING`), `T5` (`CANCELLED`), and `NULL` all fail → only 3 rows remain!"
          ]
        },
        extraVisuals: [
          {
            title: "Outer, Cross & Self Join Preservation Architecture",
            caption: "Visual cheat sheet for which table's unmatched rows survive and exact cardinality bounds.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "oj1",
                  title: "LEFT OUTER",
                  subtitle: "Keep ALL Left",
                  items: ["Right padded NULL", "Min = |L|"],
                  tone: "accent"
                },
                {
                  id: "oj2",
                  title: "RIGHT OUTER",
                  subtitle: "Keep ALL Right",
                  items: ["Left padded NULL", "Min = |R|"],
                  tone: "accent"
                },
                {
                  id: "oj3",
                  title: "FULL OUTER",
                  subtitle: "Keep BOTH Sides",
                  items: ["Both padded NULL", "Min = max(|L|, |R|)"],
                  tone: "success"
                },
                {
                  id: "oj4",
                  title: "CROSS JOIN",
                  subtitle: "No ON predicate",
                  items: ["All (l, r) pairs", "Exact = |L| × |R|"],
                  tone: "warn"
                },
                {
                  id: "oj5",
                  title: "SELF JOIN",
                  subtitle: "Table ⋈ Itself",
                  items: ["Two distinct aliases", "Trees / hierarchies"],
                  tone: "neutral"
                }
              ],
              links: [
                { from: "oj1", to: "oj3", label: "∪" },
                { from: "oj2", to: "oj3", label: "∪" }
              ]
            },
            components: [
              { label: "FULL = LEFT ∪ RIGHT", desc: "Combines matched rows, unmatched left rows, and unmatched right rows." },
              { label: "Alias Requirement", desc: "`SELF JOIN` requires two distinct table aliases (e.g., `e` and `m`) to disambiguate columns." }
            ],
            walkthroughSteps: [
              "Choose `LEFT` when the primary reporting entity sits on the left (`departments LEFT JOIN employees`).",
              "Choose `FULL` when reconciling two incomplete feeds (`employees` vs `trades` including orphan `T6`).",
              "Use `SELF JOIN` with `LEFT` when mapping parent-child hierarchies without losing root nodes."
            ]
          }
        ],
        comparisonTable: {
          title: "Complete Join Family Comparison Matrix",
          headers: ["Join Type", "Unmatched Left?", "Unmatched Right?", "Min Rows", "Max Rows", "Classic Use Case"],
          rows: [
            ["INNER JOIN", "Dropped", "Dropped", "0", "|L| × |R|", "Valid matched pairs only"],
            ["LEFT OUTER JOIN", "Kept (NULL R)", "Dropped", "|L|", "|L| × |R|", "Employees + optional trades; anti-join"],
            ["RIGHT OUTER JOIN", "Dropped", "Kept (NULL L)", "|R|", "|L| × |R|", "Mirror of LEFT JOIN (swap tables preferred)"],
            ["FULL OUTER JOIN", "Kept (NULL R)", "Kept (NULL L)", "max(|L|, |R|)", "max(|L|×|R|, |L|+|R|)", "Two-way reconciliation (e.g., missing + orphan)"],
            ["CROSS JOIN", "All pairs", "All pairs", "|L| × |R|", "|L| × |R|", "Date × Symbol grid generation"],
            ["SELF JOIN", "Depends (I/L)", "Depends (I/R)", "0 (INNER) / |T| (LEFT)", "|T|²", "Employee → Manager hierarchy"]
          ]
        },
        examples: [
          {
            title: "LEFT, FULL & Anti-Join on employees and trades",
            description: "Shows exact counts: INNER=5, LEFT=8, RIGHT=6, FULL=9, Anti-Join=3.",
            language: "sql",
            code: `-- A) FULL OUTER JOIN (PostgreSQL / Oracle / SQL Server): 9 rows
SELECT e.emp_id, e.emp_name, t.trade_id, t.symbol
FROM employees e
FULL OUTER JOIN trades t ON e.emp_id = t.emp_id
ORDER BY e.emp_id NULLS LAST, t.trade_id;

-- B) Left Anti-Join: employees with ZERO trades (3 rows)
SELECT e.emp_id, e.emp_name
FROM employees e
LEFT JOIN trades t ON e.emp_id = t.emp_id
WHERE t.trade_id IS NULL
ORDER BY e.emp_id;`,
            output: `Query A — FULL OUTER JOIN (9 rows = 5 matched + 3 unmatched emp + 1 orphan trade):
emp_id | emp_name | trade_id | symbol
-------+----------+----------+---------
101    | Asha     | T1       | TCS
101    | Asha     | T2       | INFY
102    | Rohan    | NULL     | NULL
103    | Meera    | T3       | TCS
104    | Vikram   | T4       | HDFCBANK
104    | Vikram   | T5       | INFY
105    | Kabir    | NULL     | NULL
106    | Nisha    | NULL     | NULL
NULL   | NULL     | T6       | RELIANCE

Query B — Employees with NO trades (3 rows):
102 Rohan | 105 Kabir | 106 Nisha`
          },
          {
            title: "ON vs WHERE Trap & SELF JOIN Employee-Manager Lookup",
            description: "Demonstrates 7 rows vs 3 rows on settled trades and retaining root employee Asha with LEFT SELF JOIN.",
            language: "sql",
            code: `-- Correct: keep all 6 employees, show only SETTLED trades (7 rows)
SELECT e.emp_id, e.emp_name, t.trade_id
FROM employees e
LEFT JOIN trades t
  ON e.emp_id = t.emp_id AND t.status = 'SETTLED';

-- SELF JOIN with LEFT OUTER keeps Asha (manager_id IS NULL) -> 6 rows!
SELECT e.emp_name AS employee,
       COALESCE(m.emp_name, 'TOP EXEC') AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id;`,
            output: `LEFT JOIN (filter in ON) -> 7 rows (101-T1, 101-T2, 102-NULL, 103-NULL, 104-T4, 105-NULL, 106-NULL)
(Moving t.status='SETTLED' to WHERE drops 102, 103, 105, 106 -> only 3 rows!)

SELF JOIN (6 rows; INNER SELF JOIN would drop Asha -> 5 rows):
employee | manager
---------+---------
Asha     | TOP EXEC
Rohan    | Asha
Meera    | Asha
Vikram   | Asha
Kabir    | Vikram
Nisha    | Rohan`
          }
        ],
        prosCons: {
          advantages: [
            "**Zero Silent Row Loss**: Guarantees every entity on the preserved side appears in regulatory audit outputs.",
            "**Clean Reconciliation**: `FULL OUTER JOIN` simultaneously flags unmatched records from both source feeds in one pass.",
            "**Flexible Anti-Joins**: `LEFT JOIN ... WHERE r.pk IS NULL` isolates orphan/inactive records cleanly."
          ],
          disadvantages: [
            "**`WHERE` Trap**: Accidentally filtering a preserved table's nullable partner in `WHERE` silently collapses the query to an `INNER JOIN`.",
            "**Dialect Gap**: MySQL lacks native `FULL OUTER JOIN`, requiring a `UNION ALL` workaround.",
            "**NULL Ambiguity**: Can be hard to distinguish a genuinely `NULL` attribute value from an outer-join-generated `NULL` unless you test a `NOT NULL` primary key."
          ],
          useCases: [
            "Surveillance gap reporting (*departments with 0 staff*, *employees with 0 trades*).",
            "Reconciling trade execution feeds (`trades`) against order management logs (`orders`) via `FULL OUTER JOIN`.",
            "Reporting organizational hierarchies via `LEFT SELF JOIN`."
          ]
        },
        examPoints: [
          "**`WHERE` vs `ON` is the #1 join exam trap**: Filtering right-table columns in `WHERE` eliminates NULL-padded rows and converts `LEFT JOIN` into `INNER JOIN`!",
          "**Check row counts on `employees` (6) & `trades` (6)**: `INNER` = **5**, `LEFT` = **8**, `RIGHT` = **6**, `FULL` = **9**, `CROSS` = **36**.",
          "**Anti-Join Rule**: Always test `WHERE right.primary_key IS NULL` (guaranteed `NOT NULL` if matched!), never a nullable column like `t.emp_id`.",
          "**MySQL `FULL OUTER JOIN` Workaround**: `A LEFT JOIN B UNION ALL A RIGHT JOIN B WHERE A.pk IS NULL` — safer than `UNION`, which deletes genuine duplicate matches!",
          "**`FULL OUTER JOIN` Exact Upper Bound**: `max(|L| × |R|, |L| + |R|)` — for `|L|=1, |R|=5` disjoint tables, output is `6` (> `1 × 5 = 5`).",
          "**`SELF JOIN`**: Uses two aliases of the same table; `INNER` drops root rows (`manager_id IS NULL`), `LEFT` retains them."
        ],
        quickRevision: [
          {
            id: "sqlr-oj-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Compare these two queries on `employees` (6 rows) and `trades` (6 rows; `SETTLED`: `T1(101), T2(101), T4(104)`; `PENDING`: `T3(103), T6(NULL)`; `CANCELLED`: `T5(104)`). How many rows does **Query A** return vs **Query B**?",
            codeSnippet: {
              language: "sql",
              code: "-- Query A\nSELECT e.emp_id, t.trade_id FROM employees e\nLEFT JOIN trades t ON e.emp_id = t.emp_id AND t.status = 'SETTLED';\n\n-- Query B\nSELECT e.emp_id, t.trade_id FROM employees e\nLEFT JOIN trades t ON e.emp_id = t.emp_id\nWHERE t.status = 'SETTLED';"
            },
            options: [
              "Query A: 7 rows, Query B: 3 rows",
              "Query A: 8 rows, Query B: 3 rows",
              "Query A: 3 rows, Query B: 7 rows",
              "Both return 7 rows"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Query A applies `t.status = 'SETTLED'` during matching, keeping `101-T1, 101-T2, 104-T4` plus NULL-padded rows for `102, 103, 105, 106` (**7 rows**). Query B applies `WHERE` after the join, discarding all NULL-padded and non-SETTLED rows (**3 rows**).",
              "Incorrect: `8` is the row count without filtering `t.status` at all (`103` gets `T3` and `104` gets both `T4, T5`). Here `T5` is CANCELLED so Vikram has only 1 row (`T4`).",
              "Incorrect: Swaps Query A and Query B.",
              "Incorrect: Moving a right-table filter from `ON` to `WHERE` fundamentally changes outer-join semantics."
            ],
            answer: "Query A: 7 rows, Query B: 3 rows",
            explanation: "This is the most frequently tested SQL join bug: placing `t.status = 'SETTLED'` in `WHERE` rejects `NULL = 'SETTLED'` (`UNKNOWN`), silently turning `LEFT JOIN` into `INNER JOIN` (3 rows instead of 7)."
          },
          {
            id: "sqlr-oj-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using `employees` (6 rows: `101..106`) and `trades` (6 rows: `T1(101), T2(101), T3(103), T4(104), T5(104), T6(NULL)`), how many rows are returned by `employees RIGHT OUTER JOIN trades ON e.emp_id = t.emp_id` and `employees FULL OUTER JOIN trades ON e.emp_id = t.emp_id` respectively?",
            options: [
              "5 and 9",
              "6 and 9",
              "6 and 8",
              "8 and 9"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `5` is `INNER JOIN` (drops orphan `T6`).",
              "Correct: `RIGHT JOIN` preserves all 6 trades (`5` matched + `T6` padded with NULLs = **6 rows**). `FULL OUTER JOIN` keeps all `5` matched + `3` unmatched employees (`102, 105, 106`) + `1` unmatched trade (`T6`) = **9 rows**.",
              "Incorrect: `8` is `LEFT JOIN` (misses orphan `T6`).",
              "Incorrect: `8` is `LEFT JOIN`, not `RIGHT JOIN`."
            ],
            answer: "6 and 9",
            explanation: "Count matched pairs (`5`), add unmatched left rows (`3`: `102, 105, 106`) for `LEFT` (`8`), unmatched right rows (`1`: `T6`) for `RIGHT` (`6`), and both (`5 + 3 + 1 = 9`) for `FULL`."
          },
          {
            id: "sqlr-oj-q3",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `SELECT d.dept_name FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id WHERE e.emp_id IS NULL;` return?",
            options: [
              "Nisha (whose dept_id is NULL)",
              "Legal (dept 40)",
              "Surveillance, Enforcement, Market Data",
              "Zero rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Nisha is in `employees`, not `departments`; this query selects `d.dept_name`!",
              "Correct: Dept 40 (`Legal`) has zero matching employees, so the `LEFT JOIN` pads `e.emp_id` with `NULL`, and `WHERE e.emp_id IS NULL` isolates `'Legal'` (Left Anti-Join).",
              "Incorrect: Depts 10, 20, and 30 all have matching employees, so `e.emp_id` is NOT NULL for them.",
              "Incorrect: `Legal` exists in `departments` with no employees, yielding 1 row."
            ],
            answer: "Legal (dept 40)",
            explanation: "`LEFT JOIN ... WHERE right.pk IS NULL` is the classic anti-join pattern to locate parent records with zero child rows."
          },
          {
            id: "sqlr-oj-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `employees` (`101` has `manager_id = NULL`; `102, 103, 104` have `101`; `105` has `104`; `106` has `102`), how many rows are returned by `INNER` vs `LEFT` `SELF JOIN`: `FROM employees e [INNER|LEFT] JOIN employees m ON e.manager_id = m.emp_id`?",
            options: [
              "INNER: 6 rows, LEFT: 6 rows",
              "INNER: 5 rows, LEFT: 6 rows",
              "INNER: 3 rows, LEFT: 6 rows",
              "INNER: 5 rows, LEFT: 5 rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Asha (`101`) has `manager_id = NULL`, which matches no `m.emp_id`, so `INNER` drops her.",
              "Correct: `INNER` matches 5 subordinates (`102..106`) to their managers (**5 rows**); `LEFT` keeps Asha with `manager = NULL` too (**6 rows**).",
              "Incorrect: `3` is the count of distinct *managers* (`101, 102, 104`), not matching `(employee, manager)` pairs.",
              "Incorrect: `LEFT JOIN` never drops left-side row Asha."
            ],
            answer: "INNER: 5 rows, LEFT: 6 rows",
            explanation: "A classic hierarchy query trap: using `INNER` in a `SELF JOIN` silently drops the CEO/root node because its `manager_id` is `NULL`."
          },
          {
            id: "sqlr-oj-q5",
            type: "Numerical",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `L` has **1 row** (`k = 10`) and Table `R` has **5 rows** (`k = 20, 30, 40, 50, 60`). How many rows does `L FULL OUTER JOIN R ON L.k = R.k` emit — and what does this prove about the naive bound `|L| × |R|`?",
            options: [
              "5 rows; `|L| × |R|` always holds",
              "6 rows; the true upper bound for `FULL OUTER JOIN` is `max(|L| × |R|, |L| + |R|)`",
              "1 row; `FULL OUTER JOIN` caps at `|L|`",
              "0 rows; no keys match"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `5` matches `|R|`, forgetting the unmatched row from `L` (`k = 10`).",
              "Correct: With 0 matches, `L` contributes 1 row and `R` contributes 5 rows → **6 rows**, which strictly exceeds `|L| × |R| = 1 × 5 = 5`! Hence exact upper bound = `max(|L| × |R|, |L| + |R|)`.",
              "Incorrect: `FULL OUTER JOIN` never drops unmatched rows from `R`.",
              "Incorrect: `0` is possible only for `INNER JOIN`."
            ],
            answer: "6 rows; the true upper bound for `FULL OUTER JOIN` is `max(|L| × |R|, |L| + |R|)`",
            explanation: "A sharp exam-level edge case: whenever `|L| = 1` or `|R| = 1` (and keys are disjoint), `|L| + |R|` exceeds `|L| × |R|`!"
          },
          {
            id: "sqlr-oj-q6",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "MySQL throws a syntax error on `SELECT * FROM employees e FULL OUTER JOIN trades t ON e.emp_id = t.emp_id;`. Which rewrite is MOST accurate — even if tables could contain legitimate duplicate rows?",
            options: [
              "Replace `FULL OUTER JOIN` with `CROSS JOIN`",
              "Use `LEFT JOIN ... UNION RIGHT JOIN ...`",
              "Use `LEFT JOIN ... UNION ALL SELECT ... FROM employees e RIGHT JOIN trades t ON e.emp_id = t.emp_id WHERE e.emp_id IS NULL`",
              "Use `LEFT JOIN ... INTERSECT RIGHT JOIN ...`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `CROSS JOIN` returns `6 × 6 = 36` rows instead of matching by `emp_id`.",
              "Incorrect: `UNION` works when rows are unique, but silently deduplicates **legitimate duplicate matched rows** if tables lack a unique key!",
              "Correct: `UNION ALL` plus `WHERE e.emp_id IS NULL` on the `RIGHT JOIN` branch keeps every matched row (including genuine duplicates), unmatched left rows, and unmatched right rows **exactly once**!",
              "Incorrect: `INTERSECT` keeps only common rows (matching `INNER JOIN`), losing both unmatched sides."
            ],
            answer: "Use `LEFT JOIN ... UNION ALL SELECT ... FROM employees e RIGHT JOIN trades t ON e.emp_id = t.emp_id WHERE e.emp_id IS NULL`",
            explanation: "Adding `WHERE left_pk IS NULL` to the `RIGHT JOIN` branch before `UNION ALL` avoids both double-counting matches AND silently collapsing legitimate duplicates."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 6. Aggregate Functions
      // ------------------------------------------------------------------------
      {
        id: "sqlr-aggregates",
        title: "Aggregate Functions",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Aggregation, GROUP BY & HAVING",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "COUNT", "SUM", "AVG", "GROUP BY", "HAVING", "SEBI Phase I"],
        definition:
          "**Aggregate functions** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) collapse a multiset of rows into a **single summary value** — either across the entire table or once per bucket created by **`GROUP BY`**, with group-level filtering performed by **`HAVING`**. Except for `COUNT(*)`, every SQL aggregate **ignores `NULL` values** completely.",
        whyItExists:
          "Regulators rarely inspect millions of raw trade rows individually; they ask summary questions such as *headcount per department, average bonus paid, total settled notional per ticker, or departments with at least 2 staff*. Computing aggregates inside SQL avoids transferring giant raw tables over the network and enables index/hash-based aggregation inside the engine.",
        howItWorks:
          "1. **`COUNT(*)` vs `COUNT(1)` vs `COUNT(col)` vs `COUNT(DISTINCT col)`**:\n   - **`COUNT(*)`**: Counts **every row** in the group, **including** rows that are all-`NULL`!\n   - **`COUNT(1)`**: Counts every row too (identical result and modern query-plan speed to `COUNT(*)` in PostgreSQL/Oracle/MySQL/SQL Server).\n   - **`COUNT(col)`**: Counts only rows where `col IS NOT NULL` (`COUNT(dept_id) = 5`, `COUNT(bonus) = 3`!).\n   - **`COUNT(DISTINCT col)`**: Counts distinct non-`NULL` values (`COUNT(DISTINCT dept_id) = 3` — `10, 20, 30`; `NULL` excluded!).\n\n2. **`SUM`, `AVG`, `MIN`, `MAX` & the `AVG` NULL-Ignoring Trap**:\n   - `SUM(bonus)` = `10000 + 12000 + 15000 = 37000` (skips the 3 `NULL`s).\n   - **`AVG(bonus)`** = `SUM(bonus) / COUNT(bonus)` = **`37000 / 3 = 12333.33`**, **NOT** `37000 / 6 = 6166.67`! `NULL`s are excluded from **both numerator and denominator**!\n   - To treat missing bonuses as zero, write **`AVG(COALESCE(bonus, 0))`** = `37000 / 6 = 6166.67`.\n   - `MIN` and `MAX` work on numbers, dates, and strings (lexicographical order), and ignore `NULL`s.\n\n3. **`GROUP BY` Rules & NULL Grouping**:\n   - **Strict SQL Rule**: Every non-aggregated expression in the `SELECT` list (and `HAVING`/`ORDER BY`) **must** appear in `GROUP BY` (unless functionally dependent on a PK in `GROUP BY`, per SQL:1999 / PostgreSQL).\n   - **NULLs in `GROUP BY`**: Unlike `=` and `INNER JOIN`, `GROUP BY` treats **all `NULL`s as equal**, placing them together in **one single `NULL` group**!\n\n4. **`WHERE` vs `HAVING` & Execution Order**:\n   - **`WHERE`**: Filters individual rows **BEFORE** `GROUP BY`. Aggregates are **illegal** in `WHERE` (`WHERE AVG(salary) > 80000` throws an error!).\n   - **`HAVING`**: Filters entire groups **AFTER** `GROUP BY`. Always push non-aggregate predicates (like `status = 'SETTLED'`) into `WHERE` rather than `HAVING` so fewer rows get grouped and performance improves!\n   - *Trivia*: `HAVING` can technically be written **without** `GROUP BY` (treats entire table as 1 group!).\n\n5. **Empty-Set Aggregate Trap (HUGE EXAM FAVORITE!)**:\n   - **NO `GROUP BY`**: `SELECT COUNT(*), COUNT(bonus), SUM(salary), AVG(salary), MIN(salary), MAX(salary) FROM employees WHERE 1 = 0;` returns **EXACTLY 1 row**: **`(0, 0, NULL, NULL, NULL, NULL)`**!\n   - **WITH `GROUP BY`**: `SELECT dept_id, COUNT(*) FROM employees WHERE 1 = 0 GROUP BY dept_id;` returns **0 rows** (zero groups exist!).\n\n6. **Conditional Aggregation (SQL Pivoting)**:\n   - `SUM(CASE WHEN status = 'SETTLED' THEN 1 ELSE 0 END)` or `COUNT(CASE WHEN status = 'SETTLED' THEN 1 END)` *(NO `ELSE 0` with `COUNT`, because `COUNT(0)` counts `0` as non-NULL!!)* counts only matching rows per group in a single scan (PostgreSQL shorthand: `COUNT(*) FILTER (WHERE status = 'SETTLED')`).",
        keyDetails: [
          "**`AVG(col)` Ignores `NULL`s**: Computes `SUM(col) / COUNT(col)`, **never** `SUM(col) / COUNT(*)`. On `employees.bonus`, `AVG(bonus) = 12333.33` while `AVG(COALESCE(bonus, 0)) = 6166.67`!",
          "**`COUNT(*)` After `LEFT JOIN` Trap**: On `departments LEFT JOIN employees GROUP BY dept_id`, Dept 40 (`Legal`, 0 employees) yields **`COUNT(*) = 1`** (counts the NULL-padded row!) but **`COUNT(e.emp_id) = 0`** (correct!).",
          "**Empty-Set With vs Without `GROUP BY`**: Without `GROUP BY` → **1 row** (`COUNT = 0`, `SUM/AVG/MIN/MAX = NULL`). With `GROUP BY` → **0 rows**!",
          "**`COUNT(CASE WHEN ... THEN 1 ELSE 0 END)` Bug**: Because `0` is non-NULL, `COUNT` counts **every** row! Omit `ELSE` (so non-matches are `NULL`) or use **`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`**.",
          "**`WHERE` Forbids Aggregates**: `WHERE COUNT(*) > 1` is always a syntax/semantic error; use `HAVING COUNT(*) > 1`.",
          "**`GROUP BY` + `NULL`**: All `NULL` values coalesce into **one single group** (same grouping equivalence as `DISTINCT` and `UNION`, opposite of `INNER JOIN`).",
          "**Strict `SELECT` List Rule**: Every non-aggregated column in `SELECT` must be in `GROUP BY` (enforced by default in PostgreSQL, Oracle, SQL Server, and MySQL 8 `ONLY_FULL_GROUP_BY`)."
        ],
        workedExample: {
          title: "GROUP BY dept_id + HAVING COUNT(*) >= 2 on employees",
          scenario:
            "Compute `COUNT(*)`, `COUNT(bonus)`, `SUM(bonus)`, `AVG(bonus)`, and `AVG(COALESCE(bonus, 0))` per `dept_id` on `employees`, then apply `HAVING COUNT(*) >= 2`.",
          expectedOutcome:
            "Before `HAVING` (4 groups — `NULL` forms its own group!):\n• `dept 10` (Asha 10k, Rohan NULL): `COUNT(*)=2, COUNT(bonus)=1, SUM=10000, AVG(bonus)=10000.00, AVG(0)=5000.00`\n• `dept 20` (Meera 12k): `COUNT(*)=1, COUNT(bonus)=1, SUM=12000, AVG(bonus)=12000.00, AVG(0)=12000.00`\n• `dept 30` (Vikram 15k, Kabir NULL): `COUNT(*)=2, COUNT(bonus)=1, SUM=15000, AVG(bonus)=15000.00, AVG(0)=7500.00`\n• `dept NULL` (Nisha NULL): `COUNT(*)=1, COUNT(bonus)=0, SUM=NULL, AVG(bonus)=NULL, AVG(0)=0.00`\nAfter `HAVING COUNT(*) >= 2`: **2 rows** (`dept 10` and `dept 30`)!"
        },
        visual: {
          title: "GROUP BY dept_id & HAVING COUNT(*) >= 2 on employees",
          caption: "Shows NULL forming its own group, AVG(bonus) ignoring NULLs vs COALESCE(..., 0), and HAVING pruning groups with count < 2.",
          spec: {
            kind: "table-transform",
            beforeTitle: "employees (6 rows grouped by dept_id)",
            beforeHeaders: ["emp_id", "emp_name", "dept_id", "salary", "bonus"],
            beforeRows: [
              ["101", "Asha", "10", "90000", "10000"],
              ["102", "Rohan", "10", "75000", "NULL"],
              ["103", "Meera", "20", "90000", "12000"],
              ["104", "Vikram", "30", "110000", "15000"],
              ["105", "Kabir", "30", "75000", "NULL"],
              ["106", "Nisha", "NULL", "50000", "NULL"]
            ],
            afterTitle: "Grouped Aggregates (4 groups) → After HAVING (2 groups)",
            afterTables: [
              {
                name: "After GROUP BY dept_id (4 groups)",
                headers: ["dept_id", "COUNT(*)", "COUNT(bonus)", "SUM(bonus)", "AVG(bonus)", "AVG(COALESCE)"],
                rows: [
                  ["10", "2", "1", "10000", "10000.00", "5000.00"],
                  ["20", "1", "1", "12000", "12000.00", "12000.00"],
                  ["30", "2", "1", "15000", "15000.00", "7500.00"],
                  ["NULL", "1", "0", "NULL", "NULL", "0.00"]
                ]
              },
              {
                name: "After HAVING COUNT(*) >= 2 (2 rows)",
                headers: ["dept_id", "COUNT(*)", "SUM(bonus)", "AVG(bonus)"],
                rows: [
                  ["10", "2", "10000", "10000.00"],
                  ["30", "2", "15000", "15000.00"]
                ]
              }
            ]
          },
          components: [
            { label: "NULL Group", desc: "Nisha (`dept_id = NULL`) creates a valid group whose `SUM(bonus)` and `AVG(bonus)` return `NULL` (zero non-NULL bonuses!)." },
            { label: "AVG vs AVG(COALESCE)", desc: "In dept 10, `AVG(bonus)` divides `10000 / 1 = 10000`; `AVG(COALESCE(bonus, 0))` divides `10000 / 2 = 5000`." },
            { label: "HAVING Filter", desc: "Eliminates dept `20` and dept `NULL` because both have `COUNT(*) = 1 < 2`." }
          ],
          walkthroughSteps: [
            "Partition the 6 rows into 4 buckets by `dept_id`: `10`, `20`, `30`, and `NULL`.",
            "Compute `COUNT(*)`, `COUNT(bonus)`, `SUM(bonus)`, and `AVG(bonus)` per bucket (skipping NULL bonuses).",
            "Notice how dept `NULL` has `COUNT(bonus) = 0` so `SUM`/`AVG` become `NULL`, not `0`!",
            "Apply `HAVING COUNT(*) >= 2` → only buckets `10` and `30` survive (2 rows)."
          ]
        },
        comparisonTable: {
          title: "WHERE vs HAVING & Aggregate NULL / Empty-Set Rules",
          headers: ["Aspect", "WHERE", "HAVING", "COUNT(*) (Empty Set)", "SUM/AVG/MIN/MAX (Empty)"],
          rows: [
            ["Runs when?", "Before GROUP BY", "After GROUP BY", "No GROUP BY: 1 row (0)", "No GROUP BY: 1 row (NULL)"],
            ["Filters what?", "Individual rows", "Entire groups", "With GROUP BY: 0 rows", "With GROUP BY: 0 rows"],
            ["Allows aggregates?", "NO (error!)", "YES", "Ignores NULL? No", "Ignores NULL? Yes"],
            ["Allows SELECT alias?", "NO", "NO (ANSI SQL)", "COUNT(col) skips NULLs", "AVG = SUM(col) / COUNT(col)"],
            ["Performance rule", "Push row filters here!", "Only aggregate filters", "COUNT(1) ≡ COUNT(*)", "COALESCE(col, 0) changes AVG!"]
          ]
        },
        examples: [
          {
            title: "LEFT JOIN + COUNT(*) vs COUNT(e.emp_id) Trap on Dept 40 Legal",
            description: "COUNT(*) wrongly reports 1 employee for empty department Legal; COUNT(e.emp_id) reports 0.",
            language: "sql",
            code: `SELECT d.dept_id, d.dept_name,
       COUNT(*)        AS wrong_star_cnt,
       COUNT(e.emp_id) AS correct_emp_cnt
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY d.dept_id;`,
            output: `dept_id | dept_name    | wrong_star_cnt | correct_emp_cnt
--------+--------------+----------------+----------------
10      | Surveillance | 2              | 2
20      | Enforcement  | 1              | 1
30      | Market Data  | 2              | 2
40      | Legal        | 1              | 0   <-- TRAP caught!`
          },
          {
            title: "Conditional Aggregation (Single-Pass Pivot on trades)",
            description: "Counts SETTLED, PENDING, and CANCELLED trades per symbol in one scan.",
            language: "sql",
            code: `SELECT symbol,
       COUNT(*) AS total_trades,
       SUM(CASE WHEN status = 'SETTLED'   THEN 1 ELSE 0 END) AS settled,
       COUNT(CASE WHEN status = 'PENDING' THEN 1 END)        AS pending,
       SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled
FROM trades
GROUP BY symbol
ORDER BY symbol;`,
            output: `symbol   | total_trades | settled | pending | cancelled
---------+--------------+---------+---------+----------
HDFCBANK | 1            | 1       | 0       | 0
INFY     | 2            | 1       | 0       | 1
RELIANCE | 1            | 0       | 1       | 0
TCS      | 2            | 1       | 1       | 0
(4 rows)`
          }
        ],
        prosCons: {
          advantages: [
            "**Single-Pass Summarization**: Conditional aggregation computes multiple filtered KPIs in one table scan instead of N separate queries.",
            "**Low Network Transfer**: Ships compact summary rows instead of raw trade history to BI clients.",
            "**Flexible Bucketing**: Combines smoothly with `JOIN`, `CASE`, `ROLLUP`, `CUBE`, and `GROUPING SETS`."
          ],
          disadvantages: [
            "**Silent `NULL` Skew**: `AVG(bonus)` silently ignores missing values unless wrapped in `COALESCE`.",
            "**Detail Loss**: Unlike window functions (`OVER (...)`), `GROUP BY` collapses individual rows — you cannot show raw row details alongside aggregates directly.",
            "**Double-Count Risk**: Joining 1-to-many tables prior to `SUM`/`AVG` inflates aggregates."
          ],
          useCases: [
            "Department headcount, payroll sums, and bonus distribution reports.",
            "Single-pass trade status dashboards (`SETTLED` vs `PENDING` vs `CANCELLED` per ticker).",
            "Duplicate detection (`GROUP BY email HAVING COUNT(*) > 1`)."
          ]
        },
        examPoints: [
          "**`AVG(col)` Trap**: `SUM(col) / COUNT(col)` skips `NULL`s from the denominator (`37000/3 = 12333.33`, NOT `37000/6 = 6166.67`).",
          "**`COUNT(*)` vs `COUNT(col)` after `LEFT JOIN`**: Unmatched dept `40 Legal` returns `COUNT(*) = 1` vs `COUNT(e.emp_id) = 0`!",
          "**Empty-Set Results**: `SELECT COUNT(*), SUM(x) FROM t WHERE 1=0` → **1 row `(0, NULL)`**; adding `GROUP BY y` → **0 rows**!",
          "**`COUNT(CASE WHEN cond THEN 1 ELSE 0 END)` bug**: Counts `0` as non-NULL and returns every row! Omit `ELSE` or use `SUM(...)`.",
          "**`WHERE` vs `HAVING`**: Aggregates are illegal in `WHERE`; push non-aggregate row filters into `WHERE` for performance.",
          "**Nested aggregates** like `MAX(AVG(salary))` are illegal in a single `SELECT` — compute the inner aggregate in a subquery/CTE first!"
        ],
        quickRevision: [
          {
            id: "sqlr-agg-q1",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `employees` (`bonus` values: `10000, NULL, 12000, 15000, NULL, NULL`), what does `SELECT COUNT(*), COUNT(bonus), AVG(bonus) FROM employees;` return?",
            options: [
              "6, 6, 6166.67",
              "6, 3, 6166.67",
              "6, 3, 12333.33",
              "3, 3, 12333.33"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `COUNT(bonus)` ignores NULLs (`3`, not `6`), and `AVG(bonus)` divides by `3`, not `6`.",
              "Incorrect: `6166.67` equals `37000 / 6`, which is `AVG(COALESCE(bonus, 0))` — NOT `AVG(bonus)`!",
              "Correct: `COUNT(*) = 6` (all rows), `COUNT(bonus) = 3` (non-NULL rows), and `AVG(bonus) = (10000 + 12000 + 15000) / 3 = 37000 / 3 = 12333.33`!",
              "Incorrect: `COUNT(*)` counts every row including rows where `bonus` is `NULL`, so it is `6`, not `3`."
            ],
            answer: "6, 3, 12333.33",
            explanation: "Every SQL aggregate except `COUNT(*)` skips `NULL`s — critically, `AVG(col)` excludes `NULL`s from **both** its numerator and its denominator."
          },
          {
            id: "sqlr-agg-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `SELECT d.dept_name, COUNT(*), COUNT(e.emp_id) FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id WHERE d.dept_id = 40 GROUP BY d.dept_name;` return (dept 40 `Legal` has zero employees)?",
            options: [
              "0 rows",
              "('Legal', 0, 0)",
              "('Legal', 1, 0)",
              "('Legal', 1, 1)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `Legal` exists in `departments`, so `LEFT JOIN` emits 1 NULL-padded row for dept 40 before grouping.",
              "Incorrect: `COUNT(*)` counts that 1 NULL-padded row, returning `1`, NOT `0`!",
              "Correct: `LEFT JOIN` emits `('Legal', NULL)` → `COUNT(*)` counts the row (`1`), while `COUNT(e.emp_id)` skips `NULL` (`0`).",
              "Incorrect: `e.emp_id` is `NULL` for Legal, so `COUNT(e.emp_id)` cannot be `1`."
            ],
            answer: "('Legal', 1, 0)",
            explanation: "Always pass the right table's non-null PK (`COUNT(e.emp_id)`) — never `COUNT(*)` — when counting matching child rows after a `LEFT JOIN`."
          },
          {
            id: "sqlr-agg-q3",
            type: "Output-Based",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Compare **Query 1**: `SELECT COUNT(*), SUM(salary) FROM employees WHERE salary > 999999;` and **Query 2**: `SELECT dept_id, COUNT(*), SUM(salary) FROM employees WHERE salary > 999999 GROUP BY dept_id;`.",
            options: [
              "Both return 0 rows",
              "Query 1 returns 1 row `(0, NULL)`; Query 2 returns 0 rows",
              "Query 1 returns 1 row `(0, 0)`; Query 2 returns 1 row `(NULL, 0, NULL)`",
              "Query 1 returns 0 rows; Query 2 returns 1 row `(NULL, 0, NULL)`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: An ungrouped aggregate query over an empty set always emits exactly 1 summary row!",
              "Correct: Without `GROUP BY`, aggregates treat the empty input as one group returning `(0, NULL)` (`COUNT=0`, `SUM=NULL` — NOT `0`!). With `GROUP BY`, zero groups exist, so **0 rows** are returned!",
              "Incorrect: `SUM` over an empty set is `NULL`, not `0`, and `GROUP BY` emits 0 rows when no input rows survive `WHERE`.",
              "Incorrect: Reverses Query 1 and Query 2."
            ],
            answer: "Query 1 returns 1 row `(0, NULL)`; Query 2 returns 0 rows",
            explanation: "A classic SEBI/GATE SQL exam question: ungrouped aggregates over 0 rows return 1 row (`COUNT=0, SUM/AVG/MIN/MAX=NULL`), whereas `GROUP BY` over 0 rows returns 0 rows."
          },
          {
            id: "sqlr-agg-q4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many errors exist in: `SELECT dept_id, emp_name, AVG(salary) FROM employees WHERE AVG(salary) > 80000 GROUP BY dept_id;`?",
            options: [
              "0 — completely valid SQL",
              "1 — `AVG(salary)` in `WHERE` only",
              "2 — `emp_name` is missing from `GROUP BY` (and not aggregated), AND `AVG(salary)` is illegally used inside `WHERE` instead of `HAVING`",
              "3 — `GROUP BY` cannot follow `WHERE`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Fails immediately in every strict ANSI SQL engine.",
              "Incorrect: Misses the second bug: `emp_name` is ungrouped in `SELECT`!",
              "Correct: Two classic errors — (1) `emp_name` must either be removed, aggregated, or added to `GROUP BY`; (2) `AVG(salary) > 80000` must move to `HAVING`.",
              "Incorrect: `GROUP BY` *must* follow `WHERE` in SQL syntax."
            ],
            answer: "2 — `emp_name` is missing from `GROUP BY` (and not aggregated), AND `AVG(salary)` is illegally used inside `WHERE` instead of `HAVING`",
            explanation: "Check both strict-SQL aggregate rules whenever debugging `GROUP BY` queries: (1) every non-aggregated `SELECT` column belongs in `GROUP BY`, (2) aggregate filters belong in `HAVING`."
          },
          {
            id: "sqlr-agg-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `trades` (6 rows: 3 `SETTLED`, 2 `PENDING`, 1 `CANCELLED`), an analyst writes `SELECT COUNT(CASE WHEN status = 'SETTLED' THEN 1 ELSE 0 END) FROM trades;`. What does it return?",
            options: [
              "3",
              "6",
              "0",
              "NULL"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: It would return `3` only if `ELSE 0` were omitted (so non-matches become `NULL`) OR if `SUM(...)` were used instead of `COUNT(...)`!",
              "Correct: For non-settled trades, `CASE` returns `0` — and `0` is **non-NULL**! `COUNT(...)` counts every non-NULL value (`1, 1, 0, 1, 0, 0`), wrongly returning **6**!",
              "Incorrect: There are 6 non-NULL values produced, not 0.",
              "Incorrect: `COUNT` never returns `NULL`."
            ],
            answer: "6",
            explanation: "One of the sneakiest real-world SQL bugs: `COUNT(0)` is `1`! Always pair `ELSE 0` with `SUM(...)`, or omit `ELSE` (yielding `NULL`) when using `COUNT(...)`."
          },
          {
            id: "sqlr-agg-q6",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Table `flags(grp, val)` contains `(NULL, 10), (NULL, 20), (1, 30)`. What does `SELECT grp, COUNT(*), SUM(val) FROM flags GROUP BY grp;` return?",
            options: [
              "1 row: `(1, 1, 30)` — NULL groups are dropped",
              "2 rows: `(NULL, 2, 30)` and `(1, 1, 30)`",
              "3 rows: `(NULL, 1, 10)`, `(NULL, 1, 20)`, `(1, 1, 30)`",
              "Runtime error: cannot GROUP BY a nullable column"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `GROUP BY` does NOT drop `NULL` keys unless excluded by `WHERE grp IS NOT NULL`.",
              "Correct: `GROUP BY` treats all `NULL`s as equal and merges `(NULL, 10)` and `(NULL, 20)` into **one single `NULL` group** with `COUNT(*)=2, SUM(val)=30`!",
              "Incorrect: `NULL`s are NOT split into separate groups in `GROUP BY`.",
              "Incorrect: Grouping on nullable columns is completely valid in SQL."
            ],
            answer: "2 rows: `(NULL, 2, 30)` and `(1, 1, 30)`",
            explanation: "Memorize which SQL constructs treat `NULL`s as equal: `GROUP BY`, `DISTINCT`, `UNION`/`INTERSECT`/`EXCEPT` → **YES**; `=`, `!=`, `INNER JOIN`, `NOT IN` → **NO** (`UNKNOWN`)!"
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 7. UNION, UNION ALL, INTERSECT and EXCEPT
      // ------------------------------------------------------------------------
      {
        id: "sqlr-set-ops",
        title: "UNION, UNION ALL, INTERSECT and EXCEPT",
        difficulty: "Intermediate",
        estimatedReadMins: 10,
        subtopic: "SQL Set Operations",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "UNION", "UNION ALL", "INTERSECT", "EXCEPT", "MINUS", "SEBI Phase I"],
        definition:
          "SQL **set operators** combine the outputs of two or more `SELECT` queries **vertically** (row-wise) rather than horizontally (`JOIN`): **`UNION`** (distinct rows from either), **`UNION ALL`** (all rows keeping duplicates), **`INTERSECT`** (distinct common rows), and **`EXCEPT`** (called **`MINUS`** in Oracle — distinct rows in the first query absent from the second).",
        whyItExists:
          "Joining tables combines related columns side-by-side (`employees` + `trades`). Set operators compare or stack **structurally matching lists** vertically — e.g., *all tickers appearing in either `trades` or `orders` (`UNION`), tickers appearing in both (`INTERSECT`), or tickers traded without a matching order (`EXCEPT`)* — without writing messy `FULL OUTER JOIN` + `COALESCE` logic.",
        howItWorks:
          "1. **Union-Compatibility Rules (BOTH mandatory)**:\n   - **Rule 1 (Degree / Arity)**: Both `SELECT` statements must project the **exact same number of columns**.\n   - **Rule 2 (Compatible Types)**: Position `i` in Query 1 and position `i` in Query 2 must have compatible data types (e.g., `INT` with `BIGINT`/`NUMERIC`; `VARCHAR` with `TEXT` — **not** `INT` with `DATE`!).\n   - Column names do **NOT** need to match!\n\n2. **Column Naming & Single `ORDER BY` Rule**:\n   - Output column names/aliases are inherited **strictly from the FIRST `SELECT`** — any aliases inside the second `SELECT` are silently ignored!\n   - **`ORDER BY`** is allowed **only once, at the very end** of the combined query, and must reference the **first query's column names/aliases** or ordinal positions (`ORDER BY 1`). Putting `ORDER BY` in the middle before `UNION` is a syntax error (unless parenthesized with `LIMIT`).\n\n3. **`UNION` vs `UNION ALL` Cost**:\n   - **`UNION`** implies hidden **`DISTINCT`** → the engine must **Sort** (`O(n log n)`) or **Hash** (`O(n)`) every combined row to remove duplicates!\n   - **`UNION ALL`** simply **streams/appends** both resultsets without deduplication — **`O(n)` with zero sort/hash memory**! Always prefer `UNION ALL` when duplicates are impossible or desired.\n\n4. **`NULL` Matching Semantics (CRITICAL CONTRAST WITH `=` / `JOIN`!)**:\n   - All four set operators compare rows using **`IS NOT DISTINCT FROM`** semantics — meaning **two `NULL`s ARE treated as equal**!\n   - If Query 1 returns `(1, NULL, NULL)` and Query 2 returns `(2, NULL)`: `UNION` emits `(1, 2, NULL)` (only **one** `NULL`!), `INTERSECT` emits `(NULL)`, and `Q1 EXCEPT Q2` emits `(1)` (the `NULL` is removed!).\n\n5. **Commutativity, Precedence & `ALL` Multiset Formulas**:\n   - `UNION` and `INTERSECT` are **commutative** (`A ∪ B = B ∪ A`, `A ∩ B = B ∩ A`); **`EXCEPT` / `MINUS` is NOT commutative** (`A EXCEPT B ≠ B EXCEPT A`)!\n   - **ANSI SQL Precedence**: **`INTERSECT` binds tighter** than `UNION` and `EXCEPT` (`A UNION B INTERSECT C` ≡ `A UNION (B INTERSECT C)`!). Always use parentheses to make intent unambiguous.\n   - **Multiset (`ALL`) Multiplicity** (if value `x` appears `m` times in `A` and `n` times in `B`):\n     - `UNION ALL`: **`m + n`** copies\n     - `INTERSECT ALL`: **`min(m, n)`** copies\n     - `EXCEPT ALL`: **`max(m - n, 0)`** copies\n   - *(Note: Oracle uses **`MINUS`** instead of `EXCEPT` historically, though Oracle 21c+ also accepts `EXCEPT`.)*",
        keyDetails: [
          "**Compatibility**: Same column **count** + positionally compatible **types**. Column **names** can differ — the **first `SELECT`** dictates output header names!",
          "**`NULL`s Match in Set Ops**: Unlike `INNER JOIN` and `=`, `UNION`, `INTERSECT`, and `EXCEPT` treat `NULL` as **equal to `NULL`** (`IS NOT DISTINCT FROM`).",
          "**`UNION ALL` Speed Rule**: `UNION` executes a hidden deduplication sort/hash (`O(n log n)` or hash memory); `UNION ALL` appends straight through in `O(n)`.",
          "**`ORDER BY` Placement**: Permitted **only once at the end** of the entire compound query — placing it on the first `SELECT` causes a syntax error!",
          "**Order Dependence**: `trades EXCEPT orders` (`INFY, RELIANCE`) ≠ `orders EXCEPT trades` (`SBIN, WIPRO`) — `EXCEPT` is **non-commutative**!",
          "**Operator Precedence**: **`INTERSECT` > `UNION` = `EXCEPT`** (evaluated left-to-right for equal precedence). Always parenthesize mixed set operations!",
          "**Multiset Formulas**: For counts `m` and `n` → `UNION ALL`: `m + n`, `INTERSECT ALL`: `min(m, n)`, `EXCEPT ALL`: `max(m - n, 0)`."
        ],
        workedExample: {
          title: "All 4 Set Operations & ALL Multiplicity on trades.symbol vs orders.symbol",
          scenario:
            "`trades.symbol` has 6 rows: `[TCS, INFY, TCS, HDFCBANK, INFY, RELIANCE]`. `orders.symbol` has 5 rows: `[TCS, SBIN, HDFCBANK, WIPRO, TCS]`. Compute every set operation result and row count.",
          expectedOutcome:
            "• **`UNION`**: `{HDFCBANK, INFY, RELIANCE, SBIN, TCS, WIPRO}` → **6 rows** (distinct).\n• **`UNION ALL`**: `6 + 5` → **11 rows** (`TCS`×4, `INFY`×2, `HDFCBANK`×2, `RELIANCE`×1, `SBIN`×1, `WIPRO`×1).\n• **`INTERSECT`**: `{HDFCBANK, TCS}` → **2 rows**.\n• **`INTERSECT ALL`**: `TCS` `min(2,2)=2`, `HDFCBANK` `min(1,1)=1` → **3 rows**.\n• **`trades EXCEPT orders`**: `{INFY, RELIANCE}` → **2 rows**.\n• **`orders EXCEPT trades`**: `{SBIN, WIPRO}` → **2 rows**.\n• **`trades EXCEPT ALL orders`**: `TCS` `max(2-2,0)=0`, `INFY` `max(2-0,0)=2`, `HDFCBANK` `max(1-1,0)=0`, `RELIANCE` `max(1-0,0)=1` → **3 rows** (`INFY, INFY, RELIANCE`)."
        },
        visual: {
          title: "trades.symbol vs orders.symbol Across All 4 Set Operators",
          caption: "Side-by-side exact output sets from stacking trades (6 rows) and orders (5 rows).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Inputs: trades.symbol (6 rows) & orders.symbol (5 rows)",
            beforeHeaders: ["trades.symbol (A)", "Count m", "orders.symbol (B)", "Count n"],
            beforeRows: [
              ["TCS", "2", "TCS", "2"],
              ["INFY", "2", "SBIN", "1"],
              ["HDFCBANK", "1", "HDFCBANK", "1"],
              ["RELIANCE", "1", "WIPRO", "1"]
            ],
            afterTitle: "Exact Set Operation Outputs",
            afterTables: [
              {
                name: "UNION (6 distinct rows)",
                headers: ["ticker"],
                rows: [["HDFCBANK"], ["INFY"], ["RELIANCE"], ["SBIN"], ["TCS"], ["WIPRO"]]
              },
              {
                name: "UNION ALL (11 rows, m+n)",
                headers: ["ticker", "count"],
                rows: [["TCS", "4"], ["INFY", "2"], ["HDFCBANK", "2"], ["RELIANCE", "1"], ["SBIN", "1"], ["WIPRO", "1"]]
              },
              {
                name: "INTERSECT (2 rows)",
                headers: ["ticker"],
                rows: [["HDFCBANK"], ["TCS"]]
              },
              {
                name: "trades EXCEPT orders (2 rows)",
                headers: ["ticker"],
                rows: [["INFY"], ["RELIANCE"]]
              }
            ]
          },
          components: [
            { label: "UNION vs UNION ALL", desc: "6 distinct tickers vs 11 raw rows (no sort/dedup cost for `UNION ALL`!)." },
            { label: "INTERSECT", desc: "Retains only tickers present in **both** tables: `HDFCBANK` and `TCS`." },
            { label: "EXCEPT Direction", desc: "`trades EXCEPT orders` yields `INFY, RELIANCE`; reversing gives `SBIN, WIPRO`." }
          ],
          walkthroughSteps: [
            "Verify union-compatibility: both queries return 1 string column (`symbol`).",
            "Deduplicate combined values for `UNION` (6 rows), or append raw multisets for `UNION ALL` (11 rows).",
            "Keep shared distinct values for `INTERSECT` (`HDFCBANK, TCS` = 2 rows).",
            "Subtract right set from left set for `trades EXCEPT orders` (`INFY, RELIANCE` = 2 rows)."
          ]
        },
        comparisonTable: {
          title: "SQL Set Operators Quick-Reference Matrix",
          headers: ["Operator", "Duplicates", "Multiset Count", "Commutative?", "NULL = NULL?", "Oracle Keyword / Cost"],
          rows: [
            ["UNION", "Removed", "1 (if m+n ≥ 1)", "Yes", "Yes", "UNION · Sort/Hash (slower)"],
            ["UNION ALL", "Preserved", "m + n", "Yes (bag)", "N/A (kept)", "UNION ALL · O(n) stream (fastest)"],
            ["INTERSECT", "Removed", "1 (if min ≥ 1)", "Yes", "Yes", "INTERSECT · Sort/Hash"],
            ["INTERSECT ALL", "Preserved", "min(m, n)", "Yes (bag)", "Yes", "INTERSECT ALL (PG/Oracle 21c+)"],
            ["EXCEPT", "Removed", "1 (if m>0, n=0)", "NO!", "Yes", "MINUS (Oracle) · Sort/Hash"],
            ["EXCEPT ALL", "Preserved", "max(m - n, 0)", "NO!", "Yes", "EXCEPT ALL (PG/Oracle 21c+)"]
          ]
        },
        examples: [
          {
            title: "All 4 Set Operations with Column Aliasing & Single Trailing ORDER BY",
            description: "Output header inherits `ticker` from the FIRST SELECT; `ignored_name` from the second SELECT is discarded.",
            language: "sql",
            code: `-- UNION (6 rows; header = "ticker", NOT "ignored_name")
SELECT symbol AS ticker FROM trades
UNION
SELECT symbol AS ignored_name FROM orders
ORDER BY ticker;

-- INTERSECT (2 rows) and EXCEPT (2 rows, order-dependent!)
SELECT symbol FROM trades
INTERSECT
SELECT symbol FROM orders;

SELECT symbol FROM trades
EXCEPT
SELECT symbol FROM orders;`,
            output: `UNION (6 rows, column named "ticker"):
HDFCBANK | INFY | RELIANCE | SBIN | TCS | WIPRO

INTERSECT (2 rows):
HDFCBANK | TCS

trades EXCEPT orders (2 rows — reversing gives SBIN, WIPRO!):
INFY | RELIANCE`
          },
          {
            title: "NULL Semantics & INTERSECT Precedence Over UNION",
            description: "Shows NULL matching in INTERSECT/EXCEPT and why parentheses matter when mixing UNION and INTERSECT.",
            language: "sql",
            code: `-- NULL matching: Q1 = {10, 20, NULL, NULL}, Q2 = {20, 30, NULL}
-- UNION     -> {10, 20, 30, NULL}   (4 rows — single NULL!)
-- INTERSECT -> {20, NULL}           (2 rows — NULL matches NULL!)
-- Q1 EXCEPT Q2 -> {10}              (1 row — NULL removed!)

-- Precedence: INTERSECT binds TIGHTER than UNION!
-- Evaluates as: A UNION (B INTERSECT C), NOT (A UNION B) INTERSECT C!
SELECT symbol FROM orders WHERE order_status = 'OPEN'     -- {SBIN, WIPRO}
UNION
SELECT symbol FROM trades WHERE status = 'SETTLED'        -- {TCS, INFY, HDFCBANK}
INTERSECT
SELECT symbol FROM orders WHERE order_status = 'FILLED';  -- {TCS, HDFCBANK}`,
            output: `Without parentheses:
  Step 1 (INTERSECT first): {TCS, INFY, HDFCBANK} ∩ {TCS, HDFCBANK} = {TCS, HDFCBANK}
  Step 2 (UNION next):      {SBIN, WIPRO} ∪ {TCS, HDFCBANK} = {HDFCBANK, SBIN, TCS, WIPRO} (4 rows)

With explicit (A UNION B) INTERSECT C:
  Step 1 (UNION first):     {SBIN, WIPRO, TCS, INFY, HDFCBANK}
  Step 2 (INTERSECT next):  ... ∩ {TCS, HDFCBANK} = {HDFCBANK, TCS} (2 rows!)`
          }
        ],
        prosCons: {
          advantages: [
            "**Zero-Cost Stacking (`UNION ALL`)**: Combines partitioned/archived tables (`trades_2025`, `trades_2026`) in linear `O(n)` streaming speed.",
            "**Clean NULL-Safe Set Math**: `INTERSECT` and `EXCEPT` compare rows across multiple columns with `NULL`-equality out of the box.",
            "**Readable Diff Queries**: `table_a EXCEPT table_b` detects row drift during regulatory data migrations in 3 lines."
          ],
          disadvantages: [
            "**Hidden Deduplication Cost**: Accidental `UNION` instead of `UNION ALL` triggers expensive sorts/hashes on millions of rows (and can drop genuine duplicates!).",
            "**Strict Column Match**: Both branches must match arity and compatible types — forcing dummy `NULL AS extra_col` padding when shapes differ.",
            "**Dialect Quirks**: Oracle historically requires `MINUS` instead of `EXCEPT`; MySQL only added `INTERSECT` and `EXCEPT` in **MySQL 8.0.31**!"
          ],
          useCases: [
            "Combining live + archive trade tables with `UNION ALL`.",
            "Finding rows present in source feed but missing from warehouse with `EXCEPT`.",
            "Identifying instruments simultaneously in both `orders` and `trades` via `INTERSECT`."
          ]
        },
        examPoints: [
          "**`UNION` vs `UNION ALL`**: `UNION` deduplicates (sort/hash cost, slower); `UNION ALL` keeps all duplicates (no sort/hash, faster!).",
          "**Column Names & `ORDER BY`**: Output names come from the **first `SELECT`**; `ORDER BY` appears **only once at the very end** referencing first query's aliases or column positions.",
          "**`NULL`s Match**: `UNION`, `INTERSECT`, and `EXCEPT` treat `NULL` as equal to `NULL` (`IS NOT DISTINCT FROM`), unlike `INNER JOIN` and `=`!",
          "**Commutativity**: `UNION` ✓, `INTERSECT` ✓, **`EXCEPT` / `MINUS` ✗** (`A EXCEPT B ≠ B EXCEPT A`).",
          "**Precedence**: **`INTERSECT` binds tighter** than `UNION` and `EXCEPT` in ANSI SQL (always use parentheses!).",
          "**Multiset `ALL` Counts**: `UNION ALL` → `m + n`; `INTERSECT ALL` → `min(m, n)`; `EXCEPT ALL` → `max(m - n, 0)`."
        ],
        quickRevision: [
          {
            id: "sqlr-set-q1",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Query `A` returns `['TCS', 'INFY', 'TCS', 'HDFCBANK', 'INFY', 'RELIANCE']` (6 rows) and Query `B` returns `['TCS', 'SBIN', 'HDFCBANK', 'WIPRO', 'TCS']` (5 rows). What are the row counts of `A UNION B`, `A UNION ALL B`, `A INTERSECT B`, and `A EXCEPT B`?",
            options: [
              "6, 11, 2, 2",
              "6, 11, 3, 2",
              "11, 11, 2, 4",
              "6, 9, 2, 2"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `UNION` = `{HDFCBANK, INFY, RELIANCE, SBIN, TCS, WIPRO}` (**6**); `UNION ALL` = `6 + 5` (**11**); `INTERSECT` = `{HDFCBANK, TCS}` (**2**); `A EXCEPT B` = `{INFY, RELIANCE}` (**2**).",
              "Incorrect: `3` is `INTERSECT ALL` (`TCS`×2 + `HDFCBANK`×1), not `INTERSECT`.",
              "Incorrect: `UNION` removes duplicates (`6`, not `11`), and `EXCEPT` removes duplicates (`2`, not `4`).",
              "Incorrect: `UNION ALL` keeps every row from both queries (`6 + 5 = 11`, not `9`)."
            ],
            answer: "6, 11, 2, 2",
            explanation: "Without the `ALL` keyword, `UNION`, `INTERSECT`, and `EXCEPT` ALWAYS eliminate duplicates from their result sets."
          },
          {
            id: "sqlr-set-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Value `'TCS'` appears **5 times** in Query `X` and **2 times** in Query `Y`. How many copies of `'TCS'` appear in `X UNION ALL Y`, `X INTERSECT ALL Y`, and `X EXCEPT ALL Y` respectively?",
            options: [
              "5, 2, 3",
              "7, 2, 3",
              "7, 5, 0",
              "1, 1, 1"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `UNION ALL` adds multiplicities (`5 + 2 = 7`), it does not take `max(5, 2)`.",
              "Correct: `UNION ALL` = `m + n = 7`; `INTERSECT ALL` = `min(m, n) = 2`; `EXCEPT ALL` = `max(m - n, 0) = max(3, 0) = 3`!",
              "Incorrect: `INTERSECT ALL` takes `min(5, 2) = 2`, and `EXCEPT ALL` subtracts `5 - 2 = 3`.",
              "Incorrect: `1, 1, 1` is for distinct (non-`ALL`) operators, not `ALL` variants."
            ],
            answer: "7, 2, 3",
            explanation: "Bag (multiset) formulas for `ALL` set operators: `UNION ALL = m + n`, `INTERSECT ALL = min(m, n)`, `EXCEPT ALL = max(m - n, 0)`."
          },
          {
            id: "sqlr-set-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Suppose `Q1` returns `(10, 20, NULL, NULL)` and `Q2` returns `(20, 30, NULL)`. What do `Q1 UNION Q2`, `Q1 INTERSECT Q2`, and `Q1 EXCEPT Q2` return?",
            options: [
              "UNION: `(10,20,30,NULL,NULL)`, INTERSECT: `(20)`, EXCEPT: `(10,NULL,NULL)`",
              "UNION: `(10,20,30)`, INTERSECT: `(20)`, EXCEPT: `(10)`",
              "UNION: `(10,20,30,NULL)`, INTERSECT: `(20,NULL)`, EXCEPT: `(10)`",
              "UNION: `(10,20,30,NULL)`, INTERSECT: `(20)`, EXCEPT: `(10,NULL)`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Set ops treat `NULL` as equal to `NULL`, so `UNION` collapses all `NULL`s into one `NULL`, `INTERSECT` includes `NULL`, and `EXCEPT` removes `NULL`.",
              "Incorrect: `UNION` and `INTERSECT` do NOT drop `NULL`s.",
              "Correct: Using `IS NOT DISTINCT FROM` semantics — `UNION` emits `{10, 20, 30, NULL}` (4 rows), `INTERSECT` emits `{20, NULL}` (2 rows), and `Q1 EXCEPT Q2` removes both `20` and `NULL`, emitting `{10}` (1 row)!",
              "Incorrect: Because `NULL` IS present in `Q2`, `Q1 EXCEPT Q2` removes `NULL` from `Q1`."
            ],
            answer: "UNION: `(10,20,30,NULL)`, INTERSECT: `(20,NULL)`, EXCEPT: `(10)`",
            explanation: "A favorite exam trap contrasting `=`/`INNER JOIN` (where `NULL` never equals `NULL`) against SQL set operators (where `NULL` DOES match `NULL`)."
          },
          {
            id: "sqlr-set-q4",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Identify the error in the following query:",
            codeSnippet: {
              language: "sql",
              code: "SELECT emp_name AS staff_name, salary FROM employees ORDER BY staff_name\nUNION\nSELECT dept_name AS unit_name, budget_lakh FROM departments\nORDER BY unit_name;"
            },
            options: [
              "Column counts do not match",
              "Data types of `salary` and `budget_lakh` are incompatible strings",
              "Both `ORDER BY staff_name` in the middle AND `ORDER BY unit_name` (from the 2nd SELECT!) at the end are invalid — use ONE `ORDER BY staff_name` at the very end",
              "`UNION` requires both tables to share identical column names"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Both queries select exactly 2 columns.",
              "Incorrect: Both `salary` and `budget_lakh` are numeric types (compatible!).",
              "Correct: Two bugs — `ORDER BY` is forbidden before `UNION`, and output column names come from the **first `SELECT`** (`staff_name`), so `unit_name` does not exist in the final `ORDER BY`!",
              "Incorrect: Column names do NOT need to match across branches of a `UNION`."
            ],
            answer: "Both `ORDER BY staff_name` in the middle AND `ORDER BY unit_name` (from the 2nd SELECT!) at the end are invalid — use ONE `ORDER BY staff_name` at the very end",
            explanation: "In compound set-operation queries: (1) output headers inherit strictly from the first `SELECT`; (2) `ORDER BY` appears only once at the very end."
          },
          {
            id: "sqlr-set-q5",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `A = {1, 2}`, `B = {2, 3}`, `C = {3, 4}`, what does `SELECT x FROM A UNION SELECT x FROM B INTERSECT SELECT x FROM C;` return in ANSI SQL (no parentheses)?",
            options: [
              "{3} — evaluated strictly left-to-right",
              "{1, 2, 3} — `INTERSECT` has higher precedence than `UNION`",
              "{1, 2, 3, 4}",
              "Syntax error: mixing UNION and INTERSECT requires parentheses"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Left-to-right `(A ∪ B) ∩ C = {1, 2, 3} ∩ {3, 4} = {3}`, ignoring SQL operator precedence!",
              "Correct: ANSI SQL gives **`INTERSECT` higher precedence** than `UNION` and `EXCEPT`! So it evaluates `A ∪ (B ∩ C) = {1, 2} ∪ {3} = {1, 2, 3}`!",
              "Incorrect: `4` is only in `C`, not in `A` or `B ∩ C`.",
              "Incorrect: ANSI SQL allows mixing without parentheses (though adding them is strongly recommended for readability)."
            ],
            answer: "{1, 2, 3} — `INTERSECT` has higher precedence than `UNION`",
            explanation: "Think of `INTERSECT` like multiplication (`×`) and `UNION`/`EXCEPT` like addition/subtraction (`+`/`−`): `A ∪ B ∩ C` means `A ∪ (B ∩ C)`!"
          },
          {
            id: "sqlr-set-q6",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Two disjoint monthly archive tables (`trades_jan` and `trades_feb`, 5M rows each, guaranteed non-overlapping `trade_id`s) must be combined into one report. Which operator should you choose and why?",
            options: [
              "`UNION`, because it is always faster than `UNION ALL`",
              "`UNION ALL`, because it skips the expensive duplicate-elimination sort/hash pass when rows are known to be disjoint",
              "`INTERSECT`, because it combines all rows from both tables",
              "`EXCEPT`, because it keeps both months without sorting"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `UNION` is strictly **slower** than `UNION ALL` because it performs a sort or hash deduplication across all 10M rows.",
              "Correct: Since the months are disjoint, deduplication adds zero correctness benefit while wasting huge CPU/memory/temp-disk I/O — `UNION ALL` streams all 10M rows in `O(n)`.",
              "Incorrect: `INTERSECT` returns **0 rows** on disjoint tables!",
              "Incorrect: `EXCEPT` returns only `trades_jan`, dropping all 5M `trades_feb` rows."
            ],
            answer: "`UNION ALL`, because it skips the expensive duplicate-elimination sort/hash pass when rows are known to be disjoint",
            explanation: "Golden SQL performance rule: default to **`UNION ALL`** unless you specifically need SQL to deduplicate overlapping branches."
          }
        ]
      }
    ]
  },
  // ============================================================================
  // MODULE 3: Subqueries, IN, EXISTS & Nested Queries (2 concepts)
  // ============================================================================
  {
    id: "sqlr-topic-subq",
    title: "3. Subqueries, IN, EXISTS & Nested Queries",
    moduleId: "sqlr-mod-subq",
    moduleTitle: "Module 3 · Subqueries, IN, EXISTS & Nested Queries",
    summary:
      "Master semi-join vs anti-semi-join logic, avoid the infamous NOT IN + NULL empty-result trap using NOT EXISTS, classify scalar/row/table/correlated subqueries, evaluate ANY/ALL edge cases, and solve Nth-highest salary patterns cleanly.",
    concepts: [
      // ------------------------------------------------------------------------
      // 8. IN and EXISTS
      // ------------------------------------------------------------------------
      {
        id: "sqlr-in-exists",
        title: "IN and EXISTS",
        difficulty: "Advanced",
        estimatedReadMins: 12,
        subtopic: "Semi-Joins & NULL Safety",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "IN", "NOT IN", "EXISTS", "NOT EXISTS", "NULL Trap", "SEBI Phase I"],
        definition:
          "**`IN`** and **`EXISTS`** express **semi-joins (`R ⋉ S`)** — returning each outer row **at most once** when a matching row exists in a subquery, without duplicating outer rows like `INNER JOIN` does. Their negations, **`NOT IN`** and **`NOT EXISTS`**, express **anti-semi-joins (`R ▷ S`)**, with one dramatic exam-critical difference: **`NOT IN` returns zero rows whenever the subquery yields even a single `NULL`**, whereas **`NOT EXISTS` is completely `NULL`-safe**.",
        whyItExists:
          "Checking *'which employees executed at least one trade?'* via `INNER JOIN` inflates Asha and Vikram to 2 rows each, breaking `SUM(salary)` and inflating row counts. `IN`/`EXISTS` answer membership cleanly without row multiplication — and `NOT EXISTS` finds non-managers, inactive employees, and empty departments reliably even when production foreign keys contain `NULL`s (like `Asha.manager_id = NULL`, `Nisha.dept_id = NULL`, and `T6.emp_id = NULL`).",
        howItWorks:
          "1. **How `IN` Works (3-Valued Logic Expansion!)**:\n   - `x IN (v1, v2, v3)` expands to **`x = v1 OR x = v2 OR x = v3`**.\n   - If `v3` is **`NULL`**:\n     - `x = 101` → `TRUE OR FALSE OR UNKNOWN` = **`TRUE`** (survives!).\n     - `x = 999` → `FALSE OR FALSE OR UNKNOWN` = **`UNKNOWN`** (dropped by `WHERE`, as expected).\n     - `x = NULL` → `UNKNOWN OR UNKNOWN OR UNKNOWN` = **`UNKNOWN`** (dropped by `WHERE`).\n   - So **`IN` still returns matching rows** even when the subquery contains `NULL`s!\n\n2. **THE MOST FAMOUS SQL EXAM TRAP: `NOT IN` + `NULL` = EMPTY RESULT (0 ROWS)!**:\n   - By De Morgan's Law, `x NOT IN (101, 102, 104, NULL)` expands to:\n     **`x <> 101 AND x <> 102 AND x <> 104 AND x <> NULL`**.\n   - Because `x <> NULL` evaluates to **`UNKNOWN`**, and **`TRUE AND UNKNOWN = UNKNOWN`**, *every single candidate row* evaluates to either `FALSE` (if it matched `101/102/104`) or **`UNKNOWN`** (if it didn't match any non-NULL value!).\n   - Since `WHERE` retains **ONLY `TRUE`**, **ZERO rows are returned** — even though `Meera (103)`, `Kabir (105)`, and `Nisha (106)` manage nobody!\n   - **Fix 1**: Add **`WHERE manager_id IS NOT NULL`** inside the `NOT IN` subquery.\n   - **Fix 2 (Best Practice!)**: Replace `NOT IN` with **`NOT EXISTS`**, which stays correct even if nullable columns exist (and even if outer `e.emp_id` itself were nullable!).\n\n3. **Why `NOT EXISTS` Is `NULL`-Safe**:\n   - `EXISTS (subquery)` tests **only a 2-valued boolean** (`TRUE` if ≥1 row is produced by the inner query; `FALSE` if 0 rows are produced — **never `UNKNOWN`**!).\n   - For `Meera (103)`, the inner query `SELECT 1 FROM employees s WHERE s.manager_id = 103` evaluates `NULL = 103 → UNKNOWN` for Asha's row, so Asha's row is **not emitted** by the inner query. Zero inner rows exist → `EXISTS` is `FALSE` → **`NOT EXISTS` is `TRUE`** → Meera is **kept**!\n\n4. **`SELECT 1` vs `SELECT *` Inside `EXISTS` & Short-Circuiting**:\n   - Inside `EXISTS(...)`, SQL ignores the projected column values entirely — **even `SELECT 1/0` does NOT trigger division-by-zero in standard SQL engines** because the engine checks row existence alone!\n   - `EXISTS` **short-circuits**: the moment the inner query locates the **very first** matching row, it stops scanning that inner partition and immediately returns `TRUE`.\n\n5. **Performance & Optimizer Reality**:\n   - Conceptually, `IN` evaluates the inner query once (materializes/hashes it), while correlated `EXISTS` probes per outer row.\n   - In **modern optimizers** (PostgreSQL, Oracle, SQL Server, MySQL 8+), non-NULL `IN` and correlated `EXISTS` are frequently rewritten to the **exact same Hash Semi-Join / Merge Semi-Join plan**!\n   - Rule of thumb for manual tuning & exams: **`IN`** is ideal when the subquery returns a **small** non-NULL list and the outer table is large/indexed; **`EXISTS`** shines when the **outer table is small** and the **inner table is huge with an index** on the correlated join key (thanks to short-circuiting!).",
        keyDetails: [
          "**`NOT IN` + Single `NULL` = 0 Rows**: `103 NOT IN (101, 102, 104, NULL)` simplifies to `TRUE AND UNKNOWN` = **`UNKNOWN`**, dropping **every** row! On our schema, `NOT IN` breaks on ALL THREE tables (`employees.manager_id`, `employees.dept_id`, `trades.emp_id`)!",
          "**`IN` + `NULL` Still Works**: `101 IN (101, NULL)` is `TRUE OR UNKNOWN` = **`TRUE`** — only `NOT IN` wipes out the whole output!",
          "**`NOT EXISTS` Always 2-Valued**: `EXISTS` returns strictly `TRUE` or `FALSE`, never `UNKNOWN` — immune to `NULL`s on either side.",
          "**Empty Inner Subquery**: `x NOT IN (empty)` = **`TRUE`** (returns all outer rows!); `x IN (empty)` = **`FALSE`** (returns 0 rows!); `EXISTS (empty)` = **`FALSE`**; `NOT EXISTS (empty)` = **`TRUE`**.",
          "**Zero Row Duplication**: Unlike `INNER JOIN` (which returns 5 rows for `employees ⋈ trades`), `IN` and `EXISTS` return **3 rows** (`101, 103, 104`) — each matching employee once.",
          "**`SELECT 1` vs `SELECT *` in `EXISTS`**: Identical execution plan and cost in all modern RDBMS optimizers; `SELECT 1` is simply idiomatic readability.",
          "**Short-Circuiting**: `EXISTS` stops probing the inner table as soon as **1 matching row** is found — huge win for huge child tables with an index on the FK."
        ],
        workedExample: {
          title: "Finding Non-Managers in employees: NOT IN (0 rows!) vs NOT EXISTS (3 rows!)",
          scenario:
            "`employees` has `emp_id = {101, 102, 103, 104, 105, 106}` and `manager_id = {NULL, 101, 101, 101, 104, 102}`. Compare `NOT IN` against `NOT EXISTS` to list employees who manage nobody.",
          expectedOutcome:
            "• **`WHERE emp_id NOT IN (SELECT manager_id FROM employees)`**:\n  Inner set = `{101, 102, 104, NULL}`.\n  – `101, 102, 104` fail (`FALSE`).\n  – `103, 105, 106` evaluate `TRUE AND TRUE AND TRUE AND (id <> NULL)` = **`UNKNOWN`** → dropped!\n  **Output = 0 rows!**\n• **`WHERE NOT EXISTS (SELECT 1 FROM employees s WHERE s.manager_id = e.emp_id)`**:\n  – `101, 102, 104` match ≥1 subordinate → `FALSE`.\n  – `103 Meera`, `105 Kabir`, `106 Nisha` match 0 subordinates → `TRUE`!\n  **Output = 3 rows (`Meera, Kabir, Nisha`)!**"
        },
        visual: {
          title: "The Famous NOT IN + NULL Trap vs NULL-Safe NOT EXISTS",
          caption: "Every single non-manager vanishes under NOT IN solely because Asha's manager_id is NULL.",
          spec: {
            kind: "table-transform",
            beforeTitle: "employees vs inner manager_id list = {101, 102, 104, NULL}",
            beforeHeaders: ["emp_id", "emp_name", "NOT IN Evaluation (3VL)", "NOT EXISTS Result"],
            beforeRows: [
              ["101", "Asha", "FALSE (101 = 101)", "FALSE (manages 102,103,104)"],
              ["102", "Rohan", "FALSE (102 = 102)", "FALSE (manages 106)"],
              ["103", "Meera", "TRUE AND UNKNOWN = UNKNOWN!", "TRUE (0 rows matched)"],
              ["104", "Vikram", "FALSE (104 = 104)", "FALSE (manages 105)"],
              ["105", "Kabir", "TRUE AND UNKNOWN = UNKNOWN!", "TRUE (0 rows matched)"],
              ["106", "Nisha", "TRUE AND UNKNOWN = UNKNOWN!", "TRUE (0 rows matched)"]
            ],
            afterTitle: "Side-by-Side Query Outputs",
            afterTables: [
              {
                name: "NOT IN (0 rows — SILENT BUG!)",
                headers: ["emp_id", "emp_name"],
                rows: [["(empty set)", "Wiped out by NULL!"]]
              },
              {
                name: "NOT EXISTS (3 rows — CORRECT!)",
                headers: ["emp_id", "emp_name"],
                rows: [
                  ["103", "Meera"],
                  ["105", "Kabir"],
                  ["106", "Nisha"]
                ]
              }
            ]
          },
          components: [
            { label: "Poisoned Inner NULL", desc: "Asha's single `manager_id = NULL` flips every surviving `AND` chain in `NOT IN` to `UNKNOWN`." },
            { label: "2-Valued EXISTS", desc: "Because `s.manager_id = 103` fails silently inside the inner `WHERE`, `EXISTS` sees 0 rows (`FALSE`), making `NOT EXISTS` cleanly `TRUE`." }
          ],
          walkthroughSteps: [
            "Inner query emits `{101, 102, 104, NULL}` — notice that single `NULL` from Asha!",
            "Under `NOT IN`, `103`, `105`, and `106` pass checks against `101, 102, 104` (`TRUE`), then hit `<> NULL` (`UNKNOWN`) → dropped!",
            "Under `NOT EXISTS`, each outer row checks if at least 1 subordinate row satisfies `s.manager_id = e.emp_id`.",
            "Only `Meera (103)`, `Kabir (105)`, and `Nisha (106)` have 0 matching rows → 3 accurate rows returned."
          ]
        },
        extraVisuals: [
          {
            title: "Step-by-Step 3-Valued Logic (3VL) Proof: 103 NOT IN (101, 102, 104, NULL)",
            caption: "Exact Boolean algebra showing why De Morgan's Law collapses NOT IN into UNKNOWN.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Step 1: Expand NOT IN",
                  statusNote: "Negation of OR becomes conjunction of <> checks",
                  cells: [
                    { label: "103 <> 101", highlight: "accent" },
                    { label: "AND 103 <> 102", highlight: "accent" },
                    { label: "AND 103 <> 104", highlight: "accent" },
                    { label: "AND 103 <> NULL", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "Step 2: Evaluate Each Comparison",
                  statusNote: "Any comparison with NULL yields UNKNOWN",
                  cells: [
                    { label: "TRUE", highlight: "success" },
                    { label: "AND TRUE", highlight: "success" },
                    { label: "AND TRUE", highlight: "success" },
                    { label: "AND UNKNOWN", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "Step 3: Collapse AND Chain",
                  statusNote: "TRUE AND UNKNOWN = UNKNOWN",
                  cells: [
                    { label: "TRUE AND UNKNOWN", highlight: "warn" },
                    { label: "=> UNKNOWN", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "Step 4: WHERE Gatekeeper",
                  statusNote: "WHERE keeps ONLY TRUE (drops FALSE and UNKNOWN)",
                  cells: [
                    { label: "Row 103 Meera DROPPED!", highlight: "error" },
                    { label: "Same for 105 & 106 -> 0 rows", highlight: "error" }
                  ]
                }
              ]
            },
            components: [
              { label: "3VL AND Table", desc: "`FALSE AND UNKNOWN = FALSE`; **`TRUE AND UNKNOWN = UNKNOWN`**." },
              { label: "3VL OR Table (IN)", desc: "**`TRUE OR UNKNOWN = TRUE`** (why `IN` keeps matching rows!); `FALSE OR UNKNOWN = UNKNOWN`." }
            ],
            walkthroughSteps: [
              "Rewrite `NOT IN` as chained `<>` predicates joined by `AND`.",
              "Evaluate the three non-NULL checks to `TRUE`, and `103 <> NULL` to `UNKNOWN`.",
              "Simplify `TRUE AND UNKNOWN` → `UNKNOWN`.",
              "`WHERE` discards both `FALSE` and `UNKNOWN`, leaving an empty result set."
            ]
          }
        ],
        comparisonTable: {
          title: "IN vs EXISTS vs NOT IN vs NOT EXISTS vs INNER JOIN",
          headers: ["Construct", "Duplicates Outer Rows?", "NULL-Safe in Subquery?", "Empty Subquery Result", "Typical Best Case"],
          rows: [
            ["IN", "NO (semi-join)", "Yes (for matched rows)", "0 rows (FALSE)", "Small literal/subquery list"],
            ["EXISTS", "NO (semi-join)", "Yes (always 2VL)", "0 rows (FALSE)", "Huge indexed inner table (short-circuit)"],
            ["NOT IN", "NO (anti-semi-join)", "NO! (Returns 0 rows!)", "ALL outer rows (TRUE)", "Static non-NULL literal list ONLY"],
            ["NOT EXISTS", "NO (anti-semi-join)", "YES (always 2VL)", "ALL outer rows (TRUE)", "Default choice for any anti-join!"],
            ["INNER JOIN", "YES (m × n!)", "Drops NULL matches", "0 rows", "When columns from BOTH tables are needed"]
          ]
        },
        examples: [
          {
            title: "NOT IN Bug (0 rows) vs IS NOT NULL Fix (3 rows) vs NOT EXISTS (3 rows)",
            description: "All three queries run on the canonical employees table where Asha's manager_id is NULL.",
            language: "sql",
            code: `-- BUG: returns 0 rows because manager_id contains NULL!
SELECT emp_id, emp_name FROM employees
WHERE emp_id NOT IN (SELECT manager_id FROM employees);

-- FIX 1: Filter out NULL explicitly inside NOT IN -> 3 rows
SELECT emp_id, emp_name FROM employees
WHERE emp_id NOT IN (
    SELECT manager_id FROM employees WHERE manager_id IS NOT NULL
);

-- FIX 2 (Preferred!): NOT EXISTS -> 3 rows, NULL-safe by design
SELECT e.emp_id, e.emp_name FROM employees e
WHERE NOT EXISTS (
    SELECT 1 FROM employees s WHERE s.manager_id = e.emp_id
)
ORDER BY e.emp_id;`,
            output: `Query 1 (NOT IN, unguarded):   (0 rows)  <-- SILENT BUG!

Query 2 (NOT IN + IS NOT NULL):
103 | Meera
105 | Kabir
106 | Nisha   (3 rows)

Query 3 (NOT EXISTS):
103 | Meera
105 | Kabir
106 | Nisha   (3 rows)`
          },
          {
            title: "Semi-Join (IN / EXISTS = 3 rows) vs INNER JOIN (5 rows)",
            description: "Finding employees who placed ≥1 trade without duplicating Asha (101) or Vikram (104).",
            language: "sql",
            code: `-- IN (NULL in T6.emp_id does NOT hurt IN!) -> 3 rows
SELECT emp_id, emp_name FROM employees
WHERE emp_id IN (SELECT emp_id FROM trades);

-- EXISTS (short-circuits on first trade!) -> 3 rows
SELECT e.emp_id, e.emp_name FROM employees e
WHERE EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);

-- Compare: INNER JOIN emits 5 rows (Asha & Vikram appear TWICE!)
SELECT e.emp_id, e.emp_name FROM employees e
INNER JOIN trades t ON e.emp_id = t.emp_id;`,
            output: `IN / EXISTS (3 distinct employees):
101 Asha | 103 Meera | 104 Vikram

INNER JOIN (5 rows — duplicated 101 and 104!):
101 Asha | 101 Asha | 103 Meera | 104 Vikram | 104 Vikram`
          }
        ],
        prosCons: {
          advantages: [
            "**Zero Row Duplication**: Semi-joins (`IN`/`EXISTS`) never explode outer row counts on 1-to-many child tables.",
            "**`NOT EXISTS` Immunity**: Never suffers silent empty-result bugs from nullable foreign keys or outer keys.",
            "**Early Short-Circuiting**: `EXISTS` halts scanning immediately upon the first match."
          ],
          disadvantages: [
            "**`NOT IN` Landmine**: A single future `NULL` inserted into a previously clean column silently turns a working report into **0 rows** overnight!",
            "**No Right-Table Columns**: Semi-joins only test existence; you cannot project `t.symbol` or `t.price` from inside `IN`/`EXISTS`.",
            "**Multi-Column `IN` Dialect Limits**: Row-value `(a, b) IN (SELECT x, y ...)` works in PostgreSQL/Oracle/MySQL, but is unsupported in SQL Server."
          ],
          useCases: [
            "`NOT EXISTS`: Finding departments with zero staff (`40 Legal`), employees with zero trades (`102, 105, 106`), or non-managers (`103, 105, 106`).",
            "`IN`: Concise membership tests against small known constant sets (`WHERE dept_id IN (10, 30)`).",
            "`EXISTS`: Filtering a parent table based on huge indexed child tables (trade/audit logs) without duplicating rows."
          ]
        },
        examPoints: [
          "**`NOT IN` + any `NULL` → ZERO rows!** Always prove it via `TRUE AND UNKNOWN = UNKNOWN`.",
          "**`IN` + `NULL` still matches non-NULL values** because `TRUE OR UNKNOWN = TRUE` — though `NULL IN (101, NULL)` is `UNKNOWN`.",
          "**Always prefer `NOT EXISTS`** (or `LEFT JOIN ... WHERE r.pk IS NULL`) over `NOT IN` for subqueries on nullable columns.",
          "**`SELECT 1` inside `EXISTS`** does not evaluate expressions meaningfully — row existence alone drives the boolean result, and scanning **short-circuits** after the first match.",
          "**Semi-Join Row Count**: `employees` with trades via `IN`/`EXISTS` = **3 rows**; via `INNER JOIN` = **5 rows**.",
          "**Empty Subquery**: `x NOT IN (empty)` = `TRUE` (all outer rows returned); `x IN (empty)` = `FALSE` (0 rows)."
        ],
        quickRevision: [
          {
            id: "sqlr-ie-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `departments` (`10, 20, 30, 40`) and `employees` (`dept_id`: `10, 10, 20, 30, 30, NULL`), how many rows does `SELECT dept_name FROM departments WHERE dept_id NOT IN (SELECT dept_id FROM employees);` return?",
            options: [
              "1 row ('Legal')",
              "0 rows",
              "3 rows ('Surveillance', 'Enforcement', 'Market Data')",
              "4 rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `'Legal'` would be returned ONLY if the subquery added `WHERE dept_id IS NOT NULL`, or if `NOT EXISTS` were used!",
              "Correct: Nisha has `dept_id = NULL`, so `40 NOT IN (10, 20, 30, NULL)` evaluates to `TRUE AND TRUE AND TRUE AND UNKNOWN = UNKNOWN` — returning **0 rows**!",
              "Incorrect: Depts 10, 20, 30 explicitly match employees, so they evaluate to `FALSE`.",
              "Incorrect: `NOT IN` drops every row here due to `NULL`."
            ],
            answer: "0 rows",
            explanation: "A textbook SEBI exam killer: Nisha's `dept_id = NULL` poisons `NOT IN`, silently erasing even department `40 Legal`!"
          },
          {
            id: "sqlr-ie-q2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Evaluate the three expressions in SQL three-valued logic (3VL): (i) `101 IN (101, NULL)` (ii) `999 IN (101, NULL)` (iii) `NULL IN (101, NULL)`.",
            options: [
              "TRUE, FALSE, TRUE",
              "UNKNOWN, UNKNOWN, UNKNOWN",
              "TRUE, UNKNOWN, UNKNOWN",
              "TRUE, FALSE, UNKNOWN"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Comparing with `NULL` never yields `FALSE` or `TRUE` — `(ii)` is `FALSE OR UNKNOWN = UNKNOWN` and `(iii)` is `UNKNOWN OR UNKNOWN = UNKNOWN`.",
              "Incorrect: `(i)` short-circuits to `TRUE` because `TRUE OR UNKNOWN = TRUE`!",
              "Correct: (i) `101=101 OR 101=NULL` = `TRUE OR UNKNOWN` = **`TRUE`**; (ii) `FALSE OR UNKNOWN` = **`UNKNOWN`**; (iii) `UNKNOWN OR UNKNOWN` = **`UNKNOWN`**.",
              "Incorrect: `(ii)` is `UNKNOWN`, NOT `FALSE` (important if wrapped in `NOT (999 IN (101, NULL))`, which stays `UNKNOWN`!)."
            ],
            answer: "TRUE, UNKNOWN, UNKNOWN",
            explanation: "Knowing the exact 3VL truth tables (`TRUE OR UNKNOWN = TRUE`; `FALSE OR UNKNOWN = UNKNOWN`; `TRUE AND UNKNOWN = UNKNOWN`; `FALSE AND UNKNOWN = FALSE`) solves every `IN`/`NOT IN`/`NULL` MCQ effortlessly."
          },
          {
            id: "sqlr-ie-q3",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Compare **Query A**: `SELECT e.emp_id FROM employees e WHERE EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);` and **Query B**: `SELECT e.emp_id FROM employees e INNER JOIN trades t ON e.emp_id = t.emp_id;`. How many rows do they return?",
            options: [
              "Query A: 3 rows, Query B: 5 rows",
              "Query A: 5 rows, Query B: 5 rows",
              "Query A: 3 rows, Query B: 3 rows",
              "Query A: 6 rows, Query B: 5 rows"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `EXISTS` is a semi-join — emitting each matching employee (`101, 103, 104`) once (**3 rows**). `INNER JOIN` multiplies by trade count (`101`×2, `103`×1, `104`×2 = **5 rows**).",
              "Incorrect: `EXISTS` never duplicates outer rows.",
              "Incorrect: `INNER JOIN` emits 5 rows, not 3.",
              "Incorrect: `102, 105, 106` have no trades, so `EXISTS` excludes them."
            ],
            answer: "Query A: 3 rows, Query B: 5 rows",
            explanation: "Semi-joins (`IN`/`EXISTS`) answer *'has at least one match?'* returning 1 row per qualifying outer record, whereas `INNER JOIN` emits every matching pair."
          },
          {
            id: "sqlr-ie-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which rewrite correctly finds all employees with **zero trades** on our canonical schema (remember `T6.emp_id` is `NULL`!)?",
            options: [
              "SELECT emp_name FROM employees WHERE emp_id NOT IN (SELECT emp_id FROM trades);",
              "SELECT e.emp_name FROM employees e WHERE NOT EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);",
              "SELECT e.emp_name FROM employees e INNER JOIN trades t ON e.emp_id <> t.emp_id;",
              "SELECT e.emp_name FROM employees e WHERE e.emp_id IN (SELECT emp_id FROM trades WHERE emp_id IS NULL);"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `T6.emp_id = NULL` causes `NOT IN` to return **0 rows** instead of `Rohan, Kabir, Nisha`!",
              "Correct: `NOT EXISTS` is completely `NULL`-safe and returns exactly the 3 employees without trades (`Rohan, Kabir, Nisha`).",
              "Incorrect: `e.emp_id <> t.emp_id` matches *every* employee against other employees' trades — returning ~25 duplicated rows!",
              "Incorrect: `e.emp_id IN (NULL)` evaluates to `UNKNOWN`, returning 0 rows."
            ],
            answer: "SELECT e.emp_name FROM employees e WHERE NOT EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id);",
            explanation: "Use `NOT EXISTS` (or `LEFT JOIN ... WHERE t.trade_id IS NULL`, or `NOT IN` with explicit `WHERE emp_id IS NOT NULL`) for every anti-join query."
          },
          {
            id: "sqlr-ie-q5",
            type: "Scenario",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `SELECT emp_name FROM employees WHERE emp_id NOT IN (SELECT emp_id FROM trades WHERE status = 'HALTED');` return when **0 trades** have status `'HALTED'`?",
            options: [
              "0 rows",
              "All 6 employees",
              "Only employees with NULL bonus",
              "Runtime error: empty subquery"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Only `IN (empty)` returns 0 rows; `NOT IN (empty)` has zero conditions to violate!",
              "Correct: An empty subquery produces zero `<>` checks (not even a `NULL`!), so `NOT IN (empty)` is vacuously **`TRUE`**, returning all **6 employees**!",
              "Incorrect: `bonus` is unrelated to this `WHERE` clause.",
              "Incorrect: Empty subqueries are completely valid in SQL."
            ],
            answer: "All 6 employees",
            explanation: "Distinguish the two cases sharply: `NOT IN (subquery with NULL)` → **0 rows**; `NOT IN (empty subquery)` → **ALL outer rows**!"
          },
          {
            id: "sqlr-ie-q6",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Replacing `EXISTS (SELECT * FROM trades t WHERE t.emp_id = e.emp_id)` with `EXISTS (SELECT 1 FROM trades t WHERE t.emp_id = e.emp_id)` makes modern PostgreSQL/Oracle/SQL Server queries dramatically faster.\nReason (R): `EXISTS` tests only whether at least one row exists and short-circuits on the first matching row without projecting column values.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: A is false! Modern query optimizers completely ignore the `SELECT` list inside `EXISTS`, generating the exact same plan for `SELECT *` and `SELECT 1`.",
              "Incorrect: A is false (it is a widespread SQL myth!).",
              "Incorrect: R is completely true — that exact fact is why `SELECT *` is NOT slower than `SELECT 1`!",
              "Correct: R is true (`EXISTS` checks row existence only and short-circuits immediately), which actually *disproves* A — modern optimizers ignore the projection list inside `EXISTS`, so `SELECT 1` and `SELECT *` have identical performance!"
            ],
            answer: "A is false, but R is true",
            explanation: "Writing `SELECT 1` inside `EXISTS` is clean convention, NOT a performance hack in modern RDBMS optimizers — because `EXISTS` evaluates pure row existence."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 9. Nested Queries
      // ------------------------------------------------------------------------
      {
        id: "sqlr-nested-queries",
        title: "Nested Queries",
        difficulty: "Advanced",
        estimatedReadMins: 13,
        subtopic: "Subqueries, ANY/ALL & Nth Highest",
        phaseAlignment: "Phase I",
        syllabusTags: ["SQL", "Nested Queries", "Correlated Subquery", "ANY", "ALL", "Nth Highest Salary", "SEBI Phase I"],
        definition:
          "A **nested query (subquery)** is a `SELECT` statement embedded inside another SQL statement (`SELECT`, `FROM`, `WHERE`, `HAVING`, `INSERT`, `UPDATE`, `DELETE`). Subqueries are classified by **return shape** (*scalar, single-column, row, table/derived table*) and by **execution dependency** (*independent/non-correlated* vs *correlated*).",
        whyItExists:
          "Many business and regulatory rules require **multi-stage comparisons** that a single flat `WHERE` cannot express directly — e.g., *employees earning above the company average*, *employees earning above their own department's average*, *salaries greater than ALL salaries in Surveillance*, or the classic *2nd / Nth highest distinct salary*.",
        howItWorks:
          "1. **Classification by Return Shape**:\n   - **Scalar Subquery (`1 × 1`)**: Returns at most **1 row and 1 column**. Allowed anywhere an expression fits (`SELECT`, `WHERE salary > (SELECT AVG(salary) ...)`). **Runtime Error** if it returns **> 1 row**! Returns `NULL` if it returns **0 rows**.\n   - **Single-Column Subquery (`n × 1`)**: Used with `IN`, `NOT IN`, `ANY`/`SOME`, `ALL`.\n   - **Row Subquery (`1 × m`)**: Tuple comparison, e.g., `WHERE (dept_id, salary) = (SELECT dept_id, MAX(salary) FROM employees WHERE dept_id = 10 GROUP BY dept_id)`.\n   - **Table Subquery / Derived Table (`n × m`)**: Placed in `FROM (...) AS sub` — **table alias is mandatory** in ANSI SQL/PostgreSQL/MySQL (optional in Oracle)!\n\n2. **Independent (Non-Correlated) vs Correlated Subqueries**:\n   - **Independent**: Does **not** reference outer table columns. Executes **once bottom-up**; result feeds outer query (`O(|Inner| + |Outer|)`).\n   - **Correlated**: References an outer table alias (e.g., `e2.dept_id = e1.dept_id`). Cannot run standalone! Logically executes **once per outer row** (`O(|Outer| × |Inner|)` naïve nested-loop cost — though smart optimizers **decorrelate** many correlated subqueries into Hash Joins!).\n\n3. **Quantified Operators: `ANY` (`SOME`) and `ALL` (HUGE EXAM HOTSPOT!)**:\n   - `SOME` is an exact ANSI synonym for `ANY`.\n   - Equivalences (assuming non-NULL, non-empty inner set):\n     - **`= ANY`** ≡ **`IN`** | **`<> ALL`** ≡ **`NOT IN`** *(also suffers the `NULL` empty-result trap!!)*\n     - **`> ANY`** ≡ **`> MIN(...)`** | **`> ALL`** ≡ **`> MAX(...)`**\n     - **`< ANY`** ≡ **`< MAX(...)`** | **`< ALL`** ≡ **`< MIN(...)`**\n   - **Empty Inner Set Trap**: **`x op ANY (empty)` is ALWAYS `FALSE`** (0 rows returned); **`x op ALL (empty)` is vacuously `TRUE`** (ALL outer rows returned!).\n   - **`NULL` Trap with `ALL`**: If the inner set contains even one `NULL`, `x > ALL (100, NULL)` evaluates `x > 100 AND UNKNOWN` → **`UNKNOWN`** (returns 0 rows!).\n\n4. **Classic 2nd / Nth Highest Salary — 4 Patterns Compared**:\n   - *Pattern 1 (2nd only)*: `SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);` → `90000` (distinct!).\n   - *Pattern 2 (Correlated, ANY N, handles ties!)*: `SELECT DISTINCT e1.salary FROM employees e1 WHERE N - 1 = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary);` (For `N = 2`, finds `90000`; for `N = 3`, finds `75000`!).\n   - *Pattern 3 (`LIMIT 1 OFFSET N-1` — **TIE TRAP!**)*: Sorted DESC = `110k, 90k, 90k, 75k, 75k, 50k`. Without `DISTINCT`, **`OFFSET 2` (3rd highest) returns `90000` (WRONG!)** instead of `75000`! Always use `SELECT DISTINCT salary ... ORDER BY salary DESC LIMIT 1 OFFSET N-1`.\n   - *Pattern 4 (Modern Best Practice — Window Functions)*: **`DENSE_RANK() OVER (ORDER BY salary DESC)`** = `N` handles ties cleanly (`110k→1, 90k→2, 75k→3, 50k→4`). Contrast with **`RANK()`** (`110k→1, 90k→2, 90k→2, 75k→4` — skips rank 3, so `RANK() = 3` returns **0 rows**!) and **`ROW_NUMBER()`** (arbitrary tie-breaking!).\n\n5. **Rewriting Correlated Subqueries into JOINs / CTEs (Decorrelation)**:\n   - Replace per-row inner `AVG` with a **single-pass CTE** (`WITH dept_avg AS (SELECT dept_id, AVG(salary) AS avg_sal FROM employees GROUP BY dept_id) SELECT ... JOIN dept_avg ...`) — drops complexity from naïve `O(N × M)` to **`O(N + M)`** and improves readability!",
        keyDetails: [
          "**Scalar Subquery Cardinality**: Must return **≤ 1 row** — 0 rows yields **`NULL`**, while **≥ 2 rows raises a runtime error**!",
          "**Derived Table Alias Mandatory**: `SELECT * FROM (SELECT emp_id FROM employees);` fails in PostgreSQL/MySQL/SQL Server — add `) AS sub;`.",
          "**`<> ALL` ≡ `NOT IN`**: Both return **0 rows** if the inner query emits even a single `NULL`!",
          "**`ANY` vs `ALL` on Empty Set**: `x > ANY (empty)` → **`FALSE`** (0 rows); `x > ALL (empty)` → vacuously **`TRUE`** (ALL outer rows!).",
          "**`OFFSET N-1` Tie Trap**: Without `DISTINCT`, `ORDER BY salary DESC LIMIT 1 OFFSET 2` returns **`90000`** instead of **`75000`** on `employees`!",
          "**`DENSE_RANK` vs `RANK`**: On `[110k, 90k, 90k, 75k]`, `DENSE_RANK() = 3` → `75000`; `RANK() = 3` → **0 rows** (rank jumps `2 → 4`)!",
          "**Correlated `N` Executions**: Cannot run standalone; naïve cost is `O(|Outer| × |Inner|)` — prefer CTE + `JOIN` decorrelation when scanning large tables."
        ],
        workedExample: {
          title: "Correlated Nth-Highest Salary Trace (N = 2 & N = 3) on employees",
          scenario:
            "Run `SELECT DISTINCT e1.salary FROM employees e1 WHERE (N - 1) = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary);` against `[110000, 90000, 90000, 75000, 75000, 50000]`.",
          expectedOutcome:
            "For each outer distinct salary `e1.salary`, count strictly greater **distinct** salaries:\n• `110000`: `{}` → count = **`0`** (1st highest: `N = 1`).\n• `90000`: `{110000}` → count = **`1`** (**2nd highest: `N = 2`**!).\n• `75000`: `{110000, 90000}` → count = **`2`** (**3rd highest: `N = 3`**!).\n• `50000`: `{110000, 90000, 75000}` → count = **`3`** (4th highest: `N = 4`).\nThus `N = 2` returns **`90000`**; `N = 3` returns **`75000`** (even with duplicate ties!)."
        },
        visual: {
          title: "Tracing Correlated Nth-Highest Distinct Salary (N = 2)",
          caption: "Inner COUNT(DISTINCT e2.salary) counts how many unique salaries strictly beat each outer row's salary.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Outer Scan: employees e1 (6 rows, correlated inner count)",
            beforeHeaders: ["emp_id", "emp_name", "e1.salary", "Distinct Salaries > e1.salary", "count_greater"],
            beforeRows: [
              ["104", "Vikram", "110000", "(none)", "0 (1st highest)"],
              ["101", "Asha", "90000", "{110000}", "1 (MATCH N-1=1!)"],
              ["103", "Meera", "90000", "{110000}", "1 (MATCH N-1=1!)"],
              ["102", "Rohan", "75000", "{110000, 90000}", "2 (3rd highest)"],
              ["105", "Kabir", "75000", "{110000, 90000}", "2 (3rd highest)"],
              ["106", "Nisha", "50000", "{110000, 90000, 75000}", "3 (4th highest)"]
            ],
            afterTitle: "Result After WHERE count = 1 + DISTINCT",
            afterTables: [
              {
                name: "N = 2 (2nd Highest Distinct Salary)",
                headers: ["salary"],
                rows: [["90000"]]
              },
              {
                name: "N = 3 (Change 1 -> 2)",
                headers: ["salary"],
                rows: [["75000"]]
              }
            ]
          },
          components: [
            { label: "COUNT(DISTINCT ...)", desc: "Prevents duplicate `90000` rows from skewing Rohan/Kabir's count from `2` to `3`." },
            { label: "Outer DISTINCT", desc: "Asha and Meera both satisfy `count = 1`; outer `DISTINCT` returns one clean `90000`." }
          ],
          walkthroughSteps: [
            "Pick an outer row `e1` from `employees` (e.g., Asha `90000`).",
            "Run inner query counting distinct `e2.salary` strictly greater than `90000` → `{110000}` → count `1`.",
            "Keep rows where `count = N - 1` (`1` for 2nd highest → Asha & Meera).",
            "Deduplicate with outer `DISTINCT` → outputs `90000` cleanly!"
          ]
        },
        extraVisuals: [
          {
            title: "Independent vs Correlated vs Decorrelated CTE/JOIN Execution",
            caption: "Shows why naïve correlated subqueries cost O(N × M) while CTE/JOIN decorrelation runs in O(N + M).",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "nq1",
                  title: "Independent Subquery",
                  subtitle: "Bottom-up · Runs ONCE",
                  items: ["No outer alias ref", "1 inner scan → feed outer", "Cost: O(N + M)"],
                  tone: "success"
                },
                {
                  id: "nq2",
                  title: "Correlated Subquery",
                  subtitle: "Top-down · Per Outer Row",
                  items: ["Refs outer alias (e1)", "Naïve: N inner scans", "Naïve Cost: O(N × M)"],
                  tone: "warn"
                },
                {
                  id: "nq3",
                  title: "Decorrelated CTE / JOIN",
                  subtitle: "Single-Pass Hash Join",
                  items: ["Pre-aggregate once", "Join on dept_id", "Cost: O(N + M)"],
                  tone: "accent"
                }
              ],
              links: [
                { from: "nq2", to: "nq3", label: "rewrite / optimize" }
              ]
            },
            components: [
              { label: "Decorrelation", desc: "Rewriting a correlated `AVG(salary)` subquery into a `GROUP BY` CTE + `INNER JOIN` collapses nested scans into one aggregation + hash join." },
              { label: "Note on NULL Dept", desc: "Both correlated `e2.dept_id = e1.dept_id` and `INNER JOIN` exclude Nisha (`dept_id = NULL`) — exact semantic match!" }
            ],
            walkthroughSteps: [
              "Identify whether the inner query references an outer table alias.",
              "If NOT → independent (evaluates once before outer query).",
              "If YES → correlated (conceptually loops once per outer row: `6 × 6 = 36` pairs here).",
              "Rewrite large correlated aggregates using a `WITH` CTE + `JOIN` for predictable `O(N + M)` speed."
            ]
          }
        ],
        comparisonTable: {
          title: "Quantified Operators (ANY / ALL) & Nth-Highest Salary Methods",
          headers: ["Operator / Method", "Equivalent To", "With NULL in Inner Set", "Empty Inner Set / Tie Behavior"],
          rows: [
            ["= ANY (subq)", "IN (subq)", "Matches non-NULLs normally", "Empty → FALSE (0 rows)"],
            ["<> ALL (subq)", "NOT IN (subq)", "0 rows (UNKNOWN trap!)", "Empty → TRUE (ALL outer rows!)"],
            ["> ANY (subq)", "> MIN(subq)", "Matches if > any non-NULL", "Empty → FALSE (0 rows)"],
            ["> ALL (subq)", "> MAX(subq)", "0 rows (UNKNOWN trap!)", "Empty → TRUE (ALL outer rows!)"],
            ["< ANY (subq)", "< MAX(subq)", "Matches if < any non-NULL", "Empty → FALSE (0 rows)"],
            ["< ALL (subq)", "< MIN(subq)", "0 rows (UNKNOWN trap!)", "Empty → TRUE (ALL outer rows!)"],
            ["MAX < (SELECT MAX)", "2nd highest only", "Ignores NULLs cleanly", "Handles ties; N=2 only"],
            ["LIMIT 1 OFFSET N-1", "No DISTINCT = BUG!", "Use NULLS LAST on DESC!", "Fails ties unless DISTINCT!"],
            ["DENSE_RANK() = N", "Modern standard", "Handles ties (1,2,2,3)", "RANK() skips 3 (0 rows!)"]
          ]
        },
        examples: [
          {
            title: "Scalar, ANY vs ALL, & Correlated Above-Dept-Avg (plus CTE Rewrite)",
            description: "Demonstrates independent scalar, > ANY vs > ALL on dept 30, and correlated vs CTE rewrite.",
            language: "sql",
            code: `-- A) Scalar subquery: employees earning above company avg (81666.67) -> 3 rows
SELECT emp_name, salary FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- B) > ANY vs > ALL against dept 30 salaries (110000, 75000)
SELECT emp_name, salary FROM employees
WHERE salary > ANY (SELECT salary FROM employees WHERE dept_id = 30); -- > 75000: 3 rows
SELECT emp_name, salary FROM employees
WHERE salary > ALL (SELECT salary FROM employees WHERE dept_id = 30); -- > 110000: 0 rows

-- C) Correlated: employees earning strictly above OWN dept avg -> 2 rows (Asha, Vikram)
SELECT e1.emp_name, e1.dept_id, e1.salary FROM employees e1
WHERE e1.salary > (
    SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e1.dept_id
);

-- D) Clean CTE + JOIN rewrite of (C) — single-pass dept averages!
WITH dept_avg AS (
    SELECT dept_id, AVG(salary) AS avg_sal
    FROM employees
    GROUP BY dept_id
)
SELECT e.emp_name, e.dept_id, e.salary
FROM employees e
INNER JOIN dept_avg d ON e.dept_id = d.dept_id
WHERE e.salary > d.avg_sal;`,
            output: `A) Above overall avg 81666.67 (3 rows): Asha (90000), Meera (90000), Vikram (110000)
B1) > ANY (dept 30 = {75000, 110000}): Asha (90000), Meera (90000), Vikram (110000) [3 rows]
B2) > ALL (dept 30 = {75000, 110000}): (0 rows — nobody beats 110000!)
C & D) Above own dept avg (2 rows):
  Asha   | 10 | 90000  (dept 10 avg = 82500)
  Vikram | 30 | 110000 (dept 30 avg = 92500)
  (Meera 90k = avg 90k excluded; Nisha dept_id=NULL excluded!)`
          },
          {
            title: "4 Ways to Find 3rd Highest Salary (Exposing the OFFSET & RANK Traps!)",
            description: "Sorted salaries DESC: 110000, 90000, 90000, 75000, 75000, 50000.",
            language: "sql",
            code: `-- 1) WRONG without DISTINCT! Returns 90000 (row #3 in raw list!)
SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2;

-- 2) CORRECT with DISTINCT -> 75000
SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2;

-- 3) CORRECT portable correlated subquery (N=3 -> N-1 = 2) -> 75000
SELECT DISTINCT e1.salary FROM employees e1
WHERE 2 = (
    SELECT COUNT(DISTINCT e2.salary) FROM employees e2
    WHERE e2.salary > e1.salary
);

-- 4) CORRECT modern window function (DENSE_RANK vs RANK trap!)
WITH ranked AS (
    SELECT emp_name, salary,
           DENSE_RANK() OVER (ORDER BY salary DESC) AS drk,
           RANK()       OVER (ORDER BY salary DESC) AS rk
    FROM employees
)
SELECT emp_name, salary FROM ranked WHERE drk = 3;  -- rk = 3 gives 0 rows!`,
            output: `Query 1 (OFFSET 2, no DISTINCT): 90000   <-- WRONG (tie trap!)
Query 2 (DISTINCT + OFFSET 2):   75000   <-- CORRECT
Query 3 (Correlated COUNT=2):    75000   <-- CORRECT (ANSI portable!)
Query 4 (DENSE_RANK() = 3):      Rohan 75000 | Kabir 75000  <-- CORRECT!
        (Note: RANK() = 3 yields 0 rows because ranks are 1, 2, 2, 4, 4, 6!)`
          }
        ],
        prosCons: {
          advantages: [
            "**Expressive Decomposition**: Breaks complex multi-stage conditions (avg-of-dept, Nth-highest, tuple match) into readable logical steps.",
            "**Exact Scalar Integration**: Lets you embed single KPIs (`AVG`, `MAX`) directly inside `WHERE` or `SELECT` projections.",
            "**Window/CTE Synergy**: Derived tables and CTEs organize multi-step regulatory SQL pipelines cleanly."
          ],
          disadvantages: [
            "**Scalar Runtime Crash**: A subquery returning >1 row in a scalar position immediately aborts execution.",
            "**Naïve `O(N × M)` Cost**: Unoptimized correlated subqueries degrade catastrophically on million-row tables.",
            "**`ALL`/`<> ALL` `NULL` Trap**: Identical empty-result trap as `NOT IN` when inner query contains `NULL`."
          ],
          useCases: [
            "Finding rows exceeding global or group-level benchmarks (above-company / above-dept average).",
            "Classical Nth-highest / top-K-per-group interview and exam queries.",
            "Two-stage aggregations (`MAX` of department `AVG` salaries) via derived tables/CTEs."
          ]
        },
        examPoints: [
          "**`> ANY` ≡ `> MIN`**, **`> ALL` ≡ `> MAX`**, **`< ANY` ≡ `< MAX`**, **`< ALL` ≡ `< MIN`**, **`= ANY` ≡ `IN`**, **`<> ALL` ≡ `NOT IN`**.",
          "**Empty Inner Set**: `ANY` → always **`FALSE`** (0 rows); `ALL` → vacuously **`TRUE`** (all outer rows!).",
          "**Scalar Subquery**: 0 rows → **`NULL`**; ≥2 rows → **runtime error**!",
          "**Derived Table (`FROM (...) AS sub`)**: Alias is **mandatory** in ANSI SQL/PostgreSQL/MySQL/SQL Server.",
          "**Nth Highest Distinct Salary Formula**: `WHERE (N - 1) = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary)` (handles ties!).",
          "**`DENSE_RANK()` vs `RANK()` vs `LIMIT/OFFSET`**: On `[110k, 90k, 90k, 75k]`, 3rd highest is `75000` with `DENSE_RANK() = 3` and `DISTINCT ... OFFSET 2` — whereas `RANK() = 3` returns **0 rows** and raw `OFFSET 2` wrongly returns **`90000`**!"
        ],
        quickRevision: [
          {
            id: "sqlr-nq-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `SELECT DISTINCT e1.salary FROM employees e1 WHERE 2 = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary);` return on `employees` salaries `[110000, 90000, 90000, 75000, 75000, 50000]`?",
            options: [
              "90000",
              "75000",
              "50000",
              "0 rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `90000` has only **1** distinct salary strictly greater (`{110000}`), so it matches `= 1` (2nd highest), not `= 2`.",
              "Correct: For `e1.salary = 75000`, the distinct salaries strictly greater are `{110000, 90000}` → count is **`2`**! Hence `N - 1 = 2` returns the **3rd highest distinct salary = `75000`**.",
              "Incorrect: `50000` has **3** distinct salaries strictly greater (`{110000, 90000, 75000}`).",
              "Incorrect: Because `COUNT(DISTINCT ...)` collapses ties, `75000` matches `= 2` cleanly."
            ],
            answer: "75000",
            explanation: "Memorize: `WHERE (N - 1) = (SELECT COUNT(DISTINCT e2.salary) ... WHERE e2.salary > e1.salary)` returns the exact **Nth highest distinct salary** (`2 → N = 3 → 75000`)."
          },
          {
            id: "sqlr-nq-q2",
            type: "Code-Tracing",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Evaluate both queries on `employees` (6 rows) given dept `40` (`Legal`) has **0 employees**:\n(A) `WHERE salary > ANY (SELECT salary FROM employees WHERE dept_id = 40)`\n(B) `WHERE salary > ALL (SELECT salary FROM employees WHERE dept_id = 40)`",
            options: [
              "A: 0 rows, B: 0 rows",
              "A: 0 rows, B: 6 rows (vacuously TRUE)",
              "A: 6 rows, B: 0 rows",
              "Both raise an empty-set runtime error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `ALL` over an empty set is **vacuously TRUE**, NOT FALSE!",
              "Correct: No element exists to satisfy `ANY` → `FALSE` (**0 rows**). No counterexample exists to violate `ALL` → vacuously **`TRUE`** (**all 6 rows**)! *(Same reason `x NOT IN (empty)` returns all rows!)*",
              "Incorrect: Reverses `ANY` and `ALL`.",
              "Incorrect: Empty subqueries never raise runtime errors in SQL."
            ],
            answer: "A: 0 rows, B: 6 rows (vacuously TRUE)",
            explanation: "First-order logic translates directly into SQL: `∃` (`ANY`) over ∅ is `FALSE`; `∀` (`ALL`) over ∅ is vacuously `TRUE`!"
          },
          {
            id: "sqlr-nq-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of quantified operator equivalences is **100% CORRECT** (including the `NULL` trap for `<> ALL`)?",
            options: [
              "`> ANY` ≡ `> MAX` and `= ANY` ≡ `NOT IN`",
              "`> ANY` ≡ `> MIN`, `> ALL` ≡ `> MAX`, `= ANY` ≡ `IN`, and `<> ALL` ≡ `NOT IN`",
              "`< ANY` ≡ `< MIN` and `< ALL` ≡ `< MAX`",
              "`<> ALL` is NULL-safe, unlike `NOT IN`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `> ANY` needs to beat only the *smallest* element (`> MIN`), and `= ANY` is `IN` (not `NOT IN`).",
              "Correct: Beating at least one value = beating the `MIN`; beating every value = beating the `MAX`; `= ANY` matches `IN`; `<> ALL` expands to `AND <>`, making it identical to `NOT IN` (and equally vulnerable to `NULL`!).",
              "Incorrect: Reverses `< ANY` (`< MAX`) and `< ALL` (`< MIN`).",
              "Incorrect: `<> ALL` suffers the exact same `TRUE AND UNKNOWN = UNKNOWN` empty-result trap as `NOT IN`!"
            ],
            answer: "`> ANY` ≡ `> MIN`, `> ALL` ≡ `> MAX`, `= ANY` ≡ `IN`, and `<> ALL` ≡ `NOT IN`",
            explanation: "A single `NULL` in the inner result destroys both `> ALL` and `<> ALL` just as it destroys `NOT IN`!"
          },
          {
            id: "sqlr-nq-q4",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On `employees` salaries DESC `[110000, 90000, 90000, 75000, 75000, 50000]`, what do (i) `SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2;` (no `DISTINCT`) and (ii) `RANK() = 3` return when attempting to find the **3rd highest salary**?",
            options: [
              "(i) 75000, (ii) 75000",
              "(i) 90000, (ii) 0 rows",
              "(i) 90000, (ii) 75000",
              "(i) 75000, (ii) 0 rows"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Both queries fail due to the tied `90000` pair!",
              "Correct: (i) Skipping 2 raw rows (`110000, 90000`) lands on the second **`90000`**! (ii) `RANK()` assigns `1, 2, 2, 4, 4, 6` — skipping rank `3` entirely, so `RANK() = 3` returns **0 rows**! Use `DISTINCT ... OFFSET 2` or `DENSE_RANK() = 3` to get `75000`.",
              "Incorrect: `RANK()` skips rank `3` after a tie at rank `2`.",
              "Incorrect: Without `DISTINCT`, raw `OFFSET 2` yields `90000`, not `75000`."
            ],
            answer: "(i) 90000, (ii) 0 rows",
            explanation: "A classic interview & exam double-trap: duplicate salaries silently break both naive `LIMIT/OFFSET` and `RANK()`!"
          },
          {
            id: "sqlr-nq-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What goes wrong in **BOTH** queries below in PostgreSQL / MySQL?",
            codeSnippet: {
              language: "sql",
              code: "-- Query 1\nSELECT emp_name FROM employees\nWHERE salary = (SELECT salary FROM employees WHERE dept_id = 10);\n\n-- Query 2\nSELECT * FROM (SELECT emp_id, salary FROM employees WHERE salary > 80000);"
            },
            options: [
              "Query 1 succeeds (returns 2 rows); Query 2 succeeds",
              "Query 1 throws a runtime error (scalar subquery returns 2 rows: 90000 and 75000 for `=`); Query 2 throws a syntax error (missing derived-table alias)",
              "Query 1 returns NULL; Query 2 returns 0 rows",
              "Both fail because `WHERE` cannot be used inside subqueries"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Equality `=` expects a scalar (≤ 1 row), and derived tables in `FROM` require aliases in PostgreSQL/MySQL/SQL Server.",
              "Correct: Dept `10` has 2 employees (`90000, 75000`), so `=` crashes with *'more than one row returned by a subquery used as an expression'* (fix: use `IN`). Query 2 fails because `FROM (...)` requires an alias like `AS sub`!",
              "Incorrect: Scalar subqueries return `NULL` only when they yield **0** rows, not 2.",
              "Incorrect: `WHERE` is completely valid inside subqueries."
            ],
            answer: "Query 1 throws a runtime error (scalar subquery returns 2 rows: 90000 and 75000 for `=`); Query 2 throws a syntax error (missing derived-table alias)",
            explanation: "Two of the most frequent subquery debugging errors: using `=` instead of `IN` when an inner query returns multiple rows, and forgetting the mandatory alias on a derived table in `FROM`."
          },
          {
            id: "sqlr-nq-q6",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Outer table `employees` has **1,000 rows** and inner table `employees` has **1,000 rows**. In a **naïve (non-decorrelated)** execution of a correlated subquery finding employees earning above their own department average, roughly how many inner row inspections occur compared to an **independent** scalar subquery (e.g., overall average)?",
            options: [
              "Correlated: ~1,000; Independent: ~1,000",
              "Correlated: ~1,000,000 (`N × M`); Independent: ~2,000 (`N + M`)",
              "Correlated: ~2,000; Independent: ~1,000,000",
              "Both execute ~10,000 (`N log M`) inspections"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Naïve correlated execution re-scans the inner table for each of the 1,000 outer rows.",
              "Correct: Independent runs once (`1,000` inner + `1,000` outer = `2,000`, `O(N + M)`). Naïve correlated loops per outer row (`1,000 × 1,000 = 1,000,000`, `O(N × M)`) — which is why rewriting to a `GROUP BY` CTE + Hash `JOIN` (or relying on optimizer decorrelation + index on `dept_id`) is vital!",
              "Incorrect: Swaps independent and correlated complexities.",
              "Incorrect: Neither is `N log M` without a sorted/indexed structure."
            ],
            answer: "Correlated: ~1,000,000 (`N × M`); Independent: ~2,000 (`N + M`)",
            explanation: "Because a correlated subquery depends on the current outer row, naïve nested execution multiplies `|Outer| × |Inner|`, making CTE/`JOIN` decorrelation and proper indexing essential at scale."
          }
        ]
      }
    ]
  }
];
