import type { CoreCSRevisionQuestion } from "@/types/core-cs";

export const SQL_WINDOWS_EXPANSIONS: Record<string, CoreCSRevisionQuestion[]> = {
  "dbms-sql-window-intro": [
    {
      id: "exp-sql-win-intro-3",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why does the query below fail in standard SQL and PostgreSQL, and how should it be fixed?",
      codeSnippet: {
        language: "sql",
        code: `SELECT name, salary
FROM Emp
WHERE ROW_NUMBER() OVER (ORDER BY salary DESC) <= 3;`,
      },
      options: [
        "ROW_NUMBER() requires a PARTITION BY clause; add PARTITION BY dept inside OVER().",
        "WHERE executes before window functions are evaluated; compute ROW_NUMBER() in a CTE or subquery and filter in the outer WHERE.",
        "Window functions cannot be combined with <= comparisons; change <= 3 to = 1 OR = 2 OR = 3.",
        "ORDER BY salary DESC must be moved outside OVER() to the end of the query.",
      ],
      correctOptionIndex: 1,
      answer:
        "WHERE executes before window functions are evaluated; compute ROW_NUMBER() in a CTE or subquery and filter in the outer WHERE.",
      explanation:
        "Logical SQL execution runs FROM -> WHERE -> GROUP BY -> HAVING -> WINDOW/SELECT -> ORDER BY. Wrapping the window function in a CTE or derived table lets the outer WHERE filter the computed row number.",
    },
    {
      id: "exp-sql-win-intro-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Given Emp rows (1,'IT',40), (2,'IT',60), (3,'HR',50), (4,'HR',NULL), what does the query below return?",
      codeSnippet: {
        language: "sql",
        code: `SELECT name,
       COUNT(salary) OVER () AS c1,
       COUNT(*) OVER () AS c2
FROM Emp
WHERE dept IN ('IT', 'HR');`,
      },
      options: [
        "3 rows, each with c1 = 3 and c2 = 3",
        "4 rows, each with c1 = 4 and c2 = 4",
        "4 rows, each with c1 = 3 and c2 = 4",
        "2 rows (one per dept), with c1 = 2 and c2 = 2",
      ],
      correctOptionIndex: 2,
      answer: "4 rows, each with c1 = 3 and c2 = 4",
      explanation:
        "All 4 rows satisfy dept IN ('IT', 'HR') and window functions preserve every row. COUNT(salary) ignores the single NULL (giving 3), while COUNT(*) counts all 4 rows in the partition.",
    },
    {
      id: "exp-sql-win-intro-5",
      type: "Code-Tracing",
      difficulty: "Advanced",
      question:
        "Emp contains IT:(40, 60), HR:(50), and Sales:(30, 20). What does this query return?",
      codeSnippet: {
        language: "sql",
        code: `SELECT dept,
       SUM(salary) AS dept_sum,
       SUM(SUM(salary)) OVER () AS grand_total
FROM Emp
GROUP BY dept;`,
      },
      options: [
        "3 rows: (IT, 100, 200), (HR, 50, 200), (Sales, 50, 200)",
        "5 rows, preserving each employee with grand_total = 200",
        "Syntax error because aggregate and window functions cannot appear together",
        "3 rows: (IT, 100, 100), (HR, 50, 50), (Sales, 50, 50)",
      ],
      correctOptionIndex: 0,
      answer: "3 rows: (IT, 100, 200), (HR, 50, 200), (Sales, 50, 200)",
      explanation:
        "GROUP BY runs before window functions, collapsing Emp into 3 department rows (100, 50, 50). The outer SUM(...) OVER () then sums those 3 grouped totals to produce 200 on every row.",
    },
    {
      id: "exp-sql-win-intro-6",
      type: "Assertion-Reasoning",
      difficulty: "Intermediate",
      question:
        "Assertion (A): A SELECT query containing both DISTINCT and a window function can return fewer rows than passed WHERE. Reason (R): Logical query evaluation applies DISTINCT after window functions are computed.",
      options: [
        "Both A and R are true, and R is not the correct explanation of A.",
        "A is true, but R is false.",
        "A is false, but R is true.",
        "Both A and R are true, and R is the correct explanation of A.",
      ],
      correctOptionIndex: 3,
      answer:
        "Both A and R are true, and R is the correct explanation of A.",
      explanation:
        "Window functions preserve row count during the SELECT/window step, but DISTINCT runs immediately afterward and deduplicates identical projected output rows.",
    },
  ],

  "dbms-sql-over-clause": [
    {
      id: "exp-sql-over-clause-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "For Sales(id, amt) with rows (1, 50), (2, 100), (3, 150), what value does the pct column hold for id = 2?",
      codeSnippet: {
        language: "sql",
        code: `SELECT id,
       ROUND(100.0 * amt / SUM(amt) OVER (), 1) AS pct
FROM Sales;`,
      },
      options: ["50.0", "25.0", "33.3", "66.7"],
      correctOptionIndex: 2,
      answer: "33.3",
      explanation:
        "Empty OVER () treats all 3 rows as one global partition, so SUM(amt) OVER () = 50 + 100 + 150 = 300. For id = 2, ROUND(100.0 * 100 / 300, 1) = 33.3.",
    },
    {
      id: "exp-sql-over-clause-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A developer runs SELECT emp_id, salary, salary - AVG(salary) AS diff FROM Emp; and gets a GROUP BY error. Which minimal change fixes the query while keeping every employee row?",
      options: [
        "Replace AVG(salary) with AVG(salary) OVER ().",
        "Add GROUP BY emp_id at the end of the query.",
        "Wrap salary - AVG(salary) inside HAVING.",
        "Replace AVG(salary) with DISTINCT AVG(salary).",
      ],
      correctOptionIndex: 0,
      answer: "Replace AVG(salary) with AVG(salary) OVER ().",
      explanation:
        "Adding OVER () turns AVG(salary) into a window function that computes the company-wide average without collapsing rows. Adding GROUP BY emp_id would compute each employee's average against themselves (diff = 0).",
    },
    {
      id: "exp-sql-over-clause-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Consider extending a named window definition as shown below. Which statement is true in SQL:2011 / PostgreSQL?",
      codeSnippet: {
        language: "sql",
        code: `SELECT name,
       SUM(salary) OVER w AS d_sum,
       RANK() OVER (w ORDER BY salary DESC) AS d_rk
FROM Emp
WINDOW w AS (PARTITION BY dept);`,
      },
      options: [
        "Named windows cannot be referenced by more than one function in the same SELECT.",
        "Adding ORDER BY inside OVER (w ...) raises an error even when w has no ORDER BY.",
        "You may override w's PARTITION BY clause inside OVER (w PARTITION BY role).",
        "It is valid because w defines neither an ORDER BY clause nor a frame clause.",
      ],
      correctOptionIndex: 3,
      answer:
        "It is valid because w defines neither an ORDER BY clause nor a frame clause.",
      explanation:
        "Standard SQL allows extending a named window w with ORDER BY as long as w itself has no ORDER BY or frame clause, while forbidding overriding PARTITION BY.",
    },
    {
      id: "exp-sql-over-clause-6",
      type: "Technical",
      difficulty: "Advanced",
      question:
        "Given a query with WHERE, GROUP BY, HAVING, WINDOW w AS (...), SELECT, and ORDER BY, why can HAVING NOT reference SUM(x) OVER w?",
      options: [
        "Named windows can only be used with ranking functions, not SUM().",
        "HAVING is evaluated logically before the WINDOW clause executes.",
        "OVER w is only permitted inside subqueries.",
        "SUM(x) OVER w always returns NULL during HAVING.",
      ],
      correctOptionIndex: 1,
      answer: "HAVING is evaluated logically before the WINDOW clause executes.",
      explanation:
        "The WINDOW clause executes after FROM, WHERE, GROUP BY, and HAVING. Therefore window functions referencing w are legal only in SELECT and ORDER BY.",
    },
  ],

  "dbms-sql-partition-by": [
    {
      id: "exp-sql-partition-by-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "Orders(region, amt) has rows ('East', 100), ('East', 200), ('West', 50), (NULL, 40), (NULL, 60). What does SUM(amt) OVER (PARTITION BY region) return for each of the two NULL rows?",
      options: [
        "40 for the first NULL row and 60 for the second",
        "NULL for both rows",
        "100 for both rows",
        "450 for both rows",
      ],
      correctOptionIndex: 2,
      answer: "100 for both rows",
      explanation:
        "Like GROUP BY, PARTITION BY treats all NULL values as belonging to a single shared partition, summing 40 + 60 = 100 for both NULL rows.",
    },
    {
      id: "exp-sql-partition-by-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Tx(branch, yr, amt) has rows ('B1', 2025, 10), ('B1', 2025, 20), ('B1', 2026, 30), ('B2', 2025, 40). How many partitions does PARTITION BY branch, yr form, and what is COUNT(*) OVER (PARTITION BY branch, yr) for ('B1', 2026, 30)?",
      options: [
        "3 partitions; count = 1",
        "2 partitions; count = 3",
        "4 partitions; count = 1",
        "2 partitions; count = 2",
      ],
      correctOptionIndex: 0,
      answer: "3 partitions; count = 1",
      explanation:
        "The distinct (branch, yr) pairs are ('B1', 2025) with 2 rows, ('B1', 2026) with 1 row, and ('B2', 2025) with 1 row, giving 3 partitions and count = 1 for ('B1', 2026, 30).",
    },
    {
      id: "exp-sql-partition-by-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "On a 10-row Emp table spanning 3 distinct departments, how does SELECT dept, COUNT(*) FROM Emp GROUP BY dept compare with SELECT emp_id, dept, COUNT(*) OVER (PARTITION BY dept) FROM Emp?",
      options: [
        "Both return 3 rows, but the window query preserves emp_id.",
        "Both return 10 rows, but GROUP BY sets non-grouped counts to NULL.",
        "GROUP BY returns 10 rows; OVER (PARTITION BY dept) returns 3 rows.",
        "GROUP BY collapses output to 3 rows; OVER (PARTITION BY dept) returns all 10 rows with each row's department count attached.",
      ],
      correctOptionIndex: 3,
      answer:
        "GROUP BY collapses output to 3 rows; OVER (PARTITION BY dept) returns all 10 rows with each row's department count attached.",
      explanation:
        "GROUP BY reduces rows to one per distinct group (3 rows), whereas PARTITION BY computes the same department count while retaining all 10 individual rows.",
    },
    {
      id: "exp-sql-partition-by-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "This CTE is meant to return the earliest-hired employee from every department, but it only returns 1 row total. What is the bug?",
      codeSnippet: {
        language: "sql",
        code: `WITH ranked AS (
  SELECT name, dept,
         ROW_NUMBER() OVER (ORDER BY hire_date ASC) AS rn
  FROM Emp
)
SELECT name, dept FROM ranked WHERE rn = 1;`,
      },
      options: [
        "ROW_NUMBER() should be replaced with DENSE_RANK().",
        "PARTITION BY dept is missing inside OVER (...), so rn numbers the whole table globally instead of resetting per department.",
        "ORDER BY hire_date ASC should be changed to DESC.",
        "The outer query must filter WHERE rn <= 1 GROUP BY dept.",
      ],
      correctOptionIndex: 1,
      answer:
        "PARTITION BY dept is missing inside OVER (...), so rn numbers the whole table globally instead of resetting per department.",
      explanation:
        "Without PARTITION BY dept, only one employee in the entire table receives rn = 1. Adding PARTITION BY dept resets rn to 1 for each department.",
    },
  ],

  "dbms-sql-window-order-by": [
    {
      id: "exp-sql-window-order-by-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Scores(id, pts) has rows (1, 10), (2, 20), (3, 30). What do COUNT(*) OVER () and COUNT(*) OVER (ORDER BY pts) return on row (1, 10)?",
      options: [
        "3 and 3",
        "3 and 1",
        "1 and 3",
        "1 and 1",
      ],
      correctOptionIndex: 1,
      answer: "3 and 1",
      explanation:
        "Without ORDER BY, the default frame spans the entire partition (3 rows). Adding ORDER BY pts shifts the default frame to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which contains only row (1, 10) -> 1.",
    },
    {
      id: "exp-sql-window-order-by-4",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Emp(id, bonus) has rows (1, NULL), (2, 100), (3, 200). What ROW_NUMBER() values are assigned to id = 1, 2, 3?",
      codeSnippet: {
        language: "sql",
        code: `SELECT id,
       ROW_NUMBER() OVER (ORDER BY bonus DESC NULLS LAST) AS rn
FROM Emp;`,
      },
      options: [
        "id=1 -> 1, id=2 -> 3, id=3 -> 2",
        "id=1 -> NULL, id=2 -> 2, id=3 -> 1",
        "id=1 -> 3, id=2 -> 2, id=3 -> 1",
        "id=1 -> 3, id=2 -> 1, id=3 -> 2",
      ],
      correctOptionIndex: 2,
      answer: "id=1 -> 3, id=2 -> 2, id=3 -> 1",
      explanation:
        "DESC NULLS LAST places 200 first (rn=1), 100 second (rn=2), and NULL last (rn=3). ROW_NUMBER() still assigns a non-NULL sequential integer to the NULL row.",
    },
    {
      id: "exp-sql-window-order-by-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A query computes both ROW_NUMBER() OVER (ORDER BY salary DESC) and ROW_NUMBER() OVER (ORDER BY hire_date ASC) with no outer ORDER BY clause. Which statement holds?",
      options: [
        "The final row display order is not guaranteed; an explicit query-level ORDER BY is required.",
        "The database guarantees rows are returned sorted by salary DESC because it appeared first.",
        "The database guarantees rows are returned sorted by hire_date ASC because it appeared last.",
        "The query fails with a syntax error whenever two OVER clauses use different ORDER BY columns.",
      ],
      correctOptionIndex: 0,
      answer:
        "The final row display order is not guaranteed; an explicit query-level ORDER BY is required.",
      explanation:
        "Window ORDER BY only controls window calculation order and framing. Without an outer ORDER BY, the optimizer may emit rows in whichever sort order it computed last or cheapest.",
    },
    {
      id: "exp-sql-window-order-by-6",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "In SQL Server and strict ANSI-style usage, which window expression requires an ORDER BY clause inside OVER (...) to be valid?",
      options: [
        "SUM(salary) OVER (PARTITION BY dept)",
        "AVG(salary) OVER ()",
        "COUNT(*) OVER (PARTITION BY dept)",
        "ROW_NUMBER() OVER (PARTITION BY dept)",
      ],
      correctOptionIndex: 3,
      answer: "ROW_NUMBER() OVER (PARTITION BY dept)",
      explanation:
        "Ranking functions (ROW_NUMBER, RANK, DENSE_RANK, NTILE) require ORDER BY inside OVER (...) to define row order; SQL Server rejects them without it. Aggregate window functions work cleanly with or without ORDER BY.",
    },
  ],

  "dbms-sql-row-number": [
    {
      id: "exp-sql-row-number-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Emp(id, dept, salary) contains (1,'IT',90), (2,'IT',90), (3,'IT',70), (4,'HR',80). Which id values are returned?",
      codeSnippet: {
        language: "sql",
        code: `WITH t AS (
  SELECT id, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id ASC) AS rn
  FROM Emp
)
SELECT id FROM t WHERE rn = 2;`,
      },
      options: ["2 and 3", "1 and 2", "2 only", "3 and 4"],
      correctOptionIndex: 2,
      answer: "2 only",
      explanation:
        "Within IT ordered by (salary DESC, id ASC), id=1 gets rn=1, id=2 gets rn=2, and id=3 gets rn=3. HR has only one row (id=4, rn=1). Thus WHERE rn = 2 returns only id = 2.",
    },
    {
      id: "exp-sql-row-number-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why does this deduplication statement fail to execute in SQL?",
      codeSnippet: {
        language: "sql",
        code: `DELETE FROM Users
WHERE ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) > 1;`,
      },
      options: [
        "ROW_NUMBER() cannot partition by a text column such as email.",
        "Window functions are disallowed in WHERE clauses; compute rn in a CTE or subquery and delete rows where rn > 1.",
        "DELETE statements cannot reference columns inside OVER().",
        "ORDER BY id must use DESC for duplicate deletion.",
      ],
      correctOptionIndex: 1,
      answer:
        "Window functions are disallowed in WHERE clauses; compute rn in a CTE or subquery and delete rows where rn > 1.",
      explanation:
        "WHERE runs prior to window evaluation. Compute ROW_NUMBER() in a CTE/subquery first, then delete from Users using WHERE id IN (SELECT id FROM ranked WHERE rn > 1) (or a dialect-supported CTE delete).",
    },
    {
      id: "exp-sql-row-number-5",
      type: "Scenario",
      difficulty: "Beginner",
      question:
        "A paginated API returns 10 rows per page using ROW_NUMBER() OVER (ORDER BY created_at DESC, id DESC) AS rn inside a CTE. Which outer WHERE filter returns page 3?",
      options: [
        "WHERE rn BETWEEN 21 AND 30",
        "WHERE rn BETWEEN 31 AND 40",
        "WHERE rn BETWEEN 20 AND 30",
        "WHERE rn BETWEEN 11 AND 20",
      ],
      correctOptionIndex: 0,
      answer: "WHERE rn BETWEEN 21 AND 30",
      explanation:
        "ROW_NUMBER() is 1-based and inclusive: page 1 is 1..10, page 2 is 11..20, and page 3 is 21..30 (10 rows total).",
    },
    {
      id: "exp-sql-row-number-6",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "A table has 4 identical rows (dept='IT', salary=50) and no tie-breaker column is added to ROW_NUMBER() OVER (ORDER BY salary DESC). What does the query produce?",
      options: [
        "1, 1, 1, 1",
        "A runtime duplicate-key error",
        "1, 2, 2, 4",
        "The integers 1, 2, 3, 4 assigned in a non-deterministic order among the tied rows",
      ],
      correctOptionIndex: 3,
      answer:
        "The integers 1, 2, 3, 4 assigned in a non-deterministic order among the tied rows",
      explanation:
        "ROW_NUMBER() always emits strictly unique sequential integers 1..N, but without a unique tie-breaker column in ORDER BY, which physical row gets which integer is unspecified.",
    },
  ],

  "dbms-sql-rank": [
    {
      id: "exp-sql-rank-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "For scores {95, 95, 85, 80, 80, 70}, what sequence does RANK() OVER (ORDER BY score DESC) produce?",
      options: [
        "1, 1, 2, 3, 3, 4",
        "1, 1, 3, 4, 4, 6",
        "1, 2, 3, 4, 5, 6",
        "1, 1, 3, 3, 3, 6",
      ],
      correctOptionIndex: 1,
      answer: "1, 1, 3, 4, 4, 6",
      explanation:
        "Both 95s get rank 1 (skipping 2), 85 sits at position 3 so gets rank 3, both 80s get rank 4 (skipping 5), and 70 sits at position 6 so gets rank 6.",
    },
    {
      id: "exp-sql-rank-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Scores holds ('A', 100), ('B', 90), ('C', 90), ('D', 90), ('E', 80). What count does this query return?",
      codeSnippet: {
        language: "sql",
        code: `WITH r AS (
  SELECT player, RANK() OVER (ORDER BY score DESC) AS rk
  FROM Scores
)
SELECT COUNT(*) FROM r WHERE rk <= 2;`,
      },
      options: ["2", "3", "5", "4"],
      correctOptionIndex: 3,
      answer: "4",
      explanation:
        "RANK() assigns A=1, B=2, C=2, D=2, E=5. All three tied 90-point rows satisfy rk <= 2, so 4 rows are counted (unlike ROW_NUMBER <= 2, which yields 2).",
    },
    {
      id: "exp-sql-rank-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "When every row in a partition has a strictly distinct ORDER BY value (zero ties), how do ROW_NUMBER(), RANK(), and DENSE_RANK() compare?",
      options: [
        "All three produce the exact same sequence 1, 2, ..., N.",
        "RANK() leaves gaps while DENSE_RANK() does not.",
        "ROW_NUMBER() starts at 0 while RANK() starts at 1.",
        "DENSE_RANK() returns 1 on every row unless PARTITION BY is present.",
      ],
      correctOptionIndex: 0,
      answer: "All three produce the exact same sequence 1, 2, ..., N.",
      explanation:
        "Differences among ROW_NUMBER(), RANK(), and DENSE_RANK() arise solely when duplicate ORDER BY values (ties) exist.",
    },
    {
      id: "exp-sql-rank-6",
      type: "Numerical",
      difficulty: "Advanced",
      question:
        "In a 10-row partition ordered by score DESC, RANK() assigns rank 4 to some rows and rank 8 to the next strictly lower score. How many rows share rank 4?",
      options: ["3", "5", "4", "2"],
      correctOptionIndex: 2,
      answer: "4",
      explanation:
        "RANK() jumps to the 1-based position of the next distinct key. Because the next distinct score starts at position 8, positions 4, 5, 6, and 7 share rank 4 (8 - 4 = 4 rows).",
    },
  ],

  "dbms-sql-dense-rank": [
    {
      id: "exp-sql-dense-rank-3",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "For salaries {100, 100, 80, 80, 60} ordered DESC, what tuple (ROW_NUMBER, RANK, DENSE_RANK) is assigned to the row with salary 60?",
      options: [
        "(5, 3, 3)",
        "(3, 3, 3)",
        "(5, 5, 3)",
        "(5, 4, 3)",
      ],
      correctOptionIndex: 2,
      answer: "(5, 5, 3)",
      explanation:
        "Row 60 is the 5th row (ROW_NUMBER = 5), has 4 rows strictly ahead of it (RANK = 5), and is the 3rd distinct salary value (DENSE_RANK = 3).",
    },
    {
      id: "exp-sql-dense-rank-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Emp(dept, salary) holds ('IT', 90), ('IT', 90), ('IT', 70), ('IT', 70), ('HR', 50). How many rows does this query return?",
      codeSnippet: {
        language: "sql",
        code: `WITH d AS (
  SELECT dept, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS dr
  FROM Emp
)
SELECT dept, salary FROM d WHERE dr = 2;`,
      },
      options: [
        "2 rows: ('IT', 70) and ('IT', 70)",
        "1 row: ('IT', 70)",
        "0 rows because 90 tied for rank 1",
        "2 rows: ('IT', 70) and ('HR', 50)",
      ],
      correctOptionIndex: 0,
      answer: "2 rows: ('IT', 70) and ('IT', 70)",
      explanation:
        "DENSE_RANK() assigns IT: 90->1, 90->1, 70->2, 70->2 and HR: 50->1. Because SELECT lacks DISTINCT, both IT rows tied at dr = 2 are returned.",
    },
    {
      id: "exp-sql-dense-rank-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "On values {10, 10, 20} ordered ASC, which triple gives the outputs of ROW_NUMBER(), RANK(), and DENSE_RANK() respectively?",
      options: [
        "(1,2,3), (1,1,2), (1,1,3)",
        "(1,2,3), (1,1,3), (1,1,2)",
        "(1,1,2), (1,1,3), (1,2,3)",
        "(1,2,3), (1,2,2), (1,1,2)",
      ],
      correctOptionIndex: 1,
      answer: "(1,2,3), (1,1,3), (1,1,2)",
      explanation:
        "ROW_NUMBER() ignores ties (1,2,3); RANK() ties peers and leaves a gap at 2 (1,1,3); DENSE_RANK() ties peers with no gap (1,1,2).",
    },
    {
      id: "exp-sql-dense-rank-6",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A table has 100 employees who collectively share only 4 distinct salary values. What is the maximum value returned by DENSE_RANK() OVER (ORDER BY salary DESC)?",
      options: ["100", "97", "25", "4"],
      correctOptionIndex: 3,
      answer: "4",
      explanation:
        "DENSE_RANK() assigns consecutive integers 1..D with zero gaps, so its maximum value always equals the number of distinct ORDER BY values (4), regardless of row count.",
    },
  ],

  "dbms-sql-ntile": [
    {
      id: "exp-sql-ntile-3",
      type: "Numerical",
      difficulty: "Intermediate",
      question:
        "A partition contains 14 rows and runs NTILE(4) OVER (ORDER BY spend DESC). What are the row counts of buckets 1, 2, 3, and 4?",
      options: [
        "4, 4, 3, 3",
        "3, 3, 4, 4",
        "4, 3, 3, 4",
        "4, 4, 4, 2",
      ],
      correctOptionIndex: 0,
      answer: "4, 4, 3, 3",
      explanation:
        "With R = 14 and n = 4, quotient q = 3 and remainder r = 2. NTILE front-loads the remainder, giving the first 2 buckets q + 1 = 4 rows and the last 2 buckets q = 3 rows.",
    },
    {
      id: "exp-sql-ntile-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Scores(id, val) holds (1, 100), (2, 90), (3, 90), (4, 80), (5, 70). What bucket sequence does NTILE(4) OVER (ORDER BY val DESC, id ASC) assign to rows 1 through 5?",
      options: [
        "1, 2, 2, 3, 4",
        "1, 2, 3, 4, 4",
        "1, 1, 2, 3, 4",
        "1, 1, 1, 2, 3",
      ],
      correctOptionIndex: 2,
      answer: "1, 1, 2, 3, 4",
      explanation:
        "R = 5, n = 4 gives q = 1, r = 1, so bucket sizes are 2, 1, 1, 1. Because NTILE ignores ties, (2, 90) lands in bucket 1 while tied peer (3, 90) is split into bucket 2.",
    },
    {
      id: "exp-sql-ntile-5",
      type: "Output-Based",
      difficulty: "Beginner",
      question:
        "If a partition has only 3 rows and executes NTILE(5) OVER (ORDER BY val), what bucket numbers appear in the result?",
      options: [
        "1, 3, 5",
        "1, 1, 1",
        "0, 1, 2",
        "1, 2, 3 (buckets 4 and 5 remain empty)",
      ],
      correctOptionIndex: 3,
      answer: "1, 2, 3 (buckets 4 and 5 remain empty)",
      explanation:
        "When R < n, q = 0 and r = R, so the first R buckets receive 1 row each (1, 2, 3) and buckets R+1..n remain empty.",
    },
    {
      id: "exp-sql-ntile-6",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why does this query fail to return the top quartile of customers?",
      codeSnippet: {
        language: "sql",
        code: `SELECT user_id, spend,
       NTILE(4) OVER (ORDER BY spend DESC) AS q
FROM Customers
WHERE q = 1;`,
      },
      options: [
        "NTILE(4) requires a PARTITION BY clause to execute.",
        "WHERE cannot reference the window expression alias q because WHERE executes before SELECT/window evaluation; wrap in a CTE or subquery.",
        "NTILE(4) produces bucket numbers 0..3, so WHERE q = 1 skips the top quartile.",
        "NTILE(4) must be paired with GROUP BY user_id.",
      ],
      correctOptionIndex: 1,
      answer:
        "WHERE cannot reference the window expression alias q because WHERE executes before SELECT/window evaluation; wrap in a CTE or subquery.",
      explanation:
        "Window functions and SELECT aliases cannot be filtered in WHERE directly. Move the NTILE(4) query into a CTE or derived table and filter WHERE q = 1 in the outer query.",
    },
  ],

  "dbms-sql-lag": [
    {
      id: "exp-sql-lag-3",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "AcctBal(acct, dt, bal) contains ('A',1,100), ('A',2,140), ('B',1,200), ('B',2,180). What delta values are emitted in order?",
      codeSnippet: {
        language: "sql",
        code: `SELECT acct, dt,
       bal - LAG(bal, 1, bal) OVER (PARTITION BY acct ORDER BY dt) AS delta
FROM AcctBal
ORDER BY acct, dt;`,
      },
      options: [
        "NULL, 40, NULL, -20",
        "0, 40, 0, -20",
        "0, 40, 60, -20",
        "100, 40, 200, -20",
      ],
      correctOptionIndex: 1,
      answer: "0, 40, 0, -20",
      explanation:
        "LAG resets at partition B's boundary (never reading A's 140) and uses the 3rd argument bal as its fallback, producing 100-100=0, 140-100=40, 200-200=0, and 180-200=-20.",
    },
    {
      id: "exp-sql-lag-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Sales(dt, amt) has rows ('Jan 1', 50), ('Jan 2', NULL), ('Jan 3', 80). What does LAG(amt, 1, 0) OVER (ORDER BY dt) return across those 3 rows?",
      options: [
        "0, 50, 0",
        "NULL, 50, NULL",
        "0, 50, 50",
        "0, 50, NULL",
      ],
      correctOptionIndex: 3,
      answer: "0, 50, NULL",
      explanation:
        "The default argument (0) triggers only when offset steps outside the partition (Jan 1). On Jan 3, Jan 2 exists in the partition with amt = NULL, so LAG returns NULL.",
    },
    {
      id: "exp-sql-lag-5",
      type: "Technical",
      difficulty: "Intermediate",
      question:
        "What happens if you write LAG(val, 1) OVER (ORDER BY dt ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING)?",
      options: [
        "LAG ignores the frame clause and still returns the preceding row's value from the ordered partition.",
        "LAG returns NULL on every row because the frame excludes preceding rows.",
        "LAG behaves like LEAD and returns the next row's value.",
        "The query always returns 0 for every row.",
      ],
      correctOptionIndex: 0,
      answer:
        "LAG ignores the frame clause and still returns the preceding row's value from the ordered partition.",
      explanation:
        "Offset functions (LAG, LEAD) and ranking functions operate over the full ordered partition and ignore window frame clauses.",
    },
    {
      id: "exp-sql-lag-6",
      type: "Scenario",
      difficulty: "Advanced",
      question:
        "DailyRev(dt, rev) has no rows on weekends, so Friday '2026-05-01' is followed directly by Monday '2026-05-04'. What does LAG(rev, 1) OVER (ORDER BY dt) return on Monday?",
      options: [
        "NULL, because Sunday '2026-05-03' is missing",
        "0, because weekend revenue is assumed zero",
        "The revenue from Friday '2026-05-01'",
        "The average of Friday and Monday revenues",
      ],
      correctOptionIndex: 2,
      answer: "The revenue from Friday '2026-05-01'",
      explanation:
        "LAG moves by row position in the ordered partition rather than calendar days, so missing dates do not break the link to the previous present row.",
    },
  ],

  "dbms-sql-lead": [
    {
      id: "exp-sql-lead-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Given rows [10, 20, 30, 40] ordered by val ASC, what does LEAD(val, 2, -1) OVER (ORDER BY val) output?",
      options: [
        "-1, -1, 10, 20",
        "20, 30, 40, -1",
        "30, 40, -1, -1",
        "30, 40, NULL, NULL",
      ],
      correctOptionIndex: 2,
      answer: "30, 40, -1, -1",
      explanation:
        "Offset 2 looks two rows forward: 10->30, 20->40, and rows 30 and 40 fall past the partition end, receiving the default -1.",
    },
    {
      id: "exp-sql-lead-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "In a table where start_dt has type DATE, why does LEAD(start_dt, 1, 'OPEN') OVER (PARTITION BY emp_id ORDER BY start_dt) fail?",
      options: [
        "The default argument 'OPEN' is not type-compatible with DATE; use a DATE literal like DATE '9999-12-31' or NULL.",
        "LEAD() only accepts two arguments, never a default value.",
        "DATE columns cannot be used inside OVER (ORDER BY ...).",
        "LEAD() cannot be partitioned by emp_id when start_dt is a DATE.",
      ],
      correctOptionIndex: 0,
      answer:
        "The default argument 'OPEN' is not type-compatible with DATE; use a DATE literal like DATE '9999-12-31' or NULL.",
      explanation:
        "SQL requires the 3rd default argument of LAG/LEAD to share or coerce cleanly to the data type of the 1st expression (expr).",
    },
    {
      id: "exp-sql-lead-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Assuming k is unique across rows, which expression yields the exact same result on every row as LEAD(x, 1, 0) OVER (ORDER BY k ASC)?",
      options: [
        "LEAD(x, 1, 0) OVER (ORDER BY k DESC)",
        "LAG(x, 1, 0) OVER (ORDER BY k ASC)",
        "LAST_VALUE(x) OVER (ORDER BY k ASC)",
        "LAG(x, 1, 0) OVER (ORDER BY k DESC)",
      ],
      correctOptionIndex: 3,
      answer: "LAG(x, 1, 0) OVER (ORDER BY k DESC)",
      explanation:
        "Reversing the ORDER BY direction swaps forward and backward neighbors, so looking 1 step ahead in ASC order equals looking 1 step behind in DESC order.",
    },
    {
      id: "exp-sql-lead-6",
      type: "Code-Tracing",
      difficulty: "Advanced",
      question:
        "Seq(n) contains rows (1), (2), (5), (6), (9). Which rows does this gap-detection query return?",
      codeSnippet: {
        language: "sql",
        code: `SELECT n AS gap_start, next_n AS gap_end
FROM (
  SELECT n, LEAD(n) OVER (ORDER BY n) AS next_n
  FROM Seq
) s
WHERE next_n - n > 1;`,
      },
      options: [
        "(2, 5), (6, 9), and (9, NULL)",
        "(2, 5) and (6, 9)",
        "(1, 2) and (5, 6)",
        "(5, 6) and (6, 9)",
      ],
      correctOptionIndex: 1,
      answer: "(2, 5) and (6, 9)",
      explanation:
        "Pairs (n, next_n) are (1,2), (2,5), (5,6), (6,9), (9,NULL). Only (2,5) and (6,9) have next_n - n > 1; NULL - 9 evaluates to NULL and is filtered out.",
    },
  ],

  "dbms-sql-first-value": [
    {
      id: "exp-sql-first-value-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Sales(dt, amt) holds (1, 100), (2, 200), (3, 300). What does FIRST_VALUE(amt) OVER (ORDER BY dt ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) return for rows 1, 2, 3?",
      options: [
        "100, 100, 100",
        "100, 200, 300",
        "NULL, 100, 200",
        "100, 100, 200",
      ],
      correctOptionIndex: 3,
      answer: "100, 100, 200",
      explanation:
        "FIRST_VALUE reads the first row of the active frame, not always the partition. Frames are {100}, {100, 200}, and {200, 300}, yielding 100, 100, 200.",
    },
    {
      id: "exp-sql-first-value-4",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Marks(name, score) has rows ('A', NULL), ('B', 90), ('C', 80). Under default SQL NULL handling, what does FIRST_VALUE(score) OVER (ORDER BY name) return for row 'C'?",
      options: [
        "NULL",
        "90",
        "80",
        "0",
      ],
      correctOptionIndex: 0,
      answer: "NULL",
      explanation:
        "Standard SQL defaults to RESPECT NULLS: because row 'A' is first in the frame and holds NULL, FIRST_VALUE returns NULL on every row unless a dialect's IGNORE NULLS option is specified.",
    },
    {
      id: "exp-sql-first-value-5",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Emp(name, dept, salary) has ('A','IT',80), ('B','IT',60), ('C','HR',70). What top_emp values are returned for A, B, and C?",
      codeSnippet: {
        language: "sql",
        code: `SELECT name,
       FIRST_VALUE(name) OVER (
         PARTITION BY dept ORDER BY salary DESC
       ) AS top_emp
FROM Emp;`,
      },
      options: [
        "A -> 'A', B -> 'B', C -> 'C'",
        "A -> 'A', B -> 'A', C -> 'A'",
        "A -> 'A', B -> 'A', C -> 'C'",
        "A -> 'B', B -> 'B', C -> 'C'",
      ],
      correctOptionIndex: 2,
      answer: "A -> 'A', B -> 'A', C -> 'C'",
      explanation:
        "In IT sorted by salary DESC, row 1 is 'A' (80), so both A and B get 'A'. In HR, 'C' is the only row and gets 'C'.",
    },
    {
      id: "exp-sql-first-value-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "On unique values [10, 20, 30] with no explicit frame clause, do FIRST_VALUE(x) OVER (ORDER BY x DESC) and LAST_VALUE(x) OVER (ORDER BY x ASC) return the same output?",
      options: [
        "Yes; both return 30, 30, 30.",
        "No; FIRST_VALUE returns 30, 30, 30, whereas LAST_VALUE returns 10, 20, 30 because its default frame ends at CURRENT ROW.",
        "Yes; both return 10, 20, 30.",
        "No; FIRST_VALUE returns 30, 20, 10, whereas LAST_VALUE returns 30, 30, 30.",
      ],
      correctOptionIndex: 1,
      answer:
        "No; FIRST_VALUE returns 30, 30, 30, whereas LAST_VALUE returns 10, 20, 30 because its default frame ends at CURRENT ROW.",
      explanation:
        "The default frame with ORDER BY is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. That anchors FIRST_VALUE at the partition start (30), while stopping LAST_VALUE at each row itself (10, 20, 30).",
    },
  ],

  "dbms-sql-last-value": [
    {
      id: "exp-sql-last-value-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "For unique values [10, 20, 30, 40], what does LAST_VALUE(val) OVER (ORDER BY val ROWS BETWEEN CURRENT ROW AND 1 FOLLOWING) return?",
      options: [
        "20, 30, 40, 40",
        "10, 20, 30, 40",
        "40, 40, 40, 40",
        "20, 30, 40, NULL",
      ],
      correctOptionIndex: 0,
      answer: "20, 30, 40, 40",
      explanation:
        "The frames are {10,20}, {20,30}, {30,40}, and {40}. The final element of each frame is 20, 30, 40, and 40 (no NULL padding on the final row).",
    },
    {
      id: "exp-sql-last-value-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A query computes LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary ASC) intending to show each department's highest-paid employee, yet every employee (with unique salaries) sees their own name. Why?",
      options: [
        "LAST_VALUE() cannot accept a string column like name.",
        "PARTITION BY dept prevents LAST_VALUE() from reading beyond row 1.",
        "The default frame with ORDER BY stops at CURRENT ROW instead of UNBOUNDED FOLLOWING.",
        "ORDER BY salary ASC must be changed to DESC while keeping the same frame.",
      ],
      correctOptionIndex: 2,
      answer:
        "The default frame with ORDER BY stops at CURRENT ROW instead of UNBOUNDED FOLLOWING.",
      explanation:
        "Without an explicit frame, SQL uses RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, making the current row the last row in its own frame. Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.",
    },
    {
      id: "exp-sql-last-value-5",
      type: "Comparison",
      difficulty: "Intermediate",
      question:
        "Why is FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) often preferred over LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)?",
      options: [
        "LAST_VALUE() cannot operate on partitions with more than 100 rows.",
        "FIRST_VALUE() works cleanly with the default frame and avoids buffering the full partition for UNBOUNDED FOLLOWING.",
        "FIRST_VALUE() ignores ties deterministically without extra ORDER BY columns.",
        "LAST_VALUE() is deprecated in SQL:2011.",
      ],
      correctOptionIndex: 1,
      answer:
        "FIRST_VALUE() works cleanly with the default frame and avoids buffering the full partition for UNBOUNDED FOLLOWING.",
      explanation:
        "Reversing ORDER BY and calling FIRST_VALUE() eliminates the verbose frame requirement, prevents the default-frame bug, and needs only O(1) cached state per partition.",
    },
    {
      id: "exp-sql-last-value-6",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Prices(day, p) has rows (1, 10), (2, 20), (3, 20), (4, 30), and row (2, 20) appears before peer (3, 20) in the sorted partition. What does LAST_VALUE(day) OVER (ORDER BY p) return for row (2, 20) vs adding ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW?",
      options: [
        "Default RANGE returns 2; explicit ROWS returns 3",
        "Both return 2",
        "Both return 3",
        "Default RANGE returns 3; explicit ROWS returns 2",
      ],
      correctOptionIndex: 3,
      answer: "Default RANGE returns 3; explicit ROWS returns 2",
      explanation:
        "The omitted frame defaults to RANGE, which includes all tied p = 20 peers ({1, 2, 3}), making day = 3 last. Explicit ROWS stops strictly at physical row (2, 20), returning 2.",
    },
  ],

  "dbms-sql-running-total": [
    {
      id: "exp-sql-running-total-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Ledger(tx_id, dt, amt) has (1,'Apr 1',100), (2,'Apr 2',50), (3,'Apr 2',-20), (4,'Apr 3',70). What running_bal values are produced?",
      codeSnippet: {
        language: "sql",
        code: `SELECT tx_id,
       SUM(amt) OVER (
         ORDER BY dt, tx_id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_bal
FROM Ledger;`,
      },
      options: [
        "100, 130, 130, 200",
        "100, 150, 130, 200",
        "100, 150, 170, 240",
        "200, 200, 200, 200",
      ],
      correctOptionIndex: 1,
      answer: "100, 150, 130, 200",
      explanation:
        "Explicit ROWS with unique tie-breaker tx_id accumulates row by row: 100 -> 100+50=150 -> 150-20=130 -> 130+70=200.",
    },
    {
      id: "exp-sql-running-total-4",
      type: "Code-Tracing",
      difficulty: "Intermediate",
      question:
        "Sales(store, day, amt) holds ('S1',1,20), ('S1',2,30), ('S2',1,50), ('S2',2,10). What does SUM(amt) OVER (PARTITION BY store ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) output for ('S2',1,50)?",
      options: ["100", "110", "50", "60"],
      correctOptionIndex: 2,
      answer: "50",
      explanation:
        "PARTITION BY store resets the accumulator at the start of S2, so ('S2', 1, 50) begins fresh at 50 (followed by 60 on day 2) rather than carrying S1's 50 over.",
    },
    {
      id: "exp-sql-running-total-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "A ledger query uses SUM(amt) OVER (ORDER BY deposit_date). On dates with two deposits, both transactions show the same end-of-day total instead of stepping one transaction at a time. Which fix resolves this?",
      options: [
        "Add a unique tie-breaker (e.g., tx_id) and explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
        "Change SUM(amt) to COUNT(amt).",
        "Remove ORDER BY deposit_date from OVER (...).",
        "Replace ORDER BY with GROUP BY deposit_date inside OVER (...).",
      ],
      correctOptionIndex: 0,
      answer:
        "Add a unique tie-breaker (e.g., tx_id) and explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
      explanation:
        "Without a frame clause, ORDER BY defaults to RANGE, merging same-date peer transactions. Explicit ROWS plus a deterministic tie-breaker forces strictly row-by-row accumulation.",
    },
    {
      id: "exp-sql-running-total-6",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Tx(id, amt) holds (1, 100), (2, NULL), (3, 50). What does SUM(amt) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) return for rows 1, 2, 3?",
      options: [
        "100, NULL, NULL",
        "100, NULL, 150",
        "100, 0, 50",
        "100, 100, 150",
      ],
      correctOptionIndex: 3,
      answer: "100, 100, 150",
      explanation:
        "SQL SUM() ignores NULL values inside each frame: {100} -> 100, {100, NULL} -> 100, and {100, NULL, 50} -> 150.",
    },
  ],

  "dbms-sql-moving-average": [
    {
      id: "exp-sql-moving-average-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Sales(day, amt) holds (1, 10), (2, 20), (3, 30), (4, 60), (5, 90). What does AVG(amt) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) return for day = 5?",
      options: ["42", "50", "60", "75"],
      correctOptionIndex: 2,
      answer: "60",
      explanation:
        "On day 5, the 3-row trailing window contains days 3, 4, and 5: (30 + 60 + 90) / 3 = 180 / 3 = 60.",
    },
    {
      id: "exp-sql-moving-average-4",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Readings(t, val) holds (1, 10), (2, NULL), (3, 20). What does AVG(val) OVER (ORDER BY t ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) compute at t = 3?",
      options: [
        "15",
        "10",
        "NULL",
        "20",
      ],
      correctOptionIndex: 0,
      answer: "15",
      explanation:
        "The frame contains 3 physical rows: {10, NULL, 20}. AVG() ignores NULL in both numerator and denominator, computing (10 + 20) / 2 = 15 (not 30 / 3 = 10).",
    },
    {
      id: "exp-sql-moving-average-5",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Series(t, val) holds (1, 10), (2, 20), (3, 60), (4, 40). What does AVG(val) OVER (ORDER BY t ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) output for t = 1, 2, 3, 4?",
      options: [
        "10, 30, 40, 40",
        "15, 30, 40, 32.5",
        "NULL, 30, 40, NULL",
        "15, 30, 40, 50",
      ],
      correctOptionIndex: 3,
      answer: "15, 30, 40, 50",
      explanation:
        "Centered frames are {10,20}->15, {10,20,60}->30, {20,60,40}->40, and {60,40}->50. Boundary rows average only the available rows without padding NULL or 0.",
    },
    {
      id: "exp-sql-moving-average-6",
      type: "Scenario",
      difficulty: "Intermediate",
      question:
        "DailySales(dt, amt) has rows only on May 1 (10), May 2 (20), and May 10 (60). On May 10, how does AVG(amt) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) differ from RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW?",
      options: [
        "Both return 30 because May 1 and May 2 are the previous two rows.",
        "ROWS averages all three rows to return 30, whereas RANGE INTERVAL includes only May 10 and returns 60.",
        "ROWS returns 60; RANGE INTERVAL returns 30.",
        "ROWS returns NULL because 7 days are missing; RANGE INTERVAL returns 20.",
      ],
      correctOptionIndex: 1,
      answer:
        "ROWS averages all three rows to return 30, whereas RANGE INTERVAL includes only May 10 and returns 60.",
      explanation:
        "ROWS ignores calendar gaps and grabs the last 2 existing rows (May 1 and May 2). RANGE INTERVAL checks [May 8, May 10], which matches only May 10 (60).",
    },
  ],

  "dbms-sql-window-frame": [
    {
      id: "exp-sql-window-frame-3",
      type: "Output-Based",
      difficulty: "Intermediate",
      question:
        "Tasks(day, hrs) has (1, 5), (2, 10), (3, 15), (4, 20). What does SUM(hrs) OVER (ORDER BY day ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) return for days 1..4?",
      options: [
        "50, 45, 35, 20",
        "5, 15, 30, 50",
        "45, 35, 20, 0",
        "50, 50, 50, 50",
      ],
      correctOptionIndex: 0,
      answer: "50, 45, 35, 20",
      explanation:
        "CURRENT ROW AND UNBOUNDED FOLLOWING defines a suffix frame capturing remaining work from each day onward: 5+10+15+20=50, 10+15+20=45, 15+20=35, and 20.",
    },
    {
      id: "exp-sql-window-frame-4",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Which window frame specification is INVALID in SQL?",
      options: [
        "ROWS BETWEEN 2 PRECEDING AND 1 PRECEDING",
        "ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING",
        "ROWS BETWEEN CURRENT ROW AND 1 PRECEDING",
        "ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING",
      ],
      correctOptionIndex: 2,
      answer: "ROWS BETWEEN CURRENT ROW AND 1 PRECEDING",
      explanation:
        "A window frame's start bound cannot appear after its end bound. CURRENT ROW (0) is after 1 PRECEDING (-1), making the specification illegal.",
    },
    {
      id: "exp-sql-window-frame-5",
      type: "Technical",
      difficulty: "Beginner",
      question:
        "What full window frame specification is equivalent to the shorthand clause ROWS 3 PRECEDING?",
      options: [
        "ROWS BETWEEN 3 PRECEDING AND 3 FOLLOWING",
        "ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING",
        "ROWS BETWEEN UNBOUNDED PRECEDING AND 3 PRECEDING",
        "ROWS BETWEEN 3 PRECEDING AND CURRENT ROW",
      ],
      correctOptionIndex: 3,
      answer: "ROWS BETWEEN 3 PRECEDING AND CURRENT ROW",
      explanation:
        "When BETWEEN ... AND ... is omitted, SQL implicitly sets the upper frame bound to CURRENT ROW, so ROWS 3 PRECEDING covers 4 physical rows.",
    },
    {
      id: "exp-sql-window-frame-6",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "In SQL:2011 / PostgreSQL 11+, given Vals(id, x) with (1, 10), (2, 20), (3, 30), what does SUM(x) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING EXCLUDE CURRENT ROW) output?",
      options: [
        "30, 60, 50",
        "20, 40, 20",
        "10, 20, 30",
        "NULL, 40, NULL",
      ],
      correctOptionIndex: 1,
      answer: "20, 40, 20",
      explanation:
        "EXCLUDE CURRENT ROW removes the active row from each slice: {10,20}\\{10} = 20, {10,20,30}\\{20} = 40, and {20,30}\\{30} = 20.",
    },
  ],

  "dbms-sql-rows-vs-range": [
    {
      id: "exp-sql-rows-vs-range-3",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Orders(id, day, amt) holds (1,1,10), (2,2,20), (3,2,30), (4,3,40), with (2,2,20) sorted before (3,2,30). What are rows_sum (ROWS) and range_sum (RANGE) across ids 1..4?",
      codeSnippet: {
        language: "sql",
        code: `SELECT id,
       SUM(amt) OVER (
         ORDER BY day
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS rows_sum,
       SUM(amt) OVER (
         ORDER BY day
         RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS range_sum
FROM Orders;`,
      },
      options: [
        "ROWS: 10, 60, 60, 100 | RANGE: 10, 30, 60, 100",
        "ROWS: 10, 30, 60, 100 | RANGE: 10, 60, 60, 100",
        "Both give 10, 30, 60, 100",
        "ROWS: 10, 30, 60, 100 | RANGE: 10, 50, 50, 100",
      ],
      correctOptionIndex: 1,
      answer: "ROWS: 10, 30, 60, 100 | RANGE: 10, 60, 60, 100",
      explanation:
        "ROWS steps strictly one physical row at a time (10, 30, 60, 100). RANGE merges both day = 2 peer rows (20 + 30) so both rows see 10 + 20 + 30 = 60.",
    },
    {
      id: "exp-sql-rows-vs-range-4",
      type: "Output-Based",
      difficulty: "Advanced",
      question:
        "Prices(p) has rows (10), (15), (20), (35). What does COUNT(*) OVER (ORDER BY p RANGE BETWEEN 10 PRECEDING AND CURRENT ROW) return for each row?",
      options: [
        "1, 2, 3, 3",
        "1, 2, 2, 1",
        "1, 2, 3, 1",
        "1, 2, 3, 2",
      ],
      correctOptionIndex: 2,
      answer: "1, 2, 3, 1",
      explanation:
        "RANGE counts rows with value in [p - 10, p]: [0,10]->{10}(1), [5,15]->{10,15}(2), [10,20]->{10,15,20}(3), and [25,35]->{35}(1).",
    },
    {
      id: "exp-sql-rows-vs-range-5",
      type: "Debugging",
      difficulty: "Intermediate",
      question:
        "Why does SUM(amt) OVER (ORDER BY dt, tx_id RANGE BETWEEN 1 PRECEDING AND CURRENT ROW) raise an error in PostgreSQL and standard SQL?",
      options: [
        "Numeric/interval value offsets in RANGE require at most one ORDER BY column; use ROWS for multi-column ORDER BY.",
        "SUM() cannot be combined with RANGE frames.",
        "RANGE frames require PARTITION BY to be specified.",
        "1 PRECEDING is invalid in RANGE; only UNBOUNDED PRECEDING is allowed.",
      ],
      correctOptionIndex: 0,
      answer:
        "Numeric/interval value offsets in RANGE require at most one ORDER BY column; use ROWS for multi-column ORDER BY.",
      explanation:
        "Value distance (p - 1) is only well-defined along a single numeric or temporal ORDER BY key. Multi-column ordering requires ROWS (or GROUPS) instead.",
    },
    {
      id: "exp-sql-rows-vs-range-6",
      type: "Comparison",
      difficulty: "Advanced",
      question:
        "Scores(s) holds (10), (10), (20), (30), (30). At row s = 20, what does COUNT(*) OVER (ORDER BY s GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW) return (SQL:2011 / PostgreSQL 11+)?",
      options: [
        "2 (same as ROWS 1 PRECEDING)",
        "5 (the entire partition)",
        "1 (only the current peer group)",
        "3 (all rows in peer group 10 plus peer group 20)",
      ],
      correctOptionIndex: 3,
      answer: "3 (all rows in peer group 10 plus peer group 20)",
      explanation:
        "GROUPS counts distinct ORDER BY peer groups. 1 preceding peer group ({10, 10}, 2 rows) plus the current peer group ({20}, 1 row) equals 3 rows total.",
    },
  ],
};
