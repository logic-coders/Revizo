import { CoreCSTopic } from "@/types/core-cs";

export const PYTHON_R_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Core Python & R Data Structures & Syntax (6 concepts)
  // ============================================================================
  {
    id: "pyr-t-core",
    title: "1. Core Python & R Data Structures & Syntax",
    moduleId: "pyr-mod-core",
    moduleTitle: "Module 1 · Core Python & R Data Structures & Syntax",
    summary:
      "Mutable Python dynamic arrays vs tuples, R atomic vectors vs heterogeneous lists, hash-table dictionaries & sets, 0-based half-open vs 1-based inclusive/negative-exclusion slicing, regular expressions, safe file I/O, functions, decorators, OOP, vectorization, and S3/R6 basics.",
    concepts: [
      // ----------------------------------------------------------------------
      // 1. pyr-lists
      // ----------------------------------------------------------------------
      {
        id: "pyr-lists",
        title: "Lists (Python Mutable Dynamic Arrays vs Tuples & R Heterogeneous Lists vs Vectors)",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "Core Data Structures",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Lists", "Tuples", "R Vectors"],
        definition:
          "A **Python `list`** is an ordered, **mutable, heterogeneous dynamic array of object pointers** (`PyObject*`), whereas a **`tuple`** is its ordered, **immutable** counterpart. In **R**, an **atomic vector** created with `c()` is an ordered, **homogeneous** contiguous array (all elements share one type via implicit coercion), while an **R `list()`** is an ordered, **heterogeneous** recursive vector capable of holding mixed types, matrices, functions, and even DataFrames.",
        whyItExists:
          "Analytics pipelines constantly collect mixed metadata (ticker symbol, trade price, timestamp flag) alongside homogeneous numeric series (closing prices). Python lists provide O(1) indexed access and amortized O(1) growth without fixing size upfront, while tuples protect fixed records and unlock hashability. R separates **atomic vectors** (optimized for SIMD-style vectorized math) from **recursive `list()` objects** (used to return complex statistical model summaries such as `lm()`).",
        howItWorks:
          "### 1. Python `list` Internals (CPython `PyListObject`)\n" +
          "A Python list does **not** store raw ints or strings contiguously like a C `int[]` array. It stores a contiguous heap buffer (`ob_item`) of **8-byte pointers** (on 64-bit CPython) pointing to separate Python objects elsewhere in memory. Because elements are pointers, a single list can mix `int`, `str`, `float`, and another `list`.\n\n" +
          "- **Over-allocation (Amortized O(1) `append`)**: When `len == capacity`, CPython grows the buffer using `new_allocated = newsize + (newsize >> 3) + (3 if newsize < 9 else 6)` (approx. ~12.5% growth plus a small constant; capacities step through `0, 4, 8, 16, 24, 32, 40, ...` in modern CPython 3.x). This avoids reallocating on every `append()`.\n" +
          "- **Shift Cost at Front/Middle**: `insert(0, x)` and `pop(0)` must shift all remaining pointers in memory → **O(n)**. Use `collections.deque` for O(1) queue operations at both ends.\n" +
          "- **Mutability & Aliasing Trap**: `b = a` copies only the **reference** (both names point to the same list). `b = a.copy()` or `a[:]` creates a **shallow copy**—inner nested lists remain shared! `a = [[0]*2]*3` repeats the *same* inner list reference 3 times, so mutating `a[0][0]` mutates all 3 rows. Use `copy.deepcopy()` or list comprehension `[[0]*2 for _ in range(3)]`.\n\n" +
          "### 2. Python `tuple` Immutability Nuance\n" +
          "Tuples cannot be resized, reassigned by index (`t[0] = 5` raises `TypeError`), or mutated at the **pointer-slot level**. **Critical trap**: If a tuple holds a *mutable* object such as a list (`t = (1, [2, 3])`), you can mutate the *contents* of that inner list via `t[1].append(4)` because the pointer stored inside `t` never changed! Such a tuple is **not hashable** (`hash(t)` raises `TypeError`). Also remember single-element tuple syntax requires a trailing comma: `(42,)` is a tuple, whereas `(42)` is just the integer `42`.\n\n" +
          "### 3. R Atomic Vectors (`c()`) & Implicit Coercion\n" +
          "R has **no true scalar**—even `x <- 5` is a numeric atomic vector of length 1. Atomic vectors store elements of **one single type** (`logical`, `integer`, `double`, `complex`, `character`, `raw`). Mixing types inside `c()` silently coerces all elements to the **most flexible type** following the hierarchy:\n" +
          "`logical → integer → double → complex → character`\n" +
          "For example, `c(TRUE, 2L, 3.5)` becomes all `double` (`1.0, 2.0, 3.5`), and `c(TRUE, 2, \"SEBI\")` becomes all `character` (`\"TRUE\", \"2\", \"SEBI\"`).\n\n" +
          "### 4. R Heterogeneous `list()` & Copy-on-Modify\n" +
          "Unlike atomic vectors, `list(id = 101L, name = \"NSE\", active = TRUE)` preserves every element's original type. Extraction operators matter enormously:\n" +
          "- **`lst[1]` (single bracket)**: returns a **1-element sub-list** (`typeof == \"list\"`).\n" +
          "- **`lst[[1]]` (double bracket)**: **unwraps** and returns the underlying element itself (`integer`).\n" +
          "- **`lst$name`**: shorthand for `lst[[\"name\"]]` (watch out: in base R `list`, `$` allows **partial name matching** by default—a notorious bug!).\n" +
          "- **Copy-on-Modify**: Unlike Python's in-place reference mutation, modifying `b[1] <- 99` after `b <- a` in R triggers a copy so `a` stays unchanged (standard R semantics, distinct from `R6` environments).",
        keyDetails: [
          "**Python `list` vs `tuple`**: Lists are mutable, unhashable, and slightly larger (over-allocated buffer). Tuples are immutable at the slot level, smaller, slightly faster to construct, and hashable *only if all nested elements are hashable*.",
          "**Single-element tuple trap**: `(5)` evaluates to `int` (`5`), NOT `tuple`. You must write `(5,)` with a trailing comma.",
          "**`append` vs `extend` vs `+`**: `a.append([4, 5])` nests the list as 1 element; `a.extend([4, 5])` mutates `a` in place by adding 2 elements; `a + [4, 5]` builds and returns a *new* list.",
          "**Shallow vs Deep Copy**: `[[0]*2]*3` creates 3 aliases to 1 inner list. `a.copy()` only copies the outer pointer array; nested mutables still share identity until `copy.deepcopy(a)` is called.",
          "**R Atomic Coercion Rule**: `logical < integer < double < complex < character`. `c(FALSE, 10, \"20\")` coerces everything to `character` without even raising a warning!",
          "**R `[` vs `[[`**: Think of a train—`train[1]` returns the 1st *carriage* (still a list), while `train[[1]]` returns the *cargo* inside that carriage. Using `mean(lst[1])` fails with `NA` + warning because `mean()` expects a numeric vector, not a list.",
          "**Removing elements in R list**: Assign `lst$key <- NULL` to delete a named element completely; assigning `NA` keeps the slot with a missing value.",
        ],
        workedExample: {
          title: "Pointer Aliasing in Python vs Copy-on-Modify & Coercion in R",
          scenario:
            "1) Python: Initialize `grid = [[0]*2]*3`, then execute `grid[0][0] = 9`. Compare against `safe = [[0]*2 for _ in range(3)]`.\n" +
            "2) R: Create `v <- c(TRUE, 2L, \"5\")` and `rec <- list(price = 100, flag = TRUE)`. Evaluate `typeof(v)`, `typeof(rec[1])`, and `typeof(rec[[1]])`.",
          expectedOutcome:
            "1) `grid` becomes `[[9, 0], [9, 0], [9, 0]]` because all 3 rows reference the exact same inner list (`id(grid[0]) == id(grid[1])`). `safe` becomes `[[9, 0], [0, 0], [0, 0]]` because the comprehension allocates 3 distinct inner lists.\n" +
            "2) In R, `typeof(v)` is `\"character\"` (`c(\"TRUE\", \"2\", \"5\")`), `typeof(rec[1])` is `\"list\"` (sub-list wrapper), and `typeof(rec[[1]])` is `\"double\"` (unwrapped numeric value `100`).",
        },
        visual: {
          title: "Python Dynamic List Pointer Array (Over-Allocation & Aliasing)",
          caption: "CPython stores object pointers contiguously and reserves spare slots to keep append() amortized O(1).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "ptr → 10", address: "0x100", highlight: "accent" },
              { index: "1", value: "ptr → \"IT\"", address: "0x108", highlight: "accent" },
              { index: "2", value: "ptr → 3.14", address: "0x110", highlight: "accent" },
              { index: "3", value: "ptr → True", address: "0x118", highlight: "accent" },
              { index: "4", value: "[spare]", address: "0x120", highlight: "dim" },
              { index: "5", value: "[spare]", address: "0x128", highlight: "dim" },
              { index: "6", value: "[spare]", address: "0x130", highlight: "dim" },
              { index: "7", value: "[spare]", address: "0x138", highlight: "dim" },
            ],
            pointers: [
              { label: "len = 4 (last used)", cellIndex: 3, color: "success" },
              { label: "cap = 8 (resizes on 9th)", cellIndex: 7, color: "warn" },
            ],
            bracket: { from: 0, to: 3, label: "Active ob_item slots (heterogeneous pointers)" },
          },
          components: [
            { label: "ob_item Buffer", desc: "Contiguous array of 8-byte PyObject* pointers—NOT raw values." },
            { label: "Spare Capacity Slots", desc: "Pre-allocated slots (indices 4–7) allow O(1) appends without copying." },
            { label: "Reallocation Step", desc: "When capacity fills, CPython allocates a larger buffer and copies only the pointers." },
          ],
          walkthroughSteps: [
            "Creating a 4-element list stores 4 object pointers inside a pre-allocated buffer (capacity up to 8).",
            "Calling append() fills index 4 in O(1) time without touching the allocator.",
            "Calling insert(0, x) shifts pointers 0..3 right by 1 slot → O(n) work.",
            "Copying with b = a shares this buffer; b = a.copy() copies only the pointer slots, not the referenced nested objects.",
          ],
        },
        extraVisuals: [
          {
            title: "R Atomic Vector Implicit Coercion Hierarchy vs Recursive list()",
            caption: "Mixing any two types inside c() silently promotes every element rightward to the most general type.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "lgl", title: "logical", subtitle: "TRUE / FALSE", items: ["Lowest rank", "TRUE → 1L, FALSE → 0L"], tone: "dim" },
                { id: "int", title: "integer", subtitle: "1L, 2L", items: ["Explicit L suffix", "4 bytes each"], tone: "neutral" },
                { id: "dbl", title: "double", subtitle: "1.0, 3.5", items: ["Default numeric", "8 bytes IEEE-754"], tone: "accent" },
                { id: "cplx", title: "complex", subtitle: "1+2i", items: ["Real + imaginary", "16 bytes each"], tone: "warn" },
                { id: "chr", title: "character", subtitle: "\"text\"", items: ["Highest rank", "Dominates c()"], tone: "success" },
              ],
              links: [
                { from: "lgl", to: "int", label: "coerces" },
                { from: "int", to: "dbl", label: "coerces" },
                { from: "dbl", to: "cplx", label: "coerces" },
                { from: "cplx", to: "chr", label: "coerces" },
              ],
            },
            components: [
              { label: "Atomic Vector c()", desc: "Strictly homogeneous; promotes every element to the rightmost type present." },
              { label: "Recursive list()", desc: "Bypasses coercion entirely and stores heterogeneous objects untouched." },
            ],
            walkthroughSteps: [
              "Inspect every element passed into c(...).",
              "Find the rightmost (most flexible) type in logical → integer → double → complex → character.",
              "Silently coerce every element to that single type (e.g., sum(c(TRUE, FALSE, TRUE)) works and returns 2!).",
              "Use list(...) whenever mixed types must be preserved without coercion.",
            ],
          },
        ],
        complexity: {
          timeBest: "O(1) index read / append / pop()",
          timeAverage: "O(1) amortized append; O(n) insert(0) / pop(0) / membership (in)",
          timeWorst: "O(n) resize copy on append; O(n log n) Timsort via sort()",
          space: "O(n) pointers + over-allocation slack (Python list)",
          notes: "R vectors are contiguous homogeneous arrays with fast vectorized C loops, but repeated c(v, x) growth inside a loop is O(n²) due to copying—always pre-allocate numeric(n) or vector('list', n).",
        },
        comparisonTable: {
          title: "Python List vs Python Tuple vs R Atomic Vector vs R List",
          headers: ["Feature", "Python list", "Python tuple", "R c() Vector", "R list()"],
          rows: [
            ["Type Constraint", "Heterogeneous", "Heterogeneous", "Homogeneous (auto-coerces)", "Heterogeneous"],
            ["Mutability", "Mutable (in-place)", "Immutable slots*", "Copy-on-modify", "Copy-on-modify"],
            ["Hashable / Dict Key?", "No", "Yes, if items hashable", "N/A", "N/A"],
            ["Element Indexing", "0-based: a[0]", "0-based: t[0]", "1-based: v[1]", "1-based: l[1] (list) / l[[1]] (val)"],
            ["Single-Item Literal", "[42]", "(42,) — comma required!", "42 (vector of len 1)", "list(42)"],
            ["Delete Element", "del a[0] / a.pop(0)", "Not allowed", "v <- v[-1]", "l$key <- NULL"],
            ["Length Function", "len(a)", "len(t)", "length(v)", "length(l)"],
          ],
        },
        examples: [
          {
            title: "Python: Dynamic List Aliasing, Shallow vs Deep Copy & Tuple Trap",
            description: "Demonstrates list append vs extend, nested aliasing trap with *, deep copy fix, and mutating a list nested inside a tuple.",
            language: "python",
            code:
              "import copy\n\n" +
              "# 1. append vs extend\n" +
              "nums = [10, 20]\n" +
              "nums.append([30, 40])      # nests list as 1 item\n" +
              "print(\"after append:\", nums, \"len:\", len(nums))\n\n" +
              "nums2 = [10, 20]\n" +
              "nums2.extend([30, 40])     # flattens iterable in place\n" +
              "print(\"after extend:\", nums2, \"len:\", len(nums2))\n\n" +
              "# 2. Aliasing trap with list multiplication\n" +
              "grid_bad = [[0] * 2] * 3\n" +
              "grid_bad[0][0] = 9\n" +
              "print(\"grid_bad:\", grid_bad)\n\n" +
              "grid_ok = [[0] * 2 for _ in range(3)]\n" +
              "grid_ok[0][0] = 9\n" +
              "print(\"grid_ok:\", grid_ok)\n\n" +
              "# 3. Shallow vs Deep Copy\n" +
              "orig = [[1, 2], [3, 4]]\n" +
              "shallow = orig.copy()\n" +
              "deep = copy.deepcopy(orig)\n" +
              "orig[0].append(99)\n" +
              "print(\"shallow:\", shallow, \"deep:\", deep)\n\n" +
              "# 4. Single-element tuple & mutable inner list\n" +
              "print(\"type((5)):\", type((5)).__name__, \"type((5,)):\", type((5,)).__name__)\n" +
              "t = (1, [2, 3])\n" +
              "t[1].append(4)             # legal! tuple pointer didn't change\n" +
              "print(\"mutated tuple:\", t)\n",
            output:
              "after append: [10, 20, [30, 40]] len: 3\n" +
              "after extend: [10, 20, 30, 40] len: 4\n" +
              "grid_bad: [[9, 0], [9, 0], [9, 0]]\n" +
              "grid_ok: [[9, 0], [0, 0], [0, 0]]\n" +
              "shallow: [[1, 2, 99], [3, 4]] deep: [[1, 2], [3, 4]]\n" +
              "type((5)): int type((5,)): tuple\n" +
              "mutated tuple: (1, [2, 3, 4])",
          },
          {
            title: "R: Atomic Vector Coercion vs Heterogeneous list(), [ vs [[, and lapply/sapply",
            description: "Shows implicit coercion inside c(), type preservation in list(), single vs double bracket extraction, copy-on-modify, and safe deletion.",
            language: "r",
            code:
              "# 1. Implicit coercion hierarchy in atomic vectors\n" +
              "v_num <- c(TRUE, 2L, 3.5)\n" +
              "v_chr <- c(TRUE, 2L, \"SEBI\")\n" +
              "cat(\"v_num:\", typeof(v_num), \"|\", v_num, \"\\n\")\n" +
              "cat(\"v_chr:\", typeof(v_chr), \"|\", v_chr, \"\\n\")\n" +
              "cat(\"sum logicals:\", sum(c(TRUE, FALSE, TRUE)), \"\\n\")\n\n" +
              "# 2. Heterogeneous list() preserves original types\n" +
              "rec <- list(id = 101L, ticker = \"INFY\", prices = c(1400, 1425, 1450))\n" +
              "cat(\"typeof rec[1]:\", typeof(rec[1]), \"| typeof rec[[1]]:\", typeof(rec[[1]]), \"\\n\")\n" +
              "cat(\"mean(rec$prices):\", mean(rec$prices), \"\\n\")\n\n" +
              "# 3. Copy-on-modify (unlike Python aliasing)\n" +
              "a <- c(10, 20, 30)\n" +
              "b <- a\n" +
              "b[1] <- 999\n" +
              "cat(\"a:\", a, \"| b:\", b, \"\\n\")\n\n" +
              "# 4. Delete named list slot with NULL & map with sapply\n" +
              "rec$id <- NULL\n" +
              "cat(\"names after delete:\", paste(names(rec), collapse = \", \"), \"\\n\")\n" +
              "nums <- list(q1 = c(10, 20), q2 = c(30, 50))\n" +
              "print(sapply(nums, mean))\n",
            output:
              "v_num: double | 1 2 3.5 \n" +
              "v_chr: character | TRUE 2 SEBI \n" +
              "sum logicals: 2 \n" +
              "typeof rec[1]: list | typeof rec[[1]]: integer \n" +
              "mean(rec$prices): 1425 \n" +
              "a: 10 20 30 | b: 999 20 30 \n" +
              "names after delete: ticker, prices \n" +
              "q1 q2 \n" +
              "20 40",
          },
        ],
        prosCons: {
          advantages: [
            "Python `list` offers amortized O(1) append and mixed-type flexibility; `tuple` provides lightweight, hashable fixed records.",
            "R atomic vectors enable concise, fast vectorized arithmetic without writing explicit loops.",
            "R `list()` cleanly packages complex nested outputs (regression models, JSON trees, grouped data).",
          ],
          disadvantages: [
            "Python lists incur pointer indirection overhead and poor CPU cache locality compared to NumPy `ndarray`.",
            "Python list aliasing and shallow-copy bugs silently corrupt nested structures.",
            "R silent coercion in `c()` can turn numbers into strings with zero warning; growing vectors in a `for` loop triggers O(n²) copies.",
          ],
          useCases: [
            "Python `list`: ordered dynamic queues (tail-append), accumulating log records, sorting objects.",
            "Python `tuple`: dictionary keys (`(lat, lon)`), fixed DB rows, returning multiple values from functions.",
            "R `c()`: numerical series, logical filters, factor/column storage inside DataFrames.",
            "R `list()`: returning multi-component analytics results, configuration bundles, nested API payloads.",
          ],
        },
        examPoints: [
          "**`[[0]*2]*3` Trap**: Repeats references to the *same* inner list; mutating row 0 mutates all 3 rows. Fix with `[[0]*2 for _ in range(3)]`.",
          "**Tuple Immutability Trap**: `t = (1, [2, 3]); t[1].append(4)` succeeds (no `TypeError`), yet `t[1] += [4]` raises `TypeError` *after* mutating the list in place (famous Python edge case!).",
          "**R Coercion Order**: `logical → integer → double → complex → character`. `c(1, \"2\")` is character, not numeric.",
          "**R `[` vs `[[`**: `lst[1]` always returns a `list`; `lst[[1]]` extracts the element itself. Never pass `lst[1]` to `mean()` or `sum()`.",
          "**Python `list.sort()` vs `sorted(list)`**: `.sort()` mutates in place and returns **`None`**! `x = x.sort()` wipes `x` to `None`.",
          "**Pre-allocation in R**: Growing `v <- c(v, i)` inside a loop is O(n²); pre-allocate `v <- numeric(n)` for O(n) runtime.",
        ],
        quickRevision: [
          {
            id: "pyr-lists-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Python List Aliasing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of the following Python snippet?",
            codeSnippet: {
              language: "python",
              code: "grid = [[0] * 2] * 3\ngrid[1][0] = 7\nprint(grid)",
            },
            options: [
              "[[7, 0], [7, 0], [7, 0]]",
              "[[0, 0], [7, 0], [0, 0]]",
              "[[0, 0], [7, 7], [0, 0]]",
              "TypeError: 'list' object does not support item assignment",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: outer `* 3` copies the reference to the *single* inner `[0, 0]` list three times, so mutating `grid[1][0]` updates all 3 aliases.",
              "Wrong: that would happen only if each row were allocated separately using `[[0]*2 for _ in range(3)]`.",
              "Wrong: inner `* 2` repeats immutable integer `0`, and only index `0` (not `1`) is assigned `7`.",
              "Wrong: lists are mutable and fully support item assignment.",
            ],
            answer: "[[7, 0], [7, 0], [7, 0]]",
            explanation:
              "List multiplication (`[obj] * 3`) performs shallow reference repetition. All three rows point to the same inner list object in memory, so modifying `grid[1][0]` is visible through `grid[0][0]` and `grid[2][0]`.",
          },
          {
            id: "pyr-lists-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "R List Extraction",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In R, given `emp <- list(name = \"Asha\", scores = c(80, 90, 100))`, which statement accurately distinguishes `emp[2]` from `emp[[2]]`?",
            options: [
              "`emp[2]` returns a numeric vector; `emp[[2]]` returns a 1-element list.",
              "`emp[2]` returns a 1-element list, so `mean(emp[2])` fails with a warning/NA; `emp[[2]]` returns the numeric vector `c(80, 90, 100)`.",
              "`emp[2]` and `emp[[2]]` return identical objects; double brackets are only syntactic sugar.",
              "`emp[2]` accesses by position while `emp[[2]]` accesses only by character name.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: the definitions are reversed—single bracket preserves the container (`list`), double bracket extracts the content.",
              "Correct: `[` subsets a list and always returns a list (so `mean(emp[2])` returns `NA` with 'argument is not numeric or logical'); `[[` unwraps the element itself.",
              "Wrong: they return fundamentally different types (`list` vs `double` vector).",
              "Wrong: both `[` and `[[` accept integer positions and character names.",
            ],
            answer: "`emp[2]` returns a 1-element list, so `mean(emp[2])` fails with a warning/NA; `emp[[2]]` returns the numeric vector `c(80, 90, 100)`.",
            explanation:
              "Remember the R train analogy: `[` keeps the box (returns a list), while `[[` opens the box and returns its cargo (the atomic vector `c(80, 90, 100)`).",
          },
          {
            id: "pyr-lists-q3",
            type: "Code-Tracing",
            difficulty: "Advanced",
            subtopic: "Python Tuple Immutability",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when the following Python code executes?",
            codeSnippet: {
              language: "python",
              code: "t = (10, [20, 30])\nt[1].append(40)\nprint(t, end=' | ')\nt[1] = [99]",
            },
            options: [
              "Raises TypeError immediately on line 2 (`t[1].append(40)`).",
              "Prints `(10, [20, 30, 40]) | ` and completes cleanly with `t == (10, [99])`.",
              "Prints `(10, [20, 30, 40]) | ` and then raises TypeError on line 4 (`t[1] = [99]`).",
              "Creates a new tuple on line 2 silently leaving `t` unchanged.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: mutating the inner list does not modify the tuple's slot pointer, so line 2 succeeds.",
              "Wrong: tuples never allow direct slot reassignment `t[1] = ...`.",
              "Correct: line 2 mutates the list referenced by `t[1]` (allowed!), prints `(10, [20, 30, 40]) | `, and line 4 fails with `TypeError: 'tuple' object does not support item assignment` because it tries to replace the tuple slot itself.",
              "Wrong: `list.append()` mutates in place; it never creates a new tuple.",
            ],
            answer: "Prints `(10, [20, 30, 40]) | ` and then raises TypeError on line 4 (`t[1] = [99]`).",
            explanation:
              "Tuple immutability locks which object *pointers* sit in the tuple slots—not the internal state of mutable objects pointed to by those slots. Reassigning `t[1]` violates immutability and raises `TypeError`.",
          },
          {
            id: "pyr-lists-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "R Coercion vs Python List",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Compare the types produced by `x <- c(TRUE, 5L, 2.5)` and `y <- c(TRUE, 5L, \"2.5\")` in R versus `z = [True, 5, \"2.5\"]` in Python.",
            options: [
              "`x` is integer, `y` throws a TypeError, `z` coerces to strings.",
              "Both `x` and `y` automatically become R `list` objects.",
              "`x` is logical, `y` is list, and `z` is homogeneous array.",
              "`x` is double, `y` is character (silent coercion), and `z` preserves `bool`, `int`, and `str` separately.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: R `c()` never throws on mixed atomic types and `double` outranks `integer`; Python lists never coerce elements.",
              "Wrong: only `list()` creates a heterogeneous list in R; `c()` coerces into an atomic vector.",
              "Wrong: `double` outranks `logical` in R, and `c()` always returns an atomic vector (not a list).",
              "Correct: R follows `logical → integer → double → complex → character`, so `x` becomes `double` (`1, 5, 2.5`) and `y` becomes `character` (`\"TRUE\", \"5\", \"2.5\"`), while Python's `list` stores heterogeneous object references untouched.",
            ],
            answer: "`x` is double, `y` is character (silent coercion), and `z` preserves `bool`, `int`, and `str` separately.",
            explanation:
              "Implicit coercion inside `c()` is one of the most frequent R exam traps. To keep mixed types intact in R, use `list(TRUE, 5L, \"2.5\")`.",
          },
          {
            id: "pyr-lists-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Python sort() & Shallow Copy",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "An analyst writes the code below expecting `top` to hold the sorted nested copy without altering `raw`. What bug(s) occur?",
            codeSnippet: {
              language: "python",
              code: "raw = [30, 10, 20]\nraw = raw.sort()\nprint(raw)",
            },
            options: [
              "Prints `None` because `list.sort()` sorts in place and always returns `None`; use `raw = sorted(raw)` or call `raw.sort()` without reassignment.",
              "Prints `[10, 20, 30]` because `.sort()` returns the sorted list.",
              "Raises `AttributeError` because lists use `sorted()` instead of `.sort()`.",
              "Prints `[30, 10, 20]` because `.sort()` only accepts strings.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: assigning `raw = raw.sort()` replaces the list reference with `None`, losing all elements. Either call `raw.sort()` as a standalone statement or use `sorted(raw)` to return a new list.",
              "Wrong: `list.sort()` intentionally returns `None` to signal in-place mutation.",
              "Wrong: `.sort()` is a standard built-in method on Python `list` objects.",
              "Wrong: `.sort()` works on any mutually comparable elements including integers.",
            ],
            answer: "Prints `None` because `list.sort()` sorts in place and always returns `None`; use `raw = sorted(raw)` or call `raw.sort()` without reassignment.",
            explanation:
              "In Python's design convention, mutating methods (`list.sort()`, `list.append()`, `list.reverse()`) return `None` to prevent confusion with functions that return a new object (`sorted()`, `reversed()`).",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 2. pyr-dicts-sets
      // ----------------------------------------------------------------------
      {
        id: "pyr-dicts-sets",
        title: "Dictionaries and Sets (Python Hash Internals, Comprehensions & R Named Lists / Set Ops)",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Core Data Structures",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Dictionaries", "Sets", "Hashing"],
        definition:
          "A **Python `dict`** is an insertion-ordered, mutable **hash table** mapping **hashable keys** to arbitrary values in **O(1) average time**. A **Python `set`** is an unordered collection of **unique hashable elements** (a dict with keys only). R has no identical built-in dict literal—instead it uses **named lists/vectors** (linear lookup on large lists), **hashed environments** (`new.env(hash = TRUE)`) for O(1) lookup, and vector set functions (`union`, `intersect`, `setdiff`, `setequal`, `%in%`).",
        whyItExists:
          "Linearly scanning a list for a ticker symbol or checking duplicate transaction IDs takes O(n) per lookup (O(n²) for joins/dedup). Hash-based dictionaries and sets drop membership tests, frequency counts, and key-value joins to **O(1) average time**. Comprehensions express these transforms declaratively in a single readable line.",
        howItWorks:
          "### 1. CPython 3.6+ Compact Dictionary Internals\n" +
          "Prior to Python 3.6, dicts stored sparse arrays of `(hash, key, value)` structs, wasting ~30–50% memory and losing insertion order. Modern CPython splits a dict into two arrays:\n" +
          "- **`dk_indices` (sparse hash index table)**: Size is a power of 2 (`2^k`, initially 8). Holds tiny integer indices (1, 2, 4, or 8 bytes depending on table size) pointing into `dk_entries`, or `-1` (empty) / `-2` (dummy tombstone).\n" +
          "- **`dk_entries` (compact dense table)**: Stores `(hash, key, value)` tuples **appended in insertion order**. This saves ~20–25% RAM, speeds iteration, and **guarantees insertion order** as a language spec since **Python 3.7**!\n\n" +
          "### 2. Hashability Contract & Collision Probing\n" +
          "Lookup computes `h = hash(key)`, probes slot `i = h & (size - 1)`. On collision, CPython uses **open addressing with perturbation probing** (`j = (5 * j + 1 + perturb) & mask; perturb >>= 5`)—unlike linked-list chaining. Every key must be **hashable**:\n" +
          "- Immutable value + consistent `__hash__()` and `__eq__()`.\n" +
          "- **Invariant**: `a == b` MUST imply `hash(a) == hash(b)`!\n" +
          "- **Famous Trap**: `True == 1 == 1.0` and `hash(True) == hash(1) == hash(1.0)`! So `{1: \"a\", True: \"b\", 1.0: \"c\"}` has **length 1**, keeps the **first key (`1`)**, and overwrites its value to **`\"c\"`**!\n" +
          "- Lists, dicts, and sets are **unhashable** (raise `TypeError`). A tuple `(1, [2])` is also unhashable because its nested list is mutable.\n" +
          "- Resizing triggers when the load factor exceeds **2/3** (`~66.7%`).\n\n" +
          "### 3. Sets, Frozensets & Comprehensions\n" +
          "- **Empty literal trap**: `{}` creates an **empty `dict`**, NEVER an empty `set`! Always use `set()`.\n" +
          "- Set algebra: Union (`A | B`), Intersection (`A & B`), Difference (`A - B`), Symmetric Difference (`A ^ B`, elements in *exactly one* set), Subset (`A <= B`).\n" +
          "- `frozenset` is immutable and **hashable**, so it can serve as a dict key or an element inside another set.\n" +
          "- Comprehensions: `{k: v*2 for k, v in d.items() if v > 0}` (dict) and `{x % 5 for x in nums}` (set).\n\n" +
          "### 4. R Named Lists, Hashed Environments & Set Operations\n" +
          "- **Named list**: `prices <- list(TCS = 3900, INFY = 1520)` works cleanly for small/medium maps, but name lookup is linear O(n). Also beware `$` partial matching (`prices$T` matches `TCS`!).\n" +
          "- **True O(1) Hash Map in R**: `env <- new.env(hash = TRUE, parent = emptyenv())` using `env[[\"TCS\"]] <- 3900`. **Warning**: environments use **reference semantics** (no copy-on-modify!) and keys must be strings.\n" +
          "- **R Set Functions**: `union(x, y)`, `intersect(x, y)`, `setdiff(x, y)` (order-sensitive: in `x` not `y`!), `setequal(x, y)` (ignores order **and** duplicates!), and `x %in% y` (returns a **logical vector** of same length as `x`). All four set functions automatically **deduplicate** their result!",
        keyDetails: [
          "**`{}` Trap**: `type({})` is `dict`, NOT `set`. Always create an empty set with `set()`.",
          "**`1 == True == 1.0` Trap**: `{1: 'a', True: 'b', 1.0: 'c'}` has length **1** and evaluates to `{1: 'c'}` (original key kept, latest value stored).",
          "**Insertion Order Guarantee**: Guaranteed by the Python language specification starting in **Python 3.7** (implementation detail in CPython 3.6).",
          "**Safe Lookup Methods**: `d[k]` raises `KeyError` when missing; `d.get(k, default)` returns `default`; `d.setdefault(k, []).append(v)` inserts only if absent.",
          "**Load Factor Resize**: CPython resizes dict/set hash tables at **2/3 full (~66.7%)** to keep probe chains short and average ops O(1).",
          "**Set Hashing vs Equality**: A `set` cannot contain a `list` or another `set`, but can contain a `tuple` of immutables or a `frozenset`.",
          "**R `setdiff(x, y)` & `setequal()`**: `setdiff(x, y) != setdiff(y, x)` (asymmetric), and `setequal(c(1, 1, 2), c(2, 1))` returns `TRUE` because R strips duplicates.",
        ],
        workedExample: {
          title: "Compact Dict Collision & Symmetric Difference Across Python and R",
          scenario:
            "Given transactions from two exchanges: `exA = [\"TCS\", \"INFY\", \"TCS\", \"HDFC\"]` and `exB = [\"INFY\", \"SBIN\", \"SBIN\"]`.\n" +
            "Compute: (1) unique tickers in both, (2) tickers in *only one* exchange (symmetric difference), and (3) what Python stores in `{1: \"int\", True: \"bool\", 1.0: \"float\"}`.",
          expectedOutcome:
            "(1) Common tickers: `{\"INFY\"}`.\n" +
            "(2) Exclusive to one exchange: `{\"TCS\", \"HDFC\", \"SBIN\"}` (Python: `set(exA) ^ set(exB)`; R: `union(setdiff(exA, exB), setdiff(exB, exA))`).\n" +
            "(3) `{1: \"float\"}` with `len == 1` because `hash(1) == hash(True) == hash(1.0)` and all three compare equal via `==`.",
        },
        visual: {
          title: "CPython 3.7+ Split Compact Dictionary Layout (Size = 8)",
          caption: "Sparse dk_indices maps hash slots to compact insertion-ordered rows in dk_entries—saving RAM and preserving order.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Entry 0", "Entry 1", "Entry 2", "Free"],
            colHeaders: ["dk_indices slot", "hash(key) & 7", "key", "value"],
            cells: [
              [
                { value: "slot[3] → 0", highlight: "accent" },
                { value: "3", highlight: "dim" },
                { value: "\"TCS\"", highlight: "success" },
                { value: "3900", highlight: "success" },
              ],
              [
                { value: "slot[6] → 1", highlight: "accent" },
                { value: "6", highlight: "dim" },
                { value: "\"INFY\"", highlight: "success" },
                { value: "1520", highlight: "success" },
              ],
              [
                { value: "slot[4] → 2*", highlight: "warn" },
                { value: "3 (collide!)", highlight: "warn" },
                { value: "\"SBIN\"", highlight: "success" },
                { value: "820", highlight: "success" },
              ],
              [
                { value: "others: -1", highlight: "dim" },
                { value: "—", highlight: "dim" },
                { value: "[empty]", highlight: "dim" },
                { value: "[empty]", highlight: "dim" },
              ],
            ],
            footnote: "*Illustrative probe: \"SBIN\" hashes to slot 3 (occupied by \"TCS\"), perturbation probing lands on slot 4, and it still appends at Entry 2 to preserve insertion order.",
          },
          components: [
            { label: "dk_indices (Sparse)", desc: "Power-of-2 array storing tiny integer offsets into dk_entries (-1 empty, -2 deleted dummy)." },
            { label: "dk_entries (Dense)", desc: "Contiguous array appended strictly in insertion order—iterating keys yields TCS, INFY, SBIN." },
            { label: "Perturbation Probing", desc: "Open addressing resolves collisions without linked-list pointers." },
          ],
          walkthroughSteps: [
            "Insert \"TCS\": 3900 → hash & 7 = 3; dk_indices[3] = 0; append to dk_entries[0].",
            "Insert \"INFY\": 1520 → hash & 7 = 6; dk_indices[6] = 1; append to dk_entries[1].",
            "Insert \"SBIN\": 820 → hash & 7 = 3 (collision!); probe advances to slot 4; dk_indices[4] = 2; append to dk_entries[2].",
            "Lookup d[\"SBIN\"] follows the exact same probe sequence (3 → 4) and verifies hash + equality.",
          ],
        },
        complexity: {
          timeBest: "O(1) get / set / in / add / remove",
          timeAverage: "O(1) lookup, insert, delete; O(len(A) + len(B)) union",
          timeWorst: "O(n) adversarial hash collisions (mitigated by SipHash randomization)",
          space: "O(n) with resize when load factor > 2/3",
          notes: "R named lists take O(n) name search for huge key counts; use new.env(hash=TRUE, parent=emptyenv()) for O(1) string-key lookup.",
        },
        comparisonTable: {
          title: "Python dict/set vs R Named List / Environment / Set Ops",
          headers: ["Operation", "Python", "R Equivalent", "Key Gotcha"],
          rows: [
            ["Empty Dict / Map", "`{}` or `dict()`", "`list()` / `new.env(hash=TRUE, parent=emptyenv())`", "`{}` in Python is dict, NOT set"],
            ["Empty Set", "`set()`", "`character(0)` / `numeric(0)`", "No native hash set type in base R"],
            ["Safe Key Lookup", "`d.get(k, 0)`", "`if (k %in% names(l)) l[[k]] else 0`", "Base R `$` does partial name match!"],
            ["Union / Intersect", "`A | B`, `A & B`", "`union(A, B)`, `intersect(A, B)`", "R auto-deduplicates vector inputs"],
            ["Difference", "`A - B`", "`setdiff(A, B)`", "Asymmetric in both languages"],
            ["Symmetric Diff", "`A ^ B`", "`union(setdiff(A,B), setdiff(B,A))`", "No single base R operator for XOR"],
            ["Membership", "`x in S` (O(1))", "`x %in% v` (returns logical vec)", "R `%in%` works element-wise"],
          ],
        },
        examples: [
          {
            title: "Python: Hash Collisions, Comprehensions, Counter & Set Algebra",
            description: "Demonstrates the `1 == True == 1.0` key collision, dict/set comprehensions, safe `.get()`, `Counter`, set algebra, and `frozenset` as a dict key.",
            language: "python",
            code:
              "from collections import Counter\n\n" +
              "# 1. Key equality & hash collision trap\n" +
              "trap = {1: \"int\", True: \"bool\", 1.0: \"float\"}\n" +
              "print(\"trap:\", trap, \"len:\", len(trap))\n\n" +
              "# 2. Empty {} vs set()\n" +
              "print(\"type({}):\", type({}).__name__, \"type(set()):\", type(set()).__name__)\n\n" +
              "# 3. Dict & Set Comprehensions\n" +
              "prices = {\"TCS\": 3900, \"INFY\": 1520, \"WIPRO\": 540}\n" +
              "high = {k: int(v * 1.1) for k, v in prices.items() if v > 1000}\n" +
              "print(\"high:\", high, \"missing get:\", high.get(\"ITC\", 0))\n\n" +
              "# 4. Set algebra & Counter\n" +
              "ex_a = [\"TCS\", \"INFY\", \"TCS\", \"HDFC\"]\n" +
              "ex_b = [\"INFY\", \"SBIN\", \"SBIN\"]\n" +
              "a, b = set(ex_a), set(ex_b)\n" +
              "print(\"common:\", sorted(a & b), \"xor:\", sorted(a ^ b))\n" +
              "print(\"counts A:\", dict(Counter(ex_a)))\n\n" +
              "# 5. frozenset is hashable -> valid dict key\n" +
              "pair_fee = {frozenset({\"NSE\", \"BSE\"}): 0.05}\n" +
              "print(\"pair fee:\", pair_fee[frozenset({\"BSE\", \"NSE\"})])\n",
            output:
              "trap: {1: 'float'} len: 1\n" +
              "type({}): dict type(set()): set\n" +
              "high: {'TCS': 4290, 'INFY': 1672} missing get: 0\n" +
              "common: ['INFY'] xor: ['HDFC', 'SBIN', 'TCS']\n" +
              "counts A: {'TCS': 2, 'INFY': 1, 'HDFC': 1}\n" +
              "pair fee: 0.05",
          },
          {
            title: "R: Named List, Hashed Environment & Deduplicating Set Functions",
            description: "Shows R named list lookup, O(1) hashed environment (noting reference semantics!), and union/intersect/setdiff/setequal/%in%.",
            language: "r",
            code:
              "# 1. Named list & lookup\n" +
              "prices <- list(TCS = 3900, INFY = 1520, WIPRO = 540)\n" +
              "cat(\"INFY price:\", prices[[\"INFY\"]], \"| missing:\", is.null(prices[[\"ITC\"]]), \"\\n\")\n\n" +
              "# 2. True O(1) Hash Map via environment (reference semantics!)\n" +
              "env <- new.env(hash = TRUE, parent = emptyenv())\n" +
              "env[[\"TCS\"]] <- 3900\n" +
              "env[[\"INFY\"]] <- 1520\n" +
              "cat(\"exists TCS:\", exists(\"TCS\", envir = env, inherits = FALSE), \"val:\", env[[\"TCS\"]], \"\\n\")\n\n" +
              "# 3. Base R set ops (auto-deduplicate!)\n" +
              "ex_a <- c(\"TCS\", \"INFY\", \"TCS\", \"HDFC\")\n" +
              "ex_b <- c(\"INFY\", \"SBIN\", \"SBIN\")\n" +
              "cat(\"intersect:\", paste(intersect(ex_a, ex_b), collapse = \", \"), \"\\n\")\n" +
              "cat(\"setdiff A-B:\", paste(setdiff(ex_a, ex_b), collapse = \", \"), \"\\n\")\n" +
              "xor_ab <- union(setdiff(ex_a, ex_b), setdiff(ex_b, ex_a))\n" +
              "cat(\"xor:\", paste(sort(xor_ab), collapse = \", \"), \"\\n\")\n" +
              "cat(\"setequal ignores dupes:\", setequal(c(1, 1, 2), c(2, 1)), \"\\n\")\n" +
              "cat(\"ex_a %in% ex_b:\", ex_a %in% ex_b, \"\\n\")\n",
            output:
              "INFY price: 1520 | missing: TRUE \n" +
              "exists TCS: TRUE val: 3900 \n" +
              "intersect: INFY \n" +
              "setdiff A-B: TCS, HDFC \n" +
              "xor: HDFC, SBIN, TCS \n" +
              "setequal ignores dupes: TRUE \n" +
              "ex_a %in% ex_b: FALSE TRUE FALSE FALSE",
          },
        ],
        prosCons: {
          advantages: [
            "O(1) average lookup, insert, delete, and deduplication on large datasets.",
            "Python 3.7+ dicts preserve insertion order while using compact split-table memory layout.",
            "Python set algebra (`|`, `&`, `-`, `^`) and comprehensions replace verbose nested loops.",
          ],
          disadvantages: [
            "Higher memory overhead per entry than plain arrays due to hash slots and 2/3 load factor.",
            "Mutating a key's state (or using an unhashable key) breaks lookup invariants—Python forbids mutable built-ins as keys.",
            "R has no native `dict`/`set` literal; `new.env()` has reference semantics (unexpected for users expecting copy-on-modify) and requires `inherits = FALSE`.",
          ],
          useCases: [
            "Frequency counting (word/trade counts via `Counter` or R `table()`).",
            "Fast memoization caches, symbol-to-sector lookup tables, and duplicate transaction detection.",
            "Comparing ticker universes, access-control permission sets, and reconciliation diffs.",
          ],
        },
        examPoints: [
          "**`{1: 'a', True: 'b', 1.0: 'c'}` → `{1: 'c'}`** (`len == 1`). Original key is retained, latest value overwrites.",
          "**`{}` vs `set()`**: `{}` is an empty `dict`; `set()` is an empty `set`. `{1, 2}` is a `set`.",
          "**Unhashable tuple trap**: `{(1, 2): 'ok'}` works, but `{(1, [2]): 'bad'}` raises `TypeError: unhashable type: 'list'`.",
          "**`d.pop(k, default)` vs `del d[k]`**: `del` raises `KeyError` if missing; `.pop(k, None)` returns `None` safely.",
          "**Python 3.7+ Dict Order**: Preserves insertion order (and `popitem()` removes **LIFO**—the *last* inserted pair since 3.7!).",
          "**R `setequal(c(1,1,2), c(2,1))` is `TRUE`** — R set functions treat vectors as mathematical sets (unordered, deduplicated).",
        ],
        quickRevision: [
          {
            id: "pyr-dicts-sets-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Python Hash Collisions",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following Python code print?",
            codeSnippet: {
              language: "python",
              code: "d = {1: 'int', True: 'bool', 1.0: 'float', 0: 'zero', False: 'f'}\nprint(len(d), list(d.items()))",
            },
            options: [
              "5 [(1, 'int'), (True, 'bool'), (1.0, 'float'), (0, 'zero'), (False, 'f')]",
              "2 [(1, 'float'), (0, 'f')]",
              "2 [(1.0, 'float'), (False, 'f')]",
              "3 [(1, 'float'), (True, 'bool'), (0, 'f')]",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Python treats `1 == True == 1.0` and `0 == False` with identical hashes, so keys collapse.",
              "Correct: insertion order keeps the *first* key object (`1` and `0`), while subsequent equal keys overwrite the *value* (`'float'` and `'f'`), yielding length 2.",
              "Wrong: overwriting a value in a Python dict never replaces the existing key object (`1` stays `1`, `0` stays `0`).",
              "Wrong: `bool` is a subclass of `int` in Python, so `True == 1` and `hash(True) == hash(1)`.",
            ],
            answer: "2 [(1, 'float'), (0, 'f')]",
            explanation:
              "Because `bool` subclasses `int` (`True == 1`, `False == 0`) and `1.0 == 1`, all three hash identically. Dictionary assignment updates the value while preserving the original key inserted first.",
          },
          {
            id: "pyr-dicts-sets-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Hashability Requirement",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following Python objects can be safely used as a dictionary key?",
            options: [
              "`(1, [2, 3])`",
              "`{1, 2}`",
              "`frozenset({1, 2})`",
              "`['a', 'b']`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: a tuple is hashable *only* if every element inside it is recursively hashable; the nested list makes it unhashable.",
              "Wrong: a mutable `set` has `__hash__ = None` and raises `TypeError: unhashable type: 'set'`.",
              "Correct: `frozenset` is immutable and implements both `__hash__()` and `__eq__()`, so it is valid as a dict key or set member.",
              "Wrong: lists are mutable and unhashable.",
            ],
            answer: "`frozenset({1, 2})`",
            explanation:
              "Python dict keys must maintain an invariant hash value for their lifetime. Immutable built-ins (`int`, `str`, `float`, `bytes`, `frozenset`, tuples of immutables) qualify; mutable containers (`list`, `dict`, `set`) do not.",
          },
          {
            id: "pyr-dicts-sets-q3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Comprehensions & Set Algebra",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of this Python code?",
            codeSnippet: {
              language: "python",
              code: "a = {x for x in range(6) if x % 2 == 0}\nb = {2, 3, 5}\nprint(sorted(a ^ b))",
            },
            options: [
              "[2]",
              "[0, 2, 3, 4, 5]",
              "[0, 4]",
              "[0, 3, 4, 5]",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `[2]` is the intersection `a & b`, not the symmetric difference `a ^ b`.",
              "Wrong: `[0, 2, 3, 4, 5]` is the union `a | b`.",
              "Wrong: `[0, 4]` is the one-sided difference `a - b`.",
              "Correct: `a = {0, 2, 4}` and `b = {2, 3, 5}`. Symmetric difference `a ^ b` keeps elements in exactly one set, excluding shared `2` → `[0, 3, 4, 5]`.",
            ],
            answer: "[0, 3, 4, 5]",
            explanation:
              "`a ^ b` equals `(a | b) - (a & b)`. Here `{0, 2, 4} ^ {2, 3, 5} = {0, 3, 4, 5}`.",
          },
          {
            id: "pyr-dicts-sets-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "R Set Operations",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In R, given `x <- c(1, 2, 2, 3)` and `y <- c(3, 2, 1)`, what do `setequal(x, y)` and `length(setdiff(c(1, 1, 4), y))` return?",
            options: [
              "`TRUE` and `1`",
              "`FALSE` and `2`",
              "`TRUE` and `2`",
              "`FALSE` and `1`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `setequal()` sees `{1, 2, 3} == {1, 2, 3}` → `TRUE`; `setdiff(c(1, 1, 4), c(3, 2, 1))` returns `4` (length `1`).",
              "Wrong: R set operations ignore both element order and duplicates.",
              "Wrong: `setdiff()` deduplicates its output, so `4` appears once (length `1`), not twice.",
              "Wrong: `setequal()` ignores duplicates and order, returning `TRUE`.",
            ],
            answer: "`TRUE` and `1`",
            explanation:
              "All four base R set helpers (`union`, `intersect`, `setdiff`, `setequal`) discard duplicate values automatically and ignore vector order.",
          },
          {
            id: "pyr-dicts-sets-q5",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Empty Set & KeyError",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student wants an empty set and tries to add `\"NSE\"`, causing an error. Which line has the bug and why?",
            codeSnippet: {
              language: "python",
              code: "exchanges = {}\nexchanges.add(\"NSE\")",
            },
            options: [
              "`exchanges.add(\"NSE\")` should be `exchanges.append(\"NSE\")` because sets use `append`.",
              "`exchanges = {}` creates an empty `dict` (which has no `.add()` method → `AttributeError`); initialize with `exchanges = set()`.",
              "Strings cannot be stored in Python sets.",
              "Sets require a fixed capacity passed to `set(10)`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: sets use `.add()`, lists use `.append()`, and `{}` is a `dict` anyway.",
              "Correct: `{}` is reserved for an empty dictionary in Python syntax; calling `.add()` raises `AttributeError: 'dict' object has no attribute 'add'`. Use `set()`.",
              "Wrong: strings are immutable and hashable, making them ideal set members.",
              "Wrong: Python sets resize dynamically and take an optional iterable (not a capacity integer).",
            ],
            answer: "`exchanges = {}` creates an empty `dict` (which has no `.add()` method → `AttributeError`); initialize with `exchanges = set()`.",
            explanation:
              "Always remember: `{}` → `dict`, `set()` → empty `set`, `{\"a\"}` → 1-element `set`, `{\"a\": 1}` → 1-entry `dict`.",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 3. pyr-slicing
      // ----------------------------------------------------------------------
      {
        id: "pyr-slicing",
        title: "Slicing & Indexing (Python [start:stop:step], Negative Indices & R 1-Based / Negative Exclusion Traps!)",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "Indexing & Slicing",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Slicing", "Indexing", "Negative Index Trap"],
        definition:
          "**Indexing** retrieves a single element at a position; **slicing** extracts a subsequence. Python uses **0-based, half-open (`[start:stop:step]`, `stop` EXCLUSIVE)** slicing where **negative indices count from the end** (`-1` = last element). R uses **1-based, closed (`start:stop`, `stop` INCLUSIVE)** indexing where **negative indices EXCLUDE elements** (`x[-1]` drops element 1!).",
        whyItExists:
          "Switching between Python and R during data preprocessing is the **#1 source of silent off-by-one bugs** in SEBI Phase I questions. A slice like `x[1:4]` returns 3 elements starting at the 2nd item in Python, yet returns 4 elements starting at the 1st item in R—and `x[-1]` returns completely opposite meanings!",
        howItWorks:
          "### 1. Python Slicing Rules (`seq[start:stop:step]`)\n" +
          "- **0-based, half-open `[start, stop)`**: `stop` is NEVER included. Great property: `len(s[a:b]) == b - a` (for valid positive bounds) and `s[:k] + s[k:] == s`!\n" +
          "- **Negative Indices**: `-1` is the last element, `-len(s)` is the first element.\n" +
          "- **Step Direction**:\n" +
          "  - Positive `step` (default `+1`): moves **left → right**. Defaults are `start = 0`, `stop = len(s)`. If `start >= stop` (after normalizing negatives), returns **empty** (`''` or `[]`).\n" +
          "  - Negative `step` (e.g., `-1`): moves **right → left**. Defaults swap to `start = len(s)-1`, `stop = -len(s)-1` (before index 0). Thus `s[::-1]` reverses the entire sequence! `s[4:1:-1]` walks indices `4, 3, 2` (stops *before* `1`).\n" +
          "  - `step = 0` raises `ValueError: slice step cannot be zero`.\n" +
          "- **Out-of-Bounds Clamping**: Single indexing `s[99]` raises `IndexError`, **but slicing `s[10:99]` clamps silently and returns `''` (empty) without error!**\n" +
          "- **Shallow Copy & Slice Assignment**: `b = a[:]` returns a shallow copy for lists (for strings/tuples, slicing may return the same immutable object). Assigning `a[1:3] = [9, 8, 7]` can even *resize* a list in place!\n" +
          "- **Slice Formula for Length**: For normalized `start, stop` with `step > 0`: `max(0, ceil((stop - start) / step))`.\n\n" +
          "### 2. R Indexing & Negative Exclusion Traps\n" +
          "- **1-based, INCLUSIVE `[start, stop]`**: `x[1:4]` returns indices `1, 2, 3, 4` (**4 elements!**).\n" +
          "- **NEGATIVE INDEX = EXCLUSION!** `x[-1]` returns **everything EXCEPT the 1st element** (NOT the last element!). `x[c(-1, -3)]` drops elements 1 and 3. To grab the **last element** in R, use `x[length(x)]` or `tail(x, 1)`!\n" +
          "- **No Mixing Positive & Negative Indices**: `x[c(1, -2)]` throws `Error: only 0's may be mixed with negative subscripts`!\n" +
          "- **`x[0]` Trap**: Returns a **0-length typed vector** (e.g., `character(0)` or `numeric(0)`), NOT an error and NOT the first element!\n" +
          "- **Out-of-Bounds in R**: `x[99]` does **NOT** raise an error—it silently returns `NA`!\n" +
          "- **2D Matrix/DataFrame `drop` Trap**: Selecting a single row/column from an R matrix or base `data.frame` (`m[, 1]`) silently **drops dimensions** into a 1D vector unless you pass `drop = FALSE` (`m[, 1, drop = FALSE]`).\n" +
          "- **Strings are NOT indexable sequences in R**: `\"PYTHON\"[1:3]` does NOT work! Use `substr(\"PYTHON\", 2, 4)` (1-based, inclusive!).",
        keyDetails: [
          "**The #1 Cross-Language Trap**: Python `x[-1]` = **last element**. R `x[-1]` = **all elements EXCEPT the first element**!",
          "**Range Inclusivity**: Python `x[1:4]` yields **3 items** (indices 1, 2, 3). R `x[1:4]` yields **4 items** (indices 1, 2, 3, 4).",
          "**Python `s[5:1:-2]`**: Starts at index 5 (`'N'`), steps by `-2` to index 3 (`'H'`), stops *before* index 1 → `'NH'`.",
          "**Out-of-Bounds Contrast**: Python `s[99]` → `IndexError`; Python `s[10:99]` → `''` (empty). R `x[99]` → `NA` (no error!).",
          "**R Zero Index**: `x[0]` silently returns an empty vector of the same type (`numeric(0)` / `character(0)`).",
          "**R Mixing Sign Error**: `x[c(1, -2)]` raises an error (`only 0's may be mixed with negative subscripts`).",
          "**R String Slicing**: Use `substr(s, start, stop)` or `stringr::str_sub(s, start, end)` (supports negative end offsets in `str_sub`!).",
        ],
        workedExample: {
          title: "Slicing `\"PYTHON\"` and `[10, 20, 30, 40, 50]` Side-by-Side",
          scenario:
            "Compare: (A) `s = \"PYTHON\"` → `s[1:4]`, `s[5:1:-2]`, `s[-1]`, `s[10:20]`; " +
            "(B) `v <- c(10, 20, 30, 40, 50)` → `v[1:4]`, `v[-1]`, `v[0]`, `v[99]`, `substr(\"PYTHON\", 2, 4)`.",
          expectedOutcome:
            "(A) Python: `s[1:4] == \"YTH\"` (3 chars), `s[5:1:-2] == \"NH\"` (idx 5, 3), `s[-1] == \"N\"`, `s[10:20] == \"\"`.\n" +
            "(B) R: `v[1:4] == c(10, 20, 30, 40)` (4 items), `v[-1] == c(20, 30, 40, 50)` (dropped 10!), `v[0] == numeric(0)`, `v[99] == NA`, `substr(\"PYTHON\", 2, 4) == \"YTH\"`.",
        },
        visual: {
          title: "Dual Index Strip: Python (0-Based & Negative) vs R (1-Based)",
          caption: "Comparing indices on \"PYTHON\": slice 1:4 selects \"YTH\" (3 chars) in Python, vs positions 1..4 (\"PYTH\", 4 chars) in R.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Py 0 / -6 | R 1", value: "P", address: "first", highlight: "dim" },
              { index: "Py 1 / -5 | R 2", value: "Y", address: "Py+R", highlight: "accent" },
              { index: "Py 2 / -4 | R 3", value: "T", address: "Py+R", highlight: "accent" },
              { index: "Py 3 / -3 | R 4", value: "H", address: "Py+R", highlight: "accent" },
              { index: "Py 4 / -2 | R 5", value: "O", address: "—", highlight: "dim" },
              { index: "Py 5 / -1 | R 6", value: "N", address: "Py -1", highlight: "success" },
            ],
            pointers: [
              { label: "Python s[-1] = 'N'", cellIndex: 5, color: "success" },
              { label: "R v[-1] DROPS this!", cellIndex: 0, color: "warn" },
            ],
            bracket: { from: 1, to: 3, label: "Python s[1:4] = \"YTH\" (stop 4 excluded) vs R substr(s, 2, 4)" },
          },
          components: [
            { label: "Python Positive (0..5)", desc: "Half-open [start, stop) makes length simply stop - start." },
            { label: "Python Negative (-6..-1)", desc: "Counts backward from the tail (-1 = last character 'N')." },
            { label: "R Positive (1..6)", desc: "Closed [start, stop] includes BOTH start and stop." },
            { label: "R Negative (-1..-6)", desc: "Means EXCLUSION (drop that 1-based position), NEVER tail indexing!" },
          ],
          walkthroughSteps: [
            "Locate Python slice s[1:4]: start at index 1 ('Y'), include 2 ('T') and 3 ('H'), stop BEFORE 4 → \"YTH\".",
            "Locate Python negative index s[-1]: resolves to index 5 → 'N'.",
            "Locate R 1-based slice v[1:4]: start at 1, include 2, 3, AND 4 → 4 elements!",
            "Locate R negative index v[-1]: removes position 1 and returns positions 2..6!",
          ],
        },
        extraVisuals: [
          {
            title: "Python vs R Indexing & Edge-Case Outcome Matrix",
            caption: "Memorize every row of this matrix—these exact contrasts dominate Phase I output questions.",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["x[1:4]", "x[-1]", "x[0]", "x[99]", "x[c(1,-2)] / step"],
              colHeaders: ["Python (len=6)", "R (len=6)", "Exam Trap"],
              cells: [
                [
                  { value: "3 items (idx 1,2,3)", highlight: "accent" },
                  { value: "4 items (pos 1,2,3,4)", highlight: "success" },
                  { value: "Stop excl vs incl", highlight: "warn" },
                ],
                [
                  { value: "Last item (idx 5)", highlight: "accent" },
                  { value: "5 items (drop pos 1!)", highlight: "warn" },
                  { value: "Opposite semantics!", highlight: "warn" },
                ],
                [
                  { value: "First item (idx 0)", highlight: "accent" },
                  { value: "Empty typed vec(0)", highlight: "dim" },
                  { value: "No error in R", highlight: "dim" },
                ],
                [
                  { value: "IndexError (slice: '')", highlight: "warn" },
                  { value: "NA (no error)", highlight: "dim" },
                  { value: "Silent NA bug", highlight: "warn" },
                ],
                [
                  { value: "x[5:1:-2] → idx 5,3", highlight: "accent" },
                  { value: "Error: mixed +/-", highlight: "warn" },
                  { value: "Use seq() in R", highlight: "dim" },
                ],
              ],
            },
            components: [
              { label: "Half-open vs Closed", desc: "Always check stop exclusivity before counting items." },
              { label: "Error vs Silent Value", desc: "R prefers NA / empty vector; Python fails loudly on single index OOB." },
            ],
            walkthroughSteps: [
              "Confirm language first: 0-based (Python) or 1-based (R).",
              "Check negative sign: from end (Python) or exclusion (R).",
              "Check bounds: Python slicing clamps, single indexing throws; R returns NA.",
            ],
          },
        ],
        comparisonTable: {
          title: "Python Slicing vs R Subsetting Quick Reference",
          headers: ["Goal", "Python (`s = 'PYTHON'`, `a = [10,20,30,40,50]`)", "R (`s = 'PYTHON'`, `a = c(10,20,30,40,50)`)"],
          rows: [
            ["First Element", "`a[0]` → `10`", "`a[1]` → `10`"],
            ["Last Element", "`a[-1]` → `50`", "`a[length(a)]` or `tail(a, 1)` → `50`"],
            ["Drop First Element", "`a[1:]` → `[20,30,40,50]`", "`a[-1]` → `20 30 40 50`"],
            ["Reverse", "`a[::-1]` → `[50,40,30,20,10]`", "`rev(a)` → `50 40 30 20 10`"],
            ["Every 2nd Item", "`a[::2]` → `[10,30,50]`", "`a[seq(1, length(a), by = 2)]`"],
            ["String Slice ('YTH')", "`s[1:4]`", "`substr(s, 2, 4)`"],
            ["Keep 2D Matrix Shape", "NumPy `m[:, 0:1]`", "`m[, 1, drop = FALSE]`"],
          ],
        },
        examples: [
          {
            title: "Python: [start:stop:step], Negative Indices, Clamping & Slice Assignment",
            description: "Covers half-open slicing, negative step direction, safe OOB clamping, slice length calculation, shallow copy, and in-place slice replacement.",
            language: "python",
            code:
              "s = \"PYTHON\"\n" +
              "print(\"s[1:4]:\", s[1:4])\n" +
              "print(\"s[-1]:\", s[-1], \"s[-3:]:\", s[-3:])\n" +
              "print(\"s[5:1:-2]:\", s[5:1:-2])\n" +
              "print(\"s[::-1]:\", s[::-1])\n" +
              "print(\"s[4:1] (empty!):\", repr(s[4:1]))\n" +
              "print(\"s[10:20] (clamped):\", repr(s[10:20]))\n\n" +
              "# Length of strided slice\n" +
              "nums = list(range(20))\n" +
              "sl = nums[2:17:3]\n" +
              "print(\"nums[2:17:3]:\", sl, \"len:\", len(sl))\n\n" +
              "# Slice assignment can resize a list in place\n" +
              "a = [1, 2, 3, 4]\n" +
              "a[1:3] = [20, 30, 40]\n" +
              "print(\"resized a:\", a)\n",
            output:
              "s[1:4]: YTH\n" +
              "s[-1]: N s[-3:]: HON\n" +
              "s[5:1:-2]: NH\n" +
              "s[::-1]: NOHTYP\n" +
              "s[4:1] (empty!): ''\n" +
              "s[10:20] (clamped): ''\n" +
              "nums[2:17:3]: [2, 5, 8, 11, 14] len: 5\n" +
              "resized a: [1, 20, 30, 40, 4]",
          },
          {
            title: "R: 1-Based Inclusive Slicing, Negative Exclusion, NA & drop = FALSE",
            description: "Illustrates R's 1-based inclusive slices, `v[-1]` exclusion trap, `v[0]`, `v[99]` returning NA, `substr()`, `seq()`, and matrix `drop = FALSE`.",
            language: "r",
            code:
              "v <- c(10, 20, 30, 40, 50)\n" +
              "cat(\"v[1:4] (4 items!):\", v[1:4], \"\\n\")\n" +
              "cat(\"v[-1] (drops 1st!):\", v[-1], \"\\n\")\n" +
              "cat(\"v[c(-1, -3)]:\", v[c(-1, -3)], \"\\n\")\n" +
              "cat(\"last element:\", tail(v, 1), \"\\n\")\n" +
              "cat(\"v[0] length:\", length(v[0]), \"class:\", class(v[0]), \"\\n\")\n" +
              "cat(\"v[99]:\", v[99], \"\\n\")\n" +
              "cat(\"every 2nd:\", v[seq(1, length(v), by = 2)], \"\\n\")\n" +
              "cat(\"substr PYTHON 2..4:\", substr(\"PYTHON\", 2, 4), \"\\n\")\n\n" +
              "# Matrix drop = FALSE preserves 2D dimensions\n" +
              "m <- matrix(1:6, nrow = 2, ncol = 3)\n" +
              "cat(\"dim(m[, 1]):\", paste(dim(m[, 1]), collapse = \"x\"), \"(NULL = vector!)\\n\")\n" +
              "cat(\"dim(m[, 1, drop=FALSE]):\", paste(dim(m[, 1, drop = FALSE]), collapse = \"x\"), \"\\n\")\n",
            output:
              "v[1:4] (4 items!): 10 20 30 40 \n" +
              "v[-1] (drops 1st!): 20 30 40 50 \n" +
              "v[c(-1, -3)]: 20 40 50 \n" +
              "last element: 50 \n" +
              "v[0] length: 0 class: numeric \n" +
              "v[99]: NA \n" +
              "every 2nd: 10 30 50 \n" +
              "substr PYTHON 2..4: YTH \n" +
              "dim(m[, 1]):  (NULL = vector!)\n" +
              "dim(m[, 1, drop=FALSE]): 2x1",
          },
        ],
        prosCons: {
          advantages: [
            "Python slicing gives one unified notation for strings, lists, tuples, bytes, and NumPy arrays with OOB safety.",
            "R's negative exclusion (`v[-bad_idx]`) makes dropping outlier/invalid rows extremely concise.",
            "R logical indexing (`v[v > 20]`) and Python slice steps enable compact expression without loops.",
          ],
          disadvantages: [
            "Python slicing **copies** built-in lists/strings (whereas NumPy slicing returns a **view**—another major trap!).",
            "R silently drops dimensions on single-column matrices without `drop = FALSE` and silently returns `NA` on OOB indices.",
            "Switching between Python and R triggers frequent off-by-one and negative-index errors.",
          ],
          useCases: [
            "Reversing time series (`[::-1]` / `rev()`), extracting train/test splits, stripping headers (`rows[1:]` / `rows[-1]`).",
            "Fixed-width financial string parsing (ticker, date, ISIN codes via slice / `substr`).",
            "Dropping known invalid indices cleanly in R (`x[-c(1, 5)]`).",
          ],
        },
        examPoints: [
          "**Python `x[-1]` = last element** vs **R `x[-1]` = vector WITHOUT element 1**. Never confuse them!",
          "**Python `step = 0`** raises `ValueError`. Positive step with `start >= stop` returns `''`/`[]`.",
          "**NumPy vs Python list slice**: `a_list[:]` creates a **copy**; `np_arr[:]` creates a **view** (mutating the slice mutates the original NumPy array!).",
          "**R `x[c(1, -2)]`**: throws `Error: only 0's may be mixed with negative subscripts`.",
          "**R `x[0]`**: returns 0-length typed vector; **R `x[99]`**: returns `NA` (no error!).",
          "**Python `s[:k] + s[k:] == s`** holds for *every* integer `k`, even negative or out-of-range!",
        ],
        quickRevision: [
          {
            id: "pyr-slicing-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Python Negative-Step Slicing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of the following Python snippet?",
            codeSnippet: {
              language: "python",
              code: "s = \"PYTHON\"\nprint(s[5:1:-2], repr(s[10:20]), repr(s[4:1]))",
            },
            options: [
              "`NH IndexError ''`",
              "`NHT '' 'OHT'`",
              "`NH '' ''`",
              "`YT '' ''`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: out-of-bounds *slicing* in Python never raises `IndexError`—only single-element indexing does.",
              "Wrong: index 1 (`'Y'`) is excluded and `s[4:1]` moves rightward (empty), not backward.",
              "Correct: `s[5:1:-2]` visits indices 5 (`'N'`) and 3 (`'H'`), stopping before 1 → `'NH'`; `s[10:20]` clamps silently → `''`; `s[4:1]` has positive default step `+1` with `start > stop` → `''`.",
              "Wrong: `start=5` starts from `'N'`, not `'Y'`.",
            ],
            answer: "`NH '' ''`",
            explanation:
              "With a negative step, `start` must be greater than `stop` to produce items, and `stop` stays exclusive. Slicing always clamps out-of-range bounds cleanly without throwing.",
          },
          {
            id: "pyr-slicing-q2",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Negative Index Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `x = [10, 20, 30, 40]` in Python and `y <- c(10, 20, 30, 40)` in R, what do `x[-1]` and `y[-1]` return respectively?",
            options: [
              "`40` and `40`",
              "`40` and `Error: negative index`",
              "`[20, 30, 40]` and `40`",
              "`40` and `c(20, 30, 40)`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: in R, `-1` does not index from the tail; use `y[length(y)]` or `tail(y, 1)`.",
              "Wrong: negative indices are completely valid in R—they drop positions.",
              "Wrong: the semantics are swapped between Python and R.",
              "Correct: Python `-1` indexes the last element (`40`); R `-1` excludes the 1st element, returning `c(20, 30, 40)`.",
            ],
            answer: "`40` and `c(20, 30, 40)`",
            explanation:
              "This is the classic Python-vs-R exam trap: negative subscript = offset from end (Python) vs position exclusion (R).",
          },
          {
            id: "pyr-slicing-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "R Mixed Subscripts & drop",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which R expression throws an error at runtime?",
            options: [
              "`v <- c(10, 20, 30); v[c(1, -2)]`",
              "`v <- c(10, 20, 30); v[0]`",
              "`v <- c(10, 20, 30); v[99]`",
              "`v <- c(10, 20, 30); v[c(-1, -3)]`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: R forbids mixing positive and negative subscripts in the same index vector (`Error in v[c(1, -2)] : only 0's may be mixed with negative subscripts`).",
              "Wrong: indexing at `0` in R silently returns `numeric(0)` (empty vector).",
              "Wrong: out-of-bounds positive indexing in R silently returns `NA`.",
              "Wrong: multiple negative indices are valid and return `20` (drops positions 1 and 3).",
            ],
            answer: "`v <- c(10, 20, 30); v[c(1, -2)]`",
            explanation:
              "In R, you cannot simultaneously ask to *include* position 1 and *exclude* position 2 inside `c(1, -2)`. Only `0` may be combined with negative subscripts.",
          },
          {
            id: "pyr-slicing-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Strided Slice Length",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Let `a = list(range(20))` in Python and `b <- 0:19` in R. How many elements are in `a[2:17:3]` versus `b[2:17]`?",
            options: [
              "`6` and `15`",
              "`5` and `16`",
              "`5` and `15`",
              "`6` and `16`",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: index `17` is excluded in Python `a[2:17:3]` (so 5, not 6), and R `2:17` is inclusive (16, not 15).",
              "Correct: `a[2:17:3]` = `[2, 5, 8, 11, 14]` → `ceil((17-2)/3) = 5` elements (`17` excluded!). `b[2:17]` includes both endpoints `2` through `17` → `17 - 2 + 1 = 16` elements.",
              "Wrong: R `2:17` includes both `2` and `17`, yielding 16 elements.",
              "Wrong: Python stops *before* `17`, so `17` is never included.",
            ],
            answer: "`5` and `16`",
            explanation:
              "Python half-open slice count = `ceil((17 - 2) / 3) = ceil(5) = 5`. R inclusive range count = `stop - start + 1 = 17 - 2 + 1 = 16`.",
          },
          {
            id: "pyr-slicing-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Half-Open Invariant & NumPy Views",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "**Assertion (A)**: In Python, for any string `s` and any integer `k` (even `k = 100` or `k = -100`), `s[:k] + s[k:] == s` is always `True`.\n" +
              "**Reason (R)**: Python slicing uses half-open `[start, stop)` bounds and silently clamps out-of-range slice endpoints instead of raising `IndexError`.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, because `k = 100` raises `IndexError`.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: half-open bounds ensure index `k` is excluded from `s[:k]` and included in `s[k:]` (zero gap, zero overlap), and clamping prevents errors for extreme `k` (`s[:100] == s`, `s[100:] == ''`).",
              "Wrong: R directly explains both the no-gap/no-overlap split and the OOB safety of A.",
              "Wrong: Python slicing really does use half-open bounds and clamps OOB endpoints.",
              "Wrong: single indexing raises `IndexError`, not slicing.",
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation:
              "Edsger Dijkstra's famous case for half-open indexing (`[a, b)`): clean splitting (`s[:k] + s[k:] == s`) and length (`b - a`) without off-by-one corrections.",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 4. pyr-regex
      // ----------------------------------------------------------------------
      {
        id: "pyr-regex",
        title: "Regular Expressions (Python re & R grep/grepl/gsub/stringr — Metacharacters, Groups, Lookaheads, Email/PAN/Phone Parsing)",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Text Parsing & Regex",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Regex", "re", "stringr", "PAN/Email"],
        definition:
          "A **regular expression (regex)** is a formal pattern language for matching, extracting, validating, and transforming text. Python provides the built-in **`re` module** (backtracking NFA engine); R ships base functions (**`grep`, `grepl`, `sub`, `gsub`, `regexpr`, `regmatches`**) plus the tidyverse **`stringr`** package (built on ICU / `stringi`).",
        whyItExists:
          "Financial and regulatory datasets arrive full of messy semi-structured text: KYC forms with Indian PAN/IFSC/mobile numbers, log timestamps, HTML scrapes, and email headers. String `.split()` or `substr()` breaks the instant spacing or formatting shifts; regex captures exact structural invariants in one expression.",
        howItWorks:
          "### 1. Core Regex Building Blocks\n" +
          "- **Anchors & Boundaries**: `^` (start of string/line with `re.M`), `$` (end), `\\b` (word boundary between `\\w` and `\\W`).\n" +
          "- **Character Classes**: `.` (any char except `\\n` unless `re.S`/`DOTALL`), `\\d` (`[0-9]`), `\\D` (non-digit), `\\w` (`[a-zA-Z0-9_]`), `\\W`, `\\s` (whitespace), `[A-Z]` (range), `[^0-9]` (negated class inside `[...]`).\n" +
          "- **Quantifiers**: `*` (0+), `+` (1+), `?` (0 or 1), `{m}` (exact), `{m,n}` (range). Default is **greedy** (consumes as much as possible); append `?` (`*?`, `+?`, `??`) for **lazy / non-greedy** (consumes as little as possible).\n" +
          "- **Groups & Backreferences**: `(...)` captures a group (`\\1`, `\\2` backreferences inside pattern/replacement); `(?:...)` is a **non-capturing group**; `(?P<name>...)` creates a **named group** in Python.\n" +
          "- **Lookaround Assertions (Zero-Width)**: Positive lookahead `(?=...)`, negative lookahead `(?!...)`, positive lookbehind `(?<=...)`, negative lookbehind `(?<!...)`. They assert a condition **without consuming characters**—ideal for password validation!\n\n" +
          "### 2. Escaping Traps: Python Raw Strings vs R Double Escapes\n" +
          "- **Python**: Always prefix regex patterns with **`r\"...\"`** (raw string). Without `r`, `\"\\b\"` is parsed by Python as an ASCII backspace (`0x08`) instead of a regex word boundary!\n" +
          "- **R**: Base R strings interpret single backslashes first, so regex digits require **double escaping**: `\"\\\\d\"`. Starting in **R 4.0+**, raw string literals `r\"(\\d{4})\"` eliminate double escaping!\n\n" +
          "### 3. Python `re` Function Semantics (Huge Exam Traps)\n" +
          "- **`re.match(pat, s)`**: checks **only at position 0** (anchored at start!). Returns `None` if pattern appears mid-string!\n" +
          "- **`re.search(pat, s)`**: scans **anywhere** in `s` and returns the **first** `Match` object.\n" +
          "- **`re.fullmatch(pat, s)`**: requires the **entire string** to match (cleaner than `^...$` because `$` allows a trailing `\\n`!).\n" +
          "- **`re.findall(pat, s)` tuple trap**: With **0 groups**, returns list of full match strings; with **1 capturing group**, returns list of that group's strings; with **2+ capturing groups**, returns list of **tuples** of captured groups (NOT full matches!). Use `(?:...)` to suppress capture!\n" +
          "- **`re.finditer(pat, s)`**: memory-efficient iterator of `Match` objects.\n" +
          "- **`re.sub(pat, repl, s)`**: replaces all matches by default (use `count=1` for first only).\n\n" +
          "### 4. R Base Functions vs `stringr`\n" +
          "- **`grep(pat, x)`**: returns **integer indices** of matches (`value = TRUE` returns matched strings!).\n" +
          "- **`grepl(pat, x)`**: returns **logical vector** (`TRUE`/`FALSE`).\n" +
          "- **`sub(pat, repl, x)`**: replaces **FIRST match only** per element!\n" +
          "- **`gsub(pat, repl, x)`**: **global** replace (ALL matches per element!).\n" +
          "- **`stringr`**: `str_detect()`, `str_extract()`, `str_extract_all()`, `str_replace()` (first), `str_replace_all()` (all), `str_match()` (returns capture-group matrix!).\n\n" +
          "### 5. ReDoS (Catastrophic Backtracking) Warning\n" +
          "Nested ambiguous quantifiers like `(a+)+$` on `\"aaaaaaaaaaaaaaaaX\"` cause **O(2^n)** exponential backtracking in NFA engines (`re`, base R). Avoid nested quantifiers on untrusted input!",
        keyDetails: [
          "**`re.match()` vs `re.search()`**: `re.match()` only inspects index 0! Use `re.search()` to find anywhere, and `re.fullmatch()` for strict full-string validation.",
          "**Trailing `\\n` with `$`**: `re.search(r\"^abc$\", \"abc\\n\")` **matches** in Python! Use `\\Z` or `re.fullmatch()` for strict KYC/PAN validation.",
          "**`re.findall()` Capturing Group Trap**: `re.findall(r\"(\\w+):(\\d+)\", \"A:1 B:2\")` returns `[('A', '1'), ('B', '2')]`, NOT `['A:1', 'B:2']`. Use `(?:...)` for grouping without capturing.",
          "**Greedy vs Lazy**: On `\"<b>Hi</b><i>Ok</i>\"`, `<.*>` yields **1** match (whole string); `<.*?>` yields **4** tag matches.",
          "**R `sub()` vs `gsub()`**: `sub()` replaces only the **first** occurrence per element; `gsub()` replaces **all** occurrences. (Opposite of Python's `re.sub()`, which replaces ALL by default!)",
          "**Indian SEBI Formats**: PAN = `^[A-Z]{5}\\d{4}[A-Z]$` (10 chars); IFSC = `^[A-Z]{4}0[A-Z0-9]{6}$` (11 chars, 5th char is literal `0`); Indian Mobile = `^(?:\\+91|0)?[6-9]\\d{9}$`.",
          "**Lookaround Support**: Both Python `re` and R (`perl = TRUE` or `stringr`) support lookaheads; Python `re` requires **fixed-width** lookbehinds.",
        ],
        workedExample: {
          title: "Validating Indian PAN & Password Strength with Lookaheads",
          scenario:
            "Check PAN format on `[\"ABCDE1234F\", \"ABCD12345F\", \"ABCDE1234F\\n\"]` using `re.fullmatch(r\"[A-Z]{5}\\d{4}[A-Z]\", s)` vs `re.match(r\"^[A-Z]{5}\\d{4}[A-Z]$\", s)`, and validate password `\"Sebi@2026\"` using `^(?=.*[A-Z])(?=.*\\d)(?=.*[@#$]).{8,}$`.",
          expectedOutcome:
            "`\"ABCDE1234F\"` passes both. `\"ABCD12345F\"` fails both (4 letters, 5 digits). `\"ABCDE1234F\\n\"` **sneaks past** `^...$` under `re.match` (because `$` matches before trailing `\\n`), whereas `re.fullmatch` properly rejects it! `\"Sebi@2026\"` satisfies all 3 lookaheads (uppercase `S`, digit `2`, symbol `@`) and length ≥ 8.",
        },
        visual: {
          title: "Step-by-Step Regex Match Trace: Indian PAN `^[A-Z]{5}\\d{4}[A-Z]$`",
          caption: "Each token consumes exact character counts; any mismatch fails immediately and triggers rejection.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: Anchor ^ at index 0",
                statusNote: "Cursor fixed at start of input \"ABCDE1234F\"",
                cells: [
                  { label: "A B C D E", highlight: "dim" },
                  { label: "1 2 3 4", highlight: "dim" },
                  { label: "F", highlight: "dim" },
                  { label: "END", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Step 2: Match [A-Z]{5}",
                statusNote: "Consumes exactly 5 uppercase ASCII letters (indices 0..4)",
                cells: [
                  { label: "A B C D E ✓", highlight: "success" },
                  { label: "1 2 3 4", highlight: "dim" },
                  { label: "F", highlight: "dim" },
                  { label: "END", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Step 3: Match \\d{4}",
                statusNote: "Consumes exactly 4 digits (indices 5..8); fails on \"ABCD12345F\"",
                cells: [
                  { label: "A B C D E", highlight: "accent" },
                  { label: "1 2 3 4 ✓", highlight: "success" },
                  { label: "F", highlight: "dim" },
                  { label: "END", highlight: "dim" },
                ],
              },
              {
                stepTitle: "Step 4: Match [A-Z] + $ (or fullmatch)",
                statusNote: "Consumes 1 uppercase checksum letter (index 9) & verifies end-of-string",
                cells: [
                  { label: "A B C D E", highlight: "accent" },
                  { label: "1 2 3 4", highlight: "accent" },
                  { label: "F ✓", highlight: "success" },
                  { label: "\\Z / EOF ✓", highlight: "success" },
                ],
              },
            ],
          },
          components: [
            { label: "Anchors (^, $, \\Z)", desc: "Ensure no extra prefix/suffix characters sneak around a valid PAN." },
            { label: "Bounded Quantifiers {5}, {4}", desc: "Enforce exact fixed field widths without backtracking risk." },
            { label: "Character Classes [A-Z], \\d", desc: "Restrict allowed symbols strictly per position." },
          ],
          walkthroughSteps: [
            "Start anchored at index 0 so leading junk is rejected.",
            "Consume 5 uppercase letters with `[A-Z]{5}` (exact count, no ambiguity).",
            "Consume 4 digits with `\\d{4}` (remember `\\d` in raw string `r\"...\"` or `\"\\\\d\"` in R).",
            "Consume final uppercase letter and confirm EOF with `re.fullmatch()` (rejects trailing `\\n`).",
          ],
        },
        comparisonTable: {
          title: "Python `re` vs Base R vs R `stringr`",
          headers: ["Task", "Python (`re`)", "Base R", "R (`stringr`)"],
          rows: [
            ["Test Match (Bool)", "`bool(re.search(p, s))`", "`grepl(p, x)`", "`str_detect(x, p)`"],
            ["Match Indices / Values", "`re.finditer` / `re.findall`", "`grep(p, x)` / `value=TRUE`", "`str_which` / `str_subset`"],
            ["Extract First Match", "`re.search(p, s).group()`", "`regmatches(x, regexpr(p, x))`", "`str_extract(x, p)`"],
            ["Extract All Matches", "`re.findall(p, s)`", "`regmatches(x, gregexpr(p, x))`", "`str_extract_all(x, p)`"],
            ["Replace First Only", "`re.sub(p, r, s, count=1)`", "`sub(p, r, x)`", "`str_replace(x, p, r)`"],
            ["Replace ALL Matches", "`re.sub(p, r, s)`", "`gsub(p, r, x)`", "`str_replace_all(x, p, r)`"],
            ["Raw Escape Syntax", "`r\"\\d+\"`", "`\"\\\\d+\"` (or `r\"(\\d+)\"` R 4+)", "`\"\\\\d+\"` (or `r\"(\\d+)\"` R 4+)"],
          ],
        },
        examples: [
          {
            title: "Python: `re.match` vs `re.search`, `findall` Tuple Trap, Greedy vs Lazy & PAN/Phone/Lookahead",
            description: "Tests core `re` behaviors including raw strings, lookahead password checks, Indian PAN/IFSC/phone extraction, and capturing vs non-capturing groups.",
            language: "python",
            code:
              "import re\n\n" +
              "text = \"PAN: ABCDE1234F, email: analyst.sebi@gov.in, tel: +919876543210\"\n" +
              "print(\"match mid:\", re.match(r\"[A-Z]{5}\\d{4}[A-Z]\", text))\n" +
              "print(\"search PAN:\", re.search(r\"\\b[A-Z]{5}\\d{4}[A-Z]\\b\", text).group())\n\n" +
              "# findall capturing vs non-capturing group trap\n" +
              "print(\"findall cap:\", re.findall(r\"(\\w+):(\\d+)\", \"Q1:40 Q2:55\"))\n" +
              "print(\"findall noncap:\", re.findall(r\"(?:\\w+):(\\d+)\", \"Q1:40 Q2:55\"))\n\n" +
              "# Greedy vs Lazy\n" +
              "html = \"<b>Hi</b><i>Ok</i>\"\n" +
              "print(\"greedy:\", re.findall(r\"<.*>\", html))\n" +
              "print(\"lazy:\", re.findall(r\"<.*?>\", html))\n\n" +
              "# Lookahead password validation + Indian mobile + IFSC\n" +
              "pw_re = re.compile(r\"^(?=.*[A-Z])(?=.*\\d)(?=.*[@#$]).{8,}$\")\n" +
              "print(\"pw1:\", bool(pw_re.match(\"Sebi@2026\")), \"pw2:\", bool(pw_re.match(\"sebi2026\")))\n" +
              "print(\"phone:\", re.findall(r\"(?:\\+91|0)?[6-9]\\d{9}\", \"Call +919876543210 or 08123456789 or 12345\"))\n" +
              "print(\"IFSC valid:\", bool(re.fullmatch(r\"[A-Z]{4}0[A-Z0-9]{6}\", \"SBIN0001234\")))\n",
            output:
              "match mid: None\n" +
              "search PAN: ABCDE1234F\n" +
              "findall cap: [('Q1', '40'), ('Q2', '55')]\n" +
              "findall noncap: ['40', '55']\n" +
              "greedy: ['<b>Hi</b><i>Ok</i>']\n" +
              "lazy: ['<b>', '</b>', '<i>', '</i>']\n" +
              "pw1: True pw2: False\n" +
              "phone: ['+919876543210', '08123456789']\n" +
              "IFSC valid: True",
          },
          {
            title: "R: Base `grep`/`grepl`/`sub`/`gsub` & `stringr` Extraction (Email, PAN, Phone)",
            description: "Contrasts `grep` (indices) vs `grepl` (logical), `sub` (first) vs `gsub` (all), double-escaping, and `stringr::str_extract_all`/`str_match`.",
            language: "r",
            code:
              "ids <- c(\"ABCDE1234F\", \"BAD123\", \"PQRSX9876Z\", \"user@sebi.gov.in\")\n" +
              "pan_pat <- \"^[A-Z]{5}\\\\d{4}[A-Z]$\"\n\n" +
              "# 1. grep (indices / value) vs grepl (logical vector)\n" +
              "cat(\"grep idx:\", grep(pan_pat, ids), \"\\n\")\n" +
              "cat(\"grepl:\", grepl(pan_pat, ids), \"\\n\")\n" +
              "cat(\"grep value:\", paste(grep(pan_pat, ids, value = TRUE), collapse = \", \"), \"\\n\")\n\n" +
              "# 2. sub (FIRST match only!) vs gsub (ALL matches)\n" +
              "s <- \"a1 b2 c3\"\n" +
              "cat(\"sub:\", sub(\"\\\\d\", \"X\", s), \"| gsub:\", gsub(\"\\\\d\", \"X\", s), \"\\n\")\n\n" +
              "# 3. stringr (vectorized ICU regex)\n" +
              "library(stringr)\n" +
              "msg <- \"Contact a@b.in or ops.desk@sebi.gov.in | Tel +919876543210\"\n" +
              "print(str_extract_all(msg, \"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Za-z]{2,}\")[[1]])\n" +
              "print(str_match(\"Q1:40\", \"(\\\\w+):(\\\\d+)\"))\n",
            output:
              "grep idx: 1 3 \n" +
              "grepl: TRUE FALSE TRUE FALSE \n" +
              "grep value: ABCDE1234F, PQRSX9876Z \n" +
              "sub: aX b2 c3 | gsub: aX bX cX \n" +
              "[1] \"a@b.in\"               \"ops.desk@sebi.gov.in\"\n" +
              "     [,1]    [,2] [,3]\n" +
              "[1,] \"Q1:40\" \"Q1\" \"40\"",
          },
        ],
        prosCons: {
          advantages: [
            "Concise, declarative validation and extraction for structured tokens (PAN, IFSC, email, IP, logs).",
            "Lookarounds express complex multi-constraint rules (like passwords) in one pass.",
            "Pre-compiling (`re.compile`) amortizes parsing overhead across millions of records.",
          ],
          disadvantages: [
            "Complex patterns become hard to read/maintain without comments (`re.VERBOSE` helps!).",
            "Catastrophic backtracking (ReDoS) on nested quantifiers can freeze a Python/R worker thread.",
            "Regex is mathematically unsuitable for arbitrary nested grammars like full HTML/XML/JSON—use dedicated parsers (`BeautifulSoup`, `json`).",
          ],
          useCases: [
            "KYC validation (PAN, Aadhaar format check, IFSC, PIN code, email, Indian mobile).",
            "Log mining (extracting HTTP status codes, timestamps, IPs, exception traces).",
            "Text cleaning / redaction (`re.sub` / `gsub` masking card numbers or account IDs).",
          ],
        },
        examPoints: [
          "**`re.match()` checks index 0 only**; **`re.search()` scans entire string**; **`re.fullmatch()` enforces complete match**.",
          "**`re.findall()` with ≥2 capturing groups returns tuples** of captured substrings (use `(?:...)` for non-capturing!).",
          "**Greedy (`.*`) vs Lazy (`.*?`)**: Lazy matches the shortest span satisfying the rest of the pattern.",
          "**Python `re.sub()` replaces ALL matches** by default; **R `sub()` replaces FIRST only**, while **`gsub()` replaces ALL**!",
          "**R `grep()` returns indices** (unless `value = TRUE`), **`grepl()` returns logical `TRUE`/`FALSE`**.",
          "**PAN Regex**: `^[A-Z]{5}\\d{4}[A-Z]$`; **IFSC Regex**: `^[A-Z]{4}0[A-Z0-9]{6}$` (5th character is always digit `0`!).",
        ],
        quickRevision: [
          {
            id: "pyr-regex-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "re.findall Capturing Groups",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following Python code output?",
            codeSnippet: {
              language: "python",
              code: "import re\nprint(re.findall(r\"(\\w+):(\\d+)\", \"NSE:100 BSE:200\"))\nprint(re.findall(r\"(?:\\w+):(\\d+)\", \"NSE:100 BSE:200\"))",
            },
            options: [
              "`['NSE:100', 'BSE:200']` and `['100', '200']`",
              "`[('NSE', '100'), ('BSE', '200')]` and `['NSE:100', 'BSE:200']`",
              "`[('NSE', '100'), ('BSE', '200')]` and `['100', '200']`",
              "`['NSE', 'BSE']` and `['100', '200']`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: when capturing groups `(...)` exist, `re.findall()` returns only the captured groups—never the full match string.",
              "Wrong: the second pattern still has 1 capturing group `(\\d+)`, so it returns only `'100'` and `'200'`.",
              "Correct: 2 capturing groups return a list of 2-tuples `[('NSE', '100'), ('BSE', '200')]`; making the first group non-capturing `(?:\\w+)` leaves exactly 1 capturing group, returning `['100', '200']`.",
              "Wrong: both capturing groups are returned as tuples, not just the first group.",
            ],
            answer: "`[('NSE', '100'), ('BSE', '200')]` and `['100', '200']`",
            explanation:
              "Memorize the 3 `re.findall()` modes: 0 groups → full match strings; 1 group → list of strings; ≥2 groups → list of tuples.",
          },
          {
            id: "pyr-regex-q2",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "re.match vs re.search",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the code below print `None` even though `\"SEBI\"` clearly appears inside `text`?",
            codeSnippet: {
              language: "python",
              code: "import re\ntext = \"Exam: SEBI Grade A 2026\"\nprint(re.match(r\"SEBI\", text))",
            },
            options: [
              "Raw string `r\"SEBI\"` disables literal matching.",
              "`re.match()` requires `\\b` word boundaries around literal words.",
              "`re.match()` is case-sensitive and requires `SEBI` in lowercase.",
              "`re.match()` only checks at index 0 (start of string); use `re.search(r\"SEBI\", text)` to scan anywhere.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: raw strings preserve literal characters and only disable Python backslash escapes.",
              "Wrong: word boundaries are optional; `re.search(r\"SEBI\", text)` succeeds directly.",
              "Wrong: `\"SEBI\"` matches uppercase `\"SEBI\"` exactly.",
              "Correct: `re.match()` implicitly anchors at the beginning of the string (`text[0:]`), failing because `text` starts with `\"Exam\"`. `re.search()` scans the entire string.",
            ],
            answer: "`re.match()` only checks at index 0 (start of string); use `re.search(r\"SEBI\", text)` to scan anywhere.",
            explanation:
              "To search anywhere in a string, always call `re.search()`. Use `re.match()` only for prefix checks and `re.fullmatch()` for complete-string validation.",
          },
          {
            id: "pyr-regex-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Greedy vs Lazy Quantifiers",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `s = \"<td>10</td><td>20</td>\"`, compare the output of `re.findall(r\"<td>.*</td>\", s)` vs `re.findall(r\"<td>.*?</td>\", s)`.",
            options: [
              "Both return `['<td>10</td>', '<td>20</td>']`.",
              "First returns `['<td>10</td><td>20</td>']` (1 greedy match); second returns `['<td>10</td>', '<td>20</td>']` (2 lazy matches).",
              "First returns `['<td>10</td>']`; second returns `['<td>10</td>', '<td>20</td>']`.",
              "First raises a `re.error` due to unescaped `/`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `.*` is greedy and consumes all the way to the *last* `</td>`.",
              "Correct: greedy `.*` matches from the first `<td>` to the final `</td>` in one span, while lazy `.*?` stops at the earliest closing `</td>`, yielding two separate cells.",
              "Wrong: `.*` always tries to maximize match length before backtracking.",
              "Wrong: `/` is not a regex metacharacter in Python (no delimiter escaping needed).",
            ],
            answer: "First returns `['<td>10</td><td>20</td>']` (1 greedy match); second returns `['<td>10</td>', '<td>20</td>']` (2 lazy matches).",
            explanation:
              "Quantifiers (`*`, `+`, `?`, `{m,n}`) are greedy by default. Adding `?` makes them lazy/minimal, matching as few characters as possible.",
          },
          {
            id: "pyr-regex-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "R sub vs gsub and grep vs grepl",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "In R, given `txt <- c(\"a1b2\", \"c3\")`, what do `sub(\"\\\\d\", \"#\", txt)` and `grepl(\"2\", txt)` return?",
            options: [
              "`c(\"a#b#\", \"c#\")` and `c(1)`",
              "`c(\"a#b2\", \"c3\")` and `c(TRUE, FALSE)`",
              "`c(\"a#b2\", \"c#\")` and `c(TRUE, FALSE)`",
              "`c(\"a#b#\", \"c#\")` and `c(TRUE, FALSE)`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: `sub()` replaces only the *first* match (use `gsub()` for all), and `grepl()` returns logicals (`TRUE`/`FALSE`), not indices (`grep()`).",
              "Wrong: `sub()` runs per element of the vector, so `\"c3\"` also gets its first digit replaced → `\"c#\"`.",
              "Correct: `sub()` replaces the first digit in each element (`\"a1b2\" → \"a#b2\"`, `\"c3\" → \"c#\"`), and `grepl(\"2\", txt)` returns logical `c(TRUE, FALSE)`.",
              "Wrong: `gsub()` replaces all digits; `sub()` replaces only the first per element.",
            ],
            answer: "`c(\"a#b2\", \"c#\")` and `c(TRUE, FALSE)`",
            explanation:
              "Exam mnemonic: **`g` in `gsub` = global (all matches)**; **`l` in `grepl` = logical (`TRUE`/`FALSE`)**.",
          },
          {
            id: "pyr-regex-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Indian PAN & Lookahead Validation",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Which Python regex check strictly validates an Indian **PAN** (5 uppercase letters, 4 digits, 1 uppercase letter) and **rejects** `\"ABCDE1234F\\n\"`?",
            options: [
              "`re.match(r\"^[A-Z]{5}\\d{4}[A-Z]$\", pan)`",
              "`re.search(r\"[A-Z]{5}\\d{4}[A-Z]\", pan)`",
              "`re.match(r\"[A-Z]+\\d+[A-Z]\", pan)`",
              "`re.fullmatch(r\"[A-Z]{5}\\d{4}[A-Z]\", pan)`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `$` in Python regex matches immediately *before* a trailing newline `\\n`, so `\"ABCDE1234F\\n\"` wrongly passes!",
              "Wrong: unanchored `re.search()` accepts junk before and after the PAN (like `\"XXABCDE1234FYY\"`).",
              "Wrong: `+` allows any length (e.g., `\"A1B\"` would wrongly match).",
              "Correct: `re.fullmatch()` enforces that the entire string matches from index 0 to the true end of string—rejecting trailing `\\n`, extra spaces, or wrong lengths.",
            ],
            answer: "`re.fullmatch(r\"[A-Z]{5}\\d{4}[A-Z]\", pan)`",
            explanation:
              "Always prefer `re.fullmatch()` (or `\\A...\\Z`) over `^...$` for strict security/KYC field validation because `$` permits a trailing newline.",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 5. pyr-files
      // ----------------------------------------------------------------------
      {
        id: "pyr-files",
        title: "File Management (Python open/with, pathlib, Modes, Binary/CSV/JSON & R readLines/writeLines/file.exists)",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "File Management & Persistence",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "File Handling", "pathlib", "CSV/JSON", "R Connections"],
        definition:
          "**File management** covers opening, reading, writing, seeking, checking existence, and safely closing persistent OS files. Python uses **`open()` inside a `with` context manager** plus object-oriented **`pathlib.Path`**, alongside `csv`/`json` stdlib modules. R uses high-level vector helpers (**`readLines()`, `writeLines()`, `file.exists()`, `file.path()`**), explicit **`file()` connections**, and binary serialization (**`saveRDS()`/`readRDS()`**).",
        whyItExists:
          "Analytics scripts read gigabytes of logs, tick files, and regulatory filings. Unclosed file descriptors hit OS limits (`Too many open files`) and leave buffered writes flushed-incomplete; `readlines()` on huge files triggers `OutOfMemory`; wrong encoding or newline flags silently corrupt CSVs across Windows and Linux.",
        howItWorks:
          "### 1. Python `open()` Modes & Buffering\n" +
          "- **`'r'`**: read text (default). Fails with `FileNotFoundError` if missing.\n" +
          "- **`'w'`**: write text — **truncates existing file to 0 bytes immediately upon `open()`!** Creates if missing.\n" +
          "- **`'a'`**: append text — preserves existing content; writes always go to EOF.\n" +
          "- **`'x'`**: **exclusive create** — succeeds only if file does **NOT** exist; raises `FileExistsError` otherwise (prevents accidental overwrite!).\n" +
          "- **`'+'` modifier** (`'r+'`, `'w+'`, `'a+'`): read + write (`'r+'` preserves contents & fails if missing; `'w+'` truncates!).\n" +
          "- **`'b'` modifier** (`'rb'`, `'wb'`): raw binary bytes (`bytes` object, NO newline translation or encoding).\n\n" +
          "### 2. Context Manager (`with`) & Safe Memory Reading\n" +
          "`with open(path, \"r\", encoding=\"utf-8\") as f:` invokes `f.__enter__()` and **guarantees `f.__exit__()` (flush + OS `close()`) even if an exception is raised inside the block**! Always specify `encoding=\"utf-8\"` explicitly because Windows defaults to `cp1252`, causing `UnicodeDecodeError` on UTF-8 files.\n" +
          "- `f.read()`: loads **entire file** as one `str` (avoid on multi-GB files!).\n" +
          "- `f.readline()`: reads 1 line (keeps trailing `\\n`).\n" +
          "- `f.readlines()`: loads **all lines** into a `list[str]` in RAM (also keeps `\\n`!).\n" +
          "- **`for line in f:`**: streams **one line at a time in O(1) memory** — gold standard for huge logs!\n\n" +
          "### 3. Cursor Positioning (`tell()` & `seek()`)\n" +
          "`f.tell()` returns current byte/opaque cursor offset. `f.seek(offset, whence)`: `whence=0` (start), `1` (current), `2` (end). **Python 3 Trap**: In **text mode**, relative seeks (`whence=1` or `2` with non-zero offset) raise `io.UnsupportedOperation: can't do nonzero cur-relative seeks`! Open in **`'rb'`** binary mode for relative seeks.\n\n" +
          "### 4. `pathlib`, `csv`, `json` & `pickle` Security Warning\n" +
          "- `pathlib.Path(\"data\") / \"2026\" / \"trades.csv\"` builds OS-independent paths (`.exists()`, `.is_file()`, `.suffix`, `.stem`, `.glob(\"*.csv\")`, `.read_text()`).\n" +
          "- **`csv` Trap**: Pass **`newline=\"\"`** to `open()` when using `csv.reader`/`csv.writer`—otherwise Windows inserts extra blank lines between rows!\n" +
          "- **`json`**: `dump`/`load` work on **file objects**; `dumps`/`loads` (**s = string**) work on in-memory strings.\n" +
          "- **`pickle` Security Risk**: NEVER call `pickle.load()` on untrusted files—deserializing crafted pickle payloads executes **arbitrary OS code** (`__reduce__`).\n\n" +
          "### 5. R File Management & RDS vs RData\n" +
          "- **`file.path(\"data\", \"2026\", \"trades.csv\")`** constructs cross-platform paths; **`file.exists(p)`** checks existence; **`dir.create(p, recursive = TRUE, showWarnings = FALSE)`** creates directories safely; **`file.info(p)$size`** inspects metadata.\n" +
          "- **`readLines(p, warn = FALSE)`** & **`writeLines(vec, p)`**: line-oriented text I/O (strips `\\n` on read, adds `\\n` on write—unlike Python `readlines()`!).\n" +
          "- **Connections**: `con <- file(p, open = \"r\"); on.exit(close(con), add = TRUE)` guarantees closure even on error (R's equivalent to Python `with`).\n" +
          "- **`saveRDS`/`readRDS` vs `save`/`load`**: `saveRDS(obj, \"m.rds\")` saves **1 object** and `x <- readRDS(\"m.rds\")` lets you assign it to **any variable name** (safe!). `save(a, b, file = \"m.RData\")` + `load(\"m.RData\")` silently restores original variable names, potentially **overwriting variables in your global environment**!",
        keyDetails: [
          "**`'w'` Truncates Immediately**: Merely calling `open(f, 'w')` wipes existing file bytes to zero—even if nothing is written!",
          "**`'x'` Exclusive Create**: Raises `FileExistsError` if the target already exists—atomic safeguard against clobbering.",
          "**`with` Guarantees `close()`**: Calls `__exit__()` to flush user-space buffers and release kernel FD even after an unhandled exception.",
          "**Memory Trap**: `for line in f:` uses **O(1) RAM**; `f.read()` and `f.readlines()` load the **entire file into RAM**.",
          "**`csv` + `newline=\"\"` & `encoding=\"utf-8\"`**: Always set both on `open()` to prevent Windows blank rows and `cp1252` `UnicodeDecodeError`.",
          "**`pickle.load()` Vulnerability**: Allows arbitrary code execution on untrusted data—prefer JSON or Parquet.",
          "**R `saveRDS`/`readRDS` vs `save`/`load`**: Prefer `saveRDS`/`readRDS` because `load()` silently overwrites existing workspace variables by original name.",
        ],
        workedExample: {
          title: "Safe Log Filtering & `tell()`/`seek()` Byte Offset Trace",
          scenario:
            "A binary file contains `b\"SEBI-2026-IT\"` (12 bytes). Execute `f.read(4)`, check `f.tell()`, then `f.seek(2, 1)` (relative seek in `'rb'` mode), and read 3 bytes. Also inspect what happens if you attempt `f.seek(2, 1)` in `'r'` text mode.",
          expectedOutcome:
            "In `'rb'` mode: `f.read(4)` returns `b\"SEBI\"`, `f.tell()` is `4`, `f.seek(2, 1)` advances cursor from `4` to `6`, and `f.read(3)` returns `b\"026\"` (bytes 6, 7, 8). In `'r'` text mode, `f.seek(2, 1)` raises **`io.UnsupportedOperation: can't do nonzero cur-relative seeks`**!",
        },
        visual: {
          title: "Python `with open()` Context Manager & OS File Descriptor Lifecycle",
          caption: "Buffered writes stay in user space until flushed or closed; `with` guarantees __exit__() releases the FD even on error.",
          spec: {
            kind: "sequence",
            actors: ["Python Code", "ContextMgr / Buffer", "OS Kernel FD Table", "Disk Storage"],
            messages: [
              { step: 1, from: 0, to: 1, label: "with open('log.txt', 'w', encoding='utf-8') as f", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "open() syscall → returns fd=3 (truncates if 'w')", tone: "warn" },
              { step: 3, from: 0, to: 1, label: "f.write('alert\\n') — buffered in RAM", tone: "neutral" },
              { step: 4, from: 1, to: 3, label: "flush() on buffer full or __exit__()", tone: "success" },
              { step: 5, from: 0, to: 1, label: "Exception raised or block exits", tone: "error" },
              { step: 6, from: 1, to: 2, label: "__exit__() calls flush() + close(fd=3) guaranteed!", note: "No FD leak!", tone: "success" },
            ],
          },
          components: [
            { label: "User-Space Buffer", desc: "Batches small writes to avoid slow kernel syscalls on every character." },
            { label: "Kernel FD Table", desc: "Finite per-process limit (ulimit -n); leaked handles cause OSError: Too many open files." },
            { label: "__exit__() Hook", desc: "Runs unconditionally when leaving the `with` block—even after exceptions." },
          ],
          walkthroughSteps: [
            "Calling open() asks the OS kernel for a file descriptor (and truncates immediately for mode 'w').",
            "write() appends bytes into Python's user-space buffer rather than immediately writing disk blocks.",
            "If the program crashes without close(), buffered bytes may be lost and fd=3 stays leaked.",
            "Exiting a `with` block automatically calls flush() followed by close(fd=3), even if an exception fires.",
          ],
        },
        comparisonTable: {
          title: "Python File API vs R File Management",
          headers: ["Operation", "Python (`pathlib` / `open`)", "R Base Functions"],
          rows: [
            ["Build Path", "`Path(\"dir\") / \"file.csv\"`", "`file.path(\"dir\", \"file.csv\")`"],
            ["Check Exists", "`p.exists()` / `p.is_file()`", "`file.exists(p)`"],
            ["Read All Lines", "`f.readlines()` (keeps `\\n`!)", "`readLines(p, warn = FALSE)` (strips `\\n`)"],
            ["Write Lines", "`f.writelines(lines)` (needs `\\n`)", "`writeLines(vec, p)` (adds `\\n`)"],
            ["Safe Auto-Close", "`with open(p) as f:`", "`con <- file(p, 'r'); on.exit(close(con))`"],
            ["Exclusive Create", "`open(p, 'x')`", "`if (!file.exists(p)) writeLines(...)`"],
            ["Serialize 1 Object", "`json.dump()` (safe) / `pickle` (unsafe!)", "`saveRDS(obj, 'x.rds')` / `readRDS()`"],
            ["File Metadata", "`p.stat().st_size`", "`file.info(p)$size`"],
          ],
        },
        examples: [
          {
            title: "Python: `pathlib`, `with open`, `seek`/`tell`, `csv` (`newline=''`) & `json`",
            description: "Uses `io.StringIO`/`io.BytesIO` and `tempfile` concepts cleanly—demonstrating exact `tell`/`seek` behavior, `readlines` keeping `\\n`, `csv` output, and `json.dumps`/`loads`.",
            language: "python",
            code:
              "import io, csv, json\n" +
              "from pathlib import Path\n\n" +
              "# 1. pathlib cross-platform path inspection\n" +
              "p = Path(\"reports\") / \"2026\" / \"trades.csv\"\n" +
              "print(\"name:\", p.name, \"stem:\", p.stem, \"suffix:\", p.suffix)\n\n" +
              "# 2. Binary seek/tell (relative whence=1 requires binary mode!)\n" +
              "bf = io.BytesIO(b\"SEBI-2026-IT\")\n" +
              "print(\"first4:\", bf.read(4), \"tell:\", bf.tell())\n" +
              "bf.seek(2, 1)  # jump +2 bytes from current position 4 -> 6\n" +
              "print(\"next3:\", bf.read(3))\n\n" +
              "# 3. readlines() retains trailing '\\n' (line-by-line uses O(1) RAM)\n" +
              "tf = io.StringIO(\"NSE,100\\nBSE,200\\n\")\n" +
              "print(\"readlines:\", tf.readlines())\n\n" +
              "# 4. CSV (always use newline='' in open()) & JSON dumps/loads\n" +
              "buf = io.StringIO(newline=\"\")\n" +
              "w = csv.writer(buf)\n" +
              "w.writerow([\"symbol\", \"qty\"])\n" +
              "w.writerow([\"TCS\", 50])\n" +
              "print(\"csv:\", repr(buf.getvalue()))\n\n" +
              "payload = json.dumps({\"regulator\": \"SEBI\", \"active\": True})\n" +
              "print(\"json roundtrip:\", json.loads(payload)[\"regulator\"])\n",
            output:
              "name: trades.csv stem: trades suffix: .csv\n" +
              "first4: b'SEBI' tell: 4\n" +
              "next3: b'026'\n" +
              "readlines: ['NSE,100\\n', 'BSE,200\\n']\n" +
              "csv: 'symbol,qty\\r\\nTCS,50\\r\\n'\n" +
              "json roundtrip: SEBI",
          },
          {
            title: "R: `file.path`, `file.exists`, `writeLines`/`readLines`, Connection + `on.exit` & `saveRDS`",
            description: "Demonstrates cross-platform path construction, checking existence, line I/O (note `\\n` stripped automatically!), safe connection cleanup, and `saveRDS`/`readRDS`.",
            language: "r",
            code:
              "# 1. Cross-platform path & temp file\n" +
              "f_path <- file.path(tempdir(), \"sebi_notes.txt\")\n" +
              "writeLines(c(\"Line 1: NSE\", \"Line 2: BSE\"), con = f_path)\n" +
              "cat(\"exists:\", file.exists(f_path), \"| size bytes:\", file.info(f_path)$size, \"\\n\")\n\n" +
              "# 2. readLines strips newline automatically\n" +
              "lines <- readLines(f_path, warn = FALSE)\n" +
              "print(lines)\n\n" +
              "# 3. Safe connection pattern (like Python `with`)\n" +
              "read_first_line <- function(path) {\n" +
              "  con <- file(path, open = \"r\")\n" +
              "  on.exit(close(con), add = TRUE)\n" +
              "  readLines(con, n = 1, warn = FALSE)\n" +
              "}\n" +
              "cat(\"first line:\", read_first_line(f_path), \"\\n\")\n\n" +
              "# 4. saveRDS / readRDS (assignable name — safer than save/load!)\n" +
              "rds_path <- file.path(tempdir(), \"model.rds\")\n" +
              "saveRDS(list(version = 2, ok = TRUE), rds_path)\n" +
              "loaded <- readRDS(rds_path)\n" +
              "cat(\"loaded version:\", loaded$version, \"\\n\")\n",
            output:
              "exists: TRUE | size bytes: 24 \n" +
              "[1] \"Line 1: NSE\" \"Line 2: BSE\"\n" +
              "first line: Line 1: NSE \n" +
              "loaded version: 2",
          },
        ],
        prosCons: {
          advantages: [
            "Python `with` + `pathlib` eliminates leaked FDs and platform-specific separator bugs (`/` vs `\\`).",
            "Line-by-line iteration (`for line in f:` or R chunked `readLines(con, n = 10000)`) handles arbitrarily large logs in O(1) RAM.",
            "R `saveRDS`/`readRDS` preserves exact R object classes, attributes, and factor levels in compressed binary form.",
          ],
          disadvantages: [
            "Forgetting `encoding=\"utf-8\"` causes cross-OS decoding crashes; forgetting `newline=\"\"` breaks CSV writers on Windows.",
            "`pickle` and `.RData` (`load()`) pose security / namespace-overwrite hazards if misused.",
            "Plain text files lack schema enforcement and compression compared to Parquet.",
          ],
          useCases: [
            "Streaming server/trading audit logs without blowing memory.",
            "Atomic report creation (`'x'` mode) to prevent overwriting historical regulatory submissions.",
            "Persisting trained models safely (`saveRDS` in R, `joblib`/ONNX/safetensors over raw untrusted `pickle` in Python).",
          ],
        },
        examPoints: [
          "**Modes**: `'w'` truncates to 0 bytes immediately; `'a'` appends at EOF; `'x'` fails with `FileExistsError` if file already exists; `'r+'` reads+writes without truncating.",
          "**`json.dump`/`load` = file objects** vs **`json.dumps`/`loads` = strings** (`s` stands for string!).",
          "**Text mode `seek(offset, 1)` raises `io.UnsupportedOperation`**: Use `'rb'` binary mode for non-zero relative seeks (`whence = 1` or `2`).",
          "**`f.readlines()` keeps `\\n`** in Python, whereas **R `readLines()` strips `\\n`** automatically!",
          "**`pickle.load()` security risk**: Never unpickle untrusted data (arbitrary code execution via `__reduce__`).",
          "**R `saveRDS`/`readRDS` vs `save`/`load`**: `saveRDS` saves one object assignable to any name; `load()` silently overwrites variables by their original saved names.",
        ],
        quickRevision: [
          {
            id: "pyr-files-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Python File Open Modes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which Python `open()` mode guarantees that an **existing** report file will NEVER be accidentally overwritten?",
            options: [
              "`'w'`",
              "`'w+'`",
              "`'r+'`",
              "`'x'`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `'w'` immediately truncates an existing file to 0 bytes upon opening.",
              "Wrong: `'w+'` also truncates existing content to 0 bytes.",
              "Wrong: `'r+'` allows overwriting bytes starting from offset 0 inside an existing file.",
              "Correct: `'x'` (exclusive creation) creates the file only if it does not exist, and raises `FileExistsError` if it already exists.",
            ],
            answer: "`'x'`",
            explanation:
              "Mode `'x'` delegates atomic existence-check-and-create to the OS (`O_CREAT | O_EXCL`), preventing race conditions and accidental clobbering.",
          },
          {
            id: "pyr-files-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "tell() / seek() Binary vs Text",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given a binary file containing `b\"ABCDEFGH\"`, what does `f.read(3)` return at the end of this snippet?",
            codeSnippet: {
              language: "python",
              code: "with open(\"sample.bin\", \"rb\") as f:\n    f.read(2)\n    f.seek(2, 1)\n    print(f.read(3), f.tell())",
            },
            options: [
              "`b'EFG' 7`",
              "`b'CDE' 5`",
              "`b'DEF' 6`",
              "Raises `io.UnsupportedOperation`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `read(2)` moves cursor to `2` (`'A','B'`); `seek(2, 1)` moves cursor to `4`; `read(3)` reads indices 4, 5, 6 (`b'EFG'`), leaving `tell()` at `7`.",
              "Wrong: `f.seek(2, 1)` advances **2 bytes forward** from offset `2` (`whence=1` = current position), skipping `'C'` and `'D'`.",
              "Wrong: skipping 2 bytes from index 2 lands on index 4 (`'E'`), not index 3 (`'D'`).",
              "Wrong: `UnsupportedOperation` occurs for relative seeks in **text** mode (`'r'`), NOT binary mode (`'rb'`).",
            ],
            answer: "`b'EFG' 7`",
            explanation:
              "`whence = 0` seeks from start, `1` from current position, `2` from EOF. In Python 3, non-zero relative seeks require binary mode (`'rb'`).",
          },
          {
            id: "pyr-files-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "CSV Blank Lines & Encoding",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Python script running on Windows creates a CSV file with an extra blank line between every data row. Which change to `open()` fixes this?",
            codeSnippet: {
              language: "python",
              code: "with open(\"out.csv\", \"w\") as f:\n    csv.writer(f).writerows([[\"A\", 1], [\"B\", 2]])",
            },
            options: [
              "Switch mode from `\"w\"` to `\"a\"`.",
              "Pass `newline=\"\"` to `open()` (e.g., `open(\"out.csv\", \"w\", newline=\"\", encoding=\"utf-8\")`).",
              "Wrap `f.write` with `json.dumps()`.",
              "Call `f.seek(0)` before every `writerow()`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: append mode does not disable newline translation.",
              "Correct: `csv.writer` writes `\\r\\n` line endings itself; without `newline=\"\"`, Windows universal newline translation converts `\\n` → `\\r\\n`, creating `\\r\\r\\n` (double blank lines!).",
              "Wrong: `json.dumps` produces JSON, not CSV.",
              "Wrong: seeking to 0 overwrites the header on every row.",
            ],
            answer: "Pass `newline=\"\"` to `open()` (e.g., `open(\"out.csv\", \"w\", newline=\"\", encoding=\"utf-8\")`).",
            explanation:
              "Official Python `csv` docs require `newline=\"\"` on `open()` for both reading and writing so the `csv` module controls line terminators cleanly across OSes.",
          },
          {
            id: "pyr-files-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "R saveRDS vs save/load",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is `saveRDS(model, \"m.rds\")` / `m2 <- readRDS(\"m.rds\")` generally preferred over `save(model, file = \"m.RData\")` / `load(\"m.RData\")` in production R scripts?",
            options: [
              "`readRDS()` can only read CSV files, making it safer.",
              "`save()` does not support compression.",
              "`load()` silently restores objects under their original saved variable names, risking overwriting existing variables in the environment, whereas `readRDS()` returns the object so you explicitly assign it.",
              "`saveRDS()` saves multiple objects simultaneously inside one namespace.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: `saveRDS`/`readRDS` store a compressed binary serialized R object, not CSV.",
              "Wrong: both `save()` and `saveRDS()` compress by default.",
              "Correct: `load()` injects objects directly by original symbol name (silent clobbering bug!), whereas `readRDS()` lets callers assign `my_model <- readRDS(...)` explicitly.",
              "Wrong: `save()` stores multiple named objects; `saveRDS()` stores exactly one single R object.",
            ],
            answer: "`load()` silently restores objects under their original saved variable names, risking overwriting existing variables in the environment, whereas `readRDS()` returns the object so you explicitly assign it.",
            explanation:
              "Explicit assignment via `readRDS()` avoids hidden side effects in the R global environment and makes pipelines reproducible.",
          },
          {
            id: "pyr-files-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Large File Streaming & Pickle Risk",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A SEBI IT service needs to count lines containing `\"ALERT\"` in a **20 GB** server log file on a machine with **4 GB RAM**, and then persist the integer count from an untrusted worker feed. Which approach is safe and optimal?",
            options: [
              "Read the log with `f.readlines()`, count matches, and accept `pickle.load()` payloads from workers.",
              "Open the file with mode `'w+'` and inspect `f.readlines()`.",
              "Read the log with `f.read().split(\"\\n\")` and serialize using `pickle`.",
              "Iterate `for line in f:` inside a `with open(...)` block (O(1) RAM) and exchange results using **JSON** instead of `pickle`.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `readlines()` crashes with `MemoryError` on 20 GB vs 4 GB RAM, and `pickle.load()` on untrusted input allows remote code execution.",
              "Wrong: `'w+'` truncates and **erases the 20 GB log file** instantly upon opening!",
              "Wrong: `f.read()` loads all 20 GB into RAM immediately and `pickle` is unsafe on untrusted feeds.",
              "Correct: iterating directly over the file object streams one line at a time using constant memory, and JSON is safe plain-data serialization with zero code-execution risk.",
            ],
            answer: "Iterate `for line in f:` inside a `with open(...)` block (O(1) RAM) and exchange results using **JSON** instead of `pickle`.",
            explanation:
              "Always stream multi-GB files lazily line-by-line (or in chunks) and never unpickle untrusted bytes.",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 6. pyr-classes-funcs
      // ----------------------------------------------------------------------
      {
        id: "pyr-classes-funcs",
        title: "Classes and Functions (Python def, *args/**kwargs, Lambda, Decorators, OOP __init__/dunders & R Functions, Vectorization, S3/R6)",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Functions & OOP",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Functions", "Decorators", "OOP", "S3/R6", "Vectorization"],
        definition:
          "Python treats **functions and classes as first-class objects** supporting `*args`/`**kwargs`, `lambda`, closures, decorators, dunder methods, and multiple inheritance via **C3 Method Resolution Order (MRO)**. R is primarily a **functional, vectorized, copy-on-modify** language with **lazy argument evaluation**, implicit return, the `apply` family, and three OOP systems—**S3** (informal generic dispatch), **S4** (formal), and **R6** (mutable reference-semantics classes).",
        whyItExists:
          "Reusable data pipelines package transformations cleanly inside functions (avoiding copy-pasted bugs) and encapsulate stateful models, validators, or portfolio objects inside classes. Understanding **mutable default traps**, **late-binding closures**, **LEGB scoping**, **C3 MRO**, and **R's copy-on-modify vs R6** distinguishes senior engineers from beginners.",
        howItWorks:
          "### 1. Python Function Traps: Mutable Defaults, `*args/**kwargs` & Closures\n" +
          "- **Parameter kinds**: Positional-only (`/`), standard, `*args` (**tuple** of extra positional args), keyword-only (after `*`), `**kwargs` (**dict** of extra keyword args).\n" +
          "- **Mutable Default Argument Trap**: Default values are evaluated **ONCE at `def` time** (stored in `fn.__defaults__`), **NOT** on every call! Writing `def add(x, buf=[]):` shares the same list across calls → `[1]`, then `[1, 2]`. Fix: `def add(x, buf=None): if buf is None: buf = []`.\n" +
          "- **`lambda`**: anonymous single-expression function (`lambda x: x * 2`); no multi-line statements or assignments.\n" +
          "- **Closure Late-Binding Trap**: `[lambda: i for i in range(3)]` looks up `i` when **called**, not when **defined**—all 3 return **`2`**! Fix with default arg capture: `[lambda i=i: i for i in range(3)]` → `[0, 1, 2]`.\n" +
          "- **Decorators (`@dec`)**: Higher-order function wrapping a function (`f = dec(f)`). Always use `@functools.wraps(fn)` to preserve `__name__` and `__doc__`!\n" +
          "- **LEGB Scope**: **L**ocal → **E**nclosing → **G**lobal → **B**uilt-in. Assigning a variable inside a function makes it local unless declared `global` or `nonlocal`—otherwise reading before assignment raises **`UnboundLocalError`**!\n\n" +
          "### 2. Python OOP: `__init__`, Class vs Instance Vars, Dunders & C3 MRO\n" +
          "- **`__new__` vs `__init__`**: `__new__` allocates the object; `__init__(self, ...)` initializes attributes.\n" +
          "- **Class Variable Trap**: Mutable class attributes (`items = []`) are shared across ALL instances! Put per-instance state inside `self.items = []` in `__init__`.\n" +
          "- **Methods**: Instance method (`self`), **`@classmethod`** (`cls` — alternate constructors & respects subclasses!), **`@staticmethod`** (no `self`/`cls`, plain namespaced utility).\n" +
          "- **Dunder Methods**: `__str__` (human readable), `__repr__` (unambiguous developer/debug), `__len__`, `__eq__`, `__add__` (operator overloading).\n" +
          "- **Name Mangling**: `_var` is a \"protected\" convention; `__var` is mangled to `_ClassName__var` (prevents accidental subclass collision, NOT true private security!).\n" +
          "- **Multiple Inheritance & C3 MRO**: In a diamond `D(B, C)` where both `B` and `C` inherit from `A`, Python's C3 linearization produces **`[D, B, C, A, object]`**, ensuring `A.__init__()` runs **once** via cooperative `super()`!\n\n" +
          "### 3. R Functions, Lazy Evaluation & Vectorization (`apply` Family)\n" +
          "- **Implicit Return**: R returns the **last evaluated expression** automatically (`return()` is optional and slightly slower).\n" +
          "- **Lazy Evaluation (Promises)**: Arguments are evaluated only when first *used* inside the body! Unused arguments never error.\n" +
          "- **`...` (ellipsis)**: forwards extra arguments cleanly to inner calls.\n" +
          "- **Copy-on-Modify & Lexical Scoping**: Modifying a parameter inside an R function does **not** mutate the caller's object. Super-assignment `<<-` writes into the enclosing environment (closures).\n" +
          "- **`apply` Family**:\n" +
          "  - `apply(m, margin, fn)`: matrix/array (`margin=1` rows, `2` cols).\n" +
          "  - `lapply(x, fn)`: **always returns a `list`** (predictable/safe!).\n" +
          "  - `sapply(x, fn)`: simplifies output to vector/matrix *if possible* (can break code if input length changes!).\n" +
          "  - `vapply(x, fn, FUN.VALUE)`: **type-safe** simplified output (recommended in packages!).\n" +
          "  - `tapply(x, group, fn)`: grouped summary.\n\n" +
          "### 4. R OOP Systems: S3 vs S4 vs R6\n" +
          "- **S3** (used by `lm()`, `data.frame`): informal—attach `class(x) <- \"Portfolio\"`, dispatch via `UseMethod(\"summary\")` → calls `summary.Portfolio(x)`!\n" +
          "- **S4**: formal schema (`setClass`, `slot`), multiple dispatch (`@` slot access), used in Bioconductor.\n" +
          "- **R6**: **encapsulated OOP with reference semantics** (methods live inside object, `self$bal` mutates **in place** without copying—closest to Python classes!).",
        keyDetails: [
          "**Mutable Default Trap**: `def f(x, lst=[]):` creates ONE list at function-definition time, shared across all calls. Always use `lst=None`.",
          "**Closure Late Binding**: `[lambda: i for i in range(3)]` evaluates to `[2, 2, 2]`. Fix: `lambda i=i: i`.",
          "**`*args` = `tuple`, `**kwargs` = `dict`**: In Python definitions, `*args` must precede `**kwargs`.",
          "**`@classmethod` vs `@staticmethod`**: `@classmethod` receives `cls` (supports subclass factories); `@staticmethod` receives neither `self` nor `cls`.",
          "**Diamond C3 MRO**: `D(B, C)` where `B(A), C(A)` yields `[D, B, C, A, object]`—so `super()` follows MRO, NOT merely \"parent class\".",
          "**R `lapply` vs `sapply` vs `vapply`**: `lapply` always returns `list`; `sapply` guesses simplification; `vapply` enforces exact output type & length.",
          "**R S3 vs R6**: S3 is copy-on-modify generic-function dispatch (`print.mycls`); R6 uses **reference semantics** (`obj$mutate()` changes in place like Python!).",
        ],
        workedExample: {
          title: "Tracing Cooperative `super()` via C3 MRO & Mutable Default Bug",
          scenario:
            "1) Given `class A`, `class B(A)`, `class C(A)`, `class D(B, C)` where each `who()` returns `\"X->\" + super().who()` (and `A.who()` returns `\"A\"`), trace `D().who()`.\n" +
            "2) Trace two consecutive calls: `bad(1)` then `bad(2)` for `def bad(x, buf=[]): buf.append(x); return buf`.",
          expectedOutcome:
            "1) `D.__mro__` is `[D, B, C, A, object]`. So `D.who()` calls `B.who()`, whose `super()` jumps sideways to **`C.who()`** (NOT `A`!), whose `super()` finally calls `A.who()`. Result: **`\"D->B->C->A\"`**—`A` runs exactly once!\n" +
            "2) `bad(1)` returns `[1]`; `bad(2)` returns **`[1, 2]`** (and mutates the same list returned earlier!).",
        },
        visual: {
          title: "Python LEGB Scope Lookup vs R OOP & Copy-on-Modify Model",
          caption: "Python resolves names through LEGB; mutating an inner variable without global/nonlocal triggers UnboundLocalError.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "l", title: "L · Local", subtitle: "Current function", items: ["Params & local vars", "Checked 1st"], tone: "accent" },
              { id: "e", title: "E · Enclosing", subtitle: "Outer closure", items: ["nonlocal modifies", "Late-binding zone"], tone: "success" },
              { id: "g", title: "G · Global", subtitle: "Module level", items: ["global modifies", "Top-level defs"], tone: "warn" },
              { id: "b", title: "B · Built-in", subtitle: "builtins module", items: ["len, range, sum", "Never shadow!"], tone: "dim" },
            ],
            links: [
              { from: "l", to: "e", label: "not found →" },
              { from: "e", to: "g", label: "not found →" },
              { from: "g", to: "b", label: "not found →" },
            ],
          },
          components: [
            { label: "LEGB Lookup Rule", desc: "Read searches outward L → E → G → B; write creates a Local name unless declared global/nonlocal." },
            { label: "R Equivalent", desc: "Lexical scoping walks enclosing environments up to GlobalEnv → attached packages → baseenv() → emptyenv()." },
          ],
          walkthroughSteps: [
            "Look up name inside the current function's Local namespace first.",
            "If absent, check Enclosing closure frames from innermost to outermost.",
            "If still absent, check module Global scope, then Built-ins (else raise NameError).",
            "To rebind an Enclosing variable inside a closure, declare `nonlocal x` (or use `<<-` in R).",
          ],
        },
        extraVisuals: [
          {
            title: "Diamond Inheritance & Python C3 MRO (`D -> B -> C -> A -> object`)",
            caption: "super() walks the linearized MRO list so common base class A executes exactly once.",
            spec: {
              kind: "tree",
              viewBoxWidth: 460,
              viewBoxHeight: 230,
              nodes: [
                { id: "a", x: 230, y: 40, label: "A", sub: "MRO #4", highlight: "warn" },
                { id: "b", x: 130, y: 115, label: "B(A)", sub: "MRO #2", highlight: "accent" },
                { id: "c", x: 330, y: 115, label: "C(A)", sub: "MRO #3", highlight: "accent" },
                { id: "d", x: 230, y: 190, label: "D(B, C)", sub: "MRO #1", highlight: "success" },
              ],
              edges: [
                { from: "d", to: "b", label: "1st", highlight: true },
                { from: "d", to: "c", label: "2nd", dashed: true },
                { from: "b", to: "a", label: "via C" },
                { from: "c", to: "a", label: "final", highlight: true },
              ],
            },
            components: [
              { label: "C3 Linearization", desc: "Preserves local precedence (B before C) and monotonicity (subclass before superclass)." },
              { label: "Sideways super()", desc: "Inside B, super() resolves to sibling C—NOT directly to parent A!" },
            ],
            walkthroughSteps: [
              "Start at D (MRO #1).",
              "D calls super() → B (MRO #2).",
              "B calls super() → C (MRO #3, skipping A so A isn't run twice!).",
              "C calls super() → A (MRO #4) → object (MRO #5).",
            ],
          },
        ],
        comparisonTable: {
          title: "Python Functions & OOP vs R Functions & OOP (S3 / R6)",
          headers: ["Feature", "Python", "R (Base / S3 / R6)"],
          rows: [
            ["Return Value", "Explicit `return`; else `None`", "Last expression returned implicitly"],
            ["Extra Args", "`*args` (tuple), `**kwargs` (dict)", "`...` (ellipsis forwarded to inner calls)"],
            ["Arg Evaluation", "Eager (call-by-object-reference)", "Lazy (promises; evaluated only if used)"],
            ["Default Mutation", "Evaluated ONCE at `def` (trap!)", "Evaluated freshly per call (lazy!)"],
            ["Object Semantics", "Reference semantics (in-place)", "Copy-on-modify (except **R6** = reference!)"],
            ["OOP Style", "Encapsulated classes + C3 MRO", "S3 (generic dispatch), S4 (formal), R6 (Python-like)"],
            ["Map Over List", "List comp / `map()`", "`lapply()` (list), `sapply()`, `vapply()` (safe)"],
          ],
        },
        examples: [
          {
            title: "Python: Mutable Default Fix, Decorators, Closure Trap, OOP & C3 MRO",
            description: "Shows the mutable default pitfall, `@functools.wraps` decorator, closure late-binding fix, class vs instance variables, dunders, and diamond MRO.",
            language: "python",
            code:
              "from functools import wraps\n\n" +
              "# 1. Mutable default trap vs safe fix\n" +
              "def bad_add(x, buf=[]):\n" +
              "    buf.append(x)\n" +
              "    return buf\n" +
              "print(\"bad1:\", bad_add(1), \"bad2:\", bad_add(2))\n\n" +
              "def good_add(x, buf=None):\n" +
              "    if buf is None: buf = []\n" +
              "    buf.append(x)\n" +
              "    return buf\n" +
              "print(\"good1:\", good_add(1), \"good2:\", good_add(2))\n\n" +
              "# 2. Closure late-binding trap vs default-arg capture\n" +
              "print(\"late:\", [f() for f in [lambda: i for i in range(3)]])\n" +
              "print(\"fixed:\", [f() for f in [lambda i=i: i for i in range(3)]])\n\n" +
              "# 3. Decorator + *args/**kwargs\n" +
              "def tag(fn):\n" +
              "    @wraps(fn)\n" +
              "    def wrapper(*args, **kwargs):\n" +
              "        return f\"[{fn.__name__}]={fn(*args, **kwargs)}\"\n" +
              "    return wrapper\n\n" +
              "@tag\n" +
              "def total(a, b, tax=0): return a + b + tax\n" +
              "print(total(10, 20, tax=5), \"name:\", total.__name__)\n\n" +
              "# 4. Diamond inheritance & C3 MRO\n" +
              "class A:\n" +
              "    def who(self): return \"A\"\n" +
              "class B(A):\n" +
              "    def who(self): return \"B->\" + super().who()\n" +
              "class C(A):\n" +
              "    def who(self): return \"C->\" + super().who()\n" +
              "class D(B, C):\n" +
              "    def who(self): return \"D->\" + super().who()\n" +
              "print(\"MRO:\", [c.__name__ for c in D.__mro__])\n" +
              "print(\"who:\", D().who())\n",
            output:
              "bad1: [1, 2] bad2: [1, 2]\n" +
              "good1: [1] good2: [2]\n" +
              "late: [2, 2, 2]\n" +
              "fixed: [0, 1, 2]\n" +
              "[total]=35 name: total\n" +
              "MRO: ['D', 'B', 'C', 'A', 'object']\n" +
              "who: D->B->C->A",
          },
          {
            title: "R: Lazy Args, Implicit Return, `lapply`/`vapply`, S3 Generic & R6 Reference Class",
            description: "Demonstrates R lazy evaluation, implicit return, type-safe `vapply`, informal S3 method dispatch, and mutable R6 class with reference semantics.",
            language: "r",
            code:
              "# 1. Lazy evaluation & implicit return\n" +
              "safe_fn <- function(x, unused_err) {\n" +
              "  x * 2  # implicit return; unused_err is never evaluated!\n" +
              "}\n" +
              "cat(\"lazy result:\", safe_fn(21, stop(\"BOOM\")), \"\\n\")\n\n" +
              "# 2. lapply (list) vs vapply (type-safe numeric)\n" +
              "batches <- list(q1 = c(10, 20), q2 = c(30, 50))\n" +
              "cat(\"lapply class:\", class(lapply(batches, mean)), \"\\n\")\n" +
              "print(vapply(batches, mean, numeric(1)))\n\n" +
              "# 3. S3 informal OOP dispatch\n" +
              "make_port <- function(val) structure(list(val = val), class = \"Portfolio\")\n" +
              "print.Portfolio <- function(x, ...) cat(\"Portfolio INR:\", x$val, \"\\n\")\n" +
              "p <- make_port(500000)\n" +
              "print(p)\n\n" +
              "# 4. R6 encapsulated OOP (mutable reference semantics like Python!)\n" +
              "library(R6)\n" +
              "Account <- R6Class(\"Account\", public = list(\n" +
              "  bal = 0,\n" +
              "  initialize = function(b = 0) self$bal <- b,\n" +
              "  deposit = function(amt) { self$bal <- self$bal + amt; invisible(self) }\n" +
              "))\n" +
              "a1 <- Account$new(100); a2 <- a1\n" +
              "a2$deposit(50)\n" +
              "cat(\"R6 shared ref bal:\", a1$bal, \"\\n\")\n",
            output:
              "lazy result: 42 \n" +
              "lapply class: list \n" +
              "q1 q2 \n" +
              "20 40 \n" +
              "Portfolio INR: 500000 \n" +
              "R6 shared ref bal: 150",
          },
        ],
        prosCons: {
          advantages: [
            "Python decorators and dunders enable clean cross-cutting logic (timing, auth, caching) and idiomatic custom numeric/domain types.",
            "C3 MRO solves diamond-inheritance ambiguity deterministically.",
            "R vectorization + `vapply()` yield concise, type-safe analytics; S3 makes extending `print()`/`summary()` effortless; R6 enables mutable state when needed.",
          ],
          disadvantages: [
            "Python mutable defaults, late-binding closures, and mutable class attributes cause subtle hard-to-spot bugs.",
            "Forgetting `@functools.wraps` hides wrapped function metadata (`__name__`, `__doc__`).",
            "R S3 offers zero validation of slot names or types—a typo silently attaches a bad field.",
          ],
          useCases: [
            "Python decorators: retry logic, API auth checks, execution timing, `@lru_cache` memoization.",
            "Python OOP / `@dataclass`: ETL connectors, custom financial instruments, stateful pipelines.",
            "R S3: statistical model objects (`lm`, `glm`). R6: Shiny apps, stateful database pools, mutable iterators.",
          ],
        },
        examPoints: [
          "**Mutable default `buf=[]` is shared across ALL calls** — use `buf=None` and initialize inside the body!",
          "**Closure late binding**: `[lambda: i for i in range(3)]` returns `[2, 2, 2]`; capture with `lambda i=i: i`.",
          "**LEGB `UnboundLocalError`**: Reading `x` and then assigning `x = ...` inside a function without `global`/`nonlocal` raises `UnboundLocalError`!",
          "**C3 MRO**: `D(B, C)` with `B(A), C(A)` → `[D, B, C, A, object]`; `super()` in `B` calls `C`!",
          "**R Lazy Evaluation**: `f(21, stop('boom'))` succeeds if the 2nd parameter is never referenced inside `f`.",
          "**R `vapply()` > `sapply()`**: `sapply()` changes return type unpredictably on 0- or 1-element inputs; `vapply()` enforces exact output type.",
        ],
        quickRevision: [
          {
            id: "pyr-classes-funcs-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Mutable Default Argument Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Python snippet print?",
            codeSnippet: {
              language: "python",
              code: "def push(val, box=[]):\n    box.append(val)\n    return box\n\na = push(10)\nb = push(20, [])\nc = push(30)\nprint(a, b, c)",
            },
            options: [
              "`[10, 30] [20] [10, 30]`",
              "`[10] [20] [30]`",
              "`[10, 20, 30] [20] [10, 20, 30]`",
              "`[10] [20] [10, 30]`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `a` and `c` both reference the single default list (which ends up `[10, 30]`), while `b` passed an explicit fresh `[]` so `b` is `[20]`.",
              "Wrong: default `box=[]` is allocated once at `def` time, so `push(10)` and `push(30)` share the exact same list object.",
              "Wrong: `push(20, [])` passed its own list, so `20` never enters the default list.",
              "Wrong: because `a` and `c` point to the **same** list object, printing `a` after `push(30)` shows `[10, 30]` too!",
            ],
            answer: "`[10, 30] [20] [10, 30]`",
            explanation:
              "Default arguments execute once when `def` runs. Always guard mutable defaults with `box=None` and initialize `box = []` inside the function body.",
          },
          {
            id: "pyr-classes-funcs-q2",
            type: "Code-Tracing",
            difficulty: "Advanced",
            subtopic: "C3 MRO & Class vs Instance Vars",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the diamond hierarchy below, what does `D().who()` return?",
            codeSnippet: {
              language: "python",
              code: "class A:\n    def who(self): return 'A'\nclass B(A):\n    def who(self): return 'B-' + super().who()\nclass C(A):\n    def who(self): return 'C-' + super().who()\nclass D(B, C):\n    def who(self): return 'D-' + super().who()\nprint(D().who())",
            },
            options: [
              "`D-B-A`",
              "`D-B-C-A`",
              "`D-B-A-C-A`",
              "`D-C-B-A`",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `super()` inside `B` does not jump straight to `A`; it follows `D.__mro__`.",
              "Correct: `D.__mro__` is `[D, B, C, A, object]`, so `D → B → C → A`.",
              "Wrong: C3 linearization ensures each class in the diamond executes at most once.",
              "Wrong: local precedence puts `B` before `C` because `class D(B, C)` lists `B` first.",
            ],
            answer: "`D-B-C-A`",
            explanation:
              "Python's `super()` delegates to the *next* class in the runtime instance's C3 MRO—not literally the lexical superclass.",
          },
          {
            id: "pyr-classes-funcs-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Closure Late-Binding Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed by `[f() for f in [lambda: i * 10 for i in range(4)]]` in Python?",
            options: [
              "`[0, 10, 20, 30]`",
              "`[0, 0, 0, 0]`",
              "`[30, 30, 30, 30]`",
              "`NameError: name 'i' is not defined`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: that requires early capture via `lambda i=i: i * 10`.",
              "Wrong: `i` ends at `3`, not `0`.",
              "Correct: all 4 lambdas close over the same loop variable `i`. By the time they are called, the loop has finished with `i = 3`, so all return `3 * 10 = 30`.",
              "Wrong: `i` exists in the list comprehension's enclosing scope, so it resolves without `NameError`.",
            ],
            answer: "`[30, 30, 30, 30]`",
            explanation:
              "Python closures are **late-binding**: variable values are looked up when the inner function executes, not when it is created.",
          },
          {
            id: "pyr-classes-funcs-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "R apply Family & S3 vs R6",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of statements about R is **completely TRUE**?",
            options: [
              "`sapply()` always guarantees a `list` output; S3 classes use mutable reference semantics.",
              "R forbids lazy evaluation; all function arguments evaluate before entering the body.",
              "`vapply()` modifies objects in place by default; R6 uses copy-on-modify.",
              "`lapply()` always returns a `list` and `vapply()` enforces a declared output type; **R6** provides mutable reference semantics closest to Python OOP.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `lapply()` (not `sapply()`) always returns a `list`, and S3 uses copy-on-modify (not reference semantics).",
              "Wrong: R uses lazy evaluation (promises)—unused arguments are never evaluated.",
              "Wrong: `vapply()` does not mutate in place, and R6 uses reference semantics (NOT copy-on-modify).",
              "Correct: `lapply()` returns a list unconditionally, `vapply()` safely checks output type/length, and `R6` objects wrap environments to provide Python-style in-place mutable reference semantics.",
            ],
            answer: "`lapply()` always returns a `list` and `vapply()` enforces a declared output type; **R6** provides mutable reference semantics closest to Python OOP.",
            explanation:
              "Distinguish R's functional default (copy-on-modify + S3 generic dispatch) from R6 (encapsulated mutable objects shared by reference).",
          },
          {
            id: "pyr-classes-funcs-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "LEGB & UnboundLocalError",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the Python snippet below crash with **`UnboundLocalError`** instead of printing `10`?",
            codeSnippet: {
              language: "python",
              code: "count = 10\ndef bump():\n    print(count)\n    count += 1\nbump()",
            },
            options: [
              "Because `count += 1` assigns to `count` inside `bump()`, Python compiles `count` as a **local** variable for the whole function body—so `print(count)` reads it before local assignment; add `global count`.",
              "`print()` cannot read global variables.",
              "`count += 1` is invalid syntax in Python functions.",
              "Functions cannot modify integer objects under any keyword.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: assignment anywhere in a function body marks that name as Local at compile time (unless declared `global` or `nonlocal`), causing `print(count)` to fail with `UnboundLocalError`.",
              "Wrong: functions can freely read global variables if they never assign to that same name locally.",
              "Wrong: augmented assignment `+=` is valid syntax.",
              "Wrong: `global count` lets `count` rebind to a new integer `11` cleanly.",
            ],
            answer: "Because `count += 1` assigns to `count` inside `bump()`, Python compiles `count` as a **local** variable for the whole function body—so `print(count)` reads it before local assignment; add `global count`.",
            explanation:
              "Scope determination in Python happens at function compile time, not line-by-line at runtime. Any assignment creates a local binding unless overridden by `global` or `nonlocal`.",
          },
        ],
      },
    ],
  },

  // ============================================================================
  // MODULE 2: DataFrames, Reshaping & Data I/O (3 concepts)
  // ============================================================================
  {
    id: "pyr-t-analytics",
    title: "2. DataFrames, Reshaping & Data I/O",
    moduleId: "pyr-mod-analytics",
    moduleTitle: "Module 2 · DataFrames, Reshaping & Data I/O",
    summary:
      "Tabular analytics in Pandas (loc/iloc inclusive trap, boolean masks, merge, groupby, missing data) and R tibble/dplyr verbs, wide ↔ long reshaping (melt/pivot/pivot_table/stack/unstack & tidyr), and multi-format I/O (CSV, Excel, JSON, SQL, Parquet) with encoding, chunksize, and memory traps.",
    concepts: [
      // ----------------------------------------------------------------------
      // 7. pyr-dataframes
      // ----------------------------------------------------------------------
      {
        id: "pyr-dataframes",
        title: "DataFrames (Pandas loc/iloc/Merge/groupby/Missing Data & R data.frame/tibble/dplyr Verbs)",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Tabular Data Manipulation",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Pandas", "DataFrame", "tibble", "dplyr"],
        definition:
          "A **DataFrame** is a 2-dimensional, labeled, **column-oriented tabular structure** where each column holds a homogeneous typed vector (Series/atomic vector) and rows represent observations. Python's **Pandas** builds `DataFrame` on NumPy/Arrow arrays; R ships base **`data.frame`**, modernized by tidyverse **`tibble`** and SQL-like **`dplyr`** transformation verbs (`filter`, `select`, `mutate`, `arrange`, `group_by`, `summarise`).",
        whyItExists:
          "Plain Python nested lists lack column names, vectorized column math, SQL-style joins, and NA-aware aggregations—and iterating rows in Python is 50–100× slower than C-backed columnar loops. DataFrames bring database expressiveness directly into memory for exploratory analysis, feature engineering, and regulatory reporting.",
        howItWorks:
          "### 1. Pandas `loc` vs `iloc` (Massive SEBI Exam Trap!)\n" +
          "- **`df.loc[row_label, col_label]`**: **LABEL-based** indexing; slice endpoints are **BOTH INCLUSIVE** (`df.loc[0:2]` returns labels `0, 1, 2` → **3 rows**!).\n" +
          "- **`df.iloc[row_pos, col_pos]`**: **INTEGER POSITION-based** indexing; follows Python slicing—stop is **EXCLUSIVE** (`df.iloc[0:2]` returns positions `0, 1` → **2 rows**!).\n" +
          "- **Non-default index trap**: If `df.index = [10, 20, 30]`, `df.loc[0:2]` fails/returns empty, whereas `df.iloc[0:2]` still returns the first 2 rows!\n\n" +
          "### 2. Boolean Filtering, Chained Indexing & Missing Data\n" +
          "- **Mandatory Bitwise Operators**: Use **`&`**, **`|`**, **`~`** with **parentheses around every condition**: `df[(df.price > 100) & (df.sector == \"IT\")]`. Python's `and`/`or`/`not` raise `ValueError: The truth value of a Series is ambiguous`!\n" +
          "- **`SettingWithCopyWarning`**: Chained assignment `df[df.sector == \"IT\"][\"price\"] = 0` may edit a temporary copy and fail silently! Always assign in one step: **`df.loc[df.sector == \"IT\", \"price\"] = 0`** (or explicitly `.copy()`).\n" +
          "- **Missing Data (`NaN` / `None` / `pd.NA`)**: IEEE-754 rule **`np.nan == np.nan` is `False`!** Always detect nulls with `df.isna()` (NOT `== np.nan`), drop with `dropna()`, impute with `fillna()`. By default Pandas aggregations (`mean()`, `sum()`) use **`skipna=True`**!\n\n" +
          "### 3. Pandas `merge`, `concat` & `groupby` (Split-Apply-Combine)\n" +
          "- **`pd.merge(l, r, on='id', how='inner'|'left'|'right'|'outer'|'cross')`**: SQL-style join. **Row Explosion Trap**: if key `'A'` appears `m` times in `l` and `n` times in `r`, the join outputs **`m × n`** rows for `'A'`! Guard with `validate=\"one_to_one\"` or `\"many_to_one\"`.\n" +
          "- **`groupby` Split-Apply-Combine**:\n" +
          "  - **`.agg()`**: collapses each group → **1 row per group** (smaller DataFrame).\n" +
          "  - **`.transform()`**: broadcasts group result back to **original row count/index** (ideal for adding group-mean column!).\n" +
          "  - **`.filter()`**: keeps/drops entire groups matching a boolean predicate.\n\n" +
          "### 4. R `data.frame` vs `tibble` & `dplyr` Verbs\n" +
          "- **Base `data.frame` vs `tibble`**: `tibble` (tidyverse) **never** converts strings to factors (base R <4.0 did!), **never** alters column names with spaces into dots (`make.names`), **never** performs risky partial `$` matching, **never** drops to a vector on 1-column `[` subsetting (always stays a tibble!), and prints compactly with column types (`<chr>`, `<dbl>`).\n" +
          "- **Core `dplyr` Verbs**: `filter()` (rows), `select()` (columns), `mutate()` (new/updated columns), `arrange()` (`desc()` for descending), `group_by()` + `summarise()` (always ungroup or use `.by =`!), `left_join()`, `inner_join()`, `full_join()`, **`semi_join()`** (keep matching left rows without adding right cols!), **`anti_join()`** (keep *unmatched* left rows — reconciliation gold!).\n" +
          "- **Native Pipe `|>` (R 4.1+) vs `magrittr` `%>%`**: Passes LHS as the 1st argument to RHS (`df |> filter(x > 0) |> summarise(m = mean(x))`).\n" +
          "- **R Missingness (`NA` vs `NULL` vs `NaN`)**: **`NA`** = missing value of length 1 (contagious! **`mean(c(1, 2, NA))` returns `NA`** unless you pass **`na.rm = TRUE`**—opposite of Pandas default!); **`NaN`** = undefined math (`0/0`); **`NULL`** = absence of an object (length 0, ignored inside `c(1, NULL, 3)`!).",
        keyDetails: [
          "**`df.loc[1:3]` vs `df.iloc[1:3]`**: `loc` is label-based and **STOP INCLUSIVE**; `iloc` is position-based and **STOP EXCLUSIVE**!",
          "**Boolean Mask Rule**: Pandas requires `&`, `|`, `~` with parentheses (`(cond1) & (cond2)`); R `dplyr::filter()` accepts commas as AND (`filter(df, a > 1, b < 5)`).",
          "**`np.nan == np.nan` is `False`**: Use `df.isna()` in Python and `is.na(x)` in R (`NA == NA` evaluates to **`NA`**, NOT `TRUE`!).",
          "**Opposite NA Aggregation Default**: Pandas `mean()` **skips** `NaN` by default (`skipna=True`); R `mean()` **propagates** `NA` unless `na.rm = TRUE`!",
          "**`agg()` vs `transform()`**: `groupby().agg()` shrinks to 1 row/group; `groupby().transform()` preserves original length for row-level features.",
          "**R `anti_join(A, B)`**: Returns rows in `A` with **NO match** in `B` (ideal for finding unmatched trades/orders without duplicating rows).",
          "**`merge` Row Explosion**: Duplicate join keys produce a local Cartesian product (`m × n` matching rows).",
        ],
        workedExample: {
          title: "Join Row-Count Explosion & `groupby` Split-Apply-Combine",
          scenario:
            "Left table `orders`: keys `['A', 'A', 'B']` (3 rows). Right table `rates`: keys `['A', 'A', 'A', 'C']` (4 rows).\n" +
            "Compute output row counts for `inner`, `left`, `right`, and `outer` merges on key.",
          expectedOutcome:
            "Key `'A'` matches `2 × 3 = 6` rows! `'B'` has 1 left row (unmatched); `'C'` has 1 right row (unmatched).\n" +
            "- **`inner`**: `6` rows\n" +
            "- **`left`**: `6 + 1 = 7` rows\n" +
            "- **`right`**: `6 + 1 = 7` rows\n" +
            "- **`outer`**: `6 + 1 + 1 = 8` rows",
        },
        visual: {
          title: "Split-Apply-Combine (`groupby` / `dplyr::group_by |> summarise`)",
          caption: "Rows are partitioned by key (Sector), aggregated independently, and combined into one summary row per group.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Trades DataFrame (4 rows × 4 cols)",
            beforeHeaders: ["id", "symbol", "sector", "price / vol"],
            beforeRows: [
              ["0", "TCS", "IT", "3900 / 10"],
              ["1", "INFY", "IT", "1500 / 20"],
              ["2", "HDFC", "Bank", "1600 / 15"],
              ["3", "SBIN", "Bank", "800 / 25"],
            ],
            afterTitle: "After Split → Apply (sum vol, mean price) → Combine",
            afterTables: [
              {
                name: "Split: sector == 'IT'",
                headers: ["symbol", "price", "vol"],
                rows: [
                  ["TCS", "3900", "10"],
                  ["INFY", "1500", "20"],
                ],
              },
              {
                name: "Split: sector == 'Bank'",
                headers: ["symbol", "price", "vol"],
                rows: [
                  ["HDFC", "1600", "15"],
                  ["SBIN", "800", "25"],
                ],
              },
              {
                name: "Combined Output (agg / summarise)",
                headers: ["sector", "avg_price", "vol_sum"],
                rows: [
                  ["IT", "2700.0", "30"],
                  ["Bank", "1200.0", "40"],
                ],
              },
            ],
          },
          components: [
            { label: "Split", desc: "Hash-partitions row indices by unique keys in `sector` (`IT`, `Bank`)." },
            { label: "Apply", desc: "Vectorized reduction runs independently on each partition (`mean`, `sum`)." },
            { label: "Combine", desc: "Stacks results into a summary DataFrame (`.agg()` / `summarise()`) or broadcasts back (`.transform()`)." },
          ],
          walkthroughSteps: [
            "Partition rows by `sector`: IT gets rows [0, 1]; Bank gets rows [2, 3].",
            "Compute `mean(price)` and `sum(vol)` per group (IT: 2700, 30; Bank: 1200, 40).",
            "Combine into 1 row per group (`as_index=False` keeps `sector` as a regular column).",
            "To compute `price - group_mean` without collapsing rows, use `.transform('mean')` in Pandas or `group_by() |> mutate()` in dplyr!",
          ],
        },
        extraVisuals: [
          {
            title: "Pandas `df.loc[1:2]` vs `df.iloc[1:2]` (RangeIndex 0..3)",
            caption: "Same slice numbers `1:2` return 2 rows with `loc` (inclusive) vs 1 row with `iloc` (exclusive)!",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["pos 0 (lbl 0)", "pos 1 (lbl 1)", "pos 2 (lbl 2)", "pos 3 (lbl 3)"],
              colHeaders: ["symbol", "df.loc[1:2]", "df.iloc[1:2]"],
              cells: [
                [{ value: "TCS", highlight: "dim" }, { value: "—", highlight: "dim" }, { value: "—", highlight: "dim" }],
                [{ value: "INFY", highlight: "accent" }, { value: "INCLUDED ✓", highlight: "success" }, { value: "INCLUDED ✓", highlight: "success" }],
                [{ value: "HDFC", highlight: "accent" }, { value: "INCLUDED ✓", highlight: "success" }, { value: "EXCLUDED ✗", highlight: "warn" }],
                [{ value: "SBIN", highlight: "dim" }, { value: "—", highlight: "dim" }, { value: "—", highlight: "dim" }],
              ],
              footnote: "Remember: `loc` = Labels (closed [start, stop]); `iloc` = Integer positions (half-open [start, stop)).",
            },
            components: [
              { label: "loc", desc: "Matches index labels; includes BOTH start and stop labels." },
              { label: "iloc", desc: "Matches 0-based integer positions; stops strictly BEFORE stop." },
            ],
            walkthroughSteps: [
              "For `df.loc[1:2]`, match label 1 AND label 2 inclusive → 2 rows (INFY, HDFC).",
              "For `df.iloc[1:2]`, take position 1 and stop before position 2 → 1 row (INFY).",
            ],
          },
        ],
        comparisonTable: {
          title: "Pandas vs R `dplyr` / `tibble` Cheat Sheet",
          headers: ["Operation", "Python (Pandas)", "R (`dplyr` / `tidyr`)"],
          rows: [
            ["Filter Rows", "`df[(df.a > 1) & (df.b == 'x')]`", "`filter(df, a > 1, b == 'x')`"],
            ["Select Columns", "`df[['sym', 'price']]`", "`select(df, sym, price)`"],
            ["Add / Derive Col", "`df.assign(val=df.price * df.vol)`", "`mutate(df, val = price * vol)`"],
            ["Sort Descending", "`df.sort_values('price', ascending=False)`", "`arrange(df, desc(price))`"],
            ["Group Aggregate", "`df.groupby('sec', as_index=False).agg(...)`", "`df \\|> group_by(sec) \\|> summarise(...)`"],
            ["Group Broadcast", "`df.groupby('sec')['p'].transform('mean')`", "`df \\|> group_by(sec) \\|> mutate(m = mean(p))`"],
            ["Left / Anti Join", "`pd.merge(l, r, on='k', how='left')`", "`left_join(l, r, by='k')` / `anti_join(...)`"],
            ["Mean Missing Default", "Skips `NaN` (`skipna=True`)", "Returns `NA` (must pass `na.rm = TRUE`!)"],
          ],
        },
        examples: [
          {
            title: "Python (Pandas): `loc` vs `iloc`, Boolean Mask, `groupby` `agg`/`transform`, `merge` & Missing Data",
            description: "Complete Pandas workflow demonstrating inclusive `loc` vs exclusive `iloc`, safe `.loc` assignment, Split-Apply-Combine, and `np.nan` checks.",
            language: "python",
            code:
              "import numpy as np\n" +
              "import pandas as pd\n\n" +
              "df = pd.DataFrame({\n" +
              "    \"symbol\": [\"TCS\", \"INFY\", \"HDFC\", \"SBIN\"],\n" +
              "    \"sector\": [\"IT\", \"IT\", \"Bank\", \"Bank\"],\n" +
              "    \"price\":  [3900.0, 1500.0, 1600.0, 800.0],\n" +
              "    \"vol\":    [10, 20, 15, 25],\n" +
              "})\n\n" +
              "# 1. loc (inclusive label!) vs iloc (exclusive position!)\n" +
              "print(\"loc[1:2] rows:\", len(df.loc[1:2]), \"| iloc[1:2] rows:\", len(df.iloc[1:2]))\n\n" +
              "# 2. Boolean mask (MUST use & and parentheses)\n" +
              "it_high = df[(df[\"sector\"] == \"IT\") & (df[\"price\"] > 2000)]\n" +
              "print(\"IT > 2000:\", list(it_high[\"symbol\"]))\n\n" +
              "# 3. groupby agg (collapses) vs transform (keeps 4 rows)\n" +
              "summary = df.groupby(\"sector\", as_index=False).agg(\n" +
              "    avg_price=(\"price\", \"mean\"), vol_sum=(\"vol\", \"sum\")\n" +
              ")\n" +
              "print(summary.to_string(index=False))\n" +
              "df[\"sec_avg\"] = df.groupby(\"sector\")[\"price\"].transform(\"mean\")\n" +
              "print(\"transform len:\", len(df[\"sec_avg\"]), \"vals:\", list(df[\"sec_avg\"]))\n\n" +
              "# 4. NaN trap & default skipna=True\n" +
              "s = pd.Series([10.0, np.nan, 30.0])\n" +
              "print(\"nan==nan:\", np.nan == np.nan, \"| isna sum:\", int(s.isna().sum()), \"| mean:\", s.mean())\n",
            output:
              "loc[1:2] rows: 2 | iloc[1:2] rows: 1\n" +
              "IT > 2000: ['TCS']\n" +
              "sector  avg_price  vol_sum\n" +
              "  Bank     1200.0       40\n" +
              "    IT     2700.0       30\n" +
              "transform len: 4 vals: [2700.0, 2700.0, 1200.0, 1200.0]\n" +
              "nan==nan: False | isna sum: 1 | mean: 20.0",
          },
          {
            title: "R (`tibble` & `dplyr`): Native Pipe `|>`, Core Verbs, `anti_join` & `na.rm = TRUE`",
            description: "Shows tibble creation, dplyr `filter`/`mutate`/`group_by`/`summarise`, reconciliation via `anti_join`, and R's contagious `NA` trap.",
            language: "r",
            code:
              "library(dplyr)\n\n" +
              "trades <- tibble(\n" +
              "  symbol = c(\"TCS\", \"INFY\", \"HDFC\", \"SBIN\"),\n" +
              "  sector = c(\"IT\", \"IT\", \"Bank\", \"Bank\"),\n" +
              "  price  = c(3900, 1500, 1600, 800),\n" +
              "  vol    = c(10, 20, 15, 25)\n" +
              ")\n\n" +
              "# 1. dplyr Split-Apply-Combine with native pipe |>\n" +
              "summary_tbl <- trades |>\n" +
              "  mutate(turnover = price * vol) |>\n" +
              "  group_by(sector) |>\n" +
              "  summarise(avg_price = mean(price), vol_sum = sum(vol), .groups = \"drop\") |>\n" +
              "  arrange(desc(avg_price))\n" +
              "print(summary_tbl)\n\n" +
              "# 2. anti_join finds unmatched symbols (no column bloat!)\n" +
              "verified <- tibble(symbol = c(\"TCS\", \"HDFC\"))\n" +
              "unmatched <- trades |> anti_join(verified, by = \"symbol\") |> pull(symbol)\n" +
              "cat(\"unmatched:\", paste(unmatched, collapse = \", \"), \"\\n\")\n\n" +
              "# 3. Contagious NA vs NULL vs na.rm = TRUE\n" +
              "x <- c(10, NA, 30)\n" +
              "cat(\"mean(x):\", mean(x), \"| mean(x, na.rm=TRUE):\", mean(x, na.rm = TRUE), \"\\n\")\n" +
              "cat(\"NA==NA:\", NA == NA, \"| len c(1,NULL,3):\", length(c(1, NULL, 3)), \"\\n\")\n",
            output:
              "# A tibble: 2 x 3\n" +
              "  sector avg_price vol_sum\n" +
              "  <chr>      <dbl>   <dbl>\n" +
              "1 IT          2700      30\n" +
              "2 Bank        1200      40\n" +
              "unmatched: INFY, SBIN \n" +
              "mean(x): NA | mean(x, na.rm=TRUE): 20 \n" +
              "NA==NA: NA | len c(1,NULL,3): 2",
          },
        ],
        prosCons: {
          advantages: [
            "Columnar vectorized execution is orders of magnitude faster than Python `for`/`iterrows()` loops.",
            "`dplyr` verbs + native pipe `|>` read top-to-bottom like an executable specification.",
            "Built-in SQL-style joins, missing-data handling, and Split-Apply-Combine aggregations.",
          ],
          disadvantages: [
            "In-memory Pandas/R DataFrames struggle when data exceeds RAM (Pandas typically needs 3–5× dataset size headroom — switch to Polars, DuckDB, or Spark!).",
            "Pandas `loc`/`iloc` duality and `SettingWithCopyWarning` confuse newcomers.",
            "Silent many-to-many join explosions quickly exhaust memory on dirty keys.",
          ],
          useCases: [
            "Financial statement aggregation, trade surveillance reconciliation (`anti_join`), and panel feature engineering.",
            "Cleaning missing values, outlier filtering, and joining reference master tables before modeling.",
          ],
        },
        examPoints: [
          "**`df.loc[0:2]` returns 3 rows (inclusive)**; **`df.iloc[0:2]` returns 2 rows (exclusive)** on a default `RangeIndex`!",
          "**Pandas boolean mask**: `and`/`or` fail with `ValueError`; always use **`&`, `|`, `~` with parentheses**.",
          "**Missing values**: `np.nan == np.nan` is **`False`**; R `NA == NA` is **`NA`**. Always use `isna()` / `is.na()`.",
          "**NA aggregation default**: Pandas `mean()` skips `NaN` (`skipna=True`); R `mean()` returns **`NA`** unless `na.rm = TRUE`!",
          "**Merge cardinality**: `m` left matches × `n` right matches = **`m × n`** output rows! Always deduplicate keys or pass `validate=\"m:1\"`.",
          "**R `NULL` vs `NA`**: `length(NULL) == 0` (vanishes inside `c(1, NULL, 3)`); `length(NA) == 1` (occupies a slot as missing value).",
        ],
        quickRevision: [
          {
            id: "pyr-dataframes-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Pandas loc vs iloc",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `df` with default `RangeIndex(0, 5)` (5 rows), how many rows are returned by `df.loc[1:3]` and `df.iloc[1:3]` respectively?",
            options: [
              "`2` and `2`",
              "`3` and `2`",
              "`2` and `3`",
              "`3` and `3`",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `loc` includes the stop label `3` (labels 1, 2, 3 → 3 rows).",
              "Correct: `loc[1:3]` is label-based and **inclusive** (labels 1, 2, 3 → 3 rows), whereas `iloc[1:3]` is position-based and **exclusive** (positions 1, 2 → 2 rows).",
              "Wrong: the inclusive/exclusive rules are reversed.",
              "Wrong: `iloc` always follows Python's half-open slicing, excluding stop index `3`.",
            ],
            answer: "`3` and `2`",
            explanation:
              "Memorize: **`loc` = Label (stop INCLUDED)**; **`iloc` = Integer position (stop EXCLUDED)**.",
          },
          {
            id: "pyr-dataframes-q2",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Pandas Boolean Filter & R na.rm",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which bug causes `df[df['price'] > 100 and df['vol'] > 10]` to crash in Pandas?",
            options: [
              "Column names cannot be compared with `>`.",
              "Pandas only allows filtering one column at a time.",
              "Python's `and` expects a single scalar boolean, raising `ValueError: The truth value of a Series is ambiguous`; replace with `(df['price'] > 100) & (df['vol'] > 10)`.",
              "`df.loc` cannot accept boolean Series.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: vectorized `>` comparison works directly on numeric Series.",
              "Wrong: Pandas supports arbitrarily many combined conditions using `&` / `|`.",
              "Correct: element-wise boolean combination in Pandas requires bitwise `&`, `|`, `~` with parentheses (because `&` has higher operator precedence than `>`!).",
              "Wrong: `df.loc[mask, cols]` is the preferred idiom for boolean selection and safe assignment.",
            ],
            answer: "Python's `and` expects a single scalar boolean, raising `ValueError: The truth value of a Series is ambiguous`; replace with `(df['price'] > 100) & (df['vol'] > 10)`.",
            explanation:
              "Both fixes matter together: replace `and` → `&` AND wrap each comparison in parentheses so `100 & df['vol']` is not evaluated first.",
          },
          {
            id: "pyr-dataframes-q3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Merge Many-to-Many Row Explosion",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "DataFrame `L` has keys `['K1', 'K1', 'K2']` (3 rows) and DataFrame `R` has keys `['K1', 'K1', 'K1', 'K3']` (4 rows). How many rows do `pd.merge(L, R, on='k', how='inner')` and `how='left'` return?",
            options: [
              "`2` and `3`",
              "`6` and `8`",
              "`5` and `6`",
              "`6` and `7`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: SQL/Pandas merges pair every matching left row with every matching right row (Cartesian product per key), not 1-to-1.",
              "Wrong: `8` is the **`outer`** join count (`6 + K2 + K3`).",
              "Wrong: matching counts multiply (`2 × 3 = 6`), not add (`2 + 3 = 5`).",
              "Correct: `'K1'` produces `2 × 3 = 6` matched rows. `inner` keeps only those `6`; `left` adds the `1` unmatched `'K2'` row → `7` rows.",
            ],
            answer: "`6` and `7`",
            explanation:
              "Duplicate join keys trigger local Cartesian products. Use `validate='many_to_one'` in Pandas or inspect key uniqueness before merging financial tables.",
          },
          {
            id: "pyr-dataframes-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "agg vs transform & anti_join",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately contrasts Pandas `groupby` methods and R `dplyr` joins?",
            options: [
              "`.agg()` reduces each group to 1 summary row, while `.transform()` returns a Series aligned to the **original row count**; `anti_join(A, B)` returns rows in `A` with **no match** in `B`.",
              "`.transform()` collapses groups to 1 row per group; `anti_join(A, B)` keeps matching rows from both tables.",
              "`.agg()` keeps original row count; `semi_join(A, B)` adds all columns from `B`.",
              "`tibble` automatically converts strings to factors by default.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `.transform()` broadcasts group metrics back onto every original row (e.g., z-score within sector), and `anti_join()` is a filtering join returning unmatched rows from `A`.",
              "Wrong: both definitions are reversed.",
              "Wrong: `.agg()` collapses rows, and `semi_join()` keeps only columns from `A` (never adds columns from `B`).",
              "Wrong: `tibble` explicitly never converts strings to factors (and base R 4.0+ also defaults `stringsAsFactors = FALSE`).",
            ],
            answer: "`.agg()` reduces each group to 1 summary row, while `.transform()` returns a Series aligned to the **original row count**; `anti_join(A, B)` returns rows in `A` with **no match** in `B`.",
            explanation:
              "Filtering joins (`semi_join`, `anti_join`) never duplicate rows of `A` and never append columns of `B`—perfect for reconciliation audits.",
          },
          {
            id: "pyr-dataframes-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Missing Values: NaN, NA, NULL",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Evaluate: (1) Python `np.nan == np.nan`, (2) R `mean(c(10, NA, 20))`, and (3) R `length(c(1, NULL, 3))`.",
            options: [
              "`True`, `15`, `3`",
              "`False`, `NA`, `2`",
              "`False`, `15`, `2`",
              "`NaN`, `NA`, `3`",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: IEEE-754 defines `NaN != NaN` (`False`), R propagates `NA` unless `na.rm = TRUE`, and `NULL` disappears inside `c()`.",
              "Correct: `np.nan == np.nan` is `False`; `mean(c(10, NA, 20))` returns `NA` (missing propagates); `c(1, NULL, 3)` drops `NULL` completely → length `2`.",
              "Wrong: R `mean()` does NOT skip `NA` by default (unlike Pandas `Series.mean()`!).",
              "Wrong: Python `==` returns a `bool` (`False`), not `NaN`; and `NULL` occupies length 0.",
            ],
            answer: "`False`, `NA`, `2`",
            explanation:
              "Never compare missing values with `==`. Use `pd.isna()` / `np.isnan()` in Python and `is.na()` in R; remember `na.rm = TRUE` in R summary functions!",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 8. pyr-reshaping
      // ----------------------------------------------------------------------
      {
        id: "pyr-reshaping",
        title: "Data Reshaping (Wide ↔ Long, melt/pivot/pivot_table/stack/unstack & R tidyr::pivot_longer/pivot_wider)",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Data Reshaping & Tidy Data",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Reshaping", "melt", "pivot_table", "tidyr"],
        definition:
          "**Data reshaping** converts tabular layouts between **wide format** (one column per time period or category—compact for human reading) and **long / tidy format** (one observation per row, one variable per column—required by `ggplot2`, Seaborn, and SQL). Python provides **`melt()`, `pivot()`, `pivot_table()`, `stack()`, `unstack()`, `crosstab()`, `explode()`**; R's **`tidyr`** provides **`pivot_longer()`** and **`pivot_wider()`**.",
        whyItExists:
          "Spreadsheets published by exchanges and ministries arrive in **wide** cross-tab form (`Q1, Q2, Q3` as separate columns). Plotting libraries, panel regressions, and `groupby` pipelines expect a single `Quarter` variable column and one `Revenue` value column (**long/tidy** format). Conversely, executive dashboards and correlation matrices demand **wide** layouts.",
        howItWorks:
          "### 1. Hadley Wickham's 3 Tidy Data Rules\n" +
          "1. Every **variable** forms its own **column**.\n" +
          "2. Every **observation** forms its own **row**.\n" +
          "3. Every **value** sits in its own **cell**.\n\n" +
          "### 2. Wide → Long (`melt` / `stack` / `pivot_longer`)\n" +
          "- **Pandas `pd.melt(df, id_vars=[...], value_vars=[...], var_name='Quarter', value_name='Revenue')`**:\n" +
          "  - **Exact Dimension Formula**: Given **`R`** rows, **`K`** identifier columns (`id_vars`), and **`M`** measure columns (`value_vars`), `melt()` yields **`R × M` rows** and **`K + 2` columns** (`K` IDs + `var_name` + `value_name`)!\n" +
          "- **Pandas `df.stack()`**: Pivots the innermost **column index level** down into the **row MultiIndex** (wide → long `Series` / `DataFrame`). Drops `NaN` by default (in Pandas 2.x check `future_stack=True`).\n" +
          "- **R `tidyr::pivot_longer(cols = Q1:Q3, names_to = \"Quarter\", values_to = \"Revenue\")`**: Modern replacement for deprecated **`gather()`**!\n\n" +
          "### 3. Long → Wide (`pivot` / `pivot_table` / `unstack` / `pivot_wider`)\n" +
          "- **Pandas `df.pivot(index, columns, values)`**: Pure reshaping with **NO aggregation**. **CRITICAL TRAP**: If duplicate `(index, columns)` pairs exist, **`df.pivot()` crashes with `ValueError: Index contains duplicate entries, cannot reshape`!**\n" +
          "- **Pandas `df.pivot_table(values, index, columns, aggfunc='mean', fill_value=0, margins=True)`**: Safe **aggregating** pivot—handles duplicate pairs using `aggfunc` (`mean` default, or `sum`/`count`/`list`), fills gaps with `fill_value`, and appends grand totals via `margins=True`!\n" +
          "- **Pandas `df.unstack()`**: Moves the innermost **row MultiIndex level** up into **columns** (long → wide, inverse of `stack()`).\n" +
          "- **Pandas `pd.crosstab(row_series, col_series, normalize='index')`**: Shortcut frequency/contingency table (defaults to counts!).\n" +
          "- **Pandas `df.explode(col)`** & **R `tidyr::unnest()`**: Expand list-valued cells into one row per element.\n" +
          "- **R `tidyr::pivot_wider(names_from = Quarter, values_from = Revenue, values_fn = sum, values_fill = 0)`**: Modern replacement for deprecated **`spread()`**! Without `values_fn`, duplicate keys produce **list-columns** with a warning!",
        keyDetails: [
          "**`pivot()` vs `pivot_table()`**: `pivot()` fails with `ValueError` on duplicate `(index, columns)` pairs; `pivot_table()` aggregates them (default **`aggfunc='mean'`**!).",
          "**`melt()` Output Shape Formula**: `R` rows × (`K` ID cols + `M` value cols) → **`(R × M)` rows × `(K + 2)` columns**.",
          "**`stack()` vs `unstack()`**: `stack()` moves **columns → row MultiIndex** (taller/narrower); `unstack()` moves **row MultiIndex → columns** (shorter/wider).",
          "**`tidyr` Modern vs Deprecated Verbs**: **`pivot_longer()`** replaced `gather()`; **`pivot_wider()`** replaced `spread()`.",
          "**Duplicate Keys in R `pivot_wider()`**: Without `values_fn = sum` (or `mean`), R warns and silently creates **list-columns** instead of numeric columns!",
          "**`pd.crosstab()` Default**: Computes **frequency counts** directly from raw Series without needing a dummy values column; supports `normalize='all'|'index'|'columns'`.",
        ],
        workedExample: {
          title: "Reshaping Quarterly Earnings Wide ↔ Long & Shape Arithmetic",
          scenario:
            "Table `earnings_wide` has `R = 2` rows (`TCS`, `INFY`), `K = 1` ID column (`Symbol`), and `M = 3` quarter columns (`Q1`, `Q2`, `Q3`).\n" +
            "Apply `pd.melt(id_vars='Symbol', var_name='Quarter', value_name='Revenue')`. What is the exact output shape? Then suppose `TCS, Q1` appears twice (`100` and `50`)—what happens in `df.pivot()` vs `df.pivot_table(aggfunc='sum')`?",
          expectedOutcome:
            "1) `melt()` outputs **`2 × 3 = 6` rows** and **`1 + 2 = 3` columns** (`Symbol, Quarter, Revenue`).\n" +
            "2) With duplicate `(TCS, Q1)` entries: **`df.pivot()` raises `ValueError: Index contains duplicate entries, cannot reshape`**. **`df.pivot_table(index='Symbol', columns='Quarter', values='Revenue', aggfunc='sum')`** succeeds cleanly and stores **`150`** in cell `(TCS, Q1)`!",
        },
        visual: {
          title: "Wide ↔ Long Transformation (`melt` / `pivot_longer` ↔ `pivot` / `pivot_wider`)",
          caption: "Reshaping converts 3 quarter column headers into values inside a single tidy `Quarter` column (2×4 → 6×3).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Wide Format: QuarterWide (2 rows × 4 cols)",
            beforeHeaders: ["Symbol", "Q1", "Q2", "Q3"],
            beforeRows: [
              ["TCS", "100", "120", "140"],
              ["INFY", "80", "90", "110"],
            ],
            afterTitle: "Long / Tidy Format: QuarterLong (6 rows × 3 cols) — via melt() / pivot_longer()",
            afterTables: [
              {
                name: "QuarterLong (Tidy — ready for ggplot2 / Seaborn)",
                headers: ["Symbol", "Quarter", "Revenue"],
                rows: [
                  ["TCS", "Q1", "100"],
                  ["TCS", "Q2", "120"],
                  ["TCS", "Q3", "140"],
                  ["INFY", "Q1", "80"],
                  ["INFY", "Q2", "90"],
                  ["INFY", "Q3", "110"],
                ],
              },
            ],
          },
          components: [
            { label: "id_vars (Symbol)", desc: "Identifier column kept fixed and repeated M = 3 times per entity." },
            { label: "var_name / names_to", desc: "Captures former column headers ('Q1', 'Q2', 'Q3') as data values." },
            { label: "value_name / values_to", desc: "Stacks all measured cell numbers into one numeric column (`Revenue`)." },
          ],
          walkthroughSteps: [
            "Keep `Symbol` fixed (`id_vars='Symbol'`).",
            "Unpivot `Q1, Q2, Q3` headers into rows under `Quarter` (`R × M = 2 × 3 = 6` rows).",
            "Place each corresponding cell value beside its `(Symbol, Quarter)` pair under `Revenue`.",
            "Invert back to wide with `pivot()` (unique pairs only) or `pivot_table()` / `pivot_wider(values_fn=sum)` (handles duplicates).",
          ],
        },
        comparisonTable: {
          title: "Pandas Reshaping vs R `tidyr` Equivalents",
          headers: ["Transform", "Python (Pandas)", "R (`tidyr`)", "Important Trap"],
          rows: [
            ["Wide → Long", "`pd.melt()`", "`pivot_longer()` (old: `gather()`)", "Shape: `(R×M) × (K+2)`"],
            ["Long → Wide (unique)", "`df.pivot()`", "`pivot_wider()` (old: `spread()`)", "`pivot()` crashes on duplicates!"],
            ["Long → Wide (dupes)", "`df.pivot_table(aggfunc=...)`", "`pivot_wider(values_fn=...)`", "Pandas defaults to `mean`; R creates list-cols!"],
            ["Cols → Row Index", "`df.stack()`", "`pivot_longer()`", "Produces MultiIndex Series/DF"],
            ["Row Index → Cols", "`df.unstack()`", "`pivot_wider()`", "Unmatched pairs fill `NaN`"],
            ["Contingency Counts", "`pd.crosstab(r, c)`", "`table(r, c)` / `count()`", "Computes frequencies directly"],
            ["List Cell → Rows", "`df.explode('col')`", "`unnest(col)`", "Multiplies row count by list len"],
          ],
        },
        examples: [
          {
            title: "Python (Pandas): `melt`, `pivot` vs `pivot_table` Duplicate Trap, `stack`/`unstack` & `crosstab`",
            description: "Shows exact wide ↔ long dimensions, handling duplicate `(Symbol, Quarter)` keys with `pivot_table`, `stack`/`unstack`, and normalized `crosstab`.",
            language: "python",
            code:
              "import pandas as pd\n\n" +
              "wide = pd.DataFrame({\n" +
              "    \"Symbol\": [\"TCS\", \"INFY\"],\n" +
              "    \"Q1\": [100, 80], \"Q2\": [120, 90], \"Q3\": [140, 110],\n" +
              "})\n" +
              "long_df = wide.melt(id_vars=\"Symbol\", var_name=\"Quarter\", value_name=\"Revenue\")\n" +
              "print(\"wide shape:\", wide.shape, \"-> long shape:\", long_df.shape)\n\n" +
              "# Duplicate (Symbol, Quarter) breaks .pivot(), handled by .pivot_table()!\n" +
              "dupes = pd.concat([long_df, pd.DataFrame([{\"Symbol\":\"TCS\",\"Quarter\":\"Q1\",\"Revenue\":50}])], ignore_index=True)\n" +
              "pt = dupes.pivot_table(index=\"Symbol\", columns=\"Quarter\", values=\"Revenue\", aggfunc=\"sum\", fill_value=0)\n" +
              "print(\"pivot_table TCS Q1:\", int(pt.loc[\"TCS\", \"Q1\"]))\n\n" +
              "# stack() <-> unstack()\n" +
              "stacked = pt.stack()\n" +
              "print(\"stacked len:\", len(stacked), \"| unstacked shape:\", stacked.unstack().shape)\n\n" +
              "# explode() list-valued column\n" +
              "tags = pd.DataFrame({\"sym\": [\"TCS\"], \"idx\": [[\"NIFTY50\", \"NIFTYIT\"]]})\n" +
              "print(\"exploded rows:\", len(tags.explode(\"idx\")))\n",
            output:
              "wide shape: (2, 4) -> long shape: (6, 3)\n" +
              "pivot_table TCS Q1: 150\n" +
              "stacked len: 6 | unstacked shape: (2, 3)\n" +
              "exploded rows: 2",
          },
          {
            title: "R (`tidyr`): `pivot_longer`, `pivot_wider` (`values_fn`), `separate` & `unite`",
            description: "Demonstrates modern `tidyr` reshaping (replacing `gather`/`spread`), safe duplicate handling via `values_fn = sum`, and splitting/joining delimited columns.",
            language: "r",
            code:
              "library(tidyr)\nlibrary(dplyr)\n\n" +
              "wide <- tibble(Symbol = c(\"TCS\", \"INFY\"), Q1 = c(100, 80), Q2 = c(120, 90), Q3 = c(140, 110))\n" +
              "long_tbl <- wide |>\n" +
              "  pivot_longer(cols = Q1:Q3, names_to = \"Quarter\", values_to = \"Revenue\")\n" +
              "cat(\"long dim:\", paste(dim(long_tbl), collapse = \"x\"), \"\\n\")\n\n" +
              "# Add duplicate (TCS, Q1) and aggregate safely using values_fn = sum\n" +
              "dupes <- bind_rows(long_tbl, tibble(Symbol = \"TCS\", Quarter = \"Q1\", Revenue = 50))\n" +
              "back_wide <- dupes |>\n" +
              "  pivot_wider(names_from = Quarter, values_from = Revenue,\n" +
              "              values_fn = sum, values_fill = 0)\n" +
              "print(back_wide)\n\n" +
              "# separate() & unite()\n" +
              "codes <- tibble(tag = c(\"NSE_TCS\", \"BSE_INFY\"))\n" +
              "print(codes |> separate(tag, into = c(\"exch\", \"sym\"), sep = \"_\"))\n",
            output:
              "long dim: 6x3 \n" +
              "# A tibble: 2 x 4\n" +
              "  Symbol    Q1    Q2    Q3\n" +
              "  <chr>  <dbl> <dbl> <dbl>\n" +
              "1 TCS      150   120   140\n" +
              "2 INFY      80    90   110\n" +
              "# A tibble: 2 x 2\n" +
              "  exch  sym  \n" +
              "  <chr> <chr>\n" +
              "1 NSE   TCS  \n" +
              "2 BSE   INFY",
          },
        ],
        prosCons: {
          advantages: [
            "Tidy/long format works seamlessly with `ggplot2` aesthetics/facets, Seaborn `hue`, SQL `GROUP BY`, and regression formulas.",
            "Wide format gives instant side-by-side readability, Excel matrix export, and covariance/correlation inputs.",
            "`pivot_table()` and `pivot_wider(values_fn=...)` cleanly aggregate duplicates and fill sparse gaps.",
          ],
          disadvantages: [
            "`df.pivot()` crashes on unexpected duplicate keys; R `pivot_wider()` silently produces awkward list-columns without `values_fn`.",
            "Reshaping sparse wide matrices to long materializes explicit rows for every zero/`NaN`, potentially blowing up RAM.",
          ],
          useCases: [
            "Unpivoting monthly/quarterly government & financial spreadsheets for time-series plots.",
            "Building user-item rating matrices for collaborative filtering or contingency tables for Chi-square tests.",
          ],
        },
        examPoints: [
          "**`pivot()` raises `ValueError` on duplicate `(index, columns)` pairs**; **`pivot_table()` aggregates them** (default `aggfunc='mean'`).",
          "**`melt()` dimension formula**: `R` rows, `K` `id_vars`, `M` `value_vars` → **`(R × M)` rows × `(K + 2)` cols**.",
          "**`stack()` = columns → rows** (wide→long); **`unstack()` = rows → columns** (long→wide).",
          "**R `tidyr`**: **`pivot_longer()`** replaced deprecated **`gather()`**; **`pivot_wider()`** replaced deprecated **`spread()`**.",
          "**R `pivot_wider()` without `values_fn`** on duplicate keys emits a warning and creates **list-columns**!",
        ],
        quickRevision: [
          {
            id: "pyr-reshaping-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "pivot vs pivot_table",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Calling `sales.pivot(index='branch', columns='month', values='rev')` raises `ValueError: Index contains duplicate entries, cannot reshape`. Why, and how do you fix it?",
            options: [
              "`month` contains strings instead of integers; convert `month` to `int`.",
              "`pivot()` only supports 2 unique branches.",
              "At least one `(branch, month)` pair appears in multiple rows; switch to `sales.pivot_table(index='branch', columns='month', values='rev', aggfunc='sum')`.",
              "Call `sales.melt()` first with no arguments.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: string column headers work seamlessly in `pivot()`.",
              "Wrong: `pivot()` has no 2-category limit.",
              "Correct: `pivot()` performs a strict 1-to-1 structural reshape without aggregation, so duplicate `(branch, month)` pairs throw `ValueError`. `pivot_table()` resolves duplicates via `aggfunc`.",
              "Wrong: `melt()` goes wide → long (opposite direction) and won't deduplicate pairs.",
            ],
            answer: "At least one `(branch, month)` pair appears in multiple rows; switch to `sales.pivot_table(index='branch', columns='month', values='rev', aggfunc='sum')`.",
            explanation:
              "Use `pivot()` only when `(index, columns)` uniquely identifies each row; otherwise use `pivot_table()` (remember its default `aggfunc` is `'mean'`, NOT `'sum'`!).",
          },
          {
            id: "pyr-reshaping-q2",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "melt() Output Shape",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A DataFrame has `5` rows and `6` columns (`state`, `year`, `Q1`, `Q2`, `Q3`, `Q4`). After calling `df.melt(id_vars=['state', 'year'], var_name='quarter', value_name='sales')`, what is the resulting shape?",
            options: [
              "`(5, 4)`",
              "`(20, 3)`",
              "`(30, 4)`",
              "`(20, 4)`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: melting stacks 4 columns vertically, multiplying row count by 4.",
              "Wrong: there are 2 ID columns (`state`, `year`) plus 2 new columns (`quarter`, `sales`) = 4 columns, not 3.",
              "Wrong: the 2 ID columns are NOT melted, so `M = 4` (not `6`).",
              "Correct: `R = 5`, `K = 2` ID cols, `M = 6 - 2 = 4` value cols → rows = `R × M = 5 × 4 = 20`, cols = `K + 2 = 2 + 2 = 4` (`state`, `year`, `quarter`, `sales`).",
            ],
            answer: "`(20, 4)`",
            explanation:
              "Always apply `(R × M) rows × (K + 2) columns` for `pd.melt()` and `tidyr::pivot_longer()`.",
          },
          {
            id: "pyr-reshaping-q3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "tidyr Legacy vs Modern Verbs",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which mapping between legacy and modern R `tidyr` reshaping verbs (and their Pandas equivalents) is **exact**?",
            options: [
              "`pivot_longer()` = old `gather()` = Pandas `melt()`; `pivot_wider()` = old `spread()` = Pandas `pivot()`/`pivot_table()`",
              "`pivot_longer()` = old `spread()` = Pandas `pivot()`",
              "`pivot_wider()` = old `gather()` = Pandas `stack()`",
              "`melt()` = R `unite()` = `separate()`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `gather()`/`melt()`/`pivot_longer()` all transform **wide → long**; `spread()`/`pivot()`/`pivot_wider()` all transform **long → wide**.",
              "Wrong: `spread()` makes data *wider*, not longer.",
              "Wrong: `gather()` goes wide → long and `stack()` goes wide → long.",
              "Wrong: `unite()`/`separate()` concatenate or split string columns, not wide ↔ long reshaping.",
            ],
            answer: "`pivot_longer()` = old `gather()` = Pandas `melt()`; `pivot_wider()` = old `spread()` = Pandas `pivot()`/`pivot_table()`",
            explanation:
              "`tidyr` superseded `gather()`/`spread()` with `pivot_longer()`/`pivot_wider()` for clearer, more consistent naming.",
          },
          {
            id: "pyr-reshaping-q4",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "stack() vs unstack()",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A DataFrame `df` has shape `(3, 4)` with a simple single-level row index and 4 columns. Calling `s = df.stack()` (assuming no `NaN` values) and then `u = s.unstack()` produces what?",
            options: [
              "`s` has shape `(4, 3)` (transpose); `u` has shape `(12, 1)`.",
              "`s` is a length-`12` MultiIndex Series; `u` restores shape `(3, 4)`.",
              "`s` has length `7`; `u` raises `ValueError`.",
              "`s` drops duplicate columns leaving shape `(3, 2)`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `df.T` transposes to `(4, 3)`, whereas `stack()` stacks columns vertically.",
              "Correct: `stack()` pivots all 4 columns under each of the 3 row labels → `3 × 4 = 12` entries in a 2-level MultiIndex Series; `unstack()` reverses the inner index level back to `(3, 4)`.",
              "Wrong: entries multiply (`3 × 4 = 12`), not add (`3 + 4 = 7`).",
              "Wrong: `stack()` never deletes columns just for matching values.",
            ],
            answer: "`s` is a length-`12` MultiIndex Series; `u` restores shape `(3, 4)`.",
            explanation:
              "`stack()` and `unstack()` are exact inverses (modulo `NaN` dropping/sorting order).",
          },
          {
            id: "pyr-reshaping-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Tidy Data Principles",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which dataset violates Hadley Wickham's **Tidy Data** rules and must be reshaped before mapping `aes(x = year, y = gdp, color = country)` in `ggplot2`?",
            options: [
              "Columns: `country | year | gdp`",
              "Columns: `trade_id | symbol | price | volume`",
              "Columns: `country | gdp_2023 | gdp_2024 | gdp_2025` (values `2023, 2024, 2025` hidden in column names!)",
              "Columns: `date | ticker | close_price`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: this is already textbook tidy/long format (one variable per column).",
              "Wrong: each column is a distinct variable and each row is one trade observation.",
              "Correct: `year` is a **variable**, yet its values (`2023, 2024, 2025`) are spread across column headers—violating Rule 1 (each variable must form a column). Fix with `pivot_longer()` / `melt()`!",
              "Wrong: every variable (`date`, `ticker`, `close_price`) has its own column.",
            ],
            answer: "Columns: `country | gdp_2023 | gdp_2024 | gdp_2025` (values `2023, 2024, 2025` hidden in column names!)",
            explanation:
              "Whenever column headers contain *data values* (years, quarters, age bands, product names), the table is untidy/wide and needs `melt()` / `pivot_longer()`.",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 9. pyr-io
      // ----------------------------------------------------------------------
      {
        id: "pyr-io",
        title: "Importing and Exporting Data (CSV, Excel, JSON, SQL, Parquet in Pandas & R readr/readxl/jsonlite/DBI + Encoding/Memory Traps)",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Data Ingestion & Serialization",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "CSV/Excel/JSON", "SQL/Parquet", "Encoding", "Chunking"],
        definition:
          "Analytics I/O moves data between **row-based text formats** (CSV, JSON/NDJSON), **office workbooks** (Excel `.xlsx`), **relational databases** (SQL via SQLAlchemy/DBAPI or R `DBI`), and **columnar binary formats** (Apache **Parquet**). Selecting the right format, encoding, explicit dtypes, and chunking strategy prevents silent corruption, SQL injection, and `OutOfMemory` crashes.",
        whyItExists:
          "A naive `pd.read_csv('file.csv')` silently strips leading zeros from Indian PIN codes (`011001 → 11001`) and account numbers, fails with `UnicodeDecodeError` on Excel-exported UTF-8 BOM files, bloats disk 5–10× compared to Parquet, and exhausts RAM when a 5 GB CSV expands to ~20 GB in memory.",
        howItWorks:
          "### 1. Format Trade-Offs (Exam Favorite!)\n" +
          "- **CSV**: Human-readable, universal, **row-based text**. **No schema** (loses types, leading zeros, timezones!), uncompressed, slow to parse.\n" +
          "- **Excel (`.xlsx`)**: Multi-sheet XML zip. **Hard limit: `1,048,576` rows × `16,384` cols**! Slow on >100k rows; auto-converts gene names/dates/IDs dangerously.\n" +
          "- **JSON / NDJSON (`lines=True`)**: Semi-structured, nested objects/arrays. Standard JSON fails to stream; **NDJSON** (one JSON object per line) streams smoothly!\n" +
          "- **SQL (`sqlite3`/SQLAlchemy/R `DBI`)**: ACID storage, indexed filtering **before** data enters RAM (`WHERE`). **ALWAYS use parameterized queries (`?` / `$1` / `params=list(...)`)** to block **SQL injection**!\n" +
          "- **Apache Parquet**: **Columnar binary** format! Preserves exact schema/dtypes, applies dictionary + Snappy/Zstd compression (typically **5–10× smaller** than CSV), supports **column projection** (read only needed columns) and **predicate pushdown** (skip row groups via min/max stats)!\n\n" +
          "### 2. Pandas I/O Parameters & Classic Traps\n" +
          "- **`pd.read_csv()` essentials**: `sep`, `encoding` (`\"utf-8\"`, **`\"utf-8-sig\"`** strips Excel's invisible BOM `\\ufeff`!, **`\"latin1\"`** / `\"cp1252\"` fallback for Windows legacy files), **`dtype={\"pin\": str, \"acct\": str}`** (preserves leading zeros!), `parse_dates=[...]`, `na_values=[\"NA\", \"-\", \"\"]`, **`usecols=[...]`** (cuts RAM!), **`chunksize=100_000`** (returns an **iterator** of DataFrames—NOT a DataFrame!).\n" +
          "- **`Unnamed: 0` Trap**: `df.to_csv(\"out.csv\")` writes the DataFrame index as column 0 by default! Re-reading produces a bogus **`Unnamed: 0`** column. Fix: **`df.to_csv(\"out.csv\", index=False)`**!\n" +
          "- **Memory Optimization**: Downcast `int64 → int32/int16`, `float64 → float32`, and convert low-cardinality string columns (e.g., `sector`, `state`, `status`) to **`category`** dtype (**saves 80–95% RAM!**).\n" +
          "- **JSON Nested Flatten**: `pd.json_normalize(nested)` flattens nested dicts into dot-separated columns (`user.city`).\n\n" +
          "### 3. R Modern I/O Ecosystem\n" +
          "- **`readr::read_csv()` vs base `read.csv()`**: `readr` is **5–10× faster**, returns a `tibble`, never mangles column headers with spaces into dots (base `read.csv` turns `\"Net Profit\"` → `\"Net.Profit\"`!), never converts strings to factors, and lets you pass explicit `col_types = cols(pin = col_character())`. (For giant multi-GB CSVs, **`data.table::fread()`** is even faster!)\n" +
          "- **`readxl::read_excel(path, sheet = 2)`**: Reads `.xls`/`.xlsx` without Java dependencies.\n" +
          "- **`jsonlite::fromJSON(txt, flatten = TRUE)`**: Parses nested JSON directly into a flat data frame.\n" +
          "- **`DBI` + `RSQLite`/`RPostgres`**: `con <- dbConnect(...)`, `on.exit(dbDisconnect(con))`, **`dbGetQuery(con, \"SELECT * FROM t WHERE sec = ?\", params = list(sec))`** (parameterized!).\n" +
          "- **`arrow::read_parquet()` / `write_parquet()`**: Interoperable zero-copy columnar files shared directly between **Python and R**!",
        keyDetails: [
          "**`to_csv(index=False)`**: Omitting `index=False` creates a stray **`Unnamed: 0`** column when the CSV is read back.",
          "**Leading Zero Trap**: Without `dtype={'pin': str}` (Pandas) or `col_types = cols(pin = col_character())` (`readr`), `'001234'` silently becomes integer `1234`!",
          "**Encoding Errors**: `UnicodeDecodeError` happens when reading `latin1`/`cp1252` files as UTF-8; **`utf-8-sig`** strips Excel's hidden 3-byte BOM (`EF BB BF`).",
          "**`chunksize=` Returns Iterator**: `pd.read_csv(f, chunksize=50_000)` returns a `TextFileReader` iterator—iterate `for chunk in reader:` to process multi-GB files safely.",
          "**Excel `.xlsx` Hard Limit**: **`1,048,576` rows × `16,384` columns** per worksheet—exceeding it truncates/fails!",
          "**Parquet > CSV for Analytics**: Columnar, compressed, schema-preserving, predicate pushdown, shared natively across Python (`pyarrow`) and R (`arrow`).",
          "**SQL Injection Prevention**: Never build SQL strings with f-strings/`paste0()`. Always use parameterized bindings (`params=(val,)` / `params=list(val)`).",
        ],
        workedExample: {
          title: "Memory Footprint Reduction on a 10-Million-Row Trade CSV",
          scenario:
            "A 10M-row CSV contains a repeated `exchange` string column (`\"NSE\"` / `\"BSE\"`), an `int64` `qty` (`0..5000`), and a `pin` code `'004001'`.\n" +
            "Compare naive `read_csv()` vs optimized `read_csv()` (`usecols`, `dtype={'pin': str, 'qty': 'int16', 'exchange': 'category'}`, exported to **Parquet**).",
          expectedOutcome:
            "- `qty`: `int64` (80 MB) → `int16` (**20 MB**, 4× smaller).\n" +
            "- `exchange`: Python object strings (~600 MB RAM!) → `category` (**~10 MB** of 1-byte codes, ~60× smaller!).\n" +
            "- `pin`: preserved strictly as `'004001'` (string), not corrupted to `4001`!\n" +
            "- Saving to **Parquet** compresses disk size ~5–10× and lets future queries load only 2 columns in milliseconds.",
        },
        visual: {
          title: "Multi-Format Analytics Data I/O Pipeline & Format Selection",
          caption: "Ingest raw messy formats safely (encoding + explicit dtypes + parameterized SQL), then persist clean datasets in columnar Parquet.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "csv", title: "CSV / NDJSON", subtitle: "Row-Based Text", items: ["No schema / leading 0s", "utf-8-sig / latin1", "chunksize + usecols"], tone: "warn" },
              { id: "xls", title: "Excel (.xlsx)", subtitle: "Multi-Sheet XML", items: ["Max 1,048,576 rows", "openpyxl / readxl", "Auto-date traps"], tone: "dim" },
              { id: "sql", title: "SQL Database", subtitle: "SQLAlchemy / DBI", items: ["Filter via WHERE", "Parameterized params=", "Prevents SQLi"], tone: "accent" },
              { id: "pq", title: "Apache Parquet", subtitle: "Columnar Binary", items: ["Schema + compression", "Predicate pushdown", "Python ↔ R (Arrow)"], tone: "success" },
            ],
            links: [
              { from: "csv", to: "pq", label: "dtype + clean" },
              { from: "xls", to: "pq", label: "extract sheet" },
              { from: "sql", to: "pq", label: "snapshot" },
            ],
          },
          components: [
            { label: "Text / XML Sources", desc: "Require explicit encoding, schema (`dtype`/`col_types`), and chunking to prevent crashes." },
            { label: "SQL Layer", desc: "Pushes filtering to the DB server and binds user inputs via parameters (never string concatenation)." },
            { label: "Parquet Sink", desc: "Ideal analytics lake format: typed, compressed, column-projected, cross-language via Apache Arrow." },
          ],
          walkthroughSteps: [
            "Inspect encoding (`utf-8-sig` for Excel UTF-8 BOM, `latin1` for legacy Windows dumps) and protect IDs as strings.",
            "Pull only needed columns (`usecols` / SQL `SELECT col1, col2`) and stream huge CSVs via `chunksize`.",
            "Use parameterized SQL (`?` / `params=`) whenever query criteria come from external inputs.",
            "Persist cleaned tables as **Parquet** so Python (`pyarrow`) and R (`arrow`) reload exact dtypes 10× faster.",
          ],
        },
        comparisonTable: {
          title: "File Formats & Pandas vs R I/O Functions",
          headers: ["Format", "Layout & Schema", "Python (Pandas)", "R Package / Fn", "Key Trap"],
          rows: [
            ["CSV", "Row text · No schema", "`read_csv` / `to_csv(index=False)`", "`readr::read_csv` / `fread`", "Drops leading 0s; `Unnamed: 0`"],
            ["Excel `.xlsx`", "XML zip · Weak schema", "`read_excel` (`openpyxl`)", "`readxl::read_excel`", "1,048,576 row hard cap"],
            ["JSON / NDJSON", "Nested text · Partial", "`read_json(lines=True)` / `json_normalize`", "`jsonlite::fromJSON(flatten=TRUE)`", "Full JSON can't stream lines"],
            ["SQL RDBMS", "Indexed tables · Strong", "`read_sql(q, con, params=...)`", "`DBI::dbGetQuery(con, q, params=...)`", "f-string concat → SQL injection!"],
            ["Parquet", "Columnar binary · Strong", "`read_parquet` / `to_parquet`", "`arrow::read_parquet`", "Not human-readable in Notepad"],
          ],
        },
        examples: [
          {
            title: "Python: Safe CSV (`dtype`, `encoding`, `chunksize`), `json_normalize` & Parameterized SQLite",
            description: "Demonstrates preserving leading zeros, avoiding `Unnamed: 0`, flattening nested JSON, chunked CSV reading, and SQL-injection-safe `read_sql` / `sqlite3`.",
            language: "python",
            code:
              "import io, sqlite3, pandas as pd\n\n" +
              "# 1. CSV: protect leading zero + avoid Unnamed: 0 on export\n" +
              "raw_csv = \"pin,sector,qty\\n011001,IT,10\\n004001,Bank,25\\n\"\n" +
              "df = pd.read_csv(io.StringIO(raw_csv), dtype={\"pin\": str, \"sector\": \"category\", \"qty\": \"int16\"})\n" +
              "print(\"pin preserved:\", list(df[\"pin\"]), \"| qty dtype:\", df[\"qty\"].dtype)\n" +
              "print(\"csv out:\", repr(df.to_csv(index=False)))\n\n" +
              "# 2. chunksize returns an iterator of DataFrames\n" +
              "total_qty = sum(chunk[\"qty\"].sum() for chunk in pd.read_csv(io.StringIO(raw_csv), chunksize=1))\n" +
              "print(\"chunked total_qty:\", int(total_qty))\n\n" +
              "# 3. Nested JSON flattening\n" +
              "nested = [{\"sym\": \"TCS\", \"meta\": {\"exch\": \"NSE\", \"lot\": 1}}]\n" +
              "flat = pd.json_normalize(nested)\n" +
              "print(\"json cols:\", list(flat.columns))\n\n" +
              "# 4. Parameterized SQL (blocks SQL injection!)\n" +
              "con = sqlite3.connect(\":memory:\")\n" +
              "df.to_sql(\"orders\", con, index=False)\n" +
              "res = pd.read_sql(\"SELECT pin, qty FROM orders WHERE sector = ?\", con, params=(\"IT\",))\n" +
              "con.close()\n" +
              "print(\"SQL IT pin:\", list(res[\"pin\"]))\n",
            output:
              "pin preserved: ['011001', '004001'] | qty dtype: int16\n" +
              "csv out: 'pin,sector,qty\\n011001,IT,10\\n004001,Bank,25\\n'\n" +
              "chunked total_qty: 35\n" +
              "json cols: ['sym', 'meta.exch', 'meta.lot']\n" +
              "SQL IT pin: ['011001']",
          },
          {
            title: "R: `readr::read_csv` (`col_types`), `jsonlite::fromJSON(flatten=TRUE)`, `DBI` Parameterized & `arrow`",
            description: "Shows explicit `col_types` preserving leading zeros, JSON flattening, safe parameterized `DBI` query with `on.exit(dbDisconnect)`, and `arrow::write_parquet`.",
            language: "r",
            code:
              "library(readr); library(jsonlite); library(DBI); library(RSQLite)\n\n" +
              "# 1. readr preserves column names & leading zeros via col_types\n" +
              "txt <- \"pin code,sector,qty\\n011001,IT,10\\n004001,Bank,25\\n\"\n" +
              "df <- read_csv(I(txt), col_types = cols(`pin code` = col_character(), qty = col_integer()), show_col_types = FALSE)\n" +
              "cat(\"cols:\", paste(names(df), collapse = \" | \"), \"\\n\")\n" +
              "cat(\"pins:\", paste(df$`pin code`, collapse = \", \"), \"\\n\")\n\n" +
              "# 2. jsonlite flatten nested JSON\n" +
              "j <- '[{\"sym\":\"TCS\",\"meta\":{\"exch\":\"NSE\",\"lot\":1}}]'\n" +
              "flat <- fromJSON(j, flatten = TRUE)\n" +
              "cat(\"json cols:\", paste(names(flat), collapse = \", \"), \"\\n\")\n\n" +
              "# 3. Parameterized DBI query (safe vs SQL injection)\n" +
              "con <- dbConnect(RSQLite::SQLite(), \":memory:\")\n" +
              "on.exit(dbDisconnect(con), add = TRUE)\n" +
              "dbWriteTable(con, \"orders\", df)\n" +
              "out <- dbGetQuery(con, \"SELECT `pin code`, qty FROM orders WHERE sector = ?\", params = list(\"IT\"))\n" +
              "print(out)\n",
            output:
              "cols: pin code | sector | qty \n" +
              "pins: 011001, 004001 \n" +
              "json cols: sym, meta.exch, meta.lot \n" +
              "  pin code qty\n" +
              "1   011001  10",
          },
        ],
        prosCons: {
          advantages: [
            "Parquet delivers strong compression, schema fidelity, fast selective column reads, and seamless Python ↔ R Arrow interop.",
            "SQL pushdown + parameterized queries handle terabyte datasets safely without exhausting laptop RAM.",
            "`chunksize` + `category` + `usecols` unlock multi-GB CSV ingestion on modest machines.",
          ],
          disadvantages: [
            "CSV/Excel silently strip leading zeros, mangle dates/encodings, and waste disk/CPU re-parsing text.",
            "JSON repeats key names on every record (huge verbosity overhead compared to CSV/Parquet).",
          ],
          useCases: [
            "Data lakes & ML feature stores: **Parquet**.",
            "Streaming event logs: **NDJSON** (`lines=True`).",
            "Live transactional queries & audit trails: **SQL** (parameterized).",
            "Small executive sign-offs (<100k rows): **Excel `.xlsx`**.",
          ],
        },
        examPoints: [
          "**`to_csv(index=False)`**: Prevents stray **`Unnamed: 0`** column on reload.",
          "**Leading zeros**: Always set `dtype={'id': str}` (Pandas) or `col_character()` (`readr`).",
          "**`utf-8-sig`**: Strips Excel's invisible UTF-8 Byte Order Mark (`\\ufeff`); `latin1` decodes legacy single-byte Windows files without `UnicodeDecodeError`.",
          "**Excel `.xlsx` limit**: **`1,048,576` rows × `16,384` columns**.",
          "**Parquet properties**: Columnar, binary, compressed, preserves schema, supports column projection & predicate pushdown.",
          "**R `readr::read_csv()` vs `read.csv()`**: `readr` is faster, returns a tibble, and preserves spaces in column names (base `read.csv()` replaces spaces with dots!).",
        ],
        quickRevision: [
          {
            id: "pyr-io-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Encoding & Leading Zero Traps",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "When loading an Excel-exported CSV containing Indian PIN codes like `011001` and a `\"\\ufeffpin\"` header error, which Pandas fix solves **both** issues?",
            options: [
              "`pd.read_csv('f.csv', encoding='ascii', low_memory=False)`",
              "`pd.read_csv('f.csv', sep='\\t', header=None)`",
              "`pd.read_csv('f.csv', index_col=0, parse_dates=True)`",
              "`pd.read_csv('f.csv', encoding='utf-8-sig', dtype={'pin': str})`",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `ascii` crashes on non-ASCII characters and BOM bytes, and does not keep leading zeros.",
              "Wrong: wrong delimiter and drops the header completely.",
              "Wrong: `index_col=0` hides the column as the index and still converts `'011001'` to integer `11001`.",
              "Correct: `utf-8-sig` automatically strips Excel's hidden UTF-8 Byte Order Mark (`\\ufeff`), and `dtype={'pin': str}` prevents integer inference from dropping leading zero `0`!",
            ],
            answer: "`pd.read_csv('f.csv', encoding='utf-8-sig', dtype={'pin': str})`",
            explanation:
              "Excel's 'CSV UTF-8' export prepends a 3-byte BOM (`EF BB BF`). Reading with `encoding='utf-8'` leaves `\\ufeff` glued to the first column name; `utf-8-sig` strips it cleanly.",
          },
          {
            id: "pyr-io-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "CSV vs Parquet vs Excel",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement correctly distinguishes **Apache Parquet** from **CSV** and **Excel (`.xlsx`)**?",
            options: [
              "Parquet is **columnar binary** with embedded schema, compression, and predicate pushdown; Excel caps each sheet at **1,048,576 rows**.",
              "Parquet is row-oriented plain text; Excel supports up to 10 million rows per sheet.",
              "CSV preserves exact `int16`/`category` dtypes automatically; Parquet cannot be read from R.",
              "Excel is strictly faster than Parquet for scanning 50 million analytics rows.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Parquet stores data column-by-column with types and compression (enabling reading just 2 of 100 columns rapidly), and `.xlsx` has a hard 1,048,576-row × 16,384-column limit.",
              "Wrong: Parquet is *columnar binary* (NOT plain text), and Excel caps sheets at 1,048,576 rows (2^20).",
              "Wrong: CSV carries zero schema metadata, and R reads Parquet natively via the `arrow` package.",
              "Wrong: XML-based `.xlsx` is dramatically slower and cannot even hold 50 million rows on one sheet.",
            ],
            answer: "Parquet is **columnar binary** with embedded schema, compression, and predicate pushdown; Excel caps each sheet at **1,048,576 rows**.",
            explanation:
              "Converting raw CSVs to Parquet once drastically speeds downstream feature engineering and shrinks storage 5–10×.",
          },
          {
            id: "pyr-io-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Out-of-Memory 5 GB CSV Strategy",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "You must compute total volume by `sector` (5 distinct values) from a **5 GB, 40-column CSV** on a laptop with **8 GB RAM**. Which Pandas approach avoids crashing with `MemoryError`?",
            options: [
              "Load the entire file with `pd.read_csv('trades.csv')` and drop unused columns afterward.",
              "Pass `usecols=['sector', 'volume']`, `dtype={'sector': 'category', 'volume': 'int32'}`, and `chunksize=200_000`, aggregating running totals across chunks.",
              "Convert it to `.xlsx` in Excel and load via `pd.read_excel()`.",
              "Set `low_memory=True` and call `pd.read_csv('trades.csv').copy()`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: a 5 GB CSV expands to ~15–20 GB of Pandas objects in RAM and crashes before `.drop()` even runs.",
              "Correct: projecting only 2 columns (`usecols`), using compact `category`/`int32` dtypes, and streaming 200k-row chunks keeps peak RAM under a few tens of MB!",
              "Wrong: Excel cannot load >1,048,576 rows and wastes huge memory.",
              "Wrong: `low_memory=True` still loads the entire DataFrame into RAM; `.copy()` doubles usage!",
            ],
            answer: "Pass `usecols=['sector', 'volume']`, `dtype={'sector': 'category', 'volume': 'int32'}`, and `chunksize=200_000`, aggregating running totals across chunks.",
            explanation:
              "Always combine column projection (`usecols`), compact dtypes (`category`, `int32`/`float32`), and streaming (`chunksize`)—or use DuckDB/Polars—for datasets approaching RAM limits.",
          },
          {
            id: "pyr-io-q4",
            type: "Output-Based",
            difficulty: "Beginner",
            subtopic: "Unnamed: 0 & NDJSON lines=True",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when an analyst saves `df.to_csv('data.csv')` (with default args) and later runs `df2 = pd.read_csv('data.csv')`?",
            options: [
              "`df2` is identical to `df` with the exact same columns.",
              "`to_csv()` raises a `ValueError` unless `index=False` is passed.",
              "`df2` gains an extra stray column named **`Unnamed: 0`** containing the old row index; fix by saving with **`index=False`**.",
              "All numeric columns convert to JSON strings.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: by default `index=True` writes the unnamed index as column 0.",
              "Wrong: `index=True` is valid and the default.",
              "Correct: `read_csv()` reads that unnamed first column header as `'Unnamed: 0'`. Always pass `index=False` unless the index holds meaningful keys.",
              "Wrong: `to_csv()` outputs plain delimited text, never JSON.",
            ],
            answer: "`df2` gains an extra stray column named **`Unnamed: 0`** containing the old row index; fix by saving with **`index=False`**.",
            explanation:
              "And for newline-delimited JSON logs (`{...}\\n{...}\\n`), remember **`pd.read_json(path, lines=True)`**—without `lines=True`, Pandas throws `ValueError: Trailing data`!",
          },
          {
            id: "pyr-io-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "readr vs read.csv & Parameterized SQL",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of practices is recommended in R for safe, accurate ingestion?",
            options: [
              "Use base `read.csv()` and build SQL with `paste0(\"SELECT * FROM t WHERE id = '\", x, \"'\")`.",
              "Use `save()`/`load()` to share tabular datasets with Python Pandas.",
              "Use `read.csv(check.names = TRUE)` and concatenate raw user strings into `dbExecute()`.",
              "Use **`readr::read_csv()`** (faster, keeps original column names, returns tibble) and **`DBI::dbGetQuery(con, sql, params = list(x))`** to prevent SQL injection.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: `paste0()` SQL concatenation creates a critical **SQL injection** vulnerability, and base `read.csv()` mangles spaces into dots.",
              "Wrong: `.RData` files are R-specific—use **Parquet** (`arrow`) or CSV to share data with Python.",
              "Wrong: raw string concatenation enables SQL injection attacks.",
              "Correct: `readr::read_csv()` is fast and preserves column headers cleanly, and `params = list(x)` binds input safely outside SQL syntax parsing.",
            ],
            answer: "Use **`readr::read_csv()`** (faster, keeps original column names, returns tibble) and **`DBI::dbGetQuery(con, sql, params = list(x))`** to prevent SQL injection.",
            explanation:
              "Parameterized bindings separate SQL code structure from user-supplied data values in both Python (`params=`) and R (`DBI` `params=list()`).",
          },
        ],
      },
    ],
  },

  // ============================================================================
  // MODULE 3: Data Mining & Visualization (2 concepts)
  // ============================================================================
  {
    id: "pyr-t-mining-viz",
    title: "3. Data Mining & Visualization",
    moduleId: "pyr-mod-mining-viz",
    moduleTitle: "Module 3 · Data Mining & Visualization",
    summary:
      "End-to-end KDD & CRISP-DM pipelines, supervised vs unsupervised learning, K-Means clustering, Apriori association rules (Support, Confidence, Lift), Confusion Matrix metrics (Precision, Recall, F1, ROC-AUC), and charts/graphs in Matplotlib, Seaborn & R ggplot2 (IQR outliers, skewness, chart selection).",
    concepts: [
      // ----------------------------------------------------------------------
      // 10. pyr-data-mining
      // ----------------------------------------------------------------------
      {
        id: "pyr-data-mining",
        title: "Data Mining (KDD/CRISP-DM Pipeline, Classification, Regression, K-Means Clustering, Apriori & Confusion Matrix)",
        difficulty: "Advanced",
        estimatedReadMins: 20,
        subtopic: "Data Mining & ML Evaluation",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Data Mining", "KDD", "CRISP-DM", "Apriori", "K-Means", "Confusion Matrix"],
        definition:
          "**Data mining** is the algorithmic core of **Knowledge Discovery in Databases (KDD)**—extracting valid, novel, potentially useful, and understandable patterns (classes, predictions, clusters, association rules, anomalies) from large datasets. Industry projects organize it within **CRISP-DM** (6 iterative phases). Evaluation relies on task-specific metrics such as **Precision, Recall, F1, ROC-AUC** for classification, **RMSE/R²** for regression, **WCSS/Silhouette** for clustering, and **Support, Confidence, Lift** for association rules.",
        whyItExists:
          "Raw transaction logs tell regulators *what* happened; data mining uncovers *why* and *what comes next*—flagging insider-trading anomalies, segmenting investor risk profiles, detecting suspicious market-basket co-movements, and predicting loan defaults. SEBI Phase I tests **exact formulas and numericals** on Apriori and Confusion Matrices alongside conceptual distinctions across algorithms.",
        howItWorks:
          "### 1. KDD (5 Core Stages) vs CRISP-DM (6 Iterative Phases)\n" +
          "- **KDD** (Fayyad et al.): `Selection → Preprocessing (cleaning) → Transformation (scaling/features) → Data Mining (modeling — just ONE stage!) → Interpretation / Evaluation`. Remember: **Data Mining ≠ entire KDD process**!\n" +
          "- **CRISP-DM**: `Business Understanding → Data Understanding → Data Preparation → Modeling → Evaluation → Deployment` (cyclic feedback loops back to earlier phases!).\n" +
          "- **Data Leakage Trap**: Always split Train/Test **BEFORE** fitting scalers, imputers, or PCA! Fit ONLY on `X_train`, then `.transform(X_test)`.\n\n" +
          "### 2. Core Learning Tasks\n" +
          "- **Classification (Supervised, discrete target)**: Logistic Regression, Decision Tree (**Entropy/Information Gain** or **Gini Impurity**), Random Forest, k-NN, SVM, Naive Bayes.\n" +
          "- **Regression (Supervised, continuous target)**: Linear / Ridge (L2) / Lasso (L1 feature selection). Metrics: MAE, MSE, RMSE (`sqrt(MSE)`), R² (`1 - SS_res/SS_tot`).\n" +
          "- **Clustering (Unsupervised, no labels)**:\n" +
          "  - **K-Means**: Iteratively assigns points to nearest centroid and recomputes centroids to minimize **WCSS / SSE = `∑ ∑ ||x − μ_k||²`**. Pick `K` via **Elbow Method** or **Silhouette Score `∈ [-1, +1]`**. Sensitive to **feature scaling** (must standardize!), **outliers**, and random init (**K-Means++** fixes bad starts). Assumes spherical, roughly equal-sized clusters!\n" +
          "  - **Hierarchical Agglomerative**: Bottom-up tree (**dendrogram**); single/complete/average/Ward linkage—no need to fix `K` upfront.\n" +
          "  - **DBSCAN**: Density-based (`eps`, `minPts`); discovers **arbitrary non-spherical shapes** and labels sparse points as **noise/outliers (`-1`)**!\n\n" +
          "### 3. Association Rules & Apriori Algorithm\n" +
          "- **Downward-Closure (Anti-Monotone) Property**: *Every non-empty subset of a frequent itemset must be frequent.* Equivalently, if `{A}` is **infrequent**, **ALL supersets `{A, B}`, `{A, B, C}` are guaranteed infrequent and pruned immediately**—avoiding `2^d` brute-force scan!\n" +
          "- **Exact Formulas** (`N` total transactions):\n" +
          "  - **`Support(A → B) = P(A ∪ B) = count(A ∪ B) / N`** (symmetric!)\n" +
          "  - **`Confidence(A → B) = P(B | A) = count(A ∪ B) / count(A) = Support(A ∪ B) / Support(A)`** (**asymmetric!** `Conf(A→B) ≠ Conf(B→A)`!)\n" +
          "  - **`Lift(A → B) = Confidence(A → B) / Support(B) = P(A ∪ B) / (P(A) · P(B))`** (**symmetric!**)\n" +
          "    - `Lift > 1`: positive association (bought together more than chance)\n" +
          "    - `Lift = 1`: statistically independent\n" +
          "    - `Lift < 1`: negative association / substitutes! *(Classic trap: high Confidence can still have Lift < 1 if B is already ubiquitous!)*\n\n" +
          "### 4. Confusion Matrix & Bias-Variance Trade-Off\n" +
          "- **Outcomes**: **`TP`** (fraud caught), **`FN`** (fraud MISSED — costly!), **`FP`** (false alarm), **`TN`** (legit cleared).\n" +
          "- **`Accuracy = (TP + TN) / N`** *(TRAP on 1% imbalanced fraud: predicting \"ALL legit\" gives 99% accuracy with 0% Recall!)*\n" +
          "- **`Precision = TP / (TP + FP)`** (when predicted positive, how often right? — minimize **FP** / false alarms!)\n" +
          "- **`Recall (Sensitivity / TPR) = TP / (TP + FN)`** (of all actual positives, how many caught? — minimize **FN** / missed frauds!)\n" +
          "- **`Specificity (TNR) = TN / (TN + FP)`**; **`FPR = 1 − Specificity = FP / (FP + TN)`**\n" +
          "- **`F1 = 2 · (Precision · Recall) / (Precision + Recall) = 2TP / (2TP + FP + FN)`** (harmonic mean penalizes extreme imbalance between P and R!).\n" +
          "- **ROC Curve**: plots **TPR (Recall)** vs **FPR** across thresholds; **AUC ∈ [0, 1]** (`0.5` = random guessing, `1.0` = perfect).\n" +
          "- **Underfitting vs Overfitting**: High bias / low variance (model too simple — bad train & test) vs Low bias / high variance (memorizes noise — great train, poor test; fix with regularization, pruning, more data, cross-validation).",
        keyDetails: [
          "**KDD vs Data Mining**: Data Mining is only the **4th step** inside the 5-step KDD pipeline (after Selection, Preprocessing, Transformation; before Evaluation).",
          "**Apriori Anti-Monotone Rule**: If itemset `X` fails `min_support`, **every superset of `X`** also fails and is pruned without counting.",
          "**Symmetry Trap**: **Support** and **Lift** are **symmetric** (`A→B == B→A`); **Confidence** is **asymmetric** (`count(A∪B)/count(A)` vs `count(B)`!).",
          "**High Confidence ≠ Useful Rule**: If `P(B) = 0.80` and `Conf(A→B) = 0.75`, then **`Lift = 0.75 / 0.80 = 0.9375 < 1`** (negative correlation!).",
          "**Accuracy Paradox**: On 99:1 imbalanced classes, a dummy majority classifier scores 99% Accuracy with **0% Recall and 0 F1**. Use **Recall / Precision / F1 / PR-AUC**!",
          "**Harmonic Mean (F1)**: `F1 = 2PR / (P + R)` is always `≤` arithmetic mean `(P + R)/2`—if `P = 1.0, R = 0.0`, `F1 = 0` (not `0.5`!).",
          "**K-Means Prerequisites**: Always standardize/scale features first (Euclidean distance favors large-magnitude columns); K-Means cannot find non-convex crescent clusters (use **DBSCAN**).",
        ],
        workedExample: {
          title: "Dual Numericals: (A) Apriori Support/Confidence/Lift & (B) Fraud Confusion Matrix",
          scenario:
            "**(A) Market Basket**: Out of `N = 1,000` baskets, `Milk = 600`, `Bread = 500`, and `Milk ∩ Bread = 400`. Compute Support, `Conf(Milk → Bread)`, `Conf(Bread → Milk)`, and Lift.\n" +
            "**(B) SEBI Fraud Classifier**: `N = 1,000` alerts with `TP = 40, FN = 10, FP = 20, TN = 930`. Compute Accuracy, Precision, Recall, Specificity, and F1.",
          expectedOutcome:
            "**(A) Apriori**:\n" +
            "- `Support = 400/1000 = 0.40` (40%)\n" +
            "- `Conf(Milk → Bread) = 400/600 = 66.67%` vs `Conf(Bread → Milk) = 400/500 = 80.00%` (asymmetric!)\n" +
            "- `Lift = 0.40 / (0.60 × 0.50) = 1.3333` (> 1 → positive association!)\n" +
            "**(B) Confusion Matrix**:\n" +
            "- `Accuracy = (40 + 930)/1000 = 97.0%`\n" +
            "- `Precision = 40/(40 + 20) = 66.67%`\n" +
            "- `Recall = 40/(40 + 10) = 80.00%`\n" +
            "- `Specificity = 930/(930 + 20) = 97.89%`\n" +
            "- `F1 = 2(40)/(80 + 20 + 10) = 80/110 = 72.73%`",
        },
        visual: {
          title: "KDD & CRISP-DM End-to-End Data Mining Pipeline",
          caption: "Data Mining is one iterative modeling stage flanked by business framing, leak-free preprocessing, evaluation, and deployment.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "biz", title: "1. Business / Select", subtitle: "CRISP-DM / KDD", items: ["Define KPI & cost of FN/FP", "Target data subset"], tone: "dim" },
              { id: "prep", title: "2. Clean & Transform", subtitle: "Preprocess (No Leak!)", items: ["NA impute, outliers", "Fit scaler on Train ONLY"], tone: "warn" },
              { id: "mine", title: "3. Data Mining", subtitle: "Core Modeling", items: ["Classify / Regress", "K-Means / Apriori"], tone: "accent" },
              { id: "eval", title: "4. Evaluate Patterns", subtitle: "Metrics Gate", items: ["P / R / F1 / ROC-AUC", "Lift, Silhouette, RMSE"], tone: "success" },
              { id: "dep", title: "5. Deploy & Monitor", subtitle: "Actionable Knowledge", items: ["Alerts & dashboards", "Drift checks → loop!"], tone: "neutral" },
            ],
            links: [
              { from: "biz", to: "prep", label: "raw" },
              { from: "prep", to: "mine", label: "features" },
              { from: "mine", to: "eval", label: "models" },
              { from: "eval", to: "dep", label: "approved" },
            ],
          },
          components: [
            { label: "Leak-Free Split", desc: "Train/test split precedes imputation/scaling so test stats never leak into training." },
            { label: "Data Mining Stage", desc: "Applies supervised, unsupervised, or association algorithms to transformed features." },
            { label: "Iterative Loop", desc: "Poor evaluation loops back to feature engineering or business thresholds (CRISP-DM)." },
          ],
          walkthroughSteps: [
            "Translate business objective into target metric (e.g., high Recall for fraud detection).",
            "Select, clean, impute, and scale features **fitting transforms on Train only**.",
            "Run candidate algorithms (Trees, Logistic, K-Means, Apriori) with cross-validation.",
            "Evaluate against baselines using imbalance-aware metrics (F1, Lift, Silhouette) before deploying.",
          ],
        },
        extraVisuals: [
          {
            title: "Confusion Matrix (`TP=40, FN=10, FP=20, TN=930`, N = 1,000)",
            caption: "Rows show actual ground truth; columns show model predictions. Misleading 97% accuracy hides 20% missed frauds (FN=10)!",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["Actual Positive (50)", "Actual Negative (950)"],
              colHeaders: ["Predicted Positive (60)", "Predicted Negative (940)"],
              cells: [
                [
                  { value: "TP = 40 (Hit ✓)", highlight: "success" },
                  { value: "FN = 10 (Missed!)", highlight: "warn" },
                ],
                [
                  { value: "FP = 20 (False Alarm)", highlight: "warn" },
                  { value: "TN = 930 (Clear ✓)", highlight: "dim" },
                ],
              ],
              footnote: "Precision = 40/60 = 66.7% | Recall = 40/50 = 80.0% | F1 = 2TP/(2TP+FP+FN) = 80/110 = 72.7% | Specificity = 930/950 = 97.9%.",
            },
            components: [
              { label: "Type I Error (FP)", desc: "False alarm — lowers Precision (`TP / (TP + FP)`)." },
              { label: "Type II Error (FN)", desc: "Missed fraud — lowers Recall (`TP / (TP + FN)`)." },
            ],
            walkthroughSteps: [
              "Read row 1 for Recall: 40 caught out of 50 actual frauds → 80%.",
              "Read col 1 for Precision: 40 real frauds out of 60 flagged alerts → 66.7%.",
              "Combine via harmonic mean F1 = 2 × (0.667 × 0.80) / (0.667 + 0.80) = 72.7%.",
            ],
          },
          {
            title: "Apriori Binary Market-Basket Matrix (High-Confidence, Lift < 1 Trap!)",
            caption: "Milk={4/5}, Bread={4/5}, {Milk,Bread}={3/5}: Confidence is 75%, yet Lift = 0.60 / (0.80 × 0.80) = 0.9375 < 1!",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["T1", "T2", "T3", "T4", "T5"],
              colHeaders: ["Milk (4/5)", "Bread (4/5)", "Butter (3/5)", "Diapers (2/5)"],
              cells: [
                [{ value: "1", highlight: "success" }, { value: "1", highlight: "success" }, { value: "1", highlight: "accent" }, { value: "0", highlight: "dim" }],
                [{ value: "1", highlight: "success" }, { value: "1", highlight: "success" }, { value: "0", highlight: "dim" }, { value: "1", highlight: "warn" }],
                [{ value: "1", highlight: "accent" }, { value: "0", highlight: "dim" }, { value: "1", highlight: "accent" }, { value: "1", highlight: "warn" }],
                [{ value: "0", highlight: "dim" }, { value: "1", highlight: "accent" }, { value: "1", highlight: "accent" }, { value: "0", highlight: "dim" }],
                [{ value: "1", highlight: "success" }, { value: "1", highlight: "success" }, { value: "1", highlight: "accent" }, { value: "0", highlight: "dim" }],
              ],
              footnote: "Rule Milk → Bread: Support = 3/5 = 0.60, Confidence = 3/4 = 0.75, Lift = 0.75 / 0.80 = 0.9375 (< 1 → actually slightly negative!).",
            },
            components: [
              { label: "Itemset Support", desc: "Fraction of transactions containing ALL items in the itemset." },
              { label: "Lift Baseline = 1.0", desc: "Because Bread appears in 80% of all baskets, Milk buyers (75%) buy Bread LESS often than baseline!" },
            ],
            walkthroughSteps: [
              "Count 1-itemsets: Milk=4, Bread=4, Butter=3, Diapers=2 (if min_sup=0.60 → count≥3, prune Diapers!).",
              "Anti-monotone pruning drops {Milk,Diapers}, {Bread,Diapers}, {Butter,Diapers} immediately.",
              "Check {Milk,Bread}=3 → Support=0.60, Conf(Milk→Bread)=0.75, Lift=0.9375 (< 1 trap!).",
            ],
          },
        ],
        complexity: {
          timeBest: "K-Means: O(n · K · d · iters)",
          timeAverage: "Apriori: exponential worst-case candidates pruned by min_support",
          timeWorst: "Apriori: O(2^d · N) if min_support is too low (FP-Growth avoids repeated scans!)",
          space: "Hierarchical Agglomerative: O(n²) pairwise distance matrix",
          notes: "FP-Growth compresses transactions into a prefix tree (FP-tree) and finds frequent itemsets in just 2 database scans—much faster than Apriori on dense baskets.",
        },
        comparisonTable: {
          title: "K-Means vs Hierarchical vs DBSCAN & Python vs R ML Ecosystem",
          headers: ["Dimension", "K-Means", "Hierarchical", "DBSCAN"],
          rows: [
            ["Need `K` Upfront?", "Yes (`K` required)", "No (cut dendrogram later)", "No (`eps`, `minPts`)"],
            ["Cluster Shapes", "Convex / spherical only", "Depends on linkage", "Arbitrary non-convex shapes"],
            ["Outlier Handling", "Very sensitive (pulls centroid)", "Sensitive (especially single)", "Native! Marks noise as `-1`"],
            ["Feature Scaling", "Mandatory (`StandardScaler` / `scale()`)", "Mandatory", "Mandatory"],
            ["Python (`sklearn`)", "`KMeans(n_clusters=K)`", "`AgglomerativeClustering`", "`DBSCAN(eps, min_samples)`"],
            ["R Package / Fn", "`stats::kmeans(scale(x), K)`", "`hclust(dist(scale(x)))`", "`dbscan::dbscan(x, eps, minPts)`"],
          ],
        },
        examples: [
          {
            title: "Python: Apriori Metrics, Confusion Matrix (P/R/F1) & K-Means WCSS (Pure Python + NumPy)",
            description: "Computes exact Support, asymmetric Confidence, Lift, Fraud Confusion Matrix metrics, and one-step K-Means centroid assignment/WCSS using NumPy.",
            language: "python",
            code:
              "import numpy as np\n\n" +
              "# 1. Apriori Support, Confidence & Lift\n" +
              "N, milk, bread, both = 1000, 600, 500, 400\n" +
              "supp = both / N\n" +
              "conf_mb, conf_bm = both / milk, both / bread\n" +
              "lift = supp / ((milk / N) * (bread / N))\n" +
              "print(f\"Supp={supp:.2f} | Conf(M->B)={conf_mb:.4f} | Conf(B->M)={conf_bm:.4f} | Lift={lift:.4f}\")\n\n" +
              "# 2. Confusion Matrix metrics (Fraud)\n" +
              "tp, fn, fp, tn = 40, 10, 20, 930\n" +
              "acc = (tp + tn) / (tp + fn + fp + tn)\n" +
              "prec = tp / (tp + fp)\n" +
              "rec = tp / (tp + fn)\n" +
              "f1 = 2 * prec * rec / (prec + rec)\n" +
              "print(f\"Acc={acc:.3f} | Prec={prec:.4f} | Rec={rec:.4f} | F1={f1:.4f}\")\n\n" +
              "# 3. K-Means assignment & WCSS (2 clusters, 1D scaled points)\n" +
              "pts = np.array([1.0, 2.0, 8.0, 9.0])\n" +
              "centroids = np.array([1.5, 8.5])\n" +
              "labels = np.argmin(np.abs(pts[:, None] - centroids[None, :]), axis=1)\n" +
              "wcss = np.sum((pts - centroids[labels]) ** 2)\n" +
              "print(\"labels:\", labels.tolist(), \"WCSS:\", float(wcss))\n",
            output:
              "Supp=0.40 | Conf(M->B)=0.6667 | Conf(B->M)=0.8000 | Lift=1.3333\n" +
              "Acc=0.970 | Prec=0.6667 | Rec=0.8000 | F1=0.7273\n" +
              "labels: [0, 0, 1, 1] WCSS: 1.0",
          },
          {
            title: "R: Apriori Rule Metrics, Confusion Matrix & `kmeans(scale(x), ...)`",
            description: "Exact base R computation for Apriori and Confusion Matrix plus idiomatic `stats::kmeans()` (and `arules::apriori()` usage reference).",
            language: "r",
            code:
              "# 1. Apriori metrics (matches arules::apriori output)\n" +
              "N <- 1000; milk <- 600; bread <- 500; both <- 400\n" +
              "supp <- both / N\n" +
              "conf_mb <- both / milk; conf_bm <- both / bread\n" +
              "lift <- supp / ((milk / N) * (bread / N))\n" +
              "cat(sprintf(\"Supp=%.2f | Conf(M->B)=%.4f | Conf(B->M)=%.4f | Lift=%.4f\\n\", supp, conf_mb, conf_bm, lift))\n\n" +
              "# 2. Confusion Matrix metrics\n" +
              "tp <- 40; fn <- 10; fp <- 20; tn <- 930\n" +
              "prec <- tp / (tp + fp); rec <- tp / (tp + fn)\n" +
              "f1 <- 2 * prec * rec / (prec + rec)\n" +
              "cat(sprintf(\"Acc=%.3f | Prec=%.4f | Rec=%.4f | F1=%.4f\\n\", (tp+tn)/1000, prec, rec, f1))\n\n" +
              "# 3. K-Means (with scale() + nstart=25 for stable centroids)\n" +
              "set.seed(42)\n" +
              "pts <- matrix(c(1, 2, 8, 9), ncol = 1)\n" +
              "km <- kmeans(pts, centers = matrix(c(1.5, 8.5), ncol = 1))\n" +
              "cat(\"clusters:\", km$cluster, \"| tot.withinss:\", km$tot.withinss, \"\\n\")\n",
            output:
              "Supp=0.40 | Conf(M->B)=0.6667 | Conf(B->M)=0.8000 | Lift=1.3333\n" +
              "Acc=0.970 | Prec=0.6667 | Rec=0.8000 | F1=0.7273\n" +
              "clusters: 1 1 2 2 | tot.withinss: 1",
          },
        ],
        prosCons: {
          advantages: [
            "Structured KDD/CRISP-DM pipelines prevent ad-hoc data leakage and align models to business cost asymmetry.",
            "Apriori downward-closure prunes vast itemset spaces; FP-Growth speeds discovery further.",
            "Precision/Recall/F1/ROC-AUC expose imbalanced failure modes invisible to Accuracy.",
          ],
          disadvantages: [
            "Apriori still scans the database multiple times and struggles with huge dense datasets (low `min_support`).",
            "K-Means requires pre-specifying `K`, assumes spherical variance, and collapses on unscaled features or heavy outliers.",
            "Overfitting complex models hurts unseen generalization without regularization and cross-validation.",
          ],
          useCases: [
            "Fraud & AML alert triage (optimize Recall/F1 under FP investigation budget).",
            "Cross-selling & suspicious co-trading bundles (Apriori / FP-Growth with Lift > 1.2).",
            "Customer/broker risk segmentation (K-Means++, Silhouette, or DBSCAN for outlier brokers).",
          ],
        },
        examPoints: [
          "**`Support = P(A ∪ B)`**, **`Confidence(A→B) = P(B|A) = count(A∪B)/count(A)`** (asymmetric!), **`Lift = P(A∪B)/(P(A)·P(B))`** (symmetric!).",
          "**Lift interpretation**: `> 1` positive correlation, `= 1` independent, `< 1` negative correlation (even if Confidence is 75%!).",
          "**Apriori pruning**: Subset of frequent itemset is frequent; superset of infrequent itemset is infrequent.",
          "**`Precision = TP/(TP+FP)`** (false alarm control); **`Recall = TP/(TP+FN)`** (missed fraud control); **`F1 = 2TP/(2TP+FP+FN)`** (harmonic mean).",
          "**Data Leakage**: Fit scaler/imputer/PCA on **training fold only**, NEVER on full dataset before splitting!",
          "**DBSCAN vs K-Means**: DBSCAN finds arbitrary shapes & flags outliers (`-1`) without needing `K` upfront.",
        ],
        quickRevision: [
          {
            id: "pyr-data-mining-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Apriori Support, Confidence & Lift",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Out of `200` retail baskets, `Tea` appears in `80`, `Biscuit` appears in `50`, and `{Tea, Biscuit}` appear together in `40`. Compute **Support**, **Confidence(`Tea → Biscuit`)**, and **Lift(`Tea → Biscuit`)**.",
            options: [
              "Support = `0.20`, Confidence = `0.50`, Lift = `2.00`",
              "Support = `0.20`, Confidence = `0.80`, Lift = `1.60`",
              "Support = `0.40`, Confidence = `0.50`, Lift = `1.25`",
              "Support = `0.20`, Confidence = `0.50`, Lift = `0.50`",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `Support = 40/200 = 0.20`; `Conf(Tea → Biscuit) = 40/80 = 0.50`; `Support(Biscuit) = 50/200 = 0.25`; `Lift = 0.50 / 0.25 = 2.00` (Tea buyers are **2× more likely** to buy Biscuit!).",
              "Wrong: `40/50 = 0.80` is `Confidence(Biscuit → Tea)`, NOT `Confidence(Tea → Biscuit)` (direction matters!).",
              "Wrong: `Support` divides by total baskets `N = 200`, yielding `0.20` (not `0.40`).",
              "Wrong: Lift divides `Conf(Tea→Biscuit)` by `P(Biscuit) = 0.25`, giving `2.00`, not `0.50`.",
            ],
            answer: "Support = `0.20`, Confidence = `0.50`, Lift = `2.00`",
            explanation:
              "Verify with the symmetric formula: `Lift = P(A∪B) / (P(A) · P(B)) = 0.20 / (0.40 × 0.25) = 0.20 / 0.10 = 2.00`.",
          },
          {
            id: "pyr-data-mining-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Confusion Matrix Precision, Recall & F1",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A classifier evaluated on `500` transactions yields `TP = 30, FP = 10, FN = 20, TN = 440`. What are **Precision**, **Recall**, and **F1-score**?",
            options: [
              "Precision = `0.60`, Recall = `0.75`, F1 = `66.67%`",
              "Precision = `0.75`, Recall = `0.60`, F1 = `66.67%`",
              "Precision = `0.75`, Recall = `0.60`, F1 = `67.50%`",
              "Precision = `0.75`, Recall = `0.94`, F1 = `83.33%`",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: Precision and Recall are swapped! Precision divides by `TP + FP = 40`, Recall divides by `TP + FN = 50`.",
              "Correct: `Precision = 30/(30+10) = 0.75`; `Recall = 30/(30+20) = 0.60`; `F1 = 2(30)/(60+10+20) = 60/90 = 66.67%`.",
              "Wrong: `67.50%` is the **arithmetic** mean `(0.75+0.60)/2`, whereas F1 is the **harmonic** mean `2PR/(P+R) = 66.67%`!",
              "Wrong: `440/470` is near Specificity/Accuracy, not Recall.",
            ],
            answer: "Precision = `0.75`, Recall = `0.60`, F1 = `66.67%`",
            explanation:
              "Always check the shortcut `F1 = 2·TP / (2·TP + FP + FN) = 60 / 90 = 2/3 ≈ 66.67%` to verify harmonic mean fast in exams.",
          },
          {
            id: "pyr-data-mining-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Apriori Downward-Closure Property",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If itemset `{C}` fails the minimum support threshold in the Apriori algorithm, what can be pruned **without scanning the database**?",
            options: [
              "All subsets of `{C}` only.",
              "Only itemsets whose confidence is below 50%.",
              "**All supersets containing `C`** (e.g., `{A, C}`, `{B, C}`, `{A, B, C}`) because of the anti-monotone (downward-closure) property.",
              "Nothing—every candidate must still be counted once.",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: subsets have support ≥ superset support, so pruning goes **upward** from infrequent sets to supersets.",
              "Wrong: Apriori prunes candidate itemsets using **support**, before generating rules using confidence.",
              "Correct: adding items to an itemset can only keep or reduce transaction count (`support(S ∪ X) ≤ support(S)`), so every superset of an infrequent itemset is guaranteed infrequent.",
              "Wrong: avoiding exhaustive candidate scans is the entire purpose of Apriori pruning.",
            ],
            answer: "**All supersets containing `C`** (e.g., `{A, C}`, `{B, C}`, `{A, B, C}`) because of the anti-monotone (downward-closure) property.",
            explanation:
              "Downward-closure: every subset of a frequent itemset is frequent. Contrapositive: every superset of an infrequent itemset is infrequent.",
          },
          {
            id: "pyr-data-mining-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "K-Means vs DBSCAN & KDD vs CRISP-DM",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is **TRUE** regarding clustering algorithms and data-mining pipelines?",
            options: [
              "K-Means automatically discovers arbitrary crescent-shaped clusters and ignores outliers.",
              "Lift is asymmetric (`Lift(A→B) ≠ Lift(B→A)`), whereas Confidence is symmetric.",
              "CRISP-DM is strictly linear with zero iteration back to earlier phases.",
              "**DBSCAN** discovers arbitrary non-spherical shapes and flags sparse points as noise without fixing `K` upfront; inside **KDD**, Data Mining is just one step after preprocessing & transformation.",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: K-Means assumes convex spherical clusters and centroids are pulled heavily by outliers.",
              "Wrong: it is reversed—**Lift is symmetric**, **Confidence is asymmetric**!",
              "Wrong: CRISP-DM is explicitly cyclic/iterative across its 6 phases.",
              "Correct: DBSCAN clusters dense regions of arbitrary shape and labels noise `-1`, and KDD explicitly wraps Data Mining inside Selection → Preprocessing → Transformation → Mining → Evaluation.",
            ],
            answer: "**DBSCAN** discovers arbitrary non-spherical shapes and flags sparse points as noise without fixing `K` upfront; inside **KDD**, Data Mining is just one step after preprocessing & transformation.",
            explanation:
              "Use K-Means++ for well-separated spherical clusters (after scaling!) and DBSCAN for spatial anomalies or non-convex shapes.",
          },
          {
            id: "pyr-data-mining-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Imbalanced Fraud Detection Metric",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "Only **0.5%** of exchange orders are fraudulent. A new classifier proudly reports **99.5% Accuracy** on the test set. Why is that result suspicious, and which metrics should the surveillance team demand?",
            options: [
              "A trivial model predicting **\"NOT FRAUD\" for every order** achieves 99.5% Accuracy with **0% Recall**; inspect **Recall, Precision, F1-score, and PR-AUC** (plus check for train-test leakage).",
              "99.5% Accuracy proves the model detects nearly all fraud; deploy immediately.",
              "Lower `min_support` inside K-Means to increase Accuracy to 100%.",
              "Switch from F1-score to RMSE for binary classification.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: always compare against the majority-class baseline (`99.5%` here!). Demand **Recall** (frauds caught), **Precision** (alert quality), **F1**, and **PR-AUC**.",
              "Wrong: high Accuracy on 99.5:0.5 imbalanced classes completely hides missed minority-class frauds.",
              "Wrong: K-Means is unsupervised clustering and does not use `min_support`.",
              "Wrong: RMSE is for continuous regression targets, not discrete fraud labels.",
            ],
            answer: "A trivial model predicting **\"NOT FRAUD\" for every order** achieves 99.5% Accuracy with **0% Recall**; inspect **Recall, Precision, F1-score, and PR-AUC** (plus check for train-test leakage).",
            explanation:
              "Whenever one class is rare (<5%), Accuracy is dominated by `TN` and becomes blind to `FN` and `FP`—the Accuracy Paradox!",
          },
        ],
      },

      // ----------------------------------------------------------------------
      // 11. pyr-charts
      // ----------------------------------------------------------------------
      {
        id: "pyr-charts",
        title: "Charts and Graphs (Matplotlib, Seaborn & R ggplot2 — Histogram, Boxplot/IQR Outliers, Scatter, Bar, Line, Heatmap, Pie)",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Data Visualization & EDA",
        phaseAlignment: "Phase I",
        syllabusTags: ["Python & R", "Matplotlib", "Seaborn", "ggplot2", "Boxplot/IQR", "Charts"],
        definition:
          "**Statistical visualization** maps data variables onto visual channels (position, length, color, area) to reveal distributions, skew, outliers, trends, and correlations. Python uses **Matplotlib** (low-level object-oriented canvas) and **Seaborn** (high-level tidy statistical layer). R uses **`ggplot2`**, implementing Leland Wilkinson's **Grammar of Graphics** (`data + aes + geom + facet + theme` layered with **`+`**).",
        whyItExists:
          "Summary statistics alone can deceive—**Anscombe's Quartet** shows four completely different datasets (linear, curved, vertical+outlier, single leverage point) with **identical means, variances, and Pearson `r = 0.816`**! Choosing the exact right chart exposes data bugs, skew, and outliers before modeling.",
        howItWorks:
          "### 1. API Mental Models: Matplotlib, Seaborn & `ggplot2`\n" +
          "- **Matplotlib OO API (Preferred)**: `fig, ax = plt.subplots()` — `Figure` is the outer canvas, `Axes` is one subplot. Cleanly handles multi-panel layouts unlike stateful `plt.plot()`.\n" +
          "- **Seaborn**: Built on Matplotlib; consumes **tidy/long DataFrames** directly (`sns.boxplot(data=df, x='sector', y='ret', hue='exch')`).\n" +
          "- **R `ggplot2` Grammar of Graphics**:\n" +
          "  - `ggplot(data, aes(x, y, color = grp)) + geom_point() + facet_wrap(~grp) + theme_minimal()`\n" +
          "  - **TRAP #1**: Combine `ggplot2` layers with **`+`**, NEVER with `|>` or `%>%`! (Pipes feed the dataframe *into* `ggplot()`, then `+` adds layers!)\n" +
          "  - **TRAP #2 (`aes()` Constant Trap)**: Writing **`aes(color = \"blue\")`** maps the literal string `\"blue\"` as a category and plots **salmon-red bars** with a legend saying `\"blue\"`! Set fixed colors **OUTSIDE** `aes()`: `geom_point(color = \"blue\")`!\n\n" +
          "### 2. Core Chart Selection Rules\n" +
          "- **Histogram**: 1 **continuous** variable → distribution, modality, skew. **Bars touch** (continuous bins!); **sensitive to bin width**.\n" +
          "- **Bar Chart / Countplot**: **categorical** x-axis vs count/aggregate → **gaps between bars** (discrete categories!). Start y-axis at **0** so bar lengths aren't distorted!\n" +
          "- **Boxplot**: 5-number summary across 1 or more groups — **`Min non-outlier whisker, Q1 (25%), Median Q2 (50%), Q3 (75%), Max non-outlier whisker`**. **`IQR = Q3 − Q1`**. Tukey **mild outlier fences**:\n" +
          "  - `Lower Fence = Q1 − 1.5 × IQR`\n" +
          "  - `Upper Fence = Q3 + 1.5 × IQR` *(Extreme outliers lie beyond `±3 × IQR`!)*\n" +
          "  - **Whisker Rule (Exam Trap!)**: Whiskers stop at the **furthest *actual observation* inside the fence**, NOT at the fence number itself!\n" +
          "- **Scatter Plot**: 2 **continuous** variables → linearity, clusters, heteroscedasticity, outliers (add `hue`/color for 3rd categorical dim, size for bubble chart).\n" +
          "- **Line Chart**: Ordered continuous x-axis (especially **time series** trends). Never connect unrelated unordered categories with a line!\n" +
          "- **Heatmap**: 2D matrix (correlation matrix, confusion matrix, pivot table) encoded via color intensity (`vmin=-1, vmax=1`, diverging palette centered at 0 for correlations!).\n" +
          "- **Pie Chart**: Part-to-whole composition with **≤ 5–6 non-overlapping positive categories summing to 100%**. Humans judge bar **lengths** far more accurately than slice **angles/areas** → prefer horizontal bar chart for close values or >6 slices!\n\n" +
          "### 3. Reading Skewness & Misleading Chart Traps\n" +
          "- **Right (Positive) Skew** (long tail toward high values, e.g., income/returns): **`Mean > Median > Mode`**.\n" +
          "- **Left (Negative) Skew** (long tail toward low values): **`Mean < Median < Mode`**.\n" +
          "- **Symmetric (Normal)**: **`Mean ≈ Median ≈ Mode`**.\n" +
          "- **Deceptive Visuals**: Truncated y-axis on bar charts exaggerates tiny diffs; 3D pies distort slice perspective; dual y-axes imply spurious correlation; correlation ≠ causation!",
        keyDetails: [
          "**Histogram vs Bar Chart**: Histogram = **continuous** variable, **touching** bars, bin-width sensitive. Bar chart = **discrete** categories, **gaps** between bars, y-axis MUST start at 0.",
          "**Tukey IQR Fences**: `IQR = Q3 − Q1`; outliers lie below **`Q1 − 1.5·IQR`** or above **`Q3 + 1.5·IQR`**.",
          "**Boxplot Whisker Rule**: Whiskers extend only to the **furthest actual data point inside the fence**—NOT to the calculated fence value!",
          "**Skewness Rule**: Right-skew → **`Mean > Median > Mode`**; Left-skew → **`Mean < Median < Mode`** (mean gets pulled toward the long tail!).",
          "**`ggplot2` Two Classic Traps**: Join layers with **`+`** (not `|>`), and put fixed styles (`color = \"red\"`) **outside** `aes()`!",
          "**Pie Chart Limits**: Use only for ≤ 5–6 mutually exclusive shares summing to 100%; never for comparing close percentages or multi-time-point trends.",
          "**Anscombe's Quartet Lesson**: Always plot a scatter chart—identical `mean`, `var`, and Pearson `r` can hide curves or single extreme outliers!",
        ],
        workedExample: {
          title: "Computing Boxplot Five-Number Summary, IQR Fences & Skewness",
          scenario:
            "Given sorted daily return scores (`n = 10`): **`[2, 4, 5, 6, 7, 8, 9, 10, 12, 35]`**.\n" +
            "Using standard linear interpolation (R default `quantile(..., type=7)` and NumPy/Pandas default), compute `Q1, Q2, Q3, IQR`, Lower/Upper fences, outliers, exact whisker endpoints, and skew direction.",
          expectedOutcome:
            "- `Q1 = 5.25`, `Median (Q2) = 7.5`, `Q3 = 9.75` → **`IQR = 9.75 − 5.25 = 4.5`**\n" +
            "- `Lower Fence = 5.25 − 1.5(4.5) = -1.5` → lower whisker stops at **`2`** (actual min ≥ -1.5)\n" +
            "- `Upper Fence = 9.75 + 1.5(4.5) = 16.5` → **`35 > 16.5` is an OUTLIER**! Upper whisker stops at **`12`** (NOT `16.5`!)\n" +
            "- `Mean = 98/10 = 9.8 > Median = 7.5` → **right-skewed (positively skewed)** pulled up by outlier `35`!",
        },
        visual: {
          title: "Boxplot Anatomy & Tukey IQR Outlier Fences (`[2, 4, 5, 6, 7, 8, 9, 10, 12, 35]`)",
          caption: "The upper whisker stops at actual observation 12 (NOT fence 16.5); value 35 plots separately as an outlier dot.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "LF = -1.5", value: "Q1−1.5·IQR", address: "fence", highlight: "dim" },
              { index: "Whisker Low", value: "2", address: "actual min", highlight: "accent" },
              { index: "Q1 (25%)", value: "5.25", address: "box start", highlight: "success" },
              { index: "Median Q2", value: "7.5", address: "50% line", highlight: "success" },
              { index: "Q3 (75%)", value: "9.75", address: "box end", highlight: "success" },
              { index: "Whisker High", value: "12", address: "≤ 16.5!", highlight: "accent" },
              { index: "UF = 16.5", value: "Q3+1.5·IQR", address: "fence", highlight: "dim" },
              { index: "Outlier!", value: "35 ●", address: "> UF", highlight: "warn" },
            ],
            pointers: [
              { label: "Actual max inside UF (NOT 16.5!)", cellIndex: 5, color: "accent" },
              { label: "Pulled Mean=9.8 > Median=7.5", cellIndex: 7, color: "warn" },
            ],
            bracket: { from: 2, to: 4, label: "IQR Box = Q3 − Q1 = 4.5 (middle 50% of data)" },
          },
          components: [
            { label: "Central Box (Q1–Q3)", desc: "Spans the middle 50% of observations; height/width equals IQR." },
            { label: "Whiskers", desc: "Extend to the most extreme *real data points* within [LF, UF]—never past actual points." },
            { label: "Outlier Dots", desc: "Any point < Q1 − 1.5·IQR or > Q3 + 1.5·IQR is drawn individually." },
          ],
          walkthroughSteps: [
            "Sort values and compute Q1 = 5.25, Q2 = 7.5, Q3 = 9.75 → IQR = 4.5.",
            "Compute fences: LF = 5.25 − 6.75 = -1.5; UF = 9.75 + 6.75 = 16.5.",
            "Mark 35 (> 16.5) as an outlier point beyond the upper whisker.",
            "Draw upper whisker at 12 (largest observation ≤ 16.5) and lower whisker at 2.",
          ],
        },
        extraVisuals: [
          {
            title: "Chart Selection Decision Matrix (Variable Types × Analytical Goal)",
            caption: "Pick the exact chart matching variable cardinality, continuity, and comparison objective.",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["1 Continuous", "1 Cat + 1 Cont", "2 Continuous", "Time + Cont", "2D Matrix / Corr", "Part-to-Whole (≤5)"],
              colHeaders: ["Best Chart", "Seaborn / Matplotlib", "R ggplot2 Geom", "Avoid / Trap"],
              cells: [
                [{ value: "Histogram / KDE", highlight: "success" }, { value: "sns.histplot()", highlight: "accent" }, { value: "geom_histogram()", highlight: "accent" }, { value: "Bad bin width", highlight: "warn" }],
                [{ value: "Boxplot / Bar", highlight: "success" }, { value: "sns.boxplot()", highlight: "accent" }, { value: "geom_boxplot()", highlight: "accent" }, { value: "Bar y-axis ≠ 0", highlight: "warn" }],
                [{ value: "Scatter Plot", highlight: "success" }, { value: "sns.scatterplot()", highlight: "accent" }, { value: "geom_point()", highlight: "accent" }, { value: "Pearson r misses curves", highlight: "warn" }],
                [{ value: "Line Chart", highlight: "success" }, { value: "ax.plot()", highlight: "accent" }, { value: "geom_line()", highlight: "accent" }, { value: "Unordered x-axis", highlight: "warn" }],
                [{ value: "Heatmap", highlight: "success" }, { value: "sns.heatmap(annot=True)", highlight: "accent" }, { value: "geom_tile()", highlight: "accent" }, { value: "Non-diverging cmap", highlight: "warn" }],
                [{ value: "Bar / Pie (≤5)", highlight: "success" }, { value: "ax.pie() / barh()", highlight: "accent" }, { value: "geom_col() / coord_polar", highlight: "accent" }, { value: "3D pie / >6 slices", highlight: "warn" }],
              ],
            },
            components: [
              { label: "Continuity Check", desc: "Continuous = Histogram/Scatter/Line; Categorical = Bar/Boxplot/Countplot." },
              { label: "Perceptual Accuracy", desc: "Position > Length > Angle/Area > Color intensity (so Bar beats Pie when values are close)." },
            ],
            walkthroughSteps: [
              "Identify variable types (continuous vs categorical vs time vs matrix).",
              "Match question: distribution → Histogram/Boxplot; relationship → Scatter; trend → Line; matrix → Heatmap.",
              "Verify scales (start bar y-axis at 0; center correlation heatmap at 0).",
            ],
          },
        ],
        comparisonTable: {
          title: "Matplotlib vs Seaborn vs R `ggplot2`",
          headers: ["Aspect", "Matplotlib", "Seaborn", "R `ggplot2`"],
          rows: [
            ["Paradigm", "Low-level OO (`fig, ax`)", "High-level statistical API", "Grammar of Graphics (`+` layers)"],
            ["Input Format", "Arrays / Series / lists", "Tidy/long DataFrame (`hue=`)", "Tidy/long tibble (`aes()`)"],
            ["Add Layer", "Call `ax.plot()`, `ax.set_*()`", "Passes `ax=` or returns `FacetGrid`", "Add layers with **`+`** (NOT `|>`)!"],
            ["Fixed Color", "`color='navy'`", "`color='navy'`", "`geom_point(color='navy')` (**outside `aes()`**!)"],
            ["Small Multiples", "`plt.subplots(nrows, ncols)`", "`sns.relplot(col='grp')`", "`+ facet_wrap(~grp)`"],
            ["Save Output", "`fig.savefig('p.png', dpi=300)`", "`fig.savefig(...)`", "`ggsave('p.png', width=7, height=4)`"],
          ],
        },
        examples: [
          {
            title: "Python: Tukey IQR Outlier Check + Matplotlib OO & Seaborn Chart Blueprint",
            description: "Computes exact Boxplot quartiles, IQR fences, skew (`Mean > Median`), and builds a clean 2-panel Matplotlib/Seaborn figure spec.",
            language: "python",
            code:
              "import numpy as np\n\n" +
              "returns = np.array([2, 4, 5, 6, 7, 8, 9, 10, 12, 35])\n" +
              "q1, q2, q3 = np.percentile(returns, [25, 50, 75])  # linear interpolation\n" +
              "iqr = q3 - q1\n" +
              "lf, uf = q1 - 1.5 * iqr, q3 + 1.5 * iqr\n" +
              "outliers = returns[(returns < lf) | (returns > uf)]\n" +
              "hi_whisker = returns[returns <= uf].max()\n" +
              "print(f\"Q1={q1}, Med={q2}, Q3={q3}, IQR={iqr}\")\n" +
              "print(f\"LF={lf}, UF={uf}, outliers={outliers.tolist()}, upper_whisker={hi_whisker}\")\n" +
              "print(f\"Mean={returns.mean():.1f} > Med={q2:.1f} -> right-skewed!\")\n\n" +
              "# Matplotlib OO + Seaborn plotting pattern (requires matplotlib/seaborn):\n" +
              "# import matplotlib.pyplot as plt, seaborn as sns\n" +
              "# fig, axes = plt.subplots(1, 2, figsize=(9, 4))\n" +
              "# sns.histplot(returns, bins=6, kde=True, ax=axes[0])\n" +
              "# sns.boxplot(x=returns, ax=axes[1])\n" +
              "# fig.tight_layout(); fig.savefig('returns_eda.png', dpi=300)\n",
            output:
              "Q1=5.25, Med=7.5, Q3=9.75, IQR=4.5\n" +
              "LF=-1.5, UF=16.5, outliers=[35], upper_whisker=12\n" +
              "Mean=9.8 > Med=7.5 -> right-skewed!",
          },
          {
            title: "R (`ggplot2`): IQR Summary & Layered Grammar of Graphics (Avoiding `+` and `aes()` Traps)",
            description: "Computes matching R `quantile(..., type=7)` IQR outlier fences and builds a faceted `ggplot2` chart with proper `+` layering and fixed color outside `aes()`.",
            language: "r",
            code:
              "returns <- c(2, 4, 5, 6, 7, 8, 9, 10, 12, 35)\n" +
              "qs <- quantile(returns, probs = c(0.25, 0.50, 0.75))  # type = 7 default\n" +
              "iqr_val <- IQR(returns)\n" +
              "lf <- qs[1] - 1.5 * iqr_val; uf <- qs[3] + 1.5 * iqr_val\n" +
              "cat(sprintf(\"Q1=%.2f, Med=%.1f, Q3=%.2f, IQR=%.1f\\n\", qs[1], qs[2], qs[3], iqr_val))\n" +
              "cat(sprintf(\"LF=%.1f, UF=%.1f, outliers=%s, upper_whisker=%d\\n\",\n" +
              "            lf, uf, paste(returns[returns < lf | returns > uf], collapse=\",\"),\n" +
              "            max(returns[returns <= uf])))\n" +
              "cat(sprintf(\"Mean=%.1f > Med=%.1f -> right-skewed!\\n\", mean(returns), median(returns)))\n\n" +
              "# ggplot2 layered Grammar of Graphics (use +, NOT |> between layers!)\n" +
              "# library(ggplot2)\n" +
              "# df <- data.frame(ret = returns, grp = \"Daily\")\n" +
              "# ggplot(df, aes(x = grp, y = ret)) +\n" +
              "#   geom_boxplot(fill = \"steelblue\", outlier.color = \"red\") +  # fixed color OUTSIDE aes()!\n" +
              "#   labs(title = \"Daily Return Distribution\", y = \"Return (%)\") +\n" +
              "#   theme_minimal()\n",
            output:
              "Q1=5.25, Med=7.5, Q3=9.75, IQR=4.5\n" +
              "LF=-1.5, UF=16.5, outliers=35, upper_whisker=12\n" +
              "Mean=9.8 > Med=7.5 -> right-skewed!",
          },
        ],
        prosCons: {
          advantages: [
            "Exposes non-linear curves, clusters, bimodal peaks, and extreme outliers missed by summary stats (Anscombe's Quartet).",
            "Seaborn & `ggplot2` enforce tidy-data mappings, legends, and small-multiple faceting cleanly.",
            "Matplotlib OO API grants pixel-level publication control.",
          ],
          disadvantages: [
            "Static charts struggle with millions of overplotted scatter points (use hexbin / alpha transparency / sampling).",
            "Poorly chosen bin widths, truncated y-axes, or 3D pie charts actively mislead decision makers.",
          ],
          useCases: [
            "EDA before modeling (histograms + boxplots for skew/outliers, heatmaps for multicollinearity).",
            "Surveillance dashboards (time-series line charts for abnormal volume spikes, scatter plots for pump-and-dump clusters).",
          ],
        },
        examPoints: [
          "**Boxplot IQR fences**: `Q1 − 1.5·IQR` and `Q3 + 1.5·IQR`; whiskers stop at the **furthest actual point inside the fence**!",
          "**Skewness**: Right/Positive skew → **`Mean > Median > Mode`**; Left/Negative skew → **`Mean < Median < Mode`**.",
          "**Histogram (continuous, touching bars)** vs **Bar chart (categorical, gaps, y-axis from 0)**.",
          "**`ggplot2` traps**: Layers combine with **`+`** (NOT `|>` / `%>%`); literal colors go **outside `aes()`**!",
          "**Pie chart rule**: ≤ 5–6 non-overlapping categories summing to 100%; prefer horizontal bar chart for close comparisons.",
          "**Anscombe's Quartet**: Identical mean, variance, and Pearson `r` can describe wildly different scatter plots—always visualize!",
        ],
        quickRevision: [
          {
            id: "pyr-charts-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Boxplot Tukey IQR & Whiskers",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "A dataset has `Q1 = 20`, `Q3 = 40`, minimum value `5`, second-highest value `62`, and maximum value `85`. In a standard Tukey boxplot, is `85` an outlier, and where does the **upper whisker** end?",
            options: [
              "Not an outlier; upper whisker ends at `85`.",
              "Outlier (`> 70`); upper whisker ends at **`62`** (largest actual point ≤ `70`).",
              "Outlier (`> 70`); upper whisker ends at **`70`** (the fence).",
              "Outlier (`> 60`); upper whisker ends at `40`.",
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Wrong: `IQR = 40 - 20 = 20`, so Upper Fence = `40 + 1.5 × 20 = 70`; `85 > 70` is clearly an outlier.",
              "Correct: `UF = 40 + 1.5(20) = 70`. Because `85 > 70`, `85` is plotted as an outlier dot and the upper whisker stops at the highest non-outlier value **`62`**.",
              "Wrong: a classic exam trap! Boxplot whiskers **never** float at the calculated fence—they stop at the furthest *real observation* inside the fence.",
              "Wrong: Tukey fences use `1.5 × IQR` (`30`), not `1.0 × IQR` (`20`).",
            ],
            answer: "Outlier (`> 70`); upper whisker ends at **`62`** (largest actual point ≤ `70`).",
            explanation:
              "Always remember the 2-step Tukey rule: (1) compute `Q3 + 1.5·IQR`, (2) snap the whisker inward to the **largest actual data point** `≤` that fence.",
          },
          {
            id: "pyr-charts-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Reading Skewness",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A histogram of startup employee salaries shows a **long right tail** caused by a few executive packages. Which inequality holds?",
            options: [
              "`Mean < Median < Mode`",
              "`Mean ≈ Median ≈ Mode`",
              "`Mean > Median > Mode` (positively / right-skewed)",
              "`Median > Mean > Mode`",
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Wrong: `Mean < Median < Mode` describes a **left-skewed** (negatively skewed) distribution.",
              "Wrong: equality holds only for symmetric unimodal distributions (like a Normal curve).",
              "Correct: extreme high values drag the arithmetic **Mean** far to the right, while the **Median** (50th percentile) stays near the bulk and **Mode** sits at the peak → `Mean > Median > Mode`.",
              "Wrong: the median is resistant to extreme right-tail outliers and lies *below* the mean.",
            ],
            answer: "`Mean > Median > Mode` (positively / right-skewed)",
            explanation:
              "Shortcut: the **Mean chases the tail**! Right tail → Mean is greatest (use Median/IQR for skewed salaries!).",
          },
          {
            id: "pyr-charts-q3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Choosing the Right Chart",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You want to visualize (1) the **distribution** of daily order sizes (continuous) and (2) the **correlation** between `20` numeric features simultaneously. Which chart pair is optimal?",
            options: [
              "Pie chart and Line chart",
              "Box plot and 3D Pie chart",
              "Bar chart with gaps and Pie chart",
              "**Histogram** (distribution) and **Correlation Heatmap** (`20×20` diverging palette centered at 0)",
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Wrong: pie charts cannot show continuous distributions, and line charts distort unordered feature pairs.",
              "Wrong: 3D pie charts distort angles and are never suited for correlation matrices.",
              "Wrong: bar charts with gaps are for discrete categories, not continuous binning, and pie charts cannot display 20×20 correlations.",
              "Correct: a Histogram reveals shape/modality/skew of 1 continuous variable; a Heatmap (`sns.heatmap(df.corr(), annot=True, center=0)`) summarizes all `20×20` pairwise correlations compactly.",
            ],
            answer: "**Histogram** (distribution) and **Correlation Heatmap** (`20×20` diverging palette centered at 0)",
            explanation:
              "Match the chart directly to variable dimensionality: 1 continuous → Histogram/Boxplot; 2 continuous → Scatter; many pairwise correlations → diverging Heatmap.",
          },
          {
            id: "pyr-charts-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "ggplot2 + Operator & aes() Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An R user runs the `ggplot2` snippet below and gets an error plus (even after fixing the error) **salmon-red points labeled `\"blue\"` in a legend**. What are the two bugs?",
            codeSnippet: {
              language: "r",
              code: "ggplot(df, aes(x = price, y = vol)) |>\n  geom_point(aes(color = \"blue\"))",
            },
            options: [
              "Use **`+`** (NOT `|>`) to add `geom_point()` layers, AND move **`color = \"blue\"` outside `aes()`** (`geom_point(color = \"blue\")`).",
              "Replace `ggplot()` with `plot()`, and wrap `price` in quotes.",
              "Change `geom_point()` to `geom_bar()` and keep `\"blue\"` inside `aes()`.",
              "`ggplot2` does not support the color `\"blue\"`.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `|>` tries to pass the ggplot object as the 1st `mapping` argument of `geom_point()` (error!), and `aes(color = \"blue\")` treats `\"blue\"` as a 1-level categorical variable (default palette #1 = salmon-red!).",
              "Wrong: `ggplot()` is valid and column names inside `aes()` must be unquoted symbols.",
              "Wrong: `geom_bar()` is wrong for `(price, vol)` scatter plots and still causes the legend bug.",
              "Wrong: `\"blue\"` is a standard named R color when placed outside `aes()`.",
            ],
            answer: "Use **`+`** (NOT `|>`) to add `geom_point()` layers, AND move **`color = \"blue\"` outside `aes()`** (`geom_point(color = \"blue\")`).",
            explanation:
              "Rule of thumb in `ggplot2`: **`aes()` maps data *columns* to visual properties**; fixed constants (`color`, `size`, `alpha`) always go **outside `aes()`**!",
          },
          {
            id: "pyr-charts-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Anscombe's Quartet & Pearson r",
            sourceLabel: "Practice (Exam-Pattern)",
            question:
              "**Assertion (A)**: Two datasets can share identical `mean`, `variance`, regression line, and Pearson correlation `r = 0.816` yet represent completely different patterns (one linear, one parabolic, one driven by a single outlier).\n" +
              "**Reason (R)**: Pearson's `r` measures only the **linear** strength between two variables and is sensitive to extreme leverage points—always inspect a **scatter plot** before modeling.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false; identical `r` and variance guarantee identical shape.",
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: this is precisely **Anscombe's Quartet** (1973)—proving why scatter visualization is indispensable alongside summary statistics.",
              "Wrong: Pearson `r`'s restriction to linear correlation and sensitivity to outliers directly causes A.",
              "Wrong: Pearson `r` genuinely measures only linear association (a perfect parabola `y = x²` centered at 0 has `r = 0`!).",
              "Wrong: Anscombe's Quartet explicitly disproves this claim.",
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation:
              "Summary statistics compress data into a few scalars; always plot distributions and scatter relationships during exploratory data analysis (EDA).",
          },
        ],
      },
    ],
  },
];
