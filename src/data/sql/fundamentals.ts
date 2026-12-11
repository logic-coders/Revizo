import { Category } from "@/types";

export const sqlFundamentalsCategory: Category = {
  id: "sql-fundamentals",
  title: "SQL Fundamentals & Core Execution",
  icon: "📖",
  subTopics: [
    {
      id: "sql-execution-order",
      title: "Logical Query Processing Order",
      questions: [
        {
          id: "sql-exec-order",
          question: "What is the logical order of execution of a SQL query?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "Although you write `SELECT` first, SQL logically processes a query in this order: `FROM` & `JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` (and window functions) -> `DISTINCT` -> `ORDER BY` -> `LIMIT/OFFSET`.",
            mentalModel:
              "Think of a SQL query like an assembly line in a warehouse. You first pull raw items from the shelves (`FROM`/`JOIN`), toss out damaged ones (`WHERE`), pack the rest into boxes (`GROUP BY`), remove underfilled boxes (`HAVING`), print labels (`SELECT`), remove duplicate labels (`DISTINCT`), sort the boxes (`ORDER BY`), and ship only the top few (`LIMIT`).",
            whatItIs:
              "SQL is a declarative language: you describe *what* result you want, and the database follows a fixed logical order of phases so every clause sees a well-defined dataset.\n\n**Step-by-Step Pipeline:**\n1. **FROM & JOIN:** Load the base tables and combine matching rows into one working set.\n2. **WHERE:** Filter out individual rows that do not match the condition.\n3. **GROUP BY:** Collapse rows with the same grouping keys into summary buckets.\n4. **HAVING:** Filter out entire buckets based on aggregate values like `COUNT(*)` or `SUM(salary)`.\n5. **SELECT & Window Functions:** Compute column expressions, window functions (`OVER()`), and column aliases.\n6. **DISTINCT:** Remove duplicate output rows.\n7. **ORDER BY:** Sort the final rows (aliases created in step 5 are now visible).\n8. **LIMIT / OFFSET:** Slice and return the requested page of rows.\n\n**Concrete Example (`employees` with 4 rows):**\n• Rows: `(Eng, 90k)`, `(Eng, 110k)`, `(HR, 60k)`, `(Sales, 40k, INACTIVE)`\n• `WHERE status = 'ACTIVE'` drops `(Sales, 40k)` first.\n• `GROUP BY dept` creates 2 buckets: `Eng` (avg `100k`) and `HR` (avg `60k`).\n• `HAVING COUNT(*) >= 2` drops `HR`, leaving only `Eng`.\n• Only at step 5 does `SELECT AVG(salary) AS avg_sal` create the alias `avg_sal`—which is why `WHERE avg_sal > 50000` throws an error, while `ORDER BY avg_sal DESC` works.",
            whyItExists:
              "Knowing the execution order explains why you cannot filter on a `SELECT` alias inside `WHERE` or put aggregate functions like `SUM()` in `WHERE`. Without this mental pipeline, developers write invalid queries or accidentally put row filters in `HAVING`, forcing the database to group millions of rows before discarding them.",
            internalWorking:
              "1. **Logical vs Physical Plan:** The logical order defines *correctness* (which aliases and aggregates exist at each step), not the exact physical sequence on disk.\n2. **Cost-Based Optimizer (CBO):** Parsers convert your SQL into an AST, and the planner rewrites it into a physical tree of scans, hash joins, and sorts.\n3. **Predicate Pushdown:** Even though `WHERE` logically runs after `JOIN`, the optimizer pushes single-table `WHERE` filters *below* the `JOIN` into B-Tree index scans to shrink intermediate memory usage early.",
            comparisonTable: {
              title: "SQL Written Syntax Order vs Logical Execution Pipeline",
              headers: ["Phase #", "Clause", "Purpose in Pipeline", "Why Aliases Are / Aren't Accessible"],
              rows: [
                ["1", "FROM & JOIN", "Identifies source tables, performs cross/outer/inner joins, and applies ON conditions", "Base tables and table aliases are established here."],
                ["2", "WHERE", "Filters individual rows based on boolean predicates before any grouping occurs", "Cannot use SELECT column aliases; aggregate functions (SUM, COUNT) are invalid here."],
                ["3", "GROUP BY", "Collapses rows sharing identical group keys into single aggregate buckets", "Column aliases from SELECT still not available; groups base or derived columns."],
                ["4", "HAVING", "Filters aggregate buckets produced by GROUP BY based on group conditions", "Can evaluate aggregate functions (e.g., HAVING COUNT(*) > 5); cannot reference SELECT aliases."],
                ["5", "SELECT", "Computes expressions, projects columns, evaluates window functions and scalar subqueries", "Column aliases are declared and evaluated at this stage."],
                ["6", "DISTINCT", "Eliminates duplicate rows from the projected result set", "Operates on the computed tuple produced by the SELECT phase."],
                ["7", "ORDER BY", "Sorts the output rows in ascending (ASC) or descending (DESC) sequence", "Can use SELECT column aliases, position numbers, or unprojected columns."],
                ["8", "LIMIT / OFFSET", "Discards preceding OFFSET rows and returns at most LIMIT rows to caller", "Final result cursor slice; evaluated last after complete sort order."]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Why this FAILS:\n-- SELECT department_id, AVG(salary) AS avg_sal\n-- FROM employees\n-- WHERE avg_sal > 50000        -- ERROR: column \"avg_sal\" does not exist (WHERE runs before SELECT!)\n-- GROUP BY department_id;\n\n-- Correct Logical Pipeline Implementation:\nSELECT \n    department_id,\n    COUNT(employee_id) AS total_employees,\n    ROUND(AVG(salary), 2) AS avg_salary\nFROM employees\nWHERE status = 'ACTIVE'                -- 1 & 2: Filter active rows first\nGROUP BY department_id                 -- 3: Group by department\nHAVING COUNT(employee_id) >= 5         -- 4: Filter departments with >= 5 active staff\nORDER BY avg_salary DESC               -- 5 & 7: Aliases ARE allowed in ORDER BY!\nLIMIT 3;                               -- 8: Return only top 3 highest paying depts",
              explanation:
                "Notice how `WHERE status = 'ACTIVE'` trims rows before `GROUP BY`, `HAVING` filters the grouped departments, and `ORDER BY avg_salary DESC` safely reuses the alias created in `SELECT`."
            },
            tradeoffs:
              "• **Advantage:** Declarative separation lets the optimizer reorder joins and push filters into indexes automatically.\n• **Limitation:** Wrapping expressions in `SELECT` aliases forces you to use a CTE or subquery if you want to filter on those computed values (unless the engine supports `QUALIFY` for window functions).\n• **Pitfall:** Putting correlated subqueries in `SELECT` can execute once per surviving row instead of once per table.",
            importantTakeaways: [
              "Memorize the pipeline: `FROM/JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `DISTINCT` -> `ORDER BY` -> `LIMIT`.",
              "`WHERE` cannot see `SELECT` aliases or aggregates because it runs before `SELECT` and `GROUP BY`.",
              "`ORDER BY` *can* see `SELECT` aliases because sorting happens after `SELECT`."
            ],
            followUpQuestions: [
              {
                question: "Can you use a column alias defined in SELECT inside the WHERE clause?",
                answer: "No. `WHERE` runs in phase 2 before `SELECT` computes aliases in phase 5. Repeat the raw expression in `WHERE` or wrap the query in a CTE and filter in the outer query."
              },
              {
                question: "Why can the ORDER BY clause use SELECT column aliases?",
                answer: "Because `ORDER BY` executes in phase 7, after `SELECT` has already computed and named all output columns in phase 5."
              }
            ],
            usedInProduction:
              "PostgreSQL and MySQL query planners use this logical pipeline as a correctness contract while physically pushing `WHERE` predicates down into B-Tree index scans to minimize intermediate row sets before `JOIN` and `GROUP BY`.",
            relatedTopics: ["WHERE vs HAVING", "Query Optimization", "Window Functions"]
          }
        },
        {
          id: "sql-primary-vs-unique",
          question: "What is the difference between Primary Key and Unique Key?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "A Primary Key uniquely identifies every row in a table, never allows `NULL`, and is limited to one per table. A Unique Key also prevents duplicate values, but you can have multiple Unique Keys per table and they typically allow `NULL` values.",
            mentalModel:
              "A Primary Key is like a citizen's national ID number: everyone must have exactly one, and it can never be blank. A Unique Key is like a passport or driver's license number: you might not have one (`NULL`), or you might have both, but no two people can ever share the same number.",
            whatItIs:
              "Both Primary Keys and Unique Keys enforce entity uniqueness using database indexes, but they serve different structural roles in a table.\n\n**Key Differences Step-by-Step:**\n1. **Row Identity (Primary Key):** Every table should have one Primary Key (`user_id`). It cannot be `NULL`, and in engines like MySQL InnoDB and SQL Server it physically orders the table rows on disk (clustered index).\n2. **Business Uniqueness (Unique Key):** Secondary identifiers like `email`, `phone_number`, or `passport_no` use Unique Keys (`UNIQUE`). A table can have as many Unique Keys as needed.\n3. **Handling Missing Values (`NULL`):** Primary Keys reject `NULL` immediately. Unique Keys allow missing values—for example, two users can both have `phone_number = NULL` in PostgreSQL and MySQL without conflict.\n\n**Concrete Example (`users` table):**\n• Row 1: `user_id = 1` (PK), `email = 'ada@co.com'` (Unique), `phone = '555-0101'` (Unique)\n• Row 2: `user_id = 2` (PK), `email = 'bob@co.com'` (Unique), `phone = NULL` (allowed!)\n• Row 3: `user_id = 3` (PK), `email = 'ada@co.com'` -> **Rejected** by Unique Key.",
            whyItExists:
              "Tables need one guaranteed, non-null identifier so foreign keys can reliably reference any row without ambiguity. At the same time, real applications have optional or changeable business fields (like email or phone) that must still stay unique whenever present.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Primary Key vs Unique Key",
              headers: ["Feature / Dimension", "Primary Key (PK)", "Unique Key (UK)"],
              rows: [
                ["Nullability", "Strictly NOT NULL (never allows null values)", "Allows NULL values (Postgres/MySQL allow multiple NULLs; SQL Server allows one NULL)"],
                ["Count Per Table", "Exactly 1 primary key per table", "Multiple unique keys allowed per table (e.g., email, phone, SSN)"],
                ["Default Index Type", "Clustered index by default in SQL Server / MySQL InnoDB", "Non-clustered (secondary) B-Tree index by default"],
                ["Foreign Key Reference", "Standard target for foreign keys from child tables", "Can also be targeted by foreign keys if properly indexed"],
                ["Auto-Increment Support", "Commonly coupled with AUTO_INCREMENT / IDENTITY / SERIAL", "Rarely auto-incremented; usually business-domain unique attributes"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "CREATE TABLE users (\n    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- Exactly 1 PK, never null\n    email VARCHAR(255) NOT NULL UNIQUE,                      -- Unique Key 1\n    phone_number VARCHAR(20) UNIQUE,                         -- Unique Key 2 (allows NULL for users without phone)\n    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()\n);",
              explanation:
                "`user_id` serves as the immutable Primary Key, while `email` and `phone_number` use Unique Keys—allowing optional phone numbers (`NULL`) while still blocking duplicates."
            },
            tradeoffs:
              "• **Advantage:** Separating a surrogate Primary Key (`BIGINT` or `UUIDv7`) from Unique business keys (`email`) lets users change their email without updating millions of foreign-key rows.\n• **Pitfall:** Using random `UUIDv4` as a clustered Primary Key causes frequent B-Tree page splits and cache churn; sequential keys (`IDENTITY` or `UUIDv7`) append cleanly.\n• **Write Cost:** Each extra Unique Key adds another B-Tree index that must be checked and updated on every `INSERT` or `UPDATE`.",
            importantTakeaways: [
              "1 Primary Key per table (`NOT NULL`); multiple Unique Keys allowed per table (`NULL` usually permitted).",
              "Keep Primary Keys immutable and sequential (`BIGINT` or `UUIDv7`), and enforce business rules (`email`, `slug`) with Unique Keys.",
              "In MySQL InnoDB and SQL Server, the Primary Key automatically becomes the physical clustered index."
            ],
            followUpQuestions: [
              {
                question: "Can a table exist without a Primary Key in MySQL InnoDB?",
                answer: "Yes, though it is bad practice. InnoDB automatically promotes the first `NOT NULL UNIQUE` index to be the clustered index, or creates a hidden 6-byte `DB_ROW_ID` if none exists."
              },
              {
                question: "How do PostgreSQL 15+ and SQL Server handle multiple NULL values inside a Unique constraint differently?",
                answer: "PostgreSQL treats `NULL`s as distinct by default (allowing multiple `NULL`s unless you add `NULLS NOT DISTINCT` in Postgres 15+). SQL Server treats `NULL`s as equal in a standard `UNIQUE` constraint, allowing at most one `NULL` unless you use a filtered unique index (`WHERE col IS NOT NULL`)."
              }
            ],
            usedInProduction:
              "Multi-tenant SaaS platforms use composite primary keys `(tenant_id, id)` for partition locality alongside scoped unique constraints like `UNIQUE (tenant_id, email)` so different tenants can independently register the same user email.",
            relatedTopics: ["Clustered vs Non-Clustered Indexes", "Database Normalization"]
          }
        },
        {
          id: "sql-three-valued-logic",
          question: "How does Three-Valued Logic (3VL) work in SQL, and what is the difference between NULL, Empty String (''), and Zero (0)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "SQL uses three truth values—`TRUE`, `FALSE`, and `UNKNOWN`—because `NULL` means a value is missing or unknown. Comparing anything to `NULL` with `=` or `!=` produces `UNKNOWN`, which `WHERE` filters treat as false.",
            mentalModel:
              "Zero (`0`) means you checked someone's wallet and it holds $0. Empty string (`''`) means they filled out a form field and left it blank. `NULL` means you never asked them—you simply don't know.",
            whatItIs:
              "In normal programming, `x == y` is always `true` or `false`. In SQL, `NULL` represents missing data, so any comparison against `NULL` yields a third state: `UNKNOWN`.\n\n**How Three-Valued Logic Evaluates:**\n1. **Equality fails on `NULL`:** `NULL = NULL` is `UNKNOWN`, and `NULL != 25` is also `UNKNOWN`.\n2. **WHERE keeps only `TRUE`:** `WHERE` drops both `FALSE` and `UNKNOWN` rows.\n3. **`NOT UNKNOWN` is still `UNKNOWN`:** Negating an unknown fact does not make it true.\n4. **Use `IS NULL` or `IS DISTINCT FROM`:** Only `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM` reliably test for missing values.\n\n**Concrete Example (`users` table with 3 rows):**\n• `Alice (age = 30)` -> `age != 25` is `TRUE` -> **Returned**\n• `Bob (age = 25)` -> `age != 25` is `FALSE` -> **Dropped**\n• `Charlie (age = NULL)` -> `age != 25` is `UNKNOWN` -> **Silently Dropped!**\nTo include Charlie, you must write `WHERE age != 25 OR age IS NULL` (or `WHERE age IS DISTINCT FROM 25`).",
            whyItExists:
              "Real-world records frequently have uncollected or inapplicable fields (such as a cancel date on an active subscription). Without `NULL`, engineers would have to invent fake placeholder values like `-1` or `'N/A'`, which silently corrupt `AVG()`, `MIN()`, and `SUM()` calculations.",
            comparisonTable: {
              title: "Head-to-Head Comparison: NULL vs Empty String ('') vs Zero (0)",
              headers: ["Attribute / Behavior", "NULL", "Empty String ('')", "Numeric Zero (0)"],
              rows: [
                ["Meaning", "Missing, unknown, or inapplicable value", "Known string value containing zero characters", "Known integer/numeric quantity equal to 0"],
                ["Data Type", "Type-agnostic (can exist in any column)", "String/Text types (VARCHAR, CHAR, TEXT)", "Numeric types (INT, NUMERIC, FLOAT)"],
                ["Comparison (= value)", "NULL = NULL evaluates to UNKNOWN", "'' = '' evaluates to TRUE", "0 = 0 evaluates to TRUE"],
                ["IS NULL Check", "IS NULL evaluates to TRUE", "IS NULL evaluates to FALSE", "IS NULL evaluates to FALSE"],
                ["Aggregate (COUNT)", "COUNT(col) ignores it completely", "COUNT(col) counts it as a valid row", "COUNT(col) counts it as a valid row"],
                ["Aggregate (SUM / AVG)", "Ignored in calculation", "Incompatible type (string)", "Included (adds 0 to sum, increments denominator)"],
                ["Storage Size", "1 bit in null bitmap header per row", "1 or 2 bytes length prefix (in VARCHAR)", "2 to 8 bytes depending on numeric type"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Three-Valued Logic Truth Table Trap:\nSELECT \n    CASE WHEN NULL = NULL THEN 'TRUE' ELSE 'NOT TRUE' END AS test1,        -- 'NOT TRUE' (evaluates to UNKNOWN)\n    CASE WHEN NULL IS NULL THEN 'TRUE' ELSE 'NOT TRUE' END AS test2,       -- 'TRUE'\n    CASE WHEN NOT (NULL = 5) THEN 'TRUE' ELSE 'NOT TRUE' END AS test3;    -- 'NOT TRUE' (NOT UNKNOWN is still UNKNOWN!)\n\n-- 2. Trap in WHERE Clause:\n-- If status has values: 'ACTIVE', 'INACTIVE', and NULL:\nSELECT COUNT(*) FROM users WHERE status <> 'ACTIVE';\n-- SURPRISE: This will NOT return users with status NULL!\n-- Fix with NULL check or COALESCE:\nSELECT COUNT(*) FROM users WHERE status <> 'ACTIVE' OR status IS NULL;",
              explanation:
                "`NULL = NULL` and `NOT (NULL = 5)` both resolve to `UNKNOWN`, falling into the `ELSE` branch. When filtering out `'ACTIVE'` rows, explicitly add `OR status IS NULL` so rows with missing status are not silently lost."
            },
            tradeoffs:
              "• **Advantage:** `NULL` cleanly separates \"unknown\" from valid values like `0`, so `AVG(rating)` ignores unrated items instead of dragging averages down.\n• **Pitfall:** `!=`, `<>`, and `NOT IN` silently drop `NULL` rows unless you explicitly handle them with `IS NULL`, `COALESCE()`, or `IS DISTINCT FROM`.\n• **Storage Note:** Oracle treats an empty string `''` as `NULL`, whereas PostgreSQL, MySQL, and SQL Server treat `''` and `NULL` as completely separate values.",
            importantTakeaways: [
              "Any comparison (`=`, `!=`, `<`, `>`) with `NULL` returns `UNKNOWN`, and `WHERE` drops `UNKNOWN` rows.",
              "`COUNT(*)` counts all rows including `NULL`s, while `COUNT(col)` skips `NULL`s.",
              "Use `IS NULL`, `IS DISTINCT FROM`, `COALESCE()`, and `NULLIF()` to write null-safe queries."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between COALESCE and NULLIF?",
                answer: "`COALESCE(val1, val2, ...)` returns the first non-null argument, which is great for defaults like `COALESCE(discount, 0)`. `NULLIF(val1, val2)` returns `NULL` if both values are equal—most commonly used to prevent division-by-zero errors via `total / NULLIF(count, 0)`."
              },
              {
                question: "How does COUNT(*) differ from COUNT(column_name) when NULL values are present?",
                answer: "`COUNT(*)` counts every row in the group even if all columns are `NULL`. `COUNT(column_name)` ignores rows where that specific column is `NULL`."
              }
            ],
            usedInProduction:
              "Fintech payment ledgers enforce `NOT NULL DEFAULT 0` on monetary amounts to avoid `UNKNOWN` propagation during balance checks, while keeping optional fields like `settled_at` nullable so unsettled transactions stay excluded from settlement averages.",
            relatedTopics: ["WHERE vs HAVING", "COUNT(*) vs COUNT(column)", "NOT IN vs NOT EXISTS"]
          }
        },
        {
          id: "sql-not-in-vs-not-exists",
          question: "What is the critical difference between NOT IN and NOT EXISTS when dealing with NULL values?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "If a `NOT IN` subquery returns even a single `NULL`, the entire query silently returns zero rows due to three-valued logic. `NOT EXISTS` checks only whether a matching row exists, so `NULL` values never break it.",
            mentalModel:
              "`NOT IN` asks: \"Is my ID different from every single item in this box?\" If one slip of paper in the box says `UNKNOWN` (`NULL`), SQL says \"I can't prove you're different from that unknown slip\" and rejects every row. `NOT EXISTS` simply checks if a matching row is found—yes or no.",
            whatItIs:
              "Both `NOT IN` and `NOT EXISTS` are used to write anti-joins (finding rows in Table A that have no match in Table B), but they evaluate `NULL` values completely differently.\n\n**Step-by-Step Trace (`departments` vs `employees`):**\nSuppose `departments` has IDs `[1, 2, 3]` and `employees.department_id` has `[1, NULL]`.\n1. **`NOT IN` expands into an `AND` chain:** `WHERE d.id NOT IN (1, NULL)` becomes `d.id != 1 AND d.id != NULL`.\n2. **The `NULL` poisons the whole condition:** For department `2`, `2 != 1` is `TRUE`, but `2 != NULL` is `UNKNOWN`. `TRUE AND UNKNOWN` evaluates to `UNKNOWN`, so department `2` is rejected.\n3. **Every row fails:** The query returns **0 rows** instead of `[2, 3]`.\n4. **`NOT EXISTS` stays immune:** For department `2`, `WHERE e.department_id = 2` finds no matching rows (`FALSE`), so `NOT EXISTS` returns `TRUE`—safely outputting departments `2` and `3`.",
            whyItExists:
              "A single nullable foreign key or bad data row in a lookup table can cause a `NOT IN` report or cleanup job to return zero records without throwing any error. Using `NOT EXISTS` (or `LEFT JOIN ... WHERE right.id IS NULL`) eliminates this silent production failure.",
            internalWorking:
              "1. **Why `NOT IN` is hard to optimize:** Unless the subquery column has a `NOT NULL` constraint, the planner cannot blindly turn `NOT IN` into a standard Hash Anti-Join because one `NULL` must flip the output to empty.\n2. **Hash / Merge Anti-Join:** With `NOT EXISTS`, PostgreSQL and MySQL 8+ unnest the correlated subquery into a Hash Anti-Join or Merge Anti-Join, building a hash table of non-null keys or stopping on the very first match.",
            comparisonTable: {
              title: "Head-to-Head Comparison: NOT IN vs NOT EXISTS vs LEFT JOIN / IS NULL",
              headers: ["Feature / Dimension", "NOT IN (Subquery)", "NOT EXISTS (Correlated Subquery)", "LEFT JOIN ... WHERE col IS NULL"],
              rows: [
                ["NULL in Subquery Behavior", "FATAL TRAP: If subquery returns >= 1 NULL, outer query returns 0 rows", "SAFE: Correctly ignores NULLs and returns unmatched rows", "SAFE: Correctly handles NULLs"],
                ["Logic Model", "Ternary logic (x NOT IN (1, NULL) → UNKNOWN → False)", "Boolean existence test (EXISTS returns TRUE or FALSE)", "Relational set difference via outer join"],
                ["Execution Plan", "Often Materialize or SubPlan; engine must verify absence of NULLs", "Anti-Join plan (Hash Anti-Join or Merge Anti-Join)", "Hash Left Join followed by Filter (col IS NULL)"],
                ["Performance", "Often slowest when optimizer cannot prove column is NOT NULL", "Fastest in PostgreSQL and Oracle (stops on first match)", "Very fast, idiomatic in MySQL 5.7+"],
                ["Index Usage", "Can struggle if column is nullable", "Effectively leverages indexes on the correlated join key", "Effectively leverages indexes on foreign key"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Table: departments (id, name)\n-- Table: employees (id, name, department_id) -- department_id contains [10, 20, NULL]\n\n-- ========================================================\n-- 1. THE NOT IN NULL TRAP (Returns 0 rows!):\n-- ========================================================\nSELECT name \nFROM departments \nWHERE id NOT IN (SELECT department_id FROM employees); \n-- Evaluates to: id <> 10 AND id <> 20 AND id <> NULL\n-- Because anything <> NULL is UNKNOWN, the entire WHERE clause becomes UNKNOWN!\n\n-- ========================================================\n-- 2. THE PRODUCTION STANDARD: NOT EXISTS (Safe & Fast!):\n-- ========================================================\nSELECT d.name \nFROM departments d\nWHERE NOT EXISTS (\n    SELECT 1 \n    FROM employees e \n    WHERE e.department_id = d.id\n);\n\n-- ========================================================\n-- 3. ALTERNATIVE: LEFT JOIN with IS NULL:\n-- ========================================================\nSELECT d.name\nFROM departments d\nLEFT JOIN employees e ON d.id = e.department_id\nWHERE e.id IS NULL;",
              explanation:
                "`NOT IN` collapses to zero rows because `employees.department_id` contains a `NULL`. Both `NOT EXISTS` and `LEFT JOIN ... WHERE e.id IS NULL` safely ignore `NULL`s and return unmatched departments."
            },
            tradeoffs:
              "• **Advantage of `NOT EXISTS`:** Always safe with nullable columns, stops scanning on the first match, and compiles cleanly to a Hash Anti-Join.\n• **Limitation of `NOT IN`:** Only safe for hardcoded literal lists (`NOT IN (1, 2, 3)`) or subqueries where the column is guaranteed `NOT NULL`.\n• **Pitfall:** In `LEFT JOIN ... WHERE e.id IS NULL`, always check `IS NULL` on a `NOT NULL` column (like the right table's Primary Key), not a nullable attribute.",
            importantTakeaways: [
              "Never use `NOT IN (SELECT ...)` on nullable columns—one `NULL` makes the entire query return 0 rows.",
              "Default to `NOT EXISTS` or `LEFT JOIN ... WHERE right_pk IS NULL` for anti-joins.",
              "`SELECT 1`, `SELECT *`, and `SELECT NULL` perform identically inside `EXISTS` because only row presence is checked."
            ],
            followUpQuestions: [
              {
                question: "Why does SELECT 1 inside NOT EXISTS matter?",
                answer: "It does not affect performance—the query planner ignores the `SELECT` list inside `EXISTS` / `NOT EXISTS` because it only checks whether at least one row matches. `SELECT 1` is simply a readable convention."
              },
              {
                question: "Performance-wise, does LEFT JOIN ... WHERE right.id IS NULL still outperform NOT EXISTS in modern Postgres/MySQL?",
                answer: "Modern cost-based optimizers compile both `NOT EXISTS` and `LEFT JOIN ... IS NULL` into the same Hash Anti-Join or Merge Anti-Join plan. `NOT EXISTS` is often clearer because it expresses intent directly and can short-circuit on the first match."
              }
            ],
            usedInProduction:
              "Marketing and billing batch jobs use `NOT EXISTS` to find active customers who have zero orders in the last 90 days without risking silent empty runs when historical order records contain null references.",
            relatedTopics: ["Three-Valued Logic", "SQL Joins", "Query Optimization"]
          }
        },
        {
          id: "sql-char-varchar-text",
          question: "What is the difference between CHAR, VARCHAR, and TEXT in relational databases?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`CHAR(N)` stores fixed-length strings padded with trailing spaces to `N` characters. `VARCHAR(N)` stores variable-length strings up to `N` characters, while `TEXT` stores variable-length strings with no user-specified limit.",
            mentalModel:
              "`CHAR(10)` is a rigid 10-slot egg carton—even if you store 2 eggs, all 10 slots take up space. `VARCHAR(10)` is a stretchy pouch that holds up to 10 eggs and shrinks to fit what you put inside. `TEXT` is a warehouse bin with no practical cap.",
            whatItIs:
              "String column types control how text is validated, stored on disk pages, and indexed across relational engines.\n\n**How Each Type Works:**\n1. **`CHAR(N)`:** Reserves space for `N` characters and pads shorter strings with trailing spaces. Best only for strictly fixed-width codes like 2-letter country codes (`'US'`) or 3-letter currency codes (`'USD'`).\n2. **`VARCHAR(N)`:** Stores only the actual characters plus a 1–2 byte length header, rejecting strings longer than `N`.\n3. **`TEXT`:** Stores arbitrarily long text (up to 1 GB in PostgreSQL, 64 KB–4 GB in MySQL `TINYTEXT`/`TEXT`/`LONGTEXT`). Large values are compressed or moved out-of-line so main table pages stay compact.\n\n**Concrete Storage Example (`'US'` vs `'Albuquerque'`):**\n• Storing `'US'` in `CHAR(2)` uses 2 bytes with zero length-prefix overhead.\n• Storing `'Albuquerque'` (11 chars) in `CHAR(50)` wastes 39 trailing spaces on every row; `VARCHAR(50)` or `TEXT` stores only the 11 characters plus a tiny header.",
            whyItExists:
              "Fixed-width columns let storage engines calculate byte offsets directly when every value is identical in length, while variable-length types prevent wasting gigabytes of disk and RAM buffer pool space on names, URLs, and descriptions.",
            comparisonTable: {
              title: "Head-to-Head Comparison: CHAR vs VARCHAR vs TEXT",
              headers: ["Feature / Dimension", "CHAR(N)", "VARCHAR(N)", "TEXT / CLOB"],
              rows: [
                ["Length Type", "Fixed length (always allocates N characters)", "Variable length (up to N characters)", "Variable length (unbounded, typically up to 1GB - 4GB)"],
                ["Padding Behavior", "Padded with trailing spaces to length N", "No padding; stores exact string length", "No padding; stores exact string length"],
                ["Storage Overhead", "Zero prefix overhead (fixed bytes)", "1 byte overhead (if N <= 255) or 2 bytes", "4 bytes header / pointer to LOB/TOAST table"],
                ["Memory Sort Buffers", "Allocates fixed N bytes in sort buffers", "Postgres allocates actual size; MySQL/MariaDB may pre-allocate max N bytes in memory temp tables", "Stored off-page; cannot be fully buffered in standard sort slots"],
                ["Index Key Limit", "Fully indexable", "Fully indexable (up to B-Tree index page limits)", "Cannot be fully indexed in standard B-Tree without prefix length or hashing"],
                ["Best Used For", "Fixed codes: ISO country codes (US, IN), MD5/SHA256 hashes, UUID strings", "Short variable text: user names, emails, URLs, titles", "Long content: blog posts, JSON blobs, descriptions, audit logs"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "CREATE TABLE product_catalog (\n    product_sku CHAR(8) NOT NULL,          -- Always exactly 8 chars (e.g., 'PROD1234')\n    country_code CHAR(2) NOT NULL,         -- ISO 3166-1 alpha-2 ('US', 'CA', 'GB')\n    title VARCHAR(255) NOT NULL,           -- Variable title, max 255 characters\n    description TEXT,                      -- Large rich text description (unbounded)\n    created_at TIMESTAMP DEFAULT NOW()\n);",
              explanation:
                "Fixed-width codes (`product_sku`, `country_code`) use `CHAR`, bounded short strings (`title`) use `VARCHAR(255)`, and unbounded copy (`description`) uses `TEXT`."
            },
            tradeoffs:
              "• **PostgreSQL Note:** `CHAR`, `VARCHAR`, and `TEXT` share the same `varlena` internal storage format—`TEXT` and `VARCHAR(N)` have identical speed in Postgres, while `CHAR(N)` wastes space with padding.\n• **MySQL Note:** MySQL temp tables may pre-allocate the full `N` bytes for `VARCHAR(N)` during sorts, and MySQL requires a prefix length like `INDEX (desc(100))` to index `TEXT` columns.\n• **Pitfall:** Do not put `VARCHAR(255)` blindly on everything in Postgres when `TEXT` + a `CHECK (length(col) <= 255)` constraint is easier to evolve without `ALTER TABLE` locks.",
            importantTakeaways: [
              "Use `CHAR(N)` only for truly fixed-length codes (`US`, `USD`); otherwise use `VARCHAR(N)` or `TEXT`.",
              "In PostgreSQL, `TEXT` and `VARCHAR` have identical performance; in MySQL, `TEXT` cannot be fully B-Tree indexed without a prefix.",
              "Large `TEXT` values are stored out-of-line (TOAST in Postgres, off-page LOB in MySQL) so metadata scans stay fast."
            ],
            followUpQuestions: [
              {
                question: "What is TOAST in PostgreSQL?",
                answer: "TOAST (The Oversized-Attribute Storage Technique) automatically compresses values over ~2 KB and moves them into an auxiliary TOAST table, keeping a small pointer in the main row so sequential scans of `id` and `name` stay fast."
              },
              {
                question: "Does VARCHAR(255) perform faster than TEXT in PostgreSQL?",
                answer: "No. PostgreSQL stores both `VARCHAR(N)` and `TEXT` using the exact same `varlena` representation, so read/write speed and disk size are identical. `VARCHAR(N)` only adds a length validation check."
              }
            ],
            usedInProduction:
              "Payment and auth services use `CHAR(2)` for ISO country codes and `CHAR(60)` for fixed-width bcrypt hashes, while PostgreSQL SaaS schemas use `TEXT` with `CHECK` length constraints so max lengths can be raised without table rewrites.",
            relatedTopics: ["Storage & Indexing", "Primary Key vs Unique Key"]
          }
        },
        {
          id: "sql-normalization-forms",
          question: "What is the difference between 1NF, 2NF, 3NF, and BCNF in Database Normalization, and when should you Denormalize?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Normalization removes duplicate facts step by step: `1NF` makes values atomic, `2NF` ties columns to the whole primary key, `3NF` removes indirect dependencies, and `BCNF` tightens key rules. You denormalize selectively when avoiding joins beats write simplicity.",
            mentalModel:
              "Remember the rule: \"The key (`1NF`), the whole key (`2NF`), and nothing but the key (`3NF`).\" Normalization stores each fact in one place so updates never conflict. Denormalization is like printing the customer's name directly on a shipping label so the courier doesn't have to look up three binders.",
            whatItIs:
              "Normalization organizes relational tables so a single fact lives in one place, preventing update, insert, and delete anomalies.\n\n**Step-by-Step Progression on a Real `Orders` Example:**\n1. **1NF (Atomic Values):** No lists or repeating groups in one cell. Instead of storing `items = 'Laptop, Mouse'` in one row, split each item into its own row.\n2. **2NF (Whole Composite Key):** Every non-key column must depend on the *entire* primary key. In `order_items(order_id, product_id, product_name)`, `product_name` depends only on `product_id`, so move `product_name` into `products`.\n3. **3NF (No Transitive Dependencies):** Non-key columns cannot depend on other non-key columns. In `employees(emp_id, zip, city)`, `city` depends on `zip`, not `emp_id`—move `(zip, city)` to its own table.\n4. **BCNF (Every Determinant Is a Superkey):** A stricter 3NF for rare tables with overlapping composite candidate keys, ensuring no column determines part of a candidate key.\n5. **Strategic Denormalization:** Deliberately copying values like `snapshot_price` on `order_items` (so catalog price edits never rewrite old receipts) or caching `orders_count` to skip expensive joins on hot feeds.",
            whyItExists:
              "When the same fact (like a supplier's phone number or a city name) is copied across thousands of rows, updating half of them or deleting the last order wipes out or corrupts data. Normalization prevents those anomalies in transactional databases, while selective denormalization protects read latency at scale.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Normal Forms (1NF → 2NF → 3NF → BCNF)",
              headers: ["Normal Form", "Core Rule / Condition", "Anomaly Eliminated", "Practical Real-World Test"],
              rows: [
                ["1NF (First Normal Form)", "Atomic values per column, unique row identity (PK), no repeating arrays/groups", "Cannot query multi-valued attributes efficiently", "No comma-separated values like Java, SQL, Spring in a single cell"],
                ["2NF (Second Normal Form)", "Must be in 1NF + NO partial dependencies (every non-key attribute depends on WHOLE composite PK)", "Redundant non-key data repeated across composite keys", "If PK is (order_id, product_id), product_name cannot be stored in this table"],
                ["3NF (Third Normal Form)", "Must be in 2NF + NO transitive dependencies (non-key attributes depend ONLY on candidate keys)", "Update and Deletion anomalies on indirectly related attributes", "Column A determines Column B, and Column B determines Column C (e.g., zip_code → city)"],
                ["BCNF (Boyce-Codd)", "Must be in 3NF + every determinant in every functional dependency must be a Candidate Key", "Anomalies in tables with multiple overlapping composite candidate keys", "Strict extension of 3NF for multi-key dependencies"],
                ["Denormalization", "Deliberately re-introducing redundancy into tables", "Trades write speed and storage to eliminate multi-table JOINs", "Pre-computing total_amount on orders table or storing user_name on comments table"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. UNNORMALIZED (Violates 1NF with comma-separated tags):\n-- orders (order_id, customer_name, items: 'Laptop, Mouse, Keyboard')\n\n-- 2. NORMALIZED TO 3NF (Relational Architecture):\nCREATE TABLE customers (\n    customer_id BIGINT PRIMARY KEY,\n    name VARCHAR(100) NOT NULL,\n    email VARCHAR(255) NOT NULL UNIQUE\n);\n\nCREATE TABLE orders (\n    order_id BIGINT PRIMARY KEY,\n    customer_id BIGINT REFERENCES customers(customer_id),\n    order_date TIMESTAMP NOT NULL\n);\n\nCREATE TABLE order_items (\n    order_id BIGINT REFERENCES orders(order_id),\n    product_id BIGINT REFERENCES products(product_id),\n    quantity INT NOT NULL,\n    unit_price NUMERIC(10, 2) NOT NULL,\n    PRIMARY KEY (order_id, product_id) -- Composite PK\n);\n\n-- 3. CONTROLLED DENORMALIZATION for High-Throughput Analytics:\nALTER TABLE orders ADD COLUMN cached_total_amount NUMERIC(12, 2);",
              explanation:
                "Customer info lives once in `customers`, line items reference `products` via a composite key `(order_id, product_id)`, and `unit_price` is intentionally frozen on `order_items` as a historical purchase snapshot."
            },
            tradeoffs:
              "• **Normalized (3NF/BCNF):** Fast, clean writes with zero duplicate truth, but reporting queries may need 6–10 table joins.\n• **Denormalized (Star Schema / Cached Fields):** Eliminates costly joins for read-heavy feeds and analytics warehouses, but requires application jobs, triggers, or CDC to keep duplicated values in sync.\n• **Pitfall:** Always distinguish a *historical snapshot* (like `paid_price` at checkout—keep it!) from a *live attribute* (like `customer_email`—normalize it!).",
            importantTakeaways: [
              "3NF = \"The key (`1NF`), the whole key (`2NF`), and nothing but the key (`3NF`).\"",
              "Use 3NF for OLTP transactional cores; use denormalized Star Schemas or pre-aggregated counters for OLAP analytics and hot reads.",
              "Storing checkout `unit_price` inside `order_items` is intentional historical snapshotting, not a normalization mistake."
            ],
            followUpQuestions: [
              {
                question: "What is an Update Anomaly?",
                answer: "An update anomaly happens when a fact like a supplier's phone number is duplicated across 500 product rows. If an update changes 499 rows and fails on the last one, the database holds contradictory data."
              },
              {
                question: "When should production backends intentionally Denormalize past 3NF?",
                answer: "Denormalize when read joins become a bottleneck on high-traffic endpoints (such as caching `comment_count` on posts) or when freezing historical snapshots (`invoice_price` or `shipping_address` at checkout time)."
              }
            ],
            usedInProduction:
              "E-commerce and ride-sharing backends enforce 3NF in their PostgreSQL transactional cores for order integrity, while streaming CDC events into denormalized Star Schemas in Snowflake or BigQuery for BI dashboards.",
            relatedTopics: ["Primary Key vs Unique Key", "Joins & Aggregations", "Performance & Indexing"]
          }
        },
        {
          id: "sql-foreign-key-actions",
          question: "What is the difference between ON DELETE CASCADE, ON DELETE SET NULL, and ON DELETE RESTRICT in SQL Foreign Keys?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`ON DELETE CASCADE` deletes child rows automatically when the parent is deleted. `ON DELETE SET NULL` keeps child rows but clears their foreign key to `NULL`, while `ON DELETE RESTRICT` blocks the parent deletion if any child rows exist.",
            mentalModel:
              "Imagine a company closing down with company laptops assigned to staff. `CASCADE` shreds all the laptops with the company. `SET NULL` lets people keep the laptops as unassigned devices. `RESTRICT` refuses to close the company until every laptop is returned first.",
            whatItIs:
              "Referential actions tell the database what to do when a parent row referenced by a `FOREIGN KEY` is deleted, preventing broken \"orphaned\" pointers.\n\n**How Each Action Works:**\n1. **`ON DELETE CASCADE`:** Deleting one parent row automatically deletes all matching child rows (and recursively any grandchild rows). Useful for tight parent-owned data like `post -> comments`, but dangerous on large tables.\n2. **`ON DELETE SET NULL`:** Preserves child history while detaching the parent link (requires the child foreign key column to be nullable). Useful for keeping support tickets after an agent's account is deleted.\n3. **`ON DELETE RESTRICT` (or `NO ACTION`):** Fails the `DELETE` immediately if any child row still points to the parent, protecting critical data from accidental wipes.\n\n**Concrete Production Risk Example:**\nIf `organizations -> users -> orders -> order_items` all use `ON DELETE CASCADE`, deleting one test organization can silently lock and wipe millions of rows across four tables in a single transaction.",
            whyItExists:
              "Without foreign key delete rules, removing a customer or department leaves child rows pointing to IDs that no longer exist, breaking joins, billing totals, and audit trails.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Foreign Key Referential Delete Actions",
              headers: ["Action Clause", "Child Row Behavior on Parent Delete", "Child Column Nullability Requirement", "Production Safety Level", "Common Use Case"],
              rows: [
                ["ON DELETE CASCADE", "Child rows are automatically deleted", "Can be NOT NULL or NULL", "HIGH RISK (Accidental parent delete wipes out thousands of child rows)", "Parent-child containment (Order → OrderItems, Post → Comments)"],
                ["ON DELETE SET NULL", "Foreign key column in child rows is set to NULL", "Must allow NULL (cannot be NOT NULL)", "MODERATE (Preserves child historical records while disassociating)", "Audit logs, soft-deleted user assignments (Tickets → AssignedUser)"],
                ["ON DELETE RESTRICT", "Immediate error: aborts delete if any child row references parent", "Can be NOT NULL or NULL", "HIGHEST SAFETY (Prevents accidental data loss)", "Core master data (Customers → Bank Accounts, Country Codes)"],
                ["ON DELETE NO ACTION", "Deferred check: raises error at end of statement/transaction if references remain", "Can be NOT NULL or NULL", "HIGHEST SAFETY (Standard SQL default)", "PostgreSQL default; allows deferred constraint checking inside transactions"],
                ["ON DELETE SET DEFAULT", "Child foreign key column is reset to its column DEFAULT value", "Default value must exist in parent table", "LOW", "Fallback system assignment (AssignedAgent → DefaultQueue)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. CASCADE: Deleting an order wipes its line items\nCREATE TABLE order_items (\n    item_id BIGINT PRIMARY KEY,\n    order_id BIGINT NOT NULL,\n    product_name VARCHAR(100),\n    CONSTRAINT fk_order FOREIGN KEY (order_id) \n        REFERENCES orders(order_id) ON DELETE CASCADE\n);\n\n-- 2. SET NULL: Deleting an employee leaves support tickets unassigned\nCREATE TABLE tickets (\n    ticket_id BIGINT PRIMARY KEY,\n    assigned_to BIGINT NULL,\n    title VARCHAR(200),\n    CONSTRAINT fk_assignee FOREIGN KEY (assigned_to) \n        REFERENCES employees(id) ON DELETE SET NULL\n);\n\n-- 3. RESTRICT: Cannot delete a department if employees still work in it\nALTER TABLE employees \nADD CONSTRAINT fk_dept FOREIGN KEY (department_id) \n    REFERENCES departments(id) ON DELETE RESTRICT;",
              explanation:
                "`order_items` cascade-deletes with its parent order, `tickets` keeps historical tickets unassigned via `SET NULL`, and `departments` uses `RESTRICT` so an active department cannot be accidentally dropped."
            },
            tradeoffs:
              "• **Advantage:** Database-enforced rules guarantee referential integrity no matter which service or SQL console modifies data.\n• **Pitfall of `CASCADE`:** Multi-level cascades lock huge numbers of rows and can cause timeouts or deadlocks under load.\n• **Missing Index Trap:** PostgreSQL and Oracle do not automatically index child foreign-key columns; deleting a parent row forces a full table scan on the child table unless you explicitly index the FK column.",
            importantTakeaways: [
              "Prefer `ON DELETE RESTRICT` plus soft deletes (`deleted_at`) on financial and core business tables.",
              "Use `ON DELETE SET NULL` when child history must survive parent deletion; use `CASCADE` cautiously for owned child items.",
              "Always create a B-Tree index on child foreign-key columns so parent deletes don't trigger full-table scans."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between RESTRICT and NO ACTION in PostgreSQL?",
                answer: "`RESTRICT` checks immediately and cannot be deferred. `NO ACTION` (the default) checks at the end of the statement—or at `COMMIT` time if declared `DEFERRABLE INITIALLY DEFERRED`, letting you swap parent/child IDs temporarily inside a transaction."
              },
              {
                question: "Why do DBAs always require an explicit B-Tree index on Foreign Key child columns (e.g., orders.user_id)?",
                answer: "PostgreSQL and Oracle automatically index parent Primary Keys, *not* child Foreign Key columns. Without an index on `orders(user_id)`, deleting one user forces a full sequential scan and lock across the entire `orders` table."
              }
            ],
            usedInProduction:
              "Enterprise and fintech systems avoid `ON DELETE CASCADE` on ledgers and user accounts, pairing `ON DELETE RESTRICT` with `deleted_at` soft deletes and indexed foreign keys for safe auditing.",
            relatedTopics: ["Primary Key vs Unique Key", "ACID Transactions", "Database Normalization"]
          }
        }
      ]
    }
  ]
};
