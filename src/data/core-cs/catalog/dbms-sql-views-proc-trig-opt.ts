import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_SQL_VIEWS_PROC_TRIG_OPT_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-sql-views",
    title: "4. SQL Views & Materialized Views",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Logical external-schema abstraction via virtual views (`CREATE VIEW`, `WITH CHECK OPTION`, `DROP VIEW`), simple vs complex updatability rules, precomputed materialized views, and trade-offs against base tables.",
    concepts: [
      {
        id: "dbms-sql-views-intro",
        title: "Introduction to SQL Views (External Schema Abstraction)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "View Architecture",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **SQL View** is a **stored virtual relation** defined by a saved `SELECT` query; it stores **no physical rows** of its own (unlike a materialized view) and dynamically computes results from underlying base tables whenever queried.",
        whyItExists:
          "Exposing raw normalized tables with sensitive columns (`salary`, `ssn`) and 5-way joins directly to reporting tools breaks security and couples apps tightly to physical schemas. Views implement the **External Level** of the ANSI/SPARC Three-Schema Architecture.",
        howItWorks:
          "1. **Catalog Registration**: `CREATE VIEW` saves only the parsed query definition (AST/SQL) in the database data dictionary.\n2. **Query Rewriting (View Expansion)**: When a user executes `SELECT * FROM v_emp WHERE dept = 'IT'`, the query planner merges the view's `SELECT` definition with the outer `WHERE` predicate into a single optimized execution plan.\n3. **Live Freshness**: Because no copy of data is stored, updates on base tables appear immediately when querying the view.",
        keyDetails: [
          "**Logical Data Independence**: Splitting or refactoring base tables behind a stable view keeps downstream application queries running unchanged.",
          "**Row/Column Security**: Granting `SELECT` on a view (`v_public_staff`) hides restricted columns (`salary`, `password_hash`) without duplicating data.",
          "**Zero Data Storage**: Standard views consume only trivial catalog metadata bytes."
        ],
        workedExample: {
          title: "Column-Hiding External View Over Employees",
          scenario:
            "`Employees(emp_id, name, dept, salary)` contains `(1, 'Asha', 'IT', 85000)` and `(2, 'Bikram', 'HR', 60000)`. Analysts should see `emp_id, name, dept` without `salary`.",
          expectedOutcome:
            "View `v_staff_directory` projects only `(emp_id, name, dept)`. Querying `SELECT * FROM v_staff_directory WHERE dept = 'IT'` merges predicates and emits `(1, 'Asha', 'IT')`."
        },
        visual: {
          title: "Query Expansion Through a Virtual SQL View",
          caption: "Standard views hold no rows—the optimizer rewrites queries against the view directly onto base tables.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "base",
                title: "Base Table: Employees",
                subtitle: "Stored on Disk",
                items: ["(1, Asha, IT, 85000)", "(2, Bikram, HR, 60000)"],
                tone: "neutral"
              },
              {
                id: "view",
                title: "Virtual View: v_staff_directory",
                subtitle: "Catalog Query Only (0 rows stored)",
                items: ["SELECT emp_id, name, dept", "Hides salary column"],
                tone: "accent"
              },
              {
                id: "res",
                title: "Merged Query Result",
                subtitle: "WHERE dept = 'IT'",
                items: ["(1, Asha, IT)", "Always live with base table"],
                tone: "success"
              }
            ],
            links: [
              { from: "base", to: "view", label: "View Expansion" },
              { from: "view", to: "res", label: "Predicate Pushdown" }
            ]
          },
          components: [
            { label: "Data Dictionary", desc: "Stores only the view's SQL definition, not duplicated tuples." },
            { label: "Predicate Pushdown", desc: "Outer `WHERE dept = 'IT'` pushes straight down onto `Employees`." }
          ],
          walkthroughSteps: [
            "User runs `SELECT * FROM v_staff_directory WHERE dept = 'IT'`.",
            "Query rewriter substitutes `v_staff_directory` with `SELECT emp_id, name, dept FROM Employees`.",
            "Optimizer pushes `dept = 'IT'` to base table scan/index and returns `(1, 'Asha', 'IT')`."
          ]
        },
        examples: [
          {
            title: "Creating and Querying a Security View",
            description: "Hide confidential salary data while exposing staff directory columns.",
            language: "sql",
            code: `CREATE VIEW v_staff_directory AS
SELECT emp_id, name, dept
FROM Employees;

SELECT * FROM v_staff_directory WHERE dept = 'IT';`,
            output: `emp_id | name | dept
-------+------+-----
1      | Asha | IT`
          }
        ],
        complexity: {
          timeAverage: "Same as underlying expanded query ($O(N)$ or $O(\\log N)$ with base index)",
          space: "$O(1)$ metadata only (zero row storage)",
          notes: "Views do NOT speed up queries automatically; each read re-executes the underlying SQL."
        },
        prosCons: {
          advantages: [
            "Enforces column-level and row-level RBAC cleanly",
            "Provides Logical Data Independence and encapsulates complex multi-table joins"
          ],
          disadvantages: [
            "Heavy joins/aggregations inside nested views still pay full compute cost on every read",
            "Stacking views on top of views ('view-on-view') can confuse optimizers"
          ],
          useCases: [
            "Role-based data masking, canonical reporting joins, backward-compatible schema migrations"
          ]
        },
        examPoints: [
          "Standard SQL Views provide **Logical Data Independence** in the Three-Schema Architecture.",
          "A standard view stores **no data** and re-computes on every query; only **Materialized Views** store rows physically."
        ],
        relatedConceptIds: ["dbms-sql-create-view", "dbms-sql-materialized-view", "dbms-sql-views-vs-tables"],
        quickRevision: [
          {
            id: "qr-vintro-1",
            type: "Conceptual",
            question: "Does creating a standard SQL view duplicate base table data on disk?",
            answer: "No; only the view's query definition is saved in the system catalog.",
            explanation: "Standard views are virtual relations resolved at query time via view expansion."
          },
          {
            id: "qr-vintro-2",
            type: "Comparison",
            question: "Which level of the Three-Schema Architecture do SQL Views implement?",
            answer: "The **External Level** (enforcing Logical Data Independence).",
            explanation: "Views expose customized schemas to applications without exposing underlying conceptual table refactors."
          }
        ]
      },
      {
        id: "dbms-sql-create-view",
        title: "CREATE VIEW & WITH CHECK OPTION",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "View Definition & Constraints",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`CREATE [OR REPLACE] VIEW view_name [(col_list)] AS SELECT ... [WITH CHECK OPTION]` registers a persistent virtual relation and optionally enforces that any `INSERT`/`UPDATE` through the view remains visible within the view's `WHERE` filter.",
        whyItExists:
          "Without `WITH CHECK OPTION`, updating a row through a filtered view like `v_it_staff (WHERE dept = 'IT')` could change `dept` to `'HR'`, causing the row to mysteriously vanish from the very view used to edit it!",
        howItWorks:
          "1. **Column Naming**: Columns inherit inner `SELECT` aliases or override them via `CREATE VIEW v(c1, c2) AS ...`.\n2. **Replacement (`OR REPLACE`)**: Atomically updates the view definition while preserving granted permissions (`GRANT SELECT ON v`).\n3. **`WITH CHECK OPTION`**: Intercepts `INSERT` and `UPDATE` through the view and verifies the resulting row still satisfies the view's `WHERE` predicate—rejecting violating mutations with an error.",
        keyDetails: [
          "**`OR REPLACE` Preserves Grants**: Dropping and recreating a view wipes out `GRANT` permissions; `CREATE OR REPLACE VIEW` retains them.",
          "**`LOCAL` vs `CASCADED` Check Option**: `CASCADED` (the default) checks the `WHERE` clauses of the view *and* all underlying views; `LOCAL` checks only the current view's predicate."
        ],
        workedExample: {
          title: "Preventing Vanishing Rows Using WITH CHECK OPTION",
          scenario:
            "Create updatable view `v_it_only` filtering `WHERE dept = 'IT' WITH CHECK OPTION` on `Employees(emp_id, name, dept)`.",
          expectedOutcome:
            "Inserting `(10, 'Kiran', 'IT')` succeeds; attempting `INSERT INTO v_it_only VALUES (11, 'Maya', 'HR')` or `UPDATE v_it_only SET dept = 'HR'` is **rejected** by `CHECK OPTION`!"
        },
        visual: {
          title: "WITH CHECK OPTION Gatekeeper on View DML",
          caption: "Every INSERT/UPDATE through v_it_only is validated against WHERE dept = 'IT' before hitting Employees.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "ok",
                title: "Valid Mutation",
                subtitle: "INSERT (10, Kiran, 'IT')",
                items: ["dept = 'IT' matches filter", "Allowed into Employees"],
                tone: "success"
              },
              {
                id: "gate",
                title: "WITH CHECK OPTION",
                subtitle: "Predicate: dept = 'IT'",
                items: ["Validates new/updated row", "Blocks disappearing rows"],
                tone: "accent"
              },
              {
                id: "err",
                title: "Rejected Mutation",
                subtitle: "UPDATE SET dept = 'HR'",
                items: ["Fails dept = 'IT'", "Error: CHECK OPTION violation"],
                tone: "error"
              }
            ],
            links: [
              { from: "ok", to: "gate", label: "Passes check" },
              { from: "gate", to: "err", label: "Blocks 'HR'" }
            ]
          },
          components: [
            { label: "Filter Predicate", desc: "`WHERE dept = 'IT'` doubles as a write-time constraint." },
            { label: "Error Rejection", desc: "Prevents silent row disappearance from scoped tenant/department views." }
          ],
          walkthroughSteps: [
            "Define `CREATE VIEW v_it_only AS SELECT emp_id, name, dept FROM Employees WHERE dept = 'IT' WITH CHECK OPTION`.",
            "Insert `(10, 'Kiran', 'IT')`: satisfies `dept = 'IT'` -> committed to `Employees`.",
            "Try `UPDATE v_it_only SET dept = 'HR' WHERE emp_id = 10`: fails `WITH CHECK OPTION` and rolls back."
          ]
        },
        examples: [
          {
            title: "CREATE OR REPLACE VIEW With CHECK OPTION",
            description: "Safeguard department-scoped edits via WITH CHECK OPTION.",
            language: "sql",
            code: `CREATE OR REPLACE VIEW v_it_only AS
SELECT emp_id, name, dept
FROM Employees
WHERE dept = 'IT'
WITH CHECK OPTION;

-- Succeeds:
INSERT INTO v_it_only VALUES (10, 'Kiran', 'IT');

-- Fails with CHECK OPTION error:
-- INSERT INTO v_it_only VALUES (11, 'Maya', 'HR');`,
            output: `INSERT 0 1 (for Kiran, 'IT')
ERROR: new row violates check option for view "v_it_only" (for Maya, 'HR')`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ DDL catalog write; $O(1)$ per-row check evaluation on DML",
          space: "$O(1)$ catalog storage",
          notes: "Only valid on updatable views."
        },
        prosCons: {
          advantages: [
            "Enforces view-level multi-tenant or department invariants automatically on writes",
            "`CREATE OR REPLACE` updates logic cleanly without revoking downstream `GRANT` privileges"
          ],
          disadvantages: [
            "`WITH CHECK OPTION` cannot be applied to non-updatable (complex) views"
          ],
          useCases: [
            "Tenant-isolated admin portals (`WHERE tenant_id = 42 WITH CHECK OPTION`)"
          ]
        },
        examPoints: [
          "`WITH CHECK OPTION` prevents `INSERT`/`UPDATE` through a view from creating or modifying rows that fail the view's `WHERE` condition.",
          "`CREATE OR REPLACE VIEW` preserves existing user grants, unlike `DROP VIEW` followed by `CREATE VIEW`."
        ],
        relatedConceptIds: ["dbms-sql-views-intro", "dbms-sql-update-view", "dbms-sql-simple-complex-view"],
        quickRevision: [
          {
            id: "qr-cview-1",
            type: "Scenario",
            question: "A view `v_active` filters `WHERE is_active = TRUE WITH CHECK OPTION`. What happens if an app runs `UPDATE v_active SET is_active = FALSE WHERE id = 5`?",
            answer: "The database rejects the `UPDATE` with a CHECK OPTION violation error.",
            explanation: "Setting `is_active = FALSE` would make row 5 violate the view's own `WHERE is_active = TRUE` condition."
          },
          {
            id: "qr-cview-2",
            type: "Comparison",
            question: "Why is `CREATE OR REPLACE VIEW` preferred over `DROP VIEW` + `CREATE VIEW` in production?",
            answer: "`CREATE OR REPLACE` preserves existing permissions (`GRANT`s) and dependent objects where compatible.",
            explanation: "`DROP VIEW` destroys all privilege grants tied to that view."
          }
        ]
      },
      {
        id: "dbms-sql-update-view",
        title: "Updating Data Through Views & Altering View Definitions",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "View Updatability",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Updating a view** has two distinct meanings: (1) executing DML (`INSERT`, `UPDATE`, `DELETE`) *through* an updatable view to modify its underlying base table, and (2) modifying the view's query definition via `ALTER VIEW` / `CREATE OR REPLACE VIEW`.",
        whyItExists:
          "Because a view has no stored rows of its own, any DML executed against it must map unambiguously back to single rows in a base table—otherwise the DBMS refuses the update.",
        howItWorks:
          "1. **Base-Table Translation**: An `UPDATE v_emp SET name = 'Ria' WHERE emp_id = 1` rewrites into `UPDATE Employees SET name = 'Ria' WHERE emp_id = 1`.\n2. **SQL Updatability Rules**: A view is **automatically updatable** only if it queries **1 base table**, contains **no** `DISTINCT`, `GROUP BY`, `HAVING`, `UNION`/`INTERSECT`/`EXCEPT`, window functions, aggregates (`SUM`, `COUNT`), or computed expressions (`salary * 1.1`) in target columns, and includes all `NOT NULL` columns without defaults when inserting.\n3. **Bypassing via `INSTEAD OF` Triggers**: Complex multi-table views can be made updatable by attaching an `INSTEAD OF INSERT/UPDATE/DELETE` trigger.",
        keyDetails: [
          "**Insert `NOT NULL` Trap**: Even on a simple 1-table view, `INSERT INTO v_staff` fails if the base table has a `NOT NULL` column (like `salary` with no `DEFAULT`) omitted from the view!",
          "**Ambiguity Refusal**: Aggregates (`AVG`), `DISTINCT`, and `GROUP BY` lose 1-to-1 row correspondence, making direct DML illegal."
        ],
        workedExample: {
          title: "Testing Updatable vs Non-Updatable Views",
          scenario:
            "`Employees(emp_id PK, name NOT NULL, dept, salary NOT NULL)` has `v_emp(emp_id, name, dept)` (omitting `salary` with no default) and `v_dept_cnt(dept, cnt)` using `GROUP BY dept`.",
          expectedOutcome:
            "`UPDATE v_emp SET dept = 'Ops' WHERE emp_id = 1` succeeds! `INSERT INTO v_emp VALUES (9, 'Zara', 'IT')` FAILS (`salary` is NOT NULL with no default). `UPDATE v_dept_cnt` FAILS (`GROUP BY` view is read-only)."
        },
        visual: {
          title: "View DML Updatability Decision Pipeline",
          caption: "Only 1-to-1 mapped simple views allow direct DML; missing NOT NULL columns still block INSERTs.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Attempted DML Statements on Views",
            beforeHeaders: ["Statement", "Target View Type", "Mapping Check"],
            beforeRows: [
              ["UPDATE v_emp SET dept='Ops'", "Simple 1-table view", "1-to-1 row via emp_id"],
              ["INSERT INTO v_emp (9,'Zara','IT')", "Simple view omitting salary", "salary is NOT NULL, no default"],
              ["UPDATE v_dept_cnt SET cnt=5", "Complex GROUP BY view", "No 1-to-1 base row mapping"]
            ],
            afterTitle: "DBMS Outcome",
            afterTables: [
              {
                name: "Execution Verdict",
                headers: ["Operation", "Result", "Reason"],
                rows: [
                  ["UPDATE v_emp", "SUCCEEDS", "Mutates Employees.dept directly"],
                  ["INSERT v_emp", "FAILS", "Base table NOT NULL constraint on salary"],
                  ["UPDATE v_dept_cnt", "FAILS", "GROUP BY / aggregates are read-only"]
                ]
              }
            ]
          },
          components: [
            { label: "1-to-1 Row Mapping", desc: "Required for `UPDATE` and `DELETE` through a view." },
            { label: "Base Constraint Check", desc: "`INSERT` must satisfy all base table `NOT NULL` and `CHECK` constraints." }
          ],
          walkthroughSteps: [
            "Check whether the view has `GROUP BY`, `DISTINCT`, `UNION`, aggregates, or joins -> `v_dept_cnt` fails immediately.",
            "For `UPDATE v_emp`, row `(1)` maps uniquely to `Employees` row `1` -> base row updated.",
            "For `INSERT v_emp`, `salary` would become `NULL`, violating base `NOT NULL` -> rejected."
          ]
        },
        examples: [
          {
            title: "Updating Through a Simple View & Replacing a View",
            description: "Modify base rows through a simple view and update the view definition.",
            language: "sql",
            code: `-- Updates underlying Employees table directly
UPDATE v_emp
SET dept = 'Platform'
WHERE emp_id = 1;

-- Alters the view query definition itself
CREATE OR REPLACE VIEW v_emp AS
SELECT emp_id, name, dept, salary
FROM Employees;`,
            output: `UPDATE 1
CREATE VIEW`
          }
        ],
        complexity: {
          timeAverage: "Identical to executing the DML directly on the base table",
          space: "$O(1)$",
          notes: "All base table triggers, indexes, and foreign keys still fire normally."
        },
        prosCons: {
          advantages: [
            "Allows controlled edits on subsets of columns/rows cleanly"
          ],
          disadvantages: [
            "Strict updatability constraints reject joins, aggregates, and computed columns unless `INSTEAD OF` triggers are added"
          ],
          useCases: [
            "Editable filtered operational queues (`v_open_tickets`)"
          ]
        },
        examPoints: [
          "A view containing `GROUP BY`, `DISTINCT`, `HAVING`, `UNION`, aggregates, or window functions is **NOT directly updatable**.",
          "An `INSERT` through an otherwise updatable view STILL fails if an unprojected base column is `NOT NULL` with no `DEFAULT`."
        ],
        relatedConceptIds: ["dbms-sql-create-view", "dbms-sql-simple-complex-view", "dbms-sql-trig-instead-of"],
        quickRevision: [
          {
            id: "qr-uview-1",
            type: "Output-Based",
            question: "Can you execute `DELETE FROM v_dept_avg WHERE avg_sal < 50000` on `CREATE VIEW v_dept_avg AS SELECT dept, AVG(salary) AS avg_sal FROM Emp GROUP BY dept`?",
            answer: "No; the database raises an error because views with `GROUP BY` and aggregate functions are non-updatable.",
            explanation: "Deleting one aggregated summary row cannot unambiguously determine how to modify underlying employee rows."
          },
          {
            id: "qr-uview-2",
            type: "Technical",
            question: "Under what condition does an `INSERT` into a simple single-table view fail even when it has no `GROUP BY` or `JOIN`?",
            answer: "When the base table contains a `NOT NULL` column without a `DEFAULT` value that is omitted from the view.",
            explanation: "Because the omitted column defaults to `NULL`, inserting through the view violates the base table's `NOT NULL` constraint."
          }
        ]
      },
      {
        id: "dbms-sql-drop-view",
        title: "DROP VIEW (RESTRICT vs CASCADE & IF EXISTS)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "View Lifecycle",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`DROP VIEW [IF EXISTS] view_name [RESTRICT | CASCADE]` removes the view's definition from the system catalog **without deleting any rows** from its underlying base tables.",
        whyItExists:
          "Decommissioning obsolete reporting views safely—without accidentally breaking downstream dependent views or crashing migration scripts if the view was already removed—requires `IF EXISTS` and dependency checks.",
        howItWorks:
          "1. **Catalog Deletion**: Removes metadata, permissions, and triggers attached to the view; base table data stays 100% untouched.\n2. **`RESTRICT` (Default)**: Refuses to drop the view if any other view, function, or rule depends on it.\n3. **`CASCADE`**: Automatically drops the target view **and recursively drops** all dependent views/objects referencing it!",
        keyDetails: [
          "**Base Table Safety**: Dropping a view NEVER deletes rows from the underlying base tables.",
          "**`CASCADE` Caution**: In PostgreSQL, `DROP VIEW v1 CASCADE` silently destroys downstream `v2` and `v3` built on top of `v1`—never drops base tables, only dependent views/rules.",
          "**`IF EXISTS` Idempotency**: Prevents deployment scripts from failing if the view does not exist."
        ],
        workedExample: {
          title: "Dependency Resolution With RESTRICT vs CASCADE",
          scenario:
            "Base table `Employees` -> `v_it_staff` -> `v_it_seniors` (depends on `v_it_staff`). Execute `DROP VIEW v_it_staff`.",
          expectedOutcome:
            "With default `RESTRICT`, DBMS rejects the drop because `v_it_seniors` depends on it. With `CASCADE`, both `v_it_staff` and `v_it_seniors` are dropped while `Employees` remains intact!"
        },
        visual: {
          title: "Dependency Graph During DROP VIEW (RESTRICT vs CASCADE)",
          caption: "Base table Employees is never deleted; RESTRICT protects v_it_seniors while CASCADE drops both views.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "base",
                title: "Employees (Base Table)",
                subtitle: "Never Dropped!",
                items: ["Rows untouched", "Intact in all modes"],
                tone: "success"
              },
              {
                id: "v1",
                title: "v_it_staff",
                subtitle: "Target of DROP VIEW",
                items: ["RESTRICT -> Blocked!", "CASCADE -> Dropped"],
                tone: "warn"
              },
              {
                id: "v2",
                title: "v_it_seniors",
                subtitle: "Dependent View",
                items: ["Depends on v_it_staff", "CASCADE drops this too!"],
                tone: "error"
              }
            ],
            links: [
              { from: "base", to: "v1", label: "Referenced by" },
              { from: "v1", to: "v2", label: "Referenced by" }
            ]
          },
          components: [
            { label: "RESTRICT (Default)", desc: "Aborts `DROP` whenever downstream dependent views exist." },
            { label: "CASCADE", desc: "Drops `v_it_staff` AND downstream `v_it_seniors`, leaving `Employees` untouched." }
          ],
          walkthroughSteps: [
            "Attempt `DROP VIEW v_it_staff RESTRICT`: catalog detects dependency edge `v_it_staff -> v_it_seniors` and aborts.",
            "Execute `DROP VIEW IF EXISTS v_it_staff CASCADE`: removes `v_it_seniors`, then removes `v_it_staff`.",
            "Query `SELECT COUNT(*) FROM Employees`: all base table rows remain completely intact."
          ]
        },
        examples: [
          {
            title: "Safe Idempotent DROP VIEW With Dependency Control",
            description: "Drop a view safely using IF EXISTS and demonstrate CASCADE.",
            language: "sql",
            code: `-- Fails if dependent views exist (default RESTRICT):
DROP VIEW IF EXISTS v_it_staff RESTRICT;

-- Drops v_it_staff and any view built on top of it:
DROP VIEW IF EXISTS v_it_staff CASCADE;`,
            output: `ERROR: cannot drop view v_it_staff because view v_it_seniors depends on it
(With CASCADE): NOTICE: drop cascades to view v_it_seniors -> DROP VIEW`
          }
        ],
        complexity: {
          timeAverage: "$O(D)$ catalog metadata cleanup for $D$ dependent objects",
          space: "$O(1)$",
          notes: "Instantaneous metadata operation (unlike `DROP MATERIALIZED VIEW` which also frees disk pages)."
        },
        prosCons: {
          advantages: [
            "`RESTRICT` prevents accidental breakage of downstream BI dashboards",
            "`IF EXISTS` makes DDL teardown scripts idempotent"
          ],
          disadvantages: [
            "Reckless use of `CASCADE` can wipe out dozens of dependent analytics views silently"
          ],
          useCases: [
            "Schema cleanup migrations and rolling back deprecated API views"
          ]
        },
        examPoints: [
          "`DROP VIEW` removes ONLY the view definition from the catalog; it **never** deletes data from base tables.",
          "`RESTRICT` is the safe default that blocks dropping if dependent views exist; `CASCADE` drops dependent views too."
        ],
        relatedConceptIds: ["dbms-sql-create-view", "dbms-sql-views-intro", "dbms-sql-materialized-view"],
        quickRevision: [
          {
            id: "qr-dview-1",
            type: "Conceptual",
            question: "If you execute `DROP VIEW v_sales;`, what happens to the underlying `Sales` table?",
            answer: "Nothing—the `Sales` table and all its rows remain completely untouched.",
            explanation: "A standard view only stores a query definition, not the data itself."
          },
          {
            id: "qr-dview-2",
            type: "Comparison",
            question: "What is the difference between `DROP VIEW v1 RESTRICT` and `DROP VIEW v1 CASCADE` when `v2` queries `v1`?",
            answer: "`RESTRICT` fails with a dependency error; `CASCADE` drops both `v1` and `v2`.",
            explanation: "`CASCADE` propagates the drop downstream to dependent views."
          }
        ]
      },
      {
        id: "dbms-sql-simple-complex-view",
        title: "Simple View vs Complex View",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "View Classification",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Simple View** draws from a **single base table** without grouping, set operations, or aggregate/distinct functions (allowing direct DML), whereas a **Complex View** combines **multiple tables (`JOIN`)** or uses `GROUP BY`, aggregates, `DISTINCT`, `UNION`, or expressions (read-only without `INSTEAD OF` triggers).",
        whyItExists:
          "Knowing whether a view is Simple or Complex immediately tells engineers whether applications can write (`INSERT`/`UPDATE`/`DELETE`) through it or must treat it strictly as a read-only abstraction.",
        howItWorks:
          "1. **Simple View Characteristics**: 1 table, direct column projections (and optional `WHERE` filter), preserves 1-to-1 row identity -> supports `INSERT`, `UPDATE`, `DELETE`.\n2. **Complex View Characteristics**: Uses `JOIN`, `GROUP BY`, `HAVING`, `DISTINCT`, `SUM`/`AVG`, `UNION`, or derived arithmetic expressions (`sal * 12`) -> breaks 1-to-1 row invertibility -> DML rejected directly.\n3. **Trigger Override**: Attaching an `INSTEAD OF` trigger lets complex views route writes cleanly to underlying tables.",
        keyDetails: [
          "**Invertibility Principle**: A view is updatable iff every view row maps back unambiguously to exactly one base row and column.",
          "**Expression Columns**: Even a 1-table view becomes non-updatable on computed columns (`UPDATE v SET annual_sal = 120000` fails if `annual_sal` is `salary * 12`)."
        ],
        workedExample: {
          title: "Classifying Two Views Over Employees & Departments",
          scenario:
            "Compare `v_hr_staff` (`SELECT emp_id, name FROM Employees WHERE dept_id = 2`) against `v_dept_summary` (`SELECT d.dname, COUNT(*) AS headcount FROM Employees e JOIN Departments d ON e.dept_id = d.dept_id GROUP BY d.dname`).",
          expectedOutcome:
            "`v_hr_staff` is a **Simple View** (1 table, no aggregates -> updatable). `v_dept_summary` is a **Complex View** (JOIN + GROUP BY + COUNT -> read-only)."
        },
        visual: {
          title: "Simple View vs Complex View Structural Comparison",
          caption: "Simple views preserve 1-to-1 row identity for DML; Complex views aggregate/join multiple rows into read-only summaries.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "simple",
                title: "Simple View",
                subtitle: "v_hr_staff",
                items: [
                  "Single base table",
                  "No GROUP BY / DISTINCT / JOIN",
                  "No aggregates / UNION",
                  "DML (INSERT/UPDATE/DELETE) Allowed"
                ],
                tone: "success"
              },
              {
                id: "complex",
                title: "Complex View",
                subtitle: "v_dept_summary",
                items: [
                  "Multiple tables (JOIN) or 1 table + agg",
                  "Uses GROUP BY, COUNT, DISTINCT, UNION",
                  "Breaks 1-to-1 row mapping",
                  "Read-only (needs INSTEAD OF trigger)"
                ],
                tone: "warn"
              }
            ],
            links: [
              { from: "simple", to: "complex", label: "Adding JOIN / GROUP BY / AVG makes view read-only" }
            ]
          },
          components: [
            { label: "Simple View", desc: "Direct lens onto a single table; supports writes (subject to `NOT NULL` rules)." },
            { label: "Complex View", desc: "Encapsulates joins and analytics; protects data by being naturally read-only." }
          ],
          walkthroughSteps: [
            "Inspect `v_hr_staff`: single table `Employees`, raw columns `emp_id, name`, simple `WHERE` -> Simple View.",
            "Inspect `v_dept_summary`: uses `JOIN` + `GROUP BY` + `COUNT(*)` -> Complex View.",
            "DML on `v_hr_staff` routes straight to `Employees`; DML on `v_dept_summary` throws a non-updatable error."
          ]
        },
        examples: [
          {
            title: "Simple View vs Complex View Definitions",
            description: "Define one updatable simple view and one read-only complex view.",
            language: "sql",
            code: `-- Simple View (updatable)
CREATE VIEW v_hr_staff AS
SELECT emp_id, name, dept_id
FROM Employees
WHERE dept_id = 2;

-- Complex View (read-only)
CREATE VIEW v_dept_summary AS
SELECT d.dname, COUNT(e.emp_id) AS headcount, AVG(e.salary) AS avg_sal
FROM Departments d
LEFT JOIN Employees e ON d.dept_id = e.dept_id
GROUP BY d.dname;`,
            output: `v_hr_staff: Simple View (DML allowed)
v_dept_summary: Complex View (SELECT only)`
          }
        ],
        complexity: {
          timeAverage: "Simple: $O(N)$ or $O(\\log N)$ index scan; Complex: $O(N \\log N)$ for joins/grouping",
          space: "$O(1)$ metadata for both",
          notes: "Complex views can be materialized if their joins/aggregations run too slowly on read."
        },
        prosCons: {
          advantages: [
            "Simple views enable safe column/row-restricted editing",
            "Complex views standardize business KPIs and multi-table joins across teams"
          ],
          disadvantages: [
            "Complex views are read-only by default and can hide expensive join plans behind innocent `SELECT *` calls"
          ],
          useCases: [
            "Simple: data entry subsets; Complex: executive dashboards and reusable reporting joins"
          ]
        },
        comparisonTable: {
          title: "Simple View vs Complex View",
          headers: ["Criterion", "Simple View", "Complex View"],
          rows: [
            ["Number of Base Tables", "Strictly 1", "1 (with agg/distinct) or Multiple (JOIN/UNION)"],
            ["Aggregates / GROUP BY / DISTINCT", "Not allowed", "Allowed"],
            ["Direct DML (INSERT/UPDATE/DELETE)", "Allowed (if NOT NULLs satisfied)", "Not allowed directly"],
            ["Primary Purpose", "Security & row/column subsetting", "Encapsulating joins & KPI aggregations"]
          ]
        },
        examPoints: [
          "Even a single-table view becomes **Complex (non-updatable)** if it uses `DISTINCT`, `GROUP BY`, `HAVING`, `SUM/AVG/COUNT`, or `LIMIT`.",
          "To enable writes on a complex multi-table view, define an **`INSTEAD OF`** trigger."
        ],
        relatedConceptIds: ["dbms-sql-update-view", "dbms-sql-trig-instead-of", "dbms-sql-materialized-view"],
        quickRevision: [
          {
            id: "qr-scv-1",
            type: "Comparison",
            question: "Is `CREATE VIEW v_cities AS SELECT DISTINCT city FROM Customers;` a Simple View or a Complex View?",
            answer: "A Complex (non-updatable) View.",
            explanation: "Because `DISTINCT` collapses duplicate rows, there is no 1-to-1 mapping back to individual base table rows."
          },
          {
            id: "qr-scv-2",
            type: "Technical",
            question: "What mechanism allows an application to run `INSERT` into a complex joined view?",
            answer: "An `INSTEAD OF INSERT` trigger attached to the view.",
            explanation: "The trigger intercepts the `INSERT` and explicitly splits writes into the underlying base tables."
          }
        ]
      },
      {
        id: "dbms-sql-materialized-view",
        title: "Materialized Views (Precomputed Storage & Refresh)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Physical View Caching",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Materialized View (MV)** executes its defining query and **physically stores the resulting rows on disk** (and can even carry its own B+ Tree indexes), trading storage space and controlled staleness for millisecond analytical reads.",
        whyItExists:
          "Aggregating 500 million sales rows across 6 joins inside a standard virtual view takes minutes on every dashboard load. Materialized views precompute the summary once so dashboards read a tiny cached table instantly.",
        howItWorks:
          "1. **Disk Materialization**: `CREATE MATERIALIZED VIEW mv_daily_sales AS SELECT ...` runs the heavy query once and writes physical tuples to disk.\n2. **Direct Indexing**: Unlike virtual views, you can build `CREATE INDEX ON mv_daily_sales(day)` for sub-millisecond lookups.\n3. **Refresh Strategies**: When base tables change, MVs do NOT update automatically in most engines unless refreshed via:\n   - **Complete Refresh (`REFRESH MATERIALIZED VIEW`)**: Recomputes from scratch (`CONCURRENTLY` avoids blocking readers if a unique index exists).\n   - **Incremental / Fast Refresh** (Oracle/Snowflake/ClickHouse): Applies only delta changes via MV logs or streams.",
        keyDetails: [
          "**Eventual Freshness**: Base table inserts do NOT appear in an MV until `REFRESH MATERIALIZED VIEW` executes.",
          "**`CONCURRENTLY` Refresh (PostgreSQL)**: Allows `SELECT` queries to keep reading the MV during refresh, requiring a `UNIQUE` index on the MV.",
          "**Indexable**: Supports B+ Tree, Hash, and GIN indexes directly on precomputed columns."
        ],
        workedExample: {
          title: "Precomputing Daily Revenue From 10M Orders",
          scenario:
            "`Orders(oid, order_dt, amt)` has 10M rows across 1000 days. `mv_daily_rev` stores `(order_dt, total_rev)` (only 1000 rows).",
          expectedOutcome:
            "Querying `mv_daily_rev` reads 1000 rows in <1 ms instead of scanning 10M rows; after new orders arrive, running `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_rev` updates it cleanly."
        },
        visual: {
          title: "Virtual View vs Materialized View Read/Refresh Lifecycle",
          caption: "Materialized views pay the aggregation cost once at refresh time and serve reads from disk + indexes.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "base",
                title: "Orders (10M Rows)",
                subtitle: "OLTP Base Table",
                items: ["Receives live INSERTs", "Heavy to scan on every read"],
                tone: "neutral"
              },
              {
                id: "mv",
                title: "mv_daily_rev (1000 Rows)",
                subtitle: "Stored Physically + Indexed",
                items: ["Updated only on REFRESH", "Reads take <1 ms!", "May be slightly stale"],
                tone: "success"
              },
              {
                id: "dash",
                title: "BI Dashboard",
                subtitle: "SELECT * FROM mv_daily_rev",
                items: ["Zero 10M-row join on read", "Fast UX under heavy traffic"],
                tone: "accent"
              }
            ],
            links: [
              { from: "base", to: "mv", label: "REFRESH MATERIALIZED VIEW (Periodic)" },
              { from: "mv", to: "dash", label: "Fast Indexed Read" }
            ]
          },
          components: [
            { label: "Physical Snapshot", desc: "Stores 1000 pre-aggregated rows on disk rather than re-scanning 10M rows." },
            { label: "Refresh Cycle", desc: "Scheduled (e.g., hourly cron) or incremental refresh brings stale rows up to date." }
          ],
          walkthroughSteps: [
            "Execute `CREATE MATERIALIZED VIEW mv_daily_rev AS SELECT order_dt, SUM(amt) ...` -> scans 10M rows once and saves 1000 rows.",
            "Add `CREATE UNIQUE INDEX idx_mv_dt ON mv_daily_rev(order_dt)` to speed lookups and unlock concurrent refresh.",
            "Dashboard queries hit `mv_daily_rev` in <1 ms; nightly/hourly `REFRESH MATERIALIZED VIEW CONCURRENTLY` syncs new orders."
          ]
        },
        examples: [
          {
            title: "Creating, Indexing, and Refreshing a Materialized View (PostgreSQL)",
            description: "Precompute daily aggregates, index them, and refresh without locking readers.",
            language: "sql",
            code: `CREATE MATERIALIZED VIEW mv_daily_rev AS
SELECT order_dt, COUNT(*) AS order_cnt, SUM(amt) AS total_rev
FROM Orders
GROUP BY order_dt;

CREATE UNIQUE INDEX idx_mv_daily_dt ON mv_daily_rev(order_dt);

-- Later, after new orders arrive:
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_rev;`,
            output: `SELECT 1000
CREATE INDEX
REFRESH MATERIALIZED VIEW`
          }
        ],
        complexity: {
          timeAverage: "Read: $O(\\log K)$ or $O(1)$ on $K$ summary rows; Refresh: $O(N)$ (complete) or $O(\\Delta)$ (incremental)",
          space: "$O(K)$ disk storage for materialized rows + indexes",
          notes: "Classic space-time trade-off: sacrifices disk & freshness for read latency."
        },
        prosCons: {
          advantages: [
            "Dramatic read speedup (minutes -> milliseconds) for heavy OLAP aggregations",
            "Supports custom B+ Tree indexes directly on computed metrics"
          ],
          disadvantages: [
            "Data is stale between refreshes",
            "Consumes disk storage and refresh compute/I/O; cannot receive direct `INSERT`/`UPDATE`"
          ],
          useCases: [
            "BI dashboards, data warehouse summary cubes, high-traffic product catalog aggregations"
          ]
        },
        examPoints: [
          "Unlike a standard View, a Materialized View **physically stores data on disk**, supports **indexes**, and can be **stale** until refreshed.",
          "In PostgreSQL, `REFRESH MATERIALIZED VIEW CONCURRENTLY` requires at least one **`UNIQUE` index** (with no `WHERE` clause) on the materialized view."
        ],
        relatedConceptIds: ["dbms-sql-views-intro", "dbms-sql-views-vs-tables", "dbms-sql-indexes"],
        quickRevision: [
          {
            id: "qr-mv-1",
            type: "Comparison",
            question: "You insert 100 new rows into `Orders`. Will they immediately show up in a standard View vs a Materialized View?",
            answer: "They appear **immediately** in a standard View, but **do NOT appear** in a Materialized View until it is refreshed.",
            explanation: "Standard views re-run their query live; Materialized Views read a stored snapshot until refreshed."
          },
          {
            id: "qr-mv-2",
            type: "Technical",
            question: "What prerequisite is required to run `REFRESH MATERIALIZED VIEW CONCURRENTLY` in PostgreSQL without blocking readers?",
            answer: "A `UNIQUE` index on the materialized view.",
            explanation: "PostgreSQL diffs the old and new snapshot rows using that unique key to apply incremental updates without an exclusive lock."
          }
        ]
      },
      {
        id: "dbms-sql-views-vs-tables",
        title: "Views vs Base Tables vs Materialized Views",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Architectural Comparison",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Comparing **Base Tables**, **Standard (Virtual) Views**, and **Materialized Views** clarifies the architectural trade-off among **source-of-truth persistence**, **zero-storage live abstraction**, and **precomputed read caching**.",
        whyItExists:
          "Choosing the wrong abstraction creates either stale financial balances (using an MV where live accuracy is mandatory), slow dashboards (using a virtual view over 100M rows), or duplicated unnormalized tables (creating a separate base table synced by app code).",
        howItWorks:
          "1. **Base Table**: Owns primary persistent storage, constraints (`PK`, `FK`, `CHECK`), indexes, and direct writes.\n2. **Virtual View**: Owns zero row storage; always 100% real-time; cannot hold indexes (except indexed views in SQL Server); enforces logical independence and RBAC.\n3. **Materialized View**: Owns cached derived storage + indexes; refreshes periodically/incrementally; strictly read-only for applications.",
        keyDetails: [
          "**Single Source of Truth**: Base tables store primary facts; views and MVs only project/transform base tables.",
          "**Read vs Write Bias**: Base tables optimize transactional OLTP writes; MVs optimize analytical OLAP reads."
        ],
        workedExample: {
          title: "Choosing Between Table, View, and MV for an E-Commerce System",
          scenario:
            "Need (A) `Orders` ledger for checkout writes, (B) `v_support_orders` hiding credit-card tokens for support agents, and (C) `mv_monthly_kpis` powering CEO charts.",
          expectedOutcome:
            "(A) Base Table for ACID writes; (B) Virtual View for live RBAC masking; (C) Materialized View for fast hourly KPI charts."
        },
        visual: {
          title: "Storage, Freshness & Indexing Across Table, View, and Materialized View",
          caption: "Each construct optimizes a distinct axis of storage, live freshness, and query speed.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "tbl",
                title: "Base Table",
                subtitle: "Source of Truth",
                items: ["Stores primary rows", "ACID INSERT/UPDATE/DELETE", "PK, FK, Indexes", "100% Fresh"],
                tone: "accent"
              },
              {
                id: "vw",
                title: "Standard View",
                subtitle: "Virtual Query Lens",
                items: ["0 row storage", "100% Fresh (live compute)", "No direct indexes", "RBAC & Logical Independence"],
                tone: "neutral"
              },
              {
                id: "mv",
                title: "Materialized View",
                subtitle: "Precomputed Cache",
                items: ["Stores derived rows", "Refresh lag (stale window)", "Full B+ Tree Indexes", "Millisecond OLAP reads"],
                tone: "success"
              }
            ],
            links: [
              { from: "tbl", to: "vw", label: "Live Query Rewrite" },
              { from: "tbl", to: "mv", label: "Periodic Refresh" }
            ]
          },
          components: [
            { label: "Base Table", desc: "Holds authoritative transactional records and integrity constraints." },
            { label: "Virtual View", desc: "Zero-copy security and schema abstraction layer." },
            { label: "Materialized View", desc: "Disk-cached summary table for heavy analytics." }
          ],
          walkthroughSteps: [
            "Store authoritative orders with `PK`/`FK` in a Base Table.",
            "Expose live restricted columns to support staff via a Virtual View.",
            "Accelerate heavy executive rollups via a periodically refreshed Materialized View."
          ]
        },
        examples: [
          {
            title: "Three-Tier Pattern: Table -> Virtual View -> Materialized View",
            description: "Combine base persistence, security masking, and fast rollup caching.",
            language: "sql",
            code: `-- 1. Base Table
CREATE TABLE Orders (oid INT PRIMARY KEY, cust_id INT, card_last4 CHAR(4), amt NUMERIC);

-- 2. Virtual View (live RBAC masking)
CREATE VIEW v_support_orders AS
SELECT oid, cust_id, amt FROM Orders;

-- 3. Materialized View (fast cached KPI)
CREATE MATERIALIZED VIEW mv_cust_spend AS
SELECT cust_id, SUM(amt) AS total_amt FROM Orders GROUP BY cust_id;`,
            output: `Orders: Transactional storage
v_support_orders: Live masked view
mv_cust_spend: Cached analytical rollup`
          }
        ],
        complexity: {
          timeAverage: "Table: $O(\\log N)$ indexed; View: same as inner SQL; MV: $O(\\log K)$ on summary",
          space: "Table: $O(N)$; View: $O(1)$; MV: $O(K)$",
          notes: "Never duplicate base facts manually into a second table when a View or MV solves it."
        },
        prosCons: {
          advantages: [
            "Clear separation of concerns between OLTP storage, RBAC abstraction, and OLAP caching"
          ],
          disadvantages: [
            "Misusing MVs for live transactional checks causes stale-read bugs"
          ],
          useCases: [
            "Enterprise database design combining OLTP tables, External Views, and BI Materialized Views"
          ]
        },
        comparisonTable: {
          title: "Base Table vs Standard View vs Materialized View",
          headers: ["Property", "Base Table", "Standard View", "Materialized View"],
          rows: [
            ["Stores Data on Disk?", "Yes (primary data)", "No (query text only)", "Yes (cached result)"],
            ["Data Freshness", "Always real-time", "Always real-time", "Stale until refreshed"],
            ["Supports Indexes?", "Yes", "No (except SQL Server indexed views)", "Yes"],
            ["Direct INSERT/UPDATE", "Yes (always)", "Only if Simple View", "No (read-only)"]
          ]
        },
        examPoints: [
          "Standard Views = zero storage + always live; Materialized Views = physical storage + indexable + requires refresh.",
          "Base tables hold primary keys and foreign keys; views enforce security and abstraction."
        ],
        relatedConceptIds: ["dbms-sql-views-intro", "dbms-sql-materialized-view", "dbms-sql-simple-complex-view"],
        quickRevision: [
          {
            id: "qr-vvt-1",
            type: "Scenario",
            question: "A banking app checks available balance before authorizing an ATM withdrawal. Should it query a Materialized View or the Base Table / live View?",
            answer: "The Base Table (or a live Standard View).",
            explanation: "Checking a Materialized View risks reading stale balances between refreshes, causing double-spending."
          },
          {
            id: "qr-vvt-2",
            type: "Comparison",
            question: "Which two objects out of {Base Table, Standard View, Materialized View} consume physical disk pages for data rows and support B+ Tree indexes?",
            answer: "Base Table and Materialized View.",
            explanation: "Standard Views only store query metadata in the catalog."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-sql-procedures",
    title: "5. Stored Procedures & User-Defined Functions",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Server-side procedural SQL programs: `CREATE PROCEDURE`, parameter modes (`IN`, `OUT`, `INOUT`), branching (`IF`/`CASE`), looping (`WHILE`, `LOOP`, `FOR`), exception handling (`EXCEPTION` / `DECLARE HANDLER`), `CALL`/`EXEC`, and Stored Procedures vs Functions.",
    concepts: [
      {
        id: "dbms-sql-proc-intro",
        title: "Introduction to Stored Procedures",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Procedural SQL Architecture",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Stored Procedure** is a named, pre-compiled (or plan-cached) block of procedural SQL statements (`PL/pgSQL`, `T-SQL`, `PL/SQL`, MySQL routines) stored directly inside the database server and invoked on demand.",
        whyItExists:
          "Executing a 5-step fund transfer from an application over the network incurs 5 network round-trips, exposes raw table permissions to client apps, and risks partial execution if the app crashes mid-transfer. Stored procedures keep multi-step logic next to the data.",
        howItWorks:
          "1. **Server Storage**: Procedure source/bytecode is saved in the database catalog (`pg_proc` / `sys.procedures`).\n2. **Single Network Round-Trip**: Client sends one `CALL transfer_funds(1, 2, 500)` command instead of 5 chatty SQL queries.\n3. **Plan Caching & Security**: The DBMS caches parsed query plans and can execute under the definer's privileges (`SECURITY DEFINER`) so callers don't need direct table write access.\n4. **Transaction Control**: Procedures (unlike functions) can issue `COMMIT` and `ROLLBACK` inside batch jobs (PostgreSQL 11+, SQL Server, Oracle).",
        keyDetails: [
          "**Reduced Network Latency**: Multiple SQL steps execute inside a single RPC call.",
          "**Encapsulation & Security**: Grant `EXECUTE` on the procedure without granting raw `UPDATE`/`DELETE` on sensitive base tables.",
          "**Dialect Variance**: Procedural syntax differs across PostgreSQL (`PL/pgSQL`), SQL Server (`T-SQL`), MySQL, and Oracle (`PL/SQL`)."
        ],
        workedExample: {
          title: "Atomic Bank Transfer Procedure vs Chatty App Round-Trips",
          scenario:
            "Transfer `500` from Account 1 to Account 2, verify balance $\\ge 500$, debit A1, credit A2, and insert an audit log row.",
          expectedOutcome:
            "App issues 1 `CALL sp_transfer(1, 2, 500)` call; server validates balance, performs both updates + audit log inside one server-side execution."
        },
        visual: {
          title: "Chatty Client Round-Trips vs Server-Side Stored Procedure",
          caption: "Stored procedures collapse 4+ network hops into a single CALL while keeping data privileges encapsulated.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "app",
                title: "Application Server",
                subtitle: "Single RPC",
                items: ["CALL sp_transfer(1, 2, 500)"],
                tone: "neutral"
              },
              {
                id: "sp",
                title: "Stored Procedure (DB Server)",
                subtitle: "Cached Plan + Local Execution",
                items: [
                  "1. Check A1 balance >= 500",
                  "2. UPDATE Accounts (Debit)",
                  "3. UPDATE Accounts (Credit)",
                  "4. INSERT AuditLog"
                ],
                tone: "accent"
              },
              {
                id: "db",
                title: "Storage Engine (WAL)",
                subtitle: "Zero Network Hop Between Steps",
                items: ["All steps execute locally", "Atomic & consistent"],
                tone: "success"
              }
            ],
            links: [
              { from: "app", to: "sp", label: "1 Network Round-Trip" },
              { from: "sp", to: "db", label: "In-process SQL ops" }
            ]
          },
          components: [
            { label: "Single RPC", desc: "Replaces 4 separate client-to-DB network waits with 1 `CALL`." },
            { label: "Privilege Boundary", desc: "Client holds `EXECUTE` privilege only; direct `DELETE`/`UPDATE` stays locked." }
          ],
          walkthroughSteps: [
            "Client calls `CALL sp_transfer(1, 2, 500)` once over TCP.",
            "Database server loads cached execution plan for `sp_transfer`.",
            "Procedure executes check, debit, credit, and audit insert locally against memory buffers and returns status."
          ]
        },
        examples: [
          {
            title: "Server-Side Atomic Transfer Procedure (PostgreSQL)",
            description: "Encapsulate debit, credit, and audit insertion in one procedure.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_transfer(
  p_from INT, p_to INT, p_amt NUMERIC
)
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE Accounts SET bal = bal - p_amt WHERE acct_id = p_from AND bal >= p_amt;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient funds or invalid source account';
  END IF;
  UPDATE Accounts SET bal = bal + p_amt WHERE acct_id = p_to;
  INSERT INTO AuditLog(from_id, to_id, amt) VALUES (p_from, p_to, p_amt);
END;
$$;`,
            output: `CREATE PROCEDURE
(Invoked via CALL sp_transfer(1, 2, 500);)`
          }
        ],
        complexity: {
          timeAverage: "Saves $(K-1)$ network RTTs for $K$ internal statements; plan caching removes repeat parse cost",
          space: "$O(1)$ catalog storage + session execution stack",
          notes: "Modern ORMs and microservices often avoid heavy business logic in SPs to keep horizontal scaling and Git testing easy."
        },
        prosCons: {
          advantages: [
            "Eliminates multi-step network round-trips for data-intensive workflows",
            "Centralizes security (`SECURITY DEFINER`) and execution-plan reuse"
          ],
          disadvantages: [
            "Vendor lock-in (PL/pgSQL vs T-SQL vs PL/SQL) and harder unit testing/CI versioning than app code",
            "Shifts CPU load onto the hardest-to-scale tier: the primary database server"
          ],
          useCases: [
            "Batch ETL jobs, sensitive financial transfers, DBA maintenance tasks"
          ]
        },
        examPoints: [
          "Stored procedures minimize **network traffic / round-trips** and provide **plan caching** + **encapsulated security**.",
          "Unlike User-Defined Functions, Stored Procedures can perform DML and manage transactions (`COMMIT`/`ROLLBACK`)."
        ],
        relatedConceptIds: ["dbms-sql-proc-create", "dbms-sql-proc-vs-func", "dbms-sql-trig-vs-proc"],
        quickRevision: [
          {
            id: "qr-spintro-1",
            type: "Conceptual",
            question: "Name two primary performance and security benefits of Stored Procedures over sending raw SQL strings from application code.",
            answer: "Reduced network round-trips (multiple SQL ops in 1 `CALL`) and encapsulated permissions (users only need `EXECUTE`, not direct table write access).",
            explanation: "Cached execution plans also reduce SQL parsing/compilation overhead."
          },
          {
            id: "qr-spintro-2",
            type: "Comparison",
            question: "What is the main operational drawback of putting complex application business logic inside Stored Procedures?",
            answer: "Vendor lock-in across DBMS dialects, harder version control/testing, and scaling bottlenecks on the database CPU.",
            explanation: "Stateless app servers scale horizontally much more cheaply than primary relational databases."
          }
        ]
      },
      {
        id: "dbms-sql-proc-create",
        title: "Creating Stored Procedures (CREATE PROCEDURE & Delimiters)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Syntax & Compilation",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "`CREATE [OR REPLACE] PROCEDURE proc_name(param_list) ... BEGIN ... END` compiles and registers a reusable procedural routine inside the database catalog, using custom statement delimiters (`$$` or `DELIMITER //`) so internal semicolons do not prematurely terminate the definition.",
        whyItExists:
          "Because a procedure body contains multiple SQL statements separated by `;`, SQL clients and parsers need a block wrapper (`AS $$ ... $$` in PostgreSQL, `DELIMITER //` in MySQL, `AS BEGIN ... END` in T-SQL) to tell where the procedure ends.",
        howItWorks:
          "1. **Header Declaration**: Defines routine name, typed parameter list, and optional `LANGUAGE` (`plpgsql` / `sql`).\n2. **Delimiter Wrapping**: Wrapping the body in `$$ ... $$` (PostgreSQL) or changing `DELIMITER //` (MySQL) prevents client tools from splitting the body on internal `;`.\n3. **Local Variables**: Variables are declared in a `DECLARE` block (PostgreSQL/MySQL) or via `DECLARE @x INT` (T-SQL) before executing procedural statements inside `BEGIN ... END`.",
        keyDetails: [
          "**Delimiter Rule**: Always reset `DELIMITER ;` after creating a procedure in MySQL CLI.",
          "**Schema Qualification**: Prefixing with schema (`CREATE PROCEDURE billing.close_month()`) prevents namespace collisions.",
          "**`OR REPLACE` vs `ALTER`**: PostgreSQL/Oracle use `CREATE OR REPLACE PROCEDURE`; SQL Server uses `CREATE OR ALTER PROCEDURE`."
        ],
        workedExample: {
          title: "Creating a Procedure That Logs a Welcome Bonus",
          scenario:
            "Create `sp_add_bonus(p_emp_id INT, p_bonus NUMERIC)` that updates `Employees.salary` and inserts a row into `BonusLog`.",
          expectedOutcome:
            "Parser treats the entire `BEGIN ... END` block as one routine body via `$$ ... $$` and stores `sp_add_bonus` cleanly in the catalog."
        },
        visual: {
          title: "Anatomy of CREATE PROCEDURE Block & Delimiter Boundaries",
          caption: "Outer dollar-quotes ($$) shield internal semicolons so the entire body compiles as one atomic routine.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "hdr",
                title: "1. Header: CREATE OR REPLACE PROCEDURE sp_add_bonus(p_emp_id INT, p_bonus NUMERIC)",
                subtitle: "Registers signature in catalog",
                items: ["Name + Parameter types + Language (plpgsql)"],
                tone: "accent"
              },
              {
                id: "dec",
                title: "2. DECLARE Block (Optional)",
                subtitle: "Local routine variables",
                items: ["v_old_sal NUMERIC;"],
                tone: "neutral"
              },
              {
                id: "body",
                title: "3. BEGIN ... END Body (Wrapped in $$ ... $$)",
                subtitle: "Internal semicolons stay inside block",
                items: [
                  "UPDATE Employees SET salary = salary + p_bonus WHERE emp_id = p_emp_id;",
                  "INSERT INTO BonusLog(emp_id, amount) VALUES (p_emp_id, p_bonus);"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "hdr", to: "dec", label: "AS $$" },
              { from: "dec", to: "body", label: "Executes statements" }
            ]
          },
          components: [
            { label: "Dollar-Quoting (`$$`)", desc: "Prevents SQL client from splitting at internal `;` characters." },
            { label: "DECLARE Section", desc: "Allocates local variables initialized once per procedure invocation." }
          ],
          walkthroughSteps: [
            "Compiler parses `CREATE OR REPLACE PROCEDURE sp_add_bonus(...)` signature.",
            "Reads `DECLARE` variable `v_old_sal NUMERIC` and treats `$$` as start/end of routine string.",
            "Compiles `UPDATE` and `INSERT` statements inside `BEGIN ... END` and saves routine in `pg_proc`."
          ]
        },
        examples: [
          {
            title: "PostgreSQL & MySQL Procedure Creation Syntax",
            description: "Compare dollar-quoted PostgreSQL syntax with MySQL DELIMITER syntax.",
            language: "sql",
            code: `-- PostgreSQL (uses $$ dollar-quoting)
CREATE OR REPLACE PROCEDURE sp_add_bonus(p_emp_id INT, p_bonus NUMERIC)
LANGUAGE plpgsql AS $$
DECLARE
  v_now TIMESTAMP := CURRENT_TIMESTAMP;
BEGIN
  UPDATE Employees SET salary = salary + p_bonus WHERE emp_id = p_emp_id;
  INSERT INTO BonusLog(emp_id, amount, logged_at)
  VALUES (p_emp_id, p_bonus, v_now);
END;
$$;`,
            output: `CREATE PROCEDURE`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ compile/catalog registration time",
          space: "$O(1)$ metadata",
          notes: "Syntax validation occurs at creation (or first execution depending on dialect)."
        },
        prosCons: {
          advantages: [
            "Cleanly groups local variables and multiple SQL statements into one catalog object"
          ],
          disadvantages: [
            "Forgetting custom delimiter (`$$` or `DELIMITER //`) causes immediate syntax failures on the first internal `;`"
          ],
          useCases: [
            "Modularizing recurring multi-statement DML operations"
          ]
        },
        examPoints: [
          "Why is `DELIMITER //` (MySQL) or `$$` (PostgreSQL) used around `CREATE PROCEDURE`? So internal `;` terminators inside `BEGIN ... END` don't prematurely end the `CREATE` command.",
          "PostgreSQL uses `CREATE OR REPLACE PROCEDURE`, whereas SQL Server uses `CREATE OR ALTER PROCEDURE`."
        ],
        relatedConceptIds: ["dbms-sql-proc-intro", "dbms-sql-proc-params", "dbms-sql-proc-calling"],
        quickRevision: [
          {
            id: "qr-spc-1",
            type: "Technical",
            question: "In MySQL CLI, what happens if you write `CREATE PROCEDURE p() BEGIN SELECT 1; SELECT 2; END;` without changing `DELIMITER`?",
            answer: "A syntax error occurs right after `SELECT 1;`.",
            explanation: "The client splits and sends everything up to the first `;`, leaving `BEGIN SELECT 1;` incomplete without `END`."
          },
          {
            id: "qr-spc-2",
            type: "Conceptual",
            question: "Where are local variables declared inside a PostgreSQL PL/pgSQL procedure?",
            answer: "In the `DECLARE` section immediately preceding `BEGIN`.",
            explanation: "`DECLARE v_count INT := 0; BEGIN ... END;` defines procedure-scoped variables."
          }
        ]
      },
      {
        id: "dbms-sql-proc-params",
        title: "Procedure Parameters & Default Values",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Parameter Signatures",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Procedure parameters** are typed placeholders in a procedure header (`p_dept VARCHAR DEFAULT 'IT'`) that bind caller-supplied values (or defaults) safely into SQL statements, preventing SQL injection.",
        whyItExists:
          "Hardcoding filter values inside procedures makes them uselessly rigid, while concatenating raw strings invites SQL injection. Typed parameters with optional defaults make one procedure reusable across callers cleanly.",
        howItWorks:
          "1. **Strong Type Checking**: Callers must pass values coercible to the declared SQL data types (`INT`, `NUMERIC`, `TEXT`).\n2. **Bind-Parameter Safety**: Inside SQL statements (`WHERE dept = p_dept`), parameters act like prepared-statement bind variables—never interpolated as executable SQL text.\n3. **Default Arguments**: Parameters declared with `DEFAULT val` (or `= val`) can be omitted by callers, provided defaulted parameters appear at the end (or callers use named notation `p_limit => 10`).",
        keyDetails: [
          "**Positional vs Named Passing**: `CALL sp_report('IT', 10)` uses positional binding; `CALL sp_report(p_limit => 10, p_dept => 'IT')` uses named notation.",
          "**SQL Injection Immunity**: Using parameters in `WHERE col = p_val` treats user strings strictly as literals (only dynamic `EXECUTE string` can re-introduce injection!)."
        ],
        workedExample: {
          title: "Parameterized Department Raise Procedure With Default Rate",
          scenario:
            "`sp_give_raise(p_dept VARCHAR, p_pct NUMERIC DEFAULT 5.0)` raises salaries in `p_dept` by `p_pct` percent.",
          expectedOutcome:
            "`CALL sp_give_raise('IT')` applies the default `5.0%` raise; `CALL sp_give_raise('HR', 10.0)` overrides default to `10.0%`."
        },
        visual: {
          title: "Positional vs Named Parameter Binding & Defaults",
          caption: "Named binding lets callers skip middle defaults safely while positional binding relies strictly on order.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "call1",
                title: "CALL sp_give_raise('IT')",
                subtitle: "Positional + Default",
                items: ["p_dept <- 'IT'", "p_pct <- 5.0 (DEFAULT)"],
                tone: "accent"
              },
              {
                id: "call2",
                title: "CALL sp_give_raise(p_pct => 10, p_dept => 'HR')",
                subtitle: "Named Notation",
                items: ["Order independent!", "p_dept <- 'HR', p_pct <- 10"],
                tone: "success"
              },
              {
                id: "exec",
                title: "Safe Bind Execution",
                subtitle: "Zero SQL Injection",
                items: ["WHERE dept = :p_dept", "Bound as literal value"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "call1", to: "exec", label: "Binds defaults" },
              { from: "call2", to: "exec", label: "Binds by name" }
            ]
          },
          components: [
            { label: "Default Trailing Rule", desc: "Required parameters must precede optional `DEFAULT` parameters." },
            { label: "Parameter Naming Prefix", desc: "Prefixing `p_` (e.g., `p_dept`) prevents column-name ambiguity in `WHERE dept = p_dept`!" }
          ],
          walkthroughSteps: [
            "Declare `(p_dept VARCHAR, p_pct NUMERIC DEFAULT 5.0)`.",
            "Calling with 1 argument binds `'IT'` to `p_dept` and falls back to `5.0` for `p_pct`.",
            "SQL engine binds `p_dept` and `p_pct` safely as typed literals—never raw string concatenation."
          ]
        },
        examples: [
          {
            title: "Procedure With Default Parameter & Naming Best Practice",
            description: "Prefix parameters with p_ so they never collide with table column names.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_give_raise(
  p_dept VARCHAR,
  p_pct NUMERIC DEFAULT 5.0
)
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE Employees
  SET salary = salary * (1 + p_pct / 100.0)
  WHERE dept = p_dept;
END;
$$;

-- Uses default 5.0%:
CALL sp_give_raise('IT');`,
            output: `CREATE PROCEDURE
CALL (IT employees updated by +5.0%)`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ parameter binding",
          space: "$O(1)$ per parameter on routine call frame",
          notes: "Avoid naming a parameter the exact same name as a table column (e.g. `dept`), which causes `WHERE dept = dept` (always TRUE) bugs!"
        },
        prosCons: {
          advantages: [
            "Eliminates SQL injection when bound in static SQL statements",
            "Default values maintain backward compatibility when adding optional arguments"
          ],
          disadvantages: [
            "Name collisions between un-prefixed parameters and table columns cause subtle bugs in some dialects"
          ],
          useCases: [
            "Reusable operational procedures with optional flags/limits"
          ]
        },
        examPoints: [
          "Classic bug: naming a parameter `dept` and writing `WHERE dept = dept` resolves both sides to the table column (or both to the parameter!), updating EVERY row! Always prefix parameters (`p_dept`).",
          "Using typed parameters protects against SQL injection unless dynamic string concatenation (`EXECUTE 'SELECT ... ' || p_input`) is used inside."
        ],
        relatedConceptIds: ["dbms-sql-proc-in-out-inout", "dbms-sql-proc-create", "dbms-sql-proc-calling"],
        quickRevision: [
          {
            id: "qr-spp-1",
            type: "Technical",
            question: "Why should procedure parameters use a prefix like `p_dept` instead of matching the column name `dept`?",
            answer: "To prevent name shadowing where `WHERE dept = dept` silently evaluates as column = column (TRUE for all rows) or parameter = parameter.",
            explanation: "Prefixing parameters (`p_`) and local variables (`v_`) eliminates column-identifier ambiguity."
          },
          {
            id: "qr-spp-2",
            type: "Conceptual",
            question: "Do stored procedure parameters automatically prevent SQL injection if you build a SQL string using `EXECUTE 'DELETE FROM ' || p_tbl`?",
            answer: "No; dynamic string concatenation re-introduces SQL injection even inside a stored procedure.",
            explanation: "Static parameterized queries are safe; dynamic SQL must still quote identifiers (`quote_ident`) or bind values via `USING`."
          }
        ]
      },
      {
        id: "dbms-sql-proc-in-out-inout",
        title: "Parameter Modes: IN, OUT, and INOUT",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Parameter Passing Modes",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Stored procedure parameters operate in three modes: **`IN`** (default, read-only input passed by value), **`OUT`** (write-only output returned back to the caller), and **`INOUT`** (read-write bidirectional variable passed in and mutated back).",
        whyItExists:
          "Unlike functions that return a single value via `RETURN`, procedures often need to hand back multiple status values—such as `out_new_balance`, `out_tx_id`, or an error code—directly into caller variables.",
        howItWorks:
          "1. **`IN` (Default)**: Receives a value from the caller; modifying an `IN` parameter inside the body (if allowed) does NOT affect the caller's variable (and in PostgreSQL `IN` params are strictly read-only constants).\n2. **`OUT`**: Starts uninitialized (`NULL`) inside the procedure; whatever value the procedure assigns to it is copied back to the caller's variable upon return.\n3. **`INOUT`**: Carries an initial value *into* the procedure, can be read and reassigned inside the body, and passes the modified value *back* to the caller.",
        keyDetails: [
          "**`IN` Is Default**: Omitting the mode keyword always defaults to `IN`.",
          "**Caller Variable Requirement**: For `OUT` and `INOUT`, callers must pass a variable/placeholder (not a literal like `100`!), e.g., `CALL sp_calc(500, v_tax)`.",
          "**Multiple Outputs**: A single procedure can declare multiple `OUT` parameters to return several scalar metrics simultaneously."
        ],
        workedExample: {
          title: "Testing IN, OUT, and INOUT Together in One Procedure",
          scenario:
            "`sp_adjust(IN p_bonus INT, OUT p_msg TEXT, INOUT p_bal INT)` adds `p_bonus` to `p_bal` and sets `p_msg = 'OK'`. Caller invokes with `p_bonus = 200`, `v_msg = NULL`, `v_bal = 1000`.",
          expectedOutcome:
            "On return: `v_bal` becomes `1200` (`INOUT`), `v_msg` becomes `'OK'` (`OUT`), and `p_bonus` stays `200` (`IN`)."
        },
        visual: {
          title: "Data Flow Across IN, OUT, and INOUT Parameter Modes",
          caption: "IN flows caller -> proc only; OUT flows proc -> caller only; INOUT flows both ways.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "in",
                title: "IN p_bonus = 200",
                subtitle: "Caller -> Procedure",
                items: ["Read inside procedure", "Cannot mutate caller var", "Literals allowed (200)"],
                tone: "neutral"
              },
              {
                id: "out",
                title: "OUT p_msg",
                subtitle: "Procedure -> Caller",
                items: ["Starts NULL inside proc", "Assigned 'OK' -> returned", "Caller must pass var"],
                tone: "accent"
              },
              {
                id: "inout",
                title: "INOUT p_bal (1000 -> 1200)",
                subtitle: "Caller <-> Procedure",
                items: ["Reads 1000 on entry", "Updates to 1200 on exit", "Caller sees 1200"],
                tone: "success"
              }
            ],
            links: [
              { from: "in", to: "out", label: "Processed in body" },
              { from: "out", to: "inout", label: "Returned on END" }
            ]
          },
          components: [
            { label: "IN Mode", desc: "One-way read-only input (`p_bonus = 200`)." },
            { label: "OUT Mode", desc: "One-way output returning `'OK'` without reading initial caller value." },
            { label: "INOUT Mode", desc: "Bidirectional state update (`1000 -> 1200`)." }
          ],
          walkthroughSteps: [
            "Caller passes literal `200` (`IN`), placeholder `NULL` (`OUT`), and variable `v_bal = 1000` (`INOUT`).",
            "Inside `sp_adjust`: `p_bal := p_bal + p_bonus` computes `1200`; `p_msg := 'OK'`.",
            "On return, caller receives `v_msg = 'OK'` and `v_bal = 1200`."
          ]
        },
        examples: [
          {
            title: "Procedure Demonstrating IN, OUT, and INOUT Modes (PostgreSQL)",
            description: "Compute updated balance and status message using all three modes.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_adjust(
  IN p_bonus INT,
  OUT p_msg TEXT,
  INOUT p_bal INT
)
LANGUAGE plpgsql AS $$
BEGIN
  p_bal := p_bal + p_bonus;
  p_msg := 'OK';
END;
$$;

-- Calling with positional placeholders:
CALL sp_adjust(200, NULL, 1000);`,
            output: `p_msg | p_bal
------+------
OK    | 1200`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ call-by-value / copy-in-copy-out parameter handling",
          space: "$O(1)$ per scalar parameter",
          notes: "Note: SQL Server uses `OUTPUT` keyword for both `OUT` and `INOUT` (with caller also specifying `OUTPUT`)."
        },
        prosCons: {
          advantages: [
            "Allows returning multiple typed values (`OUT`) without building a temp table",
            "`INOUT` supports clean accumulator/counter updates across calls"
          ],
          disadvantages: [
            "Syntax differs between PostgreSQL (`CALL p(200, NULL, 1000)`), MySQL (`CALL p(200, @m, @b)`), and T-SQL (`EXEC p 200, @m OUTPUT`)"
          ],
          useCases: [
            "Returning generated primary keys (`OUT new_order_id`) and validation codes (`OUT status_msg`)"
          ]
        },
        comparisonTable: {
          title: "IN vs OUT vs INOUT Comparison",
          headers: ["Mode", "Data Direction", "Initial Value Inside Proc", "Can Pass Literal?"],
          rows: [
            ["`IN` (Default)", "Caller -> Proc", "Caller's value", "Yes (`200`)"],
            ["`OUT`", "Proc -> Caller", "`NULL` (uninitialized)", "No in MySQL/T-SQL (needs `@var`); `NULL` placeholder in Postgres"],
            ["`INOUT`", "Caller <-> Proc", "Caller's variable value", "No in MySQL/T-SQL (needs `@var`)"]
          ]
        },
        examPoints: [
          "Default parameter mode in SQL procedures is **`IN`**.",
          "`OUT` starts as `NULL` inside the procedure regardless of what the caller's variable previously held; `INOUT` preserves the caller's initial value on entry."
        ],
        relatedConceptIds: ["dbms-sql-proc-params", "dbms-sql-proc-calling", "dbms-sql-proc-vs-func"],
        quickRevision: [
          {
            id: "qr-mode-1",
            type: "Output-Based",
            question: "Caller sets `v = 50` and passes `v` to an `OUT p_x INT` parameter. Inside the procedure, before assigning anything to `p_x`, what is `p_x`'s value?",
            answer: "`NULL`.",
            explanation: "`OUT` is write-only output; the caller's prior value (`50`) is NOT passed into the procedure (unlike `INOUT`)."
          },
          {
            id: "qr-mode-2",
            type: "Comparison",
            question: "Which parameter mode must you use if the procedure needs to read the caller's initial value AND send back a modified value in the same parameter?",
            answer: "`INOUT`.",
            explanation: "`IN` only reads; `OUT` only writes; `INOUT` both reads on entry and writes back on exit."
          }
        ]
      },
      {
        id: "dbms-sql-proc-conditionals",
        title: "Procedural Conditionals (IF / ELSIF / ELSE & CASE)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Control Flow",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Procedural conditionals** (`IF ... THEN ... ELSIF ... ELSE ... END IF` and procedural `CASE ... END CASE`) control statement-level execution paths inside stored procedures and triggers—unlike the SQL expression `CASE ... END` inside `SELECT`.",
        whyItExists:
          "Validating inputs, branching between VIP vs standard pricing workflows, and checking whether a previous `UPDATE` affected any rows (`IF NOT FOUND`) require imperative statement branching.",
        howItWorks:
          "1. **Boolean Evaluation**: Conditions evaluate under SQL 3-valued logic (`TRUE`, `FALSE`, `UNKNOWN`); only `TRUE` enters the `THEN` branch—both `FALSE` and `NULL` skip to `ELSIF`/`ELSE`!\n2. **`ELSIF` Spelling**: Watch out for dialect spellings: PostgreSQL/Oracle use `ELSIF`, MySQL uses `ELSEIF`, and SQL Server uses `ELSE IF`.\n3. **Procedural `CASE` vs Expression `CASE`**: Procedural `CASE` executes full SQL statements inside `WHEN` branches and ends with `END CASE;` (raising `CASE_NOT_FOUND` in PL/pgSQL if no `ELSE` matches!).",
        keyDetails: [
          "**`NULL` Skips `IF`**: `IF v_x > 0` skips to `ELSE` when `v_x` is `NULL`.",
          "**`END IF` Required**: Both PL/pgSQL and MySQL terminate `IF` blocks with `END IF;`.",
          "**`ELSE` Safety in Procedural `CASE`**: Always include an `ELSE` branch in procedural `CASE ... END CASE` to avoid runtime `CASE_NOT_FOUND` exceptions."
        ],
        workedExample: {
          title: "Tiered Discount Assignment Using IF / ELSIF / ELSE",
          scenario:
            "Procedure `sp_calc_discount(p_amt NUMERIC, OUT p_disc NUMERIC)` grants `20%` if `p_amt >= 1000`, `10%` if `p_amt >= 500`, else `0%`.",
          expectedOutcome:
            "Input `1200` takes branch 1 (`240`); input `600` takes branch 2 (`60`); input `NULL` or `200` falls into `ELSE` (`0`)."
        },
        visual: {
          title: "IF / ELSIF / ELSE Control-Flow Branching",
          caption: "Only the first TRUE branch runs; NULL conditions bypass THEN/ELSIF and fall into ELSE.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "c1",
                title: "IF p_amt >= 1000 THEN",
                subtitle: "Branch 1 (p_amt = 1200)",
                items: ["TRUE -> p_disc := p_amt * 0.20 (240)"],
                tone: "success"
              },
              {
                id: "c2",
                title: "ELSIF p_amt >= 500 THEN",
                subtitle: "Branch 2 (p_amt = 600)",
                items: ["TRUE -> p_disc := p_amt * 0.10 (60)"],
                tone: "accent"
              },
              {
                id: "c3",
                title: "ELSE (Fallback for < 500 or NULL)",
                subtitle: "Branch 3 (p_amt = 200 or NULL)",
                items: ["p_disc := 0", "END IF;"],
                tone: "warn"
              }
            ],
            links: [
              { from: "c1", to: "c2", label: "If FALSE / NULL" },
              { from: "c2", to: "c3", label: "If FALSE / NULL" }
            ]
          },
          components: [
            { label: "Short-Circuit Chain", desc: "Once one `IF`/`ELSIF` branch matches, remaining branches are skipped." },
            { label: "NULL Safety", desc: "`NULL >= 1000` is `UNKNOWN`, so `NULL` safely lands in `ELSE`." }
          ],
          walkthroughSteps: [
            "Test `p_amt = 1200`: `1200 >= 1000` is TRUE -> sets `p_disc = 240`, jumps past `END IF`.",
            "Test `p_amt = 600`: branch 1 is FALSE -> checks `600 >= 500` (TRUE) -> sets `p_disc = 60`.",
            "Test `p_amt = NULL`: both comparisons evaluate to `UNKNOWN` -> falls into `ELSE` -> sets `p_disc = 0`."
          ]
        },
        examples: [
          {
            title: "IF / ELSIF / ELSE Inside a Stored Procedure",
            description: "Branch on order amount to compute discount safely.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_calc_discount(
  IN p_amt NUMERIC,
  OUT p_disc NUMERIC
)
LANGUAGE plpgsql AS $$
BEGIN
  IF p_amt >= 1000 THEN
    p_disc := p_amt * 0.20;
  ELSIF p_amt >= 500 THEN
    p_disc := p_amt * 0.10;
  ELSE
    p_disc := 0;
  END IF;
END;
$$;`,
            output: `CALL sp_calc_discount(600, NULL) -> p_disc: 60.00`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ branch evaluation",
          space: "$O(1)$",
          notes: "Order conditions from most restrictive/likely to least restrictive."
        },
        prosCons: {
          advantages: [
            "Allows conditionally running completely different DML statements or raising errors"
          ],
          disadvantages: [
            "Dialect keyword quirks (`ELSIF` vs `ELSEIF` vs `ELSE IF`) reduce portability"
          ],
          useCases: [
            "Input validation guards, tiered business rules, `IF NOT FOUND` branching"
          ]
        },
        examPoints: [
          "In procedural SQL, `END IF;` terminates `IF` blocks, whereas `END CASE;` terminates procedural `CASE` statements (expression `CASE` inside `SELECT` ends with `END`).",
          "PostgreSQL & Oracle spell it **`ELSIF`**, MySQL spells it **`ELSEIF`**, and SQL Server writes **`ELSE IF`**."
        ],
        relatedConceptIds: ["dbms-sql-proc-loops", "dbms-sql-proc-exceptions", "dbms-sql-proc-create"],
        quickRevision: [
          {
            id: "qr-cond-1",
            type: "Output-Based",
            question: "If `v_age` is `NULL`, which branch runs in `IF v_age < 18 THEN ... ELSIF v_age >= 18 THEN ... ELSE ... END IF;`?",
            answer: "The `ELSE` branch.",
            explanation: "Both `NULL < 18` and `NULL >= 18` evaluate to `UNKNOWN` (not `TRUE`), so execution falls through to `ELSE`."
          },
          {
            id: "qr-cond-2",
            type: "Comparison",
            question: "What is the structural difference between `CASE` inside a `SELECT` query and procedural `CASE` inside PL/pgSQL?",
            answer: "Query `CASE` returns an expression value and ends with `END`; procedural `CASE` executes statements and ends with `END CASE;`.",
            explanation: "Procedural `CASE` also throws a runtime error if no `WHEN` matches and `ELSE` is omitted."
          }
        ]
      },
      {
        id: "dbms-sql-proc-loops",
        title: "Procedural Loops (LOOP, WHILE, FOR & Cursor Iteration)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Control Flow & Batching",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Procedural loops** (`LOOP ... EXIT WHEN`, `WHILE ... LOOP`, `FOR i IN a..b`, and `FOR rec IN query`) repeatedly execute SQL or variable operations inside stored procedures when set-based SQL alone cannot express sequential state or chunked commits.",
        whyItExists:
          "Deleting 50 million archival rows in a single `DELETE` locks the table and bloats the transaction log/WAL; looping in batches of 10,000 rows with intermediate commits (or running iterative simulations) keeps production online.",
        howItWorks:
          "1. **Unconditional `LOOP` + `EXIT WHEN`**: Runs until an explicit `EXIT WHEN cond;` breaks out (like `do-while`).\n2. **`WHILE cond LOOP`**: Pre-test loop checking condition before each iteration.\n3. **`FOR` Range / Query Loop**: Automatically declares and iterates an integer counter (`FOR i IN 1..5`) or streams rows from a cursor (`FOR rec IN SELECT ...`) without manual `OPEN/FETCH/CLOSE`!\n4. **`CONTINUE` / `EXIT`**: `CONTINUE` skips to next iteration; `EXIT` breaks out cleanly.",
        keyDetails: [
          "**Set-Based First Rule**: Always prefer single set-based `UPDATE`/`INSERT` over row-by-row loops ('RBAR' — Row-By-Agonizing-Row) unless batching commits or walking sequential dependencies.",
          "**Implicit Cursor `FOR`**: `FOR r IN SELECT ... LOOP` opens, fetches, and closes the cursor automatically, preventing cursor leaks."
        ],
        workedExample: {
          title: "Computing Triangular Sum 1..4 With WHILE Loop",
          scenario:
            "Procedure `sp_sum_to_n(IN p_n INT, OUT p_sum INT)` uses `WHILE v_i <= p_n` starting from `v_i = 1, p_sum = 0` for `p_n = 4`.",
          expectedOutcome:
            "Iterations: `i=1 -> sum=1`, `i=2 -> sum=3`, `i=3 -> sum=6`, `i=4 -> sum=10`, `i=5` terminates loop and outputs `10`."
        },
        visual: {
          title: "WHILE Loop State Trace (p_n = 4)",
          caption: "Condition v_i <= 4 is checked before every iteration; loop exits when v_i reaches 5.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init",
                statusNote: "v_i = 1 <= 4 (Enter)",
                cells: [
                  { label: "v_i = 1", highlight: "accent" },
                  { label: "p_sum = 0", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Iter 1 -> 2",
                statusNote: "sum += 1 (1), then sum += 2 (3)",
                cells: [
                  { label: "v_i = 3", highlight: "accent" },
                  { label: "p_sum = 3", highlight: "success" }
                ]
              },
              {
                stepTitle: "Iter 3 -> 4",
                statusNote: "sum += 3 (6), then sum += 4 (10)",
                cells: [
                  { label: "v_i = 5", highlight: "accent" },
                  { label: "p_sum = 10", highlight: "success" }
                ]
              },
              {
                stepTitle: "Exit Check (5 <= 4 is FALSE)",
                statusNote: "Loop terminates, emits p_sum = 10",
                cells: [
                  { label: "DONE -> 10", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Pre-Test Guard", desc: "`WHILE v_i <= p_n` prevents running if `p_n = 0`." },
            { label: "Counter Increment", desc: "`v_i := v_i + 1` ensures termination (no infinite loop)." }
          ],
          walkthroughSteps: [
            "Initialize `v_i := 1` and `p_sum := 0` before entering `WHILE`.",
            "On iterations 1..4, accumulate `p_sum := p_sum + v_i` and increment `v_i`.",
            "At `v_i = 5`, `5 <= 4` is FALSE -> exit loop and return `p_sum = 10`."
          ]
        },
        examples: [
          {
            title: "WHILE Loop and Chunked Batch Cleanup Pattern",
            description: "Sum 1..N with WHILE, and demonstrate batched archive cleanup.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_sum_to_n(IN p_n INT, OUT p_sum INT)
LANGUAGE plpgsql AS $$
DECLARE
  v_i INT := 1;
BEGIN
  p_sum := 0;
  WHILE v_i <= p_n LOOP
    p_sum := p_sum + v_i;
    v_i := v_i + 1;
  END LOOP;
END;
$$;`,
            output: `CALL sp_sum_to_n(4, NULL) -> p_sum: 10`
          }
        ],
        complexity: {
          timeAverage: "$O(K)$ iterations ($O(K \\cdot C)$ if each iteration runs a query of cost $C$)",
          space: "$O(1)$ loop variables",
          notes: "Executing an `UPDATE` inside a loop $N$ times triggers $N$ query-engine cycles; prefer single set-based SQL whenever possible."
        },
        prosCons: {
          advantages: [
            "Enables chunked batch processing (`COMMIT` every 10k rows) avoiding giant lock/WAL spikes",
            "Clean cursor streaming via `FOR rec IN SELECT ...`"
          ],
          disadvantages: [
            "Row-by-row loops ('RBAR') are often 10x–100x slower than set-based SQL joins/aggregates"
          ],
          useCases: [
            "Chunked archive purges/backfills, iterative convergence algorithms, multi-step cursor tasks"
          ]
        },
        examPoints: [
          "Avoid row-by-row cursor loops when a single set-based `UPDATE` or window query works—set-based SQL lets the optimizer parallelize and hash-join.",
          "In PL/pgSQL, `FOR i IN 1..5 LOOP` is inclusive on both ends (`1, 2, 3, 4, 5`), and `REVERSE 5..1` counts down."
        ],
        relatedConceptIds: ["dbms-sql-proc-conditionals", "dbms-sql-proc-exceptions", "dbms-sql-recursive-cte"],
        quickRevision: [
          {
            id: "qr-loop-1",
            type: "Output-Based",
            question: "How many times does `FOR i IN 1..5 LOOP ... END LOOP;` execute in PL/pgSQL?",
            answer: "5 times (`i = 1, 2, 3, 4, 5`).",
            explanation: "Both bounds in `1..5` are inclusive."
          },
          {
            id: "qr-loop-2",
            type: "Scenario",
            question: "Why might a DBA deliberately use a `WHILE` loop deleting 5,000 rows per iteration instead of one `DELETE FROM Logs WHERE created_at < '2024-01-01'`?",
            answer: "To avoid holding massive row locks, exhausting undo/WAL space, and blocking concurrent traffic.",
            explanation: "Chunked loop commits release locks and bound WAL growth per batch."
          }
        ]
      },
      {
        id: "dbms-sql-proc-exceptions",
        title: "Exception Handling in Stored Procedures",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Error Recovery & Subtransactions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Exception handling** (`EXCEPTION WHEN ... THEN` in PL/pgSQL/PL/SQL, `TRY ... CATCH` in T-SQL, `DECLARE HANDLER` in MySQL) intercepts runtime SQL errors (duplicate keys, division by zero, `NO_DATA_FOUND`) inside a procedure so the routine can recover, log, or raise a clean domain error.",
        whyItExists:
          "An unhandled `unique_violation` or `division_by_zero` abruptly aborts the entire stored procedure and rolls back all work, exposing cryptic internal table constraints to end users.",
        howItWorks:
          "1. **Guarded Block**: Statements inside `BEGIN ... EXCEPTION ... END` execute inside an implicit **savepoint (subtransaction)** in PostgreSQL.\n2. **Trap Match**: If a runtime error matches a named SQLSTATE (`unique_violation`, `foreign_key_violation`, `division_by_zero`, `OTHERS`), control jumps immediately to that handler.\n3. **Partial Rollback**: In PostgreSQL, entering `EXCEPTION` automatically rolls back ONLY the uncommitted changes made inside that `BEGIN` block—keeping prior work intact!\n4. **`RAISE` / `THROW`**: Handlers can log the error (`GET STACKED DIAGNOSTICS`) or re-throw a friendly custom message.",
        keyDetails: [
          "**Savepoint Cost (PostgreSQL)**: Entering an `EXCEPTION` block creates a subtransaction (`SAVEPOINT`); avoid wrapping tight 1M-row loops inside `BEGIN ... EXCEPTION` unnecessarily.",
          "**`WHEN OTHERS` Last**: Catch-all `OTHERS` must be the final handler and should log diagnostics rather than swallowing errors silently."
        ],
        workedExample: {
          title: "Graceful Duplicate-Key Handling on User Registration",
          scenario:
            "`Users(uid PK, email UNIQUE)` already has `(1, 'asha@revizo.dev')`. Procedure `sp_add_user(2, 'asha@revizo.dev')` tries to insert a duplicate email.",
          expectedOutcome:
            "`INSERT` throws `unique_violation` (`23505`). The `EXCEPTION WHEN unique_violation` handler catches it, sets `p_status = 'DUPLICATE_EMAIL'`, and exits cleanly without crashing."
        },
        visual: {
          title: "BEGIN ... EXCEPTION Subtransaction & Catch Flow",
          caption: "When INSERT triggers SQLSTATE 23505 (unique_violation), PostgreSQL rolls back the block's savepoint and runs the handler.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "try",
                title: "BEGIN (Implicit Savepoint Created)",
                subtitle: "Attempt INSERT INTO Users",
                items: ["(2, 'asha@revizo.dev') collides with existing email!"],
                tone: "neutral"
              },
              {
                id: "err",
                title: "SQLSTATE 23505: unique_violation",
                subtitle: "Block aborted -> Savepoint rolled back",
                items: ["Jumps directly to matching EXCEPTION handler"],
                tone: "error"
              },
              {
                id: "catch",
                title: "EXCEPTION WHEN unique_violation THEN",
                subtitle: "Graceful Recovery",
                items: ["p_status := 'DUPLICATE_EMAIL';", "Procedure returns cleanly"],
                tone: "success"
              }
            ],
            links: [
              { from: "try", to: "err", label: "Constraint Fails" },
              { from: "err", to: "catch", label: "Matched Handler" }
            ]
          },
          components: [
            { label: "Implicit Savepoint", desc: "Undoes partial writes inside the failing `BEGIN` block while preserving outer work." },
            { label: "Named SQLSTATE", desc: "Targeting `unique_violation` avoids masking unrelated bugs like syntax/disk errors." }
          ],
          walkthroughSteps: [
            "Enter `BEGIN` block; PostgreSQL establishes an internal subtransaction savepoint.",
            "Execute `INSERT`: unique index detects `'asha@revizo.dev'` already exists and raises `unique_violation`.",
            "Engine rolls back the block's subtransaction, jumps to `WHEN unique_violation`, sets `p_status := 'DUPLICATE_EMAIL'`, and exits."
          ]
        },
        examples: [
          {
            title: "Catching unique_violation & Raising Custom Errors (PL/pgSQL)",
            description: "Handle duplicate constraint errors cleanly using EXCEPTION.",
            language: "sql",
            code: `CREATE OR REPLACE PROCEDURE sp_add_user(
  IN p_uid INT,
  IN p_email TEXT,
  OUT p_status TEXT
)
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO Users(uid, email) VALUES (p_uid, p_email);
  p_status := 'CREATED';
EXCEPTION
  WHEN unique_violation THEN
    p_status := 'DUPLICATE_EMAIL';
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Unexpected error: %', SQLERRM;
END;
$$;`,
            output: `CALL sp_add_user(2, 'asha@revizo.dev', NULL) -> p_status: DUPLICATE_EMAIL`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ handler dispatch; subtransaction XID overhead in PostgreSQL if triggered",
          space: "$O(1)$ savepoint state",
          notes: "For high-throughput duplicate inserts, `INSERT ... ON CONFLICT DO NOTHING` is much faster than catching `unique_violation` in an exception loop."
        },
        prosCons: {
          advantages: [
            "Prevents unhandled constraint failures from crashing batch jobs",
            "Translates cryptic DB errors into clean business status codes"
          ],
          disadvantages: [
            "Heavy use of `EXCEPTION` blocks inside large loops allocates millions of subtransaction IDs in PostgreSQL",
            "Overbroad `WHEN OTHERS` without re-raising can silently hide critical bugs"
          ],
          useCases: [
            "Idempotent API procedures, audit-logging failed batch rows, domain validation checks"
          ]
        },
        examPoints: [
          "In PostgreSQL, entering a `BEGIN ... EXCEPTION` block creates an implicit **savepoint**; on error, changes inside that block roll back cleanly while the outer transaction survives.",
          "Prefer `INSERT ... ON CONFLICT` / `MERGE` over `EXCEPTION WHEN unique_violation` in bulk loops to avoid subtransaction overhead."
        ],
        relatedConceptIds: ["dbms-sql-proc-conditionals", "dbms-sql-proc-loops", "dbms-sql-proc-intro"],
        quickRevision: [
          {
            id: "qr-exc-1",
            type: "Technical",
            question: "In a bulk loop inserting 100,000 rows in PostgreSQL, why is `INSERT ... ON CONFLICT DO NOTHING` preferred over catching `unique_violation` inside an `EXCEPTION` block?",
            answer: "Each `EXCEPTION` block creates an expensive subtransaction/savepoint, whereas `ON CONFLICT` handles duplicates natively in one statement with zero subtransaction overhead.",
            explanation: "Subtransaction XID exhaustion can even degrade PostgreSQL MVCC visibility performance."
          },
          {
            id: "qr-exc-2",
            type: "Conceptual",
            question: "What happens to an `UPDATE` statement executed *before* a failing `BEGIN ... EXCEPTION` block when the `EXCEPTION` handler catches the error?",
            answer: "The earlier `UPDATE` remains intact; only operations inside the failing `BEGIN ... EXCEPTION` block roll back.",
            explanation: "The handler isolates rollback strictly to the guarded block's savepoint."
          }
        ]
      },
      {
        id: "dbms-sql-proc-calling",
        title: "Calling Stored Procedures (CALL, EXEC & Transaction Rules)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Procedure Invocation",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Stored procedures are invoked as standalone commands using **`CALL proc_name(...)`** (SQL standard, PostgreSQL 11+, MySQL, Oracle 12c+) or **`EXEC[UTE] proc_name ...`** (SQL Server T-SQL)—never inside a `SELECT` expression list.",
        whyItExists:
          "Understanding how each DBMS invokes procedures, captures `OUT` parameters, and handles implicit vs explicit transactions prevents syntax errors and accidental uncommitted/auto-committed mutations.",
        howItWorks:
          "1. **Standard `CALL` (PostgreSQL / MySQL)**: `CALL sp_transfer(1, 2, 500);` runs outside `SELECT`.\n2. **Reading `OUT` Values**:\n   - **PostgreSQL**: Returns `OUT`/`INOUT` values as a single result row from `CALL` (`CALL sp_adjust(200, NULL, 1000)`).\n   - **MySQL**: Passes session variables (`CALL sp_adjust(200, @msg, @bal); SELECT @msg, @bal;`).\n   - **SQL Server**: `EXEC sp_adjust 200, @msg OUTPUT, @bal OUTPUT;`.\n3. **Transaction Context**: If called inside an explicit `BEGIN ... COMMIT` block, a procedure generally cannot issue its own `COMMIT`/`ROLLBACK` (PostgreSQL raises `invalid_transaction_termination`).",
        keyDetails: [
          "**Cannot Use Inside `SELECT` / `WHERE`**: Unlike functions, `SELECT sp_transfer(1, 2, 500)` is invalid syntax.",
          "**Privilege Check**: Caller needs `EXECUTE` permission on the procedure (`GRANT EXECUTE ON PROCEDURE ...`)."
        ],
        workedExample: {
          title: "Invoking a Procedure With OUT/INOUT Parameters Across Dialects",
          scenario:
            "Invoke `sp_adjust(IN p_bonus, OUT p_msg, INOUT p_bal)` with `bonus = 200` and `bal = 1000`.",
          expectedOutcome:
            "PostgreSQL executes `CALL sp_adjust(200, NULL, 1000)` returning `('OK', 1200)`. MySQL sets `@b = 1000; CALL sp_adjust(200, @m, @b); SELECT @m, @b;`."
        },
        visual: {
          title: "Invocation & OUT-Capture Across Major SQL Engines",
          caption: "Procedures run via standalone CALL or EXEC statements, never embedded inside SELECT queries.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "pg",
                title: "PostgreSQL / ANSI SQL",
                subtitle: "CALL Keyword",
                items: ["CALL sp_adjust(200, NULL, 1000);", "Returns OUT/INOUT row directly"],
                tone: "accent"
              },
              {
                id: "my",
                title: "MySQL 8+",
                subtitle: "Session @Variables",
                items: ["SET @b = 1000;", "CALL sp_adjust(200, @m, @b);", "SELECT @m, @b;"],
                tone: "success"
              },
              {
                id: "tsql",
                title: "SQL Server (T-SQL)",
                subtitle: "EXEC + OUTPUT",
                items: ["EXEC sp_adjust 200, @m OUTPUT, @b OUTPUT;"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "pg", to: "my", label: "Different OUT syntax" },
              { from: "my", to: "tsql", label: "EXEC keyword" }
            ]
          },
          components: [
            { label: "Standalone Statement", desc: "Always invoked at top level via `CALL` or `EXEC`, never inside `WHERE`." },
            { label: "Transaction Scope", desc: "Top-level `CALL` allows internal `COMMIT` in PostgreSQL; nested `BEGIN...CALL` forbids it." }
          ],
          walkthroughSteps: [
            "Ensure caller holds `EXECUTE` privilege on `sp_adjust`.",
            "In PostgreSQL, run `CALL sp_adjust(200, NULL, 1000);` -> receives `('OK', 1200)`.",
            "In MySQL, initialize `@b = 1000`, run `CALL sp_adjust(200, @m, @b);`, then `SELECT @m, @b;`."
          ]
        },
        examples: [
          {
            title: "Calling Procedures in PostgreSQL & MySQL",
            description: "Invoke procedures with positional/named args and capture outputs.",
            language: "sql",
            code: `-- PostgreSQL (top-level CALL)
CALL sp_transfer(1, 2, 500);
CALL sp_adjust(p_bonus => 200, p_msg => NULL, p_bal => 1000);

-- MySQL (session @variables for OUT/INOUT)
SET @bal = 1000;
CALL sp_adjust(200, @msg, @bal);
SELECT @msg, @bal;`,
            output: `p_msg | p_bal
------+------
OK    | 1200`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ dispatch overhead + inner statement cost",
          space: "$O(1)$ call frame",
          notes: "Avoid calling `COMMIT` inside a procedure if it might be wrapped inside a caller's transaction block."
        },
        prosCons: {
          advantages: [
            "Explicit `CALL`/`EXEC` clearly distinguishes side-effecting commands from pure query expressions"
          ],
          disadvantages: [
            "Cannot compose output directly into `SELECT ... JOIN ...` pipelines (use a Table-Valued Function for that)"
          ],
          useCases: [
            "API endpoint execution, scheduled batch runs (`CALL sp_nightly_cleanup()`)"
          ]
        },
        examPoints: [
          "Stored Procedures are invoked via **`CALL`** (Standard/Postgres/MySQL) or **`EXEC`** (SQL Server)—they CANNOT be called inside a `SELECT` or `WHERE` clause.",
          "To return a table directly inside `FROM (...)` or `SELECT ...`, use a **Function**, not a Stored Procedure."
        ],
        relatedConceptIds: ["dbms-sql-proc-in-out-inout", "dbms-sql-proc-vs-func", "dbms-sql-proc-create"],
        quickRevision: [
          {
            id: "qr-call-1",
            type: "Technical",
            question: "Is `SELECT sp_transfer(1, 2, 500);` valid SQL for invoking a Stored Procedure?",
            answer: "No; Stored Procedures must be invoked with `CALL` (or `EXEC` in SQL Server), not inside a `SELECT` query.",
            explanation: "Only Functions can appear inline inside `SELECT`, `WHERE`, or `JOIN` expressions."
          },
          {
            id: "qr-call-2",
            type: "Output-Based",
            question: "In PostgreSQL, if `sp_job()` executes `COMMIT;` inside its body, what happens when you run `BEGIN; CALL sp_job(); COMMIT;`?",
            answer: "A runtime error (`invalid_transaction_termination`: cannot commit/rollback inside an active outer transaction block).",
            explanation: "A procedure can manage transactions only when invoked at the top level outside an explicit `BEGIN` block."
          }
        ]
      },
      {
        id: "dbms-sql-proc-vs-func",
        title: "Stored Procedure vs User-Defined Function (UDF)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Procedures vs Functions",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Comparing **Stored Procedures** (`CREATE PROCEDURE`) and **User-Defined Functions** (`CREATE FUNCTION`) separates **imperative action routines** (invoked via `CALL`, optional return via `OUT`, full DML + transaction control) from **composable expression routines** (invoked inside `SELECT`/`WHERE`, mandatory `RETURN` value/table, strict side-effect limits).",
        whyItExists:
          "Choosing a Procedure when you need a reusable tax formula inside `SELECT price, fn_tax(price)` fails because Procedures can't run inside `SELECT`; conversely, trying to manage `COMMIT`/`ROLLBACK` inside a Function fails in almost all SQL engines.",
        howItWorks:
          "1. **Return Contract**: A Function **MUST** return a scalar value or table (`RETURNS NUMERIC` / `RETURNS TABLE(...)`); a Procedure has no `RETURNS` clause (uses `OUT` parameters or result sets).\n2. **SQL Expression Composability**: Functions run directly inside `SELECT`, `WHERE`, `GROUP BY`, `CHECK`, and `JOIN`; Procedures ONLY run via standalone `CALL` / `EXEC`.\n3. **Transaction & Side-Effect Rules**: Procedures can run DML (`INSERT`/`UPDATE`/`DELETE`) and `COMMIT`/`ROLLBACK`; scalar Functions in SQL Server/MySQL/Oracle forbid DML and transaction commits (and even in PostgreSQL, functions cannot `COMMIT`/`ROLLBACK`).\n4. **Exception Handling**: T-SQL functions even disallow `TRY...CATCH` and non-deterministic `RAND()`.",
        keyDetails: [
          "**Mandatory Return**: Functions ALWAYS return a value (`RETURN ...`); Procedures do not.",
          "**Inline Queries**: Only Functions can be called inside `SELECT` and `WHERE`.",
          "**RBAR Performance Warning**: Calling a slow scalar UDF that queries tables inside `SELECT fn(col) FROM BigTable` executes the UDF once per row—often crippling query speed unless inlined!"
        ],
        workedExample: {
          title: "Tax Calculation (Function) vs Order Checkout (Procedure)",
          scenario:
            "Need (1) `fn_gst(amount)` usable inside `SELECT oid, amt, fn_gst(amt) FROM Orders`, and (2) `sp_place_order(uid, sku, qty)` that deducts inventory, inserts an order, and commits.",
          expectedOutcome:
            "(1) MUST be a Function (`RETURNS NUMERIC`, pure computation). (2) MUST be a Stored Procedure (`CALL sp_place_order(...)`, performs multi-table DML + transaction logic)."
        },
        visual: {
          title: "Stored Procedure vs User-Defined Function Decision Matrix",
          caption: "Use Functions for inline expression calculations inside SQL queries; use Procedures for imperative workflows and transactions.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "fn",
                title: "User-Defined Function (fn_gst)",
                subtitle: "Expression / Query Composable",
                items: [
                  "MUST return scalar or table",
                  "Callable in SELECT / WHERE / JOIN",
                  "No COMMIT / ROLLBACK allowed",
                  "Pure / read-only in most engines"
                ],
                tone: "accent"
              },
              {
                id: "sp",
                title: "Stored Procedure (sp_place_order)",
                subtitle: "Imperative Workflow / DML",
                items: [
                  "Return optional (via OUT params)",
                  "Standalone CALL / EXEC only",
                  "COMMIT / ROLLBACK allowed",
                  "Full DML + Exception Handling"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "fn", to: "sp", label: "Need DML / Transactions / Multi-OUT? -> Procedure" }
            ]
          },
          components: [
            { label: "Function (`fn_gst`)", desc: "Evaluates inline per row inside `SELECT oid, amt, fn_gst(amt)`." },
            { label: "Procedure (`sp_place_order`)", desc: "Executes multi-step transactional writes via `CALL`." }
          ],
          walkthroughSteps: [
            "Ask: 'Do I need to call this inside a `SELECT`/`WHERE` clause?' -> Yes => **Function**.",
            "Ask: 'Does it mutate tables, manage `COMMIT`/`ROLLBACK`, or return multiple `OUT` statuses?' -> Yes => **Procedure**.",
            "Mark pure functions `IMMUTABLE`/`DETERMINISTIC` so the planner can cache or index results."
          ]
        },
        examples: [
          {
            title: "Pure Scalar Function Called Inside SELECT",
            description: "Define fn_gst(amount) and invoke it directly in a query.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_gst(p_amt NUMERIC)
RETURNS NUMERIC
LANGUAGE sql IMMUTABLE AS $$
  SELECT ROUND(p_amt * 0.18, 2);
$$;

SELECT oid, amt, fn_gst(amt) AS gst
FROM Orders;`,
            output: `oid | amt  | gst
----+------+------
1   | 1000 | 180.00
2   | 500  | 90.00`
          }
        ],
        complexity: {
          timeAverage: "Pure SQL `IMMUTABLE` UDF: inlined $O(1)$ per row; Procedural/querying UDF: $O(N \\cdot C)$",
          space: "$O(1)$",
          notes: "Marking pure functions `IMMUTABLE` allows PostgreSQL to create **expression indexes** like `CREATE INDEX ON Orders (fn_gst(amt))`!"
        },
        prosCons: {
          advantages: [
            "Functions compose seamlessly inside `SELECT`, `WHERE`, `CHECK`, and expression indexes",
            "Procedures handle multi-step transactions, `OUT` parameters, and complex error recovery"
          ],
          disadvantages: [
            "Functions running inner queries execute per-row unless rewritten as joins/lateral/SQL UDFs",
            "Procedures cannot be embedded in `SELECT` statements"
          ],
          useCases: [
            "Functions: reusable math/formatting formulas, row-returning parameterized views",
            "Procedures: atomic business workflows, nightly batch jobs"
          ]
        },
        comparisonTable: {
          title: "Stored Procedure vs Function",
          headers: ["Feature", "Stored Procedure", "User-Defined Function"],
          rows: [
            ["Return Value", "Optional (via `OUT` params or result set)", "Mandatory (`RETURNS ...`)"],
            ["How Invoked", "Standalone `CALL` / `EXEC`", "Inside `SELECT`, `WHERE`, `FROM`, `HAVING`"],
            ["DML (INSERT/UPDATE/DELETE)", "Fully supported", "Forbidden in T-SQL/MySQL/Oracle; allowed with limits in Postgres"],
            ["Transactions (COMMIT/ROLLBACK)", "Supported (top-level)", "Forbidden in all major engines"],
            ["Parameter Modes", "`IN`, `OUT`, `INOUT`", "Mostly `IN` (Postgres allows `OUT` as return record)"]
          ]
        },
        examPoints: [
          "A Function **must** return a value and **can** be called inside `SELECT`/`WHERE`; a Procedure **cannot** be called inside `SELECT` and returns values optionally via `OUT` parameters.",
          "Transactions (`COMMIT`/`ROLLBACK`) are allowed inside Stored Procedures, **never** inside Functions."
        ],
        relatedConceptIds: ["dbms-sql-proc-intro", "dbms-sql-proc-calling", "dbms-sql-trig-vs-proc"],
        quickRevision: [
          {
            id: "qr-pvf-1",
            type: "Comparison",
            question: "Which routine can be used directly inside a `WHERE` clause (`WHERE fn_score(id) > 80`): a Stored Procedure or a Function?",
            answer: "A Function.",
            explanation: "Functions return an expression value usable inside SQL clauses; Stored Procedures only run via standalone `CALL`/`EXEC`."
          },
          {
            id: "qr-pvf-2",
            type: "Technical",
            question: "Can a User-Defined Function execute `COMMIT` or `ROLLBACK` internally?",
            answer: "No; transaction control statements are prohibited inside functions across major RDBMS engines.",
            explanation: "Because functions execute within the caller's outer query statement, committing midway would break statement atomicity."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-sql-triggers",
    title: "6. Database Triggers (Timing, Events, Scope & Ordering)",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Event-driven automatic routines: `BEFORE`, `AFTER`, and `INSTEAD OF` timing; `INSERT`, `UPDATE`, `DELETE` events with `OLD`/`NEW` transition rows; `FOR EACH ROW` vs `FOR EACH STATEMENT`; multi-trigger execution order; recursive trigger guards; and Triggers vs Procedures.",
    concepts: [
      {
        id: "dbms-sql-trig-intro",
        title: "Introduction to Database Triggers (ECA Model)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Trigger Fundamentals",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Database Trigger** is a stored procedural routine that **automatically fires** whenever a specified DML (`INSERT`, `UPDATE`, `DELETE`) or DDL event occurs on a target table or view, following the **Event–Condition–Action (ECA)** model.",
        whyItExists:
          "Applications, admin scripts, and ETL pipelines all write to the same database. Enforcing cross-table audit trails, derived defaults, or complex business invariants in app code leaves backdoors open; triggers enforce rules automatically inside the DBMS engine regardless of who issues the write.",
        howItWorks:
          "1. **Event**: A DML command (`INSERT`, `UPDATE`, `DELETE`, or `TRUNCATE`) hits the table.\n2. **Condition (`WHEN`)**: Optional boolean guard (e.g., `WHEN (NEW.salary > OLD.salary * 1.5)`) decides whether the action runs.\n3. **Action**: Trigger body runs atomically **inside the exact same transaction** as the triggering statement—if the trigger raises an exception, the triggering DML automatically rolls back!\n4. **`OLD` & `NEW` Pseudo-Records**: Provide access to the pre-change (`OLD`) and post-change (`NEW`) row images.",
        keyDetails: [
          "**Same Transaction Guarantee**: A trigger shares the triggering statement's transaction—no separate `COMMIT` is needed (or allowed) inside a trigger.",
          "**Rollback Coupling**: Raising an error inside any trigger aborts the triggering `INSERT`/`UPDATE`/`DELETE` cleanly.",
          "**Hidden Performance Cost**: Triggers run invisibly during bulk writes; forgotten triggers are a common cause of slow batch inserts."
        ],
        workedExample: {
          title: "ECA Model on Employee Salary Change",
          scenario:
            "Attach an ECA trigger to `Employees(emp_id, name, salary)`: **Event** = `UPDATE OF salary`, **Condition** = `NEW.salary < 0`, **Action** = `RAISE EXCEPTION`.",
          expectedOutcome:
            "Running `UPDATE Employees SET salary = -500` fires the trigger, matches the `NEW.salary < 0` condition, raises an error, and rolls back the invalid update automatically."
        },
        visual: {
          title: "Event–Condition–Action (ECA) Trigger Execution Pipeline",
          caption: "Triggers fire automatically inside the same ACID transaction as the DML statement.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "ev",
                title: "1. Event",
                subtitle: "DML Hits Table",
                items: ["INSERT / UPDATE / DELETE", "Exposes OLD & NEW rows"],
                tone: "neutral"
              },
              {
                id: "cond",
                title: "2. Condition (WHEN)",
                subtitle: "Optional Filter",
                items: ["Checks NEW.salary vs OLD.salary", "Skips action if FALSE"],
                tone: "accent"
              },
              {
                id: "act",
                title: "3. Action (Same Tx)",
                subtitle: "Auto-Executes",
                items: ["Mutate NEW / AuditLog", "Error rolls back DML!"],
                tone: "success"
              }
            ],
            links: [
              { from: "ev", to: "cond", label: "Fires Trigger" },
              { from: "cond", to: "act", label: "If TRUE" }
            ]
          },
          components: [
            { label: "OLD / NEW Records", desc: "Expose before-image (`OLD`) and after-image (`NEW`) of modified rows." },
            { label: "Atomic Coupling", desc: "Trigger failure aborts the triggering statement automatically." }
          ],
          walkthroughSteps: [
            "Client executes `UPDATE Employees SET salary = 95000 WHERE emp_id = 1` (Event).",
            "DBMS evaluates optional `WHEN (NEW.salary IS DISTINCT FROM OLD.salary)` (Condition).",
            "Trigger action writes audit entry inside the same transaction; commits together with the `UPDATE`."
          ]
        },
        examples: [
          {
            title: "ECA Trigger Guarding Negative Salaries (PostgreSQL)",
            description: "Automatically reject negative salary writes using a trigger function.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_guard_salary()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.salary < 0 THEN
    RAISE EXCEPTION 'Salary cannot be negative: %', NEW.salary;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_salary
BEFORE INSERT OR UPDATE ON Employees
FOR EACH ROW
EXECUTE FUNCTION fn_guard_salary();`,
            output: `CREATE TRIGGER
(UPDATE Employees SET salary = -100 -> ERROR: Salary cannot be negative: -100)`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ per row for simple validation; $O(C)$ per row if trigger queries other tables",
          space: "$O(1)$ per row image (`OLD`/`NEW`)",
          notes: "For single-column range checks like `salary >= 0`, a declarative `CHECK (salary >= 0)` constraint is faster and cleaner than a trigger."
        },
        prosCons: {
          advantages: [
            "Enforces cross-table integrity and audit trails regardless of which app/script modifies the table",
            "Runs atomically within the same ACID transaction"
          ],
          disadvantages: [
            "Invisible side effects make debugging and bulk load performance tuning harder",
            "Cannot be explicitly `CALL`ed—only fires on events"
          ],
          useCases: [
            "Immutable audit logs, derived timestamp maintenance (`updated_at`), cross-table business invariants"
          ]
        },
        examPoints: [
          "Triggers follow the **ECA (Event–Condition–Action)** model and always execute within the **same transaction** as the triggering DML.",
          "Prefer declarative constraints (`CHECK`, `FOREIGN KEY`, `DEFAULT`) over triggers whenever possible—triggers should handle rules constraints cannot express."
        ],
        relatedConceptIds: ["dbms-sql-trig-before", "dbms-sql-trig-after", "dbms-sql-trig-vs-proc"],
        quickRevision: [
          {
            id: "qr-trgi-1",
            type: "Conceptual",
            question: "What are the three components of the ECA model for database triggers?",
            answer: "**Event** (INSERT/UPDATE/DELETE), **Condition** (optional `WHEN` predicate), and **Action** (trigger body executed).",
            explanation: "Triggers automatically evaluate Condition and run Action whenever Event occurs."
          },
          {
            id: "qr-trgi-2",
            type: "Technical",
            question: "If an `AFTER INSERT` trigger throws an exception, what happens to the row that was just inserted?",
            answer: "The inserted row is rolled back because the trigger runs inside the same transaction.",
            explanation: "Statement atomicity rolls back both the triggering DML and any prior trigger actions."
          }
        ]
      },
      {
        id: "dbms-sql-trig-before",
        title: "BEFORE Triggers (Validation & NEW Row Mutation)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trigger Timing",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **`BEFORE` trigger** fires **prior to** the actual row modification and constraint enforcement in the table, making it the canonical mechanism to **sanitize, compute, or reject `NEW` column values** before they hit disk.",
        whyItExists:
          "Once a row is written in an `AFTER` trigger, modifying `NEW.updated_at` or normalizing `NEW.email = LOWER(TRIM(NEW.email))` is either forbidden or forces an expensive second `UPDATE` (which could re-trigger!). `BEFORE` triggers modify `NEW` in-memory at zero extra I/O.",
        howItWorks:
          "1. **Intercepts Pre-Write**: Runs after the candidate `NEW` tuple is constructed in memory, *before* heap/index writes and *before* table `CHECK` / `FK` constraints.\n2. **Mutate `NEW` In-Place**: Assigning `NEW.updated_at := NOW()` modifies the tuple before it is written once to the page.\n3. **Silent Skip (PostgreSQL)**: Returning **`NULL`** from a `BEFORE ... FOR EACH ROW` trigger in PostgreSQL silently skips that single row's DML without throwing an error; returning `NEW` proceeds with the write!",
        keyDetails: [
          "**Can Modify `NEW`**: `BEFORE` triggers can alter `NEW.col`; `AFTER` triggers **cannot** modify `NEW`.",
          "**Runs Before Constraints**: Normalizing `NEW.email` in a `BEFORE` trigger happens *before* `UNIQUE` index checks!",
          "**Not Allowed on Views (Standard/Postgres)**: Views use `INSTEAD OF` row triggers rather than `BEFORE` row triggers."
        ],
        workedExample: {
          title: "Auto-Lowercasing Email & Stamping updated_at Before Insert",
          scenario:
            "Insert `('  Asha@Revizo.DEV ', 70000)` into `Users(email UNIQUE, salary, updated_at)` with a `BEFORE INSERT OR UPDATE` trigger.",
          expectedOutcome:
            "Trigger rewrites `NEW.email` to `'asha@revizo.dev'` and sets `NEW.updated_at` in memory *before* the single heap write and `UNIQUE` index check occur."
        },
        visual: {
          title: "BEFORE Trigger Intercepting & Modifying NEW In Memory",
          caption: "Mutating NEW inside a BEFORE trigger avoids an extra disk UPDATE and runs before UNIQUE/CHECK checks.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "in",
                title: "Incoming INSERT",
                subtitle: "Raw NEW Tuple",
                items: ["email: '  Asha@Revizo.DEV '", "updated_at: NULL"],
                tone: "neutral"
              },
              {
                id: "bef",
                title: "BEFORE INSERT Trigger",
                subtitle: "In-Memory Mutation",
                items: ["NEW.email := LOWER(TRIM(...))", "NEW.updated_at := NOW()", "RETURN NEW;"],
                tone: "accent"
              },
              {
                id: "disk",
                title: "Constraints & Page Write",
                subtitle: "Written Once!",
                items: ["UNIQUE check on 'asha@revizo.dev'", "Single clean heap + index write"],
                tone: "success"
              }
            ],
            links: [
              { from: "in", to: "bef", label: "Intercepts" },
              { from: "bef", to: "disk", label: "Sanitized NEW" }
            ]
          },
          components: [
            { label: "Zero Extra Write", desc: "Stamping `NEW.updated_at` happens in RAM prior to writing the disk page." },
            { label: "Pre-Constraint Hook", desc: "Trimmed/lowercased email is what gets checked by the `UNIQUE` index." }
          ],
          walkthroughSteps: [
            "Caller issues `INSERT INTO Users(email, salary) VALUES ('  Asha@Revizo.DEV ', 70000)`.",
            "`BEFORE` trigger executes: `NEW.email` becomes `'asha@revizo.dev'` and `NEW.updated_at` becomes current timestamp.",
            "Engine verifies `UNIQUE(email)` and writes the sanitized tuple once."
          ]
        },
        examples: [
          {
            title: "BEFORE Trigger Sanitizing Input & Setting Timestamp",
            description: "Normalize email and stamp updated_at prior to disk persistence.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_normalize_user()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.email := LOWER(TRIM(NEW.email));
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_normalize
BEFORE INSERT OR UPDATE ON Users
FOR EACH ROW
EXECUTE FUNCTION fn_normalize_user();`,
            output: `CREATE TRIGGER
(Inserted '  Asha@Revizo.DEV ' stored as 'asha@revizo.dev')`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ in-memory tuple modification (no secondary table write)",
          space: "$O(1)$",
          notes: "Never log external audit rows inside a `BEFORE` trigger if a *later* `BEFORE` trigger or `CHECK`/`FK` constraint might reject or alter the row—audit logging belongs in `AFTER` triggers!"
        },
        prosCons: {
          advantages: [
            "Modifies `NEW` column values cleanly with zero extra disk writes",
            "Prevents invalid data from ever touching constraints or indexes"
          ],
          disadvantages: [
            "Dangerous for cross-table audit logging because a subsequent constraint or trigger might still cancel/alter the write"
          ],
          useCases: [
            "Normalizing strings, populating `updated_at`, generating derived columns, fast validation"
          ]
        },
        examPoints: [
          "Use **`BEFORE`** triggers to **modify or validate `NEW`** values; use **`AFTER`** triggers to **audit or cascade** changes to other tables.",
          "In PostgreSQL, returning `NULL` from a `BEFORE ... FOR EACH ROW` trigger skips the row operation silently without raising an error."
        ],
        relatedConceptIds: ["dbms-sql-trig-after", "dbms-sql-trig-instead-of", "dbms-sql-trig-exec-order"],
        quickRevision: [
          {
            id: "qr-tbef-1",
            type: "Comparison",
            question: "Should you set `NEW.updated_at = NOW()` in a `BEFORE UPDATE` trigger or an `AFTER UPDATE` trigger?",
            answer: "A `BEFORE UPDATE` trigger.",
            explanation: "`BEFORE` modifies `NEW` in memory before the row is written; `AFTER` cannot change `NEW` because the write already occurred."
          },
          {
            id: "qr-tbef-2",
            type: "Technical",
            question: "Why is writing an audit row to `AuditLog` inside a `BEFORE` trigger considered bad practice compared to `AFTER`?",
            answer: "Because a later `BEFORE` trigger or `CHECK`/`FOREIGN KEY` constraint could still fail or mutate `NEW`, leaving a bogus/stale audit entry (or wasted rollback).",
            explanation: "`AFTER` triggers run only after the final row state passes all constraints and `BEFORE` hooks."
          }
        ]
      },
      {
        id: "dbms-sql-trig-after",
        title: "AFTER Triggers (Auditing & Cross-Table Propagation)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trigger Timing",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "An **`AFTER` trigger** fires **after** the DML operation, all `BEFORE` triggers, and all table constraints (`PK`, `FK`, `CHECK`, `UNIQUE`) have succeeded—making it the safe place for **audit trails and cross-table side effects**.",
        whyItExists:
          "Writing to `AuditLog`, decrementing `Warehouse.stock`, or updating summary counters must reflect the **final committed row values** only after all `BEFORE` mutations and integrity constraints have passed.",
        howItWorks:
          "1. **Post-Constraint Execution**: Runs only after the row has been written to the table and passed `NOT NULL`, `CHECK`, `UNIQUE`, and `FK` validation.\n2. **Read-Only `NEW` / `OLD`**: `NEW` and `OLD` are finalized and **cannot be mutated** in an `AFTER` trigger.\n3. **Cascade & Rollback**: Can `INSERT`/`UPDATE`/`DELETE` in other tables (`AuditLog`, `Inventory`); if any step fails, the original DML also rolls back.",
        keyDetails: [
          "**Cannot Mutate `NEW`**: Assigning `NEW.col := ...` inside an `AFTER` trigger is ignored or raises an error (SQLite/MySQL forbid it; Postgres ignores changes to `NEW` on return).",
          "**Finalized Values**: Sees `SERIAL`/`IDENTITY` generated keys and any changes made by earlier `BEFORE` triggers!"
        ],
        workedExample: {
          title: "Immutable Salary Audit Trail via AFTER UPDATE Trigger",
          scenario:
            "When `Employees(emp_id=1, salary=70000)` is updated to `85000`, log `(emp_id, old_sal, new_sal, changed_at)` into `SalaryAudit`.",
          expectedOutcome:
            "`AFTER UPDATE` trigger fires after `CHECK (salary >= 0)` passes, recording `(1, 70000, 85000, NOW())` in `SalaryAudit`."
        },
        visual: {
          title: "AFTER Trigger Execution After Constraints & Final Row Write",
          caption: "AFTER triggers observe finalized auto-generated IDs and post-constraint values before propagating to AuditLog.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "write",
                title: "1. BEFORE + Table Write",
                subtitle: "Constraints Verified",
                items: ["PK/FK/CHECK passed", "emp_id=1: 70000 -> 85000"],
                tone: "neutral"
              },
              {
                id: "aft",
                title: "2. AFTER UPDATE Trigger",
                subtitle: "Reads Final OLD & NEW",
                items: ["OLD.salary = 70000", "NEW.salary = 85000", "(Read-only images)"],
                tone: "accent"
              },
              {
                id: "aud",
                title: "3. SalaryAudit Table",
                subtitle: "Cross-Table Side Effect",
                items: ["INSERT (1, 70000, 85000)", "Committed atomically"],
                tone: "success"
              }
            ],
            links: [
              { from: "write", to: "aft", label: "Post-write event" },
              { from: "aft", to: "aud", label: "Logs immutable diff" }
            ]
          },
          components: [
            { label: "Finalized State", desc: "Sees auto-increment IDs and `BEFORE`-normalized fields." },
            { label: "Audit Guarantee", desc: "Guaranteed not to fire on rows rejected by `CHECK` or `UNIQUE` constraints." }
          ],
          walkthroughSteps: [
            "Execute `UPDATE Employees SET salary = 85000 WHERE emp_id = 1`.",
            "All `BEFORE` triggers and `CHECK`/`FK` constraints pass; new row is written.",
            "`AFTER UPDATE` trigger reads `OLD.salary (70000)` and `NEW.salary (85000)` and inserts the diff into `SalaryAudit`."
          ]
        },
        examples: [
          {
            title: "AFTER UPDATE Audit Logging Trigger",
            description: "Record old and new salaries only when salary actually changed.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_log_sal_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.salary IS DISTINCT FROM NEW.salary THEN
    INSERT INTO SalaryAudit(emp_id, old_sal, new_sal)
    VALUES (NEW.emp_id, OLD.salary, NEW.salary);
  END IF;
  RETURN NULL; -- return value ignored for AFTER triggers
END;
$$;

CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON Employees
FOR EACH ROW
EXECUTE FUNCTION fn_log_sal_change();`,
            output: `CREATE TRIGGER
(SalaryAudit receives (1, 70000, 85000))`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ per row plus cost of downstream audit/table write",
          space: "$O(1)$",
          notes: "Keep `AFTER` triggers fast—sending external HTTP calls inside a trigger holds DB locks across network waits!"
        },
        prosCons: {
          advantages: [
            "Sees finalized auto-generated PKs and post-constraint values",
            "Never executes wasted audit writes for constraint-violating rows"
          ],
          disadvantages: [
            "Cannot modify `NEW` row columns",
            "Cascading updates on other tables can trigger chains of downstream triggers"
          ],
          useCases: [
            "Compliance audit tables, maintaining denormalized totals, decrementing stock levels"
          ]
        },
        examPoints: [
          "Audit logging and cross-table propagation ALWAYS belong in **`AFTER`** triggers, never `BEFORE` triggers.",
          "In PostgreSQL, `AFTER` triggers ignore the return value (conventionally `RETURN NULL;`)."
        ],
        relatedConceptIds: ["dbms-sql-trig-before", "dbms-sql-trig-update", "dbms-sql-trig-recursive"],
        quickRevision: [
          {
            id: "qr-taft-1",
            type: "Scenario",
            question: "You insert into `Orders(oid SERIAL, ...)` and need `oid` to insert child rows into `OrderAudit(oid)`. Should you use `BEFORE INSERT` or `AFTER INSERT`?",
            answer: "`AFTER INSERT`.",
            explanation: "Auto-generated values and final constraints are guaranteed finalized in `AFTER INSERT`, and `OrderAudit` FK references to `Orders(oid)` would fail in `BEFORE INSERT` before the parent row exists!"
          },
          {
            id: "qr-taft-2",
            type: "Technical",
            question: "Can an `AFTER UPDATE` trigger modify `NEW.updated_at` so the updated column is saved in the target table?",
            answer: "No; the write to the target table has already occurred before the `AFTER` trigger runs.",
            explanation: "Modifying `NEW` columns requires a `BEFORE` trigger."
          }
        ]
      },
      {
        id: "dbms-sql-trig-instead-of",
        title: "INSTEAD OF Triggers (Making Complex Views Updatable)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trigger Timing",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "An **`INSTEAD OF` trigger** overrides the triggering DML statement completely—executing custom SQL logic **in place of** the attempted `INSERT`, `UPDATE`, or `DELETE`—and is primarily attached to **Views** (especially non-updatable multi-table views).",
        whyItExists:
          "Complex views using `JOIN`, `GROUP BY`, or `UNION` are strictly read-only because SQL cannot guess how to split one `INSERT` across two base tables. An `INSTEAD OF` trigger lets the developer explicitly route that `INSERT` into both underlying tables.",
        howItWorks:
          "1. **Complete Replacement**: Unlike `BEFORE`/`AFTER` (which run around a real table write), the engine skips the default DML action altogether and runs ONLY the `INSTEAD OF` trigger body.\n2. **View Target**: Supported exclusively on **Views** in PostgreSQL and Oracle (SQL Server also allows `INSTEAD OF` on base tables for soft-deletes).\n3. **Multi-Table Split**: Inside `INSTEAD OF INSERT ON v_emp_dept`, code can upsert `Departments` first, obtain `dept_id`, and then insert into `Employees`.",
        keyDetails: [
          "**PostgreSQL Rule**: `INSTEAD OF` triggers on views MUST specify **`FOR EACH ROW`** (statement-level `INSTEAD OF` on views is disallowed in PostgreSQL).",
          "**Soft-Delete Pattern (T-SQL / View)**: Intercepting `DELETE` on a view to run `UPDATE BaseTable SET is_deleted = TRUE` instead of physically deleting."
        ],
        workedExample: {
          title: "Inserting Into a Joined View via INSTEAD OF INSERT",
          scenario:
            "Complex view `v_emp_dept(emp_id, emp_name, dept_name)` joins `Employees` and `Departments`. User runs `INSERT INTO v_emp_dept VALUES (10, 'Neha', 'AI')`.",
          expectedOutcome:
            "Without a trigger, SQL fails (`cannot insert into joined view`). With `INSTEAD OF INSERT`, the trigger creates `'AI'` in `Departments` if missing, fetches its `dept_id`, and inserts `(10, 'Neha', dept_id)` into `Employees`."
        },
        visual: {
          title: "INSTEAD OF Trigger Routing Write From Complex View to Base Tables",
          caption: "The DBMS skips direct view insertion and delegates multi-table writes to the INSTEAD OF body.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "vw",
                title: "Complex View: v_emp_dept",
                subtitle: "INSERT (10, 'Neha', 'AI')",
                items: ["Normally read-only (JOIN)"],
                tone: "neutral"
              },
              {
                id: "inst",
                title: "INSTEAD OF INSERT Trigger",
                subtitle: "Replaces Default Action",
                items: [
                  "1. Ensure 'AI' in Departments",
                  "2. Get dept_id",
                  "3. Insert Neha in Employees"
                ],
                tone: "accent"
              },
              {
                id: "tbls",
                title: "Base Tables Updated",
                subtitle: "Atomic Split",
                items: ["Departments('AI')", "Employees(10, 'Neha', dept_id)"],
                tone: "success"
              }
            ],
            links: [
              { from: "vw", to: "inst", label: "Intercepts DML" },
              { from: "inst", to: "tbls", label: "Explicit routing" }
            ]
          },
          components: [
            { label: "DML Replacement", desc: "No automatic write happens; ONLY the trigger's code runs." },
            { label: "Split Write", desc: "Routes columns cleanly across normalized parent (`Departments`) and child (`Employees`) tables." }
          ],
          walkthroughSteps: [
            "User executes `INSERT INTO v_emp_dept VALUES (10, 'Neha', 'AI')`.",
            "PostgreSQL bypasses view-updatability rejection because `INSTEAD OF INSERT` is attached.",
            "Trigger inserts/looks up `'AI'` in `Departments`, captures `dept_id`, and inserts `(10, 'Neha', dept_id)` into `Employees`."
          ]
        },
        examples: [
          {
            title: "Making a Joined View Insertable With INSTEAD OF",
            description: "Route inserts on v_emp_dept into Departments and Employees.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_insert_emp_dept()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_did INT;
BEGIN
  INSERT INTO Departments(dname) VALUES (NEW.dept_name)
  ON CONFLICT (dname) DO NOTHING;

  SELECT dept_id INTO v_did FROM Departments WHERE dname = NEW.dept_name;

  INSERT INTO Employees(emp_id, name, dept_id)
  VALUES (NEW.emp_id, NEW.emp_name, v_did);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_v_emp_dept_ins
INSTEAD OF INSERT ON v_emp_dept
FOR EACH ROW
EXECUTE FUNCTION fn_insert_emp_dept();`,
            output: `CREATE TRIGGER
(INSERT INTO v_emp_dept now populates both base tables!)`
          }
        ],
        complexity: {
          timeAverage: "Sum of explicit base-table queries inside the trigger",
          space: "$O(1)$",
          notes: "Only the trigger code runs—zero wasted default DML step."
        },
        prosCons: {
          advantages: [
            "Unlocks clean `INSERT`/`UPDATE`/`DELETE` abstractions over complex multi-table views",
            "Supports transparent soft-delete translation"
          ],
          disadvantages: [
            "Every column mapping and edge case must be coded manually inside the trigger"
          ],
          useCases: [
            "Updatable joined/legacy compatibility views, soft-delete view facades"
          ]
        },
        examPoints: [
          "`INSTEAD OF` triggers **replace** the triggering DML rather than running `BEFORE` or `AFTER` it.",
          "In standard SQL / PostgreSQL / Oracle, `INSTEAD OF` triggers are attached to **Views** to make non-updatable (complex) views writable."
        ],
        relatedConceptIds: ["dbms-sql-simple-complex-view", "dbms-sql-update-view", "dbms-sql-trig-before"],
        quickRevision: [
          {
            id: "qr-inst-1",
            type: "Conceptual",
            question: "Which trigger timing makes a complex `JOIN` view support `INSERT`, `UPDATE`, and `DELETE`?",
            answer: "`INSTEAD OF` trigger.",
            explanation: "`BEFORE` and `AFTER` row triggers are not allowed on complex views; `INSTEAD OF` intercepts the DML and writes to base tables explicitly."
          },
          {
            id: "qr-inst-2",
            type: "Comparison",
            question: "Does the original `DELETE` statement still execute automatically after an `INSTEAD OF DELETE` trigger finishes?",
            answer: "No; `INSTEAD OF` completely replaces the triggering DML operation.",
            explanation: "Any physical or soft deletion must be coded explicitly inside the `INSTEAD OF` trigger body."
          }
        ]
      },
      {
        id: "dbms-sql-trig-insert",
        title: "INSERT Triggers (NEW Image Only)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Trigger DML Events",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "An **`INSERT` trigger** fires whenever new rows are added (`INSERT` or PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` insert path), exposing **`NEW`** (the incoming row) while **`OLD` is undefined / `NULL`**.",
        whyItExists:
          "Newly inserted records need automatic derived columns (slugs, hashes, audit initialization, or parent counter increments) enforced consistently across all write paths.",
        howItWorks:
          "1. **Available Context**: `NEW.<col>` holds the incoming values (after column `DEFAULT`s are applied); referencing `OLD` in an `INSERT`-only trigger fails to compile or is `NULL`.\n2. **Combined Triggers (`INSERT OR UPDATE`)**: If one trigger handles both `INSERT` and `UPDATE`, check `TG_OP = 'INSERT'` (PostgreSQL) before accessing `OLD`.\n3. **`UPSERT` Nuance**: In `INSERT ... ON CONFLICT DO UPDATE`, `BEFORE INSERT` fires on every candidate row first, and if conflict triggers the `UPDATE` path, `BEFORE/AFTER UPDATE` triggers fire next!",
        keyDetails: [
          "**`NEW` Present, `OLD` Absent**: Only `NEW` exists on `INSERT`.",
          "**`DEFAULT` Runs Before `BEFORE INSERT`**: Column `DEFAULT` expressions populate `NEW` prior to the trigger executing."
        ],
        workedExample: {
          title: "Decrementing Product Stock Automatically on Order Insert",
          scenario:
            "`Inventory(sku, qty)` has `('LAPTOP', 10)`. Insert `(oid=1, sku='LAPTOP', units=2)` into `OrderItems`.",
          expectedOutcome:
            "`AFTER INSERT` trigger reads `NEW.sku ('LAPTOP')` and `NEW.units (2)` and decrements `Inventory.qty` from `10` to `8`."
        },
        visual: {
          title: "INSERT Trigger Context: NEW Available, OLD Absent",
          caption: "Defaults fill NEW first; BEFORE INSERT can tweak NEW, while AFTER INSERT propagates NEW.units to Inventory.",
          spec: {
            kind: "table-transform",
            beforeTitle: "INSERT INTO OrderItems VALUES (1, 'LAPTOP', 2)",
            beforeHeaders: ["Context", "Available?", "Values"],
            beforeRows: [
              ["NEW", "YES", "(oid=1, sku='LAPTOP', units=2)"],
              ["OLD", "NO (Undefined/NULL)", "No prior row existed"]
            ],
            afterTitle: "AFTER INSERT Side Effect on Inventory",
            afterTables: [
              {
                name: "Updated Inventory Table",
                headers: ["sku", "qty_before", "qty_after"],
                rows: [
                  ["LAPTOP", "10", "8 (10 - NEW.units)"]
                ]
              }
            ]
          },
          components: [
            { label: "NEW Tuple", desc: "Carries `(1, 'LAPTOP', 2)` to decrement stock accurately." },
            { label: "No OLD Tuple", desc: "Because no prior row existed, `OLD` cannot be referenced in an `INSERT` path." }
          ],
          walkthroughSteps: [
            "Row `(1, 'LAPTOP', 2)` is inserted into `OrderItems`.",
            "`AFTER INSERT` trigger reads `NEW.sku` and `NEW.units` (`2`).",
            "Updates `Inventory SET qty = qty - 2 WHERE sku = 'LAPTOP'` -> `qty` becomes `8`."
          ]
        },
        examples: [
          {
            title: "AFTER INSERT Stock Deduction Trigger",
            description: "Automatically reduce inventory stock whenever an order item is inserted.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_deduct_stock()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE Inventory
  SET qty = qty - NEW.units
  WHERE sku = NEW.sku;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_orderitem_ins
AFTER INSERT ON OrderItems
FOR EACH ROW
EXECUTE FUNCTION fn_deduct_stock();`,
            output: `CREATE TRIGGER
(Inventory LAPTOP qty: 10 -> 8)`
          }
        ],
        complexity: {
          timeAverage: "$O(\\log M)$ for indexed `Inventory(sku)` lookup per inserted row",
          space: "$O(1)$",
          notes: "If `Inventory` has `CHECK (qty >= 0)`, overselling automatically aborts the order insert!"
        },
        prosCons: {
          advantages: [
            "Guarantees inventory/counter consistency across every insert source"
          ],
          disadvantages: [
            "Creates lock contention on hot `Inventory` rows during concurrent checkouts"
          ],
          useCases: [
            "Stock deduction, welcome/audit initialization, parent summary increments"
          ]
        },
        examPoints: [
          "During an `INSERT` trigger: **`NEW` is populated**, **`OLD` is NULL/unavailable**.",
          "In SQL Server, there are no `NEW`/`OLD` scalar records—instead, triggers read set-based virtual tables named **`inserted`** (populated on `INSERT`) and **`deleted`** (empty on `INSERT`)."
        ],
        relatedConceptIds: ["dbms-sql-trig-update", "dbms-sql-trig-delete", "dbms-sql-trig-before"],
        quickRevision: [
          {
            id: "qr-tins-1",
            type: "Conceptual",
            question: "Which row-image record(s) (`OLD`, `NEW`) are available inside an `INSERT` trigger?",
            answer: "Only `NEW` (`OLD` is NULL/unavailable).",
            explanation: "Because a brand-new row is being created, there is no prior `OLD` version."
          },
          {
            id: "qr-tins-2",
            type: "Comparison",
            question: "In SQL Server (T-SQL), what virtual tables correspond to `NEW` and `OLD` during an `INSERT`?",
            answer: "`inserted` holds the newly inserted rows (equivalent to `NEW`), while `deleted` is empty.",
            explanation: "T-SQL triggers are statement-level and expose `inserted`/`deleted` tables rather than row-level `NEW`/`OLD`."
          }
        ]
      },
      {
        id: "dbms-sql-trig-update",
        title: "UPDATE Triggers (OLD & NEW Diffs + UPDATE OF col)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trigger DML Events",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "An **`UPDATE` trigger** fires when existing rows are modified—exposing **both `OLD` and `NEW`** row images simultaneously—and can be scoped via `UPDATE OF col1, col2` (or `WHEN`) so it fires only when targeted columns are modified.",
        whyItExists:
          "Detecting *what* changed (e.g., recording salary raises from `OLD.salary` to `NEW.salary` or blocking status transitions like `SHIPPED -> DRAFT`) requires comparing the before-image and after-image atomically.",
        howItWorks:
          "1. **Both Images Active**: `OLD` holds pre-update values; `NEW` holds post-update values.\n2. **`UPDATE OF col` Optimization**: `AFTER UPDATE OF salary ON Employees` only triggers when `salary` appears in the `SET` clause (ignoring updates to `name` or `phone`!).\n3. **NULL-Safe Diff (`IS DISTINCT FROM`)**: Never compare `OLD.sal <> NEW.sal` when columns can be `NULL` (`NULL <> 5` is `UNKNOWN`!); always use `OLD.sal IS DISTINCT FROM NEW.sal`.\n4. **Preventing State Regression**: Raise an error if `OLD.status = 'SHIPPED' AND NEW.status = 'CANCELLED'`.",
        keyDetails: [
          "**`OLD` AND `NEW` Both Present**: Only `UPDATE` triggers provide both simultaneously.",
          "**`UPDATE OF col` vs `IS DISTINCT FROM`**: `UPDATE OF salary` fires if `SET salary = salary` (same value!) is executed; pair with `WHEN (OLD.salary IS DISTINCT FROM NEW.salary)` to skip no-op updates!"
        ],
        workedExample: {
          title: "State-Machine Guard & Diff Audit on Orders",
          scenario:
            "`Orders(oid, status)` has `(1, 'SHIPPED')`. User attempts `UPDATE Orders SET status = 'DRAFT' WHERE oid = 1`.",
          expectedOutcome:
            "`BEFORE UPDATE OF status` checks `OLD.status = 'SHIPPED' AND NEW.status = 'DRAFT'` and raises an exception, preserving `'SHIPPED'`."
        },
        visual: {
          title: "UPDATE Trigger Comparing OLD vs NEW State Transition",
          caption: "UPDATE triggers uniquely provide both OLD and NEW images to validate state machines and log exact diffs.",
          spec: {
            kind: "table-transform",
            beforeTitle: "UPDATE Context (Both Images Available)",
            beforeHeaders: ["Image", "oid", "status"],
            beforeRows: [
              ["OLD (Before)", "1", "SHIPPED"],
              ["NEW (Attempted)", "1", "DRAFT"]
            ],
            afterTitle: "Trigger Evaluation",
            afterTables: [
              {
                name: "State Transition Guard",
                headers: ["Condition Checked", "Verdict", "Final Row State"],
                rows: [
                  ["OLD.status='SHIPPED' AND NEW.status='DRAFT'", "REJECTED (Exception)", "Remains 'SHIPPED'"]
                ]
              }
            ]
          },
          components: [
            { label: "Column Filtering (`OF status`)", desc: "Skips firing when unrelated columns like `notes` are updated." },
            { label: "State Transition Rule", desc: "Compares `OLD.status` vs `NEW.status` to forbid backward transitions." }
          ],
          walkthroughSteps: [
            "User runs `UPDATE Orders SET status = 'DRAFT' WHERE oid = 1`.",
            "`BEFORE UPDATE OF status` loads `OLD = (1, 'SHIPPED')` and `NEW = (1, 'DRAFT')`.",
            "Trigger detects invalid regression `SHIPPED -> DRAFT` and raises exception, rolling back the update."
          ]
        },
        examples: [
          {
            title: "Column-Scoped State Guard With NULL-Safe WHEN Clause",
            description: "Fire only when status actually changes, and block invalid transitions.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_guard_order_status()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'SHIPPED' AND NEW.status <> 'DELIVERED' THEN
    RAISE EXCEPTION 'Cannot move SHIPPED order back to %', NEW.status;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_order_status
BEFORE UPDATE OF status ON Orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION fn_guard_order_status();`,
            output: `CREATE TRIGGER
(UPDATE Orders SET status = 'DRAFT' -> ERROR: Cannot move SHIPPED order back to DRAFT)`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ per modified row (`WHEN` skips unmodified rows cheaply)",
          space: "$O(1)$",
          notes: "Using `UPDATE OF col` + `WHEN (OLD.col IS DISTINCT FROM NEW.col)` avoids unnecessary trigger calls."
        },
        prosCons: {
          advantages: [
            "Enforces finite-state machine transitions (`PENDING -> PAID -> SHIPPED`) directly in the database",
            "Logs exact old-to-new value diffs"
          ],
          disadvantages: [
            "Using `<>` instead of `IS DISTINCT FROM` misses transitions from `NULL` to non-`NULL`"
          ],
          useCases: [
            "Order lifecycle state machines, price-change auditing, `updated_at` maintenance"
          ]
        },
        examPoints: [
          "During an `UPDATE` trigger, **both `OLD` and `NEW`** are populated (in SQL Server, both `deleted` and `inserted` tables are populated!).",
          "`UPDATE OF col` checks whether `col` was *assigned* in `SET`, even if assigned to the same value; add `WHEN (OLD.col IS DISTINCT FROM NEW.col)` to check real value change."
        ],
        relatedConceptIds: ["dbms-sql-trig-insert", "dbms-sql-trig-delete", "dbms-sql-trig-after"],
        quickRevision: [
          {
            id: "qr-tupd-1",
            type: "Comparison",
            question: "Which DML trigger type provides BOTH `OLD` and `NEW` row images simultaneously?",
            answer: "An `UPDATE` trigger.",
            explanation: "`INSERT` has only `NEW`; `DELETE` has only `OLD`; `UPDATE` has both."
          },
          {
            id: "qr-tupd-2",
            type: "Technical",
            question: "Why should a trigger `WHEN` clause write `OLD.email IS DISTINCT FROM NEW.email` instead of `OLD.email <> NEW.email`?",
            answer: "Because if `OLD.email` is `NULL` and `NEW.email` is `'a@b.com'`, `NULL <> 'a@b.com'` evaluates to `UNKNOWN` (skipping the trigger!), whereas `IS DISTINCT FROM` evaluates to `TRUE`.",
            explanation: "`IS DISTINCT FROM` treats `NULL` as a distinct comparable value."
          }
        ]
      },
      {
        id: "dbms-sql-trig-delete",
        title: "DELETE Triggers (OLD Image & Archival Retention)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Trigger DML Events",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **`DELETE` trigger** fires whenever rows are removed by a `DELETE` statement, exposing **`OLD`** (the row being removed) while **`NEW` is undefined / `NULL`**.",
        whyItExists:
          "Preventing accidental deletion of protected system records, restoring inventory on order cancellation, or archiving deleted records into a cold-storage trash table requires capturing the doomed row's data right before it vanishes.",
        howItWorks:
          "1. **Available Context**: `OLD` holds the row values prior to deletion; `NEW` does not exist.\n2. **`BEFORE DELETE` Return Value (PostgreSQL)**: Must `RETURN OLD;` to allow the deletion to proceed (returning `NULL` silently spares the row!).\n3. **Archive Pattern**: `AFTER DELETE` (or `BEFORE DELETE`) copies `OLD.*` into `DeletedArchive` before transaction commit.\n4. **`TRUNCATE` Caveat**: Row-level `ON DELETE` triggers do **NOT** fire on `TRUNCATE TABLE`! (`TRUNCATE` only fires `FOR EACH STATEMENT` `ON TRUNCATE` triggers in PostgreSQL).",
        keyDetails: [
          "**`OLD` Present, `NEW` Absent**: Only `OLD` exists during `DELETE`.",
          "**`TRUNCATE` Bypass**: `TRUNCATE TABLE` bypasses `FOR EACH ROW` `DELETE` triggers completely!",
          "**`RETURN OLD` Trap**: In PostgreSQL `BEFORE DELETE` row triggers, accidentally writing `RETURN NEW;` (`NULL`) silently cancels EVERY delete!"
        ],
        workedExample: {
          title: "Archiving Deleted Employees & Guarding Admin Deletion",
          scenario:
            "`Employees(emp_id, name, role)` has `(1, 'RootAdmin', 'ADMIN')` and `(2, 'Dev', 'USER')`. Deleting `'ADMIN'` must fail; deleting `'USER'` archives the row into `EmpArchive`.",
          expectedOutcome:
            "`DELETE WHERE emp_id = 1` raises exception (`Cannot delete ADMIN`). `DELETE WHERE emp_id = 2` removes row 2 and inserts `(2, 'Dev', 'USER')` into `EmpArchive`."
        },
        visual: {
          title: "DELETE Trigger Context: OLD Image Archival & Protection",
          caption: "OLD preserves doomed row attributes so triggers can guard or archive before removal.",
          spec: {
            kind: "table-transform",
            beforeTitle: "DELETE FROM Employees WHERE emp_id IN (1, 2)",
            beforeHeaders: ["OLD.emp_id", "OLD.name", "OLD.role"],
            beforeRows: [
              ["1", "RootAdmin", "ADMIN"],
              ["2", "Dev", "USER"]
            ],
            afterTitle: "Trigger Actions (NEW is NULL/Absent)",
            afterTables: [
              {
                name: "Outcome Per Row",
                headers: ["emp_id", "Trigger Action", "Result"],
                rows: [
                  ["1 (ADMIN)", "RAISE EXCEPTION", "Delete blocked & rolled back"],
                  ["2 (USER)", "INSERT OLD into EmpArchive", "Deleted + Archived"]
                ]
              }
            ]
          },
          components: [
            { label: "Protection Guard", desc: "Inspects `OLD.role = 'ADMIN'` and aborts deletion." },
            { label: "Cold Archive", desc: "Copies `OLD.*` into `EmpArchive` before commit." }
          ],
          walkthroughSteps: [
            "Test `DELETE WHERE emp_id = 2`: `OLD.role` is `'USER'` (allowed); trigger copies `(2, 'Dev', 'USER')` into `EmpArchive` and returns `OLD`.",
            "Test `DELETE WHERE emp_id = 1`: `OLD.role = 'ADMIN'` triggers `RAISE EXCEPTION`, aborting the delete.",
            "Remember: running `TRUNCATE Employees` would NOT fire `ON DELETE FOR EACH ROW` triggers!"
          ]
        },
        examples: [
          {
            title: "BEFORE DELETE Protection & Archival Trigger",
            description: "Block deleting ADMIN accounts and archive deleted non-admin rows.",
            language: "sql",
            code: `CREATE OR REPLACE FUNCTION fn_archive_emp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.role = 'ADMIN' THEN
    RAISE EXCEPTION 'Protected ADMIN user cannot be deleted';
  END IF;
  INSERT INTO EmpArchive(emp_id, name, role, deleted_at)
  VALUES (OLD.emp_id, OLD.name, OLD.role, CURRENT_TIMESTAMP);
  RETURN OLD;
END;
$$;

CREATE TRIGGER trg_emp_del
BEFORE DELETE ON Employees
FOR EACH ROW
EXECUTE FUNCTION fn_archive_emp();`,
            output: `CREATE TRIGGER
(Deleting emp_id=2 archives row; deleting ADMIN raises error)`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ per deleted row + archive insert",
          space: "$O(1)$",
          notes: "Note that bulk `DELETE` of 1M rows with a row trigger executes 1M archive inserts."
        },
        prosCons: {
          advantages: [
            "Preserves deleted records automatically for audit/undo compliance",
            "Enforces non-deletable invariants on critical seed rows"
          ],
          disadvantages: [
            "Bypassed by `TRUNCATE TABLE`",
            "Returning `NEW` instead of `OLD` in a PostgreSQL `BEFORE DELETE` trigger silently blocks all deletes!"
          ],
          useCases: [
            "Audit trash tables, preventing deletion of active financial accounts"
          ]
        },
        examPoints: [
          "During a `DELETE` trigger: **`OLD` is populated**, **`NEW` is NULL/unavailable**.",
          "`TRUNCATE TABLE` does **NOT** fire row-level `ON DELETE` triggers.",
          "In PostgreSQL `BEFORE DELETE FOR EACH ROW`, you must **`RETURN OLD;`**—returning `NEW` (which is `NULL`) silently cancels every deletion!"
        ],
        relatedConceptIds: ["dbms-sql-trig-insert", "dbms-sql-trig-update", "dbms-sql-trig-row-vs-stmt"],
        quickRevision: [
          {
            id: "qr-tdel-1",
            type: "Technical",
            question: "Does `TRUNCATE TABLE Employees;` fire an `AFTER DELETE FOR EACH ROW` trigger on `Employees`?",
            answer: "No.",
            explanation: "`TRUNCATE` deallocates table storage pages directly without scanning rows, bypassing row-level `DELETE` triggers."
          },
          {
            id: "qr-tdel-2",
            type: "Output-Based",
            question: "In PostgreSQL, a developer writes a `BEFORE DELETE FOR EACH ROW` trigger that ends with `RETURN NEW;`. What happens when someone runs `DELETE FROM Orders WHERE oid = 5;`?",
            answer: "`DELETE 0` — zero rows are deleted (silently skipped)!",
            explanation: "Because `NEW` is `NULL` in a `DELETE` trigger, `RETURN NEW` returns `NULL`, telling PostgreSQL to skip deleting the row."
          }
        ]
      },
      {
        id: "dbms-sql-trig-row-vs-stmt",
        title: "Row-Level (FOR EACH ROW) vs Statement-Level (FOR EACH STATEMENT) Triggers",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Trigger Granularity",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **row-level trigger (`FOR EACH ROW`)** fires **once for every individual row** affected by the DML (0 times if 0 rows match), whereas a **statement-level trigger (`FOR EACH STATEMENT`)** fires **exactly once per SQL statement** regardless of whether 0, 1, or 10,000 rows were modified.",
        whyItExists:
          "Refreshing a table-level timestamp or blocking weekend writes needs to execute once per statement—running it 100,000 times during a bulk `UPDATE` wastes massive CPU; conversely, checking per-row diffs (`OLD.sal` vs `NEW.sal`) requires row-level granularity.",
        howItWorks:
          "1. **`FOR EACH ROW` (Default in MySQL; Explicit in Postgres/Oracle)**: Fires per affected row, exposing `OLD` and `NEW`. If `UPDATE ... WHERE 1=0` affects **0 rows**, it fires **0 times**.\n2. **`FOR EACH STATEMENT` (Default in PostgreSQL)**: Fires **1 time** per statement—even if **0 rows** matched `WHERE`! Standard `OLD`/`NEW` scalar variables are NOT available (though PostgreSQL 10+ supports `REFERENCING NEW TABLE AS ...` transition tables).\n3. **SQL Server Note**: T-SQL triggers are *always* statement-level (`inserted` / `deleted` multi-row tables)!",
        keyDetails: [
          "**0-Row Edge Case**: `UPDATE T SET x=1 WHERE FALSE` fires a `FOR EACH ROW` trigger **0 times**, but fires a `FOR EACH STATEMENT` trigger **1 time**!",
          "**PostgreSQL Default**: Omitting `FOR EACH ...` in PostgreSQL defaults to **`FOR EACH STATEMENT`** (MySQL requires `FOR EACH ROW` and does not support statement triggers)."
        ],
        workedExample: {
          title: "Bulk Update Affecting 500 Rows vs 0 Rows",
          scenario:
            "`UPDATE Employees SET salary = salary * 1.05 WHERE dept = 'IT'` matches 500 rows; a second `UPDATE ... WHERE dept = 'None'` matches 0 rows.",
          expectedOutcome:
            "Row-level trigger executes **500 times** on query 1 and **0 times** on query 2. Statement-level trigger executes **1 time** on query 1 AND **1 time** on query 2!"
        },
        visual: {
          title: "Trigger Firing Count: Row-Level vs Statement-Level",
          caption: "Row-level scales with affected row count N (0 if N=0); Statement-level always fires exactly 1 time per command.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Two UPDATE Statements Executed",
            beforeHeaders: ["Statement", "Rows Matched"],
            beforeRows: [
              ["UPDATE Emp ... WHERE dept = 'IT'", "500 rows"],
              ["UPDATE Emp ... WHERE dept = 'None'", "0 rows"]
            ],
            afterTitle: "Number of Trigger Executions",
            afterTables: [
              {
                name: "Row vs Statement Invocation Count",
                headers: ["Statement", "FOR EACH ROW", "FOR EACH STATEMENT"],
                rows: [
                  ["Matches 500 rows", "500 executions (OLD/NEW)", "1 execution"],
                  ["Matches 0 rows", "0 executions", "1 execution"]
                ]
              }
            ]
          },
          components: [
            { label: "FOR EACH ROW", desc: "Fires $N$ times for $N$ rows; accesses `OLD` and `NEW` directly." },
            { label: "FOR EACH STATEMENT", desc: "Fires 1 time even if $N = 0$; ideal for statement auditing or `TRUNCATE` guards." }
          ],
          walkthroughSteps: [
            "Run `UPDATE` matching 500 rows: `FOR EACH ROW` loops 500 times with each row's `OLD`/`NEW`; `FOR EACH STATEMENT` runs once.",
            "Run `UPDATE` matching 0 rows: `FOR EACH ROW` skips completely (0 runs); `FOR EACH STATEMENT` still fires once.",
            "Use PostgreSQL transition tables (`REFERENCING NEW TABLE AS new_rows`) inside statement triggers to process bulk batches in 1 set-based query!"
          ]
        },
        examples: [
          {
            title: "Statement-Level Guard & Transition Table Example (PostgreSQL)",
            description: "Fire once per statement to block writes on maintenance or log batch size.",
            language: "sql",
            code: `-- Statement-level trigger firing ONCE per INSERT with transition table
CREATE OR REPLACE FUNCTION fn_log_bulk_insert()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_cnt INT;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM inserted_rows;
  INSERT INTO BatchAudit(tbl_name, row_count) VALUES ('Employees', v_cnt);
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_emp_batch_stmt
AFTER INSERT ON Employees
REFERENCING NEW TABLE AS inserted_rows
FOR EACH STATEMENT
EXECUTE FUNCTION fn_log_bulk_insert();`,
            output: `CREATE TRIGGER
(Inserting 500 rows fires fn_log_bulk_insert ONCE, logging row_count = 500)`
          }
        ],
        complexity: {
          timeAverage: "Row: $O(N \\cdot C)$; Statement: $O(1)$ or $O(C_{\\text{batch}})$",
          space: "Row: $O(1)$ per row; Statement transition table: $O(N)$",
          notes: "Statement triggers with transition tables beat row triggers significantly on bulk ETL loads."
        },
        prosCons: {
          advantages: [
            "Statement triggers eliminate $N$-times overhead on bulk operations",
            "Row triggers offer simple `OLD`/`NEW` access per tuple"
          ],
          disadvantages: [
            "Forgetting `FOR EACH ROW` in PostgreSQL silently creates a statement trigger where `NEW` is `NULL`!",
            "MySQL supports ONLY `FOR EACH ROW`"
          ],
          useCases: [
            "Row: field normalization, row diff logs; Statement: table-level cache invalidation, `TRUNCATE` blocking, bulk audit summaries"
          ]
        },
        comparisonTable: {
          title: "FOR EACH ROW vs FOR EACH STATEMENT",
          headers: ["Criterion", "FOR EACH ROW", "FOR EACH STATEMENT"],
          rows: [
            ["Executions for 500 Rows", "500 times", "1 time"],
            ["Executions for 0 Rows", "0 times", "1 time"],
            ["`OLD` / `NEW` Row Records", "Available", "Not available (use transition tables)"],
            ["Supports `ON TRUNCATE`?", "No", "Yes (PostgreSQL)"]
          ]
        },
        examPoints: [
          "If an `UPDATE` affects **0 rows**, a `FOR EACH ROW` trigger fires **0 times**, whereas a `FOR EACH STATEMENT` trigger fires **1 time**.",
          "In PostgreSQL, omitting `FOR EACH ROW` defaults to `FOR EACH STATEMENT` (unlike Oracle/MySQL habits!)."
        ],
        relatedConceptIds: ["dbms-sql-trig-intro", "dbms-sql-trig-exec-order", "dbms-sql-trig-delete"],
        quickRevision: [
          {
            id: "qr-rvs-1",
            type: "Output-Based",
            question: "An `UPDATE Orders SET discount = 0 WHERE 1 = 0` matches 0 rows. How many times does an `AFTER UPDATE FOR EACH ROW` trigger fire vs an `AFTER UPDATE FOR EACH STATEMENT` trigger?",
            answer: "Row trigger fires **0 times**; Statement trigger fires **1 time**.",
            explanation: "Statement triggers fire once per executed SQL statement regardless of row count."
          },
          {
            id: "qr-rvs-2",
            type: "Technical",
            question: "Which trigger granularity is required if you want to reference `NEW.salary` directly inside the trigger body?",
            answer: "`FOR EACH ROW`.",
            explanation: "`OLD` and `NEW` represent single-row images and do not exist in scalar form on statement-level triggers."
          }
        ]
      },
      {
        id: "dbms-sql-trig-exec-order",
        title: "Trigger Execution Order & Dialect Rules",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Ordering & Concurrency",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Trigger execution order** defines the exact sequence in which statement-level triggers, row-level `BEFORE` triggers, constraint checks, row-level `AFTER` triggers, and multiple triggers sharing the same event fire.",
        whyItExists:
          "Attaching two triggers to the same table—for example, `trg_a_normalize` and `trg_b_validate`—can produce subtle bugs if validation runs *before* normalization. Knowing your engine's deterministic tie-breaking order is essential.",
        howItWorks:
          "1. **Standard Lifecycle Per DML**:\n   - `BEFORE STATEMENT` triggers\n   - For each row: `BEFORE ROW` -> Physical Write + Immediate Constraints -> `AFTER ROW`\n   - `AFTER STATEMENT` triggers\n2. **Multiple Triggers on Same Event**:\n   - **PostgreSQL**: Fires strictly in **alphabetical order by trigger name** (`trg_01_norm` runs before `trg_02_check`)!\n   - **MySQL 5.7+**: Fires in **creation order** by default, modifiable via `FOLLOWS other_trg` / `PRECEDES other_trg`.\n   - **SQL Server**: Creation order, with `sp_settriggerorder` able to pin one `First` and one `Last` trigger.\n   - **Oracle**: Arbitrary unless `FOLLOWS` is specified.",
        keyDetails: [
          "**PostgreSQL Alphabetical Rule**: Name triggers with numeric prefixes (`trg_01_...`, `trg_02_...`) when order matters!",
          "**PostgreSQL `BEFORE` Chaining**: When two `BEFORE ROW` triggers run in order, the second trigger sees the `NEW` values modified by the first trigger!"
        ],
        workedExample: {
          title: "Ordering Normalization Before Validation on Users",
          scenario:
            "Table `Users` has `trg_01_trim` (`BEFORE INSERT`, trims `email`) and `trg_02_domain` (`BEFORE INSERT`, rejects non-`@revizo.dev` emails) plus `AFTER INSERT` `trg_audit`.",
          expectedOutcome:
            "On `INSERT (' a@revizo.dev ')`: `trg_01_trim` runs first alphabetically (trims space), `trg_02_domain` validates the trimmed string, table writes + checks `UNIQUE`, then `trg_audit` runs last."
        },
        visual: {
          title: "Full Trigger & Constraint Lifecycle Per DML Statement",
          caption: "PostgreSQL chains same-timing triggers alphabetically before passing final rows through constraints to AFTER triggers.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. BEFORE STATEMENT",
                statusNote: "Runs once before any row loop",
                cells: [
                  { label: "trg_stmt_before", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. BEFORE ROW (Alphabetical in Postgres)",
                statusNote: "trg_01_trim -> passes mutated NEW -> trg_02_domain",
                cells: [
                  { label: "trg_01_trim", highlight: "accent" },
                  { label: "trg_02_domain", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Row Write & Constraints",
                statusNote: "NOT NULL, CHECK, PK, UNIQUE, FK verified",
                cells: [
                  { label: "Heap/Index Write", highlight: "success" },
                  { label: "Constraints OK", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. AFTER ROW -> AFTER STATEMENT",
                statusNote: "trg_audit logs finalized row",
                cells: [
                  { label: "AFTER ROW (trg_audit)", highlight: "warn" },
                  { label: "AFTER STATEMENT", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Chained `NEW`", desc: "Output `NEW` of `trg_01` becomes input `NEW` of `trg_02`." },
            { label: "Alphabetical Naming", desc: "PostgreSQL orders same-phase triggers by trigger name (`01` before `02`)." }
          ],
          walkthroughSteps: [
            "DML starts -> `BEFORE STATEMENT` triggers fire once.",
            "For each affected row, `BEFORE ROW` triggers fire in alphabetical name order (`trg_01_trim` then `trg_02_domain`).",
            "Constraints verify and write the row; then `AFTER ROW` and finally `AFTER STATEMENT` triggers fire."
          ]
        },
        examples: [
          {
            title: "Deterministic Alphabetical Ordering of Triggers (PostgreSQL)",
            description: "Prefix trigger names with 01_ and 02_ so normalization precedes validation.",
            language: "sql",
            code: `CREATE TRIGGER trg_01_trim
BEFORE INSERT ON Users
FOR EACH ROW EXECUTE FUNCTION fn_trim_email();

CREATE TRIGGER trg_02_domain_check
BEFORE INSERT ON Users
FOR EACH ROW EXECUTE FUNCTION fn_check_domain();`,
            output: `Execution order: trg_01_trim -> trg_02_domain_check -> Constraints -> AFTER triggers`
          }
        ],
        complexity: {
          timeAverage: "Sum of all chained trigger costs per row",
          space: "$O(1)$",
          notes: "Prefer merging tightly coupled logic into one trigger function when order dependencies are complex."
        },
        prosCons: {
          advantages: [
            "Deterministic ordering (`01_`, `02_` or `FOLLOWS`) prevents race-like ordering bugs"
          ],
          disadvantages: [
            "Relying on implicit creation order breaks silently if someone drops and recreates a trigger during maintenance"
          ],
          useCases: [
            "Multi-step data sanitization -> validation -> auditing pipelines"
          ]
        },
        examPoints: [
          "In PostgreSQL, multiple triggers of the same timing and event on the same table execute in **alphabetical order of trigger name**.",
          "MySQL and Oracle provide **`FOLLOWS` / `PRECEDES`** clauses to specify explicit trigger ordering."
        ],
        relatedConceptIds: ["dbms-sql-trig-before", "dbms-sql-trig-after", "dbms-sql-trig-row-vs-stmt"],
        quickRevision: [
          {
            id: "qr-tord-1",
            type: "Technical",
            question: "In PostgreSQL, if `trg_validate` and `trg_clean` are both `BEFORE INSERT FOR EACH ROW` triggers on `Users`, which fires first?",
            answer: "`trg_clean` (alphabetically `'c'` comes before `'v'`).",
            explanation: "PostgreSQL executes same-type triggers in ascending alphabetical order of their trigger names."
          },
          {
            id: "qr-tord-2",
            type: "Conceptual",
            question: "When `trg_clean` modifies `NEW.email` and returns `NEW`, does `trg_validate` see the original email or the cleaned email?",
            answer: "The cleaned email.",
            explanation: "Each `BEFORE ROW` trigger receives the `NEW` record returned by the preceding `BEFORE ROW` trigger."
          }
        ]
      },
      {
        id: "dbms-sql-trig-recursive",
        title: "Recursive & Cascading Triggers (Infinite Loop Guards)",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Trigger Recursion & Safety",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "**Recursive (or cascading) triggers** occur when an action inside a trigger modifies the **same table** (direct recursion) or modifies Table B whose trigger modifies Table A back (indirect mutual recursion)—risking infinite loops and stack overflow unless explicitly guarded.",
        whyItExists:
          "Stamping `updated_at` via an `AFTER UPDATE` query (`UPDATE Employees SET updated_at = NOW() WHERE emp_id = NEW.emp_id`) instead of a `BEFORE` trigger causes the table to update *itself* endlessly until the DBMS crashes the stack!",
        howItWorks:
          "1. **Direct Recursion**: Trigger on `T` runs `UPDATE T ...`, firing itself again.\n2. **Indirect Cycle**: Trigger on `Orders` updates `Customers`, and trigger on `Customers` updates `Orders`.\n3. **Engine Defaults**:\n   - **PostgreSQL**: Allows recursive firing up to `max_stack_depth` (crashes if unguarded!).\n   - **MySQL**: Strictly **forbids** a trigger from modifying the same table that invoked it (`Can't update table in stored function/trigger`).\n   - **SQL Server**: `RECURSIVE_TRIGGERS` is `OFF` by default for direct recursion (max nesting 32 for indirect cascades).\n4. **3 Clean Guards**: (a) Mutate `NEW` in `BEFORE` instead of running `UPDATE`; (b) Check `pg_trigger_depth() < 1` or `WHEN (OLD.col IS DISTINCT FROM NEW.col)`; (c) Scope triggers with `UPDATE OF specific_col`.",
        keyDetails: [
          "**`pg_trigger_depth()` Guard**: Adding `WHEN (pg_trigger_depth() = 0)` stops a PostgreSQL trigger from firing on nested trigger calls!",
          "**Fixed-Point Convergence**: Even legitimate hierarchical triggers (e.g., propagating manager budget up a tree) must terminate at root (`WHERE mgr_id IS NOT NULL`)."
        ],
        workedExample: {
          title: "Preventing Infinite Trigger Recursion With pg_trigger_depth()",
          scenario:
            "`AFTER UPDATE` trigger on `Accounts(id, bal, audit_cnt)` runs `UPDATE Accounts SET audit_cnt = audit_cnt + 1 WHERE id = NEW.id`.",
          expectedOutcome:
            "Without a guard, `audit_cnt + 1` fires the `AFTER UPDATE` trigger infinitely -> stack overflow! Adding `WHEN (pg_trigger_depth() = 0)` (or `UPDATE OF bal`) stops after 1 step!"
        },
        visual: {
          title: "Infinite Trigger Loop vs Guarded Termination",
          caption: "pg_trigger_depth() = 0 or column scoping (UPDATE OF bal) breaks self-referential trigger cycles cleanly.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "d0",
                title: "Client DML (depth = 0)",
                subtitle: "UPDATE Accounts SET bal = 500",
                items: ["pg_trigger_depth() = 0", "Condition TRUE -> Fires Trigger"],
                tone: "accent"
              },
              {
                id: "d1",
                title: "Trigger Runs Self-Update",
                subtitle: "SET audit_cnt = audit_cnt + 1",
                items: ["Enters nested depth = 1", "Re-evaluates trigger"],
                tone: "warn"
              },
              {
                id: "stop",
                title: "Guard Blocks Loop!",
                subtitle: "depth >= 1 OR bal unchanged",
                items: ["With guard -> STOPS safely", "No guard -> Stack Overflow!"],
                tone: "success"
              }
            ],
            links: [
              { from: "d0", to: "d1", label: "Triggers" },
              { from: "d1", to: "stop", label: "WHEN (pg_trigger_depth() = 0)" }
            ]
          },
          components: [
            { label: "pg_trigger_depth()", desc: "Returns `0` during top-level client DML and `>= 1` inside nested trigger calls." },
            { label: "Column Scoping (`OF bal`)", desc: "Updating `audit_cnt` never fires a trigger watching only `OF bal`." }
          ],
          walkthroughSteps: [
            "Client runs `UPDATE Accounts SET bal = 500` at trigger depth `0`.",
            "Trigger fires (`depth = 0` matches `WHEN`) and increments `audit_cnt`.",
            "Nested `UPDATE` on `audit_cnt` runs at `depth = 1`; `WHEN (pg_trigger_depth() = 0)` is FALSE -> recursion halts immediately!"
          ]
        },
        examples: [
          {
            title: "Guarding Trigger Recursion in PostgreSQL",
            description: "Combine UPDATE OF column scoping and pg_trigger_depth() guard.",
            language: "sql",
            code: `CREATE TRIGGER trg_acct_audit_cnt
AFTER UPDATE OF bal ON Accounts
FOR EACH ROW
WHEN (pg_trigger_depth() = 0 AND OLD.bal IS DISTINCT FROM NEW.bal)
EXECUTE FUNCTION fn_bump_audit_cnt();`,
            output: `CREATE TRIGGER
(Safe: updates audit_cnt once without infinite self-recursion)`
          }
        ],
        complexity: {
          timeAverage: "$O(1)$ with depth guard; $O(H)$ for finite hierarchy propagation of height $H$",
          space: "$O(\\text{depth})$ call stack frames",
          notes: "For same-row timestamps or counters, always prefer a `BEFORE` trigger mutating `NEW` rather than an `AFTER` self-`UPDATE`."
        },
        prosCons: {
          advantages: [
            "Explicit depth/column guards make hierarchical rollups safe"
          ],
          disadvantages: [
            "Hidden A -> B -> A mutual trigger cycles are notoriously hard to diagnose in large schemas"
          ],
          useCases: [
            "Tree-path recalculation, mutual cache-invalidation guards"
          ]
        },
        examPoints: [
          "Never update the same table inside an `AFTER UPDATE` trigger to set a column on the current row—use a **`BEFORE UPDATE`** trigger mutating **`NEW`** instead!",
          "MySQL blocks triggers from updating the invoking table entirely; PostgreSQL relies on `pg_trigger_depth()` / `UPDATE OF col` / `WHEN` guards to avoid stack overflow."
        ],
        relatedConceptIds: ["dbms-sql-trig-before", "dbms-sql-trig-after", "dbms-sql-trig-exec-order"],
        quickRevision: [
          {
            id: "qr-trec-1",
            type: "Scenario",
            question: "A developer writes an `AFTER UPDATE` trigger on `Users` that executes `UPDATE Users SET updated_at = NOW() WHERE id = NEW.id`. What happens in PostgreSQL vs MySQL?",
            answer: "PostgreSQL enters infinite trigger recursion until stack overflow; MySQL immediately throws an error forbidding updates to the triggering table.",
            explanation: "Always set `NEW.updated_at := NOW()` inside a **`BEFORE UPDATE`** trigger instead."
          },
          {
            id: "qr-trec-2",
            type: "Technical",
            question: "What PostgreSQL built-in function in a trigger `WHEN` clause ensures the trigger fires only for direct DML and never from another trigger?",
            answer: "`pg_trigger_depth() = 0` (Wait: in `WHEN` of a trigger definition, `pg_trigger_depth() = 0` evaluates before entering the trigger function!).",
            explanation: "`pg_trigger_depth()` returns 0 for top-level SQL statements and $\\ge 1$ inside nested trigger executions."
          }
        ]
      },
      {
        id: "dbms-sql-trig-vs-proc",
        title: "Triggers vs Stored Procedures",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Architectural Comparison",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "Comparing **Triggers** and **Stored Procedures** contrasts **implicit, event-driven hooks** (fired automatically by table DML, no user arguments, bound to the triggering transaction) against **explicit, caller-invoked routines** (fired via `CALL`/`EXEC`, accepts `IN`/`OUT` parameters, manages workflows).",
        whyItExists:
          "Putting multi-step checkout logic into triggers creates hidden side-effect mazes, while putting mandatory compliance audits only into a stored procedure lets direct `UPDATE` scripts bypass the audit log.",
        howItWorks:
          "1. **Invocation**: Stored Procedures run ONLY when explicitly invoked (`CALL`); Triggers run **automatically** on `INSERT`/`UPDATE`/`DELETE` and **cannot** be called manually.\n2. **Parameters**: Procedures accept `IN`, `OUT`, `INOUT` arguments; Triggers accept **no runtime arguments** (only `OLD`/`NEW` row context).\n3. **Transactions**: Procedures can execute `COMMIT`/`ROLLBACK` (at top level); Triggers NEVER commit/rollback independently—they share the caller's transaction.",
        keyDetails: [
          "**Implicit vs Explicit**: Triggers = implicit (automatic on DML); Procedures = explicit (`CALL`).",
          "**Security Guarantee**: Triggers enforce audit rules even if a DBA edits a row via raw SQL; Procedures only run if callers use the procedure."
        ],
        workedExample: {
          title: "Choosing Between Trigger and Procedure in Payroll",
          scenario:
            "Requirement A: Run monthly payroll batch across 10,000 employees and commit each batch. Requirement B: Automatically log every direct change to `Employees.salary`.",
          expectedOutcome:
            "Requirement A -> **Stored Procedure** (`CALL sp_run_payroll(month)` with parameters & batch commits). Requirement B -> **Trigger** (`AFTER UPDATE OF salary` captures every edit automatically)."
        },
        visual: {
          title: "Triggers vs Stored Procedures Architectural Matrix",
          caption: "Triggers guard data invariants automatically on DML; Procedures orchestrate explicit parameterized workflows.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "trig",
                title: "Database Trigger",
                subtitle: "Implicit / Event-Driven",
                items: [
                  "Fires automatically on DML",
                  "Cannot be CALLed manually",
                  "No IN/OUT params (uses OLD/NEW)",
                  "No COMMIT / ROLLBACK"
                ],
                tone: "warn"
              },
              {
                id: "proc",
                title: "Stored Procedure",
                subtitle: "Explicit / Caller-Driven",
                items: [
                  "Invoked via CALL / EXEC",
                  "Accepts IN, OUT, INOUT params",
                  "Supports COMMIT / ROLLBACK",
                  "Orchestrates workflows"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "proc", to: "trig", label: "DML inside Procedure automatically fires Triggers!" }
            ]
          },
          components: [
            { label: "Trigger", desc: "Unavoidable table-level sentinel reacting to DML." },
            { label: "Procedure", desc: "Explicit API-like entry point accepting arguments." }
          ],
          walkthroughSteps: [
            "User runs `CALL sp_run_payroll('2026-11')` (explicit Stored Procedure).",
            "Inside `sp_run_payroll`, an `UPDATE Employees SET salary = ...` runs.",
            "That `UPDATE` automatically fires `trg_salary_audit` (implicit Trigger) inside the same transaction!"
          ]
        },
        examples: [
          {
            title: "Procedure and Trigger Working Together Cleanly",
            description: "Stored procedure executes explicit business logic while trigger enforces audit logging.",
            language: "sql",
            code: `-- Explicit workflow (Stored Procedure)
CALL sp_give_raise('IT', 10.0);

-- The UPDATE inside sp_give_raise automatically fires trg_salary_audit!
SELECT emp_id, old_sal, new_sal FROM SalaryAudit;`,
            output: `emp_id | old_sal | new_sal
-------+---------+--------
1      | 70000   | 77000`
          }
        ],
        complexity: {
          timeAverage: "Procedure: explicit call cost; Trigger: adds hidden per-row/per-stmt overhead to every DML",
          space: "$O(1)$",
          notes: "Keep triggers minimal and avoid calling heavy external logic inside them."
        },
        prosCons: {
          advantages: [
            "Triggers cannot be bypassed by ad-hoc SQL queries",
            "Procedures keep complex business workflows explicit, parameterized, and debuggable"
          ],
          disadvantages: [
            "Overusing triggers makes schema behavior opaque during debugging"
          ],
          useCases: [
            "Triggers: immutable auditing, timestamps, cross-table invariants; Procedures: batch jobs, multi-step transactions"
          ]
        },
        comparisonTable: {
          title: "Trigger vs Stored Procedure",
          headers: ["Dimension", "Trigger", "Stored Procedure"],
          rows: [
            ["How Executed", "Automatically by DBMS on DML/DDL event", "Explicitly via `CALL` or `EXEC`"],
            ["Parameters", "None (uses `OLD`/`NEW` context)", "Supports `IN`, `OUT`, `INOUT`"],
            ["Transaction Control", "Forbidden (`COMMIT`/`ROLLBACK` illegal)", "Allowed at top level"],
            ["Primary Role", "Enforcing audits & invariants automatically", "Executing parameterized business workflows"]
          ]
        },
        examPoints: [
          "You **cannot** invoke a Trigger using `CALL` or `EXEC`, and Triggers **cannot** take `IN`/`OUT` parameters or run `COMMIT`/`ROLLBACK`.",
          "DML executed *inside* a Stored Procedure will still fire triggers attached to the modified tables."
        ],
        relatedConceptIds: ["dbms-sql-trig-intro", "dbms-sql-proc-intro", "dbms-sql-proc-vs-func"],
        quickRevision: [
          {
            id: "qr-tvp-1",
            type: "Comparison",
            question: "State two things a Stored Procedure can do that a Database Trigger CANNOT do.",
            answer: "Accept `IN`/`OUT`/`INOUT` runtime parameters via `CALL`, and execute `COMMIT`/`ROLLBACK`.",
            explanation: "Triggers fire implicitly without arguments inside the caller's transaction."
          },
          {
            id: "qr-tvp-2",
            type: "Scenario",
            question: "Security policy requires logging EVERY change to `Salary`, even if an admin edits the table manually in `psql`. Should you put the audit logic in a Stored Procedure or a Trigger?",
            answer: "A Trigger (`AFTER UPDATE/DELETE/INSERT`).",
            explanation: "A Stored Procedure only logs if callers remember to use it; a Trigger fires automatically on every table write."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-indexes-opt",
    title: "7. Indexes, B+ Trees & Query Optimization",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "Accelerating disk lookups via B-Tree and Hash indexes, Clustered vs Non-Clustered physical storage architectures, B+ Tree node fanout & linked leaves, and cost-based Query Optimization with `EXPLAIN` execution plans.",
    concepts: [
      {
        id: "dbms-sql-indexes",
        title: "Database Indexes (B-Tree & Hash Indexes)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Index Structures",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **database index** is an auxiliary search data structure—most commonly a balanced **B-Tree / B+ Tree** (supporting equality and range queries) or a **Hash Index** (supporting $O(1)$ equality-only lookups)—built on one or more columns to locate rows without a full table scan.",
        whyItExists:
          "Scanning a 100-million-row heap table sequentially (`Seq Scan`) reads gigabytes of disk pages for a single user lookup (`WHERE email = 'a@b.com'`). An index shrinks millions of page reads down to 3–4 page hops.",
        howItWorks:
          "1. **B-Tree / B+ Tree Index (Default)**: Keeps keys sorted in a balanced multi-way search tree, accelerating `=`, `<`, `<=`, `>`, `>=`, `BETWEEN`, `ORDER BY`, and prefix `LIKE 'abc%'`.\n2. **Hash Index**: Hashes key $k \\to h(k)$ into a bucket array for $O(1)$ equality (`=`), but **cannot** handle range queries (`>`, `BETWEEN`), sorting (`ORDER BY`), or `LIKE`.\n3. **Composite Index Leftmost Prefix Rule**: An index on `(dept, salary)` accelerates `WHERE dept = 'IT'` and `WHERE dept = 'IT' AND salary > 50000`, but **cannot** accelerate `WHERE salary > 50000` alone efficiently.\n4. **Write Amplification**: Every `INSERT`, `UPDATE`, or `DELETE` must also update every index on the table.",
        keyDetails: [
          "**Sargability**: Wrapping an indexed column in a function (`WHERE LOWER(email) = ...` or `WHERE YEAR(dt) = 2026`) defeats standard B-Tree index use unless an expression index exists!",
          "**Composite Leftmost Rule**: `INDEX(a, b, c)` accelerates `(a)`, `(a, b)`, and `(a, b, c)`—not `(b)` alone.",
          "**Hash Limit**: Hash indexes support ONLY `=` (equality); range predicates fall back to Sequential Scan."
        ],
        workedExample: {
          title: "Index Lookup vs Full Table Scan on 1M Users",
          scenario:
            "`Users(uid, dept, salary)` has 1,000,000 rows (~20,000 disk pages) with `CREATE INDEX idx_dept_sal ON Users(dept, salary)`.",
          expectedOutcome:
            "`WHERE dept = 'IT' AND salary > 80000` uses `idx_dept_sal` (~4 page reads). `WHERE salary > 80000` (missing leftmost `dept`) cannot seek `idx_dept_sal` and falls back to scanning 20,000 pages!"
        },
        visual: {
          title: "B-Tree Index vs Hash Index Query Capabilities",
          caption: "B-Tree preserves sorted order for ranges and sorting; Hash maps keys via h(k) for O(1) equality only.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "btree",
                title: "B-Tree / B+ Tree Index",
                subtitle: "Sorted Balanced Tree (Default)",
                items: [
                  "Supports =, <, >, BETWEEN",
                  "Supports ORDER BY & LIKE 'abc%'",
                  "Composite leftmost prefix (a, b)",
                  "O(log_F N) disk reads (~3-4 hops)"
                ],
                tone: "success"
              },
              {
                id: "hash",
                title: "Hash Index",
                subtitle: "Bucket Hash Table h(k)",
                items: [
                  "Supports = ONLY (exact match)",
                  "NO <, >, BETWEEN, LIKE, ORDER BY",
                  "No partial composite prefix match",
                  "O(1) average bucket lookup"
                ],
                tone: "warn"
              }
            ],
            links: [
              { from: "btree", to: "hash", label: "Trade range flexibility for O(1) exact match" }
            ]
          },
          components: [
            { label: "B-Tree Index", desc: "Default in PostgreSQL, MySQL InnoDB, Oracle, SQL Server." },
            { label: "Hash Index", desc: "Specialized for exact equality (`WHERE token = '...'`)." }
          ],
          walkthroughSteps: [
            "Evaluate `WHERE dept = 'IT' AND salary BETWEEN 60000 AND 90000`: B-Tree seeks `('IT', 60000)` and walks sequentially to `90000`.",
            "Evaluate same range query on Hash Index: hash buckets scatter keys randomly (`h(60000)` is nowhere near `h(60001)`), forcing a full Seq Scan!",
            "Avoid non-sargable predicates like `WHERE salary + 1000 > 80000`; rewrite as `WHERE salary > 79000`."
          ]
        },
        examples: [
          {
            title: "Composite Index & Sargable Predicate Rewrite",
            description: "Create a composite B-Tree index and write sargable range predicates.",
            language: "sql",
            code: `CREATE INDEX idx_dept_sal ON Users(dept, salary);

-- Uses idx_dept_sal (leftmost prefix + sargable):
SELECT uid, salary FROM Users
WHERE dept = 'IT' AND salary > 79000;

-- Defeats idx_dept_sal (non-sargable function on indexed col):
-- SELECT uid FROM Users WHERE LOWER(dept) = 'it';`,
            output: `Index Scan using idx_dept_sal on Users (cost=0.42..8.44)`
          }
        ],
        complexity: {
          timeAverage: "B-Tree: $O(\\log_F N)$ (~3-4 I/Os); Hash: $O(1)$ equality",
          timeWorst: "B-Tree: $O(\\log_F N)$; Seq Scan fallback: $O(N)$",
          space: "$O(N)$ extra disk/RAM per index",
          notes: "Too many indexes slow down `INSERT`/`UPDATE`/`DELETE` and bloat buffer pool memory."
        },
        prosCons: {
          advantages: [
            "Orders-of-magnitude faster `SELECT`, `JOIN`, `UNIQUE`, and `ORDER BY` queries"
          ],
          disadvantages: [
            "Slows down `INSERT`/`UPDATE`/`DELETE` due to index maintenance",
            "Consumes additional disk storage and RAM cache"
          ],
          useCases: [
            "Foreign keys, high-selectivity `WHERE` filters, sorting columns (`ORDER BY created_at DESC`)"
          ]
        },
        comparisonTable: {
          title: "B-Tree Index vs Hash Index",
          headers: ["Capability", "B-Tree / B+ Tree", "Hash Index"],
          rows: [
            ["Equality (`=`)", "Yes ($O(\\log_F N)$)", "Yes ($O(1)$ average)"],
            ["Range (`<`, `>`, `BETWEEN`)", "Yes (ordered leaves)", "No"],
            ["Prefix `LIKE 'foo%'`", "Yes", "No"],
            ["Accelerates `ORDER BY`?", "Yes", "No"]
          ]
        },
        examPoints: [
          "**Hash Indexes CANNOT answer range queries (`<`, `>`, `BETWEEN`) or `ORDER BY`**—only exact equality (`=`).",
          "**Leftmost Prefix Rule**: A composite index on `(A, B, C)` cannot be used efficiently for `WHERE B = 5` alone.",
          "**Sargable Queries**: Never apply functions/arithmetic to an indexed column (`YEAR(dt) = 2026`); rewrite as a range (`dt >= '2026-01-01' AND dt < '2027-01-01'`)."
        ],
        relatedConceptIds: ["dbms-sql-b-plus-tree", "dbms-sql-clustered-nonclustered", "dbms-sql-query-optimization"],
        quickRevision: [
          {
            id: "qr-idx-1",
            type: "Scenario",
            question: "You have `CREATE INDEX idx_name_city ON Customers(name, city);`. Which query can use this index effectively: `WHERE city = 'Pune'` or `WHERE name = 'Asha'`?",
            answer: "`WHERE name = 'Asha'`.",
            explanation: "`name` is the leftmost column of the composite B-Tree index; filtering solely on `city` skips the leading sort key."
          },
          {
            id: "qr-idx-2",
            type: "Comparison",
            question: "Why does `SELECT * FROM Orders WHERE amount BETWEEN 100 AND 500` ignore a Hash Index on `amount`?",
            answer: "Hash functions scatter adjacent numeric values across unrelated buckets, making range scans impossible.",
            explanation: "Range predicates require an order-preserving structure like a B+ Tree."
          }
        ]
      },
      {
        id: "dbms-sql-clustered-nonclustered",
        title: "Clustered vs Non-Clustered Index (Covering Index)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Physical Row Organization",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **Clustered Index** physically sorts and stores the actual **table data rows directly inside its B+ Tree leaf pages** (at most **one** per table), whereas a **Non-Clustered (Secondary) Index** stores a separate sorted tree whose leaves hold `(index_key, row_pointer)` requiring a second lookup unless all queried columns are covered.",
        whyItExists:
          "Understanding why secondary index lookups can still trigger millions of random disk seeks—and how **Covering Indexes (`INCLUDE`)** eliminate that second hop—is key to real-world SQL tuning.",
        howItWorks:
          "1. **Clustered Index (e.g., MySQL InnoDB Primary Key, SQL Server Clustered PK)**: Leaf pages *are* the data rows! A range scan `WHERE id BETWEEN 100 AND 200` reads contiguous data pages sequentially with zero extra jumps.\n2. **Non-Clustered Index**: Leaves store `(secondary_key, cluster_key_or_RID)`. Finding a row takes: (a) traverse secondary tree -> get pointer, (b) **Key/Heap Lookup** (traverse clustered tree or read heap page via TID/RID) to fetch remaining columns.\n3. **Index-Only Scan (Covering Index)**: `CREATE INDEX idx_cover ON Emp(dept) INCLUDE (salary)` stores `salary` inside the secondary leaf so `SELECT salary FROM Emp WHERE dept = 'IT'` never touches the main table at all!",
        keyDetails: [
          "**Max 1 Clustered Index**: A table's rows can only be physically sorted in **one** order on disk; you can have many Non-Clustered indexes.",
          "**UUID Random PK Penalty**: Using random UUIDv4 as a Clustered PK fragments leaf pages on every insert; monotonic IDs or UUIDv7 append sequentially.",
          "**PostgreSQL Heap + Secondary**: PostgreSQL tables are unordered heaps by default (all indexes are non-clustered pointing to `(page, item)` TIDs; `CLUSTER tbl USING idx` is a one-time physical reorder)."
        ],
        workedExample: {
          title: "Primary Clustered Lookup vs Secondary Key Lookup vs Covering Index",
          scenario:
            "`Employees(emp_id PK_Clustered, dept, name, salary)` has Clustered Index on `emp_id` and Non-Clustered Index on `dept`.",
          expectedOutcome:
            "`WHERE emp_id = 5` hits the data row in **1 tree traversal**. `WHERE dept = 'IT'` (selecting `salary`) traverses `idx_dept` -> gets `emp_id=5` -> traverses Clustered PK (`Key Lookup`)! Adding `INCLUDE (salary)` turns it into a 1-hop **Index-Only Scan**."
        },
        visual: {
          title: "Clustered Index (Inline Rows) vs Non-Clustered Index (Pointer Hop)",
          caption: "Clustered leaf pages store full tuples directly; Non-Clustered leaves store pointers unless covering columns are included.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "cl",
                title: "Clustered Index (emp_id)",
                subtitle: "Max 1 Per Table",
                items: [
                  "Root -> Internal -> Leaf",
                  "Leaf = FULL ROW (emp_id, dept, name, salary)",
                  "1 traversal, sequential range I/O"
                ],
                tone: "success"
              },
              {
                id: "ncl",
                title: "Non-Clustered Index (dept)",
                subtitle: "Many Allowed Per Table",
                items: [
                  "Leaf = ('IT', ptr -> emp_id=5)",
                  "Needs Key/Heap Lookup for salary",
                  "Covering INCLUDE(salary) avoids 2nd hop!"
                ],
                tone: "accent"
              }
            ],
            links: [
              { from: "ncl", to: "cl", label: "Key Lookup (if non-covering)" }
            ]
          },
          components: [
            { label: "Inline Clustered Leaf", desc: "Data lives directly inside the B+ Tree leaf pages sorted by `emp_id`." },
            { label: "Covering Index (`INCLUDE`)", desc: "Embeds `salary` inside the non-clustered leaf to achieve an **Index-Only Scan**." }
          ],
          walkthroughSteps: [
            "Query `SELECT * FROM Employees WHERE emp_id = 5`: traverses Clustered B+ Tree once and reads full row right from leaf.",
            "Query `SELECT salary FROM Employees WHERE dept = 'IT'` using plain `idx_dept`: gets `emp_id=5` from `idx_dept`, then climbs Clustered Tree to read `salary`.",
            "Upgrade to `CREATE INDEX idx_dept_cov ON Employees(dept) INCLUDE (salary)`: `salary` is answered straight from `idx_dept_cov` leaf!"
          ]
        },
        examples: [
          {
            title: "Creating a Covering Index for Index-Only Scans",
            description: "Eliminate secondary heap/key lookups using INCLUDE.",
            language: "sql",
            code: `-- Plain non-clustered index (requires table lookup for salary)
CREATE INDEX idx_emp_dept ON Employees(dept);

-- Covering index (enables Index-Only Scan for dept -> salary)
CREATE INDEX idx_emp_dept_cov ON Employees(dept) INCLUDE (salary);

SELECT SUM(salary) FROM Employees WHERE dept = 'IT';`,
            output: `Index Only Scan using idx_emp_dept_cov on Employees (Heap Fetches: 0)`
          }
        ],
        complexity: {
          timeAverage: "Clustered: $O(\\log_F N)$; Non-Clustered: $O(\\log_F N) + K \\cdot \\text{lookup}$ (or $O(\\log_F N)$ if covering)",
          space: "Clustered: $O(N)$ (IS the table); Non-Clustered: $O(N)$ separate structure",
          notes: "If a non-clustered query matches >15–20% of table rows, the optimizer often switches to a full `Seq Scan` to avoid random lookups!"
        },
        prosCons: {
          advantages: [
            "Clustered indexes make primary-key range scans super fast via contiguous leaf pages",
            "Non-clustered covering indexes deliver Index-Only Scans without changing physical table order"
          ],
          disadvantages: [
            "Updating a Clustered PK key (or inserting random UUIDv4 keys) causes expensive physical page splits and row movement",
            "Wide `INCLUDE` columns enlarge non-clustered index size"
          ],
          useCases: [
            "Clustered: monotonic PKs (`BIGINT IDENTITY`, `UUIDv7`), time-series clustering; Covering Non-Clustered: high-frequency read endpoints"
          ]
        },
        comparisonTable: {
          title: "Clustered Index vs Non-Clustered Index",
          headers: ["Property", "Clustered Index", "Non-Clustered Index"],
          rows: [
            ["Max Count Per Table", "Strictly 1", "Multiple (dozens allowed)"],
            ["What Leaf Pages Store", "Actual table data rows", "`(IndexKey, RowPointer)` (+ optional `INCLUDE` cols)"],
            ["Physical Table Order", "Matches index key order", "Independent of physical table order"],
            ["Extra Table Lookup Needed?", "No (1 traversal)", "Yes, unless Covering (`Index-Only Scan`)"]
          ]
        },
        examPoints: [
          "A table can have at most **ONE Clustered Index** (because physical rows can only be sorted in one order), whereas it can have **many Non-Clustered Indexes**.",
          "A **Covering Index** includes all columns referenced in `SELECT`/`WHERE` so the DBMS performs an **Index-Only Scan** with zero main-table lookups."
        ],
        relatedConceptIds: ["dbms-sql-indexes", "dbms-sql-b-plus-tree", "dbms-sql-query-optimization"],
        quickRevision: [
          {
            id: "qr-cnc-1",
            type: "Conceptual",
            question: "Why can a single relational table have at most ONE Clustered Index?",
            answer: "Because a Clustered Index defines the actual physical storage order of the data rows on disk, and rows can only be physically ordered in one way.",
            explanation: "Non-Clustered indexes create separate sorted pointer structures, so many can coexist."
          },
          {
            id: "qr-cnc-2",
            type: "Scenario",
            question: "A query runs `SELECT salary FROM Emp WHERE dept = 'IT'` millions of times/day. How do you make `idx_dept` avoid touching the main `Emp` table altogether?",
            answer: "Convert it to a Covering Index: `CREATE INDEX idx_dept_cov ON Emp(dept) INCLUDE (salary);`.",
            explanation: "Storing `salary` in the index leaf allows the engine to satisfy the query with an Index-Only Scan."
          }
        ]
      },
      {
        id: "dbms-sql-b-plus-tree",
        title: "B+ Tree Storage Index (Internal Nodes, Linked Leaves & Fanout)",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Storage Engine Internals",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "A **B+ Tree** is a self-balancing $m$-way search tree tailored for disk/SSD blocks where **internal nodes store only routing keys + child pointers** (maximizing fanout $F$) and **all data records/pointers reside exclusively in doubly-linked leaf pages**.",
        whyItExists:
          "Binary search trees (AVL/Red-Black) have fanout $2$, needing $\\log_2(10^8) \\approx 27$ random pointer hops (27 SSD reads!). Packing ~200–500 routing keys into one 8 KB–16 KB disk page shrinks tree height to just 3–4 levels and enables fast sequential range scans across linked leaves.",
        howItWorks:
          "1. **High Fanout ($F$)**: Because internal nodes do **not** store heavy data payloads (unlike standard B-Trees), hundreds of separator keys fit inside a single 8 KB/16 KB page ($h = \\lceil \\log_F N \\rceil \\le 4$ for 100M rows!).\n2. **Leaf-Only Data Storage**: Every search key ends at the bottom leaf level, giving uniform search depth and keeping leaf pages doubly linked (`prev` $\\leftrightarrow$ `next`).\n3. **Range Scan Efficiency**: For `WHERE id BETWEEN 30 AND 75`, descend Root -> Leaf Page once, then walk sideways across `next` leaf pointers without ever climbing back up the tree!\n4. **Split & Merge Balancing**: When a leaf page overflows, it splits 50/50 and promotes a copy of the split key upward; underflows merge or borrow from siblings.",
        keyDetails: [
          "**B-Tree vs B+ Tree**: Classic B-Tree puts data pointers in internal nodes too (lower fanout, clumsy range traversal); **B+ Tree** puts data ONLY in linked leaves (higher fanout, trivial range scans).",
          "**Page Fanout Math**: With 16 KB pages and ~32 B `(key, child_ptr)` entries, fanout $F \\approx 500$; 3 levels index $500^3 = 125\\text{ million}$ keys!",
          "**Root + Level 1 Cached in RAM**: The top levels sit permanently in the buffer pool, so most index lookups do only 1–2 physical SSD reads."
        ],
        workedExample: {
          title: "Searching Range [30..75] in a 3-Leaf B+ Tree",
          scenario:
            "Root separator keys `[30 | 60]`. Leaf 1 holds `[10, 20]`, Leaf 2 holds `[30, 45]`, Leaf 3 holds `[60, 75, 90]`, linked via `prev <-> next`.",
          expectedOutcome:
            "Query `BETWEEN 30 AND 75` checks Root (`30 <= 30 < 60` -> middle child), lands on Leaf 2 (`30, 45`), follows `next` link directly to Leaf 3 (`60, 75`), and stops at `90 > 75`."
        },
        visual: {
          title: "B+ Tree Routing Internal Node & Doubly-Linked Leaf Chain",
          caption: "Internal nodes route searches using compact separator keys; range queries walk horizontally across linked leaves.",
          spec: {
            kind: "tree",
            viewBoxWidth: 520,
            viewBoxHeight: 205,
            nodes: [
              { id: "root", x: 260, y: 38, label: "[ 30 | 60 ]", sub: "Internal Routing Node", highlight: "accent" },
              { id: "l1", x: 95, y: 145, label: "10, 20", sub: "Leaf 1", highlight: "warn" },
              { id: "l2", x: 260, y: 145, label: "30, 45", sub: "Leaf 2 (Hit!)", highlight: "success" },
              { id: "l3", x: 425, y: 145, label: "60, 75, 90", sub: "Leaf 3 (Range)", highlight: "success" }
            ],
            edges: [
              { from: "root", to: "l1", label: "< 30" },
              { from: "root", to: "l2", label: "30..59", highlight: true },
              { from: "root", to: "l3", label: ">= 60" },
              { from: "l1", to: "l2", label: "next", dashed: true },
              { from: "l2", to: "l3", label: "next", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "Internal Node (`[30 | 60]`)", desc: "Contains zero row payloads—only routing keys and child page pointers." },
            { label: "Linked Leaf Pages", desc: "Hold all `(key, row/ptr)` entries sorted and linked horizontally for `BETWEEN` scans." }
          ],
          walkthroughSteps: [
            "Binary search inside Root `[30 | 60]` routes `30` down the middle pointer (`30..59`) to Leaf 2.",
            "Read `30` and `45` from Leaf 2 sequentially.",
            "Follow Leaf 2's horizontal `next` pointer straight to Leaf 3, read `60, 75`, and stop before `90`."
          ]
        },
        extraVisuals: [
          {
            title: "B-Tree (Data Pointers in Every Node) vs B+ Tree (Linked Leaves Only)",
            caption: "Classic B-Tree stores row pointers in internal nodes (lower fanout); B+ Tree keeps internal nodes pointer-free for higher fanout.",
            spec: {
              kind: "tree",
              viewBoxWidth: 520,
              viewBoxHeight: 205,
              nodes: [
                { id: "bt-root", x: 260, y: 38, label: "[ 30 (RowPtr) | 60 (RowPtr) ]", sub: "B-Tree Internal (Keys + Data Ptrs)", highlight: "warn" },
                { id: "bt-l1", x: 95, y: 145, label: "10 (Ptr), 20 (Ptr)", sub: "Unlinked Leaf 1", highlight: "accent" },
                { id: "bt-l2", x: 260, y: 145, label: "45 (Ptr)", sub: "Unlinked Leaf 2", highlight: "accent" },
                { id: "bt-l3", x: 425, y: 145, label: "75 (Ptr), 90 (Ptr)", sub: "Unlinked Leaf 3", highlight: "accent" }
              ],
              edges: [
                { from: "bt-root", to: "bt-l1", label: "< 30" },
                { from: "bt-root", to: "bt-l2", label: "31..59" },
                { from: "bt-root", to: "bt-l3", label: "> 60" }
              ]
            },
            components: [
              { label: "B-Tree Internal Node", desc: "Carries both keys and row pointers, reducing page fanout." },
              { label: "Unlinked Leaves", desc: "Range scans must climb back up to internal nodes instead of walking sideways." }
            ],
            walkthroughSteps: [
              "Search for key 30 can stop at the Root if the row pointer is stored there.",
              "Range scan BETWEEN 30 AND 75 must visit Root -> Leaf 2 -> Root -> Leaf 3."
            ]
          }
        ],
        examples: [
          {
            title: "Range Scan & Clustered B+ Tree Ordering in SQL",
            description: "Query benefiting directly from B+ Tree linked leaf traversal.",
            language: "sql",
            code: `-- Root seek to 30, then horizontal linked-leaf walk through 75
SELECT emp_id, name
FROM Employees
WHERE emp_id BETWEEN 30 AND 75
ORDER BY emp_id ASC;`,
            output: `Index Scan using pk_employees (no external Sort needed — leaves already sorted!)`
          }
        ],
        complexity: {
          timeAverage: "Point search: $O(\\log_F N)$; Range scan of $K$ items: $O(\\log_F N + K/B)$",
          space: "$O(N)$ across balanced leaf + internal pages",
          notes: "Fill factor (default ~70–90%) leaves room for future inserts before triggering page splits."
        },
        prosCons: {
          advantages: [
            "Extremely shallow height ($\le 4$ levels for 100M+ rows) thanks to high internal fanout",
            "Doubly-linked leaves make range queries and `ORDER BY` sequential and sort-free"
          ],
          disadvantages: [
            "Random key inserts cause 50/50 page splits, fragmentation, and write amplification"
          ],
          useCases: [
            "Primary storage engine for InnoDB, PostgreSQL B-Tree indexes, SQLite, Oracle, and modern filesystems"
          ]
        },
        examPoints: [
          "Key difference between **B-Tree** and **B+ Tree**: B+ Tree stores **only routing keys** in internal nodes (higher fanout!) and links **all leaf nodes** horizontally for fast range scans.",
          "Every leaf node in a B+ Tree sits at the **exact same depth** from the root (balanced)."
        ],
        relatedConceptIds: ["dbms-sql-indexes", "dbms-sql-clustered-nonclustered", "dbms-sql-query-optimization"],
        quickRevision: [
          {
            id: "qr-bpt-1",
            type: "Comparison",
            question: "Why do relational databases overwhelmingly prefer **B+ Trees** over classic **B-Trees** for indexes?",
            answer: "B+ Trees omit data records from internal nodes (increasing fanout and shrinking tree height) and link all leaves sequentially for fast range scans.",
            explanation: "Range scans in a classic B-Tree require expensive in-order tree traversals back up and down internal nodes."
          },
          {
            id: "qr-bpt-2",
            type: "Technical",
            question: "If a B+ Tree has page fanout $F = 200$ and indexes $N = 8,000,000$ rows, roughly how many levels deep is the tree?",
            answer: "3 levels ($200^3 = 8,000,000$).",
            explanation: "Even 8 million keys require only 3 hops from root to leaf."
          }
        ]
      },
      {
        id: "dbms-sql-query-optimization",
        title: "Query Optimizer, Execution Plans & EXPLAIN",
        difficulty: "Advanced",
        estimatedReadMins: 7,
        subtopic: "Query Planning & Tuning",
        syllabusTags: ["SQL Queries (10%)"],
        definition:
          "The **Cost-Based Query Optimizer (CBO)** translates declarative SQL into the lowest-estimated-cost physical **Execution Plan** (choosing scan types, join algorithms, and join orders using table histograms and statistics), which engineers inspect via **`EXPLAIN [ANALYZE]`**.",
        whyItExists:
          "Because SQL specifies *what* data you want—not *how* to fetch it—the same query can take 2 milliseconds (Index Scan + Hash Join) or 45 seconds (Seq Scan + Nested Loop) depending on table statistics, indexes, and join order.",
        howItWorks:
          "1. **Parser & Rewriter**: Checks syntax, resolves catalog names, and expands Views/CTEs.\n2. **Logical Optimization (Algebraic Pushdown)**: Pushes `WHERE` filters and `SELECT` projections down *before* joins (`Selection Pushdown`) to shrink intermediate row counts early.\n3. **Cost-Based Physical Plan Selection**: Uses `ANALYZE` statistics (row counts, MCVs, histograms) to pick among:\n   - **Scans**: `Seq Scan` vs `Index Scan` vs `Index-Only Scan` vs `Bitmap Index Scan`.\n   - **Joins**: `Nested Loop Join` (small outer + indexed inner), `Hash Join` (large unsorted tables), `Merge Join` (pre-sorted/indexed inputs).\n4. **`EXPLAIN` vs `EXPLAIN ANALYZE`**: `EXPLAIN` prints *estimated* plan/cost without running the query; `EXPLAIN ANALYZE` **actually executes** the query and prints real row counts and millisecond timings!",
        keyDetails: [
          "**`EXPLAIN ANALYZE` Executes DML!**: Running `EXPLAIN ANALYZE DELETE FROM ...` actually deletes rows unless wrapped in `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`!",
          "**Estimated vs Actual Rows**: A huge mismatch (`rows=10` estimated vs `actual rows=500000`) signals stale statistics -> run `ANALYZE table_name;`!",
          "**Join Selection Heuristic**: Tiny + Indexed = `Nested Loop`; Large + Unsorted = `Hash Join`; Already Sorted = `Merge Join`."
        ],
        workedExample: {
          title: "Diagnosing Slow Query With EXPLAIN ANALYZE & Selection Pushdown",
          scenario:
            "Query joins `Orders (1M rows)` and `Customers (50k rows)` filtering `WHERE c.country = 'IN' AND o.total > 5000`. Stale stats think `Customers` has 10 rows -> planner picks Nested Loop taking 8s.",
          expectedOutcome:
            "`EXPLAIN ANALYZE` reveals `estimated rows=10, actual rows=15000`. Running `ANALYZE Customers;` updates statistics -> optimizer switches to `Hash Join` + Selection Pushdown -> drops to 40 ms!"
        },
        visual: {
          title: "SQL Query Compilation -> Cost-Based Optimizer -> EXPLAIN Plan",
          caption: "The CBO uses table histograms to choose scan methods and join algorithms; EXPLAIN ANALYZE compares estimates vs reality.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "sql",
                title: "1. Parse & Rewrite",
                subtitle: "AST + View Expansion",
                items: ["Syntax check", "Push WHERE below JOIN"],
                tone: "neutral"
              },
              {
                id: "cbo",
                title: "2. Cost-Based Optimizer",
                subtitle: "Uses ANALYZE Stats",
                items: ["Index vs Seq Scan", "Nested Loop vs Hash vs Merge Join"],
                tone: "accent"
              },
              {
                id: "exp",
                title: "3. EXPLAIN ANALYZE",
                subtitle: "Verify Reality!",
                items: ["Compare est vs actual rows", "Spot Seq Scans & Hash Spills"],
                tone: "success"
              }
            ],
            links: [
              { from: "sql", to: "cbo", label: "Logical Plan" },
              { from: "cbo", to: "exp", label: "Physical Plan" }
            ]
          },
          components: [
            { label: "Selection Pushdown", desc: "Applies `WHERE` filters *before* joining to shrink hash table size." },
            { label: "Statistics (`ANALYZE`)", desc: "Accurate cardinality estimates keep the CBO from choosing bad Nested Loops." }
          ],
          walkthroughSteps: [
            "Parser builds relational tree and pushes `c.country = 'IN'` and `o.total > 5000` below the `JOIN`.",
            "CBO estimates selectivity using `ANALYZE` histograms and picks `Hash Join` over `Nested Loop`.",
            "Run `EXPLAIN (ANALYZE, BUFFERS)` to confirm `actual time`, zero disk sort spills, and accurate row estimates."
          ]
        },
        examples: [
          {
            title: "Inspecting Execution Plan & Updating Table Statistics",
            description: "Use EXPLAIN ANALYZE to inspect scan/join choice and buffer hits.",
            language: "sql",
            code: `ANALYZE Customers;
ANALYZE Orders;

EXPLAIN (ANALYZE, BUFFERS)
SELECT c.name, o.oid, o.total
FROM Customers c
JOIN Orders o ON o.cid = c.cid
WHERE c.country = 'IN' AND o.total > 5000;`,
            output: `Hash Join  (cost=120.50..1840.20 rows=420 width=36) (actual time=2.1..38.4 rows=415 loops=1)
  Hash Cond: (o.cid = c.cid)
  ->  Index Scan using idx_orders_total on Orders o  (actual rows=1200)
  ->  Hash  (actual rows=15000)
        ->  Index Scan using idx_cust_country on Customers c  (actual rows=15000)`
          }
        ],
        complexity: {
          timeAverage: "Hash Join: $O(N + M)$; Merge Join: $O(N \\log N + M \\log M)$ (or $O(N+M)$ pre-sorted); Nested Loop: $O(N \\log M)$ indexed",
          space: "Hash Join: $O(\\min(N, M))$ hash table in `work_mem`; Merge/Nested: $O(1)$ if pre-sorted",
          notes: "If `work_mem` is too small, Hash Join or Sort spills temporary batches to SSD, hurting latency."
        },
        prosCons: {
          advantages: [
            "Declarative CBO adapts automatically as tables grow from 1k to 100M rows",
            "`EXPLAIN (ANALYZE, BUFFERS)` pinpoints exact bottleneck nodes without guessing"
          ],
          disadvantages: [
            "Outdated stats or correlated columns (`city` + `zip`) can mislead cardinality estimates"
          ],
          useCases: [
            "Diagnosing slow production queries, validating index usage, tuning join memory"
          ]
        },
        comparisonTable: {
          title: "Physical Join Algorithms Chosen by the Optimizer",
          headers: ["Join Algorithm", "Best Input Scenario", "Complexity", "Supports Non-Equi Joins (`<`, `>`)?"],
          rows: [
            ["`Nested Loop`", "Small outer set + indexed inner key", "$O(N \\log M)$ indexed / $O(N \\cdot M)$ unindexed", "Yes"],
            ["`Hash Join`", "Large unsorted tables (`=` join only)", "$O(N + M)$ avg", "No (`=` only)"],
            ["`Sort-Merge Join`", "Large inputs already sorted by index", "$O(N + M)$ pre-sorted", "Limited (mainly `=`)"]
          ]
        },
        examPoints: [
          "**`EXPLAIN`** shows only *estimated* plan/costs without executing; **`EXPLAIN ANALYZE`** actually **executes** the statement and reports real timings and row counts.",
          "Always wrap `EXPLAIN ANALYZE` on `INSERT`/`UPDATE`/`DELETE` inside `BEGIN; ... ROLLBACK;` so test runs don't mutate production data.",
          "Logical optimization rule: always push **Selections ($\sigma$)** and **Projections ($\pi$)** down before Joins ($\bowtie$)."
        ],
        relatedConceptIds: ["dbms-sql-indexes", "dbms-sql-b-plus-tree", "dbms-sql-clustered-nonclustered"],
        quickRevision: [
          {
            id: "qr-opt-1",
            type: "Comparison",
            question: "What is the critical difference between `EXPLAIN DELETE FROM Orders;` and `EXPLAIN ANALYZE DELETE FROM Orders;`?",
            answer: "`EXPLAIN` only displays the estimated query plan; `EXPLAIN ANALYZE` actually **executes** the `DELETE`!",
            explanation: "Always wrap `EXPLAIN ANALYZE` on DML inside a rolled-back transaction (`BEGIN; ... ROLLBACK;`)."
          },
          {
            id: "qr-opt-2",
            type: "Scenario",
            question: "`EXPLAIN ANALYZE` shows `estimated rows=5` on a `Seq Scan`, while `actual rows=450,000`, causing a terrible `Nested Loop` plan. What command should you run first?",
            answer: "`ANALYZE <table_name>;` to refresh table histograms and row statistics.",
            explanation: "Stale statistics cause the Cost-Based Optimizer to underestimate cardinality and pick suboptimal join algorithms."
          }
        ]
      }
    ]
  }
];
