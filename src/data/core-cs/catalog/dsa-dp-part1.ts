import type { CoreCSConcept } from "@/types/core-cs";

export const DSA_DP_PART1_CONCEPTS: CoreCSConcept[] = [
  {
    id: "dsa-dp-intro",
    title: "Dynamic Programming Fundamentals (Overlapping Subproblems & Optimal Substructure)",
    difficulty: "Beginner",
    estimatedReadMins: 7,
    subtopic: "DP Foundations",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "GATE", priority: "High", note: "Core paradigm questions on optimal substructure, DAG of subproblems, and time complexity reduction." },
      { exam: "SEBI", priority: "High", note: "Algorithm design comparison (DP vs Greedy vs Divide & Conquer) and recurrence identification." },
      { exam: "RBI", priority: "Moderate", note: "Conceptual questions on memoization, subproblem reuse, and optimization problems." },
      { exam: "TRE", priority: "Moderate", note: "Fundamental definitions and identifying when DP applies over Greedy." }
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**Dynamic Programming (DP)** is an algorithmic optimization paradigm that solves complex problems by decomposing them into simpler **overlapping subproblems**, solving each unique subproblem **once**, storing its result, and combining **optimal substructures** to construct the global optimum.",
    whyItExists:
      "Naive recursion re-evaluates identical subproblems exponentially many times (e.g., $O(2^n)$ for Fibonacci), while Greedy algorithms fail when local choices do not guarantee global optimality (e.g., 0/1 Knapsack or arbitrary coin denominations). DP bridges this gap by exploring all necessary states without redundant recomputation.",
    howItWorks:
      "1. **Verify Optimal Substructure**: Confirm that an optimal solution to the main problem can be constructed from optimal solutions to its subproblems.\n2. **Verify Overlapping Subproblems**: Confirm that recursive decomposition visits the same subproblem states repeatedly rather than generating disjoint subproblems.\n3. **Define State & Recurrence**: Represent each subproblem uniquely with minimal state parameters (e.g., `dp[i]`, `dp[i][w]`) and write a recurrence relation.\n4. **Identify Base Cases & DAG Order**: Ensure subproblem dependencies form a Directed Acyclic Graph (DAG) so states can be resolved without circular dependencies.",
    keyDetails: [
      "**Two Necessary Conditions**: A problem is suited for DP if and only if it exhibits both **Optimal Substructure** and **Overlapping Subproblems**.",
      "**DAG Property**: Every valid DP formulation induces a Directed Acyclic Graph over subproblem states; cyclic dependencies invalidate standard DP.",
      "**DP vs Divide & Conquer**: Divide & Conquer (Merge Sort, Quick Sort) splits into *disjoint* independent subproblems; DP handles *overlapping* shared subproblems.",
      "**Counterexample for Optimal Substructure**: Longest Simple Path in a general graph with cycles does NOT have optimal substructure because subpaths cannot share vertices."
    ],
    formulas: [
      {
        id: "dp-intro-work-formula",
        name: "DP Time Complexity Bound",
        formula: "T(N) = (Number of Distinct States) * (Transition Time per State)",
        variables: "N = input size; Number of Distinct States = size of DP table/DAG vertices; Transition Time = out-degree work per state",
        conditions: "Subproblem dependency graph must be acyclic (DAG) and each state computed at most once.",
        derivation: "Each of the |V| states in the subproblem DAG is evaluated once, summing transition work across all edges |E|, yielding O(|V| + |E|).",
        example: "For Fibonacci(n): n+1 distinct states, O(1) transition (2 additions) -> O(n) total instead of O(2^n).",
        examApplication: "Used in GATE/SEBI to compute exact asymptotic complexity of unfamiliar DP recurrences quickly."
      }
    ],
    workedExample: {
      title: "Detecting Redundant Work in Naive Fib(5) vs DP",
      scenario: "Evaluate Fib(5) = Fib(4) + Fib(3) using naive recursion vs storing results in a table.",
      expectedOutcome: "Naive recursion makes 15 calls (computing Fib(2) 3 times and Fib(1) 5 times). DP computes only 6 states {0,1,2,3,4,5} once each."
    },
    visual: {
      title: "Subproblem DAG vs Naive Recursion Tree for Fib(5)",
      caption: "Caching converts an exponential recursion tree into a linear-sized Directed Acyclic Graph.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "f5", title: "Fib(5) = 5", subtitle: "Root State", items: ["Depends on Fib(4), Fib(3)"], tone: "accent" },
          { id: "f4", title: "Fib(4) = 3", subtitle: "Cached", items: ["Depends on Fib(3), Fib(2)"], tone: "success" },
          { id: "f3", title: "Fib(3) = 2", subtitle: "Reused 2x", items: ["Depends on Fib(2), Fib(1)"], tone: "warn" },
          { id: "f2", title: "Fib(2) = 1", subtitle: "Reused 3x", items: ["Depends on Fib(1), Fib(0)"], tone: "warn" },
          { id: "base", title: "Fib(1)=1, Fib(0)=0", subtitle: "Base Cases", items: ["Terminate DAG"], tone: "neutral" }
        ],
        links: [
          { from: "f5", to: "f4", label: "+1" },
          { from: "f5", to: "f3", label: "reuse" },
          { from: "f4", to: "f3", label: "+1" },
          { from: "f3", to: "f2", label: "+1" },
          { from: "f2", to: "base", label: "base" }
        ]
      },
      components: [
        { label: "Overlapping Nodes", desc: "Fib(3) and Fib(2) are shared targets of multiple parent states." },
        { label: "DAG Ordering", desc: "No cycles exist; solving from base cases upward resolves all dependencies." }
      ],
      walkthroughSteps: [
        "Start at target state Fib(5), which branches to Fib(4) and Fib(3).",
        "Fib(4) also requests Fib(3); instead of recomputing, DP reuses the cached value.",
        "Total unique states evaluated = 6, reducing exponential branching to linear time."
      ]
    },
    comparisonTable: {
      title: "Dynamic Programming vs Greedy vs Divide & Conquer",
      headers: ["Dimension", "Dynamic Programming", "Greedy", "Divide & Conquer"],
      rows: [
        ["Subproblems", "Overlapping (shared states)", "Single choice per step", "Disjoint (independent)"],
        ["Optimal Substructure", "Required", "Required + Greedy-choice property", "Required for optimization"],
        ["Decision Strategy", "Evaluates all valid subchoices", "Commits to local optimum", "Combines all subproblem outputs"],
        ["Typical Complexity", "Polynomial (O(n), O(n^2), O(nW))", "O(n log n) or O(n)", "O(n log n) via Master Theorem"],
        ["Classic Example", "0/1 Knapsack, LCS, Edit Distance", "Activity Selection, Kruskal MST", "Merge Sort, Binary Search"]
      ]
    },
    examples: [
      {
        title: "Eliminating Exponential Recomputation in C++",
        description: "Compares exponential recursion against O(n) cached DP for Fibonacci.",
        language: "cpp",
        code: `#include <iostream>
#include <vector>

long long fibDP(int n) {
    if (n <= 1) return n;
    std::vector<long long> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; ++i)
        dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

int main() {
    std::cout << fibDP(10) << "\\n";
    return 0;
}`,
        output: "55"
      }
    ],
    complexity: {
      timeBest: "O(states * transitions)",
      timeAverage: "O(states * transitions)",
      timeWorst: "O(states * transitions)",
      space: "O(states) or reduced via rolling array",
      notes: "Trades polynomial memory to eliminate exponential time."
    },
    prosCons: {
      advantages: [
        "Guarantees global optimality when optimal substructure holds",
        "Converts exponential brute-force recursion into polynomial time"
      ],
      disadvantages: [
        "Higher memory footprint than Greedy algorithms",
        "Requires careful state design; poor state choice causes state-space explosion"
      ],
      useCases: [
        "Sequence alignment and diffing (LCS, Edit Distance)",
        "Resource allocation and knapsack optimization",
        "Shortest paths with negative weights (Bellman-Ford, Floyd-Warshall)"
      ]
    },
    examPoints: [
      "DP requires BOTH **Overlapping Subproblems** and **Optimal Substructure**; missing optimal substructure (e.g., Longest Simple Path in cyclic graphs) breaks DP.",
      "Greedy is strictly faster when the **Greedy-Choice Property** holds, because Greedy never reconsiders past choices.",
      "Bellman's Principle of Optimality states that an optimal policy has the property that whatever the initial state and decision, remaining decisions must form an optimal policy for the resulting state."
    ],
    relatedConceptIds: ["dsa-dp-memo-vs-tab", "dsa-dp-1d", "dsa-dp-knapsack-01", "dsa-dp-lcs"],
    quickRevision: [
      {
        id: "qr-dp-intro-1",
        type: "Conceptual",
        difficulty: "Beginner",
        question: "Which pair of properties must a problem satisfy for Dynamic Programming to be applicable and beneficial?",
        options: [
          "Greedy-choice property and disjoint subproblems",
          "Optimal substructure and overlapping subproblems",
          "Cyclic dependencies and randomized pivots",
          "Monotonicity and disjoint subproblems"
        ],
        correctOptionIndex: 1,
        answer: "Optimal substructure and overlapping subproblems",
        explanation: "Optimal substructure lets optimal sub-solutions combine into a global optimum, while overlapping subproblems make caching worthwhile."
      },
      {
        id: "qr-dp-intro-2",
        type: "Comparison",
        difficulty: "Beginner",
        question: "How does Dynamic Programming primarily differ from Divide and Conquer?",
        options: [
          "Divide and Conquer solves overlapping subproblems; DP solves disjoint ones",
          "DP solves overlapping subproblems by caching; Divide and Conquer solves independent disjoint subproblems",
          "Divide and Conquer always runs in O(n) time",
          "DP cannot use recursion"
        ],
        correctOptionIndex: 1,
        answer: "DP solves overlapping subproblems by caching; Divide and Conquer solves independent disjoint subproblems",
        explanation: "Merge Sort splits an array into disjoint halves, whereas DP problems like LCS or Knapsack revisit identical subproblems repeatedly."
      },
      {
        id: "qr-dp-intro-3",
        type: "Technical",
        difficulty: "Intermediate",
        question: "Why does the Longest Simple Path problem in an unweighted cyclic graph fail to exhibit optimal substructure?",
        options: [
          "Graphs cannot be represented as DP states",
          "Subpaths are not independent because vertices cannot be reused across combined subpaths",
          "Shortest path always equals longest path",
          "It has too many overlapping subproblems"
        ],
        correctOptionIndex: 1,
        answer: "Subpaths are not independent because vertices cannot be reused across combined subpaths",
        explanation: "Combining two locally longest simple subpaths can share a vertex, violating the simple-path constraint."
      },
      {
        id: "qr-dp-intro-4",
        type: "Scenario",
        difficulty: "Beginner",
        question: "You need to make change for 6 cents using coins {1, 3, 4}. Greedy picks {4, 1, 1} (3 coins), while the optimum is {3, 3} (2 coins). Which paradigm fixes this?",
        options: [
          "Divide and Conquer",
          "Dynamic Programming",
          "Randomized Quickselect",
          "Depth-First Search without visited tracking"
        ],
        correctOptionIndex: 1,
        answer: "Dynamic Programming",
        explanation: "Arbitrary coin systems lack the greedy-choice property; DP evaluates all coin choices to find the global minimum."
      },
      {
        id: "qr-dp-intro-5",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "A DP formulation has N^2 distinct states, and each state transitions over at most N/2 previous states in O(1) each. What is the total time complexity?",
        options: [
          "O(N^2)",
          "O(N^3)",
          "O(2^N)",
          "O(N log N)"
        ],
        correctOptionIndex: 1,
        answer: "O(N^3)",
        explanation: "Total work = (number of states) * (transition time per state) = N^2 * O(N) = O(N^3)."
      },
      {
        id: "qr-dp-intro-6",
        type: "Assertion-Reasoning",
        difficulty: "Intermediate",
        question: "Assertion (A): Every DP recurrence must form a Directed Acyclic Graph (DAG) of subproblems. Reason (R): Cyclic dependencies prevent a well-defined evaluation order without infinite recursion.",
        options: [
          "Both A and R are true, and R is the correct explanation of A",
          "Both A and R are true, but R is not the correct explanation of A",
          "A is true, but R is false",
          "A is false, but R is true"
        ],
        correctOptionIndex: 0,
        answer: "Both A and R are true, and R is the correct explanation of A",
        explanation: "A topological order exists if and only if the subproblem dependency graph is a DAG."
      }
    ]
  },
  {
    id: "dsa-dp-memo-vs-tab",
    title: "Top-Down Memoization vs Bottom-Up Tabulation & Space Optimization",
    difficulty: "Beginner",
    estimatedReadMins: 7,
    subtopic: "DP Foundations",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "GATE", priority: "High", note: "Stack space overhead of memoization vs iterative space reduction in tabulation." },
      { exam: "SEBI", priority: "High", note: "Choosing between top-down and bottom-up DP and rolling array optimization." },
      { exam: "RBI", priority: "Moderate", note: "Comparing recursion + cache against iterative table filling." },
      { exam: "TRE", priority: "Moderate", note: "Understanding base case initialization and state transition order." }
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**Memoization (Top-Down)** evaluates a recursive function from the target state downward, caching computed results in a lookup table, whereas **Tabulation (Bottom-Up)** iteratively fills a DP table from base cases upward in topological order, often enabling **space optimization** via rolling variables or 1D arrays.",
    whyItExists:
      "Memoization is intuitive to derive directly from a recurrence and skips unreachable states, while Tabulation eliminates recursion call-stack overhead (preventing stack overflow for deep N) and allows discarding old rows/states to reduce space from O(N) to O(1) or O(N*W) to O(W).",
    howItWorks:
      "1. **Memoization**: Initialize `memo` with sentinel `-1`; on `solve(state)`, return `memo[state]` if computed, else compute recursively, store, and return.\n2. **Tabulation**: Allocate `dp` table, set base cases (`dp[0]`, `dp[1]`), and loop in topological order so dependencies are already solved.\n3. **Space Optimization**: Inspect the recurrence dependency window (e.g., `dp[i]` only needs `dp[i-1]` and `dp[i-2]`, or `dp[i][w]` only needs `dp[i-1][...]`) and replace full tables with two variables or a single 1D rolling array.",
    keyDetails: [
      "**Stack Overflow Risk**: For `N = 10^5` in a linear recurrence, top-down memoization can overflow the call stack, whereas bottom-up tabulation runs safely in `O(1)` stack space.",
      "**Sparse Reachable States**: When only a small fraction of states are reachable from the root, memoization can be faster in practice than filling the entire table.",
      "**Rolling Array Rule**: If `dp[i]` depends only on `dp[i-1]`, you only need two rows (`prev`, `curr`) or a single 1D array iterated in the correct direction."
    ],
    formulas: [
      {
        id: "dp-rolling-space",
        name: "Rolling-Window Space Reduction",
        formula: "Space_opt = O(k * S_row) instead of O(N * S_row)",
        variables: "k = dependency lookback depth (typically 1 or 2); N = primary dimension; S_row = size of secondary state dimension",
        conditions: "Transitions at step i depend strictly on indices in [i - k, i - 1] and full path reconstruction is not required from the table.",
        derivation: "By retaining only the last k slices modulo k (or overwriting in reverse), older slices are safely discarded.",
        example: "Fibonacci drops from O(N) array to O(1) (two variables); 0/1 Knapsack drops from O(N*W) to O(W).",
        examApplication: "Frequently tested in GATE/SEBI when asking for minimum auxiliary space of Knapsack or Edit Distance."
      }
    ],
    workedExample: {
      title: "Space-Optimizing Fibonacci from O(n) Table to O(1) Variables",
      scenario: "Compute Fib(6) where dp[i] = dp[i-1] + dp[i-2] without storing the full array.",
      expectedOutcome: "Maintain prev2 = 0, prev1 = 1. Iterate i = 2..6 updating curr = prev1 + prev2, prev2 = prev1, prev1 = curr -> Fib(6) = 8 in O(1) space."
    },
    visual: {
      title: "Top-Down Memoization vs Bottom-Up Tabulation Execution Flow",
      caption: "Top-down pulls answers on demand via recursion; bottom-up pushes answers iteratively from base cases.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "1. Base Initialization",
            statusNote: "Tabulation sets dp[0]=0, dp[1]=1 upfront; Memoization leaves cache as -1",
            cells: [
              { label: "dp[0]=0", highlight: "success" },
              { label: "dp[1]=1", highlight: "success" },
              { label: "dp[2]=?", highlight: "dim" },
              { label: "dp[3]=?", highlight: "dim" },
              { label: "dp[4]=?", highlight: "dim" }
            ]
          },
          {
            stepTitle: "2. Iterative Fill (i = 2, 3)",
            statusNote: "Each cell reads only the previous two cells",
            cells: [
              { label: "dp[0]=0", highlight: "dim" },
              { label: "dp[1]=1", highlight: "dim" },
              { label: "dp[2]=1", highlight: "accent" },
              { label: "dp[3]=2", highlight: "accent" },
              { label: "dp[4]=?", highlight: "dim" }
            ]
          },
          {
            stepTitle: "3. Space-Optimized Window (i = 4)",
            statusNote: "Only prev2=1 and prev1=2 are needed to compute curr=3",
            cells: [
              { label: "discarded", highlight: "dim" },
              { label: "discarded", highlight: "dim" },
              { label: "prev2=1", highlight: "warn" },
              { label: "prev1=2", highlight: "warn" },
              { label: "curr=3", highlight: "success" }
            ]
          }
        ]
      },
      components: [
        { label: "Cache Hit", desc: "Memoization avoids recomputation by returning memo[i] != -1 immediately." },
        { label: "Sliding Window", desc: "Tabulation discards indices < i - 2 when only immediate predecessors are needed." }
      ],
      walkthroughSteps: [
        "Initialize base states dp[0] and dp[1] before starting transitions.",
        "Advance index i monotonically so every dependency is already finalized.",
        "Replace the array with two scalar variables when only the last two states are referenced."
      ]
    },
    comparisonTable: {
      title: "Top-Down Memoization vs Bottom-Up Tabulation",
      headers: ["Feature", "Top-Down (Memoization)", "Bottom-Up (Tabulation)"],
      rows: [
        ["Approach", "Recursive + cache lookup", "Iterative table filling"],
        ["Evaluation Order", "Demand-driven (root to base)", "Topological order (base to root)"],
        ["Unreachable States", "Skipped automatically", "All table cells visited"],
        ["Call Stack Overhead", "O(recursion depth) — stack overflow risk", "O(1) stack space"],
        ["Space Optimization", "Harder to discard old states", "Easy via rolling arrays / variables"]
      ]
    },
    examples: [
      {
        title: "Memoization vs Space-Optimized Tabulation in Java",
        description: "Shows both top-down memoization and O(1)-space bottom-up tabulation for Fibonacci.",
        language: "java",
        code: `import java.util.Arrays;

public class MemoVsTab {
    static int fibMemo(int n, int[] memo) {
        if (n <= 1) return n;
        if (memo[n] != -1) return memo[n];
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }

    static int fibTabOpt(int n) {
        if (n <= 1) return n;
        int prev2 = 0, prev1 = 1;
        for (int i = 2; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }

    public static void main(String[] args) {
        int n = 8;
        int[] memo = new int[n + 1];
        Arrays.fill(memo, -1);
        System.out.println(fibMemo(n, memo) + " " + fibTabOpt(n));
    }
}`,
        output: "21 21"
      }
    ],
    complexity: {
      timeBest: "O(N)",
      timeAverage: "O(N)",
      timeWorst: "O(N)",
      space: "O(N) for memoization; O(1) for space-optimized tabulation",
      notes: "Asymptotic time is identical when all states are visited, but tabulation has lower constant factors."
    },
    prosCons: {
      advantages: [
        "Memoization mirrors mathematical recurrences directly and skips unused states",
        "Tabulation avoids recursion overhead and unlocks rolling-array space optimization"
      ],
      disadvantages: [
        "Memoization risks stack overflow on deep state chains",
        "Tabulation requires determining an explicit topological loop order"
      ],
      useCases: [
        "Memoization for complex game/tree state spaces with sparse reachable states",
        "Tabulation for tight inner loops, memory-constrained systems, and 1D/2D grid/knapsack DP"
      ]
    },
    examPoints: [
      "Top-down memoization uses **O(depth)** extra call-stack memory on top of the cache table.",
      "Bottom-up tabulation is **cache-friendlier** (sequential memory access) and eliminates function-call overhead.",
      "If you must **reconstruct the exact solution path** (e.g., which items were picked), you generally keep the full table or parent pointers instead of overwriting a rolling 1D array."
    ],
    relatedConceptIds: ["dsa-dp-intro", "dsa-dp-1d", "dsa-dp-knapsack-01"],
    quickRevision: [
      {
        id: "qr-dp-memo-1",
        type: "Comparison",
        difficulty: "Beginner",
        question: "Which DP implementation style is immune to call-stack overflow for N = 200,000 linear transitions?",
        options: [
          "Top-down memoization with a HashMap",
          "Bottom-up iterative tabulation",
          "Naive recursion without caching",
          "Mutual recursion with static cache"
        ],
        correctOptionIndex: 1,
        answer: "Bottom-up iterative tabulation",
        explanation: "Bottom-up tabulation uses loops with O(1) call-stack depth, avoiding stack overflow."
      },
      {
        id: "qr-dp-memo-2",
        type: "Technical",
        difficulty: "Beginner",
        question: "Why should a memoization array for a counting DP (where valid counts can be 0) NOT be initialized to 0?",
        options: [
          "0 causes integer overflow",
          "0 is indistinguishable from a computed valid state whose answer is 0, causing recomputation",
          "Arrays in C++ cannot store 0",
          "0 forces bottom-up execution"
        ],
        correctOptionIndex: 1,
        answer: "0 is indistinguishable from a computed valid state whose answer is 0, causing recomputation",
        explanation: "Use a sentinel like -1 (or a separate boolean visited array) so valid 0 answers are still cached."
      },
      {
        id: "qr-dp-memo-3",
        type: "Scenario",
        difficulty: "Intermediate",
        question: "In a DP problem, only 5% of the N*M state table is reachable from the initial state. Which approach typically performs fewer state evaluations?",
        options: [
          "Bottom-up tabulation filling the whole N*M table",
          "Top-down memoization",
          "Rolling 1D tabulation",
          "Brute-force BFS without pruning"
        ],
        correctOptionIndex: 1,
        answer: "Top-down memoization",
        explanation: "Top-down memoization evaluates only states reachable from the target state."
      },
      {
        id: "qr-dp-memo-4",
        type: "Code-Tracing",
        difficulty: "Beginner",
        question: "In space-optimized Fibonacci (`curr = prev1 + prev2`), what happens if you update `prev1 = curr` BEFORE `prev2 = prev1`?",
        options: [
          "Nothing changes; addition is commutative",
          "prev2 gets the new curr instead of the old prev1, corrupting the sequence",
          "The loop terminates early",
          "Space complexity increases to O(N)"
        ],
        correctOptionIndex: 1,
        answer: "prev2 gets the new curr instead of the old prev1, corrupting the sequence",
        explanation: "You must shift `prev2 = prev1` first so the old `prev1` is preserved before overwriting `prev1` with `curr`."
      },
      {
        id: "qr-dp-memo-5",
        type: "Technical",
        difficulty: "Intermediate",
        question: "When is space optimization to a single 1D rolling array NOT recommended without extra bookkeeping?",
        options: [
          "When only the optimal scalar value is needed",
          "When you must backtrack to reconstruct the exact sequence of decisions made",
          "When N > 1000",
          "When transitions depend only on the previous row"
        ],
        correctOptionIndex: 1,
        answer: "When you must backtrack to reconstruct the exact sequence of decisions made",
        explanation: "Overwriting previous rows erases the intermediate decision history needed for backtracking."
      },
      {
        id: "qr-dp-memo-6",
        type: "Conceptual",
        difficulty: "Beginner",
        question: "What determines the loop order in bottom-up tabulation?",
        options: [
          "Alphabetical order of variable names",
          "Topological order of the subproblem DAG so dependencies are computed before dependents",
          "Random shuffling of indices",
          "Always decreasing index order"
        ],
        correctOptionIndex: 1,
        answer: "Topological order of the subproblem DAG so dependencies are computed before dependents",
        explanation: "Every state must be evaluated only after all states it depends on have been finalized."
      }
    ]
  },
  {
    id: "dsa-dp-1d",
    title: "1D DP Patterns (Fibonacci, Climbing Stairs, House Robber & Decode Ways)",
    difficulty: "Intermediate",
    estimatedReadMins: 8,
    subtopic: "Linear & 1D DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "GATE", priority: "High", note: "Linear recurrences, constrained choices (non-adjacent selection), and base-case boundary analysis." },
      { exam: "SEBI", priority: "High", note: "Classic 1D DP problem modeling and O(1)-space transitions." },
      { exam: "RBI", priority: "Moderate", note: "Counting ways recurrences (Climbing Stairs, Decode Ways)." },
      { exam: "TRE", priority: "Moderate", note: "Tracing 1D DP arrays on small inputs." }
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**1D Dynamic Programming** solves linear sequence problems where the state `dp[i]` depends solely on a prefix `0..i` (or suffix `i..n-1`) and transitions over a fixed small lookback window such as `i-1` and `i-2`.",
    whyItExists:
      "Many counting and optimization problems over arrays or strings—such as step counting, non-adjacent maximum sum, and string decoding—reduce to deciding whether to include/pair the current element with its immediate neighbor, avoiding exponential branching over all subsets or partitions.",
    howItWorks:
      "1. **Climbing Stairs**: Ways to reach step `i` equals `dp[i-1] + dp[i-2]` (1-step or 2-step jump), with `dp[0] = 1, dp[1] = 1`.\n2. **House Robber**: Maximum loot up to house `i` is `max(dp[i-1], nums[i] + dp[i-2])` (skip `i` or rob `i` and skip `i-1`).\n3. **Decode Ways**: For digit string `s`, `dp[i]` adds `dp[i-1]` if `s[i-1]` is `'1'..'9'`, and adds `dp[i-2]` if `s[i-2..i-1]` is `'10'..'26'`.\n4. **Space Reduction**: All four patterns depend only on `(i-1, i-2)`, compressing `O(n)` space to `O(1)`.",
    keyDetails: [
      "**House Robber Circular Variant**: If houses form a circle (first and last are adjacent), take `max(robLinear(0..n-2), robLinear(1..n-1))`.",
      "**Decode Ways Zero Trap**: `'0'` cannot be decoded alone; if `s[i-1] == '0'` and the 2-digit number is not `'10'` or `'20'`, `dp[i] = 0`.",
      "**Climbing Stairs Indexing**: `dp[0] = 1` represents 1 way to stay at ground (empty step sequence), making `dp[2] = 2` naturally."
    ],
    formulas: [
      {
        id: "dp-house-robber-rec",
        name: "House Robber Recurrence",
        formula: "dp[i] = max(dp[i - 1], nums[i] + dp[i - 2])",
        variables: "dp[i] = maximum sum from non-adjacent elements in nums[0..i]; nums[i] = value at index i",
        conditions: "All values non-negative (or handle negative values via max(0, ...)); base cases dp[0] = nums[0], dp[1] = max(nums[0], nums[1]).",
        derivation: "At index i, either exclude nums[i] (inheriting dp[i-1]) or include nums[i] (forcing exclusion of i-1, inheriting dp[i-2]).",
        example: "For nums = [2, 7, 9, 3, 1]: dp = [2, 7, 11, 11, 12] -> answer = 12 (2 + 9 + 1).",
        examApplication: "Canonical non-adjacent selection recurrence in GATE and coding interviews."
      },
      {
        id: "dp-decode-ways-rec",
        name: "Decode Ways Recurrence",
        formula: "dp[i] = (valid1 ? dp[i - 1] : 0) + (valid2 ? dp[i - 2] : 0)",
        variables: "valid1 = (s[i-1] != '0'); valid2 = (10 <= int(s[i-2..i-1]) <= 26)",
        conditions: "dp[0] = 1 (empty prefix); dp[1] = (s[0] == '0' ? 0 : 1).",
        derivation: "Any valid decoding of prefix length i ends with either a 1-digit code ('1'-'9') or a 2-digit code ('10'-'26').",
        example: "For s = \"226\": dp = [1, 1, 2, 3] -> \"BZ\", \"VF\", \"BBF\".",
        examApplication: "Tests careful boundary and zero-handling in string-based 1D DP."
      }
    ],
    workedExample: {
      title: "Tracing House Robber on [2, 7, 9, 3, 1]",
      scenario: "Find maximum sum without picking two adjacent elements in nums = [2, 7, 9, 3, 1].",
      expectedOutcome: "dp[0]=2, dp[1]=max(2,7)=7, dp[2]=max(7,2+9)=11, dp[3]=max(11,7+3)=11, dp[4]=max(11,11+1)=12."
    },
    visual: {
      title: "House Robber 1D DP State Transitions on [2, 7, 9, 3, 1]",
      caption: "Each state compares skipping the current house vs taking it plus the state two steps back.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "i=0,1: Base States",
            statusNote: "dp[0]=2, dp[1]=max(2,7)=7",
            cells: [
              { label: "0: 2", highlight: "success" },
              { label: "1: 7", highlight: "success" },
              { label: "2: ?", highlight: "dim" },
              { label: "3: ?", highlight: "dim" },
              { label: "4: ?", highlight: "dim" }
            ]
          },
          {
            stepTitle: "i=2: max(7, 2+9) = 11",
            statusNote: "Take house 2 (9) + dp[0] (2)",
            cells: [
              { label: "0: 2", highlight: "dim" },
              { label: "1: 7", highlight: "warn" },
              { label: "2: 11", highlight: "success" },
              { label: "3: ?", highlight: "dim" },
              { label: "4: ?", highlight: "dim" }
            ]
          },
          {
            stepTitle: "i=3,4: Finalize 11 and 12",
            statusNote: "Skip house 3 (11 > 7+3), take house 4 (11+1 = 12)",
            cells: [
              { label: "0: 2", highlight: "dim" },
              { label: "1: 7", highlight: "dim" },
              { label: "2: 11", highlight: "dim" },
              { label: "3: 11", highlight: "warn" },
              { label: "4: 12", highlight: "accent" }
            ]
          }
        ]
      },
      components: [
        { label: "Include Transition", desc: "Adds nums[i] to dp[i-2], enforcing the non-adjacent constraint." },
        { label: "Exclude Transition", desc: "Carries forward dp[i-1] unchanged when skipping index i is better." }
      ],
      walkthroughSteps: [
        "Set base cases for index 0 and index 1.",
        "At index 2, taking 9 with dp[0]=2 beats skipping (7).",
        "At index 4, taking 1 with dp[2]=11 yields the optimal total 12."
      ]
    },
    examples: [
      {
        title: "House Robber and Decode Ways in C++",
        description: "O(n) time and O(1) space implementations of both 1D DP patterns.",
        language: "cpp",
        code: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

int rob(const std::vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int curr = std::max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}

int numDecodings(const std::string& s) {
    if (s.empty() || s[0] == '0') return 0;
    int prev2 = 1, prev1 = 1;
    for (size_t i = 1; i < s.size(); ++i) {
        int curr = 0;
        if (s[i] != '0') curr += prev1;
        int two = (s[i - 1] - '0') * 10 + (s[i] - '0');
        if (two >= 10 && two <= 26) curr += prev2;
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}

int main() {
    std::cout << rob({2, 7, 9, 3, 1}) << " " << numDecodings("226") << "\\n";
    return 0;
}`,
        output: "12 3"
      }
    ],
    complexity: {
      timeBest: "O(n)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(1) with rolling variables (or O(n) with full array)",
      notes: "Single linear pass over the input."
    },
    prosCons: {
      advantages: [
        "Clean O(n) time and O(1) auxiliary space",
        "Directly generalizes to k-step lookback recurrences"
      ],
      disadvantages: [
        "Easy to introduce off-by-one or `'0'` boundary bugs in string decoding",
        "Does not preserve chosen elements without an explicit parent array"
      ],
      useCases: [
        "Combinatorial step/tiling problems",
        "Non-adjacent scheduling or maximum independent set on a path graph",
        "String segmentation and decoding counts"
      ]
    },
    examPoints: [
      "Climbing Stairs for `n` steps equals `Fib(n + 1)` when `Fib(0)=0, Fib(1)=1`.",
      "In Decode Ways, a `'0'` at index `0` or an unpairable `'0'` (like `'30'` or `'00'`) immediately makes the total count `0`.",
      "House Robber is equivalent to finding the **Maximum Weight Independent Set** on a path graph."
    ],
    relatedConceptIds: ["dsa-dp-intro", "dsa-dp-memo-vs-tab", "dsa-dp-knapsack-01", "dsa-dp-lis"],
    quickRevision: [
      {
        id: "qr-dp-1d-1",
        type: "Numerical",
        difficulty: "Beginner",
        question: "How many distinct ways can you climb 5 stairs if you can take 1 or 2 steps at a time?",
        options: ["5", "8", "10", "13"],
        correctOptionIndex: 1,
        answer: "8",
        explanation: "dp = [1, 1, 2, 3, 5, 8], so dp[5] = 8."
      },
      {
        id: "qr-dp-1d-2",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "What is the maximum loot in House Robber for nums = [5, 1, 1, 5]?",
        options: ["6", "10", "11", "12"],
        correctOptionIndex: 1,
        answer: "10",
        explanation: "Robbing index 0 (5) and index 3 (5) skips two middle houses and yields 10."
      },
      {
        id: "qr-dp-1d-3",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "How many valid decodings exist for the digit string \"12012\" (A=1..Z=26)?",
        options: ["0", "2", "3", "4"],
        correctOptionIndex: 1,
        answer: "2",
        explanation: "The '0' forces '20' together, leaving \"1 | 20 | 1 | 2\" and \"1 | 20 | 12\" -> 2 ways."
      },
      {
        id: "qr-dp-1d-4",
        type: "Technical",
        difficulty: "Intermediate",
        question: "How is the Circular House Robber problem (houses 0 and n-1 are adjacent) reduced to Linear House Robber?",
        options: [
          "Multiply the linear answer by 2",
          "Take max(rob(0..n-2), rob(1..n-1))",
          "Run linear House Robber and subtract min(nums[0], nums[n-1])",
          "Sort the array first"
        ],
        correctOptionIndex: 1,
        answer: "Take max(rob(0..n-2), rob(1..n-1))",
        explanation: "Since house 0 and house n-1 cannot both be robbed, the optimum lies in excluding at least one of them."
      },
      {
        id: "qr-dp-1d-5",
        type: "Debugging",
        difficulty: "Beginner",
        question: "In Decode Ways, what is the output for input \"230\"?",
        options: ["0", "1", "2", "3"],
        correctOptionIndex: 0,
        answer: "0",
        explanation: "The trailing '0' cannot stand alone and '30' > 26, so no valid decoding exists."
      },
      {
        id: "qr-dp-1d-6",
        type: "Conceptual",
        difficulty: "Beginner",
        question: "What is the minimum auxiliary space required to compute the maximum House Robber value (without listing which houses were robbed)?",
        options: ["O(n^2)", "O(n)", "O(log n)", "O(1)"],
        correctOptionIndex: 3,
        answer: "O(1)",
        explanation: "Each step only reads prev1 and prev2, so two scalar variables suffice."
      }
    ]
  },
  {
    id: "dsa-dp-knapsack-01",
    title: "0/1 Knapsack, Subset Sum & Partition Equal Subset Sum",
    difficulty: "Intermediate",
    estimatedReadMins: 9,
    subtopic: "Knapsack Patterns",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "GATE", priority: "High", note: "Pseudo-polynomial O(nW) complexity, NP-completeness, and 1D reverse-loop direction." },
      { exam: "SEBI", priority: "High", note: "Recurrence formulation for 0/1 Knapsack and Subset Sum reductions." },
      { exam: "RBI", priority: "Moderate", note: "Why Greedy fails on 0/1 Knapsack unlike Fractional Knapsack." },
      { exam: "TRE", priority: "Moderate", note: "Tracing small DP tables for Subset Sum / Knapsack." }
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**0/1 Knapsack** maximizes total value from `n` items (each with weight `w[i]` and value `v[i]`) without exceeding capacity `W`, where each item is either **taken once (1)** or **skipped (0)**; **Subset Sum** and **Partition Equal Subset Sum** are direct boolean specializations.",
    whyItExists:
      "Unlike Fractional Knapsack (solvable greedily by value/weight ratio), 0/1 Knapsack forbids splitting items—choosing a high-ratio item may leave unusable slack capacity. DP evaluates all achievable capacities systematically in pseudo-polynomial `O(nW)` time.",
    howItWorks:
      "1. **2D State**: `dp[i][w]` = max value using first `i` items with capacity `w`.\n2. **Transition**: If `w[i-1] <= w`, `dp[i][w] = max(dp[i-1][w], v[i-1] + dp[i-1][w - w[i-1]])`; else `dp[i][w] = dp[i-1][w]`.\n3. **1D Space Optimization (Reverse Loop!)**: Use `dp[w]` and iterate `w` from `W` down to `w[i-1]` so `dp[w - w[i-1]]` still holds the previous row's value (preventing item reuse).\n4. **Subset Sum & Partition**: Replace `max` with logical `OR` (`dp[w] = dp[w] || dp[w - arr[i]]`). For Equal Partition, if `totalSum` is odd return `false`; otherwise check Subset Sum for `target = totalSum / 2`.",
    keyDetails: [
      "**Pseudo-Polynomial Time**: `O(nW)` is polynomial in the numeric value `W`, NOT in the bit-length `log2(W)` of the input—hence 0/1 Knapsack remains NP-complete.",
      "**Reverse Loop Invariant**: Iterating `w` from `W` down to `w[i]` guarantees each item is used at most once; forward iteration turns 0/1 Knapsack into Unbounded Knapsack!",
      "**Equal Partition Parity Check**: If `sum(nums)` is odd, partitioning into two equal integer subsets is immediately impossible."
    ],
    formulas: [
      {
        id: "dp-knapsack-01-rec",
        name: "0/1 Knapsack Recurrence",
        formula: "dp[i][w] = max(dp[i - 1][w], v[i - 1] + dp[i - 1][w - w[i - 1]])  for w >= w[i - 1]",
        variables: "i = item count considered (1..n); w = current capacity (0..W); w[i-1], v[i-1] = weight and value of i-th item",
        conditions: "Each item can be chosen at most once; dp[0][w] = 0 and dp[i][0] = 0.",
        derivation: "For item i-1, either exclude it (value dp[i-1][w]) or include it (gain v[i-1] with remaining capacity w - w[i-1] from prior i-1 items).",
        example: "Items (w,v): (1,1), (3,4), (4,5), (5,7) with W=7 -> max value = 9 using (3,4) and (4,5).",
        examApplication: "Core GATE/SEBI recurrence; also tests why 1D compression requires descending w."
      }
    ],
    workedExample: {
      title: "0/1 Knapsack on 3 Items with Capacity W = 5",
      scenario: "Weights = [1, 2, 3], Values = [6, 10, 12], Capacity W = 5.",
      expectedOutcome: "1D dp starts [0,0,0,0,0,0]. After item (1,6): [0,6,6,6,6,6]. After (2,10): [0,6,10,16,16,16]. After (3,12): [0,6,10,16,18,22]. Max = 22."
    },
    visual: {
      title: "1D Reverse-Loop Update for 0/1 Knapsack (W = 5)",
      caption: "Updating w from W down to w[i] ensures each item reads only from the previous iteration.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "After Item 0 (w=1, v=6)",
            statusNote: "w = 5 down to 1",
            cells: [
              { label: "w0:0", highlight: "dim" },
              { label: "w1:6", highlight: "success" },
              { label: "w2:6", highlight: "success" },
              { label: "w3:6", highlight: "success" },
              { label: "w4:6", highlight: "success" },
              { label: "w5:6", highlight: "success" }
            ]
          },
          {
            stepTitle: "After Item 1 (w=2, v=10)",
            statusNote: "w = 5 down to 2; dp[3]=10+dp[1]=16",
            cells: [
              { label: "w0:0", highlight: "dim" },
              { label: "w1:6", highlight: "dim" },
              { label: "w2:10", highlight: "accent" },
              { label: "w3:16", highlight: "accent" },
              { label: "w4:16", highlight: "accent" },
              { label: "w5:16", highlight: "accent" }
            ]
          },
          {
            stepTitle: "After Item 2 (w=3, v=12)",
            statusNote: "dp[5] = max(16, 12 + dp[2]=10) = 22",
            cells: [
              { label: "w0:0", highlight: "dim" },
              { label: "w1:6", highlight: "dim" },
              { label: "w2:10", highlight: "dim" },
              { label: "w3:16", highlight: "dim" },
              { label: "w4:18", highlight: "warn" },
              { label: "w5:22", highlight: "success" }
            ]
          }
        ]
      },
      components: [
        { label: "Descending Capacity", desc: "Prevents item i from using an already-updated dp[w - w[i]] from the same round." },
        { label: "Subset Sum Reduction", desc: "Same loop structure with boolean OR instead of max." }
      ],
      walkthroughSteps: [
        "Initialize dp[0..W] = 0.",
        "For each item, sweep w from W down to weight[i] so left-side cells remain untouched for the current item.",
        "Final answer resides in dp[W]."
      ]
    },
    examples: [
      {
        title: "0/1 Knapsack and Partition Equal Subset Sum in C++",
        description: "Space-optimized O(W) implementations using reverse capacity iteration.",
        language: "cpp",
        code: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>

int knapsack01(int W, const std::vector<int>& wt, const std::vector<int>& val) {
    std::vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < wt.size(); ++i) {
        for (int w = W; w >= wt[i]; --w) {
            dp[w] = std::max(dp[w], val[i] + dp[w - wt[i]]);
        }
    }
    return dp[W];
}

bool canPartition(const std::vector<int>& nums) {
    int sum = std::accumulate(nums.begin(), nums.end(), 0);
    if (sum % 2 != 0) return false;
    int target = sum / 2;
    std::vector<bool> dp(target + 1, false);
    dp[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; --s) {
            dp[s] = dp[s] || dp[s - x];
        }
    }
    return dp[target];
}

int main() {
    std::cout << knapsack01(5, {1, 2, 3}, {6, 10, 12}) << " "
              << canPartition({1, 5, 11, 5}) << "\\n";
    return 0;
}`,
        output: "22 1"
      }
    ],
    complexity: {
      timeBest: "O(n * W)",
      timeAverage: "O(n * W)",
      timeWorst: "O(n * W) (pseudo-polynomial)",
      space: "O(W) with 1D rolling array (O(n * W) for 2D table)",
      notes: "2D table is needed only if reconstructing the selected item subset."
    },
    prosCons: {
      advantages: [
        "Exact global optimum in O(nW) time and O(W) space",
        "Directly unifies Subset Sum, Equal Partition, and Target Sum"
      ],
      disadvantages: [
        "Impractical when W is huge (e.g., W = 10^9)",
        "Not a polynomial-time algorithm in the bit-length of W"
      ],
      useCases: [
        "Budget-constrained project selection",
        "Balanced subset partitioning and load splitting",
        "Target Sum (+/- sign assignment) via Subset Sum reduction"
      ]
    },
    examPoints: [
      "0/1 Knapsack DP runs in **pseudo-polynomial** time $O(nW)$—not truly polynomial in input size $\\log W$.",
      "In 1D space-optimized 0/1 Knapsack, iterating `w` **backward** (`W` down to `wt[i]`) is mandatory; forward iteration allows multiple copies of the same item.",
      "Fractional Knapsack is $O(n \\log n)$ Greedy; 0/1 Knapsack is $O(nW)$ DP."
    ],
    relatedConceptIds: ["dsa-dp-intro", "dsa-dp-memo-vs-tab", "dsa-dp-unbounded"],
    quickRevision: [
      {
        id: "qr-dp-k01-1",
        type: "Technical",
        difficulty: "Intermediate",
        question: "Why must the inner capacity loop run from W down to wt[i] in 1D space-optimized 0/1 Knapsack?",
        options: [
          "To make the loop run faster in CPU cache",
          "To ensure each item is considered at most once by reading prior-row values",
          "To allow fractional items",
          "To sort weights automatically"
        ],
        correctOptionIndex: 1,
        answer: "To ensure each item is considered at most once by reading prior-row values",
        explanation: "Updating right-to-left keeps dp[w - wt[i]] at its previous-item value during the current item's pass."
      },
      {
        id: "qr-dp-k01-2",
        type: "Conceptual",
        difficulty: "Intermediate",
        question: "Why is O(nW) time for 0/1 Knapsack classified as pseudo-polynomial?",
        options: [
          "It uses randomness",
          "It is polynomial in the numeric magnitude W, which is exponential in the bit-length log2(W)",
          "It only works for prime capacities",
          "It requires O(2^n) space"
        ],
        correctOptionIndex: 1,
        answer: "It is polynomial in the numeric magnitude W, which is exponential in the bit-length log2(W)",
        explanation: "Doubling the number of bits in W squares W itself, making O(nW) exponential in input bit-length."
      },
      {
        id: "qr-dp-k01-3",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "Given items (wt, val): (2, 3), (3, 4), (4, 5), (5, 8) and capacity W = 5, what is the maximum 0/1 Knapsack value?",
        options: ["7", "8", "9", "11"],
        correctOptionIndex: 1,
        answer: "8",
        explanation: "Taking (2,3)+(3,4) gives 7, whereas taking (5,8) alone gives 8."
      },
      {
        id: "qr-dp-k01-4",
        type: "Scenario",
        difficulty: "Beginner",
        question: "You are asked if array [3, 1, 5, 9, 12] can be partitioned into two subsets with equal sum. What is the fastest initial check?",
        options: [
          "Check if the array is sorted",
          "Check if the total sum is odd; if odd, return false immediately",
          "Check if the maximum element is even",
          "Run Kruskal's algorithm"
        ],
        correctOptionIndex: 1,
        answer: "Check if the total sum is odd; if odd, return false immediately",
        explanation: "Here sum = 30 (even), so we proceed to Subset Sum(15); if sum were odd, equal integer partition is impossible."
      },
      {
        id: "qr-dp-k01-5",
        type: "Comparison",
        difficulty: "Beginner",
        question: "Which statement correctly compares Fractional Knapsack and 0/1 Knapsack?",
        options: [
          "Both are solved optimally by Greedy",
          "Fractional Knapsack is solved by Greedy in O(n log n); 0/1 Knapsack requires DP in O(nW)",
          "0/1 Knapsack is always faster than Fractional Knapsack",
          "Fractional Knapsack is NP-complete"
        ],
        correctOptionIndex: 1,
        answer: "Fractional Knapsack is solved by Greedy in O(n log n); 0/1 Knapsack requires DP in O(nW)",
        explanation: "Divisible items satisfy the greedy-choice property by value/weight ratio; indivisible items do not."
      },
      {
        id: "qr-dp-k01-6",
        type: "Debugging",
        difficulty: "Intermediate",
        question: "A student writes `for (int w = wt[i]; w <= W; ++w)` in 1D 0/1 Knapsack. What bug occurs?",
        options: [
          "Array out-of-bounds error",
          "The same item can be picked multiple times (Unbounded Knapsack behavior)",
          "Negative values are ignored",
          "All answers become 0"
        ],
        correctOptionIndex: 1,
        answer: "The same item can be picked multiple times (Unbounded Knapsack behavior)",
        explanation: "Forward iteration reads dp[w - wt[i]] already updated in the current item's pass, reusing item i."
      }
    ]
  },
  {
    id: "dsa-dp-unbounded",
    title: "Unbounded Knapsack, Rod Cutting & Coin Change (Min Coins vs Ways)",
    difficulty: "Intermediate",
    estimatedReadMins: 9,
    subtopic: "Knapsack Patterns",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "GATE", priority: "High", note: "Loop ordering difference between Coin Change Combinations vs Permutations, plus Rod Cutting." },
      { exam: "SEBI", priority: "High", note: "Distinguishing 0/1 vs Unbounded Knapsack and Min Coins vs Total Ways." },
      { exam: "RBI", priority: "Moderate", note: "Forward capacity iteration and infinity sentinel handling." },
      { exam: "TRE", priority: "Moderate", note: "Tracing Coin Change and Rod Cutting tables." }
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**Unbounded Knapsack** allows selecting any number of copies of each item (`dp[i][w]` transitions to `dp[i][w - wt[i]]` on the same item row), directly modeling **Rod Cutting** and **Coin Change** (both minimum coins and total combination ways).",
    whyItExists:
      "Supply-unlimited problems—making change from a coin denomination set or cutting a rod into optimal integer lengths—cannot be solved by 0/1 Knapsack's single-use constraint or by Greedy (which fails for arbitrary denominations). Unbounded DP handles unlimited reuse cleanly in `O(nW)` time.",
    howItWorks:
      "1. **Forward 1D Loop**: Iterate `w` from `wt[i]` UP to `W` so `dp[w - wt[i]]` reflects the current item already being available.\n2. **Rod Cutting**: A rod of length `N` with price `price[len-1]` for length `len` is Unbounded Knapsack with `wt[i] = i+1`, `val[i] = price[i]`, capacity `N`.\n3. **Coin Change (Min Coins)**: Initialize `dp[0] = 0`, `dp[1..amount] = INF`, and update `dp[x] = min(dp[x], 1 + dp[x - coin])`.\n4. **Coin Change (Combinations vs Permutations)**: Outer loop over `coins`, inner loop over `amount` counts **combinations** (order-independent); outer loop over `amount`, inner loop over `coins` counts **permutations** (order-dependent).",
    keyDetails: [
      "**Combinations vs Permutations Trap**: `[1, 2]` and `[2, 1]` for target `3` count as **1 combination** (coin outer loop) vs **2 permutations** (amount outer loop).",
      "**Overflow Guard in Min Coins**: Use `INF = amount + 1` instead of `INT_MAX` so `1 + dp[x - coin]` never overflows.",
      "**Forward vs Backward Summary**: `for (w = wt[i]..W)` = Unbounded (unlimited copies); `for (w = W..wt[i])` = 0/1 (at most 1 copy)."
    ],
    formulas: [
      {
        id: "dp-unbounded-rec",
        name: "Unbounded Knapsack & Coin Change Recurrences",
        formula: "Unbounded: dp[w] = max(dp[w], val[i] + dp[w - wt[i]])  (w: wt[i] -> W);  MinCoins: dp[x] = min(dp[x], 1 + dp[x - c])",
        variables: "w = capacity; wt[i], val[i] = item weight and value; c = coin denomination; x = target sum",
        conditions: "Items/coins have unlimited supply; MinCoins initializes dp[0] = 0 and dp[1..amount] = amount + 1 (unreachable sentinel).",
        derivation: "Because item i remains available after picking it once, the subproblem stays at row i (same pass), which corresponds to forward 1D iteration.",
        example: "Coins {1, 3, 4}, amount = 6: dp = [0, 1, 2, 1, 1, 2, 2] -> min 2 coins (3 + 3).",
        examApplication: "Standard GATE/SEBI question testing loop order (combinations vs permutations) and 0/1 vs Unbounded."
      }
    ],
    workedExample: {
      title: "Coin Change (Min Coins vs Combination Ways) for coins = {1, 2, 5}, amount = 5",
      scenario: "Compute both minimum coins needed and number of distinct combinations summing to 5.",
      expectedOutcome: "Min Coins: dp = [0,1,1,2,2,1] -> 1 coin (5). Combination Ways: dp = [1,1,2,2,3,4] -> 4 ways ({5}, {2,2,1}, {2,1,1,1}, {1,1,1,1,1})."
    },
    visual: {
      title: "Coin Change Combination Ways (coins = {1, 2, 5}, amount = 5)",
      caption: "Outer loop over coins processes each denomination sequentially, preventing duplicate orderings.",
      spec: {
        kind: "state-steps",
        steps: [
          {
            stepTitle: "After coin = 1 (x = 1..5)",
            statusNote: "Only all-1s combinations exist",
            cells: [
              { label: "0:1", highlight: "dim" },
              { label: "1:1", highlight: "success" },
              { label: "2:1", highlight: "success" },
              { label: "3:1", highlight: "success" },
              { label: "4:1", highlight: "success" },
              { label: "5:1", highlight: "success" }
            ]
          },
          {
            stepTitle: "After coin = 2 (x = 2..5)",
            statusNote: "dp[x] += dp[x - 2] adds combinations using 2s",
            cells: [
              { label: "0:1", highlight: "dim" },
              { label: "1:1", highlight: "dim" },
              { label: "2:2", highlight: "accent" },
              { label: "3:2", highlight: "accent" },
              { label: "4:3", highlight: "accent" },
              { label: "5:3", highlight: "accent" }
            ]
          },
          {
            stepTitle: "After coin = 5 (x = 5)",
            statusNote: "dp[5] += dp[0] = 3 + 1 = 4 combinations",
            cells: [
              { label: "0:1", highlight: "dim" },
              { label: "1:1", highlight: "dim" },
              { label: "2:2", highlight: "dim" },
              { label: "3:2", highlight: "dim" },
              { label: "4:3", highlight: "dim" },
              { label: "5:4", highlight: "success" }
            ]
          }
        ]
      },
      components: [
        { label: "Coin-Outer Loop", desc: "Fixes coin order so {1,2} is counted once and {2,1} is never generated." },
        { label: "Forward Sum Sweep", desc: "Allows arbitrary repetition of the current coin denomination." }
      ],
      walkthroughSteps: [
        "Initialize dp[0] = 1 (one empty way to make 0) and dp[1..5] = 0.",
        "Process coin 1, then coin 2, then coin 5 in forward order.",
        "Read final combination count from dp[5] = 4."
      ]
    },
    examples: [
      {
        title: "Coin Change Min Coins and Combination Ways in Java",
        description: "Demonstrates both minimum coins and order-independent combination counting.",
        language: "java",
        code: `import java.util.Arrays;

public class UnboundedDP {
    static int minCoins(int[] coins, int amount) {
        int INF = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int c : coins) {
            for (int x = c; x <= amount; x++) {
                dp[x] = Math.min(dp[x], 1 + dp[x - c]);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    static int countWays(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int c : coins) {
            for (int x = c; x <= amount; x++) {
                dp[x] += dp[x - c];
            }
        }
        return dp[amount];
    }

    public static void main(String[] args) {
        int[] coins = {1, 2, 5};
        System.out.println(minCoins(coins, 5) + " " + countWays(coins, 5));
    }
}`,
        output: "1 4"
      }
    ],
    complexity: {
      timeBest: "O(n * W)",
      timeAverage: "O(n * W)",
      timeWorst: "O(n * W)",
      space: "O(W)",
      notes: "For Rod Cutting of length N, n = N and W = N, giving O(N^2) time and O(N) space."
    },
    prosCons: {
      advantages: [
        "Handles unlimited item/coin supply in O(W) space",
        "Cleanly separates combinations vs permutations via loop order"
      ],
      disadvantages: [
        "Still pseudo-polynomial in target amount W",
        "Swapping loop order accidentally changes combination counts to permutation counts"
      ],
      useCases: [
        "Currency denomination and change-making systems",
        "Rod/wire/stock cutting for maximum revenue",
        "Integer partition and combination-sum counting"
      ]
    },
    examPoints: [
      "**Coin outer loop, amount inner loop** = **Combinations** (`{1,2}` == `{2,1}`); **Amount outer loop, coin inner loop** = **Permutations** (`{1,2}` != `{2,1}`).",
      "Rod Cutting of length `N` is identical to Unbounded Knapsack with `W = N`, weights `1..N`, and values `price[0..N-1]` -> $O(N^2)$ time.",
      "In Min Coins, returning `-1` when `dp[amount] > amount` cleanly handles impossible targets."
    ],
    relatedConceptIds: ["dsa-dp-knapsack-01", "dsa-dp-memo-vs-tab", "dsa-dp-intro"],
    quickRevision: [
      {
        id: "qr-dp-unb-1",
        type: "Technical",
        difficulty: "Intermediate",
        question: "In Coin Change (counting ways), what does putting the `amount` loop outside and the `coins` loop inside compute?",
        options: [
          "Unique combinations where order does not matter",
          "Ordered permutations where {1,2} and {2,1} are counted separately",
          "Minimum number of coins",
          "0/1 Subset Sum"
        ],
        correctOptionIndex: 1,
        answer: "Ordered permutations where {1,2} and {2,1} are counted separately",
        explanation: "At each sum x, every coin can be appended as the last step, counting distinct ordered sequences."
      },
      {
        id: "qr-dp-unb-2",
        type: "Numerical",
        difficulty: "Intermediate",
        question: "For Rod Cutting of length 4 with prices [1, 5, 8, 9] for lengths 1..4, what is the maximum obtainable revenue?",
        options: ["9", "10", "11", "12"],
        correctOptionIndex: 1,
        answer: "10",
        explanation: "Cutting into two pieces of length 2 yields 5 + 5 = 10, beating uncut length 4 (9)."
      },
      {
        id: "qr-dp-unb-3",
        type: "Numerical",
        difficulty: "Beginner",
        question: "Using coins {2, 5}, what does Min Coins return for target amount = 3?",
        options: ["0", "1", "2", "-1"],
        correctOptionIndex: 3,
        answer: "-1",
        explanation: "3 cannot be formed using only 2 and 5, so dp[3] remains INF and returns -1."
      },
      {
        id: "qr-dp-unb-4",
        type: "Debugging",
        difficulty: "Intermediate",
        question: "Why is initializing `dp` to `INT_MAX` dangerous in `dp[x] = min(dp[x], 1 + dp[x - c])`?",
        options: [
          "INT_MAX is negative",
          "1 + INT_MAX causes signed integer overflow",
          "min() does not work on INT_MAX",
          "dp[0] becomes INT_MAX"
        ],
        correctOptionIndex: 1,
        answer: "1 + INT_MAX causes signed integer overflow",
        explanation: "Using `amount + 1` as the infinity sentinel avoids signed integer overflow."
      },
      {
        id: "qr-dp-unb-5",
        type: "Comparison",
        difficulty: "Beginner",
        question: "In 1D space-optimized Knapsack, how do you switch from 0/1 Knapsack to Unbounded Knapsack?",
        options: [
          "Change the capacity loop from descending (W down to wt[i]) to ascending (wt[i] up to W)",
          "Initialize dp[0] to -1",
          "Sort items by value",
          "Use a 3D array"
        ],
        correctOptionIndex: 0,
        answer: "Change the capacity loop from descending (W down to wt[i]) to ascending (wt[i] up to W)",
        explanation: "Ascending order allows reusing already-updated dp[w - wt[i]] values in the same item pass."
      },
      {
        id: "qr-dp-unb-6",
        type: "Technical",
        difficulty: "Intermediate",
        question: "What are the time and space complexities of 1D Rod Cutting for a rod of length N?",
        options: [
          "O(N) time, O(1) space",
          "O(N^2) time, O(N) space",
          "O(2^N) time, O(N) space",
          "O(N log N) time, O(N) space"
        ],
        correctOptionIndex: 1,
        answer: "O(N^2) time, O(N) space",
        explanation: "There are N piece lengths and N rod capacities, giving O(N^2) time and O(N) DP array space."
      }
    ]
  }
];
