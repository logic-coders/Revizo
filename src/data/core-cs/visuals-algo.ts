import { CoreCSInteractiveType, CoreCSVisualDiagram } from "@/types/core-cs";

export const ALGO_VISUALS: Record<
  string,
  { visual: CoreCSVisualDiagram; extraVisuals?: CoreCSVisualDiagram[]; interactiveType?: CoreCSInteractiveType }
> = {
  "algo-recurrences-master-theorem": {
    visual: {
      title: "Merge Sort Recursion Tree: T(n) = 2T(n/2) + cn",
      caption: "Every depth level performs identical linear `cn` combine work across `log2(n)` height.",
      spec: {
        kind: "tree",
        viewBoxWidth: 520,
        viewBoxHeight: 215,
        nodes: [
          { id: "r", x: 260, y: 32, label: "T(n)", sub: "work = cn", highlight: "accent" },
          { id: "l1", x: 145, y: 105, label: "T(n/2)", sub: "cn/2" },
          { id: "r1", x: 375, y: 105, label: "T(n/2)", sub: "cn/2" },
          { id: "ll", x: 80, y: 180, label: "T(n/4)", sub: "cn/4", highlight: "success" },
          { id: "lr", x: 205, y: 180, label: "T(n/4)", sub: "cn/4", highlight: "success" },
          { id: "rl", x: 315, y: 180, label: "T(n/4)", sub: "cn/4", highlight: "success" },
          { id: "rr", x: 440, y: 180, label: "T(n/4)", sub: "cn/4", highlight: "success" },
        ],
        edges: [
          { from: "r", to: "l1" },
          { from: "r", to: "r1" },
          { from: "l1", to: "ll" },
          { from: "l1", to: "lr" },
          { from: "r1", to: "rl" },
          { from: "r1", to: "rr" },
        ],
      },
      components: [
        { label: "Per-Level Sum", desc: "Level 0 = `cn`; Level 1 = `2×(cn/2) = cn`; Level 2 = `4×(cn/4) = cn`." },
        { label: "Tree Depth", desc: "Halving `n -> n/2 -> ... -> 1` spans `log2(n)` balanced levels." },
      ],
      walkthroughSteps: [
        "Each branching factor `a=2` doubles nodes while halving problem size `b=2` halves work per node.",
        "Summing balanced levels (`cn × log2 n`) matches Master Theorem Case 2 -> `Theta(n log n)`.",
        "If `a` outgrows `b^d` (like `4T(n/2) + n`), leaves dominate (Case 1 -> `n^(log_2 4) = n^2`).",
      ],
    },
  },
  "algo-brute-divide-conquer": {
    visual: {
      title: "Divide & Conquer Split-Solve-Combine Pipeline",
      caption: "Disjoint half splits solve independently and merge sorted halves cleanly in O(n log n).",
      spec: {
        kind: "tree",
        viewBoxWidth: 520,
        viewBoxHeight: 215,
        nodes: [
          { id: "root", x: 260, y: 32, label: "[38,27,43,9]", sub: "Divide", highlight: "accent" },
          { id: "left", x: 145, y: 105, label: "[38, 27]", sub: "Sort Left" },
          { id: "right", x: 375, y: 105, label: "[43, 9]", sub: "Sort Right" },
          { id: "m1", x: 145, y: 180, label: "[27, 38]", sub: "Conquered", highlight: "success" },
          { id: "m2", x: 375, y: 180, label: "[9, 43]", sub: "Conquered", highlight: "success" },
        ],
        edges: [
          { from: "root", to: "left", label: "split" },
          { from: "root", to: "right", label: "split" },
          { from: "left", to: "m1", highlight: true },
          { from: "right", to: "m2", highlight: true },
        ],
      },
      components: [
        { label: "Divide", desc: "Partition `[38, 27, 43, 9]` at midpoint into non-overlapping halves." },
        { label: "Combine", desc: "Two-pointer linear merge combines `[27, 38]` + `[9, 43]` into `[9, 27, 38, 43]`." },
      ],
      walkthroughSteps: [
        "Unlike Brute Force (testing all pairs in O(n^2)), Divide & Conquer keeps halves strictly disjoint.",
        "Base cases of size 1 return immediately as trivially sorted.",
        "Linear combine sweeps bottom-up yielding `O(n log n)` total work.",
      ],
    },
  },
  "algo-greedy": {
    visual: {
      title: "Greedy Activity Selection (Sorted by Earliest Finish Time)",
      caption: "Always selecting the earliest finishing compatible job leaves maximum timeline remaining.",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "Timeline Hours [0..10]",
        rows: [
          {
            lane: "Job A (PICKED)",
            segments: [{ label: "A [1..3] (Ends earliest!)", startPct: 10, widthPct: 22, tone: "success" }],
          },
          {
            lane: "Job B (Skip)",
            segments: [{ label: "B [2..6] (Overlaps A)", startPct: 20, widthPct: 40, tone: "error" }],
          },
          {
            lane: "Job C (PICKED)",
            segments: [{ label: "C [4..7] (Starts >= 3)", startPct: 40, widthPct: 30, tone: "success" }],
          },
          {
            lane: "Job D (PICKED)",
            segments: [{ label: "D [8..10] (Starts >= 7)", startPct: 80, widthPct: 20, tone: "success" }],
          },
        ],
      },
      components: [
        { label: "Green Selected", desc: "Compatible jobs picked monotonically without backtracking." },
        { label: "Red Rejected", desc: "Job B (`start=2 < lastEnd=3`) conflicts with A and is skipped in O(1)." },
      ],
      walkthroughSteps: [
        "Sort intervals strictly by ascending `endTime`: `A(3), B(6), C(7), D(10)`.",
        "Greedily take `A` (`lastEnd = 3`); `B` overlaps (`2 < 3`), so discard cleanly.",
        "`C` (`4 >= 3`) and `D` (`8 >= 7`) fit cleanly -> optimal 3 non-overlapping intervals!",
      ],
    },
  },
  "algo-dynamic-programming": {
    visual: {
      title: "0/1 Knapsack DP Table (`cap = 0..5`, Items `{w=2:v=3, w=3:v=4, w=4:v=5}`)",
      caption: "Each state caches optimal subproblem answer `max(skip, val[i] + dp[i-1][w - wt[i]])`.",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["Item 0 (none)", "+ Item 1 (w=2,v=3)", "+ Item 2 (w=3,v=4)", "+ Item 3 (w=4,v=5)"],
        colHeaders: ["cap=0", "cap=1", "cap=2", "cap=3", "cap=4", "cap=5"],
        cells: [
          [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
          [{ value: "0" }, { value: "0" }, { value: "3", highlight: "accent" }, { value: "3" }, { value: "3" }, { value: "3" }],
          [{ value: "0" }, { value: "0" }, { value: "3" }, { value: "4", highlight: "accent" }, { value: "4" }, { value: "7", highlight: "success" }],
          [{ value: "0" }, { value: "0" }, { value: "3" }, { value: "4" }, { value: "5" }, { value: "7", highlight: "success" }],
        ],
        footnote: "At (Item 2, cap=5): max(skip=3, take=4 + dp[row1][5-3]=4+3=7) -> optimal 7!",
      },
      components: [
        { label: "DP State `dp[i][w]`", desc: "Max achievable value using prefix items `0..i` within weight limit `w`." },
        { label: "Backward 1D Compress", desc: "Row `i` reads solely from previous row `i-1`, collapsing RAM to O(W)." },
      ],
      walkthroughSteps: [
        "Base row fills 0s (zero items give zero value for any capacity).",
        "At Item 2 (`w=3, v=4`) and `cap=5`, including it adds `4 + dp[row1][2] = 7`, beating skip (`3`).",
        "Item 3 (`w=4, v=5`) reaches `max(7, 5 + 0) = 7`, confirming final optimal value `7`.",
      ],
    },
  },
  "algo-backtracking-bnb-random": {
    visual: {
      title: "Backtracking Decision Tree with Constraint Pruning (N-Queens / Subsets)",
      caption: "Invalid branches prune immediately at high depth (`✕`), avoiding full O(N!) leaf generation.",
      spec: {
        kind: "tree",
        viewBoxWidth: 520,
        viewBoxHeight: 215,
        nodes: [
          { id: "r", x: 260, y: 32, label: "Start", highlight: "accent" },
          { id: "c1", x: 145, y: 105, label: "Pick Col 0" },
          { id: "c2", x: 375, y: 105, label: "Pick Col 1", highlight: "success" },
          { id: "p1", x: 85, y: 180, label: "Col 0 ✕", sub: "Same Col!", highlight: "pruned" },
          { id: "p2", x: 205, y: 180, label: "Col 1 ✕", sub: "Diagonal!", highlight: "pruned" },
          { id: "ok", x: 375, y: 180, label: "Col 3 ✓", sub: "Valid!", highlight: "success" },
        ],
        edges: [
          { from: "r", to: "c1" },
          { from: "r", to: "c2", highlight: true },
          { from: "c1", to: "p1", dashed: true },
          { from: "c1", to: "p2", dashed: true },
          { from: "c2", to: "ok", highlight: true },
        ],
      },
      components: [
        { label: "Red Pruned (✕)", desc: "Backtracking stops instantly when column/diagonal constraints fail." },
        { label: "Branch & Bound Extension", desc: "Also prunes valid partial solutions whose `lowerBound >= bestCost`." },
      ],
      walkthroughSteps: [
        "Choose candidate placement at current depth and recurse downward.",
        "If column or diagonal conflicts arise, **prune** that entire subtree immediately without deeper calls.",
        "Undo mutation cleanly (`pop()`) upon returning so one array serves all branches.",
      ],
    },
  },
  "algo-sorting-searching": {
    interactiveType: "sorting",
    visual: {
      title: "Sorting Step-by-Step Array Transformation (Unsorted -> Partition -> Sorted)",
      caption: "Comparing in-place Quicksort pivot partitioning vs stable Merge Sort combine.",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["Unsorted Input", "After Pivot (22)", "Final Sorted"],
        colHeaders: ["[0]", "[1]", "[2]", "[3]", "[4]", "[5]"],
        cells: [
          [{ value: "38" }, { value: "14" }, { value: "52" }, { value: "9" }, { value: "41" }, { value: "22", highlight: "warn" }],
          [{ value: "14" }, { value: "9" }, { value: "22", highlight: "accent" }, { value: "38" }, { value: "41" }, { value: "52" }],
          [
            { value: "9", highlight: "success" },
            { value: "14", highlight: "success" },
            { value: "22", highlight: "success" },
            { value: "38", highlight: "success" },
            { value: "41", highlight: "success" },
            { value: "52", highlight: "success" },
          ],
        ],
        footnote: "Partition puts <= 22 strictly left and > 22 strictly right before recursing.",
      },
      components: [
        { label: "Pivot (22)", desc: "Lands permanently in its true final sorted index `[2]` after partition." },
        { label: "Sorted Subranges", desc: "`[14, 9]` and `[38, 41, 52]` sort independently in-place." },
      ],
      walkthroughSteps: [
        "Pick pivot (`22`) and swap elements `<= 22` to the left partition.",
        "Place `22` at partition boundary index `[2]` cleanly.",
        "Recurse independently on `[0..1]` and `[3..5]` until complete sorted order.",
      ],
    },
  },
  "algo-searching-binary-answer": {
    interactiveType: "binary-search",
    visual: {
      title: "Binary Search Step-by-Step Halving on `[10, 20, 30, 40, 50, 60, 70]`, Target = `50`",
      caption: "Every iteration computes mid = lo + (hi - lo)/2 and discards half the search space until finding 50 at index 4.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "Iter 1: lo=0, hi=6",
            statusNote: "mid = 3 -> arr[3]=40 < 50 -> Discard left [0..3], set lo = 4",
            cells: [
              { label: "[0] 10", highlight: "dim" },
              { label: "[1] 20", highlight: "dim" },
              { label: "[2] 30", highlight: "dim" },
              { label: "[3] 40 (MID)", highlight: "warn" },
              { label: "[4] 50" },
              { label: "[5] 60" },
              { label: "[6] 70" },
            ],
          },
          {
            stepTitle: "Iter 2: lo=4, hi=6",
            statusNote: "mid = 5 -> arr[5]=60 > 50 -> Discard right [5..6], set hi = 4",
            cells: [
              { label: "[0..3] X", highlight: "dim" },
              { label: "[4] 50 (LO)", highlight: "accent" },
              { label: "[5] 60 (MID)", highlight: "warn" },
              { label: "[6] 70 (HI)", highlight: "dim" },
            ],
          },
          {
            stepTitle: "Iter 3: lo=4, hi=4",
            statusNote: "mid = 4 -> arr[4]=50 == 50 -> FOUND at index 4!",
            cells: [
              { label: "[0..3] X", highlight: "dim" },
              { label: "[4] 50 (HIT!)", highlight: "success" },
              { label: "[5..6] X", highlight: "dim" },
            ],
          },
        ],
      },
      components: [
        { label: "Search Window [lo..hi]", desc: "Shrinks `[0..6]` (7 elements) -> `[4..6]` (3 elements) -> `[4..4]` (1 element)." },
        { label: "Midpoint Check", desc: "Compares `arr[mid]` to `50` eliminating half the array cleanly in O(1) per iteration." },
      ],
      walkthroughSteps: [
        "**Iteration 1 (`lo=0, hi=6`)**: `mid = 0 + (6-0)/2 = 3`. `arr[3] = 40 < 50`, so elements `0..3` cannot equal `50` -> move `lo = 4`.",
        "**Iteration 2 (`lo=4, hi=6`)**: `mid = 4 + (6-4)/2 = 5`. `arr[5] = 60 > 50`, so discard `5..6` -> move `hi = 4`.",
        "**Iteration 3 (`lo=4, hi=4`)**: `mid = 4`. `arr[4] = 50 == 50` -> return index **`4`** in just 3 comparisons!",
      ],
    },
  },
  "algo-shortest-paths": {
    visual: {
      title: "Dijkstra Greedy Shortest Path Relaxation (Source = S)",
      caption: "Min-Heap picks lowest tentative distance and relaxes outgoing weighted edges.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 520,
        viewBoxHeight: 205,
        nodes: [
          { id: "S", x: 85, y: 100, label: "S", sub: "d=0", highlight: "success" },
          { id: "A", x: 235, y: 40, label: "A", sub: "d=2", highlight: "success" },
          { id: "B", x: 235, y: 165, label: "B", sub: "d=4 (was 6)", highlight: "accent" },
          { id: "T", x: 420, y: 100, label: "T", sub: "d=7", highlight: "success" },
        ],
        edges: [
          { from: "S", to: "A", weight: "2", highlight: true },
          { from: "S", to: "B", weight: "6", dashed: true },
          { from: "A", to: "B", weight: "2", highlight: true },
          { from: "A", to: "T", weight: "8" },
          { from: "B", to: "T", weight: "3", highlight: true },
        ],
      },
      components: [
        { label: "Edge S -> A -> B", desc: "`2 + 2 = 4` relaxes `dist[B]` from `6` cleanly down to `4`." },
        { label: "Greedy Settlement", desc: "With non-negative weights, popped Min-Heap vertices never need re-opening." },
      ],
      walkthroughSteps: [
        "Start at `S (dist=0)`: pushes `(2, A)` and `(6, B)` into Min-Heap.",
        "Pop closest node `A (2)`: relaxes `B` via `2 + 2 = 4 < 6` and pushes `(4, B)`.",
        "Pop `B (4)`: relaxes `T` cleanly via `4 + 3 = 7`, yielding optimal path `S -> A -> B -> T`.",
      ],
    },
  },
  "algo-mst-toposort": {
    visual: {
      title: "Minimum Spanning Tree vs Directed Topological DAG Ordering",
      caption: "Kruskal adds lightest non-cycling edges `(V-1 total)` while Kahn orders DAGs by zero indegree.",
      spec: {
        kind: "graph",
        directed: false,
        viewBoxWidth: 520,
        viewBoxHeight: 200,
        nodes: [
          { id: "A", x: 110, y: 50, label: "A", highlight: "success" },
          { id: "B", x: 260, y: 35, label: "B", highlight: "success" },
          { id: "C", x: 410, y: 50, label: "C", highlight: "success" },
          { id: "D", x: 260, y: 160, label: "D", highlight: "success" },
        ],
        edges: [
          { from: "A", to: "B", weight: "1", highlight: true },
          { from: "B", to: "C", weight: "2", highlight: true },
          { from: "B", to: "D", weight: "3", highlight: true },
          { from: "A", to: "D", weight: "8", dashed: true },
          { from: "C", to: "D", weight: "5", dashed: true },
        ],
      },
      components: [
        { label: "MST Edges (Green, Cost=6)", desc: "`(A-B=1)`, `(B-C=2)`, `(B-D=3)` connect all 4 nodes cleanly." },
        { label: "Rejected Cycles (Dashed)", desc: "`(C-D=5)` and `(A-D=8)` hit `find(u)==find(v)` inside DSU and skip." },
      ],
      walkthroughSteps: [
        "Sort all undirected edges ascending by weight (`1, 2, 3, 5, 8`).",
        "Accept weights `1, 2, 3` uniting all 4 vertices cleanly into 1 DSU component.",
        "Skip heavier edges `5` and `8` because endpoints already connect -> MST total weight = `6`.",
      ],
    },
  },
  "algo-string-matching-kmp": {
    visual: {
      title: "KMP LPS Failure Shift (No Backtracking on Text Cursor `i`)",
      caption: "On mismatch at `j=4`, `lps[3]=2` jumps pattern cursor cleanly without resetting `i`.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "0", value: "A" },
          { index: "1", value: "B" },
          { index: "2", value: "A", highlight: "accent" },
          { index: "3", value: "B", highlight: "accent" },
          { index: "4", value: "C != X", highlight: "warn" },
        ],
        pointers: [
          { label: "lps[3]=2 fallback target!", cellIndex: 2, color: "success" },
          { label: "mismatch at j=4", cellIndex: 4, color: "warn" },
        ],
      },
      components: [
        { label: "Pattern Prefix `ABAB`", desc: "Longest proper prefix matching suffix is `AB` (`lps[3] = 2`)." },
        { label: "Zero Text Backup", desc: "Text pointer `i` stays at mismatch character while `j` shifts from `4 -> 2`." },
      ],
      walkthroughSteps: [
        "Characters `0..3 ('ABAB')` already matched inside text immediately behind `i`.",
        "When `pat[4] ('C') != text[i] ('X')`, we already know text ends in `'AB'`, so fallback `j = lps[3] = 2`.",
        "KMP compares `pat[2]` with `text[i]` directly, preserving strict `O(N + M)` runtime.",
      ],
    },
  },
  "algo-math-number-theory": {
    visual: {
      title: "Sieve of Eratosthenes: Marking Prime Multiples Starting at p^2",
      caption: "Smaller multiples (`2p..p*(p-1)`) were already eliminated by smaller primes before reaching `p`.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "2", value: "PRIME", highlight: "success" },
          { index: "3", value: "PRIME", highlight: "success" },
          { index: "4", value: "2^2 ✕", highlight: "dim" },
          { index: "5", value: "PRIME", highlight: "success" },
          { index: "6", value: "2×3 ✕", highlight: "dim" },
          { index: "9", value: "3^2 ✕", highlight: "warn" },
        ],
        pointers: [
          { label: "p=3 marks from 3*3=9!", cellIndex: 5, color: "warn" },
        ],
      },
      components: [
        { label: "Primes (Green)", desc: "Unmarked numbers remaining prime as outer `p` sweeps up to `sqrt(N)`." },
        { label: "Start at p^2", desc: "At `p=3`, `6` was already crossed off by `p=2`, so `m = 3*3 = 9` begins cleanly." },
      ],
      walkthroughSteps: [
        "Initialize `isPrime[2..N] = true`.",
        "For prime `p = 2`, mark `4, 6, 8, 10...` false.",
        "Harmonic sum `N/2 + N/3 + N/5 + ...` evaluates to `O(N log log N)` near-linear runtime.",
      ],
    },
  },
  "algo-p-vs-np": {
    visual: {
      title: "Computational Complexity Hierarchy (P, NP, NP-Complete, NP-Hard)",
      caption: "NP-Complete sits at the exact intersection of verifiable problems (NP) and hardest NP reductions.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "p",
            title: "P (Polynomial Solvable)",
            subtitle: "Fast Exact Solution O(n^k)",
            items: ["Sorting, Binary Search", "Dijkstra, MST, 2-SAT"],
            tone: "success",
          },
          {
            id: "npc",
            title: "NP-Complete (NP ∩ NP-Hard)",
            subtitle: "Fast Verify, Hardest in NP",
            items: ["3-SAT, Clique, Subset Sum", "0/1 Knapsack Decision, TSP-Decision"],
            tone: "warn",
          },
          {
            id: "nph",
            title: "NP-Hard (Outside NP Possible)",
            subtitle: ">= Hard as Every NP Problem",
            items: ["Optimization TSP", "Undecidable Halting Problem"],
            tone: "error",
          },
        ],
        links: [
          { from: "p", to: "npc", label: "P ⊆ NP (if P!=NP, P strictly smaller)" },
          { from: "npc", to: "nph", label: "Reduces into NP-Hard" },
        ],
      },
      components: [
        { label: "P", desc: "Polynomial time *solvable* deterministically." },
        { label: "NP", desc: "Polynomial time *verifiable* given a YES witness certificate." },
        { label: "NP-Hard", desc: "At least as hard as NP via polynomial reductions (may even be undecidable!)." },
      ],
      walkthroughSteps: [
        "Every problem solvable in `P` automatically sits inside `NP`.",
        "Cook-Levin proved `SAT` is NP-Complete; reducing `3-SAT <=p X` + verifying `X in NP` proves `X` is NP-Complete.",
        "When facing NP-Hard workloads at scale, switch from exact algorithms to approximation or bounded DP/ILP.",
      ],
    },
  },
};
