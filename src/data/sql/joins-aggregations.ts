import { Category } from "@/types";

export const sqlJoinsAggregationsCategory: Category = {
  id: "sql-joins-aggregations",
  title: "Joins, Aggregations & Grouping",
  icon: "🔗",
  subTopics: [
    {
      id: "sql-joins",
      title: "Advanced Joins, Physical Algorithms & Grouping",
      questions: [
        {
          id: "sql-joins-matrix",
          question: "What are the differences between INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN, and CROSS JOIN?",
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
        },
        {
          id: "sql-self-joins-hierarchy",
          question: "What is a Self-Join and how do you query hierarchical data like Employee-Manager reporting trees?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A Self-Join joins a table to itself using two different aliases—such as `employees emp` and `employees mgr`—so each row can look up its parent row within the same table.",
            mentalModel:
              "Picture all employees standing in one room. Asking everyone to stand next to their direct manager is a self-join: both people come from the same group, so you give them two role badges (`emp` and `mgr`) to tell them apart.",
            whatItIs:
              "A self-join is simply a standard `INNER` or `LEFT JOIN` where both sides point to the same table under separate aliases.\n\n**Step-by-Step on a 3-Row `employees` Table:**\n• `(id=1, name='Alice', manager_id=NULL, salary=200k)`\n• `(id=2, name='Bob', manager_id=1, salary=150k)`\n• `(id=3, name='Carol', manager_id=2, salary=160k)`\n1. **Direct Manager Lookup (1 Level):** Joining `employees emp LEFT JOIN employees mgr ON emp.manager_id = mgr.id` pairs `Bob -> Alice` and `Carol -> Bob`, while keeping `Alice -> NULL` because we used `LEFT JOIN`.\n2. **Comparing Employee vs Manager:** Adding `WHERE emp.salary > mgr.salary` immediately finds `Carol` ($160k > Bob's $150k).\n3. **Arbitrary Tree Depth:** A plain self-join handles a fixed number of levels (1 join per hop). When org charts have unknown depth, switch to a `WITH RECURSIVE` CTE that walks down from the CEO (`manager_id IS NULL`) level by level.",
            whyItExists:
              "Hierarchies such as employees and managers, category trees, and comment reply threads naturally reference another row of the exact same type. Self-joins let you query those parent-child links without duplicating parent fields on every child row.",
            comparisonTable: {
              title: "Hierarchical Query Techniques: Self-Join vs Recursive CTE vs Nested Sets",
              headers: ["Technique", "Max Depth Supported", "Query Complexity", "Performance on Write / Update", "Best Use Case"],
              rows: [
                ["Single Self-Join", "Fixed depth (1 level: Direct Manager)", "Very simple (standard SQL join)", "Optimal (zero write overhead)", "Direct manager lookups, parent category names"],
                ["Multi-Level Self-Join", "Fixed depth (e.g., 3 levels: Manager → Director → VP)", "Moderate (requires N joins with N aliases)", "Fast reads, zero write overhead", "Fixed corporate hierarchies of known depth"],
                ["Recursive CTE (WITH RECURSIVE)", "Arbitrary / Infinite depth", "Moderate (standard SQL:1999 syntax)", "Optimal on writes; handles dynamic trees", "Full organizational charts, graph traversal, BOM"],
                ["Nested Sets / Closure Table", "Arbitrary depth in single SELECT", "High (complex inserts/deletes)", "Slow on writes; blazing fast reads", "Read-heavy e-commerce product category trees"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Basic Self-Join: Employee and Direct Manager Name\nSELECT \n    emp.name AS employee_name,\n    emp.title AS role,\n    COALESCE(mgr.name, 'TOP EXECUTIVE') AS manager_name\nFROM employees emp\nLEFT JOIN employees mgr ON emp.manager_id = mgr.id;\n\n-- 2. Interview Classic: Employees who earn MORE than their Manager\nSELECT \n    emp.name AS employee_name,\n    emp.salary AS employee_salary,\n    mgr.name AS manager_name,\n    mgr.salary AS manager_salary\nFROM employees emp\nINNER JOIN employees mgr ON emp.manager_id = mgr.id\nWHERE emp.salary > mgr.salary;",
              explanation:
                "Query 1 uses `LEFT JOIN` so the CEO (`manager_id IS NULL`) stays in the result as `'TOP EXECUTIVE'`. Query 2 uses `INNER JOIN` to compare each employee's salary directly against their manager's."
            },
            tradeoffs:
              "• **Advantage:** Zero extra tables or write maintenance—simply store one `parent_id` column and index it.\n• **Limitation:** Self-joins only fetch a fixed depth per join; deep graphs require `WITH RECURSIVE` or a Closure Table.\n• **Pitfall:** Using `INNER JOIN` instead of `LEFT JOIN` silently drops top-level root nodes (`manager_id IS NULL`), and missing an index on `manager_id` turns lookups into slow full scans.",
            importantTakeaways: [
              "Always alias both copies of the table (`emp` and `mgr`) so column references stay unambiguous.",
              "Use `LEFT JOIN` when root nodes (`manager_id IS NULL`) must appear in the output.",
              "Use `WITH RECURSIVE` for arbitrary depth, and add a cycle guard or depth limit so bad data cannot loop forever."
            ],
            followUpQuestions: [
              {
                question: "Why must you use a LEFT JOIN instead of an INNER JOIN for Employee-Manager hierarchies?",
                answer: "Because top-level executives like the CEO have `manager_id = NULL`. An `INNER JOIN` fails to match `NULL` and silently drops them from the output."
              },
              {
                question: "How do you prevent infinite loops in WITH RECURSIVE if a data bug creates Alice -> Bob -> Alice?",
                answer: "In PostgreSQL 14+, add `CYCLE id SET is_cycle USING path`. Across all SQL engines, maintain a visited path array (`WHERE NOT (e.id = ANY(path))`) and cap recursion depth (`WHERE depth < 20`)."
              }
            ],
            usedInProduction:
              "E-commerce category breadcrumbs (`Electronics > Computers > Laptops`), org-chart APIs, and threaded forum comments rely on indexed `parent_id` self-joins and recursive CTEs.",
            relatedTopics: ["Recursive CTEs", "SQL Joins", "Tree Structures in SQL"]
          }
        },
        {
          id: "sql-physical-join-algorithms",
          question: "What is the difference between Nested Loop Join, Hash Join, and Merge Join in database query engines?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Nested Loop Join iterates one input and looks up matches in the other via an index (great for small sets). Hash Join builds an in-memory hash table on the smaller input for large unsorted equality joins, while Merge Join walks two pre-sorted inputs together like a zipper.",
            mentalModel:
              "Nested Loop is looking up 5 friends' names in an indexed phonebook. Hash Join is sorting all spices into labeled jars first so you can grab matches in one pass. Merge Join is zipping two jackets whose teeth are already lined up in order.",
            whatItIs:
              "When you write `JOIN`, the database optimizer picks one of three physical algorithms depending on row counts, indexes, and sort order.\n\n**How Each Algorithm Works (`customers` JOIN `orders`):**\n1. **Nested Loop Join:** Takes each matching row from the outer table and probes an index on the inner table (`O(N log M)`). Ideal when `WHERE customer_id = 42` returns just a handful of rows.\n2. **Hash Join:** Reads the smaller table into an in-memory hash map keyed on `user_id`, then streams the larger table once (`O(N + M)`). Fastest for large unsorted tables joined with `=`.\n3. **Merge Join (Sort-Merge):** Walks two sorted streams with two pointers side by side (`O(N + M)` if already indexed/sorted). Uses minimal RAM and works for both equality and range joins.\n\n**Concrete Optimizer Choice:**\nFetching orders for **1 user** picks **Nested Loop** (`< 1 ms` index seek). Joining **all 10k users** with **10M orders** picks **Hash Join** so it doesn't do 10k separate index jumps.",
            whyItExists:
              "No single join strategy wins everywhere. A Nested Loop that flies for 10 rows collapses on 1 million rows, while building a hash table for a 1-row lookup wastes memory. The Cost-Based Optimizer estimates data size to choose the cheapest plan.",
            internalWorking:
              "1. **Cost Estimation:** The planner reads table statistics (`pg_statistic` / histograms) to estimate how many rows survive `WHERE` filters.\n2. **Memory Budget (`work_mem`):** Hash Joins try to keep the build-side hash table inside RAM (`work_mem`).\n3. **Grace Hash Join (Disk Spill):** If the build table exceeds `work_mem`, the engine partitions both tables into temporary hash buckets on SSD and joins each bucket in chunks—degrading query latency 5x–20x.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Physical Join Algorithms",
              headers: ["Algorithm", "Time Complexity", "Memory Required", "Requires Sorted Input?", "Requires Index on Inner Table?", "Optimal Use Case"],
              rows: [
                ["Nested Loop Join", "O(N × log M) with index; O(N × M) without", "Minimal (O(1) memory)", "No", "YES (index seek on inner table is mandatory for scale)", "One small table joined to a large indexed table"],
                ["Hash Join", "O(N + M) linear", "High (O(M) memory in work_mem for build table)", "No", "No (indexes not required)", "Large unsorted datasets with equality joins (=)"],
                ["Merge Join (Sort-Merge)", "O(N + M) (or O(N log N + M log M) if sorting required)", "Minimal (streaming, constant memory)", "YES (both inputs must be pre-sorted on join key)", "Beneficial if index provides natural sort order", "Very large datasets already sorted on join keys"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Forcing/Observing Hash Join in PostgreSQL:\nEXPLAIN ANALYZE\nSELECT u.name, o.total_amount\nFROM users u\nJOIN orders o ON u.id = o.user_id;\n-- Plan Output snippet:\n-- -> Hash Join (cost=210.00..540.00 rows=5000 width=45)\n--      Hash Cond: (o.user_id = u.id)\n--      -> Seq Scan on orders o\n--      -> Hash (cost=120.00..120.00 rows=1000 width=32)\n--           -> Seq Scan on users u\n\n-- 2. What happens when Hash Join exceeds work_mem:\n-- Database spills hash partitions to temporary disk files (Batch Hash Join), degrading throughput 10x!",
              explanation:
                "`EXPLAIN ANALYZE` shows PostgreSQL hashing the smaller `users` table first (`Hash`) and streaming `orders` through it (`Hash Join`). Watch for `Batches: > 1` in `EXPLAIN ANALYZE` as a sign of temp disk spills."
            },
            tradeoffs:
              "• **Nested Loop:** Minimal memory and instant first-row latency (`LIMIT 10`), but terrible without an index on the inner join key.\n• **Hash Join:** Blazing `O(N + M)` on large unsorted tables, but needs `work_mem` RAM and only supports `=` equality conditions.\n• **Merge Join:** Constant streaming memory and great for sorted `ORDER BY` outputs, but pays an upfront sort cost if inputs aren't already index-ordered.",
            importantTakeaways: [
              "Small outer table + indexed inner table -> **Nested Loop**; large unsorted equality join -> **Hash Join**; pre-sorted streams -> **Merge Join**.",
              "Stale statistics can fool the planner into picking Nested Loop for 500k rows—run `ANALYZE` when plans degrade.",
              "Non-equality joins (`a.ts BETWEEN b.start AND b.end`) cannot use Hash Join."
            ],
            followUpQuestions: [
              {
                question: "What happens when a Hash Join's build table exceeds work_mem RAM (Grace Hash Join)?",
                answer: "The engine splits both inputs into temporary hash partitions written to disk and joins matching buckets one at a time. You can fix disk spills (`Batches > 1`) by tightening `WHERE` filters early or raising `work_mem` for analytical sessions."
              },
              {
                question: "Why can't a Hash Join execute inequality joins like ON o.created_at BETWEEN p.start_at AND p.end_at?",
                answer: "Hash tables only support exact key equality lookups (`=`). Range predicates (`<`, `>`, `BETWEEN`) must fall back to Nested Loop (ideally with an index or GiST range index) or Merge Join."
              }
            ],
            usedInProduction:
              "Database engineers inspect `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL to catch Nested Loop misestimates caused by stale `ANALYZE` stats and tune `work_mem` to prevent batch Hash Join disk spills.",
            relatedTopics: ["EXPLAIN ANALYZE", "SQL Indexing", "Performance Tuning"]
          }
        },
        {
          id: "sql-semi-anti-joins",
          question: "What is the difference between Semi-Joins and Anti-Joins in SQL and how do query planners optimize them?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A Semi-Join returns rows from the left table that have *at least one* match in the right table without duplicating left rows. An Anti-Join returns rows from the left table that have *zero* matches in the right table.",
            mentalModel:
              "A Semi-Join is a bouncer checking if your name is on a VIP list: once found, you walk in—even if your name was written five times, you only enter once. An Anti-Join checks a blocklist: you only enter if your name appears zero times.",
            whatItIs:
              "Semi-joins and anti-joins filter Table A based on existence in Table B while keeping Table A's exact row cardinality.\n\n**Concrete Example (`customers`: [1: Alice], `orders`: [101: Alice, 102: Alice, 103: Alice]):**\n1. **Standard `INNER JOIN`:** Outputs **3 duplicate Alice rows**—forcing you to add an expensive `DISTINCT`.\n2. **Semi-Join (`WHERE EXISTS` or `WHERE id IN`):** Checks `orders` for Alice, stops immediately on order `101`, and emits **1 Alice row**.\n3. **Anti-Join (`WHERE NOT EXISTS` or `LEFT JOIN ... WHERE o.id IS NULL`):** Returns only customers with **0 orders**—and unlike `NOT IN`, `NOT EXISTS` never breaks if `orders.customer_id` contains `NULL`.",
            whyItExists:
              "Developers often write `SELECT DISTINCT c.* FROM customers c JOIN orders o ...` just to check whether a customer has ordered. That forces the engine to join millions of order rows and sort/hash them just to throw away duplicates, whereas a Semi-Join short-circuits on the first match.",
            internalWorking:
              "1. **Subquery Unnesting:** Modern planners (PostgreSQL, MySQL 8.0+, Oracle) rewrite `WHERE EXISTS (...)` and `WHERE id IN (...)` into dedicated physical operators: `Hash Semi Join`, `Merge Semi Join`, or `Nested Loop Semi Join`.\n2. **Early Short-Circuit:** Unlike an inner join that must scan every matching order for Alice, a Semi-Join stops probing Alice's orders as soon as the first match is found.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Semi-Join vs Anti-Join vs Standard Joins",
              headers: ["Join Primitive", "Core Logic", "Row Duplication Risk?", "Standard SQL Syntax", "Underlying Execution Plan"],
              rows: [
                ["Semi-Join", "Returns left rows with >= 1 match in right table", "Zero duplication (never duplicates left rows)", "WHERE EXISTS (subquery) or WHERE id IN (subquery)", "Hash Semi-Join / Nested Loop Semi-Join"],
                ["Anti-Join", "Returns left rows with 0 matches in right table", "Zero duplication", "WHERE NOT EXISTS (subquery) or LEFT JOIN ... WHERE right.id IS NULL", "Hash Anti-Join / Merge Anti-Join"],
                ["Inner Join", "Returns matching pairs from both sides", "YES (multiplies left rows by right match count)", "FROM a INNER JOIN b ON a.id = b.a_id", "Inner Hash Join / Nested Loop Join"],
                ["Left Outer Join", "Preserves all left rows, NULL on right if unmatched", "YES (multiplies left rows if right has duplicates)", "FROM a LEFT JOIN b ON a.id = b.a_id", "Left Hash Join"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Semi-Join (Find customers who have placed at least 1 order):\n-- Won't duplicate customer rows even if they placed 500 orders!\nSELECT c.id, c.name\nFROM customers c\nWHERE EXISTS (\n    SELECT 1 \n    FROM orders o \n    WHERE o.customer_id = c.id\n);\n\n-- 2. Anti-Join (Find customers who have NEVER placed an order):\nSELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n    SELECT 1 \n    FROM orders o \n    WHERE o.customer_id = c.id\n);",
              explanation:
                "`EXISTS` stops on the first order per customer without multiplying rows, while `NOT EXISTS` returns unmatched customers safely even if `orders.customer_id` contains `NULL`s."
            },
            tradeoffs:
              "• **Advantage:** Zero duplicate rows, no `DISTINCT` sort penalty, and early termination on the first match.\n• **Limitation:** You cannot select columns from the right-hand table in `EXISTS` (because it only checks existence); use a join or lateral join if you need columns from Table B.\n• **Pitfall:** Replacing `NOT EXISTS` with `NOT IN` silently returns zero rows if the subquery emits any `NULL`.",
            importantTakeaways: [
              "Use `EXISTS` instead of `SELECT DISTINCT ... JOIN` when you only need rows from the left table.",
              "Use `NOT EXISTS` (or `LEFT JOIN ... WHERE right_pk IS NULL`) for anti-joins instead of `NOT IN`.",
              "Modern optimizers automatically turn `EXISTS` / `NOT EXISTS` into `Hash Semi Join` and `Hash Anti Join` plans."
            ],
            followUpQuestions: [
              {
                question: "Can query planners convert an IN subquery into a Semi-Join?",
                answer: "Yes. PostgreSQL and MySQL 8.0+ unnest `WHERE id IN (SELECT user_id FROM orders)` into a physical Semi-Join automatically, avoiding row-by-row re-execution."
              },
              {
                question: "Does Postgres evaluate expressions like SELECT 1 / 0 inside EXISTS (SELECT 1 / 0 FROM orders)?",
                answer: "Yes, in `EXISTS`, the engine ignores the select list and never triggers `1 / 0` division-by-zero because it only tests whether a matching row exists—though `SELECT 1` remains the clearest convention."
              }
            ],
            usedInProduction:
              "Authorization engines check whether a user belongs to at least one role granting a permission via Semi-Joins (`EXISTS`), while cleanup jobs purge orphaned accounts with Anti-Joins (`NOT EXISTS`).",
            relatedTopics: ["NOT IN vs NOT EXISTS", "SQL Joins Matrix", "Query Optimization"]
          }
        },
        {
          id: "sql-group-by-rollup",
          question: "What is the difference between GROUP BY, ROLLUP, and CUBE in SQL?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "`GROUP BY (a, b)` computes aggregates for each unique `(a, b)` pair. `ROLLUP(a, b)` adds hierarchical subtotals from right to left plus a grand total, while `CUBE(a, b)` generates all `2^N` possible combinations of the columns.",
            mentalModel:
              "`GROUP BY` gives you sales by `(Year, Region)`. `ROLLUP` gives `(Year, Region)`, `(Year Subtotal)`, and `(Grand Total)`—like a structured financial outline. `CUBE` adds `(Region Subtotal)` too, giving every possible cross-tab slice.",
            whatItIs:
              "`ROLLUP` and `CUBE` are `GROUP BY` extensions that produce multiple aggregation levels in a single table scan instead of chaining separate `GROUP BY` queries with `UNION ALL`.\n\n**Concrete Example (`region`, `category` = 2 columns):**\n1. **`GROUP BY (region, category)`:** Emits 1 level: `(US, Books)`, `(EU, Books)`.\n2. **`GROUP BY ROLLUP(region, category)`:** Emits **3 hierarchical levels** (peeling off columns from right to left):\n   • `(region, category)` — detail rows\n   • `(region, NULL)` — subtotal per region\n   • `(NULL, NULL)` — grand total\n3. **`GROUP BY CUBE(region, category)`:** Emits **all `2² = 4` levels**: `(region, category)`, `(region, NULL)`, `(NULL, category)`, and `(NULL, NULL)`.",
            whyItExists:
              "Executive dashboards and accounting reports routinely need line-item totals, regional subtotals, and a grand total together. Running three separate `GROUP BY` queries and stitching them with `UNION ALL` scans the table three times instead of once.",
            comparisonTable: {
              title: "Head-to-Head Comparison: GROUP BY vs ROLLUP vs CUBE",
              headers: ["Feature / Clause", "GROUP BY (a, b)", "GROUP BY ROLLUP (a, b)", "GROUP BY CUBE (a, b)"],
              rows: [
                ["Grouping Levels Generated", "1 level: (a, b)", "3 levels: (a, b), (a), ()", "4 levels: (a, b), (a), (b), ()"],
                ["Hierarchy Type", "No hierarchy (flat groupings)", "Hierarchical / Directional (left-to-right)", "Multidimensional / All cross-combinations"],
                ["Grand Total Included?", "No", "Yes (represented by NULL in both columns)", "Yes (represented by NULL in all columns)"],
                ["Complexity / Row Count", "N distinct pairs", "N + distinct(a) + 1", "2^N combinations"],
                ["Typical Use Case", "Standard operational reporting", "Time-series (Year → Quarter → Month)", "OLAP cubes & multifaceted analytics dashboards"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ROLLUP example for sales reporting:\nSELECT \n    COALESCE(department, 'ALL DEPARTMENTS') AS department,\n    COALESCE(job_title, 'ALL ROLES') AS job_title,\n    SUM(salary) AS total_payroll\nFROM employees\nGROUP BY ROLLUP(department, job_title);\n\n-- Produces:\n-- 1. Detailed: (Engineering, Senior Dev, $240k)\n-- 2. Subtotal: (Engineering, ALL ROLES,  $500k)\n-- 3. Grand Total: (ALL DEPARTMENTS, ALL ROLES, $1.2M)",
              explanation:
                "`ROLLUP(department, job_title)` computes every `(department, job_title)` bucket, a subtotal row per `department`, and one grand total row in a single scan. `COALESCE` replaces synthetic `NULL` subtotal markers with readable labels."
            },
            tradeoffs:
              "• **Advantage:** Single-pass aggregation eliminates multiple scans and simplifies reporting SQL.\n• **Limitation of `CUBE`:** Column combinations grow exponentially (`2^N`): `CUBE` on 6 columns computes 64 grouping sets at once, spiking CPU and memory.\n• **Pitfall:** Subtotal rows use `NULL` for rolled-up columns, which collides with real `NULL` values in data unless you check `GROUPING(col)`.",
            importantTakeaways: [
              "`ROLLUP(a, b)` produces `N + 1` hierarchical levels (`(a, b)`, `(a)`, `()`); column order matters.",
              "`CUBE(a, b)` produces all `2^N` combinations; use `GROUPING SETS (...)` when you only want specific slices.",
              "Use `GROUPING(col) = 1` to tell synthetic subtotal `NULL`s apart from genuine `NULL` data values."
            ],
            followUpQuestions: [
              {
                question: "How do you distinguish a real NULL category from a synthetic subtotal NULL generated by ROLLUP?",
                answer: "Use the `GROUPING(col)` function. It returns `1` when the `NULL` represents a rolled-up subtotal/grand-total row, and `0` when the value comes from actual table data."
              },
              {
                question: "How can you compute only specific subtotals without paying for all 2^N combinations in CUBE?",
                answer: "Use `GROUP BY GROUPING SETS ((region, category), (region), ())` to list the exact grouping levels you need in one scan."
              }
            ],
            usedInProduction:
              "ERP and finance systems run nightly `ROLLUP` queries over ledger entries to generate department subtotals and company-wide balance sheets in a single pass.",
            relatedTopics: ["Window Functions", "GROUP BY & HAVING", "Performance & Indexing"]
          }
        },
        {
          id: "sql-cross-apply-lateral",
          question: "What is the difference between CROSS JOIN, CROSS APPLY (SQL Server), and LATERAL JOIN (PostgreSQL)?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A standard `CROSS JOIN` evaluates both sides independently. `LATERAL JOIN` (PostgreSQL/MySQL 8+) and `CROSS APPLY` (SQL Server/Oracle) act like a per-row loop, allowing the right-hand subquery to reference columns from the left table.",
            mentalModel:
              "`CROSS JOIN` is two people reading completely separate books and pairing every page. `LATERAL` / `CROSS APPLY` is the second person picking up a custom book chosen specifically based on the customer ID the first person just handed them.",
            whatItIs:
              "Normally, a subquery inside a `FROM` or `JOIN` clause cannot see columns from earlier tables in the same `FROM` list. Adding `LATERAL` (or `CROSS APPLY` in SQL Server) unlocks left-to-right column correlation.\n\n**How It Works Step-by-Step (`Latest 2 Orders Per Active Customer`):**\n1. **Outer scan picks a customer row:** Say `customer_id = 42`.\n2. **Inner lateral subquery runs for that row:** `SELECT * FROM orders o WHERE o.customer_id = c.id ORDER BY o.created_at DESC LIMIT 2`.\n3. **Multiple columns and rows returned:** Unlike a scalar subquery in `SELECT` (limited to 1 value), `LATERAL` can emit multiple columns (`order_id`, `total_amount`, `created_at`) and `0`, `1`, or `N` rows per customer.\n4. **Keeping customers with 0 orders:** Use `LEFT JOIN LATERAL (...) ON true` (or `OUTER APPLY` in SQL Server) instead of `CROSS JOIN LATERAL`.",
            whyItExists:
              "Fetching \"Top N items per parent\" for a filtered subset of parents or unpacking per-row JSON arrays (`jsonb_array_elements`) cannot be done cleanly with a standard `JOIN` or scalar `SELECT` subquery. `LATERAL` expresses correlated top-N lookups and table-valued functions cleanly.",
            comparisonTable: {
              title: "Head-to-Head Comparison: CROSS JOIN vs LATERAL / CROSS APPLY",
              headers: ["Feature / Dimension", "CROSS JOIN", "LATERAL JOIN (PostgreSQL) / CROSS APPLY (SQL Server)", "Subquery in SELECT"],
              rows: [
                ["Left Column Correlation", "NO: Right side cannot reference columns from left side", "YES: Right side can reference any column from preceding tables", "YES: Correlated subquery in SELECT"],
                ["Multiple Columns Emitted", "Yes", "Yes (can emit entire tuples and rows)", "NO: Must be scalar (single value only)"],
                ["Multiple Rows Emitted", "Yes", "Yes (can emit 0, 1, or N rows per left row)", "NO: Error if > 1 row returned"],
                ["Table-Valued Functions", "Cannot pass left column as function parameter", "Can pass left columns as arguments (e.g., string_split, jsonb_to_recordset)", "Cannot return multiple columns/rows"],
                ["Outer / Optional Variant", "None", "LEFT JOIN LATERAL (Postgres) / OUTER APPLY (SQL Server)", "N/A"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Find Top 2 Most Recent Orders for EVERY Customer using LATERAL (PostgreSQL):\nSELECT \n    c.id AS customer_id,\n    c.name,\n    recent_orders.order_id,\n    recent_orders.total_amount,\n    recent_orders.created_at\nFROM customers c\nCROSS JOIN LATERAL (\n    -- Right subquery references 'c.id' from the left table!\n    SELECT o.order_id, o.total_amount, o.created_at\n    FROM orders o\n    WHERE o.customer_id = c.id\n    ORDER BY o.created_at DESC\n    LIMIT 2\n) AS recent_orders;\n\n-- In SQL Server, the identical logic uses 'CROSS APPLY':\n-- FROM customers c CROSS APPLY (SELECT TOP 2 ... WHERE o.customer_id = c.id ORDER BY created_at DESC) recent_orders;",
              explanation:
                "Because of `LATERAL`, the subquery safely references `c.id` and uses `ORDER BY ... LIMIT 2` per customer. Use `LEFT JOIN LATERAL (...) ON true` if you still want customers who have zero orders."
            },
            tradeoffs:
              "• **Advantage:** Blazing fast when querying a small outer set (e.g., 50 active VIP customers) paired with a composite index `(customer_id, created_at DESC)`—executes 50 tiny index seeks instead of scanning the entire `orders` table.\n• **Pitfall:** Without an index on the correlated column, `LATERAL` degrades into an unindexed nested loop (`O(N × M)`).\n• **Alternative:** When fetching Top-N across *all* millions of rows in a table, a `ROW_NUMBER()` window function in a CTE often beats `LATERAL`.",
            importantTakeaways: [
              "`LATERAL` (Postgres/MySQL 8+) and `APPLY` (SQL Server) let a `FROM`-clause subquery reference columns from preceding tables.",
              "`CROSS JOIN LATERAL` / `CROSS APPLY` acts like `INNER JOIN` (drops unmatched left rows); `LEFT JOIN LATERAL ... ON true` / `OUTER APPLY` preserves them.",
              "Always pair `LATERAL (... LIMIT N)` with a matching composite index `(join_col, sort_col DESC)`."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between CROSS APPLY and OUTER APPLY in SQL Server?",
                answer: "`CROSS APPLY` behaves like an `INNER JOIN`: if the right subquery returns 0 rows, the left row is dropped. `OUTER APPLY` behaves like a `LEFT JOIN`: it keeps the left row with `NULL`s for the right columns."
              },
              {
                question: "When should you pick a ROW_NUMBER() Window CTE vs LEFT JOIN LATERAL (... LIMIT 3)?",
                answer: "Pick `LEFT JOIN LATERAL (... LIMIT 3)` when your outer query filters down to a small number of parent rows and you have an index on `(parent_id, sort_col)`. Pick `ROW_NUMBER()` when scanning the whole table across all parents at once."
              }
            ],
            usedInProduction:
              "PostgreSQL services use `LATERAL` joins with `jsonb_array_elements()` to unpack nested JSON arrays into relational rows and to fetch latest N activity events per dashboard account.",
            relatedTopics: ["Window Functions", "Physical Join Algorithms", "Subqueries vs Joins"]
          }
        },
        {
          id: "sql-conditional-aggregation",
          question: "How does Conditional Aggregation with CASE WHEN work, and how does it compare to PIVOT?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Conditional Aggregation puts a `CASE WHEN` expression inside `SUM()`, `COUNT()`, or `AVG()` to pivot row categories into separate columns in a single portable table scan—unlike vendor-specific `PIVOT` syntax.",
            mentalModel:
              "Imagine sorting incoming mail into three baskets (Bills, Ads, Letters). Instead of reading the entire stack three separate times, you keep all three baskets on the desk and drop each envelope into the right one in a single pass.",
            whatItIs:
              "Conditional aggregation lets one query compute multiple filtered metrics side by side without running multiple scans or vendor-locked `PIVOT` operators.\n\n**Concrete Example (`orders` = [Jan $100 PAID, Jan $50 REFUNDED, Feb $200 PAID]):**\n1. **Group by month:** `GROUP BY month` forms two buckets (`Jan`, `Feb`).\n2. **Filter inside the aggregate:** `SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END)` evaluates each row's `status` and feeds only matching amounts into `SUM`.\n3. **Single-pass result:**\n   • `Jan`: `paid = $100`, `refunded = $50`\n   • `Feb`: `paid = $200`, `refunded = $0`\n4. **PostgreSQL `FILTER` shorthand:** Postgres and SQLite also support `SUM(amount) FILTER (WHERE status = 'PAID')`, which compiles identically and reads even cleaner.",
            whyItExists:
              "Native `PIVOT` syntax differs across SQL Server/Oracle, Snowflake, and MySQL (which has no `PIVOT` keyword at all). Conditional aggregation works identically across every SQL database and executes in one linear scan.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Conditional Aggregation vs Native PIVOT vs FILTER clause",
              headers: ["Technique", "SQL Standard / Portability", "Dynamic Columns Support", "Ease of Reading", "Performance"],
              rows: [
                ["SUM(CASE WHEN ...)", "100% Universal (Postgres, MySQL, Oracle, SQLite, BigQuery)", "Requires explicit columns (or dynamic SQL)", "High, transparent logic", "Fast: single sequential table scan"],
                ["PostgreSQL FILTER clause", "SQL:2003 standard (`SUM(val) FILTER (WHERE ...)`), Postgres/SQLite", "Requires explicit columns", "Highest readability", "Optimal (evaluated directly in C engine)"],
                ["Native PIVOT operator", "Vendor-specific (SQL Server, Oracle, Snowflake)", "Requires explicit list of values in IN clause", "Can be verbose and rigid", "Fast; internally rewritten to conditional aggregation"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Transposing Monthly Sales from Rows into Columns:\nSELECT \n    sales_rep,\n    -- Conditional aggregation for each month:\n    SUM(CASE WHEN EXTRACT(MONTH FROM sale_date) = 1 THEN amount ELSE 0 END) AS jan_sales,\n    SUM(CASE WHEN EXTRACT(MONTH FROM sale_date) = 2 THEN amount ELSE 0 END) AS feb_sales,\n    SUM(CASE WHEN EXTRACT(MONTH FROM sale_date) = 3 THEN amount ELSE 0 END) AS mar_sales,\n    SUM(amount) AS q1_total_sales\nFROM sales\nWHERE sale_date >= '2024-01-01' AND sale_date < '2024-04-01'\nGROUP BY sales_rep;\n\n-- In PostgreSQL 9.4+, using the modern FILTER clause:\nSELECT \n    department,\n    COUNT(*) AS total_staff,\n    COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active_staff,\n    COUNT(*) FILTER (WHERE remote = TRUE) AS remote_staff\nFROM employees\nGROUP BY department;",
              explanation:
                "The first query pivots Q1 monthly sales into `jan_sales`, `feb_sales`, and `mar_sales` columns in one scan across all databases. The second shows PostgreSQL's cleaner `FILTER (WHERE ...)` equivalent."
            },
            tradeoffs:
              "• **Advantage:** 100% portable across SQL engines and computes any number of breakdown columns in one scan.\n• **Limitation:** Output column names must be fixed when writing the SQL query—SQL cannot invent arbitrary new columns dynamically from unknown row values without dynamic SQL or application-side pivoting.\n• **Pitfall:** Writing `COUNT(CASE WHEN ... THEN 1 ELSE 0 END)` counts `0` as a non-null value and returns the total row count! Either omit `ELSE 0` for `COUNT` or use `SUM(CASE ... THEN 1 ELSE 0 END)`.",
            importantTakeaways: [
              "Use `SUM(CASE WHEN cond THEN 1 ELSE 0 END)` for portable conditional counts, or `COUNT(*) FILTER (WHERE cond)` in PostgreSQL/SQLite.",
              "Never write `ELSE 0` inside `COUNT(CASE ...)` because `COUNT` counts every non-null value, including `0`.",
              "A single conditional-aggregation scan is far faster than running multiple `LEFT JOIN` subqueries per metric."
            ],
            followUpQuestions: [
              {
                question: "Why should you use ELSE 0 in SUM(CASE...) but omit ELSE in COUNT(CASE...)?",
                answer: "`SUM` adds numbers together, so `ELSE 0` keeps groups without matches at `0` instead of `NULL`. `COUNT` counts every non-null value—including `0`—so omitting `ELSE` makes unmatched rows evaluate to `NULL` and get ignored by `COUNT`."
              },
              {
                question: "How do you pivot data when the output column names are dynamic and unknown upfront?",
                answer: "Standard SQL queries require a fixed column schema at compile time. Either return grouped `(category, total)` rows and pivot them in your backend/UI layer, or generate the `CASE WHEN` query dynamically in application code."
              }
            ],
            usedInProduction:
              "SaaS analytics pipelines run nightly conditional-aggregation queries to output active users, trial conversions, and churn counts by plan tier in one database pass.",
            relatedTopics: ["GROUP BY & ROLLUP", "Window Functions", "Query Optimization"]
          }
        },
        {
          id: "sql-purchases-exceeded-10k",
          question: "Find users whose purchases exceeded ₹10,000 in a selected month last year — write SQL & Spring Data JPA queries, and explain pagination strategies for millions of records.",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer:
              "Filter the month using index-friendly range bounds (`purchase_date >= :start AND purchase_date < :end`), group by user with `HAVING SUM(amount) > 10000`, project into a Spring Data JPA DTO record, and paginate large result sets with Keyset (Cursor) pagination instead of `OFFSET`.",
            mentalModel:
              "Think of auditing receipts for October: you flip straight to the October folder (date-range index), total each customer's receipts (`GROUP BY` + `HAVING`), and—if there are thousands of pages—use a bookmark (`last_spent, last_id`) to turn to the next page instead of recounting from page 1 every time.",
            whatItIs:
              "This end-to-end backend task combines query tuning, ORM projection, and scalable pagination.\n\n**Step-by-Step Solution:**\n1. **Sargable SQL Filtering:** Never wrap `purchase_date` in `YEAR()` or `MONTH()`, which disables indexes. Use half-open bounds `purchase_date >= '2025-10-01' AND purchase_date < '2025-11-01'` backed by a composite index `(purchase_date, user_id, amount)`.\n2. **Group & Threshold:** Group by `u.id, u.name, u.email` and apply `HAVING SUM(p.amount) > 10000`.\n3. **Spring Data JPA Projection:** Project directly into an immutable Java `record HighSpenderDTO(...)` via JPQL constructor expression so Hibernate doesn't load full entity graphs.\n4. **Scaling Pagination Beyond `OFFSET`:**\n   • **`OFFSET 500000` (Slow):** Forces the database to scan and throw away 500,000 rows on every request.\n   • **Keyset / Cursor Pagination (`O(1)`):** Pass the last seen `(total_spent, user_id)` to seek straight to the next 20 rows in milliseconds.\n   • **Pre-Aggregated Rollup Table:** At tens of millions of rows/month, maintain `user_monthly_spending` via streaming CDC or nightly jobs so reads skip live `SUM()` aggregation entirely.",
            whyItExists:
              "Summing millions of historical purchase rows live or paginating deep result sets with `OFFSET` spikes database CPU and I/O until endpoints time out. Combining indexable date ranges, DTO projections, and cursor pagination keeps latency flat at any data volume.",
            comparisonTable: {
              title: "Pagination Strategies for Millions of Records Matrix",
              headers: ["Strategy", "Time Complexity", "Deep Page Latency (Page 5,000)", "Random Page Jump Support", "Drift / Duplicate Row Risk"],
              rows: [
                ["OFFSET / LIMIT", "O(N) where N = offset + limit", "High (5,000ms+ due to scanning discarded rows)", "Yes (jump directly to any page number)", "High (inserts/deletes cause shifted duplicate rows)"],
                ["Keyset / Cursor Pagination", "O(1) via B-Tree Index Seek", "Ultra-fast (<5ms consistent regardless of depth)", "No (Next / Previous cursor navigation only)", "Zero (Deterministic index boundary positioning)"],
                ["Deferred Join (Subquery ID Slice)", "O(Index Scan) + O(Rows Fetched)", "Medium (cuts data page reads, scans PK index)", "Yes", "Medium"],
                ["Materialized View / Batch Aggregation", "O(1) against pre-computed table", "Instant (<2ms)", "Yes", "Near-real-time (eventual consistency)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Projection DTO Record\npublic record HighSpenderDTO(\n    Long userId,\n    String name,\n    String email,\n    BigDecimal totalSpent\n) {}\n\n// 2. Spring Data JPA Repository\npublic interface PurchaseRepository extends JpaRepository<Purchase, Long> {\n\n    @Query(\"\"\"\n        SELECT new com.revizo.dto.HighSpenderDTO(\n            u.id, u.name, u.email, SUM(p.amount)\n        )\n        FROM Purchase p JOIN p.user u\n        WHERE p.purchaseDate >= :startDate \n          AND p.purchaseDate < :endDate\n        GROUP BY u.id, u.name, u.email\n        HAVING SUM(p.amount) > :threshold\n        ORDER BY SUM(p.amount) DESC\n    \"\"\")\n    List<HighSpenderDTO> findHighSpenders(\n        @Param(\"startDate\") LocalDateTime startDate,\n        @Param(\"endDate\") LocalDateTime endDate,\n        @Param(\"threshold\") BigDecimal threshold,\n        Pageable pageable\n    );\n}",
              explanation:
                "The JPQL query uses sargable `:startDate` / `:endDate` range boundaries, aggregates with `HAVING SUM(p.amount) > :threshold`, and projects directly into an immutable Java `record` without Hibernate dirty-checking overhead."
            },
            tradeoffs:
              "• **Keyset Pagination:** Constant sub-5ms speed and no duplicate/skipped rows when new data arrives, but supports only Next/Previous navigation (no \"Jump to Page 47\").\n• **`OFFSET` / Deferred Join:** Supports arbitrary page numbers, but degrades as `OFFSET` grows.\n• **Pre-Aggregated Rollup Table:** Instant reads (`< 2 ms`), at the cost of maintaining an async rollup pipeline.",
            importantTakeaways: [
              "Use half-open date ranges (`>= start AND < end`) instead of `EXTRACT()` or `MONTH()` so B-Tree indexes remain usable.",
              "Project aggregates directly into immutable DTO records in Spring Data JPA to avoid loading managed entities.",
              "Replace deep `OFFSET` queries with Keyset cursor pagination (`(col, id) < (:lastCol, :lastId)`) or pre-aggregated monthly tables."
            ],
            followUpQuestions: [
              {
                question: "Why should you never use EXTRACT(YEAR FROM date) = 2023 in the WHERE clause?",
                answer: "Wrapping a column in a function makes the predicate non-sargable, preventing the engine from using a standard B-Tree index on `purchase_date` and forcing a full scan. Always use range boundaries like `>= '2023-10-01' AND < '2023-11-01'`."
              },
              {
                question: "What is a Deferred Join in pagination?",
                answer: "A deferred join runs `OFFSET/LIMIT` inside a small subquery over just the primary key index (`SELECT id FROM orders ORDER BY created_at DESC LIMIT 20 OFFSET 100000`), then joins back by primary key to fetch full columns only for the 20 surviving rows."
              }
            ],
            usedInProduction:
              "Financial reporting portals and loyalty-tier engines combine indexed monthly range queries, read-only DTO projections, and pre-aggregated summary tables to serve millions of customer spend histories reliably.",
            relatedTopics: ["B-Tree Indexes", "Keyset Pagination", "Sargability", "JPQL Projections"]
          }
        }
      ]
    }
  ]
};
