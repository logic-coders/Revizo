import { CoreCSTopic } from "@/types/core-cs";

export const DSA_EXAM_DEPTH_TOPICS: CoreCSTopic[] = [
  {
    id: "dsa-t-exam-mastery",
    title: "Exam Mastery — Sorting, Heaps, Trees, Amortised & Strings",
    moduleId: "dsa-mod-exam-depth",
    moduleTitle: "Exam Mastery — Sorting, Heaps, Trees, Amortised & Strings",
    summary:
      "High-weightage competitive exam deep pack covering all 10 sorting algorithms with 12 MCQ patterns & 15 must-know exam questions, binary heaps & O(n) Build-Heap proof, threaded/expression/reconstructed/B & B+ trees with exact formulas, amortised analysis (aggregate, accounting & potential methods), and string pattern matching (Naive, KMP, Rabin-Karp, Boyer-Moore & Tries).",
    concepts: [
      // =========================================================================
      // CONCEPT 1: SORTING ALGORITHMS — COMPLETE EXAM GUIDE (8 MCQs)
      // =========================================================================
      {
        id: "dsad-sorting-mastery",
        title: "Sorting Algorithms — Complete Exam Guide (All 10 Algorithms & 12 MCQ Patterns)",
        difficulty: "Intermediate",
        estimatedReadMins: 28,
        subtopic: "Sorting Mastery & Exam Patterns",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Complexities, stability, recurrences, Ω(n log n) lower bound, pass identification" },
          { exam: "SEBI", priority: "High", note: "Comparisons/swaps, sorting classifications, code tracing, best-fit selection" },
          { exam: "RBI", priority: "High", note: "Complexity table, input sensitivity, stability & in-place properties" },
          { exam: "TRE", priority: "High", note: "Dry runs, k-th pass array state, comparisons & practical trade-offs" }
        ],
        syllabusTags: [
          "Sorting Algorithms",
          "Algorithm Complexity",
          "Divide and Conquer",
          "Decision Tree Lower Bound",
          "Stability & In-Place Sorting",
          "Non-Comparison Sorting"
        ],
        definition:
          "Sorting rearranges a finite sequence `A[0..n-1]` of records into non-decreasing (or non-increasing) order according to a key. Every exam question tests two layers: (1) **classification properties** (internal vs external, comparison vs non-comparison, in-place vs out-of-place, stable vs unstable, adaptive vs non-adaptive, online vs offline, recursive vs iterative) and (2) **exact behavior of all 10 core algorithms** (Bubble, Selection, Insertion, Merge, Quick, Heap, Counting, Radix, Bucket, and Shell Sort) across best, average, worst, sorted, reverse-sorted, and all-equal inputs.",
        whyItExists:
          "Sorting is the single most heavily tested bridge between Data Structures and Algorithms because it unlocks binary search (`O(log n)`), duplicate detection, interval merging, greedy scheduling, database ORDER BY/Sort-Merge Joins, and order statistics. In competitive CS exams, sorting generates the widest variety of trap MCQs—confusing auxiliary space with total space, forgetting stability breaks on long-distance swaps, mixing up `O(n log n)` comparison lower bounds with linear-time non-comparison sorts, and miscounting exact comparisons/swaps after `k` passes.",
        howItWorks:
          "### A. 7 Core Classification Axes (Exam Definitions)\n" +
          "1. **Internal vs External**: *Internal* sorts keep the entire dataset inside RAM (all 10 standard variants here). *External* sorts (e.g., External k-way Merge Sort) handle datasets larger than RAM using disk runs and sequential I/O buffers.\n" +
          "2. **Comparison vs Non-Comparison**: *Comparison* sorts decide order solely by pairwise tests (`a < b`, `a ≤ b`), hitting the **Ω(n log n)** worst-case lower bound. *Non-comparison* sorts (Counting, Radix, Bucket) exploit key structure (integers, digits, uniform distributions) to run in linear or near-linear time.\n" +
          "3. **In-Place vs Out-of-Place**: *In-place* uses **`O(1)`** auxiliary memory (or `O(log n)` recursion stack under the broader CLRS/textbook convention—**always note the distinction in MCQs**: strictly `O(1)` excludes Quick Sort and recursive Merge Sort, while practical conventions often label Quick Sort in-place with `O(log n)` stack). *Out-of-place* allocates `Ω(n)` extra memory (Array Merge Sort, Counting, Radix, Bucket).\n" +
          "4. **Stable vs Unstable**: *Stable* preserves the original relative order of records with **equal keys** (if `key(x) = key(y)` and `x` appeared before `y`, `x` stays before `y`). Crucial for multi-key sorting (e.g., sort by `name`, then stably sort by `department`).\n" +
          "5. **Adaptive vs Non-Adaptive**: *Adaptive* runs faster (often `O(n)`) when the input is already sorted or nearly sorted (few inversions). *Non-adaptive* executes the same comparison structure regardless of initial order (e.g., Selection, classic Merge, Heap).\n" +
          "6. **Online vs Offline**: *Online* can sort items one-by-one as they arrive without seeing the whole input upfront (**Insertion Sort** is the classic online sort; Selection/Merge/Quick/Heap/Counting are offline).\n" +
          "7. **Recursive vs Iterative**: Classic Bubble, Selection, Insertion, Shell, Counting, Radix, and Bucket are iterative; Merge and Quick are naturally recursive (though both have iterative/bottom-up forms); Heap Sort is iterative if `siftDown` uses a loop.\n\n" +
          "### B. Complete Profiles of All 10 Sorting Algorithms\n" +
          "1. **Bubble Sort (Optimized with `swapped` flag)**: Repeatedly swaps adjacent out-of-order pairs so the largest remaining element bubbles to the end on each pass.\n" +
          "   - *Pseudocode*: `for i=0..n-2: swapped=false; for j=0..n-2-i: if A[j]>A[j+1]: swap; swapped=true; if !swapped: break`\n" +
          "   - *Dry run on `[64, 25, 12, 22, 11]`*: Pass 1 → `[25, 12, 22, 11, 64]`; Pass 2 → `[12, 22, 11, 25, 64]`; Pass 3 → `[12, 11, 22, 25, 64]`; Pass 4 → `[11, 12, 22, 25, 64]`.\n" +
          "   - *Counts*: Best = `n-1` comparisons, `0` swaps (`O(n)` with flag; without flag, ALWAYS `n(n-1)/2`!). Worst (reverse-sorted) = `n(n-1)/2` comparisons, **`n(n-1)/2` swaps** (= exact number of **inversions**!). Space `O(1)`. **Stable, In-place, Adaptive (with flag)**.\n" +
          "   - *Applications*: Teaching, detecting an already-sorted tiny list in one pass.\n\n" +
          "2. **Selection Sort**: Scans unsorted suffix `A[i..n-1]` to find the minimum index `m`, then performs at most **1 swap** placing `A[m]` at `A[i]`.\n" +
          "   - *Pseudocode*: `for i=0..n-2: m=i; for j=i+1..n-1: if A[j]<A[m]: m=j; if m!=i: swap(A[i], A[m])`\n" +
          "   - *Dry run on `[64, 25, 12, 22, 11]`*: Pass 1 → `[11, 25, 12, 22, 64]`; Pass 2 → `[11, 12, 25, 22, 64]`; Pass 3 → `[11, 12, 22, 25, 64]`; Pass 4 → `[11, 12, 22, 25, 64]`.\n" +
          "   - *Counts*: **ALWAYS `n(n-1)/2` comparisons** (`Θ(n²)` best, average, worst!). Swaps: Best `0`, Worst **`n-1`** (minimum swaps among classic `O(n²)` sorts!). Space `O(1)`. **Unstable** (swap of `A[i]` with `A[m]` jumps over equal keys—e.g., `[2a, 2b, 1]` → `[1, 2b, 2a]`; becomes stable only if shifting instead of swapping), **In-place, Non-adaptive**.\n" +
          "   - *Applications*: Write-expensive memory (EEPROM/flash) where minimizing swaps matters.\n\n" +
          "3. **Insertion Sort**: Maintains a sorted prefix `A[0..i-1]`, extracts `key = A[i]`, shifts larger elements right by 1, and inserts `key` into the opened slot.\n" +
          "   - *Pseudocode*: `for i=1..n-1: key=A[i]; j=i-1; while j>=0 && A[j]>key: A[j+1]=A[j]; j--; A[j+1]=key`\n" +
          "   - *Dry run on `[64, 25, 12, 22, 11]`*: Pass 1 → `[25, 64, 12, 22, 11]`; Pass 2 → `[12, 25, 64, 22, 11]`; Pass 3 → `[12, 22, 25, 64, 11]`; Pass 4 → `[11, 12, 22, 25, 64]`.\n" +
          "   - *Counts*: Best (already sorted) = `n-1` comps, `0` shifts (`O(n)`). Worst (reverse) = `n(n-1)/2` comps & shifts (`Θ(n²)`). General exact work = **`O(n + I)`** where `I` is the **inversion count**! Space `O(1)`. **Stable** (strict `>` comparison, NOT `>=`!), **In-place, Adaptive, Online**.\n" +
          "   - *Applications*: Nearly sorted arrays, small subarrays (`n ≤ 16–32`) inside Timsort/Introsort, online streaming insertion.\n\n" +
          "4. **Merge Sort (Top-Down Divide & Conquer)**: Recursively splits array in half, sorts both halves, and merges two sorted runs in linear time using an auxiliary buffer.\n" +
          "   - *Pseudocode*: `mergeSort(A,l,r): if l<r: m=(l+r)//2; mergeSort(A,l,m); mergeSort(A,m+1,r); merge(A,l,m,r)`\n" +
          "   - *Recurrence*: **`T(n) = 2T(n/2) + Θ(n)`** → Master Theorem Case 2 → **`Θ(n log n)`** in Best, Average, AND Worst!\n" +
          "   - *Dry run on `[38, 27, 43, 3]`*: Split `[38,27]` | `[43,3]` → `[38]|[27]` & `[43]|[3]` → Merge `[27,38]` & `[3,43]` → Merge `[3,27,38,43]`.\n" +
          "   - *Counts & Space*: Comparisons worst `n log₂ n - n + 1`, best `≈ (n/2) log₂ n`. Space **`O(n)`** for arrays (plus `O(log n)` stack); **Linked-list Merge Sort needs only `O(log n)` stack (no `O(n)` array buffer!)**. **Stable** (use `L[i] <= R[j]` when taking from left!), **Out-of-place (arrays), Non-adaptive** (natural Merge Sort variant is adaptive).\n" +
          "   - *Applications*: External sorting, linked lists, stable guaranteed `O(n log n)` (Java `Arrays.sort(Object[])` uses Timsort, a Merge+Insertion hybrid), inversion counting.\n\n" +
          "5. **Quick Sort**: Picks a pivot, partitions array so elements `≤ pivot` sit left and `> pivot` sit right (**Lomuto** or **Hoare** scheme), then recursively sorts both sides.\n" +
          "   - *Pseudocode (Lomuto)*: `pivot=A[hi]; i=lo-1; for j=lo..hi-1: if A[j]<=pivot: swap(A[++i], A[j]); swap(A[i+1], A[hi]); return i+1`\n" +
          "   - *Recurrences*: Best/balanced split **`T(n) = 2T(n/2) + Θ(n) = Θ(n log n)`**; Worst (sorted/reverse with first/last pivot) **`T(n) = T(n-1) + Θ(n) = Θ(n²)`**; Fixed 90/10 split **`T(n) = T(9n/10) + T(n/10) + Θ(n) = Θ(n log n)`** (classic GATE trap!).\n" +
          "   - *Dry run (Lomuto, pivot=last=`10`) on `[38, 27, 43, 3, 9, 82, 10]`*: Elements `≤ 10` are `3, 9` → swapped to indices `0, 1`, pivot `10` swaps to index `2` → **`[3, 9, 10, 38, 27, 82, 43]`**.\n" +
          "   - *Space*: Aux recursion stack `O(log n)` average/best, **`O(n)` worst** (reduced to `O(log n)` worst via tail-call optimization on the larger partition!). **Unstable** (in-place partitioning swaps across duplicates), **In-place (aux array `O(1)`, stack `O(log n)`)**, **Non-adaptive** (plain deterministic pivot slows on sorted input!).\n" +
          "   - *Note on Hoare vs Lomuto*: Hoare's two-pointer partition does ~3× fewer swaps and handles all-equal arrays in balanced `O(n log n)` splits; Lomuto degrades to `O(n²)` on all-equal arrays unless 3-way Dutch National Flag partitioning is used.\n" +
          "   - *Applications*: Fastest general-purpose RAM sort (`C++ std::sort` uses **Introsort** = Quick + Heap + Insertion; Java primitive arrays use Dual-Pivot QuickSort).\n\n" +
          "6. **Heap Sort**: Builds a Max-Heap in `O(n)` time, then repeatedly swaps root `A[0]` with last heap element `A[end]`, shrinks heap size, and calls `siftDown(0)`.\n" +
          "   - *Pseudocode*: `buildMaxHeap(A); for end=n-1 down to 1: swap(A[0], A[end]); siftDown(A, 0, end)`\n" +
          "   - *Recurrence*: `buildMaxHeap` = `O(n)`; extract loop `∑_{k=2}^{n} O(log k) = O(n log n)` → **`Θ(n log n)`** in Best, Average, AND Worst (for distinct elements; all-equal keys finish in `O(n)`!).\n" +
          "   - *Dry run on `[4, 1, 3, 2, 16]`*: Build-Max-Heap → `[16, 4, 3, 2, 1]`; Swap 16↔1 & siftDown → `[4, 2, 3, 1 | 16]`; Swap 4↔1 & siftDown → `[3, 2, 1 | 4, 16]` → continues to `[1, 2, 3, 4, 16]`.\n" +
          "   - *Counts & Space*: Worst comparisons `≈ 2n log₂ n`. Space **`O(1)`** iterative (`O(log n)` if recursive siftDown). **Unstable, In-place, Non-adaptive**.\n" +
          "   - *Applications*: Guaranteed `O(n log n)` with `O(1)` extra space (embedded/real-time systems, Introsort fallback when Quick Sort recursion exceeds `2·⌊log₂ n⌋`).\n\n" +
          "7. **Counting Sort (Non-Comparison)**: Counts frequency of each integer key in range `[0..k-1]` (or `[min..max]`), computes prefix sums to determine final positions, and iterates input **right-to-left** to place elements stably.\n" +
          "   - *Pseudocode*: `C[0..k-1]=0; for x in A: C[x]++; for i=1..k-1: C[i]+=C[i-1]; for j=n-1..0: B[--C[A[j]]]=A[j]`\n" +
          "   - *Dry run on `[4, 2, 2, 8, 3, 3, 1]`*: Counts (val 1..8) → `[1, 2, 2, 1, 0, 0, 0, 1]`; Prefix sums → `[1, 3, 5, 6, 6, 6, 6, 7]`; Right-to-left placement → `[1, 2, 2, 3, 3, 4, 8]`.\n" +
          "   - *Complexity*: Best/Avg/Worst **`Θ(n + k)`**. Space **`O(n + k)`** (`O(k)` only if overwriting plain integers without stability). **Stable** (only when traversing right-to-left!), **Out-of-place, Non-adaptive**.\n" +
          "   - *Trap*: Fails/blows up when range `k ≫ n` (e.g., sorting 100 integers in `[0, 10⁹]`).\n\n" +
          "8. **Radix Sort (LSD, Non-Comparison)**: Sorts fixed-width integers/strings digit-by-digit from **Least Significant Digit (LSD)** to Most Significant Digit (MSD) using a **stable** subroutine (usually Counting Sort) at each digit base `b`.\n" +
          "   - *Pseudocode*: `for d=0..digits-1: stableCountingSortByDigit(A, d, base b)`\n" +
          "   - *Dry run on `[170, 45, 75, 90, 802, 2]`*: Ones → `[170, 90, 802, 2, 45, 75]`; Tens → `[802, 2, 45, 170, 75, 90]`; Hundreds → `[2, 45, 75, 90, 170, 802]`.\n" +
          "   - *Complexity*: **`Θ(d · (n + b))`** where `d = ⌊log_b(max)⌋ + 1` digits and `b` is radix/base. If `max ≤ n^c` and `b = n`, runs in `O(c · n) = O(n)`. Space **`O(n + b)`**. **Stable** (ONLY if inner sort is stable—otherwise earlier digit order is destroyed!), **Out-of-place, Non-adaptive**.\n" +
          "   - *Applications*: Large arrays of fixed-length integers, IPv4 addresses, phone numbers, strings, suffix arrays.\n\n" +
          "9. **Bucket Sort (Non-Comparison)**: Scatters `n` keys (assumed uniformly distributed in `[0, 1)`) into `n` (or `k`) buckets, sorts each bucket (typically with Insertion Sort), and concatenates buckets.\n" +
          "   - *Dry run on `[0.78, 0.17, 0.39, 0.26, 0.72]` with 5 buckets (`⌊5x⌋`)*: B0 `[0.17]`, B1 `[0.26, 0.39]`, B3 `[0.72, 0.78]` → concat `[0.17, 0.26, 0.39, 0.72, 0.78]`.\n" +
          "   - *Complexity*: Best/Average **`O(n + k)`** (under uniform distribution, expected `O(1)` items per bucket); Worst **`O(n²)`** (all keys collide into 1 bucket sorted by Insertion Sort; `O(n log n)` if buckets use Merge/Heap Sort!). Space **`O(n + k)`**. **Stable** (if buckets use stable sort), **Out-of-place, Non-adaptive** (unless Insertion Sort inside).\n" +
          "   - *Applications*: Floating-point numbers uniformly spread over a known range, external histograms, distributed shuffling.\n\n" +
          "10. **Shell Sort (Diminishing Increment Sort)**: Generalization of Insertion Sort that sorts elements **`gap` indices apart**, gradually shrinking `gap` down to `1` (final pass is Insertion Sort on a nearly sorted array!).\n" +
          "   - *Pseudocode*: `for gap in gapSequence (ending at 1): for i=gap..n-1: gappedInsertionSort(A, i, gap)`\n" +
          "   - *Dry run on `[38, 27, 43, 3, 9, 82, 10]` (gaps `3, 1`)*: `gap=3` sorts `(38,3,10)→(3,10,38)`, `(27,9)→(9,27)`, `(43,82)→(43,82)` → `[3, 9, 43, 10, 27, 82, 38]`; `gap=1` finishes to `[3, 9, 10, 27, 38, 43, 82]`.\n" +
          "   - *Complexity (depends on gap sequence!)*: Best `O(n log n)` (some sources quote `O(n)` for tiny/fixed gaps, standard Shell/Knuth/Ciura best is `O(n log n)`). Original Shell gaps `⌊n/2^k⌋` → Worst **`O(n²)`**; Hibbard `2^k - 1` → Worst **`O(n^(3/2))`**; Pratt `2^p 3^q` → Worst **`O(n log² n)`**; Sedgewick → **`O(n^(4/3))`**. Space **`O(1)`**. **Unstable** (long `gap` jumps reorder equals), **In-place, Adaptive**.\n" +
          "   - *Applications*: Embedded systems (tiny code footprint, no recursion, `O(1)` space, much faster than `O(n²)` sorts).\n\n" +
          "### C. Explicit Answers to ALL 15 Classic Exam Questions\n" +
          "1. **Which sorts are Stable?** Bubble, Insertion, Merge, Counting, Radix, Bucket (with stable bucket sort). *(Selection, Quick, Heap, Shell are Unstable.)*\n" +
          "2. **Which sorts are In-Place (`O(1)` aux array)?** Bubble, Selection, Insertion, Heap, Shell (strict `O(1)`). Quick Sort is commonly called in-place (uses `O(log n)` avg recursion stack, `O(n)` worst). *(Merge on arrays, Counting, Radix, Bucket are Out-of-place.)*\n" +
          "3. **Which sorts are Adaptive?** Bubble (with flag), Insertion, Shell (plus Natural Merge / Timsort variants). *(Selection, classic Merge, Heap, Quick, Counting, Radix are Non-adaptive.)*\n" +
          "4. **Which sorts use Divide-and-Conquer?** **Merge Sort** and **Quick Sort** (Quick does work *before* recursing during partition; Merge does work *after* recursing during merge!).\n" +
          "5. **Which sorts guarantee `O(n log n)` worst-case?** **Merge Sort** and **Heap Sort** (and Introsort!). Quick Sort does NOT guarantee `O(n log n)` unless using median-of-medians pivot selection (high constant).\n" +
          "6. **Best sort for nearly sorted arrays?** **Insertion Sort** (`O(n + I)` ≈ `O(n)` with tiny overhead; Timsort exploits this via natural runs).\n" +
          "7. **Best sort for small datasets (`n ≤ 20–32`)?** **Insertion Sort** (minimal constant factor, zero recursion overhead, cache-friendly).\n" +
          "8. **Why is Quick Sort faster than Merge/Heap Sort in practice?** Sequential L1/L2 cache-friendly scans (vs Heap Sort's strided `i → 2i+1` jumps!), low constant factor per inner loop, no `O(n)` auxiliary array allocation/copying (unlike Merge Sort), and branch-predictor-friendly tight loops.\n" +
          "9. **Why does Merge Sort need `O(n)` extra memory on arrays?** Two sorted contiguous halves cannot be stably merged in linear time in-place without complex block-rotation overhead; an extra buffer keeps `merge()` simple, `O(n)`, and stable. *(Exception: Linked-list Merge Sort relinks pointers with `O(1)` data space + `O(log n)` stack!)*\n" +
          "10. **Why is Heap Sort unstable?** Extracting the max swaps `A[0]` across the whole array with `A[end]`, and `siftDown` jumps parent-to-child over intervening elements—freely reversing the relative order of duplicate keys.\n" +
          "11. **Behavior on all identical elements?** Bubble (with flag): `O(n)`; Insertion: `O(n)`; Selection: `O(n²)`; Merge: `O(n log n)`; Heap: `O(n)` (no swaps after Build-Heap, `siftDown` exits immediately!); **Quick Sort**: Lomuto `O(n²)` ✗, Hoare/3-way Dutch National Flag `O(n log n)` / `O(n)` ✓.\n" +
          "12. **Behavior on already-sorted input (ascending)?** Bubble (flag) & Insertion: **`O(n)`**; Selection: `O(n²)`; Merge: `O(n log n)`; Heap: `O(n log n)` (distinct keys); Quick Sort (first/last pivot): **`O(n²)`** worst case!\n" +
          "13. **How does pivot choice affect Quick Sort?** First/last pivot → `O(n²)` on sorted/reverse/organ-pipe input. Random pivot → `O(n log n)` expected against ANY input (no adversarial order!). Median-of-three (`first, mid, last`) → avoids sorted-input trap practically. Median-of-medians (BFPRT) → guaranteed `O(n log n)` worst case (rarely used in practice due to high constants).\n" +
          "14. **Proof of `Ω(n log n)` comparison lower bound?** Any comparison sort on `n` distinct elements corresponds to a **binary decision tree** with at least **`n!`** leaves (one per permutation). A binary tree of height `h` has at most `2^h` leaves, so `2^h ≥ n! ⇒ h ≥ ⌈log₂(n!)⌉`. By Stirling's approximation (`n! ≈ √(2πn)·(n/e)^n`), `log₂(n!) = n log₂ n - n log₂ e + O(log n) = Ω(n log n)`.\n" +
          "15. **Which sort minimizes total writes/swaps?** **Selection Sort** performs at most **`n - 1`** swaps among classic sorts (and **Cycle Sort** is theoretically optimal for minimal memory writes across all algorithms).\n\n" +
          "### D. The 12 Classic MCQ Framing Patterns\n" +
          "1. **Complexity Matching**: Match Best/Avg/Worst of Quick, Merge, Heap, Insertion, Counting, Shell.\n" +
          "2. **Property Matrix**: Which algorithm is simultaneously stable + in-place? (Insertion, Bubble, NOT Merge/Heap/Quick/Selection).\n" +
          "3. **Pass-by-Pass Identification**: Given input + array state after `k` passes, identify the algorithm (prefix sorted = Insertion; smallest at front = Selection; largest bubbled to end = Bubble; pivot placed at final index with left ≤ pivot < right = Quick).\n" +
          "4. **Exact Comparisons / Swaps Count**: Reverse-sorted Insertion/Bubble = `n(n-1)/2`; Selection comparisons ALWAYS `n(n-1)/2`; Bubble swaps = **inversion count**.\n" +
          "5. **Recurrence Identification**: `T(n) = T(n-1) + O(n)` (worst Quick), `T(n) = 2T(n/2) + O(n)` (Merge/best Quick), `T(n) = T(9n/10) + T(n/10) + O(n) = Θ(n log n)` (unbalanced constant-ratio Quick!).\n" +
          "6. **Input-Order Trap**: Already sorted + Bubble (with flag) vs Quick (last pivot) vs Insertion vs Selection.\n" +
          "7. **Non-Comparison Range Trap**: Counting Sort `O(n + k)` is NOT always `O(n)` — check whether `k = O(n)` or `k = n²`!\n" +
          "8. **Decision-Tree Numerical**: Minimum worst-case comparisons to sort `n` elements = `⌈log₂(n!)⌉` (e.g., `n=5 → ⌈log₂120⌉ = 7`, `n=6 → ⌈log₂720⌉ = 10`, `n=8 → 16`).\n" +
          "9. **Pivot & Partition Scheme Trap**: Lomuto vs Hoare vs 3-way partition on duplicate or sorted keys.\n" +
          "10. **Space Complexity Trap**: Merge Sort on **array** (`O(n)`) vs **linked list** (`O(log n)` stack); Quick Sort worst-case stack (`O(n)` vs `O(log n)` with tail-call optimization).\n" +
          "11. **Hybrid / Real-World Mapping**: Timsort (Python/Java objects), Introsort (C++ `std::sort`), Dual-Pivot QuickSort (Java primitives), External k-way Merge (DBMS).\n" +
          "12. **Inversions Equivalence**: Bubble Sort adjacent swaps = Insertion Sort shifts = total inversion count `I` (`0 ≤ I ≤ n(n-1)/2`).",
        keyDetails: [
          "**Decision-Tree Bound**: Minimum worst-case comparisons for sorting `n` distinct items is `⌈log₂(n!)⌉` (`n=4→5, n=5→7, n=6→10, n=7→13, n=8→16`).",
          "**Bubble vs Selection Swaps**: Bubble worst-case swaps = `n(n-1)/2` (exact inversion count `I`); Selection worst-case swaps = `n-1` (always `n(n-1)/2` comparisons!).",
          "**Quick Sort Constant-Fraction Split Trap**: Even a **99:1** split yields `T(n) = T(0.99n) + T(0.01n) + cn = Θ(n log n)`! Only `T(n - c) + T(c) + cn` degrades to `Θ(n²)`.",
          "**Stability Code Trap**: Changing `>` to `>=` in Insertion Sort breaks stability; traversing left-to-right in Counting Sort breaks stability; picking `L[i] < R[j]` instead of `<=` in Merge Sort breaks stability.",
          "**Array vs Linked-List Merge Sort**: Merge Sort needs `O(n)` auxiliary buffer for **arrays**, only `O(log n)` stack pointers for **linked lists** (and NO random access is needed!).",
          "**Shell Sort Complexity Depends on Gaps**: `n/2^k` → `O(n²)`; Hibbard `2^k - 1` → `O(n^(3/2))`; Pratt `2^p 3^q` → `O(n log² n)`.",
          "**Radix Inner Sort Requirement**: LSD Radix Sort produces **wrong** results if the per-digit sort is unstable (e.g., using Quick Sort per digit breaks ordering on earlier digits!)."
        ],
        workedExample: {
          title: "Pass-by-Pass Identification & Inversion Count on `[64, 25, 12, 22, 11]`",
          scenario:
            "Compare array states after Pass 2 on input `[64, 25, 12, 22, 11]`:\n" +
            "• Bubble Sort:\n  Pass 1: [25, 12, 22, 11, 64]  (64 bubbled to index 4)\n  Pass 2: [12, 22, 11, 25, 64]  (25 bubbled to index 3)\n" +
            "• Selection Sort:\n  Pass 1: [11, 25, 12, 22, 64]  (global min 11 swapped to index 0)\n  Pass 2: [11, 12, 25, 22, 64]  (next min 12 swapped to index 1)\n" +
            "• Insertion Sort:\n  Pass 1: [25, 64, 12, 22, 11]  (prefix [25, 64] sorted; 12,22,11 untouched!)\n  Pass 2: [12, 25, 64, 22, 11]  (prefix [12, 25, 64] sorted; 22,11 untouched!)\n\n" +
            "Also check inversions on `[2, 4, 1, 3, 5]`: (2,1), (4,1), (4,3) → I = 3 inversions → Bubble Sort performs exactly 3 swaps and Insertion Sort performs exactly 3 element shifts.",
          expectedOutcome:
            "After Pass 2: largest 2 elements finalized at RIGHT → Bubble; smallest 2 global elements finalized at LEFT → Selection; first 3 original elements locally sorted & tail untouched → Insertion."
        },
        visual: {
          title: "Pass-by-Pass Fingerprint on [64, 25, 12, 22, 11]",
          caption: "Green cells are guaranteed finalized (or part of the sorted local prefix) after each pass — the #1 trick for MCQ Pattern 3.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Input Array",
                statusNote: "Unsorted (9 inversions)",
                cells: [
                  { label: "64" }, { label: "25" }, { label: "12" }, { label: "22" }, { label: "11" }
                ]
              },
              {
                stepTitle: "Bubble Sort (Pass 2)",
                statusNote: "2 largest fixed at right",
                cells: [
                  { label: "12" }, { label: "22" }, { label: "11" },
                  { label: "25", highlight: "success" }, { label: "64", highlight: "success" }
                ]
              },
              {
                stepTitle: "Selection Sort (Pass 2)",
                statusNote: "2 global mins fixed at left",
                cells: [
                  { label: "11", highlight: "success" }, { label: "12", highlight: "success" },
                  { label: "25" }, { label: "22" }, { label: "64" }
                ]
              },
              {
                stepTitle: "Insertion Sort (Pass 2)",
                statusNote: "First 3 locally sorted; tail untouched",
                cells: [
                  { label: "12", highlight: "accent" }, { label: "25", highlight: "accent" }, { label: "64", highlight: "accent" },
                  { label: "22", highlight: "dim" }, { label: "11", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "Bubble Right Lock", desc: "Pass k locks the k globally largest elements at the right end." },
            { label: "Selection Left Lock", desc: "Pass k locks the k globally smallest elements at the left end." },
            { label: "Insertion Prefix", desc: "Pass k sorts only original indices 0..k; indices k+1..n-1 remain untouched." }
          ],
          walkthroughSteps: [
            "Look at indices 0..k first: if elements past k are unchanged from input, it is Insertion Sort.",
            "Check if the k largest elements sit in final positions at the right end → Bubble Sort.",
            "Check if the k smallest global elements sit at the left end while tail changed by swaps → Selection Sort.",
            "If one pivot sits at its final sorted position with all left ≤ pivot and all right ≥ pivot → Quick Sort partition."
          ]
        },
        extraVisuals: [
          {
            title: "Decision-Tree Lower Bound for n = 3 (3! = 6 Leaves, Height = 3)",
            caption: "Any comparison sort must distinguish all n! permutations; minimum worst-case height is ⌈log₂(n!)⌉.",
            spec: {
              kind: "tree",
              viewBoxWidth: 620,
              viewBoxHeight: 260,
              nodes: [
                { id: "r", x: 310, y: 30, label: "a < b?", highlight: "accent" },
                { id: "l1", x: 155, y: 95, label: "b < c?", highlight: "warn" },
                { id: "r1", x: 465, y: 95, label: "a < c?", highlight: "warn" },
                { id: "ll", x: 75, y: 165, label: "a,b,c", highlight: "success" },
                { id: "lr", x: 225, y: 165, label: "a < c?", highlight: "warn" },
                { id: "rl", x: 395, y: 165, label: "b,a,c", highlight: "success" },
                { id: "rr", x: 545, y: 165, label: "b < c?", highlight: "warn" },
                { id: "lrl", x: 175, y: 232, label: "a,c,b", highlight: "success" },
                { id: "lrr", x: 275, y: 232, label: "c,a,b", highlight: "success" },
                { id: "rrl", x: 495, y: 232, label: "b,c,a", highlight: "success" },
                { id: "rrr", x: 590, y: 232, label: "c,b,a", highlight: "success" }
              ],
              edges: [
                { from: "r", to: "l1", label: "Y" },
                { from: "r", to: "r1", label: "N" },
                { from: "l1", to: "ll", label: "Y" },
                { from: "l1", to: "lr", label: "N" },
                { from: "r1", to: "rl", label: "Y" },
                { from: "r1", to: "rr", label: "N" },
                { from: "lr", to: "lrl", label: "Y" },
                { from: "lr", to: "lrr", label: "N" },
                { from: "rr", to: "rrl", label: "Y" },
                { from: "rr", to: "rrr", label: "N" }
              ]
            },
            components: [
              { label: "Internal Nodes", desc: "Each represents a pairwise comparison (a < b?)." },
              { label: "Leaves (n! = 6)", desc: "Each leaf represents one unique output permutation." },
              { label: "Height h = 3", desc: "Minimum worst-case comparisons = ⌈log₂(6)⌉ = 3." }
            ],
            walkthroughSteps: [
              "Start at root comparison a < b? — 2 branches cut 6 permutations into two sets of 3.",
              "A binary tree of height h holds at most 2^h leaves; 2^2 = 4 < 6 is too small.",
              "Height 3 provides 2^3 = 8 ≥ 6 leaf slots, proving at least 3 comparisons are required in the worst case for n = 3."
            ]
          }
        ],
        complexity: {
          timeBest: "O(n) [Bubble/Insertion/Counting] · O(n log n) [Merge/Heap/Quick/Shell]",
          timeAverage: "O(n log n) [Merge/Quick/Heap] · O(n + k) [Counting/Bucket] · O(d(n+b)) [Radix]",
          timeWorst: "O(n log n) [Merge/Heap] · O(n²) [Bubble/Sel/Ins/Quick/Bucket/Shell*]",
          space: "O(1) [Bubble/Sel/Ins/Heap/Shell] · O(log n) avg [Quick] · O(n) [Merge arr] · O(n+k) [Counting/Bucket]",
          notes: "Comparison lower bound = Ω(n log n) = ⌈log₂(n!)⌉. *Shell Sort worst case depends on gap sequence (O(n²) for n/2^k, O(n^(3/2)) Hibbard, O(n log² n) Pratt)."
        },
        comparisonTable: {
          title: "Consolidated Master Table — All 10 Sorting Algorithms",
          headers: ["Algorithm", "Best", "Average", "Worst", "Space", "Stable", "In-place", "Adaptive"],
          rows: [
            ["Bubble (w/ flag)", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes", "Yes", "Yes"],
            ["Selection", "O(n²)", "O(n²)", "O(n²)", "O(1)", "No", "Yes", "No"],
            ["Insertion", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes", "Yes", "Yes"],
            ["Merge (Array)", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)", "Yes", "No", "No"],
            ["Quick (Classic)", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)*", "No", "Yes*", "No"],
            ["Heap", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)", "No", "Yes", "No"],
            ["Counting", "O(n + k)", "O(n + k)", "O(n + k)", "O(n + k)", "Yes", "No", "No"],
            ["Radix (LSD)", "O(d(n + b))", "O(d(n + b))", "O(d(n + b))", "O(n + b)", "Yes", "No", "No"],
            ["Bucket", "O(n + k)", "O(n + k)", "O(n²)", "O(n + k)", "Yes†", "No", "No"],
            ["Shell (n/2^k)", "O(n log n)", "O(n^(4/3))–O(n^(3/2))", "O(n²)", "O(1)", "No", "Yes", "Yes"]
          ]
        },
        examples: [
          {
            title: "Python: Instrumented Insertion, Selection, Counting & Shell Sort",
            description: "Compares exact comparison and swap/shift counts on sorted vs unsorted inputs, plus stable right-to-left Counting Sort and Shell Sort.",
            language: "python",
            code:
              "def insertion_sort_stats(arr):\n" +
              "    a = list(arr)\n" +
              "    comps = shifts = 0\n" +
              "    for i in range(1, len(a)):\n" +
              "        key = a[i]\n" +
              "        j = i - 1\n" +
              "        while j >= 0:\n" +
              "            comps += 1\n" +
              "            if a[j] > key:\n" +
              "                a[j + 1] = a[j]\n" +
              "                shifts += 1\n" +
              "                j -= 1\n" +
              "            else:\n" +
              "                break\n" +
              "        a[j + 1] = key\n" +
              "    return a, comps, shifts\n\n" +
              "def selection_sort_stats(arr):\n" +
              "    a = list(arr)\n" +
              "    comps = swaps = 0\n" +
              "    for i in range(len(a) - 1):\n" +
              "        m = i\n" +
              "        for j in range(i + 1, len(a)):\n" +
              "            comps += 1\n" +
              "            if a[j] < a[m]:\n" +
              "                m = j\n" +
              "        if m != i:\n" +
              "            a[i], a[m] = a[m], a[i]\n" +
              "            swaps += 1\n" +
              "    return a, comps, swaps\n\n" +
              "def counting_sort(arr):\n" +
              "    mn, mx = min(arr), max(arr)\n" +
              "    count = [0] * (mx - mn + 1)\n" +
              "    for x in arr: count[x - mn] += 1\n" +
              "    for i in range(1, len(count)): count[i] += count[i - 1]\n" +
              "    out = [0] * len(arr)\n" +
              "    for x in reversed(arr):  # right-to-left keeps stability\n" +
              "        count[x - mn] -= 1\n" +
              "        out[count[x - mn]] = x\n" +
              "    return out\n\n" +
              "def shell_sort(arr):\n" +
              "    a, n = list(arr), len(arr)\n" +
              "    gap = n // 2\n" +
              "    while gap > 0:\n" +
              "        for i in range(gap, n):\n" +
              "            temp, j = a[i], i\n" +
              "            while j >= gap and a[j - gap] > temp:\n" +
              "                a[j] = a[j - gap]; j -= gap\n" +
              "            a[j] = temp\n" +
              "        gap //= 2\n" +
              "    return a\n\n" +
              "sample = [38, 27, 43, 3, 9, 82, 10]\n" +
              "sorted_arr = [1, 2, 3, 4, 5, 6]\n" +
              "print(\"Insertion (sorted):\", insertion_sort_stats(sorted_arr))\n" +
              "print(\"Insertion (sample):\", insertion_sort_stats(sample))\n" +
              "print(\"Selection (sorted):\", selection_sort_stats(sorted_arr))\n" +
              "print(\"Selection (sample):\", selection_sort_stats(sample))\n" +
              "print(\"Counting (dups):\", counting_sort([4, 2, 2, 8, 3, 3, 1]))\n" +
              "print(\"Shell (sample):\", shell_sort(sample))",
            output:
              "Insertion (sorted): ([1, 2, 3, 4, 5, 6], 5, 0)\n" +
              "Insertion (sample): ([3, 9, 10, 27, 38, 43, 82], 15, 11)\n" +
              "Selection (sorted): ([1, 2, 3, 4, 5, 6], 15, 0)\n" +
              "Selection (sample): ([3, 9, 10, 27, 38, 43, 82], 21, 5)\n" +
              "Counting (dups): [1, 2, 2, 3, 3, 4, 8]\n" +
              "Shell (sample): [3, 9, 10, 27, 38, 43, 82]"
          },
          {
            title: "Java: Lomuto Partition Trace & Quick Sort",
            description: "Demonstrates the exact array state after the very first Lomuto partition (pivot = last element = 10), then completes Quick Sort.",
            language: "java",
            code:
              "import java.util.Arrays;\n\n" +
              "public class QuickMergeDemo {\n" +
              "    static int lomutoPartition(int[] a, int lo, int hi) {\n" +
              "        int pivot = a[hi], i = lo - 1;\n" +
              "        for (int j = lo; j < hi; j++) {\n" +
              "            if (a[j] <= pivot) {\n" +
              "                i++;\n" +
              "                int t = a[i]; a[i] = a[j]; a[j] = t;\n" +
              "            }\n" +
              "        }\n" +
              "        int t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;\n" +
              "        return i + 1;\n" +
              "    }\n\n" +
              "    static void quickSort(int[] a, int lo, int hi) {\n" +
              "        if (lo < hi) {\n" +
              "            int p = lomutoPartition(a, lo, hi);\n" +
              "            quickSort(a, lo, p - 1);\n" +
              "            quickSort(a, p + 1, hi);\n" +
              "        }\n" +
              "    }\n\n" +
              "    public static void main(String[] args) {\n" +
              "        int[] a = {38, 27, 43, 3, 9, 82, 10};\n" +
              "        int p = lomutoPartition(a, 0, a.length - 1);\n" +
              "        System.out.println(\"After 1st Lomuto partition (pivot=10, idx=\" + p + \"): \" + Arrays.toString(a));\n" +
              "        quickSort(a, 0, a.length - 1);\n" +
              "        System.out.println(\"Sorted: \" + Arrays.toString(a));\n" +
              "    }\n" +
              "}",
            output:
              "After 1st Lomuto partition (pivot=10, idx=2): [3, 9, 10, 38, 27, 82, 43]\n" +
              "Sorted: [3, 9, 10, 27, 38, 43, 82]"
          }
        ],
        prosCons: {
          advantages: [
            "Picking the right algorithm turns O(n²) bottlenecks into O(n) (Insertion on nearly sorted; Counting/Radix on bounded integers).",
            "Quick Sort offers best real-world cache locality; Merge Sort guarantees stable O(n log n); Heap Sort guarantees O(n log n) in O(1) space."
          ],
          disadvantages: [
            "No single comparison sort is simultaneously O(n log n) worst-case, stable, adaptive, and O(1) auxiliary space.",
            "Non-comparison sorts require extra memory and restricted key domains (small range k, fixed digits d, or uniform distribution)."
          ],
          useCases: [
            "Timsort (Merge + Insertion): Python sorted(), Java Arrays.sort(Object[]) — exploits natural runs & stability.",
            "Introsort (Quick + Heap + Insertion): C++ std::sort() — fast average with guaranteed O(n log n) worst case.",
            "External k-way Merge Sort: DBMS ORDER BY, Sort-Merge Join, large log sorting on disk."
          ]
        },
        examPoints: [
          "Ω(n log n) lower bound (`⌈log₂(n!)⌉`) applies **strictly to comparison-based sorts** — Counting/Radix/Bucket bypass it because they index keys directly.",
          "**Table Note**: In the Master Table, `Quick Space = O(log n)*` is average recursion stack (`O(n)` worst without tail-call optimization); `Bucket Stable = Yes†` assumes a stable inner bucket sort.",
          "Insertion Sort beats Quick/Merge for **small `n` (~≤ 20)** and **nearly sorted arrays** (`O(n + I)`). Selection Sort minimizes **swaps** (`≤ n - 1`).",
          "Lomuto Quick Sort hits **`O(n²)` on all-equal arrays**; Hoare or 3-way Dutch National Flag partition fixes it!",
          "Bubble Sort (with early-exit flag) runs in `O(n)` on already-sorted input; **without** the flag it ALWAYS runs in `Θ(n²)`!",
          "Merge Sort on a **singly linked list** needs NO `O(n)` extra buffer — only `O(log n)` recursion stack!"
        ],
        quickRevision: [
          {
            id: "dsad-sort-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Decision-Tree Lower Bound",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the minimum number of comparisons required in the worst case by ANY comparison-based sorting algorithm to sort 6 distinct elements?",
            options: ["9", "10", "11", "15"],
            correctOptionIndex: 1,
            optionExplanations: [
              "9 comparisons give at most 2^9 = 512 leaves, which is strictly less than 6! = 720 permutations.",
              "Correct! 6! = 720, and 2^9 = 512 < 720 ≤ 1024 = 2^10, so ⌈log₂(6!)⌉ = 10 comparisons.",
              "11 is a valid upper bound (2^11 = 2048 ≥ 720), not the tight information-theoretic minimum.",
              "15 = 6×5/2 is the worst-case comparisons for simple O(n²) sorts like Bubble/Selection, not the optimal bound."
            ],
            answer: "10",
            explanation: "A comparison sort's binary decision tree must have at least n! = 6! = 720 leaves. Minimum height is ⌈log₂(720)⌉ = 10."
          },
          {
            id: "dsad-sort-q2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Pass Identification",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An input array [64, 25, 12, 22, 11] becomes [12, 25, 64, 22, 11] after 2 iterations of the outer loop. Which sorting algorithm produced this state?",
            options: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Quick Sort (first pivot)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "After 2 passes, Bubble Sort places the 2 largest elements at the right end: [12, 22, 11, 25, 64].",
              "After 2 passes, Selection Sort places the 2 globally smallest elements at the left end: [11, 12, 25, 22, 64].",
              "Correct! Insertion Sort sorts only the prefix [64, 25, 12] → [12, 25, 64] while leaving the tail [22, 11] completely untouched.",
              "Quick Sort with pivot 64 puts 64 at the far right end (index 4) after the first partition."
            ],
            answer: "Insertion Sort",
            explanation: "In Insertion Sort, after pass k the first k+1 elements are sorted among themselves and indices k+1..n-1 are completely unexamined."
          },
          {
            id: "dsad-sort-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Sorting Properties",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following sorting algorithms is simultaneously stable, strictly in-place (O(1) extra space), AND adaptive?",
            options: ["Merge Sort", "Heap Sort", "Insertion Sort", "Selection Sort"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Merge Sort is stable, but array Merge Sort is out-of-place (O(n)) and standard Merge Sort is non-adaptive.",
              "Heap Sort is in-place (O(1)), but it is unstable and non-adaptive.",
              "Correct! Insertion Sort is stable (uses strict >), strictly in-place (O(1)), and adaptive (O(n + I) = O(n) on sorted input).",
              "Selection Sort is in-place (O(1)), but it is unstable and non-adaptive (always Θ(n²) comparisons)."
            ],
            answer: "Insertion Sort",
            explanation: "Among classic algorithms, Insertion Sort (and Bubble Sort with an early-exit swapped flag) is stable, O(1) space, and O(n) on already-sorted input."
          },
          {
            id: "dsad-sort-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Recurrence Relations",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Suppose Quick Sort always splits an array of size n into two subproblems of sizes 9n/10 and n/10, taking Θ(n) time to partition. What is its worst-case time complexity?",
            options: ["O(n)", "O(n log n)", "O(n^(1.5))", "O(n²)"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Each recursion level still does Θ(n) partition work across all subproblems, so total work exceeds O(n).",
              "Correct! The recursion tree has height log_{10/9}(n) = Θ(log n) and each level sums to Θ(n), giving Θ(n log n).",
              "Constant-ratio splits never yield polynomial exponent 1.5; the work per level stays linear in n.",
              "O(n²) occurs only for constant-decrement splits like T(n-1) + T(0) + Θ(n), not constant-ratio splits."
            ],
            answer: "O(n log n)",
            explanation: "Any constant-fraction split T(αn) + T((1−α)n) + cn (0 < α < 1) gives tree depth Θ(log n) with cost ≤ cn per level, resulting in Θ(n log n)."
          },
          {
            id: "dsad-sort-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Stability Bug",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student implements Radix Sort (LSD) for 3-digit numbers using Quick Sort as the per-digit sorting subroutine. What goes wrong?",
            codeSnippet: {
              language: "python",
              code:
                "for exp in (1, 10, 100):\n" +
                "    quick_sort(arr, key=lambda x: (x // exp) % 10)"
            },
            options: [
              "It fails only when duplicate numbers exist in the input.",
              "Quick Sort is unstable, so sorting on the tens/hundreds digit destroys the relative order established by lower digits.",
              "Quick Sort cannot accept a key extractor function.",
              "Radix Sort must start from the most significant digit when using Quick Sort."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Even with ALL distinct numbers (e.g., 125 and 121), their hundreds/tens digits tie, so instability breaks their order!",
              "Correct! LSD Radix Sort relies critically on stability: ties in higher digits must retain the order determined by lower digits.",
              "Key functions are completely valid in Python; the algorithm bug is algorithmic instability, not syntax.",
              "Starting from MSD with unstable Quick Sort would still need recursive bucket partitioning; standard LSD Radix specifically needs a stable sort like Counting Sort."
            ],
            answer: "Quick Sort is unstable, so sorting on the tens/hundreds digit destroys the relative order established by lower digits.",
            explanation: "For example, [121, 125] tie on digit 2 (tens) and digit 1 (hundreds); an unstable sort may swap them to [125, 121], producing an unsorted output."
          },
          {
            id: "dsad-sort-q6",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Lomuto Partition",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the array immediately after ONE call to Lomuto partition (pivot = last element) on A = [38, 27, 43, 3, 9, 82, 10]?",
            options: [
              "[3, 9, 10, 27, 38, 43, 82]",
              "[3, 9, 10, 38, 27, 82, 43]",
              "[9, 3, 10, 38, 27, 43, 82]",
              "[3, 9, 38, 27, 43, 82, 10]"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "This is fully sorted; one Lomuto partition only places pivot 10 at index 2 without sorting elements > 10.",
              "Correct! Only 3 and 9 are ≤ 10, so they swap into indices 0 and 1 (displacing 38 and 27 to indices 3 and 4), then pivot 10 swaps with index 2 (43), leaving [3, 9, 10, 38, 27, 82, 43].",
              "3 is scanned before 9 and placed at index 0 first, so 3 precedes 9 (not 9 before 3).",
              "The final step of Lomuto swaps pivot A[hi] with A[i+1], so 10 cannot remain at index 6."
            ],
            answer: "[3, 9, 10, 38, 27, 82, 43]",
            explanation: "Trace: j=3 (3≤10): i=0 swap A[0],A[3] → [3,27,43,38,9,82,10]; j=4 (9≤10): i=1 swap A[1],A[4] → [3,9,43,38,27,82,10]; end: swap A[2],A[6] → [3,9,10,38,27,82,43]."
          },
          {
            id: "dsad-sort-q7",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            subtopic: "All-Equal & Sorted Traps",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Standard Merge Sort requires O(n) auxiliary space on arrays, whereas it requires only O(log n) auxiliary space on singly linked lists.\nReason (R): On linked lists, nodes can be relinked in-place in O(1) extra space during merge, leaving only the O(log n) recursion stack.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Contiguous arrays require an O(n) buffer for simple stable merging, whereas linked-list nodes just update next pointers in O(1) space per merge, leaving only O(log n) stack space.",
              "R directly explains the exact mechanism behind A's space difference.",
              "R is completely true—merging two sorted linked lists requires only pointer manipulation (O(1) extra heap space).",
              "A is true—it is one of the most tested space-complexity distinctions in GATE and SEBI IT."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation: "Bottom-up iterative Merge Sort on a linked list can even reduce auxiliary space to O(1)!"
          },
          {
            id: "dsad-sort-q8",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Practical Algorithm Selection",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A flash-memory microcontroller has tiny RAM (so O(1) extra space is mandatory), very expensive write cycles (so swaps must be minimized), and stores n = 40 records. Which classic algorithm minimizes total swaps?",
            options: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Quick Sort"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Bubble Sort performs up to n(n-1)/2 = 780 swaps on reverse-sorted input—terrible for flash wear.",
              "Correct! Selection Sort performs at most n - 1 = 39 swaps regardless of input order, while using O(1) auxiliary space.",
              "Insertion Sort performs up to n(n-1)/2 = 780 shifts/writes in the worst case.",
              "Quick Sort averages O(n log n) swaps and uses recursion stack memory."
            ],
            answer: "Selection Sort",
            explanation: "Among classic O(n²) sorts, Selection Sort guarantees ≤ n - 1 swaps (Cycle Sort is even lower for exact cycle writes, though rarely used for n=40)."
          }
        ]
      },

      // =========================================================================
      // CONCEPT 2: HEAPS & PRIORITY QUEUES — COMPLETE EXAM GUIDE (6 MCQs)
      // =========================================================================
      {
        id: "dsad-heap-mastery",
        title: "Heaps & Priority Queues — Complete Exam Guide",
        difficulty: "Intermediate",
        estimatedReadMins: 22,
        subtopic: "Binary Heaps & O(n) Build-Heap",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Build-Heap O(n) proof, min/max element location, heapify, array indexing" },
          { exam: "SEBI", priority: "High", note: "Priority queue ops, Top-K pattern, Heap vs BST comparison" },
          { exam: "RBI", priority: "High", note: "Min/Max heap properties, Heap Sort complexity, OS scheduling" },
          { exam: "TRE", priority: "High", note: "Insertion/deletion array trace, index formulas, complete binary tree rules" }
        ],
        syllabusTags: [
          "Binary Heap",
          "Priority Queue",
          "Heapify & Build-Heap",
          "Heap Sort",
          "Top-K & K-Way Merge"
        ],
        definition:
          "A **Binary Heap** is a **Complete Binary Tree (CBT)** stored compactly in a contiguous array (zero pointers!) that satisfies the **heap-order property**: in a **Max-Heap**, every parent key is `≥` both its children (root = global maximum); in a **Min-Heap**, every parent key is `≤` both its children (root = global minimum). It is the canonical backing structure for the **Priority Queue ADT**.",
        whyItExists:
          "A plain unsorted array gives `O(1)` insert but `O(n)` extract-max; a sorted array gives `O(1)` extract-max but `O(n)` insert. A binary heap balances BOTH operations at **`O(log n)`** while offering **`O(1)` peek**, **`O(n)` bulk construction** (beating `O(n log n)` repeated insertion!), zero pointer overhead, and optimal cache-friendly array layout.",
        howItWorks:
          "### 1. Structural & Heap-Order Properties\n" +
          "- **Complete Binary Tree (CBT)**: Every level is completely filled except possibly the last, which is filled strictly **left-to-right**. Height of an `n`-node heap is ALWAYS **`h = ⌊log₂ n⌋`** (edge-based).\n" +
          "- **Partial Order (NOT BST total order!)**: Siblings have NO ordering constraint relative to each other! Knowing `A[i]` is larger than its children tells you nothing about `A[i]` vs its cousins/uncles.\n" +
          "- **Where is the minimum in a Max-Heap?** ALWAYS among the **`⌈n/2⌉` leaves** (`A[⌊n/2⌋ .. n-1]` in 0-based) → finding min in a Max-Heap takes **`Θ(n)`**!\n\n" +
          "### 2. Array Index Formulas (Memorize BOTH Conventions!)\n" +
          "- **0-Based Indexing** (`A[0..n-1]` — C/C++/Java/Python):\n" +
          "  - Root: `0` · Parent(`i`): **`⌊(i - 1) / 2⌋`** (`i > 0`)\n" +
          "  - Left child(`i`): **`2i + 1`** · Right child(`i`): **`2i + 2`**\n" +
          "  - Last non-leaf (internal) node: **`⌊n / 2⌋ - 1`** · Leaves: **`⌊n / 2⌋` to `n - 1`**\n" +
          "- **1-Based Indexing** (`A[1..n]` — CLRS/GATE exams):\n" +
          "  - Root: `1` · Parent(`i`): **`⌊i / 2⌋`** (`i > 1`)\n" +
          "  - Left child(`i`): **`2i`** · Right child(`i`): **`2i + 1`**\n" +
          "  - Last non-leaf node: **`⌊n / 2⌋`** · Leaves: **`⌊n / 2⌋ + 1` to `n`**\n\n" +
          "### 3. Heapify (Sift-Down) vs Sift-Up\n" +
          "- **`siftDown(i)` (Max-Heapify)**: Assumes left and right subtrees of `i` are ALREADY valid heaps; compares `A[i]` with its left & right children, swaps with the **larger** child if violated, and repeats downward. Worst time = `O(h_i)` (`h_i` = height of node `i`, max `O(log n)`).\n" +
          "- **`siftUp(i)` (Percolate-Up)**: Used on `insert` and `increaseKey` (Max-Heap) / `decreaseKey` (Min-Heap). Compares `A[i]` with parent; swaps upward while heap order is violated. Worst time = `O(log n)`.\n\n" +
          "### 4. Exact Proof: Why `Build-Heap` Is **`O(n)`** and NOT `O(n log n)`!\n" +
          "Floyd's bottom-up `Build-Heap` runs `siftDown(i)` from `i = ⌊n/2⌋ - 1` down to `0` (skipping all `⌈n/2⌉` leaves whose height is `0`!).\n" +
          "- At height `h` above the bottom (`h = 0` for leaves, `h = ⌊log₂ n⌋` for root), there are at most **`⌈n / 2^(h+1)⌉`** nodes.\n" +
          "- Each node at height `h` takes at most `O(h)` work (≤ `2h` comparisons, ≤ `h` swaps).\n" +
          "- Total work:\n" +
          "  `T(n) ≤ ∑_{h=0}^{⌊log₂ n⌋} ⌈n / 2^(h+1)⌉ · O(h) = O(n · ∑_{h=0}^{∞} h / 2^h)`\n" +
          "- Using the calculus identity `∑_{h=0}^{∞} h·x^h = x / (1 - x)²` at `x = 1/2`:\n" +
          "  `∑_{h=0}^{∞} h / 2^h = (1/2) / (1/2)² = 2`\n" +
          "- Therefore: **`T(n) = O(n)`**! (Tighter constant: at most **`2n - 2`** comparisons and **`n`** swaps!)\n" +
          "- **Contrast with `n` repeated `insert()` calls (top-down)**: Almost half the nodes (`n/2`) are leaves at depth `⌊log₂ n⌋`, so each `siftUp` can travel `log n` levels → **`O(n log n)` worst case!**\n\n" +
          "### 5. All Core Heap Operations (Exact Mechanics)\n" +
          "- **Peek / Find-Max (or Min)**: Return `A[0]` → **`O(1)`**.\n" +
          "- **Insert(key)**: Append at `A[n]`, `n++`, call `siftUp(n - 1)` → **`O(log n)`** worst, `O(1)` average!\n" +
          "- **Extract-Max (or Min)**: Save `A[0]`, move `A[n-1]` to `A[0]`, `n--`, call `siftDown(0)` → **`O(log n)`**.\n" +
          "- **Increase-Key (Max-Heap) / Decrease-Key (Min-Heap)**: Update value, then call **`siftUp(i)`** → **`O(log n)`**.\n" +
          "- **Decrease-Key (Max-Heap) / Increase-Key (Min-Heap)**: Update value, then call **`siftDown(i)`** → **`O(log n)`**.\n" +
          "- **Delete Arbitrary Index `i`**: Replace `A[i] = A[n-1]`, `n--`, then siftUp (if moved up) OR siftDown (if moved down) — equivalently, promote key to `+∞` (Max-Heap) / `-∞` (Min-Heap) and call `Extract` → **`O(log n)`** (finding the key's index first takes **`O(n)`** if no position map!).\n" +
          "- **Merge Two Binary Heaps (sizes `n, m`)**: Concatenate arrays & call `Build-Heap` → **`O(n + m)`** (Binomial/Fibonacci heaps merge faster: `O(log n)` / `O(1)`!).\n" +
          "- **Search Arbitrary Key**: Must scan array → **`O(n)`**!\n\n" +
          "### 6. High-Yield Applications & Exam Tricks\n" +
          "- **Top-K Largest Elements** (or K-th largest): Maintain a **MIN-Heap of size `K`**! (Root = K-th largest; if new element > root, replace root & siftDown → **`O(n log K)`** time, **`O(K)`** space! Using a Max-Heap of size n takes `O(n + K log n)`.)\n" +
          "- **Top-K Smallest Elements**: Maintain a **MAX-Heap of size `K`**!\n" +
          "- **Merge K Sorted Lists (total `N` elements)**: Min-Heap of size `K` holding 1 frontier node per list → **`O(N log K)`**.\n" +
          "- **Running Median**: Max-Heap for lower half + Min-Heap for upper half (sizes differ by ≤ 1) → `O(log n)` insert, `O(1)` median!\n" +
          "- **OS Process Scheduling / Dijkstra / Prim / Huffman Coding**: Priority queue extracts minimum priority/distance/frequency repeatedly.",
        keyDetails: [
          "**Build-Heap vs n Inserts**: Bottom-up `Build-Heap` = **`Θ(n)`** (tight ≤ 2n comparisons); Top-down `n` repeated `insert()` = **`O(n log n)`** worst case (though `O(n)` average on random input!).",
          "**Min in Max-Heap / Max in Min-Heap**: Always lives in the leaves (`⌊n/2⌋..n-1`, 0-based), so finding it takes **`Θ(n)`** time!",
          "**k-th Largest in Max-Heap (Distinct Keys)**: Can lie ONLY in the top `k` levels (depth `0..k-1`, actually among the first `2^k - 1` nodes); e.g., 2nd largest is ALWAYS one of `A[1]` or `A[2]` (`O(1)`!), 3rd largest is among children of root or children of the larger child!",
          "**Top-K Trap**: For **K largest** elements use a **MIN-Heap** of size `K` (evict the smallest of the top-K candidates in `O(log K)`). Opposite heap type!",
          "**Heap ≠ BST**: Inorder traversal of a heap is NOT sorted! Searching an arbitrary element in a heap takes **`O(n)`**, NOT `O(log n)`.",
          "**Deleting Root & Extracting in Sorted Order**: Heap Sort runs `Build-Max-Heap` (`O(n)`) + `n-1` `Extract-Max` (`O(n log n)`) = **`O(n log n)`** always, **`O(1)`** space, **unstable**.",
          "**Fibonacci Heap Bonus Fact**: `decreaseKey` = `O(1)` amortized, `extractMin` = `O(log n)` amortized → speeds Dijkstra to `O(E + V log V)`."
        ],
        workedExample: {
          title: "Floyd's Bottom-Up Build-Max-Heap on `[4, 1, 3, 2, 16, 9, 10, 14, 8, 7]` (n = 10)",
          scenario:
            "0-based array indices 0..9. Last non-leaf index = ⌊10/2⌋ - 1 = 4. Leaves are indices 5..9 (skipped!).\n" +
            "• i = 4 (val 16): child index 9 (val 7). 16 > 7 → no swap.\n" +
            "• i = 3 (val 2): children idx 7 (14), idx 8 (8). Swap 2 ↔ 14 → [4, 1, 3, 14, 16, 9, 10, 2, 8, 7].\n" +
            "• i = 2 (val 3): children idx 5 (9), idx 6 (10). Swap 3 ↔ 10 → [4, 1, 10, 14, 16, 9, 3, 2, 8, 7].\n" +
            "• i = 1 (val 1): children idx 3 (14), idx 4 (16). Swap 1 ↔ 16, then idx 4 (1) ↔ idx 9 (7) → [4, 16, 10, 14, 7, 9, 3, 2, 8, 1].\n" +
            "• i = 0 (val 4): swap 4 ↔ 16 (idx 1), then 4 ↔ 14 (idx 3), then 4 ↔ 8 (idx 8) → [16, 14, 10, 8, 7, 9, 3, 2, 4, 1].",
          expectedOutcome:
            "Final Max-Heap: [16, 14, 10, 8, 7, 9, 3, 2, 4, 1] built using only 14 comparisons and 7 swaps (well below 2n = 20 comparisons and n = 10 swaps)."
        },
        visual: {
          title: "Max-Heap Tree Representation (n = 10)",
          caption: "After Build-Max-Heap on [4, 1, 3, 2, 16, 9, 10, 14, 8, 7]: every parent ≥ children; height h = ⌊log₂ 10⌋ = 3.",
          spec: {
            kind: "tree",
            viewBoxWidth: 640,
            viewBoxHeight: 270,
            nodes: [
              { id: "0", x: 320, y: 32, label: "16", sub: "i=0", highlight: "accent" },
              { id: "1", x: 170, y: 100, label: "14", sub: "i=1", highlight: "warn" },
              { id: "2", x: 470, y: 100, label: "10", sub: "i=2", highlight: "warn" },
              { id: "3", x: 95, y: 170, label: "8", sub: "i=3" },
              { id: "4", x: 245, y: 170, label: "7", sub: "i=4" },
              { id: "5", x: 395, y: 170, label: "9", sub: "i=5", highlight: "success" },
              { id: "6", x: 545, y: 170, label: "3", sub: "i=6", highlight: "success" },
              { id: "7", x: 55, y: 240, label: "2", sub: "i=7", highlight: "success" },
              { id: "8", x: 135, y: 240, label: "4", sub: "i=8", highlight: "success" },
              { id: "9", x: 205, y: 240, label: "1", sub: "i=9", highlight: "success" }
            ],
            edges: [
              { from: "0", to: "1", highlight: true },
              { from: "0", to: "2" },
              { from: "1", to: "3", highlight: true },
              { from: "1", to: "4" },
              { from: "2", to: "5" },
              { from: "2", to: "6" },
              { from: "3", to: "7" },
              { from: "3", to: "8" },
              { from: "4", to: "9" }
            ]
          },
          components: [
            { label: "Root (i=0)", desc: "Always holds global maximum (16); Peek = O(1)." },
            { label: "Internal Nodes (i=0..4)", desc: "Only these ⌊n/2⌋ = 5 nodes run siftDown during Build-Heap." },
            { label: "Leaves (i=5..9, green)", desc: "⌈n/2⌉ = 5 leaves — global minimum (1) is guaranteed to live here." }
          ],
          walkthroughSteps: [
            "Verify CBT shape: levels 0, 1, 2 are completely full; level 3 fills strictly left-to-right (indices 7, 8, 9).",
            "Notice sibling order is unconstrained: 8 < 9 even though 9 sits in the right subtree (unlike a BST!).",
            "Global minimum (1) sits at leaf index 9 — never inside internal nodes when keys are distinct."
          ]
        },
        extraVisuals: [
          {
            title: "Compact 0-Based Array Storage & Child Pointers",
            caption: "No left/right pointers needed: parent(i) = ⌊(i-1)/2⌋, left(i) = 2i+1, right(i) = 2i+2.",
            spec: {
              kind: "memory-array",
              cells: [
                { index: "0", value: "16", highlight: "accent" },
                { index: "1", value: "14", highlight: "warn" },
                { index: "2", value: "10", highlight: "warn" },
                { index: "3", value: "8" },
                { index: "4", value: "7" },
                { index: "5", value: "9", highlight: "success" },
                { index: "6", value: "3", highlight: "success" },
                { index: "7", value: "2", highlight: "success" },
                { index: "8", value: "4", highlight: "success" },
                { index: "9", value: "1", highlight: "success" }
              ],
              pointers: [
                { label: "root", cellIndex: 0, color: "accent" },
                { label: "last internal", cellIndex: 4, color: "warn" },
                { label: "first leaf", cellIndex: 5, color: "success" }
              ],
              bracket: { from: 5, to: 9, label: "Leaves (⌈n/2⌉ = 5, skipped in Build-Heap)" }
            },
            components: [
              { label: "i = 1 (val 14)", desc: "Children are 2(1)+1 = 3 (val 8) and 2(1)+2 = 4 (val 7)." },
              { label: "Parent of i = 9", desc: "⌊(9-1)/2⌋ = 4 (val 7)." }
            ],
            walkthroughSteps: [
              "In 1-based exams, shift every index up by +1 so left = 2i, right = 2i+1, parent = ⌊i/2⌋.",
              "Check bracket: indices 5..9 are leaves because 2(5)+1 = 11 ≥ n (10)."
            ]
          }
        ],
        complexity: {
          timeBest: "O(1) [Peek] · O(n) [Build-Heap]",
          timeAverage: "O(1) [Insert avg] · O(log n) [Extract/Delete]",
          timeWorst: "O(log n) [Insert/Extract/KeyUpdate] · O(n) [Build-Heap/Search/Merge]",
          space: "O(n) array storage (O(1) auxiliary pointers!)",
          notes: "Heap Sort takes O(n log n) worst/avg/best time and O(1) auxiliary space."
        },
        comparisonTable: {
          title: "Binary Heap vs Unbalanced BST vs Balanced BST (AVL / Red-Black)",
          headers: ["Operation / Property", "Binary Heap (Array)", "Unbalanced BST", "Balanced BST (AVL / RB)"],
          rows: [
            ["Build from n items", "O(n) [Floyd]", "O(n log n) avg / O(n²) worst", "O(n log n)"],
            ["Find Min / Max", "O(1) one end / O(n) other", "O(h) [O(n) worst]", "O(log n) [both ends!]"],
            ["Search arbitrary key", "O(n)", "O(h) [O(n) worst]", "O(log n)"],
            ["Insert", "O(log n) worst / O(1) avg", "O(h) [O(n) worst]", "O(log n)"],
            ["Extract Min or Max", "O(log n) [heap's end]", "O(h) [O(n) worst]", "O(log n) [either end]"],
            ["Delete arbitrary node", "O(log n) w/ index (O(n) search)", "O(h)", "O(log n)"],
            ["Sorted order output", "O(n log n) [Heap Sort]", "O(n) [Inorder]", "O(n) [Inorder]"],
            ["Pointer overhead", "None (compact array)", "2 pointers/node", "2–3 pointers + color/bf"]
          ]
        },
        examples: [
          {
            title: "Python: Floyd O(n) Build-Max-Heap + Min-Heap Top-K",
            description: "Counts exact comparisons & swaps in Build-Max-Heap and finds Top-3 largest using a Min-Heap of size K=3.",
            language: "python",
            code:
              "import heapq\n\n" +
              "def build_max_heap(arr):\n" +
              "    a = list(arr)\n" +
              "    n = len(a)\n" +
              "    comps, swaps = [0], [0]\n" +
              "    def sift_down(i):\n" +
              "        while True:\n" +
              "            largest, l, r = i, 2 * i + 1, 2 * i + 2\n" +
              "            if l < n:\n" +
              "                comps[0] += 1\n" +
              "                if a[l] > a[largest]: largest = l\n" +
              "            if r < n:\n" +
              "                comps[0] += 1\n" +
              "                if a[r] > a[largest]: largest = r\n" +
              "            if largest != i:\n" +
              "                a[i], a[largest] = a[largest], a[i]\n" +
              "                swaps[0] += 1\n" +
              "                i = largest\n" +
              "            else:\n" +
              "                break\n" +
              "    for i in range(n // 2 - 1, -1, -1):\n" +
              "        sift_down(i)\n" +
              "    return a, comps[0], swaps[0]\n\n" +
              "nums = [4, 1, 3, 2, 16, 9, 10, 14, 8, 7]\n" +
              "heap, c, s = build_max_heap(nums)\n" +
              "print(\"Build-Max-Heap:\", heap, f\"comps={c}, swaps={s}\")\n" +
              "k, top_k = 3, []\n" +
              "for x in nums:\n" +
              "    if len(top_k) < k: heapq.heappush(top_k, x)\n" +
              "    elif x > top_k[0]: heapq.heapreplace(top_k, x)\n" +
              "print(\"Top-3 via Min-Heap:\", sorted(top_k, reverse=True))\n" +
              "print(\"3rd largest (heap root):\", top_k[0])",
            output:
              "Build-Max-Heap: [16, 14, 10, 8, 7, 9, 3, 2, 4, 1] comps=14, swaps=7\n" +
              "Top-3 via Min-Heap: [16, 14, 10]\n" +
              "3rd largest (heap root): 10"
          },
          {
            title: "Java: K-th Largest via PriorityQueue (Min-Heap of Size K)",
            description: "Java's PriorityQueue is a Min-Heap by default; keeping size capped at K extracts K-th largest in O(n log K) time and O(K) space.",
            language: "java",
            code:
              "import java.util.PriorityQueue;\n" +
              "import java.util.Arrays;\n\n" +
              "public class HeapTopK {\n" +
              "    public static void main(String[] args) {\n" +
              "        int[] nums = {4, 1, 3, 2, 16, 9, 10, 14, 8, 7};\n" +
              "        int k = 3;\n" +
              "        PriorityQueue<Integer> minHeap = new PriorityQueue<>();\n" +
              "        for (int x : nums) {\n" +
              "            minHeap.offer(x);\n" +
              "            if (minHeap.size() > k) minHeap.poll();\n" +
              "        }\n" +
              "        System.out.println(\"Min-Heap of size \" + k + \" (root = 3rd largest): \" + minHeap.peek());\n" +
              "        int[] top = new int[k];\n" +
              "        for (int i = k - 1; i >= 0; i--) top[i] = minHeap.poll();\n" +
              "        System.out.println(\"Top-3 descending: \" + Arrays.toString(top));\n" +
              "    }\n" +
              "}",
            output:
              "Min-Heap of size 3 (root = 3rd largest): 10\n" +
              "Top-3 descending: [16, 14, 10]"
          }
        ],
        prosCons: {
          advantages: [
            "O(1) peek, O(n) bulk Build-Heap, and O(log n) insert/extract-priority without pointer memory overhead.",
            "Guaranteed CBT height ⌊log₂ n⌋ — cannot degenerate to a skewed linked list like an unbalanced BST."
          ],
          disadvantages: [
            "O(n) arbitrary search, O(n) opposite-extremum lookup (min in Max-Heap), and O(n + m) merge for binary heaps.",
            "Unstable ordering for equal priorities unless augmented with a sequence/tie-breaker counter."
          ],
          useCases: [
            "Top-K streams, K-th largest/smallest, Merge-K sorted files, running median (two heaps).",
            "Dijkstra's shortest path, Prim's MST, Huffman coding, OS priority scheduling & discrete-event simulation."
          ]
        },
        examPoints: [
          "Bottom-up `Build-Heap` = **`Θ(n)`** (exact ≤ 2n comps); `n` sequential `insert()` = **`O(n log n)`** worst case.",
          "Memorize **both** index formulas: 0-based (`2i+1, 2i+2, ⌊(i-1)/2⌋`) vs 1-based (`2i, 2i+1, ⌊i/2⌋`).",
          "Finding the **minimum** in a Max-Heap of `n` distinct elements takes **`Θ(n)`** (check all `⌈n/2⌉` leaves!).",
          "The **2nd largest** in a Max-Heap is always at depth 1 (root's children); the **k-th largest** can be found in `O(k log k)` using an auxiliary heap!",
          "Top-**K largest** → **MIN-Heap** of size K (`O(n log K)`). Top-**K smallest** → **MAX-Heap** of size K!",
          "A sorted array in descending order IS already a valid Max-Heap; an ascending array IS already a valid Min-Heap."
        ],
        quickRevision: [
          {
            id: "dsad-heap-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Build-Heap Complexity",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the tight worst-case time complexity of Floyd's bottom-up Build-Heap on an unsorted array of n elements, and which mathematical series proves it?",
            options: [
              "O(n log n), because ∑ h = O(n log n)",
              "O(n), because ∑_{h=0}^{∞} h / 2^h = 2",
              "O(n log log n), because leaves take O(log n)",
              "O(n), because ∑_{h=0}^{∞} 1 / 2^h = 1"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Treating all n nodes as taking O(log n) vastly overcounts because half the nodes are leaves (height 0)!",
              "Correct! At height h there are ≤ ⌈n/2^(h+1)⌉ nodes doing O(h) work; ∑ h/2^h converges to 2, yielding O(n).",
              "Leaves have height 0 and do zero sift-down work, never O(log n).",
              "∑ 1/2^h counts nodes (not height-weighted sift-down work); the height factor h makes it h/2^h = 2."
            ],
            answer: "O(n), because ∑_{h=0}^{∞} h / 2^h = 2",
            explanation: "Exact bound: T(n) ≤ ∑_{h=0}^{⌊log₂ n⌋} ⌈n / 2^(h+1)⌉ · c·h ≤ (cn/2) ∑ h/2^h = cn = O(n) (≤ 2n comparisons)."
          },
          {
            id: "dsad-heap-q2",
            type: "Code-Tracing",
            difficulty: "Beginner",
            subtopic: "Heap Insertion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Insert key 45 into the 0-based Max-Heap [50, 30, 40, 10, 20, 35, 25]. What is the resulting heap array?",
            options: [
              "[50, 45, 40, 30, 20, 35, 25, 10]",
              "[50, 45, 40, 10, 20, 35, 25, 30]",
              "[50, 30, 45, 10, 20, 35, 25, 40]",
              "[50, 30, 40, 45, 20, 35, 25, 10]"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Append 45 at index 7; parent idx 3 (10) < 45 → swap; parent idx 1 (30) < 45 → swap; parent idx 0 (50) ≥ 45 → stop!",
              "Swapping 45 directly with 30 leaves 10 at index 3 below 30 at index 7, violating Max-Heap order.",
              "Index 7's parent path is 7 → 3 → 1 → 0, never visiting index 2 (40).",
              "After swapping with 10, 45 (idx 3) is still > its parent 30 (idx 1), so sift-up does not stop there."
            ],
            answer: "[50, 45, 40, 30, 20, 35, 25, 10]",
            explanation: "In 0-based indexing: parent(7)=3 (10), parent(3)=1 (30), parent(1)=0 (50). Two swaps bubble 45 to index 1."
          },
          {
            id: "dsad-heap-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Heap Order Property",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a Max-Heap containing n = 63 distinct integers stored in a 0-based array A[0..62], what is the tightest worst-case time complexity to find the MINIMUM element?",
            options: ["O(1)", "O(log n)", "O(√n)", "Θ(n)"],
            correctOptionIndex: 3,
            optionExplanations: [
              "O(1) finds the maximum at A[0]; the minimum can sit in any of the 32 leaves.",
              "A Max-Heap gives no ordering between left and right subtrees, so binary descent cannot locate the minimum.",
              "There is no √n structure inside a binary heap.",
              "Correct! With distinct keys, the minimum MUST reside among the ⌈n/2⌉ = 32 leaves (indices 31..62), requiring Θ(n) scan."
            ],
            answer: "Θ(n)",
            explanation: "Heap property only enforces parent > child. Any leaf (indices ⌊n/2⌋..n-1) can hold the minimum, so scanning all ⌈n/2⌉ leaves takes Θ(n)."
          },
          {
            id: "dsad-heap-q4",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Top-K Pattern",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A SEBI surveillance system receives a continuous stream of n = 10⁷ trade values and must track the K = 100 largest trades using minimal memory. Which heap design is optimal?",
            options: [
              "Max-Heap of size n",
              "Min-Heap of size K",
              "Max-Heap of size K",
              "Sorted array of size n"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "A Max-Heap of size n wastes O(n) memory storing 10⁷ elements instead of 100.",
              "Correct! A Min-Heap of size K = 100 stores the top 100 trades; root is the 100th largest cutoff. Incoming trade > root replaces root in O(log K)!",
              "A Max-Heap of size K puts the LARGEST element at the root, so you cannot cheaply compare/evict the 100th-largest element.",
              "Maintaining a sorted array of size n costs O(n) memory and O(n) per shift."
            ],
            answer: "Min-Heap of size K",
            explanation: "Keeping the K largest items uses a Min-Heap of capacity K: O(K) space and O(n log K) total time (streaming-friendly!)."
          },
          {
            id: "dsad-heap-q5",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Array Indexing & Leaves",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a 1-based binary heap with n = 15 nodes, what are (a) the parent index of node 13, (b) the right child index of node 5, and (c) the index range of all leaf nodes?",
            options: [
              "(a) 6, (b) 11, (c) 8 to 15",
              "(a) 6, (b) 12, (c) 7 to 15",
              "(a) 7, (b) 11, (c) 8 to 15",
              "(a) 5, (b) 10, (c) 8 to 14"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! 1-based: parent(13) = ⌊13/2⌋ = 6; right(5) = 2×5+1 = 11; leaves = ⌊15/2⌋+1 .. 15 = 8..15.",
              "Right child in 1-based is 2i+1 = 11 (not 12), and node 7 is internal (children 14, 15)!",
              "parent(13) = ⌊13/2⌋ = 6, not ⌈13/2⌉ = 7.",
              "parent(13) is 6, right child of 5 is 11 (10 is left child), and index 15 is valid in 1-based indexing."
            ],
            answer: "(a) 6, (b) 11, (c) 8 to 15",
            explanation: "1-based heap formulas: parent = ⌊i/2⌋, left = 2i, right = 2i+1, leaves = ⌊n/2⌋+1 .. n (8 leaves for n = 15)."
          },
          {
            id: "dsad-heap-q6",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Heap vs Balanced BST",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which operation is strictly FASTER asymptotically in a Binary Heap than in a self-balancing BST (AVL / Red-Black Tree)?",
            options: [
              "Searching for an arbitrary key x",
              "Printing all n keys in sorted order",
              "Building the data structure from n unsorted keys",
              "Finding BOTH the minimum and the maximum"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Arbitrary search is O(n) in a heap vs O(log n) in a balanced BST (BST is faster!).",
              "Both take Θ(n log n) starting from unsorted input, and once built, BST inorder prints sorted in O(n) while Heap Sort still takes O(n log n).",
              "Correct! Floyd's Build-Heap takes O(n), whereas building a balanced BST from n unsorted keys takes Ω(n log n) (otherwise sorting would violate the comparison lower bound!).",
              "A balanced BST finds both min and max in O(log n) (or O(1) with cached pointers); a single heap takes O(n) for the opposite extreme."
            ],
            answer: "Building the data structure from n unsorted keys",
            explanation: "Because a heap only maintains a partial order, Floyd's Build-Heap builds it in Θ(n), beating balanced BST construction (Θ(n log n))."
          }
        ]
      },

      // =========================================================================
      // CONCEPT 3: THREADED, EXPRESSION, RECONSTRUCTION & B/B+ TREES (6 MCQs)
      // =========================================================================
      {
        id: "dsad-trees-exam-pack",
        title: "Threaded Binary Trees, Expression Trees, Traversal Reconstruction & B/B+ Tree Formulas",
        difficulty: "Advanced",
        estimatedReadMins: 26,
        subtopic: "Advanced Tree Structures & Formulas",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Traversal reconstruction, AVL min nodes, B/B+ tree order & disk I/O" },
          { exam: "SEBI", priority: "High", note: "B vs B+ indexing, expression evaluation, tree height/node bounds" },
          { exam: "RBI", priority: "High", note: "B+ tree range queries, binary tree node formulas, traversals" },
          { exam: "TRE", priority: "High", note: "Threaded tree purpose, infix/prefix/postfix, full/complete counts" }
        ],
        syllabusTags: [
          "Threaded Binary Trees",
          "Expression Trees",
          "Tree Reconstruction",
          "AVL & CBT Node Bounds",
          "B-Tree & B+ Tree Formulas"
        ],
        definition:
          "This exam pack unifies four high-scoring tree topics tested across DSA and DBMS: **(1) Threaded Binary Trees** (reclaiming wasted null pointers for `O(1)`-space inorder traversal), **(2) Expression Trees** (bridging Infix, Prefix, and Postfix notations), **(3) Traversal Reconstruction & Structural Bounds** (exact uniqueness rules, Catalan counts, Full/Complete/Perfect/AVL/k-ary formulas), and **(4) B-Tree vs B+ Tree Disk-Block Formulas** (order, fanout, leaf capacity, min/max keys, height, and disk I/O).",
        whyItExists:
          "Standard binary trees waste more than half their pointer fields (`n + 1` of `2n` pointers are `NULL`), recursive traversals cost `O(h)` stack space, arithmetic expressions need ambiguity-free trees in compilers, and relational databases cannot fit binary trees in RAM or survive `log₂(10⁹) ≈ 30` random disk seeks—motivating high-fanout `B-Trees` and `B+ Trees` (height 3–4 for millions of rows!).",
        howItWorks:
          "### 1. Threaded Binary Trees (Eliminating Stack & Recursion)\n" +
          "- In any `n`-node binary tree, there are `2n` child pointers and exactly `n - 1` real edges → **`2n - (n - 1) = n + 1` NULL pointers** (~50% wasted!).\n" +
          "- **Single-Threaded**: Repurpose only `right == NULL` to point to the **inorder successor** (right-threaded), OR only `left == NULL` to the **inorder predecessor** (left-threaded).\n" +
          "- **Double-Threaded**: Repurpose **both** null pointers! Each node carries two 1-bit flags `lthread` and `rthread` (`true` = thread, `false` = real child), often anchored to a dummy header node so the rightmost/leftmost threads wrap cleanly without NULL checks.\n" +
          "- **Inorder Traversal (`O(n)` time, `O(1)` auxiliary space!)**: Jump to `leftMost(root)`; loop: visit `cur`; if `cur.rthread` follow `cur = cur.right` (direct successor!), else `cur = leftMost(cur.right)`.\n\n" +
          "### 2. Expression Trees (Infix, Prefix & Postfix)\n" +
          "- **Leaves** = operands; **Internal nodes** = operators (binary operators have 2 children; unary has 1).\n" +
          "- **Inorder** = Infix (MUST emit parentheses around subexpressions to preserve precedence/associativity!).\n" +
          "- **Preorder** = Prefix (Polish Notation — unambiguous, NO parentheses needed!).\n" +
          "- **Postorder** = Postfix (Reverse Polish Notation — unambiguous, NO parentheses needed!).\n" +
          "- **Build from Postfix (`O(n)`)**: Scan left-to-right with a stack: push operand leaf; on operator, pop **`right` FIRST**, then pop **`left`**, create `Node(op, left, right)`, push back! (Reversing pop order breaks `-` and `/`!)\n\n" +
          "### 3. Traversal Reconstruction Uniqueness Rules\n" +
          "- **Inorder + Preorder → UNIQUE binary tree!** (First item of Preorder is root; locate root in Inorder to split exact left & right subtrees.)\n" +
          "- **Inorder + Postorder → UNIQUE binary tree!** (Last item of Postorder is root; locate root in Inorder to split left & right subtrees.)\n" +
          "- **Inorder + Level-Order → UNIQUE binary tree!**\n" +
          "- **Preorder + Postorder → NOT unique** for a general binary tree! When a node has only 1 child, you cannot distinguish whether it is a **left child** or **right child** (e.g., `Pre = AB, Post = BA` fits BOTH `A.left = B` and `A.right = B`!). **Exam Exception**: **Full (Strict) Binary Tree** (every node has 0 or 2 children) IS uniquely determined by Preorder + Postorder!\n" +
          "- **BST Special Case**: **Preorder ALONE** or **Postorder ALONE** (or Level-Order alone) uniquely reconstructs a BST because Inorder is implicitly `sort(keys)`!\n" +
          "- **Catalan Number (Distinct Trees with `n` Keys)**: Unlabelled binary trees (and BST shapes for `n` sorted keys) = **`C_n = (1 / (n + 1)) · C(2n, n)`** (`C_1=1, C_2=2, C_3=5, C_4=14, C_5=42, C_6=132`). Labelled binary trees = **`n! · C_n`**.\n\n" +
          "### 4. Exact Height & Node-Count Bounds (Edge-Height Convention: single node `h = 0`, empty `h = -1`)\n" +
          "*(If a question says 'single node has height 1', subtract 1 from `h` or substitute `h' = h + 1`!)*\n" +
          "- **General Binary Tree**: `h + 1 ≤ n ≤ 2^(h+1) - 1` · `⌈log₂(n+1)⌉ - 1 ≤ h ≤ n - 1`.\n" +
          "- **Full / Strict / Proper Binary Tree** (0 or 2 children): **`L = I + 1`** · `n = 2I + 1 = 2L - 1` (always odd!) · `2h + 1 ≤ n ≤ 2^(h+1) - 1`.\n" +
          "- **Complete Binary Tree (CBT)**: `h = ⌊log₂ n⌋` · `2^h ≤ n ≤ 2^(h+1) - 1` · **`L = ⌈n/2⌉`**, **`I = ⌊n/2⌋`**.\n" +
          "- **Perfect Binary Tree**: `n = 2^(h+1) - 1` · **`L = 2^h`**, **`I = 2^h - 1`**.\n" +
          "- **Strict k-ary Tree** (0 or k children): **`L = (k - 1)·I + 1`** · `n = k·I + 1`.\n" +
          "- **AVL Tree** (`BF = height(L) - height(R) ∈ {-1, 0, +1}`): Minimum nodes recurrence **`N(h) = N(h-1) + N(h-2) + 1`** with `N(0) = 1, N(1) = 2` (= `F_{h+3} - 1`!). Values for `h = 0..7`: **`1, 2, 4, 7, 12, 20, 33, 54`**! Max edge-height `h < 1.44·log₂(n + 2) - 0.328`.\n" +
          "- **Red-Black Tree**: Max height `≤ 2·log₂(n + 1)` (looser balance, fewer rotations on insert/delete than AVL!).\n\n" +
          "### 5. B-Tree vs B+ Tree Exact Disk-Block Formulas\n" +
          "Let **order `m`** = maximum children (block pointers) per node (`d = ⌈m/2⌉` min children). *(Note: CLRS uses minimum degree `t`, where `m = 2t`, min keys `t - 1`, max keys `2t - 1`.)*\n" +
          "- **B-Tree (Order `m`)**: Both internal nodes & leaves store `(key, record_ptr)`!\n" +
          "  - Block equation (size `B`, key `K`, record ptr `P_r`, block ptr `P_b`): **`m·P_b + (m - 1)·(K + P_r) ≤ B`**.\n" +
          "  - Root: `1..m-1` keys (min `2` children if non-leaf). Non-root internal: `⌈m/2⌉ - 1` to `m - 1` keys, `⌈m/2⌉` to `m` children.\n" +
          "  - Height for `N` keys: **`h_min = ⌈log_m(N + 1)⌉ - 1`**, **`h_max = ⌊log_d((N + 1) / 2)⌋`** (where `d = ⌈m/2⌉`).\n" +
          "- **B+ Tree (Internal order `m`, Leaf capacity `L`)**: Internal nodes store **ONLY keys + block pointers** (no `P_r`!) → MUCH larger fanout `m` → shorter height → fewer disk I/Os! ALL data/record pointers live in **leaves**, linked in a doubly/singly sorted list for `O(log_m N + K)` range scans!\n" +
          "  - Internal block equation: **`m·P_b + (m - 1)·K ≤ B`** (min `⌈m/2⌉` children, min `⌈m/2⌉ - 1` keys).\n" +
          "  - Leaf block equation (with `next_leaf` ptr `P_b`): **`L·(K + P_r) + P_b ≤ B`** (min `⌈L/2⌉` entries, max `L` entries).\n" +
          "  - Note: Every key in internal nodes is duplicated in the leaves as a **separator/routing key**; point lookup always traverses to a leaf (uniform I/O = `h + 1` disk reads!), unlike a B-Tree which can hit a key early at the root/internal level!",
        keyDetails: [
          "**n + 1 Null Pointers**: Every `n`-node binary tree has `2n` pointers, `n - 1` real links, and exactly **`n + 1` NULL links** reclaimed as threads.",
          "**Preorder + Postorder Trap**: Cannot uniquely determine a general binary tree (1-child ambiguity!), **CAN** uniquely determine a **Full/Strict** binary tree (0 or 2 children only).",
          "**Edge-Height vs Node-Height Trap**: Always check whether the question defines height of a single node as `0` (edge count — GATE default) or `1` (node count — shifts formulas by ±1!).",
          "**AVL Minimum Nodes Table (edge-height)**: `N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12, N(5)=20, N(6)=33, N(7)=54`. Maximum height for 20 nodes = `5`!",
          "**B-Tree vs B+ Tree Key Placement**: B-Tree stores `P_r` in internal nodes (shrinking fanout `m`!). B+ Tree omits `P_r` from internal nodes (maximizing fanout `m`!) and links all leaves sequentially for range queries.",
          "**Disk Block Equation Trap**: `m` block pointers need only **`m - 1` keys** (NOT `m` keys!) in internal nodes: `m·P_b + (m - 1)·K ≤ B`.",
          "**Catalan Number `C_n`**: Distinct BSTs from keys `1..n` = `(1/(n+1))·C(2n, n)` (`n=3→5, n=4→14, n=5→42`)."
        ],
        workedExample: {
          title: "Disk-Block B-Tree vs B+ Tree Order Calculation + Pre/In Reconstruction",
          scenario:
            "Part A — Disk block B = 4096 B, Key K = 16 B, Record ptr P_r = 8 B, Block ptr P_b = 8 B:\n" +
            "• B-Tree internal node: m(8) + (m - 1)(16 + 8) ≤ 4096  ⇒  32m - 24 ≤ 4096  ⇒  32m ≤ 4120  ⇒  m = ⌊128.75⌋ = 128\n" +
            "• B+ Tree internal node: m(8) + (m - 1)(16) ≤ 4096  ⇒  24m - 16 ≤ 4096  ⇒  24m ≤ 4112  ⇒  m = ⌊171.33⌋ = 171\n" +
            "• B+ Tree leaf node: L(16 + 8) + 8 ≤ 4096  ⇒  24L ≤ 4088  ⇒  L = ⌊170.33⌋ = 170\n\n" +
            "Part B — Reconstruct Postorder from Preorder = [A, B, D, E, C, F], Inorder = [D, B, E, A, C, F]:\n" +
            "• Root = A (first of Pre). Split Inorder at A → Left = [D,B,E], Right = [C,F].\n" +
            "• Left subtree: Pre = [B,D,E], In = [D,B,E] → Root B, left D, right E → Post(Left) = [D,E,B].\n" +
            "• Right subtree: Pre = [C,F], In = [C,F] → Root C, right F → Post(Right) = [F,C].\n" +
            "• Combined Postorder = Left + Right + Root = D E B F C A.",
          expectedOutcome:
            "Removing record pointers from B+ internal nodes boosts fanout by +33.6% (128 → 171 children per block). Reconstruction yields Postorder: D E B F C A."
        },
        visual: {
          title: "Right-Threaded Binary Tree (Dashed Threads = Inorder Successor)",
          caption: "Eliminates recursion stack: 10's null right pointer threads to 20; 30's null right pointer threads to 40. Inorder: 10 20 30 40 50.",
          spec: {
            kind: "tree",
            viewBoxWidth: 560,
            viewBoxHeight: 230,
            nodes: [
              { id: "20", x: 280, y: 38, label: "20", sub: "root", highlight: "accent" },
              { id: "10", x: 145, y: 120, label: "10", sub: "rThread=T", highlight: "success" },
              { id: "40", x: 415, y: 120, label: "40", sub: "rThread=F", highlight: "warn" },
              { id: "30", x: 325, y: 198, label: "30", sub: "rThread=T", highlight: "success" },
              { id: "50", x: 500, y: 198, label: "50", sub: "null", highlight: "pruned" }
            ],
            edges: [
              { from: "20", to: "10" },
              { from: "20", to: "40" },
              { from: "40", to: "30" },
              { from: "40", to: "50" },
              { from: "10", to: "20", label: "thread", dashed: true, highlight: true },
              { from: "30", to: "40", label: "thread", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "rThread = true (dashed)", desc: "Right pointer jumps directly to inorder successor (10→20, 30→40)." },
            { label: "rThread = false (solid)", desc: "Right pointer goes to a real right child (20→40, 40→50)." }
          ],
          walkthroughSteps: [
            "Start at leftmost node of root (20) → 10. Visit 10.",
            "10 has rThread=true → jump directly to 20 (no stack pop!). Visit 20.",
            "20 has rThread=false → go to leftmost(20.right=40) → 30. Visit 30.",
            "30 has rThread=true → jump to 40. Visit 40 → 40.right → 50. Visit 50 → Done in O(1) extra space!"
          ]
        },
        extraVisuals: [
          {
            title: "B+ Tree Architecture: Routing Internal Nodes & Linked Leaves",
            caption: "Internal nodes hold ONLY keys + block pointers (high fanout); all record pointers sit inside sequentially linked leaves.",
            spec: {
              kind: "architecture-flow",
              layout: "vertical",
              boxes: [
                {
                  id: "root",
                  title: "B+ Internal Root (Routing Keys Only — NO record_ptr!)",
                  subtitle: "Order m: m·P_b + (m-1)·K ≤ B",
                  items: ["[ P0 | 30 | P1 | 60 | P2 ]"],
                  tone: "accent"
                },
                {
                  id: "l1",
                  title: "Leaf Block 1",
                  items: ["(10,rec), (20,rec)"],
                  tone: "success"
                },
                {
                  id: "l2",
                  title: "Leaf Block 2",
                  items: ["(30,rec), (45,rec)"],
                  tone: "success"
                },
                {
                  id: "l3",
                  title: "Leaf Block 3",
                  items: ["(60,rec), (80,rec)"],
                  tone: "success"
                }
              ],
              links: [
                { from: "root", to: "l1", label: "< 30" },
                { from: "root", to: "l2", label: "30..59" },
                { from: "root", to: "l3", label: "≥ 60" },
                { from: "l1", to: "l2", label: "next", bidirectional: true },
                { from: "l2", to: "l3", label: "next", bidirectional: true }
              ]
            },
            components: [
              { label: "Routing Keys (30, 60)", desc: "Duplicated inside leaves; guide searches strictly down to leaf level." },
              { label: "Leaf Linked List", desc: "Answers WHERE key BETWEEN 20 AND 75 in O(log_m N + K) sequential I/O." }
            ],
            walkthroughSteps: [
              "Compare query key against routing keys in internal node (no wasted bytes on record pointers!).",
              "Descend to target leaf block (fixed height h+1 disk reads for every point query).",
              "For range queries, scan horizontally across linked leaf pointers without backtracking up the tree!"
            ]
          }
        ],
        comparisonTable: {
          title: "B-Tree vs B+ Tree (Database Indexing Exam Reference)",
          headers: ["Feature", "B-Tree (Order m)", "B+ Tree (Internal m, Leaf L)"],
          rows: [
            ["Record pointers (P_r) stored in", "Internal nodes AND leaves", "Leaves ONLY"],
            ["Keys duplicated in leaves?", "No (each key appears once)", "Yes (internal keys are routing copies)"],
            ["Internal block formula", "m·P_b + (m-1)·(K + P_r) ≤ B", "m·P_b + (m-1)·K ≤ B"],
            ["Fanout (m) & Tree Height", "Lower fanout → slightly taller", "Higher fanout → shorter (fewer I/Os!)"],
            ["Point query disk I/O", "Can finish early at root/internal (variable)", "Always h + 1 reads (predictable!)"],
            ["Range query (BETWEEN / ORDER BY)", "Slow (inorder backtracking up tree)", "Very fast (linked leaf scan!)"],
            ["Deletion complexity", "Complex (internal key replacement)", "Simpler (always delete from leaf)"]
          ]
        },
        examples: [
          {
            title: "Python: Tree Reconstruction, Expression Evaluation, AVL & B/B+ Order",
            description: "Reconstructs a binary tree from Preorder + Inorder, builds & evaluates a postfix expression tree, prints AVL min nodes, and computes B/B+ orders.",
            language: "python",
            code:
              "class Node:\n" +
              "    def __init__(self, val, left=None, right=None):\n" +
              "        self.val, self.left, self.right = val, left, right\n\n" +
              "def build_from_pre_in(pre, ino):\n" +
              "    idx = {v: i for i, v in enumerate(ino)}\n" +
              "    pos = [0]\n" +
              "    def helper(lo, hi):\n" +
              "        if lo > hi: return None\n" +
              "        root_val = pre[pos[0]]; pos[0] += 1\n" +
              "        node = Node(root_val)\n" +
              "        mid = idx[root_val]\n" +
              "        node.left = helper(lo, mid - 1)\n" +
              "        node.right = helper(mid + 1, hi)\n" +
              "        return node\n" +
              "    return helper(0, len(ino) - 1)\n\n" +
              "def postorder(root):\n" +
              "    return [] if not root else postorder(root.left) + postorder(root.right) + [root.val]\n\n" +
              "def eval_postfix_tree(tokens):\n" +
              "    st = []\n" +
              "    ops = {\"+\": lambda a, b: a + b, \"-\": lambda a, b: a - b, \"*\": lambda a, b: a * b, \"/\": lambda a, b: a // b}\n" +
              "    for tok in tokens:\n" +
              "        if tok in ops:\n" +
              "            r, l = st.pop(), st.pop()  # pop RIGHT first!\n" +
              "            st.append(Node(tok, l, r))\n" +
              "        else:\n" +
              "            st.append(Node(int(tok)))\n" +
              "    def ev(n):\n" +
              "        return ops[n.val](ev(n.left), ev(n.right)) if n.val in ops else n.val\n" +
              "    return st[0], ev(st[0])\n\n" +
              "t = build_from_pre_in([\"A\", \"B\", \"D\", \"E\", \"C\", \"F\"], [\"D\", \"B\", \"E\", \"A\", \"C\", \"F\"])\n" +
              "print(\"Postorder:\", \" \".join(postorder(t)))\n" +
              "_, val = eval_postfix_tree([\"3\", \"4\", \"+\", \"2\", \"*\", \"7\", \"/\"])\n" +
              "print(\"Postfix (3+4)*2/7 =\", val)\n" +
              "avl_min = [1, 2]\n" +
              "for h in range(2, 8): avl_min.append(avl_min[-1] + avl_min[-2] + 1)\n" +
              "print(\"AVL min nodes (edge h=0..7):\", avl_min)\n" +
              "B, K, Pr, Pb = 4096, 16, 8, 8\n" +
              "print(f\"B-Tree order m={(B+K+Pr)//(Pb+K+Pr)}, B+ internal m={(B+K)//(Pb+K)}, B+ leaf cap L={(B-Pb)//(K+Pr)}\")",
            output:
              "Postorder: D E B F C A\n" +
              "Postfix (3+4)*2/7 = 2\n" +
              "AVL min nodes (edge h=0..7): [1, 2, 4, 7, 12, 20, 33, 54]\n" +
              "B-Tree order m=128, B+ internal m=171, B+ leaf cap L=170"
          },
          {
            title: "Java: O(1)-Space Right-Threaded Binary Tree Inorder Traversal",
            description: "Traverses the threaded tree iteratively without any recursion or explicit Stack object.",
            language: "java",
            code:
              "public class ThreadedInorder {\n" +
              "    static class TNode {\n" +
              "        int val;\n" +
              "        TNode left, right;\n" +
              "        boolean rThread;\n" +
              "        TNode(int v) { val = v; }\n" +
              "    }\n" +
              "    static TNode leftMost(TNode n) {\n" +
              "        while (n != null && n.left != null) n = n.left;\n" +
              "        return n;\n" +
              "    }\n" +
              "    static String inorderNoStack(TNode root) {\n" +
              "        StringBuilder sb = new StringBuilder();\n" +
              "        TNode cur = leftMost(root);\n" +
              "        while (cur != null) {\n" +
              "            sb.append(cur.val).append(\" \");\n" +
              "            cur = cur.rThread ? cur.right : leftMost(cur.right);\n" +
              "        }\n" +
              "        return sb.toString().trim();\n" +
              "    }\n" +
              "    public static void main(String[] args) {\n" +
              "        TNode n10 = new TNode(10), n20 = new TNode(20), n30 = new TNode(30);\n" +
              "        TNode n40 = new TNode(40), n50 = new TNode(50);\n" +
              "        n20.left = n10; n20.right = n40;\n" +
              "        n10.right = n20; n10.rThread = true;\n" +
              "        n40.left = n30; n40.right = n50;\n" +
              "        n30.right = n40; n30.rThread = true;\n" +
              "        System.out.println(\"O(1)-space Threaded Inorder: \" + inorderNoStack(n20));\n" +
              "    }\n" +
              "}",
            output: "O(1)-space Threaded Inorder: 10 20 30 40 50"
          }
        ],
        prosCons: {
          advantages: [
            "Threaded trees give O(1) auxiliary space inorder traversal; expression trees eliminate precedence ambiguity.",
            "B+ Trees achieve fanout of hundreds per disk page, keeping billion-row database indexes just 3–4 disk reads tall."
          ],
          disadvantages: [
            "Threaded trees complicate insertion/deletion (must update thread links and boolean tags carefully).",
            "B+ Trees duplicate routing keys in internal nodes and always traverse to a leaf even if a key appears near the root."
          ],
          useCases: [
            "B+ Trees: MySQL InnoDB, PostgreSQL B-Tree indexes, NTFS/Ext4 directory indexes.",
            "Expression trees: compiler ASTs, SQL query planners, calculator engines.",
            "Threaded trees: memory-constrained embedded systems needing iterative ordered scans."
          ]
        },
        examPoints: [
          "Unique binary tree pairs: **In+Pre ✓**, **In+Post ✓**, **In+Level ✓**, **Pre+Post ✗** (except **Full/Strict** binary trees!).",
          "AVL min nodes (edge-height): **`N(h) = N(h-1) + N(h-2) + 1`** (`1, 2, 4, 7, 12, 20, 33, 54`); max edge-height `< 1.44 log₂(n+2)`.",
          "Strict `k`-ary tree: **`L = (k - 1)I + 1`**; binary (`k=2`) gives `L = I + 1`, `n = 2I + 1` (always odd!).",
          "B-Tree order `m`: `m·P_b + (m - 1)·(K + P_r) ≤ B`; B+ internal: `m·P_b + (m - 1)·K ≤ B`; B+ leaf: `L·(K + P_r) + P_b ≤ B`.",
          "B-Tree height for `N` keys (`d = ⌈m/2⌉`): `⌈log_m(N+1)⌉ - 1 ≤ h ≤ ⌊log_d((N+1)/2)⌋`.",
          "Building an expression tree from Postfix pushes operands and pops **`right` child FIRST**, then `left` child!"
        ],
        quickRevision: [
          {
            id: "dsad-tree-q1",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Traversal Reconstruction",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which traversal pair uniquely determines a GENERAL binary tree with distinct node keys?",
            options: [
              "Preorder + Postorder",
              "Preorder + Level-Order",
              "Inorder + Postorder",
              "Postorder + Level-Order"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Preorder + Postorder fails when a node has exactly one child (left vs right is ambiguous); it works only for Full/Strict binary trees.",
              "Without Inorder (or BST property), left/right subtree boundaries for 1-child nodes remain ambiguous.",
              "Correct! Postorder identifies the root (last element), and Inorder partitions remaining nodes into exact left and right subtrees.",
              "Both tell ancestor/descendant order, not left-vs-right child placement for single-child nodes."
            ],
            answer: "Inorder + Postorder",
            explanation: "Inorder is mandatory to uniquely reconstruct a general binary tree (paired with Preorder, Postorder, or Level-Order)."
          },
          {
            id: "dsad-tree-q2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Postorder Reconstruction",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A binary tree has Preorder = [A, B, D, G, C, E, H, F] and Inorder = [D, G, B, A, E, H, C, F]. What is its Postorder traversal?",
            options: [
              "G D B H E F C A",
              "D G B E H F C A",
              "G D B E H C F A",
              "D B G H E F C A"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Root A; Left In=[D,G,B] (root B, left D with right child G) → Post [G,D,B]; Right In=[E,H,C,F] (root C, left E with right child H, right F) → Post [H,E,F,C]; total: G D B H E F C A.",
              "D is G's parent (Pre=[D,G], In=[D,G] → G is right child of D), so G must precede D in Postorder!",
              "H is child of E (not sibling), and C must follow its right child F in Postorder.",
              "Postorder visits root B strictly AFTER both D and G."
            ],
            answer: "G D B H E F C A",
            explanation: "Split recursively: A → left(B → left(D → right G)) + right(C → left(E → right H), right F) yields postorder G D B H E F C A."
          },
          {
            id: "dsad-tree-q3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "AVL Minimum Nodes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using edge-based height (single-node tree has height 0), what is the MINIMUM number of nodes in an AVL tree of height 5?",
            options: ["12", "19", "20", "33"],
            correctOptionIndex: 2,
            optionExplanations: [
              "12 is the minimum number of nodes for height 4: N(4) = N(3)+N(2)+1 = 7+4+1 = 12.",
              "19 misses the +1 for the root node (or confuses Fibonacci index F_8 - 1 = 21 - 1 = 20).",
              "Correct! N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=12, N(5)=12+7+1 = 20!",
              "33 is the minimum number of nodes for height 6: N(6) = 20+12+1 = 33."
            ],
            answer: "20",
            explanation: "AVL recurrence N(h) = N(h-1) + N(h-2) + 1 gives 1, 2, 4, 7, 12, 20 for h = 0..5."
          },
          {
            id: "dsad-tree-q4",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "B-Tree vs B+ Tree Order",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given disk block size B = 512 bytes, key size K = 12 bytes, record pointer P_r = 6 bytes, and block pointer P_b = 4 bytes, what are (a) the max order m of a B-Tree node and (b) the max order m of a B+ Tree INTERNAL node?",
            options: [
              "(a) 24, (b) 32",
              "(a) 23, (b) 31",
              "(a) 24, (b) 28",
              "(a) 28, (b) 32"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! B-Tree: 4m + 18(m-1) ≤ 512 ⇒ 22m ≤ 530 ⇒ m = 24. B+ internal: 4m + 12(m-1) ≤ 512 ⇒ 16m ≤ 524 ⇒ m = 32!",
              "Forgetting that m pointers only accompany (m - 1) keys underestimates both orders by 1.",
              "28 is the B+ Tree LEAF capacity L: L(12+6)+4 ≤ 512 ⇒ 18L ≤ 508 ⇒ L = 28, not internal order!",
              "28 is the B+ leaf capacity, not the B-Tree order (which includes P_b = 4 for every child)."
            ],
            answer: "(a) 24, (b) 32",
            explanation: "Check: B-Tree m=24 uses 24×4 + 23×18 = 96 + 414 = 510 ≤ 512. B+ internal m=32 uses 32×4 + 31×12 = 128 + 372 = 500 ≤ 512."
          },
          {
            id: "dsad-tree-q5",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "B-Tree Height Bounds",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For a B-Tree of order m = 5 (max 5 children, min d = ⌈5/2⌉ = 3 children per non-root internal node) storing N = 100 keys, what are its minimum and maximum possible edge-based heights (root at h = 0)?",
            options: [
              "h_min = 1, h_max = 3",
              "h_min = 2, h_max = 3",
              "h_min = 2, h_max = 4",
              "h_min = 3, h_max = 4"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "At h = 1 (2 levels), max keys = 5² - 1 = 24 < 100, impossible!",
              "Correct! h_min = ⌈log₅(101)⌉ - 1 = 3 - 1 = 2 (max keys 5³-1 = 124 ≥ 100). h_max = ⌊log₃(101/2)⌋ = ⌊3.56⌋ = 3 (min keys at h=3 is 2·3³-1 = 53 ≤ 100; at h=4 is 2·3⁴-1 = 161 > 100).",
              "At h = 4, minimum keys required is 2·3⁴ - 1 = 161, exceeding N = 100!",
              "N = 100 fits easily in height 2 (up to 124 keys) and cannot reach height 4."
            ],
            answer: "h_min = 2, h_max = 3",
            explanation: "Max keys at height h is m^(h+1) - 1; min keys at height h (≥ 1) is 2·d^h - 1 where d = ⌈m/2⌉."
          },
          {
            id: "dsad-tree-q6",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Threaded Binary Trees",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many NULL child pointers exist in ANY binary tree with n nodes (before threading), and what primary resource do threaded binary trees eliminate during inorder traversal?",
            options: [
              "n NULL pointers; eliminates array indexing",
              "n + 1 NULL pointers; eliminates the O(h) recursion/explicit stack",
              "2n - 1 NULL pointers; eliminates O(n) time complexity",
              "n - 1 NULL pointers; eliminates left child links"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Total pointers = 2n, used edges = n - 1, so NULLs = 2n - (n - 1) = n + 1 (not n).",
              "Correct! An n-node binary tree always has n + 1 NULL pointers; threading them to inorder predecessors/successors drops traversal auxiliary space from O(h) to O(1).",
              "There are n - 1 non-NULL edges (not NULLs), and traversal time remains Θ(n) — only space improves!",
              "n - 1 is the count of real edges, not NULL pointers."
            ],
            answer: "n + 1 NULL pointers; eliminates the O(h) recursion/explicit stack",
            explanation: "Reclaiming the n + 1 wasted NULL pointers allows iterative inorder traversal in O(n) time and O(1) extra space."
          }
        ]
      },

      // =========================================================================
      // CONCEPT 4: AMORTISED ANALYSIS (5 MCQs)
      // =========================================================================
      {
        id: "dsad-amortised",
        title: "Amortised Analysis (Aggregate, Accounting & Potential Methods)",
        difficulty: "Advanced",
        estimatedReadMins: 20,
        subtopic: "Amortised Analysis & Proof Methods",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Dynamic array doubling, binary counter flips, potential method Φ, DSU α(n)" },
          { exam: "SEBI", priority: "High", note: "Amortized vs average-case distinction, two-stack queue, dynamic table" },
          { exam: "RBI", priority: "High", note: "Amortized complexity of ArrayList/vector push & queue operations" },
          { exam: "TRE", priority: "High", note: "Conceptual cost bounds, aggregate total cost / n calculations" }
        ],
        syllabusTags: [
          "Amortised Analysis",
          "Aggregate Method",
          "Accounting Method",
          "Potential Method",
          "Dynamic Arrays & DSU"
        ],
        definition:
          "**Amortised analysis** computes a **guaranteed worst-case average cost per operation** over ANY arbitrary sequence of `n` operations on a data structure, ensuring `∑_{i=1}^n ĉ_i ≥ ∑_{i=1}^n c_i` (where `c_i` is the actual cost and `ĉ_i` is the amortised cost). It uses **NO probability** and makes **NO assumption about input distributions**—expensive operations are simply too rare to happen repeatedly.",
        whyItExists:
          "Naive worst-case multiplication wildly overestimates sequences: if one `append()` on a dynamic array triggers an `O(n)` resize, multiplying `n × O(n)` falsely predicts `O(n²)` total time! In reality, doubling capacity ensures `n` appends cost `< 3n` total (`O(1)` amortised per append). Amortised proofs give tight, adversary-proof guarantees for `vector::push_back`, `ArrayList.add`, two-stack queues, binary counters, splay trees, Fibonacci heaps, and Union-Find (DSU).",
        howItWorks:
          "### 1. The Three Classical Proof Methods\n" +
          "1. **Aggregate Method**: Bound the total actual cost `T(n)` of ANY sequence of `n` operations, then divide: **`ĉ = T(n) / n`**. (Gives the same amortised cost to all operation types.)\n" +
          "2. **Accounting (Banker's) Method**: Assign each operation type a possibly different amortised charge `ĉ_i`. When `ĉ_i > c_i`, deposit surplus `ĉ_i - c_i` as **credit** on specific elements. Proof succeeds iff **total credit stays `≥ 0` at every step** (no debt ever!).\n" +
          "3. **Potential (Physicist's) Method**: Define a global potential function `Φ(D_i)` measuring stored 'energy' of data structure state `D_i`, requiring **`Φ(D_0) = 0`** and **`Φ(D_i) ≥ 0`** (more generally `Φ(D_n) ≥ Φ(D_0)`). Amortised cost of step `i`:\n" +
          "   **`ĉ_i = c_i + Φ(D_i) - Φ(D_{i-1})`**\n" +
          "   Summing telescopes: `∑_{i=1}^n ĉ_i = ∑_{i=1}^n c_i + Φ(D_n) - Φ(D_0) ≥ ∑_{i=1}^n c_i`!\n\n" +
          "### 2. Case Study 1 — Dynamic Array Doubling (`O(1)` Amortised!)\n" +
          "- Start `cap = 1`, double `cap → 2·cap` whenever `size == cap`, copying all existing elements.\n" +
          "- **Aggregate**: For `n` appends, `n` direct writes + resize copies `1 + 2 + 4 + ... + 2^⌊log₂(n-1)⌋ < 2n` → Total `< 3n` → **`ĉ < 3 = O(1)`**!\n" +
          "- **Accounting**: Charge **`ĉ = 3`** per append: `1` pays the insertion itself; `1` stays on the newly inserted element; `1` is placed on a corresponding earlier element in the first half. When the array doubles, all `cap` elements hold `1` credit each—paying the exact `cap` copy cost!\n" +
          "- **Potential**: Define **`Φ = 2·size - capacity`** (`≥ 0` after the first resize, `0` right after resizing!).\n" +
          "  - Normal insert (`size < cap`): `c_i = 1`, `ΔΦ = 2` → **`ĉ_i = 1 + 2 = 3`**.\n" +
          "  - Resize insert (`size = cap = m`, doubles to `2m`): `c_i = m + 1`, `Φ_before = 2m - m = m`, `Φ_after = 2(m+1) - 2m = 2`, `ΔΦ = 2 - m` → **`ĉ_i = (m + 1) + (2 - m) = 3`**!\n" +
          "- **SHRINKING TRAP (Classic GATE/SEBI Question!)**: If you halve capacity as soon as `size = cap / 2`, alternating `push`/`pop` at the boundary triggers **O(n) resize on EVERY operation (thrashing = `O(n²)` total!)**. Fix: **halve capacity only when `size ≤ cap / 4` (25% full)** so `O(1)` amortised holds for mixed `push` & `pop`!\n\n" +
          "### 3. Case Study 2 — k-Bit Binary Counter Increment (`< 2` Flips Amortised!)\n" +
          "- Start at `000...0`. Incrementing flips trailing `1`s to `0` and the first `0` to `1` (worst single step = `k` flips!).\n" +
          "- **Aggregate**: Over `n` increments, bit `j` (0 = LSB) flips every `2^j` steps = **`⌊n / 2^j⌋`** times. Total flips = `∑_{j=0}^{k-1} ⌊n / 2^j⌋ < n · ∑_{j=0}^{∞} (1 / 2^j) = 2n` → **`< 2` flips per increment (`O(1)`)**! *(Exact identity: **`2n - popcount(n)`** flips!)*\n" +
          "- **Accounting**: Charge **`2`** tokens per increment: `1` flips a `0 → 1`; `1` is parked on that `1`-bit to pay its future `1 → 0` flip!\n" +
          "- **Potential**: Define **`Φ(D_i) = b_i`** (number of `1`-bits). If `t_i` bits flip `1 → 0` and at most one flips `0 → 1`: `c_i = t_i + 1`, `ΔΦ = 1 - t_i`, so **`ĉ_i = (t_i + 1) + (1 - t_i) = 2`**!\n\n" +
          "### 4. Case Study 3 — Two-Stack Queue (`O(1)` Amortised!)\n" +
          "- `inStack` accepts `enqueue(x)` (`c = 1`). `dequeue()` pops `outStack`; if `outStack` is empty, it transfers all `m` elements from `inStack` to `outStack` (each transfer = pop + push = 2 ops) before popping.\n" +
          "- Each element experiences at most **4 stack operations** in its lifetime (push `in`, pop `in`, push `out`, pop `out`) → `n` operations cost `≤ 4n` (`O(1)` amortised; `Φ = 2·|inStack|`).\n" +
          "- *Stack `MULTIPOP(S, k)` note*: Same argument with `Φ = |S|` gives `ĉ = 2` for `PUSH`, `0` for `POP`/`MULTIPOP` → `O(1)` amortised!\n\n" +
          "### 5. Case Study 4 — Disjoint Set Union (DSU / Union-Find) Intuition\n" +
          "- **Union by Rank/Size alone**: Tree height ≤ `⌊log₂ n⌋` → `O(log n)` worst case per op.\n" +
          "- **Union by Rank/Size + Path Compression**: Every `find(x)` flattens visited nodes directly beneath the root (Tarjan's analysis). A sequence of `m` operations on `n` elements runs in **`O(m · α(n))`** total, i.e., **`O(α(n))` amortised per op**, where `α(n)` is the **inverse Ackermann function** (`α(n) ≤ 4` for all `n ≤ 10^80` — practically constant, **NOT strictly `O(1)`** theoretically!).\n\n" +
          "### 6. Crucial Exam Trap: Amortised vs Average-Case vs Worst-Case\n" +
          "- **Worst-case**: Upper bound on **one single** operation (`O(n)` resize for dynamic array).\n" +
          "- **Average-case**: **Expected** cost over a *probability distribution* of inputs (e.g., Hash Table `O(1)` assuming uniform hashing, Randomized Quick Sort `O(n log n)`). Can be defeated by adversarial input (for deterministic algorithms).\n" +
          "- **Amortised**: **Guaranteed worst-case** average per op over **ANY** sequence (NO probability assumptions; even an adversary cannot break `O(1)`!).",
        keyDetails: [
          "**Core Invariant**: `∑ ĉ_i ≥ ∑ c_i` MUST hold for **every** sequence starting from initial state `D_0` (requiring `Φ(D_i) ≥ Φ(D_0)` in Potential Method).",
          "**Dynamic Array Constant Factor**: Doubling factor `2` gives `< 3n` writes total (`O(1)` amortised); growing by a **constant amount** (e.g., `cap + 100`) degrades to **`Θ(n²)` total = `Θ(n)` amortised!**",
          "**Shrinking Threshold**: Halve at **`1/4` full** (`size ≤ cap/4`), NEVER at `1/2` full (which causes boundary thrashing on alternating push/pop!).",
          "**Binary Counter Exact Flips**: Starting from `0`, `n` increments perform EXACTLY **`2n - popcount(n)`** flips (e.g., `n=16 → 32 - 1 = 31`, `n=15 → 30 - 4 = 26`).",
          "**Two-Stack Queue Bound**: Worst-case single `dequeue()` is `O(n)`, yet amortised cost per op is strictly `O(1)` (≤ 4 stack ops per element lifecycle).",
          "**DSU Exact Bound**: Union-by-Rank + Path Compression = **`O(α(n))` amortised** (NOT strictly `O(1)`, though `α(n) ≤ 4` for all realistic `n`!)."
        ],
        workedExample: {
          title: "Dynamic Array Doubling Potential Trace (n = 1..9, start cap = 1)",
          scenario:
            "Using Φ = 2·size - cap (with Φ = 0 defined at empty start; check Φ ≥ 0 after resize):\n" +
            "• op 1 (size 0→1, cap 1): c=1, no resize.\n" +
            "• op 2 (1→2, cap 1→2): resize copies 1 → c=2; Φ_after = 2(2)-2 = 2.\n" +
            "• op 3 (2→3, cap 2→4): resize copies 2 → c=3; Φ_after = 2(3)-4 = 2.\n" +
            "• op 4 (3→4, cap 4): c=1; Φ = 4.\n" +
            "• op 5 (4→5, cap 4→8): resize copies 4 → c=5; Φ_after = 2(5)-8 = 2 (ΔΦ = 2-4 = -2 ⇒ ĉ = 5 + (-2) = 3!).\n" +
            "• op 6..8 (cap 8): each c=1, ΔΦ=+2 ⇒ ĉ = 3 each; after op 8, Φ = 2(8)-8 = 8!\n" +
            "• op 9 (8→9, cap 8→16): resize copies 8 → c=9; Φ_after = 2(9)-16 = 2 (ΔΦ = 2-8 = -6 ⇒ ĉ = 9 + (-6) = 3!).",
          expectedOutcome:
            "Every single insert after the first resize has exact amortised cost ĉ = 3 = O(1), whether it copies 0 elements or m elements!"
        },
        visual: {
          title: "Dynamic Array Doubling: Capacity, Actual Cost & Credit Pool",
          caption: "At resize op 5 and op 9, accumulated potential/credit absorbs the entire copy spike so amortised cost stays flat at 3.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Op 4 (cap=4, size=4 — FULL)",
                statusNote: "Actual c=1 | Φ = 2(4)−4 = 4 credits saved!",
                cells: [
                  { label: "a", highlight: "accent" }, { label: "b", highlight: "accent" },
                  { label: "c", highlight: "accent" }, { label: "d", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Op 5 (RESIZE cap 4→8, size=5)",
                statusNote: "Actual c=5 (4 copies + 1 write) | ΔΦ = 2−4 = −2 | ĉ = 3",
                cells: [
                  { label: "a", highlight: "warn" }, { label: "b", highlight: "warn" },
                  { label: "c", highlight: "warn" }, { label: "d", highlight: "warn" },
                  { label: "e", highlight: "success" }, { label: "∅", highlight: "dim" },
                  { label: "∅", highlight: "dim" }, { label: "∅", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Op 8 (cap=8, size=8 — FULL)",
                statusNote: "Actual c=1 | Φ = 2(8)−8 = 8 credits saved for next resize!",
                cells: [
                  { label: "a", highlight: "accent" }, { label: "b", highlight: "accent" },
                  { label: "c", highlight: "accent" }, { label: "d", highlight: "accent" },
                  { label: "e", highlight: "accent" }, { label: "f", highlight: "accent" },
                  { label: "g", highlight: "accent" }, { label: "h", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Green Cell (New Write)", desc: "The newly appended element (cost 1)." },
            { label: "Amber Cells (Copied)", desc: "Old elements copied during resize — fully prepaid by saved potential!" },
            { label: "Dim Cells (Slack)", desc: "Unused doubled capacity waiting for the next O(1) appends." }
          ],
          walkthroughSteps: [
            "At op 4 (full array), potential Φ = 2(4) - 4 = 4 equals the exact number of elements to copy.",
            "Op 5 pays c = 5 actual cost, but potential drops from 4 to 2 (ΔΦ = -2), yielding ĉ = 3.",
            "Op 6, 7, 8 each pay c = 1 actual cost while rebuilding Φ by +2 each step (2 → 4 → 6 → 8)!"
          ]
        },
        comparisonTable: {
          title: "Amortised vs Average-Case vs Worst-Case + Method Selector",
          headers: ["Dimension", "Worst-Case (Per Op)", "Average-Case (Expected)", "Amortised (Worst-Case Seq.)"],
          rows: [
            ["Guarantee scope", "Single operation", "Expected over input distribution", "Total over ANY sequence of n ops"],
            ["Uses probability?", "No", "Yes (random/uniform assumption)", "No (deterministic & exact!)"],
            ["Adversary-proof?", "Yes", "No (unless randomized)", "Yes"],
            ["Dynamic array append", "O(n) [when resizing]", "O(1) [depends on assumptions]", "O(1) [always < 3n writes!]"],
            ["Hash table insert", "O(n) [collisions/resize]", "O(1) [uniform hash assumption]", "O(1) resize only (not collisions!)"],
            ["DSU (rank + path comp.)", "O(log n)", "O(1) typical", "O(α(n)) [Tarjan's bound]"]
          ]
        },
        examples: [
          {
            title: "Python: Dynamic Array Doubling, Binary Counter & Two-Stack Queue",
            description: "Empirically verifies exact total copies (< 3n), exact binary counter flips (2n - popcount(n)), and Two-Stack Queue ops (4 per element).",
            language: "python",
            code:
              "# 1. Dynamic Array Doubling (16 appends starting cap=1)\n" +
              "cap, size, copies = 1, 0, 0\n" +
              "for _ in range(16):\n" +
              "    if size == cap:\n" +
              "        copies += size\n" +
              "        cap *= 2\n" +
              "    size += 1\n" +
              "print(f\"Dynamic array 16 appends: final_cap={cap}, total_copies={copies}, total_writes={16+copies}, avg={(16+copies)/16:.2f}\")\n\n" +
              "# 2. 8-bit Binary Counter (16 increments from 0)\n" +
              "bits, flips = [0] * 8, 0\n" +
              "for _ in range(16):\n" +
              "    i = 0\n" +
              "    while i < len(bits) and bits[i] == 1:\n" +
              "        bits[i] = 0; flips += 1; i += 1\n" +
              "    if i < len(bits):\n" +
              "        bits[i] = 1; flips += 1\n" +
              "print(f\"Binary counter 16 increments: flips={flips}, avg={flips/16:.3f}, bits={''.join(map(str, reversed(bits)))}\")\n\n" +
              "# 3. Two-Stack Queue\n" +
              "in_s, out_s, ops_count = [], [], 0\n" +
              "for x in [10, 20, 30, 40]:\n" +
              "    in_s.append(x); ops_count += 1\n" +
              "out = []\n" +
              "for _ in range(4):\n" +
              "    if not out_s:\n" +
              "        while in_s:\n" +
              "            out_s.append(in_s.pop()); ops_count += 2\n" +
              "    out.append(out_s.pop()); ops_count += 1\n" +
              "print(f\"Two-Stack Queue: out={out}, total_stack_ops={ops_count}, per_elem={ops_count/4:.1f}\")",
            output:
              "Dynamic array 16 appends: final_cap=16, total_copies=15, total_writes=31, avg=1.94\n" +
              "Binary counter 16 increments: flips=31, avg=1.938, bits=00010000\n" +
              "Two-Stack Queue: out=[10, 20, 30, 40], total_stack_ops=16, per_elem=4.0"
          },
          {
            title: "Java: Two-Stack Queue Measuring Amortised Stack Operations",
            description: "Implements FIFO queue using two ArrayDeque stacks and counts total push/pop steps across 8 queue operations.",
            language: "java",
            code:
              "import java.util.ArrayDeque;\n" +
              "import java.util.Deque;\n\n" +
              "public class TwoStackQueueDemo {\n" +
              "    static class MyQueue {\n" +
              "        Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();\n" +
              "        int ops = 0;\n" +
              "        void enqueue(int x) { in.push(x); ops++; }\n" +
              "        int dequeue() {\n" +
              "            if (out.isEmpty()) {\n" +
              "                while (!in.isEmpty()) { out.push(in.pop()); ops += 2; }\n" +
              "            }\n" +
              "            ops++;\n" +
              "            return out.pop();\n" +
              "        }\n" +
              "    }\n" +
              "    public static void main(String[] args) {\n" +
              "        MyQueue q = new MyQueue();\n" +
              "        q.enqueue(10); q.enqueue(20); q.enqueue(30); q.enqueue(40);\n" +
              "        System.out.println(\"Dequeued: \" + q.dequeue() + \", \" + q.dequeue() + \", \" + q.dequeue() + \", \" + q.dequeue());\n" +
              "        System.out.println(\"Total stack ops for 4 enq + 4 deq: \" + q.ops + \" (amortized 2.0 per op)\");\n" +
              "    }\n" +
              "}",
            output:
              "Dequeued: 10, 20, 30, 40\n" +
              "Total stack ops for 4 enq + 4 deq: 16 (amortized 2.0 per op)"
          }
        ],
        prosCons: {
          advantages: [
            "Yields tight worst-case sequence bounds with zero probabilistic assumptions.",
            "Guides real-world engineering (doubling vs additive growth, 1/4 shrink threshold, path compression)."
          ],
          disadvantages: [
            "Does NOT prevent an individual real-time request from experiencing a rare O(n) pause (e.g., resizing spike in latency-critical systems!).",
            "Choosing an invalid potential function Φ (allowing Φ(D_i) < Φ(D_0)) breaks the proof silently."
          ],
          useCases: [
            "Java ArrayList / C++ std::vector / Python list dynamic resizing.",
            "Kruskal's MST using Union-Find (DSU) with path compression + union by rank.",
            "Incremental queues, Fibonacci heaps (Dijkstra), Splay trees, and multipop stacks."
          ]
        },
        examPoints: [
          "Amortised ≠ Average-case: amortised is **deterministic worst-case over any sequence**; average-case relies on a **probability distribution**.",
          "Dynamic array growing by **constant +c** gives **`O(n)` amortised** (`O(n²)` total); multiplying by **constant factor > 1** (e.g., 1.5× or 2×) gives **`O(1)` amortised**!",
          "Shrinking dynamic array at **`1/2` full** causes `O(n)` thrashing; shrink at **`1/4` full** instead!",
          "Binary counter `n` increments from `0` = **`2n - popcount(n)`** flips total (`< 2` amortised).",
          "Valid potential function requires **`Φ(D_0) = 0` and `Φ(D_n) ≥ Φ(D_0)`**; formula is **`ĉ_i = c_i + Φ(D_i) - Φ(D_{i-1})`**.",
          "DSU with union by rank/size + path compression takes **`O(α(n))` amortised** (inverse Ackermann, NOT literally `O(1)`!)."
        ],
        quickRevision: [
          {
            id: "dsad-amor-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Binary Counter",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A 10-bit binary counter starts at 0000000000. How many total bit flips occur across n = 15 consecutive INCREMENT operations?",
            options: ["15", "26", "30", "31"],
            correctOptionIndex: 1,
            optionExplanations: [
              "15 counts only the LSB flips (bit 0); higher bits also flip periodically.",
              "Correct! Exact flips = ⌊15/1⌋ + ⌊15/2⌋ + ⌊15/4⌋ + ⌊15/8⌋ = 15 + 7 + 3 + 1 = 26 (also 2×15 - popcount(15) = 30 - 4 = 26!).",
              "30 is the strict upper bound 2n, ignoring the 4 remaining 1-bits inside 1111 (= 15) that haven't reset to 0 yet!",
              "31 is the count for n = 16 increments (2×16 - popcount(16) = 32 - 1 = 31)."
            ],
            answer: "26",
            explanation: "By potential Φ = number of 1-bits, total flips = 2n - Φ(D_n) = 2(15) - 4 = 26."
          },
          {
            id: "dsad-amor-q2",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Amortised vs Average-Case",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Amortised analysis guarantees O(1) cost per dynamic-array append even against an adversarial sequence of requests.\nReason (R): Amortised analysis assumes all input sequences follow a uniform random probability distribution.",
            options: [
              "Both A and R are true, and R explains A.",
              "Both A and R are true, but R does NOT explain A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "R is FALSE — that is the textbook definition of average-case analysis, not amortised analysis!",
              "R is false.",
              "Correct! A is true (amortised bounds hold for EVERY sequence, adversary-proof), whereas R confuses amortised with probabilistic average-case analysis.",
              "A is true; R is false."
            ],
            answer: "A is true, but R is false.",
            explanation: "Amortised analysis involves ZERO randomness; it proves ∑ ĉ_i ≥ ∑ c_i deterministically for every valid sequence."
          },
          {
            id: "dsad-amor-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Dynamic Array Shrinking Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A dynamic array doubles capacity when full (size == cap) and halves capacity immediately when half full (size == cap/2). What is the worst-case amortised cost per operation over a mixed sequence of n pushes and pops?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "O(1) requires halving at 1/4 full (creating slack), NOT at 1/2 full.",
              "Resizing copies all m elements (O(n)), not O(log n).",
              "Correct! Starting just at full cap, alternating push→double (O(n)) and pop→pop→halve (O(n)) causes thrashing on every 1–2 operations, giving Θ(n²) total = Θ(n) amortised!",
              "Total cost for n ops is Θ(n²), so per-operation amortised cost is Θ(n), not Θ(n²)."
            ],
            answer: "O(n)",
            explanation: "Shrink only at size ≤ cap / 4 so that after halving to cap/2, the array is 50% full with cap/4 room before the next resize."
          },
          {
            id: "dsad-amor-q4",
            type: "Conceptual",
            difficulty: "Advanced",
            subtopic: "Potential Method & Constant Growth",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Instead of doubling capacity, a dynamic array grows by a fixed constant (+100 slots) whenever it becomes full. What is the amortised cost per append over n appends?",
            options: ["O(1)", "O(log n)", "O(n)", "O(√n)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Multiplicative growth (e.g., 1.5× or 2×) is required for O(1) amortised; additive growth fails!",
              "The number of resizes is n/100 (linear, not logarithmic).",
              "Correct! Copies sum as 100 + 200 + 300 + ... + n ≈ n²/200 = Θ(n²), dividing by n gives Θ(n) amortised!",
              "Arithmetic series of Θ(n) terms sums to Θ(n²), not Θ(n^(3/2))."
            ],
            answer: "O(n)",
            explanation: "Arithmetic resize sizes produce total copies ∑_{k=1}^{n/100} 100k = Θ(n²), so per-op amortised cost is Θ(n)."
          },
          {
            id: "dsad-amor-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "DSU & Two-Stack Queue",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is TRUE about Disjoint Set Union (with union by rank AND path compression) and a Two-Stack Queue?",
            options: [
              "DSU is O(log n) worst-case per op and O(α(n)) amortised; Two-Stack Queue is O(n) worst-case single dequeue and O(1) amortised.",
              "DSU is strictly O(1) worst-case per op; Two-Stack Queue is O(1) worst-case per op.",
              "DSU is O(α(n)) worst-case per single find; Two-Stack Queue is O(log n) amortised.",
              "Both have O(n) worst-case per single operation."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Union by rank bounds single-op tree height to O(log n) while path compression brings amortised cost to O(α(n)). In a Two-Stack Queue, one dequeue can transfer n items (O(n) worst), yet each item moves at most once → O(1) amortised!",
              "Neither is O(1) worst-case per individual operation.",
              "α(n) is an amortised bound across a sequence, NOT a single-operation worst-case bound; Two-Stack Queue is O(1) amortised.",
              "DSU with union by rank never reaches O(n) height — its single-op worst case is O(log n)."
            ],
            answer: "DSU is O(log n) worst-case per op and O(α(n)) amortised; Two-Stack Queue is O(n) worst-case single dequeue and O(1) amortised.",
            explanation: "Note α(n) is the inverse Ackermann function (≤ 4 for all n ≤ 10^80), strictly growing though practically constant."
          }
        ]
      },

      // =========================================================================
      // CONCEPT 5: STRINGS & PATTERN MATCHING EXAM MASTERY (5 MCQs)
      // =========================================================================
      {
        id: "dsad-strings-exam",
        title: "Strings & Pattern Matching Exam Mastery (Naive, KMP, Rabin-Karp, Boyer-Moore & Tries)",
        difficulty: "Intermediate",
        estimatedReadMins: 22,
        subtopic: "Pattern Matching, Tries & Formulas",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "KMP LPS construction, Rabin-Karp spurious hits, substring counts, Tries" },
          { exam: "SEBI", priority: "High", note: "Pattern-matching complexities, Trie vs Hashing, palindrome/anagram checks" },
          { exam: "RBI", priority: "High", note: "KMP vs Rabin-Karp vs Boyer-Moore trade-offs, autocomplete via Trie" },
          { exam: "TRE", priority: "High", note: "Substring vs subsequence formula, LPS dry run, rolling hash basics" }
        ],
        syllabusTags: [
          "KMP & LPS Array",
          "Rabin-Karp Rolling Hash",
          "Boyer-Moore Heuristics",
          "Trie (Prefix Tree)",
          "String Combinatorics"
        ],
        definition:
          "String pattern matching locates occurrences of a pattern `P` (length `m`) inside a text `T` (length `n`). Competitive exams focus on **4 classic matching algorithms** (**Naive**, **KMP**, **Rabin-Karp**, **Boyer-Moore**), **Tries (Prefix Trees)** for dictionary/prefix lookup, and **combinatorial formulas** distinguishing contiguous substrings from non-contiguous subsequences.",
        whyItExists:
          "Naive matching backtracks repeatedly over the text, stalling at `O(nm)` on repetitive DNA (`AAAA...`), network packets, or log streams. KMP eliminates text backtracking (`O(n+m)` guaranteed), Rabin-Karp unlocks multi-pattern plagiarism detection via rolling hashes, Boyer-Moore skips whole pattern lengths to run **sublinearly `Ω(n/m)`** in editors (`grep`), and Tries beat hash tables on prefix autocomplete, longest-prefix IP routing, and lexicographical queries.",
        howItWorks:
          "### 1. String Combinatorics, Palindromes & Anagrams\n" +
          "- **Substrings (contiguous)** of length-`n` string: non-empty = **`n(n + 1)/2`**, including empty `\"\"` = **`n(n + 1)/2 + 1`**. *(If all chars are identical, distinct non-empty = `n`; if all distinct, distinct total = `n(n+1)/2 + 1`.)*\n" +
          "- **Subsequences (non-contiguous, order preserved)**: total = **`2^n`**, non-empty = **`2^n - 1`**. *(Huge MCQ trap: substring ≠ subsequence!)*\n" +
          "- **Palindrome Check**: Two-pointer scan `O(n)` time, `O(1)` space (Longest Palindromic Substring: DP `O(n²)` / Manacher's `O(n)`).\n" +
          "- **Anagram Check**: Frequency counter array `O(n)` time, `O(|Σ|)` space (vs sorting `O(n log n)`).\n\n" +
          "### 2. Naive Pattern Matching\n" +
          "- Tries every shift `s = 0..n-m`, comparing `T[s+j]` with `P[j]` left-to-right.\n" +
          "- Worst case: **`O((n - m + 1)·m) = O(nm)`** (e.g., `T = \"AAAAAAAAAB\"`, `P = \"AAAB\"`). Space: `O(1)`.\n\n" +
          "### 3. KMP (Knuth-Morris-Pratt) — Guaranteed **`O(n + m)`**\n" +
          "- **Core Idea**: Text pointer **`i` NEVER moves backward!** On mismatch at `P[j]`, reuse already-matched prefix via `j = lps[j - 1]`.\n" +
          "- **LPS (`π` / prefix function)**: `lps[q]` = length of the **longest PROPER prefix** of `P[0..q]` that is also a **suffix** of `P[0..q]` (strictly `< q + 1`, so `lps[0] = 0` always!).\n" +
          "- **Dry Run on `P = \"ABABCABAB\"`** (indices `0..8`):\n" +
          "  - `q=0 (\"A\")`: `0` · `q=1 (\"AB\")`: `0` · `q=2 (\"ABA\")`: `1` (\"A\") · `q=3 (\"ABAB\")`: `2` (\"AB\")\n" +
          "  - `q=4 (\"ABABC\")`: `0` · `q=5 (\"ABABCA\")`: `1` · `q=6 (\"ABABCAB\")`: `2` · `q=7 (\"ABABCABA\")`: `3` · `q=8 (\"ABABCABAB\")`: **`4`** (\"ABAB\")\n" +
          "  - Result: **`lps = [0, 0, 1, 2, 0, 1, 2, 3, 4]`**.\n" +
          "- **Time**: Preprocess `O(m)` + Search `O(n)` (at most `2n` comparisons total!) = **`Θ(n + m)` worst-case**. Space: `O(m)`. Online/streaming-friendly!\n\n" +
          "### 4. Rabin-Karp (Rolling Hash)\n" +
          "- Treats length-`m` window as base-`d` number modulo prime `q` (e.g., `d = 256` ASCII, `d = 10` digits).\n" +
          "- **O(1) Rolling Update**: `h = d^(m-1) mod q`; `t_{i+1} = (d · (t_i - T[i]·h) + T[i+m]) mod q`. *(Fix negative modulo in C/Java: `if (t < 0) t += q;`!)*\n" +
          "- **Spurious Hit**: Hash values match (`p == t`), yet `T[i..i+m-1] != P` → MUST verify character-by-character!\n" +
          "- Example (CLRS `d=10, q=13`, `T = \"2359023141526739921\"`, `P = \"31415\"`): `31415 mod 13 = 7`. Valid hit at `i = 6` (`\"31415\"`); **spurious hit** at `i = 12` (`\"67399\" mod 13 = 7`)!\n" +
          "- **Time**: Expected `O(n + m)` (ideal for **multi-pattern search** / plagiarism detection!); Worst **`O(nm)`** when every window hits spuriously. Space: `O(1)`.\n\n" +
          "### 5. Boyer-Moore (Sublinear Average Search!)\n" +
          "- Aligns window left-to-right, compares pattern **RIGHT-to-LEFT** (`j = m - 1` down to `0`).\n" +
          "- **Bad-Character Rule**: On mismatch at text char `c = T[s+j]`, shift pattern right to align `c` with its **rightmost occurrence in `P`** (if absent from `P`, skip **all `j + 1` characters** at once!).\n" +
          "- **Good-Suffix Rule**: Shift pattern so the already-matched suffix aligns with its previous occurrence in `P` (or longest prefix matching a suffix of the matched suffix). Take **`max(badCharShift, goodSuffixShift)`**.\n" +
          "- **Time**: Best **`Ω(n / m)`** (sublinear!), Average sublinear on large alphabets; Worst `O(nm)` plain BM (**`O(n + m)`** with Galil's rule!). Preprocessing `O(m + |Σ|)`.\n\n" +
          "### 6. Trie (Prefix Tree) vs Hash Table\n" +
          "- Root represents empty string `\"\"`; each edge labels one character; nodes store `isEndOfWord` boolean and child pointers.\n" +
          "- Insert / Exact Search / Prefix Check (`startsWith`): **`O(L)`** where `L` = query length (**independent of dictionary size `N`**!).\n" +
          "- **Why Trie beats Hashing for prefix queries**: A Hash Table hashes the *entire* string, destroying prefix locality (`startsWith(\"CA\")` requires scanning all `N` keys or pre-hashing every prefix!). A Trie shares common prefixes, lists autocomplete matches in `O(L + output)`, sorts lexicographically via DFS, supports **longest prefix match** (IP CIDR routing!), and suffers zero hash collisions.\n" +
          "- **Space Trade-off**: Naive array-of-26 nodes take `O(total_chars × |Σ|)` pointers → solved via HashMap children, **Compressed Trie / Radix Tree (Patricia Trie)**, or **Ternary Search Tree (TST)**.",
        keyDetails: [
          "**Substring vs Subsequence**: Length `n` has `n(n+1)/2 + 1` substrings (including `\"\"`, `n(n+1)/2` non-empty) vs **`2^n` subsequences**.",
          "**KMP Text Pointer Never Backtracks**: Worst-case is ALWAYS **`O(n + m)`** — beats Rabin-Karp (`O(nm)` worst) and plain Boyer-Moore (`O(nm)` worst).",
          "**LPS Proper Prefix Rule**: `lps[q]` excludes the entire string `P[0..q]` itself, so `lps[0] = 0` and `lps[q] ≤ q` always!",
          "**Rabin-Karp Verification Rule**: Hash match (`p == t`) is necessary but NOT sufficient — ALWAYS check characters to rule out **spurious hits**!",
          "**Boyer-Moore Scan Direction**: Matches pattern **right-to-left** while sliding left-to-right → **Ω(n/m)** best case (only algorithm here that skips text without reading every character!).",
          "**Trie Time vs Space**: `O(L)` worst-case insert/search/prefix lookup with zero collisions, but higher pointer memory than a hash table (mitigated by Radix/Patricia compression)."
        ],
        workedExample: {
          title: "KMP Match Trace + Substring Count on `\"ababa\"`",
          scenario:
            "Part A — KMP search `T = \"ABABDABACDABABCABAB\"` (len 19), `P = \"ABABCABAB\"` (len 9), `lps = [0,0,1,2,0,1,2,3,4]`:\n" +
            "• i=0..3 match `\"ABAB\"` (j=4). Mismatch at i=4 (`'D'` vs `'C'`) → jump j = lps[3] = 2 (skip re-checking `\"AB\"`!).\n" +
            "• Mismatch at i=4 (`'D'` vs `'A'`, j=2) → j = lps[1] = 0. Mismatch at i=4 (`'D'` vs `'A'`, j=0) → i=5.\n" +
            "• Matches resume cleanly at i=10 (`\"ABABCABAB\"`) → full match at index 10 in only 23 total comparisons (text pointer `i` never decremented!).\n\n" +
            "Part B — Substrings of `\"ababa\"` (n = 5):\n" +
            "• Total non-empty substrings = 5×6/2 = 15 (16 including empty string \"\").\n" +
            "• Distinct non-empty substrings = {a, b, ab, ba, aba, bab, abab, baba, ababa} = 9 (10 including \"\").",
          expectedOutcome:
            "KMP finds pattern at index 10 in 23 comparisons (O(n+m)). Note how duplicates cut \"ababa\" from 15 total non-empty substrings down to 9 distinct ones!"
        },
        visual: {
          title: "KMP LPS (Prefix-Suffix) Array for Pattern \"ABABCABAB\"",
          caption: "When matching fails at index j, KMP sets j = lps[j-1] instead of backing up text index i.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0: A", value: "0" },
              { index: "1: B", value: "0" },
              { index: "2: A", value: "1", highlight: "accent" },
              { index: "3: B", value: "2", highlight: "accent" },
              { index: "4: C", value: "0", highlight: "warn" },
              { index: "5: A", value: "1", highlight: "success" },
              { index: "6: B", value: "2", highlight: "success" },
              { index: "7: A", value: "3", highlight: "success" },
              { index: "8: B", value: "4", highlight: "success" }
            ],
            pointers: [
              { label: "mismatch j=4", cellIndex: 4, color: "warn" },
              { label: "max overlap=4", cellIndex: 8, color: "success" }
            ],
            bracket: { from: 5, to: 8, label: "Suffix \"ABAB\" matches prefix P[0..3]" }
          },
          components: [
            { label: "j = 4 ('C')", desc: "Fallback uses lps[3] = 2 → shifts pattern so prefix \"AB\" stays aligned." },
            { label: "j = 8 ('B')", desc: "lps[8] = 4 means \"ABAB\" is the longest proper prefix matching a suffix." }
          ],
          walkthroughSteps: [
            "Start lps[0] = 0, len = 0, i = 1.",
            "On P[i] == P[len]: increment len, set lps[i] = len, advance i.",
            "On mismatch with len > 0: fall back len = lps[len - 1] (do NOT advance i!).",
            "On mismatch with len == 0: set lps[i] = 0 and advance i."
          ]
        },
        extraVisuals: [
          {
            title: "Trie (Prefix Tree) Storing {\"CAT\", \"CAR\", \"CARD\", \"DOG\"}",
            caption: "Green nodes mark isEndOfWord = true. Shared prefix \"CA\" is stored once — autocomplete(\"CA\") visits only that subtree!",
            spec: {
              kind: "tree",
              viewBoxWidth: 520,
              viewBoxHeight: 260,
              nodes: [
                { id: "r", x: 260, y: 28, label: "root", highlight: "accent" },
                { id: "c", x: 160, y: 88, label: "C" },
                { id: "d0", x: 365, y: 88, label: "D" },
                { id: "ca", x: 160, y: 148, label: "A", sub: "prefix", highlight: "warn" },
                { id: "do", x: 365, y: 148, label: "O" },
                { id: "car", x: 95, y: 205, label: "R", sub: "END", highlight: "success" },
                { id: "cat", x: 225, y: 205, label: "T", sub: "END", highlight: "success" },
                { id: "dog", x: 365, y: 205, label: "G", sub: "END", highlight: "success" },
                { id: "card", x: 95, y: 248, label: "D", sub: "END", highlight: "success" }
              ],
              edges: [
                { from: "r", to: "c", label: "C" },
                { from: "r", to: "d0", label: "D" },
                { from: "c", to: "ca", label: "A", highlight: true },
                { from: "d0", to: "do", label: "O" },
                { from: "ca", to: "car", label: "R", highlight: true },
                { from: "ca", to: "cat", label: "T", highlight: true },
                { from: "do", to: "dog", label: "G" },
                { from: "car", to: "card", label: "D", highlight: true }
              ]
            },
            components: [
              { label: "Node 'A' (amber)", desc: "Prefix \"CA\" takes 2 steps regardless of whether dictionary holds 4 words or 4 million!" },
              { label: "END Nodes (green)", desc: "CAR is both a valid word (END) and prefix of CARD — boolean flag prevents confusion." }
            ],
            walkthroughSteps: [
              "To check startsWith(\"CA\"), walk root → C → A in O(L) = 2 hops.",
              "Run DFS below 'A' to return ['CAR', 'CARD', 'CAT'] in sorted alphabetical order!",
              "Hash Table would need to scan ALL dictionary keys to answer the same query."
            ]
          }
        ],
        comparisonTable: {
          title: "Pattern Matching Algorithms & Trie Comparison",
          headers: ["Algorithm / DS", "Preprocess", "Best / Avg Match", "Worst Match", "Extra Space", "Signature Strength"],
          rows: [
            ["Naive", "None", "O(n) / O(n)", "O(nm)", "O(1)", "Zero setup; tiny strings"],
            ["KMP", "O(m)", "O(n + m)", "O(n + m)", "O(m)", "Guaranteed linear; never backtracks text"],
            ["Rabin-Karp", "O(m)", "O(n + m)", "O(nm)*", "O(1)", "Multi-pattern search & plagiarism"],
            ["Boyer-Moore", "O(m + |Σ|)", "Ω(n / m) / sublinear", "O(nm)†", "O(m + |Σ|)", "Skips chars; large alphabets (grep)"],
            ["Trie (Prefix Tree)", "O(∑L)", "O(L) lookup/prefix", "O(L)", "O(chars·|Σ|)", "Autocomplete, LPM, sorted DFS"]
          ]
        },
        examples: [
          {
            title: "Python: KMP, Rabin-Karp (Spurious Hit!) & Trie Autocomplete",
            description: "Runs KMP LPS & search, CLRS Rabin-Karp spotting the exact spurious hit at index 12 (67399 ≡ 31415 mod 13), and Trie prefix search.",
            language: "python",
            code:
              "def compute_lps(p):\n" +
              "    lps, length, i = [0] * len(p), 0, 1\n" +
              "    while i < len(p):\n" +
              "        if p[i] == p[length]:\n" +
              "            length += 1; lps[i] = length; i += 1\n" +
              "        elif length > 0:\n" +
              "            length = lps[length - 1]\n" +
              "        else:\n" +
              "            lps[i] = 0; i += 1\n" +
              "    return lps\n\n" +
              "def kmp_search(text, pat):\n" +
              "    lps = compute_lps(pat)\n" +
              "    i = j = 0; matches = []\n" +
              "    while i < len(text):\n" +
              "        if text[i] == pat[j]:\n" +
              "            i += 1; j += 1\n" +
              "            if j == len(pat):\n" +
              "                matches.append(i - j); j = lps[j - 1]\n" +
              "        elif j > 0: j = lps[j - 1]\n" +
              "        else: i += 1\n" +
              "    return matches, lps\n\n" +
              "def rabin_karp_digits(text, pat, d=10, q=13):\n" +
              "    n, m, h = len(text), len(pat), pow(d, len(pat) - 1, q)\n" +
              "    p = t = 0\n" +
              "    for i in range(m):\n" +
              "        p = (d * p + int(pat[i])) % q\n" +
              "        t = (d * t + int(text[i])) % q\n" +
              "    hits, spurious = [], []\n" +
              "    for i in range(n - m + 1):\n" +
              "        if p == t:\n" +
              "            (hits if text[i:i+m] == pat else spurious).append(i)\n" +
              "        if i < n - m:\n" +
              "            t = (d * (t - int(text[i]) * h) + int(text[i + m])) % q\n" +
              "    return hits, spurious\n\n" +
              "class TrieNode:\n" +
              "    def __init__(self): self.children, self.end = {}, False\n\n" +
              "root = TrieNode()\n" +
              "for w in [\"CAT\", \"CAR\", \"CARD\", \"DOG\"]:\n" +
              "    cur = root\n" +
              "    for ch in w: cur = cur.children.setdefault(ch, TrieNode())\n" +
              "    cur.end = True\n\n" +
              "def autocomplete(prefix):\n" +
              "    cur = root\n" +
              "    for ch in prefix:\n" +
              "        if ch not in cur.children: return []\n" +
              "        cur = cur.children[ch]\n" +
              "    res = []\n" +
              "    def dfs(n, path):\n" +
              "        if n.end: res.append(path)\n" +
              "        for ch in sorted(n.children): dfs(n.children[ch], path + ch)\n" +
              "    dfs(cur, prefix); return res\n\n" +
              "m, lps = kmp_search(\"ABABDABACDABABCABAB\", \"ABABCABAB\")\n" +
              "print(\"KMP LPS:\", lps, \"matches:\", m)\n" +
              "hits, spur = rabin_karp_digits(\"2359023141526739921\", \"31415\")\n" +
              "print(\"Rabin-Karp CLRS (int, q=13): hits=\", hits, \"spurious=\", spur)\n" +
              "print(\"Trie startsWith('CA'):\", autocomplete(\"CA\"))",
            output:
              "KMP LPS: [0, 0, 1, 2, 0, 1, 2, 3, 4] matches: [10]\n" +
              "Rabin-Karp CLRS (int, q=13): hits= [6] spurious= [12]\n" +
              "Trie startsWith('CA'): ['CAR', 'CARD', 'CAT']"
          },
          {
            title: "Java: KMP LPS & Comparison Counter + Spurious Hit Modulo Check",
            description: "Builds the LPS table in O(m) and counts exact character comparisons across the text without backtracking.",
            language: "java",
            code:
              "import java.util.Arrays;\n\n" +
              "public class KmpDemo {\n" +
              "    static int[] buildLps(String p) {\n" +
              "        int m = p.length(), len = 0, i = 1;\n" +
              "        int[] lps = new int[m];\n" +
              "        while (i < m) {\n" +
              "            if (p.charAt(i) == p.charAt(len)) lps[i++] = ++len;\n" +
              "            else if (len > 0) len = lps[len - 1];\n" +
              "            else lps[i++] = 0;\n" +
              "        }\n" +
              "        return lps;\n" +
              "    }\n" +
              "    public static void main(String[] args) {\n" +
              "        String text = \"ABABDABACDABABCABAB\", pat = \"ABABCABAB\";\n" +
              "        int[] lps = buildLps(pat);\n" +
              "        int i = 0, j = 0, comps = 0;\n" +
              "        while (i < text.length()) {\n" +
              "            comps++;\n" +
              "            if (text.charAt(i) == pat.charAt(j)) {\n" +
              "                i++; j++;\n" +
              "                if (j == pat.length()) {\n" +
              "                    System.out.println(\"Match at index \" + (i - j) + \" (comps=\" + comps + \")\");\n" +
              "                    j = lps[j - 1];\n" +
              "                }\n" +
              "            } else if (j > 0) j = lps[j - 1];\n" +
              "            else i++;\n" +
              "        }\n" +
              "        System.out.println(\"LPS: \" + Arrays.toString(lps));\n" +
              "        System.out.println(\"31415 % 13 = \" + (31415 % 13) + \", 67399 % 13 = \" + (67399 % 13));\n" +
              "    }\n" +
              "}",
            output:
              "Match at index 10 (comps=23)\n" +
              "LPS: [0, 0, 1, 2, 0, 1, 2, 3, 4]\n" +
              "31415 % 13 = 7, 67399 % 13 = 7"
          }
        ],
        prosCons: {
          advantages: [
            "KMP guarantees worst-case O(n + m) with zero backtracking (ideal for streaming buffers).",
            "Boyer-Moore achieves sublinear Ω(n/m) on large alphabets; Tries support O(L) prefix & autocomplete queries."
          ],
          disadvantages: [
            "Rabin-Karp degrades to O(nm) under frequent hash collisions/spurious hits (needs a large prime q!).",
            "Standard array-based Tries consume substantial memory when the alphabet |Σ| is large and strings share few prefixes."
          ],
          useCases: [
            "Search tools (grep): Boyer-Moore / Boyer-Moore-Horspool. Streaming IDS/DPI: KMP / Aho-Corasick.",
            "Plagiarism & multi-pattern checks: Rabin-Karp. Autocomplete, spell-check & IP routing: Trie / Radix Tree."
          ]
        },
        examPoints: [
          "**Table Notes**: `*` Rabin-Karp worst `O(nm)` occurs under spurious hits at every shift. `†` Boyer-Moore improves to `O(n + m)` worst-case with **Galil's rule**!",
          "Total substrings (with empty `\"\"`) = **`n(n+1)/2 + 1`**; non-empty = `n(n+1)/2`; subsequences = **`2^n`**.",
          "KMP LPS array is **strictly proper** prefix = suffix (`lps[0]=0`); on mismatch with `j>0`, jump `j = lps[j-1]` without changing `i`!",
          "Rabin-Karp negative modulo trap in C/Java: `if (t < 0) t += q;` — skipping this causes silent missed matches!",
          "Boyer-Moore matches pattern **right-to-left** and shifts using `max(badChar, goodSuffix)` → best case **`Ω(n/m)`**.",
          "For **multiple-pattern matching**, use **Rabin-Karp** (hash set of pattern hashes) or **Aho-Corasick** (Trie + KMP failure links!)."
        ],
        quickRevision: [
          {
            id: "dsad-str-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "KMP LPS Array",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the KMP LPS (longest proper prefix which is also a suffix) array for the pattern P = \"AABAACAABAA\"?",
            options: [
              "[0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5]",
              "[0, 1, 0, 1, 2, 0, 1, 2, 0, 1, 2]",
              "[0, 1, 0, 1, 1, 0, 1, 2, 3, 4, 5]",
              "[0, 0, 1, 0, 1, 2, 0, 1, 2, 3, 4]"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Prefix \"AABAA\" (length 5) matches the suffix \"AABAA\" at indices 6..10, giving [0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5].",
              "At index 8 ('B'), P[0..8] ends with \"AAB\" which matches prefix \"AAB\" (length 3), NOT 0!",
              "At index 4 ('A'), \"AA\" matches prefix \"AA\" (length 2), not 1.",
              "Index 1 is \"AA\", whose longest proper prefix=suffix is \"A\" (length 1), not 0."
            ],
            answer: "[0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5]",
            explanation: "Step by step: A(0), AA(1), AAB(0), AABA(1), AABAA(2), AABAAC(0), then matching prefix A-A-B-A-A gives 1, 2, 3, 4, 5."
          },
          {
            id: "dsad-str-q2",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Substring Formula",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For the string s = \"ababa\" (length n = 5), how many (a) TOTAL non-empty substrings and (b) DISTINCT non-empty substrings exist?",
            options: [
              "(a) 15, (b) 15",
              "(a) 15, (b) 9",
              "(a) 16, (b) 10",
              "(a) 31, (b) 9"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "15 distinct would happen only if all 5 characters were distinct (e.g., \"abcde\").",
              "Correct! Total non-empty = n(n+1)/2 = 5×6/2 = 15. Distinct non-empty = {a, b, ab, ba, aba, bab, abab, baba, ababa} = 9!",
              "16 and 10 include the EMPTY substring \"\" (question explicitly asks for non-empty).",
              "31 = 2^5 - 1 counts non-empty SUBSEQUENCES, not contiguous substrings!"
            ],
            answer: "(a) 15, (b) 9",
            explanation: "Always read carefully: empty vs non-empty, total vs distinct, substring (contiguous) vs subsequence (non-contiguous)."
          },
          {
            id: "dsad-str-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Rabin-Karp Spurious Hits",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Rabin-Karp string matching with base d = 10 and modulus q = 13, a window \"67399\" yields hash 7 while pattern \"31415\" also yields hash 7. What is this event called, and what is Rabin-Karp's worst-case time complexity?",
            options: [
              "False negative; O(n + m)",
              "Spurious hit; O(nm)",
              "Prefix collision; O(n log m)",
              "Suffix shift; O(n / m)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Rabin-Karp never produces false negatives (equal strings always have equal hashes!); this is a false positive called a spurious hit.",
              "Correct! Equal hash for unequal strings is a spurious hit, forcing O(m) character verification; if every shift collides, total time degrades to O(nm).",
              "Not a standard term; worst-case is quadratic O(nm), not O(n log m).",
              "O(n / m) is Boyer-Moore's best case, not Rabin-Karp's worst case."
            ],
            answer: "Spurious hit; O(nm)",
            explanation: "31415 % 13 = 7 and 67399 % 13 = 7 — Rabin-Karp MUST verify characters on hash match, so choosing a large prime q minimizes spurious hits."
          },
          {
            id: "dsad-str-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Boyer-Moore vs KMP",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pattern-matching algorithm compares characters of the pattern from RIGHT to LEFT and can achieve sublinear Ω(n / m) best-case time on large alphabets?",
            options: ["Naive Matching", "KMP", "Rabin-Karp", "Boyer-Moore"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Naive scans left-to-right and always inspects at least n - m + 1 positions (Ω(n)).",
              "KMP scans text left-to-right examining every text character at least once up to match → Ω(n).",
              "Rabin-Karp must compute the rolling hash across every text character → Ω(n).",
              "Correct! Boyer-Moore aligns left-to-right but matches pattern right-to-left; bad-character mismatches on absent letters jump forward by full length m → Ω(n / m)!"
            ],
            answer: "Boyer-Moore",
            explanation: "Boyer-Moore's bad-character + good-suffix rules let it skip whole segments of text untouched, making it the workhorse behind tools like grep."
          },
          {
            id: "dsad-str-q5",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "Trie vs Hash Table",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is a Trie preferred over a Hash Table for a search-bar autocomplete feature over N = 10⁶ dictionary words?",
            options: [
              "Tries always use less RAM than Hash Tables.",
              "A Trie finds all words sharing a length-L prefix in O(L + output) time without scanning all N keys, and naturally yields sorted results.",
              "Hash Tables cannot store strings longer than 16 characters.",
              "Tries guarantee O(1) lookup independent of query length L."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "False! Standard array-based Tries actually use MORE memory than Hash Tables due to per-node pointer arrays.",
              "Correct! Hashing scatters strings randomly and destroys prefix locality, whereas a Trie walks the prefix once in O(L) and DFS-enumerates matches alphabetically.",
              "Hash Tables store strings of arbitrary length easily.",
              "Trie lookup depends strictly on query length L (O(L)), NOT O(1)."
            ],
            answer: "A Trie finds all words sharing a length-L prefix in O(L + output) time without scanning all N keys, and naturally yields sorted results.",
            explanation: "Tries also eliminate hash collisions and enable longest-prefix matching (IP routing tables) and spell-checking."
          }
        ]
      }
    ]
  }
];
