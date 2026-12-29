import { CoreCSTopic } from "@/types/core-cs";

export const DISCRETE_MATH_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: SETS, RELATIONS, LOGIC & ALGEBRAIC STRUCTURES (4 concepts)
  // ============================================================================
  {
    id: "dm-t-logic",
    title: "1. Sets, Relations, Logic & Algebraic Structures",
    moduleId: "dm-mod-logic",
    moduleTitle: "Module 1 · Sets, Relations, Logic & Algebraic Structures",
    summary:
      "Core discrete foundations built for rapid exam accuracy: set identities, Inclusion-Exclusion, function counting & countability, relation counting matrices, Bell partitions, Hasse diagrams & lattices, propositional/predicate logic & inference rules, Boolean duality, Huntington axioms, and groups/rings/fields.",
    concepts: [
      // ------------------------------------------------------------------------
      // 1. SET THEORY, INCLUSION-EXCLUSION & FUNCTIONS
      // ------------------------------------------------------------------------
      {
        id: "dm-sets-functions",
        title: "Set Theory, Power Set, Inclusion-Exclusion & Functions",
        difficulty: "Beginner",
        estimatedReadMins: 14,
        subtopic: "Sets & Functions",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Surjective counts (Stirling), PIE, countability, composition traps" },
          { exam: "TRE", priority: "High", note: "Power set cardinality, Venn/PIE word problems, 1-1/onto/bijection" },
          { exam: "SEBI", priority: "Moderate", note: "Foundational for relational algebra, hashing, and counting problems" },
          { exam: "RBI", priority: "Moderate", note: "Supports quantitative counting, set-based logic, and data modeling" }
        ],
        syllabusTags: ["Set Theory", "Power Set", "Inclusion-Exclusion", "Functions", "Countability"],
        definition:
          "A **set** is an unordered collection of distinct elements; its **power set** `P(A)` contains all `2^|A|` subsets (including `∅` and `A`). The **Principle of Inclusion-Exclusion (PIE)** computes the exact size of a union of overlapping sets without double-counting. A **function** `f: A → B` assigns **every** element of domain `A` to **exactly one** element of codomain `B`, classified as injective (one-to-one), surjective (onto), or bijective (both).",
        whyItExists:
          "Discrete CS structures—relational tables, languages over an alphabet, hash mappings, automata transition functions, and probability events—are all modeled with sets and functions. In competitive exams, 80% of mistakes happen on subtle edge cases: confusing `∅` vs `{∅}`, missing the alternating signs of PIE, forgetting the condition `m ≥ n` for onto functions, or assuming `ℚ` is uncountable because it is dense.",
        howItWorks:
          "1. **Set Cardinality, Power Set & Cartesian Product**:\n   - If `|A| = n`, then `|P(A)| = 2^n`, proper subsets = `2^n − 1`, non-empty proper subsets = `2^n − 2`.\n   - `|P(P(∅))|`: `∅` has 0 elements → `P(∅) = {∅}` (size 1) → `P(P(∅)) = {∅, {∅}}` (size 2) → `P(P(P(∅)))` has size `2^2 = 4`.\n   - **Cartesian Product**: `|A × B| = |A| · |B|`, and `A × B ≠ B × A` (unless `A = B` or one is `∅`). Note `A × ∅ = ∅`.\n   - **Symmetric Difference**: `A ⊕ B = (A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B)`; associative, commutative, `A ⊕ A = ∅`, `A ⊕ ∅ = A`.\n   - **Key Set Laws**: De Morgan's `(A ∪ B)' = A' ∩ B'`, `(A ∩ B)' = A' ∪ B'`; Absorption `A ∪ (A ∩ B) = A`; Distributive `A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)`.\n\n2. **Principle of Inclusion-Exclusion (PIE)**:\n   - **2 sets**: `|A ∪ B| = |A| + |B| − |A ∩ B|`\n   - **3 sets**: `|A ∪ B ∪ C| = |A| + |B| + |C| − (|A∩B| + |B∩C| + |C∩A|) + |A∩B∩C|`\n   - **General `n` sets**: `|⋃ A_i| = ∑|A_i| − ∑|A_i∩A_j| + ∑|A_i∩A_j∩A_k| − ... + (−1)^(n−1)|⋂ A_i|`.\n   - **Complement form (\"none of the sets\")**: `|U| − |⋃ A_i|`. **\"Exactly one\"** (3 sets) = `|A|+|B|+|C| − 2(|A∩B|+|B∩C|+|C∩A|) + 3|A∩B∩C|`.\n\n3. **Functions & Exact Counting (`|A| = m`, `|B| = n`)**:\n   - **Total functions `A → B`**: `n^m` (each of `m` inputs independently chooses 1 of `n` outputs).\n   - **Injective (One-to-One)**: `f(x_1) = f(x_2) ⇒ x_1 = x_2`. Count = `P(n, m) = n! / (n − m)!` if `m ≤ n`, else `0`.\n   - **Surjective (Onto)**: `Range(f) = B` (every codomain element has ≥ 1 pre-image). By PIE:\n     `Onto(m, n) = ∑_{k=0}^{n} (−1)^k · C(n, k) · (n − k)^m = n! · S(m, n)` (if `m ≥ n`, else `0`), where `S(m, n)` is the **Stirling number of the second kind** (ways to partition `m` labeled items into `n` non-empty unlabeled bins).\n     Shortcut for `m = n + 1`: `Onto(n+1, n) = n! · C(n+1, 2)`.\n   - **Bijective (One-to-One & Onto)**: Requires `m = n`. Count = `n!`.\n   - **Non-decreasing (weakly increasing) functions**: `C(n + m − 1, m)`. **Strictly increasing functions**: `C(n, m)`.\n   - **Total partial functions** (allowed to be undefined on some inputs): `(n + 1)^m`.\n\n4. **Composition & Inverse**:\n   - Given `f: A → B` and `g: B → C`, `(g ∘ f)(x) = g(f(x))` maps `A → C`. Composition is **associative** (`h∘(g∘f) = (h∘g)∘f`) but **NOT commutative**.\n   - **Golden Exam Rules**:\n     - If `g ∘ f` is **injective**, then `f` (inner!) MUST be injective; `g` need NOT be.\n     - If `g ∘ f` is **surjective**, then `g` (outer!) MUST be surjective; `f` need NOT be.\n     - `f` has a two-sided inverse `f^{-1}` iff `f` is **bijective**, and `(g ∘ f)^{-1} = f^{-1} ∘ g^{-1}` (reverse order!).\n\n5. **Cardinality & Countability**:\n   - A set is **countably infinite** (`ℵ_0`) iff there exists a bijection with `ℕ`.\n   - **Countable**: finite sets, `ℕ`, `ℤ`, `ℚ` (via Cantor diagonal zig-zag), `ℕ × ℕ`, finite union / countable union of countable sets, `Σ*` (all finite strings over finite alphabet), algebraic numbers, set of all **Turing machines / valid C programs**!\n   - **Uncountable (`c = 2^{ℵ_0}`)**: `ℝ`, `(0, 1)`, irrational numbers `ℝ − ℚ`, `P(ℕ)` (by Cantor's diagonal argument, `|S| < |P(S)|` always!), set of all functions `ℕ → {0,1}`, set of all **languages** `P(Σ*)` (proves uncomputable languages exist!).",
        keyDetails: [
          "**`∅ ∈ P(A)` AND `∅ ⊆ P(A)`**: Both are ALWAYS true for every set `A`. By contrast, `∅ ∈ A` is false for most sets (e.g., `{1, 2}`), whereas `∅ ⊆ A` is always true.",
          "**Nested Power Set Trap**: `|P(∅)| = 1` (NOT 0!), `|P(P(∅))| = 2`, `|P(P(P(∅)))| = 4`, `|P^4(∅)| = 16` — tower of `2`s starting from `0`: `0 → 1 → 2 → 4 → 16 → 65536`.",
          "**Function Counting Direction Trap**: For `f: A → B` with `|A|=m, |B|=n`, total functions = **`n^m` (Codomain ^ Domain)**, NOT `m^n`. Remember: `f(a)` picks from `B`.",
          "**Zero Edge Cases**: `0^0 = 1` in combinatorics (empty function `∅ → ∅` is 1 bijection). If `m > 0` and `n = 0`, total functions `A → ∅ = 0`.",
          "**Composition Direction Trap**: In `g ∘ f`, `f` runs first. So `g ∘ f` injective ⇒ `f` injective (inner); `g ∘ f` surjective ⇒ `g` surjective (outer).",
          "**Countable Union vs Power Set**: A **countable** union of countable sets is countable, but the **power set** `P(ℕ)` (or infinite product `{0,1}^ℕ`) is **uncountable**.",
          "**`P(A ∩ B) = P(A) ∩ P(B)` is TRUE**, whereas `P(A ∪ B) = P(A) ∪ P(B)` is **FALSE** (union misses cross-subsets like `{a, b}` with `a ∈ A, b ∈ B`).",
          "**CS Bridge**: There are `ℵ_0` programs/TMs but `2^{ℵ_0}` languages over `{0,1}` — hence uncountably many undecidable problems (e.g., Halting Problem) must exist."
        ],
        workedExample: {
          title: "3-Set PIE + Surjective Function Counting",
          scenario:
            "Part A (PIE): Among integers from 1 to 100 inclusive, how many are divisible by 2, 3, or 5? How many are coprime to 30?\n- `|A_2| = ⌊100/2⌋ = 50`, `|A_3| = ⌊100/3⌋ = 33`, `|A_5| = ⌊100/5⌋ = 20`\n- Pairwise: `|A_6| = ⌊100/6⌋ = 16`, `|A_{10}| = ⌊100/10⌋ = 10`, `|A_{15}| = ⌊100/15⌋ = 6`\n- Triple: `|A_{30}| = ⌊100/30⌋ = 3`\n- Union: `50 + 33 + 20 − (16 + 10 + 6) + 3 = 103 − 32 + 3 = 74`.\n- Coprime to 30 (divisible by none of 2, 3, 5): `100 − 74 = 26`.\n\nPart B (Onto Functions): How many surjective functions exist from `A = {1,2,3,4}` (`m=4`) to `B = {a,b,c}` (`n=3`)?\n- `Onto(4, 3) = C(3,0)·3^4 − C(3,1)·2^4 + C(3,2)·1^4 − C(3,3)·0^4`\n- `= 1·81 − 3·16 + 3·1 − 0 = 81 − 48 + 3 = 36`.\n- Shortcut check: `m = n + 1 = 4, n = 3 ⇒ 3! · C(4, 2) = 6 × 6 = 36` (and `S(4,3) = 6`).",
          expectedOutcome:
            "74 integers are divisible by 2, 3, or 5; 26 are coprime to 30. Exactly 36 surjective functions exist from a 4-element set onto a 3-element set (out of 3^4 = 81 total functions)."
        },
        visual: {
          title: "Function Composition Pipeline & Mapping Properties",
          caption: "Data flows right-to-left in algebraic notation (g ∘ f)(x) = g(f(x)): f executes first, g second.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "dom",
                title: "Domain A (size m)",
                subtitle: "Inputs x ∈ A",
                items: ["Every x gets 1 arrow", "If g∘f is 1-1 ⇒ f is 1-1", "Countability base: ℕ"],
                tone: "accent"
              },
              {
                id: "fnf",
                title: "Inner Map f: A → B",
                subtitle: "Applied FIRST",
                items: ["Total: n^m", "1-1: P(n, m) if m ≤ n", "Onto: n!·S(m,n) if m ≥ n"],
                tone: "warn"
              },
              {
                id: "mid",
                title: "Codomain B (size n)",
                subtitle: "Range(f) ⊆ B",
                items: ["Bijection needs m = n", "Inverse f⁻¹ exists", "iff f is bijective"],
                tone: "neutral"
              },
              {
                id: "fng",
                title: "Outer Map g: B → C",
                subtitle: "Applied SECOND",
                items: ["If g∘f is onto ⇒ g is onto", "(g∘f)⁻¹ = f⁻¹ ∘ g⁻¹", "g∘f ≠ f∘g in general"],
                tone: "success"
              }
            ],
            links: [
              { from: "dom", to: "fnf", label: "x" },
              { from: "fnf", to: "mid", label: "f(x)" },
              { from: "mid", to: "fng", label: "g(f(x))" }
            ]
          },
          components: [
            { label: "Domain A → f → B", desc: "f must define an output for every element of A; codomain B may contain unused elements unless f is onto." },
            { label: "Inner vs Outer Rule", desc: "Injectivity pulls back to the inner function f; surjectivity pushes forward to the outer function g." },
            { label: "Inverse Reversal", desc: "Undoing g(f(x)) must first undo g, then undo f: (g ∘ f)⁻¹ = f⁻¹ ∘ g⁻¹." }
          ],
          walkthroughSteps: [
            "Start with x ∈ A and verify f maps every element of A into B.",
            "Apply f first to reach y = f(x) ∈ B; check Range(f) vs Codomain B.",
            "Apply g second to reach z = g(y) = (g ∘ f)(x) ∈ C.",
            "To test invertibility of g ∘ f, confirm both f and g act bijectively on the needed domain/range (specifically f injective & g surjective onto C)."
          ]
        },
        extraVisuals: [
          {
            title: "Master Function Counting Matrix (|A| = m, |B| = n)",
            caption: "Plug in m (domain size) and n (codomain size) directly during exams.",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["Total f: A→B", "Injective (1-1)", "Surjective (Onto)", "Bijective"],
              colHeaders: ["Formula", "Condition", "m=3, n=3", "m=4, n=3"],
              cells: [
                [{ value: "n^m", highlight: "accent" }, { value: "Always" }, { value: "27" }, { value: "81" }],
                [{ value: "n!/(n−m)!", highlight: "success" }, { value: "m ≤ n" }, { value: "6" }, { value: "0", highlight: "warn" }],
                [{ value: "n!·S(m,n)", highlight: "accent" }, { value: "m ≥ n" }, { value: "6" }, { value: "36", highlight: "success" }],
                [{ value: "n!", highlight: "success" }, { value: "m = n" }, { value: "6" }, { value: "0", highlight: "warn" }]
              ],
              footnote: "Surjective PIE: ∑_{k=0}^{n} (−1)^k C(n,k)(n−k)^m. For m=4, n=2: 2^4 − 2·1^4 = 14."
            },
            components: [
              { label: "m > n (More inputs than outputs)", desc: "No injection is possible (Pigeonhole Principle); onto functions exist and equal n!·S(m,n)." },
              { label: "m < n (Fewer inputs than outputs)", desc: "No surjection is possible; injections exist and equal P(n, m)." },
              { label: "m = n (Equal size)", desc: "Injective ⇔ Surjective ⇔ Bijective; all three counts collapse to n!." }
            ],
            walkthroughSteps: [
              "Always identify m = |Domain| and n = |Codomain| before picking a formula.",
              "Check the feasibility condition (m ≤ n for 1-1, m ≥ n for onto, m = n for bijection) to spot instant 0 answers.",
              "Compute Onto(m,n) using alternating PIE or the shortcut n!·C(n+1, 2) when m = n + 1."
            ]
          }
        ],
        comparisonTable: {
          title: "Countable vs Uncountable Sets — Quick Exam Reference",
          headers: ["Set", "Cardinality", "Countable?", "Key Exam Justification"],
          rows: [
            ["ℕ, ℤ, Even/Prime ints", "ℵ₀", "Yes (Infinite)", "Explicit bijection with ℕ (e.g., 0, 1, −1, 2, −2, ...)"],
            ["ℚ (Rationals), ℕ × ℕ", "ℵ₀", "Yes (Infinite)", "Cantor diagonal zig-zag enumeration of (p, q) pairs"],
            ["Σ* (finite strings, finite Σ)", "ℵ₀", "Yes (Infinite)", "Countable union of finite sets ⋃_{k≥0} Σ^k"],
            ["Valid C programs / TMs", "ℵ₀", "Yes (Infinite)", "Every program is a finite binary string ∈ {0,1}*"],
            ["ℝ, [0, 1], Irrationals", "c = 2^{ℵ₀}", "No (Uncountable)", "Cantor diagonalization on decimal/binary expansions"],
            ["P(ℕ) and P(Σ*)", "2^{ℵ₀}", "No (Uncountable)", "Cantor's Theorem: |S| < |P(S)| for every set S"]
          ]
        },
        examples: [
          {
            title: "Verify PIE & Surjective Function Counts in Python",
            description: "Computes 3-set Inclusion-Exclusion, Stirling/onto counts via alternating PIE, and cross-checks with brute-force enumeration.",
            language: "python",
            code: "import math\nfrom itertools import product\n\n# 1. PIE: integers in 1..100 divisible by 2, 3, or 5\nN = 100\npie = (N//2 + N//3 + N//5) - (N//6 + N//10 + N//15) + (N//30)\nprint(\"Divisible by 2,3,5:\", pie, \"| Coprime to 30:\", N - pie)\n\n# 2. Surjective count A(m) -> B(n)\ndef onto_pie(m, n):\n    return sum(((-1)**k) * math.comb(n, k) * ((n - k)**m) for k in range(n + 1))\n\nm, n = 4, 3\nbrute = sum(1 for f in product(range(n), repeat=m) if len(set(f)) == n)\nprint(f\"Onto({m},{n}) PIE = {onto_pie(m, n)}, Brute = {brute}, S({m},{n}) = {onto_pie(m, n)//math.factorial(n)}\")\nprint(f\"Onto(5,3) = {onto_pie(5, 3)}, Onto(4,2) = {onto_pie(4, 2)}\")",
            output: "Divisible by 2,3,5: 74 | Coprime to 30: 26\nOnto(4,3) PIE = 36, Brute = 36, S(4,3) = 6\nOnto(5,3) = 150, Onto(4,2) = 14"
          },
          {
            title: "Power Set Cardinality & Set Identity Formula Card",
            description: "Ultra-fast cheat sheet for nested empty power sets and non-trivial set identities.",
            language: "text",
            code: "P(∅)      = {∅}                  -> size 1\nP(P(∅))   = {∅, {∅}}             -> size 2\nP^3(∅)    = 4 subsets            -> size 2^2 = 4\nP^4(∅)    = 16 subsets           -> size 2^4 = 16\n\nTrue:  P(A ∩ B) = P(A) ∩ P(B)\nFalse: P(A ∪ B) = P(A) ∪ P(B)    [Strict: P(A) ∪ P(B) ⊆ P(A ∪ B)]\nTrue:  (A − B) − C = A − (B ∪ C)\nFalse: (A − B) − C = A − (B − C)"
          }
        ],
        prosCons: {
          advantages: [
            "PIE avoids exhaustive enumeration when overlapping constraints make direct case-work error-prone.",
            "Bijections prove equal cardinality cleanly even for infinite sets like ℚ and ℕ × ℕ.",
            "Stirling & onto formulas give exact counts in seconds for m ≤ 6 exam problems."
          ],
          disadvantages: [
            "Direct PIE explodes to 2^k − 1 terms if k is large without symmetry across sets.",
            "Set complement identities reverse operators—easy to miss sign flips or strict vs proper subset symbols.",
            "Function composition rules are non-commutative and trap students who read left-to-right."
          ],
          useCases: [
            "Counting valid passwords, SQL query predicates, and hash collisions.",
            "Proving undecidability via |Turing Machines| = ℵ₀ < |Languages| = 2^{ℵ₀}.",
            "Defining relational schemas, functional dependencies, and lossless projections in DBMS."
          ]
        },
        examPoints: [
          "**3-Set PIE \"Neither\" Formula**: `|U| − (|A|+|B|+|C| − |A∩B| − |B∩C| − |C∩A| + |A∩B∩C|)`. Watch out whether the problem gives \"only A\" vs \"A\"!",
          "**`Onto(m, n)` Shortcut**: For `m = n + 1`, `Onto(n+1, n) = n! · C(n+1, 2)` (e.g., `Onto(4,3)=36`, `Onto(5,4)=240`). For `n=2`, `Onto(m,2) = 2^m − 2`.",
          "**`g ∘ f` Trap**: `g ∘ f` bijective does NOT imply `f` and `g` are individually bijective — only `f` is injective and `g` is surjective!",
          "**Power Set Comparison**: `|P(A ∪ B)| = 2^{|A|+|B|−|A∩B|}` whereas `|P(A) ∪ P(B)| = 2^|A| + 2^|B| − 2^{|A∩B|}`.",
          "**Countability Trap**: The set of ALL **polynomials with integer coefficients** is countable, so **algebraic numbers** are countable; **transcendental numbers** (like `π`, `e`) are uncountable.",
          "**Finite-Set Magic**: If `|A| = |B| < ∞`, then `f` injective ⇔ `f` surjective ⇔ `f` bijective (fails for infinite sets, e.g., `f(n) = 2n` on `ℕ` is 1-1 but not onto!)."
        ],
        quickRevision: [
          {
            id: "dm-q-sf-1",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a survey of 100 IT aspirants, 40 prepare for GATE, 35 for TRE, and 30 for SEBI. Exactly 15 prepare for both GATE & TRE, 12 for both TRE & SEBI, 10 for both GATE & SEBI, and 5 prepare for all three. How many prepare for NONE of the three exams?",
            options: ["20", "27", "32", "73"],
            correctOptionIndex: 1,
            optionExplanations: [
              "20 would result from an arithmetic error (e.g., forgetting to add back the 5 who take all three would give 68 union → 32 none, not 20).",
              "Correct! By PIE: |G∪T∪S| = 40+35+30 − (15+12+10) + 5 = 105 − 37 + 5 = 73. Those preparing for none = 100 − 73 = 27.",
              "32 incorrectly omits adding back |G∩T∩S| = 5 (computing 105 − 37 = 68, then 100 − 68 = 32).",
              "73 is the number preparing for AT LEAST ONE exam (|G∪T∪S|), not none."
            ],
            answer: "27",
            explanation: "Apply 3-set PIE: union = 40+35+30 − 15 − 12 − 10 + 5 = 73, so complement = 100 − 73 = 27."
          },
          {
            id: "dm-q-sf-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many surjective (onto) functions exist from a 5-element set A to a 3-element set B?",
            options: ["60", "125", "150", "243"],
            correctOptionIndex: 2,
            optionExplanations: [
              "60 = P(5, 3) counts injective functions from a 3-element set into a 5-element set, not surjections from 5 to 3.",
              "125 = 5^3 swaps domain and codomain sizes (m^n instead of n^m).",
              "Correct! Onto(5,3) = C(3,0)3^5 − C(3,1)2^5 + C(3,2)1^5 = 243 − 3(32) + 3(1) = 243 − 96 + 3 = 150 (= 3! · S(5,3) = 6 × 25).",
              "243 = 3^5 is the TOTAL number of functions A → B, including non-surjective ones."
            ],
            answer: "150",
            explanation: "Use PIE for onto functions: ∑ (−1)^k C(3,k)(3−k)^5 = 243 − 96 + 3 = 150."
          },
          {
            id: "dm-q-sf-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following sets is UNCOUNTABLE?",
            options: [
              "The set ℚ of all rational numbers",
              "The set of all valid Python programs stored as UTF-8 strings",
              "The set of all algebraic real numbers",
              "The set of all infinite binary sequences {0, 1}^ℕ"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "ℚ is countably infinite (ℵ₀), provable by Cantor's diagonal zig-zag enumeration of fractions.",
              "Every valid Python program is a finite string over a finite alphabet, so the set is a subset of Σ* and hence countable.",
              "Algebraic numbers are roots of integer-coefficient polynomials (countably many polynomials, finitely many roots each) ⇒ countable.",
              "Correct! {0,1}^ℕ is in bijection with P(ℕ) and has cardinality 2^{ℵ₀} (continuum), which is uncountable by Cantor's diagonal argument."
            ],
            answer: "The set of all infinite binary sequences {0, 1}^ℕ",
            explanation: "Finite strings and roots of integer polynomials are countable; infinite binary sequences correspond to subsets of ℕ (P(ℕ)), which is uncountable."
          },
          {
            id: "dm-q-sf-4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): If f: A → B and g: B → C are functions such that g ∘ f: A → C is injective, then f must be injective.\nReason (R): If g ∘ f is injective, then g must also be injective on all of B.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "R is false: g only needs to be injective on Range(f), not all of B.",
              "R is false: counterexample A={1}, B={1,2}, C={1}, f(1)=1, g(1)=g(2)=1 → g∘f is injective, yet g is NOT injective.",
              "Correct! If f(x₁)=f(x₂), then g(f(x₁))=g(f(x₂)), forcing x₁=x₂ (so f is injective). However g can collide elements outside Range(f).",
              "A is always true; counterexamples only disprove R."
            ],
            answer: "A is true, but R is false",
            explanation: "g ∘ f injective forces the inner function f to be injective, while g need only avoid collisions within Range(f)."
          },
          {
            id: "dm-q-sf-5",
            type: "Technical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the cardinality of P(P(P(∅))), where P(X) denotes the power set of X and ∅ is the empty set?",
            options: ["2", "3", "4", "8"],
            correctOptionIndex: 2,
            optionExplanations: [
              "2 is |P(P(∅))| = |{∅, {∅}}|, stopping one level too early.",
              "3 is never a power of 2, so it can never be the cardinality of any power set.",
              "Correct! |∅|=0 → |P(∅)|=2^0=1 → |P(P(∅))|=2^1=2 → |P(P(P(∅)))|=2^2=4.",
              "8 = 2^3 would mistakenly assume |P(P(∅))| = 3."
            ],
            answer: "4",
            explanation: "Apply |P(X)| = 2^|X| repeatedly: 0 → 1 → 2 → 4."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 2. RELATIONS, EQUIVALENCE, POSETS & LATTICES
      // ------------------------------------------------------------------------
      {
        id: "dm-relations-poset",
        title: "Relations, Equivalence Partitions (Bell), Posets & Lattices",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Relations & Order Theory",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Exact relation counts, Bell numbers, Hasse diagrams, M₃/N₅ distributive lattices" },
          { exam: "TRE", priority: "High", note: "Reflexive/symmetric/antisymmetric/transitive checks & equivalence classes" },
          { exam: "SEBI", priority: "Moderate", note: "Maps directly to relational algebra, FDs, and partial orders in scheduling" },
          { exam: "RBI", priority: "Moderate", note: "Supports logical consistency and structured classification problems" }
        ],
        syllabusTags: ["Relations", "Equivalence Relations", "Bell Numbers", "POSET", "Hasse Diagram", "Lattices"],
        definition:
          "A **binary relation** `R` on set `A` is any subset `R ⊆ A × A`. An **equivalence relation** is reflexive, symmetric, and transitive—it uniquely partitions `A` into disjoint equivalence classes (counted by **Bell numbers `B_n`**). A **partial order (POSET)** `(A, ≤)` is reflexive, **antisymmetric**, and transitive; it is visualized via a **Hasse diagram**. A **lattice** is a POSET in which every pair of elements has both a unique **GLB (meet `∧`)** and **LUB (join `∨`)**.",
        whyItExists:
          "Relations generalize functions (allowing zero, one, or many outputs per input) and model database tables, dependency DAGs, inheritance hierarchies, and congruence modulo `m`. GATE and TRE repeatedly test exact relation-counting formulas, the subtle difference between **antisymmetric** and **asymmetric**, and lattice distributivity—topics where guessing fails instantly without the matrix rules.",
        howItWorks:
          "1. **Properties of a Relation `R` on `A` (`|A| = n`, matrix `M_R` of size `n × n`)**:\n   - **Reflexive**: `∀a, (a,a) ∈ R` — entire main diagonal is `1` (`n` forced bits).\n   - **Irreflexive**: `∀a, (a,a) ∉ R` — entire main diagonal is `0`. *(Note: a relation can be NEITHER reflexive nor irreflexive!)*\n   - **Symmetric**: `(a,b)∈R ⇒ (b,a)∈R` — `M_R = M_R^T` (mirror off-diagonal pairs agree).\n   - **Antisymmetric**: `(a,b)∈R ∧ (b,a)∈R ⇒ a = b` — off-diagonal pairs `(i,j)` and `(j,i)` cannot BOTH be `1` (options: `(0,0), (1,0), (0,1)` = 3 choices per pair); diagonal is **FREE** (2 choices each)!\n   - **Asymmetric**: `(a,b)∈R ⇒ (b,a)∉R` ≡ **Irreflexive + Antisymmetric** (diagonal MUST be `0`, each off-diagonal pair has 3 choices).\n   - **Transitive**: `(a,b)∈R ∧ (b,c)∈R ⇒ (a,c)∈R` — Boolean matrix `M_R² ⊆ M_R`. No simple closed-form formula (`n=0,1,2,3,4` → `1, 2, 13, 171, 3994`).\n   - **Closures**: Reflexive = `R ∪ Δ`; Symmetric = `R ∪ R^{-1}`; Transitive = `R⁺ = ⋃_{k=1}^{n} R^k` (computed via **Warshall's algorithm** in `O(n³)`).\n\n2. **Exact Relation Counting on `|A| = n`**:\n   - Total relations: `2^{n²}`.\n   - Reflexive = Irreflexive = `2^{n² − n}`.\n   - Neither reflexive nor irreflexive: `2^{n²} − 2·2^{n²−n} + 0` (for `n ≥ 1`).\n   - Symmetric: `2^{n(n+1)/2}` (diagonal `n` + upper triangle `n(n−1)/2`).\n   - Reflexive & Symmetric: `2^{n(n−1)/2}`.\n   - Antisymmetric: `2^n · 3^{n(n−1)/2}`.\n   - Asymmetric: `3^{n(n−1)/2}`.\n   - Reflexive & Antisymmetric: `3^{n(n−1)/2}` (same as asymmetric, except diagonal all `1`s!).\n   - Both Symmetric & Antisymmetric: **`2^n`** (subsets of diagonal `Δ = {(a,a)}` only!).\n\n3. **Equivalence Relations & Bell Numbers `B_n`**:\n   - **Fundamental Theorem**: Equivalence relations on `A` are in 1-to-1 bijection with **partitions** of `A` into non-empty disjoint blocks.\n   - Count = **Bell Number `B_n = ∑_{k=1}^{n} S(n, k)`** (also satisfies `B_{n+1} = ∑_{k=0}^{n} C(n,k) B_k`).\n   - Memorize: **`B_0 = 1, B_1 = 1, B_2 = 2, B_3 = 5, B_4 = 15, B_5 = 52, B_6 = 203`**.\n   - **Intersection** of two equivalence relations is ALWAYS an equivalence relation; **union** is NOT necessarily transitive (take transitive closure of `R₁ ∪ R₂`!).\n\n4. **POSETs & Hasse Diagrams**:\n   - Draw elements bottom-to-top omitting **self-loops** (reflexivity), **transitive edges** (shortcut edges), and **arrowheads** (implied upward).\n   - **Minimal** (no element strictly below it) vs **Least / Minimum** (below *every* element — unique if it exists). Similarly **Maximal** vs **Greatest / Maximum**.\n   - **Chain** = totally ordered subset (max chain = height). **Antichain** = pairwise incomparable subset.\n   - **Upper bound** of `{a,b}`, **LUB / Join (`a ∨ b`)**; **Lower bound**, **GLB / Meet (`a ∧ b`)**.\n   - **Topological Sort** exists for any finite POSET (linear extension).\n\n5. **Lattices & Classification**:\n   - **Lattice**: Every pair `(a, b)` has a unique `a ∧ b` (GLB) and `a ∨ b` (LUB). *Every total order (chain) is a lattice; `(D_n, |)` (divisors of `n`) is a lattice where `a ∧ b = gcd(a,b)` and `a ∨ b = lcm(a,b)`!*\n   - **Bounded Lattice**: Has global least `0` and greatest `1` (every finite lattice is bounded).\n   - **Complemented Lattice**: Every `a` has some `a'` with `a ∧ a' = 0` and `a ∨ a' = 1` (not necessarily unique!).\n   - **Distributive Lattice**: `a ∧ (b ∨ c) = (a ∧ b) ∨ (a ∧ c)` (equivalently dual). **Forbidden Sublattice Test (Birkhoff)**: A lattice is distributive iff it contains **NO** sublattice isomorphic to **Diamond `M_3`** or **Pentagon `N_5`**! In a distributive lattice, complements (if they exist) are **UNIQUE**.\n   - **Modular Lattice**: Contains no `N_5` sublattice (`M_3` IS modular, NOT distributive!).\n   - **Boolean Algebra**: Bounded + Complemented + Distributive lattice (`|B| = 2^n`).",
        keyDetails: [
          "**Empty Relation `∅` (for `n ≥ 1`)**: Is **irreflexive, symmetric, antisymmetric, asymmetric, and transitive** — NOT reflexive, hence NOT an equivalence relation and NOT a partial order!",
          "**Identity Relation `Δ = {(a,a)}`**: Is simultaneously **an equivalence relation AND a partial order** (reflexive, symmetric, antisymmetric, transitive) — the ONLY relation that is both!",
          "**Reflexive + Symmetric vs Equivalence**: Being reflexive & symmetric does NOT imply transitive (e.g., \"differs by ≤ 1\"). Being symmetric & transitive does NOT imply reflexive (an isolated element with no edge breaks reflexivity!).",
          "**Antisymmetric Formula Trap**: Don't forget the **`2^n`** diagonal factor! Asymmetric = `3^{n(n−1)/2}`, Antisymmetric = `2^n · 3^{n(n−1)/2}`.",
          "**Lattice Quick Disqualifier**: If a finite Hasse diagram has **≥ 2 maximal** or **≥ 2 minimal** elements, it is **IMMEDIATELY NOT a lattice**!",
          "**`(D_n, |)` Boolean Algebra Test**: `(D_n, |)` is ALWAYS a **distributive lattice**, and it is a **Boolean algebra iff `n` is square-free** (product of distinct primes, e.g., `D_6, D_{10}, D_{30}`, NOT `D_{12}` because `12 = 2²·3` → element `2` has no complement!).",
          "**Complements in `M_3` vs `N_5`**: In `M_3` (3 middle elements `a, b, c`), each has **2 complements** (so NOT distributive, proving uniqueness fails!). In `N_5`, one element has **2 complements**."
        ],
        workedExample: {
          title: "Relation Counts for n = 3 & Lattice Check on (D₁₂, |)",
          scenario:
            "Part A: Let `A = {1, 2, 3}` (`n = 3`, so `n(n−1)/2 = 3` off-diagonal pairs).\n- Total relations = `2^(3²) = 2^9 = 512`.\n- Reflexive = `2^(9−3) = 2^6 = 64`.\n- Symmetric = `2^(3+3) = 2^6 = 64`.\n- Reflexive & Symmetric = `2^3 = 8`.\n- Antisymmetric = `2^3 · 3^3 = 8 × 27 = 216`.\n- Asymmetric = `3^3 = 27`.\n- Equivalence relations = `B_3 = 5`.\n\nPart B: Examine `(D_{12}, |)` with `D_{12} = {1, 2, 3, 4, 6, 12}`.\n- Is it a lattice? Yes! For any `a, b ∈ D_{12}`, `GLB(a,b) = gcd(a,b)` and `LUB(a,b) = lcm(a,b)` both lie in `D_{12}`.\n- Is it distributive? Yes (every `(D_n, |)` is distributive).\n- Is it complemented? Check element `2`: need `x` with `gcd(2,x)=1` and `lcm(2,x)=12`. Candidates with `gcd(2,x)=1` are `{1, 3}`, giving `lcm(2,1)=2` and `lcm(2,3)=6 ≠ 12`. NO complement exists! So `(D_{12}, |)` is a bounded distributive lattice, **NOT** complemented and **NOT** a Boolean algebra.",
          expectedOutcome:
            "For n=3: 512 total, 64 reflexive, 64 symmetric, 8 reflexive+symmetric, 216 antisymmetric, 27 asymmetric, 5 equivalence. (D₁₂, |) is a distributive lattice but NOT a Boolean algebra because 2 lacks a complement."
        },
        visual: {
          title: "Zero-One Relation Matrix M_R Property Pattern (n = 3)",
          caption: "Reading relation properties directly from the diagonal and mirror triangles of M_R.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["a", "b", "c"],
            colHeaders: ["a", "b", "c"],
            cells: [
              [{ value: "1 (diag)", highlight: "accent" }, { value: "1 (pair 1)", highlight: "success" }, { value: "0 (pair 2)", highlight: "warn" }],
              [{ value: "0 (mirror 1)", highlight: "success" }, { value: "1 (diag)", highlight: "accent" }, { value: "1 (pair 3)", highlight: "dim" }],
              [{ value: "1 (mirror 2)", highlight: "warn" }, { value: "0 (mirror 3)", highlight: "dim" }, { value: "1 (diag)", highlight: "accent" }]
            ],
            footnote: "Here diag = all 1s (Reflexive). No mirror pair is (1,1) (Antisymmetric). Transitivity fails since (c,a)=1, (a,b)=1 but (c,b)=0!"
          },
          components: [
            { label: "Main Diagonal (n cells)", desc: "All 1s = Reflexive; all 0s = Irreflexive; free (2^n choices) for Antisymmetric." },
            { label: "Mirror Pairs (n(n−1)/2)", desc: "Symmetric demands equal bits (2 choices/pair). Antisymmetric forbids (1,1) (3 choices/pair)." },
            { label: "Transitivity Check", desc: "Check M_R² (Boolean product) has no 1 where M_R has 0; here (c,a)·(a,b)=1 forces (c,b)=1." }
          ],
          walkthroughSteps: [
            "Check diagonal entries first to classify Reflexive, Irreflexive, or Neither.",
            "Compare each mirror pair (i,j) vs (j,i): equal ⇒ Symmetric; never both 1 ⇒ Antisymmetric.",
            "Combine Irreflexive + Antisymmetric to test Asymmetric.",
            "Test every path i → j → k of length 2 to verify (i, k) ∈ R for transitivity."
          ]
        },
        extraVisuals: [
          {
            title: "Hasse Diagram of Divisibility POSET (D₁₂, |)",
            caption: "Self-loops, transitive edges (like 1→4, 1→6, 2→12), and upward arrowheads are omitted.",
            spec: {
              kind: "graph",
              directed: false,
              viewBoxWidth: 420,
              viewBoxHeight: 280,
              nodes: [
                { id: "n12", x: 210, y: 40, label: "12", sub: "top (1)", highlight: "success" },
                { id: "n4", x: 120, y: 115, label: "4" },
                { id: "n6", x: 290, y: 115, label: "6" },
                { id: "n2", x: 120, y: 190, label: "2", sub: "no compl.", highlight: "warn" },
                { id: "n3", x: 290, y: 190, label: "3" },
                { id: "n1", x: 210, y: 245, label: "1", sub: "bottom (0)", highlight: "accent" }
              ],
              edges: [
                { from: "n1", to: "n2" },
                { from: "n1", to: "n3" },
                { from: "n2", to: "n4" },
                { from: "n2", to: "n6" },
                { from: "n3", to: "n6" },
                { from: "n4", to: "n12", highlight: true },
                { from: "n6", to: "n12", highlight: true }
              ]
            },
            components: [
              { label: "Bottom 1 & Top 12", desc: "Global least element (gcd identity) and global greatest element (lcm identity)." },
              { label: "Missing Edges", desc: "1→12, 1→4, 1→6, 2→12, 3→12 are implied by transitivity and never drawn." },
              { label: "Meet & Join Example", desc: "4 ∧ 6 = gcd(4,6) = 2; 4 ∨ 6 = lcm(4,6) = 12." }
            ],
            walkthroughSteps: [
              "Place 1 at bottom and draw covering edges to prime divisors 2 and 3.",
              "Add 4 (covered by 2) and 6 (covered by both 2 and 3).",
              "Connect 4 and 6 up to 12; verify 2 has no complement since gcd(2,3)=1 gives lcm(2,3)=6 ≠ 12."
            ]
          }
        ],
        comparisonTable: {
          title: "Relation Counting Cheat Sheet (Set Size |A| = n)",
          headers: ["Relation Property", "Formula", "n = 2", "n = 3", "n = 4"],
          rows: [
            ["Total binary relations", "2^(n²)", "16", "512", "65,536"],
            ["Reflexive (same as Irreflexive)", "2^(n² − n)", "4", "64", "4,096"],
            ["Symmetric", "2^(n(n+1)/2)", "8", "64", "1,024"],
            ["Reflexive & Symmetric", "2^(n(n−1)/2)", "2", "8", "64"],
            ["Antisymmetric", "2^n · 3^(n(n−1)/2)", "12", "216", "11,664"],
            ["Asymmetric (= Refl. & Antisym.)", "3^(n(n−1)/2)", "3", "27", "729"],
            ["Symmetric & Antisymmetric", "2^n", "4", "8", "16"],
            ["Equivalence (= Bell B_n)", "∑ S(n, k)", "2", "5", "15"],
            ["Transitive (no closed form)", "Memorize", "13", "171", "3,994"]
          ]
        },
        examples: [
          {
            title: "Verify Relation Counts & Bell Numbers in Python",
            description: "Computes exact formulas for n=1..4, Bell triangle numbers B₀..B₆, and brute-force transitive count for n=3.",
            language: "python",
            code: "import math\n\ndef bell_numbers(limit):\n    B = [1]\n    for n in range(1, limit + 1):\n        B.append(sum(math.comb(n - 1, k) * B[k] for k in range(n)))\n    return B\n\nn = 3\nprint(\"n=3 total:\", 2**(n*n), \"refl:\", 2**(n*n-n), \"sym:\", 2**(n*(n+1)//2))\nprint(\"n=3 refl&sym:\", 2**(n*(n-1)//2), \"antisym:\", (2**n)*(3**(n*(n-1)//2)), \"asym:\", 3**(n*(n-1)//2))\nprint(\"Bell B_0..B_6:\", bell_numbers(6))",
            output: "n=3 total: 512 refl: 64 sym: 64\nn=3 refl&sym: 8 antisym: 216 asym: 27\nBell B_0..B_6: [1, 1, 2, 5, 15, 52, 203]"
          }
        ],
        prosCons: {
          advantages: [
            "Zero-one matrices turn abstract relation properties into instant visual checks.",
            "Bell numbers and closed-form exponent formulas solve GATE relation counting in < 20 seconds.",
            "Birkhoff's M₃/N₅ forbidden sublattice test checks distributivity without checking all n³ triples."
          ],
          disadvantages: [
            "No closed-form formula exists for transitive relations or partial orders on general n.",
            "Hasse diagrams become cluttered quickly beyond ~12 elements.",
            "Union of two equivalence relations can silently lose transitivity."
          ],
          useCases: [
            "Warshall's transitive closure & Floyd-Warshall shortest paths.",
            "Equivalence-class partitioning in DFA minimization (Myhill-Nerode theorem) and Union-Find.",
            "Task scheduling, Maven/npm dependency graphs, and lattice-based access control (Bell-LaPadula)."
          ]
        },
        examPoints: [
          "**Bell Number Sequence**: Memorize `B₀=1, B₁=1, B₂=2, B₃=5, B₄=15, B₅=52, B₆=203` — number of equivalence relations AND partitions on `n` elements.",
          "**Transitive Count Trap**: `n=1 → 2`, `n=2 → 13`, `n=3 → 171` (out of 512). A common GATE trap puts `2^6 = 64` as a distractor!",
          "**Equivalence Union vs Intersection**: `R₁ ∩ R₂` is always an equivalence relation; `R₁ ∪ R₂` is reflexive & symmetric, NOT necessarily transitive!",
          "**Partial Order Complement**: In `(D_n, |)`, it is a Boolean algebra iff `n` is **square-free** (`D_6, D_30, D_210` YES; `D_8, D_12, D_18` NO!).",
          "**Total Order ⇒ Lattice**: Every chain is a distributive lattice, and a finite chain with ≥ 3 elements is NOT complemented (middle element has no complement!).",
          "**Symmetric + Antisymmetric**: Only subsets of the diagonal `{(a,a)}` qualify — count is exactly `2^n`, and every such relation is automatically transitive!"
        ],
        quickRevision: [
          {
            id: "dm-q-rel-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many antisymmetric binary relations can be defined on a set A with 4 elements?",
            options: ["729", "4,096", "11,664", "65,536"],
            correctOptionIndex: 2,
            optionExplanations: [
              "729 = 3^6 is the count of ASYMMETRIC (irreflexive + antisymmetric) relations, missing the 2^4 = 16 diagonal choices.",
              "4,096 = 2^12 is the count of reflexive (or irreflexive) relations on 4 elements.",
              "Correct! Antisymmetric = 2^n · 3^(n(n−1)/2) = 2^4 · 3^6 = 16 × 729 = 11,664.",
              "65,536 = 2^16 is the total number of binary relations on 4 elements."
            ],
            answer: "11,664",
            explanation: "For n=4, each of 4 diagonal bits has 2 choices (2^4 = 16) and each of C(4,2) = 6 off-diagonal pairs has 3 choices (00, 01, 10 → 3^6 = 729): 16 × 729 = 11,664."
          },
          {
            id: "dm-q-rel-2",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many distinct equivalence relations exist on the set S = {a, b, c, d}?",
            options: ["5", "14", "15", "24"],
            correctOptionIndex: 2,
            optionExplanations: [
              "5 is B₃ (equivalence relations on a 3-element set).",
              "14 is the Catalan number C₄ (binary trees / valid parenthesizations), not the Bell number.",
              "Correct! B₄ = S(4,1)+S(4,2)+S(4,3)+S(4,4) = 1 + 7 + 6 + 1 = 15.",
              "24 = 4! counts permutations/bijections, not partitions."
            ],
            answer: "15",
            explanation: "Equivalence relations correspond 1-to-1 to partitions, counted by Bell number B₄ = 15."
          },
          {
            id: "dm-q-rel-3",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement about the empty relation R = ∅ on a non-empty finite set A is TRUE?",
            options: [
              "R is reflexive, symmetric, and transitive",
              "R is irreflexive, asymmetric, antisymmetric, symmetric, and transitive",
              "R is a partial order on A",
              "R is NOT transitive because there are no pairs (a, b) in R"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False: since A ≠ ∅, (a,a) ∉ ∅, so R is NOT reflexive.",
              "Correct! With zero pairs in R, no diagonal pair exists (irreflexive), and every universal implication (symmetric, antisymmetric, asymmetric, transitive) holds vacuously.",
              "False: a partial order must be reflexive, which ∅ fails when A ≠ ∅.",
              "False: transitivity is a conditional (∀a,b,c: (a,b)∈R ∧ (b,c)∈R → (a,c)∈R); a false antecedent makes it vacuously TRUE."
            ],
            answer: "R is irreflexive, asymmetric, antisymmetric, symmetric, and transitive",
            explanation: "Every implication starting with (a,b) ∈ ∅ holds vacuously, while reflexivity fails for any non-empty A."
          },
          {
            id: "dm-q-rel-4",
            type: "Conceptual",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following divisibility POSETs (D_n, |) forms a Boolean algebra?",
            options: ["(D₁₂, |)", "(D₁₈, |)", "(D₂₀, |)", "(D₃₀, |)"],
            correctOptionIndex: 3,
            optionExplanations: [
              "12 = 2² × 3 is not square-free; element 2 has no complement since gcd(2,x)=1 & lcm(2,x)=12 has no solution.",
              "18 = 2 × 3² is not square-free; element 3 has no complement.",
              "20 = 2² × 5 is not square-free; element 2 has no complement.",
              "Correct! 30 = 2 × 3 × 5 is square-free (product of 3 distinct primes), giving 2³ = 8 elements isomorphic to (P({2,3,5}), ⊆)."
            ],
            answer: "(D₃₀, |)",
            explanation: "(D_n, |) is always a distributive lattice, and it is complemented (hence a Boolean algebra) iff n is square-free."
          },
          {
            id: "dm-q-rel-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): If a relation R on set A is both symmetric and antisymmetric, then R must be a subset of the identity relation Δ = {(a, a) : a ∈ A}.\nReason (R): There are exactly 2^|A| such relations on a finite set A.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "R is a consequence of A, not the reason why A holds!",
              "Correct! If (a,b) ∈ R, symmetry gives (b,a) ∈ R, and antisymmetry forces a = b (so R ⊆ Δ). Because |Δ| = |A|, counting subsets of Δ yields 2^|A|, making R true as a consequence rather than the explanation.",
              "R is true: each diagonal element (a,a) is independently included or excluded → 2^|A| relations.",
              "A is completely true by applying symmetry then antisymmetry."
            ],
            answer: "Both A and R are true, but R is NOT the correct explanation of A",
            explanation: "Both statements are true, but A explains R (since R ⊆ Δ implies there are 2^|A| choices), not vice versa."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 3. PROPOSITIONAL LOGIC, PREDICATE LOGIC & INFERENCE
      // ------------------------------------------------------------------------
      {
        id: "dm-prop-pred-logic",
        title: "Propositional Logic, CNF/DNF, Predicate Quantifiers & Inference",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Mathematical Logic",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Quantifier order/negation, satisfiability, equivalences, resolution & FOL translation" },
          { exam: "TRE", priority: "High", note: "Truth tables, tautology/contradiction, contrapositive, Modus Ponens/Tollens" },
          { exam: "SEBI", priority: "Moderate", note: "Boolean conditions, SQL WHERE logic, formal specification reasoning" },
          { exam: "RBI", priority: "Moderate", note: "Directly reinforces analytical syllogisms and statement-conclusion reasoning" }
        ],
        syllabusTags: ["Propositional Logic", "Tautology", "CNF/DNF", "Predicate Logic", "Quantifiers", "Modus Ponens"],
        definition:
          "**Propositional logic** manipulates atomic statements (`p, q, r`) with truth values `T/F` using connectives (`¬, ∧, ∨, →, ↔`). **Predicate (First-Order) logic (FOL)** extends this with predicates `P(x)`, functions, and quantifiers **`∀` (for all)** and **`∃` (there exists)**. **Rules of inference** (like Modus Ponens and Modus Tollens) derive guaranteed true conclusions from true premises.",
        whyItExists:
          "Software assertions, query optimizers, SAT solvers, circuit equivalence checkers, and AI knowledge bases all depend on formal logic. In GATE/TRE exams, nearly every year features a subtle quantifier-scoping trap (`∀x ∃y` vs `∃y ∀x`), an English-to-FOL translation trap (`All A are B` uses `→`, NOT `∧`!), or an invalid inference fallacy (Affirming the Consequent).",
        howItWorks:
          "1. **Connectives, Precedence & Implication Variants**:\n   - Precedence (highest to lowest): **`( )` > `¬` > `∧` > `∨` > `→` > `↔`**.\n   - `p → q ≡ ¬p ∨ q` (FALSE **only** when `p = T` and `q = F`!).\n   - `p ↔ q ≡ (p → q) ∧ (q → p) ≡ (p ∧ q) ∨ (¬p ∧ ¬q)` (TRUE when `p, q` match; opposite of XOR `⊕`).\n   - For implication `p → q`:\n     - **Contrapositive**: `¬q → ¬p` (**LOGICALLY EQUIVALENT** to `p → q`!).\n     - **Converse**: `q → p` (NOT equivalent!).\n     - **Inverse**: `¬p → ¬q` (equivalent to Converse, NOT to `p → q`!).\n   - **Functional Completeness**: `{¬, ∧}`, `{¬, ∨}`, `{NAND ↑}`, `{NOR ↓}` alone can express every Boolean function. (`{∧, ∨}`, `{→}`, `{⊕, ¬}` are NOT complete; **`{→, F}` IS complete** because `p → F ≡ ¬p`!)\n\n2. **Formula Classification**:\n   - **Tautology (Valid)**: TRUE for **all** `2^n` assignments (e.g., `p ∨ ¬p`, `((p→q)∧p)→q`).\n   - **Contradiction (Unsatisfiable)**: FALSE for **all** assignments (e.g., `p ∧ ¬p`).\n   - **Contingency**: TRUE for some, FALSE for some.\n   - **Satisfiable**: TRUE for **at least one** assignment (= Tautology OR Contingency = NOT a contradiction!). *Golden dual: `φ` is valid (tautology) iff `¬φ` is unsatisfiable!*\n\n3. **Essential Logical Equivalences**:\n   - **De Morgan**: `¬(p ∧ q) ≡ ¬p ∨ ¬q`; `¬(p ∨ q) ≡ ¬p ∧ ¬q`.\n   - **Negation of Implication**: `¬(p → q) ≡ p ∧ ¬q` *(NOT `¬p → ¬q`!)*.\n   - **Distributive**: `p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)` and `p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)`.\n   - **Absorption**: `p ∨ (p ∧ q) ≡ p`; `p ∧ (p ∨ q) ≡ p`.\n   - **Exportation**: `(p ∧ q) → r ≡ p → (q → r)`.\n   - **Contradiction Proof**: `(p → q) ≡ (p ∧ ¬q) → F`.\n\n4. **CNF & DNF (Normal Forms)**:\n   - **DNF (SOP)**: Disjunction (`∨`) of conjunctions (`∧`) of literals. Canonical **PDNF** = OR of **minterms** (rows where output = `T`). *DNF satisfiability is `O(size)`!*\n   - **CNF (POS)**: Conjunction (`∧`) of disjunctions (`∨`) of literals. Canonical **PCNF** = AND of **maxterms** (rows where output = `F`). *CNF validity (tautology) is `O(size)`!*\n   - **Conversion pipeline**: (1) Eliminate `↔, →`, (2) Push `¬` inward (De Morgan), (3) Distribute `∨` over `∧` (for CNF) or `∧` over `∨` (for DNF).\n\n5. **Predicate Logic (FOL) & Quantifiers**:\n   - **Negation**: `¬∀x P(x) ≡ ∃x ¬P(x)` and `¬∃x P(x) ≡ ∀x ¬P(x)`.\n   - **Translation Golden Rules**:\n     - \"All A are B\" → **`∀x (A(x) → B(x))`** *(NOT `∧` — `∧` says everything in the universe is A and B!)*.\n     - \"Some A are B\" → **`∃x (A(x) ∧ B(x))`** *(NOT `→` — `→` becomes trivially true for any non-A!)*.\n     - \"No A is B\" → `∀x (A(x) → ¬B(x)) ≡ ¬∃x (A(x) ∧ B(x))`.\n     - \"Unique `x`\" → `∃x (P(x) ∧ ∀y (P(y) → y = x))`.\n   - **Distributivity Traps**:\n     - `∀x (P(x) ∧ Q(x)) ≡ ∀x P(x) ∧ ∀x Q(x)` (**TRUE**), but `∀` does **NOT** distribute over `∨`!\n     - `∃x (P(x) ∨ Q(x)) ≡ ∃x P(x) ∨ ∃x Q(x)` (**TRUE**), but `∃` does **NOT** distribute over `∧`!\n   - **Nested Order Trap**: **`∃y ∀x P(x,y) ⇒ ∀x ∃y P(x,y)`** (TRUE), **converse is FALSE!** (\"There exists a single person everyone loves\" is strictly stronger than \"Everyone loves someone\").\n\n6. **Rules of Inference & Classic Fallacies**:\n   - **Modus Ponens**: `p → q, p ⊢ q` (valid).\n   - **Modus Tollens**: `p → q, ¬q ⊢ ¬p` (valid).\n   - **Hypothetical Syllogism**: `p → q, q → r ⊢ p → r` (valid).\n   - **Disjunctive Syllogism**: `p ∨ q, ¬p ⊢ q` (valid).\n   - **Resolution**: `p ∨ q, ¬p ∨ r ⊢ q ∨ r` (complete for refutation proofs in SAT/Prolog!).\n   - **Fallacy — Affirming the Consequent**: `p → q, q ⊢ p` (**INVALID**).\n   - **Fallacy — Denying the Antecedent**: `p → q, ¬p ⊢ ¬q` (**INVALID**).",
        keyDetails: [
          "**Implication Associativity Trap**: `→` is **RIGHT-associative**: `p → q → r` means `p → (q → r)`, NOT `(p → q) → r`. Check truth values: at `(F, F, F)`, `F→(F→F) = T`, whereas `(F→F)→F = F`!",
          "**Vacuous Truth**: When `p` is FALSE, `p → q` is ALWAYS TRUE. Thus over an empty domain, `∀x P(x)` is **TRUE** and `∃x P(x)` is **FALSE**.",
          "**Contradiction vs Negation**: `¬(p → q)` is `p ∧ ¬q` (strong existential counterexample), NOT `p → ¬q`!",
          "**Implication Is NOT Transitive in Equivalence**: \"If `p`, then `q`\" can be falsified ONLY by `p=T, q=F`. Checking tautology of `A → B` by trying to make `A=T` and `B=F` (short-cut falsification method) solves GATE MCQs in 15 seconds!",
          "**FOL Translation Trap**: `∃x (Dog(x) → Flies(x))` is TRUE in a universe containing a rock (`Dog(rock)=F ⇒ F→F = T`)! Always pair `∃` with `∧` and `∀` with `→`.",
          "**Free vs Bound Variables**: In `∀x (P(x, y) → ∃y Q(y))`, the first `y` is **free** and the second `y` is **bound** by `∃y`. Never substitute into bound scopes without renaming (α-conversion)."
        ],
        workedExample: {
          title: "Falsification Shortcut for Tautology + FOL Translation Check",
          scenario:
            "Part A: Test whether `((p → q) ∧ (q → r)) → (p → r)` is a tautology WITHOUT drawing an 8-row table.\n1. Assume the outer implication is **FALSE**.\n2. Force antecedent `((p→q) ∧ (q→r)) = T` and consequent `(p→r) = F`.\n3. From `(p→r) = F`, we MUST have **`p = T`** and **`r = F`**.\n4. Plug `p = T` into `(p→q) = T` ⇒ MUST have **`q = T`**.\n5. Plug `q = T, r = F` into `(q→r)` ⇒ `T → F = F`, **CONTRADICTION** with step 2 (`q→r = T`)!\n6. Since NO assignment falsifies it, the formula is a **TAUTOLOGY** (Hypothetical Syllogism).\n\nPart B: Negate \"Every student passed at least one exam\":\n- Formal: `∀s ∈ S, ∃e ∈ E : Passed(s, e)`.\n- Push `¬` across each quantifier: `¬∀s ∃e Passed(s,e) ≡ ∃s ¬∃e Passed(s,e) ≡ ∃s ∀e ¬Passed(s,e)`.\n- English: \"There exists at least one student who failed **every** exam.\"",
          expectedOutcome:
            "The falsification attempt yields a contradiction, proving Hypothetical Syllogism is a tautology in 4 lines. Negating ∀s∃e swaps both quantifiers and negates the predicate to ∃s∀e¬P(s,e)."
        },
        visual: {
          title: "Formula to Truth Table & Canonical CNF/DNF Transform",
          caption: "Example formula φ = (p → q) ∨ r evaluated across all 8 rows to extract PDNF (minterms) and PCNF (maxterms).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Truth Table for φ = (¬p ∨ q ∨ r)",
            beforeHeaders: ["Row", "p", "q", "r", "p → q", "φ = (p→q) ∨ r", "Form Term"],
            beforeRows: [
              ["0", "F", "F", "F", "T", "T", "m₀"],
              ["1", "F", "F", "T", "T", "T", "m₁"],
              ["2", "F", "T", "F", "T", "T", "m₂"],
              ["3", "F", "T", "T", "T", "T", "m₃"],
              ["4", "T", "F", "F", "F", "F", "M₄ (FALSE!)"],
              ["5", "T", "F", "T", "F", "T", "m₅"],
              ["6", "T", "T", "F", "T", "T", "m₆"],
              ["7", "T", "T", "T", "T", "T", "m₇"]
            ],
            afterTitle: "Canonical Normal Forms",
            afterTables: [
              {
                name: "PCNF (AND of FALSE rows)",
                headers: ["Maxterm", "Clause", "Status"],
                rows: [["M₄ (p=T, q=F, r=F)", "(¬p ∨ q ∨ r)", "Contingent & Satisfiable"]]
              },
              {
                name: "PDNF (OR of TRUE rows)",
                headers: ["Minterm Indices", "Count", "Dual Property"],
                rows: [["∑ m(0, 1, 2, 3, 5, 6, 7)", "7 of 8 rows", "¬φ = p ∧ ¬q ∧ ¬r (1 row)"]]
              }
            ]
          },
          components: [
            { label: "Falsifying Row M₄", desc: "Only (T, F, F) makes φ false; hence φ is satisfiable (contingent), NOT a tautology." },
            { label: "PCNF Extraction", desc: "For each FALSE row, negate T literals and keep F literals inside a disjunction: (¬p ∨ q ∨ r)." },
            { label: "PDNF Extraction", desc: "For each TRUE row, keep T literals and negate F literals inside a conjunction; 7 minterms total." }
          ],
          walkthroughSteps: [
            "Rewrite p → q as ¬p ∨ q, turning φ into the single clause ¬p ∨ q ∨ r.",
            "Set the clause to FALSE by setting each literal to F: ¬p=F (p=T), q=F, r=F → row 4.",
            "Collect FALSE rows for PCNF (1 clause) and TRUE rows for PDNF (7 minterms)."
          ]
        },
        extraVisuals: [
          {
            title: "Inference & Resolution Reasoning Pipeline",
            caption: "Valid deduction rules vs classic exam fallacies when working with premise p → q.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                {
                  id: "prem",
                  title: "Premise",
                  subtitle: "Assume p → q is TRUE",
                  items: ["Equiv: ¬p ∨ q", "Equiv: ¬q → ¬p", "Falsified ONLY by (T,F)"],
                  tone: "accent"
                },
                {
                  id: "valid",
                  title: "VALID Rules ✓",
                  subtitle: "Truth-preserving",
                  items: ["+ p  ⊢ q  (Modus Ponens)", "+ ¬q ⊢ ¬p (Modus Tollens)", "+ (q→r) ⊢ p→r (Hyp. Syll.)"],
                  tone: "success"
                },
                {
                  id: "fallacy",
                  title: "INVALID Fallacies ✗",
                  subtitle: "Counterexample exists!",
                  items: ["+ q  ⊬ p  (Affirm. Conseq.)", "+ ¬p ⊬ ¬q (Deny. Antec.)", "Fails when p=F, q=T"],
                  tone: "error"
                },
                {
                  id: "res",
                  title: "Resolution Refutation",
                  subtitle: "For SAT / Prolog",
                  items: ["Negate goal G → ¬G", "Convert all to CNF clauses", "Derive empty clause □"],
                  tone: "warn"
                }
              ],
              links: [
                { from: "prem", to: "valid", label: "deduce" },
                { from: "prem", to: "fallacy", label: "trap!" },
                { from: "valid", to: "res", label: "automate" }
              ]
            },
            components: [
              { label: "Modus Ponens & Tollens", desc: "Affirming p gives q; denying q forces ¬p (contrapositive)." },
              { label: "Classic Fallacies", desc: "If p=F and q=T, p→q is true and both q and ¬p hold, breaking q⊢p and ¬p⊢¬q." },
              { label: "Resolution □", desc: "Refutation-complete: Premises ∧ ¬Goal is unsatisfiable iff Premises ⊨ Goal." }
            ],
            walkthroughSteps: [
              "Convert conditional statements to ¬p ∨ q.",
              "Check if the given fact matches p (valid Modus Ponens) or ¬q (valid Modus Tollens).",
              "Reject any deduction asserting p from q or ¬q from ¬p using counterexample (p=F, q=T)."
            ]
          }
        ],
        comparisonTable: {
          title: "Implication Variants & Quantifier Rules — Exam Reference",
          headers: ["Form / Pair", "Expression", "Equivalent To Original?", "Trap Note"],
          rows: [
            ["Original Implication", "p → q", "Baseline (≡ ¬p ∨ q)", "False ONLY when p=T, q=F"],
            ["Contrapositive", "¬q → ¬p", "YES (Always!)", "Used in proof by contrapositive & Modus Tollens"],
            ["Converse", "q → p", "NO (Counterex: p=F, q=T)", "Same as Affirming the Consequent fallacy"],
            ["Inverse", "¬p → ¬q", "NO (≡ Converse)", "Same as Denying the Antecedent fallacy"],
            ["∃y ∀x P(x, y)", "One y works for all x", "Implies ∀x ∃y P(x, y)", "Stronger statement (converse is FALSE!)"],
            ["∀x (A(x) → B(x))", "All A are B", "Standard FOL pattern", "Using ∧ asserts every object in domain is A!"],
            ["∃x (A(x) ∧ B(x))", "Some A are B", "Standard FOL pattern", "Using → holds vacuously on any non-A!"]
          ]
        },
        examples: [
          {
            title: "Automated Truth-Table Classifier in Python",
            description: "Classifies any propositional formula as Tautology, Contradiction, or Contingent and prints PCNF/PDNF indices.",
            language: "python",
            code: "from itertools import product\n\ndef classify(fn, name):\n    minterms, maxterms = [], []\n    for idx, (p, q, r) in enumerate(product([False, True], repeat=3)):\n        (minterms if fn(p, q, r) else maxterms).append(idx)\n    status = \"Tautology\" if not maxterms else (\"Contradiction\" if not minterms else \"Contingent (Satisfiable)\")\n    print(f\"{name}: {status} | minterms={minterms} | maxterms={maxterms}\")\n\nimp = lambda a, b: (not a) or b\nclassify(lambda p, q, r: imp(imp(p, q) and imp(q, r), imp(p, r)), \"Hyp. Syllogism\")\nclassify(lambda p, q, r: imp(p, q) or r, \"(p->q) v r\")\nclassify(lambda p, q, r: imp(imp(p, q) and q, p), \"Affirm. Conseq.\")",
            output: "Hyp. Syllogism: Tautology | minterms=[0, 1, 2, 3, 4, 5, 6, 7] | maxterms=[]\n(p->q) v r: Contingent (Satisfiable) | minterms=[0, 1, 2, 3, 5, 6, 7] | maxterms=[4]\nAffirm. Conseq.: Contingent (Satisfiable) | minterms=[0, 1, 4, 5, 6, 7] | maxterms=[2, 3]"
          }
        ],
        prosCons: {
          advantages: [
            "Falsification shortcut resolves 3- or 4-variable tautology checks without 8- or 16-row tables.",
            "CNF + Resolution gives a complete mechanical proof procedure used in modern SAT/SMT solvers.",
            "Formal FOL removes natural-language ambiguity in specs and database queries."
          ],
          disadvantages: [
            "General truth-table checking grows exponentially as O(2^n); SAT is NP-complete.",
            "First-Order Logic validity is only semi-decidable (Church's theorem).",
            "English quantifiers (\"only\", \"unless\", \"not all\") easily cause inverted translations."
          ],
          useCases: [
            "Hardware formal verification and SAT-based model checking.",
            "Query predicate optimization in DBMS (De Morgan push-down & CNF conversion).",
            "Automated theorem proving, Prolog resolution, and business-rule engines."
          ]
        },
        examPoints: [
          "**\"p unless q\"** translates to **`¬q → p ≡ p ∨ q`**. **\"p only if q\"** translates to **`p → q`** (NOT `q → p`!). **\"p if q\"** translates to **`q → p`**.",
          "**Associativity Trap**: `p → (q → r) ≡ (p ∧ q) → r`, whereas `(p → q) → r` is NOT equivalent to `p → (q → r)`!",
          "**Quantifier Equivalence**: `∀x (P(x) → Q)` (where `x` is NOT free in `Q`) is equivalent to **`(∃x P(x)) → Q`** — famous GATE favorite!",
          "**Tautology vs Satisfiable**: Every tautology is satisfiable; a contradiction is unsatisfiable. `¬φ` is a tautology iff `φ` is unsatisfiable.",
          "**Valid Argument Form**: Premises `P₁, P₂, ..., P_k` validly imply `C` iff **`(P₁ ∧ P₂ ∧ ... ∧ P_k) → C` is a TAUTOLOGY**.",
          "**CNF vs DNF Complexity**: Checking whether a DNF formula is satisfiable is linear time (find one clause without `x` and `¬x`); checking whether a CNF formula is satisfiable is NP-complete (SAT)."
        ],
        quickRevision: [
          {
            id: "dm-q-pl-1",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following formulas is a TAUTOLOGY?",
            options: [
              "((p → q) → r) ↔ (p → (q → r))",
              "(p → q) → (q → p)",
              "((p → q) ∧ ¬q) → ¬p",
              "(p ∨ q) → (p ∧ q)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: implication is NOT associative! For (p, q, r) = (F, F, F), LHS = (T → F) = F while RHS = (F → T) = T.",
              "False: a statement does not imply its converse. For p=F, q=T: (F→T)=T, (T→F)=F, giving T→F = F.",
              "Correct! This is Modus Tollens. Try to falsify: need ¬p=F (p=T), ¬q=T (q=F), which makes p→q = F, contradicting the antecedent.",
              "False: fails whenever p ≠ q (e.g., p=T, q=F gives T → F = F)."
            ],
            answer: "((p → q) ∧ ¬q) → ¬p",
            explanation: "Modus Tollens ((p→q) ∧ ¬q) → ¬p holds under every truth assignment; the other three all have simple falsifying assignments."
          },
          {
            id: "dm-q-pl-2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student translates \"Every computer science student has taken a discrete math course\" using S(x): x is a CS student and D(x): x has taken discrete math. Which translation is CORRECT?",
            options: [
              "∀x (S(x) ∧ D(x))",
              "∃x (S(x) → D(x))",
              "∀x (S(x) → D(x))",
              "∃x (S(x) ∧ D(x))"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: this says EVERY entity in the entire universe is both a CS student and has taken discrete math.",
              "Incorrect: this holds vacuously true as soon as there is a single non-CS object in the domain (S(x)=F makes F→D(x)=T).",
              "Correct! Universal statements \"All S are D\" always pair ∀ with implication →.",
              "Incorrect: this translates \"Some CS student has taken discrete math\", which is weaker than \"Every\"."
            ],
            answer: "∀x (S(x) → D(x))",
            explanation: "Always pair ∀ with → (restricts scope to S(x)) and ∃ with ∧ (demands a witness satisfying both predicates)."
          },
          {
            id: "dm-q-pl-3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is logically equivalent to \"If a server crashes, then alerts fire\" (C → A)?",
            options: [
              "If alerts fire, then the server crashed (A → C)",
              "If the server does not crash, alerts do not fire (¬C → ¬A)",
              "If alerts do not fire, then the server did not crash (¬A → ¬C)",
              "The server crashes and alerts do not fire (C ∧ ¬A)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "A → C is the converse; alerts could fire for a memory spike without a crash.",
              "¬C → ¬A is the inverse (equivalent to the converse, not to C → A).",
              "Correct! ¬A → ¬C is the contrapositive, which is always logically equivalent to C → A.",
              "C ∧ ¬A is the exact NEGATION ¬(C → A), not its equivalent."
            ],
            answer: "If alerts do not fire, then the server did not crash (¬A → ¬C)",
            explanation: "Only the contrapositive (¬A → ¬C) preserves the exact truth table of C → A."
          },
          {
            id: "dm-q-pl-4",
            type: "Technical",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let x not appear free in Q. Which first-order formula is logically equivalent to ∀x (P(x) → Q)?",
            options: [
              "(∀x P(x)) → Q",
              "(∃x P(x)) → Q",
              "∃x (P(x) ∧ Q)",
              "Q → (∀x P(x))"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect! Pulling ∀ out of the antecedent flips ∀ to ∃. If P(1)=T, P(2)=F, Q=F: ∀x(P(x)→Q) is FALSE (at x=1), while (∀x P(x))→Q is F→F = TRUE!",
              "Correct! ∀x(¬P(x) ∨ Q) ≡ (∀x ¬P(x)) ∨ Q ≡ ¬(∃x P(x)) ∨ Q ≡ (∃x P(x)) → Q.",
              "Incorrect: claims Q is true and some P(x) exists; fails when P(x) is false for all x and Q is false.",
              "Incorrect: reverses the implication direction entirely."
            ],
            answer: "(∃x P(x)) → Q",
            explanation: "Convert → to ∨, pull ∀x onto ¬P(x), and apply De Morgan: (∀x ¬P(x)) ∨ Q ≡ ¬(∃x P(x)) ∨ Q ≡ (∃x P(x)) → Q."
          },
          {
            id: "dm-q-pl-5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Premises: (1) If the index is corrupted, queries slow down (I → S). (2) Queries slowed down (S). Conclusion: Therefore, the index is corrupted (I). Evaluate this argument.",
            options: [
              "Valid by Modus Ponens",
              "Valid by Modus Tollens",
              "Invalid — commits the fallacy of Affirming the Consequent",
              "Invalid — commits the fallacy of Denying the Antecedent"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Modus Ponens requires affirming I (the antecedent), not S (the consequent).",
              "Modus Tollens requires ¬S to conclude ¬I.",
              "Correct! Observing S does not prove I because queries could slow down due to high load or missing RAM (I=F, S=T makes both premises true and conclusion false).",
              "Denying the Antecedent would assume ¬I and wrongly conclude ¬S."
            ],
            answer: "Invalid — commits the fallacy of Affirming the Consequent",
            explanation: "From I → S and S, I cannot be validly deduced (counterexample: I=F, S=T)."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 4. BOOLEAN ALGEBRA, DUALITY, HUNTINGTON AXIOMS & ALGEBRAIC STRUCTURES
      // ------------------------------------------------------------------------
      {
        id: "dm-boolean-algebra",
        title: "Boolean Algebra, Duality, Huntington Axioms & Algebraic Structures",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Boolean & Abstract Algebra",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Finite Boolean algebra sizes 2^n, self-dual functions, groups, Lagrange, rings/fields" },
          { exam: "TRE", priority: "High", note: "Boolean axioms, duality, De Morgan, consensus theorem, group/monoid properties" },
          { exam: "SEBI", priority: "Moderate", note: "Bridges digital logic gates and modular arithmetic in RSA/AES cryptography" },
          { exam: "RBI", priority: "Moderate", note: "Foundations for cryptographic fields GF(2^8) and error-correcting codes" }
        ],
        syllabusTags: ["Boolean Algebra", "Duality", "Huntington Axioms", "Groups", "Monoids", "Rings", "Fields"],
        definition:
          "A **Boolean algebra** `(B, +, ·, ', 0, 1)` is a **bounded, complemented, distributive lattice** satisfying Huntington's axioms. Every **finite** Boolean algebra has cardinality **`2^n`** (isomorphic to `(P(S), ∪, ∩, ', ∅, S)`). **Algebraic structures** classify sets equipped with binary operations by closure, associativity, identity, inverses, and commutativity—building up from groupoids and **monoids** to **groups, rings, and fields**.",
        whyItExists:
          "Boolean algebra unifies propositional logic, set theory, and digital switching circuits under one axiomatic framework (letting you derive circuit simplifications cleanly). Algebraic structures (groups, cyclic generators, Lagrange's theorem, and finite fields `GF(p^k)`) directly power public-key cryptography (RSA, Diffie-Hellman, ECC), AES `GF(2^8)` arithmetic, and cyclic redundancy checks (CRC).",
        howItWorks:
          "1. **Huntington's Axioms (Minimal Independent Set, 1904)**:\n   - **(H1) Commutativity**: `a + b = b + a` and `a · b = b · a`.\n   - **(H2) Distributivity**: `a · (b + c) = (a · b) + (a · c)` **AND** `a + (b · c) = (a + b) · (a + c)` *(unlike ordinary arithmetic!)*.\n   - **(H3) Identity**: `a + 0 = a` and `a · 1 = a` (with `0 ≠ 1`).\n   - **(H4) Complement**: For every `a`, `∃ a'` with `a + a' = 1` and `a · a' = 0`.\n   - **Derived (NOT axioms!)**: Idempotence (`a+a=a`, `a·a=a`), Boundedness (`a+1=1`, `a·0=0`), **Absorption** (`a + ab = a`, `a(a+b)=a`), Involution (`(a')' = a`), Uniqueness of Complement, Associativity, De Morgan's Laws, and **Consensus Theorem**: `ab + a'c + bc = ab + a'c` (dual: `(a+b)(a'+c)(b+c) = (a+b)(a'+c)`).\n\n2. **Principle of Duality**:\n   - Swap **`+ ↔ ·`** and **`0 ↔ 1`** (leaving variables and complements `'` untouched!).\n   - If an identity holds in every Boolean algebra, its dual automatically holds. *Note: dual of `f(x, y)` is `f^D(x, y) = f'(x', y')`.*\n   - A function is **self-dual** iff `f^D = f`. Out of `2^{2^n}` Boolean functions on `n` variables, exactly **`2^{2^{n−1}}`** are self-dual!\n\n3. **Boolean Algebra as a Lattice (Stone's Representation)**:\n   - Partial order defined by `a ≤ b ⇔ a · b = a ⇔ a + b = b`.\n   - **Atoms**: elements immediately covering `0` (in `B_n`, there are `n` atoms, each corresponding to a singleton `{x_i}`!).\n   - Every finite Boolean algebra has **`|B| = 2^n`** elements (`1, 2, 4, 8, 16, ...`) — sizes like `3, 6, 10, 12` are **IMPOSSIBLE**!\n\n4. **Boolean Function Counting (`n` variables)**:\n   - Total functions: `2^{2^n}` (`n=2 → 16`, `n=3 → 256`).\n   - Self-dual functions: `2^{2^{n−1}}` (`n=2 → 4`, `n=3 → 16`).\n   - Neutral functions (equal 0s and 1s): `C(2^n, 2^{n−1})`.\n   - Unate / Monotone / Linear / Threshold notes: every **self-dual** function is neutral, NOT vice versa!\n\n5. **Algebraic Structures — Fast Exam Hierarchy**:\n   - **Groupoid (Magma)** `(G, *)`: Closure only.\n   - **Semigroup**: Closure + Associativity (e.g., `(ℕ⁺, +)`).\n   - **Monoid**: Semigroup + Identity `e` (e.g., `(Σ*, concat, ε)`, `(ℕ₀, +, 0)`, `(ℤ, ×, 1)`).\n   - **Group**: Monoid + Every element has an **inverse** `a^{-1}` (e.g., `(ℤ, +)`, `(ℤ_n, +_n)`, `S_n`). *Cancellation laws hold; unique identity & inverse!*\n   - **Abelian (Commutative) Group**: Group + `a * b = b * a`.\n   - **Lagrange's Theorem**: If `H` is a subgroup of finite group `G`, then **`|H|` divides `|G|`** (`order(a)` divides `|G|`). *CONVERSE IS FALSE: `A_4` has order 12 but NO subgroup of order 6!*\n   - **Cyclic Group**: Generated by a single element `G = ⟨g⟩`. Every group of **prime order `p`** is cyclic and Abelian! `ℤ_n` under `+` has **`φ(n)` generators** (elements coprime to `n`).\n   - **Ring `(R, +, ·)`**: `(R, +)` is Abelian group, `(R, ·)` is semigroup, `·` distributes over `+`.\n   - **Integral Domain**: Commutative ring with unity (`1 ≠ 0`) and **NO zero divisors** (`ab = 0 ⇒ a=0 or b=0`). Example: `ℤ`, `ℤ_p` (`p` prime).\n   - **Field `(F, +, ·)`**: Commutative ring with unity where every non-zero element has a multiplicative inverse. Finite field **`GF(q)` exists IFF `q = p^k` (prime power)**! (`GF(4), GF(8), GF(9), GF(256)` exist; `GF(6), GF(10), GF(12)` do NOT!).",
        keyDetails: [
          "**Self-Dual Trap**: Self-dual swaps `+↔·` AND `0↔1`, NOT variables' complements! Dual of `x + y'` is `x · y'` (keep `'` intact!).",
          "**Impossible Cardinalities**: Finite Boolean algebras have size **`2^n`**; finite fields `GF(q)` have size **`p^k` (prime power)**. So size **6, 10, 12, 14, 15** can NEVER be a Boolean algebra, and **6, 10, 12, 14, 15** can NEVER be a finite field (whereas **9 = 3²** IS a field size `GF(9)`, NOT a Boolean algebra size!).",
          "**Zero-Divisor Check in `ℤ_n`**: `ℤ_n` under `(+, ×) mod n` is a **field ⇔ integral domain ⇔ `n` is prime**. In `ℤ_6`, `2 × 3 ≡ 0 (mod 6)` — zero divisors!",
          "**Group Order Shortcuts**: Every group of order **`1, 2, 3, 5` is cyclic & Abelian**. Order **`4`** has two groups: `ℤ_4` and Klein-4 `V_4` (both Abelian!). Order **`6`** has the smallest **non-Abelian** group: `S_3` (dihedral `D_3`)!",
          "**Euler Totient Generators**: Number of generators of cyclic group `(ℤ_n, +)` is `φ(n)`. For `n = 12`, `φ(12) = 12(1 − 1/2)(1 − 1/3) = 4` (`{1, 5, 7, 11}`).",
          "**Huntington Independence**: Note **associativity** is NOT listed in Huntington's 4 axioms — it is *provable* from them! And Boolean **distributivity of `+` over `·`** fails in ordinary `(ℝ, +, ·)`."
        ],
        workedExample: {
          title: "Dual Verification, Consensus Simplification & Cyclic Generators",
          scenario:
            "Part A (Consensus + Duality): Simplify `F = AB + A'C + BC`.\n- Insert `BC(A + A')`: `AB + A'C + ABC + A'BC = AB(1 + C) + A'C(1 + B) = AB + A'C`.\n- Take the **Dual** immediately (swap `+ ↔ ·`): `(A + B)(A' + C)(B + C) = (A + B)(A' + C)` — valid with zero extra algebra!\n\nPart B (Self-Dual Check): Is `f(A, B, C) = AB + BC + CA` (Majority gate) self-dual?\n- `f^D = (A+B)(B+C)(C+A) = (A+B)(C + AB) = AC + AB + BC + AB = AB + BC + CA = f`! **YES, Majority-3 is self-dual!** (Check count: `2^{2^2} = 16` self-dual 3-var functions, and Majority is neutral with four 1s and four 0s.)\n\nPart C (Finite Field & Group Check): Check `ℤ_12` under `+₁₂` and `×₁₂`:\n- `(ℤ_12, +₁₂)` is a cyclic Abelian group with `φ(12) = 4` generators (`1, 5, 7, 11`).\n- `(ℤ_12, +₁₂, ×₁₂)` is a commutative ring with unity, **NOT** an integral domain (zero divisors: `3 × 4 ≡ 0`, `2 × 6 ≡ 0`), hence **NOT** a field.",
          expectedOutcome:
            "Consensus drops redundant term BC (and its dual drops B+C); Majority-3 is confirmed self-dual; (ℤ₁₂, +) has 4 generators while ℤ₁₂ fails to be a field because 12 is composite."
        },
        visual: {
          title: "Boolean Lattice B₃ = (P({a, b, c}), ⊆)",
          caption: "Every finite Boolean algebra of size 2^n is isomorphic to a hypercube lattice with n atoms covering 0.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 480,
            viewBoxHeight: 300,
            nodes: [
              { id: "top", x: 240, y: 35, label: "{a,b,c}", sub: "1 (top)", highlight: "success" },
              { id: "ab", x: 100, y: 110, label: "{a,b}" },
              { id: "ac", x: 240, y: 110, label: "{a,c}" },
              { id: "bc", x: 380, y: 110, label: "{b,c}", sub: "comp({a})", highlight: "warn" },
              { id: "a", x: 100, y: 195, label: "{a}", sub: "atom", highlight: "warn" },
              { id: "b", x: 240, y: 195, label: "{b}", sub: "atom" },
              { id: "c", x: 380, y: 195, label: "{c}", sub: "atom" },
              { id: "bot", x: 240, y: 265, label: "∅", sub: "0 (bot)", highlight: "accent" }
            ],
            edges: [
              { from: "bot", to: "a" },
              { from: "bot", to: "b" },
              { from: "bot", to: "c" },
              { from: "a", to: "ab" },
              { from: "a", to: "ac" },
              { from: "b", to: "ab" },
              { from: "b", to: "bc" },
              { from: "c", to: "ac" },
              { from: "c", to: "bc" },
              { from: "ab", to: "top" },
              { from: "ac", to: "top" },
              { from: "bc", to: "top" }
            ]
          },
          components: [
            { label: "3 Atoms ({a},{b},{c})", desc: "Size is 2^(#atoms) = 2³ = 8. Each element is uniquely the join of atoms below it." },
            { label: "Unique Complement", desc: "{a} ∧ {b,c} = ∅ (0) and {a} ∨ {b,c} = {a,b,c} (1). Distributivity guarantees uniqueness." },
            { label: "Vertical Duality", desc: "Flipping the diagram upside-down swaps ∅↔{a,b,c} and ∩↔∪, illustrating the Principle of Duality." }
          ],
          walkthroughSteps: [
            "Identify the bottom element 0 = ∅ and the 3 atoms directly covering it.",
            "Form level-2 elements by taking joins (unions) of atom pairs.",
            "Verify every element has a unique complement diagonally opposite it (e.g., {a} ↔ {b,c})."
          ]
        },
        extraVisuals: [
          {
            title: "Algebraic Structures Hierarchy (Adding One Axiom at a Time)",
            caption: "Each stage inherits all previous properties and adds the listed constraint.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "semi", title: "Semigroup", subtitle: "+ Associative", items: ["Closure (a*b ∈ G)", "(a*b)*c = a*(b*c)", "Ex: (ℕ⁺, +)"], tone: "dim" },
                { id: "mon", title: "Monoid", subtitle: "+ Identity e", items: ["a*e = e*a = a", "Ex: (Σ*, ·, ε)", "Ex: (ℤ, ×, 1)"], tone: "neutral" },
                { id: "grp", title: "Group", subtitle: "+ Inverses a⁻¹", items: ["a*a⁻¹ = e", "Lagrange: |H| | |G|", "Ex: (ℤ_n, +), S_n"], tone: "accent" },
                { id: "ring", title: "Ring (R,+,·)", subtitle: "Abelian+ & Semi·", items: ["Distributive law", "Ex: (ℤ, +, ×)", "Ex: M_n(ℝ)"], tone: "warn" },
                { id: "fld", title: "Field (F,+,·)", subtitle: "+ ·⁻¹ (x≠0), comm", items: ["No zero divisors", "Exists iff |F|=p^k", "Ex: ℚ, ℝ, GF(2⁸)"], tone: "success" }
              ],
              links: [
                { from: "semi", to: "mon", label: "+e" },
                { from: "mon", to: "grp", label: "+a⁻¹" },
                { from: "grp", to: "ring", label: "+2nd op" },
                { from: "ring", to: "fld", label: "+inv" }
              ]
            },
            components: [
              { label: "Monoid vs Group", desc: "(ℤ, ×) is a monoid (identity 1) but NOT a group (2 has no integer inverse)." },
              { label: "Ring → Integral Domain → Field", desc: "Finite integral domain is ALWAYS a field (Wedderburn/pigeonhole argument); ℤ is infinite ID but not a field." },
              { label: "GF(p^k) Rule", desc: "Finite fields exist exclusively for prime powers p^k (2, 3, 4, 5, 7, 8, 9, 11, 13, 16, 256...)." }
            ],
            walkthroughSteps: [
              "Test closure first — failure eliminates even a groupoid (e.g., (ℕ, −)).",
              "Test associativity, identity, and inverses in exact order to classify Semigroup → Monoid → Group.",
              "For two operations (+, ·), verify Abelian group under +, semigroup under ·, distributivity, and finally zero divisors / multiplicative inverses."
            ]
          }
        ],
        comparisonTable: {
          title: "Classic Algebraic Examples — Instant Exam Lookup",
          headers: ["Structure", "Groupoid?", "Semigroup?", "Monoid?", "Group?", "Ring / Field?"],
          rows: [
            ["(ℕ⁺, +)", "Yes", "Yes", "No (no 0)", "No", "—"],
            ["(ℕ₀, +) or (Σ*, concat)", "Yes", "Yes", "Yes", "No (no inv.)", "—"],
            ["(ℤ, −)", "Yes", "No (not assoc.)", "No", "No", "—"],
            ["(ℤ, ×)", "Yes", "Yes", "Yes (e=1)", "No", "—"],
            ["(ℤ, +, ×)", "Abelian +", "—", "—", "Abelian +", "Integral Domain (NOT Field)"],
            ["(ℤ₆, +, ×)", "Abelian +", "—", "—", "Abelian +", "Ring with Zero Divisors (2·3=0)"],
            ["(ℤ₇, +, ×) = GF(7)", "Abelian +", "—", "—", "Abelian +", "Field (7 is prime)"],
            ["GF(8) = GF(2³)", "Abelian +", "—", "—", "Abelian +", "Field (prime power 2³)"]
          ]
        },
        examples: [
          {
            title: "Verify Self-Dual Boolean Functions & Group Generators in Python",
            description: "Checks Majority-3 self-duality across all 8 inputs, counts self-dual formula check, and lists generators of (ℤ₁₂, +).",
            language: "python",
            code: "import math\nfrom itertools import product\n\n# Check Majority-3 self-duality: f(a,b,c) == not f(not a, not b, not c)\nmaj = lambda a, b, c: (a and b) or (b and c) or (c and a)\nis_self_dual = all(maj(a, b, c) == (not maj(not a, not b, not c))\n                    for a, b, c in product([False, True], repeat=3))\nprint(\"Majority-3 self-dual:\", is_self_dual)\nprint(\"n=3 total funcs:\", 2**(2**3), \"| self-dual funcs:\", 2**(2**2))\n\n# Generators of cyclic group (Z_12, +)\nn = 12\ngens = [k for k in range(1, n) if math.gcd(k, n) == 1]\nprint(f\"Generators of Z_{n}: {gens} (phi={len(gens)})\")",
            output: "Majority-3 self-dual: True\nn=3 total funcs: 256 | self-dual funcs: 16\nGenerators of Z_12: [1, 5, 7, 11] (phi=4)"
          }
        ],
        prosCons: {
          advantages: [
            "Duality cuts theorem-proving and simplification work exactly in half.",
            "Stone's theorem immediately rules out invalid finite Boolean algebra sizes (6, 9, 10, 12).",
            "Lagrange's theorem and φ(n) solve finite-group exam problems without building Cayley tables."
          ],
          disadvantages: [
            "Confusing Huntington's axioms with derived laws (like absorption/associativity) loses theory marks.",
            "Forgetting that the converse of Lagrange's theorem is FALSE is a classic GATE trap.",
            "Mixing up finite Boolean algebra sizes (2^n) with finite field sizes (p^k) confuses 9 (=3²)."
          ],
          useCases: [
            "Digital circuit minimization (SOP/POS, K-maps, Consensus hazard removal).",
            "AES byte arithmetic inside GF(2⁸) and elliptic-curve cryptography over GF(p).",
            "CRC error-detection polynomials over GF(2)[x] and Diffie-Hellman cyclic groups."
          ]
        },
        examPoints: [
          "**Finite Sizes Trap**: `9` is a valid **Field** order (`GF(3²)`) but NOT a Boolean algebra order (`2^n`). `6, 10, 12, 14, 15` are valid for **neither**!",
          "**Self-Dual Count**: For `n` variables, `2^{2^{n−1}}` (`n=1: 2`, `n=2: 4`, `n=3: 16`, `n=4: 256`). Every self-dual function satisfies `f(x) = ¬f(¬x)`.",
          "**Huntington's 4 Axioms**: Commutative, Distributive (both ways!), Identity (`0 ≠ 1`), Complement. Associativity, Idempotence, Absorption, and De Morgan are **theorems**, NOT axioms!",
          "**Lagrange's Converse is FALSE**: `|H|` dividing `|G|` is necessary, NOT sufficient (`A₄` has order 12 and NO subgroup of order 6!).",
          "**Smallest Non-Abelian Group**: Order **`6`** (`S₃ ≅ D₃`). All groups of order `1, 2, 3, 4, 5, 7` are Abelian!",
          "**Finite Integral Domain**: Every **finite** integral domain is automatically a field; infinite `ℤ` is the classic counterexample."
        ],
        quickRevision: [
          {
            id: "dm-q-ba-1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following numbers CANNOT be the number of elements in a finite Boolean algebra?",
            options: ["4", "8", "9", "16"],
            correctOptionIndex: 2,
            optionExplanations: [
              "4 = 2² is a valid Boolean algebra (isomorphic to P({a, b})).",
              "8 = 2³ is a valid Boolean algebra (isomorphic to P({a, b, c})).",
              "Correct! Every finite Boolean algebra has 2^n elements (Stone's theorem). 9 = 3² is a valid finite FIELD size GF(9), NOT a power of 2!",
              "16 = 2⁴ is a valid Boolean algebra (isomorphic to P({a, b, c, d}))."
            ],
            answer: "9",
            explanation: "Boolean algebras have cardinality 2^n, whereas finite fields GF(p^k) allow any prime power such as 9 = 3²."
          },
          {
            id: "dm-q-ba-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many self-dual Boolean functions exist on 3 variables?",
            options: ["8", "16", "64", "256"],
            correctOptionIndex: 1,
            optionExplanations: [
              "8 = 2³ is the number of truth-table rows, not self-dual functions.",
              "Correct! Self-dual functions on n variables = 2^(2^(n−1)) = 2^(2^2) = 2^4 = 16 (each of 4 complementary row pairs chooses 1 output).",
              "64 = 2^6 is an incorrect exponent.",
              "256 = 2^(2^3) is the TOTAL number of 3-variable Boolean functions."
            ],
            answer: "16",
            explanation: "The 8 input rows form 4 complementary pairs (x, ¬x); fixing one row forces the other, giving 2^4 = 16 choices."
          },
          {
            id: "dm-q-ba-3",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "According to the Consensus Theorem, the Boolean expression XY + X'Z + YZ simplifies to which minimal form, and what is its exact dual?",
            options: [
              "XY + X'Z  ;  Dual: (X + Y)(X' + Z)",
              "XY + YZ  ;  Dual: (X + Y)(Y + Z)",
              "XY + X'Z  ;  Dual: (X' + Y')(X + Z')",
              "X'Z + YZ  ;  Dual: (X' + Z)(Y + Z)"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! YZ is the consensus term (covered when X=1 by XY and when X=0 by X'Z). Duality swaps + ↔ · while keeping variables and complements unchanged: (X+Y)(X'+Z).",
              "Dropping X'Z breaks the output when X=0, Y=0, Z=1 (orig=1, wrong=0).",
              "Mistake! Duality does NOT complement variables; flipping X↔X' computes the negated dual, not the dual.",
              "Dropping XY breaks the output when X=1, Y=1, Z=0 (orig=1, wrong=0)."
            ],
            answer: "XY + X'Z  ;  Dual: (X + Y)(X' + Z)",
            explanation: "YZ = YZ(X+X') is absorbed by XY and X'Z; its dual swaps + ↔ · leaving all complements intact."
          },
          {
            id: "dm-q-ba-4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which algebraic structure accurately describes (ℤ, ×) (integers under ordinary multiplication)?",
            options: [
              "Group (non-Abelian)",
              "Abelian Group",
              "Monoid (but NOT a Group)",
              "Semigroup (but NOT a Monoid)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: integers lack multiplicative inverses (e.g., 1/2 ∉ ℤ), and multiplication IS commutative.",
              "False: only 1 and −1 have multiplicative inverses inside ℤ.",
              "Correct! Multiplication on ℤ is closed, associative, and has identity element 1, making it a commutative monoid — but fails the inverse axiom.",
              "False: 1 ∈ ℤ serves as the multiplicative identity, so it IS a monoid."
            ],
            answer: "Monoid (but NOT a Group)",
            explanation: "Closure + associativity + identity (1) ⇒ Monoid; missing inverses for 0, ±2, ±3, ... blocks Group status."
          },
          {
            id: "dm-q-ba-5",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Every group of order 6 must have a subgroup of order 3, and every divisor of |G| gives a subgroup of G.\nReason (R): By Lagrange's Theorem, the order of any subgroup H of a finite group G divides |G|.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "A is false because the second half claims the converse of Lagrange's Theorem holds universally.",
              "A is false: A₄ has order 12 and NO subgroup of order 6 (even though 6 | 12).",
              "R is the exact textbook statement of Lagrange's Theorem and is completely true.",
              "Correct! Lagrange's Theorem (R) states |H| | |G|, NOT its converse; A falsely claims every divisor guarantees a subgroup (disproved by A₄ of order 12 lacking any subgroup of order 6)."
            ],
            answer: "A is false, but R is true",
            explanation: "Lagrange's Theorem gives a necessary divisibility condition, not a sufficient one (counterexample: A₄ has no order-6 subgroup)."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 2: COMBINATORICS & RECURRENCE RELATIONS (2 concepts)
  // ============================================================================
  {
    id: "dm-t-comb",
    title: "2. Combinatorics & Recurrence Relations",
    moduleId: "dm-mod-comb",
    moduleTitle: "Module 2 · Combinatorics & Recurrence Relations",
    summary:
      "High-speed counting formulas and recurrence solvers for GATE/TRE: permutations & combinations, circular seating, Stars & Bars with lower/upper bounds, derangements D_n, Pigeonhole Principle, characteristic-equation homogeneous & non-homogeneous recurrences, resonance traps, and generating functions.",
    concepts: [
      // ------------------------------------------------------------------------
      // 5. COMBINATORICS, STARS & BARS, DERANGEMENTS & PIGEONHOLE PRINCIPLE
      // ------------------------------------------------------------------------
      {
        id: "dm-combinatorics-pigeon",
        title: "Permutations, Combinations, Stars & Bars, Derangements & Pigeonhole",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Combinatorics",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Stars & Bars + PIE upper bounds, derangements D_n, PHP worst-case guarantees" },
          { exam: "TRE", priority: "High", note: "Permutations/combinations, circular arrangements, multinomials, pigeonhole" },
          { exam: "SEBI", priority: "Moderate", note: "Underpins probability sample-space counting and quantitative aptitude" },
          { exam: "RBI", priority: "Moderate", note: "Directly speeds up Phase I counting and arrangement problems" }
        ],
        syllabusTags: ["Permutations", "Combinations", "Stars and Bars", "Derangements", "Pigeonhole Principle"],
        definition:
          "**Permutations** `P(n,r)` count *ordered* selections; **combinations** `C(n,r)` count *unordered* subsets. **Stars & Bars** distributes `n` identical objects into `r` distinct bins (`C(n+r−1, r−1)`). A **derangement** `D_n` is a permutation where **no element stays in its original position**. The **Pigeonhole Principle (PHP)** guarantees that placing `N` objects into `k` boxes forces at least one box to hold **`⌈N/k⌉`** objects.",
        whyItExists:
          "Almost every hard counting question in CS exams reduces to one of four templates: (1) distinguish order & repetition (Twelvefold Way), (2) count integer solutions `x₁ + ... + x_r = n` via Stars & Bars, (3) count fixed-point-free mappings via Derangements, or (4) prove worst-case minimums (hash collisions, matching socks, modular remainders) via PHP.",
        howItWorks:
          "1. **Permutations, Combinations & Binomial Identities**:\n   - `P(n, r) = n! / (n − r)!` (ordered, no repetition); with repetition: `n^r`.\n   - `C(n, r) = n! / (r!(n − r)!)` (unordered, no repetition); **Pascal**: `C(n,r) = C(n−1,r−1) + C(n−1,r)`.\n   - **Multiset permutations**: `n! / (n₁! n₂! ... n_k!)` (e.g., \"MISSISSIPPI\" = `11! / (4! 4! 2! 1!)`).\n   - **Circular permutations**: `(n − 1)!` around a round table; **`(n − 1)! / 2`** for a flip-symmetric necklace/bracelet (`n ≥ 3`).\n   - **Binomial identities**: `∑ C(n,k) = 2^n`; alternating sum `∑ (−1)^k C(n,k) = 0`; **Vandermonde**: `∑ C(m,k)C(n,r−k) = C(m+n, r)`; **Hockey-Stick**: `∑_{i=r}^{n} C(i,r) = C(n+1, r+1)`; `∑ C(n,k)² = C(2n, n)`.\n\n2. **Stars & Bars (Distributing `n` Identical Balls into `r` Distinct Bins)**:\n   - **Non-negative integers (`x_i ≥ 0`, empty bins allowed)**: **`C(n + r − 1, r − 1)`**.\n   - **Positive integers (`x_i ≥ 1`, no empty bin)**: **`C(n − 1, r − 1)`** (requires `n ≥ r`).\n   - **Lower-bound shift (`x_i ≥ a_i`)**: Substitute `y_i = x_i − a_i ≥ 0` and solve `∑ y_i = n − ∑ a_i`!\n   - **Upper-bound constraint (`x_i ≤ u`)**: Compute `Total − (≥1 bin violates via PIE)` by substituting `z_i = x_i − (u+1) ≥ 0`!\n   - **Inequality `x₁ + ... + x_r ≤ n`**: Add a slack variable `s ≥ 0` → `∑ x_i + s = n` → `C(n + r, r)`!\n\n3. **Twelvefold Way (Quick Exam Snapshot — `n` balls, `r` bins)**:\n   - Distinct → Distinct (any): `r^n`; (no empty = onto): `r!·S(n, r)`.\n   - Distinct → Identical (any): `∑_{k=1}^{r} S(n, k)` (`B_n` if `r ≥ n`); (no empty): `S(n, r)`.\n   - Identical → Distinct (any): `C(n+r−1, r−1)`; (no empty): `C(n−1, r−1)`.\n   - Identical → Identical (any): integer partition `p_≤r(n)`; (no empty): `p_r(n)`.\n\n4. **Derangements `D_n` (Zero Fixed Points)**:\n   - PIE exact formula: **`D_n = n! · ∑_{k=0}^{n} (−1)^k / k!`**.\n   - Recurrence: **`D_n = (n − 1)(D_{n−1} + D_{n−2})`** with `D_0 = 1, D_1 = 0`.\n   - Fast rounding shortcut (`n ≥ 1`): **`D_n = round(n! / e)`** (since `1/e ≈ 0.3679`, probability of a random permutation being a derangement converges rapidly to `36.8%`!).\n   - Memorize: **`D₀=1, D₁=0, D₂=1, D₃=2, D₄=9, D₅=44, D₆=265, D₇=1854`**.\n   - **Exactly `k` fixed points**: Choose the `k` fixed positions and derange the rest → **`C(n, k) · D_{n−k}`**!\n\n5. **Pigeonhole Principle (PHP)**:\n   - **Basic**: `n + 1` pigeons in `n` holes ⇒ at least one hole has `≥ 2` pigeons.\n   - **Generalized**: `N` pigeons in `k` holes ⇒ at least one hole has **`≥ ⌈N/k⌉`** pigeons.\n   - **Inverse / Guarantee Formula**: To guarantee **`m` objects of the same type** across `k` types in the worst case, pick **`N = k(m − 1) + 1`**!\n   - **Classic CS/GATE Templates**:\n     - Same remainder mod `m` → pick `m + 1` integers.\n     - Subset of `{1..2n}` of size `n+1` ALWAYS contains a pair `(k, k+1)` (consecutive) AND a pair where one divides the other (write each `x = 2^a · odd`, only `n` possible odd parts!).\n     - Any simple graph with `n ≥ 2` vertices has **at least 2 vertices of the same degree** (degrees live in `{0..n−1}`, but `0` and `n−1` cannot coexist → at most `n−1` active buckets!).",
        keyDetails: [
          "**Stars & Bars Symmetry**: `C(n+r−1, r−1) = C(n+r−1, n)`. Always verify `r` is the number of **bins** (so there are `r−1` bars!), NOT `n−1`!",
          "**\"At Least 1 Empty\" vs \"No Empty\"**: Non-negative = `C(n+r−1, r−1)`; Positive = `C(n−1, r−1)`. For `x₁+x₂+x₃ = 10` in positive integers, answer is `C(9, 2) = 36` (NOT `C(12, 2) = 66`!).",
          "**Derangement `D_0 = 1, D_1 = 0` Trap**: `D_0 = 1` (vacuously true) is essential so `C(n, n)·D_0 = 1` counts the single identity permutation correctly!",
          "**PHP \"Worst-Case\" Formula**: To guarantee `m` matching socks from `k` colors, pull **`k(m − 1) + 1`** — NOT `k·m`!",
          "**Circular Table vs Necklace**: 6 people around a table = `5! = 120`. 6 distinct beads on a reversible necklace = `5! / 2 = 60` (only divide by 2 for `n ≥ 3`).",
          "**Adjacent Elements Trap**: \"No two of `k` chosen items from `{1..n}` adjacent\" → gap method gives **`C(n − k + 1, k)`**."
        ],
        workedExample: {
          title: "Bounded Stars & Bars + Derangements + PHP Combo",
          scenario:
            "Part A (Lower-bounded Stars & Bars): Find non-negative integer solutions to `x₁ + x₂ + x₃ + x₄ = 10` with `x₁ ≥ 2, x₂ ≥ 1, x₃ ≥ 0, x₄ ≥ 1`.\n- Shift: `y₁ = x₁−2`, `y₂ = x₂−1`, `y₃ = x₃`, `y₄ = x₄−1` (all `y_i ≥ 0`).\n- New sum: `y₁ + y₂ + y₃ + y₄ = 10 − (2+1+0+1) = 6`.\n- Count: `C(6 + 4 − 1, 4 − 1) = C(9, 3) = (9×8×7)/6 = 84`.\n\nPart B (Upper-bounded with PIE): Solve `x₁ + x₂ + x₃ = 12` with `0 ≤ x_i ≤ 5`.\n- Unrestricted: `C(12+3−1, 2) = C(14, 2) = 91`.\n- One bin violates (`x_i ≥ 6`, rem=6): `3 · C(6+3−1, 2) = 3 · C(8, 2) = 3 × 28 = 84`.\n- Two bins violate (`x_i ≥ 6, x_j ≥ 6`, rem=0): `C(3,2) · C(0+3−1, 2) = 3 × 1 = 3`.\n- Answer = `91 − 84 + 3 = 10`.\n\nPart C (Fixed-Point Derangement): 5 letters placed into 5 addressed envelopes so **EXACTLY 1** letter matches its envelope:\n- `C(5, 1) · D₄ = 5 × 9 = 45` (vs `D₅ = 44` for 0 matches, total `5! = 120`).",
          expectedOutcome:
            "84 lower-bounded solutions, 10 upper-bounded solutions, and 45 permutations with exactly 1 fixed point."
        },
        visual: {
          title: "Stars & Bars Transformation (n = 5 Identical Balls, r = 3 Distinct Bins)",
          caption: "Every integer solution to x₁ + x₂ + x₃ = 5 corresponds bijectively to placing r−1 = 2 bars among n = 5 stars.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: Unconstrained (x₁+x₂+x₃ = 5, x_i ≥ 0) → (2, 0, 3)",
                statusNote: "C(5 + 3 − 1, 3 − 1) = C(7, 2) = 21 ways",
                cells: [
                  { label: "★", highlight: "accent" },
                  { label: "★", highlight: "accent" },
                  { label: "|", highlight: "warn" },
                  { label: "|", highlight: "warn" },
                  { label: "★", highlight: "accent" },
                  { label: "★", highlight: "accent" },
                  { label: "★", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 2: Another Arrangement → (1, 3, 1)",
                statusNote: "Bars never adjacent ⇒ all bins ≥ 1",
                cells: [
                  { label: "★", highlight: "accent" },
                  { label: "|", highlight: "warn" },
                  { label: "★", highlight: "accent" },
                  { label: "★", highlight: "accent" },
                  { label: "★", highlight: "accent" },
                  { label: "|", highlight: "warn" },
                  { label: "★", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 3: Positive Shift (x_i ≥ 1) → pre-place 1 star/bin",
                statusNote: "2 stars left, 3 bins → C(5 − 1, 3 − 1) = C(4, 2) = 6 ways",
                cells: [
                  { label: "★(fixed)", highlight: "success" },
                  { label: "★", highlight: "accent" },
                  { label: "|", highlight: "warn" },
                  { label: "★(fixed)", highlight: "success" },
                  { label: "|", highlight: "warn" },
                  { label: "★(fixed)", highlight: "success" },
                  { label: "★", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Stars (n)", desc: "Identical units being distributed (total sum)." },
            { label: "Bars (r − 1)", desc: "Dividers separating r distinct bins; adjacent bars represent an empty bin (x_i = 0)." },
            { label: "Lower-Bound Shift", desc: "Pre-allocating a_i stars reduces the equation to non-negative y_i summing to n − ∑a_i." }
          ],
          walkthroughSteps: [
            "Write down r distinct bins and recognize you need r − 1 divider bars.",
            "Pre-allocate any minimum requirements (x_i ≥ a_i) and subtract from n.",
            "Choose positions of the r − 1 bars among (remaining stars + r − 1) total slots."
          ]
        },
        extraVisuals: [
          {
            title: "Derangement Sequence D_n (Zero Fixed Points)",
            caption: "D_n = (n − 1)(D_{n−1} + D_{n−2}) ≈ round(n! / e) for all n ≥ 1.",
            spec: {
              kind: "memory-array",
              cells: [
                { index: "n=0", value: "1", address: "0! = 1" },
                { index: "n=1", value: "0", address: "1! = 1", highlight: "warn" },
                { index: "n=2", value: "1", address: "2! = 2" },
                { index: "n=3", value: "2", address: "3! = 6" },
                { index: "n=4", value: "9", address: "4! = 24", highlight: "accent" },
                { index: "n=5", value: "44", address: "5! = 120", highlight: "success" },
                { index: "n=6", value: "265", address: "6! = 720" }
              ],
              pointers: [{ label: "44/120 ≈ 1/e", cellIndex: 5, color: "success" }]
            },
            components: [
              { label: "Base Cases D₀=1, D₁=0", desc: "One item cannot move away from itself; zero items vacuously derange." },
              { label: "Recurrence D₅", desc: "D₅ = 4 × (D₄ + D₃) = 4 × (9 + 2) = 44." },
              { label: "1/e Convergence", desc: "Even by n=5, 44/120 = 0.3667 is within 0.0012 of 1/e = 0.3679." }
            ],
            walkthroughSteps: [
              "Memorize the core triple D₃=2, D₄=9, D₅=44 (and D₆=265).",
              "Compute higher terms via (n−1)(D_{n−1} + D_{n−2}) or round(n!/e).",
              "For exactly k fixed points, multiply C(n, k) by D_{n−k}."
            ]
          }
        ],
        comparisonTable: {
          title: "Twelvefold Way Snapshot — Distributing n Balls into r Bins",
          headers: ["Balls", "Bins", "Any (Empty OK)", "No Empty Bin (Onto)"],
          rows: [
            ["Distinct (labeled)", "Distinct (labeled)", "r^n", "r! · S(n, r)  (PIE onto)"],
            ["Distinct (labeled)", "Identical (unlabeled)", "∑_{k=1}^{r} S(n, k)  (= B_n if r ≥ n)", "S(n, r)  (Stirling 2nd)"],
            ["Identical (unlabeled)", "Distinct (labeled)", "C(n + r − 1, r − 1)  (Stars & Bars)", "C(n − 1, r − 1)"],
            ["Identical (unlabeled)", "Identical (unlabeled)", "p_≤r(n)  (≤ r parts)", "p_r(n)  (exact r parts)"]
          ]
        },
        examples: [
          {
            title: "Stars & Bars, Derangements & Fixed-Point Verification in Python",
            description: "Computes lower/upper-bounded Stars & Bars, D_0..D_7, and verifies D_5 = 44 and C(5,1)·D_4 = 45 via brute-force permutations.",
            language: "python",
            code: "import math\nfrom itertools import permutations\n\ndef derangements(n):\n    D = [1, 0]\n    for i in range(2, n + 1):\n        D.append((i - 1) * (D[-1] + D[-2]))\n    return D\n\nD = derangements(7)\nprint(\"D_0..D_7:\", D)\n\n# Cross-check n=5 via permutations\nexact0 = sum(1 for p in permutations(range(5)) if all(p[i] != i for i in range(5)))\nexact1 = sum(1 for p in permutations(range(5)) if sum(p[i] == i for i in range(5)) == 1)\nprint(f\"n=5: D_5={exact0}, exactly-1-fixed={exact1} (formula: {math.comb(5,1)*D[4]})\")\n\n# Stars & Bars: x1+x2+x3=12, 0 <= x_i <= 5\nunbounded = math.comb(12 + 3 - 1, 2)\nviol1 = 3 * math.comb(6 + 3 - 1, 2)\nviol2 = 3 * math.comb(0 + 3 - 1, 2)\nprint(\"x1+x2+x3=12 (0<=xi<=5):\", unbounded - viol1 + viol2)",
            output: "D_0..D_7: [1, 0, 1, 2, 9, 44, 265, 1854]\nn=5: D_5=44, exactly-1-fixed=45 (formula: 45)\nx1+x2+x3=12 (0<=xi<=5): 10"
          }
        ],
        prosCons: {
          advantages: [
            "Stars & Bars turns tedious case-work on integer partitions into one binomial coefficient.",
            "Derangements and round(n!/e) instantly solve hat-check, envelope, and fixed-point problems.",
            "Pigeonhole gives airtight worst-case existence proofs with almost zero computation."
          ],
          disadvantages: [
            "Mixing up identical vs distinct balls/bins (Twelvefold Way) is the #1 source of wrong answers.",
            "Stars & Bars with upper bounds still needs PIE terms when multiple bins can overflow simultaneously.",
            "PHP proves existence only — it never constructs the collision pair."
          ],
          useCases: [
            "Hashing collision lower bounds and load-factor analysis.",
            "Counting SQL tuple distributions, resource allocations, and cache-slot assignments.",
            "Analyzing randomized shuffling and birthday-paradox cryptographic thresholds."
          ]
        },
        examPoints: [
          "**Stars & Bars Formula**: `∑ x_i = n` in `r` variables: non-negative `C(n+r−1, r−1)`; positive `C(n−1, r−1)`; `≤ n` adds 1 slack var → `C(n+r, r)`.",
          "**Derangement Magic**: `D₂=1, D₃=2, D₄=9, D₅=44, D₆=265`. Probability of **at least 1 fixed point** in random permutation ≈ `1 − 1/e ≈ 63.2%`!",
          "**Generalized PHP Guarantee**: Minimum picks to guarantee `m` of the same category from `k` categories = **`k(m − 1) + 1`**.",
          "**Identical Balls in Identical Bins** has NO single binomial formula — list integer partitions manually for small `n` (e.g., `p(4) = 5`: `4, 3+1, 2+2, 2+1+1, 1+1+1+1`)!",
          "**Distinct Balls in Identical Bins** (non-empty) = Stirling `S(n, r)`; total partitions = Bell `B_n`.",
          "**Subtle Word Check**: \"Number of ways to put `n` identical coins into `r` distinct pockets\" = Stars & Bars; \"distinct books on distinct shelves\" (order matters inside each shelf!) = `P(n+r−1, n)`!"
        ],
        quickRevision: [
          {
            id: "dm-q-cp-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many non-negative integer solutions satisfy x₁ + x₂ + x₃ + x₄ = 10 with constraints x₁ ≥ 2, x₂ ≥ 1, x₃ ≥ 0, and x₄ ≥ 1?",
            options: ["56", "84", "120", "286"],
            correctOptionIndex: 1,
            optionExplanations: [
              "56 = C(8, 3) subtracts 1 too many (e.g., mistakenly setting x₃ ≥ 1 as well).",
              "Correct! Shift y₁=x₁−2, y₂=x₂−1, y₃=x₃, y₄=x₄−1 ≥ 0 ⇒ ∑ y_i = 10 − 4 = 6 ⇒ C(6+4−1, 4−1) = C(9, 3) = 84.",
              "120 = C(10, 3) uses n = 10 instead of subtracting the lower bounds.",
              "286 = C(13, 3) ignores ALL lower bounds (x_i ≥ 0)."
            ],
            answer: "84",
            explanation: "Subtract the lower bounds (2+1+0+1 = 4) from 10 to leave 6 stars across 4 bins: C(6+4−1, 3) = C(9, 3) = 84."
          },
          {
            id: "dm-q-cp-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Five engineers submit laptops for repair and receive the 5 laptops back randomly. In how many ways does NO engineer get their own laptop, AND in how many ways does EXACTLY ONE engineer get their own laptop?",
            options: ["44 and 45", "45 and 44", "44 and 9", "9 and 45"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Zero fixed points = D₅ = 4(D₄ + D₃) = 4(9+2) = 44. Exactly 1 fixed point = C(5,1) × D₄ = 5 × 9 = 45.",
              "Swaps the two counts (44 is derangement, 45 is 1 fixed point).",
              "9 is D₄ without multiplying by C(5,1) = 5 choices of which engineer gets their own laptop.",
              "9 is D₄, not D₅."
            ],
            answer: "44 and 45",
            explanation: "D₅ = 44 for complete derangements, and C(5,1)·D₄ = 5·9 = 45 for exactly one fixed point."
          },
          {
            id: "dm-q-cp-3",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A dark drawer contains socks in 4 distinct colors (assume abundant stock of each). What is the MINIMUM number of socks you must draw to GUARANTEE at least 5 socks of the same color?",
            options: ["16", "17", "20", "21"],
            correctOptionIndex: 1,
            optionExplanations: [
              "16 is the worst-case failure (4 socks of each of the 4 colors — still no color has 5!).",
              "Correct! By generalized PHP: k(m − 1) + 1 = 4(5 − 1) + 1 = 17 guarantees at least one color hits 5.",
              "20 = 4 × 5 overcounts by 3.",
              "21 = 4 × 5 + 1 guarantees 6 of the same color, not 5."
            ],
            answer: "17",
            explanation: "Worst case draws m−1 = 4 of each of the k = 4 colors (16 total); the 17th sock forces a 5th match."
          },
          {
            id: "dm-q-cp-4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does distributing 6 IDENTICAL balls into 3 DISTINCT boxes differ from distributing 6 DISTINCT balls into 3 IDENTICAL boxes (empty boxes allowed in both)?",
            options: [
              "Both give C(8, 2) = 28",
              "First gives C(8, 2) = 28; second gives B₃ + S(6,2) = 122",
              "First gives C(8, 2) = 28; second gives S(6,1) + S(6,2) + S(6,3) = 122",
              "First gives 3⁶ = 729; second gives C(8, 2) = 28"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: distinguishability changes the counting rule completely (Twelvefold Way).",
              "B₃ = 5, not S(6,1)+S(6,3) = 91; so B₃ + S(6,2) = 5 + 31 = 36 ≠ 122.",
              "Correct! Identical→Distinct uses Stars & Bars C(6+3−1, 2) = C(8,2) = 28. Distinct→Identical (≤3 non-empty bins) sums Stirling numbers: S(6,1)+S(6,2)+S(6,3) = 1 + (2⁵−1) + (Onto(6,3)/6) = 1 + 31 + 90 = 122!",
              "3⁶ = 729 is Distinct balls into Distinct boxes, not Identical into Distinct."
            ],
            answer: "First gives C(8, 2) = 28; second gives S(6,1) + S(6,2) + S(6,3) = 122",
            explanation: "S(6,1)=1, S(6,2)=2⁵−1=31, S(6,3)=(3⁶−3·2⁶+3)/6=(729−192+3)/6=90; sum = 122, vs Stars & Bars C(8,2)=28."
          },
          {
            id: "dm-q-cp-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In how many distinct ways can 6 different colored beads be arranged on a circular necklace (which can be flipped over in 3D space)?",
            options: ["60", "120", "360", "720"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! A flip-symmetric necklace divides circular permutations (n−1)! by 2: 5!/2 = 120/2 = 60.",
              "120 = 5! is for 6 people seated around a fixed table (clockwise ≠ anticlockwise).",
              "360 = 6!/2 forgets to fix one bead to remove rotational symmetry.",
              "720 = 6! is the number of linear arrangements."
            ],
            answer: "60",
            explanation: "Necklaces remove both rotational symmetry (÷ n) and reflection symmetry (÷ 2): (n−1)!/2 = 5!/2 = 60."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 6. RECURRENCE RELATIONS & GENERATING FUNCTIONS
      // ------------------------------------------------------------------------
      {
        id: "dm-recurrences",
        title: "Recurrence Relations, Characteristic Equations & Generating Functions",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Recurrences & Generating Functions",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Repeated roots, resonance non-homogeneous terms, OGF/EGF coefficients, Catalan" },
          { exam: "TRE", priority: "High", note: "Solving 2nd-order linear homogeneous recurrences & standard CS recurrences" },
          { exam: "SEBI", priority: "Moderate", note: "Supports divide-and-conquer complexity analysis in Algorithms" },
          { exam: "RBI", priority: "Moderate", note: "Analytical series/sequence recognition and quantitative modeling" }
        ],
        syllabusTags: ["Recurrence Relations", "Characteristic Equation", "Generating Functions", "Catalan", "Master Theorem"],
        definition:
          "A **recurrence relation** defines `a_n` in terms of earlier terms `a_{n−1}, a_{n−2}, ...`. Linear constant-coefficient recurrences are solved via the **characteristic equation** (homogeneous `a_n^(h)` + particular `a_n^(p)`). **Generating functions** encode an entire sequence `{a_n}` as coefficients of a formal power series `G(x) = ∑ a_n x^n`, converting recurrences into plain algebra.",
        whyItExists:
          "Algorithm time complexities (Merge Sort, Fibonacci, Hanoi, AVL min nodes), combinatorics counts (Catalan trees, bit-strings without `11`, derangements), and dynamic programming transitions all appear as recurrences. In exams, recognizing the **repeated-root factor `n^s`**, the **resonance trap**, and the **OGF coefficient formula** turns 10-minute algebra into 30-second wins.",
        howItWorks:
          "1. **Linear Homogeneous Recurrence (Constant Coefficients)**:\n   `a_n + c₁ a_{n−1} + c₂ a_{n−2} + ... + c_k a_{n−k} = 0`.\n   - Substitute `a_n = r^n` → **Characteristic Equation**: `r^k + c₁ r^{k−1} + ... + c_k = 0`.\n   - **Distinct real roots `r₁, ..., r_k`**: `a_n = A₁ r₁^n + A₂ r₂^n + ... + A_k r_k^n`.\n   - **Repeated root `r` of multiplicity `m`**: contributes **`(A₀ + A₁ n + A₂ n² + ... + A_{m−1} n^{m−1}) · r^n`**!\n   - **Complex conjugate roots `r = ρ(cos θ ± i sin θ)`**: `ρ^n (A cos(nθ) + B sin(nθ))`.\n   - Solve constants `A_i` using the `k` initial conditions.\n\n2. **Linear Non-Homogeneous Recurrence (`... = f(n)`)**:\n   - Total solution: **`a_n = a_n^(h) + a_n^(p)`** (solve constants ONLY on the **total** `a_n`, NEVER on `a_n^(h)` alone!).\n   - **Trial Particular Solution `a_n^(p)`** (Method of Undetermined Coefficients):\n     - `f(n) = c` (constant, `1^n`) → try `A` (or `A·n^s` if `r = 1` is a characteristic root of multiplicity `s`!).\n     - `f(n) = poly(n)` of degree `d` → try `n^s (A_d n^d + ... + A₀)`.\n     - `f(n) = c · b^n` → try **`A · n^s · b^n`** where `s` = multiplicity of `b` as a root of the characteristic polynomial (**RESONANCE RULE**!).\n     - `f(n) = poly_d(n) · b^n` → try `n^s (A_d n^d + ... + A₀) b^n`.\n\n3. **Ordinary Generating Functions (OGFs) — `G(x) = ∑_{n≥0} a_n x^n`**:\n   - Key dictionary (memorize all 5!):\n     - `1 / (1 − x) = ∑ x^n` (`1, 1, 1, ...`)\n     - `1 / (1 − ax) = ∑ a^n x^n` (`1, a, a², ...`)\n     - **`1 / (1 − x)^k = ∑ C(n + k − 1, k − 1) x^n`** (negative binomial / Stars & Bars!)\n     - **`1 / (1 − ax)^k = ∑ C(n + k − 1, k − 1) a^n x^n`**\n     - `(1 + x)^m = ∑ C(m, n) x^n`; `1 / (1 − x − x²)` generates Fibonacci `F_{n+1}`!\n   - Index shift rule: if `G(x) = ∑_{n≥0} a_n x^n`, then **`∑_{n≥1} a_{n−1} x^n = x G(x)`**, and **`∑_{n≥2} a_{n−2} x^n = x² G(x)`**.\n   - **Use OGF** for **unordered selections / combinations / identical objects / integer solutions** (multiply `(x^l + ... + x^u)` per variable and read `[x^n]`!).\n\n4. **Exponential Generating Functions (EGFs) — `E(x) = ∑_{n≥0} a_n x^n / n!`**:\n   - `e^x = ∑ x^n / n!`; `e^{ax} = ∑ a^n x^n / n!`; `e^x − 1` (≥1); `(e^x + e^{−x})/2` (even counts).\n   - **Derangement EGF**: `e^{−x} / (1 − x) = ∑ D_n x^n / n!`.\n   - **Use EGF** for **labeled objects / strings / permutations** (e.g., `n`-letter words over `{A,B,C}` with even `A`s!).\n\n5. **Catalan Numbers `C_n = C(2n, n) / (n + 1)`**:\n   - Recurrence: `C_{n+1} = ∑_{i=0}^{n} C_i C_{n−i}`, `C_0 = 1`.\n   - Values: **`1, 1, 2, 5, 14, 42, 132`** (`n = 0..6`).\n   - Counts: BSTs/binary trees with `n` nodes, balanced parentheses of `n` pairs, stack-sortable permutations, triangulations of `(n+2)`-gon, Dyck paths, full binary trees with `n+1` leaves!",
        keyDetails: [
          "**Resonance Trap (`n^s` factor)**: For `a_n − 2a_{n−1} = 2^n`, `r = 2` is ALREADY a homogeneous root (`s = 1`). Trying `a_n^(p) = A·2^n` cancels to `0 = 2^n`! You MUST try **`A·n·2^n`**!",
          "**Initial Condition Timing**: NEVER solve for `A₁, A₂` in `a_n^(h)` before adding `a_n^(p)`. Form the **full** `a_n = a_n^(h) + a_n^(p)` first, THEN plug `a_0, a_1`!",
          "**Repeated Root Form**: If `(r − 3)³ = 0`, the homogeneous solution is `(A + Bn + Cn²)·3^n` (NOT `A·3^n + B·3^n + C·3^n`!).",
          "**Shift Sign Trap**: For `a_n = 5a_{n−1} − 6a_{n−2}`, bring terms LEFT: `a_n − 5a_{n−1} + 6a_{n−2} = 0` → `r² − 5r + 6 = 0` → `r = 2, 3` (watch signs!).",
          "**OGF Negative Binomial Shortcut**: `[x^n]` of `1/(1 − ax)^k` = **`C(n + k − 1, k − 1) · a^n`**. Example: `[x^4] 1/(1−2x)³ = C(6, 2) · 16 = 240`!",
          "**Standard Divide-and-Conquer Shortcuts**: `T(n)=T(n/2)+1 ⇒ Θ(log n)`; `T(n)=2T(n/2)+n ⇒ Θ(n log n)`; `T(n)=2T(n/2)+1 ⇒ Θ(n)`; `T(n)=T(n−1)+n ⇒ Θ(n²)`; `T(n)=2T(n−1)+1 ⇒ 2^n − 1` (Hanoi)."
        ],
        workedExample: {
          title: "Solving Homogeneous + Resonance Non-Homogeneous Recurrences",
          scenario:
            "Part A (Distinct roots): Solve `a_n = 5a_{n−1} − 6a_{n−2}` with `a_0 = 2, a_1 = 5`.\n1. Characteristic eq: `r² − 5r + 6 = 0 ⇒ (r−2)(r−3) = 0 ⇒ r = 2, 3`.\n2. General form: `a_n = A·2^n + B·3^n`.\n3. Plug `n=0`: `A + B = 2`; `n=1`: `2A + 3B = 5` ⇒ `A = 1, B = 1`.\n4. Closed form: **`a_n = 2^n + 3^n`**. Check `n=2`: `4 + 9 = 13 = 5(5) − 6(2)` ✓.\n\nPart B (Resonance case!): Solve `a_n − 2a_{n−1} = 2^n` with `a_0 = 1`.\n1. Homogeneous: `r − 2 = 0 ⇒ r = 2 ⇒ a_n^(h) = A·2^n`.\n2. RHS is `2^n`, which **matches root `r = 2`** (`s = 1`)! Try **`a_n^(p) = B·n·2^n`**.\n3. Substitute into recurrence: `B n 2^n − 2·B(n−1)2^{n−1} = 2^n ⇒ B n 2^n − B(n−1)2^n = 2^n ⇒ B·2^n = 2^n ⇒ B = 1`.\n4. Full solution: `a_n = (A + n)·2^n`. Plug `a_0 = 1 ⇒ A = 1`.\n5. Closed form: **`a_n = (n + 1)·2^n`**. Check `n=0,1,2,3`: `1, 4, 12, 32` ✓.",
          expectedOutcome:
            "Part A gives a_n = 2^n + 3^n; Part B demonstrates resonance forcing the trial term B·n·2^n to yield a_n = (n + 1)·2^n."
        },
        visual: {
          title: "Recurrence Relation Solver Decision Flow",
          caption: "Pick the fastest exact method based on the recurrence structure in GATE / TRE exams.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "in", title: "Given Recurrence", subtitle: "Identify shape", items: ["Constant coeff linear?", "Divide & conquer T(n/b)?", "Combinatorial sum?"], tone: "neutral" },
              { id: "hom", title: "Characteristic Eq.", subtitle: "Set a_n = r^n", items: ["Distinct r_i → ∑ A_i r_i^n", "Mult. m → poly(n)·r^n", "Complex → ρ^n(A cos+B sin)"], tone: "accent" },
              { id: "non", title: "Non-Homog. f(n)", subtitle: "a_n^(h) + a_n^(p)", items: ["Match f(n) trial form", "Resonance ⇒ multiply n^s", "Fit ICs on TOTAL a_n"], tone: "warn" },
              { id: "gf", title: "Generating Func.", subtitle: "OGF / EGF / Master", items: ["OGF: combinations [x^n]", "EGF: permutations [x^n/n!]", "D&C: Master Theorem"], tone: "success" }
            ],
            links: [
              { from: "in", to: "hom", label: "f(n)=0" },
              { from: "hom", to: "non", label: "+f(n)" },
              { from: "in", to: "gf", label: "non-lin/D&C" }
            ]
          },
          components: [
            { label: "Characteristic Eq.", desc: "Turns any order-k linear recurrence into a degree-k polynomial root-finding step." },
            { label: "Resonance Check", desc: "Always verify if the RHS exponential base b equals any root r of the homogeneous polynomial." },
            { label: "OGF vs EGF", desc: "OGF handles identical-object constraints (Stars & Bars); EGF handles labeled arrangements." }
          ],
          walkthroughSteps: [
            "Move all a_{n−i} terms to the LHS and inspect f(n) on the RHS.",
            "Solve the characteristic polynomial to get a_n^(h) (watch for repeated roots!).",
            "Add a_n^(p) using the resonance check n^s, then fit initial conditions on a_n^(h) + a_n^(p)."
          ]
        },
        extraVisuals: [
          {
            title: "Worked Transform: a_n = 5a_{n−1} − 6a_{n−2} → Closed Form",
            caption: "Step-by-step algebraic conversion matching every exam grading rubric.",
            spec: {
              kind: "table-transform",
              beforeTitle: "Initial Sequence Values (a₀ = 2, a₁ = 5)",
              beforeHeaders: ["n", "0", "1", "2", "3", "4", "5"],
              beforeRows: [["a_n (recurrent)", "2", "5", "13", "35", "97", "275"]],
              afterTitle: "Characteristic Extraction → Closed Form",
              afterTables: [
                {
                  name: "Algebraic Pipeline",
                  headers: ["Step", "Equation", "Result"],
                  rows: [
                    ["1. Char. Poly.", "r² − 5r + 6 = 0", "r₁ = 2, r₂ = 3"],
                    ["2. General Form", "a_n = A·2^n + B·3^n", "2 unknowns"],
                    ["3. Fit ICs", "A+B=2, 2A+3B=5", "A = 1, B = 1"],
                    ["4. Closed Form", "a_n = 2^n + 3^n", "Matches 2,5,13,35,97,275!"]
                  ]
                }
              ]
            },
            components: [
              { label: "Polynomial Sign Discipline", desc: "Moving +5a_{n−1} − 6a_{n−2} to LHS gives −5r + 6, producing positive roots 2 and 3." },
              { label: "Verification Hack", desc: "Always verify your closed form at n = 2 and n = 3 against manual recurrence evaluation!" }
            ],
            walkthroughSteps: [
              "Generate a₂ and a₃ manually from the recurrence as a sanity check.",
              "Factor r² − 5r + 6 = 0 into (r−2)(r−3) = 0.",
              "Solve the 2×2 system for A, B and confirm a₂ = 2² + 3² = 13."
            ]
          }
        ],
        comparisonTable: {
          title: "Standard CS Recurrences & Generating Function Shortcut Table",
          headers: ["Recurrence / GF", "Exact / Asymptotic Solution", "Classic CS Example"],
          rows: [
            ["a_n = a_{n−1} + c", "a₀ + c·n  =  Θ(n)", "Linear scan / arithmetic progression"],
            ["a_n = a_{n−1} + n", "Θ(n²)", "Selection / Insertion sort worst case"],
            ["a_n = 2a_{n−1} + 1  (a₀=0)", "2^n − 1  =  Θ(2^n)", "Tower of Hanoi moves"],
            ["a_n = a_{n−1} + a_{n−2}", "≈ φ^n/√5  (φ ≈ 1.618)", "Fibonacci, bit-strings with no '11' (F_{n+2})"],
            ["T(n) = T(n/2) + c", "Θ(log n)", "Binary search"],
            ["T(n) = 2T(n/2) + n", "Θ(n log n)", "Merge sort"],
            ["T(n) = 7T(n/2) + n²", "Θ(n^{log₂7}) ≈ Θ(n^{2.81})", "Strassen matrix multiplication"],
            ["C_{n+1} = ∑ C_i C_{n−i}", "C(2n,n)/(n+1)  ~  4^n/(n^{3/2}√π)", "BSTs, balanced parens, triangulations"],
            ["1 / (1 − ax)^k", "∑ C(n+k−1, k−1) a^n x^n", "Negative binomial OGF coefficient extraction"],
            ["e^{−x} / (1 − x)", "∑ D_n x^n / n!", "Derangements EGF"]
          ]
        },
        examples: [
          {
            title: "Verify Recurrences, Resonance & OGF Coefficient in Python",
            description: "Checks distinct-root, repeated-root, resonance non-homogeneous, Catalan C_0..C_6, and [x^4] of 1/(1-2x)^3.",
            language: "python",
            code: "import math\n\n# 1. Repeated root: a_n = 4a_{n-1} - 4a_{n-2}, a_0=1, a_1=6 -> (1 + 2n)*2^n\nrep = [1, 6]\nfor _ in range(4):\n    rep.append(4 * rep[-1] - 4 * rep[-2])\nprint(\"Repeated root:\", rep, \"| Formula:\", [(1 + 2*n) * (2**n) for n in range(6)])\n\n# 2. Resonance: a_n - 2a_{n-1} = 2^n, a_0=1 -> (n + 1)*2^n\nres = [1]\nfor n in range(1, 6):\n    res.append(2 * res[-1] + 2**n)\nprint(\"Resonance:    \", res, \"| Formula:\", [(n + 1) * (2**n) for n in range(6)])\n\n# 3. Catalan & OGF coefficient [x^4] of 1/(1-2x)^3\ncat = [math.comb(2*n, n) // (n + 1) for n in range(7)]\nprint(\"Catalan C_0..C_6:\", cat)\nprint(\"[x^4] 1/(1-2x)^3 =\", math.comb(4 + 3 - 1, 3 - 1) * (2**4))",
            output: "Repeated root: [1, 6, 20, 56, 144, 352] | Formula: [1, 6, 20, 56, 144, 352]\nResonance:     [1, 4, 12, 32, 80, 192] | Formula: [1, 4, 12, 32, 80, 192]\nCatalan C_0..C_6: [1, 1, 2, 5, 14, 42, 132]\n[x^4] 1/(1-2x)^3 = 240"
          }
        ],
        prosCons: {
          advantages: [
            "Characteristic equation solves any linear constant-coefficient recurrence mechanically.",
            "OGFs unify bounded Stars & Bars, partitions, and linear recurrences in one algebra.",
            "Memorized Catalan and divide-and-conquer shortcuts eliminate minutes of derivation."
          ],
          disadvantages: [
            "Characteristic equations do NOT work directly on variable-coefficient recurrences like a_n = n·a_{n−1}.",
            "Missing the resonance multiplier n^s gives a completely wrong particular solution.",
            "Partial-fraction decomposition in OGFs can be algebraically slow for degree ≥ 3."
          ],
          useCases: [
            "Worst/average-case algorithm analysis (CLRS Master Theorem & substitution).",
            "Counting valid syntax trees, expressions, and DP state growth rates.",
            "Digital signal processing (IIR/FIR difference equations and Z-transforms)."
          ]
        },
        examPoints: [
          "**Multiplicity `m` Rule**: If `r` is a root of multiplicity `m`, include ALL powers `1, n, n², ..., n^{m−1}` times `r^n`.",
          "**Non-Homogeneous Resonance**: For `a_n − 3a_{n−1} = 4`, `r=3 ≠ 1` (no resonance) → try `A`, giving `A − 3A = 4 ⇒ A = −2`, so `a_n = c·3^n − 2`. If instead RHS were `3^n`, `r = 3` resonates → try `A·n·3^n`!",
          "**Always Plug `n = 2` Check**: Before bubbling an MCQ answer, plug `n = 0, 1, 2` into the 4 options — eliminates 3 wrong options in 10 seconds!",
          "**Catalan Memory List**: `C₀=1, C₁=1, C₂=2, C₃=5, C₄=14, C₅=42, C₆=132` (notice `C_n` for `n`-node unlabeled BSTs AND `n`-pair balanced parentheses!).",
          "**Bit-strings without consecutive 1s (`a_n`)**: `a_n = a_{n−1} + a_{n−2}`, `a_1 = 2` (`0, 1`), `a_2 = 3` (`00, 01, 10`) → **`a_n = F_{n+2}`** (Fibonacci shifted by 2!).",
          "**OGF vs EGF Trigger**: \"Unordered / identical / integer solutions\" → OGF (`x^n`). \"Words / strings / labeled / permutations\" → EGF (`x^n / n!`)."
        ],
        quickRevision: [
          {
            id: "dm-q-rec-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact closed-form solution to a_n = 4a_{n−1} − 4a_{n−2} for n ≥ 2, given a₀ = 1 and a₁ = 6?",
            options: [
              "(1 + 4n) · 2^n",
              "(1 + 2n) · 2^n",
              "(1 + n) · 2^n",
              "2^n + 2·(−2)^n"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Check n=1: (1+4)·2 = 10 ≠ 6.",
              "Correct! Characteristic eq r² − 4r + 4 = (r − 2)² = 0 (repeated root r = 2). Form (A + Bn)2^n; a₀=1 ⇒ A=1; a₁=6 ⇒ (1+B)·2 = 6 ⇒ B=2 → (1+2n)·2^n (check a₂ = 5·4 = 20 = 4·6 − 4·1!).",
              "Check n=1: (1+1)·2 = 4 ≠ 6.",
              "r = −2 is NOT a root of r² − 4r + 4 = 0."
            ],
            answer: "(1 + 2n) · 2^n",
            explanation: "Double root r = 2 yields (A + Bn)·2^n; matching a₀ = 1 and a₁ = 6 gives A = 1, B = 2."
          },
          {
            id: "dm-q-rec-2",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "To find a particular solution a_n^(p) for a_n − 4a_{n−1} + 4a_{n−2} = 5·2^n, which trial form MUST be used?",
            options: [
              "A · 2^n",
              "A · n · 2^n",
              "A · n² · 2^n",
              "(A + Bn) · 2^n"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Fails (gives 0 = 5·2^n): 2^n already belongs to the homogeneous solution.",
              "Still fails (gives 0 = 5·2^n): because r = 2 is a root of multiplicity 2, n·2^n ALSO belongs to the homogeneous solution!",
              "Correct! Since r = 2 has multiplicity s = 2 in (r−2)² = 0, resonance forces multiplying the trial term by n² → A·n²·2^n!",
              "Both A·2^n and Bn·2^n are purely homogeneous terms and vanish completely when plugged into the LHS."
            ],
            answer: "A · n² · 2^n",
            explanation: "When base b = 2 matches a characteristic root of multiplicity s = 2, multiply A·2^n by n^s = n²."
          },
          {
            id: "dm-q-rec-3",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the coefficient of x⁴ in the power series expansion of G(x) = 1 / (1 − 2x)³?",
            options: ["15", "60", "120", "240"],
            correctOptionIndex: 3,
            optionExplanations: [
              "15 = C(6, 2) forgets the factor 2⁴ = 16 from (2x)⁴.",
              "60 = C(6, 2) × 4 uses 2² instead of 2⁴.",
              "120 = C(6, 2) × 8 uses 2³ instead of 2⁴.",
              "Correct! 1/(1 − ax)^k = ∑ C(n + k − 1, k − 1) a^n x^n. With n=4, k=3, a=2: C(4+3−1, 3−1) · 2⁴ = C(6, 2) · 16 = 15 × 16 = 240."
            ],
            answer: "240",
            explanation: "Apply negative binomial formula: [x^4] (1 − 2x)^(−3) = C(6, 2) × 2^4 = 15 × 16 = 240."
          },
          {
            id: "dm-q-rec-4",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Solve a_n − 3a_{n−1} = 4 for n ≥ 1 with initial condition a₀ = 1.",
            options: [
              "3^n",
              "3^{n+1} − 2",
              "2 · 3^n − 1",
              "3^n + 4n"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "3^n solves only the homogeneous part and fails a₁ = 3(1)+4 = 7.",
              "Correct! a_n^(h) = A·3^n; non-resonant RHS 4 gives A_p − 3A_p = 4 ⇒ A_p = −2; total a_n = A·3^n − 2. Plug a₀=1 ⇒ A=3 → 3·3^n − 2 = 3^{n+1} − 2 (check a₁ = 7, a₂ = 25!).",
              "Check a₁: 2·3 − 1 = 5 ≠ 7 (this comes from wrongly fitting a₀=1 on a_n^(h) or wrong A_p = −1).",
              "Check a₁: 3 + 4 = 7, but a₂ = 9 + 8 = 17 ≠ 3(7)+4 = 25."
            ],
            answer: "3^{n+1} − 2",
            explanation: "Particular constant solution is −2; combining a_n = A·3^n − 2 with a₀ = 1 gives A = 3, hence 3^{n+1} − 2."
          },
          {
            id: "dm-q-rec-5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which sequence gives the number of structurally distinct Binary Search Trees (BSTs) on n distinct keys for n = 0, 1, 2, 3, 4, 5?",
            options: [
              "1, 1, 2, 5, 14, 42  (Catalan numbers)",
              "1, 1, 2, 5, 15, 52  (Bell numbers)",
              "1, 0, 1, 2, 9, 44  (Derangements)",
              "1, 1, 2, 3, 5, 8  (Fibonacci numbers)"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! BST count obeys C_n = ∑_{i=0}^{n−1} C_i C_{n−1−i} = C(2n,n)/(n+1), producing 1, 1, 2, 5, 14, 42.",
              "Bell numbers count set partitions / equivalence relations, not BSTs (diverges at n=4: 15 vs 14).",
              "Derangements count fixed-point-free permutations.",
              "Fibonacci counts linear recurrences like bit-strings without '11', not binary tree structures."
            ],
            answer: "1, 1, 2, 5, 14, 42  (Catalan numbers)",
            explanation: "Choosing each of the n keys as root splits the remaining n−1 keys into left and right subtrees, yielding the Catalan recurrence."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 3: GRAPH THEORY & TREES (1 comprehensive concept)
  // ============================================================================
  {
    id: "dm-t-graph",
    title: "3. Graph Theory & Trees",
    moduleId: "dm-mod-graph",
    moduleTitle: "Module 3 · Graph Theory & Trees",
    summary:
      "Complete exam arsenal for graphs and trees: Handshaking Lemma, special graph families (K_n, K_{m,n}, Q_n, W_n), Euler vs Hamiltonian criteria, Planar Graphs (V−E+F=1+c, E≤3V−6, E≤2V−4, Kuratowski), Chromatic Number, Matching/Vertex Cover/Gallai identities, full m-ary trees, Cayley's n^{n−2} spanning trees, and Prüfer codes.",
    concepts: [
      // ------------------------------------------------------------------------
      // 7. GRAPH THEORY, PLANAR GRAPHS, COLORING & TREES (CAYLEY / PRÜFER)
      // ------------------------------------------------------------------------
      {
        id: "dm-graph-theory-trees",
        title: "Graph Theory (Euler, Planar, Coloring, Matching) & Trees (Cayley, Prüfer)",
        difficulty: "Intermediate",
        estimatedReadMins: 20,
        subtopic: "Graph Theory & Trees",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Planar bounds, chromatic number, Euler/Hamiltonian, Gallai, Cayley & Prüfer" },
          { exam: "TRE", priority: "High", note: "Handshaking, degree sums, tree edges/leaves, bipartite & spanning trees" },
          { exam: "SEBI", priority: "Moderate", note: "Supports DSA graphs/MST/shortest paths and network topology reasoning" },
          { exam: "RBI", priority: "Moderate", note: "Supports network connectivity, routing, and graph-based data structures" }
        ],
        syllabusTags: ["Graph Theory", "Planar Graphs", "Eulerian", "Hamiltonian", "Chromatic Number", "Trees", "Cayley", "Prufer Code"],
        definition:
          "A **graph** `G = (V, E)` consists of vertices `V` and edges `E`. A **planar graph** embeds in 2D with zero edge crossings and satisfies Euler's formula **`V − E + F = 1 + c`**. The **chromatic number `χ(G)`** is the minimum colors so adjacent vertices differ. A **tree** is a connected acyclic graph (`|E| = |V| − 1`), with **`n^{n−2}`** labeled spanning trees on `K_n` (**Cayley's Formula**), bijectively encoded as **Prüfer codes** of length `n − 2`.",
        whyItExists:
          "Graphs model computer networks, dependencies, scheduling conflicts (register allocation = coloring!), and matching markets, while trees underlie file systems, B+ indexes, and spanning protocols. In GATE/TRE exams, graph theory is pure high-ROI formula territory: Euler vs Hamiltonian conditions, planar edge inequalities (`3V−6` vs `2V−4`), wheel-graph coloring conventions, Gallai's identity, and Prüfer decoding appear relentlessly.",
        howItWorks:
          "1. **Handshaking Lemma & Special Graph Families**:\n   - Undirected: **`∑ deg(v) = 2|E|`** ⇒ number of **odd-degree vertices is always EVEN**!\n   - Directed: `∑ indeg(v) = ∑ outdeg(v) = |E|`.\n   - `K_n` (complete): `|E| = n(n−1)/2`; `K_{m,n}` (complete bipartite): `|E| = m·n`; `Q_n` (hypercube): `|V| = 2^n`, **`|E| = n·2^{n−1}`** (always **bipartite**!).\n   - Connected simple graph on `n` vertices: min edges = **`n − 1`**, max edges = **`n(n−1)/2`**. With `c` components: min edges = **`n − c`**, max edges = **`(n−c)(n−c+1)/2`**!\n   - **Bipartite characterization**: `G` is bipartite ⇔ `G` is **2-colorable** ⇔ `G` contains **NO odd-length cycle**!\n   - **Havel-Hakimi**: Repeatedly sort degrees descending, drop max `d`, subtract `1` from the next `d` degrees — graphic iff all zeros remain (no negative).\n\n2. **Eulerian vs Hamiltonian (Compare Carefully!)**:\n   - **Euler Circuit** (visit every **EDGE** once, return to start): connected (ignoring isolated) **IFF every vertex has EVEN degree**.\n   - **Euler Path (Trail)** (open, every edge once): connected **IFF exactly 0 or 2 vertices have odd degree** (starts & ends at the two odd vertices!).\n   - **Hamiltonian Cycle** (visit every **VERTEX** once): **NO simple necessary & sufficient condition** (NP-complete!).\n     - **Dirac's Theorem** (*sufficient ONLY!*): `n ≥ 3` and `∀v, deg(v) ≥ n/2` ⇒ Hamiltonian.\n     - **Ore's Theorem** (*sufficient ONLY!*): `n ≥ 3` and for every non-adjacent `(u, v)`, `deg(u) + deg(v) ≥ n` ⇒ Hamiltonian.\n     - *(Counterexample to necessity: `C_5` is Hamiltonian with `deg = 2 < 5/2`!)*\n\n3. **Planar Graphs & Euler's Formula**:\n   - Connected planar: **`V − E + F = 2`** (remember to count the **unbounded outer face**!). General `c` components: **`V − E + F = 1 + c`**.\n   - **Simple planar (`V ≥ 3`)**: **`E ≤ 3V − 6`** (since every face has boundary ≥ 3 ⇒ `3F ≤ 2E`).\n   - **Triangle-free / Bipartite planar (`V ≥ 3`)**: **`E ≤ 2V − 4`** (every face has boundary ≥ 4 ⇒ `4F ≤ 2E`)! *In general, girth `g`: `E ≤ g(V − 2)/(g − 2)`.*\n   - **Kuratowski's / Wagner's Theorem**: `G` is non-planar iff it contains a subdivision (or minor) of **`K_5`** (`V=5, E=10 > 3·5−6=9`) or **`K_{3,3}`** (`V=6, E=9 > 2·6−4=8`).\n   - **Minimum degree rule**: Every simple planar graph has at least one vertex with **`deg(v) ≤ 5`** (average degree `< 6`).\n\n4. **Graph Coloring (`χ(G)`)**:\n   - `χ(K_n) = n`; `χ(bipartite / tree / Q_n) = 2` (if `|E| ≥ 1`); `χ(C_n) = 2` (even `n`), `3` (odd `n`).\n   - **Wheel graph `W_n` (*specify convention*: `n` rim vertices + 1 hub = `n+1` total)**: `χ = 3` (even `n` rim), **`4`** (odd `n` rim).\n   - **Four-Color Theorem**: Every loopless **planar** graph has **`χ(G) ≤ 4`** (Five-Color Theorem is simpler; `K_4` achieves `4`!).\n   - **Brooks' Theorem**: Connected graph (neither `K_n` nor odd cycle) satisfies `χ(G) ≤ Δ(G)`. **Edge coloring (Vizing's Theorem)**: `χ'(G) ∈ {Δ, Δ + 1}`.\n   - **Chromatic Polynomial** of tree `T` (`n` nodes) with `k` colors: **`k(k − 1)^{n−1}`**.\n\n5. **Independent Set, Vertex Cover, Matching & Gallai Identities**:\n   - **Independent Set `α(G)`** (max pairwise non-adjacent vertices) + **Min Vertex Cover `τ(G)`** (min vertices touching every edge): **`α(G) + τ(G) = |V|`**!\n   - **Max Matching `ν(G)`** (max disjoint edges) + **Min Edge Cover `ρ(G)`** (no isolated vertices): **`ν(G) + ρ(G) = |V|`**!\n   - **König's Theorem (Bipartite graphs only!)**: **`ν(G) = τ(G)`** (max matching = min vertex cover!).\n\n6. **Trees, Cayley's Formula & Prüfer Codes**:\n   - Equivalent for `n`-vertex graph `T`: Connected & acyclic ⇔ Connected & **`E = n − 1`** ⇔ Acyclic & `E = n − 1` ⇔ Unique simple path between every pair of vertices!\n   - **Full `m`-ary tree** (`I` internal nodes, `L` leaves, `N` total): **`L = (m − 1)I + 1`**, **`N = mI + 1`**, height `h` ⇒ `L ≤ m^h`.\n   - **Cayley's Formula**: Number of labeled spanning trees of `K_n` (`n ≥ 2`) = **`n^{n−2}`** (`K_4 → 16`, `K_5 → 125`, `K_6 → 1296`).\n   - **Complete bipartite `K_{m,n}` spanning trees**: **`m^{n−1} · n^{m−1}`** (`K_{2,3} → 12`, `K_{3,3} → 81`). General graph: **Kirchhoff's Matrix-Tree Theorem** (any cofactor of Laplacian `L = D − A`).\n   - **Prüfer Code (Length `n − 2`, alphabet `{1..n}`)**:\n     - *Encode*: Repeatedly remove the **smallest-labeled leaf**, recording its unique neighbor, until 2 vertices remain.\n     - *Decode*: **`deg(v) = count(v in code) + 1`**. Repeatedly pair the smallest vertex with current degree `1` to the next code symbol, decrementing both degrees; join the final two remaining vertices!",
        keyDetails: [
          "**`K_n` vs Planar Trap**: `K₄` IS planar (`χ = 4`, 4 faces). `K₅` is NOT planar (`E = 10 > 3(5) − 6 = 9`). `K_{3,3}` passes `E ≤ 3V−6` (`9 ≤ 12`!) yet FAILS triangle-free **`E ≤ 2V−4`** (`9 > 8`)!",
          "**Outer Face Counts!**: Euler's formula `V − E + F = 2` ALWAYS includes the infinite exterior face. For a single cycle `C_n`, `V=n, E=n ⇒ F = 2` (inside + outside)!",
          "**Disconnected Planar Trap**: With `c` components, `V − E + F = 1 + c`, NOT `2c` (the outer face is shared across all components!).",
          "**Dirac/Ore Trap**: They are **SUFFICIENT ONLY**, never necessary. A graph failing `deg(v) ≥ n/2` (like `C_10`) can still be Hamiltonian!",
          "**Prüfer Degree Rule**: A vertex appears in the Prüfer code **`deg(v) − 1` times**. Therefore **leaves NEVER appear** in the Prüfer code, and the total sum of code occurrences is `n − 2` (`∑(deg−1) = 2(n−1) − n = n − 2`)!",
          "**Max Edges in Disconnected Graph**: With `n` vertices and `c` components, maximize edges by placing `n−c+1` vertices in one clique and `c−1` isolated vertices → **`C(n−c+1, 2)`**!"
        ],
        workedExample: {
          title: "Planar Bound + Prüfer Decoding + Spanning Trees",
          scenario:
            "Part A (Disconnected Planar): A planar graph has `V = 10` vertices, `E = 12` edges, and `c = 2` connected components. Find faces `F`:\n- `V − E + F = 1 + c ⇒ 10 − 12 + F = 1 + 2 ⇒ F = 5` (including the 1 shared outer face).\n\nPart B (Bipartite Planar Check): Can a simple triangle-free planar graph on `V = 8` vertices have `13` edges?\n- Max triangle-free planar edges: `E ≤ 2V − 4 = 2(8) − 4 = 12`. Since `13 > 12`, **IMPOSSIBLE**!\n\nPart C (Prüfer Decoding): Reconstruct the labeled tree on `{1,2,3,4,5,6}` from Prüfer code `[2, 4, 2, 6]`:\n- Initial degrees `deg(v) = freq(v) + 1`: `{1:1, 2:3, 3:1, 4:2, 5:1, 6:2}`.\n1. Code `2`, smallest deg-1 = `1` → add edge **(1, 2)**; decr `1→0, 2→2`.\n2. Code `4`, smallest deg-1 = `3` → add edge **(3, 4)**; decr `3→0, 4→1`.\n3. Code `2`, smallest deg-1 = `4` → add edge **(4, 2)**; decr `4→0, 2→1`.\n4. Code `6`, smallest deg-1 = `2` → add edge **(2, 6)**; decr `2→0, 6→1`.\n5. Remaining two deg-1 vertices: `{5, 6}` → add edge **(5, 6)**.\n- Result: 5 edges `{(1,2), (3,4), (4,2), (2,6), (5,6)}`! (Matches Cayley total `6⁴ = 1,296` trees.)",
          expectedOutcome:
            "Part A: F = 5 faces. Part B: Impossible (max 12 edges). Part C: Exact 5-edge tree verified with degrees matching code frequencies + 1."
        },
        visual: {
          title: "Planar Embedding of K₄ (V = 4, E = 6, F = 4, χ = 4)",
          caption: "Drawing the 4th vertex inside triangle 1-2-3 yields zero crossings: V − E + F = 4 − 6 + 4 = 2.",
          spec: {
            kind: "graph",
            directed: false,
            viewBoxWidth: 420,
            viewBoxHeight: 280,
            nodes: [
              { id: "v1", x: 210, y: 40, label: "1", sub: "Color A", highlight: "accent" },
              { id: "v2", x: 90, y: 235, label: "2", sub: "Color B", highlight: "success" },
              { id: "v3", x: 330, y: 235, label: "3", sub: "Color C", highlight: "warn" },
              { id: "v4", x: 210, y: 170, label: "4", sub: "Color D" }
            ],
            edges: [
              { from: "v1", to: "v2" },
              { from: "v2", to: "v3" },
              { from: "v3", to: "v1" },
              { from: "v1", to: "v4", highlight: true },
              { from: "v2", to: "v4", highlight: true },
              { from: "v3", to: "v4", highlight: true }
            ]
          },
          components: [
            { label: "3 Bounded Triangular Faces", desc: "(1-2-4), (2-3-4), and (3-1-4) divide the interior cleanly." },
            { label: "1 Unbounded Outer Face", desc: "Exterior of (1-2-3) counts as the 4th face so V−E+F = 4−6+4 = 2." },
            { label: "Planar Tightness", desc: "E = 6 equals the exact maximum 3V − 6 = 3(4) − 6 = 6 (maximal planar graph!)." }
          ],
          walkthroughSteps: [
            "Confirm K₄ has V=4, E=6, matching the upper bound 3V−6 = 6.",
            "Count 3 interior triangles plus 1 exterior face = 4 total faces.",
            "Verify every pair of vertices is adjacent, forcing χ(K₄) = 4 (achieving the Four-Color maximum)."
          ]
        },
        extraVisuals: [
          {
            title: "Labeled Tree Reconstructed from Prüfer Code [2, 4, 2, 6]",
            caption: "Vertex degree = (frequency in code) + 1. Leaves {1, 3, 5} never appear in the code.",
            spec: {
              kind: "tree",
              viewBoxWidth: 460,
              viewBoxHeight: 260,
              nodes: [
                { id: "t2", x: 210, y: 50, label: "2", sub: "deg 3 (×2)", highlight: "accent" },
                { id: "t1", x: 80, y: 145, label: "1", sub: "deg 1", highlight: "warn" },
                { id: "t4", x: 210, y: 145, label: "4", sub: "deg 2 (×1)" },
                { id: "t6", x: 350, y: 145, label: "6", sub: "deg 2 (×1)" },
                { id: "t3", x: 210, y: 225, label: "3", sub: "deg 1", highlight: "warn" },
                { id: "t5", x: 350, y: 225, label: "5", sub: "deg 1", highlight: "warn" }
              ],
              edges: [
                { from: "t2", to: "t1", label: "step 1", highlight: true },
                { from: "t4", to: "t3", label: "step 2" },
                { from: "t2", to: "t4", label: "step 3" },
                { from: "t2", to: "t6", label: "step 4" },
                { from: "t6", to: "t5", label: "last", dashed: true }
              ]
            },
            components: [
              { label: "Node 2 (×2 in code)", desc: "Appears twice in [2,4,2,6] ⇒ degree 2 + 1 = 3 (connected to 1, 4, 6)." },
              { label: "Leaves {1, 3, 5}", desc: "Appear 0 times in the code ⇒ degree 0 + 1 = 1." },
              { label: "Length n − 2 = 4", desc: "Gives Cayley's n^{n−2} proof: 6^4 = 1,296 distinct labeled trees on 6 vertices." }
            ],
            walkthroughSteps: [
              "Set initial deg(v) = 1 + count(v in [2,4,2,6]).",
              "Pop code symbol 2 and connect smallest leaf 1; next pop 4 → leaf 3; next pop 2 → vertex 4 (now deg 1!); next pop 6 → vertex 2.",
              "Join the final two remaining vertices (5 and 6) to finish the 5-edge tree."
            ]
          }
        ],
        comparisonTable: {
          title: "Graph Families & Key Invariants — High-Yield Cheat Sheet",
          headers: ["Graph Family", "|V|", "|E|", "Bipartite?", "Chromatic χ", "Planar?", "Euler Circuit?"],
          rows: [
            ["Complete K_n", "n", "n(n−1)/2", "Only n ≤ 2", "n", "Only n ≤ 4", "Odd n (n ≥ 3)"],
            ["Complete Bipartite K_{m,n}", "m + n", "m · n", "Yes", "2 (m,n≥1)", "min(m,n) ≤ 2", "Both m, n even"],
            ["Cycle C_n (n ≥ 3)", "n", "n", "Even n", "2 even / 3 odd", "Always", "Always"],
            ["Wheel W_n (n rim + hub)", "n + 1", "2n", "No (triangles)", "3 even / 4 odd", "Always", "Never (rim deg 3)"],
            ["Hypercube Q_n", "2^n", "n · 2^{n−1}", "Yes", "2 (n ≥ 1)", "Only n ≤ 3", "Even n"],
            ["Tree T_n", "n", "n − 1", "Yes", "2 (n ≥ 2)", "Always", "Never (n ≥ 2)"]
          ]
        },
        examples: [
          {
            title: "Prüfer Decoder, Cayley Count & Full m-ary Tree Formula in Python",
            description: "Decodes [2,4,2,6] step by step into the exact edge list, checks vertex degrees, and computes spanning tree counts.",
            language: "python",
            code: "def decode_prufer(code):\n    n = len(code) + 2\n    verts = list(range(1, n + 1))\n    deg = {v: 1 + code.count(v) for v in verts}\n    print(\"Initial degrees:\", deg)\n    edges = []\n    for u in code:\n        leaf = min(v for v in verts if deg[v] == 1)\n        edges.append((leaf, u))\n        deg[leaf] -= 1\n        deg[u] -= 1\n    u, v = [x for x in verts if deg[x] == 1]\n    edges.append((u, v))\n    return edges\n\nprint(\"Edges:\", decode_prufer([2, 4, 2, 6]))\nprint(f\"Cayley K_5={5**3}, K_6={6**4}, K_2,3={(2**2)*(3**1)}, K_3,3={(3**2)*(3**2)}\")\nI, m = 7, 3\nprint(f\"Full {m}-ary tree (I={I}): L={(m-1)*I+1}, N={m*I+1}\")",
            output: "Initial degrees: {1: 1, 2: 3, 3: 1, 4: 2, 5: 1, 6: 2}\nEdges: [(1, 2), (3, 4), (4, 2), (2, 6), (5, 6)]\nCayley K_5=125, K_6=1296, K_2,3=12, K_3,3=81\nFull 3-ary tree (I=7): L=15, N=22"
          }
        ],
        prosCons: {
          advantages: [
            "Euler's planar formula and Kuratowski criteria eliminate non-planar graphs instantly.",
            "Prüfer codes give an exact linear-time bijection between labeled trees and sequences.",
            "Gallai identities turn hard vertex-cover problems into matching/independent-set counts."
          ],
          disadvantages: [
            "Hamiltonian cycle detection lacks any simple necessary-and-sufficient condition (NP-complete).",
            "General graph coloring χ(G) is NP-hard even for deciding 3-colorability.",
            "Forgetting the outer face or component count c ruins Euler planar calculations."
          ],
          useCases: [
            "Compiler register allocation modeled via interference graph coloring.",
            "Network PCB layout (planarity testing) and spanning-tree protocol (STP).",
            "Bipartite job assignment and maximum matching (Hopcroft-Karp / Hungarian)."
          ]
        },
        examPoints: [
          "**Euler vs Hamiltonian**: Euler = ALL **edges** (P-time degree parity check). Hamiltonian = ALL **vertices** (NP-complete; Dirac/Ore are sufficient only!).",
          "**Two Planar Inequalities**: Simple planar ⇒ `E ≤ 3V − 6`. Triangle-free / bipartite planar ⇒ **`E ≤ 2V − 4`** (this is what kills `K_{3,3}`!).",
          "**Gallai Identities**: `α(G) + τ(G) = |V|` (independent set + vertex cover) and `ν(G) + ρ(G) = |V|` (matching + edge cover, no isolated vertices). Bipartite adds König: `ν = τ`!",
          "**Cayley & `K_{m,n}` Spanning Trees**: `K_n → n^{n−2}`; `K_{m,n} → m^{n−1} · n^{m−1}` (`K_{2,3}=12`, `K_{3,3}=81`).",
          "**Full `m`-ary Tree**: `L = (m−1)I + 1`, `N = mI + 1`. For full binary tree (`m=2`), `L = I + 1` (always 1 more leaf than internal nodes!).",
          "**Hypercube `Q_n` Edge Count**: `|V| = 2^n`, each vertex has degree `n`, so by Handshaking `|E| = n · 2^{n−1}` (e.g., `Q_4`: 16 vertices, 32 edges)."
        ],
        quickRevision: [
          {
            id: "dm-q-gt-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A planar graph has 10 vertices, 12 edges, and 2 connected components. How many total faces (regions, including the unbounded outer face) does its planar embedding have?",
            options: ["4", "5", "6", "7"],
            correctOptionIndex: 1,
            optionExplanations: [
              "4 forgets the shared outer face (using V − E + F = 2 instead of 1 + c).",
              "Correct! Euler's formula for c components is V − E + F = 1 + c ⇒ 10 − 12 + F = 1 + 2 ⇒ F = 5.",
              "6 incorrectly writes V − E + F = 2c = 4 (double-counting the unbounded face).",
              "7 is an arithmetic error."
            ],
            answer: "5",
            explanation: "With c = 2 components sharing one infinite outer face, V − E + F = 1 + c gives F = 3 − 10 + 12 = 5."
          },
          {
            id: "dm-q-gt-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A labeled tree on 6 vertices {1, 2, 3, 4, 5, 6} has Prüfer code [2, 4, 2, 6]. What are the degrees of vertices 2 and 5, respectively?",
            options: [
              "deg(2) = 2, deg(5) = 0",
              "deg(2) = 3, deg(5) = 1",
              "deg(2) = 4, deg(5) = 2",
              "deg(2) = 3, deg(5) = 0"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Forgets to add 1 to the Prüfer frequency! Every vertex in a tree has degree = count + 1.",
              "Correct! Vertex 2 appears twice in [2,4,2,6] → deg(2) = 2+1 = 3. Vertex 5 appears 0 times → deg(5) = 0+1 = 1 (a leaf!).",
              "Adds 2 instead of 1.",
              "A connected tree on 6 vertices cannot have an isolated vertex of degree 0."
            ],
            answer: "deg(2) = 3, deg(5) = 1",
            explanation: "In any Prüfer code of length n−2, deg(v) = frequency(v) + 1."
          },
          {
            id: "dm-q-gt-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following statements regarding Eulerian and Hamiltonian graphs is TRUE?",
            options: [
              "If a connected graph fails Dirac's condition (deg(v) ≥ n/2 for all v), it CANNOT have a Hamiltonian cycle",
              "Every connected graph with exactly 2 odd-degree vertices has an Euler circuit",
              "Every simple triangle-free planar graph on 8 vertices has at most 12 edges",
              "K_{3,3} is planar because E = 9 ≤ 3V − 6 = 12"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: Dirac's theorem is sufficient ONLY, not necessary (e.g., cycle C₆ has deg=2 < 3 yet is Hamiltonian!).",
              "False: exactly 2 odd-degree vertices yields an Euler PATH (open trail), NOT a closed Euler circuit (which requires 0 odd-degree vertices).",
              "Correct! For triangle-free (girth ≥ 4) planar graphs with V ≥ 3, E ≤ 2V − 4 = 2(8) − 4 = 12.",
              "False: K_{3,3} is bipartite (triangle-free), so it must satisfy E ≤ 2V − 4 = 8, which 9 violates — making K_{3,3} non-planar!"
            ],
            answer: "Every simple triangle-free planar graph on 8 vertices has at most 12 edges",
            explanation: "Triangle-free planar graphs obey the tighter bound E ≤ 2V − 4 (here 2×8−4 = 12), which also proves K_{3,3} is non-planar."
          },
          {
            id: "dm-q-gt-4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using the convention that wheel graph W_n has n rim vertices plus 1 central hub (n+1 vertices total), what are the chromatic numbers χ(C₅), χ(W₅), and χ(K_{3,3})?",
            options: [
              "3, 4, and 2",
              "3, 3, and 2",
              "2, 4, and 3",
              "3, 4, and 3"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Odd cycle C₅ needs 3 colors; adding a hub adjacent to all 5 rim vertices forces a 4th color → χ(W₅)=4; complete bipartite K_{3,3} needs only 2 colors.",
              "χ(W₅) cannot be 3 because the hub touches all 3 colors used on the odd 5-cycle rim.",
              "C₅ is an odd cycle (not 2-colorable) and K_{3,3} is bipartite (2-colorable, not 3).",
              "K_{3,3} is bipartite, so χ(K_{3,3}) = 2, not 3."
            ],
            answer: "3, 4, and 2",
            explanation: "Odd cycles have χ = 3, wheels with odd rim need 3 + 1 = 4 colors, and every non-empty bipartite graph has χ = 2."
          },
          {
            id: "dm-q-gt-5",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many labeled spanning trees exist in K₅ (complete graph on 5 vertices) and in a full 3-ary tree with 7 internal nodes, how many leaves exist?",
            options: [
              "25 spanning trees and 14 leaves",
              "125 spanning trees and 15 leaves",
              "120 spanning trees and 15 leaves",
              "125 spanning trees and 22 leaves"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "25 = 5² uses n^(n−3) instead of n^(n−2), and 14 forgets the +1 in L=(m−1)I+1.",
              "Correct! By Cayley's formula, K₅ has 5^(5−2) = 5³ = 125 labeled spanning trees. Full 3-ary tree with I=7 internal nodes has L = (3−1)(7) + 1 = 15 leaves.",
              "120 = 5! counts permutations (Hamiltonian paths/2), not spanning trees.",
              "22 = 3(7) + 1 is the TOTAL number of nodes N (internal + leaves), not leaves alone."
            ],
            answer: "125 spanning trees and 15 leaves",
            explanation: "Cayley gives n^{n−2} = 5³ = 125; full m-ary leaf formula gives L = (m−1)I + 1 = 2(7) + 1 = 15."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 4: PROBABILITY, STATISTICS, LINEAR ALGEBRA & CALCULUS (3 concepts)
  // ============================================================================
  {
    id: "dm-t-engmath",
    title: "4. Probability, Statistics, Linear Algebra & Calculus",
    moduleId: "dm-mod-engmath",
    moduleTitle: "Module 4 · Probability, Statistics, Linear Algebra & Calculus",
    summary:
      "Complete Engineering Mathematics toolkit tuned for fast exam problem solving: Bayes' Theorem & base-rate traps, Binomial/Poisson/Exponential/Normal distributions, Skewness & Covariance, Matrix Rank/Determinants/Ax=b consistency, Eigenvalue trace-det shortcuts & diagonalizability, Limits/MVT/Extrema/Integrals, Bisection, Newton-Raphson, Trapezoidal & Simpson's 1/3 Rule.",
    concepts: [
      // ------------------------------------------------------------------------
      // 8. PROBABILITY, DISTRIBUTIONS & DESCRIPTIVE STATISTICS
      // ------------------------------------------------------------------------
      {
        id: "dm-probability-stats",
        title: "Probability, Bayes' Theorem, Distributions & Statistics",
        difficulty: "Intermediate",
        estimatedReadMins: 18,
        subtopic: "Probability & Statistics",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Bayes, conditional, independence trap, Poisson/Exponential/Normal, variance & covariance" },
          { exam: "TRE", priority: "High", note: "Basic probability, mean/median/mode/SD, skewness, binomial & normal properties" },
          { exam: "SEBI", priority: "Moderate", note: "Directly reinforces Data Analytics, ML metrics, and quantitative risk modeling" },
          { exam: "RBI", priority: "Moderate", note: "Core to statistics, correlation, variance, and financial risk reasoning" }
        ],
        syllabusTags: ["Probability", "Bayes Theorem", "Distributions", "Poisson", "Exponential", "Normal", "Statistics", "Skewness"],
        definition:
          "**Probability** quantifies event likelihood on `[0, 1]`; **Bayes' Theorem** updates a prior `P(H)` to a posterior `P(H|E)` given observed evidence `E`. Probability **distributions** model discrete counts (Binomial, Poisson, Geometric) and continuous measurements (Uniform, Exponential, Normal). **Statistics** summarizes data via central tendency (mean/median/mode), spread (variance/SD), shape (**skewness**), and co-movement (**covariance / correlation**).",
        whyItExists:
          "Spam filters, medical diagnostics, network queue delays, A/B tests, and equity return variance all rely on probability and statistics. Competitive exams aggressively exploit four mental traps: (1) confusing **independent** with **mutually exclusive**, (2) ignoring the **base rate** in Bayes' Theorem, (3) forgetting that **`Cov(X,Y) = 0` does NOT imply independence**, and (4) flipping the Mean/Median/Mode order on skewed curves.",
        howItWorks:
          "1. **Axioms, Conditional Probability & Bayes' Theorem**:\n   - Addition: `P(A ∪ B) = P(A) + P(B) − P(A ∩ B)`.\n   - Conditional: **`P(A | B) = P(A ∩ B) / P(B)`** (`P(B) > 0`).\n   - Total Probability (partition `H₁..H_k`): `P(E) = ∑ P(H_i) · P(E | H_i)`.\n   - **Bayes' Theorem**: **`P(H_i | E) = [P(H_i) · P(E | H_i)] / [∑_j P(H_j) · P(E | H_j)]`**.\n\n2. **Independent vs Mutually Exclusive (Classic Exam Trap!)**:\n   - **Mutually Exclusive (Disjoint)**: `A ∩ B = ∅ ⇒ P(A ∩ B) = 0 ⇒ P(A ∪ B) = P(A) + P(B)`.\n   - **Independent**: **`P(A ∩ B) = P(A) · P(B)`** (equivalently `P(A|B) = P(A)`).\n   - **Golden Rule**: If `P(A) > 0` and `P(B) > 0`, mutually exclusive events are **NEVER independent** (since `0 ≠ P(A)P(B)`), and independent events are **NEVER mutually exclusive**!\n   - **Pairwise vs Mutual Independence**: `P(A∩B)=P(A)P(B)` for all pairs does NOT guarantee `P(A∩B∩C) = P(A)P(B)P(C)`!\n\n3. **Expectation, Variance & Covariance Rules**:\n   - **Linearity of Expectation**: `E[aX + bY + c] = aE[X] + bE[Y] + c` — **ALWAYS holds, even if `X, Y` are dependent!**\n   - Variance: `Var(X) = E[X²] − (E[X])²`; `Var(aX + b) = a² · Var(X)` (shifting by `b` does NOT change variance!).\n   - Sum/Difference: **`Var(aX ± bY) = a²Var(X) + b²Var(Y) ± 2ab·Cov(X, Y)`** (`Cov = 0` when independent!).\n   - **Chebyshev's Inequality**: `P(|X − μ| ≥ kσ) ≤ 1 / k²` (works for ANY distribution with finite variance!).\n\n4. **Key Probability Distributions (Exam Cheat Formulas)**:\n   - **Binomial `B(n, p)`**: `P(X=k) = C(n,k) p^k (1−p)^{n−k}`, **`μ = np`**, **`σ² = np(1−p)`** (always `μ > σ²`).\n   - **Geometric `Geom(p)`** (trials until 1st success): `P(X=k) = (1−p)^{k−1} p`, `μ = 1/p`, `σ² = (1−p)/p²` (**discrete memoryless**!).\n   - **Poisson `Pois(λ)`**: `P(X=k) = e^{−λ} λ^k / k!`, **`μ = λ`**, **`σ² = λ`** (additivity: `Pois(λ₁) + Pois(λ₂) = Pois(λ₁+λ₂)`!).\n   - **Uniform `U(a, b)`**: `f(x) = 1/(b−a)`, `μ = (a+b)/2`, **`σ² = (b−a)² / 12`**.\n   - **Exponential `Exp(λ)`**: `f(x) = λe^{−λx}` (`x ≥ 0`), `F(x) = 1 − e^{−λx}`, **`μ = 1/λ`**, **`σ² = 1/λ²`** (**continuous memoryless**: `P(X > s+t | X > s) = P(X > t)`!).\n   - **Normal `N(μ, σ²)`**: Symmetric bell curve, `Z = (X−μ)/σ`, **68–95–99.7% rule** (`±1σ, ±2σ, ±3σ`), `Mean = Median = Mode = μ`, skewness = `0`, kurtosis = `3` (excess `0`).\n\n5. **Descriptive Statistics, Skewness & Correlation**:\n   - Population variance divides by **`n`**; unbiased **sample** variance `s²` divides by **`n − 1`** (Bessel's correction).\n   - Coefficient of Variation (unitless spread): `CV = (σ / μ) × 100%`.\n   - Empirical relation (moderately skewed): **`Mode ≈ 3·Median − 2·Mean`**.\n   - **Skewness**:\n     - **Positive (Right-skewed, long right tail — e.g., salaries)**: **`Mean > Median > Mode`**.\n     - **Symmetric**: **`Mean = Median = Mode`**.\n     - **Negative (Left-skewed, long left tail)**: **`Mean < Median < Mode`**.\n   - **Covariance & Pearson Correlation**: `Cov(X, Y) = E[XY] − E[X]E[Y]`; **`r = Cov(X, Y) / (σ_X · σ_Y) ∈ [−1, +1]`**. Scale/shift invariant (`|r| = 1` iff exact linear relation `Y = aX + b`). *`r = 0` measures ONLY zero **linear** correlation — nonlinear dependence like `Y = X²` on symmetric `X` gives `Cov = 0` yet completely dependent!*",
        keyDetails: [
          "**Base-Rate Fallacy (Bayes)**: Even a 99%-sensitive test with 5% false positives gives only **16.67% posterior probability** when disease prevalence is 1%! Always compute the numerator & full denominator.",
          "**Memoryless Pair**: ONLY **Geometric** (discrete) and **Exponential** (continuous) are memoryless (`P(X > s+t | X > s) = P(X > t)`). Uniform and Normal are NOT memoryless!",
          "**Binomial vs Poisson Quick Test**: Mean > Variance ⇒ Binomial (`np > npq`). Mean = Variance ⇒ Poisson (`λ = λ`). Variance > Mean ⇒ Overdispersed (e.g., Geometric / Negative Binomial).",
          "**Variance Sign Trap**: In **`Var(2X − 3Y)`**, the `-3` squares to **`+9·Var(Y)`** (NEVER subtract variance!), and the covariance term is **`−12·Cov(X, Y)`** (signs multiply: `2·(−3)·2 = −12`!).",
          "**`Cov = 0` ≠ Independent**: Independent ⇒ `Cov(X, Y) = 0`, **converse is FALSE!** Classic counterexample: `X ∈ {−1, 0, 1}` uniform, `Y = X²` → `Cov = 0`, yet knowing `X` fixes `Y` completely!",
          "**Median Robustness**: Extreme outliers pull the **Mean** strongly (creating skewness), barely affect the **Median**, and leave the **Mode** unchanged."
        ],
        workedExample: {
          title: "Bayes' Theorem Base-Rate Paradox + Variance with Covariance",
          scenario:
            "Part A (Bayes' Theorem): A rare fault affects `P(D) = 1% = 0.01` of trading servers. An anomaly detector has `99%` sensitivity `P(+|D) = 0.99` and `5%` false-positive rate `P(+|D') = 0.05`. If the detector flags a server (`+`), what is `P(D|+)`?\n1. True positive joint: `P(D ∩ +) = 0.01 × 0.99 = 0.0099`.\n2. False positive joint: `P(D' ∩ +) = 0.99 × 0.05 = 0.0495`.\n3. Total probability: `P(+) = 0.0099 + 0.0495 = 0.0594`.\n4. Posterior: **`P(D|+) = 0.0099 / 0.0594 = 99 / 594 = 1/6 ≈ 16.67%`**! (5 out of 6 alerts are false alarms due to the 1% base rate!)\n\nPart B (Variance with Negative Covariance): Given `Var(X) = 4`, `Var(Y) = 9`, `Cov(X, Y) = −1`, find `Var(2X − 3Y)`:\n- `Var(2X − 3Y) = 2² Var(X) + (−3)² Var(Y) + 2(2)(−3) Cov(X, Y)`\n- `= 4(4) + 9(9) − 12(−1) = 16 + 81 + 12 = 109`!",
          expectedOutcome:
            "Posterior fault probability is only 16.67% (1/6) despite a 99%-accurate detector. Var(2X − 3Y) equals 109 (negative covariance increases variance of a difference!)."
        },
        visual: {
          title: "Bayes' Theorem Prior-to-Posterior Flow (Base-Rate Intuition)",
          caption: "Out of 10,000 servers, 100 are faulty (99 flagged) and 9,900 are healthy (495 falsely flagged) → 99 / 594 = 16.67%.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pop", title: "10,000 Servers", subtitle: "Prior P(D) = 1%", items: ["Faulty D: 100 (0.01)", "Healthy D': 9,900 (0.99)"], tone: "neutral" },
              { id: "lik", title: "Apply Detector", subtitle: "Likelihood P(+|H)", items: ["TP: 100 × 0.99 = 99", "FP: 9,900 × 0.05 = 495", "FN: 1 | TN: 9,405"], tone: "warn" },
              { id: "tot", title: "Normalize P(+)", subtitle: "All Flagged Alerts", items: ["Total '+' = 99 + 495", "= 594 servers", "P(+) = 0.0594"], tone: "accent" },
              { id: "post", title: "Posterior P(D|+)", subtitle: "Updated Belief", items: ["99 / 594 = 1 / 6", "≈ 16.67% actually faulty", "83.33% false alarms!"], tone: "success" }
            ],
            links: [
              { from: "pop", to: "lik", label: "× P(+|H)" },
              { from: "lik", to: "tot", label: "sum TP+FP" },
              { from: "tot", to: "post", label: "TP / Total+" }
            ]
          },
          components: [
            { label: "Natural Frequency Trick", desc: "Scaling probabilities to 10,000 units converts messy decimals into instant integer division: 99 / (99 + 495)." },
            { label: "False Positive Flood", desc: "Even a 5% FP rate applied to 9,900 healthy servers dwarfs the 99 true positives." }
          ],
          walkthroughSteps: [
            "Split a convenient cohort (10,000) by the prior prevalence (100 faulty, 9,900 healthy).",
            "Multiply each branch by its conditional alert rate to get TP = 99 and FP = 495.",
            "Divide TP by (TP + FP) = 99 / 594 = 16.67%."
          ]
        },
        extraVisuals: [
          {
            title: "Master Probability Distributions Cheat Matrix",
            caption: "Compare PMF/PDF, Mean, Variance, and signature exam property side-by-side.",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["Binomial B(n,p)", "Geometric(p)", "Poisson(λ)", "Uniform U(a,b)", "Exponential(λ)", "Normal N(μ,σ²)"],
              colHeaders: ["Type", "Mean μ", "Variance σ²", "Exam Signature"],
              cells: [
                [{ value: "Discrete" }, { value: "np", highlight: "accent" }, { value: "np(1−p)" }, { value: "μ > σ²", highlight: "success" }],
                [{ value: "Discrete" }, { value: "1/p", highlight: "accent" }, { value: "(1−p)/p²" }, { value: "Memoryless!", highlight: "warn" }],
                [{ value: "Discrete" }, { value: "λ", highlight: "accent" }, { value: "λ", highlight: "success" }, { value: "μ = σ², additive" }],
                [{ value: "Continuous" }, { value: "(a+b)/2" }, { value: "(b−a)²/12", highlight: "accent" }, { value: "Flat PDF" }],
                [{ value: "Continuous" }, { value: "1/λ", highlight: "accent" }, { value: "1/λ²" }, { value: "Memoryless!", highlight: "warn" }],
                [{ value: "Continuous" }, { value: "μ" }, { value: "σ²" }, { value: "68-95-99.7%, skew=0", highlight: "success" }]
              ],
              footnote: "Tip: Arrival counts in time T follow Poisson(λT); inter-arrival wait times follow Exponential(λ)!"
            },
            components: [
              { label: "Poisson–Exponential Duality", desc: "If arrivals are Poisson at rate λ/hr, the waiting time until the next arrival is Exp(λ) with mean 1/λ hrs." },
              { label: "μ vs σ² Instant Identifier", desc: "Binomial has μ > σ²; Poisson has μ = σ²; Exponential has μ = σ." }
            ],
            walkthroughSteps: [
              "Check Discrete (counts/trials) vs Continuous (wait times/heights).",
              "Match wording: 'k successes in n trials' → Binomial; 'events per hour' → Poisson; 'wait time' → Exponential.",
              "Check μ vs σ² equality when asked to identify a distribution from moments."
            ]
          }
        ],
        comparisonTable: {
          title: "Key Conceptual Contrasts — Exam Trap Eliminator",
          headers: ["Pair", "Concept A", "Concept B", "Exam Trap Verdict"],
          rows: [
            ["Event Relations", "Mutually Exclusive: P(A∩B)=0", "Independent: P(A∩B)=P(A)P(B)", "If P(A),P(B)>0, A & B can NEVER be both!"],
            ["Dependence Metrics", "Cov(X,Y) = 0 (uncorrelated)", "X ⊥ Y (independent)", "Indep ⇒ Cov=0; CONVERSE IS FALSE (Y=X²)!"],
            ["Variance Divisor", "Population σ²: ÷ n", "Sample s²: ÷ (n − 1)", "Bessel's (n−1) corrects sample underestimation"],
            ["Skewness Order", "Right-skew (+): Mean > Med > Mode", "Left-skew (−): Mean < Med < Mode", "Mean always chases the LONG tail!"],
            ["Tail Bounds", "Normal: 68% / 95% / 99.7%", "Chebyshev: ≥ 1 − 1/k²", "Chebyshev needs zero shape assumption!"]
          ]
        },
        examples: [
          {
            title: "Verify Bayes, Distributions, Variance & Covariance=0 Trap in Python",
            description: "Computes exact Bayes posterior, Poisson/Binomial probabilities, Var(2X−3Y), descriptive stats, and the Y=X² uncorrelated-but-dependent example.",
            language: "python",
            code: "import math\n\n# 1. Bayes' Theorem (base-rate paradox)\np_d, sens, fp = 0.01, 0.99, 0.05\np_pos = p_d * sens + (1 - p_d) * fp\nprint(f\"Bayes P(D|+) = {(p_d*sens)/p_pos:.6f} ({(p_d*sens)/p_pos*100:.2f}%)\")\n\n# 2. Binomial B(5, 0.4) P(X=3) & Poisson(2) P(X>=2)\np_bin = math.comb(5, 3) * (0.4**3) * (0.6**2)\np_pois = 1 - math.exp(-2) * (1 + 2)\nprint(f\"Binomial(5,0.4) P(X=3) = {p_bin:.4f} | Poisson(2) P(X>=2) = {p_pois:.4f}\")\n\n# 3. Linear combo variance & Cov(X, X^2)=0 trap\nprint(\"Var(2X-3Y) =\", (2**2)*4 + ((-3)**2)*9 + 2*2*(-3)*(-1))\nX = [-1, 0, 1]; Y = [x**2 for x in X]\ncov = sum(x*y for x, y in zip(X, Y))/3 - (sum(X)/3)*(sum(Y)/3)\nprint(f\"X={{-1,0,1}}, Y=X^2 -> Cov(X,Y) = {cov} (yet Y is 100% determined by X!)\")",
            output: "Bayes P(D|+) = 0.166667 (16.67%)\nBinomial(5,0.4) P(X=3) = 0.2304 | Poisson(2) P(X>=2) = 0.5940\nVar(2X-3Y) = 109\nX={-1,0,1}, Y=X^2 -> Cov(X,Y) = 0.0 (yet Y is 100% determined by X!)"
          }
        ],
        prosCons: {
          advantages: [
            "Natural frequency framing defeats base-rate confusion in Bayes problems every time.",
            "Linearity of expectation solves hard expected-value questions without computing joint distributions.",
            "Moment comparisons (μ vs σ²) identify Binomial/Poisson/Exponential instantly."
          ],
          disadvantages: [
            "Assuming independence carelessly (or confusing with disjointness) breaks joint probability calculations.",
            "Pearson r misses strong non-linear dependencies like quadratic or sinusoidal relationships.",
            "Mean and SD are sensitive to heavy tails and outliers compared to median and IQR."
          ],
          useCases: [
            "Naive Bayes spam classification and ROC/precision-recall analysis in ML.",
            "M/M/1 queueing theory (Poisson arrivals + Exponential service times) for server sizing.",
            "Portfolio risk (variance-covariance matrices) and A/B hypothesis testing."
          ]
        },
        examPoints: [
          "**Mutual Exclusivity Trap**: If `P(A)=0.4, P(B)=0.5` and they are disjoint, `P(A∩B) = 0 ≠ 0.2` → **dependent!** If independent, `P(A∪B) = 0.4 + 0.5 − 0.2 = 0.7`.",
          "**Memoryless Distributions**: **Geometric** (discrete) and **Exponential** (continuous) only. Knowing an Exp wait lasted 5 min doesn't change the probability of waiting 3 more!",
          "**Normal 68-95-99.7 Rule**: Within `±1σ`: 68.27%; `±2σ`: 95.45%; `±3σ`: 99.73%. Notice `P(X > μ + 2σ) ≈ 2.28%` (one-tail!).",
          "**Skewness Mnemonic**: In **Right-skewed (+)**, the **M**ean is dragged rightmost → **`Mode < Median < Mean`** (alphabetical order backwards from right!).",
          "**Empirical Skew Formula**: `Mode ≈ 3·Median − 2·Mean` (memorize coefficient 3 on Median, −2 on Mean!).",
          "**Linearity + Transformation**: `E[aX+b] = aE[X]+b`, `Var(aX+b) = a²Var(X)`, `SD(aX+b) = |a|·SD(X)`, `Cov(aX+b, cY+d) = ac·Cov(X, Y)`."
        ],
        quickRevision: [
          {
            id: "dm-q-ps-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A disease affects 1% of a population. A test has 99% sensitivity P(+|D) and 5% false-positive rate P(+|D'). If a randomly chosen person tests positive, what is the probability they actually have the disease?",
            options: ["99.0%", "95.0%", "50.0%", "16.67%"],
            correctOptionIndex: 3,
            optionExplanations: [
              "99% is P(+|D), confusing the likelihood with the posterior P(D|+).",
              "95% is specificity P(−|D') = 1 − 0.05, not P(D|+).",
              "50% would only hold if FP rate equaled P(D)×sens / P(D') ≈ 1%.",
              "Correct! P(D|+) = (0.01×0.99) / (0.01×0.99 + 0.99×0.05) = 0.0099 / 0.0594 = 1/6 ≈ 16.67%."
            ],
            answer: "16.67%",
            explanation: "By Bayes' Theorem, out of 10,000 people there are 99 true positives and 495 false positives, giving 99/594 = 1/6 ≈ 16.67%."
          },
          {
            id: "dm-q-ps-2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Events A and B have P(A) = 0.4 and P(B) = 0.5. If A and B are mutually exclusive, which statement MUST be true?",
            options: [
              "A and B are independent, and P(A ∪ B) = 0.7",
              "A and B are dependent, and P(A ∪ B) = 0.9",
              "A and B are independent, and P(A ∪ B) = 0.9",
              "P(A | B) = 0.4"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "0.7 = 0.4 + 0.5 − 0.2 assumes independence, not mutual exclusivity.",
              "Correct! Mutually exclusive ⇒ P(A∩B)=0 ⇒ P(A∪B)=0.4+0.5=0.9. Since P(A)P(B)=0.2 ≠ 0, they are strictly DEPENDENT!",
              "Two events with non-zero probabilities cannot be both mutually exclusive and independent.",
              "P(A|B) = P(A∩B)/P(B) = 0/0.5 = 0, NOT 0.4."
            ],
            answer: "A and B are dependent, and P(A ∪ B) = 0.9",
            explanation: "Disjoint positive-probability events satisfy P(A∩B)=0 ≠ P(A)P(B), so they are dependent with P(A∪B)=P(A)+P(B)=0.9."
          },
          {
            id: "dm-q-ps-3",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Requests arrive at a microservice following a Poisson process with mean λ = 2 requests/second. What is the probability of receiving AT LEAST 2 requests in a 1-second window?",
            options: ["1 − e^{−2}", "1 − 2e^{−2}", "1 − 3e^{−2}", "2e^{−2}"],
            correctOptionIndex: 2,
            optionExplanations: [
              "1 − e^{−2} is P(X ≥ 1), forgetting to subtract P(X = 1).",
              "1 − 2e^{−2} uses P(X = 1) = e^{−2} instead of 2e^{−2}.",
              "Correct! P(X ≥ 2) = 1 − P(X=0) − P(X=1) = 1 − e^{−2}(2⁰/0! + 2¹/1!) = 1 − 3e^{−2} ≈ 0.5940.",
              "2e^{−2} is P(X = 2) = e^{−2}·2²/2!, not P(X ≥ 2)."
            ],
            answer: "1 − 3e^{−2}",
            explanation: "Subtract X=0 (e^{−2}) and X=1 (2e^{−2}) from 1 to obtain 1 − 3e^{−2}."
          },
          {
            id: "dm-q-ps-4",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Random variables X and Y satisfy Var(X) = 4, Var(Y) = 9, and Cov(X, Y) = −1. What is Var(2X − 3Y)?",
            options: ["85", "97", "109", "−11"],
            correctOptionIndex: 2,
            optionExplanations: [
              "85 = 16 + 81 − 12 uses +12·Cov instead of −12·Cov (drops the minus sign on −1!).",
              "97 = 16 + 81 ignores the covariance term altogether (wrongly assuming independence).",
              "Correct! Var(2X−3Y) = 4·Var(X) + 9·Var(Y) + 2(2)(−3)Cov(X,Y) = 16 + 81 − 12(−1) = 109.",
              "Variance can NEVER be negative! (−11 results from writing 4(4) − 9(9) etc.)."
            ],
            answer: "109",
            explanation: "Constants square outside variance and negative covariance boosts the variance of a difference: 16 + 81 + 12 = 109."
          },
          {
            id: "dm-q-ps-5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement correctly pairs skewness ordering and the Covariance-Independence relationship?",
            options: [
              "Right-skewed: Mean > Median > Mode ; Cov(X,Y) = 0 does NOT imply independence",
              "Right-skewed: Mean < Median < Mode ; Cov(X,Y) = 0 implies independence",
              "Left-skewed: Mean > Median > Mode ; Independence implies Cov(X,Y) = 0",
              "Right-skewed: Mean > Median > Mode ; Cov(X,Y) = 0 implies independence"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! A long right tail pulls Mean above Median above Mode; and Cov=0 only implies no LINEAR correlation (e.g., Y=X² on symmetric X has Cov=0 yet is dependent!).",
              "Reverses right-skew ordering and falsely asserts the converse Cov=0 ⇒ independent.",
              "Reverses left-skew ordering (left-skew has Mean < Median < Mode).",
              "Falsely asserts Cov(X,Y) = 0 implies independence."
            ],
            answer: "Right-skewed: Mean > Median > Mode ; Cov(X,Y) = 0 does NOT imply independence",
            explanation: "Extreme high values pull the mean rightwards in positive skew, and zero covariance fails to detect nonlinear dependence."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 9. LINEAR ALGEBRA: MATRICES, RANK, DETERMINANTS, Ax=b & EIGENVALUES
      // ------------------------------------------------------------------------
      {
        id: "dm-linalg-matrices-eigen",
        title: "Linear Algebra: Matrices, Rank, Determinants, Ax=b & Eigenvalues",
        difficulty: "Intermediate",
        estimatedReadMins: 18,
        subtopic: "Linear Algebra",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Eigen trace/det, rank/nullity, Ax=b consistency, Cayley-Hamilton, diagonalizability" },
          { exam: "TRE", priority: "High", note: "Matrix algebra, determinants, inverses, rank, and 2×2/3×3 eigenvalues" },
          { exam: "SEBI", priority: "Moderate", note: "Foundation for PCA, linear regression, covariance matrices & ML internals" },
          { exam: "RBI", priority: "Moderate", note: "Supports econometric linear models and quantitative optimization" }
        ],
        syllabusTags: ["Linear Algebra", "Rank", "Determinants", "Eigenvalues", "Eigenvectors", "Cayley-Hamilton", "Diagonalizability"],
        definition:
          "**Linear algebra** analyzes vector spaces and linear maps represented by matrices `A`. **Rank `r`** counts linearly independent rows/columns; the **determinant** measures signed volume scaling (and invertibility: `det(A) ≠ 0`). For `A v = λ v`, `λ` is an **eigenvalue** and `v ≠ 0` its **eigenvector**; **Cayley-Hamilton** guarantees every square matrix satisfies its own characteristic equation `p(A) = 0`.",
        whyItExists:
          "Machine learning (PCA, SVD, linear regression `(X^T X)^{-1} X^T y`), PageRank (dominant eigenvector), computer graphics, and systems of equations all reduce to matrices. In GATE/TRE exams, Linear Algebra is the **highest-ROI Engineering Math topic** because trace/det shortcuts and Rouché–Capelli rank checks solve 90% of questions in under 30 seconds without computing messy inverses!",
        howItWorks:
          "1. **Special Matrices & Identities**:\n   - `(AB)^T = B^T A^T`; `(AB)^{-1} = B^{-1} A^{-1}`.\n   - **Symmetric (`A^T = A`)**: Real eigenvalues; eigenvectors for distinct `λ` are orthogonal.\n   - **Skew-Symmetric (`A^T = −A`)**: Main diagonal is ALL **0s**; eigenvalues are **`0` or purely imaginary**; odd-order determinant is always **0**!\n   - **Orthogonal (`A^T A = I`)**: `det(A) = ±1`, `|λ| = 1`, preserves lengths/angles.\n   - **Idempotent (`A² = A`)**: `λ ∈ {0, 1}`; **`rank(A) = trace(A)`**!\n   - **Involutory (`A² = I`)**: `λ ∈ {+1, −1}`; **Nilpotent (`A^k = 0`)**: all `λ = 0`, `trace = 0`, `det = 0`!\n\n2. **Determinant Power Rules (`n × n` matrix `A`)**:\n   - Row swap → `×(−1)`; scale row by `k` → `×k`; add multiple of one row to another → **unchanged**!\n   - `det(AB) = det(A)·det(B)`; `det(A^T) = det(A)`; **`det(kA) = k^n · det(A)`** (NOT `k·det(A)`!).\n   - `det(A^{-1}) = 1 / det(A)`; **`det(adj A) = (det A)^{n−1}`**; **`det(k · adj A) = k^n · (det A)^{n−1}`**!\n\n3. **Rank & Rank-Nullity Theorem (`m × n` matrix `A`)**:\n   - `rank(A)` = number of non-zero rows (pivots) in Row Echelon Form (REF) = dim(Row Space) = dim(Col Space).\n   - `rank(A) = rank(A^T) = rank(A^T A) = rank(AA^T)` (for real `A`).\n   - `rank(AB) ≤ min(rank(A), rank(B))`; `rank(A) ≤ min(m, n)`.\n   - **Rank-Nullity Theorem**: **`rank(A) + nullity(A) = n`** (number of **columns**!).\n   - `A` (`n × n`) invertible ⇔ `rank(A) = n` ⇔ `det(A) ≠ 0` ⇔ `λ = 0` is NOT an eigenvalue ⇔ columns are linearly independent!\n\n4. **System Consistency `Ax = b` (Rouché–Capelli Theorem, `n` unknowns)**:\n   - Compare `r = rank(A)` and `r_aug = rank([A | b])`:\n     - **`r < r_aug`**: **Inconsistent** (no solution).\n     - **`r = r_aug = n`**: **Unique solution**.\n     - **`r = r_aug < n`**: **Infinitely many solutions** with **`n − r` free parameters**!\n   - **Homogeneous `Ax = 0`**: ALWAYS consistent (trivial `x = 0` works). Has **non-trivial solutions** iff **`r < n`** (for square `n×n`: iff **`det(A) = 0`**!).\n\n5. **Eigenvalues, Cayley-Hamilton & Diagonalizability**:\n   - Characteristic equation: `det(A − λI) = 0`. For `2×2`: **`λ² − tr(A)·λ + det(A) = 0`**!\n   - **Two Golden Shortcuts**: **`∑ λ_i = trace(A)`** and **`∏ λ_i = det(A)`** (with algebraic multiplicity!).\n   - **Transformation Table** (if `λ` is eigenvalue of `A`, with same eigenvector `v`):\n     - `kA → kλ` | `A + cI → λ + c` | `A^m → λ^m` | `A^{-1} → 1/λ` | `adj(A) → det(A)/λ` | `A^T → same λ`!\n   - **Cayley-Hamilton**: Every `n×n` matrix satisfies `p(A) = 0`. For `2×2`: `A² − tr(A)·A + det(A)·I = 0` ⇒ **`A^{-1} = (tr(A)·I − A) / det(A)`**!\n   - **AM vs GM & Diagonalizability**:\n     - `AM(λ)` = multiplicity of `λ` in `det(A − λI) = 0`.\n     - `GM(λ) = nullity(A − λI) = n − rank(A − λI)` (always `1 ≤ GM ≤ AM`).\n     - **`A` is diagonalizable (`A = PDP^{-1}`) IFF `AM(λ) = GM(λ)` for EVERY eigenvalue** (equivalently `∑ GM = n`, i.e., `n` linearly independent eigenvectors!).\n     - *Sufficient (not necessary!)*: `n` **distinct** eigenvalues ⇒ always diagonalizable. Every **real symmetric** matrix is ALWAYS orthogonally diagonalizable!",
        keyDetails: [
          "**`det(kA)` Trap**: Scaling an `n×n` matrix by `k` multiplies **every row** by `k`, so `det(kA) = k^n det(A)`, NOT `k·det(A)`!",
          "**Rank-Nullity Uses `n` (Columns!)**: For a `3 × 5` matrix of rank 2, `nullity = 5 − 2 = 3` (NOT `3 − 2 = 1`!).",
          "**Row-Sum Eigenvalue Shortcut**: If EVERY row of `A` sums to `s`, then **`s` is automatically an eigenvalue** with eigenvector `[1, 1, ..., 1]^T`!",
          "**Rank-1 Outer Product `u v^T`**: Has eigenvalues `v^T u` (once) and `0` (`n−1` times) — trace immediately equals the non-zero eigenvalue!",
          "**Distinct Eigenvalues Trap**: Distinct eigenvalues ⇒ diagonalizable, **converse is FALSE!** Identity matrix `I` has repeated `λ = 1` (`AM = GM = n`) and IS diagonalizable; Jordan block `[[2,1],[0,2]]` has `AM = 2, GM = 1` and is NOT!",
          "**Invertible vs Diagonalizable**: Completely independent! `[[2,1],[0,2]]` is **invertible (`det=4`)** yet **NOT diagonalizable**; `[[1,0],[0,0]]` is **singular (`det=0`)** yet **IS diagonalizable**!"
        ],
        workedExample: {
          title: "Eigenvalue Trace-Det Shortcut, Cayley-Hamilton & Ax=b Consistency",
          scenario:
            "Part A (`2×2` Eigenvalues + Cayley-Hamilton Inverse): Given `A = [[4, 1], [2, 3]]`:\n1. `tr(A) = 4 + 3 = 7`, `det(A) = 12 − 2 = 10`.\n2. Char eq: `λ² − 7λ + 10 = (λ − 5)(λ − 2) = 0 ⇒ λ = 5, 2`! (Check row sums: both rows sum to `5` → instant confirmation of `λ = 5`!)\n3. Cayley-Hamilton: `A² − 7A + 10I = 0 ⇒ A^{-1} = (7I − A) / 10 = [[3, −1], [−2, 4]] / 10 = [[0.3, −0.1], [−0.2, 0.4]]`.\n\nPart B (`Ax = b` Parameter `k`): Check consistency of:\n  `x + y + z = 3`\n  `2x + 3y + z = 6`\n  `3x + 4y + 2z = k`\n- Notice `Row3 = Row1 + Row2` on the LHS (`[1,1,1] + [2,3,1] = [3,4,2]`), so `R3 ← R3 − R1 − R2` turns Row 3 of `[A|b]` into `[0, 0, 0 | k − 9]`.\n- Therefore `rank(A) = 2`. If **`k ≠ 9`**, `rank([A|b]) = 3 > 2` (**Inconsistent**); if **`k = 9`**, `rank([A|b]) = 2 < 3` (**Infinitely many solutions**, `3 − 2 = 1` free parameter)!",
          expectedOutcome:
            "Eigenvalues of A are 5 and 2; Cayley-Hamilton yields A⁻¹ = [[0.3, −0.1], [−0.2, 0.4]]; the 3×3 system has infinite solutions iff k = 9 and no solution for k ≠ 9."
        },
        visual: {
          title: "Rouché–Capelli Consistency Decision Tree for Ax = b",
          caption: "m equations, n unknowns, coefficient matrix A (m×n), augmented matrix [A | b].",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "start", title: "Compute Ranks", subtitle: "Row Echelon Form", items: ["r = rank(A)", "r_aug = rank([A|b])", "n = # unknowns (cols)"], tone: "neutral" },
              { id: "inc", title: "r < r_aug", subtitle: "Contradiction row [0..0|c]", items: ["NO solution", "Inconsistent system", "(Never happens for b=0)"], tone: "error" },
              { id: "uniq", title: "r = r_aug = n", subtitle: "Full column rank", items: ["UNIQUE solution", "For square: det(A) ≠ 0", "For b=0: only x = 0"], tone: "success" },
              { id: "inf", title: "r = r_aug < n", subtitle: "Free variables exist!", items: ["INFINITE solutions", "Free params = n − r", "For b=0: non-trivial!"], tone: "accent" }
            ],
            links: [
              { from: "start", to: "inc", label: "r ≠ r_aug" },
              { from: "start", to: "uniq", label: "r = n" },
              { from: "start", to: "inf", label: "r < n" }
            ]
          },
          components: [
            { label: "Augmented Matrix [A|b]", desc: "A pivot landing inside the last column b signals 0 = c (c ≠ 0) ⇒ Inconsistent." },
            { label: "Free Variables (n − r)", desc: "Equals nullity(A) by the Rank-Nullity Theorem; each free variable spans 1 dimension of the solution space." }
          ],
          walkthroughSteps: [
            "Reduce [A | b] to Row Echelon Form using elementary row operations.",
            "Compare pivot counts in A (r) vs all of [A | b] (r_aug).",
            "Branch immediately: r < r_aug (none), r = r_aug = n (unique), r = r_aug < n (infinite)."
          ]
        },
        extraVisuals: [
          {
            title: "Eigenvalue Spectrum Cheat Dashboard by Matrix Type",
            caption: "Spot eigenvalues instantaneously without expanding det(A − λI).",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["Symmetric", "Skew-Symmetric", "Orthogonal", "Idempotent (A²=A)", "Nilpotent (A^k=0)", "Triangular"],
              colHeaders: ["Definition", "Eigenvalues λ", "Det / Special Rule"],
              cells: [
                [{ value: "A^T = A" }, { value: "All Real", highlight: "success" }, { value: "Orthog. diagonalizable" }],
                [{ value: "A^T = −A" }, { value: "0 or pure imag.", highlight: "warn" }, { value: "Odd n ⇒ det = 0" }],
                [{ value: "A^T A = I" }, { value: "|λ| = 1", highlight: "accent" }, { value: "det = ±1" }],
                [{ value: "A² = A" }, { value: "{0, 1} only", highlight: "success" }, { value: "rank(A) = trace(A)" }],
                [{ value: "A^k = 0" }, { value: "All 0", highlight: "warn" }, { value: "tr=0, det=0, diag only if A=0" }],
                [{ value: "Upper / Lower" }, { value: "Diagonal entries", highlight: "accent" }, { value: "det = ∏ a_ii" }]
              ],
              footnote: "Remember: For any n×n matrix, ∑λ_i = trace(A) and ∏λ_i = det(A) (counting algebraic multiplicity)."
            },
            components: [
              { label: "Idempotent Magic", desc: "A² = A forces λ² = λ ⇒ λ ∈ {0, 1}, and diagonalizability guarantees rank = # of 1s = trace(A)." },
              { label: "Triangular Freebie", desc: "Never expand det(A − λI) for upper/lower triangular matrices — read λ straight off the diagonal!" }
            ],
            walkthroughSteps: [
              "Check if A is triangular, symmetric, orthogonal, skew-symmetric, idempotent, or nilpotent.",
              "Apply row-sum or trace+det matching against MCQ options before solving a cubic polynomial.",
              "To test diagonalizability, check GM = n − rank(A − λI) for every repeated eigenvalue only."
            ]
          }
        ],
        comparisonTable: {
          title: "Eigenvalue Transformations & Determinant Identities",
          headers: ["Matrix Expression", "Eigenvalues (from λ)", "Determinant (from det(A))"],
          rows: [
            ["k · A", "k · λ", "k^n · det(A)"],
            ["A + c · I", "λ + c", "∏ (λ_i + c)"],
            ["A^m  (m ≥ 1)", "λ^m", "(det A)^m"],
            ["A⁻¹  (det ≠ 0)", "1 / λ", "1 / det(A)"],
            ["adj(A)", "det(A) / λ", "(det A)^{n−1}"],
            ["k · adj(A)", "k · det(A) / λ", "k^n · (det A)^{n−1}"],
            ["A^T", "λ  (unchanged!)", "det(A)  (unchanged!)"]
          ]
        },
        examples: [
          {
            title: "Verify Cayley-Hamilton, Eigenvalues & Determinants in Python",
            description: "Pure-Python matrix check confirming A²−7A+10I=0, inverse via Cayley-Hamilton, 3×3 row-sum eigenvalues [5,2,2], and det(2·adj(B)).",
            language: "python",
            code: "def matmul(X, Y):\n    return [[sum(X[i][k]*Y[k][j] for k in range(len(Y))) for j in range(len(Y[0]))] for i in range(len(X))]\n\n# 1. A = [[4,1],[2,3]]: tr=7, det=10 -> eig={5,2}\nA = [[4, 1], [2, 3]]\nA2 = matmul(A, A)\nch = [[A2[i][j] - 7*A[i][j] + (10 if i == j else 0) for j in range(2)] for i in range(2)]\nA_inv = [[((7 if i == j else 0) - A[i][j]) / 10 for j in range(2)] for i in range(2)]\nprint(\"A^2 - 7A + 10I =\", ch)\nprint(\"A^-1 via CH    =\", A_inv)\nprint(\"A * A^-1       =\", [[round(v, 2) + 0.0 for v in row] for row in matmul(A, A_inv)])\n\n# 2. 3x3 det(2 * adj(B)) with det(B)=3\nn, k, det_B = 3, 2, 3\nprint(\"det(2*adj(B))  =\", (k**n) * (det_B**(n - 1)))",
            output: "A^2 - 7A + 10I = [[0, 0], [0, 0]]\nA^-1 via CH    = [[0.3, -0.1], [-0.2, 0.4]]\nA * A^-1       = [[1.0, 0.0], [0.0, 1.0]]\ndet(2*adj(B))  = 72"
          }
        ],
        prosCons: {
          advantages: [
            "Trace and determinant eliminate 3×3 cubic characteristic polynomials in most GATE MCQs.",
            "Rouché–Capelli handles rectangular, square, homogeneous, and parametric systems uniformly.",
            "Cayley-Hamilton computes high matrix powers A^k and inverses cleanly by polynomial division."
          ],
          disadvantages: [
            "Forgetting k^n in det(kA) or confusing rows m vs columns n in Rank-Nullity causes instant errors.",
            "Repeated eigenvalues require checking rank(A − λI) carefully to rule out defective matrices.",
            "Floating-point Gaussian elimination can amplify ill-conditioned pivots without partial pivoting."
          ],
          useCases: [
            "Principal Component Analysis (eigenvectors of covariance matrix X^T X).",
            "Google PageRank (dominant eigenvector of column-stochastic transition matrix).",
            "Least-squares regression, Kalman filters, and 3D computer graphics transforms."
          ]
        },
        examPoints: [
          "**`det(k · adj(B))`**: For `n×n` matrix `B`, formula is **`k^n · (det B)^{n−1}`**. Example (`n=3, k=2, det(B)=3`): `8 × 9 = 72`!",
          "**All-Equal Row Sum**: For `[[3,1,1],[1,3,1],[1,1,3]]`, row sum is `5` (`λ₁ = 5`); subtracting `2I` gives rank-1 matrix of all `1`s ⇒ `λ₂ = λ₃ = 2`! Check: `5+2+2=9=tr`, `5·2·2=20=det`!",
          "**Skew-Symmetric Odd Order**: For any `3×3` or `5×5` real skew-symmetric matrix, **`det(A) = 0`** because `det(A) = det(A^T) = det(−A) = (−1)^n det(A) = −det(A)`!",
          "**Eigenvalue Multiplicity Trap**: Non-zero nilpotent matrix (like `[[0,1],[0,0]]`) is **NEVER diagonalizable** (if it were `PDP^{-1}` with `D=0`, then `A=0`!).",
          "**`rank(A + B) ≤ rank(A) + rank(B)`**: Subadditivity of rank; meanwhile **`rank(AB) ≤ min(rank(A), rank(B))`**.",
          "**Similar Matrices** (`B = P^{-1} A P`) share the **exact same**: eigenvalues, characteristic polynomial, trace, determinant, and rank (NOT necessarily eigenvectors!)."
        ],
        quickRevision: [
          {
            id: "dm-q-la-1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let B be a 3 × 3 real matrix with det(B) = 3. What is the value of det(2 · adj(B))?",
            options: ["18", "36", "54", "72"],
            correctOptionIndex: 3,
            optionExplanations: [
              "18 = 2 × 9 forgets to raise scalar 2 to power n = 3 (det(2M) = 2³·det(M)).",
              "36 = 4 × 9 uses 2² instead of 2³.",
              "54 = 2 × 27 uses det(adj B) = (det B)^n = 27 instead of (det B)^{n−1} = 9.",
              "Correct! det(k · adj(B)) = k^n · (det B)^{n−1} = 2³ · 3² = 8 × 9 = 72."
            ],
            answer: "72",
            explanation: "For an n×n matrix with n=3, det(adj(B)) = 3^(3−1) = 9, and pulling out scalar 2 gives 2³ × 9 = 72."
          },
          {
            id: "dm-q-la-2",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For which value of k does the linear system { x + y + z = 3 ; 2x + 3y + z = 6 ; 3x + 4y + 2z = k } have a solution?",
            options: [
              "Unique solution for k = 9",
              "Infinitely many solutions for k = 9, and no solution for k ≠ 9",
              "Unique solution for all k ≠ 9",
              "No solution for any value of k"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Since Row3 = Row1 + Row2, rank(A) = 2 < 3 = n, so a UNIQUE solution is impossible for any k!",
              "Correct! Row3 − (Row1 + Row2) gives [0, 0, 0 | k − 9]. When k = 9, rank(A) = rank([A|b]) = 2 < 3 ⇒ infinite solutions (1 free variable). When k ≠ 9, rank([A|b]) = 3 > 2 ⇒ inconsistent!",
              "If k ≠ 9, the last row becomes 0 = (k − 9) ≠ 0, which is inconsistent.",
              "When k = 9, (x, y, z) = (3, 0, 0) is an explicit solution!"
            ],
            answer: "Infinitely many solutions for k = 9, and no solution for k ≠ 9",
            explanation: "Linear dependence of the LHS rows forces rank(A)=2, so consistency requires the same dependency on RHS: k = 3+6 = 9."
          },
          {
            id: "dm-q-la-3",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What are the eigenvalues of the 3 × 3 matrix A = [[3, 1, 1], [1, 3, 1], [1, 1, 3]]?",
            options: ["5, 2, 2", "5, 3, 1", "4, 3, 2", "6, 2, 1"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Trace = 9 (5+2+2=9), det = 20 (5×2×2=20), every row sums to 5 (λ=5), and A − 2I is rank-1 (all 1s) ⇒ λ = 2 with multiplicity 2!",
              "Product = 5×3×1 = 15 ≠ det(A) = 20.",
              "Product = 4×3×2 = 24 ≠ det(A) = 20, and row sum 5 is missing.",
              "Product = 6×2×1 = 12 ≠ det(A) = 20."
            ],
            answer: "5, 2, 2",
            explanation: "Write A = 2I + J (where J is all-1s with eigenvalues 3, 0, 0); shifting by +2I gives 5, 2, 2."
          },
          {
            id: "dm-q-la-4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the 2 × 2 upper-triangular matrix M = [[2, 1], [0, 2]]. Which statement is TRUE?",
            options: [
              "M is singular and NOT diagonalizable",
              "M is invertible and diagonalizable",
              "M is invertible and NOT diagonalizable",
              "M has eigenvalues 2 and 0"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "det(M) = 4 ≠ 0, so M IS invertible (non-singular).",
              "M has λ=2 with AM=2, but M − 2I = [[0,1],[0,0]] has rank 1 ⇒ GM = 2−1 = 1 < AM=2 → NOT diagonalizable!",
              "Correct! det(M)=4 ≠ 0 (invertible), yet GM(2) = nullity(M − 2I) = 1 < AM(2) = 2, so M lacks 2 linearly independent eigenvectors (defective Jordan block!).",
              "Triangular matrix eigenvalues sit on the main diagonal: 2 and 2."
            ],
            answer: "M is invertible and NOT diagonalizable",
            explanation: "Invertibility depends on λ ≠ 0 (here det = 4 ≠ 0), whereas diagonalizability depends on AM = GM (here 2 ≠ 1)."
          },
          {
            id: "dm-q-la-5",
            type: "Technical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pairing of matrix type and guaranteed eigenvalue property is COMPLETELY CORRECT?",
            options: [
              "Idempotent (A² = A): λ ∈ {0, 1} ; Orthogonal (A^T A = I): |λ| = 1",
              "Idempotent (A² = A): λ ∈ {−1, 1} ; Skew-symmetric: all λ are real",
              "Nilpotent (A^k = 0): λ ∈ {0, 1} ; Symmetric: all λ are positive",
              "Skew-symmetric (3×3): det(A) ≠ 0 ; Orthogonal: det(A) = +1 always"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! A²v = λ²v = λv ⇒ λ(λ−1)=0 ⇒ λ∈{0,1}. For orthogonal A, ‖Av‖ = ‖v‖ ⇒ |λ|‖v‖ = ‖v‖ ⇒ |λ|=1.",
              "λ∈{−1,1} is for INVOLUTORY matrices (A² = I), and skew-symmetric matrices have 0 or purely imaginary eigenvalues.",
              "Nilpotent matrices have ALL eigenvalues equal to 0; real symmetric matrices have real eigenvalues (can be 0 or negative!).",
              "Odd-order skew-symmetric matrices ALWAYS have det = 0, and orthogonal matrices can have det = −1 (reflections!)."
            ],
            answer: "Idempotent (A² = A): λ ∈ {0, 1} ; Orthogonal (A^T A = I): |λ| = 1",
            explanation: "A²=A forces λ²=λ (0 or 1), and norm-preserving orthogonal maps force |λ|=1 (det = ±1)."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 10. CALCULUS & NUMERICAL METHODS
      // ------------------------------------------------------------------------
      {
        id: "dm-calculus-numerical",
        title: "Calculus (Limits, MVT, Extrema, Integrals) & Numerical Methods",
        difficulty: "Intermediate",
        estimatedReadMins: 18,
        subtopic: "Calculus & Numerical Methods",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Limits (1^∞, Taylor), MVT/Rolle, maxima/minima, Newton-Raphson, Simpson's 1/3" },
          { exam: "TRE", priority: "High", note: "Derivatives, definite integrals, extrema, bisection & trapezoidal formulas" },
          { exam: "SEBI", priority: "Moderate", note: "Supports gradient descent / optimization and continuous analytics intuition" },
          { exam: "RBI", priority: "Moderate", note: "Supports marginal analysis, continuous compounding & numerical approximation" }
        ],
        syllabusTags: ["Calculus", "L'Hopital", "MVT", "Maxima Minima", "Definite Integrals", "Bisection", "Newton-Raphson", "Simpson 1/3"],
        definition:
          "**Calculus** studies continuous change via limits, derivatives (rates, extrema, Mean Value Theorems), and definite integrals (accumulated area). **Numerical Methods** approximate roots of `f(x) = 0` (**Bisection**, **Newton-Raphson**) and definite integrals (**Trapezoidal**, **Simpson's 1/3 Rule**) iteratively when closed-form solutions are intractable.",
        whyItExists:
          "Gradient descent (ML), bond duration/yield root-finding (Newton-Raphson), and scientific quadrature all depend on calculus and numerical methods. Competitive exams heavily favor **shortcut formulas**—Taylor expansion beats double L'Hôpital, King's property collapses ugly integrals, and Simpson's 1/3 exactness on cubics catches students every single year.",
        howItWorks:
          "1. **Limits, Indeterminate Forms & Taylor Shortcuts**:\n   - 7 indeterminate forms: `0/0, ∞/∞, 0·∞, ∞−∞, 0⁰, 1^∞, ∞⁰`.\n   - **L'Hôpital's Rule**: Applies **ONLY** to `0/0` or `∞/∞`: `lim f(x)/g(x) = lim f'(x)/g'(x)`.\n   - **`1^∞` Exponential Shortcut**: If `f(x) → 1` and `g(x) → ∞`, then **`lim f(x)^{g(x)} = exp(lim g(x) · (f(x) − 1))`**! (Thus `(1 + a/x)^{bx} → e^{ab}`!)\n   - **Maclaurin Series (fastest exam tool as `x → 0`)**:\n     - `e^x = 1 + x + x²/2! + x³/3! + ...`\n     - `sin x = x − x³/6 + ...`,  `cos x = 1 − x²/2 + x⁴/24 − ...`,  `tan x = x + x³/3 + ...`\n     - `ln(1 + x) = x − x²/2 + x³/3 − ...`\n\n2. **Continuity, Differentiability & Mean Value Theorems (MVT)**:\n   - Continuous at `a` ⇔ `LHL = RHL = f(a)`. **Differentiable ⇒ Continuous** (converse FALSE: `|x|` at `0` has a sharp corner!).\n   - **Rolle's Theorem**: Continuous on `[a,b]`, diff on `(a,b)`, **`f(a) = f(b)`** ⇒ `∃c ∈ (a,b)` with **`f'(c) = 0`**.\n   - **Lagrange's MVT**: Continuous on `[a,b]`, diff on `(a,b)` ⇒ `∃c ∈ (a,b)` with **`f'(c) = [f(b) − f(a)] / (b − a)`**.\n   - **Cauchy's MVT**: `[f(b)−f(a)] / [g(b)−g(a)] = f'(c)/g'(c)` (underlies L'Hôpital!).\n\n3. **Maxima, Minima & Inflection Points**:\n   - Critical points: `f'(x) = 0` or `f'(x)` undefined.\n   - Second derivative test: `f''(c) > 0` → **local min**; `f''(c) < 0` → **local max**; **`f''(c) = 0` → INCONCLUSIVE**! (Check sign change of `f'` or first non-zero higher derivative: `x³` has saddle/inflection at 0, `x⁴` has local min at 0!).\n   - **Global extrema on closed `[a, b]`**: Evaluate `f` at ALL critical points **PLUS endpoints `a` and `b`**!\n\n4. **Definite Integrals & Symmetry Shortcuts**:\n   - **Even / Odd on `[−a, a]`**: Odd `f(−x)=−f(x)` ⇒ **`0`**; Even `f(−x)=f(x)` ⇒ `2 ∫₀^a f(x) dx`.\n   - **King's Property**: `∫_a^b f(x) dx = ∫_a^b f(a + b − x) dx` (add original + flipped integral to cancel denominators!).\n   - **Leibniz Rule**: `d/dx ∫_{u(x)}^{v(x)} f(t) dt = f(v(x))·v'(x) − f(u(x))·u'(x)`.\n\n5. **Numerical Root-Finding (`f(x) = 0`)**:\n   - **Bisection Method** (bracket `[a, b]` with `f(a)·f(b) < 0`): Halves interval each step `m = (a+b)/2`. **Guaranteed convergence**, **linear order `p = 1`**, min iterations for error `≤ ε`: **`n ≥ ⌈log₂((b − a) / ε)⌉`**.\n   - **Newton-Raphson (NR)**: **`x_{n+1} = x_n − f(x_n) / f'(x_n)`**. **Quadratic convergence (`p = 2`)** — roughly **doubles** accurate decimal digits per step! *(Fails if `f'(x_n) = 0`, oscillates/diverges on poor `x₀`; drops to **linear `p = 1`** at a multiple root!)*\n   - **Regula-Falsi**: Bracketed, linear convergence. **Secant Method**: No derivative needed, superlinear **`p ≈ 1.618`** (golden ratio!).\n\n6. **Numerical Integration (Quadrature, `h = (b − a) / n`, `y_i = f(a + i·h)`)**:\n   - **Trapezoidal Rule** (any `n ≥ 1`, linear fit): **`I ≈ (h/2) · [y₀ + 2(y₁ + y₂ + ... + y_{n−1}) + y_n]`**. Error **`O(h²)`**, exact for polynomials of degree **`≤ 1`**.\n   - **Simpson's 1/3 Rule** (**`n` MUST be EVEN!**, parabolic fit): **`I ≈ (h/3) · [y₀ + 4(y₁ + y₃ + ... + y_{n−1}) + 2(y₂ + y₄ + ... + y_{n−2}) + y_n]`**. Error **`O(h⁴)`**, **exact for polynomials up to degree `3` (CUBICS!)**!\n   - **Simpson's 3/8 Rule** (`n` multiple of `3`): **`I ≈ (3h/8) · [y₀ + 3(y₁+y₂+y₄+y₅+...) + 2(y₃+y₆+...) + y_n]`**. Error `O(h⁴)`, exact up to degree `3`.",
        keyDetails: [
          "**Simpson's 1/3 Cubic Miracle (Top GATE Trap!)**: Although derived by fitting **degree-2** parabolas, Simpson's 1/3 cancels the `x³` error term by symmetry — so it is **EXACT for degree ≤ 3 (cubic)** polynomials with ZERO error!",
          "**`n` Parity Check**: Simpson's 1/3 requires **`n` EVEN** (i.e., **odd** number of data points `y₀..y_n`!). Simpson's 3/8 requires `n` divisible by `3`.",
          "**NR Multiple-Root Trap**: Standard Newton-Raphson has quadratic order `p = 2` ONLY for **simple roots** (`f'(r) ≠ 0`). At a double root like `(x−1)² = 0`, convergence degrades to **linear `p = 1`**!",
          "**`f''(c) = 0` ≠ Inflection**: `f(x) = x⁴` has `f''(0) = 0` yet has a **strict global minimum** at `x = 0`!",
          "**Endpoint Check**: On a closed interval `[−2, 3]`, global max/min often sit at the **endpoints**, not where `f'(x) = 0`.",
          "**L'Hôpital Trap**: Never apply L'Hôpital when the fraction is NOT `0/0` or `∞/∞` (e.g., `lim_{x→0} (x+1)/(x+2)` gives `1/2`, differentiating gives `1/1 = 1` — WRONG!)."
        ],
        workedExample: {
          title: "Newton-Raphson √2 Trace + Simpson's 1/3 Cubic Exactness",
          scenario:
            "Part A (Newton-Raphson for `f(x) = x² − 2 = 0`, `x₀ = 1.5`):\n- Formula: `x_{n+1} = x_n − (x_n² − 2)/(2x_n) = 0.5 · (x_n + 2/x_n)` (Babylonian method!).\n- `x₁ = 0.5(1.5 + 4/3) = 1.416667` (error `2.45 × 10⁻³`, 2 correct decimals).\n- `x₂ = 0.5(1.416667 + 2/1.416667) = 1.414216` (error `2.12 × 10⁻⁶`, **5 correct decimals**!).\n- `x₃ = 1.41421356` (error `1.59 × 10⁻¹²`, **11 correct decimals** — quadratic doubling!).\n\nPart B (Trapezoidal vs Simpson's 1/3 on `∫₀⁴ x³ dx`, exact = `[x⁴/4]₀⁴ = 64`):\n- Pick `n = 4` (`h = 1`): `y = [0, 1, 8, 27, 64]`.\n- **Trapezoidal**: `(1/2)[0 + 2(1 + 8 + 27) + 64] = 0.5 × 136 = 68.0` (error = `+4.0`!).\n- **Simpson's 1/3**: `(1/3)[0 + 4(1 + 27) + 2(8) + 64] = (1/3)[0 + 112 + 16 + 64] = 192 / 3 = 64.0` (**EXACT!**).",
          expectedOutcome:
            "Newton-Raphson doubles precision each step (err 10⁻³ → 10⁻⁶ → 10⁻¹²). Simpson's 1/3 evaluates the cubic integral ∫₀⁴ x³ dx to 64.0 exactly, while Trapezoidal gives 68.0."
        },
        visual: {
          title: "Newton-Raphson Quadratic Convergence Trace: f(x) = x² − 2 = 0",
          caption: "Correct digits roughly DOUBLE at every iteration (err_{n+1} ≈ C · err_n²).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Iter 0: Initial Guess x₀ = 1.500000",
                statusNote: "f(1.5) = +0.25, f'(1.5) = 3.0 → err ≈ 8.58 × 10⁻²",
                cells: [
                  { label: "x₀ = 1.5", highlight: "warn" },
                  { label: "f = 0.25", highlight: "dim" },
                  { label: "1 digit right", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Iter 1: x₁ = 1.5 − 0.25/3.0 = 1.416667",
                statusNote: "err = 2.45 × 10⁻³ (step shrank ~35×!)",
                cells: [
                  { label: "x₁ = 1.416667", highlight: "accent" },
                  { label: "err ~ 10⁻³", highlight: "warn" },
                  { label: "2 digits right", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Iter 2: x₂ = 1.414216",
                statusNote: "err = 2.12 × 10⁻⁶ (squared!)",
                cells: [
                  { label: "x₂ = 1.414216", highlight: "success" },
                  { label: "err ~ 10⁻⁶", highlight: "accent" },
                  { label: "5 digits right", highlight: "success" }
                ]
              },
              {
                stepTitle: "Iter 3: x₃ = 1.41421356",
                statusNote: "err = 1.59 × 10⁻¹² (machine precision next step!)",
                cells: [
                  { label: "x₃ = 1.41421356", highlight: "success" },
                  { label: "err ~ 10⁻¹²", highlight: "success" },
                  { label: "11 digits right!", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Tangent Intercept", desc: "Each step follows the tangent line at (x_n, f(x_n)) down to the x-axis." },
            { label: "Squared Error Decay", desc: "Going from 10⁻³ to 10⁻⁶ to 10⁻¹² illustrates classic p = 2 quadratic convergence (vs Bisection needing ~40 steps for 10⁻¹²!)." }
          ],
          walkthroughSteps: [
            "Start with x₀ = 1.5 near the positive root √2 ≈ 1.41421356.",
            "Compute x_{n+1} = x_n − f(x_n)/f'(x_n) at each iteration.",
            "Verify convergence halts once |x_{n+1} − x_n| < ε."
          ]
        },
        extraVisuals: [
          {
            title: "Quadrature Rules Comparison: Weights, Parity & Exact Polynomial Degree",
            caption: "h = (b − a) / n with n equal subintervals and n + 1 sample points y₀..y_n.",
            spec: {
              kind: "table-transform",
              beforeTitle: "Sample Integral: ∫₀⁴ x³ dx (Exact = 64, n = 4, h = 1)",
              beforeHeaders: ["i", "0", "1", "2", "3", "4"],
              beforeRows: [["x_i / y_i = x_i³", "0 / 0", "1 / 1", "2 / 8", "3 / 27", "4 / 64"]],
              afterTitle: "Rule Formulas & Results",
              afterTables: [
                {
                  name: "Quadrature Comparison",
                  headers: ["Rule", "Subintervals n", "Weight Pattern", "Exact Degree", "Error", "Result on ∫₀⁴ x³"],
                  rows: [
                    ["Trapezoidal", "Any n ≥ 1", "h/2 · [1, 2, 2, 2, 1]", "Degree ≤ 1", "O(h²)", "68.0 (err +4)"],
                    ["Simpson's 1/3", "n EVEN (2,4,6..)", "h/3 · [1, 4, 2, 4, 1]", "Degree ≤ 3!", "O(h⁴)", "64.0 (EXACT!)"],
                    ["Simpson's 3/8", "n mult. of 3", "3h/8 · [1, 3, 3, 2, ..., 1]", "Degree ≤ 3", "O(h⁴)", "N/A (n=4)"]
                  ]
                }
              ]
            },
            components: [
              { label: "Simpson's 1/3 Weight Alternation", desc: "Interior weights alternate 4 (odd indices y₁,y₃,..), 2 (even indices y₂,y₄,..), with 1 at both endpoints." },
              { label: "Degree-3 Exactness", desc: "Zero truncation error for any linear, quadratic, OR cubic integrand regardless of step size h!" }
            ],
            walkthroughSteps: [
              "Confirm n is even before applying Simpson's 1/3 (remember n intervals = n + 1 points!).",
              "Tabulate y₀..y_n and multiply by [1, 4, 2, ..., 4, 1].",
              "Multiply the weighted sum by h/3 (NOT h/2!)."
            ]
          }
        ],
        comparisonTable: {
          title: "Root-Finding Methods Comparison (Solving f(x) = 0)",
          headers: ["Method", "Bracketing?", "Derivative?", "Convergence Order p", "Guaranteed?", "Key Pitfall"],
          rows: [
            ["Bisection", "Yes (f(a)f(b)<0)", "No", "1 (Linear, rate 0.5)", "Yes", "Slow (~3.3 steps/digit)"],
            ["Regula-Falsi", "Yes", "No", "1 (Linear)", "Yes", "One endpoint can stall"],
            ["Secant", "No (2 guesses)", "No", "≈ 1.618 (Superlinear)", "No", "Can diverge if bad guess"],
            ["Newton-Raphson", "No (1 guess)", "Yes (f'(x))", "2 (Quadratic, simple root)", "No", "f'(x)=0, cycles, p=1 at mult. root"]
          ]
        },
        examples: [
          {
            title: "Newton-Raphson, Bisection Steps & Simpson's 1/3 in Python",
            description: "Executes Newton-Raphson for √2, Bisection iteration count, Trapezoidal vs Simpson's 1/3 on x³ and 1/(1+x), plus Taylor limit check.",
            language: "python",
            code: "import math\n\n# 1. Bisection iterations for [1, 2], tol = 0.001\nprint(\"Bisection min iters:\", math.ceil(math.log2((2 - 1) / 0.001)))\n\n# 2. Newton-Raphson for x^2 - 2 = 0\nx = 1.5\nfor k in range(1, 4):\n    x = 0.5 * (x + 2 / x)\n    print(f\"NR step {k}: x = {x:.8f}, err = {abs(x - math.sqrt(2)):.2e}\")\n\n# 3. Trapezoidal vs Simpson's 1/3 on int_0^4 x^3 dx (n=4, h=1)\nys = [t**3 for t in range(5)]\ntrap = 0.5 * (ys[0] + 2*sum(ys[1:-1]) + ys[-1])\nsimp = (1/3) * (ys[0] + 4*(ys[1]+ys[3]) + 2*ys[2] + ys[4])\nprint(f\"int_0^4 x^3 dx -> Trap={trap}, Simp1/3={simp}, Exact=64.0\")\n\n# 4. int_0^2 1/(1+x) dx = ln(3) (n=4, h=0.5)\nh = 0.5\ngs = [1 / (1 + i*h) for i in range(5)]\nprint(f\"ln(3)={math.log(3):.6f} | Trap={(h/2)*(gs[0]+2*sum(gs[1:-1])+gs[-1]):.6f} | Simp={(h/3)*(gs[0]+4*(gs[1]+gs[3])+2*gs[2]+gs[4]):.6f}\")",
            output: "Bisection min iters: 10\nNR step 1: x = 1.41666667, err = 2.45e-03\nNR step 2: x = 1.41421569, err = 2.12e-06\nNR step 3: x = 1.41421356, err = 1.59e-12\nint_0^4 x^3 dx -> Trap=68.0, Simp1/3=64.0, Exact=64.0\nln(3)=1.098612 | Trap=1.116667 | Simp=1.100000"
          }
        ],
        prosCons: {
          advantages: [
            "Taylor series solves 0/0 limits in one line where repeated L'Hôpital gets messy.",
            "Newton-Raphson reaches 12 digits of precision in ~3–4 iterations on simple roots.",
            "Simpson's 1/3 delivers O(h⁴) accuracy and exact cubic integration with almost the same cost as Trapezoidal."
          ],
          disadvantages: [
            "Newton-Raphson diverges near flat slopes (f' ≈ 0) and slows to linear at multiple roots.",
            "Simpson's 1/3 fails if given an odd number of subintervals n.",
            "Mean Value Theorems fail if continuity on [a,b] or differentiability on (a,b) is violated at even one point (e.g., |x| at 0)."
          ],
          useCases: [
            "Bond YTM / IRR root-finding in capital-markets finance (Newton-Raphson).",
            "ML optimization (gradient descent / Newton's method Hessian updates).",
            "Computing cumulative normal probabilities Φ(z) numerically where no elementary antiderivative exists."
          ]
        },
        examPoints: [
          "**`1^∞` Limit Shortcut**: `lim_{x→∞} (1 + a/x)^{bx} = e^{ab}` (e.g., `(1 + 3/x)^{2x} → e⁶`). Works for general `lim f^g = e^{lim g(f−1)}`!",
          "**Classic Taylor Limit**: `lim_{x→0} (x − sin x) / x³ = lim (x − (x − x³/6)) / x³ = 1/6` (saves 3 rounds of L'Hôpital!).",
          "**Rolle's / MVT Check**: `f(x) = |x|` on `[−1, 1]` has `f(−1)=f(1)=1`, yet **NO `c` with `f'(c)=0`** because it is NOT differentiable at `x = 0`!",
          "**Bisection Formula**: Minimum steps to achieve error `≤ ε` starting from `[a, b]` = **`⌈log₂((b − a) / ε)⌉`**. (From `[1, 2]` with `ε = 0.001` → `⌈9.966⌉ = 10`!).",
          "**Simpson's 1/3 Exactness**: Exact for polynomials of degree **`≤ 3`** (linear, quadratic, AND cubic!), error `O(h⁴)`, requires **`n` EVEN**.",
          "**Simpson's 1/3 vs 3/8**: Both have error `O(h⁴)` and exact degree 3, though 1/3 has a smaller leading error constant (`−h⁵ f^(4)/90` vs `−3h⁵ f^(4)/80`)."
        ],
        quickRevision: [
          {
            id: "dm-q-cn-1",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Evaluate lim_{x→0} (x − sin x) / x³  AND  lim_{x→∞} (1 + 3/x)^{2x}.",
            options: [
              "1/6  and  e⁶",
              "1/3  and  e⁶",
              "1/6  and  e⁵",
              "0  and  1"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Maclaurin sin x = x − x³/6 + ... gives (x − sin x)/x³ → 1/6. And (1 + a/x)^{bx} → e^{ab} = e^{3×2} = e⁶.",
              "1/3 misremembers the factorial 3! = 6 as 3.",
              "e⁵ adds 3 + 2 instead of multiplying 3 × 2 in the exponent.",
              "0 and 1 treat 0/0 and 1^∞ as naive plug-ins instead of indeterminate forms!"
            ],
            answer: "1/6  and  e⁶",
            explanation: "Taylor expansion reduces (x − sin x)/x³ to 1/6, and the 1^∞ rule yields e^{3·2} = e⁶."
          },
          {
            id: "dm-q-cn-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does Rolle's Theorem NOT guarantee a point c ∈ (−1, 1) with f'(c) = 0 for f(x) = |x| on [−1, 1], even though f(−1) = f(1) = 1?",
            options: [
              "f(x) is discontinuous at x = 0",
              "f(x) is not differentiable at x = 0 ∈ (−1, 1)",
              "Rolle's Theorem requires f(−1) = f(1) = 0",
              "The interval [−1, 1] is symmetric around zero"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False: |x| IS continuous everywhere on [−1, 1] (LHL = RHL = f(0) = 0).",
              "Correct! At x = 0, LHD = −1 ≠ RHD = +1, violating the open-interval differentiability hypothesis of Rolle's Theorem.",
              "False: Rolle's only requires f(a) = f(b), not equal to 0 specifically.",
              "False: symmetry has nothing to do with Rolle's hypotheses."
            ],
            answer: "f(x) is not differentiable at x = 0 ∈ (−1, 1)",
            explanation: "|x| is continuous everywhere but has a corner at x = 0 where left and right derivatives differ (−1 vs +1)."
          },
          {
            id: "dm-q-cn-3",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Starting from bracket [1, 2], what is the MINIMUM number of Bisection iterations to guarantee error ≤ 0.001? And for f(x) = x³ − x − 2 = 0 with x₀ = 1.5, what is the FIRST Newton-Raphson iterate x₁ (approx)?",
            options: [
              "10 iterations  and  x₁ ≈ 1.5217",
              "9 iterations  and  x₁ ≈ 1.5217",
              "10 iterations  and  x₁ ≈ 1.4783",
              "11 iterations  and  x₁ ≈ 1.5000"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Bisection: ⌈log₂((2−1)/0.001)⌉ = ⌈log₂(1000)⌉ = ⌈9.966⌉ = 10. NR: f(1.5)=3.375−1.5−2=−0.125, f'(1.5)=3(2.25)−1=5.75 ⇒ x₁ = 1.5 − (−0.125)/5.75 = 1.5 + 0.02174 = 1.5217.",
              "9 iterations gives width 1/512 ≈ 0.00195 > 0.001 (fails tolerance!).",
              "1.4783 adds the wrong sign (x₀ + f/f' instead of x₀ − f/f').",
              "11 is 1 more than minimum; x₁ ≠ 1.5 since f(1.5) = −0.125 ≠ 0."
            ],
            answer: "10 iterations  and  x₁ ≈ 1.5217",
            explanation: "2^10 = 1024 ≥ 1000 gives 10 Bisection steps, and NR yields 1.5 − (−0.125/5.75) ≈ 1.5217."
          },
          {
            id: "dm-q-cn-4",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using Simpson's 1/3 Rule with n = 2 subintervals (h = 1) vs Trapezoidal Rule (n = 2, h = 1), what values are obtained for ∫₀² x² dx?",
            options: [
              "Simpson's: 3.00  ;  Trapezoidal: 2.67",
              "Simpson's: 2.67 (8/3 exact)  ;  Trapezoidal: 3.00",
              "Both give 8/3 exact",
              "Simpson's: 2.50  ;  Trapezoidal: 3.00"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Swaps the two results!",
              "Correct! Points: (0,0), (1,1), (2,4). Simpson's 1/3: (1/3)[0 + 4(1) + 4] = 8/3 ≈ 2.67 (exact!). Trapezoidal: (1/2)[0 + 2(1) + 4] = 3.00 (overestimates concave-up x²!).",
              "Trapezoidal rule is exact only for linear functions (degree ≤ 1), so chords lie strictly above x².",
              "2.50 is an incorrect weighted average."
            ],
            answer: "Simpson's: 2.67 (8/3 exact)  ;  Trapezoidal: 3.00",
            explanation: "With y=[0,1,4] and h=1: Simpson's 1/3 gives (1/3)(0+4+4) = 8/3 exact; Trapezoidal gives (1/2)(0+2+4) = 3."
          },
          {
            id: "dm-q-cn-5",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately compares Simpson's 1/3 Rule and the Trapezoidal Rule?",
            options: [
              "Simpson's 1/3 works for any n ≥ 1, has error O(h²), and is exact up to degree 2",
              "Simpson's 1/3 requires n to be EVEN, has error O(h⁴), and is exact up to degree 3 (cubics)",
              "Simpson's 1/3 requires n to be ODD, has error O(h⁴), and is exact up to degree 2",
              "Trapezoidal Rule has error O(h³) and is exact up to degree 2"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Describes Trapezoidal for n ≥ 1 and O(h²), NOT Simpson's 1/3.",
              "Correct! Simpson's 1/3 pairs adjacent subintervals (n even, i.e., odd number of nodes!), achieves O(h⁴) error, and surprisingly integrates ALL degree ≤ 3 polynomials exactly!",
              "Common trap! n (subintervals) must be EVEN; it is the number of POINTS (n + 1) that is odd! And exactness goes up to degree 3, not 2.",
              "Trapezoidal has error O(h²) and is exact only up to degree 1 (linear)."
            ],
            answer: "Simpson's 1/3 requires n to be EVEN, has error O(h⁴), and is exact up to degree 3 (cubics)",
            explanation: "Symmetry cancellation elevates Simpson's 1/3 from parabolic (degree 2) to cubic (degree 3) exactness with O(h⁴) global error when n is even."
          }
        ]
      }
    ]
  }
];
