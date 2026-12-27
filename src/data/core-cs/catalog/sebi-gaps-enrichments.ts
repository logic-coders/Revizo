import { CoreCSTopic } from "@/types/core-cs";

// SEBI Grade A IT Phase I/II syllabus gap enrichments across DBMS, Computer Networks, and Cyber Security.
// Covers: TRC & DRC, File Organisation & Physical Storage, LAN/Wi-Fi/VLANs, Token Ring (IEEE 802.5),
// Network Interconnection Devices & Gateways, SSDLC & Secure Coding, Network Audits, and Systems Audits.

export const DBMS_SEBI_GAPS_TOPICS: CoreCSTopic[] = [
  {
    id: "dbms-t-tuple-calculus",
    title: "Tuple & Domain Relational Calculus (TRC & DRC)",
    moduleId: "dbms-mod-theory",
    moduleTitle: "Module 3 · Relational Algebra & Normalization",
    summary:
      "Declarative, non-procedural formal query languages specifying WHAT result to retrieve rather than HOW to compute it — foundational to SQL WHERE/EXISTS semantics, safety, and Codd's Relational Completeness.",
    concepts: [
      {
        id: "dbms-gap-trc-drc",
        title: "Tuple Relational Calculus (TRC) & Domain Relational Calculus (DRC)",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Declarative Query Languages",
        phaseAlignment: "Phase I",
        syllabusTags: ["Database Concepts (10%)", "Relational Calculus", "Relational Completeness"],
        definition:
          "**Relational Calculus** is a **non-procedural (declarative)** query language derived from first-order predicate logic. **Tuple Relational Calculus (TRC)** uses tuple variables ranging over entire rows in the form `{t | P(t)}`, whereas **Domain Relational Calculus (DRC)** uses domain variables ranging over individual attribute values in the form `{<x1, x2, ..., xn> | P(x1, x2, ..., xn)}`. Both specify *what* properties the answer must satisfy without dictating an evaluation order.",
        whyItExists:
          "Relational Algebra (RA) forces you to prescribe an exact step-by-step sequence of operators (`σ`, `π`, `⋈`), which is useful for query execution engines but rigid for human authoring and logical specification. TRC and DRC separate **logical intent** from **physical execution**, forming the mathematical basis for **SQL** (especially correlated `EXISTS` / `NOT EXISTS`) and QBE (Query By Example, modeled on DRC). They also define the benchmark for **Relational Completeness**.",
        howItWorks:
          "### 1. TRC Syntax & Atoms\n" +
          "A TRC query is written as **`{t | P(t)}`**, where `t` is the resulting tuple variable and `P(t)` is a **formula** built from **atoms** and logical connectives:\n" +
          "- **Range / Membership Atom**: `t ∈ R` (or `R(t)`), asserting tuple `t` belongs to relation `R`.\n" +
          "- **Comparison Atoms**: `t.A op u.B` or `t.A op c`, where `op ∈ {=, ≠, <, ≤, >, ≥}` and `c` is a constant.\n" +
          "- **Logical Connectives**: `∧` (AND), `∨` (OR), `¬` (NOT), and **implication** `P → Q`, defined strictly as **`¬P ∨ Q`**.\n" +
          "- **Quantifiers**:\n" +
          "  - **Existential (`∃s ∈ S (F)`)**: True if *at least one* tuple `s` in `S` makes `F` true.\n" +
          "  - **Universal (`∀s ∈ S (F)`)**: True if *every* tuple `s` in `S` makes `F` true.\n" +
          "  - **Duality (De Morgan's Law for Quantifiers)**: **`∀s (F) ≡ ¬∃s (¬F)`** and **`∃s (F) ≡ ¬∀s (¬F)`**.\n\n" +
          "### 2. Free vs Bound Variables\n" +
          "- A tuple variable `x` is **bound** if it is introduced by `∃x` or `∀x` within its quantifier's scope.\n" +
          "- A tuple variable `t` is **free** if it is NOT bound by any quantifier.\n" +
          "- **Golden Rule of Valid Queries**: In `{t | P(t)}`, `t` MUST be the **only free variable** in `P(t)`. Leaving extra free variables produces an ill-formed expression; quantifying `t` itself (`∃t`) leaves no free variable to bind the output!\n\n" +
          "### 3. Implication Pairing Rule (`∃` with `∧`, `∀` with `→`)\n" +
          "- Use **`∧`** with `∃`: `∃d (Dept(d) ∧ d.dno = e.dno ∧ d.city = 'Mumbai')` means \"there exists a department that matches `e` AND is in Mumbai\".\n" +
          "- Use **`→`** with `∀`: `∀c (CoreCourse(c) → ∃e (Enroll(e) ∧ e.sid = s.sid ∧ e.cid = c.cid))` means \"for every course `c`, *if* `c` is a core course, *then* `s` enrolled in `c`\".\n" +
          "- **Classic Trap**: Writing `∀c (CoreCourse(c) ∧ Enrolled(s, c))` demands that *every single tuple* in the relation satisfy `CoreCourse(c)` — almost always falsely empty!\n\n" +
          "### 4. Domain Relational Calculus (DRC)\n" +
          "- Form: `{<x1, x2, ..., xk> | P(x1, x2, ..., xk)}` where each `xi` ranges over scalar column values (domains).\n" +
          "- Relation membership uses positional predicates: `Emp(id, name, dno, sal)`.\n" +
          "- Example (names of Dept 10 employees earning > 75,000): `{<n> | ∃i ∃s (Emp(i, n, 10, s) ∧ s > 75000)}`.\n" +
          "- Note that projection in DRC requires explicitly naming only the output variable(s) inside `<...>`, while existentially quantifying unused attributes (or using `_` in QBE-style shorthand).\n\n" +
          "### 5. Safe Expressions & Domain Independence\n" +
          "- An **unsafe** query can return an **infinite** set of tuples depending on the underlying universe of values — e.g., **`{t | ¬(t ∈ Employee)}`** asks for *every possible tuple in the universe* not in `Employee`!\n" +
          "- Formally, let `dom(P)` be the **active domain**: the finite set of all constants explicitly appearing in `P` plus all values occurring in the database relations referenced by `P`.\n" +
          "- A TRC expression `{t | P(t)}` is **safe** if every tuple `t` satisfying `P(t)` has all its attribute values drawn strictly from **`dom(P)`** (guaranteed finite and **domain-independent** — adding unused constants to the universe does not change the result).\n\n" +
          "### 6. Relational Completeness (Codd's Theorem)\n" +
          "A query language is **relationally complete** if it can express every query expressible in basic **Relational Algebra** (`σ, π, ∪, −, ×, ρ`). E. F. Codd proved exact equivalence of expressive power:\n" +
          "**Basic Relational Algebra ≡ Safe TRC ≡ Safe DRC**.\n" +
          "What pure RA / Safe TRC / Safe DRC **cannot** express without extensions:\n" +
          "- **Aggregate functions & grouping** (`SUM`, `AVG`, `COUNT`, `GROUP BY`).\n" +
          "- **Arithmetic computations** creating new derived values.\n" +
          "- **Recursive / transitive closure queries** (e.g., finding all indirect ancestors or all reachable graph nodes across arbitrary hops — SQL needs `WITH RECURSIVE` CTEs).",
        keyDetails: [
          "**TRC vs DRC Variable Granularity**: TRC variables (`t`, `e`, `d`) hold entire tuples; DRC variables (`<n, s>`) hold atomic domain values.",
          "**Only One Free Variable in TRC**: In `{t | P(t)}`, `t` must be the sole free variable; every auxiliary variable (`d`, `c`, `e`) must be bound by `∃` or `∀`.",
          "**Projection Shorthand**: `{t.name | Employee(t) ∧ t.dno = 10}` is standard shorthand for `{<n> | ∃t (Employee(t) ∧ t.name = n ∧ t.dno = 10)}`.",
          "**Implication Rewrite**: `∀x (A(x) → B(x))` rewrites directly into SQL's **double `NOT EXISTS`** pattern: `¬∃x (A(x) ∧ ¬B(x))`.",
          "**Why `¬(t ∈ R)` is Unsafe**: Negation without a positive bounding range (`s ∈ R ∧ ¬(...)`) violates domain independence and produces infinitely many results.",
          "**Equivalence Nuance**: Only **safe** TRC and **safe** DRC match basic Relational Algebra in expressive power; *unsafe* calculus is strictly more troublesome (uncomputable finite output).",
          "**Relational Algebra Operators in TRC**: `R ∪ S` uses `∨`; `R ∩ S` uses `∧`; `R − S` uses `t ∈ R ∧ t ∉ S`; `R ÷ S` (division) uses **`∀s ∈ S`**!"
        ],
        workedExample: {
          title: "Evaluating Universal Quantification (`∀`) & Implication (`→`) by Double Negation",
          scenario:
            "Given `Students(sid, sname)` = `{(1,'Asha'), (2,'Rohan')}`, `Core(cid)` = `{(C1), (C2)}`, and `Enroll(sid, cid)` = `{(1,C1), (1,C2), (2,C1)}`. Evaluate:\n" +
            "`Q = {s.sname | s ∈ Students ∧ ∀c (c ∈ Core → ∃e (e ∈ Enroll ∧ e.sid = s.sid ∧ e.cid = c.cid))}`.\n" +
            "Step 1 (Rewrite `∀c (A → B)` as `¬∃c (A ∧ ¬B)`): Find students for whom **there does NOT exist** a core course `c` that they failed to enroll in.\n" +
            "Step 2 (Test `s = (1, 'Asha')`): For `c = C1`, `(1, C1) ∈ Enroll` (OK). For `c = C2`, `(1, C2) ∈ Enroll` (OK). No counterexample `c` exists → **TRUE**.\n" +
            "Step 3 (Test `s = (2, 'Rohan')`): For `c = C1`, `(2, C1) ∈ Enroll` (OK). For `c = C2`, no `(2, C2)` in `Enroll` → counterexample `c = C2` exists → **FALSE**.\n" +
            "Step 4 (Edge Case — Empty `Core`): If `Core = ∅`, then `c ∈ Core` is FALSE, so `(FALSE → anything)` is **vacuously TRUE** — every student would be returned unless guarded by `∃c (c ∈ Core)`!",
          expectedOutcome:
            "Output relation contains only `{('Asha')}`. Because `∀` translates directly to `NOT EXISTS (... AND NOT EXISTS (...))`, SQL evaluates the exact same counterexample search."
        },
        visual: {
          title: "TRC Universal Quantifier (∀ + →) Evaluated via Counterexample Elimination",
          caption: "Finding students enrolled in ALL core courses transforms directly into eliminating any student with a missing core course.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Base Relations: Students, Core & Enroll",
            beforeHeaders: ["Student (sid, sname)", "Core Course (cid)", "In Enroll?", "Implication (Core → Enrolled)"],
            beforeRows: [
              ["(1, Asha)", "C1", "Yes (1, C1)", "T → T = TRUE"],
              ["(1, Asha)", "C2", "Yes (1, C2)", "T → T = TRUE"],
              ["(2, Rohan)", "C1", "Yes (2, C1)", "T → T = TRUE"],
              ["(2, Rohan)", "C2", "No (missing)", "T → F = FALSE (Counterexample!)"]
            ],
            afterTitle: "Result of {s.sname | s ∈ Students ∧ ∀c (c ∈ Core → Enrolled(s, c))}",
            afterTables: [
              {
                name: "Final Output (Counterexample Check Passed)",
                headers: ["sname", "Counterexample Exists?", "Included?"],
                rows: [
                  ["Asha", "No (¬∃c fails = TRUE)", "YES"],
                  ["Rohan", "Yes (c = C2 missing)", "NO"]
                ]
              }
            ]
          },
          components: [
            { label: "Range Atom (s ∈ Students)", desc: "Bounds the free tuple variable `s` so the query remains safe and domain-independent." },
            { label: "Implication (Core → Enrolled)", desc: "Guarantees only courses inside `Core` are required; non-core courses evaluate `F → _ = TRUE`." },
            { label: "Counterexample Row", desc: "A single row with `T → F = FALSE` immediately disqualifies Rohan under universal quantification `∀c`." },
            { label: "Double Negation Bridge", desc: "`∀c (Core(c) → Enrolled(s, c))` is logically identical to `¬∃c (Core(c) ∧ ¬Enrolled(s, c))`, which SQL implements with nested `NOT EXISTS`." }
          ],
          walkthroughSteps: [
            "Bind candidate tuple `s` sequentially from the finite relation `Students`.",
            "For each candidate `s`, scan every course `c` in `Core` to check whether a matching `(s.sid, c.cid)` row exists in `Enroll`.",
            "For `Asha`, both `C1` and `C2` succeed — zero counterexamples exist, so `Asha` is emitted.",
            "For `Rohan`, `C2` yields `T → F = FALSE`, proving `∃c (c ∈ Core ∧ ¬Enrolled(Rohan, c))` is true and rejecting `Rohan`."
          ]
        },
        extraVisuals: [
          {
            title: "Relational Completeness Equivalence & SQL Compilation Path",
            caption: "SQL expresses declarative intent (like TRC/DRC); the optimizer compiles it into a procedural Relational Algebra execution plan.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "trc",
                  title: "Safe TRC",
                  subtitle: "Tuple-Variable Logic",
                  items: ["{t | P(t)}", "Free var = output", "Basis of SQL WHERE/EXISTS"],
                  tone: "accent"
                },
                {
                  id: "drc",
                  title: "Safe DRC",
                  subtitle: "Domain-Variable Logic",
                  items: ["{<x1..xk> | P(...)}", "Scalar value vars", "Basis of QBE"],
                  tone: "neutral"
                },
                {
                  id: "sql",
                  title: "SQL Query",
                  subtitle: "Declarative + Extensions",
                  items: ["SELECT / FROM / WHERE", "+ Aggregates & GROUP BY", "+ WITH RECURSIVE"],
                  tone: "success"
                },
                {
                  id: "ra",
                  title: "Relational Algebra",
                  subtitle: "Procedural Plan",
                  items: ["σ, π, ⋈, ∪, −, ×", "Exact core = Safe TRC/DRC", "Executed by Engine"],
                  tone: "warn"
                }
              ],
              links: [
                { from: "trc", to: "drc", label: "≡ (Codd)", bidirectional: true },
                { from: "trc", to: "sql", label: "Inspires" },
                { from: "sql", to: "ra", label: "Query Optimizer" }
              ]
            },
            components: [
              { label: "Safe TRC ≡ Safe DRC", desc: "Identical expressive power — every safe TRC formula can be systematically rewritten into a safe DRC formula and vice versa." },
              { label: "SQL Extensions", desc: "Practical SQL exceeds basic Codd completeness by adding bags (duplicates), NULLs, aggregates, ordering, and recursion." },
              { label: "RA Execution Tree", desc: "The DBMS translates declarative queries into procedural algebraic operators to push selections and pick physical joins." }
            ],
            walkthroughSteps: [
              "Author writes a declarative query specifying properties (TRC/DRC intuition, SQL syntax).",
              "SQL parser and rewriter eliminate subqueries/negations into logical algebraic equivalents.",
              "Cost-based optimizer picks join order and physical access paths (index scan, hash join) over the procedural RA plan."
            ]
          }
        ],
        comparisonTable: {
          title: "Relational Algebra vs TRC vs DRC vs SQL",
          headers: ["Dimension", "Relational Algebra (RA)", "Tuple Relational Calculus (TRC)", "Domain Relational Calculus (DRC)", "SQL (Standard)"],
          rows: [
            ["Paradigm", "Procedural (HOW to get data)", "Declarative / Non-procedural (WHAT)", "Declarative / Non-procedural (WHAT)", "Declarative (+ procedural extensions)"],
            ["Variable Type", "Relation names/expressions", "Tuple variables (`t`, `e`, `d`)", "Domain (column value) variables (`<x, y>`)", "Table aliases & column references"],
            ["Theoretical Basis", "Set theory & algebraic operators", "First-order predicate logic (rows)", "First-order predicate logic (attributes)", "TRC + bag/multiset algebra"],
            ["Duplicate Semantics", "Sets (no duplicates)", "Sets (no duplicates)", "Sets (no duplicates)", "Bags/multisets by default (`DISTINCT` for sets)"],
            ["Quantifiers", "Simulated via `⋈`, `−`, `÷`", "Explicit `∃` and `∀`", "Explicit `∃` and `∀`", "`EXISTS`, `NOT EXISTS`, `ALL`, `ANY`"],
            ["Safety Concern", "Always safe (finite ops)", "Must restrict to active domain `dom(P)`", "Must restrict to active domain `dom(P)`", "Safe by requiring explicit `FROM` tables"],
            ["Expressive Power", "Baseline (Relationally Complete)", "Safe TRC ≡ Basic RA", "Safe DRC ≡ Basic RA", "Strictly exceeds basic RA (aggregates, recursion)"]
          ]
        },
        examples: [
          {
            title: "Worked TRC-to-SQL Translations #1 & #2 (Filter + Existential Join)",
            description:
              "Translating (1) a single-table TRC filter/projection and (2) an existential (`∃`) cross-table join into SQL.",
            language: "sql",
            code: `-- Schema: Employee(emp_id, emp_name, dept_id, salary)
--         Department(dept_id, dept_name, city)

-- TRC Query 1 (Simple Filter & Projection):
-- {e.emp_name, e.salary | e ∈ Employee ∧ e.dept_id = 10 ∧ e.salary > 75000}
SELECT e.emp_name, e.salary
FROM Employee e
WHERE e.dept_id = 10
  AND e.salary > 75000;

-- TRC Query 2 (Existential Join — employees in any 'Mumbai' department):
-- {e.emp_name | e ∈ Employee ∧ ∃d (d ∈ Department ∧ d.dept_id = e.dept_id ∧ d.city = 'Mumbai')}
SELECT e.emp_name
FROM Employee e
WHERE EXISTS (
    SELECT 1
    FROM Department d
    WHERE d.dept_id = e.dept_id
      AND d.city = 'Mumbai'
);`,
            output: `-- Query 1 Result:
emp_name | salary
---------+-------
Asha     | 92000
Vikram   | 81000

-- Query 2 Result:
emp_name
--------
Asha
Meera
Vikram`
          },
          {
            title: "Worked TRC-to-SQL Translation #3 (Universal Quantification / Division)",
            description:
              "Translating `∀c (Core(c) → Enrolled(s, c))` via double negation `¬∃c (Core(c) ∧ ¬Enrolled(s, c))` into SQL nested `NOT EXISTS`.",
            language: "sql",
            code: `-- Schema: Students(sid, sname), Core(cid), Enroll(sid, cid)
-- TRC Query 3 (Students enrolled in ALL core courses):
-- {s.sname | s ∈ Students ∧ ∀c (c ∈ Core → ∃e (e ∈ Enroll ∧ e.sid = s.sid ∧ e.cid = c.cid))}
-- Equivalent via De Morgan:
-- {s.sname | s ∈ Students ∧ ¬∃c (c ∈ Core ∧ ¬∃e (e ∈ Enroll ∧ e.sid = s.sid ∧ e.cid = c.cid))}

SELECT s.sname
FROM Students s
WHERE NOT EXISTS (
    SELECT 1
    FROM Core c
    WHERE NOT EXISTS (
        SELECT 1
        FROM Enroll e
        WHERE e.sid = s.sid
          AND e.cid = c.cid
    )
);`,
            output: `-- Result (assuming Asha has C1 & C2; Rohan has only C1):
sname
-----
Asha`
          }
        ],
        prosCons: {
          advantages: [
            "Cleanly separates **what** data is wanted from **how** the DBMS retrieves it, freeing optimizers to choose faster plans.",
            "Universal quantification (`∀`) expresses relational division and \"for-all\" business rules far more compactly than raw algebra.",
            "Direct logical foundation for verifying SQL query equivalence and preventing subtle negation bugs."
          ],
          disadvantages: [
            "Unrestricted calculus permits **unsafe**, infinite, domain-dependent queries unless syntactic safety checks are enforced.",
            "Pure TRC/DRC lacks native aggregates, arithmetic expressions, NULL three-valued logic, and transitive closure.",
            "Nested negation (`∀` rewritten as double `¬∃`) is notoriously error-prone for beginners to write and debug."
          ],
          useCases: [
            "Formal specification and proofs of relational completeness (Codd's Theorem).",
            "Translating complex \"all / none / only\" English requirements directly into SQL `EXISTS` / `NOT EXISTS` queries.",
            "Query-by-Example (QBE) visual interfaces modeled directly on Domain Relational Calculus."
          ]
        },
        examPoints: [
          "**TRC vs DRC**: TRC uses tuple variables (`{t | P(t)}`); DRC uses attribute/domain variables (`{<a, b> | P(a, b)}`).",
          "**Codd's Equivalence**: Basic RA ≡ Safe TRC ≡ Safe DRC. *Remember the word **safe*** — unsafe calculus is NOT equivalent to RA!",
          "**Classic Unsafe Query**: `{t | ¬(t ∈ R)}` is unsafe because infinitely many tuples outside `R` satisfy it.",
          "**Quantifier Rule**: `∃` pairs with `∧`; `∀` pairs with `→` (`P → Q ≡ ¬P ∨ Q`). Pairing `∀` with `∧` is almost always a bug.",
          "**Division Translation**: Relational division `R ÷ S` corresponds to `∀s ∈ S (...)` in TRC and double `NOT EXISTS` in SQL.",
          "**Cannot Express in Pure RA/TRC/DRC**: Transitive closure (recursive hierarchy), `GROUP BY`/aggregates, and ordering."
        ],
        quickRevision: [
          {
            id: "dbms-gap-trc-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Safety & Domain Independence",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following Tuple Relational Calculus (TRC) expressions is considered UNSAFE?",
            options: [
              "{t | t ∈ Employee ∧ t.salary > 50000}",
              "{t | t ∈ Employee ∧ ∃d (d ∈ Dept ∧ d.dno = t.dno ∧ d.city = 'Pune')}",
              "{t | ¬(t ∈ Employee)}",
              "{t | t ∈ Manager ∨ t ∈ Director}"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Safe: `t` is bounded directly by the finite relation `Employee`, so all values stay within the active domain.",
              "Safe: `t` is constrained to `Employee` and `d` is bounded by `Dept`, yielding a finite, domain-independent result.",
              "Correct (Unsafe): Negating membership without a positive bounding relation allows infinitely many tuples outside `Employee` from the universe to satisfy the formula.",
              "Safe: Both disjuncts positively constrain `t` to finite relations (`Manager` or `Director`), assuming union-compatible schemas."
            ],
            answer: "{t | ¬(t ∈ Employee)}",
            explanation:
              "A safe TRC expression guarantees that every attribute value in the output belongs to the finite active domain `dom(P)`. Bare negation `{t | ¬(t ∈ Employee)}` yields an infinite complement set."
          },
          {
            id: "dbms-gap-trc-q2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Universal Quantification & SQL",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider `Q = {s.name | s ∈ Student ∧ ∀c (c ∈ Course → ∃e (e ∈ Enroll ∧ e.sid = s.sid ∧ e.cid = c.cid))}`. What happens if the `Course` table is completely empty (`Course = ∅`)?",
            options: [
              "Returns an empty set because no enrollment rows exist.",
              "Raises a safety violation error because `c` is unbounded.",
              "Returns the names of ALL students due to vacuous truth of the implication.",
              "Returns NULL for every student name."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: That would happen only if an explicit guard `∃c (c ∈ Course)` were added; `∀c (FALSE → ...)` does not return empty.",
              "Incorrect: `c` is properly bound by `∀c`, and `s` is positively bounded by `Student`, so the expression remains safe.",
              "Correct: For every `c`, `c ∈ Course` is FALSE, so `FALSE → anything` evaluates to TRUE (vacuous truth). Equivalently, there is NO counterexample course that a student missed, so all students pass.",
              "Incorrect: Pure TRC uses two-valued Boolean logic over sets, not SQL NULL rows."
            ],
            answer: "Returns the names of ALL students due to vacuous truth of the implication.",
            explanation:
              "Under `∀c (A → B) ≡ ¬∃c (A ∧ ¬B)`, when `Course` is empty, no tuple `c` can satisfy `A`, making `¬∃c(...)` true for every student `s` — the exact same behavior as SQL double `NOT EXISTS`."
          },
          {
            id: "dbms-gap-trc-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Implication Trap & Free Variables",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student writes `{t.name | t ∈ Employee ∧ ∀d (d ∈ Dept ∧ d.dno = t.dno ∧ d.city = 'Delhi')}` to find employees working in all Delhi departments. What are the flaws in this TRC query?",
            options: [
              "`d` is left as a free variable, making the query syntactically invalid.",
              "Replacing `→` with `∧` under `∀d` incorrectly demands that every tuple in `Dept` has `d.city = 'Delhi'` and matches `t.dno`.",
              "TRC forbids using comparison `=` inside a universal quantifier.",
              "There is no flaw; `∀` and `∧` are logically equivalent to `∀` and `→`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `d` is bound by `∀d`; only `t` is free (which matches the target list `t.name`).",
              "Correct: With `∧`, if `Dept` has even one non-Delhi department or two distinct `dno` values, `d ∈ Dept ∧ d.dno = t.dno ∧ d.city = 'Delhi'` becomes FALSE for that tuple, causing the whole `∀d` formula to fail.",
              "Incorrect: Equality comparisons between tuple attributes and constants are standard atoms inside any quantifier.",
              "Incorrect: `∀x (A ∧ B)` demands both `A` and `B` hold for every tuple in the relation, whereas `∀x (A → B)` restricts `B` only to tuples satisfying `A`."
            ],
            answer: "Replacing `→` with `∧` under `∀d` incorrectly demands that every tuple in `Dept` has `d.city = 'Delhi'` and matches `t.dno`.",
            explanation:
              "Universal quantification requires implication (`→`) to restrict the assertion to qualifying rows: `∀d ((d ∈ Dept ∧ d.city = 'Delhi') → ...)` (and note if Employee-Dept is many-to-many, a separate junction table `WorksIn(eid, dno)` is needed inside `∃w`)."
          },
          {
            id: "dbms-gap-trc-q4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Relational Completeness",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Basic Relational Algebra, Safe Tuple Relational Calculus, and Safe Domain Relational Calculus all have equivalent expressive power.\nReason (R): Standard Relational Algebra and Safe TRC can both directly compute the transitive closure of an arbitrary parent-child hierarchy table.",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Reason (R) is false — neither basic RA nor pure safe TRC/DRC can compute arbitrary-depth transitive closure.",
              "Incorrect: Reason (R) is factually false; recursion requires extensions like `WITH RECURSIVE` or Datalog.",
              "Correct: (A) is Codd's Theorem (true), while (R) is false because first-order predicate logic / basic RA has bounded quantifier depth and cannot express unbounded recursion (transitive closure).",
              "Incorrect: (A) is true and (R) is false, the exact opposite."
            ],
            answer: "(A) is true, but (R) is false.",
            explanation:
              "Codd proved Basic RA ≡ Safe TRC ≡ Safe DRC (defining relational completeness). However, none of the three pure formalisms can compute arbitrary-length recursive paths/transitive closure or aggregate functions."
          },
          {
            id: "dbms-gap-trc-q5",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "TRC vs DRC",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately distinguishes Domain Relational Calculus (DRC) from Tuple Relational Calculus (TRC)?",
            options: [
              "DRC is procedural, while TRC is non-procedural.",
              "DRC variables range over individual column domain values (`<x1, x2, ...>`), whereas TRC variables range over entire tuples.",
              "DRC supports SQL-style aggregates natively, while TRC does not.",
              "DRC is strictly more expressive than safe TRC under Codd's Theorem."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Both DRC and TRC are declarative (non-procedural) languages based on predicate logic.",
              "Correct: That is the defining distinction — TRC binds tuple variables (`t.salary`), while DRC binds scalar domain variables (`<n, s>` inside `Emp(_, n, _, s)`).",
              "Incorrect: Pure DRC and pure TRC both lack aggregate operators and grouping.",
              "Incorrect: Safe DRC and safe TRC have *identical* expressive power."
            ],
            answer: "DRC variables range over individual column domain values (`<x1, x2, ...>`), whereas TRC variables range over entire tuples.",
            explanation:
              "TRC inspired tuple-oriented SQL syntax (`FROM Employee e`), while DRC inspired attribute-grid Query-By-Example (QBE) interfaces."
          }
        ]
      }
    ]
  },
  {
    id: "dbms-t-file-organisation",
    title: "File Organisation & Physical Storage",
    moduleId: "dbms-mod-sql-adv",
    moduleTitle: "Module 6 · Advanced SQL & Optimization",
    summary:
      "How relational tables actually live inside disk blocks: Heap, Sequential, Hashing (Static & Extendible), and Clustered layouts; Fixed vs Variable-length records; Slotted Pages; Blocking Factor (`Bfr`) and disk I/O cost numericals.",
    concepts: [
      {
        id: "dbms-gap-file-org",
        title: "File Organisation, Slotted Pages & Disk Block I/O",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Physical Database Design",
        phaseAlignment: "Phase I",
        syllabusTags: ["Database Concepts (10%)", "File Organisation", "Storage & Indexing"],
        definition:
          "**File Organisation** defines the physical arrangement of a table's records across fixed-size disk **blocks (pages)** so the DBMS can balance read lookup latency, range-scan efficiency, insertion/deletion overhead, and storage utilization. Core schemes include **Heap (Unordered)**, **Sorted (Sequential)**, **Hashed (Static & Extendible)**, and **Clustered (Multitable)** files, storing either **fixed-length** or **variable-length** records (commonly packed inside **slotted pages**).",
        whyItExists:
          "Disk/SSD I/O is orders of magnitude slower than CPU registers or RAM; a query's wall-clock cost is dominated by the number of **block transfers** (`b`), not tuple comparisons in memory. Choosing the wrong file layout turns an O(1) or O(log b) lookup into a full table scan, while ignoring record layout causes wasted slack bytes or broken Row Identifiers (RIDs) whenever variable-length records expand.",
        howItWorks:
          "### 1. Core File Organisations\n" +
          "- **Heap (Unordered)**: New records append to the last block with space (tracked via a free-space map). Fast inserts `O(1)` block write; equality/range search requires linear scan (avg `b/2` blocks if found, worst `b`).\n" +
          "- **Sorted (Sequential)**: Records kept physically ordered on a **search/ordering key**. Binary search takes **`ceil(log2(b))`** block I/Os on the ordering key, and range queries read contiguous blocks efficiently. **Downside**: Inserts/deletes require shifting records or maintaining **overflow blocks** (periodic file reorganization).\n" +
          "- **Static Hashing**: Applies hash function `h(K) mod M` to map key `K` directly to one of `M` fixed buckets (`O(1)` equality lookup!). **Downside**: Cannot handle range queries (`BETWEEN`, `<`) and degrades into long overflow chains as the file grows.\n" +
          "- **Extendible Hashing (Dynamic)**: Eliminates full-table rehashing via an in-memory **bucket directory** of size **`2^d`** (where **`d` = global depth** = top `d` hash bits used). Each bucket stores a **local depth `d' ≤ d`**.\n" +
          "  - If a bucket overflows and **`d' < d`**: **split the bucket only**, increment `d'` on the two new buckets, and redirect directory pointers (no directory doubling!).\n" +
          "  - If a bucket overflows and **`d' = d`**: **double the directory** (`d ← d + 1`, doubling `2^d` pointers), split the overflowing bucket, and increment its `d'`.\n" +
          "- **Clustered / Multitable**: Physically interleaves related records from multiple tables sharing a **cluster key** (e.g., `Department` row immediately followed by its `Employee` rows) inside the same disk block. Eliminates expensive cross-block joins on the cluster key, at the cost of slower full scans of a single table.\n\n" +
          "### 2. Spanned vs Unspanned & Blocking Factor (`Bfr`)\n" +
          "Let `B` = usable block size (bytes, after subtracting block header `H`), `R` = fixed record size (bytes), `r` = total records, `P` = block pointer size (for spanned records).\n" +
          "- **Unspanned Organisation** (record CANNOT cross a block boundary — standard in most RDBMS):\n" +
          "  - **`Bfr = floor(B / R)`** records per block\n" +
          "  - **Unused slack per block** = **`B − (Bfr × R)`** bytes (internal fragmentation)\n" +
          "  - **Total blocks `b = ceil(r / Bfr)`**\n" +
          "- **Spanned Organisation** (record MAY split across two blocks with a continuation pointer):\n" +
          "  - Effective blocks `≈ ceil((r × R) / (B − P))` (saves wasted slack when `R` is large relative to `B`, e.g., `R = 2500 B` in a `4096 B` block, at the cost of extra block reads for split records).\n\n" +
          "### 3. Fixed-Length vs Variable-Length Records & Slotted Pages\n" +
          "- **Fixed-Length Records**: Byte offset of record `i` is simply `i × R`. Deletions use a **free list** header pointer to avoid shifting.\n" +
          "- **Variable-Length Records**: Caused by `VARCHAR`, `BLOB`, or repeating fields. Stored with a **fixed header** containing `(offset, length)` pairs for each variable field plus a **null bitmap**.\n" +
          "- **Slotted Page Structure** (gold standard used by PostgreSQL, InnoDB, SQLite):\n" +
          "  - **Page Header** (top): slot count, pointer to end of free space.\n" +
          "  - **Slot Array** (grows **downward**): each slot stores `(record_offset, record_length)` (or empty marker).\n" +
          "  - **Free Space Gap** (middle): contiguous unallocated space.\n" +
          "  - **Record Data Area** (grows **upward** from the page bottom).\n" +
          "  - **Key Benefit**: External index pointers store **`RID = (page_id, slot_no)`** — NOT raw byte offset! When a record is deleted or resized, the DBMS compacts the data area and updates only the slot's internal offset, keeping every index entry valid without touching B+-trees!\n\n" +
          "### 4. Disk Block I/O Cost Formulas (Unindexed Primary File)\n" +
          "- **Heap Linear Search**: avg `b / 2` (record present), worst `b` (record absent or last block).\n" +
          "- **Sorted Binary Search** (on sort key): **`ceil(log2(b))`** block I/Os worst case.\n" +
          "- **Static Hash Equality** (no overflow): **`1`** bucket block I/O (plus overflow chain length `k` if full).\n" +
          "- **Extendible Hash Equality**: **`1`** block I/O if directory fits in RAM, **`2`** block I/Os if directory is on disk.\n" +
          "- **Heap Insertion**: **`2`** I/Os (read last block + write modified block; ignoring free-space map miss).",
        keyDetails: [
          "**`Bfr = floor(B / R)`** applies ONLY to **unspanned** records; always subtract block header size from raw disk block size first when specified.",
          "**Internal Fragmentation Bound**: With unspanned records, wasted space per block is strictly `< R` bytes (zero if `R` divides `B` evenly).",
          "**Slotted Page RID Stability**: Indexes point to `(page_id, slot_no)`, NOT raw byte offsets, so intra-page compaction never forces index rebuilds.",
          "**Extendible Hashing Trigger**: Directory doubles ONLY when **`local_depth (d') == global_depth (d)`** on a full bucket; if `d' < d`, only the bucket splits.",
          "**Binary Search Needs Ordering Key**: Searching a sorted file on a *non-ordering* attribute still requires a full `b`-block linear scan!",
          "**Static Hashing vs Range Queries**: Hashing destroys key order, making `WHERE age BETWEEN 20 AND 30` require a full scan across all buckets.",
          "**Clustered Storage Trade-Off**: Co-locating `Dept` and `Emp` tuples speeds up their join dramatically, but increases blocks scanned when reading `Dept` alone."
        ],
        workedExample: {
          title: "Blocking Factor, Fragmentation & Search I/O Comparison",
          scenario:
            "Given raw block size `B = 4,096` bytes (assume header already included in `B`), fixed record size `R = 200` bytes, and `r = 50,000` records:\n" +
            "1. Unspanned `Bfr = floor(4096 / 200) = floor(20.48) = 20` records/block.\n" +
            "2. Wasted bytes/block = `4096 − (20 × 200) = 96` bytes/block (`96 / 4096 = 2.34%`).\n" +
            "3. Total blocks `b = ceil(50,000 / 20) = 2,500` blocks (`10,240,000` bytes ≈ 9.77 MiB).\n" +
            "4. Spanned check (idealized, ignoring tiny block pointer): `ceil((50,000 × 200) / 4096) = ceil(2441.41) = 2,442` blocks — saves **58 blocks**.\n" +
            "5. Equality lookup I/O (record exists): Unordered Heap avg = `2,500 / 2 = 1,250` I/Os (worst `2,500`); Sorted Sequential binary search = `ceil(log2(2500)) = 12` I/Os (`2^11 = 2048 < 2500 ≤ 4096 = 2^12`).",
          expectedOutcome:
            "Sorted sequential layout reduces worst-case lookup from 2,500 I/Os down to 12 block I/Os (over 200× faster) on the ordering key, while unspanned storage sacrifices 96 bytes/block (58 extra blocks total) to avoid splitting records across disk blocks."
        },
        visual: {
          title: "Slotted Page Layout (Variable-Length Records)",
          caption: "The slot directory grows downward from the header while variable-length records grow upward from the end of the page, keeping RID = (page_id, slot_no) invariant during compaction.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0..15", value: "Page Header", address: "cnt=3, free→", highlight: "accent" },
              { index: "16..23", value: "Slot 0", address: "(off:3896,len:200)", highlight: "success" },
              { index: "24..31", value: "Slot 1", address: "(off:3776,len:120)", highlight: "success" },
              { index: "32..39", value: "Slot 2", address: "(off:3696,len:80)", highlight: "success" },
              { index: "40..3695", value: "FREE SPACE", address: "3656 B contiguous", highlight: "dim" },
              { index: "3696..3775", value: "Rec 2 (80B)", address: "VARCHAR short", highlight: "warn" },
              { index: "3776..3895", value: "Rec 1 (120B)", address: "VARCHAR med", highlight: "warn" },
              { index: "3896..4095", value: "Rec 0 (200B)", address: "VARCHAR long", highlight: "warn" }
            ],
            pointers: [
              { label: "Slots grow ↓", cellIndex: 3, color: "success" },
              { label: "Records grow ↑", cellIndex: 5, color: "warn" }
            ],
            bracket: { from: 4, to: 4, label: "Compacted Gap (New slots & records meet here)" }
          },
          components: [
            { label: "Page Header", desc: "Tracks slot count, LSN (for crash recovery), and boundaries of the free space gap." },
            { label: "Slot Directory", desc: "Fixed-size array of `(offset, length)` pairs; index entries reference `(page_id, slot_no)` rather than byte offsets." },
            { label: "Free Space Gap", desc: "Unallocated middle region; deleting a record creates a hole reclaimed only when the page is compacted." },
            { label: "Record Area", desc: "Stores variable-length tuples packed from the bottom upward, each with its own field-offset array and null bitmap." }
          ],
          walkthroughSteps: [
            "Insert Record 0 (200B): place bytes at `3896..4095` and write `(3896, 200)` in Slot 0.",
            "Insert Record 1 (120B) & Record 2 (80B): pack downward into `3776..3895` and `3696..3775`, adding Slots 1 and 2.",
            "Delete Record 1: mark Slot 1 tombstoned/free without shifting Slots 0 or 2 — external index pointers stay valid.",
            "Compact page later: slide Record 2 up next to Record 0, merge free space into the middle gap, and update ONLY Slot 2's offset."
          ]
        },
        extraVisuals: [
          {
            title: "Extendible Hashing: Bucket Split & Directory Doubling",
            caption: "Comparing a local split (`d' < d`) versus a directory doubling (`d' = d`) for bucket capacity = 2.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Step 1: Initial State (Global d = 1)",
                  statusNote: "Directory has 2^1 = 2 entries; both buckets have local depth d' = 1.",
                  cells: [
                    { label: "Dir[0] → B0 (d'=1): [001, 010]", highlight: "accent" },
                    { label: "Dir[1] → B1 (d'=1): [100]", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 2: Insert 011 into Full B0 (d' == d)",
                  statusNote: "B0 overflows with d' = d = 1 → DOUBLE directory (d = 2, 4 entries) & split B0 into B0a/B0b (d'=2).",
                  cells: [
                    { label: "Dir[00] → B0a (d'=2): [001]", highlight: "warn" },
                    { label: "Dir[01] → B0b (d'=2): [010, 011]", highlight: "warn" },
                    { label: "Dir[10] → B1 (d'=1): [100]", highlight: "success" },
                    { label: "Dir[11] → B1 (d'=1): [100] (shared!)", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 3: Insert 101 & 110 into B1 (d' < d)",
                  statusNote: "B1 overflows with d' = 1 < d = 2 → SPLIT B1 ONLY! Directory size stays 4 (NO doubling).",
                  cells: [
                    { label: "Dir[00] → B0a (d'=2): [001]", highlight: "dim" },
                    { label: "Dir[01] → B0b (d'=2): [010, 011]", highlight: "dim" },
                    { label: "Dir[10] → B1a (d'=2): [100, 110]", highlight: "accent" },
                    { label: "Dir[11] → B1b (d'=2): [101]", highlight: "accent" }
                  ]
                }
              ]
            },
            components: [
              { label: "Global Depth (d)", desc: "Number of leading hash bits used to index the directory (`2^d` pointers)." },
              { label: "Local Depth (d')", desc: "Number of bits shared by all keys inside that specific bucket (`2^(d - d')` pointers reference it)." },
              { label: "Shared Pointer", desc: "In Step 2, both `Dir[10]` and `Dir[11]` still point to `B1` until `B1` itself overflows." }
            ],
            walkthroughSteps: [
              "Inspect the overflowing bucket's local depth `d'` against global depth `d`.",
              "If `d' == d`, double the directory first (`d ← d + 1`), then split only the overflowing bucket.",
              "If `d' < d`, skip doubling and simply allocate one sibling bucket sharing the next hash bit."
            ]
          }
        ],
        comparisonTable: {
          title: "File Organisation Trade-Off Matrix",
          headers: ["Organisation", "Equality Search (Key)", "Range Query (Key)", "Insert Cost", "Delete Cost", "Space Overhead", "Best Use Case"],
          rows: [
            ["Heap (Unordered)", "O(b) scan (avg b/2)", "O(b) full scan", "O(1) append", "O(b) find + mark", "Minimal (free map)", "Small tables, bulk ingest, log staging"],
            ["Sorted (Sequential)", "O(log2 b) binary", "O(log2 b + matches)", "High (shift / overflow)", "Medium (free list/reorg)", "Overflow blocks", "Batch reports, ordered archival scans"],
            ["Static Hashing", "O(1) (1 I/O if no chain)", "O(b) full scan!", "O(1) (degrades on full)", "O(1)", "Pre-allocated empty slots", "Stable-size exact-match lookups"],
            ["Extendible Hashing", "O(1) (1–2 I/Os)", "O(b) full scan!", "O(1) amortized (rare double)", "O(1) (optional merge)", "Directory `2^d` pointers", "Dynamic-growth exact-key tables"],
            ["Clustered (Multitable)", "Fast on cluster key", "Good on cluster key", "Medium (page splits)", "Medium", "Moderate padding", "Frequently joined parent-child pairs"]
          ]
        },
        examples: [
          {
            title: "Blocking Factor, Fragmentation & Block I/O Calculator (Python)",
            description:
              "Computes unspanned vs spanned block counts, internal fragmentation, and compares unordered linear scan against sorted binary search.",
            language: "python",
            code: `import math

def analyze_file(block_bytes, header_bytes, rec_bytes, num_records):
    usable = block_bytes - header_bytes
    bfr_unspanned = usable // rec_bytes
    slack_per_block = usable - (bfr_unspanned * rec_bytes)
    blocks_unspanned = math.ceil(num_records / bfr_unspanned)
    blocks_spanned_est = math.ceil((num_records * rec_bytes) / usable)
    avg_heap_io = blocks_unspanned / 2
    bin_search_io = math.ceil(math.log2(blocks_unspanned))
    print(f"Usable block: {usable} B | Unspanned Bfr: {bfr_unspanned} recs/blk")
    print(f"Slack/block: {slack_per_block} B ({slack_per_block/block_bytes:.2%})")
    print(f"Blocks (unspanned): {blocks_unspanned} | Spanned (est): {blocks_spanned_est}")
    print(f"Avg Heap Scan I/O: {avg_heap_io:.0f} | Binary Search I/O: {bin_search_io}")

analyze_file(block_bytes=4096, header_bytes=0, rec_bytes=200, num_records=50_000)`,
            output: `Usable block: 4096 B | Unspanned Bfr: 20 recs/blk
Slack/block: 96 B (2.34%)
Blocks (unspanned): 2500 | Spanned (est): 2442
Avg Heap Scan I/O: 1250 | Binary Search I/O: 12`
          },
          {
            title: "Inspecting Physical Heap vs Clustered Storage Layout (PostgreSQL SQL)",
            description:
              "Demonstrates inspecting page count, hidden tuple IDs (`ctid = (page_id, slot_no)`), and physically reorganizing a heap table via `CLUSTER`.",
            language: "sql",
            code: `-- PostgreSQL stores tables as Heap files with Slotted Pages (default 8 KiB)
SELECT ctid, emp_id, dept_id
FROM employees
LIMIT 4;

-- Create an index and physically cluster (sort) heap rows by dept_id
CREATE INDEX idx_emp_dept ON employees(dept_id);
CLUSTER employees USING idx_emp_dept;

-- Check table heap pages after clustering
SELECT relpages, reltuples
FROM pg_class
WHERE relname = 'employees';`,
            output: `-- ctid exposes the slotted-page RID: (page_no, slot_no)
 ctid  | emp_id | dept_id
-------+--------+---------
 (0,1) |   104  |   20
 (0,2) |   101  |   10
 (0,3) |   109  |   20
 (0,4) |   102  |   10

 relpages | reltuples
----------+-----------
      312 |    50000`
          }
        ],
        prosCons: {
          advantages: [
            "Matching file layout to dominant query access patterns cuts disk I/O by 100×–1000× without buying faster hardware.",
            "Slotted pages handle variable-length `VARCHAR`/null fields cleanly while preserving stable external RID pointers.",
            "Extendible hashing adapts smoothly to growing datasets without full-file static rehashing pauses."
          ],
          disadvantages: [
            "A table can have only **one** physical ordering (sorted or clustered key); secondary access paths require separate indexes.",
            "Sequential files suffer severe insert/overflow degradation unless periodically reorganized.",
            "Hashing sacrifices range-query performance and introduces directory/skew sensitivity under poor hash functions."
          ],
          useCases: [
            "Heap + B+-tree secondary indexes: default OLTP table layout (PostgreSQL, Heap tables).",
            "Slotted pages: variable-length row storage inside nearly all modern RDBMS engines.",
            "Extendible hashing: dynamic key-value directories and hash-based join partitioning."
          ]
        },
        examPoints: [
          "**Unspanned Blocking Factor**: `Bfr = floor(usable_B / R)`; total blocks `b = ceil(r / Bfr)`. Always check whether the question gives a block header to subtract first!",
          "**Slack / Waste per Block**: `usable_B − (Bfr × R)` bytes; multiply by `b` for total wasted disk space.",
          "**Binary Search on Sorted File**: `ceil(log2(b))` block I/Os — remember it uses **`b` (number of blocks)**, NOT `r` (number of records)!",
          "**Static vs Extendible Hashing**: Directory size is `2^d`; if overflowing bucket has `d' < d`, NO doubling; if `d' = d`, double directory first.",
          "**Number of Directory Pointers to a Bucket**: Exactly **`2^(d − d')`** entries point to a bucket with local depth `d'`.",
          "**Slotted Page Secret**: Indexes store `(page_id, slot_no)`, decoupling them from intra-page compaction byte shifts."
        ],
        quickRevision: [
          {
            id: "dbms-gap-file-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Blocking Factor & Block Count",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A disk block is 8,192 bytes with a 92-byte block header. Fixed-length unspanned records are 250 bytes each. To store 64,000 records, how many blocks are required and how many bytes of record-fit slack remain wasted per block?",
            options: [
              "2,000 blocks; 100 bytes wasted per block",
              "1,976 blocks; 0 bytes wasted per block",
              "2,000 blocks; 192 bytes wasted per block",
              "2,065 blocks; 100 bytes wasted per block"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Usable space = `8192 − 92 = 8100` B. `Bfr = floor(8100 / 250) = 32` records/block. Blocks = `ceil(64000 / 32) = 2000`. Slack = `8100 − (32 × 250) = 100` B/block.",
              "Incorrect: `1,976` assumes spanned packing (`ceil(64000 × 250 / 8100) = 1976`), ignoring the question's unspanned requirement.",
              "Incorrect: Forgot to subtract the 92-byte header when computing record-fit slack (`8192 − 8000 = 192` counts header overhead as slack).",
              "Incorrect: `floor(8100 / 250)` is `32`, not `31` (`31 × 250 = 7750`, leaving 350 B which fits one more 250 B record)."
            ],
            answer: "2,000 blocks; 100 bytes wasted per block",
            explanation:
              "Step 1: Usable block space = `8192 − 92 = 8100` B. Step 2: `Bfr = floor(8100 / 250) = 32`. Step 3: `b = ceil(64000 / 32) = 2000` blocks. Step 4: Slack = `8100 − 32 × 250 = 100` B/block."
          },
          {
            id: "dbms-gap-file-q2",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Disk Block I/O Cost",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A table occupies 1,000 disk blocks. Compare (i) average block I/Os to find an existing record via linear scan in an unordered Heap file versus (ii) worst-case block I/Os via binary search on the ordering key in a Sorted file.",
            options: [
              "(i) 1,000 I/Os; (ii) 500 I/Os",
              "(i) 500 I/Os; (ii) 10 I/Os",
              "(i) 500 I/Os; (ii) 100 I/Os",
              "(i) 10 I/Os; (ii) 10 I/Os"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `1,000` is worst-case linear scan (or absent record), and binary search is logarithmic, not `b/2`.",
              "Correct: Average linear scan over `b = 1000` blocks checks `b/2 = 500` blocks. Binary search takes `ceil(log2(1000)) = 10` blocks since `2^9 = 512 < 1000 ≤ 1024 = 2^10`.",
              "Incorrect: `100` mistakenly uses linear/square-root intuition instead of `log2(1000)`.",
              "Incorrect: An unordered heap cannot perform binary search — records are in arbitrary order."
            ],
            answer: "(i) 500 I/Os; (ii) 10 I/Os",
            explanation:
              "Physical ordering turns `O(b)` average 500-block scans into `O(log2 b)` worst-case 10-block binary searches — a 50× reduction on average (100× worst case)."
          },
          {
            id: "dbms-gap-file-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Extendible Hashing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Extendible Hashing, the directory currently has global depth `d = 3`. Bucket `B` has local depth `d' = 1`. How many directory entries point to bucket `B`, and must the directory double if bucket `B` overflows?",
            options: [
              "4 directory entries; NO, directory does not double.",
              "2 directory entries; YES, directory doubles to `d = 4`.",
              "8 directory entries; NO, directory does not double.",
              "4 directory entries; YES, directory doubles to `d = 4`."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Number of directory entries referencing `B` is `2^(d − d') = 2^(3 − 1) = 4`. Because `d' < d` (`1 < 3`), only bucket `B` splits (`d'` becomes `2`); the directory stays at `d = 3` (8 entries).",
              "Incorrect: `2^(3 − 1)` is `4`, not `2`, and doubling only happens when `d' == d`.",
              "Incorrect: `8` is the *total* directory size (`2^3`), not the entries pointing to `B` alone.",
              "Incorrect: Directory doubling is skipped whenever `d' < d`."
            ],
            answer: "4 directory entries; NO, directory does not double.",
            explanation:
              "A bucket with local depth `d'` receives `2^(d − d')` directory pointers. Splitting it increments `d'` from `1` to `2` and gives 2 pointers to each half without touching the global directory size."
          },
          {
            id: "dbms-gap-file-q4",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Slotted Page Architecture",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A table uses Slotted Pages for variable-length rows. Several rows are deleted and the DBMS compacts the remaining records inside Page 42 to eliminate fragmented holes. Which statement is TRUE about existing B+-tree secondary indexes pointing to surviving rows on Page 42?",
            options: [
              "Every secondary index entry pointing to Page 42 must be updated with new byte offsets.",
              "Existing secondary index entries remain completely valid because they store `(page_id, slot_no)`, not raw byte offsets.",
              "Slotted pages forbid compaction; pages can only be dropped when completely empty.",
              "Only clustered indexes survive; non-clustered indexes become corrupted."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Avoiding widespread index rewrites during compaction is the exact reason slotted pages add the slot directory indirection.",
              "Correct: Compaction moves record bytes and updates only the local slot entry's `(offset, length)` inside Page 42; the external RID `(42, slot_no)` never changes.",
              "Incorrect: Compaction is a routine core feature of slotted pages to reclaim fragmented gaps into contiguous free space.",
              "Incorrect: Both primary and secondary indexes store RIDs and remain unaffected."
            ],
            answer: "Existing secondary index entries remain completely valid because they store `(page_id, slot_no)`, not raw byte offsets.",
            explanation:
              "Indirection via the fixed-position slot directory isolates external RIDs from physical byte movement inside the page."
          },
          {
            id: "dbms-gap-file-q5",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Choosing File Organisations",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A financial reporting workload predominantly executes range queries like `WHERE trade_date BETWEEN '2026-01-01' AND '2026-03-31'` alongside frequent joins between `Orders` and `OrderItems`. Which physical organisation choice performs WORST for the `trade_date` range query?",
            options: [
              "Sorted sequential file ordered on `trade_date`",
              "Static hashed file hashed on `trade_date`",
              "B+-tree clustered on `trade_date`",
              "Multitable clustered file organized on `order_id` with an index on `trade_date`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Sorted sequential storage groups adjacent dates contiguously, making range scans very fast.",
              "Correct: Hashing scatters consecutive `trade_date` values pseudo-randomly across all buckets, destroying order and forcing a full bucket scan for any range predicate.",
              "Incorrect: B+-tree leaf nodes are linked in sorted order, excelling at range queries.",
              "Incorrect: Although clustering on `order_id` doesn't sort by `trade_date`, having an index on `trade_date` avoids a blind full-table bucket scan in pure static hashing."
            ],
            answer: "Static hashed file hashed on `trade_date`",
            explanation:
              "Hash-based file organisations optimize exact-match equality lookups (`=`) in `O(1)` I/O but perform poorly on inequality/range queries (`<, >, BETWEEN`) because hash functions destroy key ordering."
          }
        ]
      }
    ]
  }
];

export const CN_SEBI_GAPS_TOPICS: CoreCSTopic[] = [
  {
    id: "cn-t-lan-token-ring",
    title: "LAN Technologies & Token Ring (IEEE 802.3, 802.5, 802.11)",
    moduleId: "cn-mod-link-ip",
    moduleTitle: "Module 2 · Data Link Layer, IP Addressing & Subnetting",
    summary:
      "Comparative architecture of IEEE 802 Local Area Networks — Ethernet, Wi-Fi, and 802.1Q VLANs — paired with deep Token Ring (IEEE 802.5) mechanics, frame structure, priority/reservation bits, and ring latency numericals.",
    concepts: [
      {
        id: "cn-gap-lan-overview",
        title: "LAN Technologies Overview (IEEE 802.3, 802.5, 802.11 Wi-Fi & VLANs)",
        difficulty: "Beginner",
        estimatedReadMins: 11,
        subtopic: "IEEE 802 Standards & LANs",
        phaseAlignment: "Phase I",
        syllabusTags: ["Networking (10%)", "LAN Technologies", "IEEE 802", "VLAN"],
        definition:
          "The **IEEE 802** family splits OSI Layer 2 (Data Link) into a shared **LLC (Logical Link Control, 802.2)** sublayer and technology-specific **MAC (Media Access Control)** sublayers covering wired **Ethernet (802.3)**, **Token Ring (802.5)**, and wireless **Wi-Fi (802.11)**. **VLANs (IEEE 802.1Q)** add a 4-byte logical tag inside Ethernet frames to partition one physical switched LAN into multiple isolated Layer-2 broadcast domains.",
        whyItExists:
          "Different physical media face fundamentally different contention and reliability constraints: copper/fiber wires can sense collisions simultaneously, whereas wireless radios cannot reliably transmit and detect collisions at once (and suffer hidden terminals). Meanwhile, growing flat Ethernet networks drown in ARP/DHCP broadcasts unless logically segmented with VLANs.",
        howItWorks:
          "### 1. IEEE 802 Sublayer Split\n" +
          "- **LLC (IEEE 802.2)**: Multiplexes upper Layer-3 protocols (IPv4, IPv6, etc.) and provides uniform framing/flow semantics.\n" +
          "- **MAC Sublayer**: Controls physical medium access, MAC addressing (48-bit EUI-48), framing, and FCS error detection (CRC-32).\n\n" +
          "### 2. IEEE 802.3 Ethernet (CSMA/CD → Full-Duplex Switched)\n" +
          "- **Classic shared half-duplex**: Uses **CSMA/CD** (Carrier Sense Multiple Access with Collision Detection), jam signal, and **Binary Exponential Backoff** (`k ∈ [0, 2^min(n,10) − 1]` slot times; drops after 16 collisions).\n" +
          "- **Minimum Frame Constraint**: To guarantee the sender detects a collision *before* finishing transmission, **`L_min ≥ R × RTT = R × 2 × (d / v)`**. Classic 10 Mbps Ethernet fixes `L_min = 64 bytes` (512 bits), payload **46–1,500 bytes**, max standard frame **1,518 bytes** (18 B overhead: DA 6 + SA 6 + Type 2 + FCS 4).\n" +
          "- **Modern Switched Full-Duplex**: Dedicated TX/RX pairs eliminate collisions completely; CSMA/CD is disabled.\n\n" +
          "### 3. IEEE 802.5 Token Ring (Bridge to Concept 2)\n" +
          "- Uses deterministic **token passing** over a **physical star / logical unidirectional ring** wired via an **MSAU** (Multistation Access Unit). Legacy rates: **4 Mbps** and **16 Mbps**; eliminates collisions and guarantees bounded wait time under heavy load.\n\n" +
          "### 4. IEEE 802.11 Wi-Fi (CSMA/CA)\n" +
          "- Radios cannot detect collisions while transmitting (transmit power overwhelms received signal), so 802.11 uses **CSMA/CA (Collision Avoidance)** with mandatory link-layer **ACKs**, virtual carrier sensing (**NAV** — Network Allocation Vector), and **Interframe Spacing**: `SIFS < PIFS < DIFS` (short high-priority ACK/CTS waits `SIFS`; normal contention waits `DIFS`).\n" +
          "- **Hidden Node Problem**: `A` and `C` both reach Access Point `B` but cannot hear each other → simultaneous transmissions collide at `B`. Solved by optional **RTS / CTS** 4-way handshake (`A → RTS → B → CTS → A/C`, where `C` sets its NAV timer from `CTS`!).\n" +
          "- **Exposed Node Problem**: `B` sends to `A`; `C` hears `B` and needlessly waits even though `C → D` would not collide at `A` or `D`.\n" +
          "- **Generations**: `802.11b` (2.4 GHz, 11 Mbps), `a` (5 GHz, 54 Mbps), `g` (2.4 GHz, 54 Mbps), `n` / Wi-Fi 4 (2.4/5 GHz, MIMO, 600 Mbps), `ac` / Wi-Fi 5 (5 GHz, MU-MIMO), `ax` / Wi-Fi 6/6E (2.4/5/6 GHz, OFDMA).\n\n" +
          "### 5. IEEE 802.1Q VLANs\n" +
          "- Inserts a **4-byte VLAN tag** between Source MAC and EtherType/Length:\n" +
          "  - **TPID (16 bits)**: fixed **`0x8100`** (identifies 802.1Q tagged frame).\n" +
          "  - **PCP (3 bits)**: 8 priority levels (802.1p QoS).\n" +
          "  - **DEI (1 bit)**: Drop Eligible Indicator.\n" +
          "  - **VID (12 bits)**: **`2^12 = 4,096`** values; `0` = priority-tagged, `4095` = reserved → **`4,094` usable VLANs (1–4094)**.\n" +
          "- Max Ethernet frame grows from **1,518 → 1,522 bytes** (MTU payload stays 1,500 B).\n" +
          "- **Access Port**: belongs to 1 VLAN (untagged toward end host). **Trunk Port**: carries multiple tagged VLANs between switches or router-on-a-stick (native VLAN travels untagged). Inter-VLAN traffic requires a **Router** or **Layer-3 Switch**.",
        keyDetails: [
          "**802.11 Spacing Priority**: `SIFS < PIFS < DIFS` — shorter wait gives ACKs/CTS immediate priority over new data frames.",
          "**Hidden vs Exposed Node**: RTS/CTS mitigates the **Hidden Node** collision problem using the `NAV` countdown timer.",
          "**Ethernet Frame Sizes**: Min **64 B**, payload **46–1,500 B**, untagged max **1,518 B**, 802.1Q tagged max **1,522 B**.",
          "**Ethernet `L_min` Formula**: `L_min = R × 2 × (d / v)` — collisions cannot be detected if the sender stops transmitting before the jam returns.",
          "**802.1Q Header Math**: 12-bit VID yields **4,094 usable VLANs** (`1..4094`); `0x8100` is the TPID.",
          "**Broadcast Domain Isolation**: Two hosts on different VLANs of the *same* physical switch cannot communicate directly without a Layer-3 device."
        ],
        workedExample: {
          title: "Computing Minimum Ethernet Frame Size (`CSMA/CD`)",
          scenario:
            "A half-duplex CSMA/CD Ethernet segment runs at `R = 100 Mbps` (`10^8 bps`) over a cable of length `d = 512 m` with propagation speed `v = 2 × 10^8 m/s`. Calculate the minimum frame length required to guarantee collision detection.\n" +
            "Step 1: One-way propagation delay `t_p = d / v = 512 / (2 × 10^8) = 2.56 × 10^-6 s = 2.56 μs`.\n" +
            "Step 2: Worst-case round-trip delay `RTT = 2 × t_p = 5.12 μs`.\n" +
            "Step 3: `L_min = R × RTT = 10^8 × 5.12 × 10^-6 = 512 bits = 64 bytes`.",
          expectedOutcome:
            "The minimum frame length must be **512 bits (64 bytes)**. Any shorter frame could finish transmitting before the collision signal returns from the far end of the 512 m wire."
        },
        visual: {
          title: "IEEE 802 Sublayer Architecture & 802.1Q VLAN Tagging",
          caption: "Common LLC (802.2) bridges IP to divergent MAC technologies (802.3, 802.5, 802.11), while 802.1Q segments L2 Ethernet frames logically.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "l3",
                title: "Network Layer (L3)",
                subtitle: "IPv4 / IPv6",
                items: ["Logical IP routing", "Inter-VLAN routing"],
                tone: "neutral"
              },
              {
                id: "llc",
                title: "LLC (IEEE 802.2)",
                subtitle: "Upper Data Link",
                items: ["Protocol multiplexing", "Uniform L3 interface"],
                tone: "accent"
              },
              {
                id: "mac",
                title: "MAC Sublayers",
                subtitle: "Lower Data Link",
                items: ["802.3 Ethernet (CSMA/CD)", "802.5 Token Ring", "802.11 Wi-Fi (CSMA/CA)"],
                tone: "success"
              },
              {
                id: "vlan",
                title: "802.1Q VLAN Tag",
                subtitle: "4 Bytes Inserted",
                items: ["TPID: 0x8100 (16b)", "PCP (3b) | DEI (1b)", "VID: 1..4094 (12b)"],
                tone: "warn"
              }
            ],
            links: [
              { from: "l3", to: "llc", label: "Packets", bidirectional: true },
              { from: "llc", to: "mac", label: "Framing", bidirectional: true },
              { from: "mac", to: "vlan", label: "Trunk (1522B max)" }
            ]
          },
          components: [
            { label: "LLC (802.2)", desc: "Abstracts hardware-specific MAC rules so IPv4/IPv6 stay media-independent." },
            { label: "MAC Technologies", desc: "Contention-based (`802.3`, `802.11`) versus deterministic token-passing (`802.5`)." },
            { label: "802.1Q Tag", desc: "Inserted between Source MAC and EtherType only on tagged/trunk links, adding 4 bytes (max 1,522 B)." }
          ],
          walkthroughSteps: [
            "Layer 3 passes an IP packet down to LLC (802.2), which attaches protocol type information.",
            "The selected MAC sublayer applies its media access rule (CSMA/CD, token check, or CSMA/CA) and adds MAC addresses + CRC-32 FCS.",
            "When leaving a switch trunk port, 802.1Q inserts the 4-byte VLAN tag carrying `VID` so receiving switches keep broadcast domains strictly isolated."
          ]
        },
        extraVisuals: [
          {
            title: "IEEE 802.11 Wi-Fi RTS/CTS Handshake (Solving the Hidden Node Problem)",
            caption: "Both sender A and hidden node C hear the AP's CTS and defer via NAV, avoiding collision at AP B.",
            spec: {
              kind: "sequence",
              actors: ["Station A (Sender)", "AP B (Receiver)", "Station C (Hidden)"],
              messages: [
                { step: 1, from: 0, to: 1, label: "RTS (after DIFS)", note: "C cannot hear A", tone: "accent" },
                { step: 2, from: 1, to: 0, label: "CTS (after SIFS)", note: "Grants A channel", tone: "success" },
                { step: 3, from: 1, to: 2, label: "CTS overheard", note: "C sets NAV timer (defers!)", tone: "warn" },
                { step: 4, from: 0, to: 1, label: "DATA Frame", note: "Collision-free at B", tone: "accent" },
                { step: 5, from: 1, to: 0, label: "ACK (after SIFS)", note: "Link-layer confirm", tone: "success" }
              ]
            },
            components: [
              { label: "DIFS vs SIFS", desc: "Initial contention waits `DIFS`; control responses (`CTS`, `ACK`) wait the much shorter `SIFS`." },
              { label: "NAV (Virtual Carrier Sense)", desc: "Duration field inside `RTS`/`CTS` tells overhearing stations exactly how long to remain silent." }
            ],
            walkthroughSteps: [
              "Station A waits `DIFS` and transmits a short `RTS` to AP B.",
              "AP B replies with `CTS` after `SIFS`; hidden node C hears `CTS` and sets its `NAV` backoff timer.",
              "Station A transmits the full `DATA` frame collision-free, and AP B confirms receipt with an `ACK` after `SIFS`."
            ]
          }
        ],
        comparisonTable: {
          title: "IEEE 802 LAN Standards & VLAN Quick Comparison",
          headers: ["Feature", "802.3 Ethernet", "802.5 Token Ring", "802.11 Wi-Fi", "802.1Q VLAN"],
          rows: [
            ["Medium Access", "CSMA/CD (none in full-duplex)", "Token Passing (deterministic)", "CSMA/CA (+ RTS/CTS, ACK)", "Logical tagging on 802.3"],
            ["Typical Topology", "Physical & logical bus / star", "Physical star (MSAU), logical ring", "Wireless star (BSS/AP) / ad-hoc", "Logical groups spanning switches"],
            ["Collisions", "Possible in half-duplex", "Zero collisions", "Minimized (cannot detect live)", "Same as underlying switch/LAN"],
            ["Max Frame Size", "1,518 B (payload 1,500 B)", "Varies by THT (4K–17K+ B)", "Up to ~2,346 B MSDU", "1,522 B (+4 B tag)"],
            ["Priority / QoS", "Via 802.1p PCP tag", "Native 3-bit PPP/RRR in AC byte", "WMM (EDCA) access categories", "3-bit PCP inside tag"],
            ["Modern Status", "Dominant wired LAN (1G–400G)", "Legacy (superseded by switched Eth)", "Dominant wireless LAN (Wi-Fi 6/7)", "Universal enterprise segmentation"]
          ]
        },
        examples: [
          {
            title: "Linux 802.1Q VLAN Sub-Interface Configuration & Inspection",
            description:
              "Creates a tagged VLAN 10 sub-interface on `eth0` and verifies the `802.1Q id 10` tag and link state.",
            language: "bash",
            code: `# Create VLAN 10 tagged interface on trunk NIC eth0
ip link add link eth0 name eth0.10 type vlan id 10
ip addr add 10.10.10.1/24 dev eth0.10
ip link set eth0.10 up

# Inspect VLAN tag details
ip -d link show eth0.10`,
            output: `4: eth0.10@eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP
    link/ether 02:42:ac:11:00:08 brd ff:ff:ff:ff:ff:ff
    vlan protocol 802.1Q id 10 <REORDER_HDR>
    inet 10.10.10.1/24 scope global eth0.10`
          },
          {
            title: "Ethernet CSMA/CD Minimum Frame Length Checker (Python)",
            description:
              "Verifies minimum frame size required for reliable collision detection across bandwidth and cable distance combinations.",
            language: "python",
            code: `def min_csma_cd_frame(rate_mbps, dist_m, prop_speed_mps=2e8):
    one_way_s = dist_m / prop_speed_mps
    rtt_s = 2 * one_way_s
    min_bits = rate_mbps * 1e6 * rtt_s
    min_bytes = min_bits / 8
    print(f"R={rate_mbps} Mbps, d={dist_m} m -> RTT={rtt_s*1e6:.2f} us -> L_min={min_bits:.0f} bits ({min_bytes:.1f} B)")

min_csma_cd_frame(100, 512)
min_csma_cd_frame(1000, 200)`,
            output: `R=100 Mbps, d=512 m -> RTT=5.12 us -> L_min=512 bits (64.0 B)
R=1000 Mbps, d=200 m -> RTT=2.00 us -> L_min=2000 bits (250.0 B)`
          }
        ],
        prosCons: {
          advantages: [
            "Switched full-duplex 802.3 delivers ultra-high bandwidth (up to 400 Gbps+) with zero collisions.",
            "802.11 provides untethered mobility while handling hidden nodes via RTS/CTS and link-layer ACKs.",
            "802.1Q VLANs shrink broadcast domains and enforce security/departmental isolation in software without extra switches."
          ],
          disadvantages: [
            "Half-duplex CSMA/CD degrades severely under heavy load due to repeated collisions and backoff.",
            "802.11 wireless medium is half-duplex, shared, and vulnerable to RF interference and eavesdropping without WPA3.",
            "Misconfigured VLAN trunking or missing native-VLAN hygiene can lead to unintended broadcast leakage."
          ],
          useCases: [
            "IEEE 802.3 + 802.1Q: enterprise campus LANs, data centers, trading floors separating DMZ/user/mgmt VLANs.",
            "IEEE 802.11: office wireless access, mobile endpoints, guest networks isolated on dedicated VLANs.",
            "IEEE 802.5: historically deployed in IBM mainframe/banking branches requiring bounded latency."
          ]
        },
        examPoints: [
          "**Wi-Fi uses CSMA/CA, NOT CSMA/CD**: radios cannot listen for collisions reliably during their own transmission.",
          "**IFS Ordering**: `SIFS < PIFS < DIFS` (remember: *S*hortest is highest priority — ACK and CTS wait `SIFS`).",
          "**Hidden Node Fix**: `RTS/CTS` handshake updates neighboring stations' `NAV` virtual carrier timer.",
          "**802.1Q Math**: `TPID = 0x8100`, tag = `4 bytes`, max frame = `1,522 bytes`, `VID` = `12 bits` → **`4,094` usable VLANs** (`1..4094`).",
          "**Ethernet Sizes**: Min `64 B` (512 bits), data payload `46–1,500 B`, standard max `1,518 B`.",
          "**Inter-VLAN Communication**: Requires a **Router** or **Layer-3 Switch** — a pure Layer-2 switch isolates VLAN broadcasts."
        ],
        quickRevision: [
          {
            id: "cn-gap-lan-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "IEEE 802.1Q VLANs",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An IEEE 802.1Q VLAN tag inserted into an Ethernet frame adds how many bytes, what is its TPID, and how many usable VLAN IDs does the 12-bit VID field support?",
            options: [
              "2 bytes; TPID 0x0800; 4,096 usable VLANs",
              "4 bytes; TPID 0x8100; 4,094 usable VLANs",
              "4 bytes; TPID 0x0806; 4,095 usable VLANs",
              "8 bytes; TPID 0x8100; 1,024 usable VLANs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `0x0800` is IPv4 EtherType, tag length is 4 bytes, and VID `0` and `4095` are reserved.",
              "Correct: 802.1Q inserts a 4-byte tag with `TPID = 0x8100` (raising max frame from 1,518 B to 1,522 B); 12 bits give 4,096 values minus reserved `0` and `4095` = `4,094` usable VLANs (`1..4094`).",
              "Incorrect: `0x0806` is ARP EtherType, not 802.1Q.",
              "Incorrect: 802.1Q is 4 bytes (`16 + 3 + 1 + 12 = 32 bits`), not 8 bytes, and `2^12 = 4096`."
            ],
            answer: "4 bytes; TPID 0x8100; 4,094 usable VLANs",
            explanation:
              "802.1Q structure: TPID (`0x8100`, 16 bits) + PCP (3 bits) + DEI (1 bit) + VID (12 bits) = 32 bits (4 bytes). VIDs `1` to `4094` are assignable to normal VLANs."
          },
          {
            id: "cn-gap-lan-q2",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "CSMA/CD vs CSMA/CA",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does IEEE 802.11 Wi-Fi use CSMA/CA with link-layer ACKs instead of IEEE 802.3's CSMA/CD?",
            options: [
              "Wi-Fi operates only at the Physical Layer and cannot generate frames.",
              "A wireless transceiver's own transmit power drowns out incoming signals, making simultaneous collision detection impractical.",
              "CSMA/CA guarantees zero collisions without any backoff timers.",
              "IEEE 802.11 always uses token passing inside the access point."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: 802.11 defines both PHY and MAC sublayers with full framing and CRC-32.",
              "Correct: Wireless nodes are effectively half-duplex radios where local transmit energy overwhelms distant signals, and hidden terminals prevent senders from observing collisions directly — so CSMA/CA avoids collisions and relies on `ACK`s to detect loss.",
              "Incorrect: Collisions can still occur during contention; CSMA/CA uses random backoff and ACKs to reduce and recover from them.",
              "Incorrect: Standard 802.11 DCF uses contention-based CSMA/CA, not token passing."
            ],
            answer: "A wireless transceiver's own transmit power drowns out incoming signals, making simultaneous collision detection impractical.",
            explanation:
              "Because wireless nodes cannot detect collisions while transmitting and face hidden terminals, 802.11 adds `DIFS`/`SIFS`, random backoff, optional `RTS/CTS` + `NAV`, and explicit link-layer `ACK`s."
          },
          {
            id: "cn-gap-lan-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Hidden Node & RTS/CTS",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In an 802.11 cell, laptops A and C are on opposite sides of AP B. Both can reach B, but neither can hear the other's radio. When A initiates an RTS/CTS exchange with B, what prevents C from colliding with A's data frame?",
            options: [
              "C overhears A's `RTS` and drops its packet.",
              "C overhears B's `CTS` and sets its `NAV` timer to defer transmission until A's data and ACK finish.",
              "AP B switches C to a wired Ethernet VLAN automatically.",
              "C waits `SIFS` and immediately transmits concurrently using CSMA/CD."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: C is hidden from A, so C cannot hear A's `RTS`!",
              "Correct: C IS within range of AP B, so C receives `CTS`, reads the reservation duration, updates its virtual carrier-sense `NAV`, and stays silent during A's DATA + ACK.",
              "Incorrect: AP B does not switch wireless clients to wired VLANs per frame.",
              "Incorrect: Waiting `SIFS` to transmit immediately would actually cause a collision, and Wi-Fi doesn't use CSMA/CD."
            ],
            answer: "C overhears B's `CTS` and sets its `NAV` timer to defer transmission until A's data and ACK finish.",
            explanation:
              "`RTS/CTS` converts an unobserved sender transmission into an AP-broadcasted reservation (`CTS`) heard by every hidden neighbor around the receiver."
          },
          {
            id: "cn-gap-lan-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Ethernet Minimum Frame Length",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A half-duplex CSMA/CD LAN runs at 100 Mbps over a 512 m cable where signal propagation speed is `2 × 10^8 m/s`. What is the minimum frame size required for reliable collision detection?",
            options: [
              "32 bytes (256 bits)",
              "64 bytes (512 bits)",
              "128 bytes (1,024 bits)",
              "1,518 bytes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `256 bits` uses one-way propagation delay `d/v` instead of round-trip delay `2 × d/v` — a classic exam trap!",
              "Correct: `RTT = 2 × (512 / (2 × 10^8)) = 5.12 μs`. `L_min = 10^8 × 5.12 × 10^-6 = 512 bits = 64 bytes`.",
              "Incorrect: Twice the required value.",
              "Incorrect: `1,518 bytes` is the *maximum* untagged standard Ethernet frame size, not the minimum."
            ],
            answer: "64 bytes (512 bits)",
            explanation:
              "For collision detection, frame transmission time `L/R` must be ≥ round-trip propagation time `2d/v`. Thus `L ≥ 2 × (512 / 2×10^8) × 10^8 = 512 bits = 64 B`."
          },
          {
            id: "cn-gap-lan-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "VLAN Broadcast Isolation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Two PCs plugged into ports 1 and 2 of the same Layer-2 switch cannot exchange IP packets directly if port 1 is in VLAN 10 and port 2 is in VLAN 20.\nReason (R): Each VLAN defines a separate logical broadcast domain, so inter-VLAN traffic must be routed by a Layer-3 device (Router or Layer-3 Switch).",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements are true and (R) explains why a single L2 switch blocks direct frames (including ARP broadcasts) between VLAN 10 and VLAN 20 until a Layer-3 router/SVI routes them.",
              "Incorrect: (R) directly explains the exact mechanism behind (A).",
              "Incorrect: VLANs literally partition broadcast domains — (R) is true.",
              "Incorrect: Pure L2 switches never forward frames directly across distinct VLANs."
            ],
            answer: "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
            explanation:
              "A Layer-2 switch maintains separate forwarding tables/domains per VLAN, keeping broadcasts isolated and enforcing Layer-3 routing between VLANs."
          }
        ]
      },
      {
        id: "cn-gap-token-ring",
        title: "Token Ring (IEEE 802.5): Token Passing, Frame Format, Priority & Ring Latency",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Token Passing LANs",
        phaseAlignment: "Phase I",
        syllabusTags: ["Networking (10%)", "Token Ring", "IEEE 802.5", "Ring Latency"],
        definition:
          "**Token Ring (IEEE 802.5)** is a deterministic, collision-free LAN protocol in which stations are wired in a **physical star** via a **Multistation Access Unit (MSAU)** but pass a special 3-byte **Token** frame sequentially around a **logical unidirectional ring**. Only the station currently holding the free token may transmit data, guaranteeing fair, bounded access delay even at 100% load.",
        whyItExists:
          "Shared Ethernet's CSMA/CD suffers unbounded collisions and collapsing throughput under heavy bursty traffic. Token Ring was engineered (originally by IBM) to deliver **predictable real-time latency**, native **8-level priority reservation**, and automatic fault isolation via MSAU lobe relays — critical for legacy banking and industrial control loops.",
        howItWorks:
          "### 1. Topology & Physical Encoding\n" +
          "- **Physical Star, Logical Ring**: Every station connects via a lobe cable to a central **MSAU**. If a station powers off or fails, an electromechanical relay inside the MSAU bypasses its lobe so the ring stays intact.\n" +
          "- **Differential Manchester Encoding**: Every bit period has a mandatory **mid-bit transition** (for self-clocking). A **transition at the start** of the bit = `0`; **no transition at the start** = `1`.\n\n" +
          "### 2. Token Format (3 Bytes = 24 Bits) & Access Control (`AC`) Byte\n" +
          "- Token = **`SD (1B) | AC (1B) | ED (1B)`**.\n" +
          "- **`AC` Byte = `P P P T M R R R`**:\n" +
          "  - **`PPP` (3 bits)**: Current token **Priority** (`0` lowest to `7` highest).\n" +
          "  - **`T` (1 bit)**: **Token bit** — **`0` = free Token**, **`1` = Data/Command Frame**.\n" +
          "  - **`M` (1 bit)**: **Monitor bit** — set to `0` by sender; the **Active Monitor** flips `0 → 1` on first pass. If a frame returns to the Active Monitor with **`M = 1`**, it is an **orphan frame** (sender crashed!) and is stripped/purged!\n" +
          "  - **`RRR` (3 bits)**: **Reservation bits** — waiting stations stamp higher priority requests on passing frames so the next token is raised to that priority.\n\n" +
          "### 3. Data Frame Format & Frame Status (`FS`) Byte\n" +
          "- **`SD (1B) | AC (1B) | FC (1B) | DA (6B) | SA (6B) | Data (var.) | FCS (4B) | ED (1B) | FS (1B)`**.\n" +
          "- **`FS` Byte = `A C r r A C r r`**:\n" +
          "  - **`A`** = Address Recognized (receiver saw its own `DA`).\n" +
          "  - **`C`** = Frame Copied (receiver copied the frame cleanly into its buffer).\n" +
          "  - Why **doubled** (`A, C` repeated twice)? Because **`FS` and `ED` lie outside CRC-32 (`FCS`)** coverage, duplicating `A` and `C` detects corruption!\n" +
          "  - Note: `(A=0, C=0)` = destination absent/off; `(A=1, C=0)` = destination found, buffer full/rejected; `(A=1, C=1)` = successfully received!\n\n" +
          "### 4. Transmission Lifecycle & Active Monitor\n" +
          "1. Station captures free token (`T = 0`), flips `T → 1`, attaches payload, and transmits for up to **Token Holding Time (THT, default 10 ms)**.\n" +
          "2. Downstream repeaters forward the frame; the **receiver copies it** and sets **`A=1, C=1`** — it does NOT remove the frame!\n" +
          "3. **Sender strips/drains** its own frame when it finishes the full ring trip, inspects `A/C`, and releases a new free token (`T = 0`).\n" +
          "4. **Early Token Release (ETR, 16 Mbps)**: allows sender to emit a free token *immediately after finishing transmission* (without waiting for the frame header to return), improving utilization on long/fast rings!\n" +
          "5. **Active Monitor** (one elected station per ring): maintains the master clock, strips orphan frames (`M = 1`), recovers lost tokens via timeout, and provides a **24-bit latency buffer**.\n\n" +
          "### 5. Priority & Reservation Rules\n" +
          "- A station with frame priority `P_frame` may seize a free token only if **`P_frame ≥ PPP`**.\n" +
          "- While frames pass by, waiting stations may overwrite `RRR` if **`P_frame > RRR`** (reserving priority for the *next* token).\n" +
          "- When releasing the next token after seeing reservation `R_new > old_PPP`, the **stacking station** raises token priority to `R_new`, records `(old_PPP, R_new)` on its stack, and later **restores** `old_PPP` once no higher-priority traffic remains — preventing starvation/permanent lock-in at priority 7!\n\n" +
          "### 6. Ring Bit-Length & Latency Formula\n" +
          "**`L_ring (bits) = R × (d / v + N × b / R) = R × (d / v) + N × b`**\n" +
          "- `R` = data rate (bits/s): e.g., `4 × 10^6` or `16 × 10^6` bps\n" +
          "- `d` = total ring cable circumference (m)\n" +
          "- `v` = signal propagation speed (m/s, ~`2 × 10^8 m/s` on twisted pair/fiber)\n" +
          "- `N` = number of active stations around the ring\n" +
          "- `b` = per-station repeater bit delay (typically **`1 bit`**)\n" +
          "- **Total Ring Latency (time)**: **`T_ring = L_ring / R = (d / v) + (N × b) / R`**\n" +
          "- **24-Bit Minimum Constraint**: Because the free token is **3 bytes = 24 bits**, if **`L_ring < 24` bits**, the Active Monitor MUST insert **`24 − L_ring`** extra delay bits so the entire token can circulate simultaneously without overwriting its own tail!",
        keyDetails: [
          "**AC Byte Bit Layout**: `PPP T M RRR` (`T=0` free token, `T=1` data frame; `M=1` twice → orphan frame stripped by Active Monitor).",
          "**FS Byte Doubling**: `A C r r A C r r` — repeated because `FS` falls *outside* the CRC-32 `FCS` check.",
          "**Who Removes a Frame?**: **Sender** strips its own returning frame (NOT the receiver!), enabling sender-side `A/C` confirmation.",
          "**Standard vs Early Token Release**: 4 Mbps waits for returning frame before releasing token; 16 Mbps **ETR** releases token immediately after last frame bit.",
          "**Ring Bit-Length Formula**: **`L_ring = R × (d / v) + N × b`** (watch units: convert Mbps → bps, km → m!).",
          "**24-Bit Minimum Buffer**: A physical ring holding fewer than 24 bits receives **`24 − L_ring`** padding bits from the Active Monitor.",
          "**Star-Ring Fault Tolerance**: MSAU bypasses dead station lobes physically, preventing a single NIC failure from breaking the entire ring."
        ],
        workedExample: {
          title: "Ring Bit-Length, Latency Time & 24-Bit Monitor Buffer Numerical",
          scenario:
            "**Case A (Large 16 Mbps Ring)**: `R = 16 Mbps`, `d = 1,000 m`, `v = 2 × 10^8 m/s`, `N = 40` stations, `b = 1 bit/station`.\n" +
            "- Propagation delay `d / v = 1000 / (2 × 10^8) = 5 × 10^-6 s = 5 μs`.\n" +
            "- Bits in transit on wire: `R × (d/v) = 16 × 10^6 × 5 × 10^-6 = 80 bits`.\n" +
            "- Station repeater delay bits: `N × b = 40 × 1 = 40 bits`.\n" +
            "- **`L_ring = 80 + 40 = 120 bits` (15 bytes)**.\n" +
            "- **`T_ring = 120 / (16 × 10^6) = 7.5 μs`**. Since `120 ≥ 24`, no padding delay bits are required beyond `L_ring`.\n\n" +
            "**Case B (Small 4 Mbps Ring)**: `R = 4 Mbps`, `d = 200 m`, `v = 2 × 10^8 m/s`, `N = 10` stations, `b = 1 bit/station`.\n" +
            "- Wire bits = `4 × 10^6 × (200 / 2×10^8) = 4 bits`; station bits = `10 × 1 = 10 bits`.\n" +
            "- Natural `L_ring = 14 bits < 24 bits` → Active Monitor inserts **`24 − 14 = 10` delay bits**!",
          expectedOutcome:
            "Case A holds **120 bits** with **7.5 μs** round-trip latency (no extra bits needed). Case B holds only **14 bits**, forcing the Active Monitor to add **10 bits** so the 24-bit token fits on the ring."
        },
        visual: {
          title: "Logical Unidirectional Token Ring with Active Monitor",
          caption: "Frames travel one way around all stations; receiver copies & marks FS (`A=1, C=1`), while the original sender drains the returning frame and releases the next token.",
          spec: {
            kind: "linked-nodes",
            circular: true,
            nodes: [
              { value: "Station A", subLabel: "Sender (T:0→1, strips)", highlight: true },
              { value: "Active Monitor", subLabel: "Sets M=1 · 24b buf", highlight: true },
              { value: "Station B", subLabel: "Repeater (b=1 bit)" },
              { value: "Station C", subLabel: "Receiver (A=1, C=1)", highlight: true },
              { value: "Station D", subLabel: "Sets RRR if waiting" }
            ]
          },
          components: [
            { label: "Station A (Sender)", desc: "Captures free token (`T=0`), transmits frame (`T=1`), drains frame on return, and emits a new token." },
            { label: "Active Monitor", desc: "Flips `M` from `0→1`; purges any frame returning with `M=1` (orphan) and holds the 24-bit latency buffer." },
            { label: "Station C (Receiver)", desc: "Copies payload while flipping `A` and `C` bits to `1` in the trailing `FS` byte — never removes the frame from the ring." },
            { label: "Station D (Reservation)", desc: "If holding higher-priority traffic, updates `RRR` inside the passing frame's `AC` byte." }
          ],
          walkthroughSteps: [
            "Free 3-byte token (`T=0`) passes Station A, which flips `T→1` and sends its data frame with `M=0`.",
            "Active Monitor forwards the frame and flips `M: 0→1`; any second arrival with `M=1` indicates a crashed sender and is purged.",
            "Station C recognizes `DA`, copies the data, and sets `A=1, C=1` in both halves of `FS`.",
            "Station D stamps its needed priority into `RRR`; Station A eventually strips its returning frame, sees `A=1, C=1`, and emits a fresh token (at `RRR` priority if raised)."
          ]
        },
        extraVisuals: [
          {
            title: "IEEE 802.5 Token Ring Data Frame Format",
            caption: "Byte-by-byte structure highlighting the `AC` (`PPPTMRRR`) control byte and the doubled `FS` (`ACxxACxx`) byte outside CRC-32.",
            spec: {
              kind: "memory-array",
              cells: [
                { index: "1B", value: "SD", address: "Start Delim", highlight: "dim" },
                { index: "1B", value: "AC", address: "PPPTMRRR", highlight: "accent" },
                { index: "1B", value: "FC", address: "Frame Ctrl", highlight: "dim" },
                { index: "6B", value: "DA", address: "Dest MAC", highlight: "success" },
                { index: "6B", value: "SA", address: "Src MAC", highlight: "success" },
                { index: "Var", value: "INFO", address: "Payload (THT)", highlight: "dim" },
                { index: "4B", value: "FCS", address: "CRC-32", highlight: "warn" },
                { index: "1B", value: "ED", address: "End Delim", highlight: "dim" },
                { index: "1B", value: "FS", address: "ACrrACrr", highlight: "accent" }
              ],
              bracket: { from: 2, to: 5, label: "Covered by CRC-32 (FCS); SD, AC, ED & FS are outside FCS!" }
            },
            components: [
              { label: "SD / ED (1B each)", desc: "Use intentional Differential Manchester code violations (`J`/`K` symbols) so delimiters never mimic user data." },
              { label: "AC (1B)", desc: "3 Priority bits (`PPP`), 1 Token bit (`T`), 1 Monitor bit (`M`), 3 Reservation bits (`RRR`)." },
              { label: "FCS (4B)", desc: "CRC-32 covering `FC`, `DA`, `SA`, and `INFO` (NOT `SD`, `AC`, `ED`, or `FS`)." },
              { label: "FS (1B)", desc: "Doubles `A` (Address Recognized) and `C` (Frame Copied) bits to detect transmission errors outside FCS." }
            ],
            walkthroughSteps: [
              "A free token contains ONLY `SD (1B) | AC (1B, T=0) | ED (1B)` — 24 bits total.",
              "Data frames insert `FC`, `DA`, `SA`, `INFO`, `FCS`, and trailing `FS`.",
              "Notice `A` and `C` appear twice inside `FS` specifically because the receiver modifies them *after* the sender already computed `FCS`."
            ]
          }
        ],
        comparisonTable: {
          title: "Ethernet (IEEE 802.3) vs Token Ring (IEEE 802.5)",
          headers: ["Dimension", "Ethernet (IEEE 802.3, Half-Duplex)", "Token Ring (IEEE 802.5)"],
          rows: [
            ["Access Control", "Probabilistic / contention (CSMA/CD)", "Deterministic (token passing)"],
            ["Throughput Under Heavy Load", "Degrades steeply due to collisions", "Near-linear, approaches 100% smoothly"],
            ["Worst-Case Wait Delay", "Unbounded (can drop after 16 collisions)", "Strictly bounded (proportional to N × THT)"],
            ["Native Frame Priority", "None in classic frame (needs 802.1p)", "Built-in 8 levels via `PPP`/`RRR` in `AC`"],
            ["Physical / Logical Topology", "Bus or star / bus (or point-to-point switched)", "Physical star (MSAU) / logical ring"],
            ["Line Encoding", "Manchester (10 Mbps) / 4B5B, PAM (faster)", "Differential Manchester"],
            ["Min Frame / Token Size", "64 bytes (512 bits) minimum frame", "3 bytes (24 bits) token; Active Monitor pads"],
            ["Single-Node Failure", "Star switch isolates broken link", "MSAU relay automatically bypasses dead lobe"]
          ]
        },
        examples: [
          {
            title: "Token Ring Bit-Length, Latency & Active Monitor Buffer Calculator (Python)",
            description:
              "Computes `L_ring`, wire vs station bit delays, total round-trip ring latency, and Active Monitor padding requirement against the 24-bit token.",
            language: "python",
            code: `def token_ring_metrics(rate_mbps, dist_m, stations, bit_delay=1, v=2e8):
    rate_bps = rate_mbps * 1e6
    prop_delay_s = dist_m / v
    wire_bits = rate_bps * prop_delay_s
    station_bits = stations * bit_delay
    l_ring = wire_bits + station_bits
    pad_bits = max(0.0, 24.0 - l_ring)
    eff_bits = l_ring + pad_bits
    t_ring_us = (eff_bits / rate_bps) * 1e6
    print(f"R={rate_mbps}M, d={dist_m}m, N={stations}: "
          f"wire={wire_bits:.1f}b + stn={station_bits}b = {l_ring:.1f}b | "
          f"AM_pad={pad_bits:.1f}b | T_ring={t_ring_us:.3f} us")

token_ring_metrics(16, 1000, 40)
token_ring_metrics(4, 200, 10)`,
            output: `R=16M, d=1000m, N=40: wire=80.0b + stn=40b = 120.0b | AM_pad=0.0b | T_ring=7.500 us
R=4M, d=200m, N=10: wire=4.0b + stn=10b = 14.0b | AM_pad=10.0b | T_ring=6.000 us`
          },
          {
            title: "Decoding a Token Ring `AC` Byte (`PPP T M RRR`) (Python)",
            description:
              "Unpacks an 8-bit hexadecimal `AC` byte to inspect token state, priority, monitor orphan flag, and reservation level.",
            language: "python",
            code: `def decode_ac(ac_byte):
    ppp = (ac_byte >> 5) & 0b111
    t   = (ac_byte >> 4) & 0b1
    m   = (ac_byte >> 3) & 0b1
    rrr = ac_byte & 0b111
    kind = "Data Frame" if t else "Free Token"
    print(f"0x{ac_byte:02X} ({ac_byte:08b}) -> {kind} | PPP={ppp} | M={m} | RRR={rrr}")

decode_ac(0x10)  # Data frame, priority 0, monitor 0, reservation 0
decode_ac(0x7D)  # Data frame, priority 3, monitor 1, reservation 5
decode_ac(0x00)  # Default idle free token`,
            output: `0x10 (00010000) -> Data Frame | PPP=0 | M=0 | RRR=0
0x7D (01111101) -> Data Frame | PPP=3 | M=1 | RRR=5
0x00 (00000000) -> Free Token | PPP=0 | M=0 | RRR=0`
          }
        ],
        prosCons: {
          advantages: [
            "Zero collisions and predictable upper bound on channel access delay under saturated traffic.",
            "Hardware-native 8-level priority & reservation system built directly into the `AC` byte.",
            "Sender-side `A/C` frame confirmation inside `FS` and automatic MSAU lobe bypass for dead stations."
          ],
          disadvantages: [
            "High idle overhead (token must traverse the ring even when only one station wants to speak).",
            "Active Monitor failure requires ring recovery/beacon protocols and temporarily halts traffic.",
            "Higher NIC/MSAU hardware cost and lower scalability ceiling compared to modern switched Ethernet."
          ],
          useCases: [
            "Legacy IBM mainframe branch banking rings and industrial deterministic networks (exam staple).",
            "Conceptual foundation for later ring protocols like FDDI (dual counter-rotating optical ring) and SONET/RPR."
          ]
        },
        examPoints: [
          "**Ring Bit-Length**: **`L_ring = R × (d / v) + N × b`**; **Latency**: `T_ring = L_ring / R`. Always verify `L_ring ≥ 24 bits`!",
          "**`AC` Byte**: `PPP T M RRR` (`T=0` = free token, `T=1` = frame; Active Monitor flips `M: 0→1` and deletes returning `M=1` orphan frames).",
          "**`FS` Byte**: `A=1, C=1` = received & copied; `A=1, C=0` = receiver exists but buffer full/error; `A=0, C=0` = absent station.",
          "**Encoding**: IEEE 802.5 uses **Differential Manchester** (not standard Manchester!).",
          "**Frame Removal**: Done by the **original sender**, never the destination.",
          "**4 Mbps vs 16 Mbps**: 16 Mbps introduced **Early Token Release (ETR)** to prevent wasting ring bandwidth on long cables."
        ],
        quickRevision: [
          {
            id: "cn-gap-tr-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Ring Bit-Length Formula",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A 16 Mbps IEEE 802.5 Token Ring spans a total cable length of 2 km (`v = 2 × 10^8 m/s`) with 50 active stations, each introducing a 1-bit repeater delay. What is the total ring bit-length (`L_ring`) and round-trip ring latency (`T_ring`)?",
            options: [
              "160 bits; 10.0 μs",
              "210 bits; 13.125 μs",
              "50 bits; 3.125 μs",
              "210 bits; 52.5 μs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `160 bits` omits the `N × b = 50` station repeater delay bits.",
              "Correct: Wire delay = `2000 / (2×10^8) = 10 μs` → `16×10^6 × 10^-5 = 160 bits`. Station delay = `50 × 1 = 50 bits`. `L_ring = 160 + 50 = 210 bits`, and `T_ring = 210 / (16×10^6) = 13.125 μs`.",
              "Incorrect: `50 bits` counts only station repeater delays and ignores cable propagation.",
              "Incorrect: `52.5 μs` mistakenly divides `210` by `4 Mbps` instead of `16 Mbps`."
            ],
            answer: "210 bits; 13.125 μs",
            explanation:
              "Using `L_ring = R × (d/v) + N × b`: `16×10^6 × (2000 / 2×10^8) + 50×1 = 160 + 50 = 210 bits`. Latency = `210 / 16×10^6 = 13.125 μs`."
          },
          {
            id: "cn-gap-tr-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Active Monitor 24-Bit Latency Buffer",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A small 4 Mbps Token Ring has a 400 m circumference (`v = 2 × 10^8 m/s`) and 8 stations (1-bit delay each). How many extra delay bits must the Active Monitor insert to hold a complete free token?",
            options: [
              "0 bits (16 bits already fit the token)",
              "8 bits",
              "16 bits",
              "24 bits"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: A free Token Ring token is 3 bytes = **24 bits**, so a 16-bit ring cannot contain it without wrapping onto itself.",
              "Correct: Natural `L_ring = 4×10^6 × (400 / 2×10^8) + 8×1 = 8 + 8 = 16 bits`. Required minimum = `24 bits` → Active Monitor inserts `24 − 16 = 8` extra bits.",
              "Incorrect: `16` is the natural ring bit-length, not the missing padding deficit.",
              "Incorrect: `24` is the total minimum token size, ignoring the 16 bits already stored by cable + stations."
            ],
            answer: "8 bits",
            explanation:
              "Because the free token (`SD | AC | ED`) is 24 bits long, any ring with `L_ring < 24` requires `24 − L_ring` bits from the Active Monitor's latency buffer (`24 − 16 = 8 bits`)."
          },
          {
            id: "cn-gap-tr-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "AC & FS Control Bits",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Token Ring sender receives back its own frame with Frame Status bits `A = 1` and `C = 0`, and the Active Monitor previously saw `M = 1` on a different returning frame. What do these two events signify?",
            options: [
              "`A=1, C=0`: Destination absent; `M=1`: Frame is a valid free token.",
              "`A=1, C=0`: Destination recognized its address but did NOT copy the frame (e.g., full buffer); `M=1` arriving back at Monitor: Orphan frame to be purged.",
              "`A=1, C=0`: Frame corrupted by CRC-32 only; `M=1`: Priority raised to 7.",
              "`A=1, C=0`: Successfully copied; `M=1`: Request for Early Token Release."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Absent destination produces `A=0, C=0`, and a free token has `T=0`, not `M=1`.",
              "Correct: `A=1, C=0` means the receiver exists on the ring and recognized `DA`, yet couldn't copy the frame (buffer full/disabled). A frame returning to the Active Monitor with `M=1` already looped once (orphan, likely crashed sender) and must be discarded.",
              "Incorrect: `A/C` track recognition/copying, and `M` is unrelated to priority (`PPP`).",
              "Incorrect: Successful copy requires both `A=1` AND `C=1`."
            ],
            answer: "`A=1, C=0`: Destination recognized its address but did NOT copy the frame (e.g., full buffer); `M=1` arriving back at Monitor: Orphan frame to be purged.",
            explanation:
              "Inspecting doubled `A/C` bits gives the sender link-level delivery status while `M` prevents endlessly looping orphan frames from starving the ring."
          },
          {
            id: "cn-gap-tr-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Ethernet vs Token Ring",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Compared with half-duplex CSMA/CD Ethernet (IEEE 802.3), which statement is TRUE about Token Ring (IEEE 802.5) at very high network utilization (~90%)?",
            options: [
              "Token Ring suffers exponentially more collisions than Ethernet.",
              "Token Ring maintains deterministic, collision-free access and bounded waiting delay.",
              "Token Ring disables Differential Manchester encoding and switches to CSMA/CA.",
              "Ethernet guarantees a strictly shorter worst-case access delay than Token Ring."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Token passing has **zero** collisions at any load level.",
              "Correct: Only one token circulates, so heavy load never triggers collision backoff storms — throughput stays stable near capacity with bounded wait time.",
              "Incorrect: Token Ring never switches to CSMA/CA.",
              "Incorrect: Half-duplex Ethernet has *unbounded* worst-case delay and drops frames after 16 collisions."
            ],
            answer: "Token Ring maintains deterministic, collision-free access and bounded waiting delay.",
            explanation:
              "Ethernet wins at light load (no token-wait overhead), whereas Token Ring beats half-duplex Ethernet under heavy saturation because it eliminates collision waste."
          },
          {
            id: "cn-gap-tr-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Priority & Reservation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a Token Ring carrying priority-0 traffic, Station S has a priority-4 frame waiting. It stamps `RRR = 4` on a passing data frame. What must the **stacking station** (the station that raises token priority from `0` to `4`) do later?",
            options: [
              "Leave the token priority permanently at `4` to optimize future frames.",
              "Record `(old=0, new=4)` on its stack and eventually downgrade the free token back to priority `0` once no station needs priority `4`.",
              "Wait for the Active Monitor to reboot the entire ring.",
              "Drop all lower-priority stations from the MSAU relay."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Leaving priority permanently at `4` would permanently starve all stations with priorities 0–3!",
              "Correct: The stacking station saves the previous priority (`0`) and restores it when a free token of priority `4` returns with `RRR < 4` (no remaining priority-4 waiters).",
              "Incorrect: No reboot is involved; priority escalation and restoration happen seamlessly per token cycle.",
              "Incorrect: MSAU relays bypass only physically dead lobes, never low-priority stations."
            ],
            answer: "Record `(old=0, new=4)` on its stack and eventually downgrade the free token back to priority `0` once no station needs priority `4`.",
            explanation:
              "Pairing priority raising with a matching stack-based downgrade ensures urgent traffic goes next without permanently locking out lower-priority nodes."
          }
        ]
      }
    ]
  },
  {
    id: "cn-t-gateways-devices",
    title: "Network Interconnection Devices & Gateways",
    moduleId: "cn-mod-foundations",
    moduleTitle: "Module 1 · Network Fundamentals & Reference Models",
    summary:
      "OSI-layer breakdown of Repeater, Hub, Bridge, L2/L3 Switch, Router, NAT, and Layer-7 Protocol Gateway — complete with collision/broadcast domain counting formulas and real forwarding table inspection.",
    concepts: [
      {
        id: "cn-gap-network-devices",
        title: "Network Interconnection Devices: Repeater, Hub, Bridge, Switch, Router & Gateway",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "OSI Layers & Internetworking Devices",
        phaseAlignment: "Phase I",
        syllabusTags: ["Networking (10%)", "Network Devices", "Gateways", "Collision & Broadcast Domains"],
        definition:
          "Network interconnection devices operate at progressively higher **OSI layers** depending on how deeply they inspect and rewrite PDUs: **Repeaters & Hubs (L1)** regenerate raw bits; **Bridges & L2 Switches (L2)** forward frames by MAC address; **Routers & L3 Switches (L3)** route packets by IP address across broadcast domains; and **Protocol Gateways (L4–L7)** translate between *dissimilar* protocol stacks, encodings, or application protocols.",
        whyItExists:
          "Single copper cables suffer signal attenuation, shared media suffer collisions, LAN broadcasts saturate wide networks, and heterogeneous systems (e.g., PSTN vs VoIP, internal gRPC vs public REST, legacy banking protocols vs modern APIs) cannot understand each other directly. Each device isolates a specific scaling or interoperability boundary with minimal overhead.",
        howItWorks:
          "### 1. Layer 1 — Physical Devices (Bits, No Filtering)\n" +
          "- **Repeater**: Usually 2-port hardware device that **regenerates** (re-shapes and re-times, NOT merely amplifies analog noise!) weakened digital signals to extend cable length. Zero intelligence, zero MAC/IP table.\n" +
          "- **Hub (Multiport Repeater)**: Floods every incoming bit out *all other ports* unconditionally. Forces **half-duplex**, shared bandwidth across all ports, **1 collision domain**, **1 broadcast domain**.\n\n" +
          "### 2. Layer 2 — Data Link Devices (Frames, MAC Addressing)\n" +
          "- **Bridge**: Connects 2 (or a few) LAN segments using software-based **MAC learning** (inspects Source MAC to build table; forwards/filters on Destination MAC; floods unknown unicast & broadcasts). Splits **collision domains**, preserves **1 broadcast domain**. Uses **STP (802.1D)** to block loops.\n" +
          "- **L2 Switch (Multiport Hardware Bridge)**: Performs ASIC/TCAM wire-speed MAC lookups with **dedicated per-port bandwidth** and **full-duplex** support. Forwarding modes:\n" +
          "  - *Store-and-Forward*: buffers full frame + checks CRC-32 (highest reliability, highest latency).\n" +
          "  - *Cut-Through*: reads only first 6-byte `DA` and starts forwarding (lowest latency, forwards runts/corrupt frames!).\n" +
          "  - *Fragment-Free*: reads first **64 bytes** (filters collision runts < 64 B).\n\n" +
          "### 3. Layer 3 — Network Devices (Packets, IP Addressing)\n" +
          "- **Router**: Connects distinct IP subnets/networks. Performs **longest-prefix match** on its routing table, **decrements IPv4 TTL** (drops at 0 + sends ICMP Time Exceeded), **recalculates IP header checksum**, strips incoming L2 frame, and encapsulates in a new next-hop L2 frame. **Never forwards L2 broadcasts (`FF:FF:FF:FF:FF:FF`)**, splitting BOTH collision domains AND broadcast domains!\n" +
          "- **Layer-3 Switch**: Combines L2 ASIC switching with hardware-accelerated IP routing (SVIs for inter-VLAN routing) at gigabit/terabit speeds.\n" +
          "- **NAT Device (L3/L4)**: Translates private RFC 1918 IP addresses (+ TCP/UDP ports in **PAT/NAPT**) to public IP addresses. *Exam distinction*: NAT rewrites addresses inside the *same* TCP/IP family — it is **NOT** a true OSI Layer-7 protocol gateway!\n\n" +
          "### 4. Layer 4–7 — Protocol Gateway (Messages, Dissimilar Protocols)\n" +
          "- **True Protocol Gateway**: Terminates one complete protocol stack, decodes the payload semantics, and re-encodes it into a *different* architecture/protocol up to Layer 7 (e.g., **VoIP SIP ↔ PSTN SS7**, **REST/JSON ↔ gRPC/Protobuf API Gateway**, **MQTT/Zigbee IoT Gateway**, **SMTP ↔ X.400**).\n" +
          "- **Exam Terminology Trap**: In host TCP/IP settings, **`Default Gateway`** simply means the IP address of the local **Router** interface — whereas in OSI theory, a **Gateway** refers to a multi-layer / L7 **protocol converter**!\n\n" +
          "### 5. Collision & Broadcast Domain Counting Rules\n" +
          "- **Repeater / Hub**: Adds **0** new collision domains, **0** new broadcast domains (merges ports into 1 shared domain).\n" +
          "- **Bridge / L2 Switch**: **Each active port** (or segment attached to it) is a **separate collision domain**; all ports stay in **1 broadcast domain** (unless split by VLANs).\n" +
          "- **Router**: **Each active interface** is BOTH a **separate collision domain** AND a **separate broadcast domain**.",
        keyDetails: [
          "**Repeaters Regenerate, Not Just Amplify**: Analog amplifiers boost noise too; digital repeaters reconstruct clean square waves.",
          "**Domain Split Summary**: L1 = neither; L2 = **Collision only** (unless VLANs); L3 = **BOTH Collision & Broadcast**.",
          "**ARP Never Crosses a Router**: Layer-2 broadcasts (`FF:FF:FF:FF:FF:FF`) stop at router interfaces — routers use Proxy ARP or next-hop MACs.",
          "**Cut-Through vs Store-and-Forward**: Cut-through forwards after `DA` (fast, propagates CRC errors); Store-and-forward verifies CRC-32 first.",
          "**Loop Prevention**: L2 bridges/switches run **STP (802.1D)** to block redundant loops; L3 routers use **TTL + routing protocols (OSPF/BGP)**.",
          "**Default Gateway vs Protocol Gateway**: Host 'default gateway' = L3 router interface; OSI 'gateway' = L4–L7 protocol translator (distinct from NAT)."
        ],
        workedExample: {
          title: "Counting Collision Domains & Broadcast Domains on a Mixed Topology",
          scenario:
            "Router `R1` has 2 Ethernet interfaces (`fa0/0`, `fa0/1`).\n" +
            "- `fa0/0` connects to Switch `S1`. Switch `S1`'s other 4 active ports connect to: `PC1`, `PC2`, Repeater `Rp1` (leading to `PC3`), and Hub `H1` (leading to `PC4` & `PC5`).\n" +
            "- `fa0/1` connects to Bridge `B1`, whose second port connects to Hub `H2` (leading to `PC6`, `PC7`, `PC8`).\n" +
            "Count Broadcast Domains:\n" +
            "- Router `R1` has **2** active LAN interfaces → **2 Broadcast Domains** (assuming no VLANs on `S1`).\n" +
            "Count Collision Domains:\n" +
            "- On `fa0/0` side (5 active links on `S1`): (1) `R1–S1`, (2) `S1–PC1`, (3) `S1–PC2`, (4) `S1–Rp1–PC3` (`Rp1` does NOT split!), (5) `S1–H1–{PC4,PC5}` (`H1` does NOT split!) = **5**.\n" +
            "- On `fa0/1` side (`B1` splits 2 ports): (6) `R1–B1`, (7) `B1–H2–{PC6,PC7,PC8}` = **2**.",
          expectedOutcome:
            "Total = **2 Broadcast Domains** and **7 Collision Domains**. Always count segments separated by L2/L3 interfaces — never add extra domains for repeaters or hubs!"
        },
        visual: {
          title: "OSI Layer Mapping of Network Interconnection Devices",
          caption: "Higher-layer devices inspect deeper headers, add processing functionality, and break larger failure/traffic domains.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "l1",
                title: "Layer 1 · Physical",
                subtitle: "Repeater & Hub",
                items: ["PDU: Bits", "No addressing", "0 domains split"],
                tone: "dim"
              },
              {
                id: "l2",
                title: "Layer 2 · Data Link",
                subtitle: "Bridge & L2 Switch",
                items: ["PDU: Frames", "48-bit MAC table", "Splits Collision only"],
                tone: "accent"
              },
              {
                id: "l3",
                title: "Layer 3 · Network",
                subtitle: "Router / L3 Switch / NAT",
                items: ["PDU: Packets", "IP prefix (+ port in PAT)", "Splits Collision + Broadcast"],
                tone: "success"
              },
              {
                id: "l7",
                title: "Layer 4–7 · App",
                subtitle: "Protocol Gateway",
                items: ["PDU: Messages", "Translates formats/APIs", "e.g. REST↔gRPC, SIP↔PSTN"],
                tone: "warn"
              }
            ],
            links: [
              { from: "l1", to: "l2", label: "Adds MAC" },
              { from: "l2", to: "l3", label: "Adds IP + TTL" },
              { from: "l3", to: "l7", label: "Protocol Translation" }
            ]
          },
          components: [
            { label: "L1 (Repeater / Hub)", desc: "Regenerates electrical/optical signals; floods all bits blindly across shared collision domain." },
            { label: "L2 (Bridge / Switch)", desc: "Learns Source MACs, isolates collisions per port, and runs STP to prevent broadcast storms." },
            { label: "L3 (Router / NAT)", desc: "Routes packets across subnets using longest-prefix match; blocks L2 broadcasts; NAT translates IP/ports within TCP/IP." },
            { label: "L4–L7 (Protocol Gateway)", desc: "Bridges fundamentally different protocol stacks (e.g., email/telephony/IoT/API formats) by terminating and re-originating sessions." }
          ],
          walkthroughSteps: [
            "Move left to right as headers are stripped and re-evaluated higher up the OSI stack.",
            "L1/L2 devices preserve the IP header untouched; L3 routers decrement TTL and replace the L2 header at every hop.",
            "L7 gateways go furthest: they terminate the entire application payload and re-serialize it for a dissimilar target ecosystem."
          ]
        },
        extraVisuals: [
          {
            title: "Worked Domain-Counting Topology (2 Broadcast, 7 Collision Domains)",
            caption: "Router R1 splits the network into 2 broadcast domains; S1 (5 active links) and B1 (2 segments) create 7 total collision domains.",
            spec: {
              kind: "graph",
              directed: false,
              viewBoxWidth: 700,
              viewBoxHeight: 270,
              nodes: [
                { id: "r1", x: 350, y: 40, label: "R1 (Router)", sub: "2 BD", highlight: "warn" },
                { id: "s1", x: 190, y: 120, label: "S1 (Switch)", sub: "5 CDs", highlight: "accent" },
                { id: "b1", x: 510, y: 120, label: "B1 (Bridge)", sub: "2 CDs", highlight: "accent" },
                { id: "pc1", x: 55, y: 215, label: "PC1", sub: "CD #2" },
                { id: "pc2", x: 145, y: 215, label: "PC2", sub: "CD #3" },
                { id: "rp", x: 235, y: 215, label: "Rp1→PC3", sub: "CD #4 (merged)" },
                { id: "h1", x: 335, y: 215, label: "H1 (PC4,5)", sub: "CD #5 (shared)", highlight: "success" },
                { id: "h2", x: 560, y: 215, label: "H2 (PC6,7,8)", sub: "CD #7 (shared)", highlight: "success" }
              ],
              edges: [
                { from: "r1", to: "s1", weight: "CD #1", highlight: true },
                { from: "r1", to: "b1", weight: "CD #6", highlight: true },
                { from: "s1", to: "pc1", weight: "CD #2" },
                { from: "s1", to: "pc2", weight: "CD #3" },
                { from: "s1", to: "rp", weight: "CD #4" },
                { from: "s1", to: "h1", weight: "CD #5" },
                { from: "b1", to: "h2", weight: "CD #7" }
              ]
            },
            components: [
              { label: "BD #1 vs BD #2", desc: "Router `R1`'s `fa0/0` side (S1 subtree) and `fa0/1` side (B1 subtree) never share L2 broadcasts." },
              { label: "Rp1 & H1/H2", desc: "Repeaters and hubs keep all attached hosts in the SAME single collision domain (`CD #4`, `#5`, `#7`)." }
            ],
            walkthroughSteps: [
              "Count active Router interfaces to find Broadcast Domains: `fa0/0` + `fa0/1` = **2**.",
              "On `fa0/0`, count every active link out of `S1`: `R1–S1`, `S1–PC1`, `S1–PC2`, `S1–Rp1–PC3`, `S1–H1` = **5**.",
              "On `fa0/1`, count both sides of Bridge `B1`: `R1–B1`, `B1–H2` = **2**. Sum = `5 + 2 = 7` Collision Domains."
            ]
          }
        ],
        comparisonTable: {
          title: "Complete Network Device Comparison Matrix",
          headers: ["Device", "OSI Layer", "PDU", "Forwarding Basis", "Splits Collision?", "Splits Broadcast?", "Loop Control", "Duplex / BW"],
          rows: [
            ["Repeater", "L1", "Bit", "None (regenerates)", "No", "No", "N/A", "Half / Shared"],
            ["Hub", "L1", "Bit", "None (floods all ports)", "No", "No", "N/A", "Half / Shared"],
            ["Bridge", "L2", "Frame", "MAC Table (software)", "Yes (per port)", "No", "STP (802.1D)", "Half/Full"],
            ["L2 Switch", "L2", "Frame", "MAC Table (ASIC/CAM)", "Yes (per port)", "No (unless VLAN)", "STP / RSTP", "Full / Dedicated"],
            ["Router", "L3", "Packet", "IP Routing Table (LPM)", "Yes", "Yes", "TTL + OSPF/BGP", "Full / Dedicated"],
            ["NAT / PAT", "L3 / L4", "Packet/Seg", "IP (+ Port) mapping table", "Same as router", "Same as router", "Same as router", "Stateful translation"],
            ["Protocol Gateway", "L4–L7", "Message", "App/Protocol conversion rules", "Yes (terminates L2/L3)", "Yes (terminates L3)", "App-level logic", "Stack translation"]
          ]
        },
        examples: [
          {
            title: "Inspecting L2 MAC Table vs L3 Routing Table on Linux",
            description:
              "Side-by-side read-only view contrasting a Layer-2 switch/bridge forwarding database (`bridge fdb`) with a Layer-3 routing table (`ip route`).",
            language: "bash",
            code: `# Layer-2 Bridge/Switch MAC forwarding database (FDB)
bridge fdb show dev eth0

# Layer-3 Router IP routing table (longest-prefix match)
ip route show`,
            output: `# bridge fdb show dev eth0 (Layer 2 — MAC addresses):
02:42:ac:11:00:02 dev eth0 master br0
02:42:ac:11:00:03 dev eth0 master br0

# ip route show (Layer 3 — IP prefixes & default gateway router):
default via 192.168.10.1 dev eth0 proto static
192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.25
10.20.0.0/16 via 192.168.10.254 dev eth0`
          },
          {
            title: "Collision & Broadcast Domain Counter Utility (Python)",
            description:
              "Quick verification helper modeling router-switch-bridge-hub counts on our worked diagram.",
            language: "python",
            code: `def domain_counts(router_ifaces, l2_switch_active_links, bridge_segments):
    # Each active router interface defines 1 broadcast domain (no VLANs)
    broadcast_domains = router_ifaces
    # Each link/segment terminating at a switch or bridge port = 1 collision domain
    collision_domains = l2_switch_active_links + bridge_segments
    return broadcast_domains, collision_domains

# R1(fa0/0 -> S1 with 5 links; fa0/1 -> B1 with 2 segments)
bd, cd = domain_counts(router_ifaces=2, l2_switch_active_links=5, bridge_segments=2)
print(f"Broadcast Domains = {bd}, Collision Domains = {cd}")`,
            output: `Broadcast Domains = 2, Collision Domains = 7`
          }
        ],
        prosCons: {
          advantages: [
            "Layered specialization keeps LAN switching fast and cheap (L2 ASICs) while reserving heavier logic for routers (L3) and protocol gateways (L7).",
            "Routers contain broadcast storms and link heterogeneous physical technologies (Ethernet, fiber WAN, wireless).",
            "Protocol gateways unlock interoperability between modern APIs/cloud services and legacy telephony or mainframe stacks."
          ],
          disadvantages: [
            "L2 switching loops without STP cause instant exponential broadcast storms that crash switches.",
            "L7 protocol gateways add latency, TLS termination complexity, and become high-value single points of failure if unclustered.",
            "NAT breaks end-to-end IP transparency, complicating peer-to-peer protocols and audit attribution."
          ],
          useCases: [
            "L2 Switch + VLANs: floor-level endpoint access connecting PCs, IP phones, and APs.",
            "Router / L3 Switch: campus core, WAN interconnection, ISP peering, inter-VLAN routing.",
            "L7 Gateway: API Gateways (REST↔gRPC), VoIP SIP↔PSTN trunks, IoT Zigbee↔MQTT bridges."
          ]
        },
        examPoints: [
          "**Classic Domain Trick**: Repeaters and Hubs contribute **0** new collision domains and **0** new broadcast domains.",
          "**ARP Broadcast Limit**: An ARP request reaches every host on a bridged/switched VLAN, then **stops dead at the router**.",
          "**Switch Forwarding Modes**: *Store-and-Forward* (checks CRC-32), *Cut-Through* (checks only 6-byte `DA`), *Fragment-Free* (checks first 64 B).",
          "**NAT vs Protocol Gateway**: NAT/PAT translates IP/port *within TCP/IP* (L3/L4); a true **Gateway** translates *dissimilar protocols* up to L7.",
          "**Host `Default Gateway`**: Colloquially refers to the local **Router** interface IP, not necessarily an L7 protocol converter.",
          "**Repeater vs Amplifier**: Repeaters **regenerate** digital signals without amplifying accumulated noise."
        ],
        quickRevision: [
          {
            id: "cn-gap-dev-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Collision & Broadcast Domains",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Router has 2 active interfaces (`fa0/0`, `fa0/1`). `fa0/0` connects to a Switch with 4 other active ports going to PC1, PC2, a Repeater (to PC3), and a Hub (to PC4 & PC5). `fa0/1` connects to a Bridge whose other port connects to a Hub (to PC6, PC7, PC8). Assuming no VLANs, how many **Broadcast Domains** and **Collision Domains** exist?",
            options: [
              "2 Broadcast Domains, 7 Collision Domains",
              "2 Broadcast Domains, 9 Collision Domains",
              "1 Broadcast Domain, 7 Collision Domains",
              "7 Broadcast Domains, 11 Collision Domains"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Router has 2 active interfaces → **2** broadcast domains. `S1` isolates 5 segments (`R–S1`, `S1–PC1`, `S1–PC2`, `S1–Rp–PC3`, `S1–H1`) and `B1` isolates 2 segments (`R–B1`, `B1–H2`) → **7** collision domains.",
              "Incorrect: Miscounts Repeater or Hub ports as separate collision domains — hubs and repeaters NEVER split collision domains.",
              "Incorrect: A router ALWAYS splits broadcast domains per active interface.",
              "Incorrect: Switches and bridges do NOT split broadcast domains (unless VLANs are configured)."
            ],
            answer: "2 Broadcast Domains, 7 Collision Domains",
            explanation:
              "Count broadcast domains by counting active router interfaces (2). Count collision domains by counting distinct segments bounded by switch/bridge/router ports (`5 + 2 = 7`)."
          },
          {
            id: "cn-gap-dev-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Protocol Gateway vs NAT/Router",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An enterprise deploys a device that receives public HTTPS REST/JSON requests, validates OAuth tokens, and converts them into internal gRPC/Protobuf RPC calls to microservices. Which OSI-level device category best describes this component?",
            options: [
              "Layer-1 Repeater",
              "Layer-2 Learning Bridge",
              "Basic IP Router / NAT box",
              "Layer-7 Protocol Gateway (API Gateway)"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: Repeaters operate strictly on physical electrical/optical bits.",
              "Incorrect: Bridges inspect only MAC addresses in Layer-2 frames.",
              "Incorrect: Routers/NAT rewrite L2 headers and IP/port fields within TCP/IP — they do not parse JSON or re-encode it into Protobuf/gRPC.",
              "Correct: Terminating one application protocol (REST/JSON) and translating payloads into a dissimilar protocol (gRPC/Protobuf) is the exact role of a Layer-7 protocol gateway."
            ],
            answer: "Layer-7 Protocol Gateway (API Gateway)",
            explanation:
              "True protocol gateways perform deep stack translation across dissimilar application protocols and message encodings — unlike a home 'default gateway' (router) or NAT."
          },
          {
            id: "cn-gap-dev-q3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Switch Forwarding Modes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which Layer-2 switch forwarding method achieves the **lowest switching latency** while carrying the risk of forwarding **corrupted/runt frames**?",
            options: [
              "Store-and-Forward",
              "Cut-Through",
              "Fragment-Free",
              "Longest-Prefix Match"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Store-and-Forward buffers the entire frame and verifies CRC-32, giving the *highest* latency and best error filtering.",
              "Correct: Cut-Through begins transmitting immediately after reading the 6-byte Destination MAC — ultra-low latency, zero CRC-32 verification before forwarding.",
              "Incorrect: Fragment-Free buffers the first 64 bytes specifically to drop collision runt fragments before forwarding.",
              "Incorrect: Longest-Prefix Match is a Layer-3 IP routing table lookup algorithm, not an L2 switch forwarding mode."
            ],
            answer: "Cut-Through",
            explanation:
              "Switching trade-off: Cut-Through (6 B, fastest, forwards errors) → Fragment-Free (64 B, drops runts) → Store-and-Forward (full frame, verifies CRC-32)."
          },
          {
            id: "cn-gap-dev-q4",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "ARP Broadcast Behavior",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Host A (`10.1.0.5/24`) sends an Ethernet ARP broadcast (`FF:FF:FF:FF:FF:FF`) across a network containing a Hub, an L2 Switch (all ports in VLAN 1), and a Router (`10.1.0.1` / `10.2.0.1`). Which device(s) forward that broadcast?",
            options: [
              "Only the Router forwards it to `10.2.0.0/24`.",
              "Both the Hub and the L2 Switch flood it inside `10.1.0.0/24`; the Router stops it.",
              "Only the Hub floods it; the L2 Switch drops all broadcasts.",
              "None of the three; broadcasts must be unicast by DHCP first."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Routers block Layer-2 broadcasts by design to prevent network-wide broadcast storms.",
              "Correct: Hubs flood everything physically and L2 switches flood `FF:FF:FF:FF:FF:FF` out all other ports in the same VLAN; the Router terminates the broadcast at the L3 boundary.",
              "Incorrect: L2 switches *always* flood broadcasts within the same VLAN.",
              "Incorrect: ARP broadcasts work directly at Layer 2 without DHCP involvement."
            ],
            answer: "Both the Hub and the L2 Switch flood it inside `10.1.0.0/24`; the Router stops it.",
            explanation:
              "Layer-1 and Layer-2 devices (within one VLAN) propagate broadcasts; Layer-3 routers terminate broadcast domains."
          },
          {
            id: "cn-gap-dev-q5",
            type: "Assertion-Reasoning",
            difficulty: "Beginner",
            subtopic: "Hub vs Switch Bandwidth",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Connecting 10 PCs to a 100 Mbps L2 Switch gives far higher aggregate throughput than connecting them to a 100 Mbps Hub.\nReason (R): A Hub forces all 10 PCs to share a single half-duplex 100 Mbps collision domain, whereas a Switch provides dedicated full-duplex links so multiple non-conflicting pairs can transmit simultaneously.",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements are accurate and (R) directly explains why a 10-port full-duplex 100 Mbps switch can deliver up to 1,000 Mbps aggregate directional throughput vs <100 Mbps on a hub.",
              "Incorrect: (R) is the exact causal explanation of (A).",
              "Incorrect: (R) is completely true.",
              "Incorrect: (A) is completely true."
            ],
            answer: "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
            explanation:
              "Switches micro-segment collision domains down to a single port and allow parallel backplane transfers in full duplex."
          }
        ]
      }
    ]
  }
];

export const SEC_SEBI_GAPS_TOPICS: CoreCSTopic[] = [
  {
    id: "sec-t-sdlc-security",
    title: "Software Development Security (SSDLC & Secure Coding)",
    moduleId: "sec-mod-ops",
    moduleTitle: "Module 5 · SecOps, Auditing & Governance",
    summary:
      "Embedding security from day one across every SDLC phase: shift-left governance, STRIDE threat modeling, OWASP ASVS levels, SAST/DAST/IAST/SCA tooling, and defensive secure coding practices.",
    concepts: [
      {
        id: "sec-gap-ssdlc",
        title: "Secure SDLC (SSDLC), Threat Modeling, OWASP ASVS, SAST/DAST/SCA & Secure Coding",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Application & Development Security",
        phaseAlignment: "Phase I",
        syllabusTags: ["Cyber Security (10%)", "SSDLC", "OWASP ASVS", "Secure Coding"],
        definition:
          "**Secure Software Development Life Cycle (SSDLC)** integrates security requirements, threat modeling, automated testing, and hardening gates into **every phase** of software engineering rather than bolting on a penetration test right before release (**\"Shift-Left Security\"**). Standards like **OWASP ASVS** define measurable verification levels, while **SAST, DAST, IAST, and SCA** provide complementary layers of defect discovery.",
        whyItExists:
          "Fixing a design flaw discovered during architecture review costs orders of magnitude less than patching a live production breach with regulatory penalties, downtime, and emergency rollbacks. Most critical web and financial-sector incidents originate from preventable engineering gaps: missing authorization checks, unsafe query construction, leaked credentials, outdated open-source dependencies, and unchecked memory buffers.",
        howItWorks:
          "### 1. Security Embedded Across Every SDLC Phase\n" +
          "1. **Requirements**: Define security user stories, data classification, privacy/regulatory mandates, and **abuse cases**.\n" +
          "2. **Design & Architecture**: Apply defense-in-depth, least privilege, trust-boundary diagrams, and **STRIDE Threat Modeling**.\n" +
          "3. **Implementation**: Secure coding guidelines, peer code review, **pre-commit secret scanning**, IDE linters, and **SCA** dependency checks.\n" +
          "4. **Verification / Testing**: **SAST**, **IAST**, **DAST**, API auth testing, and **OWASP ASVS** release gates before promotion.\n" +
          "5. **Deployment & Release**: Signed artifacts, immutable CI/CD pipelines, **SBOM (Software Bill of Materials)** archival, IaC hardening, least-privilege IAM roles.\n" +
          "6. **Operations & Maintenance**: Runtime monitoring, timely patch SLAs, incident feedback loops feeding new requirements.\n\n" +
          "### 2. Threat Modeling with STRIDE\n" +
          "Systematic brainstorming across each component & data flow (6 high-level threat categories):\n" +
          "- **S — Spoofing** (*violates Authentication*) → Counter: MFA, mTLS, strong signed tokens.\n" +
          "- **T — Tampering** (*violates Integrity*) → Counter: Digital signatures, HMACs, checksums, parameterized DB writes.\n" +
          "- **R — Repudiation** (*violates Non-Repudiation*) → Counter: Immutable signed audit logs with UTC timestamps.\n" +
          "- **I — Information Disclosure** (*violates Confidentiality*) → Counter: TLS 1.3, encryption at rest, masked logs.\n" +
          "- **D — Denial of Service** (*violates Availability*) → Counter: Rate limiting, timeouts, quotas, autoscaling.\n" +
          "- **E — Elevation of Privilege** (*violates Authorization*) → Counter: Server-side RBAC/ABAC checks, least privilege.\n\n" +
          "### 3. OWASP ASVS (Application Security Verification Standard)\n" +
          "Provides a testable checklist across 3 assurance tiers:\n" +
          "- **Level 1 (First Steps / Opportunistic)**: Minimum baseline defensible via basic automated checks and light testing — low-risk public sites.\n" +
          "- **Level 2 (Standard)**: **Recommended default** for applications handling sensitive user, PII, or business/financial data (typical enterprise/BFSI apps).\n" +
          "- **Level 3 (Advanced)**: Highest rigor for critical infrastructure, high-value clearing/trading platforms, and medical/defense systems.\n\n" +
          "### 4. Application Security Testing Tools (`SAST` / `DAST` / `IAST` / `SCA`)\n" +
          "- **SAST (Static AST — White-Box)**: Scans source code/bytecode *without running* the app; runs early in IDE/PR; spots unsafe sinks, hardcoded secrets, missing checks; higher false-positive rate.\n" +
          "- **DAST (Dynamic AST — Black-Box)**: Probes a *running* staging/test instance over HTTP/APIs without source visibility; verifies runtime headers, TLS, session/auth behavior, misconfigurations.\n" +
          "- **IAST (Interactive AST — Gray-Box)**: Places an instrumentation agent *inside* the running runtime during QA/integration tests; correlates HTTP inputs with live code paths → lower false positives and exact line traces.\n" +
          "- **SCA (Software Composition Analysis)**: Inventories third-party/open-source libraries, generates **SBOM** (CycloneDX/SPDX), flags known vulnerable versions and restrictive software licenses.\n\n" +
          "### 5. Five Pillars of Defensive Secure Coding\n" +
          "1. **Allow-List Input Validation**: Enforce strict server-side type, length, format, and business-range checks (never rely solely on client JS!).\n" +
          "2. **Parameterized Queries (Prepared Statements)**: Separate SQL command structure from untrusted data parameters so user input is always treated as data, never executable syntax.\n" +
          "3. **Context-Aware Output Encoding & CSP**: Encode output for the target sink (HTML body, attribute, JS, URL) and pair with a strict Content-Security-Policy header.\n" +
          "4. **Secrets Management**: Keep API keys, DB passwords, and signing keys *out* of Git/source/container images; inject via KMS/Vault or short-lived workload identities, backed by rotation and secret scanning.\n" +
          "5. **Memory Safety**: Prefer memory-safe runtimes (Java, Python, Go, Rust). In C/C++, replace unbounded string/copy calls with explicit size-checked APIs, validate array indices, and enable compiler/OS protections (stack canaries, ASLR, DEP/NX).",
        keyDetails: [
          "**Shift-Left Economics**: A defect fixed in design/requirements costs a tiny fraction of fixing the same flaw in production.",
          "**STRIDE Mnemonic**: `S`→AuthN, `T`→Integrity, `R`→Non-repudiation, `I`→Confidentiality, `D`→Availability, `E`→AuthZ.",
          "**OWASP ASVS Default**: Use **L2** for financial/sensitive data apps; **L3** for mission-critical settlement/infrastructure systems.",
          "**SAST vs DAST Timing**: Run **SAST + SCA** on every pull request (no running app required); run **DAST/IAST** on a deployed staging build.",
          "**SBOM & SCA Scope**: SAST checks *your own code*; **SCA** checks *third-party open-source dependencies* and licensing risk.",
          "**Parameterized Queries**: Bind values separately from SQL grammar — string escaping alone is brittle and error-prone.",
          "**Memory Safety Controls**: Bounds checking + safe languages (`Java`/`Rust`) + OS mitigations (`ASLR`, `DEP`, stack canaries)."
        ],
        workedExample: {
          title: "Selecting SSDLC Gates for a Broker Trade-Order API",
          scenario:
            "A capital-market firm builds a Java/Spring REST API processing investor trade orders and holding PII plus bank mandates.\n" +
            "1. **ASVS Tier Selection**: Choose **OWASP ASVS Level 2** (upgrading critical order-matching & signing modules toward **Level 3**).\n" +
            "2. **Design (STRIDE)**: Highlight *Spoofing* (require strong MFA + short-lived tokens), *Tampering* (digital order signing + parameterized queries), *Repudiation* (append-only UTC trade log), and *Elevation of Privilege* (verify account ownership server-side on every order ID).\n" +
            "3. **CI/CD Gates**: Pre-commit secret scanner + PR-time **SAST** & **SCA** (fails build on high-severity dependency flaws, emits SBOM) + staging **IAST** during integration tests + nightly **DAST** verifying TLS, CORS, and security headers.",
          expectedOutcome:
            "Defects are caught at the cheapest matching layer: custom-code bugs in PRs (SAST), vulnerable libraries before merge (SCA), and header/session misconfigurations before production (DAST/IAST)."
        },
        visual: {
          title: "Shift-Left SSDLC Pipeline & Automated Security Gates",
          caption: "Security verification runs continuously from initial requirements through operations rather than waiting for a final pre-launch test.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "req",
                title: "1. Req & Design",
                subtitle: "Lowest Cost to Fix",
                items: ["Security user stories", "STRIDE Threat Model", "OWASP ASVS target"],
                tone: "success"
              },
              {
                id: "code",
                title: "2. Build / PR",
                subtitle: "Static Gates",
                items: ["Secure coding review", "SAST + Secret Scan", "SCA + SBOM"],
                tone: "accent"
              },
              {
                id: "test",
                title: "3. Test / Staging",
                subtitle: "Dynamic Gates",
                items: ["IAST (QA agent)", "DAST (black-box)", "ASVS verification"],
                tone: "warn"
              },
              {
                id: "ops",
                title: "4. Deploy & Ops",
                subtitle: "Runtime Defense",
                items: ["Vault/KMS secrets", "Signed releases & IaC", "Patch SLA & logs"],
                tone: "neutral"
              }
            ],
            links: [
              { from: "req", to: "code", label: "Design Spec" },
              { from: "code", to: "test", label: "Clean Build" },
              { from: "test", to: "ops", label: "Release Gate" },
              { from: "ops", to: "req", label: "Feedback Loop" }
            ]
          },
          components: [
            { label: "Req & Design Gate", desc: "Establishes ASVS tier and catches missing auth/crypto requirements before a single line of code is written." },
            { label: "Build / PR Gate", desc: "SAST scans proprietary code, SCA scans open-source dependencies, and secret scanners stop leaked credentials from entering Git." },
            { label: "Test / Staging Gate", desc: "IAST and DAST inspect live HTTP behavior, headers, session handling, and runtime configuration." },
            { label: "Deploy & Ops", desc: "Protects runtime secrets via KMS/Vault and feeds production findings back into future requirements." }
          ],
          walkthroughSteps: [
            "Define threat boundaries with STRIDE and pick ASVS L1/L2/L3 during planning.",
            "Block PR merges containing hardcoded secrets, severe SAST flaws, or unpatched third-party libraries via SCA.",
            "Verify running staging behavior using IAST/DAST before signing and releasing artifacts to production."
          ]
        },
        extraVisuals: [
          {
            title: "Cost-of-Fix Progression Across SDLC Phases",
            caption: "Illustrative industry pattern: catching a flaw during Design saves exponential rework compared to post-release remediation.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Phase 1 · Design / Threat Model",
                  statusNote: "Relative effort: ~1× — update diagram & requirements before coding.",
                  cells: [{ label: "1× Design Fix", highlight: "success" }]
                },
                {
                  stepTitle: "Phase 2 · Development / PR (SAST & SCA)",
                  statusNote: "Relative effort: ~5× — developer edits branch locally before merge.",
                  cells: [{ label: "5× PR Fix", highlight: "accent" }]
                },
                {
                  stepTitle: "Phase 3 · Staging QA (DAST & IAST)",
                  statusNote: "Relative effort: ~15× — triage, re-build, regression test cycle.",
                  cells: [{ label: "15× QA Fix", highlight: "warn" }]
                },
                {
                  stepTitle: "Phase 4 · Production Incident",
                  statusNote: "Relative effort: ~50–100× — emergency hotfix, breach notice, regulatory impact.",
                  cells: [{ label: "50–100× Prod Fix", highlight: "error" }]
                }
              ]
            },
            components: [
              { label: "Shift-Left Principle", desc: "Moving verification earlier shrinks both rework effort and blast radius." },
              { label: "Defense-in-Depth", desc: "Even with shift-left checks, late gates (DAST + runtime hardening) catch config errors invisible in source." }
            ],
            walkthroughSteps: [
              "Address architectural flaws (missing AuthZ, repudiation gaps) during Design (~1× cost).",
              "Automate PR checks so developers receive instant feedback while context is fresh (~5× cost).",
              "Treat production patching as the last safety net rather than the primary defect finder (~50–100× cost)."
            ]
          }
        ],
        comparisonTable: {
          title: "Application Security Testing Comparison (SAST vs DAST vs IAST vs SCA)",
          headers: ["Tool Type", "Testing Style", "What It Inspects", "App Running?", "Primary Strengths", "Key Limitation"],
          rows: [
            ["SAST", "White-box", "Custom source / bytecode", "No (static)", "Early PR feedback; exact file/line pinpointing", "Higher false positives; misses runtime/env config"],
            ["DAST", "Black-box", "HTTP/API endpoints", "Yes (staging)", "Language-agnostic; finds headers/auth/config flaws", "No source line trace; slower full-crawl scans"],
            ["IAST", "Gray-box", "Instrumented runtime", "Yes (QA tests)", "Combines request & dataflow; low false positives", "Requires language agent & good QA test coverage"],
            ["SCA", "Inventory", "3rd-party libs / SBOM", "No (manifest)", "Tracks OSS known flaws & license obligations", "Does not analyze your custom business logic"]
          ]
        },
        examples: [
          {
            title: "Defensive Parameterized Query & Input Validation (Java)",
            description:
              "Replaces risky string concatenation with a strict allow-list validation check and `PreparedStatement` binding so user input is treated strictly as data.",
            language: "java",
            code: `import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.regex.Pattern;

public class SafeAccountLookup {
    private static final Pattern ACCOUNT_ID = Pattern.compile("^[A-Z]{2}[0-9]{6}$");

    public String findHolder(Connection conn, String accountId) throws SQLException {
        // 1. Server-side allow-list validation (reject malformed inputs early)
        if (accountId == null || !ACCOUNT_ID.matcher(accountId).matches()) {
            throw new IllegalArgumentException("Invalid account identifier format");
        }

        // 2. Parameterized query: SQL grammar stays strictly separate from data
        String sql = "SELECT holder_name FROM accounts WHERE account_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getString("holder_name") : null;
            }
        }
    }
}`,
            output: `findHolder(conn, "AB102938") -> "Asha Verma"
findHolder(conn, "bad-input") -> IllegalArgumentException: Invalid account identifier format`
          },
          {
            title: "Memory-Safe Bounds-Checked String Copy (C)",
            description:
              "Illustrates replacing unbounded buffer copying with explicit destination capacity checks (`snprintf`) and null-termination guarantees.",
            language: "c",
            code: `#include <stdio.h>

int format_label(char *dest, size_t dest_cap, const char *user_tag) {
    if (dest == NULL || dest_cap == 0 || user_tag == NULL) {
        return -1;
    }
    // snprintf writes at most (dest_cap - 1) bytes and always null-terminates
    int needed = snprintf(dest, dest_cap, "USER:%s", user_tag);
    if (needed < 0 || (size_t)needed >= dest_cap) {
        return -2; // Truncation detected: reject or handle safely
    }
    return 0;
}

int main(void) {
    char buf[16];
    int rc = format_label(buf, sizeof(buf), "asha_01");
    printf("rc=%d buf='%s'\\n", rc, buf);
    return 0;
}`,
            output: `rc=0 buf='USER:asha_01'`
          }
        ],
        prosCons: {
          advantages: [
            "Dramatically lowers remediation cost and security debt by blocking flaws before deployment.",
            "Produces auditable compliance evidence (STRIDE models, SBOMs, ASVS sign-offs, CI gate logs).",
            "Combines automated coverage (SAST/SCA/DAST) with human judgment (threat modeling, peer review)."
          ],
          disadvantages: [
            "Poorly tuned SAST tools generate noisy false positives that cause developer fatigue if unprioritized.",
            "Initial setup of threat modeling, Vault/KMS, and CI security gates slows tiny prototype sprints.",
            "Tools alone cannot replace human design reviews for subtle business-logic flaws (e.g., broken workflow order)."
          ],
          useCases: [
            "BFSI / capital-market web portals, payment switches, and trading APIs (ASVS L2/L3).",
            "Regulated DevSecOps CI/CD pipelines requiring signed SBOMs and zero leaked secrets.",
            "Legacy C/C++ gateway maintenance transitioning toward bounds-checked APIs or memory-safe languages."
          ]
        },
        examPoints: [
          "**STRIDE Mapping**: *Spoofing*→AuthN, *Tampering*→Integrity, *Repudiation*→Non-repudiation, *Info Disclosure*→Confidentiality, *DoS*→Availability, *Elevation*→AuthZ.",
          "**OWASP ASVS Levels**: **L1** basic/opportunistic; **L2** standard (sensitive/financial apps); **L3** critical high-assurance systems.",
          "**SAST = White-box static** (custom source, early); **DAST = Black-box dynamic** (running app, headers/config); **IAST = Gray-box agent**; **SCA = 3rd-party dependencies/SBOM**.",
          "**Parameterized Queries**: Primary defense keeping SQL syntax structurally isolated from data inputs.",
          "**Secrets Hygiene**: Zero hardcoded credentials in source/Git; store in KMS/Vault and enforce automated secret scanning.",
          "**Memory Safety**: Bounds checking (`snprintf`), safe languages (`Java`/`Rust`), plus stack canaries / ASLR / DEP."
        ],
        quickRevision: [
          {
            id: "sec-gap-ssdlc-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "STRIDE Threat Modeling",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the STRIDE threat modeling framework, which category directly targets **Non-Repudiation**, and what is its primary architectural control?",
            options: [
              "Spoofing — Multi-factor authentication",
              "Tampering — TLS transport encryption",
              "Repudiation — Immutable, time-synchronized audit logging with cryptographic signing",
              "Information Disclosure — Rate limiting"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Spoofing targets **Authentication** (impersonating identity), not Non-Repudiation.",
              "Incorrect: Tampering targets **Integrity** (modifying data in transit/rest).",
              "Correct: Repudiation occurs when a user denies performing an action; immutable, signed, NTP-synced audit trails provide Non-Repudiation.",
              "Incorrect: Information Disclosure targets **Confidentiality**, and rate limiting mitigates **Denial of Service**."
            ],
            answer: "Repudiation — Immutable, time-synchronized audit logging with cryptographic signing",
            explanation:
              "Each STRIDE threat maps 1-to-1 to a violated security property: S→AuthN, T→Integrity, R→Non-repudiation, I→Confidentiality, D→Availability, E→AuthZ."
          },
          {
            id: "sec-gap-ssdlc-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "SAST vs DAST vs IAST vs SCA",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A security team wants to identify (1) outdated open-source npm/Maven libraries with known flaws in their CI pipeline and (2) insecure HTTP response headers on the live staging server. Which pair of tools is the RIGHT fit?",
            options: [
              "(1) DAST, (2) SAST",
              "(1) SCA, (2) DAST",
              "(1) SAST, (2) SCA",
              "(1) IAST, (2) SAST"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: DAST probes running apps (not dependency manifests), and SAST reads source code (not live runtime HTTP server headers).",
              "Correct: **SCA** scans dependency manifests and generates SBOMs to flag vulnerable third-party libraries; **DAST** probes the running staging server to detect runtime header/TLS/config issues.",
              "Incorrect: SAST checks *first-party* custom source code, not third-party OSS catalogs, and SCA doesn't inspect HTTP headers.",
              "Incorrect: Neither targets live uninstrumented header scans or manifest SBOM auditing directly as well as SCA + DAST."
            ],
            answer: "(1) SCA, (2) DAST",
            explanation:
              "Match the tool to the artifact: custom source code → SAST; open-source dependencies/SBOM → SCA; running black-box HTTP endpoint → DAST; instrumented QA flow → IAST."
          },
          {
            id: "sec-gap-ssdlc-q3",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "OWASP ASVS Levels",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A regulated broker is building a customer-facing web application that handles KYC documents, bank mandates, and securities orders. Which **OWASP ASVS** verification level is the standard recommended baseline?",
            options: [
              "Level 0 (No verification required)",
              "Level 1 (Opportunistic basic check only)",
              "Level 2 (Standard for sensitive business/financial data)",
              "OWASP ASVS applies only to native C++ kernels, not web apps"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: ASVS defines Levels 1, 2, and 3 — there is no Level 0.",
              "Incorrect: Level 1 is intended for low-risk applications where minimal sensitive data is processed.",
              "Correct: OWASP ASVS Level 2 is the recommended standard for applications processing sensitive customer, PII, or financial transaction data (with Level 3 reserved for the most critical infrastructure).",
              "Incorrect: ASVS is specifically designed for web applications and APIs."
            ],
            answer: "Level 2 (Standard for sensitive business/financial data)",
            explanation:
              "ASVS scales assurance proportionally to risk: L1 basic public apps → L2 sensitive/financial apps → L3 critical high-assurance platforms."
          },
          {
            id: "sec-gap-ssdlc-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Secure Coding — Database Queries",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A code review flags `String sql = \"SELECT * FROM orders WHERE id = '\" + id + \"'\";` in a Java service. What is the single most effective fix?",
            options: [
              "Move the same string concatenation into a client-side JavaScript check.",
              "Replace concatenation with a parameterized `PreparedStatement` using `?` placeholders plus server-side allow-list validation.",
              "Convert `sql` to uppercase letters before calling `executeQuery()`.",
              "Hide the SQL query text inside a `.properties` file and keep concatenating `id`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Client-side validation is easily bypassed by any direct HTTP client and still builds an unsafe query on the server.",
              "Correct: Parameterized queries keep SQL grammar strictly separated from untrusted data parameters, while allow-list validation rejects malformed input early.",
              "Incorrect: SQL keywords are case-insensitive; uppercasing changes zero security properties.",
              "Incorrect: Storing the template externally still concatenates untrusted input directly into executable SQL syntax."
            ],
            answer: "Replace concatenation with a parameterized `PreparedStatement` using `?` placeholders plus server-side allow-list validation.",
            explanation:
              "Structural separation (prepared statements/bound parameters) ensures untrusted input is never parsed as SQL control syntax."
          },
          {
            id: "sec-gap-ssdlc-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Shift-Left & Memory Safety",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Performing automated SAST and secret scanning inside every pull request reduces overall software remediation cost.\nReason (R): Catching defects during coding prevents faulty changes from propagating into staging, production hotfixes, and incident responses.",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements accurately capture Shift-Left economics, and (R) explains precisely why early automated feedback slashes cost.",
              "Incorrect: (R) directly explains (A).",
              "Incorrect: (R) is clearly true.",
              "Incorrect: (A) is clearly true."
            ],
            answer: "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
            explanation:
              "Early automated gates resolve flaws while developer context is fresh, avoiding expensive downstream triage and production emergencies."
          }
        ]
      }
    ]
  },
  {
    id: "sec-t-audits",
    title: "Network & Systems Auditing",
    moduleId: "sec-mod-ops",
    moduleTitle: "Module 5 · SecOps, Auditing & Governance",
    summary:
      "Independent assurance techniques verifying real infrastructure against security policy: Network Audit (topology, ports, firewall rules, packet/flow logs) and Systems Audit (CIS Benchmarks, privilege review, FIM, audit trails, and CAATs).",
    concepts: [
      {
        id: "sec-gap-network-audit",
        title: "Network Audit: Topology, Port/Service, Firewall Rule & Packet Log Auditing",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "IT & Network Security Auditing",
        phaseAlignment: "Phase I",
        syllabusTags: ["Cyber Security (10%)", "Network Audit", "Firewall Audit", "Log Analysis"],
        definition:
          "A **Network Audit** is a systematic, evidence-driven assessment of an organization's network architecture, exposed services, firewall rulebases, and traffic/log records to verify compliance with security policy (least privilege, segmentation, encryption-in-transit) and detect misconfigurations or unauthorized assets — **never** relying on documentation alone.",
        whyItExists:
          "Networks drift constantly: temporary firewall exceptions never get removed, rogue wireless routers appear in branch offices, plaintext services get left listening after maintenance, and flat LANs let a single compromised host reach core databases. Independent network auditing catches these hidden exposure gaps before an incident occurs.",
        howItWorks:
          "### 1. Audit Types & Scoping\n" +
          "- **Passive Observation** (read-only config dumps, NetFlow, SPAN/mirror packet captures, logs) vs **Authorized Active Assessment** (approved port/service verification within written Rules of Engagement — never disrupts trading/production uptime).\n" +
          "- **Internal Audit** (independent internal team) vs **External / Independent Audit** (certified third-party assurance for SEBI/RBI/ISO 27001).\n\n" +
          "### 2. Phase A — Topology & Asset Inventory Audit\n" +
          "- Compare the **approved logical/physical network diagram** against live neighbor/routing tables (`lldp`, `ip route`, switch port status).\n" +
          "- Check **network segmentation**: strict **DMZ** isolation for public apps (no direct Internet → internal DB path), separate VLANs for management (OOB), user LAN, servers, and backups.\n" +
          "- Identify **single points of failure** (unclustered firewalls/core links) and **shadow IT / rogue devices** (unapproved APs, dual-homed hosts bypassing the firewall).\n\n" +
          "### 3. Phase B — Port & Service Exposure Audit\n" +
          "- Reconcile actual listening TCP/UDP sockets on servers and perimeter edges against an **approved Service Matrix**.\n" +
          "- Flag legacy cleartext services (**Telnet/23, FTP/21, HTTP/80, SNMPv1/v2c**) and replace with encrypted equivalents (**SSH/22, SFTP/TLS, HTTPS/443, SNMPv3**).\n" +
          "- Confirm internal-only services (e.g., databases, admin panels) bind to internal/loopback interfaces — never `0.0.0.0` on public zones.\n\n" +
          "### 4. Phase C — Firewall Rulebase Audit\n" +
          "Remember firewalls evaluate rules **top-down, first-match-wins**:\n" +
          "- **Shadowed Rule**: An earlier, broader rule matches all traffic intended for a later, narrower rule — making the later rule dead/unreachable (huge trap when a broad `ALLOW` sits *above* a specific `DENY`!).\n" +
          "- **Redundant Rule**: Duplicates the same effect as another rule; adds clutter and maintenance error.\n" +
          "- **Overly Permissive Rule**: Uses `ANY → ANY` source/dest/port instead of strict least privilege.\n" +
          "- **Stale / Unused Rule**: Zero hit-count over an audit cycle or missing/expired change-ticket justification.\n" +
          "- **Implicit/Explicit Default Deny & Egress Filtering**: Verify the final rule is **explicit `DENY ANY` with logging**, and confirm **outbound (egress)** rules restrict servers from initiating arbitrary connections to the Internet.\n\n" +
          "### 5. Phase D — Packet & Flow Log Auditing\n" +
          "- **NetFlow / IPFIX**: Lightweight metadata records (src/dst IP, ports, protocol, bytes, timestamps) ideal for spotting unexpected lateral flows or bulk exfiltration spikes.\n" +
          "- **Full Packet Capture (pcap)**: Deep protocol inspection (e.g., confirming TLS version, absence of plaintext credentials) — scoped carefully due to privacy and storage volume.\n" +
          "- **Evidence Integrity**: Enforce **NTP/UTC time synchronization** across all firewalls, routers, and log collectors (otherwise correlating logs across devices breaks!), plus **centralized append-only/WORM log forwarding**.",
        keyDetails: [
          "**First-Match Evaluation**: Always inspect firewall rules top-to-bottom — a narrow `DENY` *below* a broad `ALLOW` is completely **shadowed** and ineffective!",
          "**Default-Deny + Logging**: End every ACL/firewall chain with an explicit `DENY ALL + LOG` rule for audit visibility.",
          "**Egress Controls Matter**: Auditing only *inbound* rules misses unauthorized outbound data flows and command callbacks.",
          "**Documentation ≠ Reality**: Always cross-check written diagrams against live config exports, ARP/route tables, and listening sockets.",
          "**Time Sync Rule**: Without **NTP (UTC)** synchronized across network devices, timeline reconstruction during an audit is unreliable.",
          "**Read-Only Evidence Preservation**: Prefer read-only exports and hashed snapshots so auditors never accidentally alter production state."
        ],
        workedExample: {
          title: "Spotting a Shadowed Rule in a Top-Down Firewall Rulebase",
          scenario:
            "Inspect this DMZ firewall chain (top-down, first-match-wins):\n" +
            "- **Rule 1**: `ALLOW tcp  10.10.0.0/24  →  10.20.0.0/24  port ANY` *(hits: 148,920)*\n" +
            "- **Rule 2**: `DENY  tcp  10.10.0.0/24  →  10.20.0.50    port 22` *(hits: 0)*\n" +
            "- **Rule 3**: `ALLOW tcp  10.10.0.15    →  10.20.0.50    port 443` *(hits: 0)*\n" +
            "- **Rule 4**: `DENY  any  ANY           →  ANY           port ANY  [LOG]` *(hits: 9,412)*\n" +
            "Trace a packet from `10.10.0.10` to `10.20.0.50:22`:\n" +
            "- `Rule 1` matches first (`10.10.0.10 ∈ 10.10.0.0/24`, `10.20.0.50 ∈ 10.20.0.0/24`, port `ANY`) → **ALLOWED**! `Rule 2` (the SSH deny!) is **100% shadowed** and never fires!",
          expectedOutcome:
            "Reorder **most specific rules above general rules**: place `DENY port 22` and explicit least-privilege `ALLOW port 443` **above** any broader subnet rule, remove the overly permissive `port ANY` allow, and tie each remaining rule to an approved change ticket."
        },
        visual: {
          title: "Firewall Rulebase Audit: Before vs After Cleanup",
          caption: "Eliminating shadowed, overly permissive, and stale rules restores top-down least-privilege enforcement.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Before Audit (Misconfigured Top-Down Rulebase)",
            beforeHeaders: ["#", "Action", "Src → Dst", "Port", "Hits", "Audit Finding"],
            beforeRows: [
              ["1", "ALLOW", "10.10.0.0/24 → 10.20.0.0/24", "ANY", "148,920", "Overly permissive (shadows #2/#3!)"],
              ["2", "DENY", "10.10.0.0/24 → 10.20.0.50", "22", "0", "Shadowed (unreachable!)"],
              ["3", "ALLOW", "10.10.0.15 → 10.20.0.50", "443", "0", "Redundant / shadowed"],
              ["4", "ALLOW", "10.99.5.5 → ANY", "23", "0", "Stale legacy Telnet (no ticket!)"],
              ["5", "DENY", "ANY → ANY", "ANY", "9,412", "Good explicit default-deny + LOG"]
            ],
            afterTitle: "After Audit (Remediated Least-Privilege Rulebase)",
            afterTables: [
              {
                name: "Specific-First Ordered Rules with Change-Ticket Ownership",
                headers: ["#", "Action", "Src → Dst", "Port", "Ticket"],
                rows: [
                  ["1", "DENY [LOG]", "10.10.0.0/24 → 10.20.0.50", "22", "SEC-401"],
                  ["2", "ALLOW", "10.10.0.15 → 10.20.0.50", "443", "CHG-218"],
                  ["3", "DENY [LOG]", "ANY → ANY", "ANY", "BASELINE"]
                ]
              }
            ]
          },
          components: [
            { label: "Shadowed Rule (#2)", desc: "Because Rule #1 matches `ANY` port for the entire subnet, Rule #2 never evaluates (`hits = 0`)." },
            { label: "Stale Rule (#4)", desc: "Zero hit-count legacy Telnet rule lacking change-ticket authorization — prime candidate for removal." },
            { label: "Specific-First Order", desc: "Remediated table places explicit denies/allows ahead of the default `DENY ANY [LOG]` catch-all." }
          ],
          walkthroughSteps: [
            "Export the live firewall rulebase together with packet hit counters and approved change tickets.",
            "Test rule ordering top-down for shadowing, redundancy, `ANY-ANY` breadth, and zero-hit stale entries.",
            "Remove legacy plaintext rules (e.g., Telnet), reorder specific rules first, confirm egress filtering, and verify `DENY ANY [LOG]` at the bottom."
          ]
        },
        extraVisuals: [
          {
            title: "Segmented Enterprise Audit Zones & Centralized Logging",
            caption: "Auditors verify strict zone boundaries (no direct Internet → DB path) and confirm all boundary logs flow one-way to NTP-synced WORM storage.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "inet",
                  title: "External / Untrusted",
                  subtitle: "Internet Users",
                  items: ["TLS 1.3 only", "Ingress filtered"],
                  tone: "error"
                },
                {
                  id: "dmz",
                  title: "DMZ Segment",
                  subtitle: "Web / API Proxies",
                  items: ["HTTPS (443) only", "No direct DB route"],
                  tone: "warn"
                },
                {
                  id: "int",
                  title: "Internal / DB Zone",
                  subtitle: "App & Core Data",
                  items: ["Private VLANs", "Strict egress rules"],
                  tone: "accent"
                },
                {
                  id: "log",
                  title: "Audit Log Vault",
                  subtitle: "NTP-Synced WORM",
                  items: ["Append-only logs", "NetFlow & FW drops"],
                  tone: "success"
                }
              ],
              links: [
                { from: "inet", to: "dmz", label: "FW: 443" },
                { from: "dmz", to: "int", label: "Internal FW" },
                { from: "dmz", to: "log", label: "Syslog/Flow" },
                { from: "int", to: "log", label: "Syslog/Flow" }
              ]
            },
            components: [
              { label: "DMZ Boundary", desc: "Separates Internet-facing proxies from sensitive internal databases." },
              { label: "Audit Log Vault", desc: "Centralized, time-synchronized, append-only collection prevents local log tampering." }
            ],
            walkthroughSteps: [
              "Confirm untrusted traffic terminates in the DMZ — never directly onto internal application or database subnets.",
              "Verify boundary firewalls emit both allow/deny decision logs and NetFlow summaries to the isolated audit collector.",
              "Verify every device synchronizes clocks against the same trusted NTP hierarchy."
            ]
          }
        ],
        comparisonTable: {
          title: "Network Audit Techniques Comparison",
          headers: ["Audit Activity", "Data Source / Tooling", "Mode", "Primary Risk Caught", "Operational Impact"],
          rows: [
            ["Topology & Segmentation Audit", "Diagrams, LLDP, routing/VLAN tables", "Passive", "Rogue APs, flat LANs, DMZ bypass", "None (read-only)"],
            ["Port & Service Exposure Audit", "`ss -tulnp`, approved Service Matrix", "Passive / Active", "Unexpected listeners, plaintext Telnet/FTP", "Low (if authorized & scoped)"],
            ["Firewall Rulebase Audit", "Rule configs + hit counters + tickets", "Passive", "Shadowed, ANY-ANY, stale, missing egress", "None (offline review)"],
            ["Packet & Flow Log Audit", "NetFlow/IPFIX, FW logs, scoped pcaps", "Passive", "Lateral traffic anomalies, cleartext leaks", "None (SPAN/mirror port)"]
          ]
        },
        examples: [
          {
            title: "Read-Only Listening Port & Interface Audit (Linux)",
            description:
              "Inspects all bound TCP/UDP listening sockets to reconcile running services against the approved Service Matrix.",
            language: "bash",
            code: `# List network interfaces concisely
ip -br addr

# Audit all listening TCP/UDP sockets with owning process (read-only)
ss -tulnp`,
            output: `eth0   UP   10.20.0.50/24
lo     UP   127.0.0.1/8

Netid State  Local Address:Port  Process
tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=812,fd=3))
tcp   LISTEN 0.0.0.0:443         users:(("nginx",pid=1024,fd=6))
tcp   LISTEN 127.0.0.1:5432      users:(("postgres",pid=1150,fd=5))
tcp   LISTEN 0.0.0.0:23          users:(("inetd",pid=1402,fd=4))   # FINDING: legacy Telnet!`
          },
          {
            title: "Read-Only Firewall Rule Hit-Counter Inspection (Linux)",
            description:
              "Reviews rule order, packet counters, and default policy using `iptables -L -n -v --line-numbers` to flag zero-hit shadowed rules.",
            language: "bash",
            code: `# Inspect INPUT chain with line numbers and hit counts (read-only)
iptables -L INPUT -n -v --line-numbers`,
            output: `Chain INPUT (policy DROP 9412 packets, 492K bytes)
num   pkts bytes target  prot opt source          destination
1    148920  18M ACCEPT  tcp  --  10.10.0.0/24    10.20.0.0/24   /* OVERLY BROAD */
2         0    0 DROP    tcp  --  10.10.0.0/24    10.20.0.50     tcp dpt:22  /* SHADOWED */
3      9412 492K LOG     all  --  0.0.0.0/0       0.0.0.0/0      LOG level warning`
          }
        ],
        prosCons: {
          advantages: [
            "Surfaces real-world configuration drift, stale exceptions, and undocumented shadow assets before incidents occur.",
            "Non-disruptive passive evidence collection protects high-availability financial/trading environments.",
            "Provides concrete remediation priorities tied directly to packet counters and compliance mandates."
          ],
          disadvantages: [
            "Point-in-time annual audits quickly become stale unless supplemented by continuous config-drift checks.",
            "Unscoped full packet captures consume huge storage and raise employee/customer data-privacy obligations.",
            "Active verification outside approved maintenance windows risks alerting fatigue or unstable legacy hardware."
          ],
          useCases: [
            "SEBI/RBI/ISO 27001 periodic cyber resilience & perimeter segmentation reviews.",
            "Post-migration firewall rulebase rationalization after data-center or cloud VPC changes.",
            "Incident post-mortems reconstructing lateral movement via NetFlow and NTP-aligned firewall logs."
          ]
        },
        examPoints: [
          "**Shadowed Rule**: Broader rule placed *above* a narrower rule makes the lower rule unreachable (`0` hits) — #1 firewall audit exam question!",
          "**Default Policy**: End chains with explicit **`DENY ANY` + logging**, and audit **both ingress and egress** rules.",
          "**Cleartext Flags**: Flag `Telnet (23)`, `FTP (21)`, `HTTP (80)`, `SNMPv1/v2c` → migrate to `SSH`, `SFTP`, `HTTPS`, `SNMPv3`.",
          "**Interface Binding**: Databases bound to `0.0.0.0` expand exposure unnecessarily vs loopback/private-subnet binding.",
          "**Log Correlation Prerequisite**: Enforce **NTP (UTC)** time synchronization and centralized append-only storage across all devices.",
          "**NetFlow vs Pcap**: NetFlow captures lightweight *header/flow metadata*; pcap captures *full packets*."
        ],
        quickRevision: [
          {
            id: "sec-gap-netaud-q1",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Firewall Rule Shadowing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A top-down first-match firewall contains:\nRule 1: `ALLOW tcp 10.10.0.0/24 → 10.20.0.0/24 port ANY`\nRule 2: `DENY tcp 10.10.0.0/24 → 10.20.0.50 port 22`\nRule 3: `DENY any ANY → ANY port ANY [LOG]`\nWhat happens to SSH traffic from `10.10.0.8` to `10.20.0.50:22`?",
            options: [
              "Blocked by Rule 2 because more specific rules always override earlier rules automatically.",
              "Allowed by Rule 1 because Rule 1 matches first and completely shadows Rule 2.",
              "Blocked by Rule 3 because SSH is forbidden by default.",
              "Logged by Rule 3 and then dropped by Rule 2."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Standard firewall ACLs use **first-match top-down** evaluation — specificity does NOT automatically override rule order.",
              "Correct: `10.10.0.8` matches `10.10.0.0/24`, `10.20.0.50` matches `10.20.0.0/24`, and port `22` matches `ANY`. Evaluation stops at Rule 1, leaving Rule 2 completely shadowed.",
              "Incorrect: Rule 3 is never reached once Rule 1 matches.",
              "Incorrect: First-match stops immediately upon matching Rule 1."
            ],
            answer: "Allowed by Rule 1 because Rule 1 matches first and completely shadows Rule 2.",
            explanation:
              "Always place the most specific rules (`DENY port 22`, narrow host allowances) *above* broader subnet rules, and verify with rule hit counters."
          },
          {
            id: "sec-gap-netaud-q2",
            type: "Technical",
            difficulty: "Beginner",
            subtopic: "Port & Service Exposure Audit",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "During a read-only audit of a Linux server (`eth0 = 10.20.0.50`), `ss -tulnp` prints:\n`tcp LISTEN 0.0.0.0:23 users:((\"inetd\"))`\n`tcp LISTEN 127.0.0.1:5432 users:((\"postgres\"))`\nWhich finding requires immediate remediation?",
            options: [
              "PostgreSQL bound to `127.0.0.1:5432` because loopback accepts Internet traffic.",
              "`inetd` listening on `0.0.0.0:23` (Telnet), exposing an unencrypted legacy protocol on all interfaces.",
              "Using `ss -tulnp` alters the running kernel socket table.",
              "Both ports are equally acceptable as long as SNMPv1 is enabled."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `127.0.0.1` is loopback-only, unreachable from external hosts — good least-exposure hygiene!",
              "Correct: Port `23` is legacy plaintext **Telnet** bound to `0.0.0.0` (all interfaces), transmitting credentials and commands unencrypted — disable it and use SSH.",
              "Incorrect: `ss -tulnp` is strictly read-only inspection.",
              "Incorrect: SNMPv1 is itself a weak plaintext legacy protocol that should be replaced by SNMPv3."
            ],
            answer: "`inetd` listening on `0.0.0.0:23` (Telnet), exposing an unencrypted legacy protocol on all interfaces.",
            explanation:
              "Port audits inspect both the *protocol* (encrypted vs cleartext) and the *bind address* (`127.0.0.1` local vs `0.0.0.0` all interfaces)."
          },
          {
            id: "sec-gap-netaud-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Audit Log Evidence Integrity",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is **NTP (UTC) time synchronization** across all firewalls, routers, and centralized log collectors mandatory for a credible network audit?",
            options: [
              "NTP encrypts all firewall packet payloads using AES-256.",
              "Without synchronized clocks, reconstructing the true sequence of events across multi-device logs fails.",
              "NTP automatically blocks shadowed firewall rules.",
              "NTP compresses pcap files by 90%."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: NTP handles time synchronization, not payload encryption.",
              "Correct: Clock skew of even minutes between firewalls, switches, and servers scrambles event causality and undermines audit/forensic evidence.",
              "Incorrect: NTP has no role in ACL rule ordering.",
              "Incorrect: NTP does not compress packet captures."
            ],
            answer: "Without synchronized clocks, reconstructing the true sequence of events across multi-device logs fails.",
            explanation:
              "Credible audit trails combine accurate synchronized timestamps (UTC via NTP) with centralized append-only storage."
          },
          {
            id: "sec-gap-netaud-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "NetFlow vs Full Packet Capture",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An auditor wants month-long visibility into *which* internal IPs communicated with external destinations, on which ports, and how many bytes moved — with minimal storage overhead. Which telemetry source fits BEST?",
            options: [
              "Full unencrypted pcap dumps of every switch port",
              "NetFlow / IPFIX flow metadata records",
              "Hardcopy switch rack labels",
              "Disabling firewall logging to save CPU"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Full pcaps consume enormous disk space and raise data-privacy concerns over long retention windows.",
              "Correct: NetFlow/IPFIX records concise flow summaries (src/dst IP, ports, protocol, byte/packet counts, timestamps) — ideal for long-term baseline and egress auditing.",
              "Incorrect: Physical rack labels carry zero traffic visibility.",
              "Incorrect: Disabling logging destroys audit visibility completely."
            ],
            answer: "NetFlow / IPFIX flow metadata records",
            explanation:
              "Use NetFlow/IPFIX for continuous scalable traffic metadata and reserve full pcap capture for short, targeted deep protocol troubleshooting."
          },
          {
            id: "sec-gap-netaud-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Egress Filtering & DMZ",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): A thorough network firewall audit evaluates outbound (egress) rules in addition to inbound (ingress) rules.\nReason (R): Unfiltered egress lets internal servers initiate unauthorized outbound data transfers or remote sessions even when inbound traffic is tightly blocked.",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements are true, and (R) directly explains why inbound-only auditing leaves a major blind spot.",
              "Incorrect: (R) directly justifies (A).",
              "Incorrect: Outbound-initiated connections routinely bypass inbound-only rules.",
              "Incorrect: Egress review is a core pillar of every enterprise firewall audit."
            ],
            answer: "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
            explanation:
              "Stateful firewalls automatically permit return traffic for outbound-initiated flows, making strict egress whitelisting essential on sensitive server VLANs."
          }
        ]
      },
      {
        id: "sec-gap-systems-audit",
        title: "Systems Audit: OS Hardening (CIS Benchmarks), Privilege Review, FIM, Audit Trails & CAATs",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "IT & Systems Auditing",
        phaseAlignment: "Phase I",
        syllabusTags: ["Cyber Security (10%)", "Systems Audit", "CIS Benchmarks", "FIM", "CAATs"],
        definition:
          "A **Systems Audit** evaluates the configuration, access governance, integrity controls, and audit logging of operating systems, databases, and enterprise applications — verifying both **Test of Design (ToD)** (does a control exist on paper/architecture?) and **Test of Operating Effectiveness (ToE)** (did the control actually operate consistently over the audit period?). Key pillars include **CIS Benchmarks**, **Privilege/Access Reviews (UAR)**, **File Integrity Monitoring (FIM)**, **Audit Trails**, and **CAATs**.",
        whyItExists:
          "Even a perfectly segmented firewall cannot protect a server running default credentials, unpatched OS kernels, excessive admin rights, or disabled logs. Regulators (SEBI/RBI/CERT-In) and standards (ISO 27001) mandate independent evidence that servers stay hardened, user privileges match current job roles, and critical system files have not been silently altered.",
        howItWorks:
          "### 1. OS Hardening & CIS Benchmarks\n" +
          "Hardening shrinks the attack surface by stripping unnecessary software, services, permissions, and defaults against consensus standards like **CIS Benchmarks**:\n" +
          "- **CIS Level 1**: Practical, baseline security settings with **minimal operational impact** — suitable for most general-purpose servers and workstations.\n" +
          "- **CIS Level 2**: **Defense-in-depth** stricter controls intended for **high-sensitivity/regulated** systems (may trade convenience or require added engineering testing).\n" +
          "- **Core Domains**: minimal installed packages, disabled unused daemons, SSH hardening (key-only auth, `PermitRootLogin no`, low `MaxAuthTries`), host firewall, `sysctl`/kernel hardening, automated patching SLAs, disk encryption, and secure file permissions (`umask`, SUID review).\n\n" +
          "### 2. Privilege & User Access Review (UAR)\n" +
          "- **Principle of Least Privilege**: Users and service accounts receive only the minimum permissions required for their duties.\n" +
          "- **Segregation of Duties (SoD)**: No single individual controls conflicting phases of a sensitive workflow (e.g., *Developer* cannot promote code directly to production; *Maker/Initiator* ≠ *Checker/Approver*).\n" +
          "- **Periodic Recertification**: Reconcile active system accounts against HR **active-employee lists** to disable **orphaned/dormant accounts** (terminated staff, stale contractors, unused service accounts).\n" +
          "- **PAM (Privileged Access Management)**: Shared root/admin accounts vaulted with **Just-in-Time (JIT)** elevation, MFA, approval tickets, and session recording.\n\n" +
          "### 3. File Integrity Monitoring (FIM)\n" +
          "- Computes **cryptographic hashes (SHA-256)** and metadata (owner, group, permissions, timestamps) of critical OS files, binaries, and configs (`/etc/passwd`, `/etc/ssh/sshd_config`, core libraries) and stores the **trusted baseline offline/read-only**.\n" +
          "- Subsequent scans compare live hashes against the baseline: **unexpected hash mismatch** alerts teams to unauthorized tampering or unapproved config drift.\n" +
          "- **Governance Rule**: Authorized OS patching *also* changes hashes — reconcile every FIM alert against an **approved Change Ticket** before re-baselining!\n\n" +
          "### 4. Audit Trails, ToD vs ToE & Evidence Integrity\n" +
          "- Every sensitive event log should answer **5 questions**: **Who** (actor ID), **What** (action/object), **When** (UTC/NTP timestamp), **Where** (source host/IP), and **Outcome** (success/failure).\n" +
          "- Protect logs from deletion or alteration via **centralized forwarding**, **append-only/WORM storage**, cryptographic hash chaining, and formal retention policies.\n" +
          "- **Test of Design (ToD)**: Inspecting *whether* a control is appropriately designed (e.g., reviewing the UAR policy & PAM workflow once). **Test of Operating Effectiveness (ToE)**: Sampling logs/tickets across the whole period to prove the control *actually ran consistently*!\n\n" +
          "### 5. CAATs (Computer-Assisted Audit Techniques)\n" +
          "Auditors use software to test 100% of populations rather than tiny manual samples:\n" +
          "- **Generalized Audit Software (GAS)** (e.g., ACL/IDEA/Python scripts): Reads production exports read-only to find duplicates, gaps, dormant accounts, and anomalies across *entire* datasets.\n" +
          "- **Test Data Method**: Feeds *synthetic* valid/invalid transactions into a **test/copy** of the production app to verify edit checks & business rules (zero live data risk!).\n" +
          "- **Integrated Test Facility (ITF)**: Creates a *dummy entity/account* inside the **live production system** to test processing continuously (must strictly strip/reverse dummy entries from financial totals!).\n" +
          "- **Parallel Simulation**: Runs an **auditor-written independent program** on **real production input data** and compares its outputs against the live system's outputs.\n" +
          "- **Embedded Audit Module (EAM)**: Hooks directly inside the live application to flag/copy suspicious transactions in real time (**continuous auditing**).",
        keyDetails: [
          "**CIS Level 1 vs Level 2**: L1 = practical baseline with low impact; L2 = defense-in-depth for high-sensitivity regulated systems.",
          "**Segregation of Duties (SoD)**: Classic exam pair — Developer ≠ Prod Deployer; Maker ≠ Checker; Admin ≠ Log Auditor.",
          "**FIM Baseline Protection**: Store SHA-256 baseline **read-only/offline**; otherwise an attacker altering a file can alter the local hash list too!",
          "**ToD vs ToE**: *Design* checks if the control could prevent risk; *Operating Effectiveness* proves it ran reliably throughout the entire year.",
          "**CAATs — Parallel Simulation vs Test Data**: **Test Data** = *fake data* + real program; **Parallel Simulation** = *real data* + auditor's program!",
          "**ITF Cleanup Trap**: Because ITF runs inside live production, dummy transactions MUST be backed out before financial reporting."
        ],
        workedExample: {
          title: "Testing an Employee Termination Control with CAATs (GAS Reconciliation)",
          scenario:
            "An auditor checks whether terminated employees lose access within 24 hours (**ToE**). Instead of manually checking 5 employees, the auditor runs a read-only Python/GAS script comparing 100% of `system_accounts.csv` (`active`, `role`, `last_login`) against `hr_roster.csv` (`emp_id`, `status`).\n" +
            "- `EMP-102 (active)` in `system_accounts`, `TERMINATED` in `hr_roster` → **High-Risk Orphaned Account Finding**!\n" +
            "- `EMP-107` holds both `PAYOUT_MAKER` and `PAYOUT_APPROVER` → **Segregation of Duties (SoD) Conflict**!\n" +
            "- `SVC-LEGACY (active)` has `last_login = 2025-04-12` (>90 days unused) → **Dormant Account Finding**!",
          expectedOutcome:
            "100% population testing via CAATs instantly surfaces 3 distinct control failures (terminated access, SoD conflict, dormant service account) with reproducible evidence rather than relying on small manual samples."
        },
        visual: {
          title: "Systems Audit Evidence & Assurance Pipeline",
          caption: "Hardening baselines, access governance, FIM hashes, and immutable audit trails feed CAATs analytics to verify ToD and ToE.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "base",
                title: "1. Hardening Baseline",
                subtitle: "CIS Benchmarks",
                items: ["L1 general / L2 critical", "SSH key-only & patch SLA", "Minimal daemons"],
                tone: "accent"
              },
              {
                id: "ctrl",
                title: "2. Access & Integrity",
                subtitle: "UAR + SoD + FIM",
                items: ["Least privilege / PAM", "No terminated/dormant IDs", "SHA-256 offline baseline"],
                tone: "success"
              },
              {
                id: "trail",
                title: "3. Audit Trails",
                subtitle: "5W Evidence",
                items: ["Who/What/When/Where", "UTC/NTP + WORM store", "Hash-chained retention"],
                tone: "neutral"
              },
              {
                id: "caat",
                title: "4. CAATs & Findings",
                subtitle: "ToD & ToE Proof",
                items: ["GAS (100% population)", "Parallel Sim / ITF / EAM", "Remediation tracking"],
                tone: "warn"
              }
            ],
            links: [
              { from: "base", to: "ctrl", label: "Protected Host" },
              { from: "ctrl", to: "trail", label: "Immutable Events" },
              { from: "trail", to: "caat", label: "Automated Audit" }
            ]
          },
          components: [
            { label: "CIS Hardening", desc: "Establishes a repeatable secure OS configuration benchmark." },
            { label: "UAR + SoD + FIM", desc: "Prevents unauthorized privilege creep and detects silent file/config tampering." },
            { label: "Audit Trails", desc: "Provides tamper-evident historical proof of every privileged and security-relevant action." },
            { label: "CAATs", desc: "Scales verification across 100% of accounts, configs, and transactions." }
          ],
          walkthroughSteps: [
            "Measure live OS configuration drift against approved CIS Level 1 or Level 2 benchmarks.",
            "Validate user privilege hygiene (UAR, SoD, PAM) and compare critical file hashes against offline FIM baselines.",
            "Verify centralized WORM audit trails capture the 5Ws, then run CAATs analytics to conclude ToD/ToE effectiveness."
          ]
        },
        extraVisuals: [
          {
            title: "File Integrity Monitoring (FIM) Change Verification Lifecycle",
            caption: "Distinguishing approved maintenance changes from unauthorized tampering before updating the baseline.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "1. Trusted Baseline",
                  statusNote: "SHA-256 hashes of clean hardened OS files saved read-only / offline.",
                  cells: [{ label: "/etc/ssh/sshd_config → 9f8c...a12b (OK)", highlight: "success" }]
                },
                {
                  stepTitle: "2. Scheduled Hash Scan",
                  statusNote: "Mismatch detected during nightly FIM comparison!",
                  cells: [{ label: "Current: 4d12...e701 ≠ Baseline!", highlight: "error" }]
                },
                {
                  stepTitle: "3. Change-Ticket Reconciliation",
                  statusNote: "Match timestamp + actor log against approved Change Management ticket.",
                  cells: [
                    { label: "Ticket Found → Authorized", highlight: "accent" },
                    { label: "No Ticket → Escalate Incident!", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "4. Re-Baseline or Rollback",
                  statusNote: "Sign new hash into offline baseline (authorized) OR restore clean image (unauthorized).",
                  cells: [{ label: "Integrity Restored", highlight: "success" }]
                }
              ]
            },
            components: [
              { label: "Offline Baseline", desc: "Never store the reference hash DB writable on the exact same monitored host." },
              { label: "Change Reconciliation", desc: "Eliminates alert blindness by distinguishing approved patches from unapproved edits." }
            ],
            walkthroughSteps: [
              "Generate initial SHA-256 baseline right after CIS hardening and store it read-only off-host.",
              "Trigger alerts immediately whenever live hashes, owners, or file permissions deviate.",
              "Approve re-baselining only after independent ticket verification; otherwise quarantine and restore."
            ]
          }
        ],
        comparisonTable: {
          title: "Computer-Assisted Audit Techniques (CAATs) Comparison",
          headers: ["CAATs Technique", "Data Used", "Program Executed", "Runs in Live Prod?", "Key Advantage", "Main Risk / Exam Trap"],
          rows: [
            ["Generalized Audit Software (GAS)", "Real production extract", "Auditor script / tool (ACL/IDEA)", "No (read-only copy)", "Tests 100% of population quickly", "Point-in-time snapshot only"],
            ["Test Data Method", "Synthetic fake inputs", "Live/copied app logic", "No (test copy)", "Zero risk to live customer data", "May miss real-world edge data"],
            ["Integrated Test Facility (ITF)", "Dummy entity inside prod", "Live production app", "Yes (live!)", "Tests live controls continuously", "MUST exclude dummy entries from reports!"],
            ["Parallel Simulation", "Real production inputs", "Auditor-written duplicate", "No (offline run)", "Catches subtle calculation flaws on real data", "Expensive to re-implement complex apps"],
            ["Embedded Audit Module (EAM)", "Real live transactions", "Hook inside live app", "Yes (real-time)", "Continuous automated exception alerts", "Performance overhead & change upkeep"]
          ]
        },
        examples: [
          {
            title: "Read-Only SSH Hardening & SHA-256 FIM Verification (Linux)",
            description:
              "Audits active effective SSH directives (CIS benchmark checks) and validates critical configuration file hashes against a stored baseline.",
            language: "bash",
            code: `# 1. Inspect effective SSH daemon hardening settings (read-only)
sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|pubkeyauthentication) '

# 2. Verify critical file hashes against a trusted read-only baseline
sha256sum -c /mnt/readonly-baseline/critical_configs.sha256`,
            output: `permitrootlogin no
passwordauthentication no
maxauthtries 4
pubkeyauthentication yes

/etc/passwd: OK
/etc/ssh/sshd_config: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match`
          },
          {
            title: "CAATs-Style User Access Review & SoD Conflict Script (Python)",
            description:
              "Demonstrates 100%-population GAS-style reconciliation comparing active system accounts against HR status and flagging Segregation of Duties conflicts.",
            language: "python",
            code: `hr_active = {"E101", "E103", "E107"}
accounts = [
    {"id": "E101", "roles": {"VIEWER"}, "days_idle": 2},
    {"id": "E102", "roles": {"TRADER"}, "days_idle": 14},                   # Terminated!
    {"id": "E107", "roles": {"PAYOUT_MAKER", "PAYOUT_APPROVER"}, "days_idle": 1}, # SoD!
    {"id": "SVC9", "roles": {"BATCH"},  "days_idle": 140},                  # Dormant!
]

for acc in accounts:
    issues = []
    if not acc["id"].startswith("SVC") and acc["id"] not in hr_active:
        issues.append("TERMINATED_BUT_ACTIVE")
    if {"PAYOUT_MAKER", "PAYOUT_APPROVER"}.issubset(acc["roles"]):
        issues.append("SOD_CONFLICT")
    if acc["days_idle"] > 90:
        issues.append("DORMANT_OVER_90D")
    if issues:
        print(f"FLAG {acc['id']}: {', '.join(issues)}")`,
            output: `FLAG E102: TERMINATED_BUT_ACTIVE
FLAG E107: SOD_CONFLICT
FLAG SVC9: DORMANT_OVER_90D`
          }
        ],
        prosCons: {
          advantages: [
            "CIS Benchmarks and FIM turn vague security policies into objective, repeatable pass/fail verification.",
            "CAATs analyze 100% of accounts and transactions, drastically reducing sampling error.",
            "Centralized, tamper-evident audit trails enable strong non-repudiation and regulatory compliance."
          ],
          disadvantages: [
            "Over-aggressive CIS Level 2 controls can break legacy dependencies without thorough staging tests.",
            "Unreconciled FIM alerts from routine patching quickly cause alert fatigue.",
            "Embedded Audit Modules and ITF require careful engineering so audits never degrade or pollute production."
          ],
          useCases: [
            "SEBI/ISO 27001/SOC 2 annual systems assurance covering OS hardening and User Access Reviews.",
            "Continuous financial transaction auditing using Parallel Simulation or GAS reconciliation.",
            "Post-patch integrity verification on high-sensitivity clearing and settlement servers."
          ]
        },
        examPoints: [
          "**CAATs Memory Hook**: *Test Data* = fake data + real app; *Parallel Simulation* = **real data** + auditor's replica app; *ITF* = dummy account inside **live prod**!",
          "**CIS Level 1 vs Level 2**: L1 = baseline low-impact; L2 = stricter defense-in-depth for sensitive systems.",
          "**ToD vs ToE**: *Test of Design* = does a suitable control exist? *Test of Operating Effectiveness* = did it work consistently across the period?",
          "**FIM Rule**: Always keep SHA-256 baseline **read-only/offline**, and tie every hash change to an approved Change Ticket.",
          "**5Ws of Audit Trails**: Who, What, When (UTC/NTP), Where, Outcome — stored in centralized append-only/WORM storage.",
          "**SoD Red Flag**: One person holding both *Maker/Initiator* and *Checker/Approver* (or *Developer* and *Prod Deployer*)."
        ],
        quickRevision: [
          {
            id: "sec-gap-sysaud-q1",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "CAATs Techniques",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An auditor writes an independent Python program implementing interest-calculation rules, runs it against **actual production transaction data**, and compares the output against the bank's live application output. Which CAATs technique is this?",
            options: [
              "Test Data Method",
              "Integrated Test Facility (ITF)",
              "Parallel Simulation",
              "File Integrity Monitoring (FIM)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Test Data runs *synthetic fake inputs* through the organization's real program, not real data through an auditor's program.",
              "Incorrect: ITF creates a dummy entity/account inside the *live production system*.",
              "Correct: Running **real production data** through an **auditor-built independent replica program** and reconciling outputs is the exact definition of **Parallel Simulation**.",
              "Incorrect: FIM verifies cryptographic hashes of system files/configs, not transaction calculation logic."
            ],
            answer: "Parallel Simulation",
            explanation:
              "Remember the 2×2 rule: **Test Data** = fake data + real app; **Parallel Simulation** = real data + auditor's independent program."
          },
          {
            id: "sec-gap-sysaud-q2",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "User Access Review & SoD",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "During a quarterly User Access Review, an auditor finds that user `E107` can both initiate vendor payouts (`PAYOUT_MAKER`) and approve them (`PAYOUT_APPROVER`). Which security principle is violated?",
            options: [
              "File Integrity Monitoring",
              "Segregation of Duties (SoD)",
              "Defense-in-Depth via NTP",
              "Cut-Through Switching"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: FIM checks unauthorized changes to OS/config files via hashes.",
              "Correct: Combining conflicting initiation and approval permissions in one account directly violates **Segregation of Duties (SoD)**, enabling unilateral unauthorized transactions.",
              "Incorrect: NTP handles clock synchronization, not transaction authorization separation.",
              "Incorrect: Cut-Through switching is an Ethernet Layer-2 switch forwarding mode."
            ],
            answer: "Segregation of Duties (SoD)",
            explanation:
              "SoD splits critical workflows across independent individuals (maker ≠ checker, developer ≠ prod deployer) to prevent fraud and undetected errors."
          },
          {
            id: "sec-gap-sysaud-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "CIS Benchmarks & ToD vs ToE",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An organization presents a well-written OS hardening policy referencing CIS Level 1, yet quarterly patch logs show 40% of servers missed patching SLAs over the last 6 months. How should the auditor classify this result?",
            options: [
              "Passes both Test of Design (ToD) and Test of Operating Effectiveness (ToE).",
              "May pass Test of Design (ToD), but **fails Test of Operating Effectiveness (ToE)**.",
              "Fails Test of Design (ToD), because CIS Level 1 forbids patching.",
              "No finding is needed because written policy overrides live evidence."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: A 40% SLA miss rate clearly shows the control did not operate reliably.",
              "Correct: A sound written standard satisfies *design* (`ToD`), while inconsistent execution across the audit period fails *operating effectiveness* (`ToE`).",
              "Incorrect: CIS Level 1 explicitly encourages regular patching — it never forbids it.",
              "Incorrect: Independent audits test *operating reality*, never trusting policy text alone."
            ],
            answer: "May pass Test of Design (ToD), but **fails Test of Operating Effectiveness (ToE)**.",
            explanation:
              "ToD asks 'is the control properly designed?'; ToE asks 'did it actually execute consistently over time?'."
          },
          {
            id: "sec-gap-sysaud-q4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "File Integrity Monitoring (FIM)",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "`sha256sum -c` reports `/etc/ssh/sshd_config: FAILED` on a hardened server. What is the **correct** audit response?",
            options: [
              "Immediately overwrite the offline baseline with the new hash without investigation.",
              "Store the baseline hash file writable inside `/etc/ssh/` so future scans always pass.",
              "Check whether an approved Change Ticket and corresponding audit log explain the edit; re-baseline only if authorized, else escalate as potential tampering.",
              "Disable SSH and delete `/var/log/` to clear the warning."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Blindly re-baselining conceals genuine unauthorized tampering.",
              "Incorrect: Putting the baseline writable beside the monitored file lets anyone modifying the file also falsify its baseline!",
              "Correct: Every FIM hash mismatch must be reconciled against authorized change-management tickets and audit trails before deciding to re-baseline or escalate/restore.",
              "Incorrect: Deleting logs destroys forensic evidence."
            ],
            answer: "Check whether an approved Change Ticket and corresponding audit log explain the edit; re-baseline only if authorized, else escalate as potential tampering.",
            explanation:
              "FIM turns hash mismatches into actionable alerts; linking them to Change Management separates legitimate maintenance from unauthorized modification."
          },
          {
            id: "sec-gap-sysaud-q5",
            type: "Assertion-Reasoning",
            difficulty: "Beginner",
            subtopic: "Centralized WORM Audit Trails",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Security audit logs should be forwarded immediately from servers to a centralized append-only (WORM) log repository.\nReason (R): Storing logs solely on the local server allows anyone who gains local administrative control to alter or erase evidence of their actions.",
            options: [
              "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
              "Both (A) and (R) are true, but (R) is NOT the correct explanation of (A).",
              "(A) is true, but (R) is false.",
              "(A) is false, but (R) is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Both statements are true, and (R) directly explains why centralized WORM forwarding preserves non-repudiation and forensic integrity.",
              "Incorrect: (R) directly causes (A).",
              "Incorrect: Local-only logs are routinely susceptible to tampering by privileged local accounts.",
              "Incorrect: Centralized WORM storage is a core regulatory logging control."
            ],
            answer: "Both (A) and (R) are true, and (R) is the correct explanation of (A).",
            explanation:
              "Separating system administration from log storage (SoD + WORM forwarding + NTP sync) guarantees audit trails remain trustworthy."
          }
        ]
      }
    ]
  }
];
