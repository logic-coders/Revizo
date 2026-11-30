import { CoreCSSubject } from "@/types/core-cs";

export const dbmsSubject: CoreCSSubject = {
  id: "core-cs-dbms",
  slug: "dbms",
  title: "Database Management System (DBMS), SQL & Data Warehousing",
  shortTitle: "DBMS & SQL",
  icon: "🗄️",
  color: "#ec4899",
  gradient: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  tagline: "Relational theory, ER modeling, 1NF–BCNF normalization, ACID, 2PL, B+ trees, SQL queries, and Data Warehousing.",
  description:
    "Comprehensive coverage across Database Concepts (10%), SQL Queries (10%), Data Warehousing (5%), and analytical query modeling—combining relational rigor with production SQL mastery.",
  examWeightage: "10% Database Concepts + 10% SQL Queries + 5% Data Warehousing",
  topics: [
    {
      id: "dbms-modeling-algebra",
      title: "1. DBMS Architecture, ER Modeling, Keys & Relational Algebra",
      summary: "File System vs DBMS, 3-schema data independence, ER diagrams, keys, relational algebra & calculus.",
      concepts: [
        {
          id: "dbms-architecture-models",
          title: "File System vs DBMS, Three-Schema Architecture & Data Models",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "A **Database Management System (DBMS)** is software that defines, queries, updates, and administers structured persistent data safely. The **Three-Schema Architecture** (`External View -> Conceptual Schema -> Internal Physical Schema`) enforces **Logical** and **Physical Data Independence**.",
          whyItExists:
            "Storing records in flat `.csv`/`.txt` files creates data redundancy, update anomalies, zero crash recovery, no concurrent row locking, and fragile code tightly coupled to disk byte layouts.",
          howItWorks:
            "- **3-Schema Tiers**: (1) **External Level (Views)**: Customized subsets per user role (e.g., HR hides salary columns from interns); (2) **Conceptual (Logical) Level**: Global tables, types, PK/FK constraints; (3) **Internal (Physical) Level**: B+ tree page layouts, heap files, compression.\n\n- **Data Independence**: **Physical Data Independence** lets DBAs add indexes or move partitions to NVMe without breaking SQL queries; **Logical Data Independence** lets tables split or rename behind stable Views without breaking app code.\n\n- **Data Models Evolution**: Hierarchical (Tree) -> Network (Graph) -> **Relational** (Tables/Tuples — Codd) -> Object/Document/Key-Value/Graph NoSQL.",
          keyDetails: [
            "**DBMS Advantages over File System**: Atomicity on crash (WAL), ACID concurrency isolation, declarative query optimization, unified RBAC constraints, zero uncontrolled duplication."
          ],
          diagram: {
            title: "ANSI/SPARC Three-Schema Architecture",
            ascii: `[View 1 (Finance)]   [View 2 (Portal)]    <- External Level
         │                   │
         └─────────┬─────────┘             (Logical Data Independence)
                   ▼
      [Conceptual Global Schema]           <- Entities, PK/FK Relations
                   │                       (Physical Data Independence)
                   ▼
      [Internal B+Tree / Heap Files]       <- OS Blocks on SSD/HDD`,
            caption: "Schema isolation prevents storage tuning from breaking application queries."
          },
          comparisonTable: {
            title: "File Processing System vs DBMS",
            headers: ["Criterion", "Traditional File System", "Modern DBMS"],
            rows: [
              ["Redundancy & Consistency", "Duplicated files drift out of sync", "Normalized tables + FK integrity"],
              ["Concurrency Access", "Whole-file locks cause crashes/overwrites", "Row-level locking / MVCC isolation"],
              ["Crash Recovery", "Partial writes corrupt files permanently", "Write-Ahead Log (WAL) auto-rollbacks"]
            ]
          },
          examples: [
            {
              title: "Achieving Logical Data Independence via SQL Views",
              description: "Splitting `employees` internally without breaking legacy billing readers.",
              language: "sql",
              code: `CREATE VIEW v_active_staff AS
SELECT e.emp_id, e.full_name, d.dept_name
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
WHERE e.active = TRUE;`,
              output: `External applications query v_active_staff stably even if internal schema splits.`
            }
          ],
          prosCons: {
            advantages: [
              "Decouples disk representation from business SQL logic completely"
            ],
            disadvantages: [
              "Higher CPU/RAM footprint and schema rigor than flat logs for simple telemetry append workloads"
            ],
            useCases: [
              "Financial ledgers, ERP/CRM systems, e-commerce catalogs (PostgreSQL, MySQL, Oracle)"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-arch-1",
              type: "Conceptual",
              question: "A DBA adds a **Composite B+ Tree Index** on `(tenant_id, created_at)` and compresses a 200 GB table onto NVMe partitions without modifying any application query. Which type of Data Independence did this preserve?",
              answer: "**Physical Data Independence**.",
              explanation:
                "Changing storage structures, indexes, or physical files affects only the **Internal Schema** while leaving the Conceptual Schema and queries untouched (Logical Independence preserves Views when Conceptual tables change)."
            }
          ]
        },
        {
          id: "dbms-er-keys-relational",
          title: "Entity-Relationship (ER) Model, Relational Model, Keys & Constraints",
          difficulty: "Beginner",
          estimatedReadMins: 8,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "The **ER Model** blueprints domain **Entities**, **Attributes**, and **Relationships (`1:1`, `1:N`, `M:N`)** before converting into **Relational Tables** (`Relations`, `Tuples`, `Attributes`). Integrity relies on **Keys** (`Super Key`, `Candidate Key`, `Primary Key`, `Foreign Key`) and **Referential Constraints**.",
          whyItExists:
            "Jumping straight into `CREATE TABLE` causes orphan rows, invalid ages, and broken M:N links. Formal ER-to-Relational mapping produces clean minimum tables cleanly preserving cardinality.",
          howItWorks:
            "- **Key Hierarchy**:\n  - **Super Key**: Any attribute set uniquely identifying a row (may contain extra redundant columns).\n  - **Candidate Key**: **Minimal** Super Key (removing any column loses uniqueness).\n  - **Primary Key (`PK`)**: Chosen Candidate Key (`UNIQUE + NOT NULL`).\n  - **Alternate Key**: Unchosen Candidate Keys (`email` if `emp_id` is PK).\n  - **Foreign Key (`FK`)**: References PK/Candidate key in parent table; enforces `ON DELETE RESTRICT | CASCADE | SET NULL`.\n\n- **ER -> Relational Table Conversion Rules**:\n  - **Strong Entity** -> Own table with its PK.\n  - **Weak Entity** (double box, partial key + owner's PK, total participation) -> Table combining `Owner_PK + PartialKey` as composite PK (`FK ON DELETE CASCADE`).\n  - **`1:N` Relationship**: Fold `1`-side PK cleanly into `N`-side table as a Foreign Key (minimum tables!).\n  - **`M:N` Relationship**: MUST become a dedicated **Junction Table** `(Left_PK, Right_PK, attrs)`!",
          keyDetails: [
            "**Minimum Tables for 1:1 / 1:N / M:N**: Two entities with `1:N` merge into **2 tables** (if total participation on `N` side, still 2); **`M:N` ALWAYS requires 3 tables**!",
            "**Domain & Check Constraints**: `CHECK (balance >= 0)` enforces valid business invariants right inside the storage engine."
          ],
          comparisonTable: {
            title: "ER Cardinality -> Relational Mapping Cheat Sheet",
            headers: ["ER Relationship", "Participation Rule", "Resulting Tables Count"],
            rows: [
              ["1 : 1 (Partial both sides)", "Keep 2 entity tables; place FK on either", "2 tables (or 1 merged if both Total)"],
              ["1 : N (e.g., Dept -> Emp)", "Place `Dept_ID` FK inside `Employee` table", "2 tables cleanly"],
              ["M : N (e.g., Student <-> Course)", "Cannot embed multi-valued arrays cleanly in 1NF", "3 tables (`Student`, `Enrollment`, `Course`)"]
            ]
          },
          examples: [
            {
              title: "Referential Integrity with Foreign Key & Weak Entity Schema (SQL)",
              description: "Order items as dependent weak entities cascading safely on parent delete.",
              language: "sql",
              code: `CREATE TABLE orders (
    order_id INT PRIMARY KEY,
    customer_email VARCHAR(120) UNIQUE NOT NULL
);

CREATE TABLE order_items (
    order_id INT NOT NULL,
    line_no  INT NOT NULL,
    qty      INT CHECK (qty > 0),
    PRIMARY KEY (order_id, line_no),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);`,
              output: `Composite PK ties weak line_no lifecycle directly to parent order_id.`
            }
          ],
          prosCons: {
            advantages: [
              "Foreign keys eliminate dangling/orphaned records across joins automatically",
              "Systematic ER translation prevents ad-hoc M:N array columns"
            ],
            disadvantages: [
              "Strict `ON DELETE CASCADE` on huge parent hierarchies can cause unintended multi-million row lock storms"
            ],
            useCases: [
              "E-commerce schemas, banking ledgers, university registration databases"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-key-1",
              type: "Conceptual",
              question: "Suppose Relation `R(A, B, C, D)` has **only one** Candidate Key `{A, B}`. Exactly how many **Super Keys** does `R` contain?",
              answer: "**4 Super Keys** (`{A,B}`, `{A,B,C}`, `{A,B,D}`, `{A,B,C,D}`).",
              explanation:
                "Any superset of a Candidate Key is a Super Key. Choosing any subset from the remaining $4 - 2 = 2$ non-key attributes `{C, D}` gives $2^2 = 4$ valid Super Keys!"
            }
          ]
        },
        {
          id: "dbms-relational-algebra-calculus",
          title: "Relational Algebra & Relational Calculus (TRC / DRC)",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "**Relational Algebra** is a **procedural** query language specifying *how* to compute results step-by-step using relation operators (`σ` Select, `π` Project, `⋈` Join, `∪`, `−`, `×`, `÷`). **Relational Calculus** (`Tuple TRC` and `Domain DRC`) is a **declarative** logic specifying *what* rows satisfy predicate formulas without specifying execution order.",
          whyItExists:
            "SQL optimizers parse declarative SQL (inspired by Tuple Relational Calculus), translate it into a **Relational Algebra execution tree**, and push `σ` selections below `⋈` joins so queries read kilobytes instead of gigabytes!",
          howItWorks:
            "- **Core Fundamental Algebra Operators**:\n  - **Select ($\\sigma_p(R)$)**: Filters **rows** horizontally (`WHERE`).\n  - **Project ($\\pi_{cols}(R)$)**: Picks **columns** vertically and **automatically removes duplicate tuples** (unlike SQL `SELECT` unless `DISTINCT` is passed!).\n  - **Cartesian Product ($R \\times S$)** & **Natural Join ($R \\bowtie S$)**: Natural Join equates identically named columns automatically (`Selection over Cartesian`).\n  - **Set Difference ($R - S$)** & **Union ($R \\cup S$)**: Require **Union Compatibility** (equal arity + matching domains).\n  - **Division ($R \\div S$)**: Solves *'For ALL'* queries (e.g., *Students enrolled in EVERY core CS course!*), expressible via $R - \\pi(\\dots)$.\n\n- **Outer Joins**: Preserve unmatched rows padded with `NULL` (`Left ⟕`, `Right ⟖`, `Full ⟗`).\n\n- **TRC vs DRC**: **Tuple Relational Calculus** writes `{ t | P(t) }` (`t` ranges over rows/tuples); **Domain Relational Calculus** writes `{ <x1, x2> | P(x1, x2) }` (variables range over individual scalar column values — foundation of QBE).",
          keyDetails: [
            "**Relational Completeness**: Any language equally expressive to basic Relational Algebra (`{σ, π, ∪, −, ×}`) is called **Relationally Complete** (Codd's Theorem proves Algebra ≡ Safe TRC ≡ Safe DRC!)."
          ],
          comparisonTable: {
            title: "Relational Algebra vs SQL Practical Gotchas",
            headers: ["Concept", "Relational Algebra (Set Theory)", "SQL (Multiset / Bag Theory)"],
            rows: [
              ["Duplicates on Projection", "$\\pi_{dept}(Emp)$ removes duplicates automatically", "`SELECT dept` keeps duplicates unless `SELECT DISTINCT`"],
              ["Universal Quantifier ('For All')", "Direct Division `R ÷ S` operator", "No direct keyword — write `NOT EXISTS (... EXCEPT ...)` or `HAVING COUNT(DISTINCT) = N`"],
              ["Procedural vs Declarative", "Procedural (algebra operator order)", "Declarative (Calculus-based; optimizer picks plan)"]
            ]
          },
          examples: [
            {
              title: "Translating 'Employees in Dept 5 earning > 80k' Between Algebra, TRC & SQL",
              description: "Comparing procedural algebra against declarative logic and SQL.",
              language: "text",
              code: `Relational Algebra : π_name( σ_(dept=5 ∧ sal>80000)(Employee) )
Tuple Calculus     : { e.name | Employee(e) ∧ e.dept = 5 ∧ e.sal > 80000 }
SQL Query          : SELECT DISTINCT name FROM Employee WHERE dept = 5 AND sal > 80000;`,
              output: `Query optimizer pushes σ_cond directly down to index scans before π projection.`
            }
          ],
          prosCons: {
            advantages: [
              "Algebra equivalence rules (`σ` pushdown past `⋈`) directly drive cost-based SQL query planners"
            ],
            disadvantages: [
              "Pure Relational Algebra lacks aggregations (`SUM`, `AVG`) unless Extended Relational Algebra is added"
            ],
            useCases: [
              "PostgreSQL/MySQL/Oracle logical plan tree optimization and relational query formal proofs"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-ra-1",
              type: "Technical",
              question: "Table `R` has `5` rows (`3` matching `S`) and `S` has `4` rows. What is the **minimum** and **maximum** number of rows produced by **`R NATURAL JOIN S`** if join column values can duplicate?",
              answer: "Minimum = **0** (no matching keys), Maximum = **$5 \\times 4 = 20$** (if every row in R and S shares the identical join key value!).",
              explanation:
                "Only when the join attribute is a Primary Key in `S` is a join capped at `|R| = 5`. With duplicate keys (`M` copies matching `N` copies), Natural Join multiplies to $M \\times N$!"
            }
          ]
        }
      ]
    },
    {
      id: "dbms-normalization-indexing",
      title: "2. Normalization (1NF–BCNF) & B+ Tree Indexing",
      summary: "Functional dependencies, Armstrong axioms, decomposition properties, 1NF/2NF/3NF/BCNF, and B/B+ tree internals.",
      concepts: [
        {
          id: "dbms-normalization-bcnf",
          title: "Functional Dependencies & Normalization (1NF, 2NF, 3NF, BCNF)",
          difficulty: "Intermediate",
          estimatedReadMins: 9,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "A **Functional Dependency ($X \\to Y$)** states that knowing value $X$ uniquely determines $Y$. **Normalization** systematically decomposes flawed tables using FDs to eliminate **Redundancy** and **Insertion, Update, and Deletion Anomalies** while preserving **Lossless Join** and (ideally) **Dependency Preservation**.",
          whyItExists:
            "Storing `(StudentID, CourseID, CourseFee)` inside one flat table repeats `CourseFee` 1,000 times (`Update Anomaly`), prevents adding a new course with zero enrolled students (`Insertion Anomaly`), and erases course fees if the last student drops (`Deletion Anomaly`)!",
          howItWorks:
            "- **Armstrong's Axioms**: Reflexivity ($Y \\subseteq X \\implies X \\to Y$), Augmentation, Transitivity; derive **Attribute Closure $X^+$** to find ALL Candidate Keys systematically.\n\n- **Normal Form Progression** (every $X \\to Y$ non-trivial check):\n  - **1NF**: Atomic indivisible cell values; no nested lists/repeating column groups.\n  - **2NF**: In 1NF AND **NO Partial Dependency** (no non-prime attribute depends on a *proper subset* of any Candidate Key).\n  - **3NF**: In 2NF AND **NO Transitive Dependency** — for every $X \\to Y$, either **$X$ is a Super Key** OR **$Y$ is a Prime Attribute** (part of *some* Candidate Key!). Always achievable with **both** Lossless Join AND Dependency Preservation!\n  - **BCNF (Boyce-Codd NF)**: Stricter — for EVERY non-trivial FD $X \\to Y$, **$X$ MUST be a Super Key**! Eliminates ALL FD redundancy, though rarely sacrifices Dependency Preservation on overlapping keys.\n\n- **Lossless Join Condition (`R -> R1, R2`)**: Guaranteed iff `(R1 ∩ R2)` is a **Super Key** of either `R1` or `R2`!",
          keyDetails: [
            "**Quick Shortcut**: If a table has ONLY **single-attribute** Candidate Keys, **1NF implies automatic 2NF** (impossible to have a subset of a 1-column key!).",
            "**Every Binary Relation (2 columns) is automatically in BCNF!**"
          ],
          comparisonTable: {
            title: "Normal Forms Violation Rules",
            headers: ["Normal Form", "Forbidden Violation Rule ($X \\to A$, $A \\notin X$)", "Preserves Dependencies?"],
            rows: [
              ["1NF", "Multi-valued / nested arrays in cell", "Always"],
              ["2NF", "Partial Dependency (`Subset(CK) -> NonPrime`)", "Yes"],
              ["3NF", "Transitive (`NonSuperKey -> NonPrime`)", "Yes — Lossless + Dependency Preserving guaranteed!"],
              ["BCNF", "`NonSuperKey -> Anything` (even to a Prime attr!)", "Lossless always; Dependency Preservation NOT always possible"]
            ]
          },
          examples: [
            {
              title: "Finding Highest Normal Form of `R(A, B, C, D)`",
              description: "FDs: `AB -> C, C -> D, D -> A`.",
              language: "text",
              code: `1. Candidate Keys: AB+ = ABCD -> CK1 = AB
   Since D -> A, DB+ -> ABD+ = ABCD -> CK2 = DB
   Since C -> D, CB+ -> CDBA = ABCD -> CK3 = CB!
   Prime attributes = {A, B, C, D}! (Wait: ALL attributes are Prime!)
2. Check 3NF: Every RHS (C, D, A) IS a Prime attribute -> IN 3NF!
3. Check BCNF: Look at C -> D: C+ = {C,D,A} != ABCD (C is NOT a SuperKey!) -> NOT in BCNF!
Result: Highest Normal Form = 3NF.`,
              output: `Never guess 3NF vs BCNF before computing ALL Candidate Keys & Prime attributes!`
            }
          ],
          prosCons: {
            advantages: [
              "Eliminates duplicate data drift and update anomalies across OLTP transactional systems"
            ],
            disadvantages: [
              "Excessive normalization forces 6-table joins on hot analytical reads (motivating controlled Denormalization in OLAP Data Warehouses!)"
            ],
            useCases: [
              "Core banking, inventory, HR/ERP OLTP schema design"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-norm-1",
              type: "Technical",
              question: "Why can **BCNF decomposition** sometimes lose **Dependency Preservation**, whereas **3NF** always guarantees both Lossless Join and Dependency Preservation?",
              answer: "When two Candidate Keys overlap and a Prime attribute determines another Prime attribute (`AB -> C` and `C -> B`), splitting out `C -> B` separates `A` from `B`, making it impossible to enforce `AB -> C` within a single child table without a cross-table join!",
              explanation:
                "That classic edge case (`R(A, B, C)` with `AB->C, C->B`) sits cleanly in 3NF and is the canonical reason 3NF remains distinct from BCNF."
            }
          ]
        },
        {
          id: "dbms-indexing-btree-opt",
          title: "Indexing (B-Tree vs B+ Tree) & Query Optimization",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "An **Index** is an auxiliary disk data structure (typically a **B+ Tree**) trading small write overhead + disk space to turn $O(N)$ full table disk scans into $O(\\log_B N)$ tree lookups. In a **B+ Tree**, internal routing nodes store *only* keys + child page pointers, while **all actual data pointers/rows live in doubly-linked Leaf nodes**.",
          whyItExists:
            "Reading 50 million unindexed disk rows takes seconds of random/sequential disk I/O. A 3- or 4-level B+ Tree index with fanout ~500 locates ANY record out of 100 million rows in just **3–4 SSD page reads**!",
          howItWorks:
            "- **Why B+ Tree Beats Plain Binary Tree & B-Tree**:\n  - Binary tree height = `log2(100M) ≈ 27` disk seeks! B+ Tree node matches a **4 KB–16 KB OS Disk Page**, giving fanout $B \\approx 200\\text{–}500$ -> height $\\le 4$!\n  - **Why B+ Tree Beats B-Tree**: Plain **B-Trees** store bulky row pointers/payloads inside internal nodes, shrinking branching factor and slowing range scans. **B+ Trees** pack pure tiny keys inside internal nodes (taller fanout!) AND link leaves in a horizontal doubly-linked list making `BETWEEN '2026-01-01' AND '2026-03-01'` an instant sequential leaf walk!\n\n- **Clustered vs Non-Clustered Index**: **Clustered** (1 per table — InnoDB PK!) physically orders table rows inside leaf pages directly (`0` extra lookup hop). **Non-Clustered** (Secondary Index) leaves hold `(Key, PK)` requiring a second lookup unless a **Covering Index** holds all `SELECT`ed columns cleanly (`Index-Only Scan`)!",
          keyDetails: [
            "**Leftmost Prefix Rule on `(A, B, C)` Composite Index**: Accelerates `WHERE A=?`, `WHERE A=? AND B=?`, yet **CANNOT seek directly on `WHERE B=?` alone** (analogous to looking up a phonebook by *first* name only when sorted by `Last, First`!).",
            "**Dense vs Sparse Index**: Sparse holds 1 entry per disk block (requires table physically sorted on that key); Dense holds 1 entry per row."
          ],
          comparisonTable: {
            title: "B-Tree vs B+ Tree Internals",
            headers: ["Property", "B-Tree", "B+ Tree (PostgreSQL / InnoDB / Oracle)"],
            rows: [
              ["Data / Record Pointers", "Stored in BOTH internal & leaf nodes", "Strictly ONLY in Leaf nodes"],
              ["Internal Node Fanout", "Lower (payload competes with keys in page)", "Maximum fanout -> shorter tree height"],
              ["Range Queries (`BETWEEN`)", "Needs clunky recursive backtracking up/down", "O(1) leaf-to-leaf linked list scan!"]
            ]
          },
          examples: [
            {
              title: "SARGable Query Writing & Composite Index Leftmost Prefix (SQL)",
              description: "Keeping columns bare (`indexed_col > val`) preserves Index Seek.",
              language: "sql",
              code: `-- Index: CREATE INDEX idx_orders_cust_date ON orders(customer_id, created_at);

-- GOOD (Uses full Composite Index Seek):
SELECT order_id, total FROM orders
WHERE customer_id = 42 AND created_at >= '2026-01-01';

-- BAD (Function wrapping prevents B+ Tree Seek -> Full Scan!):
SELECT * FROM orders WHERE YEAR(created_at) = 2026;`,
              output: `Rule: never wrap indexed columns in functions like YEAR(col) or LOWER(col) unless using expression index.`
            }
          ],
          prosCons: {
            advantages: [
              "Drops 100M-row point lookups and sorted range queries from seconds to ~1 millisecond",
              "Covering indexes (`INCLUDE`) skip main heap/table page reads entirely"
            ],
            disadvantages: [
              "Every secondary index slows `INSERT`/`UPDATE`/`DELETE` (must rebalance B+ tree pages + write WAL logs)"
            ],
            useCases: [
              "Primary/foreign key enforcement, time-range reporting, pagination via keyset (`WHERE id > last_id`)"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-idx-1",
              type: "Scenario",
              question: "You create a composite index `CREATE INDEX idx_emp ON employees(dept_id, salary)`. Why does `WHERE salary > 90000` still trigger a slow **Full Scan** while `WHERE dept_id = 10 AND salary > 90000` flies cleanly?",
              answer: "Due to the **Leftmost Prefix Rule**: the B+ Tree sorts rows primarily by `dept_id`, and sorts by `salary` *only within equal `dept_id` values*. Without filtering `dept_id`, matching salaries are scattered across every leaf page!",
              explanation:
                "Place equality filters (`=`) before range predicates (`>`, `BETWEEN`) and highest-selectivity columns cleanly on the left."
            }
          ]
        }
      ]
    },
    {
      id: "dbms-transactions-concurrency",
      title: "3. Transactions, ACID, Serializability, Locks & Recovery",
      summary: "ACID guarantees, Conflict/View Serializability, 2PL & Deadlocks, Isolation Levels, ARIES WAL Recovery, and Distributed DBs.",
      concepts: [
        {
          id: "dbms-transactions-acid-serializability",
          title: "Transactions, ACID Properties & Conflict/View Serializability",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "A **Transaction** is an indivisible logical unit of database work satisfying **ACID**: **Atomicity** (all-or-nothing), **Consistency** (preserves DB invariants), **Isolation** (concurrent runs match serial order), and **Durability** (committed changes survive crashes). A schedule is **Conflict Serializable** if non-conflicting operations can swap to form a serial schedule — proven via an acyclic **Precedence (Serialization) Graph**.",
          whyItExists:
            "If power drops between debiting Account A and crediting Account B, money vanishes unless Atomicity rolls back; if two concurrent ATM withdrawals read balance `$500` before writing `$400`, `$100` vanishes unless Isolation serializes them.",
          howItWorks:
            "- **Conflicting Operations**: Two operations conflict iff (1) different transactions, (2) **same data item** `X`, and (3) **at least one is a `WRITE`** (`R-W`, `W-R`, `W-W`; note `R-R` NEVER conflicts!).\n\n- **Testing Conflict Serializability**: Build directed graph $G$: draw edge $T_i \\to T_j$ whenever an op in $T_i$ conflicts with and precedes an op in $T_j$. If **$G$ has ZERO cycles**, the schedule IS **Conflict Serializable** (topological sort gives exact equivalent serial order!).\n\n- **4 SQL Isolation Anomalies**: Dirty Read (uncommitted read) -> Non-Repeatable Read (same row changes mid-tx) -> Phantom Read (new rows match `WHERE` range!).\n  - `READ COMMITTED` stops Dirty Reads; `REPEATABLE READ` stops Non-Repeatable (+ Phantoms via MVCC/Next-Key locks in Postgres/MySQL); `SERIALIZABLE` stops ALL!",
          keyDetails: [
            "**View vs Conflict Serializability**: Every Conflict-Serializable schedule IS View-Serializable; View-Serializable allows rare **Blind Writes** (writing `X` without reading it first) that fail conflict-graph acyclicity.",
            "**Recoverable & Cascadeless Schedules**: Never allow `T2` to `COMMIT` before `T1` whose dirty write `T2` read (**Recoverability**); better yet disallow reading uncommitted writes completely (**Cascadeless / Strict** avoids cascading rollbacks!)."
          ],
          comparisonTable: {
            title: "SQL Isolation Levels vs Prevented Read Anomalies",
            headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read"],
            rows: [
              ["READ UNCOMMITTED", "Possible", "Possible", "Possible"],
              ["READ COMMITTED (Postgres/Oracle default)", "Prevented", "Possible", "Possible"],
              ["REPEATABLE READ (MySQL InnoDB default)", "Prevented", "Prevented", "Prevented in InnoDB/PG MVCC; possible in ANSI lock spec"],
              ["SERIALIZABLE", "Prevented", "Prevented", "Prevented"]
            ]
          },
          examples: [
            {
              title: "Precedence Graph Cycle Check Trace",
              description: "Schedule: `R1(A), W2(A), R2(B), W1(B)`.",
              language: "text",
              code: `Conflicts:
  1. R1(A) before W2(A) -> Edge T1 -> T2
  2. R2(B) before W1(B) -> Edge T2 -> T1
Graph contains cycle T1 <-> T2 -> NOT Conflict Serializable!`,
              output: `A single cycle in the precedence graph proves non-conflict-serializability immediately.`
            }
          ],
          prosCons: {
            advantages: [
              "ACID transactions eliminate silent ledger corruption under crashes and concurrency"
            ],
            disadvantages: [
              "Strict `SERIALIZABLE` causes lock waits or `serialization_failure` retries under heavy hot-row contention"
            ],
            useCases: [
              "Financial transfers, inventory reservations (`SELECT ... FOR UPDATE`), booking systems"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-acid-1",
              type: "Output-Based",
              question: "Determine whether schedule `R1(X); W1(X); R2(X); W2(Y); R1(Y);` is **Conflict Serializable** using Precedence Graph edges.",
              answer: "**No — NOT Conflict Serializable** (cycle `T1 -> T2 -> T1`).",
              explanation:
                "`W1(X)` before `R2(X)` creates edge `T1 -> T2`, and `W2(Y)` before `R1(Y)` creates `T2 -> T1`, forming a 2-cycle!"
            }
          ]
        },
        {
          id: "dbms-locks-recovery-distributed",
          title: "Concurrency Control (2PL, MVCC), Deadlocks, ARIES Recovery & Distributed DBs",
          difficulty: "Advanced",
          estimatedReadMins: 9,
          syllabusTags: ["Database Concepts (10%)"],
          definition:
            "**Two-Phase Locking (2PL)** guarantees Conflict Serializability by splitting transactions into a **Growing Phase** (acquire locks only) and **Shrinking Phase** (release locks only). **Strict 2PL** holds ALL **Exclusive (`X`) locks until `COMMIT/ABORT`** preventing cascading rollbacks. **ARIES WAL Recovery** (`Analysis -> Redo -> Undo`) restores ACID durability after power failures.",
          whyItExists:
            "Releasing write locks early before committing lets concurrent transactions read uncommitted garbage (`Dirty Read` / `Cascading Rollback`); losing RAM dirty buffers during a power cut breaks Durability without Write-Ahead Logging.",
          howItWorks:
            "- **Shared (`S`) vs Exclusive (`X`) Compatibility**: Multiple `S` locks coexist cleanly (`Readers`); `X` conflicts with EVERYTHING (`S` and `X`).\n\n- **2PL Deadlocks vs Timestamp Ordering (`Wait-Die` / `Wound-Wait`)**: 2PL CAN deadlock cleanly (solved by DB wait-for-graph victim rollback); **Timestamp Ordering (`TS(Ti)`)** forces strict age priority (**Wait-Die**: Older waits for younger, younger dies/restarts; **Wound-Wait**: Older *kills/preempts* younger cleanly, younger waits — zero deadlocks, zero starvation!).\n\n- **MVCC (PostgreSQL / InnoDB)**: Maintains multiple row snapshots tagged with transaction IDs so **`Readers NEVER block Writers, and Writers NEVER block Readers`**!\n\n- **ARIES Recovery (`STEAL / NO-FORCE` buffer policy)**:\n  1. **WAL Golden Rule**: Flush log record (`LSN`) to disk *BEFORE* flushing dirty page (`Undo/Redo`) AND before returning `COMMIT` success!\n  2. **3 Passes on Crash Restart**: **Analysis** (find dirty pages + loser TXs) -> **Redo** (repeat history forward so disk matches exact pre-crash state!) -> **Undo** (roll back uncommitted loser TXs cleanly backward with `CLR` logs).\n\n- **Distributed DBs (Sharding, Replication & 2PC)**: **Horizontal Sharding** splits rows across nodes (`hash`/`range` key); **Replication** copies data for HA (`Sync` vs `Async` replica lag); **Two-Phase Commit (2PC)** coordinates distributed ACID (`Prepare -> Commit`) yet blocks if coordinator crashes mid-phase!",
          keyDetails: [
            "**Rigorous 2PL**: Holds BOTH `S` and `X` locks until commit/abort (common in traditional lock-based engines).",
            "**2PL Cycle Deadlock Fix**: Wait-For Graph detects cycle in milliseconds and rolls back the youngest/cheapest transaction cleanly (`Deadlock found when trying to get lock`)."
          ],
          comparisonTable: {
            title: "Wait-Die vs Wound-Wait Deadlock Prevention",
            headers: ["Rule", "Wait-Die (Non-Preemptive)", "Wound-Wait (Preemptive)"],
            rows: [
              ["Older Tx requests lock held by Younger Tx", "Older **WAITS** politely", "Older **WOUNDS (aborts/restarts)** Younger immediately!"],
              ["Younger Tx requests lock held by Older Tx", "Younger **DIES (restarts)** immediately", "Younger **WAITS** politely"],
              ["Deadlock Guarantee", "Impossible (edges strictly ordered by timestamp)", "Impossible (fewer restarts overall in practice)"]
            ]
          },
          examples: [
            {
              title: "Avoiding Lost Updates in Banking With Strict Row Locking (SQL)",
              description: "Comparing unsafe application read-then-write vs `SELECT FOR UPDATE`.",
              language: "sql",
              code: `BEGIN;
-- Acquires Exclusive (X) lock on row id=101 until COMMIT!
SELECT balance FROM accounts WHERE id = 101 FOR UPDATE;
UPDATE accounts SET balance = balance - 200 WHERE id = 101;
COMMIT;`,
              output: `Strict 2PL prevents concurrent withdrawals from both reading stale $500.`
            }
          ],
          prosCons: {
            advantages: [
              "MVCC + Strict 2PL maximizes read concurrency while guaranteeing safe transactional writes",
              "WAL turns random data-page disk writes into ultra-fast sequential append logs at commit"
            ],
            disadvantages: [
              "Distributed Two-Phase Commit (2PC) suffers coordinator-blocking stalls during network partitions (motivating Saga pattern)"
            ],
            useCases: [
              "PostgreSQL/InnoDB MVCC engines, Spanner/CockroachDB distributed transactions"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-rec-1",
              type: "Conceptual",
              question: "During **ARIES Crash Recovery**, why does the **Redo** phase replay *even uncommitted* loser transaction operations first before **Undo** rolls them back?",
              answer: "ARIES follows the **Repeating History** paradigm: Redo reconstructs the exact pre-crash buffer-pool + page state including `CLR` compensation records cleanly so Undo can walk backward deterministically from a consistent state without missing prior partial page flushes!",
              explanation:
                "Combined with idempotent Log Sequence Numbers (`pageLSN >= recordLSN`), crashes *during* crash recovery itself remain 100% safe."
            }
          ]
        }
      ]
    },
    {
      id: "dbms-sql-warehousing",
      title: "4. SQL Queries, Programmability & Data Warehousing (10% SQL + 5% DW + Analytics)",
      summary: "Joins, Group By/Having, Subqueries, Window Functions, Views, Triggers, Stored Procedures, OLAP/Star Schema & ETL.",
      concepts: [
        {
          id: "dbms-sql-queries-complete",
          title: "SQL Queries: Joins, Grouping, Window Functions, Views, Procedures & Triggers (Exam: 10%)",
          difficulty: "Intermediate",
          estimatedReadMins: 9,
          syllabusTags: ["SQL Queries (10% · 10 Marks)", "Data Analytics (Python/R - 10%)"],
          definition:
            "**SQL (Structured Query Language)** manipulates relational databases declaratively across `DDL` (`CREATE/ALTER/DROP`), `DML` (`SELECT/INSERT/UPDATE/DELETE`), `DCL` (`GRANT/REVOKE`), and `TCL` (`COMMIT/ROLLBACK`). Mastering SQL requires understanding exact **execution order**, **NULL 3-valued logic**, **Joins**, **Window Functions**, **Views**, **Triggers**, and **Stored Procedures**.",
          whyItExists:
            "SQL Queries carry 10% of the exam syllabus directly because analytics, reporting, backend CRUD, and data engineering rely daily on accurate multi-table queries without silent `NULL` or `GROUP BY` bugs.",
          howItWorks:
            "- **SQL Logical Execution Order (Critical for Exams!)**:\n  `1. FROM / JOIN -> 2. WHERE -> 3. GROUP BY -> 4. HAVING -> 5. SELECT (+ Window Functions!) -> 6. DISTINCT -> 7. ORDER BY -> 8. LIMIT`\n  *(Why you CANNOT reference a `SELECT` alias inside `WHERE`, and why `WHERE` filters rows BEFORE `GROUP BY` while `HAVING` filters groups AFTER aggregation!)*\n\n- **Window Functions (`OVER (PARTITION BY ... ORDER BY ...)`)**: Compute rankings (`ROW_NUMBER` vs `RANK` vs `DENSE_RANK`) and running totals **without collapsing individual rows**!\n  - `ROW_NUMBER`: `1, 2, 3, 4` (strictly unique)\n  - `RANK`: `1, 2, 2, 4` (leaves gaps on ties)\n  - `DENSE_RANK`: `1, 2, 2, 3` (no gaps — ideal for Nth-highest salary!)\n\n- **SQL 3-Valued `NULL` Trap**: `col = NULL` returns `UNKNOWN` (NOT true/false — ALWAYS use `IS NULL`) AND `WHERE id NOT IN (SELECT mgr_id FROM emp)` returns **0 ROWS** if *even one* `mgr_id` is `NULL` (prefer `NOT EXISTS`!)!\n\n- **Views, Stored Procedures & Triggers**: **View** saves a reusable query (`Materialized View` caches physical output); **Stored Procedure** pre-compiles parameterized server logic (supports `OUT` params & `COMMIT`, unlike Scalar Functions); **Trigger** fires automatically `BEFORE/AFTER INSERT/UPDATE/DELETE` (audit logs & validation — beware hidden cascading trigger latency!).",
          keyDetails: [
            "**`COUNT(*)` vs `COUNT(col)`**: `COUNT(*)` counts EVERY row including `NULL`s; `COUNT(col)` skips `NULL` values!",
            "**`LEFT JOIN` Predicate Placement Trap**: Filtering the right-side table in `WHERE r.status = 'PAID'` silently turns a `LEFT JOIN` into an **`INNER JOIN`** (dropping `NULL` unmatched rows!). Put right-table filters inside the **`ON`** clause instead!"
          ],
          comparisonTable: {
            title: "Correlated Subquery vs Join vs CTE + Window Function",
            headers: ["Construct", "Behavior & Performance", "When to Prefer"],
            rows: [
              ["Correlated Subquery", "Evaluates conceptually once per outer row (`O(N*M)` if unflattened)", "`EXISTS` / `NOT EXISTS` semi-joins cleanly"],
              ["CTE (`WITH ... AS`) + Window", "Readable multi-stage pipeline; keeps row detail (`DENSE_RANK`, `LAG/LEAD`)", "Top-N per group, running totals, MoM deltas"],
              ["Stored Procedure vs Trigger", "Proc called explicitly; Trigger fires implicitly on table DML", "Batch ETL (Proc); Immutable audit trail (Trigger)"]
            ]
          },
          examples: [
            {
              title: "Top 2 Earners Per Department Using `DENSE_RANK()` + CTE (SQL)",
              description: "Standard exam pattern cleanly handling ties without collapsing rows.",
              language: "sql",
              code: `WITH ranked AS (
    SELECT
        d.dept_name,
        e.emp_name,
        e.salary,
        DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
    FROM employees e
    JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, emp_name, salary
FROM ranked
WHERE rnk <= 2;`,
              output: `Preserves tied 1st/2nd highest salaries within every department accurately.`
            }
          ],
          prosCons: {
            advantages: [
              "Declarative SQL lets the optimizer choose Hash Join, Merge Join, or Index Nested Loop automatically",
              "Window functions avoid expensive self-joins for rankings and moving averages"
            ],
            disadvantages: [
              "Overusing hidden Triggers makes debugging slow writes or unexpected side effects difficult"
            ],
            useCases: [
              "KPI dashboards, cohort/retention analytics, Nth-highest rankings, audit logging"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-sql-1",
              type: "Output-Based",
              question: "Table `A` has `[1, 2]` and Table `B` has `[2, NULL]`. What does `SELECT id FROM A WHERE id NOT IN (SELECT id FROM B)` return, and why?",
              answer: "**0 rows (empty result set!)**.",
              explanation:
                "`1 NOT IN (2, NULL)` evaluates to `(1 <> 2) AND (1 <> NULL)` = `TRUE AND UNKNOWN` = **`UNKNOWN`**, which `WHERE` treats as false! Rewrite safely with `WHERE NOT EXISTS (SELECT 1 FROM B WHERE B.id = A.id)`."
            }
          ]
        },
        {
          id: "dbms-data-warehousing-olap",
          title: "Data Warehousing: OLTP vs OLAP, Star/Snowflake Schema & ETL (Exam: 5% + Analytics)",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Data Warehousing (5% · 5 Marks)", "Data Analytics (Python/R - 10%)"],
          definition:
            "A **Data Warehouse** is a **Subject-Oriented, Integrated, Time-Variant, and Non-Volatile** central repository built for analytical querying (**OLAP**). It separates heavy multi-year historical aggregations away from live transactional **OLTP** databases, storing numeric metrics in central **Fact Tables** surrounded by descriptive **Dimension Tables** (`Star` or `Snowflake` schema).",
          whyItExists:
            "Running a 5-year revenue aggregation across 10 normalized OLTP tables locks operational rows and stalls live user checkout! Warehouses denormalize & store data **column-oriented** for 100× faster analytical scans (`GROUP BY` / `ROLLUP` / `CUBE`).",
          howItWorks:
            "- **Fact vs Dimension Tables**:\n  - **Fact Table**: Massive skinny central table containing quantitative **measures** (`amount`, `qty_sold`) + foreign keys to dimensions (often billions of append-only rows).\n  - **Dimension Tables**: Rich descriptive context (`Dim_Date`, `Dim_Product`, `Dim_Customer`) used for filtering & `GROUP BY`.\n\n- **Star Schema vs Snowflake Schema**:\n  - **Star Schema**: Dimensions stay **denormalized** into single flat tables (`1 hop` join from Fact -> ultra-fast BI query speed!).\n  - **Snowflake Schema**: Normalizes sub-dimensions further (`Product -> Category -> Dept`), saving minor dimension disk space at the cost of extra multi-hop joins.\n\n- **ETL vs ELT Pipelines & Columnar Storage**: Traditional **ETL** cleans/transforms data *before* warehouse load; Cloud **ELT** (Snowflake/BigQuery/Redshift) loads raw data first and transforms in-warehouse via SQL (`dbt`) + **Columnar Compression** reading *only* queried columns (`revenue`) while skipping 40 unused columns!",
          keyDetails: [
            "**OLAP Operations**: **Roll-Up** (day -> quarter -> year), **Drill-Down** (year -> month -> day), **Slice** (fix 1 dim `year=2026`), **Dice** (subcube filter `year IN (2025,2026) AND region='US'`), **Pivot** (rotate axes).",
            "**SCD Type 2 (Slowly Changing Dimension)**: Preserves historical attributes (e.g., customer moved city in 2026) by inserting a new version row with `valid_from`, `valid_to`, `is_current` so 2025 sales still report under their 2025 city!"
          ],
          comparisonTable: {
            title: "OLTP vs OLAP & Star vs Snowflake Schema",
            headers: ["Criterion", "OLTP (Postgres / MySQL)", "OLAP Warehouse (Snowflake / BigQuery)"],
            rows: [
              ["Workload", "Short high-concurrency point read/writes", "Complex multi-year batch aggregations"],
              ["Design Model", "Normalized (3NF / BCNF)", "Denormalized **Star Schema** / **Snowflake Schema**"],
              ["Storage Orientation", "Row-oriented (fast full-row insert/update)", "Columnar-oriented (fast column scan + RLE compression)"],
              ["Retention", "Current operational state", "Time-variant immutable history (SCD Type 2)"]
            ]
          },
          examples: [
            {
              title: "Star Schema Analytical Query with SQL `ROLLUP` (SQL)",
              description: "Computes subtotals by Region -> Year -> Grand Total cleanly in one warehouse scan.",
              language: "sql",
              code: `SELECT
    d.year,
    s.region,
    SUM(f.net_revenue) AS total_revenue
FROM fact_sales f
JOIN dim_date d  ON f.date_key = d.date_key
JOIN dim_store s ON f.store_key = s.store_key
GROUP BY ROLLUP (d.year, s.region);`,
              output: `Single pass yields year+region totals, year subtotals, and overall grand total.`
            }
          ],
          prosCons: {
            advantages: [
              "Columnar Star Schemas eliminate expensive OLTP multi-hop joins and skip unused columns cleanly",
              "Protects production OLTP latency completely from heavy Python/R/BI analytics queries"
            ],
            disadvantages: [
              "ETL/ELT batch sync introduces intentional data freshness lag (minutes to hours vs real-time OLTP)"
            ],
            useCases: [
              "Executive BI dashboards, Python/R forecasting pipelines, Data Lakes & Lakehouses"
            ]
          },
          quickRevision: [
            {
              id: "qr-dbms-dw-1",
              type: "Comparison",
              question: "In Data Warehousing, why do almost all modern BI warehouses favor **Star Schema** over **Snowflake Schema** despite minor duplicate dimension text?",
              answer: "Dimension tables are tiny (< 1% of Fact table size), so normalizing them saves negligible storage while adding extra runtime joins; Star Schema keeps every dimension **1 join hop** from the Fact table for maximum query speed and simpler SQL.",
              explanation:
                "Only use Snowflake when multi-million-row heavily hierarchical dimensions trigger excessive redundancy or strict governance separation."
            }
          ]
        }
      ]
    }
  ]
};
