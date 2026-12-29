import { CoreCSConcept } from "@/types/core-cs";

/**
 * Dedicated Sorting Mastery — Part 2 (Insertion, Merge, Quick, Heap, Counting, Radix)
 */
export const SEBI_SORTING_PART2_CONCEPTS: CoreCSConcept[] = [
  {
    id: "sort-insertion",
    title: "Insertion Sort (Inversion Formula `Θ(n + I)`, Online, Adaptive, Stable & TimSort Role)",
    difficulty: "Beginner",
    estimatedReadMins: 9,
    subtopic: "Elementary Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Inversions, nearly sorted O(n) & online property" },
      { exam: "RBI", priority: "High", note: "Best sort for small / nearly sorted data" },
      { exam: "TRE", priority: "High", note: "Classic sorting MCQ" },
    ],
    syllabusTags: ["Insertion Sort", "In-Place", "Stable", "Adaptive", "Online"],
    definition:
      "**Insertion Sort** works just like sorting **playing cards in your hand**. Pick the next card, slide any bigger cards on your left one spot to the right, and drop the card into the open gap.",
    whyItExists:
      "It is super fast for **small lists** (under ~32 items), **almost-sorted lists**, and **live incoming streams** (online). That is why real languages like Python and Java (`TimSort`) and C++ (`IntroSort`) still use Insertion Sort for small chunks!",
    workedExample: {
      title: "Insertion Sort Pass Trace on `[8, 3, 5, 2]`",
      scenario: "Insert each element into the sorted prefix on the left.",
      expectedOutcome:
        "`i=1 (key=3)`: `[3, 8, 5, 2]` (1 shift) → `i=2 (key=5)`: `[3, 5, 8, 2]` (1 shift) → `i=3 (key=2)`: `[2, 3, 5, 8]` (3 shifts). Total shifts = **5 = exact inversion count**!",
    },
    visual: {
      title: "Insertion Sort — Shifting Prefix Preserves Order & Stability",
      caption: "Only indices `[0..i]` are touched; suffix `[i+1..n-1]` hasn't even been read yet (online!).",
      spec: {
        kind: "state-steps",
        steps: [
          { stepTitle: "Start", cells: [{ label: "8", highlight: "accent" }, { label: "3", highlight: "dim" }, { label: "5", highlight: "dim" }, { label: "2", highlight: "dim" }] },
          { stepTitle: "i=1 (insert 3)", cells: [{ label: "3", highlight: "accent" }, { label: "8", highlight: "accent" }, { label: "5", highlight: "dim" }, { label: "2", highlight: "dim" }] },
          { stepTitle: "i=2 (insert 5)", cells: [{ label: "3", highlight: "accent" }, { label: "5", highlight: "accent" }, { label: "8", highlight: "accent" }, { label: "2", highlight: "dim" }] },
          { stepTitle: "i=3 (insert 2)", cells: [{ label: "2", highlight: "success" }, { label: "3", highlight: "success" }, { label: "5", highlight: "success" }, { label: "8", highlight: "success" }] },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: Yes (`O(1)`) · **Stable**: Yes (strict `>`) · **Adaptive**: Yes · **Online**: Yes!" },
        { label: "Inversion Theorem", desc: "Exact runtime = **`Θ(n + I)`**, where `I` is the number of inversions (`i < j, a[i] > a[j]`)." },
      ],
      walkthroughSteps: [
        "Assume `a[0]` alone is sorted.",
        "For `i = 1..n-1`, save `key = a[i]` and scan `j = i-1` leftward while `j >= 0 && a[j] > key`.",
        "Shift `a[j+1] = a[j]`, decrement `j`, then write `a[j+1] = key`.",
      ],
    },
    howItWorks:
      "Each shift eliminates exactly one inverted pair `(a[j], key)`. Sorted input (`I = 0`) performs `n - 1` comparisons and `0` shifts (`O(n)`). Reverse-sorted input (`I = n(n-1)/2`) hits worst case `O(n^2)`. Note **Binary Insertion Sort** cuts comparisons to `O(n log n)` via binary search, yet **shifts stay `O(n^2)`** on arrays!",
    keyDetails: [
      "**Yes on ALL 4 Friendly Properties**: In-Place, Stable, Adaptive, AND Online!",
      "**After `k` iterations**, `[0..k]` is **sorted relative to itself** (NOT necessarily the global `k+1` smallest elements — elements in `[k+1..n-1]` may still be smaller!).",
      "**Binary Insertion Sort Trap**: Cuts **comparisons** to `O(n log n)`, yet total **time remains `O(n^2)`** due to array shifting.",
    ],
    complexity: {
      timeBest: "O(n) — already sorted (`n - 1` comps, `0` shifts)",
      timeAverage: "O(n^2)",
      timeWorst: "O(n^2) — reverse sorted (`n(n-1)/2` comps & shifts)",
      space: "O(1) auxiliary (in-place)",
    },
    examples: [
      {
        title: "Insertion Sort (Java)",
        description: "Strict `>` keeps equal elements in original order (stable).",
        language: "java",
        code: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { // strict '>' -> STABLE!
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}`,
        output: `Runtime = Theta(n + inversions) | Space = O(1)`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: After `k` passes of Insertion Sort, `[0..k]` is sorted **relatively**, NOT globally final (unlike Selection Sort!).",
      "**MCQ Trap**: **Binary Insertion Sort** reduces comparisons to `O(n log n)` — overall worst-case time is **STILL `O(n^2)`**!",
      "**MCQ Pattern**: Best sort for small / nearly sorted / online streaming data → **Insertion Sort**.",
    ],
    relatedConceptIds: ["sort-bubble", "sort-selection", "sort-adaptive-internal-external"],
    quickRevision: [
      {
        id: "qr-sort-ins-1",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the **worst-case time complexity** of **Binary Insertion Sort** on an array of `n` elements?",
        options: ["`O(n log n)`", "`O(n^2)`", "`O(n)`", "`O(n log^2 n)`"],
        correctOptionIndex: 1,
        answer: "`O(n^2)`",
        optionExplanations: [
          "Incorrect — only the number of **comparisons** drops to `O(n log n)`.",
          "Correct — shifting elements rightward in an array still takes `O(n)` per step → `O(n^2)` total!",
          "Incorrect — only best case is linear.",
          "Incorrect — shifting dominates.",
        ],
        explanation: "Classic GATE/SEBI trap: fewer comparisons does not reduce array shifting work.",
      },
      {
        id: "qr-sort-ins-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which sorting algorithm holds **all four** properties: In-Place, Stable, Adaptive, AND Online?",
        options: ["Selection Sort", "Quick Sort", "Insertion Sort", "Heap Sort"],
        correctOptionIndex: 2,
        answer: "Insertion Sort",
        optionExplanations: [
          "Incorrect — Selection is unstable, non-adaptive, offline.",
          "Incorrect — Quick is unstable, non-adaptive, offline.",
          "Correct — Insertion Sort satisfies all four properties cleanly.",
          "Incorrect — Heap is unstable, non-adaptive, offline.",
        ],
        explanation: "That is why TimSort and IntroSort use Insertion Sort for small subarrays.",
      },
      {
        id: "qr-sort-ins-3",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "After sorting `[12, 11, 13, 5, 6]` for `2` iterations (`i=1`, `i=2`) of Insertion Sort, what is the array?",
        options: ["`[5, 6, 13, 12, 11]`", "`[11, 12, 13, 5, 6]`", "`[11, 5, 6, 12, 13]`", "`[5, 11, 12, 13, 6]`"],
        correctOptionIndex: 1,
        answer: "`[11, 12, 13, 5, 6]`",
        optionExplanations: [
          "Incorrect — Selection Sort puts `5, 6` first.",
          "Correct — suffix `[5, 6]` hasn't been touched yet; prefix `[12, 11, 13]` became `[11, 12, 13]`.",
          "Incorrect — Bubble Sort style.",
          "Incorrect — `5` is not processed until `i=3`.",
        ],
        explanation: "Spotting untouched suffix elements instantly identifies Insertion Sort snapshots!",
      },
      {
        id: "qr-sort-ins-4",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "An array has `n = 10` elements and `3` inversions. How many element **shifts** does Insertion Sort execute?",
        options: ["3", "9", "10", "45"],
        correctOptionIndex: 0,
        answer: "3",
        optionExplanations: [
          "Correct — each shift resolves exactly one inversion!",
          "Incorrect — `9` is minimum comparisons (`n - 1`).",
          "Incorrect — `n`.",
          "Incorrect — `45` is maximum inversions.",
        ],
        explanation: "Exact shifts in Insertion Sort = exact inversion count `I`.",
      },
      {
        id: "qr-sort-ins-5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which two hybrid production sorts switch to **Insertion Sort** when subarray size drops below a small threshold (e.g. 16–32)?",
        options: ["Radix Sort & Counting Sort", "TimSort & IntroSort", "Selection Sort & Bubble Sort", "Bucket Sort & Shell Sort"],
        correctOptionIndex: 1,
        answer: "TimSort & IntroSort",
        optionExplanations: [
          "Incorrect — non-comparison sorts.",
          "Correct — low constant overhead makes Insertion Sort faster than recursion/merge for tiny slices.",
          "Incorrect — quadratic elementary sorts.",
          "Incorrect — unrelated.",
        ],
        explanation: "Python/Java use TimSort (Merge + Insertion); C++ `std::sort` uses IntroSort (Quick + Heap + Insertion).",
      },
    ],
  },
  {
    id: "sort-merge",
    title: "Merge Sort (Divide & Conquer, `Θ(n log n)` Always, Out-of-Place `O(n)`, Stable & Linked Lists)",
    difficulty: "Intermediate",
    estimatedReadMins: 10,
    subtopic: "Divide & Conquer Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Recurrence T(n)=2T(n/2)+Θ(n), stability & external sort" },
      { exam: "RBI", priority: "High", note: "Guaranteed O(n log n) + stable" },
      { exam: "TRE", priority: "High", note: "Core D&C sorting algorithm" },
    ],
    syllabusTags: ["Merge Sort", "Out-of-Place", "Stable", "Non-Adaptive", "External Sort"],
    definition:
      "**Merge Sort** follows **split, sort, then combine** (Divide and Conquer). It keeps cutting the list in half until each piece has only `1` item (already sorted), then **zips two sorted halves back together** into one sorted list.",
    whyItExists:
      "Unlike Quick Sort, Merge Sort **never slows down to `O(n^2)`** — it guarantees **`O(n log n)`** on every input! It is also **stable**, ideal for **linked lists**, and perfect for **huge files stored on disk** (external sorting).",
    visual: {
      title: "Merge Sort Recursion Tree — `log_2(n)` Levels × `Θ(n)` Work Per Level",
      caption: "Divide is `O(1)`; ALL work happens during the linear Merge phase.",
      spec: {
        kind: "tree",
        viewBoxWidth: 680,
        viewBoxHeight: 220,
        nodes: [
          { id: "r", x: 340, y: 34, label: "[38,27,43,3]", sub: "n = 4", highlight: "accent" },
          { id: "l", x: 180, y: 106, label: "[38,27]", sub: "merge -> [27,38]", highlight: "success" },
          { id: "ri", x: 500, y: 106, label: "[43,3]", sub: "merge -> [3,43]", highlight: "success" },
          { id: "ll", x: 100, y: 182, label: "[38]" },
          { id: "lr", x: 260, y: 182, label: "[27]" },
          { id: "rl", x: 420, y: 182, label: "[43]" },
          { id: "rr", x: 580, y: 182, label: "[3]" },
        ],
        edges: [
          { from: "r", to: "l", label: "split" },
          { from: "r", to: "ri", label: "split" },
          { from: "l", to: "ll" },
          { from: "l", to: "lr" },
          { from: "ri", to: "rl" },
          { from: "ri", to: "rr" },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: **No!** (`O(n)` aux on arrays) · **Stable**: **Yes** (`L[i] <= R[j]`) · **Adaptive**: No." },
        { label: "Recurrence", desc: "`T(n) = 2T(n/2) + Θ(n)` → Master Theorem Case 2 → **`Θ(n log n)`** always." },
      ],
      walkthroughSteps: [
        "Base case: `lo >= hi` (0 or 1 element is already sorted).",
        "Compute `mid = lo + (hi - lo) / 2` and recursively sort `[lo..mid]` and `[mid+1..hi]`.",
        "Merge two sorted halves comparing `L[i] <= R[j]` (crucial `<=` for stability!).",
        "Copy any remaining tail from `L` or `R` back into `arr[lo..hi]`.",
      ],
    },
    howItWorks:
      "Merging two sorted lists of size `n/2` takes at most **`n - 1` comparisons** (worst case) and at least **`n/2` comparisons** (best case, when every element of one half is smaller than the other). Because depth is always `⌈log_2 n⌉`, **best = average = worst = `Θ(n log n)`**.",
    keyDetails: [
      "**In-Place**: **No** (arrays need `O(n)` temp buffer) · **Stable**: **Yes** · **Adaptive**: **No** · **External**: **Yes (k-way)**.",
      "**Linked Lists**: Preferred over Quick Sort (pointer relinking needs no random access and no `O(n)` data copy!).",
      "**Inversion Counting**: Whenever `R[j] < L[i]` during merge, add `(mid - i + 1)` inversions in **`O(n log n)`** total!",
    ],
    complexity: {
      timeBest: "O(n log n)",
      timeAverage: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(n) auxiliary on arrays (+ O(log n) stack)",
    },
    examples: [
      {
        title: "Merge Step (Java — Notice `<=` for Stability)",
        description: "Changing `<=` to `<` silently breaks stability.",
        language: "java",
        code: `static void merge(int[] a, int lo, int mid, int hi, int[] tmp) {
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++]; // '<=' preserves stability!
        else              tmp[k++] = a[j++];
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi)  tmp[k++] = a[j++];
    System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
}`,
        output: `Always Theta(n log n) | Stable | Out-of-place O(n)`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: Even on an **already sorted** array, standard Merge Sort still runs in **`Θ(n log n)`** (non-adaptive!).",
      "**MCQ Trap**: Merge Sort is **NOT** in-place on arrays (`O(n)` aux space).",
      "**MCQ Pattern**: Recurrence `T(n) = 2T(n/2) + n` solves to **`Θ(n log n)`** (Master Theorem Case 2).",
    ],
    relatedConceptIds: ["sort-quick", "sort-in-place-vs-out-of-place", "algo-merge-vs-quick-sort"],
    quickRevision: [
      {
        id: "qr-sort-mrg-1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which trio accurately describes standard array **Merge Sort**?",
        options: [
          "In-Place, Stable, `O(n log n)` worst",
          "Out-of-Place (`O(n)`), Stable, `O(n log n)` worst",
          "Out-of-Place, Unstable, `O(n^2)` worst",
          "In-Place, Unstable, `O(n log n)` worst",
        ],
        correctOptionIndex: 1,
        answer: "Out-of-Place (`O(n)`), Stable, `O(n log n)` worst",
        optionExplanations: [
          "Incorrect — standard array Merge Sort needs `O(n)` temp space.",
          "Correct — guaranteed `Θ(n log n)`, stable (`<=`), and `O(n)` aux buffer.",
          "Incorrect — Merge Sort is stable and never `O(n^2)`.",
          "Incorrect — describes Heap Sort.",
        ],
        explanation: "Classic exam contrast: Merge Sort (`O(n)` space, stable) vs Heap Sort (`O(1)` space, unstable).",
      },
      {
        id: "qr-sort-mrg-2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the **minimum** and **maximum** number of comparisons to merge two sorted lists of size `n` each?",
        options: ["`n` and `2n - 1`", "`1` and `n^2`", "`n/2` and `n`", "`n` and `n`"],
        correctOptionIndex: 0,
        answer: "`n` and `2n - 1`",
        optionExplanations: [
          "Correct — min `n` (one entire list is smaller than the other's first element); max `2n - 1` (alternating elements).",
          "Incorrect — linear merge never needs `n^2`.",
          "Incorrect — `n` is the length of each list.",
          "Incorrect — worst case interleaves both lists leaving only 1 uncompared item.",
        ],
        explanation: "For lengths `m` and `n`: min `= min(m, n)`, max `= m + n - 1`.",
      },
      {
        id: "qr-sort-mrg-3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which algorithm solves **counting inversions** in an array of length `n` in **`O(n log n)`** time?",
        options: ["Selection Sort", "Bubble Sort", "Modified Merge Sort", "Counting Sort"],
        correctOptionIndex: 2,
        answer: "Modified Merge Sort",
        optionExplanations: [
          "Incorrect — `O(n^2)`.",
          "Incorrect — `O(n^2)`.",
          "Correct — whenever `R[j] < L[i]`, all remaining left elements `L[i..mid]` form inversions with `R[j]`.",
          "Incorrect — loses relative order counts.",
        ],
        explanation: "Add `(mid - i + 1)` to `invCount` on every right-half pick.",
      },
      {
        id: "qr-sort-mrg-4",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which recurrence relation represents **Merge Sort**?",
        options: ["`T(n) = T(n-1) + O(n)`", "`T(n) = 2T(n/2) + O(n)`", "`T(n) = T(n/2) + O(1)`", "`T(n) = 2T(n/2) + O(1)`"],
        correctOptionIndex: 1,
        answer: "`T(n) = 2T(n/2) + O(n)`",
        optionExplanations: [
          "Incorrect — Quick Sort worst case / Insertion Sort.",
          "Correct — two half-sized recursive calls plus `O(n)` merge.",
          "Incorrect — Binary Search.",
          "Incorrect — solves to `O(n)`.",
        ],
        explanation: "By Master Theorem Case 2 (`a=2, b=2, f(n)=n^1=n^{log_2 2}`), `T(n) = Θ(n log n)`.",
      },
      {
        id: "qr-sort-mrg-5",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why is **Merge Sort** preferred over **Quick Sort** for sorting **singly linked lists**?",
        options: [
          "Quick Sort uses `O(n^2)` memory on linked lists",
          "Merge Sort needs no random access and relinks nodes without `O(n)` copy buffers",
          "Merge Sort runs in `O(n)` on linked lists",
          "Linked lists cannot be partitioned",
        ],
        correctOptionIndex: 1,
        answer: "Merge Sort needs no random access and relinks nodes without `O(n)` copy buffers",
        optionExplanations: [
          "Incorrect — memory isn't `O(n^2)`.",
          "Correct — sequential access matches linked lists perfectly, staying `O(n log n)` worst case and stable!",
          "Incorrect — still `O(n log n)`.",
          "Incorrect — lists can be partitioned, just less cache-friendly.",
        ],
        explanation: "Sequential access + guaranteed `O(n log n)` + stability makes Merge Sort ideal for linked lists.",
      },
    ],
  },
  {
    id: "sort-quick",
    title: "Quick Sort (Lomuto vs Hoare vs 3-Way Partition, Pivot Traps, In-Place & Unstable)",
    difficulty: "Intermediate",
    estimatedReadMins: 12,
    subtopic: "Divide & Conquer Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Worst-case O(n^2), stack depth & pivot selection" },
      { exam: "RBI", priority: "High", note: "Quick Sort vs Merge Sort" },
      { exam: "TRE", priority: "High", note: "Classic partition MCQ" },
    ],
    syllabusTags: ["Quick Sort", "Partition", "In-Place", "Unstable", "Pivot"],
    definition:
      "**Quick Sort** picks one item as a **pivot**, moves all **smaller items to its left** and all **bigger items to its right**, and then repeats the same step on both sides. Because the pivot lands in its final spot immediately, **no merge step is needed**.",
    whyItExists:
      "Quick Sort is usually the **fastest sort in RAM** because it scans memory smoothly in straight lines and needs **no extra copy of the array** — just watch out for picking a bad pivot on already-sorted data!",
    workedExample: {
      title: "Why Naive First/Last Pivot Hits `O(n^2)` on Sorted Data",
      scenario: "Sort `[1, 2, 3, 4, 5]` choosing the **last element** as pivot (Lomuto).",
      expectedOutcome:
        "Split sizes become `(4, 0)`, `(3, 0)`, `(2, 0)`, `(1, 0)` → recurrence `T(n) = T(n-1) + Θ(n)` → **`Θ(n^2)` time** and **`O(n)` stack depth**! Fix: **Randomized pivot**, **Median-of-Three**, or **IntroSort** (fall back to Heap Sort when depth > `2 log n`).",
    },
    visual: {
      title: "Lomuto Partition Placing Pivot `p = 4` at Final Sorted Index",
      caption: "After one partition pass, `p` NEVER moves again!",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "0", value: "2", highlight: "success" },
          { index: "1", value: "1", highlight: "success" },
          { index: "2", value: "3", highlight: "success" },
          { index: "3", value: "4 (p)", highlight: "accent" },
          { index: "4", value: "8", highlight: "warn" },
          { index: "5", value: "6", highlight: "warn" },
        ],
        pointers: [
          { label: "<= pivot", cellIndex: 1, color: "success" },
          { label: "final slot", cellIndex: 3, color: "accent" },
          { label: "> pivot", cellIndex: 4, color: "warn" },
        ],
        bracket: { from: 0, to: 5, label: "All work done BEFORE recursing on [0..2] and [4..5]" },
      },
      components: [
        { label: "Lomuto vs Hoare", desc: "**Hoare** (2-pointer inward) does **~3× fewer swaps** and handles equal keys better; **3-Way (Dutch National Flag)** handles all-equal arrays in **`O(n)`**!" },
        { label: "Properties", desc: "**In-Place**: Yes* (`O(log n)` avg stack, swaps in array) · **Stable**: **No** · **Adaptive**: No." },
      ],
      walkthroughSteps: [
        "Pick pivot (random or median-of-3 to defeat sorted/adversarial inputs).",
        "Partition subarray in `Θ(n)` time so pivot splits smaller vs larger items.",
        "Recurse on the **smaller** side first and loop on the larger (caps call stack at **`O(log n)`**!).",
      ],
    },
    howItWorks:
      "Even an unbalanced **`9:1` fixed split** (`T(n) = T(9n/10) + T(n/10) + Θ(n)`) still stays **`Θ(n log n)`** (tree height `log_{10/9}(n)`)! Only an asymptotically lopsided split like `(n-1, 0)` or `(n - k, k)` causes `O(n^2)`. For duplicate-heavy inputs, **3-way partitioning (`<`, `=`, `>`)** groups equal keys together and finishes all-identical arrays in **`O(n)`**.",
    keyDetails: [
      "**In-Place**: Yes* (swaps inside array; `O(log n)` avg stack, `O(n)` worst stack if naive) · **Stable**: **No** · **Adaptive**: **No**.",
      "**Best-Case Recurrence**: `T(n) = 2T(n/2) + Θ(n) → Θ(n log n)`. **Worst-Case**: `T(n) = T(n-1) + Θ(n) → Θ(n^2)`.",
      "**Fixed Constant Ratio Split (`1:99` or `1:9`)**: STILL **`Θ(n log n)`**!",
    ],
    complexity: {
      timeBest: "O(n log n) — balanced splits",
      timeAverage: "O(n log n) — random pivot",
      timeWorst: "O(n^2) — extreme `(0, n-1)` splits (sorted input + edge pivot)",
      space: "O(log n) avg / O(n) worst recursion stack (in-place swaps)",
    },
    examples: [
      {
        title: "Quick Sort with Lomuto Partition (Java)",
        description: "Randomizing pivot prevents worst-case sorted-input behavior.",
        language: "java",
        code: `static int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
        }
    }
    int t = a[i]; a[i] = a[hi]; a[hi] = t;
    return i; // pivot is now at its final sorted index!
}`,
        output: `In-place swaps | Unstable | Avg O(n log n) | Worst O(n^2)`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: A **90%-10% split** at every Quick Sort level STILL yields **`O(n log n)`**, NOT `O(n^2)`!",
      "**MCQ Trap**: Quick Sort's **worst case** occurs on an **already sorted array** when choosing the first or last element as pivot!",
      "**MCQ Trap**: All elements equal with naive Lomuto hits **`O(n^2)`**; 3-way partition drops it to **`O(n)`**.",
    ],
    relatedConceptIds: ["sort-merge", "sort-in-place-vs-out-of-place", "algo-merge-vs-quick-sort"],
    quickRevision: [
      {
        id: "qr-sort-qck-1",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "If Quick Sort partitions an array into a **10% : 90%** split at every level, what is its time complexity?",
        options: ["`O(n)`", "`O(n log n)`", "`O(n^1.5)`", "`O(n^2)`"],
        correctOptionIndex: 1,
        answer: "`O(n log n)`",
        optionExplanations: [
          "Incorrect — still logarithmic depth.",
          "Correct — recursion depth is `log_{10/9}(n) = O(log n)`, with `O(n)` work per level.",
          "Incorrect — only constant-factor slower than 50:50.",
          "Incorrect — quadratic happens only for `(n-k, k)` splits with constant `k`.",
        ],
        explanation: "Any constant fractional split preserves `Θ(n log n)` asymptotic complexity!",
      },
      {
        id: "qr-sort-qck-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "When does Quick Sort with **first-element pivot** hit its **`O(n^2)`** worst case?",
        options: ["Uniformly random array", "Already sorted (or reverse-sorted) array", "Array of 2 distinct alternating elements", "Prime-length arrays"],
        correctOptionIndex: 1,
        answer: "Already sorted (or reverse-sorted) array",
        optionExplanations: [
          "Incorrect — random arrays average `O(n log n)`.",
          "Correct — pivot is always the min/max, producing `(0, n-1)` splits every pass.",
          "Incorrect — depends on partition scheme, sorted input is the textbook case.",
          "Incorrect — unrelated.",
        ],
        explanation: "Always randomize pivot or pick median-of-three.",
      },
      {
        id: "qr-sort-qck-3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which partition variant solves an array where **all `n` elements are equal** in **`O(n)`** time?",
        options: ["Naive Lomuto", "Single-pivot edge", "3-Way (Dutch National Flag) Partition", "None"],
        correctOptionIndex: 2,
        answer: "3-Way (Dutch National Flag) Partition",
        optionExplanations: [
          "Incorrect — Lomuto hits `O(n^2)` on all equal keys!",
          "Incorrect — still quadratic.",
          "Correct — separates `< p`, `== p`, `> p` so equal keys are excluded from recursion completely.",
          "Incorrect — 3-way fixes it cleanly.",
        ],
        explanation: "One pass identifies the entire `== p` block, leaving empty left and right subarrays.",
      },
      {
        id: "qr-sort-qck-4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which properties describe standard **Quick Sort**?",
        options: ["Out-of-Place, Stable", "In-Place*, Unstable", "In-Place, Stable", "Adaptive, Stable"],
        correctOptionIndex: 1,
        answer: "In-Place*, Unstable",
        optionExplanations: [
          "Incorrect — describes Merge Sort.",
          "Correct — swaps inside the input array (`O(log n)` stack) and jumps equal keys across the pivot.",
          "Incorrect — Quick Sort is unstable.",
          "Incorrect — not adaptive.",
        ],
        explanation: "Fast in RAM due to cache locality despite being unstable.",
      },
      {
        id: "qr-sort-qck-5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How does C++ `std::sort` (**IntroSort**) eliminate Quick Sort's `O(n^2)` worst case?",
        options: [
          "Switches to Bubble Sort",
          "Switches to Heap Sort if recursion depth exceeds `~2 log_2(n)`",
          "Copies into a linked list",
          "Uses Counting Sort for strings",
        ],
        correctOptionIndex: 1,
        answer: "Switches to Heap Sort if recursion depth exceeds `~2 log_2(n)`",
        optionExplanations: [
          "Incorrect — Bubble Sort would still be `O(n^2)`.",
          "Correct — combines Quick Sort's RAM speed, Heap Sort's guaranteed `O(n log n)` bound, and Insertion Sort for tiny slices.",
          "Incorrect — wastes memory.",
          "Incorrect — unrelated.",
        ],
        explanation: "IntroSort guarantees `O(n log n)` worst case while staying fast and in-place!",
      },
    ],
  },
  {
    id: "sort-heap",
    title: "Heap Sort (`O(n)` Build-Heap, `O(1)` Aux Space, Guaranteed `O(n log n)` & Unstable)",
    difficulty: "Intermediate",
    estimatedReadMins: 10,
    subtopic: "Heap-Based Sort",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (40% DS + 30% Algos)" },
      { exam: "GATE", priority: "High", note: "O(n) build-heap & Heap Sort stability/space" },
      { exam: "RBI", priority: "High", note: "Guaranteed O(n log n) + O(1) space" },
      { exam: "TRE", priority: "High", note: "Core Heap MCQ" },
    ],
    syllabusTags: ["Heap Sort", "Max-Heap", "In-Place", "Unstable", "Build-Heap O(n)"],
    definition:
      "**Heap Sort** treats the array like a **binary tree (Max-Heap)** where the **biggest item always sits at index `0`**. Step 1 arranges the array into a Max-Heap (takes only **`O(n)`**). Step 2 repeatedly moves the top max item to the back, shrinks the heap by `1`, and fixes the top again.",
    whyItExists:
      "It is the **only classic comparison sort** that gives you **both** guaranteed **`O(n log n)` worst-case speed** AND **zero extra array (`O(1)` in-place)**.",
    visual: {
      title: "Heap Sort Array Indexing (0-Based Complete Binary Tree)",
      caption: "Zero pointers needed — parent/child formulas navigate directly inside `arr[]`.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "0 (root)", value: "90", highlight: "accent" },
          { index: "1 (2·0+1)", value: "50", highlight: "success" },
          { index: "2 (2·0+2)", value: "70", highlight: "success" },
          { index: "3", value: "20" },
          { index: "4", value: "10" },
          { index: "5", value: "30" },
        ],
        bracket: { from: 0, to: 5, label: "Parent(i) = (i-1)/2 · Left(i) = 2i+1 · Right(i) = 2i+2" },
      },
      components: [
        { label: "Why Build-Heap Is `O(n)`", desc: "Half the nodes are leaves (`0` work), `n/4` sift down `<=1` step, `n/8` sift down `<=2` steps → `Σ (n/2^{h+1})·h <= n = O(n)`!" },
        { label: "Properties", desc: "**In-Place**: **Yes (`O(1)`)** · **Stable**: **No** · **Adaptive**: No." },
      ],
      walkthroughSteps: [
        "Build Max-Heap from last internal node `i = floor(n/2) - 1` down to `0` (`O(n)` total).",
        "Swap `a[0]` (max) with `a[end]`; decrement `end`.",
        "Call `siftDown(0, end)` to restore Max-Heap invariant (`O(log n)`).",
        "Repeat `n - 1` times until sorted ascending!",
      ],
    },
    howItWorks:
      "Phase 1 takes `O(n)` (NOT `O(n log n)`!). Phase 2 runs `n - 1` extractions of `O(log n)` each → **`Θ(n log n)`** total. Even though Heap Sort beats Quick Sort in worst-case bounds, **Quick Sort is faster in practice** because Heap Sort's `i ↔ 2i+1` jumps cause frequent **CPU cache misses**!",
    keyDetails: [
      "**Ascending Sort** uses a **Max-Heap** (places max at end); **Descending Sort** uses a **Min-Heap**!",
      "**In-Place**: Yes (`O(1)` iterative) · **Stable**: **No** · **Adaptive**: **No**.",
      "**Last Non-Leaf Node** (0-based array of size `n`): **`floor(n/2) - 1`**.",
    ],
    complexity: {
      timeBest: "O(n log n) — distinct keys",
      timeAverage: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(1) auxiliary (iterative siftDown)",
    },
    examples: [
      {
        title: "Iterative Heap Sort Core (Java)",
        description: "Strictly `O(1)` auxiliary space with zero recursion frames.",
        language: "java",
        code: `static void siftDown(int[] a, int i, int size) {
    while (true) {
        int largest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < size && a[l] > a[largest]) largest = l;
        if (r < size && a[r] > a[largest]) largest = r;
        if (largest == i) break;
        int t = a[i]; a[i] = a[largest]; a[largest] = t;
        i = largest;
    }
}`,
        output: `Build-Heap: O(n) | Full Heap Sort: O(n log n) worst, O(1) space`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: **Bottom-up Build-Heap** takes **`O(n)`** (NOT `O(n log n)`!). Inserting `n` keys one-by-one takes `O(n log n)`.",
      "**MCQ Trap**: To sort **ascending**, Heap Sort uses a **Max-Heap**, NOT a Min-Heap!",
      "**MCQ Trap**: Heap Sort is **UNSTABLE** because swapping root with last element jumps duplicate keys.",
    ],
    relatedConceptIds: ["dsa-tree-heap", "dsa-tree-heapify", "dsa-tree-heap-sort"],
    quickRevision: [
      {
        id: "qr-sort-hp-1",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the time complexity of **bottom-up Build-Heap** (Floyd's heapify) on `n` elements?",
        options: ["`O(1)`", "`O(log n)`", "`O(n)`", "`O(n log n)`"],
        correctOptionIndex: 2,
        answer: "`O(n)`",
        optionExplanations: [
          "Incorrect — touches at least half the array.",
          "Incorrect — single siftDown is `O(log n)`.",
          "Correct — most nodes sit near the leaves with tiny height, converging to `O(n)`.",
          "Incorrect — `O(n log n)` is repeated insert OR full Heap Sort.",
        ],
        explanation: "Key exam distinction: `Build-Heap = O(n)`, `Heap Sort = O(n log n)`.",
      },
      {
        id: "qr-sort-hp-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which heap type does in-place **Heap Sort** build to produce **ascending** order?",
        options: ["Min-Heap", "Max-Heap", "AVL Tree", "Trie"],
        correctOptionIndex: 1,
        answer: "Max-Heap",
        optionExplanations: [
          "Incorrect — Min-Heap extracts smallest to the back (produces **descending** order).",
          "Correct — extracting max repeatedly places largest elements at indices `n-1, n-2, ..., 0`.",
          "Incorrect — not a heap.",
          "Incorrect — prefix tree.",
        ],
        explanation: "Max-Heap → ascending; Min-Heap → descending.",
      },
      {
        id: "qr-sort-hp-3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In a 0-based array of size `n = 11` representing a binary heap, what is the index of the **last non-leaf (internal) node**?",
        options: ["4", "5", "6", "10"],
        correctOptionIndex: 0,
        answer: "4",
        optionExplanations: [
          "Correct — `floor(11 / 2) - 1 = 5 - 1 = 4` (its left child is `2×4+1 = 9`, right is `10`).",
          "Incorrect — node `5` has left child `11` (out of bounds).",
          "Incorrect — leaf node.",
          "Incorrect — last leaf.",
        ],
        explanation: "Start bottom-up heapify at `floor(n/2) - 1` down to `0`.",
      },
      {
        id: "qr-sort-hp-4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why is **Quick Sort** typically faster than **Heap Sort** in practice despite having a worse `O(n^2)` theoretical bound?",
        options: [
          "Quick Sort is stable",
          "Quick Sort scans contiguous memory sequentially (far better CPU cache locality)",
          "Heap Sort requires `O(n)` auxiliary memory",
          "Heap Sort does `n^2` swaps",
        ],
        correctOptionIndex: 1,
        answer: "Quick Sort scans contiguous memory sequentially (far better CPU cache locality)",
        optionExplanations: [
          "Incorrect — neither is stable.",
          "Correct — Heap Sort jumps between `i` and `2i+1`, causing frequent cache misses.",
          "Incorrect — Heap Sort is `O(1)` aux space.",
          "Incorrect — Heap Sort does `O(n log n)` swaps.",
        ],
        explanation: "Cache locality dominates wall-clock runtime on modern CPUs.",
      },
      {
        id: "qr-sort-hp-5",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Is standard **Heap Sort** stable?",
        options: ["Yes", "No", "Only for Min-Heap", "Only when `n` is a power of 2"],
        correctOptionIndex: 1,
        answer: "No",
        optionExplanations: [
          "Incorrect — swapping root with last index jumps equal elements.",
          "Correct — long-distance swaps and tree sift-downs do not preserve original order of equal keys.",
          "Incorrect — Min-Heap is also unstable.",
          "Incorrect — unrelated to array size.",
        ],
        explanation: "Heap Sort = In-Place (`O(1)`), Guaranteed `O(n log n)`, Unstable.",
      },
    ],
  },
  {
    id: "sort-counting",
    title: "Counting Sort (Non-Comparison `O(n + k)`, Reverse Loop Stability & Out-of-Place)",
    difficulty: "Intermediate",
    estimatedReadMins: 8,
    subtopic: "Non-Comparison Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Beats Ω(n log n) lower bound, stability & space" },
      { exam: "RBI", priority: "Moderate", note: "Linear integer sorting" },
      { exam: "TRE", priority: "High", note: "Counting Sort complexity & stability" },
    ],
    syllabusTags: ["Counting Sort", "Non-Comparison", "Stable", "Out-of-Place", "O(n + k)"],
    definition:
      "**Counting Sort** skips comparing items altogether. Instead, it **counts how many times each number appears** (like tallying votes into boxes `0, 1, 2, ...`), computes where each value ends using a running total, and places items into a new output array **from right to left** so equal items keep their original order.",
    whyItExists:
      "Normal comparison sorts cannot beat `O(n log n)` in the worst case. When numbers fall inside a **small known range** (like exam marks `0–100` or ages `0–120`), Counting Sort finishes in **linear `O(n + k)` time**!",
    visual: {
      title: "Counting Sort 4-Step Pipeline (`O(n + k)`)",
      caption: "Reverse placement (`i = n-1` down to `0`) is what guarantees stability!",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "c1", title: "1. Count Freq", subtitle: "O(n)", items: ["count[a[i]]++", "array size k = max-min+1"], tone: "accent" },
          { id: "c2", title: "2. Prefix Sum", subtitle: "O(k)", items: ["count[v] += count[v-1]", "= ending pos of key v"], tone: "accent" },
          { id: "c3", title: "3. Reverse Fill", subtitle: "O(n) · STABLE!", items: ["for i = n-1 down to 0", "out[--count[a[i]]] = a[i]"], tone: "success" },
          { id: "c4", title: "4. Copy Back", subtitle: "O(n)", items: ["Total time: O(n + k)", "Out-of-place: O(n + k)"], tone: "warn" },
        ],
        links: [
          { from: "c1", to: "c2", label: "cumulate" },
          { from: "c2", to: "c3", label: "right->left" },
          { from: "c3", to: "c4", label: "copy" },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: **No!** (`O(n + k)` aux) · **Stable**: **Yes** (reverse fill!) · **Adaptive**: No · **Comparison-Based**: **No!**" },
        { label: "Offset Trick for Negatives", desc: "Shift keys by `-min` (`count[x - min]++`) to handle negative integers cleanly." },
      ],
      walkthroughSteps: [
        "Find `min`, `max` → range `k = max - min + 1`.",
        "Build frequency histogram `count[k]`.",
        "Convert `count` to running prefix sums.",
        "Traverse input **right-to-left** placing each item into `out[--count[a[i] - min]]` (preserves stability for Radix Sort!).",
      ],
    },
    howItWorks:
      "If `k` is huge (e.g., sorting `100` integers between `0` and `10^9`), `count[10^9]` wastes gigabytes of RAM — Counting Sort becomes unusable! Its sweet spot is **`k = O(n)`** (`O(n)` time & space). It serves directly as the stable inner digit sorter inside **LSD Radix Sort**.",
    keyDetails: [
      "**Breaks `Ω(n log n)`** because it NEVER compares two input elements (`a[i] < a[j]`).",
      "**Looping `i = 0 → n-1` in Step 3** still sorts numbers, **but breaks stability** (fatal inside Radix Sort!).",
      "**Out-of-Place**: Requires `count[k]` + `output[n]` (`O(n + k)` aux space).",
    ],
    complexity: {
      timeBest: "O(n + k)",
      timeAverage: "O(n + k)",
      timeWorst: "O(n + k)",
      space: "O(n + k) auxiliary (out-of-place)",
    },
    examples: [
      {
        title: "Stable Counting Sort Supporting Negative Keys (Python)",
        description: "Subtracting `mn` shifts any bounded integer range cleanly to `0..k-1`.",
        language: "python",
        code: `def counting_sort(arr):
    if not arr:
        return []
    mn, mx = min(arr), max(arr)
    k = mx - mn + 1
    count = [0] * k
    for x in arr:
        count[x - mn] += 1
    for i in range(1, k):
        count[i] += count[i - 1]
    out = [0] * len(arr)
    for x in reversed(arr):  # reverse -> STABLE!
        count[x - mn] -= 1
        out[count[x - mn]] = x
    return out`,
        output: `counting_sort([4, -1, 2, 4, 0]) -> [-1, 0, 2, 4, 4]`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: Why isn't Counting Sort a contradiction to the `Ω(n log n)` lower bound? Because `Ω(n log n)` applies **ONLY to comparison-based** sorts!",
      "**MCQ Trap**: When sorting `n = 1000` arbitrary 64-bit integers (`k ≈ 2^64`), Counting Sort is **impractical** due to `O(k)` memory.",
      "**MCQ Pattern**: Stable Counting Sort loops **right-to-left (`n-1` down to `0`)** during output placement.",
    ],
    relatedConceptIds: ["sort-radix", "sort-stable-vs-unstable", "sort-in-place-vs-out-of-place"],
    quickRevision: [
      {
        id: "qr-sort-cnt-1",
        type: "Technical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why can **Counting Sort** achieve **`O(n + k)`** time, beating the `Ω(n log n)` lower bound?",
        options: [
          "It uses multi-threading",
          "It is NOT comparison-based (uses key values as array indices)",
          "It skips duplicates",
          "It runs in place",
        ],
        correctOptionIndex: 1,
        answer: "It is NOT comparison-based (uses key values as array indices)",
        optionExplanations: [
          "Incorrect — single-threaded.",
          "Correct — the decision-tree lower bound `Ω(n log n)` governs comparison sorts only.",
          "Incorrect — outputs every duplicate.",
          "Incorrect — it is out-of-place.",
        ],
        explanation: "Direct integer indexing avoids pairwise element comparisons.",
      },
      {
        id: "qr-sort-cnt-2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In **Counting Sort**, why do we iterate the input array **from `n - 1` down to `0`** when filling `output[]`?",
        options: [
          "To sort in descending order",
          "To save half the memory",
          "To preserve stability (later equal keys take later output slots)",
          "To avoid prefix sums",
        ],
        correctOptionIndex: 2,
        answer: "To preserve stability (later equal keys take later output slots)",
        optionExplanations: [
          "Incorrect — still ascending.",
          "Incorrect — same memory.",
          "Correct — decrementing prefix counts right-to-left keeps equal keys in their original order.",
          "Incorrect — prefix sums are still used.",
        ],
        explanation: "Reversing this loop destroys stability and breaks LSD Radix Sort.",
      },
      {
        id: "qr-sort-cnt-3",
        type: "Scenario",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "For which input is **Counting Sort** the worst choice?",
        options: [
          "1 million student exam scores in `0..100`",
          "500 ASCII bytes in `0..255`",
          "50 random integers ranging from `0` to `10^12`",
          "Ages of 10 million citizens in `0..120`",
        ],
        correctOptionIndex: 2,
        answer: "50 random integers ranging from `0` to `10^12`",
        optionExplanations: [
          "Incorrect — `k = 101 << n`, ideal!",
          "Incorrect — `k = 256`, tiny and fast.",
          "Correct — `k = 10^12` blows up RAM and runtime (`O(n + k)`).",
          "Incorrect — `k = 121`, ideal!",
        ],
        explanation: "Counting Sort needs `k = O(n)` to stay efficient.",
      },
      {
        id: "qr-sort-cnt-4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which properties describe standard **Counting Sort**?",
        options: ["In-Place, Stable", "Out-of-Place, Stable", "In-Place, Unstable", "Out-of-Place, Adaptive"],
        correctOptionIndex: 1,
        answer: "Out-of-Place, Stable",
        optionExplanations: [
          "Incorrect — uses `O(n + k)` extra memory.",
          "Correct — out-of-place (`count[k]` + `out[n]`), stable (reverse fill), non-adaptive.",
          "Incorrect — neither.",
          "Incorrect — not adaptive.",
        ],
        explanation: "Out-of-place `O(n + k)`, stable, non-comparison, non-adaptive.",
      },
      {
        id: "qr-sort-cnt-5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the auxiliary space complexity of Counting Sort for `n` items with range `k = max - min + 1`?",
        options: ["`O(1)`", "`O(log n)`", "`O(n + k)`", "`O(n · k)`"],
        correctOptionIndex: 2,
        answer: "`O(n + k)`",
        optionExplanations: [
          "Incorrect — needs extra arrays.",
          "Incorrect — no recursion.",
          "Correct — `count[k]` + `output[n]` = `O(n + k)`.",
          "Incorrect — additive, not multiplicative.",
        ],
        explanation: "Both time and auxiliary space are `O(n + k)`.",
      },
    ],
  },
  {
    id: "sort-radix",
    title: "Radix Sort (LSD vs MSD, `O(d(n + b))`, Mandatory Stable Inner Sort & Out-of-Place)",
    difficulty: "Intermediate",
    estimatedReadMins: 8,
    subtopic: "Non-Comparison Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Stable inner sort rule & complexity" },
      { exam: "RBI", priority: "Moderate", note: "Non-comparison sorting" },
      { exam: "TRE", priority: "High", note: "Radix digit-pass trace" },
    ],
    syllabusTags: ["Radix Sort", "LSD", "Stable", "Out-of-Place", "Non-Comparison"],
    definition:
      "**Radix Sort** sorts numbers **one digit at a time** — usually starting from the **rightmost digit (1s)**, then **10s**, then **100s** (called **LSD**). Each pass uses a **stable** helper sort (usually Counting Sort) so earlier digit sorting is never messed up.",
    whyItExists:
      "Counting Sort wastes huge memory when numbers go up to millions or billions. Radix Sort solves that by sorting just `10` digits (`0–9`) at a time in a few quick linear passes (**`O(d · (n + b))`**).",
    workedExample: {
      title: "LSD Pass-by-Pass Trace on `[170, 45, 75, 90, 802, 24, 2, 66]`",
      scenario: "Run stable Counting Sort on units digit (`1s`), tens (`10s`), then hundreds (`100s`).",
      expectedOutcome:
        "Pass 1 (1s): `[170, 90, 802, 2, 24, 45, 75, 66]` → Pass 2 (10s): `[802, 2, 24, 45, 66, 170, 75, 90]` (`802` stays before `2`!) → Pass 3 (100s): **`[2, 24, 45, 66, 75, 90, 170, 802]`**!",
    },
    visual: {
      title: "LSD Radix Sort Pipeline — `d` Stable Counting Passes (Base `b`)",
      caption: "Stability in Pass `t` keeps ties sorted by earlier digits `0..t-1`!",
      spec: {
        kind: "state-steps",
        steps: [
          { stepTitle: "Input", cells: [{ label: "329" }, { label: "457" }, { label: "657" }, { label: "839" }, { label: "436" }] },
          { stepTitle: "Pass 1 (1s digit)", cells: [{ label: "436" }, { label: "457", highlight: "accent" }, { label: "657", highlight: "success" }, { label: "329" }, { label: "839" }] },
          { stepTitle: "Pass 2 (10s digit — ties kept!)", cells: [{ label: "329" }, { label: "436" }, { label: "839" }, { label: "457", highlight: "accent" }, { label: "657", highlight: "success" }] },
          { stepTitle: "Pass 3 (100s digit — SORTED!)", cells: [{ label: "329", highlight: "success" }, { label: "436", highlight: "success" }, { label: "457", highlight: "success" }, { label: "657", highlight: "success" }, { label: "839", highlight: "success" }] },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: **No!** (`O(n + b)`) · **Stable**: **Yes** · **Adaptive**: No · **Non-Comparison**: Yes." },
        { label: "Choice of Base `b`", desc: "Choosing `b = n` (or `b = 256` bytes for 32/64-bit ints) cuts passes `d = log_b(M)` cleanly!" },
      ],
      walkthroughSteps: [
        "Set `exp = 1` (units place).",
        "While `maxVal / exp > 0`: run **stable** Counting Sort keyed on `(x / exp) % b`.",
        "Multiply `exp *= b` and repeat for `d` digits total.",
      ],
    },
    howItWorks:
      "Total passes = `d = ⌊log_b(maxVal)⌋ + 1`. Each pass is `O(n + b)`, giving **`O(d · (n + b))`** time and **`O(n + b)`** auxiliary space. **Crucial correctness proof**: after sorting on digit `t`, any two numbers with the same digit `t` preserve their relative order from passes `0..t-1` **ONLY if the inner sort is stable**!",
    keyDetails: [
      "**In-Place**: **No** (`O(n + b)` aux) · **Stable**: **Yes** · **Adaptive**: **No**.",
      "**Choosing Base `b = 2^8 = 256`**: Sorts 32-bit unsigned ints in just **`4` passes** (`O(4n)`)!",
      "**Handling Negatives**: Split into negatives & non-negatives (or flip the sign bit for IEEE/two's-complement byte-radix sorts).",
    ],
    complexity: {
      timeBest: "O(d · (n + b))",
      timeAverage: "O(d · (n + b))",
      timeWorst: "O(d · (n + b))",
      space: "O(n + b) auxiliary (out-of-place)",
    },
    examples: [
      {
        title: "LSD Radix Sort Base 10 (Python)",
        description: "Calls stable Counting Sort once per decimal digit.",
        language: "python",
        code: `def radix_sort(arr):
    if not arr:
        return []
    mx, exp, out = max(arr), 1, list(arr)
    while mx // exp > 0:
        cnt = [0] * 10
        nxt = [0] * len(out)
        for x in out:
            cnt[(x // exp) % 10] += 1
        for i in range(1, 10):
            cnt[i] += cnt[i - 1]
        for x in reversed(out):  # MUST be stable!
            d = (x // exp) % 10
            cnt[d] -= 1
            nxt[cnt[d]] = x
        out, exp = nxt, exp * 10
    return out`,
        output: `radix_sort([170, 45, 75, 90, 802, 24, 2, 66]) -> [2, 24, 45, 66, 75, 90, 170, 802]`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: Can Quick Sort or Heap Sort be used as the inner digit sort of LSD Radix Sort? **NO** — both are **unstable**!",
      "**MCQ Trap**: Time complexity is **`O(d · (n + b))`**, NOT simply `O(n)` unless `d` and `b` are bounded constants!",
      "**MCQ Pattern**: For `n` integers in range `[0, n^c - 1]` using base `b = n`, `d = c`, so Radix Sort runs in **`O(c · n) = O(n)`**!",
    ],
    relatedConceptIds: ["sort-counting", "sort-stable-vs-unstable", "sebi-algo-sorting-complete"],
    quickRevision: [
      {
        id: "qr-sort-rdx-1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What property MUST the inner digit-sorting subroutine of **LSD Radix Sort** satisfy for correctness?",
        options: ["In-place", "Adaptive", "Stable", "Comparison-based"],
        correctOptionIndex: 2,
        answer: "Stable",
        optionExplanations: [
          "Incorrect — Counting Sort is out-of-place and works perfectly.",
          "Incorrect — adaptiveness is unnecessary.",
          "Correct — stability preserves the order established by less-significant digits on ties.",
          "Incorrect — Counting Sort is non-comparison.",
        ],
        explanation: "Using an unstable inner sort (like Quick Sort) corrupts output on equal higher digits.",
      },
      {
        id: "qr-sort-rdx-2",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "You sort `n` integers in `[0, n^3 - 1]` using LSD Radix Sort with base `b = n`. What is the runtime?",
        options: ["`O(n)`", "`O(n log n)`", "`O(n^2)`", "`O(n^3)`"],
        correctOptionIndex: 0,
        answer: "`O(n)`",
        optionExplanations: [
          "Correct — `d = 3` digits in base `n`, so `O(3 · (n + n)) = O(n)`!",
          "Incorrect — fixed 3 passes, not `log n`.",
          "Incorrect — linear, not quadratic.",
          "Incorrect — that's the key range, not runtime.",
        ],
        explanation: "GATE classic formula: base `b = n` gives `O(d · n)` where `d = log_n(n^3) = 3`.",
      },
      {
        id: "qr-sort-rdx-3",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "After Pass 1 (units digit) of LSD Radix Sort on `[42, 19, 31, 22, 11]`, what is the array?",
        options: ["`[11, 19, 22, 31, 42]`", "`[31, 11, 42, 22, 19]`", "`[11, 22, 31, 42, 19]`", "`[19, 22, 42, 11, 31]`"],
        correctOptionIndex: 1,
        answer: "`[31, 11, 42, 22, 19]`",
        optionExplanations: [
          "Incorrect — sorted by tens digit.",
          "Correct — units `1`: `31` before `11`; units `2`: `42` before `22`; units `9`: `19` (stability keeps input order!).",
          "Incorrect — reordered `31/11` and `42/22`.",
          "Incorrect — descending units.",
        ],
        explanation: "Units digits are `1, 1, 2, 2, 9`, keeping original order within each tie.",
      },
      {
        id: "qr-sort-rdx-4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which properties describe standard LSD **Radix Sort**?",
        options: ["In-Place, Unstable", "Out-of-Place, Stable", "In-Place, Stable", "Out-of-Place, Adaptive"],
        correctOptionIndex: 1,
        answer: "Out-of-Place, Stable",
        optionExplanations: [
          "Incorrect — uses `O(n + b)` extra arrays and is stable.",
          "Correct — out-of-place (`O(n + b)`), stable, non-adaptive, non-comparison.",
          "Incorrect — not in-place.",
          "Incorrect — not adaptive.",
        ],
        explanation: "Radix Sort inherits stability and out-of-place memory from Counting Sort.",
      },
      {
        id: "qr-sort-rdx-5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many passes does Radix Sort with base `b = 256` (1 byte) take to sort 32-bit unsigned integers?",
        options: ["1", "4", "8", "32"],
        correctOptionIndex: 1,
        answer: "4",
        optionExplanations: [
          "Incorrect — `256` is only 8 bits.",
          "Correct — `32 bits / 8 bits per pass = 4` passes!",
          "Incorrect — 8 passes for 4-bit hex digits.",
          "Incorrect — 32 passes for binary base `b = 2`.",
        ],
        explanation: "Byte-wise Radix Sort (`b = 256`) sorts 32-bit keys in just 4 linear passes.",
      },
    ],
  },
];
