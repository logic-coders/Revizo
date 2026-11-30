import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_SQL_CORE_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-sql-fundamentals",
    title: "SQL Core: Sublanguages, Schema, DML & Query Clauses",
    moduleId: "dbms-mod-sql-core",
    moduleTitle: "Module 5 · SQL Core & Grouping",
    summary:
      "Declarative SQL architecture, the five sublanguages (DDL, DML, DQL, DCL, TCL), table lifecycle statements, row manipulation, core query clauses, operators, and SQL three-valued NULL logic.",
    concepts: [
      {
        id: "dbms-sql-fundamentals",
        title: "SQL Fundamentals & Logical Execution Order",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "SQL Architecture",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**SQL (Structured Query Language)** is a declarative, set-oriented language for defining schemas and querying relational databases — you specify **what** data you want, while the **Query Optimizer** decides **how** to fetch it.",
        whyItExists:
          "Imperative file navigation couples application code to physical indexes and storage loops; declarative SQL lets the optimizer choose B+ tree scans, hash joins, or index seeks automatically.",
        howItWorks:
          "1. **SQL Parsing & Binding**: Validates syntax and resolves table/column names against the **System Catalog**.\n2. **Cost-Based Optimizer**: Picks the lowest-cost physical execution plan using table statistics.\n3. **Logical Query Processing Order** (distinct from written order!):\n   `FROM / JOIN` $\\to$ `WHERE` $\\to$ `GROUP BY` $\\to$ `HAVING` $\\to$ `SELECT` $\\to$ `DISTINCT` $\\to$ `ORDER BY` $\\to$ `LIMIT / OFFSET`.",
        keyDetails: [
          "Written order (`SELECT ... FROM ... WHERE ...`) differs drastically from **logical execution order** (`FROM` runs first, `SELECT` runs fifth!).",
          "Because `SELECT` executes *after* `WHERE` and `GROUP BY`, column aliases defined in `SELECT` **cannot** be referenced inside `WHERE` (or standard `HAVING`), but **can** be used in `ORDER BY`.",
          "SQL operates on **multisets (bags)** by default rather than mathematical sets — duplicate rows persist unless `DISTINCT` or a `PRIMARY KEY` removes them."
        ],
        workedExample: {
          title: "Why a `SELECT` Alias Fails in `WHERE` Yet Works in `ORDER BY`",
          scenario:
            "A developer writes `SELECT salary * 12 AS annual_pay FROM emp WHERE annual_pay > 600000 ORDER BY annual_pay DESC;`.",
          expectedOutcome:
            "Fails with `column \"annual_pay\" does not exist` in `WHERE`, because `WHERE` executes **before** `SELECT` creates `annual_pay`. Replacing `WHERE salary * 12 > 600000` works, and `ORDER BY annual_pay DESC` succeeds because `ORDER BY` executes **after** `SELECT`!"
        },
        visual: {
          title: "SQL Logical Query Execution Pipeline (FROM -> LIMIT)",
          caption: "Each stage transforms a virtual table and passes it to the next clause.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "from", title: "1. FROM / JOIN", subtitle: "Cartesian + ON filter", tone: "neutral" },
              { id: "where", title: "2. WHERE", subtitle: "Row-level filter", tone: "warn" },
              { id: "grp", title: "3. GROUP BY / HAVING", subtitle: "Buckets & group filter", tone: "accent" },
              { id: "sel", title: "4. SELECT / DISTINCT", subtitle: "Projections & dedup", tone: "success" },
              { id: "ord", title: "5. ORDER BY / LIMIT", subtitle: "Sort & slice top-K", tone: "accent" }
            ],
            links: [
              { from: "from", to: "where", label: "Rows" },
              { from: "where", to: "grp", label: "Filtered" },
              { from: "grp", to: "sel", label: "Groups" },
              { from: "sel", to: "ord", label: "Projected" }
            ]
          },
          components: [
            { label: "Early Filtering (`WHERE`)", desc: "Runs at stage 2 before grouping and sorting, shrinking intermediate row volume." },
            { label: "Late Aliasing (`SELECT`)", desc: "Aliases born at stage 4 are visible only to `DISTINCT` and stage 5 (`ORDER BY`)." }
          ],
          walkthroughSteps: [
            "**Step 1**: `FROM` loads and joins base tables before any filtering occurs.",
            "**Step 2**: `WHERE` discards non-matching rows; `GROUP BY` + `HAVING` aggregate survivors.",
            "**Step 3**: `SELECT` computes expressions/aliases, `DISTINCT` deduplicates, and `ORDER BY` + `LIMIT` return final output."
          ]
        },
        examples: [
          {
            title: "Fixing the Alias Scope Error Using Logical Order",
            description: "Using the raw expression in `WHERE` and the alias in `ORDER BY`.",
            language: "sql",
            code: `SELECT emp_id, name, salary * 12 AS annual_pay
FROM employees
WHERE salary * 12 > 600000
ORDER BY annual_pay DESC
LIMIT 5;`,
            output: `Returns top 5 earners above 600,000 annual pay without alias errors.`
          }
        ],
        complexity: {
          notes: "Logical order defines **semantics**; physical optimizers may push `WHERE` predicates into index scans or below joins whenever equivalent."
        },
        prosCons: {
          advantages: [
            "Declarative abstraction decouples app queries from physical storage indexes",
            "ANSI standard core transfers cleanly across PostgreSQL, MySQL, Oracle, SQL Server"
          ],
          disadvantages: [
            "Syntax-vs-execution order mismatch frequently trips up beginners writing `WHERE` aliases"
          ],
          useCases: [
            "All relational OLTP applications, reporting dashboards, ETL pipelines"
          ]
        },
        examPoints: [
          "Memorize the 8-step logical order: `FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT`.",
          "SQL is **declarative** (non-procedural), unlike Relational Algebra which is **procedural**."
        ],
        relatedConceptIds: ["dbms-sql-select", "dbms-sql-where", "dbms-sql-where-vs-having"],
        quickRevision: [
          {
            id: "qr-sql-fund-1",
            type: "Output-Based",
            question: "Why does `SELECT dept_id AS d FROM emp WHERE d = 101;` throw an unknown column error?",
            answer: "Because **`WHERE` executes logically before `SELECT`**.",
            explanation: "When `WHERE` runs, the alias `d` has not been created yet; `d` is only visible in `ORDER BY`."
          },
          {
            id: "qr-sql-fund-2",
            type: "Conceptual",
            question: "In SQL logical execution order, which clause runs first and which runs immediately before `LIMIT`?",
            answer: "**`FROM` (with `JOIN`)** runs first; **`ORDER BY`** runs immediately before `LIMIT`.",
            explanation: "Sorting (`ORDER BY`) must precede slicing (`LIMIT`) so top-$K$ queries return deterministic ranked rows."
          }
        ]
      },
      {
        id: "dbms-sql-ddl",
        title: "DDL (Data Definition Language)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "SQL Sublanguages",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**DDL (Data Definition Language)** consists of SQL commands—`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME`, and `COMMENT`—that define, modify, or destroy database **schema metadata** (tables, indexes, views, constraints) stored in the **Data Dictionary**.",
        whyItExists:
          "Before inserting a single tuple, the database engine needs strict structural blueprints specifying column data types, storage layouts, and integrity rules.",
        howItWorks:
          "1. A DDL command acquires a **metadata lock** on the target object.\n2. It updates the **System Catalog / Data Dictionary** (`pg_class`, `information_schema`).\n3. In engines like MySQL/Oracle, DDL statements issue an **implicit auto-commit** before and after execution (meaning they cannot be rolled back once run; PostgreSQL uniquely supports transactional DDL!).",
        keyDetails: [
          "Core DDL commands: **`CREATE`**, **`ALTER`**, **`DROP`**, **`TRUNCATE`**, **`RENAME`**.",
          "DDL operates on **structure/metadata**, whereas DML operates on **row data**.",
          "In MySQL and Oracle, DDL **auto-commits** the current transaction and cannot be rolled back with `ROLLBACK`."
        ],
        workedExample: {
          title: "Schema Evolution Lifecycle with DDL Commands",
          scenario:
            "Create a `students` table, add an `email` column, wipe test rows cleanly with `TRUNCATE`, then remove the table.",
          expectedOutcome:
            "`CREATE TABLE` registers metadata, `ALTER TABLE` modifies columns, `TRUNCATE TABLE` deallocates data pages while keeping schema, and `DROP TABLE` deletes both data and metadata."
        },
        visual: {
          title: "DDL Command Impact on Schema Metadata vs Row Data",
          caption: "DDL alters the Data Dictionary blueprint; only DROP/TRUNCATE touch row storage.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "cr", title: "CREATE", subtitle: "New object in Catalog", items: ["0 rows", "Defines PK/FK"], tone: "success" },
              { id: "al", title: "ALTER", subtitle: "Mutates schema", items: ["Add/drop cols", "Add constraints"], tone: "accent" },
              { id: "tr", title: "TRUNCATE", subtitle: "Deallocates data pages", items: ["Keeps schema!", "Resets identity"], tone: "warn" },
              { id: "dr", title: "DROP", subtitle: "Removes schema + data", items: ["Gone from Catalog", "Frees storage"], tone: "error" }
            ],
            links: [
              { from: "cr", to: "al", label: "Evolve" },
              { from: "al", to: "tr", label: "Reset data" },
              { from: "tr", to: "dr", label: "Destroy" }
            ]
          },
          components: [
            { label: "Data Dictionary", desc: "Internal system tables updated by every `CREATE`, `ALTER`, and `DROP`." },
            { label: "TRUNCATE Classification", desc: "DDL (not DML!) because it deallocates pages/extents and resets table metadata rather than logging row deletes." }
          ],
          walkthroughSteps: [
            "**Step 1**: `CREATE` adds table definition to the System Catalog.",
            "**Step 2**: `ALTER` updates column/constraint definitions in place.",
            "**Step 3**: `TRUNCATE` resets data pages keeping structure intact; `DROP` erases structure and data completely."
          ]
        },
        examples: [
          {
            title: "DDL Lifecycle Commands",
            description: "Defining, altering, truncating, and dropping a schema object.",
            language: "sql",
            code: `CREATE TABLE courses (id INT PRIMARY KEY, title VARCHAR(80));
ALTER TABLE courses ADD COLUMN credits INT DEFAULT 4;
TRUNCATE TABLE courses;
DROP TABLE courses;`,
            output: `Schema created -> column added -> pages wiped -> table definition removed.`
          }
        ],
        complexity: {
          notes: "`DROP` and `TRUNCATE` run in $O(1)$ metadata/extent deallocation; `ALTER TABLE ADD COLUMN` with defaults or type changes may rewrite $O(N)$ rows."
        },
        prosCons: {
          advantages: [
            "Enforces strong schema types and declarative integrity constraints at storage level"
          ],
          disadvantages: [
            "Schema locks (`ACCESS EXCLUSIVE`) can block concurrent reads/writes during heavy migrations"
          ],
          useCases: [
            "Database migrations, index creation, view/trigger definitions"
          ]
        },
        examPoints: [
          "**Most-asked DDL question**: **`TRUNCATE` is a DDL command**, NOT DML!",
          "Remember the 5 DDL verbs: **C-A-D-T-R** (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME`)."
        ],
        relatedConceptIds: ["dbms-sql-create", "dbms-sql-alter", "dbms-sql-drop", "dbms-sql-truncate"],
        quickRevision: [
          {
            id: "qr-sql-ddl-1",
            type: "Conceptual",
            question: "Which sublanguage does `TRUNCATE TABLE` belong to, and why?",
            answer: "**DDL (Data Definition Language)**.",
            explanation: "Instead of deleting rows individually via DML undo logs, `TRUNCATE` deallocates entire data pages and resets storage metadata."
          },
          {
            id: "qr-sql-ddl-2",
            type: "Technical",
            question: "In standard SQL/MySQL/Oracle, what happens if you run `ROLLBACK` immediately after a `DROP TABLE`?",
            answer: "Nothing — **`DROP` cannot be rolled back** in engines with implicit DDL auto-commit (though PostgreSQL supports transactional DDL inside `BEGIN ... ROLLBACK`).",
            explanation: "Knowing the ANSI/MySQL/Oracle auto-commit rule is critical for exam MCQs."
          }
        ]
      },
      {
        id: "dbms-sql-dml",
        title: "DML (Data Manipulation Language)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "SQL Sublanguages",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**DML (Data Manipulation Language)** comprises commands that insert, modify, or remove **row data (tuples)** inside existing tables—principally **`INSERT`**, **`UPDATE`**, **`DELETE`**, and **`MERGE`**—without altering the table schema.",
        whyItExists:
          "Schemas define empty containers; applications need transactional, row-level operations that respect constraints, fire triggers, and support `ROLLBACK`.",
        howItWorks:
          "1. DML statements acquire row-level locks (or MVCC write locks) on affected tuples.\n2. Every inserted, updated, or deleted tuple writes an entry to the **UNDO/REDO log**, making DML fully transactional.\n3. Changes stay invisible to other sessions until `COMMIT` (and revert cleanly on `ROLLBACK`).",
        keyDetails: [
          "Core DML commands: **`INSERT`**, **`UPDATE`**, **`DELETE`**, **`MERGE`** (note: `SELECT` is classified separately as **DQL** in modern curricula, though historically called read-only DML).",
          "DML commands **are not auto-committed** inside explicit transactions and support `ROLLBACK` / `SAVEPOINT`.",
          "DML fires row-level `BEFORE`/`AFTER` triggers and checks `NOT NULL`, `CHECK`, `PK`, and `FK` constraints."
        ],
        workedExample: {
          title: "Transactional DML Lifecycle with Rollback Safety",
          scenario:
            "Inside `BEGIN`, insert employee `10`, update salary by `+10%`, realize a mistake on `DELETE`, and call `ROLLBACK`.",
          expectedOutcome:
            "All three DML changes undo completely from the UNDO/WAL log, leaving the table untouched."
        },
        visual: {
          title: "DML Transactional Execution & Undo Safety",
          caption: "Unlike DDL, DML modifies tuples row-by-row with full UNDO logging.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Initial Table State",
                cells: [{ label: "(1, Rahul, 50k)", highlight: "dim" }]
              },
              {
                stepTitle: "2. INSERT (2, Amit, 60k)",
                statusNote: "Logged to UNDO",
                cells: [
                  { label: "(1, Rahul, 50k)", highlight: "dim" },
                  { label: "(2, Amit, 60k)", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. UPDATE id=1 -> 55k",
                statusNote: "Before-image 50k saved",
                cells: [
                  { label: "(1, Rahul, 55k)", highlight: "accent" },
                  { label: "(2, Amit, 60k)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "4. ROLLBACK (or COMMIT)",
                statusNote: "Reverts via UNDO log",
                cells: [{ label: "Back to (1, Rahul, 50k)", highlight: "warn" }]
              }
            ]
          },
          components: [
            { label: "Row-Level Logging", desc: "Every tuple mutation records before/after values in WAL for atomicity." },
            { label: "Constraint Validation", desc: "Rejects invalid FK or CHECK updates immediately (unless deferred)." }
          ],
          walkthroughSteps: [
            "**Step 1**: Table begins with committed row `(1, Rahul, 50k)`.",
            "**Step 2–3**: `INSERT` and `UPDATE` modify buffer pages while recording UNDO images.",
            "**Step 4**: Calling `ROLLBACK` restores the exact initial state; `COMMIT` makes both changes permanent."
          ]
        },
        examples: [
          {
            title: "INSERT, UPDATE, DELETE inside One Transaction",
            description: "Modifying rows safely with TCL control.",
            language: "sql",
            code: `BEGIN;
INSERT INTO employees VALUES (4, 'Neha', 101, 55000);
UPDATE employees SET salary = salary * 1.10 WHERE dept_id = 101;
DELETE FROM employees WHERE emp_id = 3;
COMMIT;`,
            output: `All 3 DML operations commit atomically.`
          }
        ],
        complexity: {
          notes: "`INSERT` is $O(\\log N)$ per index; `UPDATE`/`DELETE` cost scan/index lookup + $O(k \\log N)$ index maintenance for $k$ affected rows."
        },
        prosCons: {
          advantages: [
            "Fully transactional (`COMMIT`/`ROLLBACK`) with row-level `WHERE` precision",
            "Enforces triggers and referential integrity (`ON DELETE CASCADE`, etc.)"
          ],
          disadvantages: [
            "Mass `DELETE` is far slower than DDL `TRUNCATE` because every row generates WAL/UNDO records"
          ],
          useCases: [
            "All OLTP inserts, profile updates, order cancellations, batch `MERGE` upserts"
          ]
        },
        examPoints: [
          "`DELETE` is **DML** (row-by-row, logged, `WHERE`-capable, rollbackable); `TRUNCATE` is **DDL** (page deallocation, no `WHERE`).",
          "Classic exam classification: **DML = `INSERT`, `UPDATE`, `DELETE`, `MERGE`**."
        ],
        relatedConceptIds: ["dbms-sql-insert", "dbms-sql-update", "dbms-sql-delete", "dbms-sql-tcl"],
        quickRevision: [
          {
            id: "qr-sql-dml-1",
            type: "Comparison",
            question: "Name two behavioral differences between DML (`DELETE`) and DDL (`TRUNCATE`).",
            answer: "`DELETE` supports a **`WHERE` clause** and **logs each row** so it can be rolled back; `TRUNCATE` wipes all rows via page deallocation and does not accept `WHERE`.",
            explanation: "`DELETE` also fires `ON DELETE` triggers, whereas `TRUNCATE` typically bypasses row triggers."
          },
          {
            id: "qr-sql-dml-2",
            type: "Conceptual",
            question: "Does DML alter the structure (columns/types) of a table?",
            answer: "**No** — DML only manipulates row data inside an existing schema.",
            explanation: "Schema structure changes require DDL (`CREATE`, `ALTER`, `DROP`)."
          }
        ]
      },
      {
        id: "dbms-sql-dql",
        title: "DQL (Data Query Language)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "SQL Sublanguages",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**DQL (Data Query Language)** is the subset of SQL dedicated to retrieving and projecting data from database relations without modifying stored state—centered on the **`SELECT`** statement and its query clauses.",
        whyItExists:
          "Read traffic typically accounts for 80–95% of database workloads; isolating query semantics highlights that `SELECT` is side-effect-free and returns a derived result relation.",
        howItWorks:
          "1. `SELECT` identifies source tables (`FROM`), filters rows (`WHERE`), optionally aggregates (`GROUP BY`/`HAVING`), computes output expressions, sorts (`ORDER BY`), and paginates (`LIMIT`).\n2. Read queries do **not** mutate base tables or require UNDO log entries.\n3. Under MVCC, DQL reads run lock-free against consistent snapshots.",
        keyDetails: [
          "The sole core command of DQL is **`SELECT`** (though `SELECT ... INTO` or `SELECT ... FOR UPDATE` bridge into table creation or locking).",
          "Every `SELECT` query takes relations as input and outputs a **virtual result table** (closure property of relational algebra).",
          "In older textbooks, `SELECT` is grouped inside DML; in modern interviews/exams, **`SELECT` = DQL**."
        ],
        workedExample: {
          title: "Read-Only Projection Without Mutating Stored Rows",
          scenario:
            "Query `SELECT name, salary * 1.1 AS projected_pay FROM employees WHERE dept_id = 101;`.",
          expectedOutcome:
            "Computes `projected_pay` dynamically in the result set while leaving stored `employees.salary` values untouched on disk."
        },
        visual: {
          title: "DQL Input-to-Derived-Relation Flow",
          caption: "SELECT reads base tables and produces a temporary derived result table with zero side effects.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Base Table: employees (Unmodified on Disk)",
            beforeHeaders: ["emp_id", "name", "dept_id", "salary"],
            beforeRows: [
              ["1", "Rahul", "101", "50000"],
              ["2", "Amit", "102", "60000"],
              ["3", "Priya", "101", "70000"]
            ],
            afterTitle: "DQL Result Set (dept_id = 101, +10% Projection)",
            afterTables: [
              {
                name: "Derived Output Relation",
                headers: ["name", "projected_pay"],
                rows: [
                  ["Rahul", "55000"],
                  ["Priya", "77000"]
                ]
              }
            ]
          },
          components: [
            { label: "Relational Closure", desc: "Output of a `SELECT` is itself a table, enabling subqueries and CTEs." },
            { label: "Zero Mutation", desc: "Base `salary` remains `50000` and `70000`." }
          ],
          walkthroughSteps: [
            "**Step 1**: `FROM employees` reads base rows `(1, 2, 3)`.",
            "**Step 2**: `WHERE dept_id = 101` filters out `Amit (102)`.",
            "**Step 3**: `SELECT` computes `salary * 1.1` only for `Rahul` and `Priya` without modifying stored data."
          ]
        },
        examples: [
          {
            title: "Composable DQL via Subquery / CTE",
            description: "Treating one `SELECT` output as input to another `SELECT`.",
            language: "sql",
            code: `WITH high_earners AS (
  SELECT emp_id, name, salary FROM employees WHERE salary >= 60000
)
SELECT name FROM high_earners ORDER BY salary DESC;`,
            output: `Priya
Amit`
          }
        ],
        complexity: {
          notes: "Query latency depends on access path: $O(\\log N)$ via B+ tree index seek vs $O(N)$ sequential table scan."
        },
        prosCons: {
          advantages: [
            "Side-effect-free, composable (`CTE`, views, subqueries), and lock-free under MVCC"
          ],
          disadvantages: [
            "Unindexed `SELECT` queries on billion-row tables cause expensive full scans"
          ],
          useCases: [
            "Dashboards, search APIs, analytics, views, subqueries"
          ]
        },
        examPoints: [
          "The 5 SQL sublanguages: **DDL, DML, DQL, DCL, TCL** — **`SELECT` is DQL**.",
          "Because of **relational closure**, any `SELECT` result can sit inside `FROM (...)` or a `CREATE VIEW`."
        ],
        relatedConceptIds: ["dbms-sql-select", "dbms-sql-fundamentals", "dbms-sql-dml"],
        quickRevision: [
          {
            id: "qr-sql-dql-1",
            type: "Conceptual",
            question: "Which command represents **DQL (Data Query Language)**, and does it alter base table rows?",
            answer: "**`SELECT`**; no, it only retrieves and transforms data into a derived result set.",
            explanation: "Unless paired with write clauses (`INSERT INTO ... SELECT`), `SELECT` is strictly read-only."
          },
          {
            id: "qr-sql-dql-2",
            type: "Technical",
            question: "What property of relational query languages allows a `SELECT` query to be nested inside another `SELECT`'s `FROM` clause?",
            answer: "**Relational Closure** (every query accepts relations and returns a relation).",
            explanation: "Closure enables views, derived tables, and Common Table Expressions (CTEs)."
          }
        ]
      },
      {
        id: "dbms-sql-dcl",
        title: "DCL (Data Control Language)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "SQL Sublanguages",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**DCL (Data Control Language)** controls database security, authentication privileges, and access rights over schema objects using **`GRANT`** and **`REVOKE`**.",
        whyItExists:
          "Enforcing the **Principle of Least Privilege** prevents interns, BI tools, or compromised microservices from reading sensitive PII or dropping production tables.",
        howItWorks:
          "1. `GRANT privilege ON object TO user_or_role [WITH GRANT OPTION];` writes permission entries into system authorization tables.\n2. On every query, the DBMS checks the user's effective role privileges before execution.\n3. `REVOKE privilege ON object FROM user_or_role [CASCADE | RESTRICT];` strips permissions (with `CASCADE` also revoking downstream grants made via `WITH GRANT OPTION`).",
        keyDetails: [
          "Core DCL commands: **`GRANT`** and **`REVOKE`** (some DBs also include `DENY`).",
          "**`WITH GRANT OPTION`** permits the grantee to pass that exact privilege onward to other users.",
          "**Role-Based Access Control (RBAC)**: Grant privileges to a `ROLE` (e.g., `analyst_role`) and assign users to that role."
        ],
        workedExample: {
          title: "Granting Read-Only Access and Cascading Revocation",
          scenario:
            "Admin runs `GRANT SELECT ON employees TO alice WITH GRANT OPTION;`. Alice runs `GRANT SELECT ON employees TO bob;`. Later, Admin revokes Alice's privilege with `CASCADE`.",
          expectedOutcome:
            "Both `alice` and `bob` lose `SELECT` access on `employees` because `bob`'s grant depended solely on Alice's `WITH GRANT OPTION`."
        },
        visual: {
          title: "DCL Privilege Propagation & Cascade Revocation Graph",
          caption: "Revoking Alice's privilege with CASCADE removes downstream grants unless Bob has another independent grantor.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 500,
            viewBoxHeight: 190,
            nodes: [
              { id: "adm", x: 90, y: 95, label: "DBA (Owner)", sub: "All privileges", highlight: "success" },
              { id: "al", x: 255, y: 95, label: "Alice", sub: "SELECT + GRANT OPT", highlight: "accent" },
              { id: "bo", x: 420, y: 95, label: "Bob", sub: "SELECT only", highlight: "warn" }
            ],
            edges: [
              { from: "adm", to: "al", weight: "GRANT -> REVOKE CASCADE", highlight: true },
              { from: "al", to: "bo", weight: "Cascaded Revoke!", dashed: true }
            ]
          },
          components: [
            { label: "WITH GRANT OPTION", desc: "Creates a delegation edge from Alice to Bob in the privilege graph." },
            { label: "CASCADE vs RESTRICT", desc: "`CASCADE` strips dependent grants; `RESTRICT` fails if downstream grants exist." }
          ],
          walkthroughSteps: [
            "**Step 1**: DBA grants `SELECT` on `employees` to Alice `WITH GRANT OPTION`.",
            "**Step 2**: Alice delegates `SELECT` to Bob.",
            "**Step 3**: DBA runs `REVOKE SELECT ON employees FROM alice CASCADE` -> both Alice and Bob lose access."
          ]
        },
        examples: [
          {
            title: "RBAC Least-Privilege Setup in SQL",
            description: "Separating read-only analytics from write access.",
            language: "sql",
            code: `CREATE ROLE analyst_role;
GRANT SELECT ON orders, customers TO analyst_role;
GRANT analyst_role TO alice;

-- Later, remove write/update if ever granted
REVOKE UPDATE ON orders FROM analyst_role;`,
            output: `Alice can run SELECT on orders & customers, but INSERT/UPDATE/DELETE raises permission denied.`
          }
        ],
        complexity: {
          notes: "Privilege lookups are cached per session/connection ($O(1)$ check per statement)."
        },
        prosCons: {
          advantages: [
            "Fine-grained table/column/view authorization enforcing Least Privilege"
          ],
          disadvantages: [
            "Unmanaged `WITH GRANT OPTION` chains can create tangled authorization graphs"
          ],
          useCases: [
            "Multi-tenant access isolation, HIPAA/PCI PII column protection, read-only BI accounts"
          ]
        },
        examPoints: [
          "**DCL = `GRANT` and `REVOKE`** — never confuse with TCL (`COMMIT`, `ROLLBACK`, `SAVEPOINT`).",
          "If Bob received `SELECT` independently from **both** Admin and Alice, `REVOKE ... FROM alice CASCADE` leaves Bob **still authorized** via Admin's edge!"
        ],
        relatedConceptIds: ["dbms-sql-tcl", "dbms-sql-ddl"],
        quickRevision: [
          {
            id: "qr-sql-dcl-1",
            type: "Conceptual",
            question: "Which two SQL commands form the **DCL** sublanguage?",
            answer: "**`GRANT`** and **`REVOKE`**.",
            explanation: "They manage access rights and permissions on database objects."
          },
          {
            id: "qr-sql-dcl-2",
            type: "Scenario",
            question: "DBA grants `SELECT` on `T` to both Alice (`WITH GRANT OPTION`) and Bob directly. Alice also grants `SELECT` on `T` to Bob. DBA then runs `REVOKE SELECT ON T FROM alice CASCADE`. Can Bob still query `T`?",
            answer: "**Yes** — Bob retains `SELECT` through the independent direct grant from the DBA.",
            explanation: "A user loses a cascaded privilege only when *all* supporting grant paths from the root owner disappear."
          }
        ]
      },
      {
        id: "dbms-sql-tcl",
        title: "TCL (Transaction Control Language)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "SQL Sublanguages",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**TCL (Transaction Control Language)** manages transaction boundaries and durability using **`COMMIT`**, **`ROLLBACK`**, **`SAVEPOINT`**, and **`SET TRANSACTION`**.",
        whyItExists:
          "Applications performing multi-step DML changes need explicit controls to finalize work permanently, abort cleanly on failure, or undo only back to an intermediate checkpoint.",
        howItWorks:
          "1. **`BEGIN` / `START TRANSACTION`**: Marks start of an explicit atomic block (turning off auto-commit for the block).\n2. **`SAVEPOINT name`**: Places a named marker inside the active transaction's undo log.\n3. **`ROLLBACK TO SAVEPOINT name`**: Undoes DML only back to `name`, keeping earlier work active.\n4. **`COMMIT`**: Flushes WAL commit record to disk, releases locks, and makes changes visible.\n5. **`ROLLBACK`**: Undoes the entire transaction back to `BEGIN`.",
        keyDetails: [
          "Core TCL commands: **`COMMIT`**, **`ROLLBACK`**, **`SAVEPOINT`**, **`RELEASE SAVEPOINT`**, **`SET TRANSACTION`**.",
          "`ROLLBACK TO SAVEPOINT sp1` does **NOT** end the transaction — you must still issue `COMMIT` or full `ROLLBACK` afterward.",
          "DDL statements in MySQL/Oracle trigger an **implicit `COMMIT`**, discarding active savepoints."
        ],
        workedExample: {
          title: "Partial Undo Using `SAVEPOINT` in an Order Pipeline",
          scenario:
            "Transaction inserts an `order` row, creates `SAVEPOINT sp1`, tries inserting an optional `gift_wrap` row that fails business validation, runs `ROLLBACK TO sp1`, and executes `COMMIT`.",
          expectedOutcome:
            "The `order` row is **committed**; the `gift_wrap` insert is **rolled back** cleanly without restarting the whole transaction."
        },
        visual: {
          title: "TCL Transaction Timeline with SAVEPOINT Partial Rollback",
          caption: "ROLLBACK TO sp1 rewinds only to the marker while staying Active until final COMMIT.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. BEGIN + INSERT order(#50)",
                statusNote: "Active",
                cells: [{ label: "order(#50) buffered", highlight: "accent" }]
              },
              {
                stepTitle: "2. SAVEPOINT sp1",
                statusNote: "Marker recorded",
                cells: [
                  { label: "order(#50)", highlight: "success" },
                  { label: "Marker: sp1", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. INSERT gift_wrap -> Error!",
                statusNote: "Need partial undo",
                cells: [
                  { label: "order(#50)", highlight: "success" },
                  { label: "gift_wrap (bad)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "4. ROLLBACK TO sp1 + COMMIT",
                statusNote: "Only order(#50) saved",
                cells: [{ label: "Committed: order(#50) ONLY", highlight: "success" }]
              }
            ]
          },
          components: [
            { label: "SAVEPOINT", desc: "Records current WAL/UNDO position so partial mistakes don't waste earlier work." },
            { label: "COMMIT", desc: "Makes all surviving changes since `BEGIN` durable and releases locks." }
          ],
          walkthroughSteps: [
            "**Step 1–2**: `order(#50)` is inserted and `sp1` marks the undo log position.",
            "**Step 3**: `gift_wrap` fails; instead of aborting the whole order, we roll back to `sp1`.",
            "**Step 4**: `COMMIT` persists `order(#50)` cleanly."
          ]
        },
        examples: [
          {
            title: "Using `SAVEPOINT` and `SET TRANSACTION`",
            description: "Controlling isolation and partial rollback.",
            language: "sql",
            code: `BEGIN;
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
INSERT INTO orders (id, total) VALUES (50, 1200);
SAVEPOINT sp1;
INSERT INTO order_addons (order_id, addon) VALUES (50, 'EXPIRED_COUPON');
ROLLBACK TO SAVEPOINT sp1;
COMMIT;`,
            output: `Order 50 is committed; expired coupon addon is undone.`
          }
        ],
        complexity: {
          notes: "Creating a `SAVEPOINT` is $O(1)$; `ROLLBACK TO sp1` is $O(k)$ for $k$ operations performed after `sp1`."
        },
        prosCons: {
          advantages: [
            "Granular error recovery (`SAVEPOINT`) without losing prior multi-step work",
            "Explicit `COMMIT`/`ROLLBACK` enforces Atomicity across multi-statement operations"
          ],
          disadvantages: [
            "Forgetting `COMMIT` leaves transactions idle-in-transaction, holding locks and blocking `VACUUM`"
          ],
          useCases: [
            "Batch import error recovery, financial multi-ledger postings, stored procedures"
          ]
        },
        examPoints: [
          "**TCL commands**: `COMMIT`, `ROLLBACK`, `SAVEPOINT` (`SET TRANSACTION` sets isolation/read-only mode).",
          "After `ROLLBACK TO sp1`, any **newer** savepoint created *after* `sp1` (e.g., `sp2`) is destroyed, while `sp1` itself remains usable!"
        ],
        relatedConceptIds: ["dbms-tx-states", "dbms-tx-acid", "dbms-sql-dml"],
        quickRevision: [
          {
            id: "qr-sql-tcl-1",
            type: "Output-Based",
            question: "Given `BEGIN; INSERT A; SAVEPOINT s1; INSERT B; SAVEPOINT s2; INSERT C; ROLLBACK TO s1; COMMIT;`, which rows are committed?",
            answer: "Only **Row A**.",
            explanation: "`ROLLBACK TO s1` undoes both `INSERT B` and `INSERT C` (and destroys `s2`), leaving only `A` before `COMMIT`."
          },
          {
            id: "qr-sql-tcl-2",
            type: "Conceptual",
            question: "Does executing `ROLLBACK TO SAVEPOINT s1` terminate the active transaction?",
            answer: "**No** — the transaction remains **Active** until `COMMIT` or a full `ROLLBACK` executes.",
            explanation: "You can continue issuing DML statements after rolling back to a savepoint."
          }
        ]
      },
      {
        id: "dbms-sql-create",
        title: "CREATE Statement",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "DDL Table Lifecycle",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`CREATE`** DDL statement instantiates new database objects (`CREATE TABLE`, `CREATE DATABASE`, `CREATE INDEX`, `CREATE VIEW`), defining column names, data types, defaults, and integrity constraints.",
        whyItExists:
          "Relational tables require explicit column domains and declarative constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK`) so invalid rows are blocked at write time.",
        howItWorks:
          "1. `CREATE TABLE tbl (col TYPE CONSTRAINTS, ...)` validates types and referenced FK tables.\n2. Registers table metadata in the System Catalog and allocates empty storage structures (heap + PK B+ tree index).\n3. `CREATE TABLE new_tbl AS SELECT ...` (**CTAS**) clones structure + query output rows in one step (note: constraints/indexes are generally *not* copied by CTAS).",
        keyDetails: [
          "Inline vs table-level constraints: composite `PRIMARY KEY (a, b)` or `FOREIGN KEY (dept_id) REFERENCES dept(id)` must be written at table level or named with `CONSTRAINT name ...`.",
          "`CREATE TABLE IF NOT EXISTS` safely skips creation without error if the table already exists.",
          "Naming constraints explicitly (`CONSTRAINT fk_emp_dept`) makes future `ALTER TABLE DROP CONSTRAINT` migrations clean."
        ],
        workedExample: {
          title: "Creating an `employees` Table with Full Declarative Integrity",
          scenario:
            "Define `employees` with surrogate PK `emp_id`, non-null `name`, unique `email`, positive `salary`, and cascading FK `dept_id` referencing `departments(dept_id)`.",
          expectedOutcome:
            "Any attempt to insert negative salary, duplicate email, NULL name, or nonexistent `dept_id` is rejected immediately by the DBMS."
        },
        visual: {
          title: "Anatomy of a CREATE TABLE Schema Blueprint",
          caption: "Each column binds a data type + domain constraint, while table-level rules enforce relational links.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "cols",
                title: "Column Definitions & Inline Constraints",
                items: ["emp_id INT PRIMARY KEY", "name VARCHAR(60) NOT NULL", "email VARCHAR(120) UNIQUE", "salary INT CHECK (salary > 0)"],
                tone: "accent"
              },
              {
                id: "fk",
                title: "Referential Integrity (Foreign Key)",
                items: ["FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE SET NULL"],
                tone: "success"
              },
              {
                id: "cat",
                title: "System Catalog + Empty Heap / PK Index Created",
                tone: "neutral"
              }
            ],
            links: [
              { from: "cols", to: "fk", label: "Validate FK target" },
              { from: "fk", to: "cat", label: "Persist schema" }
            ]
          },
          components: [
            { label: "PRIMARY KEY", desc: "Implicitly enforces `NOT NULL + UNIQUE` and usually creates a B+ tree index." },
            { label: "CHECK Constraint", desc: "Rejects rows violating predicate (`salary > 0`) on `INSERT` and `UPDATE`." }
          ],
          walkthroughSteps: [
            "**Step 1**: Parser verifies data types (`INT`, `VARCHAR`) and inline constraints (`NOT NULL`, `UNIQUE`, `CHECK`).",
            "**Step 2**: DBMS verifies referenced table `departments(dept_id)` exists and has a `PRIMARY KEY` or `UNIQUE` key.",
            "**Step 3**: Table metadata and PK index are registered in the System Catalog."
          ]
        },
        examples: [
          {
            title: "CREATE TABLE with Named Constraints",
            description: "Production-grade table creation.",
            language: "sql",
            code: `CREATE TABLE IF NOT EXISTS employees (
  emp_id INT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(120) UNIQUE,
  dept_id INT,
  salary NUMERIC(10, 2) DEFAULT 30000 CHECK (salary > 0),
  CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id)
    REFERENCES departments(dept_id) ON DELETE SET NULL
);`,
            output: `Table "employees" created with PK index, unique index on email, and FK constraint.`
          }
        ],
        complexity: {
          notes: "`CREATE TABLE` is $O(1)$ metadata registration; `CREATE TABLE ... AS SELECT` is $O(N)$ for $N$ copied rows."
        },
        prosCons: {
          advantages: [
            "Guarantees structural and referential integrity across every future DML operation"
          ],
          disadvantages: [
            "Over-indexing during `CREATE` slows down bulk `INSERT` ingestion"
          ],
          useCases: [
            "Schema provisioning, materialized summary snapshots (`CTAS`), index creation"
          ]
        },
        examPoints: [
          "A `FOREIGN KEY` can only reference a **`PRIMARY KEY`** or **`UNIQUE`** column in the parent table.",
          "`CREATE TABLE B AS SELECT * FROM A` copies **data and column types**, NOT primary keys, foreign keys, or indexes!"
        ],
        relatedConceptIds: ["dbms-sql-ddl", "dbms-sql-alter", "dbms-sql-drop"],
        quickRevision: [
          {
            id: "qr-sql-create-1",
            type: "Conceptual",
            question: "What two constraints does `PRIMARY KEY` automatically combine, and how many PKs can one table have?",
            answer: "`NOT NULL` + `UNIQUE`; a table can have **at most one** `PRIMARY KEY` (though it may span multiple columns as a composite PK).",
            explanation: "A table can have many `UNIQUE` keys, but only one designated `PRIMARY KEY`."
          },
          {
            id: "qr-sql-create-2",
            type: "Technical",
            question: "Does `CREATE TABLE emp_copy AS SELECT * FROM employees;` copy `PRIMARY KEY` and `FOREIGN KEY` constraints?",
            answer: "**No** — CTAS copies column definitions and rows, not constraints or indexes.",
            explanation: "You must add constraints afterward using `ALTER TABLE`."
          }
        ]
      },
      {
        id: "dbms-sql-alter",
        title: "ALTER Statement",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "DDL Table Lifecycle",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`ALTER`** DDL statement modifies the structure of an existing database object (`ALTER TABLE`)—adding, dropping, renaming, or changing column types and constraints—without destroying existing rows.",
        whyItExists:
          "Software schemas evolve continuously; dropping and recreating a populated production table to add a column or constraint would cause data loss or huge downtime.",
        howItWorks:
          "1. `ALTER TABLE tbl ADD COLUMN ...`: Appends a new column (fast metadata-only in modern engines when `DEFAULT` is constant or `NULL`).\n2. `ALTER TABLE tbl DROP COLUMN ...`: Marks column invisible/removed (and drops dependent constraints with `CASCADE`).\n3. `ALTER TABLE tbl ALTER/MODIFY COLUMN ...`: Changes data type or `NULL`/`DEFAULT` rules (validating existing rows).\n4. `ALTER TABLE tbl ADD/DROP CONSTRAINT ...`: Attaches or removes `PK`, `FK`, `UNIQUE`, or `CHECK` rules.",
        keyDetails: [
          "Adding a `NOT NULL` column to a **non-empty** table requires a **`DEFAULT`** value (otherwise existing rows would violate `NOT NULL`!).",
          "Adding a `CHECK` or `FK` constraint validates **every existing row** in the table before succeeding.",
          "Syntax varies slightly by dialect: PostgreSQL uses `ALTER COLUMN col TYPE ...`; MySQL uses `MODIFY COLUMN col ...`."
        ],
        workedExample: {
          title: "Safely Evolving `employees` Without Downtime or Data Loss",
          scenario:
            "Table `employees` already has 3 rows. Add non-null `is_active BOOLEAN`, widen `name` to `VARCHAR(100)`, and add `CHECK (salary >= 15000)`.",
          expectedOutcome:
            "`ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE` succeeds by backfilling existing rows with `TRUE`; `CHECK` verifies all 3 rows have `salary >= 15000` before activating."
        },
        visual: {
          title: "ALTER TABLE Structural Evolution on Existing Rows",
          caption: "Schema evolves in place while preserving existing primary keys and tuples.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before ALTER TABLE (3 existing rows)",
            beforeHeaders: ["emp_id", "name", "salary"],
            beforeRows: [
              ["1", "Rahul", "50000"],
              ["2", "Amit", "60000"],
              ["3", "Priya", "70000"]
            ],
            afterTitle: "After ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE",
            afterTables: [
              {
                name: "employees (Schema Extended)",
                headers: ["emp_id", "name", "salary", "is_active"],
                rows: [
                  ["1", "Rahul", "50000", "TRUE"],
                  ["2", "Amit", "60000", "TRUE"],
                  ["3", "Priya", "70000", "TRUE"]
                ]
              }
            ]
          },
          components: [
            { label: "DEFAULT Backfill", desc: "Required whenever adding a `NOT NULL` column to a populated table." },
            { label: "Preserved Tuples", desc: "Existing rows stay intact with `emp_id` 1, 2, 3 unchanged." }
          ],
          walkthroughSteps: [
            "**Step 1**: `employees` starts with 3 columns and 3 populated rows.",
            "**Step 2**: `ALTER TABLE employees ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE` extends the schema.",
            "**Step 3**: All existing rows receive `TRUE`, satisfying `NOT NULL` without losing data."
          ]
        },
        examples: [
          {
            title: "Common `ALTER TABLE` Operations (ANSI / PostgreSQL)",
            description: "Adding columns, constraints, and renaming.",
            language: "sql",
            code: `ALTER TABLE employees ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE employees ADD CONSTRAINT chk_min_sal CHECK (salary >= 15000);
ALTER TABLE employees RENAME COLUMN name TO full_name;
ALTER TABLE employees DROP CONSTRAINT chk_min_sal;`,
            output: `Schema updated cleanly in place.`
          }
        ],
        complexity: {
          notes: "Metadata-only `ADD COLUMN` with constant default is $O(1)$ in PostgreSQL 11+ / MySQL 8+; shrinking types or validating constraints scans $O(N)$ rows."
        },
        prosCons: {
          advantages: [
            "Evolves live tables cleanly without recreating tables or re-importing rows"
          ],
          disadvantages: [
            "Rewriting large tables (e.g., changing `INT` to `BIGINT` in older engines) acquires exclusive locks"
          ],
          useCases: [
            "Zero-downtime schema migrations, adding indexes/constraints, renaming columns"
          ]
        },
        examPoints: [
          "`ALTER` modifies **schema structure** (DDL); `UPDATE` modifies **row values** (DML) — classic beginner mix-up!",
          "In a populated table, `ALTER TABLE t ADD c INT NOT NULL;` **fails** unless you supply a `DEFAULT` (or add nullable, backfill with `UPDATE`, then set `NOT NULL`)."
        ],
        relatedConceptIds: ["dbms-sql-ddl", "dbms-sql-create", "dbms-sql-update"],
        quickRevision: [
          {
            id: "qr-sql-alter-1",
            type: "Comparison",
            question: "Why do beginners sometimes confuse `ALTER` and `UPDATE`?",
            answer: "`ALTER` is **DDL** that changes table **columns/constraints**; `UPDATE` is **DML** that changes **data values inside rows**.",
            explanation: "Remember: `ALTER` alters the blueprint; `UPDATE` updates the records."
          },
          {
            id: "qr-sql-alter-2",
            type: "Scenario",
            question: "What happens if you run `ALTER TABLE emp ADD phone VARCHAR(15) NOT NULL;` on a table containing 1,000 rows?",
            answer: "It **fails with an error** because the 1,000 existing rows would default to `NULL`, violating `NOT NULL`.",
            explanation: "Adding a `DEFAULT` clause (e.g., `DEFAULT 'N/A'`) fixes it."
          }
        ]
      },
      {
        id: "dbms-sql-drop",
        title: "DROP Statement",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "DDL Table Lifecycle",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`DROP`** DDL statement permanently destroys an entire database object (`DROP TABLE`, `DROP DATABASE`, `DROP INDEX`, `DROP VIEW`), removing **both its data and its schema definition** from the System Catalog.",
        whyItExists:
          "Decommissioned tables, obsolete indexes, and temporary staging structures must be completely removed to reclaim disk space and clean up schema metadata.",
        howItWorks:
          "1. `DROP TABLE [IF EXISTS] tbl [RESTRICT | CASCADE];` acquires an exclusive metadata lock.\n2. If other tables hold `FOREIGN KEY` references or views depend on `tbl`, `RESTRICT` (default) aborts the drop, whereas `CASCADE` drops dependent views/FK constraints too.\n3. Deletes catalog entries, all indexes, triggers, and frees all data extents on disk.",
        keyDetails: [
          "`DROP TABLE` removes **schema + rows + indexes + triggers + grants** completely — afterward, `SELECT * FROM tbl` throws `relation does not exist`.",
          "**`CASCADE`** drops dependent views/constraints automatically; **`RESTRICT`** (default) blocks the drop if dependencies exist.",
          "In MySQL/Oracle, `DROP` issues an implicit commit and **cannot be rolled back**."
        ],
        workedExample: {
          title: "`DROP TABLE departments` Failing Under Foreign Key `RESTRICT` vs `CASCADE`",
          scenario:
            "`employees.dept_id` has a `FOREIGN KEY` referencing `departments(dept_id)`. Run `DROP TABLE departments;`.",
          expectedOutcome:
            "Default `RESTRICT` **blocks** the drop to protect referential integrity. Adding `CASCADE` removes the `fk_emp_dept` constraint on `employees` and drops `departments` (it does *not* drop the `employees` table itself!)."
        },
        visual: {
          title: "DROP vs TRUNCATE vs DELETE Destructive Scope",
          caption: "DROP is the only command that erases the table schema from the Data Dictionary.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "del",
                title: "DELETE (DML)",
                items: ["Rows: Filtered (WHERE)", "Schema: Kept", "Rollback: Yes"],
                tone: "success"
              },
              {
                id: "trn",
                title: "TRUNCATE (DDL)",
                items: ["Rows: ALL wiped", "Schema: Kept", "Storage: Pages freed"],
                tone: "warn"
              },
              {
                id: "drp",
                title: "DROP (DDL)",
                items: ["Rows: ALL wiped", "Schema: DELETED!", "Indexes/FKs: Deleted"],
                tone: "error"
              }
            ],
            links: [
              { from: "del", to: "trn", label: "Faster, no WHERE" },
              { from: "trn", to: "drp", label: "Also removes schema" }
            ]
          },
          components: [
            { label: "Schema Erasure", desc: "After `DROP TABLE`, you must run `CREATE TABLE` again before inserting rows." },
            { label: "CASCADE Trap", desc: "`DROP TABLE parent CASCADE` removes child FK constraints/views, not child rows." }
          ],
          walkthroughSteps: [
            "**Step 1 (`DELETE`)**: Removes selected rows while preserving schema and logging undo.",
            "**Step 2 (`TRUNCATE`)**: Wipes all rows fast while keeping the empty table ready for new inserts.",
            "**Step 3 (`DROP`)**: Erases rows, indexes, privileges, and the table definition itself."
          ]
        },
        examples: [
          {
            title: "Safe Idempotent Drop & Dependency Handling",
            description: "Guarding migration scripts with `IF EXISTS`.",
            language: "sql",
            code: `DROP TABLE IF EXISTS temp_staging;
DROP TABLE IF EXISTS departments CASCADE; -- Drops dependent FK constraints/views`,
            output: `Objects cleanly removed; IF EXISTS prevents errors if already absent.`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ metadata removal + extent unlinking (background file unlink)",
          notes: "Much faster than `DELETE FROM tbl` for clearing billion-row tables."
        },
        prosCons: {
          advantages: [
            "Instantaneously reclaims disk space and cleans obsolete catalog metadata"
          ],
          disadvantages: [
            "Irreversible in most DBMSs without restoring from backups"
          ],
          useCases: [
            "Cleaning up staging tables, tearing down test schemas, retiring legacy tables"
          ]
        },
        examPoints: [
          "Triple comparison favorite (`DELETE` vs `TRUNCATE` vs `DROP`): only **`DROP`** removes the table definition itself.",
          "Does `DROP TABLE parent CASCADE` delete rows from the `child` table? **No** — it drops the `FOREIGN KEY` constraint (and dependent views), keeping `child` intact!"
        ],
        relatedConceptIds: ["dbms-sql-truncate", "dbms-sql-delete", "dbms-sql-ddl"],
        quickRevision: [
          {
            id: "qr-sql-drop-1",
            type: "Comparison",
            question: "After `TRUNCATE TABLE t;` vs `DROP TABLE t;`, what happens if you run `INSERT INTO t VALUES (1);`?",
            answer: "After `TRUNCATE`, `INSERT` **succeeds** (empty schema still exists); after `DROP`, `INSERT` **fails** (`table does not exist`).",
            explanation: "`TRUNCATE` empties data pages; `DROP` deletes the entire table object."
          },
          {
            id: "qr-sql-drop-2",
            type: "Technical",
            question: "What does `DROP TABLE departments CASCADE` actually cascade onto?",
            answer: "Dependent **constraints (like Foreign Keys) and Views** referencing `departments` — **not** the rows of child tables.",
            explanation: "Only `DELETE` with `ON DELETE CASCADE` deletes child rows."
          }
        ]
      },
      {
        id: "dbms-sql-truncate",
        title: "TRUNCATE Statement",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "DDL Table Lifecycle",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`TRUNCATE TABLE`** DDL statement instantaneously removes **all rows** from a table by deallocating its data pages and resetting auto-increment/identity counters, while **preserving the table structure, columns, constraints, and indexes**.",
        whyItExists:
          "Deleting millions of rows with `DELETE FROM big_table` writes millions of UNDO/REDO log records and leaves fragmented pages; `TRUNCATE` resets a table in milliseconds.",
        howItWorks:
          "1. Acquires an exclusive table lock (requiring zero active FK references unless truncated together).\n2. Deallocates or unlinks the table's data pages/extents in one metadata operation instead of scanning row-by-row.\n3. Resets `AUTO_INCREMENT` / `IDENTITY` counters (`RESTART IDENTITY` in PostgreSQL) and leaves empty indexes.",
        keyDetails: [
          "`TRUNCATE` does **NOT** accept a `WHERE` clause — it always empties the entire table.",
          "Classified as **DDL** because it modifies storage allocation metadata rather than logging individual row deletions.",
          "`TRUNCATE` does **not** fire row-level `ON DELETE` triggers, and is blocked if another table has a `FOREIGN KEY` pointing to it (unless `TRUNCATE parent, child` / `CASCADE` is specified)."
        ],
        workedExample: {
          title: "Resetting a 10M-Row Staging Table Before Daily ETL Load",
          scenario:
            "Compare `DELETE FROM staging_events;` vs `TRUNCATE TABLE staging_events;` on a 10M-row table with `AUTO_INCREMENT` ID at `10,000,001`.",
          expectedOutcome:
            "`DELETE` takes tens of seconds, bloats WAL/UNDO logs, and next insert gets ID `10,000,001`. `TRUNCATE` finishes in milliseconds, reclaims disk extents, and resets ID back to `1`."
        },
        visual: {
          title: "TRUNCATE Page Deallocation vs Row-by-Row DELETE",
          caption: "TRUNCATE drops page pointers in O(1) while keeping table schema and indexes intact.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Before TRUNCATE",
                statusNote: "10M rows, ID seq = 10,000,001",
                cells: [
                  { label: "Schema + Indexes", highlight: "accent" },
                  { label: "Page 1..N (10M rows)", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Execute TRUNCATE TABLE",
                statusNote: "Metadata extent unlink (No row scan)",
                cells: [
                  { label: "Schema + Indexes Kept", highlight: "success" },
                  { label: "Pages Unlinked + Freed", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3. After TRUNCATE",
                statusNote: "0 rows, ID seq reset to 1",
                cells: [
                  { label: "0 Rows", highlight: "success" },
                  { label: "Next ID = 1", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "No `WHERE` Support", desc: "Cannot delete selective rows; all-or-nothing extent reset." },
            { label: "Identity Reset", desc: "Automatically resets auto-increment counters (configurable in PostgreSQL via `CONTINUE/RESTART IDENTITY`)." }
          ],
          walkthroughSteps: [
            "**Step 1**: Table holds millions of rows across allocated data pages.",
            "**Step 2**: `TRUNCATE` bypasses per-row scanning/logging and frees the data pages directly.",
            "**Step 3**: Schema remains ready for `INSERT`, starting fresh from ID `1`."
          ]
        },
        examples: [
          {
            title: "TRUNCATE with Identity & Cascade Options",
            description: "Standard vs PostgreSQL multi-table truncate.",
            language: "sql",
            code: `TRUNCATE TABLE staging_events;
-- PostgreSQL: also reset serial counter & dependent FK tables cleanly
TRUNCATE TABLE orders, order_items RESTART IDENTITY;`,
            output: `All rows cleared instantaneously; next inserted order starts at id = 1.`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ metadata deallocation (independent of row count)",
          notes: "Space is immediately reclaimed by the OS/tablespace without needing `VACUUM FULL` or `OPTIMIZE TABLE`."
        },
        prosCons: {
          advantages: [
            "Orders of magnitude faster than `DELETE` on large tables",
            "Immediately reclaims disk space and resets auto-increment sequences"
          ],
          disadvantages: [
            "Cannot filter with `WHERE`",
            "Bypasses `ON DELETE` row triggers and cannot roll back in MySQL/Oracle"
          ],
          useCases: [
            "Clearing ETL staging tables, resetting test suites between integration runs"
          ]
        },
        comparisonTable: {
          title: "DELETE vs TRUNCATE vs DROP",
          headers: ["Feature", "DELETE", "TRUNCATE", "DROP"],
          rows: [
            ["Sublanguage", "DML", "DDL", "DDL"],
            ["WHERE Clause?", "Yes", "No", "No"],
            ["Keeps Table Schema?", "Yes", "Yes", "No (Destroyed)"],
            ["Resets AUTO_INCREMENT?", "No", "Yes", "N/A"],
            ["Fires DELETE Triggers?", "Yes", "No", "No"],
            ["Rollback (MySQL/Oracle)?", "Yes", "No (Auto-commits)", "No (Auto-commits)"]
          ]
        },
        examPoints: [
          "The `DELETE` vs `TRUNCATE` vs `DROP` table above is one of the top 5 most repeated SQL interview/exam questions.",
          "Remember: **PostgreSQL** uniquely allows `TRUNCATE` inside `BEGIN ... ROLLBACK` because its DDL is transactional; MySQL/Oracle do not."
        ],
        relatedConceptIds: ["dbms-sql-delete", "dbms-sql-drop", "dbms-sql-ddl"],
        quickRevision: [
          {
            id: "qr-sql-trunc-1",
            type: "Comparison",
            question: "If a table has `AUTO_INCREMENT = 500`, what will the next inserted row's ID be after `DELETE FROM t;` vs `TRUNCATE TABLE t;`?",
            answer: "After `DELETE`: **`501`**. After `TRUNCATE`: **`1`**.",
            explanation: "`DELETE` removes rows without resetting sequence metadata; `TRUNCATE` resets the counter."
          },
          {
            id: "qr-sql-trunc-2",
            type: "Technical",
            question: "Why is `TRUNCATE` disallowed on a parent table referenced by an active `FOREIGN KEY` in a child table?",
            answer: "Because `TRUNCATE` does not scan individual rows or check/fire `ON DELETE` rules, so it cannot verify whether child rows reference parent keys.",
            explanation: "Either truncate both tables together (in PostgreSQL) or use `DELETE`."
          }
        ]
      },
      {
        id: "dbms-sql-insert",
        title: "INSERT Statement",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "DML Row Operations",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`INSERT INTO`** DML statement appends one or more new rows into an existing table either from explicit value tuples (`VALUES`) or from the result of a `SELECT` query (`INSERT INTO ... SELECT`).",
        whyItExists:
          "Populating relational tables safely requires atomically inserting tuples while validating column types, `DEFAULT` values, `NOT NULL`, `UNIQUE`, and `FOREIGN KEY` constraints.",
        howItWorks:
          "1. **Explicit Column List (`INSERT INTO t (c1, c2) VALUES (...)`)**: Maps provided expressions by name; omitted columns receive their `DEFAULT` (or `NULL`).\n2. **Multi-Row Batch**: `VALUES (...), (...), (...)` inserts multiple rows in a single network round-trip and WAL batch.\n3. **`INSERT INTO dst SELECT ...`**: Bulk-loads rows dynamically computed from another table.\n4. **Upsert (`ON CONFLICT` / `ON DUPLICATE KEY UPDATE`)**: Atomically updates if a unique key already exists.",
        keyDetails: [
          "Always specify column names explicitly (`INSERT INTO emp (id, name) ...`) so future `ALTER TABLE ADD COLUMN` migrations do not break positional inserts!",
          "Omitting a `NOT NULL` column that has no `DEFAULT` causes `INSERT` to fail.",
          "Single multi-row `INSERT` is dramatically faster than $N$ separate single-row auto-committed `INSERT` statements."
        ],
        workedExample: {
          title: "Partial-Column Insert Using `DEFAULT` and Multi-Row Values",
          scenario:
            "Table `employees(emp_id PK, name NOT NULL, dept_id, salary DEFAULT 30000)` receives `INSERT INTO employees (emp_id, name, dept_id) VALUES (4, 'Neha', 101), (5, 'Kabir', NULL);`.",
          expectedOutcome:
            "Both rows insert cleanly: `Neha` gets default `salary = 30000`, and `Kabir` gets `dept_id = NULL` and `salary = 30000`."
        },
        visual: {
          title: "INSERT INTO Mapping: Explicit Columns + Default Fallback",
          caption: "Omitted columns automatically populate with DEFAULT values or NULL before constraint check.",
          spec: {
            kind: "table-transform",
            beforeTitle: "INSERT INTO employees (emp_id, name, dept_id) VALUES (4,'Neha',101), (5,'Kabir',NULL)",
            beforeHeaders: ["Input Column", "Row 4 Value", "Row 5 Value"],
            beforeRows: [
              ["emp_id", "4", "5"],
              ["name", "'Neha'", "'Kabir'"],
              ["dept_id", "101", "NULL"],
              ["salary (Omitted)", "-> DEFAULT 30000", "-> DEFAULT 30000"]
            ],
            afterTitle: "Persisted Table Rows After Constraint Check",
            afterTables: [
              {
                name: "employees",
                headers: ["emp_id", "name", "dept_id", "salary"],
                rows: [
                  ["4", "Neha", "101", "30000"],
                  ["5", "Kabir", "NULL", "30000"]
                ]
              }
            ]
          },
          components: [
            { label: "Column Mapping", desc: "Binding values by name protects queries from column-order schema changes." },
            { label: "Constraint Gate", desc: "PK uniqueness, FK existence (`101` in `departments`), and `CHECK` run before commit." }
          ],
          walkthroughSteps: [
            "**Step 1**: Provided values bind to `emp_id`, `name`, and `dept_id`.",
            "**Step 2**: Omitted `salary` resolves to column `DEFAULT 30000`.",
            "**Step 3**: PK, NOT NULL, and FK checks pass -> both tuples append to table and B+ tree indexes."
          ]
        },
        examples: [
          {
            title: "Bulk `INSERT INTO ... SELECT` and Upsert",
            description: "Copying archived rows and handling duplicate keys atomically.",
            language: "sql",
            code: `INSERT INTO emp_archive (emp_id, name)
SELECT emp_id, name FROM employees WHERE dept_id = 104;

-- PostgreSQL Upsert
INSERT INTO employees (emp_id, name, salary)
VALUES (1, 'Rahul', 55000)
ON CONFLICT (emp_id) DO UPDATE SET salary = EXCLUDED.salary;`,
            output: `Inserts new rows or updates Rahul's salary to 55000 without race conditions.`
          }
        ],
        complexity: {
          timeAverage: "$O(k \\log N)$ to insert 1 row across $k$ B+ tree indexes",
          notes: "Batching 1,000 rows in one `INSERT` amortizes transaction commit and network latency."
        },
        prosCons: {
          advantages: [
            "Validates all constraints atomically per statement",
            "Multi-row `VALUES` and `INSERT ... SELECT` support high-throughput ingestion"
          ],
          disadvantages: [
            "Positional inserts without column lists silently break when schema columns reorder or expand"
          ],
          useCases: [
            "User signup, order creation, ETL table population, atomic `ON CONFLICT` upserts"
          ]
        },
        examPoints: [
          "Omitting column names (`INSERT INTO t VALUES (...)`) requires supplying values for **every column in exact schema order**.",
          "A `FOREIGN KEY` column accepts `NULL` during `INSERT` unless `NOT NULL` is also declared on that column!"
        ],
        relatedConceptIds: ["dbms-sql-dml", "dbms-sql-update", "dbms-sql-create"],
        quickRevision: [
          {
            id: "qr-sql-ins-1",
            type: "Output-Based",
            question: "Table `emp(id PK, name NOT NULL, dept_id FK)`. Will `INSERT INTO emp (id, name, dept_id) VALUES (9, 'Tara', NULL);` succeed?",
            answer: "**Yes** (assuming `dept_id` has no `NOT NULL` constraint).",
            explanation: "Foreign Keys enforce that *non-null* values exist in the parent table; `NULL` is allowed unless `NOT NULL` is added."
          },
          {
            id: "qr-sql-ins-2",
            type: "Technical",
            question: "Why is `INSERT INTO t (c1, c2) VALUES ...` safer than `INSERT INTO t VALUES ...` in production code?",
            answer: "Because explicit column lists remain immune when new nullable/defaulted columns are added via `ALTER TABLE`.",
            explanation: "Positional inserts fail immediately with a column-count mismatch after schema changes."
          }
        ]
      },
      {
        id: "dbms-sql-update",
        title: "UPDATE Statement",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "DML Row Operations",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`UPDATE`** DML statement modifies one or more column values in existing rows matching an optional **`WHERE`** predicate (`UPDATE tbl SET col = expr WHERE cond`).",
        whyItExists:
          "Business entities change state over time—raises, shipping statuses, password hashes, inventory counts—requiring targeted in-place (or MVCC versioned) modifications.",
        howItWorks:
          "1. Evaluates the `WHERE` predicate to locate target rows (acquiring `X`-locks on matched rows).\n2. Computes **all** `SET` right-hand-side expressions using the **pre-update values** of the row simultaneously!\n3. Writes new values (or appends new MVCC row versions), updates affected indexes, and checks `CHECK`/`FK`/`UNIQUE` constraints.\n4. **Safety Trap**: Omitting `WHERE` updates **EVERY row in the table**!",
        keyDetails: [
          "In standard SQL, `SET a = b, b = a` evaluates **both** right-hand sides from the *old* row simultaneously — cleanly swapping `a` and `b` without a temp variable (note: MySQL historically evaluates left-to-right!).",
          "Always test a complex `UPDATE ... WHERE` by running `SELECT * ... WHERE` first, or wrap inside `BEGIN ... ROLLBACK`.",
          "Updating a `PRIMARY KEY` referenced by a child `FOREIGN KEY` is blocked unless `ON UPDATE CASCADE` is defined."
        ],
        workedExample: {
          title: "Department-Scoped 10% Raise Without Touching Other Departments",
          scenario:
            "Give a 10% raise (`salary = salary * 1.10`) ONLY to employees in `dept_id = 101` (`Rahul: 50000`, `Amit(102): 60000`, `Priya(101): 70000`).",
          expectedOutcome:
            "`Rahul` becomes `55000`, `Priya` becomes `77000`, and `Amit (102)` remains untouched at `60000`."
        },
        visual: {
          title: "UPDATE with WHERE Filter vs Unfiltered Table Wipe Trap",
          caption: "WHERE scopes the X-locks and SET assignments strictly to matching rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before UPDATE employees SET salary = salary * 1.10 WHERE dept_id = 101",
            beforeHeaders: ["emp_id", "name", "dept_id", "salary"],
            beforeRows: [
              ["1", "Rahul", "101 (Match)", "50000"],
              ["2", "Amit", "102 (Skip)", "60000"],
              ["3", "Priya", "101 (Match)", "70000"]
            ],
            afterTitle: "After UPDATE (2 rows modified, 1 untouched)",
            afterTables: [
              {
                name: "employees",
                headers: ["emp_id", "name", "dept_id", "salary"],
                rows: [
                  ["1", "Rahul", "101", "55000"],
                  ["2", "Amit", "102", "60000"],
                  ["3", "Priya", "101", "77000"]
                ]
              }
            ]
          },
          components: [
            { label: "WHERE Predicate", desc: "Restricts mutation exclusively to `dept_id = 101`; omitting it hits all 3 rows!" },
            { label: "Atomic Evaluation", desc: "Standard SQL computes RHS expressions before mutating any column in the row." }
          ],
          walkthroughSteps: [
            "**Step 1**: Scan/index-seek rows matching `dept_id = 101` (`Rahul` and `Priya`).",
            "**Step 2**: Acquire row `X`-locks and compute `salary * 1.10` (`55000` and `77000`).",
            "**Step 3**: `Amit (102)` never matches `WHERE`, so his salary stays `60000`."
          ]
        },
        examples: [
          {
            title: "Conditional Update with CASE & Subquery",
            description: "Updating rows using dynamic lookup or conditional logic.",
            language: "sql",
            code: `UPDATE employees
SET salary = CASE
  WHEN dept_id = 101 THEN salary * 1.10
  ELSE salary * 1.05
END
WHERE emp_id IN (1, 2, 3);`,
            output: `UPDATE 3 (101 staff get +10%, others get +5%).`
          }
        ],
        complexity: {
          timeAverage: "$O(\\log N)$ to locate indexed rows + $O(m)$ to mutate $m$ matched rows",
          notes: "Under MVCC (PostgreSQL), every `UPDATE` physically writes a new row version (`DEAD` old tuple cleaned by `VACUUM`)."
        },
        prosCons: {
          advantages: [
            "Selective, transactional row mutations with atomic constraint checks"
          ],
          disadvantages: [
            "Missing `WHERE` silently overwrites the entire table!"
          ],
          useCases: [
            "Status transitions, price revisions, password resets, counters"
          ]
        },
        examPoints: [
          "In ANSI SQL & PostgreSQL, `UPDATE t SET a = b, b = a;` **swaps `a` and `b`** cleanly because all RHS expressions read pre-update values!",
          "`UPDATE` without `WHERE` modifies **all rows** in the table."
        ],
        relatedConceptIds: ["dbms-sql-dml", "dbms-sql-delete", "dbms-sql-where"],
        quickRevision: [
          {
            id: "qr-sql-upd-1",
            type: "Output-Based",
            question: "A row has `x = 10, y = 20`. In ANSI SQL/PostgreSQL, what are `x` and `y` after `UPDATE t SET x = y, y = x;`?",
            answer: "`x = 20, y = 10` (they swap!).",
            explanation: "Standard SQL evaluates every right-hand expression against the pre-update row snapshot before assigning."
          },
          {
            id: "qr-sql-upd-2",
            type: "Scenario",
            question: "What happens if you run `UPDATE employees SET salary = 0;` forgetting the `WHERE` clause?",
            answer: "**Every single row** in `employees` gets `salary = 0` (unless blocked by a `CHECK` constraint or rolled back).",
            explanation: "Always verify with `SELECT` or wrap inside an explicit `BEGIN ... ROLLBACK/COMMIT` transaction."
          }
        ]
      },
      {
        id: "dbms-sql-delete",
        title: "DELETE Statement",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "DML Row Operations",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`DELETE FROM`** DML statement removes zero or more rows matching an optional **`WHERE`** condition (`DELETE FROM tbl WHERE cond`), logging every deleted tuple so the operation is transactional and trigger-aware.",
        whyItExists:
          "Applications need selective, reversible row removal that respects foreign keys (`RESTRICT`, `CASCADE`, `SET NULL`) and fires audit triggers.",
        howItWorks:
          "1. Identifies matching rows via `WHERE` (if omitted, matches **all** rows!).\n2. Checks referential integrity on child tables (`ON DELETE RESTRICT` aborts; `CASCADE` deletes children; `SET NULL` nulls child FKs).\n3. Fires `BEFORE/AFTER DELETE` triggers and writes old row images to the UNDO log.\n4. Marks rows deleted (retaining table schema and `AUTO_INCREMENT` counter).",
        keyDetails: [
          "`DELETE` is **DML**: supports `WHERE`, fires triggers, logs every row, and can be rolled back via `ROLLBACK`.",
          "Deleting a parent row referenced by a child `FOREIGN KEY` fails by default (`RESTRICT`/`NO ACTION`) unless `ON DELETE CASCADE` or `SET NULL` was declared.",
          "`DELETE FROM tbl;` (without `WHERE`) empties the table slowly row-by-row, unlike DDL `TRUNCATE`."
        ],
        workedExample: {
          title: "Deleting an Employee vs Parent Department FK Behavior",
          scenario:
            "`departments(101: IT)` has child `employees(1: Rahul, dept_id=101)` with `ON DELETE SET NULL`. Execute `DELETE FROM departments WHERE dept_id = 101;`.",
          expectedOutcome:
            "Row `(101, IT)` is deleted from `departments`, and `Rahul.dept_id` automatically updates to `NULL` to preserve referential integrity."
        },
        visual: {
          title: "DELETE Execution with ON DELETE SET NULL Referential Action",
          caption: "Deleting a referenced parent row triggers the declared Foreign Key action on child rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before DELETE FROM departments WHERE dept_id = 101",
            beforeHeaders: ["emp_id", "name", "dept_id (FK -> departments)"],
            beforeRows: [
              ["1", "Rahul", "101 (Ref being deleted!)"],
              ["2", "Amit", "102"]
            ],
            afterTitle: "After DELETE (ON DELETE SET NULL)",
            afterTables: [
              {
                name: "departments (101 removed)",
                headers: ["dept_id", "dept_name"],
                rows: [["102", "HR"]]
              },
              {
                name: "employees (Rahul's FK nulled)",
                headers: ["emp_id", "name", "dept_id"],
                rows: [
                  ["1", "Rahul", "NULL"],
                  ["2", "Amit", "102"]
                ]
              }
            ]
          },
          components: [
            { label: "Referential Guard", desc: "Prevents orphan `dept_id = 101` pointers inside `employees`." },
            { label: "UNDO Logging", desc: "Both the parent delete and child `SET NULL` update are logged atomically." }
          ],
          walkthroughSteps: [
            "**Step 1**: Locate `dept_id = 101` in `departments`.",
            "**Step 2**: Check child references in `employees`: `Rahul` points to `101`.",
            "**Step 3**: `ON DELETE SET NULL` nulls `Rahul.dept_id` and removes `101` cleanly."
          ]
        },
        examples: [
          {
            title: "Targeted Delete vs Join/Subquery Delete",
            description: "Removing inactive records safely.",
            language: "sql",
            code: `DELETE FROM employees
WHERE emp_id = 3;

-- Delete employees whose department no longer exists in active_depts
DELETE FROM employees
WHERE dept_id NOT IN (SELECT dept_id FROM active_depts WHERE dept_id IS NOT NULL);`,
            output: `Deletes matched rows cleanly while preserving schema and sequences.`
          }
        ],
        complexity: {
          timeAverage: "$O(\\log N)$ lookup + $O(m \\cdot k \\log N)$ to remove $m$ rows across $k$ indexes",
          notes: "Prefer soft-deletes (`deleted_at TIMESTAMP`) or `TRUNCATE` (for full wipes) on massive tables."
        },
        prosCons: {
          advantages: [
            "Selective (`WHERE`), trigger-aware, FK-safe, and fully rollbackable"
          ],
          disadvantages: [
            "Slow on millions of rows due to row-by-row WAL/UNDO logging and index maintenance"
          ],
          useCases: [
            "Canceling individual orders, GDPR user deletion, pruning expired sessions"
          ]
        },
        examPoints: [
          "The 4 Foreign Key `ON DELETE` actions: **`RESTRICT` / `NO ACTION`** (block), **`CASCADE`** (delete children), **`SET NULL`** (null FK), **`SET DEFAULT`**.",
          "Watch out for `NOT IN (subquery)` with `DELETE` when the subquery returns any `NULL` — `NOT IN` evaluates to `UNKNOWN` and deletes **0 rows**!"
        ],
        relatedConceptIds: ["dbms-sql-truncate", "dbms-sql-drop", "dbms-sql-null-handling"],
        quickRevision: [
          {
            id: "qr-sql-del-1",
            type: "Scenario",
            question: "What happens if `orders.user_id` references `users.id` with default `ON DELETE RESTRICT` and you run `DELETE FROM users WHERE id = 5;` while user 5 has 3 orders?",
            answer: "The `DELETE` **fails with a Foreign Key constraint violation**.",
            explanation: "Default `RESTRICT`/`NO ACTION` forbids leaving orphaned child rows."
          },
          {
            id: "qr-sql-del-2",
            type: "Comparison",
            question: "Why does `DELETE FROM logs;` leave table disk size nearly unchanged until `VACUUM`/`OPTIMIZE`, whereas `TRUNCATE TABLE logs;` shrinks disk usage immediately?",
            answer: "`DELETE` marks tuples dead inside existing heap pages (logged row-by-row); `TRUNCATE` immediately deallocates the underlying data pages.",
            explanation: "Dead tuples stay inside allocated pages for future reuse until space reclamation runs."
          }
        ]
      },
      {
        id: "dbms-sql-select",
        title: "SELECT Clause & Projections",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Query Clauses",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`SELECT`** clause specifies the **projection**—which columns, computed expressions, literals, or aliases appear in the output relation—mapping directly to the Relational Algebra projection operator ($\\pi$), except SQL preserves duplicates by default.",
        whyItExists:
          "Applications rarely want every raw column of a wide table; projecting only needed columns reduces network payload, enables **covering index scans**, and computes derived metrics on the fly.",
        howItWorks:
          "1. Runs **after** `FROM`, `WHERE`, `GROUP BY`, and `HAVING`.\n2. Evaluates each expression in the select list (`col`, `salary * 12 AS annual`, `UPPER(name)`).\n3. `SELECT *` projects all columns in schema order; explicit column lists project only named columns.\n4. Unless `DISTINCT` is specified, duplicate projected tuples are **kept** (SQL bag semantics).",
        keyDetails: [
          "Relational Algebra $\\pi_{A}(R)$ returns a **set** (no duplicates), whereas SQL `SELECT A FROM R` returns a **multiset/bag** (duplicates kept).",
          "`SELECT *` hurts performance in production because it prevents **Index-Only (Covering Index) Scans** and breaks fragile positional code if columns change.",
          "Computed column aliases (`AS total`) are optional in syntax (`AS` can be omitted, though explicit `AS` improves readability)."
        ],
        workedExample: {
          title: "Bag Semantics & Derived Column Projection",
          scenario:
            "Table `employees` has `(1, Rahul, 101, 50000)`, `(2, Amit, 102, 60000)`, `(3, Priya, 101, 70000)`. Run `SELECT dept_id, salary / 1000 AS sal_k FROM employees;`.",
          expectedOutcome:
            "Outputs 3 rows: `(101, 50)`, `(102, 60)`, `(101, 70)`. Even if projecting `SELECT dept_id FROM employees;`, SQL returns `101, 102, 101` (3 rows, duplicate `101` preserved!)."
        },
        visual: {
          title: "SELECT Projection: Narrowing & Transforming Columns",
          caption: "SELECT drops unprojected columns and computes derived aliases while keeping row multiplicity.",
          spec: {
            kind: "table-transform",
            beforeTitle: "employees (All 4 Columns)",
            beforeHeaders: ["emp_id", "name", "dept_id", "salary"],
            beforeRows: [
              ["1", "Rahul", "101", "50000"],
              ["2", "Amit", "102", "60000"],
              ["3", "Priya", "101", "70000"]
            ],
            afterTitle: "SELECT name, dept_id, salary/1000 AS sal_k",
            afterTables: [
              {
                name: "Projected Output (3 rows, 3 cols)",
                headers: ["name", "dept_id", "sal_k"],
                rows: [
                  ["Rahul", "101", "50"],
                  ["Amit", "102", "60"],
                  ["Priya", "101", "70"]
                ]
              }
            ]
          },
          components: [
            { label: "Column Pruning", desc: "`emp_id` is omitted; if `(name, dept_id, salary)` live in an index, DB skips heap pages!" },
            { label: "Computed Alias", desc: "`salary / 1000 AS sal_k` formats output without changing stored table data." }
          ],
          walkthroughSteps: [
            "**Step 1**: `FROM employees` supplies all 3 rows with 4 columns each.",
            "**Step 2**: `SELECT` drops `emp_id` and evaluates `salary / 1000` per row.",
            "**Step 3**: Duplicate `dept_id = 101` rows are preserved because `DISTINCT` was not requested."
          ]
        },
        examples: [
          {
            title: "Projections, Literals & Expressions",
            description: "Using expressions and aliases cleanly.",
            language: "sql",
            code: `SELECT
  emp_id,
  UPPER(name) AS upper_name,
  salary * 12 AS annual_salary,
  'INR' AS currency
FROM employees;`,
            output: `emp_id | upper_name | annual_salary | currency
-------+------------+---------------+---------
   1   | RAHUL      |        600000 | INR
   2   | AMIT       |        720000 | INR
   3   | PRIYA      |        840000 | INR`
          }
        ],
        complexity: {
          notes: "Projecting indexed columns only allows $O(\\log N + k)$ **Covering Index Scan** with zero heap page I/O."
        },
        prosCons: {
          advantages: [
            "Reduces network/memory bandwidth and enables covering index optimizations"
          ],
          disadvantages: [
            "Careless `SELECT *` fetches large BLOB/TEXT columns unnecessarily"
          ],
          useCases: [
            "API DTO projections, calculated reporting columns, covering-index lookups"
          ]
        },
        examPoints: [
          "Relational Algebra $\\pi_{dept\\_id}(\\text{emp})$ eliminates duplicate `101`; SQL `SELECT dept_id FROM emp` **keeps duplicates** unless you add `DISTINCT`!",
          "Watch integer division traps: in PostgreSQL/SQL Server, `5 / 2 = 2`, whereas `5.0 / 2 = 2.5`."
        ],
        relatedConceptIds: ["dbms-sql-dql", "dbms-sql-distinct", "dbms-sql-fundamentals"],
        quickRevision: [
          {
            id: "qr-sql-sel-1",
            type: "Comparison",
            question: "How does SQL `SELECT col FROM R` differ from Relational Algebra $\\pi_{col}(R)$?",
            answer: "Relational Algebra $\\pi$ returns a **set** (automatically removing duplicate tuples), whereas SQL `SELECT` returns a **bag/multiset** (keeping duplicates unless `DISTINCT` is used).",
            explanation: "Duplicate elimination requires extra sorting or hashing, so SQL avoids it unless requested."
          },
          {
            id: "qr-sql-sel-2",
            type: "Technical",
            question: "Why is avoiding `SELECT *` important for query performance when a composite index exists?",
            answer: "Selecting only indexed columns allows an **Index-Only (Covering) Scan** without touching table heap pages.",
            explanation: "`SELECT *` forces random table lookups for all remaining unindexed columns."
          }
        ]
      },
      {
        id: "dbms-sql-where",
        title: "WHERE Clause & Row Filtering",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Query Clauses",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`WHERE`** clause filters individual rows produced by `FROM`/`JOIN` against a boolean predicate—retaining only tuples for which the predicate evaluates strictly to **`TRUE`** (discarding both **`FALSE`** and **`UNKNOWN`**).",
        whyItExists:
          "Scanning or grouping an entire billion-row table when only a tiny slice satisfies a condition wastes massive I/O, RAM, and CPU.",
        howItWorks:
          "1. Runs **after** `FROM`/`JOIN` and **before** `GROUP BY`, `HAVING`, and `SELECT`.\n2. Tests each row against predicates (`=`, `<>`, `<`, `>`, `AND`, `OR`, `NOT`, `IN`, `BETWEEN`, `LIKE`, `IS NULL`).\n3. **SARGable Predicates** (`col = 101`, `created_at >= '2026-01-01'`) let the optimizer seek a B+ tree index; wrapping the column in a function (`YEAR(created_at) = 2026`) breaks index usage!\n4. Aggregate functions (`SUM`, `COUNT`, `AVG`) are **illegal** inside `WHERE`.",
        keyDetails: [
          "Only rows evaluating to **`TRUE`** survive `WHERE` — **`UNKNOWN`** (from `NULL` comparisons) is dropped just like `FALSE`!",
          "**`WHERE` cannot contain aggregate functions** (`WHERE AVG(salary) > 50000` is a syntax error — use `HAVING` or a subquery).",
          "Write **SARGable** (`Search ARGument-able`) predicates: keep the indexed column naked on one side of the operator."
        ],
        workedExample: {
          title: "SARGable Index Seek vs Non-SARGable Full Scan",
          scenario:
            "Compare `WHERE salary * 12 > 700000` vs `WHERE salary > 700000 / 12` on an indexed `salary` column.",
          expectedOutcome:
            "Both select identical rows (`Priya: 70000`), but `salary * 12 > 700000` forces a **Full Table Scan** ($O(N)$), whereas `salary > 58333.33` triggers an $O(\\log N)$ **B+ Tree Index Range Scan**!"
        },
        visual: {
          title: "WHERE Row Filter Gate: TRUE Passes, FALSE & UNKNOWN Drop",
          caption: "Only rows yielding TRUE proceed to GROUP BY / SELECT.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Rows from FROM employees (Testing WHERE salary > 55000)",
            beforeHeaders: ["emp_id", "name", "salary", "Predicate Result"],
            beforeRows: [
              ["1", "Rahul", "50000", "FALSE -> Dropped"],
              ["2", "Amit", "60000", "TRUE -> Kept"],
              ["3", "Priya", "70000", "TRUE -> Kept"],
              ["4", "Neha", "NULL", "UNKNOWN -> Dropped!"]
            ],
            afterTitle: "Rows Passing WHERE Filter",
            afterTables: [
              {
                name: "Filtered Output (2 rows)",
                headers: ["emp_id", "name", "salary"],
                rows: [
                  ["2", "Amit", "60000"],
                  ["3", "Priya", "70000"]
                ]
              }
            ]
          },
          components: [
            { label: "Three-Valued Drop", desc: "`NULL > 55000` evaluates to `UNKNOWN`, which `WHERE` rejects just like `FALSE`." },
            { label: "Index Seek Pushdown", desc: "Optimizer pushes SARGable `WHERE` checks directly into B+ tree index lookups." }
          ],
          walkthroughSteps: [
            "**Step 1**: `Rahul (50000)` evaluates `50000 > 55000` -> `FALSE` -> dropped.",
            "**Step 2**: `Neha (NULL)` evaluates `NULL > 55000` -> `UNKNOWN` -> also dropped!",
            "**Step 3**: Only `Amit (60000)` and `Priya (70000)` evaluate to `TRUE` and pass onward."
          ]
        },
        examples: [
          {
            title: "SARGable Date Range vs Non-SARGable Function Call",
            description: "Writing index-friendly `WHERE` predicates.",
            language: "sql",
            code: `-- BAD (Full Scan): function wraps indexed column
SELECT * FROM orders WHERE EXTRACT(YEAR FROM order_date) = 2026;

-- GOOD (Index Range Scan): naked column on left
SELECT * FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';`,
            output: `Identical rows returned; SARGable range scan avoids reading older years.`
          }
        ],
        complexity: {
          timeAverage: "$O(\\log N + k)$ with B+ tree index; $O(N)$ full scan without index",
          notes: "Filtering early in `WHERE` shrinks the row count fed into expensive `GROUP BY` and `ORDER BY`."
        },
        prosCons: {
          advantages: [
            "Reduces memory/CPU by pruning irrelevant rows early before grouping or sorting"
          ],
          disadvantages: [
            "Non-SARGable expressions or leading wildcard `LIKE '%abc'` defeat B+ tree indexes"
          ],
          useCases: [
            "Tenant isolation (`WHERE tenant_id = ?`), active-record filtering, range lookups"
          ]
        },
        examPoints: [
          "**Illegal in `WHERE`**: Aggregates (`WHERE COUNT(*) > 2`) and `SELECT` aliases (`SELECT a+b AS c ... WHERE c > 5`).",
          "`WHERE` is valid in **`SELECT`**, **`UPDATE`**, and **`DELETE`**, corresponding to Relational Algebra Selection ($\\sigma$)."
        ],
        relatedConceptIds: ["dbms-sql-where-vs-having", "dbms-sql-operators", "dbms-sql-null-handling"],
        quickRevision: [
          {
            id: "qr-sql-where-1",
            type: "Output-Based",
            question: "If `employees` has 4 rows with salaries `(50000, 60000, 70000, NULL)`, how many rows pass `WHERE salary <> 60000`?",
            answer: "**2 rows** (`50000` and `70000`) — `NULL` is NOT returned!",
            explanation: "`NULL <> 60000` evaluates to `UNKNOWN`, and `WHERE` passes only `TRUE`."
          },
          {
            id: "qr-sql-where-2",
            type: "Technical",
            question: "Which Relational Algebra operator corresponds to the SQL `WHERE` clause?",
            answer: "**Selection ($\\sigma$)**.",
            explanation: "Selection filters horizontal rows, while Projection ($\\pi$) corresponds to `SELECT` columns."
          }
        ]
      },
      {
        id: "dbms-sql-distinct",
        title: "DISTINCT Clause",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Core Query Clauses",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`DISTINCT`** keyword placed immediately after `SELECT` deduplicates the final projected tuples so that **no two identical rows** appear in the result set—converting SQL's bag output into a true mathematical set.",
        whyItExists:
          "Joining a `1:N` table or projecting a non-unique attribute like `dept_id` or `city` produces repeated values when you only want the list of unique categories.",
        howItWorks:
          "1. Executes **after `SELECT`** computes all projected columns (and **before `ORDER BY`**).\n2. Applies across the **entire tuple** of projected columns (`SELECT DISTINCT a, b` deduplicates `(a, b)` pairs, not `a` alone!).\n3. Engine deduplicates via either **Hash Aggregation** ($O(N)$ memory hash set) or **Sort-Unique** ($O(N \\log N)$).\n4. Treats **`NULL`s as equal** to one another for deduplication: multiple `NULL` rows collapse into **one single `NULL`**!",
        keyDetails: [
          "`DISTINCT` applies to the **entire row combination** (`SELECT DISTINCT dept_id, role` keeps `(101, 'Dev')` and `(101, 'QA')`).",
          "Unlike `WHERE` equality (`NULL = NULL` is `UNKNOWN`), **`DISTINCT` groups all `NULL`s together into one `NULL`**.",
          "`COUNT(DISTINCT col)` counts unique **non-null** values in a column."
        ],
        workedExample: {
          title: "Deduplicating `dept_id` Values Including Multiple `NULL`s",
          scenario:
            "`employees.dept_id` contains `[101, 102, 101, NULL, NULL]`. Execute `SELECT DISTINCT dept_id FROM employees;`.",
          expectedOutcome:
            "Returns **3 rows**: `101`, `102`, `NULL` — duplicate `101` collapses to one, and the two `NULL`s collapse into one `NULL`."
        },
        visual: {
          title: "DISTINCT Deduplication Pipeline (Hash / Sort Collapse)",
          caption: "Identical tuples and multiple NULLs collapse into one representative row each.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Projected Bag Before DISTINCT (5 rows)",
            beforeHeaders: ["emp_id (dropped)", "dept_id"],
            beforeRows: [
              ["1", "101"],
              ["2", "102"],
              ["3", "101 (Duplicate!)"],
              ["4", "NULL"],
              ["5", "NULL (Duplicate NULL!)"]
            ],
            afterTitle: "After SELECT DISTINCT dept_id (3 rows)",
            afterTables: [
              {
                name: "Unique Set Output",
                headers: ["dept_id"],
                rows: [["101"], ["102"], ["NULL"]]
              }
            ]
          },
          components: [
            { label: "Whole-Row Scope", desc: "`DISTINCT` is not a function on one column; it deduplicates the entire projected column tuple." },
            { label: "NULL Equivalence", desc: "`DISTINCT` treats two `NULL`s as indistinguishable duplicates." }
          ],
          walkthroughSteps: [
            "**Step 1**: `SELECT dept_id` outputs the 5-row bag `[101, 102, 101, NULL, NULL]`.",
            "**Step 2**: Hash/Sort operator sees `101` twice -> keeps one `101`.",
            "**Step 3**: Hash/Sort sees `NULL` twice -> collapses them into one `NULL`, yielding 3 rows."
          ]
        },
        examples: [
          {
            title: "Multi-Column `DISTINCT` vs `COUNT(DISTINCT ...)`",
            description: "Distinguishing row deduplication from distinct aggregation.",
            language: "sql",
            code: `-- Unique (dept_id, role) pairs
SELECT DISTINCT dept_id, role FROM employees;

-- Count unique non-null departments (excludes NULL!)
SELECT COUNT(DISTINCT dept_id) AS unique_depts FROM employees;`,
            output: `unique_depts = 2 (101 and 102; NULL is ignored by COUNT!)`
          }
        ],
        complexity: {
          timeAverage: "$O(N)$ via Hash Aggregate or $O(N \\log N)$ via Sort-Unique",
          space: "$O(U)$ hash table for $U$ distinct output tuples",
          notes: "Avoid sprinkling `DISTINCT` blindly to mask accidental cartesian joins — fix the `JOIN` predicate instead!"
        },
        prosCons: {
          advantages: [
            "Concise, readable way to extract unique domain values or combinations"
          ],
          disadvantages: [
            "Sort/Hash deduplication adds CPU and memory overhead; often misused as a Band-Aid for broken joins"
          ],
          useCases: [
            "Dropdown filter lists (`SELECT DISTINCT city`), deduplicating M:N join projections"
          ]
        },
        examPoints: [
          "**Huge Exam Trap**: `SELECT DISTINCT dept_id` returns **1 `NULL`** row (if `NULL`s exist), whereas `SELECT COUNT(DISTINCT dept_id)` **ignores `NULL`**!",
          "Combining `DISTINCT` with `ORDER BY col` requires `col` to appear in the `SELECT` list (in standard SQL), because deduplication happens before sorting."
        ],
        relatedConceptIds: ["dbms-sql-select", "dbms-sql-group-by", "dbms-sql-aggregates"],
        quickRevision: [
          {
            id: "qr-sql-dist-1",
            type: "Output-Based",
            question: "Column `city` has values `('Pune', 'Delhi', 'Pune', NULL, NULL)`. How many rows does `SELECT DISTINCT city` return vs what value does `SELECT COUNT(DISTINCT city)` return?",
            answer: "`SELECT DISTINCT city` returns **3 rows** (`Pune, Delhi, NULL`); `COUNT(DISTINCT city)` returns **2**.",
            explanation: "`DISTINCT` preserves one `NULL` row in output, whereas aggregate `COUNT(col)` ignores all `NULL`s."
          },
          {
            id: "qr-sql-dist-2",
            type: "Conceptual",
            question: "In `SELECT DISTINCT a, b FROM t;`, does `DISTINCT` deduplicate only column `a`, or the pair `(a, b)`?",
            answer: "The **entire pair `(a, b)`**.",
            explanation: "`DISTINCT` always applies across all columns in the `SELECT` projection list."
          }
        ]
      },
      {
        id: "dbms-sql-order-by",
        title: "ORDER BY Clause",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Query Clauses",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **`ORDER BY`** clause sorts the result set of a query by one or more columns or expressions in ascending (**`ASC`**, default) or descending (**`DESC`**) order right before pagination (`LIMIT`/`OFFSET`).",
        whyItExists:
          "Relational tables are mathematically **unordered** sets/bags—without an explicit `ORDER BY`, the DBMS makes zero guarantee about row return order across runs or parallel scans.",
        howItWorks:
          "1. Runs **after** `SELECT` and `DISTINCT` (so `SELECT` column aliases are fully visible here!).\n2. Multi-column sort (`ORDER BY dept_id ASC, salary DESC`) sorts by `dept_id` first, then breaks ties using `salary DESC`.\n3. **`ASC`** / **`DESC`** applies **per column**, not globally (`ORDER BY a, b DESC` means `a ASC, b DESC`!).\n4. **`NULLS FIRST` / `NULLS LAST`**: PostgreSQL/Oracle place `NULL`s highest (`ASC -> NULLS LAST`, `DESC -> NULLS FIRST`); MySQL/SQL Server treat `NULL` as lowest (`ASC -> NULLS FIRST`).",
        keyDetails: [
          "**Never assume table order** without `ORDER BY` — even a clustered index scan can be parallelized out of order.",
          "In `ORDER BY a, b DESC`, `a` defaults to **`ASC`** while only `b` is **`DESC`**!",
          "An index matching the `ORDER BY` prefix (`INDEX(dept_id ASC, salary DESC)`) lets the optimizer return rows **pre-sorted** with zero $O(N \\log N)$ sort step."
        ],
        workedExample: {
          title: "Multi-Key Tie-Breaking Sort (`dept_id ASC, salary DESC`)",
          scenario:
            "Sort `employees` (`1 Rahul 101 50k`, `2 Amit 102 60k`, `3 Priya 101 70k`) by `dept_id ASC, salary DESC`.",
          expectedOutcome:
            "Dept `101` comes first, with `Priya (70k)` ranked above `Rahul (50k)` via descending tie-breaker; `Amit (102, 60k)` comes third."
        },
        visual: {
          title: "Multi-Column ORDER BY Sorting & Tie-Break Pipeline",
          caption: "Primary key orders departments ascending; secondary key breaks ties within dept 101 descending.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Unsorted Result Rows",
            beforeHeaders: ["emp_id", "name", "dept_id", "salary"],
            beforeRows: [
              ["1", "Rahul", "101", "50000"],
              ["2", "Amit", "102", "60000"],
              ["3", "Priya", "101", "70000"]
            ],
            afterTitle: "After ORDER BY dept_id ASC, salary DESC",
            afterTables: [
              {
                name: "Sorted Output",
                headers: ["emp_id", "name", "dept_id", "salary"],
                rows: [
                  ["3", "Priya", "101", "70000"],
                  ["1", "Rahul", "101", "50000"],
                  ["2", "Amit", "102", "60000"]
                ]
              }
            ]
          },
          components: [
            { label: "Per-Column Direction", desc: "`dept_id` sorts `101 -> 102` (`ASC`); `salary` sorts `70000 -> 50000` (`DESC`) inside `101`." },
            { label: "Alias Support", desc: "Because `ORDER BY` runs post-`SELECT`, aliases like `ORDER BY annual_pay DESC` work cleanly." }
          ],
          walkthroughSteps: [
            "**Step 1**: `dept_id ASC` groups `101` rows before `102`.",
            "**Step 2**: Within `dept_id = 101`, `Rahul` and `Priya` tie on primary key.",
            "**Step 3**: Secondary key `salary DESC` places `Priya (70000)` ahead of `Rahul (50000)`."
          ]
        },
        examples: [
          {
            title: "Explicit `NULLS LAST` and Positional / Alias Sorting",
            description: "Ensuring deterministic null placement across engines.",
            language: "sql",
            code: `SELECT emp_id, name, salary * 12 AS annual_pay
FROM employees
ORDER BY dept_id ASC NULLS LAST, annual_pay DESC;`,
            output: `Sorts departments ascending with NULL depts at bottom, breaking ties by annual_pay DESC.`
          }
        ],
        complexity: {
          timeAverage: "$O(N \\log N)$ external/quicksort without matching index; $O(N)$ or $O(\\log N + K)$ with index + `LIMIT K`",
          space: "$O(N)$ sort buffer (spills to temporary disk files if exceeding `work_mem`)"
        },
        prosCons: {
          advantages: [
            "Guarantees deterministic presentation order and unlocks Top-K queries with `LIMIT`"
          ],
          disadvantages: [
            "Sorting millions of unindexed rows consumes heavy CPU/RAM and temporary disk I/O"
          ],
          useCases: [
            "Leaderboards, paginated UI tables, chronological feeds, tie-broken rankings"
          ]
        },
        examPoints: [
          "**Classic MCQ Trap**: In `ORDER BY col1, col2 DESC;`, what is the sort order of `col1`? **`ASC`** (NOT `DESC`!).",
          "`ORDER BY 2 DESC` sorts by the 2nd column in the `SELECT` list (supported, though explicit column names are clearer)."
        ],
        relatedConceptIds: ["dbms-sql-limit-offset", "dbms-sql-fundamentals", "dbms-sql-select"],
        quickRevision: [
          {
            id: "qr-sql-ord-1",
            type: "Output-Based",
            question: "In `SELECT name, salary FROM emp ORDER BY dept_id, salary DESC;`, in what direction is `dept_id` sorted?",
            answer: "**Ascending (`ASC`)** — `DESC` applies only to `salary`.",
            explanation: "Each column in `ORDER BY` takes its own optional `ASC`/`DESC` modifier, defaulting to `ASC`."
          },
          {
            id: "qr-sql-ord-2",
            type: "Conceptual",
            question: "Why can you reference a `SELECT` alias inside `ORDER BY`, even though you cannot inside `WHERE`?",
            answer: "Because **`ORDER BY` runs logically after `SELECT`**, whereas `WHERE` runs before `SELECT`.",
            explanation: "All projected expressions and aliases already exist by the time sorting begins."
          }
        ]
      },
      {
        id: "dbms-sql-limit-offset",
        title: "LIMIT & OFFSET Pagination",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Core Query Clauses",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**`LIMIT N OFFSET M`** (ANSI SQL: **`OFFSET M ROWS FETCH NEXT N ROWS ONLY`**) restricts the final sorted result set to at most $N$ rows after skipping the first $M$ rows.",
        whyItExists:
          "APIs and UI grids cannot load millions of rows in one HTTP response; pagination delivers Top-$K$ slices and page-by-page navigation efficiently.",
        howItWorks:
          "1. Executes at the **very end** of the logical pipeline, right after `ORDER BY`.\n2. Skips the first $M$ rows (`OFFSET M`) and emits the next $N$ rows (`LIMIT N`).\n3. **Deep-Offset Performance Trap**: `LIMIT 20 OFFSET 100000` still forces the DB to locate, sort, and discard all `100,020` rows!\n4. **Keyset (Cursor) Pagination** replaces `OFFSET` with `WHERE id > last_seen_id ORDER BY id LIMIT 20` for constant $O(\\log N)$ time at any depth.",
        keyDetails: [
          "Always pair `LIMIT`/`OFFSET` with a deterministic **`ORDER BY`** (including a unique tie-breaker like `emp_id`) — otherwise rows can skip or repeat across pages!",
          "Dialect equivalents: PostgreSQL/MySQL/SQLite use `LIMIT N OFFSET M`; ANSI/Oracle/SQL Server use `OFFSET M ROWS FETCH NEXT N ROWS ONLY` (SQL Server also has `TOP N`).",
          "**Keyset pagination** (`WHERE (created_at, id) < (...)`) avoids $O(M)$ offset scan degradation on large datasets."
        ],
        workedExample: {
          title: "Finding the 2nd Highest Salary Using `ORDER BY ... LIMIT 1 OFFSET 1`",
          scenario:
            "Given distinct salaries `[70000, 60000, 50000]`, fetch the **2nd highest** salary.",
          expectedOutcome:
            "`ORDER BY salary DESC LIMIT 1 OFFSET 1` skips `70000` (1st row) and returns `60000` (2nd row). (Note: use `DISTINCT` or `DENSE_RANK()` if duplicate max salaries exist!)"
        },
        visual: {
          title: "LIMIT & OFFSET Sliding Window Over Ordered Rows",
          caption: "OFFSET discards the leading M rows; LIMIT emits the next N rows.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Row 0", value: "Priya (70k)", highlight: "dim" },
              { index: "Row 1", value: "Amit (60k)", highlight: "success" },
              { index: "Row 2", value: "Rahul (50k)", highlight: "success" },
              { index: "Row 3", value: "Neha (40k)", highlight: "dim" }
            ],
            pointers: [
              { label: "Skipped (OFFSET 1)", cellIndex: 0, color: "warn" },
              { label: "Returned Window (LIMIT 2)", cellIndex: 1, color: "success" }
            ],
            bracket: { from: 1, to: 2, label: "OFFSET 1 -> LIMIT 2" }
          },
          components: [
            { label: "OFFSET 1", desc: "Discards top 1 row (`Priya`), still paying sort/scan cost up to offset." },
            { label: "LIMIT 2", desc: "Stops execution once 2 rows (`Amit`, `Rahul`) are emitted (Top-K heap optimization)." }
          ],
          walkthroughSteps: [
            "**Step 1**: `ORDER BY salary DESC` orders rows `[70k, 60k, 50k, 40k]`.",
            "**Step 2**: `OFFSET 1` skips `Priya (70k)`.",
            "**Step 3**: `LIMIT 2` returns `[Amit (60k), Rahul (50k)]` and terminates immediately."
          ]
        },
        examples: [
          {
            title: "Offset Pagination vs Keyset (Cursor) Pagination",
            description: "Why keyset pagination scales cleanly to page 50,000.",
            language: "sql",
            code: `-- Naive Offset (slow at high M!)
SELECT emp_id, name, salary FROM employees
ORDER BY salary DESC, emp_id DESC
LIMIT 20 OFFSET 100000;

-- Keyset Pagination (O(log N) via index seek on any page)
SELECT emp_id, name, salary FROM employees
WHERE (salary, emp_id) < (60000, 2)
ORDER BY salary DESC, emp_id DESC
LIMIT 20;`,
            output: `Keyset jumps straight to (60000, 2) via B+ tree index without scanning 100,000 discarded rows.`
          }
        ],
        complexity: {
          timeAverage: "$O((M + N) \\log N)$ or $O(M + N)$ with index; $O(\\log N + N)$ with Keyset Pagination",
          notes: "Bounded heap sort for `LIMIT K` uses $O(K)$ memory instead of sorting all $N$ rows in memory."
        },
        prosCons: {
          advantages: [
            "Simple page-number APIs (`page = 3` $\\implies$ `OFFSET 20 LIMIT 10`)",
            "Top-K `LIMIT` without `OFFSET` enables bounded-heap sort optimization"
          ],
          disadvantages: [
            "Deep `OFFSET M` degrades linearly with $M$ and suffers page-drift when rows insert/delete between requests"
          ],
          useCases: [
            "Top-N leaderboards (`LIMIT 10`), admin tables, cursor-based infinite scroll"
          ]
        },
        examPoints: [
          "Top exam trap: `ORDER BY salary DESC LIMIT 1 OFFSET 1` **breaks** on ties (`70k, 70k, 60k` returns `70k` instead of `60k`!) unless you add `DISTINCT` or `DENSE_RANK() = 2`.",
          "MySQL shorthand `LIMIT 1, 2` means **`OFFSET 1, COUNT 2`** (reversed order!) — always write `LIMIT 2 OFFSET 1` for clarity."
        ],
        relatedConceptIds: ["dbms-sql-order-by", "dbms-sql-distinct"],
        quickRevision: [
          {
            id: "qr-sql-lim-1",
            type: "Output-Based",
            question: "Salaries in `emp` are `[70000, 70000, 60000]`. What does `SELECT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1;` return?",
            answer: "**`70000`** (NOT `60000`!).",
            explanation: "Because `DISTINCT` was omitted, row 0 and row 1 are both `70000`; `SELECT DISTINCT salary` fixes it."
          },
          {
            id: "qr-sql-lim-2",
            type: "Comparison",
            question: "Why is **Keyset Pagination** (`WHERE id > last_id LIMIT 20`) faster than `OFFSET 500000 LIMIT 20`?",
            answer: "`OFFSET 500000` must scan/count and discard 500,000 rows every request, whereas Keyset uses a B+ tree index seek directly to `last_id` in $O(\\log N)$.",
            explanation: "Keyset also prevents duplicate/skipped rows if new records arrive mid-scroll."
          }
        ]
      },
      {
        id: "dbms-sql-operators",
        title: "SQL Operators (IN, BETWEEN, LIKE, Logical)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Predicates & Expressions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "SQL provides comparison (`=`, `<>`, `<`, `>`), logical (`AND`, `OR`, `NOT`), membership (**`IN`**), range (**`BETWEEN`**), and pattern-matching (**`LIKE`** / **`ILIKE`**) operators to express precise filtering predicates in `WHERE` and `HAVING`.",
        whyItExists:
          "Concise operators replace verbose chains of `OR`/`AND` clauses while enabling query optimizers to rewrite ranges and lists into fast B+ tree index scans.",
        howItWorks:
          "- **Precedence**: `()` $\\to$ Arithmetic (`* / + -`) $\\to$ Comparisons (`=`, `IN`, `BETWEEN`, `LIKE`) $\\to$ **`NOT`** $\\to$ **`AND`** $\\to$ **`OR`**.\n- **`BETWEEN a AND b`**: **Inclusive** on both ends (`col >= a AND col <= b`).\n- **`IN (v1, v2, ...)`**: Equivalent to `col = v1 OR col = v2 ...`; **`NOT IN`** is dangerous if any list element is `NULL`!\n- **`LIKE 'pattern'`**: `%` matches **0 or more** characters; `_` matches **exactly 1** character (`'A%'` is SARGable on B+ tree; `'%A'` forces full scan!).",
        keyDetails: [
          "Operator precedence trap: **`AND` binds tighter than `OR`** (`a = 1 OR b = 2 AND c = 3` parses as `a = 1 OR (b = 2 AND c = 3)` — always parenthesize `OR`!).",
          "**`BETWEEN a AND b`** is **closed-inclusive** (`[a, b]`), and if `a > b` (`BETWEEN 100 AND 50`), it always returns zero rows!",
          "In `LIKE '100\\%' ESCAPE '\\'`, `ESCAPE` lets you search literal `%` or `_`."
        ],
        workedExample: {
          title: "Operator Precedence & `LIKE` Wildcard Matching",
          scenario:
            "Compare `WHERE dept_id = 101 OR dept_id = 102 AND salary > 65000` vs `WHERE (dept_id = 101 OR dept_id = 102) AND salary > 65000` on `(Rahul, 101, 50k)`, `(Amit, 102, 60k)`, `(Priya, 101, 70k)`.",
          expectedOutcome:
            "Without parentheses, `AND` binds tighter, keeping `Rahul (101, 50k)` even though his salary is `<= 65000`! With parentheses, only `Priya (101, 70k)` survives."
        },
        visual: {
          title: "SQL Operator Semantics & Precedence Tree",
          caption: "AND binds tighter than OR; BETWEEN is inclusive; LIKE % vs _ match 0+ vs 1 char.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "prec",
                title: "Precedence: NOT > AND > OR",
                items: ["Parentheses override", "Always wrap OR with AND!"],
                tone: "warn"
              },
              {
                id: "btw",
                title: "BETWEEN 50k AND 70k",
                items: ["Inclusive: >=50k AND <=70k", "Matches 50k, 60k, 70k"],
                tone: "success"
              },
              {
                id: "inop",
                title: "IN (101, 102)",
                items: ["Clean OR list", "NOT IN + NULL -> 0 rows!"],
                tone: "accent"
              },
              {
                id: "likeop",
                title: "LIKE 'P%' vs '_a%'",
                items: ["%: 0+ chars (Priya)", "_: 1 char (Rahul)"],
                tone: "success"
              }
            ],
            links: [
              { from: "prec", to: "btw", label: "Combine" },
              { from: "inop", to: "likeop", label: "Filter" }
            ]
          },
          components: [
            { label: "Prefix LIKE Index", desc: "`LIKE 'Pr%'` rewrites to range `>= 'Pr' AND < 'Ps'` (uses B+ tree); `LIKE '%ya'` cannot." },
            { label: "NOT IN + NULL Trap", desc: "`x NOT IN (1, NULL)` becomes `x<>1 AND x<>NULL` $\\implies$ `UNKNOWN` for all `x`!" }
          ],
          walkthroughSteps: [
            "**Step 1**: Evaluate comparisons (`BETWEEN`, `IN`, `LIKE`) first.",
            "**Step 2**: Evaluate `NOT`, then `AND`, then `OR` — use `()` around `OR` conditions.",
            "**Step 3**: Prefer `NOT EXISTS` over `NOT IN` on nullable subqueries to avoid empty results."
          ]
        },
        examples: [
          {
            title: "Safe Combinations of `IN`, `BETWEEN`, and `LIKE`",
            description: "Filtering employees cleanly with SARGable patterns.",
            language: "sql",
            code: `SELECT emp_id, name, salary
FROM employees
WHERE dept_id IN (101, 102)
  AND salary BETWEEN 50000 AND 70000
  AND (name LIKE 'R%' OR name LIKE 'P___a');`,
            output: `Returns Rahul (R%) and Priya (P___a, 5 chars).`
          }
        ],
        complexity: {
          notes: "`IN` with $k$ constants checks via hash/binary search in $O(\\log k)$ per candidate row; trailing-only `LIKE 'abc%'` uses B+ tree index."
        },
        prosCons: {
          advantages: [
            "Clean, declarative predicates that optimizers easily convert to index seeks"
          ],
          disadvantages: [
            "Leading-wildcard `LIKE '%term%'` forces full scan unless backed by trigram/full-text indexes"
          ],
          useCases: [
            "Search filters, multi-tag matching (`IN`), date/price sliders (`BETWEEN`)"
          ]
        },
        examPoints: [
          "**`BETWEEN a AND b` is ALWAYS inclusive** ($a \\le x \\le b$) — beware on `TIMESTAMP` columns (`BETWEEN '2026-01-01' AND '2026-01-31'` misses `'2026-01-31 14:30:00'` because midnight `'00:00:00'` is implied!).",
          "**`AND` precedes `OR`** in SQL operator precedence."
        ],
        relatedConceptIds: ["dbms-sql-where", "dbms-sql-null-handling"],
        quickRevision: [
          {
            id: "qr-sql-ops-1",
            type: "Output-Based",
            question: "What does `SELECT * FROM emp WHERE dept_id NOT IN (101, NULL);` return?",
            answer: "**0 rows (empty set)**!",
            explanation: "`dept_id NOT IN (101, NULL)` expands to `dept_id <> 101 AND dept_id <> NULL`. Since `dept_id <> NULL` is `UNKNOWN`, `TRUE AND UNKNOWN` = `UNKNOWN` -> dropped!"
          },
          {
            id: "qr-sql-ops-2",
            type: "Technical",
            question: "Which pattern matches a string of **at least 3 characters** whose 2nd character is `'a'` using `LIKE`?",
            answer: "`LIKE '_a_%'`.",
            explanation: "First `_` matches char 1, `'a'` matches char 2, second `_` enforces at least char 3, and `%` matches 0+ remaining chars."
          }
        ]
      },
      {
        id: "dbms-sql-null-handling",
        title: "NULL Handling & Three-Valued Logic",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Predicates & Expressions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "In SQL, **`NULL`** represents a **missing, unknown, or inapplicable value** (never `0` or `''`). Comparing anything to `NULL` with `=` or `<>` yields **`UNKNOWN`**, forming SQL's **Three-Valued Logic (3VL: `TRUE`, `FALSE`, `UNKNOWN`)**.",
        whyItExists:
          "Real-world entities have optional attributes (e.g., an employee without a manager or bonus); treating missing data as `0` or `''` corrupts averages and filters.",
        howItWorks:
          "1. **Testing NULL**: Always use **`IS NULL`** or **`IS NOT NULL`** (or `IS DISTINCT FROM` in ANSI/PostgreSQL); `col = NULL` is *always* `UNKNOWN`.\n2. **3VL Truth Tables**:\n   - `TRUE AND UNKNOWN` = **`UNKNOWN`**; `FALSE AND UNKNOWN` = **`FALSE`**\n   - `TRUE OR UNKNOWN` = **`TRUE`**; `FALSE OR UNKNOWN` = **`UNKNOWN`**\n   - `NOT UNKNOWN` = **`UNKNOWN`**\n3. **Arithmetic**: `50000 + NULL = NULL` (poisonous propagation!).\n4. **Coalescing**: **`COALESCE(a, b, 0)`** returns the first non-null argument; **`NULLIF(a, b)`** returns `NULL` if `a = b` (great for guarding `/ 0`!).",
        keyDetails: [
          "`WHERE` keeps **`TRUE`** only — `NOT (col = 5)` still **drops `NULL` rows** because `NOT UNKNOWN = UNKNOWN`!",
          "In **`GROUP BY`** and **`DISTINCT`**, `NULL`s are grouped together into **one single `NULL` bucket**.",
          "Aggregate functions (`SUM`, `AVG`, `MIN`, `MAX`, `COUNT(col)`) **ignore `NULL`s**, except **`COUNT(*)`** which counts all rows including `NULL`s."
        ],
        workedExample: {
          title: "Fixing Poisoned `salary + bonus` and Divide-by-Zero with `COALESCE` & `NULLIF`",
          scenario:
            "Rahul has `salary = 50000, bonus = NULL`. Compute total pay (`salary + bonus`) and conversion rate (`wins / NULLIF(attempts, 0)`).",
          expectedOutcome:
            "Naive `50000 + NULL` evaluates to `NULL`! Using `salary + COALESCE(bonus, 0)` yields `50000`, and `NULLIF(0, 0)` yields `NULL` instead of crashing with division-by-zero."
        },
        visual: {
          title: "SQL Three-Valued Logic (3VL) Truth Matrix",
          caption: "UNKNOWN propagates unless short-circuited by FALSE AND ... or TRUE OR ...",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["TRUE", "FALSE", "UNKNOWN (NULL)"],
            colHeaders: ["AND TRUE", "AND FALSE", "AND UNKNOWN", "OR TRUE", "OR FALSE", "OR UNKNOWN"],
            cells: [
              [
                { value: "TRUE", highlight: "success" },
                { value: "FALSE" },
                { value: "UNKNOWN", highlight: "warn" },
                { value: "TRUE", highlight: "success" },
                { value: "TRUE", highlight: "success" },
                { value: "TRUE", highlight: "success" }
              ],
              [
                { value: "FALSE" },
                { value: "FALSE" },
                { value: "FALSE" },
                { value: "TRUE", highlight: "success" },
                { value: "FALSE" },
                { value: "UNKNOWN", highlight: "warn" }
              ],
              [
                { value: "UNKNOWN", highlight: "warn" },
                { value: "FALSE" },
                { value: "UNKNOWN", highlight: "warn" },
                { value: "TRUE", highlight: "success" },
                { value: "UNKNOWN", highlight: "warn" },
                { value: "UNKNOWN", highlight: "warn" }
              ]
            ],
            footnote: "WHERE accepts TRUE only; CHECK constraints reject FALSE only (UNKNOWN passes CHECK!)."
          },
          components: [
            { label: "WHERE vs CHECK Trap", desc: "`WHERE` drops `UNKNOWN`, whereas `CHECK (salary > 0)` **allows `NULL`** unless `NOT NULL` is also specified!" },
            { label: "COALESCE & NULLIF", desc: "`COALESCE(bonus, 0)` replaces `NULL` with `0`; `NULLIF(x, 0)` turns `0` into `NULL`." }
          ],
          walkthroughSteps: [
            "**Step 1**: Evaluate `col = NULL` -> produces `UNKNOWN` (never `TRUE` or `FALSE`).",
            "**Step 2**: Combine via 3VL: `TRUE OR UNKNOWN` short-circuits to `TRUE`, while `TRUE AND UNKNOWN` stays `UNKNOWN`.",
            "**Step 3**: Use `IS NULL` for predicates and `COALESCE` for arithmetic fallbacks."
          ]
        },
        examples: [
          {
            title: "Handling `NULL` Safely Across Queries",
            description: "Using `IS NULL`, `COALESCE`, and `NULLIF`.",
            language: "sql",
            code: `SELECT
  name,
  salary + COALESCE(bonus, 0) AS total_comp,
  revenue / NULLIF(orders_cnt, 0) AS avg_order_val
FROM employees
WHERE manager_id IS NULL;`,
            output: `Safely computes total_comp even when bonus is NULL and avoids division-by-zero when orders_cnt = 0.`
          }
        ],
        complexity: {
          notes: "`IS NULL` can use B+ tree indexes in PostgreSQL/MySQL/SQL Server (note: Oracle B-trees omit all-null index keys!)."
        },
        prosCons: {
          advantages: [
            "Accurately distinguishes missing/unknown data from zero or empty string"
          ],
          disadvantages: [
            "Subtle 3VL bugs (`= NULL`, `NOT IN` with `NULL`, `AVG` denominator skipping `NULL`) catch even experienced developers"
          ],
          useCases: [
            "Optional FKs (`manager_id`), outer join unmatched columns, safe division (`NULLIF`)"
          ]
        },
        examPoints: [
          "**Huge GATE/Interview Trap**: `CHECK (age >= 18)` **permits `age = NULL`** because `CHECK` only rejects `FALSE`, and `NULL >= 18` is `UNKNOWN`!",
          "Difference between `COUNT(*)` and `COUNT(col)`: `COUNT(*)` counts **every row**; `COUNT(col)` skips `NULL`s."
        ],
        relatedConceptIds: ["dbms-sql-where", "dbms-sql-operators", "dbms-sql-aggregates"],
        quickRevision: [
          {
            id: "qr-sql-null-1",
            type: "Output-Based",
            question: "A table has `CHECK (salary > 0)` (no `NOT NULL`). Will `INSERT INTO emp (id, salary) VALUES (10, NULL);` succeed?",
            answer: "**Yes!**",
            explanation: "`NULL > 0` evaluates to `UNKNOWN`, and `CHECK` constraints fail **only** when the expression evaluates to `FALSE`."
          },
          {
            id: "qr-sql-null-2",
            type: "Technical",
            question: "What does `COALESCE(NULL, NULL, 'IT', 'HR')` return?",
            answer: "`'IT'`.",
            explanation: "`COALESCE` evaluates arguments left-to-right and returns the very first non-null value."
          }
        ]
      }
    ]
  }
];
