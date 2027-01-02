import type { CoreCSConcept } from "@/types/core-cs";

export const PYR_CORE_EXTRA2_CONCEPTS: CoreCSConcept[] = [
  // --------------------------------------------------------------------------
  // 1. pyr-r-vectors-lists
  // --------------------------------------------------------------------------
  {
    id: "pyr-r-vectors-lists",
    title: "R Vectors, Factors & Heterogeneous Lists",
    difficulty: "Beginner",
    estimatedReadMins: 12,
    subtopic: "Core Data Structures",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — atomic vector coercion hierarchy, factor levels, and list vs c()" },
      { exam: "RBI", priority: "Moderate", note: "R data types, categorical encoding with factor(), and vector recycling" },
      { exam: "TRE", priority: "Moderate", note: "Homogeneous atomic vectors vs heterogeneous recursive lists in R" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "In **R**, the fundamental 1D data structure is the **atomic vector** (`c()`), which is strictly **homogeneous** (all elements share one mode: `logical < integer < double < character`) and automatically coerces mixed inputs. **Factors** (`factor()`) store categorical data as integer codes paired with a `levels` attribute, while **lists** (`list()`) are **recursive, heterogeneous** containers capable of holding mixed types, functions, and nested vectors of unequal lengths.",
    whyItExists:
      "Statistical computing operates column-wise on homogeneous arrays (vectors) for fast vectorized arithmetic, requires explicit category/ordinal encoding (factors) for regression and ANOVA contrast matrices, and needs flexible containers (lists) to return multi-component model objects (such as `lm()` outputs containing coefficients, residuals, and formulas).",
    workedExample: {
      title: "Implicit Coercion & Factor Underlying Integer Storage",
      scenario:
        "Evaluate `v <- c(TRUE, 2L, 3.5, '4')` and `f <- factor(c('Low', 'High', 'Low'), levels = c('Low', 'Med', 'High'), ordered = TRUE)`. Inspect `typeof(v)`, `typeof(f)`, and `as.numeric(f)`.",
      expectedOutcome:
        "`v` coerces to `'character'` (`c('TRUE', '2', '3.5', '4')`) because `character` sits at the top of R's coercion hierarchy. `typeof(f)` is `'integer'` (stored as codes `1, 3, 1` indexing `levels`), so `as.numeric(f)` yields `1 3 1`.",
    },
    visual: {
      title: "R Coercion Hierarchy, Factor Level Mapping & Recursive Lists",
      caption: "Atomic vectors coerce upward to the most flexible type; factors map integer codes to label levels; lists hold arbitrary objects.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "atomic",
            title: "Atomic Vector c()",
            subtitle: "Strictly Homogeneous",
            items: [
              "logical -> integer -> double -> character",
              "c(TRUE, 5L) -> integer (1, 5)",
              "c(1, 'a') -> character ('1', 'a')",
            ],
            tone: "accent",
          },
          {
            id: "factor",
            title: "Factor factor()",
            subtitle: "Integer Codes + Levels",
            items: [
              "typeof(f) == 'integer'",
              "class(f) == 'factor'",
              "ordered=TRUE enables <, >",
            ],
            tone: "warn",
          },
          {
            id: "rlist",
            title: "List list()",
            subtitle: "Recursive & Heterogeneous",
            items: [
              "Mixes numeric, char, df, fn",
              "Unequal element lengths allowed",
              "Basis of R data.frame",
            ],
            tone: "success",
          },
        ],
        links: [
          { from: "atomic", to: "factor", label: "Adds levels attr" },
          { from: "atomic", to: "rlist", label: "No coercion in list()" },
        ],
      },
      components: [
        { label: "Coercion Ladder", desc: "logical (FALSE=0, TRUE=1) -> integer (L) -> double (numeric) -> character; never coerces downward automatically." },
        { label: "Factor Trap", desc: "Calling as.numeric() directly on a numeric-labeled factor like factor(c('10','20')) returns level indices (1, 2), NOT 10, 20; use as.numeric(as.character(f))." },
        { label: "Vector Recycling", desc: "In element-wise operations on unequal lengths, R repeats the shorter vector (warns if longer length is not a multiple of shorter)." },
      ],
      walkthroughSteps: [
        "Check `typeof(x)` for low-level storage mode (`logical`, `integer`, `double`, `character`, `list`) and `class(x)` for S3 class (`factor`, `data.frame`).",
        "Note that `is.numeric(2L)` and `is.numeric(2.5)` are both `TRUE` in R, whereas `typeof(2)` is `'double'` unless suffixed with `L` (`2L`).",
        "Use `factor(..., levels = ...)` to fix category order and avoid alphabetical default ordering in plots and regressions.",
        "Use `list()` when bundling heterogeneous results or columns of different lengths.",
      ],
    },
    howItWorks:
      "### 1. Atomic Vectors (`c()`)\n" +
      "R has no true scalar type: a single number `5` is a length-1 double vector. The four primary atomic modes are:\n" +
      "- `logical`: `TRUE`, `FALSE`, `NA` (default `NA` is logical)\n" +
      "- `integer`: `1L`, `2L` (`typeof` is `'integer'`)\n" +
      "- `double`: `1`, `3.14` (`typeof` is `'double'`, `class` is `'numeric'`)\n" +
      "- `character`: `'abc'`, `\"xyz\"`\n" +
      "When `c()` combines different atomic types, R applies **implicit coercion** upward along `logical -> integer -> double -> character`.\n\n" +
      "### 2. Vectorization & Recycling Rule\n" +
      "Arithmetic and relational operators (`+`, `*`, `==`, `>`) operate element-wise without explicit loops. If two vectors have unequal lengths (e.g., `c(1, 2, 3, 4) + c(10, 20)`), R **recycles** the shorter vector to `c(10, 20, 10, 20)`, yielding `c(11, 22, 13, 24)`. If the longer length is not an exact multiple of the shorter length, R still recycles and emits a warning.\n\n" +
      "### 3. Factors (`factor()` & `ordered()`)\n" +
      "A factor is an **integer vector** with a `levels` attribute mapping integer codes `1, 2, ...` to character labels. By default, `levels` are sorted alphabetically. Setting `ordered = TRUE` (or `ordered()`) creates an `c('ordered', 'factor')` class supporting `<` and `>` comparisons.\n\n" +
      "### 4. Lists (`list()`)\n" +
      "Lists are **recursive** vectors: each element can be any R object (atomic vector, matrix, function, or another list) with arbitrary length. Calling `unlist()` flattens a list back into an atomic vector (triggering coercion if types differ).",
    keyDetails: [
      "**No Scalars in R**: `length(42)` is `1`; every scalar is a 1-element vector.",
      "**Coercion Order**: `logical < integer < double < character` (and `complex` sits between `double` and `character`).",
      "**`NA` vs `NULL`**: `NA` is a length-1 missing-value placeholder inside a vector (`length(c(1, NA)) == 2`), whereas `NULL` represents an empty/absent object (`length(NULL) == 0`, `c(1, NULL)` has length `1`).",
      "**Factor Conversion Pitfall**: For `f <- factor(c('100', '200'))`, `as.numeric(f)` returns `c(1, 2)`; convert via `as.numeric(as.character(f))` or `as.numeric(levels(f))[f]`.",
      "**Python Contrast**: R's `c()` resembles a typed 1D `numpy.ndarray` (homogeneous, vectorized), whereas R's `list()` resembles a Python `list` or `dict` (heterogeneous, named elements).",
    ],
    formulas: [
      {
        id: "pyr-rvl-f1",
        name: "Vector Recycling Length & Warning Condition",
        formula: "ResultLength = max(n, m); Warning iff max(n, m) mod min(n, m) != 0",
        variables: "n = length(vec1), m = length(vec2), with n, m > 0",
        conditions: "Applies to element-wise binary operations (+, -, *, /, ==) on atomic vectors.",
        example: "c(1, 2, 3) + c(10, 20) -> c(11, 22, 13) with warning since 3 mod 2 = 1 != 0.",
        examApplication: "Output-based R MCQs testing vector recycling results and warning triggers.",
      },
      {
        id: "pyr-rvl-f2",
        name: "Dummy Variable Count for a k-Level Factor",
        formula: "IndicatorColumns = k - 1 (with intercept)",
        variables: "k = length(levels(f))",
        conditions: "Used in R model.matrix(~ f) to avoid the dummy-variable trap (perfect multicollinearity).",
        example: "A 4-level factor ('Q1','Q2','Q3','Q4') generates 3 binary dummy columns with Q1 as reference.",
        examApplication: "Links R factors directly to linear/logistic regression encoding questions.",
      },
    ],
    examples: [
      {
        title: "R: Atomic Coercion, Recycling, Factors & Lists",
        description: "Demonstrates type coercion, recycling, factor storage, and heterogeneous lists in R.",
        language: "r",
        code: `# 1. Implicit coercion: logical -> integer -> double -> character
v_num <- c(TRUE, 5L, 2.5)   # double: c(1.0, 5.0, 2.5)
v_chr <- c(10L, "20")       # character: c("10", "20")
print(typeof(v_num))
print(typeof(v_chr))

# 2. Vector recycling
print(c(1, 2, 3, 4) + c(10, 20))  # 11 22 13 24

# 3. Factor integer codes vs labels
f <- factor(c("100", "200", "100"))
print(typeof(f))                    # "integer"
print(as.numeric(f))                # 1 2 1 (TRAP: level indices!)
print(as.numeric(as.character(f)))  # 100 200 100

# 4. Heterogeneous list
rec <- list(id = 101L, scores = c(88, 92, 95), passed = TRUE)
print(length(rec))`,
        output: `[1] "double"
[1] "character"
[1] 11 22 13 24
[1] "integer"
[1] 1 2 1
[1] 100 200 100
[1] 3`,
      },
      {
        title: "Python Equivalent: NumPy Homogeneous Array vs Python List/Dict",
        description: "Contrasts R's atomic vector coercion with NumPy ndarray upcasting and Python's heterogeneous list.",
        language: "python",
        code: `import numpy as np

# Homogeneous NumPy array upcasts mixed types to string (<U...)
arr = np.array([True, 5, "20"])
print(arr.dtype, arr)

# Python list is heterogeneous like R's list()
py_list = [101, [88, 92, 95], True]
print(type(py_list), len(py_list))`,
        output: `<U21 ['True' '5' '20']
<class 'list'> 3`,
      },
    ],
    prosCons: {
      advantages: [
        "Vectorized atomic operations run in compiled C/Fortran loops, avoiding slow R `for` loops.",
        "Factors enforce valid category domains and automatically generate regression contrast matrices.",
        "Lists cleanly bundle heterogeneous outputs (models, metadata, ragged arrays) without type loss.",
      ],
      disadvantages: [
        "Silent implicit coercion in `c()` can turn numeric columns into character if a single stray string exists.",
        "Silent vector recycling when lengths are multiples can mask shape bugs.",
        "Factor level-index coercion (`as.numeric(f)`) is a notorious source of silent data corruption.",
      ],
      useCases: [
        "Atomic vectors: numeric time series, vectorized math, boolean masks.",
        "Factors: categorical predictors in `lm()`/`glm()`, ordered survey ratings, grouped `ggplot2` axes.",
        "Lists: model fit objects, JSON-like nested records, unequal-length group splits (`split()`).",
      ],
    },
    examPoints: [
      "`c(TRUE, 2L, 3.5)` produces a `double` vector `c(1, 2, 3.5)`; adding any string coerces the entire vector to `character`.",
      "`typeof(factor(c('a', 'b')))` is `'integer'`, while `class()` is `'factor'`.",
      "`NA` occupies a slot in a vector (`length(c(1, NA)) == 2`); `NULL` vanishes inside `c()` (`length(c(1, NULL)) == 1`).",
      "Always convert numeric-looking factors via `as.numeric(as.character(f))`, never `as.numeric(f)`.",
    ],
    relatedConceptIds: ["pyr-r-indexing", "pyr-r-dplyr", "pyr-lists", "pyr-dicts-sets"],
    quickRevision: [
      {
        id: "pyr-rvl-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "What is the result of `typeof(c(FALSE, 3L, 4.5, '9'))` in R?",
        options: ["'double'", "'integer'", "'character'", "'list'"],
        correctOptionIndex: 2,
        answer: "'character'",
        explanation: "R's atomic coercion hierarchy is logical < integer < double < character. Including '9' forces all elements to character.",
      },
      {
        id: "pyr-rvl-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "Given `f <- factor(c('10', '20', '10'))`, what does `as.numeric(f)` return?",
        options: ["10 20 10", "1 2 1", "0 1 0", "Error: cannot coerce factor"],
        correctOptionIndex: 1,
        answer: "1 2 1",
        explanation: "Factors are stored internally as integer codes indexing `levels` ('10' -> 1, '20' -> 2). Calling `as.numeric(f)` returns those internal codes, not the label values.",
      },
      {
        id: "pyr-rvl-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "Which statement accurately distinguishes `NA` from `NULL` in R?",
        options: [
          "NA has length 0 and vanishes in c(); NULL has length 1",
          "NA represents a missing value of length 1 inside a vector; NULL represents an empty/absent object of length 0",
          "Both NA and NULL have length 1 and coerce vectors to character",
          "NULL can only exist inside atomic numeric vectors",
        ],
        correctOptionIndex: 1,
        answer: "NA represents a missing value of length 1 inside a vector; NULL represents an empty/absent object of length 0",
        explanation: "`length(NA)` is 1 (`c(1, NA)` has length 2), whereas `length(NULL)` is 0 (`c(1, NULL)` has length 1).",
      },
      {
        id: "pyr-rvl-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Core Data Structures",
        question: "What does `c(1, 2, 3, 4) + c(10, 20)` evaluate to in R?",
        options: ["11 22 3 4", "11 22 13 24", "Error: non-conformable arrays", "11 22 NA NA"],
        correctOptionIndex: 1,
        answer: "11 22 13 24",
        explanation: "R recycles the shorter vector `c(10, 20)` to `c(10, 20, 10, 20)` and adds element-wise without a warning since 4 is a multiple of 2.",
      },
      {
        id: "pyr-rvl-q5",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "Which R data structure allows storing a numeric vector of length 5, a character scalar, and a function together without type coercion?",
        options: ["Atomic vector c()", "Matrix matrix()", "Factor factor()", "List list()"],
        correctOptionIndex: 3,
        answer: "List list()",
        explanation: "Lists are recursive, heterogeneous containers in R; `c()` and `matrix()` are atomic and coerce all elements to a single type.",
      },
      {
        id: "pyr-rvl-q6",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Core Data Structures",
        question: "What is the underlying storage type reported by `typeof(factor(c('A', 'B')))` in R?",
        options: ["'character'", "'factor'", "'integer'", "'double'"],
        correctOptionIndex: 2,
        answer: "'integer'",
        explanation: "`class()` returns `'factor'`, whereas the low-level storage mode `typeof()` is `'integer'`.",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 2. pyr-r-indexing
  // --------------------------------------------------------------------------
  {
    id: "pyr-r-indexing",
    title: "R 1-Based Indexing & Negative Exclusion",
    difficulty: "Beginner",
    estimatedReadMins: 11,
    subtopic: "Indexing & Slicing",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — 1-based inclusive slicing, negative index exclusion vs Python negative wrap-around" },
      { exam: "RBI", priority: "High", note: "R [ vs [[ vs $ list/data.frame extraction traps" },
      { exam: "TRE", priority: "Moderate", note: "Boolean masking and drop=FALSE in R matrices/data.frames" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "Unlike Python's 0-based half-open indexing (`[start:stop)`), **R uses 1-based inclusive indexing** (`x[1]` is the first element; `x[1:3]` includes index 3) and interprets **negative integers as exclusion** (`x[-1]` drops the first element rather than selecting the last). For recursive objects (`list`, `data.frame`), **`[` preserves the container** (returning a sublist), whereas **`[[` and `$` extract a single element**.",
    whyItExists:
      "Mathematical and statistical notation indexes vectors starting at `x_1, x_2, ..., x_n`, making 1-based inclusive ranges natural for statisticians. Negative exclusion lets analysts drop header rows, outlier indices, or ID columns cleanly in one expression, while `[` vs `[[` distinguishes subsetting a container from unwrapping its payload.",
    workedExample: {
      title: "Python vs R Indexing on x = [10, 20, 30, 40]",
      scenario:
        "Compare `x[-1]` and `x[1:3]` in Python (`x = [10, 20, 30, 40]`) vs R (`x <- c(10, 20, 30, 40)`).",
      expectedOutcome:
        "In Python: `x[-1]` is `40` (last element) and `x[1:3]` is `[20, 30]` (indices 1, 2). In R: `x[-1]` is `c(20, 30, 40)` (excludes 1st element) and `x[1:3]` is `c(10, 20, 30)` (1-based, both endpoints included).",
    },
    visual: {
      title: "R 1-Based Inclusive Indexing, Negative Exclusion & List Extraction",
      caption: "R indexes from 1, includes both slice endpoints, drops elements on negative indices, and separates [ (sublist) from [[ (element).",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "R[1] / -4", value: "10", highlight: "dim" },
          { index: "R[2] / -3", value: "20", highlight: "accent" },
          { index: "R[3] / -2", value: "30", highlight: "accent" },
          { index: "R[4] / -1", value: "40", highlight: "success" },
        ],
        pointers: [
          { label: "R: x[1] = 10", cellIndex: 0, color: "warn" },
          { label: "R: x[-1] drops idx 1", cellIndex: 0, color: "warn" },
          { label: "Py: x[-1] = 40", cellIndex: 3, color: "success" },
        ],
        bracket: { from: 0, to: 2, label: "R: x[1:3] = 10, 20, 30 (inclusive)" },
      },
      components: [
        { label: "Positive & Negative Mixing Rule", desc: "R forbids mixing positive and negative integers in one index vector (e.g., x[c(1, -2)] throws an error)." },
        { label: "Zero Index Behavior", desc: "x[0] does NOT error in R—it returns an empty vector of the same type (e.g., numeric(0))." },
        { label: "[ vs [[ on Lists", desc: "For L <- list(a = 1:3, b = 'x'): L[1] returns a length-1 list; L[[1]] and L$a return the vector 1:3." },
      ],
      walkthroughSteps: [
        "Use positive integer vectors `x[c(1, 3)]` to select positions 1 and 3 (duplicates allowed: `x[c(1, 1)]`).",
        "Use negative integer vectors `x[-c(1, 4)]` to exclude positions 1 and 4.",
        "Use logical vectors `x[x > 15]` for conditional filtering (note: `NA` in a logical mask produces `NA` in output; `which(x > 15)` drops `NA`s).",
        "Use `df[, 'col', drop = FALSE]` when subsetting a single column of a `data.frame` or `matrix` to prevent R from collapsing it to a 1D vector.",
      ],
    },
    howItWorks:
      "### 1. Five Ways to Index an R Vector\n" +
      "1. **Positive integers**: `x[c(2, 4)]` selects 2nd and 4th elements (1-based).\n" +
      "2. **Negative integers**: `x[-2]` returns all elements *except* the 2nd. Cannot mix positive and negative indices in the same vector.\n" +
      "3. **Logical (Boolean) mask**: `x[c(TRUE, FALSE, TRUE, FALSE)]`. Shorter logical masks are **recycled** (e.g., `x[c(TRUE, FALSE)]` selects odd positions).\n" +
      "4. **Character names**: `x['age']` matches named elements.\n" +
      "5. **Empty index**: `x[]` returns the whole vector (useful for in-place replacement `x[] <- 0` while preserving attributes).\n\n" +
      "### 2. List & Data Frame Extraction: `[` vs `[[` vs `$`\n" +
      "- `L[1]` or `L['a']`: returns a **list** containing the selected slice (preserves container).\n" +
      "- `L[[1]]` or `L[['a']]`: unwraps and returns the **actual object** at that position (can only extract one element).\n" +
      "- `L$a`: shorthand for `L[['a']]` (note: `$` performs **partial matching** on lists by default, whereas `[[` requires exact match).\n\n" +
      "### 3. 2D Indexing (`matrix` and `data.frame`)\n" +
      "`df[rows, cols]` selects rows and columns. Omitting `rows` (`df[, 1]`) selects all rows. By default, selecting a single column or row (`df[, 1]`) simplifies (`drop = TRUE`) to a 1D vector; pass `df[, 1, drop = FALSE]` to keep a 2D `data.frame` (tibbles default to `drop = FALSE`).",
    keyDetails: [
      "**1-Based Inclusive**: `x[1:3]` returns 3 elements (`1, 2, 3`), whereas Python `x[1:3]` returns 2 elements (`1, 2`).",
      "**Negative Exclusion**: In R, `x[-1]` removes element 1; in Python, `x[-1]` returns the last element.",
      "**Out-of-Bounds & Zero**: `x[0]` returns `numeric(0)` (empty), `x[100]` returns `NA` (no `IndexError` for atomic vectors).",
      "**`NA` in Logical Masks**: `x[c(TRUE, NA)]` inserts `NA` at the `NA` position; wrap with `which()` (`x[which(cond)]`) to ignore `NA`s.",
      "**`drop = FALSE` Guard**: Base `data.frame` single-column subset `df[, 'col']` returns a vector, while `df['col']` (list-style) or `df[, 'col', drop = FALSE]` returns a `data.frame`.",
    ],
    formulas: [
      {
        id: "pyr-ri-f1",
        name: "Slice Length: R [a:b] vs Python [a:b]",
        formula: "Len_R(a:b) = b - a + 1 (for 1 <= a <= b) ; Len_Py(a:b) = b - a (for 0 <= a <= b)",
        variables: "a = start index, b = end index",
        conditions: "R slices are closed [a, b] and 1-based; Python slices are half-open [a, b) and 0-based.",
        example: "x[2:4] in R has length 4 - 2 + 1 = 3 elements; x[2:4] in Python has length 4 - 2 = 2 elements.",
        examApplication: "Frequent cross-language output-tracing question comparing R and Python slicing.",
      },
    ],
    examples: [
      {
        title: "R: 1-Based Slicing, Negative Exclusion & [ vs [[",
        description: "Shows inclusive ranges, negative exclusion, logical recycling, and list extraction.",
        language: "r",
        code: `x <- c(10, 20, 30, 40)
print(x[1:3])             # 10 20 30 (inclusive)
print(x[-1])              # 20 30 40 (drops 1st)
print(x[c(TRUE, FALSE)])  # 10 30 (logical mask recycled)
print(x[0])               # numeric(0)

L <- list(nums = c(5, 6), tag = "ok")
print(class(L[1]))        # "list"
print(class(L[[1]]))      # "numeric"`,
        output: `[1] 10 20 30
[1] 20 30 40
[1] 10 30
numeric(0)
[1] "list"
[1] "numeric"`,
      },
      {
        title: "Python Contrast: 0-Based Half-Open & Negative Wrap-Around",
        description: "Same operations in Python showing the exact semantic differences.",
        language: "python",
        code: `x = [10, 20, 30, 40]
print(x[1:3])   # [20, 30] (0-based, 3 excluded)
print(x[-1])    # 40 (last element, NOT exclusion)
print(x[1:])    # [20, 30, 40] (equivalent to R x[-1])`,
        output: `[20, 30]
40
[20, 30, 40]`,
      },
    ],
    prosCons: {
      advantages: [
        "1-based inclusive indexing aligns with mathematical vector/matrix notation (`A[1, 1]`).",
        "Negative indexing makes dropping columns or rows concise (`df[, -1]`).",
        "Logical recycling (`x[c(TRUE, FALSE)]`) simplifies alternating element selection.",
      ],
      disadvantages: [
        "Mixing positive and negative indices throws an error.",
        "Silent `NA` propagation in logical masks and `drop = TRUE` collapse on 1-column `data.frame` slices cause subtle bugs.",
        "Switching between Python (`0`-based, `-1` = last) and R (`1`-based, `-1` = drop first) is error-prone.",
      ],
      useCases: [
        "Dropping ID or target columns: `X <- df[, -ncol(df)]`.",
        "Unwrapping nested model results: `fit[['coefficients']]` or `fit$coefficients`.",
        "Conditional filtering with NA safety: `x[which(x > 0)]`.",
      ],
    },
    examPoints: [
      "In R, `x[-1]` **excludes** the 1st element; in Python, `x[-1]` **selects** the last element.",
      "R's `x[1:3]` returns 3 elements (`x[1], x[2], x[3]`); Python's `x[1:3]` returns 2 elements (`x[1], x[2]`).",
      "For a list `L`, `L[1]` returns a **list**, whereas `L[[1]]` returns the **element** inside slot 1.",
      "Mixing positive and negative indices (`x[c(1, -2)]`) is illegal in R; `x[0]` returns an empty vector of the same mode.",
    ],
    relatedConceptIds: ["pyr-r-vectors-lists", "pyr-r-dplyr", "pyr-slicing"],
    quickRevision: [
      {
        id: "pyr-ri-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Indexing & Slicing",
        question: "Given `x <- c(10, 20, 30, 40)` in R, what does `x[-2]` return?",
        options: ["30", "10 30 40", "20 30 40", "Error: negative index"],
        correctOptionIndex: 1,
        answer: "10 30 40",
        explanation: "Negative indices in R exclude the specified position(s); `x[-2]` drops the 2nd element (20) and returns `10 30 40`.",
      },
      {
        id: "pyr-ri-q2",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Indexing & Slicing",
        question: "How many elements are returned by `x[1:3]` in R versus `x[1:3]` in Python (assuming `x` has length 5)?",
        options: [
          "R returns 2 elements; Python returns 3 elements",
          "R returns 3 elements; Python returns 2 elements",
          "Both return 3 elements",
          "Both return 2 elements",
        ],
        correctOptionIndex: 1,
        answer: "R returns 3 elements; Python returns 2 elements",
        explanation: "R is 1-based and inclusive (`1, 2, 3` -> 3 elements). Python is 0-based and half-open (`1, 2` -> 2 elements).",
      },
      {
        id: "pyr-ri-q3",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Indexing & Slicing",
        question: "For an R list `L <- list(a = c(1, 2), b = 'hi')`, what is the difference between `L[1]` and `L[[1]]`?",
        options: [
          "L[1] returns a numeric vector; L[[1]] returns a list",
          "L[1] returns a sublist of length 1; L[[1]] returns the numeric vector c(1, 2)",
          "L[1] throws an error on lists; only L[[1]] is valid",
          "Both return the exact same object",
        ],
        correctOptionIndex: 1,
        answer: "L[1] returns a sublist of length 1; L[[1]] returns the numeric vector c(1, 2)",
        explanation: "Single brackets `[` preserve the outer container (list), while double brackets `[[` unwrap and extract the inner element.",
      },
      {
        id: "pyr-ri-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Indexing & Slicing",
        question: "What happens when you execute `x[c(1, -3)]` on `x <- c(5, 6, 7, 8)` in R?",
        options: [
          "Returns 5 6 8",
          "Returns 5 6",
          "Throws an error: only 0's may be mixed with negative subscripts",
          "Returns NA",
        ],
        correctOptionIndex: 2,
        answer: "Throws an error: only 0's may be mixed with negative subscripts",
        explanation: "R does not allow combining positive and negative indices in a single indexing vector.",
      },
      {
        id: "pyr-ri-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Indexing & Slicing",
        question: "Given `x <- c(10, 20, 30, 40)` in R, what does `x[c(TRUE, FALSE)]` return?",
        options: ["10", "10 30", "10 NA NA NA", "Error: logical subscript length mismatch"],
        correctOptionIndex: 1,
        answer: "10 30",
        explanation: "R recycles the shorter logical vector `c(TRUE, FALSE)` to `c(TRUE, FALSE, TRUE, FALSE)`, selecting elements 1 and 3.",
      },
      {
        id: "pyr-ri-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        subtopic: "Indexing & Slicing",
        question: "When subsetting a single column from a base R `data.frame` via `df[, 'age']`, R simplifies the result to a 1D vector. Which argument prevents this collapse?",
        options: ["simplify = FALSE", "keep = TRUE", "drop = FALSE", "as.df = TRUE"],
        correctOptionIndex: 2,
        answer: "drop = FALSE",
        explanation: "Passing `df[, 'age', drop = FALSE]` preserves the 2D `data.frame` structure instead of dropping dimensions to a vector.",
      },
    ],
  },
];

export const PYR_ANALYTICS_EXTRA2_CONCEPTS: CoreCSConcept[] = [
  // --------------------------------------------------------------------------
  // 3. pyr-r-dplyr
  // --------------------------------------------------------------------------
  {
    id: "pyr-r-dplyr",
    title: "R data.frame, tibble & dplyr Verbs",
    difficulty: "Intermediate",
    estimatedReadMins: 13,
    subtopic: "Tabular Data Manipulation",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — dplyr 6 core verbs, pipe operator (|> / %>%), and data.frame vs tibble" },
      { exam: "RBI", priority: "High", note: "Grouped summarization in R (group_by + summarize) vs pandas groupby" },
      { exam: "TRE", priority: "Moderate", note: "Tidyverse tabular pipelines and SQL-to-dplyr verb mapping" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "A base R **`data.frame`** is a list of equal-length column vectors representing a 2D table, while a **`tibble`** (`tibble::tibble()`) is its modern tidyverse counterpart with stricter subsetting, no partial column-name matching, and clean printing. **`dplyr`** provides a grammar of data manipulation built around composable **verbs**—`filter()`, `select()`, `mutate()`, `arrange()`, `group_by()`, and `summarise()`—chained with the pipe (`|>` or `%>%`).",
    whyItExists:
      "Base R table manipulation (`df[df$x > 0, c('a', 'b')]` and `aggregate()`) mixes row/column indexing with repeated data-frame prefixes. `dplyr` separates row operations from column operations using readable SQL-like verbs that work identically on in-memory tibbles and remote SQL databases (`dbplyr`).",
    workedExample: {
      title: "Chaining dplyr Verbs on a Sales Tibble",
      scenario:
        "From `sales` (`region`, `amount`, `qty`), keep rows where `qty >= 2`, compute `unit_price = amount / qty`, group by `region`, and calculate `total_rev = sum(amount)` sorted descending.",
      expectedOutcome:
        "`sales |> filter(qty >= 2) |> mutate(unit_price = amount / qty) |> group_by(region) |> summarise(total_rev = sum(amount), .groups = 'drop') |> arrange(desc(total_rev))`.",
    },
    visual: {
      title: "dplyr Verb Pipeline: SQL & Pandas Equivalence",
      caption: "Each dplyr verb takes a data frame as its first argument and returns a modified data frame, enabling linear pipe chains.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "row",
            title: "Row Verbs",
            subtitle: "filter / arrange",
            items: [
              "filter(cond) == SQL WHERE",
              "arrange(desc(x)) == ORDER BY",
              "slice_head(n=5) == LIMIT 5",
            ],
            tone: "accent",
          },
          {
            id: "col",
            title: "Column Verbs",
            subtitle: "select / mutate",
            items: [
              "select(a, b) == SQL SELECT",
              "mutate(c = a + b) == df.assign()",
              "rename(new = old)",
            ],
            tone: "neutral",
          },
          {
            id: "agg",
            title: "Grouped Aggregation",
            subtitle: "group_by + summarise",
            items: [
              "group_by(k) == SQL GROUP BY",
              "summarise(m = mean(v))",
              ".groups = 'drop' clears groups",
            ],
            tone: "success",
          },
        ],
        links: [
          { from: "row", to: "col", label: "|> pipe" },
          { from: "col", to: "agg", label: "|> pipe" },
        ],
      },
      components: [
        { label: "Native Pipe |> vs Magrittr %>%", desc: "x |> f(y) passes x as the first argument to f(x, y); built into base R >= 4.1 with zero package overhead." },
        { label: "data.frame vs tibble", desc: "tibbles never convert strings to factors, never do partial matching on $, and never collapse 1-column [,] slices to vectors." },
        { label: "Mutate vs Summarise", desc: "mutate() preserves row count (adds/modifies columns); summarise() collapses each group to 1 summary row." },
      ],
      walkthroughSteps: [
        "Filter rows early with `filter()` to shrink the working dataset before computing derived columns.",
        "Create or transform columns with `mutate()`, which can reference columns created earlier in the same `mutate()` call.",
        "Group with `group_by()` and collapse with `summarise(..., .groups = 'drop')` (or `ungroup()`) so subsequent verbs do not remain accidentally grouped.",
        "Sort results with `arrange(desc(metric))` and join tables via `inner_join()`, `left_join()`, `full_join()`, or `anti_join()`.",
      ],
    },
    howItWorks:
      "### 1. `data.frame` vs `tibble`\n" +
      "- **Base `data.frame`**: `df[, 'x']` drops to a vector; `df$x` allows partial name matching (`df$ag` matches `age`); printing dumps all rows.\n" +
      "- **`tibble`**: `tb[, 'x']` always returns a tibble; `tb$ag` returns `NULL` with a warning (no partial match); prints only the first 10 rows and column types (`<dbl>`, `<chr>`, `<fct>`).\n\n" +
      "### 2. The Six Core `dplyr` Verbs\n" +
      "- **`filter(.data, ...)`**: Subsets rows matching logical conditions (e.g., `filter(df, age >= 18, city == 'Mumbai')`).\n" +
      "- **`select(.data, ...)`**: Picks or drops columns (`select(df, id, starts_with('rev_'))`, `select(df, -temp)`).\n" +
      "- **`mutate(.data, ...)`**: Adds or overwrites columns while keeping all rows (`mutate(df, tax = price * 0.18)`).\n" +
      "- **`arrange(.data, ...)`**: Orders rows ascending by default; wrap with `desc(col)` for descending.\n" +
      "- **`group_by(.data, ...)`**: Attaches grouping metadata so subsequent `summarise()` or `mutate()` runs per group.\n" +
      "- **`summarise(.data, ...)`** (or `summarize()`): Collapses each group to a single row using aggregates (`mean()`, `n()`, `n_distinct()`, `sum()`).\n\n" +
      "### 3. Joins in `dplyr`\n" +
      "`inner_join(x, y, by = 'id')`, `left_join()`, `right_join()`, `full_join()`, plus filtering joins `semi_join()` (keeps matching rows of `x`) and `anti_join()` (keeps non-matching rows of `x`).",
    keyDetails: [
      "**`n()` inside `summarise()`**: Counts rows in the current group without arguments (equivalent to SQL `COUNT(*)` or pandas `.size()`).",
      "**`.groups = 'drop'`**: `group_by(a, b) |> summarise(...)` peels off only the last grouping level (`b`) by default; pass `.groups = 'drop'` to remove all grouping.",
      "**`mutate()` vs `transmute()`**: `mutate()` keeps existing columns plus new ones; `transmute()` keeps only the newly created columns.",
      "**Pipe Operator**: Base R `|>` (R 4.1+) passes LHS as the first argument of RHS; `%>%` from `magrittr` also supports `.` placeholder.",
      "**Non-Standard Evaluation (NSE)**: Column names inside `dplyr` verbs are unquoted (`filter(df, x > 5)` instead of `df[df$x > 5, ]`).",
    ],
    formulas: [
      {
        id: "pyr-rdp-f1",
        name: "Row Cardinality After dplyr Verbs",
        formula: "filter: n_out <= n_in ; mutate: n_out == n_in ; summarise: n_out == number_of_groups",
        variables: "n_in = input rows, n_out = output rows",
        conditions: "Ungrouped summarise() yields n_out = 1.",
        example: "A 100-row tibble grouped by 4 regions yields 4 rows after summarise(), or 100 rows after mutate().",
        examApplication: "Quickly verify expected row counts in code-tracing MCQs.",
      },
    ],
    examples: [
      {
        title: "R: dplyr Pipeline with group_by and summarise",
        description: "Demonstrates tibble creation, filtering, derived column creation, and grouped aggregation.",
        language: "r",
        code: `library(dplyr)

orders <- tibble(
  region = c("West", "East", "West", "East"),
  qty    = c(3, 1, 2, 4),
  price  = c(100, 200, 150, 50)
)

summary_tbl <- orders |>
  filter(qty >= 2) |>
  mutate(revenue = qty * price) |>
  group_by(region) |>
  summarise(total_rev = sum(revenue), orders_n = n(), .groups = "drop") |>
  arrange(desc(total_rev))

print(summary_tbl)`,
        output: `# A tibble: 2 x 3
  region total_rev orders_n
  <chr>      <dbl>    <int>
1 West         600        2
2 East         200        1`,
      },
      {
        title: "Python (pandas) Equivalent Pipeline",
        description: "Same transformation expressed in pandas method chaining.",
        language: "python",
        code: `import pandas as pd

orders = pd.DataFrame({
    "region": ["West", "East", "West", "East"],
    "qty": [3, 1, 2, 4],
    "price": [100, 200, 150, 50],
})

summary_df = (
    orders.query("qty >= 2")
    .assign(revenue=lambda d: d["qty"] * d["price"])
    .groupby("region", as_index=False)
    .agg(total_rev=("revenue", "sum"), orders_n=("qty", "count"))
    .sort_values("total_rev", ascending=False)
)
print(summary_df)`,
        output: `  region  total_rev  orders_n
1   West        600         2
0   East        200         1`,
      },
    ],
    prosCons: {
      advantages: [
        "Readable, self-documenting left-to-right pipelines via `|>`.",
        "Consistent verb interface works on local tibbles, `data.table` (`dtplyr`), and SQL (`dbplyr`).",
        "Tibbles eliminate base `data.frame` traps like partial `$` matching and silent 1-column vector collapse.",
      ],
      disadvantages: [
        "Non-standard evaluation (unquoted column names) requires `{{ }}` (embracing) when writing custom wrapper functions.",
        "Slightly slower than `data.table` on multi-gigabyte in-memory datasets.",
      ],
      useCases: [
        "Exploratory data analysis, feature engineering, and SQL-like grouped reporting in R.",
        "Replacing nested base R `subset()` / `aggregate()` / `merge()` calls.",
      ],
    },
    examPoints: [
      "SQL-to-dplyr mapping: `WHERE -> filter()`, `SELECT -> select()`, `ORDER BY -> arrange()`, `GROUP BY -> group_by()`, `COUNT(*) -> n()`.",
      "`mutate()` keeps the same number of rows; `summarise()` reduces each group to 1 row.",
      "A `tibble` never performs partial column-name matching on `$` and never drops to a vector on `tb[, 1]`.",
      "`anti_join(x, y)` returns rows in `x` that have **no** match in `y` (useful for finding orphan/unmatched keys).",
    ],
    relatedConceptIds: ["pyr-r-vectors-lists", "pyr-r-indexing", "pyr-df-groupby-merge", "pyr-dataframes"],
    quickRevision: [
      {
        id: "pyr-rdp-q1",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Tabular Data Manipulation",
        question: "Which `dplyr` verb corresponds directly to SQL's `WHERE` clause for row filtering?",
        options: ["select()", "filter()", "mutate()", "arrange()"],
        correctOptionIndex: 1,
        answer: "filter()",
        explanation: "`filter()` subsets rows based on logical conditions (like SQL `WHERE`), whereas `select()` subsets columns.",
      },
      {
        id: "pyr-rdp-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Tabular Data Manipulation",
        question: "How does `mutate()` differ from `summarise()` in `dplyr`?",
        options: [
          "mutate() drops all existing columns; summarise() keeps them",
          "mutate() preserves the number of rows while adding/modifying columns; summarise() collapses each group to a single summary row",
          "mutate() only works on grouped data; summarise() only works on ungrouped data",
          "summarise() sorts rows; mutate() filters rows",
        ],
        correctOptionIndex: 1,
        answer: "mutate() preserves the number of rows while adding/modifying columns; summarise() collapses each group to a single summary row",
        explanation: "`mutate()` computes row-level or window-level columns without changing row count; `summarise()` aggregates each group into one row.",
      },
      {
        id: "pyr-rdp-q3",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "Which behavior distinguishes a `tibble` from a base R `data.frame`?",
        options: [
          "A tibble allows partial matching with $",
          "Subsetting a single column with tb[, 1] returns a tibble rather than collapsing to a vector",
          "A tibble automatically converts character columns to factors",
          "A tibble cannot be used with dplyr verbs",
        ],
        correctOptionIndex: 1,
        answer: "Subsetting a single column with tb[, 1] returns a tibble rather than collapsing to a vector",
        explanation: "Tibbles default to `drop = FALSE` on `[, ]` subsetting and disallow partial `$` matching.",
      },
      {
        id: "pyr-rdp-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "If `df` has 50 rows across 4 distinct `dept` values, how many rows does `df |> group_by(dept) |> summarise(avg = mean(sal))` return?",
        options: ["50", "4", "1", "200"],
        correctOptionIndex: 1,
        answer: "4",
        explanation: "`group_by(dept)` creates 4 groups, and `summarise()` collapses each group to 1 row, yielding 4 rows.",
      },
      {
        id: "pyr-rdp-q5",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "You want to find all rows in `transactions` whose `account_id` does NOT exist in `accounts`. Which `dplyr` join is designed for this?",
        options: ["inner_join()", "semi_join()", "anti_join()", "full_join()"],
        correctOptionIndex: 2,
        answer: "anti_join()",
        explanation: "`anti_join(x, y)` is a filtering join that keeps all rows in `x` without a matching key in `y`.",
      },
      {
        id: "pyr-rdp-q6",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "What does the base R native pipe `x |> f(y)` evaluate to?",
        options: ["f(y, x)", "f(x, y)", "x(f, y)", "y(x, f)"],
        correctOptionIndex: 1,
        answer: "f(x, y)",
        explanation: "The pipe operator passes the left-hand side expression `x` as the **first** argument to the right-hand side function `f(x, y)`.",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 4. pyr-io-sql-parquet
  // --------------------------------------------------------------------------
  {
    id: "pyr-io-sql-parquet",
    title: "SQL, Parquet & Chunked Large-File I/O",
    difficulty: "Intermediate",
    estimatedReadMins: 13,
    subtopic: "Data Ingestion & Serialization",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — row-oriented CSV/JSON vs columnar Parquet, SQLite/DBI, and chunksize streaming" },
      { exam: "RBI", priority: "High", note: "Memory-bounded ingestion (chunksize, dtype optimization) and predicate pushdown in Parquet" },
      { exam: "TRE", priority: "Moderate", note: "Serialization formats (CSV, JSON, Parquet, Pickle/RDS) and parameterized SQL queries" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**SQL, Parquet, and Chunked I/O** are scalable data-ingestion patterns for datasets that exceed flat-CSV efficiency or available RAM. **SQL connectors** (`sqlite3`/`SQLAlchemy` in Python, `DBI`/`RSQLite` in R) push filtering and joins to the database engine; **Apache Parquet** stores data in a **columnar, compressed, schema-preserving** binary format enabling column pruning and predicate pushdown; and **chunked I/O** (`chunksize` in `pd.read_csv`, `readr::read_csv_chunked`) streams large files in bounded memory batches.",
    whyItExists:
      "Plain CSV is row-oriented, uncompressed text with no embedded types (dates and integers must be re-parsed on every read), and loading a 10 GB CSV at once triggers `MemoryError` on an 8 GB machine. Columnar Parquet cuts storage by 4x–10x and reads only requested columns, while SQL and chunked streaming bound peak RAM usage.",
    workedExample: {
      title: "Memory Savings: Columnar Parquet vs Full CSV Load",
      scenario:
        "A 100-column, 20M-row table occupies 8 GB as CSV. An analyst needs only `date` and `amount` for rows where `region == 'South'`.",
      expectedOutcome:
        "With CSV, `pd.read_csv` parses all 100 columns unless `usecols` is passed, and still scans every byte on disk. With Parquet (`pd.read_parquet(..., columns=['date', 'amount'], filters=[('region', '==', 'South')])`), column pruning skips the other 98 columns and row-group min/max statistics skip non-matching blocks, cutting I/O and RAM by >95%.",
    },
    visual: {
      title: "Data Serialization & Ingestion Trade-offs: CSV vs SQL vs Parquet",
      caption: "Choose row-based CSV/JSON for interchange, SQL for transactional/filtered queries, and columnar Parquet for analytics.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "csv",
            title: "Row Text (CSV / JSON)",
            subtitle: "Human-Readable, Untyped",
            items: [
              "Must scan all columns on read",
              "No schema/dtype metadata",
              "Use chunksize=N for huge files",
            ],
            tone: "warn",
          },
          {
            id: "sql",
            title: "Relational DB (SQL / DBI)",
            subtitle: "Server-Side Pushdown",
            items: [
              "pd.read_sql() / DBI::dbGetQuery()",
              "Always use parameterized ? queries",
              "DB executes WHERE & JOIN",
            ],
            tone: "neutral",
          },
          {
            id: "parquet",
            title: "Columnar (Apache Parquet)",
            subtitle: "Typed, Compressed, Fast",
            items: [
              "Column pruning (read_parquet cols)",
              "Row-group min/max stats",
              "Cross-language (PyArrow / R arrow)",
            ],
            tone: "success",
          },
        ],
        links: [
          { from: "csv", to: "parquet", label: "4x-10x smaller & typed" },
          { from: "sql", to: "parquet", label: "OLTP vs OLAP lake" },
        ],
      },
      components: [
        { label: "Columnar Storage Layout", desc: "Values from the same column sit contiguously on disk, enabling dictionary/RLE compression and skipping unused columns." },
        { label: "Chunked Streaming", desc: "pd.read_csv(path, chunksize=100_000) returns a TextFileReader iterator; peak RAM stays O(chunksize) instead of O(file_size)." },
        { label: "Parameterized SQL", desc: "Use params=(val,) in Python or DBI::sqlInterpolate() in R—never string-format user input—to prevent SQL injection." },
      ],
      walkthroughSteps: [
        "Use `usecols` and explicit `dtype` (or `category` for low-cardinality strings) when reading large CSVs.",
        "If the file exceeds RAM, pass `chunksize=50000` to `pd.read_csv()`, filter/aggregate each chunk, and `pd.concat()` only the small summaries.",
        "Convert recurring analytical datasets to **Parquet** (`df.to_parquet()` / `arrow::write_parquet()`) to preserve dtypes and accelerate reads.",
        "When querying SQL databases, filter with `WHERE` inside SQL before pulling rows into Python/R memory.",
      ],
    },
    howItWorks:
      "### 1. Row-Oriented vs Columnar Storage\n" +
      "- **Row-oriented (CSV, JSON, SQLite OLTP)**: Stores all fields of row 1, then row 2. Great for appending single records or fetching full rows, poor for reading 2 out of 100 columns.\n" +
      "- **Columnar (Apache Parquet, Apache Arrow/Feather)**: Stores all values of column A together, then column B. Homogeneous values compress far better (dictionary encoding, run-length encoding) and allow **column pruning** (reading only requested columns) and **predicate pushdown** (skipping row groups whose min/max metadata cannot satisfy a filter).\n\n" +
      "### 2. SQL Ingestion in Python & R\n" +
      "- **Python**: `sqlite3` / `SQLAlchemy` with `pd.read_sql_query('SELECT * FROM tx WHERE amt > ?', conn, params=(1000,))`.\n" +
      "- **R**: `DBI::dbConnect(RSQLite::SQLite(), 'app.db')` with `DBI::dbGetQuery(con, 'SELECT * FROM tx WHERE amt > ?', params = list(1000))`, then `DBI::dbDisconnect(con)`.\n" +
      "Always use **parameterized queries** (`?` or `:name`) instead of f-strings or `paste0()` to prevent SQL injection.\n\n" +
      "### 3. Chunked Streaming for Out-of-Core Files\n" +
      "Setting `chunksize=100_000` in `pd.read_csv()` yields an iterator of 100,000-row DataFrames. Accumulating partial aggregates (e.g., group sums or filtered rows) keeps peak memory proportional to `chunksize` rather than total file size. In R, `readr::read_csv_chunked(file, callback = DataFrameCallback$new(fn), chunk_size = 100000)` provides the same pattern.\n\n" +
      "### 4. Binary Single-Language Formats (`pickle`, `RDS`) vs `Parquet`\n" +
      "`pickle` (Python) and `saveRDS()` (R) are fast for arbitrary language-specific objects, but **not cross-language** and **`pickle` is unsafe on untrusted files** (can execute arbitrary code on load). Parquet is safe, cross-language (`pyarrow` and R `arrow`), and schema-typed.",
    keyDetails: [
      "**Parquet Advantages**: Columnar layout, Snappy/Zstd compression, embedded schema (`int64`, `timestamp`, `string`), column pruning, and cross-language portability.",
      "**`chunksize` Return Type**: `pd.read_csv('big.csv', chunksize=10000)` returns a `TextFileReader` **iterator**, NOT a `DataFrame`.",
      "**Security Warning**: Never unpickle (`pickle.load()`) untrusted files; Python's `pickle` executes arbitrary `__reduce__` callables during deserialization.",
      "**`usecols` & `dtype`**: Specifying `usecols=['id', 'amt']` and `dtype={'id': 'int32'}` cuts `read_csv` RAM even without chunking.",
      "**JSON vs JSON Lines (`lines=True`)**: Standard JSON requires parsing the whole array at once; NDJSON/JSONL (`orient='records', lines=True`) supports line-by-line streaming.",
    ],
    formulas: [
      {
        id: "pyr-isp-f1",
        name: "Chunked Ingestion Peak Memory Bound",
        formula: "PeakRAM approx O(chunksize * row_width_bytes + accumulator_size)",
        variables: "chunksize = rows per batch, row_width_bytes = in-memory bytes per row",
        conditions: "Holds when each chunk is filtered or aggregated before moving to the next chunk.",
        example: "Reading a 50M-row CSV in 100k-row chunks reduces peak DataFrame RAM by ~500x compared to a full load.",
        examApplication: "System-design and out-of-core data processing questions.",
      },
    ],
    examples: [
      {
        title: "Python: Parameterized SQL, Parquet Column Pruning & Chunked CSV",
        description: "Demonstrates safe SQL querying, columnar Parquet read, and chunked CSV aggregation.",
        language: "python",
        code: `import sqlite3
import pandas as pd

# 1. Parameterized SQL query (safe from SQL injection)
conn = sqlite3.connect(":memory:")
pd.DataFrame({"id": [1, 2], "amt": [500, 1500]}).to_sql("tx", conn, index=False)
high_tx = pd.read_sql_query("SELECT id, amt FROM tx WHERE amt > ?", conn, params=(1000,))
print(high_tx)

# 2. Parquet column pruning (requires pyarrow/fastparquet)
# df = pd.read_parquet("events.parquet", columns=["user_id", "amount"])

# 3. Chunked CSV streaming pattern
# total = sum(chunk["amount"].sum() for chunk in pd.read_csv("big.csv", chunksize=50_000))`,
        output: `   id   amt
0   2  1500`,
      },
      {
        title: "R: DBI Parameterized Query & Arrow Parquet",
        description: "Equivalent DBI SQL pattern and arrow Parquet read/write syntax in R.",
        language: "r",
        code: `library(DBI)
con <- dbConnect(RSQLite::SQLite(), ":memory:")
dbWriteTable(con, "tx", data.frame(id = c(1L, 2L), amt = c(500, 1500)))
res <- dbGetQuery(con, "SELECT id, amt FROM tx WHERE amt > ?", params = list(1000))
print(res)
dbDisconnect(con)

# Columnar Parquet in R:
# arrow::write_parquet(res, "tx.parquet")
# arrow::read_parquet("tx.parquet", col_select = c("id", "amt"))`,
        output: `  id  amt
1  2 1500`,
      },
    ],
    prosCons: {
      advantages: [
        "Parquet preserves exact schemas, compresses 4x–10x smaller than CSV, and skips unused columns.",
        "SQL engines push filtering and joins out of Python/R memory onto indexed storage.",
        "Chunked CSV/JSONL streaming processes multi-GB files on modest laptops without `MemoryError`.",
      ],
      disadvantages: [
        "Parquet is binary and not directly human-readable in a text editor like CSV.",
        "Chunked CSV cannot easily compute global operations like exact median or global sort without extra passes.",
      ],
      useCases: [
        "Parquet: analytical data lakes, ML feature stores, Python-to-R handoffs.",
        "SQL/DBI: transactional stores, selective queries with `WHERE`/`JOIN`.",
        "Chunked I/O: log ingestion, ETL preprocessing of multi-GB raw CSV/JSONL dumps.",
      ],
    },
    examPoints: [
      "**Apache Parquet** is **columnar**, schema-preserving, and supports **column pruning** and **predicate pushdown**; **CSV** is **row-oriented** untyped text.",
      "`pd.read_csv(file, chunksize=N)` returns an **iterator** yielding `DataFrame` chunks of at most `N` rows.",
      "Always use **parameterized SQL queries** (`?` + `params=...`) rather than string interpolation to prevent SQL injection.",
      "**`pickle`** is Python-only and **unsafe for untrusted files** (arbitrary code execution risk); use Parquet or JSON for safe interchange.",
    ],
    relatedConceptIds: ["pyr-io", "pyr-files", "pyr-r-dplyr", "pyr-df-missing-clean"],
    quickRevision: [
      {
        id: "pyr-isp-q1",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Data Ingestion & Serialization",
        question: "Why is Apache Parquet significantly faster than CSV when reading 3 columns out of a 100-column dataset?",
        options: [
          "Parquet stores data in JSON lines format",
          "Parquet is columnar, allowing column pruning to skip reading the other 97 columns from disk",
          "Parquet automatically loads the entire file into GPU memory",
          "CSV cannot store numeric data",
        ],
        correctOptionIndex: 1,
        answer: "Parquet is columnar, allowing column pruning to skip reading the other 97 columns from disk",
        explanation: "Because Parquet stores each column contiguously, readers can jump directly to the 3 requested columns and skip the remaining 97.",
      },
      {
        id: "pyr-isp-q2",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Data Ingestion & Serialization",
        question: "What does `pd.read_csv('large.csv', chunksize=50000)` return?",
        options: [
          "A single DataFrame truncated to 50,000 rows",
          "A list of all DataFrames pre-loaded in RAM",
          "A TextFileReader iterator that yields DataFrames of up to 50,000 rows on demand",
          "A NumPy memory-mapped array",
        ],
        correctOptionIndex: 2,
        answer: "A TextFileReader iterator that yields DataFrames of up to 50,000 rows on demand",
        explanation: "Setting `chunksize` returns a lazy iterator so only one chunk is held in memory at a time.",
      },
      {
        id: "pyr-isp-q3",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Data Ingestion & Serialization",
        question: "Which practice prevents SQL injection when passing a user-supplied `region` variable to `pd.read_sql_query` or `DBI::dbGetQuery`?",
        options: [
          "Using Python f-strings inside the SQL query",
          "Using parameterized placeholders (? or :name) with the params argument",
          "Converting the query to uppercase",
          "Using chunksize=1",
        ],
        correctOptionIndex: 1,
        answer: "Using parameterized placeholders (? or :name) with the params argument",
        explanation: "Parameterized queries bind values safely at the driver level instead of interpolating raw strings into SQL syntax.",
      },
      {
        id: "pyr-isp-q4",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "Data Ingestion & Serialization",
        question: "Why should `pickle.load()` NEVER be called on files received from untrusted external sources?",
        options: [
          "Pickle only supports integers and floats",
          "Pickle files are larger than CSV files",
          "Unpickling can execute arbitrary Python code embedded in the serialized payload",
          "Pickle strips all column names",
        ],
        correctOptionIndex: 2,
        answer: "Unpickling can execute arbitrary Python code embedded in the serialized payload",
        explanation: "Python's `pickle` protocol can invoke arbitrary callables via `__reduce__` during deserialization, making it a security hazard on untrusted data.",
      },
      {
        id: "pyr-isp-q5",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Data Ingestion & Serialization",
        question: "Which format preserves column data types (`int64`, `datetime`, `string`) AND is natively readable across both Python (`pyarrow`) and R (`arrow`)?",
        options: ["CSV", "Pickle", "RDS", "Apache Parquet"],
        correctOptionIndex: 3,
        answer: "Apache Parquet",
        explanation: "CSV lacks embedded schema types, Pickle is Python-only, and RDS is R-only; Parquet is typed and cross-language.",
      },
      {
        id: "pyr-isp-q6",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Data Ingestion & Serialization",
        question: "What does `orient='records', lines=True` produce when exporting a pandas DataFrame to JSON?",
        options: [
          "A single nested JSON object keyed by column name",
          "Newline-delimited JSON (JSONL), with one JSON object per line for streaming",
          "A compressed Parquet file",
          "A SQLite table",
        ],
        correctOptionIndex: 1,
        answer: "Newline-delimited JSON (JSONL), with one JSON object per line for streaming",
        explanation: "`lines=True` writes one JSON record per line, enabling line-by-line streaming (`chunksize`) on read.",
      },
    ],
  },
];

export const PYR_MINING_VIZ_EXTRA2_CONCEPTS: CoreCSConcept[] = [
  // --------------------------------------------------------------------------
  // 5. pyr-ggplot2
  // --------------------------------------------------------------------------
  {
    id: "pyr-ggplot2",
    title: "R ggplot2 Grammar of Graphics",
    difficulty: "Beginner",
    estimatedReadMins: 12,
    subtopic: "Data Visualization & EDA",
    phaseAlignment: "Phase I",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Data Analytics) — ggplot2 layered grammar (Data, aes, geom, facet, theme) and aes() vs fixed styling" },
      { exam: "RBI", priority: "Moderate", note: "Declarative visualization grammar vs imperative matplotlib" },
      { exam: "TRE", priority: "Moderate", note: "Layer composition (+) and faceting for multi-dimensional EDA" },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**`ggplot2`** implements Leland Wilkinson's **Grammar of Graphics** in R, building statistical plots declaratively by adding (`+`) independent layers: **Data** (`ggplot(df)`), **Aesthetic Mappings** (`aes(x, y, color)`), **Geometries** (`geom_point()`, `geom_bar()`, `geom_boxplot()`), **Facets** (`facet_wrap()`), **Scales/Coordinates**, and **Themes**.",
    whyItExists:
      "Imperative plotting APIs require rewriting boilerplate when switching chart types or splitting by a subgroup. `ggplot2` decouples *what variables map to visual channels* (`aes()`) from *how they are drawn* (`geom_*()`), so changing a scatter plot to a smoothed trend or faceting by region takes a single-line layer edit.",
    workedExample: {
      title: "Inside aes() vs Outside aes() Trap",
      scenario:
        "Compare `geom_point(aes(color = region))` vs `geom_point(aes(color = 'blue'))` vs `geom_point(color = 'blue')`.",
      expectedOutcome:
        "`aes(color = region)` maps the `region` column to distinct palette colors with a legend. `aes(color = 'blue')` treats `'blue'` as a constant categorical value and draws **red/salmon** points labeled `'blue'`! Placing `color = 'blue'` **outside** `aes()` sets the fixed visual color blue.",
    },
    visual: {
      title: "ggplot2 Layered Grammar of Graphics Stack",
      caption: "Layers are composed bottom-to-top using the + operator (not the |> pipe).",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          {
            id: "base",
            title: "1. Data + Aesthetics: ggplot(df, aes(x = ..., y = ..., color = ...))",
            subtitle: "Maps data columns to visual channels",
            items: ["Inside aes(): data-driven mapping + legend", "Outside aes(): fixed constant (e.g., alpha = 0.6)"],
            tone: "accent",
          },
          {
            id: "geom",
            title: "2. Geometries (+ geom_point(), geom_line(), geom_col(), geom_boxplot())",
            subtitle: "Draws marks using inherited or local aes()",
            items: ["geom_bar() counts rows; geom_col() uses y height", "Multiple geoms stack in order added"],
            tone: "success",
          },
          {
            id: "facet",
            title: "3. Facets, Scales & Themes (+ facet_wrap(~ grp) + theme_minimal())",
            subtitle: "Small multiples, axis transforms, styling",
            items: ["facet_wrap(~ var): 1D ribbon of panels", "facet_grid(row ~ col): 2D matrix of panels"],
            tone: "neutral",
          },
        ],
        links: [
          { from: "base", to: "geom", label: "+ add geom" },
          { from: "geom", to: "facet", label: "+ split & style" },
        ],
      },
      components: [
        { label: "The + Operator", desc: "ggplot2 layers are joined with + (not |> or %>%); using |> between ggplot() and geom_point() throws an error." },
        { label: "geom_bar() vs geom_col()", desc: "geom_bar() computes stat='count' automatically (1 variable x); geom_col() plots pre-computed bar heights (requires x and y)." },
        { label: "Data-Driven vs Fixed Aesthetics", desc: "Column-dependent styling goes inside aes(); constant styling (size = 3, color = 'navy') goes outside aes()." },
      ],
      walkthroughSteps: [
        "Initialize the canvas with `ggplot(data = df, aes(x = ..., y = ...))`.",
        "Add one or more `geom_*()` layers (`+ geom_point() + geom_smooth(method = 'lm')`).",
        "Split into small multiples by category using `+ facet_wrap(~ category)` or `+ facet_grid(r ~ c)`.",
        "Refine labels and appearance with `+ labs(title = ..., x = ..., y = ...) + theme_minimal()`.",
      ],
    },
    howItWorks:
      "### 1. Core Layers of `ggplot2`\n" +
      "1. **Data**: A tidy `data.frame` or `tibble` (one observation per row, one variable per column).\n" +
      "2. **Aesthetics (`aes()`)**: Maps variables to visual properties: `x`, `y`, `color` (outline/point), `fill` (bar/box interior), `size`, `shape`, `alpha`.\n" +
      "3. **Geometries (`geom_*`)**: Geometric objects representing observations:\n" +
      "   - `geom_point()`: scatter plot\n" +
      "   - `geom_line()`: line chart (ordered by `x`)\n" +
      "   - `geom_histogram(bins = 30)` / `geom_density()`: 1D continuous distribution\n" +
      "   - `geom_boxplot()` / `geom_violin()`: distribution across categories\n" +
      "   - `geom_bar()` (auto-counts `x`) vs `geom_col()` (uses pre-aggregated `y`)\n" +
      "4. **Facets**: `facet_wrap(~ var)` wraps 1D panels; `facet_grid(row_var ~ col_var)` creates a 2D grid.\n" +
      "5. **Scales, Coordinates & Themes**: `scale_y_log10()`, `coord_flip()`, `labs()`, `theme_minimal()`.\n\n" +
      "### 2. Inheritance & Layering\n" +
      "Aesthetics inside `ggplot(df, aes(...))` are inherited by all subsequent `geom_*()` layers unless overridden locally inside a specific `geom_*()`.",
    keyDetails: [
      "**`+` not `|>`**: Pipe data *into* `ggplot()` with `|>`, then compose layers with `+`.",
      "**`color` vs `fill`**: For bars, boxes, and histograms, `color` sets the **border** and `fill` sets the **interior**.",
      "**`geom_bar()` vs `geom_col()`**: `geom_bar()` counts rows (`stat = 'count'`); `geom_col()` plots explicit `y` values (`stat = 'identity'`).",
      "**`aes()` Trap**: Putting a literal string like `aes(color = 'blue')` creates a 1-level categorical legend labeled `'blue'` and colors points with the default palette (usually coral/red).",
      "**Python Counterpart**: `plotnine` (a direct Python port of `ggplot2`) and `seaborn` (`relplot`/`catplot` with `col=`/`hue=`) follow the same grammar-of-graphics philosophy.",
    ],
    formulas: [
      {
        id: "pyr-gg-f1",
        name: "Grammar of Graphics Layer Composition",
        formula: "Plot = Data + AestheticMap(aes) + sum(Geom_i) + Facet + Scale + Coord + Theme",
        variables: "Data = tidy table, aes = column-to-channel map, Geom_i = visual marks",
        conditions: "All layers are combined with +; data may be piped into ggplot() via |>.",
        example: "df |> ggplot(aes(x, y)) + geom_point() + facet_wrap(~ grp) + theme_bw()",
        examApplication: "Identify valid ggplot2 syntax and predict layer behavior in MCQs.",
      },
    ],
    examples: [
      {
        title: "R: Layered ggplot2 Scatter + Trend + Facet",
        description: "Combines global aes(), local constant styling, linear trend, faceting, and theme.",
        language: "r",
        code: `library(ggplot2)

p <- ggplot(mtcars, aes(x = wt, y = mpg, color = factor(cyl))) +
  geom_point(size = 2.5, alpha = 0.85) +   # fixed size/alpha outside aes()
  geom_smooth(method = "lm", se = FALSE) +
  facet_wrap(~ am) +
  labs(title = "MPG vs Weight by Cylinders & Transmission",
       x = "Weight (1000 lbs)", y = "Miles per Gallon", color = "Cylinders") +
  theme_minimal()`,
        output: `# Produces a 2-panel faceted scatter plot with per-cylinder linear trend lines`,
      },
      {
        title: "Python Equivalent (seaborn Faceted Scatter + Regression)",
        description: "Seaborn's lmplot mirrors ggplot2's aes(color=...) + geom_smooth(method='lm') + facet_wrap().",
        language: "python",
        code: `import seaborn as sns

df = sns.load_dataset("mpg").dropna()
g = sns.lmplot(data=df, x="weight", y="mpg", hue="cylinders", col="origin", ci=None)`,
        output: `# Produces a multi-panel faceted scatter plot with linear trend lines per cylinder count`,
      },
    ],
    prosCons: {
      advantages: [
        "Declarative, consistent syntax across scatter, bar, box, density, and faceted plots.",
        "Automatic legend generation, statistical summaries (`geom_smooth`), and clean small multiples.",
        "Publication-ready defaults via `theme_minimal()`, `theme_bw()`, and `labs()`.",
      ],
      disadvantages: [
        "Requires data in **long/tidy** format (`tidyr::pivot_longer()`) rather than wide multi-column tables.",
        "Mixing `|>` and `+` confuses beginners; dual-axis plots are intentionally discouraged.",
      ],
      useCases: [
        "Multi-dimensional EDA comparing distributions and trends across subgroups.",
        "Publication-grade statistical charts in R Markdown / Quarto reports.",
      ],
    },
    examPoints: [
      "Layers in `ggplot2` are combined using **`+`**, NOT `|>` or `%>%`.",
      "Mapping a variable (`aes(color = grp)`) goes **inside `aes()`**; setting a fixed color (`color = 'blue'`) goes **outside `aes()`**.",
      "`geom_bar()` counts occurrences of `x` (`stat = 'count'`); `geom_col()` uses an explicit `y` value (`stat = 'identity'`).",
      "`fill` colors the interior of bars/boxes/histograms, whereas `color` colors the outline/border.",
    ],
    relatedConceptIds: ["pyr-charts", "pyr-charts-relational", "pyr-r-dplyr", "pyr-pivot-stack"],
    quickRevision: [
      {
        id: "pyr-gg-q1",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Data Visualization & EDA",
        question: "Which operator is used to add layers (`geom_point()`, `theme_minimal()`) to a `ggplot()` object in R?",
        options: ["|>", "%>%", "+", "::"],
        correctOptionIndex: 2,
        answer: "+",
        explanation: "`ggplot2` composes plot layers with `+` (data can be piped *into* `ggplot()` with `|>`, but layers are added with `+`).",
      },
      {
        id: "pyr-gg-q2",
        type: "Debugging",
        difficulty: "Beginner",
        subtopic: "Data Visualization & EDA",
        question: "An analyst writes `ggplot(df, aes(x, y)) + geom_point(aes(color = 'blue'))`, and the points appear coral-red with a legend labeled `'blue'`. Why?",
        options: [
          "'blue' is not a valid color name in R",
          "Putting a constant string inside aes() maps it as a 1-level categorical variable rather than setting a fixed color",
          "geom_point() does not support color; it requires fill",
          "The theme overrides all point colors",
        ],
        correctOptionIndex: 1,
        answer: "Putting a constant string inside aes() maps it as a 1-level categorical variable rather than setting a fixed color",
        explanation: "Fixed aesthetics (`color = 'blue'`) must be placed **outside** `aes()`, directly in `geom_point(color = 'blue')`.",
      },
      {
        id: "pyr-gg-q3",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Data Visualization & EDA",
        question: "What is the difference between `geom_bar()` and `geom_col()` in `ggplot2`?",
        options: [
          "geom_bar() draws horizontal bars; geom_col() draws vertical bars",
          "geom_bar() counts row frequencies (stat='count') using only x; geom_col() plots pre-computed bar heights using y",
          "geom_col() is deprecated in favor of geom_histogram()",
          "geom_bar() requires both x and y; geom_col() requires only x",
        ],
        correctOptionIndex: 1,
        answer: "geom_bar() counts row frequencies (stat='count') using only x; geom_col() plots pre-computed bar heights using y",
        explanation: "`geom_bar()` aggregates counts automatically, whereas `geom_col()` expects an explicit `y` aesthetic (`stat = 'identity'`).",
      },
      {
        id: "pyr-gg-q4",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Data Visualization & EDA",
        question: "In `geom_boxplot()` or `geom_histogram()`, which aesthetic controls the **interior** color of the boxes or bars?",
        options: ["color", "stroke", "fill", "tint"],
        correctOptionIndex: 2,
        answer: "fill",
        explanation: "In `ggplot2`, `fill` controls the interior color of 2D shapes (bars, boxes, polygons), while `color` controls the border/outline.",
      },
      {
        id: "pyr-gg-q5",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Data Visualization & EDA",
        question: "You want to split a scatter plot into a 2D matrix of panels with `region` as rows and `year` as columns. Which `ggplot2` function does this?",
        options: [
          "facet_wrap(region ~ year)",
          "facet_grid(region ~ year)",
          "group_by(region, year)",
          "coord_flip(region ~ year)",
        ],
        correctOptionIndex: 1,
        answer: "facet_grid(region ~ year)",
        explanation: "`facet_grid(row ~ col)` lays out panels in a 2D row-by-column matrix, while `facet_wrap(~ var)` wraps a 1D sequence of panels.",
      },
      {
        id: "pyr-gg-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Data Visualization & EDA",
        question: "What data layout does `ggplot2` expect for cleanest mapping of multiple series via `aes(color = series)`?",
        options: [
          "Wide format with one column per series",
          "Tidy / long format with one observation per row and a categorical column for series",
          "A character vector of comma-separated values",
          "An unformatted JSON string",
        ],
        correctOptionIndex: 1,
        answer: "Tidy / long format with one observation per row and a categorical column for series",
        explanation: "Tidy/long format lets `aes(color = series)` map a single column to color and automatically generate a legend.",
      },
    ],
  },
];
