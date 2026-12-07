import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_05: DSACodingProblem[] = [
  {
    id: "rearrange-array-elements-by-sign",
    sequenceNumber: 81,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Rearrange array elements by sign",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rearrange-array-elements-by-sign",
      leetcodeUrl: "https://leetcode.com/problems/rearrange-array-elements-by-sign/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/rearrange-array-elements-by-sign",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an even-length integer array `nums` containing an equal count of positive (`> 0`) and negative (`< 0`) integers, return a new array where adjacent elements always have opposite signs, the output begins with a positive integer, and the relative order among positive elements and among negative elements is preserved.",
      inputFormat:
        "An integer array `nums` of even length `n` with `n / 2` positive integers and `n / 2` negative integers.",
      outputFormat:
        "Return an integer array of length `n` with alternating signs starting positive (`+`, `-`, `+`, `-`, ...) while maintaining relative order within each sign group.",
      constraints: [
        "2 <= nums.length <= 10^5",
        "1 <= |nums[i]| <= 10^4",
        "nums.length is an even integer",
        "Count of positive integers equals count of negative integers",
      ],
      examples: [
        {
          input: "nums = [2, 4, 5, -1, -3, -4]",
          output: "[2, -1, 4, -3, 5, -4]",
          explanation:
            "Positives appear in original order [2, 4, 5] at even indices and negatives [-1, -3, -4] at odd indices.",
        },
        {
          input: "nums = [1, -1, -3, -4, 2, 3]",
          output: "[1, -1, 2, -3, 3, -4]",
          explanation:
            "Positives [1, 2, 3] and negatives [-1, -3, -4] retain their relative order while alternating signs from index 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> rearrangeArray(vector<int>& nums)` | Java: `public int[] rearrangeArray(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Two-Pass Split into Positive and Negative Buffers",
      intuition: {
        thinking:
          "Since positives and negatives must keep their original relative ordering, why not collect all positives into one list and all negatives into another first, then interleave them pair by pair?",
        coreIdea:
          "Scan `nums` once to append `x > 0` into `pos[]` and `x < 0` into `neg[]`. In a second pass over `i = 0 .. n/2 - 1`, place `pos[i]` at `ans[2 * i]` and `neg[i]` at `ans[2 * i + 1]`.",
        whyItWorks:
          "Appending left-to-right preserves the exact relative order within `pos[]` and `neg[]`, and assigning `2 * i` and `2 * i + 1` enforces alternating positive-negative placement starting at index `0`.",
      },
      visual: {
        title: "Two-Pass Split & Interleave on nums = [2, 4, 5, -1, -3, -4]",
        caption: "Pass 1 splits into pos[] and neg[] buffers; Pass 2 merges them at even and odd slots.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Input Array",
              statusNote: "n = 6 (3 positives, 3 negatives)",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
                { label: "-1", highlight: "warn" },
                { label: "-3", highlight: "warn" },
                { label: "-4", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pass 1: Split Buffers",
              statusNote: "pos = [2, 4, 5], neg = [-1, -3, -4]",
              cells: [
                { label: "pos: 2, 4, 5", highlight: "accent" },
                { label: "neg: -1, -3, -4", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Pass 2: Interleave",
              statusNote: "ans[2*i] = pos[i], ans[2*i+1] = neg[i]",
              cells: [
                { label: "2", highlight: "success" },
                { label: "-1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "-3", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "-4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "pos[] & neg[] Buffers", desc: "Two n/2-sized auxiliary arrays storing separated sign groups." },
          { label: "Interleave Loop", desc: "Copies pos[i] to even positions 2*i and neg[i] to odd positions 2*i+1." },
        ],
        walkthroughSteps: [
          "Pass 1 scans all 6 elements, filling pos = [2, 4, 5] and neg = [-1, -3, -4].",
          "Pass 2 iterates i = 0, 1, 2 to write pairs (2, -1), (4, -3), and (5, -4) into ans.",
          "Returns [2, -1, 4, -3, 5, -4] after two full linear passes and extra buffer allocations.",
        ],
      },
      algorithm: {
        steps: [
          "Create empty buffers `pos` and `neg` (each growing to size `n / 2`).",
          "Iterate `x` in `nums`: if `x > 0`, append to `pos`; else append to `neg`.",
          "Allocate `ans` of size `n` and loop `i` from `0` to `n / 2 - 1`, setting `ans[2 * i] = pos[i]` and `ans[2 * i + 1] = neg[i]`.",
          "Return `ans`.",
        ],
        pseudocode: `function rearrangeArrayBrute(nums):
    n = length(nums)
    pos = [], neg = []
    for x in nums:
        if x > 0: pos.append(x)
        else: neg.append(x)
    ans = array of size n
    for i = 0 to n/2 - 1:
        ans[2 * i] = pos[i]
        ans[2 * i + 1] = neg[i]
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> rearrangeArray(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> pos;
        vector<int> neg;
        pos.reserve(n / 2);
        neg.reserve(n / 2);

        // Pass 1: separate positives and negatives while keeping order
        for (int x : nums) {
            if (x > 0) {
                pos.push_back(x);
            } else {
                neg.push_back(x);
            }
        }

        // Pass 2: interleave pos[i] at even indices and neg[i] at odd indices
        vector<int> ans(n);
        for (int i = 0; i < n / 2; ++i) {
            ans[2 * i] = pos[i];
            ans[2 * i + 1] = neg[i];
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] rearrangeArray(int[] nums) {
        int n = nums.length;
        int[] pos = new int[n / 2];
        int[] neg = new int[n / 2];
        int p = 0, q = 0;

        // Pass 1: separate positives and negatives while keeping order
        for (int x : nums) {
            if (x > 0) {
                pos[p++] = x;
            } else {
                neg[q++] = x;
            }
        }

        // Pass 2: interleave pos[i] at even indices and neg[i] at odd indices
        int[] ans = new int[n];
        for (int i = 0; i < n / 2; i++) {
            ans[2 * i] = pos[i];
            ans[2 * i + 1] = neg[i];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Reserving or pre-sizing `pos` and `neg` to `n / 2` relies on the guarantee of equal positive and negative counts.",
          "Two separate passes read/write `2N` elements and hold `N` extra elements in `pos` and `neg` alongside `ans`.",
        ],
        equivalenceNote:
          "C++ (`vector<int>`) and Java (`int[]`) both partition into `n/2` positive and negative arrays before interleaving into `ans`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Requires two passes (`N` steps to split + `N / 2` iterations to interleave), i.e. `O(2N) = O(N)`.",
        spaceExplanation:
          "Allocates `n / 2 + n / 2 = n` auxiliary memory for `pos` and `neg` buffers in addition to the `n`-element output array.",
      },
    },
    optimized: {
      label: "Single-Pass Two-Pointer Direct Placement",
      intuition: {
        thinking:
          "Every positive integer ends up at an even index (`0, 2, 4, ...`) and every negative integer ends up at an odd index (`1, 3, 5, ...`). So why buffer them in `pos[]` and `neg[]` at all?",
        bruteForceBottleneck:
          "The two-pass approach allocates `O(N)` intermediate arrays (`pos` and `neg`) and traverses the data twice before producing `ans`.",
        coreIdea:
          "Maintain two write cursors directly into `ans`: `posIdx = 0` for positive numbers and `negIdx = 1` for negative numbers. In a single scan through `nums`, write each positive to `ans[posIdx]` (`posIdx += 2`) and each negative to `ans[negIdx]` (`negIdx += 2`).",
        eliminatedWork:
          "Eliminates both intermediate `pos` and `neg` arrays (`O(N)` auxiliary buffer space) and removes the entire second interleaving pass.",
        techniqueUsed: "Single-Pass Dual Write-Index Placement",
        whyItWorks:
          "Because `posIdx` increments strictly by `2` starting from `0`, consecutive positives land in increasing even slots `(0, 2, 4, ...)`, preserving relative order; similarly, `negIdx` starting at `1` fills odd slots `(1, 3, 5, ...)` in exact input order.",
        comparisonWithBruteForce:
          "Cuts memory traffic in half (1 pass instead of 2) and drops auxiliary scratch memory beyond the output array from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "Single-Pass Direct Placement on nums = [2, 4, 5, -1, -3, -4]",
        caption: "posIdx (0 -> 2 -> 4) writes even slots; negIdx (1 -> 3 -> 5) writes odd slots in one pass.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", address: "posIdx=0", highlight: "success" },
            { index: "1", value: "-1", address: "negIdx=1", highlight: "accent" },
            { index: "2", value: "4", address: "posIdx=2", highlight: "success" },
            { index: "3", value: "-3", address: "negIdx=3", highlight: "accent" },
            { index: "4", value: "5", address: "posIdx=4", highlight: "success" },
            { index: "5", value: "-4", address: "negIdx=5", highlight: "accent" },
          ],
          pointers: [
            { label: "even: posIdx += 2", cellIndex: 4, color: "success" },
            { label: "odd: negIdx += 2", cellIndex: 5, color: "accent" },
          ],
          bracket: { from: 0, to: 5, label: "Single O(N) pass fills ans directly" },
        },
        components: [
          { label: "posIdx (0, 2, 4...)", desc: "Tracks next even slot in ans for incoming positive values." },
          { label: "negIdx (1, 3, 5...)", desc: "Tracks next odd slot in ans for incoming negative values." },
        ],
        walkthroughSteps: [
          "Initialize ans[6] with posIdx = 0 and negIdx = 1.",
          "Positives 2, 4, 5 are written directly to ans[0], ans[2], ans[4] as posIdx advances by 2.",
          "Negatives -1, -3, -4 are written directly to ans[1], ans[3], ans[5] as negIdx advances by 2.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate output array `ans` of size `n`.",
          "Initialize `posIdx = 0` and `negIdx = 1`.",
          "Scan each `x` in `nums`: if `x > 0`, set `ans[posIdx] = x` and `posIdx += 2`; otherwise set `ans[negIdx] = x` and `negIdx += 2`.",
          "Return `ans`.",
        ],
        pseudocode: `function rearrangeArray(nums):
    n = length(nums)
    ans = array of size n
    posIdx = 0
    negIdx = 1
    for x in nums:
        if x > 0:
            ans[posIdx] = x
            posIdx += 2
        else:
            ans[negIdx] = x
            negIdx += 2
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> rearrangeArray(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> ans(n);
        int posIdx = 0;
        int negIdx = 1;

        // Place each element directly into its final alternating parity slot
        for (int x : nums) {
            if (x > 0) {
                ans[posIdx] = x;
                posIdx += 2;
            } else {
                ans[negIdx] = x;
                negIdx += 2;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] rearrangeArray(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        int posIdx = 0;
        int negIdx = 1;

        // Place each element directly into its final alternating parity slot
        for (int x : nums) {
            if (x > 0) {
                ans[posIdx] = x;
                posIdx += 2;
            } else {
                ans[negIdx] = x;
                negIdx += 2;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`posIdx` and `negIdx` never collide because `posIdx` is always even and `negIdx` is always odd.",
          "Only the required output array `ans` of size `n` is allocated, reducing auxiliary scratch memory to `O(1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute an identical single pass over `nums` writing into parity-stepped indices `posIdx` and `negIdx`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary (+ O(N) output)",
        timeExplanation:
          "Visits every element of `nums` exactly once with `O(1)` index placement per element.",
        spaceExplanation:
          "Uses only two scalar pointers (`posIdx`, `negIdx`) beyond the required returned `ans` array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-pass split into `pos[]` & `neg[]`, then interleave",
          optimized: "Single-pass two-pointer direct placement (`posIdx`, `negIdx`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (2 full passes)",
          optimized: "`O(N)` (1 single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` extra (`pos[]` + `neg[]`) + `O(N)` output",
          optimized: "`O(1)` auxiliary + `O(N)` output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Naturally extends to unequal positive/negative counts (follow-up variant)",
          optimized: "Halves memory writes/passes and eliminates intermediate `pos`/`neg` buffers",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates unnecessary intermediate arrays when counts are equal",
          optimized: "Assumes equal counts of positives and negatives (`posIdx < n`, `negIdx < n`)",
        },
      ],
      preferableReason:
        "When positive and negative counts are equal, direct parity-slot placement runs in a single pass with zero intermediate arrays beyond the returned result.",
      tradeoffNote:
        "In the follow-up variant where positive and negative counts are NOT equal (remaining tail elements appended at the end), revert to the two-pass `pos[]` + `neg[]` split because parity pointers would go out of bounds.",
    },
    takeaways: {
      keyConcept:
        "Balanced alternating placement fixes the destination index parity of every element (`0, 2, 4...` for positive; `1, 3, 5...` for negative), enabling direct one-pass placement.",
      algorithmicPattern: "Parity-Stepped Two-Pointer Output Placement",
      commonMistakes: [
        "Attempting in-place swaps to achieve `O(1)` total space—naive swaps break relative ordering unless `O(N^2)` shifts are done.",
        "Forgetting that `posIdx += 2` fails if positive and negative counts can be unequal.",
      ],
      edgeCases: [
        "Minimum valid length `n = 2` (e.g., `[-4, 4]` -> `[4, -4]`).",
        "All positives grouped before all negatives (`[2, 4, 5, -1, -3, -4]`) or alternating already (`[-4, 4, -4, 4]`).",
      ],
      interviewTips: [
        "State immediately why in-place `O(1)` total space + `O(N)` time + order preservation cannot all be satisfied simultaneously; hence returning a fresh `ans` array is optimal.",
        "Proactively mention the unequal-counts follow-up and explain why the `pos`/`neg` split handles it cleanly.",
      ],
      relatedProblemIds: ["sort-an-array-of-0's-1's-and-2's", "move-zeros-to-end", "next-permutation"],
    },
  },

  {
    id: "print-the-matrix-in-spiral-manner",
    sequenceNumber: 82,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Print the matrix in spiral manner",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-the-matrix-in-spiral-manner",
      leetcodeUrl: "https://leetcode.com/problems/spiral-matrix/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/spiral-traversal-of-a-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `m x n` 2D integer matrix, traverse every element in clockwise spiral order starting from the top-left corner `(0, 0)` and return the visited values in a 1D list.",
      inputFormat:
        "A 2D integer matrix `matrix` of dimensions `m x n` (`1 <= m, n <= 100`).",
      outputFormat:
        "Return a 1D list/vector containing all `m * n` elements in clockwise spiral traversal order.",
      constraints: [
        "m == matrix.length",
        "n == matrix[i].length",
        "1 <= m, n <= 100",
        "-100 <= matrix[i][j] <= 100",
      ],
      examples: [
        {
          input: "matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]",
          output: "[1, 2, 3, 6, 9, 8, 7, 4, 5]",
          explanation:
            "Outer perimeter: 1, 2, 3 (right) -> 6, 9 (down) -> 8, 7 (left) -> 4 (up), finishing at center 5.",
        },
        {
          input: "matrix = [[1, 2, 3, 4], [5, 6, 7, 8]]",
          output: "[1, 2, 3, 4, 8, 7, 6, 5]",
          explanation:
            "Top row goes 1..4, bottom row sweeps backward 8..5 without revisiting.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> spiralOrder(vector<vector<int>>& matrix)` | Java: `public List<Integer> spiralOrder(int[][] matrix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Direction-Vector Simulation with Visited Matrix",
      intuition: {
        thinking:
          "Simulate walking cell by cell starting rightwards; whenever the next step hits a wall or an already-visited cell, turn 90 degrees clockwise.",
        coreIdea:
          "Use direction arrays `dr = [0, 1, 0, -1]`, `dc = [1, 0, -1, 0]` (right, down, left, up) and a boolean `visited[m][n]` table. Run `m * n` steps: append `matrix[r][c]`, mark `visited[r][c] = true`, compute candidate `(nr, nc)`, and rotate `dir = (dir + 1) % 4` if `(nr, nc)` is out of bounds or visited.",
        whyItWorks:
          "Tracking every visited cell explicitly guarantees no cell is visited twice and every boundary collision turns clockwise through the exact 4-direction cycle.",
      },
      visual: {
        title: "Direction Simulation + Visited Grid on [[1,2,3],[4,5,6],[7,8,9]]",
        caption: "Each step marks visited[r][c] = true and turns (dir+1)%4 when blocked.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1", "r=2"],
          colHeaders: ["c=0", "c=1", "c=2"],
          cells: [
            [
              { value: "1 (step 1)", highlight: "success" },
              { value: "2 (step 2)", highlight: "success" },
              { value: "3 (turn D)", highlight: "accent" },
            ],
            [
              { value: "4 (step 8)", highlight: "warn" },
              { value: "5 (step 9)", highlight: "dim" },
              { value: "6 (step 4)", highlight: "accent" },
            ],
            [
              { value: "7 (turn U)", highlight: "warn" },
              { value: "8 (step 6)", highlight: "warn" },
              { value: "9 (turn L)", highlight: "accent" },
            ],
          ],
          footnote: "visited[3][3] consumes O(M*N) extra space to detect turns.",
        },
        components: [
          { label: "visited[m][n]", desc: "Boolean matrix marking cells already appended to the spiral." },
          { label: "Direction Cycle (dr, dc)", desc: "Cycles Right -> Down -> Left -> Up via (dir + 1) % 4." },
        ],
        walkthroughSteps: [
          "Walk right across row 0 (1, 2, 3); hitting c=3 triggers dir=1 (Down).",
          "Walk down col 2 (6, 9); hitting r=3 turns Left -> 8, 7; hitting c=-1 turns Up -> 4.",
          "At (1, 0), (0, 0) is already visited so dir rotates Right to land on final cell (1, 1) = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `visited[m][n] = false`, `r = 0, c = 0, dir = 0`, and direction deltas `dr = {0, 1, 0, -1}`, `dc = {1, 0, -1, 0}`.",
          "Repeat `m * n` times: push `matrix[r][c]` to `ans` and mark `visited[r][c] = true`.",
          "Compute `nr = r + dr[dir]`, `nc = c + dc[dir]`; if out of bounds or `visited[nr][nc]`, update `dir = (dir + 1) % 4`.",
          "Advance `r += dr[dir]`, `c += dc[dir]` and return `ans` after all `m * n` steps.",
        ],
        pseudocode: `function spiralOrderBrute(matrix):
    m = rows(matrix), n = cols(matrix)
    visited = boolean[m][n] filled false
    dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]
    r = 0, c = 0, dir = 0
    ans = []
    for step = 1 to m * n:
        ans.append(matrix[r][c])
        visited[r][c] = true
        nr = r + dr[dir], nc = c + dc[dir]
        if nr < 0 or nr >= m or nc < 0 or nc >= n or visited[nr][nc]:
            dir = (dir + 1) % 4
        r += dr[dir]
        c += dc[dir]
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        vector<vector<bool>> visited(m, vector<bool>(n, false));
        int dr[4] = {0, 1, 0, -1};
        int dc[4] = {1, 0, -1, 0};

        vector<int> ans;
        ans.reserve(m * n);
        int r = 0, c = 0, dir = 0;

        for (int step = 0; step < m * n; ++step) {
            ans.push_back(matrix[r][c]);
            visited[r][c] = true;

            int nr = r + dr[dir];
            int nc = c + dc[dir];
            // Turn 90 degrees clockwise at borders or already-visited cells
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
                dir = (dir + 1) % 4;
            }
            r += dr[dir];
            c += dc[dir];
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        boolean[][] visited = new boolean[m][n];
        int[] dr = {0, 1, 0, -1};
        int[] dc = {1, 0, -1, 0};

        List<Integer> ans = new ArrayList<>(m * n);
        int r = 0, c = 0, dir = 0;

        for (int step = 0; step < m * n; step++) {
            ans.add(matrix[r][c]);
            visited[r][c] = true;

            int nr = r + dr[dir];
            int nc = c + dc[dir];
            // Turn 90 degrees clockwise at borders or already-visited cells
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
                dir = (dir + 1) % 4;
            }
            r += dr[dir];
            c += dc[dir];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Turning happens at most once per boundary hit because the matrix always has an unvisited inner layer until the final step.",
          "Allocating `visited[m][n]` uses `O(M * N)` auxiliary space purely to track already-seen coordinates.",
        ],
        equivalenceNote:
          "C++ and Java run identical `m * n` step loops with 4-direction clockwise rotation and a boolean `visited` table.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(M * N)",
        timeExplanation:
          "Processes each of the `M * N` cells exactly once in constant time per step.",
        spaceExplanation:
          "Maintains an `M x N` boolean `visited` matrix in addition to the output list.",
      },
    },
    optimized: {
      label: "Four-Boundary Layer-Peeling Traversal",
      intuition: {
        thinking:
          "After peeling the top row, right column, bottom row, and left column of the outer ring, the remaining unvisited cells always form a smaller rectangular submatrix bounded by `(top, bottom, left, right)`!",
        bruteForceBottleneck:
          "Simulating step-by-step requires an `O(M * N)` `visited` table and per-cell bounds checks.",
        coreIdea:
          "Track four integer boundaries: `top = 0, bottom = m - 1, left = 0, right = n - 1`. Repeatedly peel one rectangular ring—top row left-to-right (`top++`), right col top-to-bottom (`right--`), bottom row right-to-left if `top <= bottom` (`bottom--`), and left col bottom-to-top if `left <= right` (`left++`).",
        eliminatedWork:
          "Eliminates the `O(M * N)` `visited` matrix completely and removes per-cell bounds checks.",
        techniqueUsed: "Shrinking Rectangular Boundary Simulation",
        whyItWorks:
          "Every iteration shrinks `[top..bottom] x [left..right]` strictly inward by one layer along all completed sides; guarding the bottom-row and left-column passes with `top <= bottom` and `left <= right` prevents double-counting when a rectangular core degenerates into a single row or single column.",
        comparisonWithBruteForce:
          "Maintains optimal `O(M * N)` traversal time while dropping auxiliary space from `O(M * N)` to `O(1)`.",
      },
      visual: {
        title: "Four-Boundary Ring Shrink on [[1,2,3],[4,5,6],[7,8,9]]",
        caption: "Shrinking boundaries [top, bottom, left, right] peel the outer frame before visiting center 5.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["top=0", "row=1", "bot=2"],
          colHeaders: ["left=0", "col=1", "right=2"],
          cells: [
            [
              { value: "1 (T->)", highlight: "accent" },
              { value: "2 (T->)", highlight: "accent" },
              { value: "3 (T->)", highlight: "accent" },
            ],
            [
              { value: "4 (^L)", highlight: "warn" },
              { value: "5 (core)", highlight: "success" },
              { value: "6 (Rv)", highlight: "accent" },
            ],
            [
              { value: "7 (<-B)", highlight: "warn" },
              { value: "8 (<-B)", highlight: "warn" },
              { value: "9 (Rv)", highlight: "accent" },
            ],
          ],
          footnote: "Layer 1 peels [1,2,3] -> [6,9] -> [8,7] -> [4]; Layer 2 has top=bottom=1, left=right=1 -> [5].",
        },
        components: [
          { label: "top / bottom Bounds", desc: "Row limits updated after top-row and bottom-row sweeps." },
          { label: "left / right Bounds", desc: "Column limits updated after left-col and right-col sweeps." },
        ],
        walkthroughSteps: [
          "Sweep top=0 (cols 0..2 -> 1,2,3), increment top=1; sweep right=2 (rows 1..2 -> 6,9), decrement right=1.",
          "Since top(1) <= bottom(2), sweep bottom=2 (cols 1..0 -> 8,7), decrement bottom=1.",
          "Since left(0) <= right(1), sweep left=0 (rows 1..1 -> 4), increment left=1; inner pass picks 5 and exits.",
        ],
      },
      algorithm: {
        steps: [
          "Set `top = 0, bottom = m - 1, left = 0, right = n - 1`.",
          "While `top <= bottom && left <= right`:",
          "  1) Traverse row `top` from `left` to `right`; increment `top`.",
          "  2) Traverse col `right` from `top` to `bottom`; decrement `right`.",
          "  3) If `top <= bottom`, traverse row `bottom` from `right` down to `left`; decrement `bottom`.",
          "  4) If `left <= right`, traverse col `left` from `bottom` down to `top`; increment `left`.",
        ],
        pseudocode: `function spiralOrder(matrix):
    top = 0, bottom = rows(matrix) - 1
    left = 0, right = cols(matrix) - 1
    ans = []
    while top <= bottom and left <= right:
        for c = left to right: ans.append(matrix[top][c])
        top++
        for r = top to bottom: ans.append(matrix[r][right])
        right--
        if top <= bottom:
            for c = right downto left: ans.append(matrix[bottom][c])
            bottom--
        if left <= right:
            for r = bottom downto top: ans.append(matrix[r][left])
            left++
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        int top = 0, bottom = m - 1;
        int left = 0, right = n - 1;

        vector<int> ans;
        ans.reserve(m * n);

        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; ++c) {
                ans.push_back(matrix[top][c]);
            }
            ++top;

            for (int r = top; r <= bottom; ++r) {
                ans.push_back(matrix[r][right]);
            }
            --right;

            // Guard needed for single remaining row
            if (top <= bottom) {
                for (int c = right; c >= left; --c) {
                    ans.push_back(matrix[bottom][c]);
                }
                --bottom;
            }

            // Guard needed for single remaining column
            if (left <= right) {
                for (int r = bottom; r >= top; --r) {
                    ans.push_back(matrix[r][left]);
                }
                ++left;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        int top = 0, bottom = m - 1;
        int left = 0, right = n - 1;

        List<Integer> ans = new ArrayList<>(m * n);

        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) {
                ans.add(matrix[top][c]);
            }
            top++;

            for (int r = top; r <= bottom; r++) {
                ans.add(matrix[r][right]);
            }
            right--;

            // Guard needed for single remaining row
            if (top <= bottom) {
                for (int c = right; c >= left; c--) {
                    ans.add(matrix[bottom][c]);
                }
                bottom--;
            }

            // Guard needed for single remaining column
            if (left <= right) {
                for (int r = bottom; r >= top; r--) {
                    ans.add(matrix[r][left]);
                }
                left++;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`if (top <= bottom)` prevents re-reading the just-scanned top row when `m` is odd and only 1 row remains.",
          "`if (left <= right)` prevents re-reading the just-scanned right column on narrow vertical strips (`n == 1`).",
        ],
        equivalenceNote:
          "C++ (`vector<int>`) and Java (`List<Integer>`) use identical shrinking `[top, bottom, left, right]` bounds and inner-strip guards.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(1) auxiliary (+ output)",
        timeExplanation:
          "Every matrix entry is appended to `ans` once as boundaries shrink inward.",
        spaceExplanation:
          "Uses only four scalar boundary pointers beyond the returned list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Cell-by-cell simulation with `visited[m][n]` table",
          optimized: "Four-boundary layer peeling (`top`, `bottom`, `left`, `right`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(M * N)`",
          optimized: "`O(M * N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(M * N)` auxiliary + output",
          optimized: "`O(1)` auxiliary + output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direction array generalizes smoothly to non-rectangular obstacle grids",
          optimized: "Zero extra boolean grid, minimal branching, clean cache-friendly row sweeps",
        },
        {
          parameter: "Limitations",
          bruteForce: "Doubles memory footprint via `visited[m][n]`",
          optimized: "Easy to duplicate elements on `1 x N` or `M x 1` inputs if inner `if` guards are omitted",
        },
      ],
      preferableReason:
        "Shrinking four rectangular boundaries achieves `O(1)` auxiliary space while sweeping rows/columns cleanly without a `visited` grid.",
      tradeoffNote:
        "Keep the direction-vector + `visited` pattern in mind for grid problems with internal walls/obstacles (like Spiral Matrix III/IV variants), where four rectangular boundaries alone cannot model blocked cells.",
    },
    takeaways: {
      keyConcept:
        "Maintain shrinking `[top, bottom]` and `[left, right]` limits, verifying `top <= bottom` and `left <= right` before the reverse passes.",
      algorithmicPattern: "Four-Boundary Matrix Layer Peeling",
      commonMistakes: [
        "Omitting `if (top <= bottom)` before the bottom-row sweep, which duplicates elements on a `1 x N` or `3 x 4` rectangular matrix.",
        "Omitting `if (left <= right)` before the left-column sweep, which duplicates elements on an `M x 1` column matrix.",
      ],
      edgeCases: [
        "Single row `[[1, 2, 3]]` (`top` becomes `1 > bottom` after step 1) and single column `[[1], [2], [3]]` (`right` becomes `-1 < left`).",
        "`1 x 1` matrix `[[42]]` -> `[42]`.",
      ],
      interviewTips: [
        "Walk through a `2 x 4` rectangular matrix rather than just a `3 x 3` square to prove your inner boundary guards are sound.",
        "Highlight how auxiliary space drops from `O(M * N)` (`visited`) to `O(1)`.",
      ],
      relatedProblemIds: ["rotate-matrix-by-90-degrees", "set-matrix-zeroes", "pascals-triangle-iii"],
    },
  },

  {
    id: "pascals-triangle-i",
    sequenceNumber: 83,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Pascal's Triangle I",
    difficulty: "Core",
    topicTags: ["Arrays", "Mathematics"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/pascals-triangle-i",
      leetcodeUrl: "https://leetcode.com/problems/pascals-triangle/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given 1-indexed integers `r` (row) and `c` (column) with `1 <= c <= r`, compute and return the single integer value at position `(r, c)` in Pascal's Triangle, where row 1 is `[1]` and each interior entry equals the sum of the two entries directly above it.",
      inputFormat:
        "Two integers `r` and `c` (`1 <= c <= r <= 30`).",
      outputFormat:
        "Return the 32-bit integer located at 1-indexed row `r` and column `c`.",
      constraints: [
        "1 <= r, c <= 30",
        "c <= r",
        "Result fits inside a signed 32-bit integer",
      ],
      examples: [
        {
          input: "r = 4, c = 2",
          output: "3",
          explanation:
            "Row 4 of Pascal's Triangle is [1, 3, 3, 1]; the 2nd element (1-indexed) is 3.",
        },
        {
          input: "r = 5, c = 3",
          output: "6",
          explanation:
            "Row 5 is [1, 4, 6, 4, 1]; the 3rd element (1-indexed) is 6.",
        },
      ],
      starterSignatureNote:
        "C++: `int pascalTriangleI(int r, int c)` | Java: `public int pascalTriangleI(int r, int c)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Construct Full 2D Pascal Triangle up to Row r",
      intuition: {
        thinking:
          "Follow the literal definition of Pascal's Triangle: construct rows `1` through `r` in a 2D array and simply return `tri[r - 1][c - 1]`.",
        coreIdea:
          "Allocate a triangular 2D table of `r` rows. Set outer boundaries `tri[i][0] = tri[i][i] = 1` and compute interior entries via `tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]` until row `r - 1` is complete.",
        whyItWorks:
          "Directly simulates Pascal's recurrence from base row `[1]` down to row `r`, guaranteeing exact results for every `(r, c)`.",
      },
      visual: {
        title: "2D Table Construction up to Row r = 4 (for r = 4, c = 2)",
        caption: "Builds all r*(r+1)/2 entries just to read cell (4, 2) = 3.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["row 1", "row 2", "row 3", "row 4"],
          colHeaders: ["c=1", "c=2", "c=3", "c=4"],
          cells: [
            [
              { value: "1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "dim" },
              { value: "1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "accent" },
              { value: "2", highlight: "accent" },
              { value: "1", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "dim" },
              { value: "3", highlight: "success" },
              { value: "3", highlight: "dim" },
              { value: "1", highlight: "dim" },
            ],
          ],
          footnote: "tri[3][1] = tri[2][0] + tri[2][1] = 1 + 2 = 3.",
        },
        components: [
          { label: "2D Table tri[][]", desc: "Stores all previous rows 1..r even though only one cell is queried." },
          { label: "Target Cell (r-1, c-1)", desc: "Final queried entry read after building all rows." },
        ],
        walkthroughSteps: [
          "Initialize row 1 as [1] and row 2 as [1, 1].",
          "Build row 3 ([1, 2, 1]) and row 4 ([1, 3, 3, 1]) from upper-left and upper neighbors.",
          "Return tri[3][1] = 3 after computing 10 cells in O(r^2) time and space.",
        ],
      },
      algorithm: {
        steps: [
          "Create a 2D array `tri` of `r` rows where row `i` (`0 <= i < r`) has length `i + 1`.",
          "Set `tri[i][0] = 1` and `tri[i][i] = 1`.",
          "For `j = 1` to `i - 1`, set `tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]`.",
          "Return `tri[r - 1][c - 1]`.",
        ],
        pseudocode: `function pascalTriangleIBrute(r, c):
    tri = 2D list of r rows
    for i = 0 to r - 1:
        tri[i] = array of size i + 1 filled with 1
        for j = 1 to i - 1:
            tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]
    return tri[r - 1][c - 1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int pascalTriangleI(int r, int c) {
        vector<vector<int>> tri(r);
        for (int i = 0; i < r; ++i) {
            tri[i].assign(i + 1, 1);
            for (int j = 1; j < i; ++j) {
                tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
            }
        }
        return tri[r - 1][c - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int pascalTriangleI(int r, int c) {
        int[][] tri = new int[r][];
        for (int i = 0; i < r; i++) {
            tri[i] = new int[i + 1];
            tri[i][0] = 1;
            tri[i][i] = 1;
            for (int j = 1; j < i; j++) {
                tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
            }
        }
        return tri[r - 1][c - 1];
    }
}`,
        lineByLineNotes: [
          "Builds `r * (r + 1) / 2` cells just to return a single number.",
          "Using `assign(i + 1, 1)` (or setting edge `1`s) avoids separate edge boundary checks inside the `j` loop.",
        ],
        equivalenceNote:
          "C++ and Java build the exact same triangular table of size `r` and index `(r - 1, c - 1)`.",
      },
      complexity: {
        time: "O(R^2)",
        space: "O(R^2)",
        timeExplanation:
          "Computes `1 + 2 + ... + R = R(R + 1)/2` triangle entries.",
        spaceExplanation:
          "Stores the entire `R`-row triangle in memory.",
      },
    },
    optimized: {
      label: "Direct Binomial Coefficient nCr Computation",
      intuition: {
        thinking:
          "The entry at 1-indexed `(r, c)` in Pascal's Triangle is mathematically equal to the binomial coefficient `C(r - 1, c - 1)`!",
        bruteForceBottleneck:
          "Building the whole 2D triangle computes `O(R^2)` unrelated entries and allocates `O(R^2)` memory when only a single integer is needed.",
        coreIdea:
          "Let `n = r - 1` and `k = min(c - 1, n - (c - 1))` (by symmetry `C(n, k) == C(n, n - k)`). Compute `C(n, k)` iteratively as `res = res * (n - i) / (i + 1)` for `i = 0 .. k - 1` using 64-bit arithmetic.",
        eliminatedWork:
          "Eliminates the entire 2D triangle (`O(R^2)` space and `O(R^2)` inner additions), computing the exact value in at most `R / 2` scalar steps.",
        techniqueUsed: "Iterative Binomial Coefficient + Symmetry Reduction",
        whyItWorks:
          "At step `i`, the running `res` already equals `C(n, i)`, and multiplying by `(n - i)` before dividing by `(i + 1)` yields `C(n, i + 1)`—which is guaranteed to be an exact integer at every step so integer division never truncates!",
        comparisonWithBruteForce:
          "Drops time complexity from `O(R^2)` to `O(min(C, R - C)) <= O(R)` and drops space complexity from `O(R^2)` to `O(1)`.",
      },
      visual: {
        title: "Iterative nCr = C(r-1, c-1) for r = 4, c = 2 -> C(3, 1)",
        caption: "Computes C(n, k) = C(3, 1) directly in k = 1 multiplication-division step.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Convert 1-indexed to nCr",
              statusNote: "n = r - 1 = 3, k = min(2 - 1, 3 - 1) = 1",
              cells: [
                { label: "n = 3", highlight: "accent" },
                { label: "k = 1", highlight: "accent" },
                { label: "res = 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Step i = 0",
              statusNote: "res = 1 * (3 - 0) / (0 + 1) = 3",
              cells: [
                { label: "num: 3 - 0 = 3", highlight: "warn" },
                { label: "den: 0 + 1 = 1", highlight: "warn" },
                { label: "res = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Symmetry k = min(c-1, n-(c-1))", desc: "Halves iterations when c > r / 2 (e.g., C(29, 27) becomes C(29, 2))." },
          { label: "64-bit Accumulator res", desc: "Prevents intermediate multiplication overflow before dividing by (i + 1)." },
        ],
        walkthroughSteps: [
          "Map 1-indexed (r=4, c=2) to zero-indexed binomial indices n = 3, k = 1.",
          "Iteration i = 0 computes res = 1 * (3 - 0) / (0 + 1) = 3.",
          "Loop terminates after k = 1 step and returns 3 in O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "Set `n = r - 1` and `k = min(c - 1, n - (c - 1))`.",
          "Initialize 64-bit `res = 1`.",
          "For `i = 0` to `k - 1`: set `res = res * (n - i)` then `res = res / (i + 1)`.",
          "Cast `res` to `int` and return it.",
        ],
        pseudocode: `function pascalTriangleI(r, c):
    n = r - 1
    k = min(c - 1, n - (c - 1))
    res = 1
    for i = 0 to k - 1:
        res = res * (n - i)
        res = res / (i + 1)
    return int(res)`,
      },
      code: {
        cpp: `#include <algorithm>
using namespace std;

class Solution {
public:
    int pascalTriangleI(int r, int c) {
        int n = r - 1;
        int k = min(c - 1, n - (c - 1));
        long long res = 1;

        // Compute C(n, k) step-by-step; res is always divisible by (i + 1)
        for (int i = 0; i < k; ++i) {
            res *= (n - i);
            res /= (i + 1);
        }
        return static_cast<int>(res);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int pascalTriangleI(int r, int c) {
        int n = r - 1;
        int k = Math.min(c - 1, n - (c - 1));
        long res = 1;

        // Compute C(n, k) step-by-step; res is always divisible by (i + 1)
        for (int i = 0; i < k; i++) {
            res *= (n - i);
            res /= (i + 1);
        }
        return (int) res;
    }
}`,
        lineByLineNotes: [
          "Multiply FIRST (`res *= (n - i)`) and divide SECOND (`res /= (i + 1)`): doing `(n - i) / (i + 1)` first would cause premature integer truncation!",
          "Using `long long` / `long` prevents intermediate product overflow for large `r` (even past `r = 30`).",
        ],
        equivalenceNote:
          "C++ (`long long`) and Java (`long`) perform identical iterative `C(n, k)` arithmetic with symmetry reduction.",
      },
      complexity: {
        time: "O(min(C, R - C))",
        space: "O(1)",
        timeExplanation:
          "Executes `k = min(c - 1, r - c) <= R / 2` loop iterations in `O(R)` worst-case time.",
        spaceExplanation:
          "Uses only constant scalar variables (`n`, `k`, `res`, `i`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Build entire 2D Pascal Triangle up to row `r`",
          optimized: "Direct iterative `C(r - 1, c - 1)` formula",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(R^2)`",
          optimized: "`O(min(C, R - C))` (at most `O(R)`)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(R^2)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uses addition only—zero division or multiplication overflow concerns",
          optimized: "Instant `O(1)` space and linear/half-row time for any single-cell query",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(R^2)` work computing the entire triangle",
          optimized: "Requires 64-bit intermediate (`long long`/`long`) and strict multiply-then-divide ordering",
        },
      ],
      preferableReason:
        "Direct combinatorial evaluation computes a single `(r, c)` entry in `O(min(c, r - c))` time and `O(1)` space without materializing prior rows.",
      tradeoffNote:
        "If `r` exceeds ~60 where even 64-bit `C(n, k)` overflows (or when computing modulo `M`), modular multiplicative inverses or 2D Pascal DP are required instead of plain 64-bit division.",
    },
    takeaways: {
      keyConcept:
        "The 1-indexed `(r, c)` cell of Pascal's Triangle is `C(r - 1, c - 1)`, computable step-by-step as `res = res * (n - i) / (i + 1)`.",
      algorithmicPattern: "Combinatorial Identity (nCr)",
      commonMistakes: [
        "Using `C(r, c)` instead of `C(r - 1, c - 1)` due to 1-based indexing.",
        "Writing `res *= (n - i) / (i + 1)` which performs truncating integer division before multiplying by `res`.",
      ],
      edgeCases: [
        "Boundaries `c == 1` or `c == r` -> `k == 0`, loop runs 0 times and returns `1`.",
        "Middle element of row 30 (`r = 30, c = 15`) -> `C(29, 14) = 77558760` (safe with `long long`/`long`).",
      ],
      interviewTips: [
        "Explain why `res * (n - i)` is always divisible by `(i + 1)`: at step `i`, `res * (n - i) / (i + 1) = C(n, i + 1)`, which is the exact count of `(i + 1)`-subsets—always an integer!",
        "Mention the symmetry optimization `k = min(k, n - k)` to halve iterations.",
      ],
      relatedProblemIds: ["pascals-triangle-ii", "pascals-triangle-iii", "spiral-matrix" === "spiral-matrix" ? "print-the-matrix-in-spiral-manner" : "print-the-matrix-in-spiral-manner"],
    },
  },

  {
    id: "pascals-triangle-ii",
    sequenceNumber: 84,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Pascal's Triangle II",
    difficulty: "Core",
    topicTags: ["Arrays", "Dynamic Programming"],
    patternTags: ["Grid DP"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/pascals-triangle-ii",
      leetcodeUrl: "https://leetcode.com/problems/pascals-triangle-ii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascal-triangle-ii",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a 1-indexed integer `r`, return all `r` integers of the `r`-th row of Pascal's Triangle in left-to-right order.",
      inputFormat:
        "A single integer `r` (`1 <= r <= 30`).",
      outputFormat:
        "Return an integer array/vector of length `r` representing row `r` of Pascal's Triangle.",
      constraints: [
        "1 <= r <= 30",
        "All row values fit inside a signed 32-bit integer",
      ],
      examples: [
        {
          input: "r = 4",
          output: "[1, 3, 3, 1]",
          explanation:
            "Rows 1..4 are [1], [1, 1], [1, 2, 1], [1, 3, 3, 1].",
        },
        {
          input: "r = 5",
          output: "[1, 4, 6, 4, 1]",
          explanation:
            "Row 5 contains binomial coefficients C(4, 0)..C(4, 4) = [1, 4, 6, 4, 1].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> pascalTriangleII(int r)` | Java: `public int[] pascalTriangleII(int r)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Generate Complete 2D Triangle up to Row r",
      intuition: {
        thinking:
          "Build every row from row 1 down to row `r` inside a 2D structure using `tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]`, then return the last row.",
        coreIdea:
          "Create a 2D triangle of `r` rows, fill boundary `1`s and interior sums row by row, and extract `tri[r - 1]`.",
        whyItWorks:
          "Each row is strictly determined by the row immediately above it, so building all `r` rows produces row `r` accurately.",
      },
      visual: {
        title: "Full 2D Pascal Triangle Construction for r = 4",
        caption: "Generates all r*(r+1)/2 cells across 4 rows before returning row 4.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=1", "r=2", "r=3", "r=4"],
          colHeaders: ["col 0", "col 1", "col 2", "col 3"],
          cells: [
            [
              { value: "1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "dim" },
              { value: "1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "accent" },
              { value: "2", highlight: "accent" },
              { value: "1", highlight: "accent" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "3", highlight: "success" },
              { value: "3", highlight: "success" },
              { value: "1", highlight: "success" },
            ],
          ],
          footnote: "Allocates all 4 rows in memory even though rows 1..3 are discarded.",
        },
        components: [
          { label: "2D Table tri", desc: "Holds all intermediate rows 1..r-1 alongside the target row." },
          { label: "Final Row tri[r-1]", desc: "Returned once all r rows are filled." },
        ],
        walkthroughSteps: [
          "Compute row 1 [1], row 2 [1, 1], and row 3 [1, 2, 1].",
          "Compute row 4 interior values 1+2=3 and 2+1=3.",
          "Return [1, 3, 3, 1] after O(R^2) time and O(R^2) space.",
        ],
      },
      algorithm: {
        steps: [
          "Create a 2D array `tri` with `r` rows.",
          "For `i = 0` to `r - 1`: create row `i` of length `i + 1` with endpoints `1`.",
          "For `j = 1` to `i - 1`, set `tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]`.",
          "Return `tri[r - 1]`.",
        ],
        pseudocode: `function pascalTriangleIIBrute(r):
    tri = 2D list of r rows
    for i = 0 to r - 1:
        tri[i] = array of size i + 1 filled with 1
        for j = 1 to i - 1:
            tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]
    return tri[r - 1]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> pascalTriangleII(int r) {
        vector<vector<int>> tri(r);
        for (int i = 0; i < r; ++i) {
            tri[i].assign(i + 1, 1);
            for (int j = 1; j < i; ++j) {
                tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
            }
        }
        return tri[r - 1];
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] pascalTriangleII(int r) {
        int[][] tri = new int[r][];
        for (int i = 0; i < r; i++) {
            tri[i] = new int[i + 1];
            tri[i][0] = 1;
            tri[i][i] = 1;
            for (int j = 1; j < i; j++) {
                tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
            }
        }
        return tri[r - 1];
    }
}`,
        lineByLineNotes: [
          "Computes `O(R^2)` additions across all preceding rows to generate one `R`-element array.",
          "Keeps all `r` rows in memory simultaneously until the return statement.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>`) and Java (`int[]`) construct the full `r`-row Pascal table and return `tri[r - 1]`.",
      },
      complexity: {
        time: "O(R^2)",
        space: "O(R^2)",
        timeExplanation:
          "Fills `1 + 2 + ... + R = R(R + 1)/2` triangle cells.",
        spaceExplanation:
          "Allocates `O(R^2)` total cells across all `R` rows.",
      },
    },
    optimized: {
      label: "Single-Row Multiplicative Binomial Recurrence",
      intuition: {
        thinking:
          "Since row `r` consists of `[C(r-1, 0), C(r-1, 1), ..., C(r-1, r-1)]`, each entry is just the previous entry multiplied by `(r - c) / c`!",
        bruteForceBottleneck:
          "Building the full 2D triangle spends `O(R^2)` time and `O(R^2)` memory computing `r - 1` unneeded rows.",
        coreIdea:
          "Start with `ans[0] = 1` (`long long`/`long` running variable `val = 1`). For column `c = 1 .. r - 1`, compute `val = val * (r - c) / c` and store `ans[c] = (int)val`.",
        eliminatedWork:
          "Eliminates all preceding rows `1..r-1`, reducing runtime from `O(R^2)` to `O(R)` and auxiliary space to `O(1)` beyond the output row.",
        techniqueUsed: "Incremental Binomial Coefficient Recurrence",
        whyItWorks:
          "By algebra, `C(r - 1, c) = C(r - 1, c - 1) * (r - c) / c`. Because `C(r - 1, c)` is always an integer and we multiply before dividing using 64-bit arithmetic, every column is computed in exact `O(1)` time without extra arrays.",
        comparisonWithBruteForce:
          "Improves time from `O(R^2)` to `O(R)` and auxiliary memory from `O(R^2)` to `O(1)` (only the `R`-element output array is allocated).",
      },
      visual: {
        title: "Single-Pass Row Recurrence for r = 4",
        caption: "Each entry derives from its left neighbor via val = val * (r - c) / c.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "c=0", value: "1", address: "base val=1", highlight: "success" },
            { index: "c=1", value: "3", address: "1 * (4-1)/1", highlight: "accent" },
            { index: "c=2", value: "3", address: "3 * (4-2)/2", highlight: "accent" },
            { index: "c=3", value: "1", address: "3 * (4-3)/3", highlight: "success" },
          ],
          pointers: [
            { label: "start=1", cellIndex: 0, color: "success" },
            { label: "step *(r-c)/c", cellIndex: 2, color: "accent" },
          ],
          bracket: { from: 0, to: 3, label: "Row 4 generated in O(R) time & O(1) extra space" },
        },
        components: [
          { label: "Running 64-bit val", desc: "Holds C(r - 1, c) across iterations without overflow." },
          { label: "Output Array ans[r]", desc: "Filled left-to-right in a single pass." },
        ],
        walkthroughSteps: [
          "Set ans[0] = 1 and val = 1.",
          "c = 1: val = 1 * 3 / 1 = 3; c = 2: val = 3 * 2 / 2 = 3.",
          "c = 3: val = 3 * 1 / 3 = 1 -> returns [1, 3, 3, 1].",
        ],
      },
      algorithm: {
        steps: [
          "Allocate output array `ans` of size `r` and set `ans[0] = 1`.",
          "Initialize 64-bit `val = 1`.",
          "For `c = 1` to `r - 1`: compute `val = val * (r - c) / c` and set `ans[c] = (int)val`.",
          "Return `ans`.",
        ],
        pseudocode: `function pascalTriangleII(r):
    ans = array of size r
    ans[0] = 1
    val = 1
    for c = 1 to r - 1:
        val = val * (r - c) / c
        ans[c] = int(val)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> pascalTriangleII(int r) {
        vector<int> ans(r, 1);
        long long val = 1;

        // C(r - 1, c) = C(r - 1, c - 1) * (r - c) / c
        for (int c = 1; c < r; ++c) {
            val = val * (r - c) / c;
            ans[c] = static_cast<int>(val);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] pascalTriangleII(int r) {
        int[] ans = new int[r];
        ans[0] = 1;
        long val = 1;

        // C(r - 1, c) = C(r - 1, c - 1) * (r - c) / c
        for (int c = 1; c < r; c++) {
            val = val * (r - c) / c;
            ans[c] = (int) val;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using `long long` / `long` for `val` prevents intermediate multiplication overflow at `r = 30` (`val * (r - c)` reaches ~`1.16 * 10^9`, close to `INT_MAX`).",
          "Note that `starterJava` returns `int[]` (fixed primitive array) whereas LeetCode's 0-indexed version returns `List<Integer>`.",
        ],
        equivalenceNote:
          "Both C++ (`vector<int>`) and Java (`int[]`) compute row `r` directly in a single `O(R)` loop with 64-bit `val`.",
      },
      complexity: {
        time: "O(R)",
        space: "O(1) auxiliary (+ O(R) output)",
        timeExplanation:
          "Performs one loop of `r - 1` constant-time multiply/divide operations.",
        spaceExplanation:
          "Only scalar `val` and index `c` are allocated beyond the required `r`-element output array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Build full 2D Pascal Triangle of `r` rows",
          optimized: "Single-row multiplicative recurrence `val * (r - c) / c`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(R^2)`",
          optimized: "`O(R)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(R^2)`",
          optimized: "`O(1)` auxiliary (+ `O(R)` output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Addition-only DP avoids multiplication overflow even for arbitrary row indices",
          optimized: "Optimal `O(R)` runtime and zero wasted rows",
        },
        {
          parameter: "Limitations",
          bruteForce: "Redundant quadratic computation and storage",
          optimized: "Needs 64-bit arithmetic (`long long`/`long`) for `r >= 30`",
        },
      ],
      preferableReason:
        "The multiplicative binomial recurrence builds the `r`-th row directly in `O(R)` time without storing any preceding rows.",
      tradeoffNote:
        "An alternative `O(R)`-space DP updates a single `r`-element array backward (`row[j] += row[j - 1]`) across `r` passes, which uses addition only (`O(R^2)` time, `O(R)` space) if multiplication overflow were ever a constraint.",
    },
    takeaways: {
      keyConcept:
        "Adjacent elements in row `r` satisfy the ratio `ans[c] = ans[c - 1] * (r - c) / c`, yielding the whole row in `O(R)` time.",
      algorithmicPattern: "Row-Wise Combinatorial Recurrence",
      commonMistakes: [
        "Confusing 1-indexed `r` (TUF: row `1` is `[1]`) with 0-indexed `rowIndex` (LeetCode #119: `rowIndex = 0` is `[1]`).",
        "Computing `val * ((r - c) / c)` or using 32-bit `int` for `val`, causing truncation or overflow near `r = 30`.",
      ],
      edgeCases: [
        "`r = 1` -> `[1]` (loop `1 .. 0` skipped cleanly).",
        "`r = 30` -> largest coefficient `C(29, 14) = 77558760` stays exact inside 64-bit `val`.",
      ],
      interviewTips: [
        "Contrast the three approaches cleanly: 2D DP (`O(R^2)` time, `O(R^2)` space) -> 1D backward DP (`O(R^2)` time, `O(R)` space) -> Multiplicative recurrence (`O(R)` time, `O(1)` extra space).",
        "Always check whether the interviewer wants 0-indexed or 1-indexed row conventions.",
      ],
      relatedProblemIds: ["pascals-triangle-i", "pascals-triangle-iii", "rotate-matrix-by-90-degrees"],
    },
  },

  {
    id: "pascals-triangle-iii",
    sequenceNumber: 85,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Pascal's Triangle III",
    difficulty: "Core",
    topicTags: ["Arrays", "Mathematics"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/pascals-triangle-iii",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer `n`, generate and return the first `n` rows (1-indexed) of Pascal's Triangle, where row `1` is `[1]` and every interior element equals the sum of the two elements directly above it.",
      inputFormat:
        "A single integer `n` (`1 <= n <= 30`).",
      outputFormat:
        "Return a 2D list/vector containing the first `n` rows of Pascal's Triangle.",
      constraints: [
        "1 <= n <= 30",
        "All entries fit within a signed 32-bit integer",
      ],
      examples: [
        {
          input: "n = 4",
          output: "[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]",
          explanation:
            "Row 1 is [1], row 2 is [1, 1], row 3 sums 1+1=2, and row 4 sums 1+2=3 and 2+1=3.",
        },
        {
          input: "n = 5",
          output: "[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]",
          explanation:
            "Each row starts and ends with 1, and interior cells equal the sum of the two values above.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> pascalTriangleIII(int n)` | Java: `public List<List<Integer>> pascalTriangleIII(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Independent nCr Calculation for Every Cell",
      intuition: {
        thinking:
          "Since cell `(r, c)` in 0-indexed coordinates equals `C(r, c)`, we can compute every cell of every row independently from scratch using the `nCr` helper.",
        coreIdea:
          "Loop `r = 0 .. n - 1` and `c = 0 .. r`, calling an `nCr(r, c)` helper (which iterates `min(c, r - c)` steps) to populate each cell independently.",
        whyItWorks:
          "Every entry at row index `r` and column index `c` is mathematically `C(r, c)`, so independent evaluation produces the exact Pascal Triangle.",
      },
      visual: {
        title: "Independent Cell-by-Cell C(r, c) Computation for n = 4",
        caption: "Each cell calls nCr(r, c) from scratch instead of reusing the previous row or column.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["r=0", "r=1", "r=2", "r=3"],
          colHeaders: ["c=0", "c=1", "c=2", "c=3"],
          cells: [
            [
              { value: "C(0,0)=1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "C(1,0)=1", highlight: "dim" },
              { value: "C(1,1)=1", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "C(2,0)=1", highlight: "accent" },
              { value: "C(2,1)=2", highlight: "accent" },
              { value: "C(2,2)=1", highlight: "accent" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "C(3,0)=1", highlight: "warn" },
              { value: "C(3,1)=3", highlight: "warn" },
              { value: "C(3,2)=3", highlight: "warn" },
              { value: "C(3,3)=1", highlight: "warn" },
            ],
          ],
          footnote: "Recomputing nCr per cell costs O(c) per entry -> O(N^3) total work.",
        },
        components: [
          { label: "nCr(r, c) Helper", desc: "Recomputes factorial ratios from 1 for every individual cell." },
          { label: "Triple Nested Loop", desc: "Outer r, middle c, inner i inside nCr create O(N^3) time." },
        ],
        walkthroughSteps: [
          "For row r = 0..3 and col c = 0..r, call nCr(r, c) independently.",
          "For example, at (3, 1), compute 1 * 3 / 1 = 3; at (3, 2), symmetry yields C(3, 1) = 3.",
          "Total operations scale cubically as O(N^3) across all N(N+1)/2 output cells.",
        ],
      },
      algorithm: {
        steps: [
          "Define helper `nCr(n, r)` returning `C(n, min(r, n - r))` via iterative multiplication/division.",
          "Initialize 2D output list `ans`.",
          "For `r = 0` to `n - 1`: create `row`, push `nCr(r, c)` for `c = 0 .. r`, and append `row` to `ans`.",
          "Return `ans`.",
        ],
        pseudocode: `function nCr(n, k):
    k = min(k, n - k)
    res = 1
    for i = 0 to k - 1:
        res = res * (n - i) / (i + 1)
    return int(res)

function pascalTriangleIIIBrute(n):
    ans = []
    for r = 0 to n - 1:
        row = []
        for c = 0 to r:
            row.append(nCr(r, c))
        ans.append(row)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    int nCr(int n, int k) {
        k = min(k, n - k);
        long long res = 1;
        for (int i = 0; i < k; ++i) {
            res = res * (n - i) / (i + 1);
        }
        return static_cast<int>(res);
    }

public:
    vector<vector<int>> pascalTriangleIII(int n) {
        vector<vector<int>> ans;
        ans.reserve(n);
        for (int r = 0; r < n; ++r) {
            vector<int> row;
            row.reserve(r + 1);
            for (int c = 0; c <= r; ++c) {
                row.push_back(nCr(r, c));
            }
            ans.push_back(move(row));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int nCr(int n, int k) {
        k = Math.min(k, n - k);
        long res = 1;
        for (int i = 0; i < k; i++) {
            res = res * (n - i) / (i + 1);
        }
        return (int) res;
    }

    public List<List<Integer>> pascalTriangleIII(int n) {
        List<List<Integer>> ans = new ArrayList<>(n);
        for (int r = 0; r < n; r++) {
            List<Integer> row = new ArrayList<>(r + 1);
            for (int c = 0; c <= r; c++) {
                row.add(nCr(r, c));
            }
            ans.add(row);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Calling `nCr(r, c)` inside a nested `(r, c)` loop adds a third `O(r)` loop, inflating runtime to `O(N^3)`.",
          "Using `long long` / `long` inside `nCr` keeps intermediate products overflow-free.",
        ],
        equivalenceNote:
          "C++ and Java compute each `(r, c)` entry independently via `nCr(r, c)` in `O(N^3)` total time.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(1) auxiliary (+ O(N^2) output)",
        timeExplanation:
          "There are `O(N^2)` cells and each cell's `nCr(r, c)` call takes `O(min(c, r - c)) = O(N)` steps.",
        spaceExplanation:
          "Only constant temporary scalars are used outside the required `O(N^2)` output triangle.",
      },
    },
    optimized: {
      label: "Row-by-Row Dynamic Programming from Previous Row",
      intuition: {
        thinking:
          "When building all `n` rows together, row `r - 1` is already sitting right in `ans`! Every interior entry `row[c]` is simply `ans[r - 1][c - 1] + ans[r - 1][c]`.",
        bruteForceBottleneck:
          "Recomputing `nCr(r, c)` independently for each cell repeats `O(R)` work `O(N^2)` times (`O(N^3)` total).",
        coreIdea:
          "Build `ans` top-down row by row (`r = 0 .. n - 1`). Start each row with `1`s at both ends (`c = 0` and `c = r`), and fill interior cells `c = 1 .. r - 1` in `O(1)` each by adding the two parents from `ans[r - 1]`.",
        eliminatedWork:
          "Eliminates the inner `nCr` loop completely, turning `O(N)` work per cell into a single `O(1)` addition and reducing total runtime from `O(N^3)` to optimal `O(N^2)`.",
        techniqueUsed: "Bottom-Up Triangular Dynamic Programming",
        whyItWorks:
          "Because `ans[r - 1]` is already finalized before row `r` begins, Pascal's identity `C(r, c) = C(r - 1, c - 1) + C(r - 1, c)` evaluates every cell in a single addition with zero divisions or multiplication overflow.",
        comparisonWithBruteForce:
          "Reduces asymptotic time complexity from `O(N^3)` to optimal `O(N^2)` (matching the output size `N(N + 1)/2`).",
      },
      visual: {
        title: "Row-by-Row DP Transition for n = 4",
        caption: "Each interior cell sums the two parents directly above it in O(1).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["row 1", "row 2", "row 3", "row 4"],
          colHeaders: ["c=0", "c=1", "c=2", "c=3"],
          cells: [
            [
              { value: "1", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1+1=2", highlight: "accent" },
              { value: "1", highlight: "success" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1+2=3", highlight: "warn" },
              { value: "2+1=3", highlight: "warn" },
              { value: "1", highlight: "success" },
            ],
          ],
          footnote: "Every cell computed once in O(1) -> O(N^2) total.",
        },
        components: [
          { label: "Boundary 1s", desc: "First and last elements of every row are fixed to 1." },
          { label: "Parent Sum Transition", desc: "ans[r][c] = ans[r-1][c-1] + ans[r-1][c] for 1 <= c < r." },
        ],
        walkthroughSteps: [
          "Push row 1 ([1]) and row 2 ([1, 1]).",
          "Build row 3 using row 2 parents: [1, 1+1, 1] = [1, 2, 1].",
          "Build row 4 using row 3 parents: [1, 1+2, 2+1, 1] = [1, 3, 3, 1] in O(N^2) total time.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 2D output list `ans`.",
          "For `r = 0` to `n - 1`: create `row` of size `r + 1` initialized with `1` at `c = 0` and `c = r`.",
          "For `c = 1` to `r - 1`: set `row[c] = ans[r - 1][c - 1] + ans[r - 1][c]`.",
          "Append `row` to `ans` and return `ans` after the outer loop.",
        ],
        pseudocode: `function pascalTriangleIII(n):
    ans = []
    for r = 0 to n - 1:
        row = array of size r + 1 filled with 1
        for c = 1 to r - 1:
            row[c] = ans[r - 1][c - 1] + ans[r - 1][c]
        ans.append(row)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> pascalTriangleIII(int n) {
        vector<vector<int>> ans;
        ans.reserve(n);

        for (int r = 0; r < n; ++r) {
            vector<int> row(r + 1, 1);
            // Interior entries sum the two adjacent entries in the previous row
            for (int c = 1; c < r; ++c) {
                row[c] = ans[r - 1][c - 1] + ans[r - 1][c];
            }
            ans.push_back(move(row));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> pascalTriangleIII(int n) {
        List<List<Integer>> ans = new ArrayList<>(n);

        for (int r = 0; r < n; r++) {
            List<Integer> row = new ArrayList<>(r + 1);
            row.add(1);
            // Interior entries sum the two adjacent entries in the previous row
            if (r > 0) {
                List<Integer> prev = ans.get(r - 1);
                for (int c = 1; c < r; c++) {
                    row.add(prev.get(c - 1) + prev.get(c));
                }
                row.add(1);
            }
            ans.add(row);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Guard `if (r > 0)` in Java avoids appending a duplicate trailing `1` for row `r = 0` (`[1]`, not `[1, 1]`).",
          "Because output size itself is `N * (N + 1) / 2`, `O(N^2)` time is information-theoretically optimal.",
        ],
        equivalenceNote:
          "C++ (`vector<vector<int>>`) and Java (`List<List<Integer>>`) both compute every row from `ans[r - 1]` in `O(N^2)` time.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1) auxiliary (+ O(N^2) output)",
        timeExplanation:
          "Computes `1 + 2 + ... + N = N(N + 1)/2` entries with `O(1)` addition per entry.",
        spaceExplanation:
          "No auxiliary structures beyond the `N(N + 1)/2`-element output triangle.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Independent `nCr(r, c)` computation per cell",
          optimized: "Row-by-row DP summing `ans[r - 1][c - 1] + ans[r - 1][c]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^3)`",
          optimized: "`O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary + `O(N^2)` output",
          optimized: "`O(1)` auxiliary + `O(N^2)` output",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero dependency between rows",
          optimized: "Optimal `O(N^2)` time with addition only (no multiplication/division overflow)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Cubic `O(N^3)` runtime repeats multiplicative loops per cell",
          optimized: "Requires previous row to generate the current row",
        },
      ],
      preferableReason:
        "Bottom-up row DP achieves the `Theta(N^2)` lower bound imposed by output size using simple integer additions.",
      tradeoffNote:
        "You can also build each row via `val = val * (r - c + 1) / c` in `O(N^2)` total time, though DP addition avoids overflow entirely even under modular arithmetic.",
    },
    takeaways: {
      keyConcept:
        "Contrast the three Pascal variants: single cell -> `O(R)` via `nCr`; single row -> `O(R)` via ratio recurrence; full triangle -> `O(N^2)` via previous-row DP.",
      algorithmicPattern: "Bottom-Up Triangular DP",
      commonMistakes: [
        "Appending two `1`s on row `r = 0` (`[1, 1]` instead of `[1]`) when building rows dynamically.",
        "Using `nCr` per cell instead of reusing the previously built row, causing `O(N^3)` complexity.",
      ],
      edgeCases: [
        "`n = 1` -> `[[1]]` (only a single element in row 0).",
        "`n = 30` -> largest elements fit within signed 32-bit int (`C(29, 14) = 77558760`).",
      ],
      interviewTips: [
        "Present the trio of Pascal problems together—interviewers often ask all three incrementally as follow-ups.",
        "Point out why `O(N^2)` is optimal here: you cannot print `N(N + 1)/2` numbers faster than `Omega(N^2)`.",
      ],
      relatedProblemIds: ["pascals-triangle-i", "pascals-triangle-ii", "print-the-matrix-in-spiral-manner"],
    },
  },

  {
    id: "rotate-matrix-by-90-degrees",
    sequenceNumber: 86,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Rotate matrix by 90 degrees",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rotate-matrix-by-90-degrees",
      leetcodeUrl: "https://leetcode.com/problems/rotate-image/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/rotate-matrix-90-degrees-clockwise",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x n` 2D integer matrix, rotate its elements 90 degrees clockwise strictly in-place so the input matrix is modified directly without allocating another 2D matrix.",
      inputFormat:
        "A square `n x n` integer matrix `matrix` (`1 <= n <= 100`).",
      outputFormat:
        "Modify `matrix` in place to reflect a 90-degree clockwise rotation (void return).",
      constraints: [
        "n == matrix.length",
        "n == matrix[i].length",
        "1 <= n <= 100",
        "-10^4 <= matrix[i][j] <= 10^4",
      ],
      examples: [
        {
          input: "matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]",
          output: "[[7, 4, 1], [8, 5, 2], [9, 6, 3]]",
          explanation:
            "Row 0 [1, 2, 3] moves to column 2; row 1 [4, 5, 6] to column 1; row 2 [7, 8, 9] to column 0.",
        },
        {
          input: "matrix = [[0, 1, 1, 2], [2, 0, 3, 1], [4, 5, 0, 5], [5, 6, 7, 0]]",
          output: "[[5, 4, 2, 0], [6, 5, 0, 1], [7, 0, 3, 1], [0, 5, 1, 2]]",
          explanation:
            "Each row `i` becomes column `n - 1 - i` top-to-bottom after clockwise rotation.",
        },
      ],
      starterSignatureNote:
        "C++: `void rotateMatrix(vector<vector<int>>& matrix)` | Java: `public void rotateMatrix(int[][] matrix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Out-of-Place Copy via Coordinate Mapping",
      intuition: {
        thinking:
          "Before trying to swap elements in place without overwriting unread values, just write every element to its rotated coordinates `(j, n - 1 - i)` in a fresh `n x n` matrix and copy back!",
        coreIdea:
          "Allocate a temporary `n x n` matrix `rotated`. For every cell `(i, j)`, assign `rotated[j][n - 1 - i] = matrix[i][j]`, then copy `rotated` back into `matrix`.",
        whyItWorks:
          "Rotating row `i` clockwise 90 degrees maps it to column `n - 1 - i`, with column `j` becoming the new row index `j`. Writing to a separate array avoids clobbering unread cells.",
      },
      visual: {
        title: "Out-of-Place Coordinate Mapping rotated[j][n-1-i] = matrix[i][j]",
        caption: "Row 0 [1,2,3] maps to column 2; row 2 [7,8,9] maps to column 0.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["i=0", "i=1", "i=2"],
          colHeaders: ["j=0", "j=1", "j=2"],
          cells: [
            [
              { value: "7 <- (2,0)", highlight: "warn" },
              { value: "4 <- (1,0)", highlight: "accent" },
              { value: "1 <- (0,0)", highlight: "success" },
            ],
            [
              { value: "8 <- (2,1)", highlight: "warn" },
              { value: "5 <- (1,1)", highlight: "dim" },
              { value: "2 <- (0,1)", highlight: "success" },
            ],
            [
              { value: "9 <- (2,2)", highlight: "warn" },
              { value: "6 <- (1,2)", highlight: "accent" },
              { value: "3 <- (0,2)", highlight: "success" },
            ],
          ],
          footnote: "Requires an extra n x n matrix before copying back to matrix.",
        },
        components: [
          { label: "rotated[n][n] Buffer", desc: "Stores rotated values so original cells are never overwritten early." },
          { label: "Index Formula (j, n-1-i)", desc: "Exact mapping for 90-degree clockwise rotation." },
        ],
        walkthroughSteps: [
          "Read matrix[0][0..2] = 1, 2, 3 and write to rotated[0..2][2].",
          "Read rows 1 and 2 similarly into columns 1 and 0 of rotated.",
          "Copy rotated back into matrix, consuming O(N^2) extra space.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = matrix.length` and allocate an `n x n` matrix `rotated`.",
          "For `i = 0 .. n - 1` and `j = 0 .. n - 1`, set `rotated[j][n - 1 - i] = matrix[i][j]`.",
          "Copy all entries from `rotated` back into `matrix`.",
        ],
        pseudocode: `function rotateMatrixBrute(matrix):
    n = length(matrix)
    rotated = n x n array
    for i = 0 to n - 1:
        for j = 0 to n - 1:
            rotated[j][n - 1 - i] = matrix[i][j]
    copy rotated into matrix`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void rotateMatrix(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());
        vector<vector<int>> rotated(n, vector<int>(n));

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j) {
                rotated[j][n - 1 - i] = matrix[i][j];
            }
        }
        matrix = move(rotated);
    }
};`,
        java: `import java.util.*;

class Solution {
    public void rotateMatrix(int[][] matrix) {
        int n = matrix.length;
        int[][] rotated = new int[n][n];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                rotated[j][n - 1 - i] = matrix[i][j];
            }
        }
        for (int i = 0; i < n; i++) {
            System.arraycopy(rotated[i], 0, matrix[i], 0, n);
        }
    }
}`,
        lineByLineNotes: [
          "Violates the strict in-place `O(1)` extra space constraint because `rotated` takes `N^2` memory.",
          "In Java, copying row-by-row back into `matrix` is mandatory since reassigning the local parameter reference `matrix = rotated` would not affect the caller's array.",
        ],
        equivalenceNote:
          "C++ and Java perform identical `(i, j) -> (j, n - 1 - i)` writes into an `N x N` temporary grid and update `matrix`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "Touches every cell once to fill `rotated` and once to copy back.",
        spaceExplanation:
          "Allocates an auxiliary `N x N` matrix.",
      },
    },
    optimized: {
      label: "In-Place Matrix Transpose + Reverse Each Row",
      intuition: {
        thinking:
          "Can we break the rotation `(i, j) -> (j, n - 1 - i)` into two elementary in-place reflections that need zero extra matrix?",
        bruteForceBottleneck:
          "Writing directly to `(j, n - 1 - i)` in a separate grid consumes `O(N^2)` extra memory.",
        coreIdea:
          "First transpose `matrix` across its main diagonal by swapping `matrix[i][j]` with `matrix[j][i]` for all `0 <= i < j < n` (mapping `(i, j) -> (j, i)`). Then reverse every row horizontally (mapping `(j, i) -> (j, n - 1 - i)`).",
        eliminatedWork:
          "Eliminates the entire `O(N^2)` temporary grid and the final copy-back pass, performing the rotation strictly in place.",
        techniqueUsed: "In-Place Transpose + Row Reversal Symmetry",
        whyItWorks:
          "Composing the two involutions `(i, j) -> (j, i)` (transpose) and `(r, c) -> (r, n - 1 - c)` (horizontal mirror) maps `(i, j)` directly to `(j, n - 1 - i)`—the exact 90-degree clockwise transform!",
        comparisonWithBruteForce:
          "Matches optimal `O(N^2)` runtime while slashing extra memory from `O(N^2)` down to `O(1)`.",
      },
      visual: {
        title: "In-Place Transpose + Row Reverse on [[1,2,3],[4,5,6],[7,8,9]]",
        caption: "Step 1 swaps across main diagonal; Step 2 reverses every row horizontally.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Original Matrix",
              statusNote: "Input 3x3 rows: [1,2,3] / [4,5,6] / [7,8,9]",
              cells: [
                { label: "1 2 3", highlight: "dim" },
                { label: "4 5 6", highlight: "dim" },
                { label: "7 8 9", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Step 1: Transpose (j > i)",
              statusNote: "Swap (2,4), (3,7), (6,8)",
              cells: [
                { label: "1 4 7", highlight: "accent" },
                { label: "2 5 8", highlight: "accent" },
                { label: "3 6 9", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 2: Reverse Each Row",
              statusNote: "Flip left-right -> 90 deg clockwise complete!",
              cells: [
                { label: "7 4 1", highlight: "success" },
                { label: "8 5 2", highlight: "success" },
                { label: "9 6 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Upper-Triangle Transpose", desc: "Loop j from i+1 to n-1 so every pair swaps once, never twice." },
          { label: "Two-Pointer Row Reverse", desc: "Reverses each row [0..n-1] in place using O(1) temp swaps." },
        ],
        walkthroughSteps: [
          "Transpose swaps (0,1)<->(1,0) [2<->4], (0,2)<->(2,0) [3<->7], and (1,2)<->(2,1) [6<->8].",
          "Transposed rows become [1,4,7], [2,5,8], [3,6,9].",
          "Reversing each row yields [[7,4,1], [8,5,2], [9,6,3]] in O(1) auxiliary space.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = matrix.length` (the square matrix dimension).",
          "Transpose in place across the main diagonal: for `i = 0 .. n - 1` and `j = i + 1 .. n - 1`, swap `matrix[i][j]` with `matrix[j][i]`.",
          "Reverse every row `matrix[i]` (`i = 0 .. n - 1`) in place using two pointers `left = 0` and `right = n - 1`.",
        ],
        pseudocode: `function rotateMatrix(matrix):
    n = length(matrix)
    // Step 1: Transpose
    for i = 0 to n - 1:
        for j = i + 1 to n - 1:
            swap(matrix[i][j], matrix[j][i])
    // Step 2: Reverse each row
    for i = 0 to n - 1:
        reverse(matrix[i])`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void rotateMatrix(vector<vector<int>>& matrix) {
        int n = static_cast<int>(matrix.size());

        // Step 1: Transpose across the main diagonal (upper triangle only)
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                swap(matrix[i][j], matrix[j][i]);
            }
        }

        // Step 2: Reverse each row to achieve 90-degree clockwise rotation
        for (int i = 0; i < n; ++i) {
            reverse(matrix[i].begin(), matrix[i].end());
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void rotateMatrix(int[][] matrix) {
        int n = matrix.length;

        // Step 1: Transpose across the main diagonal (upper triangle only)
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int tmp = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = tmp;
            }
        }

        // Step 2: Reverse each row to achieve 90-degree clockwise rotation
        for (int i = 0; i < n; i++) {
            int left = 0, right = n - 1;
            while (left < right) {
                int tmp = matrix[i][left];
                matrix[i][left] = matrix[i][right];
                matrix[i][right] = tmp;
                left++;
                right--;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Starting the inner transpose loop at `j = i + 1` ensures each off-diagonal pair `(i, j)` is swapped exactly once (starting at `j = 0` would swap twice and revert to the original matrix!).",
          "To rotate 90 degrees counter-clockwise instead, reverse each row first and then transpose (or transpose first, then reverse each column).",
        ],
        equivalenceNote:
          "C++ (`std::reverse`) and Java (two-pointer row swap) both perform an upper-triangle transpose followed by row reversals in `O(1)` space.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Transpose performs `N(N - 1)/2` swaps and row reversal performs `N * (N / 2)` swaps, totaling `Theta(N^2)`.",
        spaceExplanation:
          "Only loop counters and a single scalar swap temporary are used.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Allocate `rotated[n][n]`, write `(j, n - 1 - i)`, copy back",
          optimized: "In-place upper-triangle transpose + reverse each row",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N^2)` auxiliary",
          optimized: "`O(1)` auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct coordinate formula `(j, n - 1 - i)` is easy to extend to rectangular `M x N` matrices",
          optimized: "Strictly in-place (`O(1)` space), super concise, cache-local row reversal",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails the in-place requirement (`O(N^2)` heap allocation)",
          optimized: "Requires a square `N x N` matrix for in-place transposition",
        },
      ],
      preferableReason:
        "Transpose-then-reverse satisfies the strict in-place `O(1)` memory requirement cleanly without complex 4-way cycle index arithmetic.",
      tradeoffNote:
        "An alternative `O(1)`-space method performs 4-way concentric layer swaps directly, touching each cell once instead of twice; however, transpose + reverse is far less error-prone in interviews.",
    },
    takeaways: {
      keyConcept:
        "Clockwise 90-degree rotation decomposes cleanly into two in-place operations: Transpose (`(i, j) <-> (j, i)`) followed by Row Reversal.",
      algorithmicPattern: "In-Place Matrix Transformation via Reflection Composition",
      commonMistakes: [
        "Looping `j = 0 .. n - 1` during transpose—swapping both `(i, j)` and `(j, i)` cancels out and leaves the matrix unchanged!",
        "Using `matrix = rotated` in Java, which only rebinds the local parameter instead of mutating the caller's matrix.",
      ],
      edgeCases: [
        "`1 x 1` matrix `[[5]]` -> `j = i + 1` loop doesn't run, row reverse `0 < 0` doesn't run, stays `[[5]]`.",
        "Even vs odd `n` (`n = 2`, `n = 4`): middle elements or 2x2 cores rotate identically without special casing.",
      ],
      interviewTips: [
        "Know both directions immediately: Clockwise = Transpose + Reverse Rows; Counter-Clockwise = Transpose + Reverse Columns (or Reverse Rows + Transpose).",
        "Mention the 4-way cycle swap alternative if asked how to reduce total writes by half.",
      ],
      relatedProblemIds: ["print-the-matrix-in-spiral-manner", "set-matrix-zeroes", "left-rotate-array"],
    },
  },

  {
    id: "set-matrix-zeroes",
    sequenceNumber: 87,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Set Matrix Zeroes",
    difficulty: "Core",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/set-matrix-zeroes",
      leetcodeUrl: "https://leetcode.com/problems/set-matrix-zeroes/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/set-matrix-zeroes",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `m x n` integer matrix, whenever an entry equals `0`, set every element in its entire row and entire column to `0`. Perform the modification strictly in-place.",
      inputFormat:
        "A 2D integer matrix `matrix` of dimensions `m x n` (`1 <= m, n <= 200`, values span the full 32-bit signed integer range).",
      outputFormat:
        "Modify `matrix` in place (void return) so any row or column originally containing at least one `0` becomes all `0`s.",
      constraints: [
        "m == matrix.length",
        "n == matrix[0].length",
        "1 <= m, n <= 200",
        "-2^31 <= matrix[i][j] <= 2^31 - 1",
      ],
      examples: [
        {
          input: "matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]",
          output: "[[1, 0, 1], [0, 0, 0], [1, 0, 1]]",
          explanation:
            "Original zero at (1, 1) forces all of row 1 and column 1 to become 0.",
        },
        {
          input: "matrix = [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]",
          output: "[[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]",
          explanation:
            "Original zeros at (0, 0) and (0, 3) zero out row 0 as well as columns 0 and 3.",
        },
      ],
      starterSignatureNote:
        "C++: `void setZeroes(vector<vector<int>>& matrix)` | Java: `public void setZeroes(int[][] matrix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Snapshot Copy + Row/Column Zero Sweeps",
      intuition: {
        thinking:
          "If we zero out rows and columns immediately while scanning, newly written zeros will falsely trigger cascading zeroing of the rest of the matrix! Snapshot the original zeros first.",
        coreIdea:
          "Copy `matrix` into `snapshot` (or record original zero coordinates). For every `(r, c)` where `snapshot[r][c] == 0`, overwrite all cells in row `r` and column `c` of `matrix` with `0`.",
        whyItWorks:
          "Consulting the immutable `snapshot` prevents newly written zeros from cascading, and works cleanly even when matrix entries include negative values or `-2^31` (where sentinel marking fails).",
      },
      visual: {
        title: "Snapshot Sweep on [[1,1,1],[1,0,1],[1,1,1]]",
        caption: "Only original zero at (1,1) in snapshot drives row 1 & col 1 clearing in matrix.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["row 0", "row 1", "row 2"],
          colHeaders: ["col 0", "col 1", "col 2"],
          cells: [
            [
              { value: "1", highlight: "dim" },
              { value: "0 (col 1)", highlight: "accent" },
              { value: "1", highlight: "dim" },
            ],
            [
              { value: "0 (row 1)", highlight: "accent" },
              { value: "0 (orig)", highlight: "warn" },
              { value: "0 (row 1)", highlight: "accent" },
            ],
            [
              { value: "1", highlight: "dim" },
              { value: "0 (col 1)", highlight: "accent" },
              { value: "1", highlight: "dim" },
            ],
          ],
          footnote: "snapshot[m][n] consumes O(M*N) memory and repeated sweeps take up to O(M*N*(M+N)) time.",
        },
        components: [
          { label: "snapshot[m][n]", desc: "Preserves original matrix values so zeroing doesn't cascade." },
          { label: "Row & Col Clear Loops", desc: "Sweeps M+N cells for every original zero encountered." },
        ],
        walkthroughSteps: [
          "Clone matrix into snapshot[3][3].",
          "Scan snapshot and find original 0 only at (1, 1).",
          "Loop over row 1 and col 1 in matrix to set them to 0 -> [[1,0,1],[0,0,0],[1,0,1]].",
        ],
      },
      algorithm: {
        steps: [
          "Create a deep copy `snapshot` of `matrix`.",
          "Iterate `r = 0 .. m - 1` and `c = 0 .. n - 1`.",
          "Whenever `snapshot[r][c] == 0`, set `matrix[r][k] = 0` for all `k` and `matrix[k][c] = 0` for all `k`.",
        ],
        pseudocode: `function setZeroesBrute(matrix):
    m = rows(matrix), n = cols(matrix)
    snapshot = copy(matrix)
    for r = 0 to m - 1:
        for c = 0 to n - 1:
            if snapshot[r][c] == 0:
                for col = 0 to n - 1: matrix[r][col] = 0
                for row = 0 to m - 1: matrix[row][c] = 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        vector<vector<int>> snapshot = matrix;

        for (int r = 0; r < m; ++r) {
            for (int c = 0; c < n; ++c) {
                if (snapshot[r][c] == 0) {
                    for (int col = 0; col < n; ++col) matrix[r][col] = 0;
                    for (int row = 0; row < m; ++row) matrix[row][c] = 0;
                }
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        int[][] snapshot = new int[m][n];
        for (int i = 0; i < m; i++) {
            System.arraycopy(matrix[i], 0, snapshot[i], 0, n);
        }

        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (snapshot[r][c] == 0) {
                    for (int col = 0; col < n; col++) matrix[r][col] = 0;
                    for (int row = 0; row < m; row++) matrix[row][c] = 0;
                }
            }
        }
    }
}`,
        lineByLineNotes: [
          "Avoids sentinel traps (`-1` or `INT_MIN`) completely, which is vital since `-2^31 <= matrix[i][j] <= 2^31 - 1`.",
          "Repeatedly zeroing rows and columns when many zeros exist costs `O(M * N * (M + N))` time plus `O(M * N)` space.",
        ],
        equivalenceNote:
          "C++ and Java both snapshot the input matrix and clear each original zero's entire row and column.",
      },
      complexity: {
        time: "O(M * N * (M + N))",
        space: "O(M * N)",
        timeExplanation:
          "In the worst case (many zeros), each of up to `M * N` zeros triggers `M + N` row/column assignments.",
        spaceExplanation:
          "Allocates an `M x N` deep copy `snapshot` of the matrix.",
      },
    },
    optimized: {
      label: "In-Place First Row & Column Markers with col0 Flag",
      intuition: {
        thinking:
          "We really only need two boolean arrays (`rowZero[m]` and `colZero[n]`). Wait—can we reuse row 0 and column 0 of the matrix itself as those marker arrays?",
        bruteForceBottleneck:
          "Maintaining an `M x N` snapshot (or even `M + N` external marker arrays) uses extra heap memory and redundant sweeps.",
        coreIdea:
          "Use column 0 (`matrix[r][0]`) to record whether row `r` should be zeroed, and row 0 (`matrix[0][c]`) for column `c`—keeping one separate boolean `col0` for column 0 itself so `(0, 0)` doesn't conflate row 0 with column 0! Update interior `[1..m-1][1..n-1]` first, then row 0, then column 0.",
        eliminatedWork:
          "Eliminates both the `O(M * N)` snapshot and external `O(M + N)` marker arrays, and touches each cell a small constant number of times (`O(M * N)` total).",
        techniqueUsed: "In-Place Header Row/Column Bitmask Reuse",
        whyItWorks:
          "Separating `col0` (tracks column 0) from `matrix[0][0]` (tracks row 0) prevents ambiguity at `(0, 0)`. Zeroing the inner submatrix `[1..m-1][1..n-1]` BEFORE row 0 and column 0 preserves the marker bits until they are no longer needed.",
        comparisonWithBruteForce:
          "Speeds up worst-case time from `O(M * N * (M + N))` to `O(M * N)` and cuts auxiliary space from `O(M * N)` to `O(1)`.",
      },
      visual: {
        title: "First-Row/Col In-Place Markers on [[1,1,1],[1,0,1],[1,1,1]]",
        caption: "Row 0 & Col 0 store zero markers; col0 flag isolates column 0 from matrix[0][0].",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["row 0 (col marks)", "row 1", "row 2"],
          colHeaders: ["col 0 (row marks)", "col 1", "col 2"],
          cells: [
            [
              { value: "1 (row0!=0)", highlight: "dim" },
              { value: "0 (mark c1)", highlight: "warn" },
              { value: "1", highlight: "dim" },
            ],
            [
              { value: "0 (mark r1)", highlight: "warn" },
              { value: "0 (orig)", highlight: "accent" },
              { value: "0 (via r1)", highlight: "success" },
            ],
            [
              { value: "1", highlight: "dim" },
              { value: "0 (via c1)", highlight: "success" },
              { value: "1", highlight: "dim" },
            ],
          ],
          footnote: "col0 = false (no zero in col 0), matrix[0][0] = 1 -> row 0 & col 0 keep non-zero cells untouched.",
        },
        components: [
          { label: "matrix[r][0] & matrix[0][c]", desc: "Act as in-place row/column zero flags without any sentinel values." },
          { label: "col0 Flag", desc: "Separates column 0 state from row 0 state stored in matrix[0][0]." },
        ],
        walkthroughSteps: [
          "Scan all cells: (1,1)==0 marks matrix[1][0]=0 and matrix[0][1]=0; col0 stays false.",
          "Pass 2 scans inner cells (1..2, 1..2): zeros (1,2) via matrix[1][0]==0 and (2,1) via matrix[0][1]==0.",
          "Pass 3/4 check matrix[0][0]!=0 and col0==false, leaving outer cells intact -> [[1,0,1],[0,0,0],[1,0,1]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `col0 = false`.",
          "Scan `r = 0 .. m - 1`: if `matrix[r][0] == 0`, set `col0 = true`. Then scan `c = 1 .. n - 1`: if `matrix[r][c] == 0`, set `matrix[r][0] = 0` and `matrix[0][c] = 0`.",
          "Scan inner cells `r = 1 .. m - 1`, `c = 1 .. n - 1`: if `matrix[r][0] == 0 || matrix[0][c] == 0`, set `matrix[r][c] = 0`.",
          "If `matrix[0][0] == 0`, zero out row `0` (`c = 0 .. n - 1`).",
          "If `col0`, zero out column `0` (`r = 0 .. m - 1`).",
        ],
        pseudocode: `function setZeroes(matrix):
    m = rows(matrix), n = cols(matrix)
    col0 = false
    for r = 0 to m - 1:
        if matrix[r][0] == 0: col0 = true
        for c = 1 to n - 1:
            if matrix[r][c] == 0:
                matrix[r][0] = 0
                matrix[0][c] = 0
    for r = 1 to m - 1:
        for c = 1 to n - 1:
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
    if matrix[0][0] == 0:
        for c = 0 to n - 1: matrix[0][c] = 0
    if col0:
        for r = 0 to m - 1: matrix[r][0] = 0`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int m = static_cast<int>(matrix.size());
        int n = static_cast<int>(matrix[0].size());
        bool col0 = false;

        // Pass 1: record zero markers in first row/col and col0 flag
        for (int r = 0; r < m; ++r) {
            if (matrix[r][0] == 0) {
                col0 = true;
            }
            for (int c = 1; c < n; ++c) {
                if (matrix[r][c] == 0) {
                    matrix[r][0] = 0;
                    matrix[0][c] = 0;
                }
            }
        }

        // Pass 2: zero interior submatrix using row/col markers
        for (int r = 1; r < m; ++r) {
            for (int c = 1; c < n; ++c) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) {
                    matrix[r][c] = 0;
                }
            }
        }

        // Pass 3: update row 0 first (depends on matrix[0][0]), then col 0 (depends on col0)
        if (matrix[0][0] == 0) {
            for (int c = 0; c < n; ++c) {
                matrix[0][c] = 0;
            }
        }
        if (col0) {
            for (int r = 0; r < m; ++r) {
                matrix[r][0] = 0;
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length;
        int n = matrix[0].length;
        boolean col0 = false;

        // Pass 1: record zero markers in first row/col and col0 flag
        for (int r = 0; r < m; r++) {
            if (matrix[r][0] == 0) {
                col0 = true;
            }
            for (int c = 1; c < n; c++) {
                if (matrix[r][c] == 0) {
                    matrix[r][0] = 0;
                    matrix[0][c] = 0;
                }
            }
        }

        // Pass 2: zero interior submatrix using row/col markers
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) {
                    matrix[r][c] = 0;
                }
            }
        }

        // Pass 3: update row 0 first (depends on matrix[0][0]), then col 0 (depends on col0)
        if (matrix[0][0] == 0) {
            for (int c = 0; c < n; c++) {
                matrix[0][c] = 0;
            }
        }
        if (col0) {
            for (int r = 0; r < m; r++) {
                matrix[r][0] = 0;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Starting the inner scan at `c = 1` prevents `matrix[r][0] == 0` from falsely setting `matrix[0][0] = 0` and clearing row 0 unnecessarily.",
          "Updating row 0 (`matrix[0][0] == 0`) BEFORE column 0 (`col0`) ensures `col0` never overwrites `matrix[0][0]` before row 0 reads it.",
        ],
        equivalenceNote:
          "C++ and Java execute identical 3-pass in-place header-marker updates with a separate `col0` boolean.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(1)",
        timeExplanation:
          "Two full `M * N` matrix passes plus one row-0 (`N`) and col-0 (`M`) pass equals `O(M * N)`.",
        spaceExplanation:
          "Only a single boolean `col0` and loop counters are allocated outside `matrix`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Clone `snapshot[m][n]` and sweep zero rows/cols",
          optimized: "Use row 0 + col 0 as in-place markers plus `col0` flag",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(M * N * (M + N))`",
          optimized: "`O(M * N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(M * N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple logic without overlapping marker corner cases",
          optimized: "Optimal `O(M * N)` time and strict `O(1)` extra space for full 32-bit int inputs",
        },
        {
          parameter: "Limitations",
          bruteForce: "High extra memory and repeated row/col sweeps",
          optimized: "Order of updating inner cells -> row 0 -> col 0 must be strictly respected",
        },
      ],
      preferableReason:
        "Reusing the first row and column with a dedicated `col0` flag reduces time to `O(M * N)` and memory to `O(1)` without relying on sentinel values.",
      tradeoffNote:
        "A middle-ground solution keeps separate boolean arrays `rowZero[m]` and `colZero[n]` (`O(M * N)` time, `O(M + N)` space)—easier to code under pressure when `O(M + N)` space is permitted.",
    },
    takeaways: {
      keyConcept:
        "Reclaim row 0 and column 0 of the matrix itself as `O(1)` marker arrays, separating `(0, 0)` overlap with a dedicated `col0` boolean.",
      algorithmicPattern: "In-Place Header Row/Column Marker Reuse",
      commonMistakes: [
        "Marking zeros with a magic sentinel like `-1` or `INT_MIN`—fails whenever input contains that value (constraints allow full `[-2^31, 2^31 - 1]`).",
        "Zeroing column 0 before checking `matrix[0][0]`, which corrupts the row-0 flag when `col0` is true.",
      ],
      edgeCases: [
        "`1 x 1` matrix `[[1]]` or `[[0]]` -> handled cleanly without out-of-bounds access.",
        "Zero in column 0 (`[[1, 2], [0, 3]]`) -> must NOT clear row 0; zero in row 0 (`[[1, 0], [2, 3]]`) -> must NOT clear column 0.",
      ],
      interviewTips: [
        "Walk the interviewer through the progression: `O(M*N)` snapshot -> `O(M+N)` `row[] + col[]` boolean arrays -> `O(1)` in-place `col0` trick.",
        "Trace both `[[1,0],[2,3]]` and `[[1,2],[0,3]]` on the whiteboard to verify why `c` starts at `1` and row 0 updates before col 0.",
      ],
      relatedProblemIds: ["rotate-matrix-by-90-degrees", "print-the-matrix-in-spiral-manner", "move-zeros-to-end"],
    },
  },
  {
    id: "two-sum",
    sequenceNumber: 88,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Two Sum",
    difficulty: "Basic",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/two-sum",
      leetcodeUrl: "https://leetcode.com/problems/two-sum/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/two-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `target`, return the 0-indexed positions `[i, j]` (`i != j`) of the two distinct elements whose sum equals `target`. Every test case guarantees exactly one valid pair, and indices may be returned in any order.",
      inputFormat:
        "An integer array `nums` (`2 <= nums.length <= 10^5`) and an integer `target`.",
      outputFormat:
        "Return a 2-element integer array/vector containing the 0-based indices of the unique pair summing to `target`.",
      constraints: [
        "2 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "-10^5 <= target <= 10^5",
        "Exactly one valid pair exists",
      ],
      examples: [
        {
          input: "nums = [1, 6, 2, 10, 3], target = 7",
          output: "[0, 1]",
          explanation:
            "nums[0] + nums[1] = 1 + 6 = 7.",
        },
        {
          input: "nums = [1, 3, 5, -7, 6, -3], target = 0",
          output: "[1, 5]",
          explanation:
            "nums[1] + nums[5] = 3 + (-3) = 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> twoSum(vector<int>& nums, int target)` | Java: `public int[] twoSum(int[] nums, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested All-Pairs Search",
      intuition: {
        thinking:
          "Test every unordered pair of distinct indices `(i, j)` with `i < j` until we hit the pair satisfying `nums[i] + nums[j] == target`.",
        coreIdea:
          "Fix `i` from `0` to `n - 2` and scan `j` from `i + 1` to `n - 1`. Whenever `nums[i] + nums[j] == target`, return `[i, j]` immediately.",
        whyItWorks:
          "Iterating over `0 <= i < j < n` checks every distinct index pair once, ensuring the same index is never paired with itself while guaranteeing the unique solution is found.",
      },
      visual: {
        title: "Nested Pair Scan on nums = [1, 6, 2, 10, 3], target = 7",
        caption: "Checks pairs starting at i = 0; j = 1 immediately yields 1 + 6 = 7.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "i=0", highlight: "success" },
            { index: "1", value: "6", address: "j=1: 1+6=7", highlight: "success" },
            { index: "2", value: "2", address: "unvisited", highlight: "dim" },
            { index: "3", value: "10", address: "unvisited", highlight: "dim" },
            { index: "4", value: "3", address: "unvisited", highlight: "dim" },
          ],
          pointers: [
            { label: "i=0", cellIndex: 0, color: "accent" },
            { label: "j=1 (hit)", cellIndex: 1, color: "success" },
          ],
          bracket: { from: 0, to: 1, label: "Worst-case O(N^2) pairs when answer sits near end" },
        },
        components: [
          { label: "Outer Index i", desc: "Selects the first candidate addend nums[i]." },
          { label: "Inner Index j > i", desc: "Scans forward to avoid reusing index i or rechecking earlier pairs." },
        ],
        walkthroughSteps: [
          "Start outer loop at i = 0 (nums[0] = 1).",
          "Start inner loop at j = 1 (nums[1] = 6): 1 + 6 == 7 matches target.",
          "Return [0, 1]; on worst-case inputs where the pair lies at the end, checks N(N - 1)/2 pairs.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `i` from `0` to `n - 2`.",
          "Inside, loop `j` from `i + 1` to `n - 1`.",
          "If `nums[i] + nums[j] == target`, return `{i, j}`.",
          "Return empty `{}` if no pair exists (unreachable under problem guarantees).",
        ],
        pseudocode: `function twoSumBrute(nums, target):
    n = length(nums)
    for i = 0 to n - 2:
        for j = i + 1 to n - 1:
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int n = static_cast<int>(nums.size());
        for (int i = 0; i < n - 1; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }
        return {};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        int n = nums.length;
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] {i, j};
                }
            }
        }
        return new int[0];
    }
}`,
        lineByLineNotes: [
          "Starting `j` at `i + 1` guarantees `i != j` and halves total checks compared to `j = 0 .. n - 1`.",
          "Quadratic `O(N^2)` runtime reaches ~`5 * 10^9` operations when `n = 10^5` and the answer is at the tail.",
        ],
        equivalenceNote:
          "C++ and Java both scan `0 <= i < j < n` and return the matching index pair `[i, j]`.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "In the worst case, evaluates `(N - 1) + (N - 2) + ... + 1 = N(N - 1)/2 = Theta(N^2)` pairs.",
        spaceExplanation:
          "Uses only constant scalar indices.",
      },
    },
    optimized: {
      label: "One-Pass Complement Hash Map",
      intuition: {
        thinking:
          "For a fixed `nums[i]`, we already know the exact partner value we need: `complement = target - nums[i]`. Can we look up whether `complement` appeared earlier in `O(1)`?",
        bruteForceBottleneck:
          "Linearly scanning `j = i + 1 .. n - 1` just to check if `target - nums[i]` exists repeats an `O(N)` search for every element.",
        coreIdea:
          "Maintain a hash map `seen: value -> index`. As we scan `i = 0 .. n - 1`, check if `need = target - nums[i]` is already in `seen`. If so, return `{seen[need], i}`; otherwise insert `seen[nums[i]] = i`.",
        eliminatedWork:
          "Replaces the `O(N)` inner scan for `target - nums[i]` with an `O(1)` expected hash lookup.",
        techniqueUsed: "Single-Pass Hash Map Complement Lookup",
        whyItWorks:
          "If `(a, b)` with `a < b` is the valid pair, when the scan reaches index `b`, index `a` has already been stored in `seen`, so `target - nums[b]` hits `seen[nums[a]] == a` immediately without ever reusing the same element.",
        comparisonWithBruteForce:
          "Accelerates worst-case runtime from `O(N^2)` to expected `O(N)` at the cost of `O(N)` hash table memory.",
      },
      visual: {
        title: "One-Pass Hash Map Lookup on nums = [1, 6, 2, 10, 3], target = 7",
        caption: "At i = 0, inserts 1 -> 0; at i = 1, complement 7 - 6 = 1 hits seen[1] = 0.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (val = 1)",
              statusNote: "need = 7 - 1 = 6 (not in seen) -> store seen[1] = 0",
              cells: [
                { label: "val: 1", highlight: "accent" },
                { label: "need: 6 (miss)", highlight: "dim" },
                { label: "map: {1->0}", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (val = 6)",
              statusNote: "need = 7 - 6 = 1 -> HIT in map! seen[1] = 0",
              cells: [
                { label: "val: 6", highlight: "success" },
                { label: "need: 1 (HIT!)", highlight: "success" },
                { label: "return [0, 1]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "seen Hash Map", desc: "Maps previously visited values to their 0-based index in O(1) expected time." },
          { label: "Lookup Before Insert", desc: "Checking seen BEFORE inserting nums[i] prevents pairing an index with itself (e.g., 3+3=6)." },
        ],
        walkthroughSteps: [
          "At i = 0 (nums[0] = 1): complement 6 is absent, so record seen[1] = 0.",
          "At i = 1 (nums[1] = 6): complement 7 - 6 = 1 is found at index 0.",
          "Return [0, 1] in O(1) lookup time without scanning further elements.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty hash map `seen` mapping `int -> int` (`value -> index`).",
          "For `i = 0` to `n - 1`: compute `need = target - nums[i]`.",
          "If `need` exists in `seen`, return `{seen[need], i}`.",
          "Otherwise store `seen[nums[i]] = i` and continue.",
        ],
        pseudocode: `function twoSum(nums, target):
    seen = empty HashMap
    for i = 0 to length(nums) - 1:
        need = target - nums[i]
        if need in seen:
            return [seen[need], i]
        seen[nums[i]] = i
    return []`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        seen.reserve(nums.size());

        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            int need = target - nums[i];
            auto it = seen.find(need);
            if (it != seen.end()) {
                return {it->second, i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();

        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            Integer prevIdx = seen.get(need);
            if (prevIdx != null) {
                return new int[] {prevIdx, i};
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
        lineByLineNotes: [
          "Checking `seen` BEFORE `seen[nums[i]] = i` handles duplicate values cleanly: e.g., for `nums = [3, 3], target = 6`, `i = 0` inserts `3 -> 0`, and `i = 1` finds `need = 3` at `0` before overwriting.",
          "Pre-reserving buckets in C++ (`seen.reserve(nums.size())`) avoids costly mid-loop rehashes on large `10^5` inputs.",
        ],
        equivalenceNote:
          "C++ (`unordered_map<int, int>`) and Java (`HashMap<Integer, Integer>`) perform identical single-pass complement lookups.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `N` elements performs one `O(1)` average-case hash lookup and at most one hash insertion.",
        spaceExplanation:
          "In the worst case (solution pair ends at `n - 1`), the hash map stores up to `N - 1` key-value entries.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested pair scan checking all `0 <= i < j < n`",
          optimized: "One-pass hash map storing `value -> index` for `O(1)` complement lookup",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)` average",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra memory and works without hashing",
          optimized: "Scales effortlessly to `N = 10^5` in a single linear pass",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on `10^5` elements",
          optimized: "Uses `O(N)` hash table space (not `O(1)` space)",
        },
      ],
      preferableReason:
        "Trading `O(N)` memory for a hash map slashes worst-case runtime from `O(N^2)` (~`5 * 10^9` ops) to `O(N)` (~`10^5` ops).",
      tradeoffNote:
        "When the input array is ALREADY sorted (like LeetCode #167 Two Sum II) or if only `YES`/`NO` existence is asked without original indices, sorting + Two Pointers achieves `O(N log N)` / `O(N)` time in `O(1)` space—which is the exact building block for 3Sum and 4Sum.",
    },
    takeaways: {
      keyConcept:
        "Transform a `O(N)` future search into an `O(1)` past lookup by indexing seen values in a hash map.",
      algorithmicPattern: "Complement Hash Map Lookup",
      commonMistakes: [
        "Inserting all elements into the hash map first and forgetting to verify `seen[need] != i` (which falsely matches `[3]` with `target = 6`!).",
        "Sorting `nums` directly and returning indices of the sorted array instead of original 0-based indices.",
      ],
      edgeCases: [
        "Duplicate elements summing to `target`, e.g., `nums = [3, 3], target = 6` -> returns `[0, 1]`.",
        "Negative values and zero target, e.g., `nums = [1, 3, 5, -7, 6, -3], target = 0` -> `[1, 5]`.",
      ],
      interviewTips: [
        "Clarify whether indices or values are required, whether the array is sorted, and whether multiple pairs or duplicates can exist.",
        "Highlight why one-pass lookup-before-insert handles duplicates cleanly without an `idx != i` guard.",
      ],
      relatedProblemIds: ["3-sum", "4-sum", "leaders-in-an-array"],
    },
  },

  {
    id: "3-sum",
    sequenceNumber: 89,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "3 Sum",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/3-sum",
      leetcodeUrl: "https://leetcode.com/problems/3sum/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/3sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, return all unique triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, `j != k`, and `nums[i] + nums[j] + nums[k] == 0`. Triplets must not contain duplicates even when values repeat in `nums`, and may be returned in any order.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 3000`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a list of unique 3-element lists/vectors summing to `0` (each triplet sorted ascending).",
      constraints: [
        "1 <= nums.length <= 3000",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [2, -2, 0, 3, -3, 5]",
          output: "[[-3, -2, 5], [-3, 0, 3], [-2, 0, 2]]",
          explanation:
            "The three unique zero-sum triplets are [-3, -2, 5], [-3, 0, 3], and [-2, 0, 2] (any order accepted).",
        },
        {
          input: "nums = [2, -1, -1, 3, -1]",
          output: "[[-1, -1, 2]]",
          explanation:
            "Two separate -1 elements combine with 2 to sum to 0; using the third -1 produces a duplicate [-1, -1, 2] which is excluded.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> threeSum(vector<int>& nums)` | Java: `public List<List<Integer>> threeSum(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Triple Nested Loop with Ordered Set Deduplication",
      intuition: {
        thinking:
          "Enumerate every triplet of distinct indices `(i, j, k)` with `i < j < k`, sort each qualifying triplet so permutations like `[2, -1, -1]` and `[-1, 2, -1]` normalize identically, and insert into a set to drop duplicates.",
        coreIdea:
          "Run three nested loops `0 <= i < j < k < n`. Whenever `nums[i] + nums[j] + nums[k] == 0`, sort the 3 values into a canonical triplet and insert it into an ordered `set` before converting to the output list.",
        whyItWorks:
          "Checking `i < j < k` guarantees distinct indices, while sorting each valid triplet into canonical ascending order ensures duplicate value combinations collide in the set.",
      },
      visual: {
        title: "Triple Loop + Set Normalization on nums = [2, -2, 0, 3, -3, 5]",
        caption: "Tests all C(6, 3) = 20 index triples and inserts sorted hits into a deduplicating set.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Triple (0, 1, 2): [2, -2, 0]",
              statusNote: "sum = 0 -> sort -> [-2, 0, 2] inserted into Set",
              cells: [
                { label: "2", highlight: "success" },
                { label: "-2", highlight: "success" },
                { label: "0", highlight: "success" },
              ],
            },
            {
              stepTitle: "Triple (1, 4, 5): [-2, -3, 5]",
              statusNote: "sum = 0 -> sort -> [-3, -2, 5] inserted into Set",
              cells: [
                { label: "-3", highlight: "success" },
                { label: "-2", highlight: "success" },
                { label: "5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Triple (2, 3, 4): [0, 3, -3]",
              statusNote: "sum = 0 -> sort -> [-3, 0, 3] inserted into Set",
              cells: [
                { label: "-3", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "3 Nested Loops (i<j<k)", desc: "Generates O(N^3) index combinations." },
          { label: "Canonical Set", desc: "Deduplicates sorted triplets in O(log K) per hit." },
        ],
        walkthroughSteps: [
          "Test all 20 triples (i, j, k) with i < j < k.",
          "Normalize each zero-sum hit into ascending order [a, b, c] and insert into a set.",
          "Collect unique sorted triplets [[-3, -2, 5], [-3, 0, 3], [-2, 0, 2]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty set `uniqueTriplets`.",
          "For `i = 0 .. n - 3`, `j = i + 1 .. n - 2`, `k = j + 1 .. n - 1`: check `nums[i] + nums[j] + nums[k] == 0`.",
          "If zero, sort `[nums[i], nums[j], nums[k]]` and insert into `uniqueTriplets`.",
          "Convert `uniqueTriplets` into a list/vector and return it.",
        ],
        pseudocode: `function threeSumBrute(nums):
    unique = empty Set
    n = length(nums)
    for i = 0 to n - 3:
        for j = i + 1 to n - 2:
            for k = j + 1 to n - 1:
                if nums[i] + nums[j] + nums[k] == 0:
                    triplet = sort([nums[i], nums[j], nums[k]])
                    unique.add(triplet)
    return list(unique)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        set<vector<int>> uniqueTriplets;

        for (int i = 0; i < n - 2; ++i) {
            for (int j = i + 1; j < n - 1; ++j) {
                for (int k = j + 1; k < n; ++k) {
                    if (static_cast<long long>(nums[i]) + nums[j] + nums[k] == 0) {
                        vector<int> triplet = {nums[i], nums[j], nums[k]};
                        sort(triplet.begin(), triplet.end());
                        uniqueTriplets.insert(triplet);
                    }
                }
            }
        }
        return vector<vector<int>>(uniqueTriplets.begin(), uniqueTriplets.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        int n = nums.length;
        Set<List<Integer>> uniqueTriplets = new LinkedHashSet<>();

        for (int i = 0; i < n - 2; i++) {
            for (int j = i + 1; j < n - 1; j++) {
                for (int k = j + 1; k < n; k++) {
                    if ((long) nums[i] + nums[j] + nums[k] == 0L) {
                        List<Integer> triplet = Arrays.asList(nums[i], nums[j], nums[k]);
                        Collections.sort(triplet);
                        uniqueTriplets.add(triplet);
                    }
                }
            }
        }
        List<List<Integer>> ans = new ArrayList<>(uniqueTriplets);
        ans.sort((a, b) -> {
            if (!a.get(0).equals(b.get(0))) return Integer.compare(a.get(0), b.get(0));
            if (!a.get(1).equals(b.get(1))) return Integer.compare(a.get(1), b.get(1));
            return Integer.compare(a.get(2), b.get(2));
        });
        return ans;
    }
}`,
        lineByLineNotes: [
          "For `n = 3000`, `N^3 / 6 ~ 4.5 * 10^9` iterations easily triggers Time Limit Exceeded.",
          "Using `set<vector<int>>` / `Set<List<Integer>>` incurs extra memory and log-factor overhead per matching triplet.",
        ],
        equivalenceNote:
          "C++ and Java both check all `i < j < k` triples, sort canonical hits, deduplicate via a set, and return sorted triplets.",
      },
      complexity: {
        time: "O(N^3 * log K)",
        space: "O(K)",
        timeExplanation:
          "Evaluates `N(N - 1)(N - 2)/6 = O(N^3)` triples and performs `O(log K)` set insertions for each of the `K` hits.",
        spaceExplanation:
          "Stores up to `K` unique triplets inside the auxiliary deduplication set.",
      },
    },
    optimized: {
      label: "Sort + Fixed Anchor with Two-Pointer Deduplication",
      intuition: {
        thinking:
          "Sorting `nums` groups identical values together AND unlocks monotonic two-pointer searching! Once `nums[i]` is fixed, finding `nums[left] + nums[right] == -nums[i]` takes `O(N)` instead of `O(N^2)`—and skipping adjacent duplicates eliminates the set completely!",
        bruteForceBottleneck:
          "Scanning `(j, k)` with nested loops takes `O(N^2)` per `i` (`O(N^3)` total) and requires an external set to purge duplicate triplets.",
        coreIdea:
          "Sort `nums` ascending. For each anchor `i` (skipping `nums[i] == nums[i - 1]` and stopping early once `nums[i] > 0`), run converging pointers `left = i + 1` and `right = n - 1`. Compute `sum = nums[i] + nums[left] + nums[right]`: advance `left` if `< 0`, decrement `right` if `> 0`, and when `== 0`, record the triplet and skip equal values at `left` and `right`.",
        eliminatedWork:
          "Reduces the inner 2Sum subproblem from `O(N^2)` to `O(N)` and eliminates the hash/tree deduplication set completely.",
        techniqueUsed: "Sort + Anchor Iteration + Two-Pointer Squeeze + Adjacent Duplicate Skipping",
        whyItWorks:
          "Because `nums` is sorted, decreasing `right` strictly decreases (or preserves) the sum and increasing `left` strictly increases (or preserves) it, so the two-pointer pass visits every feasible `(left, right)` pair in linear time. Skipping equal values on `i`, `left`, and `right` guarantees every `(nums[i], nums[left], nums[right])` value tuple is emitted at most once.",
        comparisonWithBruteForce:
          "Drops asymptotic runtime from `O(N^3 * log K)` to `O(N^2)` and removes the auxiliary `Set` (`O(1)` extra space beyond sort/output).",
      },
      visual: {
        title: "Sorted Two-Pointer Trace on [-3, -2, 0, 2, 3, 5]",
        caption: "After sorting [2, -2, 0, 3, -3, 5], anchor i = 0 (-3) sweeps left & right to find [-3, -2, 5] and [-3, 0, 3].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "-3", address: "anchor i", highlight: "accent" },
            { index: "1", value: "-2", address: "left=1", highlight: "success" },
            { index: "2", value: "0", address: "left=2", highlight: "success" },
            { index: "3", value: "2", address: "sum=-1 < 0", highlight: "dim" },
            { index: "4", value: "3", address: "right=4", highlight: "success" },
            { index: "5", value: "5", address: "right=5", highlight: "success" },
          ],
          pointers: [
            { label: "anchor i=0", cellIndex: 0, color: "accent" },
            { label: "left ->", cellIndex: 1, color: "success" },
            { label: "<- right", cellIndex: 5, color: "warn" },
          ],
          bracket: { from: 1, to: 5, label: "Two-pointer 2Sum window finds (-2, 5) then (0, 3)" },
        },
        components: [
          { label: "Anchor i (with skip)", desc: "Breaks when nums[i] > 0; skips duplicates where nums[i] == nums[i-1]." },
          { label: "Two Pointers (left, right)", desc: "Converge in O(N) per anchor, skipping adjacent duplicate values on hit." },
        ],
        walkthroughSteps: [
          "Sort nums into [-3, -2, 0, 2, 3, 5].",
          "i = 0 (-3): left=1 (-2), right=5 (5) sums to 0 -> record [-3, -2, 5]; move to left=2 (0), right=4 (3) -> record [-3, 0, 3].",
          "i = 1 (-2): left=2 (0), right=5 (5) sums to +3 -> right=4 -> +1 -> right=3 (2) -> record [-2, 0, 2]; i = 2 (0) has no 0+pos pair; break at i = 3 (2 > 0).",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` in ascending order (`O(N log N)`).",
          "Loop `i = 0 .. n - 3`: if `nums[i] > 0`, break; if `i > 0 && nums[i] == nums[i - 1]`, continue.",
          "Set `left = i + 1`, `right = n - 1`. While `left < right`:",
          "  - Compute `sum = nums[i] + nums[left] + nums[right]`.",
          "  - If `sum < 0`, `left++`; else if `sum > 0`, `right--`.",
          "  - Else append `{nums[i], nums[left], nums[right]}`, advance `left++` and `right--`, and skip consecutive duplicate values at `left` and `right`.",
        ],
        pseudocode: `function threeSum(nums):
    sort(nums)
    ans = []
    n = length(nums)
    for i = 0 to n - 3:
        if nums[i] > 0: break
        if i > 0 and nums[i] == nums[i - 1]: continue
        left = i + 1, right = n - 1
        while left < right:
            sum = nums[i] + nums[left] + nums[right]
            if sum < 0:
                left++
            else if sum > 0:
                right--
            else:
                ans.append([nums[i], nums[left], nums[right]])
                left++, right--
                while left < right and nums[left] == nums[left - 1]: left++
                while left < right and nums[right] == nums[right + 1]: right--
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        int n = static_cast<int>(nums.size());
        vector<vector<int>> ans;

        for (int i = 0; i < n - 2; ++i) {
            // If smallest member is positive, no triplet can sum to 0
            if (nums[i] > 0) break;
            if (i > 0 && nums[i] == nums[i - 1]) continue;

            int left = i + 1;
            int right = n - 1;
            while (left < right) {
                long long sum = static_cast<long long>(nums[i]) + nums[left] + nums[right];
                if (sum < 0) {
                    ++left;
                } else if (sum > 0) {
                    --right;
                } else {
                    ans.push_back({nums[i], nums[left], nums[right]});
                    ++left;
                    --right;
                    while (left < right && nums[left] == nums[left - 1]) ++left;
                    while (left < right && nums[right] == nums[right + 1]) --right;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        int n = nums.length;
        List<List<Integer>> ans = new ArrayList<>();

        for (int i = 0; i < n - 2; i++) {
            // If smallest member is positive, no triplet can sum to 0
            if (nums[i] > 0) break;
            if (i > 0 && nums[i] == nums[i - 1]) continue;

            int left = i + 1;
            int right = n - 1;
            while (left < right) {
                long sum = (long) nums[i] + nums[left] + nums[right];
                if (sum < 0) {
                    left++;
                } else if (sum > 0) {
                    right--;
                } else {
                    ans.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;
                    while (left < right && nums[right] == nums[right + 1]) right--;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Early pruning `if (nums[i] > 0) break;` works ONLY because target sum is `0`—do NOT copy that break blindly to arbitrary `target` (like 4Sum!).",
          "Duplicate skipping on `left` and `right` runs ONLY inside the `sum == 0` branch so we never waste work skipping duplicates on mismatches.",
        ],
        equivalenceNote:
          "C++ and Java sort `nums`, prune `nums[i] > 0`, run identical two-pointer sweeps, and skip duplicate anchors and pair endpoints.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1) auxiliary (+ sort stack / output)",
        timeExplanation:
          "Sorting takes `O(N log N)`, followed by up to `N` anchor iterations each executing an `O(N)` two-pointer pass (`O(N^2)` total).",
        spaceExplanation:
          "No auxiliary hash table or set is needed; only constant pointers are used beyond the sorting recursion stack and output list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "3 nested loops + canonical sort + deduplicating `Set`",
          optimized: "Sort input + anchor `i` + two pointers `(left, right)` with duplicate skip",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^3 * log K)`",
          optimized: "`O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(K)` set (+ output)",
          optimized: "`O(1)` auxiliary (+ sort stack & output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not mutate the input order",
          optimized: "Passes `N = 3000` easily with zero extra set/hash overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exceeds time limits around `N >= 500`",
          optimized: "Sorts `nums` in-place (copy first if input immutability is required)",
        },
      ],
      preferableReason:
        "Sorting + two pointers cuts runtime by a full factor of `N` (`O(N^3)` -> `O(N^2)`) while eliminating the deduplication set.",
      tradeoffNote:
        "Notice how sorting allows in-place duplicate skipping simply by comparing `nums[p] == nums[p - 1]`, which generalizes cleanly to k-Sum (`4Sum`, `kSum`).",
    },
    takeaways: {
      keyConcept:
        "Sorting turns k-Sum into a recursive/nested anchor reduction down to an `O(N)` two-pointer 2Sum while making duplicate removal trivial.",
      algorithmicPattern: "Sort + Anchor + Two-Pointer Squeeze",
      commonMistakes: [
        "Skipping duplicates using `if (nums[left] == nums[left + 1])` BEFORE recording `[nums[i], nums[left], nums[right]]`, which skips `[-1, -1, 2]`!",
        "Forgetting to check `left < right` inside the duplicate-skipping `while` loops.",
      ],
      edgeCases: [
        "Length `< 3` (constraints allow `1 <= nums.length`) -> loop `i < n - 2` runs 0 times and returns `[]`.",
        "All zeros `[0, 0, 0, 0]` -> emits exactly one `[[0, 0, 0]]`.",
      ],
      interviewTips: [
        "Highlight why `if (nums[i] > 0) break;` is valid for `3Sum (target = 0)` yet WRONG for general `target < 0` in 4Sum (`[-5, -4, -3, -2]` with `target = -14`).",
        "Mention the `O(N^2)` hash-set intermediate approach and why sort + two pointers beats it in space (`O(1)` vs `O(N)`).",
      ],
      relatedProblemIds: ["two-sum", "4-sum", "sort-an-array-of-0's-1's-and-2's"],
    },
  },

  {
    id: "4-sum",
    sequenceNumber: 90,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "4 Sum",
    difficulty: "Pro",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/4-sum",
      leetcodeUrl: "https://leetcode.com/problems/4sum/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/4sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `target`, return all unique quadruplets `[nums[a], nums[b], nums[c], nums[d]]` with four distinct indices `a, b, c, d` such that their values sum to `target`. Output may not contain duplicate quadruplets.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 200`) and an integer `target`.",
      outputFormat:
        "Return a list of unique 4-element integer lists/vectors summing to `target`.",
      constraints: [
        "1 <= nums.length <= 200",
        "-10^4 <= nums[i] <= 10^4",
        "-10^4 <= target <= 10^4",
      ],
      examples: [
        {
          input: "nums = [1, -2, 3, 5, 7, 9], target = 7",
          output: "[[-2, 1, 3, 5]]",
          explanation:
            "-2 + 1 + 3 + 5 = 7 is the sole quadruplet summing to 7.",
        },
        {
          input: "nums = [7, -7, 1, 2, 14, 3], target = 9",
          output: "[]",
          explanation:
            "No 4 distinct indices sum to 9.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> fourSum(vector<int>& nums, int target)` | Java: `public List<List<Integer>> fourSum(int[] nums, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Quadruple Nested Loop with Canonical Set",
      intuition: {
        thinking:
          "Extend the 3Sum brute force by nesting one more loop over `0 <= i < j < k < l < n`, summing in 64-bit arithmetic, sorting any valid quadruplet, and storing in a set to remove duplicates.",
        coreIdea:
          "Enumerate all 4-index tuples `(i, j, k, l)` with `i < j < k < l`. Compute `sum` as 64-bit `long long`/`long`; if `sum == target`, sort the 4 numbers and insert into a set.",
        whyItWorks:
          "Testing every 4-tuple of distinct indices guarantees completeness, while canonical sorting inside a set filters out duplicate value permutations.",
      },
      visual: {
        title: "Quadruple Loop Enumeration on nums = [1, -2, 3, 5, 7, 9], target = 7",
        caption: "Tests all C(6, 4) = 15 index quadruples and retains sorted match [-2, 1, 3, 5].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "(0, 1, 2, 3): [1, -2, 3, 5]",
              statusNote: "1 + (-2) + 3 + 5 = 7 == target -> sort -> [-2, 1, 3, 5]",
              cells: [
                { label: "-2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Remaining 14 Tuples",
              statusNote: "e.g., (0,1,2,4) sum=9 != 7; (1,2,3,4) sum=13 != 7",
              cells: [
                { label: "14 mismatches", highlight: "dim" },
                { label: "Total C(N,4)", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "4 Nested Loops", desc: "Scales as O(N^4 / 24) index checks." },
          { label: "64-bit Sum + Set", desc: "Prevents signed 32-bit overflow and deduplicates sorted quadruplets." },
        ],
        walkthroughSteps: [
          "Enumerate 4-index tuple (0, 1, 2, 3): values [1, -2, 3, 5] sum to 7.",
          "Sort to [-2, 1, 3, 5] and insert into deduplicating set.",
          "Check remaining 14 quadruples (all != 7) and return [[-2, 1, 3, 5]].",
        ],
      },
      algorithm: {
        steps: [
          "If `n < 4`, return empty list.",
          "Iterate `0 <= i < j < k < l < n` via 4 nested loops.",
          "Compute 64-bit sum `s = (long)nums[i] + nums[j] + nums[k] + nums[l]`; if `s == target`, sort `[nums[i], nums[j], nums[k], nums[l]]` and insert into `uniqueQuads`.",
          "Return all elements of `uniqueQuads` as a list/vector.",
        ],
        pseudocode: `function fourSumBrute(nums, target):
    unique = empty Set
    n = length(nums)
    for i = 0 to n - 4:
        for j = i + 1 to n - 3:
            for k = j + 1 to n - 2:
                for l = k + 1 to n - 1:
                    if long(nums[i]) + nums[j] + nums[k] + nums[l] == target:
                        quad = sort([nums[i], nums[j], nums[k], nums[l]])
                        unique.add(quad)
    return list(unique)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> fourSum(vector<int>& nums, int target) {
        int n = static_cast<int>(nums.size());
        set<vector<int>> uniqueQuads;

        for (int i = 0; i < n - 3; ++i) {
            for (int j = i + 1; j < n - 2; ++j) {
                for (int k = j + 1; k < n - 1; ++k) {
                    for (int l = k + 1; l < n; ++l) {
                        long long sum = static_cast<long long>(nums[i]) + nums[j] + nums[k] + nums[l];
                        if (sum == target) {
                            vector<int> quad = {nums[i], nums[j], nums[k], nums[l]};
                            sort(quad.begin(), quad.end());
                            uniqueQuads.insert(quad);
                        }
                    }
                }
            }
        }
        return vector<vector<int>>(uniqueQuads.begin(), uniqueQuads.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        int n = nums.length;
        Set<List<Integer>> uniqueQuads = new LinkedHashSet<>();

        for (int i = 0; i < n - 3; i++) {
            for (int j = i + 1; j < n - 2; j++) {
                for (int k = j + 1; k < n - 1; k++) {
                    for (int l = k + 1; l < n; l++) {
                        long sum = (long) nums[i] + nums[j] + nums[k] + nums[l];
                        if (sum == (long) target) {
                            List<Integer> quad = Arrays.asList(nums[i], nums[j], nums[k], nums[l]);
                            Collections.sort(quad);
                            uniqueQuads.add(quad);
                        }
                    }
                }
            }
        }
        List<List<Integer>> ans = new ArrayList<>(uniqueQuads);
        ans.sort((a, b) -> {
            for (int idx = 0; idx < 4; idx++) {
                int cmp = Integer.compare(a.get(idx), b.get(idx));
                if (cmp != 0) return cmp;
            }
            return 0;
        });
        return ans;
    }
}`,
        lineByLineNotes: [
          "64-bit `long long`/`long` addition prevents overflow when input values exceed `2^29` (e.g., `4 * 10^9` in LeetCode's constraint variant).",
          "At `n = 200`, `C(200, 4) = 64,684,950` iterations plus set allocations is far slower than necessary.",
        ],
        equivalenceNote:
          "C++ and Java both evaluate all 4-index combinations with 64-bit addition and deduplicate sorted quadruplets via a set.",
      },
      complexity: {
        time: "O(N^4 * log K)",
        space: "O(K)",
        timeExplanation:
          "Evaluates `C(N, 4) = Theta(N^4)` quadruples and inserts `K` valid hits into the set.",
        spaceExplanation:
          "Stores up to `K` unique quadruplets in the auxiliary set.",
      },
    },
    optimized: {
      label: "Sort + Two Anchors with Two-Pointer Squeeze (64-bit Safe)",
      intuition: {
        thinking:
          "Sorting `nums` lets us fix two outer anchors `i` and `j`, then solve the remaining 2Sum problem (`target - nums[i] - nums[j]`) in `O(N)` with converging pointers `left` and `right`—dropping complexity from `O(N^4)` to `O(N^3)`!",
        bruteForceBottleneck:
          "Nesting 4 loops runs `O(N^4)` checks and relies on a set to eliminate duplicates.",
        coreIdea:
          "Sort `nums` ascending. Loop anchor `i = 0 .. n - 4` (skip equal `nums[i]`), inner anchor `j = i + 1 .. n - 3` (skip equal `nums[j]`), and run two pointers `left = j + 1`, `right = n - 1` comparing 64-bit `sum = (long)nums[i] + nums[j] + nums[left] + nums[right]` against `target`, skipping duplicates on `left` and `right` on every match.",
        eliminatedWork:
          "Collapses the two innermost loops `(k, l)` into a single `O(N)` two-pointer pass and removes the external deduplication set.",
        techniqueUsed: "Sort + Double-Anchor Reduction + Two-Pointer Squeeze",
        whyItWorks:
          "With `i` and `j` fixed in a sorted array, `nums[left] + nums[right]` varies monotonically as `left` moves right or `right` moves left. Skipping adjacent duplicates at `i`, `j`, `left`, and `right` emits each distinct value tuple once without a set.",
        comparisonWithBruteForce:
          "Cuts asymptotic complexity by an entire power of `N` (`O(N^4)` -> `O(N^3)`) and removes the auxiliary set (`O(1)` extra space).",
      },
      visual: {
        title: "Sorted Double-Anchor Two-Pointer on [-2, 1, 3, 5, 7, 9], target = 7",
        caption: "Anchors i=0 (-2) and j=1 (1) solve 2Sum for 7 - (-1) = 8 over [3, 5, 7, 9].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "-2", address: "anchor i", highlight: "accent" },
            { index: "1", value: "1", address: "anchor j", highlight: "accent" },
            { index: "2", value: "3", address: "left=2", highlight: "success" },
            { index: "3", value: "5", address: "right=3 (hit!)", highlight: "success" },
            { index: "4", value: "7", address: "sum=9 > 7", highlight: "dim" },
            { index: "5", value: "9", address: "sum=11 > 7", highlight: "dim" },
          ],
          pointers: [
            { label: "i=0, j=1", cellIndex: 1, color: "accent" },
            { label: "left ->", cellIndex: 2, color: "success" },
            { label: "<- right", cellIndex: 3, color: "warn" },
          ],
          bracket: { from: 2, to: 5, label: "Window [j+1..n-1] shrinks right until -2+1+3+5 = 7" },
        },
        components: [
          { label: "Anchors (i, j)", desc: "Skip duplicate consecutive values at i > 0 and j > i + 1." },
          { label: "64-bit Sum Squeeze", desc: "Computes 4-element sum in long long / long before moving left or right." },
        ],
        walkthroughSteps: [
          "Sort nums into [-2, 1, 3, 5, 7, 9].",
          "Fix i=0 (-2), j=1 (1): start left=2 (3), right=5 (9) -> sum=11 > 7 -> right=4 -> sum=9 > 7 -> right=3 (5) -> sum=7! Record [-2, 1, 3, 5].",
          "Subsequent (i, j) pairs produce sums > 7 (pruned or skipped cleanly), returning [[-2, 1, 3, 5]].",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` ascending. If `n < 4`, return empty list.",
          "For `i = 0 .. n - 4`: skip if `i > 0 && nums[i] == nums[i - 1]`.",
          "For `j = i + 1 .. n - 3`: skip if `j > i + 1 && nums[j] == nums[j - 1]`.",
          "Run `left = j + 1, right = n - 1`: compute 64-bit `sum = (long)nums[i] + nums[j] + nums[left] + nums[right]`.",
          "If `sum < target`, `left++`; if `sum > target`, `right--`; else emit quadruplet, advance `left++`, `right--`, and skip duplicate values at `left` and `right`.",
        ],
        pseudocode: `function fourSum(nums, target):
    sort(nums)
    n = length(nums)
    ans = []
    for i = 0 to n - 4:
        if i > 0 and nums[i] == nums[i - 1]: continue
        for j = i + 1 to n - 3:
            if j > i + 1 and nums[j] == nums[j - 1]: continue
            left = j + 1, right = n - 1
            while left < right:
                sum = long(nums[i]) + nums[j] + nums[left] + nums[right]
                if sum < target: left++
                else if sum > target: right--
                else:
                    ans.append([nums[i], nums[j], nums[left], nums[right]])
                    left++, right--
                    while left < right and nums[left] == nums[left - 1]: left++
                    while left < right and nums[right] == nums[right + 1]: right--
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> fourSum(vector<int>& nums, int target) {
        sort(nums.begin(), nums.end());
        int n = static_cast<int>(nums.size());
        vector<vector<int>> ans;
        if (n < 4) return ans;

        for (int i = 0; i < n - 3; ++i) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            // Optional min/max bound pruning (safe with long long)
            if (static_cast<long long>(nums[i]) + nums[i + 1] + nums[i + 2] + nums[i + 3] > target) break;
            if (static_cast<long long>(nums[i]) + nums[n - 3] + nums[n - 2] + nums[n - 1] < target) continue;

            for (int j = i + 1; j < n - 2; ++j) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                if (static_cast<long long>(nums[i]) + nums[j] + nums[j + 1] + nums[j + 2] > target) break;
                if (static_cast<long long>(nums[i]) + nums[j] + nums[n - 2] + nums[n - 1] < target) continue;

                int left = j + 1;
                int right = n - 1;
                while (left < right) {
                    long long sum = static_cast<long long>(nums[i]) + nums[j] + nums[left] + nums[right];
                    if (sum < target) {
                        ++left;
                    } else if (sum > target) {
                        --right;
                    } else {
                        ans.push_back({nums[i], nums[j], nums[left], nums[right]});
                        ++left;
                        --right;
                        while (left < right && nums[left] == nums[left - 1]) ++left;
                        while (left < right && nums[right] == nums[right + 1]) --right;
                    }
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Arrays.sort(nums);
        int n = nums.length;
        List<List<Integer>> ans = new ArrayList<>();
        if (n < 4) return ans;

        long tgt = target;
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            // Optional min/max bound pruning (safe with long)
            if ((long) nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > tgt) break;
            if ((long) nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < tgt) continue;

            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                if ((long) nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > tgt) break;
                if ((long) nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < tgt) continue;

                int left = j + 1;
                int right = n - 1;
                while (left < right) {
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];
                    if (sum < tgt) {
                        left++;
                    } else if (sum > tgt) {
                        right--;
                    } else {
                        ans.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        left++;
                        right--;
                        while (left < right && nums[left] == nums[left - 1]) left++;
                        while (left < right && nums[right] == nums[right + 1]) right--;
                    }
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using `j > i + 1` (NOT `j > 1`) for the duplicate check on `j` allows `[2, 2, ...]` when `j` equals the first element after `i`, while skipping subsequent repeats of `j`.",
          "Min/max sum pruning checks `nums[i] + 3 smallest` and `nums[i] + 3 largest` in 64-bit arithmetic, avoiding the invalid `nums[i] > target` early break that fails on negative targets!",
        ],
        equivalenceNote:
          "C++ and Java execute identical 64-bit min/max bound pruning, duplicate skipping, and two-pointer sweeps.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(1) auxiliary (+ sort stack / output)",
        timeExplanation:
          "Sorting takes `O(N log N)`, and `O(N^2)` anchor pairs `(i, j)` each run an `O(N)` two-pointer pass (`O(N^3)` total).",
        spaceExplanation:
          "Only scalar indices and 64-bit sum variables are used beyond the sorting stack and returned list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "4 nested loops + canonical sort + `Set`",
          optimized: "Sort + double anchor `(i, j)` + two pointers `(left, right)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^4 * log K)`",
          optimized: "`O(N^3)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(K)` set (+ output)",
          optimized: "`O(1)` auxiliary (+ sort stack & output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not modify input ordering",
          optimized: "Passes `N = 200` comfortably (`<= 1.3 * 10^6` ops with bound pruning) and uses `O(1)` extra space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Prohibitive `O(N^4)` runtime",
          optimized: "Requires careful 64-bit casting and `j > i + 1` duplicate guard",
        },
      ],
      preferableReason:
        "Sorting + two anchors reduces `O(N^4)` brute search to `O(N^3)` with bound pruning and zero set overhead.",
      tradeoffNote:
        "This pattern generalizes directly to recursive `kSum(k, start, target)` where `k == 2` is the two-pointer base case and `k > 2` recurses with duplicate skipping in `O(N^(k - 1))` time.",
    },
    takeaways: {
      keyConcept:
        "Fix two sorted anchors `(i, j)`, convert the inner problem to `O(N)` two-pointer 2Sum, and use 64-bit arithmetic for 4-element sums.",
      algorithmicPattern: "Sort + Multi-Anchor Two-Pointer Reduction (k-Sum)",
      commonMistakes: [
        "Using 32-bit `int` for `nums[i] + nums[j] + nums[left] + nums[right]` (overflows when inputs are around `10^9`, e.g., `[10^9, 10^9, 10^9, 10^9]`).",
        "Writing `if (nums[i] > target) break;` which fails for negative targets like `[-5, -4, -3, -2], target = -14`.",
      ],
      edgeCases: [
        "`nums.length < 4` -> immediately returns `[]`.",
        "Large identical values `[1000000000, 1000000000, 1000000000, 1000000000]` with `target = -294967296` (32-bit wraparound of `4 * 10^9`!) -> correctly returns `[]` with 64-bit `sum`.",
      ],
      interviewTips: [
        "Explain both the `j > i + 1` condition and why min/max sum bound pruning is safe for both positive and negative targets.",
        "Offer to generalize into a clean `kSum(nums, target, k, start)` helper if asked about `5Sum` or arbitrary `k`.",
      ],
      relatedProblemIds: ["3-sum", "two-sum", "sort-an-array-of-0's-1's-and-2's"],
    },
  },

  {
    id: "sort-an-array-of-0's-1's-and-2's",
    sequenceNumber: 91,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Sort an array of 0's 1's and 2's",
    difficulty: "Core",
    topicTags: ["Arrays", "Sorting"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sort-an-array-of-0's-1's-and-2's",
      leetcodeUrl: "https://leetcode.com/problems/sort-colors/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/sort-array-0s-1s-2s",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` whose elements are restricted to `0`, `1`, and `2`, sort `nums` in non-decreasing order strictly in-place without making a copy of the array.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 10^5`) containing only `0`, `1`, and `2`.",
      outputFormat:
        "Modify `nums` in place (void return) so all `0`s come first, followed by all `1`s, followed by all `2`s.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "nums[i] is in {0, 1, 2}",
      ],
      examples: [
        {
          input: "nums = [1, 0, 2, 1, 0]",
          output: "[0, 0, 1, 1, 2]",
          explanation:
            "Array has two 0s, two 1s, and one 2 -> [0, 0, 1, 1, 2].",
        },
        {
          input: "nums = [0, 0, 1, 1, 1]",
          output: "[0, 0, 1, 1, 1]",
          explanation:
            "Already sorted with two 0s and three 1s.",
        },
      ],
      starterSignatureNote:
        "C++: `void sortZeroOneTwo(vector<int>& nums)` | Java: `public void sortZeroOneTwo(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Generic Comparison Sort (O(N log N))",
      intuition: {
        thinking:
          "Ignoring the tiny 3-value domain `{0, 1, 2}`, we can sort `nums` in place using a standard comparison-based sort like Introsort or Dual-Pivot Quicksort.",
        coreIdea:
          "Invoke an in-place comparison sort (`std::sort` / `Arrays.sort`) directly on `nums`, rearranging all elements into non-decreasing order without allocating an auxiliary array copy.",
        whyItWorks:
          "Any comparison-based sorting algorithm correctly orders integers drawn from `{0, 1, 2}` in non-decreasing order.",
      },
      visual: {
        title: "Generic O(N log N) Comparison Sort on nums = [1, 0, 2, 1, 0]",
        caption: "Treats 0, 1, 2 as arbitrary keys and sorts via recursive divide-and-conquer comparisons.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Input Array",
              statusNote: "Unsorted {0, 1, 2} values",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Comparison-Sort Partitions",
              statusNote: "O(N log N) recursive comparisons & swaps",
              cells: [
                { label: "[0, 0]", highlight: "accent" },
                { label: "[1, 1]", highlight: "warn" },
                { label: "[2]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Sorted Output",
              statusNote: "Non-decreasing order [0, 0, 1, 1, 2]",
              cells: [
                { label: "0", highlight: "success" },
                { label: "0", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Comparison Sort", desc: "Takes Omega(N log N) comparisons by ignoring the 3-value alphabet." },
          { label: "Recursion Stack", desc: "Uses O(log N) stack frames for divide-and-conquer partitioning." },
        ],
        walkthroughSteps: [
          "Treat elements as general comparable integers.",
          "Perform O(N log N) recursive partitioning and comparisons in place.",
          "Arrive at [0, 0, 1, 1, 2] without exploiting the bounded {0, 1, 2} property.",
        ],
      },
      algorithm: {
        steps: [
          "Treat the input elements as general integers without exploiting the `{0, 1, 2}` value bound.",
          "Pass `nums` directly to an in-place comparison sort (`std::sort` in C++ or `Arrays.sort` in Java).",
          "The array settles into non-decreasing order in `O(N log N)` time and `O(log N)` stack space.",
        ],
        pseudocode: `function sortZeroOneTwoBrute(nums):
    // In-place comparison sort (O(N log N))
    sortInPlace(nums)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    void sortZeroOneTwo(vector<int>& nums) {
        // Generic comparison sort ignores the 3-value domain
        sort(nums.begin(), nums.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public void sortZeroOneTwo(int[] nums) {
        // Generic comparison sort ignores the 3-value domain
        Arrays.sort(nums);
    }
}`,
        lineByLineNotes: [
          "Uses `O(N log N)` comparisons even though the input contains only three distinct keys.",
          "Recursion stack adds `O(log N)` auxiliary space (and `O(N)` worst-case stack on pathological inputs in naive Quicksort variants).",
        ],
        equivalenceNote:
          "C++ (`std::sort`) and Java (`Arrays.sort`) both execute `O(N log N)` in-place comparison sorting.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(log N)",
        timeExplanation:
          "Comparison sorting performs `Theta(N log N)` comparisons on `N` elements.",
        spaceExplanation:
          "In-place Introsort / Dual-Pivot Quicksort requires `O(log N)` call-stack space.",
      },
    },
    optimized: {
      label: "Dutch National Flag (3-Pointer Single-Pass Partition)",
      intuition: {
        thinking:
          "With only three values `{0, 1, 2}`, we can divide `nums` in-place into four zones using three pointers `low`, `mid`, and `high`: `[0..low-1]` is all `0`s, `[low..mid-1]` is all `1`s, `[mid..high]` is unexplored, and `[high+1..n-1]` is all `2`s!",
        bruteForceBottleneck:
          "Generic sorting uses `O(N log N)` comparisons and `O(log N)` stack space instead of a single linear pass.",
        coreIdea:
          "Initialize `low = 0, mid = 0, high = n - 1`. While `mid <= high`: if `nums[mid] == 0`, swap `nums[low++]` with `nums[mid++]`; if `nums[mid] == 1`, just `mid++`; if `nums[mid] == 2`, swap `nums[mid]` with `nums[high--]` (keeping `mid` fixed because the element swapped from `high` is still uninspected!).",
        eliminatedWork:
          "Eliminates logarithmic sorting overhead and multiple counting passes, sorting all elements in one strict `O(N)` pass with `O(1)` space.",
        techniqueUsed: "Dutch National Flag 3-Way In-Place Partitioning",
        whyItWorks:
          "Every step shrinks the unexamined window `high - mid + 1` by exactly 1 while preserving all four zone invariants: when `nums[mid] == 0`, `nums[low]` is guaranteed to be `1` (or `low == mid`), so both `low` and `mid` can advance; when `nums[mid] == 2`, `nums[high]` was uninspected, so `mid` stays put to examine it next.",
        comparisonWithBruteForce:
          "Improves time from `O(N log N)` to single-pass `O(N)` and reduces space from `O(log N)` stack to strict `O(1)`.",
      },
      visual: {
        title: "Dutch National Flag Pointers on nums = [1, 0, 2, 1, 0]",
        caption: "Invariant: [0..low-1]=0s, [low..mid-1]=1s, [mid..high]=unknown, [high+1..n-1]=2s.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0", address: "0s [0..low-1]", highlight: "success" },
            { index: "1", value: "0", address: "0s [0..low-1]", highlight: "success" },
            { index: "2", value: "1", address: "1s [low..mid-1]", highlight: "accent" },
            { index: "3", value: "1", address: "1s [low..mid-1]", highlight: "accent" },
            { index: "4", value: "2", address: "2s [high+1..n-1]", highlight: "warn" },
          ],
          pointers: [
            { label: "low=2", cellIndex: 2, color: "success" },
            { label: "mid=4 (done)", cellIndex: 4, color: "accent" },
            { label: "high=3", cellIndex: 3, color: "warn" },
          ],
          bracket: { from: 0, to: 4, label: "Single O(N) pass: swaps (1,0)->[0,1,2,1,0], (2,0)->[0,1,0,1,2], (1,0)->[0,0,1,1,2]" },
        },
        components: [
          { label: "low Boundary", desc: "First position after the finalized 0s region [0..low-1]." },
          { label: "mid Cursor & high Boundary", desc: "mid scans [mid..high]; 2s swap to high without advancing mid." },
        ],
        walkthroughSteps: [
          "Init low=0, mid=0, high=4 on [1,0,2,1,0]. mid=0 sees 1 -> mid=1.",
          "mid=1 sees 0 -> swap(low=0, mid=1) -> [0,1,2,1,0], low=1, mid=2; mid=2 sees 2 -> swap(mid=2, high=4) -> [0,1,0,1,2], high=3 (mid stays 2!).",
          "mid=2 now sees 0 -> swap(low=1, mid=2) -> [0,0,1,1,2], low=2, mid=3; mid=3 sees 1 -> mid=4 > high=3 -> stop!",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low = 0`, `mid = 0`, and `high = n - 1`.",
          "While `mid <= high`:",
          "  - If `nums[mid] == 0`: swap `nums[low]` and `nums[mid]`, increment both `low` and `mid`.",
          "  - Else if `nums[mid] == 1`: increment `mid`.",
          "  - Else (`nums[mid] == 2`): swap `nums[mid]` and `nums[high]`, decrement `high` (do NOT increment `mid`).",
        ],
        pseudocode: `function sortZeroOneTwo(nums):
    low = 0, mid = 0, high = length(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            swap(nums[low], nums[mid])
            low++, mid++
        else if nums[mid] == 1:
            mid++
        else:
            swap(nums[mid], nums[high])
            high--`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void sortZeroOneTwo(vector<int>& nums) {
        int low = 0;
        int mid = 0;
        int high = static_cast<int>(nums.size()) - 1;

        // Dutch National Flag: [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..n-1]=2
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums[low], nums[mid]);
                ++low;
                ++mid;
            } else if (nums[mid] == 1) {
                ++mid;
            } else {
                swap(nums[mid], nums[high]);
                --high;
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void sortZeroOneTwo(int[] nums) {
        int low = 0;
        int mid = 0;
        int high = nums.length - 1;

        // Dutch National Flag: [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..n-1]=2
        while (mid <= high) {
            if (nums[mid] == 0) {
                int tmp = nums[low];
                nums[low] = nums[mid];
                nums[mid] = tmp;
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                int tmp = nums[mid];
                nums[mid] = nums[high];
                nums[high] = tmp;
                high--;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Why does `mid` increment after swapping with `low` yet NOT after swapping with `high`? Because `[low..mid-1]` holds only already-inspected `1`s (or `low == mid`), whereas `nums[high]` was unexamined!",
          "Loop condition must be `mid <= high` (inclusive), because index `mid == high` has not been inspected yet.",
        ],
        equivalenceNote:
          "C++ and Java execute identical 3-way Dutch National Flag pointer transitions in a single `O(N)` pass.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Every iteration either increments `mid` or decrements `high`, shrinking `high - mid` by 1 until `mid > high` in at most `N` steps.",
        spaceExplanation:
          "Uses only three integer pointers (`low`, `mid`, `high`) and a scalar swap temporary.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Generic comparison sort (`std::sort` / `Arrays.sort`)",
          optimized: "Dutch National Flag 3-pointer partition (`low`, `mid`, `high`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N log N)`",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(log N)` recursion stack",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "One-liner that handles arbitrary integer domains",
          optimized: "Single pass, zero recursion, minimal swaps, strict `O(1)` space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Overkill `O(N log N)` cost for 3 distinct values",
          optimized: "Specific to 3-way partitioning (requires care not to advance `mid` on `2`)",
        },
      ],
      preferableReason:
        "Dutch National Flag achieves the optimal `O(N)` single-pass runtime and `O(1)` space bound simultaneously.",
      tradeoffNote:
        "A simpler `O(N)` `O(1)` intermediate method counts `cnt0, cnt1, cnt2` in Pass 1 and overwrites `nums` in Pass 2 (`2N` steps); Dutch National Flag improves that to a single pass (`<= N` steps) and preserves satellite fields if sorting objects by key.",
    },
    takeaways: {
      keyConcept:
        "Maintain four contiguous invariants `[0..low-1]=0`, `[low..mid-1]=1`, `[mid..high]=unknown`, `[high+1..n-1]=2` in one linear sweep.",
      algorithmicPattern: "Dutch National Flag (3-Way Partitioning)",
      commonMistakes: [
        "Incrementing `mid++` when `nums[mid] == 2`—leaving an unexamined `0` or `2` swapped from `high` behind `mid`!",
        "Using `while (mid < high)` instead of `mid <= high`, skipping the element when `mid == high`.",
      ],
      edgeCases: [
        "Single element `[0]`, `[1]`, or `[2]` -> `mid == high == 0`, loop runs once and terminates cleanly.",
        "All elements identical (`[2, 2, 2]`) or missing one color (`[0, 0, 1, 1, 1]`).",
      ],
      interviewTips: [
        "State the exact 4-zone invariant before writing a single line of code—interviewers love seeing why `mid++` happens on `0` and not on `2`.",
        "Also mention the 2-pass Counting Sort alternative (`cnt0, cnt1, cnt2`) and note why DNF is strictly better (1 pass + works on key-value structs).",
      ],
      relatedProblemIds: ["rearrange-array-elements-by-sign", "move-zeros-to-end", "quick-sorting"],
    },
  },

  {
    id: "kadane's-algorithm",
    sequenceNumber: 92,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Kadane's Algorithm",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/kadane's-algorithm",
      leetcodeUrl: "https://leetcode.com/problems/maximum-subarray/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/kadanes-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` (which may contain negative numbers), find the contiguous non-empty subarray with the maximum possible sum and return that sum.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a single integer equal to the largest sum among all non-empty contiguous subarrays.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [2, 3, 5, -2, 7, -4]",
          output: "15",
          explanation:
            "Contiguous subarray [2, 3, 5, -2, 7] yields 2 + 3 + 5 - 2 + 7 = 15.",
        },
        {
          input: "nums = [-2, -3, -7, -2, -10, -4]",
          output: "-2",
          explanation:
            "Every number is negative, so the best non-empty subarray is a single [-2].",
        },
      ],
      starterSignatureNote:
        "C++: `int maxSubArray(vector<int>& nums)` | Java: `public int maxSubArray(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Subarray Enumeration with Running Sum",
      intuition: {
        thinking:
          "Enumerate every contiguous subarray `[i..j]` by fixing start index `i` and extending end index `j` rightward while accumulating the running subarray sum.",
        coreIdea:
          "Initialize `best = nums[0]`. For every start `i = 0 .. n - 1`, set `sum = 0` and extend `j = i .. n - 1`, adding `nums[j]` to `sum` and updating `best = max(best, sum)`.",
        whyItWorks:
          "Checks all `N(N + 1)/2` non-empty subarrays explicitly, and starting `best = nums[0]` prevents falsely returning `0` on all-negative inputs.",
      },
      visual: {
        title: "All-Subarrays Running Sum on nums = [2, 3, 5, -2, 7, -4]",
        caption: "Fix i = 0 and extend j = 0..5 -> hits max 15 at [0..4], then repeats from i = 1..5.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start i = 0",
              statusNote: "Running sums: 2, 5, 10, 8, 15 (max!), 11",
              cells: [
                { label: "[0..0]=2", highlight: "dim" },
                { label: "[0..2]=10", highlight: "accent" },
                { label: "[0..4]=15", highlight: "success" },
                { label: "[0..5]=11", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Starts i = 1 .. 5",
              statusNote: "i=1 max=13, i=2 max=10, i=3 max=5, i=4 max=7, i=5 max=-4",
              cells: [
                { label: "i=1: 13", highlight: "dim" },
                { label: "i=2: 10", highlight: "dim" },
                { label: "i=4: 7", highlight: "dim" },
                { label: "best = 15", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Start Pointer i", desc: "Tests every subarray starting position 0..n-1." },
          { label: "End Extension j", desc: "Accumulates subarray sum [i..j] in O(1) per step -> O(N^2) overall." },
        ],
        walkthroughSteps: [
          "Fix i = 0 and extend j = 0..5, recording peak sum 15 at [0..4].",
          "Repeat inner loops starting from i = 1, 2, 3, 4, and 5.",
          "Return global best = 15 after evaluating all 21 subarrays.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = nums[0]`.",
          "For `i = 0` to `n - 1`: set `sum = 0`.",
          "For `j = i` to `n - 1`: add `nums[j]` to `sum` and update `best = max(best, sum)`.",
          "Return `best`.",
        ],
        pseudocode: `function maxSubArrayBrute(nums):
    best = nums[0]
    n = length(nums)
    for i = 0 to n - 1:
        sum = 0
        for j = i to n - 1:
            sum += nums[j]
            best = max(best, sum)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int best = nums[0];

        for (int i = 0; i < n; ++i) {
            int sum = 0;
            for (int j = i; j < n; ++j) {
                sum += nums[j];
                best = max(best, sum);
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxSubArray(int[] nums) {
        int n = nums.length;
        int best = nums[0];

        for (int i = 0; i < n; i++) {
            int sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                best = Math.max(best, sum);
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Initializing `best = nums[0]` rather than `0` is crucial for all-negative arrays like `[-2, -3, -7]`.",
          "Even without a third inner sum loop, enumerating all `(i, j)` pairs takes `N(N + 1)/2` steps and times out for `N = 10^5`.",
        ],
        equivalenceNote:
          "C++ and Java both evaluate every non-empty subarray `[i..j]` in `O(N^2)` time.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Runs `N + (N - 1) + ... + 1 = N(N + 1)/2` inner additions across all start-end pairs.",
        spaceExplanation:
          "Uses only constant scalar variables `best` and `sum`.",
      },
    },
    optimized: {
      label: "Kadane's Linear-Time Dynamic Programming",
      intuition: {
        thinking:
          "At index `i`, should we append `nums[i]` to the best subarray ending at `i - 1`, or drop that prior prefix and start a brand-new subarray at `nums[i]`?",
        bruteForceBottleneck:
          "Enumerating every starting index `i` wastes `O(N^2)` work extending negative-sum prefixes that can only hurt future subarrays.",
        coreIdea:
          "Track `currSum`: the maximum sum of any non-empty subarray ending at index `i`. Transition via `currSum = max(nums[i], currSum + nums[i])` and update `bestSum = max(bestSum, currSum)` in a single pass.",
        eliminatedWork:
          "Discards negative-sum prefixes immediately (`currSum + nums[i] < nums[i]` iff `currSum < 0`), eliminating all nested start-index scanning.",
        techniqueUsed: "Kadane's 1D Maximum-Subarray DP",
        whyItWorks:
          "Every non-empty subarray ends at some index `i`. If the best subarray ending at `i - 1` has negative sum (`currSum < 0`), appending `nums[i]` to it is strictly worse than starting fresh at `[i..i]` (`nums[i]`); otherwise extending it is optimal.",
        comparisonWithBruteForce:
          "Speeds up worst-case runtime from `O(N^2)` to `O(N)` while keeping `O(1)` constant space.",
      },
      visual: {
        title: "Kadane's Trace on nums = [2, 3, 5, -2, 7, -4]",
        caption: "currSum extends whenever currSum >= 0; bestSum tracks peak 15 at index 4.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "2", address: "curr=2, best=2", highlight: "accent" },
            { index: "1", value: "3", address: "curr=5, best=5", highlight: "accent" },
            { index: "2", value: "5", address: "curr=10, best=10", highlight: "accent" },
            { index: "3", value: "-2", address: "curr=8, best=10", highlight: "warn" },
            { index: "4", value: "7", address: "curr=15, best=15", highlight: "success" },
            { index: "5", value: "-4", address: "curr=11, best=15", highlight: "dim" },
          ],
          pointers: [
            { label: "peak at idx 4", cellIndex: 4, color: "success" },
          ],
          bracket: { from: 0, to: 4, label: "Optimal subarray [2, 3, 5, -2, 7] -> sum = 15" },
        },
        components: [
          { label: "currSum", desc: "Best sum ending exactly at current index i: max(nums[i], currSum + nums[i])." },
          { label: "bestSum", desc: "Global maximum observed across all indices 0..n-1." },
        ],
        walkthroughSteps: [
          "Init currSum = 2, bestSum = 2 at index 0.",
          "Accumulate 3 -> 5, 5 -> 10, -2 -> 8 (still positive so kept!), 7 -> 15 (new bestSum = 15).",
          "At index 5 (-4), currSum drops to 11; bestSum remains 15.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `currSum = nums[0]` and `bestSum = nums[0]`.",
          "Loop `i` from `1` to `n - 1`.",
          "Update `currSum = max(nums[i], currSum + nums[i])`.",
          "Update `bestSum = max(bestSum, currSum)` and return `bestSum`.",
        ],
        pseudocode: `function maxSubArray(nums):
    currSum = nums[0]
    bestSum = nums[0]
    for i = 1 to length(nums) - 1:
        currSum = max(nums[i], currSum + nums[i])
        bestSum = max(bestSum, currSum)
    return bestSum`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int currSum = nums[0];
        int bestSum = nums[0];

        // Either extend the previous subarray or start fresh at nums[i]
        for (int i = 1; i < static_cast<int>(nums.size()); ++i) {
            currSum = max(nums[i], currSum + nums[i]);
            bestSum = max(bestSum, currSum);
        }
        return bestSum;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxSubArray(int[] nums) {
        int currSum = nums[0];
        int bestSum = nums[0];

        // Either extend the previous subarray or start fresh at nums[i]
        for (int i = 1; i < nums.length; i++) {
            currSum = Math.max(nums[i], currSum + nums[i]);
            bestSum = Math.max(bestSum, currSum);
        }
        return bestSum;
    }
}`,
        lineByLineNotes: [
          "Writing `currSum = max(nums[i], currSum + nums[i])` handles all-negative arrays seamlessly (for `[-2, -3, -7]`, `currSum` becomes `-2, -3, -7` and `bestSum` stays `-2`).",
          "Maximum possible sum under constraints (`10^5 * 10^4 = 10^9`) fits comfortably within signed 32-bit `int`.",
        ],
        equivalenceNote:
          "C++ and Java implement identical single-pass Kadane recurrence transitions starting from index `0`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass over `N - 1` elements with constant-time updates per element.",
        spaceExplanation:
          "Uses only two scalar variables (`currSum` and `bestSum`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested start-end subarray sum checks",
          optimized: "Kadane's single-pass DP (`currSum = max(nums[i], currSum + nums[i])`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple exhaustive verification",
          optimized: "Optimal linear time and constant space; handles `N = 10^5` effortlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large `10^5` inputs",
          optimized: "If subarray boundaries `[start..end]` are also requested, extra index tracking is needed",
        },
      ],
      preferableReason:
        "Kadane's Algorithm achieves the theoretical optimum (`O(N)` time and `O(1)` space) by discarding harmful negative prefixes online.",
      tradeoffNote:
        "To reconstruct the actual optimal subarray `[ansStart..ansEnd]`, record `tempStart = i` whenever `nums[i] > currSum + nums[i]` and snapshot `(tempStart, i)` whenever `currSum > bestSum`.",
    },
    takeaways: {
      keyConcept:
        "Never carry a negative prefix forward: `currSum = max(nums[i], currSum + nums[i])` restarts automatically whenever `currSum < 0`.",
      algorithmicPattern: "Kadane's Algorithm (Online 1D DP)",
      commonMistakes: [
        "Initializing `bestSum = 0` instead of `nums[0]` (or `INT_MIN`) and clamping `currSum` before updating `bestSum`, returning `0` on `[-2, -3, -7]`!",
        "Confusing subarray (contiguous) with subsequence (non-contiguous sum of all positives).",
      ],
      edgeCases: [
        "All-negative array `[-2, -3, -7, -2, -10, -4]` -> returns `-2` (single largest element).",
        "Single element `[42]` or `[-10000]` -> loop `1 .. 0` skipped, returns `nums[0]`.",
      ],
      interviewTips: [
        "Be ready for the follow-up: print the actual subarray indices `(start, end)` achieving `bestSum`.",
        "Also connect Kadane's idea to Maximum Circular Subarray (`max(kadane, totalSum - minSubarray)`) and Maximum Product Subarray.",
      ],
      relatedProblemIds: ["maximum-product-subarray-in-an-array", "leaders-in-an-array", "two-sum"],
    },
  },

  {
    id: "next-permutation",
    sequenceNumber: 93,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-medium",
    topicTitle: "FAQs(Medium)",
    title: "Next Permutation",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/next-permutation",
      leetcodeUrl: "https://leetcode.com/problems/next-permutation/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/next-permutation",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, rearrange its elements in-place using only `O(1)` extra memory into the lexicographically next greater permutation of its elements. If `nums` is already the highest possible permutation (sorted descending), wrap around to the lowest possible permutation (sorted ascending).",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 100`, `0 <= nums[i] <= 100`).",
      outputFormat:
        "Modify `nums` in place (void return) to represent the lexicographically next permutation.",
      constraints: [
        "1 <= nums.length <= 100",
        "0 <= nums[i] <= 100",
        "Must modify in place with O(1) extra space",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3]",
          output: "[1, 3, 2]",
          explanation:
            "After [1, 2, 3], the next lexicographically larger arrangement is [1, 3, 2].",
        },
        {
          input: "nums = [3, 2, 1]",
          output: "[1, 2, 3]",
          explanation:
            "[3, 2, 1] is the final permutation, so it wraps around to the smallest arrangement [1, 2, 3].",
        },
      ],
      starterSignatureNote:
        "C++: `void nextPermutation(vector<int>& nums)` | Java: `public void nextPermutation(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Generate All Sorted Unique Permutations via Backtracking",
      intuition: {
        thinking:
          "Follow the literal definition: generate every distinct permutation of `nums` in lexicographical order, locate the current `nums`, and replace it with the very next permutation (wrapping around to index `0` if at the end).",
        coreIdea:
          "Sort a copy of `nums`, backtrack using a `used[]` array (skipping duplicate branches `sorted[i] == sorted[i - 1] && !used[i - 1]`) to list all distinct permutations in lexicographical order, find `nums` in that list, and copy `perms[(idx + 1) % perms.size()]` back into `nums`.",
        whyItWorks:
          "Backtracking on a sorted copy with standard duplicate-branch pruning generates every unique permutation in exact lexicographical sequence.",
      },
      visual: {
        title: "Lexicographic Permutation Table for nums = [1, 2, 3]",
        caption: "Generates all 3! = 6 permutations in sorted order, finds [1, 2, 3] at index 0, picks index 1 -> [1, 3, 2].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Sorted Permutations [0..2]",
              statusNote: "Index 0 matches [1, 2, 3]; next is index 1!",
              cells: [
                { label: "0: [1,2,3]", highlight: "accent" },
                { label: "1: [1,3,2]", highlight: "success" },
                { label: "2: [2,1,3]", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Sorted Permutations [3..5]",
              statusNote: "Index 5 ([3,2,1]) wraps around via (5+1)%6 = 0 -> [1,2,3]",
              cells: [
                { label: "3: [2,3,1]", highlight: "dim" },
                { label: "4: [3,1,2]", highlight: "dim" },
                { label: "5: [3,2,1]", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "Backtracking Generator", desc: "Builds all distinct permutations in O(N! * N) time." },
          { label: "Circular Lookup (idx + 1) % M", desc: "Selects next entry or wraps to index 0 from last permutation." },
        ],
        walkthroughSteps: [
          "Sort copy [1, 2, 3] and generate all 6 permutations in lexicographical order.",
          "Locate current nums = [1, 2, 3] at index 0 in the generated list.",
          "Copy perms[(0 + 1) % 6] = [1, 3, 2] back into nums (infeasible once N > 10).",
        ],
      },
      algorithm: {
        steps: [
          "Sort a copy `arr` of `nums` ascending and initialize `used[n] = false`, `curr = []`, `perms = []`.",
          "Backtrack to generate unique permutations in lexicographical order (skip `i > 0 && arr[i] == arr[i - 1] && !used[i - 1]`).",
          "Scan `perms` to find index `idx` matching `nums`.",
          "Copy `perms[(idx + 1) % perms.size()]` back into `nums`.",
        ],
        pseudocode: `function nextPermutationBrute(nums):
    arr = sort(copy(nums))
    perms = generateAllUniqueSortedPerms(arr)
    idx = indexOf(nums, perms)
    nums = copy(perms[(idx + 1) % length(perms)])`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    void backtrack(const vector<int>& arr, vector<bool>& used,
                   vector<int>& curr, vector<vector<int>>& perms) {
        if (curr.size() == arr.size()) {
            perms.push_back(curr);
            return;
        }
        for (int i = 0; i < static_cast<int>(arr.size()); ++i) {
            if (used[i]) continue;
            if (i > 0 && arr[i] == arr[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            curr.push_back(arr[i]);
            backtrack(arr, used, curr, perms);
            curr.pop_back();
            used[i] = false;
        }
    }

public:
    void nextPermutation(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        vector<int> arr = nums;
        sort(arr.begin(), arr.end());
        vector<vector<int>> perms;
        vector<bool> used(n, false);
        vector<int> curr;
        backtrack(arr, used, curr, perms);

        for (size_t i = 0; i < perms.size(); ++i) {
            if (perms[i] == nums) {
                nums = perms[(i + 1) % perms.size()];
                return;
            }
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    private void backtrack(int[] arr, boolean[] used, List<Integer> curr, List<int[]> perms) {
        if (curr.size() == arr.length) {
            int[] p = new int[arr.length];
            for (int i = 0; i < arr.length; i++) p[i] = curr.get(i);
            perms.add(p);
            return;
        }
        for (int i = 0; i < arr.length; i++) {
            if (used[i]) continue;
            if (i > 0 && arr[i] == arr[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            curr.add(arr[i]);
            backtrack(arr, used, curr, perms);
            curr.remove(curr.size() - 1);
            used[i] = false;
        }
    }

    public void nextPermutation(int[] nums) {
        int n = nums.length;
        int[] arr = nums.clone();
        Arrays.sort(arr);
        List<int[]> perms = new ArrayList<>();
        backtrack(arr, new boolean[n], new ArrayList<>(), perms);

        for (int i = 0; i < perms.size(); i++) {
            if (Arrays.equals(perms.get(i), nums)) {
                int[] next = perms.get((i + 1) % perms.size());
                System.arraycopy(next, 0, nums, 0, n);
                return;
            }
        }
    }
}`,
        lineByLineNotes: [
          "Combinatorial explosion (`N!` permutations) makes this approach completely unusable once `N > 10` (note constraints allow `N <= 100`).",
          "It also violates the `O(1)` in-place space constraint by storing up to `N!` arrays.",
        ],
        equivalenceNote:
          "C++ and Java generate identical duplicate-free lexicographical permutation lists via backtracking and wrap around with `(i + 1) % perms.size()`.",
      },
      complexity: {
        time: "O(N! * N)",
        space: "O(N! * N)",
        timeExplanation:
          "Generates up to `N!` permutations of length `N` and scans them to match `nums`.",
        spaceExplanation:
          "Stores all distinct permutations in memory alongside the `O(N)` recursion stack.",
      },
    },
    optimized: {
      label: "3-Step Pivot Discovery, Next-Larger Swap & Suffix Reversal",
      intuition: {
        thinking:
          "To get the *smallest* increase over the current arrangement, we want to keep as long a prefix unchanged as possible! A suffix that is already non-increasing (`nums[i+1] >= nums[i+2] >= ...`) is already maximized and cannot be increased internally—so the rightmost pivot we can raise is the last index `i` where `nums[i] < nums[i + 1]`!",
        bruteForceBottleneck:
          "Enumerating all `N!` permutations wastes factorial time and memory when only the very next permutation is needed.",
        coreIdea:
          "1) Scan right-to-left for the rightmost dip `i` with `nums[i] < nums[i + 1]`. 2) If `i >= 0`, scan the suffix right-to-left for the rightmost (hence smallest) element `nums[j] > nums[i]` and swap `nums[i]` with `nums[j]`. 3) Reverse the suffix `[i + 1 .. n - 1]` (or the whole array if `i == -1`) into ascending order.",
        eliminatedWork:
          "Bypasses generating any other permutations—computes the exact successor directly via two backward scans and one in-place suffix reversal in `O(N)` time and `O(1)` space.",
        techniqueUsed: "Rightmost Ascending-Pair Pivot + Suffix Reversal",
        whyItWorks:
          "Swapping `nums[i]` with the smallest strictly larger value `nums[j]` in the descending suffix `[i+1..n-1]` raises position `i` by the minimum possible amount while keeping `[i+1..n-1]` descending. Reversing that descending suffix instantly minimizes the tail into ascending order!",
        comparisonWithBruteForce:
          "Improves from `O(N! * N)` time and space down to `O(N)` time and `O(1)` in-place space—handling `N = 100` in microseconds.",
      },
      visual: {
        title: "3-Step Pivot-Swap-Reverse Trace on nums = [1, 3, 2]",
        caption: "Step 1 finds pivot i=0 (1 < 3); Step 2 swaps 1 with smallest larger suffix item 2; Step 3 reverses suffix [3, 1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Find Pivot (nums[i] < nums[i+1])",
              statusNote: "2 < 1? no; 1 < 3? YES -> pivot i = 0 (val 1)",
              cells: [
                { label: "1 (i=0)", highlight: "warn" },
                { label: "3", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Step 2: Swap with Rightmost > 1",
              statusNote: "Right-to-left suffix scan finds j = 2 (val 2 > 1) -> swap(0, 2)",
              cells: [
                { label: "2", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 3: Reverse Suffix [i+1..n-1]",
              statusNote: "Reverse [3, 1] -> [1, 3] => final [2, 1, 3]",
              cells: [
                { label: "2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Pivot Index i", desc: "Rightmost index where nums[i] < nums[i + 1] (or -1 if fully descending)." },
          { label: "Rightmost j & Reversal", desc: "First nums[j] > nums[i] from the right preserves descending order before reverse." },
        ],
        walkthroughSteps: [
          "On [1, 2, 3], pivot is i = 1 (2 < 3), j = 2 (3 > 2), swap -> [1, 3, 2], reverse [2] -> [1, 3, 2].",
          "On [1, 3, 2], pivot is i = 0 (1 < 3), j = 2 (2 > 1), swap -> [2, 3, 1], reverse [3, 1] -> [2, 1, 3].",
          "On [3, 2, 1], no pivot (i = -1), reverse [0..2] -> [1, 2, 3] cleanly.",
        ],
      },
      algorithm: {
        steps: [
          "Find rightmost `i` (`n - 2` down to `0`) where `nums[i] < nums[i + 1]`; stop at first match.",
          "If `i >= 0`, find rightmost `j` (`n - 1` down to `i + 1`) where `nums[j] > nums[i]`, and swap `nums[i]` with `nums[j]`.",
          "Reverse the subarray `nums[i + 1 .. n - 1]` (if `i == -1`, this reverses all of `nums`).",
        ],
        pseudocode: `function nextPermutation(nums):
    n = length(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i--
    if i >= 0:
        j = n - 1
        while nums[j] <= nums[i]:
            j--
        swap(nums[i], nums[j])
    reverseRange(nums, i + 1, n - 1)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    void nextPermutation(vector<int>& nums) {
        int n = static_cast<int>(nums.size());

        // 1. Find rightmost ascending pair nums[i] < nums[i + 1]
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            --i;
        }

        // 2. If a pivot exists, swap it with the smallest strictly larger suffix element
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) {
                --j;
            }
            swap(nums[i], nums[j]);
        }

        // 3. Reverse the descending suffix into ascending order (wraps full array if i == -1)
        reverse(nums.begin() + i + 1, nums.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    public void nextPermutation(int[] nums) {
        int n = nums.length;

        // 1. Find rightmost ascending pair nums[i] < nums[i + 1]
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            i--;
        }

        // 2. If a pivot exists, swap it with the smallest strictly larger suffix element
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) {
                j--;
            }
            int tmp = nums[i];
            nums[i] = nums[j];
            nums[j] = tmp;
        }

        // 3. Reverse the descending suffix into ascending order (wraps full array if i == -1)
        int left = i + 1, right = n - 1;
        while (left < right) {
            int tmp = nums[left];
            nums[left] = nums[right];
            nums[right] = tmp;
            left++;
            right--;
        }
    }
}`,
        lineByLineNotes: [
          "Notice `>=` in Step 1 (`nums[i] >= nums[i + 1]`) and `<=` in Step 2 (`nums[j] <= nums[i]`): equal duplicates cannot raise the permutation lexicographically!",
          "Scanning `j` from right to left and picking the FIRST `nums[j] > nums[i]` preserves non-increasing order across `[i+1..n-1]` even when duplicate values exist (e.g., `[2, 3, 1, 3, 3]` -> `[2, 3, 3, 1, 3]`).",
        ],
        equivalenceNote:
          "C++ and Java perform identical pivot discovery, rightmost successor swap, and in-place suffix reversal in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "At most two backward scans and one suffix reversal touch each element a constant number of times.",
        spaceExplanation:
          "Modifies `nums` in-place using only scalar indices (`i`, `j`, `left`, `right`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Generate all sorted unique permutations and look up next",
          optimized: "3-step rightmost pivot + successor swap + suffix reversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N! * N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N! * N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Brute-force conceptual baseline for small `N <= 7`",
          optimized: "Optimal linear time, strictly in-place `O(1)` space, matches `std::next_permutation`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Intractable for `N > 10`",
          optimized: "Requires strict `<` / `>` inequalities to handle duplicates correctly",
        },
      ],
      preferableReason:
        "The 3-step structural algorithm collapses factorial brute force (`O(N! * N)`) to `O(N)` time and `O(1)` memory, meeting the problem's strict in-place requirement.",
      tradeoffNote:
        "This exact 3-step procedure is the textbook implementation behind C++ STL's `std::next_permutation`—and reversing the comparison signs gives `prevPermutation`!",
    },
    takeaways: {
      keyConcept:
        "Find the longest non-increasing suffix, raise the pivot immediately before it by swapping with the smallest suffix element strictly greater than it, and reverse the suffix.",
      algorithmicPattern: "Lexicographic Pivot + Suffix Reversal",
      commonMistakes: [
        "Using strict `>` instead of `>=` when skipping duplicates (`nums[i] >= nums[i + 1]` and `nums[j] <= nums[i]`), causing `[1, 5, 1]` to swap `1` with `1`!",
        "Sorting the suffix `[i + 1 .. n - 1]` in `O(N log N)` instead of reversing it in `O(N)` (it's already sorted descending!).",
      ],
      edgeCases: [
        "Single element `[5]` -> `i = -1`, suffix reverse `[0..0]` leaves `[5]` unchanged.",
        "Duplicate elements `[1, 1, 5]` -> `[1, 5, 1]` and `[2, 3, 1, 3, 3]` -> `[2, 3, 3, 1, 3]`.",
      ],
      interviewTips: [
        "Clearly explain WHY the suffix remains non-increasing after swapping `nums[i]` with the *rightmost* `nums[j] > nums[i]`.",
        "Also mention how to reverse the inequalities for `Previous Permutation` if asked as a follow-up.",
      ],
      relatedProblemIds: ["rearrange-array-elements-by-sign", "sort-an-array-of-0's-1's-and-2's", "left-rotate-array"],
    },
  },

  {
    id: "majority-element-ii",
    sequenceNumber: 94,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Majority Element-II",
    difficulty: "Core",
    topicTags: ["Arrays", "Hashing"],
    patternTags: ["Frequency Counting"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/majority-element-ii",
      leetcodeUrl: "https://leetcode.com/problems/majority-element-ii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-ii-n-by-3",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of length `n`, find and return all elements that appear strictly more than `floor(n / 3)` times. Since at most two distinct values can each exceed one-third of the array, the returned list contains zero, one, or two elements (sorted ascending here for deterministic ordering, though any order is valid).",
      inputFormat:
        "An integer array `nums` of length `n` (`2 <= n <= 10^5`, `-10^4 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a list/vector containing every integer occurring strictly more than `n / 3` times.",
      constraints: [
        "n == nums.length",
        "2 <= n <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums = [1, 2, 1, 1, 3, 2]",
          output: "[1]",
          explanation:
            "n = 6, so threshold is floor(6 / 3) = 2. Value 1 appears 3 times (> 2), while 2 appears 2 times and 3 appears 1 time.",
        },
        {
          input: "nums = [1, 2, 1, 1, 3, 2, 2]",
          output: "[1, 2]",
          explanation:
            "n = 7, so threshold is floor(7 / 3) = 2. Both 1 and 2 appear 3 times (> 2).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> majorityElementTwo(vector<int>& nums)` | Java: `public List<Integer> majorityElementTwo(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Frequency Counting with Early Pair Cap",
      intuition: {
        thinking:
          "To check which values appear more than `floor(n / 3)` times without extra hash structures, scan each unique element and count all of its occurrences across the array.",
        coreIdea:
          "Iterate `i = 0 .. n - 1`. If `nums[i]` is not already recorded in `ans`, count how many times `nums[i]` appears across `nums[0 .. n - 1]`. Whenever `count > n / 3`, push `nums[i]` into `ans`. Stop immediately if `ans.size() == 2`, because at most two numbers can exceed `n / 3` frequency.",
        whyItWorks:
          "Since `(floor(n / 3) + 1) * 3 >= n + 1 > n`, three distinct values cannot simultaneously exceed `floor(n / 3)`. Checking every distinct element by full scan guarantees finding all valid super-majority values.",
      },
      visual: {
        title: "Nested Counting on nums = [1, 2, 1, 1, 3, 2]",
        caption: "Threshold is floor(6 / 3) = 2. Checks i=0 (1 -> count 3 > 2), skips duplicates in ans, tests i=1 (2 -> count 2) and i=4 (3 -> count 1).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", address: "cnt=3 > 2", highlight: "success" },
            { index: "1", value: "2", address: "cnt=2 <= 2", highlight: "warn" },
            { index: "2", value: "1", address: "in ans", highlight: "dim" },
            { index: "3", value: "1", address: "in ans", highlight: "dim" },
            { index: "4", value: "3", address: "cnt=1 <= 2", highlight: "dim" },
            { index: "5", value: "2", address: "cnt=2 <= 2", highlight: "dim" },
          ],
          pointers: [
            { label: "i=0 -> ans=[1]", cellIndex: 0, color: "success" },
            { label: "i=1 -> skip (2<=2)", cellIndex: 1, color: "warn" },
          ],
          bracket: { from: 0, to: 5, label: "Each unrecorded element scans all N positions" },
        },
        components: [
          { label: "ans Guard", desc: "Prevents recounting a value already accepted into ans and exits once ans.size() == 2." },
          { label: "Inner Counter Loop", desc: "Counts total occurrences of nums[i] across indices 0..n-1." },
        ],
        walkthroughSteps: [
          "At i = 0 (value 1), inner scan finds 3 matches (> 6 / 3 = 2), so ans becomes [1].",
          "At i = 1 (value 2), inner scan counts 2 matches (not > 2), so 2 is rejected.",
          "Indices 2 and 3 (value 1) are skipped via ans membership; index 4 (value 3) has count 1 -> returns [1].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty list `ans` and compute `threshold = n / 3`.",
          "For `i = 0` to `n - 1`: if `nums[i]` is already in `ans`, continue.",
          "Count `freq` of `nums[i]` across `j = 0 .. n - 1`; if `freq > threshold`, append `nums[i]` to `ans`.",
          "If `ans.size() == 2`, break early; sort `ans` ascending and return it.",
        ],
        pseudocode: `function majorityElementTwoBrute(nums):
    n = length(nums)
    ans = []
    for i = 0 to n - 1:
        if nums[i] in ans: continue
        cnt = 0
        for j = 0 to n - 1:
            if nums[j] == nums[i]: cnt++
        if cnt > n / 3:
            ans.append(nums[i])
        if length(ans) == 2: break
    sort(ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> majorityElementTwo(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int threshold = n / 3;
        vector<int> ans;

        // Test each candidate not yet recorded in ans
        for (int i = 0; i < n; ++i) {
            if (!ans.empty() && ans[0] == nums[i]) {
                continue;
            }
            int cnt = 0;
            for (int j = 0; j < n; ++j) {
                if (nums[j] == nums[i]) {
                    ++cnt;
                }
            }
            if (cnt > threshold) {
                ans.push_back(nums[i]);
            }
            // At most two elements can appear strictly more than n / 3 times
            if (ans.size() == 2) {
                break;
            }
        }

        sort(ans.begin(), ans.end());
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> majorityElementTwo(int[] nums) {
        int n = nums.length;
        int threshold = n / 3;
        List<Integer> ans = new ArrayList<>();

        // Test each candidate not yet recorded in ans
        for (int i = 0; i < n; i++) {
            if (!ans.isEmpty() && ans.get(0) == nums[i]) {
                continue;
            }
            int cnt = 0;
            for (int j = 0; j < n; j++) {
                if (nums[j] == nums[i]) {
                    cnt++;
                }
            }
            if (cnt > threshold) {
                ans.add(nums[i]);
            }
            // At most two elements can appear strictly more than n / 3 times
            if (ans.size() == 2) {
                break;
            }
        }

        Collections.sort(ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Checking `ans.size() == 2` relies on the pigeonhole property that at most 2 elements can exceed `floor(n / 3)` frequency.",
          "When fewer than 2 majority elements exist, the outer loop still executes up to `N` full scans (`O(N^2)`), timing out for `N = 10^5`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `O(N^2)` nested counting with early exit at size 2 and deterministic ascending sort.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When fewer than two super-majority elements exist, each distinct element triggers a full `O(N)` scan, giving `O(N^2)` worst-case comparisons.",
        spaceExplanation:
          "Only scalar loop counters and the <=2-element output list are allocated.",
      },
    },
    optimized: {
      label: "Extended Boyer-Moore Majority Voting (2 Candidates)",
      intuition: {
        thinking:
          "For `> n / 2`, cancelling pairs of 2 distinct elements left 1 surviving candidate. For `> n / 3`, cancelling triples of 3 distinct elements must leave at most 2 surviving candidates!",
        bruteForceBottleneck:
          "Nested scanning takes `O(N^2)` time, while a hash map uses `O(N)` extra space to count every distinct number.",
        coreIdea:
          "Maintain two candidate slots `(cand1, cnt1)` and `(cand2, cnt2)`. As we scan each `x`: if `x` matches an active candidate (`cnt > 0`), increment its count; else if either slot has `cnt == 0`, claim that slot for `x` with `cnt = 1`; otherwise `x` differs from both active candidates, so decrement BOTH `cnt1` and `cnt2` (forming a 3-distinct-element cancellation triple). Afterward, do a second linear pass to verify which surviving candidates truly appear `> n / 3` times.",
        eliminatedWork:
          "Eliminates both `O(N^2)` nested scans and `O(N)` hash tables—narrowing the search space to at most 2 candidates in `O(N)` time and `O(1)` memory.",
        techniqueUsed: "Extended Boyer-Moore Three-Way Cancellation + Verification Pass",
        whyItWorks:
          "Every decrement step cancels one copy of `cand1`, one copy of `cand2`, and `x`—three mutually distinct values. Since `n` elements yield at most `floor(n / 3)` disjoint 3-element triples, any value occurring strictly more than `floor(n / 3)` times cannot be completely cancelled out and must remain in `cand1` or `cand2` with `cnt > 0`. The verification pass rejects false positives whose counts merely happened to survive near the end.",
        comparisonWithBruteForce:
          "Drops worst-case runtime from `O(N^2)` to `O(N)` (two linear passes) while keeping `O(1)` auxiliary space.",
      },
      visual: {
        title: "Extended Boyer-Moore Trace on nums = [1, 2, 1, 1, 3, 2]",
        caption: "Candidate cancellation narrows to (cand1=1, cand2=2), then Pass 2 verifies counts against floor(6/3) = 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "idx 0..1: 1, 2",
              statusNote: "Claim both candidate slots",
              cells: [
                { label: "c1=1 (cnt1=1)", highlight: "accent" },
                { label: "c2=2 (cnt2=1)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "idx 2..3: 1, 1",
              statusNote: "Both match cand1 -> boost cnt1",
              cells: [
                { label: "c1=1 (cnt1=3)", highlight: "success" },
                { label: "c2=2 (cnt2=1)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "idx 4: 3",
              statusNote: "3 != c1 && 3 != c2 -> cancel triple {1, 2, 3}!",
              cells: [
                { label: "c1=1 (cnt1=2)", highlight: "warn" },
                { label: "c2=2 (cnt2=0)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "idx 5: 2 & Pass 2 Verify",
              statusNote: "c2=2 (cnt2=1). Verify: freq(1)=3 > 2, freq(2)=2 <= 2 -> [1]",
              cells: [
                { label: "1: freq=3 (>2)", highlight: "success" },
                { label: "2: freq=2 (reject)", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "Two Candidate Slots", desc: "Active match checks (`cnt > 0 && x == cand`) run before empty-slot checks (`cnt == 0`) so identical candidates never duplicate." },
          { label: "Pass 2 Verification", desc: "Required because unlike n/2 with guaranteed existence, surviving candidates for n/3 may still have frequency <= floor(n/3)." },
        ],
        walkthroughSteps: [
          "Pass 1 scans [1, 2, 1, 1, 3, 2]: elements 1 and 2 claim c1 and c2; element 3 cancels one vote from each; final 2 reclaims c2.",
          "Pass 2 counts exact frequencies of surviving active candidates: freq(1) = 3 and freq(2) = 2.",
          "Since 3 > 6 / 3 (= 2) and 2 <= 2, only [1] is returned.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `cand1 = 0, cand2 = 0, cnt1 = 0, cnt2 = 0`.",
          "Pass 1 (Candidate Selection): for each `x` in `nums`, check active matches (`cnt1 > 0 && x == cand1`, then `cnt2 > 0 && x == cand2`), else claim an empty slot (`cnt1 == 0` or `cnt2 == 0`), else decrement both `cnt1` and `cnt2`.",
          "Pass 2 (Verification): count actual occurrences `c1` of `cand1` (if `cnt1 > 0`) and `c2` of `cand2` (if `cnt2 > 0`).",
          "Append candidates whose verified frequency exceeds `n / 3`, sort `ans`, and return it.",
        ],
        pseudocode: `function majorityElementTwo(nums):
    cand1 = 0, cand2 = 0, cnt1 = 0, cnt2 = 0
    for x in nums:
        if cnt1 > 0 and x == cand1: cnt1++
        else if cnt2 > 0 and x == cand2: cnt2++
        else if cnt1 == 0: cand1 = x; cnt1 = 1
        else if cnt2 == 0: cand2 = x; cnt2 = 1
        else: cnt1--; cnt2--
    c1 = 0, c2 = 0
    for x in nums:
        if cnt1 > 0 and x == cand1: c1++
        else if cnt2 > 0 and x == cand2: c2++
    ans = []
    if c1 > length(nums) / 3: ans.append(cand1)
    if c2 > length(nums) / 3: ans.append(cand2)
    sort(ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> majorityElementTwo(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int cand1 = 0, cand2 = 0;
        int cnt1 = 0, cnt2 = 0;

        // Phase 1: three-way cancellation leaving at most 2 candidate values
        for (int x : nums) {
            if (cnt1 > 0 && x == cand1) {
                ++cnt1;
            } else if (cnt2 > 0 && x == cand2) {
                ++cnt2;
            } else if (cnt1 == 0) {
                cand1 = x;
                cnt1 = 1;
            } else if (cnt2 == 0) {
                cand2 = x;
                cnt2 = 1;
            } else {
                --cnt1;
                --cnt2;
            }
        }

        // Phase 2: verify exact counts because n/3 majority existence is not guaranteed
        int c1 = 0, c2 = 0;
        for (int x : nums) {
            if (cnt1 > 0 && x == cand1) {
                ++c1;
            } else if (cnt2 > 0 && x == cand2) {
                ++c2;
            }
        }

        vector<int> ans;
        int threshold = n / 3;
        if (c1 > threshold) ans.push_back(cand1);
        if (c2 > threshold) ans.push_back(cand2);
        sort(ans.begin(), ans.end());
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> majorityElementTwo(int[] nums) {
        int n = nums.length;
        int cand1 = 0, cand2 = 0;
        int cnt1 = 0, cnt2 = 0;

        // Phase 1: three-way cancellation leaving at most 2 candidate values
        for (int x : nums) {
            if (cnt1 > 0 && x == cand1) {
                cnt1++;
            } else if (cnt2 > 0 && x == cand2) {
                cnt2++;
            } else if (cnt1 == 0) {
                cand1 = x;
                cnt1 = 1;
            } else if (cnt2 == 0) {
                cand2 = x;
                cnt2 = 1;
            } else {
                cnt1--;
                cnt2--;
            }
        }

        // Phase 2: verify exact counts because n/3 majority existence is not guaranteed
        int c1 = 0, c2 = 0;
        for (int x : nums) {
            if (cnt1 > 0 && x == cand1) {
                c1++;
            } else if (cnt2 > 0 && x == cand2) {
                c2++;
            }
        }

        List<Integer> ans = new ArrayList<>();
        int threshold = n / 3;
        if (c1 > threshold) ans.add(cand1);
        if (c2 > threshold) ans.add(cand2);
        Collections.sort(ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Checking `cnt1 > 0 && x == cand1` and `cnt2 > 0 && x == cand2` BEFORE `cnt1 == 0` / `cnt2 == 0` guarantees `cand1` and `cand2` never store the same active value—and avoids needing sentinel values like `INT_MIN`!",
          "Guarding Phase 2 with `cnt1 > 0` / `cnt2 > 0` ensures an unused candidate slot (e.g., `cand2 == 0` when all elements equal `5`) is never verified as `0`.",
        ],
        equivalenceNote:
          "C++ and Java execute the exact same 2-pass Extended Boyer-Moore candidate selection and verification in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Performs two sequential linear scans over `nums` (`O(2N) = O(N)`) plus sorting at most 2 elements (`O(1)`).",
        spaceExplanation:
          "Uses only four scalar variables (`cand1`, `cand2`, `cnt1`, `cnt2`) and two verification counters.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested counting per distinct value with size-2 cap",
          optimized: "Extended Boyer-Moore (2 candidates + verification pass)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple brute-force baseline with zero extra data structures",
          optimized: "Optimal linear time and constant space; handles any 32-bit values without sentinels",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails time limits when `N = 10^5` and fewer than 2 answers exist",
          optimized: "Requires careful branch ordering so both candidate slots never hold the same value",
        },
      ],
      preferableReason:
        "Extended Boyer-Moore matches hash-map speed (`O(N)`) while eliminating hash-table memory (`O(1)` space), meeting strict linear-time, constant-space interview constraints.",
      tradeoffNote:
        "If an interviewer generalizes to `> n / k` elements, maintaining `k - 1` candidate pairs scales in `O(N * k)` time (or `O(N)` with a `k`-capacity hash map).",
    },
    takeaways: {
      keyConcept:
        "At most `k - 1` elements can appear more than `n / k` times; for `n / 3`, cancelling distinct triples leaves at most 2 candidate values that must be verified in a second pass.",
      algorithmicPattern: "Generalized Boyer-Moore Majority Voting",
      commonMistakes: [
        "Putting `if (cnt1 == 0)` BEFORE checking `x == cand2`, allowing both `cand1` and `cand2` to hold the same element and double-count it!",
        "Skipping the Phase 2 verification pass—unlike Majority Element I, `n / 3` majority elements might not exist at all (e.g., `[1, 2, 3, 4]`).",
      ],
      edgeCases: [
        "Zero majority elements (e.g., `[1, 2, 3, 4]` -> `[]`) and minimum `n = 2` with distinct elements (`[1, 2]` -> `[1, 2]`, since `2 / 3 = 0` and `1 > 0`).",
        "All elements equal (e.g., `[0, 0, 0]` -> `[0]`), verifying that `0` does not collide with initial `cand1 = 0, cand2 = 0`.",
      ],
      interviewTips: [
        "Explain the proof by 3-distinct-element cancellation first, then show why `k - 1` candidates generalize to `> n / k`.",
        "Highlight why checking `cnt > 0 && x == cand` before `cnt == 0` eliminates sentinel bugs when `nums` contains `0` or `INT_MIN`.",
      ],
      relatedProblemIds: ["majority-element-i", "find-the-repeating-and-missing-number", "sort-an-array-of-0's-1's-and-2's"],
    },
  },

  {
    id: "find-the-repeating-and-missing-number",
    sequenceNumber: 95,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Find the repeating and missing number",
    difficulty: "Core",
    topicTags: ["Arrays", "Sorting"],
    patternTags: ["Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-the-repeating-and-missing-number",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-missing-and-repeating-numbers-in-an-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a read-only integer array `nums` of size `n` where integers belong to `[1, n]`, exactly one value `A` appears twice and one value `B` is missing, while all remaining `n - 2` values appear once. Return `[A, B]` (repeating first, missing second) without modifying `nums`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, values in `[1, n]`).",
      outputFormat:
        "Return a 2-element array `[A, B]` where `A` is the repeating number and `B` is the missing number.",
      constraints: [
        "n == nums.length",
        "1 <= n <= 10^5",
        "1 <= nums[i] <= n",
        "Input array must not be modified",
      ],
      examples: [
        {
          input: "nums = [3, 5, 4, 1, 1]",
          output: "[1, 2]",
          explanation:
            "For n = 5, value 1 appears twice (A = 1) and value 2 never appears (B = 2).",
        },
        {
          input: "nums = [1, 2, 3, 6, 7, 5, 7]",
          output: "[7, 4]",
          explanation:
            "For n = 7, value 7 appears twice (A = 7) and value 4 is missing (B = 4).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> findMissingRepeatingNumbers(vector<int> nums)` | Java: `public int[] findMissingRepeatingNumbers(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive 1..N Frequency Search",
      intuition: {
        thinking:
          "Since valid values are strictly bounded between `1` and `n` and we cannot modify `nums`, we can check every integer `val` from `1` to `n` and count how many times it appears in `nums`.",
        coreIdea:
          "For `val = 1 .. n`, scan `nums` counting occurrences of `val`. If `count == 2`, record `repeating = val`; if `count == 0`, record `missing = val`. Break once both are identified.",
        whyItWorks:
          "Every integer in `[1, n]` has frequency `2` (repeating), `0` (missing), or `1` (normal), so scanning `1..n` deterministically locates both `A` and `B` without altering `nums`.",
      },
      visual: {
        title: "Exhaustive 1..5 Scan on nums = [3, 5, 4, 1, 1]",
        caption: "Tests each target value 1..5 against the entire array until both frequency=2 (A) and frequency=0 (B) are found.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Check val = 1",
              statusNote: "Scans [3, 5, 4, 1, 1] -> count = 2 => repeating A = 1!",
              cells: [
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "1", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Check val = 2",
              statusNote: "Scans [3, 5, 4, 1, 1] -> count = 0 => missing B = 2!",
              cells: [
                { label: "3 != 2", highlight: "dim" },
                { label: "5 != 2", highlight: "dim" },
                { label: "4 != 2", highlight: "dim" },
                { label: "1 != 2", highlight: "dim" },
                { label: "1 != 2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Early Exit",
              statusNote: "Both A = 1 and B = 2 found -> return [1, 2]",
              cells: [
                { label: "A = 1", highlight: "success" },
                { label: "B = 2", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Value Probe 1..n", desc: "Tests each candidate number in the expected permutation range [1, n]." },
          { label: "Read-Only Inner Scan", desc: "Counts occurrences without mutating the input array." },
        ],
        walkthroughSteps: [
          "Probe val = 1: finds 2 occurrences at indices 3 and 4 -> sets repeating = 1.",
          "Probe val = 2: finds 0 occurrences -> sets missing = 2.",
          "Stops early once both values are found (worst case checks all n values when A, B are near n).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `repeating = -1` and `missing = -1`.",
          "For `val = 1` to `n`: count `freq` of `val` across `nums`.",
          "If `freq == 2`, set `repeating = val`; else if `freq == 0`, set `missing = val`.",
          "If both `repeating != -1` and `missing != -1`, break early and return `[repeating, missing]`.",
        ],
        pseudocode: `function findMissingRepeatingBrute(nums):
    n = length(nums)
    repeating = -1, missing = -1
    for val = 1 to n:
        cnt = 0
        for x in nums:
            if x == val: cnt++
        if cnt == 2: repeating = val
        else if cnt == 0: missing = val
        if repeating != -1 and missing != -1: break
    return [repeating, missing]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findMissingRepeatingNumbers(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        int repeating = -1, missing = -1;

        // Probe every value in [1, n] without mutating nums
        for (int val = 1; val <= n; ++val) {
            int cnt = 0;
            for (int x : nums) {
                if (x == val) {
                    ++cnt;
                }
            }
            if (cnt == 2) {
                repeating = val;
            } else if (cnt == 0) {
                missing = val;
            }
            if (repeating != -1 && missing != -1) {
                break;
            }
        }
        return {repeating, missing};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] findMissingRepeatingNumbers(int[] nums) {
        int n = nums.length;
        int repeating = -1, missing = -1;

        // Probe every value in [1, n] without mutating nums
        for (int val = 1; val <= n; val++) {
            int cnt = 0;
            for (int x : nums) {
                if (x == val) {
                    cnt++;
                }
            }
            if (cnt == 2) {
                repeating = val;
            } else if (cnt == 0) {
                missing = val;
            }
            if (repeating != -1 && missing != -1) {
                break;
            }
        }
        return new int[]{repeating, missing};
    }
}`,
        lineByLineNotes: [
          "Satisfies the read-only requirement and `O(1)` space, at the cost of `O(N^2)` worst-case time when `A` or `B` lies near `n`.",
          "A frequency array of size `n + 1` improves time to `O(N)` at the cost of `O(N)` auxiliary memory.",
        ],
        equivalenceNote:
          "C++ and Java execute identical `1..n` frequency probes without modifying the input array.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Tests up to `N` values, scanning `N` array elements per value (`O(N^2)` worst case).",
        spaceExplanation:
          "Uses only constant scalar counters.",
      },
    },
    optimized: {
      label: "64-Bit Algebraic Equations (Sum & Sum of Squares)",
      intuition: {
        thinking:
          "With two unknowns (`A` and `B`), we just need two independent equations! Comparing the array's actual sum and sum-of-squares against the known formulas for `1..n` immediately gives `A - B` and `A^2 - B^2`.",
        bruteForceBottleneck:
          "Probing each `1..n` value rescans the array up to `N` times (`O(N^2)`), while a counting array allocates `O(N)` extra space.",
        coreIdea:
          "Using 64-bit `long long` / `long` arithmetic to avoid overflow (since `S2N ~ 2 * 10^{15} / 6` for `n = 10^5`), compute `SN = n(n+1)/2` and `S2N = n(n+1)(2n+1)/6`, plus the actual sums `S` and `S2` of `nums`. Then `val1 = S - SN = A - B` and `val2 = S2 - S2N = A^2 - B^2 = (A - B)(A + B)`. Dividing gives `A + B = val2 / val1`, from which `A = (val1 + (A + B)) / 2` and `B = A - val1`.",
        eliminatedWork:
          "Eliminates both nested `O(N^2)` rescans and the `O(N)` frequency array—computing both unknowns in a single read-only linear pass and `O(1)` space!",
        techniqueUsed: "Algebraic Sum & Sum-of-Squares Difference Equations (64-Bit Safe)",
        whyItWorks:
          "Every normal number in `[1, n]` cancels out between `(S, S2)` and `(SN, S2N)`, isolating `A - B` and `A^2 - B^2`. Because `A != B`, `val1 != 0`, making `A + B = (A^2 - B^2) / (A - B)` exact and uniquely determining `A` and `B` without mutating `nums`.",
        comparisonWithBruteForce:
          "Reduces time from `O(N^2)` to a single `O(N)` pass while maintaining strict `O(1)` extra space and read-only immutability.",
      },
      visual: {
        title: "Sum & Sum-of-Squares Equations on nums = [3, 5, 4, 1, 1]",
        caption: "Cancels common elements [3, 4, 5, 1] against [1, 2, 3, 4, 5] to solve A - B = -1 and A + B = 3.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Expected Formulas (n = 5)",
              statusNote: "SN = 5*6/2 = 15, S2N = 5*6*11/6 = 55",
              cells: [
                { label: "SN = 15", highlight: "accent" },
                { label: "S2N = 55", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Actual Array Sums",
              statusNote: "nums = [3, 5, 4, 1, 1] -> S = 14, S2 = 9+25+16+1+1 = 52",
              cells: [
                { label: "S = 14", highlight: "warn" },
                { label: "S2 = 52", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Solve Linear System",
              statusNote: "A - B = -1, A^2 - B^2 = -3 -> A + B = -3 / -1 = 3",
              cells: [
                { label: "A = (-1+3)/2 = 1", highlight: "success" },
                { label: "B = 1 - (-1) = 2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "64-Bit Accumulators", desc: "Prevents signed 32-bit overflow since n(n+1)(2n+1)/6 reaches ~3.33 * 10^14 at n = 10^5." },
          { label: "Difference of Squares Identity", desc: "A^2 - B^2 = (A - B)(A + B) converts quadratic difference into A + B via exact division." },
        ],
        walkthroughSteps: [
          "Compute SN = 15 and S2N = 55 in 64-bit integers; scan nums to get S = 14 and S2 = 52.",
          "Obtain val1 = S - SN = -1 (A - B) and val2 = S2 - S2N = -3 (A^2 - B^2).",
          "Compute sumAB = (-3) / (-1) = 3, giving repeating A = (-1 + 3) / 2 = 1 and missing B = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Cast `n = nums.length` to 64-bit (`long long` / `long`).",
          "Compute `SN = n * (n + 1) / 2` and `S2N = n * (n + 1) * (2 * n + 1) / 6`.",
          "Scan `nums` once to accumulate 64-bit `S = sum(x)` and `S2 = sum(x * x)`.",
          "Compute `val1 = S - SN`, `val2 = S2 - S2N`, `sumAB = val2 / val1`, `A = (val1 + sumAB) / 2`, and `B = A - val1`; return `[A, B]`.",
        ],
        pseudocode: `function findMissingRepeating(nums):
    n = int64(length(nums))
    SN = n * (n + 1) / 2
    S2N = n * (n + 1) * (2 * n + 1) / 6
    S = 0, S2 = 0
    for x in nums:
        S += int64(x)
        S2 += int64(x) * int64(x)
    val1 = S - SN          // A - B
    val2 = S2 - S2N        // A^2 - B^2
    sumAB = val2 / val1    // A + B
    A = (val1 + sumAB) / 2
    B = A - val1
    return [int32(A), int32(B)]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> findMissingRepeatingNumbers(vector<int> nums) {
        long long n = static_cast<long long>(nums.size());

        // 64-bit expected sum and sum of squares for [1..n] (max ~3.33e14 for n = 1e5)
        long long sN = n * (n + 1) / 2;
        long long s2N = n * (n + 1) * (2 * n + 1) / 6;

        long long s = 0, s2 = 0;
        for (int x : nums) {
            long long v = x;
            s += v;
            s2 += v * v;
        }

        // val1 = A - B, val2 = A^2 - B^2 = (A - B)(A + B)
        long long val1 = s - sN;
        long long val2 = s2 - s2N;
        if (val1 == 0) {
            return {-1, -1};
        }

        long long sumAB = val2 / val1;
        long long repeating = (val1 + sumAB) / 2;
        long long missing = repeating - val1;

        return {static_cast<int>(repeating), static_cast<int>(missing)};
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] findMissingRepeatingNumbers(int[] nums) {
        long n = nums.length;

        // 64-bit expected sum and sum of squares for [1..n] (max ~3.33e14 for n = 1e5)
        long sN = n * (n + 1) / 2;
        long s2N = n * (n + 1) * (2 * n + 1) / 6;

        long s = 0, s2 = 0;
        for (int x : nums) {
            long v = x;
            s += v;
            s2 += v * v;
        }

        // val1 = A - B, val2 = A^2 - B^2 = (A - B)(A + B)
        long val1 = s - sN;
        long val2 = s2 - s2N;
        if (val1 == 0) {
            return new int[]{-1, -1};
        }

        long sumAB = val2 / val1;
        long repeating = (val1 + sumAB) / 2;
        long missing = repeating - val1;

        return new int[]{(int) repeating, (int) missing};
    }
}`,
        lineByLineNotes: [
          "Converting `n` and `x` to 64-bit (`long long` / `long`) BEFORE squaring or multiplying avoids signed 32-bit overflow (`n = 10^5` produces `s2N ~ 3.33 * 10^14`, far above `2^31 - 1`).",
          "Because `nums` is only read and never modified, this strictly obeys the read-only constraint.",
        ],
        equivalenceNote:
          "C++ and Java compute identical 64-bit sum and sum-of-squares differences to solve `[repeating, missing]` in `O(N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single pass accumulating `S` and `S2`, followed by `O(1)` arithmetic.",
        spaceExplanation:
          "Uses only six 64-bit scalar variables without altering `nums`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested `1..n` frequency probing",
          optimized: "64-bit algebraic equations (`S - SN` and `S2 - S2N`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero risk of arithmetic overflow",
          optimized: "Single linear pass, `O(1)` space, strictly read-only",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow (`TLE`) for `N = 10^5`",
          optimized: "Requires 64-bit (`long long` / `long`); if `N > 10^6`, use Bitwise XOR instead",
        },
      ],
      preferableReason:
        "The algebraic method runs in a single linear pass with `O(1)` space and leaves `nums` completely unmodified, whereas brute force scales quadratically.",
      tradeoffNote:
        "Mention the Bitwise XOR bucketing alternative in interviews: XORing `nums` with `1..n` yields `A ^ B` with zero overflow risk even if `N > 10^6`, at the cost of a second linear pass to distinguish `A` from `B`.",
    },
    takeaways: {
      keyConcept:
        "Two linear-time invariants (`sum` and `sum of squares`) turn a missing-and-repeating scan into two equations in two unknowns `(A - B)` and `(A^2 - B^2)`.",
      algorithmicPattern: "Algebraic Difference Equations (with 64-Bit Guard)",
      commonMistakes: [
        "Computing `n * (n + 1) * (2 * n + 1)` or `x * x` in 32-bit `int` before assigning to `long long` / `long`, causing silent overflow!",
        "Returning `[missing, repeating]` in swapped order—double-check index 0 is repeating (`A`) and index 1 is missing (`B`).",
      ],
      edgeCases: [
        "Minimum valid length `n = 2` (e.g., `[1, 1]` -> `[1, 2]` and `[2, 2]` -> `[2, 1]`).",
        "Large `n = 10^5` where `S2N ~ 3.33 * 10^14` requires 64-bit signed arithmetic.",
      ],
      interviewTips: [
        "Always check whether input mutation is permitted—if forbidden (as here), discard cyclic-sort or sign-flipping tricks immediately.",
        "Explain both the Sum-of-Squares method (with 64-bit check) and the Bitwise XOR split (`x & -x`) so the interviewer sees complete mastery.",
      ],
      relatedProblemIds: ["find-missing-number", "majority-element-ii", "count-inversions"],
    },
  },

  {
    id: "count-inversions",
    sequenceNumber: 96,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Count Inversions",
    difficulty: "Pro",
    topicTags: ["Arrays"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-inversions",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-inversions-in-an-array-using-merge-sort",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, return the total number of inversions in the array as a 64-bit integer. A pair of indices `(i, j)` forms an inversion if `0 <= i < j < nums.length` and `nums[i] > nums[j]`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^5`, `-10^5 <= nums[i] <= 10^5`).",
      outputFormat:
        "Return a 64-bit integer (`long long` / `long`) giving the total inversion count.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^5 <= nums[i] <= 10^5",
        "Max inversions n*(n-1)/2 ~ 5 * 10^9 requires 64-bit integer",
      ],
      examples: [
        {
          input: "nums = [2, 3, 7, 1, 3, 5]",
          output: "5",
          explanation:
            "The 5 inverted pairs are (2, 1), (3, 1), (7, 1), (7, 3), and (7, 5).",
        },
        {
          input: "nums = [-10, -5, 6, 11, 15, 17]",
          output: "0",
          explanation:
            "The array is already non-decreasing, so zero pairs satisfy nums[i] > nums[j].",
        },
      ],
      starterSignatureNote:
        "C++: `long long int numberOfInversions(vector<int> nums)` | Java: `public long numberOfInversions(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Pairs Nested Loop Comparison",
      intuition: {
        thinking:
          "Directly apply the definition: inspect every ordered index pair `(i, j)` with `i < j` and increment a 64-bit counter whenever `nums[i] > nums[j]`.",
        coreIdea:
          "Run outer loop `i = 0 .. n - 2` and inner loop `j = i + 1 .. n - 1`. Whenever `nums[i] > nums[j]`, increment `inversions` (stored in 64-bit `long long` / `long`).",
        whyItWorks:
          "Every pair `(i, j)` with `i < j` is examined exactly once, so the final sum equals the exact inversion count.",
      },
      visual: {
        title: "All-Pairs Check on nums = [2, 3, 7, 1, 3, 5]",
        caption: "Tests all 15 pairs (i < j); highlights the 5 pairs where nums[i] > nums[j].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (2), i = 1 (3)",
              statusNote: "2 > 1 (inv #1), 3 > 1 (inv #2)",
              cells: [
                { label: "(2, 1)", highlight: "success" },
                { label: "(3, 1)", highlight: "success" },
                { label: "other j: no", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2 (7)",
              statusNote: "7 > 1, 7 > 3, 7 > 5 -> 3 more inversions (#3, #4, #5)",
              cells: [
                { label: "(7, 1)", highlight: "success" },
                { label: "(7, 3)", highlight: "success" },
                { label: "(7, 5)", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 3..4 (1, 3)",
              statusNote: "Remaining suffix [1, 3, 5] is sorted -> 0 more inversions -> Total = 5",
              cells: [
                { label: "inv = 5", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Ordered Pair Loop", desc: "Enumerates all n*(n-1)/2 pairs with i < j." },
          { label: "64-Bit Counter", desc: "Prevents overflow when n = 10^5 in reverse-sorted arrays (up to ~5 * 10^9)." },
        ],
        walkthroughSteps: [
          "Outer i = 0 (2) finds 1 smaller value to its right (1); i = 1 (3) finds 1 smaller value (1).",
          "Outer i = 2 (7) finds 3 smaller values to its right (1, 3, 5), bringing count to 5.",
          "Outer i = 3, 4 find 0 smaller values; returns 5 after O(N^2) pair comparisons.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `inversions = 0`.",
          "For `i = 0` to `n - 2`: for `j = i + 1` to `n - 1`, if `nums[i] > nums[j]`, increment `inversions`.",
          "Return `inversions`.",
        ],
        pseudocode: `function numberOfInversionsBrute(nums):
    n = length(nums)
    inversions = int64(0)
    for i = 0 to n - 2:
        for j = i + 1 to n - 1:
            if nums[i] > nums[j]:
                inversions++
    return inversions`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    long long int numberOfInversions(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        long long int inversions = 0;

        // Enumerate every index pair (i, j) with i < j
        for (int i = 0; i < n - 1; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (nums[i] > nums[j]) {
                    ++inversions;
                }
            }
        }
        return inversions;
    }
};`,
        java: `import java.util.*;

class Solution {
    public long numberOfInversions(int[] nums) {
        int n = nums.length;
        long inversions = 0L;

        // Enumerate every index pair (i, j) with i < j
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                if (nums[i] > nums[j]) {
                    inversions++;
                }
            }
        }
        return inversions;
    }
}`,
        lineByLineNotes: [
          "Using `long long int` (C++) and `long` (Java) prevents 32-bit overflow when `n = 10^5` yields up to `5 * 10^9` inversions.",
          "Performs `n * (n - 1) / 2` comparisons (~5 * 10^9 ops at `n = 10^5`), causing Time Limit Exceeded.",
        ],
        equivalenceNote:
          "C++ and Java implement identical `O(N^2)` pair-checking loops with 64-bit counters.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Evaluates `n(n - 1) / 2 = Theta(N^2)` ordered index pairs.",
        spaceExplanation:
          "Allocates only constant loop and accumulator variables.",
      },
    },
    optimized: {
      label: "Merge Sort Divide-and-Conquer Inversion Counting",
      intuition: {
        thinking:
          "When two already-sorted halves `[low..mid]` and `[mid+1..high]` are merged, if `arr[left] > arr[right]`, then EVERY element from `left` through `mid` is also strictly greater than `arr[right]`—letting us count an entire batch of inversions in `O(1)`!",
        bruteForceBottleneck:
          "Comparing pairs one by one wastes `O(N^2)` work by ignoring transitivity across sorted subarrays.",
        coreIdea:
          "Run Merge Sort on `nums`. Recursively count inversions inside `[low..mid]` and `[mid+1..high]`. During the merge step, whenever `arr[left] <= arr[right]`, copy `arr[left++]` (no inversion, since `>` is strict); whenever `arr[left] > arr[right]`, add `(mid - left + 1)` to the 64-bit inversion count and copy `arr[right++]`.",
        eliminatedWork:
          "Replaces individual `O(N^2)` pair checks with batch `(mid - left + 1)` accumulation during `O(N log N)` sorted merges.",
        techniqueUsed: "Merge Sort Cross-Inversion Batch Counting",
        whyItWorks:
          "Every inversion `(i, j)` lies entirely in the left half, entirely in the right half, or crosses between left (`i in [low..mid]`) and right (`j in [mid+1..high]`). Sorting both halves preserves cross-half `i < j` ordering while ordering each half internally so that `arr[left] > arr[right]` implies `arr[k] > arr[right]` for all `left <= k <= mid`.",
        comparisonWithBruteForce:
          "Improves asymptotic time from `O(N^2)` down to `O(N log N)`—easily passing `N = 10^5` in milliseconds.",
      },
      visual: {
        title: "Merge Sort Inversion Tree on nums = [2, 3, 7, 1, 3, 5]",
        caption: "Left [2,3,7] and right [1,3,5] each have 0 internal inversions; cross-merge adds 3 (for 1) + 1 (for 3) + 1 (for 5) = 5.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 250,
          nodes: [
            { id: "root", x: 320, y: 40, label: "[2,3,7 | 1,3,5]", sub: "cross +5 -> total 5", highlight: "success" },
            { id: "L", x: 160, y: 125, label: "[2, 3, 7]", sub: "inv = 0", highlight: "accent" },
            { id: "R", x: 480, y: 125, label: "[1, 3, 5]", sub: "inv = 0", highlight: "accent" },
            { id: "LL", x: 85, y: 210, label: "[2, 3]", sub: "inv = 0" },
            { id: "LR", x: 225, y: 210, label: "[7]", sub: "base" },
            { id: "RL", x: 405, y: 210, label: "[1, 3]", sub: "inv = 0" },
            { id: "RR", x: 550, y: 210, label: "[5]", sub: "base" },
          ],
          edges: [
            { from: "root", to: "L", label: "inv=0", highlight: true },
            { from: "root", to: "R", label: "inv=0", highlight: true },
            { from: "L", to: "LL" },
            { from: "L", to: "LR" },
            { from: "R", to: "RL" },
            { from: "R", to: "RR" },
          ],
        },
        components: [
          { label: "Recursive Halving", desc: "Splits [low..high] at mid until singletons, summing left and right internal inversions." },
          { label: "Merge Cross-Count", desc: "When arr[left] > arr[right], adds (mid - left + 1) inversions in O(1) before advancing right." },
        ],
        walkthroughSteps: [
          "Left half [2, 3, 7] and right half [1, 3, 5] sort internally with 0 internal inversions.",
          "Merging [2, 3, 7] and [1, 3, 5]: 1 < 2 adds (2 - 0 + 1) = 3; 2 <= 3 and 3 <= 3 advance left without adding; 3 < 7 adds (2 - 2 + 1) = 1; 5 < 7 adds 1.",
          "Total across all merge levels sums to 0 + 0 + 5 = 5 inversions.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate a reusable `temp` buffer of size `n` (and clone `nums` in Java so caller data stays intact).",
          "In `mergeSort(arr, temp, low, high)`: if `low >= high`, return `0`; recursively sum left `[low..mid]` and right `[mid+1..high]` counts.",
          "In `mergeAndCount`: compare `arr[left]` and `arr[right]`. If `arr[left] <= arr[right]`, copy `arr[left++]`; else add `(mid - left + 1)` to `inv` and copy `arr[right++]`.",
          "Copy remaining tail elements and write `temp[low..high]` back into `arr[low..high]`; return total `inv`.",
        ],
        pseudocode: `function mergeAndCount(arr, temp, low, mid, high):
    left = low, right = mid + 1, idx = low, inv = 0
    while left <= mid and right <= high:
        if arr[left] <= arr[right]:
            temp[idx++] = arr[left++]
        else:
            inv += (mid - left + 1)
            temp[idx++] = arr[right++]
    while left <= mid: temp[idx++] = arr[left++]
    while right <= high: temp[idx++] = arr[right++]
    copy temp[low..high] back to arr[low..high]
    return inv`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    long long mergeAndCount(vector<int>& arr, vector<int>& temp, int low, int mid, int high) {
        long long inv = 0;
        int left = low;
        int right = mid + 1;
        int idx = low;

        // Count cross-half inversions whenever arr[left] > arr[right]
        while (left <= mid && right <= high) {
            if (arr[left] <= arr[right]) {
                temp[idx++] = arr[left++];
            } else {
                inv += static_cast<long long>(mid - left + 1);
                temp[idx++] = arr[right++];
            }
        }
        while (left <= mid) {
            temp[idx++] = arr[left++];
        }
        while (right <= high) {
            temp[idx++] = arr[right++];
        }
        for (int k = low; k <= high; ++k) {
            arr[k] = temp[k];
        }
        return inv;
    }

    long long mergeSort(vector<int>& arr, vector<int>& temp, int low, int high) {
        if (low >= high) {
            return 0;
        }
        int mid = low + (high - low) / 2;
        long long inv = 0;
        inv += mergeSort(arr, temp, low, mid);
        inv += mergeSort(arr, temp, mid + 1, high);
        inv += mergeAndCount(arr, temp, low, mid, high);
        return inv;
    }

public:
    long long int numberOfInversions(vector<int> nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) {
            return 0;
        }
        vector<int> temp(n);
        return mergeSort(nums, temp, 0, n - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private long mergeAndCount(int[] arr, int[] temp, int low, int mid, int high) {
        long inv = 0L;
        int left = low;
        int right = mid + 1;
        int idx = low;

        // Count cross-half inversions whenever arr[left] > arr[right]
        while (left <= mid && right <= high) {
            if (arr[left] <= arr[right]) {
                temp[idx++] = arr[left++];
            } else {
                inv += (long) (mid - left + 1);
                temp[idx++] = arr[right++];
            }
        }
        while (left <= mid) {
            temp[idx++] = arr[left++];
        }
        while (right <= high) {
            temp[idx++] = arr[right++];
        }
        for (int k = low; k <= high; k++) {
            arr[k] = temp[k];
        }
        return inv;
    }

    private long mergeSort(int[] arr, int[] temp, int low, int high) {
        if (low >= high) {
            return 0L;
        }
        int mid = low + (high - low) / 2;
        long inv = 0L;
        inv += mergeSort(arr, temp, low, mid);
        inv += mergeSort(arr, temp, mid + 1, high);
        inv += mergeAndCount(arr, temp, low, mid, high);
        return inv;
    }

    public long numberOfInversions(int[] nums) {
        int n = nums.length;
        if (n <= 1) {
            return 0L;
        }
        int[] arr = nums.clone();
        int[] temp = new int[n];
        return mergeSort(arr, temp, 0, n - 1);
    }
}`,
        lineByLineNotes: [
          "Pre-allocating a single `temp` array of size `n` avoids `O(N log N)` dynamic vector/array allocations across recursive calls.",
          "Using `arr[left] <= arr[right]` (non-strict `<=`) ensures equal elements do NOT count as inversions.",
        ],
        equivalenceNote:
          "C++ (`long long int`) and Java (`long`) run identical Merge Sort inversion-counting recurrences with one shared scratch buffer.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Recurrence `T(N) = 2T(N/2) + O(N)` resolves to `O(N log N)` across `log2(N)` merge levels.",
        spaceExplanation:
          "Uses a shared `O(N)` auxiliary scratch buffer `temp` (plus `arr` clone in Java) and `O(log N)` recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All-pairs nested loop comparison",
          optimized: "Merge Sort divide-and-conquer batch counting",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero auxiliary array required",
          optimized: "Scales cleanly to `N = 10^5` in milliseconds",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out (`~5 * 10^9` ops) at `N = 10^5`",
          optimized: "Uses `O(N)` temporary buffer and sorts a working copy",
        },
      ],
      preferableReason:
        "Merge Sort batch counting collapses `O(N^2)` comparisons to `O(N log N)` with only a linear scratch buffer, which is mandatory for `N <= 10^5`.",
      tradeoffNote:
        "Fenwick Tree (BIT) with coordinate compression also solves Count Inversions in `O(N log N)` time and `O(N)` space without modifying the input array.",
    },
    takeaways: {
      keyConcept:
        "When merging two sorted halves `[low..mid]` and `[mid+1..high]`, `arr[left] > arr[right]` implies all `mid - left + 1` remaining elements in the left half form inversions with `arr[right]`.",
      algorithmicPattern: "Merge Sort Augmentation (Divide and Conquer)",
      commonMistakes: [
        "Using `int` instead of `long long` / `long` for the inversion sum—a descending array of length `10^5` has ~`5 * 10^9` inversions, overflowing 32-bit integers!",
        "Writing `arr[left] < arr[right]` instead of `<=`, which wrongly counts equal elements as inversions.",
      ],
      edgeCases: [
        "Single-element array `[42]` or already sorted ascending `[-10, -5, 6, 11]` -> `0` inversions.",
        "Strictly descending array `[9, 5, 4, 2]` -> `n*(n-1)/2 = 6` inversions; arrays with duplicate values `[2, 3, 7, 1, 3, 5]`.",
      ],
      interviewTips: [
        "Clarify immediately whether `nums` may be sorted in place or should be cloned first (`O(N)` buffer already exists anyway).",
        "Mention why `<=` skips equal duplicates and note the 64-bit integer requirement up front.",
      ],
      relatedProblemIds: ["reverse-pairs", "merge-two-sorted-arrays-without-extra-space", "find-the-repeating-and-missing-number"],
    },
  },

  {
    id: "reverse-pairs",
    sequenceNumber: 97,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Reverse Pairs",
    difficulty: "Pro",
    topicTags: ["Arrays"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-pairs",
      leetcodeUrl: "https://leetcode.com/problems/reverse-pairs/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-reverse-pairs",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` (which may contain full 32-bit signed integers including negatives and `2^31 - 1`), return the total number of reverse pairs—index pairs `(i, j)` satisfying `0 <= i < j < nums.length` and `nums[i] > 2 * nums[j]`.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 5 * 10^4`, `-2^31 <= nums[i] <= 2^31 - 1`).",
      outputFormat:
        "Return an integer count of all valid reverse pairs.",
      constraints: [
        "1 <= nums.length <= 5 * 10^4",
        "-2^31 <= nums[i] <= 2^31 - 1",
        "Must cast to 64-bit before computing 2 * nums[j] to avoid 32-bit overflow",
      ],
      examples: [
        {
          input: "nums = [6, 4, 1, 2, 7]",
          output: "3",
          explanation:
            "Valid pairs are (0, 2): 6 > 2*1, (0, 3): 6 > 2*2, and (1, 2): 4 > 2*1.",
        },
        {
          input: "nums = [5, 4, 4, 3, 3]",
          output: "0",
          explanation:
            "Even the largest element 5 is not strictly greater than twice the smallest element 3 (5 <= 6).",
        },
      ],
      starterSignatureNote:
        "C++: `int reversePairs(vector<int>& nums)` | Java: `public int reversePairs(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Pairs Nested Loop with 64-Bit Comparison",
      intuition: {
        thinking:
          "Check every pair `(i, j)` with `i < j` directly, making sure to promote `nums[i]` and `2 * nums[j]` to 64-bit integers before comparing because `nums[j]` can reach `2^31 - 1` or `-2^31`.",
        coreIdea:
          "Loop `i = 0 .. n - 2` and `j = i + 1 .. n - 1`, incrementing `count` whenever `int64(nums[i]) > 2 * int64(nums[j])`.",
        whyItWorks:
          "Every valid pair `(i, j)` with `i < j` is checked once, and 64-bit promotion prevents signed 32-bit overflow when doubling `nums[j]`.",
      },
      visual: {
        title: "All-Pairs Reverse Pair Check on nums = [6, 4, 1, 2, 7]",
        caption: "Checks nums[i] > 2 * nums[j] across i < j; finds 3 matching pairs.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (nums[0] = 6)",
              statusNote: "Compare against 2*4=8 (no), 2*1=2 (YES), 2*2=4 (YES), 2*7=14 (no)",
              cells: [
                { label: "(6, 1): 6 > 2", highlight: "success" },
                { label: "(6, 2): 6 > 4", highlight: "success" },
                { label: "(6, 4), (6, 7): no", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 (nums[1] = 4)",
              statusNote: "Compare against 2*1=2 (YES), 2*2=4 (no, strict >), 2*7=14 (no)",
              cells: [
                { label: "(4, 1): 4 > 2", highlight: "success" },
                { label: "(4, 2): 4 == 4 (no)", highlight: "warn" },
              ],
            },
            {
              stepTitle: "i = 2..3 (1, 2)",
              statusNote: "No j > i satisfies nums[i] > 2*nums[j] -> Total = 3",
              cells: [
                { label: "Total = 3", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "64-Bit Multiplication Guard", desc: "2LL * nums[j] / 2L * nums[j] avoids 32-bit overflow near INT_MAX and INT_MIN." },
          { label: "Strict Inequality >", desc: "Equality nums[i] == 2 * nums[j] (such as 4 vs 2) is NOT counted." },
        ],
        walkthroughSteps: [
          "i = 0 (6) yields 2 reverse pairs: (0, 2) with 6 > 2 and (0, 3) with 6 > 4.",
          "i = 1 (4) yields 1 reverse pair: (1, 2) with 4 > 2 (pair (1, 3) has 4 == 2*2 so fails strict >).",
          "Remaining i = 2, 3 find 0 pairs, returning 3 in O(N^2) time.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` (`long long` / `long`).",
          "For `i = 0` to `n - 2`: for `j = i + 1` to `n - 1`, check `int64(nums[i]) > 2 * int64(nums[j])`.",
          "Increment `count` on match and return `int(count)`.",
        ],
        pseudocode: `function reversePairsBrute(nums):
    n = length(nums)
    count = 0
    for i = 0 to n - 2:
        for j = i + 1 to n - 1:
            if int64(nums[i]) > 2 * int64(nums[j]):
                count++
    return count`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int reversePairs(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        long long count = 0;

        // Check every pair (i, j) with 64-bit multiplication guard
        for (int i = 0; i < n - 1; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (static_cast<long long>(nums[i]) > 2LL * nums[j]) {
                    ++count;
                }
            }
        }
        return static_cast<int>(count);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int reversePairs(int[] nums) {
        int n = nums.length;
        long count = 0L;

        // Check every pair (i, j) with 64-bit multiplication guard
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                if ((long) nums[i] > 2L * nums[j]) {
                    count++;
                }
            }
        }
        return (int) count;
    }
}`,
        lineByLineNotes: [
          "Promoting to `long long` (`2LL * nums[j]`) / `long` (`2L * nums[j]`) prevents undefined signed overflow when `nums[j] = 2147483647` or `-2147483648`.",
          "Running `n * (n - 1) / 2` checks reaches ~`1.25 * 10^9` iterations at `n = 5 * 10^4`, resulting in TLE.",
        ],
        equivalenceNote:
          "C++ and Java perform identical `O(N^2)` pair comparisons with 64-bit multiplication guards.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Checks all `n(n - 1) / 2` index pairs with `i < j`.",
        spaceExplanation:
          "Uses only constant scalar counters.",
      },
    },
    optimized: {
      label: "Merge Sort with Pre-Merge Monotonic Two-Pointer Count",
      intuition: {
        thinking:
          "Unlike standard inversions (`a[i] > a[j]`), we cannot count `a[i] > 2 * a[j]` during the standard `a[left] <= a[right]` merge step because `a[left] > a[right]` doesn't imply `a[left] > 2 * a[right]` (and for negatives, `a[left] <= a[right]` can STILL satisfy `a[left] > 2 * a[right]`, e.g., `-1 > -2`!). Instead, BEFORE merging two sorted halves, use a separate two-pointer sweep!",
        bruteForceBottleneck:
          "Brute force runs `O(N^2)` comparisons, timing out at `N = 5 * 10^4`.",
        coreIdea:
          "In `mergeSort(arr, temp, low, high)`: recursively count left `[low..mid]` and right `[mid+1..high]`. Now BOTH halves are sorted ascending! Maintain a monotonic pointer `right = mid + 1`: for each `i = low .. mid`, advance `right` while `right <= high && int64(arr[i]) > 2 * int64(arr[right])`, then add `(right - (mid + 1))` to `cnt`. Because `arr[i]` is non-decreasing, `right` never moves backward! Afterward, run standard ascending merge.",
        eliminatedWork:
          "Decouples pair counting from merging so each merge level runs cross-pair counting in `O(high - low + 1)` linear time instead of `O(N^2)`.",
        techniqueUsed: "Merge Sort + Pre-Merge Monotonic Two-Pointer Sweep",
        whyItWorks:
          "Because `[low..mid]` and `[mid+1..high]` are each sorted ascending, if `arr[i] > 2 * arr[r]`, then for the next `i + 1` (`arr[i + 1] >= arr[i]`), all elements up to `r` remain valid—so `right` advances strictly forward `O(N)` steps total per level! Running a normal merge immediately afterward keeps every parent subarray sorted for higher levels.",
        comparisonWithBruteForce:
          "Improves time complexity from `O(N^2)` to `O(N log N)` using `O(N)` auxiliary scratch memory.",
      },
      visual: {
        title: "Pre-Merge Two-Pointer Count on [4, 6] vs [1, 2, 7]",
        caption: "Before merging sorted halves of [6, 4, 1, 2, 7], pointer right advances monotonically across [1, 2, 7].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Sorted Halves Ready",
              statusNote: "Left [low..mid] = [4, 6] (0 internal), Right [mid+1..high] = [1, 2, 7] (0 internal)",
              cells: [
                { label: "L: 4, 6", highlight: "accent" },
                { label: "R: 1, 2, 7", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i -> 4 (left half)",
              statusNote: "4 > 2*1 (yes, r->2); 4 > 2*2 (NO) => adds r - (mid+1) = 1 pair (4, 1)",
              cells: [
                { label: "i=4", highlight: "success" },
                { label: "1 (valid)", highlight: "success" },
                { label: "2 (stop, r)", highlight: "warn" },
                { label: "7", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i -> 6 (r resumes at 2!)",
              statusNote: "6 > 2*2 (yes, r->7); 6 > 2*7 (NO) => adds 2 pairs: (6,1), (6,2) -> Total = 3",
              cells: [
                { label: "i=6", highlight: "success" },
                { label: "1, 2 (valid)", highlight: "success" },
                { label: "7 (stop, r)", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "Monotonic Pointer right", desc: "Never resets across iterations of i in [low..mid], guaranteeing O(high - low + 1) cross-counting." },
          { label: "Separate Standard Merge", desc: "Restores sorted order of [low..high] for parent recursion levels." },
        ],
        walkthroughSteps: [
          "Left [6, 4, 1] -> [1, 4, 6] and right [2, 7] (or [4, 6] vs [1, 2, 7]) are recursively sorted first.",
          "At top merge ([1, 4, 6] vs [2, 7] for mid=2): 1 finds 0 pairs; 4 finds 0 pairs (4 <= 4); 6 finds 1 pair (6 > 4); earlier level [6, 4] vs [1] found (6, 1) and (4, 1) = 2 pairs -> sum = 3!",
          "Standard merge combines the sorted halves into [1, 2, 4, 6, 7] in linear time.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `nums` into `arr` (keeping caller input intact) and allocate `temp` of size `n`.",
          "In `mergeSort(arr, temp, low, high)`: if `low >= high`, return `0`; recursively sum left and right counts.",
          "Run `countCrossPairs(arr, low, mid, high)` using a monotonic `right = mid + 1` pointer checking `int64(arr[i]) > 2 * int64(arr[right])`.",
          "Merge sorted halves `[low..mid]` and `[mid+1..high]` into `temp` and copy back to `arr`; return accumulated count.",
        ],
        pseudocode: `function countCrossPairs(arr, low, mid, high):
    cnt = 0
    right = mid + 1
    for i = low to mid:
        while right <= high and int64(arr[i]) > 2 * int64(arr[right]):
            right++
        cnt += (right - (mid + 1))
    return cnt

function mergeSort(arr, temp, low, high):
    if low >= high: return 0
    mid = low + (high - low) / 2
    cnt = mergeSort(arr, temp, low, mid) + mergeSort(arr, temp, mid + 1, high)
    cnt += countCrossPairs(arr, low, mid, high)
    merge(arr, temp, low, mid, high)
    return cnt`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    long long countCrossPairs(const vector<int>& arr, int low, int mid, int high) {
        long long cnt = 0;
        int right = mid + 1;

        // Both halves are sorted; right advances monotonically across i = low..mid
        for (int i = low; i <= mid; ++i) {
            while (right <= high && static_cast<long long>(arr[i]) > 2LL * arr[right]) {
                ++right;
            }
            cnt += static_cast<long long>(right - (mid + 1));
        }
        return cnt;
    }

    void mergeRange(vector<int>& arr, vector<int>& temp, int low, int mid, int high) {
        int left = low, right = mid + 1, idx = low;
        while (left <= mid && right <= high) {
            if (arr[left] <= arr[right]) {
                temp[idx++] = arr[left++];
            } else {
                temp[idx++] = arr[right++];
            }
        }
        while (left <= mid) {
            temp[idx++] = arr[left++];
        }
        while (right <= high) {
            temp[idx++] = arr[right++];
        }
        for (int k = low; k <= high; ++k) {
            arr[k] = temp[k];
        }
    }

    long long mergeSort(vector<int>& arr, vector<int>& temp, int low, int high) {
        if (low >= high) {
            return 0;
        }
        int mid = low + (high - low) / 2;
        long long cnt = 0;
        cnt += mergeSort(arr, temp, low, mid);
        cnt += mergeSort(arr, temp, mid + 1, high);
        cnt += countCrossPairs(arr, low, mid, high);
        mergeRange(arr, temp, low, mid, high);
        return cnt;
    }

public:
    int reversePairs(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        if (n <= 1) {
            return 0;
        }
        vector<int> arr = nums;
        vector<int> temp(n);
        return static_cast<int>(mergeSort(arr, temp, 0, n - 1));
    }
};`,
        java: `import java.util.*;

class Solution {
    private long countCrossPairs(int[] arr, int low, int mid, int high) {
        long cnt = 0L;
        int right = mid + 1;

        // Both halves are sorted; right advances monotonically across i = low..mid
        for (int i = low; i <= mid; i++) {
            while (right <= high && (long) arr[i] > 2L * arr[right]) {
                right++;
            }
            cnt += (long) (right - (mid + 1));
        }
        return cnt;
    }

    private void mergeRange(int[] arr, int[] temp, int low, int mid, int high) {
        int left = low, right = mid + 1, idx = low;
        while (left <= mid && right <= high) {
            if (arr[left] <= arr[right]) {
                temp[idx++] = arr[left++];
            } else {
                temp[idx++] = arr[right++];
            }
        }
        while (left <= mid) {
            temp[idx++] = arr[left++];
        }
        while (right <= high) {
            temp[idx++] = arr[right++];
        }
        for (int k = low; k <= high; k++) {
            arr[k] = temp[k];
        }
    }

    private long mergeSort(int[] arr, int[] temp, int low, int high) {
        if (low >= high) {
            return 0L;
        }
        int mid = low + (high - low) / 2;
        long cnt = 0L;
        cnt += mergeSort(arr, temp, low, mid);
        cnt += mergeSort(arr, temp, mid + 1, high);
        cnt += countCrossPairs(arr, low, mid, high);
        mergeRange(arr, temp, low, mid, high);
        return cnt;
    }

    public int reversePairs(int[] nums) {
        int n = nums.length;
        if (n <= 1) {
            return 0;
        }
        int[] arr = nums.clone();
        int[] temp = new int[n];
        return (int) mergeSort(arr, temp, 0, n - 1);
    }
}`,
        lineByLineNotes: [
          "`countCrossPairs` MUST execute before `mergeRange`, while `[low..mid]` and `[mid+1..high]` are still separated and individually sorted.",
          "Casting both sides to 64-bit (`static_cast<long long>(arr[i]) > 2LL * arr[right]` / `(long) arr[i] > 2L * arr[right]`) avoids signed overflow at `INT_MIN` and `INT_MAX`.",
        ],
        equivalenceNote:
          "C++ and Java run identical `O(N log N)` Merge Sort pre-merge two-pointer counting without mutating the caller's array.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Each recursion level runs linear `countCrossPairs` (`O(N)`) plus linear `mergeRange` (`O(N)`), yielding `T(N) = 2T(N/2) + O(N) = O(N log N)`.",
        spaceExplanation:
          "Allocates `O(N)` working copy `arr` and `temp` buffer plus `O(log N)` call stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "All-pairs nested loop with 64-bit check",
          optimized: "Merge Sort with pre-merge monotonic two-pointer sweep",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N log N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal code with zero scratch buffer",
          optimized: "Handles `N = 5 * 10^4` and negative/extreme 32-bit values cleanly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large arrays (`N > 10^4`)",
          optimized: "Requires `O(N)` extra buffer and separating counting from merging",
        },
      ],
      preferableReason:
        "Decoupling the monotonic two-pointer count before each merge brings runtime down from `O(N^2)` to `O(N log N)` while preserving negative-number correctness.",
      tradeoffNote:
        "Explain clearly why Count Inversions could count inside `merge`, whereas `a[i] > 2 * a[j]` requires a dedicated pre-merge pass (especially when negatives exist).",
    },
    takeaways: {
      keyConcept:
        "Before merging two sorted halves, a non-decreasing left array and non-decreasing right array let you count `arr[i] > 2 * arr[j]` in linear time via a non-backtracking `right` pointer.",
      algorithmicPattern: "Merge Sort + Pre-Merge Monotonic Two-Pointer Sweep",
      commonMistakes: [
        "Computing `2 * arr[right]` in 32-bit `int`—input `INT_MAX` (`2147483647`) or `INT_MIN` (`-2147483648`) overflows immediately!",
        "Trying to merge and count in one `arr[left] <= arr[right]` loop—negative values like `[-5, -5]` fail because `-5 <= -5` yet `-5 > 2 * (-5) = -10`!",
      ],
      edgeCases: [
        "Negative pairs such as `[-5, -5]` -> `1` reverse pair (`-5 > -10`)!",
        "Extreme 32-bit bounds `[2147483647, 2147483647, -2147483648]` and equal values `[5, 4, 4, 3, 3]` -> `0`.",
      ],
      interviewTips: [
        "Use `[-5, -5]` as your go-to counterexample demonstrating why counting inside standard merge fails and why a separate pre-merge loop is essential.",
        "Proactively mention the `2LL` / `2L` cast before writing the `while` condition.",
      ],
      relatedProblemIds: ["count-inversions", "merge-two-sorted-arrays-without-extra-space", "4-sum"],
    },
  },

  {
    id: "maximum-product-subarray-in-an-array",
    sequenceNumber: 98,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Maximum Product Subarray in an Array",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-product-subarray-in-an-array",
      leetcodeUrl: "https://leetcode.com/problems/maximum-product-subarray/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-product-subarray",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` (which may contain positive, negative, and zero values), find a contiguous non-empty subarray whose elements have the largest possible product and return that product.",
      inputFormat:
        "An integer array `nums` of length `n` (`1 <= n <= 10^4`, `-10 <= nums[i] <= 10`).",
      outputFormat:
        "Return an integer equal to the maximum product of any non-empty contiguous subarray.",
      constraints: [
        "1 <= nums.length <= 10^4",
        "-10 <= nums[i] <= 10",
        "-10^9 <= product of any prefix or suffix of nums <= 10^9",
      ],
      examples: [
        {
          input: "nums = [4, 5, 3, 7, 1, 2]",
          output: "840",
          explanation:
            "All values are positive, so multiplying the entire array gives 4 * 5 * 3 * 7 * 1 * 2 = 840.",
        },
        {
          input: "nums = [-5, 0, -2]",
          output: "0",
          explanation:
            "Any non-empty subarray without 0 is negative ([-5] or [-2]), whereas subarrays containing 0 achieve product 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxProduct(vector<int>& nums)` | Java: `public int maxProduct(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarrays Running Product Enumeration",
      intuition: {
        thinking:
          "Enumerate every contiguous subarray `[i .. j]`, maintaining the running product across `j` so we don't recompute from `i` each time, and track the maximum product seen.",
        coreIdea:
          "Initialize 64-bit `ans = nums[0]`. For each start index `i = 0 .. n - 1`, set `prod = 1` (`long long` / `long`) and loop `j = i .. n - 1`, updating `prod *= nums[j]` and `ans = max(ans, prod)`.",
        whyItWorks:
          "Every non-empty contiguous subarray `[i..j]` is evaluated exactly once, so `ans` is guaranteed to equal the global maximum product.",
      },
      visual: {
        title: "Subarray Product Enumeration on nums = [4, 5, 3, 7, 1, 2]",
        caption: "Starting at i = 0 multiplies prefix products 4 -> 20 -> 60 -> 420 -> 420 -> 840.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "4", address: "prod=4", highlight: "dim" },
            { index: "1", value: "5", address: "prod=20", highlight: "dim" },
            { index: "2", value: "3", address: "prod=60", highlight: "accent" },
            { index: "3", value: "7", address: "prod=420", highlight: "accent" },
            { index: "4", value: "1", address: "prod=420", highlight: "accent" },
            { index: "5", value: "2", address: "prod=840", highlight: "success" },
          ],
          pointers: [
            { label: "i=0", cellIndex: 0, color: "accent" },
            { label: "j=5 (max=840)", cellIndex: 5, color: "success" },
          ],
          bracket: { from: 0, to: 5, label: "All n*(n+1)/2 subarrays [i..j] tested in O(N^2)" },
        },
        components: [
          { label: "Outer Start Index i", desc: "Resets running prod = 1 for every possible subarray start." },
          { label: "64-Bit Running Product", desc: "Multiplies nums[j] in 64-bit to guard intermediate products before casting back to int." },
        ],
        walkthroughSteps: [
          "From i = 0, running product grows across j = 0..5 to peak at 840.",
          "Outer loop still continues testing starts i = 1..5 (4*5*... = 210, 105, ...), doing O(N^2) total work.",
          "Returns maximum recorded value 840.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `ans = nums[0]`.",
          "For `i = 0` to `n - 1`: initialize 64-bit `prod = 1`.",
          "For `j = i` to `n - 1`: multiply `prod *= nums[j]` and update `ans = max(ans, prod)`.",
          "Return `int(ans)`.",
        ],
        pseudocode: `function maxProductBrute(nums):
    n = length(nums)
    ans = int64(nums[0])
    for i = 0 to n - 1:
        prod = int64(1)
        for j = i to n - 1:
            prod *= int64(nums[j])
            ans = max(ans, prod)
    return int32(ans)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maxProduct(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        long long ans = nums[0];

        // Evaluate every non-empty contiguous subarray [i..j]
        for (int i = 0; i < n; ++i) {
            long long prod = 1;
            for (int j = i; j < n; ++j) {
                prod *= nums[j];
                ans = max(ans, prod);
            }
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxProduct(int[] nums) {
        int n = nums.length;
        long ans = nums[0];

        // Evaluate every non-empty contiguous subarray [i..j]
        for (int i = 0; i < n; i++) {
            long prod = 1L;
            for (int j = i; j < n; j++) {
                prod *= nums[j];
                ans = Math.max(ans, prod);
            }
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Initializing `ans = nums[0]` handles single-element or all-negative arrays cleanly (never wrongly returning `0` when the best product is negative).",
          "Using 64-bit `prod` prevents signed overflow during intermediate subarray multiplications, though `O(N^2)` still takes ~`5 * 10^7` steps when `n = 10^4`.",
        ],
        equivalenceNote:
          "C++ and Java run identical `O(N^2)` subarray product loops using 64-bit accumulators.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Evaluates all `n(n + 1) / 2` non-empty subarrays.",
        spaceExplanation:
          "Uses only constant scalar accumulators.",
      },
    },
    optimized: {
      label: "Bidirectional Prefix & Suffix Product Scan (Reset on Zero)",
      intuition: {
        thinking:
          "Zeros split the array into independent non-zero segments. Within any non-zero segment, if there is an EVEN number of negatives, the maximum product is the WHOLE segment! If there is an ODD number of negatives, omitting either everything up to the first negative OR everything from the last negative yields an even count of negatives—which is ALWAYS either a suffix or a prefix of that segment!",
        bruteForceBottleneck:
          "Enumerating every `[i..j]` pair does `O(N^2)` redundant multiplications.",
        coreIdea:
          "Maintain two 64-bit running products in a single loop `i = 0 .. n - 1`: `prefix` (multiplying left-to-right `nums[i]`) and `suffix` (multiplying right-to-left `nums[n - 1 - i]`). Before multiplying, if either `prefix == 0` or `suffix == 0`, reset that running product back to `1`. Update `ans = max(ans, max(prefix, suffix))` after each step.",
        eliminatedWork:
          "Eliminates the entire inner `j` loop (`O(N^2)` -> `O(N)`) without tracking separate `curMax` / `curMin` branches.",
        techniqueUsed: "Prefix-Suffix Parity Symmetry with Zero Reset",
        whyItWorks:
          "Every maximal zero-free segment has an optimal subarray anchored at either its left boundary (`prefix` product excluding the last negative tail) or its right boundary (`suffix` product excluding the first negative head)—since removing values from both ends would strictly shrink magnitude (for `|x| >= 1`). Resetting to `1` right after hitting `0` starts the next segment cleanly while still allowing `0` itself to win via `max(ans, 0)` when all non-zero subarrays are negative.",
        comparisonWithBruteForce:
          "Cuts runtime from `O(N^2)` to a single `O(N)` pass while keeping `O(1)` extra space.",
      },
      visual: {
        title: "Prefix & Suffix Trace on nums = [4, 5, 3, 7, 1, 2] & [-5, 0, -2]",
        caption: "Zero-free [4..2] reaches 840; in [-5, 0, -2], zero resets prefix/suffix to 1 and ans captures 0.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Ex1: [4, 5, 3, 7, 1, 2] (i=0..2)",
              statusNote: "prefix: 4 -> 20 -> 60 | suffix: 2 -> 2 -> 14",
              cells: [
                { label: "pref = 60", highlight: "accent" },
                { label: "suff = 14", highlight: "accent" },
                { label: "ans = 60", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Ex1: [4, 5, 3, 7, 1, 2] (i=3..5)",
              statusNote: "prefix reaches 420 -> 420 -> 840; suffix reaches 42 -> 210 -> 840",
              cells: [
                { label: "pref = 840", highlight: "success" },
                { label: "suff = 840", highlight: "success" },
                { label: "ans = 840", highlight: "success" },
              ],
            },
            {
              stepTitle: "Ex2: [-5, 0, -2]",
              statusNote: "i=0: pref=-5, suff=-2 (ans=-2) | i=1: pref=0, suff=0 (ans=0) | i=2: reset->1, -2/-5 (ans=0)",
              cells: [
                { label: "i=0: ans=-2", highlight: "warn" },
                { label: "i=1: hit 0 -> ans=0", highlight: "success" },
                { label: "i=2: reset -> ans=0", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "prefix & suffix (64-bit)", desc: "Capture both left-anchored and right-anchored subarrays simultaneously in one pass." },
          { label: "Zero Reset Rule", desc: "Resets prefix/suffix to 1 BEFORE multiplying when previous step produced 0 so ans still records 0 first." },
        ],
        walkthroughSteps: [
          "On Example 1 [4, 5, 3, 7, 1, 2], prefix and suffix multiply cleanly without zeros to peak at 840.",
          "On Example 2 [-5, 0, -2], step i=1 records 0 into ans before i=2 resets prefix/suffix back to 1.",
          "Returns ans = 840 on Example 1 and 0 on Example 2 in a single O(N) scan.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `prefix = 1`, `suffix = 1`, and `ans = LLONG_MIN` / `Long.MIN_VALUE`.",
          "Loop `i = 0` to `n - 1`:",
          "  - If `prefix == 0`, reset `prefix = 1`; if `suffix == 0`, reset `suffix = 1`.",
          "  - Multiply `prefix *= nums[i]` and `suffix *= nums[n - 1 - i]`; update `ans = max(ans, max(prefix, suffix))`.",
          "Return `int(ans)`.",
        ],
        pseudocode: `function maxProduct(nums):
    n = length(nums)
    prefix = int64(1), suffix = int64(1)
    ans = -INF
    for i = 0 to n - 1:
        if prefix == 0: prefix = 1
        if suffix == 0: suffix = 1
        prefix *= int64(nums[i])
        suffix *= int64(nums[n - 1 - i])
        ans = max(ans, max(prefix, suffix))
    return int32(ans)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

class Solution {
public:
    int maxProduct(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        long long prefix = 1;
        long long suffix = 1;
        long long ans = LLONG_MIN;

        // Optimal subarray in any zero-free segment is either a prefix or a suffix
        for (int i = 0; i < n; ++i) {
            if (prefix == 0) prefix = 1;
            if (suffix == 0) suffix = 1;

            prefix *= nums[i];
            suffix *= nums[n - 1 - i];
            ans = max(ans, max(prefix, suffix));
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxProduct(int[] nums) {
        int n = nums.length;
        long prefix = 1L;
        long suffix = 1L;
        long ans = Long.MIN_VALUE;

        // Optimal subarray in any zero-free segment is either a prefix or a suffix
        for (int i = 0; i < n; i++) {
            if (prefix == 0) prefix = 1L;
            if (suffix == 0) suffix = 1L;

            prefix *= nums[i];
            suffix *= nums[n - 1 - i];
            ans = Math.max(ans, Math.max(prefix, suffix));
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Resetting `prefix = 1` / `suffix = 1` BEFORE multiplying on the NEXT iteration ensures `0` itself is captured by `ans = max(ans, ...)` when encountered (critical for `[-5, 0, -2]`).",
          "Using 64-bit `long long` / `long` prevents 32-bit overflow if intermediate products exceed `2^31 - 1`.",
        ],
        equivalenceNote:
          "C++ and Java execute identical single-pass 64-bit prefix/suffix product scans with `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Processes each index once from left and right simultaneously in a single `O(N)` loop.",
        spaceExplanation:
          "Uses only three 64-bit scalar variables (`prefix`, `suffix`, `ans`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested all-subarrays product enumeration",
          optimized: "Prefix & suffix running products with zero reset",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple baseline verifying every subarray",
          optimized: "Single `O(N)` loop, zero DP state arrays, handles zeros & odd negatives seamlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Slow (`O(N^2)`) for `N = 10^4`",
          optimized: "Assumes prefix/suffix products stay within 64-bit signed range (`<= 10^18`)",
        },
      ],
      preferableReason:
        "Prefix-Suffix scanning solves Maximum Product Subarray in `O(N)` time and `O(1)` space using straightforward sign-parity observation—cleaner and less error-prone than tracking max/min Kadane states.",
      tradeoffNote:
        "If an array contains huge factors where prefix/suffix products could exceed 64-bit integers even though the max subarray fits in 32-bit (e.g., separated by `0` or alternating), note the `(curMax, curMin)` Kadane-product DP alternative.",
    },
    takeaways: {
      keyConcept:
        "Between any two zeros, a subarray with an odd count of negatives is maximized by dropping either the prefix up to the first negative or the suffix from the last negative—both captured automatically by prefix + suffix products.",
      algorithmicPattern: "Prefix-Suffix Parity Symmetry (Zero-Reset Scan)",
      commonMistakes: [
        "Resetting `prefix = 1` IMMEDIATELY after multiplying by `0` instead of on the NEXT iteration—that loses `0` as a candidate answer on `[-5, 0, -2]`!",
        "Using regular Kadane's `max(x, cur * x)` without tracking negatives or suffixes: `[1, -2, 3, 4, -4, -3]` flips from negative to `+144` only when a second negative appears.",
      ],
      edgeCases: [
        "Single negative element `[-3]` -> returns `-3`, NOT `0`.",
        "Zero-separated negative islands `[-5, 0, -2]` -> `0`; odd count of negatives `[1, -2, 3, 4, -4, -3]` -> `144`.",
      ],
      interviewTips: [
        "Explain the 4 cases clearly: all positive, even negatives, odd negatives (drop left or right negative tail), and zeros (segment boundaries).",
        "Point out why 64-bit `long long` / `long` guards intermediate prefix/suffix products cleanly.",
      ],
      relatedProblemIds: ["kadane's-algorithm", "maximum-consecutive-ones", "majority-element-ii"],
    },
  },

  {
    id: "merge-two-sorted-arrays-without-extra-space",
    sequenceNumber: 99,
    moduleOrder: 3,
    moduleSlug: "arrays",
    moduleTitle: "Arrays",
    topicId: "arrays--faqs-hard",
    topicTitle: "FAQs(Hard)",
    title: "Merge two sorted arrays without extra space",
    difficulty: "Core",
    topicTags: ["Arrays"],
    patternTags: ["Two Pointer", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/merge-two-sorted-arrays-without-extra-space",
      leetcodeUrl: "https://leetcode.com/problems/merge-sorted-array/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/merge-two-sorted-arrays-without-extra-space",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two sorted non-decreasing integer arrays `nums1` (with total capacity `m + n`, holding `m` valid elements followed by `n` zero placeholders) and `nums2` (of length `n`), merge `nums2` into `nums1` in-place in non-decreasing order using `O(1)` extra space.",
      inputFormat:
        "Integer array `nums1` of size `m + n`, integer `m`, integer array `nums2` of size `n`, and integer `n` (`0 <= m, n <= 1000`).",
      outputFormat:
        "Modify `nums1` in place so its `m + n` elements are sorted in non-decreasing order (void return).",
      constraints: [
        "nums1.length == m + n",
        "nums2.length == n",
        "0 <= m, n <= 1000",
        "-10^4 <= nums1[i], nums2[i] <= 10^4",
      ],
      examples: [
        {
          input: "nums1 = [-5, -2, 4, 5, 0, 0, 0], m = 4, nums2 = [-3, 1, 8], n = 3",
          output: "[-5, -3, -2, 1, 4, 5, 8]",
          explanation:
            "Merging [-5, -2, 4, 5] and [-3, 1, 8] in place inside nums1 yields [-5, -3, -2, 1, 4, 5, 8].",
        },
        {
          input: "nums1 = [0, 2, 7, 8, 0, 0, 0], m = 4, nums2 = [-7, -3, -1], n = 3",
          output: "[-7, -3, -1, 0, 2, 7, 8]",
          explanation:
            "All elements of nums2 precede 0 in sorted order; backward writing shifts nums1 elements right without overwriting.",
        },
      ],
      starterSignatureNote:
        "C++: `void merge(vector<int>& nums1, int m, vector<int>& nums2, int n)` | Java: `public void merge(int[] nums1, int m, int[] nums2, int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Append nums2 into Trailing Slots and Sort",
      intuition: {
        thinking:
          "Since `nums1` already has `n` placeholder slots at `[m .. m + n - 1]`, simply copy `nums2` into those trailing slots and sort all `m + n` elements of `nums1`.",
        coreIdea:
          "Copy `nums2[j]` to `nums1[m + j]` for `j = 0 .. n - 1`, then run standard library sort over `nums1[0 .. m + n - 1]`.",
        whyItWorks:
          "After copying `nums2` into the empty tail of `nums1`, `nums1` contains the exact multiset of all `m + n` elements, and sorting orders them non-decreasingly in place.",
      },
      visual: {
        title: "Copy & Sort on nums1 = [-5, -2, 4, 5, 0, 0, 0], nums2 = [-3, 1, 8]",
        caption: "Writes nums2 into trailing zero slots, then sorts all 7 elements in O((m+n) log(m+n)).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Copy nums2 into [m..m+n-1]",
              statusNote: "Replaces trailing 0 placeholders with [-3, 1, 8]",
              cells: [
                { label: "-5", highlight: "dim" },
                { label: "-2", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "-3", highlight: "accent" },
                { label: "1", highlight: "accent" },
                { label: "8", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Step 2: Sort Full Range [0..6]",
              statusNote: "Ignores pre-sorted structure and sorts all 7 elements",
              cells: [
                { label: "-5", highlight: "success" },
                { label: "-3", highlight: "success" },
                { label: "-2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "8", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Tail Copy Loop", desc: "Fills indices [m..m+n-1] directly from nums2." },
          { label: "Comparison Sort", desc: "Re-sorts already sorted halves in O((m+n) log(m+n)) time." },
        ],
        walkthroughSteps: [
          "Copy [-3, 1, 8] into nums1[4..6], forming [-5, -2, 4, 5, -3, 1, 8].",
          "Invoke standard library sort on [0..6].",
          "Produces [-5, -3, -2, 1, 4, 5, 8], wasting O((m+n) log(m+n)) comparisons.",
        ],
      },
      algorithm: {
        steps: [
          "Loop `j = 0` to `n - 1` and copy `nums2[j]` into `nums1[m + j]`.",
          "Invoke an in-place comparison sort over `nums1[0 .. m + n - 1]`.",
          "All `m + n` elements end up sorted non-decreasingly inside `nums1` in `O((M + N) log(M + N))` time.",
        ],
        pseudocode: `function mergeBrute(nums1, m, nums2, n):
    for j = 0 to n - 1:
        nums1[m + j] = nums2[j]
    sort(nums1[0 .. m + n - 1])`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
        // Copy nums2 into trailing zero slots and sort all m + n items
        for (int j = 0; j < n; ++j) {
            nums1[m + j] = nums2[j];
        }
        sort(nums1.begin(), nums1.begin() + m + n);
    }
};`,
        java: `import java.util.*;

class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        // Copy nums2 into trailing zero slots and sort all m + n items
        for (int j = 0; j < n; j++) {
            nums1[m + j] = nums2[j];
        }
        Arrays.sort(nums1, 0, m + n);
    }
}`,
        lineByLineNotes: [
          "Bounding sort to `m + n` handles cases cleanly even if `nums1` has extra trailing buffer space.",
          "Fails to exploit that `nums1[0..m-1]` and `nums2[0..n-1]` are already sorted, paying an unnecessary `log(m + n)` factor.",
        ],
        equivalenceNote:
          "C++ (`std::sort`) and Java (`Arrays.sort`) both copy `nums2` to the tail and sort `[0..m+n-1]` in place.",
      },
      complexity: {
        time: "O((M + N) log(M + N))",
        space: "O(log(M + N))",
        timeExplanation:
          "Copying takes `O(N)` and general comparison sorting takes `O((M + N) log(M + N))`.",
        spaceExplanation:
          "In-place sort stack requires `O(log(M + N))` recursion space.",
      },
    },
    optimized: {
      label: "Backward Three-Pointer In-Place Merge",
      intuition: {
        thinking:
          "Merging forward from index `0` into `nums1` would overwrite unread elements of `nums1` unless you shift or allocate an extra array! Look at the OTHER end: indices `[m .. m + n - 1]` in `nums1` are EMPTY placeholders! Filling `nums1` BACKWARDS from largest to smallest never touches an unread element!",
        bruteForceBottleneck:
          "Copy-and-sort takes `O((M + N) log(M + N))` time, while a forward two-pointer merge requires `O(M + N)` extra buffer space.",
        coreIdea:
          "Place three cursors at the backs of the valid segments: `i = m - 1` (end of `nums1` data), `j = n - 1` (end of `nums2`), and `k = m + n - 1` (write cursor at the end of `nums1`). Repeatedly write `max(nums1[i], nums2[j])` into `nums1[k]` and decrement `k` and the winning pointer. Once `i` or `j` finishes, if `j >= 0`, copy the remaining `nums2[0..j]` into `nums1[0..k]` (if `i >= 0`, remaining `nums1` values are already in their exact final positions!).",
        eliminatedWork:
          "Eliminates both the `O(log(M + N))` sorting factor and any `O(M + N)` auxiliary merge buffer—merging strictly in `O(M + N)` time and `O(1)` space.",
        techniqueUsed: "Reverse Three-Pointer Largest-First Merge",
        whyItWorks:
          "At every step before termination (`j >= 0`), the write index satisfies `k = i + j + 1 >= i + 1 > i`. Thus `k` stays strictly to the right of `i`, guaranteeing that writing `nums1[k]` NEVER overwrites any unread value in `nums1[0..i]`!",
        comparisonWithBruteForce:
          "Improves time from `O((M + N) log(M + N))` to optimal linear `O(M + N)` while eliminating sort-stack overhead (`O(1)` space).",
      },
      visual: {
        title: "Backward Merge on nums1 = [-5, -2, 4, 5, 0, 0, 0], nums2 = [-3, 1, 8]",
        caption: "Write pointer k = 6 stays strictly right of i = 3, filling largest elements from right to left.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Start: i=3 (5), j=2 (8), k=6",
              statusNote: "8 > 5 -> nums1[6] = 8 (j->1, k->5)",
              cells: [
                { label: "-5", highlight: "dim" },
                { label: "-2", highlight: "dim" },
                { label: "4", highlight: "dim" },
                { label: "5 (i)", highlight: "accent" },
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "8 (k)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Mid: k=5,4,3,2 filled (5, 4, 1, -2)",
              statusNote: "Placed 5, 4, 1, -2; now i=0 (-5), j=0 (-3), k=1",
              cells: [
                { label: "-5 (i)", highlight: "accent" },
                { label: "-2 (k=1)", highlight: "warn" },
                { label: "-2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "8", highlight: "success" },
              ],
            },
            {
              stepTitle: "Done: -3 > -5 -> nums1[1]=-3; i=0 (-5) stays!",
              statusNote: "j=-1 stops immediately; nums1[0] = -5 is already in place!",
              cells: [
                { label: "-5", highlight: "success" },
                { label: "-3", highlight: "success" },
                { label: "-2", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "4", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "8", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "i (m-1), j (n-1), k (m+n-1)", desc: "Compare largest remaining values and write right-to-left into unoccupied tail slots." },
          { label: "Tail Copy while (j >= 0)", desc: "Only nums2 leftovers need copying; nums1[0..i] leftovers are already sorted in place." },
        ],
        walkthroughSteps: [
          "Start i=3 (5), j=2 (8), k=6: write 8 at k=6; then write 5 at k=5, 4 at k=4, 1 at k=3, -2 at k=2, -3 at k=1.",
          "At j = -1, loop terminates cleanly with nums1[0] = -5 already sitting at its final sorted index 0.",
          "Final array [-5, -3, -2, 1, 4, 5, 8] is produced in O(m + n) steps and O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "Set `i = m - 1`, `j = n - 1`, and `k = m + n - 1`.",
          "While `i >= 0 && j >= 0`: if `nums1[i] > nums2[j]`, write `nums1[k--] = nums1[i--]`; else write `nums1[k--] = nums2[j--]`.",
          "While `j >= 0`: write `nums1[k--] = nums2[j--]` (covers when `nums1` exhausts before `nums2`, including `m == 0`).",
        ],
        pseudocode: `function merge(nums1, m, nums2, n):
    i = m - 1
    j = n - 1
    k = m + n - 1
    while i >= 0 and j >= 0:
        if nums1[i] > nums2[j]:
            nums1[k--] = nums1[i--]
        else:
            nums1[k--] = nums2[j--]
    while j >= 0:
        nums1[k--] = nums2[j--]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
        int i = m - 1;
        int j = n - 1;
        int k = m + n - 1;

        // Fill nums1 from back to front so unread elements in nums1[0..i] are never overwritten
        while (i >= 0 && j >= 0) {
            if (nums1[i] > nums2[j]) {
                nums1[k--] = nums1[i--];
            } else {
                nums1[k--] = nums2[j--];
            }
        }

        // Copy any remaining smaller elements from nums2 (remaining nums1[0..i] are already placed)
        while (j >= 0) {
            nums1[k--] = nums2[j--];
        }
    }
};`,
        java: `import java.util.*;

class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1;
        int j = n - 1;
        int k = m + n - 1;

        // Fill nums1 from back to front so unread elements in nums1[0..i] are never overwritten
        while (i >= 0 && j >= 0) {
            if (nums1[i] > nums2[j]) {
                nums1[k--] = nums1[i--];
            } else {
                nums1[k--] = nums2[j--];
            }
        }

        // Copy any remaining smaller elements from nums2 (remaining nums1[0..i] are already placed)
        while (j >= 0) {
            nums1[k--] = nums2[j--];
        }
    }
}`,
        lineByLineNotes: [
          "Because `k - i = j + 1 >= 1` while `j >= 0`, `k` is strictly greater than `i`, guaranteeing zero premature overwrites.",
          "If `m == 0`, the first loop skips (`i == -1`) and the second loop copies all `n` items of `nums2` into `nums1[0..n-1]`; if `n == 0`, both loops skip.",
        ],
        equivalenceNote:
          "C++ and Java perform identical backward three-pointer in-place merges in `O(M + N)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(M + N)",
        space: "O(1)",
        timeExplanation:
          "Each of the `M + N` elements is written into its final index exactly once.",
        spaceExplanation:
          "Uses only three scalar indices (`i`, `j`, `k`) with zero auxiliary buffers.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy `nums2` into tail slots and sort `nums1`",
          optimized: "Backward three-pointer merge from index `m + n - 1`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O((M + N) log(M + N))`",
          optimized: "`O(M + N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(log(M + N))` (sort stack)",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Two-line implementation",
          optimized: "Optimal linear time and true `O(1)` extra space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `log(M + N)` work ignoring sorted inputs",
          optimized: "Requires trailing capacity `m + n` inside `nums1`",
        },
      ],
      preferableReason:
        "Filling from the back exploits the trailing buffer space inside `nums1` to achieve optimal `O(M + N)` time and `O(1)` extra space simultaneously.",
      tradeoffNote:
        "If an interviewer asks the two-separate-arrays variant (no trailing zero buffer in `nums1`, keep smallest `m` in `arr1` and largest `n` in `arr2`), apply the Gap Method (Shell Sort style with `gap = ceil((m+n)/2)`) in `O((M+N) log(M+N))` time and `O(1)` space.",
    },
    takeaways: {
      keyConcept:
        "When free capacity sits at the back of an array, merge largest-to-smallest from right to left so the write cursor never overtakes the read cursor.",
      algorithmicPattern: "Backward Three-Pointer In-Place Merge",
      commonMistakes: [
        "Forgetting the trailing `while (j >= 0)` loop when `nums1` finishes before `nums2` (e.g., `nums1 = [4, 5, 0], nums2 = [1]` or `m = 0`).",
        "Merging forward from index `0` without shifting or buffering, corrupting unread `nums1` values.",
      ],
      edgeCases: [
        "`m == 0` (all elements come from `nums2`, e.g., `nums1 = [0, 0], m = 0, nums2 = [1, 2], n = 2`) and `n == 0` (`nums2` empty).",
        "All elements of `nums2` smaller than `nums1[0]` (`[0, 2, 7, 8, 0, 0, 0]` + `[-7, -3, -1]`).",
      ],
      interviewTips: [
        "Prove the invariant `k > i` whenever `j >= 0` (`k = i + j + 1 >= i + 1`)—interviewers love seeing why unread `nums1` entries can never be clobbered.",
        "Know both the LeetCode-88 signature (`nums1` size `m + n`) and the Striver two-array Gap Method follow-up.",
      ],
      relatedProblemIds: ["union-of-two-sorted-arrays", "count-inversions", "reverse-pairs"],
    },
  },
];

