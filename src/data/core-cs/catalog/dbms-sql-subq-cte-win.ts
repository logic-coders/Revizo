import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_SQL_SUBQ_CTE_WIN_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-sql-subqueries",
    title: "1. Subqueries & Predicates (Correlated, EXISTS, IN, ANY, ALL)",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Nested scalar and multi-row subqueries, correlated row-by-row evaluation, semi-join existence checks (EXISTS / NOT EXISTS with 3-valued NULL traps), and quantified comparisons (IN, ANY, ALL).",
    concepts: [
      {
        id: "dbms-sql-subqueries",
        title: "Subqueries (Scalar, Row, and Table Subqueries)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Subquery Foundations",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **subquery** (nested query) is a `SELECT` statement enclosed in parentheses inside an outer `SELECT`, `INSERT`, `UPDATE`, or `DELETE` query, returning either a **scalar** ($1 \\times 1$), **column/row**, or **derived table** result.",
        whyItExists:
          "Many business questions require comparing rows against an aggregated or dynamically computed value—such as finding employees earning above the company average—which cannot be expressed directly in a flat `WHERE` clause because aggregates cannot appear inside `WHERE`.",
        howItWorks:
          "1. **Bottom-Up Evaluation (Non-Correlated)**: The SQL engine executes the inner subquery once before evaluating the outer filter.\n2. **Result Substitution**: If it is a scalar subquery inside `WHERE salary > (...)`, the single returned constant replaces the subquery expression.\n3. **Cardinality Enforcement**: A scalar subquery in `SELECT` or `=` comparison raises a runtime error if it emits $>1$ row; returning $0$ rows evaluates to `NULL`.\n4. **Derived Table (`FROM` Subquery)**: When placed in `FROM (...) AS alias`, the inner query materializes or pipelines a virtual relation for outer joins and grouping.",
        keyDetails: [
          "**Placement Rules**: Valid in `SELECT` (scalar only), `FROM` (must have an alias in standard SQL/PostgreSQL/MySQL), `WHERE`, and `HAVING`.",
          "**No `WHERE` Aggregates**: `WHERE salary > AVG(salary)` is illegal syntax; wrapping `AVG(salary)` in a scalar subquery solves it cleanly.",
          "**Derived Table Aliasing**: Every subquery in a `FROM` clause must carry an explicit alias (`AS dept_stats`)."
        ],
        workedExample: {
          title: "Employees Earning Above Company Average Salary",
          scenario:
            "Given `Employees(emp_id, name, salary)` with `(1, 'Asha', 50000)`, `(2, 'Bikram', 70000)`, `(3, 'Charu', 90000)`, find all employees earning strictly more than the average salary.",
          expectedOutcome:
            "Inner scalar subquery computes `AVG(salary) = 70000`. Outer query checks `salary > 70000` and returns only `(3, 'Charu', 90000)`."
        },
        visual: {
          title: "Non-Correlated Scalar Subquery Execution Flow",
          caption: "The inner query runs once to produce scalar 70000, which filters the outer Employees scan.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Table: Employees (AVG = 70000)",
            beforeHeaders: ["emp_id", "name", "salary"],
            beforeRows: [
              ["1", "Asha", "50000"],
              ["2", "Bikram", "70000"],
              ["3", "Charu", "90000"]
            ],
            afterTitle: "Inner Scalar Result -> Filtered Outer Result",
            afterTables: [
              {
                name: "Step 1: Inner Subquery SELECT AVG(salary)",
                headers: ["avg_salary"],
                rows: [["70000"]]
              },
              {
                name: "Step 2: Outer WHERE salary > 70000",
                headers: ["emp_id", "name", "salary"],
                rows: [["3", "Charu", "90000"]]
              }
            ]
          },
          components: [
            { label: "Inner Scalar Query", desc: "Computes `(50000 + 70000 + 90000) / 3 = 70000` once." },
            { label: "Outer Filter", desc: "Evaluates `salary > 70000`; `70000 > 70000` is FALSE so Bikram is excluded." }
          ],
          walkthroughSteps: [
            "Execute `SELECT AVG(salary) FROM Employees` once to obtain `70000`.",
            "Substitute `70000` into the outer predicate `WHERE salary > 70000`.",
            "Scan `Employees`: Asha (50000) fails, Bikram (70000) fails strict `>`, Charu (90000) passes."
          ]
        },
        examples: [
          {
            title: "Scalar Subquery in WHERE and Derived Table in FROM",
            description: "Compare individual salaries against global average and department averages.",
            language: "sql",
            code: `-- Scalar subquery in WHERE
SELECT emp_id, name, salary
FROM Employees
WHERE salary > (SELECT AVG(salary) FROM Employees);

-- Derived table in FROM
SELECT e.name, e.salary, d.dept_avg
FROM Employees e
JOIN (
  SELECT dept_id, AVG(salary) AS dept_avg
  FROM Employees
  GROUP BY dept_id
) d ON e.dept_id = d.dept_id
WHERE e.salary > d.dept_avg;`,
            output: `emp_id | name  | salary
-------+-------+-------
3      | Charu | 90000`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ for scalar subquery + outer scan",
          timeWorst: "$O(N \\log N)$ or $O(N^2)$ if nested unindexed join",
          space: "$O(1)$ for scalar result; $O(K)$ for derived table of $K$ groups",
          notes: "Non-correlated subqueries execute once unless optimizer transforms them."
        },
        prosCons: {
          advantages: [
            "Expresses multi-step filtering cleanly inside a single declarative statement",
            "Avoids illegal aggregate expressions in WHERE clauses"
          ],
          disadvantages: [
            "Deeply nested subqueries hurt readability compared to CTEs",
            "Scalar subqueries fail at runtime if multiple rows are unexpectedly returned"
          ],
          useCases: [
            "Comparing rows against overall aggregates (AVG, MAX, MIN)",
            "Pre-aggregating summary tables in FROM before joining"
          ]
        },
        examPoints: [
          "A scalar subquery returning more than 1 row throws a cardinality violation error; returning 0 rows yields NULL.",
          "In PostgreSQL/MySQL, subqueries in the `FROM` clause MUST have an alias.",
          "Non-correlated subqueries are independent of outer columns and run bottom-up."
        ],
        relatedConceptIds: ["dbms-sql-correlated-subqueries", "dbms-sql-cte-vs-subquery", "dbms-sql-in"],
        quickRevision: [
          {
            id: "qr-subq-1",
            type: "Conceptual",
            question: "What happens if a scalar subquery used with `=` returns zero rows?",
            answer: "It evaluates to `NULL`, making `col = NULL` evaluate to `UNKNOWN` (so no rows match).",
            explanation: "Empty scalar subqueries do not throw an error; they return NULL. Only returning >1 row raises a runtime error."
          },
          {
            id: "qr-subq-2",
            type: "Output-Based",
            question: "Why does `SELECT name FROM Employees WHERE salary = MAX(salary);` fail to compile in SQL?",
            codeSnippet: {
              language: "sql",
              code: `SELECT name FROM Employees WHERE salary = MAX(salary);`
            },
            answer: "Aggregate functions cannot be used directly in a `WHERE` clause.",
            explanation: "`WHERE` filters individual rows before grouping/aggregation occurs. Wrap `MAX(salary)` inside `(SELECT MAX(salary) FROM Employees)`."
          }
        ]
      },
      {
        id: "dbms-sql-correlated-subqueries",
        title: "Correlated Subqueries",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Subquery Evaluation",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **correlated subquery** is an inner query that references one or more columns from the outer query, causing the inner query to depend on each candidate outer row.",
        whyItExists:
          "Finding rows that satisfy a per-group condition—such as employees earning more than *their own department's* average—requires passing the outer row's `dept_id` into the inner calculation.",
        howItWorks:
          "1. **Outer Row Fetch**: The engine reads one row from the outer table (e.g., alias `e`).\n2. **Parameter Binding**: Outer attribute `e.dept_id` is bound inside the inner query's `WHERE d.dept_id = e.dept_id`.\n3. **Inner Evaluation**: The inner query executes using the bound value and returns a scalar or boolean result.\n4. **Optimizer Decorrelation**: Modern planners (PostgreSQL, SQL Server, Oracle) often rewrite correlated subqueries into hash/merge joins or window aggregates internally when possible.",
        keyDetails: [
          "**Execution Direction**: Conceptually **top-down / nested-loop** (outer row drives inner query), unlike non-correlated bottom-up subqueries.",
          "**Alias Discipline**: Always qualify inner and outer columns with distinct aliases (`e1`, `e2`) to prevent silent scoping bugs.",
          "**Scope Rule**: Inner query can see outer table columns, but outer query cannot reference inner table columns."
        ],
        workedExample: {
          title: "Employees Earning Above Their Own Department Average",
          scenario:
            "Table `Emp(id, name, dept, salary)`: `(1, 'Asha', 'IT', 60000)`, `(2, 'Bikram', 'IT', 80000)`, `(3, 'Charu', 'HR', 40000)`, `(4, 'Dev', 'HR', 50000)`.",
          expectedOutcome:
            "IT avg is 70000 -> Bikram (80000) qualifies. HR avg is 45000 -> Dev (50000) qualifies. Output: Bikram and Dev."
        },
        visual: {
          title: "Correlated Row-by-Row Parameter Passing",
          caption: "Each outer row binds its dept into the inner AVG(salary) computation.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Outer Table: Emp (e)",
            beforeHeaders: ["id", "name", "dept", "salary"],
            beforeRows: [
              ["1", "Asha", "IT", "60000"],
              ["2", "Bikram", "IT", "80000"],
              ["3", "Charu", "HR", "40000"],
              ["4", "Dev", "HR", "50000"]
            ],
            afterTitle: "Per-Row Correlated Evaluation & Qualifying Rows",
            afterTables: [
              {
                name: "Row-by-Row Inner Avg Check",
                headers: ["outer row", "bound e.dept", "inner AVG", "e.salary > AVG?"],
                rows: [
                  ["Asha (60k)", "IT", "70000", "FALSE"],
                  ["Bikram (80k)", "IT", "70000", "TRUE"],
                  ["Charu (40k)", "HR", "45000", "FALSE"],
                  ["Dev (50k)", "HR", "45000", "TRUE"]
                ]
              },
              {
                name: "Final Output",
                headers: ["name", "dept", "salary"],
                rows: [
                  ["Bikram", "IT", "80000"],
                  ["Dev", "HR", "50000"]
                ]
              }
            ]
          },
          components: [
            { label: "Outer Alias (e)", desc: "Provides `e.dept` and `e.salary` for each candidate row." },
            { label: "Inner Alias (e2)", desc: "Filters `WHERE e2.dept = e.dept` to compute the department-specific mean." }
          ],
          walkthroughSteps: [
            "Pick outer row 1 (`Asha, IT, 60000`); inner query averages IT rows -> `70000`; `60000 > 70000` is FALSE.",
            "Pick outer row 2 (`Bikram, IT, 80000`); inner average for IT is `70000`; `80000 > 70000` is TRUE -> emit Bikram.",
            "Pick outer rows 3 and 4 (`HR`); inner average for HR is `45000`; Charu (40000) fails, Dev (50000) passes."
          ]
        },
        examples: [
          {
            title: "Correlated Subquery vs Window Equivalent",
            description: "Find employees earning above their department's average salary.",
            language: "sql",
            code: `SELECT e.id, e.name, e.dept, e.salary
FROM Emp e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM Emp e2
  WHERE e2.dept = e.dept
);`,
            output: `id | name   | dept | salary
---+--------+------+-------
2  | Bikram | IT   | 80000
4  | Dev    | HR   | 50000`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ if optimizer decorrelates to Hash/Sort Join",
          timeWorst: "$O(N^2)$ naive nested-loop evaluation without index on correlation column",
          space: "$O(1)$ per probe; $O(N)$ if decorrelated via hash table",
          notes: "Creating an index on the inner correlation key `(dept, salary)` drastically speeds up nested probes."
        },
        prosCons: {
          advantages: [
            "Natural row-level mental model for per-group comparisons and EXISTS checks",
            "Works cleanly in UPDATE and DELETE statements where JOIN syntax varies across dialects"
          ],
          disadvantages: [
            "Can degrade to $O(N^2)$ if the optimizer fails to decorrelate or lacks an index",
            "Harder to reuse intermediate results than CTEs or window functions"
          ],
          useCases: [
            "Per-group top-N or above-average filtering",
            "Row-existence validation with EXISTS / NOT EXISTS"
          ]
        },
        examPoints: [
          "A correlated subquery cannot be executed independently of the outer query; it depends on outer column values.",
          "Worst-case naive time complexity for $N$ outer rows and $M$ inner rows is $O(N \\times M)$.",
          "If you forget to alias `e2` and write `WHERE dept = e.dept` where `dept` resolves to the outer table, the inner filter becomes always-true (`e.dept = e.dept`), causing a classic silent bug!"
        ],
        relatedConceptIds: ["dbms-sql-subqueries", "dbms-sql-exists", "dbms-sql-not-exists"],
        quickRevision: [
          {
            id: "qr-corr-1",
            type: "Comparison",
            question: "How does execution differ between a non-correlated subquery and a correlated subquery?",
            answer: "Non-correlated executes once bottom-up before the outer query; correlated conceptually executes once per outer row.",
            explanation: "Because correlated subqueries reference outer attributes, their inner predicate changes with each outer candidate row."
          },
          {
            id: "qr-corr-2",
            type: "Output-Based",
            question: "In the query below, what happens if `Emp` has 100 rows across 4 departments?",
            codeSnippet: {
              language: "sql",
              code: `SELECT name FROM Emp e
WHERE salary >= (SELECT MAX(salary) FROM Emp e2 WHERE e2.dept = e.dept);`
            },
            answer: "It returns the highest-paid employee(s) in each of the 4 departments (including ties).",
            explanation: "For each employee, the subquery computes the max salary of that employee's department; `>=` matches the maximum earner(s)."
          }
        ]
      },
      {
        id: "dbms-sql-exists",
        title: "EXISTS Operator (Semi-Join Existence Testing)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Boolean Existence Predicates",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`EXISTS (subquery)` is a boolean predicate that returns `TRUE` if the correlated or un-correlated subquery yields **at least one row**, and `FALSE` if it yields zero rows.",
        whyItExists:
          "Using an `INNER JOIN` to check whether a customer has placed *any* order duplicates the customer row once per order. `EXISTS` implements a **semi-join**, returning each matching outer row at most once and short-circuiting on the first inner match.",
        howItWorks:
          "1. **Outer Probe**: For each row in the outer table, evaluate the correlated subquery.\n2. **Short-Circuit Stop**: As soon as the inner query finds **1 matching tuple**, it immediately returns `TRUE` without scanning remaining inner rows.\n3. **Column Projection Ignored**: `SELECT 1`, `SELECT *`, or `SELECT NULL` inside `EXISTS` have identical results because `EXISTS` inspects row presence, not column values.\n4. **Never Returns UNKNOWN**: `EXISTS` always evaluates strictly to `TRUE` or `FALSE`—never `NULL`.",
        keyDetails: [
          "**Short-Circuit Optimization**: Stops searching the inner table upon the very first match.",
          "**No Row Multiplication**: Unlike `INNER JOIN`, `EXISTS` never duplicates outer rows even in 1:N relationships.",
          "**`SELECT 1` Idiom**: Writing `SELECT 1` inside `EXISTS (...)` is standard readable convention; `SELECT 1/0` does not even divide by zero in most planners because projection is ignored!"
        ],
        workedExample: {
          title: "Customers Who Placed At Least One Order",
          scenario:
            "`Customers(cid, cname)`: `(1, 'Neha')`, `(2, 'Omar')`, `(3, 'Pia')`. `Orders(oid, cid, amt)`: `(10, 1, 500)`, `(11, 1, 900)`, `(12, 3, 200)`.",
          expectedOutcome:
            "Neha (`cid=1`) matches order 10 and short-circuits -> included once. Omar (`cid=2`) has 0 matches -> excluded. Pia (`cid=3`) matches order 12 -> included."
        },
        visual: {
          title: "EXISTS Short-Circuit Semi-Join Evaluation",
          caption: "Neha appears only once in output despite having two orders; Omar fails with zero matching orders.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Customers & Orders Tables",
            beforeHeaders: ["Customer (cid, cname)", "Matching Orders (oid, cid, amt)"],
            beforeRows: [
              ["(1, Neha)", "(10, 1, 500) -> MATCH! Stop scan"],
              ["(2, Omar)", "(none)"],
              ["(3, Pia)", "(12, 3, 200) -> MATCH!"]
            ],
            afterTitle: "EXISTS Semi-Join Output (No Duplicates)",
            afterTables: [
              {
                name: "SELECT c.cid, c.cname FROM Customers c WHERE EXISTS (...)",
                headers: ["cid", "cname"],
                rows: [
                  ["1", "Neha"],
                  ["3", "Pia"]
                ]
              }
            ]
          },
          components: [
            { label: "Semi-Join Filter", desc: "Emits outer row once when inner match count $\\ge 1$." },
            { label: "Short-Circuit Stop", desc: "Order `(11, 1, 900)` need not even be inspected for Neha." }
          ],
          walkthroughSteps: [
            "Inspect `(1, Neha)`: inner query locates `(10, 1, 500)`, returns `TRUE` immediately without reading order `11`.",
            "Inspect `(2, Omar)`: no row in `Orders` has `cid = 2`, inner result is empty -> `EXISTS` returns `FALSE`.",
            "Inspect `(3, Pia)`: inner query locates `(12, 3, 200)` -> `EXISTS` returns `TRUE`; final output has 2 unique customers."
          ]
        },
        examples: [
          {
            title: "Finding Active Customers Without Duplicate Rows",
            description: "Retrieve customers who have at least one order.",
            language: "sql",
            code: `SELECT c.cid, c.cname
FROM Customers c
WHERE EXISTS (
  SELECT 1
  FROM Orders o
  WHERE o.cid = c.cid
);`,
            output: `cid | cname
----+------
1   | Neha
3   | Pia`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ with Hash Semi-Join or Index Nested Loop",
          timeWorst: "$O(N \\cdot M)$ without index on `o.cid`",
          space: "$O(M)$ for hash semi-join; $O(1)$ for indexed probe",
          notes: "Faster than `IN` or `JOIN + DISTINCT` when inner side has many duplicate keys per outer row."
        },
        prosCons: {
          advantages: [
            "Short-circuits on first match, saving I/O on large 1:N child tables",
            "Eliminates duplicate outer rows without needing DISTINCT"
          ],
          disadvantages: [
            "Cannot return columns from the inner table (use JOIN if child attributes are needed)"
          ],
          useCases: [
            "Existence validation (customers with orders, departments with active staff)",
            "Conditional DML (`DELETE` / `UPDATE` matching records in another table)"
          ]
        },
        examPoints: [
          "`EXISTS` returns ONLY `TRUE` or `FALSE`, never `NULL`—even if the subquery selects a `NULL` column like `SELECT NULL`!",
          "If the subquery is uncorrelated and returns at least 1 row, `EXISTS` is `TRUE` for EVERY outer row.",
          "Prefer `EXISTS` over `INNER JOIN ... DISTINCT` when checking parent existence against large child tables."
        ],
        relatedConceptIds: ["dbms-sql-not-exists", "dbms-sql-in", "dbms-sql-correlated-subqueries"],
        quickRevision: [
          {
            id: "qr-exists-1",
            type: "Output-Based",
            question: "What does `WHERE EXISTS (SELECT NULL)` evaluate to?",
            answer: "`TRUE`.",
            explanation: "The query `SELECT NULL` produces 1 row containing NULL. Because `EXISTS` only checks whether at least 1 row is returned, it returns `TRUE`."
          },
          {
            id: "qr-exists-2",
            type: "Comparison",
            question: "Why does `EXISTS` avoid needing `DISTINCT` compared to `INNER JOIN`?",
            answer: "`EXISTS` evaluates a boolean condition per outer row rather than joining rows combinatorially.",
            explanation: "A customer with 5 orders matches 5 times in `INNER JOIN`, whereas `EXISTS` simply evaluates to TRUE once for that customer."
          }
        ]
      },
      {
        id: "dbms-sql-not-exists",
        title: "NOT EXISTS Operator & NULL Safety",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Boolean Existence Predicates",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`NOT EXISTS (subquery)` implements a relational **anti-join**, returning `TRUE` if and only if the subquery produces **zero rows**.",
        whyItExists:
          "Finding missing relationships (e.g., customers with no orders, or students enrolled in *all* courses via double negation) is notoriously error-prone with `NOT IN` when `NULL` values exist. `NOT EXISTS` is completely immune to the `NULL` trap.",
        howItWorks:
          "1. **Anti-Join Probe**: For each outer row, the DBMS probes the inner query.\n2. **Zero-Match Acceptance**: If zero inner rows match the correlation predicate, `NOT EXISTS` evaluates to `TRUE`.\n3. **NULL Immunity**: Under SQL 3-valued logic (`TRUE`, `FALSE`, `UNKNOWN`), a row where `o.cid IS NULL` fails `o.cid = c.cid` (`UNKNOWN`), producing 0 inner matches—so `NOT EXISTS` still safely returns `TRUE` or `FALSE`, whereas `NOT IN (1, NULL)` evaluates to `UNKNOWN` and wipes out the entire result!",
        keyDetails: [
          "**Never Traps on NULL**: `NOT IN (1, 2, NULL)` returns **0 rows always**; `NOT EXISTS` handles `NULL`s safely.",
          "**Universal Quantification ($\forall$)**: SQL has no `FOR ALL` keyword, so \"students enrolled in ALL courses\" is written using double `NOT EXISTS` (no course exists that the student is NOT enrolled in).",
          "**Anti-Join Optimization**: Modern engines execute `NOT EXISTS` via Hash Anti-Join or Merge Anti-Join."
        ],
        workedExample: {
          title: "Why NOT EXISTS Succeeds While NOT IN Fails on NULL",
          scenario:
            "`Dept(did)`: `{10, 20, 30}`. `Emp(eid, did)`: `(1, 10)`, `(2, NULL)` (contractor unassigned to a department).",
          expectedOutcome:
            "`NOT IN (SELECT did FROM Emp)` checks `did <> 10 AND did <> 20?` Wait: `did <> 10 AND did <> NULL` -> `UNKNOWN` -> returns 0 departments! `NOT EXISTS` returns `{20, 30}` accurately."
        },
        visual: {
          title: "NOT EXISTS vs NOT IN Trap When NULL Is Present",
          caption: "A single NULL in Emp.did poisons NOT IN for every department, whereas NOT EXISTS cleanly isolates empty departments 20 and 30.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Dept {10, 20, 30} vs Emp {(1,10), (2,NULL)}",
            beforeHeaders: ["Dept.did", "NOT IN (10, NULL) Logic", "NOT EXISTS Logic"],
            beforeRows: [
              ["10", "10!=10 AND 10!=NULL -> FALSE", "Matches (1,10) -> FALSE"],
              ["20", "20!=10 AND 20!=NULL -> UNKNOWN!", "0 matches -> TRUE!"],
              ["30", "30!=10 AND 30!=NULL -> UNKNOWN!", "0 matches -> TRUE!"]
            ],
            afterTitle: "Result Comparison",
            afterTables: [
              {
                name: "NOT IN Output (BUG!)",
                headers: ["did"],
                rows: [["(0 rows returned)"]]
              },
              {
                name: "NOT EXISTS Output (SAFE)",
                headers: ["did"],
                rows: [["20"], ["30"]]
              }
            ]
          },
          components: [
            { label: "3-Valued Logic Trap", desc: "`20 != NULL` evaluates to `UNKNOWN`; `TRUE AND UNKNOWN = UNKNOWN`." },
            { label: "Anti-Join Safety", desc: "`NOT EXISTS` only counts inner row matches; `NULL = 20` simply fails to match." }
          ],
          walkthroughSteps: [
            "For `did = 20`, `NOT IN (10, NULL)` expands to `20 <> 10 AND 20 <> NULL` = `TRUE AND UNKNOWN` = `UNKNOWN` (filtered out).",
            "For `did = 20`, `NOT EXISTS` searches `Emp` where `e.did = 20`; neither `10` nor `NULL` equals `20` -> 0 rows -> `TRUE`.",
            "Departments `20` and `30` are returned reliably by `NOT EXISTS`."
          ]
        },
        examples: [
          {
            title: "NULL-Safe Anti-Join & Universal Division Query",
            description: "Find departments with no employees, and students taking all courses via double NOT EXISTS.",
            language: "sql",
            code: `-- 1. NULL-safe anti-join
SELECT d.did, d.dname
FROM Dept d
WHERE NOT EXISTS (
  SELECT 1 FROM Emp e WHERE e.did = d.did
);

-- 2. Relational Division: Students enrolled in ALL courses
SELECT s.sid, s.sname
FROM Student s
WHERE NOT EXISTS (
  SELECT 1 FROM Course c
  WHERE NOT EXISTS (
    SELECT 1 FROM Enroll en
    WHERE en.sid = s.sid AND en.cid = c.cid
  )
);`,
            output: `did | dname
----+----------
20  | Legal
30  | Security`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ using Hash Anti-Join",
          timeWorst: "$O(N \\cdot M)$ without join index",
          space: "$O(M)$ for hash anti-join build side",
          notes: "If using `NOT IN`, you must explicitly guard `WHERE e.did IS NOT NULL`; `NOT EXISTS` needs no guard."
        },
        prosCons: {
          advantages: [
            "Completely immune to NULL values in the inner table",
            "Supports relational division (FOR ALL) via double negation"
          ],
          disadvantages: [
            "Double `NOT EXISTS` for universal quantification is initially unintuitive to read"
          ],
          useCases: [
            "Finding orphan/unmatched rows (unassigned departments, unsold products)",
            "Relational division queries (users holding every required permission)"
          ]
        },
        examPoints: [
          "Classic GATE/interview trap: `x NOT IN (SELECT y FROM T)` returns **EMPTY SET (0 rows)** if ANY row in `T.y` is `NULL`.",
          "`NOT EXISTS` is strictly safer than `NOT IN` on nullable columns.",
          "Relational division ($\div$) in SQL is standardly expressed as `NOT EXISTS (... NOT EXISTS (...))`."
        ],
        relatedConceptIds: ["dbms-sql-exists", "dbms-sql-in", "dbms-sql-all"],
        quickRevision: [
          {
            id: "qr-not-exists-1",
            type: "Output-Based",
            question: "Table `A` has `{1, 2, 3}` and Table `B` has `{1, NULL}`. How many rows does `SELECT x FROM A WHERE x NOT IN (SELECT y FROM B)` return?",
            answer: "0 rows (empty result set).",
            explanation: "`x NOT IN (1, NULL)` is equivalent to `x <> 1 AND x <> NULL`. Since `x <> NULL` is always UNKNOWN, the whole predicate is never TRUE."
          },
          {
            id: "qr-not-exists-2",
            type: "Conceptual",
            question: "How do you translate 'Find suppliers who supply EVERY part' into SQL?",
            answer: "Use double `NOT EXISTS`: select suppliers where there does NOT exist a part that the supplier does NOT supply.",
            explanation: "Universal quantification $\\forall p \\in \\text{Parts}: \\text{Supplies}(s,p)$ equals $\\neg \\exists p \\in \\text{Parts}: \\neg \\text{Supplies}(s,p)$."
          }
        ]
      },
      {
        id: "dbms-sql-in",
        title: "IN Operator (Set Membership Subquery)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Set Membership & Quantifiers",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The `IN` operator checks whether an expression equals **at least one** value returned by a single-column subquery (or literal list), acting as shorthand for chained `OR` equality conditions.",
        whyItExists:
          "Filtering rows matching a dynamic list of IDs—such as orders placed by VIP customers—without writing ugly multi-`OR` literals or causing duplicate rows from `JOIN`s requires a concise membership test.",
        howItWorks:
          "1. **List Materialization**: For an uncorrelated `WHERE cid IN (SELECT cid FROM VIPs)`, the inner subquery runs first and builds a distinct hash/sorted set of values.\n2. **Equality Probing**: Each outer row probes `cid` against the set.\n3. **NULL Behavior**: `x IN (1, 2, NULL)` returns `TRUE` if `x` is `1` or `2`, and `UNKNOWN` if `x` is `3` (because `3 = 1 OR 3 = 2 OR 3 = NULL` simplifies to `FALSE OR UNKNOWN = UNKNOWN`). Rows with `UNKNOWN` are simply excluded—so `IN` does not fail like `NOT IN`!",
        keyDetails: [
          "**Equivalent to `= ANY`**: `x IN (subquery)` is semantically identical to `x = ANY (subquery)`.",
          "**Tuple `IN`**: Standard SQL supports row constructors like `WHERE (dept_id, salary) IN (SELECT dept_id, MAX(salary) FROM Emp GROUP BY dept_id)`.",
          "**Deduplication**: Unlike `INNER JOIN`, `IN` does not duplicate outer rows if the inner list contains repeated values."
        ],
        workedExample: {
          title: "Tuple IN for Highest-Paid Employee Per Department",
          scenario:
            "`Emp(name, dept_id, salary)`: `('Asha', 10, 60k)`, `('Bikram', 10, 80k)`, `('Charu', 20, 50k)`.",
          expectedOutcome:
            "Inner query produces `{(10, 80k), (20, 50k)}`. Outer tuple `IN` matches Bikram and Charu cleanly."
        },
        visual: {
          title: "Tuple IN Set Membership Evaluation",
          caption: "Inner GROUP BY produces a set of (dept_id, max_salary) pairs that filters outer Emp rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Emp Table",
            beforeHeaders: ["name", "dept_id", "salary"],
            beforeRows: [
              ["Asha", "10", "60000"],
              ["Bikram", "10", "80000"],
              ["Charu", "20", "50000"]
            ],
            afterTitle: "Subquery Lookup Set -> Filtered Result",
            afterTables: [
              {
                name: "Inner Set: (dept_id, MAX(salary))",
                headers: ["dept_id", "max_sal"],
                rows: [
                  ["10", "80000"],
                  ["20", "50000"]
                ]
              },
              {
                name: "Outer Rows Matching Tuple IN",
                headers: ["name", "dept_id", "salary"],
                rows: [
                  ["Bikram", "10", "80000"],
                  ["Charu", "20", "50000"]
                ]
              }
            ]
          },
          components: [
            { label: "Row Constructor", desc: "`(dept_id, salary)` pairs both columns simultaneously against the inner table." },
            { label: "Hash Lookup", desc: "Planner hashes the inner `(10, 80000)` and `(20, 50000)` keys for $O(1)$ probing." }
          ],
          walkthroughSteps: [
            "Inner `GROUP BY dept_id` emits target pairs `(10, 80000)` and `(20, 50000)`.",
            "Check `(Asha, 10, 60000)`: `(10, 60000)` is not in the lookup set -> rejected.",
            "Check `(Bikram, 10, 80000)` and `(Charu, 20, 50000)`: both hit exact matches -> emitted."
          ]
        },
        examples: [
          {
            title: "Multi-Column Tuple IN Subquery",
            description: "Find employees matching the maximum salary of their respective department.",
            language: "sql",
            code: `SELECT name, dept_id, salary
FROM Emp
WHERE (dept_id, salary) IN (
  SELECT dept_id, MAX(salary)
  FROM Emp
  GROUP BY dept_id
);`,
            output: `name   | dept_id | salary
-------+---------+-------
Bikram | 10      | 80000
Charu  | 20      | 50000`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ via Hash Semi-Join",
          timeWorst: "$O(N \\cdot M)$ if unindexed nested loop",
          space: "$O(M)$ to materialize inner set",
          notes: "Modern optimizers rewrite uncorrelated `IN` into Hash Semi-Joins when inner cardinality is small."
        },
        prosCons: {
          advantages: [
            "Highly readable syntax for membership checks and multi-column tuple matching",
            "Automatically deduplicates inner matches without multiplying outer rows"
          ],
          disadvantages: [
            "Negated form (`NOT IN`) breaks silently whenever NULL appears in the inner set",
            "Can perform poorly on huge inner result sets if materialized without an index"
          ],
          useCases: [
            "Filtering against small-to-medium lookup sets or grouped `(key, max_val)` pairs",
            "Replacing long `col = 1 OR col = 2 OR col = 3` predicates"
          ]
        },
        examPoints: [
          "`IN` is logically equivalent to `= ANY`, whereas `NOT IN` is equivalent to `<> ALL`.",
          "Unlike `NOT IN`, positive `IN` works normally even if the subquery contains `NULL` (only matching non-NULL elements).",
          "Tuple `IN` checks both columns in the same row—checking `dept_id IN (...) AND salary IN (...)` separately is a classic bug!"
        ],
        relatedConceptIds: ["dbms-sql-exists", "dbms-sql-not-exists", "dbms-sql-any"],
        quickRevision: [
          {
            id: "qr-in-1",
            type: "Comparison",
            question: "Which quantified operator is `x IN (subquery)` strictly equivalent to?",
            answer: "`x = ANY (subquery)` (or `x = SOME (subquery)`).",
            explanation: "Both return TRUE if `x` equals at least one row returned by the subquery."
          },
          {
            id: "qr-in-2",
            type: "Technical",
            question: "Why is `WHERE dept_id IN (...) AND salary IN (...)` wrong when finding the top earner per department?",
            answer: "It mixes salaries across different departments.",
            explanation: "An employee in Dept 10 might match Dept 20's max salary! Use tuple `(dept_id, salary) IN (...)` instead."
          }
        ]
      },
      {
        id: "dbms-sql-any",
        title: "ANY / SOME Operator",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Quantified Comparisons",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The quantified operator `op ANY (subquery)` (synonym `SOME`) returns `TRUE` if the comparison (`=`, `<>`, `<`, `<=`, `>`, `>=`) holds for **at least one** value returned by the single-column subquery.",
        whyItExists:
          "While `IN` only tests equality (`=`), `ANY` generalizes existential comparison to inequalities—allowing queries like \"employees earning more than *at least one* Manager\" without manually taking `MIN`.",
        howItWorks:
          "1. **Logical Disjunction**: `x > ANY (v1, v2, v3)` expands to `(x > v1) OR (x > v2) OR (x > v3)`.\n2. **Aggregate Shortcut**: `x > ANY (S)` is equivalent to `x > MIN(S)` (when `S` has no `NULL`s and is non-empty); `x < ANY (S)` equals `x < MAX(S)`.\n3. **Empty Set Rule**: If the subquery returns **0 rows**, `op ANY (empty)` always evaluates to **`FALSE`** (nothing exists to satisfy it).",
        keyDetails: [
          "**`ANY` vs `SOME`**: `SOME` is the official ANSI SQL synonym for `ANY`; they behave 100% identically.",
          "**`<> ANY` Trap**: `x <> ANY (10, 20)` is `(x <> 10) OR (x <> 20)`, which is **`TRUE` for EVERY non-NULL `x`**! Always use `NOT IN` / `<> ALL` instead of `<> ANY`.",
          "**Empty Subquery**: `ANY` over an empty subquery returns `FALSE`."
        ],
        workedExample: {
          title: "IT Staff Earning More Than At Least One HR Staff",
          scenario:
            "`IT salaries`: `{45000, 60000}`. `HR salaries`: `{50000, 75000}`.",
          expectedOutcome:
            "`salary > ANY (50000, 75000)` checks `salary > 50000 OR salary > 75000` (i.e., `> MIN = 50000`). Only `60000` passes."
        },
        visual: {
          title: "ANY Disjunctive Expansion (x > ANY {50000, 75000})",
          caption: "Passing just one comparison in the OR chain suffices to emit the row.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Inner Subquery Set (HR Salaries)",
                statusNote: "Two candidate thresholds",
                cells: [
                  { label: "50000 (MIN)", highlight: "accent" },
                  { label: "75000", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Test IT Salary = 45000",
                statusNote: "45000 > 50000 (F) OR 45000 > 75000 (F) -> FALSE",
                cells: [
                  { label: "45000 > 50000 : F", highlight: "warn" },
                  { label: "45000 > 75000 : F", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Test IT Salary = 60000",
                statusNote: "60000 > 50000 (T) OR 60000 > 75000 (F) -> TRUE!",
                cells: [
                  { label: "60000 > 50000 : T", highlight: "success" },
                  { label: "60000 > 75000 : F", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "OR Semantics", desc: "Only one `TRUE` branch is required for the whole predicate to succeed." },
            { label: "MIN Equivalence", desc: "`> ANY` simplifies to `> MIN(subquery)` on non-null sets." }
          ],
          walkthroughSteps: [
            "Inner query gathers HR salaries `{50000, 75000}`.",
            "Evaluate `45000 > ANY {50000, 75000}`: both comparisons are FALSE -> row rejected.",
            "Evaluate `60000 > ANY {50000, 75000}`: `60000 > 50000` is TRUE -> OR expression succeeds -> `60000` emitted."
          ]
        },
        examples: [
          {
            title: "Using > ANY and Demonstrating the <> ANY Pitfall",
            description: "Compare IT salaries against HR salaries using ANY.",
            language: "sql",
            code: `SELECT name, salary
FROM Employees
WHERE dept = 'IT'
  AND salary > ANY (
    SELECT salary FROM Employees WHERE dept = 'HR'
  );`,
            output: `name   | salary
-------+-------
Bikram | 60000`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ when planner rewrites `> ANY` to `> MIN(...)`",
          timeWorst: "$O(N \\cdot M)$ if evaluated row-by-row",
          space: "$O(1)$ if reduced to MIN/MAX aggregate; $O(M)$ if materialized",
          notes: "Using explicit `MIN`/`MAX` can be clearer when `NULL`s are absent, though `ANY` naturally returns FALSE on empty sets whereas `> (SELECT MIN(...))` yields UNKNOWN (`> NULL`)."
        },
        prosCons: {
          advantages: [
            "Supports inequality quantifiers (`>`, `<`, `>=`, `<=`) cleanly",
            "Handles empty subqueries deterministically as FALSE rather than scalar NULL"
          ],
          disadvantages: [
            "`<> ANY` is a notorious logical bug that almost always returns TRUE",
            "Less widely familiar to junior developers than `MIN`/`MAX` or `EXISTS`"
          ],
          useCases: [
            "Comparing against any threshold in a dynamic peer group",
            "Replacing `IN` in PostgreSQL array expressions (`x = ANY(ARRAY[1,2,3])`)"
          ]
        },
        examPoints: [
          "`x <> ANY (1, 2)` is TRUE for ALL non-NULL `x` (including `1`, since `1 <> 2` is TRUE!). Never write `<> ANY` expecting `NOT IN`.",
          "`op ANY (empty_set)` always returns `FALSE`.",
          "`> ANY` corresponds to `> MIN`, while `< ANY` corresponds to `< MAX`."
        ],
        relatedConceptIds: ["dbms-sql-all", "dbms-sql-in", "dbms-sql-exists"],
        quickRevision: [
          {
            id: "qr-any-1",
            type: "Output-Based",
            question: "What does `SELECT 10 WHERE 10 <> ANY (SELECT 10 UNION SELECT 20)` return?",
            answer: "It returns `10` (the condition is TRUE!).",
            explanation: "`10 <> ANY (10, 20)` means `(10 <> 10) OR (10 <> 20)` = `FALSE OR TRUE` = `TRUE`."
          },
          {
            id: "qr-any-2",
            type: "Conceptual",
            question: "What does `salary > ANY (SELECT salary FROM EmptyTable)` evaluate to?",
            answer: "`FALSE`.",
            explanation: "Because no element exists in the empty set for the comparison to hold, existential `ANY` evaluates to `FALSE`."
          }
        ]
      },
      {
        id: "dbms-sql-all",
        title: "ALL Operator",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Quantified Comparisons",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The quantified operator `op ALL (subquery)` returns `TRUE` only if the comparison holds for **every single row** returned by the subquery.",
        whyItExists:
          "Queries such as \"find products priced higher than *every* item in Electronics\" or \"find the top scorer without `ORDER BY ... LIMIT 1`\" require universal comparison across an entire result set.",
        howItWorks:
          "1. **Logical Conjunction**: `x > ALL (v1, v2, v3)` expands to `(x > v1) AND (x > v2) AND (x > v3)`.\n2. **Vacuous Truth on Empty Set**: If the subquery returns **0 rows**, `op ALL (empty)` evaluates to **`TRUE`** (vacuously true—no counterexample exists!).\n3. **NULL Poisoning**: Because `ALL` chains conditions with `AND`, if the inner subquery contains even one `NULL` (e.g., `x > ALL (50, NULL)`), `x > NULL` is `UNKNOWN`, turning the whole conjunction into `UNKNOWN` (or `FALSE` if a non-NULL check failed)!",
        keyDetails: [
          "**`<> ALL` = `NOT IN`**: Both require every value to differ and both return 0 rows if `NULL` is present.",
          "**Empty Subquery Trap**: `x > ALL (empty)` is **`TRUE`** (vacuous truth), whereas `x > ANY (empty)` is **`FALSE`**!",
          "**Aggregate Shortcut**: `x > ALL (S)` matches `x > MAX(S)` when `S` is non-empty and NULL-free."
        ],
        workedExample: {
          title: "Products Pricier Than Every Accessories Item",
          scenario:
            "`Electronics prices`: `{200, 900}`. `Accessories prices`: `{50, 300}`.",
          expectedOutcome:
            "`price > ALL (50, 300)` requires `price > 50 AND price > 300` (i.e., `> MAX = 300`). Only `900` passes."
        },
        visual: {
          title: "ALL Conjunctive Expansion (x > ALL {50, 300})",
          caption: "Every comparison in the AND chain must be TRUE; empty set returns TRUE vacuously while NULL poisons AND.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Inner Subquery Set (Accessories)",
                statusNote: "All thresholds must be beaten",
                cells: [
                  { label: "50", highlight: "dim" },
                  { label: "300 (MAX)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Test Price = 200",
                statusNote: "200 > 50 (T) AND 200 > 300 (F) -> FALSE",
                cells: [
                  { label: "200 > 50 : T", highlight: "success" },
                  { label: "200 > 300 : F", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Test Price = 900",
                statusNote: "900 > 50 (T) AND 900 > 300 (T) -> TRUE!",
                cells: [
                  { label: "900 > 50 : T", highlight: "success" },
                  { label: "900 > 300 : T", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "AND Semantics", desc: "Failing even one inner row rejects the outer candidate." },
            { label: "Vacuous Empty Rule", desc: "With 0 inner rows, no counterexample exists, so `ALL` returns `TRUE`." }
          ],
          walkthroughSteps: [
            "Inner subquery returns Accessories prices `{50, 300}`.",
            "Test `200`: `200 > 50` is TRUE, `200 > 300` is FALSE -> `AND` yields FALSE.",
            "Test `900`: beats both `50` and `300` -> `AND` yields TRUE -> `900` emitted."
          ]
        },
        examples: [
          {
            title: "Finding Top Earner(s) Using >= ALL",
            description: "Retrieve all employees whose salary is greater than or equal to every salary in the table.",
            language: "sql",
            code: `SELECT emp_id, name, salary
FROM Employees
WHERE salary IS NOT NULL
  AND salary >= ALL (
    SELECT salary FROM Employees WHERE salary IS NOT NULL
  );`,
            output: `emp_id | name  | salary
-------+-------+-------
3      | Charu | 90000`
          }
        ],
        complexity: {
          timeAverage: "$O(N + M)$ when planner rewrites `> ALL` to `> MAX(...)`",
          timeWorst: "$O(N \\cdot M)$ without aggregate transformation",
          space: "$O(1)$ if reduced to MAX/MIN; $O(M)$ if materialized",
          notes: "Always filter `IS NOT NULL` inside the subquery when using `ALL`."
        },
        prosCons: {
          advantages: [
            "Expresses universal bounds cleanly without nested aggregates",
            "Handles ties automatically when finding global maxima via `>= ALL`"
          ],
          disadvantages: [
            "Any single `NULL` in the subquery suppresses all matching rows",
            "Vacuous truth on empty subqueries frequently surprises developers"
          ],
          useCases: [
            "Finding maxima/minima (`>= ALL`, `<= ALL`) with ties preserved",
            "Checking strict dominance over an entire reference group"
          ]
        },
        comparisonTable: {
          title: "ANY vs ALL Quantifier Summary",
          headers: ["Property", "op ANY (S)", "op ALL (S)"],
          rows: [
            ["Boolean Expansion", "`OR` across all elements of S", "`AND` across all elements of S"],
            ["If S is Empty (0 rows)", "Always `FALSE`", "Always `TRUE` (vacuous truth)"],
            ["If S contains NULL", "TRUE if any non-NULL matches", "Never TRUE (UNKNOWN or FALSE)"],
            ["Equality / Inequality", "`= ANY` is `IN`", "`<> ALL` is `NOT IN`"]
          ]
        },
        examPoints: [
          "Empty subquery rule: `x > ALL (empty)` is **TRUE**, whereas `x > ANY (empty)` is **FALSE**.",
          "If the inner query contains a `NULL`, `x > ALL (subquery)` can NEVER be TRUE (`TRUE AND UNKNOWN = UNKNOWN`).",
          "`>= ALL` is a classic GATE SQL pattern to find the maximum value without `MAX()` or `ORDER BY`."
        ],
        relatedConceptIds: ["dbms-sql-any", "dbms-sql-not-exists", "dbms-sql-in"],
        quickRevision: [
          {
            id: "qr-all-1",
            type: "Output-Based",
            question: "If `T1` has `{10, 20}` and `T2` is completely empty, what does `SELECT x FROM T1 WHERE x > ALL (SELECT y FROM T2)` return?",
            answer: "Both `10` and `20`.",
            explanation: "`ALL` over an empty set is vacuously `TRUE` because there is no `y` in `T2` that violates `x > y`."
          },
          {
            id: "qr-all-2",
            type: "Technical",
            question: "Why must you add `WHERE salary IS NOT NULL` inside `WHERE salary >= ALL (SELECT salary FROM Emp)`?",
            answer: "Because a single `NULL` salary in `Emp` makes `>= ALL` evaluate to `UNKNOWN` for everyone, returning 0 rows.",
            explanation: "`ALL` combines checks using `AND`, and `salary >= NULL` is `UNKNOWN`."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-sql-cte",
    title: "2. Common Table Expressions (Simple, Chained & Recursive CTEs)",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Named temporary query blocks (`WITH`), modular multi-step pipelines, hierarchical recursion (`WITH RECURSIVE`), and architectural trade-offs against subqueries and temp tables.",
    concepts: [
      {
        id: "dbms-sql-cte-intro",
        title: "Introduction to Common Table Expressions (CTEs)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "CTE Architecture",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Common Table Expression (CTE)**, introduced via the `WITH` clause, is a **named temporary result set** scoped strictly to the execution of a single `SELECT`, `INSERT`, `UPDATE`, or `DELETE` statement.",
        whyItExists:
          "Deeply nested `FROM (SELECT ... FROM (SELECT ...))` subqueries read inside-out and force repeating identical subquery blocks if referenced twice. CTEs flatten queries into top-down, self-documenting steps.",
        howItWorks:
          "1. **Logical Scoping**: The DBMS parses the `WITH cte_name AS (...)` block before the main query.\n2. **Inlining vs Materialization**: Modern planners (PostgreSQL 12+, SQL Server, MySQL 8+) inline non-recursive CTEs into the execution plan unless `MATERIALIZED` is requested or optimization barriers apply.\n3. **Single-Statement Lifetime**: Once the outer statement completes, the CTE name disappears immediately—no catalog metadata or disk table persists.",
        keyDetails: [
          "**SQL-99 Standard**: Introduced in SQL:1999; supported across PostgreSQL, MySQL 8.0+, SQL Server, Oracle, and SQLite 3.8.3+.",
          "**Self-Referencing Capability**: Unlike derived subqueries, a CTE can reference itself (`WITH RECURSIVE`) for graphs and trees.",
          "**Reusable Within Same Query**: A CTE defined once can be joined multiple times in the main query (e.g., self-joining `monthly_sales` for MoM growth)."
        ],
        workedExample: {
          title: "Top-Down Readability With Named Pipeline Stages",
          scenario:
            "Given `Sales(sale_id, rep_id, region, amount)` with `(1,101,'East',400)`, `(2,101,'East',600)`, `(3,102,'West',300)`, compute reps whose total exceeds 500.",
          expectedOutcome:
            "CTE `RepTotals` aggregates `(101, 1000)` and `(102, 300)`; main query filters `total > 500` returning `(101, 1000)`."
        },
        visual: {
          title: "CTE Logical Scope & Top-Down Execution Pipeline",
          caption: "WITH defines a named logical stage scoped exclusively to the single outer query that follows.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "src",
                title: "Base Table: Sales",
                subtitle: "3 raw transactions",
                items: ["(101, East, 400)", "(101, East, 600)", "(102, West, 300)"],
                tone: "neutral"
              },
              {
                id: "cte",
                title: "WITH RepTotals AS (...)",
                subtitle: "Scoped Virtual Relation",
                items: ["(101, 1000)", "(102, 300)"],
                tone: "accent"
              },
              {
                id: "main",
                title: "Main SELECT Query",
                subtitle: "WHERE total > 500",
                items: ["Output: (101, 1000)", "Scope ends after query"],
                tone: "success"
              }
            ],
            links: [
              { from: "src", to: "cte", label: "GROUP BY rep_id" },
              { from: "cte", to: "main", label: "Filter > 500" }
            ]
          },
          components: [
            { label: "WITH Block", desc: "Defines `RepTotals` before the main `SELECT` runs." },
            { label: "Statement Scope", desc: "Cannot be queried by a second semicolon-separated SQL statement." }
          ],
          walkthroughSteps: [
            "SQL parser registers `RepTotals(rep_id, total)` from the `WITH` definition.",
            "Optimizer either inlines or materializes `RepTotals` grouping `(101 -> 1000)` and `(102 -> 300)`.",
            "Main query reads `RepTotals`, filters `total > 500`, emits `(101, 1000)`, and discards `RepTotals`."
          ]
        },
        examples: [
          {
            title: "Basic WITH Clause Filtering Aggregated Totals",
            description: "Aggregate sales per rep in a CTE, then filter in the main query.",
            language: "sql",
            code: `WITH RepTotals AS (
  SELECT rep_id, SUM(amount) AS total
  FROM Sales
  GROUP BY rep_id
)
SELECT rep_id, total
FROM RepTotals
WHERE total > 500;`,
            output: `rep_id | total
-------+------
101    | 1000`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ for single scan + hash aggregation",
          space: "$O(G)$ for $G$ distinct groups (or $O(1)$ if pipelined)",
          notes: "Non-recursive CTEs add zero inherent runtime overhead when inlined by the query optimizer."
        },
        prosCons: {
          advantages: [
            "Transforms inside-out nested subqueries into linear top-down steps",
            "Can be referenced multiple times in the same query without copy-pasting SQL"
          ],
          disadvantages: [
            "Does not persist across separate SQL statements or carry indexes",
            "Old planner versions (e.g., PostgreSQL <12) materialized CTEs unconditionally, blocking predicate pushdown"
          ],
          useCases: [
            "Staging aggregations before window functions or self-joins",
            "Preparing clean readable ETL/analytics queries"
          ]
        },
        examPoints: [
          "A CTE exists ONLY for the single SQL statement immediately following it (never across two semicolon statements).",
          "CTEs are allowed with `SELECT`, `INSERT`, `UPDATE`, and `DELETE` (and `MERGE`).",
          "Recursive queries require a CTE (`WITH RECURSIVE`)—plain derived tables cannot reference themselves."
        ],
        relatedConceptIds: ["dbms-sql-simple-cte", "dbms-sql-multiple-ctes", "dbms-sql-recursive-cte"],
        quickRevision: [
          {
            id: "qr-cte-intro-1",
            type: "Conceptual",
            question: "Can a second `SELECT * FROM my_cte;` statement after a semicolon reuse a CTE defined in the previous statement?",
            answer: "No; a CTE is scoped strictly to a single SQL statement.",
            explanation: "Once the first statement finishes, the CTE definition goes out of scope. Use a View or Temporary Table for cross-statement reuse."
          },
          {
            id: "qr-cte-intro-2",
            type: "Comparison",
            question: "What key capability do CTEs support that standard `FROM (...)` subqueries cannot perform?",
            answer: "Recursion (`WITH RECURSIVE`), where the query block references its own name.",
            explanation: "Derived subqueries in `FROM` are anonymous/non-recursive and cannot call themselves."
          }
        ]
      },
      {
        id: "dbms-sql-simple-cte",
        title: "Simple CTE (Syntax, Column Aliasing & DML Usage)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Non-Recursive CTEs",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **simple (non-recursive) CTE** defines one non-self-referencing named query block with optional explicit column headers `WITH name(col1, col2) AS (...)` consumed by a single outer query or DML statement.",
        whyItExists:
          "Simple CTEs make window-function filtering (`WHERE rn = 1`) and deduplicating `DELETE` statements clean and expressive because SQL forbids filtering directly on a window function inside `WHERE`.",
        howItWorks:
          "1. **Column Naming**: Columns can be named inside the inner `SELECT` (`AS rn`) or in the CTE header `WITH Ranked(emp_id, rn) AS (...)`.\n2. **Window-Filter Bypass**: Because SQL executes `WHERE` before `SELECT` window functions, placing `ROW_NUMBER()` inside a simple CTE lets the outer `WHERE rn = 1` filter cleanly.\n3. **DML Integration**: `WITH to_del AS (...) DELETE FROM Orders USING to_del ...` safely deletes duplicate or stale rows.",
        keyDetails: [
          "**No `ORDER BY` Without `LIMIT` (in SQL Server/Oracle views)**: `ORDER BY` inside a simple CTE without `TOP`/`LIMIT` is disallowed in SQL Server and redundant elsewhere unless paired with `LIMIT`.",
          "**Semicolon Rule (SQL Server)**: In T-SQL, the statement *before* `WITH` must end with a semicolon (`;WITH ...`) so the parser doesn't confuse `WITH` with a table hint."
        ],
        workedExample: {
          title: "Filtering Top Earner Per Department Using a Simple CTE",
          scenario:
            "`Emp(id, name, dept, salary)`: `(1,'Asha','IT',60000)`, `(2,'Bikram','IT',80000)`, `(3,'Charu','HR',50000)`.",
          expectedOutcome:
            "Simple CTE `Ranked` assigns `rn = 1` to Bikram (`IT`) and Charu (`HR`), and `rn = 2` to Asha (`IT`). Outer query filters `WHERE rn = 1`."
        },
        visual: {
          title: "Simple CTE Filtering Computed Window Ranks",
          caption: "CTE materializes/computes rn so the outer WHERE clause can filter on it legally.",
          spec: {
            kind: "table-transform",
            beforeTitle: "CTE: Ranked (Inner Window Computation)",
            beforeHeaders: ["id", "name", "dept", "salary", "rn"],
            beforeRows: [
              ["2", "Bikram", "IT", "80000", "1"],
              ["1", "Asha", "IT", "60000", "2"],
              ["3", "Charu", "HR", "50000", "1"]
            ],
            afterTitle: "Outer Query: WHERE rn = 1",
            afterTables: [
              {
                name: "Final Output",
                headers: ["name", "dept", "salary"],
                rows: [
                  ["Bikram", "IT", "80000"],
                  ["Charu", "HR", "50000"]
                ]
              }
            ]
          },
          components: [
            { label: "CTE Block `Ranked`", desc: "Computes `ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)`." },
            { label: "Outer Filter", desc: "Applies `WHERE rn = 1`, which would be illegal inside the same `SELECT` block." }
          ],
          walkthroughSteps: [
            "CTE `Ranked` partitions `Emp` by `dept` and orders by `salary DESC`.",
            "Assigns `rn = 1` to Bikram (IT 80k) and Charu (HR 50k), and `rn = 2` to Asha (IT 60k).",
            "Outer `SELECT` filters `WHERE rn = 1` and emits the top earner per department."
          ]
        },
        examples: [
          {
            title: "Simple CTE With Explicit Column List",
            description: "Assign row numbers inside a simple CTE and select top earners.",
            language: "sql",
            code: `WITH Ranked(emp_name, dept, salary, rn) AS (
  SELECT
    name,
    dept,
    salary,
    ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)
  FROM Emp
)
SELECT emp_name, dept, salary
FROM Ranked
WHERE rn = 1;`,
            output: `emp_name | dept | salary
---------+------+-------
Bikram   | IT   | 80000
Charu    | HR   | 50000`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ due to window sort `(dept, salary DESC)`",
          space: "$O(N)$ for sort/window buffer",
          notes: "Only one table scan is needed—significantly faster than a correlated subquery!"
        },
        prosCons: {
          advantages: [
            "Solves the SQL evaluation-order limitation where `WHERE` cannot see `SELECT` window aliases",
            "Supports explicit column header list `WITH c(a, b)` for clean renaming"
          ],
          disadvantages: [
            "Requires wrapping even simple window filters in an extra query block (unless dialect supports `QUALIFY`)"
          ],
          useCases: [
            "Top-N per group queries",
            "Deduplicating rows by keeping `rn = 1`"
          ]
        },
        examPoints: [
          "You cannot write `WHERE ROW_NUMBER() OVER (...) = 1` in standard SQL (`WHERE` runs before window functions); wrapping it in a CTE is the canonical solution.",
          "If a column header list `WITH c(a, b)` is given, the number of names MUST match the number of columns in the CTE's `SELECT` list."
        ],
        relatedConceptIds: ["dbms-sql-cte-intro", "dbms-sql-row-number", "dbms-sql-multiple-ctes"],
        quickRevision: [
          {
            id: "qr-scte-1",
            type: "Conceptual",
            question: "Why do developers routinely wrap `ROW_NUMBER()` inside a simple CTE before filtering `WHERE rn <= 3`?",
            answer: "Because `WHERE` is evaluated before window functions in SQL's logical execution order.",
            explanation: "Window functions execute only during the `SELECT` / `ORDER BY` phase, after `WHERE` and `GROUP BY`. A CTE defers the `WHERE rn <= 3` to an outer query."
          },
          {
            id: "qr-scte-2",
            type: "Technical",
            question: "In `WITH SalesSummary(yr, rev) AS (SELECT EXTRACT(YEAR FROM dt), SUM(amt) FROM Orders GROUP BY 1)`, what happens if the inner query outputs 3 columns?",
            answer: "A syntax/compilation error is raised.",
            explanation: "Explicit CTE column lists must match the exact arity (column count) of the inner `SELECT` list."
          }
        ]
      },
      {
        id: "dbms-sql-multiple-ctes",
        title: "Multiple Chained CTEs",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Modular Pipelines",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Multiple chained CTEs** declare several comma-separated `WITH` blocks in sequence—where each subsequent CTE can query any earlier CTE—without repeating the `WITH` keyword.",
        whyItExists:
          "Multi-stage analytics pipelines (clean data -> aggregate by month -> compute growth or rank -> join metadata) become unreadable when nested 4 levels deep. Chaining CTEs models a clean DAG of transformations.",
        howItWorks:
          "1. **Single `WITH` Keyword**: Only the first CTE uses `WITH`; every subsequent CTE is separated by a comma `, cte2 AS (...)`.\n2. **Forward-Only Dependency**: `cte_k` may reference base tables and `cte_1 .. cte_{k-1}`, but **cannot** reference `cte_{k+1}` (except mutual recursion in rare dialects).\n3. **DAG Execution**: The final outer query can join `cte_1` and `cte_3` together or consume just the final stage.",
        keyDetails: [
          "**Comma-Separated Rule**: Repeating `WITH` before the second CTE is a syntax error!",
          "**Strict Topological Order**: Earlier CTEs cannot reference later CTEs.",
          "**Self-Join Friendly**: A single CTE like `DeptAvg` can be referenced by two downstream CTEs or joined back to raw records."
        ],
        workedExample: {
          title: "Two-Stage Revenue Filter -> Tier Classification Pipeline",
          scenario:
            "`Orders(oid, cust_id, status, amt)`: `(1,10,'PAID',600)`, `(2,10,'PAID',700)`, `(3,20,'CANCELLED',900)`, `(4,30,'PAID',300)`.",
          expectedOutcome:
            "`ValidOrders` keeps PAID rows (`1, 2, 4`). `CustTotals` sums per customer: `(10, 1300)`, `(30, 300)`. Main query labels customer 10 as `'Gold'` and 30 as `'Silver'`."
        },
        visual: {
          title: "Chained CTE Dataflow DAG",
          caption: "Each comma-separated CTE transforms the prior stage cleanly into a final categorized output.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "cte1",
                title: "1. ValidOrders",
                subtitle: "Filter status = 'PAID'",
                items: ["(10, 600)", "(10, 700)", "(30, 300)", "Drops CANCELLED"],
                tone: "neutral"
              },
              {
                id: "cte2",
                title: "2. CustTotals",
                subtitle: "Reads ValidOrders",
                items: ["cust 10 -> 1300", "cust 30 -> 300"],
                tone: "accent"
              },
              {
                id: "out",
                title: "3. Main SELECT",
                subtitle: "Assign Loyalty Tier",
                items: ["(10, 1300, Gold)", "(30, 300, Silver)"],
                tone: "success"
              }
            ],
            links: [
              { from: "cte1", to: "cte2", label: "GROUP BY cust_id" },
              { from: "cte2", to: "out", label: "CASE WHEN >= 1000" }
            ]
          },
          components: [
            { label: "Stage 1 (`ValidOrders`)", desc: "Filters out `CANCELLED` order `(3, 20, 900)` early." },
            { label: "Stage 2 (`CustTotals`)", desc: "Reads `ValidOrders` directly (chained reference) to sum per customer." }
          ],
          walkthroughSteps: [
            "`ValidOrders` retains only PAID rows: `(10,600)`, `(10,700)`, `(30,300)`.",
            "`CustTotals` aggregates `ValidOrders` by `cust_id`, producing `(10, 1300)` and `(30, 300)`.",
            "Main `SELECT` maps `>= 1000 -> 'Gold'` and `< 1000 -> 'Silver'`."
          ]
        },
        examples: [
          {
            title: "Chaining Multiple CTEs With Comma Separation",
            description: "Filter paid orders, aggregate totals, and classify customer tiers.",
            language: "sql",
            code: `WITH ValidOrders AS (
  SELECT cust_id, amt
  FROM Orders
  WHERE status = 'PAID'
),
CustTotals AS (
  SELECT cust_id, SUM(amt) AS total_spend
  FROM ValidOrders
  GROUP BY cust_id
)
SELECT
  cust_id,
  total_spend,
  CASE WHEN total_spend >= 1000 THEN 'Gold' ELSE 'Silver' END AS tier
FROM CustTotals;`,
            output: `cust_id | total_spend | tier
--------+-------------+-------
10      | 1300        | Gold
30      | 300         | Silver`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ linear scan + hash aggregate",
          space: "$O(G)$ for grouped customer totals",
          notes: "Optimizers fuse filter + aggregate stages into a single pass over `Orders`."
        },
        prosCons: {
          advantages: [
            "Breaks complex business logic into testable, modular steps",
            "Allows branching DAGs where multiple CTEs read an earlier shared CTE"
          ],
          disadvantages: [
            "Chaining too many CTEs with `MATERIALIZED` hints can blow up temporary memory",
            "Missing a comma or writing a second `WITH` is a frequent syntax slip"
          ],
          useCases: [
            "Multi-step cohort analysis, funnel conversions, and financial reconciliations",
            "ETL staging transformations inside SQL"
          ]
        },
        examPoints: [
          "Never repeat the `WITH` keyword for the second or third CTE—use a comma `,` between CTE definitions.",
          "Forward references are invalid: `cte1` cannot select from `cte2` defined after it."
        ],
        relatedConceptIds: ["dbms-sql-simple-cte", "dbms-sql-recursive-cte", "dbms-sql-cte-vs-temp-table"],
        quickRevision: [
          {
            id: "qr-mcte-1",
            type: "Technical",
            question: "Spot the syntax error: `WITH A AS (SELECT 1) WITH B AS (SELECT * FROM A) SELECT * FROM B;`",
            answer: "The second `WITH` keyword is illegal; replace it with a comma `,`.",
            explanation: "Multiple CTEs share a single leading `WITH` keyword and are separated by commas: `WITH A AS (...), B AS (...)`."
          },
          {
            id: "qr-mcte-2",
            type: "Conceptual",
            question: "Can `CTE_1` reference `CTE_2` if `CTE_2` is defined right below `CTE_1`?",
            answer: "No; non-recursive chained CTEs only allow backward references to previously defined CTEs.",
            explanation: "Definitions must follow topological dependency order."
          }
        ]
      },
      {
        id: "dbms-sql-recursive-cte",
        title: "Recursive CTE (Anchor, Recursive Step & Termination)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Hierarchical & Graph Queries",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **recursive CTE** (`WITH RECURSIVE` in PostgreSQL/MySQL/SQLite; `WITH` in SQL Server/Oracle) evaluates a base **anchor member** unioned (`UNION ALL` / `UNION`) with a **recursive member** that references the CTE itself until an iteration emits zero new rows.",
        whyItExists:
          "Relational tables store trees and graphs (org charts, bill-of-materials, flight paths) using self-referencing foreign keys like `manager_id`. Fixed numbers of `SELF JOIN`s fail when hierarchy depth is arbitrary or unknown.",
        howItWorks:
          "1. **Anchor Member (Step 0)**: Executes once to populate the initial working table $W_0$ and final result $R = W_0$.\n2. **Recursive Step $i$**: Evaluates the recursive query reading **only the working table $W_{i-1}$** (the delta from the previous step, NOT all accumulated rows!) to compute new rows $W_i$.\n3. **Union & Accumulate**: Appends $W_i$ into $R$ (`UNION ALL` keeps all; `UNION` deduplicates against $R$ to stop cycles).\n4. **Termination**: Halts immediately when $W_i = \\emptyset$ (or when a `WHERE depth < max` or `CYCLE` guard triggers).",
        keyDetails: [
          "**Working Table Semantics**: On iteration $k$, the self-reference reads ONLY the rows generated in iteration $k-1$, preventing infinite re-expansion of older levels.",
          "**`UNION ALL` vs `UNION`**: `UNION ALL` is standard for trees (faster, no hash dedup); `UNION` (or PostgreSQL 14+ `CYCLE` clause) prevents infinite loops on cyclic graphs.",
          "**Safety Limit**: Always guard depth (`WHERE lvl < 100`) or engine caps (`MAXRECURSION` in SQL Server, `cte_max_recursion_depth` in MySQL) against corrupted cyclic data."
        ],
        workedExample: {
          title: "Org Chart Traversal: Anchor -> Step 1 -> Step 2 -> Termination",
          scenario:
            "`Org(emp_id, name, mgr_id)`: `(1, 'CEO', NULL)`, `(2, 'VP_Eng', 1)`, `(3, 'VP_Sales', 1)`, `(4, 'Lead', 2)`. Traverse hierarchy starting from CEO (`mgr_id IS NULL`).",
          expectedOutcome:
            "Anchor emits `(1, CEO, lvl=0)`. Step 1 emits `(2, VP_Eng, 1)` & `(3, VP_Sales, 1)`. Step 2 emits `(4, Lead, 2)`. Step 3 finds 0 children -> terminates cleanly!"
        },
        visual: {
          title: "Recursive CTE Iteration Trace (Anchor -> Step 1 -> Step 2 -> Stop)",
          caption: "Each step reads ONLY the previous step's working table until Step 3 yields 0 rows and terminates.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 0: Anchor Member (mgr_id IS NULL)",
                statusNote: "Working Table W0 = {(1, CEO, lvl 0)}",
                cells: [
                  { label: "1: CEO (lvl 0)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 1: Recursive Member JOIN W0",
                statusNote: "Finds direct reports of id=1 -> W1",
                cells: [
                  { label: "2: VP_Eng (lvl 1)", highlight: "success" },
                  { label: "3: VP_Sales (lvl 1)", highlight: "success" }
                ]
              },
              {
                stepTitle: "Step 2: Recursive Member JOIN W1",
                statusNote: "Finds direct reports of {2, 3} -> W2",
                cells: [
                  { label: "4: Lead (lvl 2)", highlight: "success" }
                ]
              },
              {
                stepTitle: "Step 3: Recursive Member JOIN W2 -> Empty!",
                statusNote: "No rows have mgr_id = 4 -> W3 = {} -> TERMINATE",
                cells: [
                  { label: "0 new rows (STOP)", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Anchor Member", desc: "Seeds `W0` with root node `(1, CEO, 0)`." },
            { label: "Recursive Delta Join", desc: "Joins `Org o ON o.mgr_id = h.emp_id` against only the previous wave `W_{i-1}`." },
            { label: "Termination Condition", desc: "Empty working set `W3 = ∅` ends execution and emits `W0 ∪ W1 ∪ W2`." }
          ],
          walkthroughSteps: [
            "Anchor runs once: `SELECT emp_id, name, 0 AS lvl FROM Org WHERE mgr_id IS NULL` -> produces `W0 = {(1, CEO, 0)}`.",
            "Iteration 1 joins `Org` with `W0`: matches `(2, VP_Eng)` and `(3, VP_Sales)` -> sets `lvl = 1` (`W1`).",
            "Iteration 2 joins `Org` with `W1`: matches `(4, Lead, mgr=2)` -> sets `lvl = 2` (`W2`).",
            "Iteration 3 joins `Org` with `W2`: zero employees report to `4` -> empty delta triggers termination!"
          ]
        },
        examples: [
          {
            title: "Hierarchical Org Chart With Depth Level (PostgreSQL / MySQL 8+)",
            description: "Traverse an arbitrarily deep reporting tree from the CEO downward.",
            language: "sql",
            code: `WITH RECURSIVE Hierarchy AS (
  -- Anchor member
  SELECT emp_id, name, mgr_id, 0 AS lvl
  FROM Org
  WHERE mgr_id IS NULL

  UNION ALL

  -- Recursive member
  SELECT o.emp_id, o.name, o.mgr_id, h.lvl + 1
  FROM Org o
  JOIN Hierarchy h ON o.mgr_id = h.emp_id
)
SELECT emp_id, name, lvl
FROM Hierarchy
ORDER BY lvl, emp_id;`,
            output: `emp_id | name     | lvl
-------+----------+----
1      | CEO      | 0
2      | VP_Eng   | 1
3      | VP_Sales | 1
4      | Lead     | 2`
          }
        ],
        complexity: {
          timeAverage: "$O(V + E)$ for tree traversal with index on `mgr_id`",
          timeWorst: "Infinite / capped if cycle exists without `UNION` dedup or cycle check",
          space: "$O(V)$ to accumulate result rows and current wave working table",
          notes: "Creating an index on `Org(mgr_id)` converts each level's join from full scan to fast index lookup."
        },
        prosCons: {
          advantages: [
            "Traverses arbitrary-depth hierarchies, BOM trees, and number sequences in pure SQL",
            "Delta working-table execution avoids re-scanning previously visited levels"
          ],
          disadvantages: [
            "Cycles in graph data cause infinite loops unless `UNION` or explicit cycle/depth guards are used",
            "Cannot use `ORDER BY`, `GROUP BY`, or outer joins on the recursive reference in most SQL dialects"
          ],
          useCases: [
            "Employee-manager org charts and category trees",
            "Bill of Materials (BOM) cost rollups and calendar/date series generation"
          ]
        },
        examPoints: [
          "Every recursive CTE requires two parts joined by `UNION ALL` (or `UNION`): an **anchor member** (non-recursive) and a **recursive member**.",
          "The recursive term references ONLY the **working table** (rows added in the immediately prior iteration), NOT the whole accumulated table.",
          "Termination happens automatically when the recursive step produces **zero rows**."
        ],
        relatedConceptIds: ["dbms-sql-multiple-ctes", "dbms-sql-cte-intro", "dbms-sql-cte-vs-subquery"],
        quickRevision: [
          {
            id: "qr-rcte-1",
            type: "Conceptual",
            question: "What causes a recursive CTE to terminate normally?",
            answer: "When a recursive iteration produces an empty working table (zero new rows).",
            explanation: "Once the recursive member returns 0 rows, there is nothing left to feed into the next iteration, so the engine returns the unioned result."
          },
          {
            id: "qr-rcte-2",
            type: "Technical",
            question: "When traversing a cyclic road-network graph in a recursive CTE, why might you replace `UNION ALL` with `UNION` (or track visited paths)?",
            answer: "To discard already-visited nodes so cycles do not loop infinitely.",
            explanation: "`UNION` removes rows already present in the accumulated result, shrinking the delta to 0 once all reachable nodes are visited (as long as columns don't include ever-increasing depth!)."
          }
        ]
      },
      {
        id: "dbms-sql-cte-vs-subquery",
        title: "CTE vs Subquery",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Query Structuring Choices",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Comparing **CTEs (`WITH`)** and **inline subqueries (`(...)`)** contrasts two ways of composing nested relational queries: named top-down blocks vs inline parenthesized expressions.",
        whyItExists:
          "Developers often wonder whether rewriting nested subqueries into CTEs changes performance or semantics. Understanding both logical capabilities and query-optimizer behavior prevents myths and bugs.",
        howItWorks:
          "1. **Syntactic Scope**: Subqueries sit inline inside `WHERE`, `SELECT`, or `FROM`; CTEs sit at the top via `WITH`.\n2. **Reuse & Recursion**: A CTE can be referenced multiple times in the main query and supports recursion; an inline `FROM` subquery cannot be referenced twice without duplicating its SQL.\n3. **Execution Plan Reality**: In modern planners (PostgreSQL 12+, SQL Server, MySQL 8), a non-recursive CTE referenced once usually compiles to the **exact same execution plan** as a derived subquery!",
        keyDetails: [
          "**Performance Myth**: CTEs are *not* inherently faster or slower than derived subqueries when inlined; examine `EXPLAIN` rather than guessing.",
          "**Scalar Placement**: You cannot put a CTE directly inside `WHERE salary > cte` without joining or selecting from it; inline scalar subqueries excel for quick single-value filters.",
          "**Materialization Control**: PostgreSQL allows `WITH x AS MATERIALIZED (...)` to force single-evaluation caching when a CTE is referenced multiple times."
        ],
        workedExample: {
          title: "Self-Comparing Monthly Totals: Subquery Duplication vs Single CTE",
          scenario:
            "Compare each month's revenue (`MonthRev(m, rev)`) against the overall average monthly revenue.",
          expectedOutcome:
            "With a derived subquery, `MonthRev` must be written twice (in `FROM` and inside `WHERE rev > (SELECT AVG(rev) FROM (...))`). With a CTE, `MonthRev` is defined once and referenced twice."
        },
        visual: {
          title: "Structural Comparison: Repeated Subquery vs Shared CTE",
          caption: "When a derived relation is referenced multiple times, a CTE eliminates duplicate logic.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "subq",
                title: "Inline Derived Subqueries",
                subtitle: "Inside-out nesting",
                items: [
                  "Defined inside FROM/WHERE",
                  "Must repeat SQL if used 2x",
                  "No recursion support",
                  "Ideal for quick scalar WHERE"
                ],
                tone: "warn"
              },
              {
                id: "cte",
                title: "Common Table Expression",
                subtitle: "Top-down WITH block",
                items: [
                  "Defined once at top",
                  "Referenced N times in main query",
                  "Supports WITH RECURSIVE",
                  "Same optimizer plan if used 1x"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "subq", to: "cte", label: "Refactor for reuse / recursion", bidirectional: true }
            ]
          },
          components: [
            { label: "Single-Use Parity", desc: "Used once in `FROM`, both produce identical relational algebra trees." },
            { label: "Multi-Use & Recursion", desc: "Only CTEs allow multiple self-references and `WITH RECURSIVE`." }
          ],
          walkthroughSteps: [
            "Identify whether the inner block is a quick scalar check (`WHERE id IN (...)`) or a multi-step relation.",
            "If referenced twice (e.g., `SELECT * FROM MonthRev WHERE rev > (SELECT AVG(rev) FROM MonthRev)`), extract to a CTE.",
            "Verify with `EXPLAIN` whether the planner inlines or shares the scan."
          ]
        },
        examples: [
          {
            title: "Reusing One CTE Instead of Duplicating a Subquery",
            description: "Compare each department's total payroll against the average department payroll.",
            language: "sql",
            code: `-- Clean CTE referenced twice
WITH DeptPayroll AS (
  SELECT dept_id, SUM(salary) AS payroll
  FROM Employees
  GROUP BY dept_id
)
SELECT dept_id, payroll
FROM DeptPayroll
WHERE payroll > (SELECT AVG(payroll) FROM DeptPayroll);`,
            output: `dept_id | payroll
--------+--------
10      | 240000`
          }
        ],
        complexity: {
          timeAverage: "Identical to derived subquery when inlined ($O(N)$)",
          space: "Identical unless explicitly `MATERIALIZED` ($O(G)$)",
          notes: "Only correlated subqueries differ fundamentally because they depend on outer-row variables."
        },
        prosCons: {
          advantages: [
            "CTEs drastically improve readability and avoid duplicating subqueries",
            "Subqueries remain terser for one-line `WHERE col IN (SELECT ...)` checks"
          ],
          disadvantages: [
            "CTEs cannot directly appear inline inside a `WHERE` expression without a `SELECT` wrapper"
          ],
          useCases: [
            "Use subqueries for quick scalar/`IN`/`EXISTS` predicates",
            "Use CTEs for multi-step pipelines, self-joins, and recursive trees"
          ]
        },
        comparisonTable: {
          title: "CTE vs Subquery",
          headers: ["Dimension", "CTE (WITH)", "Inline Subquery"],
          rows: [
            ["Readability", "Top-down, named stages", "Inside-out when deeply nested"],
            ["Reusability in Same Query", "Yes (reference multiple times)", "No (must duplicate code)"],
            ["Recursion", "Yes (`WITH RECURSIVE`)", "No"],
            ["Correlated Per-Row Use", "No (except via LATERAL)", "Yes (natural in WHERE/SELECT)"]
          ]
        },
        examPoints: [
          "CTEs are NOT automatically faster than subqueries; modern optimizers inline single-use CTEs into the same physical plan.",
          "Correlated per-row checks (`WHERE e.sal > (SELECT AVG(...) WHERE dept = e.dept)`) must use a subquery (or `LATERAL`), not a standard CTE."
        ],
        relatedConceptIds: ["dbms-sql-cte-intro", "dbms-sql-cte-vs-temp-table", "dbms-sql-subqueries"],
        quickRevision: [
          {
            id: "qr-cvsq-1",
            type: "Comparison",
            question: "When is an inline subquery strictly better suited than a standalone CTE?",
            answer: "For correlated row-by-row predicates (`EXISTS`, `NOT EXISTS`, per-row scalar comparisons) inside `WHERE`.",
            explanation: "A CTE cannot directly reference columns of the main query's `FROM` clause, whereas a correlated subquery naturally binds outer row columns."
          },
          {
            id: "qr-cvsq-2",
            type: "Conceptual",
            question: "Does converting a single derived `FROM` subquery into a CTE automatically speed up query execution?",
            answer: "No; modern query optimizers typically inline the CTE and produce the exact same execution plan.",
            explanation: "CTEs primarily improve maintainability, reuse, and recursion—not automatic caching."
          }
        ]
      },
      {
        id: "dbms-sql-cte-vs-temp-table",
        title: "CTE vs Temporary Table",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Lifetime & Storage Trade-offs",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Comparing **CTEs** and **Temporary Tables (`CREATE TEMP TABLE` / `#temp`)** contrasts an ephemeral single-query virtual expression against a physically materialized, session-scoped table capable of holding indexes and statistics.",
        whyItExists:
          "Complex reporting scripts and stored procedures often process millions of intermediate rows across multiple steps. Choosing a CTE when an indexed temp table is needed causes repeated recomputation or bad join cardinality estimates.",
        howItWorks:
          "1. **Lifetime**: A CTE lives only for **one SQL statement**; a Temporary Table persists for the **entire database session** (or until `DROP TABLE`) and can be queried by dozens of statements.\n2. **Storage & Statistics**: CTEs have no persistent storage and no table statistics/indexes; Temp Tables reside in tempdb/temp buffers, allow `CREATE INDEX`, and maintain histogram statistics for the optimizer.\n3. **Concurrency**: Temp tables are private to the session that created them (zero cross-session locking conflicts).",
        keyDetails: [
          "**Indexing**: You can create B+ Tree indexes on a Temp Table (`CREATE INDEX idx ON #tmp(id)`), never on a CTE.",
          "**Multi-Statement Reuse**: A stored procedure running 5 downstream queries against one expensive intermediate join should materialize into a Temp Table once.",
          "**Write Overhead**: Temp tables incur temp-disk I/O and metadata allocation, making CTEs faster for lightweight single-query pipelines."
        ],
        workedExample: {
          title: "Reusing Expensive 10M-Row Join Across Three Procedure Queries",
          scenario:
            "A billing job joins `Orders (10M)` with `LineItems (40M)` and then runs 3 separate summary reports (`by_region`, `by_category`, `top_skus`).",
          expectedOutcome:
            "A CTE cannot span 3 separate `SELECT` statements (would recompute the 40M join 3 times). A `TEMP TABLE` materializes once, gets an index on `region`, and serves all 3 reports rapidly."
        },
        visual: {
          title: "Lifetime, Storage & Indexing: CTE vs Temporary Table",
          caption: "CTEs live inside a single statement without indexes; Temp Tables survive across statements with full indexing.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "cte",
                title: "CTE (WITH ...)",
                subtitle: "Single-Statement Scope",
                items: [
                  "Lifetime: 1 SQL statement",
                  "Storage: Virtual / Inlined",
                  "Indexes/Stats: None",
                  "Zero DDL overhead"
                ],
                tone: "accent"
              },
              {
                id: "tmp",
                title: "Temporary Table (#tmp)",
                subtitle: "Session-Scoped Table",
                items: [
                  "Lifetime: Entire session",
                  "Storage: Materialized in tempdb",
                  "Indexes/Stats: Full B+ Tree",
                  "Reusable across N statements"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "cte", to: "tmp", label: "Upgrade when reused across statements or needs index" }
            ]
          },
          components: [
            { label: "Ephemeral CTE", desc: "Zero schema DDL, ideal when one query consumes the logic." },
            { label: "Materialized Temp Table", desc: "Pays one-time write cost to unlock indexes, stats, and multi-statement reuse." }
          ],
          walkthroughSteps: [
            "Count how many separate SQL statements consume the intermediate result: 1 -> CTE; >= 2 -> Temp Table.",
            "Check intermediate row volume: if millions of rows need fast subsequent joins, materialize in a Temp Table and add an index.",
            "Verify cleanup: CTEs vanish automatically; Temp Tables auto-drop when the session closes."
          ]
        },
        examples: [
          {
            title: "Session-Scoped Temp Table With Index for Multi-Query Reuse",
            description: "Materialize expensive aggregation once and index it for multiple downstream queries.",
            language: "sql",
            code: `CREATE TEMP TABLE tmp_paid_totals AS
SELECT cust_id, SUM(amt) AS total_amt
FROM Orders
WHERE status = 'PAID'
GROUP BY cust_id;

CREATE INDEX idx_tmp_cust ON tmp_paid_totals(cust_id);

-- Reused across two independent statements:
SELECT COUNT(*) FROM tmp_paid_totals WHERE total_amt > 1000;
SELECT * FROM tmp_paid_totals ORDER BY total_amt DESC LIMIT 5;`,
            output: `count: 42
(top 5 customers returned using materialized temp table)`
          }
        ],
        complexity: {
          timeAverage: "CTE: zero DDL cost; Temp Table: $O(K \\log K)$ write + index build, then $O(\\log K)$ lookups",
          space: "CTE: $O(1)$ if pipelined; Temp Table: $O(K)$ in temp tablespace",
          notes: "For small datasets in one query, CTE wins; for multi-step procedures on large data, Temp Tables win."
        },
        prosCons: {
          advantages: [
            "CTEs need no DDL permissions, zero disk cleanup, and zero write amplification for 1-query use",
            "Temp Tables allow indexes, optimizer statistics, and reuse across multiple statements"
          ],
          disadvantages: [
            "CTEs cannot span multiple statements or hold indexes",
            "Temp Tables consume temp storage and trigger recompilation/DDL overhead for tiny datasets"
          ],
          useCases: [
            "CTEs: analytical SELECT queries, recursive hierarchies, readable views",
            "Temp Tables: stored procedure staging, batch ETL, indexing intermediate joins"
          ]
        },
        comparisonTable: {
          title: "CTE vs Temporary Table",
          headers: ["Feature", "CTE", "Temporary Table"],
          rows: [
            ["Scope / Lifetime", "Single SQL statement", "Entire connection/session"],
            ["Physical Storage", "Logical (inlined or transient buffer)", "Physical temp tablespace"],
            ["Indexes & Statistics", "Not supported", "Supported (`CREATE INDEX`)"],
            ["Recursion", "Supported (`WITH RECURSIVE`)", "Not built-in (needs loop)"]
          ]
        },
        examPoints: [
          "CTEs cannot carry indexes or column statistics; Temporary Tables support both.",
          "If an intermediate result is queried by 3 separate statements in a stored procedure, a Temporary Table avoids recomputing it 3 times."
        ],
        relatedConceptIds: ["dbms-sql-cte-vs-subquery", "dbms-sql-multiple-ctes", "dbms-sql-proc-intro"],
        quickRevision: [
          {
            id: "qr-cvtmp-1",
            type: "Scenario",
            question: "A stored procedure aggregates 50M log rows once and then runs 4 separate analytical queries against that intermediate summary. Should you use a CTE or a Temp Table?",
            answer: "A Temporary Table.",
            explanation: "A CTE expires after a single statement, forcing 4 full scans of the 50M-row table. A Temp Table materializes once and can even be indexed."
          },
          {
            id: "qr-cvtmp-2",
            type: "Comparison",
            question: "Which supports `CREATE INDEX` and optimizer column histograms: CTE or Temporary Table?",
            answer: "Temporary Table only.",
            explanation: "CTEs are virtual query expressions scoped to one statement and have no persistent catalog object for indexes."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-sql-windows",
    title: "3. SQL Window Functions (OVER, Ranking, Offsets & Frames)",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Row-preserving analytical computations over partitions and ordered frames: `OVER()`, `PARTITION BY`, `ORDER BY`, ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`), navigation (`LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`), running totals, moving averages, and `ROWS` vs `RANGE` frames.",
    concepts: [
      {
        id: "dbms-sql-window-intro",
        title: "Introduction to Window Functions",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Window Foundations",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **window function** performs a calculation across a set of table rows related to the current row—a *window*—while **preserving every individual row** in the output rather than collapsing rows into one group summary like `GROUP BY`.",
        whyItExists:
          "Standard `GROUP BY` collapses detail rows: if you `GROUP BY dept`, you lose individual employee names and salaries. Window functions let you show each employee's salary *alongside* their department total, rank, or running sum in one scan.",
        howItWorks:
          "1. **Logical Order**: Window functions run **after** `FROM`, `JOIN`, `WHERE`, `GROUP BY`, and `HAVING`, and **just before** final `ORDER BY` and `LIMIT`.\n2. **Row Preservation**: If 10 rows survive `WHERE`, the window step emits 10 rows—each augmented with a computed window column.\n3. **Independent Windows**: Multiple window functions with different `OVER (...)` clauses can coexist in the same `SELECT` list.",
        keyDetails: [
          "**`GROUP BY` vs Window**: `GROUP BY` reduces $N$ rows to $G$ groups; Window keeps all $N$ rows.",
          "**No Window in `WHERE`/`GROUP BY`**: Because windowing runs late in SQL execution, window functions are legal ONLY in `SELECT` and `ORDER BY`.",
          "**Three Families**: Ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`), Value/Offset (`LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`), and Aggregate (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX` + `OVER`)."
        ],
        workedExample: {
          title: "Showing Individual Salary Alongside Department Total",
          scenario:
            "`Emp(name, dept, salary)`: `('Asha', 'IT', 60)`, `('Bikram', 'IT', 80)`, `('Charu', 'HR', 50)`.",
          expectedOutcome:
            "`GROUP BY dept` collapses 3 rows into 2. `SUM(salary) OVER (PARTITION BY dept)` keeps all 3 rows, appending `140` to Asha & Bikram and `50` to Charu."
        },
        visual: {
          title: "GROUP BY Collapse vs Window Function Row Preservation",
          caption: "Window functions keep every detail row intact while attaching the partition aggregate.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Table: Emp (3 Rows)",
            beforeHeaders: ["name", "dept", "salary"],
            beforeRows: [
              ["Asha", "IT", "60"],
              ["Bikram", "IT", "80"],
              ["Charu", "HR", "50"]
            ],
            afterTitle: "GROUP BY vs Window Output",
            afterTables: [
              {
                name: "GROUP BY dept (Collapses to 2 Rows)",
                headers: ["dept", "dept_total"],
                rows: [
                  ["IT", "140"],
                  ["HR", "50"]
                ]
              },
              {
                name: "SUM(salary) OVER (PARTITION BY dept) (Keeps 3 Rows)",
                headers: ["name", "dept", "salary", "dept_total"],
                rows: [
                  ["Asha", "IT", "60", "140"],
                  ["Bikram", "IT", "80", "140"],
                  ["Charu", "HR", "50", "50"]
                ]
              }
            ]
          },
          components: [
            { label: "Detail Preservation", desc: "`name` and `salary` remain visible on every row." },
            { label: "Window Column", desc: "`dept_total` computes `60+80=140` for IT rows and `50` for HR." }
          ],
          walkthroughSteps: [
            "Filter rows via `WHERE` (none here; all 3 rows enter the window phase).",
            "Group rows logically by `dept` (`IT` = {60, 80}, `HR` = {50}) without collapsing rows.",
            "Attach `140` to both IT rows and `50` to HR, preserving all 3 output rows."
          ]
        },
        examples: [
          {
            title: "Employee Salary Share Within Department",
            description: "Compute each employee's percentage share of their department payroll.",
            language: "sql",
            code: `SELECT
  name,
  dept,
  salary,
  SUM(salary) OVER (PARTITION BY dept) AS dept_total,
  ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY dept), 1) AS pct_share
FROM Emp;`,
            output: `name   | dept | salary | dept_total | pct_share
-------+------+--------+------------+----------
Asha   | IT   | 60     | 140        | 42.9
Bikram | IT   | 80     | 140        | 57.1
Charu  | HR   | 50     | 50         | 100.0`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ if sorting is needed for `PARTITION BY` / `ORDER BY`",
          space: "$O(N)$ for sort or partition buffer",
          notes: "Much faster than self-joining a `GROUP BY` subquery when computing multiple metrics."
        },
        prosCons: {
          advantages: [
            "Retains row-level granularity alongside group aggregates",
            "Replaces expensive self-joins and correlated subqueries with a single pass"
          ],
          disadvantages: [
            "Cannot be referenced directly in `WHERE` or `HAVING` without a CTE/subquery wrapper"
          ],
          useCases: [
            "Leaderboards, percent-of-total shares, running balances, and period-over-period comparisons"
          ]
        },
        examPoints: [
          "Window functions NEVER reduce the number of rows returned by the query.",
          "Logical execution order: `FROM -> WHERE -> GROUP BY -> HAVING -> WINDOW/SELECT -> DISTINCT -> ORDER BY -> LIMIT`."
        ],
        relatedConceptIds: ["dbms-sql-over-clause", "dbms-sql-partition-by", "dbms-sql-simple-cte"],
        quickRevision: [
          {
            id: "qr-win-intro-1",
            type: "Comparison",
            question: "How many rows does `SELECT name, SUM(salary) OVER () FROM Emp` return if `Emp` has 12 rows?",
            answer: "12 rows.",
            explanation: "Window functions preserve every input row, appending the grand total to each of the 12 rows."
          },
          {
            id: "qr-win-intro-2",
            type: "Technical",
            question: "In which two SQL clauses are window functions legally permitted?",
            answer: "`SELECT` and `ORDER BY` (plus `QUALIFY` in dialects like Snowflake/BigQuery/DuckDB).",
            explanation: "They cannot appear in `WHERE`, `GROUP BY`, or `HAVING` because those execute prior to windowing."
          }
        ]
      },
      {
        id: "dbms-sql-over-clause",
        title: "The OVER() Clause & Named WINDOW Definitions",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Window Syntax",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`OVER (...)` clause** is the syntactic marker that turns an aggregate or ranking function into a window function by specifying the **partition**, **ordering**, and **frame** window for each row.",
        whyItExists:
          "Without `OVER`, `SUM(salary)` is a collapsing aggregate requiring `GROUP BY`. Adding `OVER ()` tells the SQL engine to evaluate `SUM` across a sliding/partitioned window without collapsing rows.",
        howItWorks:
          "1. **Empty `OVER ()`**: Treats the entire query result set (post-`WHERE`) as **one single partition**, producing global totals/counts on every row.\n2. **Three Optional Sub-clauses**: `OVER (PARTITION BY ... ORDER BY ... ROWS/RANGE BETWEEN ...)`.\n3. **Named `WINDOW` Reuse**: Defining `WINDOW w AS (PARTITION BY dept ORDER BY salary DESC)` after `HAVING` allows multiple expressions (`RANK() OVER w`, `SUM(salary) OVER w`) to share one specification and one sort pass.",
        keyDetails: [
          "**`OVER ()` = Global Window**: Computes grand total or global count across all surviving rows.",
          "**Shared Sort Optimization**: Naming a `WINDOW w` avoids duplicating long `OVER (...)` clauses and hints the planner to reuse the sort order."
        ],
        workedExample: {
          title: "Grand Total & Global Average Using Empty OVER()",
          scenario:
            "`Orders(oid, amt)`: `(1, 100)`, `(2, 300)`, `(3, 200)`.",
          expectedOutcome:
            "`SUM(amt) OVER ()` yields `600` on every row; `AVG(amt) OVER ()` yields `200` on every row."
        },
        visual: {
          title: "Anatomy of OVER (...) & Global Empty OVER()",
          caption: "Empty OVER() wraps the entire post-WHERE table as a single window.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "fn",
                title: "Function Call",
                subtitle: "SUM(amt) / RANK()",
                items: ["Aggregate, Ranking, or Offset"],
                tone: "neutral"
              },
              {
                id: "over",
                title: "OVER (...)",
                subtitle: "Window Specification",
                items: ["1. PARTITION BY (Split)", "2. ORDER BY (Sort)", "3. Frame (Slice)"],
                tone: "accent"
              },
              {
                id: "win",
                title: "Empty OVER ()",
                subtitle: "All rows = 1 Window",
                items: ["SUM = 600 on all 3 rows", "AVG = 200 on all 3 rows"],
                tone: "success"
              }
            ],
            links: [
              { from: "fn", to: "over", label: "Converts to Window Function" },
              { from: "over", to: "win", label: "Omit clauses -> Global" }
            ]
          },
          components: [
            { label: "PARTITION BY", desc: "Divides rows into independent groups (optional)." },
            { label: "ORDER BY", desc: "Sorts rows inside each partition (optional for SUM, mandatory for RANK/LAG)." },
            { label: "Frame Clause", desc: "Restricts rows around current row (`ROWS`/`RANGE`, optional)." }
          ],
          walkthroughSteps: [
            "Engine sees `OVER ()` after `SUM(amt)` and skips `GROUP BY` row collapsing.",
            "With no `PARTITION BY`, all 3 rows `(100, 300, 200)` belong to 1 global partition.",
            "Sum `600` and average `200` are attached to each of the 3 rows."
          ]
        },
        examples: [
          {
            title: "Empty OVER() and Named WINDOW Clause",
            description: "Compute grand total with OVER() and reuse a named window w.",
            language: "sql",
            code: `SELECT
  oid,
  amt,
  SUM(amt) OVER () AS grand_total,
  RANK() OVER w AS global_rank
FROM Orders
WINDOW w AS (ORDER BY amt DESC);`,
            output: `oid | amt | grand_total | global_rank
----+-----+-------------+------------
2   | 300 | 600         | 1
3   | 200 | 600         | 2
1   | 100 | 600         | 3`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ for empty `OVER ()`; $O(N \\log N)$ if `ORDER BY` is inside `OVER`",
          space: "$O(N)$ or $O(1)$ depending on frame",
          notes: "Named `WINDOW` clauses allow the planner to perform a single sort pass for multiple window functions."
        },
        prosCons: {
          advantages: [
            "Empty `OVER()` computes grand totals without an extra cross join",
            "Named `WINDOW w` eliminates duplicate window specs across complex SELECT lists"
          ],
          disadvantages: [
            "Forgetting `OVER` turns a query into a collapsing aggregate error if non-grouped columns are selected"
          ],
          useCases: [
            "Computing percent-of-grand-total (`amt / SUM(amt) OVER ()`)",
            "Sharing one partition/order specification across RANK, DENSE_RANK, and SUM"
          ]
        },
        examPoints: [
          "`SUM(x) OVER ()` computes the total across ALL rows surviving `WHERE`, whereas `SUM(x)` without `OVER` collapses the table.",
          "The named `WINDOW w AS (...)` clause appears *after* `HAVING` and *before* `ORDER BY`."
        ],
        relatedConceptIds: ["dbms-sql-window-intro", "dbms-sql-partition-by", "dbms-sql-window-order-by"],
        quickRevision: [
          {
            id: "qr-over-1",
            type: "Output-Based",
            question: "What does `COUNT(*) OVER ()` return on every row of a 5-row result set?",
            answer: "`5` on all 5 rows.",
            explanation: "Empty `OVER ()` places all 5 rows into a single global partition."
          },
          {
            id: "qr-over-2",
            type: "Technical",
            question: "Where in a SQL query does the optional `WINDOW w AS (...)` clause sit?",
            answer: "After `HAVING` and before `ORDER BY`.",
            explanation: "Because windowing occurs after grouping/filtering and before final sorting."
          }
        ]
      },
      {
        id: "dbms-sql-partition-by",
        title: "PARTITION BY Clause",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Window Partitioning",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`PARTITION BY col1, col2` inside `OVER (...)` divides the input rows into **independent logical buckets** (partitions) so the window function resets its computation at every partition boundary.",
        whyItExists:
          "Without `PARTITION BY`, ranking or running totals cross department, customer, or region boundaries—mixing one user's ledger balance into another user's account.",
        howItWorks:
          "1. **Bucket Grouping**: Rows sharing identical values in the `PARTITION BY` keys form one partition.\n2. **NULL Grouping**: Unlike `WHERE` comparisons, `PARTITION BY` groups all `NULL` keys together into their own single partition (just like `GROUP BY`).\n3. **Reset Per Partition**: Counters (`ROW_NUMBER`), totals (`SUM`), and offsets (`LAG`) restart cleanly at the start of each partition and never leak across boundaries.",
        keyDetails: [
          "**Boundary Isolation**: `LAG` on the first row of Partition B returns `NULL` (or default), NEVER the last row of Partition A.",
          "**Multi-Column Partitioning**: `PARTITION BY country, year` creates one bucket per `(country, year)` pair.",
          "**NULLs Group Together**: All rows with `dept IS NULL` share one partition."
        ],
        workedExample: {
          title: "Independent Ranking Per Department via PARTITION BY",
          scenario:
            "`Scores(player, team, pts)`: `('A', 'Red', 90)`, `('B', 'Red', 70)`, `('C', 'Blue', 85)`, `('D', 'Blue', 60)`.",
          expectedOutcome:
            "Partitioning by `team` resets rank to `1` for both `Red` (A=1, B=2) and `Blue` (C=1, D=2)."
        },
        visual: {
          title: "PARTITION BY Splitting Rows Into Isolated Windows",
          caption: "Each team forms an independent partition where rank resets to 1.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Unpartitioned Scores Table",
            beforeHeaders: ["player", "team", "pts"],
            beforeRows: [
              ["A", "Red", "90"],
              ["B", "Red", "70"],
              ["C", "Blue", "85"],
              ["D", "Blue", "60"]
            ],
            afterTitle: "Partitioned Windows (PARTITION BY team ORDER BY pts DESC)",
            afterTables: [
              {
                name: "Partition 1: team = 'Blue'",
                headers: ["player", "pts", "team_rank"],
                rows: [
                  ["C", "85", "1"],
                  ["D", "60", "2"]
                ]
              },
              {
                name: "Partition 2: team = 'Red'",
                headers: ["player", "pts", "team_rank"],
                rows: [
                  ["A", "90", "1"],
                  ["B", "70", "2"]
                ]
              }
            ]
          },
          components: [
            { label: "Blue Partition", desc: "Ranks C=1, D=2 independently of Red." },
            { label: "Red Partition", desc: "Resets counter to 1 for A=1, B=2." }
          ],
          walkthroughSteps: [
            "Engine splits rows by `team` into `'Blue'` `{C:85, D:60}` and `'Red'` `{A:90, B:70}`.",
            "Sorts each partition independently by `pts DESC`.",
            "Assigns `1, 2` inside Blue and resets to `1, 2` inside Red."
          ]
        },
        examples: [
          {
            title: "Per-Customer Running Spend Resetting at Boundaries",
            description: "Partition by cust_id so each customer's running balance starts fresh.",
            language: "sql",
            code: `SELECT
  player,
  team,
  pts,
  ROW_NUMBER() OVER (PARTITION BY team ORDER BY pts DESC) AS team_rank
FROM Scores;`,
            output: `player | team | pts | team_rank
-------+------+-----+----------
C      | Blue | 85  | 1
D      | Blue | 60  | 2
A      | Red  | 90  | 1
B      | Red  | 70  | 2`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ to sort by `(partition_cols, order_cols)`",
          space: "$O(P)$ for largest partition buffer",
          notes: "An index on `(team, pts DESC)` lets the planner stream partitions without sorting."
        },
        prosCons: {
          advantages: [
            "Eliminates cross-entity data leakage in ranks, running totals, and LAG/LEAD",
            "Can partition differently for different columns in the same SELECT"
          ],
          disadvantages: [
            "Large unsorted partitions require sorting or hash partitioning memory"
          ],
          useCases: [
            "Per-user sessionization, per-account running balances, top-K per category"
          ]
        },
        examPoints: [
          "Just like `GROUP BY`, `PARTITION BY` treats all `NULL` values as belonging to the **same** partition.",
          "`PARTITION BY` is optional: omitting it treats the entire result set as one partition."
        ],
        relatedConceptIds: ["dbms-sql-over-clause", "dbms-sql-window-order-by", "dbms-sql-lag"],
        quickRevision: [
          {
            id: "qr-part-1",
            type: "Conceptual",
            question: "How does `PARTITION BY` handle rows where the partition column is `NULL`?",
            answer: "All `NULL` rows are grouped together into a single `NULL` partition.",
            explanation: "Both `GROUP BY` and `PARTITION BY` treat `NULL`s as equal for grouping purposes."
          },
          {
            id: "qr-part-2",
            type: "Output-Based",
            question: "In `LAG(amt) OVER (PARTITION BY acct_id ORDER BY tx_date)`, what does `LAG` return for the very first transaction of `acct_id = 2`?",
            answer: "`NULL` (not the last transaction of `acct_id = 1`).",
            explanation: "Window functions never cross partition boundaries."
          }
        ]
      },
      {
        id: "dbms-sql-window-order-by",
        title: "ORDER BY Inside OVER() vs Query-Level ORDER BY",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Window Ordering & Cumulative Default",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`ORDER BY` inside `OVER (...)` defines the **sequence of rows within each partition** for ranking, offset navigation, and cumulative framing—which is completely distinct from the query-level `ORDER BY` that sorts the final output.",
        whyItExists:
          "Adding `ORDER BY` inside `OVER` not only orders rows for `RANK()` or `LAG()`, it also subtly changes aggregate functions (`SUM`, `AVG`) from whole-partition totals into **cumulative running aggregates** by default!",
        howItWorks:
          "1. **Mandatory for Ranking & Offsets**: `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, and `LEAD` require `ORDER BY` inside `OVER`.\n2. **Implicit Frame Shift**: When you write `SUM(x) OVER (ORDER BY dt)` *without* an explicit frame, SQL defaults to **`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`**, producing a cumulative running total (including peers with equal `dt`) instead of a flat partition sum!\n3. **Final Output Order**: Relying on `OVER (ORDER BY ...)` to guarantee the final output row order is unsafe when multiple windows exist; always add a query-level `ORDER BY` at the end if display order matters.",
        keyDetails: [
          "**Hidden Running-Total Behavior**: `SUM(x) OVER (PARTITION BY dept)` = whole dept sum; `SUM(x) OVER (PARTITION BY dept ORDER BY dt)` = running cumulative sum!",
          "**`NULLS FIRST` / `NULLS LAST`**: Explicitly control where `NULL`s rank (`ORDER BY score DESC NULLS LAST`).",
          "**Tie-Breaker Best Practice**: Include a unique column (`ORDER BY dt, tx_id`) so `ROW_NUMBER` and running sums stay deterministic."
        ],
        workedExample: {
          title: "How Adding ORDER BY Inside OVER() Changes SUM()",
          scenario:
            "`Sales(day, amt)`: `(1, 100)`, `(2, 200)`, `(3, 300)`.",
          expectedOutcome:
            "`SUM(amt) OVER ()` returns `600, 600, 600`. Adding `ORDER BY day` turns it into `100, 300, 600` automatically!"
        },
        visual: {
          title: "Effect of Adding ORDER BY Inside OVER() on SUM(amt)",
          caption: "Without ORDER BY, the default frame is the whole partition; with ORDER BY, it shrinks to UNBOUNDED PRECEDING..CURRENT ROW.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sales(day, amt)",
            beforeHeaders: ["day", "amt"],
            beforeRows: [
              ["1", "100"],
              ["2", "200"],
              ["3", "300"]
            ],
            afterTitle: "SUM(amt) OVER () vs SUM(amt) OVER (ORDER BY day)",
            afterTables: [
              {
                name: "No ORDER BY -> Whole Partition",
                headers: ["day", "amt", "total_sum"],
                rows: [
                  ["1", "100", "600"],
                  ["2", "200", "600"],
                  ["3", "300", "600"]
                ]
              },
              {
                name: "With ORDER BY day -> Default Running Sum",
                headers: ["day", "amt", "running_sum"],
                rows: [
                  ["1", "100", "100"],
                  ["2", "200", "300"],
                  ["3", "300", "600"]
                ]
              }
            ]
          },
          components: [
            { label: "Whole Frame Default", desc: "When `ORDER BY` is omitted, frame covers all rows in partition." },
            { label: "Cumulative Frame Default", desc: "When `ORDER BY` is present, default is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`." }
          ],
          walkthroughSteps: [
            "Without `ORDER BY`, every row sees `{100, 200, 300}` -> sum = `600`.",
            "Adding `ORDER BY day` activates the default cumulative `RANGE` frame up to the current `day`.",
            "Day 1 sees `{100}` -> `100`; Day 2 sees `{100, 200}` -> `300`; Day 3 sees `{100, 200, 300}` -> `600`."
          ]
        },
        examples: [
          {
            title: "Comparing Window ORDER BY With Query ORDER BY",
            description: "Observe whole-partition sum vs default running sum and deterministic sorting.",
            language: "sql",
            code: `SELECT
  day,
  amt,
  SUM(amt) OVER () AS total_sum,
  SUM(amt) OVER (ORDER BY day) AS running_sum
FROM Sales
ORDER BY day;`,
            output: `day | amt | total_sum | running_sum
----+-----+-----------+------------
1   | 100 | 600       | 100
2   | 200 | 600       | 300
3   | 300 | 600       | 600`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sorting the window",
          space: "$O(N)$ if sort spills; $O(1)$ accumulator during scan",
          notes: "Alignment between window `ORDER BY` and outer `ORDER BY` lets the optimizer skip a second sort."
        },
        prosCons: {
          advantages: [
            "Makes cumulative running totals concise (`SUM(x) OVER (ORDER BY dt)`)"
          ],
          disadvantages: [
            "Default `RANGE` mode lumps tied `ORDER BY` values together—often surprising developers expecting `ROWS` behavior",
            "Forgetting outer `ORDER BY` when using multiple different windows yields unpredictable final row order"
          ],
          useCases: [
            "Sorting partitions for ranking, cumulative sums, and time-series offsets"
          ]
        },
        examPoints: [
          "Adding `ORDER BY` inside `OVER()` on `SUM`/`AVG`/`COUNT` implicitly switches the default frame from the entire partition to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.",
          "With tied `ORDER BY` values, that default `RANGE` frame includes ALL tied peers in the running total!"
        ],
        relatedConceptIds: ["dbms-sql-over-clause", "dbms-sql-running-total", "dbms-sql-rows-vs-range"],
        quickRevision: [
          {
            id: "qr-wob-1",
            type: "Output-Based",
            question: "If two sales on `day = 2` both have `amt = 100` (after `day = 1` had `50`), what does `SUM(amt) OVER (ORDER BY day)` return for BOTH `day = 2` rows?",
            answer: "`250` on BOTH rows.",
            explanation: "Because the default frame with `ORDER BY` is `RANGE` (not `ROWS`), both `day = 2` rows are peers and both include `50 + 100 + 100 = 250`."
          },
          {
            id: "qr-wob-2",
            type: "Conceptual",
            question: "Does `OVER (ORDER BY salary DESC)` guarantee the final `SELECT` result rows are returned sorted by `salary DESC`?",
            answer: "No (especially when multiple `OVER` clauses or joins exist); always write an explicit outer `ORDER BY`.",
            explanation: "Window `ORDER BY` controls logical window framing, not guaranteed final query presentation order."
          }
        ]
      },
      {
        id: "dbms-sql-row-number",
        title: "ROW_NUMBER() Window Function",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Ranking Functions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`ROW_NUMBER()` assigns a **strictly unique, consecutive integer** (`1, 2, 3, ...`) to every row within its partition according to the `ORDER BY` clause, never producing ties.",
        whyItExists:
          "Deduplicating identical records, implementing keyset-style pagination, and picking *exactly* one winner per group (even when scores tie) require unique sequential numbering.",
        howItWorks:
          "1. **Partition & Sort**: Partitions rows (if `PARTITION BY` is specified) and sorts by the `ORDER BY` expression.\n2. **Monotonic Counter**: Starts at `1` for the first row and increments by `+1` for every subsequent row (`1, 2, 3, 4`), even when two rows have identical `ORDER BY` values.\n3. **Tie Determinism**: If tied values exist without a unique tie-breaker column (e.g., `ORDER BY score DESC, id ASC`), the relative order among tied rows is non-deterministic.",
        keyDetails: [
          "**Always Unique Within Partition**: Output is strictly `1, 2, 3, ..., k` with no gaps and no duplicates.",
          "**No Arguments**: Syntax is always `ROW_NUMBER() OVER (...)` (takes zero arguments).",
          "**Deduplication Pattern**: Partition by duplicate key, assign `ROW_NUMBER()`, keep `rn = 1`."
        ],
        workedExample: {
          title: "Assigning Unique row_num 1, 2, 3, 4 on Sample Salary/Score Table",
          scenario:
            "`Players(name, score)`: `('Asha', 95)`, `('Bikram', 90)`, `('Charu', 90)`, `('Dev', 80)`. Order by `score DESC, name ASC`.",
          expectedOutcome:
            "`ROW_NUMBER()` assigns `1` to Asha (95), `2` to Bikram (90), `3` to Charu (90), `4` to Dev (80)—strictly unique despite the 90-point tie!"
        },
        visual: {
          title: "ROW_NUMBER() Sequential Assignment Across Ties",
          caption: "Even though Bikram and Charu tie at score = 90, ROW_NUMBER() assigns distinct integers 2 and 3.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sample Table: Players(name, score)",
            beforeHeaders: ["name", "score"],
            beforeRows: [
              ["Dev", "80"],
              ["Charu", "90"],
              ["Asha", "95"],
              ["Bikram", "90"]
            ],
            afterTitle: "After ROW_NUMBER() OVER (ORDER BY score DESC, name ASC)",
            afterTables: [
              {
                name: "Ranked Output (row_num = 1, 2, 3, 4)",
                headers: ["name", "score", "row_num"],
                rows: [
                  ["Asha", "95", "1"],
                  ["Bikram", "90", "2"],
                  ["Charu", "90", "3"],
                  ["Dev", "80", "4"]
                ]
              }
            ]
          },
          components: [
            { label: "Unique Counter", desc: "Increments +1 per row regardless of tied `90` scores." },
            { label: "Tie-Breaker (`name ASC`)", desc: "Deterministically places `Bikram` at `2` before `Charu` at `3`." }
          ],
          walkthroughSteps: [
            "Sort all 4 rows by `score DESC`, then `name ASC`: `Asha(95), Bikram(90), Charu(90), Dev(80)`.",
            "Assign `row_num = 1` to Asha (95), `2` to Bikram (90).",
            "Even though Charu also has `90`, `ROW_NUMBER` advances to `3`, then `4` for Dev."
          ]
        },
        examples: [
          {
            title: "Deterministic ROW_NUMBER() and Top-1 Per Group",
            description: "Assign unique row_num values with an explicit tie-breaker.",
            language: "sql",
            code: `SELECT
  name,
  score,
  ROW_NUMBER() OVER (ORDER BY score DESC, name ASC) AS row_num
FROM Players;`,
            output: `name   | score | row_num
-------+-------+--------
Asha   | 95    | 1
Bikram | 90    | 2
Charu  | 90    | 3
Dev    | 80    | 4`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sorting the partition",
          space: "$O(N)$ for sort buffer (or $O(K)$ with top-N heap optimization)",
          notes: "Many optimizers stop sorting early using a bounded priority queue when filtering `WHERE row_num <= K`."
        },
        prosCons: {
          advantages: [
            "Guarantees strictly unique row numbers (`1..N`) for safe deduplication and pagination",
            "Supports bounded top-K sort optimization in modern DBMS planners"
          ],
          disadvantages: [
            "Arbitrarily breaks ties if no deterministic secondary `ORDER BY` column is supplied"
          ],
          useCases: [
            "Removing duplicate rows (`DELETE` where `rn > 1`)",
            "Picking exactly 1 latest record per user (`rn = 1`)"
          ]
        },
        examPoints: [
          "For tied values `(95, 90, 90, 80)`, `ROW_NUMBER()` ALWAYS outputs `1, 2, 3, 4`.",
          "Always add a unique tie-breaker (like primary key `id`) inside `ORDER BY` for reproducible `ROW_NUMBER()` outputs."
        ],
        relatedConceptIds: ["dbms-sql-rank", "dbms-sql-dense-rank", "dbms-sql-simple-cte"],
        quickRevision: [
          {
            id: "qr-rn-1",
            type: "Output-Based",
            question: "For scores `{100, 100, 90}`, what sequence does `ROW_NUMBER() OVER (ORDER BY score DESC)` produce?",
            answer: "`1, 2, 3`.",
            explanation: "`ROW_NUMBER()` never assigns duplicate ranks even when values tie."
          },
          {
            id: "qr-rn-2",
            type: "Scenario",
            question: "You want to keep only ONE row per duplicate `email` in a `Users` table. Should you filter `rn = 1` using `ROW_NUMBER()`, `RANK()`, or `DENSE_RANK()`?",
            answer: "`ROW_NUMBER()`.",
            explanation: "Both `RANK()` and `DENSE_RANK()` would assign `1` to all identical duplicate rows, failing to isolate a single survivor."
          }
        ]
      },
      {
        id: "dbms-sql-rank",
        title: "RANK() Window Function",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Ranking Functions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`RANK()` assigns the **same rank** to rows with equal `ORDER BY` values (peers), and leaves **gaps** in the subsequent rank sequence equal to the number of tied rows (`1, 2, 2, 4`).",
        whyItExists:
          "In sports competitions and exam leaderboards, if two athletes tie for 2nd place, both receive silver (`2`), nobody receives bronze (`3`), and the next athlete places `4th`.",
        howItWorks:
          "1. **Peer Detection**: Compares the current row's `ORDER BY` key against the previous row.\n2. **Same Key -> Same Rank**: If equal, repeats the previous row's rank.\n3. **New Key -> Row Position**: If strictly greater/less, assigns the current **1-based row position** ($1 + \\text{count of strictly preceding peers}$), creating Olympic-style gaps.",
        keyDetails: [
          "**Olympic Ranking**: For `{95, 90, 90, 80}`, `RANK()` produces `1, 2, 2, 4` (skips `3`).",
          "**Always Starts at 1**: First row in every partition always receives `1`.",
          "**Needs `ORDER BY`**: Omitting `ORDER BY` inside `OVER` raises an error in most SQL engines (or ranks all rows `1`)."
        ],
        workedExample: {
          title: "Competition Leaderboard With Tied Silver Medalists",
          scenario:
            "`Players(name, score)`: `('Asha', 95)`, `('Bikram', 90)`, `('Charu', 90)`, `('Dev', 80)`.",
          expectedOutcome:
            "`RANK() OVER (ORDER BY score DESC)` assigns `1` to Asha, `2` to both Bikram and Charu, skips `3`, and assigns `4` to Dev."
        },
        visual: {
          title: "RANK() Tie Sharing & Gap Generation (1, 2, 2, 4)",
          caption: "Bikram and Charu share rank 2, pushing Dev down to rank 4.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sorted Players(name, score)",
            beforeHeaders: ["pos", "name", "score"],
            beforeRows: [
              ["1", "Asha", "95"],
              ["2", "Bikram", "90"],
              ["3", "Charu", "90"],
              ["4", "Dev", "80"]
            ],
            afterTitle: "RANK() OVER (ORDER BY score DESC)",
            afterTables: [
              {
                name: "Output With Olympic Gap at 3",
                headers: ["name", "score", "rk"],
                rows: [
                  ["Asha", "95", "1"],
                  ["Bikram", "90", "2"],
                  ["Charu", "90", "2"],
                  ["Dev", "80", "4"]
                ]
              }
            ]
          },
          components: [
            { label: "Peer Tie (`90 == 90`)", desc: "Both Bikram and Charu receive rank `2`." },
            { label: "Rank Gap (`3` skipped)", desc: "Dev sits at position `4`, so Dev's `RANK()` jumps to `4`." }
          ],
          walkthroughSteps: [
            "Row 1 (`Asha, 95`): first row -> `rk = 1`.",
            "Row 2 (`Bikram, 90`): `90 != 95` -> takes position `2` (`rk = 2`).",
            "Row 3 (`Charu, 90`): ties Bikram (`90 == 90`) -> keeps `rk = 2`.",
            "Row 4 (`Dev, 80`): `80 != 90` -> jumps to position `4` (`rk = 4`), leaving gap at `3`."
          ]
        },
        examples: [
          {
            title: "Olympic-Style Ranking With RANK()",
            description: "Rank players descending by score allowing tied ranks with gaps.",
            language: "sql",
            code: `SELECT
  name,
  score,
  RANK() OVER (ORDER BY score DESC) AS rk
FROM Players;`,
            output: `name   | score | rk
-------+-------+---
Asha   | 95    | 1
Bikram | 90    | 2
Charu  | 90    | 2
Dev    | 80    | 4`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for partition sort",
          space: "$O(N)$ for sort buffer",
          notes: "Zero-argument function; only needs one peer comparison against the prior row."
        },
        prosCons: {
          advantages: [
            "Fairly assigns equal rank to tied competitors",
            "Indicates how many competitors strictly beat the current row (`rank - 1`)"
          ],
          disadvantages: [
            "Gaps make `WHERE rk = 3` return 0 rows when two rows tie for 2nd (use `DENSE_RANK` for 3rd-highest value)"
          ],
          useCases: [
            "Sports leaderboards, percentile-style positions, competitive exam ranks"
          ]
        },
        examPoints: [
          "For `{95, 90, 90, 80}`, `RANK()` outputs `1, 2, 2, 4`.",
          "If asked for the **3rd highest distinct salary**, `RANK() = 3` will FAIL (return nothing) whenever two employees tie for 1st or 2nd—always use `DENSE_RANK()` for K-th distinct value!"
        ],
        relatedConceptIds: ["dbms-sql-dense-rank", "dbms-sql-row-number", "dbms-sql-ntile"],
        quickRevision: [
          {
            id: "qr-rank-1",
            type: "Output-Based",
            question: "What does `RANK() OVER (ORDER BY x DESC)` produce for values `{50, 50, 50, 40}`?",
            answer: "`1, 1, 1, 4`.",
            explanation: "All three `50`s tie at rank `1`, leaving gaps at `2` and `3` so `40` gets rank `4`."
          },
          {
            id: "qr-rank-2",
            type: "Technical",
            question: "Why should you NOT use `RANK() = 2` to find the second-highest distinct salary?",
            answer: "If two people tie for the highest salary (`rank = 1, 1`), the second-highest salary receives `rank = 3`, so `RANK() = 2` returns 0 rows.",
            explanation: "Use `DENSE_RANK() = 2` to reliably find the second-highest distinct value."
          }
        ]
      },
      {
        id: "dbms-sql-dense-rank",
        title: "DENSE_RANK() Window Function",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Ranking Functions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`DENSE_RANK()` assigns the **same rank** to tied `ORDER BY` peers like `RANK()`, but produces **no gaps** in subsequent ranks (`1, 2, 2, 3`).",
        whyItExists:
          "Classic SQL tasks like \"Find the 3rd highest distinct salary (including all employees earning it)\" fail with both `ROW_NUMBER` (ignores ties) and `RANK` (creates gaps). `DENSE_RANK` numbers distinct values consecutively.",
        howItWorks:
          "1. **Peer Equality**: Consecutive rows with identical `ORDER BY` keys receive the same dense rank.\n2. **+1 Increment on Change**: Whenever the `ORDER BY` key changes, the rank increments by **exactly `+1`** (`prev_rank + 1`), never skipping numbers.",
        keyDetails: [
          "**No Gaps**: For `{95, 90, 90, 80}`, `DENSE_RANK()` produces `1, 2, 2, 3`.",
          "**K-th Highest Distinct Value**: Filtering `WHERE dr = K` is the cleanest universal SQL solution for \"top K distinct scores/salaries\"."
        ],
        workedExample: {
          title: "Finding Top-3 Distinct Scores Without Gaps",
          scenario:
            "`Players(name, score)`: `('Asha', 95)`, `('Bikram', 90)`, `('Charu', 90)`, `('Dev', 80)`.",
          expectedOutcome:
            "`DENSE_RANK()` produces `1, 2, 2, 3`. Filtering `dr = 3` returns `('Dev', 80)`—the 3rd highest distinct score!"
        },
        visual: {
          title: "ROW_NUMBER vs RANK vs DENSE_RANK Side-by-Side",
          caption: "DENSE_RANK keeps ties equal (2, 2) while incrementing Dev cleanly to 3.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sorted Input: Players(name, score)",
            beforeHeaders: ["name", "score"],
            beforeRows: [
              ["Asha", "95"],
              ["Bikram", "90"],
              ["Charu", "90"],
              ["Dev", "80"]
            ],
            afterTitle: "Comparison of All Three Ranking Functions",
            afterTables: [
              {
                name: "Side-by-Side Ranking Output",
                headers: ["name", "score", "ROW_NUMBER", "RANK", "DENSE_RANK"],
                rows: [
                  ["Asha", "95", "1", "1", "1"],
                  ["Bikram", "90", "2", "2", "2"],
                  ["Charu", "90", "3", "2", "2"],
                  ["Dev", "80", "4", "4", "3"]
                ]
              }
            ]
          },
          components: [
            { label: "ROW_NUMBER", desc: "`1, 2, 3, 4` (strictly unique, no ties)." },
            { label: "RANK", desc: "`1, 2, 2, 4` (ties equal, skips 3)." },
            { label: "DENSE_RANK", desc: "`1, 2, 2, 3` (ties equal, no gaps)." }
          ],
          walkthroughSteps: [
            "Asha (`95`): all three functions start at `1`.",
            "Bikram & Charu (`90`): `ROW_NUMBER` gives `2, 3`; `RANK` and `DENSE_RANK` both give `2, 2`.",
            "Dev (`80`): `RANK` jumps to `4`, whereas `DENSE_RANK` increments `+1` from `2` to `3`."
          ]
        },
        examples: [
          {
            title: "N-th Highest Distinct Salary Using DENSE_RANK()",
            description: "Find all employees earning the 3rd highest distinct score.",
            language: "sql",
            code: `WITH Ranked AS (
  SELECT
    name,
    score,
    DENSE_RANK() OVER (ORDER BY score DESC) AS dr
  FROM Players
)
SELECT name, score
FROM Ranked
WHERE dr = 3;`,
            output: `name | score
-----+------
Dev  | 80`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for partition sort",
          space: "$O(N)$ for sort buffer",
          notes: "Much cleaner and faster than nested `COUNT(DISTINCT ...)` correlated subqueries for N-th highest problems."
        },
        prosCons: {
          advantages: [
            "Guarantees contiguous ranks `1, 2, 3, ...` matching distinct sorted values",
            "Handles ties naturally when querying top-K distinct values"
          ],
          disadvantages: [
            "Does not reflect how many rows sit ahead of the current row (e.g., `dr = 3` could have 100 rows ranked `1` and `2`)"
          ],
          useCases: [
            "N-th highest salary / score queries",
            "Tiered price/volume bands without rank skips"
          ]
        },
        examPoints: [
          "Always memorize the trio on `{95, 90, 90, 80}`: `ROW_NUMBER` = `1,2,3,4`, `RANK` = `1,2,2,4`, `DENSE_RANK` = `1,2,2,3`.",
          "For 'Find the N-th highest distinct salary', `DENSE_RANK() = N` is the gold-standard SQL solution."
        ],
        relatedConceptIds: ["dbms-sql-rank", "dbms-sql-row-number", "dbms-sql-ntile"],
        quickRevision: [
          {
            id: "qr-dr-1",
            type: "Output-Based",
            question: "What does `DENSE_RANK() OVER (ORDER BY x DESC)` return for `{50, 50, 50, 40}`?",
            answer: "`1, 1, 1, 2`.",
            explanation: "The three `50`s share rank `1`, and `40` increments by 1 to rank `2` with zero gaps."
          },
          {
            id: "qr-dr-2",
            type: "Comparison",
            question: "Which ranking function ensures every distinct value in the `ORDER BY` column maps to a consecutive integer `1, 2, ..., D`?",
            answer: "`DENSE_RANK()`.",
            explanation: "Every distinct value receives one dense rank without skipping integers."
          }
        ]
      },
      {
        id: "dbms-sql-ntile",
        title: "NTILE(n) Bucket Distribution Function",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Bucketing & Quantiles",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`NTILE(n)` divides an ordered partition of $R$ rows into **$n$ approximately equal-sized buckets** numbered `1` through `n`.",
        whyItExists:
          "Splitting customers into quartiles (`NTILE(4)`), deciles (`NTILE(10)`), or A/B/C cohorts for marketing or performance reviews requires deterministic equal-count bucketing.",
        howItWorks:
          "1. **Quotient & Remainder**: Let $q = \\lfloor R / n \\rfloor$ and remainder $r = R \\bmod n$.\n2. **Front-Loaded Remainder**: The **first $r$ buckets** receive $q + 1$ rows each, and the remaining $n - r$ buckets receive $q$ rows each.\n3. **Small-Table Edge Case**: If $R < n$ (e.g., 3 rows with `NTILE(5)`), buckets `1..3` receive 1 row each and buckets `4..5` remain empty.",
        keyDetails: [
          "**Front-Loading Rule**: With `7` rows and `NTILE(3)` ($q=2, r=1$), bucket sizes are **`3, 2, 2`** (extra row goes to bucket 1, never the last bucket).",
          "**Does NOT Respect Ties**: Unlike `RANK`, `NTILE` splits purely by row count—two identical scores straddling a bucket edge will end up in different buckets!"
        ],
        workedExample: {
          title: "Splitting 7 Scores Into 3 Buckets via NTILE(3)",
          scenario:
            "7 scores sorted descending: `[99, 95, 90, 88, 85, 80, 70]` with `NTILE(3)`.",
          expectedOutcome:
            "$7 \\div 3 = 2$ remainder $1$: Bucket 1 gets 3 rows (`99, 95, 90`), Bucket 2 gets 2 rows (`88, 85`), Bucket 3 gets 2 rows (`80, 70`)."
        },
        visual: {
          title: "NTILE(3) Front-Loaded Bucket Allocation (R = 7, n = 3)",
          caption: "Remainder r = 7 mod 3 = 1 gives Bucket 1 one extra row (size 3), while Buckets 2 and 3 get 2 rows each.",
          spec: {
            kind: "table-transform",
            beforeTitle: "7 Sorted Scores (R = 7)",
            beforeHeaders: ["pos", "score"],
            beforeRows: [
              ["1", "99"],
              ["2", "95"],
              ["3", "90"],
              ["4", "88"],
              ["5", "85"],
              ["6", "80"],
              ["7", "70"]
            ],
            afterTitle: "NTILE(3) Output (Sizes: 3, 2, 2)",
            afterTables: [
              {
                name: "Assigned Buckets",
                headers: ["score", "bucket"],
                rows: [
                  ["99, 95, 90", "1 (3 rows)"],
                  ["88, 85", "2 (2 rows)"],
                  ["80, 70", "3 (2 rows)"]
                ]
              }
            ]
          },
          components: [
            { label: "Bucket 1 (q+1 = 3)", desc: "Absorbs remainder $r = 1$: receives scores `99, 95, 90`." },
            { label: "Buckets 2 & 3 (q = 2)", desc: "Receive exact quotient `2` rows each." }
          ],
          walkthroughSteps: [
            "Count partition rows $R = 7$ and target buckets $n = 3$.",
            "Compute base size $q = \\lfloor 7/3 \\rfloor = 2$ and remainder $r = 7 \\bmod 3 = 1$.",
            "Assign $2+1=3$ rows to Bucket 1, $2$ rows to Bucket 2, and $2$ rows to Bucket 3."
          ]
        },
        examples: [
          {
            title: "Quartiles (Top 25% Performers) With NTILE(4)",
            description: "Divide rows into 3 tiers using NTILE(3).",
            language: "sql",
            code: `SELECT
  name,
  score,
  NTILE(3) OVER (ORDER BY score DESC) AS tier_bucket
FROM Players;`,
            output: `name | score | tier_bucket
-----+-------+------------
P1   | 99    | 1
P2   | 95    | 1
P3   | 90    | 1
P4   | 88    | 2
P5   | 85    | 2
P6   | 80    | 3
P7   | 70    | 3`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sort + $O(N)$ bucket count",
          space: "$O(N)$ because total partition size $R$ must be known before assigning Bucket 1's boundary",
          notes: "Requires buffering the partition to know $R$ upfront."
        },
        prosCons: {
          advantages: [
            "Balanced equal-count segmentation without manual `PERCENT_RANK` math",
            "Cleanly handles non-divisible counts via deterministic front-loading"
          ],
          disadvantages: [
            "Splits tied values across adjacent buckets arbitrarily",
            "Must buffer the full partition to compute $R$ before emitting the first row"
          ],
          useCases: [
            "Quartile/decile customer spend tiers, workload sharding into N equal batches"
          ]
        },
        examPoints: [
          "When $R$ is not divisible by $n$, the **earlier buckets** (`1..r`) get the extra row, NEVER the last bucket.",
          "`NTILE(n)` ignores value ties when splitting counts—use `PERCENT_RANK()` or `CUME_DIST()` if ties must stay together."
        ],
        relatedConceptIds: ["dbms-sql-row-number", "dbms-sql-rank", "dbms-sql-dense-rank"],
        quickRevision: [
          {
            id: "qr-ntile-1",
            type: "Output-Based",
            question: "If a partition has 10 rows and you run `NTILE(4)`, how many rows go into buckets 1, 2, 3, and 4?",
            answer: "`3, 3, 2, 2`.",
            explanation: "$10 = 4 \\times 2 + 2$, so the first $r = 2$ buckets get $2+1=3$ rows and the remaining 2 buckets get 2 rows."
          },
          {
            id: "qr-ntile-2",
            type: "Conceptual",
            question: "Can `NTILE(4)` place two identical scores into different buckets?",
            answer: "Yes.",
            explanation: "`NTILE` partitions strictly by row counts, not distinct values."
          }
        ]
      },
      {
        id: "dbms-sql-lag",
        title: "LAG() Value Offset Function",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Navigation & Time-Series",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`LAG(expr [, offset [, default]]) OVER (...)` accesses the value of `expr` from a **preceding row** at `offset` steps before the current row within the same partition, without a self-join.",
        whyItExists:
          "Computing day-over-day revenue change, time elapsed since a user's previous login, or consecutive duplicate detection previously forced slow self-joins on `t2.day = t1.day - 1` (which broke on missing dates/gaps!).",
        howItWorks:
          "1. **Arguments**: `expr` = column/expression to fetch; `offset` = positive integer steps backward (defaults to `1`); `default` = fallback value when looking before row 1 (defaults to `NULL`).\n2. **Partition Safety**: `LAG` never crosses a `PARTITION BY` boundary—the first row of every partition receives `default` (`NULL`).\n3. **Gap Resilience**: Works on row position in the `ORDER BY` sequence, so missing calendar days (e.g., Jan 1 -> Jan 4) still link cleanly!",
        keyDetails: [
          "**3 Arguments**: `LAG(revenue, 1, 0)` looks 1 row back and returns `0` instead of `NULL` for the first row.",
          "**Ignores Frame Clauses**: `LAG` always operates over the partition ordered sequence, ignoring `ROWS BETWEEN` frames.",
          "**Single Pass**: Reads the sorted partition once instead of doing an $O(N \\log N)$ self-join."
        ],
        workedExample: {
          title: "Daily Revenue Delta Using LAG()",
          scenario:
            "`DailyRev(dt, rev)`: `('Jan 01', 100)`, `('Jan 02', 150)`, `('Jan 04', 120)` (note Jan 03 is missing!).",
          expectedOutcome:
            "`LAG(rev)` returns `NULL` on Jan 01, `100` on Jan 02 (delta `+50`), and `150` on Jan 04 (delta `-30`)."
        },
        visual: {
          title: "LAG(rev, 1) Backward Look-Behind Across Partition Rows",
          caption: "Each row looks back 1 ordered position; Jan 01 has no predecessor so it gets NULL (or default).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Ordered Partition: DailyRev(dt, rev)",
            beforeHeaders: ["row", "dt", "rev"],
            beforeRows: [
              ["1", "Jan 01", "100"],
              ["2", "Jan 02", "150"],
              ["3", "Jan 04", "120"]
            ],
            afterTitle: "LAG(rev, 1) and Day-over-Day Change",
            afterTables: [
              {
                name: "Result With prev_rev & diff",
                headers: ["dt", "rev", "prev_rev", "diff (rev - prev_rev)"],
                rows: [
                  ["Jan 01", "100", "NULL", "NULL"],
                  ["Jan 02", "150", "100", "+50"],
                  ["Jan 04", "120", "150", "-30"]
                ]
              }
            ]
          },
          components: [
            { label: "Offset = 1", desc: "Row 2 reads Row 1's `100`; Row 3 reads Row 2's `150` despite skipped Jan 03." },
            { label: "Boundary Default", desc: "Row 1 has no prior row in the partition, returning `NULL` (or 3rd arg `0`)." }
          ],
          walkthroughSteps: [
            "Row 1 (`Jan 01, 100`): looking 1 row back falls before start of partition -> `prev_rev = NULL`.",
            "Row 2 (`Jan 02, 150`): looks 1 row back to `Jan 01` -> `prev_rev = 100`, `diff = +50`.",
            "Row 3 (`Jan 04, 120`): looks 1 row back to `Jan 02` -> `prev_rev = 150`, `diff = -30`."
          ]
        },
        examples: [
          {
            title: "Month/Day Revenue Growth With LAG()",
            description: "Compare each row against the previous period and compute change.",
            language: "sql",
            code: `SELECT
  dt,
  rev,
  LAG(rev, 1) OVER (ORDER BY dt) AS prev_rev,
  rev - LAG(rev, 1, rev) OVER (ORDER BY dt) AS diff
FROM DailyRev
ORDER BY dt;`,
            output: `dt     | rev | prev_rev | diff
-------+-----+----------+-----
Jan 01 | 100 | NULL     | 0
Jan 02 | 150 | 100      | 50
Jan 04 | 120 | 150      | -30`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for partition sort; $O(N)$ linear scan if pre-sorted",
          space: "$O(\\text{offset})$ sliding ring buffer ($O(1)$ for offset 1)",
          notes: "Only buffers `offset` previous rows in memory—extremely fast."
        },
        prosCons: {
          advantages: [
            "Replaces complex self-joins and handles missing date gaps naturally",
            "Customizable `offset` and `default` fallback value"
          ],
          disadvantages: [
            "If `offset` rows back is a duplicate timestamp without a tie-breaker, order is non-deterministic"
          ],
          useCases: [
            "Period-over-period deltas, user session gap detection, state-transition analysis"
          ]
        },
        examPoints: [
          "`LAG(col, 2, 0)` looks **2 rows backward** and returns `0` for the first 2 rows of each partition.",
          "If the 3rd argument (`default`) is omitted, out-of-bounds rows return `NULL`."
        ],
        relatedConceptIds: ["dbms-sql-lead", "dbms-sql-first-value", "dbms-sql-partition-by"],
        quickRevision: [
          {
            id: "qr-lag-1",
            type: "Output-Based",
            question: "On a 3-row partition `[10, 20, 30]`, what does `LAG(val, 2, -1) OVER (ORDER BY val)` return?",
            answer: "`-1, -1, 10`.",
            explanation: "Rows 1 and 2 have fewer than 2 preceding rows so they get the default `-1`; Row 3 (`30`) looks back 2 steps to `10`."
          },
          {
            id: "qr-lag-2",
            type: "Technical",
            question: "What happens if `rev` itself is `NULL` on Row 1, and Row 2 calls `LAG(rev, 1, 0)`?",
            answer: "Row 2 returns `NULL`, NOT `0`!",
            explanation: "The `default` value (`0`) is used ONLY when the offset goes out of partition bounds—if the preceding row exists and its column is `NULL`, `LAG` returns `NULL`."
          }
        ]
      },
      {
        id: "dbms-sql-lead",
        title: "LEAD() Forward Offset Function",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Navigation & Time-Series",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`LEAD(expr [, offset [, default]]) OVER (...)` fetches the value of `expr` from a **subsequent row** `offset` positions ahead of the current row inside the same partition.",
        whyItExists:
          "Computing event end-timestamps (`valid_to = LEAD(valid_from)`) in Slowly Changing Dimensions (SCD Type 2), detecting gaps between consecutive IDs, or checking next-step churn requires peeking forward without self-joins.",
        howItWorks:
          "1. **Look-Ahead Buffer**: The window executor reads ahead `offset` rows (default `1`) within the current partition.\n2. **Trailing Boundary**: On the last `offset` rows of a partition (where no future row exists), `LEAD` returns `default` (default `NULL`).\n3. **Duality With `LAG`**: `LEAD(x, 1) OVER (ORDER BY k ASC)` produces the exact same match as `LAG(x, 1) OVER (ORDER BY k DESC)`.",
        keyDetails: [
          "**SCD Type-2 Intervals**: Setting `end_date = LEAD(start_date) OVER (PARTITION BY id ORDER BY start_date)` turns point-in-time events into closed `[start, end)` intervals.",
          "**Never Crosses Partitions**: The last row of Partition A returns `default`, never the first row of Partition B."
        ],
        workedExample: {
          title: "Closing Validity Intervals With LEAD()",
          scenario:
            "`Subscriptions(uid, plan, start_dt)`: `(1, 'Free', '2026-01-01')`, `(1, 'Pro', '2026-03-01')`, `(1, 'Team', '2026-06-01')`.",
          expectedOutcome:
            "`LEAD(start_dt, 1, DATE '9999-12-31')` gives `'2026-03-01'` for Free, `'2026-06-01'` for Pro, and `'9999-12-31'` for active Team."
        },
        visual: {
          title: "LEAD(start_dt, 1, '9999-12-31') Forward Interval Closing",
          caption: "Each plan reads the next row's start_dt as its end_dt; the active final row uses the sentinel default.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Point-in-Time Plan Changes (uid = 1)",
            beforeHeaders: ["uid", "plan", "start_dt"],
            beforeRows: [
              ["1", "Free", "2026-01-01"],
              ["1", "Pro", "2026-03-01"],
              ["1", "Team", "2026-06-01"]
            ],
            afterTitle: "Closed Intervals via LEAD()",
            afterTables: [
              {
                name: "SCD Type-2 Output",
                headers: ["plan", "start_dt", "end_dt (LEAD)"],
                rows: [
                  ["Free", "2026-01-01", "2026-03-01"],
                  ["Pro", "2026-03-01", "2026-06-01"],
                  ["Team", "2026-06-01", "9999-12-31"]
                ]
              }
            ]
          },
          components: [
            { label: "Forward Peek", desc: "`Free` reads `Pro`'s `2026-03-01`; `Pro` reads `Team`'s `2026-06-01`." },
            { label: "Default Sentinel", desc: "Last row (`Team`) has no next row, receiving `'9999-12-31'`." }
          ],
          walkthroughSteps: [
            "Partition by `uid` and sort ascending by `start_dt`.",
            "Row 1 (`Free`) peeks ahead 1 row -> sets `end_dt = '2026-03-01'`; Row 2 (`Pro`) -> `'2026-06-01'`.",
            "Row 3 (`Team`) hits partition end -> receives 3rd-argument default `'9999-12-31'`."
          ]
        },
        examples: [
          {
            title: "Generating Effective End Dates With LEAD()",
            description: "Build [start_dt, end_dt) intervals from an audit change log.",
            language: "sql",
            code: `SELECT
  uid,
  plan,
  start_dt,
  LEAD(start_dt, 1, DATE '9999-12-31')
    OVER (PARTITION BY uid ORDER BY start_dt) AS end_dt
FROM Subscriptions;`,
            output: `uid | plan | start_dt   | end_dt
----+------+------------+-----------
1   | Free | 2026-01-01 | 2026-03-01
1   | Pro  | 2026-03-01 | 2026-06-01
1   | Team | 2026-06-01 | 9999-12-31`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sort + $O(N)$ look-ahead scan",
          space: "$O(\\text{offset})$ look-ahead queue",
          notes: "Much faster than self-joining `MIN(next.start_dt)` across large event logs."
        },
        prosCons: {
          advantages: [
            "Turns event logs into date ranges cleanly in one query",
            "Pairs cleanly with `LAG` to detect islands-and-gaps boundaries"
          ],
          disadvantages: [
            "Default value type must be type-compatible with `expr` (e.g., DATE with DATE)"
          ],
          useCases: [
            "Effective `valid_to` ranges, next-page clickstream funnels, ID-gap detection"
          ]
        },
        examPoints: [
          "`LEAD` reads *forward* (last row gets `default`/`NULL`), whereas `LAG` reads *backward* (first row gets `default`/`NULL`).",
          "The `default` argument must match or coerce to the data type of `expr`."
        ],
        relatedConceptIds: ["dbms-sql-lag", "dbms-sql-last-value", "dbms-sql-partition-by"],
        quickRevision: [
          {
            id: "qr-lead-1",
            type: "Output-Based",
            question: "For rows `[10, 20, 30]`, what does `LEAD(val, 1, 0) OVER (ORDER BY val)` produce?",
            answer: "`20, 30, 0`.",
            explanation: "10 sees 20, 20 sees 30, and 30 is at the partition end so it returns default `0`."
          },
          {
            id: "qr-lead-2",
            type: "Scenario",
            question: "Which window function turns a table of `(user_id, page, visited_at)` into `(user_id, page, next_page)` in one scan?",
            answer: "`LEAD(page) OVER (PARTITION BY user_id ORDER BY visited_at)`.",
            explanation: "Partitioning by `user_id` isolates each user's clickstream while `LEAD` retrieves the immediate next page."
          }
        ]
      },
      {
        id: "dbms-sql-first-value",
        title: "FIRST_VALUE() Window Function",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Frame Boundary Access",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`FIRST_VALUE(expr)` returns the value of `expr` from the **first row of the current window frame** within each partition.",
        whyItExists:
          "Comparing every employee's salary to the highest salary in their department, or tracking every user event against their *initial signup source*, requires attaching the partition's opening value to every row.",
        howItWorks:
          "1. **Frame-Dependent**: Unlike `LAG`/`LEAD`, `FIRST_VALUE` reads row #1 of the **active window frame**.\n2. **Why Default Frame Works Here**: Because the default frame with `ORDER BY` starts at `UNBOUNDED PRECEDING`, row #1 of the frame is always the first row of the partition—so `FIRST_VALUE` works naturally even without an explicit frame clause!\n3. **NULL Handling**: Standard SQL treats `NULL` as a valid first value if row #1 is `NULL` (some dialects support `IGNORE NULLS`).",
        keyDetails: [
          "**Default Frame Friendly**: With `ORDER BY`, `UNBOUNDED PRECEDING` locks the frame start to the very top of the partition, so `FIRST_VALUE` always returns the partition leader.",
          "**Contrast With `LAST_VALUE`**: `FIRST_VALUE` works out-of-the-box without a custom frame; `LAST_VALUE` fails without one!"
        ],
        workedExample: {
          title: "Gap Below Top Scorer per Subject Using FIRST_VALUE()",
          scenario:
            "`Marks(student, subj, score)`: `('Asha', 'Math', 95)`, `('Bikram', 'Math', 82)`, `('Charu', 'CS', 90)`.",
          expectedOutcome:
            "`FIRST_VALUE(score) OVER (PARTITION BY subj ORDER BY score DESC)` returns `95` for both Math rows and `90` for CS, yielding gap `0` (Asha), `13` (Bikram), `0` (Charu)."
        },
        visual: {
          title: "FIRST_VALUE() Anchored at Frame Start (UNBOUNDED PRECEDING)",
          caption: "Because the default frame starts at UNBOUNDED PRECEDING, every row sees the partition's top scorer.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Marks(student, subj, score)",
            beforeHeaders: ["student", "subj", "score"],
            beforeRows: [
              ["Asha", "Math", "95"],
              ["Bikram", "Math", "82"],
              ["Charu", "CS", "90"]
            ],
            afterTitle: "FIRST_VALUE(score) OVER (PARTITION BY subj ORDER BY score DESC)",
            afterTables: [
              {
                name: "Gap From Subject Topper",
                headers: ["student", "subj", "score", "top_score", "gap"],
                rows: [
                  ["Asha", "Math", "95", "95", "0"],
                  ["Bikram", "Math", "82", "95", "13"],
                  ["Charu", "CS", "90", "90", "0"]
                ]
              }
            ]
          },
          components: [
            { label: "Frame Start Anchor", desc: "`UNBOUNDED PRECEDING` locks frame start to `95` in Math and `90` in CS." },
            { label: "Comparison Metric", desc: "Computes `top_score - score` cleanly in one pass." }
          ],
          walkthroughSteps: [
            "Partition `Marks` by `subj` (`Math` and `CS`) and sort descending by `score`.",
            "In `Math`, row 1 is `95`; both Asha and Bikram's frames start at row 1 -> `top_score = 95`.",
            "In `CS`, row 1 is `90` -> Charu gets `top_score = 90`, `gap = 0`."
          ]
        },
        examples: [
          {
            title: "Compare Each Student Against Their Subject Topper",
            description: "Attach the highest score and name of the topper per subject.",
            language: "sql",
            code: `SELECT
  student,
  subj,
  score,
  FIRST_VALUE(score) OVER (
    PARTITION BY subj ORDER BY score DESC
  ) AS top_score
FROM Marks;`,
            output: `student | subj | score | top_score
--------+------+-------+----------
Charu   | CS   | 90    | 90
Asha    | Math | 95    | 95
Bikram  | Math | 82    | 95`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for partition sort + $O(N)$ pass",
          space: "$O(1)$ once partition starts (caches first value per partition)",
          notes: "Very lightweight once sorted."
        },
        prosCons: {
          advantages: [
            "Can return non-numeric attributes (like the *name* of the top earner), unlike `MAX(salary)`",
            "Works accurately with the default `OVER (ORDER BY ...)` frame"
          ],
          disadvantages: [
            "Returns `NULL` if the first row's column happens to be `NULL` (unless `IGNORE NULLS` is supported)"
          ],
          useCases: [
            "Attribution to first touchpoint, gap-to-leader benchmarks, fetching top performer's name"
          ]
        },
        examPoints: [
          "Unlike `MAX(score)`, `FIRST_VALUE(student)` lets you extract the **name/ID** associated with the maximum score in one pass.",
          "`FIRST_VALUE` works without an explicit frame clause because the default frame starts at `UNBOUNDED PRECEDING`."
        ],
        relatedConceptIds: ["dbms-sql-last-value", "dbms-sql-window-frame", "dbms-sql-lag"],
        quickRevision: [
          {
            id: "qr-fv-1",
            type: "Comparison",
            question: "What advantage does `FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC)` have over `MAX(salary) OVER (PARTITION BY dept)`?",
            answer: "`FIRST_VALUE` can return the *name* (or any non-aggregated column) of the top earner, whereas `MAX(salary)` only returns the numeric salary.",
            explanation: "Ranking/frame value functions retrieve arbitrary columns from the winning row."
          },
          {
            id: "qr-fv-2",
            type: "Technical",
            question: "Why does `FIRST_VALUE` usually give the expected partition-first value even when no frame clause is written?",
            answer: "Because the default frame (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`) always begins at the first row of the partition.",
            explanation: "Since the start bound is `UNBOUNDED PRECEDING`, frame element #1 equals partition element #1."
          }
        ]
      },
      {
        id: "dbms-sql-last-value",
        title: "LAST_VALUE() Window Function & The Default Frame Trap",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Frame Boundary Access",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`LAST_VALUE(expr)` returns the value of `expr` from the **last row of the current window frame**—which requires explicitly extending the frame to **`UNBOUNDED FOLLOWING`** if you want the last row of the entire partition.",
        whyItExists:
          "Looking up the lowest score, most recent balance, or final status in a partition fails catastrophically if you omit the frame clause—making `LAST_VALUE` the single biggest trap in SQL window functions.",
        howItWorks:
          "1. **The Default Frame Trap**: When `ORDER BY` is present without an explicit frame, SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.\n2. **Why It Fails**: Because the frame *ends at the current row* (`CURRENT ROW`), `LAST_VALUE(score)` simply echoes the current row's own `score`!\n3. **The Fix**: Explicitly specify **`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`** (or `RANGE BETWEEN ... AND UNBOUNDED FOLLOWING`) so the frame spans the entire partition.",
        keyDetails: [
          "**Classic Bug**: `LAST_VALUE(x) OVER (ORDER BY x)` returns `x` itself on every single row (for unique `x`)!",
          "**Mandatory Frame**: Always pair `LAST_VALUE` with `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (or reverse `ORDER BY` and use `FIRST_VALUE`)."
        ],
        workedExample: {
          title: "Fixing LAST_VALUE Default Frame Trap on Scores",
          scenario:
            "`Marks(student, score)`: `('Asha', 95)`, `('Bikram', 82)`, `('Charu', 70)` ordered by `score DESC`.",
          expectedOutcome:
            "Without frame: `LAST_VALUE` emits `95, 82, 70` (broken!). With `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`: emits `70, 70, 70` (lowest score)."
        },
        visual: {
          title: "LAST_VALUE() Default Frame Trap vs Fixed Full-Partition Frame",
          caption: "Default frame stops at CURRENT ROW, returning each row's own score; adding UNBOUNDED FOLLOWING fixes it.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Sorted Marks(student, score DESC)",
            beforeHeaders: ["student", "score"],
            beforeRows: [
              ["Asha", "95"],
              ["Bikram", "82"],
              ["Charu", "70"]
            ],
            afterTitle: "Default Frame (Trap!) vs UNBOUNDED FOLLOWING (Correct)",
            afterTables: [
              {
                name: "Buggy: No Frame Specified",
                headers: ["student", "frame_end", "LAST_VALUE"],
                rows: [
                  ["Asha", "Row 1 (95)", "95 (Wrong!)"],
                  ["Bikram", "Row 2 (82)", "82 (Wrong!)"],
                  ["Charu", "Row 3 (70)", "70"]
                ]
              },
              {
                name: "Fixed: ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING",
                headers: ["student", "frame_end", "LAST_VALUE"],
                rows: [
                  ["Asha", "Row 3 (70)", "70"],
                  ["Bikram", "Row 3 (70)", "70"],
                  ["Charu", "Row 3 (70)", "70"]
                ]
              }
            ]
          },
          components: [
            { label: "Buggy Default End (`CURRENT ROW`)", desc: "Frame shrinks to `[1..i]`, so row `i` is always the last row in its own frame." },
            { label: "Full-Partition End (`UNBOUNDED FOLLOWING`)", desc: "Extends frame to `[1..N]`, returning `70` on all rows." }
          ],
          walkthroughSteps: [
            "Evaluate `LAST_VALUE(score) OVER (ORDER BY score DESC)` without a frame: for Asha (row 1), frame is `{95}` -> returns `95`.",
            "For Bikram (row 2), frame is `{95, 82}` -> last item is `82` (simply echoes Bikram!).",
            "Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`: frame is `{95, 82, 70}` for all rows -> returns `70` everywhere."
          ]
        },
        examples: [
          {
            title: "Correcting LAST_VALUE With UNBOUNDED FOLLOWING",
            description: "Retrieve the lowest scorer's name and score across the entire partition.",
            language: "sql",
            code: `SELECT
  student,
  score,
  LAST_VALUE(score) OVER (ORDER BY score DESC) AS buggy_last,
  LAST_VALUE(score) OVER (
    ORDER BY score DESC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS true_lowest
FROM Marks;`,
            output: `student | score | buggy_last | true_lowest
--------+-------+------------+------------
Asha    | 95    | 95         | 70
Bikram  | 82    | 82         | 70
Charu   | 70    | 70         | 70`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sort + $O(N)$ pass",
          space: "$O(N)$ to materialize partition before reading last row",
          notes: "Reversing `ORDER BY` and using `FIRST_VALUE` often runs with less buffering."
        },
        prosCons: {
          advantages: [
            "Extracts any column from the trailing row of a partition or sliding window"
          ],
          disadvantages: [
            "Silent semantic bug if the frame clause ending in `UNBOUNDED FOLLOWING` is forgotten"
          ],
          useCases: [
            "Fetching closing stock price of the day, last event status per ticket, lowest scorer"
          ]
        },
        examPoints: [
          "Interview favorite: Why does `LAST_VALUE(sal) OVER (ORDER BY sal)` return `sal` itself instead of the max salary? Because the default frame ends at **`CURRENT ROW`**, not `UNBOUNDED FOLLOWING`!",
          "Always write `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` with `LAST_VALUE` when partition-end is intended."
        ],
        relatedConceptIds: ["dbms-sql-first-value", "dbms-sql-window-frame", "dbms-sql-rows-vs-range"],
        quickRevision: [
          {
            id: "qr-lv-1",
            type: "Output-Based",
            question: "Given scores `[10, 20, 30]`, what does `LAST_VALUE(s) OVER (ORDER BY s)` (with NO frame clause) return?",
            answer: "`10, 20, 30`.",
            explanation: "The default frame stops at `CURRENT ROW`, so the last element of `[10]`, `[10,20]`, `[10,20,30]` is always the current row itself."
          },
          {
            id: "qr-lv-2",
            type: "Technical",
            question: "What frame clause fixes `LAST_VALUE` so it returns `30` on all three rows `[10, 20, 30]`?",
            answer: "`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
            explanation: "Extending the upper frame bound to `UNBOUNDED FOLLOWING` includes the entire partition on every row."
          }
        ]
      },
      {
        id: "dbms-sql-running-total",
        title: "Running Total (Cumulative Sum)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Window Aggregates",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **running total** (cumulative sum) computes the accumulated sum from the start of a partition up through the current row using `SUM(val) OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`.",
        whyItExists:
          "Bank account running balances, year-to-date (YTD) revenue curves, and cumulative inventory tracking require accumulating transactions step by step while preserving every transaction row.",
        howItWorks:
          "1. **Partition Reset**: Optional `PARTITION BY account_id` restarts the balance at `0` for each account.\n2. **Physical Accumulation (`ROWS`)**: Using `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` adds strictly one row at a time—even if two transactions occur on the same timestamp.\n3. **Tie Pitfall With Default `RANGE`**: If you omit the frame (`SUM(amt) OVER (ORDER BY tx_date)`), tied dates share the same cumulative sum instead of incrementing row by row!",
        keyDetails: [
          "**Prefer `ROWS` Over Default**: Always write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (or add unique `tx_id` to `ORDER BY`) for bank-ledger style running totals.",
          "**Single Linear Scan**: After sorting, the window accumulator keeps a single scalar variable `acc += val` in $O(1)$ per row."
        ],
        workedExample: {
          title: "Bank Account Running Balance With Same-Day Transactions",
          scenario:
            "`Ledger(tx_id, dt, amt)`: `(1, 'Mar 1', +500)`, `(2, 'Mar 2', -100)`, `(3, 'Mar 2', +200)`.",
          expectedOutcome:
            "With `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: balances are `500`, `400`, `600`. (Without `ROWS`, both Mar 2 rows would wrongly show `600`!)"
        },
        visual: {
          title: "Cumulative Running Balance Step-by-Step (ROWS Mode)",
          caption: "Explicit ROWS frame advances strictly one transaction at a time even on matching dates.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Bank Ledger Transactions",
            beforeHeaders: ["tx_id", "dt", "amt"],
            beforeRows: [
              ["1", "Mar 1", "+500"],
              ["2", "Mar 2", "-100"],
              ["3", "Mar 2", "+200"]
            ],
            afterTitle: "Running Balance (ROWS UNBOUNDED PRECEDING vs Default RANGE)",
            afterTables: [
              {
                name: "ROWS Mode (Exact Ledger)",
                headers: ["tx_id", "dt", "amt", "running_bal"],
                rows: [
                  ["1", "Mar 1", "+500", "500"],
                  ["2", "Mar 2", "-100", "400"],
                  ["3", "Mar 2", "+200", "600"]
                ]
              },
              {
                name: "Default RANGE Mode (Ties Merged!)",
                headers: ["tx_id", "dt", "amt", "range_bal"],
                rows: [
                  ["1", "Mar 1", "+500", "500"],
                  ["2", "Mar 2", "-100", "600"],
                  ["3", "Mar 2", "+200", "600"]
                ]
              }
            ]
          },
          components: [
            { label: "ROWS Frame", desc: "Processes `tx 2` (`500 - 100 = 400`) separately from `tx 3` (`400 + 200 = 600`)." },
            { label: "RANGE Default", desc: "Treats both `'Mar 2'` rows as peers, jumping straight to `600` on both." }
          ],
          walkthroughSteps: [
            "Start accumulator at 0; `tx 1 (+500)` produces `500`.",
            "Under `ROWS`, `tx 2 (-100)` sees only `{tx 1, tx 2}` -> `400`; `tx 3 (+200)` sees `{tx 1, tx 2, tx 3}` -> `600`.",
            "Under omitted frame (`RANGE` on `dt`), `tx 2` and `tx 3` have equal `dt = 'Mar 2'`, so both sum `{tx 1, tx 2, tx 3} = 600`."
          ]
        },
        examples: [
          {
            title: "Deterministic Running Total Using ROWS Frame",
            description: "Compute per-account running balance handling same-day ties cleanly.",
            language: "sql",
            code: `SELECT
  tx_id,
  dt,
  amt,
  SUM(amt) OVER (
    ORDER BY dt, tx_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_bal
FROM Ledger;`,
            output: `tx_id | dt    | amt  | running_bal
------+-------+------+------------
1     | Mar 1 | 500  | 500
2     | Mar 2 | -100 | 400
3     | Mar 2 | 200  | 600`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sort; $O(N)$ linear pass if index exists on `(dt, tx_id)`",
          space: "$O(1)$ accumulator state per partition",
          notes: "Orders of magnitude faster than the pre-window-function $O(N^2)$ triangular self-join."
        },
        prosCons: {
          advantages: [
            "Computes cumulative sums in a single linear pass ($O(N)$ post-sort) vs $O(N^2)$ self-joins",
            "Resets seamlessly per account/category using `PARTITION BY`"
          ],
          disadvantages: [
            "Omitting `ROWS` when `ORDER BY` has duplicate keys causes peer-merged totals"
          ],
          useCases: [
            "Financial ledgers, YTD sales charts, cumulative inventory consumption"
          ]
        },
        examPoints: [
          "Always specify `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (or a unique tie-breaker) if you want row-by-row running totals across duplicate dates.",
          "Pre-window SQL solved running totals via triangular self-joins (`a.id >= b.id`) taking $O(N^2)$ time; window `SUM` solves it in $O(N \\log N)$."
        ],
        relatedConceptIds: ["dbms-sql-moving-average", "dbms-sql-window-frame", "dbms-sql-rows-vs-range"],
        quickRevision: [
          {
            id: "qr-rt-1",
            type: "Comparison",
            question: "Why is `SUM(amt) OVER (ORDER BY dt ROWS UNBOUNDED PRECEDING)` vastly faster than a `SUM(b.amt)` self-join `ON b.dt <= a.dt`?",
            answer: "Window `SUM` scans the sorted stream in $O(N)$ (`acc += amt`), whereas the inequality self-join takes $O(N^2)$.",
            explanation: "Triangular inequality self-joins compare roughly $N^2/2$ pairs; window accumulators maintain a running state."
          },
          {
            id: "qr-rt-2",
            type: "Output-Based",
            question: "In `Ledger`: `(1, 'Mar 2', 100)`, `(2, 'Mar 2', 200)`, what does `SUM(amt) OVER (ORDER BY dt)` (no frame) output for row 1?",
            answer: "`300`.",
            explanation: "The default `RANGE` frame includes all peers with `dt = 'Mar 2'`, summing `100 + 200 = 300`."
          }
        ]
      },
      {
        id: "dbms-sql-moving-average",
        title: "Moving Average (Sliding Window)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Window Aggregates",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **moving average** smooths time-series noise by computing `AVG(val)` across a fixed-size sliding frame—typically `ROWS BETWEEN (k-1) PRECEDING AND CURRENT ROW` (or a time interval via `RANGE`).",
        whyItExists:
          "Daily stock prices, sensor readings, and e-commerce sales spike wildly on weekends or outages. A 3-day or 7-day rolling average reveals the underlying trend cleanly in pure SQL.",
        howItWorks:
          "1. **Trailing 3-Row Window**: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` averages the current row plus up to 2 preceding rows.\n2. **Warm-Up Edges**: On Row 1, only 1 row exists in the frame (`AVG` divides by 1); on Row 2, 2 rows exist (`AVG` divides by 2); from Row 3 onward, full 3-row averages compute.\n3. **Strict 3-Day Calendar Window**: If days can be missing, `RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW` (supported in PostgreSQL/Oracle) windows by actual calendar duration rather than row count!",
        keyDetails: [
          "**`(N-1) PRECEDING`**: A 7-row moving average uses `6 PRECEDING AND CURRENT ROW` (`6 + 1 = 7`).",
          "**Centered Window**: `1 PRECEDING AND 1 FOLLOWING` averages `[prev, curr, next]`.",
          "**Strict Full-Window Check**: Wrap with `COUNT(*) OVER (...) = 3` (or `CASE WHEN ROW_NUMBER() ... >= 3`) if partial warm-up rows should return `NULL`."
        ],
        workedExample: {
          title: "3-Day Trailing Moving Average on Daily Sales",
          scenario:
            "`Sales(day, amt)`: `(1, 10)`, `(2, 20)`, `(3, 30)`, `(4, 60)`.",
          expectedOutcome:
            "`AVG(amt) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` yields: Day 1 -> `10.0`, Day 2 -> `15.0`, Day 3 -> `20.0`, Day 4 -> `36.67`."
        },
        visual: {
          title: "3-Row Sliding Window (ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)",
          caption: "The window slides forward one row at a time, maintaining at most 3 elements.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Daily Sales Series",
            beforeHeaders: ["day", "amt"],
            beforeRows: [
              ["1", "10"],
              ["2", "20"],
              ["3", "30"],
              ["4", "60"]
            ],
            afterTitle: "Sliding 3-Row Moving Average",
            afterTables: [
              {
                name: "Window Slice & Computed AVG",
                headers: ["day", "amt", "rows_in_frame", "moving_avg_3"],
                rows: [
                  ["1", "10", "{10}", "10.00"],
                  ["2", "20", "{10, 20}", "15.00"],
                  ["3", "30", "{10, 20, 30}", "20.00"],
                  ["4", "60", "{20, 30, 60}", "36.67"]
                ]
              }
            ]
          },
          components: [
            { label: "Warm-Up Rows (1, 2)", desc: "Fewer than 2 preceding rows exist, so SQL averages available rows (dividing by 1, then 2)." },
            { label: "Steady-State Window (3, 4)", desc: "Drops `10` on Day 4 and averages `{20, 30, 60} = 110 / 3 = 36.67`." }
          ],
          walkthroughSteps: [
            "Day 1 (`10`): frame `[1..1]` = `{10}` -> `10 / 1 = 10.00`.",
            "Day 2 (`20`): frame `[1..2]` = `{10, 20}` -> `30 / 2 = 15.00`.",
            "Day 3 (`30`): frame `[1..3]` = `{10, 20, 30}` -> `60 / 3 = 20.00`.",
            "Day 4 (`60`): frame slides to `[2..4]` = `{20, 30, 60}` -> `110 / 3 = 36.67`."
          ]
        },
        examples: [
          {
            title: "3-Row Moving Average & Optional Warm-Up Guard",
            description: "Compute a 3-period rolling average and show how to null out incomplete warm-up rows.",
            language: "sql",
            code: `SELECT
  day,
  amt,
  ROUND(AVG(amt) OVER (
    ORDER BY day
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 2) AS ma_3,
  CASE
    WHEN COUNT(*) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3
    THEN ROUND(AVG(amt) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
  END AS strict_ma_3
FROM Sales;`,
            output: `day | amt | ma_3  | strict_ma_3
----+-----+-------+------------
1   | 10  | 10.00 | NULL
2   | 20  | 15.00 | NULL
3   | 30  | 20.00 | 20.00
4   | 60  | 36.67 | 36.67`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ for sort + $O(N)$ sliding sum/count queue",
          space: "$O(k)$ queue for a $k$-row `ROWS` window",
          notes: "Fixed-width `ROWS` frames run in $O(1)$ per step using a circular buffer of size $k$."
        },
        prosCons: {
          advantages: [
            "Smooths noisy time series in pure SQL without Python/Spark exports",
            "Supports backward, centered (`N PRECEDING AND N FOLLOWING`), or time-interval frames"
          ],
          disadvantages: [
            "`ROWS` mode miscounts calendar days if dates have gaps (use `RANGE INTERVAL` or a calendar join instead)"
          ],
          useCases: [
            "7-day active user rolling averages, 50-day/200-day stock moving averages, SLA latency smoothing"
          ]
        },
        examPoints: [
          "To compute a $K$-row trailing average including the current row, write **`(K-1) PRECEDING AND CURRENT ROW`** (e.g., `6 PRECEDING` for 7-day).",
          "`ROWS` counts physical rows regardless of date gaps; `RANGE INTERVAL '6 days' PRECEDING` filters by true calendar gaps."
        ],
        relatedConceptIds: ["dbms-sql-running-total", "dbms-sql-window-frame", "dbms-sql-rows-vs-range"],
        quickRevision: [
          {
            id: "qr-ma-1",
            type: "Technical",
            question: "Which frame bounds compute a 5-row trailing moving average (including the current row)?",
            answer: "`ROWS BETWEEN 4 PRECEDING AND CURRENT ROW`.",
            explanation: "4 preceding rows + 1 current row = 5 rows total."
          },
          {
            id: "qr-ma-2",
            type: "Output-Based",
            question: "If `Sales` has `(1, 10), (2, 20), (3, 30)`, what does `AVG(amt) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` output on Day 2?",
            answer: "`15` (`(10 + 20) / 2`).",
            explanation: "On Day 2, only 2 rows exist in the frame, so SQL divides by 2 (never padding nonexistent rows with 0)."
          }
        ]
      },
      {
        id: "dbms-sql-window-frame",
        title: "Window Frame Clause (PRECEDING, CURRENT ROW, FOLLOWING)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Framing Mechanics",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **window frame clause** (`ROWS | RANGE | GROUPS BETWEEN <start> AND <end>`) defines the exact subset of rows within the current partition over which an aggregate or value function (`SUM`, `AVG`, `FIRST_VALUE`, `LAST_VALUE`) is evaluated for each row.",
        whyItExists:
          "Partitioning alone only groups by category; framing lets you slice dynamically *inside* each partition—such as cumulative prefix, trailing 3-row window, centered neighborhood, or suffix (`CURRENT ROW AND UNBOUNDED FOLLOWING`).",
        howItWorks:
          "1. **Five Legal Bound Keywords**: `UNBOUNDED PRECEDING`, `<n> PRECEDING`, `CURRENT ROW`, `<n> FOLLOWING`, `UNBOUNDED FOLLOWING`.\n2. **Ordering Constraint**: `<start>` cannot follow `<end>` (e.g., `CURRENT ROW AND 1 PRECEDING` is illegal; `UNBOUNDED FOLLOWING` cannot be `<start>`).\n3. **Shorthand Syntax**: `ROWS 2 PRECEDING` is shorthand for `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.\n4. **Functions Ignoring Frames**: Ranking functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`) and `LAG`/`LEAD` ignore frame clauses completely.",
        keyDetails: [
          "**Valid Frame Bounds**: Start $\\le$ End in partition order; `UNBOUNDED PRECEDING` cannot be an end bound, and `UNBOUNDED FOLLOWING` cannot be a start bound.",
          "**Suffix Total**: `ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING` computes remaining total from today forward.",
          "**`EXCLUDE` Option (SQL:2011 / PostgreSQL 11+)**: `EXCLUDE CURRENT ROW` lets you compute the average of *peer neighbors excluding yourself*!"
        ],
        workedExample: {
          title: "Centered Neighborhood & Remaining Future Total",
          scenario:
            "`Timeline(step, val)`: `(1, 10)`, `(2, 20)`, `(3, 30)`, `(4, 40)`.",
          expectedOutcome:
            "Centered `1 PRECEDING AND 1 FOLLOWING` sums `{10,20}=30`, `{10,20,30}=60`, `{20,30,40}=90`, `{30,40}=70`. Suffix `CURRENT ROW AND UNBOUNDED FOLLOWING` sums `100, 90, 70, 40`."
        },
        visual: {
          title: "Window Frame Bounds Across Partition `[10, 20, 30, 40]`",
          caption: "For current row = 20 (step 2), different start/end bounds slice different subsets of the partition.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Prefix: UNBOUNDED PRECEDING AND CURRENT ROW",
                statusNote: "At step 2 (20): includes {10, 20} -> SUM = 30",
                cells: [
                  { label: "10", highlight: "accent" },
                  { label: "20 (curr)", highlight: "success" },
                  { label: "30", highlight: "dim" },
                  { label: "40", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Centered: 1 PRECEDING AND 1 FOLLOWING",
                statusNote: "At step 2 (20): includes {10, 20, 30} -> SUM = 60",
                cells: [
                  { label: "10", highlight: "accent" },
                  { label: "20 (curr)", highlight: "success" },
                  { label: "30", highlight: "accent" },
                  { label: "40", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Suffix: CURRENT ROW AND UNBOUNDED FOLLOWING",
                statusNote: "At step 2 (20): includes {20, 30, 40} -> SUM = 90",
                cells: [
                  { label: "10", highlight: "dim" },
                  { label: "20 (curr)", highlight: "success" },
                  { label: "30", highlight: "accent" },
                  { label: "40", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Start Bound", desc: "Where the slice begins relative to the current row." },
            { label: "End Bound", desc: "Where the slice ends (`CURRENT ROW`, `<n> FOLLOWING`, or `UNBOUNDED FOLLOWING`)." }
          ],
          walkthroughSteps: [
            "Anchor current row at `step = 2 (val = 20)` inside the 4-row partition.",
            "Prefix frame captures `[1..2]` -> `10 + 20 = 30`; centered frame captures `[1..3]` -> `60`.",
            "Suffix frame captures `[2..4]` -> `20 + 30 + 40 = 90` (remaining balance from step 2 onward)."
          ]
        },
        examples: [
          {
            title: "Prefix, Centered, and Suffix Frames in One Query",
            description: "Compare three window frame specifications on the same table.",
            language: "sql",
            code: `SELECT
  step,
  val,
  SUM(val) OVER (ORDER BY step ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) AS center_3,
  SUM(val) OVER (ORDER BY step ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS remaining_sum
FROM Timeline;`,
            output: `step | val | center_3 | remaining_sum
-----+-----+----------+--------------
1    | 10  | 30       | 100
2    | 20  | 60       | 90
3    | 30  | 90       | 70
4    | 40  | 70       | 40`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ sort + $O(N)$ sliding-window maintenance",
          space: "$O(N)$ in worst case (`UNBOUNDED FOLLOWING`); $O(k)$ for bounded `k PRECEDING/FOLLOWING`",
          notes: "Frames using `UNBOUNDED FOLLOWING` require buffering the full partition."
        },
        prosCons: {
          advantages: [
            "Provides arbitrary prefix, sliding, centered, and suffix slices declaratively",
            "Reuses one partition sort across multiple frame shapes"
          ],
          disadvantages: [
            "Verbose syntax; illegal bound orderings (e.g., `FOLLOWING` to `PRECEDING`) throw syntax errors"
          ],
          useCases: [
            "Remaining backlog calculation, centered noise filtering, rolling metrics"
          ]
        },
        examPoints: [
          "Window frame clauses affect aggregate functions (`SUM`, `AVG`, `MIN`, `MAX`, `COUNT`) plus `FIRST_VALUE`, `LAST_VALUE`, `NTH_VALUE`—they do NOT affect `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, or `LEAD`.",
          "Shorthand `ROWS 3 PRECEDING` always implies `AND CURRENT ROW`."
        ],
        relatedConceptIds: ["dbms-sql-rows-vs-range", "dbms-sql-last-value", "dbms-sql-moving-average"],
        quickRevision: [
          {
            id: "qr-wf-1",
            type: "Technical",
            question: "Which of these frame clauses is ILLEGAL in SQL: `ROWS BETWEEN 2 FOLLOWING AND 1 FOLLOWING` or `ROWS BETWEEN 1 FOLLOWING AND 2 FOLLOWING`?",
            answer: "`ROWS BETWEEN 2 FOLLOWING AND 1 FOLLOWING` is illegal.",
            explanation: "The start bound (`+2`) cannot appear chronologically after the end bound (`+1`)."
          },
          {
            id: "qr-wf-2",
            type: "Output-Based",
            question: "Does `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` change the output of `LAG(val) OVER (...)`?",
            answer: "No; `LAG` and `LEAD` ignore window frame clauses completely.",
            explanation: "Offset and ranking functions operate on the ordered partition directly, not on the sliding frame."
          }
        ]
      },
      {
        id: "dbms-sql-rows-vs-range",
        title: "ROWS vs RANGE (and GROUPS) Frame Modes",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Physical vs Logical Framing",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`ROWS` defines a window frame by **exact physical row offsets** relative to the current row, whereas `RANGE` defines the frame by **logical value offsets** on the `ORDER BY` key (automatically grouping tied peers together).",
        whyItExists:
          "When duplicate timestamps or scores exist—or when rolling sums must cover a true 7-day calendar interval despite missing days—`ROWS` and `RANGE` produce completely different numbers.",
        howItWorks:
          "1. **`ROWS` (Physical Count)**: `ROWS BETWEEN 1 PRECEDING AND CURRENT ROW` always includes at most 2 physical rows—even if 5 rows tie on the same value.\n2. **`RANGE` (Value Distance & Peer Grouping)**: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` includes **all rows whose `ORDER BY` value $\\le$ current row's value** (so tied peers are all included together!).\n3. **Value Offsets in `RANGE`**: `RANGE BETWEEN 10 PRECEDING AND CURRENT ROW` includes every row with `val` in `[curr_val - 10, curr_val]` (requires exactly 1 numeric/date `ORDER BY` column).\n4. **`GROUPS` (Peer Groups, SQL:2011)**: Counts distinct `ORDER BY` peer groups rather than individual rows or numeric values.",
        keyDetails: [
          "**Default Mode Trap**: When you write `OVER (ORDER BY x)` with NO frame clause, the SQL default is **`RANGE`** (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`), NOT `ROWS`!",
          "**Tie Difference**: On `[10, 20, 20, 30]`, `SUM(x) OVER (ORDER BY x ROWS UNBOUNDED PRECEDING)` gives `10, 30, 50, 80`; `RANGE` gives `10, 50, 50, 80`!",
          "**`RANGE <n> PRECEDING` Restriction**: Only 1 `ORDER BY` column is allowed (numeric or date/interval) when using numeric/interval offsets in `RANGE`."
        ],
        workedExample: {
          title: "ROWS vs RANGE on Duplicate Order Keys",
          scenario:
            "`Orders(id, day, amt)`: `(1, 1, 10)`, `(2, 2, 20)`, `(3, 2, 20)`, `(4, 3, 30)`. Note rows 2 and 3 tie at `day = 2`.",
          expectedOutcome:
            "`ROWS UNBOUNDED PRECEDING` outputs running sums `10, 30, 50, 80`. `RANGE UNBOUNDED PRECEDING` outputs `10, 50, 50, 80` because both `day = 2` rows are peers!"
        },
        visual: {
          title: "ROWS (Physical Offset) vs RANGE (Logical Value Peers)",
          caption: "On tied key day = 2, ROWS steps one row at a time (30 -> 50) whereas RANGE lumps both peers together (50, 50).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Orders(id, day, amt) — Tie at day = 2",
            beforeHeaders: ["id", "day", "amt"],
            beforeRows: [
              ["1", "1", "10"],
              ["2", "2", "20"],
              ["3", "2", "20"],
              ["4", "3", "30"]
            ],
            afterTitle: "SUM(amt) OVER (ORDER BY day ...)",
            afterTables: [
              {
                name: "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
                headers: ["id", "day", "rows_sum"],
                rows: [
                  ["1", "1", "10"],
                  ["2", "2", "30"],
                  ["3", "2", "50"],
                  ["4", "3", "80"]
                ]
              },
              {
                name: "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
                headers: ["id", "day", "range_sum"],
                rows: [
                  ["1", "1", "10"],
                  ["2", "2", "50 (Peers merged!)"],
                  ["3", "2", "50 (Peers merged!)"],
                  ["4", "3", "80"]
                ]
              }
            ]
          },
          components: [
            { label: "ROWS Mode", desc: "Strictly counts physical positions: row 2 stops at row 2 (`10+20=30`)." },
            { label: "RANGE Mode", desc: "Includes every row with `day <= 2`: row 2 reaches forward to include peer row 3 (`10+20+20=50`)." }
          ],
          walkthroughSteps: [
            "At `id = 1 (day = 1)`: both `ROWS` and `RANGE` see `{10}` -> `10`.",
            "At `id = 2 (day = 2)`: `ROWS` stops at physical row 2 (`10 + 20 = 30`); `RANGE` includes all rows with `day <= 2` (`10 + 20 + 20 = 50`).",
            "At `id = 3 (day = 2)`: `ROWS` reaches row 3 (`50`); `RANGE` again sees all `day <= 2` (`50`). Both reach `80` at `day = 3`."
          ]
        },
        examples: [
          {
            title: "ROWS vs RANGE Peer & Interval Behavior",
            description: "Contrast physical ROWS running sum against logical RANGE running sum.",
            language: "sql",
            code: `SELECT
  id,
  day,
  amt,
  SUM(amt) OVER (
    ORDER BY day
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS rows_sum,
  SUM(amt) OVER (
    ORDER BY day
    RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS range_sum
FROM Orders
ORDER BY id;`,
            output: `id | day | amt | rows_sum | range_sum
---+-----+-----+----------+----------
1  | 1   | 10  | 10       | 10
2  | 2   | 20  | 30       | 50
3  | 2   | 20  | 50       | 50
4  | 3   | 30  | 80       | 80`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ sort + $O(N)$ scan",
          space: "$O(1)$ for `ROWS UNBOUNDED PRECEDING`; $O(P)$ peer look-ahead buffer for `RANGE`",
          notes: "`ROWS` is often slightly faster than `RANGE` because the engine doesn't need to scan ahead for peer boundaries."
        },
        prosCons: {
          advantages: [
            "`ROWS` gives exact deterministic row-by-row accumulation and fast fixed-size moving averages",
            "`RANGE` handles tied timestamps symmetrically and supports calendar-interval windows (`INTERVAL '7 days' PRECEDING`)"
          ],
          disadvantages: [
            "Confusing `RANGE` (the SQL default!) with `ROWS` causes silent bugs on duplicate `ORDER BY` values"
          ],
          useCases: [
            "Use `ROWS` for transaction ledgers and N-row rolling windows",
            "Use `RANGE` for calendar-day rolling windows (with date gaps) and peer-consistent totals"
          ]
        },
        comparisonTable: {
          title: "ROWS vs RANGE vs GROUPS",
          headers: ["Frame Mode", "Unit Counted", "Tied Peers Treatment", "Default When Omitted?"],
          rows: [
            ["`ROWS`", "Physical row count", "Processed one row at a time", "No"],
            ["`RANGE`", "Value offset on `ORDER BY` key", "All peers lumped together", "Yes (when `ORDER BY` is present)"],
            ["`GROUPS`", "Distinct `ORDER BY` peer groups", "Moves by whole peer-group blocks", "No (SQL:2011 / Postgres 11+)"]
          ]
        },
        examPoints: [
          "The implicit SQL default when `ORDER BY` is used without a frame clause is **`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`**, NOT `ROWS`.",
          "With `RANGE <n> PRECEDING`, the `ORDER BY` inside `OVER` can contain **at most one column** (numeric or date/time); `ROWS <n> PRECEDING` works with any number of `ORDER BY` columns."
        ],
        relatedConceptIds: ["dbms-sql-window-frame", "dbms-sql-running-total", "dbms-sql-moving-average"],
        quickRevision: [
          {
            id: "qr-rvr-1",
            type: "Output-Based",
            question: "Given `(id=1, score=50)`, `(id=2, score=50)`, what does `COUNT(*) OVER (ORDER BY score)` (no frame clause) return for row 1?",
            answer: "`2`.",
            explanation: "Because the default frame is `RANGE`, both `score = 50` rows are peers and both are included in row 1's frame."
          },
          {
            id: "qr-rvr-2",
            type: "Comparison",
            question: "When rolling up sales over the last 7 calendar days where some days have zero transactions, should you use `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` or `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW`?",
            answer: "`RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW`.",
            explanation: "`ROWS 6 PRECEDING` simply grabs the last 6 non-empty sales rows—which might span 3 weeks if days are missing!"
          }
        ]
      }
    ]
  }
];
