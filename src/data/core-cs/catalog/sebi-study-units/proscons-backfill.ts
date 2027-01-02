import { CoreCSConcept } from "@/types/core-cs";

export const ALGO_PROS_CONS_BACKFILL: Record<string, NonNullable<CoreCSConcept["prosCons"]>> = {
  "sort-bubble": {
    advantages: [
      "Simple to understand and implement with strict O(1) auxiliary space (in-place).",
      "Stable when comparing strictly (`>` instead of `>=`), preserving equal-key order.",
      "With an early-exit swapped flag, detects an already-sorted array in O(n) best-case time.",
    ],
    disadvantages: [
      "O(n²) average and worst-case time complexity makes it unusable for large datasets.",
      "Performs up to n(n-1)/2 swaps — far worse write overhead than Selection Sort (max n-1 swaps).",
      "Poor performance on 'turtles' (small elements near the end that move left only 1 position per pass).",
    ],
    useCases: [
      "Teaching sorting fundamentals, stability, and loop-invariant reasoning.",
      "Quick sanity check for nearly sorted tiny arrays (n < 20) where code simplicity matters most.",
      "Detecting whether an array is already sorted in a single pass with minimal code.",
    ],
  },
  "sort-insertion": {
    advantages: [
      "Adaptive and online: runs in Θ(n + I) time, achieving O(n) on already-sorted or nearly-sorted inputs.",
      "Stable, in-place (O(1) auxiliary space), and has very low constant-factor overhead.",
      "Shifts elements instead of full 3-write swaps, making it faster than Bubble/Selection in practice.",
    ],
    disadvantages: [
      "O(n²) worst-case time and shifts on reverse-sorted arrays.",
      "Binary Insertion Sort cuts comparisons to O(n log n) but still requires O(n²) array shifts.",
      "Impractical alone for large unsorted inputs compared to Merge, Quick, or Heap Sort.",
    ],
    useCases: [
      "Base-case sorter for small partitions (n ≤ 16–32) inside hybrid production sorts (TimSort, Introsort).",
      "Maintaining a live sorted list as elements stream in one at a time (online sorting).",
      "Sorting k-sorted (nearly sorted) arrays efficiently in O(nk) time.",
    ],
  },
  "sort-merge": {
    advantages: [
      "Guaranteed Θ(n log n) time in best, average, and worst cases — immune to adversarial pivot inputs.",
      "Stable when merging favors the left half on ties (`L[i] <= R[j]`).",
      "Ideal for linked lists (O(log n) recursive / O(1) iterative space) and sequential disk access.",
    ],
    disadvantages: [
      "Out-of-place on arrays: requires O(n) extra auxiliary buffer memory.",
      "Non-adaptive: spends Θ(n log n) even on an already-sorted array.",
      "Higher allocation and copying overhead than tuned in-place Quick Sort for in-RAM primitive arrays.",
    ],
    useCases: [
      "External k-way merge sort for datasets larger than RAM (databases, log pipelines).",
      "Standard library object sorting where stability is mandatory (Python TimSort, Java Arrays.sort for objects).",
      "Counting array inversions in O(n log n) time and sorting singly/doubly linked lists.",
    ],
  },
  "sort-quick": {
    advantages: [
      "Very fast in practice due to excellent CPU cache locality and tiny inner-loop constants.",
      "In-place partitioning with O(log n) average stack depth (and O(log n) worst stack if tail-recursing on the larger half).",
      "3-way (Dutch National Flag) partitioning handles heavy duplicate keys in near-linear O(n) time.",
    ],
    disadvantages: [
      "Unstable in standard array implementations due to long-distance swaps across equal keys.",
      "Naive pivot choices (first/last element) degrade to O(n²) on already-sorted or adversarial inputs.",
      "Requires randomized/median-of-3 pivot selection or Introsort fallback for worst-case guarantees.",
    ],
    useCases: [
      "Default in-memory sorting for primitive arrays (e.g., Java Dual-Pivot Quicksort, C++ std::sort via Introsort).",
      "Quickselect algorithm for finding the k-th smallest/largest element in O(n) average time.",
      "Memory-constrained systems needing fast average-case sorting without O(n) temporary buffers.",
    ],
  },
  "sort-heap": {
    advantages: [
      "Strict O(1) auxiliary space (iterative sift-down) combined with guaranteed O(n log n) worst-case time.",
      "Bottom-up Floyd buildHeap completes in O(n) time instead of O(n log n).",
      "Immune to Quick Sort's O(n²) adversarial inputs and needs no extra merge buffer.",
    ],
    disadvantages: [
      "Unstable because swapping the root with the last leaf jumps equal keys over arbitrary distances.",
      "Non-adaptive: still runs O(n log n) on nearly sorted inputs (except all-equal keys in O(n)).",
      "Poor cache locality compared to Quick Sort because parent-child jumps (`2i+1`, `2i+2`) stride across memory.",
    ],
    useCases: [
      "Safety-net fallback inside Introsort when recursion depth exceeds 2⌊log₂ n⌋.",
      "Extracting top-k / bottom-k elements efficiently in O(n + k log n) time without sorting the entire array.",
      "Real-time or embedded environments demanding strict O(1) extra memory and worst-case time bounds.",
    ],
  },
  "sort-counting": {
    advantages: [
      "Breaks the Ω(n log n) comparison lower bound, achieving linear O(n + k) time for bounded integer keys.",
      "Stable when iterating backward through the input during placement using prefix sums.",
      "Handles negative integers easily by shifting keys with an offset (`val - min`).",
    ],
    disadvantages: [
      "Requires O(n + k) auxiliary memory — impractical when key range k ≫ n (e.g., arbitrary 64-bit IDs).",
      "Out-of-place and limited to discrete integer or enumerable keys (not arbitrary floating-point/object comparators).",
      "Performance degrades sharply when the value range is sparse.",
    ],
    useCases: [
      "Mandatory stable digit-sorting subroutine inside LSD Radix Sort.",
      "Sorting scores, ages, ASCII bytes, RGB channels, or small bounded integer ranges.",
      "Frequency-histogram computation and rank indexing in analytics pipelines.",
    ],
  },
  "sebi-algo-rotated-search": {
    advantages: [
      "Preserves O(log n) lookup on sorted arrays shifted by any pivot without restoring original order.",
      "Same invariant solves minimum element lookup, rotation count, peak element, and answer-space problems.",
      "Strict O(1) extra space when implemented iteratively.",
    ],
    disadvantages: [
      "Duplicates (`a[lo] == a[mid] == a[hi]`) prevent discarding half the array and degrade worst case to O(n).",
      "Prone to subtle off-by-one bugs (`lo < hi` vs `lo <= hi`, floor midpoint infinite loop, integer overflow in `(lo+hi)/2`).",
      "Requires monotonic or piecewise-sorted structure; fails on arbitrary unsorted arrays.",
    ],
    useCases: [
      "Searching circular/ring log buffers and time-shifted sorted indices.",
      "Binary search on answer optimization (minimum ship capacity, aggressive cows, Koko eating speed).",
      "Finding local peaks, mountain array targets, and row/column-sorted 2D matrix lookups.",
    ],
  },
  "sebi-algo-greedy-classics": {
    advantages: [
      "Simple, fast, and typically O(n log n) after sorting or priority-queue setup with low memory overhead.",
      "Produces provably optimal results when both Greedy Choice Property and Optimal Substructure hold.",
      "Easy to reason about and implement cleanly under interview/exam time constraints.",
    ],
    disadvantages: [
      "Never reconsiders past choices — fails silently on problems like 0/1 Knapsack and non-canonical Coin Change.",
      "Requires a formal proof (exchange argument or stays-ahead proof) to guarantee optimality.",
      "Breaks on subtle constraints (e.g., Dijkstra fails with negative edge weights).",
    ],
    useCases: [
      "Huffman lossless data compression and optimal file merge ordering.",
      "Scheduling non-overlapping intervals/meetings and deadline-based job sequencing.",
      "Minimum Spanning Trees (Prim/Kruskal), Fractional Knapsack, and non-negative shortest paths (Dijkstra).",
    ],
  },
  "sebi-algo-dp-classics": {
    advantages: [
      "Eliminates exponential recomputation by caching overlapping subproblem results (often O(2ⁿ) → polynomial).",
      "Guarantees global optimality whenever Optimal Substructure holds, unlike Greedy heuristics.",
      "Tabulation supports space optimization (rolling arrays) and clean solution reconstruction via choice tables.",
    ],
    disadvantages: [
      "State-space and memory costs can explode with high dimensions (e.g., 2ⁿ states in Bitmask DP).",
      "0/1 Knapsack is only pseudo-polynomial O(nW) — exponential in the bit-length of capacity W.",
      "Requires careful state definition, base cases, and transition order; top-down memoization risks stack overflow.",
    ],
    useCases: [
      "String diffing and bioinformatics alignment (LCS, Edit Distance).",
      "Resource allocation, budgeting, and cutting/packing optimization (0/1 Knapsack, Rod Cutting, Coin Change).",
      "Shortest paths with negative weights (Bellman-Ford, Floyd-Warshall) and Matrix Chain parenthesization.",
    ],
  },
  "sebi-algo-backtracking-classics": {
    advantages: [
      "Finds all feasible solutions (or proves none exist) systematically without missing valid configurations.",
      "Constraint pruning cuts huge dead subtrees early, running far faster than naive brute force in practice.",
      "Uses only O(depth) auxiliary call-stack space instead of storing all candidates in RAM.",
    ],
    disadvantages: [
      "Worst-case time remains exponential or factorial (O(2ⁿ), O(n!), O(m^V)).",
      "Deep recursion risks stack overflow without careful depth limits or iterative conversion.",
      "Does not automatically optimize objective functions without adding bounds (Branch & Bound).",
    ],
    useCases: [
      "Constraint satisfaction puzzles and schedulers (N-Queens, Sudoku, graph m-coloring, crossword filling).",
      "Generating subsets, permutations, combinations, and Hamiltonian paths on small-to-medium inputs.",
      "SAT/SMT solver search cores and maze/pathfinding with strict feasibility rules.",
    ],
  },
};
