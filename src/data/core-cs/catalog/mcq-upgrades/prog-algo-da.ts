import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_PROG_ALGO_DA: Record<string, McqUpgrade> = {
  "qr-prog-mem-1": {
    options: [
      "Each call gets its own copy on the Stack, initialized to 5",
      "It resets to 5 on every recursive entry and frees on return",
      "All 3 calls share one variable in Data/BSS; changes persist",
      "It is allocated on the Heap and garbage-collected after return",
    ],
    correctOptionIndex: 2,
  },
  "qr-prog-mem-2": {
    options: [
      "Reference arr on the Stack; 5 int elements on the Heap",
      "Both arr and the 5 int elements on the Stack",
      "Both arr and the 5 int elements on the Heap",
      "Reference arr in Data/BSS; 5 int elements on the Stack",
    ],
    correctOptionIndex: 0,
  },
  "qr-prog-ptr-1": {
    options: ["E VIZO", "S EVIZO", "E EVIZO", "S VIZO"],
    correctOptionIndex: 3,
  },
  "qr-prog-ptr-2": {
    options: [
      "1 byte and 8 bytes",
      "Both equal 8 bytes",
      "4 bytes and 8 bytes",
      "Both equal 4 bytes",
    ],
    correctOptionIndex: 1,
  },
  "qr-prog-pb-1": {
    options: [
      "hi!",
      "null",
      "hi",
      "Compile-time error (immutable parameter)",
    ],
    correctOptionIndex: 2,
  },
  "qr-prog-pb-2": {
    options: [
      "Passes an 8-byte address in O(1) without copying and prevents writes",
      "Moves ownership into the helper so the caller frees nothing",
      "Triggers copy-on-write on the Heap only when elements are read",
      "Forces the compiler to store all vector elements on the Stack",
    ],
    correctOptionIndex: 0,
  },
  "qr-prog-dyn-1": {
    options: [
      "malloc allocates on the Stack; calloc allocates on the Heap",
      "malloc zero-initializes bytes; calloc leaves garbage values",
      "calloc returns a typed int*; malloc returns a char*",
      "malloc leaves bytes uninitialized; calloc zero-initializes all 40 bytes",
    ],
    correctOptionIndex: 3,
  },
  "qr-prog-dyn-2": {
    options: [
      "shared_ptr cannot store pointer types to incomplete structs",
      "Mutual shared_ptr links form a cycle keeping refcounts ≥ 1 forever",
      "delete cannot be called on nodes held inside doubly linked lists",
      "shared_ptr only decrements refcounts when the program terminates",
    ],
    correctOptionIndex: 1,
  },
  "qr-prog-oop-1": {
    options: [
      "Constructors: AB; destructors: ~B~A",
      "Constructors: AB; destructors: ~A~B",
      "Constructors: BA; destructors: ~B~A",
      "Constructors: BA; destructors: ~A~B",
    ],
    correctOptionIndex: 0,
  },
  "qr-prog-oop-2": {
    options: [
      "Marking A's constructor as explicit in B and C",
      "Inheriting A as private in both B and C",
      "Declaring D as a friend class of A",
      "Using virtual inheritance for B and C from A",
    ],
    correctOptionIndex: 3,
  },
  "qr-prog-poly-1": {
    options: ["34", "12", "14", "32"],
    correctOptionIndex: 2,
  },
  "qr-prog-poly-2": {
    options: [
      "Yes, both use dynamic dispatch through the vtable at runtime",
      "No; private is hidden to subclasses and static causes method hiding",
      "Only private methods can be overridden; static methods cannot",
      "Only static methods can be overridden; private methods cannot",
    ],
    correctOptionIndex: 1,
  },
  "qr-prog-gen-1": {
    options: [
      "Java forbids heap allocation inside any method with parameters",
      "Java generics only work with primitive types, not classes",
      "C++ templates use runtime reflection; Java generics do not",
      "Java type erasure removes T at compile time, losing constructor info",
    ],
    correctOptionIndex: 3,
  },
  "qr-prog-gen-2": {
    options: [
      "Abstract Class",
      "Interface",
      "Both support them equally",
      "Neither supports constructors",
    ],
    correctOptionIndex: 0,
  },
  "qr-prog-rec-1": {
    options: ["123123", "321123", "1213121", "1223221"],
    correctOptionIndex: 2,
  },
  "qr-prog-rec-2": {
    options: [
      "The base case must be reached before any integer arithmetic compiles",
      "The pending + n addition keeps the caller's stack frame alive",
      "Recursive calls taking n - 1 cannot be optimized by compilers",
      "Returning an int disables tail call elimination in all languages",
    ],
    correctOptionIndex: 1,
  },
  "qr-prog-col-1": {
    options: [
      "Silently removes 2 and finishes with [1, 3]",
      "Throws IndexOutOfBoundsException during the loop",
      "Throws NullPointerException when comparing x == 2",
      "Throws ConcurrentModificationException on next iterator step",
    ],
    correctOptionIndex: 3,
  },
  "qr-prog-col-2": {
    options: [
      "Contiguous circular array gives cache locality and no per-node allocation",
      "ArrayDeque is lock-free and thread-safe without synchronization",
      "LinkedList has O(n) enqueue and dequeue at both ends",
      "ArrayDeque stores elements sorted using a binary heap",
    ],
    correctOptionIndex: 0,
  },
  "qr-prog-bit-1": {
    options: ["-4 -4", "2147483644 -4", "-4 2147483644", "-4 2147483643"],
    correctOptionIndex: 2,
  },
  "qr-prog-bit-2": {
    options: [
      "Bitwise & cannot be applied to signed integers in C/Java/C++",
      "== has higher precedence than &, parsing as x & (1 == 0) = 0",
      "& short-circuits like && and skips evaluating the right operand",
      "1 == 0 evaluates to true on odd numbers due to integer promotion",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-sm-1": {
    options: [
      "Repetitive text and pattern like T='AAAAAAAAAB', P='AAAB'",
      "Disjoint alphabets like T='ABCDEFGH', P='XYZ'",
      "Unique characters in both T and P with m = n/2",
      "Pattern longer than text (m > n)",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-sm-2": {
    options: [
      "O(n log m) using binary search on mismatches",
      "O(n + m) only after building an LPS table",
      "O(n), jumping shift forward by max(1, j) on mismatch",
      "O(nm), since distinct chars still force single-step shifts",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-kmp-1": {
    options: [
      "[0, 1, 0, 1, 2, 3, 0]",
      "[0, 1, 0, 1, 2, 2, 3]",
      "[0, 1, 0, 1, 1, 2, 3]",
      "[0, 0, 0, 1, 2, 2, 3]",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-kmp-2": {
    options: [
      "LPS values are always at most 1, capping inner iterations",
      "The inner loop runs at most log m times per outer step",
      "Each mismatch resets i backward by j positions",
      "Each fallback decreases j by ≥ 1, and j increments at most n times",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-rk-1": {
    options: [
      "2 spurious hits (and 1 exact match)",
      "3 spurious hits (and 1 exact match)",
      "4 spurious hits (and 1 exact match)",
      "1 spurious hit (and 1 exact match)",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-rk-2": {
    options: [
      "One rolling scan checks window hashes against k patterns in O(1)",
      "Rabin-Karp never produces collisions or spurious hits",
      "KMP cannot match patterns containing numeric digits",
      "Rabin-Karp guarantees O(n/m) worst-case time per pattern",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-bm-1": {
    options: [
      "It hashes the entire text into buckets before searching",
      "It halves the text length using binary search on shifts",
      "Scanning left-to-right skips m characters on the first match",
      "Scanning right-to-left skips all m chars when T[s+m-1] is absent from P",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-bm-2": {
    options: [
      "Without max(1, ...), the algorithm skips past valid matches",
      "last[] stores negative indices for characters found in P",
      "If last > j, j - last is ≤ 0 and shifts the pattern backward",
      "Bad Character rule only applies to palindrome patterns",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-sp-1": {
    options: [
      "Stability lowers auxiliary space from O(n) to O(1)",
      "Preserves ordering from less-significant passes when higher digits tie",
      "Ensures every digit pass runs in O(n log n) time",
      "Prevents integer overflow when sorting negative keys",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-sp-2": {
    options: [
      "7 comparisons (⌈log₂(5!)⌉ = 7)",
      "6 comparisons (⌊log₂(5!)⌋ = 6)",
      "8 comparisons (⌈log₂(5!)⌉ + 1 = 8)",
      "10 comparisons (5 × 4 / 2 = 10)",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-mq-1": {
    options: [
      "In-place QuickSort with median-of-three pivot",
      "Heap Sort using a single array",
      "Radix Sort with Counting Sort passes",
      "External Multi-Way Merge Sort",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-mq-2": {
    options: [
      "When fewer than 16 elements remain in a partition",
      "When duplicate keys exceed 50% of the array",
      "When QuickSort recursion depth exceeds 2·⌊log₂ n⌋",
      "When memory allocation for merge buffers fails",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-bs-1": {
    options: [
      "10 comparisons (log₂ 1024)",
      "11 comparisons (⌊log₂ 1024⌋ + 1)",
      "12 comparisons (⌈log₂ 1024⌉ + 2)",
      "9 comparisons (log₂ 1024 - 1)",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-bs-2": {
    options: [
      "Binary uses log₂ n comparisons; Ternary uses 2·log₃ n ≈ 1.26·log₂ n",
      "Ternary Search cannot run on sorted arrays with duplicates",
      "Binary uses 2·log₂ n comparisons; Ternary uses log₃ n",
      "Ternary Search requires O(n) extra space for midpoints",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-df-1": {
    options: ["Definiteness", "Effectiveness", "Finiteness", "Generality"],
    correctOptionIndex: 2,
  },
  "algo-rev-df-2": {
    options: [
      "Hypothesis, Inductive Step, Conclusion",
      "Input, Process, Output",
      "Best Case, Average Case, Worst Case",
      "Initialization, Maintenance, Termination",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-an-1": {
    options: [
      "n log n",
      "2n - 1 (Θ(n))",
      "n² / 2 (Θ(n²))",
      "log₂ n (Θ(log n))",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-an-2": {
    options: [
      "Every basic memory access and arithmetic op takes O(1) time",
      "Sequential memory access is O(1) while random access is O(log n)",
      "Pointer dereferencing costs O(n) due to cache misses",
      "Memory is infinite and arithmetic ops scale with bit-length",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-asym-1": {
    options: [
      "f(n) = (log n)^100 grows faster",
      "Both grow at the exact same rate Θ(1)",
      "Neither dominates; they oscillate infinitely",
      "g(n) = n^0.01 grows faster",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-asym-2": {
    options: ["Θ(log n)", "Θ(n)", "Θ(1) (constant)", "Θ(log log n)"],
    correctOptionIndex: 2,
  },
  "algo-rev-oot-1": {
    options: [
      "Yes, valid since O is an upper bound (though not tight)",
      "No, O() requires a tight bound matching Θ()",
      "No, Linear Search is strictly Θ(n) so O(n²) is false",
      "Only when the array is unsorted and contains duplicates",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-oot-2": {
    options: [
      "O is a worst-case bound; o is an average-case bound",
      "O ignores constant factors; o preserves exact leading constants",
      "O requires strict inequality; o allows equal growth rates",
      "O allows equal growth (∃c); o requires strictly slower growth (∀c > 0)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-baw-1": {
    options: [
      "QuickSort is guaranteed O(n log n) worst case for primitive ints",
      "Better cache locality, O(log n) space, and low average-case constants",
      "Merge Sort cannot sort primitive int arrays stably",
      "Dual-Pivot QuickSort guarantees stability for equal values",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-baw-2": {
    options: [
      "Amortized requires an input distribution; average-case does not",
      "Amortized applies only to randomized algorithms",
      "Amortized gives worst-case avg over any sequence; avg-case uses probability",
      "Average-case guarantees per-operation bounds; amortized does not",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-rec-1": {
    options: ["Θ(log n)", "Θ(n)", "Θ(1)", "Θ(n log n)"],
    correctOptionIndex: 0,
  },
  "algo-rev-rec-2": {
    options: [
      "2ⁿ = Θ(2ⁿ)",
      "n·2ⁿ = Θ(n·2ⁿ)",
      "2^(n+1) - 1 = Θ(2ⁿ)",
      "2ⁿ - 1 = Θ(2ⁿ)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-rt-1": {
    options: [
      "Θ(n log n), because every level sums to exactly n",
      "Θ(n), because level costs shrink geometrically as (9/10)^i · n",
      "Θ(n²), because the recursion tree is unbalanced",
      "Θ(log n), because subproblems drop below n/2",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-rt-2": {
    options: [
      "Dividing by 3 leaves a larger remainder at each level",
      "The 2n/3 branch spawns two subproblems instead of one",
      "Multiplying by 2/3 shrinks n slower than dividing by 3",
      "log_(3/2) n is smaller than log₃ n and bounds the height",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-mt-1": {
    options: [
      "Θ(n log² n) via Extended Case 2",
      "Θ(n log n) via Standard Case 2",
      "Θ(n²) via Case 3",
      "Master Theorem cannot be applied",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-mt-2": {
    options: [
      "Neither recurrence produces positive integer subproblem sizes",
      "Case 3 regularity fails for both recurrences simultaneously",
      "Both have b < 1, causing the input size to grow",
      "a = 2^n isn't constant; n - 1 shrinks additively instead of dividing by b > 1",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-bf-1": {
    options: [
      "Use it in production whenever n exceeds 10⁶",
      "Replace the inner loop of the O(n log n) solution with brute force",
      "Run differential stress-testing on many small random inputs",
      "Derive the exact constant factor of the faster algorithm",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-bf-2": {
    options: [
      "20² = 400 subsets",
      "2²⁰ = 1,048,576 subsets",
      "20! ≈ 2.43 × 10¹⁸ subsets",
      "2¹⁹ = 524,288 subsets",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-dc-1": {
    options: [
      "D&C has independent subproblems; DP has overlapping subproblems",
      "D&C is always iterative; DP is always recursive",
      "DP lacks optimal substructure; D&C requires it",
      "D&C solves optimization problems only; DP solves decision problems",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-dc-2": {
    options: [
      "Karatsuba's Algorithm",
      "Coppersmith-Winograd Algorithm",
      "Cooley-Tukey FFT Algorithm",
      "Strassen's Matrix Multiplication Algorithm",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-gr-1": {
    options: [
      "Sorting by earliest start time skips overlapping finish times",
      "Activity selection has no optimal substructure property",
      "Picking [0,10] blocks [1,3] and [4,6], yielding 1 instead of 2",
      "Earliest start time gives 2 activities, which is suboptimal to 3",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-gr-2": {
    options: [
      "Overlapping Subproblems and Memoization",
      "Greedy Choice Property and Optimal Substructure",
      "Divide and Conquer and Linearity",
      "Feasibility and Branch Pruning",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-dp-1": {
    options: [
      "So dp[w - wt[i]] still reflects row (i - 1), not reusing item i",
      "To allow each item to be picked unboundedly many times",
      "To prevent integer underflow when w < wt[i]",
      "To reduce time complexity from O(n·W) to O(n log W)",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-dp-2": {
    options: [
      "It ignores the number of items n in the runtime",
      "It uses O(n·W) memory rather than O(n)",
      "It runs in O(n²) only when W is prime",
      "W uses log₂ W input bits, so W is exponential in bit-length",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-mem-1": {
    options: [
      "When every state in the DP table must be evaluated",
      "When recursion depth is much larger than the table size",
      "When most states in the full DP table are unreachable",
      "When contiguous array traversal dominates CPU time",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-mem-2": {
    options: [
      "It returns 0 for every negative state instead of throwing",
      "Every -1 answer looks uncomputed, breaking memoization (exponential time)",
      "It causes a stack overflow immediately on the first call",
      "It only affects the final answer when n is even",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-tab-1": {
    options: [
      "No call-stack overhead and sequential memory access (cache locality)",
      "Tabulation skips computing reachable states automatically",
      "Memoization cannot store 2D states in contiguous arrays",
      "Tabulation always reduces auxiliary space to O(1)",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-tab-2": {
    options: [
      "Greedy outputs 2 (3+3); Tabulation outputs 2 (3+3)",
      "Greedy outputs 4 (1+1+1+3); Tabulation outputs 3 (4+1+1)",
      "Greedy outputs 2 (4+2); Tabulation outputs 3 (4+1+1)",
      "Greedy outputs 3 (4+1+1); Tabulation outputs 2 (3+3)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-bt-1": {
    options: [
      "Breadth-First Search (BFS) with O(2ⁿ) queue space",
      "Depth-First Search (DFS) with O(n) recursion stack space",
      "Uniform-Cost Search with O(n log n) heap space",
      "Depth-First Search (DFS) with O(n²) stack space",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-bt-2": {
    options: [
      "sum < target or remaining == 0",
      "sum == target or sum - remaining > target",
      "sum > target or sum + remaining < target",
      "remaining > target or sum + remaining > target",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-bb-1": {
    options: [
      "LC-Search (Least-Cost / Best-First) with a Priority Queue",
      "FIFO Branch and Bound with a Queue",
      "LIFO Branch and Bound with a Stack",
      "Iterative Deepening Depth-First Search",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-bb-2": {
    options: [
      "LB < bestTourCostSoFar (and LB is an upper bound)",
      "LB ≤ 0 regardless of the incumbent tour cost",
      "LB > bestTourCostSoFar only when depth equals V/2",
      "LB ≥ bestTourCostSoFar (with admissible LB ≤ true best completion)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-ra-1": {
    options: [
      "Both are Las Vegas algorithms",
      "Randomized QuickSort is Monte Carlo; Miller-Rabin is Las Vegas",
      "Randomized QuickSort is Las Vegas; Miller-Rabin is Monte Carlo",
      "Both are Monte Carlo algorithms",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-ra-2": {
    options: [
      "10 runs (since (1/2)^10 = 1/1024)",
      "11 runs (since (1/2)^11 = 1/2048 < 1/1024)",
      "9 runs (since (1/2)^9 = 1/512)",
      "20 runs (since 1/20 < 1/1024)",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-ga-1": {
    options: [
      "Final topological order has fewer than |V| vertices",
      "Queue starts empty because all in-degrees are zero",
      "Any vertex reaches an out-degree greater than |V|",
      "A vertex is popped from the queue exactly twice",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-ga-2": {
    options: ["O(V · E)", "O((V + E) log V)", "O(V²)", "O(V + E)"],
    correctOptionIndex: 3,
  },
  "algo-rev-sp-a1": {
    options: [
      "Negative cycles become positive self-loops",
      "Adding +100 changes edge ordering inside the priority queue",
      "Paths with more edges gain +100 per edge, penalizing multi-hop paths",
      "Dijkstra requires all edge weights to be strictly less than 100",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-sp-a2": {
    options: [
      "Any off-diagonal entry dist[i][j] equals ∞",
      "At least one diagonal entry dist[i][i] < 0",
      "All diagonal entries dist[i][i] equal 0",
      "Any edge weight exceeds the sum of diagonal entries",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-mst-1": {
    options: [
      "Prim's algorithm with an array (no heap) in O(V²)",
      "Kruskal's algorithm sorting edges in O(E log E)",
      "Prim's algorithm with a binary heap in O(E log V)",
      "Borůvka's algorithm in O(V² log V)",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-mst-2": {
    options: [
      "Yes, edges on longer paths become relatively heavier",
      "Yes, if the graph contains any negative edge weights",
      "Yes, because total MST weight changes by +10·|V|",
      "No; the MST remains identical",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-gcd-1": {
    options: [
      "If and only if c is a multiple of lcm(12, 18) = 36",
      "If and only if c is a multiple of gcd(12, 18) = 6",
      "For every positive integer c ≥ 12",
      "If and only if c is even (a multiple of 2)",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-gcd-2": {
    options: [
      "Euclidean division takes O(n) while factoring takes O(log n)",
      "Prime factorization fails on composite integers with odd factors",
      "Factoring is sub-exponential/exponential; Euclid is O(log(min(a,b)))",
      "Euclidean division requires precomputing primes up to √a",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-euc-1": {
    options: [
      "Consecutive Fibonacci numbers (F_{k+1}, F_k)",
      "Consecutive powers of two (2^(k+1), 2^k)",
      "Pairs of twin primes (p, p + 2)",
      "Consecutive triangular numbers",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-euc-2": {
    options: ["11", "19", "7", "15"],
    correctOptionIndex: 3,
  },
  "algo-rev-mod-1": {
    options: ["2", "1", "10", "4"],
    correctOptionIndex: 1,
  },
  "algo-rev-mod-2": {
    options: [
      "b⁻¹ mod 15 never exists for any integer b",
      "Fermat's theorem requires exponent p - 1 instead of p - 2",
      "15 is composite, so Fermat's Little Theorem does not apply",
      "modPow overflows 64-bit integers when p ≥ 15",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-pr-1": {
    options: [
      "No; it is exponential in bit-length b = log₂ n (O(2^(b/2)))",
      "Yes; any sub-linear function of n is polynomial in complexity theory",
      "Yes; O(√n) is strictly faster than O(n), hence in P",
      "Only when n is represented in unary AND prime",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-pr-2": {
    options: [
      "That every integer coprime to p has even multiplicative order",
      "That 2^(p-1) ≡ 0 (mod p) for all odd primes",
      "That p has no divisors smaller than log₂ p",
      "That 1 has no non-trivial square roots mod p (only ±1)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-sev-1": {
    options: [
      "Multiples below p² are always prime numbers",
      "Starting at 2p causes out-of-bounds array accesses",
      "Every k·p with 2 ≤ k < p has a smaller prime factor already marked",
      "Only odd multiples of p need to be eliminated above p²",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-sev-2": {
    options: [
      "Harmonic series ∑ 1/k = Θ(n log n)",
      "Sum of prime reciprocals ∑_{p≤n} (n/p) = Θ(n log log n) (Mertens)",
      "Geometric series ∑ n/2^k = Θ(n)",
      "Square-root series ∑ n/√k = Θ(n^(3/2))",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-pnp-1": {
    options: [
      "True",
      "False — P ⊆ NP is still unproven",
      "False — P ∩ NPC is non-empty even if P ≠ NP",
      "False — NPC is a subset of P by definition",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-pnp-2": {
    options: [
      "All four problems are NP-Complete",
      "2-SAT and 3-Coloring are in P; 3-SAT and 2-Coloring are NP-Complete",
      "2-SAT is in P; 2-Coloring, 3-SAT, and 3-Coloring are NP-Complete",
      "2-SAT and 2-Coloring are in P; 3-SAT and 3-Coloring are NP-Complete",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-nph-1": {
    options: [
      "Reduce X to a known NP-Complete problem: X ≤_p 3-SAT",
      "Reduce X to a problem in P: X ≤_p 2-SAT",
      "Reduce a known NP-Complete/NP-Hard problem to X: 3-SAT ≤_p X",
      "Verify a YES-certificate for X in polynomial time",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-nph-2": {
    options: [
      "3-SAT (since it is only reducible from 2-SAT)",
      "The Halting Problem (or TSP Optimization)",
      "2-Coloring (since it is solvable in linear time)",
      "Vertex Cover Decision (since it is undecidable)",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-npc-1": {
    options: [
      "Prove X ∈ NP and prove X is NP-Hard (Known-NPC ≤_p X)",
      "Prove X ∈ P and prove X reduces to 3-SAT",
      "Prove X is undecidable and has no polynomial verifier",
      "Prove X ∈ NP and prove X ≤_p Known-NPC",
    ],
    correctOptionIndex: 0,
  },
  "algo-rev-npc-2": {
    options: [
      "A Clique of size |V| - k",
      "An Independent Set of size |V| - k",
      "A Vertex Cover of size k",
      "A Vertex Cover of size |V| - k",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-pt-1": {
    options: [
      "0/1 Knapsack is known to be in P, not NP-Complete",
      "DP solves only the fractional relaxation, not 0/1 Knapsack",
      "O(nW) is pseudo-polynomial; W is exponential in bit-length log₂ W",
      "O(nW) runs in O(n²) only when weights are distinct",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-pt-2": {
    options: [
      "O(2ⁿ): n ≈ 50; O(n²): n ≈ 100,000",
      "O(2ⁿ): n ≈ 26; O(n²): n ≈ 10,000",
      "O(2ⁿ): n ≈ 100; O(n²): n ≈ 1,000",
      "O(2ⁿ): n ≈ 16; O(n²): n ≈ 1,000,000",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-eda-1": {
    options: ["60", "52", "56", "64"],
    correctOptionIndex: 0,
  },
  "algo-rev-eda-2": {
    options: [
      "NumPy uses ddof=1; Pandas and R use ddof=0",
      "NumPy uses population variance; Pandas returns median absolute deviation",
      "All three default to sample denominator n - 1 (ddof=1)",
      "NumPy uses n (ddof=0); Pandas and R use n - 1 (ddof=1)",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-dist-1": {
    options: [
      "Mean < Median < Mode",
      "Mode < Median < Mean",
      "Median < Mode < Mean",
      "Mean = Median = Mode",
    ],
    correctOptionIndex: 1,
  },
  "algo-rev-dist-2": {
    options: ["68%", "99.7%", "95% (~95.45%)", "90%"],
    correctOptionIndex: 2,
  },
  "algo-rev-cr-1": {
    options: ["β₁ = -4.5", "β₁ = -0.18", "β₁ = 4.5", "β₁ = -9.0"],
    correctOptionIndex: 0,
  },
  "algo-rev-cr-2": {
    options: [
      "No; r = 0 always guarantees statistical independence",
      "No; functional dependence implies |r| = 1",
      "Only if both variables are binary and uncorrelated",
      "Yes; e.g., y = x² on {-2, -1, 0, 1, 2} has r = 0",
    ],
    correctOptionIndex: 3,
  },
  "algo-rev-pr-r1": {
    options: [
      "R returns 15.0; Pandas returns NaN",
      "Both R and Pandas return NA / NaN",
      "R returns NA; Pandas returns 15.0",
      "R returns 10.0; Pandas raises ValueError",
    ],
    correctOptionIndex: 2,
  },
  "algo-rev-pr-r2": {
    options: [
      "and has lower precedence than > and <; replace with &&",
      "and expects a scalar bool, not a Series; use & with parentheses",
      "Pandas disallows combining two column filters in one bracket",
      "Comparisons return strings; cast to int before using and",
    ],
    correctOptionIndex: 1,
  },
};
