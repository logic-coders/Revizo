import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_23: DSACodingProblem[] = [
  {
    id: "minimum-cost-to-cut-the-stick",
    sequenceNumber: 435,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Minimum cost to cut the stick",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-cost-to-cut-the-stick",
      leetcodeUrl: "https://leetcode.com/problems/minimum-cost-to-cut-a-stick/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "You have a wooden stick of length `n` spanning positions `0` to `n`, along with an integer array `cuts` specifying distinct positions where cuts must be made. Performing a cut on a segment costs the current length of that segment and splits it into two independent sticks. You may reorder the cuts arbitrarily; return the minimum total cost required to perform all cuts.",
      inputFormat:
        "An integer `n` denoting the initial stick length and an array/list `cuts` of distinct cut coordinates strictly between `0` and `n`.",
      outputFormat:
        "Return a single integer representing the minimum possible total cutting cost.",
      constraints: [
        "2 <= n <= 10^5",
        "1 <= cuts.length <= min(n - 1, 100)",
        "1 <= cuts[i] <= n - 1",
        "All integers in cuts are distinct",
      ],
      examples: [
        {
          input: "n = 7, cuts = [1, 3, 4, 5]",
          output: "16",
          explanation:
            "Performing cuts in order [3, 5, 1, 4] incurs costs 7 (segment [0, 7]), 4 (segment [3, 7]), 3 (segment [0, 3]), and 2 (segment [3, 5]), totaling 16.",
        },
        {
          input: "n = 7, cuts = [1, 3, 6]",
          output: "14",
          explanation:
            "Cutting in order [3, 1, 6] yields costs 7 + 3 + 4 = 14, which is minimal.",
        },
      ],
      starterSignatureNote:
        "C++: `int minCost(int n, vector<int>& cuts)` | Java: `public int minCost(int n, List<Integer> cuts)`.",
    },
    bruteForce: {
      label: "Recursive Partition Search over Sorted Cuts",
      intuition: {
        thinking:
          "Because cuts can happen in any order, sorting `cuts` and appending the stick boundaries `0` and `n` lets any contiguous subrange of cuts `c[i..j]` correspond to an independent stick segment `[c[i - 1], c[j + 1]]`. Trying every possible first cut `k` inside `[i, j]` recursively splits the stick into two disjoint subproblems.",
        coreIdea:
          "Sort `cuts` with `0` at the front and `n` at the back. Define `solve(i, j)` as the minimum cost to perform all cuts indexed `i..j`, choosing each `k` from `i` to `j` as the first cut at cost `(c[j + 1] - c[i - 1]) + solve(i, k - 1) + solve(k + 1, j)`.",
        whyItWorks:
          "Once `k` is cut first on the stick `(c[i - 1], c[j + 1])`, the left stick `(c[i - 1], c[k])` and right stick `(c[k], c[j + 1])` share no cuts and never interact again, guaranteeing optimal substructure across sorted boundaries.",
      },
      visual: {
        title: "Recursion Tree Splitting Sorted Cuts [0 | 1, 3, 4, 5 | 7]",
        caption: "Choosing the first cut k splits the stick into independent left and right sub-sticks.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "root", x: 210, y: 34, label: "[1..4] len=7", sub: "cut k=2 (pos 3)", highlight: "accent" },
            { id: "left", x: 105, y: 112, label: "[1..1] len=3", sub: "cut pos 1 (+3)", highlight: "success" },
            { id: "right", x: 315, y: 112, label: "[3..4] len=4", sub: "cut pos 5 (+4)", highlight: "warn" },
            { id: "rleaf", x: 315, y: 186, label: "[3..3] len=2", sub: "cut pos 4 (+2)", highlight: "success" },
          ],
          edges: [
            { from: "root", to: "left", label: "left", highlight: true },
            { from: "root", to: "right", label: "right", highlight: true },
            { from: "right", to: "rleaf", label: "pos 4", highlight: true },
          ],
        },
        components: [
          {
            label: "Padded Cut Array",
            desc: "Boundaries `0` and `n` wrap sorted `cuts` so any subproblem `(i, j)` knows its stick length via `c[j + 1] - c[i - 1]`.",
          },
          {
            label: "Exhaustive Cut Choice",
            desc: "Every branch tries all `k` in `[i, j]` without caching, recomputing identical intervals exponentially.",
          },
        ],
        walkthroughSteps: [
          "Sort `[1, 3, 4, 5]` and pad to `c = [0, 1, 3, 4, 5, 7]` with cut indices `1..4`.",
          "At `[1..4]`, try `k = 2` (cut at `3`) for immediate cost `7 - 0 = 7`.",
          "Left subproblem `[1..1]` cuts at `1` on `[0, 3]` for cost `3`; right `[3..4]` cuts at `5` (`4`) then `4` (`2`).",
          "Sum `7 + 3 + 4 + 2 = 16`, exploring every alternative first cut `k` in `[1..4]`.",
        ],
      },
      algorithm: {
        steps: [
          "Copy `cuts`, prepend `0`, append `n`, and sort the array in ascending order; let `m` be the original number of cuts.",
          "Define `solve(i, j)`: if `i > j`, return `0` since no cuts remain in the segment.",
          "Iterate `k` from `i` to `j`, compute `(c[j + 1] - c[i - 1]) + solve(i, k - 1) + solve(k + 1, j)`, and return the minimum over all `k`.",
        ],
        pseudocode: `function solve(i, j, c):
    if i > j: return 0
    best = INF
    for k from i to j:
        cost = (c[j + 1] - c[i - 1]) + solve(i, k - 1, c) + solve(k + 1, j, c)
        best = min(best, cost)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
    int solve(int i, int j, const vector<int>& c) {
        if (i > j) return 0;
        int best = INT_MAX;
        int segLen = c[j + 1] - c[i - 1];
        for (int k = i; k <= j; ++k) {
            int cost = segLen + solve(i, k - 1, c) + solve(k + 1, j, c);
            best = min(best, cost);
        }
        return best;
    }

public:
    int minCost(int n, vector<int>& cuts) {
        int m = static_cast<int>(cuts.size());
        vector<int> c;
        c.reserve(m + 2);
        c.push_back(0);
        c.insert(c.end(), cuts.begin(), cuts.end());
        c.push_back(n);
        sort(c.begin(), c.end());
        return solve(1, m, c);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j, int[] c) {
        if (i > j) return 0;
        int best = Integer.MAX_VALUE;
        int segLen = c[j + 1] - c[i - 1];
        for (int k = i; k <= j; k++) {
            int cost = segLen + solve(i, k - 1, c) + solve(k + 1, j, c);
            best = Math.min(best, cost);
        }
        return best;
    }

    public int minCost(int n, List<Integer> cuts) {
        int m = cuts.size();
        int[] c = new int[m + 2];
        c[0] = 0;
        for (int i = 0; i < m; i++) {
            c[i + 1] = cuts.get(i);
        }
        c[m + 1] = n;
        Arrays.sort(c);
        return solve(1, m, c);
    }
}`,
        lineByLineNotes: [
          "Padding `c[0] = 0` and `c[m + 1] = n` ensures `c[j + 1] - c[i - 1]` is always in bounds for `1 <= i <= j <= m`.",
          "Sorting `c` guarantees that `k` partitions cuts strictly by spatial position on the stick.",
        ],
        equivalenceNote:
          "Both implementations construct the exact same sorted padded array `c` and recursively evaluate every split point `k`.",
      },
      complexity: {
        time: "O(M * 2^M)",
        space: "O(M)",
        timeExplanation:
          "Without memoization, each interval `[i, j]` branches across all `j - i + 1` cut choices and repeatedly solves overlapping sub-intervals, yielding exponential time in `M = cuts.length`.",
        spaceExplanation:
          "Uses `O(M)` space for the padded array `c` and recursion depth up to `M`.",
      },
    },
    optimized: {
      label: "Bottom-Up Interval DP Table",
      intuition: {
        thinking:
          "The recursive state `(i, j)` depends solely on two indices bounded by `1..M`, meaning there are at most `O(M^2)` distinct subproblems. Evaluating shorter intervals before longer ones lets us compute every `dp[i][j]` iteratively in a 2D table.",
        coreIdea:
          "Allocate `dp[m + 2][m + 2]` initialized to `0`. Iterate `i` backward from `m` down to `1` and `j` forward from `i` to `m`, computing `dp[i][j] = (c[j + 1] - c[i - 1]) + min_{k in [i..j]} (dp[i][k - 1] + dp[k + 1][j])`.",
        whyItWorks:
          "Since `k - 1 < j` and `k + 1 > i`, both `dp[i][k - 1]` (smaller `j`) and `dp[k + 1][j]` (larger `i`) are already finalized when computing `dp[i][j]`.",
        bruteForceBottleneck:
          "Re-evaluating overlapping cut ranges `(i, k - 1)` and `(k + 1, j)` exponentially inflates the naive recursion.",
        eliminatedWork:
          "Caches every interval `[i, j]` once in `dp[i][j]`, reducing redundant subproblem evaluations to a single cubic nested loop.",
        techniqueUsed: "Bottom-Up Matrix Chain / Interval Dynamic Programming",
        comparisonWithBruteForce:
          "Reduces runtime from exponential `O(M * 2^M)` to `O(M^3)`, comfortably finishing within milliseconds for `M <= 100` even when `n = 10^5`.",
      },
      visual: {
        title: "Interval DP Table dp[i][j] for Sorted Cuts [0, 1, 3, 4, 5, 7]",
        caption: "Each cell stores minimum cost to make cuts i..j; answer is dp[1][4] = 16.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=1 (1)", "i=2 (3)", "i=3 (4)", "i=4 (5)"],
          colHeaders: ["j=1 (1)", "j=2 (3)", "j=3 (4)", "j=4 (5)"],
          cells: [
            [{ value: "3", highlight: "success" }, { value: "7" }, { value: "11" }, { value: "16", highlight: "accent" }],
            [{ value: "0", highlight: "dim" }, { value: "3" }, { value: "6" }, { value: "10", highlight: "warn" }],
            [{ value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "2" }, { value: "6" }],
            [{ value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "3" }],
          ],
          footnote: "dp[1][4] = (7 - 0) + dp[1][1] + dp[3][4] = 7 + 3 + 6 = 16 (optimal split at k=2, cut=3).",
        },
        components: [
          {
            label: "Upper-Triangular States (i <= j)",
            desc: "Cells with `i > j` remain `0` (base case: zero cuts inside empty sub-interval).",
          },
          {
            label: "Reverse-i / Forward-j Sweep",
            desc: "Guarantees `dp[i][k - 1]` and `dp[k + 1][j]` are ready before `dp[i][j]` is filled.",
          },
        ],
        walkthroughSteps: [
          "Fill base single-cut cells on the diagonal: `dp[1][1]=3, dp[2][2]=3, dp[3][3]=2, dp[4][4]=3`.",
          "Compute length-2 intervals: `dp[3][4] = (7 - 3) + min(0 + 3, 2 + 0) = 6`.",
          "Compute length-3 intervals: `dp[1][3] = 11`, `dp[2][4] = 10`.",
          "Finalize `dp[1][4] = 7 + dp[1][1] + dp[3][4] = 7 + 3 + 6 = 16`.",
        ],
      },
      algorithm: {
        steps: [
          "Build padded sorted array `c = [0, sorted(cuts)..., n]` of length `m + 2`.",
          "Create a `(m + 2) x (m + 2)` DP table `dp` initialized to `0`.",
          "Loop `i` from `m` down to `1`, and `j` from `i` to `m`.",
          "For each `(i, j)`, compute `segLen = c[j + 1] - c[i - 1]` and set `dp[i][j]` to `segLen + min_{k = i..j}(dp[i][k - 1] + dp[k + 1][j])`.",
          "Return `dp[1][m]`.",
        ],
        pseudocode: `function minCost(n, cuts):
    c = sort([0] + cuts + [n])
    m = length(cuts)
    dp = matrix(m + 2, m + 2, 0)
    for i from m down to 1:
        for j from i to m:
            best = INF
            for k from i to j:
                best = min(best, dp[i][k - 1] + dp[k + 1][j])
            dp[i][j] = (c[j + 1] - c[i - 1]) + best
    return dp[1][m]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int minCost(int n, vector<int>& cuts) {
        int m = static_cast<int>(cuts.size());
        vector<int> c;
        c.reserve(m + 2);
        c.push_back(0);
        c.insert(c.end(), cuts.begin(), cuts.end());
        c.push_back(n);
        sort(c.begin(), c.end());

        vector<vector<int>> dp(m + 2, vector<int>(m + 2, 0));

        for (int i = m; i >= 1; --i) {
            for (int j = i; j <= m; ++j) {
                int best = INT_MAX;
                for (int k = i; k <= j; ++k) {
                    best = min(best, dp[i][k - 1] + dp[k + 1][j]);
                }
                dp[i][j] = (c[j + 1] - c[i - 1]) + best;
            }
        }
        return dp[1][m];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minCost(int n, List<Integer> cuts) {
        int m = cuts.size();
        int[] c = new int[m + 2];
        c[0] = 0;
        for (int i = 0; i < m; i++) {
            c[i + 1] = cuts.get(i);
        }
        c[m + 1] = n;
        Arrays.sort(c);

        int[][] dp = new int[m + 2][m + 2];

        for (int i = m; i >= 1; i--) {
            for (int j = i; j <= m; j++) {
                int best = Integer.MAX_VALUE;
                for (int k = i; k <= j; k++) {
                    best = Math.min(best, dp[i][k - 1] + dp[k + 1][j]);
                }
                dp[i][j] = (c[j + 1] - c[i - 1]) + best;
            }
        }
        return dp[1][m];
    }
}`,
        lineByLineNotes: [
          "Sizing `dp` to `(m + 2) x (m + 2)` cleanly handles `k = m` accessing `dp[m + 1][m] = 0` without extra boundary `if` checks.",
          "Notice `n` only determines the stick endpoints `0` and `n`; DP complexity depends solely on `m = cuts.length <= 100`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same bottom-up transition order over `dp[m + 2][m + 2]`.",
      },
      complexity: {
        time: "O(M^3)",
        space: "O(M^2)",
        timeExplanation:
          "Sorting takes `O(M log M)` and the triple loop over `i, j, k` runs in `O(M^3)` (`<= 10^6 / 6` operations for `M <= 100`).",
        spaceExplanation:
          "Uses an `(M + 2) x (M + 2)` DP table, completely independent of stick length `n`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Recursive Partitioning",
          optimized: "Bottom-Up Interval DP Table",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(M * 2^M)",
          optimized: "O(M^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(M)",
          optimized: "O(M^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal memory footprint and direct translation of the choice tree.",
          optimized: "Eliminates overlapping interval recomputation; fast for M up to 100.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out quickly once M exceeds ~20.",
          optimized: "Allocates quadratic O(M^2) table space.",
        },
      ],
      preferableReason:
        "Bottom-up Interval DP is mandatory to meet time limits when `M = cuts.length` reaches 100, turning exponential branching into ~170,000 simple operations.",
      tradeoffNote:
        "Knuth's optimization could even bring interval DP down to `O(M^2)` if `M` were in the thousands, though `O(M^3)` is simpler and ideal for `M <= 100`.",
    },
    takeaways: {
      keyConcept:
        "Sorting cuts and padding with `0` and `n` converts arbitrary cut-order choices into independent contiguous intervals `[i, j]` with stick length `c[j + 1] - c[i - 1]`.",
      algorithmicPattern: "Partition / Interval Dynamic Programming (MCM Pattern)",
      commonMistakes: [
        "Attempting to create a DP table indexed by stick length `0..n`, which blows up memory and time when `n = 10^5`.",
        "Forgetting to sort `cuts` before computing interval lengths, which breaks independence between left and right sub-sticks.",
      ],
      edgeCases: [
        "Single cut `cuts = [x]`: cost is always `n` regardless of `x`.",
        "Unsorted `cuts` input: sorting first is required even if examples appear sorted.",
      ],
      interviewTips: [
        "Highlight why indexing by cut count `M` instead of stick length `n` is the critical insight.",
        "Mention that padding `0` and `n` removes special-case boundary formulas for the outermost segments.",
      ],
      relatedProblemIds: [
        "matrix-chain-multiplication",
        "burst-balloons",
        "different-ways-to-evaluate-a-boolean-expression",
      ],
    },
  },
  {
    id: "different-ways-to-evaluate-a-boolean-expression",
    sequenceNumber: 436,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--mcm-dp",
    topicTitle: "MCM DP",
    title: "Different Ways to Evaluate a Boolean Expression",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Mathematics"],
    patternTags: ["Interval / Partition DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/different-ways-to-evaluate-a-boolean-expression",
      leetcodeUrl: "https://leetcode.com/problems/parsing-a-boolean-expression/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an odd-length string `s` alternating between boolean operands (`'T'` for true, `'F'` for false) and binary logical operators (`'&'`, `'|'`, `'^'`), count the number of distinct full parenthesizations of `s` that evaluate to `true`, modulo `10^9 + 7`.",
      inputFormat:
        "A string `s` of alternating operands (`'T'`, `'F'`) and operators (`'&'`, `'|'`, `'^'`), starting and ending with an operand.",
      outputFormat:
        "Return an integer giving the count of valid parenthesizations evaluating to `true`, modulo `10^9 + 7`.",
      constraints: [
        "1 <= s.length <= 100",
        "s.length is odd and s[i] belongs to {'T', 'F', '&', '|', '^'}",
        "Operands at even indices and operators at odd indices",
      ],
      examples: [
        {
          input: 's = "T|T&F^T"',
          output: "4",
          explanation:
            "Out of 5 Catalan parenthesizations, 4 evaluate to true: ((T|T)&(F^T)), (T|(T&(F^T))), (((T|T)&F)^T), and (T|((T&F)^T)).",
        },
        {
          input: 's = "T^F|F"',
          output: "2",
          explanation: "Both ((T^F)|F) and (T^(F|F)) evaluate to true.",
        },
      ],
      starterSignatureNote:
        "C++: `int countTrue(string s)` | Java: `public int countTrue(String s)`.",
    },
    bruteForce: {
      label: "Recursive Partition at Every Operator",
      intuition: {
        thinking:
          "Any full parenthesization has one outermost binary operator `s[k]` (at an odd index between `i` and `j`) that combines the left subexpression `s[i..k-1]` and right subexpression `s[k+1..j]`. To count how many ways `s[i..j]` yields `true` or `false`, we need both `true` and `false` counts of the left and right halves.",
        coreIdea:
          "Define `ways(i, j, wantTrue)` recursively: when `i == j`, return `1` if `s[i]` matches `wantTrue` else `0`. Otherwise loop `k = i + 1, i + 3, ..., j - 1`, recursively obtain `(lT, lF)` and `(rT, rF)`, and combine them according to operator `s[k]` (`&`, `|`, `^`).",
        whyItWorks:
          "Every distinct parenthesization uniquely selects a last-evaluated operator `k` and independent parenthesizations for its left and right subtrees, so summing combinations across all valid split operators `k` counts each parenthesization exactly once.",
      },
      visual: {
        title: 'Recursion Tree Splitting "T|T&F^T" at Operators',
        caption: "Each split operator k combines left (lT, lF) and right (rT, rF) counts by truth-table rules.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "root", x: 210, y: 34, label: "T|T&F^T", sub: "split at k=3 (&)", highlight: "accent" },
            { id: "left", x: 110, y: 112, label: "T|T", sub: "lT=1, lF=0", highlight: "success" },
            { id: "right", x: 310, y: 112, label: "F^T", sub: "rT=1, rF=0", highlight: "success" },
            { id: "res", x: 210, y: 186, label: "1 * 1 = 1 way", sub: "plus k=1 (+2), k=5 (+1)", highlight: "warn" },
          ],
          edges: [
            { from: "root", to: "left", label: "[0..2]", highlight: true },
            { from: "root", to: "right", label: "[4..6]", highlight: true },
            { from: "left", to: "res", highlight: true },
            { from: "right", to: "res", highlight: true },
          ],
        },
        components: [
          {
            label: "Operator Pivot k",
            desc: "Only odd indices `i + 1, i + 3, ..., j - 1` hold operators `&`, `|`, `^`.",
          },
          {
            label: "Dual Target Flag (T / F)",
            desc: "Needed because `F ^ T = T` and `F | T = T` require knowing false counts of subexpressions too.",
          },
        ],
        walkthroughSteps: [
          'For `"T|T&F^T"` (`[0..6]`), iterate operator pivots `k = 1 (|), 3 (&), 5 (^)`.',
          'At `k = 1 (|)`: left `"T"` has `(lT=1, lF=0)`, right `"T&F^T"` has `(rT=1, rF=1)`, giving `1*1 + 1*1 + 0*1 = 2` true ways.',
          'At `k = 3 (&)`: left `"T|T"` has `(1, 0)` and right `"F^T"` has `(1, 0)`, adding `1 * 1 = 1` true way.',
          'At `k = 5 (^)`: left `"T|T&F"` has `(0, 1)` and right `"T"` has `(1, 0)`, adding `0*0 + 1*1 = 1` true way -> total `4`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `ways(i, j, isTrue)` returning ways for `s[i..j]` to evaluate to `isTrue` modulo `10^9 + 7`.",
          "Base case `i == j`: return `1` if `(isTrue && s[i] == 'T') || (!isTrue && s[i] == 'F')`, else `0`.",
          "For `k = i + 1` to `j - 1` stepping by `2`, recurse for `lT, lF, rT, rF`, apply `&`, `|`, or `^` rules to accumulate `ans` modulo `10^9 + 7`.",
        ],
        pseudocode: `function ways(i, j, isTrue):
    if i == j:
        return 1 if (s[i] == 'T') == isTrue else 0
    ans = 0
    for k from i + 1 to j - 1 step 2:
        lT = ways(i, k - 1, true);  lF = ways(i, k - 1, false)
        rT = ways(k + 1, j, true);  rF = ways(k + 1, j, false)
        ans = (ans + combine(s[k], isTrue, lT, lF, rT, rF)) % MOD
    return ans`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
    static constexpr long long MOD = 1000000007LL;

    long long ways(int i, int j, bool isTrue, const string& s) {
        if (i == j) {
            return isTrue ? (s[i] == 'T' ? 1 : 0) : (s[i] == 'F' ? 1 : 0);
        }
        long long total = 0;
        for (int k = i + 1; k <= j - 1; k += 2) {
            long long lT = ways(i, k - 1, true, s);
            long long lF = ways(i, k - 1, false, s);
            long long rT = ways(k + 1, j, true, s);
            long long rF = ways(k + 1, j, false, s);

            if (s[k] == '&') {
                if (isTrue) {
                    total = (total + lT * rT) % MOD;
                } else {
                    total = (total + lT * rF + lF * rT + lF * rF) % MOD;
                }
            } else if (s[k] == '|') {
                if (isTrue) {
                    total = (total + lT * rT + lT * rF + lF * rT) % MOD;
                } else {
                    total = (total + lF * rF) % MOD;
                }
            } else { // '^'
                if (isTrue) {
                    total = (total + lT * rF + lF * rT) % MOD;
                } else {
                    total = (total + lT * rT + lF * rF) % MOD;
                }
            }
        }
        return total;
    }

public:
    int countTrue(string s) {
        int n = static_cast<int>(s.size());
        return static_cast<int>(ways(0, n - 1, true, s));
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final long MOD = 1_000_000_007L;

    private long ways(int i, int j, boolean isTrue, String s) {
        if (i == j) {
            return isTrue ? (s.charAt(i) == 'T' ? 1 : 0) : (s.charAt(i) == 'F' ? 1 : 0);
        }
        long total = 0;
        for (int k = i + 1; k <= j - 1; k += 2) {
            long lT = ways(i, k - 1, true, s);
            long lF = ways(i, k - 1, false, s);
            long rT = ways(k + 1, j, true, s);
            long rF = ways(k + 1, j, false, s);

            char op = s.charAt(k);
            if (op == '&') {
                if (isTrue) {
                    total = (total + lT * rT) % MOD;
                } else {
                    total = (total + lT * rF + lF * rT + lF * rF) % MOD;
                }
            } else if (op == '|') {
                if (isTrue) {
                    total = (total + lT * rT + lT * rF + lF * rT) % MOD;
                } else {
                    total = (total + lF * rF) % MOD;
                }
            } else {
                if (isTrue) {
                    total = (total + lT * rF + lF * rT) % MOD;
                } else {
                    total = (total + lT * rT + lF * rF) % MOD;
                }
            }
        }
        return total;
    }

    public int countTrue(String s) {
        return (int) ways(0, s.length() - 1, true, s);
    }
}`,
        lineByLineNotes: [
          "64-bit integers (`long long` / `long`) prevent intermediate overflow when multiplying `lT * rT` before taking `% MOD`.",
          "Stepping `k` by `2` ensures we only split at operator positions and keep both child ranges starting and ending at operands.",
        ],
        equivalenceNote:
          "Both languages mirror the exact recursive operator-splitting logic with 64-bit modular arithmetic.",
      },
      complexity: {
        time: "O(4^N)",
        space: "O(N)",
        timeExplanation:
          "Each recursive call makes 4 sub-calls per operator split without caching, leading to exponential blowup in `N = s.length`.",
        spaceExplanation:
          "Maximum recursion call stack depth is bounded by the number of operators `(N - 1) / 2`, so `O(N)`.",
      },
    },
    optimized: {
      label: "Bottom-Up 3D Interval DP Table",
      intuition: {
        thinking:
          "Only `(i, j, isTrue)` defines a subproblem, where `i` and `j` are even operand indices in `0..N-1` and `isTrue` is `0` or `1`. Filling `dp[i][j][0]` and `dp[i][j][1]` bottom-up by increasing subexpression length avoids all redundant recursion.",
        coreIdea:
          "Initialize `dp[i][i][1] = (s[i] == 'T')` and `dp[i][i][0] = (s[i] == 'F')` for even `i`. Loop `i` from `N - 1` down to `0` (step 2) and `j` from `i + 2` to `N - 1` (step 2), combining `dp[i][k - 1][0/1]` and `dp[k + 1][j][0/1]` for all odd `k`.",
        whyItWorks:
          "Every subexpression `s[i..j]` has `O(N^2)` states, and computing shorter intervals (`k - 1 < j` and `k + 1 > i`) first guarantees all sub-results exist in `O(1)` lookup time.",
        bruteForceBottleneck:
          "Pure recursion solves the same subexpressions `(i, j, 0/1)` exponentially many times across different parent operator splits.",
        eliminatedWork:
          "Stores both `true` and `false` counts for each `(i, j)` pair exactly once, reducing exponential branching to a single cubic pass.",
        techniqueUsed: "3D Interval Dynamic Programming (MCM Pattern with Boolean State)",
        comparisonWithBruteForce:
          "Cuts time from exponential `O(4^N)` to `O(N^3)` (`~125,000` iterations for `N = 100`), passing within strict constraints effortlessly.",
      },
      visual: {
        title: 'Interval DP dp[i][j] = (trueWays, falseWays) on "T|T&F^T"',
        caption: "Upper-right corner dp[0][6] holds (4, 1) — 4 ways to true, 1 way to false (5 Catalan shapes).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=0 (T)", "i=2 (T)", "i=4 (F)", "i=6 (T)"],
          colHeaders: ["j=0 (T)", "j=2 (T)", "j=4 (F)", "j=6 (T)"],
          cells: [
            [{ value: "(1,0)", highlight: "success" }, { value: "(1,0)" }, { value: "(0,1)" }, { value: "(4,1)", highlight: "accent" }],
            [{ value: "-", highlight: "dim" }, { value: "(1,0)" }, { value: "(0,1)" }, { value: "(1,1)", highlight: "warn" }],
            [{ value: "-", highlight: "dim" }, { value: "-", highlight: "dim" }, { value: "(0,1)" }, { value: "(1,0)" }],
            [{ value: "-", highlight: "dim" }, { value: "-", highlight: "dim" }, { value: "-", highlight: "dim" }, { value: "(1,0)" }],
          ],
          footnote: "Cell format (trueCount, falseCount). Note total ways per interval of m operators equals Catalan(m).",
        },
        components: [
          {
            label: "Even-Index Subexpressions",
            desc: "Only even `(i, j)` pairs correspond to valid operand-bounded subexpressions.",
          },
          {
            label: "Paired (True, False) Counters",
            desc: "Computing both `dp[i][j][1]` and `dp[i][j][0]` together lets every parent split read both values in O(1).",
          },
        ],
        walkthroughSteps: [
          'Seed diagonal operands: `dp[0][0]=(1,0)`, `dp[2][2]=(1,0)`, `dp[4][4]=(0,1)`, `dp[6][6]=(1,0)`.',
          'Fill length-3 segments: `"T|T" -> (1,0)`, `"T&F" -> (0,1)`, `"F^T" -> (1,0)`.',
          'Fill length-5 segments: `"T|T&F" -> (0,1)` and `"T&F^T" -> (1,1)`.',
          'Combine splits `k=1,3,5` into `dp[0][6] = (4, 1)` and return `dp[0][6][1] = 4`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`. Allocate `dp[n][n][2]` initialized to `0`.",
          "For every even `i` from `0` to `n - 1`, set `dp[i][i][1] = (s[i] == 'T')` and `dp[i][i][0] = (s[i] == 'F')`.",
          "Loop `i` backward from `n - 1` down to `0` (step `-2`), and `j` forward from `i + 2` to `n - 1` (step `+2`).",
          "For each odd `k` in `[i + 1, j - 1]`, read `lT, lF` from `dp[i][k - 1]` and `rT, rF` from `dp[k + 1][j]` and update `dp[i][j][1]` and `dp[i][j][0]` modulo `10^9 + 7`.",
          "Return `dp[0][n - 1][1]`.",
        ],
        pseudocode: `function countTrue(s):
    n = length(s)
    dp = array(n, n, 2, 0)
    for i from 0 to n - 1 step 2:
        dp[i][i][1] = 1 if s[i] == 'T' else 0
        dp[i][i][0] = 1 if s[i] == 'F' else 0
    for i from n - 1 down to 0 step 2:
        for j from i + 2 to n - 1 step 2:
            for k from i + 1 to j - 1 step 2:
                update dp[i][j][0] and dp[i][j][1] from dp[i][k - 1] and dp[k + 1][j]
    return dp[0][n - 1][1]`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
    static constexpr long long MOD = 1000000007LL;

public:
    int countTrue(string s) {
        int n = static_cast<int>(s.size());
        vector<vector<vector<long long>>> dp(
            n, vector<vector<long long>>(n, vector<long long>(2, 0))
        );

        for (int i = 0; i < n; i += 2) {
            dp[i][i][1] = (s[i] == 'T') ? 1 : 0;
            dp[i][i][0] = (s[i] == 'F') ? 1 : 0;
        }

        for (int i = n - 1; i >= 0; i -= 2) {
            for (int j = i + 2; j < n; j += 2) {
                long long tWays = 0, fWays = 0;
                for (int k = i + 1; k < j; k += 2) {
                    long long lT = dp[i][k - 1][1], lF = dp[i][k - 1][0];
                    long long rT = dp[k + 1][j][1], rF = dp[k + 1][j][0];

                    if (s[k] == '&') {
                        tWays = (tWays + lT * rT) % MOD;
                        fWays = (fWays + lT * rF + lF * rT + lF * rF) % MOD;
                    } else if (s[k] == '|') {
                        tWays = (tWays + lT * rT + lT * rF + lF * rT) % MOD;
                        fWays = (fWays + lF * rF) % MOD;
                    } else { // '^'
                        tWays = (tWays + lT * rF + lF * rT) % MOD;
                        fWays = (fWays + lT * rT + lF * rF) % MOD;
                    }
                }
                dp[i][j][1] = tWays;
                dp[i][j][0] = fWays;
            }
        }
        return static_cast<int>(dp[0][n - 1][1]);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final long MOD = 1_000_000_007L;

    public int countTrue(String s) {
        int n = s.length();
        long[][][] dp = new long[n][n][2];

        for (int i = 0; i < n; i += 2) {
            dp[i][i][1] = (s.charAt(i) == 'T') ? 1 : 0;
            dp[i][i][0] = (s.charAt(i) == 'F') ? 1 : 0;
        }

        for (int i = n - 1; i >= 0; i -= 2) {
            for (int j = i + 2; j < n; j += 2) {
                long tWays = 0, fWays = 0;
                for (int k = i + 1; k < j; k += 2) {
                    long lT = dp[i][k - 1][1], lF = dp[i][k - 1][0];
                    long rT = dp[k + 1][j][1], rF = dp[k + 1][j][0];
                    char op = s.charAt(k);

                    if (op == '&') {
                        tWays = (tWays + lT * rT) % MOD;
                        fWays = (fWays + lT * rF + lF * rT + lF * rF) % MOD;
                    } else if (op == '|') {
                        tWays = (tWays + lT * rT + lT * rF + lF * rT) % MOD;
                        fWays = (fWays + lF * rF) % MOD;
                    } else {
                        tWays = (tWays + lT * rF + lF * rT) % MOD;
                        fWays = (fWays + lT * rT + lF * rF) % MOD;
                    }
                }
                dp[i][j][1] = tWays;
                dp[i][j][0] = fWays;
            }
        }
        return (int) dp[0][n - 1][1];
    }
}`,
        lineByLineNotes: [
          "All three loops step by `2` so `i` and `j` only hit operand indices and `k` only hits operator indices, giving an 8x constant-factor speedup.",
          "Storing `long long`/`long` directly in `dp` avoids repeated casts during truth-table multiplications.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical `dp[i][j][0/1]` tables using 64-bit modular arithmetic.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(N^2)",
        timeExplanation:
          "There are `O(N^2)` intervals `(i, j)` and each scans `O(N)` split operators `k` in `O(1)` per operator.",
        spaceExplanation:
          "The 3D array `dp[n][n][2]` uses `2 * N^2` entries (`~20,000` longs for `N = 100`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized Operator-Pivot Recursion",
          optimized: "Bottom-Up 3D Interval DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(4^N)",
          optimized: "O(N^3)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal memory; straightforward recursive structure.",
          optimized: "Computes both true and false counts once per interval; handles N = 100 easily.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponentially slow even around N = 17.",
          optimized: "Requires O(N^2) table memory.",
        },
      ],
      preferableReason:
        "Interval DP eliminates exponential recomputation of overlapping subexpressions while preserving clean truth-table transitions.",
      tradeoffNote:
        "Top-down memoization achieves the same `O(N^3)` time and `O(N^2)` space, while bottom-up avoids recursion overhead.",
    },
    takeaways: {
      keyConcept:
        "Boolean partition DP must track both `true` and `false` counts for every subexpression because operators like `^` and `|` produce `true` from `false` sub-results.",
      algorithmicPattern: "Partition / Interval Dynamic Programming (MCM Pattern)",
      commonMistakes: [
        "Tracking only `true` counts, which fails for `^` (needs `lT*rF + lF*rT`) and `&`/`|` false combinations.",
        "Multiplying 32-bit `int` values before applying `% (10^9 + 7)`, causing signed integer overflow.",
      ],
      edgeCases: [
        "Single-character string `'T'` or `'F'` (`n = 1`): loop does not execute; base case returns `1` or `0`.",
        "Large expression (`n ~ 99`) where total ways far exceed 32-bit integer range without modulo at every addition.",
      ],
      interviewTips: [
        "Write out the 3x2 truth-table transition rules explicitly before coding so sign/operator errors never happen.",
        "Verify on a 3-operand example that the sum `dp[i][j][0] + dp[i][j][1]` equals the Catalan number `C_m` for `m` operators.",
      ],
      relatedProblemIds: [
        "minimum-cost-to-cut-the-stick",
        "matrix-chain-multiplication",
        "burst-balloons",
      ],
    },
  },
  {
    id: "trie-implementation-and-operations",
    sequenceNumber: 437,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--triessubc",
    topicTitle: "Theory",
    title: "Trie Implementation and Operations",
    difficulty: "Core",
    topicTags: ["Tries"],
    patternTags: ["Prefix Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/trie-implementation-and-operations",
      leetcodeUrl: "https://leetcode.com/problems/implement-trie-prefix-tree/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/tries/trie-implementation",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design and implement a `Trie` (prefix tree) supporting lowercase English words with four operations: `Trie()` to initialize an empty trie, `insert(word)` to add a word, `search(word)` to check whether the exact word was previously inserted, and `startsWith(prefix)` to check whether any inserted word begins with `prefix`.",
      inputFormat:
        "A sequence of method calls to `Trie()`, `insert(word)`, `search(word)`, and `startsWith(prefix)` with lowercase strings.",
      outputFormat:
        "`insert` returns nothing; `search` and `startsWith` return `true` or `false`.",
      constraints: [
        "1 <= word.length, prefix.length <= 2000",
        "word and prefix consist solely of lowercase English letters ('a'..'z')",
        "At most 3 * 10^4 total calls across insert, search, and startsWith",
      ],
      examples: [
        {
          input: '["Trie", "insert", "search", "search", "startsWith", "insert", "search"] with [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]]',
          output: "[null, null, true, false, true, null, true]",
          explanation:
            'After inserting "apple", searching "apple" is true, searching "app" is false (not marked as a word end), but startsWith("app") is true. After inserting "app", search("app") becomes true.',
        },
        {
          input: '["Trie", "insert", "insert", "startsWith", "search"] with [[], ["takeu"], ["banana"], ["bana"], ["takeu"]]',
          output: "[null, null, null, true, true]",
          explanation:
            '"banana" shares prefix "bana", and "takeu" was inserted as a complete word.',
        },
      ],
      starterSignatureNote:
        "Implement `class Trie` with `Trie()`, `insert`, `search`, and `startsWith` in both C++ and Java.",
    },
    bruteForce: {
      label: "Dynamic Word List with Linear Prefix Scan",
      intuition: {
        thinking:
          "Without building a character tree, the simplest representation of a dictionary is storing every inserted string in a list/array and scanning through all stored strings whenever a query arrives.",
        coreIdea:
          "Append each inserted `word` to an internal dynamic array `words`. On `search(word)`, iterate through `words` and check exact equality; on `startsWith(prefix)`, check whether any stored string starts with `prefix`.",
        whyItWorks:
          "Because every inserted word is preserved verbatim in `words`, exact membership and prefix existence are directly verifiable by comparing characters from index `0`.",
      },
      visual: {
        title: 'Linear Word List Scan for startsWith("app")',
        caption: "Queries inspect stored strings one by one until a match is found or the list ends.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: '"apple"', highlight: "success" },
            { index: "1", value: '"app"', highlight: "accent" },
            { index: "2", value: '"banana"', highlight: "dim" },
          ],
          pointers: [{ label: "scan", cellIndex: 0, color: "success" }],
        },
        components: [
          {
            label: "Append-Only Word Buffer",
            desc: "Stores every inserted word sequentially in `O(1)` amortized time.",
          },
          {
            label: "Full-Scan Query Loop",
            desc: "Compares query characters against each stored string up to `O(N * L)` total character checks.",
          },
        ],
        walkthroughSteps: [
          'Call `insert("apple")`: list becomes `["apple"]`.',
          'Call `search("apple")`: scans index 0 and finds exact match -> `true`.',
          'Call `search("app")`: checks `"apple" != "app"` -> returns `false`.',
          'Call `startsWith("app")`: checks first 3 chars of `"apple"` match `"app"` -> returns `true`.',
        ],
      },
      algorithm: {
        steps: [
          "Maintain a dynamic array/list `words` inside `Trie`.",
          "`insert(word)`: append `word` to `words`.",
          "`search(word)`: iterate through `words`; return `true` if any element equals `word`, else `false`.",
          "`startsWith(prefix)`: iterate through `words`; return `true` if any element has length >= `prefix.length` and matches `prefix` at the front, else `false`.",
        ],
        pseudocode: `class Trie:
    words = []
    insert(word): words.append(word)
    search(word): return any(w == word for w in words)
    startsWith(prefix): return any(w.startsWith(prefix) for w in words)`,
      },
      code: {
        cpp: `#include <string>
#include <utility>
#include <vector>
using namespace std;

class Trie {
    vector<string> words;

public:
    Trie() {}

    void insert(string word) {
        words.push_back(std::move(word));
    }

    bool search(string word) {
        for (const string& w : words) {
            if (w == word) return true;
        }
        return false;
    }

    bool startsWith(string prefix) {
        for (const string& w : words) {
            if (w.size() >= prefix.size() &&
                w.compare(0, prefix.size(), prefix) == 0) {
                return true;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Trie {
    private final List<String> words;

    public Trie() {
        words = new ArrayList<>();
    }

    public void insert(String word) {
        words.add(word);
    }

    public boolean search(String word) {
        for (String w : words) {
            if (w.equals(word)) return true;
        }
        return false;
    }

    public boolean startsWith(String prefix) {
        for (String w : words) {
            if (w.startsWith(prefix)) return true;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "C++ uses `w.compare(0, prefix.size(), prefix) == 0` to check prefixes in `O(prefix.size())` without allocating a temporary `substr`.",
          "Java uses `String.startsWith` directly against each stored string in `words`.",
        ],
        equivalenceNote:
          "Both classes maintain an append-only list of inserted strings and perform linear scan comparisons for both query operations.",
      },
      complexity: {
        time: "O(N * L) per query",
        space: "O(N * L)",
        timeExplanation:
          "`insert` is `O(L)`, while `search` and `startsWith` scan up to `N` stored strings of length `L`, costing `O(Q * N * L)` across `Q` calls.",
        spaceExplanation:
          "Stores all `N` inserted strings independently without sharing common prefixes.",
      },
    },
    optimized: {
      label: "26-Way Prefix Tree (Trie)",
      intuition: {
        thinking:
          "Words sharing a common prefix such as `\"apple\"` and `\"app\"` only need one shared path from the root. By branching on each character `'a'..'z'` through a 26-slot array and tagging terminal nodes with a boolean `isEnd`, queries follow exactly `L` edges regardless of how many words are stored.",
        coreIdea:
          "Represent each Trie node with an array of 26 child pointers (`children[26]`) and an `isEnd` boolean flag. `insert` walks or allocates nodes along `word` and sets `isEnd = true`; `startsWith` walks `prefix` without requiring `isEnd`; `search` walks `word` and checks `isEnd`.",
        whyItWorks:
          "Every distinct prefix maps to a unique node path from the root. Thus query latency depends purely on the query string length `L` and never grows with dictionary size `N`.",
        bruteForceBottleneck:
          "Scanning `N` unrelated words on every `search` and `startsWith` query scales quadratically when `3 * 10^4` insertions and queries interleave.",
        eliminatedWork:
          "Merges shared prefixes into a single tree path, reducing lookup time from `O(N * L)` to `O(L)` independent of stored word count.",
        techniqueUsed: "26-ary Prefix Tree (Trie) with Terminal Flags",
        comparisonWithBruteForce:
          "Makes every operation (`insert`, `search`, `startsWith`) strictly `O(L)` time where `L` is the input string length.",
      },
      visual: {
        title: 'Trie Structure After insert("apple") and insert("app")',
        caption: "Nodes 'p' (depth 3) and 'e' (depth 5) carry isEnd=true; shared prefix 'a->p->p' is stored once.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 240,
          nodes: [
            { id: "root", x: 210, y: 26, label: "root", highlight: "accent" },
            { id: "a", x: 210, y: 68, label: "a", sub: "end=F" },
            { id: "p1", x: 210, y: 110, label: "p", sub: "end=F" },
            { id: "p2", x: 210, y: 152, label: "p", sub: "end=T", highlight: "success" },
            { id: "l", x: 210, y: 194, label: "l", sub: "end=F" },
            { id: "e", x: 210, y: 228, label: "e", sub: "end=T", highlight: "success" },
          ],
          edges: [
            { from: "root", to: "a", label: "a", highlight: true },
            { from: "a", to: "p1", label: "p", highlight: true },
            { from: "p1", to: "p2", label: "p", highlight: true },
            { from: "p2", to: "l", label: "l" },
            { from: "l", to: "e", label: "e" },
          ],
        },
        components: [
          {
            label: "26-Slot Child Array",
            desc: "Maps `'a'..'z'` to indices `0..25` for `O(1)` character transitions.",
          },
          {
            label: "Terminal Flag (isEnd)",
            desc: "Distinguishes a complete inserted word (`\"app\"` at depth 3) from a mere prefix.",
          },
        ],
        walkthroughSteps: [
          'Start with empty `root`; `insert("apple")` creates nodes `a -> p -> p -> l -> e` and sets `e.isEnd = true`.',
          '`search("apple")` traverses the 5 edges and returns `e.isEnd == true`.',
          '`search("app")` stops at the second `p`, sees `isEnd == false`, and returns `false`.',
          '`startsWith("app")` reaches the second `p` without failing any edge and returns `true`; after `insert("app")`, that node gets `isEnd = true`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `Node` with `children[26]` (all null/-1) and `isEnd = false`; initialize `root` in `Trie()`.",
          "`insert(word)`: start at `curr = root`; for each char `ch`, create child `ch - 'a'` if absent, advance `curr`, then mark `curr.isEnd = true`.",
          "`search(word)`: walk from `root` along `word`; if any link is missing return `false`, otherwise return `curr.isEnd`.",
          "`startsWith(prefix)`: walk from `root` along `prefix`; if any link is missing return `false`, otherwise return `true`.",
        ],
        pseudocode: `class Trie:
    root = new Node()
    insert(word):
        curr = root
        for ch in word:
            if curr.child[ch - 'a'] == null:
                curr.child[ch - 'a'] = new Node()
            curr = curr.child[ch - 'a']
        curr.isEnd = true
    search(word):
        node = findNode(word)
        return node != null and node.isEnd
    startsWith(prefix):
        return findNode(prefix) != null`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Trie {
    struct Node {
        array<int, 26> next;
        bool isEnd = false;
        Node() { next.fill(-1); }
    };

    vector<Node> nodes;

    int findNode(const string& s) const {
        int curr = 0;
        for (char ch : s) {
            int idx = ch - 'a';
            if (nodes[curr].next[idx] == -1) return -1;
            curr = nodes[curr].next[idx];
        }
        return curr;
    }

public:
    Trie() {
        nodes.emplace_back();
    }

    void insert(string word) {
        int curr = 0;
        for (char ch : word) {
            int idx = ch - 'a';
            if (nodes[curr].next[idx] == -1) {
                nodes[curr].next[idx] = static_cast<int>(nodes.size());
                nodes.emplace_back();
            }
            curr = nodes[curr].next[idx];
        }
        nodes[curr].isEnd = true;
    }

    bool search(string word) {
        int nodeIdx = findNode(word);
        return nodeIdx != -1 && nodes[nodeIdx].isEnd;
    }

    bool startsWith(string prefix) {
        return findNode(prefix) != -1;
    }
};`,
        java: `import java.util.*;

class Trie {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    private final Node root;

    public Trie() {
        root = new Node();
    }

    private Node findNode(String s) {
        Node curr = root;
        for (int i = 0; i < s.length(); i++) {
            int idx = s.charAt(i) - 'a';
            if (curr.next[idx] == null) return null;
            curr = curr.next[idx];
        }
        return curr;
    }

    public void insert(String word) {
        Node curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.next[idx] == null) {
                curr.next[idx] = new Node();
            }
            curr = curr.next[idx];
        }
        curr.isEnd = true;
    }

    public boolean search(String word) {
        Node node = findNode(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return findNode(prefix) != null;
    }
}`,
        lineByLineNotes: [
          "Extracting `findNode` shares the exact traversal logic between `search` and `startsWith` without duplicating loops.",
          "The C++ node pool (`vector<Node>`) stores child indices as `int`s, eliminating manual heap `delete` calls and pointer leaks.",
        ],
        equivalenceNote:
          "Both implementations represent the same 26-way Trie transitions and share a unified `findNode` helper for queries.",
      },
      complexity: {
        time: "O(L) per operation",
        space: "O(Total Characters * 26)",
        timeExplanation:
          "Each `insert`, `search`, and `startsWith` inspects each character of the input string once in `O(1)` per step.",
        spaceExplanation:
          "In the worst case where no prefixes overlap, each character allocates one node with a 26-entry child table.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Word List + Linear Scan",
          optimized: "26-Way Prefix Tree (Trie)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * L) per query",
          optimized: "O(L) per operation",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * L)",
          optimized: "O(Total Characters * 26)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero child-array overhead; trivial to code.",
          optimized: "Prefix sharing and O(L) queries independent of dictionary size N.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades rapidly with thousands of queries and stored words.",
          optimized: "Fixed 26-pointer overhead per node even for sparse branching.",
        },
      ],
      preferableReason:
        "A Trie turns every lookup (`search` and `startsWith`) into `O(L)` time regardless of how many words are inserted.",
      tradeoffNote:
        "For huge alphabets (like Unicode), replacing the fixed `26`-element array with a hash map per node trades slight lookup constant factor for much tighter memory.",
    },
    takeaways: {
      keyConcept:
        "A Trie shares common prefixes along root-to-node paths and uses an `isEnd` flag to distinguish complete words from valid prefixes.",
      algorithmicPattern: "Prefix Tree (Trie) Data Structure",
      commonMistakes: [
        "Returning `true` in `search(word)` whenever the path exists without verifying `node.isEnd`.",
        "Forgetting to initialize child pointers/indices to `null`/`-1`, causing undefined traversal behavior.",
      ],
      edgeCases: [
        "Inserting a prefix of an already-inserted word (e.g., `insert(\"apple\")` then `insert(\"app\")`): must set `isEnd = true` on the existing node rather than overwriting children.",
        "Duplicate insertions of the same word remain idempotent for boolean `search`.",
      ],
      interviewTips: [
        "Factor out a private `findNode(s)` helper to keep `search` and `startsWith` clean and DRY.",
        "Contrast Trie vs `HashSet`: a hash set cannot answer `startsWith(prefix)` in `O(L)` without storing every prefix explicitly.",
      ],
      relatedProblemIds: [
        "trie-implementation-and-advanced-operations",
        "longest-word-with-all-prefixes",
        "number-of-distinct-substrings-in-a-string",
      ],
    },
  },
  {
    id: "trie-implementation-and-advanced-operations",
    sequenceNumber: 438,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--triessubc",
    topicTitle: "Theory",
    title: "Trie Implementation and Advanced Operations",
    difficulty: "Core",
    topicTags: ["Tries"],
    patternTags: ["Prefix Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/trie-implementation-and-advanced-operations",
      leetcodeUrl: "https://leetcode.com/problems/implement-trie-ii-prefix-tree/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/tries/trie-ii-count-words-erase",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Implement an extended `Trie` supporting multisets of lowercase English words with five operations: `Trie()` constructor, `insert(word)`, `countWordsEqualTo(word)` returning the number of active copies of `word`, `countWordsStartingWith(prefix)` returning how many active words begin with `prefix`, and `erase(word)` removing one occurrence of `word`.",
      inputFormat:
        "A sequence of calls to `Trie()`, `insert(word)`, `countWordsEqualTo(word)`, `countWordsStartingWith(prefix)`, and `erase(word)`.",
      outputFormat:
        "`countWordsEqualTo` and `countWordsStartingWith` return non-negative integers; `insert` and `erase` return nothing.",
      constraints: [
        "1 <= word.length, prefix.length <= 2000",
        "word and prefix consist only of lowercase English letters",
        "At most 3 * 10^4 total operations",
      ],
      examples: [
        {
          input: '["Trie", "insert", "countWordsEqualTo", "insert", "countWordsStartingWith", "erase", "countWordsStartingWith"] with ["apple", "apple", "app", "app", "apple", "app"]',
          output: "[null, null, 1, null, 2, null, 1]",
          explanation:
            'Inserting "apple" and "app" yields 2 words starting with "app". After erasing one "apple", only "app" remains with prefix "app".',
        },
        {
          input: '["Trie", "insert", "countWordsEqualTo", "insert", "erase", "countWordsStartingWith"] with ["mango", "apple", "app", "app", "mango"]',
          output: "[null, null, 0, null, null, 1]",
          explanation:
            '"apple" was never inserted (count 0); "app" was inserted and erased; "mango" still contributes 1 to startsWith("mango").',
        },
      ],
      starterSignatureNote:
        "Implement `class Trie` with `Trie()`, `insert`, `countWordsEqualTo`, `countWordsStartingWith`, and `erase`.",
    },
    bruteForce: {
      label: "Frequency Map with Full-Dictionary Prefix Scan",
      intuition: {
        thinking:
          "Since words can be inserted multiple times and erased one copy at a time, a frequency hash map `freq[word]` naturally tracks exact word multiplicities and makes `insert`, `countWordsEqualTo`, and `erase` simple counter updates.",
        coreIdea:
          "Store active word counts in a hash map `freq`. `insert` increments `freq[word]`, `erase` decrements `freq[word]` (erasing the key if it hits 0), `countWordsEqualTo` returns `freq[word]`, and `countWordsStartingWith(prefix)` sums `count` over every map entry whose key begins with `prefix`.",
        whyItWorks:
          "The hash map preserves exact multiplicity per distinct string, so summing counts across all keys matching `prefix` produces exact prefix frequencies.",
      },
      visual: {
        title: 'Frequency Map State for {"apple": 1, "app": 1}',
        caption: "Prefix count queries must iterate through all distinct map keys to sum matching counts.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'insert("apple"), insert("app")',
              statusNote: "Two distinct keys stored",
              cells: [
                { label: '"apple": 1', highlight: "accent" },
                { label: '"app": 1', highlight: "accent" },
              ],
            },
            {
              stepTitle: 'countWordsStartingWith("app")',
              statusNote: "Scan all keys -> 1 + 1 = 2",
              cells: [
                { label: '"apple" matches (1)', highlight: "success" },
                { label: '"app" matches (1)', highlight: "success" },
              ],
            },
            {
              stepTitle: 'erase("apple")',
              statusNote: 'Decrement "apple" -> removed',
              cells: [
                { label: '"apple": 0 (deleted)', highlight: "dim" },
                { label: '"app": 1', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Exact Word Frequency Map",
            desc: "Handles duplicate insertions and single-copy deletions in `O(L)`.",
          },
          {
            label: "Linear Map Sweep",
            desc: "Prefix count queries inspect every stored word key, costing `O(U * L)` where `U` is unique words.",
          },
        ],
        walkthroughSteps: [
          'Insert `"apple"` and `"app"`, updating `freq["apple"] = 1` and `freq["app"] = 1`.',
          'For `countWordsStartingWith("app")`, scan all entries and sum counts where `key` starts with `"app"` -> `2`.',
          'Call `erase("apple")`: decrement `freq["apple"]` to `0` and remove the entry.',
          'Query `countWordsStartingWith("app")` again -> returns `1`.',
        ],
      },
      algorithm: {
        steps: [
          "Maintain a hash map `freq` mapping each active word to its count.",
          "`insert(word)`: increment `freq[word]` by `1`.",
          "`countWordsEqualTo(word)`: return `freq.getOrDefault(word, 0)`.",
          "`countWordsStartingWith(prefix)`: iterate all `(key, cnt)` in `freq`; sum `cnt` whenever `key` starts with `prefix`.",
          "`erase(word)`: if `freq[word] > 0`, decrement it and remove the entry if it reaches `0`.",
        ],
        pseudocode: `class Trie:
    freq = HashMap()
    insert(word): freq[word] += 1
    countWordsEqualTo(word): return freq.get(word, 0)
    countWordsStartingWith(prefix):
        total = 0
        for (w, cnt) in freq:
            if w.startsWith(prefix): total += cnt
        return total
    erase(word):
        if freq.get(word, 0) > 0:
            freq[word] -= 1
            if freq[word] == 0: freq.remove(word)`,
      },
      code: {
        cpp: `#include <string>
#include <unordered_map>
using namespace std;

class Trie {
    unordered_map<string, int> freq;

public:
    Trie() {}

    void insert(string word) {
        ++freq[word];
    }

    int countWordsEqualTo(string word) {
        auto it = freq.find(word);
        return it == freq.end() ? 0 : it->second;
    }

    int countWordsStartingWith(string word) {
        int total = 0;
        for (const auto& kv : freq) {
            const string& w = kv.first;
            if (w.size() >= word.size() && w.compare(0, word.size(), word) == 0) {
                total += kv.second;
            }
        }
        return total;
    }

    void erase(string word) {
        auto it = freq.find(word);
        if (it == freq.end()) return;
        if (--(it->second) == 0) {
            freq.erase(it);
        }
    }
};`,
        java: `import java.util.*;

class Trie {
    private final Map<String, Integer> freq;

    public Trie() {
        freq = new HashMap<>();
    }

    public void insert(String word) {
        freq.put(word, freq.getOrDefault(word, 0) + 1);
    }

    public int countWordsEqualTo(String word) {
        return freq.getOrDefault(word, 0);
    }

    public int countWordsStartingWith(String prefix) {
        int total = 0;
        for (Map.Entry<String, Integer> entry : freq.entrySet()) {
            if (entry.getKey().startsWith(prefix)) {
                total += entry.getValue();
            }
        }
        return total;
    }

    public void erase(String word) {
        Integer cnt = freq.get(word);
        if (cnt == null) return;
        if (cnt <= 1) {
            freq.remove(word);
        } else {
            freq.put(word, cnt - 1);
        }
    }
}`,
        lineByLineNotes: [
          "Guarding `erase` when the key is absent prevents underflowing counters to negative values.",
          "Deleting entries that hit zero keeps `countWordsStartingWith` from scanning stale zero-count keys.",
        ],
        equivalenceNote:
          "Both C++ and Java store active word counts in a hash map and scan entries on `countWordsStartingWith`.",
      },
      complexity: {
        time: "O(U * L) per prefix query",
        space: "O(U * L)",
        timeExplanation:
          "`insert`, `erase`, and `countWordsEqualTo` run in `O(L)` average time, while `countWordsStartingWith` scans all `U` unique keys (`O(U * L)`).",
        spaceExplanation:
          "Stores each unique word string and its integer count in the hash map.",
      },
    },
    optimized: {
      label: "Counting Trie with Prefix & End Counters",
      intuition: {
        thinking:
          "If every Trie node maintains two integers—`cntPrefix` (how many active words pass through this node) and `cntEndWith` (how many active words terminate here)—then prefix count queries no longer need to explore a subtree or scan a dictionary; they just read `cntPrefix` at the end of `prefix`!",
        coreIdea:
          "On `insert(word)`, increment `cntPrefix` at every node along `word` and `cntEndWith` at the final node. On `erase(word)`, verify `countWordsEqualTo(word) > 0`, then decrement `cntPrefix` along the path and `cntEndWith` at the final node. Query methods simply walk the string and return `cntEndWith` or `cntPrefix`.",
        whyItWorks:
          "Every insertion adds `+1` to all prefixes of `word` and every valid erasure subtracts `-1` from those exact same nodes, keeping subtree totals permanently synchronized in `O(L)` time.",
        bruteForceBottleneck:
          "`countWordsStartingWith` scans all distinct words in the hash map (`O(U * L)`), timing out under `3 * 10^4` interleaved calls.",
        eliminatedWork:
          "Pre-aggregates subtree word counts inside `cntPrefix` during `insert` and `erase`, converting `O(U * L)` prefix summation into a single `O(L)` walk.",
        techniqueUsed: "Augmented Prefix Tree (Trie with Node Counters)",
        comparisonWithBruteForce:
          "Achieves uniform `O(L)` time across all four operations (`insert`, `countWordsEqualTo`, `countWordsStartingWith`, `erase`).",
      },
      visual: {
        title: 'Augmented Trie After insert("apple"), insert("app"), erase("apple")',
        caption: "Each node stores (cntPrefix, cntEndWith); erasing 'apple' decrements shared prefix counters cleanly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 240,
          nodes: [
            { id: "root", x: 210, y: 26, label: "root", highlight: "accent" },
            { id: "a", x: 210, y: 68, label: "a", sub: "cp=1, ew=0" },
            { id: "p1", x: 210, y: 110, label: "p", sub: "cp=1, ew=0" },
            { id: "p2", x: 210, y: 152, label: "p", sub: "cp=1, ew=1", highlight: "success" },
            { id: "l", x: 210, y: 194, label: "l", sub: "cp=0, ew=0", highlight: "pruned" },
            { id: "e", x: 210, y: 228, label: "e", sub: "cp=0, ew=0", highlight: "pruned" },
          ],
          edges: [
            { from: "root", to: "a", label: "a", highlight: true },
            { from: "a", to: "p1", label: "p", highlight: true },
            { from: "p1", to: "p2", label: "p", highlight: true },
            { from: "p2", to: "l", label: "l", dashed: true },
            { from: "l", to: "e", label: "e", dashed: true },
          ],
        },
        components: [
          {
            label: "cntPrefix (cp)",
            desc: "Tracks how many inserted (and un-erased) words share the prefix ending at this node.",
          },
          {
            label: "cntEndWith (ew)",
            desc: "Tracks exact duplicate occurrences terminating at this node.",
          },
        ],
        walkthroughSteps: [
          '`insert("apple")` sets `cp=1` on `a, p, p, l, e` and `ew=1` on `e`.',
          '`insert("app")` increments `cp` to `2` on `a, p, p` and sets `ew=1` on the second `p`; `countWordsStartingWith("app")` reads `cp = 2`.',
          '`erase("apple")` confirms `"apple"` exists, decrements `cp` along `a -> p -> p -> l -> e`, and sets `e.ew = 0`.',
          '`countWordsStartingWith("app")` now reads `cp = 1` at the second `p`.',
        ],
      },
      algorithm: {
        steps: [
          "Define `Node` with `next[26]`, `cntPrefix = 0`, and `cntEndWith = 0`.",
          "`insert(word)`: traverse/create nodes along `word`, incrementing `cntPrefix++` at each visited child and `cntEndWith++` at the end.",
          "`countWordsEqualTo(word)` / `countWordsStartingWith(prefix)`: walk via `findNode(s)`; return `0` if missing (or `cntPrefix == 0`), else `cntEndWith` / `cntPrefix`.",
          "`erase(word)`: if `countWordsEqualTo(word) == 0`, return immediately; otherwise walk `word`, decrement `cntPrefix--` at each child, and decrement `cntEndWith--` at the final node.",
        ],
        pseudocode: `class Trie:
    insert(word):
        curr = root
        for ch in word:
            curr = curr.getOrCreate(ch)
            curr.cntPrefix += 1
        curr.cntEndWith += 1
    erase(word):
        if countWordsEqualTo(word) == 0: return
        curr = root
        for ch in word:
            curr = curr.next[ch - 'a']
            curr.cntPrefix -= 1
        curr.cntEndWith -= 1`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Trie {
    struct Node {
        array<int, 26> next;
        int cntEndWith = 0;
        int cntPrefix = 0;
        Node() { next.fill(-1); }
    };

    vector<Node> nodes;

    int findNode(const string& s) const {
        int curr = 0;
        for (char ch : s) {
            int idx = ch - 'a';
            int nxt = nodes[curr].next[idx];
            if (nxt == -1 || nodes[nxt].cntPrefix == 0) return -1;
            curr = nxt;
        }
        return curr;
    }

public:
    Trie() {
        nodes.emplace_back();
    }

    void insert(string word) {
        int curr = 0;
        for (char ch : word) {
            int idx = ch - 'a';
            if (nodes[curr].next[idx] == -1) {
                nodes[curr].next[idx] = static_cast<int>(nodes.size());
                nodes.emplace_back();
            }
            curr = nodes[curr].next[idx];
            ++nodes[curr].cntPrefix;
        }
        ++nodes[curr].cntEndWith;
    }

    int countWordsEqualTo(string word) {
        int nodeIdx = findNode(word);
        return nodeIdx == -1 ? 0 : nodes[nodeIdx].cntEndWith;
    }

    int countWordsStartingWith(string word) {
        int nodeIdx = findNode(word);
        return nodeIdx == -1 ? 0 : nodes[nodeIdx].cntPrefix;
    }

    void erase(string word) {
        if (countWordsEqualTo(word) == 0) return;
        int curr = 0;
        for (char ch : word) {
            int idx = ch - 'a';
            curr = nodes[curr].next[idx];
            --nodes[curr].cntPrefix;
        }
        --nodes[curr].cntEndWith;
    }
};`,
        java: `import java.util.*;

class Trie {
    private static class Node {
        Node[] next = new Node[26];
        int cntEndWith = 0;
        int cntPrefix = 0;
    }

    private final Node root;

    public Trie() {
        root = new Node();
    }

    private Node findNode(String s) {
        Node curr = root;
        for (int i = 0; i < s.length(); i++) {
            int idx = s.charAt(i) - 'a';
            Node nxt = curr.next[idx];
            if (nxt == null || nxt.cntPrefix == 0) return null;
            curr = nxt;
        }
        return curr;
    }

    public void insert(String word) {
        Node curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            if (curr.next[idx] == null) {
                curr.next[idx] = new Node();
            }
            curr = curr.next[idx];
            curr.cntPrefix++;
        }
        curr.cntEndWith++;
    }

    public int countWordsEqualTo(String word) {
        Node node = findNode(word);
        return node == null ? 0 : node.cntEndWith;
    }

    public int countWordsStartingWith(String prefix) {
        Node node = findNode(prefix);
        return node == null ? 0 : node.cntPrefix;
    }

    public void erase(String word) {
        if (countWordsEqualTo(word) == 0) return;
        Node curr = root;
        for (int i = 0; i < word.length(); i++) {
            int idx = word.charAt(i) - 'a';
            curr = curr.next[idx];
            curr.cntPrefix--;
        }
        curr.cntEndWith--;
    }
}`,
        lineByLineNotes: [
          "Checking `nxt.cntPrefix == 0` in `findNode` stops traversal immediately on erased branches.",
          "Pre-checking `countWordsEqualTo(word) == 0` in `erase` guarantees `cntPrefix` never becomes corrupted if `erase` is called on a word not currently in the Trie.",
        ],
        equivalenceNote:
          "Both C++ and Java maintain identical `cntEndWith` and `cntPrefix` counters and guard `erase` identically.",
      },
      complexity: {
        time: "O(L) per operation",
        space: "O(Total Characters * 26)",
        timeExplanation:
          "Every operation traverses at most `L` characters along a single root-to-node path.",
        spaceExplanation:
          "Each distinct prefix character allocates one `Node` with 26 child slots and 2 integer counters.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "HashMap Frequency Table + Prefix Scan",
          optimized: "Augmented Trie with cntPrefix & cntEndWith",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(U * L) on prefix count queries",
          optimized: "O(L) on all operations",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(U * L)",
          optimized: "O(Total Characters * 26)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple map operations; zero unused child pointers.",
          optimized: "O(L) prefix counting and duplicate tracking without scanning other words.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow when `countWordsStartingWith` is called frequently on large dictionaries.",
          optimized: "Erased nodes remain allocated unless explicitly pruned (though counts are zeroed).",
        },
      ],
      preferableReason:
        "Adding `cntPrefix` and `cntEndWith` counters to Trie nodes preserves `O(L)` time for both exact-word and prefix-count operations.",
      tradeoffNote:
        "Lazy-keeping nodes with `cntPrefix == 0` avoids pointer deletion bugs and supports rapid re-insertion, at the cost of retaining previously allocated nodes.",
    },
    takeaways: {
      keyConcept:
        "Augmenting each Trie node with `cntPrefix` and `cntEndWith` answers multiset word-count and prefix-count queries in `O(L)` without subtree traversal.",
      algorithmicPattern: "Augmented Trie (Prefix Counter Tree)",
      commonMistakes: [
        "Decrementing `cntPrefix` during `erase(word)` without first verifying `word` actually exists in the Trie.",
        "Forgetting to keep `cntEndWith` separate from `cntPrefix` when a word is also a prefix of longer words.",
      ],
      edgeCases: [
        "Erasing a word that was never inserted or already erased: guarded by `countWordsEqualTo(word) == 0`.",
        "Multiple insertions of the same word followed by a single `erase`: `cntEndWith` decrements by `1` rather than resetting to `0`.",
      ],
      interviewTips: [
        "Explain how checking `cntPrefix == 0` treats erased nodes as logically absent without risking dangling pointers.",
        "If an interviewer asks about memory reclamation after many erasures, mention reference counting or post-order node freeing when `cntPrefix` drops to `0`.",
      ],
      relatedProblemIds: [
        "trie-implementation-and-operations",
        "longest-word-with-all-prefixes",
        "number-of-distinct-substrings-in-a-string",
      ],
    },
  },
  {
    id: "longest-word-with-all-prefixes",
    sequenceNumber: 439,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--problems",
    topicTitle: "Problems",
    title: "Longest Word with All Prefixes",
    difficulty: "Core",
    topicTags: ["Tries", "Arrays", "Strings"],
    patternTags: ["Prefix Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-word-with-all-prefixes",
      leetcodeUrl: "https://leetcode.com/problems/longest-word-with-all-prefixes/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/longest-word-with-all-prefixes",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an array of lowercase English strings `nums`, a string is called a complete string if every non-empty prefix of it is also present in `nums`. Find and return the longest complete string; if multiple complete strings tie for maximum length, return the lexicographically smallest one, or `\"None\"` if none exists.",
      inputFormat:
        "An array/list `nums` of `n` lowercase strings.",
      outputFormat:
        "Return the longest (and lexicographically smallest on ties) complete string, or `\"None\"` if no valid complete string exists.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "1 <= nums[i].length <= 10^5",
        "1 <= sum(nums[i].length) <= 10^5",
        "nums[i] consists only of lowercase English letters",
      ],
      examples: [
        {
          input: 'nums = ["n", "ni", "nin", "ninj", "ninja", "nil"]',
          output: '"ninja"',
          explanation:
            'Every prefix of "ninja" ("n", "ni", "nin", "ninj", "ninja") appears in nums, and length 5 is the longest.',
        },
        {
          input: 'nums = ["ninja", "night", "nil"]',
          output: '"None"',
          explanation:
            'None of the strings have their 1-letter prefix "n" present in nums, so no complete string exists.',
        },
      ],
      starterSignatureNote:
        "C++: `string completeString(vector<string>& nums)` | Java: `public String completeString(List<String> nums)`.",
    },
    bruteForce: {
      label: "Hash Set Prefix Enumeration per Word",
      intuition: {
        thinking:
          "To verify whether a word `w` is a complete string, we can put all words in a hash set and directly check whether every substring `w[0..len]` (`1 <= len <= |w|`) exists in the set.",
        coreIdea:
          "Insert every string in `nums` into an `unordered_set` / `HashSet`. Then for each `w` in `nums`, test all prefixes `w.substr(0, len)` for `len = 1..|w| - 1` (plus `w` itself is already in the set). Track the best valid string by longer length first, then lexicographical order.",
        whyItWorks:
          "The hash set gives `O(1)` average membership lookup per prefix hash, directly enforcing the definition of a complete string.",
      },
      visual: {
        title: 'Prefix Membership Checks on ["n", "ni", "nin", "ninj", "ninja", "nil"]',
        caption: "Each candidate word slices and hashes all prefixes against the dictionary set.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'Check "nil"',
              statusNote: 'Prefixes "n", "ni", "nil" all in set -> valid (len 3)',
              cells: [
                { label: '"n" ✓', highlight: "success" },
                { label: '"ni" ✓', highlight: "success" },
                { label: '"nil" ✓', highlight: "success" },
              ],
            },
            {
              stepTitle: 'Check "ninja"',
              statusNote: "All 5 prefixes in set -> new best (len 5)",
              cells: [
                { label: '"n" ✓', highlight: "success" },
                { label: '"ni" ✓', highlight: "success" },
                { label: '"nin" ✓', highlight: "success" },
                { label: '"ninj" ✓', highlight: "success" },
                { label: '"ninja" ✓', highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Word Dictionary Set",
            desc: "Stores all strings in `nums` for prefix membership checks.",
          },
          {
            label: "Prefix Slicer & Comparator",
            desc: "Generates `O(L)` prefix substrings of length up to `L`, costing `O(L^2)` work for a single long word.",
          },
        ],
        walkthroughSteps: [
          'Insert all 6 words into `dict`.',
          'For `"nil"`, verify `"n"` and `"ni"` exist -> candidate best becomes `"nil"`.',
          'For `"ninja"`, verify `"n"`, `"ni"`, `"nin"`, `"ninj"` exist -> updates best to `"ninja"`.',
          'Return `"ninja"` (or `"None"` if `best` remained empty).',
        ],
      },
      algorithm: {
        steps: [
          "Insert all strings from `nums` into a hash set `dict`.",
          "Initialize `best = \"\"`.",
          "For each `w` in `nums`, check if `w.length` could beat or tie `best.length`; verify every prefix `w[0..len]` (`1 <= len < |w|`) is in `dict`.",
          "If all prefixes exist and (`|w| > |best|` or (`|w| == |best|` and `w < best`)), update `best = w`.",
          "Return `best.empty() ? \"None\" : best`.",
        ],
        pseudocode: `function completeString(nums):
    dict = set(nums)
    best = ""
    for w in nums:
        if len(w) < len(best): continue
        ok = true
        for L from 1 to len(w) - 1:
            if w[0..L) not in dict:
                ok = false; break
        if ok and (len(w) > len(best) or (len(w) == len(best) and w < best)):
            best = w
    return "None" if best == "" else best`,
      },
      code: {
        cpp: `#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    string completeString(vector<string>& nums) {
        unordered_set<string> dict(nums.begin(), nums.end());
        string best;

        for (const string& w : nums) {
            if (w.size() < best.size()) continue;
            if (w.size() == best.size() && w >= best) continue;

            bool ok = true;
            for (size_t len = 1; len < w.size(); ++len) {
                if (dict.find(w.substr(0, len)) == dict.end()) {
                    ok = false;
                    break;
                }
            }
            if (ok) best = w;
        }
        return best.empty() ? "None" : best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String completeString(List<String> nums) {
        Set<String> dict = new HashSet<>(nums);
        String best = "";

        for (String w : nums) {
            if (w.length() < best.length()) continue;
            if (w.length() == best.length() && w.compareTo(best) >= 0) continue;

            boolean ok = true;
            for (int len = 1; len < w.length(); len++) {
                if (!dict.contains(w.substring(0, len))) {
                    ok = false;
                    break;
                }
            }
            if (ok) best = w;
        }
        return best.isEmpty() ? "None" : best;
    }
}`,
        lineByLineNotes: [
          "Early-skipping words shorter than `best` or lexicographically >= `best` at equal length avoids unnecessary prefix slicing.",
          "Still, a single word of length `L = 10^5` whose prefixes all exist takes `O(L^2)` total substring allocation & hashing time.",
        ],
        equivalenceNote:
          "Both implementations build a `HashSet` / `unordered_set` and verify every proper prefix slice for candidate strings.",
      },
      complexity: {
        time: "O(sum(L_i^2))",
        space: "O(sum(L_i))",
        timeExplanation:
          "Checking all prefixes `1..L-1` via `substr`/`substring` and hashing them costs `O(L_i^2)` per word `w_i`, up to `O((sum L_i)^2)` if a word of length `10^5` has many prefixes.",
        spaceExplanation:
          "Stores all input strings in the hash set (`O(sum(L_i))`) plus temporary prefix substrings during checks.",
      },
    },
    optimized: {
      label: "Trie Path Validation",
      intuition: {
        thinking:
          "In a Trie built from all words in `nums`, walking down the characters of a word `w` visits the exact Trie nodes corresponding to every prefix `w[0..1], w[0..2], ..., w`. Therefore, `w` is a complete string if and only if EVERY node along its root-to-end path has `isEnd == true`!",
        coreIdea:
          "Insert every word of `nums` into a Trie marking `isEnd = true` at each word's terminal node. Then perform one walk per word in `nums` (or a DFS over valid `isEnd` nodes) verifying that every visited node on the path has `isEnd == true`. Keep the longest (tie-broken lexicographically smallest) valid word.",
        whyItWorks:
          "Checking `node.isEnd == true` at step `k` verifies in `O(1)` whether prefix `w[0..k]` was present in `nums`—zero substring slicing or re-hashing needed.",
        bruteForceBottleneck:
          "Slicing and hashing `O(L)` prefix strings per word takes `O(L^2)` per candidate.",
        eliminatedWork:
          "Reuses a single `O(1)` boolean flag check per character step along the shared Trie path, making each word check linear `O(L)`.",
        techniqueUsed: "Trie Prefix-Chain Verification",
        comparisonWithBruteForce:
          "Reduces worst-case time from quadratic `O(sum(L_i^2))` to strictly linear `O(sum(L_i))` in total input characters.",
      },
      visual: {
        title: 'Trie Path Check for "ninja" vs "night"',
        caption: 'Every node along "ninja" has isEnd=T; "night" fails immediately at "n" (if "n" has isEnd=F).',
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 240,
          nodes: [
            { id: "root", x: 210, y: 24, label: "root", highlight: "accent" },
            { id: "n1", x: 210, y: 66, label: "n", sub: "end=T", highlight: "success" },
            { id: "i", x: 210, y: 108, label: "i", sub: "end=T", highlight: "success" },
            { id: "n2", x: 140, y: 150, label: "n", sub: "end=T", highlight: "success" },
            { id: "l", x: 280, y: 150, label: "l", sub: "end=T", highlight: "warn" },
            { id: "j", x: 140, y: 192, label: "j", sub: "end=T", highlight: "success" },
            { id: "a", x: 140, y: 228, label: "a", sub: "end=T (best)", highlight: "accent" },
          ],
          edges: [
            { from: "root", to: "n1", label: "n", highlight: true },
            { from: "n1", to: "i", label: "i", highlight: true },
            { from: "i", to: "n2", label: "n", highlight: true },
            { from: "i", to: "l", label: "l" },
            { from: "n2", to: "j", label: "j", highlight: true },
            { from: "j", to: "a", label: "a", highlight: true },
          ],
        },
        components: [
          {
            label: "Trie Word Insertion",
            desc: "Builds the prefix tree over all `nums[i]` in `O(sum(L_i))`.",
          },
          {
            label: "All-End Path Predicate",
            desc: "Walks `w` from root; aborts immediately at the first node with `isEnd == false`.",
          },
        ],
        walkthroughSteps: [
          'Insert `"n", "ni", "nin", "ninj", "ninja", "nil"` into the Trie.',
          'Walk `"nil"`: `n(T) -> i(T) -> l(T)` -> valid, `best = "nil"`.',
          'Walk `"ninja"`: `n(T) -> i(T) -> n(T) -> j(T) -> a(T)` -> all `isEnd == true`, `best = "ninja"`.',
          'Return `"ninja"` (tie-breaking on equal length picks lexicographically smaller string).',
        ],
      },
      algorithm: {
        steps: [
          "Insert every word `w` from `nums` into the Trie, marking `isEnd = true` at its terminal node.",
          "Initialize `best = \"\"`.",
          "For each `w` in `nums`, walk `w` from `root`; verify `curr.isEnd` is `true` at every character step.",
          "If all steps succeed, update `best = w` when `|w| > |best|` or (`|w| == |best|` and `w < best`).",
          "Return `best.empty() ? \"None\" : best`.",
        ],
        pseudocode: `function completeString(nums):
    trie = new Trie()
    for w in nums: trie.insert(w)
    best = ""
    for w in nums:
        if trie.allPrefixesPresent(w):
            if len(w) > len(best) or (len(w) == len(best) and w < best):
                best = w
    return "None" if best == "" else best`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
    struct Node {
        array<int, 26> next;
        bool isEnd = false;
        Node() { next.fill(-1); }
    };

public:
    string completeString(vector<string>& nums) {
        vector<Node> nodes(1);
        for (const string& w : nums) {
            int curr = 0;
            for (char ch : w) {
                int idx = ch - 'a';
                if (nodes[curr].next[idx] == -1) {
                    nodes[curr].next[idx] = static_cast<int>(nodes.size());
                    nodes.emplace_back();
                }
                curr = nodes[curr].next[idx];
            }
            nodes[curr].isEnd = true;
        }

        string best;
        for (const string& w : nums) {
            if (w.size() < best.size()) continue;
            if (w.size() == best.size() && w >= best) continue;

            int curr = 0;
            bool ok = true;
            for (char ch : w) {
                curr = nodes[curr].next[ch - 'a'];
                if (curr == -1 || !nodes[curr].isEnd) {
                    ok = false;
                    break;
                }
            }
            if (ok) best = w;
        }
        return best.empty() ? "None" : best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Node {
        Node[] next = new Node[26];
        boolean isEnd = false;
    }

    public String completeString(List<String> nums) {
        Node root = new Node();
        for (String w : nums) {
            Node curr = root;
            for (int i = 0; i < w.length(); i++) {
                int idx = w.charAt(i) - 'a';
                if (curr.next[idx] == null) {
                    curr.next[idx] = new Node();
                }
                curr = curr.next[idx];
            }
            curr.isEnd = true;
        }

        String best = "";
        for (String w : nums) {
            if (w.length() < best.length()) continue;
            if (w.length() == best.length() && w.compareTo(best) >= 0) continue;

            Node curr = root;
            boolean ok = true;
            for (int i = 0; i < w.length(); i++) {
                curr = curr.next[w.charAt(i) - 'a'];
                if (curr == null || !curr.isEnd) {
                    ok = false;
                    break;
                }
            }
            if (ok) best = w;
        }
        return best.isEmpty() ? "None" : best;
    }
}`,
        lineByLineNotes: [
          "Every node along a valid word's path already exists in the Trie, so checking `nodes[curr].isEnd` verifies each prefix in `O(1)` without substring creation.",
          "Using `vector<Node>` in C++ avoids pointer allocations across up to `10^5` characters.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact same 26-way Trie and validate all-prefix `isEnd` chains identically.",
      },
      complexity: {
        time: "O(sum(L_i))",
        space: "O(sum(L_i) * 26)",
        timeExplanation:
          "Inserting all words takes `O(sum(L_i))` and validating each word's Trie path takes `O(L_i)`, yielding linear total time.",
        spaceExplanation:
          "At most `sum(L_i)` Trie nodes are created, each holding 26 child references and 1 boolean flag.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "HashSet + Prefix Substring Slicing",
          optimized: "Trie Path Validation (isEnd along path)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(sum(L_i^2))",
          optimized: "O(sum(L_i))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(sum(L_i))",
          optimized: "O(sum(L_i) * 26)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Lower constant memory per word when words are short.",
          optimized: "Linear time even when a single word has length 10^5 with all prefixes present.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeated substring hashing causes quadratic worst-case runtime.",
          optimized: "Allocates 26 child slots per Trie node.",
        },
      ],
      preferableReason:
        "The Trie verifies every prefix in a single sequential character pass (`O(sum(L_i))`), avoiding quadratic prefix slicing.",
      tradeoffNote:
        "Alternatively, sorting `nums` by length/lexicographical order and inserting into a `HashSet` only when `w[0..len-1]` is already in the set achieves `O(N log N + sum(L_i))` if substring slicing is avoided via rolling hash.",
    },
    takeaways: {
      keyConcept:
        "A word has all its prefixes in the dictionary if and only if every node on its root-to-terminal Trie path has `isEnd == true`.",
      algorithmicPattern: "Trie Prefix-Chain Verification",
      commonMistakes: [
        "Returning `\"\"` instead of `\"None\"` when no complete string exists.",
        "Forgetting to tie-break equal-length complete strings lexicographically (`w < best`).",
      ],
      edgeCases: [
        "No single-character string in `nums`: no complete string is possible, so return `\"None\"`.",
        "Multiple longest complete strings such as `\"car\"` and `\"cat\"` (with `\"c\"`, `\"ca\"` present): must return `\"car\"`.",
      ],
      interviewTips: [
        "Point out that total sum of word lengths `<= 10^5` keeps Trie node count bounded by `10^5`.",
        "Mention that DFS on the Trie visiting `'a'..'z'` in order automatically handles lexicographical tie-breaking without string comparisons.",
      ],
      relatedProblemIds: [
        "trie-implementation-and-operations",
        "trie-implementation-and-advanced-operations",
        "number-of-distinct-substrings-in-a-string",
      ],
    },
  },
  {
    id: "number-of-distinct-substrings-in-a-string",
    sequenceNumber: 440,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--problems",
    topicTitle: "Problems",
    title: "Number of distinct substrings in a string",
    difficulty: "Pro",
    topicTags: ["Tries", "Strings"],
    patternTags: ["Prefix Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-distinct-substrings-in-a-string",
      leetcodeUrl: "https://leetcode.com/problems/number-of-distinct-substrings-in-a-string/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/number-of-distinct-substrings-in-a-string",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a lowercase English string `s`, count the total number of distinct substrings of `s`, explicitly including the empty substring `\"\"`.",
      inputFormat:
        "A string `s` consisting of lowercase English letters.",
      outputFormat:
        "Return an integer giving the count of distinct substrings of `s` (including `\"\"`).",
      constraints: [
        "1 <= s.length <= 10^3",
        "s consists only of lowercase English letters",
      ],
      examples: [
        {
          input: 's = "aba"',
          output: "6",
          explanation:
            'The distinct substrings are "", "a", "b", "ab", "ba", and "aba" (6 in total).',
        },
        {
          input: 's = "abc"',
          output: "7",
          explanation:
            'All 6 non-empty substrings ("a", "ab", "abc", "b", "bc", "c") are unique, plus "" gives 7.',
        },
      ],
      starterSignatureNote:
        "C++: `int countDistinctSubstring(string s)` | Java: `public int countDistinctSubstring(String s)`.",
    },
    bruteForce: {
      label: "Hash Set of All Substrings",
      intuition: {
        thinking:
          "Every substring is uniquely defined by its start index `i` and end index `j`. Enumerating all `O(N^2)` pairs `(i, j)` and inserting `s[i..j]` into a hash set automatically deduplicates identical substrings.",
        coreIdea:
          "Loop `i` from `0` to `n - 1` and `j` from `i` to `n - 1`, insert `s.substr(i, j - i + 1)` into an `unordered_set` / `HashSet`, and return `set.size() + 1` (accounting for the empty substring).",
        whyItWorks:
          "A hash set stores each distinct string value exactly once; adding `1` accounts for the empty substring `\"\"`.",
      },
      visual: {
        title: 'All Substrings of "aba" Deduplicated in Set',
        caption: 'Duplicate "a" from index 0 and index 2 collapses to one entry; total + empty = 6.',
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start i = 0",
              statusNote: 'Inserts "a", "ab", "aba"',
              cells: [
                { label: '"a"', highlight: "accent" },
                { label: '"ab"', highlight: "accent" },
                { label: '"aba"', highlight: "accent" },
              ],
            },
            {
              stepTitle: "Start i = 1",
              statusNote: 'Inserts "b", "ba"',
              cells: [
                { label: '"b"', highlight: "success" },
                { label: '"ba"', highlight: "success" },
              ],
            },
            {
              stepTitle: "Start i = 2",
              statusNote: '"a" already present -> skipped (+1 for "")',
              cells: [
                { label: '"a" (dup)', highlight: "dim" },
                { label: '"" (empty)', highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Nested Substring Loop",
            desc: "Generates `N * (N + 1) / 2` substring slices across all `(i, j)` pairs.",
          },
          {
            label: "Deduplicating Hash Set",
            desc: "Allocates and hashes up to `O(N^2)` strings of average length `O(N)`, requiring `O(N^3)` total character work and memory.",
          },
        ],
        walkthroughSteps: [
          'For `i = 0`, add `"a"`, `"ab"`, `"aba"` (size = 3).',
          'For `i = 1`, add `"b"`, `"ba"` (size = 5).',
          'For `i = 2`, `"a"` is already in the set (size remains 5).',
          'Add `1` for the empty substring `""` and return `6`.',
        ],
      },
      algorithm: {
        steps: [
          "Create an empty hash set `seen`.",
          "For `i` from `0` to `n - 1`, accumulate or slice `sub = s[i..j]` for `j` from `i` to `n - 1` and insert into `seen`.",
          "Return `seen.size() + 1` to include the empty substring.",
        ],
        pseudocode: `function countDistinctSubstring(s):
    seen = empty Set()
    for i from 0 to len(s) - 1:
        curr = ""
        for j from i to len(s) - 1:
            curr += s[j]
            seen.add(curr)
    return len(seen) + 1`,
      },
      code: {
        cpp: `#include <string>
#include <unordered_set>
using namespace std;

class Solution {
public:
    int countDistinctSubstring(string s) {
        int n = static_cast<int>(s.size());
        unordered_set<string> seen;
        for (int i = 0; i < n; ++i) {
            string cur;
            for (int j = i; j < n; ++j) {
                cur.push_back(s[j]);
                seen.insert(cur);
            }
        }
        return static_cast<int>(seen.size()) + 1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countDistinctSubstring(String s) {
        int n = s.length();
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < n; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = i; j < n; j++) {
                sb.append(s.charAt(j));
                seen.add(sb.toString());
            }
        }
        return seen.size() + 1;
    }
}`,
        lineByLineNotes: [
          "Appending one character at a time avoids repeated `substr` offset copying, though storing `O(N^2)` full strings in the set still uses `O(N^3)` total character memory.",
          "Adding `+ 1` at the end counts the empty substring `\"\"`.",
        ],
        equivalenceNote:
          "Both implementations insert every non-empty substring into a hash set and add 1 for the empty substring.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(N^3)",
        timeExplanation:
          "There are `O(N^2)` substrings of average length `O(N)`, so copying and hashing each string into the set takes `O(N^3)` total time.",
        spaceExplanation:
          "Storing up to `N(N+1)/2` distinct strings of average length `N/3` consumes `O(N^3)` characters in memory.",
      },
    },
    optimized: {
      label: "Suffix Trie Node Counting",
      intuition: {
        thinking:
          "Every substring of `s` is a prefix of some suffix `s[i..n-1]`. When we insert all suffixes of `s` into a Trie, every non-root Trie node corresponds bijectively to a unique non-empty substring of `s`!",
        coreIdea:
          "Insert every suffix `s[i..n-1]` (`0 <= i < n`) into a Trie. Whenever a missing character link forces us to create a new Trie node, increment `count`. Return `count + 1` (counting the root as the empty substring).",
        whyItWorks:
          "No two distinct root-to-node paths represent the same string, and any repeated substring merely traverses existing nodes without allocating new ones. Thus total Trie nodes (including root) equals the exact count of distinct substrings.",
        bruteForceBottleneck:
          "Hashing and storing every substring independently takes `O(N^3)` time and `O(N^3)` character memory.",
        eliminatedWork:
          "Shares common substring prefixes in a single Trie, dropping both time and space from `O(N^3)` to `O(N^2)`.",
        techniqueUsed: "Suffix Insertion into Prefix Tree (Trie)",
        comparisonWithBruteForce:
          "Eliminates full-string hashing and duplicate prefix storage, reducing complexity by a full factor of `N`.",
      },
      visual: {
        title: 'Suffix Trie Built from "aba" ("aba", "ba", "a")',
        caption: "5 non-root nodes + 1 root (empty string) = 6 distinct substrings.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 220,
          nodes: [
            { id: "root", x: 190, y: 28, label: '"" (root)', sub: "+1", highlight: "accent" },
            { id: "a", x: 110, y: 92, label: "a", sub: "node 1", highlight: "success" },
            { id: "b", x: 270, y: 92, label: "b", sub: "node 4", highlight: "success" },
            { id: "ab", x: 110, y: 150, label: "b", sub: "node 2", highlight: "success" },
            { id: "ba", x: 270, y: 150, label: "a", sub: "node 5", highlight: "success" },
            { id: "aba", x: 110, y: 202, label: "a", sub: "node 3", highlight: "success" },
          ],
          edges: [
            { from: "root", to: "a", label: "a", highlight: true },
            { from: "a", to: "ab", label: "b", highlight: true },
            { from: "ab", to: "aba", label: "a", highlight: true },
            { from: "root", to: "b", label: "b", highlight: true },
            { from: "b", to: "ba", label: "a", highlight: true },
          ],
        },
        components: [
          {
            label: "Root Node",
            desc: "Represents the empty substring `\"\"` (+1 to total).",
          },
          {
            label: "New-Node Counter",
            desc: "Every newly created Trie node marks a previously unseen substring prefix.",
          },
        ],
        walkthroughSteps: [
          'Start with `root` (`total = 1`).',
          'Insert suffix `"aba"`: creates nodes `a`, `ab`, `aba` (`total = 4`).',
          'Insert suffix `"ba"`: creates nodes `b`, `ba` (`total = 6`).',
          'Insert suffix `"a"`: node `a` already exists from root -> no new nodes; return `6`.',
        ],
      },
      algorithm: {
        steps: [
          "Create a Trie `root` and initialize `count = 1` (for the empty substring).",
          "For `i` from `0` to `n - 1`, set `curr = root` and walk `j` from `i` to `n - 1`.",
          "At each character `s[j]`, if `curr.next[s[j] - 'a']` does not exist, create it and increment `count++`; advance `curr`.",
          "Return `count`.",
        ],
        pseudocode: `function countDistinctSubstring(s):
    root = new Node()
    count = 1
    for i from 0 to len(s) - 1:
        curr = root
        for j from i to len(s) - 1:
            if curr.next[s[j] - 'a'] == null:
                curr.next[s[j] - 'a'] = new Node()
                count += 1
            curr = curr.next[s[j] - 'a']
    return count`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
    struct Node {
        array<int, 26> next;
        Node() { next.fill(-1); }
    };

public:
    int countDistinctSubstring(string s) {
        int n = static_cast<int>(s.size());
        vector<Node> nodes;
        nodes.reserve(n * (n + 1) / 2 + 1);
        nodes.emplace_back(); // root represents ""

        for (int i = 0; i < n; ++i) {
            int curr = 0;
            for (int j = i; j < n; ++j) {
                int idx = s[j] - 'a';
                if (nodes[curr].next[idx] == -1) {
                    nodes[curr].next[idx] = static_cast<int>(nodes.size());
                    nodes.emplace_back();
                }
                curr = nodes[curr].next[idx];
            }
        }
        return static_cast<int>(nodes.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Node {
        Node[] next = new Node[26];
    }

    public int countDistinctSubstring(String s) {
        int n = s.length();
        Node root = new Node();
        int count = 1; // empty substring ""

        for (int i = 0; i < n; i++) {
            Node curr = root;
            for (int j = i; j < n; j++) {
                int idx = s.charAt(j) - 'a';
                if (curr.next[idx] == null) {
                    curr.next[idx] = new Node();
                    count++;
                }
                curr = curr.next[idx];
            }
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "In C++, `nodes.size()` directly equals `1 + number of non-empty distinct substrings`, so no separate counter is needed.",
          "Each character transition `s[j] - 'a'` takes `O(1)` without creating any string slices.",
        ],
        equivalenceNote:
          "Both C++ and Java insert every suffix `s[i..n-1]` into a 26-way Trie and return the total node count.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "There are `N(N + 1)/2` character transitions across all suffixes, each processed in `O(1)` time.",
        spaceExplanation:
          "At most `N(N + 1)/2 + 1` Trie nodes are created when all substrings are distinct (`~5 * 10^5` nodes max for `N = 1000`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash Set of Substrings",
          optimized: "Suffix Insertion into Trie",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^3)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^3)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very concise; uses less memory when strings are heavily repetitive and tiny.",
          optimized: "Avoids O(N) substring hashing overhead per substring; clean O(N^2) bound.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Cubic time and memory blowup as N approaches 10^3.",
          optimized: "Still quadratic space for N > 10^4 (where Suffix Automaton / Suffix Array LCP is needed).",
        },
      ],
      preferableReason:
        "Inserting all suffixes into a Trie compresses shared prefixes and brings both time and space from `O(N^3)` down to `O(N^2)`, easily handling `N <= 10^3`.",
      tradeoffNote:
        "For `N` up to `10^5`, a Suffix Automaton or Suffix Array + Kasai LCP array computes the answer in `O(N)` or `O(N log N)` time and `O(N)` space.",
    },
    takeaways: {
      keyConcept:
        "Every substring is a prefix of some suffix, so inserting all suffixes of `s` into a Trie yields exactly one node per distinct substring.",
      algorithmicPattern: "Suffix Trie Distinct Substring Counting",
      commonMistakes: [
        "Forgetting to include the empty substring (`+ 1` for the root node) when the problem asks for it.",
        "Calling `s.substr(i)` repeatedly inside the outer loop instead of advancing from `root` in `O(1)` per character.",
      ],
      edgeCases: [
        "All identical characters `\"aaaa\"`: creates a single chain of `N` non-root nodes (`N + 1` distinct substrings).",
        "All distinct characters `\"abc\"`: creates `N(N + 1)/2 + 1` nodes.",
      ],
      interviewTips: [
        "Clarify with the interviewer whether the empty substring should be included in the final count.",
        "Mention Suffix Automaton / Suffix Array + LCP as the `O(N)` follow-up if constraints grow from `10^3` to `10^5`.",
      ],
      relatedProblemIds: [
        "trie-implementation-and-operations",
        "longest-word-with-all-prefixes",
        "longest-happy-prefix",
      ],
    },
  },
  {
    id: "maximum-xor-of-two-numbers-in-an-array",
    sequenceNumber: 441,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--problems",
    topicTitle: "Problems",
    title: "Maximum XOR of two numbers in an array",
    difficulty: "Core",
    topicTags: ["Tries", "Hashing", "Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-xor-of-two-numbers-in-an-array",
      leetcodeUrl: "https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/tries/maximum-xor-of-two-numbers-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of non-negative integers, find the maximum possible value of `nums[i] XOR nums[j]` over all index pairs `0 <= i <= j < nums.length`.",
      inputFormat: "An integer array `nums` of length `n` with non-negative 32-bit integers.",
      outputFormat: "Return a single integer equal to the maximum pairwise bitwise XOR.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "0 <= nums[i] <= 2^31 - 1",
      ],
      examples: [
        {
          input: "nums = [3, 9, 10, 5, 1]",
          output: "15",
          explanation: "10 (1010_2) XOR 5 (0101_2) = 15 (1111_2), which is the maximum.",
        },
        {
          input: "nums = [26, 49, 30, 15, 69]",
          output: "116",
          explanation: "69 XOR 49 = 116.",
        },
      ],
      starterSignatureNote:
        "C++: `int findMaximumXOR(vector<int>& nums)` | Java: `public int findMaximumXOR(int[] nums)`.",
    },
    bruteForce: {
      label: "All-Pairs XOR Comparison",
      intuition: {
        thinking:
          "Since the objective asks for the maximum of `nums[i] ^ nums[j]` over `0 <= i <= j < n`, the most direct approach checks every unordered pair `(i, j)` and keeps the largest XOR result.",
        coreIdea:
          "Use two nested loops with `i` from `0` to `n - 1` and `j` from `i` to `n - 1`, updating `best = max(best, nums[i] ^ nums[j])`.",
        whyItWorks:
          "Every valid `(i, j)` pair (including `i == j` for single-element arrays where `x ^ x = 0`) is evaluated directly.",
      },
      visual: {
        title: "All-Pairs XOR Evaluation on [3, 9, 10, 5, 1]",
        caption: "Nested loops test every pair (i, j); peak XOR occurs at 10 ^ 5 = 15.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3 (0011)" },
            { index: "1", value: "9 (1001)" },
            { index: "2", value: "10 (1010)", highlight: "accent" },
            { index: "3", value: "5 (0101)", highlight: "success" },
            { index: "4", value: "1 (0001)" },
          ],
          pointers: [
            { label: "i=2 (10)", cellIndex: 2, color: "accent" },
            { label: "j=3 (5)", cellIndex: 3, color: "success" },
          ],
        },
        components: [
          {
            label: "Outer Index i",
            desc: "Selects the first operand `nums[i]` across all `N` positions.",
          },
          {
            label: "Inner Index j >= i",
            desc: "Tests `nums[i] ^ nums[j]` against every remaining element.",
          },
        ],
        walkthroughSteps: [
          "Initialize `best = 0`.",
          "For `i = 0 (3)`, test `3^3=0, 3^9=10, 3^10=9, 3^5=6, 3^1=2` -> `best = 10`.",
          "For `i = 2 (10)`, `10 ^ 5 = 15` raises `best` to `15`.",
          "Finish remaining pairs and return `15`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "Loop `i` from `0` to `n - 1`.",
          "Loop `j` from `i` to `n - 1`, updating `best = max(best, nums[i] ^ nums[j])`.",
          "Return `best`.",
        ],
        pseudocode: `function findMaximumXOR(nums):
    best = 0
    for i from 0 to len(nums) - 1:
        for j from i to len(nums) - 1:
            best = max(best, nums[i] ^ nums[j])
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int best = 0;
        for (int i = 0; i < n; ++i) {
            for (int j = i; j < n; ++j) {
                best = max(best, nums[i] ^ nums[j]);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findMaximumXOR(int[] nums) {
        int n = nums.length;
        int best = 0;
        for (int i = 0; i < n; i++) {
            for (int j = i; j < n; j++) {
                best = Math.max(best, nums[i] ^ nums[j]);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Starting `j` at `i` covers `i == j` (`0`) and cuts comparisons in half compared to `j = 0`, though asymptotic complexity remains quadratic.",
          "No extra memory is allocated beyond loop variables.",
        ],
        equivalenceNote:
          "Both C++ and Java test all `N * (N + 1) / 2` index pairs and track the running maximum XOR.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Evaluates `N(N + 1) / 2` pairs, which exceeds `5 * 10^9` operations for `N = 10^5`.",
        spaceExplanation:
          "Only a few scalar loop variables are used.",
      },
    },
    optimized: {
      label: "31-Bit Binary Bitwise Trie",
      intuition: {
        thinking:
          "To maximize `x XOR y`, setting a higher-order bit `b` (such as bit `30` down to bit `0`) outweighs any combination of lower bits (`2^b > 2^b - 1`). Therefore, for a fixed number `x`, we greedily want a partner `y` whose bit at position `b` differs from `x`'s bit (`1 - bit`) whenever such a branch exists.",
        coreIdea:
          "Store every number's 31-bit binary representation (MSB bit 30 down to LSB bit 0) in a binary Trie where each node has two children (`0` and `1`). Then for each `x` in `nums`, walk down the Trie from bit 30 to 0: always try to take edge `1 - ((x >> b) & 1)` to contribute `1 << b` to the XOR; if absent, follow `(x >> b) & 1`.",
        whyItWorks:
          "Greedy MSB-first traversal finds the exact maximum XOR partner for `x` among all elements in the Trie in `O(31)` steps because every bit choice strictly maximizes the remaining prefix value.",
        bruteForceBottleneck:
          "Comparing `x` against every other `nums[j]` takes `O(N)` per element (`O(N^2)` total).",
        eliminatedWork:
          "Prunes half the remaining candidates at every bit level via binary Trie branching, locating the optimal XOR partner in constant 31-step time.",
        techniqueUsed: "Binary Bitwise Trie (MSB-to-LSB Greedy Matching)",
        comparisonWithBruteForce:
          "Improves time complexity from `O(N^2)` to `O(31 * N) = O(N)`.",
      },
      visual: {
        title: "4-Bit Binary Trie Querying x = 10 (1010) on [3, 9, 10, 5, 1]",
        caption: "At each bit of 10 (1, 0, 1, 0), Trie takes opposite bits (0, 1, 0, 1) -> 5, giving 10 ^ 5 = 15.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "root", x: 210, y: 24, label: "root", highlight: "accent" },
            { id: "b0", x: 115, y: 74, label: "0", sub: "bit3=0", highlight: "success" },
            { id: "b1", x: 305, y: 74, label: "1", sub: "bit3=1" },
            { id: "b01", x: 115, y: 124, label: "1", sub: "bit2=1", highlight: "success" },
            { id: "b10", x: 305, y: 124, label: "0", sub: "bit2=0" },
            { id: "b010", x: 115, y: 174, label: "0", sub: "bit1=0", highlight: "success" },
            { id: "b0101", x: 115, y: 214, label: "1", sub: "5 (0101)", highlight: "accent" },
          ],
          edges: [
            { from: "root", to: "b0", label: "0 (!1)", highlight: true },
            { from: "root", to: "b1", label: "1" },
            { from: "b0", to: "b01", label: "1 (!0)", highlight: true },
            { from: "b1", to: "b10", label: "0" },
            { from: "b01", to: "b010", label: "0 (!1)", highlight: true },
            { from: "b010", to: "b0101", label: "1 (!0)", highlight: true },
          ],
        },
        components: [
          {
            label: "Binary Node Pool (0/1 Links)",
            desc: "Every node only needs 2 child slots (`child[0]` and `child[1]`), representing bits `30..0`.",
          },
          {
            label: "Opposite-Bit Greedy Query",
            desc: "At bit `b`, checks `child[1 - bit]`: if present, adds `1 << b` to the XOR result and takes that branch.",
          },
        ],
        walkthroughSteps: [
          "Insert all 31-bit binary representations of `[3, 9, 10, 5, 1]` into the Trie.",
          "Query `x = 10 (1010_2)` from MSB to LSB: bit3=1 wants `0` (exists!), bit2=0 wants `1` (exists!).",
          "Continue bit1=1 wants `0` (exists!), bit0=0 wants `1` (exists!), reaching `5 (0101_2)`.",
          "Accumulated XOR bits equal `1111_2 = 15`; take max across all `x` in `nums`.",
        ],
      },
      algorithm: {
        steps: [
          "Create a binary Trie root node where each node holds `child[2]` initialized to `-1`/`null`.",
          "Insert every `num` in `nums` from bit `30` down to bit `0`.",
          "Initialize `best = 0`; for each `num` in `nums`, traverse from bit `30` down to `0` trying to take `want = 1 - ((num >> b) & 1)`.",
          "If `child[want]` exists, add `(1 << b)` to `curXor` and move to `child[want]`; otherwise move to `child[1 - want]`.",
          "Update `best = max(best, curXor)` and return `best`.",
        ],
        pseudocode: `function findMaximumXOR(nums):
    trie = BinaryTrie()
    for x in nums: trie.insert(x)
    best = 0
    for x in nums:
        best = max(best, trie.maxXor(x))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <vector>
using namespace std;

class Solution {
    struct Node {
        array<int, 2> next{{-1, -1}};
    };

public:
    int findMaximumXOR(vector<int>& nums) {
        vector<Node> nodes;
        nodes.reserve(nums.size() * 16 + 1);
        nodes.emplace_back();

        auto insertNum = [&](int x) {
            int curr = 0;
            for (int b = 30; b >= 0; --b) {
                int bit = (x >> b) & 1;
                if (nodes[curr].next[bit] == -1) {
                    nodes[curr].next[bit] = static_cast<int>(nodes.size());
                    nodes.emplace_back();
                }
                curr = nodes[curr].next[bit];
            }
        };

        auto queryMax = [&](int x) {
            int curr = 0;
            int ans = 0;
            for (int b = 30; b >= 0; --b) {
                int bit = (x >> b) & 1;
                int want = 1 - bit;
                if (nodes[curr].next[want] != -1) {
                    ans |= (1 << b);
                    curr = nodes[curr].next[want];
                } else {
                    curr = nodes[curr].next[bit];
                }
            }
            return ans;
        };

        for (int x : nums) insertNum(x);
        int best = 0;
        for (int x : nums) {
            best = max(best, queryMax(x));
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Node {
        Node[] next = new Node[2];
    }

    public int findMaximumXOR(int[] nums) {
        Node root = new Node();

        for (int x : nums) {
            Node curr = root;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >>> b) & 1;
                if (curr.next[bit] == null) {
                    curr.next[bit] = new Node();
                }
                curr = curr.next[bit];
            }
        }

        int best = 0;
        for (int x : nums) {
            Node curr = root;
            int curXor = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >>> b) & 1;
                int want = 1 - bit;
                if (curr.next[want] != null) {
                    curXor |= (1 << b);
                    curr = curr.next[want];
                } else {
                    curr = curr.next[bit];
                }
            }
            best = Math.max(best, curXor);
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Iterating `b` from `30` down to `0` covers all non-negative 32-bit signed values (`0 <= nums[i] <= 2^31 - 1`).",
          "Even if `nums` has only 1 element `[x]`, inserting `x` first guarantees `queryMax(x)` walks `x`'s own path and returns `0` cleanly.",
        ],
        equivalenceNote:
          "Both implementations build a 31-level binary Trie and query each element greedily from MSB to LSB.",
      },
      complexity: {
        time: "O(31 * N) = O(N)",
        space: "O(31 * N) = O(N)",
        timeExplanation:
          "Each of the `N` insertions and `N` queries traverses exactly 31 bit levels in `O(1)` per bit.",
        spaceExplanation:
          "At most `31 * N` binary Trie nodes are created, each storing only 2 child pointers/indices.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested Loop All-Pairs XOR",
          optimized: "31-Bit Binary Trie",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N) (31 * N steps)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(N) (up to 31 * N nodes)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero auxiliary memory; 5-line loop.",
          optimized: "Linear time in N; easily handles N = 10^5 within milliseconds.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out once N exceeds ~10^4.",
          optimized: "Allocates binary Trie nodes proportional to N * bitWidth.",
        },
      ],
      preferableReason:
        "The Binary Trie cuts runtime from `O(N^2)` to `O(31 * N)`, making `N = 10^5` effortless while preserving clean MSB-first greedy optimality.",
      tradeoffNote:
        "An alternative `O(31 * N)` bit-prefix `HashSet` approach uses `O(N)` space without Trie nodes, though the Binary Trie generalizes directly to constrained offline XOR queries.",
    },
    takeaways: {
      keyConcept:
        "Maximizing XOR is greedy from the most significant bit downward: always pick the opposite bit when available in the Trie.",
      algorithmicPattern: "Binary Bitwise Trie",
      commonMistakes: [
        "Traversing bits from LSB (bit 0) to MSB (bit 30), which optimizes low bits at the expense of higher-value bits.",
        "Querying before inserting any element on a single-element array without guarding empty Trie root.",
      ],
      edgeCases: [
        "Single-element array `nums = [7]`: `i = j = 0` yields `7 ^ 7 = 0`.",
        "All zeros or all identical numbers: returns `0` cleanly.",
      ],
      interviewTips: [
        "Always check the maximum value range (`2^31 - 1` -> bits `30..0`; if negative numbers were allowed, clarify two's complement sign bit).",
        "Explain why `O(31 * N)` simplifies to `O(N)` because word size `W = 31` is fixed.",
      ],
      relatedProblemIds: [
        "maximum-xor-with-an-element-from-an-array",
        "trie-implementation-and-operations",
        "trie-implementation-and-advanced-operations",
      ],
    },
  },
  {
    id: "maximum-xor-with-an-element-from-an-array",
    sequenceNumber: 442,
    moduleOrder: 18,
    moduleSlug: "tries",
    moduleTitle: "Tries",
    topicId: "tries--problems",
    topicTitle: "Problems",
    title: "Maximum Xor with an element from an array",
    difficulty: "Pro",
    topicTags: ["Tries", "Arrays", "Bit Manipulation"],
    patternTags: ["Bitwise XOR"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-xor-with-an-element-from-an-array",
      leetcodeUrl: "https://leetcode.com/problems/maximum-xor-with-an-element-from-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/tries/maximum-xor-queries-trie",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` of non-negative integers and a 2D array `queries` where `queries[i] = [x_i, m_i]`, answer each query with the maximum value of `nums[j] XOR x_i` among all elements satisfying `nums[j] <= m_i`. If no element in `nums` is `<= m_i`, the answer for that query is `-1`.",
      inputFormat:
        "An integer array `nums` and a list of queries `[x_i, m_i]`.",
      outputFormat:
        "Return an integer array/list `answer` of length `queries.length` containing the result for each query in its original order.",
      constraints: [
        "1 <= nums.length, queries.length <= 10^5",
        "queries[i].length == 2",
        "0 <= nums[i], x_i, m_i <= 10^9",
      ],
      examples: [
        {
          input: "nums = [4, 9, 2, 5, 0, 1], queries = [[3, 0], [3, 10], [7, 5], [7, 9]]",
          output: "[3, 10, 7, 14]",
          explanation:
            "For [3, 0], only 0 <= 0 gives 3^0=3; for [3, 10], 3^9=10; for [7, 5], 7^0=7; for [7, 9], 7^9=14.",
        },
        {
          input: "nums = [0, 1, 2, 3, 4], queries = [[3, 1], [1, 3], [5, 6]]",
          output: "[3, 3, 7]",
          explanation:
            "Respectively 3^0=3, 1^2=3, and 5^2=7 using elements <= m_i.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> maximizeXor(vector<int>& nums, vector<vector<int>>& queries)` | Java: `public List<Integer> maximizeXor(int[] nums, int[][] queries)`.",
    },
    bruteForce: {
      label: "Per-Query Linear Array Filter",
      intuition: {
        thinking:
          "For any single query `[x, m]`, we can scan the entire `nums` array, ignore values larger than `m`, and compute the maximum `val ^ x` over qualifying elements.",
        coreIdea:
          "For each query `[x, m]`, initialize `best = -1`, loop through every `val` in `nums`, and if `val <= m`, update `best = max(best, val ^ x)`.",
        whyItWorks:
          "Directly checks the upper-bound condition `val <= m` on every element and defaults to `-1` when no element qualifies.",
      },
      visual: {
        title: "Linear Filter Scan for queries = [[3, 0], [3, 10]] on [4, 9, 2, 5, 0, 1]",
        caption: "Each query must re-scan all N elements to enforce nums[j] <= m_i.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", highlight: "dim" },
            { index: "1", value: "9", highlight: "dim" },
            { index: "2", value: "2", highlight: "dim" },
            { index: "3", value: "5", highlight: "dim" },
            { index: "4", value: "0 (<=0)", highlight: "success" },
            { index: "5", value: "1", highlight: "dim" },
          ],
          pointers: [{ label: "q=[3,0] -> 3^0=3", cellIndex: 4, color: "success" }],
        },
        components: [
          {
            label: "Threshold Filter",
            desc: "Skips any element `nums[j] > m_i` during the scan.",
          },
          {
            label: "Independent Query Pass",
            desc: "Repeats the full `O(N)` scan for all `Q` queries (`O(Q * N)` total).",
          },
        ],
        walkthroughSteps: [
          "For `[3, 0]`, scan `[4, 9, 2, 5, 0, 1]`; only `0 <= 0` qualifies -> `3 ^ 0 = 3`.",
          "For `[3, 10]`, all 6 elements qualify -> best is `3 ^ 9 = 10`.",
          "Continue for `[7, 5]` (`7`) and `[7, 9]` (`14`), returning `[3, 10, 7, 14]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize result vector/list `ans` of size `queries.length`.",
          "For each query `i` with `(x, m)`, set `best = -1`.",
          "Scan every `val` in `nums`; if `val <= m`, set `best = max(best, val ^ x)`.",
          "Store `ans[i] = best` and return `ans`.",
        ],
        pseudocode: `function maximizeXor(nums, queries):
    ans = []
    for (x, m) in queries:
        best = -1
        for val in nums:
            if val <= m: best = max(best, val ^ x)
        ans.append(best)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> maximizeXor(vector<int>& nums, vector<vector<int>>& queries) {
        vector<int> ans;
        ans.reserve(queries.size());
        for (const auto& q : queries) {
            int x = q[0], m = q[1];
            int best = -1;
            for (int val : nums) {
                if (val <= m) {
                    best = max(best, val ^ x);
                }
            }
            ans.push_back(best);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> maximizeXor(int[] nums, int[][] queries) {
        List<Integer> ans = new ArrayList<>(queries.length);
        for (int[] q : queries) {
            int x = q[0], m = q[1];
            int best = -1;
            for (int val : nums) {
                if (val <= m) {
                    best = Math.max(best, val ^ x);
                }
            }
            ans.add(best);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Starting `best = -1` handles the case where all elements exceed `m_i` without needing a separate boolean flag.",
          "Notice the return type difference: `vector<int>` in C++ vs `List<Integer>` in Java.",
        ],
        equivalenceNote:
          "Both implementations filter `nums` per query in identical order and return `-1` when no element satisfies `val <= m`.",
      },
      complexity: {
        time: "O(Q * N)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Each of the `Q` queries scans all `N` elements (`10^10` operations when `Q = N = 10^5`).",
        spaceExplanation:
          "Uses only `O(1)` extra space beyond the output container of size `Q`.",
      },
    },
    optimized: {
      label: "Offline Query Sorting + Incremental Binary Trie",
      intuition: {
        thinking:
          "If we process queries in non-decreasing order of their upper limit `m_i`, the set of eligible numbers `{v in nums : v <= m_i}` only ever grows! That lets us sort `nums` once, insert elements incrementally into a single Binary Trie as `m_i` rises, and answer each query in `O(31)` steps.",
        coreIdea:
          "Sort `nums` ascending. Tag each query with its original index `(m_i, x_i, idx)` and sort queries by `m_i` ascending. Maintain a pointer `p` in `nums` and a Binary Trie: before answering query `(m_i, x_i, idx)`, insert all `nums[p] <= m_i` into the Trie. If `p == 0`, store `-1` at `ans[idx]`; otherwise query `maxXor(x_i)`.",
        whyItWorks:
          "Because queries are sorted by `m_i`, every number inserted for an earlier query remains valid (`<= m_next`) for all subsequent queries, so every element of `nums` is inserted at most once.",
        bruteForceBottleneck:
          "Re-scanning `N` numbers for every query (`O(Q * N)`) cannot finish when both `N` and `Q` are `10^5`.",
        eliminatedWork:
          "Offline sorting turns `Q` separate scans into one monotonic sweep over sorted `nums` paired with `O(31)` Binary Trie lookups.",
        techniqueUsed: "Offline Query Processing + Binary Bitwise Trie",
        comparisonWithBruteForce:
          "Reduces runtime from `O(Q * N)` to `O(N log N + Q log Q + 31 * (N + Q))`.",
      },
      visual: {
        title: "Offline Sorted Queries & Incremental Trie Sweep",
        caption: "Sorting nums=[0,1,2,4,5,9] and queries by m_i ensures each element enters the Trie once.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Query [3, 0] (idx 0, m=0)",
              statusNote: "Insert nums <= 0: {0}. Query 3 -> 3^0 = 3",
              cells: [
                { label: "Trie: {0}", highlight: "success" },
                { label: "ans[0] = 3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Query [7, 5] (idx 2, m=5)",
              statusNote: "Insert 1, 2, 4, 5. Trie={0,1,2,4,5}. Query 7 -> 7^0 = 7",
              cells: [
                { label: "Trie: {0,1,2,4,5}", highlight: "success" },
                { label: "ans[2] = 7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Queries [7, 9] & [3, 10] (m=9, 10)",
              statusNote: "Insert 9. Query 7 -> 14; Query 3 -> 10",
              cells: [
                { label: "Trie: {0,1,2,4,5,9}", highlight: "success" },
                { label: "ans[3]=14, ans[1]=10", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Monotonic Insertion Pointer p",
            desc: "Advances monotonically through sorted `nums`, inserting each element at most once.",
          },
          {
            label: "Original-Index Tagging",
            desc: "Preserves query output positions while executing queries sorted by `m_i`.",
          },
        ],
        walkthroughSteps: [
          "Sort `nums = [0, 1, 2, 4, 5, 9]` and queries sorted by `m`: `[3,0,idx=0]`, `[7,5,idx=2]`, `[7,9,idx=3]`, `[3,10,idx=1]`.",
          "For `m = 0`, insert `0`, query `3` -> `ans[0] = 3`.",
          "For `m = 5`, advance `p` to insert `1, 2, 4, 5`, query `7` -> `ans[2] = 7`.",
          "For `m = 9` and `m = 10`, insert `9`, fill `ans[3] = 14` and `ans[1] = 10` -> `[3, 10, 7, 14]`.",
        ],
      },
      algorithm: {
        steps: [
          "Sort a copy of `nums` in non-decreasing order.",
          "Build `offlineQueries` containing `(m_i, x_i, i)` for `0 <= i < Q` and sort by `m_i` ascending.",
          "Initialize an empty 30-bit Binary Trie, pointer `p = 0`, and `ans` of size `Q`.",
          "For each `(m, x, origIdx)` in `offlineQueries`: while `p < N` and `sortedNums[p] <= m`, insert `sortedNums[p++]` into the Trie.",
          "If `p == 0` (Trie empty), set `ans[origIdx] = -1`; else set `ans[origIdx] = trie.maxXor(x)`. Return `ans`.",
        ],
        pseudocode: `function maximizeXor(nums, queries):
    sort(nums)
    oq = sort([(m, x, idx) for idx, (x, m) in enumerate(queries)], key=m)
    trie = BinaryTrie()
    p = 0
    ans = array(len(queries), -1)
    for (m, x, idx) in oq:
        while p < len(nums) and nums[p] <= m:
            trie.insert(nums[p]); p += 1
        if p > 0: ans[idx] = trie.maxXor(x)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <vector>
using namespace std;

class Solution {
    struct Node {
        array<int, 2> next{{-1, -1}};
    };

    struct OfflineQuery {
        int m;
        int x;
        int idx;
    };

public:
    vector<int> maximizeXor(vector<int>& nums, vector<vector<int>>& queries) {
        vector<int> sortedNums = nums;
        sort(sortedNums.begin(), sortedNums.end());

        int qCount = static_cast<int>(queries.size());
        vector<OfflineQuery> oq;
        oq.reserve(qCount);
        for (int i = 0; i < qCount; ++i) {
            oq.push_back({queries[i][1], queries[i][0], i});
        }
        sort(oq.begin(), oq.end(), [](const OfflineQuery& a, const OfflineQuery& b) {
            return a.m < b.m;
        });

        vector<Node> nodes;
        nodes.reserve(sortedNums.size() * 16 + 1);
        nodes.emplace_back();

        auto insertNum = [&](int val) {
            int curr = 0;
            for (int b = 29; b >= 0; --b) {
                int bit = (val >> b) & 1;
                if (nodes[curr].next[bit] == -1) {
                    nodes[curr].next[bit] = static_cast<int>(nodes.size());
                    nodes.emplace_back();
                }
                curr = nodes[curr].next[bit];
            }
        };

        auto queryMax = [&](int x) {
            int curr = 0;
            int res = 0;
            for (int b = 29; b >= 0; --b) {
                int bit = (x >> b) & 1;
                int want = 1 - bit;
                if (nodes[curr].next[want] != -1) {
                    res |= (1 << b);
                    curr = nodes[curr].next[want];
                } else {
                    curr = nodes[curr].next[bit];
                }
            }
            return res;
        };

        vector<int> ans(qCount, -1);
        size_t p = 0;
        for (const auto& q : oq) {
            while (p < sortedNums.size() && sortedNums[p] <= q.m) {
                insertNum(sortedNums[p]);
                ++p;
            }
            if (p > 0) {
                ans[q.idx] = queryMax(q.x);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Node {
        Node[] next = new Node[2];
    }

    public List<Integer> maximizeXor(int[] nums, int[][] queries) {
        int[] sortedNums = nums.clone();
        Arrays.sort(sortedNums);

        int qCount = queries.length;
        int[][] oq = new int[qCount][3];
        for (int i = 0; i < qCount; i++) {
            oq[i][0] = queries[i][1]; // m
            oq[i][1] = queries[i][0]; // x
            oq[i][2] = i;             // original index
        }
        Arrays.sort(oq, Comparator.comparingInt(a -> a[0]));

        Node root = new Node();
        int[] ans = new int[qCount];
        Arrays.fill(ans, -1);

        int p = 0;
        for (int[] q : oq) {
            int m = q[0], x = q[1], origIdx = q[2];
            while (p < sortedNums.length && sortedNums[p] <= m) {
                int val = sortedNums[p++];
                Node curr = root;
                for (int b = 29; b >= 0; b--) {
                    int bit = (val >>> b) & 1;
                    if (curr.next[bit] == null) {
                        curr.next[bit] = new Node();
                    }
                    curr = curr.next[bit];
                }
            }
            if (p > 0) {
                Node curr = root;
                int res = 0;
                for (int b = 29; b >= 0; b--) {
                    int bit = (x >>> b) & 1;
                    int want = 1 - bit;
                    if (curr.next[want] != null) {
                        res |= (1 << b);
                        curr = curr.next[want];
                    } else {
                        curr = curr.next[bit];
                    }
                }
                ans[origIdx] = res;
            }
        }

        List<Integer> result = new ArrayList<>(qCount);
        for (int v : ans) result.add(v);
        return result;
    }
}`,
        lineByLineNotes: [
          "Bits `29` down to `0` cover up to `2^30 - 1 > 10^9`, matching constraint `0 <= nums[i], x_i, m_i <= 10^9` (using `30` down to `0` is equally safe).",
          "Cloning/copying `nums` before sorting keeps the caller's input array unmodified.",
        ],
        equivalenceNote:
          "Both C++ and Java sort copies of `nums` and offline-sorted queries by `m_i`, returning answers in original query order.",
      },
      complexity: {
        time: "O(N log N + Q log Q + 30 * (N + Q))",
        space: "O(30 * N + Q)",
        timeExplanation:
          "Sorting `nums` and `queries` takes `O(N log N + Q log Q)`; each number is inserted once (`30 * N` steps) and each query walks 30 bits (`30 * Q` steps).",
        spaceExplanation:
          "Stores sorted arrays, offline query records of size `Q`, and up to `30 * N` binary Trie nodes.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Query Linear Scan with Upper-Bound Check",
          optimized: "Offline Query Sorting + Binary Trie",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(Q * N)",
          optimized: "O(N log N + Q log Q + 30 * (N + Q))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(30 * N + Q)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Online (no query reordering) and minimal extra memory.",
          optimized: "Scales to N, Q = 10^5 cleanly with guaranteed ~30 steps per query.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time fails for large N and Q.",
          optimized: "Requires knowing all queries up front (offline) and extra Trie storage.",
        },
      ],
      preferableReason:
        "Sorting queries offline by `m_i` makes the allowed subset monotonically growing, enabling a single `O(N)` Trie build and `O(30 * Q)` total query time.",
      tradeoffNote:
        "If queries had to be answered strictly online, each Trie node could instead store `minVal` in its subtree and prune branches where `minVal > m_i`.",
    },
    takeaways: {
      keyConcept:
        "Offline sorting converts a dynamic threshold constraint (`nums[j] <= m_i`) into a monotonic insertion stream into a Binary Trie.",
      algorithmicPattern: "Offline Queries + Binary Bitwise Trie",
      commonMistakes: [
        "Querying an empty Trie when `p == 0` (no element `<= m_i`), which causes null dereference or returns `0` instead of `-1`.",
        "Forgetting to map answers back to `origIdx` after sorting queries by `m_i`.",
      ],
      edgeCases: [
        "All elements in `nums` exceed `m_i` -> must return `-1` for that query.",
        "`m_i = 0` when `0` is in `nums`: `0 <= 0` holds, so `0 ^ x_i = x_i` is returned.",
      ],
      interviewTips: [
        "Mention the online variant too: augmenting every Binary Trie node with `minInSubtree` avoids offline sorting while keeping `O(30)` query time.",
        "Verify bit range (`10^9 < 2^30`, `2^31 - 1` needs bit `30`) so high bits are never truncated.",
      ],
      relatedProblemIds: [
        "maximum-xor-of-two-numbers-in-an-array",
        "trie-implementation-and-operations",
        "trie-implementation-and-advanced-operations",
      ],
    },
  },
  {
    id: "reverse-every-word-in-a-string",
    sequenceNumber: 443,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--medium-problems",
    topicTitle: "Medium Problems",
    title: "Reverse every word in a string",
    difficulty: "Core",
    topicTags: ["Strings"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-every-word-in-a-string",
      leetcodeUrl: "https://leetcode.com/problems/reverse-words-in-a-string/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/reverse-every-word-in-a-string",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s` consisting of English letters, digits, and space characters `' '`, return a new string with the order of words reversed. Leading spaces, trailing spaces, and extra consecutive spaces between words must be collapsed so words in the output are separated by a single space.",
      inputFormat: "A string `s` containing at least one non-space word.",
      outputFormat:
        "Return a string with the words in reverse order, joined by a single `' '` and with no leading or trailing spaces.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s contains uppercase/lowercase English letters, digits, and ' '",
        "s contains at least one word",
      ],
      examples: [
        {
          input: 's = "welcome to the jungle"',
          output: '"jungle the to welcome"',
          explanation: "Reversing the four space-separated words produces \"jungle the to welcome\".",
        },
        {
          input: 's = " amazing coding skills "',
          output: '"skills coding amazing"',
          explanation:
            "Leading, trailing, and multiple internal spaces are stripped so only single spaces separate the reversed words.",
        },
      ],
      starterSignatureNote:
        "C++: `string reverseWords(string s)` | Java: `public String reverseWords(String s)`.",
    },
    bruteForce: {
      label: "Tokenize Words into List and Reverse",
      intuition: {
        thinking:
          "Splitting the string into clean word tokens first separates whitespace normalization from word-order reversal.",
        coreIdea:
          "Scan `s` from left to right skipping `' '` characters, extract each contiguous non-space token into a list/vector `words`, and concatenate `words` from back to front separated by single spaces.",
        whyItWorks:
          "Explicitly extracting non-space runs naturally discards leading, trailing, and duplicate internal spaces, and iterating `words` in reverse builds the exact output.",
      },
      visual: {
        title: 'Token List Extraction on " amazing coding skills "',
        caption: "Collect non-space tokens into an auxiliary list and join from back to front.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: '"amazing"', highlight: "dim" },
            { index: "1", value: '"coding"', highlight: "warn" },
            { index: "2", value: '"skills"', highlight: "success" },
          ],
          pointers: [
            { label: "emit 1st", cellIndex: 2, color: "success" },
            { label: "emit 2nd", cellIndex: 1, color: "warn" },
          ],
        },
        components: [
          {
            label: "Whitespace-Skipping Tokenizer",
            desc: "Advances past `' '` runs and pushes each non-empty word into `words`.",
          },
          {
            label: "Reverse Joiner",
            desc: "Iterates `words` backward and inserts `' '` only between consecutive output words.",
          },
        ],
        walkthroughSteps: [
          'Scan `" amazing coding skills "`: skip leading space, collect `"amazing"`, `"coding"`, `"skills"`.',
          'Iterate `words` from index `2` down to `0`.',
          'Append `"skills"`, `" "`, `"coding"`, `" "`, `"amazing"`.',
          'Return `"skills coding amazing"`.',
        ],
      },
      algorithm: {
        steps: [
          "Scan `s` with index `i`: skip spaces, record word `[start, end)`, and push `s[start..end)` to `words`.",
          "Initialize an empty result buffer `res`.",
          "Loop `k` from `words.size() - 1` down to `0`: append `words[k]` and a single `' '` if `k > 0`.",
          "Return `res`.",
        ],
        pseudocode: `function reverseWords(s):
    words = []
    i = 0
    while i < len(s):
        while i < len(s) and s[i] == ' ': i += 1
        if i == len(s): break
        j = i
        while j < len(s) and s[j] != ' ': j += 1
        words.append(s[i..j))
        i = j
    return join(reversed(words), " ")`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string reverseWords(string s) {
        vector<string> words;
        int n = static_cast<int>(s.size());
        int i = 0;
        while (i < n) {
            while (i < n && s[i] == ' ') ++i;
            if (i == n) break;
            int j = i;
            while (j < n && s[j] != ' ') ++j;
            words.push_back(s.substr(i, j - i));
            i = j;
        }

        string ans;
        for (int k = static_cast<int>(words.size()) - 1; k >= 0; --k) {
            ans += words[k];
            if (k > 0) ans.push_back(' ');
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String reverseWords(String s) {
        List<String> words = new ArrayList<>();
        int n = s.length();
        int i = 0;
        while (i < n) {
            while (i < n && s.charAt(i) == ' ') i++;
            if (i == n) break;
            int j = i;
            while (j < n && s.charAt(j) != ' ') j++;
            words.add(s.substring(i, j));
            i = j;
        }

        StringBuilder sb = new StringBuilder();
        for (int k = words.size() - 1; k >= 0; k--) {
            sb.append(words.get(k));
            if (k > 0) sb.append(' ');
        }
        return sb.toString();
    }
}`,
        lineByLineNotes: [
          "Manual index scanning handles multiple consecutive spaces cleanly without creating empty tokens (unlike naive `split(\" \")`).",
          "Joining from `words.size() - 1` down to `0` avoids reversing the list separately.",
        ],
        equivalenceNote:
          "Both C++ and Java extract identical non-space word lists and join them in reverse order.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each character of `s` is visited at most twice during tokenization and once while building the output string.",
        spaceExplanation:
          "Allocates an auxiliary `words` array/list storing all extracted word substrings (`O(N)`).",
      },
    },
    optimized: {
      label: "Backward Two-Pointer Scan / In-Place Double Reversal",
      intuition: {
        thinking:
          "We do not need an intermediate list of word strings at all. Scanning `s` from right to left lets us identify each word `[start, end]` directly and append it straight to the output—or in C++, where `std::string` is mutable, we can even compact spaces and reverse words in-place in `O(1)` extra space!",
        coreIdea:
          "In C++, perform in-place space compaction (`O(1)` auxiliary space) followed by reversing the whole string and then reversing each individual word. In Java (where `String` is immutable), use a backward two-pointer scan (`end` skips spaces, `start` finds the word boundary) and append directly into `StringBuilder` without creating intermediate word objects or arrays.",
        whyItWorks:
          "Reversing the entire compacted string flips word order into reverse while flipping each word's characters; reversing each word back restores character order. Similarly, scanning backward directly emits words in reversed order in one pass.",
        bruteForceBottleneck:
          "Allocates an auxiliary `vector<string>` / `List<String>` holding every word slice before building the answer.",
        eliminatedWork:
          "Eliminates intermediate token list and per-word substring allocations completely (`O(1)` extra space in C++, single output buffer in Java).",
        techniqueUsed: "In-Place Double Reversal (C++) / Backward Two-Pointer Streaming (Java)",
        comparisonWithBruteForce:
          "Reduces auxiliary heap allocations from `O(W)` word objects down to `O(1)` extra space in C++ and minimal single-buffer streaming in Java.",
      },
      visual: {
        title: 'In-Place Double Reversal on " amazing coding skills "',
        caption: "Compact spaces -> reverse whole string -> reverse each word to restore letters.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Compact Spaces In-Place",
              statusNote: "Strip leading/trailing & duplicate spaces",
              cells: [
                { label: '"amazing coding skills"', highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 2: Reverse Whole String",
              statusNote: "Word positions reversed; characters mirrored",
              cells: [
                { label: '"slliks gnidoc gnizama"', highlight: "warn" },
              ],
            },
            {
              stepTitle: "Step 3: Reverse Each Word",
              statusNote: "Restore character order per word",
              cells: [
                { label: '"skills"', highlight: "success" },
                { label: '"coding"', highlight: "success" },
                { label: '"amazing"', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "In-Place Read/Write Pointers (C++)",
            desc: "Compacts non-space runs separated by single spaces directly inside `s` and resizes `s`.",
          },
          {
            label: "Backward Two-Pointer Stream (Java)",
            desc: "Scans from `n - 1` down to `0` and slices/appends directly into a single `StringBuilder`.",
          },
        ],
        walkthroughSteps: [
          'Compact `" amazing coding skills "` -> `"amazing coding skills"` (length 21).',
          'Reverse entire string -> `"slliks gnidoc gnizama"`.',
          'Reverse word 1 (`"slliks"` -> `"skills"`), word 2 (`"gnidoc"` -> `"coding"`), word 3 (`"gnizama"` -> `"amazing"`).',
          'Result is `"skills coding amazing"`.',
        ],
      },
      algorithm: {
        steps: [
          "Read-write compaction: skip spaces with read pointer `r`; when a word starts and `w > 0`, write `' '`; copy non-space characters to `s[w++]`.",
          "Resize `s` to `w` and reverse the entire range `s[0..w-1]`.",
          "Walk through `s` with `[start, end)` boundaries for each space-delimited word and reverse `s[start..end-1]`.",
          "Return `s` (in Java, scan backward with two pointers directly into `StringBuilder`).",
        ],
        pseudocode: `function reverseWords(s):
    // In-place compaction + double reversal
    compactSpacesInPlace(s)
    reverse(s, 0, len(s) - 1)
    start = 0
    for end from 0 to len(s):
        if end == len(s) or s[end] == ' ':
            reverse(s, start, end - 1)
            start = end + 1
    return s`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
public:
    string reverseWords(string s) {
        int n = static_cast<int>(s.size());
        int w = 0, r = 0;

        // Compact spaces in-place so words are separated by single spaces
        while (r < n) {
            while (r < n && s[r] == ' ') ++r;
            if (r == n) break;
            if (w > 0) s[w++] = ' ';
            while (r < n && s[r] != ' ') {
                s[w++] = s[r++];
            }
        }
        s.resize(w);

        reverse(s.begin(), s.end());
        int start = 0;
        for (int end = 0; end <= w; ++end) {
            if (end == w || s[end] == ' ') {
                reverse(s.begin() + start, s.begin() + end);
                start = end + 1;
            }
        }
        return s;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String reverseWords(String s) {
        StringBuilder sb = new StringBuilder();
        int i = s.length() - 1;

        while (i >= 0) {
            while (i >= 0 && s.charAt(i) == ' ') i--;
            if (i < 0) break;
            int j = i;
            while (j >= 0 && s.charAt(j) != ' ') j--;
            if (sb.length() > 0) sb.append(' ');
            sb.append(s, j + 1, i + 1);
            i = j - 1;
        }
        return sb.toString();
    }
}`,
        lineByLineNotes: [
          "C++ accepts `s` by value (`string s`) and mutates that local buffer in-place, achieving true `O(1)` auxiliary space.",
          "Java uses `StringBuilder.append(CharSequence, start, end)` to copy characters directly from `s` without creating temporary substring objects.",
        ],
        equivalenceNote:
          "C++ performs `O(1)` extra-space in-place double reversal, while Java streams words backward into a single `StringBuilder` since Java `String` is immutable.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) aux in C++ / O(N) in Java",
        timeExplanation:
          "Compaction and double reversal in C++ (and backward two-pointer streaming in Java) each touch every character a constant number of times.",
        spaceExplanation:
          "C++ modifies its `string s` parameter in-place with `O(1)` extra space; Java requires `O(N)` space for the immutable output string.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Token List + Reverse Join",
          optimized: "In-Place Double Reversal / Backward Two-Pointer Stream",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) (extra token list)",
          optimized: "O(1) aux in C++ / O(N) output in Java",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple tokenization and easy debugging.",
          optimized: "Zero auxiliary word list; true O(1) extra space in mutable-string languages.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(W) separate string objects on the heap.",
          optimized: "In-place pointer compaction requires slightly more careful index handling.",
        },
      ],
      preferableReason:
        "Eliminates intermediate token allocations and achieves optimal `O(1)` auxiliary space in C++ (a classic string-manipulation interview expectation).",
      tradeoffNote:
        "In Java or Python where strings are immutable, backward two-pointer scanning into a single builder matches `O(N)` output space without creating a `String[]` split array.",
    },
    takeaways: {
      keyConcept:
        "Reversing the entire normalized string then reversing each individual word reverses word order in `O(1)` auxiliary space.",
      algorithmicPattern: "Two-Pointer In-Place String Compaction & Reversal",
      commonMistakes: [
        "Using `split(\" \")` without filtering empty tokens when multiple consecutive spaces or leading/trailing spaces exist.",
        "Leaving an extra trailing `' '` at the end of the compacted or joined output.",
      ],
      edgeCases: [
        "Leading and trailing spaces with single word `\"   hello   \"`: must return `\"hello\"`.",
        "Multiple spaces between words `\"a   b\"`: must collapse to `\"b a\"`.",
      ],
      interviewTips: [
        "Ask if the language has mutable strings (C++ `std::string`) to highlight the `O(1)` auxiliary space in-place double-reversal technique.",
        "Explicitly verify the final word reversal (`end == w`) so the last word is never left reversed.",
      ],
      relatedProblemIds: [
        "minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
        "count-and-say",
        "shortest-palindrome",
      ],
    },
  },
  {
    id: "minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
    sequenceNumber: 444,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--medium-problems",
    topicTitle: "Medium Problems",
    title: "Minimum number of bracket reversals to make an expression balanced",
    difficulty: "Core",
    topicTags: ["Strings", "Stack & Queues"],
    patternTags: ["Parentheses Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
      leetcodeUrl: "https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a string `s` consisting solely of `'('` and `')'`, compute the minimum number of bracket reversals (flipping `'('` to `')'` or `')'` to `'('`) needed to make `s` a balanced parentheses expression. If `s` cannot be balanced regardless of reversals, return `-1`.",
      inputFormat: "A string `s` of `'('` and `')'` characters.",
      outputFormat:
        "Return an integer denoting the minimum number of reversals required, or `-1` if impossible.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s[i] is either '(' or ')'",
      ],
      examples: [
        {
          input: 's = ")(())((("',
          output: "3",
          explanation:
            "After cancelling balanced inner \"(())\", remaining unmatched brackets are \")(((\". Flipping the leading ')' and two '(' produces \"((())())\" in 3 reversals.",
        },
        {
          input: 's = "(()((()(())(("',
          output: "-1",
          explanation:
            "Length is 13 (odd), so brackets can never pair evenly into a balanced expression.",
        },
      ],
      starterSignatureNote:
        "C++: `int countRev(string s)` | Java: `public int countRev(String s)`.",
    },
    bruteForce: {
      label: "Explicit Stack Cancellation + Remaining Pair Formula",
      intuition: {
        thinking:
          "Any already-balanced pair `'()'` inside `s` requires zero reversals and can be cancelled away using a stack. Once every valid `'()'` pair is removed, the remaining stack must consist of `close` leading `')'` brackets followed by `open` trailing `'('` brackets.",
        coreIdea:
          "If `s.length` is odd, return `-1`. Otherwise push characters onto a stack, popping whenever `')'` meets `'('` on top. Count remaining `'('` (`open`) and `')'` (`close`) in the stack and return `(open + 1) / 2 + (close + 1) / 2`.",
        whyItWorks:
          "Adjacent identical brackets like `'(('` or `'))'` fix in 1 reversal (`ceil(open/2)` and `ceil(close/2)`), and if both `open` and `close` are odd, the single leftover `')('` takes 2 reversals—which `(open + 1) / 2 + (close + 1) / 2` naturally equals.",
      },
      visual: {
        title: 'Stack Cancellation on ")(())((("',
        caption: 'Balanced "(())" cancels out, leaving 1 unmatched ")" and 3 unmatched "(" -> ceil(1/2) + ceil(3/2) = 3.',
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "')' (bottom)", highlight: true },
            { label: "'('", highlight: true },
            { label: "'('", highlight: true },
            { label: "'(' (top)", highlight: true },
          ],
          frontLabel: "1 closing + 3 opening unmatched",
        },
        components: [
          {
            label: "Cancellation Stack",
            desc: "Pops `'('` whenever a matching `')'` arrives, stripping all already-valid pairs.",
          },
          {
            label: "Ceiling Halves Formula",
            desc: "Pairs remaining `')'` among themselves (`ceil(close/2)`) and `'('` among themselves (`ceil(open/2)`).",
          },
        ],
        walkthroughSteps: [
          'Check length `8` is even (if odd, return `-1`).',
          'Scan `")(())((("`: index 0 `)` stays; `(`, `(`, `)`, `)` cancel out; trailing `(((` stay on stack.',
          'Stack holds `")((("`, so `close = 1`, `open = 3`.',
          'Compute `(3 + 1) / 2 + (1 + 1) / 2 = 2 + 1 = 3`.',
        ],
      },
      algorithm: {
        steps: [
          "If `s.length() % 2 != 0`, return `-1` immediately.",
          "Initialize an empty stack `st`.",
          "For each `ch` in `s`: if `ch == '('`, push `'('`; else if `st` is non-empty and `st.top() == '('`, pop; else push `')'`.",
          "Count `open` (`'('`) and `close` (`')'`) left in `st`.",
          "Return `(open + 1) / 2 + (close + 1) / 2`.",
        ],
        pseudocode: `function countRev(s):
    if len(s) % 2 != 0: return -1
    st = Stack()
    for ch in s:
        if ch == ')' and not st.empty() and st.top() == '(':
            st.pop()
        else:
            st.push(ch)
    open = count('(' in st)
    close = len(st) - open
    return (open + 1) / 2 + (close + 1) / 2`,
      },
      code: {
        cpp: `#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    int countRev(string s) {
        if (s.size() % 2 != 0) return -1;
        stack<char> st;
        for (char ch : s) {
            if (ch == ')' && !st.empty() && st.top() == '(') {
                st.pop();
            } else {
                st.push(ch);
            }
        }
        int open = 0, close = 0;
        while (!st.empty()) {
            if (st.top() == '(') ++open;
            else ++close;
            st.pop();
        }
        return (open + 1) / 2 + (close + 1) / 2;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countRev(String s) {
        if (s.length() % 2 != 0) return -1;
        Deque<Character> st = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == ')' && !st.isEmpty() && st.peek() == '(') {
                st.pop();
            } else {
                st.push(ch);
            }
        }
        int open = 0, close = 0;
        while (!st.isEmpty()) {
            if (st.pop() == '(') open++;
            else close++;
        }
        return (open + 1) / 2 + (close + 1) / 2;
    }
}`,
        lineByLineNotes: [
          "Returning `-1` whenever `s.length` is odd guarantees `open + close` is always even.",
          "Integer division `(open + 1) / 2` computes `ceil(open / 2.0)` without floating-point arithmetic.",
        ],
        equivalenceNote:
          "Both C++ and Java cancel valid `'()'` pairs on an explicit stack and evaluate `(open + 1) / 2 + (close + 1) / 2`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each character is pushed and popped from the stack at most once.",
        spaceExplanation:
          "Worst-case input like `\"((((\"` stores all `N` characters on the stack.",
      },
    },
    optimized: {
      label: "O(1)-Space Greedy Open/Close Counters",
      intuition: {
        thinking:
          "After cancellation, the stack always has zero or more `')'` followed by zero or more `'('`, so we never need to remember individual characters on a stack—just two integer counts `open` and `close`!",
        coreIdea:
          "If `s.length` is odd, return `-1`. Scan `s`: on `'('`, increment `open`; on `')'`, if `open > 0` decrement `open` (cancelling a pair), otherwise increment `close`. Finally return `(open + 1) / 2 + (close + 1) / 2`.",
        whyItWorks:
          "`open` tracks the exact number of unmatched `'('` currently on the virtual stack, and `close` counts unmatched `')'` that arrived with no preceding `'('` to match them.",
        bruteForceBottleneck:
          "Maintains an `O(N)` stack structure solely to count two integers (`open` and `close`).",
        eliminatedWork:
          "Replaces the stack with two `O(1)` scalar counters while computing the exact same cancellation counts.",
        techniqueUsed: "Greedy Balance Counter Simulation",
        comparisonWithBruteForce:
          "Preserves `O(N)` linear speed while lowering auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: 'Constant-Space Counter Trace on ")(())((("',
        caption: "Two integers (open, close) mirror the exact stack state in O(1) space.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Index 0: ')'",
              statusNote: "open == 0 -> close = 1",
              cells: [
                { label: "open = 0", highlight: "dim" },
                { label: "close = 1", highlight: "warn" },
              ],
            },
            {
              stepTitle: 'Indices 1..4: "(())"',
              statusNote: "open goes 0 -> 1 -> 2 -> 1 -> 0",
              cells: [
                { label: "open = 0", highlight: "success" },
                { label: "close = 1", highlight: "warn" },
              ],
            },
            {
              stepTitle: 'Indices 5..7: "((("',
              statusNote: "open increments to 3",
              cells: [
                { label: "open = 3", highlight: "accent" },
                { label: "close = 1", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Formula Result",
              statusNote: "(3 + 1)/2 + (1 + 1)/2 = 3",
              cells: [
                { label: "reversals = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Unmatched Open Counter",
            desc: "Increments on `'('` and decrements when a subsequent `')'` cancels it.",
          },
          {
            label: "Unmatched Close Counter",
            desc: "Increments only when `')'` arrives with `open == 0`.",
          },
        ],
        walkthroughSteps: [
          "Return `-1` immediately if `s.length % 2 != 0`.",
          "Scan `)(())(((`: `close` reaches `1` at index 0; `(())` returns `open` to `0`; trailing `(((` yields `open = 3`.",
          "Compute `(open + 1) / 2 + (close + 1) / 2 = 2 + 1 = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "If `s.length() % 2 != 0`, return `-1`.",
          "Initialize `open = 0` and `close = 0`.",
          "For each character `ch` in `s`: if `ch == '('`, `open++`; else if `open > 0`, `open--`; else `close++`.",
          "Return `(open + 1) / 2 + (close + 1) / 2`.",
        ],
        pseudocode: `function countRev(s):
    if len(s) % 2 != 0: return -1
    open = 0; close = 0
    for ch in s:
        if ch == '(': open += 1
        elif open > 0: open -= 1
        else: close += 1
    return (open + 1) / 2 + (close + 1) / 2`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    int countRev(string s) {
        if (s.size() % 2 != 0) return -1;
        int open = 0, close = 0;
        for (char ch : s) {
            if (ch == '(') {
                ++open;
            } else if (open > 0) {
                --open;
            } else {
                ++close;
            }
        }
        return (open + 1) / 2 + (close + 1) / 2;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countRev(String s) {
        if (s.length() % 2 != 0) return -1;
        int open = 0, close = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                open++;
            } else if (open > 0) {
                open--;
            } else {
                close++;
            }
        }
        return (open + 1) / 2 + (close + 1) / 2;
    }
}`,
        lineByLineNotes: [
          "`open` and `close` maintain the exact counts that would remain in the stack without allocating any container.",
          "Works identically whether `open` and `close` are both even or both odd.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same single-pass `O(1)`-space counter update and formula.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single linear scan over `s` with constant work per character.",
        spaceExplanation:
          "Uses only two integer counters `open` and `close`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit Stack Cancellation",
          optimized: "Two-Counter Balance Simulation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Intuitive physical stack cancellation model.",
          optimized: "Zero heap allocations; optimal O(N) time and O(1) space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses O(N) stack space unnecessarily.",
          optimized: "Only applies when there is a single bracket type '(' and ')'.",
        },
      ],
      preferableReason:
        "Replacing the explicit stack with `open` and `close` counters preserves clarity while cutting auxiliary memory to `O(1)`.",
      tradeoffNote:
        "Note the distinction from LeetCode 921 (Minimum Add to Make Parentheses Valid, which inserts brackets rather than reversing them and yields `open + close` rather than `ceil(open/2) + ceil(close/2)`).",
    },
    takeaways: {
      keyConcept:
        "After cancelling balanced `'()'` pairs, `close` unmatched `')'` and `open` unmatched `'('` require `ceil(close/2) + ceil(open/2)` reversals.",
      algorithmicPattern: "Greedy Parentheses Balance Counting",
      commonMistakes: [
        "Returning `(open + close) / 2` instead of `(open + 1) / 2 + (close + 1) / 2`, which undercounts `\")(\"` (needs 2 reversals, not 1).",
        "Forgetting to return `-1` when `s.length` is odd.",
      ],
      edgeCases: [
        "Already balanced expression `\"((())())\"`: `open = 0, close = 0` -> returns `0`.",
        "Odd-length string: immediately returns `-1`.",
      ],
      interviewTips: [
        "Demonstrate the `\")(\"` case (`open = 1, close = 1` -> 2 reversals) to justify why `ceil` must be taken separately on `open` and `close`.",
        "Always check whether the prompt allows insertions (never `-1`) vs reversals (odd length is `-1`).",
      ],
      relatedProblemIds: [
        "reverse-every-word-in-a-string",
        "count-and-say",
      ],
    },
  },
  {
    id: "count-and-say",
    sequenceNumber: 445,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--medium-problems",
    topicTitle: "Medium Problems",
    title: "Count and say",
    difficulty: "Core",
    topicTags: ["Strings"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-and-say",
      leetcodeUrl: "https://leetcode.com/problems/count-and-say/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/count-and-say",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "The count-and-say sequence starts with `countAndSay(1) = \"1\"`, and each subsequent term `countAndSay(n)` (`n > 1`) is the run-length encoding of `countAndSay(n - 1)` formed by reading consecutive identical digits as `<count><digit>`. Given `n`, return the `n`-th term.",
      inputFormat: "A positive integer `n` (`1 <= n <= 30`).",
      outputFormat: "Return the `n`-th term of the count-and-say sequence as a string.",
      constraints: [
        "1 <= n <= 30",
      ],
      examples: [
        {
          input: "n = 4",
          output: '"1211"',
          explanation:
            'Term 1: "1" -> Term 2: "11" (one 1) -> Term 3: "21" (two 1s) -> Term 4: "1211" (one 2, one 1).',
        },
        {
          input: "n = 1",
          output: '"1"',
          explanation: "Base case of the sequence.",
        },
      ],
      starterSignatureNote:
        "C++: `string countAndSay(int n)` | Java: `public String countAndSay(int n)`.",
    },
    bruteForce: {
      label: "Top-Down Recursive Run-Length Encoding",
      intuition: {
        thinking:
          "Since the problem defines `countAndSay(n)` directly in terms of `countAndSay(n - 1)`, a direct recursive implementation computes `prev = countAndSay(n - 1)` and walks `prev` to group contiguous equal digits.",
        coreIdea:
          "Base case `n == 1` returns `\"1\"`. Otherwise recurse to obtain `prev = countAndSay(n - 1)` and run-length encode consecutive equal digit runs into a new string.",
        whyItWorks:
          "Each recursive frame produces the exact `(k - 1)`-th term required to encode the `k`-th term.",
      },
      visual: {
        title: "Recursive Call Chain for countAndSay(4)",
        caption: "Base case '1' unwinds upward through run-length encoding steps to '1211'.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "n = 1 (base)",
              statusNote: "Returns '1'",
              cells: [{ label: '"1"', highlight: "accent" }],
            },
            {
              stepTitle: "n = 2",
              statusNote: "1 copy of '1'",
              cells: [{ label: '"11"', highlight: "success" }],
            },
            {
              stepTitle: "n = 3",
              statusNote: "2 copies of '1'",
              cells: [{ label: '"21"', highlight: "warn" }],
            },
            {
              stepTitle: "n = 4",
              statusNote: "1 copy of '2', then 1 copy of '1'",
              cells: [{ label: '"1211"', highlight: "accent" }],
            },
          ],
        },
        components: [
          {
            label: "Recursive Chain",
            desc: "Descends `n` stack frames down to base case `n = 1`.",
          },
          {
            label: "Run-Length Encoder",
            desc: "Counts identical consecutive digits `(i..j-1)` and appends `to_string(j - i) + prev[i]`.",
          },
        ],
        walkthroughSteps: [
          'Recurse down to `n = 1`, returning `"1"`.',
          "At `n = 2`, group `\"1\"` -> count `1` of `'1'` -> `\"11\"`.",
          "At `n = 3`, group `\"11\"` -> count `2` of `'1'` -> `\"21\"`.",
          'At `n = 4`, group `"2"` (`"12"`) and `"1"` (`"11"`) -> `"1211"`.',
        ],
      },
      algorithm: {
        steps: [
          "If `n == 1`, return `\"1\"`.",
          "Recursively compute `prev = countAndSay(n - 1)`.",
          "Scan `prev` with index `i`; advance `j` while `prev[j] == prev[i]`, append `(j - i)` followed by `prev[i]`, and set `i = j`.",
          "Return the encoded string.",
        ],
        pseudocode: `function countAndSay(n):
    if n == 1: return "1"
    prev = countAndSay(n - 1)
    res = ""
    i = 0
    while i < len(prev):
        j = i
        while j < len(prev) and prev[j] == prev[i]: j += 1
        res += str(j - i) + prev[i]
        i = j
    return res`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string countAndSay(int n) {
        if (n == 1) return "1";
        string prev = countAndSay(n - 1);
        string res;
        int len = static_cast<int>(prev.size());
        int i = 0;
        while (i < len) {
            int j = i;
            while (j < len && prev[j] == prev[i]) ++j;
            res += to_string(j - i);
            res.push_back(prev[i]);
            i = j;
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String countAndSay(int n) {
        if (n == 1) return "1";
        String prev = countAndSay(n - 1);
        StringBuilder sb = new StringBuilder();
        int len = prev.length();
        int i = 0;
        while (i < len) {
            int j = i;
            while (j < len && prev.charAt(j) == prev.charAt(i)) j++;
            sb.append(j - i).append(prev.charAt(i));
            i = j;
        }
        return sb.toString();
    }
}`,
        lineByLineNotes: [
          "Holding `prev` across all `n` active recursion frames keeps `O(n)` call-stack frames alive simultaneously.",
          "Using `to_string(j - i)` handles any run length safely, though in Conway's look-and-say sequence starting at `\"1\"`, run lengths never exceed `3`.",
        ],
        equivalenceNote:
          "Both C++ and Java recurse down to `n == 1` and run-length encode each previous term.",
      },
      complexity: {
        time: "O(N * L_N)",
        space: "O(N + L_N)",
        timeExplanation:
          "Each of the `n - 1` encoding steps scans its string linearly; term length `L_k` grows exponentially (~`1.3035^k`, ~`4,462` chars at `n = 30`).",
        spaceExplanation:
          "Maintains `n` recursion frames alongside intermediate strings totaling `O(L_N)`.",
      },
    },
    optimized: {
      label: "Iterative Bottom-Up Run-Length Encoding",
      intuition: {
        thinking:
          "Each term only depends on the immediately preceding term, so recursion is unnecessary. Starting from `curr = \"1\"` and transforming `curr -> next` iteratively `n - 1` times eliminates call-stack overhead and frees older terms immediately.",
        coreIdea:
          "Start with `curr = \"1\"`. Repeat `n - 1` times: build `next` by scanning runs of identical characters in `curr`, appending `<count><digit>`, and then swap/assign `curr = move(next)`.",
        whyItWorks:
          "Forward iteration follows the exact dependency chain `1 -> 2 -> ... -> n` while holding only two strings (`curr` and `next`) at any instant.",
        bruteForceBottleneck:
          "Keeps `n` recursive frames and intermediate strings simultaneously on the call stack.",
        eliminatedWork:
          "Removes recursion stack frames and pre-reserves buffer capacity for `next`, retaining only the current and next strings.",
        techniqueUsed: "Iterative State Transition + Run-Length Encoding",
        comparisonWithBruteForce:
          "Eliminates recursion overhead and drops auxiliary call-stack space from `O(n + sum(L_k))` to just the active buffer `O(L_N)`.",
      },
      visual: {
        title: "Iterative Buffer Transitions for n = 4",
        caption: "Only two buffers (curr and next) exist during each step.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Iter 0 (start)",
              statusNote: "curr = '1'",
              cells: [{ label: '"1"', highlight: "accent" }],
            },
            {
              stepTitle: "Iter 1",
              statusNote: "curr -> '11'",
              cells: [{ label: '"11"', highlight: "success" }],
            },
            {
              stepTitle: "Iter 2",
              statusNote: "curr -> '21'",
              cells: [{ label: '"21"', highlight: "warn" }],
            },
            {
              stepTitle: "Iter 3",
              statusNote: "curr -> '1211'",
              cells: [{ label: '"1211"', highlight: "accent" }],
            },
          ],
        },
        components: [
          {
            label: "Active String Buffer",
            desc: "Starts at `\"1\"` and is replaced by `next` at the end of each iteration.",
          },
          {
            label: "Two-Pointer Run Counter",
            desc: "Counts identical consecutive digits in `O(curr.length)` per step.",
          },
        ],
        walkthroughSteps: [
          "Initialize `curr = \"1\"`.",
          "Loop `step` from `2` to `n`: scan runs of equal characters in `curr`, appending count and character to `next`.",
          "Replace `curr` with `next` (`move(next)` in C++, `sb.toString()` in Java) and return `curr`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `curr = \"1\"`.",
          "Repeat `n - 1` times: create an empty buffer `next`.",
          "Scan `curr` with two pointers `i` and `j` (advancing `j` while `curr[j] == curr[i]`), append `j - i` and `curr[i]` to `next`, and set `i = j`.",
          "Assign `curr = next` and after the outer loop return `curr`.",
        ],
        pseudocode: `function countAndSay(n):
    curr = "1"
    for step from 2 to n:
        next = ""
        i = 0
        while i < len(curr):
            j = i
            while j < len(curr) and curr[j] == curr[i]: j += 1
            next += str(j - i) + curr[i]
            i = j
        curr = next
    return curr`,
      },
      code: {
        cpp: `#include <string>
#include <utility>
using namespace std;

class Solution {
public:
    string countAndSay(int n) {
        string curr = "1";
        for (int step = 2; step <= n; ++step) {
            string next;
            next.reserve(curr.size() * 2);
            int len = static_cast<int>(curr.size());
            int i = 0;
            while (i < len) {
                int j = i;
                while (j < len && curr[j] == curr[i]) ++j;
                next += to_string(j - i);
                next.push_back(curr[i]);
                i = j;
            }
            curr = std::move(next);
        }
        return curr;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String countAndSay(int n) {
        String curr = "1";
        for (int step = 2; step <= n; step++) {
            StringBuilder next = new StringBuilder(curr.length() * 2);
            int len = curr.length();
            int i = 0;
            while (i < len) {
                int j = i;
                while (j < len && curr.charAt(j) == curr.charAt(i)) j++;
                next.append(j - i).append(curr.charAt(i));
                i = j;
            }
            curr = next.toString();
        }
        return curr;
    }
}`,
        lineByLineNotes: [
          "Pre-reserving `curr.size() * 2` avoids repeated buffer reallocations during each step.",
          "`curr = move(next)` transfers ownership in `O(1)` without copying characters.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the same iterative two-pointer run-length encoding loop `n - 1` times.",
      },
      complexity: {
        time: "O(sum(L_k)) = O(1.3035^N)",
        space: "O(L_N)",
        timeExplanation:
          "Total work sums the lengths of terms `1..n`; Conway's constant `~1.303577` governs asymptotic string growth (`L_30 = 4,462`).",
        spaceExplanation:
          "Only `curr` and `next` buffers are live at once (`O(L_N)` space, zero recursion stack).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-Down Recursion",
          optimized: "Iterative Bottom-Up Simulation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * L_N)",
          optimized: "O(sum(L_k)) (~1.3035^N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + L_N)",
          optimized: "O(L_N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct mirror of the recurrence relation.",
          optimized: "Zero call-stack overhead; pre-allocated buffers avoid reallocations.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Keeps N stack frames alive simultaneously.",
          optimized: "Exponential output length inherently limits N (bounded at 30 here).",
        },
      ],
      preferableReason:
        "Iterative bottom-up simulation avoids recursion stack frames and minimizes allocations while generating each term cleanly.",
      tradeoffNote:
        "Because every digit in the output must actually be produced, `Omega(L_N)` time and space is information-theoretically optimal.",
    },
    takeaways: {
      keyConcept:
        "Each term is the exact run-length encoding of the previous term, computed iteratively with a two-pointer group scan.",
      algorithmicPattern: "Iterative Run-Length Encoding Simulation",
      commonMistakes: [
        "Appending global digit frequencies instead of contiguous consecutive runs (e.g., reading `\"1211\"` as `'31'` instead of `'111221'`).",
        "Using `char('0' + count)` blindly without considering general multi-digit counts (though for seed `'1'`, counts are always `<= 3`).",
      ],
      edgeCases: [
        "`n = 1`: loop does not execute; returns `\"1\"`.",
        "`n = 30`: output string has length `4,462`, so `StringBuilder` / `reserve` keeps concatenation linear.",
      ],
      interviewTips: [
        "Mention Conway's constant (`~1.3035`) and the remarkable property that no digit larger than `'3'` ever appears in the standard sequence.",
        "Walk through `n = 1 -> 4` on the whiteboard to verify your run-boundary loop handles the final run cleanly.",
      ],
      relatedProblemIds: [
        "reverse-every-word-in-a-string",
        "minimum-number-of-bracket-reversals-to-make-an-expression-balanced",
      ],
    },
  },
  {
    id: "rabin-karp-algorithm",
    sequenceNumber: 446,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--advanced-problems-(less-asked)",
    topicTitle: "Advanced Problems (Less asked)",
    title: "Rabin Karp Algorithm",
    difficulty: "Pro",
    topicTags: ["Strings"],
    patternTags: ["String Matching / Rolling Hash"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rabin-karp-algorithm",
      leetcodeUrl: "https://leetcode.com/problems/repeated-string-match/discuss/416144/Rabin-Karp-algorithm-C%2B%2B-implementation",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a pattern string `pat` and a text string `txt`, return a list of all 0-based starting indices in `txt` where `pat` occurs as a substring (in ascending order), or an empty list if `pat` does not appear.",
      inputFormat:
        "Two strings: `pat` (the pattern to find) and `txt` (the text to search).",
      outputFormat:
        "Return a vector/list of 0-based starting indices of every match of `pat` in `txt`.",
      constraints: [
        "1 <= txt.length, pat.length <= 5 * 10^4",
        "Strings contain standard ASCII characters",
      ],
      examples: [
        {
          input: 'pat = "abc", txt = "ababcabcababc"',
          output: "[2, 5, 10]",
          explanation:
            'Substring "abc" appears at 0-based indices 2, 5, and 10 in "ababcabcababc".',
        },
        {
          input: 'pat = "ll", txt = "hello"',
          output: "[2]",
          explanation: '"ll" starts at index 2 in "hello".',
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> search(string pat, string txt)` | Java: `public List<Integer> search(String pat, String txt)`.",
    },
    bruteForce: {
      label: "Naive Sliding-Window Character Comparison",
      intuition: {
        thinking:
          "Every occurrence of `pat` of length `M` inside `txt` of length `N` must start at some alignment index `i` in `0 .. N - M`. Simply testing character equality from `j = 0` to `M - 1` at every alignment `i` finds all matches.",
        coreIdea:
          "If `M > N`, return empty. Otherwise for each `i` from `0` to `N - M`, compare `txt[i + j]` with `pat[j]` breaking on the first mismatch; if `j == M`, record `i`.",
        whyItWorks:
          "Exhaustively tests every valid starting index `i` in ascending order, guaranteeing completeness including overlapping occurrences.",
      },
      visual: {
        title: 'Naive Sliding Window for pat = "abc" on txt = "ababcabcababc"',
        caption: "Shifts one position right after each mismatch or match, re-comparing from index 0 of pat.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "warn" },
            { index: "1", value: "b", highlight: "warn" },
            { index: "2", value: "a", highlight: "success" },
            { index: "3", value: "b", highlight: "success" },
            { index: "4", value: "c", highlight: "success" },
            { index: "5", value: "a", highlight: "accent" },
            { index: "6", value: "b", highlight: "accent" },
            { index: "7", value: "c", highlight: "accent" },
          ],
          pointers: [
            { label: "i=0 mismatch at 2", cellIndex: 0, color: "warn" },
            { label: "i=2 match", cellIndex: 2, color: "success" },
          ],
        },
        components: [
          {
            label: "Alignment Index i",
            desc: "Advances `0 .. N - M` across `txt`.",
          },
          {
            label: "Inner Character Check",
            desc: "Re-compares up to `M` characters from scratch at each `i`, degrading to `O(N * M)` on repetitive text.",
          },
        ],
        walkthroughSteps: [
          'At `i = 0`: `a==a`, `b==b`, `a!=c` -> mismatch.',
          'At `i = 1`: `b!=a` -> mismatch.',
          'At `i = 2`: `a==a, b==b, c==c` -> record index `2`.',
          'Continue through `i = 10` -> record `5` and `10`, returning `[2, 5, 10]`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `m = pat.length`, `n = txt.length`; if `m > n`, return empty list.",
          "Loop `i` from `0` to `n - m`.",
          "Check `j = 0..m-1` comparing `txt[i + j] == pat[j]`; if all match, append `i`.",
          "Return collected match indices.",
        ],
        pseudocode: `function search(pat, txt):
    m = len(pat); n = len(txt)
    res = []
    for i from 0 to n - m:
        j = 0
        while j < m and txt[i + j] == pat[j]: j += 1
        if j == m: res.append(i)
    return res`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> search(string pat, string txt) {
        int m = static_cast<int>(pat.size());
        int n = static_cast<int>(txt.size());
        vector<int> res;
        if (m > n) return res;

        for (int i = 0; i <= n - m; ++i) {
            int j = 0;
            while (j < m && txt[i + j] == pat[j]) {
                ++j;
            }
            if (j == m) res.push_back(i);
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> search(String pat, String txt) {
        int m = pat.length();
        int n = txt.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m && txt.charAt(i + j) == pat.charAt(j)) {
                j++;
            }
            if (j == m) res.add(i);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Notice the parameter order matches the problem's starter code: `(pat, txt)`.",
          "Early return when `m > n` prevents unsigned/negative loop boundary bugs.",
        ],
        equivalenceNote:
          "Both C++ and Java check every alignment `0..n-m` sequentially and emit matching starting indices.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(1) auxiliary",
        timeExplanation:
          "On adversarial inputs like `txt = \"aaa...a\"` and `pat = \"aaa...b\"`, every alignment compares `M` characters (`~2.5 * 10^9` ops for `N = M = 5 * 10^4`).",
        spaceExplanation:
          "Uses only `O(1)` extra space beyond the output match list.",
      },
    },
    optimized: {
      label: "Rabin-Karp Rolling Polynomial Hash",
      intuition: {
        thinking:
          "Instead of re-comparing all `M` characters at every shift `i -> i + 1`, we can treat each length-`M` window as a base-`B` number modulo a large prime `MOD`. Shifting the window right by 1 character drops the leftmost digit `txt[i] * B^(M-1)`, multiplies by `B`, and adds `txt[i + M]` in `O(1)` time!",
        coreIdea:
          "Compute `patHash` and initial `winHash` for `txt[0..M-1]` using base `B = 256` and prime `MOD = 10^9 + 7` (plus precomputed `h = B^(M-1) % MOD`). Slide across `txt`: whenever `winHash == patHash`, verify characters `txt[i..i+M-1] == pat` to eliminate hash collisions, then roll the hash in `O(1)`.",
        whyItWorks:
          "Polynomial rolling hash preserves exact window equivalence modulo `MOD`; mismatches fail in `O(1)` integer equality, while rare hash collisions are caught by the exact character check.",
        bruteForceBottleneck:
          "Re-reads all `M` characters at every alignment even when the window clearly differs.",
        eliminatedWork:
          "Updates the window fingerprint in `O(1)` per shift so character-by-character verification runs only on hash matches.",
        techniqueUsed: "Rabin-Karp Polynomial Rolling Hash",
        comparisonWithBruteForce:
          "Achieves `O(N + M)` expected time in practice (compared to `O(N * M)` brute force) while maintaining `O(1)` auxiliary space.",
      },
      visual: {
        title: 'Rolling Hash Window Slide for pat = "abc" on txt = "ababcabcababc"',
        caption: "Hash updates in O(1) per shift: winHash = ((winHash - txt[i]*h) * B + txt[i+M]) % MOD.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0: window "aba"',
              statusNote: "hash('aba') != hash('abc') -> skip verify",
              cells: [
                { label: "a b a", highlight: "dim" },
                { label: "pat: a b c", highlight: "accent" },
              ],
            },
            {
              stepTitle: 'i = 1: roll -a, +b -> "bab"',
              statusNote: "hash('bab') != hash('abc') -> O(1) skip",
              cells: [
                { label: "b a b", highlight: "dim" },
              ],
            },
            {
              stepTitle: 'i = 2: roll -b, +c -> "abc"',
              statusNote: "hash('abc') == hash('abc') -> verify & record 2",
              cells: [
                { label: "a b c", highlight: "success" },
                { label: "match @ 2", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Highest-Power Weight h",
            desc: "`h = B^(M - 1) mod MOD` removes the outgoing leftmost character cleanly.",
          },
          {
            label: "Spurious-Hit Verification",
            desc: "Confirms exact character match only when `winHash == patHash`, guaranteeing 100% accuracy.",
          },
        ],
        walkthroughSteps: [
          "Precompute `h = 256^(M - 1) % MOD`, `patHash`, and initial `winHash` on `txt[0..M-1]`.",
          "At `i = 0 ('aba')` and `i = 1 ('bab')`, `winHash != patHash`, so skip in `O(1)`.",
          "At `i = 2 ('abc')`, `winHash == patHash`; verify characters match and push `2`.",
          "Continue rolling through the text to find `5` and `10` -> return `[2, 5, 10]`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `m = pat.length`, `n = txt.length`; if `m > n`, return empty.",
          "Choose `B = 256`, `MOD = 10^9 + 7`. Compute `h = B^(m - 1) % MOD`.",
          "Compute initial hashes `patHash` and `winHash` over indices `0..m-1`.",
          "For `i` from `0` to `n - m`: if `winHash == patHash`, verify `txt[i..i+m-1] == pat` and record `i`.",
          "If `i < n - m`, update `winHash = ((winHash - txt[i] * h) % MOD + MOD) % MOD`, then `(winHash * B + txt[i + m]) % MOD`.",
        ],
        pseudocode: `function search(pat, txt):
    m = len(pat); n = len(txt)
    if m > n: return []
    B = 256; MOD = 1000000007
    h = powMod(B, m - 1, MOD)
    patHash = 0; winHash = 0
    for i from 0 to m - 1:
        patHash = (patHash * B + pat[i]) % MOD
        winHash = (winHash * B + txt[i]) % MOD
    res = []
    for i from 0 to n - m:
        if winHash == patHash and txt[i..i+m) == pat:
            res.append(i)
        if i < n - m:
            winHash = ((winHash - txt[i] * h) % MOD + MOD) % MOD
            winHash = (winHash * B + txt[i + m]) % MOD
    return res`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> search(string pat, string txt) {
        int m = static_cast<int>(pat.size());
        int n = static_cast<int>(txt.size());
        vector<int> res;
        if (m > n) return res;

        constexpr long long BASE = 256;
        constexpr long long MOD = 1000000007LL;

        long long h = 1;
        for (int i = 0; i < m - 1; ++i) {
            h = (h * BASE) % MOD;
        }

        long long patHash = 0, winHash = 0;
        for (int i = 0; i < m; ++i) {
            patHash = (patHash * BASE + static_cast<unsigned char>(pat[i])) % MOD;
            winHash = (winHash * BASE + static_cast<unsigned char>(txt[i])) % MOD;
        }

        for (int i = 0; i <= n - m; ++i) {
            if (winHash == patHash) {
                bool match = true;
                for (int j = 0; j < m; ++j) {
                    if (txt[i + j] != pat[j]) {
                        match = false;
                        break;
                    }
                }
                if (match) res.push_back(i);
            }
            if (i < n - m) {
                long long lead = (static_cast<unsigned char>(txt[i]) * h) % MOD;
                winHash = (winHash - lead + MOD) % MOD;
                winHash = (winHash * BASE + static_cast<unsigned char>(txt[i + m])) % MOD;
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> search(String pat, String txt) {
        int m = pat.length();
        int n = txt.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        final long BASE = 256L;
        final long MOD = 1_000_000_007L;

        long h = 1L;
        for (int i = 0; i < m - 1; i++) {
            h = (h * BASE) % MOD;
        }

        long patHash = 0L, winHash = 0L;
        for (int i = 0; i < m; i++) {
            patHash = (patHash * BASE + pat.charAt(i)) % MOD;
            winHash = (winHash * BASE + txt.charAt(i)) % MOD;
        }

        for (int i = 0; i <= n - m; i++) {
            if (winHash == patHash) {
                boolean match = true;
                for (int j = 0; j < m; j++) {
                    if (txt.charAt(i + j) != pat.charAt(j)) {
                        match = false;
                        break;
                    }
                }
                if (match) res.add(i);
            }
            if (i < n - m) {
                long lead = (txt.charAt(i) * h) % MOD;
                winHash = (winHash - lead + MOD) % MOD;
                winHash = (winHash * BASE + txt.charAt(i + m)) % MOD;
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Adding `MOD` before `% MOD` after subtracting `lead` prevents negative remainder values in C++ and Java.",
          "Casting `char` to `unsigned char` in C++ keeps byte values non-negative for all extended characters.",
        ],
        equivalenceNote:
          "Both implementations compute identical base-256 polynomial hashes modulo `10^9 + 7` and verify matches character-by-character.",
      },
      complexity: {
        time: "O(N + M) average, O(N * M) worst",
        space: "O(1) auxiliary",
        timeExplanation:
          "Computing initial hashes takes `O(M)` and sliding takes `O(N)` with `O(1)` work per step; spurious collisions are negligible (`~10^-9` per window) unless engineered adversarially.",
        spaceExplanation:
          "Uses only constant scalar hash variables beyond the output match list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Naive Sliding Window Comparison",
          optimized: "Rabin-Karp Rolling Hash",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M) average, O(N * M) worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero arithmetic overhead; trivial to write.",
          optimized: "Skips mismatched alignments in O(1); extends easily to multi-pattern or 2D matching.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Re-compares full pattern at every shift on repetitive inputs.",
          optimized: "Single-mod hash has O(N * M) worst case on pathological hash collisions.",
        },
      ],
      preferableReason:
        "Rabin-Karp filters non-matching alignments in `O(1)` using a rolling fingerprint while keeping `O(1)` auxiliary space.",
      tradeoffNote:
        "Double hashing (using two independent prime moduli) makes collisions practically impossible, while KMP / Z-Algorithm guarantee deterministic `O(N + M)` worst-case time.",
    },
    takeaways: {
      keyConcept:
        "A rolling polynomial hash updates a fixed-length window fingerprint in `O(1)` when sliding one character right, followed by exact verification on hash hits.",
      algorithmicPattern: "Rolling Hash (Rabin-Karp String Matching)",
      commonMistakes: [
        "Skipping the character-by-character check when `winHash == patHash`, which introduces false positives on hash collisions.",
        "Forgetting `+ MOD` when subtracting the outgoing high-order term, producing negative hashes.",
      ],
      edgeCases: [
        "`pat.length > txt.length`: must return empty list immediately.",
        "Overlapping matches (`pat = \"aa\", txt = \"aaaa\"`): sliding by `1` correctly yields `[0, 1, 2]`.",
      ],
      interviewTips: [
        "Highlight why Rabin-Karp shines when searching for multiple patterns of the same length simultaneously (or 2D matrix pattern matching).",
        "Always mention double hashing or KMP if asked how to guarantee `O(N + M)` worst-case runtime against adversarial hash-collision tests.",
      ],
      relatedProblemIds: [
        "z-function",
        "kmp-algorithm-or-lps-array",
        "longest-happy-prefix",
      ],
    },
  },
  {
    id: "z-function",
    sequenceNumber: 447,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--advanced-problems-(less-asked)",
    topicTitle: "Advanced Problems (Less asked)",
    title: "Z function",
    difficulty: "Pro",
    topicTags: ["Strings"],
    patternTags: ["String Matching / Rolling Hash"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/z-function",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/z-function",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a text string `text` and a pattern string `pattern`, find and return all 0-based starting indices in `text` where `pattern` occurs as a substring using the Z-function algorithm (in ascending order).",
      inputFormat: "Two strings `text` and `pattern`.",
      outputFormat:
        "Return a vector/list of 0-based starting indices of all occurrences of `pattern` in `text`.",
      constraints: [
        "1 <= text.length, pattern.length <= 5 * 10^4",
      ],
      examples: [
        {
          input: 'text = "xyzabxyzabxyz", pattern = "xyz"',
          output: "[0, 5, 10]",
          explanation: '"xyz" begins at indices 0, 5, and 10 inside "xyzabxyzabxyz".',
        },
        {
          input: 'text = "cabcdab", pattern = "abc"',
          output: "[1]",
          explanation: '"abc" appears once starting at index 1.',
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> search(string text, string pattern)` | Java: `public List<Integer> search(String text, String pattern)`.",
    },
    bruteForce: {
      label: "Naive Z-Value Computation on Concatenated String",
      intuition: {
        thinking:
          "If we concatenate `combined = pattern + '#' + text` (using a separator not present in either string), then any index `i` after the separator whose longest common prefix with `combined` has length `pattern.length` marks a match! Computing that LCP length naively at each index demonstrates the Z-array definition directly.",
        coreIdea:
          "Build `combined = pattern + '\\0' + text` of length `K`. For each index `i` from `m + 1` to `K - 1`, count `z` by comparing `combined[z]` with `combined[i + z]` one character at a time; if `z == pattern.length`, record `i - (m + 1)`.",
        whyItWorks:
          "The null sentinel `'\\0'` guarantees `z` can never exceed `pattern.length`, so `z == m` holds if and only if `text[i - m - 1 .. i - 2]` equals `pattern`.",
      },
      visual: {
        title: 'Direct Prefix Matching on Combined "xyz\\0xyzabxyzabxyz"',
        caption: "Each position after sentinel checks how many characters match the prefix 'xyz'.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "x", highlight: "accent" },
            { index: "1", value: "y", highlight: "accent" },
            { index: "2", value: "z", highlight: "accent" },
            { index: "3", value: "\\0", highlight: "dim" },
            { index: "4", value: "x (z=3)", highlight: "success" },
            { index: "5", value: "y (z=0)" },
            { index: "6", value: "z (z=0)" },
            { index: "7", value: "a (z=0)" },
          ],
          pointers: [{ label: "i=4 -> idx 0", cellIndex: 4, color: "success" }],
        },
        components: [
          {
            label: "Sentinel Boundary",
            desc: "Separates `pattern` and `text` so matches stop strictly at `pattern.length`.",
          },
          {
            label: "Unassisted Prefix Scan",
            desc: "Restarts comparison from `z = 0` at every index `i` without reusing previous match windows.",
          },
        ],
        walkthroughSteps: [
          'Construct `combined = "xyz\\0xyzabxyzabxyz"`.',
          'At `i = 4` (`text` index `0`), compare `combined[0..2]` with `combined[4..6]` -> `z = 3 == m`, push `0`.',
          'At `i = 9` (`text` index `5`) and `i = 14` (`text` index `10`), `z = 3` again -> push `5` and `10`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `m = pattern.length`, `n = text.length`; if `m > n`, return empty list.",
          "Concatenate `combined = pattern + '\\0' + text`.",
          "For `i` from `m + 1` to `combined.length - m`: count `z = 0` while `z < m && combined[z] == combined[i + z]`.",
          "If `z == m`, push `i - (m + 1)` to result.",
        ],
        pseudocode: `function search(text, pattern):
    m = len(pattern); n = len(text)
    if m > n: return []
    comb = pattern + "\\0" + text
    res = []
    for i from m + 1 to len(comb) - m:
        z = 0
        while z < m and comb[z] == comb[i + z]: z += 1
        if z == m: res.append(i - m - 1)
    return res`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> search(string text, string pattern) {
        int m = static_cast<int>(pattern.size());
        int n = static_cast<int>(text.size());
        vector<int> res;
        if (m > n) return res;

        string comb = pattern;
        comb.push_back('\\0');
        comb += text;
        int total = static_cast<int>(comb.size());

        for (int i = m + 1; i <= total - m; ++i) {
            int z = 0;
            while (z < m && comb[z] == comb[i + z]) {
                ++z;
            }
            if (z == m) {
                res.push_back(i - (m + 1));
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> search(String text, String pattern) {
        int m = pattern.length();
        int n = text.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        String comb = pattern + '\\0' + text;
        int total = comb.length();

        for (int i = m + 1; i <= total - m; i++) {
            int z = 0;
            while (z < m && comb.charAt(z) == comb.charAt(i + z)) {
                z++;
            }
            if (z == m) {
                res.add(i - (m + 1));
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Using `'\\0'` as the delimiter avoids colliding with printable characters in `text` or `pattern`.",
          "Notice the parameter order in starter code is `(text, pattern)`—text first, pattern second.",
        ],
        equivalenceNote:
          "Both C++ and Java construct `pattern + '\\0' + text` and test prefix lengths linearly from each offset.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N + M)",
        timeExplanation:
          "Without a Z-box window, repeating `\"aaa...a\"` inputs force up to `M` comparisons at every one of `N` positions.",
        spaceExplanation:
          "Stores the combined string of length `N + M + 1`.",
      },
    },
    optimized: {
      label: "Linear Z-Algorithm with Z-Box [L, R]",
      intuition: {
        thinking:
          "When we already matched a substring `comb[L..R]` equal to the prefix `comb[0..R-L]`, any position `i` inside `[L, R]` shares the exact same characters as position `i - L` near the start of `comb`! Thus we can initialize `Z[i] = min(R - i + 1, Z[i - L])` in `O(1)` and only advance `R` forward.",
        coreIdea:
          "Compute the Z-array of `comb = pattern + '\\0' + text` maintaining the rightmost Z-box `[L, R]`. For each `i` from `1` to `K - 1`: if `i <= R`, seed `Z[i] = min(R - i + 1, Z[i - L])`; then expand `Z[i]` while `comb[Z[i]] == comb[i + Z[i]]` and update `[L, R] = [i, i + Z[i] - 1]` whenever `i + Z[i] - 1 > R`. Any `i > m` with `Z[i] == m` yields match index `i - m - 1`.",
        whyItWorks:
          "Every character comparison inside the `while` loop either terminates immediately on a mismatch (at most once per `i`) or strictly advances `R` (at most `N + M` total increments across the entire run), guaranteeing strict `O(N + M)` worst-case runtime.",
        bruteForceBottleneck:
          "Re-compares prefixes from scratch at every index `i`, causing `O(N * M)` comparisons on overlapping repetitive text.",
        eliminatedWork:
          "Reuses previously computed Z-values inside the active `[L, R]` window so the right boundary `R` never moves backward.",
        techniqueUsed: "Z-Algorithm (Z-Box Window Reuse)",
        comparisonWithBruteForce:
          "Guarantees worst-case `O(N + M)` linear runtime even on adversarial repetitive inputs like `\"aaaa...\"`.",
      },
      visual: {
        title: 'Z-Array and [L, R] Window on "xyz\\0xyzabxyzabxyz"',
        caption: "Z-values at indices 4, 9, 14 hit pattern length 3, revealing matches at 0, 5, 10.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0(x)", value: "0", highlight: "dim" },
            { index: "1(y)", value: "0" },
            { index: "2(z)", value: "0" },
            { index: "3(\\0)", value: "0", highlight: "dim" },
            { index: "4(x)", value: "3", highlight: "success" },
            { index: "5(y)", value: "0" },
            { index: "8(b)", value: "0" },
            { index: "9(x)", value: "3", highlight: "success" },
            { index: "14(x)", value: "3", highlight: "success" },
          ],
          pointers: [
            { label: "L=4..R=6 -> match 0", cellIndex: 4, color: "success" },
            { label: "L=9..R=11 -> match 5", cellIndex: 7, color: "accent" },
          ],
        },
        components: [
          {
            label: "Rightmost Z-Box [L, R]",
            desc: "Tracks the furthest-right substring `comb[L..R]` known to match prefix `comb[0..R-L]`.",
          },
          {
            label: "Z[i] == m Filter",
            desc: "Collects `i - (m + 1)` for every index past the sentinel where `Z[i] == pattern.length`.",
          },
        ],
        walkthroughSteps: [
          'Build `comb = "xyz\\0xyzabxyzabxyz"`, `L = 0, R = 0`.',
          'At `i = 4`, `i > R`: expand `Z[4] = 3` and set `[L, R] = [4, 6]`; since `Z[4] == 3`, record `4 - 4 = 0`.',
          'For `i = 5, 6`, `i <= R`: seed from `Z[1], Z[2] = 0`, skipping redundant comparisons.',
          'At `i = 9` and `i = 14`, expand `Z[9] = 3` and `Z[14] = 3`, recording `5` and `10`.',
        ],
      },
      algorithm: {
        steps: [
          "If `pattern.length > text.length`, return empty list.",
          "Construct `comb = pattern + '\\0' + text` of length `K` and allocate `Z[K]` initialized to `0`.",
          "Maintain `[L, R] = [0, 0]`; loop `i` from `1` to `K - 1`.",
          "If `i <= R`, set `Z[i] = min(R - i + 1, Z[i - L])`. Then while `i + Z[i] < K && comb[Z[i]] == comb[i + Z[i]]`, increment `Z[i]++`.",
          "If `i + Z[i] - 1 > R`, set `L = i, R = i + Z[i] - 1`. Collect `i - m - 1` for all `i > m` with `Z[i] == m`.",
        ],
        pseudocode: `function search(text, pattern):
    m = len(pattern); n = len(text)
    if m > n: return []
    comb = pattern + "\\0" + text
    K = len(comb); Z = array(K, 0)
    L = 0; R = 0
    for i from 1 to K - 1:
        if i <= R: Z[i] = min(R - i + 1, Z[i - L])
        while i + Z[i] < K and comb[Z[i]] == comb[i + Z[i]]:
            Z[i] += 1
        if i + Z[i] - 1 > R:
            L = i; R = i + Z[i] - 1
    return [i - m - 1 for i from m + 1 to K - 1 if Z[i] == m]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> search(string text, string pattern) {
        int m = static_cast<int>(pattern.size());
        int n = static_cast<int>(text.size());
        vector<int> res;
        if (m > n) return res;

        string comb = pattern;
        comb.push_back('\\0');
        comb += text;
        int k = static_cast<int>(comb.size());
        vector<int> z(k, 0);

        int l = 0, r = 0;
        for (int i = 1; i < k; ++i) {
            if (i <= r) {
                z[i] = min(r - i + 1, z[i - l]);
            }
            while (i + z[i] < k && comb[z[i]] == comb[i + z[i]]) {
                ++z[i];
            }
            if (i + z[i] - 1 > r) {
                l = i;
                r = i + z[i] - 1;
            }
            if (i > m && z[i] == m) {
                res.push_back(i - (m + 1));
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> search(String text, String pattern) {
        int m = pattern.length();
        int n = text.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        String comb = pattern + '\\0' + text;
        int k = comb.length();
        int[] z = new int[k];

        int l = 0, r = 0;
        for (int i = 1; i < k; i++) {
            if (i <= r) {
                z[i] = Math.min(r - i + 1, z[i - l]);
            }
            while (i + z[i] < k && comb.charAt(z[i]) == comb.charAt(i + z[i])) {
                z[i]++;
            }
            if (i + z[i] - 1 > r) {
                l = i;
                r = i + z[i] - 1;
            }
            if (i > m && z[i] == m) {
                res.add(i - (m + 1));
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Bounding `z[i]` by `r - i + 1` ensures we never trust precomputed matches extending beyond the verified window `r`.",
          "Matches can be collected directly inside the single loop whenever `i > m && z[i] == m`.",
        ],
        equivalenceNote:
          "Both implementations run the identical linear Z-box algorithm on `pattern + '\\0' + text`.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(N + M)",
        timeExplanation:
          "Every successful character comparison strictly increments `r <= N + M`, and at most one mismatch occurs per iteration `i`, bounding total work to `O(N + M)`.",
        spaceExplanation:
          "Allocates the concatenated string and `Z` integer array of length `N + M + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Naive Prefix Comparison per Index",
          optimized: "Z-Algorithm with [L, R] Z-Box",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal state variables; easy to understand definition.",
          optimized: "Deterministic linear worst-case runtime with zero hash collisions.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic blowup on repetitive strings.",
          optimized: "Allocates O(N + M) space for combined string and Z-array (unlike KMP which only needs O(M)).",
        },
      ],
      preferableReason:
        "The Z-Algorithm guarantees strict `O(N + M)` worst-case runtime without any hash collision risk.",
      tradeoffNote:
        "If memory is tight (`N` huge, `M` small), you can compute `Z` only on `pattern` (`O(M)` space) and stream `text` with `[L, R]`, or use KMP (`O(M)` space).",
    },
    takeaways: {
      keyConcept:
        "`Z[i]` gives the longest common prefix of `S` and `S[i..]`; maintaining the rightmost matching box `[L, R]` amortizes all extensions to `O(N + M)`.",
      algorithmicPattern: "Z-Function Linear String Matching",
      commonMistakes: [
        "Using `z[i] = z[i - l]` without clamping to `r - i + 1`, which overstates matches past the known window.",
        "Using a printable delimiter like `'$'` that might appear in general input strings (prefer `'\\0'` or out-of-alphabet sentinel).",
      ],
      edgeCases: [
        "Overlapping matches (`text = \"aaabaaaabaaa\", pattern = \"aa\"`): Z-array naturally detects every overlapping start.",
        "Pattern longer than text: early check returns `[]`.",
      ],
      interviewTips: [
        "Explain the `O(N + M)` amortized proof clearly: `R` only moves rightward and never resets, bounding total successful `while` steps to `N + M`.",
        "Watch the parameter order `(text, pattern)` vs `(pat, txt)` across string-matching problems.",
      ],
      relatedProblemIds: [
        "kmp-algorithm-or-lps-array",
        "rabin-karp-algorithm",
        "longest-happy-prefix",
      ],
    },
  },
  {
    id: "kmp-algorithm-or-lps-array",
    sequenceNumber: 448,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--advanced-problems-(less-asked)",
    topicTitle: "Advanced Problems (Less asked)",
    title: "KMP Algorithm or LPS array",
    difficulty: "Pro",
    topicTags: ["Strings"],
    patternTags: ["String Matching / Rolling Hash"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/kmp-algorithm-or-lps-array",
      leetcodeUrl: "https://leetcode.com/problems/implement-strstr/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a pattern string `pat` and a text string `txt`, return all 0-based starting indices in `txt` where `pat` appears (in ascending order) using the Knuth-Morris-Pratt (KMP) algorithm and its Longest Prefix-Suffix (`LPS`) array. Return an empty list if `pat` does not occur.",
      inputFormat: "Two strings: `pat` (pattern) and `txt` (text).",
      outputFormat:
        "Return a vector/list of 0-based indices where `pat` starts in `txt`.",
      constraints: [
        "1 <= txt.length, pat.length <= 5 * 10^4",
      ],
      examples: [
        {
          input: 'pat = "abra", txt = "abracadabra"',
          output: "[0, 7]",
          explanation: '"abra" occurs at 0-based indices 0 and 7 inside "abracadabra".',
        },
        {
          input: 'pat = "abc", txt = "abcabcabc"',
          output: "[0, 3, 6]",
          explanation: '"abc" repeats at indices 0, 3, and 6.',
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> search(string pat, string txt)` | Java: `public List<Integer> search(String pat, String txt)`.",
    },
    bruteForce: {
      label: "Brute-Force Alignment Matching",
      intuition: {
        thinking:
          "Without precomputing pattern prefix overlaps, each mismatch forces the text pointer to backtrack to `i + 1` and restart pattern comparison from `j = 0`.",
        coreIdea:
          "For every alignment `i` from `0` to `n - m`, compare `txt[i + j]` with `pat[j]` for `j = 0 .. m - 1`; if all match, push `i`.",
        whyItWorks:
          "Tests every valid starting position directly in ascending order.",
      },
      visual: {
        title: 'Backtracking Naive Match for pat = "abra" on txt = "abracadabra"',
        caption: "Text pointer resets to i + 1 after every mismatch or completed match.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "success" },
            { index: "1", value: "b", highlight: "success" },
            { index: "2", value: "r", highlight: "success" },
            { index: "3", value: "a", highlight: "success" },
            { index: "4", value: "c", highlight: "dim" },
            { index: "7", value: "a", highlight: "accent" },
            { index: "8", value: "b", highlight: "accent" },
            { index: "9", value: "r", highlight: "accent" },
            { index: "10", value: "a", highlight: "accent" },
          ],
          pointers: [
            { label: "match 0", cellIndex: 0, color: "success" },
            { label: "match 7", cellIndex: 5, color: "accent" },
          ],
        },
        components: [
          {
            label: "Outer Text Offset i",
            desc: "Steps `0 .. N - M`, restarting pattern comparison at `j = 0` every time.",
          },
          {
            label: "Wasted Re-Scans",
            desc: "Ignores already-matched prefix knowledge such as `'a'` at the end of `'abra'`.",
          },
        ],
        walkthroughSteps: [
          'At `i = 0`: compare `"abra"` -> match at `0`.',
          'Backtrack to `i = 1`, `2`, `3`, `4`, `5`, `6`: each fails early.',
          'At `i = 7`: compare `"abra"` -> match at `7`; return `[0, 7]`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `m = pat.length`, `n = txt.length`; if `m > n`, return empty list.",
          "For `i` from `0` to `n - m`, check `j = 0..m-1` matching `txt[i + j] == pat[j]`.",
          "Whenever `j == m`, append `i` to `res` and return `res`.",
        ],
        pseudocode: `function search(pat, txt):
    m = len(pat); n = len(txt)
    res = []
    for i from 0 to n - m:
        j = 0
        while j < m and txt[i + j] == pat[j]: j += 1
        if j == m: res.append(i)
    return res`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> search(string pat, string txt) {
        int m = static_cast<int>(pat.size());
        int n = static_cast<int>(txt.size());
        vector<int> res;
        if (m > n) return res;

        for (int i = 0; i <= n - m; ++i) {
            int j = 0;
            while (j < m && txt[i + j] == pat[j]) ++j;
            if (j == m) res.push_back(i);
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> search(String pat, String txt) {
        int m = pat.length();
        int n = txt.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m && txt.charAt(i + j) == pat.charAt(j)) j++;
            if (j == m) res.add(i);
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Brute force backtracks `i` by 1 and resets `j` to `0` on every mismatch.",
          "Parameter order matches starter code: `(pat, txt)`.",
        ],
        equivalenceNote:
          "Both C++ and Java check all `n - m + 1` alignments character by character.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Worst-case repetitive strings force `M` comparisons per text position (`O(N * M)`).",
        spaceExplanation:
          "Uses only constant scalar indices besides the result list.",
      },
    },
    optimized: {
      label: "KMP Algorithm with LPS Array",
      intuition: {
        thinking:
          "When `txt[i]` mismatches `pat[j]`, we already know the last `j` characters of `txt` ending before `i` equal `pat[0..j-1]`. Rather than moving `i` backward, we can shift `j` straight to `lps[j - 1]`—the length of the longest proper prefix of `pat[0..j-1]` that is also a suffix—so `i` NEVER moves backward!",
        coreIdea:
          "Precompute `lps[0..m-1]` on `pat` in `O(M)` where `lps[k]` is the longest proper prefix-suffix length of `pat[0..k]`. Then scan `txt` with `i` (never decreasing) and `j`: on match advance both; if `j == m`, record `i - m` and fall back `j = lps[j - 1]`; on mismatch with `j > 0` fall back `j = lps[j - 1]`, else advance `i`.",
        whyItWorks:
          "Every step either increments `i` (at most `N` times) or drops `j` via `lps[j - 1]` (bounded by total increments to `j <= N`), yielding guaranteed `O(N + M)` worst-case runtime with only `O(M)` memory.",
        bruteForceBottleneck:
          "Text pointer `i` backtracks repeatedly after partial matches, causing `O(N * M)` time.",
        eliminatedWork:
          "LPS fallback jumps `j` to the longest valid partial border without ever rewinding `i`, guaranteeing linear `O(N + M)` time.",
        techniqueUsed: "Knuth-Morris-Pratt (KMP) Prefix-Suffix Automaton",
        comparisonWithBruteForce:
          "Lowers worst-case time from `O(N * M)` to `O(N + M)` using only `O(M)` auxiliary space for `lps`.",
      },
      visual: {
        title: 'LPS Array for "abra" & KMP Scan on "abracadabra"',
        caption: 'LPS("abra") = [0, 0, 0, 1]; after matching at 0, j jumps to lps[3] = 1 to keep trailing "a".',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 ('a')", value: "lps=0", highlight: "dim" },
            { index: "1 ('b')", value: "lps=0" },
            { index: "2 ('r')", value: "lps=0" },
            { index: "3 ('a')", value: "lps=1", highlight: "accent" },
          ],
          pointers: [
            { label: "j=4 match -> fallback j=lps[3]=1", cellIndex: 3, color: "accent" },
          ],
        },
        components: [
          {
            label: "LPS Table (Size M)",
            desc: "`lps[3] = 1` records that `'a'` is both a proper prefix and suffix of `'abra'`.",
          },
          {
            label: "Non-Backtracking Text Scan",
            desc: "Text index `i` strictly moves forward while `j` resets via `lps[j - 1]`.",
          },
        ],
        walkthroughSteps: [
          'Build `lps` for `"abra"`: `lps = [0, 0, 0, 1]`.',
          'Match `txt[0..3] = "abra"`: `j` hits `4 == m`, record `4 - 4 = 0`, set `j = lps[3] = 1`.',
          'At `i = 4 (\'c\')`: mismatch with `pat[1] (\'b\')`, fall back `j = lps[0] = 0`, then `i++` past `c, a, d`.',
          'At `i = 7..10`: match `"abra"` again, record `11 - 4 = 7`, return `[0, 7]`.',
        ],
      },
      algorithm: {
        steps: [
          "If `pat.length > txt.length`, return empty list.",
          "Build `lps` array of size `m` using two pointers (`len = 0, idx = 1`): if `pat[idx] == pat[len]`, `lps[idx++] = ++len`; else if `len > 0`, `len = lps[len - 1]`; else `lps[idx++] = 0`.",
          "Initialize `i = 0` (text) and `j = 0` (pattern).",
          "While `i < n`: if `txt[i] == pat[j]`, increment both `i++` and `j++`.",
          "If `j == m`, push `i - m` and set `j = lps[j - 1]`. Otherwise on mismatch, if `j > 0` set `j = lps[j - 1]`, else `i++`.",
        ],
        pseudocode: `function search(pat, txt):
    m = len(pat); n = len(txt)
    if m > n: return []
    lps = buildLPS(pat)
    res = []; i = 0; j = 0
    while i < n:
        if txt[i] == pat[j]:
            i += 1; j += 1
            if j == m:
                res.append(i - m)
                j = lps[j - 1]
        elif j > 0:
            j = lps[j - 1]
        else:
            i += 1
    return res`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
    vector<int> buildLps(const string& pat) {
        int m = static_cast<int>(pat.size());
        vector<int> lps(m, 0);
        int len = 0;
        int idx = 1;
        while (idx < m) {
            if (pat[idx] == pat[len]) {
                lps[idx++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[idx++] = 0;
            }
        }
        return lps;
    }

public:
    vector<int> search(string pat, string txt) {
        int m = static_cast<int>(pat.size());
        int n = static_cast<int>(txt.size());
        vector<int> res;
        if (m > n) return res;

        vector<int> lps = buildLps(pat);
        int i = 0, j = 0;
        while (i < n) {
            if (txt[i] == pat[j]) {
                ++i;
                ++j;
                if (j == m) {
                    res.push_back(i - m);
                    j = lps[j - 1];
                }
            } else if (j > 0) {
                j = lps[j - 1];
            } else {
                ++i;
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int[] buildLps(String pat) {
        int m = pat.length();
        int[] lps = new int[m];
        int len = 0;
        int idx = 1;
        while (idx < m) {
            if (pat.charAt(idx) == pat.charAt(len)) {
                lps[idx++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[idx++] = 0;
            }
        }
        return lps;
    }

    public List<Integer> search(String pat, String txt) {
        int m = pat.length();
        int n = txt.length();
        List<Integer> res = new ArrayList<>();
        if (m > n) return res;

        int[] lps = buildLps(pat);
        int i = 0, j = 0;
        while (i < n) {
            if (txt.charAt(i) == pat.charAt(j)) {
                i++;
                j++;
                if (j == m) {
                    res.add(i - m);
                    j = lps[j - 1];
                }
            } else if (j > 0) {
                j = lps[j - 1];
            } else {
                i++;
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Falling back with `j = lps[j - 1]` right after recording `i - m` seamlessly finds overlapping matches (e.g., `\"aa\"` in `\"daad\"` or `\"aaaa\"`).",
          "Note that `txt` is never copied or concatenated with `pat`, keeping extra memory strictly `O(M)`.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact same `lps` array of length `M` and run the identical non-backtracking KMP scan.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(M)",
        timeExplanation:
          "Building `lps` takes at most `2M` steps and scanning `txt` takes at most `2N` steps because `i` increases `N` times and `j` decreases at most `N` times.",
        spaceExplanation:
          "Only stores the `lps` array of length `M = pat.length` (unlike Z-algorithm concatenation which uses `O(N + M)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Naive Backtracking Alignment Scan",
          optimized: "KMP Algorithm with LPS Array",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N + M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero preprocessing or extra arrays.",
          optimized: "Deterministic O(N + M) time, O(M) space, streaming-friendly (never rewinds txt).",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N * M) worst case on overlapping/repetitive text.",
          optimized: "LPS fallback logic is slightly trickier to implement bug-free under pressure.",
        },
      ],
      preferableReason:
        "KMP guarantees worst-case `O(N + M)` runtime and only `O(M)` space, making it ideal for large streaming texts.",
      tradeoffNote:
        "Compared to Z-Algorithm (`O(N + M)` space when concatenating), KMP needs only `O(M)` auxiliary space because `txt` is scanned online without copying.",
    },
    takeaways: {
      keyConcept:
        "`lps[j - 1]` tells KMP the longest proper prefix of `pat[0..j-1]` already matched as a suffix, eliminating text backtracking.",
      algorithmicPattern: "KMP Prefix Function / LPS Array",
      commonMistakes: [
        "Setting `j = 0` instead of `j = lps[j - 1]` after finding a match, which misses overlapping occurrences.",
        "Incrementing `idx` inside the `else if (len > 0)` fallback branch during LPS construction, skipping the comparison with the shorter prefix.",
      ],
      edgeCases: [
        "Single-character pattern `m = 1`: `lps = [0]`; every mismatch simply advances `i++`.",
        "Overlapping matches (`pat = \"aa\", txt = \"daad\"`): `j = lps[1] = 1` keeps the overlap alive.",
      ],
      interviewTips: [
        "Walk through `buildLps(\"aabaaab\")` or `\"ababc\"` on paper to clearly show why `len = lps[len - 1]` must NOT increment `idx`.",
        "Highlight KMP's streaming advantage: it reads `txt` strictly left-to-right once without buffering `txt`.",
      ],
      relatedProblemIds: [
        "z-function",
        "shortest-palindrome",
        "longest-happy-prefix",
      ],
    },
  },
  {
    id: "shortest-palindrome",
    sequenceNumber: 449,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--advanced-problems-(less-asked)",
    topicTitle: "Advanced Problems (Less asked)",
    title: "Shortest Palindrome",
    difficulty: "Pro",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["String Matching / Rolling Hash"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/shortest-palindrome",
      leetcodeUrl: "https://leetcode.com/problems/shortest-palindrome/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/shortest-palindrome",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, transform it into a palindrome by prepending the fewest possible characters to the front of `s`. Return the resulting shortest palindrome.",
      inputFormat: "A string `s` of length `1 <= s.length <= 10^4`.",
      outputFormat: "Return the shortest palindrome obtainable by adding characters in front of `s`.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s consists of lowercase English letters (or printable ASCII)",
      ],
      examples: [
        {
          input: 's = "aacecaaa"',
          output: '"aaacecaaa"',
          explanation:
            'The longest palindromic prefix is "aacecaa" (length 7). Prepending the reversed leftover suffix "a" produces "aaacecaaa".',
        },
        {
          input: 's = "race"',
          output: '"ecarace"',
          explanation:
            'Only "r" (length 1) is a palindromic prefix, so reversing the remaining suffix "ace" -> "eca" and prepending gives "ecarace".',
        },
      ],
      starterSignatureNote:
        "C++: `string shortestPalindrome(string s)` | Java: `public String shortestPalindrome(String s)`.",
    },
    bruteForce: {
      label: "Shrink-from-End Palindromic Prefix Search",
      intuition: {
        thinking:
          "Adding the fewest characters in front of `s` is equivalent to finding the LONGEST prefix `s[0..len-1]` that is already a palindrome, then mirroring the remaining suffix `s[len..n-1]` in front of `s`.",
        coreIdea:
          "Check prefix lengths `len` from `n` down to `1`: test whether `s[0..len-1]` is a palindrome using two pointers `(l = 0, r = len - 1)`. At the first valid `len`, reverse `s[len..n-1]` and prepend it to `s`.",
        whyItWorks:
          "Any characters after the longest palindromic prefix cannot stay unmatched on the right side, so mirroring `s[len..n-1]` to the front is both necessary and minimal.",
      },
      visual: {
        title: 'Longest Palindromic Prefix Search on "aacecaaa"',
        caption: 'len=8 fails (a!=a? no, a==a then a!=a), len=7 "aacecaa" succeeds -> prepend reverse("a").',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "success" },
            { index: "1", value: "a", highlight: "success" },
            { index: "2", value: "c", highlight: "success" },
            { index: "3", value: "e", highlight: "success" },
            { index: "4", value: "c", highlight: "success" },
            { index: "5", value: "a", highlight: "success" },
            { index: "6", value: "a", highlight: "success" },
            { index: "7", value: "a", highlight: "warn" },
          ],
          pointers: [
            { label: "palin prefix [0..6]", cellIndex: 0, color: "success" },
            { label: "mirror [7]", cellIndex: 7, color: "warn" },
          ],
        },
        components: [
          {
            label: "Decreasing Prefix Probe",
            desc: "Starts at `len = n` and stops at the first `len` where `s[0..len-1]` is palindromic.",
          },
          {
            label: "Suffix Mirror Prefix",
            desc: "Reverses `s[len..n-1]` and prepends it to `s`.",
          },
        ],
        walkthroughSteps: [
          'For `"aacecaaa"` (`n = 8`), check `len = 8`: `s[1] == \'a\'` vs `s[6] == \'a\'`... fails at `s[2] == \'c\'` vs `s[5] == \'a\'`.',
          'Check `len = 7`: `"aacecaa"` reads the same forward and backward -> `len = 7`.',
          'Reverse leftover suffix `s[7..7] = "a"` and prepend to `s` -> `"aaacecaaa"`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`; if `n <= 1`, return `s`.",
          "For `len` from `n` down to `1`, test if `s[0..len-1]` is a palindrome with `l = 0, r = len - 1`.",
          "Upon finding the largest valid `len`, extract `suffix = s.substr(len)`, reverse `suffix`, and return `suffix + s`.",
        ],
        pseudocode: `function shortestPalindrome(s):
    n = len(s)
    for length from n down to 1:
        if isPalindrome(s, 0, length - 1):
            return reverse(s[length..n)) + s
    return s`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
    bool isPalin(const string& s, int l, int r) const {
        while (l < r) {
            if (s[l] != s[r]) return false;
            ++l;
            --r;
        }
        return true;
    }

public:
    string shortestPalindrome(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return s;

        for (int len = n; len >= 1; --len) {
            if (isPalin(s, 0, len - 1)) {
                string add = s.substr(len);
                reverse(add.begin(), add.end());
                return add + s;
            }
        }
        return s;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPalin(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) return false;
            l++;
            r--;
        }
        return true;
    }

    public String shortestPalindrome(String s) {
        int n = s.length();
        if (n <= 1) return s;

        for (int len = n; len >= 1; len--) {
            if (isPalin(s, 0, len - 1)) {
                String add = new StringBuilder(s.substring(len)).reverse().toString();
                return add + s;
            }
        }
        return s;
    }
}`,
        lineByLineNotes: [
          "Returning immediately on the first matching `len` guarantees we mirror the shortest possible suffix.",
          "Every non-empty string trivially has a palindromic prefix of length at least `1`, so the loop always terminates.",
        ],
        equivalenceNote:
          "Both C++ and Java check decreasing prefix lengths via two pointers and prepend the reversed remaining suffix.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Inputs like `\"aa...abaa...a\"` cause `O(N)` palindrome checks of `O(N)` length each (`10^8` operations for `N = 10^4`).",
        spaceExplanation:
          "Only constructs the reversed suffix string of length up to `N - 1`.",
      },
    },
    optimized: {
      label: "KMP LPS on s + '#' + reverse(s)",
      intuition: {
        thinking:
          "A prefix `P` of `s` is a palindrome if and only if `P == reverse(P)`, which means `P` appears both as a prefix of `s` AND as a suffix of `reverse(s)`! Combining `s + '\\0' + reverse(s)` turns finding the longest palindromic prefix into computing the final KMP `LPS` value!",
        coreIdea:
          "Build `rev = reverse(s)` and `comb = s + '\\0' + rev`. Compute the KMP `lps` array of `comb`. The last value `L = lps.back()` gives the exact length of the longest prefix of `s` matching a suffix of `rev`—which is the longest palindromic prefix of `s`. Prepend `rev.substr(0, n - L)` (which equals `reverse(s[L..n-1])`) to `s`.",
        whyItWorks:
          "The sentinel `'\\0'` prevents any prefix-suffix overlap from exceeding `n`, so `lps.back()` strictly measures the longest prefix of `s` equal to a suffix of `reverse(s)`, i.e., the longest palindromic prefix.",
        bruteForceBottleneck:
          "Testing every candidate prefix length from `n` down to `1` degrades to `O(N^2)` on near-palindromic strings.",
        eliminatedWork:
          "Finds the exact longest palindromic prefix length `L` in a single linear KMP LPS pass.",
        techniqueUsed: "KMP Prefix Function (LPS) Palindrome Prefix Reduction",
        comparisonWithBruteForce:
          "Reduces worst-case time complexity from `O(N^2)` to strictly linear `O(N)`.",
      },
      visual: {
        title: 'KMP LPS on "aacecaaa\\0aaacecaa"',
        caption: "Last LPS entry lps[16] = 7 immediately identifies longest palindromic prefix 'aacecaa'.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Build Combined String",
              statusNote: "s + '\\0' + reverse(s), length 17",
              cells: [
                { label: "s: aacecaaa", highlight: "accent" },
                { label: "\\0", highlight: "dim" },
                { label: "rev: aaacecaa", highlight: "success" },
              ],
            },
            {
              stepTitle: "Compute KMP LPS Array",
              statusNote: "Last entry lps[16] = 7",
              cells: [
                { label: "matched prefix = aacecaa (len 7)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Prepend rev[0 .. 8 - 7)",
              statusNote: 'Prepend "a" to "aacecaaa"',
              cells: [
                { label: '"a" + "aacecaaa" = "aaacecaaa"', highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Mirrored Concatenation",
            desc: "`s + '\\0' + reverse(s)` aligns prefixes of `s` against suffixes of `reverse(s)`.",
          },
          {
            label: "Final LPS Entry (L = lps.back())",
            desc: "Gives the exact length of the longest palindromic prefix in `O(N)`.",
          },
        ],
        walkthroughSteps: [
          'Reverse `s = "aacecaaa"` -> `rev = "aaacecaa"`.',
          'Compute `lps` on `"aacecaaa\\0aaacecaa"`: `lps.back() = 7`.',
          'Take `rev[0 .. 8 - 7) = "a"` and concatenate `"a" + "aacecaaa"` -> `"aaacecaaa"`.',
        ],
      },
      algorithm: {
        steps: [
          "If `s.length() <= 1`, return `s`.",
          "Create `rev = reverse(s)` and `comb = s + '\\0' + rev`.",
          "Compute the KMP `lps` array for `comb` in `O(2N)`.",
          "Let `palLen = lps.back()`.",
          "Return `rev.substr(0, s.length() - palLen) + s`.",
        ],
        pseudocode: `function shortestPalindrome(s):
    if len(s) <= 1: return s
    rev = reverse(s)
    comb = s + "\\0" + rev
    lps = buildLPS(comb)
    palLen = lps[len(comb) - 1]
    return rev[0 .. len(s) - palLen) + s`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string shortestPalindrome(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return s;

        string rev = s;
        reverse(rev.begin(), rev.end());

        string comb = s;
        comb.push_back('\\0');
        comb += rev;

        int k = static_cast<int>(comb.size());
        vector<int> lps(k, 0);
        int len = 0;
        int idx = 1;
        while (idx < k) {
            if (comb[idx] == comb[len]) {
                lps[idx++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[idx++] = 0;
            }
        }

        int palLen = lps.back();
        return rev.substr(0, n - palLen) + s;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String shortestPalindrome(String s) {
        int n = s.length();
        if (n <= 1) return s;

        String rev = new StringBuilder(s).reverse().toString();
        String comb = s + '\\0' + rev;

        int k = comb.length();
        int[] lps = new int[k];
        int len = 0;
        int idx = 1;
        while (idx < k) {
            if (comb.charAt(idx) == comb.charAt(len)) {
                lps[idx++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];
            } else {
                lps[idx++] = 0;
            }
        }

        int palLen = lps[k - 1];
        return rev.substring(0, n - palLen) + s;
    }
}`,
        lineByLineNotes: [
          "Notice `rev.substr(0, n - palLen)` is already equal to `reverse(s[palLen..n-1])`, saving an extra reversal.",
          "Using `'\\0'` between `s` and `rev` prevents `palLen` from accidentally spanning across the midpoint into `s` itself.",
        ],
        equivalenceNote:
          "Both implementations build the identical KMP `lps` table on `s + '\\0' + rev` and prepend `rev[0 .. n - palLen)`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Reversing `s` and computing the KMP `lps` table on length `2N + 1` both run in linear `O(N)` worst-case time.",
        spaceExplanation:
          "Stores `rev`, `comb`, and `lps` of size `O(N)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Decreasing Prefix Palindrome Check",
          optimized: "KMP LPS on s + '#' + reverse(s)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very intuitive two-pointer logic.",
          optimized: "Guaranteed O(N) worst-case time even on adversarial inputs.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic worst-case time for N = 10^4.",
          optimized: "Allocates 2N + 1 combined string and LPS array.",
        },
      ],
      preferableReason:
        "KMP on `s + '\\0' + reverse(s)` solves the problem in deterministic `O(N)` worst-case time while keeping the code concise.",
      tradeoffNote:
        "A rolling-hash prefix/suffix comparison can find the longest palindromic prefix in `O(N)` time and `O(1)` extra space (excluding output), though KMP is collision-free.",
    },
    takeaways: {
      keyConcept:
        "Prepending the fewest characters to form a palindrome reduces to finding the longest palindromic prefix of `s`, which equals `lps.back()` on `s + '#' + reverse(s)`.",
      algorithmicPattern: "KMP LPS Reduction on Mirrored String",
      commonMistakes: [
        "Concatenating `s + reverse(s)` WITHOUT a delimiter, which lets `lps.back()` exceed `s.length()` (e.g., on `\"aaaa\"` or `\"aba\"`).",
        "Using `lps` length on `rev` incorrectly instead of slicing `rev.substr(0, n - palLen)`.",
      ],
      edgeCases: [
        "Already a palindrome (`\"aba\"`, `\"a\"`, `\"\"`): `palLen == n`, so `rev.substr(0, 0)` prepends nothing and returns `s`.",
        "No multi-char palindromic prefix (`\"abcd\"`): `palLen == 1`, prepends `\"dcb\"` -> `\"dcbabcd\"`.",
      ],
      interviewTips: [
        "Explain the `s + sentinel + reverse(s)` insight clearly first, then point out why the sentinel is essential for correctness.",
        "Mention the rolling-hash `O(1)` extra-space alternative as an optimization discussion point.",
      ],
      relatedProblemIds: [
        "kmp-algorithm-or-lps-array",
        "longest-happy-prefix",
        "z-function",
      ],
    },
  },
  {
    id: "longest-happy-prefix",
    sequenceNumber: 450,
    moduleOrder: 19,
    moduleSlug: "strings--advanced-algo",
    moduleTitle: "Strings (Advanced Algo)",
    topicId: "strings--advanced-algo--advanced-problems-(less-asked)",
    topicTitle: "Advanced Problems (Less asked)",
    title: "Longest happy prefix",
    difficulty: "Pro",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["String Matching / Rolling Hash"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-happy-prefix",
      leetcodeUrl: "https://leetcode.com/problems/longest-happy-prefix/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/longest-happy-prefix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, find and return its longest happy prefix—the longest non-empty substring that is both a proper prefix (`!= s`) and a proper suffix (`!= s`) of `s` (overlapping allowed). If no such substring exists, return the empty string `\"\"`.",
      inputFormat: "A string `s` of length `1 <= s.length <= 10^4`.",
      outputFormat:
        "Return the longest happy prefix string, or `\"\"` if none exists.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s consists of lowercase English letters",
      ],
      examples: [
        {
          input: 's = "ababab"',
          output: '"abab"',
          explanation:
            '"abab" is both a proper prefix (indices 0..3) and a proper suffix (indices 2..5) of "ababab".',
        },
        {
          input: 's = "aaaa"',
          output: '"aaa"',
          explanation:
            'Proper prefix "aaa" (0..2) equals proper suffix "aaa" (1..3), length 3.',
        },
      ],
      starterSignatureNote:
        "C++: `string lps(string s)` | Java: `public String lps(String s)`.",
    },
    bruteForce: {
      label: "Decreasing Proper Prefix-Suffix Equality Check",
      intuition: {
        thinking:
          "Since a happy prefix must have length strictly less than `n = s.length()`, we can test candidate lengths `len` from `n - 1` down to `1` and check whether `s[0..len-1]` equals `s[n-len..n-1]`.",
        coreIdea:
          "Loop `len` from `n - 1` down to `1`; compare `s[i]` with `s[n - len + i]` for `i = 0..len-1`. Return `s.substr(0, len)` on the first complete match, or `\"\"` if none matches.",
        whyItWorks:
          "Testing lengths in descending order guarantees the very first matching prefix-suffix pair is maximal.",
      },
      visual: {
        title: 'Decreasing Length Comparison on "ababab"',
        caption: 'len=5 fails; len=4 compares s[0..3] ("abab") with s[2..5] ("abab") -> match!',
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "a", highlight: "accent" },
            { index: "1", value: "b", highlight: "accent" },
            { index: "2", value: "a", highlight: "success" },
            { index: "3", value: "b", highlight: "success" },
            { index: "4", value: "a", highlight: "warn" },
            { index: "5", value: "b", highlight: "warn" },
          ],
          pointers: [
            { label: "prefix [0..3]", cellIndex: 0, color: "accent" },
            { label: "suffix [2..5]", cellIndex: 2, color: "success" },
          ],
        },
        components: [
          {
            label: "Proper Length Bound",
            desc: "Starts at `n - 1` (never `n`) so the full string `s` is excluded.",
          },
          {
            label: "Direct Character Check",
            desc: "Compares `s[i] == s[n - len + i]` across up to `len` positions.",
          },
        ],
        walkthroughSteps: [
          'For `"ababab"` (`n = 6`), test `len = 5`: `s[0] == \'a\' != s[1] == \'b\'` -> fail.',
          'Test `len = 4`: `s[0..3] == "abab"` matches `s[2..5] == "abab"` -> return `"abab"`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`.",
          "Loop `len` from `n - 1` down to `1`.",
          "Compare `s[i]` and `s[n - len + i]` for `i = 0..len-1`; if all match, return `s.substr(0, len)`.",
          "Return `\"\"` if no length succeeds.",
        ],
        pseudocode: `function lps(s):
    n = len(s)
    for length from n - 1 down to 1:
        if s[0..length) == s[n - length..n):
            return s[0..length)
    return ""`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string lps(string s) {
        int n = static_cast<int>(s.size());
        for (int len = n - 1; len >= 1; --len) {
            bool ok = true;
            for (int i = 0; i < len; ++i) {
                if (s[i] != s[n - len + i]) {
                    ok = false;
                    break;
                }
            }
            if (ok) return s.substr(0, len);
        }
        return "";
    }
};`,
        java: `import java.util.*;

class Solution {
    public String lps(String s) {
        int n = s.length();
        for (int len = n - 1; len >= 1; len--) {
            boolean ok = true;
            for (int i = 0; i < len; i++) {
                if (s.charAt(i) != s.charAt(n - len + i)) {
                    ok = false;
                    break;
                }
            }
            if (ok) return s.substring(0, len);
        }
        return "";
    }
}`,
        lineByLineNotes: [
          "Starting `len` at `n - 1` enforces the proper-prefix/suffix requirement automatically.",
          "On `s.length() == 1`, the loop runs 0 times and returns `\"\"`.",
        ],
        equivalenceNote:
          "Both C++ and Java check decreasing candidate lengths `n - 1 .. 1` directly and return the first match.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Inputs like `\"aaaa...b\"` or strings with repeated prefixes trigger `O(N^2)` character comparisons across `len = n - 1 .. 1`.",
        spaceExplanation:
          "Uses only scalar loop variables beyond the returned substring.",
      },
    },
    optimized: {
      label: "KMP Prefix Function (LPS Array)",
      intuition: {
        thinking:
          "By definition, the `KMP` `lps[i]` entry stores the length of the longest proper prefix of `s[0..i]` that is also a suffix of `s[0..i]`. Therefore, `lps[n - 1]` is literally the exact length of the longest happy prefix of `s`!",
        coreIdea:
          "Compute the KMP `lps` array of length `n = s.length()` in a single `O(N)` pass, then return `s.substr(0, lps[n - 1])`.",
        whyItWorks:
          "`lps[n - 1]` by construction considers only proper prefixes (`len < n`) and finds the longest matching suffix ending at `n - 1`, handling overlapping prefixes naturally.",
        bruteForceBottleneck:
          "Comparing prefixes and suffixes independently for every candidate length `n - 1 .. 1` takes `O(N^2)` time.",
        eliminatedWork:
          "Builds border lengths incrementally using `len = lps[len - 1]` fallbacks, computing `lps[n - 1]` in linear `O(N)` time.",
        techniqueUsed: "KMP Prefix Function (LPS Array)",
        comparisonWithBruteForce:
          "Drops worst-case time from `O(N^2)` to strictly linear `O(N)` with zero risk of hash collisions.",
      },
      visual: {
        title: 'KMP LPS Table for "ababab"',
        caption: "lps[5] = 4 directly identifies 'abab' as the longest happy prefix.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 ('a')", value: "0", highlight: "dim" },
            { index: "1 ('b')", value: "0" },
            { index: "2 ('a')", value: "1", highlight: "success" },
            { index: "3 ('b')", value: "2", highlight: "success" },
            { index: "4 ('a')", value: "3", highlight: "success" },
            { index: "5 ('b')", value: "4", highlight: "accent" },
          ],
          pointers: [{ label: "lps[n-1] = 4 -> \"abab\"", cellIndex: 5, color: "accent" }],
        },
        components: [
          {
            label: "Prefix-Length Pointer len",
            desc: "Tracks the active longest border ending at `idx - 1`.",
          },
          {
            label: "Border Fallback (lps[len - 1])",
            desc: "Jumps cleanly to the next shorter border on character mismatch in `O(1)` amortized time.",
          },
        ],
        walkthroughSteps: [
          'Initialize `lps = [0, 0, 0, 0, 0, 0]`, `len = 0`, `idx = 1`.',
          '`idx = 1 (\'b\' != \'a\')` -> `lps[1] = 0`.',
          '`idx = 2..5` match `s[0..3]` consecutively -> `lps = [0, 0, 1, 2, 3, 4]`.',
          'Return `s.substr(0, lps[5]) = s.substr(0, 4) = "abab"`.',
        ],
      },
      algorithm: {
        steps: [
          "Let `n = s.length()`; if `n <= 1`, return `\"\"`.",
          "Allocate `lps` of size `n` initialized to `0`; set `len = 0` and `idx = 1`.",
          "While `idx < n`: if `s[idx] == s[len]`, set `lps[idx++] = ++len`.",
          "Else if `len > 0`, set `len = lps[len - 1]`; else set `lps[idx++] = 0`.",
          "Return `s.substr(0, lps[n - 1])`.",
        ],
        pseudocode: `function lps(s):
    n = len(s)
    if n <= 1: return ""
    pi = array(n, 0)
    length = 0; idx = 1
    while idx < n:
        if s[idx] == s[length]:
            pi[idx] = length + 1
            length += 1; idx += 1
        elif length > 0:
            length = pi[length - 1]
        else:
            pi[idx] = 0; idx += 1
    return s[0 .. pi[n - 1])`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string lps(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return "";

        vector<int> pi(n, 0);
        int len = 0;
        int idx = 1;
        while (idx < n) {
            if (s[idx] == s[len]) {
                pi[idx++] = ++len;
            } else if (len > 0) {
                len = pi[len - 1];
            } else {
                pi[idx++] = 0;
            }
        }
        return s.substr(0, pi[n - 1]);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String lps(String s) {
        int n = s.length();
        if (n <= 1) return "";

        int[] pi = new int[n];
        int len = 0;
        int idx = 1;
        while (idx < n) {
            if (s.charAt(idx) == s.charAt(len)) {
                pi[idx++] = ++len;
            } else if (len > 0) {
                len = pi[len - 1];
            } else {
                pi[idx++] = 0;
            }
        }
        return s.substring(0, pi[n - 1]);
    }
}`,
        lineByLineNotes: [
          "Named the local array `pi` to avoid shadowing the method name `lps`.",
          "If `pi[n - 1] == 0`, `substr(0, 0)` cleanly returns `\"\"`.",
        ],
        equivalenceNote:
          "Both C++ and Java run the exact same KMP prefix-function loop and slice `s[0 .. pi[n - 1])`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "The `while` loop runs at most `2N` total iterations because `idx` increases `N - 1` times and `len` drops at most as many times as it increases.",
        spaceExplanation:
          "Stores the `pi` integer array of length `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Decreasing Length Prefix-Suffix Scan",
          optimized: "KMP Prefix Function (LPS Array)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra arrays; trivial code.",
          optimized: "Guaranteed O(N) worst-case time; zero hash collision risk.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic runtime on repetitive patterns.",
          optimized: "Allocates an O(N) LPS array.",
        },
      ],
      preferableReason:
        "KMP's `lps[n - 1]` computes the longest proper prefix-suffix directly in `O(N)` worst-case time without rolling-hash collision risk.",
      tradeoffNote:
        "A rolling hash comparing growing prefixes and suffixes achieves `O(N)` expected time and `O(1)` space, though KMP is deterministic.",
    },
    takeaways: {
      keyConcept:
        "The longest happy prefix of `s` is literally the final value `lps[n - 1]` of KMP's prefix function.",
      algorithmicPattern: "KMP Prefix Function (LPS Array)",
      commonMistakes: [
        "Allowing the full string `s` (`len == n`) to count as a happy prefix; both prefix and suffix must be proper (`len < n`).",
        "Using `Z[i] == n - i` improperly or forgetting that `lps[n - 1]` handles overlapping prefixes like `\"ababab\" -> \"abab\"` automatically.",
      ],
      edgeCases: [
        "Single character `\"a\"`: has no proper non-empty prefix/suffix -> returns `\"\"`.",
        "All identical characters `\"aaaa\"`: overlaps allowed -> returns `\"aaa\"`.",
      ],
      interviewTips: [
        "Note that `lps[n - 1]` also reveals the shortest repeating period `p = n - lps[n - 1]` when `n % p == 0`.",
        "If asked for `O(1)` extra space, demonstrate the rolling polynomial hash approach (updating prefix hash left-to-right and suffix hash right-to-left) while noting collision caveats.",
      ],
      relatedProblemIds: [
        "kmp-algorithm-or-lps-array",
        "shortest-palindrome",
        "z-function",
      ],
    },
  },
];
