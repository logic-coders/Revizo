import { CoreCSTopic } from "@/types/core-cs";

export const DBMS_ALGEBRA_NORM_DWH_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-relational-algebra",
    title: "4. Relational Algebra Operations",
    moduleId: "dbms-mod-theory",
    moduleTitle: "Module 3 · Relational Algebra & Normalization",
    summary:
      "Procedural query language operators forming the algebraic backbone of SQL query optimizers: Selection, Projection, Set Operations, Cartesian Product, Rename, Joins, and Division.",
    concepts: [
      {
        id: "dbms-ra-selection",
        title: "Selection (σ)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Unary Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Selection** ($\\sigma_p(R)$) is a **unary** relational algebra operator that filters tuples horizontally, returning a new relation containing only those tuples from $R$ that satisfy boolean selection predicate $p$.",
        whyItExists:
          "Users rarely want an entire million-row table; Selection isolates the exact subset of rows matching filtering criteria (equivalent to SQL `WHERE`) and is pushed down early by query optimizers to shrink intermediate results.",
        howItWorks:
          "- **Predicate Evaluation**: Predicate $p$ uses comparison operators ($=, \\neq, <, \\le, >, \\ge$) combined with logical connectives ($\\land, \\lor, \\neg$) over attributes and constants.\n\n- **Schema Preservation**: Output degree equals input degree ($\\text{schema}(\\sigma_p(R)) = \\text{schema}(R)$); only cardinality changes ($0 \\le |\\sigma_p(R)| \\le |R|$).\n\n- **Commutativity**: Cascaded selections commute cleanly: $\\sigma_{p_1}(\\sigma_{p_2}(R)) \\equiv \\sigma_{p_2}(\\sigma_{p_1}(R)) \\equiv \\sigma_{p_1 \\land p_2}(R)$.",
        keyDetails: [
          "**Horizontal Filtering**: Keeps all columns, filters rows.",
          "**Unary & Closed**: Operates on 1 relation and returns 1 relation with zero duplicates.",
          "**Optimizer Pushdown**: Pushing $\\sigma$ below $\\bowtie$ (`σ_p(R ⋈ S) ≡ σ_p(R) ⋈ S`) is the #1 algebraic optimization rule."
        ],
        workedExample: {
          title: "Filtering `CSE` Students with `GPA >= 9.0`",
          scenario:
            "Apply $\\sigma_{\\text{branch}=\\text{'CSE'} \\land \\text{gpa} \\ge 9.0}(\\text{Students})$ on 3 student rows.",
          expectedOutcome:
            "Only `(101, Asha, CSE, 9.1)` and `(103, Meera, CSE, 9.5)` pass; `(102, Rohan, ECE, 8.4)` is filtered out."
        },
        visual: {
          title: "Horizontal Row Filtering via Selection (σ)",
          caption: "Selection keeps the exact column schema while dropping rows that fail the predicate.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Relation: Students (3 Tuples, Degree = 4)",
            beforeHeaders: ["roll_no", "name", "branch", "gpa"],
            beforeRows: [
              ["101", "Asha", "CSE", "9.1"],
              ["102", "Rohan", "ECE", "8.4"],
              ["103", "Meera", "CSE", "9.5"],
            ],
            afterTitle: "Output: σ_(branch='CSE' ∧ gpa>=9.0)(Students)",
            afterTables: [
              {
                name: "Filtered Relation (2 Tuples, Degree = 4)",
                headers: ["roll_no", "name", "branch", "gpa"],
                rows: [
                  ["101", "Asha", "CSE", "9.1"],
                  ["103", "Meera", "CSE", "9.5"],
                ],
              },
            ],
          },
          components: [
            { label: "Input `Students`", desc: "All 3 rows across all 4 columns enter the predicate evaluator." },
            { label: "Filtered Output", desc: "Degree stays 4; Cardinality drops from 3 to 2." },
          ],
          walkthroughSteps: [
            "Evaluate `branch = 'CSE' AND gpa >= 9.0` for row 1 (`Asha`) -> True (keep).",
            "Evaluate for row 2 (`Rohan`) -> False (discard).",
            "Evaluate for row 3 (`Meera`) -> True (keep), preserving all 4 columns."
          ],
        },
        examples: [
          {
            title: "Selection in Relational Algebra & SQL",
            description: "Note `SELECT *` in SQL corresponds to Selection (σ) only when paired with `WHERE`.",
            language: "sql",
            code: `-- Relational Algebra: σ_(branch='CSE' ∧ gpa>=9.0)(Students)
SELECT *
FROM students
WHERE branch = 'CSE' AND gpa >= 9.0;`,
            output: `101 | Asha  | CSE | 9.1\n103 | Meera | CSE | 9.5`
          }
        ],
        complexity: {
          timeAverage: "O(log N + k) with B+ index",
          timeWorst: "O(N) full scan",
          notes: "B+ tree index seek drops linear scan to logarithmic I/O when predicate matches an indexed prefix."
        },
        prosCons: {
          advantages: [
            "Reduces tuple count immediately before costly joins or sorts"
          ],
          disadvantages: [
            "Complex predicates (`OR`, functions like `LOWER(col)`) can defeat standard B+ tree index seeks"
          ],
          useCases: [
            "Row filtering (`WHERE`), optimizer selection pushdown"
          ]
        },
        examPoints: [
          "**Classic Nomenclature Trap**: SQL's `SELECT` keyword performs **Projection ($\pi$)**, whereas SQL's **`WHERE`** clause performs **Selection ($\sigma$)**!",
          "Selection is **commutative**: $\\sigma_a(\\sigma_b(R)) = \\sigma_b(\\sigma_a(R))$."
        ],
        relatedConceptIds: ["dbms-ra-projection", "dbms-ra-join-operations"],
        quickRevision: [
          {
            id: "qr-ra-sel-1",
            type: "Comparison",
            question: "Which SQL clause corresponds to Relational Algebra **Selection ($\sigma$)**?",
            answer: "The **`WHERE`** clause (NOT the `SELECT` clause).",
            explanation: "`WHERE` filters rows horizontally ($\sigma$), while `SELECT col1, col2` chooses columns vertically ($\pi$)."
          },
          {
            id: "qr-ra-sel-2",
            type: "Output-Based",
            question: "If relation $R$ has Degree 5 and Cardinality 100, what is the Degree of $\\sigma_{A>10}(R)$?",
            answer: "**5** (unchanged).",
            explanation: "Selection never adds or removes attributes—only rows."
          }
        ]
      },
      {
        id: "dbms-ra-projection",
        title: "Projection (π)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Unary Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Projection** ($\\pi_{A_1, A_2, \\dots, A_k}(R)$) is a **unary** vertical slicing operator that extracts only the specified subset of attributes from $R$ and **automatically eliminates duplicate tuples** from the resulting set.",
        whyItExists:
          "Applications rarely need every column of a wide table; Projection trims network payload, reduces memory per tuple, and exposes only authorized columns.",
        howItWorks:
          "- **Vertical Slicing**: Output degree shrinks from $|R|$ to $k$ (the number of listed attributes).\n\n- **Duplicate Elimination (Set Semantics)**: If projecting away a key column causes two rows to become identical (e.g., two `'CSE'` students), pure Relational Algebra deduplicates them so $|\\pi_L(R)| \\le |R|$.\n\n- **Non-Commutativity**: Unlike Selection, $\\pi_{L_1}(\\pi_{L_2}(R))$ is valid *only if* $L_1 \\subseteq L_2$, in which case it simplifies to $\\pi_{L_1}(R)$.",
        keyDetails: [
          "**Vertical Filtering**: Keeps rows, slices columns, and deduplicates.",
          "**SQL Difference**: `SELECT col FROM R` is *bag* projection (keeps duplicates); **`SELECT DISTINCT col FROM R`** matches true Relational Algebra $\\pi_{\\text{col}}(R)$!",
          "**Key Preservation**: If the projected list contains a Super Key, output cardinality equals $|R|$ (no duplicates possible)."
        ],
        workedExample: {
          title: "Projecting `branch` from `Students`",
          scenario:
            "`Students` has 3 rows: `(101, Asha, CSE)`, `(102, Rohan, ECE)`, `(103, Meera, CSE)`. Compute $\\pi_{\\text{branch}}(\\text{Students})$.",
          expectedOutcome:
            "Duplicate `'CSE'` collapses, returning 2 tuples: `('CSE')` and `('ECE')`."
        },
        visual: {
          title: "Vertical Slicing & Duplicate Elimination in Projection (π)",
          caption: "Dropping key columns can produce identical rows that pure Relational Algebra collapses into a set.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input Relation: Students (3 Tuples, Degree = 3)",
            beforeHeaders: ["roll_no", "name", "branch"],
            beforeRows: [
              ["101", "Asha", "CSE"],
              ["102", "Rohan", "ECE"],
              ["103", "Meera", "CSE"],
            ],
            afterTitle: "Output: π_branch(Students) -> Duplicate 'CSE' Eliminated!",
            afterTables: [
              {
                name: "Projected Set (2 Tuples, Degree = 1)",
                headers: ["branch"],
                rows: [["CSE"], ["ECE"]],
              },
            ],
          },
          components: [
            { label: "Column Slice", desc: "Drops `roll_no` and `name`, keeping only `branch`." },
            { label: "Set Deduplication", desc: "Two `'CSE'` values collapse into one tuple because relations are sets." },
          ],
          walkthroughSteps: [
            "Extract the `branch` column from each tuple: `'CSE'`, `'ECE'`, `'CSE'`.",
            "Run set deduplication (hash/sort) to remove the repeated `'CSE'` tuple.",
            "Output a degree-1, cardinality-2 relation `{('CSE'), ('ECE')}`."
          ],
        },
        examples: [
          {
            title: "True Relational Projection Requires `DISTINCT` in SQL",
            description: "Without `DISTINCT`, SQL returns 3 rows instead of 2.",
            language: "sql",
            code: `-- Relational Algebra: π_branch(Students)
SELECT DISTINCT branch
FROM students;`,
            output: `CSE\nECE`
          }
        ],
        complexity: {
          timeAverage: "O(N) with hash distinct (or O(N log N) sort)",
          space: "O(D) for D distinct projected tuples",
          notes: "If projection includes a Candidate Key, deduplication can be skipped in $O(1)$ per tuple!"
        },
        prosCons: {
          advantages: [
            "Shrinks tuple width early, enabling covering-index-only scans in B+ trees"
          ],
          disadvantages: [
            "Forced duplicate elimination adds sorting/hashing cost when projecting non-key columns"
          ],
          useCases: [
            "Column pruning (`SELECT DISTINCT city`), covering index scans, view definitions"
          ]
        },
        examPoints: [
          "**Exam Favorite**: Does $\\pi_{A}(R)$ eliminate duplicates? **Yes!** Only SQL `SELECT A` (without `DISTINCT`) keeps duplicates.",
          "If $R$ has $N$ rows and $K$ is a Candidate Key included in list $L$, then $|\\pi_L(R)| = N$ always."
        ],
        relatedConceptIds: ["dbms-ra-selection", "dbms-rel-relation"],
        quickRevision: [
          {
            id: "qr-ra-proj-1",
            type: "Output-Based",
            question: "Given `R(A, B)` with tuples `(1, 5), (2, 5), (3, 7)`, how many rows does $\\pi_B(R)$ return?",
            answer: "**2 rows**: `(5)` and `(7)`.",
            explanation: "Relational Algebra Projection eliminates duplicate tuples (`(5)` appears once)."
          },
          {
            id: "qr-ra-proj-2",
            type: "Technical",
            question: "When is $\\pi_A(\\pi_B(R))$ valid, and what does it equal?",
            answer: "Valid only when attribute set **$A \\subseteq B$**, and it equals **$\\pi_A(R)$**.",
            explanation: "If $A$ contains attributes already discarded by $\\pi_B$, the outer projection is undefined."
          }
        ]
      },
      {
        id: "dbms-ra-union",
        title: "Union (∪)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Set Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Union** ($R \\cup S$) is a **binary set operator** that combines all tuples from relation $R$ and relation $S$ into a single relation, **removing duplicate tuples**, provided $R$ and $S$ are **Union-Compatible**.",
        whyItExists:
          "Frequently we must merge records from two separate sets—such as `CurrentStudents` and `ExchangeStudents`, or customers from East and West regional tables—into one unified list.",
        howItWorks:
          "- **Union-Compatibility (2 Rules)**: (1) **Same Degree**: $R$ and $S$ must have the exact same number of attributes $n$; (2) **Domain Compatibility**: For every position $i$, $\\text{dom}(R.A_i)$ and $\\text{dom}(S.B_i)$ must be compatible.\n\n- **Output Schema & Cardinality**: Takes column names from the left operand $R$; cardinality bounds are $\\max(|R|, |S|) \\le |R \\cup S| \\le |R| + |S|$.\n\n- **Algebraic Properties**: Commutative ($R \\cup S = S \\cup R$) and Associative ($(R \\cup S) \\cup T = R \\cup (S \\cup T)$).",
        keyDetails: [
          "**Duplicate Elimination**: Tuples appearing in both $R$ and $S$ appear **once** in $R \\cup S$ (matching SQL `UNION`, whereas `UNION ALL` keeps duplicates).",
          "**Basic Operator**: Union is one of the **6 fundamental (primitive)** relational algebra operators."
        ],
        workedExample: {
          title: "Combining CS Club & AI Club Student IDs",
          scenario:
            "`CS_Club = {(101, Asha), (102, Rohan)}` and `AI_Club = {(102, Rohan), (104, Kabir)}`.",
          expectedOutcome:
            "`CS_Club ∪ AI_Club` produces 3 unique tuples: `(101, Asha)`, `(102, Rohan)`, `(104, Kabir)`."
        },
        visual: {
          title: "Union (∪) with Union-Compatibility & Deduplication",
          caption: "Both inputs must share matching column count/types; overlapping tuples appear once.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Inputs: CS_Club (2 rows) & AI_Club (2 rows) — Degree = 2",
            beforeHeaders: ["Set", "id", "name"],
            beforeRows: [
              ["CS_Club", "101", "Asha"],
              ["CS_Club", "102", "Rohan (Overlap)"],
              ["AI_Club", "102", "Rohan (Overlap)"],
              ["AI_Club", "104", "Kabir"],
            ],
            afterTitle: "Output: CS_Club ∪ AI_Club (3 Distinct Tuples)",
            afterTables: [
              {
                name: "Unified Relation (Degree = 2)",
                headers: ["id", "name"],
                rows: [
                  ["101", "Asha"],
                  ["102", "Rohan"],
                  ["104", "Kabir"],
                ],
              },
            ],
          },
          components: [
            { label: "Union-Compatible Schemas", desc: "Both inputs have `(INT, VARCHAR)` columns matching pairwise." },
            { label: "Deduplicated Output", desc: "`(102, Rohan)` merges into a single row; Cardinality = 3." },
          ],
          walkthroughSteps: [
            "Verify Union-Compatibility: both `CS_Club` and `AI_Club` have Degree 2 with `(INT, VARCHAR)` domains.",
            "Stream tuples from `CS_Club` and `AI_Club` into a hash/sort deduplication step.",
            "Emit `(101, Asha)`, `(102, Rohan)`, and `(104, Kabir)` once each."
          ],
        },
        examples: [
          {
            title: "SQL `UNION` vs `UNION ALL`",
            description: "`UNION` matches Relational Algebra $\\cup$ by removing duplicates.",
            language: "sql",
            code: `SELECT id, name FROM cs_club
UNION
SELECT id, name FROM ai_club;`,
            output: `101 | Asha\n102 | Rohan\n104 | Kabir`
          }
        ],
        complexity: {
          timeAverage: "O(|R| + |S|) hash union",
          timeWorst: "O((|R| + |S|) log(|R| + |S|)) sort union",
          notes: "SQL `UNION ALL` runs in $O(|R| + |S|)$ with zero memory overhead because it skips duplicate checks."
        },
        prosCons: {
          advantages: [
            "Cleanly merges horizontal partitions or distinct queries with identical output columns"
          ],
          disadvantages: [
            "Requires sorting or hashing both inputs to eliminate duplicates unless `UNION ALL` is safe"
          ],
          useCases: [
            "Combining `OR` conditions across separate indexed queries, merging archived & live tables"
          ]
        },
        examPoints: [
          "**Union-Compatibility** requires equal **Degree** and pairwise **Domain Compatibility** (attribute names do *not* have to be identical!).",
          "Cardinality range for $R \\cup S$: **$[\\max(|R|, |S|),\\; |R| + |S|]$**."
        ],
        relatedConceptIds: ["dbms-ra-intersection", "dbms-ra-set-difference", "dbms-rel-domain"],
        quickRevision: [
          {
            id: "qr-ra-union-1",
            type: "Technical",
            question: "What are the two mandatory conditions for two relations $R$ and $S$ to be **Union-Compatible**?",
            answer: "1. Both must have the **same degree** (number of columns). 2. Corresponding columns $i$ must have **compatible domains**.",
            explanation: "Column names do not have to match; the result inherits attribute names from the left relation $R$."
          },
          {
            id: "qr-ra-union-2",
            type: "Output-Based",
            question: "If $|R| = 12$ and $|S| = 8$, what are the minimum and maximum possible cardinalities of $R \\cup S$?",
            answer: "**Minimum = 12** (if $S \\subseteq R$); **Maximum = 20** (if $R \\cap S = \\emptyset$).",
            explanation: "Union keeps every unique tuple from either relation."
          }
        ]
      },
      {
        id: "dbms-ra-intersection",
        title: "Intersection (∩)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Set Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Intersection** ($R \\cap S$) is a **derived** binary relational algebra operator returning only those tuples that appear in **both** union-compatible relations $R$ and $S$.",
        whyItExists:
          "Used to answer overlap queries such as *'students enrolled in BOTH Database Systems AND Operating Systems'* or *'customers who bought in both Q1 and Q2'*.",
        howItWorks:
          "- **Derived Operator Identity**: Intersection is not primitive—it can be expressed cleanly using Set Difference ($-$): $$R \\cap S \\equiv R - (R - S) \\equiv S - (S - R)$$\n\n- **Union-Compatibility**: Requires identical degree and pairwise compatible domains.\n\n- **Algebraic Properties**: Commutative ($R \\cap S = S \\cap R$) and Associative; Cardinality bounds are $0 \\le |R \\cap S| \\le \\min(|R|, |S|)$.",
        keyDetails: [
          "**Derived, Not Primitive**: Expressible via Set Difference (`R - (R - S)`) or Natural Join (`R ⋈ S` when schemas are identical!).",
          "**SQL Equivalent**: Implemented via `INTERSECT` (or `INNER JOIN` / `EXISTS` when comparing keys)."
        ],
        workedExample: {
          title: "Finding Students in Both `CS_Club` and `AI_Club`",
          scenario:
            "`CS_Club = {(101, Asha), (102, Rohan)}` and `AI_Club = {(102, Rohan), (104, Kabir)}`.",
          expectedOutcome:
            "`CS_Club ∩ AI_Club` outputs the single common tuple `(102, Rohan)`."
        },
        visual: {
          title: "Set Intersection (∩) Over Union-Compatible Relations",
          caption: "Only tuples existing identically in both R and S survive into the result.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Inputs: CS_Club & AI_Club",
            beforeHeaders: ["Relation", "id", "name"],
            beforeRows: [
              ["CS_Club", "101", "Asha"],
              ["CS_Club", "102", "Rohan (In Both!)"],
              ["AI_Club", "102", "Rohan (In Both!)"],
              ["AI_Club", "104", "Kabir"],
            ],
            afterTitle: "Output: CS_Club ∩ AI_Club = R - (R - S)",
            afterTables: [
              {
                name: "Common Tuples (1 Row)",
                headers: ["id", "name"],
                rows: [["102", "Rohan"]],
              },
            ],
          },
          components: [
            { label: "Overlap Check", desc: "Hash-probes `AI_Club` rows against a hash table built from `CS_Club`." },
            { label: "Set Difference Identity", desc: "`CS - (CS - AI)` strips `Asha`, leaving only `Rohan`." },
          ],
          walkthroughSteps: [
            "Confirm `CS_Club` and `AI_Club` are Union-Compatible (Degree 2, matching types).",
            "Build an in-memory hash set of `AI_Club` tuples: `{(102, Rohan), (104, Kabir)}`.",
            "Probe each `CS_Club` tuple against the set—only `(102, Rohan)` matches."
          ],
        },
        examples: [
          {
            title: "SQL `INTERSECT` for Common Tuples",
            description: "Returns distinct rows appearing in both `SELECT` queries.",
            language: "sql",
            code: `SELECT id, name FROM cs_club
INTERSECT
SELECT id, name FROM ai_club;`,
            output: `102 | Rohan`
          }
        ],
        complexity: {
          timeAverage: "O(|R| + |S|) hash intersection",
          space: "O(min(|R|, |S|)) for hash table of smaller input",
          notes: "Smart optimizers always hash the *smaller* relation first."
        },
        prosCons: {
          advantages: [
            "Concise, readable way to express 'BOTH A AND B' set overlap queries"
          ],
          disadvantages: [
            "Not every legacy SQL dialect historically supported `INTERSECT` (MySQL added `INTERSECT` in 8.0.31)"
          ],
          useCases: [
            "Cohort retention overlap, shared permissions, common course prerequisites"
          ]
        },
        examPoints: [
          "**Crucial Exam Identity**: **$R \\cap S \\equiv R - (R - S)$** (proving $\\cap$ is a *derived* operator, not one of the 6 basic operators!).",
          "Cardinality range for $R \\cap S$: **$[0,\\; \\min(|R|, |S|)]$**."
        ],
        relatedConceptIds: ["dbms-ra-union", "dbms-ra-set-difference", "dbms-ra-join-operations"],
        quickRevision: [
          {
            id: "qr-ra-inter-1",
            type: "Technical",
            question: "Write Relational Algebra Intersection $R \\cap S$ using only primitive operators.",
            answer: "**$R - (R - S)$** (or $S - (S - R)$).",
            explanation: "$R - S$ finds tuples only in $R$; subtracting those from $R$ leaves precisely the tuples in both $R$ and $S$."
          },
          {
            id: "qr-ra-inter-2",
            type: "Output-Based",
            question: "If $|R| = 12$ and $|S| = 8$, what is the maximum possible cardinality of $R \\cap S$?",
            answer: "**8** ($\min(|R|, |S|)$, occurring when $S \\subseteq R$).",
            explanation: "An intersection cannot contain more rows than its smaller input relation."
          }
        ]
      },
      {
        id: "dbms-ra-set-difference",
        title: "Set Difference (−)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Set Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Set Difference** ($R - S$) is a **primitive** binary relational algebra operator returning all tuples that belong to $R$ **and do NOT belong** to $S$, provided $R$ and $S$ are **Union-Compatible**.",
        whyItExists:
          "Negation queries—like *'find products never ordered'*, *'students who enrolled in CS101 but NOT CS102'*, or *'find the maximum salary'*—depend directly on Set Difference.",
        howItWorks:
          "- **Non-Commutative**: Order matters strictly: $R - S \\neq S - R$ in general!\n\n- **Universal Quantification Trick**: Set Difference is also essential for expressing 'ALL' or 'MAX' queries in Relational Algebra (e.g., $\\text{All} - \\text{NonMax}$).\n\n- **Cardinality Bounds**: $\\max(0, |R| - |S|) \\le |R - S| \\le |R|$.",
        keyDetails: [
          "**Primitive Operator**: Cannot be constructed from $\\sigma, \\pi, \\cup, \\times, \\rho$—making $-$ one of the **6 fundamental operators**.",
          "**SQL Equivalent**: `EXCEPT` (PostgreSQL/SQL Server/SQLite) or `MINUS` (Oracle), or `NOT EXISTS` / `LEFT JOIN ... WHERE right_id IS NULL`."
        ],
        workedExample: {
          title: "Students in `CS_Club` Only (`CS_Club − AI_Club`)",
          scenario:
            "`CS_Club = {(101, Asha), (102, Rohan)}` and `AI_Club = {(102, Rohan), (104, Kabir)}`.",
          expectedOutcome:
            "`CS_Club − AI_Club` yields `{(101, Asha)}`, whereas `AI_Club − CS_Club` yields `{(104, Kabir)}`."
        },
        visual: {
          title: "Non-Commutative Set Difference (`CS_Club − AI_Club`)",
          caption: "Removes any tuple from the left relation that appears in the right relation.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Left: CS_Club | Subtract: AI_Club",
            beforeHeaders: ["Relation", "id", "name"],
            beforeRows: [
              ["CS_Club", "101", "Asha (Keep)"],
              ["CS_Club", "102", "Rohan (Remove—in AI_Club!)"],
              ["AI_Club", "102", "Rohan"],
              ["AI_Club", "104", "Kabir (Ignored)"],
            ],
            afterTitle: "Output: CS_Club − AI_Club (1 Tuple)",
            afterTables: [
              {
                name: "CS_Club Only",
                headers: ["id", "name"],
                rows: [["101", "Asha"]],
              },
            ],
          },
          components: [
            { label: "Left Operand (`CS_Club`)", desc: "Source set from which tuples are kept or removed." },
            { label: "Right Operand (`AI_Club`)", desc: "Exclusion filter; `(104, Kabir)` never enters the result." },
          ],
          walkthroughSteps: [
            "Hash all tuples of `AI_Club`: `{(102, Rohan), (104, Kabir)}`.",
            "Scan `CS_Club`: `(101, Asha)` is NOT in `AI_Club` -> keep.",
            "`(102, Rohan)` IS in `AI_Club` -> subtract out, leaving only `(101, Asha)`."
          ],
        },
        examples: [
          {
            title: "Finding Customers With Zero Orders via `EXCEPT`",
            description: "Set difference cleanly expresses anti-join negation queries.",
            language: "sql",
            code: `SELECT cust_id FROM customers
EXCEPT
SELECT cust_id FROM orders;`,
            output: `Returns IDs of customers who have never placed an order`
          }
        ],
        complexity: {
          timeAverage: "O(|R| + |S|) hash anti-join",
          space: "O(|S|) to hash the subtracted relation"
        },
        prosCons: {
          advantages: [
            "Provides exact relational negation without subtle `NULL` traps of SQL `NOT IN`"
          ],
          disadvantages: [
            "`NOT IN` in SQL silently returns 0 rows if the subquery contains a single `NULL`—always prefer `EXCEPT` or `NOT EXISTS`"
          ],
          useCases: [
            "Finding inactive users, unpurchased inventory, non-maximum elements, and Division (`÷`) expansion"
          ]
        },
        examPoints: [
          "**Set Difference ($-$) is NOT commutative**: $R - S \\neq S - R$.",
          "Classic Relational Algebra trick to find **Maximum Salary**: $\\pi_{\\text{sal}}(E) - \\pi_{E_1.\\text{sal}}(\\sigma_{E_1.\\text{sal} < E_2.\\text{sal}}(\\rho_{E_1}(E) \\times \\rho_{E_2}(E)))$!"
        ],
        relatedConceptIds: ["dbms-ra-union", "dbms-ra-intersection", "dbms-ra-division"],
        quickRevision: [
          {
            id: "qr-ra-diff-1",
            type: "Output-Based",
            question: "If $|R| = 10$ and $|S| = 4$, what are the minimum and maximum cardinalities of $R - S$?",
            answer: "**Minimum = 6** (when $S \\subseteq R$); **Maximum = 10** (when $R \\cap S = \\emptyset$).",
            explanation: "At most $|S|$ tuples of $R$ can be removed, and no tuples are ever added."
          },
          {
            id: "qr-ra-diff-2",
            type: "Technical",
            question: "Why is `EXCEPT` / `NOT EXISTS` safer than `NOT IN` in SQL?",
            answer: "If the subquery in `NOT IN (subquery)` returns even one `NULL`, `x NOT IN (1, NULL)` evaluates to `UNKNOWN` and returns **zero rows**!",
            explanation: "`EXCEPT` and `NOT EXISTS` handle `NULL` values safely according to set-difference/anti-join semantics."
          }
        ]
      },
      {
        id: "dbms-ra-cartesian-product",
        title: "Cartesian Product (×)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Binary Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Cartesian Product (Cross Product)** ($R \\times S$) is a **primitive** binary operator that pairs **every tuple of $R$ with every tuple of $S$**, producing a wider relation whose schema concatenates the attributes of $R$ and $S$.",
        whyItExists:
          "Selection ($\sigma$) can only compare attributes within a *single* relation; Cartesian Product combines attributes from two relations into one unified row so $\sigma$ (and thus Joins!) can compare columns across tables.",
        howItWorks:
          "- **No Union-Compatibility Required**: $R$ and $S$ can have completely different degrees and domains.\n\n- **Degree & Cardinality**: If $R$ has degree $d_R$ and $n_R$ tuples, and $S$ has degree $d_S$ and $n_S$ tuples, then $R \\times S$ has **Degree $= d_R + d_S$** and **Cardinality $= n_R \\times n_S$**.\n\n- **Name Disambiguation**: If $R$ and $S$ share an attribute name $A$, output columns are qualified as `R.A` and `S.A` (or renamed via $\\rho$).",
        keyDetails: [
          "**Primitive Building Block of Joins**: Theta Join is literally $R \\bowtie_\\theta S \\equiv \\sigma_\\theta(R \\times S)$.",
          "**Combinatorial Explosion**: Crossing two 100,000-row tables creates $10^{10}$ rows—query engines avoid materializing raw $\\times$ unless no join predicate exists."
        ],
        workedExample: {
          title: "Cross Product of `Sizes` and `Colors`",
          scenario:
            "`Sizes = {(S), (M)}` (degree 1, 2 rows) and `Colors = {(Red), (Blue), (Black)}` (degree 1, 3 rows).",
          expectedOutcome:
            "`Sizes × Colors` produces Degree $= 1 + 1 = 2$ and Cardinality $= 2 \\times 3 = 6$ SKU combinations."
        },
        visual: {
          title: "Cartesian Product (`Sizes × Colors`): Combinatorial Pairing",
          caption: "Every tuple on the left pairs with every tuple on the right; degrees add and cardinalities multiply.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Inputs: Sizes (2 rows) & Colors (3 rows)",
            beforeHeaders: ["Relation", "Attributes & Tuples"],
            beforeRows: [
              ["Sizes (deg 1)", "(S), (M)"],
              ["Colors (deg 1)", "(Red), (Blue), (Black)"],
            ],
            afterTitle: "Output: Sizes × Colors (Degree = 2, Cardinality = 2 × 3 = 6)",
            afterTables: [
              {
                name: "All 6 Paired Tuples",
                headers: ["size", "color"],
                rows: [
                  ["S", "Red"],
                  ["S", "Blue"],
                  ["S", "Black"],
                  ["M", "Red"],
                  ["M", "Blue"],
                  ["M", "Black"],
                ],
              },
            ],
          },
          components: [
            { label: "Multiplicative Cardinality", desc: "$2 \\times 3 = 6$ output rows." },
            { label: "Additive Degree", desc: "$1 + 1 = 2$ output columns." },
          ],
          walkthroughSteps: [
            "Take first tuple `(S)` from `Sizes` and pair it with `(Red)`, `(Blue)`, `(Black)`.",
            "Take second tuple `(M)` from `Sizes` and pair it with `(Red)`, `(Blue)`, `(Black)`.",
            "Result has Degree $1 + 1 = 2$ and Cardinality $2 \\times 3 = 6$."
          ],
        },
        examples: [
          {
            title: "SQL `CROSS JOIN` Generating All Variants",
            description: "Useful for small dimension combinations (sizes × colors, calendar grids).",
            language: "sql",
            code: `SELECT s.size_code, c.color_name
FROM sizes s
CROSS JOIN colors c;`,
            output: `6 variant rows: (S,Red), (S,Blue), (S,Black), (M,Red), (M,Blue), (M,Black)`
          }
        ],
        complexity: {
          timeWorst: "O(|R| * |S|)",
          space: "O(|R| * |S|) if materialized",
          notes: "Accidentally omitting a `JOIN` condition (`FROM a, b` without `WHERE a.id = b.id`) produces a catastrophic Cartesian product!"
        },
        prosCons: {
          advantages: [
            "Fundamental theoretical primitive enabling joins and all-pair comparisons (such as finding max salary)"
          ],
          disadvantages: [
            "Quadratic blowup if applied to large tables without selective predicates"
          ],
          useCases: [
            "Generating product SKU matrices, date-store scaffolds, and defining Theta Join / Division"
          ]
        },
        examPoints: [
          "Degree of $R \\times S$ = **$\\text{deg}(R) + \\text{deg}(S)$**; Cardinality of $R \\times S$ = **$|R| \\times |S|$**.",
          "If either $R$ or $S$ is empty ($|R| = 0$), then $|R \\times S| = 0$."
        ],
        relatedConceptIds: ["dbms-ra-join-operations", "dbms-ra-rename", "dbms-ra-division"],
        quickRevision: [
          {
            id: "qr-ra-cart-1",
            type: "Output-Based",
            question: "Relation $R$ has 4 columns & 50 rows; relation $S$ has 3 columns & 20 rows. What are the Degree and Cardinality of $R \\times S$?",
            answer: "**Degree = 7** ($4 + 3$); **Cardinality = 1,000** ($50 \\times 20$).",
            explanation: "Cross product adds column counts and multiplies row counts."
          },
          {
            id: "qr-ra-cart-2",
            type: "Conceptual",
            question: "Why is Cartesian Product considered a *primitive* operator while Join ($\bowtie$) is a *derived* operator?",
            answer: "Because every Join can be written using **Cartesian Product + Selection** (and Projection for Natural Join): $R \\bowtie_\\theta S \\equiv \\sigma_\\theta(R \\times S)$.",
            explanation: "Meanwhile, $\\times$ itself cannot be expressed using only $\\sigma, \\pi, \\cup, -, \\rho$."
          }
        ]
      },
      {
        id: "dbms-ra-rename",
        title: "Rename (ρ)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Unary Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Rename** ($\\rho_{S(B_1, B_2, \\dots, B_n)}(R)$) is a **unary** relational algebra operator that returns a relation identical in tuples to $R$, but with a new relation name $S$ and/or renamed attribute names $B_1, \\dots, B_n$.",
        whyItExists:
          "Relational Algebra expressions produce unnamed intermediate results and fail on **self-joins** (comparing a table `Employees` against itself) unless each copy and conflicting column gets an unambiguous alias.",
        howItWorks:
          "- **Three Forms of Rename**:\n  1. Rename relation & all attributes: $\\rho_{S(B_1, \\dots, B_n)}(E)$\n  2. Rename relation only: $\\rho_S(E)$\n  3. Rename attributes only: $\\rho_{(B_1, \\dots, B_n)}(E)$\n\n- **Self-Join Disambiguation**: Joining `Employees` with itself to pair employees with their managers requires $\\rho_E(\\text{Employees}) \\bowtie_{E.\\text{mgr}=M.\\text{id}} \\rho_M(\\text{Employees})$.\n\n- **Natural Join Control**: Renaming columns either *prevents* unintended natural joins on identically named columns (`name`) or *aligns* differently named join columns (`dept_no` -> `dept_id`).",
        keyDetails: [
          "**Zero Data Mutation**: Degree and Cardinality remain 100% unchanged; only schema metadata labels change.",
          "**SQL Equivalent**: The **`AS`** aliasing keyword for tables (`FROM employees AS e`) and columns (`SELECT sal AS salary`)."
        ],
        workedExample: {
          title: "Self-Join via Rename (Finding Employees Earning More Than Manager)",
          scenario:
            "`Employees(emp_id, name, salary, mgr_id)` has `(1, 'Asha', 90k, 2)` and `(2, 'Vikram', 80k, NULL)`.",
          expectedOutcome:
            "Rename two copies $\\rho_E(\\text{Employees})$ and $\\rho_M(\\text{Employees})$, then filter $\\sigma_{E.\\text{mgr\\_id}=M.\\text{emp\\_id} \\land E.\\text{sal}>M.\\text{sal}}(E \\times M)$ -> returns `Asha`."
        },
        visual: {
          title: "Rename (ρ) Enabling Self-Join Without Attribute Ambiguity",
          caption: "Aliasing a table into two distinct logical names `E` and `M` allows comparing rows against rows of the same table.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Single Table: Employees(emp_id, name, salary, mgr_id)",
            beforeHeaders: ["emp_id", "name", "salary", "mgr_id"],
            beforeRows: [
              ["1", "Asha", "90000", "2"],
              ["2", "Vikram", "80000", "NULL"],
            ],
            afterTitle: "ρ_E(Employees) × ρ_M(Employees) -> Filter E.mgr_id = M.emp_id ∧ E.sal > M.sal",
            afterTables: [
              {
                name: "Self-Joined Output",
                headers: ["E.name", "E.salary", "M.name", "M.salary"],
                rows: [["Asha", "90000", "Vikram", "80000"]],
              },
            ],
          },
          components: [
            { label: "Alias `E` (Subordinate)", desc: "Represents the employee tuple (`E.mgr_id = 2`)." },
            { label: "Alias `M` (Manager)", desc: "Represents the manager tuple (`M.emp_id = 2`), resolving column name collisions." },
          ],
          walkthroughSteps: [
            "Bind two distinct aliases `E` and `M` to `Employees` via $\\rho_E$ and $\\rho_M$.",
            "Join pairs where `E.mgr_id = M.emp_id` (`Asha` -> `Vikram`).",
            "Compare `E.salary (90000) > M.salary (80000)` cleanly without ambiguous `salary` references."
          ],
        },
        examples: [
          {
            title: "SQL `AS` Alias Implementing Rename (ρ)",
            description: "Self-join requires distinct table aliases `e` and `m`.",
            language: "sql",
            code: `SELECT e.name AS employee, e.salary, m.name AS manager
FROM employees AS e
JOIN employees AS m ON e.mgr_id = m.emp_id
WHERE e.salary > m.salary;`,
            output: `Asha | 90000 | Vikram`
          }
        ],
        complexity: {
          timeBest: "O(1) metadata operation",
          notes: "Rename itself has zero runtime cost (purely compile-time symbol binding); the self-join cost is $O(N \\log N)$ or $O(N)$ hash join."
        },
        prosCons: {
          advantages: [
            "Makes self-joins, pairwise comparisons (e.g., max salary without `MAX()`), and Natural Join schema alignment possible"
          ],
          disadvantages: [
            "Purely syntactic; over-renaming columns mid-query can reduce readability"
          ],
          useCases: [
            "Self-joins, finding second-highest/max values algebraically, aligning schemas for Union or Natural Join"
          ]
        },
        examPoints: [
          "Rename ($\\rho$) is the **6th fundamental operator** alongside $\\sigma, \\pi, \\cup, -, \\times$.",
          "Without $\\rho$, you cannot join a relation with itself in pure Relational Algebra without ambiguous attribute names."
        ],
        relatedConceptIds: ["dbms-ra-cartesian-product", "dbms-ra-join-operations", "dbms-ra-set-difference"],
        quickRevision: [
          {
            id: "qr-ra-ren-1",
            type: "Conceptual",
            question: "Does the Rename ($\rho$) operator change the number of rows or columns in a relation?",
            answer: "**No.** Neither Degree nor Cardinality changes—only the relation and/or attribute names change.",
            explanation: "Rename is strictly a schema-level relabeling operator."
          },
          {
            id: "qr-ra-ren-2",
            type: "Scenario",
            question: "Why is Rename ($\rho$) mandatory when computing the highest salary in pure Relational Algebra (without `MAX`)?",
            answer: "Because you must compare tuples of `Emp` against *other* tuples of `Emp` ($\rho_{E_1}(\\text{Emp}) \\times \\rho_{E_2}(\\text{Emp})$) to find salaries strictly smaller than some other salary.",
            explanation: "Subtracting those non-maximum salaries via Set Difference leaves the maximum salary."
          }
        ]
      },
      {
        id: "dbms-ra-join-operations",
        title: "Join Operations (⋈)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Derived Join Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Join** ($R \\bowtie S$) is a **derived** binary operator that combines related tuples from two relations $R$ and $S$ into single composite tuples whenever a matching condition holds—spanning **Theta Join ($\\bowtie_\\theta$)**, **Equi-Join**, **Natural Join ($\\bowtie$)**, and **Outer Joins ($\\text{⟕, ⟖, ⟗}$)**.",
        whyItExists:
          "Normalization splits facts across multiple tables (`Employees`, `Departments`); Joins reassemble those normalized tables at query time far more efficiently than materializing a full Cartesian product.",
        howItWorks:
          "- **Theta Join ($R \\bowtie_\\theta S$)**: Equivalent to $\\sigma_\\theta(R \\times S)$ for any predicate $\\theta$ ($<, >, =, \\neq$). Retains both tables' columns.\n\n- **Equi-Join**: Special case of Theta Join where $\\theta$ uses **only equality (`=`)**.\n\n- **Natural Join ($R \\bowtie S$)**: Joins automatically on **all attributes sharing the exact same name** in $R$ and $S$, and **projects away duplicate common columns** (keeping common attributes once!). If $R$ and $S$ share *zero* attribute names, $R \\bowtie S = R \\times S$!\n\n- **Outer Joins**: Preserve unmatched tuples padded with `NULL`s—**Left ($\\text{⟕}$)** keeps all left rows, **Right ($\\text{⟖}$)** keeps all right rows, **Full ($\\text{⟗}$)** keeps both.",
        keyDetails: [
          "**Natural Join Degree Formula**: $\\text{deg}(R \\bowtie S) = \\text{deg}(R) + \\text{deg}(S) - |\\text{CommonAttrs}(R, S)|$.",
          "**Natural Join Danger**: If two tables accidentally share an unrelated column like `updated_at` or `name`, Natural Join silently forces equality on it too!",
          "**Equi vs Natural**: Equi-Join keeps both `R.dept_id` and `S.dept_id` (degree $= d_R + d_S$); Natural Join merges them into one `dept_id`."
        ],
        workedExample: {
          title: "Natural Join vs Left Outer Join on `Emp` & `Dept`",
          scenario:
            "`Emp = {(1, Asha, D1), (2, Kabir, NULL)}` and `Dept = {(D1, CSE), (D2, ECE)}`.",
          expectedOutcome:
            "Natural Join `Emp ⋈ Dept` returns 1 row `(1, Asha, D1, CSE)` (drops Kabir & D2). Left Outer Join `Emp ⟕ Dept` returns 2 rows: `(1, Asha, D1, CSE)` AND `(2, Kabir, NULL, NULL)`."
        },
        visual: {
          title: "Comparing Natural Join (⋈) vs Left Outer Join (⟕)",
          caption: "Natural Join drops unmatched rows and merges common column `dept_id`; Left Outer Join retains unmatched `Kabir` with NULL.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Emp(id, name, dept_id) & Dept(dept_id, dname)",
            beforeHeaders: ["Table", "Col 1", "Col 2", "Col 3"],
            beforeRows: [
              ["Emp", "1", "Asha", "D1"],
              ["Emp", "2", "Kabir", "NULL (Unmatched)"],
              ["Dept", "D1", "CSE", "—"],
              ["Dept", "D2", "ECE (Unmatched)", "—"],
            ],
            afterTitle: "Natural Join (1 Row) vs Left Outer Join (2 Rows)",
            afterTables: [
              {
                name: "Emp ⋈ Dept (Natural Join, Degree = 3)",
                headers: ["id", "name", "dept_id", "dname"],
                rows: [["1", "Asha", "D1", "CSE"]],
              },
              {
                name: "Emp ⟕ Dept (Left Outer Join)",
                headers: ["id", "name", "dept_id", "dname"],
                rows: [
                  ["1", "Asha", "D1", "CSE"],
                  ["2", "Kabir", "NULL", "NULL"],
                ],
              },
            ],
          },
          components: [
            { label: "Natural Join (`⋈`)", desc: "Matches on common attribute `dept_id`; outputs it once; drops unmatched rows." },
            { label: "Left Outer Join (`⟕`)", desc: "Preserves every tuple from `Emp`, padding missing `Dept` attributes with `NULL`." },
          ],
          walkthroughSteps: [
            "Identify common attribute `dept_id` between `Emp` and `Dept`.",
            "Pair `(1, Asha, D1)` with `(D1, CSE)` -> emits `(1, Asha, D1, CSE)` in both joins.",
            "Unmatched `(2, Kabir, NULL)` is dropped by `⋈` (Inner/Natural) but preserved with `dname = NULL` in `⟕` (Left Outer)."
          ],
        },
        examples: [
          {
            title: "Explicit `INNER JOIN` vs `LEFT JOIN` in SQL",
            description: "Production SQL prefers explicit `ON` predicates over `NATURAL JOIN` to avoid accidental column collisions.",
            language: "sql",
            code: `-- Equi/Inner Join
SELECT e.id, e.name, d.dname
FROM emp e INNER JOIN dept d ON e.dept_id = d.dept_id;

-- Left Outer Join
SELECT e.id, e.name, d.dname
FROM emp e LEFT JOIN dept d ON e.dept_id = d.dept_id;`,
            output: `INNER: 1 row (Asha); LEFT: 2 rows (Asha + Kabir with NULL dname)`
          }
        ],
        complexity: {
          timeAverage: "O(|R| + |S|) Hash Join / O(|R| log |R| + |S| log |S|) Sort-Merge",
          timeWorst: "O(|R| * |S|) Nested-Loop Join",
          notes: "B+ tree index on the inner table's join key enables Index Nested-Loop Join in $O(|R| \\log |S|)$."
        },
        prosCons: {
          advantages: [
            "Reconstructs normalized multi-table entities flexibly at query time"
          ],
          disadvantages: [
            "`NATURAL JOIN` silently breaks if a schema migration adds a common column name like `created_at` to both tables"
          ],
          useCases: [
            "Combining parent-child entities (`INNER JOIN`), finding unmatched records (`LEFT JOIN ... WHERE right.id IS NULL`)"
          ]
        },
        examPoints: [
          "**Edge Case**: If $R$ and $S$ have **no common attributes**, then Natural Join $R \\bowtie S$ reduces to **Cartesian Product $R \\times S$**!",
          "If $R(A, B)$ and $S(B, C)$ join naturally and $B$ is a Foreign Key in $R$ (`NOT NULL`) referencing PK $B$ in $S$, then $|R \\bowtie S| = |R|$."
        ],
        relatedConceptIds: ["dbms-ra-cartesian-product", "dbms-ra-division", "dbms-key-foreign"],
        quickRevision: [
          {
            id: "qr-ra-join-1",
            type: "Output-Based",
            question: "What does Natural Join $R \\bowtie S$ return if $R(A, B)$ and $S(C, D)$ share **zero** attribute names?",
            answer: "The **Cartesian Product $R \\times S$** (Degree 4, Cardinality $|R| \\cdot |S|$).",
            explanation: "With no common attributes to equate, every tuple of $R$ matches vacuously with every tuple of $S$."
          },
          {
            id: "qr-ra-join-2",
            type: "Comparison",
            question: "How does **Equi-Join** differ from **Natural Join**?",
            answer: "Equi-Join retains **both** matching join columns (`R.B` and `S.B`) and requires an explicit equality condition; Natural Join matches **all** same-named columns and keeps only **one** copy.",
            explanation: "Natural Join is essentially an Equi-Join on all common attributes followed by a Projection removing duplicate columns."
          }
        ]
      },
      {
        id: "dbms-ra-division",
        title: "Division (÷)",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Derived Operators",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Division** ($R \\div S$) is a **derived** binary operator used for **universal quantification ('for all')** queries: given $R(X, Y)$ and $S(Y)$, $R \\div S$ returns every $X$-value in $R$ that is paired with **EVERY** $Y$-value present in $S$.",
        whyItExists:
          "Queries like *'find students who completed ALL core CS courses'* or *'find suppliers who supply EVERY red part'* cannot be solved by a single `JOIN` (which only checks *'at least one'*); Division expresses *'for all'* cleanly.",
        howItWorks:
          "- **Schema Requirement**: Schema of divisor $S(Y)$ must be a **proper subset** of dividend $R(X, Y)$; output schema is $X = \\text{schema}(R) - \\text{schema}(S)$.\n\n- **Algebraic Expansion (3 Steps using $\\pi, \\times, -$)**:\n  1. Candidate $X$-values: $T_1 = \\pi_X(R)$\n  2. All ideal $(X, Y)$ pairs needed: $T_1 \\times S$\n  3. Missing pairs (disqualifying $X$'s): $T_2 = \\pi_X((T_1 \\times S) - R)$\n  4. **Final Result**: $$R \\div S = \\pi_X(R) - \\pi_X((\\pi_X(R) \\times S) - R)$$\n\n- **Empty Divisor Edge Case**: If $S = \\emptyset$, vacuously every $X \\in \\pi_X(R)$ satisfies it.",
        keyDetails: [
          "**Keyword Trigger**: Whenever an exam question asks for **'ALL'**, **'EVERY'**, or **'BOTH'** (dynamic set), think **Division ($\div$)**!",
          "**SQL Equivalent**: SQL has no `DIVIDE` keyword; simulate via **double negation (`NOT EXISTS ... NOT EXISTS`)** or **`GROUP BY ... HAVING COUNT(DISTINCT y) = (SELECT COUNT(*) FROM S)`**."
        ],
        workedExample: {
          title: "Finding Students Enrolled in ALL Core Courses (`R ÷ S`)",
          scenario:
            "`Enrolled(sid, cid) = {(S1, C1), (S1, C2), (S2, C1), (S3, C1), (S3, C2), (S3, C3)}` and `Core(cid) = {(C1), (C2)}`.",
          expectedOutcome:
            "Missing pairs `(T1 × Core) - Enrolled` = `{(S2, C2)}`. Disqualifying `S2` leaves **`{S1, S3}`** (note `S1` and `S3` are allowed to take extra course `C3` too!)."
        },
        visual: {
          title: "Step-by-Step Relational Division (`Enrolled ÷ Core`)",
          caption: "Find all students paired with every course in `Core` by subtracting students missing at least one core course.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Dividend: Enrolled(sid, cid) | Divisor: Core(cid) = {C1, C2}",
            beforeHeaders: ["sid", "cid"],
            beforeRows: [
              ["S1", "C1"],
              ["S1", "C2 (Has all Core!)"],
              ["S2", "C1 (Missing C2!)"],
              ["S3", "C1"],
              ["S3", "C2"],
              ["S3", "C3 (Extra OK!)"],
            ],
            afterTitle: "Result: Enrolled ÷ Core = π_sid(Enrolled) − Disqualified",
            afterTables: [
              {
                name: "Missing Pairs: (π_sid × Core) − Enrolled",
                headers: ["sid", "missing_cid"],
                rows: [["S2", "C2 (Disqualified!)"]],
              },
              {
                name: "Final Quotient: Enrolled ÷ Core",
                headers: ["sid"],
                rows: [["S1"], ["S3"]],
              },
            ],
          },
          components: [
            { label: "Ideal Pairs (`π_sid × Core`)", desc: "Generates `(S1,C1),(S1,C2),(S2,C1),(S2,C2),(S3,C1),(S3,C2)`." },
            { label: "Disqualifier Subtraction", desc: "Subtracting `Enrolled` exposes `(S2, C2)` as missing, leaving `{S1, S3}`." },
          ],
          walkthroughSteps: [
            "Generate all candidate `sid`s: `{S1, S2, S3}` and cross with `Core {C1, C2}`.",
            "Subtract actual `Enrolled` rows -> only `(S2, C2)` is missing, so `S2` is disqualified.",
            "Subtract disqualified `{S2}` from `{S1, S2, S3}` -> output `{S1, S3}`."
          ],
        },
        examples: [
          {
            title: "Simulating Relational Division in SQL",
            description: "Two standard SQL idioms: `GROUP BY/HAVING` (when FK holds) and universal double `NOT EXISTS`.",
            language: "sql",
            code: `-- Idiom 1: Count distinct matching Core courses
SELECT e.sid
FROM enrolled e
JOIN core c ON e.cid = c.cid
GROUP BY e.sid
HAVING COUNT(DISTINCT e.cid) = (SELECT COUNT(*) FROM core);

-- Idiom 2: Universal Double Negation (No missing Core course)
SELECT DISTINCT e1.sid
FROM enrolled e1
WHERE NOT EXISTS (
  SELECT c.cid FROM core c
  WHERE NOT EXISTS (
    SELECT 1 FROM enrolled e2
    WHERE e2.sid = e1.sid AND e2.cid = c.cid
  )
);`,
            output: `S1\nS3`
          }
        ],
        complexity: {
          timeAverage: "O(|R| + |S|) via hash aggregation (`COUNT(DISTINCT)`) or O(|R| * |S|) nested double NOT EXISTS",
          notes: "Avoid materializing `π_X(R) × S` in real query engines; SQL engines use `HAVING COUNT(DISTINCT)` or hash anti-joins."
        },
        prosCons: {
          advantages: [
            "Expresses universal quantification ('for every') concisely in Relational Algebra"
          ],
          disadvantages: [
            "No native `DIVIDE` operator in SQL; double `NOT EXISTS` is tricky to read and maintain"
          ],
          useCases: [
            "Checking degree completion (all required courses), user permissions (has all required roles), multi-part supplier matching"
          ]
        },
        examPoints: [
          "**Memorize the Division Formula**: $R \\div S = \\pi_X(R) - \\pi_X((\\pi_X(R) \\times S) - R)$.",
          "**Tuple Count Check**: In `Enrolled ÷ Core`, a student who also took extra non-core courses (`S3` took `C3`) is **STILL included**—Division checks *at least all* of `S`, not *only* `S`!"
        ],
        relatedConceptIds: ["dbms-ra-set-difference", "dbms-ra-cartesian-product", "dbms-ra-projection"],
        quickRevision: [
          {
            id: "qr-ra-div-1",
            type: "Conceptual",
            question: "Which 3 primitive relational algebra operators combine to express **Division ($R \\div S$)**?",
            answer: "**Projection ($\pi$)**, **Cartesian Product ($\times$)**, and **Set Difference ($-$)**.",
            explanation: "Specifically: $\\pi_X(R) - \\pi_X((\\pi_X(R) \\times S) - R)$."
          },
          {
            id: "qr-ra-div-2",
            type: "Output-Based",
            question: "If `S` has 3 courses and `R` has `(S1, C1), (S1, C2), (S1, C3), (S1, C4)`, is `S1` included in `R ÷ S`?",
            answer: "**Yes.** `S1` is paired with all 3 courses in `S`, and extra course `C4` does not disqualify `S1`.",
            explanation: "Division checks universal containment ($S \\subseteq \\text{courses}(S_1)$), not exact equality."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-normalization",
    title: "5. Functional Dependencies & Normalization",
    moduleId: "dbms-mod-theory",
    moduleTitle: "Module 3 · Relational Algebra & Normalization",
    summary:
      "Formal dependency analysis (Functional Dependencies, Attribute Closure, Candidate Key discovery), Normal Forms (1NF through 5NF), and Lossless / Dependency-Preserving decompositions.",
    concepts: [
      {
        id: "dbms-norm-fd",
        title: "Functional Dependency",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Dependency Theory",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A **Functional Dependency (FD)** $X \\to Y$ on relation schema $R$ is a semantic constraint stating that whenever two tuples agree on attribute set $X$ ($t_1[X] = t_2[X]$), they **must also agree** on attribute set $Y$ ($t_1[Y] = t_2[Y]$)—read as '$X$ functionally determines $Y$'.",
        whyItExists:
          "FDs capture real-world business invariants (e.g., `emp_id -> salary`, `zip_code -> city`) mathematically, allowing algorithms to detect redundancy and decompose tables safely without guessing.",
        howItWorks:
          "- **Trivial vs Non-Trivial**: $X \\to Y$ is **Trivial** if $Y \\subseteq X$ (always holds, e.g., `{A, B} -> A`); **Non-Trivial** if $Y \\not\\subseteq X$; **Completely Non-Trivial** if $X \\cap Y = \\emptyset$.\n\n- **Armstrong's Axioms (Sound & Complete)**:\n  1. **Reflexivity**: If $Y \\subseteq X$, then $X \\to Y$.\n  2. **Augmentation**: If $X \\to Y$, then $XZ \\to YZ$.\n  3. **Transitivity**: If $X \\to Y$ and $Y \\to Z$, then $X \\to Z$.\n\n- **Derived Rules**: Union ($X \\to Y, X \\to Z \\implies X \\to YZ$), Decomposition ($X \\to YZ \\implies X \\to Y, X \\to Z$), Pseudotransitivity.",
        keyDetails: [
          "**Schema-Level Property**: FDs are determined by domain semantics, NOT proven by one sample snapshot (though a single counterexample row *disproves* an FD!).",
          "**No Left-Side Decomposition**: $AB \\to C$ does **NOT** imply $A \\to C$ or $B \\to C$!"
        ],
        workedExample: {
          title: "Testing Whether FDs Hold on a Table Snapshot",
          scenario:
            "Rows in `R(A, B, C)`: `(1, 10, 'x')`, `(1, 10, 'y')`, `(2, 20, 'x')`. Check `A -> B`, `B -> A`, and `A -> C`.",
          expectedOutcome:
            "`A -> B` and `B -> A` are *consistent* with this snapshot; **`A -> C` is VIOLATED** because `A = 1` maps to both `'x'` and `'y'`!"
        },
        visual: {
          title: "Validating Functional Dependencies Against Tuple Pairs",
          caption: "An FD X -> Y fails the instant two rows share identical X values with different Y values.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Relation Instance R(A, B, C)",
            beforeHeaders: ["Tuple", "A", "B", "C"],
            beforeRows: [
              ["t1", "1", "10", "x"],
              ["t2", "1", "10", "y"],
              ["t3", "2", "20", "x"],
            ],
            afterTitle: "FD Verification Verdict",
            afterTables: [
              {
                name: "Candidate FDs Checked on (t1, t2, t3)",
                headers: ["FD", "Consistent?", "Reason"],
                rows: [
                  ["A -> B", "Yes", "A=1 always maps to B=10"],
                  ["A -> C", "VIOLATED!", "t1[A]=t2[A]=1, but 'x' != 'y'"],
                  ["C -> A", "VIOLATED!", "t1[C]=t3[C]='x', but 1 != 2"],
                ],
              },
            ],
          },
          components: [
            { label: "Consistent (`A -> B`)", desc: "Every occurrence of `A=1` shares `B=10`." },
            { label: "Counterexample (`A -> C`)", desc: "`t1` and `t2` prove `A -> C` cannot hold on this schema." },
          ],
          walkthroughSteps: [
            "Compare pairs with equal left-hand side (`t1[A] = t2[A] = 1`).",
            "Check right-hand side: `t1[B] = t2[B] = 10` (`A -> B` survives), whereas `t1[C]='x' != t2[C]='y'` (`A -> C` fails!).",
            "Note that even if a snapshot satisfies `A -> B`, only domain rules confirm it holds for *all future* tuples."
          ],
        },
        examples: [
          {
            title: "Enforcing an FD `zip_code -> city` via Normalization",
            description: "Separating `zip_code -> city` into its own table makes the FD a Primary Key constraint.",
            language: "sql",
            code: `CREATE TABLE postal_codes (
  zip_code CHAR(6) PRIMARY KEY,
  city VARCHAR(60) NOT NULL
);`,
            output: `Primary Key on zip_code enforces zip_code -> city across all rows`
          }
        ],
        complexity: {
          notes: "Checking if an FD $X \\to Y$ follows from FD set $F$ takes $O(|F| \\cdot |R|)$ using Attribute Closure $X^+$."
        },
        prosCons: {
          advantages: [
            "Provides a rigorous mathematical language to diagnose partial and transitive redundancy"
          ],
          disadvantages: [
            "Cannot capture multi-valued independence (`MVD`) or join constraints (`5NF`) alone"
          ],
          useCases: [
            "Computing attribute closures, finding Candidate Keys, and normalizing tables to 3NF/BCNF"
          ]
        },
        examPoints: [
          "**Golden Trap**: **Cannot decompose the LHS!** $AB \\to C$ NEVER implies $A \\to C$ (only the RHS can be decomposed: $X \\to AB \\implies X \\to A, X \\to B$).",
          "One counterexample row **disproves** an FD, but a finite table snapshot can **never prove** an FD holds universally."
        ],
        relatedConceptIds: ["dbms-norm-attribute-closure", "dbms-norm-candidate-key-id", "dbms-norm-3nf"],
        quickRevision: [
          {
            id: "qr-norm-fd-1",
            type: "Technical",
            question: "From $AB \\to CD$, can we legally infer $A \\to C$ using Armstrong's Axioms?",
            answer: "**No!** You can decompose the **right-hand side** ($AB \\to C$ and $AB \\to D$), but NEVER drop attributes from the **left-hand side**.",
            explanation: "Both `A` and `B` together may be required to uniquely determine `C`."
          },
          {
            id: "qr-norm-fd-2",
            type: "Conceptual",
            question: "What are the three basic **Armstrong's Axioms**?",
            answer: "**Reflexivity** ($Y \\subseteq X \\implies X \\to Y$), **Augmentation** ($X \\to Y \\implies XZ \\to YZ$), and **Transitivity** ($X \\to Y, Y \\to Z \\implies X \\to Z$).",
            explanation: "They are both sound (derive only true FDs) and complete (derive every logically implied FD)."
          }
        ]
      },
      {
        id: "dbms-norm-attribute-closure",
        title: "Attribute Closure (X+)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Dependency Theory",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "The **Attribute Closure** ($X^+$) of an attribute set $X$ under a Functional Dependency set $F$ is the **maximal set of all attributes** functionally determined by $X$ using Armstrong's Axioms ($X \\to A$ holds under $F^+$ iff $A \\in X^+$).",
        whyItExists:
          "Computing the entire FD closure $F^+$ is exponential ($O(2^{|R|})$), whereas computing $X^+$ gives a **polynomial-time algorithm** to test keys, check FD equivalence, and verify BCNF/3NF.",
        howItWorks:
          "- **Fixpoint Iterative Algorithm**:\n  1. Initialize `result = X`.\n  2. Loop over every FD `L -> R` in `F`: if `L ⊆ result`, set `result = result ∪ R`.\n  3. Repeat until an entire pass adds **no new attributes**.\n\n- **Three Instant Applications**:\n  - **Test Super Key**: $X$ is a Super Key iff $X^+ = R$.\n  - **Test Implied FD**: $F \\models (X \\to Y)$ iff $Y \\subseteq X^+$.\n  - **Check FD Equivalence ($F \\equiv G$)**: Verify every FD in $G$ holds in $F^+$ (via $X^+_F$) and vice versa.",
        keyDetails: [
          "**Always Starts With $X$**: By Reflexivity, $X \\subseteq X^+$ always.",
          "**Runs in Polynomial Time**: At most $|R|$ iterations, each scanning $|F|$ dependencies."
        ],
        workedExample: {
          title: "Computing `{A, B}+` Step by Step",
          scenario:
            "Given `R(A, B, C, D, E)` and `F = {A -> C, BC -> D, D -> E}`. Compute `{A, B}+`.",
          expectedOutcome:
            "Start: `{A, B}` -> apply `A -> C`: `{A, B, C}` -> apply `BC -> D`: `{A, B, C, D}` -> apply `D -> E`: `{A, B, C, D, E} = R`. Hence `{A, B}` is a Super Key!"
        },
        visual: {
          title: "Fixpoint Expansion of `{A, B}+` Under FD Set F",
          caption: "Each pass adds RHS attributes whose entire LHS is already inside the current closure set.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init: result = {A, B}",
                statusNote: "Reflexivity seed",
                cells: [
                  { label: "A", highlight: "accent" },
                  { label: "B", highlight: "accent" },
                  { label: "C?", highlight: "dim" },
                  { label: "D?", highlight: "dim" },
                  { label: "E?", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Pass 1: Apply A -> C (A ⊆ {A,B})",
                statusNote: "Add C",
                cells: [
                  { label: "A", highlight: "accent" },
                  { label: "B", highlight: "accent" },
                  { label: "C", highlight: "success" },
                  { label: "D?", highlight: "dim" },
                  { label: "E?", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Pass 2: Apply BC -> D (BC ⊆ {A,B,C})",
                statusNote: "Add D",
                cells: [
                  { label: "A", highlight: "accent" },
                  { label: "B", highlight: "accent" },
                  { label: "C", highlight: "success" },
                  { label: "D", highlight: "success" },
                  { label: "E?", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Pass 3: Apply D -> E -> Fixpoint = R!",
                statusNote: "{A,B}+ = {A,B,C,D,E}",
                cells: [
                  { label: "A", highlight: "accent" },
                  { label: "B", highlight: "accent" },
                  { label: "C", highlight: "success" },
                  { label: "D", highlight: "success" },
                  { label: "E", highlight: "success" },
                ],
              },
            ],
          },
          components: [
            { label: "Seed `{A, B}`", desc: "Initial attribute set whose closure is being computed." },
            { label: "Fired FDs (`A->C`, `BC->D`, `D->E`)", desc: "Trigger sequentially once their full LHS appears in `result`." },
          ],
          walkthroughSteps: [
            "Initialize `result = {A, B}`.",
            "`A ⊆ {A, B}` fires `A -> C`, expanding `result` to `{A, B, C}`.",
            "Now `BC ⊆ {A, B, C}` fires `BC -> D`, and `D -> E` completes `{A, B, C, D, E} = R`."
          ],
        },
        examples: [
          {
            title: "Pseudocode for Attribute Closure X+",
            description: "Standard $O(|F| \\cdot |R|)$ fixpoint loop used in schema analyzers.",
            language: "python",
            code: `def closure(X, F):
    res = set(X)
    changed = True
    while changed:
        changed = False
        for lhs, rhs in F:
            if lhs.issubset(res) and not rhs.issubset(res):
                res |= rhs
                changed = True
    return res`,
            output: `closure({'A','B'}, F) -> {'A','B','C','D','E'}`
          }
        ],
        complexity: {
          timeWorst: "O(|F| * |R|)",
          space: "O(|R|)",
          notes: "Can be tightened to linear time $O(\\sum |FD|)$ using dependency counters (Beeri & Bernstein algorithm)."
        },
        prosCons: {
          advantages: [
            "Avoids exponential enumeration of $F^+$ while answering membership and key tests in milliseconds"
          ],
          disadvantages: [
            "Only computes consequences for *one* chosen LHS $X$ at a time"
          ],
          useCases: [
            "Finding Candidate Keys, computing Canonical Cover (minimal cover), and lossless-join checking"
          ]
        },
        examPoints: [
          "**Fastest Exam Tool**: Almost every GATE/exam normalization problem starts by computing $X^+$!",
          "To check **Equivalence of two FD sets $F$ and $G$**: compute LHS closures under $G$ for every FD in $F$ (and vice versa) to see if all RHSs are covered."
        ],
        relatedConceptIds: ["dbms-norm-fd", "dbms-norm-candidate-key-id", "dbms-key-super"],
        quickRevision: [
          {
            id: "qr-norm-clos-1",
            type: "Output-Based",
            question: "For `R(A, B, C, D)` with `F = {A -> B, B -> C, C -> A}`, what is `{A}+`?",
            answer: "**`{A, B, C}`** (`D` is never added).",
            explanation: "`A` determines `B`, `B` determines `C`, and no FD has `D` on the right-hand side, so `{A}` is NOT a Super Key."
          },
          {
            id: "qr-norm-clos-2",
            type: "Technical",
            question: "How do you test whether FD $X \\to Y$ is redundant in $F$?",
            answer: "Compute $X^+$ using **$F - \\{X \\to Y\\}$**; if $Y \\subseteq X^+$, then $X \\to Y$ is **redundant**!",
            explanation: "If $Y$ is still reachable without using $X \\to Y$, removing it preserves $F^+$."
          }
        ]
      },
      {
        id: "dbms-norm-candidate-key-id",
        title: "Candidate Key Identification",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Dependency Theory",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "**Candidate Key Identification** is the systematic closure-based algorithm for discovering **every** minimal Super Key of a relation $R$ from its Functional Dependency set $F$ by partitioning attributes into **Essential (Never-on-RHS)**, **Middle (Both sides)**, and **Never-on-LHS** groups.",
        whyItExists:
          "You cannot accurately classify attributes as Prime vs Non-Prime—or test **2NF**, **3NF**, and **BCNF**—until you find *all* Candidate Keys of the relation.",
        howItWorks:
          "- **Attribute Partitioning Shortcut**:\n  1. **Essential Core ($E$)**: Attributes in $R$ that **never appear on the RHS** of any non-trivial FD in $F$. Every Candidate Key **MUST contain $E$**!\n  2. **Useless on Key ($U$)**: Attributes that appear **only on the RHS** (never on LHS). They can *never* help determine anything new and belong to NO Candidate Key (unless $R$ has no FDs).\n  3. **Middle ($M$)**: Remaining attributes appearing on both sides (or neither if isolated—Wait: isolated attributes appearing in *zero* FDs never appear on RHS, so they belong in Essential Core $E$!).\n\n- **Search Algorithm**:\n  - First test $E^+$: If $E^+ = R$, then **$E$ is the ONLY Candidate Key** (done!).\n  - Otherwise, expand $E$ with 1-attribute, then 2-attribute subsets of $M$ (skipping supersets of already-found Candidate Keys!).",
        keyDetails: [
          "**Golden Shortcut**: Any attribute absent from *all* RHSs of FDs (including isolated attributes) MUST be inside **every** Candidate Key.",
          "**No-Superset Rule**: Once `{A, B}` is found to be a Candidate Key, never test `{A, B, C}`.",
          "**Watch Cycles**: Cycles like `A -> B, B -> A` in Middle attributes generate *multiple* Candidate Keys!"
        ],
        workedExample: {
          title: "Finding All Candidate Keys of `R(A, B, C, D, E)`",
          scenario:
            "`F = {AB -> C, C -> D, D -> B, C -> E}`.",
          expectedOutcome:
            "RHS attributes = `{C, D, B, E}` -> Essential Core $E = \\{A\\}$ (never on RHS!). Test `{A}+ = {A}` (not $R$). Expand with $M = \\{B, C, D\\}$ (`E` is RHS-only!): `{AB}+ = R`, `{AC}+ = R`, `{AD}+ = {A, D, B, C, E} = R`! Candidate Keys = **`{AB}`, `{AC}`, `{AD}`**."
        },
        visual: {
          title: "3-Bucket Method for Exhaustive Candidate Key Discovery",
          caption: "Attributes missing from all RHSs form the mandatory Essential Core; RHS-only attributes never enter keys.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: Bucket Attributes (F = {AB->C, C->D, D->B, C->E})",
                statusNote: "RHS = {B,C,D,E}",
                cells: [
                  { label: "Essential: {A}", highlight: "accent" },
                  { label: "Middle: {B, C, D}", highlight: "warn" },
                  { label: "RHS-Only: {E}", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Step 2: Test Essential Core {A}+ = {A} != R",
                statusNote: "Must add from Middle",
                cells: [
                  { label: "{A}+ = {A}", highlight: "warn" },
                ],
              },
              {
                stepTitle: "Step 3: Expand by 1 Middle Attr ({AB}, {AC}, {AD})",
                statusNote: "All reach R!",
                cells: [
                  { label: "{AB}+ = R ✓", highlight: "success" },
                  { label: "{AC}+ = R ✓", highlight: "success" },
                  { label: "{AD}+ = R ✓", highlight: "success" },
                ],
              },
            ],
          },
          components: [
            { label: "Essential Core (`{A}`)", desc: "Absent from every FD right-hand side, so every key must include `A`." },
            { label: "Cycle Substitution (`B->C->D->B`)", desc: "Because `AB` hits `C->D->B`, swapping `B` for `C` or `D` creates additional Candidate Keys `{AC}` and `{AD}`." },
          ],
          walkthroughSteps: [
            "List all attributes appearing on any RHS (`{B, C, D, E}`); subtract from `R` -> Essential Core = `{A}`.",
            "Discard `E` (appears only on RHS) and compute `{A}+ = {A} != R`.",
            "Test 1-step extensions from Middle `{B, C, D}`: `{AB}+`, `{AC}+`, and `{AD}+` all cover `R` -> 3 Candidate Keys!"
          ],
        },
        examples: [
          {
            title: "Tracing Closures for `{AB}`, `{AC}`, `{AD}`",
            description: "Verifying minimality and completeness of each Candidate Key.",
            language: "text",
            code: `{A}+  = {A}               (Not a key)
{AB}+ = {A,B,C,D,E} = R   (Candidate Key 1)
{AC}+ = {A,C,D,E,B} = R   (Candidate Key 2)
{AD}+ = {A,D,B,C,E} = R   (Candidate Key 3)`,
            output: `Candidate Keys: {AB}, {AC}, {AD}; Prime = {A,B,C,D}; Non-Prime = {E}`
          }
        ],
        complexity: {
          timeWorst: "Exponential in |M| in worst case (relation can have exponentially many keys)",
          notes: "Essential-core pruning shrinks the search space dramatically from $2^{|R|}$ down to subsets of $M$."
        },
        prosCons: {
          advantages: [
            "Guarantees you never miss hidden Candidate Keys (like `{AD}` via `D -> B`!)"
          ],
          disadvantages: [
            "Forgetting even one Candidate Key misclassifies a Prime attribute as Non-Prime, breaking 2NF/3NF checks"
          ],
          useCases: [
            "Every normalization exam problem (2NF, 3NF, BCNF) and schema design audit"
          ]
        },
        examPoints: [
          "**#1 Exam Mistake**: Stopping after finding the *first* Candidate Key `{AB}` and missing `{AC}` or `{AD}`—remember **Prime attributes depend on ALL Candidate Keys**!",
          "An **isolated attribute** (appears in zero FDs) is never on an RHS, so it MUST be inside every Candidate Key."
        ],
        relatedConceptIds: ["dbms-norm-attribute-closure", "dbms-key-candidate", "dbms-norm-3nf"],
        quickRevision: [
          {
            id: "qr-norm-ckid-1",
            type: "Output-Based",
            question: "In `R(A, B, C, D)` with `F = {A -> B, B -> C}`, which attributes MUST appear in every Candidate Key?",
            answer: "**`A` and `D`** (neither appears on any RHS of `F`).",
            explanation: "`{A, D}+ = {A, B, C, D} = R`, so `{A, D}` is the *unique* Candidate Key of `R`!"
          },
          {
            id: "qr-norm-ckid-2",
            type: "Technical",
            question: "Why can an attribute that appears *only* on the RHS of FDs never be part of a minimal Candidate Key?",
            answer: "Removing it from any Super Key still leaves its determinant(s) intact, so the smaller set still determines it—violating **minimality**.",
            explanation: "Unless the attribute appears on zero FDs at all (which puts it in the Essential Core), RHS-only attributes are strictly non-prime."
          }
        ]
      },
      {
        id: "dbms-norm-1nf",
        title: "First Normal Form (1NF)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation is in **First Normal Form (1NF)** if and only if **all attribute domains contain only atomic (indivisible), single-valued values**—forbidding repeating groups, nested tables, or multi-valued lists inside any single cell.",
        whyItExists:
          "Storing comma-separated lists (`'SQL, Python'`) or repeating columns (`phone1, phone2`) prevents relational joins, breaks indexing, and causes inconsistent string parsing.",
        howItWorks:
          "- **Three 1NF Requirements**: (1) Each cell holds a single atomic value; (2) Each column has a single homogeneous data type; (3) Every row is uniquely identifiable (no repeating groups / duplicate rows).\n\n- **How to Convert Unnormalized -> 1NF**:\n  - Flatten **composite** attributes into separate scalar columns.\n  - Expand **multi-valued / repeating** attributes either by **creating separate rows** (repeating the parent key) or, better yet, **splitting into a dedicated child table** with `(Parent_PK, Value)`.",
        keyDetails: [
          "**Baseline Relational Requirement**: By Codd's definition, every true relation is already in 1NF.",
          "**Row-Expansion vs Child-Table**: Duplicating parent rows (`(E1, Asha, SQL), (E1, Asha, Python)`) achieves 1NF technically, though it introduces 2NF/4NF redundancy solved in higher normal forms."
        ],
        workedExample: {
          title: "Converting Multi-Valued `skills` to 1NF",
          scenario:
            "Table `Emp(emp_id, name, skills)` has row `(101, 'Asha', 'SQL, Python')`.",
          expectedOutcome:
            "Split `skills` into atomic rows: `(101, 'Asha', 'SQL')` and `(101, 'Asha', 'Python')` (with Composite PK `(emp_id, skill)`), or move `skills` to `EmpSkills(emp_id, skill)`."
        },
        visual: {
          title: "Converting Unnormalized Multi-Valued Cells into 1NF",
          caption: "Eliminating multi-valued comma lists so every table cell holds exactly one atomic value.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Unnormalized (0NF): Non-Atomic 'skills' List",
            beforeHeaders: ["emp_id", "name", "skills (Multi-Valued!)"],
            beforeRows: [
              ["101", "Asha", "SQL, Python"],
              ["102", "Rohan", "Java"],
            ],
            afterTitle: "1NF Normalized (Atomic Cells, PK: (emp_id, skill))",
            afterTables: [
              {
                name: "Emp_1NF (Every cell is atomic)",
                headers: ["emp_id", "name", "skill"],
                rows: [
                  ["101", "Asha", "SQL"],
                  ["101", "Asha", "Python"],
                  ["102", "Rohan", "Java"],
                ],
              },
            ],
          },
          components: [
            { label: "0NF Violation", desc: "`'SQL, Python'` packs 2 values into 1 cell." },
            { label: "1NF Result", desc: "Each tuple holds 1 atomic `skill`, using `(emp_id, skill)` as the key." },
          ],
          walkthroughSteps: [
            "Spot the multi-valued cell `'SQL, Python'` violating atomicity.",
            "Expand `(101, 'Asha')` into two atomic rows, one for `'SQL'` and one for `'Python'`.",
            "Notice `'Asha'` now repeats across rows—a partial dependency that **2NF** will subsequently resolve!"
          ],
        },
        examples: [
          {
            title: "1NF Schema Fixing `phone1, phone2` Repeating Columns",
            description: "Replacing fixed repeating columns with a clean 1NF child table.",
            language: "sql",
            code: `-- Normalized 1NF design
CREATE TABLE emp_phones (
  emp_id INT REFERENCES employees(emp_id),
  phone VARCHAR(15),
  PRIMARY KEY (emp_id, phone)
);`,
            output: `Supports 0, 1, or 10 phones per employee with atomic indexing`
          }
        ],
        complexity: {
          notes: "Searching a 1NF atomic `skill` column uses an $O(\\log N)$ B+ tree index instead of an $O(N)$ `LIKE '%SQL%'` string scan."
        },
        prosCons: {
          advantages: [
            "Unlocks standard relational algebra, SQL `JOIN`/`GROUP BY`, and B+ tree indexing on every value"
          ],
          disadvantages: [
            "Flat 1NF expansion without splitting tables duplicates parent attributes (solved by 2NF)"
          ],
          useCases: [
            "Mandatory baseline for every relational table"
          ]
        },
        examPoints: [
          "**1NF Rule**: No **multi-valued attributes**, no **composite attributes**, and no **repeating groups** (`item1, item2, item3`).",
          "Note: In PostgreSQL, JSONB/Array columns trade pure 1NF for convenience when subfields are not relationally joined."
        ],
        relatedConceptIds: ["dbms-norm-2nf", "dbms-er-single-multivalued", "dbms-er-simple-composite"],
        quickRevision: [
          {
            id: "qr-norm-1nf-1",
            type: "Conceptual",
            question: "What single property defines **First Normal Form (1NF)**?",
            answer: "Every attribute domain contains only **atomic (indivisible), single-valued** values—no sets, arrays, or nested tables.",
            explanation: "Atomicity ensures every column intersection holds at most one scalar value."
          },
          {
            id: "qr-norm-1nf-2",
            type: "Scenario",
            question: "Does a table `Orders(order_id, item1, item2, item3)` satisfy good 1NF design?",
            answer: "**No**—numbered columns (`item1, item2, item3`) form a **repeating group**, which is an anti-pattern violating 1NF intent.",
            explanation: "Move items into a normalized `OrderItems(order_id, item_no, product_id)` child table."
          }
        ]
      },
      {
        id: "dbms-norm-2nf",
        title: "Second Normal Form (2NF)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation $R$ is in **Second Normal Form (2NF)** if it is in **1NF** and has **no Partial Dependency**—meaning **every Non-Prime attribute** is **fully functionally dependent** on every Candidate Key (no Non-Prime attribute depends on a *proper subset* of any Candidate Key).",
        whyItExists:
          "When a table has a Composite Key like `(student_id, course_id)` and stores `student_name`, `student_name` repeats for every course the student takes—causing **Update**, **Insertion**, and **Deletion Anomalies**.",
        howItWorks:
          "- **Partial Dependency Definition**: An FD $X \\to A$ violates 2NF iff: (1) $A$ is **Non-Prime**, and (2) $X$ is a **proper subset** of some Candidate Key ($X \\subset CK$).\n\n- **Single-Attribute Key Shortcut**: If **every** Candidate Key of $R$ consists of just **1 attribute**, $R$ is **automatically in 2NF** (a 1-attribute key has no non-empty proper subset!).\n\n- **Prime RHS Exception**: If $A$ is a **Prime Attribute**, $X \\to A$ (where $X \\subset CK$) does **NOT** violate 2NF!\n\n- **Decomposition**: Split out offending partial FDs $X \\to Y$ into a separate table $R_1(X, Y)$ with PK $X$, leaving $R_2 = R - Y$.",
        keyDetails: [
          "**Checks Proper Subset of ANY Candidate Key**, not only the chosen Primary Key!",
          "**Fixes 3 Anomalies**: Eliminates redundant parent facts repeated per child row."
        ],
        workedExample: {
          title: "Eliminating Partial Dependency in `Enrollments`",
          scenario:
            "`Enroll(sid, cid, grade, sname)` has Candidate Key `{sid, cid}` and FDs `{sid, cid} -> grade` and `sid -> sname`.",
          expectedOutcome:
            "`sname` (Non-Prime) depends only on `sid` (proper subset of `{sid, cid}`) -> violates 2NF! Decompose into **`Students(sid PK, sname)`** and **`Enroll(sid, cid, grade)`**."
        },
        visual: {
          title: "2NF Decomposition: Removing Partial Dependency `sid -> sname`",
          caption: "Moving `sname` out of the composite-key table eliminates repeated student names.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before (1NF, Violates 2NF: sid -> sname is Partial!)",
            beforeHeaders: ["sid (PK1)", "cid (PK2)", "grade", "sname (Repeats!)"],
            beforeRows: [
              ["S1", "CS101", "A", "Asha"],
              ["S1", "MA102", "B+", "Asha"],
              ["S2", "CS101", "A-", "Rohan"],
            ],
            afterTitle: "After 2NF Decomposition (Lossless)",
            afterTables: [
              {
                name: "Students (PK: sid)",
                headers: ["sid", "sname"],
                rows: [["S1", "Asha"], ["S2", "Rohan"]],
              },
              {
                name: "Enrollments (PK: sid, cid)",
                headers: ["sid (FK)", "cid", "grade"],
                rows: [["S1", "CS101", "A"], ["S1", "MA102", "B+"], ["S2", "CS101", "A-"]],
              },
            ],
          },
          components: [
            { label: "Partial FD (`sid -> sname`)", desc: "Depends on half of `{sid, cid}`, duplicating `'Asha'` across courses." },
            { label: "`Students` Table", desc: "Gives `sid` full ownership of `sname` with zero duplication." },
          ],
          walkthroughSteps: [
            "Identify Candidate Key `{sid, cid}` and Non-Prime attributes `{grade, sname}`.",
            "Spot `sid -> sname`: `sid ⊂ {sid, cid}` and `sname` is Non-Prime -> Partial Dependency!",
            "Project `(sid, sname)` into `Students` and drop `sname` from `Enrollments`."
          ],
        },
        examples: [
          {
            title: "2NF Schema in SQL",
            description: "Separating student profile from course enrollments.",
            language: "sql",
            code: `CREATE TABLE students (
  sid VARCHAR(10) PRIMARY KEY,
  sname VARCHAR(80) NOT NULL
);
CREATE TABLE enrollments (
  sid VARCHAR(10) REFERENCES students(sid),
  cid VARCHAR(10),
  grade CHAR(2),
  PRIMARY KEY (sid, cid)
);`,
            output: `Updating Asha's name now touches 1 row instead of N enrollment rows`
          }
        ],
        complexity: {
          notes: "Reconstructing `(sid, cid, grade, sname)` requires 1 indexed `JOIN` on `sid` in $O(|E| \\log |S|)$ or $O(|E| + |S|)$."
        },
        prosCons: {
          advantages: [
            "Eliminates insertion/update/deletion anomalies caused by composite-key partial dependencies"
          ],
          disadvantages: [
            "Still vulnerable to **Transitive Dependencies** (`emp_id -> dept_id -> dept_name`), which 3NF resolves"
          ],
          useCases: [
            "Any table with a Composite Candidate Key (junction tables, line items, weak entities)"
          ]
        },
        examPoints: [
          "**Shortcut**: A relation with **no composite Candidate Keys** (all CKs are single-attribute) is **always in 2NF**!",
          "**Prime Trap**: If `R(A, B, C)` has CK `{A, B}` and FD `B -> C` where `{A, C}` is *also* a CK, then `C` is **Prime**, so `B -> C` does **NOT** violate 2NF (nor 3NF!)."
        ],
        relatedConceptIds: ["dbms-norm-1nf", "dbms-norm-3nf", "dbms-rel-attribute"],
        quickRevision: [
          {
            id: "qr-norm-2nf-1",
            type: "Conceptual",
            question: "Can a table whose only Candidate Key is `{emp_id}` violate 2NF?",
            answer: "**No.** A single-attribute Candidate Key has no non-empty proper subsets, so Partial Dependencies cannot exist.",
            explanation: "Such a table can skip straight to checking 3NF/BCNF."
          },
          {
            id: "qr-norm-2nf-2",
            type: "Technical",
            question: "In `R(A, B, C, D)` with Candidate Key `{A, B}` and FDs `AB -> C, A -> D`, which FD violates 2NF?",
            answer: "**`A -> D`** (Partial Dependency: Non-Prime `D` depends on proper subset `A` of `{A, B}`).",
            explanation: "Decompose into `R1(A, D)` and `R2(A, B, C)`."
          }
        ]
      },
      {
        id: "dbms-norm-3nf",
        title: "Third Normal Form (3NF)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation $R$ is in **Third Normal Form (3NF)** if it is in **2NF** and contains **no Transitive Dependency** of a Non-Prime attribute on a Candidate Key—formally, for every non-trivial FD $X \\to A$ in $F$, **either** (1) $X$ is a **Super Key**, **or** (2) $A$ is a **Prime Attribute**.",
        whyItExists:
          "Even without composite keys, storing a non-key chain like `emp_id -> dept_id -> dept_name` inside one table repeats `'Engineering'` for every engineer—creating update, insertion (cannot add a new empty department), and deletion anomalies.",
        howItWorks:
          "- **Transitive Dependency**: $K \\to X \\to A$ where $K$ is a Candidate Key, $X$ is NOT a Super Key ($X \\not\\to K$), and $A$ is Non-Prime.\n\n- **Formal 3NF Condition**: Every non-trivial $X \\to A$ must satisfy:\n  - $X$ is a **Super Key**, **OR**\n  - $A$ is a **Prime Attribute** (part of *some* Candidate Key).\n\n- **Bernstein's 3NF Synthesis Algorithm**: Always guarantees **BOTH Lossless Join AND Dependency Preservation** using Canonical Cover $F_c$!",
        keyDetails: [
          "**Always Achievable Losslessly + Dependency-Preserving**: Unlike BCNF, *every* relation has a 3NF decomposition that is both Lossless and Dependency-Preserving!",
          "**Permitted Prime RHS**: Allows $X \\to A$ (even when $X$ is not a Super Key) if $A$ is Prime (that gap is what BCNF closes)."
        ],
        workedExample: {
          title: "Fixing Transitive FD `emp_id -> dept_id -> dept_name`",
          scenario:
            "`EmpDept(emp_id, emp_name, dept_id, dept_name)` has PK `{emp_id}` and FDs `emp_id -> {emp_name, dept_id}` and `dept_id -> dept_name`.",
          expectedOutcome:
            "In `dept_id -> dept_name`, `dept_id` is NOT a Super Key and `dept_name` is NOT Prime -> violates 3NF! Decompose into **`Employees(emp_id, emp_name, dept_id)`** and **`Departments(dept_id, dept_name)`**."
        },
        visual: {
          title: "3NF Decomposition: Eliminating Transitive Dependency",
          caption: "Moving `dept_id -> dept_name` into its own relation resolves update and deletion anomalies.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before (2NF, Violates 3NF: emp_id -> dept_id -> dept_name)",
            beforeHeaders: ["emp_id (PK)", "emp_name", "dept_id", "dept_name (Repeated!)"],
            beforeRows: [
              ["101", "Alice", "D1", "Engineering"],
              ["102", "Bob", "D1", "Engineering"],
              ["103", "Carol", "D2", "Security"],
            ],
            afterTitle: "After 3NF Decomposition (Lossless & Dependency-Preserving)",
            afterTables: [
              {
                name: "Employees (PK: emp_id, FK: dept_id)",
                headers: ["emp_id", "emp_name", "dept_id"],
                rows: [["101", "Alice", "D1"], ["102", "Bob", "D1"], ["103", "Carol", "D2"]],
              },
              {
                name: "Departments (PK: dept_id)",
                headers: ["dept_id", "dept_name"],
                rows: [["D1", "Engineering"], ["D2", "Security"]],
              },
            ],
          },
          components: [
            { label: "Transitive Chain", desc: "`emp_id -> dept_id -> dept_name` forces `'Engineering'` to repeat twice." },
            { label: "Lossless Join Key (`dept_id`)", desc: "`dept_id` is PK of `Departments`, ensuring `Employees ⋈ Departments` recovers original rows." },
          ],
          walkthroughSteps: [
            "Find Candidate Key `{emp_id}`; `dept_id` and `dept_name` are Non-Prime.",
            "Test `dept_id -> dept_name`: `dept_id` is not a Super Key and `dept_name` is not Prime -> 3NF violation!",
            "Create `Departments(dept_id PK, dept_name)` and keep `dept_id` as FK inside `Employees`."
          ],
        },
        examples: [
          {
            title: "3NF SQL Tables",
            description: "Empty departments (`D3: Legal`) can now exist without needing a dummy employee.",
            language: "sql",
            code: `CREATE TABLE departments (
  dept_id VARCHAR(10) PRIMARY KEY,
  dept_name VARCHAR(60) NOT NULL
);
CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(80),
  dept_id VARCHAR(10) REFERENCES departments(dept_id)
);`,
            output: `Zero transitive redundancy; insertion/update/deletion anomalies eliminated`
          }
        ],
        complexity: {
          notes: "3NF synthesis runs in polynomial time using Canonical Cover $F_c$."
        },
        prosCons: {
          advantages: [
            "Eliminates almost all practical OLTP update anomalies while guaranteeing 100% Dependency Preservation"
          ],
          disadvantages: [
            "Still allows rare prime-attribute redundancy (when a non-superkey determines a Prime attribute, handled by BCNF)"
          ],
          useCases: [
            "Industry-standard target normal form for transactional OLTP relational schemas"
          ]
        },
        examPoints: [
          "**3NF Formal Rule**: Every non-trivial $X \\to A$ has **$X$ = Super Key OR $A$ = Prime**.",
          "If a schema is in **3NF** but **NOT in BCNF**, there MUST exist at least **two overlapping Composite Candidate Keys** (or a single-attribute Prime RHS like `C -> B` with CKs `{A, B}` and `{A, C}`)!"
        ],
        relatedConceptIds: ["dbms-norm-2nf", "dbms-norm-bcnf", "dbms-norm-dep-preservation"],
        quickRevision: [
          {
            id: "qr-norm-3nf-1",
            type: "Technical",
            question: "State the two alternative conditions allowing a non-trivial FD $X \\to A$ to satisfy **3NF**.",
            answer: "Either **$X$ is a Super Key**, OR **$A$ is a Prime Attribute** (belongs to at least one Candidate Key).",
            explanation: "Notice that 3NF automatically implies 2NF because any partial dependency $X \\to A$ ($X \\subset CK$, $A$ non-prime) fails both conditions."
          },
          {
            id: "qr-norm-3nf-2",
            type: "Comparison",
            question: "Why do DBAs sometimes prefer **3NF** over **BCNF** even when BCNF is stricter?",
            answer: "Because **3NF always guarantees a Lossless AND Dependency-Preserving** decomposition, whereas BCNF sometimes forces sacrificing Dependency Preservation.",
            explanation: "Losing an FD across two split tables forces expensive cross-table triggers or joins on every write."
          }
        ]
      },
      {
        id: "dbms-norm-bcnf",
        title: "Boyce-Codd Normal Form (BCNF)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation $R$ is in **Boyce-Codd Normal Form (BCNF)** (sometimes called 3.5NF) if and only if for **every non-trivial Functional Dependency** $X \\to Y$ holding on $R$, **$X$ is a Super Key** of $R$—removing 3NF's Prime-attribute loophole.",
        whyItExists:
          "3NF still permits anomalies when a Non-Superkey determines a *Prime* attribute (e.g., an overlapping composite key where an instructor teaches only one subject, repeating `(instructor, subject)` pairs).",
        howItWorks:
          "- **Strictness**: Every BCNF relation is in 3NF, **not** vice versa.\n\n- **Binary-Relation Theorem**: Every relation with **only 2 attributes** $R(A, B)$ is **always in BCNF** (any non-trivial FD makes the LHS a Super Key!).\n\n- **BCNF Decomposition Algorithm**:\n  1. Find a violating non-trivial FD $X \\to Y$ where $X^+ \\neq R$ ($X$ is not a Super Key).\n  2. Split $R$ into $R_1 = (X \\cup Y)$ and $R_2 = R - (Y - X)$.\n  3. Repeat until all sub-relations satisfy BCNF (always **Lossless**, though *not* always Dependency-Preserving!).",
        keyDetails: [
          "**Single Simple Rule**: For every non-trivial $X \\to Y$, $X$ MUST be a **Super Key**.",
          "**Trade-Off**: BCNF achieves zero FD-based redundancy and is always **Lossless**, but may lose **Dependency Preservation** on overlapping keys."
        ],
        workedExample: {
          title: "3NF But Not BCNF: `(student, subject, instructor)`",
          scenario:
            "In `Teach(student, subject, instructor)`: each `(student, subject)` has 1 instructor, and each `instructor` teaches only 1 `subject`: `{student, subject} -> instructor` and `instructor -> subject`.",
          expectedOutcome:
            "CKs are `{student, subject}` and `{student, instructor}` (all 3 attributes are Prime -> **in 3NF!**). Yet `instructor -> subject` violates **BCNF** because `instructor` is NOT a Super Key! Decomposing into `InstSubj(instructor, subject)` + `StuInst(student, instructor)` achieves BCNF (lossless), though `{student, subject} -> instructor` spans both tables."
        },
        visual: {
          title: "BCNF Decomposition of a 3NF Overlapping-Key Table",
          caption: "Eliminating `instructor -> subject` removes instructor-subject repetition, at the cost of splitting `{student, subject} -> instructor`.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before (In 3NF, Violates BCNF: instructor -> subject!)",
            beforeHeaders: ["student", "subject", "instructor"],
            beforeRows: [
              ["Asha", "DBMS", "Prof. Rao (Repeats!)"],
              ["Rohan", "DBMS", "Prof. Rao (Repeats!)"],
              ["Asha", "OS", "Prof. Sen"],
            ],
            afterTitle: "After BCNF Decomposition (Lossless, Zero FD Redundancy)",
            afterTables: [
              {
                name: "InstSubj (PK: instructor)",
                headers: ["instructor", "subject"],
                rows: [["Prof. Rao", "DBMS"], ["Prof. Sen", "OS"]],
              },
              {
                name: "StuInst (PK: student, instructor)",
                headers: ["student", "instructor (FK)"],
                rows: [["Asha", "Prof. Rao"], ["Rohan", "Prof. Rao"], ["Asha", "Prof. Sen"]],
              },
            ],
          },
          components: [
            { label: "3NF Loophole", desc: "`subject` is Prime, so 3NF allows `instructor -> subject` even though `(Prof. Rao, DBMS)` repeats." },
            { label: "BCNF Fix", desc: "Splits `(instructor, subject)` into `InstSubj`, leaving `(student, instructor)` in `StuInst`." },
          ],
          walkthroughSteps: [
            "Verify CKs `{student, subject}` and `{student, instructor}` -> every attribute is Prime, so 3NF passes.",
            "Test `instructor -> subject` for BCNF: `{instructor}+ = {instructor, subject} != R` -> BCNF violation!",
            "Decompose along `instructor -> subject` into `InstSubj(instructor, subject)` and `StuInst(student, instructor)`."
          ],
        },
        comparisonTable: {
          title: "3NF vs BCNF",
          headers: ["Property", "3NF", "BCNF"],
          rows: [
            ["Condition for X -> A", "X is Super Key OR A is Prime", "X MUST be Super Key"],
            ["FD Redundancy", "Rarely possible (overlapping CKs)", "Zero FD-based redundancy"],
            ["Lossless Decomposition", "Always guaranteed", "Always guaranteed"],
            ["Dependency Preservation", "Always guaranteed", "NOT always guaranteed"],
          ],
        },
        examples: [
          {
            title: "BCNF Tables in SQL",
            description: "Stores each instructor's single subject exactly once.",
            language: "sql",
            code: `CREATE TABLE inst_subj (
  instructor VARCHAR(60) PRIMARY KEY,
  subject VARCHAR(40) NOT NULL
);
CREATE TABLE stu_inst (
  student VARCHAR(60),
  instructor VARCHAR(60) REFERENCES inst_subj(instructor),
  PRIMARY KEY (student, instructor)
);`,
            output: `BCNF tables prevent storing (Prof. Rao, DBMS) multiple times`
          }
        ],
        complexity: {
          notes: "Testing whether a relation is in BCNF takes polynomial time $O(|F|^2 \\cdot |R|)$ by computing $X^+$ for every FD in $F$ (whereas testing 3NF is NP-complete in general if Prime membership isn't precomputed!)."
        },
        prosCons: {
          advantages: [
            "Eliminates 100% of Functional Dependency redundancy"
          ],
          disadvantages: [
            "May break Dependency Preservation on rare overlapping-key schemas, requiring cross-table triggers or falling back to 3NF"
          ],
          useCases: [
            "Cleanest possible FD-based schema design whenever Dependency Preservation is still satisfied (or enforced in app/triggers)"
          ]
        },
        examPoints: [
          "**Every 2-attribute relation $R(A, B)$ is ALWAYS in BCNF!**",
          "**Complexity Surprise**: Checking **BCNF** is **Polynomial ($P$)** (just check $X^+ = R$ for each FD in $F$), whereas finding all CKs / checking **3NF** for arbitrary FD sets is **NP-complete**!",
          "If a relation is in **3NF** and all its Candidate Keys are **disjoint** (or single-attribute), it is automatically in **BCNF** too."
        ],
        relatedConceptIds: ["dbms-norm-3nf", "dbms-norm-lossless-decomp", "dbms-norm-dep-preservation"],
        quickRevision: [
          {
            id: "qr-norm-bcnf-1",
            type: "Output-Based",
            question: "Is relation `R(A, B)` with FD `A -> B` in BCNF?",
            answer: "**Yes!** `{A}` is a Super Key of `R(A, B)` (in fact, *every* 2-attribute relation is always in BCNF).",
            explanation: "Any non-trivial FD on 2 attributes has one attribute determining the other, making the LHS a Super Key."
          },
          {
            id: "qr-norm-bcnf-2",
            type: "Conceptual",
            question: "When does a 3NF relation fail BCNF?",
            answer: "When there exists a non-trivial FD $X \\to A$ where **$X$ is NOT a Super Key**, yet it passed 3NF only because **$A$ is a Prime Attribute**.",
            explanation: "This requires overlapping Composite Candidate Keys (e.g., `{student, subject}` and `{student, instructor}`)."
          }
        ]
      },
      {
        id: "dbms-norm-4nf",
        title: "Fourth Normal Form (4NF)",
        difficulty: "Advanced",
        estimatedReadMins: 5,
        subtopic: "Higher Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation $R$ is in **Fourth Normal Form (4NF)** if it is in **BCNF** and contains **no non-trivial Multi-Valued Dependencies (MVDs)**—formally, for every non-trivial MVD $X \\twoheadrightarrow Y$, **$X$ is a Super Key** of $R$.",
        whyItExists:
          "A table with **zero non-trivial Functional Dependencies** (thus already in BCNF!) can still suffer massive Cartesian-product row explosion if it packs two *independent* 1:N multi-valued facts into the same table.",
        howItWorks:
          "- **Multi-Valued Dependency ($X \\twoheadrightarrow Y$)**: Holds in $R(X, Y, Z)$ when for a given $X$, the set of $Y$-values depends *only* on $X$ and is completely independent of $Z$—meaning if $(x, y_1, z_1)$ and $(x, y_2, z_2)$ exist, then $(x, y_1, z_2)$ and $(x, y_2, z_1)$ **must** also exist!\n\n- **4NF Violation**: All-key table `R(emp, skill, hobby)` has CK `{emp, skill, hobby}`, no FDs (already BCNF!), yet `emp ->-> skill | hobby` multiplies $|\\text{skills}| \\times |\\text{hobbies}|$ rows per employee.\n\n- **Decomposition**: Split $R(X, Y, Z)$ into $R_1(X, Y)$ and $R_2(X, Z)$.",
        keyDetails: [
          "**Every FD is an MVD**: $X \\to Y \\implies X \\twoheadrightarrow Y$, so **4NF $\\implies$ BCNF**.",
          "**Trivial MVD**: $X \\twoheadrightarrow Y$ is trivial if $Y \\subseteq X$ or $X \\cup Y = R$ (contains all attributes).",
          "**Additive vs Multiplicative Rows**: 4NF cuts $m \\times n$ Cartesian rows down to $m + n$ rows!"
        ],
        workedExample: {
          title: "Fixing `EmpSkillsHobbies` Cartesian Explosion in 4NF",
          scenario:
            "Employee `E1` has 2 skills (`SQL`, `Go`) and 2 independent hobbies (`Chess`, `Cycling`), stored in `EmpInfo(emp, skill, hobby)`.",
          expectedOutcome:
            "Table stores $2 \\times 2 = 4$ redundant rows (`E1, SQL, Chess`, `E1, SQL, Cycling`, `E1, Go, Chess`, `E1, Go, Cycling`). Splitting into **`EmpSkills(emp, skill)`** (2 rows) and **`EmpHobbies(emp, hobby)`** (2 rows) achieves **4NF**."
        },
        visual: {
          title: "4NF Decomposition: Eliminating Independent Multi-Valued Cartesian Products",
          caption: "Splitting independent MVDs `emp ->-> skill` and `emp ->-> hobby` reduces m×n rows to m+n rows.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before (BCNF All-Key, Violates 4NF: emp ->-> skill | hobby)",
            beforeHeaders: ["emp (PK1)", "skill (PK2)", "hobby (PK3)"],
            beforeRows: [
              ["E1", "SQL", "Chess"],
              ["E1", "SQL", "Cycling"],
              ["E1", "Go", "Chess"],
              ["E1", "Go", "Cycling"],
            ],
            afterTitle: "After 4NF Decomposition (m + n Rows, Zero MVD Redundancy)",
            afterTables: [
              {
                name: "EmpSkills (PK: emp, skill)",
                headers: ["emp", "skill"],
                rows: [["E1", "SQL"], ["E1", "Go"]],
              },
              {
                name: "EmpHobbies (PK: emp, hobby)",
                headers: ["emp", "hobby"],
                rows: [["E1", "Chess"], ["E1", "Cycling"]],
              },
            ],
          },
          components: [
            { label: "Independent MVDs", desc: "`skill` and `hobby` have zero relationship to each other; combining them creates a cross product." },
            { label: "4NF Split", desc: "Isolates each multi-valued fact into its own binary relation." },
          ],
          walkthroughSteps: [
            "Recognize `EmpInfo(emp, skill, hobby)` is an all-key relation (trivially in BCNF).",
            "Spot independent 1:N sets per `emp`: `emp ->-> skill` and `emp ->-> hobby` (non-trivial MVD where `emp` is not a Super Key).",
            "Decompose into `EmpSkills(emp, skill)` and `EmpHobbies(emp, hobby)`—eliminating the $m \\times n$ explosion."
          ],
        },
        examples: [
          {
            title: "4NF Tables Preventing Cross-Product Inserts",
            description: "Adding 1 new hobby no longer requires inserting $m$ rows (one per existing skill).",
            language: "sql",
            code: `CREATE TABLE emp_skills (
  emp_id INT,
  skill VARCHAR(40),
  PRIMARY KEY (emp_id, skill)
);
CREATE TABLE emp_hobbies (
  emp_id INT,
  hobby VARCHAR(40),
  PRIMARY KEY (emp_id, hobby)
);`,
            output: `Adding 1 hobby inserts 1 row instead of multiplying by all skills`
          }
        ],
        complexity: {
          notes: "Space drops from $O(m \\cdot n)$ per entity to $O(m + n)$, saving massive storage when entities have multiple independent tags/attributes."
        },
        prosCons: {
          advantages: [
            "Prevents subtle combinatorial row bloat and insertion anomalies in all-key relations"
          ],
          disadvantages: [
            "Requires a join if a single report insists on printing every `(skill, hobby)` pair together"
          ],
          useCases: [
            "Modeling multiple independent 1:N sets on one entity (courses + clubs, skills + languages, projects + dependents)"
          ]
        },
        examPoints: [
          "**4NF deals with Multi-Valued Dependencies (MVDs)** ($X \\twoheadrightarrow Y$), whereas 2NF/3NF/BCNF deal strictly with Functional Dependencies (FDs).",
          "If a relation is in BCNF and has **no 3+ attribute independent multi-valued sets**, it is already in 4NF."
        ],
        relatedConceptIds: ["dbms-norm-bcnf", "dbms-norm-5nf", "dbms-er-single-multivalued"],
        quickRevision: [
          {
            id: "qr-norm-4nf-1",
            type: "Conceptual",
            question: "How can a table be in **BCNF** yet still suffer severe duplication and fail **4NF**?",
            answer: "When it is an all-key relation combining **two or more independent multi-valued attributes** (e.g., `(student, major, sport)`), creating a **Multi-Valued Dependency (MVD)**.",
            explanation: "Because there are no non-trivial FDs, BCNF passes, yet storing every `(major, sport)` pair repeats data combinatorially."
          },
          {
            id: "qr-norm-4nf-2",
            type: "Technical",
            question: "When is an MVD $X \\twoheadrightarrow Y$ considered **trivial** on relation $R$?",
            answer: "When either **$Y \\subseteq X$** OR **$X \\cup Y = R$**.",
            explanation: "Only *non-trivial* MVDs where $X$ is not a Super Key violate 4NF."
          }
        ]
      },
      {
        id: "dbms-norm-5nf",
        title: "Fifth Normal Form (5NF)",
        difficulty: "Advanced",
        estimatedReadMins: 5,
        subtopic: "Higher Normal Forms",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A relation $R$ is in **Fifth Normal Form (5NF)**—also called **Project-Join Normal Form (PJNF)**—if it is in **4NF** and contains **no non-trivial Join Dependencies (JDs)** that are not implied by the Candidate Keys (i.e., $R$ cannot be losslessly decomposed into 3 or more smaller projections without losing or inventing rows).",
        whyItExists:
          "Occasionally a ternary relation `Supplier-Part-Project` has **no FDs** and **no 2-way MVDs** (already in 4NF!), yet obeys a cyclic 3-way business rule meaning it *is* equal to the join of its three binary projections—causing redundancy unless split into 3 tables.",
        howItWorks:
          "- **Join Dependency $\\bowtie(R_1, R_2, \\dots, R_k)$**: Holds on $R$ if $R \\equiv R_1 \\bowtie R_2 \\bowtie \\dots \\bowtie R_k$.\n\n- **4NF vs 5NF**: 4NF decomposes into **2** tables based on MVDs; 5NF decomposes into **3 or more** tables based on a cyclic Join Dependency (and conversely warns you *not* to split a true ternary constraint if joining the 3 binary tables creates **spurious tuples**!).\n\n- **PJNF Rule**: Every non-trivial JD $\\bowtie(R_1, \\dots, R_k)$ holds only if *every* $R_i$ contains a **Super Key** of $R$.",
        keyDetails: [
          "**Highest Classical Normal Form**: $\\text{5NF} \\implies \\text{4NF} \\implies \\text{BCNF} \\implies \\text{3NF} \\implies \\text{2NF} \\implies \\text{1NF}$.",
          "**Spurious Tuple Trap**: Only decompose `R(A, B, C)` into `(A,B)`, `(B,C)`, `(A,C)` if the cyclic domain constraint guarantees `R1 ⋈ R2 ⋈ R3 == R` with **zero spurious rows**!"
        ],
        workedExample: {
          title: "Cyclic Constraint in `Agent-Company-Product` (5NF)",
          scenario:
            "Rule: *If Agent $A$ represents Company $C$, Company $C$ makes Product $P$, AND Agent $A$ sells Product $P$, then $A$ sells $P$ for $C$*. Rows: `(Ravi, Acme, Bolt)`, `(Ravi, Beta, Nut)`, `(Neha, Acme, Nut)`, `(Ravi, Acme, Nut)`.",
          expectedOutcome:
            "Because the cyclic rule holds, `R = π_{A,C}(R) ⋈ π_{C,P}(R) ⋈ π_{A,P}(R)` with zero spurious tuples -> **split into 3 binary tables** (`AgentCompany`, `CompanyProduct`, `AgentProduct`) to reach **5NF**!"
        },
        visual: {
          title: "5NF (Project-Join Normal Form): 3-Way Join Dependency Split",
          caption: "When a cyclic 3-way business rule holds, splitting into 3 binary tables eliminates ternary repetition losslessly.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before (4NF, Violates 5NF via Cyclic JD ⋈(AC, CP, AP))",
            beforeHeaders: ["Agent", "Company", "Product"],
            beforeRows: [
              ["Ravi", "Acme", "Bolt"],
              ["Ravi", "Acme", "Nut"],
              ["Ravi", "Beta", "Nut"],
              ["Neha", "Acme", "Nut"],
            ],
            afterTitle: "After 5NF: 3 Binary Projections (Natural Join = Exact Original 4 Rows!)",
            afterTables: [
              {
                name: "AgentCompany",
                headers: ["Agent", "Company"],
                rows: [["Ravi", "Acme"], ["Ravi", "Beta"], ["Neha", "Acme"]],
              },
              {
                name: "CompanyProduct",
                headers: ["Company", "Product"],
                rows: [["Acme", "Bolt"], ["Acme", "Nut"], ["Beta", "Nut"]],
              },
              {
                name: "AgentProduct",
                headers: ["Agent", "Product"],
                rows: [["Ravi", "Bolt"], ["Ravi", "Nut"], ["Neha", "Nut"]],
              },
            ],
          },
          components: [
            { label: "Cyclic JD", desc: "Three binary tables intersect cleanly (`AC ⋈ CP ⋈ AP`) without generating any fake `(Neha, Beta, Nut)` because `(Neha, Beta)` isn't in `AgentCompany`." },
            { label: "Anomaly Fixed", desc: "Adding that Ravi now represents `Gamma` and sells `Nut` updates independent facts cleanly." },
          ],
          walkthroughSteps: [
            "Check if `Agent-Company-Product` has any FDs or MVDs -> None, so it passes BCNF and 4NF.",
            "Verify the cyclic business rule: joining `AC ⋈ CP ⋈ AP` produces *exact* original 4 tuples (`(Neha, Beta)` is absent, `(Neha, Bolt)` is absent).",
            "Decompose into the 3 binary tables to eliminate 5NF redundancy."
          ],
        },
        examples: [
          {
            title: "Verifying 5NF Equivalence via 3-Way SQL Join",
            description: "Joining the 3 binary 5NF tables reconstructs the original ternary relation cleanly.",
            language: "sql",
            code: `SELECT ac.agent, ac.company, ap.product
FROM agent_company ac
JOIN company_product cp ON ac.company = cp.company
JOIN agent_product ap   ON ac.agent = ap.agent AND cp.product = ap.product;`,
            output: `Returns exact 4 rows with zero spurious tuples`
          }
        ],
        complexity: {
          notes: "Reconstructing a 5NF split requires a 3-way join ($O(|R_1|+|R_2|+|R_3|)$), so engineers only split to 5NF when the cyclic Join Dependency truly holds."
        },
        prosCons: {
          advantages: [
            "Eliminates the final class of relational update anomalies caused by cyclic 3+ way Join Dependencies"
          ],
          disadvantages: [
            "Rare in everyday schemas; mistakenly splitting a true ternary relationship without the cyclic JD rule produces **spurious tuples**"
          ],
          useCases: [
            "Complex supply-chain compatibility matrices and specialized academic/enterprise normalization audits"
          ]
        },
        examPoints: [
          "**Synonym**: **5NF** is also called **Project-Join Normal Form (PJNF)** and is based on **Join Dependencies (JDs)**.",
          "**1NF -> 2NF -> 3NF -> BCNF -> 4NF -> 5NF** correspond respectively to: Atomic values -> No Partial FDs -> No Transitive FDs -> Every determinant is Super Key -> No non-trivial MVDs -> No non-trivial JDs."
        ],
        relatedConceptIds: ["dbms-norm-4nf", "dbms-norm-lossless-decomp", "dbms-er-relationships"],
        quickRevision: [
          {
            id: "qr-norm-5nf-1",
            type: "Conceptual",
            question: "What type of dependency does **5NF (PJNF)** address that 4NF does not?",
            answer: "**Join Dependencies (JDs)**—where a table decomposes losslessly into **3 or more** projections rather than 2.",
            explanation: "4NF handles 2-way Multi-Valued Dependencies; 5NF handles $n$-way ($n \\ge 3$) Join Dependencies."
          },
          {
            id: "qr-norm-5nf-2",
            type: "Technical",
            question: "What happens if you split a 3-column table `(A, B, C)` into `(A,B), (B,C), (A,C)` when the 5NF cyclic Join Dependency does *not* hold?",
            answer: "Joining the three tables back together generates **spurious (phantom) tuples** that never existed in the original relation.",
            explanation: "Without the cyclic constraint, the decomposition is **lossy**!"
          }
        ]
      },
      {
        id: "dbms-norm-lossless-decomp",
        title: "Lossless Decomposition",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Decomposition Properties",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A decomposition of relation $R$ into $R_1$ and $R_2$ is **Lossless (Non-Additive Join)** if rejoining them via Natural Join recovers the **exact original relation** ($R_1 \\bowtie R_2 = R$) for every legal instance—producing **zero spurious (extra fake) tuples**.",
        whyItExists:
          "Badly splitting a table (e.g., splitting on a non-key column like `dept_name` or `city`) invents phantom combinations when joined back, permanently corrupting database truth.",
        howItWorks:
          "- **Binary Lossless Join Criterion**: Decomposition $(R_1, R_2)$ of $R$ is **Lossless** iff:\n  1. $R_1 \\cup R_2 = R$ (no attribute lost), **AND**\n  2. The common attribute intersection $(R_1 \\cap R_2)$ is a **Super Key of $R_1$ OR a Super Key of $R_2$**, i.e., $(R_1 \\cap R_2) \\to R_1$ **OR** $(R_1 \\cap R_2) \\to R_2$ holds in $F^+$.\n\n- **Multi-Way ($k \\ge 3$) Decomposition**: Tested using the **Chase Algorithm** (tableau method) or verifying iterative binary splits.",
        keyDetails: [
          "**Mandatory Property**: A **lossy** decomposition is ALWAYS unacceptable—Lossless Join is non-negotiable!",
          "**Irony of 'Lossy'**: 'Lossy' actually means *gaining* fake **spurious tuples** ($|R_1 \\bowtie R_2| > |R|$), losing *information certainty*!"
        ],
        workedExample: {
          title: "Testing Lossy vs Lossless Split of `R(A, B, C)`",
          scenario:
            "Given `R(A, B, C)` with only `A -> B` (`(1, 10, x)` and `(2, 10, y)`). Compare Split 1: `R1(A, B), R2(A, C)` vs Split 2: `R1(A, B), R2(B, C)`.",
          expectedOutcome:
            "Split 1 has common attribute `A`, and `A -> B` (`A` is Super Key of `R1`) -> **Lossless** (`2 rows`)! Split 2 has common attribute `B`, which determines neither `A` nor `C` -> **Lossy** (joining on `B=10` invents fake rows `(1, 10, y)` and `(2, 10, x)`!)."
        },
        visual: {
          title: "Lossy Join Creating Spurious Tuples vs Lossless Join",
          caption: "Splitting on non-key `B` causes cross-matching on `B=10` and invents fake tuples `(1,10,y)` and `(2,10,x)`.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Original Relation R(A, B, C) with FD A -> B (2 Valid Rows)",
            beforeHeaders: ["A", "B", "C"],
            beforeRows: [
              ["1", "10", "x"],
              ["2", "10", "y"],
            ],
            afterTitle: "Lossy Split R1(A,B) ⋈ R2(B,C) -> 4 Rows (2 Spurious!)",
            afterTables: [
              {
                name: "R1(A,B) ⋈ R2(B,C) — Common B is NOT a Key!",
                headers: ["A", "B", "C", "Status"],
                rows: [
                  ["1", "10", "x", "Original"],
                  ["1", "10", "y", "SPURIOUS!"],
                  ["2", "10", "x", "SPURIOUS!"],
                  ["2", "10", "y", "Original"],
                ],
              },
            ],
          },
          components: [
            { label: "Lossy Common Col (`B`)", desc: "Because `B` is not a key in `R1` or `R2`, `10` matches both `1` and `2` against both `x` and `y`." },
            { label: "Lossless Fix (`R1(A,B), R2(A,C)`)", desc: "Common col `A` is PK of `R1` (`A -> B`), yielding exact 2 rows." },
          ],
          walkthroughSteps: [
            "Check common attribute intersection: `R1(A,B) ∩ R2(B,C) = {B}`.",
            "Compute `{B}+ = {B}` -> `B` is a Super Key of NEITHER `R1` nor `R2`!",
            "Rejoining `R1 ⋈ R2` on `B=10` cross-multiplies `(1,10), (2,10)` with `(10,x), (10,y)` -> 2 spurious tuples!"
          ],
        },
        examples: [
          {
            title: "Verifying Lossless Condition Programmatically",
            description: "Check `(R1 ∩ R2)+` against both sub-schemas.",
            language: "text",
            code: `R = {A, B, C},  F = {A -> B}
Split 1: R1 = {A, B}, R2 = {A, C} -> R1 ∩ R2 = {A}, {A}+ = {A,B} ⊇ R1  => LOSSLESS!
Split 2: R1 = {A, B}, R2 = {B, C} -> R1 ∩ R2 = {B}, {B}+ = {B} (neither R1 nor R2) => LOSSY!`,
            output: `Split 1 is Lossless; Split 2 is Lossy`
          }
        ],
        complexity: {
          notes: "Testing binary lossless join takes $O(|F| \\cdot |R|)$ via a single closure calculation $(R_1 \\cap R_2)^+$."
        },
        prosCons: {
          advantages: [
            "Guarantees zero data corruption when normalized tables are joined back in SQL queries"
          ],
          disadvantages: [
            "Testing 3+ way decompositions requires the full Chase tableau algorithm rather than pairwise intersection checks"
          ],
          useCases: [
            "Validating every 2NF, 3NF, BCNF, and 4NF schema decomposition"
          ]
        },
        examPoints: [
          "**Golden Binary Formula**: $(R_1, R_2)$ is Lossless iff $(R_1 \\cap R_2) \\to R_1$ **OR** $(R_1 \\cap R_2) \\to R_2$ in $F^+$.",
          "Note: If $R_1 \\cap R_2 = \\emptyset$, the join becomes a Cartesian product—**ALWAYS Lossy** (unless one table has $\\le 1$ row!)."
        ],
        relatedConceptIds: ["dbms-norm-dep-preservation", "dbms-norm-3nf", "dbms-norm-bcnf"],
        quickRevision: [
          {
            id: "qr-norm-loss-1",
            type: "Output-Based",
            question: "Given `R(A, B, C, D)` with `F = {A -> B, B -> C}`, is the decomposition `R1(A, B, C)` and `R2(C, D)` Lossless?",
            answer: "**No (Lossy)!** `R1 ∩ R2 = {C}`, and `{C}+ = {C}` determines neither `R1` nor `R2`.",
            explanation: "Both `A` and `D` can share identical `C` values, creating spurious tuples when joining on `C`."
          },
          {
            id: "qr-norm-loss-2",
            type: "Conceptual",
            question: "Why does a 'lossy' decomposition produce *more* rows rather than fewer rows upon Natural Join?",
            answer: "Every original row survives in the join ($R \\subseteq R_1 \\bowtie R_2$), but non-key matches add **extra fake (spurious) rows**, *losing* certainty about which tuples were real.",
            explanation: "Thus 'lossless' means 'lossless information / non-additive join'."
          }
        ]
      },
      {
        id: "dbms-norm-dep-preservation",
        title: "Dependency Preservation",
        difficulty: "Advanced",
        estimatedReadMins: 5,
        subtopic: "Decomposition Properties",
        syllabusTags: ["Database Concepts (10%)"],
        definition:
          "A decomposition of $R$ into $R_1, R_2, \\dots, R_k$ is **Dependency-Preserving** if every Functional Dependency in $F$ can be checked within individual sub-relations $R_i$ (or inferred from the union of local projected FDs), i.e., $(F_1 \\cup F_2 \\cup \\dots \\cup F_k)^+ = F^+$.",
        whyItExists:
          "If an FD spans *across* two split tables, enforcing that business rule on every `INSERT` or `UPDATE` forces the DBMS to execute an expensive cross-table `JOIN` (via triggers) instead of a cheap local `UNIQUE`/`PK` index check.",
        howItWorks:
          "- **Local Projection $F_i$**: $F_i$ is the set of all FDs in $F^+$ whose attributes lie **entirely inside $R_i$**.\n\n- **How to Test Preservation**: For each FD $X \\to Y \\in F$, compute $X^+$ using **only** $F_1 \\cup \\dots \\cup F_k$ (or iteratively expand `result = X` by computing `(result ∩ R_i)+_F ∩ R_i` across sub-tables!). If $Y \\subseteq \\text{result}$ for every FD in $F$, the decomposition is **Dependency-Preserving**.\n\n- **3NF vs BCNF Theorem**: **3NF** *always* admits a Lossless + Dependency-Preserving decomposition; **BCNF** is always Lossless, but *may* lose Dependency Preservation.",
        keyDetails: [
          "**Direct Containment vs Closure Equivalence**: An FD $X \\to Y$ does not need to sit literally inside one $R_i$ *if* it is logically implied by local FDs in $(F_1 \\cup \\dots \\cup F_k)^+$.",
          "**Desirable, Not Mandatory**: Lossless Join is mandatory; Dependency Preservation is strongly desirable (and traded off only when strictly choosing BCNF over 3NF)."
        ],
        workedExample: {
          title: "Testing Dependency Preservation on `R(A, B, C)`",
          scenario:
            "`F = {AB -> C, C -> B}`. Decompose into BCNF tables `R1(B, C)` (local FD `C -> B`) and `R2(A, C)` (no non-trivial local FDs).",
          expectedOutcome:
            "`F1 ∪ F2 = {C -> B}`. Does `{C -> B}` imply `AB -> C`? No! (`{A,B}+` under `F1 ∪ F2` is `{A,B}`!). Thus this BCNF split is **Lossless** (common `C -> B` is key of `R1`) but **NOT Dependency-Preserving** (`AB -> C` is lost!)."
        },
        visual: {
          title: "Dependency Preservation Check: Can Every FD in F Be Checked Locally?",
          caption: "When `AB -> C` spans across `R1(B,C)` and `R2(A,C)`, neither table can enforce it with a local Primary Key.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "orig",
                title: "Original F = {AB -> C, C -> B}",
                items: ["BCNF violation: C -> B (C not Super Key)"],
                tone: "accent",
              },
              {
                id: "r1",
                title: "R1(B, C) -> F1 = {C -> B}",
                items: ["PK: C", "C -> B preserved locally ✓"],
                tone: "success",
              },
              {
                id: "r2",
                title: "R2(A, C) -> F2 = ∅",
                items: ["PK: (A, C)", "AB -> C LOST across tables ✗"],
                tone: "error",
              },
            ],
            links: [
              { from: "orig", to: "r1", label: "Split 1" },
              { from: "orig", to: "r2", label: "Split 2" },
            ],
          },
          components: [
            { label: "Preserved (`C -> B`)", desc: "Both `C` and `B` reside in `R1`, enforced by `PRIMARY KEY (C)`." },
            { label: "Lost (`AB -> C`)", desc: "`A`, `B`, and `C` never coexist in any single sub-table, and `{C -> B}` cannot imply `AB -> C`." },
          ],
          walkthroughSteps: [
            "Project `F+` onto `R1(B, C)` -> `F1 = {C -> B}`; project `F+` onto `R2(A, C)` -> `F2 = {}`.",
            "Test whether `AB -> C` is implied by `F1 ∪ F2`: compute `{A, B}+` under `{C -> B}` -> `{A, B}` (missing `C`!).",
            "Conclude `(R1, R2)` is Lossless (`C` is key of `R1`) but NOT Dependency-Preserving."
          ],
        },
        examples: [
          {
            title: "Why Lost FDs Require Triggers in SQL",
            description: "Without Dependency Preservation, enforcing `AB -> C` requires joining `R1` and `R2` on writes.",
            language: "text",
            code: `Original R(A, B, C) is ALREADY in 3NF (CKs: {A,B} and {A,C}; B is Prime).
Choosing BCNF splits into R1(B,C) and R2(A,C):
  - Lossless? YES (R1 ∩ R2 = C, and C -> B makes C a key of R1).
  - Dep-Preserving? NO (AB -> C cannot be checked without joining R1 ⋈ R2!).`,
            output: `Classic 3NF vs BCNF trade-off: keep 3NF for local checks, or use BCNF + trigger`
          }
        ],
        complexity: {
          notes: "Testing Dependency Preservation runs in polynomial time $O(|F| \\cdot k \\cdot |R|)$ without ever computing the exponential full closure $F^+$."
        },
        prosCons: {
          advantages: [
            "Allows every integrity rule to be enforced cheaply via single-table `UNIQUE` / `PRIMARY KEY` constraints"
          ],
          disadvantages: [
            "Achieving Dependency Preservation on overlapping-key schemas forces keeping the relation in 3NF rather than BCNF"
          ],
          useCases: [
            "Deciding between 3NF and BCNF during physical relational database design"
          ]
        },
        examPoints: [
          "**Classic Exam Trap**: Don't just check if every FD in `F` sits inside one `R_i`! An FD like `A -> C` (from `A -> B, B -> C`) might be **implied** via `R1(A, B)` and `R2(B, C)`—always check `(F1 ∪ F2)+ == F+`!",
          "**Always Possible Together**: Lossless + 3NF + Dependency-Preserving = **YES (always)**. Lossless + BCNF + Dependency-Preserving = **NOT always**."
        ],
        relatedConceptIds: ["dbms-norm-lossless-decomp", "dbms-norm-3nf", "dbms-norm-bcnf"],
        quickRevision: [
          {
            id: "qr-norm-dp-1",
            type: "Output-Based",
            question: "Given `R(A, B, C)` with `F = {A -> B, B -> C, A -> C}`, is decomposing into `R1(A, B)` and `R2(B, C)` Dependency-Preserving even though `A` and `C` are never in the same table?",
            answer: "**Yes!** `F1 = {A -> B}` and `F2 = {B -> C}`, and together `(F1 ∪ F2)+` implies **`A -> C`** by Transitivity!",
            explanation: "Always test closure equivalence `(F1 ∪ F2)+ == F+`, not merely literal membership in a single table."
          },
          {
            id: "qr-norm-dp-2",
            type: "Comparison",
            question: "Between **Lossless Join** and **Dependency Preservation**, which property must NEVER be sacrificed?",
            answer: "**Lossless Join** must never be sacrificed (a lossy split corrupts data with spurious tuples).",
            explanation: "BCNF sometimes trades away Dependency Preservation, never Lossless Join."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-data-warehousing",
    title: "6. Data Warehousing & Analytical Modeling",
    moduleId: "dbms-mod-dwh",
    moduleTitle: "Module 7 · Supplementary Exam Module: Data Warehousing (5%)",
    summary:
      "Analytical data architecture: OLTP vs OLAP workloads, Star vs Snowflake dimensional schemas, Fact vs Dimension tables, and ETL vs ELT ingestion pipelines.",
    concepts: [
      {
        id: "dbms-dwh-oltp-olap",
        title: "OLTP vs OLAP",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Analytical Architecture",
        syllabusTags: ["Data Warehousing (5%)"],
        definition:
          "**OLTP (Online Transaction Processing)** powers real-time, high-concurrency day-to-day operational CRUD transactions on normalized data, whereas **OLAP (Online Analytical Processing)** powers complex, read-heavy historical aggregations across massive multi-dimensional datasets in a **Data Warehouse**.",
        whyItExists:
          "Running heavy `GROUP BY` executive dashboards over 5 years of orders directly on a live production OLTP database causes lock contention, buffer-pool eviction, and checkout timeouts—requiring separated analytical systems.",
        howItWorks:
          "- **OLTP Engine Design**: Normalized (3NF) row-oriented tables (`PostgreSQL`, `MySQL`) optimized for short indexed point reads/writes, strict ACID isolation, and sub-10 ms latency.\n\n- **OLAP Engine Design**: Denormalized **Star/Snowflake** schemas on **columnar** storage (`Snowflake`, `BigQuery`, `Redshift`, `ClickHouse`) that read *only* needed columns, compress repeated values heavily, and vectorize multi-terabyte scans.\n\n- **Data Warehouse Properties (Inmon)**: Subject-oriented, Integrated, Time-variant, and Non-volatile (append-mostly historical snapshots).",
        keyDetails: [
          "**Row Store (OLTP) vs Columnar Store (OLAP)**: Row stores fetch full tuples fast; columnar stores scan 1 billion values of `revenue` without touching `customer_name`.",
          "**OLAP Operations**: **Roll-up** (aggregate up hierarchy: Day -> Month), **Drill-down** (Year -> Quarter), **Slice** (fix 1 dimension), **Dice** (subcube filter), **Pivot** (rotate axes)."
        ],
        workedExample: {
          title: "Bank Checkout (OLTP) vs Quarterly Fraud Trend (OLAP)",
          scenario:
            "Compare: (A) Debiting `INR 500` from Account `#8812` during UPI checkout, vs (B) Computing average order spend per city across 400M historical transactions.",
          expectedOutcome:
            "(A) executes on **OLTP** (touches 2 indexed rows in 3 ms with ACID locks); (B) executes on **OLAP** (scans 2 compressed columns across 400M rows in seconds without blocking live checkouts)."
        },
        visual: {
          title: "OLTP Operational Systems Feeding an OLAP Data Warehouse",
          caption: "Row-oriented transactional databases isolate live users while periodic pipelines feed columnar OLAP analytics.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "oltp",
                title: "OLTP Databases",
                subtitle: "3NF · Row-Oriented",
                items: ["Orders, Payments, Users", "Short ACID CRUD (<10ms)", "High Concurrency"],
                tone: "accent",
              },
              {
                id: "pipe",
                title: "ETL / CDC Pipeline",
                subtitle: "Extract · Clean · Load",
                items: ["Nightly / Streaming Sync", "Zero Lock Impact on Prod"],
                tone: "warn",
              },
              {
                id: "olap",
                title: "OLAP Data Warehouse",
                subtitle: "Star Schema · Columnar",
                items: ["Years of History", "GROUP BY / Roll-up / Drill-down", "BI Dashboards & ML"],
                tone: "success",
              },
            ],
            links: [
              { from: "oltp", to: "pipe", label: "CDC / Batch" },
              { from: "pipe", to: "olap", label: "Populate Cubes" },
            ],
          },
          components: [
            { label: "OLTP Tier", desc: "Normalized tables tuned for fast single-row inserts/updates and ACID guarantees." },
            { label: "OLAP Warehouse", desc: "Non-volatile historical repository tuned for vectorized columnar aggregations." },
          ],
          walkthroughSteps: [
            "Live customer checkouts hit normalized 3NF OLTP tables using primary key indexes and row locks.",
            "An ETL/CDC pipeline extracts committed changes incrementally without stalling live transactions.",
            "Analysts run multi-year `Roll-up` and `Dice` BI queries on the columnar OLAP Data Warehouse."
          ],
        },
        comparisonTable: {
          title: "OLTP vs OLAP Comparison",
          headers: ["Criterion", "OLTP", "OLAP"],
          rows: [
            ["Primary Workload", "Short read/write CRUD transactions", "Complex ad-hoc aggregations & BI"],
            ["Schema Design", "Normalized (3NF / BCNF)", "Denormalized (Star / Snowflake)"],
            ["Storage Layout", "Row-oriented (heap/B+ tree)", "Columnar (compressed blocks)"],
            ["Data Scope", "Current operational state", "Historical, time-variant (years)"],
            ["Concurrency / Latency", "Thousands of users; milliseconds", "Dozens of analysts; seconds to mins"],
          ],
        },
        examples: [
          {
            title: "OLAP `ROLLUP` Multi-Dimensional Aggregation Query",
            description: "Computes City -> State -> Grand Total subtotals in one analytical pass.",
            language: "sql",
            code: `SELECT d.state, d.city, SUM(f.revenue) AS total_rev
FROM fact_sales f
JOIN dim_store d ON f.store_key = d.store_key
GROUP BY ROLLUP (d.state, d.city);`,
            output: `Produces City totals, State roll-ups, and overall Grand Total`
          }
        ],
        complexity: {
          notes: "Columnar OLAP scans read $O(k/m)$ of disk bytes compared to row stores (where $k$ queried columns $\\ll m$ total columns) plus SIMD compression speedup."
        },
        prosCons: {
          advantages: [
            "Decouples heavy analytical scans from mission-critical transactional latency"
          ],
          disadvantages: [
            "Dual infrastructure introduces slight data freshness lag (seconds in streaming CDC to hours in nightly batch)"
          ],
          useCases: [
            "OLTP: banking, e-commerce carts; OLAP: executive revenue BI, cohort retention, forecasting"
          ]
        },
        examPoints: [
          "**Inmon's 4 Warehouse Characteristics**: **Subject-Oriented, Integrated, Time-Variant, Non-Volatile**.",
          "**OLAP Cube Operations**: **Roll-up** (zoom out / summarize), **Drill-down** (zoom in to finer granularity), **Slice** (1 dimension fixed), **Dice** (range on 2+ dimensions), **Pivot** (rotate axes)."
        ],
        relatedConceptIds: ["dbms-dwh-star-snowflake", "dbms-dwh-fact-dimension", "dbms-dwh-etl-elt"],
        quickRevision: [
          {
            id: "qr-dwh-olap-1",
            type: "Comparison",
            question: "Why do OLAP warehouses prefer **columnar** storage and **denormalized** schemas whereas OLTP prefers **row** storage and **3NF**?",
            answer: "OLTP modifies single full records frequently (row storage + 3NF stops update anomalies); OLAP reads a few numeric columns across billions of historical rows (columnar + Star reduces I/O and joins).",
            explanation: "Each layout directly mirrors its dominant I/O access pattern."
          },
          {
            id: "qr-dwh-olap-2",
            type: "Technical",
            question: "Which OLAP operation moves from `Quarterly` sales down to `Monthly` or `Daily` sales?",
            answer: "**Drill-Down** (its inverse—aggregating `Daily` up to `Quarterly`—is **Roll-Up**).",
            explanation: "Drill-down increases granularity along a concept hierarchy."
          }
        ]
      },
      {
        id: "dbms-dwh-star-snowflake",
        title: "Star vs Snowflake Schema",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Dimensional Modeling",
        syllabusTags: ["Data Warehousing (5%)"],
        definition:
          "A **Star Schema** places a central **Fact Table** directly surrounded by **denormalized Dimension Tables** (1 hop away, resembling a star), whereas a **Snowflake Schema** normalizes those Dimension Tables into multi-level sub-dimension hierarchies (eliminating dimension redundancy at the cost of extra joins).",
        whyItExists:
          "Data warehouses balance query simplicity/speed against dimension storage compactness—understanding Star vs Snowflake lets architects decide when denormalized single-hop dimensions beat normalized hierarchies.",
        howItWorks:
          "- **Star Schema**: `Fact_Sales` references `Dim_Product`, `Dim_Store`, `Dim_Date`, `Dim_Customer`. Attributes like `category_name` and `brand_name` are stored directly inside `Dim_Product` (2NF/denormalized, deliberately violating 3NF!). Queries need **only 1 join** per dimension.\n\n- **Snowflake Schema**: `Dim_Product` splits out `Dim_Category` and `Dim_Brand` (`Fact -> Dim_Product -> Dim_Category`), saving space on repeated string descriptions while requiring **multi-hop joins** for BI queries.",
        keyDetails: [
          "**Star Schema is the BI Standard**: Because Dimension tables are tiny compared to Fact tables, denormalizing them wastes negligible disk while eliminating multi-hop joins.",
          "**Fact Constellation (Galaxy Schema)**: Multiple Fact Tables (`Fact_Sales`, `Fact_Inventory`) sharing conformed Dimension Tables (`Dim_Date`, `Dim_Product`)."
        ],
        workedExample: {
          title: "Comparing `Dim_Product` in Star vs Snowflake",
          scenario:
            "100,000 products belong to 500 subcategories and 20 categories.",
          expectedOutcome:
            "**Star Schema** stores `category` & `subcategory` inside `Dim_Product` (1 join from `Fact_Sales`); **Snowflake Schema** splits `Dim_Product -> Dim_Subcategory -> Dim_Category` (3 joins from `Fact_Sales`)."
        },
        visual: {
          title: "Star Schema (Denormalized 1-Hop) vs Snowflake Schema (Normalized Hierarchy)",
          caption: "Star schemas keep dimensions flat for fast 1-hop BI queries; Snowflake normalizes sub-dimensions.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Star Schema: Dim_Product (Denormalized 1-Hop from Fact_Sales)",
            beforeHeaders: ["prod_key (PK)", "prod_name", "subcat (Repeated!)", "category (Repeated!)"],
            beforeRows: [
              ["P10", "Pixel 9", "Smartphones", "Electronics"],
              ["P11", "Galaxy S25", "Smartphones", "Electronics"],
              ["P12", "MacBook Air", "Laptops", "Electronics"],
            ],
            afterTitle: "Snowflake Schema: Dim_Product Normalized into Sub-Dimensions",
            afterTables: [
              {
                name: "Dim_Product",
                headers: ["prod_key", "prod_name", "subcat_id (FK)"],
                rows: [["P10", "Pixel 9", "SC1"], ["P11", "Galaxy S25", "SC1"], ["P12", "MacBook Air", "SC2"]],
              },
              {
                name: "Dim_Subcategory -> Dim_Category",
                headers: ["subcat_id", "subcat", "category"],
                rows: [["SC1", "Smartphones", "Electronics"], ["SC2", "Laptops", "Electronics"]],
              },
            ],
          },
          components: [
            { label: "Star Schema (`Dim_Product`)", desc: "Repeats `'Electronics'`, requiring only 1 join from `Fact_Sales`." },
            { label: "Snowflake (`Dim_Subcategory`)", desc: "Normalizes hierarchy into extra tables, saving dimension space at the cost of deeper joins." },
          ],
          walkthroughSteps: [
            "In Star Schema, `Fact_Sales` joins directly to flat `Dim_Product` to group revenue by `category`.",
            "In Snowflake Schema, `Dim_Product` splits out `subcat_id -> Dim_Subcategory -> Dim_Category`.",
            "Grouping by `category` now traverses 2+ dimension joins, making Star faster for most BI tools."
          ],
        },
        comparisonTable: {
          title: "Star Schema vs Snowflake Schema",
          headers: ["Aspect", "Star Schema", "Snowflake Schema"],
          rows: [
            ["Dimension Structure", "Denormalized (flat single tables)", "Normalized (3NF hierarchy tables)"],
            ["Query Complexity & Joins", "Low (1 join per dimension)", "Higher (multi-level dimension joins)"],
            ["Query Speed", "Faster BI execution", "Slightly slower due to extra joins"],
            ["Dimension Storage", "Slightly larger (negligible vs Fact)", "Smaller (no repeated hierarchy text)"],
            ["Maintenance / ETL", "Simpler loads", "More FK dependencies during load"],
          ],
        },
        examples: [
          {
            title: "1-Hop Star Query vs 2-Hop Snowflake Query",
            description: "Star Schema minimizes join hops when aggregating by Category.",
            language: "sql",
            code: `-- Star Schema (1 Join)
SELECT p.category, SUM(f.amount)
FROM fact_sales f
JOIN dim_product p ON f.prod_key = p.prod_key
GROUP BY p.category;

-- Snowflake Schema (2+ Joins)
SELECT c.category, SUM(f.amount)
FROM fact_sales f
JOIN dim_product p     ON f.prod_key = p.prod_key
JOIN dim_subcategory s ON p.subcat_id = s.subcat_id
JOIN dim_category c    ON s.cat_id = c.cat_id
GROUP BY c.category;`,
            output: `Star Schema computes the exact same totals with fewer joins`
          }
        ],
        complexity: {
          notes: "Because Fact tables dominate 95%+ of warehouse storage, Star Schema's extra dimension bytes are tiny while saving $O(|F|)$ join probes."
        },
        prosCons: {
          advantages: [
            "Star Schema maximizes BI query speed, readability, and columnar star-join optimization"
          ],
          disadvantages: [
            "Star Schema duplicates parent hierarchy attributes inside dimension tables (safe in OLAP because warehouses are read-heavy and ETL-managed)"
          ],
          useCases: [
            "Star: default Kimball data marts & PowerBI/Tableau; Snowflake: huge multi-million-row dimensions with deep hierarchies"
          ]
        },
        examPoints: [
          "**Star Schema dimensions are deliberately denormalized (typically 2NF, not 3NF)** to speed up analytical reads.",
          "Multiple Fact tables sharing common Dimensions form a **Fact Constellation (or Galaxy) Schema**."
        ],
        relatedConceptIds: ["dbms-dwh-fact-dimension", "dbms-dwh-oltp-olap", "dbms-norm-3nf"],
        quickRevision: [
          {
            id: "qr-dwh-star-1",
            type: "Comparison",
            question: "Which dimensional schema executes BI `GROUP BY` queries faster with fewer joins—**Star** or **Snowflake**?",
            answer: "**Star Schema**, because each dimension sits just **1 join away** from the central Fact table.",
            explanation: "Snowflake normalizes dimension hierarchies into sub-tables, requiring extra joins."
          },
          {
            id: "qr-dwh-star-2",
            type: "Conceptual",
            question: "What is a **Fact Constellation (Galaxy) Schema**?",
            answer: "A warehouse design containing **multiple Fact tables** (e.g., `Sales` and `Shipments`) that share **Conformed Dimension tables** (`Dim_Date`, `Dim_Product`).",
            explanation: "It models multiple enterprise business processes while keeping dimensions consistent."
          }
        ]
      },
      {
        id: "dbms-dwh-fact-dimension",
        title: "Fact vs Dimension Tables",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Dimensional Modeling",
        syllabusTags: ["Data Warehousing (5%)"],
        definition:
          "In dimensional modeling, **Fact Tables** store quantitative **numerical measurements (metrics)** of business events alongside Foreign Keys at a clearly defined **grain**, while **Dimension Tables** store descriptive **textual/categorical context** (`who, what, where, when`) used to filter and group those facts.",
        whyItExists:
          "Separating narrow, billion-row numerical event tables from wide, descriptive lookup tables keeps analytical storage compact and lets analysts slice metrics flexibly across any business axis.",
        howItWorks:
          "- **Fact Table Anatomy**: Contains (1) **Composite Foreign Keys** referencing each Dimension (`date_key, store_key, prod_key`), and (2) **Numeric Measures**—**Additive** (summable across all dimensions, e.g., `revenue`), **Semi-Additive** (`account_balance`, summable across stores/customers but NOT time!), or **Non-Additive** (`unit_price`, `margin_pct`).\n\n- **Grain**: The exact level of detail represented by 1 Fact row (e.g., *one line item on one POS receipt*).\n\n- **Dimension Table Anatomy**: Uses a warehouse **Surrogate Key** (`store_key INT`), descriptive attributes (`city, region, manager`), and **Slowly Changing Dimension (SCD)** handling (e.g., **Type 1** overwrite vs **Type 2** add new historical version row with `valid_from/valid_to`).",
        keyDetails: [
          "**Tall & Narrow vs Short & Wide**: Fact tables are **tall & narrow** (billions of rows, mostly integer FKs + numbers); Dimensions are **short & wide** (thousands of rows, rich descriptive text).",
          "**SCD Type 2**: Preserves historical accuracy when a customer moves cities by inserting a new dimension row with a new surrogate key instead of rewriting past facts!"
        ],
        workedExample: {
          title: "Retail `Fact_Sales` + `Dim_Date` / `Dim_Store`",
          scenario:
            "Store `S1` (Pune) sells 3 units of `P10` for `1500` on `2026-11-30`. Next year `S1` is reassigned from West Region to Central Region.",
          expectedOutcome:
            "`Fact_Sales` stores `(date_key=20261130, store_key=101, prod_key=10, qty=3, amount=1500)`. Using **SCD Type 2** on `Dim_Store` inserts `store_key=102 (Central)` for future sales while keeping `101 (West)` accurate for 2026 reports!"
        },
        visual: {
          title: "Fact Table (Metrics & FKs) Surrounded by Dimension Tables (Context)",
          caption: "Fact tables hold billions of numeric measurements; Dimension tables hold descriptive slicing attributes.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "dim1",
                title: "Dim_Date (Short & Wide)",
                subtitle: "PK: date_key",
                items: ["20261130 -> Q4, Nov, Mon", "is_holiday = FALSE"],
                tone: "accent",
              },
              {
                id: "fact",
                title: "Fact_Sales (Tall & Narrow)",
                subtitle: "Grain: 1 Line Item",
                items: ["FK: date_key, store_key, prod_key", "Measures: qty=3, revenue=1500 (Additive)"],
                tone: "success",
              },
              {
                id: "dim2",
                title: "Dim_Store (SCD Type 2)",
                subtitle: "Surrogate PK: store_key",
                items: ["101: S1 | West (2026)", "102: S1 | Central (2027+)"],
                tone: "warn",
              },
            ],
            links: [
              { from: "dim1", to: "fact", label: "1 : N" },
              { from: "dim2", to: "fact", label: "1 : N" },
            ],
          },
          components: [
            { label: "Fact Table (`Fact_Sales`)", desc: "Compact integer surrogate FKs + additive numeric metrics (`qty`, `revenue`)." },
            { label: "Dimension Tables", desc: "Provide `WHERE` filters (`is_holiday`) and `GROUP BY` labels (`region`), tracking history via SCD Type 2." },
          ],
          walkthroughSteps: [
            "Define Fact **Grain** first (e.g., 1 row per invoice line item) so all measures match the same granularity.",
            "Replace natural OLTP IDs with integer **Surrogate Keys** (`store_key`) inside Dimension tables.",
            "Aggregate `SUM(revenue)` in `Fact_Sales` grouped by `Dim_Date.quarter` and `Dim_Store.region`."
          ],
        },
        comparisonTable: {
          title: "Fact Table vs Dimension Table",
          headers: ["Property", "Fact Table", "Dimension Table"],
          rows: [
            ["Primary Content", "Numeric measurements & FKs", "Descriptive text & attributes"],
            ["Row Count & Width", "Billions of rows; narrow (few cols)", "Thousands–millions; wide (many cols)"],
            ["Key Type", "Composite of Dimension FKs", "Single integer Surrogate PK"],
            ["SQL Role", "`SUM()`, `AVG()`, `COUNT()`", "`WHERE`, `GROUP BY`, labels"],
            ["Growth Pattern", "Appends rapidly with every event", "Grows slowly (managed via SCD)"],
          ],
        },
        examples: [
          {
            title: "Fact & Dimension DDL with SCD Type 2 Columns",
            description: "Surrogate keys let one natural `store_id` have multiple historical dimension versions.",
            language: "sql",
            code: `CREATE TABLE dim_store (
  store_key INT PRIMARY KEY,         -- Warehouse Surrogate Key
  store_id VARCHAR(10) NOT NULL,     -- OLTP Natural Key
  region VARCHAR(30) NOT NULL,
  valid_from DATE NOT NULL,
  valid_to DATE                      -- NULL = current active version (SCD Type 2)
);

CREATE TABLE fact_sales (
  date_key INT,
  store_key INT REFERENCES dim_store(store_key),
  qty INT NOT NULL,
  revenue NUMERIC(12,2) NOT NULL,
  PRIMARY KEY (date_key, store_key)
);`,
            output: `Preserves historical region attribution across store reorganizations`
          }
        ],
        complexity: {
          notes: "Using compact 4-byte integer surrogate keys in `Fact_Sales` instead of wide strings shrinks billion-row fact tables dramatically."
        },
        prosCons: {
          advantages: [
            "Clean separation of metrics and context makes ad-hoc self-service BI intuitive"
          ],
          disadvantages: [
            "Mixing two different grains in one Fact table (e.g., daily totals + individual line items) causes double-counting bugs!"
          ],
          useCases: [
            "Every Kimball Star/Snowflake Data Warehouse (`Fact_Orders`, `Fact_Clicks`, `Dim_User`, `Dim_Date`)"
          ]
        },
        examPoints: [
          "**3 Measure Types**: **Additive** (`sales_amount`—sum across all dims), **Semi-Additive** (`inventory_balance`—cannot sum across `Dim_Date`!), **Non-Additive** (`unit_price`, `ratio`).",
          "**SCD Types**: Type 1 = Overwrite (no history); **Type 2 = Add new version row** (full history); Type 3 = Add `prev_value` column."
        ],
        relatedConceptIds: ["dbms-dwh-star-snowflake", "dbms-dwh-oltp-olap", "dbms-dwh-etl-elt"],
        quickRevision: [
          {
            id: "qr-dwh-fact-1",
            type: "Conceptual",
            question: "Why is `account_balance` classified as a **Semi-Additive** measure rather than Fully Additive?",
            answer: "You can sum balances across different customers or branches, **but summing daily balances across Monday + Tuesday + Wednesday is meaningless**!",
            explanation: "Across the Time dimension, snapshots like balances or inventory must use `AVG`, `MIN`, `MAX`, or `LAST_VALUE`."
          },
          {
            id: "qr-dwh-fact-2",
            type: "Scenario",
            question: "Which Slowly Changing Dimension (SCD) strategy preserves exact historical `region` attribution when a store changes regions?",
            answer: "**SCD Type 2** (insert a new row with a fresh surrogate key and `valid_from` / `valid_to` dates).",
            explanation: "Old fact rows continue pointing to the old surrogate key, while new sales point to the updated surrogate key."
          }
        ]
      },
      {
        id: "dbms-dwh-etl-elt",
        title: "ETL vs ELT Pipelines",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Data Integration",
        syllabusTags: ["Data Warehousing (5%)"],
        definition:
          "**ETL (Extract, Transform, Load)** cleans, joins, and reshapes raw source data on an external staging/processing server *before* loading it into the Data Warehouse, whereas **ELT (Extract, Load, Transform)** loads raw data *directly* into a scalable cloud Data Warehouse/Lakehouse first and executes transformations **in-place** using the warehouse's MPP SQL engine.",
        whyItExists:
          "Organizations pull data from dozens of messy OLTP DBs, SaaS APIs, and clickstream logs; choosing ETL vs ELT dictates compute cost, transformation speed, PII compliance, and schema agility.",
        howItWorks:
          "- **ETL Flow**: (1) **Extract** via batch SQL/APIs or CDC -> (2) **Transform** in external Spark/Informatica/Python cluster (deduplicate, mask PII, map surrogate keys) -> (3) **Load** clean Star tables into on-prem warehouse.\n\n- **ELT Flow**: (1) **Extract** raw JSON/CSV/Parquet -> (2) **Load** as-is into cloud warehouse (`Bronze/Raw` layer in Snowflake/BigQuery/Databricks) -> (3) **Transform** using massively parallel SQL (`dbt` models building `Silver` -> `Gold` Star tables).",
        keyDetails: [
          "**Why ELT Dominates Modern Cloud**: Cloud warehouses separate storage and elastic MPP compute, eliminating the bottleneck of external ETL servers and letting analysts re-run new transforms on preserved raw data!",
          "**When ETL Still Wins**: Strict regulatory compliance (**GDPR/HIPAA**) where sensitive PII *must* be scrubbed/tokenized *before* landing inside the analytical warehouse."
        ],
        workedExample: {
          title: "Ingesting Raw Clickstream JSON into `Fact_PageViews`",
          scenario:
            "500 GB/day of raw JSON web events arrive from Kafka/S3 and must populate clean `Fact_PageViews` tables in BigQuery/Snowflake.",
          expectedOutcome:
            "Under **ELT**, raw JSON loads straight into `raw_events` in minutes (`E -> L`), then scheduled `dbt` SQL queries parse JSON, deduplicate bot clicks, and merge into `fact_pageviews` (`-> T`) using elastic cloud compute."
        },
        visual: {
          title: "ETL (Transform Outside) vs ELT (Transform Inside MPP Warehouse)",
          caption: "Swapping Transform and Load leverages cloud warehouse compute and preserves raw data for future re-modeling.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "etl",
                title: "ETL: Extract -> [External Transform Server] -> Load",
                subtitle: "Traditional On-Prem / PII-Scrubbing",
                items: ["1. Extract from OLTP/APIs", "2. Transform in Spark/ETL Server (Clean + Mask PII)", "3. Load only clean Star tables into Warehouse"],
                tone: "warn",
              },
              {
                id: "elt",
                title: "ELT: Extract -> Load Raw -> [In-Warehouse SQL Transform]",
                subtitle: "Modern Cloud Warehouse / Lakehouse (Snowflake, BigQuery, dbt)",
                items: ["1. Extract from OLTP/APIs", "2. Load raw JSON/CSV straight into Bronze layer", "3. Transform in-place via MPP SQL (Bronze -> Silver -> Gold)"],
                tone: "success",
              },
            ],
          },
          components: [
            { label: "ETL Pipeline", desc: "Transforms data *before* loading; protects strict PII boundaries and suits smaller fixed-compute warehouses." },
            { label: "ELT Pipeline", desc: "Loads raw data immediately and uses scalable warehouse SQL (`dbt`) for iterative transformations." },
          ],
          walkthroughSteps: [
            "In **ETL**, data waits on an external staging cluster for cleaning and schema validation before entering the warehouse.",
            "In **ELT**, raw files land in the warehouse (`Load`) immediately—zero transformation bottleneck at ingestion time.",
            "SQL models (`dbt`) then transform raw tables into clean Star Schema tables inside the warehouse itself."
          ],
        },
        comparisonTable: {
          title: "ETL vs ELT Comparison",
          headers: ["Dimension", "ETL", "ELT"],
          rows: [
            ["Order of Steps", "Extract -> Transform -> Load", "Extract -> Load -> Transform"],
            ["Where Transform Runs", "Separate ETL server / Spark cluster", "Inside target Cloud Warehouse (MPP SQL)"],
            ["Raw Data Retention", "Discarded after load (only clean stored)", "Preserved in Raw/Bronze layer for replay"],
            ["PII / Compliance", "Scrubbed *before* entering warehouse", "Requires column masking/RBAC inside warehouse"],
            ["Best Fit", "Legacy on-prem DWH, strict compliance", "Cloud DWH / Lakehouse (Snowflake, BigQuery)"],
          ],
        },
        examples: [
          {
            title: "In-Warehouse ELT Transformation Step (`dbt` / SQL)",
            description: "Transforming loaded `raw_orders` into clean `gold.fact_orders` inside the warehouse.",
            language: "sql",
            code: `-- Transform step running INSIDE the Cloud Warehouse (ELT)
CREATE OR REPLACE TABLE gold.fact_orders AS
SELECT
  order_id,
  CAST(created_at AS DATE) AS order_date,
  COALESCE(discount_amt, 0) AS discount_amt,
  gross_amt - COALESCE(discount_amt, 0) AS net_revenue
FROM bronze.raw_orders
WHERE status <> 'CANCELLED';`,
            output: `Clean Gold table rebuilt directly from preserved Bronze raw data`
          }
        ],
        complexity: {
          notes: "ELT eliminates double network serialization (Source -> ETL Server -> Warehouse) and parallelizes `Transform` across all warehouse worker nodes."
        },
        prosCons: {
          advantages: [
            "ELT accelerates ingestion, keeps raw history for bug-fix replays, and uses standard SQL (`dbt`)"
          ],
          disadvantages: [
            "ELT stores uncleaned/sensitive raw data inside the warehouse, demanding strict RBAC and column-level masking"
          ],
          useCases: [
            "ETL: HIPAA/PCI pre-load masking; ELT: modern cloud analytics, SaaS telemetry, Lakehouse Medallion pipelines"
          ]
        },
        examPoints: [
          "**Key Distinction**: In **ETL**, data is transformed on a *staging/middleware server* before loading; in **ELT**, raw data is loaded *first* and transformed *inside the target Data Warehouse*.",
          "ELT became dominant because modern cloud warehouses offer cheap object storage + elastic MPP compute."
        ],
        relatedConceptIds: ["dbms-dwh-oltp-olap", "dbms-dwh-star-snowflake", "dbms-dwh-fact-dimension"],
        quickRevision: [
          {
            id: "qr-dwh-etl-1",
            type: "Comparison",
            question: "What is the primary architectural difference between **ETL** and **ELT**?",
            answer: "In **ETL**, transformations happen *before* loading on a separate staging engine; in **ELT**, raw data loads *first* and transformations run *inside* the target Data Warehouse.",
            explanation: "Cloud MPP engines made in-warehouse SQL transformation faster and cheaper than maintaining external ETL clusters."
          },
          {
            id: "qr-dwh-etl-2",
            type: "Scenario",
            question: "A hospital must strip patient Aadhaar/SSN numbers *before* analytics data ever enters its cloud warehouse. Should it choose **ETL** or **ELT**?",
            answer: "**ETL** (or an Extract-Mask-Load hybrid), because raw sensitive fields must be transformed/redacted *prior* to loading into the warehouse.",
            explanation: "Loading raw unmasked PII under pure ELT would violate strict pre-warehouse compliance boundaries."
          }
        ]
      }
    ]
  }
];
