import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const ALGO_SSA_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  "sort-bubble": [
    {
      id: "su-bub-1",
      title: "Pass Mechanic: Maximum Bubbles to the End",
      summary:
        "- Each outer pass `i` (`0..n-2`) walks adjacent pairs `(a[j], a[j+1])` for `j = 0..n-2-i` and swaps whenever `a[j] > a[j+1]`.\n" +
        "- After pass `k` finishes, the **`k` largest elements** sit in their final sorted positions at the right end `a[n-k..n-1]`.\n" +
        "- Trace pass 1 on `[5, 1, 4, 2]`: `(5,1)→[1,5,4,2]`, `(5,4)→[1,4,5,2]`, `(5,2)→[1,4,2,5]` (`5` is locked at index 3).",
      keyTrap:
        "Don't reverse the invariant: standard ascending Bubble Sort locks the largest element at the RIGHT end after each pass, NOT the smallest at the left.",
      mcq: {
        id: "su-bub-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard ascending Bubble Sort runs on `[7, 3, 9, 1, 5]`. What is the exact array state immediately after Pass 2 completes?",
        options: [
          "[3, 1, 5, 7, 9]",
          "[1, 3, 5, 7, 9]",
          "[3, 7, 1, 5, 9]",
          "[1, 3, 7, 5, 9]",
        ],
        correctOptionIndex: 0,
        answer: "[3, 1, 5, 7, 9]",
        explanation:
          "Pass 1 bubbles `9` to index 4: `[3, 7, 1, 5, 9]`. Pass 2 scans `j = 0..2`: `(3,7)` stays, `(7,1)` swaps to `[3, 1, 7, 5, 9]`, and `(7,5)` swaps to `[3, 1, 5, 7, 9]`.",
        optionExplanations: [
          "Exact result after Pass 2; both `7` and `9` are now locked at the right end.",
          "Fully sorted state requires Pass 3 to swap `(3,1)` — it is not reached after Pass 2.",
          "This is the array after Pass 1 only, before `7` bubbles past `1` and `5`.",
          "Standard Bubble Sort bubbles maxima rightward, so `1` cannot reach index 0 after two passes.",
        ],
      },
    },
    {
      id: "su-bub-2",
      title: "Exact Pass-1 Comparison & Swap Trace",
      summary:
        "- Pass 1 (`i = 0`) always performs **`n - 1` adjacent comparisons**, regardless of input order.\n" +
        "- Trace pass 1 on `[6, 4, 8, 2, 5]` (`n = 5`): `(6,4)` swap → `[4,6,8,2,5]`, `(6,8)` keep, `(8,2)` swap → `[4,6,2,8,5]`, `(8,5)` swap → `[4,6,2,5,8]`.\n" +
        "- Summary of pass 1: **`4` comparisons, `3` swaps**, largest element `8` lands at index 4.",
      keyTrap:
        "In a single pass, `a[j]` keeps moving right while it stays larger than its neighbor — the same running maximum can be swapped multiple times in Pass 1.",
      mcq: {
        id: "su-bub-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On `[9, 4, 7, 2, 6]`, how many comparisons, how many swaps, and what array state occur immediately after Pass 1 of ascending Bubble Sort?",
        options: [
          "4 comparisons, 3 swaps, [4, 7, 2, 6, 9]",
          "4 comparisons, 4 swaps, [4, 7, 2, 6, 9]",
          "5 comparisons, 4 swaps, [4, 7, 2, 6, 9]",
          "4 comparisons, 4 swaps, [4, 2, 7, 6, 9]",
        ],
        correctOptionIndex: 1,
        answer: "4 comparisons, 4 swaps, [4, 7, 2, 6, 9]",
        explanation:
          "Since `9` starts at index 0 and exceeds every other key, it swaps four times: `(9,4)→[4,9,7,2,6]`, `(9,7)→[4,7,9,2,6]`, `(9,2)→[4,7,2,9,6]`, `(9,6)→[4,7,2,6,9]`. Total = 4 comparisons, 4 swaps.",
        optionExplanations: [
          "Every adjacent comparison triggers a swap here because `9` is strictly greater than `4, 7, 2, 6`.",
          "Matches all four adjacent checks and four swaps that carry `9` from index 0 to index 4.",
          "An array of `n = 5` elements has only `n - 1 = 4` adjacent pairs in Pass 1, not 5.",
          "Pair `(7,2)` is not compared in Pass 1 because `9` occupies index 2 after swapping with `7`.",
        ],
      },
    },
    {
      id: "su-bub-3",
      title: "Total Comparisons Without Early-Exit Flag: n(n-1)/2",
      summary:
        "- Without a `swapped` flag, inner loop lengths shrink linearly: `(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2`.\n" +
        "- Time complexity is **strictly `Θ(n²)`** across best, average, and worst cases.\n" +
        "- Example (`n = 5`): `4 + 3 + 2 + 1 = 10` comparisons even if the array is `[1, 2, 3, 4, 5]`.",
      keyTrap:
        "If an inner loop omits `- i` (always runs `j < n - 1`), comparisons inflate to `(n - 1)²` — still `Θ(n²)`, but double the exact count.",
      mcq: {
        id: "su-bub-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard Bubble Sort with inner bound `j < n - 1 - i` and NO early-exit flag runs on an already sorted array of `n = 12` elements. How many comparisons and swaps occur?",
        options: [
          "11 comparisons, 0 swaps",
          "121 comparisons, 0 swaps",
          "66 comparisons, 0 swaps",
          "66 comparisons, 11 swaps",
        ],
        correctOptionIndex: 2,
        answer: "66 comparisons, 0 swaps",
        explanation:
          "Without a `swapped` flag, all `11` passes complete: `11 + 10 + ... + 1 = 12 × 11 / 2 = 66` comparisons. Because the input is sorted, zero pairs trigger a swap.",
        optionExplanations: [
          "`11` comparisons only happens when an early-exit `swapped` flag stops after Pass 1.",
          "`121 = (n - 1)²` corresponds to forgetting `- i` in the inner loop condition.",
          "Exact closed form `n(n - 1)/2 = 66` comparisons with zero swaps.",
          "No pair satisfies `a[j] > a[j+1]` on a sorted array, so swaps must be 0.",
        ],
      },
    },
    {
      id: "su-bub-4",
      title: "Early-Exit Adaptive Flag: O(n) Best Case",
      summary:
        "- Track `swapped = false` at the start of each pass; if no swap happens in a pass, the array is sorted — **`break`**.\n" +
        "- Best case (already sorted): **1 pass → `n - 1` comparisons, `0` swaps → `O(n)`** (adaptive!).\n" +
        "- Trace `[1, 2, 3, 5, 4]`: Pass 1 swaps `(5,4)` (`4` comps, `1` swap, `swapped = 1`); Pass 2 sees `[1,2,3,4]` (`3` comps, `0` swaps) → exits! Total = `7` comps, `1` swap.",
      codeSnippet: {
        language: "c",
        code: `for (int i = 0; i < n - 1; i++) {
  int swapped = 0;
  for (int j = 0; j < n - 1 - i; j++) {
    if (a[j] > a[j + 1]) {
      int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
      swapped = 1;
    }
  }
  if (!swapped) break;
}`,
        output: "Early exits after pass 1 on sorted input: n-1 comps, 0 swaps",
      },
      keyTrap:
        "Even when Pass 1 puts the array into sorted order, Bubble Sort still runs one extra confirming pass (with 0 swaps) to realize it is done — unless it already started sorted.",
      mcq: {
        id: "su-bub-q4",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Trace the early-exit Bubble Sort above on `[10, 20, 40, 30, 50]` (`n = 5`). How many total comparisons and swaps are executed before termination?",
        options: [
          "4 comparisons, 1 swap",
          "8 comparisons, 1 swap",
          "10 comparisons, 1 swap",
          "7 comparisons, 1 swap",
        ],
        correctOptionIndex: 3,
        answer: "7 comparisons, 1 swap",
        explanation:
          "Pass `i = 0` checks `4` pairs and swaps `(40,30)` → `[10,20,30,40,50]` (`swapped = 1`). Pass `i = 1` checks `j = 0..2` (`3` pairs), makes `0` swaps (`swapped = 0`), and breaks. Total = `4 + 3 = 7` comparisons, `1` swap.",
        optionExplanations: [
          "Pass 1 sets `swapped = 1` after swapping `(40,30)`, so it cannot break after only 4 comparisons.",
          "Because `j < n - 1 - i`, Pass 2 skips the locked last element `50` and makes 3 comparisons, not 4.",
          "`10 = 5 × 4 / 2` runs all 4 passes without breaking; early exit stops after Pass 2.",
          "Correct: `4` comparisons in Pass 1 (1 swap) + `3` comparisons in Pass 2 (0 swaps) = `7` comparisons.",
        ],
      },
    },
    {
      id: "su-bub-5",
      title: "Exact Swap Count Equals Inversion Count I",
      summary:
        "- An **inversion** is a pair `(i, j)` with `i < j` and `a[i] > a[j]`.\n" +
        "- Every adjacent swap fixes **exact 1 inversion** and creates 0 new inversions → **total swaps = `I`**.\n" +
        "- Example `[3, 1, 2]`: inversions are `(3,1)` and `(3,2)` (`I = 2`). Swaps: `[3,1,2] → [1,3,2] → [1,2,3]` (`2` swaps). Worst-case reverse array: `I = n(n-1)/2`.",
      keyTrap:
        "This exact `swaps = I` identity holds for adjacent-swap sorts (Bubble and Insertion shifts), NOT for long-distance swaps like Selection or Quick Sort.",
      mcq: {
        id: "su-bub-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many swaps will standard ascending Bubble Sort perform on `[4, 2, 5, 1, 3]`?",
        options: [
          "6 swaps",
          "5 swaps",
          "4 swaps",
          "10 swaps",
        ],
        correctOptionIndex: 0,
        answer: "6 swaps",
        explanation:
          "Count inversions `(i < j, a[i] > a[j])`: with `4` → `(4,2),(4,1),(4,3)` (3); with `2` → `(2,1)` (1); with `5` → `(5,1),(5,3)` (2). Total `I = 3 + 1 + 2 = 6` swaps.",
        optionExplanations: [
          "Exact inversion count `I = 6`, so Bubble Sort performs exactly 6 adjacent swaps.",
          "Misses one inversion (commonly `(4,3)` or `(5,3)`).",
          "`4` is only the number of elements out of position or `n - 1`, not the inversion count.",
          "`10 = 5 × 4 / 2` is the total comparisons without early exit (and max swaps only when reverse-sorted).",
        ],
      },
    },
    {
      id: "su-bub-6",
      title: "Why Bubble Sort Is Stable (> Not >=)",
      summary:
        "- Standard Bubble Sort swaps **only on strict inequality `a[j] > a[j + 1]`**, never on `>=`.\n" +
        "- Two equal keys can only ever swap if they become adjacent — and strict `>` refuses to swap them, preserving original order.\n" +
        "- Trace `[3a, 3b, 1]`: `(3a,3b)` skipped; `(3b,1)` swaps → `[3a,1,3b]`; Pass 2 swaps `(3a,1)` → `[1,3a,3b]` (`3a` stays before `3b`).",
      keyTrap:
        "Changing `>` to `>=` silently destroys stability AND breaks early-exit on duplicate-heavy arrays like `[2, 2, 2, 2]` (degrading best case from `O(n)` to `Θ(n²)`).",
      mcq: {
        id: "su-bub-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A developer accidentally writes `if (a[j] >= a[j + 1])` instead of `>` inside early-exit Bubble Sort. Which TWO bugs result?",
        options: [
          "Infinite loop on duplicates and O(n) auxiliary space",
          "Loss of stability and O(n²) runtime on an array of all equal keys",
          "Wrong sorted order on distinct keys and loss of in-place behavior",
          "Skipped last element and O(n log n) worst-case runtime",
        ],
        correctOptionIndex: 1,
        answer: "Loss of stability and O(n²) runtime on an array of all equal keys",
        explanation:
          "Equal adjacent keys trigger swaps under `>=`, reversing equal-key order (unstable) and keeping `swapped = 1` on every pass over `[k, k, ..., k]`, forcing all `n(n-1)/2` comparisons and swaps.",
        optionExplanations: [
          "Outer loop bounds still terminate in `n - 1` passes, and no extra array is allocated.",
          "Exact dual consequence: equal keys reverse order and early exit never fires on identical keys.",
          "Sorted numeric order of keys is still correct, and space remains `O(1)`.",
          "Loop limits are unchanged and Bubble Sort never achieves `O(n log n)` worst case.",
        ],
      },
    },
    {
      id: "su-bub-7",
      title: "In-Place Execution with O(1) Auxiliary Space",
      summary:
        "- Bubble Sort modifies the input array directly using only scalar variables (`i`, `j`, `swapped`, `temp`).\n" +
        "- Total **auxiliary space = `O(1)`** (no copy buffer, no recursion stack).\n" +
        "- Example: sorting `1,000,000` integers takes the same few bytes of extra RAM as sorting `5` integers `[5, 3, 4, 1, 2]`.",
      keyTrap:
        "Space complexity refers to EXTRA (auxiliary) memory beyond the `O(n)` input array — never say Bubble Sort takes `O(n)` auxiliary space.",
      mcq: {
        id: "su-bub-q7",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately compares the auxiliary space complexity of Bubble Sort, standard array Merge Sort, and standard recursive Quick Sort (no tail-call optimization)?",
        options: [
          "Bubble O(n), Merge O(n), Quick O(log n)",
          "Bubble O(1), Merge O(1), Quick O(log n)",
          "Bubble O(1), Merge O(n), Quick O(log n) avg / O(n) worst",
          "Bubble O(1), Merge O(log n), Quick O(1) avg / O(n) worst",
        ],
        correctOptionIndex: 2,
        answer: "Bubble O(1), Merge O(n), Quick O(log n) avg / O(n) worst",
        explanation:
          "Bubble Sort is strictly iterative and in-place (`O(1)`). Array Merge Sort allocates a temporary merge buffer (`O(n)`). Standard recursive Quick Sort consumes call-stack frames proportional to recursion depth (`O(log n)` avg, `O(n)` worst).",
        optionExplanations: [
          "Bubble Sort only holds loop counters and one temp variable — `O(1)`, not `O(n)`.",
          "Array Merge Sort requires an `O(n)` auxiliary merge buffer (only linked-list bottom-up Merge Sort hits `O(1)`).",
          "Exact auxiliary space breakdown for all three standard textbook implementations.",
          "Array Merge Sort is `O(n)` space, and recursive Quick Sort uses `O(log n)` stack on average.",
        ],
      },
    },
    {
      id: "su-bub-8",
      title: "Selection Sort Contrast: Max n-1 Swaps & Non-Adaptive",
      summary:
        "- **Selection Sort** scans `a[i..n-1]` for the minimum, then performs **at most 1 swap per pass → max `n - 1` swaps total** (`O(n)` writes!).\n" +
        "- Comparisons are **always `n(n-1)/2 = Θ(n²)`** — strictly **non-adaptive** (cannot break early on sorted input).\n" +
        "- Trace `[4, 3, 2, 1]`: Selection swaps `(4,1)→[1,3,2,4]` and `(3,2)→[1,2,3,4]` (`2` swaps total), whereas Bubble executes `6` swaps.",
      keyTrap:
        "When write operations are expensive (e.g., EEPROM/Flash memory), Selection Sort beats Bubble Sort sharply on writes (`O(n)` vs `O(n²)`) even though both do `Θ(n²)` comparisons.",
      mcq: {
        id: "su-bub-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You must sort `n = 10` elements stored on write-limited Flash memory where swaps are extremely costly. Comparing early-exit Bubble Sort vs Selection Sort on an arbitrary reverse-sorted array, what is the maximum number of swaps each can perform?",
        options: [
          "Bubble: 9 swaps, Selection: 45 swaps",
          "Bubble: 45 swaps, Selection: 45 swaps",
          "Bubble: 10 swaps, Selection: 9 swaps",
          "Bubble: 45 swaps, Selection: 9 swaps",
        ],
        correctOptionIndex: 3,
        answer: "Bubble: 45 swaps, Selection: 9 swaps",
        explanation:
          "A reverse-sorted array of size 10 has `I = 10 × 9 / 2 = 45` inversions, forcing Bubble Sort to do 45 swaps. Selection Sort swaps at most once per outer iteration, capping writes at `n - 1 = 9` (in fact just 5 swaps for strictly reversed data).",
        optionExplanations: [
          "Swaps the two algorithms — Selection, not Bubble, has the `O(n)` write cap.",
          "Selection Sort never performs `O(n²)` swaps; it performs at most `n - 1` swaps.",
          "Bubble Sort performs one swap per inversion (`45`), not `n = 10` swaps.",
          "Exact upper bounds: `n(n-1)/2 = 45` for Bubble Sort and `n - 1 = 9` for Selection Sort.",
        ],
      },
    },
    {
      id: "su-bub-9",
      title: "Selection Sort Instability Proof: [2a, 2b, 1]",
      summary:
        "- Selection Sort swaps the current slot `a[i]` with the distant minimum `a[minIdx]`, leaping over equal keys in between.\n" +
        "- Classic counterexample **`[2a, 2b, 1]`**: Pass 1 finds min `1` at index 2 and swaps with `2a` at index 0 → **`[1, 2b, 2a]`** (`2a` jumps after `2b`!).\n" +
        "- Making Selection Sort stable requires **shifting** `a[i..minIdx-1]` right by 1 instead of swapping (pushing writes up to `O(n²)`).",
      keyTrap:
        "Don't confuse `a[j] < a[minIdx]` with stability: even using strict `<` when selecting the minimum, the swap itself still breaks stability.",
      mcq: {
        id: "su-bub-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard in-place Selection Sort (using swap) runs on `[3a, 3b, 2, 1]`, where `3a` and `3b` share key `3`. What is the final sorted array?",
        options: [
          "[1, 2, 3b, 3a]",
          "[1, 2, 3a, 3b]",
          "[1, 3b, 2, 3a]",
          "[2, 1, 3b, 3a]",
        ],
        correctOptionIndex: 0,
        answer: "[1, 2, 3b, 3a]",
        explanation:
          "Pass 1 swaps `3a` (idx 0) with min `1` (idx 3) → `[1, 3b, 2, 3a]`. Pass 2 swaps `3b` (idx 1) with min `2` (idx 2) → `[1, 2, 3b, 3a]`. Pass 3 keeps `3b` before `3a` — relative order of equal keys is inverted.",
        optionExplanations: [
          "Exact final state showing why Selection Sort is unstable (`3b` ends up before `3a`).",
          "Preserving `3a` before `3b` requires shifting instead of swapping; standard Selection Sort swaps.",
          "This is the intermediate state right after Pass 1, before `3b` and `2` swap.",
          "Min `1` is placed at index 0 in Pass 1, never index 1.",
        ],
      },
    },
    {
      id: "su-bub-10",
      title: "Cocktail Shaker (Bidirectional Bubble) Sort",
      summary:
        "- Standard Bubble Sort moves **rabbits** (large keys near front) fast, but **turtles** (small keys near end) crawl left only **1 slot per pass**.\n" +
        "- **Cocktail Shaker Sort** alternates forward (`left → right`, fixing max) and backward (`right → left`, fixing min) passes inside shrinking bounds.\n" +
        "- Trace `[2, 3, 4, 5, 1]`: forward pass gives `[2,3,4,1,5]` (`5` fixed); backward pass drags `1` all the way left → **`[1,2,3,4,5]`** in 1 round! Still `Θ(n²)` worst case, `O(n)` best, stable, `O(1)` space.",
      keyTrap:
        "Cocktail Shaker dramatically speeds up turtle-heavy nearly sorted arrays, yet its average and worst-case time complexity remain `Θ(n²)`.",
      mcq: {
        id: "su-bub-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On `[2, 3, 4, 5, 1]`, early-exit Bubble Sort takes 5 passes while Cocktail Shaker Sort finishes in far fewer sweeps. Which statement is TRUE about Cocktail Shaker Sort?",
        options: [
          "It improves worst-case time complexity from O(n²) to O(n log n)",
          "It fixes slow-moving small elements ('turtles') near the end while staying stable, in-place, and O(n²) worst case",
          "It sacrifices stability to achieve bidirectional swapping",
          "It guarantees fewer than n swaps on reverse-sorted arrays",
        ],
        correctOptionIndex: 1,
        answer:
          "It fixes slow-moving small elements ('turtles') near the end while staying stable, in-place, and O(n²) worst case",
        explanation:
          "The backward sweep pulls small tail elements directly to the front in a single pass instead of moving them 1 index per pass. Because it still swaps only adjacent out-of-order pairs (`>`), it stays stable, `O(1)` space, `O(n)` best case, and `Θ(n²)` worst case.",
        optionExplanations: [
          "Adjacent swaps still fix only 1 inversion each, so worst case stays `Θ(n²)` (not `O(n log n)`).",
          "Accurately captures both the practical turtle fix and unchanged asymptotic/stability guarantees.",
          "Adjacent strict-inequality swaps in either direction still preserve equal-key order.",
          "Reverse-sorted data still has `n(n-1)/2` inversions, requiring `n(n-1)/2` swaps.",
        ],
      },
    },
  ],

  "sort-insertion": [
    {
      id: "su-ins-1",
      title: "Sorted Prefix Loop Invariant",
      summary:
        "- At the start of outer step `i` (`1..n-1`), the prefix **`a[0..i-1]` is already sorted** relative to itself, and suffix `a[i..n-1]` is untouched.\n" +
        "- Step `i` inserts `key = a[i]` into its proper spot within `a[0..i-1]`, growing the sorted prefix by 1.\n" +
        "- Trace `[8, 3, 5, 2]`: `i=1 → [3,8 | 5,2]`, `i=2 → [3,5,8 | 2]`, `i=3 → [2,3,5,8]`.",
      keyTrap:
        "During execution, the sorted prefix holds only the FIRST `i` elements sorted among themselves — NOT the `i` globally smallest elements of the array (unlike Selection Sort).",
      mcq: {
        id: "su-ins-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard ascending Insertion Sort runs on `[9, 4, 7, 1, 6, 3]`. What is the exact array immediately after iteration `i = 3` (inserting index 3, value `1`) completes?",
        options: [
          "[1, 3, 4, 6, 7, 9]",
          "[1, 4, 7, 9, 3, 6]",
          "[1, 4, 7, 9, 6, 3]",
          "[1, 3, 4, 7, 6, 9]",
        ],
        correctOptionIndex: 2,
        answer: "[1, 4, 7, 9, 6, 3]",
        explanation:
          "After `i = 3`, the first four original elements `{9, 4, 7, 1}` are sorted inside `a[0..3]` as `[1, 4, 7, 9]`, while `a[4..5]` (`[6, 3]`) have not been examined yet.",
        optionExplanations: [
          "Fully sorted array requires `i = 4` and `i = 5` to also run.",
          "Insertion Sort never touches suffix elements `6` and `3` before `i = 4`.",
          "Exact invariant: sorted prefix `[1, 4, 7, 9]` followed by untouched suffix `[6, 3]`.",
          "Confuses Insertion Sort with Selection Sort — `3` is still at index 5 after `i = 3`.",
        ],
      },
    },
    {
      id: "su-ins-2",
      title: "Shift (Not Swap) Inner Loop Trace",
      summary:
        "- Standard Insertion Sort saves `key = a[i]`, **shifts** each larger element right (`a[j+1] = a[j]`), and writes `key` **once** at `a[j+1]`.\n" +
        "- Shifting uses **1 write per step** instead of 3 writes per swap — roughly 3× fewer array writes than swapping.\n" +
        "- Trace inserting `key = 2` into `[3, 5, 8 | 2]`: shift `8→[3]`, `5→[2]`, `3→[1]`, place `2→[0]` (`3` comps, `3` shifts, `1` placement).",
      codeSnippet: {
        language: "c",
        code: `for (int i = 1; i < n; i++) {
  int key = a[i], j = i - 1;
  while (j >= 0 && a[j] > key) {
    a[j + 1] = a[j];
    j--;
  }
  a[j + 1] = key;
}`,
        output: "Each shift resolves 1 inversion using 1 write (not a 3-write swap)",
      },
      keyTrap:
        "Don't confuse `key` comparisons with index checks: when `j` reaches `-1`, the short-circuit check `j >= 0` prevents an extra key comparison `a[-1] > key`.",
      mcq: {
        id: "su-ins-q2",
        type: "Code-Tracing",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During the final iteration (`i = 4`, inserting `key = 1`) of the code above on `[3, 6, 9, 12, 1]`, how many key comparisons (`a[j] > key`), shifts (`a[j+1] = a[j]`), and final `key` placements occur?",
        options: [
          "5 comparisons, 4 shifts, 1 placement",
          "4 comparisons, 5 shifts, 1 placement",
          "3 comparisons, 3 shifts, 1 placement",
          "4 comparisons, 4 shifts, 1 placement",
        ],
        correctOptionIndex: 3,
        answer: "4 comparisons, 4 shifts, 1 placement",
        explanation:
          "The loop compares `12>1`, `9>1`, `6>1`, `3>1` (4 true comparisons, 4 shifts). When `j` drops to `-1`, `j >= 0` short-circuits immediately without comparing `a[j] > key`. Finally `a[0] = 1` executes once.",
        optionExplanations: [
          "`j >= 0` fails at `j = -1` and short-circuits, so there is no 5th key comparison.",
          "Only 4 elements sit before index 4, so at most 4 shifts can happen.",
          "Misses shifting `3` out of index 0 so `1` can land at index 0.",
          "Exact count: 4 key comparisons, 4 rightward shifts, and 1 placement of `key`.",
        ],
      },
    },
    {
      id: "su-ins-3",
      title: "Exact Complexity in Terms of Inversions: Θ(n + I)",
      summary:
        "- Every shift moves a key past 1 larger element, resolving **exact 1 inversion** → total shifts = **`I`**.\n" +
        "- Total key comparisons lie between `I` and `I + (n - 1)` (each pass ends with 1 extra failed check unless `j` hits `-1`).\n" +
        "- Running time is **`Θ(n + I)`** — effectively linear **`O(n)`** whenever `I = O(n)` (nearly sorted data!). Example `[2, 1, 3, 4]`: `I = 1` shift, `3` comparisons.",
      keyTrap:
        "If an array is 'almost sorted' with only `O(n)` inversions total (e.g., 5 elements swapped in a list of 10,000), Insertion Sort runs in `O(n)`, outperforming Merge and Quick Sort.",
      mcq: {
        id: "su-ins-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An unsorted array of `n` elements contains `I` inversions. What is the exact number of element shifts and tight asymptotic runtime of standard Insertion Sort?",
        options: [
          "Exact I shifts; runtime Θ(n + I)",
          "Exact n - 1 shifts; runtime Θ(n log I)",
          "Exact I / 2 shifts; runtime Θ(n + I²)",
          "At most I swaps; runtime Θ(n²) even if I = 0",
        ],
        correctOptionIndex: 0,
        answer: "Exact I shifts; runtime Θ(n + I)",
        explanation:
          "Each inner-loop shift corrects exactly one inversion and creates none, so shifts = `I`. The outer loop runs `n - 1` times with at most one stopping comparison per pass, giving total time `Θ(n + I)`.",
        optionExplanations: [
          "Exact shift identity and input-sensitive complexity bound for Insertion Sort.",
          "`n - 1` is the best-case comparison count, not the shift count.",
          "Every shift resolves 1 inversion (not 2), and time is linear in `I`, not quadratic in `I`.",
          "When `I = 0`, Insertion Sort takes `O(n)` time, not `Θ(n²)`.",
        ],
      },
    },
    {
      id: "su-ins-4",
      title: "Best Case (Already Sorted): n - 1 Comparisons, 0 Shifts",
      summary:
        "- When input is sorted ascending, `a[i-1] > a[i]` is **false on every pass `i = 1..n-1`**.\n" +
        "- Inner loop body executes **0 times** → **`n - 1` comparisons, `0` shifts → `O(n)` best case**.\n" +
        "- Trace `[10, 20, 30, 40, 50]`: checks `10>20`, `20>30`, `30>40`, `40>50` (4 checks, 0 shifts).",
      keyTrap:
        "Don't confuse `n - 1` comparisons with `n` — the outer loop starts at `i = 1`, skipping index 0.",
      mcq: {
        id: "su-ins-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many key comparisons and element shifts does standard Insertion Sort perform on an already sorted array of `n = 15` distinct elements?",
        options: [
          "15 comparisons, 0 shifts",
          "14 comparisons, 0 shifts",
          "105 comparisons, 0 shifts",
          "14 comparisons, 14 shifts",
        ],
        correctOptionIndex: 1,
        answer: "14 comparisons, 0 shifts",
        explanation:
          "Outer loop runs for `i = 1..14` (`14` iterations). Each iteration evaluates `a[i-1] > a[i]` once (false), performs 0 shifts, and leaves `key` in place.",
        optionExplanations: [
          "Index 0 is already a trivial sorted prefix of length 1, so only 14 passes execute.",
          "Exact best-case counts: `n - 1 = 14` comparisons and `0` shifts.",
          "`105 = 15 × 14 / 2` is the worst-case count on reverse-sorted input.",
          "Zero elements are displaced on sorted input, so shifts = 0.",
        ],
      },
    },
    {
      id: "su-ins-5",
      title: "Worst Case (Reverse Sorted): n(n-1)/2",
      summary:
        "- On strictly reverse-sorted input, every `key = a[i]` is smaller than all `i` elements in `a[0..i-1]`.\n" +
        "- Total comparisons = total shifts = `1 + 2 + ... + (n - 1) = n(n - 1) / 2 = Θ(n²)`.\n" +
        "- Trace `[5, 4, 3, 2, 1]` (`n = 5`): shifts per pass = `1, 2, 3, 4` → **`10` comparisons, `10` shifts**.",
      keyTrap:
        "Even though Bubble Sort (no flag) and Insertion Sort both hit `n(n-1)/2` comparisons on reverse-sorted arrays, Insertion Sort does 1-write shifts instead of 3-write swaps.",
      mcq: {
        id: "su-ins-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On the strictly descending array `[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]` (`n = 10`), how many key comparisons and shifts does standard Insertion Sort execute?",
        options: [
          "9 comparisons, 45 shifts",
          "55 comparisons, 45 shifts",
          "45 comparisons, 45 shifts",
          "45 comparisons, 9 swaps",
        ],
        correctOptionIndex: 2,
        answer: "45 comparisons, 45 shifts",
        explanation:
          "For each `i = 1..9`, `key` shifts past all `i` preceding elements (`j` drops to `-1`, short-circuiting the extra check). Total = `1 + 2 + ... + 9 = 10 × 9 / 2 = 45` comparisons and `45` shifts.",
        optionExplanations: [
          "`9` is the best-case comparison count on ascending input, not descending.",
          "Short-circuit evaluation of `j >= 0` avoids a failed comparison after reaching `-1`.",
          "Exact worst-case total `n(n - 1)/2 = 45` comparisons and `45` shifts.",
          "At most `9` swaps is Selection Sort, not Insertion Sort.",
        ],
      },
    },
    {
      id: "su-ins-6",
      title: "Why Insertion Sort Is Stable (> Not >=) & Online",
      summary:
        "- Inner loop stops on `a[j] <= key` (`>` not `>=`), so an equal key already in the prefix stays **left of `key`** → **stable**.\n" +
        "- Trace `[4a, 2, 4b]`: `i=1 → [2,4a,4b]`; `i=2` checks `4a > 4b` (false) → stops, keeping `4a` before `4b`.\n" +
        "- **Online**: it maintains a valid sorted prefix after every item, so it can sort streaming values as they arrive without knowing the full input upfront.",
      keyTrap:
        "Changing `a[j] > key` to `a[j] >= key` breaks stability AND adds pointless shifts on duplicate keys.",
      mcq: {
        id: "su-ins-q6",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Records arrive one by one over a live stream and must remain sorted after every arrival while preserving arrival order for tied keys. Which property pair makes Insertion Sort uniquely suited among elementary O(n²) sorts?",
        options: [
          "Non-adaptive and unstable",
          "Guaranteed O(n log n) and offline",
          "At most n - 1 writes and online",
          "Online and stable",
        ],
        correctOptionIndex: 3,
        answer: "Online and stable",
        explanation:
          "Insertion Sort only examines elements already received (online) and uses strict `>` so newly arrived tied keys sit after earlier tied keys (stable), keeping `O(1)` extra space.",
        optionExplanations: [
          "Insertion Sort is both adaptive (`O(n)` best) and stable.",
          "Insertion Sort is `O(n²)` worst case and online, not offline.",
          "At most `n - 1` writes describes Selection Sort, which is offline and unstable.",
          "Matches both requirements: immediate insertion on arrival and tie-order preservation.",
        ],
      },
    },
    {
      id: "su-ins-7",
      title: "Small-Subarray Hybrid Threshold (TimSort / Introsort)",
      summary:
        "- Asymptotic `O(n log n)` hides recursion overhead, pivot/merge bookkeeping, and auxiliary buffer copies.\n" +
        "- On tiny subarrays (**`n ≈ 16–32`**), Insertion Sort's tight sequential loop and L1 cache hits make it **faster in wall-clock time** than Merge or Quick Sort.\n" +
        "- Production hybrids: C++ `std::sort` (**Introsort**) falls back below `~16`; Python/Java **TimSort** uses Insertion Sort for small runs (`minrun ~32–64`).",
      keyTrap:
        "Insertion Sort does NOT change Introsort's `O(n log n)` worst case — because running `O(k²)` on `n/k` blocks of constant size `k ≤ 32` totals `O(n·k) = O(n)`.",
      mcq: {
        id: "su-ins-q7",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why do TimSort and Introsort switch to Insertion Sort when sorting subarrays of length `≤ 16` (or `≤ 32`)?",
        options: [
          "Tiny constant factors, zero recursion overhead, and sequential cache locality beat O(n log n) overhead on small n",
          "Insertion Sort is guaranteed O(n) for every array up to size 32 regardless of order",
          "Merge Sort and Quick Sort become unstable when n is below 32",
          "Switching eliminates the O(n) auxiliary space needed by Introsort",
        ],
        correctOptionIndex: 0,
        answer:
          "Tiny constant factors, zero recursion overhead, and sequential cache locality beat O(n log n) overhead on small n",
        explanation:
          "For constant `k ≤ 32`, `k²` with tiny loop overhead and sequential L1 access beats recursive divide-and-conquer frames and partitioning/merging setup, and total work across `n/k` blocks is still `O(n)`.",
        optionExplanations: [
          "Exact engineering reason used across GCC libstdc++, CPython, and OpenJDK.",
          "Insertion Sort still takes `O(k²)` worst-case time on reversed size-32 blocks; `k` is simply tiny and constant.",
          "Stability depends on the algorithm, not subarray length.",
          "Introsort does not allocate an `O(n)` buffer; it uses `O(log n)` stack space.",
        ],
      },
    },
    {
      id: "su-ins-8",
      title: "Binary Insertion Sort: O(n log n) Comps, Still O(n²) Shifts",
      summary:
        "- Because `a[0..i-1]` is sorted, **binary search** locates the insertion index in `⌈log₂ i⌉` comparisons instead of linear scan.\n" +
        "- Total comparisons drop to `∑ log₂ i = Θ(n log n)`!\n" +
        "- **Trap**: shifting elements right in a contiguous array STILL takes **`O(i)` per pass → `Θ(n²)` total time**! Example reverse `[5,4,3,2,1]`: binary search finds index 0 quickly, yet still shifts `1+2+3+4 = 10` elements.",
      keyTrap:
        "Binary Insertion Sort only helps when **comparisons** are dramatically more expensive than array moves (e.g., complex string/object comparators).",
      mcq: {
        id: "su-ins-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What are the worst-case number of KEY COMPARISONS and the worst-case TOTAL TIME COMPLEXITY of Binary Insertion Sort on an array of `n` elements?",
        options: [
          "O(n log n) comparisons, O(n log n) total time",
          "O(n log n) comparisons, O(n²) total time",
          "O(n²) comparisons, O(n²) total time",
          "O(n) comparisons, O(n²) total time",
        ],
        correctOptionIndex: 1,
        answer: "O(n log n) comparisons, O(n²) total time",
        explanation:
          "Binary search on `a[0..i-1]` reduces comparisons to `Θ(n log n)`, but inserting into a contiguous array still requires shifting up to `i` elements rightward on each pass (`∑ i = Θ(n²)` writes).",
        optionExplanations: [
          "Ignores array shifting — contiguous arrays cannot insert at an arbitrary index in `O(1)` time.",
          "Exact trade-off: comparisons improve to `O(n log n)`, while data movement keeps total time `O(n²)`.",
          "Binary search cuts comparisons from `O(n²)` down to `O(n log n)`.",
          "Even best-case binary search across `n - 1` iterations performs `O(n log n)` comparisons, not `O(n)`.",
        ],
      },
    },
    {
      id: "su-ins-9",
      title: "Shell Sort: Diminishing-Increment Gap Generalization",
      summary:
        "- **Shell Sort** runs Insertion Sort on elements `gap` apart, shrinking `gap` down to `1` (final pass = ordinary Insertion Sort on a nearly sorted array!).\n" +
        "- Trace `gap = 2` on `[8, 5, 3, 2, 1]`: even indices `[8,3,1] → [1,3,8]`, odd `[5,2] → [2,5]` → **`[1, 2, 3, 5, 8]`**.\n" +
        "- Shell's original halving (`n/2, n/4, ..., 1`) is `O(n²)` worst case; **Knuth (`1, 4, 13, 40...`)** hits `O(n^(3/2))`; **unstable** due to long-gap jumps; `O(1)` space.",
      keyTrap:
        "Shell Sort is NOT stable even though it generalizes Insertion Sort — earlier `gap > 1` passes can move equal keys past one another across disjoint subarrays.",
      mcq: {
        id: "su-ins-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Shell Sort runs its first pass with `gap = 3` on `[9, 4, 7, 2, 6, 1]`. What is the array state immediately after the `gap = 3` pass finishes?",
        options: [
          "[1, 2, 4, 6, 7, 9]",
          "[2, 4, 7, 9, 6, 1]",
          "[2, 4, 1, 9, 6, 7]",
          "[2, 1, 4, 9, 7, 6]",
        ],
        correctOptionIndex: 2,
        answer: "[2, 4, 1, 9, 6, 7]",
        explanation:
          "With `gap = 3`, three independent pairs are sorted: `(idx 0,3) = [9,2] → [2,9]`, `(idx 1,4) = [4,6] → [4,6]`, and `(idx 2,5) = [7,1] → [1,7]`. Recombining yields `[2, 4, 1, 9, 6, 7]`.",
        optionExplanations: [
          "Requires completing the final `gap = 1` pass; `gap = 3` leaves the array only 3-sorted.",
          "Forgets to sort the third interleaved group `(idx 2, 5) = [7, 1]`.",
          "Matches all three sorted `gap = 3` subsequences reassembled at their original indices.",
          "Mixes elements from different modulo-3 residue classes.",
        ],
      },
    },
    {
      id: "su-ins-10",
      title: "When Insertion Sort Beats Merge Sort & Quick Sort",
      summary:
        "- **Small `n`** (`≤ 32`), **online streaming**, **`O(1)` memory**, or **`k`-sorted input** where every element sits at most `k` slots from its final position.\n" +
        "- On a `k`-sorted array, no element shifts past more than `k` others → **`O(n·k)` time** (linear `O(n)` when `k` is constant!).\n" +
        "- Example: `n = 10,000`, `k = 2` → at most `~20,000` shifts for Insertion Sort vs `~130,000` ops + `O(n)` buffer for Merge Sort.",
      keyTrap:
        "Selection Sort and Merge Sort do NOT get faster on `k`-sorted arrays; Quick Sort with naive pivot can even degrade on nearly sorted data.",
      mcq: {
        id: "su-ins-q10",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An array of `n = 1,000,000` records is guaranteed to be `k`-sorted with `k = 3` (every element is at most 3 indices from its sorted position). Which algorithm sorts it in `O(n)` time and `O(1)` auxiliary space while preserving stability?",
        options: [
          "Merge Sort",
          "Heap Sort",
          "Quick Sort (last-element pivot)",
          "Insertion Sort",
        ],
        correctOptionIndex: 3,
        answer: "Insertion Sort",
        explanation:
          "Every key has at most `k = 3` elements larger than it to its left, so Insertion Sort shifts each element at most 3 times: `O(n·k) = O(3n) = O(n)` time, `O(1)` space, and stable.",
        optionExplanations: [
          "Merge Sort still takes `Θ(n log n)` time and `O(n)` auxiliary space.",
          "Heap Sort is `Θ(n log n)` and unstable, even on nearly sorted input.",
          "Naive last-element Quick Sort can degrade toward `O(n²)` on nearly sorted data, is unstable, and uses stack space.",
          "Hits all three targets simultaneously: `O(nk) = O(n)` time, `O(1)` space, and stability.",
        ],
      },
    },
  ],

  "sort-merge": [
    {
      id: "su-mrg-1",
      title: "Divide-and-Conquer Split & Two-Pointer Merge Trace",
      summary:
        "- **Divide**: split `a[lo..hi]` at `mid = lo + ⌊(hi - lo)/2⌋` until base subarrays have length `1`.\n" +
        "- **Merge**: two sorted pointers compare `L[i]` vs `R[j]`, writing the smaller element and advancing that pointer; append the leftover tail.\n" +
        "- Trace `[38, 27, 43, 10]` → `[38,27]` & `[43,10]` → `[38],[27],[43],[10]` → `[27,38]` & `[10,43]` → `[10,27,38,43]`.",
      keyTrap:
        "Merging two sorted arrays of total size `n` takes between `n/2` comparisons (one half runs out immediately) and **`n - 1`** comparisons (alternating picks).",
      mcq: {
        id: "su-mrg-q1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How many element-to-element comparisons are performed when merging `L = [2, 5, 9]` and `R = [1, 5, 6]` (using `L[i] <= R[j]`)?",
        options: [
          "5 comparisons",
          "6 comparisons",
          "4 comparisons",
          "3 comparisons",
        ],
        correctOptionIndex: 0,
        answer: "5 comparisons",
        explanation:
          "Comparisons: `(2,1)→1`, `(2,5)→2`, `(5,5)→5L`, `(9,5)→5R`, `(9,6)→6`. Now `R` is exhausted, so `9` copies directly with no comparison. Total = **5** (`n - 1`).",
        optionExplanations: [
          "Exact count: 5 comparisons before `R` empties and `9` appends directly.",
          "The final leftover element `9` is copied unconditionally without any comparison.",
          "Misses the 5th comparison `(9, 6)` needed before `R` empties.",
          "`3 = n/2` only happens if all elements of one half are strictly smaller than the other half's minimum.",
        ],
      },
    },
    {
      id: "su-mrg-2",
      title: "Merge Sort Recurrence: T(n) = 2T(n/2) + Θ(n)",
      summary:
        "- Splitting at the midpoint takes `O(1)`; it spawns **2 recursive calls** each of size `n/2`.\n" +
        "- Merging two sorted halves of size `n/2` scans every element once → **`Θ(n)`** non-recursive work.\n" +
        "- Recurrence: **`T(n) = 2T(n/2) + Θ(n)`**, `T(1) = Θ(1)` → Master Theorem Case 2 solves to **`Θ(n log n)`**.",
      keyTrap:
        "Check both coefficients: changing `2T(n/2)` to `T(n/2)` yields `Θ(n)`, while changing `+ Θ(n)` to `+ O(1)` also yields `Θ(n)` — Merge Sort specifically needs `2` halves AND linear `Θ(n)` merge.",
      mcq: {
        id: "su-mrg-q2",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which recurrence and closed-form solution accurately describe standard 2-way Merge Sort?",
        options: [
          "T(n) = T(n/2) + Θ(n) → Θ(n)",
          "T(n) = 2T(n/2) + Θ(n) → Θ(n log n)",
          "T(n) = 2T(n/2) + Θ(1) → Θ(n)",
          "T(n) = T(n - 1) + Θ(n) → Θ(n²)",
        ],
        correctOptionIndex: 1,
        answer: "T(n) = 2T(n/2) + Θ(n) → Θ(n log n)",
        explanation:
          "Merge Sort always divides the array into two halves of size `n/2` (giving `2T(n/2)`) and linearly merges them in `Θ(n)` time. By Master Theorem Case 2 (`n^(log₂ 2) = n = f(n)`), `T(n) = Θ(n log n)`.",
        optionExplanations: [
          "Only recurses on ONE half (like randomized Quickselect), not both halves.",
          "Exact textbook recurrence and solution for 2-way Merge Sort.",
          "Constant combine work applies to summing/finding max via divide-and-conquer, not merging sorted arrays.",
          "This is the worst-case recurrence for naive Quick Sort or Insertion Sort.",
        ],
      },
    },
    {
      id: "su-mrg-3",
      title: "Recursion Tree Depth log₂ n & Work per Level cn",
      summary:
        "- Every level splits subproblem sizes by 2 while doubling the count of subproblems, keeping **work per level constant at `cn`**.\n" +
        "- Example (`n = 8`): Level 0: `1 × 8 = 8`, Level 1: `2 × 4 = 8`, Level 2: `4 × 2 = 8` → **`log₂ 8 = 3` merge levels** (4 levels including size-1 leaves).\n" +
        "- Total work = `(levels) × (work/level) = cn log₂ n + Θ(n) = Θ(n log n)`.",
      keyTrap:
        "Even though Merge Sort calls itself `2n - 1` times total, its simultaneous **stack depth** is only `log₂ n`, NOT `n`.",
      mcq: {
        id: "su-mrg-q3",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `n = 16` with recurrence `T(n) = 2T(n/2) + cn` (merge cost `cn`, base leaf cost `0`), how many non-leaf merge levels exist and what is the total merge work across the recursion tree?",
        options: [
          "5 merge levels, 80c total work",
          "4 merge levels, 32c total work",
          "4 merge levels, 64c total work",
          "16 merge levels, 256c total work",
        ],
        correctOptionIndex: 2,
        answer: "4 merge levels, 64c total work",
        explanation:
          "Subproblem sizes halve `16 → 8 → 4 → 2` before hitting size-1 leaves, giving `log₂ 16 = 4` merge levels. Each level merges all 16 elements (`16c` work): `4 × 16c = 64c`.",
        optionExplanations: [
          "Counting the size-1 leaf level gives 5 total levels, but leaves do not perform merges.",
          "Halves the per-level cost — every level sums to `16c`, so 4 levels total `64c`.",
          "Exact count: `log₂ 16 = 4` merge levels × `16c` per level = `64c`.",
          "Confuses tree depth (`log₂ n`) with linear depth (`n`).",
        ],
      },
    },
    {
      id: "su-mrg-4",
      title: "Guaranteed Θ(n log n) in All Cases (Not Adaptive)",
      summary:
        "- Standard Merge Sort **never checks whether the array is already sorted** — it blindly splits down to length 1 and merges back up.\n" +
        "- Best = Average = Worst = **`Θ(n log n)`** (strictly **non-adaptive**!).\n" +
        "- On sorted `[1,2,3,4,5,6,7,8]`, each merge exhausts `L` in `n/2` checks (fewer than `n - 1`), cutting comparisons roughly in half — yet total is still `~(n/2) log₂ n = Θ(n log n)`.",
      keyTrap:
        "Natural Merge Sort (and TimSort) detect pre-existing sorted runs to reach `O(n)` best case — standard textbook Merge Sort does NOT.",
      mcq: {
        id: "su-mrg-q4",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the best-case time complexity of standard recursive Merge Sort on an already sorted array of `n` elements?",
        options: [
          "O(n)",
          "O(n log log n)",
          "O(log n)",
          "Θ(n log n)",
        ],
        correctOptionIndex: 3,
        answer: "Θ(n log n)",
        explanation:
          "Even when sorted, Merge Sort performs all `log₂ n` split/merge levels. Each merge takes `n/2` comparisons (half empties immediately), totaling `(n/2) log₂ n = Θ(n log n)`.",
        optionExplanations: [
          "Requires an adaptive check (e.g., skipping merge if `a[mid] <= a[mid+1]` or TimSort/Natural Merge Sort).",
          "Not the complexity of standard Merge Sort.",
          "Copying and inspecting every element takes at least `Ω(n)` work per level.",
          "Standard Merge Sort is non-adaptive: best, average, and worst cases are all `Θ(n log n)`.",
        ],
      },
    },
    {
      id: "su-mrg-5",
      title: "Auxiliary Space: O(n) Arrays vs O(log n) Linked List",
      summary:
        "- On **arrays**, merging two contiguous halves in place cleanly in `O(n)` time requires a temporary buffer of size `n` → **`O(n)` auxiliary space** (dominates `O(log n)` stack).\n" +
        "- On **singly linked lists**, merging just rewires `next` pointers in **`O(1)` extra space** per call — leaving only the **`O(log n)` recursion stack**!\n" +
        "- Note: allocate one shared buffer of size `n` upfront instead of calling `malloc` inside every recursive call.",
      keyTrap:
        "Interviews and exams love flipping data structure from array to linked list: Merge Sort is the default best choice for sorting linked lists (no random access needed, `O(n log n)` guaranteed, stable).",
      mcq: {
        id: "su-mrg-q5",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the auxiliary space complexity of standard top-down recursive Merge Sort on an **array** versus on a **singly linked list**?",
        options: [
          "Array: O(n), Singly Linked List: O(log n)",
          "Array: O(n log n), Singly Linked List: O(1)",
          "Array: O(log n), Singly Linked List: O(log n)",
          "Array: O(n), Singly Linked List: O(n)",
        ],
        correctOptionIndex: 0,
        answer: "Array: O(n), Singly Linked List: O(log n)",
        explanation:
          "Array Merge Sort needs an `O(n)` temporary array to merge sorted slices (plus `O(log n)` stack, dominated by `O(n)`). Linked-list Merge Sort merges by relinking pointers (`O(1)`), leaving only `O(log n)` recursion stack.",
        optionExplanations: [
          "Exact auxiliary space difference between contiguous array and pointer-linked storage.",
          "Reusing one temp buffer keeps array space `O(n)` (not `O(n log n)`), and top-down recursion still uses `O(log n)` stack.",
          "Standard array Merge Sort requires an `O(n)` merge buffer, not `O(log n)`.",
          "Linked lists relink nodes in place without allocating an `O(n)` copy buffer.",
        ],
      },
    },
    {
      id: "su-mrg-6",
      title: "Stability Rule: Use L[i] <= R[j], Never <",
      summary:
        "- When `L[i]` and `R[j]` tie, elements from the **left half `L`** appeared earlier in the original array and must be emitted first.\n" +
        "- Correct condition: **`if (L[i] <= R[j])`** take `L[i]` else `R[j]`.\n" +
        "- Trace `L = [4a, 6]`, `R = [4b, 5]`: with `<=` → `[4a, 4b, 5, 6]` (✓ stable); with `<` → `[4b, 4a, 5, 6]` (✗ unstable!).",
      keyTrap:
        "Changing `<=` to `<` is a classic subtle bug: unit tests with distinct numbers pass 100%, while multi-key object sorting silently fails.",
      mcq: {
        id: "su-mrg-q6",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Merge Sort's merge loop, a student writes `if (L[i] < R[j]) a[k++] = L[i++]; else a[k++] = R[j++];` instead of `<=`. What is the effect on correctness, runtime, and stability?",
        options: [
          "Wrong numeric sort order on distinct keys; runtime unchanged",
          "Numeric order and Θ(n log n) runtime remain correct, but stability is broken on equal keys across halves",
          "Infinite loop when L[i] == R[j]",
          "Worst-case runtime degrades to O(n²)",
        ],
        correctOptionIndex: 1,
        answer:
          "Numeric order and Θ(n log n) runtime remain correct, but stability is broken on equal keys across halves",
        explanation:
          "When `L[i] == R[j]`, the `else` branch copies `R[j]` (from the right half) ahead of `L[i]` (from the left half), inverting original relative order while still sorting keys correctly in `Θ(n log n)`.",
        optionExplanations: [
          "Distinct keys never hit equality, so they sort identically under `<` and `<=`.",
          "Exact diagnosis — strict `<` silently breaks stability whenever ties span both halves.",
          "Either branch increments `i` or `j`, guaranteeing termination in `n` steps.",
          "Merge time stays linear `Θ(n)` per level, preserving `Θ(n log n)` overall.",
        ],
      },
    },
    {
      id: "su-mrg-7",
      title: "Counting Inversions via Merge Sort in O(n log n)",
      summary:
        "- Every inversion `(u, v)` is either inside `L`, inside `R`, or a **split inversion** (`u ∈ L, v ∈ R, u > v`).\n" +
        "- During merge, whenever **`R[j] < L[i]`**, since `L[i..mid]` is sorted ascending, **every remaining element in `L`** exceeds `R[j]` → add **`(len(L) - i)`**!\n" +
        "- Trace `L = [2, 5, 8]`, `R = [1, 4, 9]`: `1 < 2` (+3), `2 ≤ 4` (+0), `4 < 5` (+2) → **`5` split inversions**.",
      keyTrap:
        "Use strict `R[j] < L[i]` (NOT `<=`): equal elements `L[i] == R[j]` are NOT inversions and must copy from `L` without adding to the count.",
      mcq: {
        id: "su-mrg-q7",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "During the Merge Sort inversion-count step, sorted halves `L = [3, 6, 7]` and `R = [2, 5, 8]` are merged. How many **split (cross) inversions** are counted?",
        options: [
          "3 split inversions",
          "4 split inversions",
          "5 split inversions",
          "6 split inversions",
        ],
        correctOptionIndex: 2,
        answer: "5 split inversions",
        explanation:
          "`2 < 3` adds all 3 remaining elements of `L`: `(3,2),(6,2),(7,2)` (+3). `3 ≤ 5` emits `3`. `5 < 6` adds the 2 remaining elements of `L`: `(6,5),(7,5)` (+2). `6 ≤ 8` and `7 ≤ 8` emit with +0. Total = `3 + 2 = 5`.",
        optionExplanations: [
          "Counts only inversions involving `R[0] = 2`, missing `(6,5)` and `(7,5)`.",
          "Misses one of the five pairs `(3,2), (6,2), (7,2), (6,5), (7,5)`.",
          "Exact count: `3 + 2 = 5` cross-inversions computed in `O(n)` during the merge.",
          "Includes a false inversion involving `8` or double-counts `3`.",
        ],
      },
    },
    {
      id: "su-mrg-8",
      title: "External k-Way Merge Sort (Disk Data > RAM)",
      summary:
        "- When a file of size `N` exceeds RAM capacity `M`, split it into `⌈N / M⌉` sorted **runs** that fit in RAM and write them to disk.\n" +
        "- Merge **`k` runs simultaneously** using a **min-heap of size `k`** (`k` input buffers + 1 output buffer), reducing disk passes to **`⌈log_k (N / M)⌉`**.\n" +
        "- Example: `N = 800 MB`, `M = 100 MB` → `8` runs. `2`-way merge = `⌈log₂ 8⌉ = 3` passes; `8`-way merge = **`1` pass**!",
      keyTrap:
        "External sorting optimizes **disk I/O passes**, NOT just CPU comparisons — larger `k` (fewer passes) sharply cuts slow sequential reads/writes.",
      mcq: {
        id: "su-mrg-q8",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "An `800 MB` unsorted disk file is sorted using `100 MB` of RAM (creating 8 initial sorted runs). How many merge passes are required with a **2-way merge** versus an **8-way merge** (ignoring buffer overhead)?",
        options: [
          "2-way: 8 passes, 8-way: 1 pass",
          "2-way: 4 passes, 8-way: 2 passes",
          "2-way: 3 passes, 8-way: 2 passes",
          "2-way: 3 passes, 8-way: 1 pass",
        ],
        correctOptionIndex: 3,
        answer: "2-way: 3 passes, 8-way: 1 pass",
        explanation:
          "With `R = 8` sorted runs, a `k`-way merge needs `⌈log_k R⌉` merge passes: `⌈log₂ 8⌉ = 3` passes for 2-way merge (`8 → 4 → 2 → 1`), and `⌈log₈ 8⌉ = 1` pass for 8-way merge (`8 → 1`).",
        optionExplanations: [
          "2-way merge halves run count each pass (`8 → 4 → 2 → 1`), taking 3 passes, not 8.",
          "Both numbers overestimate `⌈log₂ 8⌉ = 3` and `⌈log₈ 8⌉ = 1`.",
          "8 runs merge directly into 1 sorted file in a single 8-way pass.",
          "Exact pass counts from `⌈log_k (N / M)⌉`.",
        ],
      },
    },
    {
      id: "su-mrg-9",
      title: "Top-Down vs Bottom-Up Iterative Merge Sort",
      summary:
        "- **Bottom-up Merge Sort** skips recursion: merges adjacent sorted runs of width `1`, then `2`, `4`, `8`, ..., doubling each pass (`log₂ n` passes).\n" +
        "- On **arrays**, it still needs an `O(n)` merge buffer (only saves `O(log n)` stack).\n" +
        "- On **singly linked lists**, bottom-up pointer relinking needs **zero recursion stack and zero copy buffer → `O(1)` auxiliary space** and guaranteed `O(n log n)` time!",
      keyTrap:
        "Textbook top-down linked-list Merge Sort is `O(log n)` space (stack), NOT `O(1)` — only the **bottom-up iterative** variant reaches strict `O(1)` auxiliary space.",
      mcq: {
        id: "su-mrg-q9",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which sorting algorithm sorts a **singly linked list** in guaranteed `O(n log n)` worst-case time, stays stable, AND uses strictly **`O(1)` auxiliary space**?",
        options: [
          "Bottom-up iterative Merge Sort",
          "Top-down recursive Merge Sort",
          "Standard Quick Sort",
          "Array-based Heap Sort",
        ],
        correctOptionIndex: 0,
        answer: "Bottom-up iterative Merge Sort",
        explanation:
          "Iterative bottom-up merging doubles run sizes `1, 2, 4, ...` and relinks `next` pointers directly without recursion frames or auxiliary arrays — achieving `O(n log n)` worst-case time, stability, and `O(1)` extra space.",
        optionExplanations: [
          "Exact match: removes the `O(log n)` call stack while preserving stability and `O(n log n)` time.",
          "Uses `O(log n)` call-stack space due to recursion.",
          "Lacks `O(n log n)` worst-case guarantee, is unstable, and requires stack space.",
          "Relies on `O(1)` random-access index math (`2i + 1`), unsuitable for singly linked lists, and is unstable.",
        ],
      },
    },
    {
      id: "su-mrg-10",
      title: "Cache & Memory-Bandwidth Trade-Offs vs Quick Sort",
      summary:
        "- Both average `Θ(n log n)`, yet **Quick Sort** usually outperforms Merge Sort in RAM on primitive integer arrays.\n" +
        "- Why? Quick Sort partitions **in place** inside L1/L2 cache with no extra buffer copies; Merge Sort moves every element **input → aux → input** at each level (`2×` memory traffic + `O(n)` RAM).\n" +
        "- Merge Sort wins when you need **stability**, **guaranteed `O(n log n)` worst case**, **linked lists**, or **external disk sorting**.",
      keyTrap:
        "Lower comparison count doesn't guarantee faster runtime: Merge Sort can make fewer comparisons than Quick Sort on random ints yet still run slower due to auxiliary buffer copying.",
      mcq: {
        id: "su-mrg-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For sorting a large in-memory array of random 32-bit integers, Quick Sort is typically faster than Merge Sort despite both being `Θ(n log n)` on average. What is the primary reason?",
        options: [
          "Merge Sort performs O(n²) pointer chasing on contiguous arrays",
          "Quick Sort partitions in place with better cache locality and avoids copying elements to/from an O(n) auxiliary buffer",
          "Quick Sort has strictly fewer worst-case comparisons than Merge Sort",
          "Merge Sort cannot be implemented iteratively",
        ],
        correctOptionIndex: 1,
        answer:
          "Quick Sort partitions in place with better cache locality and avoids copying elements to/from an O(n) auxiliary buffer",
        explanation:
          "Merge Sort repeatedly writes elements to an `O(n)` temporary array and copies them back every level, doubling memory footprint and bandwidth pressure. Quick Sort mutates a single cache-resident working set in place.",
        optionExplanations: [
          "Array Merge Sort accesses contiguous memory sequentially — it has no linked-list pointer chasing.",
          "Exact architectural reason why Quick Sort / Introsort dominates primitive in-memory sorting.",
          "Worst-case Quick Sort is `O(n²)`, strictly worse than Merge Sort's `Θ(n log n)`.",
          "Bottom-up Merge Sort is fully iterative.",
        ],
      },
    },
  ],

  "sort-quick": [
    {
      id: "su-qck-1",
      title: "Partition Invariant: Pivot Reaches Final Sorted Position",
      summary:
        "- **Lomuto partition** rearranges `a[lo..hi]` around `pivot` so that `a[lo..p-1] ≤ pivot`, **`a[p] == pivot`**, and `a[p+1..hi] > pivot`.\n" +
        "- Consequently, `a[p]` is now at its **permanent final sorted index** — recursive calls exclude `p` (`[lo..p-1]` and `[p+1..hi]`).\n" +
        "- Example: partitioning `[10, 3, 7, 1, 8, 2, 9, 5]` around `5` places `5` at index `3`: `[3, 1, 2 | 5 | 8, 10, 7, 9]`.",
      keyTrap:
        "Even though `pivot` is fixed at its final index, the left and right subarrays themselves are NOT sorted yet — they only satisfy `≤ pivot` and `> pivot`.",
      mcq: {
        id: "su-qck-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "After a single Lomuto partition call on `[10, 3, 7, 1, 8, 2, 9, 5]` with `pivot = 5`, the array becomes `[3, 1, 2, 5, 8, 10, 7, 9]`. Which statement is guaranteed TRUE?",
        options: [
          "Both [3, 1, 2] and [8, 10, 7, 9] are now sorted",
          "Element `5` is at its final sorted index 3, so subsequent recursive calls exclude index 3",
          "At most one more partition call is needed to sort the entire array",
          "Quick Sort will recurse on indices [0..3] and [4..7]",
        ],
        correctOptionIndex: 1,
        answer:
          "Element `5` is at its final sorted index 3, so subsequent recursive calls exclude index 3",
        explanation:
          "Every element in `[0..2]` is `≤ 5` and every element in `[4..7]` is `> 5`. Therefore `5` permanently belongs at index 3, and recursion runs on `[0..2]` and `[4..7]`.",
        optionExplanations: [
          "Neither side is sorted yet — only partitioned relative to `5`.",
          "Exact Lomuto partition invariant; index 3 is finished forever.",
          "Each side still requires recursive partitioning until subarrays reach size `≤ 1`.",
          "Including index 3 in `[0..3]` wastes work and can even cause infinite recursion when `pivot` is the maximum.",
        ],
      },
    },
    {
      id: "su-qck-2",
      title: "Lomuto Partition Trace (Last Pivot, Two Forward Pointers)",
      summary:
        "- Pick `pivot = a[hi]`, set `i = lo - 1`. Scan `j = lo..hi-1`: if `a[j] ≤ pivot`, increment `i` and swap `a[i] ↔ a[j]`. Finally swap `a[i+1] ↔ a[hi]`, return `i + 1`.\n" +
        "- Invariant: `a[lo..i] ≤ pivot`, `a[i+1..j-1] > pivot`.\n" +
        "- Trace `[4, 7, 2, 6, 3]` (`pivot = 3, i = -1`): `j=2 (2≤3)` → `i=0`, swap `(4,2)` → `[2,7,4,6,3]`; final swap `a[1]↔a[4]` → **`[2, 3, 4, 6, 7]`**, returns **`p = 1`**.",
      codeSnippet: {
        language: "c",
        code: `int lomuto(int a[], int lo, int hi) {
  int pivot = a[hi], i = lo - 1;
  for (int j = lo; j < hi; j++) {
    if (a[j] <= pivot) { i++; swap(&a[i], &a[j]); }
  }
  swap(&a[i + 1], &a[hi]);
  return i + 1;
}`,
        output: "Returns exact final index p of pivot; recurse (lo, p-1) and (p+1, hi)",
      },
      keyTrap:
        "Don't forget the final `swap(&a[i + 1], &a[hi])` — and remember `<=` sends all equal elements left, making all-equal arrays `O(n²)`!",
      mcq: {
        id: "su-qck-q2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Trace `lomuto(a, 0, 4)` above on `a = [8, 3, 6, 1, 5]`. What is the array state and returned pivot index `p`?",
        options: [
          "[3, 1, 5, 6, 8], returns p = 2",
          "[1, 3, 5, 8, 6], returns p = 2",
          "[3, 1, 5, 8, 6], returns p = 2",
          "[3, 1, 6, 8, 5], returns p = 1",
        ],
        correctOptionIndex: 2,
        answer: "[3, 1, 5, 8, 6], returns p = 2",
        explanation:
          "`pivot = 5, i = -1`. `j=0 (8>5)` skip; `j=1 (3≤5)` → `i=0`, swap `(8,3)` → `[3,8,6,1,5]`; `j=2 (6>5)` skip; `j=3 (1≤5)` → `i=1`, swap `(8,1)` → `[3,1,6,8,5]`. Final swap `a[2]↔a[4]` → `[3,1,5,8,6]`, returns `p = 2`.",
        optionExplanations: [
          "Swap `a[2]↔a[4]` swaps `6` with `5`, leaving `8` at index 3 and `6` at index 4 (not `6, 8`).",
          "Reorders `3` and `1` incorrectly; `3` is encountered first and stays at index 0.",
          "Exact step-by-step output of Lomuto partition on `[8, 3, 6, 1, 5]`.",
          "Omits the final pivot swap `swap(&a[i+1], &a[hi])`.",
        ],
      },
    },
    {
      id: "su-qck-3",
      title: "Hoare Partition: Opposite Pointers & Unfixed Pivot",
      summary:
        "- Pick `pivot = a[lo]`, `i = lo - 1`, `j = hi + 1`. Repeatedly advance `i` while `a[i] < pivot` and retreat `j` while `a[j] > pivot`; swap `a[i] ↔ a[j]` while `i < j`, else return **`j`**.\n" +
        "- Performs **~3× fewer swaps** than Lomuto AND splits all-equal arrays evenly (`O(n log n)`!).\n" +
        "- Trace `[5, 3, 8, 4, 2, 7, 1, 6]` (`pivot = 5`): swaps `(5,1)` and `(8,2)` → **`[1, 3, 2, 4 | 8, 7, 5, 6]`**, returns **`j = 3`** (`5` is NOT at index 3!).",
      keyTrap:
        "With Hoare partition, you MUST recurse on **`(lo, p)` and `(p + 1, hi)`** — excluding `p` loses the element at index `p` because the pivot is NOT guaranteed to sit at `a[p]`!",
      mcq: {
        id: "su-qck-q3",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately distinguishes Hoare partition from Lomuto partition?",
        options: [
          "Hoare is stable while Lomuto is unstable",
          "Hoare always leaves the pivot at returned index `p`, so recursion skips `p`",
          "Hoare uses more swaps on average and degrades to O(n²) on all-equal arrays",
          "Hoare performs ~3× fewer swaps on average, splits all-equal arrays balanced, and recurses on `(lo, p)` and `(p + 1, hi)` because `a[p]` may not be the pivot",
        ],
        correctOptionIndex: 3,
        answer:
          "Hoare performs ~3× fewer swaps on average, splits all-equal arrays balanced, and recurses on `(lo, p)` and `(p + 1, hi)` because `a[p]` may not be the pivot",
        explanation:
          "Hoare's two inward pointers only swap inversions across the pivot (fewer writes), cross near the middle on equal keys (`O(n log n)`), and only guarantee `a[lo..p] ≤ pivot ≤ a[p+1..hi]` — not that `a[p] == pivot`.",
        optionExplanations: [
          "Both Hoare and Lomuto swap across arbitrary distances and are unstable.",
          "That property belongs to Lomuto, NOT Hoare; skipping `p` in Hoare leaves `a[p]` unsorted.",
          "Backwards: Lomuto does more swaps and degrades to `O(n²)` on all-equal arrays.",
          "Captures every key operational and recursion-boundary difference accurately.",
        ],
      },
    },
    {
      id: "su-qck-4",
      title: "Why Standard Quick Sort Is Unstable",
      summary:
        "- Partitioning swaps non-adjacent elements across the array, easily jumping an earlier equal key past a later one.\n" +
        "- Lomuto counterexample **`[5a, 5b, 2]`** (`pivot = 2`): neither `5a` nor `5b` satisfies `≤ 2`, so final swap `a[0] ↔ a[2]` yields **`[2, 5b, 5a]`**!\n" +
        "- Hoare counterexample `[2a, 2b, 1]` (`pivot = 2`): swaps `2a ↔ 1` → `[1, 2b, 2a]` (both unstable!).",
      keyTrap:
        "Quick Sort can be made stable only by using `O(n)` auxiliary memory or packing original indices into keys — losing its in-place advantage.",
      mcq: {
        id: "su-qck-q4",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Lomuto partition (`pivot = a[hi]`) executes on `[5a, 5b, 2]`, where `5a` and `5b` have equal key `5`. What is the resulting array?",
        options: [
          "[2, 5b, 5a] — demonstrating instability",
          "[2, 5a, 5b] — proving Lomuto is stable",
          "[5b, 5a, 2] — pivot stays at the end",
          "[5a, 2, 5b] — pivot lands in the middle",
        ],
        correctOptionIndex: 0,
        answer: "[2, 5b, 5a] — demonstrating instability",
        explanation:
          "`i` starts at `-1`. Neither `5a` nor `5b` is `≤ 2`, so `i` stays `-1`. The final swap `a[0] ↔ a[2]` exchanges `5a` with `2`, producing `[2, 5b, 5a]` with equal keys reversed.",
        optionExplanations: [
          "Exact output proving standard in-place Quick Sort is unstable.",
          "Lomuto jumps `5a` over `5b` during the final swap.",
          "The final swap moves pivot `2` to index 0, never leaving it at index 2.",
          "Both `5`s exceed `2`, so the pivot lands at index 0, not index 1.",
        ],
      },
    },
    {
      id: "su-qck-5",
      title: "Best & Balanced Split: T(n) = 2T(n/2) + n → Θ(n log n)",
      summary:
        "- When the pivot lands at the exact median on every call, Quick Sort splits into two equal halves of size `n/2` (minus 1 pivot).\n" +
        "- Recurrence: **`T(n) = 2T(n/2) + Θ(n)`** → depth `log₂ n`, work `cn` per level → **`Θ(n log n)`** best case.\n" +
        "- Average case over random permutations is also `Θ(n log n)` (~`1.39 n log₂ n` comparisons — slightly more comps than Merge Sort, yet faster in RAM!).",
      keyTrap:
        "A quick reminder: average-case comparisons are `~1.39 n log₂ n` (NOT `1.0 n log₂ n`) because random pivots don't always hit the exact median.",
      mcq: {
        id: "su-qck-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "If Quick Sort's pivot miraculously splits every subarray into two equal halves every single time, what is its recurrence and time complexity?",
        options: [
          "T(n) = T(n/2) + Θ(n) → Θ(n)",
          "T(n) = 2T(n/2) + Θ(n) → Θ(n log n)",
          "T(n) = 2T(n/2) + Θ(1) → Θ(n)",
          "T(n) = T(n - 1) + Θ(n) → Θ(n²)",
        ],
        correctOptionIndex: 1,
        answer: "T(n) = 2T(n/2) + Θ(n) → Θ(n log n)",
        explanation:
          "Partitioning scans all `n` elements (`Θ(n)`), then recurses on two halves of size `~n/2` (`2T(n/2)`). Master Theorem Case 2 solves this to `Θ(n log n)`.",
        optionExplanations: [
          "Recursing on only one half is Quickselect, not Quick Sort.",
          "Exact best-case recurrence and complexity for balanced Quick Sort.",
          "Partitioning requires linear `Θ(n)` work, not `Θ(1)`.",
          "Describes worst-case `n-1 : 0` splits, not exact median splits.",
        ],
      },
    },
    {
      id: "su-qck-6",
      title: "Constant Unbalanced Split (1:9 or 1:99): Still Θ(n log n)",
      summary:
        "- Suppose every partition splits `1 : 9`: **`T(n) = T(n/10) + T(9n/10) + cn`**.\n" +
        "- Shallowest leaf reaches size 1 at `log₁₀ n`; deepest leaf reaches size 1 at **`log_{10/9} n ≈ 21.8 log₁₀ n = O(log n)`**!\n" +
        "- Total work per full level is still `cn`, so **ANY constant-ratio split** (`1:9`, `1:99`, `1:999`) remains **`Θ(n log n)`** (just with a bigger constant factor).",
      keyTrap:
        "Worst case `O(n²)` requires an **additive** skew like `1` vs `n - 1` (or `c` vs `n - c`), NOT a multiplicative ratio like `1%` vs `99%`!",
      mcq: {
        id: "su-qck-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A modified pivot selector always splits every subarray of size `n` into sizes `n/100` and `99n/100`, giving `T(n) = T(n/100) + T(99n/100) + cn`. What is the tight asymptotic time complexity?",
        options: [
          "Θ(n²)",
          "Θ(n^(99/100))",
          "Θ(n log n)",
          "Θ(n log² n)",
        ],
        correctOptionIndex: 2,
        answer: "Θ(n log n)",
        explanation:
          "The longest root-to-leaf path shrinks by `99/100` each step, terminating at depth `log_{100/99} n = Θ(log n)`. Each full level performs `cn` work (and partial levels do `≤ cn`), bounding total work tightly at `Θ(n log n)`.",
        optionExplanations: [
          "Even `1:99` is proportional, not additive (`n - 1 : 0`), so tree depth stays logarithmic.",
          "Every level pays linear work `n`, never sublinear.",
          "Classic CLRS insight: any constant fractional split still yields `Θ(n log n)`.",
          "Height is `O(log n)` and work per level is `O(n)`, so product is `O(n log n)`, not `n log² n`.",
        ],
      },
    },
    {
      id: "su-qck-7",
      title: "Worst Case O(n²): Sorted Input & All-Equal Lomuto",
      summary:
        "- Naive last-element pivot on **already sorted** or **reverse-sorted** input produces `n - 1 : 0` splits → `T(n) = T(n - 1) + Θ(n) = Θ(n²)`.\n" +
        "- **Hidden trap**: on an **all-equal array `[7, 7, 7, 7, 7]`**, Lomuto's `a[j] <= pivot` pushes ALL `n - 1` items left → **`n - 1 : 0` split → `Θ(n²)`**!\n" +
        "- By contrast, Hoare partition splits all-equal arrays dead-center (`n/2 : n/2`) in `Θ(n log n)`.",
      keyTrap:
        "Don't assume duplicates make Lomuto Quick Sort faster — with naive `<=`, identical keys trigger the exact same `O(n²)` worst case as sorted input!",
      mcq: {
        id: "su-qck-q7",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the running time of standard **Lomuto** Quick Sort (last-element pivot, condition `a[j] <= pivot`) on an array of `n` **identical** elements `[7, 7, ..., 7]`?",
        options: [
          "Θ(n)",
          "Θ(n log n)",
          "Θ(log n)",
          "Θ(n²)",
        ],
        correctOptionIndex: 3,
        answer: "Θ(n²)",
        explanation:
          "Every element satisfies `7 <= 7`, so `i` advances all the way to `hi - 1` and the pivot lands at index `hi`. Splits are `(n - 1, 0), (n - 2, 0), ...` → `T(n) = T(n - 1) + Θ(n) = Θ(n²)`.",
        optionExplanations: [
          "`Θ(n)` on all-equal keys requires 3-way Dutch National Flag partitioning, not Lomuto.",
          "Hoare partition hits `Θ(n log n)` on all-equal input; Lomuto collapses to `Θ(n²)`.",
          "Sorting still inspects every element at least once.",
          "Exact worst-case trap caused by Lomuto placing every `== pivot` element on one side.",
        ],
      },
    },
    {
      id: "su-qck-8",
      title: "Pivot Mitigation: Randomized vs Median-of-Three",
      summary:
        "- **Randomized pivot**: swap a uniformly random index in `[lo..hi]` into pivot slot before partitioning. **Expected time = `Θ(n log n)` on ALL inputs** (no adversarial input order works!), though theoretical worst case stays `O(n²)`.\n" +
        "- **Median-of-three**: choose median of `{a[lo], a[mid], a[hi]}`. Eliminates `O(n²)` on sorted/reverse-sorted arrays with zero RNG cost — though specially crafted inputs can still defeat it.\n" +
        "- Example: on `[1, 2, 3, 4, 5, 6, 7]`, median of `{1, 4, 7}` is **`4`** (exact midpoint!).",
      keyTrap:
        "Randomized Quick Sort does NOT eliminate the `O(n²)` worst case — it makes `O(n²)` depend only on unlucky coin flips (astronomically unlikely), never on input ordering.",
      mcq: {
        id: "su-qck-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which statement accurately compares Randomized Quick Sort (uniform random pivot) with Deterministic Median-of-Three Quick Sort?",
        options: [
          "Randomized Quick Sort achieves expected Θ(n log n) on every input regardless of order, while its theoretical worst case remains O(n²)",
          "Randomized Quick Sort guarantees O(n log n) strictly in the worst case",
          "Median-of-three guarantees O(n log n) strictly in the worst case for every permutation",
          "Both algorithms fail on already sorted ascending arrays",
        ],
        correctOptionIndex: 0,
        answer:
          "Randomized Quick Sort achieves expected Θ(n log n) on every input regardless of order, while its theoretical worst case remains O(n²)",
        explanation:
          "Randomizing the pivot prevents any fixed input (like sorted or reverse-sorted) from systematically triggering bad splits, giving `Θ(n log n)` expected runtime on all inputs — though an unlucky sequence of min/max choices can still hit `O(n²)`.",
        optionExplanations: [
          "Exact probabilistic guarantee — no adversarial input pattern exists, yet worst-case bound stays `O(n²)`.",
          "Randomness gives high probability / expectation, never a strict deterministic worst-case guarantee.",
          "Adversarial 'median-of-3 killer' permutations still force `O(n²)` splits.",
          "Median-of-three picks the exact middle element on sorted arrays, and randomized avoids systematic bias.",
        ],
      },
    },
    {
      id: "su-qck-9",
      title: "3-Way Partition (Dutch National Flag): O(n) on Duplicates",
      summary:
        "- Standard 2-way partition keeps equal keys mixed inside recursive subproblems. **3-way (Dijkstra) partition** splits into 3 bands:\n" +
        "  - `a[lo..lt-1] < pivot`, `a[lt..gt] == pivot`, `a[gt+1..hi] > pivot`.\n" +
        "- Recursion **skips the entire `== pivot` band** (`[lo..lt-1]` and `[gt+1..hi]`)!\n" +
        "- Trace `[3, 5, 3, 1, 3, 5]` (`pivot = 3`): **`[1] | [3, 3, 3] | [5, 5]`**. Only `O(1)` distinct keys → **`O(n)` total time**!",
      keyTrap:
        "3-way Quick Sort is entropy-optimal and collapses to **`O(n)`** when the number of distinct keys `k` is constant (like `{0, 1, 2}`), beating both 2-way Lomuto and Merge Sort!",
      mcq: {
        id: "su-qck-q9",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You need to sort an array of `n = 1,000,000` integers drawn exclusively from `{0, 1, 2}` in place. What is the running time of **3-way Quick Sort** (Dutch National Flag partitioning)?",
        options: [
          "Θ(n²)",
          "O(n)",
          "Θ(n log n)",
          "O(n log log n)",
        ],
        correctOptionIndex: 1,
        answer: "O(n)",
        explanation:
          "At most 3 distinct pivot values ever get chosen across the entire execution; each partition removes ALL occurrences of that key permanently from further recursion. Total work = at most 2–3 linear passes = `O(n)`.",
        optionExplanations: [
          "Only naive 2-way Lomuto degrades to `O(n²)` on heavy duplicates.",
          "Exact strength of 3-way partitioning when distinct key count is constant.",
          "When `k = O(1)` distinct keys exist, recursion depth is at most 3, not `log n`.",
          "Not the bound for constant-key 3-way partitioning.",
        ],
      },
    },
    {
      id: "su-qck-10",
      title: "Stack Space: Tail-Call Smaller-First Guarantees O(log n)",
      summary:
        "- Standard recursive Quick Sort consumes **`O(log n)`** call-stack frames on balanced splits and **`O(n)`** on skewed `n - 1 : 0` splits.\n" +
        "- **Trick**: always **recurse on the SMALLER partition** and **iterate (tail-call loop) on the larger one**.\n" +
        "- Because the smaller half is at most **`n / 2`**, stack depth can **NEVER exceed `⌊log₂ n⌋`**, even if runtime hits `O(n²)`!",
      keyTrap:
        "Recursing on the smaller half caps **stack space** at `O(log n)` — it does NOT fix `O(n²)` **time complexity** if pivots are bad!",
      mcq: {
        id: "su-qck-q10",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Quick Sort uses a naive last-element pivot on a reverse-sorted array, EXCEPT it always **recurses on the smaller partition** and converts the larger partition into a `while` loop. What are its worst-case **time** and **auxiliary stack space**?",
        options: [
          "Time O(n log n), Stack O(log n)",
          "Time O(n²), Stack O(n)",
          "Time O(n²), Stack O(log n)",
          "Time O(n log n), Stack O(1)",
        ],
        correctOptionIndex: 2,
        answer: "Time O(n²), Stack O(log n)",
        explanation:
          "Skewed `(n - 1, 0)` splits still sum to `O(n²)` total time. However, recursing only on the smaller half guarantees subproblem size halves on every stack frame pushed (`≤ ⌊log₂ n⌋` frames total — here just `O(1)` for `(n-1, 0)` and at most `O(log n)` for any input).",
        optionExplanations: [
          "Tail-call elimination cuts stack space, not total partition work (`O(n²)`).",
          "That describes unoptimized recursion where the larger partition pushes frames onto the stack.",
          "Exact pair: bad pivots still cost `O(n²)` time, while smaller-first recursion caps stack at `O(log n)`.",
          "A worst-case balanced split still pushes `O(log n)` stack frames, never `O(1)`.",
        ],
      },
    },
  ],

  "sort-heap": [
    {
      id: "su-hsort-1",
      title: "Bottom-Up Build Max-Heap: O(n), Starting at ⌊n/2⌋ - 1",
      summary:
        "- In a 0-indexed binary heap, node `i` has children `2i + 1` and `2i + 2`; indices **`⌊n/2⌋ .. n - 1` are leaves** (already valid 1-node heaps).\n" +
        "- Floyd's bottom-up `buildMaxHeap` calls `siftDown` backward from **`⌊n/2⌋ - 1` down to `0`**.\n" +
        "- Most nodes live near the bottom with tiny height `h`: `∑ (n / 2^(h+1)) · O(h) =` **`O(n)`** (NOT `O(n log n)`!). Example `n = 7`: start at `⌊7/2⌋ - 1 = 2` (only indices `2, 1, 0`).",
      keyTrap:
        "Repeatedly calling `insert()` `n` times builds a heap in `O(n log n)`; only Floyd's **bottom-up `siftDown`** achieves `O(n)`.",
      mcq: {
        id: "su-hsort-q1",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For a 0-indexed array of `n = 12` elements, at which index does Floyd's bottom-up `buildMaxHeap` start calling `siftDown`, and what is its tight time complexity?",
        options: [
          "Index 6, O(n log n)",
          "Index 11, O(n)",
          "Index 5, O(n log n)",
          "Index 5, O(n)",
        ],
        correctOptionIndex: 3,
        answer: "Index 5, O(n)",
        explanation:
          "The last non-leaf parent in a 0-indexed array of size `n` is `⌊n/2⌋ - 1 = ⌊12/2⌋ - 1 = 5` (children `11`, and no index 12). Bottom-up `siftDown` runs in tight `O(n)` time.",
        optionExplanations: [
          "Index `6` has left child `2(6)+1 = 13 ≥ 12`, so it is a leaf; also bottom-up build is `O(n)`.",
          "Index `11` is the last leaf, and calling `siftDown` on leaves does nothing useful.",
          "Starting index `5` is right, yet the series `∑ h / 2^h` converges to a constant, giving `O(n)` not `O(n log n)`.",
          "Exact starting index `⌊12/2⌋ - 1 = 5` and tight `O(n)` complexity.",
        ],
      },
    },
    {
      id: "su-hsort-2",
      title: "Extract-Max Phase: Swap Root with Last & Shrink Heap",
      summary:
        "- Once the max-heap is built, repeat for `end = n - 1` down to `1`:\n" +
        "  1. `swap(a[0], a[end])` — locks current maximum at `a[end]`.\n" +
        "  2. Reduce logical heap size to `end`, then call `siftDown(0, end)`.\n" +
        "- Trace `[9, 7, 5, 3, 1]`: swap `9↔1` → `[1,7,5,3 | 9]`; sift `1` down (`1↔7`, `1↔3`) → **`[7, 3, 5, 1 | 9]`**.",
      keyTrap:
        "Don't forget to shrink the heap boundary passed to `siftDown` — otherwise you accidentally pull already-sorted maxima from the suffix back into the heap!",
      mcq: {
        id: "su-hsort-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given 0-indexed max-heap `[40, 25, 30, 10, 15, 20]` (`n = 6`), what is the array immediately after **1 extract-max step** (swap root with last element, shrink heap to 5, and `siftDown(0)`)?",
        options: [
          "[30, 25, 20, 10, 15, 40]",
          "[25, 20, 30, 10, 15, 40]",
          "[30, 20, 25, 10, 15, 40]",
          "[20, 25, 30, 10, 15, 40]",
        ],
        correctOptionIndex: 0,
        answer: "[30, 25, 20, 10, 15, 40]",
        explanation:
          "Swap `40 ↔ 20` → `[20, 25, 30, 10, 15 | 40]` (heap size = 5). Root `20` compares children `25` (idx 1) and `30` (idx 2); larger child is `30`, so swap `20 ↔ 30` → `[30, 25, 20, 10, 15 | 40]`. Index 2 has no children within size 5.",
        optionExplanations: [
          "Exact heap state after swapping `40 ↔ 20` and sifting `20` down via its larger child `30`.",
          "Swapping `20` with `25` leaves `25 < 30`, violating the max-heap property at the root.",
          "Misplaces `25` and `20`; `25` is at index 1 and is never touched.",
          "Stops right after the root-tail swap without running `siftDown(0)`.",
        ],
      },
    },
    {
      id: "su-hsort-3",
      title: "Full Heap Sort Dry Run on 5 Elements",
      summary:
        "- Sort `[4, 1, 3, 2, 5]` (`n = 5`): **Build** from `i = 1` down to `0`:\n" +
        "  - `i=1` (`1`, kids `2,5`): swap `1↔5` → `[4,5,3,2,1]`. `i=0` (`4`, kids `5,3`): swap `4↔5` → **`[5,4,3,2,1]`**.\n" +
        "- **Extract** (`end = 4..1`): `[4,2,3,1 | 5]` → `[3,2,1 | 4,5]` → `[2,1 | 3,4,5]` → **`[1,2,3,4,5]`**.",
      keyTrap:
        "During `buildMaxHeap`, swapping a parent down can break the heap property in the child's subtree — always keep sifting down recursively/iteratively until the leaf or heap order is restored.",
      mcq: {
        id: "su-hsort-q3",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Apply Floyd's bottom-up `buildMaxHeap` (`i = ⌊n/2⌋ - 1` down to `0`) to `[3, 5, 1, 8, 2]` (`n = 5`). What is the resulting max-heap array?",
        options: [
          "[8, 3, 1, 5, 2]",
          "[8, 5, 1, 3, 2]",
          "[8, 5, 2, 3, 1]",
          "[5, 8, 1, 3, 2]",
        ],
        correctOptionIndex: 1,
        answer: "[8, 5, 1, 3, 2]",
        explanation:
          "`⌊5/2⌋ - 1 = 1`. At `i = 1` (`5`, children `8, 2`), swap `5 ↔ 8` → `[3, 8, 1, 5, 2]`. At `i = 0` (`3`, children `8, 1`), swap `3 ↔ 8` → `[8, 3, 1, 5, 2]`; continue sifting `3` at idx 1 (children `5, 2`) → swap `3 ↔ 5` → `[8, 5, 1, 3, 2]`.",
        optionExplanations: [
          "Forgets to continue sifting `3` down past `5` after the root swap.",
          "Exact bottom-up max-heap satisfying `a[0]≥a[1],a[2]` and `a[1]≥a[3],a[4]`.",
          "Matches top-down insertion order rather than bottom-up Floyd `buildMaxHeap`.",
          "Only completes `i = 1` and skips `i = 0`.",
        ],
      },
    },
    {
      id: "su-hsort-4",
      title: "Guaranteed Θ(n log n) Time (and O(n) All-Equal Edge Case)",
      summary:
        "- Build phase = `O(n)`. Extract phase runs `n - 1` times, each sifting down at most `⌊log₂ n⌋` levels → **`Θ(n log n)`** across best, average, and worst cases for distinct keys.\n" +
        "- **Subtle edge case**: if **ALL keys are identical** (`[5, 5, 5, 5]`), `a[child] > a[largest]` is always false → every `siftDown` finishes in `O(1)` → **`O(n)` total time**!\n" +
        "- Already-sorted **distinct** array `[1,2,3,4,5]` is STILL `Θ(n log n)`.",
      keyTrap:
        "Don't claim Heap Sort's best case is `O(n)` on already-sorted input — `O(n)` holds ONLY when all keys are equal (zero swaps/sifts).",
      mcq: {
        id: "su-hsort-q4",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the tight time complexity of standard max-heap Heap Sort on (i) an **already sorted array of `n` distinct elements** versus (ii) an array of **`n` identical elements**?",
        options: [
          "(i) O(n), (ii) O(n)",
          "(i) Θ(n log n), (ii) Θ(n log n)",
          "(i) Θ(n log n), (ii) O(n)",
          "(i) O(n²), (ii) O(n)",
        ],
        correctOptionIndex: 2,
        answer: "(i) Θ(n log n), (ii) O(n)",
        explanation:
          "On distinct ascending data, building a max-heap reverses the layout and each extract-max still sifts a small leaf down `O(log n)` levels → `Θ(n log n)`. When all elements are equal, `siftDown` never swaps and terminates in `O(1)` per call → `O(n)`.",
        optionExplanations: [
          "Already-sorted distinct input is NOT an `O(n)` best case for Heap Sort.",
          "Misses the duplicate-key collapse where strict `>` prevents any downward sift step.",
          "Exact distinction tested in GATE and top technical interviews.",
          "Heap Sort never degrades to `O(n²)` on any input.",
        ],
      },
    },
    {
      id: "su-hsort-5",
      title: "Strictly O(1) Auxiliary Space (Iterative Sift-Down)",
      summary:
        "- The binary heap lives **entirely inside the input array** using implicit index arithmetic (`parent = ⌊(i-1)/2⌋`, `left = 2i+1`, `right = 2i+2`) — zero pointers or extra arrays.\n" +
        "- Implementing `siftDown` with a **`while` loop** (instead of recursion) eliminates call-stack growth too → **strictly `O(1)` auxiliary space**!\n" +
        "- Among classic comparison sorts, Heap Sort uniquely combines **`O(n log n)` worst-case time + `O(1)` space**.",
      keyTrap:
        "If `siftDown` is written recursively, technical space complexity becomes `O(log n)` call stack — write it iteratively for true `O(1)` space.",
      mcq: {
        id: "su-hsort-q5",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which standard array sorting algorithm guarantees BOTH **`O(n log n)` worst-case time** AND **strictly `O(1)` auxiliary space** (assuming iterative helper loops)?",
        options: [
          "Merge Sort",
          "Quick Sort",
          "Counting Sort",
          "Heap Sort",
        ],
        correctOptionIndex: 3,
        answer: "Heap Sort",
        explanation:
          "Heap Sort runs completely in place using implicit parent/child indices and an iterative `siftDown` loop (`O(1)` extra space) with guaranteed `O(n log n)` worst-case time.",
        optionExplanations: [
          "Array Merge Sort needs an `O(n)` auxiliary merge buffer.",
          "Quick Sort has `O(n²)` worst-case time and `O(log n)`–`O(n)` stack space.",
          "Counting Sort uses `O(n + k)` auxiliary space and is not `O(n log n)` comparison-based.",
          "Only classic textbook sort achieving both bounds simultaneously.",
        ],
      },
    },
    {
      id: "su-hsort-6",
      title: "Why Heap Sort Is Unstable (Long-Distance Swaps)",
      summary:
        "- Extract-max swaps `a[0]` directly with `a[end]`, leaping across the entire heap and reordering equal keys.\n" +
        "- Counterexample **`[3a, 3b, 3c]`** (already a valid max-heap!):\n" +
        "  - Extract 1: swap `3a ↔ 3c` → `[3c, 3b | 3a]` (no sift swap).\n" +
        "  - Extract 2: swap `3c ↔ 3b` → **`[3b, 3c, 3a]`** (order scrambled!).",
      keyTrap:
        "Even when all keys are equal (`[3a, 3b, 3c]`) and zero `siftDown` swaps happen, the extract-max swap itself still breaks stability.",
      mcq: {
        id: "su-hsort-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard max-heap Heap Sort executes on the max-heap `[3a, 3b, 3c]` (distinct tags for equal key `3`). What is the final output order?",
        options: [
          "[3b, 3c, 3a]",
          "[3a, 3b, 3c]",
          "[3c, 3b, 3a]",
          "[3c, 3a, 3b]",
        ],
        correctOptionIndex: 0,
        answer: "[3b, 3c, 3a]",
        explanation:
          "Extract 1 swaps `a[0]` (`3a`) with `a[2]` (`3c`) → `[3c, 3b | 3a]`. `siftDown(0, 2)` does not swap since `3b == 3c`. Extract 2 swaps `a[0]` (`3c`) with `a[1]` (`3b`) → `[3b, 3c, 3a]`.",
        optionExplanations: [
          "Exact final permutation showing Heap Sort breaks relative order of equal keys.",
          "Heap Sort does not preserve original order even on identical keys.",
          "Stops after Extract 1 only; Extract 2 swaps `3c` and `3b`.",
          "Does not follow the two root-to-end swap steps.",
        ],
      },
    },
    {
      id: "su-hsort-7",
      title: "Why Heap Sort Is Non-Adaptive",
      summary:
        "- Unlike Insertion Sort or early-exit Bubble Sort, Heap Sort **ignores existing sorted order** completely.\n" +
        "- In fact, ascending `[1, 2, 3, 4, 5, 6, 7]` puts the smallest keys at the root, forcing `buildMaxHeap` to reorder everything into `[7, 5, 6, 4, 2, 1, 3]` and every extract-max to sift a small leaf down to the bottom.\n" +
        "- Result: **no `O(n)` speedup on nearly sorted or sorted distinct arrays** — still `Θ(n log n)`.",
      keyTrap:
        "Ascending input actually forces **more** sift-down work than descending input (which is already a valid max-heap, saving only the `O(n)` build phase — NOT the `Θ(n log n)` extract phase!).",
      mcq: {
        id: "su-hsort-q7",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "If an input array of `n` distinct elements is already sorted in ascending order, how does standard max-heap Heap Sort behave?",
        options: [
          "Detects order during buildMaxHeap and terminates in O(n) time",
          "Rebuilds the array into a max-heap and still executes Θ(n log n) extract-max sift-downs",
          "Degrades to O(n²) worst-case time",
          "Skips the extract phase and simply reverses the array in O(n)",
        ],
        correctOptionIndex: 1,
        answer:
          "Rebuilds the array into a max-heap and still executes Θ(n log n) extract-max sift-downs",
        explanation:
          "Heap Sort is non-adaptive: it builds a max-heap (putting the largest key at index 0) and performs `n - 1` extract-max operations, each taking `O(log n)` comparisons regardless of original sortedness.",
        optionExplanations: [
          "Only Insertion Sort, TimSort, and early-exit Bubble Sort terminate in `O(n)` on sorted input.",
          "Accurate explanation of why Heap Sort stays `Θ(n log n)` on sorted distinct input.",
          "Heap Sort guarantees `Θ(n log n)` worst case; never `O(n²)`.",
          "Standard Heap Sort contains no pre-sorted detection or reversal shortcut.",
        ],
      },
    },
    {
      id: "su-hsort-8",
      title: "Cache-Locality Disadvantage vs Quick Sort",
      summary:
        "- During `siftDown`, jumps go from index `i` to **`2i + 1` and `2i + 2`** — stride doubles each level (`0 → 1 → 3 → 7 → 15 → 31 → ...`), scattering accesses across distant memory pages.\n" +
        "- That yields poor **spatial cache locality** (frequent L1/L2/L3 cache misses) plus higher comparison constants (~`2n log₂ n` vs Quick Sort's ~`1.39n log₂ n`).\n" +
        "- Result: Heap Sort is typically **2–3× slower than Quick Sort** in practice despite having a better worst-case bound!",
      keyTrap:
        "Don't blame asymptotic complexity — both are `Θ(n log n)` average and in-place! Memory access pattern (sequential vs power-of-2 jumps) drives the real-world gap.",
      mcq: {
        id: "su-hsort-q8",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Why is Heap Sort generally 2–3× slower than Quick Sort on large in-memory arrays even though both are `Θ(n log n)` average and avoid an `O(n)` copy buffer?",
        options: [
          "Heap Sort allocates dynamic pointer nodes for every tree level",
          "Heap Sort performs O(n²) total comparisons on random data",
          "Parent-to-child jumps (`i → 2i+1`) cause poor cache locality and ~2n log₂ n comparisons vs Quick Sort's sequential scans",
          "Heap Sort cannot sort primitive integers without wrapper objects",
        ],
        correctOptionIndex: 2,
        answer:
          "Parent-to-child jumps (`i → 2i+1`) cause poor cache locality and ~2n log₂ n comparisons vs Quick Sort's sequential scans",
        explanation:
          "Quick Sort scans linearly (`i++`, `j--`), delighting CPU prefetchers and L1 cache lines. Heap Sort jumps across exponentially wider index gaps (`i → 2i+1`), missing cache lines constantly and performing roughly `2n log₂ n` comparisons (vs `~1.39n log₂ n`).",
        optionExplanations: [
          "Array Heap Sort is implicit — it allocates zero pointer nodes.",
          "Worst-case Heap Sort is `Θ(n log n)`, never `O(n²)`.",
          "Captures both the hardware cache penalty and the higher constant factor in comparisons.",
          "Heap Sort works directly on raw primitive arrays.",
        ],
      },
    },
    {
      id: "su-hsort-9",
      title: "Introsort Fallback: Quick → Heap at 2⌊log₂ n⌋ Depth",
      summary:
        "- **Introsort** (C++ `std::sort`) blends three algorithms to capture every strength:\n" +
        "  1. Starts with **Quick Sort** (fastest average case, cache-friendly).\n" +
        "  2. If recursion depth hits **`2 ⌊log₂ n⌋`**, switches that branch to **Heap Sort** (kills `O(n²)` attacks!).\n" +
        "  3. Finishes tiny subarrays (`≤ 16`) with **Insertion Sort**.",
      keyTrap:
        "Introsort uses Heap Sort as a **safety net**, NOT the default — normal random inputs rarely cross `2 ⌊log₂ n⌋` depth, so you get Quick Sort speed WITH `O(n log n)` worst-case guarantee.",
      mcq: {
        id: "su-hsort-q9",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In C++ `std::sort` (**Introsort**), why does the algorithm fall back from Quick Sort to **Heap Sort** once recursion depth reaches `2 ⌊log₂ n⌋`?",
        options: [
          "To make std::sort stable for equal keys",
          "To speed up already sorted subarrays of length ≤ 16",
          "To reduce auxiliary space from O(n) to O(1)",
          "To guarantee O(n log n) worst-case time while keeping Quick Sort's fast average cache locality and O(1) heap buffer",
        ],
        correctOptionIndex: 3,
        answer:
          "To guarantee O(n log n) worst-case time while keeping Quick Sort's fast average cache locality and O(1) heap buffer",
        explanation:
          "Exceeding `2 ⌊log₂ n⌋` signals skewed adversarial partitions. Switching to Heap Sort guarantees that remaining subarray finishes in `O(m log m)` with zero extra array allocation, preventing Quick Sort's `O(n²)` blow-up.",
        optionExplanations: [
          "Neither Quick Sort nor Heap Sort is stable (C++ offers `std::stable_sort` for stability).",
          "Tiny subarrays (`≤ 16`) switch to Insertion Sort, not Heap Sort.",
          "Quick Sort already uses no `O(n)` copy buffer; Heap Sort avoids `O(n)` stack and `O(n²)` time.",
          "Exact design rationale behind David Musser's Introsort algorithm.",
        ],
      },
    },
    {
      id: "su-hsort-10",
      title: "Top-k Largest Elements via Partial Heap Sort: O(n + k log n)",
      summary:
        "- To find only the **`k` largest** elements (sorted descending), you do NOT need to sort all `n` elements!\n" +
        "- Step 1: `buildMaxHeap` in **`O(n)`**. Step 2: run `extractMax` **only `k` times** in **`O(k log n)`**.\n" +
        "- Total = **`O(n + k log n)`** (linear `O(n)` whenever `k = O(n / log n)` or constant!). Example: top 10 from `n = 1,000,000` avoids 999,990 needless extractions.",
      keyTrap:
        "Don't confuse the two top-`k` heap patterns: **offline array max-heap** takes `O(n + k log n)` time / `O(1)` extra space; **streaming min-heap of size `k`** takes `O(n log k)` time / `O(k)` space.",
      mcq: {
        id: "su-hsort-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Given an unsorted in-memory array of `n` elements, you build a max-heap bottom-up and run `extractMax` exactly `k` times (`k ≪ n`) to retrieve the `k` largest elements. What is the exact time complexity?",
        options: [
          "O(n + k log n)",
          "O(k + n log k)",
          "O(n log n)",
          "O(k² log n)",
        ],
        correctOptionIndex: 0,
        answer: "O(n + k log n)",
        explanation:
          "Bottom-up `buildMaxHeap` costs `O(n)` once. Each of the `k` extractions performs a `siftDown` of height `O(log n)`, costing `O(k log n)`. Total = `O(n + k log n)`.",
        optionExplanations: [
          "Exact complexity of partial Heap Sort using a max-heap.",
          "Confuses max-heap partial extraction with maintaining a separate min-heap of size `k` (`O(n log k)`).",
          "Only applies when extracting all `n` elements (`k = n`), not `k ≪ n`.",
          "Each extraction is `O(log n)`, never `O(k log n)`.",
        ],
      },
    },
  ],

  "sort-counting": [
    {
      id: "su-cnt-1",
      title: "Non-Comparison Paradigm: Beating the Ω(n log n) Bound",
      summary:
        "- Any **comparison sort** models a decision tree with `n!` leaves → minimum height `⌈log₂(n!)⌉ =` **`Ω(n log n)`** worst-case comparisons.\n" +
        "- **Counting, Radix, and Bucket Sort** inspect **key values directly** (indexing, digit extraction, bucketing) rather than comparing pairs `a < b`.\n" +
        "- Result: they break the `Ω(n log n)` barrier and reach **linear `O(n)`** when key range `k` is bounded (`k = O(n)`).",
      keyTrap:
        "They do NOT disprove the `Ω(n log n)` lower bound — that theorem applies strictly to **comparison-based** sorting algorithms.",
      mcq: {
        id: "su-cnt-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "How does Counting Sort achieve `O(n)` runtime when `k = O(n)`, seemingly beating the `Ω(n log n)` sorting lower bound?",
        options: [
          "It uses key values directly as array indices instead of pairwise comparisons, bypassing the decision-tree lower bound",
          "It solves comparisons in parallel using an O(1) hardware comparator tree",
          "It relies on randomized hashing that skips duplicate elements",
          "It proves log₂(n!) = O(n) for integer arrays",
        ],
        correctOptionIndex: 0,
        answer:
          "It uses key values directly as array indices instead of pairwise comparisons, bypassing the decision-tree lower bound",
        explanation:
          "The `Ω(n log n)` lower bound applies strictly to comparison-based algorithms whose branching factor is 2 per comparison. Counting Sort leverages integer key structure via direct array addressing.",
        optionExplanations: [
          "Exact reason why non-comparison sorts bypass the decision-tree theorem.",
          "Counting Sort is purely sequential and requires no parallel hardware.",
          "It handles duplicates via frequency counts, not hashing skips.",
          "Stirling's approximation proves `log₂(n!) = Θ(n log n)` mathematically regardless of data type.",
        ],
      },
    },
    {
      id: "su-cnt-2",
      title: "Frequency Array & Prefix-Sum Count Step",
      summary:
        "- Step 1 (**frequency count**): `C[a[i]]++` tallies how many times each key `0..k-1` appears.\n" +
        "- Step 2 (**prefix sum**): `C[v] += C[v - 1]`. Now `C[v]` equals the count of elements **`≤ v`**, so the **last copy** of `v` belongs at 0-based index **`C[v] - 1`**.\n" +
        "- Trace `[2, 0, 2, 1, 0]` (`k = 3`): freq `C = [2, 1, 2]` → prefix sum **`P = [2, 3, 5]`** (`0`s end at idx 1, `1` at idx 2, `2`s end at idx 4).",
      keyTrap:
        "Don't forget `- 1` when converting 1-based prefix-sum count `P[v]` into a 0-based output array index `out[P[v] - 1]`!",
      mcq: {
        id: "su-cnt-q2",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For input `[3, 1, 2, 1, 3, 0]` (values in `0..3`), what are the frequency array `C` and the cumulative prefix-sum array `P`?",
        options: [
          "C = [1, 1, 2, 2], P = [1, 2, 4, 6]",
          "C = [1, 2, 1, 2], P = [1, 3, 4, 6]",
          "C = [1, 2, 1, 2], P = [0, 1, 3, 4]",
          "C = [0, 2, 1, 3], P = [0, 2, 3, 6]",
        ],
        correctOptionIndex: 1,
        answer: "C = [1, 2, 1, 2], P = [1, 3, 4, 6]",
        explanation:
          "Counts: `0→1`, `1→2`, `2→1`, `3→2`, so `C = [1, 2, 1, 2]`. Running totals: `1`, `1+2=3`, `3+1=4`, `4+2=6`, so `P = [1, 3, 4, 6]`.",
        optionExplanations: [
          "Swaps frequencies of `1` (occurs twice) and `2` (occurs once).",
          "Exact frequency counts and inclusive cumulative prefix sums.",
          "`[0, 1, 3, 4]` is the exclusive prefix sum (starting positions), not the standard inclusive prefix sum.",
          "Miscounts `0` (present once) and `3` (present twice).",
        ],
      },
    },
    {
      id: "su-cnt-3",
      title: "Backward Placement Loop Preserves Stability",
      summary:
        "- Standard placement iterates **BACKWARD (`i = n - 1` down to `0`)**: `out[--P[a[i]]] = a[i]`.\n" +
        "- Because the rightmost equal key takes the **largest slot** in its bucket first and decrements `P[key]`, earlier copies fill slots to its **left** → **stable**!\n" +
        "- Trace `[2a, 0, 2b]` (`P = [1, 1, 3]`): `i=2 (2b)→out[2]`, `i=1 (0)→out[0]`, `i=0 (2a)→out[1]` → **`[0, 2a, 2b]`** (✓ stable!).",
      keyTrap:
        "If you iterate forward (`i = 0` to `n - 1`) using inclusive prefix sums `P[--]`, the output is still sorted numerically, yet **equal keys appear reversed** — breaking Radix Sort!",
      mcq: {
        id: "su-cnt-q3",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In Counting Sort's placement loop, a programmer writes `for (int i = 0; i < n; i++) { out[P[a[i]] - 1] = a[i]; P[a[i]]--; }` (scanning **forward** instead of backward). What breaks?",
        options: [
          "Output keys are sorted in descending order instead of ascending",
          "Array bounds overflow because P[a[i]] becomes negative",
          "Sorted key values stay correct and runtime remains O(n + k), but stability is lost (equal keys reverse order)",
          "Runtime degrades from O(n + k) to O(n²)",
        ],
        correctOptionIndex: 2,
        answer:
          "Sorted key values stay correct and runtime remains O(n + k), but stability is lost (equal keys reverse order)",
        explanation:
          "Each key `v` still claims the exact same range of slots, so numeric order and `O(n + k)` time stay intact. However, the first occurrence grabs the rightmost slot first, reversing the relative order of equal keys.",
        optionExplanations: [
          "Keys still map to their ascending prefix-sum ranges, only ties within a range reverse.",
          "`P[v]` starts equal to the count of `v`s in the range, so decrementing once per occurrence never underflows.",
          "Exact bug: subtle stability failure that breaks downstream LSD Radix Sort.",
          "Loop still executes exactly `n` iterations in `O(n)` time.",
        ],
      },
    },
    {
      id: "su-cnt-4",
      title: "Exact Time O(n + k) & Auxiliary Space O(n + k)",
      summary:
        "- Let `n` = number of elements and `k = max - min + 1` = key range span.\n" +
        "- **Time**: count loop `O(n)` + prefix sum `O(k)` + placement loop `O(n)` → **`O(n + k)`** across best, average, and worst cases.\n" +
        "- **Space**: count array `O(k)` + output array `O(n)` → **`O(n + k)`** (not in-place!). When `k = O(n)`, both time and space simplify to **`O(n)`**.",
      keyTrap:
        "Don't quote `O(k)` space alone — stable Counting Sort allocates a separate `out[n]` array too, so total auxiliary space is **`O(n + k)`**.",
      mcq: {
        id: "su-cnt-q4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Standard stable Counting Sort sorts `n` integers restricted to `[0, k - 1]`. What are its **time** and **auxiliary space** complexities?",
        options: [
          "Time O(n + k), Auxiliary Space O(1)",
          "Time O(n · k), Auxiliary Space O(k)",
          "Time O(n log k), Auxiliary Space O(n)",
          "Time O(n + k), Auxiliary Space O(n + k)",
        ],
        correctOptionIndex: 3,
        answer: "Time O(n + k), Auxiliary Space O(n + k)",
        explanation:
          "Two `O(n)` passes over input plus one `O(k)` prefix-sum pass yield `O(n + k)` time. Keeping both `count[k]` and `out[n]` yields `O(n + k)` auxiliary space.",
        optionExplanations: [
          "Stable Counting Sort is NOT in-place; it needs `count[k]` and `out[n]`.",
          "Counting and prefix-summing are additive `O(n + k)`, not multiplicative `O(n·k)`.",
          "No `log k` comparison or heap is involved inside Counting Sort.",
          "Exact textbook time and auxiliary space complexity.",
        ],
      },
    },
    {
      id: "su-cnt-5",
      title: "Handling Negative Integers via Offset Shift (val - min)",
      summary:
        "- Negative keys cannot directly index an array! Shift every key into `[0, k - 1]` using **`min`**.\n" +
        "- Range width: **`k = max - min + 1`**. Index mapping: **`idx = val - min`** (and original value = `idx + min`).\n" +
        "- Trace `[-5, -2, -5, 0]`: `min = -5, max = 0, k = 6`. Indices: `-5→0, -2→3, 0→5`. `C = [2,0,0,1,0,1]` → outputs **`[-5, -5, -2, 0]`**.",
      keyTrap:
        "Don't forget the `+ 1` in `k = max - min + 1` (inclusive bounds!) and watch the double negative: when `min = -20`, `val - (-20) = val + 20`.",
      mcq: {
        id: "su-cnt-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "To run Counting Sort on integers spanning the inclusive range `[-20, 30]`, what count-array size `k` and index mapping should be used?",
        options: [
          "k = 51, index = val + 20",
          "k = 50, index = val + 20",
          "k = 51, index = val - 20",
          "k = 31, index = abs(val)",
        ],
        correctOptionIndex: 0,
        answer: "k = 51, index = val + 20",
        explanation:
          "Inclusive range size is `k = max - min + 1 = 30 - (-20) + 1 = 51`. Shifting by `-min` maps `val` to `val - (-20) = val + 20` (`-20 → 0`, `30 → 50`).",
        optionExplanations: [
          "Exact inclusive range size and offset shift for `[-20, 30]`.",
          "Off-by-one error: omits `+ 1`, so value `30` maps to index `50` out of bounds.",
          "Maps `-20` to `-40` (negative index crash!).",
          "`abs(val)` collides `-5` with `+5` and destroys numeric ordering.",
        ],
      },
    },
    {
      id: "su-cnt-6",
      title: "When Counting Sort Fails: Huge Sparse Range (k ≫ n)",
      summary:
        "- Complexity `O(n + k)` is terrible whenever `k` vastly exceeds `n` (e.g., `k = 10⁹` while `n = 500`).\n" +
        "- Example: sorting `[1, 10⁹, 42, 7, 999]` (`n = 5`) requires a `count` array of **`10⁹` ints (~4 GB RAM)** and a billion loop iterations — crashing memory and losing to Insertion Sort by 100,000,000×!\n" +
        "- Counting Sort also cannot directly sort arbitrary floating-point numbers or unbounded general objects without discretization.",
      keyTrap:
        "Don't memorize 'Counting Sort is `O(n)`' unconditionally — always verify **`k = O(n)`** (or at most `O(n log n)`) first!",
      mcq: {
        id: "su-cnt-q6",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For which dataset is standard Counting Sort the **WORST** choice?",
        options: [
          "1,000,000 exam percentage scores rounded to integers in [0, 100]",
          "500 unique 64-bit timestamps spanning [0, 10¹²]",
          "200,000 ASCII characters in [0, 127]",
          "50,000 age values in [0, 120]",
        ],
        correctOptionIndex: 1,
        answer: "500 unique 64-bit timestamps spanning [0, 10¹²]",
        explanation:
          "Here `n = 500` while `k ≈ 10¹²`, so allocating `count[k]` would demand terabytes of RAM and `O(10¹²)` time. Quick/Merge Sort handles 500 timestamps in microseconds with `O(n log n)`.",
        optionExplanations: [
          "Ideal for Counting Sort: `n = 10⁶`, `k = 101` (`k ≪ n`).",
          "Catastrophic sparse range (`k ≫ n`): wastes terabytes of RAM and crashes.",
          "Ideal: `n = 200,000`, `k = 128`.",
          "Ideal: `n = 50,000`, `k = 121`.",
        ],
      },
    },
    {
      id: "su-cnt-7",
      title: "Radix Sort: LSD vs MSD Digit Passes",
      summary:
        "- **Radix Sort** avoids Counting Sort's giant `k` by sorting **one digit at a time** in base `b` (e.g., `b = 10` or `b = 256`).\n" +
        "- **LSD (Least Significant Digit)**: right-to-left (units → tens → hundreds), iterative with Counting Sort — best for **fixed-width integers**.\n" +
        "- **MSD (Most Significant Digit)**: left-to-right recursive buckets — great for **variable-length strings** (can stop early once bucket size is 1).\n" +
        "- Trace LSD on `[170, 45, 75, 90]`: units → `[170,90,45,75]`, tens → `[45,170,75,90]`, hundreds → **`[45,75,90,170]`**.",
      keyTrap:
        "Don't miss leading zeros: `45` is treated as `045` during the hundreds pass so it correctly moves before `170`.",
      mcq: {
        id: "su-cnt-q7",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "LSD Radix Sort (base 10, stable Counting Sort per digit) runs on `[329, 457, 657, 839, 436]`. What is the exact array after **Pass 2 (tens digit)** completes?",
        options: [
          "[436, 457, 657, 329, 839]",
          "[329, 839, 436, 457, 657]",
          "[329, 436, 839, 457, 657]",
          "[329, 436, 457, 657, 839]",
        ],
        correctOptionIndex: 2,
        answer: "[329, 436, 839, 457, 657]",
        explanation:
          "Pass 1 (units `9,7,7,9,6`): `[436, 457, 657, 329, 839]`. Pass 2 (tens `3,5,5,2,3`): `2 → [329]`, `3 → [436, 839]` (keeps Pass 1 order `436` before `839`), `5 → [457, 657]` → `[329, 436, 839, 457, 657]`.",
        optionExplanations: [
          "This is the array after Pass 1 (units digit) only.",
          "Reverses the tied tens-digit pair `436` and `839`, violating stability from Pass 1.",
          "Exact stable output after Pass 2 (tens digit).",
          "This is the final output after Pass 3 (hundreds digit), not Pass 2.",
        ],
      },
    },
    {
      id: "su-cnt-8",
      title: "Why LSD Radix Sort Requires a Stable Inner Sort",
      summary:
        "- LSD Radix relies on **induction**: after pass `p`, numbers are sorted by their last `p` digits.\n" +
        "- On pass `p + 1`, numbers tying on digit `p + 1` MUST preserve their relative order from pass `p` — **only a stable inner sort guarantees this!**\n" +
        "- Counterexample `[21, 29]`: Pass 1 → `[21, 29]`. Pass 2 ties on tens digit `2`; unstable inner sort may emit **`[29, 21]`** (✗ WRONG!).",
      keyTrap:
        "Swapping Counting Sort for faster in-place Quick Sort inside LSD Radix Sort doesn't just lose stability — it outputs **completely wrong unsorted numbers**.",
      mcq: {
        id: "su-cnt-q8",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A developer replaces Counting Sort inside LSD Radix Sort with standard in-place Quick Sort to sort `[12, 15, 21]`. What goes wrong?",
        options: [
          "It fails because Quick Sort cannot extract base-10 digits",
          "It sorts correctly, just slightly slower due to recursion",
          "It overflows memory during Pass 2",
          "After Pass 1 yields `[21, 12, 15]`, Pass 2 ties `12` and `15` on tens digit `1` — unstable Quick Sort may swap them to `[15, 12, 21]`, producing wrong order",
        ],
        correctOptionIndex: 3,
        answer:
          "After Pass 1 yields `[21, 12, 15]`, Pass 2 ties `12` and `15` on tens digit `1` — unstable Quick Sort may swap them to `[15, 12, 21]`, producing wrong order",
        explanation:
          "Pass 1 correctly puts `12` before `15` by units digit (`2 < 5`). Pass 2 only inspects tens digit (`1 == 1`); without stability, the earlier units-digit order between `12` and `15` can be silently inverted.",
        optionExplanations: [
          "Quick Sort can compare any extracted digit key via a comparator.",
          "Correctness itself fails whenever two keys share a higher digit.",
          "In-place Quick Sort uses less extra RAM than Counting Sort, not more.",
          "Exact counterexample showing why stability is mandatory for LSD Radix correctness.",
        ],
      },
    },
    {
      id: "su-cnt-9",
      title: "Radix Sort Time O(d(n + b)) & Optimal Base Choice",
      summary:
        "- With maximum key `M` and radix (base) `b`, number of digit passes is **`d = ⌊log_b(M)⌋ + 1`**.\n" +
        "- Each Counting Sort pass costs `O(n + b)` → total time **`O(d(n + b))`** and space `O(n + b)`.\n" +
        "- **Base tuning**: for `M ≤ n^c` (constant `c`), picking **`b = n`** gives `d = c = O(1)` passes → **`O(n)` total!** Example: 32-bit ints in base `256` take just `d = 4` passes of `O(n + 256)`.",
      keyTrap:
        "Larger base `b` cuts passes `d` but inflates each pass's `O(b)` count table — balancing at `b ≈ n` minimizes `d(n + b)`!",
      mcq: {
        id: "su-cnt-q9",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You sort `n` integers in range `[0, n³ - 1]` using LSD Radix Sort with base `b = n`. How many digit passes `d` run, and what is the total time complexity?",
        options: [
          "d = 3 passes, time O(n)",
          "d = n passes, time O(n²)",
          "d = 3 passes, time O(n log n)",
          "d = log₂ n passes, time O(n log n)",
        ],
        correctOptionIndex: 0,
        answer: "d = 3 passes, time O(n)",
        explanation:
          "Every integer in `[0, n³ - 1]` has at most `3` digits in base `n` (analogous to `0..999` having 3 digits in base 10). Each pass runs Counting Sort in `O(n + n) = O(n)` → `3 · O(n) = O(n)`.",
        optionExplanations: [
          "Classic CLRS theorem: sorting `n` values up to `n^c` with base `n` takes `c` passes = `O(n)`.",
          "Base `b = n` gives `log_n(n³) = 3` passes, not `n` passes.",
          "Counting Sort per digit is linear `O(n + b)`, not `O(n log n)`.",
          "Base `2` would require `3 log₂ n` passes; base `n` cuts it to `3`.",
        ],
      },
    },
    {
      id: "su-cnt-10",
      title: "Bucket Sort: O(n) Uniform Average vs O(n²) Clustered Worst",
      summary:
        "- **Bucket Sort** scatters `n` values (e.g., uniformly distributed in `[0, 1)`) into `n` buckets via `idx = ⌊n · val⌋`, sorts each bucket with **Insertion Sort**, and concatenates.\n" +
        "- Uniform input → expected `~1` item per bucket → **`O(n + k)` = `O(n)` average**!\n" +
        "- **Worst case (clustered)**: all `n` items fall into **1 bucket** (e.g., `[0.10, 0.11, 0.12, ...]`) → Insertion Sort runs on all `n` → **`O(n²)`**! (Switching inner sort to Merge Sort caps worst case at `O(n log n)`.)",
      keyTrap:
        "Bucket Sort is fast **only under roughly uniform distribution** across buckets — heavily skewed data collapses it to the inner sort's worst case!",
      mcq: {
        id: "su-cnt-q10",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Bucket Sort creates `n` equal-width buckets over `[0, 1)` (`idx = ⌊n · val⌋`) and uses **Insertion Sort** inside each bucket. If all `n` input values fall inside `[0, 1/n)` (bucket 0) in descending order, what is the runtime?",
        options: [
          "O(n)",
          "O(n²)",
          "O(n log n)",
          "O(log n)",
        ],
        correctOptionIndex: 1,
        answer: "O(n²)",
        explanation:
          "Every value maps to the exact same bucket `⌊n · val⌋` (width `1/n`). Running Insertion Sort on all `n` reverse-sorted elements inside that single bucket takes `Θ(n²)` time.",
        optionExplanations: [
          "`O(n)` average requires elements to spread uniformly across buckets.",
          "Exact worst case when all elements collide into one bucket sorted by Insertion Sort.",
          "`O(n log n)` worst case requires replacing Insertion Sort with Merge Sort or Heap Sort inside each bucket.",
          "Sorting `n` elements always takes at least `Ω(n)` work.",
        ],
      },
    },
  ],

  "sebi-algo-rotated-search": [
    {
      id: "su-rot-1",
      title: "Core Invariant: At Least One Half Is Always Sorted",
      summary:
        "- Rotating a strictly sorted array once creates **exactly 1 drop point (pivot)**.\n" +
        "- Splitting at `mid` puts that single drop point in **at most one half** — so EITHER left `[lo..mid]` is sorted (`a[lo] ≤ a[mid]`) OR right `[mid..hi]` is sorted (`a[mid] ≤ a[hi]`).\n" +
        "- Trace `[4, 5, 6, 7, 0, 1, 2]`: `mid = 3` (`7`). Since `a[0]=4 ≤ a[3]=7`, **left half `[4, 5, 6, 7]` is guaranteed sorted**.",
      keyTrap:
        "You can ONLY safely test whether `target` lies in range (`a[lo] ≤ target < a[mid]`) inside the **sorted half** — never the unsorted half containing the pivot!",
      mcq: {
        id: "su-rot-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Searching for `target = 8` in distinct rotated sorted array `[15, 18, 22, 2, 5, 8, 12]` (`lo = 0, hi = 6, mid = 3`, `a[3] = 2`), which half is sorted and how are bounds updated?",
        options: [
          "Left half [15..2] is sorted; set hi = mid - 1 = 2",
          "Neither half is sorted; switch to linear scan",
          "Right half [2..12] is sorted; since 2 < 8 ≤ 12, set lo = mid + 1 = 4",
          "Right half [2..12] is sorted; set hi = mid - 1 = 2",
        ],
        correctOptionIndex: 2,
        answer:
          "Right half [2..12] is sorted; since 2 < 8 ≤ 12, set lo = mid + 1 = 4",
        explanation:
          "`a[lo] = 15 > a[mid] = 2`, so the drop point sits in the left half — making the right half `[2, 5, 8, 12]` strictly sorted. Since `2 < 8 ≤ 12`, `target = 8` must lie in `[4..6]`, so `lo = 4`.",
        optionExplanations: [
          "`[15, 18, 22, 2]` contains the drop `22 → 2`, so the left half is NOT sorted.",
          "With distinct keys, one half is ALWAYS guaranteed sorted.",
          "Exact invariant check and binary-search half elimination.",
          "Target `8` sits inside `[2, 12]`, so discarding the right half would lose the answer.",
        ],
      },
    },
    {
      id: "su-rot-2",
      title: "Search Distinct Rotated Array: Full Step-by-Step Trace",
      summary:
        "- Algorithm (`O(log n)` time, `O(1)` space): while `lo ≤ hi`, check `a[mid] == target`. If `a[lo] ≤ a[mid]` (left sorted): check `a[lo] ≤ target < a[mid]`. Else (right sorted): check `a[mid] < target ≤ a[hi]`.\n" +
        "- Trace `a = [4, 5, 6, 7, 0, 1, 2], target = 0`:\n" +
        "  - `lo=0, hi=6, mid=3 (7)`: left sorted, `0 ∉ [4,7)` → `lo=4`.\n" +
        "  - `lo=4, hi=6, mid=5 (1)`: left `[0,1]` sorted, `0 ∈ [0,1)` → `hi=4`.\n" +
        "  - `lo=4, hi=4, mid=4 (0)`: **match → return `4`**.",
      codeSnippet: {
        language: "c",
        code: `while (lo <= hi) {
  int mid = lo + (hi - lo) / 2;
  if (a[mid] == target) return mid;
  if (a[lo] <= a[mid]) {
    if (a[lo] <= target && target < a[mid]) hi = mid - 1;
    else lo = mid + 1;
  } else {
    if (a[mid] < target && target <= a[hi]) lo = mid + 1;
    else hi = mid - 1;
  }
}`,
        output: "O(log n) search for distinct rotated sorted array",
      },
      keyTrap:
        "Use `<=` in `a[lo] <= a[mid]` (NOT `<`): when `lo == mid` (2-element subarray `[3, 1]` searching `1`), `a[lo] == a[mid]` MUST take the left-sorted branch so `lo` advances to `mid + 1`!",
      mcq: {
        id: "su-rot-q2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Trace the code above on `a = [6, 7, 8, 1, 2, 3, 4, 5]` (`n = 8`) searching for `target = 3`. What is the sequence of `(lo, hi, mid)` probed and the returned index?",
        options: [
          "(0,7,3) → (0,2,1) → not found",
          "(0,7,3) → (4,7,5) → (4,4,4) → returns 4",
          "(0,7,3) → (4,7,6) → (4,5,4) → returns 5",
          "(0,7,3) → (4,7,5) → returns 5",
        ],
        correctOptionIndex: 3,
        answer: "(0,7,3) → (4,7,5) → returns 5",
        explanation:
          "Probe 1: `lo=0, hi=7, mid=3` (`a[3]=1`). `a[0]=6 > a[3]=1` → right `[1..5]` sorted. `1 < 3 ≤ 5` → `lo = 4`. Probe 2: `lo=4, hi=7, mid=5` (`a[5]=3 == target`) → returns `5`.",
        optionExplanations: [
          "Erroneously assumes left half is sorted when `6 > 1`.",
          "At `mid = 5`, `a[5]` already equals `3`, so the loop returns immediately on probe 2.",
          "`4 + (7 - 4) / 2 = 4 + 1 = 5` (integer floor division), not `6`.",
          "Exact two-probe trace finding `target = 3` at index 5.",
        ],
      },
    },
    {
      id: "su-rot-3",
      title: "Finding the Minimum / Pivot Element Index",
      summary:
        "- To locate the **minimum element index** in a distinct rotated sorted array, compare **`a[mid]` against `a[hi]`** (loop `while lo < hi`):\n" +
        "  - If `a[mid] > a[hi]`: pivot lies strictly to the right → `lo = mid + 1`.\n" +
        "  - Else (`a[mid] ≤ a[hi]`): min is at `mid` or left → `hi = mid`.\n" +
        "- Trace `[3, 4, 5, 1, 2]`: `(0,4,2): 5>2 → lo=3`; `(3,4,3): 1≤2 → hi=3`. Ends at **`lo = 3` (`a[3] = 1`)**.",
      keyTrap:
        "Don't compare `a[mid]` with `a[lo]` — on an **unrotated** array `[1, 2, 3, 4, 5]`, `a[lo]=1 < a[mid]=3` falsely discards the left half containing min `1`!",
      mcq: {
        id: "su-rot-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "When finding the minimum element in a distinct rotated sorted array using `while (lo < hi)`, why should we compare `a[mid]` with **`a[hi]`** rather than `a[lo]`?",
        options: [
          "On an unrotated array like `[1, 2, 3, 4, 5]`, `a[mid] > a[lo]` falsely implies the left half can be discarded, whereas `a[mid] <= a[hi]` safely sets `hi = mid` and keeps `1`",
          "Because `a[lo]` might be out of bounds when `lo == 0`",
          "Comparing with `a[hi]` handles arbitrary duplicate elements in O(log n)",
          "Comparing with `a[lo]` runs in O(n) while `a[hi]` runs in O(log n)",
        ],
        correctOptionIndex: 0,
        answer:
          "On an unrotated array like `[1, 2, 3, 4, 5]`, `a[mid] > a[lo]` falsely implies the left half can be discarded, whereas `a[mid] <= a[hi]` safely sets `hi = mid` and keeps `1`",
        explanation:
          "For `[1, 2, 3, 4, 5]`, `a[mid] = 3 > a[lo] = 1` looks identical to `[3, 4, 5, 1, 2]` where `a[mid] = 5 > a[lo] = 3`, even though the minimum is on opposite sides. Comparing against `a[hi]` cleanly distinguishes them (`3 ≤ 5` → left; `5 > 2` → right).",
        optionExplanations: [
          "Exact counterexample explaining why standard templates always anchor against `a[hi]`.",
          "`lo = 0` is always a valid index.",
          "Duplicates where `a[lo] == a[mid] == a[hi]` still require `hi--` and degrade to `O(n)`.",
          "Both comparisons take `O(1)`; the issue is correctness on unrotated input.",
        ],
      },
    },
    {
      id: "su-rot-4",
      title: "Duplicates Edge Case: O(n) Worst-Case Degradation",
      summary:
        "- When duplicates are allowed, **`a[lo] == a[mid] == a[hi]`** hides which half contains the pivot!\n" +
        "- Compare `[2, 2, 2, 0, 2]` (min on right) vs `[2, 0, 2, 2, 2]` (min on left): at `lo=0, mid=2, hi=4`, all three read `2`!\n" +
        "- Fix: if `a[lo] == a[mid] && a[mid] == a[hi]`, shrink both ends (**`lo++; hi--;`**). Worst-case time degrades from `O(log n)` to **`O(n)`**!",
      keyTrap:
        "Don't just skip `a[lo] == a[mid]` blindly to `lo = mid + 1` — you could skip over target `0` in `[2, 0, 2, 2, 2]`!",
      mcq: {
        id: "su-rot-q4",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "What is the **worst-case** time complexity of searching for a target in a rotated sorted array that **permits duplicate values** (e.g., `[1, 1, 1, 1, 0, 1, 1]`)?",
        options: [
          "O(log n)",
          "O(n)",
          "O(log² n)",
          "O(n log n)",
        ],
        correctOptionIndex: 1,
        answer: "O(n)",
        explanation:
          "When `a[lo] == a[mid] == a[hi]`, neither half can be eliminated safely. Shrinking `lo++` and `hi--` removes only 2 elements per step, yielding worst-case `O(n)` time (e.g., all `1`s with a single hidden `0`).",
        optionExplanations: [
          "`O(log n)` holds only when elements are distinct (or average case with few duplicates).",
          "Exact worst-case degradation forced by ambiguous `a[lo] == a[mid] == a[hi]` triples.",
          "Shrinking by 1–2 elements per step is linear, not polylogarithmic.",
          "No sorting occurs during search.",
        ],
      },
    },
    {
      id: "su-rot-5",
      title: "Counting Rotations = Index of Minimum Element",
      summary:
        "- Rotating a sorted distinct array **right (clockwise) by `r` steps** shifts the original index-`0` minimum element to **index `r`**.\n" +
        "- Therefore: **`rightRotations = minIndex`** (and **`leftRotations = (n - minIndex) % n`**).\n" +
        "- Trace `[1, 2, 3, 4, 5]` rotated right by `3` → `[3, 4, 5, 1, 2]`: min `1` sits at index **`3`**, confirming `3` right rotations (or `2` left rotations).",
      keyTrap:
        "Double-check direction wording in exams: **clockwise/right** rotation count equals `minIndex`, while **counter-clockwise/left** equals `(n - minIndex) % n`.",
      mcq: {
        id: "su-rot-q5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A sorted array of `n = 7` distinct elements `[2, 4, 6, 8, 10, 12, 14]` is rotated into `[10, 12, 14, 2, 4, 6, 8]`. Using binary search, what is the index of the minimum element and how many **right (clockwise)** vs **left (anti-clockwise)** rotations produced it?",
        options: [
          "minIndex = 4; 4 right, 3 left",
          "minIndex = 3; 4 right, 3 left",
          "minIndex = 3; 3 right, 4 left",
          "minIndex = 2; 2 right, 5 left",
        ],
        correctOptionIndex: 2,
        answer: "minIndex = 3; 3 right, 4 left",
        explanation:
          "The minimum value `2` sits at 0-based index `3` (`[10, 12, 14, 2, ...]`), meaning `3` right rotations (`10, 12, 14` wrapped to the front), equivalent to `(7 - 3) % 7 = 4` left rotations.",
        optionExplanations: [
          "`a[4]` is `4`, not minimum `2`.",
          "Swaps right and left rotation counts.",
          "Exact `minIndex = 3`, right count `3`, and left count `(7 - 3) % 7 = 4`.",
          "`a[2]` is `14` (the maximum, not the minimum).",
        ],
      },
    },
    {
      id: "su-rot-6",
      title: "Infinite / Unbounded Sorted Array: Exponential Doubling",
      summary:
        "- When `hi` is unknown (unbounded sorted stream/array), **exponential search** brackets the target first:\n" +
        "  - Start `lo = 0, hi = 1`; while `a[hi] < target`, set **`lo = hi; hi *= 2`**.\n" +
        "- Once `a[hi] ≥ target`, run standard binary search inside **`[lo, hi]`**.\n" +
        "- If target sits at index **`p`**: doubling takes `⌈log₂ p⌉` steps, window size is `≤ p`, binary search takes `O(log p)` → **`O(log p)` total**!",
      keyTrap:
        "Don't multiply `hi` linearly (`hi += 100`) — that degrades to `O(p)`. Only **exponential doubling** guarantees `O(log p)`.",
      mcq: {
        id: "su-rot-q6",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "You search for `target` located at unknown index `p` inside an effectively infinite ascending sorted array (`get(i)` in `O(1)`). Exponential doubling (`hi *= 2`) brackets `target` and binary search finishes. What is the time complexity?",
        options: [
          "O(p)",
          "O(√p)",
          "O(p log p)",
          "O(log p)",
        ],
        correctOptionIndex: 3,
        answer: "O(log p)",
        explanation:
          "Doubling `hi = 1, 2, 4, 8, ...` stops at the first power of 2 `≥ p` (at most `⌈log₂ p⌉ + 1` checks). Then binary search scans `[hi/2, hi]` of length `≤ p`, taking `O(log p)` more checks. Total = `O(log p)`.",
        optionExplanations: [
          "Linear stepping would be `O(p)`, not exponential doubling.",
          "Square-root stepping (jump search) takes `O(√p)`.",
          "No sorting or repeated scans occur.",
          "Exact optimal bound for unbounded sorted search.",
        ],
      },
    },
    {
      id: "su-rot-7",
      title: "2D Sorted Matrix: O(m + n) Staircase vs O(log(mn))",
      summary:
        "- **Row- & col-sorted** (rows may overlap): start **staircase search** at **top-right `(0, n - 1)`** (or bottom-left `(m - 1, 0)`):\n" +
        "  - If `mat[r][c] > target`: `c--` (drop column). If `< target`: `r++` (drop row) → **`O(m + n)` time, `O(1)` space**.\n" +
        "- **Strictly flattened** (`row[i+1][0] > row[i][n-1]`): treat as 1D array of `m·n` cells (`r = mid/n, c = mid%n`) → **`O(log(mn))`**!\n" +
        "- Trace `15` in `[[1,4,7],[2,5,8],[10,15,20]]` from `(0,2)=7`: `7<15 → r=1(8)`, `8<15 → r=2(20)`, `20>15 → c=1(15)` ✓.",
      keyTrap:
        "Never start staircase search at top-left `(0, 0)` or bottom-right `(m-1, n-1)` — from `(0,0)`, BOTH right and down increase, so you cannot eliminate either direction!",
      mcq: {
        id: "su-rot-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In an `m × n` matrix where every row is sorted ascending and every column is sorted ascending (but `row[i+1][0]` is NOT guaranteed greater than `row[i][n-1]`), what is the optimal starting corner and time complexity of staircase search?",
        options: [
          "Top-right `(0, n - 1)` (or bottom-left `(m - 1, 0)`), O(m + n)",
          "Top-left `(0, 0)`, O(log(mn))",
          "Top-right `(0, n - 1)`, O(log(mn))",
          "Center `(m/2, n/2)`, O(m · n)",
        ],
        correctOptionIndex: 0,
        answer: "Top-right `(0, n - 1)` (or bottom-left `(m - 1, 0)`), O(m + n)",
        explanation:
          "At top-right, moving left strictly decreases and moving down strictly increases, so every comparison permanently eliminates either 1 column or 1 row — at most `m + n` steps total (`O(m + n)`).",
        optionExplanations: [
          "Exact optimal corner and tight bound for row+col sorted matrices.",
          "Both right and down increase from `(0,0)`, and virtual 1D binary search fails without strict row-to-row ordering.",
          "Staircase moves 1 row or 1 column per step, taking `O(m + n)` not `O(log(mn))`.",
          "Starting at the center gives no directional elimination guarantee.",
        ],
      },
    },
    {
      id: "su-rot-8",
      title: "Peak Element & Bitonic Array Binary Search",
      summary:
        "- A **peak** `a[i]` beats its neighbors (`a[i] > a[i-1]` and `a[i] > a[i+1]`). Even unsorted arrays allow `O(log n)` peak finding!\n" +
        "- Check slope at `mid` (`while lo < hi`): if **`a[mid] < a[mid + 1]`**, ascending slope guarantees a peak to the right → **`lo = mid + 1`**; else **`hi = mid`**.\n" +
        "- Trace `[1, 3, 8, 12, 4, 2]`: `(0,5,2): 8<12 → lo=3`; `(3,5,4): 4>2 → hi=4`; `(3,4,3): 12>4 → hi=3` → peak **`12` at index `3`**.",
      keyTrap:
        "In the `else` branch (`a[mid] > a[mid + 1]`), set **`hi = mid`**, NOT `hi = mid - 1` — `a[mid]` itself may be the peak!",
      mcq: {
        id: "su-rot-q8",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Finding the peak in bitonic array `[1, 4, 9, 15, 11, 6, 3]` with `while (lo < hi)`, we are at `lo = 0, hi = 6, mid = 3` (`a[3] = 15, a[4] = 11`). What happens if we mistakenly set `hi = mid - 1` instead of `hi = mid`?",
        options: [
          "It still finds `15` on the next iteration",
          "It discards the actual peak `15` at index 3, converging onto index 2 (`9`) — a wrong answer",
          "It triggers an array index out-of-bounds crash at `a[mid + 1]`",
          "It degrades runtime from O(log n) to O(n)",
        ],
        correctOptionIndex: 1,
        answer:
          "It discards the actual peak `15` at index 3, converging onto index 2 (`9`) — a wrong answer",
        explanation:
          "Since `15 > 11`, we are on the descending side or AT the peak. Setting `hi = mid - 1 = 2` permanently eliminates index 3 (`15`), leaving `[1, 4, 9]` where binary search climbs to `9` (wrong!).",
        optionExplanations: [
          "Once `hi` drops to `2`, index `3` is never inspected again.",
          "Exact off-by-one bug caused by dropping `mid` when `a[mid]` is still a peak candidate.",
          "`while (lo < hi)` with floor `mid` guarantees `mid < hi`, so `mid + 1` is always in bounds.",
          "Runtime stays `O(log n)`; correctness is what breaks.",
        ],
      },
    },
    {
      id: "su-rot-9",
      title: "Binary Search on Answer Space (Monotonic Predicate)",
      summary:
        "- Works whenever you want the min/max `x` satisfying a **monotonic predicate** `feasible(x)` (`F, F, ..., T, T, ...` or `T, ..., F`).\n" +
        "- **Ship Capacity** (ship packages in order within `D` days): search `lo = max(weights)` to `hi = sum(weights)`. Test `mid` greedily in `O(n)` → total **`O(n log(sum - max))`**.\n" +
        "- Trace `w = [3, 2, 2, 4, 1, 4], D = 3`: range `[4, 16]`. `cap = 5` needs 4 days (✗); `cap = 6` ships `[3,2] | [2,4] | [1,4]` = **3 days (✓)** → min capacity **`6`**.",
      keyTrap:
        "Setting `lo = 1` instead of `lo = max(weights)` breaks the greedy predicate if a single package exceeds `mid` (no ship could ever carry it!).",
      mcq: {
        id: "su-rot-q9",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Using Binary Search on Answer for Ship Capacity on ordered packages `[1, 2, 3, 4, 5]` within `D = 3` days, what are the initial search range `[lo, hi]` and the minimum feasible ship capacity?",
        options: [
          "Range [1, 15], minimum capacity 5",
          "Range [5, 10], minimum capacity 7",
          "Range [5, 15], minimum capacity 6",
          "Range [5, 15], minimum capacity 5",
        ],
        correctOptionIndex: 2,
        answer: "Range [5, 15], minimum capacity 6",
        explanation:
          "Minimum possible capacity is the heaviest single item `max(w) = 5`; maximum useful capacity is shipping everything in 1 day `sum(w) = 15`. Capacity `5` needs 4 days (`[1,2]|[3]|[4]|[5]` ✗); capacity `6` needs 3 days (`[1,2,3]|[4]|[5]` ✓). Answer = `6`.",
        optionExplanations: [
          "`lo` must start at `max(w) = 5`, and capacity `5` takes 4 days (exceeds `D = 3`).",
          "`hi` must be `sum(w) = 15`, and capacity `6` already suffices in 3 days.",
          "Exact initial search bounds and verified minimum feasible capacity.",
          "Capacity `5` packs `[1,2]`, `[3]`, `[4]`, `[5]` = 4 days, violating `D = 3`.",
        ],
      },
    },
    {
      id: "su-rot-10",
      title: "Convergence Bugs: lo < hi vs lo <= hi & Mid Rounding",
      summary:
        "- **Template A (`while lo <= hi`)**: exact target match; always update `lo = mid + 1` or `hi = mid - 1` (strictly shrinks).\n" +
        "- **Template B (`while lo < hi`)**: lower-bound/min search — pair **floor `mid = lo + (hi - lo)/2`** with `lo = mid + 1, hi = mid`.\n" +
        "- **Infinite-loop bug**: pairing **floor `mid`** with **`lo = mid, hi = mid - 1`** stalls forever on a 2-element range `[lo, lo+1]` (fix: bias `mid` UP via `lo + (hi - lo + 1)/2`!).",
      codeSnippet: {
        language: "c",
        code: `while (lo < hi) {
  int mid = lo + (hi - lo) / 2; // floor mid
  if (ok(mid)) lo = mid;         // BUG when hi == lo + 1
  else hi = mid - 1;
}`,
        output: "Stalls forever on 2-element range when ok(lo) is true",
      },
      keyTrap:
        "Rule of thumb: whenever you write `lo = mid`, you MUST round `mid` **UP** (`+ 1` before `/ 2`); whenever you write `hi = mid`, round `mid` **DOWN**.",
      mcq: {
        id: "su-rot-q10",
        type: "Debugging",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "In the snippet above searching for the **maximum** `x` where `ok(x)` is true, when does it hang in an infinite loop and what is the 1-line fix?",
        options: [
          "Hangs when `hi == lo`; fix by changing loop condition to `while (lo <= hi)`",
          "Hangs when `ok(mid)` is false for every value; fix by setting `hi = mid`",
          "Hangs when `lo == 0`; fix by starting `lo = 1`",
          "Hangs when `hi == lo + 1` and `ok(lo)` is true (`mid == lo`, so `lo = mid` never shrinks); fix with upper-biased `mid = lo + (hi - lo + 1) / 2`",
        ],
        correctOptionIndex: 3,
        answer:
          "Hangs when `hi == lo + 1` and `ok(lo)` is true (`mid == lo`, so `lo = mid` never shrinks); fix with upper-biased `mid = lo + (hi - lo + 1) / 2`",
        explanation:
          "On `[4, 5]`, floor division gives `mid = 4 == lo`. If `ok(4)` is true, `lo = 4` leaves `[4, 5]` unchanged forever. Rounding up (`mid = 5`) forces either `lo = 5` or `hi = 4`, guaranteeing termination in 1 step.",
        optionExplanations: [
          "Changing to `lo <= hi` makes it hang even on single-element `[lo, lo]`!",
          "False `ok(mid)` sets `hi = mid - 1`, which strictly shrinks the interval.",
          "The bug happens for ANY adjacent pair `[k, k+1]`, not just `lo = 0`.",
          "Exact root cause and canonical upper-mid fix.",
        ],
      },
    },
  ],

  "algo-master-theorem": [
    {
      id: "su-mstt-1",
      title: "Standard Form: T(n) = aT(n/b) + f(n) (a ≥ 1, b > 1)",
      summary:
        "- Standard CLRS Master Theorem applies ONLY to divide-and-conquer recurrences of the form **`T(n) = aT(n/b) + f(n)`**.\n" +
        "- Requirements: constant **`a ≥ 1`** (subproblem count), constant **`b > 1`** (shrink factor), and asymptotically positive **`f(n)`** (divide + combine cost).\n" +
        "- Fails immediately on: `T(n) = 0.5T(n/2) + n` (`a < 1`), `T(n) = T(n) + 1` (`b = 1`), `T(n) = 2^n T(n/2) + n` (non-constant `a`), `T(n) = T(n - 1) + n` (subtractive).",
      keyTrap:
        "Always check **`a ≥ 1` and `b > 1` constants** BEFORE applying any of the three cases — exam questions routinely plant invalid `a` or `b` values!",
      mcq: {
        id: "su-mstt-q1",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following recurrences **CAN** be solved directly by the standard Master Theorem?",
        options: [
          "T(n) = 0.5 T(n/2) + n",
          "T(n) = 3 T(n/2) + n²",
          "T(n) = 2ⁿ T(n/2) + n",
          "T(n) = T(n/1) + log n",
        ],
        correctOptionIndex: 1,
        answer: "T(n) = 3 T(n/2) + n²",
        explanation:
          "`a = 3 ≥ 1` and `b = 2 > 1` are valid constants, and `f(n) = n²` is asymptotically positive — directly matching `T(n) = aT(n/b) + f(n)` (Case 3 gives `Θ(n²)`).",
        optionExplanations: [
          "Invalid: `a = 0.5 < 1` (you cannot spawn fewer than 1 subproblem in standard Master Theorem).",
          "Satisfies every prerequisite (`a = 3 ≥ 1, b = 2 > 1`, positive polynomial `f(n)`).",
          "Invalid: `a = 2ⁿ` depends on `n` instead of being a constant.",
          "Invalid: `b = 1` does not shrink subproblem size (`b` must be strictly `> 1`).",
        ],
      },
    },
    {
      id: "su-mstt-2",
      title: "Critical Watershed Function: n^(log_b a)",
      summary:
        "- Master Theorem pits **leaf work `n^(log_b a)`** against **root combine work `f(n)`** — whichever dominates sets `T(n)`!\n" +
        "- Classic watershed values:\n" +
        "  - Binary search `T(n/2)+1`: `n^(log₂ 1) = n⁰ = 1`.\n" +
        "  - Merge sort `2T(n/2)+n`: `n^(log₂ 2) = n`.\n" +
        "  - Karatsuba `3T(n/2)+n`: `n^(log₂ 3) ≈ n^1.585`; Strassen `7T(n/2)+n²`: `n^(log₂ 7) ≈ n^2.807`.",
      keyTrap:
        "Don't flip the base and argument: it is **`log_b(a)`** (base `b` = shrink factor, argument `a` = branch factor), NOT `log_a(b)`!",
      mcq: {
        id: "su-mstt-q2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `T(n) = 9T(n/3) + n`, what is the critical watershed function `n^(log_b a)` and the resulting tight bound?",
        options: [
          "n^(log₉ 3) = n^(1/2); T(n) = Θ(n)",
          "n³; T(n) = Θ(n³)",
          "n²; T(n) = Θ(n²)",
          "n²; T(n) = Θ(n² log n)",
        ],
        correctOptionIndex: 2,
        answer: "n²; T(n) = Θ(n²)",
        explanation:
          "Here `a = 9, b = 3`, so `log_b(a) = log₃(9) = 2` → watershed is `n²`. Since `f(n) = n = O(n^(2 - 1))` is polynomially smaller than `n²`, Case 1 gives `T(n) = Θ(n²)`.",
        optionExplanations: [
          "Reverses base and argument (`log_a b` instead of `log_b a`).",
          "Computes `9/3 = 3` instead of `log₃ 9 = 2`.",
          "Exact watershed `n^(log₃ 9) = n²` and Case 1 tight bound `Θ(n²)`.",
          "`log n` appears only in Case 2 when `f(n) = Θ(n²)`, not when `f(n) = n`.",
        ],
      },
    },
    {
      id: "su-mstt-3",
      title: "Case 1 (Leaf-Heavy): f(n) = O(n^(log_b a − ε))",
      summary:
        "- If `f(n)` grows **polynomially slower** than `n^(log_b a)` (i.e., `f(n) = O(n^(log_b a − ε))` for some constant **`ε > 0`**), the recursion tree leaves dominate.\n" +
        "- Conclusion: **`T(n) = Θ(n^(log_b a))`**.\n" +
        "- Example: `T(n) = 4T(n/2) + n`. Watershed `n^(log₂ 4) = n²`. `f(n) = n = O(n^(2 − 1))` (`ε = 1 > 0`) → **`Θ(n²)`**.",
      keyTrap:
        "Merely being asymptotically smaller (`o(n^(log_b a))`) is NOT enough — `f(n)` must trail by a **polynomial factor `n^ε`** (`ε > 0`), otherwise Case 1 fails (e.g., `n / log n` gap!).",
      mcq: {
        id: "su-mstt-q3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Solve `T(n) = 8T(n/2) + n²` using the Master Theorem.",
        options: [
          "Θ(n²)",
          "Θ(n² log n)",
          "Θ(n³ log n)",
          "Θ(n³)",
        ],
        correctOptionIndex: 3,
        answer: "Θ(n³)",
        explanation:
          "`a = 8, b = 2 → log₂ 8 = 3`, so `n^(log_b a) = n³`. Compare `f(n) = n² = O(n^(3 - 1))` with `ε = 1 > 0`. Case 1 applies directly: `T(n) = Θ(n³)`.",
        optionExplanations: [
          "`f(n) = n²` is smaller than leaf work `n³`, so leaves dominate instead of root.",
          "Case 2 requires `f(n) = Θ(n³)`, not `n²`.",
          "Adds an extra `log n` factor even though `n²` and `n³` are not tied.",
          "Exact Case 1 solution (`ε = 1 > 0`).",
        ],
      },
    },
    {
      id: "su-mstt-4",
      title: "Case 2 (Balanced + Extended log^k n Rule)",
      summary:
        "- Standard Case 2: `f(n) = Θ(n^(log_b a))` → **`T(n) = Θ(n^(log_b a) · log n)`** (e.g., Merge Sort `2T(n/2) + n → Θ(n log n)`).\n" +
        "- **Extended Case 2** (`k ≥ 0`): if **`f(n) = Θ(n^(log_b a) · log^k n)`**, multiply by **one extra `log n`** → **`Θ(n^(log_b a) · log^(k+1) n)`**!\n" +
        "- Example: `T(n) = 2T(n/2) + n log n` (`k = 1`) → **`Θ(n log² n)`**; `T(n/2) + 1` (`k = 0`) → **`Θ(log n)`**.",
      keyTrap:
        "Extended Case 2 requires **`k ≥ 0`** — it does NOT cover `k = -1` (like `2T(n/2) + n/log n`), which requires summing the recursion tree directly!",
      mcq: {
        id: "su-mstt-q4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Solve `T(n) = 4T(n/2) + n² log n` using the extended Master Theorem.",
        options: [
          "Θ(n² log² n)",
          "Θ(n² log n)",
          "Θ(n²)",
          "Θ(n² √log n)",
        ],
        correctOptionIndex: 0,
        answer: "Θ(n² log² n)",
        explanation:
          "`a = 4, b = 2 → n^(log₂ 4) = n²`. Here `f(n) = n² log¹ n = Θ(n^(log_b a) · log^k n)` with `k = 1 ≥ 0`. Extended Case 2 raises the log power by 1: `Θ(n² log² n)`.",
        optionExplanations: [
          "Exact extended Case 2 solution (`k = 1 → k + 1 = 2`).",
          "Forgets to multiply by the extra `log n` factor for balanced levels.",
          "Incorrectly applies Case 1 as if `log n` were smaller than constant.",
          "Not produced by the extended Master Theorem.",
        ],
      },
    },
    {
      id: "su-mstt-5",
      title: "Case 3 (Root-Heavy) & Regularity Condition",
      summary:
        "- Case 3 holds when **(1)** `f(n) = Ω(n^(log_b a + ε))` for some `ε > 0` **AND (2) Regularity**: **`a · f(n/b) ≤ c · f(n)`** for some constant **`c < 1`** and sufficiently large `n`.\n" +
        "- Conclusion: **`T(n) = Θ(f(n))`** (root dominates!).\n" +
        "- Example: `T(n) = 3T(n/4) + n log n`. `log₄ 3 ≈ 0.793`; `f(n) = Ω(n^(0.793+0.2))`. Regularity: `3(n/4)log(n/4) ≤ (3/4) n log n` (`c = 3/4 < 1` ✓) → **`Θ(n log n)`**.",
      keyTrap:
        "Don't skip the **regularity check** `a · f(n/b) ≤ c · f(n)` — weird oscillating functions like `f(n) = n²(2 + cos n)` can satisfy the `Ω` bound yet violate regularity!",
      mcq: {
        id: "su-mstt-q5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "For `T(n) = 2T(n/2) + n²`, verify Case 3's regularity constant `c` (`a·f(n/b) ≤ c·f(n)`) and find the tight bound `T(n)`.",
        options: [
          "Regularity fails; Master Theorem does not apply",
          "c = 1/4; T(n) = Θ(n² log n)",
          "c = 1; T(n) = Θ(n²)",
          "c = 1/2 (< 1 holds); T(n) = Θ(n²)",
        ],
        correctOptionIndex: 3,
        answer: "c = 1/2 (< 1 holds); T(n) = Θ(n²)",
        explanation:
          "Watershed `n^(log₂ 2) = n`. `f(n) = n² = Ω(n^(1 + 1))` (`ε = 1 > 0`). Regularity: `a·f(n/b) = 2·(n/2)² = 2·(n²/4) = (1/2)n² ≤ c·n²`, satisfied with `c = 1/2 < 1`. Case 3 gives `Θ(n²)`.",
        optionExplanations: [
          "Polynomial `f(n) = n²` cleanly satisfies regularity with `c = 1/2 < 1`.",
          "Forgets factor `a = 2` (`2 · 1/4 = 1/2`), and Case 3 never adds a `log n` factor.",
          "`c = 1` does NOT satisfy the strict requirement `c < 1` — the actual ratio is `1/2`.",
          "Exact regularity calculation and Case 3 bound.",
        ],
      },
    },
    {
      id: "su-mstt-6",
      title: "Polynomial Gap Failure: 2T(n/2) + n/log n → Θ(n log log n)",
      summary:
        "- Classic Master Theorem **gap** between Case 1 and Case 2: **`T(n) = 2T(n/2) + n / log n`**.\n" +
        "- Watershed is `n^(log₂ 2) = n`. Ratio `f(n) / n = 1 / log n` goes to `0`, yet **slower than any polynomial `n^(−ε)`** (`ε > 0`) → Case 1 fails! Also `k = -1 < 0` → Case 2 fails!\n" +
        "- **Recursion tree rescue**: level `i` costs `n / (log n − i)` → harmonic sum `n ∑_{j=1}^{log n} (1/j) =` **`Θ(n log log n)`**!",
      keyTrap:
        "Don't guess `Θ(n)` or `Θ(n log n)` — `T(n) = 2T(n/2) + n/log n` sits strictly between them at **`Θ(n log log n)`** (a top GATE favorite!).",
      mcq: {
        id: "su-mstt-q6",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Does the Master Theorem apply to `T(n) = 2T(n/2) + n / log n`, and what is its true tight asymptotic bound?",
        options: [
          "Yes (Case 1); Θ(n)",
          "Yes (Extended Case 2, k = -1); Θ(n)",
          "No (polynomial gap between Cases 1 and 2); Θ(n log log n)",
          "No (Case 3 regularity fails); Θ(n log n)",
        ],
        correctOptionIndex: 2,
        answer: "No (polynomial gap between Cases 1 and 2); Θ(n log log n)",
        explanation:
          "No constant `ε > 0` satisfies `n/log n = O(n^(1−ε))`, and extended Case 2 requires `k ≥ 0` (here `k = -1`). Summing the recursion tree gives the harmonic series `n · H(log₂ n) = Θ(n log log n)`.",
        optionExplanations: [
          "`1/log n` is NOT polynomially smaller than `1`, so Case 1 does not apply.",
          "Extended Case 2 strictly requires `k ≥ 0`; plugging `k = -1` fails when `1/j` sums to `ln(log n)`.",
          "Exact diagnosis of the Master Theorem gap and harmonic-series solution.",
          "Here `f(n)` is smaller than `n`, not larger (Case 3 is irrelevant).",
        ],
      },
    },
    {
      id: "su-mstt-7",
      title: "Unequal Splits & Akra-Bazzi: T(n/3) + T(2n/3) + n",
      summary:
        "- Standard Master Theorem requires **equal-sized** subproblems (`aT(n/b)`), so **`T(n) = T(n/3) + T(2n/3) + n`** cannot use it directly.\n" +
        "- **Recursion tree**: full levels sum to `n/3 + 2n/3 = n`. Shortest leaf depth = `log₃ n`; longest leaf depth = **`log_{3/2} n`** → **`Θ(n log n)`**!\n" +
        "- **Akra-Bazzi check**: solve `(1/3)^p + (2/3)^p = 1` → **`p = 1`** → `Θ(n¹ (1 + ∫₁ⁿ u/u² du)) = Θ(n log n)`.",
      keyTrap:
        "Don't panic on unequal constant fractions summing to 1 (`1/3 + 2/3 = 1`): longest depth is still `Θ(log n)`, keeping the tight bound `Θ(n log n)`!",
      mcq: {
        id: "su-mstt-q7",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Solve `T(n) = T(n/3) + T(2n/3) + n` via recursion tree bounds (or Akra-Bazzi).",
        options: [
          "Θ(n)",
          "Θ(n²)",
          "Θ(n log² n)",
          "Θ(n log n)",
        ],
        correctOptionIndex: 3,
        answer: "Θ(n log n)",
        explanation:
          "Every full level performs `(1/3 + 2/3)n = n` work. All levels up to depth `log₃ n` are full (`Ω(n log n)`), and no branch goes deeper than `log_{3/2} n` (`O(n log n)`). Squeeze gives `Θ(n log n)`.",
        optionExplanations: [
          "Every level from root down to `log₃ n` contributes full work `n`, exceeding `O(n)`.",
          "Both splits shrink `n` geometrically, so depth is logarithmic, not linear.",
          "Work per level is `n` (not `n log n`), and height is `Θ(log n)`.",
          "Exact tight bound proved by both recursion tree and Akra-Bazzi (`p = 1`).",
        ],
      },
    },
    {
      id: "su-mstt-8",
      title: "Subtraction Recurrences: NOT Master Theorem!",
      summary:
        "- Decrease-and-conquer recurrences subtract a constant (`n - 1`, `n - 2`) instead of dividing by `b` — **Master Theorem does NOT apply!**\n" +
        "- Solve by **unrolling (iteration)** or substitution:\n" +
        "  - `T(n) = T(n - 1) + 1 → Θ(n)` (linear scan).\n" +
        "  - `T(n) = T(n - 1) + n → n(n+1)/2 = Θ(n²)` (Selection/Insertion/worst Quick).\n" +
        "  - `T(n) = 2T(n - 1) + 1 → 2ⁿ - 1 =` **`Θ(2ⁿ)`** (Towers of Hanoi!).",
      keyTrap:
        "Seeing `2T(n - 1) + 1` and trying `log_b a` is fatal — subtracting 1 gives `n` levels, so branching by `2` multiplies to **`2ⁿ`** exponential time!",
      mcq: {
        id: "su-mstt-q8",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Solve `T(n) = 2T(n - 1) + 1` with base case `T(1) = 1` (Towers of Hanoi recurrence).",
        options: [
          "Θ(2ⁿ) — exact closed form 2ⁿ - 1 (solved by unrolling, not Master Theorem)",
          "Θ(n) — solved by Master Theorem Case 1",
          "Θ(n²)",
          "Θ(n log n)",
        ],
        correctOptionIndex: 0,
        answer:
          "Θ(2ⁿ) — exact closed form 2ⁿ - 1 (solved by unrolling, not Master Theorem)",
        explanation:
          "Unrolling: `T(n) = 2(2T(n-2) + 1) + 1 = ... = 2^(n-1)·T(1) + (2^(n-1) - 1) = 2ⁿ - 1 = Θ(2ⁿ)`. (Check: `n=1 → 1`, `n=2 → 3`, `n=3 → 7`.)",
        optionExplanations: [
          "Exact closed form and method for subtraction recurrences.",
          "Master Theorem requires division `n/b`, never subtraction `n - 1`.",
          "`Θ(n²)` matches `T(n - 1) + n` (coefficient 1, linear cost), not `2T(n - 1) + 1`.",
          "`Θ(n log n)` requires divide-and-conquer `2T(n/2) + n`.",
        ],
      },
    },
    {
      id: "su-mstt-9",
      title: "Change-of-Variable Trick: T(n) = 2T(√n) + log n",
      summary:
        "- Whenever a recurrence shrinks via **`√n`**, substitute **`n = 2^m`** (so `m = log₂ n`, `√n = 2^(m/2)`) and define **`S(m) = T(2^m)`**!\n" +
        "- Trace **`T(n) = 2T(√n) + log₂ n`**: becomes **`S(m) = 2S(m/2) + m`** → Master Case 2: `S(m) = Θ(m log m)` → substitute back `m = log n` → **`Θ(log n · log log n)`**!\n" +
        "- Contrast `T(n) = T(√n) + 1` → `S(m) = S(m/2) + 1 = Θ(log m)` → **`Θ(log log n)`**.",
      keyTrap:
        "Always check `f(n)` AFTER substituting `n = 2^m`: a constant `+ 1` stays `+ 1`, while `+ log n` becomes `+ m` — changing which Master case fires!",
      mcq: {
        id: "su-mstt-q9",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Apply the change-of-variable substitution (`n = 2^m`, `S(m) = T(2^m)`) to solve `T(n) = 2T(√n) + 1`.",
        options: [
          "Θ(log n · log log n)",
          "Θ(log n)",
          "Θ(√n)",
          "Θ(log log n)",
        ],
        correctOptionIndex: 1,
        answer: "Θ(log n)",
        explanation:
          "Substituting `n = 2^m` transforms `T(n) = 2T(√n) + 1` into `S(m) = 2S(m/2) + 1`. Here `m^(log₂ 2) = m` while `f(m) = 1 = O(m^(1-1))`. Case 1 gives `S(m) = Θ(m)` → back-substituting `m = log₂ n` yields `Θ(log n)`!",
        optionExplanations: [
          "That solves `2T(√n) + log n` (`S(m) = 2S(m/2) + m`), not `+ 1`.",
          "Exact Case 1 transform: `S(m) = 2S(m/2) + 1 = Θ(m) = Θ(log n)`.",
          "Taking `√n` repeatedly shrinks `log n` by half each step, never `Θ(√n)`.",
          "That solves `T(√n) + 1` (`a = 1`, `S(m) = S(m/2) + 1 = Θ(log m)`), not `a = 2`.",
        ],
      },
    },
    {
      id: "su-mstt-10",
      title: "Asymptotic Pairing Rule: O/Ω/Θ vs Best/Avg/Worst",
      summary:
        "- **Case** (`best / average / worst`) chooses WHICH input family you analyze; **notation** (`O / Ω / Θ`) states whether the bound is **upper (≤), lower (≥), or tight (=)**.\n" +
        "- They are **completely orthogonal**! Every case can carry an `O`, `Ω`, OR `Θ` bound.\n" +
        "- Valid examples: Insertion Sort worst-case is **`Θ(n²)`** AND best-case is **`Θ(n)`**; Merge Sort worst-case is technically **`O(n²)`** too (true loose upper bound, since `n log n ≤ n²`!).",
      keyTrap:
        "Never equate `O` = worst, `Ω` = best, `Θ` = average — that classic myth costs easy marks in SEBI, RBI, and GATE MCQs!",
      mcq: {
        id: "su-mstt-q10",
        type: "Assertion-Reasoning",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Which of the following statements about asymptotic notation and algorithm cases is **FALSE**?",
        options: [
          "Merge Sort's worst-case time complexity is validly described as O(n²), though Θ(n log n) is tighter",
          "Quick Sort's best-case time complexity is Θ(n log n)",
          "Big-O always denotes worst-case time, Big-Ω always denotes best-case time, and Big-Θ always denotes average-case time",
          "Standard Insertion Sort's best-case time complexity is Ω(n)",
        ],
        correctOptionIndex: 2,
        answer:
          "Big-O always denotes worst-case time, Big-Ω always denotes best-case time, and Big-Θ always denotes average-case time",
        explanation:
          "Input case (best/avg/worst) and asymptotic bound (`O` = upper, `Ω` = lower, `Θ` = tight) are independent axes. Any case can be bounded from above (`O`), below (`Ω`), or tightly (`Θ`).",
        optionExplanations: [
          "True: `O` means asymptotic upper bound (`≤`), and `n log n = O(n²)` holds for all `n ≥ 1`.",
          "True: balanced median splits yield both upper and lower bounds `n log n`, i.e., `Θ(n log n)`.",
          "FALSE: classic exam misconception conflating bound tightness with input-case choice.",
          "True: even on sorted input, Insertion Sort must inspect all `n - 1` adjacent pairs (`Θ(n)`, hence also `Ω(n)`).",
        ],
      },
    },
  ],
};
