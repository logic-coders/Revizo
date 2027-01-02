import { CoreCSConcept } from "@/types/core-cs";

/**
 * Canonical SEBI Grade A IT (Phase I & Phase II) unified enrichment concepts:
 * - Complete 8 Sorting Algorithms Guide
 * - Binary Search Variations & Rotated Sorted Array
 * - Classic Greedy Algorithms (Activity, Frac Knapsack, Job Seq, Huffman, Interval)
 * - Classic DP Algorithms (Fib, 0/1 Knapsack, LCS, LIS, MCM, Coin Change, Rod Cutting)
 * - Classic Backtracking (N-Queens, Sudoku, Subsets, Permutations, Combinations)
 * - DBMS Indexing Types (Primary/Secondary, Dense/Sparse, Multilevel, B-Tree vs B+ Tree)
 * - SQL String, Date & Numeric Scalar Functions
 *
 * Wired DIRECTLY into their single canonical Core CS topics — zero duplication.
 */
export const SEBI_ALGO_DB_ENRICHMENT: Record<string, CoreCSConcept[]> = {
  "algo-t-search-sort-strings": [
    {
      id: "sebi-algo-sorting-complete",
      title: "Sorting Algorithms Master Guide: All 8 Algorithms, Properties, Dry Runs & MCQ Traps",
      difficulty: "Intermediate",
      estimatedReadMins: 20,
      subtopic: "Sorting (Phase I & Phase II)",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% + Phase II 30% Algorithms" },
        { exam: "GATE", priority: "High", note: "Stability, comparisons, swaps & lower bound" },
        { exam: "RBI", priority: "High", note: "Sorting complexities & best-case choices" },
        { exam: "TRE", priority: "High", note: "Classic MCQ favorite" },
      ],
      syllabusTags: ["Sorting", "Bubble", "Selection", "Insertion", "Merge", "Quick", "Heap", "Counting", "Radix"],
      definition:
        "Sorting puts items into order (usually smallest to biggest). This summary page puts **all 8 core sorting algorithms** side-by-side — Bubble, Selection, Insertion, Merge, Quick, Heap, Counting, and Radix — along with the **5 exam properties**: In-Place, Stable, Adaptive, Internal/External, and Online/Offline.",
      whyItExists:
        "Sorted data makes searching super fast (`O(log n)` instead of `O(n)`), helps spot duplicates instantly, and speeds up databases. Having all 8 algorithms on one comparison sheet makes exam revision effortless — click the individual pages above for deep step-by-step traces.",
      workedExample: {
        title: "Pass-by-Pass Snapshot Identification on `[5, 2, 4, 1, 3]`",
        scenario: "After Pass 1 (left-to-right), identify which algorithm produced each snapshot.",
        expectedOutcome:
          "`[2, 4, 1, 3, 5]` → **Bubble Sort** (largest `5` bubbled to the end). `[1, 2, 4, 5, 3]` → **Selection Sort** (smallest `1` swapped to index 0). `[2, 5, 4, 1, 3]` → **Insertion Sort** (first 2 elements sorted relative to each other).",
      },
      visual: {
        title: "Pass-1 Comparison Across Bubble, Selection & Insertion on `[5, 2, 4, 1, 3]`",
        caption: "Exams frequently show an intermediate pass array and ask which sorting algorithm produced it.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Input Array",
              cells: [
                { label: "5", highlight: "warn" },
                { label: "2" },
                { label: "4" },
                { label: "1", highlight: "success" },
                { label: "3" },
              ],
            },
            {
              stepTitle: "Bubble Sort — after pass 1",
              statusNote: "Max (5) fixed at right",
              cells: [
                { label: "2" },
                { label: "4" },
                { label: "1" },
                { label: "3" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Selection Sort — after pass 1",
              statusNote: "Min (1) swapped to index 0 (max 1 swap/pass!)",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2" },
                { label: "4" },
                { label: "5" },
                { label: "3" },
              ],
            },
            {
              stepTitle: "Insertion Sort — after pass 1",
              statusNote: "Prefix [0..1] sorted; rest untouched",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "Stable", desc: "Preserves relative order of equal keys (`Bubble`, `Insertion`, `Merge`, `Counting`, `Radix`). Unstable: `Selection`, `Quick`, `Heap`." },
          { label: "Adaptive", desc: "Runs faster on nearly sorted input (`Bubble` with swapped flag, `Insertion`, `TimSort`). Non-adaptive: `Selection`, `Merge`, `Heap`." },
          { label: "In-Place (`O(1)` / `O(log n)` stack)", desc: "`Bubble`, `Selection`, `Insertion`, `Heap`, `Quick` (`O(log n)` avg stack). Out-of-place: `Merge` (`O(n)`), `Counting`/`Radix` (`O(n+k)`)." },
        ],
        walkthroughSteps: [
          "Bubble Sort: adjacent swaps push the largest element to the end each pass; early-exit flag gives `O(n)` best case.",
          "Selection Sort: finds min in `[i..n-1]` and swaps ONCE per pass (`≤ n-1` total swaps — lowest writes!).",
          "Insertion Sort: inserts `arr[i]` leftward into sorted prefix `[0..i-1]`; fastest for small or nearly sorted arrays.",
          "Merge Sort: splits in half + linear merge → guaranteed `Θ(n log n)` always, ideal for **linked lists** & **external disk sort**.",
          "Quick Sort: Lomuto/Hoare partition around pivot → `O(n log n)` avg, `O(n^2)` worst (already sorted with first/last pivot!); fastest in RAM due to cache locality.",
          "Heap Sort: `O(n)` build-heap + `n` extract-max → guaranteed `O(n log n)` worst AND `O(1)` extra space, but **unstable**.",
          "Counting / Radix Sort: non-comparison integer sorts beating `Ω(n log n)` (`O(n+k)` / `O(d(n+b))`), **stable**!",
        ],
      },
      howItWorks:
        "1. **Comparison Lower Bound**: Any comparison-based sort builds a binary decision tree with `n!` leaves (permutations), so height `h >= log2(n!) = Ω(n log n)` comparisons in the worst case.\n2. **Swaps & Comparisons**:\n   - Bubble: worst `n(n-1)/2` comparisons & swaps; best `n-1` comparisons, `0` swaps (with flag).\n   - Selection: **always** `n(n-1)/2` comparisons; at most **`n - 1` swaps** (useful when writes to flash/EEPROM are expensive!).\n   - Insertion: worst `n(n-1)/2` comparisons & shifts (reverse sorted); best `n-1` comparisons, `0` shifts (already sorted); swaps equal **number of inversions**.\n   - Merge: recurrence `T(n) = 2T(n/2) + Θ(n) → Θ(n log n)` in ALL cases; `O(n)` temp array (`O(1)` extra data nodes for linked lists).\n   - Quick: balanced `T(n) = 2T(n/2) + Θ(n) → O(n log n)`; worst `T(n) = T(n-1) + Θ(n) → O(n^2)` (use **randomized pivot** or **median-of-3**). Note: tail-call elimination bounds recursion stack to `O(log n)`.\n   - Heap: `O(n)` `buildHeap` + `n` calls to `siftDown O(log n)` = `Θ(n log n)` worst/avg/best (with distinct keys), `O(1)` aux space.\n   - Counting: frequency array size `k = max - min + 1` → `O(n + k)` time & space; iterate **right-to-left** when placing into output to preserve **stability**.\n   - Radix (LSD): runs stable Counting Sort digit-by-digit from least-significant digit to most (`d` digits, base `b`) → `O(d · (n + b))` time, `O(n + b)` space.",
      keyDetails: [
        "**Best Algorithm Per Scenario**: Small / nearly sorted → **Insertion Sort**; Guaranteed `O(n log n)` + stability / linked list / external sort → **Merge Sort**; Guaranteed `O(n log n)` + `O(1)` space → **Heap Sort**; Fastest average in RAM → **Quick Sort**; Minimum swaps/writes → **Selection Sort**; Integers in small range `k = O(n)` → **Counting Sort**; Fixed-length digit keys → **Radix Sort**.",
        "**All Identical Elements**: Insertion (`O(n)`), Bubble with flag (`O(n)`), Merge (`O(n log n)`), **Quick Sort with naive Lomuto (`O(n^2)`!)** — Hoare or **3-way Dutch National Flag partition** fixes equal-key Quick Sort to `O(n)`!",
        "**Internal vs External**: Internal fits in RAM; External (e.g., **k-way Merge Sort**) sorts datasets larger than RAM using disk runs + min-heap.",
        "**Online Sort**: Insertion Sort can sort items one-by-one as they arrive (online); Selection, Merge, Quick require the full input first (offline).",
        "**Inversions & Insertion Sort**: Insertion Sort's running time is literally `Θ(n + I)`, where `I` is the number of inverted pairs (`i < j` with `a[i] > a[j]`).",
      ],
      comparisonTable: {
        title: "All 8 Sorting Algorithms — Master Exam Matrix",
        headers: ["Algorithm", "Best", "Average", "Worst", "Aux Space", "Stable", "In-Place", "Adaptive"],
        rows: [
          ["Bubble (with flag)", "`O(n)`", "`O(n^2)`", "`O(n^2)`", "`O(1)`", "Yes", "Yes", "Yes"],
          ["Selection", "`O(n^2)`", "`O(n^2)`", "`O(n^2)`", "`O(1)`", "No*", "Yes", "No"],
          ["Insertion", "`O(n)`", "`O(n^2)`", "`O(n^2)`", "`O(1)`", "Yes", "Yes", "Yes"],
          ["Merge", "`O(n log n)`", "`O(n log n)`", "`O(n log n)`", "`O(n)`", "Yes", "No", "No"],
          ["Quick", "`O(n log n)`", "`O(n log n)`", "`O(n^2)`", "`O(log n)` stack", "No", "Yes", "No"],
          ["Heap", "`O(n log n)`", "`O(n log n)`", "`O(n log n)`", "`O(1)`", "No", "Yes", "No"],
          ["Counting", "`O(n + k)`", "`O(n + k)`", "`O(n + k)`", "`O(n + k)`", "Yes", "No", "No"],
          ["Radix (LSD)", "`O(d(n+b))`", "`O(d(n+b))`", "`O(d(n+b))`", "`O(n + b)`", "Yes", "No", "No"],
        ],
      },
      examples: [
        {
          title: "Insertion Sort & Counting Sort (Stable Right-to-Left Placement)",
          description: "Shows why Insertion is `O(n)` on sorted input and why Counting iterates backward.",
          language: "java",
          code: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { // strict '>' keeps it STABLE!
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}
static int[] countingSort(int[] a, int maxVal) {
    int[] cnt = new int[maxVal + 1], out = new int[a.length];
    for (int v : a) cnt[v]++;
    for (int i = 1; i <= maxVal; i++) cnt[i] += cnt[i - 1];
    for (int i = a.length - 1; i >= 0; i--) out[--cnt[a[i]]] = a[i]; // reverse -> STABLE!
    return out;
}`,
          output: `insertionSort: O(n) sorted, O(n^2) reversed | countingSort: O(n + maxVal) stable`,
        },
      ],
      prosCons: {
        advantages: ["Covering all 8 side-by-side makes algorithm-selection MCQs effortless."],
        disadvantages: ["No single comparison sort is simultaneously `O(n log n)` worst-case, `O(1)` space, AND stable in simple standard implementations."],
        useCases: ["TimSort (`Merge` + `Insertion`) powers Python/Java object sorting; IntroSort (`Quick` + `Heap` + `Insertion`) powers C++ `std::sort`."],
      },
      examPoints: [
        "**MCQ Trap**: Standard **Selection Sort** is **NOT** stable (long-distance swap jumps an equal element past another), though shifting instead of swapping makes it stable at `O(n^2)` writes.",
        "**MCQ Trap**: `Quick Sort` is **NOT** automatically `O(n log n)` — with first/last pivot on sorted or reverse-sorted input it degrades to **`O(n^2)`**!",
        "**MCQ Trap**: `Merge Sort` requires `O(n)` extra space on arrays, **NOT** `O(1)`. (Linked-list Merge Sort needs only `O(log n)` stack.)",
        "**MCQ Trap**: **Counting Sort** and **Radix Sort** beat `Ω(n log n)` because they do **NOT** compare elements against each other.",
        "**MCQ Trap**: Radix Sort **requires a stable** inner digit sort (otherwise earlier less-significant digit order is destroyed!).",
        "**MCQ Pattern**: Minimum comparisons to find BOTH min and max of `n` elements = `3⌈n/2⌉ - 2` (pairwise trick), NOT `2n - 2`.",
      ],
      relatedConceptIds: ["algo-sorting-paradigms", "algo-merge-vs-quick-sort", "dsa-tree-heap-sort"],
      quickRevision: [
        {
          id: "qr-sebi-sort-1",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which sorting algorithm guarantees **at most `n - 1` swaps** regardless of input permutation?",
          options: ["Bubble Sort", "Insertion Sort", "Selection Sort", "Quick Sort"],
          correctOptionIndex: 2,
          answer: "Selection Sort",
          optionExplanations: [
            "Incorrect — Bubble Sort can perform `n(n-1)/2` swaps.",
            "Incorrect — Insertion Sort can perform `n(n-1)/2` shifts.",
            "Correct — Selection Sort locates the minimum in each pass and executes at most one swap per position (`n - 1` max).",
            "Incorrect — Quick Sort performs `O(n log n)` swaps.",
          ],
          explanation: "Selection Sort minimizes writes (`O(n)` swaps), though it always performs `Θ(n^2)` comparisons.",
        },
        {
          id: "qr-sebi-sort-2",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "After **one pass** of sorting `[7, 3, 5, 1, 9]`, the array becomes `[1, 3, 5, 7, 9]`. Which algorithm most likely produced this?",
          options: ["Bubble Sort", "Selection Sort", "Merge Sort", "Heap Sort"],
          correctOptionIndex: 1,
          answer: "Selection Sort",
          optionExplanations: [
            "Incorrect — Bubble Sort would keep `9` at the end and shift `7` rightwards (`[3, 5, 1, 7, 9]`).",
            "Correct — minimum `1` (index 3) was swapped directly with index 0 (`7`), leaving `[3, 5, 9]` untouched.",
            "Incorrect — Merge Sort sorts adjacent pairs first (`[3, 7, 1, 5, 9]`).",
            "Incorrect — Max-Heap Sort builds `[9, ...]` first.",
          ],
          explanation: "Selection Sort places the global minimum at index 0 via a single swap on pass 1.",
        },
        {
          id: "qr-sebi-sort-3",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why does **Radix Sort** fail if its inner digit-by-digit sort is unstable (e.g., Quick Sort)?",
          options: [
            "It increases memory to `O(n^2)`",
            "Sorting by a more significant digit scrambles the ordering established by less significant digits",
            "Unstable sorts cannot handle base 10",
            "It violates the decision-tree lower bound",
          ],
          correctOptionIndex: 1,
          answer: "Sorting by a more significant digit scrambles the ordering established by less significant digits",
          optionExplanations: [
            "Incorrect — unrelated to memory.",
            "Correct — LSD Radix relies on ties in the current digit preserving order from earlier digits (e.g., `21` before `29`).",
            "Incorrect — base 10 works fine with any digit values.",
            "Incorrect — Radix isn't comparison-based.",
          ],
          explanation: "Stability is a hard correctness requirement for LSD Radix Sort.",
        },
        {
          id: "qr-sebi-sort-4",
          type: "Technical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which comparison sort offers **guaranteed `O(n log n)` worst-case time** AND **`O(1)` auxiliary space**?",
          options: ["Merge Sort", "Quick Sort", "Heap Sort", "Insertion Sort"],
          correctOptionIndex: 2,
          answer: "Heap Sort",
          optionExplanations: [
            "Incorrect — Merge Sort uses `O(n)` extra space for arrays.",
            "Incorrect — Quick Sort is `O(n^2)` worst-case and `O(log n)` stack.",
            "Correct — Heap Sort builds/extracts in-place in `O(1)` auxiliary space with `Θ(n log n)` worst case (at the cost of stability & cache locality).",
            "Incorrect — Insertion Sort is `O(n^2)` worst case.",
          ],
          explanation: "Heap Sort is the classic answer for guaranteed `O(n log n)` + `O(1)` aux space (unstable).",
        },
        {
          id: "qr-sebi-sort-5",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is the time complexity of **Insertion Sort** on an array that has `n` elements and exactly `k` inversions?",
          options: ["`O(n log n)`", "`O(n + k)`", "`O(k^2)`", "`O(n^2)` always"],
          correctOptionIndex: 1,
          answer: "`O(n + k)`",
          optionExplanations: [
            "Incorrect — does not split recursively.",
            "Correct — each inner shift fixes exactly one inversion, so total work is `Θ(n + k)`.",
            "Incorrect — linear in `k`, not quadratic.",
            "Incorrect — sorted input has `k = 0`, giving `O(n)`.",
          ],
          explanation: "This inversion property makes Insertion Sort ideal for nearly sorted streams and TimSort small runs.",
        },
      ],
    },
    {
      id: "sebi-algo-rotated-search",
      title: "Binary Search Variations & Search in Rotated Sorted Array",
      difficulty: "Intermediate",
      estimatedReadMins: 11,
      subtopic: "Searching Variations",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% + Phase II 30% Algorithms" },
        { exam: "GATE", priority: "High", note: "Loop invariants & rotated array search" },
        { exam: "RBI", priority: "Moderate", note: "Binary search tracing" },
        { exam: "TRE", priority: "High", note: "Core searching MCQ" },
      ],
      syllabusTags: ["Binary Search", "Rotated Sorted Array", "Lower Bound", "Upper Bound"],
      definition:
        "**Binary Search** cuts your search area **in half every step** whenever values follow a predictable order (sorted, or switching from `false` to `true`). The same trick works for finding the first/last match, counting duplicates, and searching inside a **rotated sorted array** (like `[4,5,6,7,0,1,2]`).",
      whyItExists:
        "Even when a sorted array is shifted (rotated), cutting it in half at `mid` **always leaves at least one half completely sorted** — so you can still throw away half the array every step and keep `O(log n)` speed!",
      workedExample: {
        title: "Search `target = 0` in `[4, 5, 6, 7, 0, 1, 2]`",
        scenario: "Trace `lo`, `hi`, `mid` until `0` is located.",
        expectedOutcome:
          "Step 1: `lo=0, hi=6, mid=3 (7)`. Left `[4..7]` is sorted (`a[lo] <= a[mid]`), and `0` is NOT in `[4, 7)` → go right (`lo=4`). Step 2: `lo=4, hi=6, mid=5 (1)`. Right `[1..2]` is sorted, `0` not in `(1, 2]` → go left (`hi=4`). Step 3: `mid=4 (0)` → **FOUND at index 4!**",
      },
      visual: {
        title: "Rotated Sorted Array Invariant: At Least ONE Half Is Always Sorted",
        caption: "Splitting at `mid` always leaves either `[lo..mid]` or `[mid..hi]` completely sorted.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", highlight: "success" },
            { index: "1", value: "5", highlight: "success" },
            { index: "2", value: "6", highlight: "success" },
            { index: "3", value: "7", highlight: "accent" },
            { index: "4", value: "0", highlight: "warn" },
            { index: "5", value: "1" },
            { index: "6", value: "2" },
          ],
          pointers: [
            { label: "lo", cellIndex: 0, color: "success" },
            { label: "mid", cellIndex: 3, color: "accent" },
            { label: "target", cellIndex: 4, color: "warn" },
            { label: "hi", cellIndex: 6, color: "accent" },
          ],
          bracket: { from: 0, to: 3, label: "Sorted left half [4..7]; 0 is outside -> discard left!" },
        },
        components: [
          { label: "Left Sorted?", desc: "Check `nums[lo] <= nums[mid]`. If true, test `nums[lo] <= target && target < nums[mid]`." },
          { label: "Duplicate Edge Case", desc: "When `nums[lo] == nums[mid] == nums[hi]`, we cannot tell which half is sorted → shrink `lo++, hi--` (**worst case degrades to `O(n)`**!)." },
        ],
        walkthroughSteps: [
          "Compute `mid = lo + (hi - lo) / 2` (never `(lo + hi) / 2` — avoids 32-bit overflow!).",
          "If `nums[mid] == target`, return `mid`.",
          "Check which half is sorted (`nums[lo] <= nums[mid]` means left half is sorted).",
          "Discard the sorted half if `target` lies outside its endpoints; otherwise search inside it.",
        ],
      },
      howItWorks:
        "1. **Overflow-Safe Mid**: `mid = lo + (hi - lo) / 2` avoids signed overflow when `lo + hi > Integer.MAX_VALUE`.\n2. **Lower Bound**: First index `i` where `a[i] >= target`; **Upper Bound**: first index where `a[i] > target`. Count of `target` = `upper_bound - lower_bound` in **`O(log n)`**!\n3. **Find Minimum in Rotated Array**: If `nums[mid] > nums[hi]`, minimum is strictly right (`lo = mid + 1`); else `hi = mid`.\n4. **Binary Search on Answer**: Minimize feasible capacity/time when feasibility flips `FFF...TTT` (e.g., aggressive cows, allocate minimum pages, Koko eating bananas).",
      keyDetails: [
        "**Distinct Elements**: Rotated array search runs in **`O(log n)`** time, `O(1)` space.",
        "**With Duplicates**: Worst case (e.g. `[1,1,1,0,1,1,1]`) drops to **`O(n)`** because `lo++, hi--` can shrink by only 2 per step.",
        "**Linear vs Binary Comparison**: Linear Search works on **unsorted** arrays & linked lists (`O(n)`). Binary Search requires **sorted + random access** (`O(log n)`) — running binary search on a linked list is **`O(n)`** due to middle traversal!",
      ],
      examples: [
        {
          title: "Search in Rotated Sorted Array (Distinct Elements)",
          description: "Standard `O(log n)` time, `O(1)` space iterative implementation.",
          language: "java",
          code: `static int searchRotated(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) { // left half sorted
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {               // right half sorted
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
          output: `searchRotated([4,5,6,7,0,1,2], 0) -> 4`,
        },
      ],
      examPoints: [
        "**MCQ Trap**: Binary Search on a **sorted linked list** takes **`O(n)`** time, NOT `O(log n)`!",
        "**MCQ Trap**: Rotated sorted array **with duplicates** degrades worst-case time from `O(log n)` to **`O(n)`**.",
        "**MCQ Pattern**: Count occurrences of `x` in sorted array = `upper_bound(x) - lower_bound(x)` in `O(log n)`.",
      ],
      relatedConceptIds: ["algo-binary-search", "dsa-arr-searching"],
      quickRevision: [
        {
          id: "qr-sebi-rot-1",
          type: "Technical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is the **worst-case** time complexity of searching a rotated sorted array that **may contain duplicates**?",
          options: ["`O(1)`", "`O(log n)`", "`O(n)`", "`O(n log n)`"],
          correctOptionIndex: 2,
          answer: "`O(n)`",
          optionExplanations: [
            "Incorrect — cannot inspect in constant time.",
            "Incorrect — only holds for distinct elements.",
            "Correct — when `a[lo] == a[mid] == a[hi]`, we can only shrink endpoints linearly (`lo++, hi--`).",
            "Incorrect — never exceeds a linear scan.",
          ],
          explanation: "Example worst case: `[2, 2, 2, 2, 3, 2, 2]` searching for `3`.",
        },
        {
          id: "qr-sebi-rot-2",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why should `mid` be computed as `lo + (hi - lo) / 2` instead of `(lo + hi) / 2`?",
          options: [
            "It runs in half the CPU cycles",
            "It avoids signed integer overflow when `lo + hi` exceeds `INT_MAX`",
            "It rounds up instead of down",
            "It works on unsorted arrays",
          ],
          correctOptionIndex: 1,
          answer: "It avoids signed integer overflow when `lo + hi` exceeds `INT_MAX`",
          optionExplanations: [
            "Incorrect — performance is identical.",
            "Correct — `hi - lo` cannot overflow for non-negative indices.",
            "Incorrect — both use integer floor division.",
            "Incorrect — binary search still requires monotonicity.",
          ],
          explanation: "A famous real-world Java `Arrays.binarySearch` bug discovered in 2006!",
        },
        {
          id: "qr-sebi-rot-3",
          type: "Code-Tracing",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In `[6, 7, 1, 2, 3, 4, 5]`, with `lo=0, hi=6, mid=3` (`a[mid]=2`), which statement is TRUE?",
          options: [
            "Left half `[6, 7, 1, 2]` is sorted",
            "Right half `[2, 3, 4, 5]` is sorted",
            "Neither half is sorted",
            "Both halves are sorted",
          ],
          correctOptionIndex: 1,
          answer: "Right half `[2, 3, 4, 5]` is sorted",
          optionExplanations: [
            "Incorrect — `6 > 2`, so the pivot lies in the left half.",
            "Correct — `a[mid] <= a[hi]` (`2 <= 5`), guaranteeing `[2..5]` is sorted.",
            "Incorrect — in a rotated distinct array, at least one half is always sorted.",
            "Incorrect — the pivot breaks `[6..2]`.",
          ],
          explanation: "Comparing `a[lo]` and `a[mid]` immediately identifies the sorted half.",
        },
        {
          id: "qr-sebi-rot-4",
          type: "Technical",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is the time complexity of finding the **number of occurrences** of `x` in a sorted array of length `n`?",
          options: ["`O(n)`", "`O(log n)`", "`O(log^2 n)`", "`O(1)`"],
          correctOptionIndex: 1,
          answer: "`O(log n)`",
          optionExplanations: [
            "Incorrect — linear scan isn't needed.",
            "Correct — run two binary searches: `upper_bound(x) - lower_bound(x)`.",
            "Incorrect — additive, not multiplied.",
            "Incorrect — requires binary search.",
          ],
          explanation: "Two `O(log n)` bounds stay `O(log n)` total.",
        },
        {
          id: "qr-sebi-rot-5",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why is Binary Search inefficient on a **sorted singly linked list**?",
          options: [
            "Linked lists cannot hold sorted numbers",
            "Finding the middle node takes `O(n)` traversal due to lack of `O(1)` random access",
            "Linked lists allow duplicates",
            "Binary Search requires recursion",
          ],
          correctOptionIndex: 1,
          answer: "Finding the middle node takes `O(n)` traversal due to lack of `O(1)` random access",
          optionExplanations: [
            "Incorrect — linked lists can be sorted.",
            "Correct — `T(n) = T(n/2) + O(n) = O(n)` (no better than linear search!).",
            "Incorrect — unrelated.",
            "Incorrect — binary search works iteratively too.",
          ],
          explanation: "Binary Search requires both sorted order AND `O(1)` random access.",
        },
      ],
    },
  ],

  "algo-t-paradigms": [
    {
      id: "sebi-algo-greedy-classics",
      title: "Classic Greedy Algorithms: Activity Selection, Fractional Knapsack, Job Sequencing, Huffman & Intervals",
      difficulty: "Intermediate",
      estimatedReadMins: 15,
      subtopic: "Greedy Algorithms",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% + Phase II 30% Algorithms" },
        { exam: "GATE", priority: "High", note: "Huffman coding, Knapsack & scheduling numericals" },
        { exam: "RBI", priority: "Moderate", note: "Greedy vs DP distinction" },
        { exam: "TRE", priority: "High", note: "Classic textbook algorithms" },
      ],
      syllabusTags: ["Greedy", "Activity Selection", "Fractional Knapsack", "Job Sequencing", "Huffman Coding"],
      definition:
        "A **Greedy** algorithm makes the **best-looking choice right now** at every step and **never changes its mind later** — like grabbing the largest coin first while making change. It gives the true best answer **only** when a short-term best choice never blocks a better final answer.",
      whyItExists:
        "Whenever Greedy works, it is **faster and simpler** than Dynamic Programming (`O(n log n)`). Exams focus on **which rule to sort by** (for example, earliest finish time in Activity Selection) and **spotting problems where Greedy gives the wrong answer** (like 0/1 Knapsack).",
      workedExample: {
        title: "Huffman Prefix-Free Code Cost Numerical",
        scenario: "Frequencies: `A:5, B:9, C:12, D:13, E:16, F:45` (sum = 100).",
        expectedOutcome:
          "Repeatedly merge the 2 smallest via Min-Heap: `(5+9)=14`, `(12+13)=25`, `(14+16)=30`, `(25+30)=55`, `(45+55)=100`. Weighted path length = **`224` bits** (`2.24` avg bits/char vs `3` fixed-length bits!).",
      },
      visual: {
        title: "5 Classic Greedy Problems — Optimal Choice Rule & Complexity",
        caption: "Picking the wrong sort key breaks optimality immediately!",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "g1", title: "Activity Selection", subtitle: "O(n log n)", items: ["Sort by EARLIEST finish", "NOT start/duration!"], tone: "success" },
            { id: "g2", title: "Fractional Knapsack", subtitle: "O(n log n)", items: ["Sort by value/weight", "Fails for 0/1!"], tone: "accent" },
            { id: "g3", title: "Job Sequencing", subtitle: "O(n log n) w/ DSU", items: ["Sort by max profit", "Take latest free slot"], tone: "accent" },
            { id: "g4", title: "Huffman Coding", subtitle: "O(n log n) min-heap", items: ["Merge 2 lowest freqs", "Prefix-free optimal"], tone: "warn" },
            { id: "g5", title: "Min Intervals / Rooms", subtitle: "O(n log n)", items: ["Sort by start + min-heap", "Tracks earliest end"], tone: "success" },
          ],
          links: [
            { from: "g1", to: "g2", label: "sort key" },
            { from: "g2", to: "g3", label: "profit" },
            { from: "g3", to: "g4", label: "heap" },
            { from: "g4", to: "g5", label: "sweep" },
          ],
        },
        components: [
          { label: "Prefix-Free Property", desc: "In Huffman Coding, every symbol is a **leaf** — no codeword is a prefix of another, enabling unambiguous decoding." },
          { label: "Job Sequencing Slot Rule", desc: "Assign each job to the **latest** free slot `<= deadline` so earlier slots remain free for tighter-deadline jobs." },
        ],
        walkthroughSteps: [
          "Verify whether Greedy is valid (can a locally best choice ever block the global optimum?).",
          "Choose the proven sort key (finish time for intervals, `v/w` for fractional knapsack, profit for jobs).",
          "Use a Min-Heap when keys dynamically re-enter (Huffman merge, meeting rooms).",
          "If indivisible choices conflict (0/1 Knapsack, coins `{1, 3, 4}` for sum `6`), switch to **DP**!",
        ],
      },
      howItWorks:
        "1. **Activity Selection / Interval Scheduling**: Sort by **finish time ascending**; greedily select each activity whose `start >= lastFinish`. Maximizes count of non-overlapping intervals.\n2. **Fractional Knapsack**: Sort by ratio **`value / weight` descending**. Take whole items while capacity fits, then a fraction of the last item. Optimal ONLY because items are divisible!\n3. **Job Sequencing with Deadlines**: Each job takes 1 unit time. Sort by **profit descending**; place at the latest free slot `<= deadline` (`O(n^2)` naive, `O(n log n)` with DSU path compression).\n4. **Huffman Coding**: Build binary tree by repeatedly extracting 2 minimum-frequency nodes from a **Min-Heap**, summing them, and pushing back (`n - 1` merges → `O(n log n)`). Output is an **optimal prefix-free variable-length code**.\n5. **Interval Partitioning (Min Platforms/Rooms)**: Sort by start time; track active end times in a Min-Heap (or 2-pointer sweep over sorted arrivals/departures → max overlap!).",
      keyDetails: [
        "**Where Greedy FAILS**: **0/1 Knapsack** (needs DP), **Coin Change** for non-canonical coins (e.g. `{1, 3, 4}` target `6`: Greedy picks `4+1+1 = 3` coins; optimal DP picks `3+3 = 2`!), **Longest Path** in graphs, **TSP**.",
        "**Huffman Tree Size**: A Huffman tree with `n` distinct symbols is a **full binary tree** with `n` leaves, **`n - 1` internal nodes**, and **`2n - 1` total nodes**.",
        "**Weighted Interval Scheduling**: If intervals have different **profits/weights**, sorting by finish time alone fails — switch to **DP + Binary Search (`O(n log n)`)**!",
      ],
      comparisonTable: {
        title: "Greedy Classics — Key, Time & Trap",
        headers: ["Problem", "Greedy Sort Key", "Time", "Classic Failure / Trap"],
        rows: [
          ["Activity Selection", "Earliest finish time", "`O(n log n)`", "Sorting by start or shortest duration fails!"],
          ["Fractional Knapsack", "`value / weight` desc", "`O(n log n)`", "Fails on indivisible 0/1 Knapsack"],
          ["Job Sequencing", "Profit desc + latest slot", "`O(n log n)` (DSU)", "Putting at slot 1 wastes tight deadlines"],
          ["Huffman Coding", "2 smallest frequencies", "`O(n log n)`", "Variable-length; NOT always unique tree"],
          ["Min Meeting Rooms", "Start asc + min-heap of end", "`O(n log n)`", "Equals maximum simultaneous overlap"],
        ],
      },
      examPoints: [
        "**MCQ Trap**: Activity Selection sorting by **shortest duration** or **earliest start time** does **NOT** always maximize count — only **earliest finish time** does!",
        "**MCQ Trap**: Huffman tree produces **prefix-free** codes; total encoded bits = **`Σ(freq_i × depth_i)`** = sum of all internal node frequencies.",
        "**MCQ Pattern**: Coin `{1, 3, 4}` making `6` proves greedy is suboptimal for general Coin Change.",
      ],
      relatedConceptIds: ["algo-greedy-method", "dsa-tree-min-heap", "sebi-algo-dp-classics"],
      quickRevision: [
        {
          id: "qr-sebi-gr-1",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In **Activity Selection** (unweighted maximum count of non-overlapping intervals), which greedy rule is always optimal?",
          options: ["Earliest start time", "Shortest duration", "Earliest finish time", "Latest start time"],
          correctOptionIndex: 2,
          answer: "Earliest finish time",
          optionExplanations: [
            "Incorrect — one long task starting at `0` blocks many shorter tasks.",
            "Incorrect — a short task overlapping the boundary of two valid tasks fails.",
            "Correct — finishing earliest leaves the maximum remaining timeline for future activities.",
            "Incorrect — equivalent only when choosing backwards by latest start, standard rule is earliest finish.",
          ],
          explanation: "Exchange argument proves earliest finish time always yields an optimal schedule.",
        },
        {
          id: "qr-sebi-gr-2",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "A **Huffman tree** encodes `6` distinct symbols with frequencies `{5, 9, 12, 13, 16, 45}`. How many **total nodes** does the tree have, and what is the minimum total bit length?",
          options: ["11 nodes, 224 bits", "12 nodes, 224 bits", "11 nodes, 300 bits", "6 nodes, 180 bits"],
          correctOptionIndex: 0,
          answer: "11 nodes, 224 bits",
          optionExplanations: [
            "Correct — full binary tree has `2n - 1 = 11` nodes; internal sums `14 + 25 + 30 + 55 + 100 = 224` bits.",
            "Incorrect — total nodes is `2n - 1`, not `2n`.",
            "Incorrect — `300` is fixed 3-bit length (`100 × 3`).",
            "Incorrect — omits internal nodes.",
          ],
          explanation: "Total Huffman weighted path length equals the sum of all `n - 1` merged internal node weights!",
        },
        {
          id: "qr-sebi-gr-3",
          type: "Scenario",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Given coins `{1, 3, 4}` and target sum `6`, what do Greedy and Optimal DP return?",
          options: ["Both return 2 coins", "Greedy returns 3 (`4+1+1`), DP returns 2 (`3+3`)", "Greedy returns 2, DP returns 3", "Greedy fails to find a solution"],
          correctOptionIndex: 1,
          answer: "Greedy returns 3 (`4+1+1`), DP returns 2 (`3+3`)",
          optionExplanations: [
            "Incorrect — greedy makes a suboptimal first choice (`4`).",
            "Correct — classic counterexample showing general Coin Change needs DP.",
            "Incorrect — DP is optimal.",
            "Incorrect — `4+1+1` is valid, just suboptimal.",
          ],
          explanation: "Greedy works for canonical currency systems (e.g. Indian/US coins), not arbitrary denominations.",
        },
        {
          id: "qr-sebi-gr-4",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In **Job Sequencing with Deadlines** (unit duration), after sorting jobs by descending profit, where should job `J` with deadline `d` be placed?",
          options: ["Slot `1`", "Earliest free slot", "Latest free slot `<= d`", "Slot `d + 1`"],
          correctOptionIndex: 2,
          answer: "Latest free slot `<= d`",
          optionExplanations: [
            "Incorrect — wastes slot 1 needed by deadline-1 jobs.",
            "Incorrect — same issue as slot 1.",
            "Correct — reserving the latest feasible slot keeps earlier slots open for tighter deadlines.",
            "Incorrect — violates deadline `d`.",
          ],
          explanation: "If no free slot exists in `[1..d]`, skip job `J`.",
        },
        {
          id: "qr-sebi-gr-5",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which knapsack variant is solved optimally by a Greedy algorithm?",
          options: ["0/1 Knapsack", "Bounded Knapsack", "Fractional Knapsack", "Subset Sum"],
          correctOptionIndex: 2,
          answer: "Fractional Knapsack",
          optionExplanations: [
            "Incorrect — indivisible items require DP (`O(nW)`).",
            "Incorrect — NP-complete / pseudo-polynomial DP.",
            "Correct — divisibility guarantees sorting by `value / weight` is always optimal.",
            "Incorrect — Subset Sum is NP-complete.",
          ],
          explanation: "Taking fractions removes the packing-gap problem that breaks greedy on 0/1 Knapsack.",
        },
      ],
    },
    {
      id: "sebi-algo-dp-classics",
      title: "Classic Dynamic Programming: Fibonacci, 0/1 Knapsack, LCS, LIS, Matrix Chain, Coin Change & Rod Cutting",
      difficulty: "Advanced",
      estimatedReadMins: 18,
      subtopic: "Dynamic Programming Classics",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% + Phase II 30% Algorithms" },
        { exam: "GATE", priority: "High", note: "LCS, MCM & 0/1 Knapsack recurrences/tables" },
        { exam: "RBI", priority: "Moderate", note: "DP complexity & optimal substructure" },
        { exam: "TRE", priority: "High", note: "Standard DP recurrence MCQs" },
      ],
      syllabusTags: ["Dynamic Programming", "0/1 Knapsack", "LCS", "LIS", "Matrix Chain Multiplication", "Coin Change", "Rod Cutting"],
      definition:
        "**Dynamic Programming (DP)** is simply **smart recursion that remembers answers** so you never solve the same smaller problem twice. You can save results in a table going top-down (**memoization**) or fill the table step-by-step bottom-up (**tabulation**).",
      whyItExists:
        "Plain recursion repeats the same work exponentially (super slow!). Storing answers drops runtime dramatically — for example, Fibonacci drops from `O(2^n)` down to `O(n)`. This page gathers the **7 classic DP problems** exams test most.",
      workedExample: {
        title: "LCS Length Table for `X = \"ABC\"` and `Y = \"AC\"`",
        scenario: "Fill `dp[i][j]` using match `1 + dp[i-1][j-1]`, mismatch `max(dp[i-1][j], dp[i][j-1])`.",
        expectedOutcome:
          "Matches at `('A','A') → 1` and `('C','C') → 2`. Bottom-right cell `dp[3][2] = 2` (`\"AC\"`). Time = `O(m·n)`.",
      },
      visual: {
        title: "LCS DP Matrix: `X = \"ABC\"` vs `Y = \"AC\"`",
        caption: "Diagonal arrow (+1) on matching characters; max of top/left on mismatch.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["∅", "A", "B", "C"],
          colHeaders: ["∅", "A", "C"],
          cells: [
            [{ value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
            [{ value: "0", highlight: "dim" }, { value: "1", highlight: "success" }, { value: "1" }],
            [{ value: "0", highlight: "dim" }, { value: "1" }, { value: "1" }],
            [{ value: "0", highlight: "dim" }, { value: "1" }, { value: "2", highlight: "accent" }],
          ],
          footnote: "Match: dp[i][j] = 1 + dp[i-1][j-1] · Mismatch: max(dp[i-1][j], dp[i][j-1])",
        },
        components: [
          { label: "0/1 Knapsack 1D Loop Direction", desc: "When compressing `dp[i][w]` → `dp[w]`, iterate **`w` from `W` DOWN to `wt[i]`** so each item is used **at most once**!" },
          { label: "Unbounded (Coin / Rod Cutting)", desc: "Iterate **`w` UP from `wt[i]` to `W`** so items/coins/cuts can be **reused infinitely**!" },
        ],
        walkthroughSteps: [
          "Define the state cleanly (what parameters uniquely identify a subproblem?).",
          "Write base cases (`0` rows/cols or `dp[0] = 0`).",
          "Write the recurrence (include vs exclude, match vs mismatch, split `k`).",
          "Fill in topological order; check whether rolling 1D/variables cut space complexity.",
        ],
      },
      howItWorks:
        "1. **Fibonacci**: `dp[n] = dp[n-1] + dp[n-2]` → `O(n)` time, **`O(1)` space** (2 vars) vs naive recursion `O(2^n)`.\n2. **0/1 Knapsack**: `dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])` → `O(n·W)` time (**pseudo-polynomial!**), `O(W)` space rolling backward.\n3. **LCS (Longest Common Subsequence)**: Match → `1 + dp[i-1][j-1]`; mismatch → `max(dp[i-1][j], dp[i][j-1])` → `O(m·n)` time, `O(min(m,n))` space for length only.\n4. **LIS (Longest Increasing Subsequence)**: Classic DP `O(n^2)`; **Patience Sorting + Binary Search (`tails[]`)** achieves **`O(n log n)`** time!\n5. **Matrix Chain Multiplication (MCM)**: `m[i][j] = min_{i<=k<j} (m[i][k] + m[k+1][j] + p_{i-1}·p_k·p_j)` → **`O(n^3)`** time, `O(n^2)` space. Number of parenthesizations = **Catalan number `C_{n-1}`**!\n6. **Coin Change (Min Coins / Count Ways)**: Unbounded knapsack — Min coins: `dp[x] = min(1 + dp[x - c])`; Ways (combinations, NOT permutations!): **outer loop over coins**, inner loop `x = c..sum`.\n7. **Rod Cutting**: Identical to Unbounded Knapsack — `dp[len] = max_{1<=cut<=len} (price[cut] + dp[len - cut])` → `O(n^2)` time, `O(n)` space.",
      keyDetails: [
        "**Longest Common Substring vs Subsequence**: Substring resets `dp[i][j] = 0` on mismatch (must be contiguous!); Subsequence carries `max(top, left)`.",
        "**MCM Trap**: Only multiply dims `p[i-1] × p[k] × p[j]`! If matrices are `A(10×30), B(30×5), C(5×60)`: `(AB)C = 10·30·5 + 10·5·60 = 4,500`, whereas `A(BC) = 30·5·60 + 10·30·60 = 27,000` (**6× difference!**).",
        "**Pseudo-Polynomial Meaning**: `O(n·W)` is polynomial in the numeric value `W`, NOT in input bit-length `log W` → 0/1 Knapsack remains **NP-complete**!",
        "**Shortest Path Trap**: DP requires a **DAG** of subproblems (no cycles!). Bellman-Ford relaxes `V-1` rounds cleanly, while Longest Simple Path fails optimal substructure.",
      ],
      comparisonTable: {
        title: "7 Classic DP Problems — Recurrence & Complexity Cheat Sheet",
        headers: ["Problem", "Time", "Space (Opt)", "Core Recurrence / Note"],
        rows: [
          ["Fibonacci", "`O(n)`", "`O(1)`", "`f(n) = f(n-1) + f(n-2)` (or `O(log n)` matrix exp)"],
          ["0/1 Knapsack", "`O(n·W)`", "`O(W)`", "`max(skip, val + dp[w-wt])`; loop `w` **backward**"],
          ["LCS", "`O(m·n)`", "`O(min(m,n))`", "Match `1+diag`; mismatch `max(up, left)`"],
          ["LIS", "`O(n^2)` / `O(n log n)`", "`O(n)`", "Patience `tails[]` + `lower_bound`"],
          ["Matrix Chain (MCM)", "`O(n^3)`", "`O(n^2)`", "`min_k(m[i][k]+m[k+1][j]+p_{i-1}p_kp_j)`"],
          ["Coin Change", "`O(n·S)`", "`O(S)`", "Loop coins outer for combinations; `S` inner"],
          ["Rod Cutting", "`O(n^2)`", "`O(n)`", "Unbounded knapsack with capacity = rod length"],
        ],
      },
      examPoints: [
        "**MCQ Trap**: **LIS** can be solved in **`O(n log n)`** (not just `O(n^2)`), though the `tails[]` array itself is **NOT** necessarily the actual LIS!",
        "**MCQ Trap**: In **0/1 Knapsack**, `O(n·W)` is **pseudo-polynomial** — do not confuse it with true polynomial time.",
        "**MCQ Trap**: **Coin Change ways** with coins outer loop counts **combinations** (`1+2` == `2+1`); putting amount outer loop counts **permutations**!",
        "**MCQ Trap**: **Rod Cutting** and **Unbounded Knapsack** are mathematically identical DP patterns.",
      ],
      relatedConceptIds: ["algo-dynamic-programming", "algo-memoization", "algo-tabulation", "sebi-algo-greedy-classics"],
      quickRevision: [
        {
          id: "qr-sebi-dp-1",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Given matrices `A(10×30)`, `B(30×5)`, `C(5×60)`, what is the **minimum** scalar multiplications needed to compute `ABC`?",
          options: ["4,500", "27,000", "9,000", "18,000"],
          correctOptionIndex: 0,
          answer: "4,500",
          optionExplanations: [
            "Correct — `(AB)C = 10×30×5 + 10×5×60 = 1,500 + 3,000 = 4,500`.",
            "Incorrect — `A(BC) = 30×5×60 + 10×30×60 = 9,000 + 18,000 = 27,000`.",
            "Incorrect — cost of `BC` alone.",
            "Incorrect — cost of `A` times `(BC)` alone.",
          ],
          explanation: "Matrix multiplication is associative, so parenthesization can change work drastically while leaving the result unchanged.",
        },
        {
          id: "qr-sebi-dp-2",
          type: "Technical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What are the optimal time complexities for **MCM** (`n` matrices) and **LIS** (length `n`) respectively?",
          options: ["`O(n^2)` and `O(n^2)`", "`O(n^3)` and `O(n log n)`", "`O(n^3)` and `O(n)`", "`O(2^n)` and `O(n log n)`"],
          correctOptionIndex: 1,
          answer: "`O(n^3)` and `O(n log n)`",
          optionExplanations: [
            "Incorrect — MCM has `O(n^2)` intervals × `O(n)` splits = `O(n^3)`.",
            "Correct — MCM is `O(n^3)` DP; LIS uses patience sorting + binary search for `O(n log n)`.",
            "Incorrect — LIS has an `Ω(n log n)` lower bound in comparisons.",
            "Incorrect — DP avoids exponential MCM.",
          ],
          explanation: "Two of the most frequently memorized DP complexities in SEBI & GATE.",
        },
        {
          id: "qr-sebi-dp-3",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "When compressing **0/1 Knapsack** into a 1D array `dp[0..W]`, why must the capacity loop run **backward** (`w = W` down to `wt[i]`)?",
          options: [
            "To improve CPU branch prediction",
            "To prevent using the same item multiple times in the same iteration",
            "To solve Unbounded Knapsack instead",
            "To make it greedy",
          ],
          correctOptionIndex: 1,
          answer: "To prevent using the same item multiple times in the same iteration",
          optionExplanations: [
            "Incorrect — correctness, not branch prediction.",
            "Correct — reading `dp[w - wt[i]]` from smaller indices guarantees it still reflects row `i - 1` (previous items only).",
            "Incorrect — looping **forward** solves Unbounded Knapsack!",
            "Incorrect — still DP.",
          ],
          explanation: "Backward loop = 0/1 (once per item); forward loop = unbounded (unlimited copies).",
        },
        {
          id: "qr-sebi-dp-4",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why is `O(n · W)` for **0/1 Knapsack** called **pseudo-polynomial**?",
          options: [
            "It is slower than `O(n!)`",
            "It is polynomial in the numeric value `W`, not in the number of bits (`log W`) needed to represent `W`",
            "It only works for floating-point weights",
            "It uses recursion",
          ],
          correctOptionIndex: 1,
          answer: "It is polynomial in the numeric value `W`, not in the number of bits (`log W`) needed to represent `W`",
          optionExplanations: [
            "Incorrect — factorial is much larger for typical inputs.",
            "Correct — doubling the bit length of `W` squares `W` (exponential in input size!).",
            "Incorrect — requires integer weights.",
            "Incorrect — applies equally to tabulation.",
          ],
          explanation: "If `W` has `b` bits, `W ≈ 2^b`, so `O(n · W)` is `O(n · 2^b)`.",
        },
        {
          id: "qr-sebi-dp-5",
          type: "Comparison",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How does **Longest Common Substring** differ from **Longest Common Subsequence (LCS)** when `X[i] != Y[j]`?",
          options: [
            "Both take `max(dp[i-1][j], dp[i][j-1])`",
            "Substring resets `dp[i][j] = 0`; LCS takes `max(dp[i-1][j], dp[i][j-1])`",
            "Substring adds 1; LCS resets to 0",
            "Substring uses greedy",
          ],
          correctOptionIndex: 1,
          answer: "Substring resets `dp[i][j] = 0`; LCS takes `max(dp[i-1][j], dp[i][j-1])`",
          optionExplanations: [
            "Incorrect — substring must be contiguous.",
            "Correct — any mismatch breaks contiguity, resetting streak to `0` (track global max separately).",
            "Incorrect — nonsensical.",
            "Incorrect — both are `O(m·n)` DP.",
          ],
          explanation: "Also note for LCS, we read `dp[m][n]`; for Longest Common Substring, we take the maximum across ALL cells.",
        },
      ],
    },
    {
      id: "sebi-algo-backtracking-classics",
      title: "Classic Backtracking: N-Queens, Sudoku Solver, Subsets, Permutations & Combinations",
      difficulty: "Intermediate",
      estimatedReadMins: 12,
      subtopic: "Backtracking Classics",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase II 30% Algorithms + Phase I" },
        { exam: "GATE", priority: "Moderate", note: "State-space tree & complexity" },
        { exam: "TRE", priority: "Moderate", note: "DFS vs backtracking & N-Queens" },
        { exam: "RBI", priority: "Low", note: "Rare conceptual question" },
      ],
      syllabusTags: ["Backtracking", "N-Queens", "Sudoku", "Subsets", "Permutations", "Combinations"],
      definition:
        "**Backtracking** solves puzzles by **trying a choice, checking if it still follows the rules, and stepping back (undoing it)** the moment you hit a dead end — just like solving a maze or Sudoku with a pencil and eraser.",
      whyItExists:
        "It avoids wasting time exploring broken solutions. As soon as two queens attack each other in N-Queens (or a digit repeats in Sudoku), backtracking stops that branch immediately and tries the next option.",
      workedExample: {
        title: "N-Queens `O(1)` Diagonal Hashing Formula",
        scenario: "How do we check if `(row, col)` shares a diagonal with any previously placed queen without scanning the board?",
        expectedOutcome:
          "All cells on a **main diagonal (`\\`)** share constant **`row - col`**; all cells on an **anti-diagonal (`/`)** share constant **`row + col`**. Track 3 boolean sets/bitmasks: `cols[col]`, `diag1[row - col + n]`, `diag2[row + col]` → **`O(1)` safety check**!",
      },
      visual: {
        title: "Backtracking Template: Choose → Recurse → Undo (Prune Invalid Branches Early)",
        caption: "Pruning cuts massive dead subtrees before reaching depth `n`.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "b1", title: "1. Base Case", subtitle: "Complete?", items: ["Emit copy of path", "Return"], tone: "success" },
            { id: "b2", title: "2. Candidate Loop", subtitle: "Try choices", items: ["Check isValid() guard", "Prune invalid EARLY"], tone: "accent" },
            { id: "b3", title: "3. Choose & Recurse", subtitle: "Go deeper", items: ["path.add(choice)", "dfs(nextState)"], tone: "accent" },
            { id: "b4", title: "4. Backtrack (Undo)", subtitle: "Restore state", items: ["path.removeLast()", "Reset visited/masks"], tone: "warn" },
          ],
          links: [
            { from: "b1", to: "b2", label: "not done" },
            { from: "b2", to: "b3", label: "valid" },
            { from: "b3", to: "b4", label: "return" },
          ],
        },
        components: [
          { label: "Pruning", desc: "Rejecting partial states that already violate constraints (e.g., attacking queens, duplicate Sudoku digit in 3×3 box)." },
          { label: "Snapshot Copy", desc: "At base case always save a **copy** of `path`, otherwise subsequent undos empty every saved result!" },
        ],
        walkthroughSteps: [
          "Check if the partial state satisfies the goal; if yes, save a snapshot copy.",
          "Loop over available candidates from the current position.",
          "If valid, mark/append (choose), recurse one level deeper, then unmark/pop (undo).",
          "Without undo, state leaks across sibling branches.",
        ],
      },
      howItWorks:
        "1. **Subsets (Power Set)**: `2^n` outputs; include/exclude recursion or index loop → `O(n · 2^n)` time, `O(n)` stack.\n2. **Permutations**: `n!` outputs; order **matters** (track `used[]` or swap in place) → `O(n · n!)` time.\n3. **Combinations `C(n, k)`**: order does **NOT** matter; pass `start = i + 1` to avoid duplicates → `O(k · C(n, k))` time.\n4. **N-Queens**: Place 1 queen per row; check col, `r - c`, `r + c` in `O(1)`. Upper bound `O(n!)` (much faster in practice with pruning). Note: **`n = 2` and `n = 3` have `0` solutions**; `n = 4` has `2` solutions; `n = 8` has `92` solutions!\n5. **Sudoku Solver (9×9)**: Pick empty cell, try digits `1..9`, check row, col, and 3×3 box `(r/3)*3 + c/3`. Worst case `O(9^E)` where `E` = empty cells.",
      keyDetails: [
        "**Subsets vs Permutations vs Combinations**: `[1, 2]` and `[2, 1]` are **2 permutations**, but **1 combination/subset**.",
        "**Backtracking vs Branch & Bound**: Backtracking uses **DFS** primarily for feasibility/all-solutions; Branch & Bound adds **cost-bound pruning** (often BFS/best-first) for optimization (e.g., TSP).",
        "**N-Queens Classic Facts**: `n=1 → 1`, `n=2 → 0`, `n=3 → 0`, `n=4 → 2`, `n=8 → 92` solutions.",
      ],
      comparisonTable: {
        title: "5 Classic Backtracking Problems",
        headers: ["Problem", "Output Count", "Time Complexity", "Extra Stack Space"],
        rows: [
          ["Subsets (Power Set)", "`2^n`", "`O(n · 2^n)`", "`O(n)`"],
          ["Permutations", "`n!`", "`O(n · n!)`", "`O(n)`"],
          ["Combinations `C(n, k)`", "`n! / (k!(n-k)!)`", "`O(k · C(n, k))`", "`O(k)`"],
          ["N-Queens", "`2` (n=4), `92` (n=8)", "`O(n!)` worst", "`O(n)`"],
          ["Sudoku (9×9)", "Usually 1", "`O(9^E)` worst", "`O(E)`"],
        ],
      },
      examPoints: [
        "**MCQ Trap**: Backtracking uses **DFS** (NOT BFS), because DFS needs only `O(depth)` stack memory.",
        "**MCQ Trap**: `N = 2` and `N = 3` have **zero** N-Queens solutions; `N = 8` has **`92`**.",
        "**MCQ Trap**: Diagonal invariants in N-Queens: **`row - col`** (main `\\`) and **`row + col`** (anti `/`).",
      ],
      relatedConceptIds: ["algo-backtracking", "algo-branch-and-bound", "dm-combinatorics-pigeon"],
      quickRevision: [
        {
          id: "qr-sebi-bt-1",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which graph traversal strategy naturally implements Backtracking?",
          options: ["BFS (Queue)", "DFS (Recursion / Stack)", "Dijkstra", "Kruskal"],
          correctOptionIndex: 1,
          answer: "DFS (Recursion / Stack)",
          optionExplanations: [
            "Incorrect — BFS expands level-by-level consuming exponential queue memory.",
            "Correct — DFS explores one complete branch, undoes choices on return, and uses `O(depth)` space.",
            "Incorrect — shortest-path algorithm.",
            "Incorrect — MST algorithm.",
          ],
          explanation: "DFS naturally mirrors choose → recurse → undo state restoration.",
        },
        {
          id: "qr-sebi-bt-2",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How many distinct solutions exist for **N-Queens** when `N = 3` and `N = 4`?",
          options: ["1 and 2", "0 and 2", "2 and 4", "0 and 4"],
          correctOptionIndex: 1,
          answer: "0 and 2",
          optionExplanations: [
            "Incorrect — no valid placement fits 3 queens on a 3×3 board.",
            "Correct — `N=2` and `N=3` have `0`; `N=4` has `2`; `N=8` has `92`.",
            "Incorrect — impossible for `N=3`.",
            "Incorrect — `N=4` has 2 solutions (mirror pair).",
          ],
          explanation: "Standard exam trivia: `1, 0, 0, 2, 10, 4, 40, 92` for `N = 1..8`.",
        },
        {
          id: "qr-sebi-bt-3",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In N-Queens, which two expressions uniquely identify the **main diagonal (`\\`)** and **anti-diagonal (`/`)** of cell `(r, c)`?",
          options: ["`r * c` and `r / c`", "`r - c` and `r + c`", "`r % c` and `c % r`", "`r` and `c`"],
          correctOptionIndex: 1,
          answer: "`r - c` and `r + c`",
          optionExplanations: [
            "Incorrect — not constant along diagonals.",
            "Correct — moving `(+1, +1)` preserves `r - c`; moving `(+1, -1)` preserves `r + c`.",
            "Incorrect — modulo doesn't track diagonals.",
            "Incorrect — those identify row and column.",
          ],
          explanation: "Three boolean arrays/bitmasks turn N-Queens safety checks from `O(n)` to `O(1)`.",
        },
        {
          id: "qr-sebi-bt-4",
          type: "Numerical",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How many **subsets** and **permutations** exist for a set of `4` distinct elements?",
          options: ["16 and 24", "24 and 16", "8 and 16", "16 and 16"],
          correctOptionIndex: 0,
          answer: "16 and 24",
          optionExplanations: [
            "Correct — `2^4 = 16` subsets; `4! = 24` permutations.",
            "Incorrect — swapped.",
            "Incorrect — `2^3 = 8`.",
            "Incorrect — `4! = 24`, not `16`.",
          ],
          explanation: "Subsets choose include/exclude (`2^n`); permutations order all items (`n!`).",
        },
        {
          id: "qr-sebi-bt-5",
          type: "Comparison",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How do **Combinations** backtracking calls avoid duplicate sets like `[1,2]` and `[2,1]`?",
          options: [
            "By looping `i` from `0` every time",
            "By passing `start = i + 1` so indices only move strictly forward",
            "By using a heap",
            "By forbidding even numbers",
          ],
          correctOptionIndex: 1,
          answer: "By passing `start = i + 1` so indices only move strictly forward",
          optionExplanations: [
            "Incorrect — looping from `0` produces permutations.",
            "Correct — strictly increasing index selection guarantees every unordered subset appears exactly once.",
            "Incorrect — unrelated.",
            "Incorrect — nonsensical.",
          ],
          explanation: "Index monotonicity cleanly removes duplicate unordered combinations without a `Set`.",
        },
      ],
    },
  ],

  "dbms-t-indexes-opt": [
    {
      id: "sebi-dbms-indexing-types",
      title: "Indexing Types: Primary, Secondary, Clustering, Dense vs Sparse, Multilevel & B-Tree vs B+ Tree",
      difficulty: "Intermediate",
      estimatedReadMins: 15,
      subtopic: "File Organisation & Indexing",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% DBMS + Phase II Data Structures (B/B+ Trees)" },
        { exam: "GATE", priority: "High", note: "Block fanout, dense/sparse & B/B+ tree order math" },
        { exam: "RBI", priority: "High", note: "Indexing types & B+ tree advantages" },
        { exam: "TRE", priority: "High", note: "Primary vs secondary & dense vs sparse" },
      ],
      syllabusTags: ["Indexing", "Primary", "Secondary", "Dense", "Sparse", "Multilevel", "B-Tree", "B+ Tree"],
      definition:
        "A **database index** works just like the **index at the back of a textbook**: instead of flipping through every single page (full table scan), you look up the word once and jump straight to the right page. Databases classify indexes by **how rows are ordered** (Primary, Clustering, Secondary), **how many entries are stored** (Dense vs Sparse), **levels** (Single vs Multilevel), and **tree type** (**B-Tree** vs **B+ Tree**).",
      whyItExists:
        "Reading data from a disk/SSD is much slower than CPU work. A good index turns millions of row checks into just **3–4 page reads** — saving seconds on every SQL query.",
      workedExample: {
        title: "Dense vs Sparse Index Block Count Numerical",
        scenario: "Table has `100,000` ordered records across `2,000` data blocks (`50` rows/block). Index entry is `16B`, block size is `4,096B` (`256` entries/block).",
        expectedOutcome:
          "**Dense index**: `100,000` entries → `⌈100,000 / 256⌉ = 391` index blocks. **Sparse index** (1 entry per data block): `2,000` entries → `⌈2,000 / 256⌉ = 8` blocks! (**49× smaller** — one extra level shrinks it to 1 root block!)",
      },
      visual: {
        title: "Sparse Index (1 Entry Per Block) vs Dense Index (1 Entry Per Record)",
        caption: "Sparse indexes require the data file to be physically sorted on the search key; Secondary indexes must ALWAYS be Dense.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "p", title: "Primary Index", subtitle: "Ordered + Key", items: ["1 entry/block", "Usually SPARSE", "At most 1 per table"], tone: "success" },
            { id: "c", title: "Clustering Index", subtitle: "Ordered + Non-key", items: ["1 entry/distinct value", "Duplicates grouped", "Sparse possible"], tone: "accent" },
            { id: "s", title: "Secondary Index", subtitle: "Unordered field", items: ["1 entry/record", "ALWAYS DENSE!", "Many per table"], tone: "warn" },
            { id: "bp", title: "B+ Tree (Multilevel)", subtitle: "Dynamic balanced", items: ["Keys in leaves only", "Linked leaf list", "Range scans = O(log n + k)"], tone: "success" },
          ],
          links: [
            { from: "p", to: "bp", label: "scales to" },
            { from: "c", to: "bp", label: "scales to" },
            { from: "s", to: "bp", label: "scales to" },
          ],
        },
        components: [
          { label: "B-Tree Node", desc: "Stores `(key, record_ptr)` in BOTH internal nodes AND leaves → fewer keys fit per block (lower fanout)." },
          { label: "B+ Tree Node", desc: "Internal nodes hold **keys + child pointers only** (higher fanout, shorter height!); ALL data pointers sit in **linked leaf nodes**." },
        ],
        walkthroughSteps: [
          "Check if the file is physically ordered on the index key: yes → Primary (unique) or Clustering (non-unique), Sparse works.",
          "If the file is NOT ordered on the index key → Secondary Index, MUST be **Dense** (cannot skip rows!).",
          "If the single-level index exceeds 1 disk block, build a **Sparse** index on top of it repeatedly (Multilevel → B+ Tree).",
          "Calculate B/B+ tree order `p` from block size `B`: `p·P_child + (p-1)·K <= B` (plus `(p-1)·P_rec` inside B-Tree internal nodes).",
        ],
      },
      extraVisuals: [
        {
          title: "Multilevel B+ Tree Index (Root -> Internal Routing -> Linked Leaf Blocks)",
          caption: "Every search descends to the leaf level in uniform depth, then scans sideways across linked leaves for BETWEEN queries.",
          spec: {
            kind: "tree",
            viewBoxWidth: 520,
            viewBoxHeight: 205,
            nodes: [
              { id: "r", x: 260, y: 38, label: "[ 30 | 60 ]", sub: "Root Page (Routing Keys)", highlight: "accent" },
              { id: "l1", x: 95, y: 145, label: "10, 20", sub: "Leaf Block 1", highlight: "warn" },
              { id: "l2", x: 260, y: 145, label: "30, 45", sub: "Leaf Block 2", highlight: "success" },
              { id: "l3", x: 425, y: 145, label: "60, 75, 90", sub: "Leaf Block 3", highlight: "success" }
            ],
            edges: [
              { from: "r", to: "l1", label: "< 30" },
              { from: "r", to: "l2", label: "30..59", highlight: true },
              { from: "r", to: "l3", label: ">= 60" },
              { from: "l1", to: "l2", label: "next", dashed: true },
              { from: "l2", to: "l3", label: "next", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "Root Page", desc: "Compact routing keys + child block pointers only (no row payloads)." },
            { label: "Linked Leaf Blocks", desc: "All record pointers reside in sorted, doubly-linked leaf pages." }
          ],
          walkthroughSteps: [
            "Descend from Root [30 | 60] down the matching range pointer to Leaf Block 2.",
            "Follow the horizontal next pointer directly to Leaf Block 3 for range queries."
          ]
        }
      ],
      howItWorks:
        "1. **Primary Index**: Built on the **ordering key** (unique + sorted). Needs only 1 anchor entry per block (**sparse**) → `≤ 1` per table.\n2. **Clustering Index**: Built on a **sorted non-key** field (repeated values). 1 entry per distinct value pointing to the first block containing that value.\n3. **Secondary Index**: Built on any **non-ordering** field (key or non-key). Because rows are scattered, it **MUST be dense** (1 entry per record!).\n4. **Multilevel Indexing**: Treats the index file itself as an ordered file and builds a sparse outer index above it (`⌈log_{fanout}(B_idx)⌉` reads). Static multilevel files degrade on inserts — **B-Trees and B+ Trees** keep levels balanced dynamically.\n5. **B-Tree Order `p` Rules**: Max `p` children, `p-1` keys; min (non-root) `⌈p/2⌉` children, `⌈p/2⌉ - 1` keys; root min `2` children (if not leaf).\n6. **B+ Tree Advantage**: Higher internal fanout → **shorter height** than B-Tree; **all leaves at equal depth**; **doubly/singly linked leaves** make `BETWEEN` / range queries blazingly fast (no bouncing up/down internal nodes!).",
      keyDetails: [
        "**Unique B-Tree vs B+ Tree**: In a B-Tree, a search can stop early at an internal node; in a B+ Tree, every search goes all the way to a **leaf** (consistent, predictable I/O + much higher internal fanout!).",
        "**Order Formula (GATE Classic)**: B+ Tree internal node: `p · P_block + (p - 1) · K <= B`. B-Tree internal node: `p · P_block + (p - 1) · (K + P_record) <= B`.",
        "**Write Amplification**: Every extra secondary index speeds up `SELECT` but slows down `INSERT`/`UPDATE`/`DELETE` (must update each index).",
      ],
      comparisonTable: {
        title: "Primary vs Clustering vs Secondary · B-Tree vs B+ Tree",
        headers: ["Index / Tree", "File Ordered on Key?", "Dense / Sparse", "Key Unique?", "Range Query Speed"],
        rows: [
          ["Primary Index", "Yes", "Sparse (typical)", "Yes", "Fast (sequential blocks)"],
          ["Clustering Index", "Yes", "Sparse (per value)", "No", "Fast (grouped blocks)"],
          ["Secondary Index", "No", "**Always Dense**", "Either", "Slower (random I/O)"],
          ["B-Tree", "Dynamic balanced", "Data ptrs in ALL nodes", "Keys distinct", "Slow (in-order backtrack)"],
          ["B+ Tree", "Dynamic balanced", "Data ptrs in LEAVES only", "Keys in leaves", "**Very fast** (linked leaves)"],
        ],
      },
      examPoints: [
        "**MCQ Trap**: Can a **Secondary Index** be Sparse? **NO** — because records aren't ordered on that column, every record needs an entry!",
        "**MCQ Trap**: Why do PostgreSQL/MySQL InnoDB use **B+ Trees** instead of plain B-Trees? **Higher fanout (shorter height)** + **linked leaves for range queries** + **all data at uniform leaf depth**.",
        "**MCQ Pattern**: A single table can have **at most ONE** Primary/Clustering physical ordering, yet **many** Secondary indexes.",
      ],
      relatedConceptIds: ["dbms-sql-b-plus-tree", "dbms-sql-indexes", "dbms-gap-file-org"],
      quickRevision: [
        {
          id: "qr-sebi-idx-1",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which index type MUST **always be dense**?",
          options: ["Primary Index", "Clustering Index", "Secondary Index", "Outer level of Multilevel Index"],
          correctOptionIndex: 2,
          answer: "Secondary Index",
          optionExplanations: [
            "Incorrect — primary index is typically sparse (1 anchor per block).",
            "Incorrect — clustering holds 1 entry per distinct value.",
            "Correct — because the data file is not physically ordered on the secondary attribute, every record needs an index entry.",
            "Incorrect — outer levels of multilevel indexes are always sparse.",
          ],
          explanation: "Sparse indexing only works when the indexed file is sorted on that attribute.",
        },
        {
          id: "qr-sebi-idx-2",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "A B+ Tree internal node has block size `B = 1024B`, child block pointer `P = 8B`, and key `K = 12B`. What is the **maximum order `p`** (max child pointers)?",
          options: ["50", "51", "52", "64"],
          correctOptionIndex: 1,
          answer: "51",
          optionExplanations: [
            "Incorrect — check `51×8 + 50×12 = 408 + 600 = 1008 <= 1024`!",
            "Correct — `p·8 + (p-1)·12 <= 1024` → `20p <= 1036` → `p = floor(51.8) = 51`.",
            "Incorrect — `52×8 + 51×12 = 1028 > 1024` (overflows block!).",
            "Incorrect — forgets key bytes.",
          ],
          explanation: "No record pointers sit in B+ Tree internal nodes, maximizing `p` (fanout).",
        },
        {
          id: "qr-sebi-idx-3",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why are **B+ Trees** preferred over **B-Trees** for SQL `BETWEEN` range queries?",
          options: [
            "B+ Trees forbid duplicates",
            "B+ Trees link leaf nodes sequentially and omit record pointers from internal nodes",
            "B+ Trees use `O(1)` hashing",
            "B-Trees cannot store integers",
          ],
          correctOptionIndex: 1,
          answer: "B+ Trees link leaf nodes sequentially and omit record pointers from internal nodes",
          optionExplanations: [
            "Incorrect — internal keys duplicate leaf keys.",
            "Correct — higher fanout shortens the tree, and scanning linked leaves avoids bouncing back up internal nodes.",
            "Incorrect — hashing destroys range order.",
            "Incorrect — B-Trees store integers fine.",
          ],
          explanation: "Sequential leaf links turn range scans into `O(log_p N + k/B)` disk reads.",
        },
        {
          id: "qr-sebi-idx-4",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In a **B-Tree of order `p = 5`**, what is the minimum number of **keys** in a non-root internal node?",
          options: ["1", "2", "3", "4"],
          correctOptionIndex: 1,
          answer: "2",
          optionExplanations: [
            "Incorrect — only root can have 1 key.",
            "Correct — min children `= ⌈5/2⌉ = 3`, so min keys `= 3 - 1 = 2`.",
            "Incorrect — 3 is minimum **children**, not keys.",
            "Incorrect — 4 is maximum keys (`p - 1`).",
          ],
          explanation: "Always compute `minChildren = ⌈p/2⌉`, then `minKeys = minChildren - 1`.",
        },
        {
          id: "qr-sebi-idx-5",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How many **primary (physical ordering)** indexes can a single table have?",
          options: ["Zero", "At most one", "One per column", "Unlimited"],
          correctOptionIndex: 1,
          answer: "At most one",
          optionExplanations: [
            "Incorrect — a table can have one.",
            "Correct — rows on disk can only be physically sorted in one order at a time.",
            "Incorrect — only secondary indexes can be added per column.",
            "Incorrect — physically impossible without duplicating the entire table.",
          ],
          explanation: "One physical order (Primary/Clustered); multiple logical Secondary indexes.",
        },
      ],
    },
  ],

  "dbms-t-sql-grouping": [
    {
      id: "sebi-sql-scalar-functions",
      title: "SQL String, Date & Numeric Scalar Functions (with NULL Traps & Dialect Differences)",
      difficulty: "Beginner",
      estimatedReadMins: 10,
      subtopic: "SQL Scalar Functions",
      phaseAlignment: "Phase I",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 10% SQL Queries" },
        { exam: "RBI", priority: "Moderate", note: "SQL query output MCQs" },
        { exam: "TRE", priority: "High", note: "Basic SQL string/numeric/date functions" },
        { exam: "GATE", priority: "Low", note: "Standard SQL focuses on relational algebra/aggregates" },
      ],
      syllabusTags: ["SQL", "String Functions", "Date Functions", "Numeric Functions", "COALESCE", "NULL"],
      definition:
        "**SQL scalar functions** run **one row at a time** — you put one row in, you get one value out (for example, turning `'anita'` into `'ANITA'`, rounding `12.345` to `12.35`, or replacing `NULL` with `0`). They are different from **aggregate functions** (`SUM`, `COUNT`, `AVG`), which squash many rows into one summary number.",
      whyItExists:
        "Everyday SQL cleans up text, formats dates, and protects against `NULL` and divide-by-zero errors. Exams love testing **1-based SQL string positions**, negative **`FLOOR`/`CEIL`** values, and why wrapping a column inside a function inside `WHERE` can slow down queries.",
      workedExample: {
        title: "1-Based Indexing & NULL Propagation",
        scenario: "Evaluate `SUBSTRING('SEBI_IT', 1, 4)`, `CONCAT('A', NULL)`, and `COALESCE(NULL, 'NA', 'X')`.",
        expectedOutcome:
          "`SUBSTRING('SEBI_IT', 1, 4)` returns **`'SEBI'`** (SQL strings are **1-indexed**, NOT 0-indexed!). `CONCAT('A', NULL)` returns **`NULL` in SQL Server/MySQL** (`'A'` in PostgreSQL `CONCAT` / Oracle `||`). `COALESCE` returns the **first non-NULL** value: **`'NA'`**.",
      },
      visual: {
        title: "SQL Row-by-Row Scalar Functions vs Group-Collapsing Aggregate Functions",
        caption: "Wrapping an indexed column inside a scalar function in `WHERE` prevents standard B+ Tree range seek!",
        spec: {
          kind: "table-transform",
          beforeTitle: "Input Table: employees (3 rows)",
          beforeHeaders: ["name", "salary", "bonus"],
          beforeRows: [
            ["  anita ", "1234.56", "NULL"],
            ["rahul", "900.20", "100"],
            ["meera", "750.80", "NULL"],
          ],
          afterTitle: "Scalar Output: 3 rows preserved (unlike GROUP BY!)",
          afterTables: [
            {
              name: "UPPER(TRIM(name)), ROUND(salary, 1), COALESCE(bonus, 0)",
              headers: ["clean_name", "sal_r", "bon"],
              rows: [
                ["ANITA", "1234.6", "0"],
                ["RAHUL", "900.2", "100"],
                ["MEERA", "750.8", "0"],
              ],
            },
          ],
        },
        components: [
          { label: "String (1-Based!)", desc: "`SUBSTRING('SQL', 2, 2)` → `'QL'`; `TRIM`, `UPPER/LOWER`, `LENGTH/CHAR_LENGTH`, `REPLACE`." },
          { label: "Numeric", desc: "`ROUND(x, d)`, `CEIL(x)` (up), `FLOOR(x)` (down), `MOD(a, b)` (`a % b`), `ABS(x)`." },
          { label: "Date & NULL", desc: "`CURRENT_DATE`, `EXTRACT(YEAR FROM dt)`, `COALESCE(a,b,c)` (first non-NULL), `NULLIF(a,b)` (`NULL` if equal)." },
        ],
        walkthroughSteps: [
          "Scalar functions emit 1 output row per input row.",
          "Check for `NULL` inputs: arithmetic or `UPPER(NULL)` yields `NULL` (use `COALESCE` to default).",
          "In `WHERE`, prefer `dt >= '2026-01-01' AND dt < '2027-01-01'` instead of `WHERE YEAR(dt) = 2026` so the B+ Tree index stays usable!",
        ],
      },
      howItWorks:
        "1. **String Functions**: `UPPER`/`LOWER`, `LENGTH` (`CHAR_LENGTH` for chars vs `OCTET_LENGTH` for UTF-8 bytes), `SUBSTRING(str, start, len)` (**1-based**!), `TRIM`/`LTRIM`/`RTRIM`, `CONCAT`, `REPLACE(s, old, new)`, `INSTR`/`POSITION` (returns `0` if missing).\n2. **Numeric Functions**: `ABS(-7) = 7`, `CEIL(4.1) = 5` / `CEIL(-4.1) = -4`, `FLOOR(4.9) = 4` / `FLOOR(-4.1) = -5`, `ROUND(12.345, 2) = 12.35`, `TRUNC(12.39, 1) = 12.3`, `MOD(10, 3) = 1`.\n3. **Date Functions**: `CURRENT_DATE`, `CURRENT_TIMESTAMP`, `EXTRACT(YEAR|MONTH|DAY FROM col)`, `DATEDIFF(d1, d2)` (MySQL = days `d1 - d2`), `DATE_ADD`/`INTERVAL '7 days'`.\n4. **NULL Helpers**: `COALESCE(a, b, c)` (ANSI standard, returns first non-NULL); `NULLIF(a, b)` (returns `NULL` if `a = b`, ideal to prevent divide-by-zero: `total / NULLIF(cnt, 0)`!).",
      keyDetails: [
        "**Negative `FLOOR` / `CEIL` Trap**: `FLOOR(-4.2) = -5` (towards `-∞`), `CEIL(-4.2) = -4` (towards `+∞`)!",
        "**Non-SARGable Index Trap**: `WHERE UPPER(email) = 'X@Y.COM'` or `WHERE EXTRACT(YEAR FROM dt) = 2026` forces a **full table scan** unless a functional/expression index exists.",
        "**`NULLIF` Divide-by-Zero Guard**: `sales / NULLIF(units, 0)` returns `NULL` instead of crashing when `units = 0`.",
      ],
      comparisonTable: {
        title: "SQL Scalar vs Aggregate Functions",
        headers: ["Property", "Scalar Functions", "Aggregate Functions"],
        rows: [
          ["Rows returned", "1 value per row (preserves count)", "1 value per group"],
          ["Allowed in `WHERE`?", "Yes (beware index bypass)", "**No** (use `HAVING`)"],
          ["Examples", "`UPPER`, `SUBSTRING`, `ROUND`, `EXTRACT`, `COALESCE`", "`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`"],
          ["`NULL` handling", "Usually propagates `NULL`", "Ignored (except `COUNT(*)`)"],
        ],
      },
      examples: [
        {
          title: "String, Numeric, Date & NULL-Safe Scalar Queries (ANSI SQL)",
          description: "Demonstrates 1-based SUBSTRING, negative FLOOR/CEIL, COALESCE, NULLIF divide-by-zero protection, and SARGable date filtering.",
          language: "sql",
          code: `SELECT
  UPPER(TRIM(name))                  AS clean_name,
  SUBSTRING('DATABASE', 5, 4)        AS part_str,     -- 'BASE' (1-based)
  FLOOR(-3.2)                        AS flr,          -- -4
  CEIL(-3.2)                         AS cl,           -- -3
  COALESCE(bonus, 0)                 AS safe_bonus,
  salary / NULLIF(work_days, 0)      AS daily_rate    -- NULL if 0
FROM employees
WHERE created_at >= '2026-01-01'
  AND created_at <  '2027-01-01';    -- SARGable (uses B+ Tree index)`,
          output: `clean_name='ANITA', part_str='BASE', flr=-4, cl=-3, safe_bonus=0, daily_rate=NULL (when work_days=0)`,
        },
      ],
      prosCons: {
        advantages: [
          "Cleans, transforms, and normalizes row values directly inside SQL without extra application loops.",
          "`COALESCE` and `NULLIF` prevent `NULL` propagation bugs and divide-by-zero runtime errors.",
        ],
        disadvantages: [
          "Wrapping an indexed column inside a scalar function in `WHERE` breaks standard B+ Tree index seeks (non-SARGable).",
          "Function names and `NULL` behavior (`CONCAT`, `NVL`/`IFNULL`, `DATEDIFF`) vary across SQL dialects.",
        ],
        useCases: [
          "Formatting reports (`UPPER`, `TRIM`, `ROUND`, `EXTRACT`) and computing safe ratios.",
          "Data-cleaning pipelines converting raw text, timestamps, and missing values in one pass.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: SQL `SUBSTRING` / `INSTR` positions are **1-based**, NOT 0-based (unlike Java/Python/C!).",
        "**MCQ Trap**: `FLOOR(-2.1)` = **`-3`**, `CEIL(-2.1)` = **`-2`**.",
        "**MCQ Trap**: `COALESCE` is ANSI SQL standard; `IFNULL` (MySQL) and `NVL` (Oracle) are vendor-specific.",
      ],
      relatedConceptIds: ["dbms-sql-aggregates", "dbms-sql-null-handling", "dbms-sql-where-vs-having"],
      quickRevision: [
        {
          id: "qr-sebi-sfn-1",
          type: "Output-Based",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In standard SQL, what does `SUBSTRING('DATABASE', 5, 4)` return?",
          options: ["`TABA`", "`BASE`", "`ABAS`", "`CASE`"],
          correctOptionIndex: 1,
          answer: "`BASE`",
          optionExplanations: [
            "Incorrect — confuses 0-based with 1-based indexing.",
            "Correct — position 1=`D`, 2=`A`, 3=`T`, 4=`A`, **5=`B`**, length 4 → `'BASE'`.",
            "Incorrect — starts at position 4.",
            "Incorrect — typo.",
          ],
          explanation: "SQL string positions start at `1`, and the 3rd argument is **length**, not end index.",
        },
        {
          id: "qr-sebi-sfn-2",
          type: "Output-Based",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What are `FLOOR(-3.2)` and `CEIL(-3.2)` respectively?",
          options: ["`-3` and `-4`", "`-4` and `-3`", "`-3` and `-3`", "`-4` and `-2`"],
          correctOptionIndex: 1,
          answer: "`-4` and `-3`",
          optionExplanations: [
            "Incorrect — swapped.",
            "Correct — `FLOOR` rounds down toward `-∞` (`-4`); `CEIL` rounds up toward `+∞` (`-3`).",
            "Incorrect — `FLOOR` != `TRUNC` for negatives.",
            "Incorrect — `-2` is wrong.",
          ],
          explanation: "Remember the number line: `-4 < -3.2 < -3`.",
        },
        {
          id: "qr-sebi-sfn-3",
          type: "Scenario",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which ANSI SQL expression safely avoids division-by-zero when `qty` may be `0`?",
          options: ["`amt / COALESCE(qty, 0)`", "`amt / NULLIF(qty, 0)`", "`amt / ROUND(qty, 0)`", "`amt / ABS(qty)`"],
          correctOptionIndex: 1,
          answer: "`amt / NULLIF(qty, 0)`",
          optionExplanations: [
            "Incorrect — still divides by `0`.",
            "Correct — `NULLIF(0, 0)` returns `NULL`, so `amt / NULL` evaluates cleanly to `NULL` without throwing an error.",
            "Incorrect — still `0`.",
            "Incorrect — `ABS(0)` is still `0`.",
          ],
          explanation: "`NULLIF(a, b)` returns `NULL` when `a = b`, else `a`.",
        },
        {
          id: "qr-sebi-sfn-4",
          type: "Scenario",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why is `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` faster than `WHERE EXTRACT(YEAR FROM created_at) = 2026` on an indexed column?",
          options: [
            "`EXTRACT` is deprecated",
            "Wrapping the column in a function prevents standard B+ Tree index seek (forces scan)",
            "`AND` runs in parallel",
            "Date strings skip storage completely",
          ],
          correctOptionIndex: 1,
          answer: "Wrapping the column in a function prevents standard B+ Tree index seek (forces scan)",
          optionExplanations: [
            "Incorrect — `EXTRACT` is ANSI standard.",
            "Correct — range predicates keep the predicate **SARGable**, allowing a B+ Tree range seek.",
            "Incorrect — unrelated.",
            "Incorrect — unrelated.",
          ],
          explanation: "Always keep indexed columns bare on one side of comparisons in `WHERE`.",
        },
        {
          id: "qr-sebi-sfn-5",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which function is ANSI SQL standard for returning the **first non-NULL** value from a list of expressions?",
          options: ["`NVL`", "`IFNULL`", "`COALESCE`", "`ISNULL`"],
          correctOptionIndex: 2,
          answer: "`COALESCE`",
          optionExplanations: [
            "Incorrect — Oracle-specific (2 args).",
            "Incorrect — MySQL-specific (2 args).",
            "Correct — `COALESCE` is ANSI SQL standard and accepts any number of arguments.",
            "Incorrect — SQL Server-specific.",
          ],
          explanation: "Use `COALESCE` for portable SQL across PostgreSQL, MySQL, Oracle, and SQL Server.",
        },
        {
          id: "qr-sebi-sfn-6",
          type: "Output-Based",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What does `NULLIF(10, 10)` return, and what does `COALESCE(NULLIF(10, 10), 99)` return?",
          options: ["`0` and `0`", "`NULL` and `99`", "`10` and `10`", "`NULL` and `NULL`"],
          correctOptionIndex: 1,
          answer: "`NULL` and `99`",
          optionExplanations: [
            "Incorrect — `NULLIF` returns `NULL` on equality, not `0`.",
            "Correct — `NULLIF(10, 10)` yields `NULL`, and `COALESCE(NULL, 99)` falls back to `99`.",
            "Incorrect — `NULLIF` only returns the first arg when arguments differ.",
            "Incorrect — `COALESCE` skips `NULL` and picks `99`.",
          ],
          explanation: "`NULLIF(a, b)` returns `NULL` when `a = b`; wrapping it in `COALESCE(..., fallback)` replaces that `NULL` with a default.",
        },
      ],
    },
  ],
};
