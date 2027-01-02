import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_SQL_1: Record<string, McqUpgrade> = {
  "qr-sql-fund-1": {
    options: [
      "Column aliases are only allowed inside JOIN conditions and subqueries",
      "WHERE executes logically before SELECT, so alias d is not yet defined",
      "Single-letter aliases are reserved keywords in standard ANSI SQL",
      "The = operator cannot be used on aliased numeric columns without CAST",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-fund-2": {
    options: [
      "FROM (with JOIN) runs first; ORDER BY runs immediately before LIMIT",
      "WHERE runs first; SELECT runs immediately before LIMIT",
      "FROM runs first; GROUP BY runs immediately before LIMIT",
      "SELECT runs first; HAVING runs immediately before LIMIT",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-ddl-1": {
    options: [
      "DDL (Data Definition Language), because it resets table storage pages rather than deleting rows one by one",
      "DCL (Data Control Language), because only table owners and DBAs may execute it",
      "DML (Data Manipulation Language), because it removes row data while keeping the schema intact",
      "TCL (Transaction Control Language), because it always triggers a savepoint reset",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-ddl-2": {
    options: [
      "The engine raises a syntax error because ROLLBACK cannot follow DDL",
      "Only the table schema is restored; all rows remain permanently deleted",
      "Nothing — DROP cannot be rolled back under implicit DDL auto-commit (PostgreSQL is an exception inside BEGIN...ROLLBACK)",
      "The table and all its rows are restored from the undo log",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-dml-1": {
    options: [
      "DELETE cannot run inside a transaction; TRUNCATE always requires an explicit COMMIT",
      "DELETE resets AUTO_INCREMENT and skips triggers; TRUNCATE logs each row and accepts WHERE",
      "DELETE removes the table schema; TRUNCATE only empties indexed columns",
      "DELETE supports WHERE and logs each row for rollback; TRUNCATE deallocates pages and disallows WHERE",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-dml-2": {
    options: [
      "Yes — DELETE drops the table definition once the last row is removed",
      "No — DML only manipulates row data within an existing schema",
      "Yes — INSERT can automatically add new columns when values exceed the table width",
      "Yes — UPDATE can modify column data types and constraints directly",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-dql-1": {
    options: [
      "EXPLAIN; no, it returns rows directly without parsing the query plan",
      "CREATE VIEW; yes, it writes a persistent copy of base table rows to disk",
      "FETCH; yes, it deletes each retrieved row from the buffer cache",
      "SELECT; no, it only retrieves and transforms data into a derived result set",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-dql-2": {
    options: [
      "Relational Closure",
      "Physical Data Independence",
      "Referential Integrity",
      "Functional Completeness",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-dcl-1": {
    options: [
      "LOCK and UNLOCK",
      "GRANT and REVOKE",
      "COMMIT and ROLLBACK",
      "ALTER and DROP",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-dcl-2": {
    options: [
      "No — CASCADE revokes every SELECT privilege Bob holds regardless of grantor",
      "No — Alice's grant automatically overwrites the DBA's direct grant",
      "Yes — Bob retains SELECT through the independent direct grant from the DBA",
      "It fails with an error because Bob cannot hold the same privilege from two grantors",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-tcl-1": {
    options: [
      "Only Row A",
      "Rows A and B",
      "Rows A, B, and C",
      "No rows, because ROLLBACK TO s1 aborts the entire transaction",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-tcl-2": {
    options: [
      "Yes — it locks the table in read-only mode until a new BEGIN is issued",
      "Yes — it implicitly commits all work done before s1 and closes the transaction",
      "Yes — it moves the transaction directly to the Aborted state",
      "No — the transaction remains Active until COMMIT or a full ROLLBACK executes",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-create-1": {
    options: [
      "CHECK + DEFAULT; a table may define any number of PRIMARY KEYs",
      "NOT NULL + AUTO_INCREMENT; exactly one PRIMARY KEY is mandatory on every table",
      "FOREIGN KEY + UNIQUE; at most one single-column PRIMARY KEY per table",
      "NOT NULL + UNIQUE; at most one PRIMARY KEY per table (though it may span multiple columns)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-create-2": {
    options: [
      "Yes — it clones all rows, indexes, primary keys, and foreign keys identically",
      "Yes — it copies PRIMARY KEY constraints, but skips FOREIGN KEY constraints",
      "No — CTAS copies column definitions and rows, not constraints or indexes",
      "No — CTAS creates only an empty table with constraints and copies zero rows",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-alter-1": {
    options: [
      "ALTER can include a WHERE clause; UPDATE always applies to the entire table",
      "ALTER works strictly on views; UPDATE works strictly on base tables",
      "ALTER is DDL that changes table columns/constraints; UPDATE is DML that changes row data values",
      "ALTER modifies only indexed columns; UPDATE modifies only unindexed columns",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-alter-2": {
    options: [
      "It succeeds and automatically populates phone with empty strings ''",
      "It truncates the 1,000 existing rows first, then adds the column",
      "It succeeds but leaves phone as NULL until the next INSERT statement",
      "It fails with an error because the 1,000 existing rows would default to NULL, violating NOT NULL",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-drop-1": {
    options: [
      "Both succeed, because INSERT recreates a dropped table automatically",
      "After TRUNCATE, INSERT succeeds (empty schema remains); after DROP, INSERT fails (table does not exist)",
      "Both fail with a constraint error until the table is altered",
      "After TRUNCATE, INSERT fails until COMMIT; after DROP, INSERT succeeds inside the same session",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-drop-2": {
    options: [
      "Dependent constraints (such as foreign keys) and views referencing departments — not child table rows",
      "Only database users whose default schema contains departments",
      "Every matching row inside child tables that reference departments",
      "Both the schema and all data of every child table with a foreign key",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-trunc-1": {
    options: [
      "After DELETE: 1; after TRUNCATE: 501",
      "After DELETE: 501; after TRUNCATE: 1",
      "After DELETE: 501; after TRUNCATE: 501",
      "After DELETE: 500; after TRUNCATE: 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-trunc-2": {
    options: [
      "Because TRUNCATE implicitly drops child tables unless CASCADE is omitted",
      "Because foreign keys disable page allocation across the entire database",
      "Because TRUNCATE skips row-by-row scanning and ON DELETE rules, so it cannot verify child references",
      "Because TRUNCATE only works on tables with no primary key",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-ins-1": {
    options: [
      "No — a foreign key column implicitly rejects NULL values in SQL",
      "No — NULL must match a literal NULL key stored in the parent table",
      "It succeeds only if ON DELETE SET NULL is declared on the foreign key",
      "Yes — assuming dept_id has no NOT NULL constraint",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-ins-2": {
    options: [
      "Explicit column lists stay immune when new nullable or defaulted columns are added via ALTER TABLE",
      "Explicit column lists bypass NOT NULL and CHECK constraint checks",
      "Explicit column lists eliminate transaction log writes during bulk inserts",
      "Explicit column lists allow inserting rows without acquiring table locks",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-upd-1": {
    options: [
      "Error — a single SET clause cannot reference the same column twice",
      "x = 20, y = 20 (y overwrites x before y = x executes)",
      "x = 20, y = 10 (they swap cleanly)",
      "x = 10, y = 10 (x overwrites y before x = y executes)",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-upd-2": {
    options: [
      "SQL refuses to execute any UPDATE statement that omits WHERE",
      "Zero rows are updated because an absent WHERE defaults to FALSE",
      "Every single row in employees gets salary = 0 (unless blocked by a CHECK constraint or rolled back)",
      "Only the first row returned by table order is updated to 0",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-del-1": {
    options: [
      "User 5 is deleted and orders.user_id is automatically set to NULL",
      "The DELETE fails with a Foreign Key constraint violation",
      "User 5 and all 3 of their orders are automatically deleted",
      "User 5 is marked soft-deleted while remaining visible to SELECT *",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-del-2": {
    options: [
      "DELETE drops only non-clustered pages; TRUNCATE moves rows to the temp tablespace",
      "DELETE marks tuples dead inside existing heap pages (row-by-row); TRUNCATE deallocates data pages immediately",
      "DELETE compacts pages in place; TRUNCATE compresses rows with run-length encoding",
      "DELETE appends a negative row marker to the index only; TRUNCATE rebuilds all B+ trees",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-sel-1": {
    options: [
      "Relational Algebra π sorts tuples ascending; SQL SELECT always returns tuples sorted by primary key",
      "Relational Algebra π keeps duplicates by default; SQL SELECT automatically removes duplicates",
      "Relational Algebra π returns a set (removes duplicates); SQL SELECT returns a bag/multiset unless DISTINCT is used",
      "There is no difference; both always return strict mathematical sets",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-sel-2": {
    options: [
      "SELECT * forces a full CROSS JOIN whenever a foreign key exists",
      "SELECT * prevents PostgreSQL and MySQL from caching query plans",
      "SELECT * automatically disables the WHERE clause optimizer",
      "Selecting only indexed columns enables an Index-Only (Covering) Scan without touching heap pages",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-where-1": {
    options: [
      "3 rows (50000, 70000, and NULL)",
      "2 rows (50000 and 70000)",
      "0 rows",
      "1 row (only 70000)",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-where-2": {
    options: [
      "Selection (σ)",
      "Cartesian Product (×)",
      "Rename (ρ)",
      "Projection (π)",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-dist-1": {
    options: [
      "DISTINCT returns 3 rows (Pune, Delhi, NULL); COUNT(DISTINCT city) returns 2",
      "DISTINCT returns 2 rows (Pune, Delhi); COUNT(DISTINCT city) returns 2",
      "DISTINCT returns 3 rows (Pune, Delhi, NULL); COUNT(DISTINCT city) returns 3",
      "DISTINCT returns 4 rows (Pune, Delhi, NULL, NULL); COUNT(DISTINCT city) returns 2",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-dist-2": {
    options: [
      "Only column b, because DISTINCT applies to the rightmost column",
      "Only column a; column b retains arbitrary duplicate values",
      "Whichever column has lower cardinality",
      "The entire pair (a, b)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-ord-1": {
    options: [
      "Syntax error (ASC or DESC is required)",
      "Ascending (ASC)",
      "Descending (DESC)",
      "Unsorted (heap storage order)",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-ord-2": {
    options: [
      "ORDER BY executes logically after SELECT, whereas WHERE executes before SELECT",
      "ORDER BY runs in the client driver before the query reaches the database",
      "SELECT aliases are copied into the table catalog only during sorting",
      "WHERE only accepts raw column positions, whereas ORDER BY accepts strings",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-lim-1": {
    options: [
      "70000",
      "60000",
      "70000 and 60000 (both rows tied after OFFSET 1)",
      "NULL",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-lim-2": {
    options: [
      "OFFSET disables B+ tree indexes globally for the entire table",
      "OFFSET 500000 scans and discards 500,000 rows per request; Keyset seeks directly via B+ tree index in O(log N)",
      "OFFSET sorts the table twice, whereas Keyset uses a Hash Join",
      "Keyset pagination caches all pages inside shared memory automatically",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-ops-1": {
    options: [
      "A runtime error because NULL is illegal inside a NOT IN list",
      "0 rows (empty set)",
      "Only rows where dept_id IS NULL",
      "All rows where dept_id is not 101 and not NULL",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-ops-2": {
    options: [
      "LIKE '%a%'",
      "LIKE '_a_%'",
      "LIKE '_a%'",
      "LIKE '__a%'",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-null-1": {
    options: [
      "No — UNKNOWN is treated as FALSE inside every table constraint",
      "Yes, but only if salary is declared as VARCHAR rather than INT",
      "Yes — NULL > 0 evaluates to UNKNOWN, and CHECK only rejects FALSE",
      "No — CHECK (salary > 0) automatically enforces NOT NULL",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-null-2": {
    options: [
      "NULL",
      "['IT', 'HR']",
      "'IT'",
      "'HR'",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-agg-1": {
    options: [
      "Error — AVG cannot run on a column containing NULLs",
      "NULL (NULL propagates through AVG)",
      "20 ((10 + 20 + 30) / 3)",
      "15 ((10 + 20 + 0 + 30) / 4)",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-agg-2": {
    options: [
      "1 row with (NULL, NULL)",
      "1 row with (0, NULL)",
      "1 row with (0, 0)",
      "0 rows (empty result set)",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-grp-1": {
    options: [
      "1 row with (999, 0)",
      "1 row with (NULL, 0)",
      "1 row with (999, NULL)",
      "0 rows (empty result set)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-grp-2": {
    options: [
      "MAX(salary) cannot be used in the same query as GROUP BY",
      "GROUP BY must always appear before SELECT in SQL syntax",
      "dept_id must also be wrapped in an aggregate function",
      "name is neither in GROUP BY nor wrapped in an aggregate function",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-hav-1": {
    options: [
      "No — HAVING always requires a GROUP BY clause",
      "Yes — if total rows ≤ 5, it returns 0 rows",
      "No — HAVING cannot reference COUNT(*) without an alias",
      "Yes — if total rows ≤ 5, it returns 1 row with 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-hav-2": {
    options: [
      "HAVING hashes/sorts all departments before discarding non-101 groups, whereas WHERE prunes early and can use an index",
      "WHERE executes in parallel across nodes, whereas HAVING is always single-threaded and uncacheable",
      "HAVING silently drops NULL salaries before grouping",
      "HAVING cannot be optimized by statistics in cost-based planners",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-whv-1": {
    options: [
      "Both run simultaneously during the SELECT projection phase",
      "HAVING COUNT(*) >= 2 runs before GROUP BY; WHERE salary > 40000 runs after GROUP BY",
      "WHERE salary > 40000 runs before GROUP BY; HAVING COUNT(*) >= 2 runs after GROUP BY",
      "GROUP BY runs first, then HAVING, and finally WHERE filters the output rows",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-whv-2": {
    options: [
      "dept_id cannot appear in both SELECT and GROUP BY",
      "Strict SQL requires > 3 to be wrapped in a subquery with ANY",
      "COUNT(*) must be written as COUNT(dept_id) inside WHERE",
      "COUNT(*) is illegal inside WHERE (runs before groups exist); move COUNT(*) > 3 to HAVING",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-gmc-1": {
    options: [
      "9 rows (3^2)",
      "3 rows (grouped only by the first column dept_id)",
      "5 rows (3 + 2)",
      "6 rows (3 × 2)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-gmc-2": {
    options: [
      "ROLLUP produces 3 levels; CUBE produces 6 subsets",
      "Both produce 6 grouping sets (3!)",
      "ROLLUP produces 8 levels; CUBE produces 4 subsets",
      "ROLLUP produces 4 hierarchical levels (3 + 1); CUBE produces 8 subsets (2^3)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-gj-1": {
    options: [
      "1",
      "No row (Finance is omitted)",
      "0",
      "NULL",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-gj-2": {
    options: [
      "support_tickets overrides the orders primary key during grouping",
      "INNER JOIN automatically multiplies numeric columns by the number of tables",
      "Joining two independent 1:N tables multiplies Customer 1's rows to 3 × 2 = 6, summing each order twice",
      "SUM ignores indexes when more than two tables are joined",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-ca-1": {
    options: [
      "0",
      "2",
      "5",
      "3",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-ca-2": {
    options: [
      "Write ELSE -1 to mark excluded rows for the optimizer",
      "Wrap AVG inside COALESCE(..., 0) to prevent division by zero",
      "Omit ELSE so non-101 rows become NULL and are ignored by AVG",
      "Write ELSE 0 so non-101 rows contribute zero to the sum",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-ij-1": {
    options: [
      "2 rows (101 and 102 only)",
      "4 rows (101, 102, 103, and 104)",
      "3 rows (all Employee rows)",
      "1 row (only 101)",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-ij-2": {
    options: [
      "1 row",
      "3 rows",
      "0 rows",
      "9 rows",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-lj-1": {
    options: [
      "5 rows (all rows of L, NULL-padded for R)",
      "4 rows (all rows of R, NULL-padded for L)",
      "9 rows (all rows of L and R)",
      "0 rows",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-lj-2": {
    options: [
      "Customers with 0 orders have o.status = NULL, which WHERE o.status = 'PAID' drops (acting like INNER JOIN)",
      "o.status = 'PAID' can only be evaluated on indexed columns",
      "LEFT JOIN ignores the ON clause whenever a WHERE clause is present",
      "SQL converts LEFT JOIN into RIGHT JOIN when filtering a right-side column",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-rj-1": {
    options: [
      "e.emp_id = NULL, e.name = NULL, e.dept_id = 104, d.dept_id = 104",
      "e.emp_id = 0, e.name = '', e.dept_id = NULL, d.dept_id = 104",
      "e.emp_id = NULL, e.name = NULL, e.dept_id = NULL, d.dept_id = 104",
      "104 Finance is excluded because no employee belongs to it",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-rj-2": {
    options: [
      "RIGHT JOIN cannot be rewritten as LEFT JOIN when NULL keys exist",
      "A RIGHT JOIN B ON cond ≡ A LEFT JOIN B ON NOT (cond)",
      "A RIGHT JOIN B ON cond ≡ A INNER JOIN B ON cond",
      "A RIGHT JOIN B ON cond ≡ B LEFT JOIN A ON cond",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-foj-1": {
    options: [
      "2 rows: (2, 2) and (3, 3)",
      "9 rows (3 × 3)",
      "3 rows: (1, NULL), (2, 2), and (3, 3)",
      "4 rows: (1, NULL), (2, 2), (3, 3), (NULL, 4)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-foj-2": {
    options: [
      "GREATEST(e.dept_id, d.dept_id)",
      "COALESCE(e.dept_id, d.dept_id)",
      "CONCAT(e.dept_id, d.dept_id)",
      "NULLIF(e.dept_id, d.dept_id)",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-cj-1": {
    options: [
      "9 rows (4 + 5) and 5 columns (3 + 2)",
      "9 rows (4 + 5) and 6 columns (3 × 2)",
      "20 rows (4 × 5) and 6 columns (3 × 2)",
      "20 rows (4 × 5) and 5 columns (3 + 2)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-cj-2": {
    options: [
      "It executes as a standard INNER JOIN on dept_id",
      "Syntax error — CROSS JOIN cannot take an ON clause",
      "It returns 0 rows because CROSS JOIN rejects equality predicates",
      "It ignores the ON clause and returns a full Cartesian product",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-sj-1": {
    options: [
      "ON e1.dept_id = e2.dept_id AND e1.emp_id <= e2.emp_id",
      "ON e1.dept_id <> e2.dept_id AND e1.emp_id < e2.emp_id",
      "ON e1.dept_id = e2.dept_id AND e1.emp_id < e2.emp_id",
      "ON e1.dept_id = e2.dept_id AND e1.emp_id <> e2.emp_id",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-sj-2": {
    options: [
      "INNER JOIN automatically sorts results by mgr_id instead of emp_id",
      "LEFT JOIN prevents duplicate rows when two employees share a manager",
      "INNER JOIN cannot reference the same table twice even with aliases",
      "Top-level executives (mgr_id IS NULL) have no manager row and would disappear under INNER JOIN",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-nj-1": {
    options: [
      "It silently joins on R.name = S.name (likely returning 0 rows)",
      "It joins on R.id = S.dept_id because both are primary keys",
      "It raises an error because the two name columns have different meanings",
      "It joins on all columns, returning a full outer merge",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-nj-2": {
    options: [
      "It joins automatically on row insertion order (rowid)",
      "It raises a compilation error demanding an explicit ON clause",
      "It returns 0 rows because no columns match",
      "It degrades into a CROSS JOIN returning |R| × |S| rows",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-ej-1": {
    options: [
      "Equi Join outputs 3 columns; Natural Join outputs 4 columns",
      "Equi Join outputs 4 columns (a, R.b, S.b, c); Natural Join outputs 3 columns (a, b, c)",
      "Both output 3 columns (a, b, c)",
      "Both output 4 columns (a, R.b, S.b, c)",
    ],
    correctOptionIndex: 1,
  },
  "qr-sql-ej-2": {
    options: [
      "Yes — NATURAL JOIN matches any two integer foreign-key columns automatically",
      "No — NATURAL JOIN only works on composite keys of two or more columns",
      "Yes — as long as a FOREIGN KEY constraint links buyer_id to user_id",
      "No — their column names differ, so you must use an explicit Equi Join (ON o.buyer_id = u.user_id)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-nej-1": {
    options: [
      "Hash joins can only join tables with identical row counts",
      "Hash joins cannot read numeric columns like salary or grade bounds",
      "BETWEEN always requires a full table sort before hashing can begin",
      "Hash tables only support exact equality (=) lookups, whereas BETWEEN is a range inequality (>= and <=)",
    ],
    correctOptionIndex: 3,
  },
  "qr-sql-nej-2": {
    options: [
      "The employee is excluded from the result due to conflicting matches",
      "SQL automatically assigns the employee to the higher grade (A) only",
      "The employee matches both B and A and appears twice in the output",
      "The query fails with an ambiguous range error at runtime",
    ],
    correctOptionIndex: 2,
  },
  "qr-sql-jvs-1": {
    options: [
      "EXISTS returns each matching department once (semi-join), whereas INNER JOIN duplicates it k times for k employees",
      "EXISTS sorts matching departments automatically while INNER JOIN does not",
      "EXISTS ignores NULL dept_id values, whereas INNER JOIN includes them",
      "INNER JOIN cannot filter on a referenced table without GROUP BY",
    ],
    correctOptionIndex: 0,
  },
  "qr-sql-jvs-2": {
    options: [
      "1 row (104 Finance)",
      "Only departments whose dept_id IS NULL",
      "All rows of Department",
      "0 rows (empty set)",
    ],
    correctOptionIndex: 3,
  },
  "qr-subq-1": {
    options: [
      "It evaluates to NULL, making col = NULL evaluate to UNKNOWN (no rows match)",
      "It automatically converts = into IS NULL and returns NULL rows",
      "It evaluates to 0 or empty string depending on column type",
      "It raises a 'subquery returned no rows' runtime exception",
    ],
    correctOptionIndex: 0,
  },
  "qr-subq-2": {
    options: [
      "salary is duplicated inside the same comparison expression",
      "Aggregate functions cannot be used directly inside a WHERE clause",
      "MAX(salary) can only be applied to integer columns, not decimals",
      "Subqueries are required whenever comparing against the same table",
    ],
    correctOptionIndex: 1,
  },
  "qr-corr-1": {
    options: [
      "Non-correlated executes once bottom-up; correlated conceptually executes once per outer row",
      "Both execute identically on every relational engine with no dependency difference",
      "Correlated runs once before the outer query; non-correlated reruns per outer row",
      "Non-correlated can reference outer aliases; correlated cannot",
    ],
    correctOptionIndex: 0,
  },
  "qr-corr-2": {
    options: [
      "It raises an error because >= cannot be paired with a scalar subquery",
      "It returns the highest-paid employee(s) in each of the 4 departments (including ties)",
      "It returns only the single overall highest-paid employee across all 100 rows",
      "It returns all 100 rows because every employee's salary is >= itself",
    ],
    correctOptionIndex: 1,
  },
  "qr-exists-1": {
    options: [
      "UNKNOWN",
      "TRUE",
      "FALSE",
      "Syntax error — SELECT NULL is forbidden in EXISTS",
    ],
    correctOptionIndex: 1,
  },
  "qr-exists-2": {
    options: [
      "EXISTS tests a boolean condition per outer row instead of joining rows combinatorially",
      "EXISTS can only return primary keys from the outer table",
      "EXISTS automatically injects DISTINCT into the outer SELECT list",
      "EXISTS stops scanning after finding the last matching row and deduplicates keys",
    ],
    correctOptionIndex: 0,
  },
  "qr-not-exists-1": {
    options: [
      "2 rows (2 and 3)",
      "1 row (1)",
      "3 rows (1, 2, and 3)",
      "0 rows (empty result set)",
    ],
    correctOptionIndex: 3,
  },
  "qr-not-exists-2": {
    options: [
      "Use WHERE part_id = ALL (SELECT part_id FROM Parts)",
      "Use LEFT JOIN Parts WHERE p.part_id IS NULL",
      "Use double NOT EXISTS: suppliers where no part exists that the supplier does not supply",
      "Use a single EXISTS joining suppliers to parts with = ANY",
    ],
    correctOptionIndex: 2,
  },
  "qr-in-1": {
    options: [
      "x IS NOT DISTINCT FROM (subquery)",
      "x = ANY (subquery)",
      "x <> ALL (subquery)",
      "x = ALL (subquery)",
    ],
    correctOptionIndex: 1,
  },
  "qr-in-2": {
    options: [
      "It mixes salaries across different departments (matching another department's max salary)",
      "The second IN executes before the first IN and ignores dept_id",
      "It disables department grouping inside the subquery",
      "IN cannot be used twice inside the same WHERE clause",
    ],
    correctOptionIndex: 0,
  },
  "qr-any-1": {
    options: [
      "Returns 0 rows (FALSE)",
      "Returns NULL (UNKNOWN)",
      "Returns 10 (TRUE)",
      "Raises an error because <> cannot be combined with ANY",
    ],
    correctOptionIndex: 2,
  },
  "qr-any-2": {
    options: [
      "FALSE",
      "Runtime error (empty subquery)",
      "UNKNOWN",
      "TRUE",
    ],
    correctOptionIndex: 0,
  },
  "qr-all-1": {
    options: [
      "Only 20",
      "Both 10 and 20",
      "Runtime error (division/comparison on empty set)",
      "0 rows (FALSE)",
    ],
    correctOptionIndex: 1,
  },
  "qr-all-2": {
    options: [
      "Without it, NULL is ignored and the query returns duplicate top earners",
      "Without it, NULL sorts as positive infinity only in Oracle",
      "Without it, >= ALL raises a type-mismatch error",
      "A single NULL salary makes >= ALL evaluate to UNKNOWN for everyone, returning 0 rows",
    ],
    correctOptionIndex: 3,
  },
  "qr-cte-intro-1": {
    options: [
      "Yes — as long as both queries run inside the same BEGIN...COMMIT block",
      "Yes — CTEs persist for the entire database session like temporary tables",
      "No — CTEs are scoped strictly to a single SQL statement",
      "Yes — provided the CTE is declared with WITH MATERIALIZED",
    ],
    correctOptionIndex: 2,
  },
  "qr-cte-intro-2": {
    options: [
      "CTEs persist indexes on disk automatically across queries",
      "CTEs bypass foreign key and NOT NULL constraints during reads",
      "CTEs can filter rows using aggregates inside WHERE directly",
      "Recursion (WITH RECURSIVE), allowing the query block to reference its own name",
    ],
    correctOptionIndex: 3,
  },
  "qr-scte-1": {
    options: [
      "Because ROW_NUMBER() cannot be executed on base tables directly",
      "Because SELECT aliases are only allowed inside recursive CTEs",
      "Because WHERE is evaluated before window functions in SQL's logical execution order",
      "Because CTEs materialize indexes on rn automatically",
    ],
    correctOptionIndex: 2,
  },
  "qr-scte-2": {
    options: [
      "A syntax/compilation error is raised",
      "SQL automatically names the third column expr_3",
      "The third column is concatenated onto rev as text",
      "The third column is silently dropped to match (yr, rev)",
    ],
    correctOptionIndex: 0,
  },
  "qr-mcte-1": {
    options: [
      "CTEs cannot reference earlier CTEs defined in the same statement",
      "The second WITH keyword is illegal; replace it with a comma ,",
      "B must be defined before A in reverse dependency order",
      "SELECT 1 requires a FROM dual clause in standard ANSI SQL",
    ],
    correctOptionIndex: 1,
  },
};
