import type { CoreCSConcept } from "@/types/core-cs";

export const PYR_CORE_EXTRA_CONCEPTS: CoreCSConcept[] = [
  // ==========================================================================
  // 1. pyr-sets
  // ==========================================================================
  {
    id: "pyr-sets",
    title: "Sets & Set Operations (Python set/frozenset vs R union/intersect/setdiff)",
    difficulty: "Beginner",
    estimatedReadMins: 10,
    subtopic: "Core Data Structures",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Frequently tested on O(1) membership lookup, hashability rules for frozenset, empty set {} vs set() trap, and R set function deduplication.",
      },
      {
        exam: "RBI",
        priority: "Moderate",
        note: "Tested in data deduplication, reconciliation of transaction IDs, and set-algebra output questions.",
      },
      {
        exam: "TRE",
        priority: "High",
        note: "Direct output-based MCQs on Python set operators (|, &, -, ^) and R union/intersect/setdiff.",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "A Python **set** is an unordered, mutable collection of **unique, hashable** elements backed by an open-addressed hash table, while **frozenset** is its immutable, hashable counterpart that can itself be a set element or dictionary key. In **R**, there is no dedicated hash-set container in base R; instead, set algebra operates on **atomic vectors** via `union()`, `intersect()`, `setdiff()`, `setequal()`, and `%in%`, which implicitly deduplicate results.",
    whyItExists:
      "Financial and regulatory analytics pipelines routinely deduplicate ticker lists, reconcile settled vs pending trade IDs, and test membership across millions of records. Scanning a Python `list` or R vector linearly takes O(n) per lookup, whereas a hash-backed `set` delivers O(1) average-case membership (`x in s`) and expresses relational differences cleanly without nested loops.",
    howItWorks:
      "### 1. Python `set` and `frozenset` Internals\n" +
      "- **Empty Set Trap**: `{}` creates an empty **`dict`**, NOT a `set`. You must call `set()` to create an empty set.\n" +
      "- **Hashability Requirement**: Every element of a `set` or `frozenset` must implement `__hash__()` and `__eq__()`. Immutable types like `int`, `str`, `tuple` (of hashables), and `frozenset` are valid; `list`, `dict`, and `set` raise `TypeError: unhashable type`.\n" +
      "- **Bool vs Int Collision**: In Python, `True == 1` and `False == 0` with identical hashes (`hash(True) == hash(1)`). Thus `{1, True}` has length `1` (retaining `1`).\n" +
      "- **Operators vs Methods**: Binary operators (`|`, `&`, `-`, `^`) require *both* operands to be sets (`set` or `frozenset`), whereas methods (`.union()`, `.intersection()`, `.difference()`, `.symmetric_difference()`) accept *any* iterable (list, tuple, generator).\n\n" +
      "### 2. R Base Set Operations\n" +
      "- **Vector-Based Semantics**: `union(x, y)`, `intersect(x, y)`, and `setdiff(x, y)` take vectors, coerce them to a common atomic type if needed, and return **unique** elements (duplicates are stripped automatically).\n" +
      "- **Order & Asymmetry**: `setdiff(x, y)` returns elements in `x` that are NOT in `y` (`x - y`), preserving first-appearance order in `x`. `setequal(x, y)` ignores duplicates and order.\n" +
      "- **Membership**: `is.element(el, set)` and `el %in% set` return a logical vector.",
    keyDetails: [
      "**`{}` vs `set()`**: `type({})` is `<class 'dict'>`; `type(set())` is `<class 'set'>`.",
      "**`remove()` vs `discard()`**: `s.remove(x)` raises `KeyError` if `x` is absent; `s.discard(x)` silently does nothing.",
      "**`frozenset` Use Cases**: Use `frozenset` as dictionary keys (e.g., undirected graph edges `frozenset({u, v})`) or as elements inside another `set`.",
      "**Symmetric Difference (`^`)**: `(A | B) - (A & B)` returns elements present in *either* `A` or `B`, but *not both*.",
      "**Subset/Superset Operators**: `A <= B` checks `A.issubset(B)`, `A < B` checks proper subset, and `A.isdisjoint(B)` returns `True` iff `A & B == set()`.",
      "**R Set Coercion**: `union(c(1, 2), c(\"2\", \"3\"))` coerces numbers to `character`, returning `c(\"1\", \"2\", \"3\")`.",
      "**R `setdiff` is Asymmetric**: `setdiff(A, B)` is generally NOT equal to `setdiff(B, A)` unless `setequal(A, B)` is `TRUE`.",
    ],
    formulas: [
      {
        id: "pyr-sets-f1",
        name: "Inclusion-Exclusion Principle for Two Sets",
        formula: "|A union B| = |A| + |B| - |A intersect B|",
        variables: "|A|, |B| = cardinalities of sets A and B; |A intersect B| = count of shared elements",
        conditions: "Applies to finite sets in both Python (len(A | B)) and R (length(union(A, B))).",
        example: "If |A| = 50, |B| = 40, and |A & B| = 12, then |A | B| = 50 + 40 - 12 = 78.",
        examApplication: "Reconciling unique client IDs across two trading segments when overlap is given.",
      },
      {
        id: "pyr-sets-f2",
        name: "Symmetric Difference Cardinality",
        formula: "|A ^ B| = |A | B| - |A & B| = |A - B| + |B - A|",
        variables: "A ^ B = elements in exactly one of A or B",
        conditions: "Useful for finding mismatched records between two snapshots.",
        example: "If |A| = 10, |B| = 8, |A & B| = 3, then |A ^ B| = (10 - 3) + (8 - 3) = 12.",
        examApplication: "Computing total unmatched audit records between Exchange and Clearing Corp logs.",
      },
    ],
    workedExample: {
      title: "Trade Settlement Reconciliation Using Python Set Algebra and R Set Functions",
      scenario:
        "Yesterday's settled IDs: `A = [101, 102, 103, 103]`. Today's settled IDs: `B = [102, 104, 105]`. Find: (1) unique IDs settled across both days, (2) IDs settled on both days, (3) IDs only in A, and (4) unmatched IDs across A and B.",
      expectedOutcome:
        "Deduplicated sets: `A = {101, 102, 103}`, `B = {102, 104, 105}`. Union `A | B = {101, 102, 103, 104, 105}`, Intersection `A & B = {102}`, Difference `A - B = {101, 103}`, Symmetric Difference `A ^ B = {101, 103, 104, 105}`.",
    },
    visual: {
      title: "Python Hash Set Slots and Set Algebra Operations",
      caption: "Hash buckets enforce uniqueness in O(1) average lookup time and power union, intersection, difference, and symmetric difference.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "set-a",
            title: "Set A",
            subtitle: "{101, 102, 103}",
            items: ["A - B = {101, 103}", "setdiff(A, B) in R"],
            tone: "accent",
          },
          {
            id: "set-inter",
            title: "Intersection (A & B)",
            subtitle: "{102}",
            items: ["Shared elements only", "intersect(A, B) in R"],
            tone: "success",
          },
          {
            id: "set-b",
            title: "Set B",
            subtitle: "{102, 104, 105}",
            items: ["B - A = {104, 105}", "setdiff(B, A) in R"],
            tone: "warn",
          },
          {
            id: "set-sym",
            title: "Symmetric Diff (A ^ B)",
            subtitle: "{101, 103, 104, 105}",
            items: ["(A | B) - (A & B)", "union(setdiff(A,B), setdiff(B,A))"],
            tone: "neutral",
          },
        ],
        links: [
          { from: "set-a", to: "set-inter", label: "A & B" },
          { from: "set-b", to: "set-inter", label: "A & B" },
          { from: "set-inter", to: "set-sym", label: "exclude" },
        ],
      },
      components: [
        { label: "Set A & Set B", desc: "Distinct hash-deduplicated collections of hashable items." },
        { label: "Intersection", desc: "O(min(|A|, |B|)) lookup iterating over the smaller set." },
        { label: "Symmetric Difference", desc: "Captures records unique to either A or B, excluding overlap." },
      ],
      walkthroughSteps: [
        "Convert input lists with duplicates into unique sets A and B.",
        "Compute A & B by probing each element of the smaller set in the larger hash table.",
        "Compute A - B and B - A to isolate one-sided discrepancies.",
        "Combine one-sided differences to obtain symmetric difference A ^ B.",
      ],
    },
    examples: [
      {
        title: "Python: set, frozenset, and Set Operators vs Methods",
        description: "Demonstrates deduplication, immutable frozenset keys, and binary set operators.",
        language: "python",
        code: `a = {101, 102, 103}
b = {102, 104, 105}

print("Union:", sorted(a | b))
print("Intersect:", a & b)
print("Diff A-B:", sorted(a - b))
print("SymDiff:", sorted(a ^ b))

# frozenset is hashable and can be a dict key or nested inside a set
edge = frozenset({101, 102})
weights = {edge: 4.5}
print("Edge weight:", weights[frozenset({102, 101})])`,
        output: `Union: [101, 102, 103, 104, 105]
Intersect: {102}
Diff A-B: [101, 103]
SymDiff: [101, 103, 104, 105]
Edge weight: 4.5`,
      },
      {
        title: "R: union(), intersect(), setdiff(), and setequal()",
        description: "Base R vector set operations automatically strip duplicates and preserve first-seen order.",
        language: "r",
        code: `a <- c(101, 102, 103, 103)
b <- c(102, 104, 105)

print(union(a, b))
print(intersect(a, b))
print(setdiff(a, b))
print(setequal(c(1, 2, 2), c(2, 1)))`,
        output: `[1] 101 102 103 104 105
[1] 102
[1] 101 103
[1] TRUE`,
      },
    ],
    prosCons: {
      advantages: [
        "O(1) average-case membership testing (`x in s`) vs O(n) for Python lists.",
        "Concise algebraic syntax (`|`, `&`, `-`, `^`) replaces nested filtering loops.",
        "Automatic deduplication during construction and union operations.",
      ],
      disadvantages: [
        "Python sets are unordered (cannot be indexed like `s[0]` or sliced).",
        "Python sets reject unhashable elements (`list`, `dict`, `set`); requires `tuple` or `frozenset`.",
        "R base set functions do linear/sort-based vector scans rather than persistent O(1) hash tables.",
      ],
      useCases: [
        "Deduplicating customer/PAN/ticker IDs before database insertion.",
        "Fast stop-word filtering in NLP pipelines (`token not in STOP_WORDS`).",
        "Graph visited-node tracking in BFS/DFS and audit log reconciliation.",
      ],
    },
    examPoints: [
      "`{}` creates an empty `dict` in Python; `set()` is mandatory for an empty set.",
      "`len({1, True, 1.0})` is `1` because `1 == True == 1.0` and all share the same hash.",
      "`s.discard(x)` never raises `KeyError`, whereas `s.remove(x)` raises `KeyError` when `x` is missing.",
      "In R, `setdiff(x, y)` is asymmetric and returns unique elements of `x` absent from `y`.",
      "A `frozenset` is immutable and hashable, making it valid inside another `set` or as a `dict` key.",
    ],
    relatedConceptIds: ["pyr-lists", "pyr-dicts-sets", "pyr-slicing"],
    quickRevision: [
      {
        id: "pyr-sets-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "What is the output of `len({1, True, 1.0, 2})` in Python?",
        options: ["1", "2", "3", "4"],
        correctOptionIndex: 1,
        answer: "2",
        explanation:
          "In Python, `1 == True == 1.0` and `hash(1) == hash(True) == hash(1.0)`, so they collide into a single set entry (`1`). Together with `2`, the set has length `2`.",
      },
      {
        id: "pyr-sets-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "Which Python statement creates an empty set?",
        options: ["s = {}", "s = set()", "s = []", "s = frozenset{}"],
        correctOptionIndex: 1,
        answer: "s = set()",
        explanation:
          "`{}` creates an empty dictionary (`dict`), `[]` creates an empty list, and `frozenset{}` is a syntax error. `set()` creates an empty set.",
      },
      {
        id: "pyr-sets-q3",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "Which method removes element `x` from a Python set `s` without raising `KeyError` if `x` is absent?",
        options: ["s.remove(x)", "s.pop(x)", "s.discard(x)", "del s[x]"],
        correctOptionIndex: 2,
        answer: "s.discard(x)",
        explanation:
          "`s.discard(x)` removes `x` if present and does nothing if absent. `s.remove(x)` raises `KeyError`, `pop()` takes no arguments, and sets do not support subscript deletion.",
      },
      {
        id: "pyr-sets-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Core Data Structures",
        question: "Given `A = {1, 2, 3}` and `B = {3, 4, 5}`, what does `A ^ B` evaluate to?",
        options: ["{3}", "{1, 2}", "{1, 2, 4, 5}", "{1, 2, 3, 4, 5}"],
        correctOptionIndex: 2,
        answer: "{1, 2, 4, 5}",
        explanation:
          "`^` computes the symmetric difference—elements in either `A` or `B` but not in their intersection `{3}`.",
      },
      {
        id: "pyr-sets-q5",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Core Data Structures",
        question: "In R, what does `setdiff(c(1, 2, 2, 3), c(2, 4))` return?",
        options: ["c(1, 3, 4)", "c(1, 3)", "c(4)", "c(1, 2, 3)"],
        correctOptionIndex: 1,
        answer: "c(1, 3)",
        explanation:
          "`setdiff(x, y)` returns unique elements in `x` that are not in `y`, stripping duplicates to yield `c(1, 3)`.",
      },
      {
        id: "pyr-sets-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        subtopic: "Core Data Structures",
        question: "Why does `s = {1, [2, 3]}` raise `TypeError` in Python, and how can you store `{2, 3}` inside `s`?",
        options: [
          "Lists are unhashable; convert `[2, 3]` to a `tuple` or `frozenset`",
          "Sets only allow integers; convert `[2, 3]` to a string",
          "Sets cannot contain nested sequences of any kind",
          "Use `s = set(1, [2, 3])` instead of curly braces",
        ],
        correctOptionIndex: 0,
        answer: "Lists are unhashable; convert `[2, 3]` to a `tuple` or `frozenset`",
        explanation:
          "Lists are mutable and unhashable (`__hash__ = None`). Replacing `[2, 3]` with an immutable, hashable `tuple` `(2, 3)` or `frozenset({2, 3})` makes it valid.",
      },
    ],
  },

  // ==========================================================================
  // 2. pyr-regex-groups
  // ==========================================================================
  {
    id: "pyr-regex-groups",
    title: "Regex Capture Groups, Lookaheads & Pattern Extraction (Email, PAN, Phone)",
    difficulty: "Intermediate",
    estimatedReadMins: 14,
    subtopic: "Text Parsing & Regex",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Heavily tested on Python re.findall() group-extraction behavior, non-capturing (?:...), and named groups (?P<name>...).",
      },
      {
        exam: "RBI",
        priority: "Moderate",
        note: "Applied in KYC validation patterns (PAN, IFSC, phone numbers, email extraction).",
      },
      {
        exam: "TRE",
        priority: "High",
        note: "Output-based MCQs on greedy vs lazy quantifiers (*? vs *) and lookahead zero-width assertions.",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**Regular expression capture groups** `(...)` isolate sub-matches for extraction or backreferencing, **non-capturing groups** `(?:...)` group tokens for quantifiers/alternation without storing a match, and **lookarounds** (`(?=...)`, `(?!...)`, `(?<=...)`, `(?<!...)`) assert context at a position without consuming characters (zero-width).",
    whyItExists:
      "Unstructured regulatory filings, KYC forms, and server logs pack structured identifiers (Indian PAN numbers, emails, phone numbers, currency amounts) inside noisy prose. Capture groups extract just the target fields in one pass, while lookaheads validate multi-condition constraints (such as password complexity or boundary checks) without overlapping match consumption.",
    howItWorks:
      "### 1. Capture Groups vs Non-Capturing Groups\n" +
      "- **Capturing `(...)`**: Stores matched text in `match.group(1)`, `match.group(2)`, etc. (`group(0)` is always the entire match).\n" +
      "- **Critical `re.findall()` Trap**: If a pattern has *no* capturing groups, `re.findall()` returns a list of full match strings. If it has *one* capturing group, `re.findall()` returns only that group's strings! If it has *two or more* groups, it returns a list of tuples.\n" +
      "- **Non-Capturing `(?:...)`**: Groups sub-expressions (e.g., `(?:\\+91-)?`) without polluting `re.findall()` output or group numbering.\n" +
      "- **Named Groups**: Python uses `(?P<user>...)` accessed via `m.group('user')` or `m.groupdict()`. R/PCRE (`perl = TRUE` or `stringr`) uses `(?<user>...)`.\n\n" +
      "### 2. Zero-Width Lookarounds\n" +
      "- **Positive Lookahead `(?=...)`**: Asserts that what follows matches `...`, without advancing the regex cursor.\n" +
      "- **Negative Lookahead `(?!...)`**: Asserts that what follows does NOT match `...`.\n" +
      "- **Positive/Negative Lookbehind `(?<=...)` / `(?<!...)`**: Asserts what immediately precedes the current position (in Python `re`, lookbehinds must be fixed-width).\n\n" +
      "### 3. Greedy vs Lazy Quantifiers & Raw Strings\n" +
      "- `*`, `+`, `{m,n}` are **greedy** (match as much as possible, then backtrack). Adding `?` (`*?`, `+?`) makes them **lazy** (match as little as possible).\n" +
      "- Always prefix Python regexes with `r\"...\"` (raw strings) so `\\d`, `\\b`, `\\s` are not interpreted as Python string escapes.",
    keyDetails: [
      "**`re.match()` vs `re.search()` vs `re.fullmatch()`**: `match()` anchors ONLY at index 0; `search()` scans anywhere in the string; `fullmatch()` requires the entire string to match.",
      "**Indian PAN Regex**: `r'^[A-Z]{5}[0-9]{4}[A-Z]$'` (5 uppercase letters, 4 digits, 1 uppercase letter).",
      "**`re.findall()` with Groups**: `re.findall(r'(\\w+)@(\\w+\\.\\w+)', text)` returns `[('user', 'domain.com')]` (tuples), NOT full email strings—use `(?:...)` if you want full emails.",
      "**Lookahead Zero-Width Property**: `r'\\d+(?= USD)'` matches `'500'` in `'500 USD'` without including `' USD'` in the match.",
      "**R Regex Backslashes & `stringr`**: Base R (`grep`, `grepl`, `regmatches`) uses `\\\\d` double-backslashes unless raw strings `r\"(...)\"` (R 4.0+) are used; `stringr::str_match()` returns a character matrix where column 1 is full match and columns 2+ are capture groups.",
      "**Backreference**: `r'\\b(\\w+)\\s+\\1\\b'` matches repeated adjacent words like `'the the'`.",
    ],
    formulas: [
      {
        id: "pyr-regex-f1",
        name: "Group Index Mapping in Python Match Objects",
        formula: "m.group(0) = full match; m.group(1..k) = k-th '(' left-to-right",
        variables: "k = 1-based index of opening parenthesis '(' excluding '(?:' and lookarounds",
        conditions: "Only capturing parentheses increment group indices; non-capturing (?:...) and (?=...) do not.",
        example: "Pattern r'(?:\\+91-)?([6-9]\\d{9})' has only 1 capturing group: m.group(1) is the 10-digit mobile number.",
        examApplication: "Predicting exact return structure of re.findall() and m.groups() in exam MCQs.",
      },
    ],
    workedExample: {
      title: "Extracting Email User/Domain, PAN, and +91 Phone Numbers",
      scenario:
        "Parse `'Contact: ria.sharma@sebi.gov.in, PAN: ABCDE1234F, Tel: +91-9876543210'` to extract (1) `(username, domain)` from email, (2) valid PAN, and (3) 10-digit mobile number without country code.",
      expectedOutcome:
        "Email groups: `('ria.sharma', 'sebi.gov.in')`; PAN: `'ABCDE1234F'`; Phone using non-capturing country code `(?:\\+91-)?([6-9]\\d{9})`: `'9876543210'`.",
    },
    visual: {
      title: "Regex Group Extraction and Zero-Width Lookahead Cursor Flow",
      caption: "Capturing parentheses record substrings while non-capturing groups and lookaheads guide matching without polluting output.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "1. Input Text",
            statusNote: "Raw string",
            cells: [
              { label: "PAN:", highlight: "dim" },
              { label: "ABCDE", highlight: "accent" },
              { label: "1234", highlight: "success" },
              { label: "F", highlight: "warn" },
              { label: " Tel:+91-", highlight: "dim" },
              { label: "9876543210", highlight: "accent" },
            ],
          },
          {
            stepTitle: "2. PAN Pattern r'\\b([A-Z]{5})(\\d{4})([A-Z])\\b'",
            statusNote: "3 capture groups",
            cells: [
              { label: "group(0): ABCDE1234F", highlight: "neutral" as "accent" },
              { label: "group(1): ABCDE", highlight: "accent" },
              { label: "group(2): 1234", highlight: "success" },
              { label: "group(3): F", highlight: "warn" },
            ],
          },
          {
            stepTitle: "3. Phone r'(?:\\+91-)?([6-9]\\d{9})'",
            statusNote: "1 capture group",
            cells: [
              { label: "(?:\\+91-)? skipped", highlight: "dim" },
              { label: "findall() -> ['9876543210']", highlight: "success" },
            ],
          },
        ],
      },
      components: [
        { label: "Capturing Group (...)", desc: "Saves matched substring into match groups and alters re.findall() return shape." },
        { label: "Non-Capturing (?:...)", desc: "Applies ? quantifier to +91- without creating an extra group." },
        { label: "Word Boundary \\b", desc: "Zero-width assertion ensuring PAN does not match inside a longer alphanumeric token." },
      ],
      walkthroughSteps: [
        "Compile or pass raw regex r'...' so backslashes reach the regex engine intact.",
        "Use (?:...) around optional prefixes like +91- so findall() returns only the 10-digit number.",
        "Use lookahead (?=...) when you need to verify trailing context without consuming it.",
      ],
    },
    examples: [
      {
        title: "Python: Named Groups, Non-Capturing Groups, and Lookahead",
        description: "Extracts email parts, validates PAN, and uses positive lookahead for INR amounts.",
        language: "python",
        code: `import re

text = "User: anil_01@rbi.org.in | PAN: ABCDE1234F | Fee: 1500 INR, Tax: 270 INR"

email_m = re.search(r"(?P<user>[\\w.]+)@(?P<domain>[\\w.]+)", text)
print("Email dict:", email_m.groupdict())

pan = re.findall(r"\\b[A-Z]{5}\\d{4}[A-Z]\\b", text)
print("PAN:", pan)

# Positive lookahead: digits followed by ' INR', without consuming ' INR'
amounts = re.findall(r"\\d+(?=\\s+INR)", text)
print("Amounts:", amounts)`,
        output: `Email dict: {'user': 'anil_01', 'domain': 'rbi.org.in'}
PAN: ['ABCDE1234F']
Amounts: ['1500', '270']`,
      },
      {
        title: "R: Capture Groups with regexec/regmatches and stringr",
        description: "Extracts PAN and email user/domain using base R perl=TRUE and stringr.",
        language: "r",
        code: `text <- "User: anil_01@rbi.org.in | PAN: ABCDE1234F"

# Base R capture groups with perl = TRUE
m <- regexec("([[:alnum:]_.]+)@([[:alnum:].]+)", text, perl = TRUE)
print(regmatches(text, m)[[1]])

# PAN validation
pan_valid <- grepl("^[A-Z]{5}[0-9]{4}[A-Z]$", "ABCDE1234F")
print(pan_valid)`,
        output: `[1] "anil_01@rbi.org.in" "anil_01"            "rbi.org.in"        
[1] TRUE`,
      },
    ],
    prosCons: {
      advantages: [
        "Extracts multiple structured fields from unstructured text in a single pass.",
        "Lookarounds enable complex multi-rule validation (e.g., password rules) without consuming characters.",
        "Named groups `(?P<name>...)` make large patterns self-documenting.",
      ],
      disadvantages: [
        "Catastrophic backtracking on nested quantifiers like `(a+)+` can freeze execution.",
        "Python `re.findall()` silently changes return type from `list[str]` to `list[tuple]` when 2+ groups are present.",
        "Python's built-in `re` requires fixed-width lookbehinds (variable-width needs the third-party `regex` module).",
      ],
      useCases: [
        "Validating KYC identifiers (PAN, Aadhaar format, IFSC, mobile numbers, emails).",
        "Parsing semi-structured server access logs into tabular DataFrame columns.",
        "Redacting sensitive patterns with `re.sub()` while keeping capture backreferences.",
      ],
    },
    examPoints: [
      "`re.match()` checks only at string index 0; `re.search()` scans the entire string.",
      "`re.findall()` with 1 group returns `list[str]` of that group; with 2+ groups it returns `list[tuple]`.",
      "`(?:...)` groups without capturing; `(?=...)` is a zero-width positive lookahead.",
      "Greedy `.*` matches longest possible substring; lazy `.*?` matches shortest possible substring.",
      "In R, `regmatches(x, regexec(pat, x))` returns full match at index 1 and capture groups at indices 2+.",
    ],
    relatedConceptIds: ["pyr-regex", "pyr-slicing", "pyr-files"],
    quickRevision: [
      {
        id: "pyr-regex-groups-q1",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Text Parsing & Regex",
        question: "What does `re.findall(r'(\\w+)@(\\w+)', 'a@b.com c@d.org')` return in Python?",
        options: [
          "['a@b', 'c@d']",
          "[('a', 'b'), ('c', 'd')]",
          "['a', 'b', 'c', 'd']",
          "[('a@b', 'a', 'b'), ('c@d', 'c', 'd')]",
        ],
        correctOptionIndex: 1,
        answer: "[('a', 'b'), ('c', 'd')]",
        explanation:
          "When a regex has two or more capturing groups, `re.findall()` returns a list of tuples containing only the captured group strings.",
      },
      {
        id: "pyr-regex-groups-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Text Parsing & Regex",
        question: "What is the output of `re.findall(r'<.*?>', '<b>hi</b><i>ok</i>')`?",
        options: ["['<b>hi</b><i>ok</i>']", "['<b>', '</b>', '<i>', '</i>']", "['hi', 'ok']", "['<b>hi</b>']"],
        correctOptionIndex: 1,
        answer: "['<b>', '</b>', '<i>', '</i>']",
        explanation:
          "`*?` is a lazy quantifier, so `<.*?>` stops at the nearest closing `>`, matching each HTML tag separately rather than spanning the whole string.",
      },
      {
        id: "pyr-regex-groups-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "Text Parsing & Regex",
        question: "Which construct groups sub-patterns for alternation or repetition WITHOUT creating a numbered capture group?",
        options: ["(?=pattern)", "(?:pattern)", "(?P<p>pattern)", "(?!pattern)"],
        correctOptionIndex: 1,
        answer: "(?:pattern)",
        explanation:
          "`(?:pattern)` is a non-capturing group. `(?=...)` and `(?!...)` are lookahead assertions, while `(?P<p>...)` creates a named capturing group.",
      },
      {
        id: "pyr-regex-groups-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Text Parsing & Regex",
        question: "What does `re.findall(r'\\d+(?=%)', '50% and 20px')` return?",
        options: ["['50%']", "['50', '20']", "['50']", "['%']"],
        correctOptionIndex: 2,
        answer: "['50']",
        explanation:
          "`(?=%)` is a zero-width positive lookahead: it requires `%` immediately after the digits, so `50` matches (and `%` is not included), while `20` fails.",
      },
      {
        id: "pyr-regex-groups-q5",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Text Parsing & Regex",
        question: "Which Python `re` function returns `None` for `re.match(r'\\d+', 'ID: 42')` while succeeding with `re.search()`?",
        options: [
          "re.match() only checks at the start of the string (index 0)",
          "re.match() does not support \\d+",
          "re.match() requires raw strings only for digits",
          "re.search() is case-insensitive by default",
        ],
        correctOptionIndex: 0,
        answer: "re.match() only checks at the start of the string (index 0)",
        explanation:
          "`re.match()` is anchored at index 0 (`'I'` is not a digit), whereas `re.search()` scans forward to find `'42'`.",
      },
      {
        id: "pyr-regex-groups-q6",
        type: "Scenario",
        difficulty: "Intermediate",
        subtopic: "Text Parsing & Regex",
        question: "Which regex accurately validates a standard 10-character Indian PAN (5 uppercase letters, 4 digits, 1 uppercase letter)?",
        options: [
          "r'^[A-Z]{5}\\d{4}[A-Z]$'",
          "r'^[a-z]{5}\\d{4}[a-z]$'",
          "r'^[A-Z]{4}\\d{5}[A-Z]$'",
          "r'^\\w{5}\\d{4}\\w$'",
        ],
        correctOptionIndex: 0,
        answer: "r'^[A-Z]{5}\\d{4}[A-Z]$'",
        explanation:
          "A PAN has exactly 5 uppercase letters `[A-Z]{5}`, followed by 4 digits `\\d{4}`, ending with 1 uppercase letter `[A-Z]`, anchored by `^` and `$`.",
      },
    ],
  },

  // ==========================================================================
  // 3. pyr-oop-classes
  // ==========================================================================
  {
    id: "pyr-oop-classes",
    title: "OOP Classes, __init__, Dunder Methods & R S3/R6 Objects",
    difficulty: "Intermediate",
    estimatedReadMins: 13,
    subtopic: "Functions & OOP",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Tested on self parameter, class vs instance attributes, MRO/super(), and dunder methods (__str__ vs __repr__, __len__, __eq__).",
      },
      {
        exam: "RBI",
        priority: "Moderate",
        note: "Conceptual questions comparing Python class-based OOP with R S3 generic dispatch and R6 reference semantics.",
      },
      {
        exam: "TRE",
        priority: "High",
        note: "Output-based MCQs on shared mutable class attributes, inheritance, and method overriding.",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "In **Python**, a `class` is a blueprint for objects combining state (attributes) and behavior (methods), where `__init__` initializes instance state and **dunder (double-underscore) methods** like `__repr__`, `__len__`, and `__add__` hook into built-in operators. In **R**, OOP spans functional **S3** (lightweight class attributes dispatched via `UseMethod()`), formal **S4**, and mutable **R6** classes with reference semantics.",
    whyItExists:
      "Analytical libraries such as scikit-learn estimators, PyTorch modules, and Pandas DataFrames rely on OOP and dunder protocols (`len(df)`, `df1 + df2`, `model.fit()`). Meanwhile, R's `lm()` and `summary()` rely on S3 generic dispatch so one function name adapts cleanly to dozens of statistical model objects.",
    howItWorks:
      "### 1. Python Classes: `__new__`, `__init__`, and `self`\n" +
      "- `__new__(cls, ...)` allocates and returns the new instance; `__init__(self, ...)` initializes its attributes and **must return `None`**.\n" +
      "- `self` is passed explicitly as the first parameter of every instance method (`obj.method(x)` translates to `Class.method(obj, x)`).\n" +
      "- **Class vs Instance Attribute Trap**: Attributes defined directly in the class body are shared across all instances. Mutating a mutable class attribute (like `items = []`) via `self.items.append(x)` mutates it for *every* instance!\n\n" +
      "### 2. Essential Dunder (Magic) Methods\n" +
      "- `__repr__(self)`: Unambiguous developer representation (used in REPL/containers); fallback if `__str__` is missing.\n" +
      "- `__str__(self)`: Human-readable string for `print(obj)` and `str(obj)`.\n" +
      "- `__len__(self)`, `__eq__(self, other)`, `__lt__(self, other)`, `__add__(self, other)`: Enable `len()`, `==`, `<`, `+`.\n\n" +
      "### 3. Inheritance, `super()`, and `@classmethod` / `@staticmethod`\n" +
      "- `super().__init__(...)` follows the **C3 Linearization MRO** (`ClassName.__mro__`) to avoid duplicate parent calls in multiple inheritance.\n" +
      "- `@classmethod` receives `cls` (alternative constructors); `@staticmethod` receives neither `self` nor `cls`.\n\n" +
      "### 4. R S3 vs R6\n" +
      "- **S3**: Attach `class(obj) <- \"portfolio\"` to a list; `print.portfolio` is invoked automatically when `print(obj)` calls `UseMethod(\"print\")`. Uses copy-on-modify.\n" +
      "- **R6**: `R6Class(\"Account\", public = list(...))` creates objects with **in-place reference semantics** (`self$balance`), matching Python/Java OOP.",
    keyDetails: [
      "**`__init__` Return Rule**: Returning anything other than `None` from `__init__` raises `TypeError`.",
      "**`__str__` vs `print([obj])`**: `print(obj)` calls `__str__`; printing a list `[obj]` calls `__repr__` on each element.",
      "**Name Mangling**: Leading double underscore `__secret` (without trailing `__`) is mangled to `_ClassName__secret` to avoid accidental subclass collisions.",
      "**`isinstance(obj, Base)` vs `type(obj) is Base`**: `isinstance()` returns `True` for subclasses; `type() is` checks exact class identity only.",
      "**R S3 Dispatch**: Generic `summary(x)` checks `class(x)` in order and calls `summary.<class>(x)` or falls back to `summary.default(x)`.",
      "**R6 Reference Semantics**: Assigning `b <- a` on an R6 object shares the same underlying environment—mutating `b` mutates `a` (unlike standard R lists).",
    ],
    formulas: [
      {
        id: "pyr-oop-f1",
        name: "Attribute Lookup Order in Python",
        formula: "instance.__dict__ -> Class.__dict__ -> Base classes (MRO) -> __getattr__",
        variables: "MRO = Method Resolution Order computed by C3 linearization (Class.__mro__)",
        conditions: "Data descriptors on the class take precedence over instance.__dict__.",
        example: "If x is not in obj.__dict__, Python checks obj.__class__.__dict__ and then parent classes.",
        examApplication: "Tracing whether a lookup reads an instance attribute or a shared class attribute.",
      },
    ],
    workedExample: {
      title: "Portfolio Value Class with Dunder Methods vs R S3 Generic",
      scenario:
        "Create a `Portfolio` class storing holdings, supporting `len(p)` and `p1 + p2` in Python, and compare with an R S3 `summary.portfolio` method.",
      expectedOutcome:
        "In Python, `__len__` returns the number of tickers and `__add__` merges two portfolios into a new `Portfolio`. In R, setting `class(p) <- \"portfolio\"` routes `summary(p)` to `summary.portfolio(p)`.",
    },
    visual: {
      title: "Python Attribute Lookup and R S3 vs R6 Object Models",
      caption: "Python resolves attributes via instance dict then MRO; R S3 dispatches generics by class vector while R6 encapsulates mutable environments.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "py-inst",
            title: "Python Instance",
            subtitle: "obj.__dict__",
            items: ["Per-object state", "Set inside __init__(self)"],
            tone: "accent",
          },
          {
            id: "py-cls",
            title: "Python Class & MRO",
            subtitle: "Class.__mro__",
            items: ["Shared methods & class vars", "Dunders: __repr__, __len__"],
            tone: "success",
          },
          {
            id: "r-s3",
            title: "R S3 Object",
            subtitle: "list + class attr",
            items: ["UseMethod() dispatch", "Copy-on-modify"],
            tone: "neutral",
          },
          {
            id: "r-r6",
            title: "R6 Object",
            subtitle: "R6Class environment",
            items: ["self$field mutation", "Reference semantics"],
            tone: "warn",
          },
        ],
        links: [
          { from: "py-inst", to: "py-cls", label: "fallback lookup" },
          { from: "r-s3", to: "r-r6", label: "mutable OOP alt" },
        ],
      },
      components: [
        { label: "Instance __dict__", desc: "Stores instance-specific attributes initialized via self.attr = val." },
        { label: "Class & MRO", desc: "Holds methods, dunder hooks, and shared class attributes." },
        { label: "R S3 vs R6", desc: "S3 is functional generic dispatch; R6 is encapsulated mutable OOP." },
      ],
      walkthroughSteps: [
        "Python calls __init__(self, ...) after object allocation to populate instance __dict__.",
        "Built-ins like len(obj) and str(obj) invoke __len__ and __str__ on the class.",
        "In R, S3 checks class(x) inside UseMethod() to pick the matching generic method.",
      ],
    },
    examples: [
      {
        title: "Python: Class, Instance vs Class Attribute, and Dunder Methods",
        description: "Shows __init__, __repr__, __len__, and __add__ on a Portfolio class.",
        language: "python",
        code: `class Portfolio:
    currency = "INR"  # class attribute

    def __init__(self, owner, holdings=None):
        self.owner = owner
        self.holdings = dict(holdings or {})  # instance attribute

    def __len__(self):
        return len(self.holdings)

    def __add__(self, other):
        merged = self.holdings.copy()
        for k, v in other.holdings.items():
            merged[k] = merged.get(k, 0) + v
        return Portfolio(f"{self.owner}+{other.owner}", merged)

    def __repr__(self):
        return f"Portfolio({self.owner!r}, {self.holdings})"

p1 = Portfolio("A", {"TCS": 10})
p2 = Portfolio("B", {"TCS": 5, "INFY": 8})
p3 = p1 + p2
print(len(p3), p3)`,
        output: `2 Portfolio('A+B', {'TCS': 15, 'INFY': 8})`,
      },
      {
        title: "R: S3 Generic Method Dispatch",
        description: "Defines a custom S3 class and print method using UseMethod dispatch.",
        language: "r",
        code: `p <- list(owner = "A", holdings = c(TCS = 10, INFY = 8))
class(p) <- "portfolio"

print.portfolio <- function(x, ...) {
  cat("Owner:", x$owner, "| Count:", length(x$holdings), "\\n")
}

print(p)`,
        output: `Owner: A | Count: 2`,
      },
    ],
    prosCons: {
      advantages: [
        "Dunder methods let custom analytics objects integrate seamlessly with `+`, `len()`, `in`, and `print()`.",
        "Python `super()` + C3 MRO cleanly handles cooperative multiple inheritance.",
        "R S3 is zero-boilerplate and powers almost all of base R and CRAN statistical packages.",
      ],
      disadvantages: [
        "Mutable default arguments (`def __init__(self, items=[])`) or mutable class attributes cause subtle cross-instance aliasing.",
        "R S3 lacks formal field validation—any list can be tagged with `class(x) <- \"foo\"`.",
      ],
      useCases: [
        "Custom scikit-learn-style transformers (`fit`, `transform`) and PyTorch `nn.Module` layers.",
        "Operator-overloaded financial models (`Money`, `Portfolio`, `TimeSeries`).",
        "Returning structured statistical model objects in R (`lm`, `glm`) with custom `summary()` and `plot()` methods.",
      ],
    },
    examPoints: [
      "`__init__` initializes an already-created instance and must return `None` (`__new__` creates it).",
      "Mutable class attributes (e.g., `tags = []` in class body) are shared by all instances unless shadowed on `self`.",
      "`@classmethod` takes `cls` as first argument; `@staticmethod` takes neither `self` nor `cls`.",
      "If only `__repr__` is defined, both `repr(x)` and `str(x)` / `print(x)` use it.",
      "R S3 uses `UseMethod()` copy-on-modify dispatch; R6 uses mutable reference semantics via environments.",
    ],
    relatedConceptIds: ["pyr-classes-funcs", "pyr-lists", "pyr-dicts-sets"],
    quickRevision: [
      {
        id: "pyr-oop-classes-q1",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Functions & OOP",
        question: "Given `class Bag: items = []` with `a = Bag(); b = Bag(); a.items.append(1)`, what is `b.items`?",
        options: ["[]", "[1]", "Raises AttributeError", "None"],
        correctOptionIndex: 1,
        answer: "[1]",
        explanation:
          "`items` is a mutable class attribute shared by all instances of `Bag`. Mutating `a.items` in-place via `.append(1)` modifies the shared list seen by `b.items`.",
      },
      {
        id: "pyr-oop-classes-q2",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Functions & OOP",
        question: "What happens if `__init__` explicitly executes `return 42` in Python?",
        options: [
          "The constructor returns 42 instead of the object",
          "Python raises TypeError: __init__() should return None",
          "42 is stored in self.__return__",
          "It is silently ignored",
        ],
        correctOptionIndex: 1,
        answer: "Python raises TypeError: __init__() should return None",
        explanation:
          "In Python, `__init__` is an initializer, not an allocator; returning anything other than `None` raises a `TypeError`.",
      },
      {
        id: "pyr-oop-classes-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "Functions & OOP",
        question: "If a class defines `__repr__` and `__str__`, which method is called by `print([obj])`?",
        options: ["__str__", "__repr__", "__format__", "__print__"],
        correctOptionIndex: 1,
        answer: "__repr__",
        explanation:
          "Printing a container like a `list` calls `__str__` on the list itself, which in turn calls `__repr__` on each contained element.",
      },
      {
        id: "pyr-oop-classes-q4",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Functions & OOP",
        question: "What is the first parameter passed automatically to a `@classmethod` in Python?",
        options: ["self (the instance)", "cls (the class object)", "super (the parent class)", "No automatic parameter"],
        correctOptionIndex: 1,
        answer: "cls (the class object)",
        explanation:
          "Instance methods receive `self`, class methods (`@classmethod`) receive `cls`, and static methods (`@staticmethod`) receive no implicit first argument.",
      },
      {
        id: "pyr-oop-classes-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        subtopic: "Functions & OOP",
        question: "How does R's `R6` class system differ from `S3`?",
        options: [
          "R6 uses reference semantics (in-place mutation), whereas S3 uses copy-on-modify",
          "R6 does not support methods",
          "S3 requires formal slot declarations while R6 does not",
          "R6 only works with atomic numeric vectors",
        ],
        correctOptionIndex: 0,
        answer: "R6 uses reference semantics (in-place mutation), whereas S3 uses copy-on-modify",
        explanation:
          "R6 objects are backed by R environments and support encapsulated in-place mutation (`self$x <- ...`), unlike S3's functional copy-on-modify semantics.",
      },
      {
        id: "pyr-oop-classes-q6",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        subtopic: "Functions & OOP",
        question: "Which dunder method must a Python class implement so that `len(obj)` works?",
        options: ["__size__", "__count__", "__len__", "__length__"],
        correctOptionIndex: 2,
        answer: "__len__",
        explanation:
          "The built-in `len(obj)` function delegates directly to `obj.__len__()`, which must return a non-negative integer.",
      },
    ],
  },
];

export const PYR_ANALYTICS_EXTRA_CONCEPTS: CoreCSConcept[] = [
  // ==========================================================================
  // 4. pyr-df-groupby-merge
  // ==========================================================================
  {
    id: "pyr-df-groupby-merge",
    title: "DataFrame GroupBy, Aggregation & Joins (Pandas merge vs R dplyr)",
    difficulty: "Intermediate",
    estimatedReadMins: 14,
    subtopic: "Tabular Data Manipulation",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Core analytics topic: split-apply-combine, named aggregation, transform() vs agg(), and inner/left/outer/cross joins in Pandas and dplyr.",
      },
      {
        exam: "RBI",
        priority: "High",
        note: "Tested on relational DataFrame merges, duplicate key Cartesian blow-ups, and grouped financial summaries.",
      },
      {
        exam: "TRE",
        priority: "Moderate",
        note: "MCQs on pd.merge(how=...) vs dplyr::left_join()/inner_join() and group_by() %>% summarise().",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**GroupBy (Split-Apply-Combine)** partitions a DataFrame by key columns, applies an aggregation or window transformation per group, and combines the results. **Merging/Joining** combines two tables horizontally on matching key columns using `pd.merge()` in Pandas or `dplyr::*_join()` (`inner_join`, `left_join`, `right_join`, `full_join`) in R.",
    whyItExists:
      "Raw analytics datasets are normalized across separate tables (e.g., `orders` and `customers`) and recorded at transaction granularity. Analysts must join reference attributes onto transactions and aggregate metrics by sector, branch, or date—mirroring SQL `JOIN` + `GROUP BY` directly in memory.",
    howItWorks:
      "### 1. Split-Apply-Combine in Pandas & dplyr\n" +
      "- **`agg()` (Reduction)**: Collapses each group to a single summary row (e.g., `df.groupby('dept')['sal'].agg(['mean', 'max'])`). Named agg: `df.groupby('dept').agg(avg_sal=('sal', 'mean'))`.\n" +
      "- **`transform()` (Broadcast)**: Returns a Series with the **exact same index/length** as the original DataFrame (e.g., group mean subtracted from each row for z-scores), unlike `agg()` which shrinks rows.\n" +
      "- **`NA` / `NaN` in Group Keys**: By default in Pandas, `groupby(..., dropna=True)` **drops** groups whose key is `NaN`; in R `dplyr::group_by()`, `NA` is kept as its own group!\n\n" +
      "### 2. Joins: Pandas `pd.merge()` vs `df.join()` vs `dplyr`\n" +
      "- `pd.merge(left, right, on='id', how='inner')` supports `how` in `{'inner', 'left', 'right', 'outer', 'cross'}`.\n" +
      "- `left_on` / `right_on` join columns with different names; `validate='many_to_one'` catches unexpected duplicate keys.\n" +
      "- **Duplicate Key Blow-Up**: If `left` has $m$ rows and `right` has $n$ rows for the same key, an inner/left join produces **$m \\times n$** rows.\n" +
      "- **R `dplyr`**: `inner_join(x, y, by = 'id')`, `left_join()`, `full_join()`, plus filtering joins `semi_join()` (rows in x with a match in y, no columns added) and `anti_join()` (rows in x with NO match in y).",
    keyDetails: [
      "**`agg()` vs `transform()`**: `agg()` reduces $N$ rows to $G$ group rows; `transform()` preserves all $N$ rows for row-level normalization.",
      "**`as_index=False`**: `df.groupby('dept', as_index=False)['sal'].mean()` keeps `'dept'` as a normal column instead of turning it into the index.",
      "**`pd.merge` vs `df.join`**: `pd.merge()` joins on columns by default; `df.join()` joins on the **index** by default.",
      "**Overlapping Non-Key Columns**: `pd.merge()` appends `_x` and `_y` suffixes (customizable via `suffixes=`); `dplyr` appends `.x` and `.y`.",
      "**`dplyr::ungroup()`**: `summarise()` peels off one grouping level by default; always call `ungroup()` (or `.groups = 'drop'`) before downstream row-wise mutations.",
      "**`anti_join(x, y)`**: The fastest idiomatic way in R to find orphan keys in `x` missing from `y`.",
    ],
    formulas: [
      {
        id: "pyr-df-groupby-f1",
        name: "Join Output Row Count for a Key Value",
        formula: "rows(k) = count_left(k) * count_right(k)",
        variables: "count_left(k), count_right(k) = multiplicity of key k in left and right tables",
        conditions: "Applies to inner joins (and matched keys in outer joins). Total rows = sum over all matched keys k (+ unmatched rows for outer joins).",
        example: "If key 'TCS' appears 3 times in left and 2 times in right, inner join emits 3 * 2 = 6 rows for 'TCS'.",
        examApplication: "Predicting output row counts and spotting unintended many-to-many join explosions.",
      },
    ],
    workedExample: {
      title: "Joining Trades with Sectors and Computing Sector Turnover",
      scenario:
        "Trades: `[(id=1, sec='IT', amt=100), (id=2, sec='IT', amt=200), (id=3, sec='FIN', amt=150)]`. Sectors: `[(sec='IT', tax=0.1), (sec='FIN', tax=0.2)]`. Left-join on `sec`, then compute total `amt` per `sec`.",
      expectedOutcome:
        "Left join attaches `tax` to all 3 rows; `groupby('sec')['amt'].sum()` produces `FIN: 150`, `IT: 300`.",
    },
    visual: {
      title: "Split-Apply-Combine and Left Join Table Transformation",
      caption: "GroupBy collapses rows per key, while merge/left_join enriches each row horizontally from a lookup table.",
      spec: {
        kind: "table-transform",
        beforeTitle: "Trades (Left) & Sectors (Right)",
        beforeHeaders: ["id", "sec", "amt"],
        beforeRows: [
          ["1", "IT", "100"],
          ["2", "IT", "200"],
          ["3", "FIN", "150"],
        ],
        afterTitle: "After left_join on sec & groupby('sec').sum()",
        afterTables: [
          {
            name: "Left Join Result",
            headers: ["id", "sec", "amt", "tax"],
            rows: [
              ["1", "IT", "100", "0.1"],
              ["2", "IT", "200", "0.1"],
              ["3", "FIN", "150", "0.2"],
            ],
          },
          {
            name: "GroupBy Summary",
            headers: ["sec", "total_amt", "trade_count"],
            rows: [
              ["FIN", "150", "1"],
              ["IT", "300", "2"],
            ],
          },
        ],
      },
      components: [
        { label: "Left Join", desc: "Retains all 3 trade rows and attaches matching sector tax." },
        { label: "Split", desc: "Partitions rows into IT (2 rows) and FIN (1 row) buckets." },
        { label: "Apply & Combine", desc: "Sums amt and counts rows per bucket into a 2-row summary." },
      ],
      walkthroughSteps: [
        "Match each trade's sec key against the Sectors lookup table.",
        "Group the enriched DataFrame by sec.",
        "Compute sum and count per group using named aggregation.",
      ],
    },
    examples: [
      {
        title: "Pandas: pd.merge, groupby().agg(), and transform()",
        description: "Performs a left join, group summary, and group-wise mean broadcast.",
        language: "python",
        code: `import pandas as pd

trades = pd.DataFrame({"id": [1, 2, 3], "sec": ["IT", "IT", "FIN"], "amt": [100, 200, 150]})
sectors = pd.DataFrame({"sec": ["IT", "FIN"], "tax": [0.1, 0.2]})

merged = pd.merge(trades, sectors, on="sec", how="left")
merged["sec_avg"] = merged.groupby("sec")["amt"].transform("mean")
summary = merged.groupby("sec", as_index=False).agg(total=("amt", "sum"), n=("id", "count"))

print(merged[["id", "sec", "amt", "sec_avg"]])
print(summary)`,
        output: `   id  sec  amt  sec_avg
0   1   IT  100    150.0
1   2   IT  200    150.0
2   3  FIN  150    150.0
   sec  total  n
0  FIN    150  1
1   IT    300  2`,
      },
      {
        title: "R (dplyr): left_join, group_by, and summarise",
        description: "Equivalent dplyr pipeline using left_join and summarise with .groups = 'drop'.",
        language: "r",
        code: `library(dplyr)

trades <- data.frame(id = 1:3, sec = c("IT", "IT", "FIN"), amt = c(100, 200, 150))
sectors <- data.frame(sec = c("IT", "FIN"), tax = c(0.1, 0.2))

summary <- trades %>%
  left_join(sectors, by = "sec") %>%
  group_by(sec) %>%
  summarise(total = sum(amt), n = n(), .groups = "drop")

print(summary)`,
        output: `# A tibble: 2 x 3
  sec   total     n
  <chr> <dbl> <int>
1 FIN     150     1
2 IT      300     2`,
      },
    ],
    prosCons: {
      advantages: [
        "Vectorized C/C++ hash-join and groupby engines handle millions of rows orders of magnitude faster than Python loops.",
        "`validate='one_to_one'` / `relationship='many-to-one'` prevents silent Cartesian row explosions.",
        "`dplyr` pipes (`%>%` or `|>`) provide readable, SQL-like declarative transformations.",
      ],
      disadvantages: [
        "Joining on duplicate keys without `validate` can silently multiply rows and exhaust memory.",
        "Pandas `groupby` drops `NaN` keys by default unless `dropna=False` is passed.",
      ],
      useCases: [
        "Enriching transaction logs with customer KYC or product master tables.",
        "Computing department/sector KPIs, rolling cohorts, and group-demeaned features.",
        "Identifying missing/orphan records via `how='left'` + `isna()` or `dplyr::anti_join()`.",
      ],
    },
    examPoints: [
      "`pd.merge()` defaults to `how='inner'` and joins on columns; `df.join()` defaults to `how='left'` and joins on index.",
      "`groupby().transform()` preserves original row count; `groupby().agg()` reduces to one row per group.",
      "If key `k` appears $m$ times in left and $n$ times in right, an inner join yields $m \\times n$ rows for `k`.",
      "Pandas `groupby()` excludes `NaN` keys by default (`dropna=True`); R `dplyr::group_by()` retains `NA` as a group.",
      "`dplyr::anti_join(x, y)` returns rows in `x` that have no match in `y` without adding columns from `y`.",
    ],
    relatedConceptIds: ["pyr-dataframes", "pyr-reshaping", "pyr-pivot-stack"],
    quickRevision: [
      {
        id: "pyr-df-groupby-merge-q1",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "Which Pandas method returns a Series with the SAME length as the original DataFrame so it can be assigned back as a new column?",
        options: [
          "df.groupby('dept')['sal'].agg('mean')",
          "df.groupby('dept')['sal'].transform('mean')",
          "df.groupby('dept')['sal'].describe()",
          "df.groupby('dept')['sal'].nunique()",
        ],
        correctOptionIndex: 1,
        answer: "df.groupby('dept')['sal'].transform('mean')",
        explanation:
          "`transform()` broadcasts the group aggregate back to every row's original index, whereas `agg()`, `describe()`, and `nunique()` collapse each group to a summary.",
      },
      {
        id: "pyr-df-groupby-merge-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "Table A has 3 rows with key `k='X'`, and Table B has 4 rows with key `k='X'`. How many rows with `k='X'` appear in `pd.merge(A, B, on='k', how='inner')`?",
        options: ["3", "4", "7", "12"],
        correctOptionIndex: 3,
        answer: "12",
        explanation:
          "Relational joins form the Cartesian product per matching key: $3 \\times 4 = 12$ rows.",
      },
      {
        id: "pyr-df-groupby-merge-q3",
        type: "Comparison",
        difficulty: "Beginner",
        subtopic: "Tabular Data Manipulation",
        question: "What are the default join type (`how`) and join target of `pd.merge(df1, df2)`?",
        options: [
          "how='left', joins on index",
          "how='inner', joins on common columns",
          "how='outer', joins on common columns",
          "how='inner', joins on index",
        ],
        correctOptionIndex: 1,
        answer: "how='inner', joins on common columns",
        explanation:
          "`pd.merge()` defaults to `how='inner'` on overlapping column names, whereas `df1.join(df2)` defaults to `how='left'` on the index.",
      },
      {
        id: "pyr-df-groupby-merge-q4",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "In R's `dplyr`, which join returns all rows from `x` that do NOT have a matching key in `y`, without adding any columns from `y`?",
        options: ["left_join(x, y)", "semi_join(x, y)", "anti_join(x, y)", "full_join(x, y)"],
        correctOptionIndex: 2,
        answer: "anti_join(x, y)",
        explanation:
          "`anti_join(x, y)` is a filtering join that keeps only unmatched rows of `x`. `semi_join(x, y)` keeps matched rows of `x` without `y`'s columns.",
      },
      {
        id: "pyr-df-groupby-merge-q5",
        type: "Debugging",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "Why might `df.groupby('region')['sales'].sum()` omit rows where `region` is `NaN` in Pandas?",
        options: [
          "sum() cannot add rows with NaN keys",
          "groupby() defaults to dropna=True, excluding NaN group keys",
          "NaN keys raise a ValueError unless filled first",
          "groupby() converts NaN keys to 0",
        ],
        correctOptionIndex: 1,
        answer: "groupby() defaults to dropna=True, excluding NaN group keys",
        explanation:
          "Pandas `groupby()` has `dropna=True` by default; pass `dropna=False` to include `NaN` as an explicit group.",
      },
      {
        id: "pyr-df-groupby-merge-q6",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Tabular Data Manipulation",
        question: "Which `pd.merge()` parameter raises an error if a supposed lookup table unexpectedly contains duplicate join keys?",
        options: ["suffixes=", "indicator=True", "validate='many_to_one'", "sort=False"],
        correctOptionIndex: 2,
        answer: "validate='many_to_one'",
        explanation:
          "`validate='many_to_one'` (or `'m:1'`) verifies that join keys are unique in the right DataFrame and raises `MergeError` if duplicates exist.",
      },
    ],
  },

  // ==========================================================================
  // 5. pyr-df-missing-clean
  // ==========================================================================
  {
    id: "pyr-df-missing-clean",
    title: "Handling Missing Data (isna, dropna, fillna, Imputation) & Duplicates",
    difficulty: "Beginner",
    estimatedReadMins: 11,
    subtopic: "Data Cleaning & Preprocessing",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Heavily tested on NaN/NA propagation (NaN == NaN is False), isna() vs is.na(), dropna(how/subset/thresh), fillna/ffill, and duplicated().",
      },
      {
        exam: "RBI",
        priority: "High",
        note: "Practical scenarios on mean/median imputation, time-series forward-fill, and deduplicating transaction records.",
      },
      {
        exam: "TRE",
        priority: "High",
        note: "Direct output-based MCQs on na.rm = TRUE in R, skipna = True in Pandas, and drop_duplicates(keep=...).",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**Missing data handling** detects (`isna()` / `is.na()`), filters (`dropna()` / `na.omit()`), or imputes (`fillna()` / `tidyr::replace_na()`) absent values (`NaN`, `None`, `pd.NA`, `NA`), while **deduplication** (`duplicated()`, `drop_duplicates()`, `distinct()`) identifies and removes repeated records.",
    whyItExists:
      "Real-world financial feeds, survey responses, and sensor logs arrive with missing fields and duplicate transmissions. Statistical models crash or bias results on `NA`/`NaN`, and duplicate rows inflate sums and counts—making cleaning the mandatory first stage of every analytics pipeline.",
    howItWorks:
      "### 1. Missing Value Semantics: Python/Pandas vs R\n" +
      "- **IEEE-754 `NaN` Trap**: `np.nan == np.nan` evaluates to **`False`**! Never test missingness with `== None` or `== np.nan`; always use `pd.isna(x)` or `df.isna()`.\n" +
      "- **Pandas Aggregation (`skipna=True`)**: `df['col'].mean()` ignores `NaN` by default. **Opposite in R**: `mean(c(10, NA, 20))` returns **`NA`** unless you pass `na.rm = TRUE`!\n" +
      "- **Type Promotion**: Inserting `np.nan` into an integer NumPy array coerces it to `float64` (unless using Pandas nullable `Int64` with `pd.NA`).\n\n" +
      "### 2. Dropping & Imputing (`dropna` & `fillna`)\n" +
      "- `df.dropna(axis=0, how='any', subset=['price'], thresh=None)`: `how='any'` drops a row if *any* value is missing; `how='all'` drops only if *all* values are missing; `thresh=k` requires at least `k` non-NA values to keep the row.\n" +
      "- `df.fillna(value)` / `df.ffill()` (forward-fill) / `df.bfill()` (backward-fill) / `df.interpolate()` (linear).\n" +
      "- **Mean vs Median Imputation**: Use **median** when numeric data is skewed or has outliers; use **mode** for categorical columns.\n\n" +
      "### 3. Duplicate Detection & Removal\n" +
      "- `df.duplicated(subset=['id'], keep='first')`: marks subsequent occurrences as `True` (`keep='last'` keeps last; `keep=False` marks *all* duplicates `True`).\n" +
      "- `df.drop_duplicates(subset=['id'], keep='first')` removes duplicate rows.\n" +
      "- In R: `duplicated(x)` / `unique(df)` in base R, or `dplyr::distinct(df, id, .keep_all = TRUE)`.",
    keyDetails: [
      "**`np.nan == np.nan` is `False`**: Always use `isna()` / `notna()` in Pandas and `is.na()` in R.",
      "**R `na.rm = TRUE` vs Pandas `skipna = True`**: R `mean(v)` returns `NA` if any `NA` exists; Pandas `s.mean()` skips `NaN` by default.",
      "**`dropna(thresh=k)`**: Keeps rows that have **at least `k` non-null** values (NOT at most `k` nulls).",
      "**`ffill()` for Time Series**: Forward-filling stock prices carries the last traded price forward without lookahead leakage (unlike `bfill()`).",
      "**`drop_duplicates(keep=False)`**: Drops *every* row that has a duplicate, leaving only rows that were unique to begin with.",
      "**`isna().sum()`**: Idiomatic one-liner in Pandas (`colSums(is.na(df))` in R) to audit missing counts per column.",
    ],
    formulas: [
      {
        id: "pyr-df-missing-f1",
        name: "Missingness Rate per Column",
        formula: "missing_pct(c) = (sum(isna(c)) / N) * 100",
        variables: "sum(isna(c)) = count of NA/NaN entries in column c; N = total row count",
        conditions: "Columns exceeding a high threshold (e.g., > 60-80%) are often dropped rather than imputed.",
        example: "If 15 out of 200 rows in 'income' are NaN, missing_pct = (15 / 200) * 100 = 7.5%.",
        examApplication: "Evaluating whether to drop a feature column or apply median/mode imputation.",
      },
    ],
    workedExample: {
      title: "Auditing, Imputing, and Deduplicating a Daily Price Feed",
      scenario:
        "Rows: `[(d='D1', px=100), (d='D1', px=100), (d='D2', px=NaN), (d='D3', px=110)]`. Remove duplicate `(d)` rows, then forward-fill `px`.",
      expectedOutcome:
        "`drop_duplicates(subset=['d'], keep='first')` removes the second `'D1'` row (leaving 3 rows); `ffill()` fills `'D2'` with `100.0`.",
    },
    visual: {
      title: "Data Cleaning Pipeline: Deduplicate, Audit, and Impute",
      caption: "Deduplication runs before imputation so repeated rows do not skew mean/median statistics.",
      spec: {
        kind: "table-transform",
        beforeTitle: "Raw Feed (4 rows, 1 dup, 1 NaN)",
        beforeHeaders: ["date", "price"],
        beforeRows: [
          ["D1", "100"],
          ["D1", "100"],
          ["D2", "NaN"],
          ["D3", "110"],
        ],
        afterTitle: "Cleaned Output (3 rows, 0 NaN)",
        afterTables: [
          {
            name: "1. After drop_duplicates(subset=['date'])",
            headers: ["date", "price"],
            rows: [
              ["D1", "100"],
              ["D2", "NaN"],
              ["D3", "110"],
            ],
          },
          {
            name: "2. After ffill()",
            headers: ["date", "price"],
            rows: [
              ["D1", "100"],
              ["D2", "100"],
              ["D3", "110"],
            ],
          },
        ],
      },
      components: [
        { label: "drop_duplicates", desc: "Removes repeated D1 record keeping the first occurrence." },
        { label: "isna() Audit", desc: "Flags D2 price as missing without relying on == NaN." },
        { label: "ffill() Imputation", desc: "Propagates last valid price (100) into D2 without future leakage." },
      ],
      walkthroughSteps: [
        "Remove exact or key-based duplicate rows first so summary stats are unbiased.",
        "Audit missingness per column with df.isna().sum() or colSums(is.na(df)).",
        "Choose dropna, ffill/bfill, or median/mode imputation based on data type and skewness.",
      ],
    },
    examples: [
      {
        title: "Pandas: isna, drop_duplicates, dropna, and fillna/ffill",
        description: "Demonstrates missing audit, deduplication, and forward-fill imputation.",
        language: "python",
        code: `import pandas as pd
import numpy as np

df = pd.DataFrame({
    "date": ["D1", "D1", "D2", "D3"],
    "price": [100.0, 100.0, np.nan, 110.0],
})

print("Missing counts:\\n", df.isna().sum())
clean = df.drop_duplicates(subset=["date"], keep="first").copy()
clean["price"] = clean["price"].ffill()
print(clean)`,
        output: `Missing counts:
 date     0
price    1
dtype: int64
  date  price
0   D1  100.0
2   D2  100.0
3   D3  110.0`,
      },
      {
        title: "R: is.na, na.rm = TRUE, distinct, and replace_na",
        description: "Shows R's NA propagation trap and dplyr/tidyr cleaning equivalents.",
        language: "r",
        code: `df <- data.frame(
  date = c("D1", "D1", "D2", "D3"),
  price = c(100, 100, NA, 110)
)

print(mean(df$price))               # NA!
print(mean(df$price, na.rm = TRUE)) # 103.3333

clean <- df[!duplicated(df$date), ]
clean$price[is.na(clean$price)] <- median(clean$price, na.rm = TRUE)
print(clean)`,
        output: `[1] NA
[1] 103.3333
  date price
1   D1   100
3   D2   105
4   D3   110`,
      },
    ],
    prosCons: {
      advantages: [
        "`isna().sum()` and `colSums(is.na())` give instant missingness profiles across all columns.",
        "`ffill()` / `interpolate()` preserve temporal continuity in financial time series.",
        "Median imputation resists distortion from extreme outliers.",
      ],
      disadvantages: [
        "Mean/median imputation artificially reduces variance and weakens feature correlations.",
        "Using `bfill()` on training data leaks future information into past timestamps.",
      ],
      useCases: [
        "Preparing tabular datasets for ML models (scikit-learn / XGBoost) that reject `NaN`.",
        "Deduplicating idempotent webhook or market-tick logs before aggregation.",
        "Auditing data completeness in regulatory compliance reporting.",
      ],
    },
    examPoints: [
      "`np.nan == np.nan` is `False`; always check missing values with `pd.isna()` or `is.na()`.",
      "In R, `mean(c(1, NA, 3))` returns `NA` unless `na.rm = TRUE` is specified; Pandas `mean()` skips `NaN` by default.",
      "`df.dropna(thresh=3)` keeps rows having at least 3 **non-NA** values.",
      "`drop_duplicates(keep=False)` removes **all** copies of any duplicated row.",
      "Always compute imputation statistics (mean/median) on training data only to prevent data leakage.",
    ],
    relatedConceptIds: ["pyr-dataframes", "pyr-df-groupby-merge", "pyr-io"],
    quickRevision: [
      {
        id: "pyr-df-missing-clean-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Data Cleaning & Preprocessing",
        question: "What does `np.nan == np.nan` evaluate to in Python?",
        options: ["True", "False", "np.nan", "Raises TypeError"],
        correctOptionIndex: 1,
        answer: "False",
        explanation:
          "By IEEE-754 floating-point rules, `NaN` is never equal to anything, including itself. Use `pd.isna()` or `math.isnan()` instead.",
      },
      {
        id: "pyr-df-missing-clean-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Data Cleaning & Preprocessing",
        question: "In R, what does `sum(c(10, NA, 20))` return?",
        options: ["30", "15", "NA", "0"],
        correctOptionIndex: 2,
        answer: "NA",
        explanation:
          "R propagates `NA` through arithmetic and summary functions unless `na.rm = TRUE` is passed (`sum(c(10, NA, 20), na.rm = TRUE)` returns `30`).",
      },
      {
        id: "pyr-df-missing-clean-q3",
        type: "Technical",
        difficulty: "Intermediate",
        subtopic: "Data Cleaning & Preprocessing",
        question: "What does `df.dropna(thresh=3)` do on a 5-column DataFrame?",
        options: [
          "Drops rows with 3 or more NaN values",
          "Keeps rows that have at least 3 non-NA values",
          "Drops columns with fewer than 3 rows",
          "Keeps rows with at most 3 non-NA values",
        ],
        correctOptionIndex: 1,
        answer: "Keeps rows that have at least 3 non-NA values",
        explanation:
          "`thresh=k` specifies the minimum number of **non-NA** values required for a row (or column if `axis=1`) to survive.",
      },
      {
        id: "pyr-df-missing-clean-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        subtopic: "Data Cleaning & Preprocessing",
        question: "Given `s = pd.Series([1, 2, 2, 3])`, what does `list(s.drop_duplicates(keep=False))` return?",
        options: ["[1, 2, 3]", "[1, 3]", "[2]", "[1, 2]"],
        correctOptionIndex: 1,
        answer: "[1, 3]",
        explanation:
          "`keep=False` marks every occurrence of a duplicated value (`2`) for removal, leaving only `[1, 3]`.",
      },
      {
        id: "pyr-df-missing-clean-q5",
        type: "Scenario",
        difficulty: "Beginner",
        subtopic: "Data Cleaning & Preprocessing",
        question: "A salary column is heavily right-skewed with a few billionaire outliers. Which imputation statistic is most robust?",
        options: ["Mean", "Median", "Minimum", "Standard deviation"],
        correctOptionIndex: 1,
        answer: "Median",
        explanation:
          "The median is resistant to extreme outliers, whereas the mean is pulled upward by skewed high values.",
      },
      {
        id: "pyr-df-missing-clean-q6",
        type: "Comparison",
        difficulty: "Intermediate",
        subtopic: "Data Cleaning & Preprocessing",
        question: "Why is `ffill()` preferred over `bfill()` when imputing missing prices in a historical trading backtest?",
        options: [
          "ffill() is faster in C",
          "bfill() leaks future prices backward into earlier timestamps",
          "ffill() computes the global mean",
          "bfill() only works on string columns",
        ],
        correctOptionIndex: 1,
        answer: "bfill() leaks future prices backward into earlier timestamps",
        explanation:
          "Backward-filling (`bfill()`) copies a future observation into an earlier timestamp, causing lookahead bias in time-series models.",
      },
    ],
  },

  // ==========================================================================
  // 6. pyr-pivot-stack
  // ==========================================================================
  {
    id: "pyr-pivot-stack",
    title: "pivot_table, MultiIndex stack/unstack & Cross-Tabulation (crosstab)",
    difficulty: "Intermediate",
    estimatedReadMins: 13,
    subtopic: "Data Reshaping & Tidy Data",
    phaseAlignment: "Phase I",
    examRelevance: [
      {
        exam: "SEBI",
        priority: "High",
        note: "Frequently tested on pivot() vs pivot_table() (duplicate key handling), stack() vs unstack(), and pd.crosstab() vs R table().",
      },
      {
        exam: "RBI",
        priority: "Moderate",
        note: "Applied in contingency tables (chi-square prep), row/column normalization, and multi-level summary reports.",
      },
      {
        exam: "TRE",
        priority: "High",
        note: "Output-based MCQs on wide vs long reshaping, margins=True, and MultiIndex level pivoting.",
      },
    ],
    syllabusTags: ["Data Analytics Languages (Python / R) (10%)"],
    definition:
      "**`pivot_table()`** reshapes long data into a wide 2D summary matrix while **aggregating** duplicate `(index, columns)` pairs (unlike strict `pivot()`). **`stack()`** compresses column levels into the innermost row MultiIndex (wide → long), **`unstack()`** pivots an index level out to columns (long → wide), and **`pd.crosstab()`** (R `table()` / `xtabs()`) builds frequency contingency tables.",
    whyItExists:
      "Transactional logs are stored in **long (tidy) format** for easy appending and filtering, but executive dashboards, correlation matrices, and chi-square contingency tests require **wide 2D grids** with row/column margins.",
    howItWorks:
      "### 1. `df.pivot()` vs `df.pivot_table()`\n" +
      "- **`df.pivot(index, columns, values)`**: Pure reshaping—raises **`ValueError: Index contains duplicate entries`** if any `(index, column)` pair appears more than once.\n" +
      "- **`df.pivot_table(..., aggfunc='mean', fill_value=0, margins=True)`**: Aggregates duplicates (default `aggfunc='mean'`), optionally fills missing combinations, and adds `All` row/column totals when `margins=True`.\n\n" +
      "### 2. MultiIndex `stack()` vs `unstack()`\n" +
      "- **`stack(level=-1)`**: Pivots the innermost column level down into the row index (making the DataFrame taller/longer and dropping `NaN` by default).\n" +
      "- **`unstack(level=-1)`**: Pivots the innermost row index level up into columns (making the DataFrame wider; fills missing combinations with `NaN` unless `fill_value=` is set).\n\n" +
      "### 3. Cross-Tabulation: `pd.crosstab()` vs R `table()` / `tidyr::pivot_wider()`\n" +
      "- `pd.crosstab(df['region'], df['status'], normalize='index')` computes frequency counts (or row/column proportions via `normalize='index'` / `'columns'` / `'all'`) directly from arrays/Series.\n" +
      "- In R: `table(df$region, df$status)` + `prop.table(..., margin = 1)` for row proportions, and `tidyr::pivot_wider(names_from = ..., values_from = ..., values_fn = mean)` for pivot tables.",
    keyDetails: [
      "**`pivot()` Duplicate Trap**: `pivot()` cannot aggregate; use `pivot_table()` whenever `(index, columns)` pairs may repeat.",
      "**Default `aggfunc`**: `pd.pivot_table()` defaults to `aggfunc='mean'`, NOT `'sum'` or `'count'`.",
      "**`stack()` vs `unstack()` Mnemonic**: `stack()` makes data *taller* (columns → rows); `unstack()` makes data *wider* (rows → columns).",
      "**`pd.crosstab` Normalization**: `normalize='index'` makes each **row** sum to 1.0; `normalize='columns'` makes each **column** sum to 1.0; `normalize='all'` makes the whole table sum to 1.0.",
      "**`margins=True`**: Adds an `'All'` row and `'All'` column computed using `aggfunc` in both `pivot_table()` and `crosstab()`.",
      "**R Equivalent**: Base R `table()` / `xtabs()` builds contingency tables; `tidyr::pivot_wider()` and `pivot_longer()` handle general wide/long reshaping.",
    ],
    formulas: [
      {
        id: "pyr-pivot-f1",
        name: "Row-Normalized Contingency Proportion",
        formula: "P(col = j | row = i) = count(i, j) / sum_k count(i, k)",
        variables: "count(i, j) = cell frequency at row i, column j; sum_k count(i, k) = row i total",
        conditions: "Computed by pd.crosstab(r, c, normalize='index') in Pandas or prop.table(table(r, c), margin=1) in R.",
        example: "If row 'IT' has 6 Pass and 4 Fail, normalize='index' gives Pass = 0.60, Fail = 0.40.",
        examApplication: "Conditional probability and chi-square contingency table questions.",
      },
    ],
    workedExample: {
      title: "Converting Long Regional Sales to a Wide Pivot Table with Margins",
      scenario:
        "Sales: `(North, Q1, 100), (North, Q1, 200), (North, Q2, 150), (South, Q1, 300)`. Build a wide region-by-quarter sum table with totals, and compute a region-by-quarter count crosstab.",
      expectedOutcome:
        "`pivot_table(index='region', columns='qtr', values='amt', aggfunc='sum', fill_value=0, margins=True)` produces North(Q1=300, Q2=150, All=450) and South(Q1=300, Q2=0, All=300). `pivot()` would fail with `ValueError` because `(North, Q1)` appears twice.",
    },
    visual: {
      title: "Long-to-Wide Reshaping via pivot_table and stack/unstack",
      caption: "pivot_table aggregates duplicate keys into a 2D grid; unstack/stack move levels between row MultiIndex and columns.",
      spec: {
        kind: "table-transform",
        beforeTitle: "Long Input (Duplicate North-Q1)",
        beforeHeaders: ["region", "qtr", "amt"],
        beforeRows: [
          ["North", "Q1", "100"],
          ["North", "Q1", "200"],
          ["North", "Q2", "150"],
          ["South", "Q1", "300"],
        ],
        afterTitle: "pivot_table(aggfunc='sum', fill_value=0, margins=True)",
        afterTables: [
          {
            name: "Wide Pivot Table",
            headers: ["region", "Q1", "Q2", "All"],
            rows: [
              ["North", "300", "150", "450"],
              ["South", "300", "0", "300"],
              ["All", "600", "150", "750"],
            ],
          },
        ],
      },
      components: [
        { label: "Aggregation", desc: "Combines North-Q1 (100 + 200 = 300) without raising duplicate-key ValueError." },
        { label: "fill_value=0", desc: "Replaces missing South-Q2 NaN with 0." },
        { label: "margins=True", desc: "Appends All row and column totals." },
      ],
      walkthroughSteps: [
        "Use pivot_table instead of pivot whenever (index, columns) keys can repeat.",
        "Specify aggfunc='sum' (since default is 'mean') and fill_value=0 for missing cells.",
        "Use stack() to collapse Q1/Q2 columns back into a row MultiIndex, or unstack() to reverse.",
      ],
    },
    examples: [
      {
        title: "Pandas: pivot_table, stack/unstack, and crosstab",
        description: "Shows aggregation on duplicate keys, MultiIndex stack/unstack, and normalized crosstab.",
        language: "python",
        code: `import pandas as pd

df = pd.DataFrame({
    "region": ["North", "North", "North", "South"],
    "qtr": ["Q1", "Q1", "Q2", "Q1"],
    "amt": [100, 200, 150, 300],
})

pt = df.pivot_table(index="region", columns="qtr", values="amt", aggfunc="sum", fill_value=0)
print("Pivot table:\\n", pt)
print("Stacked:\\n", pt.stack())

ct = pd.crosstab(df["region"], df["qtr"], normalize="index")
print("Row-normalized crosstab:\\n", ct)`,
        output: `Pivot table:
 qtr      Q1   Q2
region          
North   300  150
South   300    0
Stacked:
 region  qtr
North   Q1     300
        Q2     150
South   Q1     300
        Q2       0
dtype: int64
Row-normalized crosstab:
 qtr           Q1        Q2
region                    
North   0.666667  0.333333
South   1.000000  0.000000`,
      },
      {
        title: "R: table(), prop.table(), and xtabs()",
        description: "Creates a frequency contingency table, row proportions, and summed cross-tabulation.",
        language: "r",
        code: `df <- data.frame(
  region = c("North", "North", "North", "South"),
  qtr = c("Q1", "Q1", "Q2", "Q1"),
  amt = c(100, 200, 150, 300)
)

print(xtabs(amt ~ region + qtr, data = df))
print(round(prop.table(table(df$region, df$qtr), margin = 1), 2))`,
        output: `       qtr
region   Q1  Q2
  North 300 150
  South 300   0
       
          Q1   Q2
  North 0.67 0.33
  South 1.00 0.00`,
      },
    ],
    prosCons: {
      advantages: [
        "`pivot_table()` handles duplicate keys gracefully via `aggfunc` and adds `margins=True` totals.",
        "`pd.crosstab()` builds contingency tables directly from Series without needing an intermediate DataFrame.",
        "`stack()` / `unstack()` cleanly navigate MultiIndex hierarchies.",
      ],
      disadvantages: [
        "`df.pivot()` crashes with `ValueError` on duplicate `(index, column)` pairs.",
        "Wide tables with high-cardinality column keys create sparse matrices filled with `NaN`.",
      ],
      useCases: [
        "Building management summary matrices (Region x Quarter revenue).",
        "Preparing contingency tables for Chi-Square independence tests (`crosstab` / `table`).",
        "Reshaping MultiIndex `groupby` outputs for plotting or CSV export.",
      ],
    },
    examPoints: [
      "`df.pivot()` raises `ValueError` on duplicate `(index, columns)` pairs; `df.pivot_table()` aggregates them.",
      "The default `aggfunc` of `pd.pivot_table()` is `'mean'`, NOT `'sum'`.",
      "`stack()` moves columns into the row index (taller); `unstack()` moves a row index level into columns (wider).",
      "`pd.crosstab(a, b, normalize='index')` normalizes each row to sum to `1.0` (matching `prop.table(..., margin=1)` in R).",
      "`margins=True` appends an `'All'` summary row and column.",
    ],
    relatedConceptIds: ["pyr-reshaping", "pyr-df-groupby-merge", "pyr-dataframes"],
    quickRevision: [
      {
        id: "pyr-pivot-stack-q1",
        type: "Debugging",
        difficulty: "Intermediate",
        subtopic: "Data Reshaping & Tidy Data",
        question: "Why does `df.pivot(index='region', columns='qtr', values='amt')` raise a `ValueError` when `(North, Q1)` appears twice?",
        options: [
          "pivot() only works on numeric indices",
          "pivot() cannot aggregate duplicate (index, columns) combinations; use pivot_table()",
          "pivot() requires sorted columns",
          "pivot() does not accept a values parameter",
        ],
        correctOptionIndex: 1,
        answer: "pivot() cannot aggregate duplicate (index, columns) combinations; use pivot_table()",
        explanation:
          "`df.pivot()` is strict reshaping with no aggregation function. `df.pivot_table()` handles duplicates using `aggfunc` (default `'mean'`).",
      },
      {
        id: "pyr-pivot-stack-q2",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Data Reshaping & Tidy Data",
        question: "What is the default `aggfunc` in `pd.pivot_table()` when none is specified?",
        options: ["'sum'", "'count'", "'mean'", "'first'"],
        correctOptionIndex: 2,
        answer: "'mean'",
        explanation:
          "`pd.pivot_table()` defaults to `aggfunc='mean'` (unlike `pd.crosstab()`, which defaults to frequency counts).",
      },
      {
        id: "pyr-pivot-stack-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        subtopic: "Data Reshaping & Tidy Data",
        question: "Which Pandas MultiIndex operation pivots the innermost column level down into the row index?",
        options: ["unstack()", "stack()", "melt()", "transpose()"],
        correctOptionIndex: 1,
        answer: "stack()",
        explanation:
          "`stack()` rotates columns into the innermost row index level (wide to long). `unstack()` does the reverse.",
      },
      {
        id: "pyr-pivot-stack-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        subtopic: "Data Reshaping & Tidy Data",
        question: "If row `'North'` has 3 `'Q1'` entries and 1 `'Q2'` entry, what does `pd.crosstab(df['region'], df['qtr'], normalize='index')` report for `('North', 'Q1')`?",
        options: ["3", "0.25", "0.75", "1.0"],
        correctOptionIndex: 2,
        answer: "0.75",
        explanation:
          "`normalize='index'` divides each cell by its row total: $3 / (3 + 1) = 0.75$.",
      },
      {
        id: "pyr-pivot-stack-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        subtopic: "Data Reshaping & Tidy Data",
        question: "Which R expression is equivalent to `pd.crosstab(df['a'], df['b'], normalize='index')`?",
        options: [
          "prop.table(table(df$a, df$b), margin = 1)",
          "prop.table(table(df$a, df$b), margin = 2)",
          "table(df$a, df$b) / nrow(df)",
          "xtabs(~ a + b, data = df)",
        ],
        correctOptionIndex: 0,
        answer: "prop.table(table(df$a, df$b), margin = 1)",
        explanation:
          "In R, `margin = 1` normalizes across rows (each row sums to 1), whereas `margin = 2` normalizes across columns.",
      },
      {
        id: "pyr-pivot-stack-q6",
        type: "Technical",
        difficulty: "Beginner",
        subtopic: "Data Reshaping & Tidy Data",
        question: "Which argument in `pd.pivot_table()` adds an `'All'` summary row and `'All'` summary column?",
        options: ["totals=True", "summary=True", "margins=True", "grand_total=True"],
        correctOptionIndex: 2,
        answer: "margins=True",
        explanation:
          "`margins=True` (with optional `margins_name='All'`) appends row and column margin totals computed with `aggfunc`.",
      },
    ],
  },
];
