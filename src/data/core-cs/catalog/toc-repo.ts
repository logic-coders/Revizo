import { CoreCSTopic } from "@/types/core-cs";

export const TOC_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Regular Languages & Finite Automata (5 concepts)
  // ============================================================================
  {
    id: "toc-t-reg",
    title: "1. Regular Languages & Finite Automata",
    moduleId: "toc-mod-reg",
    moduleTitle: "Module 1 · Regular Languages & Finite Automata",
    summary:
      "Alphabets, strings, languages, Kleene closure, deterministic and nondeterministic finite automata, ε-NFA subset construction, regular expressions, Arden's theorem, closure laws, and the Pumping Lemma.",
    concepts: [
      // ----------------------------------------------------------------------
      // 1. Mathematical Foundations: Alphabets, Strings, Languages & Kleene */+
      // ----------------------------------------------------------------------
      {
        id: "toc-math-foundations",
        title: "Alphabets, Strings, Languages & Kleene Closure",
        difficulty: "Beginner",
        estimatedReadMins: 11,
        subtopic: "Foundations & Combinatorics",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Prefix/suffix/substring counts, ∅* vs ∅+, countability" },
          { exam: "TRE", priority: "Moderate", note: "Definitions of Σ*, Σ+, string reversal, length" },
          { exam: "SEBI", priority: "Low", note: "Conceptual basics of formal strings and regex alphabets" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "Alphabet", "String", "Language", "Kleene Star", "Prefix", "Suffix", "Cardinality"],
        definition:
          "An **alphabet** (`Σ`) is a finite, non-empty set of symbols (e.g., `Σ = {0, 1}`). A **string** (`w`) is a finite sequence of symbols from `Σ`, including the **empty string** (`ε` or `λ`, length `0`). A **formal language** (`L`) is any subset of `Σ*` (the set of all finite strings over `Σ`). **Kleene star** (`Σ*`) includes `ε`, whereas **Kleene plus** (`Σ+`) excludes `ε` unless `ε` is explicitly inside the base set.",
        whyItExists:
          "Every automaton, grammar, regex, and compiler lexer operates over rigorously defined sets of strings. Competitive exams heavily test edge cases between `ε`, `∅`, `{ε}`, `L*`, and `L+`, as well as exact combinatorics (number of prefixes, suffixes, substrings, palindromes, and countability of `Σ*` versus `2^{Σ*}`).",
        howItWorks:
          "1. **Length, Concatenation & Reversal**:\n   - Length `|w|` counts symbol occurrences (`|ε| = 0`, `|0110| = 4`).\n   - Concatenation joins strings: `|uv| = |u| + |v|`, identity `wε = εw = w`. Concatenation is associative but **not commutative** (`ab ≠ ba`).\n   - Powers: `w^0 = ε`, `w^n = w · w^{n-1}`. Note `|w^n| = n · |w|`.\n   - Reversal `w^R` flips symbol order: `(uv)^R = v^R u^R` (sock-and-shoe law!), `(w^R)^R = w`, `ε^R = ε`.\n\n2. **Prefix, Suffix, Substring & Subsequence** (for `|w| = n`):\n   - **Prefix**: any leading slice `x` with `w = xy`. Count = `n + 1` (includes `ε` and `w`). **Proper prefix**: `x ≠ w` (count = `n`, still includes `ε`; if both `ε` and `w` excluded, non-empty proper prefixes = `n - 1`).\n   - **Suffix**: any trailing slice `y` with `w = xy`. Count = `n + 1`. **Proper suffix**: `y ≠ w` (count = `n`).\n   - **Substring** (contiguous slice `y` with `w = xyz`): If all `n` symbols are **distinct**, total substrings = `n(n+1)/2 + 1` (the `+1` is `ε`); non-empty substrings = `n(n+1)/2`. If symbols **repeat**, exact count is strictly smaller (use suffix trie / distinct slices).\n   - **Subsequence** (delete any 0..n symbols preserving order): for distinct symbols, count = `2^n` (includes `ε`).\n   - **Palindromes** of length `n` over alphabet of size `k = |Σ|`: **`k^{⌈n/2⌉}`** (i.e., `k^{n/2}` if `n` even, `k^{(n+1)/2}` if `n` odd).\n\n3. **Language Operations**:\n   - Set ops: Union `L₁ ∪ L₂`, Intersection `L₁ ∩ L₂`, Difference `L₁ - L₂`, Complement `L̄ = Σ* - L`.\n   - Concatenation: `L₁L₂ = {uv : u ∈ L₁, v ∈ L₂}`. **Annihilator**: `L · ∅ = ∅ · L = ∅`. **Identity**: `L · {ε} = {ε} · L = L`.\n   - Reversal: `L^R = {w^R : w ∈ L}`.\n   - Powers: `L^0 = {ε}` (even when `L = ∅`!), `L^1 = L`, `L^k = L · L^{k-1}`.\n   - **Kleene Star (Closure)**: `L* = ⋃_{i=0}^{∞} L^i = {ε} ∪ L ∪ L² ∪ ...`\n   - **Positive Closure**: `L+ = ⋃_{i=1}^{∞} L^i = L · L* = L* · L`. **Exam trap**: `L+ = L* - {ε}` holds **only when `ε ∉ L`**! If `ε ∈ L`, then `ε ∈ L^1 ⊆ L+`, so `L+ = L*`.\n   - Empty language identities: `∅^0 = {ε}`, **`∅* = {ε}`**, **`∅+ = ∅`**, `{ε}* = {ε}+ = {ε}`.\n\n4. **Cardinality & Countability** (for finite non-empty `Σ` with `|Σ| = k ≥ 1`):\n   - `|Σ^n| = k^n` (finite).\n   - `Σ* = ⋃_{n≥0} Σ^n` is **countably infinite** (`ℵ₀`), because strings can be enumerated in canonical (length-lexicographical) order.\n   - The set of ALL languages over `Σ` is the power set `2^{Σ*}`, which is **uncountably infinite** (`2^{ℵ₀} = c`, continuum) by Cantor's theorem. Since Turing machines/regexes/DFAs are only countably infinite, **uncountably many languages have no finite description or algorithm!**",
        keyDetails: [
          "**`∅` vs `{ε}` vs `ε`**: `ε` is a string (`|ε| = 0`), `{ε}` is a language of cardinality `1`, and `∅` is the empty language of cardinality `0`.",
          "**Kleene edge cases**: `∅* = {ε}` (because `L^0 = {ε}` is always in `L*`), whereas `∅+ = ∅` (starts at `i = 1`).",
          "**`L+` trap**: `L+ = L* - {ε}` is **FALSE** if `ε ∈ L`! When `ε ∈ L`, `L+ = L*` exactly.",
          "**Substring formula trap**: `n(n+1)/2 + 1` holds **only when all `n` characters are distinct** (and includes `ε`). For repeated characters like `\"aaa\"`, distinct substrings are `{ε, a, aa, aaa}` = 4, not 7.",
          "**Reversal order**: `(uvw)^R = w^R v^R u^R`, and `(L₁ L₂)^R = L₂^R L₁^R`.",
          "**Concatenation size bound**: `|L₁ L₂| ≤ |L₁| · |L₂|` — equality fails if two different pairs yield the same string (e.g., `{\"a\", \"ab\"} · {\"bc\", \"c\"}` both form `\"abc\"`).",
          "**Countability gap**: `Σ*` is countably infinite (`ℵ₀`), while the set of all languages `P(Σ*)` is uncountable (`2^{ℵ₀}`)."
        ],
        workedExample: {
          title: "Substring, Proper Prefix & Palindrome Counts",
          scenario:
            "For `w = \"gate\"` (`n = 4`, all distinct) and binary alphabet `Σ = {0, 1}` (`k = 2`), compute: (a) prefixes & non-empty proper prefixes of `w`, (b) total distinct substrings of `w`, (c) distinct non-empty substrings of `\"abba\"`, and (d) number of binary palindromes of length `5`.",
          expectedOutcome:
            "(a) Prefixes = `4 + 1 = 5` (`ε, g, ga, gat, gate`); proper prefixes = `4`; non-empty proper prefixes = `3` (`g, ga, gat`). (b) Total substrings of `\"gate\"` = `4(5)/2 + 1 = 11` (10 non-empty + `ε`). (c) Non-empty substrings of `\"abba\"`: len-1 `{a,b}` (2), len-2 `{ab,bb,ba}` (3), len-3 `{abb,bba}` (2), len-4 `{abba}` (1) → **8** (not 10, because `a` and `b` repeat!). (d) Binary palindromes of length `5`: `2^{⌈5/2⌉} = 2^3 = 8`."
        },
        visual: {
          title: "Anatomy of String w = \"gate\" (Prefixes, Suffixes & Substrings)",
          caption: "Every prefix starts at index 0, every suffix ends at index n−1, and every substring is a contiguous slice [i..j].",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "g", address: "pos 1", highlight: "accent" },
              { index: "1", value: "a", address: "pos 2", highlight: "success" },
              { index: "2", value: "t", address: "pos 3", highlight: "success" },
              { index: "3", value: "e", address: "pos 4", highlight: "warn" }
            ],
            pointers: [
              { label: "prefix start", cellIndex: 0, color: "accent" },
              { label: "suffix end", cellIndex: 3, color: "warn" }
            ],
            bracket: { from: 1, to: 2, label: "substring \"at\" (also proper)" }
          },
          components: [
            { label: "Indices 0..3", desc: "Length |w| = 4; all symbols distinct so substring formula n(n+1)/2 + 1 = 11 is exact." },
            { label: "Prefix (start = 0)", desc: "5 prefixes: ε, g, ga, gat, gate. Proper prefixes exclude \"gate\" (4 total)." },
            { label: "Substring \"at\"", desc: "Contiguous slice [1..2]. Reversal w^R = \"etag\" reads indices 3 down to 0." }
          ],
          walkthroughSteps: [
            "Start with Σ = {a, e, g, t} and string w = \"gate\" of length n = 4.",
            "Fix left boundary at 0 and extend right boundary to enumerate all 5 prefixes (ε included).",
            "Fix right boundary at 3 and shrink left boundary to enumerate all 5 suffixes (ε included).",
            "Pick any pair (i, j) with 0 ≤ i ≤ j < n to form 4×5/2 = 10 non-empty substrings, plus ε = 11.",
            "Reverse symbol sequence to get w^R = \"etag\"; verify |w^R| = |w| = 4."
          ]
        },
        comparisonTable: {
          title: "Critical Edge Cases: ε, {ε}, ∅, L*, and L+",
          headers: ["Expression", "Meaning", "Cardinality", "Contains ε?", "Common Exam Trap"],
          rows: [
            ["`ε` (or `λ`)", "The empty string", "String (`|ε| = 0`)", "N/A (is ε)", "Confusing a string with a language set"],
            ["`∅`", "Empty language (no strings)", "`0`", "No", "Thinking `∅* = ∅` (FALSE: `∅* = {ε}`)"],
            ["`{ε}`", "Language with only empty string", "`1`", "Yes", "Thinking `{ε} = ∅` (FALSE: sizes 1 vs 0)"],
            ["`∅*`", "Kleene closure of `∅` (`∅^0 ∪ ...`)", "`1` (`{ε}`)", "Yes", "Missing the `i = 0` power `∅^0 = {ε}`"],
            ["`∅+`", "Positive closure of `∅` (`∅^1 ∪ ...`)", "`0` (`∅`)", "No", "Assuming `L+` always equals `L* - {ε}`"],
            ["`{ε}+`", "Positive closure of `{ε}`", "`1` (`{ε}`)", "Yes", "Expecting `ε` to be removed (`ε ∈ L`!)"]
          ]
        },
        examples: [
          {
            title: "String Combinatorics & Kleene Powers in Python",
            description: "Computes exact distinct substrings, prefixes, suffixes, palindrome count, and bounded Kleene star vs plus.",
            language: "python",
            code: `def string_stats(w: str) -> None:
    prefixes = [w[:i] for i in range(len(w) + 1)]
    suffixes = [w[i:] for i in range(len(w) + 1)]
    substrings = {w[i:j] for i in range(len(w) + 1) for j in range(i, len(w) + 1)}
    print(f"w={w!r} | len={len(w)} | rev={w[::-1]!r}")
    print(f"prefixes={len(prefixes)} | suffixes={len(suffixes)} | distinct_substrings={len(substrings)}")

string_stats("gate")
string_stats("abba")

# Compare L* vs L+ when epsilon is absent vs present
def powers(L: set[str], max_k: int, start: int) -> set[str]:
    res = set()
    cur = {""}
    for k in range(max_k + 1):
        if k >= start:
            res |= cur
        cur = {a + b for a in cur for b in L}
    return res

print("empty* =", powers(set(), 3, 0))
print("empty+ =", powers(set(), 3, 1))
print("{''}+  =", powers({""}, 3, 1))
print("palindromes(k=2, n=5) =", 2 ** ((5 + 1) // 2))`,
            output: `w='gate' | len=4 | rev='etag'
prefixes=5 | suffixes=5 | distinct_substrings=11
w='abba' | len=4 | rev='abba'
prefixes=5 | suffixes=5 | distinct_substrings=9
empty* = {''}
empty+ = set()
{''}+  = {''}
palindromes(k=2, n=5) = 8`
          }
        ],
        prosCons: {
          advantages: [
            "Provides unambiguous algebraic foundation for regexes, DFAs, grammars, and Turing machines",
            "Formulaic combinatorics yield fast guaranteed marks in GATE/TRE numericals"
          ],
          disadvantages: [
            "Closed-form substring counts silently break when symbols repeat",
            "Set-theoretic edge cases (`∅*`, `L+` when `ε ∈ L`) invite careless errors"
          ],
          useCases: [
            "Lexical analysis token specs, regex validation, and formal protocol languages",
            "Counting valid passwords, palindromes, and codewords over finite alphabets"
          ]
        },
        examPoints: [
          "`∅* = {ε}`, `∅+ = ∅`, `{ε}* = {ε}+ = {ε}`, and `L^0 = {ε}` for **every** language `L`.",
          "`L+ = L* - {ε}` holds **iff** `ε ∉ L`; otherwise `L+ = L*`.",
          "For `|w| = n` with distinct symbols: prefixes = `n+1`, suffixes = `n+1`, substrings (with `ε`) = `n(n+1)/2 + 1`, subsequences = `2^n`.",
          "Number of palindromes of length `n` over `k`-symbol alphabet = **`k^{⌈n/2⌉}`**.",
          "`Σ*` is countably infinite (`ℵ₀`); set of all languages `2^{Σ*}` is **uncountable** (`2^{ℵ₀}`)."
        ],
        relatedConceptIds: ["toc-dfa", "toc-regex-laws", "toc-turing-machines"],
        quickRevision: [
          {
            id: "toc-q-math-1",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Substrings & Prefixes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many total distinct substrings (**including `ε`**) does the string `w = \"abcab\"` have?",
            options: ["12", "13", "15", "16"],
            correctOptionIndex: 1,
            optionExplanations: [
              "12 counts only the **non-empty** distinct substrings and forgets to include `ε`.",
              "Correct! Len-1 `{a,b,c}` (3) + len-2 `{ab,bc,ca}` (3) + len-3 `{abc,bca,cab}` (3) + len-4 `{abca,bcab}` (2) + len-5 `{abcab}` (1) + `ε` (1) = **13**.",
              "15 is `n(n+1)/2`, which assumes all 5 characters are distinct (ignores repeated `a`, `b`, and `ab`).",
              "16 is `n(n+1)/2 + 1`, which overcounts by assuming all 5 characters are distinct."
            ],
            answer: "13",
            explanation: "Out of `5×6/2 = 15` non-empty slices, 3 are duplicates (`a`, `b`, and `ab`), leaving `12` distinct non-empty substrings plus `ε` = **13**."
          },
          {
            id: "toc-q-math-2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Kleene Closure Edge Cases",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following identities is ALWAYS true for every language `L` over an alphabet `Σ`?",
            options: [
              "`L+ = L* - {ε}`",
              "`∅* = ∅`",
              "`L+ = L · L*`",
              "`(L₁ ∪ L₂)* = L₁* ∪ L₂*`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False when `ε ∈ L`, because then `ε ∈ L^1 ⊆ L+` so `L+ = L*` (not `L* - {ε}`).",
              "False: `∅* = ∅^0 ∪ ∅^1 ∪ ... = {ε}`, which has cardinality 1.",
              "True unconditionally! `L · L* = L · ({ε} ∪ L ∪ L² ∪ ...) = L ∪ L² ∪ L³ ∪ ... = L+`, even for `L = ∅` (`∅ · {ε} = ∅ = ∅+`).",
              "False: `{a}* ∪ {b}*` lacks mixed strings like `\"ab\"`, which belong to `({a} ∪ {b})*`."
            ],
            answer: "`L+ = L · L*`",
            explanation: "By definition, `L+ = ⋃_{i≥1} L^i = L · ⋃_{i≥0} L^i = L · L*`. This holds for every language including `∅` and languages containing `ε`."
          },
          {
            id: "toc-q-math-3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Cardinality & Countability",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Over `Σ = {a, b, c}`, what is the exact number of palindromic strings of length `7`?",
            options: ["27", "81", "243", "2187"],
            correctOptionIndex: 1,
            optionExplanations: [
              "27 = `3^3`, which counts only the first 3 positions and forgets the independent middle character at index 3.",
              "Correct! Palindromes of length `n` over alphabet size `k` equal `k^{⌈n/2⌉}`. Here `3^{⌈7/2⌉} = 3^4 = 81`.",
              "243 = `3^5`, which overcounts by one extra free symbol.",
              "2187 = `3^7`, which is the count of ALL strings of length 7, not just palindromes."
            ],
            answer: "81",
            explanation: "The first 4 characters (positions 0, 1, 2, 3) can be chosen freely from 3 symbols; positions 4, 5, 6 are uniquely mirrored from 2, 1, 0. Hence `3^4 = 81`."
          },
          {
            id: "toc-q-math-4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Cardinality of Languages",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let `Σ = {0, 1}`. Which statement correctly describes the cardinalities of `Σ*` and the set of all languages `P(Σ*)`?",
            options: [
              "Both `Σ*` and `P(Σ*)` are countably infinite",
              "`Σ*` is uncountable and `P(Σ*)` is countably infinite",
              "`Σ*` is countably infinite and `P(Σ*)` is uncountable",
              "Both `Σ*` and `P(Σ*)` are finite because `Σ` is finite"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: Cantor's theorem proves the power set of any countably infinite set is strictly larger (uncountable).",
              "Backwards: finite strings over `{0,1}` can be listed by length, so `Σ*` is countable.",
              "Correct! `Σ*` can be bijected with `ℕ` via canonical order (`ε, 0, 1, 00, 01, 10, 11, ...`), while `P(Σ*)` has cardinality `2^{ℵ₀}` (uncountable).",
              "False: string lengths are unbounded, so `Σ*` is infinite."
            ],
            answer: "`Σ*` is countably infinite and `P(Σ*)` is uncountable",
            explanation: "Every string in `Σ*` is finite and enumerable (`ℵ₀`). A language is an arbitrary subset of `Σ*`, giving `2^{ℵ₀}` languages—far more than the countably many TMs or grammars."
          },
          {
            id: "toc-q-math-5",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Language Reversal & Concatenation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `L₁ = {a, ab}` and `L₂ = {bc, c}`, what is `|L₁ L₂|` and which equality holds for `(L₁ L₂)^R`?",
            options: [
              "`|L₁ L₂| = 4` and `(L₁ L₂)^R = L₁^R L₂^R`",
              "`|L₁ L₂| = 3` and `(L₁ L₂)^R = L₂^R L₁^R`",
              "`|L₁ L₂| = 3` and `(L₁ L₂)^R = L₁^R L₂^R`",
              "`|L₁ L₂| = 4` and `(L₁ L₂)^R = L₂^R L₁^R`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Both parts wrong: `\"abc\"` is produced twice (`a·bc` and `ab·c`), and reversal flips concatenation order.",
              "Correct! `L₁ L₂ = {abc, ac, abbc}` has 3 distinct strings, and `(uv)^R = v^R u^R` gives `(L₁ L₂)^R = L₂^R L₁^R`.",
              "Cardinality 3 is right, but reversing `L₁ L₂` reverses the order of the two languages (`L₂^R L₁^R`), not `L₁^R L₂^R`.",
              "Cardinality is 3, not 4, because duplicate concatenation `\"abc\"` collapses in a set."
            ],
            answer: "`|L₁ L₂| = 3` and `(L₁ L₂)^R = L₂^R L₁^R`",
            explanation: "`L₁ L₂ = {a·bc, a·c, ab·bc, ab·c} = {abc, ac, abbc}` so `|L₁ L₂| = 3 < |L₁|·|L₂|`. Reversal always swaps factor order: `(L₁ L₂)^R = L₂^R L₁^R`."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 2. DFA: Formal 5-Tuple, Dead State, Minimization & Moore/Mealy
      // ----------------------------------------------------------------------
      {
        id: "toc-dfa",
        title: "Deterministic Finite Automata (DFA) & Minimization",
        difficulty: "Beginner",
        estimatedReadMins: 14,
        subtopic: "Finite Automata",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Minimum state counts, mod-k DFAs, Myhill-Nerode, complement trap" },
          { exam: "TRE", priority: "Moderate", note: "5-tuple definition, transition tables, Moore vs Mealy" },
          { exam: "SEBI", priority: "Low", note: "Conceptual state-machine basics" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "DFA", "Dead State", "Minimization", "Myhill-Nerode", "Moore", "Mealy"],
        definition:
          "A **Deterministic Finite Automaton (DFA)** is a 5-tuple `M = (Q, Σ, δ, q₀, F)` where `Q` is a finite non-empty set of states, `Σ` is the input alphabet, **`δ: Q × Σ → Q`** is a **total** transition function (exactly ONE next state per `(state, symbol)` pair), `q₀ ∈ Q` is the single start state, and `F ⊆ Q` is the set of accepting (final) states. A string `w` is accepted iff `δ̂(q₀, w) ∈ F`.",
        whyItExists:
          "DFAs recognize the class of **Regular Languages** in strictly **`O(|w|)` time and `O(1)` extra memory** (one state register, zero backtracking). In competitive exams, **minimum-state DFA counting** and **DFA complementation/minimization** are among the most frequently asked TOC questions.",
        howItWorks:
          "1. **Total Function & Dead (Trap/Sink) State**: Because `δ` must define a move for every `(q, a) ∈ Q × Σ`, any rejected prefix that can never recover (e.g., starting with `1` when language requires starting with `0`) routes into a non-final **dead state** `q_d` with self-loops on all symbols of `Σ`. Dead states are often implicit in diagrams, but they **must** be counted when computing minimum DFA states or complementing a DFA!\n\n2. **Extended Transition Function `δ̂`**: Base `δ̂(q, ε) = q`; inductive `δ̂(q, wa) = δ(δ̂(q, w), a)`. Total states needed for `k` symbols never depend on input length `n`.\n\n3. **Complementing a DFA**: Given a *complete* DFA `M`, swapping `F` with `Q - F` produces a DFA for **`L̄ = Σ* - L(M)`** with the exact same number of states (so `minStates(L) = minStates(L̄)`!). **Critical trap**: forgetting the dead state before swapping yields the wrong complement!\n\n4. **DFA Minimization (Partition Refinement / Myhill-Nerode)**:\n   - **Step 1**: Delete all **unreachable** states (BFS/DFS from `q₀`).\n   - **Step 2**: Partition remaining states into `P₀ = {F, Q - F}` (0-equivalent).\n   - **Step 3**: Refine `P_i → P_{i+1}`: keep states `p, q` in the same group iff for EVERY `a ∈ Σ`, `δ(p, a)` and `δ(q, a)` land in the **same group of `P_i`**.\n   - **Step 4**: Stop when `P_{i+1} = P_i`. Each group becomes one state of the **unique (up to isomorphism)** minimum-state DFA!\n   - **Myhill-Nerode Theorem**: `x ≡_L y` iff for all `z ∈ Σ*`, `xz ∈ L ⇔ yz ∈ L`. The number of equivalence classes (**index** of `≡_L`) equals the **exact number of states in the minimum DFA**! `L` is regular **iff** `≡_L` has finitely many equivalence classes.\n\n5. **Minimum-State DFA Shortcuts** (over alphabet `Σ`, `|Σ| ≥ 2`):\n   - Binary numbers divisible by `m` (with `ε` accepted as `0`): **`m` states** (remainders `0..m-1`, transition `(r, b) → (2r + b) mod m`). If `ε` is excluded (non-empty only): **`m + 1` states** (or careful when `m = 1`: 2 states).\n   - Ends with fixed string `w` of length `k`: **`k + 1` states** (no dead state!).\n   - Contains substring `w` of length `k`: **`k + 1` states** (final state self-loops!).\n   - Starts with fixed string `w` of length `k`: **`k + 2` states** (1 dead state!).\n   - Length `|w| = k` (exact): **`k + 2` states** (1 dead state).\n   - Length `|w| ≥ k`: **`k + 1` states**; length `|w| ≤ k`: **`k + 2` states**.\n   - Length divisible by `k`: **`k` states**.\n\n6. **Transducers (DFAs with Output) — Moore vs Mealy**:\n   - **Moore**: output depends **only on current state** (`λ: Q → Δ`). Input of length `n` yields output of length **`n + 1`** (initial state emits before reading first symbol).\n   - **Mealy**: output depends on **state AND input symbol** (`λ: Q × Σ → Δ`). Input of length `n` yields output of length **`n`**.\n   - Same expressive power (modulo initial `λ(q₀)`). **Conversion**: Moore (`n` states) → Mealy (`≤ n` states); Mealy (`n` states, output alphabet `|Δ|`) → Moore (`≤ n · |Δ|` states, splitting states entered with different outputs).",
        keyDetails: [
          "**Min DFA uniqueness**: By Myhill-Nerode, every regular language has a **unique** minimum-state complete DFA (up to state renaming).",
          "**Complement invariance**: `minDFA(L)` and `minDFA(L̄)` ALWAYS have the **exact same number of states** (just swap `F` and `Q - F` on the complete DFA including dead state).",
          "**Dead-state trap**: 'Starts with `ab`', 'exact length `k`', and 'at most length `k`' require **+1 dead state** (`k+2`). 'Ends with `ab`', 'contains `ab`', and 'at least length `k`' need **NO dead state** (`k+1`).",
          "**Binary mod-m trap**: Transition from remainder `r` on bit `b ∈ {0,1}` is **`(2r + b) mod m`**. If `ε` is excluded, `q_start` cannot be final, increasing states from `m` to `m + 1`.",
          "**Unreachable states first**: Always prune unreachable states **before** table-filling/partition refinement, or unreachable dead states pollute the minimized machine.",
          "**Product construction**: Intersection/Union of two DFAs with `m` and `n` states has at most **`m × n` states** (tight worst case when `gcd` doesn't collapse, e.g., `|w|_a ≡ 0 mod m` and `|w|_b ≡ 0 mod n`).",
          "**Moore vs Mealy**: Moore outputs length `n + 1` (depends on state); Mealy outputs length `n` (depends on state + input). Mealy→Moore can multiply states up to `|Q| · |Δ|`."
        ],
        workedExample: {
          title: "Minimum DFA for Binary Divisible by 3 + Partition Refinement Check",
          scenario:
            "Build the complete DFA for `L = {w ∈ {0,1}* : val(w) ≡ 0 (mod 3)}` (taking `ε` as value `0`). Trace `\"110\"` (6) and `\"101\"` (5), and verify all 3 states are distinguishable via Myhill-Nerode.",
          expectedOutcome:
            "States: `q₀` (rem 0, start & final), `q₁` (rem 1), `q₂` (rem 2). Transitions `(2r + b) mod 3`: `q₀: 0→q₀, 1→q₁`; `q₁: 0→q₂, 1→q₀`; `q₂: 0→q₁, 1→q₂`.\n- Trace `\"110\"`: `q₀ -1→ q₁ -1→ q₀ -0→ q₀ ∈ F` (**ACCEPT**, 6 mod 3 = 0).\n- Trace `\"101\"`: `q₀ -1→ q₁ -0→ q₂ -1→ q₂ ∉ F` (**REJECT**, 5 mod 3 = 2).\n- Minimal? `P₀ = {{q₀}, {q₁, q₂}}`. On input `1`, `δ(q₁,1)=q₀` (final) vs `δ(q₂,1)=q₂` (non-final), so `q₁` and `q₂` split immediately → `P₁ = {{q₀}, {q₁}, {q₂}}`. **Exact minimum = 3 states**."
        },
        visual: {
          title: "3-State DFA: Binary Strings Divisible by 3 (mod 3)",
          caption: "Self-loops are annotated inside node subtitles (q₀ loops on 0; q₂ loops on 1). Complete transition table appears in the ASCII diagram below.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 580,
            viewBoxHeight: 245,
            nodes: [
              { id: "q0", x: 130, y: 125, label: "q0 (rem 0)", sub: "start · accept · loop 0", highlight: "success" },
              { id: "q1", x: 320, y: 60, label: "q1 (rem 1)", sub: "1→q0 · 0→q2", highlight: "accent" },
              { id: "q2", x: 465, y: 175, label: "q2 (rem 2)", sub: "0→q1 · loop 1", highlight: "warn" }
            ],
            edges: [
              { from: "q0", to: "q1", weight: "1", highlight: true },
              { from: "q1", to: "q2", weight: "0" },
              { from: "q2", to: "q1", weight: "0", dashed: true }
            ]
          },
          components: [
            { label: "q0 (rem 0)", desc: "Start & accepting state. Self-loops on 0 (2·0+0=0); moves to q1 on 1 (2·0+1=1)." },
            { label: "q1 (rem 1)", desc: "Non-accepting. Moves to q0 on 1 (2·1+1=3≡0) and to q2 on 0 (2·1+0=2)." },
            { label: "q2 (rem 2)", desc: "Non-accepting. Self-loops on 1 (2·2+1=5≡2); moves to q1 on 0 (2·2+0=4≡1)." }
          ],
          walkthroughSteps: [
            "Start at q0 (remainder 0). Reading leading 0 keeps remainder 0 (self-loop).",
            "Reading 1 enters q1 (remainder 1). From here, 1 returns to q0 (val 3 ≡ 0).",
            "Reading 0 from q1 computes (2×1 + 0) mod 3 = 2, transitioning to q2.",
            "From q2, reading 1 keeps (2×2 + 1) mod 3 = 2; reading 0 returns to q1 (val 4 ≡ 1).",
            "Because every state has a unique transition for both 0 and 1, δ is total with no dead state needed."
          ]
        },
        extraVisuals: [
          {
            title: "Partition Refinement Minimization (Merging Equivalent States)",
            caption: "States stay grouped only if every input symbol maps them into the exact same current equivalence class.",
            spec: {
              kind: "table-transform",
              beforeTitle: "Initial DFA (4 States, F = {q2, q3})",
              beforeHeaders: ["State", "on 0", "on 1", "Final?"],
              beforeRows: [
                ["q0 (start)", "q1", "q0", "No"],
                ["q1", "q2", "q3", "No"],
                ["q2", "q2", "q2", "Yes"],
                ["q3", "q3", "q2", "Yes"]
              ],
              afterTitle: "Minimized DFA (3 Equivalence Classes)",
              afterTables: [
                {
                  name: "P0 = {{q0,q1}, {q2,q3}} → P1 = {{q0}, {q1}, {q2,q3}}",
                  headers: ["Class", "on 0", "on 1", "Final?"],
                  rows: [
                    ["[q0]", "[q1]", "[q0]", "No"],
                    ["[q1]", "[q2,q3]", "[q2,q3]", "No"],
                    ["[q2,q3]", "[q2,q3]", "[q2,q3]", "Yes"]
                  ]
                }
              ]
            },
            components: [
              { label: "Split of {q0, q1}", desc: "On input 0: q0→q1 (non-final) vs q1→q2 (final). Hence q0 and q1 are 1-distinguishable!" },
              { label: "Merge of {q2, q3}", desc: "Both are final and transition to {q2, q3} on both 0 and 1 — forever equivalent!" }
            ],
            walkthroughSteps: [
              "Confirm all 4 states are reachable from q0.",
              "Form P0 = {{q0, q1}, {q2, q3}} (non-final vs final).",
              "Check {q0, q1} on 0: q0 goes to non-final group, q1 goes to final group → SPLIT.",
              "Check {q2, q3} on 0 and 1: both stay inside {q2, q3} → KEEP merged.",
              "Re-check P1 = {{q0}, {q1}, {q2, q3}}: no more splits possible → 3 states is minimal!"
            ]
          }
        ],
        diagram: {
          title: "Complete Transition Table (Binary Divisible by 3)",
          ascii:
`   Transition Table δ(q, b) = (2q + b) mod 3
   +-----------+-----+-----+----------+
   | State     |  0  |  1  | Role     |
   +-----------+-----+-----+----------+
   | -> *q0    | q0  | q1  | start, F |
   |     q1    | q2  | q0  | non-F    |
   |     q2    | q1  | q2  | non-F    |
   +-----------+-----+-----+----------+`,
          caption: "Arrow (->) marks start state; asterisk (*) marks accepting state."
        },
        comparisonTable: {
          title: "GATE Cheat Sheet: Minimum-State Complete DFA Counts (|Σ| = 2)",
          headers: ["Language Description (over {0, 1})", "Dead State?", "Min DFA States", "Example / Formula"],
          rows: [
            ["Starts with `w` (`|w| = k`)", "Yes (+1)", "`k + 2`", "Starts with `010` → 5 states"],
            ["Ends with `w` (`|w| = k`)", "No", "`k + 1`", "Ends with `010` → 4 states"],
            ["Contains substring `w` (`|w| = k`)", "No", "`k + 1`", "Contains `010` → 4 states"],
            ["Exact length `|w| = k`", "Yes (+1)", "`k + 2`", "`|w| = 3` → 5 states"],
            ["Length `|w| ≥ k`", "No", "`k + 1`", "`|w| ≥ 3` → 4 states"],
            ["Length `|w| ≤ k`", "Yes (+1)", "`k + 2`", "`|w| ≤ 3` → 5 states"],
            ["Length divisible by `k`", "No", "`k`", "`|w| mod 4 = 0` → 4 states"],
            ["Binary value `≡ 0 (mod m)` (`ε` accepted)", "No", "`m`", "Divisible by 5 → 5 states"],
            ["`#0 ≡ 0 (mod m)` AND `#1 ≡ 0 (mod n)`", "No", "`m × n`", "Even 0s & even 1s → 4 states"],
            ["`n`-th symbol from right is `1`", "No", "`2^n`", "3rd from right → 8 states"]
          ]
        },
        examples: [
          {
            title: "Deterministic Finite Automaton Simulator (mod 3 & complement)",
            description: "Simulates the complete mod-3 DFA and verifies that complementing swaps accepting states with zero extra states.",
            language: "python",
            code: `def run_mod3_dfa(w: str, complement: bool = False) -> tuple[bool, list[int]]:
    state = 0
    trace = [state]
    for ch in w:
        bit = int(ch)
        state = (2 * state + bit) % 3
        trace.append(state)
    accepts = (state != 0) if complement else (state == 0)
    return accepts, trace

for s in ["", "0", "110", "101", "1001"]:
    ok, tr = run_mod3_dfa(s)
    val = int(s, 2) if s else 0
    print(f"w={s!r:6} (val={val}) | trace={tr} | accept={ok}")

ok_c, tr_c = run_mod3_dfa("101", complement=True)
print(f"complement('101') = {ok_c} (trace={tr_c})")`,
            output: `w=''     (val=0) | trace=[0] | accept=True
w='0'    (val=0) | trace=[0, 0] | accept=True
w='110'  (val=6) | trace=[0, 1, 0, 0] | accept=True
w='101'  (val=5) | trace=[0, 1, 2, 2] | accept=False
w='1001' (val=9) | trace=[0, 1, 2, 1, 0] | accept=True
complement('101') = True (trace=[0, 1, 2, 2])`
          }
        ],
        prosCons: {
          advantages: [
            "Linear `O(|w|)` recognition time and constant `O(1)` working memory",
            "Unique minimal machine via Myhill-Nerode; effortless complementation and product intersection",
            "Decidable emptiness, finiteness, universality, and equivalence"
          ],
          disadvantages: [
            "Cannot count unboundedly (fails on `{a^n b^n}` and balanced parentheses)",
            "State count can explode exponentially (`2^n`) compared to an equivalent NFA"
          ],
          useCases: [
            "Compiler lexical analyzers (tokenizers), hardware FSM controllers, and TCP state diagrams",
            "High-throughput stream/protocol validation with bounded memory"
          ]
        },
        examPoints: [
          "DFA `δ: Q × Σ → Q` is **total** — always include the **dead state** when counting states or complementing!",
          "Complement of a complete DFA with `n` states still has **`n` states** (swap `F` and `Q - F`).",
          "Starts-with / exact-len / at-most-len of `k` need **`k + 2`** states; ends-with / contains / at-least-len of `k` need **`k + 1`**.",
          "Myhill-Nerode theorem: number of equivalence classes of `≡_L` = **exact minimum DFA states**.",
          "Moore machine outputs length **`n + 1`** (state-only); Mealy outputs length **`n`** (state + input); Mealy→Moore can blow up to `|Q| · |Δ|` states."
        ],
        relatedConceptIds: ["toc-math-foundations", "toc-nfa-convert", "toc-regex-laws"],
        quickRevision: [
          {
            id: "toc-q-dfa-1",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Minimum-State DFA",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Over `Σ = {0, 1}`, let `m₁`, `m₂`, `m₃` be the minimum number of states in complete DFAs accepting strings that: (1) **start** with `010`, (2) **end** with `010`, and (3) **contain** `010` as a substring. What is `(m₁, m₂, m₃)`?",
            options: ["(4, 4, 4)", "(5, 4, 4)", "(5, 5, 4)", "(4, 5, 4)"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: 'starts with `010`' needs an extra dead state if the prefix mismatches (e.g., first symbol is `1`).",
              "Correct! Starts-with needs `k + 2 = 5` (includes dead state); ends-with needs `k + 1 = 4`; contains needs `k + 1 = 4` (once matched, self-loop forever).",
              "Wrong: 'ends with `010`' never enters an unrecoverable state, so no dead state is required.",
              "Swaps starts-with and ends-with formulas."
            ],
            answer: "(5, 4, 4)",
            explanation: "For fixed pattern of length `k = 3`: starts-with adds a dead state (`3 + 2 = 5`), while ends-with and contains never become permanently dead (`3 + 1 = 4`)."
          },
          {
            id: "toc-q-dfa-2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Mod-k DFA",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the minimum number of states in a complete DFA over `Σ = {0, 1}` accepting all **non-empty** binary strings whose decimal value is divisible by `5` (leading zeros allowed)?",
            options: ["4", "5", "6", "10"],
            correctOptionIndex: 2,
            optionExplanations: [
              "4 cannot distinguish all 5 remainders mod 5 (`0, 1, 2, 3, 4`).",
              "5 states work only when **`ε` is accepted** as decimal 0; here `ε` is excluded, so the start state cannot be merged with accepting remainder-0 state `r₀`.",
              "Correct! Remainders `0,1,2,3,4` require 5 states (`r₀` accepting). Excluding `ε` forces a separate non-accepting start state `q_start` (with `q_start -0→ r₀, q_start -1→ r₁`), yielding **6 states**.",
              "10 unnecessarily duplicates states; remainders mod 5 suffice."
            ],
            answer: "6",
            explanation: "With `ε` accepted, 5 remainder states suffice. Because the question specifies **non-empty** strings (`ε ∉ L`), the start state must be non-accepting and cannot be merged with remainder-0 accepting state `r₀`, giving `5 + 1 = 6` states."
          },
          {
            id: "toc-q-dfa-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "DFA Complementation Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student draws a 4-state **partial** DFA (omitting the implicit dead state) for binary strings starting with `010`, then swaps accepting and non-accepting states to build the complement DFA. What goes wrong?",
            options: [
              "The complement still accepts `010` because the start state is flipped",
              "Strings starting with `1` are lost instead of accepted in the complement",
              "The resulting automaton becomes an NFA with ε-transitions",
              "Nothing goes wrong — omitting dead states preserves complementation"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Swapping F and Q−F correctly rejects `010` itself; the bug lies on the omitted dead transitions.",
              "Correct! In the original partial machine, strings like `\"1\"` or `\"00\"` crashed (went to the implicit non-final dead state). Without explicitly creating that dead state and turning it **final**, the complement still crashes/rejects them instead of accepting!",
              "Omitting transitions does not introduce ε-transitions or nondeterminism.",
              "Complementation by swapping `F` and `Q - F` is valid **only** on a **complete** (total) DFA."
            ],
            answer: "Strings starting with `1` are lost instead of accepted in the complement",
            explanation: "Swapping `F` and `Q - F` yields `L̄` only when `δ` is total. The omitted dead state of `L` must become an **accepting** trap state in `L̄` (giving 5 states in both `L` and `L̄`)."
          },
          {
            id: "toc-q-dfa-4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Myhill-Nerode Theorem",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many equivalence classes does the Myhill-Nerode relation `≡_L` have for `L = {a^n b^n : n ≥ 0}` over `Σ = {a, b}`?",
            options: ["0", "2", "Countably infinite", "Uncountably infinite"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Impossible: `L` is non-empty, so at least one class exists.",
              "2 would make `L` regular with a 2-state DFA, contradicting non-regularity.",
              "Correct! Every pair `a^i, a^j` (`i ≠ j`) is distinguished by suffix `b^i` (`a^i b^i ∈ L`, `a^j b^i ∉ L`), giving infinitely many classes (`[a^0], [a^1], [a^2], ...`), countable since `Σ*` is countable.",
              "Impossible: equivalence classes partition `Σ*`, which is countably infinite, so there can be at most `ℵ₀` classes."
            ],
            answer: "Countably infinite",
            explanation: "For all distinct `i, j ≥ 0`, `z = b^i` distinguishes `a^i` from `a^j`. Thus `≡_L` has infinitely many classes (proving `L` is non-regular), bounded above by `|Σ*| = ℵ₀`."
          },
          {
            id: "toc-q-dfa-5",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Moore vs Mealy Machines",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Moore machine outputs length `L_moore` and a Mealy machine outputs length `L_mealy` when fed an input string of length `12`. What are `(L_moore, L_mealy)`?",
            options: ["(12, 12)", "(13, 12)", "(12, 13)", "(13, 13)"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Misses the initial output emitted by the Moore machine's start state before reading input.",
              "Correct! A Moore machine emits one output in `q₀` plus one per input transition (`n + 1 = 13`); a Mealy machine emits strictly on transitions (`n = 12`).",
              "Reverses Moore and Mealy behavior.",
              "Mealy machines do not emit output on the start state before reading a symbol."
            ],
            answer: "(13, 12)",
            explanation: "In a Moore machine, `λ: Q → Δ`, so an input of length `n` traverses `n + 1` states and produces `n + 1` symbols. In a Mealy machine, `λ: Q × Σ → Δ`, producing exactly `n` symbols."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 3. NFA, ε-NFA & Subset Construction (2^n blowup!)
      // ----------------------------------------------------------------------
      {
        id: "toc-nfa-convert",
        title: "NFA, ε-NFA & Subset Construction (NFA → DFA)",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Finite Automata Conversion",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Subset construction, ε-closure, 2^n worst-case states, complement trap" },
          { exam: "TRE", priority: "Moderate", note: "NFA vs DFA equivalence and transition functions" },
          { exam: "SEBI", priority: "Low", note: "Conceptual nondeterminism" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "NFA", "Epsilon-NFA", "Subset Construction", "Powerset", "2^n States"],
        definition:
          "A **Nondeterministic Finite Automaton (NFA)** is a 5-tuple `M = (Q, Σ, δ, q₀, F)` where **`δ: Q × Σ → 2^Q`** returns a **set** of zero, one, or more next states. An **ε-NFA** further extends `δ` to **`Q × (Σ ∪ {ε}) → 2^Q`**, allowing spontaneous state jumps without consuming input. A string `w` is accepted iff **at least one** valid path from `q₀` ends in a state inside `F`.",
        whyItExists:
          "NFAs and ε-NFAs let us design compact machines for pattern matching and Thompson's RE→FA translation (making union, concatenation, and Kleene star trivial). Yet **DFA ≡ NFA ≡ ε-NFA** in expressive power—every NFA converts to an equivalent DFA via **Subset (Powerset) Construction**, at the potential cost of exponential state blowup.",
        howItWorks:
          "1. **ε-Closure (`ECLOSE(q)`)**: Set of all states reachable from `q` using **zero or more** `ε`-transitions. Always reflexive (`q ∈ ECLOSE(q)`) and transitive! For a set `S ⊆ Q`, `ECLOSE(S) = ⋃_{q ∈ S} ECLOSE(q)`.\n\n2. **Subset (Powerset) Construction Algorithm** (ε-NFA/NFA → DFA):\n   - **States `Q_D`**: subsets of `Q` (at most `2^{|Q|}` subsets; **only compute reachable subsets** via BFS/queue starting from `q_D0`!).\n   - **Start state `q_D0`**: `ECLOSE({q₀})` (or `{q₀}` for plain NFA).\n   - **Transition `δ_D(S, a)`**: **`ECLOSE( ⋃_{q ∈ S} δ(q, a) )`**. If the union is empty, transition goes to the dead state **`∅`** (which loops to `∅` on all `a ∈ Σ`).\n   - **Accepting states `F_D`**: **`{ S ∈ Q_D : S ∩ F ≠ ∅ }`** — a subset accepts if it contains **at least ONE** original accepting state!\n\n3. **Upper Bound & Tight `2^n` Blowup**:\n   - If an NFA has `n` states, the equivalent DFA has **at most `2^n` states** (and **at least 1** state; NOT `2^n - 1` when `∅` dead state is reachable, though often fewer than `2^n` after pruning unreachable sets).\n   - **Classic Tight Witness**: `L_k = {w ∈ {0,1}* : the k-th symbol from the right is 1}`:\n     - NFA needs **`k + 1` states** (loop on `0,1` at `q₀`, guess `1` to enter `q₁`, then `k - 1` steps on `0,1` to final `q_k`).\n     - Minimum DFA needs **EXACTLY `2^k` states** (must remember a sliding window of the last `k` symbols!).\n   - Notice for `n`-state NFA, worst-case DFA is `2^n` (e.g., if `n` states total and you check language `L_n` with `n` states—specifically `L_k` proves `k+1` NFA states blow up to `2^k`, and unary/binary variants reach `2^n`!).\n\n4. **Equivalence & ε-Elimination**:\n   - Converting ε-NFA → NFA (same state count `|Q|`): `δ'(q, a) = ECLOSE(δ(ECLOSE(q), a))`, and `q₀ ∈ F'` iff `ECLOSE(q₀) ∩ F ≠ ∅`.\n   - Hence **`L(DFA) = L(NFA) = L(ε-NFA) = Regular Languages`**.\n\n5. **Why Swapping `F` and `Q - F` FAILS on an NFA**: An NFA accepts `w` if *some* path ends in `F` (`∃` quantifier), so rejecting `w` requires *ALL* paths to end in `Q - F` (`∀` quantifier). Swapping `F` gives \"*some* path ends in `Q - F`\", which can accept strings already in `L` and fail to give `L̄`! To complement an NFA, **always convert to a complete DFA first**, then swap `F_D` and `Q_D - F_D`.",
        keyDetails: [
          "**`ε-closure` always includes itself**: `q ∈ ECLOSE(q)` always holds (0 `ε`-moves). Forget this and every ε-NFA→DFA conversion fails.",
          "**Acceptance rule in Subset Construction**: `S ∈ F_D ⇔ S ∩ F ≠ ∅` (even ONE final NFA state makes the subset accepting!).",
          "**Worst-case states**: An `n`-state NFA yields at most **`2^n`** DFA states (including `∅` if reachable); an `n`-state ε-NFA→NFA keeps the **same `n` states**.",
          "**Classic `2^k` blowup**: `k`-th symbol from the right is `1` → NFA has **`k + 1`** states; minimum DFA has **`2^k`** states.",
          "**No direct NFA complement**: Swapping `F` and `Q - F` in an NFA does **NOT** yield `L̄` — convert to a complete DFA first!",
          "**Dead state `∅`**: In subset construction, missing transitions accumulate into the empty subset `∅`, which acts as the DFA's dead/trap state.",
          "**NFA concatenation/union compactness**: Union of `m`- and `n`-state NFAs needs only `m + n + 1` ε-NFA states (vs `m × n` for DFA product!)."
        ],
        workedExample: {
          title: "Subset Construction for NFA Accepting Strings Ending in \"01\"",
          scenario:
            "NFA `N`: `Q = {q0, q1, q2}`, `q0` start, `F = {q2}`. Transitions: `δ(q0, 0) = {q0, q1}`, `δ(q0, 1) = {q0}`, `δ(q1, 1) = {q2}` (all others `∅`). Convert `N` to its equivalent reachable DFA.",
          expectedOutcome:
            "Theoretical max = `2^3 = 8` subsets. Reachable subsets starting from `{q0}`:\n1. `{q0}`: on `0 → {q0,q1}`, on `1 → {q0}` (non-final).\n2. `{q0, q1}`: on `0 → {q0,q1}`, on `1 → {q0,q2}` (non-final).\n3. `{q0, q2}`: on `0 → {q0,q1}`, on `1 → {q0}` (**FINAL**, since `q2 ∈ F`).\nResult: **3 reachable DFA states** (5 subsets unreachable, no `∅` needed!)."
        },
        visual: {
          title: "Subset Construction: 3-State NFA → 3-State Reachable DFA (Ends in \"01\")",
          caption: "Out of 2³ = 8 theoretical powerset states, lazy BFS exploration from {q0} discovers only 3 reachable DFA states.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Original NFA (δ: Q × Σ → 2^Q)",
            beforeHeaders: ["State", "on 0", "on 1", "Accept?"],
            beforeRows: [
              ["-> q0", "{q0, q1}", "{q0}", "No"],
              ["q1", "∅", "{q2}", "No"],
              ["*q2", "∅", "∅", "Yes"]
            ],
            afterTitle: "Converted Reachable DFA (3 of 8 subsets)",
            afterTables: [
              {
                name: "DFA States = Reachable Subsets (F_D = {S : q2 ∈ S})",
                headers: ["Subset State", "on 0", "on 1", "Accept?"],
                rows: [
                  ["-> {q0}", "{q0, q1}", "{q0}", "No"],
                  ["{q0, q1}", "{q0, q1}", "{q0, q2}", "No"],
                  ["*{q0, q2}", "{q0, q1}", "{q0}", "Yes"]
                ]
              }
            ]
          },
          components: [
            { label: "Start {q0}", desc: "Without ε-transitions, start subset is simply {q0}." },
            { label: "Split {q0, q1}", desc: "Nondeterministic guess on 0 tracks both staying in q0 and advancing to q1 simultaneously." },
            { label: "Accept {q0, q2}", desc: "Marked accepting because {q0, q2} ∩ {q2} = {q2} ≠ ∅." }
          ],
          walkthroughSteps: [
            "Initialize queue with start subset A = {q0}.",
            "Compute δ_D(A, 0) = δ(q0, 0) = {q0, q1} (new state B); δ_D(A, 1) = {q0} (state A).",
            "Process B = {q0, q1}: on 0 → {q0,q1} ∪ ∅ = B; on 1 → {q0} ∪ {q2} = {q0, q2} (new state C).",
            "Process C = {q0, q2}: on 0 → {q0,q1} = B; on 1 → {q0} = A. Queue empty!",
            "Mark C final since it contains q2. Check: 3 reachable states match exact min DFA (k + 1 = 3)."
          ]
        },
        extraVisuals: [
          {
            title: "Original 3-State NFA for Strings Ending in \"01\"",
            caption: "Nondeterminism lets q0 self-loop on 0,1 while simultaneously branching on 0 toward q1 → q2.",
            spec: {
              kind: "graph",
              directed: true,
              viewBoxWidth: 540,
              viewBoxHeight: 165,
              nodes: [
                { id: "q0", x: 110, y: 85, label: "q0", sub: "start · loop 0,1", highlight: "accent" },
                { id: "q1", x: 275, y: 85, label: "q1", sub: "saw 0" },
                { id: "q2", x: 435, y: 85, label: "q2", sub: "accept (01)", highlight: "success" }
              ],
              edges: [
                { from: "q0", to: "q1", weight: "0", highlight: true },
                { from: "q1", to: "q2", weight: "1", highlight: true }
              ]
            },
            components: [
              { label: "q0", desc: "Always active; nondeterministically guesses when the final '01' suffix begins." },
              { label: "q1 → q2", desc: "Matches '1' immediately after the guessed '0' and accepts if input ends." }
            ],
            walkthroughSteps: [
              "Wait in q0 while reading any prefix of 0s and 1s.",
              "On '0', split into two branches: stay in q0 OR guess this '0' starts the ending '01'.",
              "On '1', the branch in q1 enters accepting state q2; if more input follows, that branch dies while q0 survives."
            ]
          }
        ],
        comparisonTable: {
          title: "DFA vs NFA vs ε-NFA",
          headers: ["Property", "DFA", "NFA", "ε-NFA"],
          rows: [
            ["Transition Function `δ`", "`Q × Σ → Q` (total)", "`Q × Σ → 2^Q`", "`Q × (Σ ∪ {ε}) → 2^Q`"],
            ["Next states per `(q, a)`", "Exactly `1`", "`0, 1, or many`", "`0, 1, or many` (incl. `ε`)"],
            ["Dead state required?", "Yes (for total `δ`)", "No (empty set `∅`)", "No"],
            ["Accepting condition", "`δ̂(q₀, w) ∈ F`", "`δ̂(q₀, w) ∩ F ≠ ∅`", "`δ̂(q₀, w) ∩ F ≠ ∅`"],
            ["Flipping `F ↔ Q - F` gives `L̄`?", "**Yes** (complete DFA)", "**No** (WRONG!)", "**No** (WRONG!)"],
            ["Expressive power", "Regular Languages", "Regular Languages", "Regular Languages"],
            ["Min states for `k`-th from right = 1", "`2^k`", "`k + 1`", "`k + 1`"]
          ]
        },
        examples: [
          {
            title: "Subset Construction in Python (with ε-closure)",
            description: "Converts an arbitrary ε-NFA into its equivalent reachable DFA using BFS powerset construction.",
            language: "python",
            code: `def eclose(states, eps_edges):
    stack = list(states)
    res = set(states)
    while stack:
        q = stack.pop()
        for nxt in eps_edges.get(q, ()):
            if nxt not in res:
                res.add(nxt)
                stack.append(nxt)
    return frozenset(res)

def nfa_to_dfa(start, finals, alpha, trans, eps_edges):
    q0 = eclose({start}, eps_edges)
    seen = {q0}
    queue = [q0]
    dfa = {}
    while queue:
        S = queue.pop(0)
        dfa[S] = {}
        for a in alpha:
            moved = set()
            for q in S:
                moved |= trans.get((q, a), set())
            nxt = eclose(moved, eps_edges)
            dfa[S][a] = nxt
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    dfa_finals = {S for S in seen if S & finals}
    return q0, dfa, dfa_finals

# NFA for strings ending in "01"
q0, dfa, finals = nfa_to_dfa(
    start="q0",
    finals={"q2"},
    alpha=["0", "1"],
    trans={("q0","0"):{"q0","q1"}, ("q0","1"):{"q0"}, ("q1","1"):{"q2"}},
    eps_edges={},
)
print("Reachable DFA states:", len(dfa))
for S, row in dfa.items():
    tag = "*" if S in finals else " "
    print(f"{tag}{sorted(S)} -> 0:{sorted(row['0'])}, 1:{sorted(row['1'])}")`,
            output: `Reachable DFA states: 3
 ['q0'] -> 0:['q0', 'q1'], 1:['q0']
 ['q0', 'q1'] -> 0:['q0', 'q1'], 1:['q0', 'q2']
*['q0', 'q2'] -> 0:['q0', 'q1'], 1:['q0']`
          }
        ],
        prosCons: {
          advantages: [
            "Compact specification (`k + 1` vs `2^k` states) and trivial modular composition via `ε`-transitions",
            "Direct target of Thompson's Regex → FA compiler front-end"
          ],
          disadvantages: [
            "Worst-case exponential `O(2^n)` conversion to DFA during subset construction",
            "Cannot be complemented directly by swapping final and non-final states"
          ],
          useCases: [
            "Regex engine compilation (Thompson NFA simulation or lazy DFA caching)",
            "Teaching equivalence of nondeterminism and determinism for regular languages"
          ]
        },
        examPoints: [
          "**`DFA = NFA = ε-NFA`** in language power — nondeterminism adds **succinctness (`2^k` savings)**, NOT extra languages!",
          "An `n`-state NFA converts to a DFA with **at most `2^n` states** (may be fewer when unreachable subsets are pruned).",
          "**Classic blowup**: `{w ∈ {0,1}* : k-th symbol from right is 1}` has NFA **`k + 1`** states and min DFA **`2^k`** states.",
          "In subset construction: `S ∈ F_D` iff **`S ∩ F ≠ ∅`** (at least one accepting NFA state).",
          "Swapping `F` and `Q - F` on an NFA **DOES NOT** produce the complement language `L̄`!"
        ],
        relatedConceptIds: ["toc-dfa", "toc-regex-laws", "toc-pda-convert"],
        quickRevision: [
          {
            id: "toc-q-nfa-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "2^n Worst-Case Blowup",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let `L = {w ∈ {0, 1}* | the 4th symbol from the right end of w is 1}`. What are the minimum numbers of states in an NFA and in a complete DFA accepting `L`?",
            options: ["NFA: 4, DFA: 16", "NFA: 5, DFA: 16", "NFA: 5, DFA: 32", "NFA: 4, DFA: 8"],
            correctOptionIndex: 1,
            optionExplanations: [
              "NFA needs 1 start loop state plus 4 shift states = 5 states, not 4.",
              "Correct! NFA guesses the 4th-from-right `1` (`q0 → q1 → q2 → q3 → q4`, **5 states**). The minimum DFA must remember the exact last 4 bits (`2^4 = 16` states).",
              "32 is `2^5`, overcounting because `q0` only shifts in new bits and doesn't expand the 4-bit window.",
              "8 is `2^3`, sufficient for 3rd from right, not 4th."
            ],
            answer: "NFA: 5, DFA: 16",
            explanation: "For the `k`-th symbol from the right being `1`, the NFA needs `k + 1` states (`4 + 1 = 5`) and every distinct `k`-bit suffix is Myhill-Nerode inequivalent, forcing `2^k = 2^4 = 16` DFA states."
          },
          {
            id: "toc-q-nfa-2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "NFA Complement Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If `N = (Q, Σ, δ, q₀, F)` is an NFA accepting `L`, what language does `N' = (Q, Σ, δ, q₀, Q - F)` generally accept?",
            options: [
              "Always `L̄` (the complement of `L`)",
              "Always `L` itself",
              "Neither `L` nor `L̄` in general (it may overlap with `L`)",
              "Always `∅`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Only true for complete **DFAs**, never guaranteed for NFAs because multiple parallel paths exist.",
              "Not always `L` — strings with all paths inside `F` are lost.",
              "Correct! If a string `w` has one path ending in `F` and another ending in `Q - F`, **both** `N` and `N'` accept `w`! If `w` has zero paths (dies), **neither** accepts `w`!",
              "Clearly false whenever any non-final state is reachable."
            ],
            answer: "Neither `L` nor `L̄` in general (it may overlap with `L`)",
            explanation: "NFA acceptance uses existential quantification (`∃` path to `F`). Flipping `F` yields `∃` path to `Q - F`, which is NOT the logical negation (`∀` paths end outside `F`)."
          },
          {
            id: "toc-q-nfa-3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Subset Construction",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An NFA has 4 states `{q0, q1, q2, q3}` with `F = {q3}`. During subset construction, which statement about the resulting DFA is ALWAYS true?",
            options: [
              "It has at least 16 states",
              "A subset `S` is accepting iff `S = {q3}`",
              "A subset `S` is accepting iff `q3 ∈ S`",
              "The empty subset `∅` must be marked accepting"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "16 = `2^4` is the **maximum** (upper bound), not minimum! Often far fewer subsets are reachable.",
              "Wrong: subsets like `{q0, q3}` or `{q1, q2, q3}` also have an accepting NFA computation path.",
              "Correct! By definition `F_D = {S ∈ Q_D : S ∩ F ≠ ∅}`. Since `F = {q3}`, that reduces to `q3 ∈ S`.",
              "`∅ ∩ F = ∅`, so `∅` is the non-accepting dead state."
            ],
            answer: "A subset `S` is accepting iff `q3 ∈ S`",
            explanation: "Subset state `S` holds all NFA states reachable by reading the prefix so far. The NFA accepts iff at least one of them is in `F` (`S ∩ F ≠ ∅`)."
          },
          {
            id: "toc-q-nfa-4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "ε-Closure",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In an ε-NFA with `q0 -ε→ q1`, `q1 -ε→ q2`, `q1 -a→ q3`, `q3 -ε→ q4`, what is `ECLOSE(δ(ECLOSE(q0), a))`?",
            options: ["`{q3}`", "`{q3, q4}`", "`{q0, q1, q2, q3, q4}`", "`{q1, q3, q4}`"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Forgets the trailing ε-transition `q3 -ε→ q4`.",
              "Correct! `ECLOSE(q0) = {q0, q1, q2}`; on `a`, only `q1` transitions → `{q3}`; trailing `ECLOSE({q3}) = {q3, q4}`.",
              "Incorrectly retains states reached before consuming symbol `a`.",
              "`q1` is not reachable from `q3` via ε-moves."
            ],
            answer: "`{q3, q4}`",
            explanation: "Step 1: `ECLOSE(q0) = {q0, q1, q2}`. Step 2: move on `a` from `{q0, q1, q2}` gives `{q3}`. Step 3: `ECLOSE({q3}) = {q3, q4}`."
          },
          {
            id: "toc-q-nfa-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Power of Nondeterminism",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A)**: Every language accepted by an ε-NFA can be accepted by a DFA.\n**Reason (R)**: Every subset of a finite state set `Q` is finitely representable, and `2^{|Q|}` is finite.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Subset construction directly tracks subsets of `Q`; because `2^Q` is finite, the resulting deterministic machine still has finitely many states.",
              "R directly explains why powerset construction terminates in a valid finite automaton.",
              "R is clearly true: for finite `|Q| = n`, `|2^Q| = 2^n < ∞`.",
              "Both statements are true (Kleene / Rabin–Scott equivalence theorem)."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A",
            explanation: "Rabin–Scott subset construction simulates all nondeterministic states in parallel by making each subset of `Q` a single DFA state. Because `|Q|` is finite, `|2^Q| = 2^{|Q|}` is also finite."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 4. Regular Expressions, Identities & Arden's Theorem
      // ----------------------------------------------------------------------
      {
        id: "toc-regex-laws",
        title: "Regular Expressions, Identities & Arden's Theorem",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Regular Expressions",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Arden's theorem, ε ∉ P trap, RE identity true/false MCQs" },
          { exam: "TRE", priority: "Moderate", note: "FA↔RE equivalence and algebraic identities" },
          { exam: "SEBI", priority: "Low", note: "Practical regex pattern matching concepts" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "Regular Expression", "Arden's Theorem", "Identities", "Kleene's Theorem", "State Elimination"],
        definition:
          "A **Regular Expression (RE)** inductively defines a regular language over `Σ`: base expressions `∅`, `ε`, and `a ∈ Σ`; recursive rules union (`R + S`), concatenation (`RS`), and Kleene star (`R*`). **Arden's Theorem** states that for regular expressions `P` and `Q` over `Σ`, the equation **`R = Q + RP`** has the **unique** solution **`R = QP*`** provided **`ε ∉ P`** (similarly `R = Q + PR` has unique solution `P*Q` if `ε ∉ P`).",
        whyItExists:
          "Regular expressions offer a declarative algebraic syntax for specifying token patterns (`grep`, lexers, input validators), while **Arden's Theorem** and **State Elimination** mechanically translate any Finite Automaton into an equivalent closed-form regex—and **Kleene's Theorem** guarantees `RE ≡ FA`.",
        howItWorks:
          "1. **Operator Precedence** (highest to lowest): **Parentheses `()`** > **Kleene Star `*` / `+`** > **Concatenation (juxtaposition)** > **Union `+` (`|`)**. So `a + bc*` means `a + (b(c*))`.\n\n2. **Core Algebraic Identities**:\n   - **Identities & Annihilators**: `∅ + R = R + ∅ = R`, `εR = Rε = R`, `∅R = R∅ = ∅`.\n   - **Idempotence**: `R + R = R`.\n   - **Star Absorption**: `(R*)* = R*`, `R* R* = R*`, `ε + R* = R*`, `ε + RR* = ε + R*R = R*`, `(R + ε)* = R*`.\n   - **Shift / Pull Rule**: `R(SR)* = (RS)*R` (super useful in GATE simplification!).\n   - **Sum-Star Equivalences**: `(P + Q)* = (P*Q*)* = (P* + Q*)* = (P*Q)*P* = P*(QP*)*`.\n   - **Modular Decomposition**: `R* = (R^k)*(ε + R + R² + ... + R^{k-1})` (e.g., `(a)* = (aa)*(ε + a)`).\n   - **Caution (NOT commutative)**: `RS ≠ SR` in general; `(ab)* ≠ (ba)*`! (First ends in `b`, second ends in `a`!)\n\n3. **Arden's Theorem (FA → RE)**:\n   - Preconditions: **NO `ε`-transitions**, and **single start state `q₁`** (add transitions cleanly).\n   - Write one equation per state **`q_i`** listing all **incoming** edges: `q_i = Σ_j (q_j · a_{j→i})`, adding **`+ ε`** to the **start state** equation (`q₁`).\n   - Repeatedly eliminate variables using substitution and **`R = Q + RP ⇒ R = QP*`** (remember order: coefficient **on the right** gives `QP*`; **on the left** gives `P*Q`!).\n   - Final regex = sum of equations of all accepting states `F`.\n   - **Why `ε ∉ P` is mandatory**: If `ε ∈ P`, then `R = Q + R(ε + P')` is satisfied by **`(Q + X)P*`** for *every* arbitrary regex `X` — infinitely many solutions! (E.g., `R = a + Rε` is solved by `a`, `a+b`, and `Σ*`!)\n\n4. **State Elimination Method (works even with ε-edges!)**: Add a new unique start `q_s` (with `q_s -ε→ q₀`) and unique final `q_f` (all old `F -ε→ q_f`). Eliminate internal states `q_k` one by one: for every incoming `i → q_k` (label `R₁`), loop `q_k → q_k` (`R₂`), outgoing `q_k → j` (`R₃`), and direct `i → j` (`R₄`), replace `i → j` with **`R₄ + R₁ R₂* R₃`**. When only `q_s → q_f` remains, that edge label is the RE!\n\n5. **Kleene's Theorem**: A language is regular **iff** it is denoted by some RE **iff** accepted by a DFA/NFA/ε-NFA (RE → ε-NFA uses **Thompson's Construction**).",
        keyDetails: [
          "**Precedence**: `*` binds tightest, then concatenation, then `+`. So `0 + 10*` = `0 + (1(0*))`.",
          "**Arden's precondition**: `R = Q + RP ⇒ R = QP*` is **UNIQUE iff `ε ∉ P`**. Always check whether `ε ∈ L(P)` before trusting uniqueness!",
          "**Left vs Right Arden**: `R = Q + RP ⇒ QP*` (right recursion → star on right), whereas `R = Q + PR ⇒ P*Q` (left recursion → star on left). Mixing them swaps language order!",
          "**Non-commutativity**: `P* + Q* ≠ (P + Q)*` and `(PQ)* ≠ (QP)*`, yet **`P(QP)* = (PQ)*P`** IS always true!",
          "**Empty star trap**: `∅* = ε`, so `∅* R = εR = R`, while `∅R = ∅` and `∅+ = ∅`.",
          "**State Elimination formula**: Bypassing state `q_k` updates edge `(i, j)` to `R_ij + R_ik (R_kk)* R_kj` — works directly even on NFAs with `ε`-moves.",
          "**Even/odd counts**: Regex for even number of `0`s over `{0, 1}` is **`(1 + 01*0)*`** (equivalently `1*(01*01*)*`)."
        ],
        workedExample: {
          title: "Solving a 2-State FA Using Arden's Theorem (Even Number of 0s)",
          scenario:
            "FA has states `q0` (start & final, even 0s) and `q1` (odd 0s). Transitions: `q0 -1→ q0`, `q0 -0→ q1`, `q1 -0→ q0`, `q1 -1→ q1`. Derive the regex for `L(M)` via Arden's theorem.",
          expectedOutcome:
            "Incoming equations:\n1. `q0 = ε + q0·1 + q1·0`\n2. `q1 = q0·0 + q1·1`\nSolve (2) with Arden (`Q = q0·0`, `P = 1`, `ε ∉ {1}`): **`q1 = q0·01*`**.\nSubstitute into (1): `q0 = ε + q0·1 + q0·01*0 = ε + q0(1 + 01*0)`.\nApply Arden (`Q = ε`, `P = 1 + 01*0`, `ε ∉ P`): **`q0 = ε(1 + 01*0)* = (1 + 01*0)*`**."
        },
        visual: {
          title: "Arden's Theorem Step-by-Step Reduction (Even 0s DFA)",
          caption: "Eliminate non-start variables by right-factoring R = Q + RP into R = QP* (valid uniquely since ε ∉ P).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1 · Write Incoming Equations",
                statusNote: "Add + ε only to start state q0",
                cells: [
                  { label: "q0 = ε + q0·1 + q1·0", highlight: "accent" },
                  { label: "q1 = q0·0 + q1·1", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Step 2 · Apply Arden to q1",
                statusNote: "ε ∉ {1} → unique solution",
                cells: [
                  { label: "Q = q0·0, P = 1", highlight: "warn" },
                  { label: "q1 = q0·01*", highlight: "success" }
                ]
              },
              {
                stepTitle: "Step 3 · Substitute q1 into q0 & Factor",
                statusNote: "Group all q0 terms on the right",
                cells: [
                  { label: "q0 = ε + q0(1 + 01*0)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Step 4 · Final Arden Solve (Accept State q0)",
                statusNote: "ε ∉ L(1 + 01*0)",
                cells: [
                  { label: "L(M) = q0 = (1 + 01*0)*", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Incoming Edges", desc: "Arden equations collect arrows INTO each state; + ε seeds the start state." },
            { label: "Elimination Order", desc: "Solve non-final/helper states first (q1), substitute backward until only accepting state remains." },
            { label: "ε ∉ P Check", desc: "Both P = 1 and P = 1 + 01*0 exclude ε, guaranteeing uniqueness." }
          ],
          walkthroughSteps: [
            "List every incoming transition for q0 (plus ε since q0 is start) and q1.",
            "Match q1 = q0·0 + q1·1 against R = Q + RP to extract q1 = q0·01*.",
            "Plug q1 into q0 and factor out q0 on the left: q0 = ε + q0(1 + 01*0).",
            "Apply Arden once more to obtain (1 + 01*0)*, which accepts all strings with an even count of 0s (including ε and 1*)."
          ]
        },
        extraVisuals: [
          {
            title: "Kleene's Equivalence Cycle (Regular Languages)",
            caption: "All four formalisms describe the exact same language family: Type 3 Regular Languages.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "re", title: "Regular Expression", subtitle: "Declarative syntax", items: ["(1 + 01*0)*"], tone: "accent" },
                { id: "enfa", title: "ε-NFA", subtitle: "Thompson's rules", items: ["Modular O(|R|)"], tone: "warn" },
                { id: "dfa", title: "Minimal DFA", subtitle: "Subset + Partition", items: ["O(|w|) match"], tone: "success" }
              ],
              links: [
                { from: "re", to: "enfa", label: "Thompson's Construction" },
                { from: "enfa", to: "dfa", label: "ε-closure + Subset" },
                { from: "dfa", to: "re", label: "Arden / State Elim." }
              ]
            },
            components: [
              { label: "RE → ε-NFA", desc: "Linear-size modular build using ε-bridges for +, ·, and *." },
              { label: "ε-NFA → DFA", desc: "Determinizes via powerset construction; worst case 2^n states." },
              { label: "DFA → RE", desc: "Arden's theorem or state elimination yields a closed-form regex." }
            ],
            walkthroughSteps: [
              "Start with any regex and recursively build ε-NFA fragments via Thompson's Construction.",
              "Collapse ε-moves and determinize with subset construction, then minimize with partition refinement.",
              "Recover an algebraic regex from any FA using Arden's theorem or state elimination."
            ]
          }
        ],
        comparisonTable: {
          title: "High-Yield Regex Identities: TRUE vs FALSE (GATE Traps)",
          headers: ["Identity Claim", "Valid?", "Proof / Counterexample"],
          rows: [
            ["`(P + Q)* = (P*Q*)*`", "**TRUE**", "Both generate all concatenations of `P` and `Q` blocks"],
            ["`(P + Q)* = P* + Q*`", "**FALSE**", "`PQ` is on LHS, missing from RHS"],
            ["`P(QP)* = (PQ)*P`", "**TRUE**", "Both match `P, PQP, PQPQP, ...`"],
            ["`(PQ)* = (QP)*`", "**FALSE**", "`PQ` is on LHS, not on RHS (when `P ≠ Q`)"],
            ["`(R + ε)* = R*`", "**TRUE**", "`ε` adds no new strings under Kleene closure"],
            ["`∅* = ε`", "**TRUE**", "Zero repetitions of empty language = `{ε}`"],
            ["`∅+ = ε`", "**FALSE**", "`∅+ = ∅`, which does NOT contain `ε`"],
            ["`R + R* = R*`", "**TRUE**", "`R ⊆ R*` always"],
            ["`R = Q + RP ⇒ R = QP*`", "**TRUE iff `ε ∉ P`**", "If `ε ∈ P`, `(Q + X)P*` solves it for ANY `X`"]
          ]
        },
        examples: [
          {
            title: "Validating Equivalent vs Trap Regex Identities in Python",
            description: "Exhaustively tests binary strings up to length 6 to confirm our Arden's theorem regex matches exact even-0 parity and exposes classic false identities.",
            language: "python",
            code: `import re
from itertools import product

all_strs = ["".join(p) for n in range(7) for p in product("01", repeat=n)]

# Verify Arden's theorem output: (1 + 01*0)* == even number of 0s
arden_re = re.compile(r"(1|01*0)*")
ok = all((arden_re.fullmatch(s) is not None) == (s.count("0") % 2 == 0) for s in all_strs)
print("Arden regex matches even-0s (len <= 6):", ok)

# Test identity: (a+b)* vs (a*b*)* vs a*+b*
ab_strs = ["".join(p) for n in range(5) for p in product("ab", repeat=n)]
r1 = re.compile(r"(a|b)*")
r2 = re.compile(r"(a*b*)*")
r3 = re.compile(r"a*|b*")
print("(a+b)* == (a*b*)*:", all(bool(r1.fullmatch(s)) == bool(r2.fullmatch(s)) for s in ab_strs))
print("(a+b)* == a*+b*:  ", all(bool(r1.fullmatch(s)) == bool(r3.fullmatch(s)) for s in ab_strs))
print("Counterexample 'ab' in a*+b*:", bool(r3.fullmatch("ab")))`,
            output: `Arden regex matches even-0s (len <= 6): True
(a+b)* == (a*b*)*: True
(a+b)* == a*+b*:   False
Counterexample 'ab' in a*+b*: False`
          }
        ],
        prosCons: {
          advantages: [
            "Concise algebraic representation ideal for pattern specs and compiler token rules",
            "Arden's theorem and state elimination provide mechanical FA→RE conversion"
          ],
          disadvantages: [
            "Carelessly dropping parentheses or `ε ∉ P` breaks equivalence",
            "Converted regexes can grow exponentially large compared to the source DFA"
          ],
          useCases: [
            "Lex/Flex tokenizers, log search (`grep -E`), URL/email validation",
            "Exam FA-to-RE derivations and identity equivalence proofs"
          ]
        },
        examPoints: [
          "Arden's theorem: **`R = Q + RP ⇒ R = QP*`** has a **unique** solution **iff `ε ∉ P`**.",
          "Direction trap: `R = Q + RP` → `QP*`; **`R = Q + PR` → `P*Q`**!",
          "Always true: `(P+Q)* = (P*Q*)* = (P*+Q*)*`, `P(QP)* = (PQ)*P`, `(R*)* = R*`, `∅* = ε`.",
          "Always false in general: `(P+Q)* = P*+Q*`, `(PQ)* = (QP)*`, `∅+ = ε`, `RS = SR`.",
          "Regex for even 0s over `{0,1}`: **`(1 + 01*0)*`** (equivalently `1*(01*01*)*`)."
        ],
        relatedConceptIds: ["toc-math-foundations", "toc-dfa", "toc-nfa-convert"],
        quickRevision: [
          {
            id: "toc-q-re-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Arden's Theorem",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the FA equations `q0 = ε + q0·a + q1·b` and `q1 = q0·b`, where `q1` is the sole accepting state. Using Arden's theorem, what regular expression denotes `L(M)`?",
            options: ["`(a + bb)*b`", "`b(a + bb)*`", "`(a + b)*b`", "`a*b(bb)*`"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Substitute `q1 = q0·b` into `q0`: `q0 = ε + q0(a + bb)` → `q0 = (a + bb)*`. Hence accepting state `q1 = q0·b = (a + bb)*b`.",
              "Reverses left/right factor order — `b` must appear at the END (since `q1 = q0·b`), not the start!",
              "`(a + b)*b` falsely accepts `\"bb\"`, which ends in non-accepting state `q0` (`q0 -b→ q1 -b→ q0`).",
              "Rejects `\"bab\"` which IS accepted (`q0 -b→ q1 -b→ q0 -a→ q0 -b→ q1`)."
            ],
            answer: "`(a + bb)*b`",
            explanation: "Plug `q1 = q0·b` into `q0` to get `q0 = ε + q0(a + bb)`. Since `ε ∉ {a, bb}`, Arden gives `q0 = (a + bb)*`, so `L(M) = q1 = (a + bb)*b` (all strings with an **odd** count of `b`s ending in `b`!)."
          },
          {
            id: "toc-q-re-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Arden's Theorem Precondition",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For the equation `R = Q + RP`, when does `R = QP*` FAIL to be the **unique** solution?",
            options: [
              "When `Q = ∅`",
              "When `P = ∅`",
              "When `ε ∈ L(P)`",
              "When `R` appears more than once in `Q`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "If `Q = ∅` and `ε ∉ P`, `R = ∅·P* = ∅` IS the unique solution!",
              "If `P = ∅`, then `ε ∉ ∅`, and `R = Q·∅* = Q·ε = Q` IS uniquely solved.",
              "Correct! If `ε ∈ L(P)`, then any language `R = (Q + X)P*` (for arbitrary `X`) satisfies `Q + RP = R`, producing infinitely many solutions!",
              "Arden assumes `Q` and `P` are free of `R`; even then, the theorem's signature failure condition is `ε ∈ P`."
            ],
            answer: "When `ε ∈ L(P)`",
            explanation: "Arden's theorem guarantees uniqueness **if and only if `P` does not contain `ε`**. For example, `R = a + R(ε + b)` is solved by `ab*`, `(a+c)b*`, and `Σ*`."
          },
          {
            id: "toc-q-re-3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Regex Identities",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following regular expression identities is **FALSE** in general?",
            options: [
              "`(R + S)* = (R* S*)*`",
              "`R(SR)* = (RS)*R`",
              "`(RS)* = (SR)*`",
              "`(R* + ε)* = R*`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "True: both match any finite concatenation of strings from `R` and `S`.",
              "True: both yield `R, RSR, RSRSR, ...` (alternating starting and ending with `R`).",
              "FALSE! With `R = a, S = b`, `\"ab\" ∈ (ab)*` but `\"ab\" ∉ (ba)*`.",
              "True: adding `ε` inside Kleene closure changes nothing."
            ],
            answer: "`(RS)* = (SR)*`",
            explanation: "Because concatenation is non-commutative, `(ab)* = {ε, ab, abab, ...}` differs from `(ba)* = {ε, ba, baba, ...}`."
          },
          {
            id: "toc-q-re-4",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Left vs Right Arden",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A candidate solves the left-recursive language equation `R = a + bR` as `R = ab*`. What is the correct solution?",
            options: [
              "`ab*` is actually correct",
              "`b*a`",
              "`(ab)*`",
              "`a*b`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`ab*` generates `a, ab, abb, ...`, whereas `R = a + bR` expands to `a, ba, bba, ...`!",
              "Correct! Expanding `R = a + b(a + b(a + ...))` gives `a + ba + bba + ... = b*a` (left-coefficient `P = b` yields `P*Q`).",
              "`(ab)*` includes `ε`, which is not in `R`.",
              "`a*b` ends in `b`, while every string in `R` ends in `a`."
            ],
            answer: "`b*a`",
            explanation: "Right recursion (`R = Q + RP`) gives `QP*`, while left recursion (`R = Q + PR`) gives **`P*Q`**. Here `Q = a, P = b ⇒ R = b*a`."
          },
          {
            id: "toc-q-re-5",
            type: "Output-Based",
            difficulty: "Beginner",
            subtopic: "Regex Language Matching",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which language over `Σ = {0, 1}` is matched by the regular expression **`(0 + 1)*01(0 + 1)*`**?",
            options: [
              "Strings ending with `01`",
              "Strings starting with `01`",
              "Strings containing `01` as a substring",
              "Strings with equal counts of `0` and `1`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Ends with `01` would be `(0 + 1)*01` (no trailing `(0 + 1)*`).",
              "Starts with `01` would be `01(0 + 1)*` (no leading `(0 + 1)*`).",
              "Correct! Arbitrary prefix `(0+1)*`, followed by literal `01`, followed by arbitrary suffix `(0+1)*` = all strings containing substring `01`.",
              "Equal counts of `0` and `1` is non-regular and cannot be written as any regex!"
            ],
            answer: "Strings containing `01` as a substring",
            explanation: "Wrapping a pattern `p` in `Σ* p Σ*` matches every string containing `p` anywhere as a contiguous substring."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 5. Regular Languages: Closure Properties & Pumping Lemma
      // ----------------------------------------------------------------------
      {
        id: "toc-reg-pumping",
        title: "Regular Closure Properties & Pumping Lemma",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Regularity Proofs & Closure",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Closure traps (infinite union, subset, quotient), PL game, decoy regular languages" },
          { exam: "TRE", priority: "Moderate", note: "Standard non-regular examples and closure properties" },
          { exam: "SEBI", priority: "Low", note: "Recognizing limits of regexes (e.g., nested tags/parentheses)" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "Pumping Lemma", "Closure Properties", "Non-Regular", "a^n b^n", "Palindromes", "Primes"],
        definition:
          "The **Pumping Lemma for Regular Languages** states: if `L` is regular, there exists a pumping length `p ≥ 1` such that **every** string `w ∈ L` with `|w| ≥ p` can be split into `w = xyz` satisfying: **(1) `|xy| ≤ p`**, **(2) `|y| ≥ 1`**, and **(3) `xy^i z ∈ L` for ALL integers `i ≥ 0`**. Intuitively, any DFA with `p` states reading `≥ p` symbols **must revisit a state** (Pigeonhole Principle), creating a loop `y` that can be deleted (`i = 0`) or repeated (`i ≥ 2`).",
        whyItExists:
          "DFAs cannot count unboundedly, so many natural languages (`{a^n b^n}`, balanced HTML/parentheses, palindromes, prime lengths) are **not regular**. In exams, the Pumping Lemma and closure properties are the two standard tools to prove **non-regularity**—and to catch **regular decoys** masquerading as non-regular!",
        howItWorks:
          "1. **How to Apply the Pumping Lemma (Adversarial 4-Step Proof by Contradiction)**:\n   - **Step 1**: Assume for contradiction that `L` is regular; the **adversary** gives you an arbitrary `p ≥ 1`.\n   - **Step 2**: **You** choose a clever string `w ∈ L` with `|w| ≥ p` (usually expressed in terms of `p`, e.g., `a^p b^p` or `a^q` where prime `q ≥ p`).\n   - **Step 3**: The **adversary** picks *ANY* split `w = xyz` obeying `|xy| ≤ p` and `|y| ≥ 1` (you must defeat **ALL** legal splits, not just one!).\n   - **Step 4**: **You** pick an exponent `i ≥ 0` (commonly `i = 0` or `i = 2`, or `i = q + 1` for primes) such that **`xy^i z ∉ L`** → Contradiction! Therefore `L` is **NOT regular**.\n\n2. **CRITICAL TRAP — Necessary, NOT Sufficient!**:\n   - `L` is regular ⇒ `L` satisfies Pumping Lemma.\n   - **Contrapositive**: `L` fails Pumping Lemma ⇒ `L` is **NOT regular**.\n   - **Converse is FALSE**: Satisfying the Pumping Lemma **NEVER proves** `L` is regular! (Famous counterexample: `L = {a^i b^j c^k : i,j,k ≥ 0, and if i=1 then j=k}` satisfies PL with `p = 1` or `2` yet is non-regular — `L ∩ ab*c* = {ab^n c^n}`!)\n\n3. **Regular Language Closure Summary**:\n   - **CLOSED under**: Union, Intersection, Complement, Set Difference, Symmetric Difference, Concatenation, Kleene `*`/`+`, Reversal, Homomorphism, Inverse Homomorphism, Prefix/Suffix/Substring, Finite Union/Intersection, and **Quotient `L / A` for ANY language `A` (even non-RE!)**.\n   - **NOT CLOSED under**: **Infinite Union**, **Infinite Intersection**, **Arbitrary Subset**, **Arbitrary Superset**! (Every finite language `{a^k b^k}` is regular, yet `⋃_{k=0}^∞ {a^k b^k} = {a^n b^n}` is non-regular!)\n\n4. **Using Closure Properties for Faster Disproofs**:\n   - To prove `L = {w ∈ {a,b}* : #a(w) = #b(w)}` is non-regular: assume regular → intersect with regular `a*b*` → yields `{a^n b^n}`, contradiction!\n   - To prove `L = {w ∈ {a,b}* : #a(w) ≠ #b(w)}` is non-regular: assume regular → take complement `L̄ = {#a = #b}` → intersect with `a*b*` → contradiction!\n\n5. **Classic Regular Decoys (Frequently Tested!)**:\n   - `{a^n b^n : 0 ≤ n ≤ 1000}` → **FINITE ⇒ REGULAR!**\n   - `{w ∈ {0,1}* : #01(w) = #10(w)}` → **REGULAR!** (`#01 - #10` only depends on first and last bit: equal iff `w` starts and ends with the same symbol, or `|w| ≤ 1`!)\n   - `{a^n b^m : n, m ≥ 0}` → **REGULAR (`a*b*`)!** (No equality constraint between `n` and `m`!)\n   - `{a^n b^n c^n : n ≤ 5}` → **FINITE ⇒ REGULAR!**\n   - `{w ∈ {a,b}* : #a(w) ≡ #b(w) (mod 3)}` → **REGULAR!** (Track `(#a - #b) mod 3` in just 3 states!)",
        keyDetails: [
          "**PL only disproves regularity**: Satisfying the Pumping Lemma is necessary, **never sufficient**, to prove a language is regular.",
          "**Defeat EVERY split**: Your chosen `w` must break under *every* valid `xyz` with `|xy| ≤ p` and `|y| ≥ 1`, not just one convenient split.",
          "**Finite languages are always regular**: Adding an upper bound like `n ≤ 10^9` instantly turns `{a^n b^n}` into a **regular** language!",
          "**Infinite union/intersection trap**: Every single `{a^k b^k}` is regular, yet their infinite union is non-regular. Regular languages are closed under **finite** union/intersection only.",
          "**Subset/superset trap**: `{a^n b^n} ⊆ a*b*` (non-regular subset of regular), and `∅ ⊆ L` (regular subset of non-regular).",
          "**Famous quotient fact**: If `R` is regular and `A` is **ANY** language (even undecidable!), **`R / A = {x : ∃y ∈ A, xy ∈ R}` is STILL regular**!",
          "**Prime length proof trick**: For `L = {a^p : p prime}`, take prime `q ≥ p`, `|y| = k ≥ 1`, pump **`i = q + 1`**: `|xy^{q+1}z| = (q - k) + (q + 1)k = q(1 + k)` — always composite!"
        ],
        workedExample: {
          title: "Pumping Lemma Disproof of L = {a^p : p is prime}",
          scenario:
            "Prove rigorously that `L = {a^q : q is prime}` over `Σ = {a}` is NOT regular using the Pumping Lemma.",
          expectedOutcome:
            "1. Assume `L` is regular with pumping length `p ≥ 1`.\n2. Pick any prime number **`q ≥ p`** (exists since primes are infinite), and set `w = a^q ∈ L`. Clearly `|w| = q ≥ p`.\n3. Let `w = xyz` with `|xy| ≤ p` and `|y| = k ≥ 1`. Then `|xz| = q - k`.\n4. Choose **`i = q + 1`**: `|xy^{q+1}z| = |xz| + (q + 1)|y| = (q - k) + (q + 1)k = q + qk = q(1 + k)`.\n5. Since `q ≥ 2` and `k ≥ 1` (`1 + k ≥ 2`), `q(1 + k)` is strictly **composite**! Hence `xy^{q+1}z ∉ L` → **Contradiction!** `L` is NOT regular."
        },
        visual: {
          title: "Pumping Lemma Adversarial Proof for L = {a^n b^n}",
          caption: "Because |xy| ≤ p and w = a^p b^p, the pumpable substring y lies ENTIRELY inside the leading a's.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1 · Adversary chooses p",
                statusNote: "Suppose L is regular with pumping length p ≥ 1",
                cells: [{ label: "p (arbitrary, unknown to us)", highlight: "warn" }]
              },
              {
                stepTitle: "2 · We choose w = a^p b^p ∈ L",
                statusNote: "|w| = 2p ≥ p",
                cells: [
                  { label: "a^p (first p symbols)", highlight: "accent" },
                  { label: "b^p (last p symbols)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3 · Adversary splits w = xyz (|xy| ≤ p, |y| ≥ 1)",
                statusNote: "Forced: y = a^k with 1 ≤ k ≤ p!",
                cells: [
                  { label: "x = a^r", highlight: "dim" },
                  { label: "y = a^k (k ≥ 1)", highlight: "error" },
                  { label: "z = a^{p-r-k} b^p", highlight: "dim" }
                ]
              },
              {
                stepTitle: "4 · We pump i = 2 (or i = 0)",
                statusNote: "Counts break! Contradiction!",
                cells: [
                  { label: "xy²z = a^{p+k} b^p ∉ L", highlight: "success" },
                  { label: "p + k ≠ p (since k ≥ 1)", highlight: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "w = a^p b^p", desc: "Carefully places p identical 'a's up front so |xy| ≤ p traps y completely inside the 'a' block." },
            { label: "y = a^k (k ≥ 1)", desc: "Because y contains only 'a's and zero 'b's, pumping alters #a while keeping #b frozen at p." },
            { label: "i = 0 or i = 2", desc: "Both yield unequal counts (p−k vs p, or p+k vs p), contradicting the lemma." }
          ],
          walkthroughSteps: [
            "Assume L is regular so some pumping length p ≥ 1 exists.",
            "Construct w = a^p b^p (length 2p ≥ p).",
            "Every legal split places xy inside the first p characters, forcing y = a^k (k ≥ 1).",
            "Set i = 2: xy²z = a^{p+k} b^p has strictly more a's than b's, so it lies outside L.",
            "Contradiction proves no DFA can accept {a^n b^n}."
          ]
        },
        comparisonTable: {
          title: "Regular vs Non-Regular Classics & GATE Decoys",
          headers: ["Language", "Regular?", "Reason / Min DFA / Disproof"],
          rows: [
            ["`{a^n b^n : n ≥ 0}`", "**NO**", "Unbounded matching (PL with `w = a^p b^p`, `i = 2`)"],
            ["`{a^n b^n : 0 ≤ n ≤ 1000}`", "**YES**", "Finite language — every finite language is regular!"],
            ["`{a^n b^m : n, m ≥ 0}`", "**YES**", "No relation between `n` and `m`: regex `a*b*`"],
            ["`{ww^R : w ∈ {0,1}*}` (even palindromes)", "**NO**", "Unbounded mirror check (PL with `w = 0^p 11 0^p`)"],
            ["`{a^p : p is prime}`", "**NO**", "PL with prime `q ≥ p`, pump `i = q + 1 → q(1+k)`"],
            ["`{a^{n²} : n ≥ 0}`", "**NO**", "Gap between consecutive squares grows past `p`"],
            ["`{w ∈ {0,1}* : #01(w) = #10(w)}`", "**YES (DECOY!)**", "`#01 = #10` iff starts & ends with same bit (`ε|0|1|0Σ*0|1Σ*1`)"],
            ["`{w ∈ {a,b}* : #a(w) ≡ #b(w) mod 3}`", "**YES (DECOY!)**", "Only 3 states tracking `(#a − #b) mod 3`"],
            ["`{w ∈ {a,b}* : #a(w) = #b(w)}`", "**NO**", "Intersect with `a*b*` → `{a^n b^n}` (non-regular)"]
          ]
        },
        examples: [
          {
            title: "Testing the Famous Regular Decoy: #01(w) == #10(w)",
            description: "Verifies on all binary strings up to length 8 that `#01 == #10` is completely equivalent to matching first and last bits — making it a 4-state Regular language!",
            language: "python",
            code: `from itertools import product

def is_decoy_eq(w: str) -> bool:
    c01 = sum(1 for i in range(len(w) - 1) if w[i:i+2] == "01")
    c10 = sum(1 for i in range(len(w) - 1) if w[i:i+2] == "10")
    return c01 == c10

def same_ends(w: str) -> bool:
    return len(w) <= 1 or w[0] == w[-1]

all_ok = all(
    is_decoy_eq("".join(p)) == same_ends("".join(p))
    for n in range(9)
    for p in product("01", repeat=n)
)
print("Matches on all 511 strings (len 0..8):", all_ok)
print("Example '0110': #01=1, #10=1 ->", is_decoy_eq("0110"))
print("Example '0101': #01=2, #10=1 ->", is_decoy_eq("0101"))`,
            output: `Matches on all 511 strings (len 0..8): True
Example '0110': #01=1, #10=1 -> True
Example '0101': #01=2, #10=1 -> False`
          }
        ],
        prosCons: {
          advantages: [
            "Pumping Lemma cleanly disproves regularity for counting, mirror, and nonlinear length languages",
            "Closure with intersection/complement often turns tricky disproofs into 2-line reductions to `{a^n b^n}`"
          ],
          disadvantages: [
            "Cannot be used to prove a language IS regular (necessary, not sufficient!)",
            "Careless string choice `w` (e.g., picking `w = 0^p 1^p` vs failing to handle all splits) invalidates the proof"
          ],
          useCases: [
            "Knowing instantly when NOT to use regex (e.g., nested JSON/HTML/parentheses)",
            "Solving high-frequency GATE classification and closure-property MCQs"
          ]
        },
        examPoints: [
          "Pumping Lemma is **necessary, NOT sufficient**: it can ONLY prove **non-regularity**.",
          "Regular languages are closed under **every standard op** (∪, ∩, complement, diff, ·, *, R, h, h⁻¹, quotient by ANY language) — **EXCEPT infinite union, infinite intersection, subset, superset**.",
          "**Decoy trap**: `{w ∈ {0,1}* : #01 = #10}` IS **regular** (`ε + 0 + 1 + 0Σ*0 + 1Σ*1`)!",
          "**Finite trap**: `{a^n b^n : n ≤ 5000}` is finite, therefore **regular**.",
          "Prime proof shortcut: `|xy^{q+1}z| = q(1 + k)` is always composite for `q ≥ 2, k ≥ 1`."
        ],
        relatedConceptIds: ["toc-dfa", "toc-cfg-parse-ambig", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-pl-1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Pumping Lemma Logic",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If a language `L` satisfies all conditions of the Pumping Lemma for Regular Languages, what can you definitively conclude?",
            options: [
              "`L` is guaranteed to be regular",
              "`L` is guaranteed to be non-regular",
              "`L` is guaranteed to be context-free",
              "Nothing definitive — `L` could be either regular or non-regular"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "False! The Pumping Lemma is a **necessary**, not sufficient, condition — known non-regular languages satisfy it.",
              "False! Failing the lemma proves non-regularity; satisfying it does not.",
              "False! Even non-CFL languages can satisfy the regular pumping lemma (e.g., union with a wildcard prefix).",
              "Correct! Only the contrapositive works: failing PL proves non-regularity; passing PL is inconclusive."
            ],
            answer: "Nothing definitive — `L` could be either regular or non-regular",
            explanation: "The regular Pumping Lemma is one-directional (`Regular ⇒ Pumpable`). Non-regular languages such as `{c^k w : k ≥ 1, w ∈ L₀} ∪ {a,b}*` satisfy PL with `p = 1` yet remain non-regular."
          },
          {
            id: "toc-q-pl-2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Regular Decoys",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following languages over `Σ = {0, 1}` IS **regular**?",
            options: [
              "`L₁ = {0^n 1^n : n ≥ 0}`",
              "`L₂ = {w : #0(w) = #1(w)}`",
              "`L₃ = {w : count of substring \"01\" equals count of substring \"10\"}`",
              "`L₄ = {0^p : p is a prime number}`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Classic non-regular language (fails Pumping Lemma).",
              "Non-regular: intersecting with `0*1*` gives `L₁`.",
              "Correct! In any binary string, `count(01) - count(10)` is `+1` if it starts with `0` and ends with `1`, `-1` if `1...0`, and `0` otherwise. Thus `L₃ = ε + 0 + 1 + 0(0+1)*0 + 1(0+1)*1`, completely regular!",
              "Non-regular (pumping `i = q + 1` yields composite length `q(1 + k)`)."
            ],
            answer: "`L₃ = {w : count of substring \"01\" equals count of substring \"10\"}`",
            explanation: "Every `0→1` transition must be balanced by a `1→0` transition, which occurs if and only if the string starts and ends with the same symbol (or has length ≤ 1)."
          },
          {
            id: "toc-q-pl-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Closure Properties Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Regular languages are **NOT** closed under which of the following operations?",
            options: [
              "Right quotient `R / A` where `A` is an arbitrary undecidable language",
              "Reversal `R^R`",
              "Infinite union `⋃_{i=1}^{∞} R_i`",
              "Inverse homomorphism `h⁻¹(R)`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Surprising GATE classic: regular languages **ARE** closed under quotient with *any* language `A` (even non-RE)!",
              "Closed: reverse every transition, swap start and final states (adding a single start state if `|F| > 1`).",
              "Correct! Every singleton `{a^i b^i}` is finite (hence regular), yet `⋃_{i≥0} {a^i b^i} = {a^n b^n}` is **non-regular**!",
              "Closed: pull back the DFA transitions along `δ'(q, a) = δ̂(q, h(a))`."
            ],
            answer: "Infinite union `⋃_{i=1}^{∞} R_i`",
            explanation: "Regular languages are closed under finite unions, quotients by arbitrary languages, reversals, and inverse homomorphisms—but NOT infinite unions, infinite intersections, subsets, or supersets."
          },
          {
            id: "toc-q-pl-4",
            type: "Technical",
            difficulty: "Advanced",
            subtopic: "Prime Length Disproof",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the Pumping Lemma disproof of `L = {a^q : q is prime}`, suppose `w = a^q` (prime `q ≥ p`) is split as `w = xyz` with `|y| = k ≥ 1`. Which exponent `i` **always** guarantees `xy^i z ∉ L`?",
            options: ["`i = 0`", "`i = 2`", "`i = q + 1`", "`i = q - 1`"],
            correctOptionIndex: 2,
            optionExplanations: [
              "`|xz| = q - k` can easily still be prime (e.g., `q = 7, k = 2 → 5` is prime!).",
              "`|xy²z| = q + k` can still be prime (e.g., `q = 5, k = 2 → 7` is prime!).",
              "Correct! `|xy^{q+1}z| = (q - k) + (q + 1)k = q(1 + k)`. With `q ≥ 2` and `k ≥ 1`, this is strictly a product of two integers `≥ 2`, hence composite for ALL `q, k`!",
              "`|xy^{q-1}z| = q + (q - 2)k` is not guaranteed composite (e.g., `q = 3, k = 2 → 5` is prime!)."
            ],
            answer: "`i = q + 1`",
            explanation: "Substituting `i = q + 1` cleanly factors `q` out: `(q - k) + (q + 1)k = q + qk = q(1 + k)`, guaranteeing compositeness regardless of which `k ≥ 1` the adversary picked."
          },
          {
            id: "toc-q-pl-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Subsets & Closure",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A)**: If `L₁` is regular and `L₂ ⊆ L₁`, then `L₂` is regular.\n**Reason (R)**: Every finite language is a subset of `Σ*` and is regular.",
            options: [
              "Both A and R are true, and R explains A",
              "Both A and R are true, but R does not explain A",
              "A is false, and R is true",
              "Both A and R are false"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "A is false! Counterexample: `L₁ = a*b*` (regular), `L₂ = {a^n b^n} ⊆ L₁` (non-regular).",
              "A is false because regular languages are NOT closed under taking arbitrary subsets.",
              "Correct! A is **FALSE** (`{a^n b^n} ⊆ a*b*`), while R is **TRUE** (every finite language has a finite trie/DFA and is regular).",
              "R is true: every finite language is regular."
            ],
            answer: "A is false, and R is true",
            explanation: "Regular languages are NOT closed under subset (`{a^n b^n} ⊆ a*b*`). Every finite language, however, is always regular."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 2: Context-Free Languages & Pushdown Automata (2 concepts)
  // ============================================================================
  {
    id: "toc-t-cfg",
    title: "2. Context-Free Languages & Pushdown Automata",
    moduleId: "toc-mod-cfg",
    moduleTitle: "Module 2 · Context-Free Languages & Pushdown Automata",
    summary:
      "Context-Free Grammars, leftmost/rightmost derivations, parse trees, ambiguity & inherent ambiguity, CNF/GNF normal forms, Pushdown Automata (DPDA vs NPDA), CFG↔PDA conversion, and CFL/DCFL closure.",
    concepts: [
      // ----------------------------------------------------------------------
      // 6. CFG, Derivations, Parse Trees, Normalization & Ambiguity
      // ----------------------------------------------------------------------
      {
        id: "toc-cfg-parse-ambig",
        title: "CFGs, Parse Trees, Normal Forms & Ambiguity",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Context-Free Grammars",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Ambiguity definition trap, dangling-else, inherent ambiguity, CNF 2n-1 steps" },
          { exam: "TRE", priority: "Moderate", note: "LMD, RMD, parse trees, CFG vs Regular grammar" },
          { exam: "SEBI", priority: "Low", note: "Conceptual syntax parsing in compilers" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "CFG", "LMD", "RMD", "Parse Tree", "Ambiguous Grammar", "Dangling Else", "CNF", "GNF"],
        definition:
          "A **Context-Free Grammar (CFG)** is a 4-tuple `G = (V, T, P, S)` where `V` is variables (non-terminals), `T` is terminals (`V ∩ T = ∅`), `S ∈ V` is the start symbol, and every production has the form **`A → α`** with **`A ∈ V`** (a SINGLE variable on the LHS!) and `α ∈ (V ∪ T)*`. A CFG is **ambiguous** if there exists at least one string `w ∈ L(G)` with **two or more distinct parse trees** (equivalently `≥ 2` distinct LMDs, or `≥ 2` distinct RMDs).",
        whyItExists:
          "Programming languages contain nested, recursive constructs (balanced parentheses, expressions, `if-else` blocks) that regular expressions cannot describe. CFGs power compiler parsers (LL, LR, YACC/Bison)—where **ambiguity** breaks deterministic semantic evaluation (e.g., `2 + 3 * 4` returning `20` vs `14`!).",
        howItWorks:
          "1. **LMD vs RMD vs Parse Tree**:\n   - **Leftmost Derivation (LMD)**: always expand the **leftmost** non-terminal at every step.\n   - **Rightmost Derivation (RMD)**: always expand the **rightmost** non-terminal (reverse RMD = shift-reduce LR parsing order!).\n   - **Parse Tree (Derivation Tree)**: rooted at `S`, internal nodes ∈ `V`, leaves ∈ `T ∪ {ε}`, reading leaves left-to-right gives the **yield** `w`.\n   - **Bijection**: `1 parse tree ⇔ 1 unique LMD ⇔ 1 unique RMD`! **Huge exam trap**: Having 1 LMD and 1 RMD for `w` does NOT imply ambiguity — ambiguity requires **≥ 2 distinct LMDs** (or ≥ 2 distinct RMDs)!\n\n2. **Disambiguating Expressions & Dangling-Else**:\n   - Ambiguous expression grammar: `E → E + E | E * E | id` gives two parse trees for `id + id * id`.\n   - **Fix**: enforce precedence by placing **lower precedence (`+`) closer to the root** and **higher precedence (`*`) deeper**; enforce **left-associativity** via **left recursion** (`E → E + T | T`, `T → T * F | F`, `F → (E) | id`). Right-associative ops (like `^`) use **right recursion** (`F → P ^ F | P`).\n   - **Dangling-Else**: `S → if c then S | if c then S else S | other` is ambiguous on `if c1 then if c2 then s1 else s2`. **Fix**: split into `Matched` (every `if` has an `else`) and `Unmatched` (some `if` lacks an `else`), binding each `else` to the **nearest unmatched `if`**.\n\n3. **Inherently Ambiguous CFLs**:\n   - A language `L` is **inherently ambiguous** if **EVERY** CFG generating `L` is ambiguous (cannot be fixed by rewriting the grammar!).\n   - **Classic Witness**: **`L = {a^i b^j c^k : i = j or j = k}`** (strings `a^n b^n c^n` admit two fundamentally different parse trees: one matching `a` with `b`, another matching `b` with `c`!). Note: every regular language and every DCFL has an unambiguous CFG.\n\n4. **CFG Simplification (EXACT Order Matters!)**:\n   - (1) Eliminate **ε-productions** (`A → ε`, keeping `S → ε` if `ε ∈ L`), (2) Eliminate **unit productions** (`A → B`), (3) Eliminate **useless symbols** — ALWAYS remove **non-generating** symbols *first*, THEN **non-reachable** symbols! (Reversing step 3 leaves dead unreachable clutter behind!)\n\n5. **Normal Forms (CNF & GNF)**:\n   - **Chomsky Normal Form (CNF)**: Every rule is **`A → BC`** (two non-terminals) or **`A → a`** (one terminal), plus `S → ε` only if `ε ∈ L` (with `S` never on RHS). For any string `w` with `|w| = n ≥ 1`, **EVERY derivation in CNF takes EXACTLY `2n - 1` steps** (`n` terminal rules + `n - 1` binary splits!). Powers the **`O(n^3)` CYK membership algorithm**.\n   - **Greibach Normal Form (GNF)**: Every rule is **`A → aα`** (`a ∈ T`, `α ∈ V*`). Every derivation of `w` (`|w| = n ≥ 1`) takes **EXACTLY `n` steps** (one terminal generated per step!). Directly converts CFG → ε-free PDA.\n\n6. **Undecidability Warning**: Checking whether an arbitrary CFG is ambiguous is **UNDECIDABLE** (no general algorithm exists!).",
        keyDetails: [
          "**Ambiguity trap**: A grammar is ambiguous iff some `w` has **≥ 2 distinct parse trees** (⇔ ≥ 2 LMDs ⇔ ≥ 2 RMDs). Having 1 LMD and 1 RMD is completely normal!",
          "**Precedence & associativity rule**: Higher-precedence operators sit **deeper** in the parse tree; left-associative ops use **left recursion** (`E → E + T`).",
          "**Inherently ambiguous classic**: `{a^i b^j c^k : i = j or j = k}` — NO unambiguous CFG exists for it!",
          "**CNF derivation length**: Exact **`2n - 1`** productions for any string of length `n ≥ 1` (binary parse tree with `n` leaves and `n - 1` internal variable pairs).",
          "**GNF derivation length**: Exact **`n`** productions for any string of length `n ≥ 1`.",
          "**Simplification order trap**: Remove **ε → Unit → Non-generating → Non-reachable**. Reversing non-generating and non-reachable can leave useless symbols!",
          "**Ambiguity is NOT a language-level fix always**: Some grammars can be disambiguated (expressions, dangling-else), while inherently ambiguous CFLs cannot; testing CFG ambiguity is **undecidable**."
        ],
        workedExample: {
          title: "Unambiguous Derivation & CNF Step Count Verification",
          scenario:
            "Compare parsing `w = id + id * id` under ambiguous grammar `E → E+E | E*E | id` vs unambiguous `E → E+T | T, T → T*F | F, F → id`. Also compute CNF derivation steps for a string of length `n = 6`.",
          expectedOutcome:
            "1. **Ambiguous grammar** yields 2 LMDs:\n   - `(id + id) * id`: `E ⇒ E*E ⇒ E+E*E ⇒ id+E*E ⇒ id+id*E ⇒ id+id*id` (evaluates WRONG: left `+` deeper!).\n   - `id + (id * id)`: `E ⇒ E+E ⇒ id+E ⇒ id+E*E ⇒ id+id*E ⇒ id+id*id`.\n2. **Unambiguous grammar** forces **1 unique LMD**: `E ⇒ E+T ⇒ T+T ⇒ F+T ⇒ id+T ⇒ id+T*F ⇒ id+F*F ⇒ id+id*F ⇒ id+id*id` (`*` strictly deeper than `+`!).\n3. **CNF steps** for `n = 6`: `2(6) - 1 = 11` steps (`6` terminal rules + `5` binary variable rules). **GNF steps**: `6` steps."
        },
        visual: {
          title: "Unambiguous Parse Tree for id + id * id (Higher Precedence Deeper)",
          caption: "Grammar E → E+T | T, T → T*F | F, F → id forces * into subtree T so id * id binds before +.",
          spec: {
            kind: "tree",
            viewBoxWidth: 580,
            viewBoxHeight: 270,
            nodes: [
              { id: "e0", x: 290, y: 30, label: "E", highlight: "accent" },
              { id: "e1", x: 140, y: 95, label: "E" },
              { id: "pl", x: 290, y: 95, label: "+", highlight: "warn" },
              { id: "t2", x: 430, y: 95, label: "T", highlight: "success" },
              { id: "t1", x: 140, y: 155, label: "T" },
              { id: "t3", x: 350, y: 155, label: "T" },
              { id: "ml", x: 430, y: 155, label: "*", highlight: "success" },
              { id: "f3", x: 510, y: 155, label: "F" },
              { id: "f1", x: 140, y: 205, label: "F" },
              { id: "id1", x: 140, y: 250, label: "id" },
              { id: "f2", x: 350, y: 205, label: "F" },
              { id: "id2", x: 350, y: 250, label: "id" },
              { id: "id3", x: 510, y: 250, label: "id" }
            ],
            edges: [
              { from: "e0", to: "e1" },
              { from: "e0", to: "pl", highlight: true },
              { from: "e0", to: "t2", highlight: true },
              { from: "e1", to: "t1" },
              { from: "t1", to: "f1" },
              { from: "f1", to: "id1" },
              { from: "t2", to: "t3", highlight: true },
              { from: "t2", to: "ml", highlight: true },
              { from: "t2", to: "f3", highlight: true },
              { from: "t3", to: "f2" },
              { from: "f2", to: "id2" },
              { from: "f3", to: "id3" }
            ]
          },
          components: [
            { label: "Root E → E + T", desc: "Lowest precedence operator (+) sits highest so it evaluates last." },
            { label: "Subtree T → T * F", desc: "Multiplication binds tighter, sitting strictly deeper beneath E." },
            { label: "Yield = id + id * id", desc: "Reading leaves left-to-right recovers the original token stream uniquely." }
          ],
          walkthroughSteps: [
            "Expand root E into E + T (forces '+' to split the entire expression first).",
            "Left child E reduces down E → T → F → id.",
            "Right child T expands into T * F, grouping the second and third id tokens together.",
            "No alternate parse tree exists — arithmetic precedence and left-associativity are guaranteed!"
          ]
        },
        extraVisuals: [
          {
            title: "Wrong Parse Tree Under Ambiguous E → E+E | E*E | id",
            caption: "Because '+' can sit inside a child of '*', the ambiguous grammar permits (id + id) * id — violating precedence!",
            spec: {
              kind: "tree",
              viewBoxWidth: 460,
              viewBoxHeight: 205,
              nodes: [
                { id: "r", x: 230, y: 30, label: "E", highlight: "warn" },
                { id: "el", x: 130, y: 95, label: "E", highlight: "warn" },
                { id: "st", x: 230, y: 95, label: "*" },
                { id: "id3", x: 330, y: 95, label: "id" },
                { id: "id1", x: 65, y: 170, label: "id" },
                { id: "pl", x: 130, y: 170, label: "+" },
                { id: "id2", x: 195, y: 170, label: "id" }
              ],
              edges: [
                { from: "r", to: "el", highlight: true },
                { from: "r", to: "st" },
                { from: "r", to: "id3" },
                { from: "el", to: "id1" },
                { from: "el", to: "pl" },
                { from: "el", to: "id2" }
              ]
            },
            components: [
              { label: "Root '*' vs Child '+'", desc: "Incorrectly evaluates (id + id) before multiplying by id." }
            ],
            walkthroughSteps: [
              "Ambiguous rule E → E*E chooses '*' at root.",
              "Left E chooses E → E+E, yielding (id + id) * id — wrong arithmetic result!"
            ]
          }
        ],
        comparisonTable: {
          title: "Chomsky Normal Form (CNF) vs Greibach Normal Form (GNF)",
          headers: ["Feature", "CNF", "GNF"],
          rows: [
            ["Allowed Productions", "`A → BC` or `A → a` (`S → ε` if `ε ∈ L`)", "`A → aα` (`a ∈ T`, `α ∈ V*`)"],
            ["RHS length / structure", "2 variables OR 1 terminal", "Starts with **1 terminal**, then 0+ variables"],
            ["Derivation steps (`|w| = n ≥ 1`)", "**`2n - 1`**", "**`n`**"],
            ["Parse tree shape", "Binary branching internal nodes", "One terminal generated per step"],
            ["Primary algorithmic use", "CYK `O(n^3)` membership DP", "Direct ε-free CFG → PDA conversion"]
          ]
        },
        examples: [
          {
            title: "CYK Membership Algorithm on CNF Grammar (Python)",
            description: "Tests membership for `w = \"baaba\"` in `O(n^3)` time using a classic CNF grammar.",
            language: "python",
            code: `# CNF grammar: S->AB|BC, A->BA|a, B->CC|b, C->AB|a
CNF_TERM = {"a": {"A", "C"}, "b": {"B"}}
CNF_BIN = [("S","A","B"),("S","B","C"),("A","B","A"),("B","C","C"),("C","A","B")]

def cyk(w: str) -> bool:
    n = len(w)
    T = [[set() for _ in range(n)] for _ in range(n)]
    for i, ch in enumerate(w):
        T[i][i] |= CNF_TERM.get(ch, set())
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            for k in range(i, j):
                for lhs, b, c in CNF_BIN:
                    if b in T[i][k] and c in T[k + 1][j]:
                        T[i][j].add(lhs)
    return "S" in T[0][n - 1]

for word in ["baaba", "a", "bbb", "abba"]:
    print(f"w={word!r:7} -> in L(G)? {cyk(word)}")`,
            output: `w='baaba' -> in L(G)? True
w='a'     -> in L(G)? False
w='bbb'   -> in L(G)? False
w='abba'  -> in L(G)? False`
          }
        ],
        prosCons: {
          advantages: [
            "Expresses recursive, nested syntax (arithmetic, balanced blocks, ASTs) that regex cannot",
            "CNF enables polynomial `O(n^3)` membership testing (CYK); unambiguous CFGs drive deterministic parsers"
          ],
          disadvantages: [
            "Testing grammar ambiguity is undecidable; inherently ambiguous CFLs resist disambiguation",
            "Cannot enforce multiple simultaneous counts (like `a^n b^n c^n`) or duplicate matching (`ww`)"
          ],
          useCases: [
            "Programming language syntax specs (BNF/EBNF) and parser generators (ANTLR, YACC, Bison)",
            "Natural language phrase-structure parsing and XML/JSON validation"
          ]
        },
        examPoints: [
          "Ambiguous grammar ⇔ ∃ `w ∈ L(G)` with **≥ 2 parse trees** ⇔ **≥ 2 LMDs** ⇔ **≥ 2 RMDs**.",
          "Dangling-else fix: split into `Matched` (has `else`) and `Unmatched` (lacks `else`), binding `else` to nearest `if`.",
          "Inherently ambiguous classic: **`{a^i b^j c^k : i = j or j = k}`** (NO unambiguous CFG exists!).",
          "Derivation lengths for `|w| = n ≥ 1`: **CNF = `2n - 1`**, **GNF = `n`**.",
          "CFG simplification order: **ε-rules → unit rules → non-generating → non-reachable**."
        ],
        relatedConceptIds: ["toc-reg-pumping", "toc-pda-convert", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-cfg-1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Ambiguity Definition",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which condition is **necessary and sufficient** for a Context-Free Grammar `G` to be **ambiguous**?",
            options: [
              "Some string `w ∈ L(G)` has both a leftmost derivation and a rightmost derivation",
              "Some string `w ∈ L(G)` has at least two distinct leftmost derivations",
              "Every string `w ∈ L(G)` has at least two distinct parse trees",
              "`G` contains both left recursion and right recursion on the same variable"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False trap! EVERY derived string (even in unambiguous grammars) has 1 LMD and 1 RMD.",
              "Correct! Each parse tree corresponds bijectively to exactly one LMD (and one RMD), so `≥ 2` distinct LMDs ⇔ `≥ 2` parse trees ⇔ ambiguous!",
              "Too strong: even a **single** string with two parse trees makes the entire grammar ambiguous.",
              "Recursion shape alone is not the definition: ambiguity strictly means some `w ∈ L(G)` has two or more distinct parse trees."
            ],
            answer: "Some string `w ∈ L(G)` has at least two distinct leftmost derivations",
            explanation: "By bijection between parse trees, LMDs, and RMDs, a grammar is ambiguous iff **there exists** some `w ∈ L(G)` admitting `≥ 2` distinct parse trees (equivalently `≥ 2` LMDs or `≥ 2` RMDs)."
          },
          {
            id: "toc-q-cfg-2",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "CNF & GNF Derivation Length",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A string `w` of length `n = 8` is derived by a grammar in **Chomsky Normal Form (CNF)** and also by an equivalent grammar in **Greibach Normal Form (GNF)**. How many production steps are needed in each?",
            options: ["CNF: 8, GNF: 15", "CNF: 15, GNF: 8", "CNF: 16, GNF: 8", "CNF: 15, GNF: 9"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Swaps CNF and GNF formulas.",
              "Correct! CNF requires `2n - 1 = 2(8) - 1 = 15` steps (`7` binary splits + `8` terminal rules); GNF outputs exactly one terminal per step, taking `n = 8` steps.",
              "`2n` overcounts by 1 (only `n - 1` binary splits are needed to make `n` leaves).",
              "GNF does not need an extra step — `A → a` directly finishes the 8th symbol."
            ],
            answer: "CNF: 15, GNF: 8",
            explanation: "Every CNF derivation of length `n ≥ 1` forms a full binary tree of `n` leaves (`n - 1` internal `A → BC` steps + `n` leaf `A → a` steps = `2n - 1`). GNF generates 1 terminal per step (`n`)."
          },
          {
            id: "toc-q-cfg-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Inherently Ambiguous CFL",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following statements about **inherent ambiguity** is TRUE?",
            options: [
              "The expression grammar `E → E + E | E * E | id` generates an inherently ambiguous language",
              "Every regular language is inherently ambiguous",
              "`L = {a^i b^j c^k : i = j or j = k}` is inherently ambiguous",
              "If a CFL is ambiguous under one grammar, no unambiguous grammar can generate it"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: expressions are easily disambiguated via `E → E+T | T, T → T*F | F, F → id`.",
              "False: every regular language has an unambiguous right-linear grammar derived from its DFA!",
              "Correct! By Ogden's lemma, no CFG can avoid generating strings of the form `a^n b^n c^n` with at least two distinct parse structures (one pairing `a`s with `b`s, another `b`s with `c`s).",
              "False: almost all programming language grammars start ambiguous and are rewritten unambiguously."
            ],
            answer: "`L = {a^i b^j c^k : i = j or j = k}` is inherently ambiguous",
            explanation: "Inherent ambiguity is a property of the **language**, not a single grammar. `{a^i b^j c^k : i = j or j = k}` is the canonical inherently ambiguous CFL."
          },
          {
            id: "toc-q-cfg-4",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "CFG Simplification Order",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider `S → AB | a`, `A → b`, where `B` has no productions at all (`B` is non-generating). If you delete **non-reachable** symbols FIRST and **non-generating** symbols SECOND, what mistake happens?",
            options: [
              "The terminal `a` is accidentally deleted",
              "Variable `A` remains in the grammar even though `S → AB` is deleted and `A` becomes unreachable!",
              "It creates an infinite loop in `S`",
              "Nothing — both orders always leave the exact same useless-free grammar"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`S → a` is reachable and generating, so `a` stays.",
              "Correct! Initially `A` IS reachable via `S → AB`. Deleting non-reachable first keeps `A`; deleting non-generating second removes `B` and `S → AB`, leaving `A → b` stranded as an **unreachable** useless rule!",
              "No infinite loop is created.",
              "Order matters strictly: **non-generating FIRST**, **non-reachable SECOND**!"
            ],
            answer: "Variable `A` remains in the grammar even though `S → AB` is deleted and `A` becomes unreachable!",
            explanation: "Always remove non-generating symbols *before* non-reachable symbols. Removing non-generating drops `S → AB` first, making `A` unreachable so the second pass deletes `A → b` cleanly."
          },
          {
            id: "toc-q-cfg-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Precedence & Associativity",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "To make arithmetic grammar rules treat `^` (exponentiation) as **right-associative** and `*` as **left-associative** with higher precedence than `+`, which production set is correct?",
            options: [
              "`E → E + T | T`, `T → T * F | F`, `F → F ^ P | P`",
              "`E → E + T | T`, `T → T * F | F`, `F → P ^ F | P`",
              "`E → E * T | T`, `T → T + F | F`, `F → P ^ F | P`",
              "`E → T + E | T`, `T → T * F | F`, `F → P ^ F | P`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Makes `^` left-recursive (left-associative `((a^b)^c)` instead of `a^(b^c)`).",
              "Correct! `+` is highest (lowest precedence), left-recursive; `*` is middle, left-recursive; `^` is deepest (highest precedence), **right-recursive** (`P ^ F`).",
              "Puts `*` above `+`, giving `+` higher precedence than `*` (wrong!).",
              "Makes `+` right-recursive (right-associative) instead of left-associative."
            ],
            answer: "`E → E + T | T`, `T → T * F | F`, `F → P ^ F | P`",
            explanation: "Higher precedence sits closer to the leaves; left-associative operators recurse on the left (`T → T * F`), while right-associative operators recurse on the right (`F → P ^ F`)."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 7. Pushdown Automata (PDA), DPDA vs NPDA, CFG↔PDA & CFL Closure
      // ----------------------------------------------------------------------
      {
        id: "toc-pda-convert",
        title: "Pushdown Automata (PDA), DPDA vs NPDA & CFG↔PDA",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "Pushdown Automata",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "DPDA < NPDA, empty stack vs final state, wcw^R vs ww^R, CFL vs DCFL closure" },
          { exam: "TRE", priority: "Moderate", note: "7-tuple PDA, CFG→PDA rules, classic CFL stack matching" },
          { exam: "SEBI", priority: "Low", note: "Conceptual stack-based parsing (recursion/brackets)" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "PDA", "DPDA", "NPDA", "CFG to PDA", "PDA to CFG", "DCFL", "CFL Closure"],
        definition:
          "A **Pushdown Automaton (PDA)** is a finite automaton augmented with one unbounded **LIFO stack**, formally a 7-tuple `M = (Q, Σ, Γ, δ, q₀, Z₀, F)`, where `Γ` is the stack alphabet, `Z₀ ∈ Γ` is the bottom-of-stack sentinel, and **`δ: Q × (Σ ∪ {ε}) × Γ → finite subsets of Q × Γ*`**. Nondeterministic PDAs (**NPDA**) accept the exact class of **Context-Free Languages (CFLs)**, while Deterministic PDAs (**DPDA**) accept a **strictly smaller** class: **Deterministic CFLs (`DCFL ⊊ CFL`)**.",
        whyItExists:
          "Unlike Finite Automata where `DFA = NFA`, adding a stack makes **nondeterminism strictly more powerful** (`DPDA < NPDA`). Recognizing the exact boundary (`a^n b^n` and `wcw^R` are DCFL; **`ww^R`** needs nondeterminism; **`a^n b^n c^n`** and **`ww`** exceed even NPDA!) is one of the highest-yield GATE TOC distinctions.",
        howItWorks:
          "1. **Acceptance by Final State vs Empty Stack**:\n   - **NPDA**: Final-state acceptance and empty-stack acceptance have **EXACTLY equal power** (both = CFL), and any NPDA converts cleanly between the two.\n   - **DPDA — HUGE GATE TRAP!**: Final-state acceptance is **STRICTLY more powerful** than empty-stack acceptance! Empty-stack DPDAs accept **only prefix-free DCFLs** (if `w` empties the stack, no proper extension `wx` can continue reading!). E.g., `{a^n b^n : n ≥ 1}` is prefix-free (accepted by both), whereas `{a^n b^m : n ≥ m ≥ 1}` is NOT prefix-free (`aabb` is a prefix of `aabbb`? No, `aab` is a prefix of `aabb`!) so it needs final-state DPDA (or an end-marker `$`).\n\n2. **Determinism Rules for DPDA** (both conditions required!):\n   - For all `q ∈ Q, a ∈ Σ ∪ {ε}, X ∈ Γ`: **`|δ(q, a, X)| ≤ 1`**.\n   - If **`δ(q, ε, X) ≠ ∅`**, then **`δ(q, a, X) = ∅` for ALL `a ∈ Σ`** (no simultaneous ε-move and symbol-move ambiguity!).\n\n3. **Classic Language Classification (`a^n b^n` vs `wcw^R` vs `ww^R` vs `ww`)**:\n   - **`{a^n b^n}`**: **DCFL** (push `a`, switch deterministically upon seeing first `b`, pop `a`).\n   - **`{wcw^R : w ∈ {a,b}*}`**: **DCFL** (center marker `c` tells DPDA deterministically when to switch from push to pop!).\n   - **`{ww^R : w ∈ {a,b}*}`**: **CFL, NOT DCFL** (no center marker! NPDA must nondeterministically *guess* the midpoint!).\n   - **`{a^n b^n : n ≥ 1} ∪ {a^n b^{2n} : n ≥ 1}`**: **CFL, NOT DCFL** (shows DCFL is NOT closed under union!).\n   - **`{ww : w ∈ {a,b}*}`**: **CSL, NOT CFL** (LIFO stack reverses order, so it matches `w^R`, NOT `w`!).\n   - **`{a^n b^n c^n}`**: **CSL, NOT CFL** (1 stack matches at most 2 counts; fails **CFL Pumping Lemma**!).\n\n4. **CFG → PDA Conversion** (1-state top-down LMD simulator, empty-stack accept):\n   - Set `Q = {q}`, `Γ = V ∪ T`, `Z₀ = S` (start variable).\n   - For every production **`A → α`**: add **`δ(q, ε, A) ∋ (q, α)`** (note: top of stack is leftmost symbol of `α`!).\n   - For every terminal **`a ∈ T`**: add **`δ(q, a, a) = (q, ε)`** (match & pop!).\n\n5. **PDA → CFG Conversion** (triple variables `[p, A, q]`):\n   - Normalize PDA to empty-stack accept, where each move pushes `0, 1, or 2` symbols.\n   - Variables **`[p, A, q]`** generate strings that take the PDA from state `p` to state `q` while popping `A` off the stack. Start rule: `S → [q₀, Z₀, q]` for all `q ∈ Q`. Can grow to `O(|Q|^3 · |Γ|)` grammar rules!\n\n6. **CFL vs DCFL Closure & CFL Pumping Lemma**:\n   - **CFL closed under**: Union, Concat, Kleene `*`/`+`, Reversal, Homomorphism, Inverse Homomorphism, and **`CFL ∩ REG`** (crucial exam proof tool!). **NOT** closed under Intersection, Complement, Difference.\n   - **DCFL closed under**: **Complement**, **`∩ REG`**, Inverse Homomorphism, Right Quotient with REG. **NOT** closed under Union, Intersection, Concat, Kleene `*`, Reversal, Homomorphism!\n   - **CFL Pumping Lemma**: `w = uvxyz` with `|vxy| ≤ p`, `|vy| ≥ 1`, and `uv^i xy^i z ∈ L` for all `i ≥ 0`. (Two linked pumping zones `v, y`!)",
        keyDetails: [
          "**`DPDA ⊊ NPDA`**: Unlike DFA = NFA, nondeterminism strictly boosts PDA power (`ww^R` ∈ CFL \\ DCFL).",
          "**DPDA empty stack < final state**: Empty-stack DPDAs accept only **prefix-free** languages; for NPDAs, both acceptance modes are equal.",
          "**`wcw^R` vs `ww^R` vs `ww`**: `wcw^R` is **DCFL** (explicit middle `c`); `ww^R` is **CFL \\ DCFL** (guess middle); `ww` is **CSL \\ CFL** (FIFO order beats stack!).",
          "**CFG → PDA**: Single state `q`; `A → α` becomes `δ(q, ε, A) ∋ (q, α)`, and `a ∈ T` becomes `δ(q, a, a) = (q, ε)`.",
          "**CFL ∩ REG = CFL** (huge tool: if `L ∈ CFL`, checking `L ∩ R` stays CFL; `CFL ∩ CFL` can yield `{a^n b^n c^n}`!).",
          "**DCFL complement trap**: **DCFL IS closed under Complement** (swap final/non-final carefully eliminating ε-loops), whereas **CFL is NOT**! And DCFL is **NOT** closed under Union!",
          "**One stack = one pair of counts**: Comparing 3 counts (`a^n b^n c^n`) requires 2 stacks (TM power) or LBA (CSL)."
        ],
        workedExample: {
          title: "CFG → PDA Construction & Trace on \"aabb\"",
          scenario:
            "Convert `S → aSb | ab` to an empty-stack 1-state PDA and trace every Instantaneous Description (ID) `(q, remaining_input, stack_top_first)` accepting `\"aabb\"`.",
          expectedOutcome:
            "Transitions: (1) `δ(q, ε, S) = {(q, aSb), (q, ab)}`, (2) `δ(q, a, a) = {(q, ε)}`, (3) `δ(q, b, b) = {(q, ε)}`.\nAccepting trace on `\"aabb\"`:\n`(q, aabb, S)` ⊢ `(q, aabb, aSb)` [rule `S→aSb`] ⊢ `(q, abb, Sb)` [match `a`] ⊢ `(q, abb, abb)` [rule `S→ab`] ⊢ `(q, bb, bb)` [match `a`] ⊢ `(q, b, b)` [match `b`] ⊢ **`(q, ε, ε)` ACCEPT (empty stack)!**"
        },
        visual: {
          title: "DPDA Stack Snapshot Processing a³b³ (Mid-Execution)",
          caption: "After reading \"aaa\", three 'a' symbols sit atop bottom sentinel Z₀; arriving 'b's pop them one-by-one in LIFO order.",
          spec: {
            kind: "stack-queue",
            mode: "stack",
            capacity: 5,
            items: [
              { label: "Z₀ (bottom sentinel)" },
              { label: "a (pushed for 1st a)" },
              { label: "a (pushed for 2nd a)" },
              { label: "a (top · POP on next b)", highlight: true }
            ]
          },
          components: [
            { label: "Z₀ Sentinel", desc: "Marks bottom of stack so DPDA detects exact match (stack returns to Z₀ after last b)." },
            { label: "Pushed 'a' Frames", desc: "Each leading 'a' pushes one frame; reading 'b' switches state q₀ → q₁ (no more 'a's allowed!)." },
            { label: "Pop Trigger", desc: "Reading 'b' pops top 'a'; after reading all 3 'b's, seeing Z₀ with input ε moves to accepting state." }
          ],
          walkthroughSteps: [
            "Start in (q₀, aaabbb, Z₀).",
            "Read 3 'a's: push 'a' three times → stack holds [Z₀, a, a, a] (top rightmost).",
            "Read first 'b': transition q₀ → q₁ and pop top 'a'.",
            "Read remaining two 'b's in q₁: pop remaining two 'a's.",
            "Input exhausted and top is Z₀: ε-transition enters accepting state q_f!"
          ]
        },
        extraVisuals: [
          {
            title: "Sub-Regular-to-CFL Chain & CFG ↔ PDA Equivalence",
            caption: "Deterministic PDAs sit strictly between Regular Languages and Context-Free Languages.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "reg", title: "REG (DFA/NFA)", subtitle: "O(1) memory", items: ["a*b*"], tone: "success" },
                { id: "dcfl", title: "DCFL (DPDA)", subtitle: "Deterministic stack", items: ["a^n b^n, wcw^R", "Closed: Comp., ∩REG"], tone: "accent" },
                { id: "cfl", title: "CFL (NPDA ≡ CFG)", subtitle: "Nondet. stack", items: ["ww^R, a^n b^n ∪ a^n b^{2n}", "Closed: ∪, ·, *, ∩REG"], tone: "warn" }
              ],
              links: [
                { from: "reg", to: "dcfl", label: "strict ⊊" },
                { from: "dcfl", to: "cfl", label: "strict ⊊ (NPDA > DPDA)" }
              ]
            },
            components: [
              { label: "REG ⊊ DCFL", desc: "Every DFA is a DPDA that ignores its stack; a^n b^n separates them." },
              { label: "DCFL ⊊ CFL", desc: "ww^R and {a^n b^n} ∪ {a^n b^{2n}} require nondeterminism (NPDA)." }
            ],
            walkthroughSteps: [
              "Start with regular languages (no stack needed).",
              "Add a deterministic LIFO stack to gain DCFLs (balanced brackets, wcw^R, LR(k) languages).",
              "Allow nondeterministic guessing to reach full CFLs (≡ CFGs), losing complement closure."
            ]
          }
        ],
        comparisonTable: {
          title: "DPDA vs NPDA & Classic Language Placement",
          headers: ["Property / Language", "DPDA (DCFL)", "NPDA (CFL)"],
          rows: [
            ["Expressive power", "Strictly weaker (`DCFL ⊊ CFL`)", "Full Context-Free Languages (`≡ CFG`)"],
            ["Empty Stack vs Final State", "**Final State > Empty Stack** (prefix-free!)", "**Equal power**"],
            ["`{a^n b^n : n ≥ 0}`", "Yes (DCFL)", "Yes"],
            ["`{wcw^R : w ∈ {a,b}*}`", "Yes (marker `c` enables switch)", "Yes"],
            ["`{ww^R : w ∈ {a,b}*}`", "**NO** (must guess midpoint)", "Yes"],
            ["`{a^n b^n} ∪ {a^n b^{2n}}`", "**NO**", "Yes"],
            ["`{ww}` & `{a^n b^n c^n}`", "**NO** (beyond CFL!)", "**NO** (CSL only!)"],
            ["Closed under Complement?", "**YES**", "**NO**"],
            ["Closed under Union?", "**NO**", "**YES**"],
            ["Closed under Intersection?", "**NO**", "**NO** (only `∩ REG`!)"]
          ]
        },
        examples: [
          {
            title: "Deterministic Stack Simulator for wcw^R vs a^n b^n (Python)",
            description: "Traces the deterministic state transition from pushing phase to popping phase on marker 'c'.",
            language: "python",
            code: `def dpda_wcwr(s: str) -> bool:
    stack = ["Z0"]
    state = "PUSH"
    for ch in s:
        if state == "PUSH":
            if ch in ("a", "b"):
                stack.append(ch)
            elif ch == "c":
                state = "POP"
            else:
                return False
        else:  # POP phase
            if ch in ("a", "b") and stack[-1] == ch:
                stack.pop()
            else:
                return False
    return state == "POP" and stack == ["Z0"]

for test in ["abcba", "c", "aacaa", "abccba", "abba"]:
    print(f"{test!r:8} -> accepted={dpda_wcwr(test)}")`,
            output: `'abcba'  -> accepted=True
'c'      -> accepted=True
'aacaa'  -> accepted=True
'abccba' -> accepted=False
'abba'   -> accepted=False`
          }
        ],
        prosCons: {
          advantages: [
            "DCFLs (LR(k) grammars) parse programming languages deterministically in linear `O(n)` time",
            "NPDA ≡ CFG bridges operational stack machines with declarative recursive grammars"
          ],
          disadvantages: [
            "CFLs lose closure under intersection and complement; DCFLs lose closure under union",
            "Single LIFO stack cannot handle cross-serial matching (`ww`) or triple counts (`a^n b^n c^n`)"
          ],
          useCases: [
            "Shift-reduce LR(1)/LALR(1) compiler parsers (Bison, YACC) and LL(k) recursive-descent parsers",
            "Balanced delimiters, arithmetic AST construction, and call-stack modeling"
          ]
        },
        examPoints: [
          "**`DPDA ⊊ NPDA`**: `wcw^R` is DCFL, **`ww^R` is CFL \\ DCFL**, **`ww` is CSL \\ CFL**, **`a^n b^n c^n` is CSL \\ CFL**!",
          "For DPDA: **Final-State > Empty-Stack** (empty-stack DPDAs accept only **prefix-free** languages). For NPDA: both are equal.",
          "CFG→PDA creates a **single-state** empty-stack PDA simulating LMD top-down.",
          "Closure flip: **DCFL closed under Complement (NOT Union)**; **CFL closed under Union (NOT Complement)**! **Both closed under `∩ REG`**!",
          "Classic intersection counterexample: `{a^n b^n c^m} ∩ {a^m b^n c^n} = {a^n b^n c^n}` proves CFL is NOT closed under `∩`."
        ],
        relatedConceptIds: ["toc-cfg-parse-ambig", "toc-csl-lba", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-pda-1",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "DPDA vs NPDA Languages",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following languages is accepted by an **NPDA** but **NOT** by any **DPDA**?",
            options: [
              "`{a^n b^n : n ≥ 0}`",
              "`{w c w^R : w ∈ {a, b}*}`",
              "`{w w^R : w ∈ {a, b}*}`",
              "`{w w : w ∈ {a, b}*}`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "`a^n b^n` is deterministic (push `a`, switch deterministically on first `b`, pop `a`).",
              "`wcw^R` is deterministic because marker `c` explicitly separates `w` from `w^R`.",
              "Correct! Even-length palindromes `ww^R` lack a center marker, so a PDA must nondeterministically **guess** the midpoint (CFL, NOT DCFL).",
              "`ww` is NOT even context-free — neither DPDA nor NPDA can accept it (it is a CSL!)."
            ],
            answer: "`{w w^R : w ∈ {a, b}*}`",
            explanation: "Both `a^n b^n` and `wcw^R` are DCFLs. `ww` isn't a CFL at all. `ww^R` sits squarely in `CFL \\ DCFL`, proving `DPDA ⊊ NPDA`."
          },
          {
            id: "toc-q-pda-2",
            type: "Conceptual",
            difficulty: "Advanced",
            subtopic: "DPDA Acceptance Modes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For Deterministic Pushdown Automata (DPDAs), how does acceptance by **empty stack** compare to acceptance by **final state**?",
            options: [
              "They accept the exact same class of languages (DCFL)",
              "Empty stack is strictly more powerful than final state",
              "Final state is strictly more powerful than empty stack (empty stack only accepts prefix-free DCFLs)",
              "Empty stack DPDAs only accept regular languages"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "True for **NPDAs**, FALSE for **DPDAs**!",
              "Backwards: empty-stack acceptance cannot continue past a prefix that emptied the stack.",
              "Correct! If a DPDA empties its stack on `w`, it is stuck and cannot extend to `wx` — so it only recognizes **prefix-free** DCFLs (`{a^n b^n}` yes, `{a^*}` no!).",
              "False: `{a^n b^n : n ≥ 1}` is prefix-free and non-regular, yet accepted by an empty-stack DPDA."
            ],
            answer: "Final state is strictly more powerful than empty stack (empty stack only accepts prefix-free DCFLs)",
            explanation: "If `L` is NOT prefix-free (e.g., `a*` or `{a^n b^m : n ≥ m ≥ 1}`), no empty-stack DPDA accepts `L` directly without adding an end-of-input marker `$`."
          },
          {
            id: "toc-q-pda-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "CFL vs DCFL Closure",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let `L₁` be a **DCFL**, `L₂` be a **CFL**, and `R` be a **Regular** language. Which of the following is ALWAYS guaranteed to be a **CFL**?",
            options: [
              "`L₂ ∩ L₂'` (intersection of two CFLs)",
              "`L̄₂` (complement of a CFL)",
              "`L₁ ∪ L₂` (union of DCFL and CFL) and `L₂ ∩ R`",
              "`L₁ ∪ L₁'` is always a DCFL"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "False: `{a^n b^n c^m} ∩ {a^m b^n c^n} = {a^n b^n c^n}` is NOT a CFL!",
              "False: CFL is NOT closed under complement (if it were, by De Morgan's law it would be closed under intersection too!).",
              "Correct! Since `DCFL ⊂ CFL`, `L₁ ∪ L₂` is a union of two CFLs (always CFL), and `CFL ∩ REG` is ALWAYS CFL (product construction between PDA and DFA)!",
              "False! `{a^n b^n} ∪ {a^n b^{2n}}` is the union of two DCFLs yet is NOT a DCFL."
            ],
            answer: "`L₁ ∪ L₂` (union of DCFL and CFL) and `L₂ ∩ R`",
            explanation: "CFLs are closed under union and intersection with regular languages (`CFL ∩ REG = CFL`), whereas DCFLs are NOT closed under union (they ARE closed under complement)."
          },
          {
            id: "toc-q-pda-4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "CFG to PDA Conversion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the standard top-down **CFG → PDA** conversion (accepting by empty stack with a single state `q`), which pair of transitions corresponds to production `S → aSb` and terminal `a`?",
            options: [
              "`δ(q, a, S) = (q, Sb)` and `δ(q, ε, a) = (q, ε)`",
              "`δ(q, ε, S) ∋ (q, aSb)` and `δ(q, a, a) = (q, ε)`",
              "`δ(q, ε, aSb) ∋ (q, S)` and `δ(q, a, ε) = (q, a)`",
              "`δ(q, ε, S) ∋ (q, bSa)` and `δ(q, a, a) = (q, a)`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Consumes `a` while rewriting `S` (only possible in GNF-like form, not general CFG→PDA) and mixes up terminal matching.",
              "Correct! Expand variable `A` on `ε`-input by replacing `A` with `α` (`aSb` with `a` on top of stack); match terminal `a` on input with `a` on stack top and pop (`ε`).",
              "Reversed stack direction (bottom-up); standard CFG→PDA simulates LMD top-down.",
              "Pushing `bSa` reverses the order so `b` would be matched first instead of `a` (and popping `a` back doesn't consume stack!)."
            ],
            answer: "`δ(q, ε, S) ∋ (q, aSb)` and `δ(q, a, a) = (q, ε)`",
            explanation: "Top-down CFG→PDA simulates an LMD directly on the stack: ε-rules rewrite the top variable `S` to `aSb` (leftmost symbol `a` on top), and terminal rules pop matched input symbols."
          },
          {
            id: "toc-q-pda-5",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "CFL Counting & Regular Intersection",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "To prove that `L = {w ∈ {a, b, c}* : #a(w) = #b(w) = #c(w)}` is **NOT** a Context-Free Language, intersecting `L` with which regular language reduces it directly to the classic non-CFL `{a^n b^n c^n}`?",
            options: ["`(a + b + c)*`", "`a* b* c*`", "`(abc)*`", "`a+ b+`"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Intersecting with `Σ*` just leaves `L` unchanged.",
              "Correct! Since `CFL ∩ REG = CFL`, if `L` were CFL then `L ∩ a*b*c* = {a^n b^n c^n : n ≥ 0}` would have to be a CFL — contradiction!",
              "`L ∩ (abc)* = (abc)*`, which IS regular (doesn't give a contradiction!).",
              "`a+ b+` contains zero `c`s, so intersection is `∅` (regular)."
            ],
            answer: "`a* b* c*`",
            explanation: "Intersecting a candidate CFL with a regular language preserves context-freeness. `L ∩ a*b*c* = {a^n b^n c^n}`, which fails the CFL Pumping Lemma, proving `L ∉ CFL`."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 3: Context-Sensitive Languages, Turing Machines & Decidability (3 concepts)
  // ============================================================================
  {
    id: "toc-t-tm",
    title: "3. CSL, Turing Machines & Decidability",
    moduleId: "toc-mod-tm",
    moduleTitle: "Module 3 · Context-Sensitive Languages, Turing Machines & Decidability",
    summary:
      "Context-Sensitive Languages and Linear Bounded Automata, Turing Machine 7-tuple and equal-power variants, Recursive vs Recursively Enumerable languages, Halting Problem, PCP, Rice's Theorem, and the Master Decidability Matrix.",
    concepts: [
      // ----------------------------------------------------------------------
      // 8. Context-Sensitive Languages (CSL) & Linear Bounded Automata (LBA)
      // ----------------------------------------------------------------------
      {
        id: "toc-csl-lba",
        title: "Context-Sensitive Languages (CSL) & Linear Bounded Automata",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Type 1 Grammars & LBAs",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Non-contracting grammar, DLBA vs NLBA open problem, Immerman-Szelepcsényi, erasing homomorphism" },
          { exam: "TRE", priority: "Moderate", note: "Type 1 definition, LBA model, a^n b^n c^n and ww examples" },
          { exam: "SEBI", priority: "Low", note: "Conceptual hierarchy awareness" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "CSL", "CSG", "LBA", "Non-Contracting", "Immerman-Szelepcsenyi", "a^n b^n c^n", "ww"],
        definition:
          "A **Context-Sensitive Language (CSL)** (Chomsky **Type 1**) is generated by a **Context-Sensitive Grammar (CSG)** with rules **`αAβ → αγβ`** (`A ∈ V`, `α, β ∈ (V ∪ T)*`, **`γ ∈ (V ∪ T)+`** so `γ ≠ ε`) — equivalently, a **non-contracting (monotonic) grammar** where **`|LHS| ≤ |RHS|`** for every production (allowing `S → ε` only if `S` never appears on any RHS). Its exact accepting automaton is a **nondeterministic Linear Bounded Automaton (LBA)**: a Turing machine whose tape head stays strictly within the input region `[¢ ... $]` (space **`O(n)` = `NSPACE(n)`**).",
        whyItExists:
          "CFLs fail on multiple simultaneous counts (`{a^n b^n c^n}`), exact string duplication (`{ww}` — modeling variable declaration-before-use in compilers!), and arithmetic sets (`{a^p : p prime}`). CSLs capture all of these while remaining **strictly decidable** (`CSL ⊊ Recursive`) because an LBA operates in bounded `O(n)` space.",
        howItWorks:
          "1. **Equivalence of Context-Sensitive & Non-Contracting Grammars**:\n   - Context-sensitive form: `αAβ → αγβ` (`γ ≠ ε`) — `A` expands to `γ` only in context `(α, β)`.\n   - Monotonic / non-contracting form: **`|α| ≤ |β|`** (`α ∈ (V ∪ T)* V (V ∪ T)*`).\n   - Both define the exact same class **Type 1 = CSL**. Because derivations never shrink, membership is decidable (search finite sentential forms of length `≤ |w|`).\n\n2. **Linear Bounded Automaton (LBA)**:\n   - Input `w` of length `n` sits between fixed **left endmarker `¢`** and **right endmarker `$`** (read-only boundary guards the head cannot cross or overwrite).\n   - More generally, tape length is bounded by a linear function `k · n` (`O(n)` space), which can be simulated in `n` cells using a larger track/tape alphabet `Γ'`.\n   - **Why LBA membership is DECIDABLE**: Total distinct configurations of an LBA on input of length `n` are finite: **`|Q| · (n + 2) · |Γ|^n`**. If the LBA runs longer than that without accepting, it **must be repeating a configuration (looping)** — so a decider TM can detect loops and reject!\n\n3. **The Two Famous LBA Problems (High-Yield GATE Theory!)**:\n   - **1st LBA Problem — Complement Closure of CSL**: **SOLVED (YES!)** by **Immerman–Szelepcsényi Theorem (1987)**: `NSPACE(s(n)) = co-NSPACE(s(n))`, proving **`CSL` IS closed under Complement!**\n   - **2nd LBA Problem — `DLBA ?= NLBA`**: Equivalent to **`DSPACE(n) ?= NSPACE(n)`** — **STILL OPEN!** (Every textbook refers to \"LBA\" as *nondeterministic* LBA when equating it with CSL!)\n\n4. **Classic CSLs That Are NOT CFLs**:\n   - **`{a^n b^n c^n : n ≥ 1}`** (cross-check 3 equal blocks).\n   - **`{ww : w ∈ {a, b}*}`** (copy/reduplication language — models matching declared identifier names!).\n   - **`{a^n b^n c^n d^n}`**, **`{a^{n²}}`**, **`{a^{2^n}}`**, **`{a^p : p prime}`**, **`{w ∈ {a,b,c}* : #a = #b = #c}`**.\n\n5. **CSL Closure Properties & The Erasing-Homomorphism Trap**:\n   - **CLOSED under**: Union, Intersection, **Complement**, Set Difference, Concatenation, Kleene `*`/`+`, Reversal, **ε-free (non-erasing) Homomorphism**, Inverse Homomorphism, **`∩ REG`**.\n   - **NOT closed under**: **Arbitrary (erasing) Homomorphism!** Why? Take any RE language `L` accepted by a TM; encode its accepting computation histories padded with `#` (`L_hist`, which IS a CSL!), then apply an erasing homomorphism `h` deleting `#` and configs — leaving `L`! Thus erasing homomorphisms lift CSLs all the way to arbitrary **RE** languages!",
        keyDetails: [
          "**Monotonic rule**: `|LHS| ≤ |RHS|` for every production (`S → ε` allowed ONLY if `S` never appears on the RHS).",
          "**`CSL = NLBA = NSPACE(n)`** — **default LBA is nondeterministic!** Whether `DLBA = NLBA` (`DSPACE(n) = NSPACE(n)`) is **still an OPEN problem**.",
          "**Immerman–Szelepcsényi Theorem (1987)**: Proved **`CSL` IS closed under Complement** (unlike CFL and RE!).",
          "**Why Membership is Decidable for CSL**: Finite tape of length `n` limits total configurations to **`|Q| · n · |Γ|^n`**, allowing loop detection!",
          "**Why Emptiness is Undecidable for CSL**: Checking whether `L(M) = ∅` for an LBA reduces from the halting computation histories of a TM (`L_val(M, w) = ∅?` is undecidable!).",
          "**Erasing homomorphism trap**: CSL is closed under **ε-free homomorphism**, NOT arbitrary erasing homomorphism (which yields all RE languages!).",
          "**Classic CSL \\ CFL witnesses**: `{a^n b^n c^n}`, `{ww}`, `{a^{n²}}`, `{a^{2^n}}`, `{a^p : p prime}`, `{#a = #b = #c}`."
        ],
        workedExample: {
          title: "Monotonic CSG Derivation of \"aabbcc\" in {a^n b^n c^n : n ≥ 1}",
          scenario:
            "Use the classic Type 1 grammar:\n`S → aSBC | aBC`\n`CB → CZ`, `CZ → WZ`, `WZ → WC`, `WC → BC` (context-sensitive swap `CB ⇒ BC`!)\n`aB → ab`, `bB → bb`, `bC → bc`, `cC → cc`.\nCheck monotonicity (`|LHS| ≤ |RHS|`) and derive `\"aabbcc\"`.",
          expectedOutcome:
            "Every rule has `|LHS| ≤ |RHS|` (all length-preserving `2→2` except `S → aSBC` `1→4` and `S → aBC` `1→3`).\nDerivation of `\"aabbcc\"`:\n`S` ⇒ `aSBC` [1→4] ⇒ `aaBCBC` [1→3] ⇒ `aaBCZC` [CB→CZ] ⇒ `aaBWZC` [CZ→WZ] ⇒ `aaBWCC` [WZ→WC] ⇒ `aaBBCC` [WC→BC] ⇒ `aabBCC` [aB→ab] ⇒ `aabbCC` [bB→bb] ⇒ `aabbcC` [bC→bc] ⇒ **`aabbcc`** [cC→cc]."
        },
        visual: {
          title: "LBA Bounded Tape Verifying \"aabbcc\" (Space Strictly = n = 6)",
          caption: "Left/right endmarkers ¢ and $ trap the read/write head strictly inside the input length n; symbols are overwritten in place (X, Y, Z).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "¢", value: "¢", address: "bound", highlight: "dim" },
              { index: "0", value: "X", address: "was a", highlight: "success" },
              { index: "1", value: "a", address: "unmatched", highlight: "accent" },
              { index: "2", value: "Y", address: "was b", highlight: "success" },
              { index: "3", value: "b", address: "unmatched", highlight: "accent" },
              { index: "4", value: "Z", address: "was c", highlight: "success" },
              { index: "5", value: "c", address: "unmatched", highlight: "accent" },
              { index: "$", value: "$", address: "bound", highlight: "dim" }
            ],
            pointers: [
              { label: "LBA head (pass 2)", cellIndex: 2, color: "accent" }
            ],
            bracket: { from: 1, to: 6, label: "Strictly n = 6 cells (no infinite blank tape!)" }
          },
          components: [
            { label: "Endmarkers ¢ and $", desc: "Prevent the tape head from escaping past the input boundary; enforces O(n) space." },
            { label: "In-place Marks X, Y, Z", desc: "Overwrites matched a, b, c directly in existing cells using expanded tape alphabet Γ." },
            { label: "Finite Config Space", desc: "At most |Q|·(n+2)·|Γ|^n configs guarantee decidable membership (loops detectable)." }
          ],
          walkthroughSteps: [
            "Input \"aabbcc\" sits bounded between ¢ and $ (6 writable cells total).",
            "Pass 1: replace first 'a' with X, scan right to replace first 'b' with Y, scan right to replace first 'c' with Z, rewind to ¢.",
            "Pass 2: repeat on remaining unmatched a (cell 2), b (cell 4), c (cell 6).",
            "Pass 3: verify only X, Y, Z appear between ¢ and $ in exact order X+ Y+ Z+ → ACCEPT!"
          ]
        },
        comparisonTable: {
          title: "CFL (Type 2) vs CSL (Type 1) vs Recursive (DEC)",
          headers: ["Property", "CFL (Type 2)", "CSL (Type 1)", "Recursive (DEC)"],
          rows: [
            ["Grammar Rule", "`A → α`", "`|LHS| ≤ |RHS|` (`αAβ → αγβ`)", "Decider TM (no simple grammar)"],
            ["Automaton", "NPDA", "LBA (nondeterministic)", "Always-halting TM"],
            ["Memory / Tape", "1 unbounded LIFO stack", "Bounded `O(n)` tape", "Unbounded tape (halts!)"],
            ["Complement closed?", "**NO**", "**YES** (Immerman–Szelepcsényi)", "**YES**"],
            ["Intersection closed?", "**NO**", "**YES**", "**YES**"],
            ["Membership (`w ∈ L`)", "Decidable (`O(n^3)` CYK)", "Decidable (`NSPACE(n)`)", "Decidable"],
            ["Emptiness (`L = ∅`)", "Decidable", "**UNDECIDABLE**", "**UNDECIDABLE**"],
            ["Classic witness", "`a^n b^n`, `ww^R`", "`a^n b^n c^n`, `ww`", "`L` diagonalized outside `NSPACE(n)`"]
          ]
        },
        examples: [
          {
            title: "In-Place Linear-Space LBA Recognizer for {a^n b^n c^n} (Python)",
            description: "Simulates the strict in-place cell overwriting (X/Y/Z) without allocating any extra unbounded memory.",
            language: "python",
            code: `def lba_anbncn(s: str) -> bool:
    if not s:
        return False
    tape = ["¢"] + list(s) + ["$"]
    n = len(s)
    # Verify structure is strictly a+ b+ c+
    phase = 0
    for ch in s:
        if ch == "a" and phase == 0:
            pass
        elif ch == "b" and phase in (0, 1):
            phase = 1
        elif ch == "c" and phase in (1, 2):
            phase = 2
        else:
            return False
    if phase != 2:
        return False
    # In-place X, Y, Z marking within indices 1..n
    while True:
        i = next((k for k in range(1, n + 1) if tape[k] == "a"), None)
        j = next((k for k in range(1, n + 1) if tape[k] == "b"), None)
        k = next((k for k in range(1, n + 1) if tape[k] == "c"), None)
        if i is None and j is None and k is None:
            return True
        if None in (i, j, k):
            return False
        tape[i], tape[j], tape[k] = "X", "Y", "Z"

for w in ["abc", "aabbcc", "aabbc", "abcc", "abacbc"]:
    print(f"{w!r:8} -> {lba_anbncn(w)}")`,
            output: `'abc'    -> True
'aabbcc' -> True
'aabbc'  -> False
'abcc'   -> False
'abacbc' -> False`
          }
        ],
        prosCons: {
          advantages: [
            "Strictly stronger than CFL (handles `{a^n b^n c^n}` and `{ww}`) while keeping membership decidable",
            "Cleanly closed under union, intersection, and complement (Boolean algebra)"
          ],
          disadvantages: [
            "Emptiness, finiteness, and equivalence are all undecidable for LBAs/CSGs",
            "Worst-case membership is PSPACE-complete (intractable for practical compiler front-ends)"
          ],
          useCases: [
            "Theoretical bridge between CFL parsing and general Turing computability",
            "Modeling semantic checks (e.g., identifier declaration matching `ww`) and `NSPACE(n)` complexity"
          ]
        },
        examPoints: [
          "Type 1 CSG rule: **`|LHS| ≤ |RHS|`** (exception `S → ε` only if `S` never appears on RHS).",
          "`CSL` is accepted by **nondeterministic LBA** (`NSPACE(n)`); whether **`DLBA = NLBA`** (`DSPACE(n) = NSPACE(n)`) is **OPEN**!",
          "**Immerman–Szelepcsényi (1987)** proved **`CSL` IS closed under Complement**.",
          "CSL **membership** is **Decidable**; CSL **emptiness, finiteness, universality, equivalence** are ALL **Undecidable**!",
          "CSL is closed under **ε-free homomorphism**, **NOT** erasing homomorphism (which produces arbitrary RE languages!)."
        ],
        relatedConceptIds: ["toc-pda-convert", "toc-turing-machines", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-csl-1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "CSG Production Form",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which production rule violates the **non-contracting (Type 1 CSG)** constraint (assuming `S` appears on the RHS of `A → SB`)?",
            options: [
              "`aB → ba`",
              "`αAβ → αγβ` with `γ = bc`",
              "`AB → a`",
              "`S → aBC`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Length-preserving (`|aB| = 2 ≤ |ba| = 2`) — valid Type 1!",
              "`|αAβ| = |α| + 1 + |β| < |α| + 2 + |β| = |αbcβ|` — valid Type 1!",
              "Correct! `|LHS| = 2 > |RHS| = 1`, which **contracts** (shrinks) the sentential form — forbidden in Type 1 CSG (only allowed in Type 0!).",
              "`|S| = 1 < |aBC| = 3` — valid Type 1!"
            ],
            answer: "`AB → a`",
            explanation: "Every production in a Type 1 monotonic/CSG must satisfy `|LHS| ≤ |RHS|`. `AB → a` reduces length from 2 to 1, making it strictly a Type 0 rule."
          },
          {
            id: "toc-q-csl-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "LBA Open Problems",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately reflects the status of the **two classical LBA problems**?",
            options: [
              "Both `CSL` complement closure and `DLBA = NLBA` are proven TRUE",
              "`CSL` is proven closed under complement (Immerman–Szelepcsényi), while `DLBA ?= NLBA` remains OPEN",
              "`CSL` is proven NOT closed under complement, while `DLBA = NLBA` is proven FALSE",
              "Both problems remain open"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`DLBA ?= NLBA` (`DSPACE(n) ?= NSPACE(n)`) has NOT been resolved.",
              "Correct! Immerman and Szelepcsényi (1987) proved `NSPACE(n) = co-NSPACE(n)` (CSL closed under complement); `DLBA ?= NLBA` is still open.",
              "CSL IS closed under complement, and `DLBA ≠ NLBA` is unproven.",
              "The first problem (complement closure) was famously solved in 1987!"
            ],
            answer: "`CSL` is proven closed under complement (Immerman–Szelepcsényi), while `DLBA ?= NLBA` remains OPEN",
            explanation: "Immerman–Szelepcsényi settled Kuroda's 1st LBA problem (`CSL = co-CSL`), leaving the 2nd problem (`DLBA ?= NLBA`) open."
          },
          {
            id: "toc-q-csl-3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "CSL vs CFL Classics",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which language is a **Context-Sensitive Language** that is **NOT** a Context-Free Language?",
            options: [
              "`{w w^R : w ∈ {a, b}*}`",
              "`{a^n b^n : n ≥ 1}`",
              "`{w w : w ∈ {a, b}*}`",
              "`{a^n b^m c^m : n, m ≥ 1}`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Even palindromes `ww^R` are CFLs (accepted by NPDA).",
              "`a^n b^n` is a DCFL (even simpler than general CFL).",
              "Correct! Duplication `{ww}` preserves order (FIFO) rather than reversing (LIFO), so it fails the CFL Pumping Lemma yet is easily checked on an LBA in `O(n)` space!",
              "`a^n b^m c^m` is a DCFL (read `a+`, then match `b^m c^m` with the stack!)."
            ],
            answer: "`{w w : w ∈ {a, b}*}`",
            explanation: "`{ww}` and `{a^n b^n c^n}` are the two textbook witnesses separating `CFL ⊊ CSL`."
          },
          {
            id: "toc-q-csl-4",
            type: "Technical",
            difficulty: "Advanced",
            subtopic: "CSL Closure Under Homomorphism",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is the class of **CSLs** NOT closed under **arbitrary (erasing) homomorphism**, even though it IS closed under **ε-free homomorphism**?",
            options: [
              "Because LBAs cannot read input symbols longer than length 1",
              "Because erasing padding symbols from valid TM computation histories (which are CSLs) can yield ANY Recursively Enumerable language!",
              "Because erasing symbols creates ambiguity in CFG derivations",
              "Because complement closure conflicts with erasing symbols"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "LBAs can easily simulate multi-symbol blocks via a larger tape alphabet.",
              "Correct! Padding every accepting TM computation history with enough blanks turns it into a CSL; erasing the history/padding with a homomorphism leaves the exact arbitrary RE language `L(M)`!",
              "Ambiguity applies to grammars, not to why CSL jumps to RE.",
              "Erasing homomorphisms preserve REG, CFL, and RE (all non-closed/closed independently of complement!)."
            ],
            answer: "Because erasing padding symbols from valid TM computation histories (which are CSLs) can yield ANY Recursively Enumerable language!",
            explanation: "Every RE language equals `h(L_csl)` for some CSL and erasing homomorphism `h`. If CSL were closed under erasing homomorphism, we would get `CSL = RE`, contradicting `CSL ⊊ REC ⊊ RE`!"
          },
          {
            id: "toc-q-csl-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Decidability of LBA Membership",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is the **membership problem** (`w ∈ L(M)?`) **decidable** for an LBA `M`, whereas it is **undecidable** for a general Turing Machine?",
            options: [
              "LBAs are always deterministic and cannot loop",
              "An LBA on input length `n` has only finitely many possible configurations (`|Q| · (n + 2) · |Γ|^n`), so infinite loops are detectable",
              "Every LBA accepts in at most `O(n²)` steps",
              "LBAs cannot overwrite tape symbols"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "LBAs are nondeterministic AND can easily loop forever inside the bounded tape!",
              "Correct! Because the tape never grows past `n` cells, the total configuration space is finite (`|Q|·(n+2)·|Γ|^n`). By Pigeonhole Principle, exceeding that step count guarantees a cycle (infinite loop) → reject!",
              "False: LBA runtime can be exponential `2^{O(n)}` (PSPACE-complete).",
              "False: LBAs overwrite tape symbols freely within `[¢ ... $]`."
            ],
            answer: "An LBA on input length `n` has only finitely many possible configurations (`|Q| · (n + 2) · |Γ|^n`), so infinite loops are detectable",
            explanation: "A general TM has an unbounded tape and infinitely many configurations, making loop detection undecidable. Bounding tape length to `n` makes configurations finite, so a step counter turns every LBA into a decider!"
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 9. Turing Machines, Variants & Recursive vs Recursively Enumerable
      // ----------------------------------------------------------------------
      {
        id: "toc-turing-machines",
        title: "Turing Machines, Variants & REC vs RE Languages",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Turing Machines & Computability",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Equal-power variants, 2-stack PDA, 2-counter machine, REC vs RE, Post's theorem" },
          { exam: "TRE", priority: "Moderate", note: "7-tuple TM, Church-Turing thesis, halting vs looping" },
          { exam: "SEBI", priority: "Low", note: "Conceptual foundations of algorithms and computability" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "Turing Machine", "Multi-Tape TM", "NDTM", "2-Stack PDA", "Recursive", "Recursively Enumerable", "UTM"],
        definition:
          "A **Turing Machine (TM)** is a 7-tuple `M = (Q, Σ, Γ, δ, q₀, B, F)` with finite states `Q`, input alphabet `Σ`, tape alphabet `Γ ⊇ Σ`, blank symbol **`B ∈ Γ \\ Σ`** filling an unbounded read/write tape, start state `q₀`, accepting states `F`, and transition **`δ: Q × Γ → Q × Γ × {L, R}`**. A language `L` is **Recursive (REC / Decidable)** if a TM **halts on ALL inputs** (accepts `w ∈ L`, rejects `w ∉ L`). It is **Recursively Enumerable (RE / Turing-Recognizable)** if a TM accepts `w ∈ L`, and for `w ∉ L` it may **either reject OR loop forever**.",
        whyItExists:
          "By the **Church–Turing Thesis**, *any* intuitively computable algorithm can be executed by a Turing Machine (note: it is a thesis/hypothesis, NOT a mathematically provable theorem!). Separating **REC** (guaranteed halting) from **RE** (may loop on \"no\") draws the fundamental mathematical boundary of computation.",
        howItWorks:
          "1. **Standard TM Power Equivalence (ALL Have IDENTICAL Language Power = RE!)**:\n   - **Multi-tape TM** (`k` tapes): single-tape TM simulates `t` steps in **`O(t²)`** time — **same languages!**\n   - **Nondeterministic TM (NDTM)**: deterministic TM simulates via BFS over computation tree (exponential time slowdown, **NO extra languages!** Contrast with `NPDA > DPDA`!).\n   - **Multi-track TM**, **Semi-infinite tape TM** (bounded on left, infinite on right), **Two-way infinite tape TM**, **Stay-option `{L, R, S}` TM**, **Multi-head TM**.\n   - **2-Stack PDA**: two LIFO stacks split the tape left/right of the head → **exact TM power!** (3 stacks add NO extra power!)\n   - **2-Counter Machine** (Minsky): two unbounded non-negative integer counters → **exact TM power!** (1-counter machine is strictly weaker: `⊊ DCFL`!)\n   - **Weakened models**: Read-only TM = **Regular**; 1-stack PDA = **CFL**; Linear Bounded Automaton (LBA) = **CSL**.\n\n2. **Universal Turing Machine (UTM)**: A single fixed TM `U` taking input `⟨M, w⟩` (encoded TM + input string) and simulating `M` on `w`. Models the stored-program computer!\n\n3. **Recursive (REC) vs Recursively Enumerable (RE) vs co-RE vs Non-RE**:\n   - **REC ⊊ RE**: Every decider is a recognizer, so `REC ⊆ RE`. Strictness follows from `A_TM` / `HALT_TM ∈ RE \\ REC`!\n   - **Post's Complement Theorem (THE #1 GATE Theorem!)**: **`L` is Recursive ⇔ BOTH `L ∈ RE` AND `L̄ ∈ RE`!**\n     - Proof intuition: Run recognizer `M₁` for `L` and `M₂` for `L̄` **in parallel (dovetailing)**! Since every string `w` lies in either `L` or `L̄`, one MUST halt and accept → gives a total decider!\n   - **Corollary**: If `L ∈ RE` and `L ∉ REC` (e.g., `HALT_TM`), then **`L̄` CANNOT be in RE** (`L̄ ∈ co-RE \\ RE`)!\n   - **Non-RE, non-co-RE languages exist** (e.g., `EQ_TM` = `{⟨M₁, M₂⟩ : L(M₁) = L(M₂)}` is neither RE nor co-RE!).\n\n4. **Closure Properties of REC vs RE**:\n   - **REC**: closed under Union, Intersection, **Complement**, Difference, Concat, Kleene `*`, Reversal, ε-free Homomorphism, Inverse Homomorphism. **NOT** closed under **erasing homomorphism** (erasing drops back to RE!).\n   - **RE**: closed under Union, Intersection, Concat, Kleene `*`, Reversal, **Homomorphism (even erasing!)**, Inverse Homomorphism. **NOT** closed under **Complement** or **Set Difference**!\n   - **Note on Union/Intersection of RE**: To accept `L₁ ∪ L₂`, run `M₁` and `M₂` **in parallel (interleaved/dovetailing)** — sequential simulation fails because `M₁` might loop forever on `w ∈ L₂ \\ L₁`!\n\n5. **Countability Proof of Non-RE Languages**: Every TM is a finite string → set of all TMs is **countably infinite (`ℵ₀`)**. Set of all languages `P(Σ*)` is **uncountable (`2^{ℵ₀}`)**. Therefore, **uncountably many languages are NOT even RE** (have NO Turing machine at all!).",
        keyDetails: [
          "**`Multi-tape TM = NDTM = 2-stack PDA = 2-counter machine = Standard TM`** in language power (all = **RE**!).",
          "**NDTM vs NPDA trap**: Nondeterminism boosts PDA (`DPDA < NPDA`), **does NOT** boost FA (`DFA = NFA`) or TM (`DTM = NDTM`)!",
          "**Church–Turing Thesis**: Hypothesis/definition equating intuitive computability with TMs — **cannot be formally proved**.",
          "**Post's Theorem**: **`L ∈ REC ⇔ L ∈ RE AND L̄ ∈ RE`**. Consequently, if `L ∈ RE \\ REC`, then `L̄ ∉ RE`!",
          "**Dovetailing rule**: Simulating two RE machines for `L₁ ∪ L₂` must **interleave steps (parallel)**, never run sequentially (first could loop forever!).",
          "**`REC` erasing homomorphism trap**: `REC` is closed under complement, union, intersection, **NOT** arbitrary erasing homomorphism (which produces all of RE!).",
          "**`#TMs = ℵ₀` vs `#Languages = 2^{ℵ₀}`**: Almost all languages over `{0, 1}` are **non-RE**."
        ],
        workedExample: {
          title: "Single-Tape TM Deciding {0^n 1^n : n ≥ 1} — Step-by-Step Tape Trace",
          scenario:
            "On input `\"0011\"`, trace the classic ping-pong marking TM: mark leftmost `0 → X`, scan right past `0, Y` to mark first `1 → Y`, rewind left to `X`, move right and repeat; accept iff no `0` or `1` remains.",
          expectedOutcome:
            "1. Start: `[0] 0 1 1 B` → mark `X`, scan right: `X 0 [1] 1 B` → mark `Y`, rewind: `X [0] Y 1 B`.\n2. Pass 2: mark `X`: `X X [Y] 1 B` → skip `Y` → mark `1 → Y`: `X X Y [Y] B` → rewind to last `X`, step right: `X X [Y] Y B`.\n3. Verify pass: seeing `Y`, scan right checking only `Y` until `B`: `X X Y Y [B]` → **HALT & ACCEPT!**\nNote: If input had extra `1` (`011`), verify pass hits `1` and **HALTS & REJECTS** — halts on EVERY input, so `{0^n 1^n}` is **Recursive (DEC)**!"
        },
        visual: {
          title: "Turing Machine Tape Snapshot Deciding \"0011\" (Mid-Pass 2)",
          caption: "Unlike an LBA, the TM tape extends infinitely with blank symbols B on both sides; the head reads, writes, and moves L or R.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "−1", value: "B", address: "blank", highlight: "dim" },
              { index: "0", value: "X", address: "0→X", highlight: "success" },
              { index: "1", value: "X", address: "0→X", highlight: "success" },
              { index: "2", value: "Y", address: "1→Y", highlight: "accent" },
              { index: "3", value: "1", address: "next match", highlight: "warn" },
              { index: "4", value: "B", address: "blank", highlight: "dim" }
            ],
            pointers: [
              { label: "R/W head (q_find1)", cellIndex: 3, color: "warn" }
            ],
            bracket: { from: 1, to: 4, label: "Input region (grows freely into B if needed)" }
          },
          components: [
            { label: "Blank Cells (B)", desc: "B ∈ Γ \\ Σ represents unbounded blank memory on either side of the input." },
            { label: "Matched X, Y", desc: "Tape marks pair each 0 with exactly one 1 across passes." },
            { label: "R/W Head", desc: "Reads '1', overwrites with 'Y', and switches to q_rewind moving Left." }
          ],
          walkthroughSteps: [
            "Pass 1 replaced cell 0 ('0'→'X') and cell 2 ('1'→'Y'), then rewound to cell 1.",
            "Pass 2 replaced cell 1 ('0'→'X'), stepped right over 'Y' at cell 2, and now sits on '1' at cell 3.",
            "Head writes 'Y' at cell 3, rewinds left to cell 1 ('X'), steps right onto 'Y' at cell 2.",
            "Scan right confirms only 'Y' remains before blank 'B' at cell 4 → HALT in q_accept!"
          ]
        },
        extraVisuals: [
          {
            title: "TM Computational Power Equivalence Map",
            caption: "Adding tapes, heads, nondeterminism, or a 2nd stack/counter never surpasses the standard single-tape TM.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "weak", title: "Strictly Weaker", subtitle: "Restricted models", items: ["Read-only TM = REG", "1-Stack PDA = CFL", "1-Counter ⊊ DCFL", "LBA = CSL"], tone: "warn" },
                { id: "std", title: "Standard 1-Tape TM", subtitle: "Class: RE (Type 0)", items: ["Single infinite tape", "Deterministic δ", "Universal TM (UTM)"], tone: "success" },
                { id: "eq", title: "Identical Power (= TM)", subtitle: "Time overhead only", items: ["Multi-tape TM (O(t²))", "Nondeterministic TM (exp)", "2-Stack PDA", "≥ 2-Counter Machine"], tone: "accent" }
              ],
              links: [
                { from: "weak", to: "std", label: "strictly weaker ⊊" },
                { from: "std", to: "eq", label: "equal language power ≡" }
              ]
            },
            components: [
              { label: "Weakened Models", desc: "Restricting memory (read-only, 1 stack, O(n) tape) drops language power below RE." },
              { label: "2-Stack / 2-Counter Jump", desc: "Moving from 1 stack (CFL) to 2 stacks (or 2 counters) instantly unlocks full Turing completeness!" }
            ],
            walkthroughSteps: [
              "Start with the baseline single-tape deterministic TM (defines RE).",
              "Simulate multi-tape, multi-head, and nondeterministic TMs on 1 tape — same languages, slower time.",
              "Replace the infinite tape with 2 LIFO stacks (left & right of head) — still full Turing power!"
            ]
          }
        ],
        comparisonTable: {
          title: "Recursive (REC) vs Recursively Enumerable (RE) vs co-RE vs Non-RE",
          headers: ["Class", "w ∈ L", "w ∉ L", "Closed Under Complement?", "Canonical Example"],
          rows: [
            ["**REC** (Decidable)", "Halt & Accept", "**Halt & Reject**", "**Yes**", "`{a^n b^n c^n}`, `L(DFA) = ∅`"],
            ["**RE** (Recognizable)", "Halt & Accept", "Reject OR **Loop**", "**No**", "`A_TM`, `HALT_TM`, `PCP`"],
            ["**co-RE** (`L̄ ∈ RE`)", "Reject OR **Loop**", "Halt & Reject", "**No**", "`Ā_TM`, `H̄ALT_TM`, `L(M) = ∅`"],
            ["**Neither RE nor co-RE**", "No recognizer", "No co-recognizer", "N/A", "`EQ_TM` (`L(M₁) = L(M₂)`)"]
          ]
        },
        examples: [
          {
            title: "Single-Tape Turing Machine Simulator for {0^n 1^n : n ≥ 1} (Python)",
            description: "Executes exact (state, symbol) → (next_state, write, move) transitions and prints tape snapshots.",
            language: "python",
            code: `delta = {
    ("q0", "0"): ("q1", "X", "R"),
    ("q0", "Y"): ("q3", "Y", "R"),
    ("q1", "0"): ("q1", "0", "R"),
    ("q1", "Y"): ("q1", "Y", "R"),
    ("q1", "1"): ("q2", "Y", "L"),
    ("q2", "0"): ("q2", "0", "L"),
    ("q2", "Y"): ("q2", "Y", "L"),
    ("q2", "X"): ("q0", "X", "R"),
    ("q3", "Y"): ("q3", "Y", "R"),
    ("q3", "B"): ("qacc", "B", "R"),
}

def run_tm(word: str) -> tuple[str, int]:
    tape = list(word) + ["B"]
    head, state, steps = 0, "q0", 0
    while state != "qacc":
        if head < 0:
            tape.insert(0, "B"); head = 0
        if head >= len(tape):
            tape.append("B")
        key = (state, tape[head])
        if key not in delta:
            return "REJECT", steps
        state, write, move = delta[key]
        tape[head] = write
        head += 1 if move == "R" else -1
        steps += 1
    return "ACCEPT", steps

for s in ["01", "0011", "001", "011", "0101"]:
    verdict, st = run_tm(s)
    print(f"w={s!r:6} -> {verdict:6} in {st} steps")`,
            output: `w='01'   -> ACCEPT in 5 steps
w='0011' -> ACCEPT in 13 steps
w='001'  -> REJECT in 7 steps
w='011'  -> REJECT in 4 steps
w='0101' -> REJECT in 4 steps`
          }
        ],
        prosCons: {
          advantages: [
            "Captures every algorithm expressible in any modern programming language (Church–Turing Thesis)",
            "Simple 7-tuple model makes formal undecidability proofs clean and universal"
          ],
          disadvantages: [
            "Not guaranteed to halt on rejected inputs (RE \\ REC), making general debugging/verification impossible",
            "Quadratic or exponential slowdown when simulating multi-tape/nondeterministic variants on 1 tape"
          ],
          useCases: [
            "Defining decidability, computability, and complexity classes (P, NP, PSPACE, EXP)",
            "Proving fundamental limits of static program analyzers and compilers"
          ]
        },
        examPoints: [
          "Equal power to standard TM: **Multi-tape TM, NDTM, 2-stack PDA, ≥2-counter machine, Semi-infinite tape TM**.",
          "Weakened models: **Read-only TM = REG**, **1-stack PDA = CFL**, **LBA = CSL**.",
          "**Post's Theorem**: **`L` is REC ⇔ `L ∈ RE` AND `L̄ ∈ RE`**.",
          "RE is closed under `∪, ∩, ·, *, R, h, h⁻¹` — **NOT** Complement or Set Difference!",
          "Union of two RE languages uses **parallel interleaving (dovetailing)**, never sequential execution."
        ],
        relatedConceptIds: ["toc-csl-lba", "toc-decidability", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-tm-1",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "TM Variants Power",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following models is **STRICTLY MORE powerful** than a standard single-tape deterministic Turing Machine?",
            options: [
              "A 5-tape deterministic Turing Machine",
              "A nondeterministic Turing Machine (NDTM)",
              "A 3-stack Pushdown Automaton",
              "None of the above — all accept the exact same class of languages (RE)"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "A `k`-tape TM can be simulated on 1 tape with quadratic `O(t²)` time slowdown — identical languages!",
              "An NDTM can be simulated deterministically via BFS dovetailing — identical languages (unlike `NPDA > DPDA`)!",
              "Even a 2-stack PDA already equals a TM; adding a 3rd stack grants zero extra language power!",
              "Correct! By simulation theorems and the Church–Turing Thesis, all three recognize the exact same class: Recursively Enumerable (RE) languages."
            ],
            answer: "None of the above — all accept the exact same class of languages (RE)",
            explanation: "Unlike PDAs (where nondeterminism adds power), multi-tape, nondeterministic, and multi-stack (≥2) machines all recognize the exact same RE class as a standard 1-tape TM."
          },
          {
            id: "toc-q-tm-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Post's Complement Theorem",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Suppose `L` is **Recursively Enumerable (RE)**, and its complement `L̄` is **NOT** Recursively Enumerable. Which statement MUST hold?",
            options: [
              "`L` is Recursive (Decidable)",
              "`L` is Undecidable (in `RE \\ REC`)",
              "`L` is a Context-Free Language",
              "`L̄` is Recursive"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "If `L` were Recursive, `L̄` would also be Recursive (since REC is closed under complement), hence `L̄ ∈ RE` — contradiction!",
              "Correct! By Post's Theorem (`L ∈ REC ⇔ L ∈ RE ∧ L̄ ∈ RE`), since `L ∈ RE` and `L̄ ∉ RE`, `L` cannot be Recursive — it is strictly `RE \\ REC` (undecidable, e.g., `HALT_TM`)!",
              "Every CFL is Recursive, which would force `L̄ ∈ RE`.",
              "`REC ⊆ RE`, so `L̄` cannot be Recursive if `L̄ ∉ RE`."
            ],
            answer: "`L` is Undecidable (in `RE \\ REC`)",
            explanation: "Post's theorem equates `REC` with `RE ∩ co-RE`. Missing `co-RE` immediately traps `L` in `RE \\ REC` (semi-decidable / undecidable)."
          },
          {
            id: "toc-q-tm-3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Counter Machines & Weakened Models",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the minimum number of unbounded integer **counters** needed for a counter machine to simulate ANY Turing Machine?",
            options: ["1 counter", "2 counters", "3 counters", "Unboundedly many counters"],
            correctOptionIndex: 1,
            optionExplanations: [
              "A 1-counter machine cannot even recognize `{wcw^R}` — it is strictly weaker than a DCFL!",
              "Correct! Minsky's theorem proves **2 counters** suffice to simulate a 2-stack PDA (encoding each binary stack as an integer in base 2/3) and hence any Turing Machine!",
              "3 counters make the encoding simpler, but 2 counters are already Turing-complete (minimum = 2!).",
              "Only 2 counters are needed regardless of TM complexity."
            ],
            answer: "2 counters",
            explanation: "A 1-counter machine is strictly weaker than a DPDA. Jumping to **2 counters** (Minsky machine) instantly achieves full Turing-machine power!"
          },
          {
            id: "toc-q-tm-4",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "RE Closure & Dovetailing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `L₁ ∈ RE` and `L₂ ∈ REC`, which of the following is guaranteed to be **RE** (though not necessarily REC)?",
            options: [
              "`L̄₁` (complement of `L₁`)",
              "`L₁ - L₂` (`L₁ ∩ L̄₂`)",
              "`L₂ - L₁` (`L₂ ∩ L̄₁`)",
              "None of them"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`RE` is NOT closed under complement (e.g., `H̄ALT_TM ∉ RE`).",
              "Correct! Since `L₂ ∈ REC`, `L̄₂ ∈ REC ⊆ RE`. Then `L₁ - L₂ = L₁ ∩ L̄₂` is the **intersection of two RE languages**, which is ALWAYS **RE**!",
              "If `L₂ = Σ*`, then `L₂ - L₁ = L̄₁`, which need NOT be RE!",
              "Option B is guaranteed RE!"
            ],
            answer: "`L₁ - L₂` (`L₁ ∩ L̄₂`)",
            explanation: "`L₁ - L₂ = L₁ ∩ L̄₂`. Complementing Recursive `L₂` stays Recursive (`⊆ RE`), and `RE ∩ RE = RE`. By contrast, `L₂ - L₁` complements `L₁`, escaping RE."
          },
          {
            id: "toc-q-tm-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Countability of TMs vs Languages",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why must **non-Recursively Enumerable** languages exist over `Σ = {0, 1}`?",
            options: [
              "Because Turing Machines cannot read binary alphabets",
              "Because there are only countably infinitely many TMs (`ℵ₀`), while there are uncountably many languages (`2^{ℵ₀}`)",
              "Because every TM halts in finite time",
              "Because the Halting Problem is recursive"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "TMs trivially read `{0, 1}`.",
              "Correct! Each TM has a finite string encoding (`⟨M⟩ ∈ {0,1}*`), so `|#TMs| = ℵ₀`. Languages are subsets of `Σ*` (`|P(Σ*)| = 2^{ℵ₀}`). By Cantor's theorem, `ℵ₀ < 2^{ℵ₀}`, so uncountably many languages have no TM!",
              "False: TMs can loop forever on rejected inputs.",
              "False: the Halting Problem is undecidable."
            ],
            answer: "Because there are only countably infinitely many TMs (`ℵ₀`), while there are uncountably many languages (`2^{ℵ₀}`)",
            explanation: "A counting argument (Cantor) proves not just that non-RE languages exist, but that **almost all** formal languages cannot even be recognized by any algorithm."
          }
        ]
      },

      // ----------------------------------------------------------------------
      // 10. Decidability, Undecidability, Halting Problem, PCP & Rice's Theorem
      // ----------------------------------------------------------------------
      {
        id: "toc-decidability",
        title: "Decidability, Halting Problem, PCP & Rice's Theorem",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "Undecidability & Master Matrix",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "#1 GATE topic: Master Decidability Matrix, Rice's theorem syntactic/semantic traps, PCP" },
          { exam: "TRE", priority: "Moderate", note: "Halting problem, decidable vs undecidable basics" },
          { exam: "SEBI", priority: "Low", note: "Conceptual limits of automated bug/halting detection" },
          { exam: "RBI", priority: "Low", note: "Conceptual familiarity only" }
        ],
        syllabusTags: ["TOC", "Decidability", "Undecidability", "Halting Problem", "Rice's Theorem", "PCP", "Reduction", "Matrix"],
        definition:
          "A decision problem `A` is **Decidable (Recursive)** if a Turing Machine halts with the correct YES/NO answer on **every** input instance; otherwise it is **Undecidable**. **Rice's Theorem** states that **every non-trivial semantic property** (a property depending *only* on the language `L(M)`, NOT on `M`'s machine structure!) of Recursively Enumerable languages / Turing Machines is **undecidable**.",
        whyItExists:
          "Undecidability proves hard mathematical limits on compilers, antiviruses, and static analyzers (no program can reliably tell if arbitrary code halts, contains dead code, or is equivalent to another program). In **GATE CS**, the **Master Decidability Matrix** and **Rice's Theorem traps** appear virtually EVERY year!",
        howItWorks:
          "1. **Reduction Direction Rule (`A ≤_m B`)**:\n   - If `A` reduces to `B`: (1) `B` **Decidable ⇒ `A` Decidable**; (2) **`A` Undecidable ⇒ `B` Undecidable**!\n   - **Exam Trap**: Never reduce an undecidable problem *from* your target — reduce **KNOWN undecidable (`A_TM` / `HALT_TM`) → target `B`**!\n\n2. **Halting Problem `HALT_TM` & Acceptance Problem `A_TM`**:\n   - `A_TM = {⟨M, w⟩ : M accepts w}` and `HALT_TM = {⟨M, w⟩ : M halts on w}`.\n   - Both are **RE (semi-decidable)** — just simulate `M` on `w` using a UTM — yet **UNDECIDABLE** (diagonalization proof assuming decider `H` gives paradox `D(⟨D⟩)`!).\n   - Their complements **`Ā_TM`** and **`H̄ALT_TM`** are **NOT even RE** (co-RE only!).\n\n3. **Rice's Theorem (3-Step Decision Test for Any TM Property `P`)**:\n   - **Step 1 — Semantic?** Does `L(M₁) = L(M₂)` force `(M₁ ∈ P ⇔ M₂ ∈ P)`? **If NO (syntactic property of `M`'s states/steps/transitions!)** → Rice does **NOT** apply! Check directly — typically **DECIDABLE**! (E.g., \"`M` has ≤ 50 states\", \"`M` takes ≥ 10 steps on `ε`\", \"`M` ever writes symbol `#` in first 100 moves\" → ALL **DECIDABLE**!)\n   - **Step 2 — Non-trivial?** Is `P` true for *some* RE languages AND false for *some* RE languages (`∅ ≠ P ≠ all TMs`)? **If trivial (always true or always false!)** → **DECIDABLE**! (E.g., \"`L(M)` is RE\" = always TRUE → D; \"`L(M)` is uncountable\" = always FALSE → D!)\n   - **Step 3 — Both Semantic & Non-trivial?** → **UNDECIDABLE!** (E.g., `L(M) = ∅`, `L(M) ≠ ∅`, `L(M) = Σ*`, `L(M)` finite, `L(M)` regular, `L(M)` CFL, `w₀ ∈ L(M)` — ALL **U**!)\n   - **RE vs non-RE bonus trap**: Rice says **U**, NOT whether `P` is RE! Remember **`L(M) ≠ ∅`** IS **RE** (dovetail inputs to accept if any halts), whereas **`L(M) = ∅`, `L(M) = Σ*`, `L(M)` regular, `L(M)` finite, `L(M)` CFL** are **NOT even RE**!\n\n4. **Post's Correspondence Problem (PCP)**:\n   - Given domino pairs `(u_i, v_i)`, find non-empty index sequence `i₁..i_k` such that `u_{i₁}...u_{i_k} = v_{i₁}...v_{i_k}`.\n   - Over **`|Σ| ≥ 2` (binary or larger)**: **UNDECIDABLE** (yet **RE** — enumerate sequences!).\n   - Over **unary alphabet `|Σ| = 1`**: **DECIDABLE**! (Just check lengths!)\n   - Used to prove CFG **ambiguity**, CFG **intersection emptiness** (`L₁ ∩ L₂ = ∅`), and DPDA **disjointness** are ALL undecidable!\n\n5. **Key Tricky Matrix Cells to Memorize (See Visual Below!)**:\n   - **DCFL (DPDA)**: **`L₁ = L₂` (Equivalence) is DECIDABLE** (Sénizergues 1997!), **`L = Σ*` (Universality) is D**, **`L ∈ REG` (Regularity) is D** (Stearns 1967!), **YET `L₁ ⊆ L₂` (Subset) and `L₁ ∩ L₂ = ∅` (Disjointness) are UNDECIDABLE!**\n   - **CFL (CFG/NPDA)**: Membership (`w ∈ L`), Emptiness (`L = ∅`), Finiteness (`|L| < ∞`) are **D**! **Everything else** (Universality, Equivalence, Subset, Disjointness, Ambiguity, Regularity) is **UNDECIDABLE**!\n   - **Mixed `REG` vs `CFL` Trap**: **`L(G) ⊆ R` IS DECIDABLE** (check `L(G) ∩ R̄ = ∅`, which is CFL emptiness!), whereas **`R ⊆ L(G)`** and **`L(G) = R`** are **UNDECIDABLE**!\n   - **CSL (LBA)**: **ONLY Membership is D**; Emptiness, Finiteness, Universality, Equivalence are ALL **U**!",
        keyDetails: [
          "**#1 DCFL Miracle**: **`DCFL₁ = DCFL₂` is DECIDABLE** (Sénizergues), **`L(DPDA) = Σ*` is D**, **`L(DPDA) ∈ REG` is D**, **yet `DCFL₁ ⊆ DCFL₂` and `DCFL₁ ∩ DCFL₂ = ∅` are UNDECIDABLE!**",
          "**CFL Big Three**: Only **Membership, Emptiness, Finiteness** are decidable for general CFGs; Universality, Equivalence, Ambiguity, Regularity, Disjointness are **ALL Undecidable**!",
          "**CSL**: **Membership is D** (finite configs); Emptiness and Finiteness are **U**!",
          "**Rice's Theorem Trap 1 (Syntactic)**: 'Does `M` have ≤ 10 states?' or 'Does `M` halt in ≤ 100 steps on `w`?' is **DECIDABLE** — Rice only covers **semantic** properties of `L(M)`!",
          "**Rice's Theorem Trap 2 (Trivial)**: 'Is `L(M)` RE?' is trivially TRUE for every TM → **DECIDABLE**! Also Rice applies **only to TMs**, never DFAs/CFGs!",
          "**`L(G) ⊆ R` vs `R ⊆ L(G)`**: For CFG `G` and regular `R`, **`L(G) ⊆ R` IS D** (`L(G) ∩ R̄ = ∅`), while **`R ⊆ L(G)`** and **`L(G) = R`** are **U**!",
          "**PCP**: Binary (`|Σ| ≥ 2`) is **Undecidable (RE)**; Unary (`|Σ| = 1`) is **Decidable**!"
        ],
        workedExample: {
          title: "Diagonalization Proof That HALT_TM Is Undecidable",
          scenario:
            "Assume a decider TM `H(⟨M, w⟩)` exists that always halts and returns `ACCEPT` iff `M` halts on `w`. Construct the paradox machine `D(⟨M⟩)` to derive a contradiction.",
          expectedOutcome:
            "Define `D(⟨M⟩)`:\n1. Run `H(⟨M, ⟨M⟩⟩)` (ask whether `M` halts when fed its own encoding!).\n2. If `H` returns **`ACCEPT`** (`M` halts on `⟨M⟩`), **`D` enters an INFINITE LOOP**.\n3. If `H` returns **`REJECT`** (`M` loops on `⟨M⟩`), **`D` HALTS**.\nNow run **`D(⟨D⟩)`**:\n- If `D` halts on `⟨D⟩`, then `H` returns `ACCEPT`, forcing `D` to **loop forever** (contradiction!).\n- If `D` loops on `⟨D⟩`, then `H` returns `REJECT`, forcing `D` to **halt** (contradiction!).\nHence no decider `H` can exist: **`HALT_TM` is undecidable!**"
        },
        visual: {
          title: "THE #1 GATE Master Decidability Matrix (D = Decidable, U = Undecidable)",
          caption: "Green = Decidable (algorithm exists); Amber = Undecidable (no algorithm exists). Memorize the sharp breaks at DCFL, CFL, and CSL!",
          spec: {
            kind: "matrix-dp",
            rowHeaders: [
              "Membership (w ∈ L)",
              "Emptiness (L = ∅)",
              "Finiteness (|L| < ∞)",
              "Universality (L = Σ*)",
              "Equivalence (L₁ = L₂)",
              "Subset (L₁ ⊆ L₂)",
              "Disjointness (L₁∩L₂=∅)",
              "Regularity (L ∈ REG)",
              "Ambiguity (Grammar)"
            ],
            colHeaders: ["REG", "DCFL", "CFL", "CSL", "REC", "RE"],
            cells: [
              [{ value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "U*", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "D", highlight: "success" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "D†", highlight: "accent" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "U†", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "D‡", highlight: "accent" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }],
              [{ value: "D", highlight: "success" }, { value: "N/A§", highlight: "dim" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }, { value: "U", highlight: "warn" }]
            ],
            footnote: "*RE Membership (A_TM) is RE (semi-decidable) but NOT D. †DCFL Equivalence is D (Sénizergues 1997), yet DCFL Subset & Disjointness are U! ‡DCFL Regularity is D (Stearns 1967). §LR(k) grammars are inherently unambiguous; testing if an arbitrary CFG is DCFL is U."
          },
          components: [
            { label: "REG Column (All D!)", desc: "Every standard decision problem is decidable for finite automata / regular languages." },
            { label: "DCFL Quirks", desc: "Universality, Equivalence (†), and Regularity (‡) are D — while Subset and Disjointness are U!" },
            { label: "CFL & CSL Drops", desc: "CFL loses Universality/Equivalence/Ambiguity; CSL keeps ONLY Membership!" }
          ],
          walkthroughSteps: [
            "Read column REG: 100% decidable across every row.",
            "Move to DCFL: keeps Emptiness, Finiteness, Universality (via complement!), Equivalence (†), and Regularity (‡) — loses Subset and Disjointness!",
            "Move to CFL: keeps Membership (CYK), Emptiness, Finiteness — loses everything below line 3!",
            "Move to CSL: keeps only Membership (finite LBA configs); Emptiness immediately becomes U!",
            "Move to RE: even Membership (A_TM) is U (though RE / semi-decidable)."
          ]
        },
        extraVisuals: [
          {
            title: "Rice's Theorem 3-Step Classification Flowchart",
            caption: "Avoid Rice's Theorem traps by checking Semantic (depends only on L(M)?) AND Non-Trivial (some yes, some no) before calling a TM property Undecidable.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "q1", title: "1. About TM M?", subtitle: "Not DFA / CFG / LBA", items: ["If DFA/CFG → use Matrix!"], tone: "neutral" },
                { id: "q2", title: "2. Semantic (L(M))?", subtitle: "Same L ⇒ same answer?", items: ["NO (states/steps) → likely D!"], tone: "warn" },
                { id: "q3", title: "3. Non-Trivial?", subtitle: "Some RE yes & some no?", items: ["NO (all/none) → DECIDABLE!"], tone: "accent" },
                { id: "res", title: "UNDECIDABLE!", subtitle: "By Rice's Theorem", items: ["Check separately if RE or co-RE"], tone: "error" }
              ],
              links: [
                { from: "q1", to: "q2", label: "Yes" },
                { from: "q2", to: "q3", label: "Yes (Semantic)" },
                { from: "q3", to: "res", label: "Yes (Non-trivial)" }
              ]
            },
            components: [
              { label: "Syntactic Exit (Step 2)", desc: "Questions about state count, transition table, or step bound on w bypass Rice and are typically decidable." },
              { label: "Trivial Exit (Step 3)", desc: "Always-true ('L(M) is RE') or always-false ('L(M) is uncountable') properties are trivially decidable." }
            ],
            walkthroughSteps: [
              "Confirm the input is a Turing Machine (not a DFA, DPDA, or CFG).",
              "Test semantics: swap M with another TM M' where L(M) = L(M') — if the answer can flip, it is syntactic!",
              "Test triviality: exhibit one TM satisfying P and one violating P.",
              "If both checks pass YES, conclude immediately: P is UNDECIDABLE."
            ]
          }
        ],
        comparisonTable: {
          title: "Rapid-Fire Rice's Theorem Verdicts (GATE Favorites)",
          headers: ["Decision Problem on Given TM `M`", "Semantic?", "Trivial?", "Verdict"],
          rows: [
            ["\"Does `M` have ≤ 50 states?\"", "**NO** (syntactic)", "No", "**DECIDABLE**"],
            ["\"Does `M` halt within 1000 steps on `ε`?\"", "**NO** (step bound)", "No", "**DECIDABLE**"],
            ["\"Does `M` move left on input `ε`?\"", "**NO** (syntactic on `ε`)", "No", "**DECIDABLE** (repeats state on all-blank tape if never moves L)"],
            ["\"Is `L(M)` Recursively Enumerable?\"", "Yes", "**YES** (always True)", "**DECIDABLE**"],
            ["\"Is `L(M) = ∅`?\"", "Yes", "No", "**UNDECIDABLE** (non-RE!)"],
            ["\"Is `L(M) ≠ ∅`?\"", "Yes", "No", "**UNDECIDABLE** (but RE!)"],
            ["\"Is `L(M)` regular / finite / CFL?\"", "Yes", "No", "**UNDECIDABLE** (non-RE!)"],
            ["\"Does `L(M)` contain at least 10 strings?\"", "Yes", "No", "**UNDECIDABLE** (but RE!)"]
          ]
        },
        examples: [
          {
            title: "Mixed-Family & PCP Quick Reference + Python Unary PCP Solver",
            description: "Shows why unary PCP (|Σ| = 1) is trivially decidable by checking length sign differences, unlike binary PCP (undecidable).",
            language: "python",
            code: `# Unary PCP over Sigma = {"a"}: each domino (a^x, a^y) has diff d = x - y.
# Non-empty solution exists iff some d == 0, OR both a d > 0 and a d < 0 exist!
def unary_pcp_decidable(dominoes: list[tuple[str, str]]) -> bool:
    diffs = [len(u) - len(v) for u, v in dominoes]
    has_zero = any(d == 0 for d in diffs)
    has_pos = any(d > 0 for d in diffs)
    has_neg = any(d < 0 for d in diffs)
    return has_zero or (has_pos and has_neg)

print("Unary {(aa, a), (a, aaa)} ->", unary_pcp_decidable([("aa", "a"), ("a", "aaa")]))
print("Unary {(aa, a), (aaa, a)} ->", unary_pcp_decidable([("aa", "a"), ("aaa", "a")]))
print("Unary {(aa, aa)}          ->", unary_pcp_decidable([("aa", "aa")]))

# Mixed REG vs CFG summary rules:
# 1. L(CFG) <= L(REG) : DECIDABLE (check L(CFG) ∩ complement(L(REG)) == empty)
# 2. L(REG) <= L(CFG) : UNDECIDABLE (includes universality Sigma* <= L(CFG))
# 3. L(CFG) == L(REG) : UNDECIDABLE`,
            output: `Unary {(aa, a), (a, aaa)} -> True
Unary {(aa, a), (aaa, a)} -> False
Unary {(aa, aa)}          -> True`
          }
        ],
        prosCons: {
          advantages: [
            "Master matrix + Rice's Theorem instantly resolve dozens of high-weight GATE MCQs with zero guesswork",
            "Reductions (`A_TM ≤_m B`) systematically prove new problems undecidable"
          ],
          disadvantages: [
            "Easy to confuse DCFL equivalence (D) with DCFL subset (U), or syntactic with semantic properties",
            "Rice's Theorem does NOT tell you whether an undecidable problem is RE or non-RE"
          ],
          useCases: [
            "Understanding impossibility of perfect antivirus scanners, deadlock detectors, and dead-code optimizers",
            "Tackling the highest-yield GATE CS Theory of Computation section"
          ]
        },
        examPoints: [
          "**DCFL Equivalence (`L₁ = L₂`) = D**, **Universality = D**, **Regularity = D**; **DCFL Subset (`L₁ ⊆ L₂`) & Disjointness = U**!",
          "**CFL**: ONLY Membership, Emptiness, Finiteness are **D**; Universality, Equivalence, Ambiguity, Regularity are **U**!",
          "**CSL**: ONLY **Membership** is **D**; Emptiness and Finiteness are **U**!",
          "**Rice's Theorem** = ONLY **non-trivial semantic** properties of `L(M)` for TMs! Syntactic/step-bounded & trivial properties are **D**!",
          "Mixed trap: **`L(CFG) ⊆ R` IS D**, while **`R ⊆ L(CFG)`** and **`L(CFG) = R`** are **U**! Binary PCP is **U**; Unary PCP is **D**!"
        ],
        relatedConceptIds: ["toc-turing-machines", "toc-csl-lba", "toc-chomsky"],
        quickRevision: [
          {
            id: "toc-q-dec-1",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Master Decidability Matrix (DCFL vs CFL)",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following decision problems is **DECIDABLE**?",
            options: [
              "Given two CFGs `G₁, G₂`, is `L(G₁) = L(G₂)`?",
              "Given two DPDAs `M₁, M₂`, is `L(M₁) ⊆ L(M₂)`?",
              "Given two DPDAs `M₁, M₂`, is `L(M₁) = L(M₂)`?",
              "Given an LBA `M`, is `L(M) = ∅`?"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "CFL equivalence is famously **UNDECIDABLE**.",
              "Trap! DCFL **inclusion/subset** (`L₁ ⊆ L₂`) is **UNDECIDABLE** (and so is DCFL disjointness!).",
              "Correct! By Sénizergues' theorem (1997), **DCFL equivalence (`L₁ = L₂`) IS DECIDABLE** — one of the most tested GATE matrix facts!",
              "CSL/LBA emptiness is **UNDECIDABLE** (only LBA membership is decidable!)."
            ],
            answer: "Given two DPDAs `M₁, M₂`, is `L(M₁) = L(M₂)`?",
            explanation: "For DPDAs: Equivalence (`L₁ = L₂`), Universality (`L = Σ*`), and Regularity (`L ∈ REG`) are **D**, while Subset (`L₁ ⊆ L₂`) and Disjointness (`L₁ ∩ L₂ = ∅`) are **U**!"
          },
          {
            id: "toc-q-dec-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Rice's Theorem Syntactic vs Semantic",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following properties of an arbitrary Turing Machine `M` is **DECIDABLE**?",
            options: [
              "`L(M)` contains at least 100 strings",
              "`M` halts on input `\"010\"` within `100` steps",
              "`L(M)` is a regular language",
              "`L(M) = Σ*`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Semantic & non-trivial → **UNDECIDABLE** by Rice's theorem (actually RE, not D).",
              "Correct! Step-bounded halting is a **syntactic/resource-bounded** property: simply simulate `M` on `\"010\"` for at most 100 steps and answer YES or NO — **always terminates!**",
              "Semantic & non-trivial → **UNDECIDABLE** by Rice's theorem (not even RE!).",
              "Semantic & non-trivial → **UNDECIDABLE** by Rice's theorem (not even RE!)."
            ],
            answer: "`M` halts on input `\"010\"` within `100` steps",
            explanation: "Rice's theorem does NOT apply to syntactic or fixed-step-bound questions. Simulating 100 steps always halts in finite time, making option B trivially decidable."
          },
          {
            id: "toc-q-dec-3",
            type: "Technical",
            difficulty: "Advanced",
            subtopic: "RE vs Non-RE Undecidable Problems",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following undecidable problems IS **Recursively Enumerable (RE / semi-decidable)**?",
            options: [
              "`{⟨M⟩ : L(M) = ∅}` (emptiness of TM)",
              "`{⟨M⟩ : L(M) ≠ ∅}` (non-emptiness of TM)",
              "`{⟨M₁, M₂⟩ : L(M₁) = L(M₂)}` (TM equivalence)",
              "`{⟨M⟩ : L(M) is regular}`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "To certify `L(M) = ∅`, you must rule out ALL infinitely many inputs — NOT RE (co-RE only!).",
              "Correct! Dovetail `M` across all strings `w ∈ Σ*`: the moment **some** `w` is accepted, halt and output YES! (If `L(M) = ∅`, loop forever — exact definition of RE!)",
              "TM equivalence is neither RE nor co-RE.",
              "Regularity of `L(M)` is neither RE nor co-RE."
            ],
            answer: "`{⟨M⟩ : L(M) ≠ ∅}` (non-emptiness of TM)",
            explanation: "Rice's theorem marks all four undecidable, yet `L(M) ≠ ∅` is positively witnessable by a single accepted string, making it **RE** (semi-decidable)!"
          },
          {
            id: "toc-q-dec-4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Mixed CFG vs Regular Decidability",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let `G` be an arbitrary Context-Free Grammar and `R` be a Regular Expression over `Σ`. Which problem is **DECIDABLE**?",
            options: [
              "`L(G) ⊆ L(R)`",
              "`L(R) ⊆ L(G)`",
              "`L(G) = L(R)`",
              "`L(G)` is unambiguous"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! `L(G) ⊆ L(R)` ⇔ **`L(G) ∩ L̄(R) = ∅`**. Since `REG` is closed under complement, `CFL ∩ REG = CFL`, and **CFL emptiness is DECIDABLE**, this is **DECIDABLE**!",
              "Undecidable! Setting `L(R) = Σ*` reduces directly to CFL universality (`Σ* ⊆ L(G)`), which is undecidable!",
              "Undecidable! Setting `L(R) = Σ*` reduces directly to CFL universality (`L(G) = Σ*`).",
              "CFG ambiguity is famously undecidable."
            ],
            answer: "`L(G) ⊆ L(R)`",
            explanation: "Rewriting `A ⊆ B` as `A ∩ B̄ = ∅` works whenever `B̄` keeps the intersection inside a class with decidable emptiness: `CFL ∩ REḠ = CFL`, whose emptiness is decidable!"
          },
          {
            id: "toc-q-dec-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Post's Correspondence Problem & Reductions",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement about **Post's Correspondence Problem (PCP)** and **many-one reductions (`A ≤_m B`)** is TRUE?",
            options: [
              "PCP is undecidable even over a unary alphabet (`|Σ| = 1`)",
              "If `A ≤_m B` and `A` is undecidable, then `B` MUST be undecidable",
              "If `A ≤_m B` and `A` is decidable, then `B` MUST be decidable",
              "General binary PCP is neither RE nor co-RE"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False! Over `|Σ| = 1`, PCP reduces to checking whether a length diff is 0 or both positive & negative diffs exist — **decidable!**",
              "Correct! If `B` had a decider, composing the reduction with `B`'s decider would decide `A` — contradiction! Hence `B` must be undecidable.",
              "Backwards! A trivial problem `A` easily reduces to an undecidable problem `B`.",
              "False! General binary PCP IS **RE** (dovetail/enumerate all finite index sequences until a match appears)."
            ],
            answer: "If `A ≤_m B` and `A` is undecidable, then `B` MUST be undecidable",
            explanation: "Reduction `A ≤_m B` means \"`B` is at least as hard as `A`\". Therefore undecidability flows forward (`A → B`), while decidability flows backward (`B → A`)."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 4: Chomsky Hierarchy & Master Synthesis (1 concept)
  // ============================================================================
  {
    id: "toc-t-hier",
    title: "4. Chomsky Hierarchy & Master Synthesis",
    moduleId: "toc-mod-hier",
    moduleTitle: "Module 4 · Chomsky Hierarchy & Master Synthesis",
    summary:
      "Complete Chomsky Hierarchy (Types 3, 2, 1, 0 plus DCFL and REC), grammar production constraints, accepting automata, master closure matrix, cross-level operations, and top competitive exam traps.",
    concepts: [
      // ----------------------------------------------------------------------
      // 11. Chomsky Hierarchy: Types 0, 1, 2, 3, Closure Matrix & Traps
      // ----------------------------------------------------------------------
      {
        id: "toc-chomsky",
        title: "Chomsky Hierarchy (Types 0–3), Closure Matrix & Traps",
        difficulty: "Beginner",
        estimatedReadMins: 14,
        subtopic: "Master Synthesis",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Grammar type classification, mixed linear trap, master closure table, cross-level ops" },
          { exam: "TRE", priority: "Moderate", note: "Types 0/1/2/3 grammar rules and accepting automata matching" },
          { exam: "SEBI", priority: "Low", note: "High-level map of regex vs parser vs general computation" },
          { exam: "RBI", priority: "Low", note: "Conceptual overview only" }
        ],
        syllabusTags: ["TOC", "Chomsky Hierarchy", "Type 0", "Type 1", "Type 2", "Type 3", "Closure Matrix", "Cross-Level"],
        definition:
          "The **Chomsky Hierarchy** classifies formal grammars and languages into four strictly nested levels from least to most powerful: **Type 3 (Regular)** ⊊ **Type 2 (Context-Free)** ⊊ **Type 1 (Context-Sensitive)** ⊊ **Type 0 (Recursively Enumerable)**. Competitive exams refine this ladder with two crucial intermediate rungs: **`FINITE ⊊ REG ⊊ DCFL ⊊ CFL ⊊ CSL ⊊ REC ⊊ RE ⊊ ALL`**.",
        whyItExists:
          "The hierarchy links **grammar syntax restrictions** directly to **automaton memory models** (none → stack → bounded tape → unbounded tape), **closure laws**, and **decidability limits**. It acts as the single one-page revision sheet tying all of TOC together before GATE, TRE, or SEBI.",
        howItWorks:
          "1. **Grammar Rules by Type** (`V` = variables, `T` = terminals, `α, β ∈ (V ∪ T)*`, `γ ∈ (V ∪ T)+`):\n   - **Type 3 — Regular (Left- OR Right-Linear, NOT mixed!)**:\n     - Right-linear: **`A → aB | a`** (or `A → ε`).\n     - Left-linear: **`A → Ba | a`** (or `A → ε`).\n     - **#1 GATE Trap**: A grammar that **mixes** left-linear AND right-linear rules (e.g., `S → aB, B → Sb | b`) is **NOT Type 3 — it is Type 2 (CFL)**! (That example generates `{a^n b^n : n ≥ 1}`!)\n     - Note: Pure linear grammar (`A → aBb | a`) is strictly between REG and CFL (also Type 2).\n   - **Type 2 — Context-Free (CFG)**: **`A → α`** (LHS must be a **SINGLE variable** `A ∈ V`; RHS can be anything including `ε`!).\n   - **Type 1 — Context-Sensitive (CSG)**: **`αAβ → αγβ`** (`γ ≠ ε`), equivalently **`|LHS| ≤ |RHS|`** (exception `S → ε` allowed only if `S` never appears on RHS).\n   - **Type 0 — Unrestricted (Phrase-Structure)**: **`α → β`** where `α` contains **at least one variable** (`α ∈ (V ∪ T)* V (V ∪ T)*`, `β` arbitrary including `ε`, shrinking allowed!).\n\n2. **Strict Inclusion Ladder & Separating Witnesses**:\n   - `FINITE ⊊ REG` — witness: `a*`.\n   - `REG ⊊ DCFL` — witness: `{a^n b^n}` or `{wcw^R}`.\n   - `DCFL ⊊ CFL` — witness: `{ww^R}` or `{a^n b^n} ∪ {a^n b^{2n}}`.\n   - `CFL ⊊ CSL` — witness: `{a^n b^n c^n}` or `{ww}` or `{a^p : p prime}`.\n   - `CSL ⊊ REC` — witness: diagonalized `L_diag` outside `NSPACE(n)` (hierarchy theorem!).\n   - `REC ⊊ RE` — witness: `A_TM`, `HALT_TM`, binary `PCP`.\n   - `RE ⊊ ALL` — witness: `Ā_TM`, `H̄ALT_TM`, `L(M) = ∅`, `EQ_TM`.\n\n3. **Cross-Level Combination Laws (Major GATE Favorite!)**:\n   - **`FINITE ∪ L`** and **`FINITE ∩ L`**: `FINITE ∩ L` is **always FINITE** (hence Regular!). `FINITE ∪ L` stays in the **exact class of `L`** (for REG/DCFL/CFL/CSL/REC/RE!).\n   - **`REG ∪ CFL = CFL`**, **`REG ∩ CFL = CFL`**, **`CFL - REG = CFL`** (since `REḠ = REG`!).\n   - **TRAP — `REG - CFL = REG ∩ CFL̄`**: Take `REG = Σ*`, yields `CFL̄`, which need **NOT be CFL**!\n   - **`CFL ∪ CSL = CSL`**, **`CFL ∩ CSL = CSL`**.\n   - **`REC ∪ RE = RE`**, **`REC ∩ RE = RE`**, **`RE - REC = RE`** (`RE ∩ REC̄ = RE`), **TRAP — `REC - RE = REC ∩ RĒ`** need **NOT be RE**!\n   - **Union/Intersection of Non-Regular with Regular**: *can* become Regular! (E.g., `{a^n b^n} ∪ Σ* = Σ*`, `{a^n b^n} ∩ ∅ = ∅`!)\n\n4. **Master Grammar-Class Identification Heuristic**: Always find the **most restrictive (highest numbered)** type a grammar *form* satisfies — **WARNING**: a Type 0 grammar *can still generate a regular language*! Classification of the **language** is about the *best* grammar/machine that exists for `L` (and deciding whether a CFG actually generates a regular language is undecidable!).",
        keyDetails: [
          "**Mixed left + right linear trap**: Right-linear ONLY = REG; Left-linear ONLY = REG; **Mixing both** (`S → aB, B → Sb | b`) = **CFL** (`{a^n b^n : n ≥ 1}`)!",
          "**Grammar type vs Language type**: A Type 2 grammar like `S → aS | a` (right-linear) or even `S → aSa | a | aa | ε` (`a*`!) can generate a **Type 3 (Regular)** language — always judge the language by its *tightest* recognizer!",
          "**Complement closure alternation**: **`REG` (Yes), `DCFL` (Yes), `CFL` (NO), `CSL` (Yes), `REC` (Yes), `RE` (NO)**!",
          "**Intersection closure**: **`REG` (Yes), `DCFL` (NO), `CFL` (NO), `CSL` (Yes), `REC` (Yes), `RE` (Yes)** — **ALL six** are closed under **`∩ REG`**!",
          "**Difference trap**: `CFL - REG = CFL` (Yes), yet **`REG - CFL`** may escape CFL (`Σ* - L = L̄`). Likewise `RE - REC = RE` (Yes), yet **`REC - RE`** may escape RE!",
          "**Erasing homomorphism trap**: Closed for `REG, CFL, RE` — **NOT closed for `DCFL, CSL, REC`**!",
          "**Finite set magic**: `L ∩ Finite` is **always Regular** (finite!), even if `L` is non-RE (`HALT_TM ∩ {strings ≤ 100}` is finite, hence decidable/regular!)."
        ],
        workedExample: {
          title: "Classifying 6 Tricky Grammars & Languages into Tightest Class",
          scenario:
            "Determine the **tightest** Chomsky/refined class for each:\n1. `G₁: S → aB | b, B → bS | a`\n2. `G₂: S → aB, B → Sb | b`\n3. `L₃ = {w ∈ {0,1}* : w = w^R and |w| even}`\n4. `L₄ = {a^n b^n c^n : n ≥ 0}`\n5. `L₅ = HALT_TM`\n6. `L₆ = HALT_TM ∩ {w : |w| ≤ 50}`.",
          expectedOutcome:
            "1. `G₁` is **strictly right-linear** → **Type 3 (REG)**.\n2. `G₂` **mixes right-linear (`S → aB`) and left-linear (`B → Sb`)** → generates `{a^n b^n : n ≥ 1}` → **DCFL (Type 2)**, NOT Type 3!\n3. `L₃ = {ww^R}` → **CFL \\ DCFL (Type 2)**.\n4. `L₄ = {a^n b^n c^n}` → **CSL \\ CFL (Type 1)**.\n5. `L₅ = HALT_TM` → **RE \\ REC (Type 0)**.\n6. `L₆` is **finite** (intersection with finite set!) → **FINITE ⊂ REG (Type 3)**!"
        },
        visual: {
          title: "Complete Refined Chomsky Ladder (Type 3 → Non-RE)",
          caption: "Each step strictly contains the previous class. Memorize the exact automaton and witness language that breaks out of each tier.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              { id: "nonre", title: "Outside Hierarchy (Non-RE / All Languages)", subtitle: "Cardinality 2^{ℵ₀} · No TM exists", items: ["Witnesses: Ā_TM, H̄ALT_TM, EQ_TM, L(M)=∅"], tone: "error" },
              { id: "t0", title: "Type 0 · Recursively Enumerable (RE)", subtitle: "Unrestricted Grammar (α → β) · Turing Machine", items: ["Witnesses: A_TM, HALT_TM, Binary PCP"], tone: "warn" },
              { id: "rec", title: "Recursive Languages (REC / Decidable)", subtitle: "Always-Halting TM (REC = RE ∩ co-RE)", items: ["Witness: diagonalized outside NSPACE(n)"], tone: "accent" },
              { id: "t1", title: "Type 1 · Context-Sensitive (CSL)", subtitle: "Monotonic (|LHS| ≤ |RHS|) · LBA (NSPACE(n))", items: ["Witnesses: a^n b^n c^n, ww, a^p (prime)"], tone: "accent" },
              { id: "t2", title: "Type 2 · Context-Free (CFL)", subtitle: "A → α (single var LHS) · NPDA", items: ["Witnesses: ww^R, {a^n b^n} ∪ {a^n b^{2n}}"], tone: "neutral" },
              { id: "dcfl", title: "Deterministic CFL (DCFL)", subtitle: "LR(k) Grammar · DPDA (Final State)", items: ["Witnesses: a^n b^n, wcw^R, balanced ()"], tone: "success" },
              { id: "t3", title: "Type 3 · Regular (REG)", subtitle: "Right- OR Left-Linear · DFA / NFA / RE", items: ["Witnesses: a*b*, mod-k, #01 = #10"], tone: "success" }
            ]
          },
          components: [
            { label: "Type 3 → DCFL → CFL", desc: "Moving from O(1) state to deterministic stack, then nondeterministic stack." },
            { label: "CSL → REC → RE", desc: "Bounded O(n) tape (always decidable membership) → halting TM → possibly looping TM." },
            { label: "Non-RE Outside", desc: "Uncountably many languages lie beyond Type 0 (only ℵ₀ TMs exist)." }
          ],
          walkthroughSteps: [
            "Start at Type 3 (Regular): finite memory, 100% decidable, closed under every standard op.",
            "Add deterministic stack (DCFL): gains a^n b^n & wcw^R, loses union/intersection closure & subset decidability.",
            "Add nondeterminism (CFL): gains ww^R, loses complement closure & equivalence/universality decidability.",
            "Bound a TM tape to O(n) (CSL): gains a^n b^n c^n & ww, regains complement closure, loses emptiness decidability.",
            "Unbound tape with guaranteed halt (REC) → allow looping (RE) → run out of TMs entirely (Non-RE)."
          ]
        },
        extraVisuals: [
          {
            title: "Master Closure Properties Matrix (Y = Closed, N = Not Closed)",
            caption: "Spot the famous flip patterns: Complement = Y,Y,N,Y,Y,N and Intersection = Y,N,N,Y,Y,Y — while ∩ REG is Y for ALL 6!",
            spec: {
              kind: "matrix-dp",
              rowHeaders: [
                "Union (∪)",
                "Intersection (∩)",
                "Complement (L̄)",
                "Difference (L₁−L₂)",
                "Concatenation (·)",
                "Kleene Star (*)",
                "Reversal (L^R)",
                "∩ Regular (∩ REG)",
                "ε-free Homomorph.",
                "Erasing Homomorph.",
                "Inverse Homomorph."
              ],
              colHeaders: ["REG", "DCFL", "CFL", "CSL", "REC", "RE"],
              cells: [
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "Y", highlight: "accent" }, { value: "Y", highlight: "accent" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "N", highlight: "warn" }, { value: "Y", highlight: "success" }, { value: "N*", highlight: "warn" }, { value: "N*", highlight: "warn" }, { value: "Y", highlight: "success" }],
                [{ value: "Y", highlight: "success" }, { value: "Y", highlight: "accent" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }, { value: "Y", highlight: "success" }]
              ],
              footnote: "*Erasing homomorphism breaks CSL and REC (turns padded computation histories into arbitrary RE languages!). Memory mnemonic for Complement: REG, DCFL, CSL, REC = Y; CFL, RE = N. Inverse Homomorphism & ∩ REG = Y across ALL 6 classes!"
            },
            components: [
              { label: "Universal Y Rows", desc: "Intersection with REG and Inverse Homomorphism are closed across ALL 6 classes!" },
              { label: "DCFL Most Fragile", desc: "Closed ONLY under Complement, ∩ REG, Inverse Homomorphism, and Right Quotient with REG." },
              { label: "CSL & REC Erasing Trap", desc: "Both are full Boolean algebras (∪, ∩, comp) yet fail erasing homomorphism!" }
            ],
            walkthroughSteps: [
              "Anchor REG as all Y (except infinite ∪/∩ and subset/superset).",
              "Scan Complement row: Y, Y, N (CFL), Y (CSL!), Y, N (RE).",
              "Scan Intersection row: Y, N (DCFL), N (CFL), Y, Y, Y.",
              "Remember DCFL fails almost everything EXCEPT Complement, ∩ REG, and Inverse Homomorphism!",
              "Remember Erasing Homomorphism fails for DCFL, CSL, and REC — but passes for REG, CFL, and RE!"
            ]
          }
        ],
        comparisonTable: {
          title: "Chomsky Hierarchy One-Page Quick Reference",
          headers: ["Type", "Language Class", "Production Constraint", "Accepting Machine", "Mem. / Decidability Note"],
          rows: [
            ["**Type 3**", "Regular (REG)", "`A → aB | a` OR `A → Ba | a`", "DFA / NFA / ε-NFA", "`O(1)` · ALL problems D"],
            ["*(2.5)*", "DCFL", "LR(k) grammar", "DPDA (Final State)", "1 stack · `=`, `Σ*`, `∈REG` D; `⊆` U"],
            ["**Type 2**", "Context-Free (CFL)", "`A → α` (single var LHS)", "NPDA", "1 stack · Mem/Emp/Fin D"],
            ["**Type 1**", "Context-Sensitive (CSL)", "`|LHS| ≤ |RHS|` (`αAβ → αγβ`)", "Nondet. LBA", "`O(n)` tape · Mem D, Emp U"],
            ["*(0.5)*", "Recursive (REC)", "Decider (no simple grammar)", "Always-halting TM", "Halts always · Mem D, Emp U"],
            ["**Type 0**", "Recursively Enumerable (RE)", "`α → β` (`α` has ≥ 1 var)", "Turing Machine", "May loop · Mem U (RE)"]
          ]
        },
        examples: [
          {
            title: "Verifying Class-Separating Witness Languages (Python)",
            description: "Quick sanity script demonstrating finite tests for witnesses separating REG, DCFL, CFL, and CSL.",
            language: "python",
            code: `def is_reg_anbm(s):  # a*b* -> REG
    return s.find("ba") == -1 and set(s) <= {"a", "b"}

def is_dcfl_anbn(s): # a^n b^n -> DCFL (not REG)
    return is_reg_anbm(s) and s.count("a") == s.count("b")

def is_cfl_wwr(s):   # ww^R -> CFL (not DCFL)
    return len(s) % 2 == 0 and s == s[::-1]

def is_csl_ww(s):    # ww -> CSL (not CFL)
    half = len(s) // 2
    return len(s) % 2 == 0 and s[:half] == s[half:]

def is_csl_anbncn(s):# a^n b^n c^n -> CSL (not CFL)
    n = s.count("a")
    return s == "a"*n + "b"*n + "c"*n and n >= 1

tests = ["aabbb", "aabb", "abba", "abab", "aabbcc"]
for w in tests:
    tags = [
        name for name, fn in [
            ("REG(a*b*)", is_reg_anbm),
            ("DCFL(a^n b^n)", is_dcfl_anbn),
            ("CFL(ww^R)", is_cfl_wwr),
            ("CSL(ww)", is_csl_ww),
            ("CSL(a^n b^n c^n)", is_csl_anbncn),
        ] if fn(w)
    ]
    print(f"{w!r:8} -> {tags}")`,
            output: `'aabbb'  -> ['REG(a*b*)']
'aabb'   -> ['REG(a*b*)', 'DCFL(a^n b^n)']
'abba'   -> ['CFL(ww^R)']
'abab'   -> ['CSL(ww)']
'aabbcc' -> ['CSL(a^n b^n c^n)']`
          }
        ],
        prosCons: {
          advantages: [
            "Unifies all of TOC — grammar syntax, machine power, closure laws, and decidability — on a single mental map",
            "Matches language requirements to the cheapest parser/validator (`O(1)` regex vs `O(n)` LR vs general TM)"
          ],
          disadvantages: [
            "A grammar's syntactic form can lie (a Type 0 grammar can still generate a Regular language!)",
            "Sub-classes like DCFL and REC fall between Chomsky's original 4 integer types and are heavily tested"
          ],
          useCases: [
            "Final exam-week TOC revision for GATE CS/IT, BPSC TRE, and CS fundamentals interviews",
            "Choosing the minimal formalism in compiler, protocol, and data-format engineering"
          ]
        },
        examPoints: [
          "Mixing left-linear and right-linear rules in one grammar produces **CFL (Type 2)**, NOT Regular!",
          "Strict chain: **`FINITE ⊊ REG ⊊ DCFL ⊊ CFL ⊊ CSL ⊊ REC ⊊ RE ⊊ ALL`**.",
          "Complement closure pattern: **`REG(Y), DCFL(Y), CFL(N), CSL(Y), REC(Y), RE(N)`**.",
          "**`∩ REG`** and **Inverse Homomorphism** are closed for **ALL 6 classes**!",
          "**`L ∩ Finite`** is ALWAYS **Finite (Regular)**, even if `L` is undecidable/non-RE!"
        ],
        relatedConceptIds: ["toc-reg-pumping", "toc-pda-convert", "toc-csl-lba", "toc-decidability"],
        quickRevision: [
          {
            id: "toc-q-hier-1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Mixed Left & Right Linear Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the grammar `G`: `S → aB`, `B → Sb | ab`. What is the **tightest** language class containing `L(G)`?",
            options: [
              "Type 3 (Regular)",
              "DCFL (strictly between REG and CFL)",
              "CFL \\ DCFL",
              "CSL \\ CFL"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Classic trap! Although each individual rule has at most 1 variable at an edge, `G` **mixes right-linear (`S → aB`) and left-linear (`B → Sb`)** — NOT a valid Type 3 grammar!",
              "Correct! Expanding gives `S ⇒ aB ⇒ a(ab) = a²b`, `S ⇒ aB ⇒ aSb ⇒ aaBb ⇒ aa(ab)b = a³b²`, so `L(G) = {a^{n+1} b^n : n ≥ 1}` — non-regular yet deterministic (`DCFL`)!",
              "`{a^{n+1} b^n : n ≥ 1}` needs no midpoint guessing — push `a`, pop on `b`, check 1 extra `a` left on stack — strictly DCFL!",
              "Easily accepted by a DPDA, so it is far below CSL \\ CFL."
            ],
            answer: "DCFL (strictly between REG and CFL)",
            explanation: "Mixing left-linear and right-linear productions breaks Type 3 regularity. Here `G` generates `{a^{n+1} b^n : n ≥ 1}`, which is non-regular yet deterministically recognizable by a DPDA (`DCFL`)."
          },
          {
            id: "toc-q-hier-2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Complement Closure Pattern",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of language families is **NOT** closed under **complement**?",
            options: [
              "REG and DCFL",
              "CSL and REC",
              "CFL and RE",
              "DCFL and CSL"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Both REG (swap F on complete DFA) and DCFL ARE closed under complement!",
              "Both CSL (Immerman–Szelepcsényi!) and REC (flip accept/reject of always-halting TM!) ARE closed under complement!",
              "Correct! **CFL** fails complement (else De Morgan would force intersection closure!) and **RE** fails complement (else Post's theorem would collapse `RE = REC`!).",
              "Both DCFL and CSL are closed under complement."
            ],
            answer: "CFL and RE",
            explanation: "Memorize the alternating complement pattern: `REG(Y), DCFL(Y), CFL(N), CSL(Y), REC(Y), RE(N)`."
          },
          {
            id: "toc-q-hier-3",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Cross-Level Set Difference Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Let `R` be a **Regular** language and `C` be a **Context-Free** language. Which statement is **ALWAYS TRUE**?",
            options: [
              "`R - C` is always a CFL",
              "`C - R` is always a CFL",
              "`R ∪ C` is always Regular",
              "`C ∩ R` is always Regular"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False! Let `R = Σ*`: then `R - C = C̄`, which need NOT be a CFL!",
              "Correct! `C - R = C ∩ R̄`. Since `REG` is closed under complement, `R̄` is Regular, and **`CFL ∩ REG = CFL`** always!",
              "False! `∅ ∪ {a^n b^n} = {a^n b^n}`, which is non-regular.",
              "False! `{a^n b^n} ∩ Σ* = {a^n b^n}`, which is non-regular."
            ],
            answer: "`C - R` is always a CFL",
            explanation: "Always expand `A - B` as `A ∩ B̄`. `CFL ∩ REḠ = CFL ∩ REG = CFL` works; `REG ∩ CFL̄` fails because CFL is not closed under complement."
          },
          {
            id: "toc-q-hier-4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Tightest Witness Placement",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which ordering correctly lists the languages from **smallest (most restricted)** to **largest (least restricted)** tightest Chomsky class?",
            options: [
              "`{ww}` < `{ww^R}` < `{a^n b^n}` < `HALT_TM`",
              "`{a^n b^n}` < `{ww^R}` < `{ww}` < `HALT_TM`",
              "`{a^n b^n}` < `{ww}` < `{ww^R}` < `HALT_TM`",
              "`{wcw^R}` < `{a^n b^n}` < `HALT_TM` < `{a^n b^n c^n}`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Completely backwards among the first three: `ww` is CSL, `ww^R` is CFL, `a^n b^n` is DCFL.",
              "Correct! `{a^n b^n}` ∈ **DCFL** ⊊ `{ww^R}` ∈ **CFL \\ DCFL** ⊊ `{ww}` ∈ **CSL \\ CFL** ⊊ `HALT_TM` ∈ **RE \\ REC**!",
              "Swaps `ww` (CSL) and `ww^R` (CFL).",
              "Both `wcw^R` and `a^n b^n` are DCFL (same tier!), and `a^n b^n c^n` (CSL) is strictly BELOW `HALT_TM` (RE)!"
            ],
            answer: "`{a^n b^n}` < `{ww^R}` < `{ww}` < `HALT_TM`",
            explanation: "DCFL (`a^n b^n`) ⊊ CFL (`ww^R`) ⊊ CSL (`ww`) ⊊ REC ⊊ RE (`HALT_TM`) is the exact textbook strictness ladder."
          },
          {
            id: "toc-q-hier-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Grammar Form vs Language Class",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A)**: Every Type 2 (Context-Free) grammar that is NOT right-linear or left-linear generates a non-regular language.\n**Reason (R)**: Finite intersections with any finite language are always Regular, regardless of the other language's complexity.",
            options: [
              "Both A and R are true, and R explains A",
              "Both A and R are true, but R does not explain A",
              "A is false, and R is true",
              "Both A and R are false"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "A is FALSE! For example, `S → SS | a | ε` is neither left- nor right-linear, yet it generates `a*`, which IS **Regular**!",
              "A is false — grammar syntax can always be artificially over-complicated without making the language harder.",
              "Correct! **A is FALSE** (`S → SS | a | ε` generates regular `a*`), while **R is TRUE** (`L ∩ F ⊆ F` is finite, hence always Regular, even for non-RE `L`!).",
              "R is definitely true: every subset of a finite set is finite, and every finite language is regular."
            ],
            answer: "A is false, and R is true",
            explanation: "A language belongs to Type 3 if *some* right-linear grammar exists for it — NOT because every grammar generating it must be right-linear. Meanwhile, intersecting any language with a finite language always yields a finite (regular) language."
          }
        ]
      }
    ]
  }
];
