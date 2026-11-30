import { CoreCSSubject } from "@/types/core-cs";

export const algorithmsSubject: CoreCSSubject = {
  id: "core-cs-algorithms",
  slug: "algorithms",
  title: "Algorithms & Problem Solving",
  shortTitle: "Algorithms",
  icon: "🧠",
  color: "#0ea5e9",
  gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  tagline: "Design paradigms, recurrence proofs, searching/sorting, graph optimization, string/math algorithms & NP theory.",
  description:
    "Master algorithmic design techniques, Master Theorem bounds, graph shortest paths & MSTs, string matching, mathematical algorithms, and computational complexity (P vs NP) without duplicating low-level data structure memory layouts.",
  examWeightage: "10% Algorithms for Problem Solving + 30% Programming Concepts",
  topics: [
    {
      id: "algo-analysis-recurrences",
      title: "1. Algorithm Fundamentals, Recurrences & Master Theorem",
      summary: "Correctness invariants, recursion trees, and solving divide-and-conquer recurrences cleanly.",
      concepts: [
        {
          id: "algo-recurrences-master-theorem",
          title: "Algorithm Fundamentals, Recurrence Relations & Master Theorem",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "An **Algorithm** is a finite, unambiguous step-by-step computation solving a problem. A **Recurrence Relation** models recursive runtime $T(n)$ via subproblem splits, solved directly in divide-and-conquer forms $T(n) = aT(n/b) + f(n)$ via the **Master Theorem**.",
          whyItExists:
            "Provides closed-form asymptotic bounds for recursive algorithms without expanding full call trees manually.",
          howItWorks:
            "Compare $f(n)$ against critical exponent $n^{\\log_b a}$:\n\n- **Case 1 (Leaves Dominate)**: $f(n) = O(n^{\\log_b a - \\epsilon}) \\implies T(n) = \\Theta(n^{\\log_b a})$.\n\n- **Case 2 (Balanced Across Levels)**: $f(n) = \\Theta(n^{\\log_b a} \\log^k n) \\implies \\Theta(n^{\\log_b a} \\log^{k+1} n)$.\n\n- **Case 3 (Root Dominates)**: $f(n) = \\Omega(n^{\\log_b a + \\epsilon})$ with regularity $\\implies \\Theta(f(n))$.",
          keyDetails: [
            "**Loop Invariants**: Proven via Initialization, Maintenance, and Termination.",
            "**Additive Splits (`T(n-1)`)**: Master Theorem does NOT apply; use Recursion Trees or Substitution."
          ],
          examples: [
            {
              title: "Classic Recurrences Quick Trace",
              description: "Evaluating Binary Search, Merge Sort, and Karatsuba cleanly.",
              language: "text",
              code: `Binary Search : T(n) = T(n/2) + O(1)   -> n^0 = 1 (Case 2) -> Theta(log n)
Merge Sort    : T(n) = 2T(n/2) + O(n)  -> n^1 = n (Case 2) -> Theta(n log n)
Karatsuba     : T(n) = 3T(n/2) + O(n)  -> n^1.58 (Case 1)  -> Theta(n^1.585)`,
              output: `Case identification solves divide-and-conquer bounds in seconds.`
            }
          ],
          prosCons: {
            advantages: ["Solves standard divide-and-conquer complexities cleanly in 1 line"],
            disadvantages: ["Inapplicable to non-constant split ratios or additive `n-1` recurrences"],
            useCases: ["Analyzing Merge Sort, Strassen Matrix Multiply, FFT, Binary Search"]
          },
          quickRevision: [
            {
              id: "qr-algo-mt-1",
              type: "Technical",
              question: "Solve $T(n) = 4T(n/2) + n$ via the Master Theorem.",
              answer: "$\\Theta(n^2)$ (Case 1 since $n^{\\log_2 4} = n^2$ dominates $n$).",
              explanation: "Subproblem branching outweighs combine work."
            },
            {
              id: "qr-algo-mt-2",
              type: "Technical",
              question: "Solve $T(n) = 2T(n/2) + n \\log n$ using Case 2 of the Master Theorem.",
              answer: "$\\Theta(n \\log^2 n)$ ($k = 1 \\implies \\log^{k+1} n = \\log^2 n$).",
              explanation: "Each of $\\log n$ recursion levels does $O(n \\log n)$ work."
            },
            {
              id: "qr-algo-mt-3",
              type: "Conceptual",
              question: "Why can you NOT apply Master Theorem directly to $T(n) = T(n/3) + T(2n/3) + n$, and what IS its tight bound?",
              answer: "Subproblem sizes are unequal ($n/3$ vs $2n/3$); recursion tree shows every level does $\\le n$ work across longest branch $\\log_{3/2} n \\implies O(n \\log n)$!",
              explanation: "Akra-Bazzi theorem generalizes Master Theorem cleanly for unequal splits."
            }
          ]
        }
      ]
    },
    {
      id: "algo-design-paradigms",
      title: "2. Core Problem-Solving Paradigms",
      summary: "Brute Force, Divide & Conquer, Greedy, Dynamic Programming, Backtracking, Branch & Bound & Randomization.",
      concepts: [
        {
          id: "algo-brute-divide-conquer",
          title: "Brute Force vs Divide and Conquer",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "**Brute Force** checks all candidate solutions cleanly without pruning; **Divide and Conquer** splits inputs into disjoint independent subproblems, solves recursively, and merges results.",
          whyItExists:
            "Brute force anchors correctness and edge cases; Divide & Conquer slashes quadratic runtime to $O(n \\log n)$ and parallelizes effortlessly.",
          howItWorks:
            "- **3 Steps**: Divide -> Conquer Base Case -> Combine (`Inversion Count`, `Merge Sort`, `Closest Pair`).\n\n- **Disjoint vs Overlapping**: Divide & Conquer solves *non-overlapping* splits; DP handles *overlapping* splits.",
          keyDetails: [
            "**Overflow-Safe Midpoint**: `mid = low + (high - low) / 2` avoids 32-bit `low + high` signed overflow."
          ],
          examples: [
            {
              title: "Binary Exponentiation in O(log exp) (Java)",
              description: "Squares base repeatedly while halving exponent bit-by-bit.",
              language: "java",
              code: `long modPow(long base, long exp, long mod) {
    long res = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}`,
              output: `Computes 2^1000000 mod 1e9+7 cleanly in ~20 ops.`
            }
          ],
          prosCons: {
            advantages: ["Brute Force serves as stress-test oracle; Divide & Conquer scales to multi-core parallelization"],
            disadvantages: ["Brute Force hits TLE rapidly; Divide & Conquer adds recursion call-stack frames"],
            useCases: ["Binary Search on Answer, Inversion Count via Merge Sort, Fast Power"]
          },
          quickRevision: [
            {
              id: "qr-algo-dc-1",
              type: "Output-Based",
              question: "Why does `int mid = (low + high) / 2;` crash on massive arrays (`low=1.5e9, high=2e9`)?",
              answer: "`low + high` overflows 32-bit `int` max (`2.147e9`) into negative space; use `low + (high - low) / 2`.",
              explanation: "Difference `(high - low)` never exceeds `Integer.MAX_VALUE`."
            },
            {
              id: "qr-algo-dc-2",
              type: "Scenario",
              question: "How do you count **Array Inversions** (`i < j` with `A[i] > A[j]`) in $O(n \\log n)$ instead of $O(n^2)$ Brute Force?",
              answer: "Piggyback on **Merge Sort**: whenever `right[j] < left[i]` during merge, add `(mid - i + 1)` inversions in $O(1)$!",
              explanation: "Because `left[i..mid]` is already sorted ascending, every remaining left element exceeds `right[j]`."
            },
            {
              id: "qr-algo-dc-3",
              type: "Conceptual",
              question: "Wait — if recursive **Fibonacci** splits `fib(n-1)` + `fib(n-2)`, why is it **NOT** efficient Divide & Conquer?",
              answer: "Because subproblems **overlap heavily** (`fib(n-3)` runs redundantly exponentially many times), requiring Dynamic Programming memoization instead!",
              explanation: "Divide & Conquer shines strictly when subproblems are independent/disjoint."
            }
          ]
        },
        {
          id: "algo-greedy",
          title: "Greedy Approach & Exchange Argument Proofs",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "A **Greedy Algorithm** builds answers sequentially by choosing the locally optimal option at every step without ever backtracking.",
          whyItExists:
            "When greedy-choice validity holds, solutions drop from exponential/DP tables to $O(n \\log n)$ sorting passes.",
          howItWorks:
            "- **Validity Requirements**: **Greedy-Choice Property** + **Optimal Substructure**, proved via the **Exchange Argument**.\n\n- **Activity Selection Rule**: Sort intervals by **earliest finish time**, NOT earliest start or shortest duration!",
          keyDetails: [
            "**Fractional vs 0/1 Knapsack**: Greedy `val/wt` works ONLY when items can split fractionally; whole 0/1 Knapsack requires DP!"
          ],
          examples: [
            {
              title: "Activity Selection Greedy Template (C++)",
              description: "Maximizes non-overlapping intervals cleanly in O(n log n).",
              language: "cpp",
              code: `int maxActivities(std::vector<std::pair<int,int>>& jobs) {
    std::sort(jobs.begin(), jobs.end(), [](auto& a, auto& b) {
        return a.second < b.second; // earliest end time!
    });
    int count = 0, lastEnd = INT_MIN;
    for (auto& [s, e] : jobs) {
        if (s >= lastEnd) { count++; lastEnd = e; }
    }
    return count;
}`,
              output: `Always leaves maximum remaining room for future activities.`
            }
          ],
          prosCons: {
            advantages: ["Ultra-fast O(n) / O(n log n) with negligible extra memory"],
            disadvantages: ["Easily gives suboptimal answers if Greedy-Choice doesn't genuinely hold"],
            useCases: ["Activity Scheduling, Huffman Coding, Prim/Kruskal MST, Jump Game"]
          },
          quickRevision: [
            {
              id: "qr-algo-greedy-1",
              type: "Scenario",
              question: "Given coins `{1, 3, 4}` and target `6`, why does Greedy fail?",
              answer: "Greedy picks `4 + 1 + 1` (3 coins) vs optimal DP `3 + 3` (2 coins).",
              explanation: "Non-canonical denominations break greedy choice."
            },
            {
              id: "qr-algo-greedy-2",
              type: "Comparison",
              question: "In **Activity Selection**, give a quick counterexample showing why sorting by **shortest duration** fails.",
              answer: "Intervals `[1..5]`, `[4..7]`, `[6..10]`: `[4..7]` has shortest duration (3) yet overlaps both others, picking 1 instead of `[1..5] + [6..10]` (2)!",
              explanation: "Sorting by earliest end time always beats duration/start sorting."
            },
            {
              id: "qr-algo-greedy-3",
              type: "Technical",
              question: "How does **Huffman Coding** build an optimal prefix-free compression tree?",
              answer: "Put all symbol frequencies in a **Min-Heap**, repeatedly pop the **two lowest-frequency nodes**, merge under a new parent (`freq1 + freq2`), and push back until 1 root remains (`O(N log N)`).",
              explanation: "Frequent letters sit near the root (short codes); rare letters sink deeper."
            }
          ]
        },
        {
          id: "algo-dynamic-programming",
          title: "Dynamic Programming (Memoization, Tabulation & Core Patterns)",
          difficulty: "Intermediate",
          estimatedReadMins: 9,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "**Dynamic Programming (DP)** caches solutions to **Overlapping Subproblems** exhibiting **Optimal Substructure** — computing each unique state once via Top-Down **Memoization** or Bottom-Up **Tabulation**.",
          whyItExists:
            "Collapses $O(2^n)$ redundant recursion trees into polynomial $O(\\text{states} \\times \\text{transitions})$ solutions.",
          howItWorks:
            "- **Top-Down vs Bottom-Up**: Top-Down caches lazily along recursion; Bottom-Up iterates dependency order cleanly enabling **Space Compression** (`1D dp[W]` rolling arrays!).\n\n- **Core DP Families**: `0/1 & Unbounded Knapsack`, `LCS / Edit Distance`, `LIS (O(n log n) patience binary search!)`, `Matrix Chain / Interval DP`, `Grid/Bitmask DP`.",
          keyDetails: [
            "**0/1 vs Unbounded Loop Flip**: Backward capacity `W -> wt[i]` = 0/1 Knapsack (use once); Forward `wt[i] -> W` = Unbounded (reuse unlimited times)."
          ],
          comparisonTable: {
            title: "Top-Down Memoization vs Bottom-Up Tabulation",
            headers: ["Criterion", "Top-Down Memoization", "Bottom-Up Tabulation"],
            rows: [
              ["Order", "Recursive lazy on demand", "Iterative base-up topological"],
              ["Space Optimization", "Hard", "Easy (rolling row/1D `dp[]`)"],
              ["Stack Overflow Risk", "Yes on deep paths", "None"]
            ]
          },
          examples: [
            {
              title: "0/1 Knapsack 1D Space-Optimized (Java)",
              description: "Backward sweep computes exact optimal value in O(W) RAM.",
              language: "java",
              code: `int knapsack01(int W, int[] wt, int[] val) {
    int[] dp = new int[W + 1];
    for (int i = 0; i < wt.length; i++)
        for (int cap = W; cap >= wt[i]; cap--)
            dp[cap] = Math.max(dp[cap], val[i] + dp[cap - wt[i]]);
    return dp[W];
}`,
              output: `Runs in O(N * W) time and O(W) memory.`
            }
          ],
          prosCons: {
            advantages: ["Optimal across interdependent constraints without exponential search"],
            disadvantages: ["Memory blows up on large multi-dimensional states"],
            useCases: ["Git diff (LCS), spellcheck Edit Distance, stock DP, resource allocation"]
          },
          quickRevision: [
            {
              id: "qr-algo-dp-1",
              type: "Output-Based",
              question: "In the 1D `knapsack01` loop, what changes if the inner loop iterates **forward** (`wt[i] -> W`)?",
              answer: "Each item can be picked multiple times (**Unbounded Knapsack**!).",
              explanation: "Forward sweep reads updated `dp[cap - wt[i]]` from the current item row."
            },
            {
              id: "qr-algo-dp-2",
              type: "Technical",
              question: "Can **Longest Increasing Subsequence (LIS)** be solved faster than $O(n^2)$ DP?",
              answer: "**Yes — in $O(n \\log n)$** by maintaining an ascending `tails[]` array and updating positions via Binary Search (`lower_bound`)!",
              explanation: "`tails[len-1]` tracks the smallest possible ending value for an increasing subsequence of length `len`."
            },
            {
              id: "qr-algo-dp-3",
              type: "Scenario",
              question: "How much auxiliary space do you ACTUALLY need to compute the length of **Longest Common Subsequence (LCS)** between strings of lengths $M = 10000$ and $N = 500$?",
              answer: "**$O(\\min(M, N)) = O(500)$** using a 2-row (or 1-row + `prevDiag`) rolling DP array!",
              explanation: "Each cell only depends on `left`, `up`, and `up-left` from the immediately preceding row."
            }
          ]
        },
        {
          id: "algo-backtracking-bnb-random",
          title: "Backtracking, Branch & Bound & Randomized Algorithms",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "**Backtracking** explores feasible combinations incrementally (`choose -> explore -> unchoose`), pruning invalid paths immediately. **Branch & Bound** prunes optimization subtrees whose optimistic cost bound cannot beat `bestSoFar`. **Randomized Algorithms** inject random choices (`Las Vegas` vs `Monte Carlo`).",
          whyItExists:
            "Makes exact search on constraint satisfaction (`N-Queens`, `Sudoku`) and TSP practical while defeating adversarial inputs.",
          howItWorks:
            "- **Backtracking vs Branch & Bound**: Backtracking uses DFS to find *feasible* solutions; Branch & Bound uses Best-First/PQ search + cost lower-bound pruning to find *minimum-cost* solutions.\n\n- **Las Vegas vs Monte Carlo**: Las Vegas (Randomized Quicksort) is ALWAYS exact (random time); Monte Carlo (Miller-Rabin) has bounded time and tiny error $\\le 2^{-k}$.",
          keyDetails: [
            "**N-Queens O(1) Conflict Check**: Track `colUsed[]`, `diag1[r - c + n]`, and `diag2[r + c]` arrays instead of scanning the whole board!"
          ],
          examples: [
            {
              title: "Backtracking Subset Template (C++)",
              description: "Reuses one vector cleanly via push/pop.",
              language: "cpp",
              code: `void genSubsets(int i, std::vector<int>& a, std::vector<int>& cur,
                std::vector<std::vector<int>>& out) {
    if (i == a.size()) { out.push_back(cur); return; }
    cur.push_back(a[i]);
    genSubsets(i + 1, a, cur, out);
    cur.pop_back();
    genSubsets(i + 1, a, cur, out);
}`,
              output: `Generates 2^n subsets cleanly with O(n) stack/buffer space.`
            }
          ],
          prosCons: {
            advantages: ["Pruning eliminates 99%+ of dead search trees; random pivots foil sorted worst cases"],
            disadvantages: ["Worst case stays exponential for hard NP instances"],
            useCases: ["Constraint solvers, regex backtracking, TSP Branch & Bound, RSA prime testing"]
          },
          quickRevision: [
            {
              id: "qr-algo-rand-1",
              type: "Comparison",
              question: "Contrast **Las Vegas** vs **Monte Carlo** randomized algorithms.",
              answer: "Las Vegas is always 100% accurate (runtime varies); Monte Carlo has fixed fast runtime with tiny controllable failure probability.",
              explanation: "Randomized Quicksort = Las Vegas; Karger's Min-Cut / Miller-Rabin = Monte Carlo."
            },
            {
              id: "qr-algo-rand-2",
              type: "Comparison",
              question: "How does **Branch & Bound** decide to prune a search subtree when minimizing TSP tour cost?",
              answer: "It computes a mathematical **lower bound** on remaining path cost for that partial state; if `currentCost + lowerBound >= bestTourFound`, it discards the entire subtree safely!",
              explanation: "Guarantees zero missed optima because the true completion cannot be cheaper than the lower bound."
            },
            {
              id: "qr-algo-rand-3",
              type: "Technical",
              question: "In **N-Queens**, how do you verify diagonal collisions in $O(1)$ time without looping along diagonals?",
              answer: "All cells along a main diagonal share constant `row - col`, and all cells along an anti-diagonal share constant `row + col` — simply store two boolean bitsets!",
              explanation: "Replaces an O(N) board check per placement with O(1) lookup."
            }
          ]
        }
      ]
    },
    {
      id: "algo-sorting-searching-topic",
      title: "3. Sorting & Searching Algorithms Deep Dive",
      summary: "Quick/Merge/Heap/Counting/Radix sorts, stability proofs, and Binary Search on Monotonic Answer.",
      concepts: [
        {
          id: "algo-sorting-searching",
          title: "Sorting Algorithms, Stability & Decision-Tree Lower Bound",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "**Sorting** orders records by comparison or radix keys. A **Stable Sort** keeps equal-key elements in original relative order. Comparison sorts satisfy an $\\Omega(n \\log n)$ lower bound; Counting & Radix sorts achieve linear $O(n)$ on bounded integer/string ranges.",
          whyItExists:
            "Enables binary search, database merge joins, deduplication, and multi-column sorting.",
          howItWorks:
            "- **Merge Sort**: $\\Theta(n \\log n)$ worst-case, **Stable**, $O(n)$ extra RAM.\n\n- **Quicksort (Introsort)**: Expected $O(n \\log n)$, in-place $O(\\log n)$ stack, Unstable (C++ `std::sort` switches to Heapsort if depth exceeds $2 \\log n$!).\n\n- **Heapsort**: Strict $O(n \\log n)$ worst-case, $O(1)$ space, Unstable.\n\n- **Radix Sort**: Digit-by-digit **Stable** Counting Sort from LSD to MSD in $O(d(n + B))$.",
          keyDetails: [
            "**Why Radix Sort MUST use a Stable Inner Sort**: If the tens-digit pass scrambled ties from the units-digit pass, `25` and `21` would end up out of order!"
          ],
          comparisonTable: {
            title: "Sorting Master Matrix",
            headers: ["Algorithm", "Average", "Worst", "Extra Space", "Stable?"],
            rows: [
              ["Merge Sort", "O(n log n)", "O(n log n)", "O(n)", "Yes"],
              ["Quicksort (Random)", "O(n log n)", "O(n^2)", "O(log n)", "No"],
              ["Heapsort", "O(n log n)", "O(n log n)", "O(1)", "No"],
              ["Counting / Radix", "O(n + k)", "O(n + k)", "O(n + k)", "Yes"]
            ]
          },
          examples: [
            {
              title: "Lomuto Partition Step in C",
              description: "In-place pivot partitioning in O(n).",
              language: "c",
              code: `int partition(int a[], int low, int high) {
    int pivot = a[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (a[j] <= pivot) { i++; swap(&a[i], &a[j]); }
    }
    swap(&a[i + 1], &a[high]);
    return i + 1;
}`,
              output: `Places pivot cleanly at index i + 1.`
            }
          ],
          prosCons: {
            advantages: ["Quicksort maximizes cache speed; Timsort excels on partially sorted data"],
            disadvantages: ["Unrandomized Quicksort degrades to O(n^2) on sorted input"],
            useCases: ["C++ `std::sort` (Introsort), Java `Arrays.sort(Object[])` (Timsort), External Merge Sort"]
          },
          quickRevision: [
            {
              id: "qr-algo-sort-1",
              type: "Comparison",
              question: "Why does `Arrays.sort(int[])` use Quicksort while `Arrays.sort(Object[])` uses Timsort (Merge + Insertion)?",
              answer: "Objects require **stability** when sorting by multiple fields sequentially; primitives have no extra hidden attributes so stability doesn't matter.",
              explanation: "In-place Quicksort also avoids heap array allocations for primitive arrays."
            },
            {
              id: "qr-algo-sort-2",
              type: "Technical",
              question: "Why is **Insertion Sort** actually faster than **Merge Sort** on tiny subarrays (`N <= 16`) or nearly-sorted arrays?",
              answer: "Insertion Sort finishes already-sorted arrays in **$O(n)$** with zero recursion/merge allocation overhead and tiny L1-resident swaps!",
              explanation: "That is why both Timsort and Introsort switch to Insertion Sort at leaves `size <= 16..32`."
            },
            {
              id: "qr-algo-sort-3",
              type: "Conceptual",
              question: "What happens to **Radix Sort** correctness if you swap out Counting Sort inside each digit pass for **Quicksort**?",
              answer: "It **breaks**! Quicksort is **unstable**, so sorting by higher digits scrambles the already-sorted lower digits.",
              explanation: "Stability is mandatory for multi-key / digit-by-digit LSD sorting."
            }
          ]
        },
        {
          id: "algo-searching-binary-answer",
          title: "Searching Algorithms & Binary Search on Answer",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "**Searching** locates targets inside unstructured arrays (**Linear Search**, $O(n)$) or monotonic/sorted domains (**Binary Search**, $O(\\log n)$). **Binary Search on Answer** applies binary search across the *solution space* $[\\text{minAns}, \\text{maxAns}]$ whenever feasibility `canDo(mid)` is monotonic (`FFFTTT`).",
          whyItExists:
            "Solves tough allocation optimization problems (`Allocate Minimum Pages`, `Koko Eating Bananas`, `Aggressive Cows`) in $O(n \\log(\\text{Range}))$ cleanly.",
          howItWorks:
            "- **Lower Bound vs Upper Bound**: `lowerBound` finds the *first* index `>= target`; `upperBound` finds the *first* index `> target` (`count = upper - lower`!).\n\n- **Binary Search on Answer Pattern**: Check `canAchieve(mid)`: if feasible for minimizing problems, record `ans = mid` and push `high = mid - 1` looking for an even smaller valid answer!",
          keyDetails: [
            "**Rotated Sorted Array Search**: Even though rotated (`[4,5,6,1,2,3]`), at least ONE half `[low..mid]` or `[mid..high]` is ALWAYS strictly sorted!"
          ],
          examples: [
            {
              title: "Binary Search on Answer: Minimum Ship Capacity (Java)",
              description: "Finds smallest capacity able to ship all weights within D days.",
              language: "java",
              code: `int minCapacity(int[] weights, int days) {
    int lo = 0, hi = 0;
    for (int w : weights) { lo = Math.max(lo, w); hi += w; }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canShip(weights, days, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
              output: `Searches answer space [max(w) .. sum(w)] in O(n log sum).`
            }
          ],
          prosCons: {
            advantages: ["Reduces search across 10^9 numeric ranges to <= 30 probes"],
            disadvantages: ["Requires strict sorted or monotonic predicate property; off-by-one boundary bugs (`lo <= hi` vs `lo < hi`) need careful invariants"],
            useCases: ["Capacity planning, rotated array lookup, peak finding, square root approximation"]
          },
          quickRevision: [
            {
              id: "qr-algo-src-1",
              type: "Technical",
              question: "In a rotated sorted array with **duplicates** (`[2, 2, 2, 3, 2, 2]`), why can worst-case Binary Search degrade from $O(\\log n)$ to $O(n)$?",
              answer: "When `nums[low] == nums[mid] == nums[high]`, you cannot tell which side is rotated, forcing safe incremental shrinking `low++; high--;` ($O(n)$ worst case).",
              explanation: "Without duplicates, strict $O(\\log n)$ holds unconditionally."
            },
            {
              id: "qr-algo-src-2",
              type: "Scenario",
              question: "How do you count total occurrences of `x` in a sorted array of length `10^7` in $O(\\log n)$?",
              answer: "Run two binary searches: `upperBound(x) - lowerBound(x)`!",
              explanation: "Scanning linearly around the first found hit could still degrade to $O(n)$ if all 10^7 values equal `x`."
            },
            {
              id: "qr-algo-src-3",
              type: "Conceptual",
              question: "When does **Ternary Search** apply cleanly vs **Binary Search**?",
              answer: "Binary Search works on **monotonic** functions; Ternary Search finds the single global extremum of a **unimodal** (U-shaped or $\\cap$-shaped) curve!",
              explanation: "Comparing `f(m1)` and `f(m2)` discards one third of the range per step."
            }
          ]
        }
      ]
    },
    {
      id: "algo-graphs-strings-math-topic",
      title: "4. Graph, String Matching & Mathematical Algorithms",
      summary: "Shortest paths, MST, Topological Sort, KMP/Rabin-Karp, Sieve of Eratosthenes & Modular Math.",
      concepts: [
        {
          id: "algo-shortest-paths",
          title: "Shortest Path Algorithms: Dijkstra, Bellman-Ford & Floyd-Warshall",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "**Dijkstra** finds single-source shortest paths for non-negative edge weights greedily; **Bellman-Ford** supports negative weights and detects negative cycles; **Floyd-Warshall** solves all-pairs shortest paths via 3 nested loops.",
          whyItExists:
            "Powers GPS routing, OSPF network shortest paths, and negative arbitrage cycle detection.",
          howItWorks:
            "- **Dijkstra ($O((V+E)\\log V)$)**: Greedily pops closest unvisited node from Min-Heap; **fails with negative edges**.\n\n- **Bellman-Ford ($O(V \\cdot E)$)**: Relaxes ALL edges $V-1$ times; an $N$-th relaxation proves a negative cycle!\n\n- **Floyd-Warshall ($O(V^3)$)**: `k` (intermediate node) MUST stay the outermost loop.",
          keyDetails: [
            "**0-1 BFS Variant**: When edges only have weights `{0, 1}`, replace Dijkstra's Heap with a **Deque** (`push_front` on weight 0, `push_back` on weight 1) for pure **$O(V + E)$**!"
          ],
          comparisonTable: {
            title: "Weighted Shortest Path Algorithms",
            headers: ["Algorithm", "Scope", "Negative Edges?", "Complexity"],
            rows: [
              ["Dijkstra", "Single Source", "NO (Fails!)", "O((V + E) log V)"],
              ["Bellman-Ford", "Single Source", "Yes (+ Neg Cycle Detect)", "O(V * E)"],
              ["Floyd-Warshall", "All-Pairs", "Yes (`dist[i][i] < 0`)", "O(V^3)"]
            ]
          },
          examples: [
            {
              title: "Dijkstra with Lazy Stale-Entry Skip (C++)",
              description: "Ignores outdated distance entries popped from priority queue.",
              language: "cpp",
              code: `while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u]) {
        if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            pq.push({dist[v], v});
        }
    }
}`,
              output: `Skips stale duplicate heap items cleanly in O(1).`
            }
          ],
          prosCons: {
            advantages: ["Dijkstra scales cleanly; Bellman-Ford & Floyd-Warshall handle negative weights cleanly"],
            disadvantages: ["Floyd-Warshall O(V^3) stalls above V ~ 500"],
            useCases: ["OSPF IP routing, road maps, arbitrage detection, DAG longest/shortest paths"]
          },
          quickRevision: [
            {
              id: "qr-algo-sp-1",
              type: "Scenario",
              question: "Can adding `+1000` to every edge fix Dijkstra on graphs with negative edges?",
              answer: "**No** — it penalizes longer-hop paths disproportionately ($+k \\cdot 1000$) and alters which path is shortest!",
              explanation: "Use Bellman-Ford instead."
            },
            {
              id: "qr-algo-sp-2",
              type: "Technical",
              question: "In **Bellman-Ford**, why are exactly **$V - 1$** full relaxation passes sufficient when no negative cycle exists?",
              answer: "Any shortest simple path visits each vertex at most once, containing **at most $V - 1$ edges** — and each pass propagates at least 1 additional edge along the shortest path!",
              explanation: "Wait: checking one extra $V$-th pass detects negative cycles if any distance shrinks further."
            },
            {
              id: "qr-algo-sp-3",
              type: "Comparison",
              question: "In a **DAG** (Directed Acyclic Graph) with **negative edge weights**, how can you compute single-source shortest paths even faster than Bellman-Ford?",
              answer: "Compute **Topological Sort** first, then relax edges once in topological order in pure **$O(V + E)$**!",
              explanation: "Zero cycles mean dependencies settle strictly left-to-right in one linear pass."
            }
          ]
        },
        {
          id: "algo-mst-toposort",
          title: "Minimum Spanning Tree (Kruskal & Prim) & Topological Sorting",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "An **MST** connects all $V$ undirected weighted vertices with $V - 1$ edges minimizing total weight. **Topological Sort** linearly orders a **DAG** so every dependency $u \\to v$ places $u$ before $v$.",
          whyItExists:
            "Network cable optimization (MST) and dependency task scheduling (`npm`/`Maven` via Topo Sort).",
          howItWorks:
            "- **Kruskal ($O(E \\log E)$)**: Sort edges ascending + unite disjoint endpoints via **DSU** (best for sparse graphs).\n\n- **Prim ($O((V+E)\\log V)$)**: Grow MST greedily from 1 vertex via Min-Heap (best for dense graphs).\n\n- **Kahn's BFS Topological Sort**: Track `indegree[]`; peel zero-indegree nodes iteratively (`processed < V => cycle!`).",
          keyDetails: [
            "**Cut Property**: Lightest edge crossing any vertex cut $(S, V - S)$ belongs safely to an MST."
          ],
          examples: [
            {
              title: "Kahn's Topological Sort (Java)",
              description: "Returns valid topological order or detects dependency cycles automatically.",
              language: "java",
              code: `List<Integer> topoSort(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++) for (int v : adj.get(u)) indeg[v]++;
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return order.size() == n ? order : List.of();
}`,
              output: `Runs in O(V + E).`
            }
          ],
          prosCons: {
            advantages: ["Cut property yields clean greedy global optimum; Kahn finds cycles naturally"],
            disadvantages: ["Topo sort fails on any directed cycle; MST doesn't optimize source-to-target paths"],
            useCases: ["Build schedulers, circuit wiring, cluster network layout"]
          },
          quickRevision: [
            {
              id: "qr-algo-mst-1",
              type: "Conceptual",
              question: "Contrast a **Shortest Path Tree** (Dijkstra) with an **MST** (Prim/Kruskal).",
              answer: "Dijkstra minimizes path sum from root $S$ to each individual vertex; MST minimizes total sum of all $V - 1$ tree edges globally.",
              explanation: "They often select completely different edge subsets."
            },
            {
              id: "qr-algo-mst-2",
              type: "Technical",
              question: "If all edge weights in a connected graph are **strictly distinct**, how many unique Minimum Spanning Trees can exist?",
              answer: "**Exactly 1 unique MST!**",
              explanation: "Every cut has a strictly unique lightest crossing edge."
            },
            {
              id: "qr-algo-mst-3",
              type: "Scenario",
              question: "How do you get the **lexicographically smallest** valid Topological Ordering cleanly in Kahn's Algorithm?",
              answer: "Replace the standard FIFO `Queue` with a **Min-Heap (`PriorityQueue`)** so among all ready `indegree == 0` nodes, the smallest ID always executes next!",
              explanation: "Runs in $O((V + E) \\log V)$."
            }
          ]
        },
        {
          id: "algo-string-matching-kmp",
          title: "String Matching Algorithms: KMP & Rabin-Karp",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "**KMP (Knuth-Morris-Pratt)** finds all occurrences of pattern $P$ ($M$) inside text $T$ ($N$) in strict **$O(N + M)$** worst-case using a precomputed `LPS` (Longest Proper Prefix-Suffix) table. **Rabin-Karp** slides a **Rolling Hash** across $T$ to filter candidate matches in $O(1)$ per step.",
          whyItExists:
            "Naive matching resets on every mismatch and degrades to $O(N \\cdot M)$ on repetitive inputs like `'aaaaaaab'`.",
          howItWorks:
            "- **KMP Failure Function (`lps[i]`)**: Tells KMP exactly how far pattern cursor `j` can fall back (`j = lps[j - 1]`) WITHOUT ever moving text cursor `i` backward!\n\n- **Rabin-Karp**: Updates rolling hash modulo prime $Q$ in $O(1)$ per character shift; compares characters only when hash equals pattern hash (essential for multi-pattern plagiarism scans!).",
          keyDetails: [
            "**Shortest Period Trick**: Length `N - lps[N - 1]` divides `N` iff a string consists cleanly of repeated copies of that prefix!"
          ],
          examples: [
            {
              title: "KMP LPS Table Construction (C++)",
              description: "Precomputes Longest Proper Prefix matching Suffix in O(M).",
              language: "cpp",
              code: `std::vector<int> buildLPS(const std::string& pat) {
    int m = pat.size();
    std::vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (pat[i] == pat[len]) {
            lps[i++] = ++len;
        } else if (len > 0) {
            len = lps[len - 1];
        } else {
            lps[i++] = 0;
        }
    }
    return lps;
}`,
              output: `For pat = "ABABCABAB", lps = [0,0,1,2,0,1,2,3,4].`
            }
          ],
          prosCons: {
            advantages: ["KMP guarantees strict O(N + M) worst case; Rabin-Karp supports simultaneous multi-pattern matching"],
            disadvantages: ["Single-hash Rabin-Karp risks spurious collisions unless verified / double-hashed"],
            useCases: ["Editor Find/Replace, DNA substring search, plagiarism detectors"]
          },
          quickRevision: [
            {
              id: "qr-algo-kmp-only-1",
              type: "Output-Based",
              question: "Compute the KMP **LPS array** for pattern `\"AAACAAAA\"`.",
              answer: "`[0, 1, 2, 0, 1, 2, 3, 3]`!",
              explanation: "Notice at final `'A'`, `len=3 ('AAA')` compares `'A' == pat[3] ('C')` -> fails -> falls back `len = lps[2] = 2`, then matches `pat[2] == 'A'`, setting `lps[7] = 3`."
            },
            {
              id: "qr-algo-kmp-only-2",
              type: "Comparison",
              question: "When searching a 10 MB document for **500 distinct blacklisted keywords simultaneously**, does KMP or Rabin-Karp (+ HashSet) perform better?",
              answer: "**Rabin-Karp** (storing all 500 pattern hashes in a HashSet) checks all 500 patterns in a single $O(N)$ rolling pass! (Aho-Corasick Trie is the deterministic equivalent.)",
              explanation: "Running KMP 500 separate times costs $O(500 \\cdot N)$."
            },
            {
              id: "qr-algo-kmp-only-3",
              type: "Conceptual",
              question: "Why does `i` (the text index pointer) **never decrement** during KMP matching?",
              answer: "Because `lps` already encodes the exact repeating prefix already matched behind `text[i]`, shifting the pattern cleanly right without re-reading earlier characters!",
              explanation: "Bounding `i` strictly forward plus `len` falling at most as many times as incremented guarantees $O(N + M)$."
            }
          ]
        },
        {
          id: "algo-math-number-theory",
          title: "Mathematical Algorithms: Sieve, Euclidean GCD & Modular Arithmetic",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          syllabusTags: ["Algorithms for Problem Solving (10%)", "Programming Concepts (30%)"],
          definition:
            "Core number-theoretic algorithms compute primes (**Sieve of Eratosthenes**), greatest common divisors (**Euclidean GCD**), modular inverses (**Fermat / Extended Euclid**), and combinatorics cleanly without 64-bit integer overflow.",
          whyItExists:
            "Powers RSA public-key generation, hash table prime sizing, combinatorics (`nCr mod p`), and competitive math problems.",
          howItWorks:
            "- **Sieve of Eratosthenes ($O(N \\log \\log N)$)**: Crosses multiples starting from $p^2$.\n\n- **Extended Euclidean Algorithm**: Solves $a x + b y = \\gcd(a, b)$ to find modular inverses even when modulus $M$ is composite (whereas Fermat's $a^{p-2} \\bmod p$ requires prime $p$!).\n\n- **Modular Arithmetic Safety**: `(a - b + MOD) % MOD` avoids negative C++/Java modulo bugs!",
          keyDetails: [
            "**Negative Modulo Gotcha in C/C++/Java**: `-5 % 3` evaluates to **`-2`** (not `+1` like Python!). Always write `((x % M) + M) % M`."
          ],
          examples: [
            {
              title: "Sieve of Eratosthenes & GCD (C++)",
              description: "Fast prime table generation up to N.",
              language: "cpp",
              code: `int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

std::vector<bool> sieve(int n) {
    std::vector<bool> prime(n + 1, true);
    prime[0] = prime[1] = false;
    for (int p = 2; (long long)p * p <= n; p++)
        if (prime[p])
            for (int m = p * p; m <= n; m += p) prime[m] = false;
    return prime;
}`,
              output: `Runs in O(N log log N) for Sieve and O(log min(a,b)) for GCD.`
            }
          ],
          prosCons: {
            advantages: ["Logarithmic GCD/ModPow & near-linear Sieve handle inputs up to 10^9 effortlessly"],
            disadvantages: ["Standard Sieve uses O(N) memory; switch to Segmented Sieve above N = 10^8"],
            useCases: ["RSA cryptography, combinatorics `nCr mod 10^9+7`, fraction reduction"]
          },
          quickRevision: [
            {
              id: "qr-algo-kmp-1",
              type: "Technical",
              question: "In the **Sieve of Eratosthenes**, why can the inner marking loop safely begin at $p^2$ (`p * p`) instead of `2 * p`?",
              answer: "Every smaller composite multiple ($2p, \\dots, (p-1)p$) already had a prime factor $< p$ and was crossed off in an earlier pass!",
              explanation: "Also cast `(long long)p * p` to avoid overflow near $N = 10^9$."
            },
            {
              id: "qr-algo-math-2",
              type: "Output-Based",
              question: "In Java/C++, what does `-7 % 5` evaluate to vs in Python?",
              answer: "Java/C++ outputs **`-2`** (sign matches dividend); Python outputs **`3`**.",
              explanation: "Always normalize modular subtraction in C++/Java as `((a - b) % M + M) % M`."
            },
            {
              id: "qr-algo-math-3",
              type: "Comparison",
              question: "When computing Modular Multiplicative Inverse $a^{-1} \\bmod M$, when does Fermat's Little Theorem ($a^{M-2} \\bmod M$) fail?",
              answer: "Whenever $M$ is **composite** (not prime) or when $a$ is a multiple of $M$! Use **Extended Euclidean Algorithm** when $\\gcd(a, M) = 1$ for general $M$.",
              explanation: "Fermat's theorem strictly requires $M$ to be prime."
            }
          ]
        }
      ]
    },
    {
      id: "algo-np-complexity",
      title: "5. Computational Complexity (P, NP, NP-Complete, NP-Hard)",
      summary: "Decision vs verification, polynomial reductions, and classifying intractable problems.",
      concepts: [
        {
          id: "algo-p-vs-np",
          title: "P vs NP, NP-Complete & NP-Hard Fundamentals",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Algorithms for Problem Solving (10%)"],
          definition:
            "**P** contains decision problems solvable in polynomial time. **NP** contains decision problems whose YES-certificate can be **verified** in polynomial time. **NP-Hard** problems are at least as hard as every problem in NP; **NP-Complete** lies strictly inside **NP ∩ NP-Hard**.",
          whyItExists:
            "Saves weeks of futile pursuit of exact polynomial solutions by guiding engineers toward Approximation, Parameterized DP, or Heuristics.",
          howItWorks:
            "- **$P \\subseteq NP$**: Easy to verify any problem you can already solve fast.\n\n- **Polynomial Reduction ($A \\le_p B$)**: Proves $B$ is at least as hard as $A$. Reducing Cook-Levin's **SAT / 3-SAT** proves NP-Hardness.",
          keyDetails: [
            "**Not 'Non-Polynomial'**: NP stands for **Nondeterministic Polynomial**!",
            "**Undecidable Problems**: The Halting Problem is **NP-Hard**, NOT NP-Complete (not in NP!)."
          ],
          diagram: {
            title: "Complexity Classes (Assuming P != NP)",
            ascii: `          ┌───────────────────────────┐
          │         NP-Hard           │  (Halting Problem, Opt TSP)
          │   ┌───────────────────┐   │
          │   │    NP-Complete    │   │  (3-SAT, Clique, Subset Sum)
          └───┼───────────────────┼───┘
              │        NP         │
              │   ┌───────────┐   │
              │   │     P     │   │      (Sorting, Dijkstra, MST, 2-SAT)
              └───┴───────────┴───┘`,
            caption: "NP-Complete = NP ∩ NP-Hard."
          },
          comparisonTable: {
            title: "Tractable (P) vs Intractable (NP-Complete) Twins",
            headers: ["In P", "NP-Complete / NP-Hard"],
            rows: [
              ["Shortest Simple Path (Dijkstra)", "Longest Simple Path"],
              ["2-SAT", "3-SAT"],
              ["Eulerian Tour", "Hamiltonian Cycle / TSP"]
            ]
          },
          examples: [
            {
              title: "Engineering Playbook When Facing an NP-Hard Task",
              description: "Choosing exact small-N vs approximation guarantees.",
              language: "text",
              code: `N <= 20            -> Exact Bitmask DP O(n^2 * 2^n) or Branch & Bound
Bounded Integer W  -> Pseudo-Polynomial DP O(N * W)
Large N            -> Constant-Factor Approximation (Metric TSP <= 2x OPT) or SAT/ILP Solver`,
              output: `Always classify hardness before writing brute-force searches.`
            }
          ],
          prosCons: {
            advantages: ["Identifies fundamental mathematical intractability immediately"],
            disadvantages: ["Worst-case hardness doesn't forbid fast practical SAT/ILP heuristics on structured real inputs"],
            useCases: ["Register allocation (Graph Coloring), Logistics (VRP/TSP), SAT verification"]
          },
          quickRevision: [
            {
              id: "qr-algo-np-1",
              type: "Conceptual",
              question: "If **0/1 Knapsack** has an $O(N \\cdot W)$ DP solution, why is it still **NP-Complete**?",
              answer: "$W$ takes $\\log_2 W$ bits in input, so $O(N \\cdot W) = O(N \\cdot 2^{\\text{bits}(W)})$ is **pseudo-polynomial** (exponential in input bit-length)!",
              explanation: "Big `W` like $10^{18}$ blows up the DP table exponentially."
            },
            {
              id: "qr-algo-np-2",
              type: "Comparison",
              question: "If someone tomorrow discovers an $O(n^3)$ algorithm solving **3-SAT**, what happens to ALL problems in **NP**?",
              answer: "By Cook-Levin reductions, **every problem in NP collapses into P** ($P = NP$!) cleanly!",
              explanation: "Because every problem in NP reduces in polynomial time to 3-SAT."
            },
            {
              id: "qr-algo-np-3",
              type: "Technical",
              question: "Which class contains **The Halting Problem** (`Does program M halt on input x?`): `P`, `NP`, `NP-Complete`, or `NP-Hard`?",
              answer: "**NP-Hard ONLY** (not in NP, not NP-Complete!).",
              explanation: "You cannot verify halting in polynomial time — it is completely undecidable."
            }
          ]
        }
      ]
    }
  ]
};
