import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const ALGO_CORE_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "sebi-algo-sorting-complete": [
    {
      id: "su-sort-1",
      title: "In-Place vs Out-of-Place Sorting (+ Quick Sort Stack Trap)",
      summary:
        "- **In-place** sorts rearrange elements inside the input array using `O(1)` extra heap space (Insertion, Selection, Bubble, Heap).\n" +
        "- **Out-of-place** sorts allocate auxiliary arrays proportional to input/range: **Merge Sort** uses `O(n)` buffer; **Counting Sort** uses `O(n + k)`.\n" +
        "- **Quick Sort** swaps in place without an `O(n)` copy buffer, yet recursion still consumes **`O(log n)` stack space** on average and **`O(n)`** in the worst case.",
      keyTrap:
        "Textbooks often label Quick Sort in-place, but strictly its call stack takes `O(log n)` average space and `O(n)` worst-case space unless tail-call optimization limits recursion to the smaller partition.",
      mcq: {
        id: "su-sort-q1",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Strictly accounting for recursion call-stack frames, what is the auxiliary space complexity of standard recursive Quick Sort (without tail-call optimization) in the average and worst cases?",
        options: [
          "Average O(log n), Worst O(n)",
          "Average O(1), Worst O(1)",
          "Average O(1), Worst O(log n)",
          "Average O(n), Worst O(n)",
        ],
        correctOptionIndex: 0,
        answer: "Average O(log n), Worst O(n)",
        explanation:
          "Quick Sort partitions the array in place (no extra array copy), but each recursive call pushes a frame onto the call stack. Balanced splits yield tree depth `O(log n)` on average; skewed splits (`n-1` and `0`) push depth to `O(n)` in the worst case.",
        optionExplanations: [
          "Matches recursion tree depth for balanced (`log n`) and completely unbalanced (`n`) partitions.",
          "Ignores recursion stack frames; only iterative Heap/Insertion/Selection/Bubble truly use `O(1)` auxiliary space.",
          "Even balanced recursive Quick Sort needs `O(log n)` stack frames, not `O(1)`.",
          "No `O(n)` merge buffer is allocated per level; `O(n)` only happens on skewed worst-case depth.",
        ],
      },
    },
    {
      id: "su-sort-2",
      title: "Stable vs Unstable Sorting & Radix Sort Dependency",
      summary:
        "- A **stable** sort preserves the relative order of records with equal keys: `[(2,a), (1,x), (2,b)] → [(1,x), (2,a), (2,b)]`.\n" +
        "- **Stable** (standard): Bubble, Insertion, Merge, Counting, Radix, Timsort.\n" +
        "- **Unstable** (standard): Selection, Quick, Heap, Shell.\n" +
        "- **LSD Radix Sort** depends on a stable inner sort (typically Counting Sort) so higher-digit ties retain the order fixed by lower digits.",
      keyTrap:
        "Replacing Counting Sort inside LSD Radix Sort with an unstable sort like Quick Sort silently corrupts earlier digit ordering and produces wrong output.",
      mcq: {
        id: "su-sort-q2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why must LSD (Least Significant Digit) Radix Sort use a stable sorting algorithm on each digit pass?",
        options: [
          "To reduce worst-case digit passes from d to log d",
          "To guarantee O(1) auxiliary space across all passes",
          "So elements tied on a higher digit keep the order set by earlier lower-digit passes",
          "Because unstable algorithms cannot compare integer digits",
        ],
        correctOptionIndex: 2,
        answer: "So elements tied on a higher digit keep the order set by earlier lower-digit passes",
        explanation:
          "After pass 1 sorts `21` before `29` by the units digit, pass 2 sees both share tens digit `2`. A stable sort keeps `21` before `29`; an unstable sort may swap them to `[29, 21]`.",
        optionExplanations: [
          "Stability affects tie ordering, never the number of digit positions `d`.",
          "Counting Sort inside Radix Sort uses `O(n + b)` extra space, not `O(1)`.",
          "Correct: preserving relative order on ties makes the multi-pass digit sort valid.",
          "Unstable sorts can compare digits, they just break the lower-digit order on ties.",
        ],
      },
    },
    {
      id: "su-sort-3",
      title: "Adaptive vs Non-Adaptive Sorting",
      summary:
        "- An **adaptive** sort speeds up when input is already or nearly sorted (fewer inversions mean less work).\n" +
        "- **Adaptive**: Insertion Sort (`O(n)` best), early-exit Bubble Sort (`O(n)` best), Timsort (`O(n)` best).\n" +
        "- **Non-adaptive**: Selection Sort (`Θ(n²)`), Merge Sort (`Θ(n log n)`), Heap Sort (`O(n log n)`), naive Bubble Sort (`Θ(n²)`).",
      keyTrap:
        "Standard Quick Sort with a first/last element pivot is the opposite of adaptive on sorted data: it degrades to its worst case `O(n²)` instead of speeding up.",
      mcq: {
        id: "su-sort-q3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which pair consists ONLY of adaptive sorting algorithms that achieve O(n) best-case time on an already sorted array?",
        options: [
          "Selection Sort and Insertion Sort",
          "Insertion Sort and early-exit Bubble Sort",
          "Merge Sort and Heap Sort",
          "Early-exit Bubble Sort and Selection Sort",
        ],
        correctOptionIndex: 1,
        answer: "Insertion Sort and early-exit Bubble Sort",
        explanation:
          "On a sorted array of length `n`, Insertion Sort performs `n - 1` comparisons with `0` shifts, and Bubble Sort with a `swapped` flag stops after 1 pass of `n - 1` comparisons. Both run in `O(n)`.",
        optionExplanations: [
          "Selection Sort always scans the full remaining suffix, taking `Θ(n²)` even on sorted data.",
          "Both detect zero disorder and terminate in `n - 1` comparisons (`O(n)`).",
          "Merge Sort always splits and merges in `Θ(n log n)`, and Heap Sort always extracts in `Θ(n log n)` for distinct keys.",
          "Selection Sort is strictly non-adaptive (`Θ(n²)` in all cases).",
        ],
      },
    },
    {
      id: "su-sort-4",
      title: "Bubble Sort Early-Exit O(n) Best Case",
      summary:
        "- Adjacent elements are compared and swapped repeatedly; after pass `i`, the `i`-th largest element sits at its final position.\n" +
        "- Without a `swapped` flag: **always** `n(n - 1)/2` comparisons = `Θ(n²)`.\n" +
        "- With a `swapped` flag: best case (already sorted) stops after **1 pass** → **`n - 1` comparisons, `0` swaps → `O(n)`**.\n" +
        "- Dry run on `[1, 2, 3, 4]`: compares `(1,2), (2,3), (3,4)` → no swaps → exit immediately.",
      codeSnippet: {
        language: "c",
        code: `for (int i = 0; i < n - 1; i++) {
  int swapped = 0;
  for (int j = 0; j < n - 1 - i; j++) {
    if (a[j] > a[j + 1]) { swap(&a[j], &a[j + 1]); swapped = 1; }
  }
  if (!swapped) break;
}`,
      },
      keyTrap:
        "If an exam omits the `swapped` flag, Bubble Sort's best-case time is `Θ(n²)`, NOT `O(n)`.",
      mcq: {
        id: "su-sort-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many comparisons and swaps does early-exit Bubble Sort perform on the already sorted array `[2, 5, 8, 12, 15, 19, 24, 30]` (n = 8)?",
        options: [
          "28 comparisons, 0 swaps",
          "8 comparisons, 0 swaps",
          "7 comparisons, 1 swap",
          "7 comparisons, 0 swaps",
        ],
        correctOptionIndex: 3,
        answer: "7 comparisons, 0 swaps",
        explanation:
          "Pass `i = 0` checks `n - 1 = 7` adjacent pairs: `(2,5), (5,8), (8,12), (12,15), (15,19), (19,24), (24,30)`. None are out of order, so `swapped` stays `0` and the loop breaks after `7` comparisons and `0` swaps.",
        optionExplanations: [
          "28 = `8 × 7 / 2` is the count without the early-exit `swapped` flag.",
          "There are `n - 1 = 7` adjacent pairs in one pass, not `n = 8`.",
          "No pair satisfies `a[j] > a[j+1]`, so swaps must be `0`.",
          "Exact match: 1 pass performs `n - 1 = 7` comparisons and `0` swaps before breaking.",
        ],
      },
    },
    {
      id: "su-sort-5",
      title: "Selection Sort: Max n - 1 Swaps & Unstable",
      summary:
        "- Each pass `i` finds the minimum in `a[i..n-1]` and swaps it once with `a[i]`.\n" +
        "- Comparisons: **always `n(n - 1)/2 = Θ(n²)`** (best = average = worst).\n" +
        "- Swaps: **at most `n - 1` (`O(n)`)** — minimal writes among standard comparison sorts.\n" +
        "- **Unstable** dry run: `[5a, 5b, 2]` → swap `5a` with `2` → `[2, 5b, 5a]` (`5a` jumps past `5b`).",
      keyTrap:
        "Selection Sort is NOT stable by default because a long-distance swap can move an earlier duplicate past a later duplicate; it only becomes stable if shifting is used instead of swapping.",
      mcq: {
        id: "su-sort-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard Selection Sort runs on `[4a, 4b, 1, 3]` (indices 0..3, where `4a` and `4b` have equal key 4). What is the array right after Pass 1, and what is the maximum swaps Selection Sort can ever perform for n = 10?",
        options: [
          "[1, 4b, 4a, 3] and max 9 swaps",
          "[1, 4a, 4b, 3] and max 9 swaps",
          "[1, 4b, 4a, 3] and max 45 swaps",
          "[1, 3, 4a, 4b] and max 10 swaps",
        ],
        correctOptionIndex: 0,
        answer: "[1, 4b, 4a, 3] and max 9 swaps",
        explanation:
          "Pass 1 finds minimum `1` at index 2 and swaps it with index 0 (`4a`), giving `[1, 4b, 4a, 3]` — proving instability because `4b` now precedes `4a`. Across `n` elements there are `n - 1` passes with at most 1 swap per pass (`9` for `n = 10`).",
        optionExplanations: [
          "Exact Pass 1 result showing instability, plus at most `n - 1 = 9` swaps for `n = 10`.",
          "Standard Selection Sort swaps `4a` with `1`; it does not shift `4a` right to preserve stability.",
          "45 = `10 × 9 / 2` is the number of comparisons, not swaps.",
          "Pass 1 only places the single global minimum at index 0, and max swaps is `n - 1 = 9`.",
        ],
      },
    },
    {
      id: "su-sort-6",
      title: "Insertion Sort & Inversions: Θ(n + I)",
      summary:
        "- An **inversion** is a pair `(i, j)` with `i < j` and `a[i] > a[j]`.\n" +
        "- Each shift in Insertion Sort removes **exactly 1 inversion**, so total time is **`Θ(n + I)`** (`0 ≤ I ≤ n(n - 1)/2`).\n" +
        "- Best case (`I = 0`, sorted): `O(n)`. Worst case (reverse sorted): `Θ(n²)`. **Stable**, `O(1)` space.\n" +
        "- Dry run: `[3, 1, 4, 2]` has 3 inversions: `(3,1), (3,2), (4,2)` → 3 shifts.",
      keyTrap:
        "If every element is at most `k` positions from its final sorted spot, Insertion Sort runs in `O(nk)` — faster than `O(n log n)` whenever `k = o(log n)`.",
      mcq: {
        id: "su-sort-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many inversions (and therefore exact element shifts in standard Insertion Sort) exist in the array `[5, 2, 4, 1, 3]`?",
        options: ["5 shifts", "6 shifts", "7 shifts", "8 shifts"],
        correctOptionIndex: 2,
        answer: "7 shifts",
        explanation:
          "Count pairs `(i, j)` with `i < j` and `a[i] > a[j]`:\n" +
          "- Starting with 5: `(5,2), (5,4), (5,1), (5,3)` = 4\n" +
          "- Starting with 2: `(2,1)` = 1\n" +
          "- Starting with 4: `(4,1), (4,3)` = 2\n" +
          "Total inversions = `4 + 1 + 2 = 7`. Trace: `i=1` shifts 1, `i=2` shifts 1, `i=3` shifts 3, `i=4` shifts 2 → `7` shifts.",
        optionExplanations: [
          "Undercounts by 2 (misses pairs like `(4,3)` and `(2,1)`).",
          "Undercounts by 1; verify each left-to-right pair against `5, 2, 4, 1, 3`.",
          "Exact count: `4 + 1 + 2 = 7` inversions = `7` shifts.",
          "Overcounts by 1; `(2,4), (2,3), (1,3)` are NOT inversions.",
        ],
      },
    },
    {
      id: "su-sort-7",
      title: "Merge Sort: Guaranteed Θ(n log n) & O(n) Space",
      summary:
        "- Divide & Conquer splits in half every time: **`T(n) = 2T(n/2) + Θ(n) = Θ(n log n)`** in best, average, AND worst case.\n" +
        "- Auxiliary space on arrays: **`O(n)`** temporary merge buffer (`+ O(log n)` stack = `O(n)`). On linked lists, it avoids the `O(n)` copy buffer.\n" +
        "- **Stable** only when the merge condition uses **`L[i] <= R[j]`** (picking the left half on ties).",
      keyTrap:
        "Changing the merge comparison from `L[i] <= R[j]` to `L[i] < R[j]` keeps the time `Θ(n log n)` but silently breaks stability because ties take the right-half element first.",
      mcq: {
        id: "su-sort-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a standard top-down array Merge Sort, changing the merge condition from `if (L[i] <= R[j])` to `if (L[i] < R[j])` causes which effect?",
        options: [
          "Worst-case time degrades from O(n log n) to O(n²)",
          "Auxiliary space drops from O(n) to O(1)",
          "It fails to sort arrays containing duplicate keys",
          "Output remains sorted in Θ(n log n) time, but stability is broken",
        ],
        correctOptionIndex: 3,
        answer: "Output remains sorted in Θ(n log n) time, but stability is broken",
        explanation:
          "When `L[i] == R[j]`, the `<` condition evaluates false and copies `R[j]` (from the right subarray) before `L[i]` (from the left subarray). Key order is still valid, recursion and memory are unchanged, but equal elements swap their relative order.",
        optionExplanations: [
          "Split sizes stay `n/2` each regardless of `<=` vs `<`, so time stays `Θ(n log n)`.",
          "The temporary merge arrays are still allocated, so auxiliary space remains `O(n)`.",
          "Equal keys are still placed adjacent in sorted order; only their tie order flips.",
          "Correct: sorting correctness and `Θ(n log n)` time remain intact, while stability is lost.",
        ],
      },
    },
    {
      id: "su-sort-8",
      title: "Quick Sort: Lomuto / Hoare & Pivot Worst Case",
      summary:
        "- **Lomuto partition**: single forward scan, pivot = `a[hi]`, simpler code, ~3× more swaps, degrades to `O(n²)` on sorted **and** all-equal arrays.\n" +
        "- **Hoare partition**: two inward pointers, ~3× fewer swaps, handles all-equal arrays in `O(n log n)`, returned index `p` is a split boundary (not the pivot's final slot).\n" +
        "- Balanced or **any constant-ratio split** (even `1:9`!) yields **`Θ(n log n)`**; only extreme unbalanced splits (`n-1 : 0`) yield **`O(n²)`**.",
      keyTrap:
        "A 1:9 or 1:99 split looks badly lopsided, yet its recursion tree depth is still `log_{10/9} n = Θ(log n)`, so Quick Sort stays `Θ(n log n)`.",
      mcq: {
        id: "su-sort-q8",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A Quick Sort pivot strategy always partitions an array of size n into two subarrays of size n/10 and 9n/10 (`T(n) = T(n/10) + T(9n/10) + cn`). What is its tight time complexity?",
        options: ["Θ(n)", "Θ(n log n)", "Θ(n^{1.9})", "Θ(n²)"],
        correctOptionIndex: 1,
        answer: "Θ(n log n)",
        explanation:
          "At every full level of the recursion tree, subproblem sizes sum to `n`, giving work `cn`. Shortest path ends at depth `log_{10} n` and longest path ends at depth `log_{10/9} n`. Both bounds are `Θ(log n)`, so total work is `Θ(n log n)`.",
        optionExplanations: [
          "There are `Θ(log n)` levels each costing `cn`, not a constant number of levels.",
          "Constant proportional splits always have logarithmic depth, yielding `Θ(n log n)`.",
          "The exponent stays 1 because subproblem sizes sum to `n`, not more than `n`.",
          "`Θ(n²)` occurs only when one side shrinks by a constant count (like `n - 1` and `0`), not a constant fraction.",
        ],
      },
    },
    {
      id: "su-sort-9",
      title: "Heap Sort: O(1) Aux Space & Unstable",
      summary:
        "- **Phase 1 (Build-Max-Heap)**: Floyd's bottom-up `heapify` from index `⌊n/2⌋ - 1` down to `0` runs in **`O(n)`** time.\n" +
        "- **Phase 2 (Extract)**: Swap root with last leaf, shrink heap, and `heapify` root — `(n - 1) × O(log n) = O(n log n)`.\n" +
        "- Total: **`O(n log n)` worst case**, **`O(1)` auxiliary space** (iterative `heapify`), **unstable**, poor cache locality vs Quick Sort.",
      keyTrap:
        "Building a heap bottom-up with `heapify` takes `O(n)` time, NOT `O(n log n)` (only repeated top-down insertions take `O(n log n)`).",
      mcq: {
        id: "su-sort-q9",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In standard Heap Sort using Floyd's bottom-up Build-Max-Heap and iterative heapify, what are the time complexities of Phase 1 (build), Phase 2 (extract all), and the auxiliary space?",
        options: [
          "Phase 1: O(n log n), Phase 2: O(n log n), Aux Space: O(1)",
          "Phase 1: O(n), Phase 2: O(n), Aux Space: O(1)",
          "Phase 1: O(n), Phase 2: O(n log n), Aux Space: O(1)",
          "Phase 1: O(n), Phase 2: O(n log n), Aux Space: O(n)",
        ],
        correctOptionIndex: 2,
        answer: "Phase 1: O(n), Phase 2: O(n log n), Aux Space: O(1)",
        explanation:
          "Most nodes in a binary heap sit near the bottom with tiny subtree height, so the geometric series `Σ (n/2^{h+1})·h` sums to `O(n)` for Build-Max-Heap. Extracting `n - 1` max elements runs `siftDown` up to `log n` depth each (`O(n log n)`). Sorting happens inside the input array (`O(1)` extra space).",
        optionExplanations: [
          "Bottom-up Build-Max-Heap is strictly `O(n)`, not `O(n log n)`.",
          "Phase 2 performs `n - 1` root deletions each requiring `O(log n)` sift-down work.",
          "Exact match: `O(n)` build + `O(n log n)` extraction + `O(1)` auxiliary space.",
          "Heap Sort sorts in place with zero extra array allocation.",
        ],
      },
    },
    {
      id: "su-sort-10",
      title: "Counting/Radix & Ω(n log n) Comparison Lower Bound",
      summary:
        "- Any comparison sort corresponds to a decision tree with at least `n!` leaves → height `h ≥ ⌈log₂(n!)⌉ = Ω(n log n)`.\n" +
        "- **Counting Sort**: non-comparison, **stable**, `O(n + k)` time and space (`k = max - min + 1`); linear when `k = O(n)`.\n" +
        "- **Radix Sort**: `d` digits in base `b` → **`O(d(n + b))`** time, `O(n + b)` space; breaks `Ω(n log n)` for bounded integer keys.",
      keyTrap:
        "The `Ω(n log n)` lower bound applies ONLY to comparison-based sorts; Counting, Radix, and Bucket Sort bypass it by exploiting key structure/values.",
      mcq: {
        id: "su-sort-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the information-theoretic minimum number of worst-case comparisons required by ANY comparison-based algorithm to sort n = 5 distinct elements?",
        options: ["7 comparisons", "5 comparisons", "6 comparisons", "8 comparisons"],
        correctOptionIndex: 0,
        answer: "7 comparisons",
        explanation:
          "A binary decision tree must distinguish all `n! = 5! = 120` permutations as distinct leaves. Since a tree of height `h` has at most `2^h` leaves, we need `2^h ≥ 120`. Because `2^6 = 64 < 120 ≤ 128 = 2^7`, `h ≥ ⌈log₂(120)⌉ = 7`.",
        optionExplanations: [
          "Exact: `⌈log₂(5!)⌉ = ⌈log₂(120)⌉ = 7` (achieved by merge-insertion sort).",
          "`2^5 = 32 < 120`, far too few leaves to represent 120 permutations.",
          "`2^6 = 64 < 120`, cannot cover all 120 possible orderings.",
          "`2^7 = 128 ≥ 120` already suffices, so 8 is not the minimum.",
        ],
      },
    },
  ],

  "algo-binary-search": [
    {
      id: "su-bs-1",
      title: "Linear vs Binary Search Preconditions",
      summary:
        "- **Linear Search**: works on unsorted or sorted data (arrays and linked lists); `O(1)` best, `O(n)` worst, `O(1)` space.\n" +
        "- **Binary Search**: requires (1) **sorted / monotonic** order AND (2) **`O(1)` random access** (arrays).\n" +
        "- On a sorted singly linked list, reaching `mid` costs `O(n)`, so `T(n) = T(n/2) + O(n) = O(n)` — no speedup over Linear Search.",
      keyTrap:
        "Sorting alone is NOT enough for `O(log n)` Binary Search; without random indexing (e.g., singly linked list), Binary Search falls back to `O(n)` time.",
      mcq: {
        id: "su-bs-q1",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case time complexity of running standard Binary Search on a sorted singly linked list of n nodes?",
        options: ["O(log n)", "O(n)", "O(n log n)", "O(√n)"],
        correctOptionIndex: 1,
        answer: "O(n)",
        explanation:
          "Singly linked lists lack `O(1)` indexing, so traversing the active sublist to locate its middle node costs `n/2 + n/4 + n/8 + ... < n`, giving `Θ(n)` (`T(n) = T(n/2) + O(n)`).",
        optionExplanations: [
          "Only possible with `O(1)` random access (arrays), not linked lists.",
          "Geometric series `n/2 + n/4 + ... = O(n)` gives linear time overall.",
          "The work halves each step instead of staying `O(n)` per level, so it does not reach `O(n log n)`.",
          "That is Jump Search on an array, not Binary Search on a linked list.",
        ],
      },
    },
    {
      id: "su-bs-2",
      title: "Integer Midpoint Overflow Bug",
      summary:
        "- Writing `mid = (lo + hi) / 2` can **overflow** a signed 32-bit `int` (max `2,147,483,647`) when `lo + hi > 2³¹ - 1`, wrapping `mid` negative.\n" +
        "- Safe formula: **`mid = lo + (hi - lo) / 2`** (never exceeds `hi` for `0 ≤ lo ≤ hi`).\n" +
        "- Unsigned right shift alternative (Java/C#): **`(lo + hi) >>> 1`** works even when `lo + hi` overflows signed `int`.",
      codeSnippet: {
        language: "java",
        code: `// Buggy for very large indices / answer-space ranges:
int mid = (lo + hi) / 2;

// Overflow-safe:
int mid = lo + (hi - lo) / 2;`,
      },
      keyTrap:
        "Even when array indices fit in RAM, Binary Search on Answer frequently sets `hi = 2_000_000_000`, making `(lo + hi) / 2` overflow immediately.",
      mcq: {
        id: "su-bs-q2",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In a 32-bit signed int binary search with `lo = 2_000_000_000` and `hi = 2_100_000_000`, why does `int mid = (lo + hi) / 2;` fail and what fixes it?",
        options: [
          "Division truncates upward; replace with `(lo + hi) / 2 - 1`",
          "Subtraction is faster than addition; replace with `(hi - lo) / 2`",
          "Signed int cannot hold `2_100_000_000`; use float",
          "`lo + hi` exceeds `2³¹ - 1` and wraps negative; replace with `lo + (hi - lo) / 2`",
        ],
        correctOptionIndex: 3,
        answer: "`lo + hi` exceeds `2³¹ - 1` and wraps negative; replace with `lo + (hi - lo) / 2`",
        explanation:
          "`2,000,000,000 + 2,100,000,000 = 4,100,000,000`, which exceeds 32-bit signed max (`2,147,483,647`), overflowing to `-194,967,296`. `lo + (hi - lo) / 2` computes `2_000_000_000 + 50_000_000 = 2_050_000_000` safely.",
        optionExplanations: [
          "Integer division of positives truncates down, and the overflow happens before `/ 2`.",
          "`(hi - lo) / 2` returns only the offset (`50_000_000`), missing the `+ lo` base.",
          "`2,100,000,000` fits inside 32-bit signed int (`max = 2,147,483,647`); floats lose integer precision.",
          "Correct: subtracting first keeps every intermediate value within `[0, hi]`.",
        ],
      },
    },
    {
      id: "su-bs-3",
      title: "Loop Invariant: lo <= hi vs lo < hi",
      summary:
        "- **Closed `[lo, hi]`** (`hi = n - 1`, `while (lo <= hi)`): both branches exclude `mid` (`lo = mid + 1`, `hi = mid - 1`); exits when `lo > hi`.\n" +
        "- **Converging `[lo, hi)`** (`while (lo < hi)`): one branch keeps `mid` (`hi = mid`); exits with `lo == hi`.\n" +
        "- **Infinite loop rule**: if using `lo = mid` with `while (lo < hi)`, you MUST use **ceil mid** `lo + (hi - lo + 1) / 2`, otherwise `hi = lo + 1` makes `mid == lo` forever.",
      codeSnippet: {
        language: "c",
        code: `while (lo < hi) {
  int mid = lo + (hi - lo) / 2; // floor mid!
  if (ok(mid)) lo = mid;         // BUG when hi == lo + 1
  else hi = mid - 1;
}`,
      },
      keyTrap:
        "Pairing `lo = mid` with floor `mid = lo + (hi - lo) / 2` hangs forever the moment `hi == lo + 1` and `ok(mid)` is true.",
      mcq: {
        id: "su-bs-q3",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the snippet above, when `lo = 4`, `hi = 5`, and `ok(4)` is true, what happens on the next iteration?",
        options: [
          "Infinite loop because floor `mid` evaluates to 4 and `lo = mid` leaves `[lo, hi]` unchanged",
          "Terminates immediately returning `lo = 5`",
          "Causes array index out-of-bounds at index -1",
          "Terminates after 2 iterations returning `lo = 4`",
        ],
        correctOptionIndex: 0,
        answer: "Infinite loop because floor `mid` evaluates to 4 and `lo = mid` leaves `[lo, hi]` unchanged",
        explanation:
          "With `lo = 4, hi = 5`, floor `mid = 4 + (5 - 4) / 2 = 4`. Since `ok(4)` is true, `lo` is assigned `mid = 4`, keeping `(lo, hi) = (4, 5)` identically forever. Fixing `mid` to `lo + (hi - lo + 1) / 2` makes `mid = 5`, shrinking the interval properly.",
        optionExplanations: [
          "Exact trace: `mid = 4`, `lo` stays `4`, `hi` stays `5`, looping forever.",
          "`ok(4)` takes the `lo = mid` branch, never reaching `lo = 5`.",
          "`mid = 4` is strictly inside `[4, 5]` and `else` is not entered.",
          "Neither `lo` nor `hi` changes, so it cannot terminate.",
        ],
      },
    },
    {
      id: "su-bs-4",
      title: "Lower Bound / First Occurrence",
      summary:
        "- **Lower bound (`target`)**: smallest index `i` such that `a[i] >= target` (returns `n` if every element `< target`).\n" +
        "- Pattern: `lo = 0, hi = n; while (lo < hi) { if (a[mid] < target) lo = mid + 1; else hi = mid; } return lo;`.\n" +
        "- First occurrence of `target`: `lo` if `lo < n && a[lo] == target`, else `-1`.\n" +
        "- Dry run on `[2, 4, 4, 4, 7]`: `lower_bound(4) = 1`, `lower_bound(5) = 4`, `lower_bound(9) = 5`.",
      keyTrap:
        "Initializing `hi = n - 1` instead of `hi = n` breaks `lower_bound` when `target` is greater than every element in the array (it falsely returns `n - 1` instead of `n`).",
      mcq: {
        id: "su-bs-q4",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given the 0-indexed sorted array `a = [10, 20, 20, 20, 35, 50]` (n = 6), what index does `lower_bound(a, 25)` return?",
        options: ["1", "3", "4", "6"],
        correctOptionIndex: 2,
        answer: "4",
        explanation:
          "`lower_bound` returns the first index where `a[i] >= 25`. Indices `0..3` hold `10, 20, 20, 20` (all `< 25`); index `4` holds `35 >= 25`. So `lower_bound(a, 25) = 4`.",
        optionExplanations: [
          "Index 1 holds `20`, which is `< 25`.",
          "Index 3 holds the last `20`, still `< 25`.",
          "Correct: `a[4] = 35` is the first element satisfying `>= 25`.",
          "Index `n = 6` is returned only if all elements are `< target` (e.g., `target = 60`).",
        ],
      },
    },
    {
      id: "su-bs-5",
      title: "Upper Bound / Last Occurrence & Frequency Count",
      summary:
        "- **Upper bound (`target`)**: smallest index `i` such that **`a[i] > target`** (strictly greater; returns `n` if none).\n" +
        "- **Last occurrence** of `target`: `idx = upper_bound(target) - 1` (valid iff `idx >= 0 && a[idx] == target`).\n" +
        "- **Frequency** of `target` in `O(log n)`: **`upper_bound(target) - lower_bound(target)`**.",
      keyTrap:
        "`lower_bound` uses `>=` (`if a[mid] < target: lo = mid + 1`), whereas `upper_bound` uses `>` (`if a[mid] <= target: lo = mid + 1`). Mixing `<` and `<=` causes off-by-one errors.",
      mcq: {
        id: "su-bs-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For the 0-indexed sorted array `a = [2, 5, 5, 5, 5, 8, 9]`, what are `lower_bound(5)`, `upper_bound(5)`, and the count of `5`?",
        options: [
          "lower = 1, upper = 4, count = 3",
          "lower = 0, upper = 5, count = 4",
          "lower = 1, upper = 4, count = 4",
          "lower = 1, upper = 5, count = 4",
        ],
        correctOptionIndex: 3,
        answer: "lower = 1, upper = 5, count = 4",
        explanation:
          "Elements `5` sit at indices `1, 2, 3, 4`. The first element `>= 5` is at index `1` (`lower_bound`). The first element strictly `> 5` is `8` at index `5` (`upper_bound`). Count = `5 - 1 = 4`.",
        optionExplanations: [
          "Index 4 holds `5` (not `> 5`), so `upper_bound` is `5`, not `4`.",
          "Index 0 holds `2`, which is `< 5`.",
          "Uses last occurrence (`4`) instead of `upper_bound` (`5`), making `upper - lower` inconsistent.",
          "Exact: `lower_bound = 1`, `upper_bound = 5`, frequency = `5 - 1 = 4`.",
        ],
      },
    },
    {
      id: "su-bs-6",
      title: "Search in Rotated Sorted Array",
      summary:
        "- When a sorted array of **distinct** elements is rotated, splitting at `mid` guarantees **at least one half** (`[lo..mid]` or `[mid..hi]`) is sorted.\n" +
        "- Check `a[lo] <= a[mid]`: if true, test whether `target` lies inside `[a[lo], a[mid])`; otherwise test `(a[mid], a[hi]]`. Runs in **`O(log n)`**.\n" +
        "- **With duplicates**: when `a[lo] == a[mid] == a[hi]` (e.g., `[1, 0, 1, 1, 1]`), you must do `lo++; hi--;`, degrading worst case to **`O(n)`**.",
      keyTrap:
        "Binary Search on a rotated sorted array is `O(log n)` ONLY for distinct elements; duplicates can force linear shrinking to `O(n)` in the worst case.",
      mcq: {
        id: "su-bs-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the worst-case time complexity of searching for a target in a rotated sorted array that MAY contain duplicate elements (such as `[1, 1, 1, 0, 1]`)?",
        options: ["O(log n)", "O(n)", "O(n log n)", "O(√n)"],
        correctOptionIndex: 1,
        answer: "O(n)",
        explanation:
          "When `a[lo] == a[mid] == a[hi]`, it is impossible to tell whether the pivot lies in the left or right half. Shrinking `lo++` and `hi--` discards at most 2 elements per step, leading to `O(n)` worst-case time (e.g., searching for `0` in all `1`s).",
        optionExplanations: [
          "Only guaranteed when elements are distinct (or no `a[lo] == a[mid] == a[hi]` ambiguity occurs).",
          "Correct: ambiguous duplicates force linear boundary shrinking in the worst case.",
          "At most one element comparison per boundary step without any sorting.",
          "No block jumping is used here; worst case shrinks linearly.",
        ],
      },
    },
    {
      id: "su-bs-7",
      title: "Peak Element in O(log n)",
      summary:
        "- A **peak** element is strictly greater than its immediate neighbors (treating out-of-bounds edges as `-∞`).\n" +
        "- Compare `a[mid]` with `a[mid + 1]` even though the array is **unsorted**:\n" +
        "  - If `a[mid] < a[mid + 1]`, move right (`lo = mid + 1`).\n" +
        "  - Else, move left keeping `mid` (`hi = mid`).\n" +
        "- Stops at `lo == hi` in **`O(log n)`** time, `O(1)` space (returns *some* local peak, not necessarily global max).",
      keyTrap:
        "Binary Search does not always require a globally sorted array — following the ascending slope guarantees a peak exists in the kept half because edges drop to `-∞`.",
      mcq: {
        id: "su-bs-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why does Binary Search succeed in finding a peak element in an UNSORTED array (adjacent elements distinct) in O(log n) time?",
        options: [
          "If `a[mid] < a[mid + 1]`, the rising slope guarantees at least one peak exists in `[mid + 1, hi]`",
          "Every unsorted array actually has a unique peak near the center index",
          "Comparing `a[mid]` with `a[mid + 1]` always locates the global maximum",
          "The algorithm silently sorts each half before discarding the other",
        ],
        correctOptionIndex: 0,
        answer: "If `a[mid] < a[mid + 1]`, the rising slope guarantees at least one peak exists in `[mid + 1, hi]`",
        explanation:
          "Starting from `a[mid + 1] > a[mid]`, values either eventually drop at some index `p` (making `p` a peak) or keep rising until `hi` (making `hi` a peak since the right boundary is `-∞`). Thus discarding the other half never loses all peaks.",
        optionExplanations: [
          "Correct invariant: moving uphill toward the rising neighbor always traps at least one peak.",
          "Arrays can have multiple peaks at any index, not necessarily near the middle.",
          "It finds *a* local peak, not necessarily the global maximum.",
          "No sorting happens; time is strictly `O(log n)`.",
        ],
      },
    },
    {
      id: "su-bs-8",
      title: "Binary Search on Answer Space",
      summary:
        "- Applicable when the answer sits in `[L, R]` and a feasibility check `ok(x)` is **monotonic** (`F..F, T..T` or `T..T, F..F`).\n" +
        "- Time complexity: **`O(log(R - L) × cost(ok))`**.\n" +
        "- Classics: **Book Allocation / Painter's Partition** (minimize max load, `L = max(arr)`, `R = sum(arr)`), **Aggressive Cows** (maximize min gap), integer `⌊√x⌋`.",
      keyTrap:
        "If `ok(x)` flips back and forth (`F, T, F, T`), Binary Search on Answer fails — monotonicity of the predicate is mandatory.",
      mcq: {
        id: "su-bs-q8",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the Book Allocation problem (n books, k students, total pages S), Binary Search explores `[max(pages), S]` and uses an O(n) greedy feasibility check per mid. What is the overall time complexity?",
        options: ["O(n × S)", "O(k log n)", "O(n log n)", "O(n log S)"],
        correctOptionIndex: 3,
        answer: "O(n log S)",
        explanation:
          "The answer space has width at most `S`, so Binary Search performs `O(log S)` iterations. Each iteration executes a single linear greedy scan `O(n)` to count required students. Total time = `O(n log S)`.",
        optionExplanations: [
          "That is linear search over all possible page caps instead of binary search.",
          "Search range depends on total pages `S`, not student count `k` or book count `n`.",
          "`log n` would only apply if searching array indices rather than the page-sum range `S`.",
          "Exact: `O(log S)` binary search probes × `O(n)` feasibility check each.",
        ],
      },
    },
    {
      id: "su-bs-9",
      title: "Jump, Interpolation & Exponential Search",
      summary:
        "- **Jump Search** (sorted): step size `m = √n`, then linear scan inside the matching block → **`O(√n)`** time, `O(1)` space.\n" +
        "- **Interpolation Search** (sorted): probes `lo + (target - a[lo])·(hi - lo) / (a[hi] - a[lo])` → **`O(log log n)`** avg (uniform data), **`O(n)`** worst (skewed data).\n" +
        "- **Exponential Search** (unbounded/front-heavy sorted): double `1, 2, 4, 8...`, then binary search `[i/2, min(i, n - 1)]` → **`O(log i)`**.",
      keyTrap:
        "Interpolation Search beats Binary Search only on roughly uniform distributions; on exponentially growing keys it degrades to `O(n)`.",
      mcq: {
        id: "su-bs-q9",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For Interpolation Search on a sorted array of n elements, what are its average-case time complexity on uniformly distributed keys and its worst-case time complexity on heavily skewed keys?",
        options: [
          "Average O(log n), Worst O(n log n)",
          "Average O(√n), Worst O(n)",
          "Average O(log log n), Worst O(n)",
          "Average O(1), Worst O(log n)",
        ],
        correctOptionIndex: 2,
        answer: "Average O(log log n), Worst O(n)",
        explanation:
          "Linear interpolation predicts the target's index closely when values are evenly spaced (`O(log log n)` average). When values cluster at one end (e.g., `1, 2, 3, ..., 100, 10^9`), probes move by only 1 slot per step, yielding `O(n)` worst case.",
        optionExplanations: [
          "Average is faster than `O(log n)` on uniform data, and worst case is `O(n)`, not `O(n log n)`.",
          "`O(√n)` is the complexity of Jump Search, not Interpolation Search.",
          "Exact: `O(log log n)` average on uniform data, `O(n)` worst on skewed data.",
          "Neither constant average nor `O(log n)` worst case holds for Interpolation Search.",
        ],
      },
    },
    {
      id: "su-bs-10",
      title: "Worst-Case Exact Comparison Count: ⌊log₂ n⌋ + 1",
      summary:
        "- Standard Binary Search shrinks the active range by at least half each iteration.\n" +
        "- Maximum probes (iterations / 3-way comparisons) = **`⌊log₂ n⌋ + 1`** (equivalently `⌈log₂(n + 1)⌉`).\n" +
        "- Quick anchors: `n=1 → 1`, `n=7 → 3`, `n=8 → 4`, `n=15 → 4`, `n=16 → 5`, `n=1000 → 10`, **`n=1024 → 11`**.\n" +
        "- Note: if code counts separate `==` and `<` checks inside the loop, raw scalar comparisons double to `2(⌊log₂ n⌋ + 1)`.",
      keyTrap:
        "Exact powers of 2 need ONE extra probe: `n = 1024` requires `⌊log₂ 1024⌋ + 1 = 11` probes, NOT `10` (a 10-level binary tree holds at most `2^10 - 1 = 1023` items).",
      mcq: {
        id: "su-bs-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the exact maximum number of iterations (3-way key comparisons) performed by standard Binary Search on a sorted array of n = 1024 elements?",
        options: ["10", "11", "12", "9"],
        correctOptionIndex: 1,
        answer: "11",
        explanation:
          "Maximum iterations = `⌊log₂(1024)⌋ + 1 = 10 + 1 = 11`. Equivalently, a binary decision tree of 10 iterations distinguishes at most `2^10 - 1 = 1023` positions; the 1024th element requires an 11th probe (`1024 → 512 → 256 → 128 → 64 → 32 → 16 → 8 → 4 → 2 → 1`).",
        optionExplanations: [
          "10 iterations only cover up to `2^10 - 1 = 1023` elements.",
          "Exact: `⌊log₂(1024)⌋ + 1 = 11` iterations.",
          "12 iterations suffice for up to `2^12 - 1 = 4095` elements (minimum needed starts at `n = 2048`).",
          "9 iterations only cover up to `511` elements.",
        ],
      },
    },
  ],

  "sebi-algo-greedy-classics": [
    {
      id: "su-grd-1",
      title: "Greedy Choice Property & Optimal Substructure",
      summary:
        "- Greedy commits to a **locally optimal choice** at each step, never backtracks, and reduces to a single remaining subproblem.\n" +
        "- Two requirements guarantee global optimality:\n" +
        "  1. **Greedy Choice Property**: some globally optimal solution includes the greedy choice.\n" +
        "  2. **Optimal Substructure**: optimal solution to the whole contains optimal solutions to its subproblems.",
      keyTrap:
        "Optimal substructure alone does NOT make a problem greedy — Dynamic Programming also has optimal substructure, yet must evaluate multiple overlapping choices because the greedy choice property fails.",
      mcq: {
        id: "su-grd-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which pair of properties is required to guarantee that a greedy algorithm produces a globally optimal solution?",
        options: [
          "Overlapping subproblems and optimal substructure",
          "Memoization and random pivot selection",
          "Greedy choice property and optimal substructure",
          "Overlapping subproblems and greedy choice property",
        ],
        correctOptionIndex: 2,
        answer: "Greedy choice property and optimal substructure",
        explanation:
          "By induction, the greedy choice property ensures the first local choice is safe (leads to some optimal solution), and optimal substructure guarantees recursively combining it with the optimal solution of the remaining subproblem yields a global optimum.",
        optionExplanations: [
          "That pair characterizes Dynamic Programming, not Greedy.",
          "Memoization belongs to top-down DP; pivoting belongs to Divide & Conquer / Quick Sort.",
          "Correct: both are needed to prove a greedy strategy globally optimal.",
          "Greedy solves only one subproblem per step rather than overlapping subproblems.",
        ],
      },
    },
    {
      id: "su-grd-2",
      title: "Activity Selection: Sort by Finish Time",
      summary:
        "- Goal: pick the maximum count of mutually non-overlapping activities `(start, finish)`.\n" +
        "- Rule: sort by **earliest finish time** ascending; pick each activity with `start >= last_finish`.\n" +
        "- Time: **`O(n log n)`** to sort (`O(n)` if pre-sorted by finish time).\n" +
        "- Shortest duration fails: `(1,4), (3,5), (4,7)` → picking `(3,5)` blocks both others (1 instead of 2).",
      keyTrap:
        "Sorting by earliest **start** time or shortest **duration** does NOT maximize activity count — only earliest **finish** time leaves maximum remaining room.",
      mcq: {
        id: "su-grd-q2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given activities (start, finish): `(1,4), (3,5), (0,6), (5,7), (3,9), (5,9), (6,10), (8,11)`, what is the maximum number of non-overlapping activities?",
        options: ["3", "2", "4", "5"],
        correctOptionIndex: 0,
        answer: "3",
        explanation:
          "The list is already sorted by finish time:\n" +
          "- Pick `(1,4)` (last = 4); skip `(3,5)` and `(0,6)` since `start < 4`.\n" +
          "- Pick `(5,7)` (last = 7); skip `(3,9), (5,9), (6,10)` since `start < 7`.\n" +
          "- Pick `(8,11)` (last = 11).\n" +
          "Selected set: `{(1,4), (5,7), (8,11)}` → count = **3**.",
        optionExplanations: [
          "Exact optimal set of 3 activities: `(1,4), (5,7), (8,11)`.",
          "Suboptimal (e.g., picking `(0,6)` first allows only 2).",
          "No 4 mutually non-overlapping intervals fit within `[0, 11]` from this input.",
          "Impossible because intervals overlap heavily around times 3..9.",
        ],
      },
    },
    {
      id: "su-grd-3",
      title: "Fractional Knapsack: Value/Weight Ratio",
      summary:
        "- Items are divisible (`0 ≤ x_i ≤ 1`).\n" +
        "- Rule: sort items by descending **`value / weight` ratio**; pack full items until remaining capacity `< wt`, then take fraction `rem / wt`.\n" +
        "- Time: **`O(n log n)`** (sorting). Proven globally optimal!",
      keyTrap:
        "Sorting by highest raw `value` or lowest `weight` fails for Fractional Knapsack — only descending `value / weight` ratio maximizes profit per unit weight.",
      mcq: {
        id: "su-grd-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Knapsack capacity is W = 50. Items `(weight, value)` are A(10, 60), B(20, 100), C(30, 120). What is the maximum value for Fractional Knapsack?",
        options: ["160", "220", "200", "240"],
        correctOptionIndex: 3,
        answer: "240",
        explanation:
          "Ratios `v/w`: `A = 6`, `B = 5`, `C = 4`.\n" +
          "- Take full `A`: weight 10, value 60 (remaining = 40).\n" +
          "- Take full `B`: weight 20, value 100 (remaining = 20).\n" +
          "- Take `20/30 = 2/3` of `C`: value `(2/3) × 120 = 80`.\n" +
          "Total value = `60 + 100 + 80 = 240`.",
        optionExplanations: [
          "Stops after `A + B` (weight 30) and forgets to take a fraction of `C`.",
          "220 is the optimal **0/1** Knapsack answer (`B + C`), not Fractional Knapsack.",
          "Obtained by mistakenly taking `C` (highest raw value) before `A` and `B`.",
          "Exact optimal Fractional Knapsack profit: `60 + 100 + 80 = 240`.",
        ],
      },
    },
    {
      id: "su-grd-4",
      title: "Why Greedy Fails for 0/1 Knapsack",
      summary:
        "- In **0/1 Knapsack**, items cannot be split (`x_i ∈ {0, 1}`).\n" +
        "- Taking the highest `v/w` item can strand unusable slack capacity.\n" +
        "- Classic counterexample (`W = 50`, `A(10, 60, r=6)`, `B(20, 100, r=5)`, `C(30, 120, r=4)`): Greedy picks `A + B = 160` (20 wasted), whereas optimal DP picks **`B + C = 220`**.",
      keyTrap:
        "Even though Fractional Knapsack and 0/1 Knapsack look nearly identical, removing divisibility destroys the greedy choice property — 0/1 Knapsack requires DP (`O(nW)`).",
      mcq: {
        id: "su-grd-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For 0/1 Knapsack with W = 50 and items A(w=10, v=60), B(w=20, v=100), C(w=30, v=120), what values do greedy (by v/w ratio) and optimal DP produce respectively?",
        options: [
          "Greedy 220, Optimal 220",
          "Greedy 160, Optimal 220",
          "Greedy 180, Optimal 240",
          "Greedy 160, Optimal 240",
        ],
        correctOptionIndex: 1,
        answer: "Greedy 160, Optimal 220",
        explanation:
          "Ratios are `A=6, B=5, C=4`. Greedy picks `A` (rem 40) then `B` (rem 20), and cannot fit `C` (weight 30), yielding `60 + 100 = 160`. Optimal DP skips `A` and picks `B + C` (weight `20 + 30 = 50`), yielding `100 + 120 = 220`.",
        optionExplanations: [
          "Greedy by ratio picks `A` first, so it never finds `B + C = 220`.",
          "Exact: greedy strands 20 units (`160`), optimal fills all 50 units (`220`).",
          "180 corresponds to `A + C` (weight 40), which is neither ratio-greedy nor optimal.",
          "240 requires splitting item `C`, which is disallowed in 0/1 Knapsack.",
        ],
      },
    },
    {
      id: "su-grd-5",
      title: "Job Sequencing with Deadlines",
      summary:
        "- Each job takes 1 unit time and yields profit `p_i` if finished by deadline `d_i`.\n" +
        "- Rule: sort jobs by descending **profit**; schedule each in the **latest free slot `≤ d_i`**.\n" +
        "- Time: `O(n²)` with linear slot scan, or **`O(n log n)`** using Disjoint Set Union (DSU).",
      keyTrap:
        "Scheduling a job in slot `1` instead of its latest free slot `≤ d_i` unnecessarily blocks earlier slots needed by tighter-deadline jobs.",
      mcq: {
        id: "su-grd-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given unit-time jobs `(id, deadline, profit)`: J1(2, 100), J2(1, 19), J3(2, 27), J4(1, 25), J5(3, 15), what is the maximum total profit?",
        options: ["127", "140", "142", "115"],
        correctOptionIndex: 2,
        answer: "142",
        explanation:
          "Sort by profit descending: `J1(2,100), J3(2,27), J4(1,25), J2(1,19), J5(3,15)`.\n" +
          "- `J1` → slot 2 (`[_, J1, _]`, +100)\n" +
          "- `J3` → slot 1 (`[J3, J1, _]`, +27)\n" +
          "- `J4, J2` need slot 1 (full → skip)\n" +
          "- `J5` → slot 3 (`[J3, J1, J5]`, +15)\n" +
          "Total profit = `100 + 27 + 15 = 142`.",
        optionExplanations: [
          "127 omits `J5` which still fits in free slot 3.",
          "140 = `J1(100) + J4(25) + J5(15)`, suboptimal because `J3(27)` beats `J4(25)`.",
          "Exact optimal schedule `[J3, J1, J5]` yields `27 + 100 + 15 = 142`.",
          "115 = `J1(100) + J5(15)`, misses slot 1.",
        ],
      },
    },
    {
      id: "su-grd-6",
      title: "Huffman Coding: Prefix-Free & O(n log n)",
      summary:
        "- Builds an optimal **prefix-free** variable-length binary code (characters live ONLY at leaves; no codeword is a prefix of another).\n" +
        "- Rule: repeatedly extract the **2 minimum-frequency nodes** from a Min-Heap, merge into `f1 + f2`, and re-insert (`n - 1` merges).\n" +
        "- Time: **`O(n log n)`** with binary Min-Heap (`O(n)` if frequencies arrive pre-sorted). Weighted bits = `Σ freq(i) × depth(i)` = sum of internal node values.",
      keyTrap:
        "Huffman codewords are NOT unique (swapping 0/1 labels or tie-breaking changes strings), but the **minimum total weighted bit length** is always unique.",
      mcq: {
        id: "su-grd-q6",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For symbol frequencies `A:5, B:9, C:12, D:13, E:16, F:45` (total 100), what is the minimum total weighted encoding length (in bits) produced by Huffman Coding?",
        options: ["224", "200", "235", "300"],
        correctOptionIndex: 0,
        answer: "224",
        explanation:
          "Repeatedly merge the two smallest:\n" +
          "1. `5 + 9 = 14` → `{12, 13, 14, 16, 45}`\n" +
          "2. `12 + 13 = 25` → `{14, 16, 25, 45}`\n" +
          "3. `14 + 16 = 30` → `{25, 30, 45}`\n" +
          "4. `25 + 30 = 55` → `{45, 55}`\n" +
          "5. `45 + 55 = 100`\n" +
          "Sum of internal nodes = `14 + 25 + 30 + 55 + 100 = 224` bits (`2.24` bits/symbol).",
        optionExplanations: [
          "Exact: `45×1 + (12+13+16)×3 + (5+9)×4 = 45 + 123 + 56 = 224`.",
          "Lower than optimal; `45` alone takes 45 bits and 55 remaining symbols take depth ≥ 3.",
          "Higher than optimal; merging a high-frequency symbol earlier than needed pushes up total weighted bits.",
          "300 bits is fixed-length 3-bit encoding (`100 × 3`), not Huffman.",
        ],
      },
    },
    {
      id: "su-grd-7",
      title: "Optimal Merge Pattern",
      summary:
        "- Given `n` sorted files, merging two files of sizes `a` and `b` costs **`a + b`** record moves.\n" +
        "- Uses the exact same greedy rule as Huffman Coding: always merge the **two smallest files** via a Min-Heap.\n" +
        "- Time: **`O(n log n)`**. Total merge cost = sum of all intermediate merged sizes.",
      keyTrap:
        "Merging sequentially left-to-right or largest-first wastes moves by repeatedly scanning the biggest files at deeper tree levels.",
      mcq: {
        id: "su-grd-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the minimum total record-move cost to merge 5 sorted files of sizes `{2, 3, 5, 7, 9}` into one file?",
        options: ["52", "57", "60", "58"],
        correctOptionIndex: 1,
        answer: "57",
        explanation:
          "Always merge the two smallest:\n" +
          "1. `2 + 3 = 5` → `{5, 5, 7, 9}` (cost 5)\n" +
          "2. `5 + 5 = 10` → `{7, 9, 10}` (cost 10)\n" +
          "3. `7 + 9 = 16` → `{10, 16}` (cost 16)\n" +
          "4. `10 + 16 = 26` → `{26}` (cost 26)\n" +
          "Total cost = `5 + 10 + 16 + 26 = 57`.",
        optionExplanations: [
          "Too low; the final merge alone costs 26 and the smallest two items are read 3 times.",
          "Exact optimal merge cost: `5 + 10 + 16 + 26 = 57`.",
          "Results from merging `{2,3}=5`, then `{5,7}=12`, `{12,5}=17`, `{17,9}=26` (`5 + 12 + 17 + 26 = 60`).",
          "Results from naive sequential left-to-right merging: `5 + 10 + 17 + 26 = 58`.",
        ],
      },
    },
    {
      id: "su-grd-8",
      title: "Prim vs Kruskal: Cut & Cycle Rules",
      summary:
        "- Both compute a **Minimum Spanning Tree (MST)** of a connected undirected weighted graph (`V - 1` edges).\n" +
        "- **Prim's (Cut Property)**: grows 1 tree from a start vertex; `O((V + E) log V)` binary heap, `O(V²)` array (**best for dense graphs**).\n" +
        "- **Kruskal's (Cycle Property)**: sorts all edges globally and adds if no cycle (DSU); `O(E log E)` = `O(E log V)` (**best for sparse graphs**, handles disconnected forests).",
      keyTrap:
        "Both Prim and Kruskal work properly with negative edge weights on undirected graphs — only Dijkstra fails on negative edges (MST has no shortest-path-from-source locking bug).",
      mcq: {
        id: "su-grd-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately contrasts Prim's and Kruskal's Minimum Spanning Tree algorithms?",
        options: [
          "Kruskal grows a single connected tree; Prim sorts all edges globally",
          "Prim fails on negative edge weights, whereas Kruskal handles them",
          "Kruskal uses O(V²) array time best suited for dense graphs",
          "Prim expands one connected cut (better on dense graphs with array); Kruskal sorts edges and uses DSU to skip cycles (better on sparse graphs)",
        ],
        correctOptionIndex: 3,
        answer: "Prim expands one connected cut (better on dense graphs with array); Kruskal sorts edges and uses DSU to skip cycles (better on sparse graphs)",
        explanation:
          "Prim maintains one growing tree adding the minimum crossing edge (array version `O(V²)` beats `O(E log V)` when `E = Θ(V²)`). Kruskal sorts edges ascending (`O(E log E)`) and checks component membership via Union-Find, which shines on sparse graphs (`E = O(V)`).",
        optionExplanations: [
          "Swaps the definitions of Prim and Kruskal.",
          "Both Prim and Kruskal handle negative edge weights accurately in MST construction.",
          "Array-based Prim is `O(V²)`; Kruskal is `O(E log E)`.",
          "Correct description of both strategies, data structures, and graph-density trade-offs.",
        ],
      },
    },
    {
      id: "su-grd-9",
      title: "Dijkstra: Non-Negative Greedy Requirement",
      summary:
        "- Computes Single-Source Shortest Paths (SSSP) in **`O((V + E) log V)`** (binary heap) or `O(V²)` (array).\n" +
        "- Greedy step: pop minimum tentative vertex `u`, **permanently finalize `dist[u]`**, and relax outgoing edges.\n" +
        "- Requires **`w(u, v) ≥ 0`**: a negative edge lets an unvisited path reduce an already finalized distance.",
      keyTrap:
        "Zero-weight edges and positive-weight cycles do NOT break Dijkstra — only negative-weight edges invalidate greedy finalization.",
      mcq: {
        id: "su-grd-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On directed graph `S → A (4)`, `S → B (5)`, `B → A (-2)`, what distance does standard Dijkstra (finalizing popped nodes once) report for `A` vs the true shortest distance?",
        options: [
          "Dijkstra reports 4; true shortest is 3",
          "Dijkstra reports 3; true shortest is 3",
          "Dijkstra reports 5; true shortest is 3",
          "Dijkstra loops infinitely due to the negative edge",
        ],
        correctOptionIndex: 0,
        answer: "Dijkstra reports 4; true shortest is 3",
        explanation:
          "From `S`, neighbors get `dist[A] = 4` and `dist[B] = 5`. Dijkstra pops the smaller value `A (4)` first and marks it finalized. Later it pops `B (5)` and sees `5 + (-2) = 3`, but ignores `A` because `A` is already closed. True shortest path is `S → B → A = 3`.",
        optionExplanations: [
          "Exact trace: greedy finalization locks `A` at `4` before exploring `B → A`.",
          "Standard Dijkstra with a closed/visited set misses the shorter path via `B`.",
          "`5` is the distance to `B`, not `A`.",
          "Infinite looping only happens without a visited check on a negative cycle, not a single negative edge.",
        ],
      },
    },
    {
      id: "su-grd-10",
      title: "Coin Change: Canonical vs Non-Canonical Trap",
      summary:
        "- Greedy (always take the largest coin `≤ remaining`) is optimal ONLY for **canonical** coin systems (e.g., `{1, 2, 5, 10, 20, 50, 100}`).\n" +
        "- Non-canonical counterexample `{1, 3, 4}`, target `6`: Greedy takes `4 + 1 + 1` (3 coins); optimal DP takes **`3 + 3` (2 coins)**.\n" +
        "- Without coin `1`, greedy can even fail to find *any* valid combination (e.g., `{2, 5}`, target `6`).",
      keyTrap:
        "Never assume greedy coin change gives minimum coins unless the problem explicitly specifies a canonical currency set — general Coin Change requires DP.",
      mcq: {
        id: "su-grd-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given unlimited coins of denominations `{1, 5, 6, 9}` and target amount `11`, how many coins do Greedy and optimal DP choose respectively?",
        options: [
          "Greedy 2 coins, Optimal 2 coins",
          "Greedy 4 coins, Optimal 2 coins",
          "Greedy 3 coins, Optimal 2 coins",
          "Greedy 3 coins, Optimal 3 coins",
        ],
        correctOptionIndex: 2,
        answer: "Greedy 3 coins, Optimal 2 coins",
        explanation:
          "Greedy takes largest `≤ 11`: `9` (rem `2`) → `1` (rem `1`) → `1` → **`9 + 1 + 1` (3 coins)**. Optimal DP finds **`6 + 5 = 11` (2 coins)**.",
        optionExplanations: [
          "Greedy commits to coin `9` first, leaving `2`, which forces two `1`s.",
          "Greedy takes `9` (not `5` or `1`s) as its first step.",
          "Exact: greedy uses `9 + 1 + 1` (3), optimal uses `6 + 5` (2).",
          "Missed the optimal pair `6 + 5 = 11`.",
        ],
      },
    },
  ],

  "sebi-algo-dp-classics": [
    {
      id: "su-dp-1",
      title: "Overlapping Subproblems vs Divide & Conquer",
      summary:
        "- **Divide & Conquer** (Merge Sort, Quick Sort) splits into **disjoint** subproblems — each solved once.\n" +
        "- **Dynamic Programming** requires **(1) Optimal Substructure** + **(2) Overlapping Subproblems** (same states recomputed repeatedly).\n" +
        "- DP caches each unique subproblem once to turn exponential recursion into polynomial (or pseudo-polynomial) time.",
      keyTrap:
        "Merge Sort has optimal substructure, yet it is NOT DP because its left and right halves never overlap.",
      mcq: {
        id: "su-dp-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which key property separates Dynamic Programming problems from standard Divide & Conquer algorithms like Merge Sort?",
        options: [
          "Divide & Conquer solves optimization problems while DP only sorts",
          "DP never uses recursion, whereas Divide & Conquer always does",
          "Divide & Conquer needs optimal substructure while DP does not",
          "DP problems exhibit overlapping subproblems that are cached and reused",
        ],
        correctOptionIndex: 3,
        answer: "DP problems exhibit overlapping subproblems that are cached and reused",
        explanation:
          "Both paradigms rely on optimal substructure to build answers from smaller subproblems. Merge Sort splits into independent halves with zero reuse, while DP targets problems whose recursion trees solve identical states many times.",
        optionExplanations: [
          "Divide & Conquer is not limited to sorting (e.g., Strassen, Closest Pair).",
          "Top-down DP (memoization) explicitly uses recursion.",
          "Both require optimal substructure.",
          "Correct: overlapping subproblems are the defining differentiator of DP.",
        ],
      },
    },
    {
      id: "su-dp-2",
      title: "Memoization (Top-Down) vs Tabulation (Bottom-Up)",
      summary:
        "- **Memoization (Top-Down)**: recursion + cache table. Solves **only needed states**, but incurs call-stack overhead / stack-overflow risk.\n" +
        "- **Tabulation (Bottom-Up)**: iterative loops filling states from base cases upward. Zero recursion overhead and easy **space optimization** (rolling rows).\n" +
        "- Asymptotic time is usually identical when all states are visited.",
      keyTrap:
        "Memoization can beat Tabulation in practice on sparse state graphs (e.g., only a tiny subset of states reachable), while Tabulation avoids stack overflow on deep `n` (like `n = 10^5`).",
      mcq: {
        id: "su-dp-q2",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which advantage belongs specifically to Bottom-Up Tabulation over Top-Down Memoization?",
        options: [
          "Always skips unreachable subproblems automatically",
          "Eliminates recursion call-stack overhead and simplifies rolling-array space optimization",
          "Always achieves strictly better worst-case Big-O time complexity",
          "Requires no base cases to initialize the DP table",
        ],
        correctOptionIndex: 1,
        answer: "Eliminates recursion call-stack overhead and simplifies rolling-array space optimization",
        explanation:
          "Because Tabulation runs iteratively in topological/dependency order, it avoids deep recursion frames (preventing stack overflow) and can discard older rows as soon as newer rows depend only on the previous row.",
        optionExplanations: [
          "Skipping unreachable states is the strength of **Memoization**, not Tabulation.",
          "Correct: iterative order removes stack overhead and enables rolling space reduction.",
          "Both compute the same unique states when the full table is needed, giving matching Big-O time.",
          "Tabulation MUST initialize base-case entries explicitly before looping.",
        ],
      },
    },
    {
      id: "su-dp-3",
      title: "Fibonacci: O(2ⁿ) → O(n) → O(1) Space",
      summary:
        "- Naive `fib(n) = fib(n-1) + fib(n-2)`: tight time `Θ(φⁿ)` (`φ ≈ 1.618`, loosely `O(2ⁿ)`), stack space `O(n)`.\n" +
        "- Total calls for naive `fib(n)` (with `fib(0)=0, fib(1)=1`) = **`2 × fib(n+1) - 1`** (`n=5 → 15 calls`).\n" +
        "- Memoized/Tabulated: `O(n)` time, `O(n)` space → **Rolling two-variable DP**: **`O(n)` time, `O(1)` space**.",
      keyTrap:
        "Space-optimized Fibonacci uses only `prev2` and `prev1`, keeping `O(1)` auxiliary space (not `O(n)`).",
      mcq: {
        id: "su-dp-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using standard base cases `fib(0) = 0, fib(1) = 1`, how many total function calls does naive recursion make for `fib(5)`, and what are the time/space bounds of space-optimized iterative DP?",
        options: [
          "5 calls; O(n) time, O(n) space",
          "9 calls; O(1) time, O(1) space",
          "15 calls; O(n) time, O(1) space",
          "31 calls; O(n) time, O(1) space",
        ],
        correctOptionIndex: 2,
        answer: "15 calls; O(n) time, O(1) space",
        explanation:
          "Call counts follow `C(n) = C(n-1) + C(n-2) + 1`: `C(0)=1, C(1)=1, C(2)=3, C(3)=5, C(4)=9, C(5)=15` (formula `2·fib(6) - 1 = 2·8 - 1 = 15`). Tracking just the last two values computes `fib(n)` in `O(n)` time and `O(1)` space.",
        optionExplanations: [
          "5 is the value of `fib(5)` itself, not the recursive call count, and rolling DP needs `O(1)` space.",
          "9 is `C(4)`, not `C(5)`, and iterative DP takes `O(n)` time.",
          "Exact: `C(5) = 15` calls, rolling DP runs in `O(n)` time and `O(1)` space.",
          "31 = `2^5 - 1` overcounts because `fib(n-2)` shrinks faster than `fib(n-1)`.",
        ],
      },
    },
    {
      id: "su-dp-4",
      title: "0/1 Knapsack Recurrence & Pseudo-Polynomial O(nW)",
      summary:
        "- State: `dp[i][w]` = max value from first `i` items within capacity `w`.\n" +
        "- Transition: `dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w - wt[i-1]])` (when `wt[i-1] ≤ w`).\n" +
        "- Time: **`O(nW)`** — **pseudo-polynomial** (exponential in `W`'s bit-length `log₂ W`). Space: `O(nW)` → **`O(W)`** iterating `w` from **`W` down to `wt[i-1]`**.",
      keyTrap:
        "In 1D space-optimized 0/1 Knapsack, iterating `w` forward (`wt[i]..W`) reuses the current item multiple times, accidentally solving Unbounded Knapsack.",
      mcq: {
        id: "su-dp-q4",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In 1D space-optimized 0/1 Knapsack (`dp[0..W]`), why must the inner capacity loop run backward from `w = W` down to `wt[i]`?",
        options: [
          "To ensure `dp[w - wt[i]]` still holds the previous row's value so item `i` is used at most once",
          "Because arrays in C/Java are faster when traversed right-to-left",
          "To allow taking fractional parts of item `i` when capacity runs short",
          "To reduce time complexity from O(nW) to O(n log W)",
        ],
        correctOptionIndex: 0,
        answer: "To ensure `dp[w - wt[i]]` still holds the previous row's value so item `i` is used at most once",
        explanation:
          "Updating `dp[w]` requires `dp[w - wt[i]]` from iteration `i - 1`. Looping backward guarantees smaller indices have not yet been overwritten during iteration `i`, preserving the 0/1 constraint.",
        optionExplanations: [
          "Correct: backward traversal keeps `dp[w - wt[i]]` intact from row `i - 1`.",
          "Forward sequential traversal is actually more cache-friendly; correctness dictates backward order.",
          "0/1 Knapsack never takes fractional items.",
          "The loop still touches `W - wt[i] + 1` states, keeping time `O(nW)`.",
        ],
      },
    },
    {
      id: "su-dp-5",
      title: "Coin Change / Unbounded Knapsack",
      summary:
        "- Items/coins can be reused **unlimited** times (forward 1D loop `w = wt[i]..W`).\n" +
        "- Min coins: `dp[a] = min(dp[a], 1 + dp[a - c])`, init `dp[0] = 0`, rest `∞`.\n" +
        "- **Count loop-order rule**: **Combinations** (`{1,2}={2,1}`) → **outer = coins, inner = amount**. **Permutations** (`1+2 ≠ 2+1`) → **outer = amount, inner = coins**.",
      keyTrap:
        "Swapping the two nested loops in Coin Change silently switches the answer from **combinations** (order-independent) to **permutations** (order-dependent).",
      mcq: {
        id: "su-dp-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "With unlimited coins `{1, 2, 5}` and target `4`, how many ways are counted by **combinations** (coins outer loop) vs **permutations** (amount outer loop)?",
        options: [
          "Combinations: 3, Permutations: 3",
          "Combinations: 3, Permutations: 5",
          "Combinations: 4, Permutations: 6",
          "Combinations: 2, Permutations: 4",
        ],
        correctOptionIndex: 1,
        answer: "Combinations: 3, Permutations: 5",
        explanation:
          "Combinations summing to `4`: `{1+1+1+1}`, `{1+1+2}`, `{2+2}` → **3**. Permutations summing to `4`: `1+1+1+1`, `1+1+2`, `1+2+1`, `2+1+1`, `2+2` → **5** (`p[0]=1, p[1]=1, p[2]=2, p[3]=3, p[4]=5`).",
        optionExplanations: [
          "Permutations count distinct orderings of `1+1+2` separately (3 orders), not once.",
          "Exact: 3 unordered combinations vs 5 ordered permutations.",
          "Coin `5` exceeds target `4`, so no extra way uses `5`.",
          "Misses `1+1+1+1` in combinations and two rearrangements in permutations.",
        ],
      },
    },
    {
      id: "su-dp-6",
      title: "Longest Common Subsequence (LCS) Recurrence",
      summary:
        "- Subsequence keeps relative order (need **not** be contiguous, unlike substring).\n" +
        "- Recurrence:\n" +
        "  - Match (`X[i-1] == Y[j-1]`): `dp[i][j] = 1 + dp[i-1][j-1]`\n" +
        "  - Mismatch: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`\n" +
        "- Time: **`O(mn)`**. Space: `O(mn)` (reducible to `O(min(m, n))` for length only).",
      keyTrap:
        "On mismatch, **Substring** resets `dp[i][j] = 0`, whereas **Subsequence (LCS)** carries forward `max(dp[i-1][j], dp[i][j-1])`.",
      mcq: {
        id: "su-dp-q6",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the length of the Longest Common Subsequence (LCS) between strings `X = \"AGGTAB\"` and `Y = \"GXTXAYB\"`?",
        options: ["2", "3", "5", "4"],
        correctOptionIndex: 3,
        answer: "4",
        explanation:
          "The common subsequence **`\"GTAB\"`** appears in both strings in order: `A-[G]-G-[T]-[A]-[B]` and `[G]-X-[T]-X-[A]-Y-[B]`. Only four distinct characters `{G, T, A, B}` appear in `Y` that also exist in `X`, so no common subsequence can exceed length **4**.",
        optionExplanations: [
          "Misses longer matches such as `\"GTAB\"`.",
          "Length 3 (e.g., `\"TAB\"`) leaves out `'G'` at the start.",
          "`X` and `Y` share only the four letters `G, T, A, B` matching in order.",
          "Exact optimal LCS length: `4` (`\"GTAB\"`).",
        ],
      },
    },
    {
      id: "su-dp-7",
      title: "Longest Increasing Subsequence: O(n²) vs O(n log n)",
      summary:
        "- **`O(n²)` DP**: `dp[i] = 1 + max(dp[j])` for `j < i, a[j] < a[i]`; answer = `max(dp)`.\n" +
        "- **`O(n log n)` Patience Sorting**: maintain `tails[]` where `tails[k]` = smallest tail value of any increasing subsequence of length `k + 1`. Replace first element `>= x` (lower_bound) or append.\n" +
        "- Space: `O(n)` in both. For non-decreasing, switch `lower_bound` to `upper_bound`.",
      keyTrap:
        "The `tails[]` array gives the exact **length** of the LIS, but its elements do **NOT** necessarily form a valid subsequence in original index order (e.g., `[3, 10, 2, 1, 20]` produces `tails = [1, 10, 20]`).",
      mcq: {
        id: "su-dp-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the `O(n log n)` Patience-Sorting algorithm for Longest Increasing Subsequence (LIS), what is always true about the maintained `tails` array?",
        options: [
          "Its elements always form an actual valid LIS in original input order",
          "It requires sorting the input array first in ascending order",
          "Its length equals the LIS length, though its elements may NOT be a valid subsequence of the input",
          "It uses `O(n²)` space to track every candidate subsequence",
        ],
        correctOptionIndex: 2,
        answer: "Its length equals the LIS length, though its elements may NOT be a valid subsequence of the input",
        explanation:
          "Overwriting `tails[0]` with a smaller late value (like replacing `3` with `1` in `[3, 10, 2, 1, 20]`) keeps future extensions optimal without shrinking `tails.length`, yielding `[1, 10, 20]`. Index `3` (`1`) came after index `1` (`10`), so it is invalid as a subsequence even though length `3` is exact.",
        optionExplanations: [
          "Replacing earlier slots with later smaller elements breaks original index order.",
          "Sorting destroys the original order required by subsequences.",
          "Correct: length is exact, content may mix elements from out-of-order positions.",
          "`tails` stores at most `n` values (`O(n)` space).",
        ],
      },
    },
    {
      id: "su-dp-8",
      title: "Matrix Chain Multiplication (Interval DP)",
      summary:
        "- Minimizes scalar multiplications for `A₁·A₂·...·Aₙ` with dimension array `p[0..n]` (`Aᵢ` is `p[i-1] × p[i]`).\n" +
        "- Recurrence: **`m[i][j] = min_{i ≤ k < j} (m[i][k] + m[k+1][j] + p[i-1]·p[k]·p[j])`**, base `m[i][i] = 0`.\n" +
        "- Time: **`O(n³)`** (chain length, start `i`, split `k`). Space: **`O(n²)`**. Brute force tries Catalan `C_{n-1}` splits.",
      keyTrap:
        "Matrix multiplication is associative (result unchanged) yet parenthesization drastically changes scalar multiplication counts; you must iterate by increasing **chain length `L`**, not naive row-by-row.",
      mcq: {
        id: "su-dp-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given three matrices `A₁ (10×30)`, `A₂ (30×5)`, `A₃ (5×60)`, what is the minimum number of scalar multiplications needed to compute `A₁·A₂·A₃`?",
        options: ["4,500", "27,000", "18,000", "9,000"],
        correctOptionIndex: 0,
        answer: "4,500",
        explanation:
          "Two possible parenthesizations:\n" +
          "- `(A₁·A₂)·A₃`: `(10×30×5) + (10×5×60) = 1,500 + 3,000 = 4,500`.\n" +
          "- `A₁·(A₂·A₃)`: `(30×5×60) + (10×30×60) = 9,000 + 18,000 = 27,000`.\n" +
          "Optimal cost = **4,500** (6× faster!).",
        optionExplanations: [
          "Exact: `(A₁·A₂)·A₃` costs `1,500 + 3,000 = 4,500`.",
          "That is the worse parenthesization `A₁·(A₂·A₃)`.",
          "Cost of only the final step `A₁ × (A₂A₃)` without counting `A₂A₃`.",
          "Cost of only the inner step `A₂·A₃`.",
        ],
      },
    },
    {
      id: "su-dp-9",
      title: "Rod Cutting",
      summary:
        "- Rod of length `n` and prices `price[1..n]`: cut into integer pieces to maximize total revenue.\n" +
        "- Direct equivalent of **Unbounded Knapsack** (capacity = `n`, piece lengths `1..n`).\n" +
        "- Recurrence: **`dp[L] = max_{1 ≤ k ≤ L} (price[k] + dp[L - k])`**, `dp[0] = 0`. Time: **`O(n²)`**, Space: **`O(n)`**.",
      keyTrap:
        "Brute force explores `2^{n-1}` cut configurations (each of the `n - 1` junctions is cut or uncut); DP cuts that down to `O(n²)`.",
      mcq: {
        id: "su-dp-q9",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a rod of length n = 4 with piece prices `p[1] = 1, p[2] = 5, p[3] = 8, p[4] = 9`, what is the maximum obtainable revenue?",
        options: ["8", "9", "12", "10"],
        correctOptionIndex: 3,
        answer: "10",
        explanation:
          "Build bottom-up:\n" +
          "- `dp[0]=0`, `dp[1]=1`, `dp[2]=max(1+1, 5)=5`, `dp[3]=max(1+5, 5+1, 8)=8`.\n" +
          "- `dp[4]=max(p[1]+dp[3]=9, p[2]+dp[2]=10, p[3]+dp[1]=9, p[4]+dp[0]=9) = 10`.\n" +
          "Cutting into two pieces of length `2` yields `5 + 5 = 10`.",
        optionExplanations: [
          "Leaving length 1 unused or cutting `3` wastes value.",
          "Selling the whole rod uncut (`p[4]=9`) is beaten by `2 + 2 = 10`.",
          "No partition of 4 sums to price 12.",
          "Exact optimal revenue: two pieces of length `2` give `5 + 5 = 10`.",
        ],
      },
    },
    {
      id: "su-dp-10",
      title: "Bellman-Ford & Floyd-Warshall as DP",
      summary:
        "- **Bellman-Ford (SSSP)**: `dp[k][v]` = shortest path using `≤ k` edges. Runs `V - 1` edge-relaxation passes → **`O(VE)`** time, `O(V)` space. Negative cycle iff pass `V` still relaxes an edge.\n" +
        "- **Floyd-Warshall (APSP)**: `dp[k][i][j] = min(dp[k-1][i][j], dp[k-1][i][k] + dp[k-1][k][j])`. Time **`O(V³)`**, space **`O(V²)`** (**`k` MUST be the outermost loop**). Negative cycle iff any `dist[i][i] < 0`.",
      keyTrap:
        "Putting `i, j` outside `k` in Floyd-Warshall produces WRONG shortest paths because intermediate vertex transitions are not finalized before being reused.",
      mcq: {
        id: "su-dp-q10",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Floyd-Warshall (All-Pairs Shortest Path DP), which loop MUST be outermost and how is a negative-weight cycle detected?",
        options: [
          "Source `i` outermost; detect when any `dist[i][j] < 0`",
          "Intermediate vertex `k` outermost; detect when any diagonal `dist[i][i] < 0`",
          "Destination `j` outermost; detect when `V`-th pass relaxes an edge",
          "Intermediate vertex `k` innermost; detect when `dist[i][j] == ∞`",
        ],
        correctOptionIndex: 1,
        answer: "Intermediate vertex `k` outermost; detect when any diagonal `dist[i][i] < 0`",
        explanation:
          "Floyd-Warshall expands the allowed intermediate vertex set `{1..k}` step by step, so `k` MUST be the outermost loop. A vertex having a negative distance to itself (`dist[i][i] < 0`) proves a negative-weight cycle passes through `i`.",
        optionExplanations: [
          "Negative edge weights alone can make `dist[i][j] < 0` without any negative cycle.",
          "Exact: `k` outermost builds optimal substructure over intermediate vertices, and `dist[i][i] < 0` signals a negative cycle.",
          "Passing `V` relaxations belongs to Bellman-Ford, not Floyd-Warshall.",
          "Putting `k` innermost violates DP dependency order, and `∞` means unreachable.",
        ],
      },
    },
  ],

  "algo-big-o-omega-theta": [
    {
      id: "su-cmp-1",
      title: "Big-O, Omega (Ω) & Theta (Θ)",
      summary:
        "- **Big-O (`O`)**: asymptotic upper bound (`f(n) ≤ c·g(n)` for `n ≥ n₀`) — like `≤`.\n" +
        "- **Big-Omega (`Ω`)**: asymptotic lower bound (`c·g(n) ≤ f(n)` for `n ≥ n₀`) — like `≥`.\n" +
        "- **Big-Theta (`Θ`)**: tight bound (`c₁·g(n) ≤ f(n) ≤ c₂·g(n)`) — iff `f = O(g)` AND `f = Ω(g)` — like `=`.",
      keyTrap:
        "Big-O does NOT mean 'worst case' — it is a mathematical upper bound. Hence `5n + 10 = O(n²)` is mathematically TRUE, while `5n + 10 = Θ(n²)` is FALSE.",
      mcq: {
        id: "su-cmp-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which asymptotic statement is mathematically TRUE for `f(n) = 5n + 100`?",
        options: [
          "`f(n) = O(n²)` is true, while `f(n) = Θ(n²)` is false",
          "`f(n) = Θ(n²)` is true because `O(n²)` holds",
          "`f(n) = Ω(n²)` is true because `100` dominates for small `n`",
          "`f(n) = O(1)` is true if `c = 1000`",
        ],
        correctOptionIndex: 0,
        answer: "`f(n) = O(n²)` is true, while `f(n) = Θ(n²)` is false",
        explanation:
          "For `n ≥ 15`, `5n + 100 ≤ n²`, so `f(n) = O(n²)` holds (with `c = 1, n₀ = 15`). However, there is no constant `c₁ > 0` with `c₁·n² ≤ 5n + 100` for large `n`, so `f(n) ≠ Ω(n²)` and therefore `f(n) ≠ Θ(n²)`.",
        optionExplanations: [
          "Correct: `O` gives a valid (even non-tight) upper bound, while `Θ` requires a matching lower bound.",
          "`Θ` demands BOTH `O(n²)` and `Ω(n²)`, and the lower bound fails.",
          "Asymptotic bounds care about sufficiently large `n ≥ n₀`, not small `n`.",
          "No constant `c` satisfies `5n + 100 ≤ c` for all sufficiently large `n`.",
        ],
      },
    },
    {
      id: "su-cmp-2",
      title: "Little-o (o) and Little-omega (ω)",
      summary:
        "- **Little-o (`o`)**: *strict* upper bound — **`lim_{n→∞} f(n)/g(n) = 0`** (like `<`). `f` grows strictly slower than `g`.\n" +
        "- **Little-ω (`ω`)**: *strict* lower bound — **`lim_{n→∞} f(n)/g(n) = ∞`** (like `>`).\n" +
        "- Constant multiples break strictness: **`2n = O(n)`** is TRUE, **`2n = o(n)`** is FALSE (`lim = 2 ≠ 0`).",
      keyTrap:
        "`f = o(g)` implies `f = O(g)`, and `f = Θ(g)` guarantees that neither `o(g)` nor `ω(g)` can hold.",
      mcq: {
        id: "su-cmp-q2",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which of the following asymptotic statements is FALSE?",
        options: [
          "`n log n = o(n²)`",
          "`n² = ω(n log n)`",
          "`2n = o(n)`",
          "`log₂ n = Θ(log₁₀ n)`",
        ],
        correctOptionIndex: 2,
        answer: "`2n = o(n)`",
        explanation:
          "By definition, `f = o(g)` requires `lim_{n→∞} f(n)/g(n) = 0`. For `f(n) = 2n, g(n) = n`, the limit is `2 ≠ 0`, so `2n = o(n)` is FALSE (`2n = Θ(n)`).",
        optionExplanations: [
          "True: `lim (n log n) / n² = lim (log n)/n = 0`.",
          "True: `lim n² / (n log n) = lim n / log n = ∞`.",
          "False: `lim 2n / n = 2`, violating the strict `<` condition of little-o.",
          "True: `log₂ n = (log₂ 10)·log₁₀ n`, differing only by a positive constant.",
        ],
      },
    },
    {
      id: "su-cmp-3",
      title: "Growth Hierarchy & Key Identities",
      summary:
        "- Standard ordering: **`1 < log log n < log n < √n < n < n log n < n² < n³ < 2ⁿ < 3ⁿ < n! < nⁿ`**.\n" +
        "- Crucial identities: **`log₂(n!) = Θ(n log n)`** (Stirling) and **`a^{log_b n} = n^{log_b a}`**.\n" +
        "- Polylogarithmic `(log n)^k` always grows strictly slower than any polynomial `n^ε` (`ε > 0`).",
      keyTrap:
        "Don't confuse `log(n!)` with `n!` — `log₂(n!)` is only `Θ(n log n)`, whereas `2^{log₂ n}` simplifies to just `n`.",
      mcq: {
        id: "su-cmp-q3",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Arrange the four functions `f₁ = log₂(n!)`, `f₂ = (log₂ n)³`, `f₃ = n^{1/2}`, `f₄ = 2^n` in strictly INCREASING asymptotic growth order:",
        options: [
          "`f₂ < f₃ < f₄ < f₁`",
          "`f₂ < f₃ < f₁ < f₄`",
          "`f₃ < f₂ < f₁ < f₄`",
          "`f₁ < f₂ < f₃ < f₄`",
        ],
        correctOptionIndex: 1,
        answer: "`f₂ < f₃ < f₁ < f₄`",
        explanation:
          "Simplify each function:\n" +
          "- `f₂ = (log₂ n)³`: polylogarithmic (always `o(n^ε)` for every `ε > 0`).\n" +
          "- `f₃ = √n = n^{0.5}`: beats any power of `log n`.\n" +
          "- `f₁ = log₂(n!) = Θ(n log n)`: strictly beats `√n`.\n" +
          "- `f₄ = 2^n`: exponential dominates all polynomials and `n log n`.",
        optionExplanations: [
          "Confuses `log₂(n!)` with `n!`; `log₂(n!) = Θ(n log n) < 2^n`.",
          "Exact increasing order: `(log₂ n)³ < n^{1/2} < n log n < 2^n`.",
          "Polylogarithmic `(log₂ n)³` grows slower than `n^{1/2}`.",
          "Places `Θ(n log n)` before `(log₂ n)³`, which is backwards.",
        ],
      },
    },
    {
      id: "su-cmp-4",
      title: "Amortized Analysis Basics",
      summary:
        "- Averages cost per operation across a **worst-case sequence** of `n` operations (no probability distribution assumed — unlike average-case analysis).\n" +
        "- Three methods: **Aggregate** (`total / n`), **Accounting** (credit bank), **Potential** (`ĉ_i = c_i + Φ(D_i) - Φ(D_{i-1})`).\n" +
        "- Classics: **dynamic array doubling** (`O(1)` amortized), binary counter increment (`O(1)` amortized), stack `multipop` (`O(1)` amortized).",
      keyTrap:
        "Growing a dynamic array by a **constant** `+c` slots instead of multiplying (`×2`) turns amortized append cost from `O(1)` into `Θ(n)`.",
      mcq: {
        id: "su-cmp-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "If a dynamic array resizes by adding a constant **+10 slots** (instead of doubling) whenever full, what is the amortized cost per append over a sequence of n appends?",
        options: ["Θ(1)", "Θ(log n)", "Θ(n²)", "Θ(n)"],
        correctOptionIndex: 3,
        answer: "Θ(n)",
        explanation:
          "Resizes copy `10 + 20 + 30 + ... + n` elements, an arithmetic series summing to `Θ(n²)` total work over `n` appends. Dividing by `n` yields **`Θ(n)` amortized** cost per append (whereas doubling gives geometric sum `< 2n` copies → `Θ(1)` amortized).",
        optionExplanations: [
          "Only achieved by geometric growth (e.g., `×2` or `×1.5`).",
          "No halving/doubling occurs under fixed `+10` increments.",
          "`Θ(n²)` is the **total** cost for all `n` appends, not the amortized cost *per* append.",
          "Exact: `Θ(n²) / n = Θ(n)` amortized per append.",
        ],
      },
    },
    {
      id: "su-cmp-5",
      title: "Substitution Method (Inductive Proofs)",
      summary:
        "- Step 1: **Guess** the bound (e.g., `T(n) ≤ cn` or `cn log n`).\n" +
        "- Step 2: Prove via **mathematical induction**, picking constants `c > 0` and `n₀`.\n" +
        "- **Low-order subtraction trick**: if `T(n) ≤ cn + 1` barely fails the target `cn`, strengthen the hypothesis to **`T(n) ≤ cn - b`** (`b ≥ 1`).",
      keyTrap:
        "You may NOT silently drop a `+1` or `+d` constant at the end of an inductive step — `cn + 1 ≤ cn` is algebraically false; subtract a lower-order term instead.",
      mcq: {
        id: "su-cmp-q5",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When proving `T(n) = 2T(⌊n/2⌋) + 1 = O(n)` by substitution, guessing `T(n) ≤ cn` gives `T(n) ≤ cn + 1` (fails). Which strengthened hypothesis completes the proof?",
        options: [
          "`T(n) ≤ cn + b` for `b ≥ 1`",
          "`T(n) ≤ c·n log n`",
          "`T(n) ≤ cn - b` for `b ≥ 1`",
          "`T(n) ≤ (c/2)n`",
        ],
        correctOptionIndex: 2,
        answer: "`T(n) ≤ cn - b` for `b ≥ 1`",
        explanation:
          "Substitute `T(⌊n/2⌋) ≤ c⌊n/2⌋ - b`: `T(n) ≤ 2(c·n/2 - b) + 1 = cn - 2b + 1 = (cn - b) - (b - 1) ≤ cn - b` whenever `b ≥ 1`! Note that subtracting a constant preserves `O(n)`.",
        optionExplanations: [
          "Adding `+b` yields `cn + 2b + 1`, which makes the excess *larger* instead of cancelling `+1`.",
          "That only proves a looser `O(n log n)` bound, failing to prove `O(n)`.",
          "Exact: `-2b + 1 ≤ -b` holds for all `b ≥ 1`, closing the induction.",
          "Halving `c` inside the guess gives `cn/2 + 1`, still leaving a non-matching constant.",
        ],
      },
    },
    {
      id: "su-cmp-6",
      title: "Recursion Tree Method",
      summary:
        "- Expand the recurrence into a tree, sum work per level, and add across tree height.\n" +
        "- Example `T(n) = T(n/3) + T(2n/3) + cn`: every full level costs `cn`. Shortest leaf depth = `log₃ n`, longest leaf depth = `log_{3/2} n` → **`Θ(n log n)`**.\n" +
        "- Works cleanly for **uneven splits** where standard Master Theorem cannot be plugged in directly.",
      keyTrap:
        "Never stop at just the longest path for a lower bound — the `Ω` bound comes from the **shortest** root-to-leaf path (where all levels remain completely full).",
      mcq: {
        id: "su-cmp-q6",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `T(n) = T(n/4) + T(3n/4) + n`, what is the work on each full level, the longest root-to-leaf depth, and the tight asymptotic bound?",
        options: [
          "Level work n, max depth log_{4/3} n, tight bound Θ(n log n)",
          "Level work n, max depth log₄ n, tight bound Θ(n)",
          "Level work 2n, max depth log₂ n, tight bound Θ(n²)",
          "Level work n, max depth n, tight bound Θ(n²)",
        ],
        correctOptionIndex: 0,
        answer: "Level work n, max depth log_{4/3} n, tight bound Θ(n log n)",
        explanation:
          "Sizes across each full level sum to `n/4 + 3n/4 = n`, giving cost `n`. Shortest path shrinks by `4` each step (depth `log₄ n`, giving `Ω(n log n)`), and longest path shrinks by `4/3` (depth `log_{4/3} n`, giving `O(n log n)`). Together: `Θ(n log n)`.",
        optionExplanations: [
          "Exact level work, max depth, and matching `Θ(n log n)` bound.",
          "`log₄ n` is the **shortest** path depth, and multiplying by `n` gives `Θ(n log n)`, not `Θ(n)`.",
          "Subproblem sizes sum to `n`, not `2n`, and depth is logarithmic.",
          "The problem shrinks geometrically by `3/4`, so depth is `O(log n)`, not `n`.",
        ],
      },
    },
    {
      id: "su-cmp-7",
      title: "Master Theorem Cases 1, 2, 3",
      summary:
        "- For `T(n) = aT(n/b) + f(n)` (`a ≥ 1, b > 1`), compare `f(n)` with **`n^{log_b a}`**:\n" +
        "  - **Case 1**: `f(n) = O(n^{log_b a - ε})` → **`Θ(n^{log_b a})`** (ex: `4T(n/2) + n → Θ(n²)`).\n" +
        "  - **Case 2 (ext.)**: `f(n) = Θ(n^{log_b a}·log^k n)`, `k ≥ 0` → **`Θ(n^{log_b a}·log^{k+1} n)`** (ex: `2T(n/2) + n → Θ(n log n)`).\n" +
        "  - **Case 3**: `f(n) = Ω(n^{log_b a + ε})` + regularity `a·f(n/b) ≤ c·f(n)` → **`Θ(f(n))`** (ex: `2T(n/2) + n² → Θ(n²)`).",
      keyTrap:
        "In Case 2 with `f(n) = n^{log_b a}·log^k n`, the result adds **+1** to the log exponent (`log^{k+1} n`), NOT keeping `log^k n`.",
      mcq: {
        id: "su-cmp-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Apply the Master Theorem to solve `T(n) = 2T(n/2) + n log n`:",
        options: [
          "Θ(n)",
          "Θ(n log n)",
          "Θ(n²)",
          "Θ(n log² n)",
        ],
        correctOptionIndex: 3,
        answer: "Θ(n log² n)",
        explanation:
          "Here `a = 2, b = 2` → `n^{log_2 2} = n`. Compare `f(n) = n log¹ n` with `n`: it matches **Case 2 (extended)** with `k = 1` (NOT Case 3, since `log n` is smaller than `n^ε` for every `ε > 0`). Thus `T(n) = Θ(n·log^{1+1} n) = Θ(n log² n)`.",
        optionExplanations: [
          "Ignoring both the `log n` factor and recursion levels yields `Θ(n)` — wrong.",
          "Common mistake: applying `Θ(f(n))` (Case 3) without a polynomial gap `n^ε`.",
          "`n log n` grows far slower than `n²`.",
          "Exact: extended Case 2 with `k = 1` yields `Θ(n log² n)`.",
        ],
      },
    },
    {
      id: "su-cmp-8",
      title: "Master Theorem Gaps & Non-Applicable Cases",
      summary:
        "- Standard Master Theorem **fails** when:\n" +
        "  - `f(n)` differs from `n^{log_b a}` by a **non-polynomial** factor (smaller than `n^ε`), e.g., **`T(n) = 2T(n/2) + n / log n`** (`k = -1` gap → recursion tree gives **`Θ(n log log n)`**).\n" +
        "  - `a` is non-constant, `a < 1`, `b ≤ 1`, or Case 3 regularity `a·f(n/b) ≤ c·f(n)` fails.\n" +
        "  - Subtraction recurrences like `T(n) = T(n - 1) + n` (use unrolling, NOT Master Theorem).",
      keyTrap:
        "`T(n) = 2T(n/2) + n / log n` is NOT Case 1 (since `log n = o(n^ε)` for every `ε > 0`) — its exact answer is `Θ(n log log n)`, NOT `Θ(n)`.",
      mcq: {
        id: "su-cmp-q8",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `T(n) = 2T(n/2) + n / log n`, why does standard Master Theorem fail, and what is the actual tight bound?",
        options: [
          "Case 1 applies directly and gives Θ(n)",
          "Non-polynomial gap (ratio is log n < n^ε); recursion tree gives Θ(n log log n)",
          "Case 2 applies directly with k = -1 and gives Θ(n)",
          "Case 3 fails regularity; tight bound is Θ(n log n)",
        ],
        correctOptionIndex: 1,
        answer: "Non-polynomial gap (ratio is log n < n^ε); recursion tree gives Θ(n log log n)",
        explanation:
          "With `n^{log₂ 2} = n`, the ratio `n / (n/log n) = log n` is smaller than `n^ε` for every `ε > 0` (so Case 1 fails), and `k = -1 < 0` falls outside standard Case 2. Summing recursion tree levels `i = 0..log₂ n - 1` yields `n · Σ (1 / (log₂ n - i)) = n · H_{log n} = Θ(n log log n)`.",
        optionExplanations: [
          "Case 1 strictly requires a polynomial gap `n^ε` (`ε > 0`), which `log n` does not satisfy.",
          "Exact: harmonic sum over `log n` levels yields `Θ(n log log n)`.",
          "Standard Case 2 requires `k ≥ 0` (the `k = -1` extension gives `n log log n`, not `n`).",
          "`n / log n` is smaller than `n`, so Case 3 is irrelevant.",
        ],
      },
    },
    {
      id: "su-cmp-9",
      title: "Space Complexity Incl. Recursion Call Stack",
      summary:
        "- **Auxiliary space** = extra heap memory + maximum live **recursion call-stack depth**.\n" +
        "- Recursive Binary Search: `O(log n)` stack (Iterative: `O(1)`).\n" +
        "- Naive recursive Fibonacci `fib(n)`: **`O(n)`** stack depth (NOT `O(2ⁿ)` — only one branch lives on the stack at once!).\n" +
        "- Merge Sort: `O(n)` buffer + `O(log n)` stack = `O(n)`. DFS on skewed tree: `O(n)` stack.",
      keyTrap:
        "Don't equate recursion tree **total nodes** (`O(2ⁿ)` in naive Fibonacci) with stack space — memory is freed on return, so space equals tree **height** (`O(n)`).",
      mcq: {
        id: "su-cmp-q9",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the auxiliary space complexity (including call stack) of naive recursive `fib(n)` calling `fib(n - 1) + fib(n - 2)`?",
        options: ["O(n)", "O(2ⁿ)", "O(log n)", "O(1)"],
        correctOptionIndex: 0,
        answer: "O(n)",
        explanation:
          "Although naive Fibonacci makes `O(φⁿ)` (loosely `O(2ⁿ)`) calls over time, `fib(n - 1)` finishes and pops its frames before `fib(n - 2)` starts. The maximum simultaneous stack depth is the longest path from `fib(n)` to `fib(0)`, which is `n + 1` → **`O(n)`**.",
        optionExplanations: [
          "Exact: stack frames are reused after return, so peak space equals tree height `O(n)`.",
          "Confuses time complexity (total calls) with peak simultaneous memory.",
          "Subproblem shrinks by `1`, not half, so height is `n`, not `log n`.",
          "Recursive calls push frames onto the call stack; only iterative rolling DP is `O(1)`.",
        ],
      },
    },
    {
      id: "su-cmp-10",
      title: "P vs NP, NP-Complete & NP-Hard Essentials",
      summary:
        "- **P**: decision problems *solvable* in deterministic polynomial time (`P ⊆ NP`).\n" +
        "- **NP**: decision problems whose proposed 'yes' certificate is *verifiable* in polynomial time.\n" +
        "- **NP-Hard**: every `L ∈ NP` poly-reduces to it (`L ≤_p H`); need **not** be in NP (e.g., Halting Problem).\n" +
        "- **NP-Complete (NPC)** = **`NP ∩ NP-Hard`** (e.g., SAT, 3-SAT, Clique, Vertex Cover, 0/1 Knapsack decision).",
      keyTrap:
        "NP stands for **Non-deterministic Polynomial time**, NOT 'Non-Polynomial' — and to prove `B ∈ NP` is NP-Complete, reduce a known NPC problem `A` **to** `B` (`A ≤_p B`), never `B ≤_p A`.",
      mcq: {
        id: "su-cmp-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement about complexity classes P, NP, NP-Complete, and NP-Hard is TRUE?",
        options: [
          "NP stands for Non-Polynomial time, so P and NP are disjoint",
          "The Halting Problem is NP-Complete because it is at least as hard as SAT",
          "To prove `B ∈ NP` is NP-Complete, reduce `B` to a known NP-Complete problem `A` (`B ≤_p A`)",
          "To prove `B ∈ NP` is NP-Complete, reduce a known NP-Complete problem `A` to `B` in polynomial time (`A ≤_p B`)",
        ],
        correctOptionIndex: 3,
        answer: "To prove `B ∈ NP` is NP-Complete, reduce a known NP-Complete problem `A` to `B` in polynomial time (`A ≤_p B`)",
        explanation:
          "`A ≤_p B` means if you could solve `B` in polynomial time, you could also solve `A` in polynomial time — proving `B` is **at least as hard as** `A` (and thus every problem in NP). Combined with `B ∈ NP`, that proves `B` is NP-Complete.",
        optionExplanations: [
          "NP means Non-deterministic Polynomial time, and `P ⊆ NP` (every problem solvable in P is verifiable in P).",
          "The Halting Problem is undecidable (not in NP), so it is NP-Hard, NOT NP-Complete.",
          "`B ≤_p A` only proves `B` is no harder than `A` (true for every trivial problem in P!).",
          "Correct reduction direction: known NPC `A ≤_p B` plus `B ∈ NP` establishes NP-Completeness.",
        ],
      },
    },
  ],
};
