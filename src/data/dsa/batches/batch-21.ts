import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_21: DSACodingProblem[] = [
  {
    id: "cherry-pickup-ii",
    sequenceNumber: 395,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Cherry pickup II",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/cherry-pickup-ii",
      leetcodeUrl: "https://leetcode.com/problems/cherry-pickup-ii/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` integer matrix `matrix` where `matrix[i][j]` denotes the number of cherries at cell `(i, j)`, two robots start on the top row at `(0, 0)` and `(0, m - 1)` respectively. On each step down from row `i` to `i + 1`, each robot moves to column `j - 1`, `j`, or `j + 1` within bounds. Both robots must reach row `n - 1`, and if both land on the same cell, its cherries are collected only once. Return the maximum total cherries both robots can collect.",
      inputFormat:
        "A 2D integer matrix `matrix` of dimensions `n x m` with non-negative cherry counts.",
      outputFormat:
        "Return a single integer representing the maximum cherries collectible by both robots moving simultaneously to the bottom row.",
      constraints: [
        "n == number of rows in matrix",
        "m == number of columns in matrix",
        "2 <= n, m <= 70",
        "0 <= matrix[i][j] <= 1000",
      ],
      examples: [
        {
          input: "matrix = [[2, 1, 3], [4, 2, 5], [1, 6, 2], [7, 2, 8]]",
          output: "37",
          explanation:
            "Robot 1 collects 2 -> 4 -> 6 -> 7 (19) while Robot 2 collects 3 -> 5 -> 2 -> 8 (18) on disjoint cells, totaling 37.",
        },
        {
          input: "matrix = [[1, 4, 4, 1], [1, 2, 2, 1], [5, 6, 10, 11], [8, 1, 1, 1]]",
          output: "32",
          explanation:
            "Robot 1 follows 1 -> 2 -> 6 -> 8 (17) and Robot 2 follows 1 -> 2 -> 11 -> 1 (15), reaching a combined maximum of 32.",
        },
      ],
      starterSignatureNote:
        "C++: `int cherryPickup(vector<vector<int>>& matrix)` | Java: `public int cherryPickup(int[][] matrix)`.",
    },
    bruteForce: {
      label: "Recursive Joint-State Exploration (9 Transitions per Row)",
      intuition: {
        thinking:
          "Because both robots advance down exactly one row at every step, they always occupy the same row `i` simultaneously. Tracking row `i` together with both column positions `(j1, j2)` prevents double-counting when `j1 == j2`.",
        coreIdea:
          "Define `solve(i, j1, j2)` as the maximum cherries collectible from row `i` down to row `n - 1` when Robot 1 is at `(i, j1)` and Robot 2 is at `(i, j2)`. Try all `3 x 3 = 9` next-column pairs `(j1 + dj1, j2 + dj2)` recursively.",
        whyItWorks:
          "Every valid joint pair of paths from `(0, 0)` and `(0, m - 1)` to row `n - 1` corresponds to a sequence of row-synchronized `(dj1, dj2)` choices, and checking `j1 == j2` ensures shared cells are counted once.",
      },
      visual: {
        title: "Joint Recursion Tree from (row=0, j1=0, j2=2) on Example 1",
        caption: "Each row state branches into up to 9 valid column pairs (dj1, dj2) in {-1, 0, +1}^2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "r0", x: 210, y: 34, label: "(0, 0, 2)", sub: "+2+3=5", highlight: "accent" },
            { id: "r1a", x: 85, y: 112, label: "(1, 0, 1)", sub: "+4+2=6" },
            { id: "r1b", x: 210, y: 112, label: "(1, 0, 2)", sub: "+4+5=9", highlight: "success" },
            { id: "r1c", x: 335, y: 112, label: "(1, 1, 2)", sub: "+2+5=7" },
            { id: "r2a", x: 145, y: 186, label: "(2, 1, 2)", sub: "+6+2=8", highlight: "success" },
            { id: "r2b", x: 275, y: 186, label: "(2, 1, 1)", sub: "+6 only", highlight: "warn" },
          ],
          edges: [
            { from: "r0", to: "r1a" },
            { from: "r0", to: "r1b", highlight: true },
            { from: "r0", to: "r1c" },
            { from: "r1b", to: "r2a", highlight: true },
            { from: "r1b", to: "r2b" },
          ],
        },
        components: [
          {
            label: "Synchronized Row Index",
            desc: "Both robots share row `i`, reducing four coordinates `(r1, c1, r2, c2)` to three `(i, j1, j2)`.",
          },
          {
            label: "Shared-Cell Guard",
            desc: "When `j1 == j2` (like `(2, 1, 1)`), only one robot collects `matrix[i][j1]`.",
          },
        ],
        walkthroughSteps: [
          "Start at `(0, 0, 2)` collecting `2 + 3 = 5`.",
          "Branch across `3 x 3` valid column shifts; `(1, 0, 2)` collects `4 + 5 = 9`.",
          "Continue to `(2, 1, 2)` (`6 + 2 = 8`) and bottom row `(3, 0, 2)` (`7 + 8 = 15`) for total `37`.",
        ],
      },
      algorithm: {
        steps: [
          "If either `j1` or `j2` is outside `[0, m - 1]`, return a large negative sentinel `-1e9`.",
          "At the base row `i == n - 1`, return `matrix[i][j1]` if `j1 == j2`, else `matrix[i][j1] + matrix[i][j2]`.",
          "Otherwise compute `curr = (j1 == j2) ? matrix[i][j1] : matrix[i][j1] + matrix[i][j2]`.",
          "Loop `dj1` in `{-1, 0, 1}` and `dj2` in `{-1, 0, 1}`, take the maximum of `solve(i + 1, j1 + dj1, j2 + dj2)`, and return `curr + bestNext`.",
        ],
        pseudocode: `function solve(i, j1, j2, matrix):
    if j1 < 0 or j1 >= m or j2 < 0 or j2 >= m:
        return -INF
    curr = matrix[i][j1] if j1 == j2 else matrix[i][j1] + matrix[i][j2]
    if i == n - 1:
        return curr
    best = -INF
    for dj1 in [-1, 0, 1]:
        for dj2 in [-1, 0, 1]:
            best = max(best, solve(i + 1, j1 + dj1, j2 + dj2, matrix))
    return curr + best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int i, int j1, int j2, int n, int m, const vector<vector<int>>& matrix) {
        if (j1 < 0 || j1 >= m || j2 < 0 || j2 >= m) {
            return -1000000000;
        }
        int curr = (j1 == j2) ? matrix[i][j1] : matrix[i][j1] + matrix[i][j2];
        if (i == n - 1) {
            return curr;
        }
        int bestNext = -1000000000;
        for (int dj1 = -1; dj1 <= 1; ++dj1) {
            for (int dj2 = -1; dj2 <= 1; ++dj2) {
                bestNext = max(bestNext, solve(i + 1, j1 + dj1, j2 + dj2, n, m, matrix));
            }
        }
        return curr + bestNext;
    }

public:
    int cherryPickup(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());
        return solve(0, 0, m - 1, n, m, matrix);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int i, int j1, int j2, int n, int m, int[][] matrix) {
        if (j1 < 0 || j1 >= m || j2 < 0 || j2 >= m) {
            return -1_000_000_000;
        }
        int curr = (j1 == j2) ? matrix[i][j1] : matrix[i][j1] + matrix[i][j2];
        if (i == n - 1) {
            return curr;
        }
        int bestNext = -1_000_000_000;
        for (int dj1 = -1; dj1 <= 1; dj1++) {
            for (int dj2 = -1; dj2 <= 1; dj2++) {
                bestNext = Math.max(bestNext, solve(i + 1, j1 + dj1, j2 + dj2, n, m, matrix));
            }
        }
        return curr + bestNext;
    }

    public int cherryPickup(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;
        return solve(0, 0, m - 1, n, m, matrix);
    }
}`,
        lineByLineNotes: [
          "Returning `-1e9` for out-of-bounds transitions safely excludes invalid paths when maximizing.",
          "Calling `solve(0, 0, m - 1, ...)` fixes both robots at the exact required top corners.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical top-down recursion over `(i, j1, j2)` with 9 branches per step.",
      },
      complexity: {
        time: "O(9^N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N - 1` row transitions expands up to 9 recursive calls, yielding exponential time `O(9^N)`.",
        spaceExplanation: "Maximum recursion stack depth is `N`, the number of rows.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up 2D State DP",
      intuition: {
        thinking:
          "Many distinct path pairs converge onto the same `(i, j1, j2)` state, and row `i` depends solely on row `i + 1`. Storing just two `m x m` tables lets us sweep upward from the last row without recomputation.",
        coreIdea:
          "Maintain `front[j1][j2]` representing optimal cherries from row `i + 1` downward when the robots stand at columns `j1` and `j2`. Initialize `front` on row `n - 1`, then iterate `i` from `n - 2` down to `0` building `curr[j1][j2]`.",
        whyItWorks:
          "Optimal substructure holds because future rewards from `(i + 1, nj1, nj2)` depend only on the current column pair `(nj1, nj2)` and row `i + 1`, never on earlier rows.",
        bruteForceBottleneck:
          "Recomputes identical `(i, j1, j2)` subproblems exponentially many times across overlapping trajectories.",
        eliminatedWork:
          "Tabulates each of the `N * M^2` distinct states once and discards older rows immediately after computing the row above.",
        techniqueUsed: "Bottom-Up Space-Optimized Multi-Agent Grid DP",
        comparisonWithBruteForce:
          "Reduces exponential `O(9^N)` runtime to polynomial `O(N * M^2)` while keeping auxiliary memory at `O(M^2)`.",
      },
      visual: {
        title: "Bottom-Up front[j1][j2] Table at Row 0 on Example 1 (m = 3)",
        caption: "Entry front[0][2] holds the optimal combined score 37 from (0, 0) and (0, 2).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["j1=0", "j1=1", "j1=2"],
          colHeaders: ["j2=0", "j2=1", "j2=2"],
          cells: [
            [
              { value: "29", highlight: "warn" },
              { value: "30" },
              { value: "37", highlight: "success" },
            ],
            [
              { value: "28" },
              { value: "26" },
              { value: "36", highlight: "accent" },
            ],
            [
              { value: "32" },
              { value: "31" },
              { value: "33" },
            ],
          ],
          footnote: "Row 0 start requires j1=0 and j2=2 -> front[0][2] = 37.",
        },
        components: [
          {
            label: "front[j1][j2] Buffer",
            desc: "Stores optimal cherries from row `i + 1` to `n - 1` for every column pair `(j1, j2)`.",
          },
          {
            label: "9-Transition Inner Loop",
            desc: "Evaluates `(j1 + dj1, j2 + dj2)` inside `[0, m - 1]` and adds `curr` cherries.",
          },
        ],
        walkthroughSteps: [
          "Seed `front[j1][j2]` using row 3 (`[7, 2, 8]`): e.g., `front[0][2] = 15`, `front[1][1] = 2`.",
          "Sweep rows `i = 2, 1, 0`: at `i = 2`, `(1, 2)` gets `6 + 2 + 15 = 23`.",
          "After processing row 0, read `front[0][m - 1] = front[0][2] = 37`.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `front` and `curr` matrices of size `m x m`.",
          "Initialize `front[j1][j2]` for all `0 <= j1, j2 < m` using row `n - 1`: `matrix[n-1][j1]` if `j1 == j2`, else `matrix[n-1][j1] + matrix[n-1][j2]`.",
          "For `i` from `n - 2` down to `0`, compute each `curr[j1][j2]` by scanning `dj1, dj2 in {-1, 0, 1}` within `[0, m - 1]` to maximize `front[nj1][nj2]`, then add the current row's cherries.",
          "Swap/copy `curr` into `front` after each row and return `front[0][m - 1]`.",
        ],
        pseudocode: `function cherryPickup(matrix):
    front = array(m, m)
    for j1 from 0 to m - 1:
        for j2 from 0 to m - 1:
            front[j1][j2] = matrix[n-1][j1] if j1 == j2 else matrix[n-1][j1] + matrix[n-1][j2]
    for i from n - 2 down to 0:
        curr = array(m, m)
        for j1 from 0 to m - 1:
            for j2 from 0 to m - 1:
                best = -INF
                for dj1 in [-1, 0, 1]:
                    for dj2 in [-1, 0, 1]:
                        nj1 = j1 + dj1; nj2 = j2 + dj2
                        if 0 <= nj1 < m and 0 <= nj2 < m:
                            best = max(best, front[nj1][nj2])
                gain = matrix[i][j1] if j1 == j2 else matrix[i][j1] + matrix[i][j2]
                curr[j1][j2] = gain + best
        front = curr
    return front[0][m - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int cherryPickup(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());
        vector<vector<int>> front(m, vector<int>(m, 0));
        vector<vector<int>> curr(m, vector<int>(m, 0));

        for (int j1 = 0; j1 < m; ++j1) {
            for (int j2 = 0; j2 < m; ++j2) {
                front[j1][j2] = (j1 == j2) ? matrix[n - 1][j1]
                                           : matrix[n - 1][j1] + matrix[n - 1][j2];
            }
        }

        for (int i = n - 2; i >= 0; --i) {
            for (int j1 = 0; j1 < m; ++j1) {
                for (int j2 = 0; j2 < m; ++j2) {
                    int bestNext = -1000000000;
                    for (int dj1 = -1; dj1 <= 1; ++dj1) {
                        for (int dj2 = -1; dj2 <= 1; ++dj2) {
                            int nj1 = j1 + dj1;
                            int nj2 = j2 + dj2;
                            if (nj1 >= 0 && nj1 < m && nj2 >= 0 && nj2 < m) {
                                bestNext = max(bestNext, front[nj1][nj2]);
                            }
                        }
                    }
                    int gain = (j1 == j2) ? matrix[i][j1]
                                          : matrix[i][j1] + matrix[i][j2];
                    curr[j1][j2] = gain + bestNext;
                }
            }
            swap(front, curr);
        }

        return front[0][m - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int cherryPickup(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;
        int[][] front = new int[m][m];
        int[][] curr = new int[m][m];

        for (int j1 = 0; j1 < m; j1++) {
            for (int j2 = 0; j2 < m; j2++) {
                front[j1][j2] = (j1 == j2) ? matrix[n - 1][j1]
                                           : matrix[n - 1][j1] + matrix[n - 1][j2];
            }
        }

        for (int i = n - 2; i >= 0; i--) {
            for (int j1 = 0; j1 < m; j1++) {
                for (int j2 = 0; j2 < m; j2++) {
                    int bestNext = -1_000_000_000;
                    for (int dj1 = -1; dj1 <= 1; dj1++) {
                        for (int dj2 = -1; dj2 <= 1; dj2++) {
                            int nj1 = j1 + dj1;
                            int nj2 = j2 + dj2;
                            if (nj1 >= 0 && nj1 < m && nj2 >= 0 && nj2 < m) {
                                bestNext = Math.max(bestNext, front[nj1][nj2]);
                            }
                        }
                    }
                    int gain = (j1 == j2) ? matrix[i][j1]
                                          : matrix[i][j1] + matrix[i][j2];
                    curr[j1][j2] = gain + bestNext;
                }
            }
            int[][] tmp = front;
            front = curr;
            curr = tmp;
        }

        return front[0][m - 1];
    }
}`,
        lineByLineNotes: [
          "Swapping `front` and `curr` references reuses allocated arrays in `O(1)` without extra allocations per row.",
          "Explicit bounds checking `0 <= nj1, nj2 < m` removes the need for sentinel padding columns.",
        ],
        equivalenceNote:
          "Both C++ and Java sweep rows `n - 2` down to `0` over identical `m x m` buffers and return `front[0][m - 1]`.",
      },
      complexity: {
        time: "O(N * M^2)",
        space: "O(M^2)",
        timeExplanation:
          "Processes `N` rows, each filling `M^2` states with a constant 9-transition inner check (`9 * N * M^2` operations).",
        spaceExplanation:
          "Stores only two `M x M` tables (`front` and `curr`), independent of `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized 3-Parameter Recursion",
          optimized: "Space-Optimized Bottom-Up 2D State DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(9^N)",
          optimized: "O(N * M^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(M^2)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Maps directly to the problem transitions without allocating DP tables.",
          optimized: "Handles max constraints (n, m <= 70) in ~3 * 10^6 operations with tiny memory.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out immediately once n exceeds ~12 due to 9-way branching.",
          optimized: "Requires nested loops over all m^2 column pairs even for unreachable top-row states.",
        },
      ],
      preferableReason:
        "Bottom-up `O(N * M^2)` DP with `O(M^2)` rolling rows easily meets `n, m <= 70` limits while avoiding recursion overhead.",
      tradeoffNote:
        "A 3D memoized table `dp[n][m][m]` also achieves `O(N * M^2)` time and visits only reachable states, trading `O(N * M^2)` memory for simpler top-down pruning.",
    },
    takeaways: {
      keyConcept:
        "Synchronize both robots on a shared row index `i` so state `(i, j1, j2)` prevents double-counting shared cells.",
      algorithmicPattern: "Multi-Agent Fixed-Step Grid DP",
      commonMistakes: [
        "Solving Robot 1 greedily first and clearing its path before running Robot 2—this fails when optimal combined paths differ from the single-robot optimum.",
        "Adding `matrix[i][j1]` twice when `j1 == j2` instead of collecting the cell once.",
      ],
      edgeCases: [
        "`m = 2`: robots start adjacent at `(0, 0)` and `(0, 1)` and frequently collide; `j1 == j2` check must hold at every row.",
        "Matrices full of zeros: return value must be `0`, not `-1e9`.",
      ],
      interviewTips: [
        "Explain immediately why two separate path runs do not work (example: two high-value branches vs one shared bottleneck) and how simultaneous simulation fixes it.",
        "Mention symmetry `dp[j1][j2] == dp[j2][j1]` or `j1 <= j2` as a constant-factor speedup.",
      ],
      relatedProblemIds: [
        "minimum-falling-path-sum",
        "grid-unique-paths",
        "triangle",
      ],
    },
  },
  {
    id: "count-square-submatrices-with-all-one",
    sequenceNumber: 396,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-grids",
    topicTitle: "DP on grids",
    title: "Count Square Submatrices with All Ones",
    difficulty: "Unspecified",
    topicTags: ["Dynamic Programming"],
    patternTags: [],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-square-submatrices-with-all-one",
      leetcodeUrl: "https://leetcode.com/problems/count-square-submatrices-with-all-ones/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/count-square-submatrices-with-all-ones",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` binary matrix `matrix` consisting strictly of `0`s and `1`s, count and return the total number of square submatrices (of all sizes `1 x 1`, `2 x 2`, `3 x 3`, ...) whose entries are all `1`.",
      inputFormat:
        "A 2D binary integer grid `matrix` of dimensions `n x m` where `matrix[i][j]` is `0` or `1`.",
      outputFormat:
        "Return an integer equal to the total count of all-ones square submatrices across every position and side length.",
      constraints: [
        "1 <= matrix.length <= 300",
        "1 <= matrix[0].length <= 300",
        "0 <= matrix[i][j] <= 1",
      ],
      examples: [
        {
          input: "matrix = [[1, 1, 1], [1, 1, 1], [0, 1, 1]]",
          output: "11",
          explanation:
            "There are 8 squares of size 1x1 and 3 squares of size 2x2 (anchored at (1,1), (1,2), and (2,2)), giving 8 + 3 = 11.",
        },
        {
          input: "matrix = [[1, 0, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]]",
          output: "13",
          explanation:
            "There are 10 individual 1x1 squares and 3 squares of size 2x2, totaling 13.",
        },
      ],
      starterSignatureNote:
        "C++: `int countSquares(vector<vector<int>>& matrix)` | Java: `public int countSquares(int[][] matrix)`.",
    },
    bruteForce: {
      label: "Expand Square Side Length from Each Top-Left Cell",
      intuition: {
        thinking:
          "Every square submatrix has a unique top-left corner `(r, c)` and side length `s >= 1`. Checking increasing side lengths from each `1` cell enumerates every valid square directly.",
        coreIdea:
          "For each cell `(r, c)` with `matrix[r][c] == 1`, try side lengths `s = 1, 2, ...` while `r + s - 1 < n` and `c + s - 1 < m`. Verify the new bottom row and right column of size `s` contain only `1`s; stop expanding as soon as a `0` appears.",
        whyItWorks:
          "Since the `(s - 1) x (s - 1)` interior was already verified on the previous step, checking only the added L-shaped border of length `2s - 1` confirms whether the `s x s` square is all ones.",
      },
      visual: {
        title: "Top-Left Expansion on [[1, 1, 1], [1, 1, 1], [0, 1, 1]]",
        caption: "Anchor (0, 0) expands to size 1 and 2, then stops at size 3 due to the 0 at (2, 0).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1", "r=2"],
          colHeaders: ["c=0", "c=1", "c=2"],
          cells: [
            [
              { value: "1 (2 sq)", highlight: "success" },
              { value: "1 (2 sq)", highlight: "success" },
              { value: "1 (1 sq)" },
            ],
            [
              { value: "1 (1 sq)" },
              { value: "1 (2 sq)", highlight: "accent" },
              { value: "1 (1 sq)" },
            ],
            [
              { value: "0 (0 sq)", highlight: "warn" },
              { value: "1 (1 sq)" },
              { value: "1 (1 sq)" },
            ],
          ],
          footnote: "Summing valid square counts from every top-left corner yields 2+2+1 + 1+2+1 + 0+1+1 = 11.",
        },
        components: [
          {
            label: "Anchor Cell (r, c)",
            desc: "Serves as top-left corner; contributes `1` per valid expansion size `s`.",
          },
          {
            label: "Border Verification",
            desc: "Stops at `(2, 0) = 0`, bounding anchor `(0, 0)` to sizes `1` and `2`.",
          },
        ],
        walkthroughSteps: [
          "Anchor `(0, 0)`: size 1 valid (+1), size 2 border `(1,0),(1,1),(0,1)` all 1 (+1), size 3 hits `matrix[2][0]=0` (stop).",
          "Anchor `(0, 1)`: size 1 valid (+1), size 2 border all 1 (+1).",
          "Anchor `(1, 1)`: size 1 valid (+1), size 2 border `(2,1),(2,2),(1,2)` all 1 (+1). Total = 11.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `total = 0` and let `n, m` be the matrix dimensions.",
          "Iterate over every cell `(r, c)` where `matrix[r][c] == 1`.",
          "Expand `size` from `1` up to `min(n - r, m - c)`: check row `r + size - 1` (columns `c .. c + size - 1`) and column `c + size - 1` (rows `r .. r + size - 1`).",
          "If all checked border entries are `1`, increment `total`; otherwise break out of the `size` loop for `(r, c)`.",
        ],
        pseudocode: `function countSquares(matrix):
    total = 0
    for r from 0 to n - 1:
        for c from 0 to m - 1:
            if matrix[r][c] == 0: continue
            maxSide = min(n - r, m - c)
            for s from 1 to maxSide:
                ok = true
                for k from 0 to s - 1:
                    if matrix[r + s - 1][c + k] == 0 or matrix[r + k][c + s - 1] == 0:
                        ok = false; break
                if not ok: break
                total += 1
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int countSquares(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());
        int total = 0;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (matrix[r][c] == 0) continue;
                int maxSide = min(n - r, m - c);
                for (int s = 1; s <= maxSide; ++s) {
                    bool ok = true;
                    for (int k = 0; k < s; ++k) {
                        if (matrix[r + s - 1][c + k] == 0 || matrix[r + k][c + s - 1] == 0) {
                            ok = false;
                            break;
                        }
                    }
                    if (!ok) break;
                    ++total;
                }
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countSquares(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;
        int total = 0;

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (matrix[r][c] == 0) continue;
                int maxSide = Math.min(n - r, m - c);
                for (int s = 1; s <= maxSide; s++) {
                    boolean ok = true;
                    for (int k = 0; k < s; k++) {
                        if (matrix[r + s - 1][c + k] == 0 || matrix[r + k][c + s - 1] == 0) {
                            ok = false;
                            break;
                        }
                    }
                    if (!ok) break;
                    total++;
                }
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Breaking immediately on the first `0` exploits monotonicity: if an `s x s` square fails, no larger square at `(r, c)` can be all ones.",
          "Checking only the new bottom edge and right edge saves re-verifying the `(s - 1) x (s - 1)` interior.",
        ],
        equivalenceNote:
          "Both C++ and Java expand square borders from every `1` cell with identical termination rules.",
      },
      complexity: {
        time: "O(N * M * min(N, M)^2)",
        space: "O(1)",
        timeExplanation:
          "Each of the `N * M` cells can expand up to `min(N, M)` side lengths, checking `O(s)` border cells per step (`O(min(N, M)^2)` per cell in an all-ones grid).",
        spaceExplanation: "Uses only constant scalar counters without auxiliary tables.",
      },
    },
    optimized: {
      label: "Space-Optimized Bottom-Up Square DP",
      intuition: {
        thinking:
          "Instead of anchoring squares at the top-left and re-scanning borders, anchor them at the bottom-right cell `(i, j)`. If the largest all-ones square ending at `(i, j)` has side length `k`, it simultaneously accounts for `k` squares ending at `(i, j)` of sizes `1, 2, ..., k`.",
        coreIdea:
          "Let `dp[i][j]` be the side length of the largest all-ones square whose bottom-right corner is `(i, j)`. When `matrix[i][j] == 1`, `dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])` (or `1` on row 0 / col 0). Sum `dp[i][j]` across all cells.",
        whyItWorks:
          "A square of side `k` ends at `(i, j)` if and only if `(i, j)` is `1` and all-ones squares of at least side `k - 1` end at top `(i - 1, j)`, left `(i, j - 1)`, and top-left `(i - 1, j - 1)`.",
        bruteForceBottleneck:
          "Re-reads overlapping submatrix borders repeatedly for neighboring top-left corners.",
        eliminatedWork:
          "Aggregates all three neighboring square-size constraints into a single `O(1)` minimum per cell, using a rolling 1D row.",
        techniqueUsed: "2D Matrix Square DP with 1D Rolling Row Optimization",
        comparisonWithBruteForce:
          "Lowers worst-case runtime from `O(N * M * min(N, M)^2)` to strict `O(N * M)` with `O(M)` extra space.",
      },
      visual: {
        title: "Bottom-Right dp[i][j] Values on [[1, 1, 1], [1, 1, 1], [0, 1, 1]]",
        caption: "Each cell's value equals both the max square side ending there and its count contribution.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=0", "i=1", "i=2"],
          colHeaders: ["j=0", "j=1", "j=2"],
          cells: [
            [{ value: "1" }, { value: "1" }, { value: "1" }],
            [
              { value: "1" },
              { value: "2", highlight: "success" },
              { value: "2", highlight: "success" },
            ],
            [
              { value: "0", highlight: "warn" },
              { value: "1" },
              { value: "2", highlight: "accent" },
            ],
          ],
          footnote: "Total = 1+1+1 + 1+2+2 + 0+1+2 = 11.",
        },
        components: [
          {
            label: "Rolling Row prev[m]",
            desc: "Holds `dp[i - 1][*]` while `diag` tracks the overwritten `dp[i - 1][j - 1]`.",
          },
          {
            label: "Total Accumulator",
            desc: "Adds `dp[i][j]` directly because a max side of `k` implies squares of sizes `1..k`.",
          },
        ],
        walkthroughSteps: [
          "Row 0 copies `[1, 1, 1]`, adding 3 to `total`.",
          "Row 1 computes `dp[1][1] = 1 + min(1, 1, 1) = 2` and `dp[1][2] = 1 + min(1, 2, 1) = 2`, adding 5 (`total = 8`).",
          "Row 2 sets `dp[2][0] = 0`, `dp[2][1] = 1`, `dp[2][2] = 1 + min(2, 1, 2) = 2`, reaching `total = 11`.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a 1D array `dp` of size `m` initialized to `0`, and set `total = 0`.",
          "For each row `i` from `0` to `n - 1`, initialize `prevDiag = 0`.",
          "For each column `j` from `0` to `m - 1`, save `temp = dp[j]` (representing `dp[i - 1][j]` before update).",
          "If `matrix[i][j] == 1`, set `dp[j] = 1 + min({dp[j], (j > 0 ? dp[j - 1] : 0), prevDiag})`; else set `dp[j] = 0`. Update `prevDiag = temp` and add `dp[j]` to `total`.",
        ],
        pseudocode: `function countSquares(matrix):
    dp = array(m, 0)
    total = 0
    for i from 0 to n - 1:
        prevDiag = 0
        for j from 0 to m - 1:
            temp = dp[j]
            if matrix[i][j] == 1:
                left = dp[j - 1] if j > 0 else 0
                dp[j] = 1 + min(dp[j], left, prevDiag)
                total += dp[j]
            else:
                dp[j] = 0
            prevDiag = temp
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int countSquares(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        int m = static_cast<int>(matrix[0].size());
        vector<int> dp(m, 0);
        int total = 0;

        for (int i = 0; i < n; ++i) {
            int prevDiag = 0;
            for (int j = 0; j < m; ++j) {
                int temp = dp[j];
                if (matrix[i][j] == 1) {
                    int left = (j > 0) ? dp[j - 1] : 0;
                    dp[j] = 1 + min({dp[j], left, prevDiag});
                    total += dp[j];
                } else {
                    dp[j] = 0;
                }
                prevDiag = temp;
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countSquares(int[][] matrix) {
        int n = matrix.length;
        int m = matrix[0].length;
        int[] dp = new int[m];
        int total = 0;

        for (int i = 0; i < n; i++) {
            int prevDiag = 0;
            for (int j = 0; j < m; j++) {
                int temp = dp[j];
                if (matrix[i][j] == 1) {
                    int left = (j > 0) ? dp[j - 1] : 0;
                    dp[j] = 1 + Math.min(dp[j], Math.min(left, prevDiag));
                    total += dp[j];
                } else {
                    dp[j] = 0;
                }
                prevDiag = temp;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Storing `temp = dp[j]` before mutating `dp[j]` preserves the top-left diagonal `dp[i - 1][j - 1]` for column `j + 1`.",
          "Input `matrix` remains completely unmodified, making the solution pure and thread-safe.",
        ],
        equivalenceNote:
          "Both C++ and Java compress the DP matrix into a single length-`m` array plus `prevDiag`, returning identical total square counts.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(M)",
        timeExplanation:
          "Visits each of the `N * M` cells once and computes `dp[j]` in `O(1)` time.",
        spaceExplanation:
          "Maintains only a single 1D array `dp` of length `M` without mutating the input matrix.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-Left Cell Border Expansion",
          optimized: "Bottom-Right 1D Space-Optimized DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * M * min(N, M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Requires zero extra memory and mirrors the literal square definition.",
          optimized: "Scales cleanly to 300 x 300 grids in linear cell count (~9 * 10^4 steps).",
        },
        {
          parameter: "Limitations",
          bruteForce: "Up to 10^8+ redundant border checks on a dense 300 x 300 matrix of 1s.",
          optimized: "Uses `O(M)` extra memory unless in-place input mutation is acceptable.",
        },
      ],
      preferableReason:
        "Bottom-up DP computes every cell in `O(1)` using three neighbors, dropping worst-case complexity from quartic/cubic to linear in grid size.",
      tradeoffNote:
        "If modifying `matrix` in place is permitted, storing `dp` directly inside `matrix[i][j]` reduces auxiliary space to `O(1)`.",
    },
    takeaways: {
      keyConcept:
        "The largest all-ones square ending at `(i, j)` of side `k` contributes exactly `k` all-ones squares ending at `(i, j)`.",
      algorithmicPattern: "2D Grid Square DP (Bottom-Right Transition)",
      commonMistakes: [
        "Returning `max(dp[i][j])` (which solves Maximal Square) instead of summing `dp[i][j]` across all cells.",
        "Forgetting to reset `dp[j] = 0` when `matrix[i][j] == 0` in the 1D space-optimized array.",
      ],
      edgeCases: [
        "All-zeros matrix: every `dp[j]` stays `0` and returns `0`.",
        "Single row or single column (`1 x m` or `n x 1`): only `1 x 1` squares exist, equal to the count of `1`s.",
      ],
      interviewTips: [
        "Clearly prove why `min(top, left, topLeft) + 1` works using the bottleneck neighbor diagram.",
        "Mention the `O(M)` non-mutating row vs `O(1)` in-place variant as a follow-up.",
      ],
      relatedProblemIds: [
        "grid-unique-paths",
        "unique-paths-ii",
        "cherry-pickup-ii",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock",
    sequenceNumber: 397,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best time to buy and sell stock",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/best-time-to-buy-and-sell-stock",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of length `n` where `arr[i]` represents the stock price on day `i`, determine the maximum profit achievable from at most one buy followed by one sell on a strictly later day. If no profitable trade exists, return `0`.",
      inputFormat:
        "An integer array `arr` of daily stock prices and its length `n`.",
      outputFormat:
        "Return a single integer representing the maximum achievable profit from at most one transaction.",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr = [10, 7, 5, 8, 11, 9]",
          output: "6",
          explanation: "Buy on day 2 (price = 5) and sell on day 4 (price = 11) for profit 11 - 5 = 6.",
        },
        {
          input: "arr = [5, 4, 3, 2, 1]",
          output: "0",
          explanation: "Prices only decline, so skipping any transaction yields maximum profit 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int stockBuySell(vector<int> arr, int n)` | Java: `public int stockBuySell(int[] arr, int n)`.",
    },
    bruteForce: {
      label: "All Buy-Sell Day Pairs Nested Scan",
      intuition: {
        thinking:
          "With at most one transaction, a trade is completely specified by picking a buy day `i` and a later sell day `j > i`.",
        coreIdea:
          "Enumerate all pairs `(i, j)` with `0 <= i < j < n`, evaluate `arr[j] - arr[i]`, and keep the maximum over `0`.",
        whyItWorks:
          "Exhaustively tests every valid `(buy, sell)` day pair respecting `buy < sell`.",
      },
      visual: {
        title: "All-Pairs Check on [10, 7, 5, 8, 11, 9]",
        caption: "Pair (buy idx=2 at 5, sell idx=4 at 11) yields the maximum profit of 6.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "10" },
            { index: "1", value: "7" },
            { index: "2", value: "5", highlight: "success" },
            { index: "3", value: "8" },
            { index: "4", value: "11", highlight: "accent" },
            { index: "5", value: "9" },
          ],
          pointers: [
            { label: "buy i=2", cellIndex: 2, color: "success" },
            { label: "sell j=4", cellIndex: 4, color: "accent" },
          ],
          bracket: { from: 2, to: 5, label: "Best Profit = 11 - 5 = 6" },
        },
        components: [
          {
            label: "Buy Pointer i",
            desc: "Fixes the purchase day `i` across `0 .. n - 2`.",
          },
          {
            label: "Sell Pointer j",
            desc: "Scans every future day `j > i` to compute `arr[j] - arr[i]`.",
          },
        ],
        walkthroughSteps: [
          "For `i = 0` (`10`) and `i = 1` (`7`), max profit is `11 - 7 = 4`.",
          "For `i = 2` (`5`), scanning `j = 3, 4, 5` hits `j = 4` (`11`), updating best profit to `6`.",
          "Remaining `i = 3, 4` yield at most `3`, so final answer is `6`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxProfit = 0`.",
          "For each buy index `i` from `0` to `n - 2`, iterate sell index `j` from `i + 1` to `n - 1`.",
          "Update `maxProfit = max(maxProfit, arr[j] - arr[i])`.",
          "Return `maxProfit`.",
        ],
        pseudocode: `function stockBuySell(arr, n):
    maxProfit = 0
    for i from 0 to n - 2:
        for j from i + 1 to n - 1:
            maxProfit = max(maxProfit, arr[j] - arr[i])
    return maxProfit`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n) {
        int maxProfit = 0;
        for (int i = 0; i < n - 1; ++i) {
            for (int j = i + 1; j < n; ++j) {
                maxProfit = max(maxProfit, arr[j] - arr[i]);
            }
        }
        return maxProfit;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n) {
        int maxProfit = 0;
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                maxProfit = Math.max(maxProfit, arr[j] - arr[i]);
            }
        }
        return maxProfit;
    }
}`,
        lineByLineNotes: [
          "Initializing `maxProfit = 0` handles strictly decreasing arrays automatically.",
          "Loop bound `i < n - 1` safely returns `0` when `n <= 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java check all `n * (n - 1) / 2` pairs `(i, j)` identically.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Evaluates `n * (n - 1) / 2` buy-sell index pairs across two nested loops.",
        spaceExplanation: "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Single-Pass Prefix Minimum Tracking",
      intuition: {
        thinking:
          "If we decide to sell on day `i`, the single best day to have bought is the day with the lowest stock price among `0 .. i - 1`.",
        coreIdea:
          "Maintain `minPrice` seen so far as we scan left to right. At each day `i`, compute candidate profit `arr[i] - minPrice`, update `maxProfit`, and then update `minPrice = min(minPrice, arr[i])`.",
        whyItWorks:
          "Remembering the running prefix minimum summarizes all prior buy choices in one state variable (equivalently a 1-transaction DP state `minCost`).",
        bruteForceBottleneck:
          "Re-checks every earlier buy index `i < j` separately for each sell day `j`.",
        eliminatedWork:
          "Collapses the inner `O(N)` search over earlier buy days into an `O(1)` prefix minimum update.",
        techniqueUsed: "Prefix Minimum / 1-State Space-Optimized DP",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2)` to `O(N)` while keeping `O(1)` space.",
      },
      visual: {
        title: "Single-Pass minPrice & maxProfit Trace on [10, 7, 5, 8, 11, 9]",
        caption: "minPrice drops to 5 at day 2, allowing day 4 (11) to achieve profit 6.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Day 0 (price=10)",
              cells: [
                { label: "minPrice=10", highlight: "accent" },
                { label: "profit=0" },
              ],
            },
            {
              stepTitle: "Day 2 (price=5)",
              cells: [
                { label: "minPrice=5", highlight: "success" },
                { label: "profit=0" },
              ],
            },
            {
              stepTitle: "Day 4 (price=11)",
              cells: [
                { label: "minPrice=5" },
                { label: "profit=6", highlight: "success" },
              ],
            },
            {
              stepTitle: "Day 5 (price=9)",
              cells: [
                { label: "minPrice=5" },
                { label: "profit=6", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Prefix Minimum (minPrice)",
            desc: "Tracks the lowest possible buy cost strictly before or up to the current day.",
          },
          {
            label: "Best Profit (maxProfit)",
            desc: "Captures `max(maxProfit, arr[i] - minPrice)` on each step.",
          },
        ],
        walkthroughSteps: [
          "Initialize `minPrice = arr[0] = 10`, `maxProfit = 0`.",
          "Days 1–2 lower `minPrice` from `10` -> `7` -> `5`.",
          "Day 3 yields `8 - 5 = 3`; Day 4 yields `11 - 5 = 6` (`maxProfit = 6`); Day 5 stays at `6`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1`, return `0`.",
          "Set `minPrice = arr[0]` and `maxProfit = 0`.",
          "For `i` from `1` to `n - 1`: update `maxProfit = max(maxProfit, arr[i] - minPrice)` and `minPrice = min(minPrice, arr[i])`.",
          "Return `maxProfit`.",
        ],
        pseudocode: `function stockBuySell(arr, n):
    if n <= 1: return 0
    minPrice = arr[0]
    maxProfit = 0
    for i from 1 to n - 1:
        maxProfit = max(maxProfit, arr[i] - minPrice)
        minPrice = min(minPrice, arr[i])
    return maxProfit`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n) {
        if (n <= 1) return 0;
        int minPrice = arr[0];
        int maxProfit = 0;
        for (int i = 1; i < n; ++i) {
            maxProfit = max(maxProfit, arr[i] - minPrice);
            minPrice = min(minPrice, arr[i]);
        }
        return maxProfit;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n) {
        if (n <= 1) return 0;
        int minPrice = arr[0];
        int maxProfit = 0;
        for (int i = 1; i < n; i++) {
            maxProfit = Math.max(maxProfit, arr[i] - minPrice);
            minPrice = Math.min(minPrice, arr[i]);
        }
        return maxProfit;
    }
}`,
        lineByLineNotes: [
          "Evaluating `arr[i] - minPrice` before updating `minPrice` guarantees the buy occurs no later than day `i` (and if `arr[i]` is the new minimum, `arr[i] - arr[i] = 0`).",
          "Handles `n <= 1` cleanly without accessing `arr[0]` on empty inputs.",
        ],
        equivalenceNote:
          "Both C++ and Java execute an identical linear scan with two scalar state variables.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single linear pass over all `n` prices performing `O(1)` work per element.",
        spaceExplanation: "Stores only `minPrice` and `maxProfit`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested All-Pairs Search",
          optimized: "Single-Pass Prefix Minimum DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly checks every chronological pair `(i, j)`.",
          optimized: "Optimal linear runtime; handles `n = 10^5` effortlessly.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Up to 5 * 10^9 operations at `n = 10^5`, causing TLE.",
          optimized: "None; matches information-theoretic lower bound for unsorted arrays.",
        },
      ],
      preferableReason:
        "Prefix minimum tracking runs in strict `O(N)` time and `O(1)` space, scaling cleanly to `10^5` days.",
      tradeoffNote:
        "Equivalently viewed as running Kadane's algorithm on the adjacent difference array `diff[i] = arr[i] - arr[i - 1]`.",
    },
    takeaways: {
      keyConcept:
        "Fixing the sell day `i` reduces the optimal buy choice to the minimum price seen in `arr[0 .. i - 1]`.",
      algorithmicPattern: "Prefix State DP / Single-Pass Greedy",
      commonMistakes: [
        "Picking the global minimum and global maximum independently without enforcing `buyIndex < sellIndex`.",
        "Initializing `maxProfit` to `-INF` instead of `0` and returning a negative profit on strictly decreasing prices.",
      ],
      edgeCases: [
        "`n == 1`: no sell day exists after buying, so profit must be `0`.",
        "Strictly decreasing or constant array `[5, 4, 3, 2, 1]`: answer is `0`.",
      ],
      interviewTips: [
        "Connect this directly to Kadane's maximum subarray sum on day-to-day price differences.",
        "Use `minPrice` as the conceptual bridge to multi-state `hold`/`cash` DP in Stock II through IV.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock-ii",
        "best-time-to-buy-and-sell-stock-iii",
        "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock-ii",
    sequenceNumber: 398,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best time to buy and sell stock II",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-ii",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` daily stock prices, compute the maximum total profit achievable by executing any number of buy-and-sell transactions. You may hold at most one share at any time and must sell any held share before buying again (selling and re-buying on the same day yields net zero effect and is allowed).",
      inputFormat:
        "An integer array `arr` of daily stock prices and its length `n`.",
      outputFormat:
        "Return a single integer equal to the maximum cumulative profit across unlimited sequential transactions.",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i] <= 10^4",
      ],
      examples: [
        {
          input: "arr = [9, 2, 6, 4, 7, 3]",
          output: "7",
          explanation: "Buy at 2, sell at 6 (+4), then buy at 4, sell at 7 (+3) for a total of 7.",
        },
        {
          input: "arr = [2, 3, 4, 5, 6]",
          output: "4",
          explanation: "Buy at 2 and sell at 6 (or capture each +1 rise) for a total profit of 4.",
        },
      ],
      starterSignatureNote:
        "C++: `int stockBuySell(vector<int> arr, int n)` | Java: `public int stockBuySell(int[] arr, int n)`.",
    },
    bruteForce: {
      label: "Recursive Buy/Hold Decision Tree",
      intuition: {
        thinking:
          "On each day `idx`, whether we can buy or must sell depends only on a single boolean state `canBuy`. Trying both acting (buy/sell) and skipping explores every valid trading schedule.",
        coreIdea:
          "Define `solve(idx, canBuy)`: when `canBuy == 1`, choose `max(-arr[idx] + solve(idx + 1, 0), solve(idx + 1, 1))`; when `canBuy == 0`, choose `max(arr[idx] + solve(idx + 1, 1), solve(idx + 1, 0))`.",
        whyItWorks:
          "Toggling `canBuy` between `1` and `0` enforces the at-most-one-share rule across all `2^N` daily action sequences.",
      },
      visual: {
        title: "Buy/Sell Decision Tree on [9, 2, 6, 4, 7, 3]",
        caption: "Each day branches between executing a valid trade or waiting.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 220,
          nodes: [
            { id: "d0", x: 200, y: 34, label: "i=0 (9), buy=1", highlight: "accent" },
            { id: "d1b", x: 110, y: 110, label: "i=1 (2), buy=0", sub: "bought @9" },
            { id: "d1s", x: 290, y: 110, label: "i=1 (2), buy=1", sub: "skipped 9", highlight: "success" },
            { id: "d2b", x: 215, y: 184, label: "i=2 (6), buy=0", sub: "bought @2", highlight: "success" },
            { id: "d2s", x: 350, y: 184, label: "i=2 (6), buy=1", sub: "skipped 2" },
          ],
          edges: [
            { from: "d0", to: "d1b", label: "-9" },
            { from: "d0", to: "d1s", label: "0", highlight: true },
            { from: "d1s", to: "d2b", label: "-2", highlight: true },
            { from: "d1s", to: "d2s", label: "0" },
          ],
        },
        components: [
          {
            label: "canBuy State",
            desc: "`1` means free to buy or wait; `0` means holding a share so we can sell or hold.",
          },
          {
            label: "Optimal Subpath",
            desc: "Skipping `9`, buying at `2`, selling at `6` (+4), buying at `4`, selling at `7` (+3) totals `7`.",
          },
        ],
        walkthroughSteps: [
          "At `i = 0` (`9`), skipping beats buying because `2 < 9`.",
          "At `i = 1` (`2`), buying reduces cash by `2` and flips `canBuy` to `0`.",
          "At `i = 2` (`6`), selling adds `+6` (net `+4`), then buying `4` and selling `7` adds `+3` for `7`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(idx, canBuy, arr, n)` returning `0` when `idx == n`.",
          "If `canBuy == 1`, return `max(-arr[idx] + solve(idx + 1, 0), solve(idx + 1, 1))`.",
          "If `canBuy == 0`, return `max(arr[idx] + solve(idx + 1, 1), solve(idx + 1, 0))`.",
          "Start with `solve(0, 1, arr, n)`.",
        ],
        pseudocode: `function solve(idx, canBuy, arr, n):
    if idx == n: return 0
    if canBuy == 1:
        return max(-arr[idx] + solve(idx + 1, 0), solve(idx + 1, 1))
    else:
        return max(arr[idx] + solve(idx + 1, 1), solve(idx + 1, 0))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int canBuy, const vector<int>& arr, int n) {
        if (idx == n) return 0;
        if (canBuy == 1) {
            int buy = -arr[idx] + solve(idx + 1, 0, arr, n);
            int skip = solve(idx + 1, 1, arr, n);
            return max(buy, skip);
        }
        int sell = arr[idx] + solve(idx + 1, 1, arr, n);
        int hold = solve(idx + 1, 0, arr, n);
        return max(sell, hold);
    }

public:
    int stockBuySell(vector<int> arr, int n) {
        return solve(0, 1, arr, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int canBuy, int[] arr, int n) {
        if (idx == n) return 0;
        if (canBuy == 1) {
            int buy = -arr[idx] + solve(idx + 1, 0, arr, n);
            int skip = solve(idx + 1, 1, arr, n);
            return Math.max(buy, skip);
        }
        int sell = arr[idx] + solve(idx + 1, 1, arr, n);
        int hold = solve(idx + 1, 0, arr, n);
        return Math.max(sell, hold);
    }

    public int stockBuySell(int[] arr, int n) {
        return solve(0, 1, arr, n);
    }
}`,
        lineByLineNotes: [
          "Starting at `(0, 1)` reflects having no stock initially.",
          "If a share is never sold by `n`, its `-arr[buyIdx]` cost makes that branch suboptimal compared to never buying it.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical binary-state recursion over `(idx, canBuy)`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each day splits into two recursive choices, forming a binary tree of depth `N`.",
        spaceExplanation: "Call stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 2-State Bottom-Up DP",
      intuition: {
        thinking:
          "Each day `i` depends only on the two values `(aheadBuy, aheadNotBuy)` from day `i + 1`. Collapsing the DP table to two rolling integers solves every state once in reverse order.",
        coreIdea:
          "Initialize `aheadBuy = 0` and `aheadNotBuy = 0` at `i = n`. Sweep `i` from `n - 1` down to `0`: `currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)` and `currNotBuy = max(arr[i] + aheadBuy, aheadNotBuy)`. Return `aheadBuy`.",
        whyItWorks:
          "Exact bottom-up tabulation of the recursive recurrence preserves optimality while eliminating overlapping calls and keeping only the next day's two states.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, canBuy)` subproblems exponentially many times.",
        eliminatedWork:
          "Evaluates each of the `2 * N` states once in `O(1)` time without recursion or an `N x 2` table.",
        techniqueUsed: "Space-Optimized State-Machine DP (2-State Rolling Variables)",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N)` and auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Reverse DP State Trace on [9, 2, 6, 4, 7, 3]",
        caption: "Sweeping from day 5 back to day 0 updates (currBuy, currNotBuy) in O(1) space.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Base i=6 & Day 5 (3)",
              cells: [
                { label: "buy=0" },
                { label: "notBuy=3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Day 4 (7) & Day 3 (4)",
              cells: [
                { label: "buy=3", highlight: "success" },
                { label: "notBuy=7" },
              ],
            },
            {
              stepTitle: "Day 2 (6) & Day 1 (2)",
              cells: [
                { label: "buy=7", highlight: "success" },
                { label: "notBuy=9" },
              ],
            },
            {
              stepTitle: "Day 0 (9) Final",
              cells: [
                { label: "buy=7", highlight: "success" },
                { label: "notBuy=16" },
              ],
            },
          ],
        },
        components: [
          {
            label: "aheadBuy (canBuy=1)",
            desc: "Best profit from `i + 1..n - 1` starting with zero shares held.",
          },
          {
            label: "aheadNotBuy (canBuy=0)",
            desc: "Best profit from `i + 1..n - 1` while already holding one share.",
          },
        ],
        walkthroughSteps: [
          "At `i = 5 (3)`: `currNotBuy = max(3 + 0, 0) = 3`, `currBuy = 0`.",
          "At `i = 4 (7)`: `currNotBuy = 7`; at `i = 3 (4)`: `currBuy = max(-4 + 7, 0) = 3`.",
          "At `i = 2 (6)`: `currNotBuy = 9`; at `i = 1 (2)`: `currBuy = 7`; at `i = 0 (9)`: `currBuy = 7`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `aheadBuy = 0` and `aheadNotBuy = 0`.",
          "Loop `i` from `n - 1` down to `0`.",
          "Compute `currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)` and `currNotBuy = max(arr[i] + aheadBuy, aheadNotBuy)`.",
          "Assign `aheadBuy = currBuy`, `aheadNotBuy = currNotBuy`, and return `aheadBuy` after the loop.",
        ],
        pseudocode: `function stockBuySell(arr, n):
    aheadBuy = 0
    aheadNotBuy = 0
    for i from n - 1 down to 0:
        currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)
        currNotBuy = max(arr[i] + aheadBuy, aheadNotBuy)
        aheadBuy = currBuy
        aheadNotBuy = currNotBuy
    return aheadBuy`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n) {
        int aheadBuy = 0;
        int aheadNotBuy = 0;
        for (int i = n - 1; i >= 0; --i) {
            int currBuy = max(-arr[i] + aheadNotBuy, aheadBuy);
            int currNotBuy = max(arr[i] + aheadBuy, aheadNotBuy);
            aheadBuy = currBuy;
            aheadNotBuy = currNotBuy;
        }
        return aheadBuy;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n) {
        int aheadBuy = 0;
        int aheadNotBuy = 0;
        for (int i = n - 1; i >= 0; i--) {
            int currBuy = Math.max(-arr[i] + aheadNotBuy, aheadBuy);
            int currNotBuy = Math.max(arr[i] + aheadBuy, aheadNotBuy);
            aheadBuy = currBuy;
            aheadNotBuy = currNotBuy;
        }
        return aheadBuy;
    }
}`,
        lineByLineNotes: [
          "Computing both `currBuy` and `currNotBuy` from `ahead*` before overwriting ensures simultaneous transition consistency.",
          "Max possible profit is at most `(10^5 / 2) * 10^4 = 5 * 10^8`, which fits safely within signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java sweep backward using identical 2-variable state transitions.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Evaluates two constant-time expressions per day across `n` days.",
        spaceExplanation: "Uses only four scalar integer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Exponential Buy/Sell Recursion",
          optimized: "Space-Optimized 2-State DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward translation of buy/sell/skip decisions.",
          optimized: "Optimal linear time, constant space, and directly extends to cooldown, fees, and `k` caps.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explodes exponentially past `n ~ 25`.",
          optimized: "Requires careful attention to simultaneous update order when compressing to two variables.",
        },
      ],
      preferableReason:
        "The 2-state rolling DP matches the optimal `O(N)` time and `O(1)` space bound while generalizing cleanly to every constrained stock variant.",
      tradeoffNote:
        "Because transactions are unlimited and fee-free, a greedy pass summing `max(0, arr[i] - arr[i - 1])` gives the same result in `O(N)` time and `O(1)` space.",
    },
    takeaways: {
      keyConcept:
        "Daily trading decisions depend only on whether you currently hold a share (`canBuy` in `{0, 1}`), forming a 2-state DP.",
      algorithmicPattern: "State-Machine DP / Valley-Peak Greedy",
      commonMistakes: [
        "Returning `aheadNotBuy` instead of `aheadBuy` at the end (which assumes starting with a share already held).",
        "Overwriting `aheadBuy` before computing `currNotBuy` on the same iteration.",
      ],
      edgeCases: [
        "Monotonically increasing `[2, 3, 4, 5, 6]`: capturing all consecutive rises equals buying at `2` and selling at `6` (`4`).",
        "Strictly decreasing `[8, 6, 5, 4, 3]` or `n = 1`: returns `0`.",
      ],
      interviewTips: [
        "Present the 2-state DP framework first so follow-up constraints (cooldown, fees, at most `k` trades) plug in seamlessly.",
        "Also point out the greedy `sum(max(0, arr[i] - arr[i - 1]))` shortcut and explain why it breaks once a fee or cooldown is added.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock",
        "best-time-to-buy-and-sell-stock-iii",
        "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock-iii",
    sequenceNumber: 399,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best time to buy and sell stock III",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-iii",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-iii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of `n` daily stock prices, compute the maximum total profit achievable by completing at most two non-overlapping transactions. You may hold at most one share at any time and must sell before buying again.",
      inputFormat:
        "An integer array `arr` of stock prices and its length `n`.",
      outputFormat:
        "Return an integer denoting the maximum profit possible with at most `2` completed buy-sell transactions.",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr = [4, 2, 7, 1, 11, 5]",
          output: "15",
          explanation: "Buy at 2, sell at 7 (+5), then buy at 1, sell at 11 (+10) for 5 + 10 = 15.",
        },
        {
          input: "arr = [1, 3, 2, 8, 4, 9]",
          output: "12",
          explanation: "Buy at 1, sell at 8 (+7), then buy at 4, sell at 9 (+5) for 7 + 5 = 12.",
        },
      ],
      starterSignatureNote:
        "C++: `int stockBuySell(vector<int> arr, int n)` | Java: `public int stockBuySell(int[] arr, int n)`.",
    },
    bruteForce: {
      label: "Recursive Decision Tree with Remaining Transaction Cap",
      intuition: {
        thinking:
          "Adding a transaction limit (`cap = 2`) simply augments the Stock II state `(idx, canBuy)` with how many sells remain.",
        coreIdea:
          "Define `solve(idx, canBuy, cap)`: decrement `cap` by `1` whenever a sell occurs. Stop and return `0` if `idx == n` or `cap == 0`.",
        whyItWorks:
          "Every sequence of up to two disjoint buy-sell pairs is explored while enforcing `canBuy` alternation and halting after two sells.",
      },
      visual: {
        title: "3-Parameter Recursion Tree on [4, 2, 7, 1, 11, 5]",
        caption: "Selling decrements remaining transaction capacity from cap=2 to cap=1 and then 0.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "s0", x: 210, y: 34, label: "(0, buy=1, cap=2)", highlight: "accent" },
            { id: "s1", x: 115, y: 108, label: "(1, buy=1, cap=2)", sub: "skip 4", highlight: "success" },
            { id: "s2", x: 305, y: 108, label: "(1, buy=0, cap=2)", sub: "buy 4" },
            { id: "s3", x: 115, y: 184, label: "(2, buy=0, cap=2)", sub: "buy 2 (-2)", highlight: "success" },
            { id: "s4", x: 280, y: 184, label: "(3, buy=1, cap=1)", sub: "sell 7 (+5)", highlight: "warn" },
          ],
          edges: [
            { from: "s0", to: "s1", highlight: true },
            { from: "s0", to: "s2" },
            { from: "s1", to: "s3", highlight: true },
            { from: "s3", to: "s4", highlight: true },
          ],
        },
        components: [
          {
            label: "cap Parameter (0..2)",
            desc: "Tracks completed-sell budget remaining; `cap == 0` terminates further trading.",
          },
          {
            label: "Trade Pair Isolation",
            desc: "After selling at `7` (`cap` becomes `1`), buying `1` and selling `11` finishes at `cap = 0`.",
          },
        ],
        walkthroughSteps: [
          "Skip `4`, buy at `2` (`-2`), sell at `7` (`+7`), dropping `cap` from `2` to `1`.",
          "With `cap = 1`, buy at `1` (`-1`) and sell at `11` (`+11`), reaching `cap = 0`.",
          "Base case `cap == 0` returns `0`, giving total `5 + 10 = 15`.",
        ],
      },
      algorithm: {
        steps: [
          "Base case: if `idx == n` or `cap == 0`, return `0`.",
          "If `canBuy == 1`, return `max(-arr[idx] + solve(idx + 1, 0, cap), solve(idx + 1, 1, cap))`.",
          "If `canBuy == 0`, return `max(arr[idx] + solve(idx + 1, 1, cap - 1), solve(idx + 1, 0, cap))`.",
          "Invoke `solve(0, 1, 2)`.",
        ],
        pseudocode: `function solve(idx, canBuy, cap, arr, n):
    if idx == n or cap == 0: return 0
    if canBuy == 1:
        return max(-arr[idx] + solve(idx + 1, 0, cap), solve(idx + 1, 1, cap))
    else:
        return max(arr[idx] + solve(idx + 1, 1, cap - 1), solve(idx + 1, 0, cap))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int canBuy, int cap, const vector<int>& arr, int n) {
        if (idx == n || cap == 0) return 0;
        if (canBuy == 1) {
            return max(-arr[idx] + solve(idx + 1, 0, cap, arr, n),
                       solve(idx + 1, 1, cap, arr, n));
        }
        return max(arr[idx] + solve(idx + 1, 1, cap - 1, arr, n),
                   solve(idx + 1, 0, cap, arr, n));
    }

public:
    int stockBuySell(vector<int> arr, int n) {
        return solve(0, 1, 2, arr, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int canBuy, int cap, int[] arr, int n) {
        if (idx == n || cap == 0) return 0;
        if (canBuy == 1) {
            return Math.max(-arr[idx] + solve(idx + 1, 0, cap, arr, n),
                            solve(idx + 1, 1, cap, arr, n));
        }
        return Math.max(arr[idx] + solve(idx + 1, 1, cap - 1, arr, n),
                        solve(idx + 1, 0, cap, arr, n));
    }

    public int stockBuySell(int[] arr, int n) {
        return solve(0, 1, 2, arr, n);
    }
}`,
        lineByLineNotes: [
          "Only selling decrements `cap`, because a transaction completes when a held share is sold.",
          "Base check `cap == 0` stops recursion early even if days remain.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same 3-parameter recursive transition.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Explores up to `2^N` daily buy/sell/wait sequences in the worst case.",
        spaceExplanation: "Recursion depth is bounded by `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 2 x 3 State DP",
      intuition: {
        thinking:
          "There are only `2 * 3 = 6` `(canBuy, cap)` combinations on any given day, and day `i` reads solely from day `i + 1`. Keeping two `2 x 3` buffers solves all `n` days in `O(N)` time and `O(1)` space.",
        coreIdea:
          "Maintain `after[2][3]` initialized to `0`. Sweep `i` from `n - 1` down to `0` and `cap` in `{1, 2}`: update `curr[1][cap]` (buy vs skip) and `curr[0][cap]` (sell using `after[1][cap - 1]` vs hold). Return `after[1][2]`.",
        whyItWorks:
          "All subproblems `(i, canBuy, cap)` are computed once in reverse topological order without recursion overhead, and `cap = 0` stays `0` as the terminal base state.",
        bruteForceBottleneck:
          "Recomputes overlapping `(idx, canBuy, cap)` states exponentially often.",
        eliminatedWork:
          "Tabulates the 6 states per day iteratively in `O(1)` space, reducing `O(2^N)` to `6 * N` steps.",
        techniqueUsed: "Space-Optimized 3D-to-2D Stock DP (Fixed 2x3 Table)",
        comparisonWithBruteForce:
          "Achieves `O(N)` time and `O(1)` space, handling `n = 10^5` well under time limits.",
      },
      visual: {
        title: "after[canBuy][cap] Table After Sweeping [4, 2, 7, 1, 11, 5] to Day 0",
        caption: "after[1][2] gives the maximum profit 15 for starting flat with 2 transactions allowed.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["canBuy=0 (hold)", "canBuy=1 (flat)"],
          colHeaders: ["cap=0", "cap=1", "cap=2"],
          cells: [
            [
              { value: "0", highlight: "warn" },
              { value: "11" },
              { value: "17", highlight: "accent" },
            ],
            [
              { value: "0", highlight: "warn" },
              { value: "10" },
              { value: "15", highlight: "success" },
            ],
          ],
          footnote: "cap=0 column stays 0; after[1][2] = 15 is the optimal answer.",
        },
        components: [
          {
            label: "cap=1 Column",
            desc: "Best single-transaction profit from day 0 onward is `10` (buy `1`, sell `11`).",
          },
          {
            label: "after[1][2] Cell",
            desc: "Combines `(2->7)` and `(1->11)` to produce `15`.",
          },
        ],
        walkthroughSteps: [
          "Initialize `after[2][3]` to all zeros (`cap = 0` stays `0` forever).",
          "At day 4 (`11`), `after[0][1] = 11`; at day 3 (`1`), `after[1][1] = 10`.",
          "At day 2 (`7`), `after[0][2] = 7 + 10 = 17`; at day 1 (`2`), `after[1][2] = -2 + 17 = 15`.",
        ],
      },
      algorithm: {
        steps: [
          "Create `after` and `curr` arrays of size `2 x 3` initialized to `0`.",
          "For `i` from `n - 1` down to `0`:",
          "For `cap` in `{1, 2}`, set `curr[1][cap] = max(-arr[i] + after[0][cap], after[1][cap])` and `curr[0][cap] = max(arr[i] + after[1][cap - 1], after[0][cap])`.",
          "Copy `curr` to `after` and return `after[1][2]`.",
        ],
        pseudocode: `function stockBuySell(arr, n):
    after = array(2, 3, 0)
    for i from n - 1 down to 0:
        curr = array(2, 3, 0)
        for cap from 1 to 2:
            curr[1][cap] = max(-arr[i] + after[0][cap], after[1][cap])
            curr[0][cap] = max(arr[i] + after[1][cap - 1], after[0][cap])
        after = curr
    return after[1][2]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n) {
        vector<vector<int>> after(2, vector<int>(3, 0));
        vector<vector<int>> curr(2, vector<int>(3, 0));

        for (int i = n - 1; i >= 0; --i) {
            for (int cap = 1; cap <= 2; ++cap) {
                curr[1][cap] = max(-arr[i] + after[0][cap], after[1][cap]);
                curr[0][cap] = max(arr[i] + after[1][cap - 1], after[0][cap]);
            }
            after = curr;
        }
        return after[1][2];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n) {
        int[][] after = new int[2][3];
        int[][] curr = new int[2][3];

        for (int i = n - 1; i >= 0; i--) {
            for (int cap = 1; cap <= 2; cap++) {
                curr[1][cap] = Math.max(-arr[i] + after[0][cap], after[1][cap]);
                curr[0][cap] = Math.max(arr[i] + after[1][cap - 1], after[0][cap]);
            }
            int[][] tmp = after;
            after = curr;
            curr = tmp;
        }
        return after[1][2];
    }
}`,
        lineByLineNotes: [
          "Starting `cap` at `1` leaves `curr[0][0]` and `curr[1][0]` permanently at `0`, preserving the `cap == 0` base case.",
          "With `arr[i] <= 10^6` and at most 2 sells, max profit is `<= 2 * 10^6`, fitting comfortably in signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute the identical `2 x 3` rolling DP table from day `n - 1` down to `0`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Processes `n` days with a constant 2-iteration inner loop (`4 * n` transition evaluations).",
        spaceExplanation: "Two fixed `2 x 3` integer arrays occupy constant space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized 3-State Recursion",
          optimized: "Space-Optimized 2 x 3 Rolling DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive logic with no array indexing.",
          optimized: "Linear time and constant space; handles `n = 10^5` trivially.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup even for `n = 30`.",
          optimized: "Slightly more abstract indexing (`after[canBuy][cap]`).",
        },
      ],
      preferableReason:
        "The `2 x 3` rolling DP delivers true `O(N)` time and `O(1)` space and extends directly to arbitrary transaction limits `k`.",
      tradeoffNote:
        "An alternative 4-variable state machine (`buy1, sell1, buy2, sell2`) or prefix+suffix single-transaction split also achieves `O(N)` time.",
    },
    takeaways: {
      keyConcept:
        "Track remaining completed sells (`cap` in `{0, 1, 2}`) alongside `canBuy`, decrementing `cap` only when selling.",
      algorithmicPattern: "Fixed-Cap Stock Trading DP",
      commonMistakes: [
        "Decrementing `cap` on both buy and sell instead of only once per complete round-trip transaction.",
        "Computing two largest disjoint upward slopes greedily—which fails on `[1, 4, 2, 7]` vs `[1, 4, 2, 3, 7]` or when merging two rises beats splitting.",
      ],
      edgeCases: [
        "Only one profitable climb exists (e.g. `[1, 2, 3, 4, 5]`): completing 1 transaction gives `4`, which satisfies 'at most 2'.",
        "`n = 1` or strictly decreasing prices: returns `0`.",
      ],
      interviewTips: [
        "Show the transition from Stock II (`dp[i][2]`) to Stock III (`dp[i][2][3]`) and then to Stock IV (`dp[i][2][k + 1]`).",
        "Mention the `4`-state forward scan (`buy1, sell1, buy2, sell2`) as a super-clean `O(1)` alternative.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock-ii",
        "best-time-to-buy-and-sell-stock-iv",
        "best-time-to-buy-and-sell-stock",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock-iv",
    sequenceNumber: 400,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best time to buy and sell stock IV",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-iv",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-iv",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of `n` daily stock prices and an integer `k`, determine the maximum total profit achievable by executing at most `k` buy-and-sell transactions. At most one share can be held at any moment, and any held share must be sold before purchasing again.",
      inputFormat:
        "An integer array `arr` of stock prices, its size `n`, and the maximum allowed transaction count `k`.",
      outputFormat:
        "Return a single integer denoting the maximum achievable profit within `k` transactions.",
      constraints: [
        "1 <= n <= 10^3",
        "0 <= arr[i] <= 10^4",
        "0 <= k <= 100",
      ],
      examples: [
        {
          input: "arr = [3, 2, 6, 5, 0, 3], k = 2",
          output: "7",
          explanation: "Buy at 2, sell at 6 (+4), then buy at 0, sell at 3 (+3) for 4 + 3 = 7.",
        },
        {
          input: "arr = [1, 2, 4, 2, 5, 7, 2, 4, 9, 0], k = 3",
          output: "15",
          explanation: "Execute (1->4), (2->7), and (2->9) for 3 + 5 + 7 = 15.",
        },
      ],
      starterSignatureNote:
        "C++: `int stockBuySell(vector<int> arr, int n, int k)` | Java: `public int stockBuySell(int[] arr, int n, int k)`.",
    },
    bruteForce: {
      label: "Recursive Decision Tree Parameterized by k",
      intuition: {
        thinking:
          "Generalizing Stock III from a hardcoded `cap = 2` to an arbitrary `cap = k` models every valid trading schedule of up to `k` completed sells.",
        coreIdea:
          "Recursively evaluate `solve(idx, canBuy, cap)` starting from `(0, 1, k)`. Terminate with `0` whenever `idx == n` or `cap == 0`.",
        whyItWorks:
          "Explores every subset of up to `k` non-overlapping buy-sell pairs in chronological order.",
      },
      visual: {
        title: "Decision Tree for arr = [3, 2, 6, 5, 0, 3], k = 2",
        caption: "Branching on buy/skip or sell/hold decrements cap from k=2 down to 0.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "n0", x: 210, y: 34, label: "(0, buy=1, cap=2)", highlight: "accent" },
            { id: "n1", x: 115, y: 108, label: "(1, buy=1, cap=2)", sub: "skip 3", highlight: "success" },
            { id: "n2", x: 305, y: 108, label: "(1, buy=0, cap=2)", sub: "buy 3" },
            { id: "n3", x: 115, y: 184, label: "(2, buy=0, cap=2)", sub: "buy 2 (-2)", highlight: "success" },
            { id: "n4", x: 295, y: 184, label: "(3, buy=1, cap=1)", sub: "sell 6 (+4)", highlight: "warn" },
          ],
          edges: [
            { from: "n0", to: "n1", highlight: true },
            { from: "n0", to: "n2" },
            { from: "n1", to: "n3", highlight: true },
            { from: "n3", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "cap Budget",
            desc: "Starts at `k` and drops by `1` on every sell transition.",
          },
          {
            label: "Zero-Cap Guard",
            desc: "Immediately returns `0` when `k == 0` or after `k` sells complete.",
          },
        ],
        walkthroughSteps: [
          "At `i = 0`, skip `3`; at `i = 1`, buy `2` (`-2`).",
          "At `i = 2`, sell `6` (`+6`) lowering `cap` from `2` to `1`.",
          "Skip `5`, buy `0`, sell `3` (`+3`), reaching `cap = 0` with total `4 + 3 = 7`.",
        ],
      },
      algorithm: {
        steps: [
          "If `idx == n` or `cap == 0`, return `0`.",
          "If `canBuy == 1`, return `max(-arr[idx] + solve(idx + 1, 0, cap), solve(idx + 1, 1, cap))`.",
          "If `canBuy == 0`, return `max(arr[idx] + solve(idx + 1, 1, cap - 1), solve(idx + 1, 0, cap))`.",
          "Call `solve(0, 1, k)`.",
        ],
        pseudocode: `function solve(idx, canBuy, cap, arr, n):
    if idx == n or cap == 0: return 0
    if canBuy == 1:
        return max(-arr[idx] + solve(idx + 1, 0, cap), solve(idx + 1, 1, cap))
    else:
        return max(arr[idx] + solve(idx + 1, 1, cap - 1), solve(idx + 1, 0, cap))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int canBuy, int cap, const vector<int>& arr, int n) {
        if (idx == n || cap == 0) return 0;
        if (canBuy == 1) {
            return max(-arr[idx] + solve(idx + 1, 0, cap, arr, n),
                       solve(idx + 1, 1, cap, arr, n));
        }
        return max(arr[idx] + solve(idx + 1, 1, cap - 1, arr, n),
                   solve(idx + 1, 0, cap, arr, n));
    }

public:
    int stockBuySell(vector<int> arr, int n, int k) {
        return solve(0, 1, k, arr, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int canBuy, int cap, int[] arr, int n) {
        if (idx == n || cap == 0) return 0;
        if (canBuy == 1) {
            return Math.max(-arr[idx] + solve(idx + 1, 0, cap, arr, n),
                            solve(idx + 1, 1, cap, arr, n));
        }
        return Math.max(arr[idx] + solve(idx + 1, 1, cap - 1, arr, n),
                        solve(idx + 1, 0, cap, arr, n));
    }

    public int stockBuySell(int[] arr, int n, int k) {
        return solve(0, 1, k, arr, n);
    }
}`,
        lineByLineNotes: [
          "The `cap == 0` guard returns `0` immediately when `k == 0`.",
          "No extra arrays are allocated, only recursion stack frames.",
        ],
        equivalenceNote:
          "Both C++ and Java trace identical `(idx, canBuy, cap)` recursive trees.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Without memoization, each day splits into two branches across up to `N` days.",
        spaceExplanation: "Call stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 2 x (K + 1) DP (with Unlimited Fast-Path)",
      intuition: {
        thinking:
          "Because at most `floor(n / 2)` disjoint positive-profit transactions can fit inside `n` days, when `k >= n / 2` the cap never binds and the problem reduces to Stock II. Otherwise, only two `2 x (k + 1)` tables are needed.",
        coreIdea:
          "If `k <= 0` or `n <= 1`, return `0`. If `k >= n / 2`, sum all positive day-to-day gains in `O(N)` time and `O(1)` space. Otherwise, maintain rolling `after[2][k + 1]` and `curr[2][k + 1]` tables sweeping `i` from `n - 1` down to `0`.",
        whyItWorks:
          "Tabulating `(canBuy, cap)` removes redundant recursive calls, while the `k >= n / 2` shortcut avoids unnecessary `O(N * K)` loops when `k` is large relative to `n`.",
        bruteForceBottleneck:
          "Repeats identical `(idx, canBuy, cap)` subproblems exponentially many times.",
        eliminatedWork:
          "Computes each of the `2 * K` states once per day (or skips the `K` dimension altogether when `K >= N / 2`).",
        techniqueUsed: "Space-Optimized Stock DP + Unlimited-Trades Fast Path",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N * min(K, N / 2))` and space from `O(N)` to `O(min(K, N / 2))`.",
      },
      visual: {
        title: "after[canBuy][cap] at Day 0 for [3, 2, 6, 5, 0, 3], k = 2",
        caption: "Entry after[1][2] = 7 captures both profitable swings (2->6 and 0->3).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["canBuy=0 (hold)", "canBuy=1 (flat)"],
          colHeaders: ["cap=0", "cap=1", "cap=2"],
          cells: [
            [
              { value: "0", highlight: "warn" },
              { value: "6" },
              { value: "9", highlight: "accent" },
            ],
            [
              { value: "0", highlight: "warn" },
              { value: "4" },
              { value: "7", highlight: "success" },
            ],
          ],
          footnote: "Single trade best is 4 (after[1][1]); two trades yield 7 (after[1][2]).",
        },
        components: [
          {
            label: "k >= n/2 Fast Path",
            desc: "Bypasses DP table allocation whenever `k` cannot restrict the number of climbs.",
          },
          {
            label: "Rolling 2 x (k+1) Buffer",
            desc: "Sweeps days `n - 1` down to `0`, updating `cap = 1..k` in `O(K)` space.",
          },
        ],
        walkthroughSteps: [
          "Check `k = 2 < 6 / 2 = 3`, so execute the `2 x 3` rolling DP.",
          "From day 5 back to day 0, `after[1][1]` captures `6 - 2 = 4` (max 1 trade).",
          "Combining `(2->6)` and `(0->3)` fills `after[1][2] = 7`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 1` or `k <= 0`, return `0`.",
          "If `k >= n / 2`, accumulate `max(0, arr[i] - arr[i - 1])` for `i = 1..n - 1` and return.",
          "Otherwise allocate `after` and `curr` of shape `2 x (k + 1)` initialized to `0`.",
          "For `i` from `n - 1` down to `0` and `cap` from `1` to `k`, update `curr[1][cap]` and `curr[0][cap]`, then swap `after` and `curr`. Return `after[1][k]`.",
        ],
        pseudocode: `function stockBuySell(arr, n, k):
    if n <= 1 or k <= 0: return 0
    if k >= n / 2:
        ans = 0
        for i from 1 to n - 1:
            if arr[i] > arr[i - 1]: ans += arr[i] - arr[i - 1]
        return ans
    after = array(2, k + 1, 0)
    for i from n - 1 down to 0:
        curr = array(2, k + 1, 0)
        for cap from 1 to k:
            curr[1][cap] = max(-arr[i] + after[0][cap], after[1][cap])
            curr[0][cap] = max(arr[i] + after[1][cap - 1], after[0][cap])
        after = curr
    return after[1][k]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n, int k) {
        if (n <= 1 || k <= 0) return 0;
        if (k >= n / 2) {
            int profit = 0;
            for (int i = 1; i < n; ++i) {
                if (arr[i] > arr[i - 1]) {
                    profit += arr[i] - arr[i - 1];
                }
            }
            return profit;
        }

        vector<vector<int>> after(2, vector<int>(k + 1, 0));
        vector<vector<int>> curr(2, vector<int>(k + 1, 0));

        for (int i = n - 1; i >= 0; --i) {
            for (int cap = 1; cap <= k; ++cap) {
                curr[1][cap] = max(-arr[i] + after[0][cap], after[1][cap]);
                curr[0][cap] = max(arr[i] + after[1][cap - 1], after[0][cap]);
            }
            swap(after, curr);
        }
        return after[1][k];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n, int k) {
        if (n <= 1 || k <= 0) return 0;
        if (k >= n / 2) {
            int profit = 0;
            for (int i = 1; i < n; i++) {
                if (arr[i] > arr[i - 1]) {
                    profit += arr[i] - arr[i - 1];
                }
            }
            return profit;
        }

        int[][] after = new int[2][k + 1];
        int[][] curr = new int[2][k + 1];

        for (int i = n - 1; i >= 0; i--) {
            for (int cap = 1; cap <= k; cap++) {
                curr[1][cap] = Math.max(-arr[i] + after[0][cap], after[1][cap]);
                curr[0][cap] = Math.max(arr[i] + after[1][cap - 1], after[0][cap]);
            }
            int[][] tmp = after;
            after = curr;
            curr = tmp;
        }
        return after[1][k];
    }
}`,
        lineByLineNotes: [
          "Every distinct buy+sell profit cycle needs at least 2 days (`buy` day and later `sell` day), so `k >= n / 2` means `k` never constrains profit.",
          "Explicit `k <= 0` handling prevents unnecessary allocations when zero trades are permitted.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical `k >= n / 2` fast-pathing and `2 x (k + 1)` rolling DP.",
      },
      complexity: {
        time: "O(N * K)",
        space: "O(K)",
        timeExplanation:
          "Runs `O(N)` when `k >= n / 2`, and `O(N * K)` otherwise (`2 * K` updates across `N` days).",
        spaceExplanation:
          "Uses two `2 x (K + 1)` tables (`O(K)`), or `O(1)` when `K >= N / 2`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "3-Parameter Recursion",
          optimized: "Space-Optimized 2 x (K + 1) DP + Greedy Fast Path",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * K)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(K)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors recursive transaction rules.",
          optimized: "Handles `N <= 10^3, K <= 100` in <= 2 * 10^5 ops and drops to `O(N)` for large `K`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential runtime on nontrivial inputs.",
          optimized: "Still `O(N * K)` if `K` is slightly below `N / 2`.",
        },
      ],
      preferableReason:
        "Space-optimized `2 x (K + 1)` DP with the `K >= N / 2` fast path provides optimal asymptotic scaling across both small and large `K`.",
      tradeoffNote:
        "Can also be encoded via a single `2 * K` transaction-step counter (`even = buy`, `odd = sell`) using `O(K)` 1D space.",
    },
    takeaways: {
      keyConcept:
        "At most `floor(N / 2)` profitable disjoint trades can ever exist in `N` days, and `2 * K` states per day capture every bounded trade schedule.",
      algorithmicPattern: "Bounded-Transaction Stock DP",
      commonMistakes: [
        "Forgetting to guard `k == 0`, which causes `after[1][0]` vs `cap = 1..k` edge errors if not handled.",
        "Thinking `k >= n / 2` fails when buying and selling on the same day is allowed—same-day trades net 0 profit and never change optimal profit.",
      ],
      edgeCases: [
        "`k = 0`: must return `0` immediately even if prices rise.",
        "`k > n`: handled in `O(N)` by the `k >= n / 2` branch without allocating huge `O(K)` arrays.",
      ],
      interviewTips: [
        "Mention the `k >= n / 2` reduction to Stock II—interviewers love seeing edge-case complexity bounds spotted early.",
        "Note that `O(N + K log N)` exists using heap/Aliens-trick-style slope merging, though `O(N * K)` is standard for `k <= 100`.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock-iii",
        "best-time-to-buy-and-sell-stock-ii",
        "best-time-to-buy-and-sell-stock-with-cooldown",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
    sequenceNumber: 401,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best time to buy and sell stock with transaction fees",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-with-transaction-fee",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of `n` daily stock prices and an integer `fee` charged once per completed buy-and-sell transaction, find the maximum profit you can achieve. You may complete unlimited sequential transactions, holding at most one share at any time.",
      inputFormat:
        "An integer array `arr` of daily stock prices, its length `n`, and a non-negative integer `fee`.",
      outputFormat:
        "Return a single integer representing the maximum total profit after deducting `fee` for each completed transaction.",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i], fee <= 10^4",
      ],
      examples: [
        {
          input: "arr = [1, 3, 4, 0, 2], fee = 1",
          output: "3",
          explanation: "Buy at 1, sell at 4 (4 - 1 - 1 = 2), then buy at 0, sell at 2 (2 - 0 - 1 = 1). Total = 3.",
        },
        {
          input: "arr = [1, 3, 2, 8, 4, 9], fee = 2",
          output: "8",
          explanation: "Buy at 1, sell at 8 (8 - 1 - 2 = 5), then buy at 4, sell at 9 (9 - 4 - 2 = 3). Total = 8.",
        },
      ],
      starterSignatureNote:
        "C++: `int stockBuySell(vector<int> arr, int n, int fee)` | Java: `public int stockBuySell(int[] arr, int n, int fee)`.",
    },
    bruteForce: {
      label: "Recursive Decision Tree with Fee Deduction on Sell",
      intuition: {
        thinking:
          "Because each buy is eventually paired with a sell (or avoided if unprofitable), charging `fee` once at the moment of selling mirrors Stock II's binary state tree.",
        coreIdea:
          "Use `solve(idx, canBuy)` where selling yields `arr[idx] - fee + solve(idx + 1, 1)` instead of `arr[idx] + solve(idx + 1, 1)`.",
        whyItWorks:
          "Every completed transaction pays `-fee` exactly once, discouraging tiny fluctuations whose gain `<= fee`.",
      },
      visual: {
        title: "Fee-Adjusted Recursion on [1, 3, 4, 0, 2], fee = 1",
        caption: "Selling at price 4 pays fee=1 for net +3 gain; tiny dips smaller than fee are held through.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 220,
          nodes: [
            { id: "f0", x: 200, y: 34, label: "i=0 (1), buy=1", highlight: "accent" },
            { id: "f1", x: 110, y: 108, label: "i=1 (3), buy=0", sub: "bought @1 (-1)", highlight: "success" },
            { id: "f2", x: 290, y: 108, label: "i=1 (3), buy=1", sub: "skipped 1" },
            { id: "f3", x: 65, y: 184, label: "i=2 (4), buy=1", sub: "sell 3-1 (+2)", highlight: "warn" },
            { id: "f4", x: 185, y: 184, label: "i=2 (4), buy=0", sub: "hold -> sell @4 (+3)", highlight: "success" },
          ],
          edges: [
            { from: "f0", to: "f1", label: "-1", highlight: true },
            { from: "f0", to: "f2", label: "0" },
            { from: "f1", to: "f3", label: "+2" },
            { from: "f1", to: "f4", label: "hold", highlight: true },
          ],
        },
        components: [
          {
            label: "Sell-Time Fee",
            desc: "Adds `arr[idx] - fee` on sell so unprofitable round-trips are never chosen.",
          },
          {
            label: "Hold-Through Incentive",
            desc: "Holding from `1` through `3` to `4` pays the fee once (`+2`) instead of twice (`+1 + 0`).",
          },
        ],
        walkthroughSteps: [
          "At `i = 0`, buy at `1` (`-1`).",
          "At `i = 1`, hold instead of selling at `3`; at `i = 2`, sell at `4` (`4 - 1 = +3`, net `+2`).",
          "At `i = 3`, buy at `0`; at `i = 4`, sell at `2` (`2 - 1 = +1`), yielding `2 + 1 = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(idx, canBuy)` returning `0` when `idx == n`.",
          "When `canBuy == 1`, return `max(-arr[idx] + solve(idx + 1, 0), solve(idx + 1, 1))`.",
          "When `canBuy == 0`, return `max(arr[idx] - fee + solve(idx + 1, 1), solve(idx + 1, 0))`.",
          "Return `solve(0, 1)`.",
        ],
        pseudocode: `function solve(idx, canBuy, arr, n, fee):
    if idx == n: return 0
    if canBuy == 1:
        return max(-arr[idx] + solve(idx + 1, 0), solve(idx + 1, 1))
    else:
        return max(arr[idx] - fee + solve(idx + 1, 1), solve(idx + 1, 0))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int canBuy, const vector<int>& arr, int n, int fee) {
        if (idx == n) return 0;
        if (canBuy == 1) {
            return max(-arr[idx] + solve(idx + 1, 0, arr, n, fee),
                       solve(idx + 1, 1, arr, n, fee));
        }
        return max(arr[idx] - fee + solve(idx + 1, 1, arr, n, fee),
                   solve(idx + 1, 0, arr, n, fee));
    }

public:
    int stockBuySell(vector<int> arr, int n, int fee) {
        return solve(0, 1, arr, n, fee);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int canBuy, int[] arr, int n, int fee) {
        if (idx == n) return 0;
        if (canBuy == 1) {
            return Math.max(-arr[idx] + solve(idx + 1, 0, arr, n, fee),
                            solve(idx + 1, 1, arr, n, fee));
        }
        return Math.max(arr[idx] - fee + solve(idx + 1, 1, arr, n, fee),
                        solve(idx + 1, 0, arr, n, fee));
    }

    public int stockBuySell(int[] arr, int n, int fee) {
        return solve(0, 1, arr, n, fee);
    }
}`,
        lineByLineNotes: [
          "Deducting `fee` exclusively on sell prevents charging a fee when you never sell an unpurchased share.",
          "If `arr[idx] < fee`, `arr[idx] - fee` can be negative, which is handled properly since holding or skipping avoids that loss.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical binary-decision recursion subtracting `fee` on sell.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Explores up to `2^N` buy/sell/skip paths across `N` days.",
        spaceExplanation: "Recursion stack reaches depth `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 2-State DP with Transaction Fee",
      intuition: {
        thinking:
          "Just like Stock II, day `i`'s optimal values `(currBuy, currNotBuy)` depend strictly on `(aheadBuy, aheadNotBuy)` from day `i + 1`. Subtracting `fee` on sell turns the exact same 2-variable loop into an optimal solver.",
        coreIdea:
          "Initialize `aheadBuy = 0`, `aheadNotBuy = 0`. Sweep `i` from `n - 1` down to `0`: `currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)` and `currNotBuy = max(arr[i] - fee + aheadBuy, aheadNotBuy)`. Return `aheadBuy`.",
        whyItWorks:
          "Greedy peak-valley splitting fails here because small dips `<= fee` are cheaper to ride out than to sell and re-buy. The 2-state DP automatically evaluates hold vs sell-and-rebuy across every price dip.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, canBuy)` subproblems exponentially often.",
        eliminatedWork:
          "Computes each of the `2 * N` states once iteratively using two scalar variables.",
        techniqueUsed: "2-State Rolling DP with Per-Trade Fee",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N)` and space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Reverse 2-State DP on [1, 3, 4, 0, 2], fee = 1",
        caption: "Only 2 scalar state variables carry all future fee-adjusted profit information.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Day 4 (2)",
              cells: [
                { label: "buy=0" },
                { label: "notBuy=1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Day 3 (0)",
              cells: [
                { label: "buy=1", highlight: "success" },
                { label: "notBuy=1" },
              ],
            },
            {
              stepTitle: "Day 2 (4) & Day 1 (3)",
              cells: [
                { label: "buy=1" },
                { label: "notBuy=4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Day 0 (1) Final",
              cells: [
                { label: "buy=3", highlight: "success" },
                { label: "notBuy=4" },
              ],
            },
          ],
        },
        components: [
          {
            label: "aheadBuy (Flat)",
            desc: "Optimal net profit from `i + 1` onward when starting without a share.",
          },
          {
            label: "aheadNotBuy (Holding)",
            desc: "Optimal net profit from `i + 1` onward while holding one share (fee deducted upon selling).",
          },
        ],
        walkthroughSteps: [
          "Day 4 (`2`): `notBuy = max(2 - 1 + 0, 0) = 1`; Day 3 (`0`): `buy = max(-0 + 1, 0) = 1`.",
          "Day 2 (`4`): `notBuy = max(4 - 1 + 1, 1) = 4`; Day 1 (`3`): `buy = max(-3 + 4, 1) = 1`, `notBuy = 4`.",
          "Day 0 (`1`): `buy = max(-1 + 4, 1) = 3`, returning `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `aheadBuy = 0` and `aheadNotBuy = 0`.",
          "Loop `i` from `n - 1` down to `0`.",
          "Set `currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)` and `currNotBuy = max(arr[i] - fee + aheadBuy, aheadNotBuy)`.",
          "Assign `aheadBuy = currBuy`, `aheadNotBuy = currNotBuy`, and return `aheadBuy`.",
        ],
        pseudocode: `function stockBuySell(arr, n, fee):
    aheadBuy = 0
    aheadNotBuy = 0
    for i from n - 1 down to 0:
        currBuy = max(-arr[i] + aheadNotBuy, aheadBuy)
        currNotBuy = max(arr[i] - fee + aheadBuy, aheadNotBuy)
        aheadBuy = currBuy
        aheadNotBuy = currNotBuy
    return aheadBuy`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int stockBuySell(vector<int> arr, int n, int fee) {
        int aheadBuy = 0;
        int aheadNotBuy = 0;
        for (int i = n - 1; i >= 0; --i) {
            int currBuy = max(-arr[i] + aheadNotBuy, aheadBuy);
            int currNotBuy = max(arr[i] - fee + aheadBuy, aheadNotBuy);
            aheadBuy = currBuy;
            aheadNotBuy = currNotBuy;
        }
        return aheadBuy;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int stockBuySell(int[] arr, int n, int fee) {
        int aheadBuy = 0;
        int aheadNotBuy = 0;
        for (int i = n - 1; i >= 0; i--) {
            int currBuy = Math.max(-arr[i] + aheadNotBuy, aheadBuy);
            int currNotBuy = Math.max(arr[i] - fee + aheadBuy, aheadNotBuy);
            aheadBuy = currBuy;
            aheadNotBuy = currNotBuy;
        }
        return aheadBuy;
    }
}`,
        lineByLineNotes: [
          "Using `int` is safe because max total profit is `<= (10^5 / 2) * 10^4 = 5 * 10^8`.",
          "Notice that charging `fee` on buy (`-arr[i] - fee + aheadNotBuy`) gives the exact same answer at `aheadBuy`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the same two-variable reverse DP loop.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "One linear reverse pass across `n` days with `O(1)` updates.",
        spaceExplanation: "Only four integer variables are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Exponential Buy/Sell Recursion",
          optimized: "Space-Optimized 2-State DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursion directly modeling transaction fees.",
          optimized: "Optimal linear time and constant memory for `n <= 10^5`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out beyond `n ~ 25`.",
          optimized: "None; reaches theoretical lower bounds.",
        },
      ],
      preferableReason:
        "The 2-state rolling DP naturally decides whether riding through a shallow dip beats paying another transaction fee in `O(N)` time and `O(1)` space.",
      tradeoffNote:
        "A forward greedy scan tracking an effective minimum price `effectiveBuy` (updating `effectiveBuy = arr[i] - fee` when selling) also runs in `O(N)` time and `O(1)` space.",
    },
    takeaways: {
      keyConcept:
        "Deducting `fee` on every sell inside Stock II's 2-state DP optimally balances holding through shallow dips vs realizing profits.",
      algorithmicPattern: "2-State Stock Trading DP",
      commonMistakes: [
        "Charging `fee` on both buy and sell (double-counting the fee per transaction).",
        "Applying Stock II's greedy `max(0, arr[i] - arr[i - 1] - fee)`—which misses multi-day climbs like `[1, 3, 5]` with `fee = 2`.",
      ],
      edgeCases: [
        "`fee >= max(arr)`: no trade is profitable, returns `0`.",
        "`fee == 0`: reduces identically to Stock II.",
      ],
      interviewTips: [
        "Give a counterexample like `[1, 3, 2, 8], fee = 2` to show why holding through `3 -> 2` beats selling at `3` and re-buying at `2`.",
        "Point out that deducting `fee` on buy vs on sell produces identical total profit.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock-ii",
        "best-time-to-buy-and-sell-stock-with-cooldown",
        "best-time-to-buy-and-sell-stock-iii",
      ],
    },
  },
  {
    id: "best-time-to-buy-and-sell-stock-with-cooldown",
    sequenceNumber: 402,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-stocks",
    topicTitle: "DP on stocks",
    title: "Best Time to Buy and Sell Stock with Cooldown",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Stock Trading DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-with-cooldown",
      leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-with-cooldown",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `prices` where `prices[i]` is the stock price on day `i`, find the maximum profit achievable under unlimited transactions when each sell must be followed by a mandatory one-day cooldown before buying again. You may hold at most one share at any time.",
      inputFormat:
        "An integer array `prices` of daily stock prices.",
      outputFormat:
        "Return an integer representing the maximum achievable profit obeying the one-day post-sell cooldown.",
      constraints: [
        "1 <= prices.length <= 5000",
        "0 <= prices[i] <= 1000",
      ],
      examples: [
        {
          input: "prices = [1, 2, 3, 0, 2]",
          output: "3",
          explanation:
            "Buy on day 0 (price 1), sell on day 1 (price 2, +1), cooldown on day 2, then buy on day 3 (price 0) and sell on day 4 (price 2, +2) for total profit 3.",
        },
        {
          input: "prices = [1]",
          output: "0",
          explanation: "With only one day available, no buy-sell pair can complete.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxProfit(const vector<int>& prices)` | Java: `public int maxProfit(int[] prices)`.",
    },
    bruteForce: {
      label: "Recursive Decision Tree Jumping idx + 2 on Sell",
      intuition: {
        thinking:
          "The one-day cooldown rule means that after selling on day `idx`, the earliest day we are eligible to buy again is `idx + 2` rather than `idx + 1`.",
        coreIdea:
          "Define `solve(idx, canBuy)` with base case `idx >= n` returning `0`. When selling (`canBuy == 0`), transition directly to `prices[idx] + solve(idx + 2, 1)` to enforce the skipped cooldown day.",
        whyItWorks:
          "Jumping from `idx` to `idx + 2` upon selling forbids any buy on day `idx + 1` while still permitting waiting (`solve(idx + 1, 0)`) when holding.",
      },
      visual: {
        title: "Cooldown Recursion on prices = [1, 2, 3, 0, 2]",
        caption: "Selling at day 1 (price 2) skips day 2 and resumes buying eligibility at day 3 (price 0).",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "c0", x: 210, y: 34, label: "(0, buy=1) p=1", highlight: "accent" },
            { id: "c1", x: 115, y: 108, label: "(1, buy=0) p=2", sub: "bought @1", highlight: "success" },
            { id: "c2", x: 315, y: 108, label: "(1, buy=1) p=2", sub: "skip 1" },
            { id: "c3", x: 65, y: 184, label: "(3, buy=1) p=0", sub: "sold @2, jump +2", highlight: "success" },
            { id: "c4", x: 215, y: 184, label: "(2, buy=0) p=3", sub: "hold -> sell @3", highlight: "warn" },
          ],
          edges: [
            { from: "c0", to: "c1", label: "-1", highlight: true },
            { from: "c0", to: "c2", label: "0" },
            { from: "c1", to: "c3", label: "+2 (cooldown)", highlight: true },
            { from: "c1", to: "c4", label: "hold" },
          ],
        },
        components: [
          {
            label: "Cooldown Jump (idx + 2)",
            desc: "Selling at `i = 1` skips `i = 2` and lands at `(3, buy=1)` so `0` can be bought.",
          },
          {
            label: "Base Guard (idx >= n)",
            desc: "Catches both `idx == n` and `idx == n + 1` produced by selling on day `n - 1`.",
          },
        ],
        walkthroughSteps: [
          "Buy at `i = 0` (`1`), then sell at `i = 1` (`2`) for `+1` and jump to `i = 3`.",
          "Buy at `i = 3` (`0`) and sell at `i = 4` (`2`) for `+2`, jumping to `i = 6 >= 5` -> `0`.",
          "Contrast: holding to `i = 2` (`3`) forces cooldown on `i = 3` (`0`), yielding only `+2` total.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(idx, canBuy, prices, n)` returning `0` whenever `idx >= n`.",
          "If `canBuy == 1`, return `max(-prices[idx] + solve(idx + 1, 0), solve(idx + 1, 1))`.",
          "If `canBuy == 0`, return `max(prices[idx] + solve(idx + 2, 1), solve(idx + 1, 0))`.",
          "Return `solve(0, 1, prices, n)`.",
        ],
        pseudocode: `function solve(idx, canBuy, prices, n):
    if idx >= n: return 0
    if canBuy == 1:
        return max(-prices[idx] + solve(idx + 1, 0), solve(idx + 1, 1))
    else:
        return max(prices[idx] + solve(idx + 2, 1), solve(idx + 1, 0))`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int canBuy, const vector<int>& prices, int n) {
        if (idx >= n) return 0;
        if (canBuy == 1) {
            return max(-prices[idx] + solve(idx + 1, 0, prices, n),
                       solve(idx + 1, 1, prices, n));
        }
        return max(prices[idx] + solve(idx + 2, 1, prices, n),
                   solve(idx + 1, 0, prices, n));
    }

public:
    int maxProfit(const vector<int>& prices) {
        int n = static_cast<int>(prices.size());
        return solve(0, 1, prices, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int canBuy, int[] prices, int n) {
        if (idx >= n) return 0;
        if (canBuy == 1) {
            return Math.max(-prices[idx] + solve(idx + 1, 0, prices, n),
                            solve(idx + 1, 1, prices, n));
        }
        return Math.max(prices[idx] + solve(idx + 2, 1, prices, n),
                        solve(idx + 1, 0, prices, n));
    }

    public int maxProfit(int[] prices) {
        return solve(0, 1, prices, prices.length);
    }
}`,
        lineByLineNotes: [
          "Checking `idx >= n` (not `== n`) is essential because selling at `n - 1` calls `idx + 2 = n + 1`.",
          "Accepts `const vector<int>& prices` in C++ matching the starter signature.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical cooldown-jumping recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each day splits into two recursive options across depth up to `N`.",
        spaceExplanation: "Recursion stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Space-Optimized 3-Row Rolling DP",
      intuition: {
        thinking:
          "Because `solve(i, ...)` only reads from row `i + 1` (`front1`) and row `i + 2` (`front2`), we only need three 2-element arrays (`curr`, `front1`, `front2`) while sweeping `i` backward from `n - 1` down to `0`.",
        coreIdea:
          "Initialize `front1 = {0, 0}` and `front2 = {0, 0}`. For `i = n - 1` down to `0`, set `curr[1] = max(-prices[i] + front1[0], front1[1])` and `curr[0] = max(prices[i] + front2[1], front1[0])`, then shift `front2 = front1`, `front1 = curr`.",
        whyItWorks:
          "All overlapping subproblems are eliminated via bottom-up evaluation, and keeping `front2` gives direct `O(1)` access to day `i + 2` post-cooldown.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, canBuy)` states exponentially often.",
        eliminatedWork:
          "Evaluates each of the `2 * N` states once iteratively using constant-size 2-element arrays.",
        techniqueUsed: "2-Lookahead Rolling DP (`front1` & `front2`)",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N)` and space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Rolling front1 / front2 Trace on prices = [1, 2, 3, 0, 2]",
        caption: "Each step computes curr[1] (buy/skip) using front1 and curr[0] (sell/hold) using front2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=4 (p=2)",
              cells: [
                { label: "curr[1]=0" },
                { label: "curr[0]=2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=3 (p=0)",
              cells: [
                { label: "curr[1]=2", highlight: "success" },
                { label: "curr[0]=2" },
              ],
            },
            {
              stepTitle: "i=2 (p=3) & i=1 (p=2)",
              cells: [
                { label: "curr[1]=2" },
                { label: "curr[0]=4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=0 (p=1) Final",
              cells: [
                { label: "curr[1]=3", highlight: "success" },
                { label: "curr[0]=4" },
              ],
            },
          ],
        },
        components: [
          {
            label: "front1 (Day i + 1)",
            desc: "Supplies buy/hold continuation states for day `i + 1`.",
          },
          {
            label: "front2 (Day i + 2)",
            desc: "Supplies post-cooldown buy state `front2[1]` when selling on day `i`.",
          },
        ],
        walkthroughSteps: [
          "At `i = 4 (2)`: `curr[0] = max(2 + 0, 0) = 2`, `curr[1] = 0`.",
          "At `i = 3 (0)`: `curr[1] = max(-0 + 2, 0) = 2`.",
          "At `i = 2 (3)`: `curr[0] = 3`; at `i = 1 (2)`: `curr[0] = max(2 + 2, 3) = 4`; at `i = 0 (1)`: `curr[1] = max(-1 + 4, 2) = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `front1 = [0, 0]` and `front2 = [0, 0]`.",
          "For `i` from `n - 1` down to `0`:",
          "Compute `currBuy = max(-prices[i] + front1[0], front1[1])` and `currSell = max(prices[i] + front2[1], front1[0])`.",
          "Shift `front2[0] = front1[0], front2[1] = front1[1]` and `front1[0] = currSell, front1[1] = currBuy`; return `front1[1]`.",
        ],
        pseudocode: `function maxProfit(prices):
    front1 = [0, 0]
    front2 = [0, 0]
    for i from n - 1 down to 0:
        currSell = max(prices[i] + front2[1], front1[0])
        currBuy = max(-prices[i] + front1[0], front1[1])
        front2 = front1
        front1 = [currSell, currBuy]
    return front1[1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxProfit(const vector<int>& prices) {
        int n = static_cast<int>(prices.size());
        int f1Sell = 0, f1Buy = 0;
        int f2Buy = 0;

        for (int i = n - 1; i >= 0; --i) {
            int currBuy = max(-prices[i] + f1Sell, f1Buy);
            int currSell = max(prices[i] + f2Buy, f1Sell);
            f2Buy = f1Buy;
            f1Sell = currSell;
            f1Buy = currBuy;
        }
        return f1Buy;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxProfit(int[] prices) {
        int n = prices.length;
        int f1Sell = 0, f1Buy = 0;
        int f2Buy = 0;

        for (int i = n - 1; i >= 0; i--) {
            int currBuy = Math.max(-prices[i] + f1Sell, f1Buy);
            int currSell = Math.max(prices[i] + f2Buy, f1Sell);
            f2Buy = f1Buy;
            f1Sell = currSell;
            f1Buy = currBuy;
        }
        return f1Buy;
    }
}`,
        lineByLineNotes: [
          "Scalar variables (`f1Sell, f1Buy, f2Buy`) avoid all heap allocation while representing `dp[i + 1][0]`, `dp[i + 1][1]`, and `dp[i + 2][1]`.",
          "Updating `f2Buy = f1Buy` before overwriting `f1Buy = currBuy` shifts the 2-day lookahead window cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same 3-scalar rolling recurrence backward from day `n - 1`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single reverse scan over `n` days with `O(1)` work per day.",
        spaceExplanation: "Uses only scalar registers (`f1Sell`, `f1Buy`, `f2Buy`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursion with idx + 2 Jump on Sell",
          optimized: "Space-Optimized 2-Lookahead Rolling DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(1)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Intuitive cooldown jump directly inside the recursive call.",
          optimized: "Runs in linear time and zero heap space; handles `n = 5000` instantaneously.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup once `n > 25`.",
          optimized: "Requires tracking `i + 2` state (`f2Buy`) separately from `i + 1`.",
        },
      ],
      preferableReason:
        "The 2-lookahead rolling DP runs in `O(N)` time and `O(1)` space without recursion or `O(N)` table allocation.",
      tradeoffNote:
        "An explicit 3-state forward DP (`hold`, `sold/cooldown`, `rest`) also solves the problem in `O(N)` time and `O(1)` space.",
    },
    takeaways: {
      keyConcept:
        "A one-day post-sell cooldown simply changes the sell transition target from day `i + 1` to day `i + 2`.",
      algorithmicPattern: "Cooldown State-Machine DP",
      commonMistakes: [
        "Checking `idx == n` instead of `idx >= n` in recursion or failing to handle `i + 2 >= n` in tabulation.",
        "Assuming you can always sell on the peak price (`3` in `[1, 2, 3, 0, 2]`), when selling earlier at `2` unlocks buying the `0` trough.",
      ],
      edgeCases: [
        "`prices.length == 1`: no pair of buy and sell days exists; returns `0`.",
        "`prices = [2, 1, 4]`: buy at `1`, sell at `4`, return `3`.",
      ],
      interviewTips: [
        "Walk through `[1, 2, 3, 0, 2]` to prove why selling early at `2` beats selling at `3`.",
        "Show how both the `idx + 2` backward DP and the 3-state `(hold, sold, rest)` forward automaton generalize to arbitrary cooldown `c`.",
      ],
      relatedProblemIds: [
        "best-time-to-buy-and-sell-stock-ii",
        "best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees",
        "best-time-to-buy-and-sell-stock-iv",
      ],
    },
  },
  {
    id: "subset-sum-equals-to-target",
    sequenceNumber: 403,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Subset sum equals to target",
    difficulty: "Core",
    topicTags: ["Dynamic Programming"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/subset-sum-equals-to-target",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/subset-sum-equal-to-target",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` positive integers and an integer `target`, determine whether there exists a subset of `arr` whose elements sum exactly to `target`.",
      inputFormat:
        "An integer array `arr` and an integer `target`.",
      outputFormat:
        "Return `true` if at least one subset of `arr` sums to `target`, or `false` otherwise.",
      constraints: [
        "1 <= n <= 100",
        "1 <= arr[i] <= 100",
        "0 <= target <= 5 * 10^3",
      ],
      examples: [
        {
          input: "arr = [1, 2, 7, 3], target = 6",
          output: "true",
          explanation: "The subset [1, 2, 3] has sum 1 + 2 + 3 = 6.",
        },
        {
          input: "arr = [2, 3, 5], target = 6",
          output: "false",
          explanation: "No subset of [2, 3, 5] sums to 6 (possible sums are 0, 2, 3, 5, 7, 8, 10).",
        },
      ],
      starterSignatureNote:
        "C++: `bool isSubsetSum(vector<int>arr, int target)` | Java: `public boolean isSubsetSum(int[] arr, int target)`.",
    },
    bruteForce: {
      label: "Include / Exclude Subsequence Recursion",
      intuition: {
        thinking:
          "Each element in `arr` can either be included in the subset or excluded. Trying both choices at every index tests every possible subset sum.",
        coreIdea:
          "Define `solve(idx, rem)` returning `true` if `rem == 0`. Otherwise check if `idx == 0` matches `arr[0] == rem`, or recurse into `solve(idx - 1, rem)` (skip) OR `solve(idx - 1, rem - arr[idx])` (pick, when `arr[idx] <= rem`).",
        whyItWorks:
          "Generates all `2^N` subsets with early pruning whenever remaining target reaches `0` or an element exceeds `rem`.",
      },
      visual: {
        title: "Include/Exclude Recursion Tree on [1, 2, 7, 3], target = 6",
        caption: "Picking 3, skipping 7, picking 2, and picking 1 reaches rem = 0.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "r3", x: 210, y: 34, label: "idx=3 (3), rem=6", highlight: "accent" },
            { id: "r2p", x: 110, y: 102, label: "idx=2 (7), rem=3", sub: "pick 3", highlight: "success" },
            { id: "r2s", x: 315, y: 102, label: "idx=2 (7), rem=6", sub: "skip 3" },
            { id: "r1", x: 110, y: 160, label: "idx=1 (2), rem=3", sub: "skip 7 (7>3)", highlight: "success" },
            { id: "r0", x: 110, y: 206, label: "idx=0 (1), rem=1", sub: "pick 2 -> TRUE", highlight: "success" },
          ],
          edges: [
            { from: "r3", to: "r2p", label: "pick 3", highlight: true },
            { from: "r3", to: "r2s", label: "skip" },
            { from: "r2p", to: "r1", label: "skip 7", highlight: true },
            { from: "r1", to: "r0", label: "pick 2", highlight: true },
          ],
        },
        components: [
          {
            label: "Pruned Branch (7 > 3)",
            desc: "Because `arr[2] = 7 > rem = 3`, picking `7` is skipped immediately.",
          },
          {
            label: "Target Hit (rem == 0)",
            desc: "At `idx = 0`, `arr[0] == 1 == rem`, confirming `{1, 2, 3}` sums to `6`.",
          },
        ],
        walkthroughSteps: [
          "Start at `idx = 3` (`3`), `rem = 6`; pick `3` -> `rem = 3`.",
          "At `idx = 2` (`7`), since `7 > 3`, only skip is valid -> `(idx=1, rem=3)`.",
          "Pick `2` (`rem = 1`), then `arr[0] == 1 == rem` returns `true`.",
        ],
      },
      algorithm: {
        steps: [
          "If `target == 0`, return `true`.",
          "In `solve(idx, rem)`: if `rem == 0`, return `true`; if `idx == 0`, return `arr[0] == rem`.",
          "Evaluate `notTake = solve(idx - 1, rem)`.",
          "If `notTake` is `true`, return `true`; else if `arr[idx] <= rem`, return `solve(idx - 1, rem - arr[idx])`, otherwise `false`.",
        ],
        pseudocode: `function solve(idx, rem, arr):
    if rem == 0: return true
    if idx == 0: return arr[0] == rem
    if solve(idx - 1, rem, arr): return true
    if arr[idx] <= rem:
        return solve(idx - 1, rem - arr[idx], arr)
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    bool solve(int idx, int rem, const vector<int>& arr) {
        if (rem == 0) return true;
        if (idx == 0) return arr[0] == rem;
        if (solve(idx - 1, rem, arr)) return true;
        if (arr[idx] <= rem) {
            return solve(idx - 1, rem - arr[idx], arr);
        }
        return false;
    }

public:
    bool isSubsetSum(vector<int> arr, int target) {
        if (target == 0) return true;
        if (arr.empty()) return false;
        return solve(static_cast<int>(arr.size()) - 1, target, arr);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean solve(int idx, int rem, int[] arr) {
        if (rem == 0) return true;
        if (idx == 0) return arr[0] == rem;
        if (solve(idx - 1, rem, arr)) return true;
        if (arr[idx] <= rem) {
            return solve(idx - 1, rem - arr[idx], arr);
        }
        return false;
    }

    public boolean isSubsetSum(int[] arr, int target) {
        if (target == 0) return true;
        if (arr.length == 0) return false;
        return solve(arr.length - 1, target, arr);
    }
}`,
        lineByLineNotes: [
          "Short-circuiting when `notTake` is `true` avoids exploring the `take` branch unnecessarily.",
          "Guarding `target == 0` and empty `arr` prevents invalid `arr[0]` access.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical include/exclude recursion from `n - 1` down to `0`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Can branch twice per element across `N` elements in worst-case `false` instances.",
        spaceExplanation: "Maximum recursion depth is `N`.",
      },
    },
    optimized: {
      label: "1D Space-Optimized Subset Sum DP",
      intuition: {
        thinking:
          "Only `target + 1` sums in `[0, target]` matter, and whether sum `s` is reachable using elements `0..i` depends solely on sums `s` and `s - arr[i]` from elements `0..i-1`.",
        coreIdea:
          "Maintain a boolean array `dp[0..target]` with `dp[0] = true`. For each element `x` in `arr`, iterate `s` backward from `target` down to `x` and set `dp[s] = dp[s] || dp[s - x]`.",
        whyItWorks:
          "Iterating `s` from right to left ensures `dp[s - x]` still reflects the previous item's row rather than using `x` multiple times in the same iteration.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, rem)` states across different subsets that share the same running sum.",
        eliminatedWork:
          "Collapses exponential subset enumeration into a single `N x target` boolean reachability sweep using one 1D array.",
        techniqueUsed: "0/1 Subset Sum DP with Reverse 1D Space Compression",
        comparisonWithBruteForce:
          "Drops worst-case time from `O(2^N)` to `O(N * target)` using only `O(target)` space.",
      },
      visual: {
        title: "1D dp[0..6] Evolution on [1, 2, 7, 3], target = 6",
        caption: "Processing each element backwards updates reachable sums; 7 > 6 is skipped.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["init", "+1", "+2", "+7", "+3"],
          colHeaders: ["0", "1", "2", "3", "4", "5", "6"],
          cells: [
            [
              { value: "T", highlight: "success" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
            ],
            [
              { value: "T" },
              { value: "T", highlight: "accent" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
            ],
            [
              { value: "T" },
              { value: "T" },
              { value: "T", highlight: "accent" },
              { value: "T", highlight: "accent" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
            ],
            [
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "F" },
              { value: "F" },
              { value: "F" },
            ],
            [
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "T" },
              { value: "T", highlight: "success" },
            ],
          ],
          footnote: "After processing x=3, dp[6] becomes T via dp[6 - 3] = dp[3] = T.",
        },
        components: [
          {
            label: "Reverse Sum Loop (target -> x)",
            desc: "Guarantees each array element is counted at most once (0/1 property).",
          },
          {
            label: "Early Exit on dp[target]",
            desc: "Once `dp[target]` turns `true`, remaining elements cannot change the answer.",
          },
        ],
        walkthroughSteps: [
          "Initialize `dp[0] = true` (empty subset sums to 0), all others `false`.",
          "Process `1` (`dp[1] = T`), then `2` (`dp[2]=T, dp[3]=T`), then `7` (loop `6..7` empty).",
          "Process `3`: `dp[6] |= dp[3]` becomes `true`, returning `true`.",
        ],
      },
      algorithm: {
        steps: [
          "If `target == 0`, return `true`; if `target < 0`, return `false`.",
          "Allocate boolean `dp[target + 1]` initialized to `false` and set `dp[0] = true`.",
          "For each `x` in `arr`: iterate `s` from `target` down to `x`, setting `dp[s] = dp[s] || dp[s - x]`.",
          "Optionally return `true` immediately as soon as `dp[target]` becomes `true`; otherwise return `dp[target]` after the loop.",
        ],
        pseudocode: `function isSubsetSum(arr, target):
    if target == 0: return true
    dp = array(target + 1, false)
    dp[0] = true
    for x in arr:
        for s from target down to x:
            if dp[s - x]:
                dp[s] = true
        if dp[target]: return true
    return dp[target]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool isSubsetSum(vector<int> arr, int target) {
        if (target == 0) return true;
        if (target < 0) return false;
        vector<bool> dp(target + 1, false);
        dp[0] = true;

        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; --s) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isSubsetSum(int[] arr, int target) {
        if (target == 0) return true;
        if (target < 0) return false;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;

        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; s--) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
}`,
        lineByLineNotes: [
          "Checking `x <= target` skips elements larger than `target` safely.",
          "Early termination `if (dp[target]) return true` preserves exact correctness while speeding up positive instances.",
        ],
        equivalenceNote:
          "Both C++ and Java update `dp[s]` from `target` down to `x` identically.",
      },
      complexity: {
        time: "O(N * target)",
        space: "O(target)",
        timeExplanation:
          "At most `N * target` boolean transitions across `N <= 100` items and `target <= 5000`.",
        spaceExplanation: "Single boolean array of length `target + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Include/Exclude Recursion",
          optimized: "1D Reverse-Sweep Boolean DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * target)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(target)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Low memory when `target` is huge and `N` is tiny.",
          optimized: "Pseudo-polynomial `O(N * target)` handles `N = 100, target = 5000` in ~5 * 10^5 ops.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on `N = 100`.",
          optimized: "Scales linearly with `target`, so impractical if `target` were `10^9`.",
        },
      ],
      preferableReason:
        "For `n <= 100` and `target <= 5000`, 1D reverse-sweep DP computes reachability in at most `5 * 10^5` steps using just 5 KB of space.",
      tradeoffNote:
        "In C++, `std::bitset<5001>` (`dp |= (dp << x)`) compresses the inner loop into word-level bitwise operations (~64x faster).",
    },
    takeaways: {
      keyConcept:
        "Reverse-order inner iteration (`target` down to `x`) turns a 2D `N x target` table into a 1D array without reusing elements.",
      algorithmicPattern: "0/1 Subset Sum DP",
      commonMistakes: [
        "Iterating `s` forward from `x` to `target`, which turns 0/1 subset sum into unbounded subset sum (reusing `x` multiple times).",
        "Accessing `dp[s - x]` without guarding `s >= x`.",
      ],
      edgeCases: [
        "`target == 0`: empty subset always sums to `0`, so answer is `true`.",
        "All elements exceed `target`: loop skips every element and returns `false`.",
      ],
      interviewTips: [
        "Be ready to explain why iterating `s` backward is mandatory for 0/1 transitions and forward is used for unbounded coin change.",
        "Point out that Partition Equal Subset Sum, Minimum Subset Sum Difference, and Target Sum all reduce directly to this template.",
      ],
      relatedProblemIds: [
        "partition-equal-subset-sum",
        "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
        "count-subsets-with-sum-k",
      ],
    },
  },
  {
    id: "partition-equal-subset-sum",
    sequenceNumber: 404,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Partition equal subset sum",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/partition-equal-subset-sum",
      leetcodeUrl: "https://leetcode.com/problems/partition-equal-subset-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/partition-equal-subset-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` positive integers, return `true` if `arr` can be partitioned into two disjoint subsets whose element sums are equal, and `false` otherwise.",
      inputFormat:
        "An integer `n` and an integer array `arr` of length `n`.",
      outputFormat:
        "Return `true` if `arr` admits an equal-sum 2-partition; otherwise return `false`.",
      constraints: [
        "1 <= n <= 100",
        "1 <= arr[i] <= 1000",
        "n * sum of elements <= 10^5",
      ],
      examples: [
        {
          input: "arr = [1, 10, 21, 10]",
          output: "true",
          explanation: "Total sum is 42; [1, 10, 10] and [21] each sum to 21.",
        },
        {
          input: "arr = [1, 2, 3, 5]",
          output: "false",
          explanation: "Total sum is 11 (odd), so two equal integer subsets cannot exist.",
        },
      ],
      starterSignatureNote:
        "C++: `bool equalPartition(int n, vector<int> arr)` | Java: `public boolean equalPartition(int n, int[] arr)`.",
    },
    bruteForce: {
      label: "Parity Filter + Recursive Subset Search for Half Sum",
      intuition: {
        thinking:
          "If two subsets have equal sum `S`, then `totalSum = 2 * S` must be even, and finding one subset with sum `totalSum / 2` automatically leaves the remaining elements summing to `totalSum / 2`.",
        coreIdea:
          "Sum `arr`. If `totalSum` is odd, return `false` immediately. Otherwise run include/exclude recursion to check whether a subset sums to `totalSum / 2`.",
        whyItWorks:
          "A partition `(A, B)` with `sum(A) == sum(B)` exists if and only if `totalSum` is even and some subset `A` achieves `sum(A) == totalSum / 2`.",
      },
      visual: {
        title: "Half-Sum Search on [1, 10, 21, 10] (total = 42, target = 21)",
        caption: "Odd total sums fail immediately; even sums branch to match target = totalSum / 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 400,
          viewBoxHeight: 210,
          nodes: [
            { id: "p0", x: 200, y: 34, label: "idx=3 (10), rem=21", highlight: "accent" },
            { id: "p1", x: 110, y: 108, label: "idx=2 (21), rem=11", sub: "pick 10" },
            { id: "p2", x: 295, y: 108, label: "idx=2 (21), rem=21", sub: "skip 10", highlight: "success" },
            { id: "p3", x: 295, y: 180, label: "rem=0 -> TRUE", sub: "pick 21", highlight: "success" },
          ],
          edges: [
            { from: "p0", to: "p1", label: "pick 10" },
            { from: "p0", to: "p2", label: "skip 10", highlight: true },
            { from: "p2", to: "p3", label: "pick 21", highlight: true },
          ],
        },
        components: [
          {
            label: "Parity Guard",
            desc: "Rejects any array with odd `totalSum` in `O(1)` before recursion.",
          },
          {
            label: "Half-Sum Reduction",
            desc: "Finding `[21]` automatically pairs it with the complementary subset `[1, 10, 10]`.",
          },
        ],
        walkthroughSteps: [
          "Sum `[1, 10, 21, 10]` to get `42`, which is even (`target = 21`).",
          "At `idx = 3`, skipping `10` keeps `rem = 21`.",
          "At `idx = 2`, picking `21` drops `rem` to `0`, confirming a valid partition.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(arr)`.",
          "If `totalSum % 2 != 0`, return `false`.",
          "Set `target = totalSum / 2` and run recursive `solve(n - 1, target)`.",
          "In `solve(idx, rem)`, return `true` if `rem == 0`, `arr[0] == rem` if `idx == 0`, else `solve(idx - 1, rem) || (arr[idx] <= rem && solve(idx - 1, rem - arr[idx]))`.",
        ],
        pseudocode: `function equalPartition(n, arr):
    total = sum(arr)
    if total % 2 != 0: return false
    return solve(n - 1, total / 2, arr)`,
      },
      code: {
        cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    bool solve(int idx, int rem, const vector<int>& arr) {
        if (rem == 0) return true;
        if (idx == 0) return arr[0] == rem;
        if (solve(idx - 1, rem, arr)) return true;
        if (arr[idx] <= rem) {
            return solve(idx - 1, rem - arr[idx], arr);
        }
        return false;
    }

public:
    bool equalPartition(int n, vector<int> arr) {
        int total = accumulate(arr.begin(), arr.end(), 0);
        if (total % 2 != 0) return false;
        return solve(n - 1, total / 2, arr);
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean solve(int idx, int rem, int[] arr) {
        if (rem == 0) return true;
        if (idx == 0) return arr[0] == rem;
        if (solve(idx - 1, rem, arr)) return true;
        if (arr[idx] <= rem) {
            return solve(idx - 1, rem - arr[idx], arr);
        }
        return false;
    }

    public boolean equalPartition(int n, int[] arr) {
        int total = 0;
        for (int x : arr) total += x;
        if (total % 2 != 0) return false;
        return solve(n - 1, total / 2, arr);
    }
}`,
        lineByLineNotes: [
          "The parity check `total % 2 != 0` immediately resolves half of negative cases in `O(N)`.",
          "Passing `arr` by `const &` in recursive helper `solve` avoids copying vectors on every call.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the same parity check and recursive subset search.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Even-sum negative cases can explore up to `2^N` include/exclude combinations.",
        spaceExplanation: "Call stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "1D Subset Sum DP on Half Total Sum",
      intuition: {
        thinking:
          "Since the problem reduces directly to Subset Sum with `target = totalSum / 2`, we can reuse the 1D reverse-sweep boolean DP table.",
        coreIdea:
          "If `totalSum` is odd, return `false`. Otherwise initialize `dp[0..target]` with `dp[0] = true`, sweep each element backward from `target` down to `arr[i]`, and return `dp[target]`.",
        whyItWorks:
          "Every reachable subset sum up to `totalSum / 2` is tracked once per element, avoiding exponential subset re-evaluation.",
        bruteForceBottleneck:
          "Explores exponentially many subsets that collapse to identical partial sums.",
        eliminatedWork:
          "Stores only `target + 1` boolean reachability flags and sweeps each item in `O(target)` time.",
        techniqueUsed: "Subset Sum Reduction + 1D Reverse-Sweep DP",
        comparisonWithBruteForce:
          "Reduces worst-case time from `O(2^N)` to `O(N * S)` where `S = totalSum / 2` (`<= 5 * 10^4` under constraints).",
      },
      visual: {
        title: "1D dp[0..21] Key States on [1, 10, 21, 10]",
        caption: "Odd sums are rejected upfront; even sums check reachability of target = 21.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Total=42 (even)",
              cells: [
                { label: "target=21", highlight: "accent" },
                { label: "dp[0]=T", highlight: "success" },
              ],
            },
            {
              stepTitle: "After x=1, x=10",
              cells: [
                { label: "dp[1]=T" },
                { label: "dp[10]=T" },
                { label: "dp[11]=T" },
              ],
            },
            {
              stepTitle: "After x=21",
              cells: [
                { label: "dp[21]=T", highlight: "success" },
                { label: "early exit -> true", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Target Reduction",
            desc: "Transforms equal-partitioning into a 1D reachability check for `total / 2`.",
          },
          {
            label: "Reverse-Sweep Guard",
            desc: "Scans `s` from `target` down to `x` so `10` is not counted twice before the second `10` arrives.",
          },
        ],
        walkthroughSteps: [
          "Sum elements to `42` (even), giving `target = 21`.",
          "Process `1` and `10`, marking sums `{0, 1, 10, 11}` reachable.",
          "Process `21`: `dp[21] |= dp[0]` becomes `true`, immediately returning `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `total = sum(arr)`. If `total % 2 != 0`, return `false`.",
          "Set `target = total / 2` and initialize boolean `dp[target + 1]` with `dp[0] = true`.",
          "For each `x` in `arr` (when `x <= target`), iterate `s` from `target` down to `x` and set `dp[s] = dp[s] || dp[s - x]`.",
          "Iterate `s` from `target` down to `x`: `if (dp[s - x]) dp[s] = true;`. Return `true` early if `dp[target]` becomes `true`, else return `dp[target]`.",
        ],
        pseudocode: `function equalPartition(n, arr):
    total = sum(arr)
    if total % 2 != 0: return false
    target = total / 2
    dp = array(target + 1, false)
    dp[0] = true
    for x in arr:
        for s from target down to x:
            if dp[s - x]: dp[s] = true
        if dp[target]: return true
    return dp[target]`,
      },
      code: {
        cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    bool equalPartition(int n, vector<int> arr) {
        (void)n;
        int total = accumulate(arr.begin(), arr.end(), 0);
        if (total % 2 != 0) return false;
        int target = total / 2;

        vector<bool> dp(target + 1, false);
        dp[0] = true;
        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; --s) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean equalPartition(int n, int[] arr) {
        int total = 0;
        for (int x : arr) total += x;
        if (total % 2 != 0) return false;
        int target = total / 2;

        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; s--) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
}`,
        lineByLineNotes: [
          "The `(void)n;` in C++ cleanly silences `-Wextra -Werror` unused-parameter warnings while honoring the exact starter signature.",
          "Because `n * sum <= 10^5`, `O(N * total / 2)` performs at most `5 * 10^4` loop steps.",
        ],
        equivalenceNote:
          "Both C++ and Java reject odd sums upfront and run the same reverse-sweep 1D boolean DP.",
      },
      complexity: {
        time: "O(N * S)",
        space: "O(S)",
        timeExplanation:
          "Computes `total` in `O(N)` and runs at most `N * S` updates where `S = totalSum / 2`.",
        spaceExplanation: "Single boolean array of length `S + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Parity Check + Subset Recursion",
          optimized: "Parity Check + 1D Subset Sum DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * S)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(S)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal code with no DP array allocation.",
          optimized: "Easily passes `n * sum <= 10^5` constraints with early exit.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential on even-sum false inputs like `[2, 2, ..., 2, 101, 101]`.",
          optimized: "Pseudo-polynomial in `S = totalSum / 2`.",
        },
      ],
      preferableReason:
        "Reducing Equal Partition to 1D Subset Sum DP keeps runtime bounded by `O(N * S)` (`<= 5 * 10^4` operations under constraints) and space at `O(S)`.",
      tradeoffNote:
        "If `arr` contains an element strictly greater than `total / 2` (with positive entries), returning `false` immediately saves the DP loop altogether.",
    },
    takeaways: {
      keyConcept:
        "Equal partitioning is possible if and only if the total array sum is even and a subset sums to `totalSum / 2`.",
      algorithmicPattern: "Subset Sum Reduction DP",
      commonMistakes: [
        "Attempting to partition when `totalSum` is odd, or using integer division `totalSum / 2` without checking `totalSum % 2 == 0` first.",
        "Sorting and using a two-pointer split on prefixes—subsets do not need to be contiguous.",
      ],
      edgeCases: [
        "Single element `[4]`: `total` is even (`4`), `target = 2`, returns `false` since no subset sums to `2`.",
        "Odd total `[1, 2, 3, 5]`: immediately returns `false`.",
      ],
      interviewTips: [
        "State the reduction proof clearly: `sum(A) = sum(B) => 2 * sum(A) = totalSum`.",
        "Note that `n * sum <= 10^5` directly hints at pseudo-polynomial `O(N * S)` DP.",
      ],
      relatedProblemIds: [
        "subset-sum-equals-to-target",
        "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
        "count-partitions-with-given-difference",
      ],
    },
  },
  {
    id: "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
    sequenceNumber: 405,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Partition a set into two subsets with minimum absolute sum difference",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
      leetcodeUrl: "https://leetcode.com/problems/last-stone-weight-ii/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` positive integers, partition the elements into two disjoint subsets `S1` and `S2` (where every element belongs to exactly one subset) such that the absolute difference `|sum(S1) - sum(S2)|` is minimized. Return that minimum possible difference.",
      inputFormat:
        "An integer array `arr` of positive integers and its size `n`.",
      outputFormat:
        "Return a single integer representing the minimum achievable absolute difference between the two subset sums.",
      constraints: [
        "1 <= n * sum of array elements <= 10^6",
        "0 < arr[i] <= 10^4",
      ],
      examples: [
        {
          input: "arr = [1, 7, 14, 5]",
          output: "1",
          explanation: "Partitioning into [1, 7, 5] (sum 13) and [14] (sum 14) gives |13 - 14| = 1.",
        },
        {
          input: "arr = [3, 1, 6, 2, 2]",
          output: "0",
          explanation: "Partitioning into [3, 2, 2] (sum 7) and [6, 1] (sum 7) yields |7 - 7| = 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int minDifference(vector<int>&arr, int n)` | Java: `public int minDifference(int[] arr, int n)`.",
    },
    bruteForce: {
      label: "Exhaustive Subset-Sum Difference Recursion",
      intuition: {
        thinking:
          "If one subset accumulates sum `s1`, the complementary subset automatically has sum `totalSum - s1`, so the difference is `|(totalSum - s1) - s1| = |totalSum - 2 * s1|`.",
        coreIdea:
          "Recursively decide for each index `0 .. n - 1` whether to add `arr[idx]` to `s1` or leave it for `S2`. At `idx == n`, return `abs(totalSum - 2 * s1)` and take the minimum across all `2^N` branches.",
        whyItWorks:
          "Explores every 2-coloring of `arr` into `(S1, S2)`, guaranteeing the global minimum difference is discovered.",
      },
      visual: {
        title: "2-Partition Decision Tree on [1, 7, 14, 5] (total = 27)",
        caption: "Putting 1, 7, 5 into S1 gives s1 = 13 and |27 - 26| = 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "m0", x: 210, y: 34, label: "i=0 (1), s1=0", highlight: "accent" },
            { id: "m1", x: 115, y: 108, label: "i=1 (7), s1=1", sub: "+1 to S1", highlight: "success" },
            { id: "m2", x: 305, y: 108, label: "i=1 (7), s1=0", sub: "1 to S2" },
            { id: "m3", x: 115, y: 184, label: "s1=13 (1+7+5)", sub: "|27-26| = 1", highlight: "success" },
            { id: "m4", x: 295, y: 184, label: "s1=15 (1+14)", sub: "|27-30| = 3", highlight: "warn" },
          ],
          edges: [
            { from: "m0", to: "m1", label: "+1", highlight: true },
            { from: "m0", to: "m2", label: "+0" },
            { from: "m1", to: "m3", label: "+7, skip 14, +5", highlight: true },
            { from: "m1", to: "m4", label: "skip 7, +14" },
          ],
        },
        components: [
          {
            label: "Running S1 Sum",
            desc: "Tracks sum of elements assigned to `S1`; `S2` sum is derived as `totalSum - s1`.",
          },
          {
            label: "Leaf Difference",
            desc: "Evaluates `abs(totalSum - 2 * s1)` once all `n` elements are assigned.",
          },
        ],
        walkthroughSteps: [
          "Compute `totalSum = 1 + 7 + 14 + 5 = 27`.",
          "Along the optimal branch, assign `1, 7, 5` to `S1` (`s1 = 13`) and `14` to `S2` (`s2 = 14`).",
          "Leaf evaluates `abs(27 - 2 * 13) = 1`, which is the minimum across all 16 leaves.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(arr)`.",
          "Define `solve(idx, s1)` returning `abs(totalSum - 2 * s1)` when `idx == n`.",
          "Return `min(solve(idx + 1, s1 + arr[idx]), solve(idx + 1, s1))`.",
          "Start from `solve(0, 0)`.",
        ],
        pseudocode: `function solve(idx, s1, arr, n, totalSum):
    if idx == n:
        return abs(totalSum - 2 * s1)
    return min(
        solve(idx + 1, s1 + arr[idx], arr, n, totalSum),
        solve(idx + 1, s1, arr, n, totalSum)
    )`,
      },
      code: {
        cpp: `#include <algorithm>
#include <cstdlib>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int s1, int totalSum, const vector<int>& arr, int n) {
        if (idx == n) {
            return abs(totalSum - 2 * s1);
        }
        int take = solve(idx + 1, s1 + arr[idx], totalSum, arr, n);
        int skip = solve(idx + 1, s1, totalSum, arr, n);
        return min(take, skip);
    }

public:
    int minDifference(vector<int>& arr, int n) {
        int totalSum = accumulate(arr.begin(), arr.end(), 0);
        return solve(0, 0, totalSum, arr, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int s1, int totalSum, int[] arr, int n) {
        if (idx == n) {
            return Math.abs(totalSum - 2 * s1);
        }
        int take = solve(idx + 1, s1 + arr[idx], totalSum, arr, n);
        int skip = solve(idx + 1, s1, totalSum, arr, n);
        return Math.min(take, skip);
    }

    public int minDifference(int[] arr, int n) {
        int totalSum = 0;
        for (int x : arr) totalSum += x;
        return solve(0, 0, totalSum, arr, n);
    }
}`,
        lineByLineNotes: [
          "Computing `totalSum` once upfront lets every leaf evaluate `|S2 - S1|` in `O(1)` without tracking two sums.",
          "Because `(S1, S2)` and `(S2, S1)` give identical differences, all sums are checked symmetrically.",
        ],
        equivalenceNote:
          "Both C++ and Java explore the exact same `2^N` subset-assignment recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Explores every subset assignment of `N` elements via two recursive branches per step.",
        spaceExplanation: "Call stack depth is `N`.",
      },
    },
    optimized: {
      label: "1D Subset Sum DP up to Half Total Sum",
      intuition: {
        thinking:
          "By symmetry (`sum(S1) <= totalSum / 2` for the smaller of the two subsets), minimizing `totalSum - 2 * s1` is equivalent to finding the largest achievable subset sum `s1 <= totalSum / 2`.",
        coreIdea:
          "Compute `half = totalSum / 2`. Run 1D reverse-sweep subset-sum DP `dp[0..half]` over all elements. Then scan `s` downward from `half` to `0` and return `totalSum - 2 * s` for the first `s` with `dp[s] == true`.",
        whyItWorks:
          "Any 2-partition has a lighter subset with sum `s <= totalSum / 2`, so scanning `dp[0..half]` is guaranteed to inspect the optimal partition without tracking sums above `half`.",
        bruteForceBottleneck:
          "Enumerates all `2^N` assignments even when many subsets share identical sums.",
        eliminatedWork:
          "Compresses all subset sums into `half + 1` boolean flags updated once per element.",
        techniqueUsed: "Half-Sum Subset Reachability DP",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N * S)` (`S = totalSum / 2`, `N * totalSum <= 10^6`) with `O(S)` space.",
      },
      visual: {
        title: "1D dp[0..13] on [1, 7, 14, 5] (total = 27, half = 13)",
        caption: "The largest reachable s <= 13 is s = 13, yielding minimum difference 27 - 26 = 1.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "T" },
            { index: "1", value: "T" },
            { index: "5", value: "T" },
            { index: "6", value: "T" },
            { index: "7", value: "T" },
            { index: "8", value: "T" },
            { index: "12", value: "T" },
            { index: "13", value: "T", highlight: "success" },
          ],
          pointers: [{ label: "best s=13", cellIndex: 7, color: "success" }],
        },
        components: [
          {
            label: "Half-Sum Bound (totalSum / 2)",
            desc: "Halves the DP table size since every partition's smaller subset satisfies `s <= half`.",
          },
          {
            label: "Descending Scan from half",
            desc: "First `s` where `dp[s] == true` immediately minimizes `totalSum - 2 * s`.",
          },
        ],
        walkthroughSteps: [
          "Compute `totalSum = 27` and `half = 13`; set `dp[0] = true`.",
          "Sweep `1`, `7`, `14` (skipped since `14 > 13`), and `5` backward from `13` down to `x`.",
          "Scan `s` from `13` down to `0`: `dp[13]` is `true`, so return `27 - 2 * 13 = 1`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(arr)` and `half = totalSum / 2`.",
          "Initialize boolean array `dp[half + 1]` with `dp[0] = true`.",
          "For each `x` in `arr`: if `x <= half`, loop `s` from `half` down to `x` setting `dp[s] = dp[s] || dp[s - x]`.",
          "Scan `s` from `half` down to `0`; at the first `s` where `dp[s]` is `true`, return `totalSum - 2 * s`.",
        ],
        pseudocode: `function minDifference(arr, n):
    totalSum = sum(arr)
    half = totalSum / 2
    dp = array(half + 1, false)
    dp[0] = true
    for x in arr:
        if x <= half:
            for s from half down to x:
                if dp[s - x]: dp[s] = true
    for s from half down to 0:
        if dp[s]: return totalSum - 2 * s
    return totalSum`,
      },
      code: {
        cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    int minDifference(vector<int>& arr, int n) {
        (void)n;
        int totalSum = accumulate(arr.begin(), arr.end(), 0);
        int half = totalSum / 2;
        vector<bool> dp(half + 1, false);
        dp[0] = true;

        for (int x : arr) {
            if (x <= half) {
                for (int s = half; s >= x; --s) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
        }

        for (int s = half; s >= 0; --s) {
            if (dp[s]) {
                return totalSum - 2 * s;
            }
        }
        return totalSum;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int minDifference(int[] arr, int n) {
        int totalSum = 0;
        for (int x : arr) totalSum += x;
        int half = totalSum / 2;
        boolean[] dp = new boolean[half + 1];
        dp[0] = true;

        for (int x : arr) {
            if (x <= half) {
                for (int s = half; s >= x; s--) {
                    if (dp[s - x]) dp[s] = true;
                }
            }
        }

        for (int s = half; s >= 0; s--) {
            if (dp[s]) {
                return totalSum - 2 * s;
            }
        }
        return totalSum;
    }
}`,
        lineByLineNotes: [
          "Because `dp[0]` is always `true`, the final scan is guaranteed to find a valid `s >= 0`.",
          "Keeping `half = totalSum / 2` halves memory and runtime compared to building `dp[0..totalSum]`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute `dp[0..totalSum / 2]` identically and pick the largest achievable `s`.",
      },
      complexity: {
        time: "O(N * S)",
        space: "O(S)",
        timeExplanation:
          "Sweeps `N` items across `S = totalSum / 2` sums, bounded by `5 * 10^5` operations under `n * sum <= 10^6`.",
        spaceExplanation: "Single boolean array of size `totalSum / 2 + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All-Subsets Difference Recursion",
          optimized: "Half-Sum 1D Subset Reachability DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * S)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(S)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursion requiring no sum-indexed table.",
          optimized: "Exploits symmetry to halve the DP range and runs within `10^6` operations.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential in `N`.",
          optimized: "Requires positive integers (`arr[i] > 0`) for standard `0..totalSum/2` bounds.",
        },
      ],
      preferableReason:
        "Checking subset reachability up to `totalSum / 2` solves the partition optimization in `O(N * totalSum)` time and `O(totalSum)` space.",
      tradeoffNote:
        "If negative values were allowed (unlike here where `arr[i] > 0`), you would need an offset DP or Meet-in-the-Middle.",
    },
    takeaways: {
      keyConcept:
        "Minimizing `|S1 - S2|` over non-negative numbers is equivalent to finding the largest achievable subset sum `s <= totalSum / 2`.",
      algorithmicPattern: "Subset Sum Optimization DP",
      commonMistakes: [
        "Greedily placing each sorted element into whichever subset currently has the smaller sum—counterexample: `[3, 3, 2, 2, 2]` gives `{3,2,2}=7` vs `{3,2}=5` (diff 2) instead of `{3,3}=6` vs `{2,2,2}=6` (diff 0).",
        "Using `dp[totalSum]` carelessly without taking `abs(totalSum - 2 * s)` when `s > totalSum / 2`.",
      ],
      edgeCases: [
        "Single element `[9]`: `half = 4`, only `dp[0] = true`, returns `9 - 0 = 9` (subsets `{}` and `{9}`).",
        "One giant element `[2, 2, 2, 9]`: `half = 7`, best `s = 6`, returns `15 - 12 = 3`.",
      ],
      interviewTips: [
        "Always give a counterexample to show why greedy balancing fails before presenting the `totalSum / 2` DP.",
        "Note the direct equivalence to LeetCode 1049 (Last Stone Weight II).",
      ],
      relatedProblemIds: [
        "partition-equal-subset-sum",
        "subset-sum-equals-to-target",
        "count-partitions-with-given-difference",
      ],
    },
  },
  {
    id: "count-subsets-with-sum-k",
    sequenceNumber: 406,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Count subsets with sum K",
    difficulty: "Core",
    topicTags: ["Dynamic Programming"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-subsets-with-sum-k",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/count-subsets-with-sum-k",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` integers and a target integer `K`, count the total number of subsets of `arr` whose elements sum exactly to `K`. Return the count modulo `10^9 + 7`.",
      inputFormat:
        "An integer array `arr` and a target integer `K`.",
      outputFormat:
        "Return a single integer equal to the number of subsets summing to `K`, taken modulo `10^9 + 7`.",
      constraints: [
        "1 <= n <= 100",
        "1 <= arr[i] <= 10^3",
        "1 <= K <= 10^3",
      ],
      examples: [
        {
          input: "arr = [2, 3, 5, 16, 8, 10], K = 10",
          output: "3",
          explanation: "Valid subsets summing to 10 are [2, 8], [10], and [2, 3, 5].",
        },
        {
          input: "arr = [1, 2, 3, 4, 5], K = 5",
          output: "3",
          explanation: "Valid subsets summing to 5 are [5], [2, 3], and [1, 4].",
        },
      ],
      starterSignatureNote:
        "C++: `int perfectSum(vector<int>&arr, int K)` | Java: `public int perfectSum(int[] arr, int K)`.",
    },
    bruteForce: {
      label: "Exhaustive Pick / Skip Subset Counting Recursion",
      intuition: {
        thinking:
          "Unlike boolean reachability, counting requires exploring both pick and skip branches completely to the end so every distinct combination summing to `K` contributes `+1`.",
        coreIdea:
          "Define `solve(idx, rem)` with base case `idx == n`: return `1` if `rem == 0`, else `0`. At each step, sum `skip = solve(idx + 1, rem)` and `pick = (arr[idx] <= rem) ? solve(idx + 1, rem - arr[idx]) : 0` modulo `10^9 + 7`.",
        whyItWorks:
          "Recursing all the way to `idx == n` counts every subset cleanly (and also works correctly even if `0` elements are present in edge inputs).",
      },
      visual: {
        title: "Subset Counting Tree on [1, 2, 3, 4, 5], K = 5",
        caption: "Three distinct root-to-leaf paths reach rem = 0: [5], [2, 3], and [1, 4].",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "k0", x: 210, y: 34, label: "idx=0 (1), rem=5", highlight: "accent" },
            { id: "k1", x: 105, y: 108, label: "rem=4 (picked 1)", sub: "needs 4", highlight: "success" },
            { id: "k2", x: 315, y: 108, label: "rem=5 (skipped 1)", sub: "needs 5", highlight: "success" },
            { id: "k3", x: 105, y: 184, label: "[1, 4] -> +1", highlight: "success" },
            { id: "k4", x: 255, y: 184, label: "[2, 3] -> +1", highlight: "success" },
            { id: "k5", x: 365, y: 184, label: "[5] -> +1", highlight: "success" },
          ],
          edges: [
            { from: "k0", to: "k1", label: "pick 1", highlight: true },
            { from: "k0", to: "k2", label: "skip 1", highlight: true },
            { from: "k1", to: "k3", label: "pick 4", highlight: true },
            { from: "k2", to: "k4", label: "pick 2,3", highlight: true },
            { from: "k2", to: "k5", label: "pick 5", highlight: true },
          ],
        },
        components: [
          {
            label: "Full-Depth Base Case (idx == n)",
            desc: "Evaluates `rem == 0 ? 1 : 0` at `idx == n` so zero-valued items are never skipped prematurely.",
          },
          {
            label: "Modulo Addition",
            desc: "Combines `(pick + skip) % 1000000007` at every node.",
          },
        ],
        walkthroughSteps: [
          "Pick `1` (`rem = 4`), skip `2, 3`, pick `4`, skip `5` -> leaf `+1` for `[1, 4]`.",
          "Skip `1`, pick `2, 3`, skip `4, 5` -> leaf `+1` for `[2, 3]`.",
          "Skip `1, 2, 3, 4`, pick `5` -> leaf `+1` for `[5]`; total = `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Set `MOD = 10^9 + 7`.",
          "Define `solve(idx, rem)`: if `idx == n`, return `rem == 0 ? 1 : 0`.",
          "Compute `skip = solve(idx + 1, rem)` and `pick = (arr[idx] <= rem) ? solve(idx + 1, rem - arr[idx]) : 0`.",
          "Return `(skip + pick) % MOD`.",
        ],
        pseudocode: `function solve(idx, rem, arr, n):
    if idx == n: return 1 if rem == 0 else 0
    ways = solve(idx + 1, rem, arr, n)
    if arr[idx] <= rem:
        ways = (ways + solve(idx + 1, rem - arr[idx], arr, n)) % MOD
    return ways`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int MOD = 1000000007;

    int solve(int idx, int rem, const vector<int>& arr) {
        if (idx == static_cast<int>(arr.size())) {
            return (rem == 0) ? 1 : 0;
        }
        int ways = solve(idx + 1, rem, arr);
        if (arr[idx] <= rem) {
            ways = (ways + solve(idx + 1, rem - arr[idx], arr)) % MOD;
        }
        return ways;
    }

public:
    int perfectSum(vector<int>& arr, int K) {
        return solve(0, K, arr);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int MOD = 1_000_000_007;

    private int solve(int idx, int rem, int[] arr) {
        if (idx == arr.length) {
            return (rem == 0) ? 1 : 0;
        }
        int ways = solve(idx + 1, rem, arr);
        if (arr[idx] <= rem) {
            ways = (ways + solve(idx + 1, rem - arr[idx], arr)) % MOD;
        }
        return ways;
    }

    public int perfectSum(int[] arr, int K) {
        return solve(0, K, arr);
    }
}`,
        lineByLineNotes: [
          "Avoiding early `if (rem == 0) return 1` inside the loop ensures elements equal to `0` still double valid subsets accurately.",
          "Pruning `arr[idx] <= rem` prevents negative remaining sums since all array values are non-negative.",
        ],
        equivalenceNote:
          "Both C++ and Java accumulate subset counts modulo `10^9 + 7` via identical full-depth recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Can branch into two recursive calls per item across all `N` elements.",
        spaceExplanation: "Call stack depth is `N`.",
      },
    },
    optimized: {
      label: "1D Space-Optimized Subset Count DP",
      intuition: {
        thinking:
          "Replacing boolean OR (`||`) in Subset Sum with modular addition (`+` mod `10^9 + 7`) turns reachability into exact subset counting.",
        coreIdea:
          "Initialize integer array `dp[0..K]` to `0` with `dp[0] = 1`. For each `x` in `arr`, iterate `s` backward from `K` down to `x` and update `dp[s] = (dp[s] + dp[s - x]) % MOD`.",
        whyItWorks:
          "Each `dp[s]` before processing item `x` holds the number of subsets from previous items summing to `s`. Adding `dp[s - x]` counts subsets that include `x`, and scanning backward keeps every item single-use (even when `x == 0`, since `dp[0] += dp[0]` doubles the count of zero-sum subsets).",
        bruteForceBottleneck:
          "Recomputes identical `(idx, rem)` counts across exponentially many prefix subsets.",
        eliminatedWork:
          "Evaluates each `(item, sum)` pair once in a 1D integer array of length `K + 1`.",
        techniqueUsed: "0/1 Subset Sum Counting DP with 1D Compression",
        comparisonWithBruteForce:
          "Drops time from `O(2^N)` to `O(N * K)` and space from `O(N)` to `O(K)`.",
      },
      visual: {
        title: "1D Count Table dp[0..5] on [1, 2, 3, 4, 5], K = 5",
        caption: "Each entry stores total subsets summing to s modulo 10^9+7; final dp[5] = 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["init", "+1", "+2", "+3", "+4", "+5"],
          colHeaders: ["0", "1", "2", "3", "4", "5"],
          cells: [
            [{ value: "1", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "2" }, { value: "1" }, { value: "1", highlight: "accent" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "2" }, { value: "2" }, { value: "2", highlight: "accent" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "2" }, { value: "2" }, { value: "3", highlight: "success" }],
          ],
          footnote: "dp[5] climbs 1 (from 2+3) -> 2 (from 1+4) -> 3 (from 5).",
        },
        components: [
          {
            label: "Base Count dp[0] = 1",
            desc: "Exactly 1 way (the empty subset) exists to form sum `0` before any item is processed.",
          },
          {
            label: "Modular Additive Transition",
            desc: "`dp[s] = (dp[s] + dp[s - x]) % MOD` combines skip (`dp[s]`) and pick (`dp[s - x]`) counts.",
          },
        ],
        walkthroughSteps: [
          "Start with `dp = [1, 0, 0, 0, 0, 0]`.",
          "After `1, 2, 3`, `dp[5] = 1` (representing `{2, 3}`).",
          "After `4`, `dp[5] += dp[1]` gives `2`; after `5`, `dp[5] += dp[0]` gives `3`.",
        ],
      },
      algorithm: {
        steps: [
          "If `K < 0`, return `0`.",
          "Initialize `dp` of size `K + 1` with `0`s and set `dp[0] = 1`.",
          "For each `x` in `arr`: if `x <= K`, iterate `s` from `K` down to `x` and set `dp[s] = (dp[s] + dp[s - x]) % MOD`.",
          "Return `dp[K]`.",
        ],
        pseudocode: `function perfectSum(arr, K):
    dp = array(K + 1, 0)
    dp[0] = 1
    for x in arr:
        if x <= K:
            for s from K down to x:
                dp[s] = (dp[s] + dp[s - x]) % MOD
    return dp[K]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int perfectSum(vector<int>& arr, int K) {
        if (K < 0) return 0;
        constexpr int MOD = 1000000007;
        vector<int> dp(K + 1, 0);
        dp[0] = 1;

        for (int x : arr) {
            if (x <= K) {
                for (int s = K; s >= x; --s) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[K];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int perfectSum(int[] arr, int K) {
        if (K < 0) return 0;
        final int MOD = 1_000_000_007;
        int[] dp = new int[K + 1];
        dp[0] = 1;

        for (int x : arr) {
            if (x <= K) {
                for (int s = K; s >= x; s--) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[K];
    }
}`,
        lineByLineNotes: [
          "Maximum unreduced sum `dp[s] + dp[s - x]` is `< 2 * MOD`, which fits within signed 32-bit `int` (`2 * 10^9 + 14 < 2.147 * 10^9`).",
          "Because `s` runs down to `x`, if `x == 0` then `dp[s] = (dp[s] + dp[s]) % MOD` accurately doubles every count.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact same 1D reverse-sweep modular count DP.",
      },
      complexity: {
        time: "O(N * K)",
        space: "O(K)",
        timeExplanation:
          "At most `N * K` additions (`<= 100 * 1000 = 10^5` operations under constraints).",
        spaceExplanation: "Single integer array of length `K + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Full-Depth Pick/Skip Recursion",
          optimized: "1D Reverse-Sweep Modular Count DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * K)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(K)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal code with no array allocation.",
          optimized: "Runs in ~10^5 operations and handles duplicate values and zeros cleanly.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup for `N = 100`.",
          optimized: "Memory scales with `K`.",
        },
      ],
      preferableReason:
        "1D modular count DP computes the exact subset count for `N <= 100, K <= 1000` in ~10^5 steps with `O(K)` space.",
      tradeoffNote:
        "Note that `2 * MOD < INT_MAX`, so `(a + b) % MOD` does not overflow 32-bit signed integers; for multiplication you would need 64-bit `long long` / `long`.",
    },
    takeaways: {
      keyConcept:
        "Switching boolean OR in Subset Sum to addition modulo `10^9 + 7` counts all subsets summing to `K`.",
      algorithmicPattern: "0/1 Subset Counting DP",
      commonMistakes: [
        "Returning `1` early in recursion as soon as `rem == 0`, which misses extra subsets formed by including `0`s.",
        "Forgetting modulo `10^9 + 7`, causing 32-bit integer overflow when `n = 100` has many identical elements (e.g. `2^100` subsets).",
      ],
      edgeCases: [
        "All identical elements like `[2, 2, 2, 2], K = 4`: `C(4, 2) = 6` distinct index subsets must all be counted.",
        "Zeroes in `arr` (in generalized inputs): handled natively by recursing to `idx == n` and sweeping `s >= 0`.",
      ],
      interviewTips: [
        "Highlight why `idx == n` base case is strictly safer than `rem == 0` early return when constraints might include `0`.",
        "Mention that Count Partitions with Given Difference and Target Sum reduce directly to this routine.",
      ],
      relatedProblemIds: [
        "subset-sum-equals-to-target",
        "count-partitions-with-given-difference",
        "target-sum",
      ],
    },
  },
  {
    id: "count-partitions-with-given-difference",
    sequenceNumber: 407,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Count partitions with given difference",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-partitions-with-given-difference",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/count-partitions-with-a-given-difference",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of `n` non-negative integers and a target difference `diff`, count the number of ways to partition `arr` into two subsets `S1` and `S2` (every index belongs to exactly one subset) such that `sum(S1) >= sum(S2)` and `sum(S1) - sum(S2) == diff`. Return the answer modulo `10^9 + 7`.",
      inputFormat:
        "An integer `n`, an integer `diff`, and an integer array `arr` of length `n` (elements may include `0`).",
      outputFormat:
        "Return an integer equal to the number of valid partitions modulo `10^9 + 7`.",
      constraints: [
        "1 <= n <= 200",
        "0 <= diff <= 10^4",
        "0 <= arr[i] <= 50",
      ],
      examples: [
        {
          input: "arr = [1, 1, 2, 3], diff = 1",
          output: "3",
          explanation:
            "Total sum is 7, so S2 must sum to (7 - 1)/2 = 3. The 3 choices for S2 are {3}, {1_a, 2}, and {1_b, 2}.",
        },
        {
          input: "arr = [1, 2, 3, 4], diff = 2",
          output: "2",
          explanation:
            "Total sum is 10, so S2 sums to 4 via {4} or {1, 3}, leaving S1 with sum 6.",
        },
      ],
      starterSignatureNote:
        "C++: `int countPartitions(int n, int diff, vector<int>& arr)` | Java: `public int countPartitions(int n, int diff, int[] arr)`.",
    },
    bruteForce: {
      label: "Exhaustive Two-Subset Assignment Recursion",
      intuition: {
        thinking:
          "Every element goes either into `S1` or `S2`. Knowing `totalSum`, tracking `s1` alone determines `s2 = totalSum - s1` at the leaves.",
        coreIdea:
          "Recursively assign each index `0 .. n - 1` to `S1` (`s1 + arr[idx]`) or `S2` (`s1`). At `idx == n`, return `1` if `s1 - (totalSum - s1) == diff` (equivalently `2 * s1 == totalSum + diff`), else `0`, summing modulo `10^9 + 7`.",
        whyItWorks:
          "Because `diff >= 0`, `2 * s1 == totalSum + diff` automatically enforces `s1 >= s2` and `s1 - s2 == diff`, while checking all `2^N` assignments including `0`s.",
      },
      visual: {
        title: "Subset Assignment Tree on [1, 1, 2, 3], diff = 1 (total = 7)",
        caption: "Any assignment reaching s1 = 4 (so s2 = 3) yields s1 - s2 = 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "d0", x: 210, y: 34, label: "i=0 (1), s1=0", highlight: "accent" },
            { id: "d1", x: 110, y: 108, label: "i=1 (1), s1=1", sub: "1 -> S1", highlight: "success" },
            { id: "d2", x: 310, y: 108, label: "i=1 (1), s1=0", sub: "1 -> S2", highlight: "success" },
            { id: "d3", x: 60, y: 184, label: "S1={1a,1b,2}", sub: "s1=4 (+1)", highlight: "success" },
            { id: "d4", x: 185, y: 184, label: "S1={1a,3}", sub: "s1=4 (+1)", highlight: "success" },
            { id: "d5", x: 325, y: 184, label: "S1={1b,3}", sub: "s1=4 (+1)", highlight: "success" },
          ],
          edges: [
            { from: "d0", to: "d1", label: "+1", highlight: true },
            { from: "d0", to: "d2", label: "+0", highlight: true },
            { from: "d1", to: "d3", highlight: true },
            { from: "d1", to: "d4", highlight: true },
            { from: "d2", to: "d5", highlight: true },
          ],
        },
        components: [
          {
            label: "Algebraic Leaf Check",
            desc: "`2 * s1 == totalSum + diff` checks `s1 - s2 == diff` without needing `s2` explicitly.",
          },
          {
            label: "Index-Distinct Counting",
            desc: "The two `1`s create two distinct partitions `{1a, 3}` and `{1b, 3}`.",
          },
        ],
        walkthroughSteps: [
          "Compute `totalSum = 7`.",
          "Explore placing each element into `S1` or `S2` down to `idx == 4`.",
          "Three leaves hit `s1 = 4` (`2 * 4 == 7 + 1`), returning total `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(arr)`. If `diff < 0`, return `0`.",
          "Define `solve(idx, s1)`: if `idx == n`, return `(2 * s1 == totalSum + diff) ? 1 : 0`.",
          "Return `(solve(idx + 1, s1 + arr[idx]) + solve(idx + 1, s1)) % MOD`.",
        ],
        pseudocode: `function solve(idx, s1, arr, n, totalSum, diff):
    if idx == n:
        return 1 if 2 * s1 == totalSum + diff else 0
    return (solve(idx + 1, s1 + arr[idx]) + solve(idx + 1, s1)) % MOD`,
      },
      code: {
        cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int MOD = 1000000007;

    int solve(int idx, int s1, int target2x, const vector<int>& arr, int n) {
        if (idx == n) {
            return (2 * s1 == target2x) ? 1 : 0;
        }
        int putS1 = solve(idx + 1, s1 + arr[idx], target2x, arr, n);
        int putS2 = solve(idx + 1, s1, target2x, arr, n);
        return (putS1 + putS2) % MOD;
    }

public:
    int countPartitions(int n, int diff, vector<int>& arr) {
        if (diff < 0) return 0;
        int totalSum = accumulate(arr.begin(), arr.end(), 0);
        if (totalSum < diff || (totalSum - diff) % 2 != 0) return 0;
        return solve(0, 0, totalSum + diff, arr, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int MOD = 1_000_000_007;

    private int solve(int idx, int s1, int target2x, int[] arr, int n) {
        if (idx == n) {
            return (2 * s1 == target2x) ? 1 : 0;
        }
        int putS1 = solve(idx + 1, s1 + arr[idx], target2x, arr, n);
        int putS2 = solve(idx + 1, s1, target2x, arr, n);
        return (putS1 + putS2) % MOD;
    }

    public int countPartitions(int n, int diff, int[] arr) {
        if (diff < 0) return 0;
        int totalSum = 0;
        for (int x : arr) totalSum += x;
        if (totalSum < diff || (totalSum - diff) % 2 != 0) return 0;
        return solve(0, 0, totalSum + diff, arr, n);
    }
}`,
        lineByLineNotes: [
          "Pre-checking `totalSum < diff` and parity `(totalSum - diff) % 2 != 0` immediately prunes impossible targets.",
          "With `n <= 200` and `arr[i] <= 50`, `totalSum <= 10^4`, so `totalSum + diff <= 2 * 10^4` never overflows `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same partition recursion modulo `10^9 + 7`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Valid-parity inputs branch twice at every index across depth `N`.",
        spaceExplanation: "Call stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Algebraic Reduction to 1D Subset-Sum Count DP",
      intuition: {
        thinking:
          "Since `sum(S1) + sum(S2) = totalSum` and `sum(S1) - sum(S2) = diff`, subtracting the two equations gives `2 * sum(S2) = totalSum - diff`, so `sum(S2) = (totalSum - diff) / 2`.",
        coreIdea:
          "Check `diff >= 0`, `totalSum >= diff`, and `(totalSum - diff) % 2 == 0`; otherwise return `0`. Then count subsets summing to `target = (totalSum - diff) / 2` using 1D reverse-sweep modular DP `dp[0..target]`.",
        whyItWorks:
          "Choosing `S2` with sum `target` uniquely fixes `S1 = arr \\ S2` with sum `target + diff`, and sweeping `s` from `target` down to `arr[i]` handles `arr[i] == 0` accurately by doubling counts at every `0`.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, s1)` subproblems across `2^N` combinations.",
        eliminatedWork:
          "Reduces the two-subset partition problem to counting subsets for a single target `(totalSum - diff) / 2` in `O(N * target)`.",
        techniqueUsed: "Algebraic Partition Reduction + 1D Subset-Count DP",
        comparisonWithBruteForce:
          "Reduces time from `O(2^N)` to `O(N * (totalSum - diff) / 2)` (`<= 10^6` steps) in `O(totalSum)` space.",
      },
      visual: {
        title: "1D dp[0..3] on [1, 1, 2, 3], diff = 1 (target S2 = (7 - 1)/2 = 3)",
        caption: "Sweeping elements backwards populates dp[3] = 3 valid S2 subsets.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["init", "+1", "+1", "+2", "+3"],
          colHeaders: ["0", "1", "2", "3"],
          cells: [
            [{ value: "1", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "2" }, { value: "1" }, { value: "0" }],
            [{ value: "1" }, { value: "2" }, { value: "2" }, { value: "2", highlight: "accent" }],
            [{ value: "1" }, { value: "2" }, { value: "2" }, { value: "3", highlight: "success" }],
          ],
          footnote: "dp[3] = 3 corresponds to S2 choices {1a, 2}, {1b, 2}, and {3}.",
        },
        components: [
          {
            label: "Target Formula",
            desc: "`target = (totalSum - diff) / 2` is always smaller than `(totalSum + diff) / 2`, minimizing DP table size.",
          },
          {
            label: "Zero-Element Handling",
            desc: "Because `s` runs down to `x = 0`, `dp[s] = (dp[s] + dp[s]) % MOD` automatically doubles ways for each `0`.",
          },
        ],
        walkthroughSteps: [
          "Compute `totalSum = 7`; `7 - 1 = 6` is even and `>= 0`, so `target = 3`.",
          "Process `1, 1, 2` to reach `dp = [1, 2, 2, 2]`.",
          "Process `3`: `dp[3] = dp[3] + dp[0] = 2 + 1 = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(arr)`.",
          "If `diff < 0 || totalSum < diff || (totalSum - diff) % 2 != 0`, return `0`.",
          "Set `target = (totalSum - diff) / 2` and initialize `dp[0..target]` with `dp[0] = 1`.",
          "For each `x` in `arr`: if `x <= target`, iterate `s` from `target` down to `x` setting `dp[s] = (dp[s] + dp[s - x]) % MOD`. Return `dp[target]`.",
        ],
        pseudocode: `function countPartitions(n, diff, arr):
    totalSum = sum(arr)
    if diff < 0 or totalSum < diff or (totalSum - diff) % 2 != 0:
        return 0
    target = (totalSum - diff) / 2
    dp = array(target + 1, 0)
    dp[0] = 1
    for x in arr:
        if x <= target:
            for s from target down to x:
                dp[s] = (dp[s] + dp[s - x]) % MOD
    return dp[target]`,
      },
      code: {
        cpp: `#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    int countPartitions(int n, int diff, vector<int>& arr) {
        (void)n;
        if (diff < 0) return 0;
        constexpr int MOD = 1000000007;
        int totalSum = accumulate(arr.begin(), arr.end(), 0);
        if (totalSum < diff || (totalSum - diff) % 2 != 0) return 0;

        int target = (totalSum - diff) / 2;
        vector<int> dp(target + 1, 0);
        dp[0] = 1;

        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; --s) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[target];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countPartitions(int n, int diff, int[] arr) {
        if (diff < 0) return 0;
        final int MOD = 1_000_000_007;
        int totalSum = 0;
        for (int x : arr) totalSum += x;
        if (totalSum < diff || (totalSum - diff) % 2 != 0) return 0;

        int target = (totalSum - diff) / 2;
        int[] dp = new int[target + 1];
        dp[0] = 1;

        for (int x : arr) {
            if (x <= target) {
                for (int s = target; s >= x; s--) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[target];
    }
}`,
        lineByLineNotes: [
          "Solving for `S2 = (totalSum - diff) / 2` instead of `S1 = (totalSum + diff) / 2` uses a smaller `dp` array and avoids overflowing if `diff` were huge.",
          "When `arr` contains `k` zeros, the `s >= 0` loop naturally multiplies every count by `2^k` modulo `10^9 + 7`.",
        ],
        equivalenceNote:
          "Both C++ and Java validate parity/bounds and run identical 1D subset-count DP.",
      },
      complexity: {
        time: "O(N * target)",
        space: "O(target)",
        timeExplanation:
          "Runs `O(N * (totalSum - diff) / 2)` updates (`<= 200 * 5000 = 10^6` operations under constraints).",
        spaceExplanation: "Single 1D array of size `(totalSum - diff) / 2 + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-Subset Assignment Recursion",
          optimized: "Algebraic Reduction + 1D Subset-Count DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * target)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(target)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Evaluates the difference condition directly at leaves.",
          optimized: "Handles `n <= 200` and zero-valued elements in ~10^6 ops using `O(target)` space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Impossible beyond `n ~ 25`.",
          optimized: "Assumes non-negative elements (`arr[i] >= 0`).",
        },
      ],
      preferableReason:
        "Solving `S2 = (totalSum - diff) / 2` via 1D subset counting handles zero elements natively and keeps `dp` size minimal.",
      tradeoffNote:
        "Using `S2 = (totalSum - diff) / 2` instead of `S1 = (totalSum + diff) / 2` gives the exact same count with strictly smaller DP memory.",
    },
    takeaways: {
      keyConcept:
        "`S1 - S2 = diff` and `S1 + S2 = totalSum` uniquely determine `S2 = (totalSum - diff) / 2`, turning the problem into Count Subsets with Sum `K`.",
      algorithmicPattern: "Algebraic Subset-Count Reduction DP",
      commonMistakes: [
        "Forgetting to handle `arr[i] == 0`—in top-down recursion, returning `1` when `rem == 0` before `idx == n` misses subsets that place `0` in `S1` vs `S2`.",
        "Neglecting `totalSum - diff < 0` or odd `(totalSum - diff)` checks.",
      ],
      edgeCases: [
        "`arr = [0, 0, 1], diff = 1`: `target = 0`, all 4 ways to split the two `0`s give `S2` sum `0` -> returns `4`.",
        "`totalSum < diff` (e.g. `[1, 2], diff = 5`): returns `0` immediately.",
      ],
      interviewTips: [
        "Highlight how `0 <= arr[i] <= 50` in the constraints is a deliberate signal to test your zero-element base-case handling.",
        "Connect this problem directly to Target Sum (`#410`), which uses the exact same `S_pos - S_neg = target` identity.",
      ],
      relatedProblemIds: [
        "count-subsets-with-sum-k",
        "target-sum",
        "partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference",
      ],
    },
  },
  {
    id: "0-and-1-knapsack",
    sequenceNumber: 408,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "0 and 1 Knapsack",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/0-and-1-knapsack",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/01-knapsack",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given `n` items with weight array `wt` and value array `val`, along with an integer knapsack capacity `W`, determine the maximum total value achievable by selecting a subset of items whose total weight does not exceed `W`. Each item may be taken at most once (0/1 constraint).",
      inputFormat:
        "Integer arrays `wt` and `val` of length `n`, item count `n`, and maximum weight capacity `W`.",
      outputFormat:
        "Return a single integer representing the maximum achievable value within capacity `W`.",
      constraints: [
        "1 <= N <= 500",
        "1 <= W <= 1000",
        "1 <= wt[i] <= 500",
        "1 <= val[i] <= 500",
      ],
      examples: [
        {
          input: "val = [60, 100, 120], wt = [10, 20, 30], W = 50",
          output: "220",
          explanation: "Picking items 1 and 2 (weights 20 + 30 = 50 <= 50) yields value 100 + 120 = 220.",
        },
        {
          input: "val = [10, 40, 30, 50], wt = [5, 4, 6, 3], W = 10",
          output: "90",
          explanation: "Picking items with weights 4 and 3 (total weight 7 <= 10) yields 40 + 50 = 90.",
        },
      ],
      starterSignatureNote:
        "C++: `int knapsack01(vector<int>& wt, vector<int>& val, int n, int W)` | Java: `public int knapsack01(int[] wt, int[] val, int n, int W)`.",
    },
    bruteForce: {
      label: "Recursive 0/1 Pick-or-Skip Search",
      intuition: {
        thinking:
          "Each item is either packed whole (if it fits in remaining capacity `remW`) or left behind. Trying both choices recursively finds the optimal subset.",
        coreIdea:
          "Define `solve(idx, remW)` from `idx = n - 1` down to `0`: at `idx == 0`, return `val[0]` if `wt[0] <= remW` else `0`. Otherwise take `max(skip, pick)` where `pick = val[idx] + solve(idx - 1, remW - wt[idx])` when `wt[idx] <= remW`.",
        whyItWorks:
          "Exhaustively checks all feasible subsets of items whose combined weight fits within `W`.",
      },
      visual: {
        title: "0/1 Knapsack Recursion on val=[60,100,120], wt=[10,20,30], W=50",
        caption: "Choosing items with wt=30 and wt=20 achieves max value 220.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "k0", x: 210, y: 34, label: "i=2 (wt=30, v=120), W=50", highlight: "accent" },
            { id: "k1", x: 110, y: 108, label: "i=1 (wt=20, v=100), W=20", sub: "pick 2 (+120)", highlight: "success" },
            { id: "k2", x: 310, y: 108, label: "i=1 (wt=20, v=100), W=50", sub: "skip 2" },
            { id: "k3", x: 110, y: 184, label: "i=0, W=0 -> 220", sub: "pick 1 (+100)", highlight: "success" },
            { id: "k4", x: 310, y: 184, label: "i=0, W=30 -> 160", sub: "pick 1+0", highlight: "warn" },
          ],
          edges: [
            { from: "k0", to: "k1", label: "pick", highlight: true },
            { from: "k0", to: "k2", label: "skip" },
            { from: "k1", to: "k3", label: "pick", highlight: true },
            { from: "k2", to: "k4", label: "pick" },
          ],
        },
        components: [
          {
            label: "Capacity Guard",
            desc: "Only allows `pick` when `wt[idx] <= remW`.",
          },
          {
            label: "0/1 Transition",
            desc: "Moves strictly to `idx - 1` after picking so no item is reused.",
          },
        ],
        walkthroughSteps: [
          "Start at `idx = 2` (`wt=30, val=120`) with `remW = 50`.",
          "Pick item 2 (`+120`, `remW = 20`); at `idx = 1` (`wt=20`), pick item 1 (`+100`, `remW = 0`).",
          "At `idx = 0`, `wt[0] = 10 > 0` returns `0`, yielding `220` vs `160` on skip branch.",
        ],
      },
      algorithm: {
        steps: [
          "If `n == 0` or `W <= 0`, return `0`.",
          "In `solve(idx, remW)`: at `idx == 0`, return `(wt[0] <= remW) ? val[0] : 0`.",
          "Compute `notPick = solve(idx - 1, remW)` and `pick = (wt[idx] <= remW) ? val[idx] + solve(idx - 1, remW - wt[idx]) : 0`.",
          "Return `max(notPick, pick)`.",
        ],
        pseudocode: `function solve(idx, remW, wt, val):
    if idx == 0:
        return val[0] if wt[0] <= remW else 0
    notPick = solve(idx - 1, remW, wt, val)
    pick = val[idx] + solve(idx - 1, remW - wt[idx], wt, val) if wt[idx] <= remW else 0
    return max(notPick, pick)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int remW, const vector<int>& wt, const vector<int>& val) {
        if (idx == 0) {
            return (wt[0] <= remW) ? val[0] : 0;
        }
        int notPick = solve(idx - 1, remW, wt, val);
        int pick = 0;
        if (wt[idx] <= remW) {
            pick = val[idx] + solve(idx - 1, remW - wt[idx], wt, val);
        }
        return max(notPick, pick);
    }

public:
    int knapsack01(vector<int>& wt, vector<int>& val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        return solve(n - 1, W, wt, val);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int remW, int[] wt, int[] val) {
        if (idx == 0) {
            return (wt[0] <= remW) ? val[0] : 0;
        }
        int notPick = solve(idx - 1, remW, wt, val);
        int pick = 0;
        if (wt[idx] <= remW) {
            pick = val[idx] + solve(idx - 1, remW - wt[idx], wt, val);
        }
        return Math.max(notPick, pick);
    }

    public int knapsack01(int[] wt, int[] val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        return solve(n - 1, W, wt, val);
    }
}`,
        lineByLineNotes: [
          "Returning `0` when `n <= 0 || W <= 0` safeguards `wt[0]` access on degenerate inputs.",
          "Both `wt` and `val` are passed by `const &` in `solve` to prevent extra copies.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical `idx = n - 1 .. 0` 0/1 knapsack recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Explores up to `2^N` item subsets recursively.",
        spaceExplanation: "Call stack depth is `N`.",
      },
    },
    optimized: {
      label: "1D Space-Optimized 0/1 Knapsack DP",
      intuition: {
        thinking:
          "Every row `i` in the 2D table `dp[i][w]` only reads `dp[i - 1][w]` and `dp[i - 1][w - wt[i]]`. Sweeping capacity `w` from `W` down to `wt[i]` updates a single 1D array in place without overwriting needed prior values.",
        coreIdea:
          "Initialize `dp[0..W]` to `0`. For each item `i = 0 .. n - 1`, iterate `w` backward from `W` down to `wt[i]` and update `dp[w] = max(dp[w], val[i] + dp[w - wt[i]])`. Return `dp[W]`.",
        whyItWorks:
          "Right-to-left updates read `dp[w - wt[i]]` strictly from the previous item's state (`0 .. i - 1`), guaranteeing each item is used at most once.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, remW)` subproblems exponentially often.",
        eliminatedWork:
          "Computes optimal values for every integer capacity `0..W` iteratively in a single 1D array.",
        techniqueUsed: "0/1 Knapsack DP with 1D Reverse-Capacity Compression",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N * W)` (`<= 5 * 10^5` steps) and space from `O(N)` to `O(W)`.",
      },
      visual: {
        title: "1D dp[0..50] Key Capacities on val=[60,100,120], wt=[10,20,30]",
        caption: "Reverse capacity sweep locks in max value 220 at dp[50].",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["item0 (10,60)", "item1 (20,100)", "item2 (30,120)"],
          colHeaders: ["w=10", "w=20", "w=30", "w=40", "w=50"],
          cells: [
            [{ value: "60" }, { value: "60" }, { value: "60" }, { value: "60" }, { value: "60" }],
            [{ value: "60" }, { value: "100" }, { value: "160", highlight: "accent" }, { value: "160" }, { value: "160" }],
            [{ value: "60" }, { value: "100" }, { value: "160" }, { value: "180" }, { value: "220", highlight: "success" }],
          ],
          footnote: "At item2 (w=50): max(160, 120 + dp[20]) = 120 + 100 = 220.",
        },
        components: [
          {
            label: "Reverse Capacity Sweep (W -> wt[i])",
            desc: "Preserves `dp[w - wt[i]]` from item `i - 1` so item `i` cannot be packed twice.",
          },
          {
            label: "Monotonicity of dp[w]",
            desc: "Initializing `dp` to `0` keeps `dp[w]` non-decreasing with capacity `w`.",
          },
        ],
        walkthroughSteps: [
          "Item 0 `(wt=10, val=60)` fills `dp[10..50] = 60`.",
          "Item 1 `(wt=20, val=100)` raises `dp[20]=100`, `dp[30..50]=160`.",
          "Item 2 `(wt=30, val=120)` updates `dp[50] = max(160, 120 + dp[20]) = 220`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0 || W <= 0`, return `0`.",
          "Create `dp` of size `W + 1` initialized to `0`.",
          "For `i` from `0` to `n - 1`: if `wt[i] <= W`, loop `w` from `W` down to `wt[i]` and update `dp[w] = max(dp[w], val[i] + dp[w - wt[i]])`.",
          "Return `dp[W]`.",
        ],
        pseudocode: `function knapsack01(wt, val, n, W):
    dp = array(W + 1, 0)
    for i from 0 to n - 1:
        for w from W down to wt[i]:
            dp[w] = max(dp[w], val[i] + dp[w - wt[i]])
    return dp[W]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int knapsack01(vector<int>& wt, vector<int>& val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        vector<int> dp(W + 1, 0);
        for (int i = 0; i < n; ++i) {
            if (wt[i] <= W) {
                for (int w = W; w >= wt[i]; --w) {
                    dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
                }
            }
        }
        return dp[W];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int knapsack01(int[] wt, int[] val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        int[] dp = new int[W + 1];
        for (int i = 0; i < n; i++) {
            if (wt[i] <= W) {
                for (int w = W; w >= wt[i]; w--) {
                    dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
                }
            }
        }
        return dp[W];
    }
}`,
        lineByLineNotes: [
          "Guarding `wt[i] <= W` avoids needless loop checks when an item is heavier than the knapsack itself.",
          "With `N <= 500` and `val[i] <= 500`, total value is at most `2.5 * 10^5`, fitting comfortably in `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 1D reverse-capacity 0/1 knapsack loop.",
      },
      complexity: {
        time: "O(N * W)",
        space: "O(W)",
        timeExplanation:
          "Executes `N` sweeps of up to `W` transitions (`<= 500 * 1000 = 5 * 10^5` steps).",
        spaceExplanation: "Uses a single 1D array of size `W + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized 0/1 Recursion",
          optimized: "1D Reverse-Sweep Tabulation DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * W)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(W)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Maps directly to pick/not-pick item choices.",
          optimized: "Optimal pseudo-polynomial runtime and single-array memory.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup for `N = 500`.",
          optimized: "Scales with integer capacity `W` (not suitable if `W = 10^9` without value-indexed DP).",
        },
      ],
      preferableReason:
        "1D reverse-sweep DP solves `N <= 500, W <= 1000` in <= 5 * 10^5 operations using only `O(W)` memory.",
      tradeoffNote:
        "If `W` were huge (`10^9`) and `sum(val)` were small, flipping the DP state to `dp[v] = min weight to achieve value v` would be preferable.",
    },
    takeaways: {
      keyConcept:
        "In 0/1 Knapsack, reverse capacity iteration (`W` down to `wt[i]`) enforces single-use per item in `O(W)` space.",
      algorithmicPattern: "0/1 Knapsack DP",
      commonMistakes: [
        "Sorting by `val[i] / wt[i]` value-to-weight ratio and picking greedily—that works only for Fractional Knapsack, not 0/1 Knapsack.",
        "Looping `w` forward from `wt[i]` to `W`, which solves Unbounded Knapsack instead of 0/1 Knapsack.",
      ],
      edgeCases: [
        "All items heavier than `W`: every item is skipped, returning `0`.",
        "Items with equal weights or values: handled independently by index.",
      ],
      interviewTips: [
        "Explain why greedy fails on 0/1 Knapsack using `wt=[10,20,30], val=[60,100,120], W=50` (greedy picks 60+100=160 instead of 100+120=220!).",
        "Contrast forward vs backward `w` loop direction with Unbounded Knapsack (`#412`).",
      ],
      relatedProblemIds: [
        "unbounded-knapsack",
        "subset-sum-equals-to-target",
        "rod-cutting-problem",
      ],
    },
  },
  {
    id: "minimum-coins",
    sequenceNumber: 409,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Minimum coins",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Greedy Algorithms", "Mathematics"],
    patternTags: ["Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-coins",
      leetcodeUrl: "https://leetcode.com/problems/coin-change/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/minimum-coins",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `coins` of distinct coin denominations (with unlimited supply of each denomination) and a target integer `amount`, return the minimum number of coins required to sum exactly to `amount`. If no combination of coins can form `amount`, return `-1`.",
      inputFormat:
        "An integer array `coins` of positive denominations and an integer `amount`.",
      outputFormat:
        "Return the fewest coins needed to make `amount`, or `-1` if `amount` is unreachable.",
      constraints: [
        "1 <= n <= 100",
        "1 <= coins[i], amount <= 10^3",
      ],
      examples: [
        {
          input: "coins = [1, 2, 5], amount = 11",
          output: "3",
          explanation: "11 = 5 + 5 + 1 uses 3 coins, which is minimal.",
        },
        {
          input: "coins = [2, 5], amount = 3",
          output: "-1",
          explanation: "No combination of 2s and 5s sums to 3.",
        },
      ],
      starterSignatureNote:
        "C++: `int MinimumCoins(vector<int>& coins, int amount)` | Java: `public int MinimumCoins(int[] coins, int amount)`.",
    },
    bruteForce: {
      label: "Unbounded Coin Pick/Skip Recursion",
      intuition: {
        thinking:
          "Because each denomination has infinite supply, picking `coins[idx]` keeps us at the same index `idx` so we can pick it again, whereas skipping moves to `idx - 1`.",
        coreIdea:
          "Define `solve(idx, rem)`: at `idx == 0`, return `rem / coins[0]` if `rem % coins[0] == 0`, else `INF`. Otherwise take `min(solve(idx - 1, rem), 1 + solve(idx, rem - coins[idx]))` when `coins[idx] <= rem`. Convert `>= INF` to `-1`.",
        whyItWorks:
          "Evaluates all multiset combinations of denominations summing to `amount` and returns the smallest coin count.",
      },
      visual: {
        title: "Unbounded Coin Tree on coins = [1, 2, 5], amount = 11",
        caption: "Picking coin 5 stays at idx=2 until rem < 5, then finishes with coin 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "c0", x: 210, y: 34, label: "i=2 (5), rem=11", highlight: "accent" },
            { id: "c1", x: 110, y: 108, label: "i=2 (5), rem=6", sub: "pick 5 (+1)", highlight: "success" },
            { id: "c2", x: 310, y: 108, label: "i=1 (2), rem=11", sub: "skip 5" },
            { id: "c3", x: 110, y: 184, label: "i=2->0, rem=1", sub: "pick 5 (+1), then 1 -> 3", highlight: "success" },
            { id: "c4", x: 310, y: 184, label: "needs >= 6 coins", highlight: "warn" },
          ],
          edges: [
            { from: "c0", to: "c1", label: "use 5", highlight: true },
            { from: "c0", to: "c2", label: "skip 5" },
            { from: "c1", to: "c3", label: "use 5", highlight: true },
            { from: "c2", to: "c4", label: "2s & 1s" },
          ],
        },
        components: [
          {
            label: "Stay-at-Index Take",
            desc: "`1 + solve(idx, rem - coins[idx])` enables reusing the same coin multiple times.",
          },
          {
            label: "INF Sentinel",
            desc: "`1e9` avoids integer overflow on `1 + INF` and cleanly identifies unreachable states.",
          },
        ],
        walkthroughSteps: [
          "Start at `idx = 2` (`coin = 5`), `rem = 11`.",
          "Pick `5` twice (`rem = 11 -> 6 -> 1`, count `+2`), then skip `5` and `2`.",
          "At `idx = 0` (`coin = 1`), `1 % 1 == 0` contributes `1` coin, totaling `3`.",
        ],
      },
      algorithm: {
        steps: [
          "If `amount == 0`, return `0`.",
          "Set `INF = 1e9`. In `solve(idx, rem)`: if `rem == 0`, return `0`; if `idx == 0`, return `(rem % coins[0] == 0) ? (rem / coins[0]) : INF`.",
          "Compute `notTake = solve(idx - 1, rem)` and `take = (coins[idx] <= rem) ? (1 + solve(idx, rem - coins[idx])) : INF`.",
          "Return `ans >= INF ? -1 : ans` from `solve(n - 1, amount)`.",
        ],
        pseudocode: `function solve(idx, rem, coins):
    if rem == 0: return 0
    if idx == 0: return rem / coins[0] if rem % coins[0] == 0 else INF
    notTake = solve(idx - 1, rem, coins)
    take = 1 + solve(idx, rem - coins[idx], coins) if coins[idx] <= rem else INF
    return min(notTake, take)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int INF = 1000000000;

    int solve(int idx, int rem, const vector<int>& coins) {
        if (rem == 0) return 0;
        if (idx == 0) {
            return (rem % coins[0] == 0) ? (rem / coins[0]) : INF;
        }
        int notTake = solve(idx - 1, rem, coins);
        int take = INF;
        if (coins[idx] <= rem) {
            take = 1 + solve(idx, rem - coins[idx], coins);
        }
        return min(notTake, take);
    }

public:
    int MinimumCoins(vector<int>& coins, int amount) {
        if (amount == 0) return 0;
        if (coins.empty()) return -1;
        int ans = solve(static_cast<int>(coins.size()) - 1, amount, coins);
        return (ans >= INF) ? -1 : ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int INF = 1_000_000_000;

    private int solve(int idx, int rem, int[] coins) {
        if (rem == 0) return 0;
        if (idx == 0) {
            return (rem % coins[0] == 0) ? (rem / coins[0]) : INF;
        }
        int notTake = solve(idx - 1, rem, coins);
        int take = INF;
        if (coins[idx] <= rem) {
            take = 1 + solve(idx, rem - coins[idx], coins);
        }
        return Math.min(notTake, take);
    }

    public int MinimumCoins(int[] coins, int amount) {
        if (amount == 0) return 0;
        if (coins.length == 0) return -1;
        int ans = solve(coins.length - 1, amount, coins);
        return (ans >= INF) ? -1 : ans;
    }
}`,
        lineByLineNotes: [
          "Using `INF = 10^9` instead of `INT_MAX` ensures `1 + solve(...)` never overflows.",
          "Notice greedy coin picking fails for non-canonical denominations like `coins = [1, 3, 4], amount = 6` (greedy gives `4+1+1 = 3`, optimal is `3+3 = 2`).",
        ],
        equivalenceNote:
          "Both C++ and Java run identical unbounded coin recursion returning `-1` when unreachable.",
      },
      complexity: {
        time: "O(2^amount)",
        space: "O(amount)",
        timeExplanation:
          "In the worst case (e.g. denomination `1`), recursion depth reaches `amount` with repeated branching.",
        spaceExplanation: "Call stack depth can reach `O(amount + N)`.",
      },
    },
    optimized: {
      label: "1D Forward-Sweep Unbounded Coin DP",
      intuition: {
        thinking:
          "Each sub-amount `a` in `[1, amount]` depends only on smaller amounts `a - c`. Sweeping `a` from `c` upward allows reusing coin `c` arbitrarily many times inside a single 1D array.",
        coreIdea:
          "Allocate `dp[0..amount]` initialized to `amount + 1` (impossible upper bound) and set `dp[0] = 0`. For each `coin` in `coins`, iterate `a` forward from `coin` to `amount` updating `dp[a] = min(dp[a], 1 + dp[a - coin])`. Return `dp[amount] > amount ? -1 : dp[amount]`.",
        whyItWorks:
          "Because `a` increases from `coin` to `amount`, `dp[a - coin]` already reflects using `coin` zero or more times, capturing unlimited coin reuse in `O(amount)` space.",
        bruteForceBottleneck:
          "Recomputes minimum coins for identical remaining amounts exponentially many times.",
        eliminatedWork:
          "Solves each sub-amount `1..amount` once per coin denomination using a compact 1D table.",
        techniqueUsed: "Unbounded Knapsack Minimization DP (1D Forward Sweep)",
        comparisonWithBruteForce:
          "Reduces exponential runtime to `O(N * amount)` (`<= 10^5` steps) with `O(amount)` space.",
      },
      visual: {
        title: "1D dp[0..11] Evolution on coins = [1, 2, 5], amount = 11",
        caption: "Forward sweep per coin allows unlimited coin reuse; dp[11] converges from 11 -> 6 -> 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["+coin 1", "+coin 2", "+coin 5"],
          colHeaders: ["0", "1", "2", "5", "6", "10", "11"],
          cells: [
            [{ value: "0" }, { value: "1" }, { value: "2" }, { value: "5" }, { value: "6" }, { value: "10" }, { value: "11" }],
            [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "3" }, { value: "3" }, { value: "5" }, { value: "6" }],
            [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "1", highlight: "accent" }, { value: "2" }, { value: "2", highlight: "accent" }, { value: "3", highlight: "success" }],
          ],
          footnote: "After coin 5: dp[11] = min(6, 1 + dp[6]) = 1 + 2 = 3.",
        },
        components: [
          {
            label: "Sentinel amount + 1",
            desc: "Any valid coin combination uses at most `amount` coins (with coin `1`), so `amount + 1` safely marks unreachable amounts.",
          },
          {
            label: "Forward Loop (coin -> amount)",
            desc: "Enables unlimited reuse of `coin` within a single pass.",
          },
        ],
        walkthroughSteps: [
          "Initialize `dp[0] = 0` and `dp[1..11] = 12`.",
          "Coin `1` sets `dp[a] = a`; Coin `2` lowers `dp[11]` to `6` (`2*5 + 1`).",
          "Coin `5` updates `dp[5]=1`, `dp[6]=2`, `dp[10]=2`, and `dp[11] = 1 + dp[6] = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "If `amount == 0`, return `0`.",
          "Create `dp` of size `amount + 1` filled with `amount + 1`, and set `dp[0] = 0`.",
          "For each `coin` in `coins`: loop `a` forward from `coin` to `amount`, setting `dp[a] = min(dp[a], 1 + dp[a - coin])`.",
          "Return `(dp[amount] > amount) ? -1 : dp[amount]`.",
        ],
        pseudocode: `function MinimumCoins(coins, amount):
    dp = array(amount + 1, amount + 1)
    dp[0] = 0
    for coin in coins:
        for a from coin to amount:
            dp[a] = min(dp[a], 1 + dp[a - coin])
    return -1 if dp[amount] > amount else dp[amount]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int MinimumCoins(vector<int>& coins, int amount) {
        if (amount == 0) return 0;
        int inf = amount + 1;
        vector<int> dp(amount + 1, inf);
        dp[0] = 0;

        for (int coin : coins) {
            if (coin <= amount) {
                for (int a = coin; a <= amount; ++a) {
                    dp[a] = min(dp[a], 1 + dp[a - coin]);
                }
            }
        }
        return (dp[amount] > amount) ? -1 : dp[amount];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int MinimumCoins(int[] coins, int amount) {
        if (amount == 0) return 0;
        int inf = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, inf);
        dp[0] = 0;

        for (int coin : coins) {
            if (coin <= amount) {
                for (int a = coin; a <= amount; a++) {
                    dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
                }
            }
        }
        return (dp[amount] > amount) ? -1 : dp[amount];
    }
}`,
        lineByLineNotes: [
          "Using `inf = amount + 1` avoids overflow when computing `1 + dp[a - coin]` because `coins[i] >= 1` implies at most `amount` coins are ever needed.",
          "Checking `coin <= amount` cleanly skips coins larger than the target amount.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same 1D forward-sweep unbounded coin DP.",
      },
      complexity: {
        time: "O(N * amount)",
        space: "O(amount)",
        timeExplanation:
          "Outer loop iterates `N <= 100` coins, inner loop iterates up to `amount <= 1000` (`<= 10^5` ops).",
        spaceExplanation: "Single array `dp` of length `amount + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unbounded Coin Recursion",
          optimized: "1D Forward-Sweep Unbounded DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^amount)",
          optimized: "O(N * amount)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(amount)",
          optimized: "O(amount)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Requires no DP table.",
          optimized: "Guarantees global minimum even for non-canonical coin sets in `O(N * amount)` time.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential runtime on even `amount = 40`.",
          optimized: "Assumes integer `amount` is small enough to allocate `amount + 1` entries.",
        },
      ],
      preferableReason:
        "1D forward-sweep DP works for arbitrary coin denominations (where greedy fails) in `O(N * amount)` time and `O(amount)` space.",
      tradeoffNote:
        "Greedy largest-coin-first only works for canonical currency systems (e.g. `[1, 5, 10, 25]`) and fails on inputs like `[1, 3, 4], amount = 6`.",
    },
    takeaways: {
      keyConcept:
        "Unbounded minimization sweeps capacity forward (`coin .. amount`) with sentinel `amount + 1` so coins can be reused freely.",
      algorithmicPattern: "Unbounded Knapsack Minimization DP",
      commonMistakes: [
        "Using a greedy largest-coin-first strategy—fails on `coins = [1, 3, 4], amount = 6` (returns `3` instead of `2`) or `coins = [2, 5], amount = 6` (greedy fails to backtrack from `5`!).",
        "Initializing `dp` to `INT_MAX` and adding `1 + dp[a - coin]`, causing signed integer overflow.",
      ],
      edgeCases: [
        "`amount == 0`: requires `0` coins regardless of denominations.",
        "Unreachable target (e.g. `coins = [2, 5], amount = 3`): must return `-1`, not `amount + 1`.",
      ],
      interviewTips: [
        "Always point out why greedy fails on arbitrary denominations using `[1, 3, 4], amount = 6`.",
        "Highlight the difference between `Minimum Coins` (minimization) and `Coin Change II` (combination counting).",
      ],
      relatedProblemIds: [
        "coin-change-ii",
        "unbounded-knapsack",
        "0-and-1-knapsack",
      ],
    },
  },
  {
    id: "target-sum",
    sequenceNumber: 410,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Target sum",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Recursion & Backtracking", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/target-sum",
      leetcodeUrl: "https://leetcode.com/problems/target-sum/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of length `n` and an integer `target`, assign either a `'+'` or `'-'` sign before every element of `nums` to build an arithmetic expression. Count how many distinct sign assignments evaluate to `target` and return the count modulo `10^9 + 7`.",
      inputFormat:
        "An integer `n`, an integer `target`, and an integer array `nums` of length `n` (elements may be `0`).",
      outputFormat:
        "Return a single integer representing the number of sign assignments summing to `target`, modulo `10^9 + 7`.",
      constraints: [
        "1 <= n <= 100",
        "0 <= nums[i] <= 1000",
        "0 <= sum(nums[i]) <= 10^4",
        "-1000 <= target <= 1000",
      ],
      examples: [
        {
          input: "nums = [1, 2, 7, 1, 5], target = 4",
          output: "2",
          explanation: "+1 + 2 + 7 - 1 - 5 = 4 and -1 + 2 + 7 + 1 - 5 = 4 give 2 valid assignments.",
        },
        {
          input: "nums = [1], target = 1",
          output: "1",
          explanation: "Assigning '+' to the sole element (+1 = 1) is the only valid way.",
        },
      ],
      starterSignatureNote:
        "C++: `int targetSum(int n, int target, vector<int>& nums)` | Java: `public int targetSum(int n, int target, int[] nums)`.",
    },
    bruteForce: {
      label: "Plus / Minus Sign Assignment Recursion",
      intuition: {
        thinking:
          "Each element in `nums` receives independently either `+` or `-`, creating `2^N` sign combinations.",
        coreIdea:
          "Define `solve(idx, currSum)` starting from `(0, 0)`. At each step branch into `solve(idx + 1, currSum + nums[idx])` and `solve(idx + 1, currSum - nums[idx])`, returning `1` if `currSum == target` at `idx == n`.",
        whyItWorks:
          "Directly enumerates every `2^N` sign pattern, naturally handling zero elements (`+0` and `-0` count as 2 distinct sign assignments) and negative targets.",
      },
      visual: {
        title: "Sign-Choice Tree on nums = [1, 2, 7, 1, 5], target = 4",
        caption: "Both +1 and -1 at the first element can reach sum 4 by flipping the second 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "t0", x: 210, y: 34, label: "i=0 (1), sum=0", highlight: "accent" },
            { id: "t1", x: 110, y: 108, label: "sum=+1", sub: "+1", highlight: "success" },
            { id: "t2", x: 310, y: 108, label: "sum=-1", sub: "-1", highlight: "success" },
            { id: "t3", x: 110, y: 184, label: "+1+2+7-1-5 = 4", sub: "+1 way", highlight: "success" },
            { id: "t4", x: 310, y: 184, label: "-1+2+7+1-5 = 4", sub: "+1 way", highlight: "success" },
          ],
          edges: [
            { from: "t0", to: "t1", label: "+1", highlight: true },
            { from: "t0", to: "t2", label: "-1", highlight: true },
            { from: "t1", to: "t3", label: "+2+7-1-5", highlight: true },
            { from: "t2", to: "t4", label: "+2+7+1-5", highlight: true },
          ],
        },
        components: [
          {
            label: "Binary Sign Branch",
            desc: "Every index doubles the search space (`+nums[idx]` vs `-nums[idx]`).",
          },
          {
            label: "Leaf Equality Test",
            desc: "Only at `idx == n` is `currSum == target` evaluated, preserving `+0/-0` multiplicity.",
          },
        ],
        walkthroughSteps: [
          "Branch `+1` at `i = 0`, then `+2, +7, -1, -5` hits `currSum = 4` (+1).",
          "Branch `-1` at `i = 0`, then `+2, +7, +1, -5` hits `currSum = 4` (+1).",
          "Sum modulo `10^9 + 7` returns `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Define `solve(idx, currSum)` returning `(currSum == target) ? 1 : 0` when `idx == n`.",
          "Compute `plus = solve(idx + 1, currSum + nums[idx])` and `minus = solve(idx + 1, currSum - nums[idx])`.",
          "Return `(plus + minus) % MOD` starting from `solve(0, 0)`.",
        ],
        pseudocode: `function solve(idx, currSum, nums, n, target):
    if idx == n:
        return 1 if currSum == target else 0
    return (solve(idx + 1, currSum + nums[idx]) + solve(idx + 1, currSum - nums[idx])) % MOD`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int MOD = 1000000007;

    int solve(int idx, int currSum, int target, const vector<int>& nums, int n) {
        if (idx == n) {
            return (currSum == target) ? 1 : 0;
        }
        int addWay = solve(idx + 1, currSum + nums[idx], target, nums, n);
        int subWay = solve(idx + 1, currSum - nums[idx], target, nums, n);
        return (addWay + subWay) % MOD;
    }

public:
    int targetSum(int n, int target, vector<int>& nums) {
        return solve(0, 0, target, nums, n);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int MOD = 1_000_000_007;

    private int solve(int idx, int currSum, int target, int[] nums, int n) {
        if (idx == n) {
            return (currSum == target) ? 1 : 0;
        }
        int addWay = solve(idx + 1, currSum + nums[idx], target, nums, n);
        int subWay = solve(idx + 1, currSum - nums[idx], target, nums, n);
        return (addWay + subWay) % MOD;
    }

    public int targetSum(int n, int target, int[] nums) {
        return solve(0, 0, target, nums, n);
    }
}`,
        lineByLineNotes: [
          "Sum of `nums` is at most `10^4`, so `currSum` stays cleanly inside `[-10^4, 10^4]` without overflow.",
          "Even when `nums[idx] == 0`, calling both `+0` and `-0` counts both sign choices properly.",
        ],
        equivalenceNote:
          "Both C++ and Java explore identical `2^N` `+`/`-` sign assignments.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` integers splits into `+` and `-` branches.",
        spaceExplanation: "Recursion stack depth equals `N`.",
      },
    },
    optimized: {
      label: "1D Subset-Count DP via Positive/Negative Split",
      intuition: {
        thinking:
          "Partitioning signs into `P` (elements with `+`) and `M` (elements with `-`) gives `sum(P) - sum(M) = target` and `sum(P) + sum(M) = totalSum`. Adding the two yields `sum(P) = (totalSum + target) / 2`.",
        coreIdea:
          "Compute `totalSum = sum(nums)`. If `abs(target) > totalSum` or `(totalSum + target) % 2 != 0`, return `0`. Otherwise set `subTarget = (totalSum + target) / 2` (or symmetrically `(totalSum - target) / 2`) and count subsets summing to `subTarget` via 1D reverse-sweep modular DP.",
        whyItWorks:
          "Every valid sign assignment maps 1-to-1 to choosing a subset `P` summing to `(totalSum + target) / 2`. Checking `abs(target) > totalSum` handles negative `target` safely and guarantees `subTarget >= 0`.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, currSum)` counts across exponentially many sign prefixes.",
        eliminatedWork:
          "Avoids negative sum offsets and turns `2^N` sign search into a compact non-negative subset-count table of size `(totalSum + target) / 2 + 1`.",
        techniqueUsed: "Algebraic Subset-Sum Transformation + 1D Modular Count DP",
        comparisonWithBruteForce:
          "Lowers runtime from `O(2^N)` to `O(N * subTarget)` (`<= 5.5 * 10^5` ops) using `O(subTarget)` space.",
      },
      visual: {
        title: "1D dp[0..10] on nums = [1, 2, 7, 1, 5], target = 4 (subTarget = (16+4)/2 = 10)",
        caption: "Equivalently, S_neg = (16 - 4)/2 = 6; counting subsets for S_pos=10 yields dp[10] = 2.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["init", "+1", "+2", "+7", "+1", "+5"],
          colHeaders: ["0", "2", "4", "6", "8", "10"],
          cells: [
            [{ value: "1", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }, { value: "1" }, { value: "1", highlight: "accent" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "0" }, { value: "1" }, { value: "2", highlight: "success" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "2" }, { value: "2", highlight: "success" }],
          ],
          footnote: "dp[10] = 2 matches {+1,+2,+7} and {+2,+7,+1}.",
        },
        components: [
          {
            label: "Negative-Target Guard",
            desc: "`abs(target) > totalSum` prevents negative modulo bugs and guarantees `subTarget >= 0`.",
          },
          {
            label: "Min-Target Symmetry",
            desc: "Using `subTarget = (totalSum - abs(target)) / 2` also keeps `dp` as small as possible.",
          },
        ],
        walkthroughSteps: [
          "Compute `totalSum = 16`; check `abs(4) <= 16` and `(16 + 4) % 2 == 0` -> `subTarget = 10`.",
          "Sweep `1, 2, 7, 1, 5` backward from `10` down to `x`.",
          "Final `dp[10]` equals `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `totalSum = sum(nums)`.",
          "If `abs(target) > totalSum` or `(totalSum + target) % 2 != 0`, return `0`.",
          "Set `subTarget = (totalSum - abs(target)) / 2` (or `(totalSum + target) / 2`) and initialize `dp[0..subTarget]` with `dp[0] = 1`.",
          "For each `x` in `nums`: if `x <= subTarget`, loop `s` from `subTarget` down to `x` updating `dp[s] = (dp[s] + dp[s - x]) % MOD`. Return `dp[subTarget]`.",
        ],
        pseudocode: `function targetSum(n, target, nums):
    totalSum = sum(nums)
    if abs(target) > totalSum or (totalSum + target) % 2 != 0:
        return 0
    subTarget = (totalSum - abs(target)) / 2
    dp = array(subTarget + 1, 0)
    dp[0] = 1
    for x in nums:
        if x <= subTarget:
            for s from subTarget down to x:
                dp[s] = (dp[s] + dp[s - x]) % MOD
    return dp[subTarget]`,
      },
      code: {
        cpp: `#include <cstdlib>
#include <numeric>
#include <vector>
using namespace std;

class Solution {
public:
    int targetSum(int n, int target, vector<int>& nums) {
        (void)n;
        constexpr int MOD = 1000000007;
        int totalSum = accumulate(nums.begin(), nums.end(), 0);
        if (abs(target) > totalSum || (totalSum + target) % 2 != 0) {
            return 0;
        }
        int subTarget = (totalSum - abs(target)) / 2;
        vector<int> dp(subTarget + 1, 0);
        dp[0] = 1;

        for (int x : nums) {
            if (x <= subTarget) {
                for (int s = subTarget; s >= x; --s) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[subTarget];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int targetSum(int n, int target, int[] nums) {
        final int MOD = 1_000_000_007;
        int totalSum = 0;
        for (int x : nums) totalSum += x;
        if (Math.abs(target) > totalSum || (totalSum + target) % 2 != 0) {
            return 0;
        }
        int subTarget = (totalSum - Math.abs(target)) / 2;
        int[] dp = new int[subTarget + 1];
        dp[0] = 1;

        for (int x : nums) {
            if (x <= subTarget) {
                for (int s = subTarget; s >= x; s--) {
                    dp[s] = (dp[s] + dp[s - x]) % MOD;
                }
            }
        }
        return dp[subTarget];
    }
}`,
        lineByLineNotes: [
          "By sign-flip symmetry, the count of assignments summing to `-target` equals the count summing to `+target`, so `(totalSum - abs(target)) / 2` minimizes the DP array size.",
          "When `nums` contains zeros, sweeping `s` down to `0` doubles `dp[s]` for each `0`, automatically accounting for `+0` vs `-0` sign assignments.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical target-range/parity validation and 1D subset-count DP.",
      },
      complexity: {
        time: "O(N * S)",
        space: "O(S)",
        timeExplanation:
          "Performs `N * S` modular additions where `S = (totalSum - |target|) / 2 <= 5000`.",
        spaceExplanation: "Single 1D array of size `S + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Plus/Minus Assignment Recursion",
          optimized: "Subset-Sum Transformation + 1D Modular Count DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N * S)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(S)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Handles arbitrary signs naturally without algebraic transformation.",
          optimized: "Eliminates negative state indices and scales cleanly to `N = 100, sum <= 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup past `N ~ 25`.",
          optimized: "Requires `nums[i] >= 0` for standard `0..S` subset-sum bounds.",
        },
      ],
      preferableReason:
        "Transforming `sum(P) - sum(M) = target` into subset counting for `(totalSum - |target|) / 2` eliminates negative indices and runs in `O(N * S)` time.",
      tradeoffNote:
        "An offset 2D DP `dp[i][sum + offset]` would work even if `nums` had negative entries, at double the memory range.",
    },
    takeaways: {
      keyConcept:
        "Assigning `+`/`-` signs to reach `target` is algebraically identical to Count Partitions with Given Difference `|target|`.",
      algorithmicPattern: "Sign-Split Subset Count DP",
      commonMistakes: [
        "Forgetting `abs(target) > totalSum` when `target < 0` (e.g. `nums = [1], target = -3`), causing negative array allocation.",
        "Mishandling `nums[i] == 0` (each `0` doubles valid expressions via `+0` vs `-0`).",
      ],
      edgeCases: [
        "`nums = [0, 0, 0], target = 0`: returns `2^3 = 8` sign assignments.",
        "`target = -1` on `nums = [1]`: `subTarget = (1 - 1)/2 = 0`, returns `1` (`-1`).",
      ],
      interviewTips: [
        "Derive `sum(P) = (totalSum + target) / 2` on the whiteboard in two lines to connect this directly to `#407`.",
        "Explicitly verify zero-element behavior on `[0, 0], target = 0` (`4` ways).",
      ],
      relatedProblemIds: [
        "count-partitions-with-given-difference",
        "count-subsets-with-sum-k",
        "subset-sum-equals-to-target",
      ],
    },
  },
  {
    id: "coin-change-ii",
    sequenceNumber: 411,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Coin change II",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/coin-change-ii",
      leetcodeUrl: "https://leetcode.com/problems/coin-change-ii/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/coin-change-ii-combinations",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `coins` of `N` distinct positive coin denominations (each available in infinite quantity) and a target `amount`, count the total number of distinct coin combinations that sum to `amount`. Two combinations are considered the same if they use the same coin frequencies regardless of order. Return the count modulo `10^9 + 7`.",
      inputFormat:
        "An integer array `coins`, its length `N`, and a target integer `amount`.",
      outputFormat:
        "Return a single integer equal to the number of distinct combinations summing to `amount`, modulo `10^9 + 7`.",
      constraints: [
        "1 <= N, coins[i], amount <= 10^3",
        "All values in coins are unique",
      ],
      examples: [
        {
          input: "coins = [2, 4, 10], amount = 10",
          output: "4",
          explanation: "The 4 combinations are 10, 4+4+2, 4+2+2+2, and 2+2+2+2+2.",
        },
        {
          input: "coins = [5], amount = 5",
          output: "1",
          explanation: "Only the single coin [5] sums to 5.",
        },
      ],
      starterSignatureNote:
        "C++: `int count(vector<int>&coins, int N, int amount)` | Java: `public int count(int[] coins, int N, int amount)`.",
    },
    bruteForce: {
      label: "Index-Ordered Unbounded Coin Combination Recursion",
      intuition: {
        thinking:
          "To count combinations (order-independent) rather than permutations (like `2+4` vs `4+2`), enforce picking coins in non-decreasing denomination index order.",
        coreIdea:
          "Define `solve(idx, rem)` starting at `(N - 1, amount)`. At `rem == 0`, return `1`; at `idx == 0`, return `(rem % coins[0] == 0) ? 1 : 0`. Otherwise sum `solve(idx - 1, rem)` (move past coin `idx`) and `solve(idx, rem - coins[idx])` (use coin `idx` again when `coins[idx] <= rem`).",
        whyItWorks:
          "Once you advance from `idx` to `idx - 1`, `coins[idx]` can never be selected again, guaranteeing every multiset of coins is generated in a unique canonical order.",
      },
      visual: {
        title: "Canonical Coin-Combination Tree on [2, 4, 10], amount = 10",
        caption: "Moving monotonically across coin indices counts [4, 4, 2] once without permutation duplicates.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "c0", x: 210, y: 34, label: "i=2 (10), rem=10", highlight: "accent" },
            { id: "c1", x: 95, y: 108, label: "rem=0 -> +1", sub: "use 10", highlight: "success" },
            { id: "c2", x: 300, y: 108, label: "i=1 (4), rem=10", sub: "skip 10", highlight: "success" },
            { id: "c3", x: 215, y: 184, label: "use 4 -> 4+4+2, 4+2*3 (+2)", highlight: "success" },
            { id: "c4", x: 365, y: 184, label: "skip 4 -> 2*5 (+1)", highlight: "success" },
          ],
          edges: [
            { from: "c0", to: "c1", label: "pick 10", highlight: true },
            { from: "c0", to: "c2", label: "skip 10", highlight: true },
            { from: "c2", to: "c3", label: "pick 4", highlight: true },
            { from: "c2", to: "c4", label: "skip 4", highlight: true },
          ],
        },
        components: [
          {
            label: "Canonical Coin Ordering",
            desc: "Processing coins from `N - 1` down to `0` enforces `idx` non-increasing so permutations never repeat.",
          },
          {
            label: "Divisibility Base Case",
            desc: "`rem % coins[0] == 0` checks in `O(1)` whether the smallest denomination finishes `rem`.",
          },
        ],
        walkthroughSteps: [
          "Picking `10` immediately hits `rem = 0` (+1).",
          "Skipping `10` goes to `coin = 4`: using two `4`s + `2`, or one `4` + three `2`s yields `+2` ways.",
          "Skipping `4` leaves `rem = 10` divisible by `2` (`+1` way), totaling `4`.",
        ],
      },
      algorithm: {
        steps: [
          "If `amount == 0`, return `1`.",
          "Define `solve(idx, rem)`: if `rem == 0`, return `1`; if `idx == 0`, return `(rem % coins[0] == 0) ? 1 : 0`.",
          "Compute `notTake = solve(idx - 1, rem)` and `take = (coins[idx] <= rem) ? solve(idx, rem - coins[idx]) : 0`.",
          "Return `(notTake + take) % MOD` starting from `solve(N - 1, amount)`.",
        ],
        pseudocode: `function solve(idx, rem, coins):
    if rem == 0: return 1
    if idx == 0: return 1 if rem % coins[0] == 0 else 0
    ways = solve(idx - 1, rem, coins)
    if coins[idx] <= rem:
        ways = (ways + solve(idx, rem - coins[idx], coins)) % MOD
    return ways`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static constexpr int MOD = 1000000007;

    int solve(int idx, int rem, const vector<int>& coins) {
        if (rem == 0) return 1;
        if (idx == 0) {
            return (rem % coins[0] == 0) ? 1 : 0;
        }
        int ways = solve(idx - 1, rem, coins);
        if (coins[idx] <= rem) {
            ways = (ways + solve(idx, rem - coins[idx], coins)) % MOD;
        }
        return ways;
    }

public:
    int count(vector<int>& coins, int N, int amount) {
        if (amount == 0) return 1;
        if (N <= 0) return 0;
        return solve(N - 1, amount, coins);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int MOD = 1_000_000_007;

    private int solve(int idx, int rem, int[] coins) {
        if (rem == 0) return 1;
        if (idx == 0) {
            return (rem % coins[0] == 0) ? 1 : 0;
        }
        int ways = solve(idx - 1, rem, coins);
        if (coins[idx] <= rem) {
            ways = (ways + solve(idx, rem - coins[idx], coins)) % MOD;
        }
        return ways;
    }

    public int count(int[] coins, int N, int amount) {
        if (amount == 0) return 1;
        if (N <= 0) return 0;
        return solve(N - 1, amount, coins);
    }
}`,
        lineByLineNotes: [
          "Checking `amount == 0` returns `1` (the empty coin combination).",
          "Staying at `idx` on `take` allows any coin count `>= 0` while blocking out-of-order duplicates.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical canonical-order unbounded combination recursion.",
      },
      complexity: {
        time: "O(2^amount)",
        space: "O(amount)",
        timeExplanation:
          "Without memoization, branching across small coin values can explore exponentially many recursive calls.",
        spaceExplanation: "Call stack depth reaches `O(amount + N)`.",
      },
    },
    optimized: {
      label: "1D Coin-Outer Forward-Sweep DP",
      intuition: {
        thinking:
          "Loop order is everything here: putting `coin` in the outer loop and `amount` increasing (`coin .. amount`) in the inner loop processes each denomination completely before introducing the next, counting combinations instead of permutations.",
        coreIdea:
          "Initialize `dp[0..amount]` to `0` with `dp[0] = 1`. For each `coin` in `coins`, iterate `a` forward from `coin` to `amount` and set `dp[a] = (dp[a] + dp[a - coin]) % MOD`. Return `dp[amount]`.",
        whyItWorks:
          "Because `coins[i]` is processed only in iteration `i`, combinations are constructed in sorted coin-index order (`c_0^* c_1^* ... c_{N-1}^*`), preventing `[2, 4]` and `[4, 2]` from both being counted.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, rem)` combination counts across recursive paths.",
        eliminatedWork:
          "Evaluates every `(coin, subAmount)` pair once in a 1D integer array of size `amount + 1`.",
        techniqueUsed: "Unbounded Combination Counting DP (Coin-Outer Forward Loop)",
        comparisonWithBruteForce:
          "Reduces exponential runtime to `O(N * amount)` (`<= 10^6` steps) with `O(amount)` memory.",
      },
      visual: {
        title: "1D Combination Table dp[0..10] on coins = [2, 4, 10], amount = 10",
        caption: "Coin-outer forward sweep counts combinations only once; dp[10] finishes at 4.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["init", "+coin 2", "+coin 4", "+coin 10"],
          colHeaders: ["0", "2", "4", "6", "8", "10"],
          cells: [
            [{ value: "1", highlight: "success" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
            [{ value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "1" }],
            [{ value: "1" }, { value: "1" }, { value: "2" }, { value: "2" }, { value: "3" }, { value: "3", highlight: "accent" }],
            [{ value: "1" }, { value: "1" }, { value: "2" }, { value: "2" }, { value: "3" }, { value: "4", highlight: "success" }],
          ],
          footnote: "After coin 4: dp[10]=3 (2*5, 4+2*3, 4+4+2); after coin 10: dp[10]=4.",
        },
        components: [
          {
            label: "Coin-Outer Loop Order",
            desc: "Guarantees combinations (e.g. `2+4`) instead of ordered permutations (`2+4` & `4+2`).",
          },
          {
            label: "Forward Amount Sweep",
            desc: "Reading updated `dp[a - coin]` lets a coin be reused multiple times.",
          },
        ],
        walkthroughSteps: [
          "After coin `2`, every even amount `2..10` has `1` way.",
          "After coin `4`, `dp[4]=2, dp[6]=2, dp[8]=3, dp[10]=3`.",
          "After coin `10`, `dp[10] += dp[0]` reaches `4`.",
        ],
      },
      algorithm: {
        steps: [
          "If `amount == 0`, return `1`.",
          "Allocate `dp[amount + 1]` filled with `0`, setting `dp[0] = 1`.",
          "For each `i` from `0` to `N - 1`: if `coins[i] <= amount`, loop `a` forward from `coins[i]` to `amount` and update `dp[a] = (dp[a] + dp[a - coins[i]]) % MOD`.",
          "Return `dp[amount]`.",
        ],
        pseudocode: `function count(coins, N, amount):
    dp = array(amount + 1, 0)
    dp[0] = 1
    for i from 0 to N - 1:
        for a from coins[i] to amount:
            dp[a] = (dp[a] + dp[a - coins[i]]) % MOD
    return dp[amount]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int count(vector<int>& coins, int N, int amount) {
        if (amount == 0) return 1;
        constexpr int MOD = 1000000007;
        vector<int> dp(amount + 1, 0);
        dp[0] = 1;

        for (int i = 0; i < N; ++i) {
            int c = coins[i];
            if (c <= amount) {
                for (int a = c; a <= amount; ++a) {
                    dp[a] = (dp[a] + dp[a - c]) % MOD;
                }
            }
        }
        return dp[amount];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int count(int[] coins, int N, int amount) {
        if (amount == 0) return 1;
        final int MOD = 1_000_000_007;
        int[] dp = new int[amount + 1];
        dp[0] = 1;

        for (int i = 0; i < N; i++) {
            int c = coins[i];
            if (c <= amount) {
                for (int a = c; a <= amount; a++) {
                    dp[a] = (dp[a] + dp[a - c]) % MOD;
                }
            }
        }
        return dp[amount];
    }
}`,
        lineByLineNotes: [
          "Taking modulo `10^9 + 7` at each step keeps every `dp[a]` within `[0, MOD - 1]`, preventing overflow for large combination counts.",
          "Using `i < N` respects the passed `N` parameter cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical coin-outer forward-amount 1D DP.",
      },
      complexity: {
        time: "O(N * amount)",
        space: "O(amount)",
        timeExplanation:
          "Runs `N` sweeps of up to `amount` additions (`<= 10^6` steps under constraints).",
        spaceExplanation: "Single integer array of size `amount + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Index-Ordered Unbounded Recursion",
          optimized: "1D Coin-Outer Forward-Sweep DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^amount)",
          optimized: "O(N * amount)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(amount)",
          optimized: "O(amount)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Clearly shows why canonical coin order avoids duplicates.",
          optimized: "Computes exact combination counts up to `N, amount <= 1000` in milliseconds.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup for even moderate amounts.",
          optimized: "Requires `amount` to fit as an array size.",
        },
      ],
      preferableReason:
        "Coin-outer forward DP eliminates duplicate permutations automatically while computing all combinations in `O(N * amount)` time and `O(amount)` space.",
      tradeoffNote:
        "Swapping the two loops (`amount` outer, `coin` inner) would count ordered permutations (like Combination Sum IV) rather than unordered combinations.",
    },
    takeaways: {
      keyConcept:
        "Looping over `coins` on the outside and `amount` forward on the inside counts unordered coin combinations with infinite coin supply.",
      algorithmicPattern: "Unbounded Combination Counting DP",
      commonMistakes: [
        "Putting `amount` in the outer loop and `coins` in the inner loop—this counts `2 + 4` and `4 + 2` as two separate ways!",
        "Iterating `amount` backward (`amount` down to `c`), which restricts each coin to at most 1 use.",
      ],
      edgeCases: [
        "`amount == 0`: there is `1` way (pick zero coins).",
        "No combination possible (e.g. `coins = [2], amount = 3`): returns `0` (not `-1`, unlike Minimum Coins).",
      ],
      interviewTips: [
        "Always contrast the two loop orderings (`coins` outer = combinations vs `amount` outer = permutations) when asked this classic DP question.",
        "Highlight modulo `10^9 + 7` since combination counts grow exponentially with `N` and `amount`.",
      ],
      relatedProblemIds: [
        "minimum-coins",
        "unbounded-knapsack",
        "count-subsets-with-sum-k",
      ],
    },
  },
  {
    id: "unbounded-knapsack",
    sequenceNumber: 412,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Unbounded knapsack",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/unbounded-knapsack",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/unbounded-knapsack",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given `N` item types with weights `wt` and values `val`, and a knapsack of maximum weight capacity `W`, determine the maximum total value achievable when an unlimited supply of each item type is available.",
      inputFormat:
        "Integer arrays `wt` and `val` of length `n`, item count `n`, and integer capacity `W`.",
      outputFormat:
        "Return a single integer equal to the maximum achievable value within capacity `W`.",
      constraints: [
        "1 <= N <= 500",
        "1 <= W <= 1000",
        "1 <= wt[i] <= 500",
        "1 <= val[i] <= 500",
      ],
      examples: [
        {
          input: "val = [5, 11, 13], wt = [2, 4, 6], W = 10",
          output: "27",
          explanation: "Take 2 copies of item 1 (wt=4, val=11) and 1 copy of item 0 (wt=2, val=5): weight 10, value 27.",
        },
        {
          input: "val = [10, 40, 50, 70], wt = [1, 3, 4, 5], W = 8",
          output: "110",
          explanation: "Take item 1 (wt=3, val=40) and item 3 (wt=5, val=70) for weight 8 and value 110.",
        },
      ],
      starterSignatureNote:
        "C++: `int unboundedKnapsack(vector<int>& wt, vector<int>& val, int n, int W)` | Java: `public int unboundedKnapsack(int[] wt, int[] val, int n, int W)`.",
    },
    bruteForce: {
      label: "Stay-at-Index Unbounded Recursion",
      intuition: {
        thinking:
          "Just like 0/1 Knapsack except taking item `idx` leaves us at `idx` so it can be chosen again.",
        coreIdea:
          "Define `solve(idx, remW)`: at `idx == 0`, pack as many copies of item `0` as fit (`(remW / wt[0]) * val[0]`). Otherwise return `max(solve(idx - 1, remW), val[idx] + solve(idx, remW - wt[idx]))` when `wt[idx] <= remW`.",
        whyItWorks:
          "Closed-form base case `(remW / wt[0]) * val[0]` directly packs optimal copies of item `0` while branching handles all combinations of items `1 .. n - 1`.",
      },
      visual: {
        title: "Unbounded Recursion on val=[5, 11, 13], wt=[2, 4, 6], W=10",
        caption: "Picking item 1 (wt=4, val=11) stays at idx=1 so it can be taken twice.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "u0", x: 210, y: 34, label: "i=2 (6,13), W=10", highlight: "accent" },
            { id: "u1", x: 105, y: 108, label: "i=2, W=4", sub: "pick 2 (+13)" },
            { id: "u2", x: 300, y: 108, label: "i=1 (4,11), W=10", sub: "skip 2", highlight: "success" },
            { id: "u3", x: 235, y: 184, label: "i=1, W=6 -> W=2", sub: "pick 1 twice (+22)", highlight: "success" },
            { id: "u4", x: 370, y: 184, label: "i=0, W=2 -> +5 = 27", highlight: "success" },
          ],
          edges: [
            { from: "u0", to: "u1", label: "pick 2" },
            { from: "u0", to: "u2", label: "skip 2", highlight: true },
            { from: "u2", to: "u3", label: "pick 1 x2", highlight: true },
            { from: "u3", to: "u4", label: "base i=0", highlight: true },
          ],
        },
        components: [
          {
            label: "Base Case (remW / wt[0]) * val[0]",
            desc: "Fills remaining weight using as many item-0 copies as fit in `O(1)`.",
          },
          {
            label: "Stay-at-Index Take",
            desc: "Re-entering `idx` permits arbitrarily many copies of item `idx`.",
          },
        ],
        walkthroughSteps: [
          "Skip item 2 (`wt=6, val=13`) to keep `W = 10` free for item 1.",
          "Pick item 1 twice (`+11 + 11 = +22`), reducing `remW` from `10` to `2`.",
          "Base `idx = 0` adds `(2 / 2) * 5 = 5`, reaching `27`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0 || W <= 0`, return `0`.",
          "In `solve(idx, remW)`: if `idx == 0`, return `(remW / wt[0]) * val[0]`.",
          "Compute `notTake = solve(idx - 1, remW)` and `take = (wt[idx] <= remW) ? val[idx] + solve(idx, remW - wt[idx]) : 0`.",
          "Return `max(notTake, take)` from `solve(n - 1, W)`.",
        ],
        pseudocode: `function solve(idx, remW, wt, val):
    if idx == 0:
        return (remW / wt[0]) * val[0]
    notTake = solve(idx - 1, remW, wt, val)
    take = val[idx] + solve(idx, remW - wt[idx], wt, val) if wt[idx] <= remW else 0
    return max(notTake, take)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int remW, const vector<int>& wt, const vector<int>& val) {
        if (idx == 0) {
            return (remW / wt[0]) * val[0];
        }
        int notTake = solve(idx - 1, remW, wt, val);
        int take = 0;
        if (wt[idx] <= remW) {
            take = val[idx] + solve(idx, remW - wt[idx], wt, val);
        }
        return max(notTake, take);
    }

public:
    int unboundedKnapsack(vector<int>& wt, vector<int>& val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        return solve(n - 1, W, wt, val);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int remW, int[] wt, int[] val) {
        if (idx == 0) {
            return (remW / wt[0]) * val[0];
        }
        int notTake = solve(idx - 1, remW, wt, val);
        int take = 0;
        if (wt[idx] <= remW) {
            take = val[idx] + solve(idx, remW - wt[idx], wt, val);
        }
        return Math.max(notTake, take);
    }

    public int unboundedKnapsack(int[] wt, int[] val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        return solve(n - 1, W, wt, val);
    }
}`,
        lineByLineNotes: [
          "Integer division `remW / wt[0]` automatically floors the number of copies of item `0`.",
          "With `wt[i] >= 1`, `remW - wt[idx]` strictly decreases on every `take` call, guaranteeing termination.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical stay-at-index unbounded knapsack recursion.",
      },
      complexity: {
        time: "O(2^W)",
        space: "O(W + N)",
        timeExplanation:
          "With unit weights, `remW` can decrement by `1` at every step, yielding exponential `O(2^W)` branches.",
        spaceExplanation: "Recursion stack depth reaches `O(W + N)`.",
      },
    },
    optimized: {
      label: "1D Forward-Capacity Unbounded Knapsack DP",
      intuition: {
        thinking:
          "Switching the inner capacity loop of 1D 0/1 Knapsack from backward (`W -> wt[i]`) to forward (`wt[i] -> W`) lets newly updated values `dp[w - wt[i]]` feed right back into larger capacities `w`, allowing unlimited copies of item `i`.",
        coreIdea:
          "Allocate `dp[0..W]` initialized to `0`. For each item `i = 0 .. n - 1`, iterate `w` forward from `wt[i]` to `W` updating `dp[w] = max(dp[w], val[i] + dp[w - wt[i]])`. Return `dp[W]`.",
        whyItWorks:
          "When evaluating `dp[w]` during item `i`'s sweep, `dp[w - wt[i]]` already represents the optimal packing using any number of copies of item `i` plus items `0 .. i - 1`.",
        bruteForceBottleneck:
          "Recomputes identical `(idx, remW)` states exponentially often.",
        eliminatedWork:
          "Computes each capacity `0..W` iteratively across `N` items in one 1D array.",
        techniqueUsed: "Unbounded Knapsack DP with 1D Forward-Capacity Sweep",
        comparisonWithBruteForce:
          "Reduces runtime from exponential `O(2^W)` to `O(N * W)` (`<= 5 * 10^5` ops) with `O(W)` space.",
      },
      visual: {
        title: "1D dp[0..10] Forward Sweep on val=[5,11,13], wt=[2,4,6], W=10",
        caption: "Forward sweep builds item 1 twice (dp[4]=11 -> dp[8]=22) and reaches dp[10] = 27.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["+item0 (2,5)", "+item1 (4,11)", "+item2 (6,13)"],
          colHeaders: ["w=2", "w=4", "w=6", "w=8", "w=10"],
          cells: [
            [{ value: "5" }, { value: "10" }, { value: "15" }, { value: "20" }, { value: "25" }],
            [{ value: "5" }, { value: "11", highlight: "accent" }, { value: "16" }, { value: "22", highlight: "accent" }, { value: "27", highlight: "success" }],
            [{ value: "5" }, { value: "11" }, { value: "16" }, { value: "22" }, { value: "27", highlight: "success" }],
          ],
          footnote: "At item1 (w=10): max(25, 11 + dp[6]) = 11 + 16 = 27.",
        },
        components: [
          {
            label: "Forward Loop (wt[i] -> W)",
            desc: "Allows `dp[w]` to build directly upon `dp[w - wt[i]]` from the same item `i`.",
          },
          {
            label: "Single-Array Compression",
            desc: "Uses only `O(W)` memory (`<= 1001` integers).",
          },
        ],
        walkthroughSteps: [
          "Item 0 `(2, 5)` fills `dp[2]=5, dp[4]=10, dp[6]=15, dp[8]=20, dp[10]=25`.",
          "Item 1 `(4, 11)` improves `dp[4]=11`, `dp[6]=16`, `dp[8]=22`, `dp[10]=27`.",
          "Item 2 `(6, 13)` makes no further improvement, so final answer is `dp[10] = 27`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0 || W <= 0`, return `0`.",
          "Initialize `dp[W + 1]` to `0`.",
          "For `i` from `0` to `n - 1`: if `wt[i] <= W`, iterate `w` forward from `wt[i]` to `W` setting `dp[w] = max(dp[w], val[i] + dp[w - wt[i]])`.",
          "Return `dp[W]`.",
        ],
        pseudocode: `function unboundedKnapsack(wt, val, n, W):
    dp = array(W + 1, 0)
    for i from 0 to n - 1:
        for w from wt[i] to W:
            dp[w] = max(dp[w], val[i] + dp[w - wt[i]])
    return dp[W]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int unboundedKnapsack(vector<int>& wt, vector<int>& val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        vector<int> dp(W + 1, 0);
        for (int i = 0; i < n; ++i) {
            if (wt[i] <= W) {
                for (int w = wt[i]; w <= W; ++w) {
                    dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
                }
            }
        }
        return dp[W];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int unboundedKnapsack(int[] wt, int[] val, int n, int W) {
        if (n <= 0 || W <= 0) return 0;
        int[] dp = new int[W + 1];
        for (int i = 0; i < n; i++) {
            if (wt[i] <= W) {
                for (int w = wt[i]; w <= W; w++) {
                    dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
                }
            }
        }
        return dp[W];
    }
}`,
        lineByLineNotes: [
          "Max achievable value is `W * max(val) <= 1000 * 500 = 5 * 10^5`, fitting safely in signed 32-bit `int`.",
          "Notice this differs from 0/1 Knapsack by literally a single line: `w` goes forward instead of backward.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 1D forward-capacity unbounded knapsack loop.",
      },
      complexity: {
        time: "O(N * W)",
        space: "O(W)",
        timeExplanation:
          "Runs `N <= 500` forward passes of length `<= W = 1000` (`<= 5 * 10^5` ops).",
        spaceExplanation: "Single integer array of length `W + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Stay-at-Index Unbounded Recursion",
          optimized: "1D Forward-Sweep Unbounded DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^W)",
          optimized: "O(N * W)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W + N)",
          optimized: "O(W)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple recursive transition directly encoding infinite item supply.",
          optimized: "Optimal pseudo-polynomial `O(N * W)` time and `O(W)` space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential runtime for even small capacities.",
          optimized: "Assumes integer capacity `W` is reasonably bounded.",
        },
      ],
      preferableReason:
        "1D forward-sweep DP computes optimal unbounded packings in `<= 5 * 10^5` steps using just 4 KB of memory.",
      tradeoffNote:
        "Note that `w` outer and `item` inner gives the exact same maximum value for Unbounded Knapsack (unlike Coin Change II counting!), because here we take `max` rather than `sum`.",
    },
    takeaways: {
      keyConcept:
        "Changing the 1D Knapsack capacity loop from backward to forward unlocks unlimited item reuse.",
      algorithmicPattern: "Unbounded Knapsack DP",
      commonMistakes: [
        "Looping `w` backward (`W` down to `wt[i]`), which limits every item to 1 copy (0/1 Knapsack).",
        "Greedily filling the knapsack with the highest `val[i] / wt[i]` ratio item—counterexample: `wt=[3, 4], val=[4, 5], W=7` or `wt=[4, 5], val=[5, 7], W=8` (4+4=10 vs 5->7).",
      ],
      edgeCases: [
        "All `wt[i] > W`: loop skips every item and returns `0`.",
        "One small item `wt[0] = 1` with high ratio vs larger exact-fit item: DP handles remaining capacity cleanly.",
      ],
      interviewTips: [
        "Explain why `val/wt` greedy fails for integer weights using `wt=[4, 5], val=[5, 7], W=8` (greedy takes one `5`-weight item leaving `3` wasted capacity for value `7`, whereas `4 + 4` gives `10`).",
        "Connect Rod Cutting (`#413`) directly as an instance of Unbounded Knapsack with `wt[i] = i + 1` and `W = N`.",
      ],
      relatedProblemIds: [
        "0-and-1-knapsack",
        "rod-cutting-problem",
        "minimum-coins",
      ],
    },
  },
  {
    id: "rod-cutting-problem",
    sequenceNumber: 413,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--dp-on-subsequences",
    topicTitle: "DP on subsequences",
    title: "Rod cutting problem",
    difficulty: "Pro",
    topicTags: ["Dynamic Programming", "Arrays"],
    patternTags: ["Knapsack / Subset DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rod-cutting-problem",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/rod-cutting-problem",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a rod of length `N` inches and a 0-indexed array `price` of length `N` where `price[i]` represents the selling price of a rod piece of length `i + 1` inches, determine the maximum total value obtainable by cutting the rod into integer-length pieces (or leaving it uncut) and selling them.",
      inputFormat:
        "An integer array `price` of length `n` and the rod length `n`.",
      outputFormat:
        "Return a single integer equal to the maximum revenue achievable by cutting and selling the rod.",
      constraints: [
        "1 <= N <= 1000",
        "1 <= price[i] <= 10^5",
      ],
      examples: [
        {
          input: "price = [1, 6, 8, 9, 10, 19, 7, 20], N = 8",
          output: "25",
          explanation: "Cut into pieces of lengths 2 and 6 for total revenue 6 + 19 = 25.",
        },
        {
          input: "price = [1, 5, 8, 9], N = 4",
          output: "10",
          explanation: "Cut into two pieces of length 2 each for total revenue 5 + 5 = 10.",
        },
      ],
      starterSignatureNote:
        "C++: `int rodCutting(vector<int> price, int n)` | Java: `public int RodCutting(int price[], int n)` (note capitalized `RodCutting` in Java!).",
    },
    bruteForce: {
      label: "Recursive Cut-Length Selection (Unbounded Knapsack Form)",
      intuition: {
        thinking:
          "A rod of length `N` is identical to a knapsack of capacity `N` where piece length `L = idx + 1` has weight `L` and value `price[idx]`, with unlimited supply of every length.",
        coreIdea:
          "Define `solve(idx, remLen)` from `idx = n - 1` down to `0`: at `idx == 0` (piece length `1`), return `remLen * price[0]`. Otherwise take `max(solve(idx - 1, remLen), price[idx] + solve(idx, remLen - (idx + 1)))` when `idx + 1 <= remLen`.",
        whyItWorks:
          "Explores every integer partition of `N` into piece lengths `{1 .. N}` in canonical order.",
      },
      visual: {
        title: "Rod Cutting Tree on price = [1, 5, 8, 9], N = 4",
        caption: "Cutting two pieces of length 2 (price 5 each) outperforms uncut length 4 (price 9).",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "r0", x: 210, y: 34, label: "idx=3 (len=4, p=9), rem=4", highlight: "accent" },
            { id: "r1", x: 95, y: 108, label: "rem=0 -> 9", sub: "uncut len 4" },
            { id: "r2", x: 295, y: 108, label: "idx=1 (len=2, p=5), rem=4", sub: "skip 4 & 3", highlight: "success" },
            { id: "r3", x: 225, y: 184, label: "len 2 + len 2 -> 10", sub: "5 + 5 = 10", highlight: "success" },
            { id: "r4", x: 365, y: 184, label: "len 3 + len 1 -> 9", sub: "8 + 1 = 9", highlight: "warn" },
          ],
          edges: [
            { from: "r0", to: "r1", label: "cut 4" },
            { from: "r0", to: "r2", label: "skip 4,3", highlight: true },
            { from: "r2", to: "r3", label: "cut 2 x2", highlight: true },
            { from: "r0", to: "r4", label: "cut 3+1" },
          ],
        },
        components: [
          {
            label: "1-Indexed Length Mapping",
            desc: "Index `idx` corresponds to piece length `idx + 1` with price `price[idx]`.",
          },
          {
            label: "Unit-Piece Base Case",
            desc: "At `idx == 0` (length `1`), `remLen` unit pieces yield `remLen * price[0]`.",
          },
        ],
        walkthroughSteps: [
          "Compare uncut length 4 (`9`) vs cutting smaller pieces.",
          "Taking `len = 3` (`8`) + `len = 1` (`1`) yields `9`.",
          "Taking `len = 2` (`5`) twice yields `10`, the optimal revenue.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0`, return `0`.",
          "Define `solve(idx, remLen)`: if `idx == 0`, return `remLen * price[0]`.",
          "Compute `notCut = solve(idx - 1, remLen)` and `cut = (idx + 1 <= remLen) ? price[idx] + solve(idx, remLen - (idx + 1)) : 0`.",
          "Return `max(notCut, cut)` starting from `solve(n - 1, n)`.",
        ],
        pseudocode: `function solve(idx, remLen, price):
    if idx == 0:
        return remLen * price[0]
    notCut = solve(idx - 1, remLen, price)
    cut = price[idx] + solve(idx, remLen - (idx + 1), price) if idx + 1 <= remLen else 0
    return max(notCut, cut)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int remLen, const vector<int>& price) {
        if (idx == 0) {
            return remLen * price[0];
        }
        int notCut = solve(idx - 1, remLen, price);
        int cut = 0;
        int rodLen = idx + 1;
        if (rodLen <= remLen) {
            cut = price[idx] + solve(idx, remLen - rodLen, price);
        }
        return max(notCut, cut);
    }

public:
    int rodCutting(vector<int> price, int n) {
        if (n <= 0) return 0;
        return solve(n - 1, n, price);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int remLen, int[] price) {
        if (idx == 0) {
            return remLen * price[0];
        }
        int notCut = solve(idx - 1, remLen, price);
        int cut = 0;
        int rodLen = idx + 1;
        if (rodLen <= remLen) {
            cut = price[idx] + solve(idx, remLen - rodLen, price);
        }
        return Math.max(notCut, cut);
    }

    public int RodCutting(int price[], int n) {
        if (n <= 0) return 0;
        return solve(n - 1, n, price);
    }
}`,
        lineByLineNotes: [
          "Java starter signature uses capitalized `RodCutting(int price[], int n)` while C++ uses `rodCutting(vector<int> price, int n)`.",
          "Piece length is `idx + 1` because `price` is 0-indexed while piece lengths are 1-indexed.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical unbounded-cut recursion from `n - 1` down to `0`.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Explores up to `2^N` cut compositions of rod length `N`.",
        spaceExplanation: "Call stack depth reaches `O(N)`.",
      },
    },
    optimized: {
      label: "1D Bottom-Up Rod Length DP",
      intuition: {
        thinking:
          "For every rod length `len` from `1` to `N`, cutting a first piece of length `piece` (`1 <= piece <= len`) leaves a smaller rod of length `len - piece` whose optimal revenue `dp[len - piece]` is already computed.",
        coreIdea:
          "Allocate `dp[0..n]` initialized to `0`. For each piece length `piece` from `1` to `n`, iterate total rod length `len` forward from `piece` to `n` updating `dp[len] = max(dp[len], price[piece - 1] + dp[len - piece])`. Return `dp[n]`.",
        whyItWorks:
          "Directly instantiates 1D Unbounded Knapsack with `wt[i] = i + 1`, `val[i] = price[i]`, and `W = n`, solving all sub-lengths `1..n` once in `O(N^2)` time.",
        bruteForceBottleneck:
          "Recomputes optimal revenue for the same remaining rod lengths exponentially often.",
        eliminatedWork:
          "Stores each sub-length `1..N` in a single 1D DP array of size `N + 1`.",
        techniqueUsed: "1D Unbounded Knapsack / Length-Partition DP",
        comparisonWithBruteForce:
          "Improves time from `O(2^N)` to `O(N^2)` (`<= 5 * 10^5` updates) while keeping `O(N)` space.",
      },
      visual: {
        title: "1D dp[0..8] Revenue Table on price = [1, 6, 8, 9, 10, 19, 7, 20]",
        caption: "Optimal cuts combine dp[2]=6 and price[5]=19 to reach dp[8] = 25.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0" },
            { index: "1", value: "1" },
            { index: "2", value: "6", highlight: "accent" },
            { index: "3", value: "8" },
            { index: "4", value: "12" },
            { index: "5", value: "14" },
            { index: "6", value: "19", highlight: "accent" },
            { index: "7", value: "20" },
            { index: "8", value: "25", highlight: "success" },
          ],
          pointers: [
            { label: "len=2 (6)", cellIndex: 2, color: "accent" },
            { label: "len=6 (19)", cellIndex: 6, color: "accent" },
            { label: "dp[8]=25", cellIndex: 8, color: "success" },
          ],
        },
        components: [
          {
            label: "dp[len] Array",
            desc: "Holds maximum achievable revenue for a rod of length `len`.",
          },
          {
            label: "Piece-Length Sweep",
            desc: "Tests adding piece `piece` (`price[piece - 1]`) onto optimal sub-rod `dp[len - piece]`.",
          },
        ],
        walkthroughSteps: [
          "Compute `dp[1]=1`, `dp[2]=6`, `dp[3]=8`, `dp[4]=12` (`6+6`), `dp[5]=14` (`8+6`).",
          "Piece length `6` sets `dp[6]=19`, `dp[7]=20` (`19+1`), and `dp[8]=max(24, 19+dp[2])=25`.",
          "Pieces `7` and `8` (`7` and `20`) do not beat `25`, returning `25`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n <= 0`, return `0`.",
          "Allocate `dp[n + 1]` initialized to `0`.",
          "For `piece` from `1` to `n`: iterate `len` forward from `piece` to `n`, updating `dp[len] = max(dp[len], price[piece - 1] + dp[len - piece])`.",
          "Return `dp[n]`.",
        ],
        pseudocode: `function rodCutting(price, n):
    dp = array(n + 1, 0)
    for piece from 1 to n:
        for len from piece to n:
            dp[len] = max(dp[len], price[piece - 1] + dp[len - piece])
    return dp[n]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int rodCutting(vector<int> price, int n) {
        if (n <= 0) return 0;
        vector<int> dp(n + 1, 0);
        for (int piece = 1; piece <= n; ++piece) {
            int val = price[piece - 1];
            for (int len = piece; len <= n; ++len) {
                dp[len] = max(dp[len], val + dp[len - piece]);
            }
        }
        return dp[n];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int RodCutting(int price[], int n) {
        if (n <= 0) return 0;
        int[] dp = new int[n + 1];
        for (int piece = 1; piece <= n; piece++) {
            int val = price[piece - 1];
            for (int len = piece; len <= n; len++) {
                dp[len] = Math.max(dp[len], val + dp[len - piece]);
            }
        }
        return dp[n];
    }
}`,
        lineByLineNotes: [
          "Max revenue is bounded by `N * max(price) <= 1000 * 10^5 = 10^8`, which fits comfortably inside 32-bit signed `int`.",
          "Leaving the rod uncut is naturally covered by `piece = n`, comparing `price[n - 1] + dp[0]`.",
        ],
        equivalenceNote:
          "Both C++ (`rodCutting`) and Java (`RodCutting`) run the identical `O(N^2)` 1D DP.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Double loop executes `N * (N + 1) / 2` transitions (`~5 * 10^5` steps for `N = 1000`).",
        spaceExplanation: "Single array `dp` of length `N + 1`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unbounded Cut Recursion",
          optimized: "1D Bottom-Up Length DP",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Mirrors recursive cut-or-skip decisions directly.",
          optimized: "Polynomial `O(N^2)` runtime effortlessly solves `N = 1000` in ~1 ms.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential blowup once `N > 25`.",
          optimized: "Quadratic in `N` (optimal without special convexity assumptions on `price`).",
        },
      ],
      preferableReason:
        "1D forward DP solves `N <= 1000` in ~5 * 10^5 operations using only `O(N)` auxiliary space.",
      tradeoffNote:
        "You can reconstruct the exact cut lengths in `O(N)` extra space by recording `bestCut[len] = piece` whenever `dp[len]` improves.",
    },
    takeaways: {
      keyConcept:
        "Rod Cutting is Unbounded Knapsack in disguise: capacity `W = N`, weights `1 .. N`, values `price[0 .. N - 1]`.",
      algorithmicPattern: "Unbounded Knapsack / Length DP",
      commonMistakes: [
        "Off-by-one indexing between 1-based piece length `piece` and 0-based `price[piece - 1]`.",
        "Always picking the highest price-per-inch piece greedily—fails whenever two smaller pieces combine cleanly vs leaving an awkward remainder.",
      ],
      edgeCases: [
        "`N == 1`: no cuts possible, returns `price[0]`.",
        "Leaving the rod completely uncut is optimal when `price[N - 1]` exceeds every partitioned sum.",
      ],
      interviewTips: [
        "State explicitly that Rod Cutting maps 1-to-1 to Unbounded Knapsack (`#412`).",
        "Offer to maintain a `cutChoice[len]` array if the interviewer asks to print the actual cut lengths.",
      ],
      relatedProblemIds: [
        "unbounded-knapsack",
        "0-and-1-knapsack",
        "coin-change-ii",
      ],
    },
  },
  {
    id: "longest-increasing-subsequence",
    sequenceNumber: 414,
    moduleOrder: 17,
    moduleSlug: "dynamic-programming",
    moduleTitle: "Dynamic Programming",
    topicId: "dynamic-programming--lis-dp",
    topicTitle: "LIS",
    title: "Longest Increasing Subsequence",
    difficulty: "Core",
    topicTags: ["Dynamic Programming", "Arrays", "Binary Search"],
    patternTags: ["LIS / Sequence DP", "Lower Bound / Upper Bound"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-increasing-subsequence",
      leetcodeUrl: "https://leetcode.com/problems/longest-increasing-subsequence/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-increasing-subsequence",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, return the length of the longest strictly increasing subsequence. A subsequence preserves the relative order of elements from `nums` after deleting zero or more elements, and strict increase requires every chosen element to be strictly greater than the preceding one.",
      inputFormat:
        "An integer array `nums` of length `n` (may contain negative numbers and duplicates).",
      outputFormat:
        "Return an integer equal to the maximum length of a strictly increasing subsequence in `nums`.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^6 <= nums[i] <= 10^6",
      ],
      examples: [
        {
          input: "nums = [10, 9, 2, 5, 3, 7, 101, 18]",
          output: "4",
          explanation: "One longest strictly increasing subsequence is [2, 3, 7, 101] of length 4.",
        },
        {
          input: "nums = [0, 1, 0, 3, 2, 3]",
          output: "4",
          explanation: "The longest strictly increasing subsequence is [0, 1, 2, 3] of length 4.",
        },
      ],
      starterSignatureNote:
        "C++: `int LIS(vector<int>& nums)` | Java: `public int LIS(int[] nums)`.",
    },
    bruteForce: {
      label: "Include / Exclude Subsequence Recursion with Previous Index",
      intuition: {
        thinking:
          "Whether `nums[idx]` can extend the current increasing subsequence depends only on the index `prevIdx` of the last element included so far (`-1` if none yet).",
        coreIdea:
          "Define `solve(idx, prevIdx)`: at `idx == n`, return `0`. Otherwise compute `skip = solve(idx + 1, prevIdx)` and, if `prevIdx == -1 || nums[idx] > nums[prevIdx]`, `take = 1 + solve(idx + 1, idx)`. Return `max(skip, take)`.",
        whyItWorks:
          "Explores every valid strictly increasing subsequence by tracking the most recent accepted value.",
      },
      visual: {
        title: "LIS Decision Tree on [10, 9, 2, 5, 3, 7, 101, 18]",
        caption: "Skipping 10 and 9 then picking 2 < 3 < 7 < 101 produces length 4.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 220,
          nodes: [
            { id: "l0", x: 210, y: 34, label: "i=0 (10), prev=-1", highlight: "accent" },
            { id: "l1", x: 110, y: 108, label: "i=2 (2), prev=10", sub: "picked 10 (max 2)" },
            { id: "l2", x: 310, y: 108, label: "i=2 (2), prev=-1", sub: "skipped 10,9", highlight: "success" },
            { id: "l3", x: 230, y: 184, label: "2 -> 5 -> 7 -> 101 (4)", highlight: "success" },
            { id: "l4", x: 370, y: 184, label: "2 -> 3 -> 7 -> 18 (4)", highlight: "success" },
          ],
          edges: [
            { from: "l0", to: "l1", label: "pick 10" },
            { from: "l0", to: "l2", label: "skip 10,9", highlight: true },
            { from: "l2", to: "l3", label: "2,5,7,101", highlight: true },
            { from: "l2", to: "l4", label: "2,3,7,18", highlight: true },
          ],
        },
        components: [
          {
            label: "prevIdx Guard",
            desc: "Enforces strict inequality `nums[idx] > nums[prevIdx]` whenever a prior element exists.",
          },
          {
            label: "Dual Optimal Paths",
            desc: "Both `[2, 5, 7, 101]` and `[2, 3, 7, 18]` yield maximum length `4`.",
          },
        ],
        walkthroughSteps: [
          "Skip `10` and `9` so `prevIdx = -1` remains open for smaller values.",
          "Pick `2`, then branch between `5` or `3`, continuing to `7` and `101`/`18`.",
          "Returns maximum length `4`.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty, return `0`.",
          "Define `solve(idx, prevIdx)`: if `idx == n`, return `0`.",
          "Compute `best = solve(idx + 1, prevIdx)`.",
          "If `prevIdx == -1 || nums[idx] > nums[prevIdx]`, update `best = max(best, 1 + solve(idx + 1, idx))`. Return `best` from `solve(0, -1)`.",
        ],
        pseudocode: `function solve(idx, prevIdx, nums):
    if idx == length(nums): return 0
    best = solve(idx + 1, prevIdx, nums)
    if prevIdx == -1 or nums[idx] > nums[prevIdx]:
        best = max(best, 1 + solve(idx + 1, idx, nums))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int solve(int idx, int prevIdx, const vector<int>& nums) {
        if (idx == static_cast<int>(nums.size())) {
            return 0;
        }
        int best = solve(idx + 1, prevIdx, nums);
        if (prevIdx == -1 || nums[idx] > nums[prevIdx]) {
            best = max(best, 1 + solve(idx + 1, idx, nums));
        }
        return best;
    }

public:
    int LIS(vector<int>& nums) {
        return solve(0, -1, nums);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int solve(int idx, int prevIdx, int[] nums) {
        if (idx == nums.length) {
            return 0;
        }
        int best = solve(idx + 1, prevIdx, nums);
        if (prevIdx == -1 || nums[idx] > nums[prevIdx]) {
            best = Math.max(best, 1 + solve(idx + 1, idx, nums));
        }
        return best;
    }

    public int LIS(int[] nums) {
        return solve(0, -1, nums);
    }
}`,
        lineByLineNotes: [
          "Storing `prevIdx` instead of `prevVal` avoids any sentinel collision with `-10^6 <= nums[i] <= 10^6`.",
          "Strict `>` ensures duplicate values (like `[7, 7, 7]`) yield length `1`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical `(idx, prevIdx)` subsequence recursion.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "On a strictly increasing array, every element branches into take and skip, generating `2^N` calls.",
        spaceExplanation: "Call stack depth reaches `N`.",
      },
    },
    optimized: {
      label: "Patience Sorting with Binary Search (O(N log N) Tails Array)",
      intuition: {
        thinking:
          "Because `nums.length` can reach `10^5`, even `O(N^2)` DP will time out. Instead of tracking DP values for every index, maintain `tails[len - 1]` = the smallest possible ending value of any strictly increasing subsequence of length `len` seen so far.",
        coreIdea:
          "Initialize an empty array `tails`. For each `x` in `nums`: if `tails` is empty or `x > tails.back()`, append `x`. Otherwise find the first index `pos` with `tails[pos] >= x` (`lower_bound`) and overwrite `tails[pos] = x`. Return `tails.size()`.",
        whyItWorks:
          "`tails` remains strictly increasing by invariant: replacing `tails[pos]` with a smaller or equal `x` strictly improves (lowers) the threshold needed to extend a subsequence of length `pos + 1` later, without altering the current maximum achievable length `tails.size()`.",
        bruteForceBottleneck:
          "Explores `2^N` subsequences recursively (and even `O(N^2)` tabular DP fails when `N = 10^5`).",
        eliminatedWork:
          "Maintains only the minimum tail per achievable length and locates the replacement slot in `O(log N)` via binary search.",
        techniqueUsed: "Greedy Tails Array + Binary Search (Lower Bound / Patience Sorting)",
        comparisonWithBruteForce:
          "Drops runtime from `O(2^N)` (and `O(N^2)` DP) down to `O(N log N)` using `O(N)` space.",
      },
      visual: {
        title: "Patience Tails Evolution on [10, 9, 2, 5, 3, 7, 101, 18]",
        caption: "Each lower_bound replacement tightens tails[pos] while tails.length gives final LIS = 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "After 10 -> 9 -> 2",
              cells: [{ label: "[2]", highlight: "accent" }],
              statusNote: "9 replaces 10, then 2 replaces 9",
            },
            {
              stepTitle: "After 5 -> 3",
              cells: [
                { label: "2" },
                { label: "3", highlight: "accent" },
              ],
              statusNote: "5 appends; 3 replaces 5 via lower_bound",
            },
            {
              stepTitle: "After 7 -> 101",
              cells: [
                { label: "2" },
                { label: "3" },
                { label: "7" },
                { label: "101", highlight: "success" },
              ],
            },
            {
              stepTitle: "After 18 (Final)",
              cells: [
                { label: "2" },
                { label: "3" },
                { label: "7" },
                { label: "18", highlight: "success" },
              ],
              statusNote: "18 replaces 101; length stays 4",
            },
          ],
        },
        components: [
          {
            label: "tails Array Invariant",
            desc: "Always sorted strictly ascending; `tails.size()` equals the LIS length seen so far.",
          },
          {
            label: "lower_bound (>= x)",
            desc: "Replacing the first entry `>= x` enforces strict increase even when duplicates appear.",
          },
        ],
        walkthroughSteps: [
          "`10`, `9`, `2` each replace `tails[0]`, leaving `tails = [2]`.",
          "`5` appends (`[2, 5]`), then `3` replaces `5` (`[2, 3]`), then `7` and `101` append (`[2, 3, 7, 101]`).",
          "`18` replaces `101` (`[2, 3, 7, 18]`), giving final answer `tails.size() = 4`.",
        ],
      },
      algorithm: {
        steps: [
          "If `nums` is empty, return `0`.",
          "Initialize an empty list/vector `tails`.",
          "For each `x` in `nums`: binary-search `tails` for the smallest index `lo` where `tails[lo] >= x` (`lower_bound`).",
          "If `lo == tails.size()`, push `x` onto `tails`; otherwise set `tails[lo] = x`. Return `tails.size()`.",
        ],
        pseudocode: `function LIS(nums):
    tails = []
    for x in nums:
        lo = 0; hi = length(tails)
        while lo < hi:
            mid = lo + (hi - lo) / 2
            if tails[mid] < x: lo = mid + 1
            else: hi = mid
        if lo == length(tails): tails.append(x)
        else: tails[lo] = x
    return length(tails)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int LIS(vector<int>& nums) {
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) {
                tails.push_back(x);
            } else {
                *it = x;
            }
        }
        return static_cast<int>(tails.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    public int LIS(int[] nums) {
        int[] tails = new int[nums.length];
        int len = 0;
        for (int x : nums) {
            int lo = 0, hi = len;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] < x) {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            tails[lo] = x;
            if (lo == len) {
                len++;
            }
        }
        return len;
    }
}`,
        lineByLineNotes: [
          "`lower_bound` (`tails[mid] < x` advances `lo`) replaces an equal element `tails[lo] == x`, guaranteeing strictly increasing subsequences.",
          "Note that `tails` records optimal lengths—its final contents are not necessarily a valid subsequence (e.g., `[1, 5, 2]` gives `tails = [1, 2]`, while `[2, 5, 1]` gives `[1, 5]`!).",
        ],
        equivalenceNote:
          "Both C++ (`std::lower_bound`) and Java (explicit `lo/hi` binary search) compute the identical `tails` array and return its length.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Processes each of `N <= 10^5` numbers with one `O(log N)` binary search.",
        spaceExplanation:
          "Stores at most `N` elements in `tails` (specifically `O(LIS)` space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unmemoized (idx, prevIdx) Recursion",
          optimized: "Patience Sorting Tails Array + Binary Search",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(2^N)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors subsequence inclusion decisions.",
          optimized: "Passes `N = 10^5` constraints cleanly; beats both `O(2^N)` and `O(N^2)` DP.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponential runtime on even `N = 30`.",
          optimized: "`tails` alone gives only the length; reconstructing the actual LIS requires tracking parent pointers.",
        },
      ],
      preferableReason:
        "Because `nums.length <= 10^5`, `O(N log N)` patience sorting with `lower_bound` is essential (`O(N^2)` DP at `10^10` ops would TLE).",
      tradeoffNote:
        "If you need to print an actual LIS (`#415`) or solve extensions like Number of LIS (`#419`), either keep predecessor links alongside `tails` or fall back to `O(N^2)` DP / Fenwick Tree.",
    },
    takeaways: {
      keyConcept:
        "Maintaining `tails[k]` = smallest tail of any length-`(k + 1)` LIS keeps `tails` sorted so binary search finds the update slot in `O(log N)`.",
      algorithmicPattern: "Patience Sorting + Lower Bound Binary Search",
      commonMistakes: [
        "Using `upper_bound` (`<= x`) instead of `lower_bound` (`< x`), which allows equal elements (non-decreasing instead of strictly increasing) so `[7, 7, 7]` wrongly returns `3`.",
        "Assuming the `tails` array itself is the actual LIS—on `[2, 5, 1]`, `tails` ends as `[1, 5]`, which is not a valid subsequence!",
      ],
      edgeCases: [
        "All identical elements `[7, 7, 7, 7]`: every `7` replaces `tails[0]`, returning `1`.",
        "Negative values `[-5, -2, -10, 0]`: `lower_bound` comparisons work identically regardless of sign.",
      ],
      interviewTips: [
        "Walk through the progression: `O(2^N)` recursion -> `O(N^2)` `dp[i]` tabulation -> `O(N log N)` `tails` + binary search.",
        "Explicitly warn the interviewer that `tails` computes the length only, and sketch how `prevIndex[i]` + `tailIndices[k]` reconstructs the sequence in `O(N log N)`.",
      ],
      relatedProblemIds: [
        "print-longest-increasing-subsequence",
        "largest-divisible-subset",
        "number-of-longest-increasing-subsequences",
      ],
    },
  },
];

