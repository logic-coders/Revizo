import { Category } from "@/types";

export const sqlTop10Category: Category = {
  id: "sql-top-10",
  title: "Top 10 Most Asked SQL Questions",
  icon: "⭐",
  subTopics: [
    {
      id: "sql-q1-nth-highest-salary",
      title: "#1 Nth Highest Salary",
      questions: [
        {
          id: "sql-nth-highest-salary",
          question: "1. How do you find the Nth Highest Salary in SQL? (The #1 Most Asked Interview Question)",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "Use a CTE with `DENSE_RANK() OVER (ORDER BY salary DESC)` and filter `WHERE salary_rank = N`. `DENSE_RANK()` handles duplicate salaries without skipping rank numbers and easily extends per department with `PARTITION BY`.",
            mentalModel:
              "Picture an Olympic podium where two athletes tie for 1st place. `DENSE_RANK()` puts both at Rank 1 and the next athlete at Rank 2—so the 2nd highest salary still exists. `RANK()` skips straight to Rank 3, missing the 2nd highest salary completely.",
            whatItIs:
              "Finding the Nth highest value reliably requires handling duplicate salaries, missing ranks when fewer than `N` distinct salaries exist, and per-group slicing.\n\n**Concrete Trace (`salaries = [100k, 100k, 80k, 70k]`, looking for `N = 2`):**\n1. **`ROW_NUMBER()`:** Assigns `[1, 2, 3, 4]`. Filtering `= 2` wrongly returns `100k` again instead of `80k`.\n2. **`RANK()`:** Assigns `[1, 1, 3, 4]`. Filtering `= 2` returns **zero rows** because rank `2` was skipped.\n3. **`DENSE_RANK()`:** Assigns `[1, 1, 2, 3]`. Filtering `= 2` accurately returns **`80k`**—and adding `SELECT DISTINCT salary` ensures one clean row even if two people tie at `80k`.\n4. **Per-Department Extension:** Adding `PARTITION BY department_id` resets the ranking inside every department in the same single scan.",
            whyItExists:
              "Naive queries like `ORDER BY salary DESC LIMIT 1 OFFSET 1` break whenever two employees share the highest salary—returning a duplicate of #1 instead of the true #2. `DENSE_RANK()` solves ties cleanly and scales in one sorted `O(N log N)` pass.",
            comparisonTable: {
              title: "5 Approaches to Find Nth Highest Salary Compared",
              headers: ["Approach / Method", "Handles Duplicate Salaries?", "RDBMS Portability", "Partition By Dept?", "Performance (Big Data)"],
              rows: [
                ["Method 1: DENSE_RANK() with CTE (Recommended)", "Yes (ties share same rank; next salary gets N)", "Universal (Postgres, MySQL 8+, Oracle, SQL Server)", "Yes (add PARTITION BY department_id)", "Excellent: Single sorted scan O(N log N)"],
                ["Method 2: DISTINCT + LIMIT 1 OFFSET N-1", "Yes (if DISTINCT is explicitly used)", "MySQL & Postgres only (Oracle/SQL Server use FETCH)", "No (cannot partition per department in one query)", "Good for single global query; scans top N rows"],
                ["Method 3: Correlated Subquery (WHERE N-1 = COUNT...)", "Yes (with COUNT(DISTINCT))", "Universal (works on all SQL engines since 1980s)", "Difficult / clumsy to partition", "Terrible: O(N^2) quadratic nested loop scan"],
                ["Method 4: Nested MAX() (Specific to 2nd Highest)", "Yes", "Universal across all engines", "Requires correlated subquery", "Fast for N=2 with index, but cannot generalize to N=5 or N=10"],
                ["Method 5: ROW_NUMBER() on DISTINCT Salaries CTE", "Yes", "Universal (SQL:2003 standard)", "Yes (via intermediate group CTE)", "Very good; explicit deduplication pipeline"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ========================================================\n-- 1. RECOMMENDED INTERVIEW SOLUTION: DENSE_RANK() with CTE\n-- Works for any N (here N = 2 for Second Highest Salary)\n-- ========================================================\nWITH RankedSalaries AS (\n    SELECT \n        employee_id,\n        name,\n        department_id,\n        salary,\n        DENSE_RANK() OVER (ORDER BY salary DESC) AS salary_rank\n    FROM employees\n)\nSELECT DISTINCT salary \nFROM RankedSalaries\nWHERE salary_rank = 2; -- Change '2' to any N!\n\n-- ========================================================\n-- 2. BONUS: Nth Highest Salary PER DEPARTMENT (Senior Follow-up)\n-- ========================================================\nWITH DeptRanked AS (\n    SELECT \n        employee_id,\n        name,\n        department_id,\n        salary,\n        DENSE_RANK() OVER (\n            PARTITION BY department_id \n            ORDER BY salary DESC\n        ) AS dept_rank\n    FROM employees\n)\nSELECT department_id, name, salary\nFROM DeptRanked\nWHERE dept_rank = 2;\n\n-- ========================================================\n-- 3. CLASSIC PORTABLE SUBQUERY (If interviewer bans Window Functions):\n-- ========================================================\nSELECT MAX(salary) AS second_highest_salary\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);",
              explanation:
                "Query 1 uses `DENSE_RANK()` + `SELECT DISTINCT` for any `N`. Query 2 adds `PARTITION BY department_id` for per-department rankings, and Query 3 shows the portable `MAX()` fallback specifically for `N = 2`."
            },
            tradeoffs:
              "• **Advantage of `DENSE_RANK()`:** Handles ties cleanly, generalizes to any `N`, and partitions per group in one pass.\n• **Empty Table / Too Few Rows:** A plain `WHERE salary_rank = 2` returns 0 rows when fewer than 2 distinct salaries exist; wrap in a scalar `SELECT (...)` if an application expects `NULL` instead.\n• **Pitfall:** Avoid correlated `COUNT(DISTINCT)` subqueries—they run in `O(N²)` time on large tables.",
            importantTakeaways: [
              "Always pick `DENSE_RANK()` (not `RANK()` or `ROW_NUMBER()`) when duplicates can exist at the top.",
              "Add `SELECT DISTINCT salary` if you want a single value when multiple people tie at rank `N`.",
              "Wrap `ORDER BY salary DESC` inside `SELECT (...)` if callers require `NULL` when fewer than `N` distinct salaries exist."
            ],
            followUpQuestions: [
              {
                question: "Why does RANK() fail for the Nth highest salary problem?",
                answer: "If two employees tie for #1 at $150k, `RANK()` assigns both `1` and jumps the next earner to `3`. Querying `WHERE rank = 2` then returns zero rows even though a second-highest salary exists."
              },
              {
                question: "How do you guarantee returning NULL if there is no 2nd highest salary?",
                answer: "Wrap the lookup inside a scalar subquery projection: `SELECT (SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1) AS SecondHighestSalary`. A scalar subquery with 0 matches returns `NULL`."
              }
            ],
            usedInProduction:
              "HR analytics and compensation dashboards calculate top pay tiers and 2nd/3rd highest earners across departments using `DENSE_RANK()` so tied salary bands don't break tier filters.",
            relatedTopics: ["ROW_NUMBER vs RANK vs DENSE_RANK", "Window Functions", "Common Table Expressions (CTEs)"]
          }
        }
      ]
    },
    {
      id: "sql-q2-where-vs-having",
      title: "#2 WHERE vs HAVING",
      questions: [
        {
          id: "sql-where-vs-having",
          question: "2. What is the difference between WHERE and HAVING clauses in SQL?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`WHERE` filters individual raw rows *before* grouping and can use table indexes. `HAVING` filters whole aggregated groups *after* `GROUP BY` runs, allowing conditions on `COUNT()`, `SUM()`, and `AVG()`.",
            mentalModel:
              "`WHERE` is a bouncer checking individual IDs at the door before anyone enters. `HAVING` is a manager inside the room removing any table that ends up with fewer than 4 guests seated together.",
            whatItIs:
              "SQL separates row-level filtering from group-level filtering because raw columns and group aggregates exist at different stages of query execution.\n\n**Step-by-Step Pipeline (`10M` Orders -> High-Revenue US Cities):**\n1. **`WHERE country = 'US' AND status = 'PAID'` (Phase 2):** Runs first on individual rows, using B-Tree indexes to shrink 10M rows down to 1M relevant rows before any grouping happens.\n2. **`GROUP BY city` (Phase 3):** Aggregates only those 1M surviving rows into city buckets.\n3. **`HAVING SUM(total) > 100000` (Phase 4):** Discards low-revenue city buckets after sums are computed.\n\n**Why Mixing Them Breaks:**\n• `WHERE SUM(total) > 100000` throws a syntax error because `SUM()` has not been computed yet.\n• `HAVING country = 'US'` runs (if `country` is grouped), but forces the database to group all 10M global rows *before* throwing away 90% of them.",
            whyItExists:
              "You cannot filter on group summaries like \"departments with more than 5 employees\" until rows are grouped—yet filtering raw rows early with `WHERE` is critical to keep `GROUP BY` fast and memory-light.",
            comparisonTable: {
              title: "Head-to-Head Comparison: WHERE vs HAVING",
              headers: ["Feature / Dimension", "WHERE Clause", "HAVING Clause"],
              rows: [
                ["Execution Timing", "Executes before GROUP BY and aggregations occur", "Executes after GROUP BY collapses rows into summary buckets"],
                ["Operating Level", "Filters individual rows / records", "Filters aggregated summary groups"],
                ["Aggregate Functions", "Cannot use aggregates (e.g., WHERE SUM(sales) > 100 throws syntax error)", "Can use aggregates directly (e.g., HAVING SUM(sales) > 100)"],
                ["Index Utilization", "Can leverage B-Tree indexes for fast seeks and range scans", "Cannot use indexes directly; filters in-memory grouped results"],
                ["Target Columns", "Can filter on any column present in the source tables", "Can only filter on GROUP BY columns or aggregate expressions"],
                ["Performance Impact", "High efficiency: reduces rows early, reducing memory & group overhead", "Costlier: all matching rows must be grouped before filtering"],
                ["Optionality", "Can be used with or without GROUP BY", "Almost exclusively used with GROUP BY (or on entire table aggregate)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Combining WHERE and HAVING in the same query:\nSELECT \n    department_id,\n    job_title,\n    COUNT(*) AS total_hires,\n    AVG(salary) AS avg_dept_salary\nFROM employees\nWHERE hire_date >= '2023-01-01'        -- WHERE: Filters individual rows (hired in 2023+)\nGROUP BY department_id, job_title     -- Groups remaining rows\nHAVING AVG(salary) > 85000            -- HAVING: Filters groups where average salary > 85k\n   AND COUNT(*) >= 2;                 -- and at least 2 people were hired in that role",
              explanation:
                "`WHERE hire_date >= '2023-01-01'` trims rows before grouping (and can use an index on `hire_date`), while `HAVING` keeps only `(department_id, job_title)` buckets with 2+ hires averaging over $85k."
            },
            tradeoffs:
              "• **Advantage of `WHERE`:** Uses B-Tree indexes and shrinks memory/sort input before `GROUP BY` runs.\n• **Pitfall:** Putting a non-aggregate filter (`department_id = 10`) in `HAVING` groups the entire table before discarding non-matching groups.\n• **Rule of Thumb:** Put row filters in `WHERE` and aggregate filters in `HAVING`.",
            importantTakeaways: [
              "`WHERE` filters rows *before* `GROUP BY` (and uses indexes); `HAVING` filters groups *after* `GROUP BY`.",
              "Aggregate functions (`COUNT`, `SUM`, `AVG`) are invalid inside `WHERE`.",
              "Never move a non-aggregate condition from `WHERE` into `HAVING`."
            ],
            followUpQuestions: [
              {
                question: "Can HAVING be used without a GROUP BY clause?",
                answer: "Yes. Without `GROUP BY`, SQL treats the entire table as one single group—for example `SELECT AVG(salary) FROM employees HAVING AVG(salary) > 50000` returns 1 row if true or 0 rows if false."
              },
              {
                question: "If a condition can be written in either WHERE or HAVING, which one should you choose?",
                answer: "Always choose `WHERE`. It filters rows out before hashing or sorting into groups, saving CPU, memory, and I/O."
              }
            ],
            usedInProduction:
              "Fraud detection queries use `WHERE created_at >= NOW() - INTERVAL '24 hours'` via an index seek, then `GROUP BY account_id HAVING COUNT(*) > 5` to flag burst activity.",
            relatedTopics: ["GROUP BY & Aggregations", "Logical Query Processing", "SQL Indexing"]
          }
        }
      ]
    },
    {
      id: "sql-q3-joins-matrix",
      title: "#3 SQL Joins Matrix",
      questions: [
        {
          id: "sql-joins-matrix",
          question: "3. What are the differences between INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN, and CROSS JOIN?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`INNER JOIN` returns only matching rows from both tables. `LEFT` and `RIGHT JOIN` keep all rows from one side (filling missing matches with `NULL`), `FULL OUTER JOIN` keeps all rows from both sides, and `CROSS JOIN` pairs every row from one table with every row from the other.",
            mentalModel:
              "Imagine two lists: Students and Courses. `INNER JOIN` shows only enrolled students. `LEFT JOIN` lists every student (even those in zero courses). `RIGHT JOIN` lists every course (even empty ones). `FULL OUTER JOIN` lists every student and every course, while `CROSS JOIN` creates every possible student-course pairing.",
            whatItIs:
              "SQL joins recombine normalized tables using a matching condition (`ON`), differing mainly in how they handle rows that have no match on the other side.\n\n**Concrete Example (`users` = [1: Ada, 2: Bob], `orders` = [101: user 1, 102: user 1]):**\n1. **`INNER JOIN`:** Returns **2 rows** (Ada + order 101, Ada + order 102). Bob is excluded because he has zero orders.\n2. **`LEFT JOIN`:** Returns **3 rows**—both of Ada's orders plus **1 row for Bob** with order columns set to `NULL`.\n3. **`LEFT JOIN ... WHERE o.id IS NULL` (Anti-Join):** Filters down to just **Bob**, letting you find users who have never ordered.\n4. **`FULL OUTER JOIN`:** Keeps unmatched rows from *both* tables, padding the missing side with `NULL`.\n5. **`CROSS JOIN`:** Produces `2 × 2 = 4` rows by pairing every user with every order regardless of IDs.",
            whyItExists:
              "Normalized databases split entities like customers, orders, and products into separate tables so data is not duplicated. Joins let applications reassemble combined views at query time, while outer joins expose missing relationships such as unpaid invoices or inactive users.",
            comparisonTable: {
              title: "Comprehensive SQL Joins Comparison Matrix",
              headers: ["Join Type", "Matched Rows", "Unmatched Left Rows", "Unmatched Right Rows", "Output Cardinality (Worst Case)"],
              rows: [
                ["INNER JOIN", "Included", "Excluded", "Excluded", "Up to N × M (if all keys match duplicate values)"],
                ["LEFT JOIN (LEFT OUTER)", "Included", "Included (right columns set to NULL)", "Excluded", "At least N (all left rows preserved)"],
                ["RIGHT JOIN (RIGHT OUTER)", "Included", "Excluded", "Included (left columns set to NULL)", "At least M (all right rows preserved)"],
                ["FULL OUTER JOIN", "Included", "Included (right columns = NULL)", "Included (left columns = NULL)", "Between MAX(N, M) and N + M"],
                ["CROSS JOIN", "All paired unconditionally", "Included", "Included", "Exactly N × M (pure Cartesian product)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. INNER JOIN: Only employees assigned to existing departments\nSELECT e.name, d.department_name\nFROM employees e\nINNER JOIN departments d ON e.department_id = d.id;\n\n-- 2. LEFT JOIN: All employees, even unassigned ones\nSELECT e.name, COALESCE(d.department_name, 'Unassigned') AS dept\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id;\n\n-- 3. Anti-Join (Find employees with NO department):\nSELECT e.name\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id\nWHERE d.id IS NULL; -- Filters out matches, keeping only unmatched left rows\n\n-- 4. CROSS JOIN: Generate every combination of sizing and colors\nSELECT s.size, c.color_name\nFROM sizes s\nCROSS JOIN colors c;",
              explanation:
                "`INNER JOIN` drops unassigned employees, `LEFT JOIN` preserves them with `'Unassigned'` via `COALESCE`, adding `WHERE d.id IS NULL` turns it into an anti-join, and `CROSS JOIN` generates every size/color combination."
            },
            tradeoffs:
              "• **Advantage:** Joins let you keep clean normalized schemas while answering rich cross-entity questions in one round-trip.\n• **LEFT JOIN Trap:** Putting a right-table filter like `WHERE d.active = true` instead of `ON ... AND d.active = true` silently converts a `LEFT JOIN` into an `INNER JOIN` because `NULL = true` is `UNKNOWN`.\n• **Pitfall:** Missing or non-unique join conditions can accidentally multiply rows (a hidden Cartesian explosion) and exhaust memory.",
            importantTakeaways: [
              "Put optional right-table filters inside the `ON` clause of a `LEFT JOIN`, not `WHERE`—otherwise unmatched `NULL` rows get dropped.",
              "Remember that joins on duplicate keys multiply rows (`N × M`); `NULL` keys never match each other in `ON a.id = b.id`.",
              "Prefer `LEFT JOIN` over `RIGHT JOIN` for readability—you can always rewrite a `RIGHT JOIN` as a `LEFT JOIN` by swapping table order."
            ],
            followUpQuestions: [
              {
                question: "What is an Anti-Join and how is it written?",
                answer: "An Anti-Join returns rows from the left table that have no matching row in the right table. Write it with `LEFT JOIN b ON a.id = b.a_id WHERE b.a_id IS NULL` or `WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.a_id = a.id)`."
              },
              {
                question: "What are the 3 physical join algorithms used by database query engines?",
                answer: "Nested Loop Join (best for small outer sets with an indexed inner table), Hash Join (best for large unsorted equality joins), and Merge Join (best when both inputs are already sorted on the join key)."
              }
            ],
            usedInProduction:
              "E-commerce retention pipelines use `LEFT JOIN orders ... WHERE o.id IS NULL` to identify active users who have not placed an order in the past 6 months for re-engagement campaigns.",
            relatedTopics: ["Hash Join vs Merge Join", "WHERE vs HAVING", "Subqueries vs Joins"]
          }
        }
      ]
    },
    {
      id: "sql-q4-delete-truncate-drop",
      title: "#4 DELETE vs TRUNCATE vs DROP",
      questions: [
        {
          id: "sql-delete-truncate-drop",
          question: "4. What is the difference between DELETE, TRUNCATE, and DROP?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`DELETE` removes selected rows one by one with full transaction logging (`WHERE` supported). `TRUNCATE` quickly deallocates all data pages in a table while keeping its schema, and `DROP` permanently removes both the data and the table definition.",
            mentalModel:
              "`DELETE` is erasing individual lines in a notebook with a pencil eraser (slow, selective, undoable). `TRUNCATE` is pulling every sheet out of a binder while keeping the empty binder and dividers. `DROP` is throwing the entire binder in the shredder.",
            whatItIs:
              "These three commands remove data at very different speeds and granularity.\n\n**How Each Command Behaves (`10M-Row temp_events` Table):**\n1. **`DELETE` (DML):** Scans and removes matching rows (`WHERE created_at < ...`), writes per-row undo/WAL entries, fires row-level `DELETE` triggers, and leaves auto-increment counters untouched. On 10M rows, it takes minutes and leaves dead-tuple bloat for `VACUUM`.\n2. **`TRUNCATE` (DDL):** Wipes *all* rows at once by releasing whole storage pages in milliseconds, resets identity/auto-increment counters (in SQL Server/MySQL, or with `RESTART IDENTITY` in Postgres), and skips row-level `DELETE` triggers.\n3. **`DROP` (DDL):** Removes every row *plus* the table's columns, indexes, constraints, and triggers from the catalog.",
            whyItExists:
              "Row-by-row `DELETE` is essential for selective cleanup with audit triggers, yet wiping a 50-million-row staging table with `DELETE` floods WAL/undo logs and takes minutes instead of milliseconds.",
            comparisonTable: {
              title: "Head-to-Head Comparison: DELETE vs TRUNCATE vs DROP",
              headers: ["Feature / Dimension", "DELETE", "TRUNCATE", "DROP"],
              rows: [
                ["Command Type", "DML (Data Manipulation Language)", "DDL (Data Definition Language)", "DDL (Data Definition Language)"],
                ["WHERE Clause Support", "Yes (can delete selective rows)", "No (removes ALL rows from table)", "No (drops entire table object)"],
                ["Transaction Logging", "Row-by-row logging in WAL / Redo log", "Page/extent deallocation logged minimally", "Catalog and page deletion logged minimally"],
                ["Rollback Support", "Fully rollable back inside explicit transaction", "Rollable back in modern RDBMS (Postgres/SQL Server), DDL autocommits in MySQL", "Rollable back in Postgres, autocommits in MySQL"],
                ["Execution Speed", "Slow for large tables (locks & logs per row)", "Extremely fast (deallocates storage pages)", "Instantaneous (removes metadata & storage)"],
                ["Triggers Fired", "Fires row-level BEFORE/AFTER DELETE triggers", "Does NOT fire row delete triggers", "Does NOT fire row delete triggers (may fire DDL triggers)"],
                ["Identity / AUTO_INCREMENT", "Retains current auto-increment counter", "Resets identity / auto-increment counter to seed", "Entire table destroyed"],
                ["Table Structure & Indexes", "Preserved intact", "Preserved intact (ready for fresh data)", "Removed completely from database catalog"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. DELETE: Selective, logged, triggers fired\nDELETE FROM audit_logs \nWHERE created_at < NOW() - INTERVAL '90 days';\n\n-- 2. TRUNCATE: Instant wipe of all rows, resets auto-increment\nTRUNCATE TABLE staging_import_buffer;\n\n-- 3. DROP: Removes table schema and data completely\nDROP TABLE IF EXISTS legacy_v1_customers CASCADE;",
              explanation:
                "Use `DELETE` with `WHERE` for selective retention, `TRUNCATE` to wipe staging tables cleanly in milliseconds, and `DROP` only when retiring the entire table."
            },
            tradeoffs:
              "• **`DELETE`:** Selective and fires row triggers, yet slow on millions of rows and creates dead-tuple bloat.\n• **`TRUNCATE`:** Instant and reclaims disk immediately, yet takes a strict table lock, cannot filter with `WHERE`, and fails if another table holds an active `FOREIGN KEY` pointing to it.\n• **Rollback Difference:** PostgreSQL and SQL Server can roll back `TRUNCATE` and `DROP` inside `BEGIN; ... ROLLBACK;`; MySQL implicitly commits DDL statements immediately.",
            importantTakeaways: [
              "Use `DELETE` when you need `WHERE` filtering or row triggers; use `TRUNCATE` to wipe an entire table fast.",
              "`TRUNCATE` can be rolled back inside a transaction in PostgreSQL and SQL Server, but auto-commits in MySQL.",
              "For dropping old time-series data without `DELETE` bloat, partition by date and `DROP` old partitions."
            ],
            followUpQuestions: [
              {
                question: "Can TRUNCATE be rolled back?",
                answer: "In PostgreSQL and SQL Server, yes—when executed inside an explicit `BEGIN ... COMMIT` block, `ROLLBACK` restores the truncated rows. In MySQL, `TRUNCATE` is DDL and triggers an implicit commit, so it cannot be rolled back."
              },
              {
                question: "Why does TRUNCATE reset AUTO_INCREMENT but DELETE does not?",
                answer: "`DELETE` removes individual rows while keeping the sequence high-water mark so existing references never collide with reused IDs. `TRUNCATE` resets the entire table storage to an empty initial state (note: in Postgres, add `RESTART IDENTITY` to reset sequences)."
              }
            ],
            usedInProduction:
              "ETL pipelines run `TRUNCATE TABLE staging_import` before nightly bulk loads to wipe old batches in milliseconds with zero table bloat.",
            relatedTopics: ["ACID Transactions", "Logical Query Processing", "Database Storage & Indexing"]
          }
        }
      ]
    },
    {
      id: "sql-q5-rank-functions",
      title: "#5 ROW_NUMBER vs RANK vs DENSE_RANK",
      questions: [
        {
          id: "sql-rank-dense-rank-row-number",
          question: "5. What is the difference between ROW_NUMBER(), RANK(), and DENSE_RANK()?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`ROW_NUMBER()` assigns unique consecutive numbers (`1, 2, 3, 4`) even on ties. `RANK()` gives tied rows the same rank and skips the next number (`1, 2, 2, 4`), while `DENSE_RANK()` gives ties the same rank with no gaps (`1, 2, 2, 3`).",
            mentalModel:
              "Suppose runners finish at 10s, 12s, 12s, and 15s. `ROW_NUMBER()` forces `[1, 2, 3, 4]`. `RANK()` awards `[1, 2, 2, 4]` (skipping #3 like the Olympics). `DENSE_RANK()` awards `[1, 2, 2, 3]` with zero skipped tiers.",
            whatItIs:
              "All three window functions require `OVER (... ORDER BY ...)` and only differ when consecutive rows share the same `ORDER BY` value.\n\n**Concrete Trace (`scores = [100, 85, 85, 70]` descending):**\n1. **`ROW_NUMBER()`:** `1, 2, 3, 4` — breaks the `85` tie arbitrarily unless you add a unique tie-breaker column.\n2. **`RANK()`:** `1, 2, 2, 4` — both `85`s get rank `2`, and `70` jumps to `4` (skipping `3`).\n3. **`DENSE_RANK()`:** `1, 2, 2, 3` — both `85`s get rank `2`, and `70` gets `3` (contiguous).\n\n**When to Pick Each:**\n• Use **`ROW_NUMBER()`** for deduplication and paging when you want strictly 1 winner or `N` items.\n• Use **`DENSE_RANK()`** for Top-N salary/price tiers so ties are kept cleanly without skipping ranks.\n• Use **`RANK()`** for tournament leaderboards where two tied 2nd-place players mean nobody is 3rd.",
            whyItExists:
              "Different features break when tie behavior is wrong: pagination needs unique IDs (`ROW_NUMBER`), salary bands break if ranks are skipped (`DENSE_RANK`), and sports standings require gap-based ranks (`RANK`).",
            comparisonTable: {
              title: "Visual Tie-Breaker Comparison: ROW_NUMBER vs RANK vs DENSE_RANK",
              headers: ["Salary Value", "ROW_NUMBER()", "RANK()", "DENSE_RANK()", "Behavior Explanation"],
              rows: [
                ["$100,000", "1", "1", "1", "All three functions agree on distinct highest value"],
                ["$85,000 (Tie)", "2", "2", "2", "Tie starts: ROW_NUMBER picks arbitrary order; RANK and DENSE_RANK assign 2"],
                ["$85,000 (Tie)", "3", "2", "2", "Tie continues: ROW_NUMBER assigns 3; RANK and DENSE_RANK stay at 2"],
                ["$70,000", "4", "4 (skips 3)", "3 (no gap!)", "CRITICAL DIFFERENCE: RANK skips to 4; DENSE_RANK increments contiguously to 3"],
                ["$60,000", "5", "5", "4", "ROW_NUMBER = 5; RANK = 5; DENSE_RANK = 4"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "SELECT \n    employee_id,\n    name,\n    department,\n    salary,\n    ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,\n    RANK()       OVER (ORDER BY salary DESC) AS rnk,\n    DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk\nFROM employees;\n\n-- Typical pagination with ROW_NUMBER:\nWITH Paginated AS (\n    SELECT \n        item_id, item_name,\n        ROW_NUMBER() OVER (ORDER BY created_at DESC) AS row_idx\n    FROM products\n)\nSELECT * FROM Paginated \nWHERE row_idx BETWEEN 21 AND 40; -- Page 2 (20 items per page)",
              explanation:
                "The first query runs all three ranking functions side by side over `salary DESC`. The second uses `ROW_NUMBER()` inside a CTE to slice exact 20-item pages."
            },
            tradeoffs:
              "• **Non-Determinism Pitfall:** `ROW_NUMBER()` over a non-unique column (`ORDER BY salary DESC`) can swap tied rows between runs—always add a unique tie-breaker like `ORDER BY salary DESC, employee_id ASC`.\n• **Filtering Rule:** Like all window functions, wrap them in a CTE or subquery before filtering (`WHERE rnk <= 3`).",
            importantTakeaways: [
              "`ROW_NUMBER` = unique `1, 2, 3, 4`; `RANK` = gaps on ties `1, 2, 2, 4`; `DENSE_RANK` = no gaps `1, 2, 2, 3`.",
              "Always add a unique tie-breaker (`id ASC`) inside `ROW_NUMBER() OVER (ORDER BY ...)` for deterministic results.",
              "Use `ROW_NUMBER()` for deduplication (`rn > 1`) and `DENSE_RANK()` for Top-N value tiers."
            ],
            followUpQuestions: [
              {
                question: "Which ranking function should you use to deduplicate data?",
                answer: "`ROW_NUMBER()`. Partition by the duplicate key and order by newest/oldest timestamp + ID (`ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC)`), then delete where `row_num > 1`."
              },
              {
                question: "What happens if you omit the ORDER BY clause in a window ranking function?",
                answer: "Most databases raise an error (PostgreSQL requires `ORDER BY` for `RANK`/`DENSE_RANK`; `ROW_NUMBER() OVER ()` runs in Postgres/SQLite in arbitrary scan order, which is rarely useful). Always provide `ORDER BY` inside `OVER()`."
              }
            ],
            usedInProduction:
              "E-commerce seller badges use `DENSE_RANK()` so tied revenue leaders share the same tier, while data-cleaning pipelines use `ROW_NUMBER()` to keep exactly one canonical row per duplicate key.",
            relatedTopics: ["Nth Highest Salary", "Window Functions (LAG/LEAD)", "Deduplication via CTE"]
          }
        }
      ]
    },
    {
      id: "sql-q6-find-delete-duplicates",
      title: "#6 Find & Delete Duplicates",
      questions: [
        {
          id: "sql-find-delete-duplicates",
          question: "6. How do you find and delete duplicate records from a table while keeping only one copy?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "Use a CTE with `ROW_NUMBER() OVER (PARTITION BY duplicate_cols ORDER BY id ASC)` to number copies within each group, then `DELETE` every row where `row_num > 1`. Afterward, add a `UNIQUE` index so duplicates cannot return.",
            mentalModel:
              "Imagine sorting a stack of duplicate business cards into piles by email (`PARTITION BY email`). You number each pile `1, 2, 3...` (`ROW_NUMBER`), keep card `#1`, and throw away every card numbered `> 1`.",
            whatItIs:
              "Cleaning duplicate rows safely means first verifying the duplicates, deciding deterministically which copy survives, deleting extras, and locking down the table afterward.\n\n**Step-by-Step Cleanup (`users` with duplicate `email`):**\n1. **Find Duplicates First:** `SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1`.\n2. **Rank Each Duplicate Group:** Run `ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at ASC, id ASC)` so the oldest row gets `1` and newer duplicates get `2, 3, ...`.\n3. **Delete `row_num > 1`:** Delete matching `id`s via the CTE (or `ctid` in PostgreSQL if the table has no primary key).\n4. **Prevent Future Duplicates:** Run `CREATE UNIQUE INDEX CONCURRENTLY idx_users_email ON users(email)` so concurrent writes can never re-introduce duplicates.\n\n**Large-Table Alternative (Millions of Duplicates):**\nInstead of one giant `DELETE` locking millions of rows and bloating WAL, build a clean copy (`CREATE TABLE users_clean AS SELECT DISTINCT ON (email) * FROM users ORDER BY email, created_at ASC`), index it, and swap table names.",
            whyItExists:
              "Retried webhooks, CSV imports, and missing `UNIQUE` constraints routinely create duplicate customer or ledger rows. Deterministic `ROW_NUMBER()` cleanup removes bad rows without accidentally deleting all copies.",
            comparisonTable: {
              title: "3 Duplicate Deletion Techniques Compared",
              headers: ["Technique", "RDBMS Support", "Performance on Large Tables", "Safety / Determinism"],
              rows: [
                ["Method 1: CTE with ROW_NUMBER() (Standard)", "Postgres, SQL Server, MySQL 8+, Oracle", "Fast: partition & row numbering in single scan", "100% deterministic (ORDER BY controls which record survives)"],
                ["Method 2: Self-Join (DELETE a FROM t a JOIN t b)", "MySQL, Postgres (via USING / ctid)", "Can be slow O(N^2) on large tables without index", "Requires unique ID or physical ctid / rowid"],
                ["Method 3: GROUP BY + Intermediate Table", "Universal across all engines", "Fastest for massive bulk cleanup (rebuilds clean table)", "Requires schema alter / drop / rename table lock"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ========================================================\n-- 1. FINDING DUPLICATES (Verification Query):\n-- ========================================================\nSELECT email, COUNT(*)\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1;\n\n-- ========================================================\n-- 2. DELETING DUPLICATES via CTE + ROW_NUMBER (PostgreSQL / SQL Server):\n-- ========================================================\nWITH DuplicateCTE AS (\n    SELECT \n        id,\n        email,\n        ROW_NUMBER() OVER (\n            PARTITION BY email \n            ORDER BY created_at ASC, id ASC -- Oldest record receives 1\n        ) AS row_num\n    FROM users\n)\nDELETE FROM users\nWHERE id IN (\n    SELECT id FROM DuplicateCTE WHERE row_num > 1\n);\n\n-- ========================================================\n-- 3. POSTGRESQL SPECIFIC TRICK using internal 'ctid':\n-- ========================================================\nDELETE FROM users a \nUSING users b\nWHERE a.email = b.email \n  AND a.ctid < b.ctid; -- Keeps only the latest physical tuple",
              explanation:
                "Step 1 inspects duplicate counts, Step 2 deterministically deletes every copy except `row_num = 1` using a CTE, and Step 3 shows PostgreSQL's `ctid` self-join shortcut when no primary key exists."
            },
            tradeoffs:
              "• **Advantage of `ROW_NUMBER()` CTE:** Explicit tie-breaking (`created_at ASC, id ASC`), easy to preview with `SELECT *` before running `DELETE`, and portable across Postgres, SQL Server, and MySQL 8+.\n• **MySQL Syntax Caveat:** MySQL doesn't allow `DELETE` directly referencing a CTE in all versions; join the CTE in `DELETE u FROM users u JOIN cte ON u.id = cte.id WHERE cte.row_num > 1`.\n• **Pitfall:** Check foreign keys pointing to deleted duplicate IDs (`orders.user_id`) before deleting—you may need to reassign child rows to the surviving `id` first!",
            importantTakeaways: [
              "Preview surviving vs deleted rows with `SELECT` before running `DELETE`.",
              "Always re-point any child foreign-key rows to the winning ID before deleting duplicate parent rows.",
              "Add a `UNIQUE` index right after cleanup (`INSERT ... ON CONFLICT DO NOTHING` at runtime) so duplicates never come back."
            ],
            followUpQuestions: [
              {
                question: "How do you prevent duplicate records from ever being inserted again?",
                answer: "Add a database-enforced `UNIQUE` constraint or index (`CREATE UNIQUE INDEX CONCURRENTLY uq_users_email ON users(email)`). Application-level checks alone have race conditions under concurrent requests."
              },
              {
                question: "How do you handle concurrent duplicate inserts gracefully at runtime after adding a UNIQUE index?",
                answer: "Use idempotent upserts—`INSERT INTO users (...) VALUES (...) ON CONFLICT (email) DO NOTHING` in PostgreSQL (or `ON DUPLICATE KEY UPDATE` in MySQL)—so concurrent retries never crash."
              }
            ],
            usedInProduction:
              "CRM and webhook ingestion services run `ROW_NUMBER()` deduplication scripts to reconcile legacy duplicate accounts before enforcing `UNIQUE` constraints.",
            relatedTopics: ["ROW_NUMBER vs RANK vs DENSE_RANK", "CTEs vs Subqueries", "Database Constraints"]
          }
        }
      ]
    },
    {
      id: "sql-q7-clustered-vs-nonclustered",
      title: "#7 Clustered vs Non-Clustered Index",
      questions: [
        {
          id: "sql-clustered-vs-nonclustered",
          question: "7. What is the difference between a Clustered Index and a Non-Clustered (Secondary) Index?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "A Clustered Index physically sorts and stores the actual table rows inside its leaf pages (maximum 1 per table). A Non-Clustered (secondary) Index is a separate B-Tree holding only indexed keys plus pointers back to the table rows (multiple allowed per table).",
            mentalModel:
              "A Clustered Index is a dictionary where the words themselves are physically printed in alphabetical order—once you find the word, the full definition is right there. A Non-Clustered Index is the topic index at the back of a textbook: it points you to the page number where the full paragraph lives.",
            whatItIs:
              "Both structures are B+ Trees that turn `O(N)` scans into `O(log N)` lookups, but they differ in where the full row data lives.\n\n**How Lookups Work (`orders` table in MySQL InnoDB / SQL Server):**\n1. **Clustered Index (`order_id` PK):** The table *is* the B+ Tree. Searching `WHERE order_id = 42` walks 3–4 tree pages and lands directly on the full row (`customer_id`, `status`, `total_amount`)—one tree lookup, zero extra hops.\n2. **Non-Clustered Index (`customer_id`):** Creates a second, smaller B+ Tree sorted by `customer_id`. Each leaf entry stores `(customer_id, order_id)`.\n3. **Bookmark / Key Lookup Cost:** Running `SELECT status, total_amount FROM orders WHERE customer_id = 7` searches the secondary index to find matching `order_id`s, then performs a second B-Tree lookup into the Clustered Index for each row—unless you make it a **Covering Index** (`INCLUDE (status, total_amount)`).\n4. **PostgreSQL Difference:** PostgreSQL stores all tables as unsorted **heap tables** by default; every Postgres index (even Primary Keys) is non-clustered and points to physical heap slot `(page, offset)` (`ctid`).",
            whyItExists:
              "Because rows can only be physically arranged in one order on disk, tables get at most one Clustered Index (ideally the primary key or most common range key), while Non-Clustered Indexes add fast alternate search paths on columns like `email` or `customer_id`.",
            internalWorking:
              "1. **InnoDB Clustered PK Impact:** Every InnoDB secondary index stores the **Primary Key** as its row pointer—so keeping the Primary Key small (`BIGINT` 8 bytes vs `CHAR(36)` UUID 36 bytes) keeps *every* secondary index compact.\n2. **Random Insert Page Splits:** Inserting random UUIDv4 keys into a Clustered Index forces InnoDB to split full middle B+Tree pages on disk, fragmenting storage and hurting cache hit rates.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Clustered vs Non-Clustered Index",
              headers: ["Feature / Dimension", "Clustered Index", "Non-Clustered (Secondary) Index"],
              rows: [
                ["Physical Data Order", "Alters the physical storage order of data rows on disk", "Does not alter physical storage order; independent B-Tree"],
                ["Leaf Node Contents", "Leaf nodes contain the ACTUAL table data rows (all columns)", "Leaf nodes contain index key values + row pointers (PK or RID)"],
                ["Quantity Per Table", "Strictly 1 per table (data can only be sorted one physical way)", "Multiple per table (up to 999 in SQL Server, 64 in MySQL)"],
                ["Lookup Performance", "Fastest possible lookups: single B-Tree traverse directly to data", "Requires B-Tree traverse + secondary lookup (Bookmark Lookup / Key Lookup)"],
                ["Covering Index Capability", "Inherently covering (contains all table columns)", "Can cover queries if all requested columns are included in index key or INCLUDE clause"],
                ["Disk Space Overhead", "No additional table space (the index IS the table data structure)", "Requires additional disk space to store the secondary B-Tree"],
                ["DML (Write) Impact", "Heavy: updates to clustered key can cause page splits and row moves", "Moderate: must update secondary index tree on INSERT/UPDATE/DELETE"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Creating a Table with Clustered Primary Key:\nCREATE TABLE orders (\n    order_id BIGINT PRIMARY KEY, -- Clustered Index in InnoDB / SQL Server\n    customer_id BIGINT NOT NULL,\n    order_date DATE NOT NULL,\n    status VARCHAR(30) NOT NULL,\n    total_amount NUMERIC(12, 2) NOT NULL\n);\n\n-- 2. Creating a Non-Clustered Index for fast customer lookups:\nCREATE INDEX idx_orders_customer_id ON orders(customer_id);\n\n-- 3. Creating a Composite Covering Index (Eliminates Key Lookup completely!):\n-- In SQL Server / PostgreSQL:\nCREATE INDEX idx_orders_covering \nON orders(customer_id, order_date) \nINCLUDE (status, total_amount);\n\n-- This query is satisfied 100% from index leaf pages (Index-Only Scan):\nSELECT status, total_amount \nFROM orders \nWHERE customer_id = 42 AND order_date >= '2024-01-01';",
              explanation:
                "Searching by `order_id` hits the Clustered Primary Key directly. Searching by `(customer_id, order_date)` uses `idx_orders_covering`, whose `INCLUDE` leaf columns eliminate extra table lookups."
            },
            tradeoffs:
              "• **Clustered Index:** Fastest point and range reads on the clustered key with zero extra storage, yet random-order inserts (`UUIDv4`) cause page splits—and wide clustered keys bloat all secondary indexes in InnoDB.\n• **Non-Clustered Index:** Lets you index many query patterns cleanly, yet adds write amplification on every `INSERT`/`UPDATE`/`DELETE` and incurs extra Bookmark Lookups unless covered.",
            importantTakeaways: [
              "1 Clustered Index per table (leaf nodes = actual rows); many Non-Clustered Indexes per table (leaf nodes = keys + pointers).",
              "In MySQL InnoDB, pick a narrow, sequential Clustered PK (`BIGINT` or `UUIDv7`) so secondary indexes stay compact and appends stay sequential.",
              "Remember PostgreSQL uses heap tables—even Primary Keys are secondary indexes pointing to `ctid`, and `CLUSTER` is a one-time manual rewrite."
            ],
            followUpQuestions: [
              {
                question: "What is an Index-Only Scan (Covering Index)?",
                answer: "An Index-Only Scan occurs when every column in `SELECT`, `WHERE`, and `ORDER BY` already sits inside the Non-Clustered Index (via key columns or `INCLUDE`), letting the engine skip touching the base table completely."
              },
              {
                question: "Why does PostgreSQL treat clustered indexes differently from MySQL InnoDB?",
                answer: "PostgreSQL stores table rows in an unordered heap and points all B-Tree indexes directly at physical tuple IDs (`ctid`). Running `CLUSTER table USING idx` sorts the heap once on disk, but future `INSERT`s do not stay sorted."
              }
            ],
            usedInProduction:
              "High-throughput payment and ride-hailing databases use sequential `BIGINT` or time-ordered `UUIDv7` Primary Keys in InnoDB so new writes always append cleanly to the right edge of the Clustered B+ Tree.",
            relatedTopics: ["Index Seek vs Index Scan", "SARGable Queries", "Database Internals"]
          }
        }
      ]
    },
    {
      id: "sql-q8-union-vs-union-all",
      title: "#8 UNION vs UNION ALL",
      questions: [
        {
          id: "sql-union-vs-union-all",
          question: "8. What is the difference between UNION and UNION ALL?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`UNION ALL` simply stacks two query results together and keeps every row, making it fast and streaming. `UNION` stacks them *and* removes duplicate rows using a sort or hash step, which costs extra CPU and memory.",
            mentalModel:
              "`UNION ALL` is dumping two buckets of tennis balls into one bin—fast and done. `UNION` is dumping both buckets onto a table, inspecting every single ball, and throwing away any duplicates.",
            whatItIs:
              "Both `UNION` and `UNION ALL` vertically stack rows from two or more `SELECT` queries that share the same column count and compatible types.\n\n**Concrete Performance Example (`orders_2025` + `orders_2026`):**\n1. **Disjoint Sources:** Since 2025 and 2026 orders never share the same `order_id`, duplicates are impossible.\n2. **Using `UNION`:** Forces the engine to sort or hash millions of combined rows strictly to remove `0` duplicates—wasting RAM and spilling temporary files to disk.\n3. **Using `UNION ALL`:** Streams rows straight out of the `Append` operator with near-zero memory overhead (`10x+` faster).\n4. **Rule of Thumb:** Default to `UNION ALL` everywhere, and use `UNION` only when overlapping duplicates genuinely exist and must be collapsed.",
            whyItExists:
              "Deduplication across millions of rows requires buffering the entire dataset in a hash table or external disk sort. `UNION ALL` gives queries direct zero-overhead concatenation whenever duplicates either can't occur or should be preserved.",
            comparisonTable: {
              title: "Head-to-Head Comparison: UNION vs UNION ALL",
              headers: ["Feature / Dimension", "UNION", "UNION ALL"],
              rows: [
                ["Deduplication", "Eliminates duplicate rows automatically", "Preserves all rows, including exact duplicates"],
                ["Performance", "Slower: requires sort or hash table to identify duplicates", "Faster: streams rows straight to output buffer without sorting"],
                ["Memory & Disk Overhead", "High (spills to disk temp space if result set is large)", "Minimal (streaming, constant memory footprint)"],
                ["Underlying Operator", "Distinct Sort or Hash Aggregate in EXPLAIN plan", "Append operator (direct pointer chaining)"],
                ["Default Best Practice", "Use only when duplicates are expected and must be removed", "Always prefer UNION ALL unless deduplication is explicitly required"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- UNION ALL: High performance, keeps duplicates\nSELECT customer_id, 'RETAIL' AS account_type FROM retail_customers\nUNION ALL\nSELECT customer_id, 'WHOLESALE' AS account_type FROM wholesale_customers;\n\n-- UNION: Distinct union (expensive sort)\nSELECT city FROM suppliers\nUNION\nSELECT city FROM customers\nORDER BY city;",
              explanation:
                "The first query tags `'RETAIL'` vs `'WHOLESALE'`, making rows naturally distinct so `UNION ALL` skips sorting safely. The second uses `UNION` intentionally to get one unique list of cities."
            },
            tradeoffs:
              "• **`UNION ALL`:** Constant streaming memory and immediate first-row output, yet preserves duplicates if the two queries overlap.\n• **`UNION`:** Guarantees unique output rows, yet can spill to temp disk on large inputs—and also deduplicates pre-existing duplicates *within* the first table itself, not just across the two queries!",
            importantTakeaways: [
              "Always default to `UNION ALL`; switch to `UNION` only when you explicitly need duplicate removal.",
              "Both `SELECT` queries must output the same number of columns with compatible types; column names come from the first `SELECT`.",
              "An `ORDER BY` at the end applies to the entire combined result set."
            ],
            followUpQuestions: [
              {
                question: "What are the prerequisite rules for using UNION and UNION ALL?",
                answer: "Every `SELECT` branch must return the exact same number of columns, and matching column positions must have compatible data types. The final column headers are taken from the first `SELECT`."
              },
              {
                question: "What happens with NULLs during UNION deduplication?",
                answer: "Unlike `WHERE NULL = NULL` (which is `UNKNOWN`), SQL set operators (`UNION`, `INTERSECT`, `EXCEPT`) treat multiple `NULL` rows as equal—so `UNION` collapses duplicate `NULL` rows down to a single `NULL` row."
              }
            ],
            usedInProduction:
              "Order history endpoints merge hot transactional tables and cold archive tables with `UNION ALL` because records are partitioned by disjoint date ranges and cannot overlap.",
            relatedTopics: ["Joins & Aggregations", "Performance & Indexing"]
          }
        }
      ]
    },
    {
      id: "sql-q9-lag-lead-mom",
      title: "#9 LAG vs LEAD (MoM Growth)",
      questions: [
        {
          id: "sql-lag-lead-mom",
          question: "9. What is the difference between LAG() and LEAD() and how do you calculate Month-over-Month (MoM) growth?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`LAG()` reads a column value from a preceding row in the window partition, while `LEAD()` reads from a following row. Calculate Month-over-Month growth in one pass with `(rev - LAG(rev)) * 100.0 / NULLIF(LAG(rev), 0)`.",
            mentalModel:
              "`LAG()` is checking your rearview mirror to see the car directly behind you (the past). `LEAD()` is looking through your windshield at the car ahead of you (the future).",
            whatItIs:
              "`LAG` and `LEAD` bring adjacent rows side by side on the same output row so you can compute deltas without writing messy self-joins.\n\n**Step-by-Step MoM Growth Trace (`Jan = $100`, `Feb = $120`, `Mar = $90`):**\n1. **Aggregate Monthly Totals First:** Group raw orders into monthly revenue buckets inside a CTE (`MonthlyRevenue`).\n2. **Pull Previous Month with `LAG`:** `LAG(current_revenue, 1) OVER (ORDER BY sales_month)` attaches:\n   • `Jan`: `prev = NULL` -> `mom_growth = NULL`\n   • `Feb`: `prev = $100` -> `(120 - 100) * 100.0 / 100 = +20.00%`\n   • `Mar`: `prev = $120` -> `(90 - 120) * 100.0 / 120 = -25.00%`\n3. **Guard Against Division by Zero:** Wrap the denominator in `NULLIF(..., 0)` so a `$0` prior month returns `NULL` cleanly instead of crashing the query.",
            whyItExists:
              "Time-series metrics—revenue growth, price changes, and time-between-orders—require comparing consecutive events. Before `LAG`/`LEAD`, doing that in SQL required slow `O(N²)` self-joins.",
            comparisonTable: {
              title: "Head-to-Head Comparison: LAG() vs LEAD()",
              headers: ["Feature / Dimension", "LAG(col, offset, default)", "LEAD(col, offset, default)"],
              rows: [
                ["Direction of Access", "Previous / Preceding row(s) in sorted partition", "Next / Following row(s) in sorted partition"],
                ["First Row in Window", "Returns default value (NULL if omitted)", "Returns the second row's value"],
                ["Last Row in Window", "Returns the second-to-last row's value", "Returns default value (NULL if omitted)"],
                ["Primary Use Cases", "MoM / YoY growth, consecutive login streaks, price change delta", "Next order date, churn prediction, churn interval analysis"],
                ["Default Offset", "1 (immediately preceding row)", "1 (immediately following row)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Month-over-Month (MoM) Revenue Growth Calculation:\nWITH MonthlyRevenue AS (\n    SELECT \n        DATE_TRUNC('month', order_date) AS sales_month,\n        SUM(amount) AS current_revenue\n    FROM orders\n    GROUP BY DATE_TRUNC('month', order_date)\n)\nSELECT \n    sales_month,\n    current_revenue,\n    LAG(current_revenue, 1) OVER (ORDER BY sales_month) AS previous_month_revenue,\n    ROUND(\n        (current_revenue - LAG(current_revenue, 1) OVER (ORDER BY sales_month)) * 100.0 / \n        NULLIF(LAG(current_revenue, 1) OVER (ORDER BY sales_month), 0),\n        2\n    ) AS mom_growth_percentage\nFROM MonthlyRevenue\nORDER BY sales_month;",
              explanation:
                "The CTE rolls daily orders up to one row per month, then `LAG()` pulls the prior month's revenue onto the current row and `NULLIF(..., 0)` prevents division-by-zero errors."
            },
            tradeoffs:
              "• **Advantage:** Replaces quadratic self-joins with a single linear `O(N log N)` sorted scan.\n• **Missing Month Trap:** `LAG(rev, 1)` reads the previous *row*, not necessarily the previous *calendar month*! If a product had zero orders in February, `LAG` on March jumps back to January unless you join against a continuous monthly calendar spine first.\n• **Integer Division Trap:** Multiplying by `100.0` (a decimal) ensures engines like PostgreSQL and SQL Server don't truncate percentages using integer division.",
            importantTakeaways: [
              "`LAG()` reads earlier rows; `LEAD()` reads later rows (both accept optional `(col, offset, default)`).",
              "Always wrap percentage denominators in `NULLIF(..., 0)` and multiply by `100.0` to prevent division-by-zero and integer truncation.",
              "When calendar gaps can exist (months with 0 sales), `LEFT JOIN` a calendar spine before calling `LAG()`."
            ],
            followUpQuestions: [
              {
                question: "Can LAG() and LEAD() accept dynamic offsets?",
                answer: "In standard SQL and PostgreSQL/MySQL, the offset must be a non-negative integer expression evaluated for each row (typically a constant like `1` or `7`). You can also supply a 3rd default argument, e.g., `LAG(rev, 1, 0)`."
              },
              {
                question: "How do you solve the Active Consecutive Login Streak problem?",
                answer: "Deduplicate `(user_id, login_date)`, subtract `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date)` days from `login_date` to form a constant anchor per streak, and `GROUP BY user_id, anchor`."
              }
            ],
            usedInProduction:
              "SaaS revenue dashboards and subscription analytics compute MoM MRR expansion, net dollar retention, and time-to-next-purchase using `LAG` and `LEAD`.",
            relatedTopics: ["Nth Highest Salary", "Window Functions Overview", "SQL Execution Order"]
          }
        }
      ]
    },
    {
      id: "sql-q10-acid-isolation-levels",
      title: "#10 ACID Isolation Levels & Anomalies",
      questions: [
        {
          id: "sql-acid-isolation-levels",
          question: "10. What are the 4 SQL Transaction Isolation Levels and which concurrency anomalies do they prevent?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "ANSI SQL defines four isolation levels: `Read Uncommitted` (allows dirty reads), `Read Committed` (blocks dirty reads), `Repeatable Read` (freezes row snapshots for the transaction), and `Serializable` (prevents all anomalies including phantoms and write skew).",
            mentalModel:
              "Imagine editing a shared doc: `Read Uncommitted` sees half-typed, unsaved words. `Read Committed` sees others' saved edits every time you refresh. `Repeatable Read` freezes a clean copy when you open the doc, and `Serializable` ensures the final result matches running edits one person at a time.",
            whatItIs:
              "Isolation levels control what concurrent changes a transaction can see while it runs, preventing four classic concurrency bugs.\n\n**The 4 Concurrency Anomalies:**\n1. **Dirty Read:** Reading uncommitted data from another transaction that later rolls back.\n2. **Non-Repeatable Read:** Reading row `X` (`$500`), another txn updates `X` to `$300` and commits, and re-reading `X` inside the same txn sees `$300`.\n3. **Phantom Read:** Running a range query twice inside one txn and seeing brand-new rows inserted by a concurrent txn.\n4. **Write Skew (Snapshot Isolation Anomaly):** Even under `REPEATABLE READ`, suppose two doctors (Alice and Bob) are on call and a rule says at least 1 must stay on call. Both open a `REPEATABLE READ` snapshot seeing `2` doctors on call, Alice sets `alice = off`, Bob sets `bob = off`, and both commit—leaving **zero doctors**! Only `SERIALIZABLE` (or `SELECT ... FOR UPDATE`) catches this.\n\n**Engine Defaults:**\n• **PostgreSQL, Oracle, SQL Server:** Default to **`Read Committed`**.\n• **MySQL InnoDB:** Defaults to **`Repeatable Read`**.",
            whyItExists:
              "Running everything at `Serializable` protects every invariant automatically, yet triggers abort retries under contention. Letting engineers choose `Read Committed` for ordinary queries and `Repeatable Read` / `Serializable` for financial or cross-row invariants balances throughput with correctness.",
            internalWorking:
              "1. **Read Committed (Postgres MVCC):** Takes a *fresh* MVCC snapshot at the start of every single SQL statement.\n2. **Repeatable Read (Postgres MVCC):** Takes *one* MVCC snapshot at the first query and holds it for the entire transaction—preventing non-repeatable and phantom reads cleanly via MVCC, though disjoint write skew can still slip through.\n3. **Serializable (Postgres SSI):** Uses Serializable Snapshot Isolation (SSI) predicate locks to track read/write dependency cycles and aborts conflicting transactions with SQLSTATE `40001`.",
            comparisonTable: {
              title: "The Classic ANSI SQL Isolation Level vs Concurrency Anomaly Matrix",
              headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read", "Write Skew / Anomaly", "Default In"],
              rows: [
                ["Read Uncommitted", "Possible (can read uncommitted dirty data)", "Possible", "Possible", "Possible", "Rarely used; dirty logging only"],
                ["Read Committed", "PREVENTED", "Possible (re-reading row sees committed changes)", "Possible", "Possible", "PostgreSQL, Oracle, SQL Server"],
                ["Repeatable Read", "PREVENTED", "PREVENTED (row values frozen for txn duration)", "Possible (in ANSI; prevented via MVCC in Postgres/InnoDB)", "Possible (Snapshot Isolation Write Skew)", "MySQL InnoDB default"],
                ["Serializable", "PREVENTED", "PREVENTED", "PREVENTED", "PREVENTED (true serial execution guarantee)", "SQLite default, highest financial grade"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Setting Isolation Level in a Transaction:\nBEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;\n\nSELECT balance FROM accounts WHERE user_id = 101; -- $500\n\n-- Concurrent transaction updates account 101 balance to $300 and commits.\n\n-- Re-reading inside same transaction:\nSELECT balance FROM accounts WHERE user_id = 101; -- Still returns $500! (Repeatable Read snapshot)\n\nCOMMIT;\n\n-- In PostgreSQL: Serializable uses SSI (Serializable Snapshot Isolation)\nBEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;\n-- If conflicting concurrent write occurs, Postgres aborts with:\n-- ERROR: could not serialize access due to read/write dependencies among transactions\nCOMMIT;",
              explanation:
                "`REPEATABLE READ` freezes the `accounts` snapshot so re-reading `user_id = 101` still returns `$500`. `SERIALIZABLE` adds conflict detection across reads and writes, aborting unsafe overlaps with `40001` so the caller can retry."
            },
            tradeoffs:
              "• **`Read Committed`:** High throughput with zero serialization aborts, yet multi-statement reads inside one transaction can see shifting data.\n• **`Repeatable Read`:** Consistent reporting snapshots without blocking writers, yet can still hit Write Skew (or `40001` update-conflict errors in Postgres if two txns modify the same row).\n• **`Serializable`:** Mathematically prevents all concurrency anomalies, yet requires application retry loops whenever `40001 serialization_failure` occurs.",
            importantTakeaways: [
              "PostgreSQL defaults to `Read Committed` (fresh snapshot per statement); MySQL InnoDB defaults to `Repeatable Read`.",
              "`Repeatable Read` freezes one transaction snapshot (preventing non-repeatable & phantom reads in Postgres MVCC), yet still permits **Write Skew**.",
              "Always pair `SERIALIZABLE` (or `REPEATABLE READ` writes) with an application retry loop for SQLSTATE `40001`."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between a Non-Repeatable Read and a Phantom Read?",
                answer: "A Non-Repeatable Read happens when Transaction 2 *updates* or *deletes* a specific row Transaction 1 already read, so T1 sees different values on re-read. A Phantom Read happens when T2 *inserts* new rows matching T1's `WHERE` range, causing new \"ghost\" rows to appear on re-read."
              },
              {
                question: "How does MVCC (Multi-Version Concurrency Control) implement non-blocking reads?",
                answer: "MVCC keeps historical row versions tagged with transaction IDs (`xmin`/`xmax` in Postgres, Undo Logs in InnoDB). Readers simply view versions committed before their snapshot timestamp without taking shared read locks that block writers."
              }
            ],
            usedInProduction:
              "Reporting exports run inside `REPEATABLE READ READ ONLY` transactions for consistent point-in-time totals, while banking ledgers use `SERIALIZABLE` (or explicit `FOR UPDATE` locking) with automatic retry wrappers.",
            relatedTopics: ["Pessimistic vs Optimistic Locking", "ACID Properties", "Deadlocks & MVCC"]
          }
        }
      ]
    }
  ]
};
