import { CoreCSConcept } from "@/types/core-cs";

/**
 * Dedicated Sorting Mastery — Part 1 (Properties + Bubble + Selection)
 * Explicit standalone concept pages for In-Place vs Out-of-Place, Stable vs Unstable,
 * Adaptive / Internal / External / Online vs Offline, Bubble Sort & Selection Sort.
 * Every concept uses CoreCSRevisionType strictly ("Conceptual" | "Technical" | "Comparison" | "Output-Based" | "Scenario" | "Numerical" | "Code-Tracing").
 */
export const SEBI_SORTING_PART1_CONCEPTS: CoreCSConcept[] = [
  {
    id: "sort-in-place-vs-out-of-place",
    title: "In-Place vs Out-of-Place Sorting (Memory Rules, Call-Stack Trap & All 8 Algorithms)",
    difficulty: "Beginner",
    estimatedReadMins: 10,
    subtopic: "Sorting Properties",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos) — direct property MCQ" },
      { exam: "GATE", priority: "High", note: "O(1) vs O(log n) vs O(n) auxiliary space trap" },
      { exam: "RBI", priority: "High", note: "Common classification MCQ" },
      { exam: "TRE", priority: "High", note: "Frequently asked sorting property" },
    ],
    syllabusTags: ["In-Place Sorting", "Out-of-Place Sorting", "Auxiliary Space", "Phase I 10%", "Phase II 30%"],
    definition:
      "**In-place sorting** rearranges items directly inside the **same original array**, using only a tiny constant amount of extra memory (**`O(1)`** — just a few helper variables like `temp` or `i`). **Out-of-place sorting** creates a **separate extra array** (**`O(n)`** or **`O(n + k)`**) to help sort the data.",
    whyItExists:
      "Imagine rearranging books on a single shelf. In-place sorting swaps books on the same shelf without needing a second table. Out-of-place sorting needs a second empty table of the same size — fine for small lists, wasteful when sorting millions of records or running on small-memory devices.",
    workedExample: {
      title: "Why Array Merge Sort Is Out-of-Place While Heap Sort Is In-Place",
      scenario: "Sort an array of `100,000,000` 64-bit integers (`800 MB`).",
      expectedOutcome:
        "Standard array **Merge Sort** allocates an `800 MB` temp buffer (**total `1.6 GB`**, **out-of-place** `O(n)` aux space). **Heap Sort** builds the Max-Heap inside the same `800 MB` array using only `3` index vars (**`O(1)` aux space**, **strictly in-place**!).",
    },
    visual: {
      title: "In-Place (`O(1)` Aux Space) vs Out-of-Place (`O(n)` Aux Space)",
      caption: "Count ONLY extra working memory allocated beyond the input array.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "ip", title: "Strictly In-Place · O(1)", subtitle: "No extra array", items: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Heap Sort (iterative)"], tone: "success" },
          { id: "ipr", title: "In-Place (Relaxed) · O(log n)", subtitle: "Call stack only", items: ["Quick Sort (avg / tail-opt)", "O(n) stack if naive worst case!"], tone: "accent" },
          { id: "oop", title: "Out-of-Place · O(n) / O(n+k)", subtitle: "Extra buffer required", items: ["Merge Sort (arrays: O(n))", "Counting Sort: O(n + k)", "Radix Sort: O(n + b)"], tone: "warn" },
        ],
        links: [
          { from: "ip", to: "ipr", label: "recursion" },
          { from: "ipr", to: "oop", label: "temp array" },
        ],
      },
      components: [
        { label: "Auxiliary Space", desc: "Extra memory created by the algorithm **excluding** the input array itself (includes temp arrays AND recursion call-stack frames)." },
        { label: "Linked-List Exception", desc: "Merge Sort on a **singly linked list** rearranges `next` pointers only — no `O(n)` copy buffer (just `O(log n)` recursion stack, or `O(1)` bottom-up)!" },
      ],
      walkthroughSteps: [
        "Ask: does the algorithm allocate a new array of size `n` (or `k` buckets)? If yes → **Out-of-Place**.",
        "If no extra array is allocated, check recursion depth: `0` recursion (or `O(1)` tail loop) → **Strictly In-Place `O(1)`**.",
        "For **Quick Sort**, tail-call elimination + recursing on the smaller side bounds stack to **`O(log n)`** (textbooks still classify Quick Sort as **in-place**!).",
        "Note: **Selection, Bubble, Insertion, and Heap Sort** are unconditionally `O(1)` auxiliary space!",
      ],
    },
    howItWorks:
      "1. **Total Space vs Auxiliary Space**: Total space includes the `n`-element input; **auxiliary space** counts only extra scratch memory + call stack.\n2. **Three Classifications in Exams**:\n   - **Strictly In-Place (`O(1)` aux)**: Bubble, Selection, Insertion, Shell, Iterative Heap Sort (`buildHeap` + `siftDown` iterative).\n   - **In-Place by Swap / `O(log n)` Stack**: Quick Sort — swaps happen inside the original array, only partition bounds sit on the recursion stack (`O(log n)` avg; **`O(n)` worst** if unoptimized!).\n   - **Out-of-Place (`O(n)` / `O(n+k)`)**: Array Merge Sort (needs temp merge buffer), Counting Sort (needs `count[k]` + `output[n]`), Radix Sort (`output[n]` + `count[b]`), Bucket Sort (`O(n + b)`).\n3. **Can Merge Sort Be Made In-Place?**: Practical array Merge Sort is **NOT** in-place. Theoretical in-place merge exists (block swapping), but its overhead and complexity stop production libraries from using it (except TimSort's tiny `O(n/2)` buffer).",
    keyDetails: [
      "**Most Tested MCQ Pair**: **Heap Sort** is **strictly in-place `O(1)`**; **Merge Sort** is **out-of-place `O(n)`**; **Quick Sort** is **commonly called in-place** (`O(log n)` stack, swaps inside input).",
      "**Recursive Heap Sort Trap**: If `heapify()` is written recursively, call stack is `O(log n)`; iterative `heapify()` keeps it strictly **`O(1)`**.",
      "**Bottom-Up Linked-List Merge Sort**: `O(1)` extra pointer space, `O(n log n)` time, AND stable!",
      "**Bucket / Counting / Radix**: All three non-comparison linear sorts are **OUT-of-PLACE**.",
    ],
    comparisonTable: {
      title: "In-Place vs Out-of-Place Classification — All 8 Sorting Algorithms",
      headers: ["Algorithm", "Auxiliary Space", "Classification", "Why?"],
      rows: [
        ["Bubble Sort", "`O(1)`", "**In-Place**", "Only adjacent swaps + 1 temp var + flag"],
        ["Selection Sort", "`O(1)`", "**In-Place**", "Only `minIdx` + 1 swap per pass"],
        ["Insertion Sort", "`O(1)`", "**In-Place**", "Shifts elements inside input using 1 `key` var"],
        ["Heap Sort (iterative)", "`O(1)`", "**In-Place**", "Array doubles as implicit complete binary tree"],
        ["Quick Sort", "`O(log n)` avg / `O(n)` worst stack", "**In-Place*** (swaps in array)", "No temp array; only recursion frames"],
        ["Merge Sort (array)", "`O(n)`", "**Out-of-Place**", "Merge step needs auxiliary left/right buffer"],
        ["Counting Sort", "`O(n + k)`", "**Out-of-Place**", "Needs `count[k]` + `output[n]` arrays"],
        ["Radix Sort (LSD)", "`O(n + b)`", "**Out-of-Place**", "Calls stable Counting Sort per digit"],
      ],
    },
    examples: [
      {
        title: "In-Place Swap (`O(1)`) vs Out-of-Place Merge Buffer (`O(n)`)",
        description: "Spot extra `new int[...]` allocation immediately to classify any snippet.",
        language: "java",
        code: `// IN-PLACE: Bubble / Selection / Insertion / Heap swap inside arr[]
int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; // O(1) extra space

// OUT-OF-PLACE: Merge Sort allocates temporary buffer of size (r - l + 1)
int[] temp = new int[r - l + 1]; // O(n) extra space at top merge level!`,
        output: `In-place: O(1) aux space | Merge array: O(n) aux space`,
      },
    ],
    prosCons: {
      advantages: ["In-place sorts save RAM and improve CPU cache locality."],
      disadvantages: ["In-place comparison sorts (`Selection`, `Quick`, `Heap`) are generally **unstable** (except `Bubble` and `Insertion`!)."],
      useCases: ["Use **Heap Sort** for guaranteed `O(n log n)` + `O(1)` aux space; **Merge Sort** when RAM is available and stability matters."],
    },
    examPoints: [
      "**MCQ Trap**: If asked *'Which of the following is NOT an in-place sorting algorithm?'* among `{Bubble, Insertion, Heap, Merge}` → pick **Merge Sort**!",
      "**MCQ Trap**: If asked *'Which algorithm is in-place in terms of array swaps yet uses `O(log n)` recursion stack?'* → **Quick Sort**.",
      "**MCQ Trap**: Counting Sort & Radix Sort are **out-of-place**, even though they run in linear time.",
      "**Golden Rule**: In-place + Stable + `O(n log n)` worst case does **NOT** belong to any single standard textbook sort (`Bubble`/`Insertion` are `O(n^2)`; `Merge` is `O(n)` space; `Quick`/`Heap` are unstable).",
    ],
    relatedConceptIds: ["sort-stable-vs-unstable", "sort-adaptive-internal-external", "sebi-algo-sorting-complete"],
    quickRevision: [
      {
        id: "qr-sort-ip-1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which of the following sorting algorithms is **NOT** in-place in its standard array implementation?",
        options: ["Insertion Sort", "Selection Sort", "Heap Sort", "Merge Sort"],
        correctOptionIndex: 3,
        answer: "Merge Sort",
        optionExplanations: [
          "Incorrect — Insertion Sort shifts in place with `O(1)` extra space.",
          "Incorrect — Selection Sort swaps in place with `O(1)` extra space.",
          "Incorrect — Heap Sort rearranges the input array directly (`O(1)` iterative).",
          "Correct — standard array Merge Sort allocates an `O(n)` temporary array during merging.",
        ],
        explanation: "Merge Sort, Counting Sort, and Radix Sort are the classic out-of-place sorts.",
      },
      {
        id: "qr-sort-ip-2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does **auxiliary space** measure when classifying a sorting algorithm as in-place?",
        options: [
          "Total RAM including the input array",
          "Extra working memory and call-stack space used beyond the input array",
          "Disk space only",
          "Number of swaps executed",
        ],
        correctOptionIndex: 1,
        answer: "Extra working memory and call-stack space used beyond the input array",
        optionExplanations: [
          "Incorrect — every algorithm holds the input array (`Ω(n)` total space).",
          "Correct — auxiliary space excludes the input itself.",
          "Incorrect — applies to RAM and stack.",
          "Incorrect — swaps measure writes/time, not space.",
        ],
        explanation: "Always distinguish total space from auxiliary space in GATE and SEBI MCQs.",
      },
      {
        id: "qr-sort-ip-3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the **worst-case** recursion-stack space of **naive recursive Quick Sort** (without tail-call optimization to the larger partition)?",
        options: ["`O(1)`", "`O(log n)`", "`O(n)`", "`O(n log n)`"],
        correctOptionIndex: 2,
        answer: "`O(n)`",
        optionExplanations: [
          "Incorrect — recursion frames occupy stack memory.",
          "Incorrect — `O(log n)` is average case (or guaranteed only with smaller-side recursion + tail call).",
          "Correct — skewed `1` vs `n-1` partitions create depth `n` call frames.",
          "Incorrect — never exceeds `n` frames.",
        ],
        explanation: "Recursing on the smaller subarray first and looping on the larger guarantees `O(log n)` stack depth.",
      },
      {
        id: "qr-sort-ip-4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which algorithm is **both** strictly in-place (`O(1)` iterative) **and** guaranteed `O(n log n)` in the worst case?",
        options: ["Merge Sort", "Quick Sort", "Heap Sort", "Counting Sort"],
        correctOptionIndex: 2,
        answer: "Heap Sort",
        optionExplanations: [
          "Incorrect — Merge Sort needs `O(n)` space.",
          "Incorrect — Quick Sort is `O(n^2)` worst case.",
          "Correct — Heap Sort runs in `O(n log n)` worst case inside the input array (`O(1)` aux space).",
          "Incorrect — Counting Sort needs `O(n + k)` space.",
        ],
        explanation: "Its trade-off is being unstable and having poorer CPU cache locality than Quick Sort.",
      },
      {
        id: "qr-sort-ip-5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "On which data structure can **Merge Sort** sort in `O(n log n)` time **without** allocating an `O(n)` auxiliary array?",
        options: ["Contiguous static array", "Singly Linked List", "Hash table", "Bitset"],
        correctOptionIndex: 1,
        answer: "Singly Linked List",
        optionExplanations: [
          "Incorrect — arrays need buffer space to merge cleanly.",
          "Correct — merging linked lists simply rewires `next` pointers in `O(1)` extra node space (`O(log n)` stack, or `O(1)` bottom-up).",
          "Incorrect — hash tables are unordered.",
          "Incorrect — unrelated.",
        ],
        explanation: "Linked-list Merge Sort is stable, `O(n log n)` worst case, and needs no extra data buffer.",
      },
    ],
  },
  {
    id: "sort-stable-vs-unstable",
    title: "Stable vs Unstable Sorting (Equal-Key Order, Why Algorithms Lose Stability & Radix Dependency)",
    difficulty: "Beginner",
    estimatedReadMins: 10,
    subtopic: "Sorting Properties",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos) — direct MCQ" },
      { exam: "GATE", priority: "High", note: "Identifying stable sorts & tie-breaking" },
      { exam: "RBI", priority: "High", note: "Frequent conceptual question" },
      { exam: "TRE", priority: "High", note: "Core sorting property" },
    ],
    syllabusTags: ["Stable Sorting", "Unstable Sorting", "Tie-Breaking", "Radix Sort", "Phase I 10%", "Phase II 30%"],
    definition:
      "A sort is **stable** when two items with the **same value** stay in the **same order they started in**. Think of two students who both scored `80`: `Anil` listed before `Deepak`. A stable sort keeps `Anil` before `Deepak`. An **unstable** sort may swap them.",
    whyItExists:
      "Real apps sort by more than one column — for example, sort by **Name** first, then by **Department**. A stable sort keeps everyone inside each department sorted by name instead of scrambling them. **Radix Sort** also completely depends on stability to produce the right answer.",
    workedExample: {
      title: "Preserving Secondary Sort Order: `(dept, name)`",
      scenario: "Input already sorted by name: `[ (IT, 'Anil'), (HR, 'Bina'), (IT, 'Deepak') ]`. Sort by `dept`.",
      expectedOutcome:
        "**Stable Sort** output: `[ (HR, 'Bina'), (IT, 'Anil'), (IT, 'Deepak') ]` — `'Anil'` stays before `'Deepak'`. **Unstable Sort** might output `[ (HR, 'Bina'), (IT, 'Deepak'), (IT, 'Anil') ]` — destroying alphabetical order within `IT`!",
    },
    visual: {
      title: "Equal Keys `(5_a, 5_b)` — Stable Keeps Order, Unstable May Flip It",
      caption: "Stability only matters when records carry satellite data or duplicate keys are distinguishable.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "Input (5_a before 5_b)",
            cells: [
              { label: "5_a", highlight: "accent" },
              { label: "3" },
              { label: "5_b", highlight: "success" },
              { label: "1" },
            ],
          },
          {
            stepTitle: "Stable Sort Output (Bubble / Insertion / Merge / Counting / Radix)",
            statusNote: "5_a ALWAYS remains before 5_b!",
            cells: [
              { label: "1" },
              { label: "3" },
              { label: "5_a", highlight: "accent" },
              { label: "5_b", highlight: "success" },
            ],
          },
          {
            stepTitle: "Unstable Sort Output (Selection / Quick / Heap)",
            statusNote: "Long-range swap jumped 5_a past 5_b!",
            cells: [
              { label: "1" },
              { label: "3" },
              { label: "5_b", highlight: "warn" },
              { label: "5_a", highlight: "error" },
            ],
          },
        ],
      },
      components: [
        { label: "STABLE (5 Classics)", desc: "`Bubble Sort`, `Insertion Sort`, `Merge Sort`, `Counting Sort`, `Radix Sort` (plus `TimSort` & `Bucket Sort` when inner sort is stable)." },
        { label: "UNSTABLE (3 Classics)", desc: "`Selection Sort`, `Quick Sort`, `Heap Sort` (plus `Shell Sort`)." },
      ],
      walkthroughSteps: [
        "Trace **Selection Sort** on `[5_a, 5_b, 1]`: Pass 1 swaps `5_a` with `1` → `[1, 5_b, 5_a]`! **Order flipped!**",
        "Check **Bubble Sort** (`if a[j] > a[j+1]`, strict `>`): equal elements never swap → **Stable**!",
        "Check **Merge Sort** (`if left[i] <= right[j]`, `<=`): ties always pick from the left half first → **Stable**!",
        "Check **Quick Sort** & **Heap Sort**: non-adjacent swaps across pivot / tree jump equal keys over each other → **Unstable**!",
      ],
    },
    howItWorks:
      "1. **Easy Stability Rule — Watch the Comparison Sign**:\n   - Bubble Sort: `a[j] > a[j+1]` (strict `>`) → **Stable**. Changing to `>=` breaks stability!\n   - Insertion Sort: `a[j] > key` (strict `>`) → **Stable**. Changing to `>=` breaks stability!\n   - Merge Sort: `L[i] <= R[j]` (`<=`) → **Stable**. Changing to `<` breaks stability!\n   - Counting Sort: place elements **right-to-left (`i = n-1` down to `0`)** → **Stable**. Looping left-to-right reverses equal keys!\n2. **Why Selection, Quick & Heap Are Unstable**: They perform **long-distance swaps** that jump one equal key across another copy of the same key.\n3. **Can Any Unstable Sort Be Forced Stable?**: YES — attach the **original index `i`** to each key as a tie-breaker `(key, origIndex)` (costs `O(n)` extra memory), turning comparisons into lexicographical pairs!",
    keyDetails: [
      "**Mnemonic**: **\"B-I-M-C-R are Stable\"** (`Bubble`, `Insertion`, `Merge`, `Counting`, `Radix`); **\"Q-H-S are Unstable\"** (`Quick`, `Heap`, `Selection`, plus `Shell`).",
      "**Counterexample for Selection Sort**: `[4_a, 4_b, 2]` → Pass 1 swaps `4_a` (idx 0) with `2` (idx 2) → `[2, 4_b, 4_a]` (**unstable!**).",
      "**Why Java Uses TimSort for Objects & Dual-Pivot QuickSort for Primitives**: Primitive `int`s have no satellite fields (`5 == 5` are indistinguishable), so Java uses faster **unstable** QuickSort; `Object[]` records DO have satellite fields, so Java guarantees **stable** TimSort!",
      "**Making Selection Sort Stable**: Instead of swapping `minIdx` with `i`, **shift** `[i..minIdx-1]` right by 1 and insert `min` at `i` (keeps stability, costs `O(n^2)` writes).",
    ],
    comparisonTable: {
      title: "Stability Across All 8 Algorithms — Exact Rule & How to Break It",
      headers: ["Algorithm", "Default Stable?", "Exact Reason / Line That Controls Stability"],
      rows: [
        ["Bubble Sort", "**Yes**", "Swaps adjacent only when `a[j] > a[j+1]` (strict `>`)"],
        ["Insertion Sort", "**Yes**", "Shifts only while `a[j] > key` (strict `>`)"],
        ["Merge Sort", "**Yes**", "Takes left element on tie: `L[i] <= R[j]`"],
        ["Counting Sort", "**Yes**", "Fills output **right-to-left** (`i = n-1 → 0`)"],
        ["Radix Sort (LSD)", "**Yes**", "Uses stable Counting Sort per digit"],
        ["Selection Sort", "**No**", "`[4_a, 4_b, 2]` swaps `4_a` past `4_b`"],
        ["Quick Sort", "**No**", "Partition swaps elements across long distances"],
        ["Heap Sort", "**No**", "Root-to-last swap + `siftDown` jumps equal keys"],
      ],
    },
    examPoints: [
      "**MCQ Trap**: Changing `<=` to `<` in Merge Sort (or `>` to `>=` in Bubble/Insertion) silently makes them **UNSTABLE**!",
      "**MCQ Trap**: **Selection Sort** is **unstable** even though it looks simple — memorize `[4_a, 4_b, 2]`!",
      "**MCQ Trap**: Any unstable sort becomes stable by tagging `(key, originalIndex)` at **`O(n)`** extra space.",
      "**MCQ Pattern**: Java `Arrays.sort(int[])` = unstable Dual-Pivot QuickSort; `Arrays.sort(Object[])` = **stable** TimSort.",
    ],
    relatedConceptIds: ["sort-in-place-vs-out-of-place", "sort-counting", "sort-radix"],
    quickRevision: [
      {
        id: "qr-sort-st-1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which group contains **ONLY stable** sorting algorithms (standard implementations)?",
        options: [
          "Bubble, Selection, Merge",
          "Bubble, Insertion, Merge",
          "Insertion, Quick, Heap",
          "Merge, Heap, Counting",
        ],
        correctOptionIndex: 1,
        answer: "Bubble, Insertion, Merge",
        optionExplanations: [
          "Incorrect — Selection Sort is unstable.",
          "Correct — Bubble, Insertion, and Merge (plus Counting & Radix) are all stable.",
          "Incorrect — Quick Sort and Heap Sort are unstable.",
          "Incorrect — Heap Sort is unstable.",
        ],
        explanation: "Memorize: **Stable = B, I, M, C, R**; **Unstable = Q, H, S** (Quick, Heap, Selection).",
      },
      {
        id: "qr-sort-st-2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Trace standard **Selection Sort** on `[4_a, 4_b, 2]`. What is the array after Pass 1?",
        options: ["`[2, 4_a, 4_b]`", "`[2, 4_b, 4_a]`", "`[4_a, 2, 4_b]`", "`[4_b, 4_a, 2]`"],
        correctOptionIndex: 1,
        answer: "`[2, 4_b, 4_a]`",
        optionExplanations: [
          "Incorrect — that would happen only with shifting instead of swapping.",
          "Correct — swapping index 0 (`4_a`) with minimum index 2 (`2`) jumps `4_a` past `4_b`, proving instability!",
          "Incorrect — not Selection Sort.",
          "Incorrect — minimum `2` moves to index 0.",
        ],
        explanation: "That 3-element array is the shortest proof that standard Selection Sort is unstable.",
      },
      {
        id: "qr-sort-st-3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which tiny coding mistake makes **Merge Sort** UNSTABLE?",
        options: [
          "Using `L[i] < R[j]` instead of `L[i] <= R[j]` when merging equal elements",
          "Using `mid = lo + (hi - lo) / 2`",
          "Using recursion",
          "Sorting strings instead of integers",
        ],
        correctOptionIndex: 0,
        answer: "Using `L[i] < R[j]` instead of `L[i] <= R[j]` when merging equal elements",
        optionExplanations: [
          "Correct — strict `<` sends ties into the `else` branch, picking from the RIGHT half before the LEFT half!",
          "Incorrect — safe midpoint calculation preserves stability.",
          "Incorrect — recursion is fine.",
          "Incorrect — stability applies to all keys.",
        ],
        explanation: "Always pick from the **left** subarray on ties (`<=`).",
      },
      {
        id: "qr-sort-st-4",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why does Java's `Arrays.sort(Object[])` guarantee stability while `Arrays.sort(int[])` does not?",
        options: [
          "`Object[]` cannot be swapped in place",
          "Objects can have equal keys with distinct fields (order matters); primitive `int`s with equal value are indistinguishable",
          "QuickSort cannot compare objects",
          "`int[]` is always pre-sorted",
        ],
        correctOptionIndex: 1,
        answer: "Objects can have equal keys with distinct fields (order matters); primitive `int`s with equal value are indistinguishable",
        optionExplanations: [
          "Incorrect — object references swap easily.",
          "Correct — multi-key sorting on records depends on stability; identical `int` values carry no extra identity.",
          "Incorrect — QuickSort works with `Comparator` too.",
          "Incorrect — false.",
        ],
        explanation: "That's why Java uses **TimSort** (stable) for objects and **Dual-Pivot QuickSort** (faster, unstable) for primitives.",
      },
      {
        id: "qr-sort-st-5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How can **any** unstable sorting algorithm be converted into a **stable** sort?",
        options: [
          "Run it twice",
          "Include each element's original index as a secondary tie-breaker key `(value, index)`",
          "Reverse the array before sorting",
          "Use floating-point keys",
        ],
        correctOptionIndex: 1,
        answer: "Include each element's original index as a secondary tie-breaker key `(value, index)`",
        optionExplanations: [
          "Incorrect — running twice does not restore original order.",
          "Correct — equal primary keys break ties using original position (`O(n)` extra memory).",
          "Incorrect — still unstable.",
          "Incorrect — unrelated.",
        ],
        explanation: "Tie-breaking by original index eliminates all equal keys completely.",
      },
    ],
  },
  {
    id: "sort-adaptive-internal-external",
    title: "Adaptive vs Non-Adaptive, Internal vs External & Online vs Offline Sorting",
    difficulty: "Beginner",
    estimatedReadMins: 9,
    subtopic: "Sorting Properties",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "Moderate", note: "Nearly-sorted best case & external k-way merge" },
      { exam: "RBI", priority: "Moderate", note: "Classification MCQs" },
      { exam: "TRE", priority: "High", note: "Internal vs external & adaptive sorting" },
    ],
    syllabusTags: ["Adaptive Sorting", "Internal Sorting", "External Sorting", "Online Sorting"],
    definition:
      "These three simple labels describe **how a sort behaves in real life**:\n- **Adaptive**: finishes much faster when the list is already (or almost) sorted.\n- **Internal vs External**: fits completely in RAM (**internal**) vs too big for RAM so it uses disk files (**external**).\n- **Online vs Offline**: can sort new items one-by-one as they arrive (**online**) vs needs the whole list first (**offline**).",
    whyItExists:
      "Real data is rarely random — logs are mostly sorted by time, big database tables are larger than RAM, and live messages arrive one at a time. Picking the right algorithm saves huge amounts of time and disk work.",
    visual: {
      title: "3 Additional Exam Sorting Classifications",
      caption: "Know which property matches which algorithm for instant MCQ elimination.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "ad", title: "Adaptive", subtitle: "O(n) if sorted", items: ["Bubble (w/ flag)", "Insertion Sort", "TimSort", "NOT Selection / Merge / Heap!"], tone: "success" },
          { id: "ex", title: "Internal vs External", subtitle: "RAM vs Disk", items: ["Internal: all 8 in RAM", "External: k-way Merge Sort", "Disk runs + Min-Heap"], tone: "accent" },
          { id: "on", title: "Online vs Offline", subtitle: "Streaming", items: ["Online: Insertion Sort", "Offline: Selection, Merge,", "Quick, Heap, Counting, Radix"], tone: "warn" },
        ],
        links: [
          { from: "ad", to: "ex", label: "scale" },
          { from: "ex", to: "on", label: "stream" },
        ],
      },
      components: [
        { label: "Adaptive", desc: "Benefits from existing sortedness (`O(n)` when input is already sorted). **Non-adaptive** algorithms do identical work regardless (`Selection`, `Merge`, `Heap`)." },
        { label: "External Sort", desc: "Splits huge disk file into RAM-sized sorted **runs**, then merges `k` runs simultaneously using a **Min-Heap**." },
      ],
      walkthroughSteps: [
        "Input is nearly sorted? Pick **Insertion Sort** (`Θ(n + inversions)`) or **TimSort**.",
        "Dataset exceeds RAM (e.g. 500 GB SQL `ORDER BY` on 16 GB RAM)? Pick **External k-way Merge Sort**.",
        "Items arrive one at a time in a live stream? **Insertion Sort** (online) keeps the prefix sorted after every arrival.",
      ],
    },
    howItWorks:
      "1. **Adaptive Sorting**: Bubble Sort **only with a `swapped` early-exit flag** (`O(n)` best case); **Insertion Sort** (`O(n)` best case, `Θ(n + I)` where `I` = inversions); **TimSort** (exploits natural runs). *Careful:* naive Bubble Sort **without** the flag is **NOT** adaptive (`Θ(n^2)` always)!\n2. **Internal vs External Sorting**:\n   - **Internal**: Entire dataset fits in main memory (RAM) — Quick, Heap, Insertion, Counting, etc.\n   - **External**: Dataset is larger than RAM — **External Merge Sort**: Phase 1 reads chunks of size `M`, sorts internally, writes sorted runs to disk; Phase 2 performs **`k`-way merge** using a Min-Heap of `k` active buffers (`O(N log_k(N/M))` passes!).\n3. **Online vs Offline**: **Online** (`Insertion Sort`) keeps output sorted as each element arrives without knowing future inputs; **Offline** requires the full input before finalizing.",
    keyDetails: [
      "**Trick Exam Question**: *'Is Bubble Sort adaptive?'* → **Yes, when optimized with a `swapped` flag** (`O(n)` on sorted input); **No** without the flag!",
      "**Best Algorithm for External Sorting**: **Multi-way (k-way) Merge Sort** — sequential disk reads/writes beat random-access Quick/Heap Sort dramatically.",
      "**Only Classic Online Sort**: **Insertion Sort** (maintains a sorted list as elements stream in).",
    ],
    comparisonTable: {
      title: "Quick Property Matrix — All 5 Sorting Axes",
      headers: ["Algorithm", "Adaptive?", "Online?", "Best For External?"],
      rows: [
        ["Bubble (with flag)", "**Yes** (`O(n)`)", "No", "No"],
        ["Selection", "No (`O(n^2)`)", "No", "No"],
        ["Insertion", "**Yes** (`O(n)`)", "**Yes**", "No (small chunks only)"],
        ["Merge", "No (`O(n log n)`)", "No", "**Yes (k-way!)**"],
        ["Quick", "No", "No", "No (poor random disk I/O)"],
        ["Heap", "No", "No", "Helper inside k-way merge"],
        ["Counting / Radix", "No", "No", "Rare (requires fixed range)"],
      ],
    },
    examPoints: [
      "**MCQ Trap**: **Selection Sort** takes `Θ(n^2)` even on an **already sorted** array (non-adaptive!).",
      "**MCQ Trap**: **External Merge Sort** minimizes **disk seeks/passes**, not just CPU comparisons.",
      "**MCQ Pattern**: Nearly sorted array of size `n` → **Insertion Sort** beats Quick/Merge Sort (`O(n)` vs `O(n log n)`)!",
    ],
    relatedConceptIds: ["sort-in-place-vs-out-of-place", "sort-stable-vs-unstable", "sort-insertion", "sort-merge"],
    quickRevision: [
      {
        id: "qr-sort-ad-1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which sorting algorithm is best suited for **External Sorting** (sorting a 200 GB file on a machine with 8 GB RAM)?",
        options: ["Quick Sort", "Heap Sort", "Multi-way (k-way) Merge Sort", "Selection Sort"],
        correctOptionIndex: 2,
        answer: "Multi-way (k-way) Merge Sort",
        optionExplanations: [
          "Incorrect — random partition accesses thrash disk I/O.",
          "Incorrect — parent/child jumps cause random disk seeks.",
          "Correct — sequential run creation + k-way merge maximizes sequential disk bandwidth and minimizes passes.",
          "Incorrect — `O(n^2)` disk passes is unusable.",
        ],
        explanation: "Databases like PostgreSQL use external k-way Merge Sort when `work_mem` is exceeded.",
      },
      {
        id: "qr-sort-ad-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which classic algorithm is **online** (can maintain a sorted list as elements arrive one by one)?",
        options: ["Selection Sort", "Insertion Sort", "Counting Sort", "Radix Sort"],
        correctOptionIndex: 1,
        answer: "Insertion Sort",
        optionExplanations: [
          "Incorrect — must inspect all remaining future items to find the global min.",
          "Correct — each incoming item is simply inserted into the already-sorted prefix.",
          "Incorrect — needs full frequency counts & max range first.",
          "Incorrect — needs all keys digit-by-digit.",
        ],
        explanation: "Insertion Sort processes elements incrementally without knowing the full input upfront.",
      },
      {
        id: "qr-sort-ad-3",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What makes **Bubble Sort** **adaptive** (`O(n)` on already-sorted input)?",
        options: [
          "Using recursion",
          "Adding a `swapped` flag to stop early when a pass makes zero swaps",
          "Choosing a random pivot",
          "Using an auxiliary array",
        ],
        correctOptionIndex: 1,
        answer: "Adding a `swapped` flag to stop early when a pass makes zero swaps",
        optionExplanations: [
          "Incorrect — recursion doesn't detect sortedness.",
          "Correct — zero swaps in pass 1 proves every adjacent pair is already ordered, ending in `n - 1` comparisons.",
          "Incorrect — pivot belongs to Quick Sort.",
          "Incorrect — unrelated.",
        ],
        explanation: "Without the `swapped` flag, Bubble Sort always executes `n(n-1)/2` comparisons.",
      },
      {
        id: "qr-sort-ad-4",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which algorithm is **NON-adaptive** even when the input array is already sorted?",
        options: ["Insertion Sort", "Bubble Sort (with flag)", "Selection Sort", "TimSort"],
        correctOptionIndex: 2,
        answer: "Selection Sort",
        optionExplanations: [
          "Incorrect — Insertion Sort finishes in `O(n)`.",
          "Incorrect — finishes in 1 pass (`n-1` comparisons).",
          "Correct — Selection Sort unconditionally scans `[i..n-1]` on every pass (`n(n-1)/2` comparisons always).",
          "Incorrect — TimSort detects existing runs in `O(n)`.",
        ],
        explanation: "Selection Sort's best, average, and worst case are all `Θ(n^2)`.",
      },
      {
        id: "qr-sort-ad-5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "You have `1,000,000` elements where every element is at most `2` positions away from its final sorted spot. Which algorithm is asymptotically fastest?",
        options: ["Merge Sort — `O(n log n)`", "Heap Sort — `O(n log n)`", "Insertion Sort — `O(n)`", "Selection Sort — `O(n^2)`"],
        correctOptionIndex: 2,
        answer: "Insertion Sort — `O(n)`",
        optionExplanations: [
          "Incorrect — still executes `~n log n` work.",
          "Incorrect — still executes `~n log n` work.",
          "Correct — at most `2n` inversions gives `Θ(n + I) = O(n)` linear time!",
          "Incorrect — always `O(n^2)`.",
        ],
        explanation: "Adaptive algorithms shine on nearly-sorted real-world streams.",
      },
    ],
  },
  {
    id: "sort-bubble",
    title: "Bubble Sort (Pass-by-Pass Dry Run, Early-Exit Flag, In-Place & Stable Analysis)",
    difficulty: "Beginner",
    estimatedReadMins: 8,
    subtopic: "Elementary Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "Moderate", note: "Comparisons, swaps & pass snapshots" },
      { exam: "RBI", priority: "Moderate", note: "Best/worst complexity & stability" },
      { exam: "TRE", priority: "High", note: "Classic MCQ favorite" },
    ],
    syllabusTags: ["Bubble Sort", "In-Place", "Stable", "Adaptive"],
    definition:
      "**Bubble Sort** walks through the list comparing **neighbors** (side-by-side pairs). Whenever the left item is bigger than the right item, it swaps them. After each pass, the **biggest remaining number settles at the end** — like a heavy bubble rising to the top.",
    whyItExists:
      "It is one of the easiest sorting algorithms to learn and teaches three classic properties together: **in-place** (uses no extra array), **stable** (keeps equal values in order), and **adaptive** (stops early if a pass makes zero swaps).",
    workedExample: {
      title: "Full Pass-1 Dry Run on `[5, 1, 4, 2, 8]`",
      scenario: "Compare adjacent pairs left-to-right and swap when left > right.",
      expectedOutcome:
        "`(5,1)→swap [1,5,4,2,8]`, `(5,4)→swap [1,4,5,2,8]`, `(5,2)→swap [1,4,2,5,8]`, `(5,8)→ok`. Largest (`8`) sits at index 4!",
    },
    visual: {
      title: "Bubble Sort Dry Run — Adjacent Comparisons Push Maximum Right",
      caption: "Each pass shortens the unsorted prefix by 1 from the right end.",
      spec: {
        kind: "state-steps",
        steps: [
          { stepTitle: "Start", cells: [{ label: "5", highlight: "warn" }, { label: "1" }, { label: "4" }, { label: "2" }] },
          { stepTitle: "After Pass 1 (max=5 fixed)", cells: [{ label: "1" }, { label: "4" }, { label: "2" }, { label: "5", highlight: "accent" }] },
          { stepTitle: "After Pass 2 (4 fixed)", cells: [{ label: "1" }, { label: "2" }, { label: "4", highlight: "accent" }, { label: "5", highlight: "accent" }] },
          { stepTitle: "Pass 3 (0 swaps -> STOP!)", cells: [{ label: "1", highlight: "success" }, { label: "2", highlight: "success" }, { label: "4", highlight: "success" }, { label: "5", highlight: "success" }] },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: Yes (`O(1)`) · **Stable**: Yes (strict `>`) · **Adaptive**: Yes (with `swapped` flag)." },
        { label: "Comparisons / Swaps", desc: "Worst: `n(n-1)/2` comps & swaps. Best (with flag): `n-1` comps, `0` swaps." },
      ],
      walkthroughSteps: [
        "Loop `i = 0` to `n - 2`; set `swapped = false`.",
        "Sweep `j = 0` to `n - 2 - i`; if `a[j] > a[j+1]`, swap and set `swapped = true`.",
        "If `!swapped` after a pass, the array is sorted — `break` early!",
      ],
    },
    howItWorks:
      "Each swap fixes exactly **one inversion**. Because the maximum number of inversions in a reverse-sorted array of size `n` is `n(n-1)/2`, worst-case comparisons AND swaps both equal `n(n-1)/2`. Adding `boolean swapped = false;` lets sorted input terminate after **1 pass (`n - 1` comparisons)**.",
    keyDetails: [
      "**In-Place**: Yes (`O(1)` aux space) · **Stable**: Yes · **Adaptive**: Yes (only with `swapped` flag!) · **Online**: No · **Internal**: Yes.",
      "**Total Swaps = Number of Inversions** in the input array.",
      "**After `k` passes**, the **last `k` elements** are guaranteed to be the `k` largest elements in sorted order.",
    ],
    complexity: {
      timeBest: "O(n) — with early-exit flag (already sorted)",
      timeAverage: "O(n^2)",
      timeWorst: "O(n^2) — reverse sorted",
      space: "O(1) auxiliary (in-place)",
    },
    examples: [
      {
        title: "Optimized Bubble Sort (Java)",
        description: "Early-exit flag makes Bubble Sort adaptive; strict `>` keeps it stable.",
        language: "java",
        code: `static void bubbleSort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < a.length - 1 - i; j++) {
            if (a[j] > a[j + 1]) { // strict '>' -> STABLE!
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break; // early exit -> ADAPTIVE O(n) best case!
    }
}`,
        output: `Best: n-1 comps, 0 swaps | Worst: n(n-1)/2 comps & swaps`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: Number of **swaps** in Bubble Sort on `[5, 4, 3, 2, 1]` = `5×4/2 = 10` (all pairs inverted).",
      "**MCQ Trap**: Using `>=` instead of `>` destroys stability AND causes infinite loops/useless swaps.",
      "**MCQ Pattern**: After `k` passes of Bubble Sort, the **`k` largest** elements sit in their final rightmost slots.",
    ],
    relatedConceptIds: ["sort-selection", "sort-insertion", "sort-in-place-vs-out-of-place", "sort-stable-vs-unstable"],
    quickRevision: [
      {
        id: "qr-sort-bub-1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many **swaps** does Bubble Sort perform on reverse-sorted `[5, 4, 3, 2, 1]`?",
        options: ["4", "5", "10", "25"],
        correctOptionIndex: 2,
        answer: "10",
        optionExplanations: [
          "Incorrect — `4` is Selection Sort's max swaps.",
          "Incorrect — too few.",
          "Correct — `n(n-1)/2 = 5×4/2 = 10` swaps (every pair is an inversion).",
          "Incorrect — `n^2` overcounts.",
        ],
        explanation: "Every Bubble Sort swap removes exactly 1 inversion.",
      },
      {
        id: "qr-sort-bub-2",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many **comparisons** does optimized Bubble Sort (with `swapped` flag) perform on already-sorted `[1, 2, 3, 4, 5, 6]`?",
        options: ["0", "5", "6", "15"],
        correctOptionIndex: 1,
        answer: "5",
        optionExplanations: [
          "Incorrect — must verify adjacency once.",
          "Correct — `n - 1 = 5` comparisons, `0` swaps, then breaks!",
          "Incorrect — 5 adjacent pairs in 6 elements.",
          "Incorrect — unoptimized Bubble Sort takes 15.",
        ],
        explanation: "The early-exit flag turns best case from `O(n^2)` to `O(n)`.",
      },
      {
        id: "qr-sort-bub-3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "After `2` complete passes of standard left-to-right Bubble Sort on `n` distinct elements, what is guaranteed?",
        options: [
          "The 2 smallest elements are at indices `0` and `1`",
          "The 2 largest elements are at indices `n-2` and `n-1`",
          "The first half is sorted",
          "Every element moved at most once",
        ],
        correctOptionIndex: 1,
        answer: "The 2 largest elements are at indices `n-2` and `n-1`",
        optionExplanations: [
          "Incorrect — that describes Selection Sort.",
          "Correct — each pass locks the next maximum at the rightmost unsorted position.",
          "Incorrect — that describes Insertion Sort.",
          "Incorrect — elements may move multiple times.",
        ],
        explanation: "Pass `k` fixes the `k`-th largest element at index `n - k`.",
      },
      {
        id: "qr-sort-bub-4",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which trio of properties accurately describes optimized **Bubble Sort**?",
        options: [
          "In-Place, Unstable, Adaptive",
          "In-Place, Stable, Adaptive",
          "Out-of-Place, Stable, Non-Adaptive",
          "In-Place, Stable, Non-Adaptive",
        ],
        correctOptionIndex: 1,
        answer: "In-Place, Stable, Adaptive",
        optionExplanations: [
          "Incorrect — strict `>` keeps Bubble Sort stable.",
          "Correct — `O(1)` aux space, preserves equal-key order, and exits early in `O(n)` when sorted.",
          "Incorrect — it is in-place and adaptive.",
          "Incorrect — with early-exit flag it is adaptive.",
        ],
        explanation: "Remember: optimized Bubble Sort checks Yes on all 3 (In-Place, Stable, Adaptive).",
      },
      {
        id: "qr-sort-bub-5",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Trace Pass 1 of Bubble Sort on `[4, 2, 7, 1, 3]`. What is the array after Pass 1?",
        options: ["`[1, 2, 7, 4, 3]`", "`[2, 4, 1, 3, 7]`", "`[2, 4, 7, 1, 3]`", "`[1, 2, 3, 4, 7]`"],
        correctOptionIndex: 1,
        answer: "`[2, 4, 1, 3, 7]`",
        optionExplanations: [
          "Incorrect — Selection Sort swaps `1` to front.",
          "Correct — `(4,2)→[2,4]`, `(4,7)→ok`, `(7,1)→[1,7]`, `(7,3)→[3,7]`.",
          "Incorrect — Insertion Sort prefix.",
          "Incorrect — takes multiple passes.",
        ],
        explanation: "Bubble Sort carries the maximum (`7`) rightward across every adjacent pair.",
      },
    ],
  },
  {
    id: "sort-selection",
    title: "Selection Sort (Max `n-1` Swaps, Why Unstable, Non-Adaptive & Flash-Write Use)",
    difficulty: "Beginner",
    estimatedReadMins: 8,
    subtopic: "Elementary Sorts",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Phase I (10% Algos) & Phase II (30% Algos)" },
      { exam: "GATE", priority: "High", note: "Minimum swaps = O(n) & instability trap" },
      { exam: "RBI", priority: "Moderate", note: "Property comparison" },
      { exam: "TRE", priority: "High", note: "Always n(n-1)/2 comparisons" },
    ],
    syllabusTags: ["Selection Sort", "In-Place", "Unstable", "Non-Adaptive", "Min Swaps"],
    definition:
      "**Selection Sort** splits the list into two parts: a sorted left side and an unsorted right side. On every pass, it scans the unsorted part to find the **smallest number**, then **swaps it once** into the next spot on the left.",
    whyItExists:
      "Its main strength is doing **very few swaps** (at most `n - 1` total writes). That matters on storage chips like EEPROM or flash memory where writing wears out the hardware — even though it always does `O(n^2)` comparisons.",
    workedExample: {
      title: "Selection Sort Instability Proof on `[4_a, 4_b, 2]`",
      scenario: "Pass 1 scans `[0..2]`, finds `min = 2` at index `2`, and swaps `a[0]` with `a[2]`.",
      expectedOutcome:
        "Result is **`[2, 4_b, 4_a]`**! Equal keys reversed order because `4_a` jumped over `4_b`.",
    },
    visual: {
      title: "Selection Sort Dry Run — One Swap Per Pass Fixes Left Prefix",
      caption: "Comparisons never shrink on sorted data — always `n(n-1)/2`.",
      spec: {
        kind: "state-steps",
        steps: [
          { stepTitle: "Start", cells: [{ label: "29" }, { label: "10", highlight: "success" }, { label: "14" }, { label: "37" }, { label: "13" }] },
          { stepTitle: "Pass 1: swap(29, 10)", cells: [{ label: "10", highlight: "accent" }, { label: "29" }, { label: "14" }, { label: "37" }, { label: "13", highlight: "success" }] },
          { stepTitle: "Pass 2: swap(29, 13)", cells: [{ label: "10", highlight: "accent" }, { label: "13", highlight: "accent" }, { label: "14" }, { label: "37" }, { label: "29" }] },
          { stepTitle: "Pass 3: 14 already min (0 swap)", cells: [{ label: "10", highlight: "accent" }, { label: "13", highlight: "accent" }, { label: "14", highlight: "accent" }, { label: "37" }, { label: "29" }] },
        ],
      },
      components: [
        { label: "Properties", desc: "**In-Place**: Yes (`O(1)`) · **Stable**: **No!** · **Adaptive**: **No!** · **Online**: No." },
        { label: "Always `Θ(n^2)` Comparisons", desc: "Best, average, and worst cases all execute `n(n-1)/2` comparisons." },
      ],
      walkthroughSteps: [
        "Set `minIdx = i`.",
        "Scan `j = i+1` to `n-1`; update `minIdx = j` whenever `a[j] < a[minIdx]`.",
        "If `minIdx != i`, swap `a[i]` and `a[minIdx]` (at most **1 swap per pass**!).",
      ],
    },
    howItWorks:
      "Because each pass inspects every remaining element to be sure no smaller key hides at the end, **existing sortedness gives zero speedup** (non-adaptive). Long-distance swapping jumps `a[i]` over duplicate keys, breaking stability. Its unique superpower is **`O(n)` total writes** (`<= n - 1` swaps).",
    keyDetails: [
      "**In-Place**: Yes (`O(1)`) · **Stable**: **No** (standard swap version!) · **Adaptive**: **No**.",
      "**Best = Average = Worst = `Θ(n^2)`** comparisons (`n(n-1)/2`).",
      "**After `k` passes**, the **`k` smallest** elements are finalized in indices `[0..k-1]`.",
    ],
    complexity: {
      timeBest: "O(n^2)",
      timeAverage: "O(n^2)",
      timeWorst: "O(n^2)",
      space: "O(1) auxiliary (in-place)",
    },
    examples: [
      {
        title: "Selection Sort (Java)",
        description: "Single guarded swap per pass caps total writes at `n - 1`.",
        language: "java",
        code: `static void selectionSort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx != i) { // at most n - 1 swaps total!
            int t = a[i]; a[i] = a[minIdx]; a[minIdx] = t;
        }
    }
}`,
        output: `Always n(n-1)/2 comparisons · At most n-1 swaps`,
      },
    ],
    examPoints: [
      "**MCQ Trap**: *Which sort makes the minimum number of writes/swaps?* → **Selection Sort (`<= n - 1` swaps)** (Cycle Sort reaches theoretical minimum, Selection is the classic textbook answer).",
      "**MCQ Trap**: Selection Sort is **NOT** stable and **NOT** adaptive!",
      "**MCQ Pattern**: After `k` passes, the **`k` smallest** elements sit at `[0..k-1]`.",
    ],
    relatedConceptIds: ["sort-bubble", "sort-insertion", "sort-stable-vs-unstable"],
    quickRevision: [
      {
        id: "qr-sort-sel-1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many **comparisons** does Selection Sort perform on an **already sorted** array of `10` elements?",
        options: ["9", "10", "45", "100"],
        correctOptionIndex: 2,
        answer: "45",
        optionExplanations: [
          "Incorrect — `9` is Bubble Sort with flag / Insertion Sort.",
          "Incorrect — far too low.",
          "Correct — Selection Sort is non-adaptive: `n(n-1)/2 = 10 × 9 / 2 = 45` always.",
          "Incorrect — `n^2` overcounts.",
        ],
        explanation: "Every pass scans the entire remaining suffix unconditionally.",
      },
      {
        id: "qr-sort-sel-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "When is **Selection Sort** preferred over Bubble Sort and Insertion Sort?",
        options: [
          "When input is nearly sorted",
          "When memory writes/swaps are very expensive (e.g., EEPROM/flash)",
          "When stability is strictly required",
          "When dataset exceeds RAM",
        ],
        correctOptionIndex: 1,
        answer: "When memory writes/swaps are very expensive (e.g., EEPROM/flash)",
        optionExplanations: [
          "Incorrect — Insertion Sort dominates nearly sorted input.",
          "Correct — Selection Sort performs at most `n - 1` swaps total (`O(n)` writes).",
          "Incorrect — Selection Sort is unstable.",
          "Incorrect — external Merge Sort handles disk files.",
        ],
        explanation: "Minimizing writes is Selection Sort's primary practical strength.",
      },
      {
        id: "qr-sort-sel-3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which trio accurately describes standard **Selection Sort**?",
        options: [
          "In-Place, Stable, Adaptive",
          "In-Place, Unstable, Non-Adaptive",
          "Out-of-Place, Unstable, Non-Adaptive",
          "In-Place, Unstable, Adaptive",
        ],
        correctOptionIndex: 1,
        answer: "In-Place, Unstable, Non-Adaptive",
        optionExplanations: [
          "Incorrect — neither stable nor adaptive.",
          "Correct — `O(1)` aux space, long-distance swaps break stability, always `Θ(n^2)` comparisons.",
          "Incorrect — Selection Sort is in-place.",
          "Incorrect — never speeds up on sorted input.",
        ],
        explanation: "Standard Selection Sort checks Yes only on In-Place.",
      },
      {
        id: "qr-sort-sel-4",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the **maximum** number of swaps Selection Sort can perform on `n = 8` elements?",
        options: ["7", "8", "28", "56"],
        correctOptionIndex: 0,
        answer: "7",
        optionExplanations: [
          "Correct — at most `1` swap per pass for `n - 1 = 7` passes.",
          "Incorrect — the final element is automatically in place.",
          "Incorrect — `28` is the number of comparisons.",
          "Incorrect — `n(n-1)` overcounts.",
        ],
        explanation: "At most `n - 1` swaps regardless of input ordering.",
      },
      {
        id: "qr-sort-sel-5",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How can Selection Sort be modified to become **stable**?",
        options: [
          "Swap from right to left",
          "Shift elements right by 1 slot instead of swapping `a[i]` with `a[minIdx]`",
          "Use `<` instead of `<=`",
          "It is mathematically impossible",
        ],
        correctOptionIndex: 1,
        answer: "Shift elements right by 1 slot instead of swapping `a[i]` with `a[minIdx]`",
        optionExplanations: [
          "Incorrect — long-range swaps still scramble equal keys.",
          "Correct — inserting `min` at `i` by shifting `[i..minIdx-1]` preserves relative order of equal keys (at `O(n^2)` writes).",
          "Incorrect — `<` is already used.",
          "Incorrect — shifting fixes stability.",
        ],
        explanation: "Trading `O(n)` swaps for `O(n^2)` shifts makes Selection Sort stable.",
      },
    ],
  },
];
